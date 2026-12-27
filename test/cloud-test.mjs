// End-to-end 구름 공간 (Cloud Space) persistence test for 수다방 v3.5 (Neon Postgres).
//
// Starts the real server locally with DATABASE_URL pointing at the Neon test
// database and verifies:
//   1) 계정 구름 아바타 저장: WS cloud-avatar / PUT /api/cloud/avatar → cloud_avatars 테이블
//   2) cloud-join 시 저장된 구름 아바타 복원 + 랜덤 스폰(3200×2000) + 실시간 이동/말풍선/초대
//   3) 친구: POST/GET/DELETE /api/friends → friends 테이블 (게스트 401, 자기 자신 400)
//   4) 서버 재시작 후에도 cloud avatar·friends·세션 유지
//   5) 테스트 데이터 정리 (zz_cloud_* 계정/방)
//
// Run:  NEON_DATABASE_URL="postgresql://..." node test/cloud-test.mjs
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import WebSocket from 'ws';
import { Pool, neonConfig } from '@neondatabase/serverless';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SHIM = path.join(__dirname, 'neon-pg-shim.cjs');

const DB_URL = process.env.TEST_DATABASE_URL || process.env.NEON_DATABASE_URL || process.env.DATABASE_URL || '';
if (!DB_URL) {
  console.error('NEON_DATABASE_URL is required to run the cloud test.');
  process.exit(2);
}

const PORT = 3119;
const BASE = `http://127.0.0.1:${PORT}`;
const WS_URL = `ws://127.0.0.1:${PORT}/ws`;
const TEST_USER = 'zz_cloud_user';
const TEST_USER_2 = 'zz_cloud_peer';
const TEST_PW = 'cloud-test-1234';
const AVATAR_A = { v: 1, body: 'star', theme: 'lilac', eyes: 'wink', hair: 'tuft', accessory: 'crown', pedestal: 'rainbow', aura: 'sparkles' };
const AVATAR_B = { v: 1, body: 'moon', theme: 'midnight', eyes: 'closed', hair: 'bun', accessory: 'halo', pedestal: 'starlight', aura: 'orbit' };

let passed = 0;
let failed = 0;
function check(name, cond, extra = '') {
  if (cond) { passed += 1; console.log(`  PASS  ${name}`); }
  else { failed += 1; console.log(`  FAIL  ${name}${extra ? ' :: ' + extra : ''}`); }
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

neonConfig.webSocketConstructor = WebSocket;
const pool = new Pool({ connectionString: DB_URL });
const sql = async (text, params) => (await pool.query(text, params)).rows;

async function call(method, apiPath, { body, cookie } = {}) {
  const headers = {};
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
  return { status: res.status, json, cookie: sidPair };
}

async function waitForServer(timeoutMs = 45000) {
  const deadline = Date.now() + timeoutMs;
  let last = null;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`${BASE}/api/health`);
      if (res.ok) {
        last = await res.json();
        if (last && last.ok === true && last.db && last.db.connected === true) return last;
      }
    } catch (_) { /* not up yet */ }
    await sleep(250);
  }
  throw new Error(`server did not become healthy in ${timeoutMs}ms (last=${JSON.stringify(last)})`);
}

async function startServer(label) {
  const child = spawn(process.execPath, ['server.js'], {
    cwd: ROOT,
    env: { ...process.env, PORT: String(PORT), DATABASE_URL: DB_URL, NODE_OPTIONS: `--require ${SHIM}` },
    stdio: ['ignore', 'pipe', 'pipe']
  });
  let log = '';
  child.stdout.on('data', (d) => { log += d.toString(); });
  child.stderr.on('data', (d) => { log += d.toString(); });
  try {
    await waitForServer();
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

async function cleanup() {
  await sql("DELETE FROM rooms WHERE name LIKE 'zz_cloud%' OR description LIKE '%zz_cloud%'");
  await sql("DELETE FROM accounts WHERE username = ANY($1::text[])", [[TEST_USER, TEST_USER_2]]);
  await sql('DELETE FROM sessions WHERE username = ANY($1::text[])', [[TEST_USER, TEST_USER_2]]);
}

let srv = null;
try {
  console.log('[구름 공간 · Neon 영구 저장 E2E]');
  await cleanup();
  srv = await startServer('cloud-1');

  const health = await waitForServer();
  check('GET /api/health -> version 3.9.0, storage postgres', health.version === '3.9.0' && health.storage === 'postgres' && health.db.connected === true, JSON.stringify(health));

  // --- register two accounts
  const regA = await call('POST', '/api/auth/register', { body: { username: TEST_USER, password: TEST_PW, nickname: '구름계정' } });
  const regB = await call('POST', '/api/auth/register', { body: { username: TEST_USER_2, password: TEST_PW, nickname: '구름친구' } });
  check('two accounts registered', regA.status === 201 && regB.status === 201, `${regA.status}/${regB.status}`);

  // --- guest cannot use cloud avatar / friends APIs
  const guestPut = await call('PUT', '/api/cloud/avatar', { body: { cloudAvatar: AVATAR_A } });
  check('guest PUT /api/cloud/avatar -> 401 login_required', guestPut.status === 401 && guestPut.json.code === 'login_required');
  const guestFriends = await call('GET', '/api/friends');
  check('guest GET /api/friends -> 401 login_required', guestFriends.status === 401 && guestFriends.json.code === 'login_required');
  const guestInfo = await call('GET', '/api/cloud/avatar');
  check('GET /api/cloud/avatar tells a guest there is no saved avatar', guestInfo.status === 200 && guestInfo.json.guest === true && guestInfo.json.cloudAvatar === null);
  check('/api/cloud/info exposes the 3200×2000 world + hearing radius 780', (await call('GET', '/api/cloud/info')).json.world.width === 3200 && (await call('GET', '/api/cloud/info')).json.world.height === 2000 && (await call('GET', '/api/cloud/info')).json.hearingRadius === 780);

  // --- account saves a cloud avatar via HTTP PUT
  const putAvatar = await call('PUT', '/api/cloud/avatar', { body: { cloudAvatar: AVATAR_A }, cookie: regA.cookie });
  check('PUT /api/cloud/avatar saves the account cloud avatar', putAvatar.status === 200 && putAvatar.json.cloudAvatar && putAvatar.json.cloudAvatar.body === 'star' && putAvatar.json.cloudAvatar.accessory === 'crown', JSON.stringify(putAvatar.json));
  const badAvatar = await call('PUT', '/api/cloud/avatar', { body: { cloudAvatar: { body: 'hacker', theme: 'neon' } }, cookie: regA.cookie });
  check('invalid cloud avatar parts rejected with 400', badAvatar.status === 400 && badAvatar.json.code === 'invalid_cloud_avatar', JSON.stringify(badAvatar.status));
  const rowA = await sql('SELECT avatar FROM cloud_avatars WHERE username = $1', [TEST_USER]);
  check('cloud_avatars row persisted (star · lilac · crown · rainbow · sparkles)', rowA[0] && rowA[0].avatar.body === 'star' && rowA[0].avatar.theme === 'lilac' && rowA[0].avatar.pedestal === 'rainbow', JSON.stringify(rowA));
  const getAvatar = await call('GET', '/api/cloud/avatar', { cookie: regA.cookie });
  check('GET /api/cloud/avatar returns the saved avatar', getAvatar.json.ok && getAvatar.json.guest === false && getAvatar.json.cloudAvatar.body === 'star');

  // --- WS cloud space: spawn, move, say, avatar realtime, invite
  const a = wsClient('A', regA.cookie);
  const b = wsClient('B', regB.cookie);
  await a.open();
  await b.open();
  a.send({ type: 'cloud-join', nickname: '구름계정' });
  const joinedA = await a.waitFor((m) => m.type === 'cloud-joined');
  check('A cloud-join without an avatar uses the saved DB cloud avatar (star)', joinedA && joinedA.you.cloudAvatar.body === 'star' && joinedA.you.cloudAvatar.theme === 'lilac');
  check('A joined as acct:zz_cloud_user and spawned randomly inside the 3200×2000 world', joinedA.you.id === `acct:${TEST_USER}` && joinedA.you.x >= 150 && joinedA.you.x <= 3050 && joinedA.you.y >= 170 && joinedA.you.y <= 1830, JSON.stringify(joinedA.you));
  const villages = [
    { x: 1600, y: 1000, min: 115, r: 250 }, { x: 620, y: 480, min: 198, r: 240 }, { x: 2350, y: 470, min: 110, r: 150 },
    { x: 620, y: 1520, min: 190, r: 262 }, { x: 2350, y: 1530, min: 232, r: 258 }, { x: 1600, y: 300, min: 70, r: 165 },
    { x: 1600, y: 1710, min: 95, r: 160 }, { x: 2950, y: 1000, min: 90, r: 145 }
  ];
  const spawnDist = Math.hypot(joinedA.you.x - 1600, joinedA.you.y - 1000);
  const inVillage = villages.some((z) => {
    const d = Math.hypot(joinedA.you.x - z.x, joinedA.you.y - z.y);
    return d <= z.r + 6 && (z.min == null || d >= z.min - 6);
  });
  check('v3.9: cloud spawn lands on one of the 8 cloud village places (not the fountain/centre)', inVillage && spawnDist >= 109, JSON.stringify({ x: joinedA.you.x, y: joinedA.you.y, spawnDist: Math.round(spawnDist) }));
  check('cloud-joined carries world size, hearing radius and participant list', joinedA.world.width === 3200 && joinedA.world.height === 2000 && joinedA.hearingRadius === 780 && Array.isArray(joinedA.participants) && joinedA.participants.length === 1);

  b.send({ type: 'cloud-join', nickname: '구름친구', cloudAvatar: AVATAR_B });
  const joinedB = await b.waitFor((m) => m.type === 'cloud-joined');
  const peerJoined = await a.waitFor((m) => m.type === 'cloud-peer-joined');
  check('B joins and A gets cloud-peer-joined (2 online)', joinedB && peerJoined && peerJoined.participant.nickname === '구름친구' && peerJoined.count === 2);
  const rowB = await sql('SELECT avatar FROM cloud_avatars WHERE username = $1', [TEST_USER_2]);
  check('B’s cloud avatar sent on join is persisted for the account', rowB[0] && rowB[0].avatar.body === 'moon' && rowB[0].avatar.theme === 'midnight', JSON.stringify(rowB));
  const joinedBOnIsland = villages.some((z) => {
    const d = Math.hypot(joinedB.you.x - z.x, joinedB.you.y - z.y);
    return d <= z.r + 6 && (z.min == null || d >= z.min - 6);
  });
  check('v3.9: B also spawns on a cloud village place', joinedBOnIsland, JSON.stringify({ x: joinedB.you.x, y: joinedB.you.y }));

  a.send({ type: 'cloud-move', x: 500, y: 420 });
  const mv = await b.waitFor((m) => m.type === 'cloud-move');
  check('cloud-move relays realtime position to peers', mv && mv.id === `acct:${TEST_USER}` && mv.x === 500 && mv.y === 420);
  await sleep(40);
  a.send({ type: 'cloud-move', x: 9999, y: -100 });
  const mvClamped = await b.waitFor((m) => m.type === 'cloud-move' && m.x === 3140);
  check('cloud-move is clamped to the world bounds', mvClamped && mvClamped.y === 110, JSON.stringify(mvClamped));

  a.send({ type: 'cloud-say', mode: 'think', text: '구름 위 중얼중얼' });
  const think = await b.waitFor((m) => m.type === 'cloud-say' && m.bubble.mode === 'think');
  check('cloud-say(think) broadcasts a 혼잣말 bubble', think && think.bubble.text === '구름 위 중얼중얼' && think.bubble.senderId === `acct:${TEST_USER}`);
  a.send({ type: 'cloud-say', mode: 'talk', text: '가까이서 안녕' });
  const talk = await b.waitFor((m) => m.type === 'cloud-say' && m.bubble.mode === 'talk');
  check('cloud-say(talk) broadcasts a 일반 대화 bubble', talk && talk.bubble.text === '가까이서 안녕');

  const avUpdate = { ...AVATAR_A, accessory: 'headphones', aura: 'orbit' };
  a.send({ type: 'cloud-avatar', cloudAvatar: avUpdate });
  const avBroadcast = await b.waitFor((m) => m.type === 'cloud-avatar');
  check('cloud-avatar is broadcast to peers in realtime', avBroadcast && avBroadcast.id === `acct:${TEST_USER}` && avBroadcast.cloudAvatar.accessory === 'headphones');
  await sleep(120);
  const rowA2 = await sql('SELECT avatar FROM cloud_avatars WHERE username = $1', [TEST_USER]);
  check('WS cloud-avatar update persists to cloud_avatars', rowA2[0] && rowA2[0].avatar.accessory === 'headphones' && rowA2[0].avatar.aura === 'orbit', JSON.stringify(rowA2));
  a.send({ type: 'cloud-avatar', cloudAvatar: { body: 'nope' } });
  const avErr = await a.waitFor((m) => m.type === 'cloud-error');
  check('invalid WS cloud-avatar rejected (invalid_cloud_avatar)', avErr && avErr.code === 'invalid_cloud_avatar');

  // invite flow: create a team room then invite B from the cloud
  const roomRes = await call('POST', '/api/rooms', { body: { name: 'zz_cloud 초대방', description: 'zz_cloud invite test', tag: '친구·모임' }, cookie: regA.cookie });
  const roomCode = roomRes.json && roomRes.json.room && roomRes.json.room.code;
  check('team room created for the invite (6-char code)', roomRes.status === 201 && /^[A-Z0-9]{6}$/.test(roomCode || ''), String(roomCode));
  a.send({ type: 'cloud-invite', targetId: `acct:${TEST_USER_2}`, roomCode });
  const inv = await b.waitFor((m) => m.type === 'cloud-invite');
  const invAck = await a.waitFor((m) => m.type === 'cloud-invite-sent');
  check('cloud-invite reaches the target account with room name/code/from', inv && inv.roomCode === roomCode && inv.roomName === 'zz_cloud 초대방' && inv.from.id === `acct:${TEST_USER}` && inv.from.nickname === '구름계정');
  check('cloud-invite-sent acknowledges delivery', invAck && invAck.ok === true && invAck.delivered === true && invAck.roomCode === roomCode);

  // --- reconnecting socket (page reload / second tab) replaces the stale one silently
  const a2 = wsClient('A2', regA.cookie);
  await a2.open();
  a2.send({ type: 'cloud-join', nickname: '구름계정' });
  const joinedA2 = await a2.waitFor((m) => m.type === 'cloud-joined');
  check('second socket of the same account replaces the stale cloud client (no " (2)" nickname)', joinedA2 && joinedA2.you.nickname === '구름계정', joinedA2 && joinedA2.you.nickname);
  await sleep(120);
  const leftForA = await b.waitFor((m) => m.type === 'cloud-left' && m.id === `acct:${TEST_USER}`, 300);
  check('no stale cloud-left is broadcast for the replaced socket', !leftForA);
  a.close();
  await sleep(250);
  const infoAfterOldClose = await call('GET', '/api/cloud/info');
  check('closing the replaced old socket keeps the new cloud client online', infoAfterOldClose.json.count === 2 && infoAfterOldClose.json.participants.some((p) => p.id === `acct:${TEST_USER}`), JSON.stringify(infoAfterOldClose.json.count));

  // --- friends (account → DB)
  const selfFriend = await call('POST', '/api/friends', { body: { friendId: `acct:${TEST_USER}`, nickname: '나' }, cookie: regA.cookie });
  check('adding myself as a friend is rejected (400 self_friend)', selfFriend.status === 400 && selfFriend.json.code === 'self_friend');
  const addFriend = await call('POST', '/api/friends', { body: { friendId: `acct:${TEST_USER_2}`, nickname: '구름친구', cloudAvatar: AVATAR_B }, cookie: regA.cookie });
  check('POST /api/friends adds the friend for the account', addFriend.status === 201 && addFriend.json.friend.friendId === `acct:${TEST_USER_2}` && addFriend.json.friend.nickname === '구름친구' && addFriend.json.friend.cloudAvatar.body === 'moon', JSON.stringify(addFriend.json));
  const friendRow = await sql('SELECT friend_id, nickname, cloud_avatar FROM friends WHERE username = $1', [TEST_USER]);
  check('friends table stores the row (friend_id · nickname · cloud_avatar)', friendRow[0] && friendRow[0].friend_id === `acct:${TEST_USER_2}` && friendRow[0].nickname === '구름친구' && friendRow[0].cloud_avatar.body === 'moon', JSON.stringify(friendRow));
  const friendsList = await call('GET', '/api/friends', { cookie: regA.cookie });
  check('GET /api/friends lists the friend as online while they float in the cloud', friendsList.json.ok && friendsList.json.friends.length === 1 && friendsList.json.friends[0].friendId === `acct:${TEST_USER_2}` && friendsList.json.friends[0].online === true, JSON.stringify(friendsList.json));

  a2.close();
  b.close();
  await sleep(300);
  const infoAfter = await call('GET', '/api/cloud/info');
  check('/api/cloud/info returns to 0 when everyone leaves the cloud', infoAfter.json.count === 0, JSON.stringify(infoAfter.json.count));

  // --- restart: avatar, friends and session survive
  console.log('\n[서버 재시작 후 복원]');
  await stopServer(srv);
  srv = await startServer('cloud-2');
  const health2 = await waitForServer();
  check('restart: /api/health version 3.9.0, db connected', health2.version === '3.9.0' && health2.db.connected === true);
  const me2 = await call('GET', '/api/auth/me', { cookie: regA.cookie });
  check('restart: session cookie still valid for zz_cloud_user', me2.status === 200 && me2.json.account && me2.json.account.username === TEST_USER);
  const avatarAfter = await call('GET', '/api/cloud/avatar', { cookie: regA.cookie });
  check('restart: saved cloud avatar restored (headphones · orbit)', avatarAfter.json.cloudAvatar && avatarAfter.json.cloudAvatar.accessory === 'headphones' && avatarAfter.json.cloudAvatar.aura === 'orbit', JSON.stringify(avatarAfter.json));
  const friendsAfter = await call('GET', '/api/friends', { cookie: regA.cookie });
  check('restart: friends list restored from the friends table', friendsAfter.json.ok && friendsAfter.json.friends.length === 1 && friendsAfter.json.friends[0].friendId === `acct:${TEST_USER_2}` && friendsAfter.json.friends[0].nickname === '구름친구' && friendsAfter.json.friends[0].online === false, JSON.stringify(friendsAfter.json));

  const c = wsClient('C', regA.cookie);
  await c.open();
  c.send({ type: 'cloud-join' });
  const joinedC = await c.waitFor((m) => m.type === 'cloud-joined');
  check('restart: cloud-join picks up the saved avatar again', joinedC && joinedC.you.cloudAvatar.accessory === 'headphones');
  c.close();
  await sleep(200);

  // --- delete friend
  const delFriend = await call('DELETE', `/api/friends/${encodeURIComponent(`acct:${TEST_USER_2}`)}`, { cookie: regA.cookie });
  check('DELETE /api/friends/:friendId removes the friend', delFriend.status === 200 && delFriend.json.ok === true);
  const friendsEmpty = await call('GET', '/api/friends', { cookie: regA.cookie });
  check('friends list is empty after deletion', friendsEmpty.json.friends.length === 0);
  const rowsLeft = await sql('SELECT COUNT(*)::int AS n FROM friends WHERE username = $1', [TEST_USER]);
  check('friends table row deleted', rowsLeft[0].n === 0);

  // --- cleanup
  await stopServer(srv);
  srv = null;
  await cleanup();
  const leftoverAcc = await sql('SELECT COUNT(*)::int AS n FROM accounts WHERE username = ANY($1::text[])', [[TEST_USER, TEST_USER_2]]);
  const leftoverCloud = await sql('SELECT COUNT(*)::int AS n FROM cloud_avatars WHERE username = ANY($1::text[])', [[TEST_USER, TEST_USER_2]]);
  const leftoverRooms = await sql("SELECT COUNT(*)::int AS n FROM rooms WHERE name LIKE 'zz_cloud%'");
  check('cleanup: test accounts, cloud avatars and rooms removed', leftoverAcc[0].n === 0 && leftoverCloud[0].n === 0 && leftoverRooms[0].n === 0, JSON.stringify({ a: leftoverAcc[0].n, c: leftoverCloud[0].n, r: leftoverRooms[0].n }));

  console.log(`\nRESULT: ${passed} passed, ${failed} failed`);
  await pool.end();
  process.exit(failed ? 1 : 0);
} catch (err) {
  console.error('CLOUD TEST ERROR', err && err.stack ? err.stack : err);
  if (srv) console.error('server log tail:', srv.log().slice(-1200));
  try { await stopServer(srv); } catch (_) {}
  try { await cleanup(); } catch (_) {}
  try { await pool.end(); } catch (_) {}
  process.exit(1);
}
