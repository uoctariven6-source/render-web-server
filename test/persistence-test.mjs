// End-to-end persistence test for 수다방 v2.1.0 (Neon Postgres).
//
// Starts the real server locally with DATABASE_URL pointing at the Neon test
// database, exercises free chat + team rooms over HTTP/WebSocket, restarts the
// server, and verifies that rooms, settings and chat history are restored from
// Postgres. All test rows are removed at the end.
//
// Run:  NEON_DATABASE_URL="postgresql://..." node test/persistence-test.mjs
// (the sandbox blocks TCP 5432, so the spawned server preloads
//  test/neon-pg-shim.cjs, which lets the same SQL run over Neon's 443 endpoint).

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
  console.error('NEON_DATABASE_URL is required to run the persistence test.');
  process.exit(2);
}

const PORT = 3117;
const BASE = `http://127.0.0.1:${PORT}`;
const WS_URL = `ws://127.0.0.1:${PORT}/ws`;
const TINY_PNG =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const CODE_RE = /^[A-Z0-9]{6}$/;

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
// Helpers
// ---------------------------------------------------------------------------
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
    } catch (_) {
      /* not up yet */
    }
    await sleep(250);
  }
  throw new Error(`server did not become healthy in ${timeoutMs}ms (last=${JSON.stringify(lastBody)})`);
}

async function startServer(label) {
  const child = spawn(process.execPath, ['server.js'], {
    cwd: ROOT,
    env: {
      ...process.env,
      PORT: String(PORT),
      DATABASE_URL: DB_URL,
      NODE_OPTIONS: `--require ${SHIM}`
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

function wsClient(label) {
  const ws = new WebSocket(WS_URL);
  const openPromise = new Promise((resolve, reject) => {
    ws.once('open', resolve);
    ws.once('error', reject);
  });
  openPromise.catch(() => {});
  const inbox = [];
  let closed = false;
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
  ws.on('close', () => { closed = true; });
  ws.on('error', () => {});
  return {
    label,
    ws,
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
  if (joined.type === 'join-error') throw new Error(`[${client.label}] join failed: ${joined.message}`);
  return joined;
}

async function sendAndWait(client, text, extra = {}) {
  client.send({ type: 'message', text, ...extra });
  const evt = await client.waitFor((m) => m.type === 'message' && m.message && m.message.text === text, 8000, `message "${text}"`);
  return evt.message;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
let srv1 = null;
let srv2 = null;
let createdCode = null;
const clients = [];
let exitCode = 0;

try {
  console.log(`Persistence test target: ${BASE} (Neon Postgres)`);

  // 0) Start from a clean slate
  try {
    await sql('DELETE FROM messages');
    await sql('DELETE FROM rooms WHERE is_free = FALSE');
  } catch (err) {
    if (err && err.code !== '42P01') throw err; // tables not created yet on first run
  }

  // 1) First boot: schema + free room row are created automatically
  console.log('\n[1) 첫 부팅 — 스키마/자유채팅 준비]');
  srv1 = await startServer('first-boot');
  check('GET /api/health -> ok:true, storage:postgres, db.connected:true',
    srv1.health.body.ok === true && srv1.health.body.storage === 'postgres' && srv1.health.body.db.configured === true && srv1.health.body.db.connected === true,
    srv1.health.text);
  check('health/status 응답에 DB 주소·비밀번호가 노출되지 않음',
    !/neon\.tech|postgres(?:ql)?:\/\//i.test(srv1.health.text));
  const status1 = await (await fetch(`${BASE}/api/status`)).json();
  check('GET /api/status -> version 3.3.0, storage postgres, dbConnected true',
    status1.version === '3.3.0' && status1.storage === 'postgres' && status1.dbConnected === true, JSON.stringify(status1));
  check('자유채팅 room row가 DB에 생성됨',
    (await sql("SELECT COUNT(*)::int AS n FROM rooms WHERE code = 'free' AND is_free = TRUE"))[0].n === 1);
  check('messages 테이블에 기존 + v3 컬럼(reply_to, reactions, edited_at)이 있음',
    (await sql("SELECT COUNT(*)::int AS n FROM information_schema.columns WHERE table_schema = current_schema() AND table_name = 'messages' AND column_name IN ('id','room_code','sender','avatar','text','type','created_at','reply_to','reactions','edited_at')"))[0].n === 10);
  const v3Tables = (await sql("SELECT table_name FROM information_schema.tables WHERE table_schema = current_schema() AND table_name IN ('attachments','account_rooms','room_reads')")).map((r) => r.table_name).sort();
  check('v3 테이블 attachments / account_rooms / room_reads 생성됨',
    JSON.stringify(v3Tables) === JSON.stringify(['account_rooms', 'attachments', 'room_reads']), JSON.stringify(v3Tables));

  // 2) 자유채팅 메시지 (프리셋 아바타 + 업로드 PNG 아바타)
  console.log('\n[2) 자유채팅 메시지 전송]');
  const c1 = wsClient('free-1');
  clients.push(c1);
  const j1 = await joinRoom(c1, { room: 'free', nickname: '저장테스터', avatar: { type: 'preset', id: 'cat' } });
  check('자유채팅 입장 (프리셋 아바타 cat)', j1.room.isFree === true && j1.you.nickname === '저장테스터' && j1.you.avatar && j1.you.avatar.id === 'cat');
  const freeMsg1 = await sendAndWait(c1, '자유채팅 첫 메시지 — 재시작 후에도 남아야 함');
  c1.send({ type: 'profile', avatar: { type: 'image', value: TINY_PNG } });
  await c1.waitFor((m) => m.type === 'profile-update' && m.user && m.user.avatar && m.user.avatar.type === 'image', 8000, 'profile-update');
  const freeMsg2 = await sendAndWait(c1, '자유채팅 두 번째 메시지 (업로드 아바타)');
  check('자유채팅 메시지 2건 브로드캐스트 수신', Boolean(freeMsg1.id) && Boolean(freeMsg2.id) && freeMsg1.id !== freeMsg2.id);
  check('업로드 아바타(data URL)가 메시지에 포함됨', freeMsg2.avatar && freeMsg2.avatar.type === 'image' && freeMsg2.avatar.value === TINY_PNG);

  // 3) 팀 채팅방 생성 (모든 설정 필드)
  console.log('\n[3) 팀 채팅방 생성 (모든 설정)]');
  const createBody = {
    name: '저장 테스트 팀',
    description: '재시작 후에도 유지되는지 확인',
    wallpaper: { kind: 'color', value: '#1E2330' },
    notice: '공지 테스트 — 재시작 후에도 보여야 함',
    showJoinLeave: true,
    maxMembers: 5,
    tag: '스터디'
  };
  const createRes = await fetch(`${BASE}/api/rooms`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(createBody)
  });
  const createJson = await createRes.json();
  createdCode = createJson.room && createJson.room.code;
  check('POST /api/rooms -> 201, 6자리 코드', createRes.status === 201 && CODE_RE.test(String(createdCode)), JSON.stringify(createJson));
  const r0 = createJson.room || {};
  check('생성 응답에 모든 방 설정 반영',
    r0.name === createBody.name && r0.description === createBody.description &&
    r0.wallpaper && r0.wallpaper.kind === 'color' && r0.wallpaper.value === '#1E2330' &&
    r0.notice === createBody.notice && r0.showJoinLeave === true && r0.maxMembers === 5 && r0.tag === '스터디',
    JSON.stringify(r0));

  // 4) 팀 채팅 메시지 + 히스토리
  console.log('\n[4) 팀 채팅 메시지·히스토리]');
  const c2 = wsClient('team-2');
  clients.push(c2);
  const j2 = await joinRoom(c2, { room: createdCode, nickname: '팀원B', avatar: { type: 'preset', id: 'fox' } });
  check('팀 방 입장 — 방 설정 일치', j2.room.code === createdCode && j2.room.tag === '스터디' && j2.room.maxMembers === 5 && j2.room.notice === createBody.notice);
  const teamMsg1 = await sendAndWait(c2, '팀 메시지 하나');
  const teamMsg2 = await sendAndWait(c2, '팀 메시지 둘 ✨');
  const c3 = wsClient('team-3');
  clients.push(c3);
  const j3 = await joinRoom(c3, { room: createdCode, nickname: '팀원C' });
  check('세 번째 참가자 히스토리 = 방금 보낸 2건 (순서·내용)',
    j3.history.length === 2 && j3.history[0].text === '팀 메시지 하나' && j3.history[1].text === '팀 메시지 둘 ✨' && j3.history[0].id === teamMsg1.id && j3.history[1].id === teamMsg2.id,
    JSON.stringify(j3.history));
  check('히스토리에 보낸 사람·아바타·senderId 보존',
    j3.history[0].nickname === '팀원B' && j3.history[0].senderId === j2.you.id && j3.history[0].avatar && j3.history[0].avatar.id === 'fox');

  // 4.5) v3 기능 영구 저장: 답장 · 공감 · 수정 · 읽음 · 첨부 — 별도 팀 방에서 검증
  console.log('\n[4.5) v3 기능(답장·공감·수정·읽음·첨부) 저장]');
  const createC = await fetch(`${BASE}/api/rooms`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name: 'v3 기능 저장 테스트' })
  });
  const createCJson = await createC.json();
  const v3Code = createCJson.room && createCJson.room.code;
  check('v3 테스트 팀 방 생성', createC.status === 201 && CODE_RE.test(String(v3Code)), JSON.stringify(createCJson));
  const v1 = wsClient('v3-1');
  const v2 = wsClient('v3-2');
  clients.push(v1, v2);
  const vj1 = await joinRoom(v1, { room: v3Code, nickname: '브이원' });
  const vj2 = await joinRoom(v2, { room: v3Code, nickname: '브이투' });
  const v3msg1 = await sendAndWait(v1, 'v3 원본 메시지');
  const v3reply = await sendAndWait(v2, 'v3 답장 메시지', { replyTo: v3msg1.id });
  check('답장 메시지에 reply_to 요약 포함', v3reply.reply_to && v3reply.reply_to.id === v3msg1.id && v3reply.reply_to.nickname === '브이원' && v3reply.reply_to.text === 'v3 원본 메시지', JSON.stringify(v3reply.reply_to));
  v2.send({ type: 'reaction', messageId: v3msg1.id, emoji: 'like' });
  const v3react = await v2.waitFor((m) => m.type === 'reaction-update' && m.messageId === v3msg1.id, 8000, 'v3 reaction');
  check('공감 표시 브로드캐스트(like SVG 리액션)', Array.isArray(v3react.reactions['like']) && v3react.reactions['like'].includes(vj2.you.id) && v3react.reactions['like'].length === 1, JSON.stringify(v3react.reactions));
  v1.send({ type: 'edit', messageId: v3msg1.id, text: 'v3 원본 메시지 (수정)' });
  const v3edited = await v1.waitFor((m) => m.type === 'message-edited' && m.id === v3msg1.id, 8000, 'v3 edited');
  check('수정 브로드캐스트 + editedAt', v3edited.text === 'v3 원본 메시지 (수정)' && Boolean(v3edited.editedAt), JSON.stringify(v3edited));
  v2.send({ type: 'read', seq: v3reply.seq });
  const v3read = await v1.waitFor((m) => m.type === 'read-update' && m.userId === vj2.you.id && m.lastReadSeq >= v3reply.seq, 8000, 'v3 read');
  check('읽음 상태(read-update) 브로드캐스트', Boolean(v3read) && v3read.lastReadSeq === v3reply.seq, JSON.stringify(v3read));
  const v3att = await fetch(`${BASE}/api/attachments`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ room: v3Code, senderId: vj1.you.id, uploadToken: vj1.you.uploadToken, kind: 'image', name: 'persist.png', mime: 'image/png', data: TINY_PNG.split(',')[1], text: '첨부 사진' })
  });
  const v3attJson = await v3att.json();
  check('사진 첨부 메시지 저장 201', v3att.status === 201 && v3attJson.message && v3attJson.message.attachment && v3attJson.message.attachment.kind === 'image', JSON.stringify(v3attJson).slice(0, 300));
  const v3AttId = v3attJson.message && v3attJson.message.attachment ? v3attJson.message.attachment.id : null;
  await sleep(800);
  const v3db = (await sql("SELECT text, reply_to, reactions, edited_at FROM messages WHERE id = $1", [v3msg1.id]))[0];
  check('DB: 수정한 text·edited_at·reactions 저장됨', Boolean(v3db) && v3db.text === 'v3 원본 메시지 (수정)' && Boolean(v3db.edited_at) && v3db.reactions && Array.isArray(v3db.reactions['like']) && v3db.reactions['like'].length === 1, JSON.stringify(v3db));
  const v3replyRow = (await sql('SELECT reply_to FROM messages WHERE id = $1', [v3reply.id]))[0];
  check('DB: reply_to JSONB 저장됨', Boolean(v3replyRow) && v3replyRow.reply_to && v3replyRow.reply_to.id === v3msg1.id, JSON.stringify(v3replyRow));
  const v3attRows = (await sql('SELECT COUNT(*)::int AS n FROM attachments WHERE id = $1', [v3AttId]))[0].n;
  const v3readRow = (await sql('SELECT last_read_seq FROM room_reads WHERE room_code = $1 AND user_id = $2', [v3Code, vj2.you.id]))[0];
  check('DB: attachments 행 + 읽음 상태(room_reads) 저장됨',
    v3attRows === 1 && Boolean(v3readRow) && Number(v3readRow.last_read_seq) === v3reply.seq, JSON.stringify({ v3attRows, v3readRow }));
  await Promise.all([v1.close(), v2.close()]);

  // 5) DB에 실제 저장됐는지 직접 확인
  console.log('\n[5) DB 저장 내용 확인]');
  await sleep(1200);
  const roomRow = (await sql('SELECT * FROM rooms WHERE code = $1', [createdCode]))[0];
  check('rooms: 모든 설정 필드가 DB에 저장됨',
    Boolean(roomRow) &&
    roomRow.name === createBody.name && roomRow.description === createBody.description &&
    roomRow.wallpaper && roomRow.wallpaper.kind === 'color' && roomRow.wallpaper.value === '#1E2330' &&
    roomRow.notice === createBody.notice && roomRow.show_join_leave === true && roomRow.max_members === 5 &&
    roomRow.tag === '스터디' && roomRow.is_free === false && Boolean(roomRow.created_at),
    JSON.stringify(roomRow));
  const teamRows = await sql("SELECT id, sender_id, sender, avatar, text, type, created_at FROM messages WHERE room_code = $1 AND type = 'chat' ORDER BY seq ASC", [createdCode]);
  check('messages: 팀 채팅 2건이 type=chat으로 저장됨',
    teamRows.length === 2 && teamRows[0].id === teamMsg1.id && teamRows[1].id === teamMsg2.id &&
    teamRows[0].sender === '팀원B' && teamRows[0].sender_id === j2.you.id &&
    teamRows[0].avatar && teamRows[0].avatar.id === 'fox' && teamRows[1].text === '팀 메시지 둘 ✨' && Boolean(teamRows[0].created_at),
    JSON.stringify(teamRows));
  const freeRows = await sql("SELECT id, sender, avatar, text, type FROM messages WHERE room_code = 'free' AND type = 'chat' ORDER BY seq ASC");
  check("messages: 자유채팅 2건 저장 (아바타 JSON 포함)",
    freeRows.length === 2 && freeRows[0].text === freeMsg1.text && freeRows[0].avatar.id === 'cat' &&
    freeRows[1].avatar.type === 'image' && freeRows[1].avatar.value === TINY_PNG && freeRows[1].type === 'chat',
    JSON.stringify(freeRows));
  const sysRows = await sql("SELECT COUNT(*)::int AS n FROM messages WHERE room_code = $1 AND type = 'system'", [createdCode]);
  check('messages: 시스템 알림(입장/퇴장)은 type=system으로 저장됨', sysRows[0].n >= 2, JSON.stringify(sysRows));

  // 6) 서버 재시작 (Render 재시작/재배포 시뮬레이션)
  console.log('\n[6) 서버 재시작]');
  await Promise.all([c1.close(), c2.close(), c3.close()]);
  const log1 = srv1.log();
  await stopServer(srv1);
  check('첫 서버 로그에 비밀번호/연결 문자열이 없음', !/neondb_owner|postgres(?:ql)?:\/\//i.test(log1));
  srv1 = null;

  srv2 = await startServer('after-restart');
  check('재시작 후 health: db.connected:true', srv2.health.body.db.connected === true && srv2.health.body.storage === 'postgres', srv2.health.text);

  // 7) 재시작 후 복원 확인 (HTTP + WS)
  console.log('\n[7) 재시작 후 복원 확인]');
  const afterRoomRes = await fetch(`${BASE}/api/rooms/${createdCode}`);
  const afterRoom = await afterRoomRes.json();
  check('GET /api/rooms/:code → 재시작 후에도 방이 그대로 존재 (설정 동일)',
    afterRoomRes.status === 200 && afterRoom.ok === true && afterRoom.room.code === createdCode &&
    afterRoom.room.name === createBody.name && afterRoom.room.description === createBody.description &&
    afterRoom.room.wallpaper && afterRoom.room.wallpaper.kind === 'color' && afterRoom.room.wallpaper.value === '#1E2330' &&
    afterRoom.room.notice === createBody.notice && afterRoom.room.maxMembers === 5 && afterRoom.room.tag === '스터디',
    JSON.stringify(afterRoom));

  const c4 = wsClient('after-4');
  clients.push(c4);
  const j4 = await joinRoom(c4, { room: createdCode, nickname: '복귀자D' });
  check('재시작 후 팀 방 입장 — 대화 기록 2건 그대로 복원 (시스템 알림은 히스토리에서 제외)',
    j4.history.length === 2 && j4.history[0].id === teamMsg1.id && j4.history[1].id === teamMsg2.id &&
    j4.history[0].nickname === '팀원B' && j4.history[0].senderId === j2.you.id &&
    j4.history[0].avatar && j4.history[0].avatar.id === 'fox' && Boolean(j4.history[0].createdAt),
    JSON.stringify(j4.history));
  const teamMsg3 = await sendAndWait(c4, '재시작 뒤 새 메시지');
  check('재시작 후 새 메시지 전송·저장 동작', Boolean(teamMsg3.id));
  await sleep(600);
  const row3 = (await sql("SELECT text, type FROM messages WHERE id = $1", [teamMsg3.id]))[0];
  check('재시작 후 보낸 메시지도 DB에 저장됨', Boolean(row3) && row3.text === '재시작 뒤 새 메시지' && row3.type === 'chat', JSON.stringify(row3));

  const c5 = wsClient('after-5');
  clients.push(c5);
  const j5 = await joinRoom(c5, { room: 'free', nickname: '복귀자E' });
  check('재시작 후 자유채팅 기록 2건 복원 (프리셋/업로드 아바타 포함)',
    j5.history.length === 2 && j5.history[0].text === freeMsg1.text && j5.history[0].avatar && j5.history[0].avatar.id === 'cat' &&
    j5.history[0].senderId === j1.you.id && j5.history[1].avatar && j5.history[1].avatar.type === 'image' && j5.history[1].avatar.value === TINY_PNG &&
    j5.history.every((m) => m.text.indexOf('입장했습니다') === -1),
    JSON.stringify(j5.history));
  const freeMsg3 = await sendAndWait(c5, '재시작 뒤 자유채팅 메시지');
  check('재시작 후 자유채팅 새 메시지 전송 동작', Boolean(freeMsg3.id));

  const status2 = await (await fetch(`${BASE}/api/status`)).json();
  check('재시작 후 /api/status 통계 복원 (팀 방 1개, 누적 메시지 ≥ 4)',
    status2.teamRoomCount >= 1 && status2.totalMessages >= 4 && status2.storage === 'postgres' && status2.dbConnected === true,
    JSON.stringify(status2));

  // 7.5) 재시작 후 v3 기능(답장·공감·수정·첨부·읽음) 복원
  console.log('\n[7.5) 재시작 후 v3 기능 복원]');
  const v3again = wsClient('v3-after');
  clients.push(v3again);
  const v3aj = await joinRoom(v3again, { room: v3Code, nickname: '브이복귀' });
  const restoredOrig = v3aj.history.find((m) => m.id === v3msg1.id);
  const restoredReply = v3aj.history.find((m) => m.id === v3reply.id);
  const restoredAtt = v3aj.history.find((m) => m.id === v3attJson.message.id);
  check('재시작 후: 수정 본문·editedAt·공감 복원', Boolean(restoredOrig) && restoredOrig.text === 'v3 원본 메시지 (수정)' && Boolean(restoredOrig.editedAt) && restoredOrig.reactions && restoredOrig.reactions['like'] && restoredOrig.reactions['like'].length === 1, JSON.stringify(restoredOrig));
  check('재시작 후: 답장(reply_to) 복원', Boolean(restoredReply) && restoredReply.reply_to && restoredReply.reply_to.id === v3msg1.id, JSON.stringify(restoredReply));
  check('재시작 후: 첨부 메타(id/kind/name/size) 복원', Boolean(restoredAtt) && restoredAtt.attachment && restoredAtt.attachment.id === v3AttId && restoredAtt.attachment.kind === 'image' && restoredAtt.attachment.name === 'persist.png' && restoredAtt.attachment.size > 0, JSON.stringify(restoredAtt && restoredAtt.attachment));
  const v3attRes = await fetch(`${BASE}/api/attachments/${v3AttId}`);
  check('재시작 후: GET /api/attachments/:id -> 200 image/png', v3attRes.status === 200 && v3attRes.headers.get('content-type') === 'image/png' && (await v3attRes.arrayBuffer()).byteLength > 0, String(v3attRes.status));
  await v3again.close();

  // 8) 방 나가기 -> 재입장 시 기록 유지
  console.log('\n[8) 나가기 후 재입장]');
  c4.send({ type: 'leave' });
  await sleep(1200);
  const c6 = wsClient('after-6');
  clients.push(c6);
  const j6 = await joinRoom(c6, { room: createdCode, nickname: '재입장자F' });
  check('나가기·다른 참가자 재입장 후에도 기록 3건 유지',
    j6.history.length === 3 && j6.history[2].text === '재시작 뒤 새 메시지', JSON.stringify(j6.history));

  await Promise.all([c4.close(), c5.close(), c6.close()]);
  await sleep(800);

  // 9) 정리 — 테스트 방·메시지 제거, 자유채팅 0건 상태로 원복
  console.log('\n[9) 테스트 데이터 정리]');
  await stopServer(srv2);
  srv2 = null;
  await sql('DELETE FROM rooms WHERE code = $1 AND is_free = FALSE', [createdCode]);
  await sql('DELETE FROM rooms WHERE code = $1 AND is_free = FALSE', [v3Code]);
  await sql("DELETE FROM room_reads WHERE room_code = 'free'");
  await sql("DELETE FROM messages WHERE room_code = 'free'");
  const leftRooms = await sql('SELECT COUNT(*)::int AS n FROM rooms WHERE is_free = FALSE');
  const leftMsgs = await sql('SELECT COUNT(*)::int AS n FROM messages');
  const freeRow = await sql("SELECT COUNT(*)::int AS n FROM rooms WHERE code = 'free' AND is_free = TRUE");
  check('정리 완료: 팀 방 0개, 메시지 0건, 자유채팅 방 row 유지', leftRooms[0].n === 0 && leftMsgs[0].n === 0 && freeRow[0].n === 1,
    JSON.stringify({ leftRooms, leftMsgs, freeRow }));

  console.log(`\nRESULT: ${passed} passed, ${failed} failed`);
  exitCode = failed ? 1 : 0;
} catch (err) {
  console.error('\nTEST ERROR:', err && err.message ? err.message : err);
  exitCode = 2;
} finally {
  for (const c of clients) {
    try { await c.close(); } catch (_) {}
  }
  await stopServer(srv1);
  await stopServer(srv2);
  try {
    if (createdCode) await sql('DELETE FROM rooms WHERE code = $1 AND is_free = FALSE', [createdCode]);
    if (typeof v3Code !== 'undefined' && v3Code) await sql('DELETE FROM rooms WHERE code = $1 AND is_free = FALSE', [v3Code]);
    await sql("DELETE FROM rooms WHERE name = 'v3 기능 저장 테스트' AND is_free = FALSE");
    await sql('DELETE FROM room_reads');
    await sql("DELETE FROM messages WHERE room_code = 'free'");
  } catch (_) {}
  try { await pool.end(); } catch (_) {}
}
process.exit(exitCode);
