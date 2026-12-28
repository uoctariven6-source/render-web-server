// 수다방 v5.0.1 · 구름 도시 경제/전투 E2E 테스트 (격리 스키마)
//   - 한국 돈(원) · 실제 10초 = 게임 1시간(CLOUD_GAME_HOUR_MS) · 1층 시급 10,000원 × 층 배율(1.0/1.5/2.2/3.0/4.2)
//   - 현실 한국 물가(음식·카페·마트·악세서리·자동차·집)와 승급 기준(100,000/400,000/1,500,000/5,000,000)
//   - 일하는 효율 개선: 시간당 기운 소모 2~5 · 자연 기운 회복(근무 중이 아니면 5초마다 +1, 최대 100)
//   - 앉아서 하는 근무: 일터 의자(work0-chair-xx)에 앉아 1/2/3시간(10/20/30초)
//     · /api/cloud/work/start → 중간 이탈(cancel) 미지급 → 완주(finish) 시 운·버프 정산
//   - 2인 이상 돌림판 도박장: 도박 의자(casino-seat-0..5)에 앉아 베팅 확정 → 비율 확률 →
//     돌림판 돌리기 → 승자가 팟 전체 획득·패자는 잃음 (DB 원자적 정산, 합계 보존)
//   - v4.3.0: 2층 이상 무기 매장(전술 단검·권총·돌격 소총·수류탄·구름 전투기) 구매·장착 + 자유 전투
//     · 1층: 결투장 무대 안에서만 맨손 전투 · 무기 구매/장착/사용은 floor_restricted
//     · 2층 이상: 도시 어디서나 무기/맨손 전투(근접·원거리·범위 폭발·전투기) · KO/회복
//   - WebSocket: 같은 층끼리만 동기화, cloud-pose(앉기·좌석 충돌) · cloud-work · cloud-equip · cloud-floor · cloud-energy
//   - 서버 재시작 후 cloud_citizens(코인·계급·층·기력·소유·장착) 유지
import { spawn } from 'node:child_process';
import fs from 'node:fs';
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
const USERS = { A: 'zz_city_a', B: 'zz_city_b', C: 'zz_city_c', ADMIN: 'zz_city_admin' };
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
  // v4.3.0: 기력 픽스처를 바꿀 때는 자연 회복 기준 시각도 현재로 초기화
  if (fields.energy !== undefined) {
    sets.push(`energy_regen_at = to_timestamp($${i} / 1000.0)`);
    params.push(Date.now());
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
  check('cloud_citizens table created additively with the required columns (incl. v4.3.0 energy_regen_at)', ['account_id', 'coins', 'total_earned', 'tier', 'current_floor', 'energy', 'energy_regen_at', 'owned_items_json', 'equipped_json', 'updated_at'].every((c) => cols.includes(c)), JSON.stringify(cols));

  const catRes = await call('GET', '/api/cloud/catalog');
  const cat = catRes.json && catRes.json.catalog;
  check('v5.0.0 GET /api/cloud/catalog → 6000×3800 world, 8 floors (payMult 1.0/1.5/2.2/3.0/4.2/6.0/6.0/6.0, 6·7층 minTier 2, 8층 minTier 3), thresholds 100,000/400,000/1,500,000/5,000,000', catRes.json.ok && cat.world.width === 6000 && cat.world.height === 3800 && cat.floors.length === 8 && JSON.stringify(cat.floors.map((f) => f.payMult)) === JSON.stringify([1, 1.5, 2.2, 3, 4.2, 6, 6, 6]) && cat.floors[5].minTier === 2 && cat.floors[5].special === true && cat.floors[6].minTier === 2 && cat.floors[6].kind === 'royale' && cat.floors[7].minTier === 3 && cat.floors[7].kind === 'doom' && JSON.stringify(cat.thresholds) === JSON.stringify([100000, 400000, 1500000, 5000000]), JSON.stringify({ th: cat && cat.thresholds, floors: cat && cat.floors }));
  check('catalog carries KRW economy metadata: currency KRW · gameHourMs 10000 · payPerHour 10000 · workHours [1..12] · casino (minPlayers 2, 6 seats, spinMs 4200, presets 1,000/5,000/10,000/50,000)', cat.currency === 'KRW' && cat.gameHourMs === GAME_HOUR_MS && cat.payPerHour === 10000 && cat.workHours.length === 12 && cat.workHours[0] === 1 && cat.workHours[11] === 12 && cat.casino && cat.casino.minPlayers === 2 && cat.casino.maxSeats === 6 && cat.casino.seats.length === 6 && cat.casino.spinMs === 4200 && JSON.stringify(cat.casino.betPresets) === JSON.stringify([1000, 5000, 10000, 50000]), JSON.stringify(cat.casino));
  check('catalog includes energyRegen (5s +1, max 100) and weaponShop (minFloor 2)', cat.energyRegen && cat.energyRegen.intervalMs === 5000 && cat.energyRegen.amount === 1 && cat.energyRegen.max === 100 && cat.weaponShop && cat.weaponShop.minFloor === 2, JSON.stringify({ regen: cat.energyRegen, shop: cat.weaponShop }));
  check('catalog includes 10 jobs (base 10,000/12,000원 · energy 2~5 per hour) and 6 luck tiers', cat.jobs.length === 10 && cat.luck.length === 6 && cat.jobs.every((j) => (j.base === 10000 || j.base === 12000) && [0, 1].includes(j.slot) && j.energy >= 2 && j.energy <= 5) && cat.jobs.find((j) => j.id === 'office').base === 10000 && cat.jobs.find((j) => j.id === 'office').energy === 2 && cat.jobs.find((j) => j.id === 'logistics').base === 12000 && cat.jobs.find((j) => j.id === 'logistics').energy === 3, JSON.stringify(cat.jobs.map((j) => [j.id, j.base, j.energy])));
  check('v4.2.0/4.3.0 catalog carries arena + fight rule (5560,3340 ±190 · hpMax 100 · bare damage 15 · range 140 · cooldown 650 · ko 3000 · freeFromFloor 2 · weaponMinFloor 2)', cat.arena && cat.arena.x === 5560 && cat.arena.y === 3340 && cat.arena.halfW === 190 && cat.arena.halfD === 190 && cat.fight && cat.fight.hpMax === 100 && cat.fight.damage === 15 && cat.fight.range === 140 && cat.fight.cooldownMs === 650 && cat.fight.koMs === 3000 && cat.fight.knockback === 14 && cat.fight.freeFromFloor === 2 && cat.fight.weaponMinFloor === 2, JSON.stringify({ arena: cat.arena, fight: cat.fight && { d: cat.fight.damage, r: cat.fight.range, cd: cat.fight.cooldownMs, free: cat.fight.freeFromFloor, wf: cat.fight.weaponMinFloor } }));
  const wOf = (id) => (cat.fight.weapons || []).find((w) => w.id === id) || {};
  check('v5.0.0 weapons 10종(현실 물가 · 기초 단검 Lv1 공격력 5): 기본 단검 35,000(5/150/550) · 권총 4,500,000(12/520/650) · 기관단총 9,000,000(8/480/220) · 샷건 12,000,000(28/260/900) · 돌격소총 18,000,000(16/650/420) · 저격총 25,000,000(55/1100/1600) · 수류탄 800,000(30/420/1200, aoe 150) · 바주카 45,000,000(70/900/2200, aoe 180) · 탱크 80,000,000(45/800/1400, ride 300, dur 900) · 전투기 65,000,000(30/850/500, ride 620, dur 500)', (cat.fight.weapons || []).length === 10 && wOf('combat_knife').price === 35000 && wOf('combat_knife').damage === 5 && wOf('combat_knife').range === 150 && wOf('combat_knife').cooldownMs === 550 && wOf('pistol').price === 4500000 && wOf('pistol').damage === 12 && wOf('pistol').range === 520 && wOf('pistol').cooldownMs === 650 && wOf('smg').price === 9000000 && wOf('smg').damage === 8 && wOf('smg').cooldownMs === 220 && wOf('shotgun').price === 12000000 && wOf('shotgun').damage === 28 && wOf('shotgun').range === 260 && wOf('rifle').price === 18000000 && wOf('rifle').damage === 16 && wOf('rifle').range === 650 && wOf('rifle').cooldownMs === 420 && wOf('sniper').price === 25000000 && wOf('sniper').damage === 55 && wOf('sniper').range === 1100 && wOf('sniper').cooldownMs === 1600 && wOf('grenade').price === 800000 && wOf('grenade').damage === 30 && wOf('grenade').range === 420 && wOf('grenade').cooldownMs === 1200 && wOf('grenade').aoeRadius === 150 && wOf('bazooka').price === 45000000 && wOf('bazooka').damage === 70 && wOf('bazooka').aoeRadius === 180 && wOf('tank').price === 80000000 && wOf('tank').damage === 45 && wOf('tank').rideSpeed === 300 && wOf('tank').durability === 900 && wOf('cloud_jet').price === 65000000 && wOf('cloud_jet').damage === 30 && wOf('cloud_jet').range === 850 && wOf('cloud_jet').cooldownMs === 500 && wOf('cloud_jet').rideSpeed === 620 && wOf('cloud_jet').durability === 500, JSON.stringify(cat.fight.weapons));
  const priceOf = (id) => (cat.items.find((i) => i.id === id) || {}).price;
  check('현실 한국 물가(식당): 수프 8,000 · 버거 세트 9,500 · 파스타 16,000 · 스테이크 35,000', priceOf('cloud_soup') === 8000 && priceOf('cloud_burger') === 9500 && priceOf('pasta') === 16000 && priceOf('steak') === 35000, JSON.stringify(['cloud_soup', 'cloud_burger', 'pasta', 'steak'].map(priceOf)));
  check('현실 한국 물가(카페·마트): 아메리카노 4,500 · 라떼 5,500 · 케이크 7,000 · 디저트 세트 14,000 · 간식 2,500 · 에너지 드링크 3,000 · 피크닉 15,000 · 클로버 20,000 · 선물 30,000', priceOf('americano') === 4500 && priceOf('latte') === 5500 && priceOf('cake') === 7000 && priceOf('dessert_set') === 14000 && priceOf('snack_box') === 2500 && priceOf('energy_drink') === 3000 && priceOf('picnic_set') === 15000 && priceOf('lucky_clover') === 20000 && priceOf('cloud_gift') === 30000, JSON.stringify(['americano', 'latte', 'cake', 'dessert_set', 'snack_box', 'energy_drink', 'picnic_set', 'lucky_clover', 'cloud_gift'].map(priceOf)));
  check('현실 한국 물가(악세서리): 모자/비니/리본/꽃 15,000~19,000 · 선글라스/헤드폰 35,000/89,000 · 왕관 150,000 · 헤일로 220,000 · 날개 350,000', priceOf('cap') === 15000 && priceOf('beanie') === 19000 && priceOf('ribbon') === 17000 && priceOf('flower') === 15000 && priceOf('sunglasses') === 35000 && priceOf('headphones') === 89000 && priceOf('crown') === 150000 && priceOf('halo') === 220000 && priceOf('wings') === 350000, JSON.stringify(['cap', 'beanie', 'ribbon', 'flower', 'sunglasses', 'headphones', 'crown', 'halo', 'wings'].map(priceOf)));
  check('v5.0.0 현실 한국 물가(자동차·집): 경차 14,500,000 · 세단 32,000,000 · 스포츠카 160,000,000 · 컨버터블 250,000,000 · 원룸 60,000,000 · 연립주택 150,000,000 · 빌라 280,000,000 · 타운하우스 550,000,000 · 펜트하우스 1,200,000,000', priceOf('compact') === 14500000 && priceOf('sedan') === 32000000 && priceOf('sports') === 160000000 && priceOf('cloud_convertible') === 250000000 && priceOf('studio') === 60000000 && priceOf('row_house') === 150000000 && priceOf('villa') === 280000000 && priceOf('townhouse') === 550000000 && priceOf('penthouse') === 1200000000 && ['compact', 'sedan', 'sports', 'cloud_convertible'].every((id) => { const sp = { compact: 440, sedan: 540, sports: 720, cloud_convertible: 920 }[id]; return cat.items.find((i) => i.id === id).speed === sp; }) && JSON.stringify(cat.vehicleSpeeds) === JSON.stringify({ compact: 440, sedan: 540, sports: 720, cloud_convertible: 920 }), JSON.stringify(['compact', 'sedan', 'sports', 'cloud_convertible', 'studio', 'row_house', 'villa', 'townhouse', 'penthouse'].map(priceOf)));

  const guestCit = await call('GET', '/api/cloud/citizen');
  check('guest GET /api/cloud/citizen → guest true, default tier 1 / floor 1 / 0원 / nextTierAt 100,000', guestCit.status === 200 && guestCit.json.guest === true && guestCit.json.citizen.tier === 1 && guestCit.json.citizen.currentFloor === 1 && guestCit.json.citizen.coins === 0 && guestCit.json.citizen.nextTierAt === 100000);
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
  const ckA = reg.A.cookie, ckB = reg.B.cookie, ckC = reg.C.cookie, ckAdmin = reg.ADMIN.cookie;
  // v5.0.1: 관리자 계정(role = 'admin') — 돈 무제한 검증용
  await sql("UPDATE accounts SET role = 'admin' WHERE username = $1", [USERS.ADMIN]);

  console.log('\n[시민 초기 상태 · 앉아서 하는 근무(10초=1시간) · 중간 이탈 · 완주 정산]');
  const cit0 = await citizenOf(ckA);
  check('new citizen starts at tier 1, floor 1, 0원, 100 energy, empty owned/equipped, nextTierAt 100,000', cit0.tier === 1 && cit0.currentFloor === 1 && cit0.coins === 0 && cit0.totalEarned === 0 && cit0.energy === 100 && cit0.owned.length === 0 && cit0.equipped.accessories.length === 0 && cit0.equipped.weapon === null && cit0.nextTierAt === 100000 && cit0.workSession === null, JSON.stringify(cit0));

  const wHours = await call('POST', '/api/cloud/work/start', { body: { job: 'office', seatId: 'work0-chair-00', hours: 13 }, cookie: ckA });
  check('invalid hours (13) → 400 invalid_hours', wHours.status === 400 && wHours.json.code === 'invalid_hours');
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
  check('POST /api/cloud/work/start (office, 1시간, work0-chair-00) → session endsAt - startedAt = 10,000ms, energy -2 (100→98 · 공무원 수준으로 기운 소모 대폭 감소)', wCancelStart.status === 200 && wCancelStart.json.ok && sc1 && sc1.jobId === 'office' && sc1.seatId === 'work0-chair-00' && sc1.hours === 1 && sc1.endsAt - sc1.startedAt === GAME_HOUR_MS && sc1.durationMs === GAME_HOUR_MS && wCancelStart.json.citizen.energy === 98 && wCancelStart.json.citizen.coins === 0, JSON.stringify(sc1));
  const wDup = await call('POST', '/api/cloud/work/start', { body: { job: 'office', seatId: 'work0-chair-01', hours: 1 }, cookie: ckA });
  check('starting another shift while working → 409 work_in_progress', wDup.status === 409 && wDup.json.code === 'work_in_progress' && wDup.json.remainingMs > 0, JSON.stringify(wDup.json));
  const wEarly = await call('POST', '/api/cloud/work/finish', { body: {}, cookie: ckA });
  check('finish before endsAt → 400 work_not_done with remainingMs', wEarly.status === 400 && wEarly.json.code === 'work_not_done' && wEarly.json.remainingMs > 0, JSON.stringify(wEarly.json));
  const wCancel = await call('POST', '/api/cloud/work/cancel', { body: {}, cookie: ckA });
  const afterCancel = await citizenOf(ckA);
  check('cancel (leaving the seat mid-shift) → canceled true, paid 0, coins stay 0 (미지급)', wCancel.status === 200 && wCancel.json.ok && wCancel.json.canceled === true && wCancel.json.paid === 0 && afterCancel.coins === 0 && afterCancel.totalEarned === 0 && afterCancel.workSession === null, JSON.stringify({ cancel: wCancel.json, coins: afterCancel.coins }));
  const wAfterCancel = await call('POST', '/api/cloud/work/finish', { body: {}, cookie: ckA });
  check('finish after cancel → 404 no_work_session (nothing to pay)', wAfterCancel.status === 404 && wAfterCancel.json.code === 'no_work_session');

  // 완주: 1시간(10초) 뒤 finish → 시급 10,000 × 1시간 × 층 1.0 × 운 × 버프
  await setCitizen(USERS.A, { energy: 100, coins: 0, totalEarned: 0 });
  const wStart = await call('POST', '/api/cloud/work/start', { body: { job: 'office', seatId: 'work0-chair-02', hours: 1 }, cookie: ckA });
  const t0 = Date.now();
  check('work start (2nd shift) → 200 OK, energy 100 → 98, coins still 0 until completion', wStart.status === 200 && wStart.json.citizen.energy === 98 && wStart.json.citizen.coins === 0, JSON.stringify(wStart.json.citizen));
  const wStatus = await call('GET', '/api/cloud/work/status', { cookie: ckA });
  check('GET /api/cloud/work/status exposes the running session + server now + gameHourMs 10000', wStatus.status === 200 && wStatus.json.workSession && wStatus.json.workSession.jobId === 'office' && wStatus.json.gameHourMs === GAME_HOUR_MS && typeof wStatus.json.now === 'number');
  const wMid = await call('POST', '/api/cloud/work/finish', { body: {}, cookie: ckA });
  check('finish at ~0.5s is still refused (400 work_not_done)', wMid.status === 400 && wMid.json.code === 'work_not_done');
  await sleep(Math.max(0, 10250 - (Date.now() - t0)));
  const wFin = await call('POST', '/api/cloud/work/finish', { body: {}, cookie: ckA });
  const r1 = wFin.json && wFin.json.result;
  const luckIds = ['mishap', 'normal', 'good', 'great', 'jackpot', 'fever'];
  check('after 10s (game 1 hour) finish → base 10,000원 × 1시간 × 층 1.0 × 운 × 버프, amount = round(10000×luck), bonus = luck.bonus', wFin.status === 200 && wFin.json.ok && r1 && r1.job === 'office' && r1.hours === 1 && r1.base === 10000 && r1.floorMult === 1 && r1.workedMs === GAME_HOUR_MS && luckIds.includes(r1.luck.id) && r1.amount === Math.round(10000 * 1 * r1.luck.mult * r1.buffMult) && r1.bonus === r1.luck.bonus && r1.total === r1.amount + r1.bonus && r1.total >= 6500, JSON.stringify(r1));
  check('payout credited: coins = totalEarned = total (>= 10,000 at normal luck), energy stays 98, session cleared', wFin.json.citizen.coins === r1.total && wFin.json.citizen.totalEarned === r1.total && wFin.json.citizen.energy === 98 && wFin.json.citizen.workSession === null, JSON.stringify({ coins: wFin.json.citizen.coins, total: r1.total, energy: wFin.json.citizen.energy }));
  const rowAfterWork = await citizenRow(USERS.A);
  check('cloud_citizens row persists the payout in Postgres (coins = total_earned = total, energy 98)', rowAfterWork && rowAfterWork.coins === r1.total && rowAfterWork.total_earned === r1.total && rowAfterWork.energy === 98, JSON.stringify(rowAfterWork && { c: rowAfterWork.coins, t: rowAfterWork.total_earned, e: rowAfterWork.energy }));
  const wAfterFin = await call('POST', '/api/cloud/work/finish', { body: {}, cookie: ckA });
  check('second finish → 404 no_work_session (cannot double-claim)', wAfterFin.status === 404 && wAfterFin.json.code === 'no_work_session');

  // 기력 부족
  await setCitizen(USERS.A, { energy: 1 });
  const wTired = await call('POST', '/api/cloud/work/start', { body: { job: 'office', seatId: 'work0-chair-00', hours: 1 }, cookie: ckA });
  check('not enough energy (1 < 2 for office 1h) → 400 insufficient_energy', wTired.status === 400 && wTired.json.code === 'insufficient_energy' && wTired.json.required === 2, JSON.stringify(wTired.json));
  const wTired2 = await call('POST', '/api/cloud/work/start', { body: { job: 'office', seatId: 'work0-chair-00', hours: 2 }, cookie: ckA });
  check('2시간 office needs 4 energy (energy cost scales with hours)', wTired2.status === 400 && wTired2.json.required === 4);
  const wTired3 = await call('POST', '/api/cloud/work/start', { body: { job: 'office', seatId: 'work0-chair-00', hours: 3 }, cookie: ckA });
  check('3시간 office needs 6 energy', wTired3.status === 400 && wTired3.json.required === 6);

  console.log('\n[v4.3.0 자연 기운 회복 — 근무 중이 아니면 5초마다 +1 · 근무 중에는 정지]');
  await setCitizen(USERS.A, { energy: 50 });
  await sql('UPDATE cloud_citizens SET energy_regen_at = to_timestamp($2 / 1000.0) WHERE account_id = $1', [`acct:${USERS.A}`, Date.now()]);
  const regenT0 = Date.now();
  await sleep(5600);
  const regenCit = await citizenOf(ckA);
  const regenRow = await citizenRow(USERS.A);
  check('idle 5.6s → energy 50 → 51 (5초마다 +1, 서버 권위 계산 + DB 저장)', Date.now() - regenT0 >= 5500 && regenCit.energy >= 51 && regenCit.energy <= 53 && regenRow && regenRow.energy >= 51, JSON.stringify({ energy: regenCit.energy, db: regenRow && regenRow.energy }));
  const regenStart = await call('POST', '/api/cloud/work/start', { body: { job: 'office', seatId: 'work0-chair-00', hours: 2 }, cookie: ckA });
  const regenAfterStart = regenStart.json.citizen.energy;
  await sleep(5600);
  const regenWhileWorking = await citizenOf(ckA);
  check('while working (근무 중) natural regen is paused: energy stays at start value after 5.6s', regenStart.status === 200 && regenWhileWorking.energy === regenAfterStart && regenWhileWorking.workSession && regenWhileWorking.workSession.jobId === 'office', JSON.stringify({ start: regenAfterStart, after: regenWhileWorking.energy, work: Boolean(regenWhileWorking.workSession) }));
  await call('POST', '/api/cloud/work/cancel', { body: {}, cookie: ckA });
  await setCitizen(USERS.A, { energy: 60 });
  await sql('UPDATE cloud_citizens SET energy_regen_at = to_timestamp($2 / 1000.0) WHERE account_id = $1', [`acct:${USERS.A}`, Date.now() - 6000]);
  const regenAfterCancel = await citizenOf(ckA);
  check('after leaving work, regen resumes from elapsed time: energy 60 → 61 (6s elapsed)', regenAfterCancel.energy >= 61 && regenAfterCancel.workSession === null, JSON.stringify({ e: regenAfterCancel.energy }));
  await setCitizen(USERS.A, { energy: 100 });

  console.log('\n[상점 · 장착 · 사용 · 휴식 · 버프가 근무 정산에 적용 — 현실 한국 물가]');
  await setCitizen(USERS.A, { coins: 300000, totalEarned: 0, energy: 100, tier: 1, currentFloor: 1 });
  const buyCap = await call('POST', '/api/cloud/buy', { body: { itemId: 'cap' }, cookie: ckA });
  check('buy accessory cap (15,000원) deducts coins (300,000 → 285,000) and adds to owned_items_json', buyCap.status === 200 && buyCap.json.cost === 15000 && buyCap.json.citizen.coins === 285000 && buyCap.json.citizen.owned.some((e) => e.id === 'cap' && e.qty === 1), JSON.stringify(buyCap.json.citizen && buyCap.json.citizen.owned));
  const dbRow1 = await citizenRow(USERS.A);
  check('cloud_citizens row persists coins/owned JSONB in Postgres (285,000 · cap)', dbRow1 && dbRow1.coins === 285000 && Array.isArray(dbRow1.owned_items_json) && dbRow1.owned_items_json.some((e) => e.id === 'cap'), JSON.stringify(dbRow1 && dbRow1.owned_items_json));
  const buyCap2 = await call('POST', '/api/cloud/buy', { body: { itemId: 'cap' }, cookie: ckA });
  check('buying the same unique accessory again → 409 already_owned', buyCap2.status === 409 && buyCap2.json.code === 'already_owned');
  const buyDrinks = await call('POST', '/api/cloud/buy', { body: { itemId: 'energy_drink', qty: 2 }, cookie: ckA });
  check('buy consumables with qty 2 → cost 6,000원 (3,000×2), coins 279,000, qty 2 stacked', buyDrinks.status === 200 && buyDrinks.json.cost === 6000 && buyDrinks.json.citizen.coins === 279000 && buyDrinks.json.citizen.owned.some((e) => e.id === 'energy_drink' && e.qty === 2), JSON.stringify(buyDrinks.json.cost));
  const buyLocked = await call('POST', '/api/cloud/buy', { body: { itemId: 'sports' }, cookie: ckA });
  check('tier-locked item (sports car 2,500,000원, minTier 3) refused for tier 1 → 403 tier_locked', buyLocked.status === 403 && buyLocked.json.code === 'tier_locked' && buyLocked.json.requiredTier === 3);
  const buyUnknown = await call('POST', '/api/cloud/buy', { body: { itemId: 'spaceship' }, cookie: ckA });
  check('unknown item → 404 unknown_item', buyUnknown.status === 404 && buyUnknown.json.code === 'unknown_item');
  await setCitizen(USERS.A, { coins: 50 });
  const buyPoor = await call('POST', '/api/cloud/buy', { body: { itemId: 'crown' }, cookie: ckA });
  check('not enough coins (50원 < crown 150,000원) → 400 insufficient_coins with 원 message', buyPoor.status === 400 && buyPoor.json.code === 'insufficient_coins' && /원/.test(buyPoor.json.error), JSON.stringify(buyPoor.json.error));
  await setCitizen(USERS.A, { coins: 60500000 });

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
  check('v5.0.0 buy home studio (60,000,000원) → coins 500,000', buyHome.status === 200 && buyHome.json.cost === 60000000 && buyHome.json.citizen.coins === 500000 && buyHome.json.citizen.owned.some((e) => e.id === 'studio'));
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
  check('eating 황금 스테이크 (35,000원) grants work buff ×1.4 (3 uses)', buySteak.status === 200 && buySteak.json.cost === 35000 && useSteak.status === 200 && useSteak.json.citizen.equipped.buffs.workMult === 1.4 && useSteak.json.citizen.equipped.buffs.workUses === 3, JSON.stringify(useSteak.json.citizen && useSteak.json.citizen.equipped.buffs));
  const wBuffStart = await call('POST', '/api/cloud/work/start', { body: { job: 'logistics', seatId: 'work1-chair-10', hours: 1 }, cookie: ckA });
  check('start buffed shift at logistics (slot 1 seat work1-chair-10, base 1,200원)', wBuffStart.status === 200 && wBuffStart.json.ok && wBuffStart.json.workSession.jobId === 'logistics', JSON.stringify(wBuffStart.json.error || ''));
  const tb0 = Date.now();
  await sleep(Math.max(0, 10250 - (Date.now() - tb0)));
  const wBuff = await call('POST', '/api/cloud/work/finish', { body: {}, cookie: ckA });
  const rb = wBuff.json && wBuff.json.result;
  check('buffed logistics shift: base 12,000 × 1h × luck × ×1.4 buff, consumes 1 buff use (3 → 2)', wBuff.status === 200 && rb && rb.job === 'logistics' && rb.base === 12000 && rb.buffMult === 1.4 && rb.amount === Math.round(12000 * 1 * 1 * rb.luck.mult * 1.4) && wBuff.json.citizen.equipped.buffs.workUses === 2 && wBuff.json.citizen.equipped.buffs.workMult === 1.4, JSON.stringify(rb));

  console.log('\n[계급 승급 · 5층 출입 규칙 (1 <= 층 <= tier) · 현실 물가 기준]');
  await setCitizen(USERS.A, { totalEarned: 99999, tier: 1, currentFloor: 1, energy: 100 });
  const upTooEarly = await call('POST', '/api/cloud/tier-up', { cookie: ckA });
  check('tier-up below threshold (99,999 < 100,000) → 400 not_enough_earned (required 100,000, 원 message)', upTooEarly.status === 400 && upTooEarly.json.code === 'not_enough_earned' && upTooEarly.json.required === 100000 && /원/.test(upTooEarly.json.error), JSON.stringify(upTooEarly.json.error));
  await setCitizen(USERS.A, { totalEarned: 100000 });
  const up1 = await call('POST', '/api/cloud/tier-up', { cookie: ckA });
  check('tier-up at 100,000 totalEarned → tier 2, floor 2 unlocked, nextTierAt 400,000', up1.status === 200 && up1.json.tier === 2 && up1.json.citizen.tier === 2 && up1.json.citizen.currentFloor === 2 && up1.json.citizen.nextTierAt === 400000, JSON.stringify(up1.json.citizen));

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
  const aBad9 = await call('POST', '/api/cloud/floor', { body: { floor: 9 }, cookie: ckA });
  check('v5.0.0 floor outside 1..8 → 400 invalid_floor (0, 9)', aBad0.status === 400 && aBad9.status === 400 && aBad0.json.code === 'invalid_floor' && aBad9.json.code === 'invalid_floor');
  // v4.4.0: 6층 — tier 1(B)은 예외적으로 진입 불가(floor_restricted), tier 2(A)는 강도로 입장
  const bFloor6 = await call('POST', '/api/cloud/floor', { body: { floor: 6 }, cookie: ckB });
  check('v4.4.0 tier 1 citizen blocked from floor 6 → 403 floor_restricted (2층 이상 필요)', bFloor6.status === 403 && bFloor6.json.code === 'floor_restricted' && bFloor6.json.requiredTier === 2 && bFloor6.json.floor === 6, JSON.stringify(bFloor6.json));
  const aFloor6 = await call('POST', '/api/cloud/floor', { body: { floor: 6 }, cookie: ckA });
  check('v4.4.0 tier 2 citizen enters floor 6 as 강도(robber)', aFloor6.status === 200 && aFloor6.json.floor === 6 && aFloor6.json.role === 'robber' && aFloor6.json.citizen.currentFloor === 6, JSON.stringify({ floor: aFloor6.json.floor, role: aFloor6.json.role }));

  // tier 5 (C): after 5,000,000 totalEarned, climb to 5 and roam all floors 1..5
  await setCitizen(USERS.C, { totalEarned: 5000000, tier: 1, currentFloor: 1 });
  const climbs = [];
  for (let i = 0; i < 4; i += 1) climbs.push(await call('POST', '/api/cloud/tier-up', { cookie: ckC }));
  check('4 tier-ups with 5,000,000 totalEarned reach tier 5 (unlocked floors 2·3·4·5)', climbs.every((r) => r.status === 200) && climbs[3].json.tier === 5, JSON.stringify(climbs.map((r) => r.json.tier)));
  const cUpMax = await call('POST', '/api/cloud/tier-up', { cookie: ckC });
  check('tier-up at tier 5 → 400 max_tier', cUpMax.status === 400 && cUpMax.json.code === 'max_tier');
  const cFloors = {};
  let cFloor6Role = null;
  for (const n of [5, 3, 1, 4, 2, 6, 7, 8, 5, 1]) {
    const r = await call('POST', '/api/cloud/floor', { body: { floor: n }, cookie: ckC });
    cFloors[n] = r.status === 200 && r.json.floor === n;
    if (n === 6) cFloor6Role = r.json.role;
  }
  check('v5.0.0 tier 5 citizen roams every floor 1..8 freely (5→3→1→4→2→6→7→8→5→1) and floor 6 role is noble(귀족)', Object.values(cFloors).every(Boolean) && cFloor6Role === 'noble', JSON.stringify({ cFloors, cFloor6Role }));

  console.log('\n[WebSocket · 같은 층 동기화 · 앉기 · 근무 상태 · 악세서리/차량 · 층 이동]');
  await call('POST', '/api/cloud/floor', { body: { floor: 1 }, cookie: ckA });
  await setCitizen(USERS.A, { coins: 400000, energy: 100, currentFloor: 1 });
  await setCitizen(USERS.B, { coins: 20000, energy: 100, currentFloor: 1 });
  const a = wsClient('A', ckA); const b = wsClient('B', ckB);
  opened.push(a, b);
  await a.open(); await b.open();
  a.send({ type: 'cloud-join', nickname: '시민A' });
  const jA = await a.waitFor((m) => m.type === 'cloud-joined');
  b.send({ type: 'cloud-join', nickname: '시민B' });
  const jB = await b.waitFor((m) => m.type === 'cloud-joined');
  check('cloud-joined carries floor + citizen (tier · unlockedFloors) + casino table state', jA && jA.floor === 1 && jA.citizen.tier === 2 && JSON.stringify(jA.citizen.unlockedFloors) === JSON.stringify([1, 2, 6, 7]) && jB && jB.floor === 1 && jB.citizen.tier === 1 && jA.casino && jA.casino.minPlayers === 2 && Array.isArray(jA.casino.seats) && jA.casino.seats.length === 6 && jB.casino && jB.casino.phase === 'betting', JSON.stringify(jA && { floor: jA.floor, tier: jA.citizen.tier, unlocked: jA.citizen.unlockedFloors, casino: jA.casino && jA.casino.phase }));
  const bSeesOnJoin = Array.isArray(jB.participants) ? jB.participants.find((p) => p.id === `acct:${USERS.A}`) : null;
  check('floor 1 participants for B include A with tier 2, equipped accessory cap, no vehicle and work null', bSeesOnJoin && Array.isArray(bSeesOnJoin.accessories) && bSeesOnJoin.accessories.includes('cap') && bSeesOnJoin.vehicle === null && bSeesOnJoin.tier === 2 && bSeesOnJoin.floor === 1 && bSeesOnJoin.work === null, JSON.stringify(bSeesOnJoin));

  // v4.3.0: WS cloud-energy — 접속 중인 클라이언트로 자연 기운 회복(5초마다 +1) 푸시
  await setCitizen(USERS.A, { energy: 70 });
  await sql('UPDATE cloud_citizens SET energy_regen_at = to_timestamp($2 / 1000.0) WHERE account_id = $1', [`acct:${USERS.A}`, Date.now() - 5200]);
  a.drain();
  const energyEvt = await a.waitFor((m) => m.type === 'cloud-energy' && m.energy >= 71, 6000);
  check('v4.3.0 WS cloud-energy: 5초마다 +1 자연 회복이 접속 중인 클라이언트로 푸시됨 (70 → 71, 서버 DB 반영)', Boolean(energyEvt) && energyEvt.energy === 71 && energyEvt.maxEnergy === 100 && typeof energyEvt.energyRegenAt === 'number', JSON.stringify(energyEvt));
  const energyRow = await citizenRow(USERS.A);
  check('v4.3.0 WS cloud-energy 후 DB energy 71 로 저장', energyRow && energyRow.energy === 71, JSON.stringify(energyRow && { e: energyRow.energy }));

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
  await setCitizen(USERS.A, { coins: 14600000 });
  a.drain(); b.drain();
  const buyCar = await call('POST', '/api/cloud/buy', { body: { itemId: 'compact' }, cookie: ckA });
  check('v5.0.0 buy compact car (14,500,000원) with the test coins → 100,000 left', buyCar.status === 200 && buyCar.json.cost === 14500000 && buyCar.json.citizen.coins === 100000 && buyCar.json.citizen.owned.some((e) => e.id === 'compact'), JSON.stringify(buyCar.json.error || ''));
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

  // ==========================================================================
  // v4.3.0: 2층 이상 무기 매장 · 1층 무효 · 2층 이상 어디서나 자유 전투
  // ==========================================================================
  console.log('\n[v4.3.0 무기 매장 — 1층 무효(floor_restricted) · 2층 이상 구매/장착 · 광장 자유 전투(칼·총·폭탄·전투기) · KO/회복]');
  const idC = `acct:${USERS.C}`;
  const infoP = async (id) => { const r = await call('GET', '/api/cloud/info'); return (r.json.participants || []).find((p) => p.id === id); };
  await setCitizen(USERS.A, { tier: 2, totalEarned: 100000, coins: 300000000, energy: 100, currentFloor: 1 });
  await setCitizen(USERS.B, { tier: 1, totalEarned: 0, coins: 20000, energy: 100, currentFloor: 1 });
  await setCitizen(USERS.C, { tier: 2, totalEarned: 100000, coins: 1000, energy: 100, currentFloor: 1 });
  // 1) 1층: 무기 구매·장착 거부 (floor_restricted) — /api/cloud/shop/buy 별칭 포함
  const buyW1F = await call('POST', '/api/cloud/shop/buy', { body: { itemId: 'combat_knife' }, cookie: ckA });
  check('1층에서 무기 구매(/api/cloud/shop/buy) → 403 floor_restricted ("무기 매장은 2층 이상에서만 이용할 수 있어요")', buyW1F.status === 403 && buyW1F.json.code === 'floor_restricted' && buyW1F.json.requiredFloor === 2 && /2층 이상/.test(buyW1F.json.error), JSON.stringify(buyW1F.json));
  const buyW1Fb = await call('POST', '/api/cloud/buy', { body: { itemId: 'pistol' }, cookie: ckB });
  check('1층 시민 B도 무기 구매 거부 → 403 floor_restricted', buyW1Fb.status === 403 && buyW1Fb.json.code === 'floor_restricted');
  const eqW1F = await call('POST', '/api/cloud/equip', { body: { type: 'weapon', itemId: 'combat_knife' }, cookie: ckA });
  check('1층에서 무기 장착 → 403 floor_restricted', eqW1F.status === 403 && eqW1F.json.code === 'floor_restricted');
  // 1층 WS: 무기 공격 거부 + 결투장 밖 맨손 공격 거부
  const a5 = wsClient('A5', ckA); const b5 = wsClient('B5', ckB);
  opened.push(a5, b5);
  await a5.open(); await b5.open();
  a5.send({ type: 'cloud-join', nickname: '시민A', floor: 1 });
  const jA5 = await a5.waitFor((m) => m.type === 'cloud-joined');
  b5.send({ type: 'cloud-join', nickname: '시민B', floor: 1 });
  const jB5 = await b5.waitFor((m) => m.type === 'cloud-joined');
  await sleep(100);
  a5.drain(); b5.drain();
  a5.send({ type: 'cloud-attack', targetId: idB, weaponId: 'combat_knife' });
  const w1Err = await a5.waitFor((m) => m.type === 'cloud-error', 1500);
  check('1층 cloud-attack 에 weaponId 를 보내면 → cloud-error floor_restricted (무기 사용 불가)', jA5 && jB5 && Boolean(w1Err) && w1Err.code === 'floor_restricted' && /무기/.test(w1Err.message || ''), JSON.stringify(w1Err));
  a5.send({ type: 'cloud-attack', targetId: idB });
  const bare1Err = await a5.waitFor((m) => m.type === 'cloud-error', 1500);
  check('1층 결투장 밖 맨손 공격 → cloud-error outside_arena (기존 규칙 유지)', Boolean(bare1Err) && bare1Err.code === 'outside_arena', JSON.stringify(bare1Err));

  // 2) 2층 이상으로 이동 → v5.0.0 무기 10종 구매 (현실 한국 물가)
  await setCitizen(USERS.A, { tier: 2, currentFloor: 2 });
  await setCitizen(USERS.B, { tier: 2, totalEarned: 100000, currentFloor: 2 });
  await setCitizen(USERS.C, { tier: 2, currentFloor: 2 });
  a5.drain(); b5.drain();
  a5.send({ type: 'cloud-floor', floor: 2 });
  b5.send({ type: 'cloud-floor', floor: 2 });
  const f2A = await a5.waitFor((m) => m.type === 'cloud-floor-ok' && m.floor === 2, 3000);
  const f2B = await b5.waitFor((m) => m.type === 'cloud-floor-ok' && m.floor === 2, 3000);
  check('A(계급 2)·B(계급 2)가 2층으로 이동 (cloud-floor-ok floor 2)', Boolean(f2A) && Boolean(f2B));
  const c5 = wsClient('C5', ckC);
  opened.push(c5);
  await c5.open();
  c5.send({ type: 'cloud-join', nickname: '시민C', floor: 2 });
  const jC5 = await c5.waitFor((m) => m.type === 'cloud-joined');
  check('C(계급 2)가 2층에 입장', jC5 && jC5.floor === 2 && jC5.citizen.tier === 2);
  await sleep(100);
  const W5_COSTS = { combat_knife: 35000, pistol: 4500000, smg: 9000000, shotgun: 12000000, rifle: 18000000, sniper: 25000000, grenade: 800000, bazooka: 45000000, tank: 80000000, cloud_jet: 65000000 };
  const buyRes = {};
  for (const id of Object.keys(W5_COSTS)) buyRes[id] = await call('POST', '/api/cloud/shop/buy', { body: { itemId: id }, cookie: ckA });
  const w5Total = Object.values(W5_COSTS).reduce((s, v) => s + v, 0);
  check('2층 무기 매장 구매 10종(현실 물가): 기본 단검 35,000 · 권총 4,500,000 · 기관단총 9,000,000 · 샷건 12,000,000 · 돌격소총 18,000,000 · 저격총 25,000,000 · 수류탄 800,000 · 바주카 45,000,000 · 탱크 80,000,000 · 전투기 65,000,000 (총 259,335,000원 잔액 40,665,000원)', Object.keys(W5_COSTS).every((id) => buyRes[id].status === 200 && buyRes[id].json.cost === W5_COSTS[id]) && buyRes.cloud_jet.json.citizen.coins === 300000000 - w5Total && Object.keys(W5_COSTS).every((id) => buyRes.cloud_jet.json.citizen.owned.some((e) => e.id === id && e.qty === 1)), JSON.stringify({ coins: buyRes.cloud_jet.json && buyRes.cloud_jet.json.citizen && buyRes.cloud_jet.json.citizen.coins }));
  const eqKnife = await call('POST', '/api/cloud/equip', { body: { type: 'weapon', itemId: 'combat_knife' }, cookie: ckA });
  const eqKnifeEvt = await b5.waitFor((m) => m.type === 'cloud-equip' && m.id === idA && m.weapon === 'combat_knife', 2500);
  const pA1 = await infoP(idA);
  check('2층에서 전술 단검 장착 → equipped.weapon combat_knife · 같은 층 B에게 cloud-equip weapon broadcast · /api/cloud/info weapon 반영', eqKnife.status === 200 && eqKnife.json.equipped.weapon === 'combat_knife' && Boolean(eqKnifeEvt) && pA1 && pA1.weapon === 'combat_knife', JSON.stringify({ eq: eqKnife.json.equipped && eqKnife.json.equipped.weapon, evt: eqKnifeEvt && eqKnifeEvt.weapon }));

  const moveTo2 = async (ws, x, y, wait = 130) => { ws.send({ type: 'cloud-move', x, y, floor: 2 }); await sleep(wait); };
  // 3) 2층 광장(결투장 밖) 자유 전투 — 전술 단검(근접)
  await moveTo2(a5, 3000, 1900);
  await moveTo2(b5, 3100, 1900);
  await moveTo2(c5, 3300, 1900);
  a5.drain(); b5.drain(); c5.drain();
  a5.send({ type: 'cloud-attack', targetId: idB, weaponId: 'combat_knife' });
  const knifeHit = await a5.waitFor((m) => m.type === 'cloud-attack', 2000);
  const knifeHitB = await b5.waitFor((m) => m.type === 'cloud-attack', 2000);
  check('2층 광장(결투장 밖)에서 기본 단검 공격: weapon combat_knife · melee · damage 5 (Lv.1) · hp 100→95 · knockback +14 · cooldown 550', Boolean(knifeHit && knifeHitB) && knifeHit.weapon === 'combat_knife' && knifeHit.weaponKind === 'melee' && knifeHit.damage === 5 && knifeHit.hp === 95 && knifeHit.hpBefore === 100 && knifeHit.ko === false && Math.abs(knifeHit.x - 3114) < 0.6 && Math.abs(knifeHit.y - 1900) < 0.6 && knifeHit.cooldownMs === 550 && knifeHit.attackerId === idA && knifeHit.targetId === idB && Array.isArray(knifeHit.hits) && knifeHit.hits.length === 1, JSON.stringify(knifeHit));
  a5.drain();
  a5.send({ type: 'cloud-attack', targetId: idB, weaponId: 'combat_knife' });
  const coolKnife = await a5.waitFor((m) => m.type === 'cloud-error', 800);
  check('전술 단검 쿨타임(550ms) 안에 연속 공격 → cloud-error attack_cooldown', Boolean(coolKnife) && coolKnife.code === 'attack_cooldown', JSON.stringify(coolKnife));
  await sleep(560);
  await moveTo2(b5, 3300, 1900);
  a5.drain();
  a5.send({ type: 'cloud-attack', targetId: idB, weaponId: 'combat_knife' });
  const knifeRange = await a5.waitFor((m) => m.type === 'cloud-error', 1200);
  check('기본 단검 사거리(150) 밖 300 거리 → cloud-error out_of_range (300 / 150)', Boolean(knifeRange) && knifeRange.code === 'out_of_range' && knifeRange.message && knifeRange.message.includes('300 / 150'), JSON.stringify(knifeRange));

  // 4) 권총(원거리) — 사거리 520 · 데미지 30 · 쿨타임 700
  await call('POST', '/api/cloud/equip', { body: { type: 'weapon', itemId: 'pistol' }, cookie: ckA });
  const eqPistolEvt = await b5.waitFor((m) => m.type === 'cloud-equip' && m.id === idA && m.weapon === 'pistol', 2500);
  await moveTo2(b5, 3400, 1900);
  await sleep(700);
  a5.drain(); b5.drain();
  a5.send({ type: 'cloud-attack', targetId: idB, weaponId: 'pistol' });
  const pistolHit = await a5.waitFor((m) => m.type === 'cloud-attack', 2000);
  check('권총(2층 자유 전투) 400 거리(≤520): weapon pistol · ranged · damage 12 · hp 95→83 · cooldown 650', Boolean(pistolHit) && Boolean(eqPistolEvt) && pistolHit.weapon === 'pistol' && pistolHit.weaponKind === 'ranged' && pistolHit.damage === 12 && pistolHit.hp === 83 && pistolHit.hpBefore === 95 && pistolHit.ko === false && pistolHit.cooldownMs === 650 && pistolHit.dist === 400, JSON.stringify(pistolHit));
  a5.drain();
  a5.send({ type: 'cloud-attack', targetId: idB, weaponId: 'pistol' });
  const coolPistol = await a5.waitFor((m) => m.type === 'cloud-error', 800);
  check('권총 쿨타임(650ms) 안에 연속 공격 → cloud-error attack_cooldown', Boolean(coolPistol) && coolPistol.code === 'attack_cooldown');

  // 5) 돌격 소총(원거리) — 사거리 650 · 데미지 38 · 쿨타임 600
  await call('POST', '/api/cloud/equip', { body: { type: 'weapon', itemId: 'rifle' }, cookie: ckA });
  await b5.waitFor((m) => m.type === 'cloud-equip' && m.id === idA && m.weapon === 'rifle', 2500);
  await moveTo2(b5, 3640, 1900);
  await sleep(760);
  a5.drain(); b5.drain();
  a5.send({ type: 'cloud-attack', targetId: idB, weaponId: 'rifle' });
  const rifleHit = await a5.waitFor((m) => m.type === 'cloud-attack', 2000);
  check('돌격 소총 640 거리(≤650): weapon rifle · ranged · damage 16 · hp 83→67 · cooldown 420', Boolean(rifleHit) && rifleHit.weapon === 'rifle' && rifleHit.weaponKind === 'ranged' && rifleHit.damage === 16 && rifleHit.hp === 67 && rifleHit.hpBefore === 83 && rifleHit.cooldownMs === 420 && rifleHit.dist === 640, JSON.stringify(rifleHit));

  // 6) 수류탄(폭발) — 사거리 420 · 범위 150 · 데미지 30 · 쿨타임 1200
  await call('POST', '/api/cloud/equip', { body: { type: 'weapon', itemId: 'grenade' }, cookie: ckA });
  await b5.waitFor((m) => m.type === 'cloud-equip' && m.id === idA && m.weapon === 'grenade', 2500);
  await moveTo2(b5, 3300, 1900);
  await moveTo2(c5, 3350, 1930);
  await sleep(1250);
  a5.drain(); b5.drain(); c5.drain();
  a5.send({ type: 'cloud-attack', targetId: idB, weaponId: 'grenade' });
  const aoeHit = await a5.waitFor((m) => m.type === 'cloud-attack', 2000);
  const cAoeHit = await c5.waitFor((m) => m.type === 'cloud-attack', 2000);
  const aoeB = aoeHit && Array.isArray(aoeHit.hits) ? aoeHit.hits.find((h) => h.id === idB) : null;
  const aoeC = aoeHit && Array.isArray(aoeHit.hits) ? aoeHit.hits.find((h) => h.id === idC) : null;
  check('수류탄 폭발(범위 150): aoe true · aoeRadius 150 · weaponKind aoe · damage 30 — 범위 안 B(hp 67→37)와 C(hp 100→70) 둘 다 피격', Boolean(aoeHit && cAoeHit) && aoeHit.weapon === 'grenade' && aoeHit.weaponKind === 'aoe' && aoeHit.aoe === true && aoeHit.aoeRadius === 150 && aoeHit.damage === 30 && aoeHit.hits.length === 2 && aoeB && aoeB.hp === 37 && aoeB.ko === false && aoeC && aoeC.hp === 70 && aoeC.ko === false && aoeHit.cooldownMs === 1200, JSON.stringify(aoeHit && { hits: aoeHit.hits, aoe: aoeHit.aoe, r: aoeHit.aoeRadius }));
  // 두 번째 수류탄: B hp 37→7 · C 70→40 (생존)
  await sleep(1250);
  await moveTo2(b5, 3300, 1900);
  await moveTo2(c5, 3350, 1930);
  a5.drain(); b5.drain(); c5.drain();
  a5.send({ type: 'cloud-attack', targetId: idB, weaponId: 'grenade' });
  const aoeHit2 = await a5.waitFor((m) => m.type === 'cloud-attack', 2000);
  const aoeB2 = aoeHit2 && Array.isArray(aoeHit2.hits) ? aoeHit2.hits.find((h) => h.id === idB) : null;
  const aoeC2 = aoeHit2 && Array.isArray(aoeHit2.hits) ? aoeHit2.hits.find((h) => h.id === idC) : null;
  check('수류탄 2번째: B hp 37→7 · C hp 70→40 (아직 KO 아님)', Boolean(aoeHit2) && aoeB2 && aoeB2.hp === 7 && aoeB2.ko === false && aoeC2 && aoeC2.hp === 40 && aoeC2.ko === false, JSON.stringify({ b: aoeB2, c: aoeC2 }));
  // 세 번째 수류탄: B hp 7→0 KO · C 40→10
  await sleep(1250);
  await moveTo2(b5, 3300, 1900);
  await moveTo2(c5, 3350, 1930);
  a5.drain(); b5.drain(); c5.drain();
  a5.send({ type: 'cloud-attack', targetId: idB, weaponId: 'grenade' });
  const aoeHit3 = await a5.waitFor((m) => m.type === 'cloud-attack', 2000);
  const aoeB3 = aoeHit3 && Array.isArray(aoeHit3.hits) ? aoeHit3.hits.find((h) => h.id === idB) : null;
  const aoeC3 = aoeHit3 && Array.isArray(aoeHit3.hits) ? aoeHit3.hits.find((h) => h.id === idC) : null;
  check('수류탄 3번째: B hp 7→0 KO · C hp 40→10 — 범위 폭발로 B 쓰러짐', Boolean(aoeHit3) && aoeB3 && aoeB3.hp === 0 && aoeB3.ko === true && aoeC3 && aoeC3.hp === 10 && aoeC3.ko === false, JSON.stringify({ b: aoeB3, c: aoeC3 }));
  const ko2 = await a5.waitFor((m) => m.type === 'cloud-ko' && m.targetId === idB, 1500);
  check('수류탄으로 B HP 0 → cloud-ko 선언 "시민A님이 시민B님을 쓰러뜨렸어요!" (hp 0 · ko true)', Boolean(ko2) && ko2.text === '시민A님이 시민B님을 쓰러뜨렸어요!' && ko2.attackerId === idA && ko2.targetId === idB && ko2.koMs === 3000, JSON.stringify(ko2));
  // v5.0.0: 사람을 쓰러뜨리면 상대 보유 현금의 5% 획득 (PvP 5% 약탈)
  const lootEvt = await a5.waitFor((m) => m.type === 'cloud-pvp-loot' && m.attackerId === idA && m.victimId === idB, 2500);
  const bAfterLoot = await citizenOf(ckB);
  const aAfterLoot = await citizenOf(ckA);
  check('PvP 5% 약탈: cloud-pvp-loot(percent 5 · amount 1,000원) — B 현금 20,000→19,000 · A 현금 +1,000', Boolean(lootEvt) && lootEvt.percent === 5 && lootEvt.amount === 1000 && bAfterLoot.coins === 19000 && aAfterLoot.coins >= (300000000 - w5Total) + 1000 && aAfterLoot.coins < (300000000 - w5Total) + 5000, JSON.stringify({ evt: lootEvt && { a: lootEvt.amount, p: lootEvt.percent }, b: bAfterLoot.coins, a: aAfterLoot.coins }));
  const pBko = await infoP(idB);
  check('쓰러진 B 서버 상태 hp 0 · ko true (2층 어디서나 KO 유지)', pBko && pBko.hp === 0 && pBko.ko === true && pBko.koMs > 0, JSON.stringify(pBko));
  await sleep(1250);
  a5.drain();
  a5.send({ type: 'cloud-attack', targetId: idB, weaponId: 'grenade' });
  const koTargetErr = await a5.waitFor((m) => m.type === 'cloud-error' || m.type === 'cloud-attack', 1200);
  check('쓰러진 상대를 또 공격하면 → cloud-error target_knocked_out', Boolean(koTargetErr) && koTargetErr.type === 'cloud-error' && koTargetErr.code === 'target_knocked_out', JSON.stringify(koTargetErr));
  const autoRev2 = await b5.waitFor((m) => m.type === 'cloud-hp' && m.id === idB && m.hp === 100 && m.ko === false, 4500);
  const pBrev = await infoP(idB);
  check('2층 KO 후 3초 지나면 자동 회복: cloud-hp hp 100 · ko false', Boolean(autoRev2) && autoRev2.revived === true && pBrev && pBrev.hp === 100 && pBrev.ko === false, JSON.stringify(autoRev2));

  // 7) 구름 전투기 — 사거리 850 · 데미지 30 · 쿨타임 500
  await call('POST', '/api/cloud/equip', { body: { type: 'weapon', itemId: 'cloud_jet' }, cookie: ckA });
  await b5.waitFor((m) => m.type === 'cloud-equip' && m.id === idA && m.weapon === 'cloud_jet', 2500);
  await moveTo2(a5, 3000, 1900);
  await moveTo2(b5, 3800, 1900);
  await sleep(1000);
  a5.drain(); b5.drain();
  a5.send({ type: 'cloud-attack', targetId: idB, weaponId: 'cloud_jet' });
  const jetHit = await a5.waitFor((m) => m.type === 'cloud-attack', 2000);
  const pAjet = await infoP(idA);
  check('구름 전투기 800 거리(≤850): weapon cloud_jet · weaponKind jet · damage 30 · hp 100→70 · cooldown 500 · 참가자 weapon cloud_jet', Boolean(jetHit) && jetHit.weapon === 'cloud_jet' && jetHit.weaponKind === 'jet' && jetHit.damage === 30 && jetHit.hp === 70 && jetHit.hpBefore === 100 && jetHit.cooldownMs === 500 && jetHit.dist === 800 && pAjet && pAjet.weapon === 'cloud_jet', JSON.stringify(jetHit));

  // 8) 앉아 있는 상대·자신은 공격 제외 (도박장 착석 등)
  await moveTo2(a5, 3460, 3340);
  b5.send({ type: 'cloud-pose', sitting: { seatId: 'casino-seat-0', x: 3460, y: 3426, yaw: 0 } });
  await sleep(150);
  await sleep(1000);
  a5.drain();
  a5.send({ type: 'cloud-attack', targetId: idB, weaponId: 'cloud_jet' });
  const sitTargetErr = await a5.waitFor((m) => m.type === 'cloud-error', 1500);
  check('자리에 앉아 있는 상대(도박장 착석 중)는 공격 불가 → cloud-error target_restricted', Boolean(sitTargetErr) && sitTargetErr.code === 'target_restricted', JSON.stringify(sitTargetErr));
  b5.send({ type: 'cloud-pose', sitting: null });
  a5.send({ type: 'cloud-pose', sitting: { seatId: 'casino-seat-1', x: 3460, y: 3426, yaw: 0 } });
  await sleep(150);
  await moveTo2(b5, 3460, 3370);
  a5.drain();
  a5.send({ type: 'cloud-attack', targetId: idB, weaponId: 'cloud_jet' });
  const selfSitErr = await a5.waitFor((m) => m.type === 'cloud-error', 1500);
  check('자신이 앉아 있을 때는 공격 불가 → cloud-error sitting', Boolean(selfSitErr) && selfSitErr.code === 'sitting', JSON.stringify(selfSitErr));
  a5.send({ type: 'cloud-pose', sitting: null });
  await sleep(120);
  a5.close(); b5.close(); c5.close();
  await sleep(250);

  // ==========================================================================
  // v4.4.0: 6층 천상 궁전 · 초고가 물가/스킨 · 귀족 금고/경찰 · 코인 · 집 초대 · 기운 자동 회복
  // ==========================================================================
  console.log('\n[v4.4.0 6층 천상 궁전 — 초고가 물가/스킨 · 귀족 금고/경찰 · 강도 약탈 · 코인 거래]');
  const priceOfItem = (id) => (cat.items.find((i) => i.id === id) || {}).price;
  const itemOf = (id) => cat.items.find((i) => i.id === id) || {};
  check('6층 초고가 음식/음료: 트러플 캐비어 1,000,000 · 황금 스테이크 2,500,000 · 다이아 샴페인 1,500,000 · 천상 디저트 3,000,000 (모두 minFloor 6 · sky_dining)',
    priceOfItem('truffle_caviar') === 1000000 && priceOfItem('sky_golden_steak') === 2500000 && priceOfItem('diamond_champagne') === 1500000 && priceOfItem('celestial_dessert') === 3000000 &&
    ['truffle_caviar', 'sky_golden_steak', 'diamond_champagne', 'celestial_dessert'].every((id) => itemOf(id).minFloor === 6 && itemOf(id).shop === 'sky_dining'));
  check('6층 집(억 단위): 스카이 펜트하우스 100,000,000 · 로열 팰리스 300,000,000 · 황금 궁전 1,000,000,000 (minFloor 6 · sky_housing)',
    priceOfItem('sky_penthouse') === 100000000 && priceOfItem('royal_palace') === 300000000 && priceOfItem('golden_palace') === 1000000000 && ['sky_penthouse', 'royal_palace', 'golden_palace'].every((id) => itemOf(id).minFloor === 6 && itemOf(id).shop === 'sky_housing' && itemOf(id).kind === 'home'));
  check('6층 화려한 스킨: 황금 기사 갑옷 50,000,000 · 다이아몬드 프리즘 슈트 150,000,000 · 은하수 황제 로브 500,000,000 (kind skin · minFloor 6 · sky_boutique)',
    priceOfItem('skin_golden_knight') === 50000000 && priceOfItem('skin_diamond_prism') === 150000000 && priceOfItem('skin_galaxy_emperor') === 500000000 && ['skin_golden_knight', 'skin_diamond_prism', 'skin_galaxy_emperor'].every((id) => itemOf(id).kind === 'skin' && itemOf(id).minFloor === 6 && itemOf(id).shop === 'sky_boutique'));
  check('catalog carries 6층 vault config (robbery 20% · firstPolice 20% · extra 10,000,000 · levelUp 1,000,000 · maxLevel 10 · 8 slots) + 4 coin markets',
    cat.vault && cat.vault.robberyPercent === 20 && cat.vault.firstPolicePercent === 20 && cat.vault.extraPoliceCost === 10000000 && cat.vault.levelUpCost === 1000000 && cat.vault.maxPoliceLevel === 10 && cat.vault.slotCount === 8 && cat.coin && Array.isArray(cat.coin.markets) && cat.coin.markets.length === 4 && cat.coin.markets.map((m) => m.symbol).join(',') === 'CLD,MNT,AUR,SKY' && cat.sixFloor && cat.sixFloor.minTier === 2 && cat.vehicleSpeeds && cat.vehicleSpeeds.compact === 440 && cat.vehicleSpeeds.sedan === 540 && cat.vehicleSpeeds.sports === 720 && cat.vehicleSpeeds.cloud_convertible === 920, JSON.stringify({ vault: cat.vault && { r: cat.vault.robberyPercent, e: cat.vault.extraPoliceCost, l: cat.vault.levelUpCost }, coin: cat.coin && cat.coin.markets && cat.coin.markets.map((m) => m.symbol) }));
  const buy6FBlocked = await call('POST', '/api/cloud/buy', { body: { itemId: 'truffle_caviar' }, cookie: ckA });
  check('2층에서 6층 상품 구매 → 403 floor_restricted', buy6FBlocked.status === 403 && buy6FBlocked.json.code === 'floor_restricted' && /6층/.test(buy6FBlocked.json.error || ''), JSON.stringify(buy6FBlocked.json));
  await setCitizen(USERS.C, { tier: 5, totalEarned: 5000000, coins: 500000000, energy: 100, currentFloor: 6 });
  const c6Floor = await call('POST', '/api/cloud/floor', { body: { floor: 6 }, cookie: ckC });
  check('C(tier 5) 6층 입장 → role noble(귀족)', c6Floor.status === 200 && c6Floor.json.floor === 6 && c6Floor.json.role === 'noble', JSON.stringify(c6Floor.json.role));
  const buyCaviar = await call('POST', '/api/cloud/buy', { body: { itemId: 'truffle_caviar' }, cookie: ckC });
  check('6층 귀족이 트러플 캐비어 1,000,000원 구매 성공 (500,000,000 → 499,000,000)', buyCaviar.status === 200 && buyCaviar.json.cost === 1000000 && buyCaviar.json.citizen.coins === 499000000);
  const buyPenthouse = await call('POST', '/api/cloud/buy', { body: { itemId: 'sky_penthouse' }, cookie: ckC });
  check('6층 저택 스카이 펜트하우스 100,000,000원 구매 성공', buyPenthouse.status === 200 && buyPenthouse.json.cost === 100000000);
  const eqPenthouse = await call('POST', '/api/cloud/equip', { body: { type: 'home', itemId: 'sky_penthouse' }, cookie: ckC });
  check('6층 저택을 내 집으로 장착 → equipped.home sky_penthouse', eqPenthouse.status === 200 && eqPenthouse.json.equipped.home === 'sky_penthouse');
  const buySkin = await call('POST', '/api/cloud/buy', { body: { itemId: 'skin_golden_knight' }, cookie: ckC });
  const eqSkin = await call('POST', '/api/cloud/equip', { body: { type: 'skin', itemId: 'skin_golden_knight' }, cookie: ckC });
  check('황금 기사 갑옷 스킨 50,000,000원 구매 + 장착 → equipped.skin skin_golden_knight', buySkin.status === 200 && buySkin.json.cost === 50000000 && eqSkin.status === 200 && eqSkin.json.equipped.skin === 'skin_golden_knight', JSON.stringify({ buy: buySkin.status, eq: eqSkin.json && eqSkin.json.equipped }));

  const wa = wsClient('A6', ckA); const wb = wsClient('B6', ckB); const wc = wsClient('C6', ckC);
  opened.push(wa, wb, wc);
  await wa.open(); await wb.open(); await wc.open();
  wa.send({ type: 'cloud-join', nickname: '강도A', floor: 6 });
  const jA6 = await wa.waitFor((m) => m.type === 'cloud-joined');
  check('tier 2 A 6층 join → role robber(강도) · vaults 목록 포함', jA6 && jA6.floor === 6 && jA6.role === 'robber' && Array.isArray(jA6.vaults), JSON.stringify({ floor: jA6 && jA6.floor, role: jA6 && jA6.role }));
  wc.send({ type: 'cloud-join', nickname: '귀족C', floor: 6 });
  const jC6 = await wc.waitFor((m) => m.type === 'cloud-joined');
  check('tier 5 C 6층 join → role noble(귀족) · vaults 목록 포함', jC6 && jC6.floor === 6 && jC6.role === 'noble' && Array.isArray(jC6.vaults), JSON.stringify({ role: jC6 && jC6.role }));
  // 경찰: 첫 고용 20% → 추가 1,000만 → 레벨업 100만(최대 10) · HP/공격 증가
  await setCitizen(USERS.C, { coins: 50000000, currentFloor: 6 });
  const v0 = await call('GET', '/api/cloud/vaults', { cookie: ckC });
  const myVault0 = v0.json.myVault;
  check('GET /api/cloud/vaults → 내 금고(슬롯 · 경찰 0명 · hireCost = 보유 현금 20% = 10,000,000)', v0.status === 200 && myVault0 && myVault0.policeCount === 0 && myVault0.hireCost === 10000000 && myVault0.ownerCoins === 50000000, JSON.stringify(myVault0 && { hire: myVault0.hireCost, pc: myVault0.policeCount }));
  const hire1 = await call('POST', '/api/cloud/vault/police', { body: { action: 'hire' }, cookie: ckC });
  const p1 = hire1.json.vault && hire1.json.vault.police[0];
  check('귀족 첫 경찰 고용: 보유 현금 20%(10,000,000) 차감 → 40,000,000 · 경찰 Lv.1 HP 120/120 공격력 12', hire1.status === 200 && hire1.json.cost === 10000000 && hire1.json.citizen.coins === 40000000 && p1 && p1.level === 1 && p1.hp === 120 && p1.maxHp === 120 && p1.attack === 12, JSON.stringify({ cost: hire1.json.cost, p1 }));
  const hireAgain = await call('POST', '/api/cloud/vault/police', { body: { action: 'hire' }, cookie: ckC });
  check('이미 경찰이 있으면 hire → 409 already_hired', hireAgain.status === 409 && hireAgain.json.code === 'already_hired');
  const add1 = await call('POST', '/api/cloud/vault/police', { body: { action: 'add' }, cookie: ckC });
  check('경찰 추가: 1명당 10,000,000원 차감 → 30,000,000 · 경찰 2명', add1.status === 200 && add1.json.cost === 10000000 && add1.json.citizen.coins === 30000000 && add1.json.vault.policeCount === 2);
  const lv1 = await call('POST', '/api/cloud/vault/police', { body: { action: 'levelup', index: 0 }, cookie: ckC });
  const lp = lv1.json.vault && lv1.json.vault.police[0];
  check('경찰 레벨업: 1레벨당 1,000,000원 차감 → 29,000,000 · Lv.2 HP 180/180 공격력 17', lv1.status === 200 && lv1.json.cost === 1000000 && lv1.json.citizen.coins === 29000000 && lp && lp.level === 2 && lp.hp === 180 && lp.maxHp === 180 && lp.attack === 17, JSON.stringify(lp));
  let lvMax = lv1; let maxLevel = 2;
  for (let i = 0; i < 9; i += 1) { const r = await call('POST', '/api/cloud/vault/police', { body: { action: 'levelup', index: 0 }, cookie: ckC }); if (r.status === 200) { lvMax = r; maxLevel = r.json.vault.police[0].level; } }
  const p10 = lvMax.json.vault.police[0];
  check('경찰 총 10레벨까지: Lv.10 HP 660/660 공격력 57', maxLevel === 10 && p10.level === 10 && p10.maxHp === 660 && p10.attack === 57, JSON.stringify(p10));
  const lv11 = await call('POST', '/api/cloud/vault/police', { body: { action: 'levelup', index: 0 }, cookie: ckC });
  check('10레벨 초과 레벨업 → 400 max_level', lv11.status === 400 && lv11.json.code === 'max_level');
  const cVaultSlot = (myVault0 && myVault0.slot) || 0;
  const slotPos = [{ x: 345, y: 1285 }, { x: 605, y: 1285 }, { x: 865, y: 1285 }, { x: 1125, y: 1285 }, { x: 345, y: 1545 }, { x: 605, y: 1545 }, { x: 865, y: 1545 }, { x: 1125, y: 1545 }][cVaultSlot];
  wa.send({ type: 'cloud-move', x: slotPos.x, y: slotPos.y + 60, floor: 6 });
  await sleep(200);
  wa.drain();
  wa.send({ type: 'cloud-vault-open', ownerId: `acct:${USERS.C}` });
  const openBlocked = await wa.waitFor((m) => m.type === 'cloud-error', 2000);
  check('경찰이 남아 있으면 금고 열기 차단 → cloud-error police_remaining', openBlocked && openBlocked.code === 'police_remaining', JSON.stringify(openBlocked));
  await sql('UPDATE cloud_vaults SET police_json = $2::jsonb WHERE owner_id = $1', [`acct:${USERS.C}`, JSON.stringify([{ id: 'vp_rookie_ko', level: 10, hp: 60, maxHp: 660, attack: 57, cooldownUntil: 0 }])]);
  await setCitizen(USERS.C, { coins: 10000000, currentFloor: 6 });
  const aCoinsBefore = (await citizenOf(ckA)).coins;
  wa.drain();
  wa.send({ type: 'cloud-vault-hit', ownerId: `acct:${USERS.C}` });
  const hitEvt = await wa.waitFor((m) => m.type === 'cloud-vault-hit' && m.ownerId === `acct:${USERS.C}`, 2500);
  check('강도 cloud-vault-hit(1타): Lv.10 경찰 HP 60 → 30 (생존) · 경찰 반격 57 데미지(100→43) · weaponName 반영', hitEvt && hitEvt.policeHits && hitEvt.policeHits[0].ko === false && hitEvt.policeHits[0].hp === 30 && hitEvt.policeHits[0].damage === 30 && hitEvt.policeDamage === 57 && hitEvt.robberHp === 43 && hitEvt.robberHpBefore === 100 && typeof hitEvt.weaponName === 'string', JSON.stringify(hitEvt && { hits: hitEvt.policeHits, dmg: hitEvt.policeDamage, hp: [hitEvt.robberHpBefore, hitEvt.robberHp] }));
  wa.send({ type: 'cloud-vault-open', ownerId: `acct:${USERS.C}` });
  const openStillBlocked = await wa.waitFor((m) => m.type === 'cloud-error' && m.code === 'police_remaining', 2000);
  check('경찰이 살아 있으면(HP 5) 여전히 금고 열기 차단 → police_remaining', Boolean(openStillBlocked));
  await sleep(650);
  wa.drain();
  wa.send({ type: 'cloud-vault-hit', ownerId: `acct:${USERS.C}` });
  const hitEvt2 = await wa.waitFor((m) => m.type === 'cloud-vault-hit' && m.ownerId === `acct:${USERS.C}`, 2500);
  check('강도 cloud-vault-hit(2타): 경찰 HP 30 → 0 쓰러짐(ko true) · 마지막 경찰 처치', hitEvt2 && hitEvt2.policeHits && hitEvt2.policeHits[0].ko === true && hitEvt2.policeHits[0].hp === 0, JSON.stringify(hitEvt2 && hitEvt2.policeHits));
  wa.send({ type: 'cloud-vault-open', ownerId: `acct:${USERS.C}` });
  const openOk = await wa.waitFor((m) => m.type === 'cloud-vault-open-ok', 3000);
  const cAfterRob = (await citizenRow(USERS.C)).coins;
  const aAfterRob = (await citizenOf(ckA)).coins;
  check('경찰을 모두 물리친 뒤 금고 열기 → 귀족 현금 20%(2,000,000) 차감(8,000,000) · 강도 +2,000,000 · DB 영속', openOk && openOk.amount === 2000000 && cAfterRob === 8000000 && aAfterRob === aCoinsBefore + 2000000, JSON.stringify({ amount: openOk && openOk.amount, cAfterRob, aCoinsBefore, aAfterRob }));
  const vaultRow = (await sql('SELECT * FROM cloud_vaults WHERE owner_id = $1', [`acct:${USERS.C}`]))[0];
  check('약탈 후 금고 쿨다운(120초) · 경찰 HP 재정비(660) · last_robbed_at 저장', vaultRow && vaultRow.last_robbed_at && vaultRow.police_json[0].hp === 660, JSON.stringify({ at: vaultRow && vaultRow.last_robbed_at, hp: vaultRow && vaultRow.police_json[0].hp }));
  wa.drain();
  wa.send({ type: 'cloud-vault-open', ownerId: `acct:${USERS.C}` });
  const cdErr = await wa.waitFor((m) => m.type === 'cloud-error', 2000);
  check('약탈 직후 다시 열기 → cloud-error vault_cooldown', cdErr && cdErr.code === 'vault_cooldown', JSON.stringify(cdErr));
  const cTryHit = await call('POST', '/api/cloud/vault/police', { body: { action: 'add' }, cookie: ckA });
  check('강도(2~4층)는 귀족 전용 경찰 관리 API → 403 noble_only', cTryHit.status === 403 && cTryHit.json.code === 'noble_only', JSON.stringify(cTryHit.json));

  // 코인 거래소
  const mk1 = await call('GET', '/api/cloud/markets');
  check('GET /api/cloud/markets → 4종목(CLD·MNT·AUR·SKY) 시세 + tickMs 5000', mk1.status === 200 && mk1.json.markets.length === 4 && mk1.json.tickMs === 5000 && mk1.json.markets.every((m) => m.price > 0 && typeof m.changePct === 'number'), JSON.stringify(mk1.json.markets));
  await setCitizen(USERS.A, { coins: 50000000, currentFloor: 6, tier: 2 });
  const buyCoin = await call('POST', '/api/cloud/coin/buy', { body: { symbol: 'CLD', qty: 2 }, cookie: ckA });
  check('tier 2 on 6층 코인 매수: CLD 2개 → coins 차감 · holdings CLD 2 · DB coin_holdings_json 저장', buyCoin.status === 200 && buyCoin.json.qty === 2 && buyCoin.json.holdings.CLD === 2 && buyCoin.json.citizen.coins === 50000000 - buyCoin.json.price * 2 && (await citizenRow(USERS.A)).coin_holdings_json.CLD === 2, JSON.stringify({ total: buyCoin.json.total, coins: buyCoin.json.citizen && buyCoin.json.citizen.coins }));
  const sellCoin = await call('POST', '/api/cloud/coin/sell', { body: { symbol: 'CLD', qty: 1 }, cookie: ckA });
  check('코인 매도: CLD 1개 → holdings CLD 1 · coins 증가', sellCoin.status === 200 && sellCoin.json.holdings.CLD === 1 && sellCoin.json.citizen.coins === 50000000 - buyCoin.json.price * 2 + sellCoin.json.price, JSON.stringify(sellCoin.json));
  const sellTooMany = await call('POST', '/api/cloud/coin/sell', { body: { symbol: 'CLD', qty: 99 }, cookie: ckA });
  check('보유 수량 초과 매도 → 400 insufficient_holdings', sellTooMany.status === 400 && sellTooMany.json.code === 'insufficient_holdings');
  await setCitizen(USERS.B, { tier: 1, totalEarned: 0, currentFloor: 1, coins: 10000000 });
  const buyCoinBlocked = await call('POST', '/api/cloud/coin/buy', { body: { symbol: 'CLD', qty: 1 }, cookie: ckB });
  check('2~4층이 6층 밖에서 코인 매수 → 403 floor_restricted', buyCoinBlocked.status === 403 && buyCoinBlocked.json.code === 'floor_restricted', JSON.stringify(buyCoinBlocked.json));
  const pricesBefore = (await call('GET', '/api/cloud/markets')).json.markets.map((m) => m.price);
  await sleep(5600);
  const mk2 = await call('GET', '/api/cloud/markets');
  const pricesAfter = mk2.json.markets.map((m) => m.price);
  check('시세가 주기적으로 변동 + cloud_markets 테이블에 영속', JSON.stringify(pricesBefore) !== JSON.stringify(pricesAfter) && mk2.json.markets.every((m) => typeof m.prevPrice === 'number' && m.price !== m.prevPrice), JSON.stringify({ before: pricesBefore, after: pricesAfter }));

  console.log('\n[v4.4.0 집(하우스) 소유자 전용 입장 · 초대 시스템]');
  const hMine = await call('GET', '/api/cloud/house', { cookie: ckC });
  check('GET /api/cloud/house → 내 집(sky_penthouse) · 초대 목록', hMine.status === 200 && hMine.json.myHome && hMine.json.myHome.homeId === 'sky_penthouse' && Array.isArray(hMine.json.invites), JSON.stringify(hMine.json.myHome));
  const hEnterMine = await call('POST', '/api/cloud/house/enter', { body: { ownerId: `acct:${USERS.C}` }, cookie: ckC });
  check('집 주인 본인 enter → 200 allowed · isOwner true', hEnterMine.status === 200 && hEnterMine.json.allowed === true && hEnterMine.json.isOwner === true);
  const hEnterB = await call('POST', '/api/cloud/house/enter', { body: { ownerId: `acct:${USERS.C}` }, cookie: ckB });
  check('초대받지 않은 B 가 남의 집 enter → 403 house_locked', hEnterB.status === 403 && hEnterB.json.code === 'house_locked' && /초대/.test(hEnterB.json.error || ''), JSON.stringify(hEnterB.json));
  wb.send({ type: 'cloud-join', nickname: '손님B', floor: 1 });
  const jB6 = await wb.waitFor((m) => m.type === 'cloud-joined');
  wb.drain();
  wb.send({ type: 'cloud-house-enter', ownerId: `acct:${USERS.C}` });
  const bDenied = await wb.waitFor((m) => m.type === 'cloud-house-denied', 2000);
  const bDeniedErr = await wb.waitFor((m) => m.type === 'cloud-error' && m.code === 'house_locked', 1500);
  check('미초대 B WS cloud-house-enter → cloud-error house_locked + cloud-house-denied(pushBack)', Boolean(jB6) && Boolean(bDenied) && bDenied.code === 'house_locked' && bDenied.pushBack === true && Boolean(bDeniedErr), JSON.stringify(bDenied));
  wb.drain();
  wb.send({ type: 'cloud-floor', floor: 6 });
  const bFloor6Err = await wb.waitFor((m) => m.type === 'cloud-error' && m.code === 'floor_restricted', 1500);
  check('tier 1 B WS cloud-floor 6 → cloud-error floor_restricted', Boolean(bFloor6Err), JSON.stringify(bFloor6Err));
  const invB = await call('POST', '/api/cloud/house/invite', { body: { username: USERS.B }, cookie: ckC });
  const invEvt = await wb.waitFor((m) => m.type === 'cloud-house-invite', 2000);
  check('집 주인 C 초대 → invite ok · B 에게 cloud-house-invite 알림', invB.status === 200 && invB.json.invite && invB.json.invite.guestId === `acct:${USERS.B}` && invEvt && invEvt.ownerId === `acct:${USERS.C}`, JSON.stringify({ status: invB.status, inv: invB.json && invB.json.invite }));
  const hBList = await call('GET', '/api/cloud/house', { cookie: ckB });
  check('초대받은 B 의 GET /api/cloud/house → invitedTo 에 C 의 집(sky_penthouse)', hBList.status === 200 && hBList.json.invitedTo.some((x) => x.ownerId === `acct:${USERS.C}` && x.home && x.home.homeId === 'sky_penthouse'), JSON.stringify(hBList.json.invitedTo));
  const hEnterB2 = await call('POST', '/api/cloud/house/enter', { body: { ownerId: `acct:${USERS.C}` }, cookie: ckB });
  check('초대 후 B enter → 200 allowed · isOwner false', hEnterB2.status === 200 && hEnterB2.json.allowed === true && hEnterB2.json.isOwner === false);
  wb.drain(); wc.drain();
  wb.send({ type: 'cloud-house-enter', ownerId: `acct:${USERS.C}` });
  const bHouseIn = await wb.waitFor((m) => m.type === 'cloud-house-entered', 2000);
  check('초대받은 B WS cloud-house-enter → cloud-house-entered (owner C · isOwner false · room 경계)', bHouseIn && bHouseIn.ownerId === `acct:${USERS.C}` && bHouseIn.isOwner === false && bHouseIn.room && bHouseIn.room.minX === 2440 && bHouseIn.room.maxX === 3560, JSON.stringify(bHouseIn && { o: bHouseIn.ownerId, isOwner: bHouseIn.isOwner }));
  wc.send({ type: 'cloud-house-enter', ownerId: `acct:${USERS.C}` });
  const cHouseIn = await wc.waitFor((m) => m.type === 'cloud-house-entered', 2000);
  const cSeesB = cHouseIn && Array.isArray(cHouseIn.occupants) && cHouseIn.occupants.some((p) => p.id === `acct:${USERS.B}`);
  const bSeesC = await wb.waitFor((m) => m.type === 'cloud-house-peer-joined' && m.participant && m.participant.id === `acct:${USERS.C}`, 2000);
  check('주인 C 입장 → isOwner true · occupants 에 B · B 는 cloud-house-peer-joined 로 C 를 봄', cHouseIn && cHouseIn.isOwner === true && cSeesB && Boolean(bSeesC), JSON.stringify({ isOwner: cHouseIn && cHouseIn.isOwner, occ: cHouseIn && cHouseIn.occupants && cHouseIn.occupants.map((p) => p.id) }));
  // 실내 이동은 같은 집 사람에게만 · 좌표는 방 경계로 클램프 · 일반 cloud-move 는 차단
  wc.drain(); wb.drain();
  wc.send({ type: 'cloud-house-move', x: 3000, y: 1900 });
  const houseMove = await wb.waitFor((m) => m.type === 'cloud-house-move' && m.id === `acct:${USERS.C}`, 1500);
  check('같은 집 사람끼리 cloud-house-move 동기화 (x 3000, y 1900)', Boolean(houseMove) && houseMove.x === 3000 && houseMove.y === 1900, JSON.stringify(houseMove));
  wb.send({ type: 'cloud-house-move', x: 9999, y: 9999 });
  const clampedMove = await wc.waitFor((m) => m.type === 'cloud-house-move' && m.id === `acct:${USERS.B}`, 1500);
  check('집 밖으로 나가는 이동 좌표는 방 경계로 클램프 (x 3560, y 2280)', clampedMove && clampedMove.x === 3560 && clampedMove.y === 2280, JSON.stringify(clampedMove));
  wb.drain();
  wb.send({ type: 'cloud-move', x: 3000, y: 1900, floor: 1 });
  const moveHouseErr = await wb.waitFor((m) => m.type === 'cloud-error' && m.code === 'in_house', 1500);
  check('집 안에서 일반 cloud-move 로 도시 탈출 시도 → cloud-error in_house', Boolean(moveHouseErr), JSON.stringify(moveHouseErr));
  wb.drain(); wc.drain();
  wb.send({ type: 'cloud-house-leave' });
  const bLeftOk = await wb.waitFor((m) => m.type === 'cloud-floor-ok' && m.floor === 1, 2500);
  const cSeesLeft = await wc.waitFor((m) => m.type === 'cloud-house-peer-left' && m.id === `acct:${USERS.B}`, 2000);
  check('손님 B 집 나가기 → cloud-floor-ok(1층 복귀) · 주인 C 는 peer-left 수신', Boolean(bLeftOk) && Boolean(cSeesLeft), JSON.stringify({ ok: Boolean(bLeftOk), left: Boolean(cSeesLeft) }));
  // 다시 초대 후 B 입장 → 주인이 내보내기 → 즉시 퇴장 + 초대 취소
  const invB2 = await call('POST', '/api/cloud/house/invite', { body: { username: USERS.B }, cookie: ckC });
  await sleep(100);
  wb.drain(); wc.drain();
  wb.send({ type: 'cloud-house-enter', ownerId: `acct:${USERS.C}` });
  const bIn2 = await wb.waitFor((m) => m.type === 'cloud-house-entered', 2000);
  wc.drain(); wb.drain();
  const kickB = await call('POST', '/api/cloud/house/kick', { body: { guestId: `acct:${USERS.B}` }, cookie: ckC });
  const bKicked = await wb.waitFor((m) => m.type === 'cloud-house-kicked', 2500);
  const bKickedFloor = await wb.waitFor((m) => m.type === 'cloud-floor-ok' && m.floor === 1, 2500);
  check('주인 C 내보내기(kick) → B 즉시 퇴장(cloud-house-kicked + 1층 복귀) · kicked 1', invB2.status === 200 && Boolean(bIn2) && kickB.status === 200 && kickB.json.kicked === 1 && Boolean(bKicked) && Boolean(bKickedFloor), JSON.stringify({ kick: kickB.json && kickB.json.kicked, kicked: Boolean(bKicked) }));
  const hEnterB3 = await call('POST', '/api/cloud/house/enter', { body: { ownerId: `acct:${USERS.C}` }, cookie: ckB });
  check('내보낸 뒤 B 는 다시 초대 없이 enter 불가 → 403 house_locked', hEnterB3.status === 403 && hEnterB3.json.code === 'house_locked');
  const invB3 = await call('POST', '/api/cloud/house/invite', { body: { username: USERS.B }, cookie: ckC });
  const uninvB = await call('POST', '/api/cloud/house/uninvite', { body: { guestId: `acct:${USERS.B}` }, cookie: ckC });
  const hEnterB4 = await call('POST', '/api/cloud/house/enter', { body: { ownerId: `acct:${USERS.C}` }, cookie: ckB });
  check('초대 취소(uninvite) 후 B enter → 403 house_locked', invB3.status === 200 && uninvB.status === 200 && hEnterB4.status === 403 && hEnterB4.json.code === 'house_locked');
  // 주인 C 집 나가기
  wc.drain();
  wc.send({ type: 'cloud-house-leave' });
  const cLeftOk = await wc.waitFor((m) => m.type === 'cloud-floor-ok' && m.floor === 6, 2500);
  check('주인 C 집 나가기 → cloud-floor-ok(6층 복귀)', Boolean(cLeftOk));

  console.log('\n[v4.4.0 자연 기운 자동 회복 — NULL/미래 energy_regen_at · 근무 종료 후 재개 · cloud-energy-sync]');
  await setCitizen(USERS.A, { tier: 2, totalEarned: 100000, currentFloor: 2, energy: 50 });
  await sql('UPDATE cloud_citizens SET energy_regen_at = NULL WHERE account_id = $1', [`acct:${USERS.A}`]);
  wa.drain();
  const regenNullEvt = await wa.waitFor((m) => m.type === 'cloud-energy' && m.energy >= 51, 8000);
  const regenNullRow = await citizenRow(USERS.A);
  check('energy_regen_at NULL 이어도 5초마다 +1 자동 회복 (50 → 51) · cloud-energy 푸시 · energy_regen_at 저장', Boolean(regenNullEvt) && regenNullEvt.energy >= 51 && regenNullRow.energy >= 51 && regenNullRow.energy_regen_at != null, JSON.stringify({ evt: regenNullEvt && regenNullEvt.energy, e: regenNullRow.energy, at: regenNullRow.energy_regen_at }));
  await sql('UPDATE cloud_citizens SET energy = 40, energy_regen_at = to_timestamp($2 / 1000.0) WHERE account_id = $1', [`acct:${USERS.A}`, Date.now() + 3600 * 1000]);
  wa.drain();
  const regenFutureEvt = await wa.waitFor((m) => m.type === 'cloud-energy' && m.energy >= 41, 9000);
  check('energy_regen_at 이 미래 시각이어도 보정 후 자동 회복 (40 → 41)', Boolean(regenFutureEvt) && regenFutureEvt.energy >= 41, JSON.stringify(regenFutureEvt));
  await sql('UPDATE cloud_citizens SET energy = 30, energy_regen_at = to_timestamp($2 / 1000.0) WHERE account_id = $1', [`acct:${USERS.A}`, Date.now() - 16000]);
  wa.drain();
  wa.send({ type: 'cloud-energy-sync' });
  const syncEvt = await wa.waitFor((m) => m.type === 'cloud-energy', 2500);
  const syncCit = await wa.waitFor((m) => m.type === 'cloud-citizen', 2500);
  check('cloud-energy-sync 즉시 정산 → 16초 경과분 +3 (30 → 33) cloud-energy + cloud-citizen', Boolean(syncEvt) && syncEvt.energy === 33 && syncCit && syncCit.citizen.energy === 33, JSON.stringify({ e: syncEvt && syncEvt.energy, c: syncCit && syncCit.citizen.energy }));
  // 근무 중에는 정지 · 근무 종료 후 재개
  wa.drain();
  wa.send({ type: 'cloud-floor', floor: 2 });
  const f2back = await wa.waitFor((m) => m.type === 'cloud-floor-ok' && m.floor === 2, 3000);
  await sql('UPDATE cloud_citizens SET energy = 60, energy_regen_at = to_timestamp($2 / 1000.0) WHERE account_id = $1', [`acct:${USERS.A}`, Date.now()]);
  const wRegenStart = await call('POST', '/api/cloud/work/start', { body: { job: 'finance', hours: 1, seatId: 'work0-chair-00' }, cookie: ckA });
  const wStartEnergy = wRegenStart.json.citizen && wRegenStart.json.citizen.energy;
  await sleep(6200);
  const duringRow = await citizenRow(USERS.A);
  check('근무 중에는 자연 회복 정지 (시작 60→57, 6초 지나도 57 유지)', Boolean(f2back) && wRegenStart.status === 200 && wStartEnergy === 57 && duringRow.energy === 57, JSON.stringify({ st: wRegenStart.status, e: duringRow.energy, err: wRegenStart.json.error }));
  await sleep(10000 - 6200 + 5600);
  const afterWorkRow = await citizenRow(USERS.A);
  check('근무 종료 후 자동 회복 재개 (57 → 58 이상)', afterWorkRow.energy >= 58, JSON.stringify({ e: afterWorkRow.energy }));
  await call('POST', '/api/cloud/work/cancel', { cookie: ckA });
  // 게스트(비로그인) citizen 은 기본 기운 100 / 최대 100
  const guestCit440 = await call('GET', '/api/cloud/citizen');
  check('게스트 citizen → energy 100 / maxEnergy 100 (로컬 5초 +1 회복 대상)', guestCit440.status === 200 && guestCit440.json.citizen.energy === 100 && guestCit440.json.citizen.maxEnergy === 100, JSON.stringify(guestCit440.json.citizen && { e: guestCit440.json.citizen.energy }));
  // A 를 재시작 검증 기대 상태(2층 tier 2)로 정리하고 WS 닫기
  await setCitizen(USERS.A, { tier: 2, totalEarned: 100000, currentFloor: 2, energy: 100 });
  wa.close(); wb.close(); wc.close();
  await sleep(250);

  // ==========================================================================
  // v5.0.0: 12시간 근무 · 무제한 강화 · 6층 50만 원 뽑기 · 송금 · 지상 사막/천국 ·
  //         7층 클래시 로얄 · 8층 닥터 둠 · 현실 물가/차트/탈것 설정
  // ==========================================================================
  console.log('\n[v5.0.0 12시간 근무 · 무제한 강화 · 50만 원 뽑기 · 송금 · 지상/천국 · 클래시 로얄 · 닥터 둠]');
  check('catalog v5.0.0: pvpLootPercent 5 · vehicleDurability(경차 120·세단 180·스포츠 240·오픈카 300·탱크 900·전투기 500) · vehicleRespawnCooldownMs 20000 · enhance unlimited(maxLevel 9999) · transfer anywhere · ground/heaven/doom/royale 설정',
    cat.pvpLootPercent === 5 && cat.vehicleDurability && cat.vehicleDurability.compact === 120 && cat.vehicleDurability.sedan === 180 && cat.vehicleDurability.sports === 240 && cat.vehicleDurability.cloud_convertible === 300 && cat.vehicleDurability.tank === 900 && cat.vehicleDurability.cloud_jet === 500 && cat.vehicleRespawnCooldownMs === 20000 && cat.enhance && cat.enhance.unlimited === true && cat.enhance.maxLevel === 9999 && cat.transfer && cat.transfer.anywhere === true && cat.ground && cat.ground.basicGunDamage === 5 && cat.ground.spiders === 8 && cat.ground.heavenKillsRequired === 10 && cat.heaven && cat.doom && cat.doom.invincible === true && cat.doom.noLossOnDeath === true && cat.doom.returnFloor === 1 && cat.royale && cat.royale.floor === 7 && cat.royale.cards.length === 4 && cat.sevenFloor && cat.sevenFloor.minTier === 2 && cat.eightFloor && cat.eightFloor.minTier === 3,
    JSON.stringify({ pvp: cat.pvpLootPercent, dur: cat.vehicleDurability, enh: cat.enhance && cat.enhance.maxLevel, doom: cat.doom && { inv: cat.doom.invincible, noLoss: cat.doom.noLossOnDeath, ret: cat.doom.returnFloor } }));

  // 1) 근무 최대 12시간
  await setCitizen(USERS.A, { tier: 2, totalEarned: 100000, currentFloor: 2, coins: 50000000, energy: 100 });
  const w12 = await call('POST', '/api/cloud/work/start', { body: { job: 'finance', seatId: 'work0-chair-00', hours: 12 }, cookie: ckA });
  check('v5.0.0 근무 최대 12시간 선택 → hours 12 · durationMs 120000 (12 × 10,000ms) · 게임 시간 12시간', w12.status === 200 && w12.json.workSession && w12.json.workSession.hours === 12 && w12.json.workSession.durationMs === 120000 && w12.json.workSession.endsAt - w12.json.workSession.startedAt === 120000, JSON.stringify(w12.json.workSession || w12.json));
  await call('POST', '/api/cloud/work/cancel', { cookie: ckA });
  const w13 = await call('POST', '/api/cloud/work/start', { body: { job: 'finance', seatId: 'work0-chair-00', hours: 13 }, cookie: ckA });
  check('13시간 근무 → 400 invalid_hours ("1시간(10초) ~ 12시간(120초)")', w13.status === 400 && w13.json.code === 'invalid_hours' && /12시간/.test(w13.json.error || ''), JSON.stringify(w13.json));

  // 2) 무기 무제한 강화 — 성공 +1 · 실패 -1(최소 1) · 비용 상승 · 상한 없음
  await setCitizen(USERS.A, { tier: 2, totalEarned: 100000, currentFloor: 2, coins: 50000000, energy: 100 });
  const enh0 = await call('POST', '/api/cloud/weapon/enhance', { body: { weaponId: 'combat_knife' }, cookie: ckA });
  check('무기 강화 1회(기본 단검 Lv.1): 비용 round(35000×0.1×1^1.4)=3,500 · 성공 시 +1 / 실패 시 -1(최소 1) · 공격력 = 5×(1+0.1×(lv-1)) · unlimited true', enh0.status === 200 && enh0.json.ok && enh0.json.cost === 3500 && enh0.json.prevLevel === 1 && enh0.json.level === (enh0.json.success ? 2 : 1) && enh0.json.damage === Math.round(5 * (1 + 0.1 * (enh0.json.level - 1))) && enh0.json.maxLevel === 9999 && enh0.json.unlimited === true && enh0.json.citizen.coins === 50000000 - 3500, JSON.stringify(enh0.json));
  let enhCur = enh0.json.level; let enhRuleOk = true; let enhDmgOk = true;
  for (let i = 0; i < 8; i += 1) {
    const r = await call('POST', '/api/cloud/weapon/enhance', { body: { weaponId: 'combat_knife' }, cookie: ckA });
    if (r.status !== 200) { enhRuleOk = false; break; }
    const wantCost = Math.max(1000, Math.round(35000 * 0.1 * Math.pow(enhCur, 1.4)));
    const wantLv = r.json.success ? enhCur + 1 : Math.max(1, enhCur - 1);
    const wantDmg = Math.round(5 * (1 + 0.1 * (wantLv - 1)));
    if (r.json.cost !== wantCost || r.json.level !== wantLv || r.json.prevLevel !== enhCur || r.json.nextCost !== Math.max(1000, Math.round(35000 * 0.1 * Math.pow(wantLv, 1.4)))) enhRuleOk = false;
    if (r.json.damage !== wantDmg) enhDmgOk = false;
    enhCur = r.json.level;
    if (enhCur >= 5) break;
  }
  check('무기 강화 반복: 성공 +1 / 실패 -1(최소 1) · 레벨 오를수록 비용 상승(가격×0.1×lv^1.4) · 성공 확률 95%-2.5%×(lv-1)(최소 30%) · 공격력 = 기본×(1+0.1×(lv-1))', enhRuleOk && enhDmgOk && enhCur >= 1, JSON.stringify({ enhCur, enhRuleOk, enhDmgOk }));
  await sql("UPDATE cloud_citizens SET equipped_json = jsonb_set(COALESCE(equipped_json, '{}'::jsonb), '{weaponLevels}', '{\"combat_knife\": 10}'::jsonb) WHERE account_id = $1", [`acct:${USERS.A}`]);
  const enh10 = await call('POST', '/api/cloud/weapon/enhance', { body: { weaponId: 'combat_knife' }, cookie: ckA });
  check('무기 강화는 상한 없음: Lv.10에서도 가능(성공 11 · 실패 9) · 비용 = round(35000×0.1×10^1.4) = 8,825 · 공격력 = 5×(1+0.1×(lv-1))', enh10.status === 200 && enh10.json.prevLevel === 10 && (enh10.json.level === 11 || enh10.json.level === 9) && enh10.json.cost === Math.max(1000, Math.round(35000 * 0.1 * Math.pow(10, 1.4))) && enh10.json.damage === Math.round(5 * (1 + 0.1 * (enh10.json.level - 1))), JSON.stringify(enh10.json && { prev: enh10.json.prevLevel, lv: enh10.json.level, cost: enh10.json.cost, dmg: enh10.json.damage }));
  const enhNo = await call('POST', '/api/cloud/weapon/enhance', { body: { weaponId: 'nonexistent_gun' }, cookie: ckA });
  check('없는 무기 강화 → 404 unknown_weapon', enhNo.status === 404 && enhNo.json.code === 'unknown_weapon');
  const enhFloor = await call('POST', '/api/cloud/weapon/enhance', { body: { weaponId: 'combat_knife' }, cookie: ckB });
  check('1층 시민 B의 무기 강화 → 403 floor_restricted (2층 이상 필요)', enhFloor.status === 403 && enhFloor.json.code === 'floor_restricted', JSON.stringify(enhFloor.json));

  // 3) 6층 50만 원 뽑기 & 전설 '플레이보이 팬티'
  const gachaCat = cat.gacha;
  const legendItems = (gachaCat.tiers.find((t) => t.id === 'legend') || {}).items || [];
  check('catalog gacha: 6층 · 1회 500,000원 · 5등급(희귀/초희귀/영웅/신화/전설) 확률 합 1 · 전설에 playboy_panties(플레이보이 팬티 · 100,000,000원 · kind skin)', gachaCat.floor === 6 && gachaCat.cost === 500000 && gachaCat.tiers.length === 5 && Math.abs(gachaCat.tiers.reduce((s, t) => s + t.probability, 0) - 1) < 1e-6 && legendItems.some((i) => i.id === 'playboy_panties' && i.name === '플레이보이 팬티' && i.price === 100000000 && i.kind === 'skin') && itemOf('playboy_panties').kind === 'skin' && itemOf('playboy_panties').gacha === true && legendItems.some((i) => i.price === 90000000), JSON.stringify(legendItems));
  const gachaRates = Object.fromEntries(gachaCat.tiers.map((t) => [t.id, t.probability]));
  check('v5.0.1 뽑기 확률 대폭 상향: 희귀 15% · 초희귀 27% · 영웅 30% · 신화 18% · 전설 10% (합계 100%)', gachaRates.rare === 0.15 && gachaRates.super_rare === 0.27 && gachaRates.hero === 0.3 && gachaRates.mythic === 0.18 && gachaRates.legend === 0.1 && Math.abs(Object.values(gachaRates).reduce((a, b) => a + b, 0) - 1) < 1e-9, JSON.stringify(gachaRates));
  check('등급별 가격대: 희귀 1만 원대 · 초희귀 10만 원대 · 영웅 100만 원대 · 신화 1,000만 원대 · 전설 약 1억 원대', (() => { const t = Object.fromEntries(gachaCat.tiers.map((x) => [x.id, x.items])); return t.rare.every((i) => i.price >= 10000 && i.price < 100000) && t.super_rare.every((i) => i.price >= 100000 && i.price < 1000000) && t.hero.every((i) => i.price >= 1000000 && i.price < 10000000) && t.mythic.every((i) => i.price >= 10000000 && i.price < 100000000) && t.legend.every((i) => i.price >= 50000000); })(), JSON.stringify(gachaCat.tiers.map((x) => [x.id, x.probability, x.items.map((i) => i.price)])));
  await setCitizen(USERS.C, { coins: 8000000, currentFloor: 6, tier: 5, totalEarned: 5000000, energy: 100 });
  const gacha1 = await call('POST', '/api/cloud/gacha/pull', { body: { count: 1 }, cookie: ckC });
  check('C(6층) 뽑기 1회: 500,000원 차감(8,000,000→7,500,000) · 결과 1개(등급·가격대·아이템)', gacha1.status === 200 && gacha1.json.count === 1 && gacha1.json.costEach === 500000 && gacha1.json.totalCost === 500000 && gacha1.json.results.length === 1 && gacha1.json.citizen.coins === 7500000 && typeof gacha1.json.results[0].rarity === 'string' && typeof gacha1.json.results[0].priceRange === 'string' && gacha1.json.results[0].item && gacha1.json.results[0].item.price > 0, JSON.stringify(gacha1.json.results));
  const gacha10 = await call('POST', '/api/cloud/gacha/pull', { body: { count: 10 }, cookie: ckC });
  check('C 10회 뽑기: 5,000,000원 차감(7,500,000→2,500,000) · 결과 10개 모두 등급별 가격대에 부합 · 보유 목록에 추가', gacha10.status === 200 && gacha10.json.count === 10 && gacha10.json.totalCost === 5000000 && gacha10.json.results.length === 10 && gacha10.json.citizen.coins === 2500000 && gacha10.json.results.every((r) => { const p = r.item.price; if (r.rarity === 'rare') return p >= 10000 && p < 100000; if (r.rarity === 'super_rare') return p >= 100000 && p < 1000000; if (r.rarity === 'hero') return p >= 1000000 && p < 10000000; if (r.rarity === 'mythic') return p >= 10000000 && p < 100000000; if (r.rarity === 'legend') return p >= 50000000; return false; }) && gacha10.json.results.every((r) => gacha10.json.citizen.owned.some((e) => e.id === r.item.id)), JSON.stringify(gacha10.json.results.map((r) => [r.rarity, r.item.id, r.item.price])));
  await setCitizen(USERS.A, { tier: 2, totalEarned: 100000, currentFloor: 2 });
  const gachaBlocked = await call('POST', '/api/cloud/gacha/pull', { body: { count: 1 }, cookie: ckA });
  check('6층이 아닌 2층에서 뽑기 → 403 floor_restricted', gachaBlocked.status === 403 && gachaBlocked.json.code === 'floor_restricted', JSON.stringify(gachaBlocked.json));

  // 4) 어디서나 누구나 돈 송금 (층·위치 무관)
  await setCitizen(USERS.A, { tier: 2, totalEarned: 100000, currentFloor: 2, coins: 1000000, energy: 100 });
  await setCitizen(USERS.B, { tier: 1, totalEarned: 0, currentFloor: 1, coins: 50000, energy: 100 });
  const tx1 = await call('POST', '/api/cloud/transfer', { body: { to: USERS.B, amount: 123456 }, cookie: ckA });
  const bAfterTx = await citizenOf(ckB);
  check('어디서나 송금: 2층 A → 1층 B 123,456원 · A 1,000,000→876,544 · B 50,000→173,456 · anywhere true', tx1.status === 200 && tx1.json.amount === 123456 && tx1.json.anywhere === true && tx1.json.citizen.coins === 1000000 - 123456 && tx1.json.receiver.coins === 50000 + 123456 && tx1.json.to.username === USERS.B && bAfterTx.coins === 173456, JSON.stringify(tx1.json && { c: tx1.json.citizen.coins, r: tx1.json.receiver.coins, to: tx1.json.to }));
  const txSelf = await call('POST', '/api/cloud/transfer', { body: { to: USERS.A, amount: 100 }, cookie: ckA });
  check('자기 자신에게 송금 → 400 self_transfer', txSelf.status === 400 && txSelf.json.code === 'self_transfer');
  const txTooMuch = await call('POST', '/api/cloud/transfer', { body: { to: USERS.B, amount: 999999999 }, cookie: ckA });
  check('보유 현금 초과 송금 → 400 insufficient_coins', txTooMuch.status === 400 && txTooMuch.json.code === 'insufficient_coins');
  const txNo = await call('POST', '/api/cloud/transfer', { body: { to: 'nobody_here_xyz', amount: 100 }, cookie: ckA });
  check('없는 상대에게 송금 → 404 no_account', txNo.status === 404 && txNo.json.code === 'no_account');

  // 4b) v5.0.1 관리자(role = admin)는 구름 도시 돈 무제한 — 0원이어도 모든 지출이 성공하고 coins 는 0 유지
  console.log('\n[v5.0.1 관리자 돈 무제한 — 상점·강화·뽑기·코인·금고 경찰·송금·지상 격리]');
  await setCitizen(USERS.ADMIN, { tier: 5, totalEarned: 5000000, currentFloor: 6, coins: 0, energy: 100 });
  const adminCit0 = await citizenOf(ckAdmin);
  check('v5.0.1 관리자 계정(role admin) → citizen.isAdmin · adminUnlimited true (보유 0원)', adminCit0.isAdmin === true && adminCit0.adminUnlimited === true && adminCit0.coins === 0, JSON.stringify({ isAdmin: adminCit0.isAdmin, adminUnlimited: adminCit0.adminUnlimited, coins: adminCit0.coins }));
  const adminBuyJet = await call('POST', '/api/cloud/shop/buy', { body: { itemId: 'cloud_jet' }, cookie: ckAdmin });
  const adminBuyHome = await call('POST', '/api/cloud/shop/buy', { body: { itemId: 'sky_penthouse' }, cookie: ckAdmin });
  check('v5.0.1 관리자(0원) 상점 구매: 구름 전투기 65,000,000원 · 6층 스카이 펜트하우스 100,000,000원이 잔액 부족 없이 성공 · coins 0 유지 · 소유 목록 추가 · adminUnlimited true',
    adminBuyJet.status === 200 && adminBuyJet.json.adminUnlimited === true && adminBuyJet.json.cost === 65000000 && adminBuyJet.json.citizen.coins === 0 && adminBuyJet.json.citizen.adminUnlimited === true && adminBuyJet.json.citizen.owned.some((e) => e.id === 'cloud_jet') &&
    adminBuyHome.status === 200 && adminBuyHome.json.adminUnlimited === true && adminBuyHome.json.cost === 100000000 && adminBuyHome.json.citizen.coins === 0 && adminBuyHome.json.citizen.owned.some((e) => e.id === 'sky_penthouse'),
    JSON.stringify({ jet: adminBuyJet.status, jetErr: adminBuyJet.json && adminBuyJet.json.code, home: adminBuyHome.status, homeErr: adminBuyHome.json && adminBuyHome.json.code }));
  const adminEnh = await call('POST', '/api/cloud/weapon/enhance', { body: { weaponId: 'cloud_jet' }, cookie: ckAdmin });
  check('v5.0.1 관리자 무기 강화: 0원인데도 성공(200) · 비용 표시 · coins 0 유지 · adminUnlimited true',
    adminEnh.status === 200 && adminEnh.json.ok === true && adminEnh.json.cost > 0 && adminEnh.json.citizen.coins === 0 && adminEnh.json.citizen.adminUnlimited === true,
    JSON.stringify({ st: adminEnh.status, err: adminEnh.json && adminEnh.json.code, cost: adminEnh.json && adminEnh.json.cost, coins: adminEnh.json && adminEnh.json.citizen && adminEnh.json.citizen.coins }));
  const adminGacha = await call('POST', '/api/cloud/gacha/pull', { body: { count: 10 }, cookie: ckAdmin });
  check('v5.0.1 관리자 6층 뽑기 10회(5,000,000원): 0원인데도 성공 · coins 0 유지 · 결과 10개',
    adminGacha.status === 200 && adminGacha.json.count === 10 && adminGacha.json.totalCost === 5000000 && adminGacha.json.citizen.coins === 0 && Array.isArray(adminGacha.json.results) && adminGacha.json.results.length === 10,
    JSON.stringify({ st: adminGacha.status, err: adminGacha.json && adminGacha.json.code, n: adminGacha.json && adminGacha.json.results && adminGacha.json.results.length }));
  const adminCoinBuy = await call('POST', '/api/cloud/coin/buy', { body: { symbol: 'CLD', qty: 10 }, cookie: ckAdmin });
  check('v5.0.1 관리자 코인 매수(CLD 10개): 0원인데도 성공 · 보유 수량 증가 · coins 0 유지',
    adminCoinBuy.status === 200 && adminCoinBuy.json.side === 'buy' && (adminCoinBuy.json.holdings.CLD || 0) >= 10 && adminCoinBuy.json.citizen.coins === 0,
    JSON.stringify({ st: adminCoinBuy.status, err: adminCoinBuy.json && adminCoinBuy.json.code, h: adminCoinBuy.json && adminCoinBuy.json.holdings }));
  const adminPol1 = await call('POST', '/api/cloud/vault/police', { body: { action: 'hire' }, cookie: ckAdmin });
  const adminPol2 = await call('POST', '/api/cloud/vault/police', { body: { action: 'add' }, cookie: ckAdmin });
  const adminPol3 = await call('POST', '/api/cloud/vault/police', { body: { action: 'levelup', index: 0 }, cookie: ckAdmin });
  check('v5.0.1 관리자 금고 경찰: 고용→추가→레벨업 모두 0원으로 성공 · cost 0 · coins 0 유지 · 경찰 2명·1명 Lv.2',
    adminPol1.status === 200 && adminPol1.json.ok === true && adminPol1.json.cost === 0 && adminPol1.json.vault.police.length === 1 &&
    adminPol2.status === 200 && adminPol2.json.ok === true && adminPol2.json.cost === 0 && adminPol2.json.vault.police.length === 2 &&
    adminPol3.status === 200 && adminPol3.json.ok === true && adminPol3.json.cost === 0 && adminPol3.json.vault.police[0].level === 2 && adminPol3.json.citizen.coins === 0,
    JSON.stringify({ p1: adminPol1.status, p2: adminPol2.status, p3: adminPol3.status, err: (adminPol1.json || {}).code || (adminPol2.json || {}).code || (adminPol3.json || {}).code }));
  await setCitizen(USERS.B, { coins: 50000, currentFloor: 1, tier: 1, totalEarned: 0, energy: 100 });
  const adminTx = await call('POST', '/api/cloud/transfer', { body: { to: USERS.B, amount: 123456789 }, cookie: ckAdmin });
  const bAfterAdminTx = await citizenOf(ckB);
  check('v5.0.1 관리자 송금(0원): 123,456,789원이 잔액 부족 없이 성공 · 관리자 coins 0 유지 · 상대 B 잔액 +123,456,789',
    adminTx.status === 200 && adminTx.json.amount === 123456789 && adminTx.json.citizen.coins === 0 && adminTx.json.receiver.coins === 50000 + 123456789 && bAfterAdminTx.coins === 50000 + 123456789,
    JSON.stringify({ st: adminTx.status, err: adminTx.json && adminTx.json.code, sender: adminTx.json && adminTx.json.citizen && adminTx.json.citizen.coins, receiver: bAfterAdminTx.coins }));
  const adminGroundEnter = await call('POST', '/api/cloud/ground/enter', { cookie: ckAdmin });
  const adminGroundUp = await call('POST', '/api/cloud/ground/upgrade', { cookie: ckAdmin });
  check('v5.0.1 관리자도 지상 서바이벌 격리 규칙은 그대로: 지상 입장 isolated true · 지상 크레딧 0으로 총 강화 → 400 insufficient_credits (구름 도시 무제한 돈과 무관)',
    adminGroundEnter.status === 200 && adminGroundEnter.json.isolated === true && adminGroundUp.status === 400 && adminGroundUp.json.code === 'insufficient_credits',
    JSON.stringify({ enter: adminGroundEnter.status, isolated: adminGroundEnter.json && adminGroundEnter.json.isolated, up: adminGroundUp.status, upErr: adminGroundUp.json && adminGroundUp.json.code }));
  const serverSrc = fs.readFileSync(path.join(ROOT, 'server.js'), 'utf8');
  check('v5.0.1 관리자 무제한 서버 가드: 구매·강화·뽑기·코인·금고경찰·송금·차량수리·카지노까지 모든 지출 경로가 cloudIsAdminAccount 로 검사/차감을 건너뜀',
    (serverSrc.match(/cloudIsAdminAccount\(/g) || []).length >= 9 && serverSrc.includes('if (!adminUnlimited) citizen.coins -= totalCost;') && serverSrc.includes('if (!adminUnlimited) citizen.coins -= cost;') && serverSrc.includes("fromAdmin: cloudIsAdminAccount(account)") && serverSrc.includes('const adminUnlimited = cloudIsAdminAccount(client.account);') && serverSrc.includes('adminUnlimited,') && serverSrc.includes('isAdmin: adminUnlimited,'),
    JSON.stringify({ count: (serverSrc.match(/cloudIsAdminAccount\(/g) || []).length }));

  // 5) '지상' 사막 서바이벌 — 격리 상태 · 거미 NPC · 지상 크레딧 · 10킬 천국 해금/입장
  await setCitizen(USERS.A, { tier: 2, totalEarned: 100000, currentFloor: 2, coins: 1000000, energy: 100 });
  await sql("UPDATE cloud_citizens SET ground_json = '{}'::jsonb WHERE account_id = $1", [`acct:${USERS.A}`]);
  const gGet0 = await call('GET', '/api/cloud/ground', { cookie: ckA });
  check('GET /api/cloud/ground → 지상 전용 상태(credits 0 · kills 0 · weaponLevel 1 · heavenUnlocked false) · config(거미 8 · HP 30 · 크레딧 150 · 기본 총 공격력 5 · 10킬 천국)', gGet0.status === 200 && gGet0.json.ground.credits === 0 && gGet0.json.ground.kills === 0 && gGet0.json.ground.weaponLevel === 1 && gGet0.json.heavenUnlocked === false && gGet0.json.gun.damage === 5 && gGet0.json.config.spiders === 8 && gGet0.json.config.spiderHp === 30 && gGet0.json.config.spiderCredit === 150 && gGet0.json.config.basicGunDamage === 5 && gGet0.json.config.heavenKillsRequired === 10, JSON.stringify(gGet0.json));
  const gEnter = await call('POST', '/api/cloud/ground/enter', { cookie: ckA });
  check('POST /api/cloud/ground/enter → isolated true · 기본 총 Lv.1 공격력 5 · 기존 자본/아이템 사용 불가', gEnter.status === 200 && gEnter.json.entered === true && gEnter.json.isolated === true && gEnter.json.gun.damage === 5 && gEnter.json.gun.level === 1, JSON.stringify(gEnter.json));
  const heavenLocked = await call('POST', '/api/cloud/heaven/enter', { cookie: ckA });
  check('지상에서 사람 10명을 쓰러뜨리기 전 천국 입장 → 403 heaven_locked (0/10)', heavenLocked.status === 403 && heavenLocked.json.code === 'heaven_locked' && heavenLocked.json.required === 10 && heavenLocked.json.kills === 0, JSON.stringify(heavenLocked.json));
  const sp1 = await call('POST', '/api/cloud/ground/spider', { body: { spiderId: 0 }, cookie: ckA });
  const sp1dup = await call('POST', '/api/cloud/ground/spider', { body: { spiderId: 0 }, cookie: ckA });
  check('거미 처치 → 지상 크레딧 +150 (0→150) · 같은 거미 재처치 → 429 spider_respawning', sp1.status === 200 && sp1.json.gained === 150 && sp1.json.credits === 150 && sp1.json.spiderKills === 1 && sp1dup.status === 429 && sp1dup.json.code === 'spider_respawning', JSON.stringify({ sp1: sp1.json && { c: sp1.json.credits, g: sp1.json.gained }, dup: sp1dup.status }));
  for (const sid of [1, 2, 3, 4]) await call('POST', '/api/cloud/ground/spider', { body: { spiderId: sid }, cookie: ckA });
  const gUp1 = await call('POST', '/api/cloud/ground/upgrade', { cookie: ckA });
  check('지상 크레딧으로 지상 총 강화: 750 크레딧 중 500 차감(→250) · Lv.1→2 · 공격력 5→6', gUp1.status === 200 && gUp1.json.cost === 500 && gUp1.json.level === 2 && gUp1.json.damage === 6 && gUp1.json.credits === 250, JSON.stringify(gUp1.json));
  // 지상 WS — 지상 전용 기본 총으로 사람 처치 (10킬 → 천국 해금)
  await sql("UPDATE cloud_citizens SET ground_json = jsonb_set(jsonb_set(ground_json, '{weaponLevel}', '20'::jsonb), '{kills}', '9'::jsonb) WHERE account_id = $1", [`acct:${USERS.A}`]);
  const ga = wsClient('GA', ckA); const gb = wsClient('GB', ckB);
  opened.push(ga, gb);
  await ga.open(); await gb.open();
  ga.send({ type: 'cloud-join', nickname: '지상A', floor: 1 }); await ga.waitFor((m) => m.type === 'cloud-joined');
  gb.send({ type: 'cloud-join', nickname: '지상B', floor: 1 }); await gb.waitFor((m) => m.type === 'cloud-joined');
  ga.send({ type: 'cloud-ground-join' }); const gjA = await ga.waitFor((m) => m.type === 'cloud-ground-joined');
  gb.send({ type: 'cloud-ground-join' }); const gjB = await gb.waitFor((m) => m.type === 'cloud-ground-joined');
  check('지상 WS 입장: spawn(1500,1500) · 격리(isolated true) · 지상 전용 총 Lv.20 공격력 24', gjA && gjA.zone === 'ground' && gjA.isolated === true && gjA.you.x === 1500 && gjA.you.y === 1500 && gjA.gun.level === 20 && gjA.gun.damage === 24 && Boolean(gjB), JSON.stringify(gjA && { gun: gjA.gun, you: gjA.you }));
  await sleep(80); ga.drain(); gb.drain();
  let gKillEvt = null; let gKoCount = 0;
  for (let i = 0; i < 8; i += 1) {
    ga.send({ type: 'cloud-ground-attack', targetId: gjB.you.id });
    const ev = await ga.waitFor((m) => m.type === 'cloud-ground-attack' && m.attackerId === gjA.you.id && m.miss === false, 2000);
    if (i === 0) { gKillEvt = ev; }
    if (ev && ev.ko) { gKoCount += 1; gKillEvt = ev; break; }
    await sleep(440);
  }
  const gUnlock = await gb.waitFor((m) => m.type === 'cloud-heaven-unlocked', 2500);
  const gState = await ga.waitFor((m) => m.type === 'cloud-ground-state' && m.ground && m.ground.kills >= 10, 2500);
  check('지상 사람 처치로 10킬 달성 → cloud-ground-state(kills 10) · cloud-heaven-unlocked 브로드캐스트 · heavenUnlocked true', gKoCount === 1 && Boolean(gState) && gState.ground.kills === 10 && gState.ground.heavenUnlocked === true && Boolean(gUnlock) && gUnlock.kills === 10 && gUnlock.required === 10, JSON.stringify({ ko: gKoCount, st: gState && gState.ground, un: gUnlock && gUnlock.text }));
  check('지상 기본 총 피해: Lv.20 공격력 24 — HP 100을 5발에 (24×4=96 → 5발째 KO) · 기본 총 5 + (레벨-1)×1', gKillEvt && gKillEvt.damage === 24 && gKillEvt.weaponLevel === 20 && gKillEvt.ko === true, JSON.stringify(gKillEvt && { d: gKillEvt.damage, lv: gKillEvt.weaponLevel, hp: gKillEvt.hp }));
  const heavenOk = await call('POST', '/api/cloud/heaven/enter', { cookie: ckA });
  check('10킬 달성 후 천국 입장 → 200 entered true · 천국(바닷가·강·산·노을) 안내', heavenOk.status === 200 && heavenOk.json.entered === true && heavenOk.json.heaven && heavenOk.json.heaven.killsRequired === 10 && /바닷가/.test(JSON.stringify(heavenOk.json)), JSON.stringify(heavenOk.json.unlocks || heavenOk.json));
  const gGetAfter = await call('GET', '/api/cloud/ground', { cookie: ckA });
  check('GET /api/cloud/ground 영속: kills 10 · heavenUnlocked true · 지상 크레딧 유지(250)', gGetAfter.json.ground.kills === 10 && gGetAfter.json.heavenUnlocked === true && gGetAfter.json.ground.credits === 250, JSON.stringify(gGetAfter.json.ground));
  ga.close(); gb.close();
  await call('POST', '/api/cloud/ground/leave', { cookie: ckA });
  await sleep(200);

  // 6) 7층 클래시 로얄 — 실시간 미니게임 매칭 · 배치 릴레이
  await setCitizen(USERS.A, { tier: 2, totalEarned: 100000, currentFloor: 7, energy: 100 });
  await setCitizen(USERS.B, { tier: 2, totalEarned: 100000, currentFloor: 7, energy: 100 });
  const f7A = await call('POST', '/api/cloud/floor', { body: { floor: 7 }, cookie: ckA });
  check('v5.0.0 tier 2 7층 클래시 아레나 입장 → 200 floor 7', f7A.status === 200 && f7A.json.floor === 7, JSON.stringify(f7A.json));
  const f8Low = await call('POST', '/api/cloud/floor', { body: { floor: 8 }, cookie: ckA });
  check('v5.0.0 tier 2 8층 닥터 둠의 성 → 403 floor_restricted (requiredTier 3)', f8Low.status === 403 && f8Low.json.code === 'floor_restricted' && f8Low.json.requiredTier === 3 && f8Low.json.floor === 8, JSON.stringify(f8Low.json));
  const f9 = await call('POST', '/api/cloud/floor', { body: { floor: 9 }, cookie: ckA });
  check('9층 → 400 invalid_floor', f9.status === 400 && f9.json.code === 'invalid_floor');
  const ryA = wsClient('RA', ckA); const ryB = wsClient('RB', ckB);
  opened.push(ryA, ryB);
  await ryA.open(); await ryB.open();
  ryA.send({ type: 'cloud-join', nickname: '로얄A', floor: 7 }); const rjA = await ryA.waitFor((m) => m.type === 'cloud-joined');
  ryB.send({ type: 'cloud-join', nickname: '로얄B', floor: 7 }); const rjB = await ryB.waitFor((m) => m.type === 'cloud-joined');
  check('7층 join → floor 7 · royale 설정(엘릭서 최대 10 · 자동 충전 2,800ms · 4장 덱 · 프린세스 2 + 킹 1 타워 · 카드 4종)', rjA && rjA.floor === 7 && rjB && rjB.floor === 7 && rjA.royale && rjA.royale.elixirMax === 10 && rjA.royale.elixirRegenMs === 2800 && rjA.royale.deckSize === 4 && rjA.royale.cards.length === 4 && rjA.royale.towers && rjA.royale.towers.princess === 2 && rjA.royale.towers.king === 1, JSON.stringify(rjA && rjA.royale));
  ryA.send({ type: 'cloud-royale-join' });
  const ryWait = await ryA.waitFor((m) => m.type === 'cloud-royale-waiting', 2000);
  ryB.send({ type: 'cloud-royale-join' });
  const ryStA = await ryA.waitFor((m) => m.type === 'cloud-royale-start', 2000);
  const ryStB = await ryB.waitFor((m) => m.type === 'cloud-royale-start', 2000);
  check('같은 방 유저 대전: cloud-royale-waiting → 두 클라이언트 cloud-royale-start (같은 matchId · 서로 다른 side · vsAI false)', Boolean(ryWait) && ryStA && ryStB && ryStA.matchId === ryStB.matchId && ryStA.side !== ryStB.side && ryStA.vsAI === false && ryStB.vsAI === false, JSON.stringify({ a: ryStA && ryStA.side, b: ryStB && ryStB.side }));
  ryA.send({ type: 'cloud-royale-action', action: { type: 'deploy', cardIndex: 0, x: 120, y: 450 } });
  const ryAct = await ryB.waitFor((m) => m.type === 'cloud-royale-action', 2000);
  check('클래시 로얄 유저 대전 배치 릴레이: A action → B cloud-royale-action (deploy · cardIndex 0 · x 120 · y 450)', Boolean(ryAct) && ryAct.action && ryAct.action.type === 'deploy' && ryAct.action.cardIndex === 0 && ryAct.action.x === 120 && ryAct.action.y === 450, JSON.stringify(ryAct && ryAct.action));
  ryA.send({ type: 'cloud-royale-leave' });
  const ryEnd = await ryB.waitFor((m) => m.type === 'cloud-royale-end', 2000);
  check('한쪽이 나가면 상대는 cloud-royale-end (opponent_left · won true)', Boolean(ryEnd) && ryEnd.reason === 'opponent_left' && ryEnd.won === true, JSON.stringify(ryEnd));
  ryA.close(); ryB.close();
  await sleep(150);

  // 7) 8층 닥터 둠 — 무적 보스 · 강력한 공격 · 사망 시 무손실 1층 귀환
  await setCitizen(USERS.A, { tier: 3, totalEarned: 400000, currentFloor: 8, coins: 777777, energy: 100 });
  const f8Ok = await call('POST', '/api/cloud/floor', { body: { floor: 8 }, cookie: ckA });
  check('v5.0.0 tier 3 8층 닥터 둠의 성 입장 → 200 floor 8', f8Ok.status === 200 && f8Ok.json.floor === 8, JSON.stringify(f8Ok.json));
  const da = wsClient('DA', ckA);
  opened.push(da);
  await da.open();
  da.send({ type: 'cloud-join', nickname: '도전A', floor: 8 });
  const djA = await da.waitFor((m) => m.type === 'cloud-joined');
  check('8층 join → doom 설정(닥터 둠 무적 invincible true · noLossOnDeath true · returnFloor 1 · hp 1,000,000 · attackDamage 45 · attackRange 520 · attackCooldownMs 1400)', djA && djA.floor === 8 && djA.doom && djA.doom.invincible === true && djA.doom.noLossOnDeath === true && djA.doom.returnFloor === 1 && djA.doom.hp === 1000000 && djA.doom.attackDamage === 45 && djA.doom.attackRange === 520 && djA.doom.attackCooldownMs === 1400, JSON.stringify(djA && djA.doom));
  da.send({ type: 'cloud-move', x: 3000, y: 1320, floor: 8 });
  await sleep(120);
  da.drain();
  const doomErrP = da.waitFor((m) => m.type === 'cloud-error' && m.code === 'doom_invincible', 2500);
  const doomHitP = da.waitFor((m) => m.type === 'cloud-doom-hit', 2500);
  da.send({ type: 'cloud-attack', aimX: 3000, aimY: 1200 });
  const doomErr = await doomErrP; const doomHit = await doomHitP;
  check('닥터 둠 조준 공격 → cloud-doom-hit(blocked true · invincible true · damage 0) + cloud-error doom_invincible', Boolean(doomHit) && doomHit.blocked === true && doomHit.invincible === true && doomHit.damage === 0 && Boolean(doomErr), JSON.stringify(doomHit && { b: doomHit.blocked, d: doomHit.damage, inv: doomHit.invincible }));
  const doomAtk = await da.waitFor((m) => m.type === 'cloud-doom-attack' && m.targetId === djA.you.id, 4000);
  check('닥터 둠 강력한 공격 패턴(cloud-doom-attack): 45/55/65 데미지 · 무적 상태 · HP 감소', Boolean(doomAtk) && [45, 55, 65].includes(doomAtk.damage) && doomAtk.invincible === true && doomAtk.hp === Math.max(0, doomAtk.hpBefore - doomAtk.damage) && doomAtk.hpBefore > 0 && doomAtk.text !== undefined, JSON.stringify(doomAtk && { d: doomAtk.damage, hp: doomAtk.hp, p: doomAtk.pattern }));
  const doomKill = await da.waitFor((m) => m.type === 'cloud-doom-kill' && m.targetId === djA.you.id, 9000);
  const doomFloor = await da.waitFor((m) => m.type === 'cloud-floor-ok' && m.floor === 1, 3000);
  const citAfterDoom = await citizenOf(ckA);
  check('닥터 둠에게 사망 → cloud-doom-kill(noLoss true · loss 0 · returnFloor 1) · 1층 귀환 · 돈/계급/아이템 손실 없음(coins 777,777 · tier 3 유지)', Boolean(doomKill) && doomKill.noLoss === true && doomKill.loss === 0 && doomKill.returnFloor === 1 && Boolean(doomFloor) && citAfterDoom.coins === 777777 && citAfterDoom.tier === 3 && citAfterDoom.currentFloor === 1, JSON.stringify({ kill: Boolean(doomKill), floor: doomFloor && doomFloor.floor, coins: citAfterDoom.coins, tier: citAfterDoom.tier }));
  da.close();
  await sleep(200);
  // 재시작 검증 기대 상태로 정리
  await setCitizen(USERS.A, { tier: 2, totalEarned: 100000, currentFloor: 2, energy: 100 });
  await sleep(100);

  console.log('\n[서버 재시작 후 영속성]');
  await stopServer(srv);
  srv = await startServer('city-2');
  const health2 = await waitForServer();
  check('restart: /api/health version 5.0.1 + db connected', health2.version === '5.0.1' && health2.db.connected === true);
  const citAfter = await citizenOf(ckA);
  check('restart: citizen keeps tier 2, floor 2 (last floor joined), owned items incl. weapons, equipped accessories/vehicle/home/weapon and totalEarned 100,000', citAfter.tier === 2 && citAfter.currentFloor === 2 && citAfter.owned.some((e) => e.id === 'cap') && citAfter.owned.some((e) => e.id === 'compact') && citAfter.owned.some((e) => e.id === 'studio') && ['combat_knife', 'pistol', 'rifle', 'grenade', 'cloud_jet'].every((id) => citAfter.owned.some((e) => e.id === id)) && citAfter.equipped.vehicle === 'compact' && citAfter.equipped.accessories.includes('cap') && citAfter.equipped.home === 'studio' && citAfter.equipped.weapon === 'cloud_jet' && citAfter.totalEarned === 100000 && citAfter.workSession === null, JSON.stringify(citAfter));
  const rowAfter = await citizenRow(USERS.A);
  check('restart: cloud_citizens row intact in DB (tier 2, vehicle compact, cap, weapon cloud_jet)', rowAfter && rowAfter.tier === 2 && rowAfter.equipped_json.vehicle === 'compact' && rowAfter.equipped_json.accessories.includes('cap') && rowAfter.equipped_json.weapon === 'cloud_jet', JSON.stringify(rowAfter && rowAfter.equipped_json));
  const a4 = wsClient('A4', ckA);
  opened.push(a4);
  await a4.open();
  a4.send({ type: 'cloud-join' });
  const jA4 = await a4.waitFor((m) => m.type === 'cloud-joined');
  check('restart: cloud-join restores the saved floor (2), tier, accessories, vehicle and weapon', jA4 && jA4.floor === 2 && jA4.citizen.tier === 2 && jA4.you.vehicle === 'compact' && jA4.you.weapon === 'cloud_jet' && Array.isArray(jA4.you.accessories) && jA4.you.accessories.includes('cap'), JSON.stringify(jA4 && { floor: jA4.floor, tier: jA4.citizen.tier, veh: jA4.you.vehicle, weapon: jA4.you.weapon, acc: jA4.you.accessories }));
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
    await sql('DELETE FROM cloud_house_invites WHERE owner_id = ANY($1::text[]) OR guest_id = ANY($1::text[])', [ALL_USERS.map((u) => `acct:${u}`)]);
    await sql('DELETE FROM cloud_vaults WHERE owner_id = ANY($1::text[])', [ALL_USERS.map((u) => `acct:${u}`)]);
    await sql('DELETE FROM cloud_citizens WHERE account_id = ANY($1::text[])', [ALL_USERS.map((u) => `acct:${u}`)]);
    await sql('DELETE FROM cloud_avatars WHERE username = ANY($1::text[])', [ALL_USERS]);
    await sql('DELETE FROM sessions WHERE username = ANY($1::text[])', [ALL_USERS]);
    await sql('DELETE FROM accounts WHERE username = ANY($1::text[])', [ALL_USERS]);
  } catch (err) { console.error('cleanup failed:', err.message); }
  try { await pool.end(); } catch (_) {}
}
console.log(`\nRESULT: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
