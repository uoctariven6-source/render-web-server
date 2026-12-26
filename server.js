'use strict';

const express = require('express');
const http = require('http');
const path = require('path');
const crypto = require('crypto');
const { WebSocketServer } = require('ws');
const { Pool } = require('pg');

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 3000;

// ---------------------------------------------------------------------------
// Chat configuration
// ---------------------------------------------------------------------------
// Two kinds of rooms:
//   - 자유채팅: one shared public room anyone can enter directly (no code/password).
//   - 팀 채팅: any number of isolated rooms, each identified by a unique 6-character
//     code made of uppercase English letters (A-Z) and digits (0-9). Team rooms are
//     created through POST /api/rooms.
const FREE_ROOM_KEY = 'free';
const CODE_LENGTH = 6;
const CODE_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const CODE_PATTERN = /^[A-Z0-9]{6}$/;
const TAG_OPTIONS = ['일상', '친구·모임', '스터디', '게임', '업무', '기타'];
const WALLPAPER_PRESETS = ['white', 'cream', 'mint', 'sky', 'dark', 'dots', 'grid'];
const AVATAR_PRESETS = ['cat', 'dog', 'fox', 'bear', 'rabbit', 'panda', 'lion', 'frog', 'star', 'coffee', 'game', 'book'];
const MAX_AVATAR_DATA_LENGTH = 40 * 1024; // <= 40KB data URL (png/jpeg/webp)
const AVATAR_DATA_PATTERN = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/;

const APP_VERSION = '2.2.0';
const MAX_HISTORY = 100;
const MAX_MESSAGE_LENGTH = 500;
const MAX_NICKNAME_LENGTH = 20;
const MAX_NAME_LENGTH = 40;
const MAX_DESCRIPTION_LENGTH = 200;
const MAX_NOTICE_LENGTH = 300;
const MAX_URL_LENGTH = 500;
const MAX_TEAM_ROOMS = 1000;
const MAX_MEMBERS_LIMIT = 200;
const MAX_PAYLOAD_BYTES = 64 * 1024;

const RATE_WINDOW_MS = 5000;
const RATE_MAX_MESSAGES = 10;
const ROOM_CREATE_WINDOW_MS = 60 * 1000;
const ROOM_CREATE_MAX = 15;

// Accounts & sessions
const USERNAME_PATTERN = /^[a-z0-9_]{3,20}$/;
const MIN_PASSWORD_LENGTH = 4;
const MAX_PASSWORD_LENGTH = 100;
const SESSION_COOKIE = 'sudabang_sid';
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const SCRYPT_KEYLEN = 64;
const SCRYPT_OPTIONS = { N: 16384, r: 8, p: 1 };
const AUTH_WINDOW_MS = 60 * 1000;
const AUTH_MAX_ATTEMPTS = 40;

const startedAt = new Date();

// Persistent storage (Neon Postgres) when DATABASE_URL is set; otherwise the
// server keeps its original in-memory behaviour.
const DATABASE_URL = typeof process.env.DATABASE_URL === 'string' ? process.env.DATABASE_URL.trim() : '';

app.disable('x-powered-by');
app.use(express.json({ limit: '16kb' }));
app.use(express.static(path.join(__dirname, 'public')));

// ---------------------------------------------------------------------------
// Room state. When DATABASE_URL is configured, rooms and messages are also
// stored in Neon Postgres and restored on every restart; without it the server
// falls back to the original in-memory storage.
// ---------------------------------------------------------------------------
function createRoom({
  code = null,
  isFree = false,
  name,
  description = '',
  wallpaper = { kind: 'preset', value: 'white' },
  notice = '',
  showJoinLeave = true,
  maxMembers = 0,
  tag = ''
}) {
  return {
    key: isFree ? FREE_ROOM_KEY : code,
    code,
    isFree,
    name,
    description,
    wallpaper,
    notice,
    showJoinLeave,
    maxMembers,
    tag,
    history: [], // last MAX_HISTORY chat messages
    clients: new Set(), // connected, joined sockets
    messageCount: 0,
    createdAt: new Date().toISOString()
  };
}

const rooms = new Map(); // key: 'free' | 6-char team code
rooms.set(
  FREE_ROOM_KEY,
  createRoom({
    isFree: true,
    name: '자유채팅',
    description: '누구나 바로 들어와 이야기할 수 있는 공개 채팅방입니다.',
    wallpaper: { kind: 'preset', value: 'white' }
  })
);

let totalMessages = 0;
let totalRoomsCreated = 0;

function teamRoomCount() {
  let n = 0;
  for (const room of rooms.values()) if (!room.isFree) n += 1;
  return n;
}

function publicRoom(room) {
  return {
    isFree: room.isFree,
    code: room.isFree ? null : room.code,
    name: room.name,
    description: room.description,
    wallpaper: room.wallpaper,
    notice: room.notice,
    showJoinLeave: room.showJoinLeave,
    maxMembers: room.maxMembers,
    tag: room.tag,
    createdAt: room.createdAt
  };
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function cleanSingleLine(raw, maxLength) {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[\u0000-\u001f\u007f]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim()
    .slice(0, maxLength);
}

function cleanMultiLine(raw, maxLength) {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, '')
    .trim()
    .slice(0, maxLength);
}

function generateUniqueCode() {
  for (let attempt = 0; attempt < 2000; attempt += 1) {
    let code = '';
    for (let i = 0; i < CODE_LENGTH; i += 1) {
      code += CODE_ALPHABET[crypto.randomInt(0, CODE_ALPHABET.length)];
    }
    if (!rooms.has(code)) return code;
  }
  throw new Error('Unable to allocate a unique team code');
}

function validateWallpaper(raw) {
  if (!raw || typeof raw !== 'object') {
    return { value: { kind: 'preset', value: 'white' } };
  }
  if (raw.kind === 'preset') {
    if (typeof raw.value === 'string' && WALLPAPER_PRESETS.includes(raw.value)) {
      return { value: { kind: 'preset', value: raw.value } };
    }
    return { error: '배경화면 설정이 올바르지 않습니다.' };
  }
  if (raw.kind === 'color') {
    if (typeof raw.value === 'string' && /^#[0-9a-fA-F]{6}$/.test(raw.value)) {
      return { value: { kind: 'color', value: raw.value.toUpperCase() } };
    }
    return { error: '사용자 지정 색상 값이 올바르지 않습니다.' };
  }
  if (raw.kind === 'image') {
    if (typeof raw.value === 'string' && raw.value.length <= MAX_URL_LENGTH) {
      try {
        const parsed = new URL(raw.value);
        if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
          return { value: { kind: 'image', value: parsed.toString() } };
        }
      } catch (_) {
        /* fall through to error */
      }
    }
    return { error: '배경 이미지 URL은 http:// 또는 https://로 시작하는 올바른 주소를 입력해 주세요.' };
  }
  return { error: '배경화면 설정이 올바르지 않습니다.' };
}

function validateAvatar(raw) {
  if (raw === undefined || raw === null || raw === '') return { value: null };
  if (typeof raw !== 'object') return { error: '프로필 사진 설정이 올바르지 않아요.' };
  if (raw.type === 'preset') {
    if (typeof raw.id === 'string' && AVATAR_PRESETS.includes(raw.id)) {
      return { value: { type: 'preset', id: raw.id } };
    }
    return { error: '기본 아바타 설정이 올바르지 않아요.' };
  }
  if (raw.type === 'image') {
    const value = typeof raw.value === 'string' ? raw.value.trim() : '';
    if (value && value.length <= MAX_AVATAR_DATA_LENGTH && AVATAR_DATA_PATTERN.test(value)) {
      return { value: { type: 'image', value } };
    }
    if (value && value.length <= MAX_URL_LENGTH && /^https:\/\//i.test(value)) {
      try {
        const parsed = new URL(value);
        if (parsed.protocol === 'https:') {
          return { value: { type: 'image', value: parsed.toString() } };
        }
      } catch (_) {
        /* fall through to error */
      }
    }
    return { error: '프로필 사진은 40KB 이하의 PNG·JPEG·WebP 이미지나 https:// 주소만 사용할 수 있어요.' };
  }
  return { error: '프로필 사진 설정이 올바르지 않아요.' };
}

function clientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  return (typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : '') ||
    (req.socket && req.socket.remoteAddress) || 'unknown';
}

function roomCreateAllowed(req) {
  const ip = clientIp(req);
  const now = Date.now();
  const recent = (roomCreateLog.get(ip) || []).filter((t) => now - t < ROOM_CREATE_WINDOW_MS);
  if (recent.length >= ROOM_CREATE_MAX) {
    roomCreateLog.set(ip, recent);
    return false;
  }
  recent.push(now);
  roomCreateLog.set(ip, recent);
  return true;
}
const roomCreateLog = new Map();

function pruneEmptyTeamRooms(neededSlots) {
  if (teamRoomCount() + neededSlots <= MAX_TEAM_ROOMS) return true;
  const candidates = Array.from(rooms.values())
    .filter((r) => !r.isFree && r.clients.size === 0 && r.history.length === 0)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  for (const room of candidates) {
    if (teamRoomCount() + neededSlots <= MAX_TEAM_ROOMS) break;
    rooms.delete(room.code);
    void deleteRoomRow(room.code);
  }
  return teamRoomCount() + neededSlots <= MAX_TEAM_ROOMS;
}

// ---------------------------------------------------------------------------
// Persistent storage: Neon Postgres via `pg` (optional)
// ---------------------------------------------------------------------------
const db = {
  configured: Boolean(DATABASE_URL),
  connected: false,
  status: DATABASE_URL ? 'starting' : 'disabled',
  lastError: null,
  pool: null
};

function redactError(err) {
  let msg = err && err.message ? String(err.message) : String(err || 'unknown error');
  msg = msg.replace(/postgres(?:ql)?:\/\/\S+/gi, '[db-url]');
  if (DATABASE_URL) msg = msg.split(DATABASE_URL).join('[db-url]');
  const code = err && err.code ? `${err.code}: ` : '';
  return `${code}${msg}`.slice(0, 300);
}

function markDbHealthy() {
  db.connected = true;
  db.status = 'connected';
  db.lastError = null;
}

function markDbError(err) {
  db.connected = false;
  db.status = 'error';
  db.lastError = redactError(err);
}

function buildPoolConfig(rawUrl) {
  let connectionString = rawUrl;
  try {
    const u = new URL(rawUrl);
    // libpq-only options node-postgres does not need; SSL is configured explicitly below.
    u.searchParams.delete('sslmode');
    u.searchParams.delete('channel_binding');
    u.searchParams.delete('uselibpqcompat');
    connectionString = u.toString();
  } catch (_) {
    /* keep the raw string; pg will report a usable error */
  }
  return {
    connectionString,
    ssl: { rejectUnauthorized: false },
    max: 5,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
    query_timeout: 8000,
    application_name: 'render-web-server'
  };
}

function createPool() {
  try {
    const pool = new Pool(buildPoolConfig(DATABASE_URL));
    pool.on('error', (err) => {
      markDbError(err);
      console.error('[db] idle client error:', db.lastError);
    });
    return pool;
  } catch (err) {
    markDbError(err);
    console.error('[db] pool init failed:', db.lastError);
    return null;
  }
}

const SCHEMA_SQL = [
  `CREATE TABLE IF NOT EXISTS rooms (
    code TEXT PRIMARY KEY,
    is_free BOOLEAN NOT NULL DEFAULT FALSE,
    name TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    wallpaper JSONB NOT NULL DEFAULT '{"kind":"preset","value":"white"}'::jsonb,
    notice TEXT NOT NULL DEFAULT '',
    show_join_leave BOOLEAN NOT NULL DEFAULT TRUE,
    max_members INTEGER NOT NULL DEFAULT 0,
    tag TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS messages (
    seq BIGSERIAL NOT NULL,
    id TEXT PRIMARY KEY,
    room_code TEXT NOT NULL REFERENCES rooms(code) ON DELETE CASCADE,
    sender_id TEXT,
    sender TEXT NOT NULL,
    avatar JSONB,
    text TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'chat',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE INDEX IF NOT EXISTS messages_room_seq_idx ON messages (room_code, seq)`,
  `CREATE INDEX IF NOT EXISTS messages_room_type_seq_idx ON messages (room_code, type, seq DESC)`,
  `CREATE TABLE IF NOT EXISTS accounts (
    id TEXT PRIMARY KEY,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    nickname TEXT NOT NULL DEFAULT '',
    avatar JSONB,
    role TEXT NOT NULL DEFAULT 'user',
    is_banned BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `ALTER TABLE accounts ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'user'`,
  `ALTER TABLE accounts ADD COLUMN IF NOT EXISTS is_banned BOOLEAN NOT NULL DEFAULT FALSE`,
  `CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    username TEXT NOT NULL REFERENCES accounts(username) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMPTZ NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS sessions_username_idx ON sessions (username)`,
  `CREATE INDEX IF NOT EXISTS sessions_expires_idx ON sessions (expires_at)`
];

function roomRowToRoom(row) {
  const isFree = Boolean(row.is_free) || row.code === FREE_ROOM_KEY;
  const room = createRoom({
    code: isFree ? null : row.code,
    isFree,
    name: row.name,
    description: row.description || '',
    wallpaper: row.wallpaper && typeof row.wallpaper === 'object' ? row.wallpaper : { kind: 'preset', value: 'white' },
    notice: row.notice || '',
    showJoinLeave: row.show_join_leave !== false,
    maxMembers: Number(row.max_members) || 0,
    tag: row.tag || ''
  });
  if (row.created_at) {
    const created = new Date(row.created_at);
    if (!Number.isNaN(created.getTime())) room.createdAt = created.toISOString();
  }
  return room;
}

function messageRowToMessage(row) {
  return {
    id: row.id,
    senderId: row.sender_id || null,
    nickname: row.sender,
    avatar: row.avatar || null,
    text: row.text,
    createdAt: new Date(row.created_at).toISOString()
  };
}

async function dbQuery(text, params) {
  if (!db.pool) throw new Error('database is not configured');
  const result = await db.pool.query(text, params);
  markDbHealthy();
  return result;
}

async function insertRoomRow(room) {
  await dbQuery(
    `INSERT INTO rooms (code, is_free, name, description, wallpaper, notice, show_join_leave, max_members, tag, created_at)
     VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7, $8, $9, $10)
     ON CONFLICT (code) DO NOTHING`,
    [room.key, Boolean(room.isFree), room.name, room.description || '', JSON.stringify(room.wallpaper), room.notice || '', Boolean(room.showJoinLeave), room.maxMembers || 0, room.tag || '', room.createdAt]
  );
}

async function insertMessageRow(roomKey, message, type) {
  await dbQuery(
    `INSERT INTO messages (id, room_code, sender_id, sender, avatar, text, type, created_at)
     VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7, $8)
     ON CONFLICT (id) DO NOTHING`,
    [message.id, roomKey, message.senderId || null, message.nickname || message.sender || '시스템', message.avatar ? JSON.stringify(message.avatar) : null, message.text, type, message.createdAt]
  );
}

function reportDbError(context, err) {
  const code = err && err.code !== undefined ? String(err.code) : '';
  const connectionLevel = /^(E[A-Z]+|08|57P|53300)/.test(code) || /timeout|terminat|connect/i.test(String(err && err.message));
  if (connectionLevel) markDbError(err);
  else db.lastError = redactError(err);
  console.error(`[db] ${context} failed: ${redactError(err)}`);
}

async function saveRoom(room) {
  if (!db.pool) return;
  try {
    await insertRoomRow(room);
  } catch (err) {
    reportDbError('saveRoom', err);
  }
}

async function saveMessage(roomKey, message, type = 'chat') {
  if (!db.pool) return;
  try {
    await insertMessageRow(roomKey, message, type);
  } catch (err) {
    reportDbError('saveMessage', err);
  }
}

function saveMessageInBackground(roomKey, message, type = 'system') {
  saveMessage(roomKey, message, type).catch(() => {});
}

async function deleteRoomRow(roomKey) {
  if (!db.pool) return;
  try {
    await dbQuery('DELETE FROM rooms WHERE code = $1 AND is_free = FALSE', [roomKey]);
  } catch (err) {
    reportDbError('deleteRoom', err);
  }
}

async function pingDatabase(timeoutMs = 4000) {
  if (!db.pool) return false;
  let timer = null;
  try {
    await Promise.race([
      db.pool.query('SELECT 1'),
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error('ping timeout')), timeoutMs);
        if (typeof timer.unref === 'function') timer.unref();
      })
    ]);
    markDbHealthy();
    return true;
  } catch (err) {
    markDbError(err);
    return false;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function loadFromDatabase() {
  for (const sql of SCHEMA_SQL) await dbQuery(sql);

  // 1) Rooms
  const roomRows = (await dbQuery('SELECT * FROM rooms ORDER BY created_at ASC')).rows;
  for (const row of roomRows) {
    const room = roomRowToRoom(row);
    rooms.set(room.key, room);
  }

  // 자유채팅 always exists; make sure its row is stored in the database too.
  if (!rooms.has(FREE_ROOM_KEY)) {
    rooms.set(
      FREE_ROOM_KEY,
      createRoom({
        isFree: true,
        name: '자유채팅',
        description: '누구나 바로 들어와 이야기할 수 있는 공개 채팅방입니다.',
        wallpaper: { kind: 'preset', value: 'white' }
      })
    );
  }
  const freeRoom = rooms.get(FREE_ROOM_KEY);
  if (!roomRows.some((r) => r.code === FREE_ROOM_KEY)) {
    await insertRoomRow(freeRoom);
  }

  // 2) Recent chat history per room (last MAX_HISTORY chat messages, oldest first)
  const historyRows = (
    await dbQuery(
      `SELECT * FROM (
         SELECT m.*, ROW_NUMBER() OVER (PARTITION BY m.room_code ORDER BY m.seq DESC) AS rn
         FROM messages m
         WHERE m.type = 'chat'
       ) t
       WHERE t.rn <= $1
       ORDER BY t.room_code ASC, t.seq ASC`,
      [MAX_HISTORY]
    )
  ).rows;
  for (const row of historyRows) {
    const room = rooms.get(row.room_code);
    if (room) room.history.push(messageRowToMessage(row));
  }

  // 3) Counters restored from the database
  const msgCount = (await dbQuery(`SELECT COUNT(*)::int AS n FROM messages WHERE type = 'chat'`)).rows[0].n;
  totalMessages = Number(msgCount) || 0;
  totalRoomsCreated = teamRoomCount();

  // Expired sessions are dropped on boot.
  await dbQuery('DELETE FROM sessions WHERE expires_at < NOW()');

  markDbHealthy();
}

async function initDatabase() {
  if (!db.configured) return;
  db.pool = createPool();
  if (!db.pool) return;

  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      await loadFromDatabase();
      console.log('[db] connected to Postgres; rooms and chat history loaded');
      await ensureBootstrapAdmin();
      return;
    } catch (err) {
      markDbError(err);
      console.error(`[db] init attempt ${attempt} failed: ${db.lastError}`);
      if (attempt < 3) await new Promise((resolve) => setTimeout(resolve, 2000));
    }
  }
  console.error('[db] continuing with in-memory storage only until the database is reachable');
}

// ---------------------------------------------------------------------------
// Accounts & sessions (Neon Postgres when configured, in-memory otherwise)
// ---------------------------------------------------------------------------
const memoryAccounts = new Map(); // username -> account record
const memorySessions = new Map(); // tokenHash -> { username, expiresAt }

function normalizeUsername(raw) {
  return typeof raw === 'string' ? raw.trim().toLowerCase() : '';
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, SCRYPT_KEYLEN, SCRYPT_OPTIONS);
  return `scrypt$${salt.toString('hex')}$${hash.toString('hex')}`;
}

function verifyPassword(password, stored) {
  try {
    const parts = typeof stored === 'string' ? stored.split('$') : [];
    if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
    const salt = Buffer.from(parts[1], 'hex');
    const expected = Buffer.from(parts[2], 'hex');
    if (!salt.length || expected.length < 16) return false;
    const actual = crypto.scryptSync(password, salt, expected.length, SCRYPT_OPTIONS);
    return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
  } catch (_) {
    return false;
  }
}

function sha256Hex(value) {
  return crypto.createHash('sha256').update(String(value)).digest('hex');
}

function parseCookieHeader(header) {
  const out = {};
  if (typeof header !== 'string' || !header) return out;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx < 0) continue;
    const name = part.slice(0, idx).trim();
    let value = part.slice(idx + 1).trim();
    try { value = decodeURIComponent(value); } catch (_) { /* keep raw */ }
    if (name) out[name] = value;
  }
  return out;
}

function sessionTokenFromRequest(req) {
  const cookies = parseCookieHeader(req && req.headers ? req.headers.cookie : '');
  return cookies[SESSION_COOKIE] || '';
}

function isSecureRequest(req) {
  const proto = String((req && req.headers && req.headers['x-forwarded-proto']) || '').split(',')[0].trim();
  return Boolean(req && req.secure) || proto === 'https';
}

function setSessionCookie(req, res, token) {
  const parts = [
    `${SESSION_COOKIE}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`
  ];
  if (isSecureRequest(req)) parts.push('Secure');
  res.setHeader('Set-Cookie', parts.join('; '));
}

function clearSessionCookie(req, res) {
  const parts = [`${SESSION_COOKIE}=`, 'Path=/', 'HttpOnly', 'SameSite=Lax', 'Max-Age=0'];
  if (isSecureRequest(req)) parts.push('Secure');
  res.setHeader('Set-Cookie', parts.join('; '));
}

function isoString(value) {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

// Account shape sent to clients. Never includes password_hash.
function publicAccount(rec) {
  if (!rec) return null;
  return {
    username: rec.username,
    senderId: `acct:${rec.username}`,
    nickname: rec.nickname || '',
    avatar: rec.avatar || null,
    role: rec.role === 'admin' ? 'admin' : 'user',
    createdAt: isoString(rec.created_at),
    updatedAt: isoString(rec.updated_at)
  };
}

function adminAccountView(rec) {
  return { ...publicAccount(rec), isBanned: Boolean(rec.is_banned) };
}

async function findAccountByUsername(username) {
  if (!username) return null;
  if (db.pool) {
    const res = await dbQuery('SELECT * FROM accounts WHERE username = $1', [username]);
    return res.rows[0] || null;
  }
  return memoryAccounts.get(username) || null;
}

async function createAccountRecord({ username, password, nickname = '', avatar = null, role = 'user' }) {
  const now = new Date().toISOString();
  const record = {
    id: crypto.randomUUID(),
    username,
    password_hash: hashPassword(password),
    nickname: nickname || '',
    avatar: avatar || null,
    role: role === 'admin' ? 'admin' : 'user',
    is_banned: false,
    created_at: now,
    updated_at: now
  };
  if (db.pool) {
    const res = await dbQuery(
      `INSERT INTO accounts (id, username, password_hash, nickname, avatar, role, is_banned, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5::jsonb, $6, FALSE, $7, $7)
       RETURNING *`,
      [record.id, record.username, record.password_hash, record.nickname,
        record.avatar ? JSON.stringify(record.avatar) : null, record.role, now]
    );
    return res.rows[0];
  }
  memoryAccounts.set(username, record);
  return record;
}

async function updateAccountRecord(username, updates) {
  const has = (key) => Object.prototype.hasOwnProperty.call(updates, key);
  if (db.pool) {
    const sets = [];
    const params = [];
    if (has('nickname')) { params.push(String(updates.nickname || '')); sets.push(`nickname = $${params.length}`); }
    if (has('avatar')) { params.push(updates.avatar ? JSON.stringify(updates.avatar) : null); sets.push(`avatar = $${params.length}::jsonb`); }
    if (has('is_banned')) { params.push(Boolean(updates.is_banned)); sets.push(`is_banned = $${params.length}`); }
    if (has('role')) { params.push(updates.role === 'admin' ? 'admin' : 'user'); sets.push(`role = $${params.length}`); }
    if (has('password')) { params.push(hashPassword(String(updates.password))); sets.push(`password_hash = $${params.length}`); }
    sets.push('updated_at = NOW()');
    params.push(username);
    const res = await dbQuery(
      `UPDATE accounts SET ${sets.join(', ')} WHERE username = $${params.length} RETURNING *`,
      params
    );
    return res.rows[0] || null;
  }
  const rec = memoryAccounts.get(username);
  if (!rec) return null;
  if (has('nickname')) rec.nickname = String(updates.nickname || '');
  if (has('avatar')) rec.avatar = updates.avatar || null;
  if (has('is_banned')) rec.is_banned = Boolean(updates.is_banned);
  if (has('role')) rec.role = updates.role === 'admin' ? 'admin' : 'user';
  if (has('password')) rec.password_hash = hashPassword(String(updates.password));
  rec.updated_at = new Date().toISOString();
  return rec;
}

async function createSessionToken(username) {
  const token = crypto.randomBytes(32).toString('base64url');
  const tokenHash = sha256Hex(token);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();
  if (db.pool) {
    await dbQuery('INSERT INTO sessions (token_hash, username, expires_at) VALUES ($1, $2, $3)', [tokenHash, username, expiresAt]);
  } else {
    memorySessions.set(tokenHash, { username, expiresAt });
  }
  return token;
}

async function deleteSessionToken(token) {
  if (!token) return;
  const tokenHash = sha256Hex(token);
  if (db.pool) {
    await dbQuery('DELETE FROM sessions WHERE token_hash = $1', [tokenHash]);
  } else {
    memorySessions.delete(tokenHash);
  }
}

async function deleteSessionsForUser(username) {
  if (db.pool) {
    await dbQuery('DELETE FROM sessions WHERE username = $1', [username]);
  } else {
    for (const [hash, session] of memorySessions) {
      if (session.username === username) memorySessions.delete(hash);
    }
  }
}

async function findAccountBySessionToken(token) {
  if (!token) return null;
  const tokenHash = sha256Hex(token);
  if (db.pool) {
    const res = await dbQuery(
      `SELECT a.* FROM sessions s JOIN accounts a ON a.username = s.username
       WHERE s.token_hash = $1 AND s.expires_at > NOW()`,
      [tokenHash]
    );
    return res.rows[0] || null;
  }
  const session = memorySessions.get(tokenHash);
  if (!session) return null;
  if (new Date(session.expiresAt).getTime() <= Date.now()) {
    memorySessions.delete(tokenHash);
    return null;
  }
  return memoryAccounts.get(session.username) || null;
}

function storageUnavailable(res, context, err) {
  reportDbError(context, err);
  return res.status(503).json({
    ok: false,
    code: 'storage_unavailable',
    error: '계정 저장소에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.'
  });
}

// Creates/promotes the admin account when ADMIN_BOOTSTRAP_ID and
// ADMIN_BOOTSTRAP_PASSWORD are provided as environment variables. The password
// never lives in the repository.
async function ensureBootstrapAdmin() {
  const rawId = process.env.ADMIN_BOOTSTRAP_ID;
  const password = process.env.ADMIN_BOOTSTRAP_PASSWORD;
  if (typeof rawId !== 'string' || !rawId.trim() || typeof password !== 'string' || !password) return;
  const username = normalizeUsername(rawId);
  if (!USERNAME_PATTERN.test(username)) {
    console.error('[admin] ADMIN_BOOTSTRAP_ID는 영문·숫자·밑줄 3~20자여야 해요. 부트스트랩을 건너뜁니다.');
    return;
  }
  if (password.length < MIN_PASSWORD_LENGTH || password.length > MAX_PASSWORD_LENGTH) {
    console.error('[admin] ADMIN_BOOTSTRAP_PASSWORD 길이가 올바르지 않아 부트스트랩을 건너뜁니다.');
    return;
  }
  try {
    const existing = await findAccountByUsername(username);
    if (!existing) {
      await createAccountRecord({ username, password, nickname: '관리자', role: 'admin' });
      console.log(`[admin] 관리자 계정 '${username}'을(를) 생성했어요.`);
      return;
    }
    const updates = {};
    if (existing.role !== 'admin') updates.role = 'admin';
    if (!verifyPassword(password, existing.password_hash)) updates.password = password;
    if (existing.is_banned) updates.is_banned = false;
    if (Object.keys(updates).length) {
      await updateAccountRecord(username, updates);
      console.log(`[admin] 관리자 계정 '${username}' 설정을 환경 변수에 맞춰 갱신했어요.`);
    }
  } catch (err) {
    reportDbError('bootstrap admin', err);
  }
}

// Light rate limit for login/register attempts per IP.
const authAttemptLog = new Map();
function authAttemptAllowed(req) {
  const ip = clientIp(req);
  const now = Date.now();
  const recent = (authAttemptLog.get(ip) || []).filter((t) => now - t < AUTH_WINDOW_MS);
  if (recent.length >= AUTH_MAX_ATTEMPTS) {
    authAttemptLog.set(ip, recent);
    return false;
  }
  recent.push(now);
  authAttemptLog.set(ip, recent);
  return true;
}

function authInput(body) {
  const b = body && typeof body === 'object' ? body : {};
  return {
    username: normalizeUsername(b.username),
    password: typeof b.password === 'string' ? b.password : ''
  };
}

// ---------------------------------------------------------------------------
// HTTP API — accounts & sessions
// ---------------------------------------------------------------------------
app.get('/api/auth/me', async (req, res, next) => {
  try {
    const token = sessionTokenFromRequest(req);
    const account = await findAccountBySessionToken(token);
    if (!account) return res.json({ ok: true, account: null });
    if (account.is_banned) {
      try { await deleteSessionToken(token); } catch (_) { /* ignore */ }
      clearSessionCookie(req, res);
      return res.json({ ok: true, account: null, code: 'account_banned' });
    }
    res.json({ ok: true, account: publicAccount(account) });
  } catch (err) {
    next(err);
  }
});

app.post('/api/auth/register', async (req, res, next) => {
  try {
    if (!authAttemptAllowed(req)) {
      return res.status(429).json({ ok: false, code: 'rate_limited', error: '시도가 너무 잦아요. 잠시 후 다시 시도해 주세요.' });
    }
    const { username, password } = authInput(req.body);
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const nickname = cleanSingleLine(body.nickname, MAX_NICKNAME_LENGTH);

    if (!username) return res.status(400).json({ ok: false, code: 'username_required', error: '아이디를 입력해 주세요.' });
    if (!USERNAME_PATTERN.test(username)) {
      return res.status(400).json({ ok: false, code: 'invalid_username', error: '아이디는 영문·숫자·밑줄(_) 3~20자로 입력해 주세요.' });
    }
    if (!password) return res.status(400).json({ ok: false, code: 'password_required', error: '비밀번호를 입력해 주세요.' });
    if (password.length < MIN_PASSWORD_LENGTH) {
      return res.status(400).json({ ok: false, code: 'invalid_password', error: `비밀번호는 ${MIN_PASSWORD_LENGTH}자 이상 입력해 주세요.` });
    }
    if (password.length > MAX_PASSWORD_LENGTH) {
      return res.status(400).json({ ok: false, code: 'invalid_password', error: `비밀번호는 ${MAX_PASSWORD_LENGTH}자 이하로 입력해 주세요.` });
    }

    const existing = await findAccountByUsername(username);
    if (existing) {
      return res.status(409).json({ ok: false, code: 'username_taken', error: '이미 사용 중인 아이디예요. 다른 아이디를 입력해 주세요.' });
    }

    let account;
    try {
      // Role is always 'user' here — /api/auth/register can never create an admin.
      account = await createAccountRecord({ username, password, nickname, role: 'user' });
    } catch (err) {
      if (err && err.code === '23505') {
        return res.status(409).json({ ok: false, code: 'username_taken', error: '이미 사용 중인 아이디예요. 다른 아이디를 입력해 주세요.' });
      }
      throw err;
    }

    const token = await createSessionToken(username);
    setSessionCookie(req, res, token);
    res.status(201).json({ ok: true, account: publicAccount(account) });
  } catch (err) {
    if (res.headersSent) return;
    if (db.pool) return storageUnavailable(res, 'register', err);
    next(err);
  }
});

app.post('/api/auth/login', async (req, res, next) => {
  try {
    if (!authAttemptAllowed(req)) {
      return res.status(429).json({ ok: false, code: 'rate_limited', error: '시도가 너무 잦아요. 잠시 후 다시 시도해 주세요.' });
    }
    const { username, password } = authInput(req.body);
    if (!username) return res.status(400).json({ ok: false, code: 'username_required', error: '아이디를 입력해 주세요.' });
    if (!password) return res.status(400).json({ ok: false, code: 'password_required', error: '비밀번호를 입력해 주세요.' });

    const account = await findAccountByUsername(username);
    if (!account) {
      return res.status(401).json({ ok: false, code: 'user_not_found', error: '등록되지 않은 아이디예요. 아이디를 확인하거나 회원가입을 해 주세요.' });
    }
    if (!verifyPassword(password, account.password_hash)) {
      return res.status(401).json({ ok: false, code: 'wrong_password', error: '비밀번호가 올바르지 않아요. 다시 확인해 주세요.' });
    }
    if (account.is_banned) {
      return res.status(403).json({ ok: false, code: 'account_banned', error: '차단된 계정이에요. 관리자에게 문의해 주세요.' });
    }

    const token = await createSessionToken(username);
    setSessionCookie(req, res, token);
    res.json({ ok: true, account: publicAccount(account) });
  } catch (err) {
    if (res.headersSent) return;
    if (db.pool) return storageUnavailable(res, 'login', err);
    next(err);
  }
});

app.post('/api/auth/logout', async (req, res) => {
  try {
    await deleteSessionToken(sessionTokenFromRequest(req));
  } catch (err) {
    reportDbError('logout', err);
  }
  clearSessionCookie(req, res);
  res.json({ ok: true });
});

app.patch('/api/auth/profile', async (req, res, next) => {
  try {
    const token = sessionTokenFromRequest(req);
    const account = await findAccountBySessionToken(token);
    if (!account) return res.status(401).json({ ok: false, code: 'login_required', error: '로그인이 필요해요.' });
    if (account.is_banned) return res.status(403).json({ ok: false, code: 'account_banned', error: '차단된 계정이에요. 관리자에게 문의해 주세요.' });

    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const updates = {};
    if (Object.prototype.hasOwnProperty.call(body, 'nickname')) {
      updates.nickname = cleanSingleLine(body.nickname, MAX_NICKNAME_LENGTH);
    }
    if (Object.prototype.hasOwnProperty.call(body, 'avatar')) {
      const avatar = validateAvatar(body.avatar);
      if (avatar.error) return res.status(400).json({ ok: false, code: 'invalid_avatar', error: avatar.error });
      updates.avatar = avatar.value;
    }
    if (!Object.keys(updates).length) {
      return res.status(400).json({ ok: false, code: 'nothing_to_update', error: '변경할 내용이 없어요.' });
    }
    const updated = await updateAccountRecord(account.username, updates);
    res.json({ ok: true, account: publicAccount(updated) });
  } catch (err) {
    if (res.headersSent) return;
    if (db.pool) return storageUnavailable(res, 'profile update', err);
    next(err);
  }
});

// ---------------------------------------------------------------------------
// HTTP API — admin (role === 'admin' only)
// ---------------------------------------------------------------------------
async function requireAdmin(req, res, next) {
  try {
    const token = sessionTokenFromRequest(req);
    if (!token) return res.status(401).json({ ok: false, code: 'login_required', error: '관리자 로그인이 필요해요.' });
    const account = await findAccountBySessionToken(token);
    if (!account) return res.status(401).json({ ok: false, code: 'login_required', error: '관리자 로그인이 필요해요.' });
    if (account.is_banned) return res.status(403).json({ ok: false, code: 'account_banned', error: '차단된 계정이에요.' });
    if (account.role !== 'admin') {
      return res.status(403).json({ ok: false, code: 'admin_required', error: '관리자 권한이 필요한 기능이에요.' });
    }
    req.account = account;
    next();
  } catch (err) {
    return storageUnavailable(res, 'admin auth', err);
  }
}

app.use('/api/admin', requireAdmin);

function onlineClientList() {
  const list = [];
  for (const room of rooms.values()) {
    for (const client of room.clients) {
      list.push({
        id: client.id,
        nickname: client.nickname,
        account: client.account ? client.account.username : null,
        room: room.key,
        roomName: room.name
      });
    }
  }
  return list;
}

app.get('/api/admin/overview', async (req, res) => {
  try {
    const freeRoom = rooms.get(FREE_ROOM_KEY);
    let stats = { accounts: 0, admins: 0, banned: 0, totalMessages: 0, freeMessages: 0 };
    if (db.pool) {
      const a = (await dbQuery(`SELECT COUNT(*)::int AS total, COUNT(*) FILTER (WHERE role = 'admin')::int AS admins, COUNT(*) FILTER (WHERE is_banned)::int AS banned FROM accounts`)).rows[0];
      const m = (await dbQuery(`SELECT COUNT(*)::int AS total, COUNT(*) FILTER (WHERE room_code = 'free')::int AS free FROM messages`)).rows[0];
      stats = { accounts: a.total, admins: a.admins, banned: a.banned, totalMessages: m.total, freeMessages: m.free };
    } else {
      stats.accounts = memoryAccounts.size;
      for (const rec of memoryAccounts.values()) {
        if (rec.role === 'admin') stats.admins += 1;
        if (rec.is_banned) stats.banned += 1;
      }
      for (const room of rooms.values()) {
        stats.totalMessages += room.history.length;
        if (room.isFree) stats.freeMessages += room.history.length;
      }
    }
    let freeOnline = 0;
    let teamOnline = 0;
    for (const room of rooms.values()) {
      if (room.isFree) freeOnline += room.clients.size;
      else teamOnline += room.clients.size;
    }
    res.json({
      ok: true,
      stats: { ...stats, teamRooms: teamRoomCount(), freeOnline, teamOnline },
      online: onlineClientList(),
      freeRoom: publicRoom(freeRoom)
    });
  } catch (err) {
    storageUnavailable(res, 'admin overview', err);
  }
});

app.get('/api/admin/rooms', async (req, res) => {
  try {
    const list = [];
    if (db.pool) {
      const rows = (await dbQuery(
        `SELECT r.code, r.name, r.description, r.tag, r.notice, r.max_members, r.created_at,
                COUNT(m.id)::int AS total_messages,
                COUNT(m.id) FILTER (WHERE m.type = 'chat')::int AS chat_messages
         FROM rooms r LEFT JOIN messages m ON m.room_code = r.code
         WHERE r.is_free = FALSE
         GROUP BY r.code
         ORDER BY r.created_at DESC`
      )).rows;
      for (const row of rows) {
        const live = rooms.get(row.code);
        list.push({
          code: row.code,
          name: row.name,
          description: row.description || '',
          tag: row.tag || '',
          notice: row.notice || '',
          maxMembers: Number(row.max_members) || 0,
          totalMessages: row.total_messages,
          chatMessages: row.chat_messages,
          onlineCount: live ? live.clients.size : 0,
          createdAt: isoString(row.created_at)
        });
      }
    } else {
      for (const room of rooms.values()) {
        if (room.isFree) continue;
        list.push({
          code: room.code,
          name: room.name,
          description: room.description || '',
          tag: room.tag || '',
          notice: room.notice || '',
          maxMembers: room.maxMembers || 0,
          totalMessages: room.messageCount || 0,
          chatMessages: room.history.length,
          onlineCount: room.clients.size,
          createdAt: room.createdAt
        });
      }
    }
    res.json({ ok: true, rooms: list });
  } catch (err) {
    storageUnavailable(res, 'admin rooms', err);
  }
});

async function clearRoomMessages(room) {
  const before = room.history.length;
  room.history = [];
  room.messageCount = 0;
  let removed = before;
  if (db.pool) {
    const result = await dbQuery('DELETE FROM messages WHERE room_code = $1', [room.key]);
    removed = result.rowCount || 0;
  }
  totalMessages = Math.max(0, totalMessages - before);
  broadcast(room, { type: 'room-cleared', room: room.key, by: 'admin' });
  return removed;
}

app.post('/api/admin/free/clear', async (req, res) => {
  try {
    const room = rooms.get(FREE_ROOM_KEY);
    if (!room) return res.status(404).json({ ok: false, code: 'room_not_found', error: '자유채팅을 찾을 수 없어요.' });
    const removed = await clearRoomMessages(room);
    res.json({ ok: true, removed });
  } catch (err) {
    storageUnavailable(res, 'admin free clear', err);
  }
});

app.put('/api/admin/free/notice', async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    if (typeof body.notice !== 'string') {
      return res.status(400).json({ ok: false, code: 'invalid_notice', error: '공지 내용을 문자열로 입력해 주세요.' });
    }
    const notice = cleanMultiLine(body.notice, MAX_NOTICE_LENGTH);
    const room = rooms.get(FREE_ROOM_KEY);
    if (!room) return res.status(404).json({ ok: false, code: 'room_not_found', error: '자유채팅을 찾을 수 없어요.' });
    room.notice = notice;
    if (db.pool) await dbQuery(`UPDATE rooms SET notice = $1 WHERE code = 'free'`, [notice]);
    broadcast(room, { type: 'room-settings', room: publicRoom(room) });
    res.json({ ok: true, room: publicRoom(room) });
  } catch (err) {
    storageUnavailable(res, 'admin free notice', err);
  }
});

app.post('/api/admin/rooms/:code/clear', async (req, res) => {
  try {
    const code = String(req.params.code || '').toUpperCase();
    const room = rooms.get(code);
    if (!room || room.isFree) {
      return res.status(404).json({ ok: false, code: 'room_not_found', error: '해당 팀 채팅방을 찾을 수 없어요.' });
    }
    const removed = await clearRoomMessages(room);
    res.json({ ok: true, code, removed });
  } catch (err) {
    storageUnavailable(res, 'admin room clear', err);
  }
});

app.delete('/api/admin/rooms/:code', async (req, res) => {
  try {
    const code = String(req.params.code || '').toUpperCase();
    const room = rooms.get(code);
    if (!room || room.isFree) {
      return res.status(404).json({ ok: false, code: 'room_not_found', error: '해당 팀 채팅방을 찾을 수 없어요.' });
    }
    for (const client of Array.from(room.clients)) {
      safeSend(client.ws, { type: 'room-closed', room: code, message: '관리자가 이 채팅방을 닫았어요.' });
      room.clients.delete(client);
      client.joined = false;
      client.roomKey = null;
      closeSocketSoon(client.ws, 4004, 'room_closed');
    }
    rooms.delete(code);
    totalMessages = Math.max(0, totalMessages - room.history.length);
    await deleteRoomRow(code);
    res.json({ ok: true, code });
  } catch (err) {
    storageUnavailable(res, 'admin room delete', err);
  }
});

app.delete('/api/admin/messages/:id', async (req, res) => {
  try {
    const id = String(req.params.id || '').trim();
    if (!id) return res.status(400).json({ ok: false, code: 'invalid_id', error: '삭제할 메시지를 찾을 수 없어요.' });

    let roomKey = null;
    let type = 'chat';
    if (db.pool) {
      const result = await dbQuery('DELETE FROM messages WHERE id = $1 RETURNING room_code, type', [id]);
      if (!result.rows.length) {
        return res.status(404).json({ ok: false, code: 'message_not_found', error: '이미 삭제되었거나 없는 메시지예요.' });
      }
      roomKey = result.rows[0].room_code;
      type = result.rows[0].type || 'chat';
    }

    let memRoom = roomKey ? rooms.get(roomKey) : null;
    if (!memRoom) {
      for (const room of rooms.values()) {
        if (room.history.some((m) => m.id === id)) { memRoom = room; roomKey = room.key; break; }
      }
    }
    if (memRoom) {
      const idx = memRoom.history.findIndex((m) => m.id === id);
      if (idx >= 0) memRoom.history.splice(idx, 1);
      memRoom.messageCount = Math.max(0, (memRoom.messageCount || 0) - 1);
    }
    if (!roomKey) {
      return res.status(404).json({ ok: false, code: 'message_not_found', error: '이미 삭제되었거나 없는 메시지예요.' });
    }
    if (type === 'chat') totalMessages = Math.max(0, totalMessages - 1);
    if (memRoom) broadcast(memRoom, { type: 'message-deleted', id, room: roomKey });
    res.json({ ok: true, id, room: roomKey });
  } catch (err) {
    storageUnavailable(res, 'admin message delete', err);
  }
});

app.get('/api/admin/accounts', async (req, res) => {
  try {
    let accounts = [];
    if (db.pool) {
      const rows = (await dbQuery(
        'SELECT username, nickname, avatar, role, is_banned, created_at, updated_at FROM accounts ORDER BY created_at ASC'
      )).rows;
      accounts = rows.map(adminAccountView);
    } else {
      accounts = Array.from(memoryAccounts.values()).map(adminAccountView);
    }
    res.json({ ok: true, accounts });
  } catch (err) {
    storageUnavailable(res, 'admin accounts', err);
  }
});

function disconnectAccountClients(username) {
  for (const room of rooms.values()) {
    for (const client of Array.from(room.clients)) {
      if (client.account && client.account.username === username) {
        safeSend(client.ws, { type: 'account-banned', message: '관리자에 의해 차단된 계정이에요.' });
        room.clients.delete(client);
        client.joined = false;
        client.roomKey = null;
        closeSocketSoon(client.ws, 4003, 'account_banned');
        broadcastPresence(room);
      }
    }
  }
}

app.post('/api/admin/accounts/:username/ban', async (req, res) => {
  try {
    const username = normalizeUsername(req.params.username);
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const banned = body.banned !== false;
    const target = await findAccountByUsername(username);
    if (!target) return res.status(404).json({ ok: false, code: 'account_not_found', error: '해당 계정을 찾을 수 없어요.' });
    if (target.role === 'admin') {
      return res.status(400).json({ ok: false, code: 'cannot_ban_admin', error: '관리자 계정은 차단할 수 없어요.' });
    }
    const updated = await updateAccountRecord(username, { is_banned: banned });
    if (banned) {
      await deleteSessionsForUser(username);
      disconnectAccountClients(username);
    }
    res.json({ ok: true, account: adminAccountView(updated) });
  } catch (err) {
    storageUnavailable(res, 'admin ban', err);
  }
});

// ---------------------------------------------------------------------------
// HTTP API
// ---------------------------------------------------------------------------
app.get('/api/health', async (req, res) => {
  let connected = false;
  let status = 'disabled';
  if (db.configured) {
    connected = await pingDatabase();
    status = connected ? 'connected' : 'disconnected';
  }
  res.json({
    ok: true,
    time: new Date().toISOString(),
    version: APP_VERSION,
    storage: db.configured ? 'postgres' : 'memory',
    db: {
      configured: db.configured,
      connected,
      status
    }
  });
});

app.get('/api/status', (req, res) => {
  const freeRoom = rooms.get(FREE_ROOM_KEY);
  let teamOnlineCount = 0;
  for (const room of rooms.values()) {
    if (!room.isFree) teamOnlineCount += room.clients.size;
  }
  res.json({
    ok: true,
    service: 'render-web-server',
    mode: 'chat',
    version: APP_VERSION,
    storage: db.pool ? 'postgres' : 'memory',
    dbConnected: db.connected,
    startedAt: startedAt.toISOString(),
    uptimeSeconds: Math.round(process.uptime()),
    nodeVersion: process.version,
    time: new Date().toISOString(),
    freeOnlineCount: freeRoom ? freeRoom.clients.size : 0,
    teamRoomCount: teamRoomCount(),
    teamOnlineCount,
    totalRoomsCreated,
    totalMessages,
    freeHistoryCount: freeRoom ? freeRoom.history.length : 0
  });
});

// Create a team chat room and get its unique 6-character code.
app.post('/api/rooms', async (req, res, next) => {
  try {
  if (!roomCreateAllowed(req)) {
    return res.status(429).json({
      ok: false,
      code: 'rate_limited',
      error: '팀 채팅을 너무 자주 만들고 있어요. 잠시 후 다시 시도해 주세요.'
    });
  }

  const body = req.body && typeof req.body === 'object' ? req.body : {};

  const name = cleanSingleLine(body.name, MAX_NAME_LENGTH);
  if (!name) {
    return res.status(400).json({ ok: false, code: 'name_required', error: '채팅명을 입력해 주세요.' });
  }

  const description = cleanMultiLine(body.description, MAX_DESCRIPTION_LENGTH);
  const notice = cleanMultiLine(body.notice, MAX_NOTICE_LENGTH);
  const tag = typeof body.tag === 'string' && TAG_OPTIONS.includes(body.tag) ? body.tag : '';
  const showJoinLeave = body.showJoinLeave !== false;

  let maxMembers = 0;
  if (body.maxMembers !== undefined && body.maxMembers !== null && body.maxMembers !== '') {
    const parsed = Number(body.maxMembers);
    if (!Number.isInteger(parsed) || parsed < 2 || parsed > MAX_MEMBERS_LIMIT) {
      return res.status(400).json({
        ok: false,
        code: 'invalid_max_members',
        error: `최대 인원은 2명에서 ${MAX_MEMBERS_LIMIT}명 사이로 입력해 주세요.`
      });
    }
    maxMembers = parsed;
  }

  const wallpaper = validateWallpaper(body.wallpaper);
  if (wallpaper.error) {
    return res.status(400).json({ ok: false, code: 'invalid_wallpaper', error: wallpaper.error });
  }

  if (!pruneEmptyTeamRooms(1)) {
    return res.status(503).json({
      ok: false,
      code: 'room_limit',
      error: '팀 채팅방이 너무 많아 지금은 만들 수 없어요. 잠시 후 다시 시도해 주세요.'
    });
  }

  let code;
  try {
    code = generateUniqueCode();
  } catch (_) {
    return res.status(503).json({ ok: false, code: 'room_limit', error: '팀 코드를 만들 수 없어요. 잠시 후 다시 시도해 주세요.' });
  }

  const room = createRoom({
    code,
    isFree: false,
    name,
    description,
    wallpaper: wallpaper.value,
    notice,
    showJoinLeave,
    maxMembers,
    tag
  });
  rooms.set(code, room);
  totalRoomsCreated += 1;

  // Persist before answering so the room survives a restart as soon as the code is shown.
  await saveRoom(room);

  res.status(201).json({ ok: true, room: publicRoom(room) });
  } catch (err) {
    next(err);
  }
});

// Public room info (name/description/settings) for a team code.
app.get('/api/rooms/:code', (req, res) => {
  const code = String(req.params.code || '').toUpperCase();
  if (!CODE_PATTERN.test(code)) {
    return res.status(400).json({ ok: false, code: 'invalid_code', error: '팀 코드는 영문 대문자와 숫자 6자리예요.' });
  }
  const room = rooms.get(code);
  if (!room || room.isFree) {
    return res.status(404).json({
      ok: false,
      code: 'room_not_found',
      error: '해당 팀 코드를 찾을 수 없어요. 코드를 다시 확인해 주세요.'
    });
  }
  res.json({ ok: true, room: publicRoom(room), onlineCount: room.clients.size });
});

// Unknown API routes return JSON instead of the HTML page.
app.use('/api', (req, res) => {
  res.status(404).json({ ok: false, error: 'Not found' });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// JSON body errors etc.
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (err && err.type === 'entity.too.large') {
    return res.status(413).json({ ok: false, error: '요청 내용이 너무 커요.' });
  }
  if (err && err instanceof SyntaxError) {
    return res.status(400).json({ ok: false, error: '요청 형식이 올바르지 않아요.' });
  }
  console.error('[error]', err && err.message ? err.message : err);
  res.status(500).json({ ok: false, error: '서버 오류가 발생했어요.' });
});

// ---------------------------------------------------------------------------
// WebSocket chat
// ---------------------------------------------------------------------------
const wss = new WebSocketServer({ noServer: true, maxPayload: MAX_PAYLOAD_BYTES });
const clientByWs = new WeakMap();

server.on('upgrade', (req, socket, head) => {
  let pathname = '';
  try {
    pathname = new URL(req.url, 'http://localhost').pathname;
  } catch (_) {
    socket.destroy();
    return;
  }
  if (pathname !== '/ws') {
    socket.destroy();
    return;
  }
  wss.handleUpgrade(req, socket, head, (ws) => {
    wss.emit('connection', ws, req);
  });
});

function safeSend(ws, payload) {
  if (ws.readyState !== ws.OPEN) return;
  try {
    ws.send(JSON.stringify(payload));
  } catch (_) {
    /* ignore broken socket */
  }
}

// Graceful close, plus a forced TCP teardown in case a reverse proxy (e.g. Render's)
// delays or drops the WebSocket close frame.
function closeSocketSoon(ws, code, reason) {
  try {
    ws.close(code, reason);
  } catch (_) {}
  const timer = setTimeout(() => {
    try {
      ws.terminate();
    } catch (_) {}
  }, 250);
  if (typeof timer.unref === 'function') timer.unref();
  ws.once('close', () => clearTimeout(timer));
}

function broadcast(room, payload, { except = null } = {}) {
  const data = JSON.stringify(payload);
  for (const client of room.clients) {
    if (client === except) continue;
    if (client.ws.readyState === client.ws.OPEN) {
      try {
        client.ws.send(data);
      } catch (_) {
        /* ignore broken socket */
      }
    }
  }
}

function participantsList(room) {
  return Array.from(room.clients, (c) => ({ id: c.id, nickname: c.nickname, avatar: c.avatar || null }));
}

function broadcastPresence(room) {
  broadcast(room, {
    type: 'presence',
    count: room.clients.size,
    participants: participantsList(room)
  });
}

function makeSystemMessage(text) {
  return {
    id: crypto.randomUUID(),
    system: true,
    text,
    createdAt: new Date().toISOString()
  };
}

function sanitizeNickname(raw, room) {
  let nickname = typeof raw === 'string'
    ? raw.replace(/[\u0000-\u001f\u007f]/g, '').replace(/\s+/g, ' ').trim().slice(0, MAX_NICKNAME_LENGTH)
    : '';
  if (!nickname) {
    nickname = `손님${1000 + crypto.randomInt(0, 9000)}`;
  }
  // Avoid duplicate display names inside the same room for clarity.
  const taken = new Set(Array.from(room.clients, (c) => c.nickname));
  if (taken.has(nickname)) {
    for (let n = 2; n < 100; n += 1) {
      const suffix = ` (${n})`;
      const candidate = nickname.slice(0, MAX_NICKNAME_LENGTH - suffix.length) + suffix;
      if (!taken.has(candidate)) return candidate;
    }
  }
  return nickname;
}

function rejectJoin(client, code, message) {
  safeSend(client.ws, { type: 'join-error', code, message });
  // Reject entry: close without ever adding the socket to a room.
  closeSocketSoon(client.ws, 4001, code);
}

async function handleJoin(client, msg) {
  if (client.joined || client.joining) return;
  client.joining = true;
  try {
    const requested = typeof msg.room === 'string' ? msg.room.trim() : '';
    let room = null;

    if (!requested || requested.toLowerCase() === FREE_ROOM_KEY) {
      room = rooms.get(FREE_ROOM_KEY);
    } else {
      const code = requested.toUpperCase();
      if (!CODE_PATTERN.test(code)) {
        rejectJoin(client, 'invalid_code', '팀 코드는 영문 대문자와 숫자 6자리예요.');
        return;
      }
      room = rooms.get(code);
      if (!room || room.isFree) {
        rejectJoin(client, 'room_not_found', '해당 팀 코드를 찾을 수 없어요. 코드를 다시 확인해 주세요.');
        return;
      }
    }

    if (!room) {
      rejectJoin(client, 'room_not_found', '채팅방을 찾을 수 없어요.');
      return;
    }

    if (room.maxMembers > 0 && room.clients.size >= room.maxMembers) {
      rejectJoin(client, 'room_full', `정원이 가득 찬 팀 채팅방이에요. (최대 ${room.maxMembers}명)`);
      return;
    }

    const avatar = validateAvatar(msg.avatar);
    if (avatar.error) {
      rejectJoin(client, 'invalid_avatar', avatar.error);
      return;
    }

    // Logged-in account, resolved from the HttpOnly session cookie sent on the
    // WebSocket upgrade request. Guests stay anonymous with a random id.
    let account = null;
    if (client.sessionToken) {
      try {
        account = await findAccountBySessionToken(client.sessionToken);
      } catch (err) {
        reportDbError('ws session lookup', err);
        account = null;
      }
      if (client.closed || client.ws.readyState !== client.ws.OPEN) return;
      if (account && account.is_banned) {
        rejectJoin(client, 'account_banned', '관리자에 의해 차단된 계정이라 채팅할 수 없어요.');
        return;
      }
    }

    let nicknameRaw = cleanSingleLine(msg.nickname, MAX_NICKNAME_LENGTH);
    let avatarValue = avatar.value;

    if (account) {
      if (!nicknameRaw) nicknameRaw = account.nickname || account.username;
      if (msg.avatar === undefined && avatarValue === null && account.avatar) avatarValue = account.avatar;

      // Keep the account's nickname/avatar in the DB in sync with the chat profile.
      const updates = {};
      if (nicknameRaw && nicknameRaw !== (account.nickname || '')) updates.nickname = nicknameRaw;
      if (JSON.stringify(avatarValue || null) !== JSON.stringify(account.avatar || null)) updates.avatar = avatarValue;
      if (Object.keys(updates).length) {
        try {
          const updated = await updateAccountRecord(account.username, updates);
          if (updated) account = updated;
        } catch (err) {
          reportDbError('ws account update', err);
        }
        if (client.closed || client.ws.readyState !== client.ws.OPEN) return;
      }
    }

    client.id = account ? `acct:${account.username}` : crypto.randomUUID();
    client.account = account;
    client.nickname = sanitizeNickname(nicknameRaw, room);
    client.avatar = avatarValue;
    client.joined = true;
    client.roomKey = room.key;
    client.recentMessages = [];
    room.clients.add(client);

    safeSend(client.ws, {
      type: 'joined',
      you: {
        id: client.id,
        nickname: client.nickname,
        avatar: client.avatar || null,
        account: account ? publicAccount(account) : null
      },
      room: publicRoom(room),
      history: room.history.slice(-MAX_HISTORY),
      count: room.clients.size,
      participants: participantsList(room),
      serverTime: new Date().toISOString()
    });

    if (room.showJoinLeave) {
      const notice = makeSystemMessage(`${client.nickname}님이 입장했습니다.`);
      broadcast(room, { type: 'system', message: notice }, { except: client });
      saveMessageInBackground(room.key, notice, 'system');
    }
    broadcastPresence(room);
  } finally {
    client.joining = false;
  }
}

async function handleChatMessage(client, msg) {
  if (!client.joined) return;
  const room = rooms.get(client.roomKey);
  if (!room) return;

  if (client.account && client.account.is_banned) {
    safeSend(client.ws, { type: 'error', code: 'account_banned', message: '차단된 계정이라 메시지를 보낼 수 없어요.' });
    return;
  }

  const text = typeof msg.text === 'string' ? msg.text.replace(/\r/g, '').trim() : '';
  if (!text) return;
  if (text.length > MAX_MESSAGE_LENGTH) {
    safeSend(client.ws, {
      type: 'error',
      code: 'message_too_long',
      message: `메시지는 ${MAX_MESSAGE_LENGTH}자 이하로 입력해 주세요.`
    });
    return;
  }

  const now = Date.now();
  client.recentMessages = (client.recentMessages || []).filter((t) => now - t < RATE_WINDOW_MS);
  if (client.recentMessages.length >= RATE_MAX_MESSAGES) {
    safeSend(client.ws, {
      type: 'error',
      code: 'rate_limited',
      message: '메시지를 너무 빠르게 보내고 있어요. 잠시 후 다시 시도해 주세요.'
    });
    return;
  }
  client.recentMessages.push(now);

  const message = {
    id: crypto.randomUUID(),
    senderId: client.id,
    nickname: client.nickname,
    avatar: client.avatar || null,
    text,
    createdAt: new Date(now).toISOString()
  };

  room.history.push(message);
  if (room.history.length > MAX_HISTORY) {
    room.history.splice(0, room.history.length - MAX_HISTORY);
  }
  room.messageCount += 1;
  totalMessages += 1;

  // Store first so a restart right after delivery still has the message.
  await saveMessage(room.key, message, 'chat');

  broadcast(room, { type: 'message', message });
}

function handleProfileUpdate(client, msg) {
  if (!client.joined) return;
  const room = rooms.get(client.roomKey);
  if (!room) return;

  if (client.account && client.account.is_banned) {
    safeSend(client.ws, { type: 'error', code: 'account_banned', message: '차단된 계정이라 프로필을 바꿀 수 없어요.' });
    return;
  }

  const avatar = validateAvatar(msg.avatar);
  if (avatar.error) {
    safeSend(client.ws, {
      type: 'error',
      code: 'invalid_avatar',
      message: avatar.error
    });
    return;
  }

  client.avatar = avatar.value;
  broadcast(room, {
    type: 'profile-update',
    user: { id: client.id, nickname: client.nickname, avatar: client.avatar || null }
  });
  broadcastPresence(room);

  // Persist the profile photo on the logged-in account as well.
  if (client.account) {
    client.account.avatar = avatar.value;
    updateAccountRecord(client.account.username, { avatar: avatar.value })
      .then((updated) => { if (updated) client.account = updated; })
      .catch((err) => reportDbError('ws profile update', err));
  }
}

function leaveRoom(client) {
  if (!client.joined) return;
  const room = rooms.get(client.roomKey);
  client.joined = false;
  client.roomKey = null;
  if (!room) return;
  room.clients.delete(client);

  if (room.showJoinLeave) {
    const notice = makeSystemMessage(`${client.nickname}님이 나갔습니다.`);
    broadcast(room, { type: 'system', message: notice });
    saveMessageInBackground(room.key, notice, 'system');
  }
  broadcastPresence(room);
}

wss.on('connection', (ws, req) => {
  const client = {
    ws,
    id: null,
    nickname: null,
    avatar: null,
    account: null,
    sessionToken: sessionTokenFromRequest(req),
    joined: false,
    joining: false,
    closed: false,
    roomKey: null,
    isAlive: true,
    recentMessages: []
  };
  clientByWs.set(ws, client);

  ws.on('pong', () => {
    client.isAlive = true;
  });

  ws.on('message', (raw) => {
    let msg;
    try {
      msg = JSON.parse(raw.toString());
    } catch (_) {
      return;
    }
    if (!msg || typeof msg !== 'object') return;

    switch (msg.type) {
      case 'join':
        handleJoin(client, msg).catch((err) => {
          console.error('[chat] join handling failed:', redactError(err));
        });
        break;
      case 'message':
        handleChatMessage(client, msg).catch((err) => {
          console.error('[chat] message handling failed:', redactError(err));
        });
        break;
      case 'profile':
        handleProfileUpdate(client, msg);
        break;
      case 'leave':
        leaveRoom(client);
        closeSocketSoon(ws, 1000, 'leave');
        break;
      default:
        break;
    }
  });

  ws.on('close', () => {
    client.closed = true;
    leaveRoom(client);
  });

  ws.on('error', () => {
    try {
      ws.terminate();
    } catch (_) {}
  });
});

// Drop dead connections so participant counts stay accurate.
const heartbeat = setInterval(() => {
  for (const ws of wss.clients) {
    const client = clientByWs.get(ws);
    if (client) {
      if (client.isAlive === false) {
        try {
          ws.terminate();
        } catch (_) {}
        continue;
      }
      client.isAlive = false;
    }
    try {
      ws.ping();
    } catch (_) {}
  }
}, 30000);

async function startServer() {
  await initDatabase();
  if (!db.configured) await ensureBootstrapAdmin();
  server.listen(PORT, () => {
    console.log(`render-web-server chat listening on port ${PORT} (storage: ${db.pool ? 'postgres' : 'memory'})`);
  });
}

startServer().catch((err) => {
  console.error('[startup] failed:', redactError(err));
  server.listen(PORT, () => {
    console.log(`render-web-server chat listening on port ${PORT} (storage: memory)`);
  });
});

function shutdown() {
  clearInterval(heartbeat);
  for (const ws of wss.clients) {
    try {
      ws.close(1001, 'server shutting down');
    } catch (_) {}
  }
  if (db.pool) {
    db.pool.end().catch(() => {});
  }
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 3000).unref();
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
