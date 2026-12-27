// End-to-end account + admin test for 수다방 v2.2.0 (Neon Postgres).
//
// Starts the real server locally with DATABASE_URL pointing at the Neon test
// database and verifies:
//   1) 회원가입 → 프로필 설정 → 메시지 전송 → 로그아웃
//   2) 같은 아이디·비밀번호로 재로그인 → 닉네임/프로필 사진/메시지 소유권 복원
//   3) 서버 재시작 후에도 계정 로그인(세션)과 대화 기록 유지
//   4) 관리자 부트스트랩 계정, 관리자 모드 API(메시지 삭제·자유채팅 초기화·공지·
//      팀 방 초기화/닫기·계정 차단/해제)와 일반 계정의 403 차단
//   5) 테스트 데이터 정리 (accounts / sessions / messages / team rooms)
//
// Run:  NEON_DATABASE_URL="postgresql://..." node test/account-test.mjs
// (the sandbox blocks TCP 5432, so the spawned server preloads
//  test/neon-pg-shim.cjs, which lets the same SQL run over Neon's 443 endpoint.)

import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import WebSocket from 'ws';
import { Pool, neonConfig } from '@neondatabase/serverless';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SHIM = path.join(__dirname, 'neon-pg-shim.cjs');

const DB_URL = process.env.TEST_DATABASE_URL || process.env.NEON_DATABASE_URL || process.env.DATABASE_URL || '';
if (!DB_URL) {
  console.error('NEON_DATABASE_URL is required to run the account test.');
  process.exit(2);
}

const PORT = 3118;
const BASE = `http://127.0.0.1:${PORT}`;
const WS_URL = `ws://127.0.0.1:${PORT}/ws`;
const TINY_PNG =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

const TEST_USER = 'zz_test_user';
const TEST_USER_2 = 'zz_test_guest';
const TEST_ADMIN = 'zz_test_admin';
const TEST_USER_PW = 'test-pass-1234';
const TEST_ADMIN_PW = `adm-${Math.random().toString(36).slice(2, 12)}-pass`;
const TEST_ACCOUNTS = [TEST_USER, TEST_USER_2, TEST_ADMIN];

let passed = 0;
let failed = 0;
function check(name, cond, extra = '') {
  if (cond) {
    passed += 1;
    console.log(`  PASS  ${name}`);
  } else {
    failed += 1;
    console.log(`  FAIL  ${name}${extra ? ' :: ' + extra : ''}`);
  }
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

neonConfig.webSocketConstructor = WebSocket;
const pool = new Pool({ connectionString: DB_URL });
const sql = async (text, params) => (await pool.query(text, params)).rows;

// ---------------------------------------------------------------------------
// HTTP + WebSocket helpers
// ---------------------------------------------------------------------------
async function call(method, apiPath, { body, cookie, headers: extraHeaders } = {}) {
  const headers = Object.assign({}, extraHeaders || {});
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (cookie) headers['Cookie'] = cookie;
  const res = await fetch(`${BASE}${apiPath}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined
  });
  let json = null;
  try { json = await res.json(); } catch (_) { /* not json */ }
  const rawCookies = typeof res.headers.getSetCookie === 'function'
    ? res.headers.getSetCookie()
    : (res.headers.get('set-cookie') ? [res.headers.get('set-cookie')] : []);
  const sidPair = rawCookies.map((c) => c.split(';')[0]).find((c) => c.startsWith('sudabang_sid=')) || '';
  const sid = sidPair ? sidPair.split('=')[1] : '';
  return { status: res.status, json, rawCookies, sid, cookie: sidPair };
}

async function waitForServer(timeoutMs = 45000) {
  const deadline = Date.now() + timeoutMs;
  let lastBody = null;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`${BASE}/api/health`);
      if (res.ok) {
        lastBody = await res.json();
        if (lastBody && lastBody.ok === true && lastBody.db && lastBody.db.connected === true) {
          return { body: lastBody, text: JSON.stringify(lastBody) };
        }
      }
    } catch (_) { /* not up yet */ }
    await sleep(250);
  }
  throw new Error(`server did not become healthy in ${timeoutMs}ms (last=${JSON.stringify(lastBody)})`);
}

async function startServer(label, extraEnv = {}) {
  const child = spawn(process.execPath, ['server.js'], {
    cwd: ROOT,
    env: {
      ...process.env,
      PORT: String(PORT),
      DATABASE_URL: DB_URL,
      NODE_OPTIONS: `--require ${SHIM}`,
      ...extraEnv
    },
    stdio: ['ignore', 'pipe', 'pipe']
  });
  let log = '';
  child.stdout.on('data', (d) => { log += d.toString(); });
  child.stderr.on('data', (d) => { log += d.toString(); });
  const health = await waitForServer().catch((err) => {
    throw new Error(`[${label}] ${err.message}\n--- server log ---\n${log}`);
  });
  return { child, label, log: () => log, health };
}

async function stopServer(srv) {
  if (!srv || !srv.child || srv.child.exitCode !== null) return;
  await new Promise((resolve) => {
    const timer = setTimeout(() => {
      try { srv.child.kill('SIGKILL'); } catch (_) {}
      resolve();
    }, 5000);
    srv.child.once('exit', () => { clearTimeout(timer); resolve(); });
    try { srv.child.kill('SIGTERM'); } catch (_) { clearTimeout(timer); resolve(); }
  });
  await sleep(250);
}

function wsClient(label, cookie) {
  const ws = cookie ? new WebSocket(WS_URL, { headers: { Cookie: cookie } }) : new WebSocket(WS_URL);
  const openPromise = new Promise((resolve, reject) => {
    ws.once('open', resolve);
    ws.once('error', reject);
  });
  openPromise.catch(() => {});
  const inbox = [];
  let closed = false;
  let closeCode = null;
  const waiters = [];
  ws.on('message', (raw) => {
    let msg;
    try { msg = JSON.parse(raw.toString()); } catch (_) { return; }
    const idx = waiters.findIndex((w) => w.pred(msg));
    if (idx >= 0) {
      const w = waiters.splice(idx, 1)[0];
      clearTimeout(w.timer);
      w.resolve(msg);
      return;
    }
    inbox.push(msg);
  });
  ws.on('close', (code) => { closed = true; closeCode = code; });
  ws.on('error', () => {});
  return {
    label,
    ws,
    inbox,
    isClosed: () => closed,
    closeCode: () => closeCode,
    send: (obj) => { openPromise.then(() => ws.send(JSON.stringify(obj)), () => {}); },
    waitFor(pred, timeoutMs = 8000, desc = '') {
      const existing = inbox.findIndex(pred);
      if (existing >= 0) return Promise.resolve(inbox.splice(existing, 1)[0]);
      if (closed) return Promise.reject(new Error(`[${label}] socket closed while waiting for ${desc}`));
      return new Promise((resolve, reject) => {
        const entry = {
          pred,
          resolve,
          timer: setTimeout(() => {
            const i = waiters.indexOf(entry);
            if (i >= 0) waiters.splice(i, 1);
            reject(new Error(`[${label}] timeout waiting for ${desc}`));
          }, timeoutMs)
        };
        waiters.push(entry);
      });
    },
    waitClosed(timeoutMs = 6000) {
      if (closed) return Promise.resolve(true);
      return new Promise((resolve) => {
        const timer = setTimeout(() => resolve(false), timeoutMs);
        ws.once('close', () => { clearTimeout(timer); resolve(true); });
      });
    },
    close() {
      if (closed) return Promise.resolve();
      return new Promise((resolve) => {
        const timer = setTimeout(resolve, 1500);
        ws.once('close', () => { clearTimeout(timer); resolve(); });
        openPromise.then(() => { try { ws.close(); } catch (_) { clearTimeout(timer); resolve(); } }, () => { clearTimeout(timer); resolve(); });
      });
    }
  };
}

async function joinRoom(client, payload) {
  client.send({ type: 'join', ...payload });
  const joined = await client.waitFor((m) => m.type === 'joined' || m.type === 'join-error', 8000, 'joined');
  if (joined.type === 'join-error') throw new Error(`[${client.label}] join failed: ${joined.code} ${joined.message}`);
  return joined;
}

async function sendAndWait(client, text) {
  client.send({ type: 'message', text });
  const evt = await client.waitFor((m) => m.type === 'message' && m.message && m.message.text === text, 8000, `message "${text}"`);
  return evt.message;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
let srv = null;
const clients = [];
let createdCode = null;
let exitCode = 0;

try {
  console.log(`Account + admin test target: ${BASE} (Neon Postgres)`);

  // 0) Clean slate for the test accounts / rooms / messages
  for (const stmt of [
    ["DELETE FROM messages"],
    ["DELETE FROM rooms WHERE is_free = FALSE"],
    ...TEST_ACCOUNTS.map((u) => ['DELETE FROM accounts WHERE username = $1', [u]])
  ]) {
    try {
      await sql(stmt[0], stmt[1]);
    } catch (err) {
      if (err && err.code !== '42P01') throw err; // tables not created yet on first run
    }
  }

  // 1) First boot: schema + bootstrap admin
  console.log('\n[1) 첫 부팅 — 계정/세션 스키마 + 관리자 부트스트랩]');
  srv = await startServer('first-boot', {
    ADMIN_BOOTSTRAP_ID: TEST_ADMIN,
    ADMIN_BOOTSTRAP_PASSWORD: TEST_ADMIN_PW
  });
  check('GET /api/health -> version 3.7.0, storage postgres, db.connected:true',
    srv.health.body.version === '3.7.0' && srv.health.body.storage === 'postgres' && srv.health.body.db.connected === true,
    srv.health.text);
  const teamCols = (await sql("SELECT column_name FROM information_schema.columns WHERE table_name = 'account_rooms'")).map((r) => r.column_name);
  check('account_rooms 테이블 (username/room_code/joined_at) 생성됨',
    ['username', 'room_code', 'joined_at'].every((c) => teamCols.includes(c)), teamCols.join(','));
  const accountCols = (await sql("SELECT column_name FROM information_schema.columns WHERE table_name = 'accounts'")).map((r) => r.column_name);
  check('accounts 테이블 컬럼 (id/username/password_hash/nickname/avatar/role/is_banned/created_at/updated_at)',
    ['id', 'username', 'password_hash', 'nickname', 'avatar', 'role', 'is_banned', 'created_at', 'updated_at'].every((c) => accountCols.includes(c)),
    accountCols.join(','));
  const sessionCols = (await sql("SELECT column_name FROM information_schema.columns WHERE table_name = 'sessions'")).map((r) => r.column_name);
  check('sessions 테이블 컬럼 (token_hash/username/expires_at/remember)',
    ['token_hash', 'username', 'expires_at', 'remember'].every((c) => sessionCols.includes(c)), sessionCols.join(','));
  const adminRow = (await sql('SELECT * FROM accounts WHERE username = $1', [TEST_ADMIN]))[0];
  check('관리자 부트스트랩 계정 생성됨 (role=admin)',
    Boolean(adminRow) && adminRow.role === 'admin' && adminRow.is_banned === false, JSON.stringify(adminRow && { ...adminRow, password_hash: '[hidden]' }));
  check('비밀번호는 scrypt 해시로만 저장 (평문 없음)',
    Boolean(adminRow) && /^scrypt\$[0-9a-f]{32}\$[0-9a-f]{128}$/.test(adminRow.password_hash) && !adminRow.password_hash.includes(TEST_ADMIN_PW));
  check('첫 서버 로그에 비밀번호/연결 문자열이 없음',
    !srv.log().includes(TEST_ADMIN_PW) && !/neondb_owner|postgres(?:ql)?:\/\//i.test(srv.log()));

  // 2) Register validation
  console.log('\n[2) 회원가입 검증]');
  const rShort = await call('POST', '/api/auth/register', { body: { username: 'ab', password: 'abcd' } });
  check('아이디 2자 -> 400 invalid_username (한국어 안내)',
    rShort.status === 400 && rShort.json.code === 'invalid_username' && rShort.json.error.includes('3~20'), JSON.stringify(rShort.json));
  const rBadChar = await call('POST', '/api/auth/register', { body: { username: 'bad name!', password: 'abcd' } });
  check('아이디에 허용되지 않은 문자 -> 400 invalid_username', rBadChar.status === 400 && rBadChar.json.code === 'invalid_username');
  const rShortPw = await call('POST', '/api/auth/register', { body: { username: TEST_USER, password: '123' } });
  check('비밀번호 3자 -> 400 invalid_password (4자 이상 안내)',
    rShortPw.status === 400 && rShortPw.json.code === 'invalid_password' && rShortPw.json.error.includes('4자'), JSON.stringify(rShortPw.json));

  const reg = await call('POST', '/api/auth/register', { body: { username: TEST_USER.toUpperCase(), password: TEST_USER_PW, role: 'admin', nickname: '첫닉' } });
  check('회원가입 성공 -> 201, 아이디는 소문자로 정규화',
    reg.status === 201 && reg.json && reg.json.ok === true && reg.json.account.username === TEST_USER, JSON.stringify(reg.json));
  check('회원가입 응답에 role을 admin으로 보내도 무시됨 (role=user)',
    reg.json.account.role === 'user');
  check('회원가입 응답에 비밀번호 해시 없음',
    !JSON.stringify(reg.json).includes('password_hash') && !JSON.stringify(reg.json).includes('scrypt$') && !JSON.stringify(reg.json).includes(TEST_USER_PW));
  check('세션 쿠키 발급 (HttpOnly)',
    reg.sid.length > 20 && reg.rawCookies.some((c) => /HttpOnly/i.test(c)), JSON.stringify(reg.rawCookies));
  check('회원가입(로그인 유지 기본 ON) 응답: 세션 토큰 + remember:true, 쿠키 Max-Age 30일',
    typeof reg.json.token === 'string' && reg.json.token.length > 20 && reg.json.remember === true &&
    reg.rawCookies.some((c) => c.startsWith('sudabang_sid=') && /Max-Age=2592000/i.test(c)),
    JSON.stringify({ remember: reg.json.remember, tokenLen: String(reg.json.token || '').length }));
  const userCookie = reg.cookie;

  const userRow = (await sql('SELECT * FROM accounts WHERE username = $1', [TEST_USER]))[0];
  check('DB: 회원가입 계정 저장 (role=user, is_banned=false, scrypt 해시)',
    Boolean(userRow) && userRow.role === 'user' && userRow.is_banned === false &&
    /^scrypt\$[0-9a-f]{32}\$[0-9a-f]{128}$/.test(userRow.password_hash) && !userRow.password_hash.includes(TEST_USER_PW));
  const sessionRow = (await sql('SELECT * FROM sessions WHERE username = $1', [TEST_USER]))[0];
  check('DB: 세션은 토큰 원문이 아닌 해시로 저장',
    Boolean(sessionRow) && /^[0-9a-f]{64}$/.test(sessionRow.token_hash) && sessionRow.token_hash !== reg.sid);

  const regDup = await call('POST', '/api/auth/register', { body: { username: TEST_USER, password: 'other-pass' } });
  check('중복 아이디 -> 409 username_taken (한국어 메시지)',
    regDup.status === 409 && regDup.json.code === 'username_taken' && regDup.json.error.includes('이미 사용 중인 아이디'), JSON.stringify(regDup.json));

  // 3) me + profile
  console.log('\n[3) 로그인 상태 확인 + 프로필 저장]');
  const me1 = await call('GET', '/api/auth/me', { cookie: userCookie });
  check('GET /api/auth/me (쿠키) -> 로그인한 계정 반환, 해시 없음',
    me1.status === 200 && me1.json.account && me1.json.account.username === TEST_USER && me1.json.account.role === 'user' &&
    me1.json.sessionSource === 'cookie' && me1.json.remember === true &&
    !JSON.stringify(me1.json).includes('password_hash') && !JSON.stringify(me1.json).includes('scrypt$'));
  const meAnon = await call('GET', '/api/auth/me');
  check('GET /api/auth/me (쿠키 없음) -> account:null', meAnon.status === 200 && meAnon.json.ok === true && meAnon.json.account === null);

  const patchNick = await call('PATCH', '/api/auth/profile', { cookie: userCookie, body: { nickname: '계정닉네임' } });
  check('PATCH /api/auth/profile 닉네임 저장 -> DB 반영',
    patchNick.status === 200 && patchNick.json.account.nickname === '계정닉네임' &&
    (await sql('SELECT nickname FROM accounts WHERE username = $1', [TEST_USER]))[0].nickname === '계정닉네임', JSON.stringify(patchNick.json));
  const patchAvatar = await call('PATCH', '/api/auth/profile', { cookie: userCookie, body: { avatar: { type: 'preset', id: 'cat' } } });
  const avatarRow = (await sql('SELECT avatar FROM accounts WHERE username = $1', [TEST_USER]))[0];
  check('PATCH /api/auth/profile 아바타 저장 -> DB JSONB(avatar=cat)',
    patchAvatar.status === 200 && patchAvatar.json.account.avatar && patchAvatar.json.account.avatar.id === 'cat' &&
    avatarRow.avatar && avatarRow.avatar.id === 'cat', JSON.stringify(avatarRow));
  const patchBadAvatar = await call('PATCH', '/api/auth/profile', { cookie: userCookie, body: { avatar: { type: 'preset', id: 'nope' } } });
  check('잘못된 아바타 -> 400 invalid_avatar (한국어)',
    patchBadAvatar.status === 400 && patchBadAvatar.json.code === 'invalid_avatar');
  const patchNoAuth = await call('PATCH', '/api/auth/profile', { body: { nickname: 'x' } });
  check('로그인 없이 프로필 수정 -> 401 login_required', patchNoAuth.status === 401 && patchNoAuth.json.code === 'login_required');

  // 4) WS join + message with account
  console.log('\n[4) 계정으로 채팅 입장 + 메시지 소유권]');
  const guest = wsClient('guest-observer');
  clients.push(guest);
  const guestJoined = await joinRoom(guest, { room: 'free', nickname: '지켜보는손님' });
  check('비로그인 손님은 기존처럼 무작위 senderId로 입장', !String(guestJoined.you.id).startsWith('acct:') && guestJoined.you.account === null);

  const u1 = wsClient('account-1', userCookie);
  clients.push(u1);
  const j1 = await joinRoom(u1, { room: 'free', nickname: '계정닉네임', avatar: { type: 'preset', id: 'cat' } });
  check('로그인 계정 입장 -> you.id = acct:<username>',
    j1.you.id === `acct:${TEST_USER}` && j1.you.account && j1.you.account.username === TEST_USER && j1.you.account.role === 'user',
    JSON.stringify(j1.you));
  const msg1 = await sendAndWait(u1, '계정 첫 메시지');
  check('메시지 senderId = acct:<username>', msg1.senderId === `acct:${TEST_USER}`, JSON.stringify(msg1));
  await sleep(500);
  const msg1Row = (await sql('SELECT sender_id, avatar, text FROM messages WHERE id = $1', [msg1.id]))[0];
  check('DB messages.sender_id = acct:<username>', Boolean(msg1Row) && msg1Row.sender_id === `acct:${TEST_USER}`);

  u1.send({ type: 'profile', avatar: { type: 'image', value: TINY_PNG } });
  await u1.waitFor((m) => m.type === 'profile-update' && m.user && m.user.id === `acct:${TEST_USER}`, 8000, 'profile-update');
  await sleep(600);
  const avatarRow2 = (await sql('SELECT avatar FROM accounts WHERE username = $1', [TEST_USER]))[0];
  check('채팅 중 프로필 사진 변경도 DB 계정 avatar(업로드 이미지)에 저장',
    avatarRow2.avatar && avatarRow2.avatar.type === 'image' && avatarRow2.avatar.value === TINY_PNG, JSON.stringify(avatarRow2));

  // 5) Logout + login failures + re-login
  console.log('\n[5) 로그아웃 → 재로그인]');
  const logout = await call('POST', '/api/auth/logout', { cookie: userCookie });
  check('POST /api/auth/logout -> ok, 쿠키 만료(Max-Age=0)',
    logout.status === 200 && logout.json.ok === true && logout.rawCookies.some((c) => /Max-Age=0/i.test(c)), JSON.stringify(logout.rawCookies));
  const meAfterLogout = await call('GET', '/api/auth/me', { cookie: userCookie });
  check('로그아웃 후 기존 쿠키로 /api/auth/me -> account:null', meAfterLogout.json.account === null);
  check('로그아웃 후 DB 세션 삭제됨', (await sql('SELECT COUNT(*)::int AS n FROM sessions WHERE username = $1', [TEST_USER]))[0].n === 0);

  const wrongPw = await call('POST', '/api/auth/login', { body: { username: TEST_USER, password: 'wrong-password' } });
  check('틀린 비밀번호 -> 401 wrong_password (한국어 안내)',
    wrongPw.status === 401 && wrongPw.json.code === 'wrong_password' && wrongPw.json.error.includes('비밀번호가 올바르지 않아요'), JSON.stringify(wrongPw.json));
  const noUser = await call('POST', '/api/auth/login', { body: { username: 'zz_no_such_user', password: 'whatever' } });
  check('없는 아이디 -> 401 user_not_found (한국어 안내)',
    noUser.status === 401 && noUser.json.code === 'user_not_found' && noUser.json.error.includes('등록되지 않은 아이디'), JSON.stringify(noUser.json));
  const login = await call('POST', '/api/auth/login', { body: { username: TEST_USER, password: TEST_USER_PW } });
  check('같은 아이디·비밀번호로 재로그인 -> 200 + 프로필 복원(닉네임/업로드 아바타)',
    login.status === 200 && login.json.account.username === TEST_USER && login.json.account.nickname === '계정닉네임' &&
    login.json.account.avatar && login.json.account.avatar.type === 'image' && login.json.account.avatar.value === TINY_PNG &&
    login.sid.length > 20, JSON.stringify(login.json));
  const userCookie2 = login.cookie;

  // 5-1) Sliding session + 로그인 상태 유지(remember) + Bearer 토큰 복원
  console.log('\n[5-1) 슬라이딩 세션 연장 · 로그인 상태 유지 · 토큰 복원]');
  const loginToken = login.json.token;
  const loginSessionRow = (await sql('SELECT token_hash, remember, expires_at FROM sessions WHERE username = $1', [TEST_USER]))[0];
  check('로그인(기본: 로그인 상태 유지 ON) 응답: 세션 토큰 + remember:true',
    typeof loginToken === 'string' && loginToken.length > 20 && login.json.remember === true &&
    Boolean(loginSessionRow) && loginSessionRow.remember === true,
    JSON.stringify({ remember: login.json.remember, tokenLen: String(loginToken || '').length, dbRemember: loginSessionRow && loginSessionRow.remember }));
  check('로그인 유지 ON 쿠키: Max-Age=2592000(30일), HttpOnly',
    login.rawCookies.some((c) => c.startsWith('sudabang_sid=') && /Max-Age=2592000/i.test(c) && /HttpOnly/i.test(c)),
    JSON.stringify(login.rawCookies));

  // 만료까지 10일(<29일) 남은 세션 -> /api/auth/me 호출 시 현재 시각 + 30일로 연장 + 쿠키 재발급
  const initialDaysLeft = (new Date(loginSessionRow.expires_at).getTime() - Date.now()) / 86400000;
  check('로그인 직후 세션 만료는 현재 + 약 30일', initialDaysLeft > 29.9 && initialDaysLeft <= 30.05, String(initialDaysLeft));
  await sql("UPDATE sessions SET expires_at = NOW() + INTERVAL '10 days' WHERE username = $1", [TEST_USER]);
  const meSlide = await call('GET', '/api/auth/me', { cookie: userCookie2 });
  const slidRow = (await sql('SELECT token_hash, expires_at FROM sessions WHERE username = $1', [TEST_USER]))[0];
  const slidDaysLeft = (new Date(slidRow.expires_at).getTime() - Date.now()) / 86400000;
  check('슬라이딩: 만료 29일 미만 -> /api/auth/me 시 만료가 현재+30일로 연장',
    meSlide.status === 200 && meSlide.json.account && meSlide.json.account.username === TEST_USER && slidDaysLeft > 29.9 && slidDaysLeft <= 30.05,
    JSON.stringify({ slidDaysLeft, expires: slidRow.expires_at }));
  check('슬라이딩: 토큰은 그대로(같은 세션) + sudabang_sid 쿠키 Max-Age 30일로 재발급',
    slidRow.token_hash === loginSessionRow.token_hash && meSlide.sid === login.sid &&
    meSlide.rawCookies.some((c) => c.startsWith('sudabang_sid=') && /Max-Age=2592000/i.test(c) && /HttpOnly/i.test(c)),
    JSON.stringify({ sidSame: meSlide.sid === login.sid, cookies: meSlide.rawCookies }));

  // 만료까지 29일 이상 남았으면 연장·쿠키 재발급 모두 하지 않음
  await sql("UPDATE sessions SET expires_at = NOW() + INTERVAL '29 days 12 hours' WHERE username = $1", [TEST_USER]);
  const beforeNoSlide = (await sql('SELECT expires_at FROM sessions WHERE username = $1', [TEST_USER]))[0].expires_at;
  const meNoSlide = await call('GET', '/api/auth/me', { cookie: userCookie2 });
  const afterNoSlide = (await sql('SELECT expires_at FROM sessions WHERE username = $1', [TEST_USER]))[0].expires_at;
  check('슬라이딩: 만료 29일 이상 남음 -> 연장하지 않고 Set-Cookie도 없음',
    meNoSlide.json.account && meNoSlide.rawCookies.length === 0 &&
    new Date(afterNoSlide).getTime() === new Date(beforeNoSlide).getTime(),
    JSON.stringify({ cookies: meNoSlide.rawCookies, sameExpiry: new Date(afterNoSlide).getTime() === new Date(beforeNoSlide).getTime() }));

  // 쿠키 유실 시나리오: 쿠키 없이 Authorization: Bearer 토큰만으로 세션 복원 + Set-Cookie 재발급
  const meBearer = await call('GET', '/api/auth/me', { headers: { Authorization: `Bearer ${loginToken}` } });
  check('쿠키 없이 Bearer 토큰만으로 /api/auth/me -> 계정 복원 (sessionSource: header)',
    meBearer.status === 200 && meBearer.json.account && meBearer.json.account.username === TEST_USER &&
    meBearer.json.sessionSource === 'header' && meBearer.json.remember === true,
    JSON.stringify({ account: meBearer.json.account && meBearer.json.account.username, source: meBearer.json.sessionSource }));
  check('토큰 복원 시 Set-Cookie(sudabang_sid, Max-Age 30일, HttpOnly) 재발급',
    meBearer.sid === login.sid && meBearer.rawCookies.some((c) => c.startsWith('sudabang_sid=') && /Max-Age=2592000/i.test(c) && /HttpOnly/i.test(c)),
    JSON.stringify(meBearer.rawCookies));
  const restoredCookie = meBearer.cookie;
  const wsb = wsClient('bearer-restored', restoredCookie);
  clients.push(wsb);
  const jb = await joinRoom(wsb, { room: 'free', nickname: '계정닉네임' });
  check('복원된 쿠키로 WebSocket 입장 -> 계정 상태(acct:<username>)로 연결',
    jb.you.id === `acct:${TEST_USER}` && jb.you.account && jb.you.account.username === TEST_USER,
    JSON.stringify(jb.you));
  await wsb.close();

  const meXToken = await call('GET', '/api/auth/me', { headers: { 'X-Session-Token': loginToken } });
  check('X-Session-Token 헤더로도 세션 복원',
    meXToken.status === 200 && meXToken.json.account && meXToken.json.account.username === TEST_USER && meXToken.json.sessionSource === 'header',
    JSON.stringify(meXToken.json));
  const roomsBearer = await call('GET', '/api/account/rooms', { headers: { Authorization: `Bearer ${loginToken}` } });
  check('Bearer 토큰으로 다른 인증 API(/api/account/rooms)도 복원',
    roomsBearer.status === 200 && roomsBearer.json.ok === true, JSON.stringify(roomsBearer.json));

  // 로그인 상태 유지 OFF: 브라우저 세션 쿠키(Max-Age/Expires 없음), 토큰 미발급, DB remember=false
  const offLogin = await call('POST', '/api/auth/login', { body: { username: TEST_USER, password: TEST_USER_PW, remember: false } });
  check('로그인 유지 OFF -> 토큰 미발급(token:null), remember:false',
    offLogin.status === 200 && offLogin.json.account && offLogin.json.remember === false && offLogin.json.token === null,
    JSON.stringify({ remember: offLogin.json.remember, token: offLogin.json.token }));
  check('로그인 유지 OFF -> 세션 쿠키(Max-Age/Expires 없음, HttpOnly)',
    offLogin.rawCookies.some((c) => c.startsWith('sudabang_sid=') && /HttpOnly/i.test(c) && !/Max-Age/i.test(c) && !/Expires/i.test(c)),
    JSON.stringify(offLogin.rawCookies));
  const offCookie = offLogin.cookie;
  const offSessions = await sql('SELECT remember FROM sessions WHERE username = $1 AND remember = FALSE', [TEST_USER]);
  check('DB 세션: remember=false로 저장', offSessions.length === 1 && offSessions[0].remember === false, JSON.stringify(offSessions));
  const meOff = await call('GET', '/api/auth/me', { cookie: offCookie });
  check('로그인 유지 OFF 세션 쿠키로 /api/auth/me -> 계정 (sessionSource: cookie)',
    meOff.status === 200 && meOff.json.account && meOff.json.account.username === TEST_USER && meOff.json.sessionSource === 'cookie',
    JSON.stringify(meOff.json.account && { u: meOff.json.account.username, s: meOff.json.sessionSource }));
  await sql("UPDATE sessions SET expires_at = NOW() + INTERVAL '5 days' WHERE username = $1 AND remember = FALSE", [TEST_USER]);
  const meOffSlide = await call('GET', '/api/auth/me', { cookie: offCookie });
  const offSlid = (await sql('SELECT expires_at FROM sessions WHERE username = $1 AND remember = FALSE', [TEST_USER]))[0];
  const offSlidDays = (new Date(offSlid.expires_at).getTime() - Date.now()) / 86400000;
  check('로그인 유지 OFF 슬라이딩 -> 만료는 연장, 쿠키는 세션 쿠키 유지(Max-Age 없음)',
    meOffSlide.json.account && offSlidDays > 29.9 && offSlidDays <= 30.05 &&
    meOffSlide.rawCookies.some((c) => c.startsWith('sudabang_sid=') && !/Max-Age/i.test(c) && !/Expires/i.test(c)),
    JSON.stringify({ offSlidDays, cookies: meOffSlide.rawCookies }));
  const offLogout = await call('POST', '/api/auth/logout', { cookie: offCookie });
  check('로그인 유지 OFF 세션 로그아웃 -> remember=false 세션 삭제',
    offLogout.status === 200 && (await sql('SELECT COUNT(*)::int AS n FROM sessions WHERE username = $1 AND remember = FALSE', [TEST_USER]))[0].n === 0);

  // 명시적 로그아웃 시 토큰 무효화 (Bearer 헤더만으로 로그아웃해도 서버 세션 삭제)
  const extraLogin = await call('POST', '/api/auth/login', { body: { username: TEST_USER, password: TEST_USER_PW, remember: true } });
  const extraToken = extraLogin.json.token;
  check('추가 로그인(로그인 유지 ON) 토큰 발급됨', typeof extraToken === 'string' && extraToken.length > 20);
  const bearerLogout = await call('POST', '/api/auth/logout', { headers: { Authorization: `Bearer ${extraToken}` } });
  check('Bearer 토큰으로 POST /api/auth/logout -> ok, 쿠키 만료(Max-Age=0)',
    bearerLogout.status === 200 && bearerLogout.json.ok === true && bearerLogout.rawCookies.some((c) => /Max-Age=0/i.test(c)),
    JSON.stringify(bearerLogout.rawCookies));
  const meAfterTokenLogout = await call('GET', '/api/auth/me', { headers: { Authorization: `Bearer ${extraToken}` } });
  check('로그아웃한 토큰으로 /api/auth/me -> account:null (토큰 무효화, 쿠키 재발급 없음)',
    meAfterTokenLogout.status === 200 && meAfterTokenLogout.json.ok === true && meAfterTokenLogout.json.account === null &&
    meAfterTokenLogout.rawCookies.length === 0,
    JSON.stringify({ account: meAfterTokenLogout.json.account, cookies: meAfterTokenLogout.rawCookies }));
  const extraHash = crypto.createHash('sha256').update(extraToken).digest('hex');
  check('로그아웃한 토큰의 세션은 DB에서도 삭제됨',
    (await sql('SELECT COUNT(*)::int AS n FROM sessions WHERE token_hash = $1', [extraHash]))[0].n === 0);
  const remainingSessions = (await sql('SELECT COUNT(*)::int AS n FROM sessions WHERE username = $1', [TEST_USER]))[0].n;
  check('남은 세션은 재로그인 세션 1개뿐', remainingSessions === 1, String(remainingSessions));

  // 6) Re-login restores message ownership
  console.log('\n[6) 재로그인 후 프로필/메시지 소유권 복원]');
  const u2 = wsClient('account-2', userCookie2);
  clients.push(u2);
  const j2 = await joinRoom(u2, {
    room: 'free',
    nickname: login.json.account.nickname,
    avatar: login.json.account.avatar
  });
  check('재로그인 후 입장: you.id 동일(acct:<username>), 아바타 복원',
    j2.you.id === `acct:${TEST_USER}` && j2.you.avatar && j2.you.avatar.type === 'image' && j2.you.avatar.value === TINY_PNG,
    JSON.stringify(j2.you));
  const hist1 = j2.history.find((m) => m.id === msg1.id);
  check('기존 대화 내역에서 본인 메시지 senderId가 acct:<username>과 일치 (내 메시지 인식)',
    Boolean(hist1) && hist1.senderId === `acct:${TEST_USER}` && hist1.text === '계정 첫 메시지', JSON.stringify(hist1));
  const msg2 = await sendAndWait(u2, '재로그인 두 번째 메시지');
  check('재로그인 후 보낸 메시지도 같은 senderId', msg2.senderId === `acct:${TEST_USER}`);

  // 7) Server restart
  console.log('\n[7) 서버 재시작 — 세션/계정/기록 유지]');
  await Promise.all([guest.close(), u1.close(), u2.close()]);
  await stopServer(srv);
  srv = null;
  srv = await startServer('after-restart', {
    ADMIN_BOOTSTRAP_ID: TEST_ADMIN,
    ADMIN_BOOTSTRAP_PASSWORD: TEST_ADMIN_PW
  });
  check('재시작 후 health: version 3.7.0, db.connected', srv.health.body.version === '3.7.0' && srv.health.body.db.connected === true);
  const meAfterRestart = await call('GET', '/api/auth/me', { cookie: userCookie2 });
  check('재시작 후에도 저장된 세션 쿠키로 로그인 유지 (/api/auth/me)',
    meAfterRestart.status === 200 && meAfterRestart.json.account && meAfterRestart.json.account.username === TEST_USER &&
    meAfterRestart.json.account.nickname === '계정닉네임' &&
    meAfterRestart.json.account.avatar && meAfterRestart.json.account.avatar.value === TINY_PNG, JSON.stringify(meAfterRestart.json));
  const u3 = wsClient('account-3', userCookie2);
  clients.push(u3);
  const j3 = await joinRoom(u3, { room: 'free', nickname: '계정닉네임', avatar: { type: 'image', value: TINY_PNG } });
  check('재시작 후 입장: 기록 2건 모두 acct:<username> 소유로 복원',
    j3.history.length >= 2 && j3.history.every((m) => m.senderId === `acct:${TEST_USER}`) &&
    j3.history.some((m) => m.text === '계정 첫 메시지') && j3.history.some((m) => m.text === '재로그인 두 번째 메시지'),
    JSON.stringify(j3.history.map((m) => ({ t: m.text, s: m.senderId }))));

  // 8) Admin mode + permissions
  console.log('\n[8) 관리자 모드 + 일반 사용자 차단(403)]');
  const adminLogin = await call('POST', '/api/auth/login', { body: { username: TEST_ADMIN, password: TEST_ADMIN_PW } });
  check('관리자 로그인 -> 200, role=admin',
    adminLogin.status === 200 && adminLogin.json.account.role === 'admin' && adminLogin.sid.length > 20, JSON.stringify(adminLogin.json));
  const adminCookie = adminLogin.cookie;

  const forbiddenChecks = [
    ['GET /api/admin/overview', 'GET', '/api/admin/overview'],
    ['GET /api/admin/rooms', 'GET', '/api/admin/rooms'],
    ['GET /api/admin/accounts', 'GET', '/api/admin/accounts'],
    ['DELETE /api/admin/messages/:id', 'DELETE', `/api/admin/messages/${msg1.id}`],
    ['POST /api/admin/free/clear', 'POST', '/api/admin/free/clear'],
    ['PUT /api/admin/free/notice', 'PUT', '/api/admin/free/notice', { notice: 'x' }],
    ['POST /api/admin/accounts/:u/ban', 'POST', `/api/admin/accounts/${TEST_USER}/ban`, { banned: true }]
  ];
  let forbiddenPassed = 0;
  for (const [label, method, p, body] of forbiddenChecks) {
    const r = await call(method, p, { cookie: userCookie2, body });
    if (r.status === 403 && r.json && r.json.code === 'admin_required') forbiddenPassed += 1;
    else console.log(`    (unexpected ${label}: ${r.status} ${JSON.stringify(r.json)})`);
  }
  check(`일반 계정의 관리자 API 호출 ${forbiddenChecks.length}종 모두 403 admin_required`,
    forbiddenPassed === forbiddenChecks.length, `${forbiddenPassed}/${forbiddenChecks.length}`);
  const anonAdmin = await call('GET', '/api/admin/overview');
  check('로그인 없이 관리자 API -> 401 login_required', anonAdmin.status === 401 && anonAdmin.json.code === 'login_required');

  const overview = await call('GET', '/api/admin/overview', { cookie: adminCookie });
  check('관리자 overview: 통계/접속자/자유채팅 정보',
    overview.status === 200 && overview.json.stats && overview.json.stats.accounts >= 2 &&
    overview.json.stats.freeMessages >= 2 &&
    overview.json.online.some((p) => p.account === TEST_USER && p.room === 'free') &&
    overview.json.freeRoom && overview.json.freeRoom.isFree === true, JSON.stringify(overview.json));

  // Team room + admin room management
  const roomRes = await call('POST', '/api/rooms', { body: { name: '관리자 통제 테스트방', tag: '스터디' } });
  createdCode = roomRes.json && roomRes.json.room && roomRes.json.room.code;
  check('팀 방 생성 (테스트용)', roomRes.status === 201 && /^[A-Z0-9]{6}$/.test(String(createdCode)));
  const t1 = wsClient('team-user-1', userCookie2);
  clients.push(t1);
  const tj1 = await joinRoom(t1, { room: createdCode, nickname: '계정닉네임', avatar: { type: 'image', value: TINY_PNG } });
  check('계정으로 팀 방 입장 (senderId acct:<username>)', tj1.you.id === `acct:${TEST_USER}`);
  const tmsg1 = await sendAndWait(t1, '팀 메시지 하나');
  const tmsg2 = await sendAndWait(t1, '팀 메시지 둘');

  // --- v3: 참여 중인 팀방(account_rooms) 유지/명시적 나가기 ---
  console.log('\n[8.5) 내 팀 채팅방 유지(account_rooms) + 명시적 나가기]');
  await t1.waitFor((m) => m.type === 'message' && m.message.text === '팀 메시지 둘', 6000, 'team msg echo').catch(() => {});
  await sleep(500);
  const memberRows = await sql('SELECT username, room_code FROM account_rooms WHERE username = $1 AND room_code = $2', [TEST_USER, createdCode]);
  check('로그인 계정이 팀방에 입장하면 account_rooms에 저장됨', memberRows.length === 1, JSON.stringify(memberRows));
  const accRooms1 = await call('GET', '/api/account/rooms', { cookie: userCookie2 });
  check('GET /api/account/rooms: 참여 중인 팀방 + 자유채팅 목록 반환',
    accRooms1.status === 200 && accRooms1.json.ok === true &&
    (accRooms1.json.rooms || []).some((r) => r.code === createdCode && r.room.name === '관리자 통제 테스트방') &&
    accRooms1.json.free && accRooms1.json.free.room.isFree === true,
    JSON.stringify(accRooms1.json && { rooms: accRooms1.json.rooms, free: accRooms1.json.free && accRooms1.json.free.code }));
  const accRoomsAnon = await call('GET', '/api/account/rooms');
  check('로그인 없이 GET /api/account/rooms -> 401 login_required', accRoomsAnon.status === 401 && accRoomsAnon.json.code === 'login_required');
  // 단순 소켓 종료(새로고침·뒤로가기 등)는 참여 유지
  await t1.close();
  await sleep(500);
  const memberStill = await sql('SELECT COUNT(*)::int AS n FROM account_rooms WHERE username = $1 AND room_code = $2', [TEST_USER, createdCode]);
  check('소켓만 닫기(새로고침 등)로는 account_rooms에서 빠지지 않음', memberStill[0].n === 1, JSON.stringify(memberStill));
  // 다시 접속해 명시적으로 나가기
  const t1b = wsClient('team-user-1b', userCookie2);
  clients.push(t1b);
  const tj1b = await joinRoom(t1b, { room: createdCode, nickname: '계정닉네임' });
  check('재접속 시에도 같은 팀방 입장 가능', tj1b.room.code === createdCode);
  t1b.send({ type: 'leave-room' });
  const leftEvt = await t1b.waitFor((m) => m.type === 'room-left' && m.room === createdCode, 8000, 'room-left');
  check('명시적 leave-room -> room-left 응답', Boolean(leftEvt));
  await sleep(500);
  const memberAfterLeave = await sql('SELECT COUNT(*)::int AS n FROM account_rooms WHERE username = $1 AND room_code = $2', [TEST_USER, createdCode]);
  check('명시적 나가기 후 account_rooms에서 제거됨', memberAfterLeave[0].n === 0, JSON.stringify(memberAfterLeave));
  const accRooms2 = await call('GET', '/api/account/rooms', { cookie: userCookie2 });
  check('나가기 후 GET /api/account/rooms 목록에서 사라짐', !(accRooms2.json.rooms || []).some((r) => r.code === createdCode));
  // HTTP fallback 나가기 + 재입장 멤버십 복구
  const t1c = wsClient('team-user-1c', userCookie2);
  clients.push(t1c);
  await joinRoom(t1c, { room: createdCode, nickname: '계정닉네임' });
  await sleep(300);
  const httpLeave = await call('POST', `/api/account/rooms/${createdCode}/leave`, { cookie: userCookie2 });
  check('POST /api/account/rooms/:code/leave -> 200, 목록 제거', httpLeave.status === 200 && httpLeave.json.ok === true && (await sql('SELECT COUNT(*)::int AS n FROM account_rooms WHERE username = $1 AND room_code = $2', [TEST_USER, createdCode]))[0].n === 0);
  t1c.send({ type: 'leave' });
  await t1c.close();
  // 다시 입장시켜 관리자 방 테스트 이어가기
  const t1d = wsClient('team-user-1d', userCookie2);
  clients.push(t1d);
  await joinRoom(t1d, { room: createdCode, nickname: '계정닉네임', avatar: { type: 'image', value: TINY_PNG } });

  const forbiddenRoom = await call('POST', `/api/admin/rooms/${createdCode}/clear`, { cookie: userCookie2 });
  const forbiddenRoomDel = await call('DELETE', `/api/admin/rooms/${createdCode}`, { cookie: userCookie2 });
  check('일반 계정 팀 방 초기화/삭제 -> 403',
    forbiddenRoom.status === 403 && forbiddenRoomDel.status === 403);

  const adminRooms = await call('GET', '/api/admin/rooms', { cookie: adminCookie });
  const listed = (adminRooms.json.rooms || []).find((r) => r.code === createdCode);
  check('관리자 팀 방 목록: 코드·이름·메시지 수 포함',
    adminRooms.status === 200 && Boolean(listed) && listed.name === '관리자 통제 테스트방' &&
    listed.chatMessages === 2 && listed.totalMessages >= 2 && listed.onlineCount === 1, JSON.stringify(listed));
  // Message deletion (free room) — live broadcast + DB removal
  console.log('\n[9) 관리자 메시지 삭제 / 자유채팅 초기화 / 공지]');
  const del1 = await call('DELETE', `/api/admin/messages/${msg1.id}`, { cookie: adminCookie });
  check('관리자 메시지 삭제 -> 200', del1.status === 200 && del1.json.ok === true, JSON.stringify(del1.json));
  const delEvt = await u3.waitFor((m) => m.type === 'message-deleted' && m.id === msg1.id, 8000, 'message-deleted to user');
  check('접속 중인 클라이언트에 message-deleted 실시간 전달', Boolean(delEvt));
  await sleep(500);
  check('삭제된 메시지는 DB에서 제거됨',
    (await sql('SELECT COUNT(*)::int AS n FROM messages WHERE id = $1', [msg1.id]))[0].n === 0);
  const delAgain = await call('DELETE', `/api/admin/messages/${msg1.id}`, { cookie: adminCookie });
  check('이미 삭제된 메시지 다시 삭제 -> 404 message_not_found', delAgain.status === 404 && delAgain.json.code === 'message_not_found');

  // Free chat clear
  const freeClear = await call('POST', '/api/admin/free/clear', { cookie: adminCookie });
  check('관리자 자유채팅 초기화 -> 200, removed >= 1',
    freeClear.status === 200 && freeClear.json.ok === true && freeClear.json.removed >= 1, JSON.stringify(freeClear.json));
  const clearEvt = await u3.waitFor((m) => m.type === 'room-cleared' && m.room === 'free', 8000, 'room-cleared free');
  check('자유채팅 접속 클라이언트에 room-cleared 실시간 전달', Boolean(clearEvt));
  await sleep(500);
  check('자유채팅 메시지 DB 0건', (await sql("SELECT COUNT(*)::int AS n FROM messages WHERE room_code = 'free'"))[0].n === 0);
  const u4 = wsClient('account-4', userCookie2);
  clients.push(u4);
  const j4 = await joinRoom(u4, { room: 'free', nickname: '계정닉네임', avatar: { type: 'image', value: TINY_PNG } });
  check('자유채팅 초기화 후 새로 입장하면 히스토리 비어 있음', j4.history.length === 0, JSON.stringify(j4.history));

  // Free chat notice
  const noticeRes = await call('PUT', '/api/admin/free/notice', { cookie: adminCookie, body: { notice: '운영 공지 테스트 — 매너 채팅해요!' } });
  check('관리자 자유채팅 공지 설정 -> 200', noticeRes.status === 200 && noticeRes.json.room.notice === '운영 공지 테스트 — 매너 채팅해요!', JSON.stringify(noticeRes.json));
  const noticeEvt = await u4.waitFor((m) => m.type === 'room-settings' && m.room && m.room.notice === '운영 공지 테스트 — 매너 채팅해요!', 8000, 'room-settings');
  check('자유채팅 접속 클라이언트에 공지 변경 실시간 전달 (room-settings)', Boolean(noticeEvt));
  check('자유채팅 공지 DB(rooms.notice) 저장',
    (await sql("SELECT notice FROM rooms WHERE code = 'free'"))[0].notice === '운영 공지 테스트 — 매너 채팅해요!');

  // Team room clear + delete
  console.log('\n[10) 관리자 팀 방 초기화 / 강제 닫기]');
  const tClear = await call('POST', `/api/admin/rooms/${createdCode}/clear`, { cookie: adminCookie });
  check('관리자 팀 방 메시지 초기화 -> 200, removed >= 2',
    tClear.status === 200 && tClear.json.ok === true && tClear.json.removed >= 2, JSON.stringify(tClear.json));
  const tClearEvt = await t1d.waitFor((m) => m.type === 'room-cleared' && m.room === createdCode, 8000, 'room-cleared team');
  check('팀 방 클라이언트에 room-cleared 실시간 전달', Boolean(tClearEvt));
  await sleep(500);
  check('팀 방 메시지 DB 0건', (await sql('SELECT COUNT(*)::int AS n FROM messages WHERE room_code = $1', [createdCode]))[0].n === 0);

  const tmsg3 = await sendAndWait(t1d, '닫기 직전 메시지');
  check('초기화 뒤 팀 방에 새 메시지 전송 가능', Boolean(tmsg3.id));
  const tDel = await call('DELETE', `/api/admin/rooms/${createdCode}`, { cookie: adminCookie });
  check('관리자 팀 방 강제 삭제 -> 200', tDel.status === 200 && tDel.json.ok === true, JSON.stringify(tDel.json));
  const closedEvt = await t1d.waitFor((m) => m.type === 'room-closed' && m.room === createdCode, 8000, 'room-closed');
  check('팀 방 클라이언트에 room-closed 전달', Boolean(closedEvt));
  const closedSocket = await t1d.waitClosed(6000);
  check('닫힌 팀 방의 클라이언트 소켓 종료', closedSocket === true, `closeCode=${t1d.closeCode()}`);
  await sleep(400);
  const roomAfter = await call('GET', `/api/rooms/${createdCode}`);
  check('삭제된 팀 방은 조회 불가 (404)', roomAfter.status === 404 && roomAfter.json.code === 'room_not_found');
  check('삭제된 팀 방/메시지가 DB에서도 제거', (await sql('SELECT COUNT(*)::int AS n FROM rooms WHERE code = $1', [createdCode]))[0].n === 0 &&
    (await sql('SELECT COUNT(*)::int AS n FROM messages WHERE room_code = $1', [createdCode]))[0].n === 0);
  check('관리자가 팀 방을 강제 삭제하면 account_rooms에서도 자동 제거 (FK cascade)',
    (await sql('SELECT COUNT(*)::int AS n FROM account_rooms WHERE room_code = $1', [createdCode]))[0].n === 0);
  createdCode = null;

  // Account ban / unban
  console.log('\n[11) 계정 차단 / 해제]');
  const banAdmin = await call('POST', `/api/admin/accounts/${TEST_ADMIN}/ban`, { cookie: adminCookie, body: { banned: true } });
  check('관리자 계정은 차단 불가 -> 400 cannot_ban_admin', banAdmin.status === 400 && banAdmin.json.code === 'cannot_ban_admin');

  // A session that survives while the account is flagged banned (e.g. direct DB flag) must be rejected on join.
  await sql('UPDATE accounts SET is_banned = TRUE WHERE username = $1', [TEST_USER]);
  const uBanned = wsClient('banned-session-ws', userCookie2);
  clients.push(uBanned);
  uBanned.send({ type: 'join', room: 'free', nickname: '차단된사람' });
  const bannedJoin = await uBanned.waitFor((m) => m.type === 'join-error' || m.type === 'joined', 8000, 'banned join result');
  check('차단된 계정의 세션으로 채팅 입장 -> join-error account_banned',
    bannedJoin.type === 'join-error' && bannedJoin.code === 'account_banned', JSON.stringify(bannedJoin));
  await uBanned.close();
  await sql('UPDATE accounts SET is_banned = FALSE WHERE username = $1', [TEST_USER]);

  const ban = await call('POST', `/api/admin/accounts/${TEST_USER}/ban`, { cookie: adminCookie, body: { banned: true } });
  check('일반 계정 차단 -> 200, isBanned:true',
    ban.status === 200 && ban.json.account.isBanned === true && (await sql('SELECT is_banned FROM accounts WHERE username = $1', [TEST_USER]))[0].is_banned === true,
    JSON.stringify(ban.json));
  const banEvt = await u4.waitFor((m) => m.type === 'account-banned', 8000, 'account-banned');
  check('차단된 계정의 접속 중 클라이언트에 account-banned 전달 + 소켓 종료', Boolean(banEvt) && (await u4.waitClosed(6000)));
  check('차단 시 계정의 모든 세션 삭제', (await sql('SELECT COUNT(*)::int AS n FROM sessions WHERE username = $1', [TEST_USER]))[0].n === 0);
  const meBanned = await call('GET', '/api/auth/me', { cookie: userCookie2 });
  check('차단된 계정의 기존 쿠키는 무효 (/api/auth/me -> account:null)', meBanned.json.account === null);
  const loginBanned = await call('POST', '/api/auth/login', { body: { username: TEST_USER, password: TEST_USER_PW } });
  check('차단된 계정 로그인 -> 403 account_banned (한국어)',
    loginBanned.status === 403 && loginBanned.json.code === 'account_banned' && loginBanned.json.error.includes('차단된 계정'), JSON.stringify(loginBanned.json));
  const u5 = wsClient('banned-old-cookie-ws', userCookie2);
  clients.push(u5);
  const oldCookieJoin = await joinRoom(u5, { room: 'free', nickname: '차단된사람' });
  check('세션이 삭제된 차단 계정의 옛 쿠키는 계정 신원(acct:) 없이 손님으로만 입장',
    oldCookieJoin.you.account === null && !String(oldCookieJoin.you.id).startsWith('acct:'));
  await u5.close();
  const guest2 = wsClient('guest-still-ok');
  clients.push(guest2);
  const gj = await joinRoom(guest2, { room: 'free', nickname: '차단과무관' });
  check('차단돼도 일반 손님 입장은 정상', gj.room.isFree === true);
  await guest2.close();

  const accountsList = await call('GET', '/api/admin/accounts', { cookie: adminCookie });
  const listedUser = (accountsList.json.accounts || []).find((a) => a.username === TEST_USER);
  check('관리자 계정 목록: 비밀번호 해시 없이 상태 포함',
    accountsList.status === 200 && Boolean(listedUser) && listedUser.isBanned === true &&
    !JSON.stringify(accountsList.json).includes('password_hash') && !JSON.stringify(accountsList.json).includes('scrypt$'));

  const unban = await call('POST', `/api/admin/accounts/${TEST_USER}/ban`, { cookie: adminCookie, body: { banned: false } });
  check('차단 해제 -> 200, isBanned:false', unban.status === 200 && unban.json.account.isBanned === false);
  const loginAgain = await call('POST', '/api/auth/login', { body: { username: TEST_USER, password: TEST_USER_PW } });
  check('차단 해제 후 다시 로그인 가능 -> 200', loginAgain.status === 200 && loginAgain.json.account.username === TEST_USER);
  const u6 = wsClient('unbanned-ws', loginAgain.cookie);
  clients.push(u6);
  const j6 = await joinRoom(u6, { room: 'free', nickname: '계정닉네임' });
  check('차단 해제 후 채팅 입장 가능', j6.you.id === `acct:${TEST_USER}`);
  await u6.close();

  const adminLogout = await call('POST', '/api/auth/logout', { cookie: adminCookie });
  check('관리자 로그아웃 -> ok', adminLogout.status === 200 && adminLogout.json.ok === true);

  // 9) Cleanup
  console.log('\n[12) 테스트 데이터 정리]');
  for (const c of clients) { try { await c.close(); } catch (_) {} }
  await sleep(500);
  await stopServer(srv);
  srv = null;
  await sql('DELETE FROM messages');
  await sql('DELETE FROM rooms WHERE is_free = FALSE');
  await sql('DELETE FROM room_reads');
  await sql("UPDATE rooms SET notice = '' WHERE code = 'free'");
  for (const u of TEST_ACCOUNTS) await sql('DELETE FROM accounts WHERE username = $1', [u]);
  const leftAccounts = (await sql("SELECT COUNT(*)::int AS n FROM accounts WHERE username LIKE 'zz_test_%'"))[0].n;
  const leftSessions = (await sql("SELECT COUNT(*)::int AS n FROM sessions WHERE username LIKE 'zz_test_%'"))[0].n;
  const leftMsgs = (await sql('SELECT COUNT(*)::int AS n FROM messages'))[0].n;
  const leftRooms = (await sql('SELECT COUNT(*)::int AS n FROM rooms WHERE is_free = FALSE'))[0].n;
  const freeRow = (await sql("SELECT COUNT(*)::int AS n FROM rooms WHERE code = 'free' AND is_free = TRUE"))[0].n;
  check('정리 완료: 테스트 계정/세션/메시지/팀 방 0, 자유채팅 방 row 유지',
    leftAccounts === 0 && leftSessions === 0 && leftMsgs === 0 && leftRooms === 0 && freeRow === 1,
    JSON.stringify({ leftAccounts, leftSessions, leftMsgs, leftRooms, freeRow }));

  console.log(`\nRESULT: ${passed} passed, ${failed} failed`);
  exitCode = failed ? 1 : 0;
} catch (err) {
  console.error('\nTEST ERROR:', err && err.message ? err.message : err);
  exitCode = 2;
} finally {
  for (const c of clients) { try { await c.close(); } catch (_) {} }
  await stopServer(srv);
  try {
    await sql('DELETE FROM messages');
    await sql('DELETE FROM rooms WHERE is_free = FALSE');
    await sql("UPDATE rooms SET notice = '' WHERE code = 'free'");
    for (const u of TEST_ACCOUNTS) await sql('DELETE FROM accounts WHERE username = $1', [u]);
  } catch (_) {}
  try { await pool.end(); } catch (_) {}
}
process.exit(exitCode);
