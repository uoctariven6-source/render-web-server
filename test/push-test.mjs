// End-to-end PWA Web Push test for 수다방 v4.0.0 (Neon Postgres, isolated schema).
//
// Verifies:
//   1) push_subscriptions 스키마 (endpoint PK, p256dh, auth, account_id, guest_id, rooms_json, muted, updated_at)
//   2) v4.0.0 로그인 전용 정책:
//      - 게스트(비로그인) 구독은 401 login_required 로 거부
//      - /api/push/test 는 로그인한 본인 계정 구독에서만 동작 (비로그인 401, 타인 endpoint 403)
//      - 메시지 푸시는 account_id = acct:<username> 구독에만 발송 (레거시 게스트 행은 건너뜀)
//   3) GET /api/push/vapid-public-key · POST /api/push/subscribe · /unsubscribe · /test
//   4) 구독 저장(계정) · upsert 덮어쓰기 · 방 목록 필터 · muted
//   5) 실제 web-push 암호화 발송 (로컬 HTTPS mock 푸시 서비스로 VAPID/TTL/urgency 헤더 검증)
//   6) 채팅방 새 메시지 → 방을 보고 있지 않은 계정 구독자에게만 발송
//      - 방에 들어가 있는 소켓이라도 presence active:false (화면 꺼짐/백그라운드) 이면 즉시 푸시 발송
//      - presence active:true 로 돌아오면 다시 푸시를 건너뜀
//   7) 로그아웃(POST /api/auth/logout) 시 해당 브라우저(endpoint) 구독 삭제 / endpoint 없으면 계정 전체 삭제
//   8) 404/410 만료 구독 자동 삭제
//   9) 서버 재시작 후 구독 유지 + 방 삭제 시 rooms_json 정리
//  10) VAPID 미설정 서버에서는 push 비활성 안내 (503)
//
// Run:  NEON_DATABASE_URL="postgresql://..." node test/push-test.mjs
import { spawn, spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import https from 'node:https';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import WebSocket from 'ws';
import { Pool, neonConfig } from '@neondatabase/serverless';
import * as webpush from 'web-push';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SHIM = path.join(__dirname, 'neon-pg-shim.cjs');

const DB_URL = process.env.TEST_DATABASE_URL || process.env.NEON_DATABASE_URL || process.env.DATABASE_URL || '';
if (!DB_URL) {
  console.error('NEON_DATABASE_URL is required to run the push test.');
  process.exit(2);
}

const PORT = 3121;
const BASE = `http://127.0.0.1:${PORT}`;
const WS_URL = `ws://127.0.0.1:${PORT}/ws`;
const NOKEY_PORT = 3122;
const NOKEY_BASE = `http://127.0.0.1:${NOKEY_PORT}`;
const TEST_PW = 'push-test-1234';
const ACCT = {
  a: 'zz_push_a',
  b: 'zz_push_b',
  c: 'zz_push_c',
  d: 'zz_push_d',
  e: 'zz_push_e',
  f: 'zz_push_f',
  g: 'zz_push_g'
};

const VAPID = webpush.generateVAPIDKeys();
const VAPID_SUBJECT = 'mailto:push-test@example.com';

let passed = 0;
let failed = 0;
function check(name, cond, extra = '') {
  if (cond) { passed += 1; console.log(`  PASS  ${name}`); }
  else { failed += 1; console.log(`  FAIL  ${name}${extra ? ' :: ' + extra : ''}`); }
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitUntil(fn, timeout = 6000, interval = 50) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    try { if (await fn()) return true; } catch (_) { /* keep waiting */ }
    await sleep(interval);
  }
  return false;
}

neonConfig.webSocketConstructor = WebSocket;
const pool = new Pool({ connectionString: DB_URL });
const sql = async (text, params) => (await pool.query(text, params)).rows;

// --- Local HTTPS mock push service -----------------------------------------
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sudabang-push-'));
const certPath = path.join(tmpDir, 'cert.pem');
const keyPath = path.join(tmpDir, 'key.pem');
{
  const r = spawnSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-keyout', keyPath, '-out', certPath,
    '-days', '2', '-subj', '/CN=127.0.0.1'], { encoding: 'utf8' });
  if (r.status !== 0) {
    console.error('openssl is required for the local HTTPS push mock:', r.stderr || r.error);
    process.exit(2);
  }
}
const received = []; // { path, headers, body }
const mockStatus = new Map(); // path -> status code (default 201)
const mockServer = https.createServer(
  { key: fs.readFileSync(keyPath), cert: fs.readFileSync(certPath) },
  (req, res) => {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      const body = Buffer.concat(chunks);
      received.push({ path: req.url, headers: req.headers, body });
      const status = mockStatus.get(req.url) || 201;
      res.writeHead(status, { 'Content-Type': 'text/plain' });
      res.end(status === 201 ? 'ok' : 'gone');
    });
  }
);
await new Promise((resolve) => mockServer.listen(0, '127.0.0.1', resolve));
const MOCK_PORT = mockServer.address().port;
const mockEndpoint = (name) => `https://127.0.0.1:${MOCK_PORT}/push/${name}`;
const mockHits = (name) => received.filter((r) => r.path === `/push/${name}`);

function newKeyMaterial() {
  const ecdh = crypto.createECDH('prime256v1');
  ecdh.generateKeys();
  return {
    p256dh: ecdh.getPublicKey().toString('base64url'),
    auth: crypto.randomBytes(16).toString('base64url')
  };
}

function mockSubscription(name) {
  return { endpoint: mockEndpoint(name), keys: newKeyMaterial() };
}

async function call(base, method, apiPath, { body, cookie } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (cookie) headers['Cookie'] = cookie;
  const res = await fetch(`${base}${apiPath}`, {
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
  return { status: res.status, json, cookie: sidPair };
}

async function waitForServer(base, timeoutMs = 45000) {
  const deadline = Date.now() + timeoutMs;
  let last = null;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`${base}/api/health`);
      if (res.ok) {
        last = await res.json();
        if (last && last.ok === true && last.db && last.db.connected === true) return last;
      }
    } catch (_) { /* not up yet */ }
    await sleep(200);
  }
  throw new Error(`server did not become healthy in ${timeoutMs}ms (last=${JSON.stringify(last)})`);
}

async function startServer(label, port, extraEnv = {}) {
  const env = { ...process.env, PORT: String(port), DATABASE_URL: DB_URL, NODE_OPTIONS: `--require ${SHIM}`, ...extraEnv };
  if (!('VAPID_PUBLIC_KEY' in extraEnv)) { delete env.VAPID_PUBLIC_KEY; delete env.VAPID_PRIVATE_KEY; }
  const child = spawn(process.execPath, ['server.js'], {
    cwd: ROOT,
    env,
    stdio: ['ignore', 'pipe', 'pipe']
  });
  let log = '';
  child.stdout.on('data', (d) => { log += d.toString(); });
  child.stderr.on('data', (d) => { log += d.toString(); });
  try {
    await waitForServer(`http://127.0.0.1:${port}`);
  } catch (err) {
    throw new Error(`[${label}] ${err.message}\n--- server log ---\n${log}`);
  }
  return { child, label, log: () => log };
}

async function stopServer(srv) {
  if (!srv || !srv.child || srv.child.exitCode !== null) return;
  await new Promise((resolve) => {
    const timer = setTimeout(() => { try { srv.child.kill('SIGKILL'); } catch (_) {} resolve(); }, 5000);
    srv.child.once('exit', () => { clearTimeout(timer); resolve(); });
    try { srv.child.kill('SIGTERM'); } catch (_) { clearTimeout(timer); resolve(); }
  });
  await sleep(250);
}

function wsClient(label, cookie) {
  const ws = cookie ? new WebSocket(WS_URL, { headers: { Cookie: cookie } }) : new WebSocket(WS_URL);
  const inbox = [];
  ws.on('message', (d) => { try { inbox.push(JSON.parse(d.toString())); } catch (_) {} });
  ws.on('error', () => {});
  const opened = new Promise((resolve, reject) => { ws.once('open', resolve); ws.once('error', reject); });
  return {
    label, ws, inbox,
    open: () => opened,
    send: (o) => ws.send(JSON.stringify(o)),
    waitFor: async (pred, timeout = 5000) => {
      const start = Date.now();
      while (Date.now() - start < timeout) {
        const i = inbox.findIndex(pred);
        if (i >= 0) return inbox.splice(i, 1)[0];
        await sleep(20);
      }
      return undefined;
    },
    close: () => { try { ws.close(); } catch (_) {} }
  };
}

async function joinRoom(label, room, nickname, guestId, cookie) {
  const c = wsClient(label, cookie);
  await c.open();
  await c.send({ type: 'join', room, nickname, avatar: { type: 'preset', id: 'cat' }, guestId });
  const joined = await c.waitFor((m) => m.type === 'joined');
  if (!joined) throw new Error(`${label} failed to join ${room}`);
  return c;
}

// Register an account and keep the session cookie issued by /api/auth/register.
async function registerAccount(base, username) {
  const reg = await call(base, 'POST', '/api/auth/register', { body: { username, password: TEST_PW } });
  if (reg.status !== 201 || !reg.json || reg.json.ok !== true || !reg.cookie) {
    throw new Error(`register ${username} failed: ${JSON.stringify(reg)}`);
  }
  return reg.cookie;
}

const PUSH_ENV = {
  VAPID_PUBLIC_KEY: VAPID.publicKey,
  VAPID_PRIVATE_KEY: VAPID.privateKey,
  VAPID_SUBJECT,
  NODE_TLS_REJECT_UNAUTHORIZED: '0'
};

let srv = null;
let noKeySrv = null;
const cookies = {};
let roomCode = '';
try {
  console.log(`Push test against isolated DB (${DB_URL.replace(/:\/\/[^@]*@/, '://***@').slice(0, 80)}…)`);
  srv = await startServer('main', PORT, PUSH_ENV);

  // ---- 1) Schema ----------------------------------------------------------
  console.log('\n[스키마 · VAPID 공개키]');
  const cols = await sql(
    `SELECT column_name, data_type FROM information_schema.columns
     WHERE table_schema = current_schema() AND table_name = 'push_subscriptions'
     ORDER BY ordinal_position`
  );
  const colNames = cols.map((c) => c.column_name);
  check('push_subscriptions 테이블이 생성됨',
    ['endpoint', 'p256dh', 'auth', 'account_id', 'guest_id', 'rooms_json', 'muted', 'updated_at'].every((c) => colNames.includes(c)),
    JSON.stringify(colNames));
  const pk = await sql(
    `SELECT a.attname FROM pg_index i
     JOIN pg_attribute a ON a.attrelid = i.indrelid AND a.attnum = ANY(i.indkey)
     WHERE i.indrelid = 'push_subscriptions'::regclass AND i.indisprimary`
  );
  check('endpoint 가 기본키(PK)', pk.length === 1 && pk[0].attname === 'endpoint', JSON.stringify(pk));
  const roomsType = cols.find((c) => c.column_name === 'rooms_json');
  check('rooms_json 은 jsonb', roomsType && roomsType.data_type === 'jsonb', JSON.stringify(roomsType));

  const health = await (await fetch(`${BASE}/api/health`)).json();
  check('GET /api/health -> version 4.0.0, push.enabled true',
    health.version === '4.0.0' && health.push && health.push.enabled === true, JSON.stringify(health));
  const vapid = await call(BASE, 'GET', '/api/push/vapid-public-key');
  check('GET /api/push/vapid-public-key -> enabled true + 공개키 반환 (개인키 미노출)',
    vapid.status === 200 && vapid.json.ok === true && vapid.json.enabled === true && vapid.json.publicKey === VAPID.publicKey &&
    !JSON.stringify(vapid.json).includes(VAPID.privateKey), JSON.stringify(vapid.json));

  // ---- 2) v3.8.1 login-only policy: guest reject / validation ---------------
  console.log('\n[v4.0.0 로그인 전용 구독 · 입력 검증]');
  const bad = await call(BASE, 'POST', '/api/push/subscribe', { body: { subscription: { endpoint: 'http://insecure.example/x', keys: newKeyMaterial() }, rooms: ['free'] } });
  check('http:// 엔드포인트는 400 invalid_subscription', bad.status === 400 && bad.json.code === 'invalid_subscription');
  const badKeys = await call(BASE, 'POST', '/api/push/subscribe', { body: { subscription: { endpoint: mockEndpoint('bad'), keys: { p256dh: '', auth: '' } } } });
  check('키가 비면 400 invalid_subscription', badKeys.status === 400 && badKeys.json.code === 'invalid_subscription');

  const subGuest = mockSubscription('guest');
  const resGuest = await call(BASE, 'POST', '/api/push/subscribe', {
    body: { subscription: subGuest, rooms: ['free'], guestId: 'guest-aaaa-1111', muted: false }
  });
  check('비로그인(게스트) 구독 -> 401 login_required',
    resGuest.status === 401 && resGuest.json && resGuest.json.ok === false && resGuest.json.code === 'login_required',
    JSON.stringify(resGuest.json));
  check('게스트 구독은 DB에 저장되지 않음',
    (await sql('SELECT COUNT(*)::int AS n FROM push_subscriptions WHERE endpoint = $1', [subGuest.endpoint]))[0].n === 0);

  // Accounts (register returns a session cookie).
  for (const key of Object.keys(ACCT)) cookies[key] = await registerAccount(BASE, ACCT[key]);
  check('테스트 계정 7개 등록 + 세션 쿠키 발급', Object.values(cookies).every((c) => c.startsWith('sudabang_sid=')));

  const subB = mockSubscription('b');
  const resB = await call(BASE, 'POST', '/api/push/subscribe', { body: { subscription: subB, rooms: ['free'], muted: false }, cookie: cookies.b });
  const rowB0 = (await sql('SELECT * FROM push_subscriptions WHERE endpoint = $1', [subB.endpoint]))[0];
  check('로그인 계정 구독: account_id = acct:<username>, guest_id null',
    resB.status === 200 && resB.json.account === true && resB.json.guest === false &&
    rowB0 && rowB0.account_id === `acct:${ACCT.b}` && rowB0.guest_id === null,
    JSON.stringify({ res: resB.json, row: rowB0 }));

  // ---- 3) Test push + encrypted delivery headers ---------------------------
  console.log('\n[테스트 푸시 · web-push 발송 헤더 · 소유자 확인]');
  const tAnon = await call(BASE, 'POST', '/api/push/test', { body: { endpoint: subB.endpoint } });
  check('비로그인 POST /api/push/test -> 401 login_required',
    tAnon.status === 401 && tAnon.json && tAnon.json.code === 'login_required', JSON.stringify(tAnon.json));
  const tOther = await call(BASE, 'POST', '/api/push/test', { body: { endpoint: subB.endpoint }, cookie: cookies.a });
  check('다른 계정의 구독 endpoint 로 테스트 -> 403 not_owner',
    tOther.status === 403 && tOther.json && tOther.json.code === 'not_owner', JSON.stringify(tOther.json));
  const tB = await call(BASE, 'POST', '/api/push/test', { body: { endpoint: subB.endpoint }, cookie: cookies.b });
  check('본인 계정 POST /api/push/test -> 200 sent true', tB.status === 200 && tB.json.ok === true && tB.json.sent === true, JSON.stringify(tB.json));
  check('mock 푸시 서비스가 1건 수신', await waitUntil(() => mockHits('b').length === 1, 3000));
  const hitB = mockHits('b')[0];
  check('암호화 본문 + aes128gcm 인코딩 + VAPID Authorization 헤더',
    Boolean(hitB) && hitB.body.length > 100 && hitB.headers['content-encoding'] === 'aes128gcm' &&
    typeof hitB.headers.authorization === 'string' && hitB.headers.authorization.startsWith('vapid t=') &&
    hitB.headers.authorization.includes(`k=${VAPID.publicKey}`), JSON.stringify(hitB && { h: hitB.headers, n: hitB.body.length }));
  check('긴급도 high + TTL 헤더 (테스트 600초)', Boolean(hitB) && hitB.headers.urgency === 'high' && String(hitB.headers.ttl) === '600',
    hitB ? `${hitB.headers.urgency}/${hitB.headers.ttl}` : 'no hit');

  const tMissing = await call(BASE, 'POST', '/api/push/test', { body: { endpoint: mockEndpoint('nobody') }, cookie: cookies.a });
  check('구독되지 않은 엔드포인트 테스트 -> 404 subscription_not_found', tMissing.status === 404 && tMissing.json.code === 'subscription_not_found');

  // ---- 4) Room + account subscriptions for dispatch ------------------------
  console.log('\n[채팅 메시지 → 로그인 계정 구독자 푸시 발송 규칙]');
  const created = await call(BASE, 'POST', '/api/rooms', { body: { name: '푸시 테스트 방', description: 'push test' }, cookie: cookies.a });
  roomCode = created.json && created.json.room && created.json.room.code;
  check('팀 채팅방 생성', created.status === 201 && /^[A-Z0-9]{6}$/.test(roomCode || ''), JSON.stringify(created.json));

  // Subscribers (all logged-in accounts):
  //  A: subscribed free + roomCode, offline            → push YES
  //  B: subscribed free + roomCode, offline            → push YES
  //  C: subscribed free + roomCode, VIEWING roomCode   → push NO while active (gets WS message)
  //  D: sender, subscribed free + roomCode, in room    → push NO (sender)
  //  E: subscribed only free                           → push NO for team room
  //  F: subscribed roomCode but muted                  → push NO
  //  legacyGuest: guest row injected in DB (old data)  → push NO (v4.0.0 login-only)
  const subA = mockSubscription('a');
  const subC = mockSubscription('c');
  const subD = mockSubscription('d');
  const subE = mockSubscription('e');
  const subF = mockSubscription('f');
  for (const [key, sub, rooms, muted] of [
    ['a', subA, ['free', roomCode], false],
    ['b', subB, ['free', roomCode], false],
    ['c', subC, ['free', roomCode], false],
    ['d', subD, ['free', roomCode], false],
    ['e', subE, ['free'], false],
    ['f', subF, ['free', roomCode], true]
  ]) {
    const r = await call(BASE, 'POST', '/api/push/subscribe', { body: { subscription: sub, rooms, muted }, cookie: cookies[key] });
    if (r.status !== 200 || !r.json.ok) throw new Error('subscribe failed: ' + JSON.stringify(r.json));
  }
  const legacySub = mockSubscription('legacyguest');
  await sql(
    `INSERT INTO push_subscriptions (endpoint, p256dh, auth, account_id, guest_id, rooms_json, muted)
     VALUES ($1, $2, $3, NULL, $4, $5::jsonb, FALSE)`,
    [legacySub.endpoint, legacySub.keys.p256dh, legacySub.keys.auth, 'guest-legacy-0001', JSON.stringify(['free', roomCode])]
  );
  const rowB1 = (await sql('SELECT * FROM push_subscriptions WHERE endpoint = $1', [subB.endpoint]))[0];
  check('같은 endpoint 재구독은 upsert (행 1개, rooms_json 갱신, muted 유지)',
    (await sql('SELECT COUNT(*)::int AS n FROM push_subscriptions WHERE endpoint = $1', [subB.endpoint]))[0].n === 1 &&
    JSON.stringify(rowB1.rooms_json) === JSON.stringify(['free', roomCode]), JSON.stringify(rowB1.rooms_json));
  const rowF = (await sql('SELECT * FROM push_subscriptions WHERE endpoint = $1', [subF.endpoint]))[0];
  check('muted=true 가 DB에 저장됨', rowF && rowF.muted === true);

  const viewerC = await joinRoom('viewerC', roomCode, '지켜보는C', null, cookies.c);
  const senderD = await joinRoom('senderD', roomCode, '보내는D', null, cookies.d);
  await sleep(200);
  const mark = received.length;
  await senderD.send({ type: 'message', text: '푸시 발송 테스트 메시지' });
  check('방 안 소켓은 실시간 메시지를 받음', Boolean(await viewerC.waitFor((m) => m.type === 'message' && m.message.text === '푸시 발송 테스트 메시지')));
  await sleep(700);

  check('보고 있지 않은 계정 구독자 A에게 발송', await waitUntil(() => mockHits('a').filter((h) => h.headers.ttl === '86400').length >= 1, 3000));
  check('보고 있지 않은 계정 구독자 B에게 발송', await waitUntil(() => mockHits('b').length >= 2, 3000));
  check('방을 보고 있는 C에게는 발송하지 않음', mockHits('c').length === 0);
  check('보낸 사람 본인 D에게는 발송하지 않음', mockHits('d').length === 0);
  check('다른 방(free)만 구독한 E에게는 발송하지 않음', mockHits('e').length === 0);
  check('muted 구독자 F에게는 발송하지 않음', mockHits('f').length === 0);
  check('레거시 게스트 구독(account_id 없음)에는 발송하지 않음', mockHits('legacyguest').length === 0);
  const hitA = mockHits('a').slice(-1)[0];
  check('메시지 푸시: TTL 86400 + urgency high + aes128gcm', Boolean(hitA) && hitA.headers.ttl === '86400' && hitA.headers.urgency === 'high' && hitA.headers['content-encoding'] === 'aes128gcm',
    hitA ? `${hitA.headers.ttl}/${hitA.headers.urgency}` : 'no hit');
  check('mark 기준 발송 수 = 2 (A, B만)', received.length - mark === 2, `got ${received.length - mark}`);

  // ---- 4b) v3.8.1 presence active:false (screen off / background) ----------
  console.log('\n[화면 꺼짐 presence active:false → 즉시 푸시]');
  viewerC.send({ type: 'presence', active: false });
  await sleep(150);
  const markOff = received.length;
  await senderD.send({ type: 'message', text: '화면 꺼짐 상태에서 보낸 메시지' });
  check('presence active:false 인 C(계정)에게 즉시 푸시 발송', await waitUntil(() => mockHits('c').length >= 1, 3000), `hits c=${mockHits('c').length}`);
  check('active:false 일 때 발송 수 = 3 (A, B, C)', await waitUntil(() => received.length - markOff >= 3, 2000) && received.length - markOff === 3, `got ${received.length - markOff}`);
  check('active:false 여도 방 안 소켓에는 실시간 메시지가 도착', Boolean(await viewerC.waitFor((m) => m.type === 'message' && m.message.text === '화면 꺼짐 상태에서 보낸 메시지', 1200)));

  viewerC.send({ type: 'presence', active: true });
  await sleep(150);
  const markOn = received.length;
  await senderD.send({ type: 'message', text: '다시 화면 켠 뒤 메시지' });
  await sleep(700);
  check('presence active:true 로 돌아오면 C에게 다시 발송하지 않음', mockHits('c').length === 1, `hits c=${mockHits('c').length}`);
  check('active:true 발송 수 = 2 (A, B만)', received.length - markOn === 2, `got ${received.length - markOn}`);

  // Free room: account C watches free (active) → no push for C; A, B, E get push.
  console.log('\n[자유채팅 발송]');
  const viewerFree = await joinRoom('viewerFree', 'free', '자유지켜보기', null, cookies.c);
  const senderFree = await joinRoom('senderFree', 'free', '자유보낸이', null, cookies.d);
  await sleep(200);
  const markFree = received.length;
  await senderFree.send({ type: 'message', text: '자유채팅 푸시' });
  // A·B·E 는 free 를 구독하고 지금 free 를 보고 있지 않다 → 3건.
  // C 는 free 를 보고 있고, D 는 보낸 사람, F 는 muted, 레거시 게스트는 제외.
  check('자유채팅: free 구독자 A·B·E 에게 발송 (3건)', await waitUntil(() => received.length - markFree >= 3, 3000), `got ${received.length - markFree}`);
  check('자유채팅: free 만 구독한 E 도 받음', mockHits('e').length >= 1);
  check('자유채팅: free 를 보고 있는 C 에게는 발송하지 않음', mockHits('c').length === 1);
  check('자유채팅: muted F 에게는 발송하지 않음 (계속 0건)', mockHits('f').length === 0);
  check('자유채팅: 레거시 게스트 구독에는 발송하지 않음 (계속 0건)', mockHits('legacyguest').length === 0);
  senderD.close(); viewerC.close(); viewerFree.close(); senderFree.close();
  await sleep(250);

  // ---- 5) Expired subscriptions (410/404) ----------------------------------
  console.log('\n[만료 구독 정리]');
  const subG410 = mockSubscription('gone410');
  const subG404 = mockSubscription('gone404');
  mockStatus.set('/push/gone410', 410);
  mockStatus.set('/push/gone404', 404);
  for (const sub of [subG410, subG404]) {
    const r = await call(BASE, 'POST', '/api/push/subscribe', { body: { subscription: sub, rooms: ['free'] }, cookie: cookies.g });
    if (r.status !== 200) throw new Error('subscribe expired test failed: ' + JSON.stringify(r.json));
  }
  check('만료 테스트 구독 2건 저장',
    (await sql('SELECT COUNT(*)::int AS n FROM push_subscriptions WHERE endpoint = ANY($1::text[])', [[subG410.endpoint, subG404.endpoint]]))[0].n === 2);
  const senderExpired = await joinRoom('senderExpired', 'free', '만료테스트보냄', null, cookies.d);
  await sleep(200);
  await senderExpired.send({ type: 'message', text: '만료 구독 정리 트리거' });
  check('410 응답 구독이 DB에서 자동 삭제됨', await waitUntil(async () => (await sql('SELECT COUNT(*)::int AS n FROM push_subscriptions WHERE endpoint = $1', [subG410.endpoint]))[0].n === 0, 5000));
  check('404 응답 구독도 DB에서 자동 삭제됨', await waitUntil(async () => (await sql('SELECT COUNT(*)::int AS n FROM push_subscriptions WHERE endpoint = $1', [subG404.endpoint]))[0].n === 0, 5000));
  check('만료되지 않은 A 구독은 그대로 유지', (await sql('SELECT COUNT(*)::int AS n FROM push_subscriptions WHERE endpoint = $1', [subA.endpoint]))[0].n === 1);
  senderExpired.close();

  // 410 test push response → subscription_expired
  const subGoneTest = mockSubscription('goneTest');
  mockStatus.set('/push/goneTest', 410);
  await call(BASE, 'POST', '/api/push/subscribe', { body: { subscription: subGoneTest, rooms: ['free'] }, cookie: cookies.g });
  const tGone = await call(BASE, 'POST', '/api/push/test', { body: { endpoint: subGoneTest.endpoint }, cookie: cookies.g });
  check('테스트 푸시 410 -> 410 subscription_expired + 구독 정리',
    tGone.status === 410 && tGone.json.code === 'subscription_expired' &&
    (await sql('SELECT COUNT(*)::int AS n FROM push_subscriptions WHERE endpoint = $1', [subGoneTest.endpoint]))[0].n === 0);

  // ---- 6) Unsubscribe ------------------------------------------------------
  console.log('\n[구독 해제]');
  const unF = await call(BASE, 'POST', '/api/push/unsubscribe', { body: { endpoint: subF.endpoint } });
  check('POST /api/push/unsubscribe -> removed true + DB 행 삭제',
    unF.status === 200 && unF.json.removed === true &&
    (await sql('SELECT COUNT(*)::int AS n FROM push_subscriptions WHERE endpoint = $1', [subF.endpoint]))[0].n === 0);
  const unF2 = await call(BASE, 'POST', '/api/push/unsubscribe', { body: { endpoint: subF.endpoint } });
  check('이미 지워진 구독 해제 -> removed false', unF2.status === 200 && unF2.json.removed === false);

  // ---- 6b) v3.8.1 logout removes push subscription -------------------------
  console.log('\n[로그아웃 시 푸시 구독 해제]');
  const subGLog1 = mockSubscription('glogout1');
  const subGOther = mockSubscription('glogout2');
  for (const sub of [subGLog1, subGOther]) {
    const r = await call(BASE, 'POST', '/api/push/subscribe', { body: { subscription: sub, rooms: ['free'] }, cookie: cookies.g });
    if (r.status !== 200) throw new Error('subscribe logout test failed');
  }
  const logout1 = await call(BASE, 'POST', '/api/auth/logout', { body: { endpoint: subGLog1.endpoint }, cookie: cookies.g });
  check('POST /api/auth/logout(본인 endpoint) -> pushRemoved 1 + 해당 구독만 삭제',
    logout1.status === 200 && logout1.json.ok === true && logout1.json.pushRemoved === 1 &&
    (await sql('SELECT COUNT(*)::int AS n FROM push_subscriptions WHERE endpoint = $1', [subGLog1.endpoint]))[0].n === 0 &&
    (await sql('SELECT COUNT(*)::int AS n FROM push_subscriptions WHERE endpoint = $1', [subGOther.endpoint]))[0].n === 1,
    JSON.stringify(logout1.json));
  const meAfter = await call(BASE, 'GET', '/api/auth/me', { cookie: cookies.g });
  check('로그아웃 후 세션 무효 (/api/auth/me account null)', meAfter.status === 200 && meAfter.json.account === null, JSON.stringify(meAfter.json));
  // Re-login and logout without endpoint → every remaining subscription of the account is removed.
  const relogin = await call(BASE, 'POST', '/api/auth/login', { body: { username: ACCT.g, password: TEST_PW } });
  cookies.g = relogin.cookie;
  check('계정 G 재로그인 성공', relogin.status === 200 && cookies.g.startsWith('sudabang_sid='));
  const subGLog3 = mockSubscription('glogout3');
  await call(BASE, 'POST', '/api/push/subscribe', { body: { subscription: subGLog3, rooms: ['free'] }, cookie: cookies.g });
  const logout2 = await call(BASE, 'POST', '/api/auth/logout', { body: {}, cookie: cookies.g });
  check('endpoint 없는 로그아웃 -> 계정 G 의 모든 푸시 구독 삭제',
    logout2.status === 200 && logout2.json.ok === true && logout2.json.pushRemoved >= 2 &&
    (await sql('SELECT COUNT(*)::int AS n FROM push_subscriptions WHERE account_id = $1', [`acct:${ACCT.g}`]))[0].n === 0,
    JSON.stringify(logout2.json));

  // ---- 7) Room delete cleanup + restart persistence ------------------------
  console.log('\n[방 삭제 시 구독 방 목록 정리 · 재시작 유지]');
  await sql(`UPDATE accounts SET role = 'admin' WHERE username = $1`, [ACCT.a]);
  const delRoom = await call(BASE, 'DELETE', `/api/admin/rooms/${roomCode}`, { cookie: cookies.a });
  check('관리자 팀 방 삭제 성공', delRoom.status === 200 && delRoom.json.ok === true, JSON.stringify(delRoom.json));
  check('삭제한 방 코드가 구독 rooms_json 에서 제거됨 (free 유지)',
    await waitUntil(async () => {
      const r = (await sql('SELECT rooms_json FROM push_subscriptions WHERE endpoint = $1', [subB.endpoint]))[0];
      return r && JSON.stringify(r.rooms_json) === JSON.stringify(['free']);
    }, 3000));
  roomCode = '';

  await stopServer(srv);
  srv = await startServer('restart', PORT, PUSH_ENV);
  check('재시작 후 A 구독 유지', (await sql('SELECT COUNT(*)::int AS n FROM push_subscriptions WHERE endpoint = $1', [subA.endpoint]))[0].n === 1);
  const hitsBeforeRestart = mockHits('a').length;
  const tAfter = await call(BASE, 'POST', '/api/push/test', { body: { endpoint: subA.endpoint }, cookie: cookies.a });
  check('재시작 후에도 본인 계정 테스트 푸시 발송 성공', tAfter.status === 200 && await waitUntil(() => mockHits('a').length === hitsBeforeRestart + 1, 3000), JSON.stringify(tAfter.json));

  // ---- 8) VAPID 미설정 서버 ------------------------------------------------
  console.log('\n[VAPID 미설정 서버]');
  noKeySrv = await startServer('nokey', NOKEY_PORT, {});
  const vapidOff = await call(NOKEY_BASE, 'GET', '/api/push/vapid-public-key');
  check('VAPID 없으면 enabled false, publicKey null', vapidOff.status === 200 && vapidOff.json.enabled === false && vapidOff.json.publicKey === null, JSON.stringify(vapidOff.json));
  const healthOff = await (await fetch(`${NOKEY_BASE}/api/health`)).json();
  check('health push.enabled false', healthOff.push && healthOff.push.enabled === false);
  const testOff = await call(NOKEY_BASE, 'POST', '/api/push/test', { body: { endpoint: subA.endpoint }, cookie: cookies.a });
  check('VAPID 없으면 /api/push/test -> 503 push_disabled', testOff.status === 503 && testOff.json.code === 'push_disabled', JSON.stringify(testOff.json));
  const subOffGuest = await call(NOKEY_BASE, 'POST', '/api/push/subscribe', { body: { subscription: mockSubscription('off-guest'), rooms: ['free'], guestId: 'guest-off-1234' } });
  check('VAPID 없어도 비로그인 구독은 401 login_required', subOffGuest.status === 401 && subOffGuest.json.code === 'login_required');
  const subOff = await call(NOKEY_BASE, 'POST', '/api/push/subscribe', { body: { subscription: mockSubscription('off'), rooms: ['free'] }, cookie: cookies.a });
  check('VAPID 없어도 로그인 계정 구독 저장은 동작 (pushEnabled false)', subOff.status === 200 && subOff.json.pushEnabled === false, JSON.stringify(subOff.json));
  await call(NOKEY_BASE, 'POST', '/api/push/unsubscribe', { body: { endpoint: mockEndpoint('off') } });
} catch (err) {
  failed += 1;
  console.error('\nUNEXPECTED ERROR:', err && err.stack ? err.stack : err);
  if (srv) console.error('--- main server log ---\n' + srv.log().slice(-1500));
  if (noKeySrv) console.error('--- nokey server log ---\n' + noKeySrv.log().slice(-1500));
} finally {
  await stopServer(srv);
  await stopServer(noKeySrv);
  try { mockServer.close(); } catch (_) {}
  try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (_) {}
  try { await pool.end(); } catch (_) {}
}

console.log(`\nRESULT: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
