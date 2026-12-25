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

const APP_VERSION = '2.1.0';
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

function roomCreateAllowed(req) {
  const forwarded = req.headers['x-forwarded-for'];
  const ip = (typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : '') ||
    (req.socket && req.socket.remoteAddress) || 'unknown';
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
  `CREATE INDEX IF NOT EXISTS messages_room_type_seq_idx ON messages (room_code, type, seq DESC)`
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

function handleJoin(client, msg) {
  if (client.joined) return;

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

  client.id = crypto.randomUUID();
  client.nickname = sanitizeNickname(msg.nickname, room);
  client.avatar = avatar.value;
  client.joined = true;
  client.roomKey = room.key;
  client.recentMessages = [];
  room.clients.add(client);

  safeSend(client.ws, {
    type: 'joined',
    you: { id: client.id, nickname: client.nickname, avatar: client.avatar || null },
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
}

async function handleChatMessage(client, msg) {
  if (!client.joined) return;
  const room = rooms.get(client.roomKey);
  if (!room) return;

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

wss.on('connection', (ws) => {
  const client = {
    ws,
    id: null,
    nickname: null,
    avatar: null,
    joined: false,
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
        handleJoin(client, msg);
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
