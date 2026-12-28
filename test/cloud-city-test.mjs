// 수다방 v4.2.0 · 구름 도시 경제/상호작용 E2E 테스트 (격리 스키마)
//   - 한국 돈(원) · 실제 10초 = 게임 1시간(CLOUD_GAME_HOUR_MS) · 1층 시급 1,000원 × 층 배율
//   - 조정된 물가(음식·악세서리·자동차·집)와 승급 기준(15,000/55,000/160,000/400,000)
//   - 앉아서 하는 근무: 일터 의자(work0-chair-xx)에 앉아 1/2/3시간(10/20/30초)
//     · /api/cloud/work/start → 중간 이탈(cancel) 미지급 → 완주(finish) 시 운·버프 정산
//   - 2인 이상 돌림판 도박장: 도박 의자(casino-seat-0..5)에 앉아 베팅 확정 → 비율 확률 →
//     돌림판 돌리기 → 승자가 팟 전체 획득·패자는 잃음 (DB 원자적 정산, 합계 보존)
//   - WebSocket: 같은 층끼리만 동기화, cloud-pose(앉기·좌석 충돌) · cloud-work · cloud-equip · cloud-floor
//   - 서버 재시작 후 cloud_citizens(코인·계급·층·기력·소유·장착) 유지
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
  console.error('NEON_DATABASE_URL is required to run the cloud city test.');
  process.exit(2);
}

const PORT = 3129;
const BASE = `http://127.0.0.1:${PORT}`;
const WS_URL = `ws://127.0.0.1:${PORT}/ws`;
const TEST_PW = 'city-test-1234';
const USERS = { A: 'zz_city_a', B: 'zz_city_b', C: 'zz_city_c' };
const ALL_USERS = Object.values(USERS);
const GAME_HOUR_MS = 10000;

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
  const res = await fetch(`${BASE}${apiPath}`, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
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
    drain: () => { inbox.length = 0; },
    close: () => { try { ws.close(); } catch (_) {} }
  };
}

async function citizenRow(username) {
  const rows = await sql('SELECT * FROM cloud_citizens WHERE account_id = $1', [`acct:${username}`]);
  return rows[0] || null;
}
async function setCitizen(username, fields) {
  // 테스트 픽스처: 격리 스키마의 cloud_citizens 값을 직접 설정 (상점/승급/기력 시나리오용)
  await sql('INSERT INTO cloud_citizens (account_id) VALUES ($1) ON CONFLICT (account_id) DO NOTHING', [`acct:${username}`]);
  const map = { coins: 'coins', totalEarned: 'total_earned', tier: 'tier', currentFloor: 'current_floor', energy: 'energy' };
  const sets = [];
  const params = [];
  let i = 1;
  for (const [k, v] of Object.entries(fields)) {
    if (!map[k]) continue;
    sets.push(`${map[k]} = $${i}`);
    params.push(v);
    i += 1;
  }
  if (!sets.length) return;
  params.push(`acct:${username}`);
  await sql(`UPDATE cloud_citizens SET ${sets.join(', ')} WHERE account_id = $${i}`, params);
}
const citizenOf = async (cookie) => (await call('GET', '/api/cloud/citizen', { cookie })).json.citizen;

let srv = null;
const opened = [];
try {
  console.log('\n[스키마 · 카탈로그 · 게스트]');
  srv = await startServer('city-1');
  const cols = (await sql("SELECT column_name FROM information_schema.columns WHERE table_schema = current_schema() AND table_name = 'cloud_citizens'")).map((r) => r.column_name);
  check('cloud_citizens table created additively with the required columns', ['account_id', 'coins', 'total_earned', 'tier', 'current_floor', 'energy', 'owned_items_json', 'equipped_json', 'updated_at'].every((c) => cols.includes(c)), JSON.stringify(cols));

  const catRes = await call('GET', '/api/cloud/catalog');
  const cat = catRes.json && catRes.json.catalog;
  check('GET /api/cloud/catalog → 6000×3800 world, 5 floors, thresholds 15,000/55,000/160,000/400,000', catRes.json.ok && cat.world.width === 6000 && cat.world.height === 3800 && cat.floors.length === 5 && JSON.stringify(cat.thresholds) === JSON.stringify([15000, 55000, 160000, 400000]), JSON.stringify(cat && cat.thresholds));
  check('catalog carries KRW economy metadata: currency KRW · gameHourMs 10000 · payPerHour 1000 · workHours [1,2,3] · casino (minPlayers 2, 6 seats, spinMs 4200)', cat.currency === 'KRW' && cat.gameHourMs === GAME_HOUR_MS && cat.payPerHour === 1000 && JSON.stringify(cat.workHours) === JSON.stringify([1, 2, 3]) && cat.casino && cat.casino.minPlayers === 2 && cat.casino.maxSeats === 6 && cat.casino.seats.length === 6 && cat.casino.spinMs === 4200 && JSON.stringify(cat.casino.betPresets) === JSON.stringify([100, 500, 1000, 5000]), JSON.stringify(cat.casino));
  check('catalog includes jobs (2 per floor) with hourly base 1,000/1,200원 and 6 luck tiers', cat.jobs.length === 10 && cat.luck.length === 6 && cat.jobs.every((j) => (j.base === 1000 || j.base === 1200) && [0, 1].includes(j.slot)) && cat.jobs.find((j) => j.id === 'office').base === 1000 && cat.jobs.find((j) => j.id === 'logistics').base === 1200, JSON.stringify(cat.jobs.map((j) => [j.id, j.base])));
  check('v4.2.0 catalog carries arena + fight rule (구름 결투장 5560,3340 ±190 · hpMax 100 · damage 15 · range 140 · cooldownMs 650 · koMs 3000)', cat.arena && cat.arena.x === 5560 && cat.arena.y === 3340 && cat.arena.halfW === 190 && cat.arena.halfD === 190 && cat.fight && cat.fight.hpMax === 100 && cat.fight.damage === 15 && cat.fight.range === 140 && cat.fight.cooldownMs === 650 && cat.fight.koMs === 3000 && cat.fight.knockback === 14, JSON.stringify({ arena: cat.arena, fight: cat.fight }));
  const priceOf = (id) => (cat.items.find((i) => i.id === id) || {}).price;
  check('원 단위 물가: 간식/아메리카노 600~1,000 · 식사/디저트 1,200~4,500 · 클로버/선물 3,000~4,000', priceOf('snack_box') === 600 && priceOf('americano') === 700 && priceOf('cloud_soup') === 1200 && priceOf('cloud_burger') === 1800 && priceOf('pasta') === 2800 && priceOf('steak') === 4500 && priceOf('dessert_set') === 2200 && priceOf('lucky_clover') === 3000 && priceOf('cloud_gift') === 4000, JSON.stringify(['snack_box', 'americano', 'cloud_soup', 'steak', 'lucky_clover'].map(priceOf)));
  check('원 단위 물가: 악세서리 모자/리본/선글라스 3,000~6,000 · 왕관/헤일로/날개 15,000~28,000', priceOf('cap') === 3000 && priceOf('ribbon') === 3200 && priceOf('sunglasses') === 4000 && priceOf('crown') === 15000 && priceOf('halo') === 18000 && priceOf('wings') === 28000, JSON.stringify(['cap', 'sunglasses', 'crown', 'wings'].map(priceOf)));
  check('원 단위 물가: 자동차 15,000/40,000/100,000/200,000 · 집 12,000/35,000/80,000/160,000/400,000 (440 speed)', priceOf('compact') === 15000 && priceOf('sedan') === 40000 && priceOf('sports') === 100000 && priceOf('cloud_convertible') === 200000 && priceOf('studio') === 12000 && priceOf('row_house') === 35000 && priceOf('villa') === 80000 && priceOf('townhouse') === 160000 && priceOf('penthouse') === 400000 && cat.items.filter((i) => i.kind === 'vehicle').every((i) => i.speed === 440), JSON.stringify(['compact', 'sedan', 'sports', 'cloud_convertible', 'studio', 'penthouse'].map(priceOf)));

  const guestCit = await call('GET', '/api/cloud/citizen');
  check('guest GET /api/cloud/citizen → guest true, default tier 1 / floor 1 / 0원', guestCit.status === 200 && guestCit.json.guest === true && guestCit.json.citizen.tier === 1 && guestCit.json.citizen.currentFloor === 1 && guestCit.json.citizen.coins === 0 && guestCit.json.citizen.nextTierAt === 15000);
  const guestWork = await call('POST', '/api/cloud/work/start', { body: { job: 'office', seatId: 'work0-chair-00', hours: 1 } });
  check('guest POST /api/cloud/work/start → 401 login_required', guestWork.status === 401 && guestWork.json.code === 'login_required');
  const guestBuy = await call('POST', '/api/cloud/buy', { body: { itemId: 'cloud_soup' } });
  check('guest POST /api/cloud/buy → 401 login_required', guestBuy.status === 401 && guestBuy.json.code === 'login_required');
  const guestFloor = await call('POST', '/api/cloud/floor', { body: { floor: 1 } });
  check('guest POST /api/cloud/floor → 401 login_required', guestFloor.status === 401 && guestFloor.json.code === 'login_required');

  const reg = {};
  for (const [key, u] of Object.entries(USERS)) {
    reg[key] = await call('POST', '/api/auth/register', { body: { username: u, password: TEST_PW, nickname: `시민${key}` } });
    check(`account ${key} registered (${u})`, reg[key].status === 201 && reg[key].json && reg[key].json.ok, JSON.stringify(reg[key]).slice(0, 140));
  }
  const ckA = reg.A.cookie, ckB = reg.B.cookie, ckC = reg.C.cookie;

  console.log('\n[시민 초기 상태 · 앉아서 하는 근무(10초=1시간) · 중간 이탈 · 완주 정산]');
  const cit0 = await citizenOf(ckA);
  check('new citizen starts at tier 1, floor 1, 0원, 100 energy, empty owned/equipped, nextTierAt 15,000', cit0.tier === 1 && cit0.currentFloor === 1 && cit0.coins === 0 && cit0.totalEarned === 0 && cit0.energy === 100 && cit0.owned.length === 0 && cit0.equipped.accessories.length === 0 && cit0.nextTierAt === 15000 && cit0.workSession === null, JSON.stringify(cit0));

  const wHours = await call('POST', '/api/cloud/work/start', { body: { job: 'office', seatId: 'work0-chair-00', hours: 4 }, cookie: ckA });
  check('invalid hours (4) → 400 invalid_hours', wHours.status === 400 && wHours.json.code === 'invalid_hours');
  const wSeat = await call('POST', '/api/cloud/work/start', { body: { job: 'office', seatId: 'work1-chair-00', hours: 1 }, cookie: ckA });
  check('work seat of another workplace (work1-chair-00 for office) → 400 invalid_work_seat', wSeat.status === 400 && wSeat.json.code === 'invalid_work_seat');
  const wNoSeat = await call('POST', '/api/cloud/work/start', { body: { job: 'office', hours: 1 }, cookie: ckA });
  check('missing seatId → 400 invalid_work_seat ("의자에 앉아서 시작")', wNoSeat.status === 400 && wNoSeat.json.code === 'invalid_work_seat');
  const wWrong = await call('POST', '/api/cloud/work/start', { body: { job: 'tech', seatId: 'work0-chair-00', hours: 1 }, cookie: ckA });
  check('floor 3 job (tech) refused while standing on floor 1 (400 job_wrong_floor)', wWrong.status === 400 && wWrong.json.code === 'job_wrong_floor' && wWrong.json.requiredFloor === 3, JSON.stringify(wWrong.json));
  const wBad = await call('POST', '/api/cloud/work/start', { body: { job: 'astronaut', seatId: 'work0-chair-00', hours: 1 }, cookie: ckA });
  check('unknown job → 404 unknown_job', wBad.status === 404 && wBad.json.code === 'unknown_job');
  const oldWork = await call('POST', '/api/cloud/work', { body: { job: 'office' }, cookie: ckA });
  check('old one-click endpoint POST /api/cloud/work is gone (404 — must sit and work)', oldWork.status === 404, String(oldWork.status));

  // 중간 이탈: 시작 → 바로 cancel → 미지급
  const wCancelStart = await call('POST', '/api/cloud/work/start', { body: { job: 'office', seatId: 'work0-chair-00', hours: 1 }, cookie: ckA });
  const sc1 = wCancelStart.json && wCancelStart.json.workSession;
  check('POST /api/cloud/work/start (office, 1시간, work0-chair-00) → session endsAt - startedAt = 10,000ms, energy -8 (100→92)', wCancelStart.status === 200 && wCancelStart.json.ok && sc1 && sc1.jobId === 'office' && sc1.seatId === 'work0-chair-00' && sc1.hours === 1 && sc1.endsAt - sc1.startedAt === GAME_HOUR_MS && sc1.durationMs === GAME_HOUR_MS && wCancelStart.json.citizen.energy === 92 && wCancelStart.json.citizen.coins === 0, JSON.stringify(sc1));
  const wDup = await call('POST', '/api/cloud/work/start', { body: { job: 'office', seatId: 'work0-chair-01', hours: 1 }, cookie: ckA });
  check('starting another shift while working → 409 work_in_progress', wDup.status === 409 && wDup.json.code === 'work_in_progress' && wDup.json.remainingMs > 0, JSON.stringify(wDup.json));
  const wEarly = await call('POST', '/api/cloud/work/finish', { body: {}, cookie: ckA });
  check('finish before endsAt → 400 work_not_done with remainingMs', wEarly.status === 400 && wEarly.json.code === 'work_not_done' && wEarly.json.remainingMs > 0, JSON.stringify(wEarly.json));
  const wCancel = await call('POST', '/api/cloud/work/cancel', { body: {}, cookie: ckA });
  const afterCancel = await citizenOf(ckA);
  check('cancel (leaving the seat mid-shift) → canceled true, paid 0, coins stay 0 (미지급)', wCancel.status === 200 && wCancel.json.ok && wCancel.json.canceled === true && wCancel.json.paid === 0 && afterCancel.coins === 0 && afterCancel.totalEarned === 0 && afterCancel.workSession === null, JSON.stringify({ cancel: wCancel.json, coins: afterCancel.coins }));
  const wAfterCancel = await call('POST', '/api/cloud/work/finish', { body: {}, cookie: ckA });
  check('finish after cancel → 404 no_work_session (nothing to pay)', wAfterCancel.status === 404 && wAfterCancel.json.code === 'no_work_session');

  // 완주: 1시간(10초) 뒤 finish → 시급 1,000 × 1시간 × 층 1.0 × 운 × 버프
  await setCitizen(USERS.A, { energy: 100, coins: 0, totalEarned: 0 });
  const wStart = await call('POST', '/api/cloud/work/start', { body: { job: 'office', seatId: 'work0-chair-02', hours: 1 }, cookie: ckA });
  const t0 = Date.now();
  check('work start (2nd shift) → 200 OK, energy 100 → 92, coins still 0 until completion', wStart.status === 200 && wStart.json.citizen.energy === 92 && wStart.json.citizen.coins === 0, JSON.stringify(wStart.json.citizen));
  const wStatus = await call('GET', '/api/cloud/work/status', { cookie: ckA });
  check('GET /api/cloud/work/status exposes the running session + server now + gameHourMs 10000', wStatus.status === 200 && wStatus.json.workSession && wStatus.json.workSession.jobId === 'office' && wStatus.json.gameHourMs === GAME_HOUR_MS && typeof wStatus.json.now === 'number');
  const wMid = await call('POST', '/api/cloud/work/finish', { body: {}, cookie: ckA });
  check('finish at ~0.5s is still refused (400 work_not_done)', wMid.status === 400 && wMid.json.code === 'work_not_done');
  await sleep(Math.max(0, 10250 - (Date.now() - t0)));
  const wFin = await call('POST', '/api/cloud/work/finish', { body: {}, cookie: ckA });
  const r1 = wFin.json && wFin.json.result;
  const luckIds = ['mishap', 'normal', 'good', 'great', 'jackpot', 'fever'];
  check('after 10s (game 1 hour) finish → base 1,000원 × 1시간 × 층 1.0 × 운 × 버프, amount = round(1000×luck), bonus = luck.bonus', wFin.status === 200 && wFin.json.ok && r1 && r1.job === 'office' && r1.hours === 1 && r1.base === 1000 && r1.floorMult === 1 && r1.workedMs === GAME_HOUR_MS && luckIds.includes(r1.luck.id) && r1.amount === Math.round(1000 * 1 * r1.luck.mult * r1.buffMult) && r1.bonus === r1.luck.bonus && r1.total === r1.amount + r1.bonus && r1.total >= 650, JSON.stringify(r1));
  check('payout credited: coins = totalEarned = total (>= 1,000 at normal luck), energy stays 92, session cleared', wFin.json.citizen.coins === r1.total && wFin.json.citizen.totalEarned === r1.total && wFin.json.citizen.energy === 92 && wFin.json.citizen.workSession === null, JSON.stringify({ coins: wFin.json.citizen.coins, total: r1.total, energy: wFin.json.citizen.energy }));
  const rowAfterWork = await citizenRow(USERS.A);
  check('cloud_citizens row persists the payout in Postgres (coins = total_earned = total)', rowAfterWork && rowAfterWork.coins === r1.total && rowAfterWork.total_earned === r1.total && rowAfterWork.energy === 92, JSON.stringify(rowAfterWork && { c: rowAfterWork.coins, t: rowAfterWork.total_earned, e: rowAfterWork.energy }));
  const wAfterFin = await call('POST', '/api/cloud/work/finish', { body: {}, cookie: ckA });
  check('second finish → 404 no_work_session (cannot double-claim)', wAfterFin.status === 404 && wAfterFin.json.code === 'no_work_session');

  // 기력 부족
  await setCitizen(USERS.A, { energy: 5 });
  const wTired = await call('POST', '/api/cloud/work/start', { body: { job: 'office', seatId: 'work0-chair-00', hours: 1 }, cookie: ckA });
  check('not enough energy (5 < 8 for office 1h) → 400 insufficient_energy', wTired.status === 400 && wTired.json.code === 'insufficient_energy' && wTired.json.required === 8, JSON.stringify(wTired.json));
  const wTired2 = await call('POST', '/api/cloud/work/start', { body: { job: 'office', seatId: 'work0-chair-00', hours: 2 }, cookie: ckA });
  check('2시간 office needs 16 energy (energy cost scales with hours)', wTired2.status === 400 && wTired2.json.required === 16);

  console.log('\n[상점 · 장착 · 사용 · 휴식 · 버프가 근무 정산에 적용]');
  await setCitizen(USERS.A, { coins: 60000, totalEarned: 0, energy: 100, tier: 1, currentFloor: 1 });
  const buyCap = await call('POST', '/api/cloud/buy', { body: { itemId: 'cap' }, cookie: ckA });
  check('buy accessory cap (3,000원) deducts coins (60,000 → 57,000) and adds to owned_items_json', buyCap.status === 200 && buyCap.json.cost === 3000 && buyCap.json.citizen.coins === 57000 && buyCap.json.citizen.owned.some((e) => e.id === 'cap' && e.qty === 1), JSON.stringify(buyCap.json.citizen && buyCap.json.citizen.owned));
  const dbRow1 = await citizenRow(USERS.A);
  check('cloud_citizens row persists coins/owned JSONB in Postgres (57,000 · cap)', dbRow1 && dbRow1.coins === 57000 && Array.isArray(dbRow1.owned_items_json) && dbRow1.owned_items_json.some((e) => e.id === 'cap'), JSON.stringify(dbRow1 && dbRow1.owned_items_json));
  const buyCap2 = await call('POST', '/api/cloud/buy', { body: { itemId: 'cap' }, cookie: ckA });
  check('buying the same unique accessory again → 409 already_owned', buyCap2.status === 409 && buyCap2.json.code === 'already_owned');
  const buyDrinks = await call('POST', '/api/cloud/buy', { body: { itemId: 'energy_drink', qty: 2 }, cookie: ckA });
  check('buy consumables with qty 2 → cost 1,600원, coins 55,400, qty 2 stacked', buyDrinks.status === 200 && buyDrinks.json.cost === 1600 && buyDrinks.json.citizen.coins === 55400 && buyDrinks.json.citizen.owned.some((e) => e.id === 'energy_drink' && e.qty === 2), JSON.stringify(buyDrinks.json.cost));
  const buyLocked = await call('POST', '/api/cloud/buy', { body: { itemId: 'sports' }, cookie: ckA });
  check('tier-locked item (sports car 100,000원, minTier 3) refused for tier 1 → 403 tier_locked', buyLocked.status === 403 && buyLocked.json.code === 'tier_locked' && buyLocked.json.requiredTier === 3);
  const buyUnknown = await call('POST', '/api/cloud/buy', { body: { itemId: 'spaceship' }, cookie: ckA });
  check('unknown item → 404 unknown_item', buyUnknown.status === 404 && buyUnknown.json.code === 'unknown_item');
  await setCitizen(USERS.A, { coins: 50 });
  const buyPoor = await call('POST', '/api/cloud/buy', { body: { itemId: 'crown' }, cookie: ckA });
  check('not enough coins (50원 < crown 15,000원) → 400 insufficient_coins with 원 message', buyPoor.status === 400 && buyPoor.json.code === 'insufficient_coins' && /원/.test(buyPoor.json.error), JSON.stringify(buyPoor.json.error));
  await setCitizen(USERS.A, { coins: 60000 });

  const eq1 = await call('POST', '/api/cloud/equip', { body: { type: 'accessory', itemId: 'cap' }, cookie: ckA });
  check('equip accessory cap → equipped.accessories [cap]', eq1.status === 200 && eq1.json.ok && eq1.json.equipped.accessories.includes('cap'));
  const eq2 = await call('POST', '/api/cloud/equip', { body: { type: 'accessory', itemId: 'cap' }, cookie: ckA });
  check('equipping the same accessory again toggles it off', eq2.status === 200 && !eq2.json.equipped.accessories.includes('cap'));
  const eq3 = await call('POST', '/api/cloud/equip', { body: { type: 'accessory', itemId: 'cap' }, cookie: ckA });
  check('equip again → accessories [cap]', eq3.json.equipped.accessories.includes('cap'));
  const eqNotOwned = await call('POST', '/api/cloud/equip', { body: { type: 'accessory', itemId: 'crown' }, cookie: ckA });
  check('equipping an accessory you do not own → 403 not_owned', eqNotOwned.status === 403 && eqNotOwned.json.code === 'not_owned');
  const eqBad = await call('POST', '/api/cloud/equip', { body: { type: 'hat', itemId: 'cap' }, cookie: ckA });
  check('invalid equip type → 400 invalid_equip_type', eqBad.status === 400 && eqBad.json.code === 'invalid_equip_type');

  await setCitizen(USERS.A, { energy: 40 });
  const use1 = await call('POST', '/api/cloud/use-item', { body: { itemId: 'energy_drink' }, cookie: ckA });
  check('use energy_drink (+40 energy) → energy 80, qty 2 → 1', use1.status === 200 && use1.json.energyGained === 40 && use1.json.citizen.energy === 80 && use1.json.citizen.owned.find((e) => e.id === 'energy_drink').qty === 1, JSON.stringify(use1.json));
  const use2 = await call('POST', '/api/cloud/use-item', { body: { itemId: 'energy_drink' }, cookie: ckA });
  check('second energy drink caps energy at 100 and consumes the stack', use2.status === 200 && use2.json.citizen.energy === 100 && !use2.json.citizen.owned.some((e) => e.id === 'energy_drink'));
  const use3 = await call('POST', '/api/cloud/use-item', { body: { itemId: 'energy_drink' }, cookie: ckA });
  check('using an item you no longer own → 400 not_owned', use3.status === 400 && use3.json.code === 'not_owned');
  const useAcc = await call('POST', '/api/cloud/use-item', { body: { itemId: 'cap' }, cookie: ckA });
  check('using an accessory as an item → 400 not_usable', useAcc.status === 400 && useAcc.json.code === 'not_usable');
  const restNoHome = await call('POST', '/api/cloud/use-item', { body: { rest: true }, cookie: ckA });
  check('resting without owning a home → 400 no_home', restNoHome.status === 400 && restNoHome.json.code === 'no_home');

  const buyHome = await call('POST', '/api/cloud/buy', { body: { itemId: 'studio' }, cookie: ckA });
  check('buy home studio (12,000원) → coins 48,000', buyHome.status === 200 && buyHome.json.cost === 12000 && buyHome.json.citizen.coins === 48000 && buyHome.json.citizen.owned.some((e) => e.id === 'studio'));
  const eqHome = await call('POST', '/api/cloud/equip', { body: { type: 'home', itemId: 'studio' }, cookie: ckA });
  check('set studio as my home → equipped.home studio', eqHome.status === 200 && eqHome.json.equipped.home === 'studio');
  await setCitizen(USERS.A, { energy: 15 });
  const rest1 = await call('POST', '/api/cloud/use-item', { body: { rest: true }, cookie: ckA });
  check('resting at my home restores energy to 100', rest1.status === 200 && rest1.json.rested === true && rest1.json.citizen.energy === 100 && rest1.json.energyGained === 85, JSON.stringify(rest1.json));
  const rest2 = await call('POST', '/api/cloud/use-item', { body: { rest: true }, cookie: ckA });
  check('resting again right away → 429 rest_cooldown', rest2.status === 429 && rest2.json.code === 'rest_cooldown');

  // 음식 버프는 다음 완주한 근무 1회에 적용 (1시간 = 10초)
  const buySteak = await call('POST', '/api/cloud/buy', { body: { itemId: 'steak' }, cookie: ckA });
  const useSteak = await call('POST', '/api/cloud/use-item', { body: { itemId: 'steak' }, cookie: ckA });
  check('eating 황금 스테이크 (4,500원) grants work buff ×1.4 (3 uses)', buySteak.status === 200 && buySteak.json.cost === 4500 && useSteak.status === 200 && useSteak.json.citizen.equipped.buffs.workMult === 1.4 && useSteak.json.citizen.equipped.buffs.workUses === 3, JSON.stringify(useSteak.json.citizen && useSteak.json.citizen.equipped.buffs));
  const wBuffStart = await call('POST', '/api/cloud/work/start', { body: { job: 'logistics', seatId: 'work1-chair-10', hours: 1 }, cookie: ckA });
  check('start buffed shift at logistics (slot 1 seat work1-chair-10, base 1,200원)', wBuffStart.status === 200 && wBuffStart.json.ok && wBuffStart.json.workSession.jobId === 'logistics', JSON.stringify(wBuffStart.json.error || ''));
  const tb0 = Date.now();
  await sleep(Math.max(0, 10250 - (Date.now() - tb0)));
  const wBuff = await call('POST', '/api/cloud/work/finish', { body: {}, cookie: ckA });
  const rb = wBuff.json && wBuff.json.result;
  check('buffed logistics shift: base 1,200 × 1h × luck × ×1.4 buff, consumes 1 buff use (3 → 2)', wBuff.status === 200 && rb && rb.job === 'logistics' && rb.base === 1200 && rb.buffMult === 1.4 && rb.amount === Math.round(1200 * 1 * 1 * rb.luck.mult * 1.4) && wBuff.json.citizen.equipped.buffs.workUses === 2 && wBuff.json.citizen.equipped.buffs.workMult === 1.4, JSON.stringify(rb));

  console.log('\n[계급 승급 · 5층 출입 규칙 (1 <= 층 <= tier) · 원화 기준]');
  await setCitizen(USERS.A, { totalEarned: 14999, tier: 1, currentFloor: 1, energy: 100 });
  const upTooEarly = await call('POST', '/api/cloud/tier-up', { cookie: ckA });
  check('tier-up below threshold (14,999 < 15,000) → 400 not_enough_earned (required 15,000, 원 message)', upTooEarly.status === 400 && upTooEarly.json.code === 'not_enough_earned' && upTooEarly.json.required === 15000 && /원/.test(upTooEarly.json.error), JSON.stringify(upTooEarly.json.error));
  await setCitizen(USERS.A, { totalEarned: 15000 });
  const up1 = await call('POST', '/api/cloud/tier-up', { cookie: ckA });
  check('tier-up at 15,000 totalEarned → tier 2, floor 2 unlocked, nextTierAt 55,000', up1.status === 200 && up1.json.tier === 2 && up1.json.citizen.tier === 2 && up1.json.citizen.currentFloor === 2 && up1.json.citizen.nextTierAt === 55000, JSON.stringify(up1.json.citizen));

  // tier 1 (B): only floor 1
  const bFloor1 = await call('POST', '/api/cloud/floor', { body: { floor: 1 }, cookie: ckB });
  check('tier 1 citizen can move to floor 1', bFloor1.status === 200 && bFloor1.json.floor === 1);
  const bFloor2 = await call('POST', '/api/cloud/floor', { body: { floor: 2 }, cookie: ckB });
  check('tier 1 citizen blocked from floor 2 → 403 floor_locked', bFloor2.status === 403 && bFloor2.json.code === 'floor_locked' && bFloor2.json.requiredTier === 2 && bFloor2.json.tier === 1, JSON.stringify(bFloor2.json));
  const bFloor5 = await call('POST', '/api/cloud/floor', { body: { floor: 5 }, cookie: ckB });
  check('tier 1 citizen blocked from floor 5 → 403 floor_locked', bFloor5.status === 403 && bFloor5.json.code === 'floor_locked');

  // tier 2 (A): floors 1 and 2 freely, 3 blocked
  const aF1 = await call('POST', '/api/cloud/floor', { body: { floor: 1 }, cookie: ckA });
  check('tier 2 citizen moves down to floor 1 freely', aF1.status === 200 && aF1.json.floor === 1 && aF1.json.citizen.currentFloor === 1);
  const aF2 = await call('POST', '/api/cloud/floor', { body: { floor: 2 }, cookie: ckA });
  check('tier 2 citizen moves back up to floor 2 freely', aF2.status === 200 && aF2.json.floor === 2);
  const aF3 = await call('POST', '/api/cloud/floor', { body: { floor: 3 }, cookie: ckA });
  check('tier 2 citizen blocked from floor 3 → 403 floor_locked', aF3.status === 403 && aF3.json.code === 'floor_locked' && aF3.json.requiredTier === 3, JSON.stringify(aF3.json));
  const aBad0 = await call('POST', '/api/cloud/floor', { body: { floor: 0 }, cookie: ckA });
  const aBad6 = await call('POST', '/api/cloud/floor', { body: { floor: 6 }, cookie: ckA });
  check('floor outside 1..5 → 400 invalid_floor', aBad0.status === 400 && aBad6.status === 400 && aBad0.json.code === 'invalid_floor' && aBad6.json.code === 'invalid_floor');

  // tier 5 (C): after 400,000 totalEarned, climb to 5 and roam all floors 1..5
  await setCitizen(USERS.C, { totalEarned: 400000, tier: 1, currentFloor: 1 });
  const climbs = [];
  for (let i = 0; i < 4; i += 1) climbs.push(await call('POST', '/api/cloud/tier-up', { cookie: ckC }));
  check('4 tier-ups with 400,000 totalEarned reach tier 5 (unlocked floors 2·3·4·5)', climbs.every((r) => r.status === 200) && climbs[3].json.tier === 5, JSON.stringify(climbs.map((r) => r.json.tier)));
  const cUpMax = await call('POST', '/api/cloud/tier-up', { cookie: ckC });
  check('tier-up at tier 5 → 400 max_tier', cUpMax.status === 400 && cUpMax.json.code === 'max_tier');
  const cFloors = {};
  for (const n of [5, 3, 1, 4, 2, 5, 1]) {
    const r = await call('POST', '/api/cloud/floor', { body: { floor: n }, cookie: ckC });
    cFloors[n] = r.status === 200 && r.json.floor === n;
  }
  check('tier 5 citizen roams every floor 1..5 freely (5→3→1→4→2→5→1)', Object.values(cFloors).every(Boolean), JSON.stringify(cFloors));

  console.log('\n[WebSocket · 같은 층 동기화 · 앉기 · 근무 상태 · 악세서리/차량 · 층 이동]');
  await call('POST', '/api/cloud/floor', { body: { floor: 1 }, cookie: ckA });
  await setCitizen(USERS.A, { coins: 50000, energy: 100, currentFloor: 1 });
  await setCitizen(USERS.B, { coins: 20000, energy: 100, currentFloor: 1 });
  const a = wsClient('A', ckA); const b = wsClient('B', ckB);
  opened.push(a, b);
  await a.open(); await b.open();
  a.send({ type: 'cloud-join', nickname: '시민A' });
  const jA = await a.waitFor((m) => m.type === 'cloud-joined');
  b.send({ type: 'cloud-join', nickname: '시민B' });
  const jB = await b.waitFor((m) => m.type === 'cloud-joined');
  check('cloud-joined carries floor + citizen (tier · unlockedFloors) + casino table state', jA && jA.floor === 1 && jA.citizen.tier === 2 && JSON.stringify(jA.citizen.unlockedFloors) === JSON.stringify([1, 2]) && jB && jB.floor === 1 && jB.citizen.tier === 1 && jA.casino && jA.casino.minPlayers === 2 && Array.isArray(jA.casino.seats) && jA.casino.seats.length === 6 && jB.casino && jB.casino.phase === 'betting', JSON.stringify(jA && { floor: jA.floor, tier: jA.citizen.tier, unlocked: jA.citizen.unlockedFloors, casino: jA.casino && jA.casino.phase }));
  const bSeesOnJoin = Array.isArray(jB.participants) ? jB.participants.find((p) => p.id === `acct:${USERS.A}`) : null;
  check('floor 1 participants for B include A with tier 2, equipped accessory cap, no vehicle and work null', bSeesOnJoin && Array.isArray(bSeesOnJoin.accessories) && bSeesOnJoin.accessories.includes('cap') && bSeesOnJoin.vehicle === null && bSeesOnJoin.tier === 2 && bSeesOnJoin.floor === 1 && bSeesOnJoin.work === null, JSON.stringify(bSeesOnJoin));

  // sitting pose sync
  a.drain();
  b.send({ type: 'cloud-pose', sitting: { seatId: 'rest-t0-c0', x: 1149, y: 330, yaw: 0.75 } });
  const pose1 = await a.waitFor((m) => m.type === 'cloud-pose' && m.id === `acct:${USERS.B}`);
  check('cloud-pose (sitting) broadcasts the seat + coordinates to peers on the same floor', pose1 && pose1.sitting && pose1.sitting.seatId === 'rest-t0-c0' && pose1.sitting.x === 1149 && pose1.sitting.y === 330 && pose1.sitting.yaw === 0.75, JSON.stringify(pose1));
  b.send({ type: 'cloud-pose', sitting: null });
  const pose2 = await a.waitFor((m) => m.type === 'cloud-pose' && m.id === `acct:${USERS.B}` && m.sitting === null);
  check('cloud-pose null (stand up) is broadcast', Boolean(pose2));
  const infoSit = await call('GET', '/api/cloud/info');
  const bInfo = infoSit.json.participants.find((p) => p.id === `acct:${USERS.B}`);
  check('/api/cloud/info exposes sitting state (null after standing up) + work field', bInfo && bInfo.sitting === null && 'sitting' in bInfo && 'vehicle' in bInfo && 'accessories' in bInfo && 'floor' in bInfo && 'work' in bInfo, JSON.stringify(bInfo));

  // v4.2.0: 내가 앉은 업무용 의자에서 근무 시작 → 같은 층에 cloud-work 브로드캐스트
  a.drain(); b.drain();
  a.send({ type: 'cloud-pose', sitting: { seatId: 'work0-chair-00', x: 735, y: 1550, yaw: 0 } });
  await a.waitFor(() => false, 120);
  const wWsStart = await call('POST', '/api/cloud/work/start', { body: { job: 'office', seatId: 'work0-chair-00', hours: 1 }, cookie: ckA });
  const workEvt = await b.waitFor((m) => m.type === 'cloud-work' && m.id === `acct:${USERS.A}` && m.work);
  check('starting work broadcasts cloud-work { jobId office, seatId work0-chair-00, hours 1 } to peers on the same floor', wWsStart.status === 200 && workEvt && workEvt.work.jobId === 'office' && workEvt.work.seatId === 'work0-chair-00' && workEvt.work.hours === 1 && workEvt.work.endsAt - workEvt.work.startedAt === GAME_HOUR_MS, JSON.stringify(workEvt && workEvt.work));
  const infoWork = await call('GET', '/api/cloud/info');
  const aInfo = infoWork.json.participants.find((p) => p.id === `acct:${USERS.A}`);
  check('/api/cloud/info shows A working (work.jobId office) while the shift runs', aInfo && aInfo.work && aInfo.work.jobId === 'office', JSON.stringify(aInfo && aInfo.work));
  a.send({ type: 'cloud-pose', sitting: { seatId: 'work0-chair-01', x: 735, y: 1550, yaw: 0 } }); // 자리 이동 → 서버가 근무 취소
  const workCancelEvt = await b.waitFor((m) => m.type === 'cloud-work' && m.id === `acct:${USERS.A}` && m.work === null);
  check('changing to another seat cancels the shift: cloud-work null broadcast (미지급)', Boolean(workCancelEvt));
  const wAfterMove = await call('GET', '/api/cloud/work/status', { cookie: ckA });
  check('after leaving the work chair the session is gone (workSession null)', wAfterMove.status === 200 && wAfterMove.json.workSession === null);
  // 같은 업무용 의자에 두 사람이 앉으려 하면 거절
  b.drain();
  b.send({ type: 'cloud-pose', sitting: { seatId: 'work0-chair-01', x: 735, y: 1550, yaw: 0 } });
  const seatTaken = await b.waitFor((m) => m.type === 'cloud-error' && m.code === 'seat_taken');
  check('another player cannot sit on an occupied work chair (cloud-error seat_taken)', Boolean(seatTaken));
  a.send({ type: 'cloud-pose', sitting: null });
  b.send({ type: 'cloud-pose', sitting: null });
  await sleep(120);

  // v4.2.0: 2인 이상 돌림판 도박장 (서버 WS 정산)
  console.log('\n[v4.2.0 돌림판 도박장 — 베팅 확정 · 비율 확률 · 승자가 팟 전체 · 패자 잃음]');
  await setCitizen(USERS.A, { coins: 10000, energy: 100, currentFloor: 1 });
  await setCitizen(USERS.B, { coins: 10000, energy: 100, currentFloor: 1 });
  a.drain(); b.drain();
  a.send({ type: 'cloud-pose', sitting: { seatId: 'casino-seat-0', x: 3460, y: 3426, yaw: 0 } });
  b.send({ type: 'cloud-pose', sitting: { seatId: 'casino-seat-1', x: 3460, y: 3426, yaw: 0 } });
  const stSeated = await a.waitFor((m) => m.type === 'cloud-casino-state' && m.state && m.state.seated.length === 2, 3000);
  check('two players sitting at casino seats → casino-state shows 2 seated, phase betting, bets empty', stSeated && stSeated.state.seated.length === 2 && stSeated.state.phase === 'betting' && stSeated.state.bets.length === 0 && stSeated.state.seated[0].seatId === 'casino-seat-0', JSON.stringify(stSeated && stSeated.state.seated));
  // 1명만 베팅하고 돌리려 하면 거절
  a.send({ type: 'cloud-casino-spin' });
  const needPlayers = await a.waitFor((m) => m.type === 'cloud-error' && m.code === 'casino_need_players', 3000);
  check('spinning with fewer than 2 confirmed bets → cloud-error casino_need_players ("2명 이상 앉아야…")', Boolean(needPlayers) && /2명 이상/.test((needPlayers && needPlayers.message) || ''), JSON.stringify(needPlayers));
  // 잘못된 좌석에서 베팅
  b.send({ type: 'cloud-pose', sitting: { seatId: 'casino-seat-2', x: 3460, y: 3426, yaw: 0 } });
  await sleep(80);
  b.drain(); a.drain();
  a.send({ type: 'cloud-casino-bet', amount: 1000 });
  const betA1 = await a.waitFor((m) => m.type === 'cloud-casino-state' && m.state && m.state.bets.length === 1, 3000);
  const citA1 = await a.waitFor((m) => m.type === 'cloud-citizen' && m.citizen && m.citizen.coins === 9000, 3000);
  check('A bets 1,000원 → bet locked (coins 10,000 → 9,000), state: 1 bet · total 1,000 · probability 100%', betA1 && betA1.state.total === 1000 && betA1.state.bets[0].amount === 1000 && betA1.state.bets[0].probability === 1 && Boolean(citA1), JSON.stringify(betA1 && betA1.state.bets));
  a.drain();
  const betTooBig = await (async () => { a.send({ type: 'cloud-casino-bet', amount: 999999 }); return a.waitFor((m) => m.type === 'cloud-error', 3000); })();
  check('betting more than my coins → cloud-error insufficient_coins', betTooBig && betTooBig.code === 'insufficient_coins' && /원/.test(betTooBig.message), JSON.stringify(betTooBig));
  a.drain(); b.drain();
  b.send({ type: 'cloud-casino-bet', amount: 3000 });
  const betB1 = await a.waitFor((m) => m.type === 'cloud-casino-state' && m.state && m.state.bets.length === 2, 3000);
  const probs = betB1 ? betB1.state.bets.map((x) => Math.round(x.probability * 100) / 100) : [];
  check('B bets 3,000원 → total 4,000원 with proportional odds A 25% / B 75% (bets 1,000 : 3,000)', betB1 && betB1.state.total === 4000 && JSON.stringify(probs) === JSON.stringify([0.25, 0.75]) && betB1.state.bets[0].seatIndex === 0 && betB1.state.bets[1].seatIndex === 2, JSON.stringify(betB1 && betB1.state.bets.map((x) => [x.nickname, x.amount, x.probability])));
  // 돌리기 전 자리 뜨면 환불
  b.drain();
  b.send({ type: 'cloud-casino-cancel' });
  const bRefund = await b.waitFor((m) => m.type === 'cloud-citizen' && m.citizen && m.citizen.coins === 10000, 3000);
  const afterRefund = await a.waitFor((m) => m.type === 'cloud-casino-state' && m.state && m.state.bets.length === 1, 3000);
  check('cancelling a bet before the spin refunds it (B coins back to 10,000, 1 bet left)', Boolean(bRefund) && afterRefund && afterRefund.state.total === 1000, JSON.stringify(afterRefund && afterRefund.state.bets.map((x) => [x.nickname, x.amount])));
  a.drain(); b.drain();
  b.send({ type: 'cloud-casino-bet', amount: 3000 });
  await a.waitFor((m) => m.type === 'cloud-casino-state' && m.state && m.state.bets.length === 2, 3000);
  a.drain(); b.drain();
  a.send({ type: 'cloud-casino-spin' });
  const spinEvt = await a.waitFor((m) => m.type === 'cloud-casino-spin' && m.spin, 3000);
  const spinEvtB = await b.waitFor((m) => m.type === 'cloud-casino-spin' && m.spin, 3000);
  const winnerId = spinEvt && spinEvt.spin.winnerId;
  check('돌림판 돌리기 → cloud-casino-spin broadcast to both players: winner (A or B by weighted random), total 4,000원, stopAngle, duration 4,200ms', Boolean(spinEvt) && Boolean(spinEvtB) && spinEvt.spin.winnerId === spinEvtB.spin.winnerId && [ `acct:${USERS.A}`, `acct:${USERS.B}` ].includes(winnerId) && spinEvt.spin.total === 4000 && typeof spinEvt.spin.stopAngle === 'number' && spinEvt.spin.stopAngle >= 0 && spinEvt.spin.stopAngle < Math.PI * 2 && spinEvt.spin.durationMs === 4200 && spinEvt.state.phase === 'spinning', JSON.stringify(spinEvt && { w: spinEvt.spin.winnerId, total: spinEvt.spin.total, angle: spinEvt.spin.stopAngle }));
  // 정산: 승자는 팟 전체, 패자는 건 돈만 잃음 (합계 보존)
  await sleep(300);
  const rowA = await citizenRow(USERS.A);
  const rowB = await citizenRow(USERS.B);
  const aWon = winnerId === `acct:${USERS.A}`;
  const expectA = aWon ? 9000 + 4000 : 9000;
  const expectB = aWon ? 7000 : 7000 + 4000;
  check('atomic settlement: winner takes the whole pot (other player\'s money included), loser loses the bet — total coins conserved (20,000원)', rowA && rowB && rowA.coins === expectA && rowB.coins === expectB && rowA.coins + rowB.coins === 20000 && ((aWon && rowA.coins === 13000 && rowB.coins === 7000) || (!aWon && rowA.coins === 9000 && rowB.coins === 11000)), JSON.stringify({ aWon, A: rowA && rowA.coins, B: rowB && rowB.coins }));
  const endEvt = await a.waitFor((m) => m.type === 'cloud-casino-end' && m.result, 6000);
  check('after the spin cloud-casino-end resets the table (phase betting, bets cleared, lastResult keeps winner & 4,000원)', endEvt && endEvt.result.winnerId === winnerId && endEvt.result.total === 4000 && endEvt.state.phase === 'betting' && endEvt.state.bets.length === 0 && endEvt.state.lastResult && endEvt.state.lastResult.winnerId === winnerId, JSON.stringify(endEvt && { w: endEvt.result.winnerId, phase: endEvt.state.phase }));
  const bubbleEvt = await b.waitFor((m) => m.type === 'cloud-say' && m.bubble && /돌림판에서/.test(m.bubble.text), 1000);
  check('winner gets a cloud bubble announcing the pot (돌림판에서 4,000원을(를) 땄어요!)', Boolean(bubbleEvt) && bubbleEvt.bubble.senderId === winnerId && bubbleEvt.bubble.text.includes('4,000원'), JSON.stringify(bubbleEvt && bubbleEvt.bubble.text));
  // 베팅 없이 돌리기 / 앉지 않고 돌리기
  a.drain();
  a.send({ type: 'cloud-casino-spin' });
  const needPlayers2 = await a.waitFor((m) => m.type === 'cloud-error' && m.code === 'casino_need_players', 3000);
  check('after the round the next spin needs 2 confirmed bets again (casino_need_players)', Boolean(needPlayers2));
  // 베팅 후 자리에서 일어나면 환불 + 0명
  a.drain(); b.drain();
  await setCitizen(USERS.A, { coins: 5000 });
  a.send({ type: 'cloud-casino-bet', amount: 500 });
  await a.waitFor((m) => m.type === 'cloud-citizen' && m.citizen && m.citizen.coins === 4500, 3000);
  a.drain();
  a.send({ type: 'cloud-pose', sitting: null });
  const refundStand = await a.waitFor((m) => m.type === 'cloud-citizen' && m.citizen && m.citizen.coins === 5000, 3000);
  const emptied = await b.waitFor((m) => m.type === 'cloud-casino-state' && m.state && m.state.bets.length === 0, 3000);
  check('standing up from the casino seat before the spin refunds the bet (A 4,500 → 5,000) and clears the table', Boolean(refundStand) && Boolean(emptied));
  a.drain();
  a.send({ type: 'cloud-casino-spin' });
  const notSeated = await a.waitFor((m) => m.type === 'cloud-error' && m.code === 'not_seated', 3000);
  check('spinning while not seated → cloud-error not_seated', Boolean(notSeated));
  a.drain(); b.drain();
  a.send({ type: 'cloud-casino-bet', amount: 100 });
  const notSeatedBet = await a.waitFor((m) => m.type === 'cloud-error' && m.code === 'not_seated', 3000);
  check('betting while not seated → cloud-error not_seated', Boolean(notSeatedBet));
  // 돌아와 앉아서 다음 테스트 준비
  b.send({ type: 'cloud-pose', sitting: null });
  await sleep(100);

  // v4.2.0: 구름 결투장 — 무대 안에서만 대결 (서버 WS 검증)
  console.log('\n[v4.2.0 구름 결투장 — 무대 밖 공격 차단 · 2인 타격/HP/쿨타임/사거리/밀려남 · KO 선언 · 회복]');
  const idA = `acct:${USERS.A}`, idB = `acct:${USERS.B}`;
  const infoParticipant = async (id) => { const r = await call('GET', '/api/cloud/info'); return (r.json.participants || []).find((p) => p.id === id); };
  const moveTo = async (ws, x, y, wait = 130) => { ws.send({ type: 'cloud-move', x, y, floor: 1 }); await sleep(wait); };
  a.drain(); b.drain();
  await moveTo(a, 3000, 1900);
  await moveTo(b, 3040, 1900);
  const pOutA = await infoParticipant(idA);
  a.drain(); b.drain();
  a.send({ type: 'cloud-attack', targetId: idB });
  const outAttack = await a.waitFor((m) => m.type === 'cloud-error' || m.type === 'cloud-attack', 1500);
  const noHitB = await b.waitFor((m) => m.type === 'cloud-attack', 350);
  const afterOutB = await infoParticipant(idB);
  check('무대 밖(광장)에서 공격 요청 → cloud-error outside_arena, 피격자에게 cloud-attack 없음, HP 100 유지', Boolean(outAttack) && outAttack.type === 'cloud-error' && outAttack.code === 'outside_arena' && noHitB === undefined && pOutA && pOutA.hp === 100 && pOutA.ko === false && afterOutB && afterOutB.hp === 100 && afterOutB.ko === false, JSON.stringify({ evt: outAttack, hpB: afterOutB && afterOutB.hp }));
  // 공격자는 무대 안, 피격자는 무대 밖(사거리 65) → 거절
  await moveTo(a, 5560, 3480);
  await moveTo(b, 5560, 3545);
  a.drain(); b.drain();
  a.send({ type: 'cloud-attack', targetId: idB });
  const targetOutErr = await a.waitFor((m) => m.type === 'cloud-error' || m.type === 'cloud-attack', 1500);
  const afterTargetOutB = await infoParticipant(idB);
  check('공격자만 무대 안 · 피격자는 무대 밖 → cloud-error outside_arena + HP 100 유지', Boolean(targetOutErr) && targetOutErr.type === 'cloud-error' && targetOutErr.code === 'outside_arena' && afterTargetOutB && afterTargetOutB.hp === 100, JSON.stringify(targetOutErr));
  // 둘 다 무대 안 · 사거리 80 → 첫 타격
  await moveTo(a, 5540, 3340);
  await moveTo(b, 5620, 3340);
  a.drain(); b.drain();
  a.send({ type: 'cloud-attack', targetId: idB });
  const hitA = await a.waitFor((m) => m.type === 'cloud-attack', 2000);
  const hitB = await b.waitFor((m) => m.type === 'cloud-attack', 2000);
  const afterHitB = await infoParticipant(idB);
  check('무대 안 2인: 양쪽에 cloud-attack 실시간 브로드캐스트 — damage 15 · hp 100→85 · ko false · 밀려남(+14)', Boolean(hitA && hitB) && hitA.damage === 15 && hitA.hp === 85 && hitA.hpBefore === 100 && hitA.ko === false && hitA.attackerId === idA && hitA.targetId === idB && Math.abs(hitA.x - 5634) < 0.6 && Math.abs(hitA.y - 3340) < 0.6 && hitB.hp === 85 && afterHitB && afterHitB.hp === 85, JSON.stringify(hitA));
  // 쿨타임 650ms
  a.drain();
  a.send({ type: 'cloud-attack', targetId: idB });
  const coolErr = await a.waitFor((m) => m.type === 'cloud-error' || m.type === 'cloud-attack', 800);
  const afterCoolB = await infoParticipant(idB);
  check('쿨타임(650ms) 안에 연속 공격 → cloud-error attack_cooldown, HP 85 유지', Boolean(coolErr) && coolErr.type === 'cloud-error' && coolErr.code === 'attack_cooldown' && afterCoolB && afterCoolB.hp === 85, JSON.stringify(coolErr));
  // 사거리 140 밖(200)
  await sleep(720);
  await moveTo(a, 5540, 3340);
  await moveTo(b, 5740, 3340);
  a.drain(); b.drain();
  a.send({ type: 'cloud-attack', targetId: idB });
  const rangeErr = await a.waitFor((m) => m.type === 'cloud-error' || m.type === 'cloud-attack', 1500);
  const afterRangeB = await infoParticipant(idB);
  check('사거리(140) 밖 약 200 거리 → cloud-error out_of_range, HP 85 유지', Boolean(rangeErr) && rangeErr.type === 'cloud-error' && rangeErr.code === 'out_of_range' && afterRangeB && afterRangeB.hp === 85, JSON.stringify(rangeErr));
  // KO: A(5620,3340) · B(5700,3340) — 밀려남이 무대 오른쪽 경계(5742)에 걸려 사거리 유지
  await sleep(720);
  await moveTo(a, 5620, 3340);
  await moveTo(b, 5700, 3340);
  let koEvt = null;
  const hpSeq = [];
  for (const expect of [70, 55, 40, 25, 10, 0]) {
    await sleep(700);
    a.drain(); b.drain();
    a.send({ type: 'cloud-attack', targetId: idB });
    const ev = await a.waitFor((m) => m.type === 'cloud-attack' && m.targetId === idB, 2500);
    hpSeq.push(ev ? ev.hp : null);
    if (expect === 0 && ev) {
      koEvt = await a.waitFor((m) => m.type === 'cloud-ko', 1500);
      break;
    }
  }
  const pKo = await infoParticipant(idB);
  check('7번째 타격으로 HP 0 → KO: hp 0→0, cloud-attack.ko true + cloud-ko 선언 "시민A님이 시민B님을 쓰러뜨렸어요!"', JSON.stringify(hpSeq) === JSON.stringify([70, 55, 40, 25, 10, 0]) && Boolean(koEvt) && koEvt.text === '시민A님이 시민B님을 쓰러뜨렸어요!' && koEvt.attackerId === idA && koEvt.targetId === idB && koEvt.koMs === 3000 && pKo && pKo.hp === 0 && pKo.ko === true && pKo.koMs > 0, JSON.stringify({ hpSeq, koEvt, pKo }));
  // KO 중에는 공격·이동 불가
  b.drain(); a.drain();
  b.send({ type: 'cloud-attack', targetId: idA });
  const koAttackErr = await b.waitFor((m) => m.type === 'cloud-error' || m.type === 'cloud-attack', 800);
  b.send({ type: 'cloud-move', x: 5700, y: 3200, floor: 1 });
  const koMoveLeak = await a.waitFor((m) => m.type === 'cloud-move' && m.id === idB, 300);
  check('쓰러진 상태에서는 공격 거절(cloud-error knocked_out) · 이동도 무시됨', Boolean(koAttackErr) && koAttackErr.type === 'cloud-error' && koAttackErr.code === 'knocked_out' && koMoveLeak === undefined, JSON.stringify(koAttackErr));
  // 다시 일어나기 (수동)
  b.drain(); a.drain();
  b.send({ type: 'cloud-respawn' });
  const respawnEvt = await b.waitFor((m) => m.type === 'cloud-hp' && m.id === idB, 1500);
  const pRespawn = await infoParticipant(idB);
  check('cloud-respawn(다시 일어나기) → cloud-hp hp 100 · ko false (서버 상태도 100/정상)', Boolean(respawnEvt) && respawnEvt.hp === 100 && respawnEvt.ko === false && pRespawn && pRespawn.hp === 100 && pRespawn.ko === false, JSON.stringify(respawnEvt));
  // KO #2 → 3초 뒤 자동 회복
  await moveTo(a, 5620, 3340);
  await moveTo(b, 5700, 3340);
  const hpSeq2 = [];
  for (const expect of [85, 70, 55, 40, 25, 10, 0]) {
    await sleep(700);
    a.drain(); b.drain();
    a.send({ type: 'cloud-attack', targetId: idB });
    const ev = await a.waitFor((m) => m.type === 'cloud-attack' && m.targetId === idB, 2500);
    hpSeq2.push(ev ? ev.hp : null);
    if (expect === 0) await a.waitFor((m) => m.type === 'cloud-ko', 1200);
  }
  const pKo2 = await infoParticipant(idB);
  const autoRevive = await b.waitFor((m) => m.type === 'cloud-hp' && m.id === idB && m.hp === 100 && m.ko === false, 4500);
  const pRevived = await infoParticipant(idB);
  check('KO 후 3초가 지나면 자동 회복: cloud-hp hp 100 · ko false, 서버 상태도 100', JSON.stringify(hpSeq2) === JSON.stringify([85, 70, 55, 40, 25, 10, 0]) && pKo2 && pKo2.hp === 0 && pKo2.ko === true && Boolean(autoRevive) && autoRevive.revived === true && pRevived && pRevived.hp === 100 && pRevived.ko === false, JSON.stringify({ hpSeq2, pKo2, auto: autoRevive, pRevived }));
  // 무대를 벗어나면 체력 100 회복
  await sleep(700);
  await moveTo(a, 5620, 3340);
  await moveTo(b, 5700, 3340);
  a.drain(); b.drain();
  a.send({ type: 'cloud-attack', targetId: idB });
  await b.waitFor((m) => m.type === 'cloud-attack' && m.hp === 85, 2000);
  b.drain();
  await moveTo(b, 3000, 1900, 250);
  const leaveRevive = await b.waitFor((m) => m.type === 'cloud-hp' && m.id === idB && m.hp === 100, 1500);
  const pLeft = await infoParticipant(idB);
  check('결투장 밖으로 걸어 나가면 체력이 100으로 회복 (cloud-hp revived · reason left_arena)', Boolean(leaveRevive) && leaveRevive.revived === true && leaveRevive.reason === 'left_arena' && pLeft && pLeft.hp === 100, JSON.stringify(leaveRevive));

  // vehicle + accessory via HTTP equip → realtime cloud-equip to peer
  await setCitizen(USERS.A, { coins: 50000 });
  a.drain(); b.drain();
  const buyCar = await call('POST', '/api/cloud/buy', { body: { itemId: 'compact' }, cookie: ckA });
  check('buy compact car (15,000원) with the test coins', buyCar.status === 200 && buyCar.json.cost === 15000 && buyCar.json.citizen.coins === 35000 && buyCar.json.citizen.owned.some((e) => e.id === 'compact'), JSON.stringify(buyCar.json.error || ''));
  const ride = await call('POST', '/api/cloud/equip', { body: { type: 'vehicle', itemId: 'compact' }, cookie: ckA });
  const eqEvent = await b.waitFor((m) => m.type === 'cloud-equip' && m.id === `acct:${USERS.A}`);
  check('POST /api/cloud/equip (vehicle) → peer on the same floor receives cloud-equip with vehicle compact', ride.status === 200 && ride.json.equipped.vehicle === 'compact' && eqEvent && eqEvent.vehicle === 'compact' && Array.isArray(eqEvent.accessories) && eqEvent.accessories.includes('cap'), JSON.stringify(eqEvent));
  const offCar = await call('POST', '/api/cloud/equip', { body: { type: 'vehicle', itemId: null }, cookie: ckA });
  const eqEvent2 = await b.waitFor((m) => m.type === 'cloud-equip' && m.id === `acct:${USERS.A}` && m.vehicle === null);
  check('exiting the vehicle broadcasts vehicle null to peers', offCar.status === 200 && offCar.json.equipped.vehicle === null && Boolean(eqEvent2));

  // floor switching via WS + floor-scoped broadcast
  a.drain(); b.drain();
  a.send({ type: 'cloud-floor', floor: 2 });
  const fOk = await a.waitFor((m) => m.type === 'cloud-floor-ok');
  const leftB = await b.waitFor((m) => m.type === 'cloud-left' && m.id === `acct:${USERS.A}`);
  check('WS cloud-floor to unlocked floor 2 → cloud-floor-ok with floor 2 participants + casino state, peers on floor 1 get cloud-left', fOk && fOk.floor === 2 && fOk.participants.every((p) => p.floor === 2) && fOk.count === 1 && fOk.casino && fOk.casino.floor === 2 && Boolean(leftB), JSON.stringify(fOk && { floor: fOk.floor, count: fOk.count }));
  a.drain(); b.drain();
  b.send({ type: 'cloud-move', x: 3100, y: 1900, floor: 1 });
  const leaked = await a.waitFor((m) => m.type === 'cloud-move', 600);
  check('floor-scoped broadcast: B on floor 1 moving is NOT delivered to A on floor 2', leaked === undefined);
  a.send({ type: 'cloud-move', x: 3000, y: 1650, floor: 2 });
  await sleep(80);
  const leaked2 = await b.waitFor((m) => m.type === 'cloud-move' && m.id === `acct:${USERS.A}`, 500);
  check('A on floor 2 moving is NOT delivered to B on floor 1', leaked2 === undefined);
  b.send({ type: 'cloud-floor', floor: 2 });
  const bLock = await b.waitFor((m) => m.type === 'cloud-error' && m.code === 'floor_locked');
  check('WS cloud-floor: tier 1 citizen trying floor 2 → cloud-error floor_locked', Boolean(bLock));
  a.send({ type: 'cloud-floor', floor: 3 });
  const aLock = await a.waitFor((m) => m.type === 'cloud-error' && m.code === 'floor_locked');
  check('WS cloud-floor: tier 2 citizen trying floor 3 → cloud-error floor_locked', Boolean(aLock));
  b.send({ type: 'cloud-move', x: 100, y: 100, floor: 4 });
  const mMoveLock = await b.waitFor((m) => m.type === 'cloud-error' && m.code === 'floor_locked');
  check('WS cloud-move tagged with a locked floor → cloud-error floor_locked', Boolean(mMoveLock));

  // equip on floor 2 must not reach peers on floor 1
  b.drain(); a.drain();
  const eqFloor2 = await call('POST', '/api/cloud/equip', { body: { type: 'vehicle', itemId: 'compact' }, cookie: ckA });
  const eqLeak = await b.waitFor((m) => m.type === 'cloud-equip', 600);
  check('cloud-equip stays on the same floor (A on floor 2 equipping does not reach B on floor 1)', eqFloor2.status === 200 && eqLeak === undefined);

  a.drain(); b.drain();
  a.send({ type: 'cloud-floor', floor: 1 });
  const backOk = await a.waitFor((m) => m.type === 'cloud-floor-ok' && m.floor === 1);
  const bSeesA = await b.waitFor((m) => m.type === 'cloud-peer-joined' && m.participant.id === `acct:${USERS.A}`);
  check('A moves back down to floor 1 (tier 2 → floor 1 allowed) and B sees the refreshed citizen (vehicle compact)', backOk && bSeesA && bSeesA.participant.vehicle === 'compact' && bSeesA.participant.tier === 2, JSON.stringify(bSeesA && bSeesA.participant));

  const b2 = wsClient('B2', ckB);
  opened.push(b2);
  await b2.open();
  b2.send({ type: 'cloud-join', nickname: '시민B', floor: 2 });
  const joinLock = await b2.waitFor((m) => m.type === 'cloud-error' && m.code === 'floor_locked');
  check('cloud-join requesting a locked floor (tier 1 → floor 2) is rejected with cloud-error floor_locked', Boolean(joinLock));
  b2.close();
  const a3 = wsClient('A3', ckA);
  opened.push(a3);
  await a3.open();
  a3.send({ type: 'cloud-join', nickname: '시민A', floor: 2 });
  const jA3 = await a3.waitFor((m) => m.type === 'cloud-joined');
  check('cloud-join with floor 2 succeeds for tier 2 citizen', jA3 && jA3.floor === 2 && jA3.citizen.tier === 2);
  check('replacement socket for the same account silently takes over its cloud slot', jA3 && jA3.you.id === `acct:${USERS.A}`);
  a3.close();
  await sleep(150);

  a.close(); b.close();
  await sleep(300);

  console.log('\n[서버 재시작 후 영속성]');
  await stopServer(srv);
  srv = await startServer('city-2');
  const health2 = await waitForServer();
  check('restart: /api/health version 4.2.0 + db connected', health2.version === '4.2.0' && health2.db.connected === true);
  const citAfter = await citizenOf(ckA);
  check('restart: citizen keeps tier 2, floor 2 (last floor joined), owned items, equipped accessories/vehicle/home and totalEarned 15,000', citAfter.tier === 2 && citAfter.currentFloor === 2 && citAfter.owned.some((e) => e.id === 'cap') && citAfter.owned.some((e) => e.id === 'compact') && citAfter.owned.some((e) => e.id === 'studio') && citAfter.equipped.vehicle === 'compact' && citAfter.equipped.accessories.includes('cap') && citAfter.equipped.home === 'studio' && citAfter.totalEarned === 15000 && citAfter.workSession === null, JSON.stringify(citAfter));
  const rowAfter = await citizenRow(USERS.A);
  check('restart: cloud_citizens row intact in DB (tier 2, vehicle compact, cap)', rowAfter && rowAfter.tier === 2 && rowAfter.equipped_json.vehicle === 'compact' && rowAfter.equipped_json.accessories.includes('cap'), JSON.stringify(rowAfter && rowAfter.equipped_json));
  const a4 = wsClient('A4', ckA);
  opened.push(a4);
  await a4.open();
  a4.send({ type: 'cloud-join' });
  const jA4 = await a4.waitFor((m) => m.type === 'cloud-joined');
  check('restart: cloud-join restores the saved floor (2), tier, accessories and vehicle', jA4 && jA4.floor === 2 && jA4.citizen.tier === 2 && jA4.you.vehicle === 'compact' && Array.isArray(jA4.you.accessories) && jA4.you.accessories.includes('cap'), JSON.stringify(jA4 && { floor: jA4.floor, tier: jA4.citizen.tier, veh: jA4.you.vehicle, acc: jA4.you.accessories }));
  a4.close();
  await sleep(150);

  for (const w of opened) { try { w.close(); } catch (_) {} }
} catch (err) {
  failed += 1;
  console.error('\nUNEXPECTED ERROR:', err && err.stack || err);
} finally {
  for (const w of opened) { try { w.close(); } catch (_) {} }
  await stopServer(srv);
  try {
    await sql("DELETE FROM rooms WHERE name LIKE 'zz_city%' OR description LIKE '%zz_city%'");
    await sql('DELETE FROM cloud_citizens WHERE account_id = ANY($1::text[])', [ALL_USERS.map((u) => `acct:${u}`)]);
    await sql('DELETE FROM cloud_avatars WHERE username = ANY($1::text[])', [ALL_USERS]);
    await sql('DELETE FROM sessions WHERE username = ANY($1::text[])', [ALL_USERS]);
    await sql('DELETE FROM accounts WHERE username = ANY($1::text[])', [ALL_USERS]);
  } catch (err) { console.error('cleanup failed:', err.message); }
  try { await pool.end(); } catch (_) {}
}
console.log(`\nRESULT: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
