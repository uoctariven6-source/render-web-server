// 수다방 v4.0 · 구름 도시 경제/상호작용 E2E 테스트 (격리 스키마)
//   - cloud_citizens 테이블(무손실 추가) · 시민 조회/일터(운)/상점/장착/사용/승급/층 이동
//   - 5층 계급 규칙: 1 <= 요청 층 <= tier 만 허용 (tier 1은 2층 차단 403, tier 2는 1·2층 왕래 & 3층 차단,
//     tier 5는 1~5층 모두 자유 왕래)
//   - WebSocket: 같은 층끼리만 이동/말풍선 동기화, cloud-pose(앉기) · cloud-equip(악세서리/차량) ·
//     cloud-floor(층 이동) · cloud-join floor 잠금 검증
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

async function tierRows(username) {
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

let srv = null;
const opened = [];
try {
  console.log('\n[스키마 · 카탈로그 · 게스트]');
  srv = await startServer('city-1');
  const cols = (await sql("SELECT column_name FROM information_schema.columns WHERE table_schema = current_schema() AND table_name = 'cloud_citizens'")).map((r) => r.column_name);
  check('cloud_citizens table created additively with the required columns', ['account_id', 'coins', 'total_earned', 'tier', 'current_floor', 'energy', 'owned_items_json', 'equipped_json', 'updated_at'].every((c) => cols.includes(c)), JSON.stringify(cols));

  const catRes = await call('GET', '/api/cloud/catalog');
  const cat = catRes.json && catRes.json.catalog;
  check('GET /api/cloud/catalog → 6000×3800 world, 5 floors, thresholds 1000/4000/12000/30000', catRes.json.ok && cat.world.width === 6000 && cat.world.height === 3800 && cat.floors.length === 5 && JSON.stringify(cat.thresholds) === JSON.stringify([1000, 4000, 12000, 30000]), JSON.stringify(cat && cat.thresholds));
  check('catalog includes jobs (2 per floor) with luck tiers, and items for food/cafe/mart/accessory/vehicle/home', cat.jobs.length === 10 && cat.luck.length === 6 && ['food', 'cafe', 'mart', 'accessory', 'vehicle', 'home'].every((k) => cat.items.some((i) => i.kind === k)), JSON.stringify({ jobs: cat.jobs.length, luck: cat.luck.length, items: cat.items.length }));
  check('vehicle catalog: 4 cars including compact/sedan/sports/cloud_convertible at 440 speed', cat.items.filter((i) => i.kind === 'vehicle').length === 4 && cat.items.filter((i) => i.kind === 'vehicle').every((i) => i.speed === 440));

  const guestCit = await call('GET', '/api/cloud/citizen');
  check('guest GET /api/cloud/citizen → guest true, default tier 1 / floor 1 / 0 coins', guestCit.status === 200 && guestCit.json.guest === true && guestCit.json.citizen.tier === 1 && guestCit.json.citizen.currentFloor === 1 && guestCit.json.citizen.coins === 0);
  const guestWork = await call('POST', '/api/cloud/work', { body: { job: 'office' } });
  check('guest POST /api/cloud/work → 401 login_required', guestWork.status === 401 && guestWork.json.code === 'login_required');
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

  console.log('\n[시민 초기 상태 · 일터(운) · 쿨다운 · 기력]');
  const cit0 = await call('GET', '/api/cloud/citizen', { cookie: ckA });
  check('new citizen starts at tier 1, floor 1, 0 coins, 100 energy, empty owned/equipped', cit0.json.ok && cit0.json.guest === false && cit0.json.citizen.tier === 1 && cit0.json.citizen.currentFloor === 1 && cit0.json.citizen.coins === 0 && cit0.json.citizen.totalEarned === 0 && cit0.json.citizen.energy === 100 && cit0.json.citizen.owned.length === 0 && cit0.json.citizen.equipped.accessories.length === 0 && cit0.json.citizen.nextTierAt === 1000);

  const w1 = await call('POST', '/api/cloud/work', { body: { job: 'office' }, cookie: ckA });
  const r1 = w1.json && w1.json.result;
  const luckIds = ['mishap', 'normal', 'good', 'great', 'jackpot', 'fever'];
  check('POST /api/cloud/work (office) returns base + luck roll + bonus + total', w1.status === 200 && w1.json.ok && r1 && r1.job === 'office' && r1.base === 45 && r1.floorMult === 1 && luckIds.includes(r1.luck.id) && typeof r1.total === 'number' && r1.total === r1.amount + r1.bonus && r1.amount === Math.round(45 * 1 * r1.luck.mult * r1.buffMult), JSON.stringify(r1));
  check('work deducts energy (8) and pays coins (coins = totalEarned = total)', w1.json.citizen.energy === 92 && w1.json.citizen.coins === r1.total && w1.json.citizen.totalEarned === r1.total && w1.json.citizen.nextTierAt === 1000, JSON.stringify(w1.json.citizen));
  const wCd = await call('POST', '/api/cloud/work', { body: { job: 'office' }, cookie: ckA });
  check('second work right away is rate-limited by cooldown (429 work_cooldown)', wCd.status === 429 && wCd.json.code === 'work_cooldown' && wCd.json.retryAfterMs > 0, JSON.stringify(wCd.json));
  await sleep(850);
  const wWrong = await call('POST', '/api/cloud/work', { body: { job: 'tech' }, cookie: ckA });
  check('floor 3 job (tech) refused while standing on floor 1 (400 job_wrong_floor)', wWrong.status === 400 && wWrong.json.code === 'job_wrong_floor' && wWrong.json.requiredFloor === 3, JSON.stringify(wWrong.json));
  const wBad = await call('POST', '/api/cloud/work', { body: { job: 'astronaut' }, cookie: ckA });
  check('unknown job → 404 unknown_job', wBad.status === 404 && wBad.json.code === 'unknown_job');

  // luck distribution + coin accumulation over repeated work (with food top-ups)
  let expectedCoins = w1.json.citizen.coins;
  const seenLuck = new Set([r1.luck.id]);
  let totals = [r1.total];
  let foodBought = 0;
  for (let i = 0; i < 16; i += 1) {
    await sleep(850);
    let citNow = (await call('GET', '/api/cloud/citizen', { cookie: ckA })).json.citizen;
    if (citNow.energy < 12) {
      // eat a snack to refill energy (buy → use)
      const buy = await call('POST', '/api/cloud/buy', { body: { itemId: 'energy_drink' }, cookie: ckA });
      if (buy.status === 200) {
        expectedCoins -= buy.json.cost;
        const use = await call('POST', '/api/cloud/use-item', { body: { itemId: 'energy_drink' }, cookie: ckA });
        if (use.status === 200) foodBought += 1;
      }
    }
    const w = await call('POST', '/api/cloud/work', { body: { job: 'office' }, cookie: ckA });
    if (w.status !== 200) { check(`work loop #${i} succeeded`, false, JSON.stringify(w.json)); break; }
    expectedCoins += w.json.result.total;
    seenLuck.add(w.json.result.luck.id);
    totals.push(w.json.result.total);
  }
  const citAfterLoop = (await call('GET', '/api/cloud/citizen', { cookie: ckA })).json.citizen;
  check('luck mechanic produces varied outcomes (>= 2 distinct luck tiers across 17 works)', seenLuck.size >= 2 && new Set(totals).size >= 2, JSON.stringify({ seen: Array.from(seenLuck), totals: totals.slice(0, 8) }));
  check('coins after the work loop equal the sum of all payouts (minus food top-ups)', citAfterLoop.coins === expectedCoins, `${citAfterLoop.coins} vs ${expectedCoins}`);
  check('totalEarned grew past coins spent on food and energy stayed within 0..100', citAfterLoop.totalEarned >= 1000 && citAfterLoop.energy >= 0 && citAfterLoop.energy <= 100, JSON.stringify({ totalEarned: citAfterLoop.totalEarned, energy: citAfterLoop.energy, foodBought }));
  check('working long enough unlocks tier-up (canTierUp true at 1000+ totalEarned)', citAfterLoop.canTierUp === true && citAfterLoop.totalEarned >= 1000, JSON.stringify({ totalEarned: citAfterLoop.totalEarned }));

  console.log('\n[상점 · 장착 · 사용 · 휴식]');
  await setCitizen(USERS.A, { coins: 20000, totalEarned: 0, energy: 100, tier: 1, currentFloor: 1 });
  const buyCap = await call('POST', '/api/cloud/buy', { body: { itemId: 'cap' }, cookie: ckA });
  check('buy accessory cap (300) deducts coins and adds to owned_items_json', buyCap.status === 200 && buyCap.json.cost === 300 && buyCap.json.citizen.coins === 19700 && buyCap.json.citizen.owned.some((e) => e.id === 'cap' && e.qty === 1), JSON.stringify(buyCap.json.citizen && buyCap.json.citizen.owned));
  const dbRow1 = await tierRows(USERS.A);
  check('cloud_citizens row persists coins/owned JSONB in Postgres', dbRow1 && dbRow1.coins === 19700 && Array.isArray(dbRow1.owned_items_json) && dbRow1.owned_items_json.some((e) => e.id === 'cap'), JSON.stringify(dbRow1 && dbRow1.owned_items_json));
  const buyCap2 = await call('POST', '/api/cloud/buy', { body: { itemId: 'cap' }, cookie: ckA });
  check('buying the same unique accessory again → 409 already_owned', buyCap2.status === 409 && buyCap2.json.code === 'already_owned');
  const buyDrinks = await call('POST', '/api/cloud/buy', { body: { itemId: 'energy_drink', qty: 2 }, cookie: ckA });
  check('buy consumables with qty 2 → cost 200, qty 2 stacked', buyDrinks.status === 200 && buyDrinks.json.cost === 200 && buyDrinks.json.citizen.coins === 19500 && buyDrinks.json.citizen.owned.some((e) => e.id === 'energy_drink' && e.qty === 2));
  const buyLocked = await call('POST', '/api/cloud/buy', { body: { itemId: 'sports' }, cookie: ckA });
  check('tier-locked item (sports car, minTier 3) refused for tier 1 → 403 tier_locked', buyLocked.status === 403 && buyLocked.json.code === 'tier_locked' && buyLocked.json.requiredTier === 3);
  const buyUnknown = await call('POST', '/api/cloud/buy', { body: { itemId: 'spaceship' }, cookie: ckA });
  check('unknown item → 404 unknown_item', buyUnknown.status === 404 && buyUnknown.json.code === 'unknown_item');
  await setCitizen(USERS.A, { coins: 50 });
  const buyPoor = await call('POST', '/api/cloud/buy', { body: { itemId: 'crown' }, cookie: ckA });
  check('not enough coins → 400 insufficient_coins', buyPoor.status === 400 && buyPoor.json.code === 'insufficient_coins', JSON.stringify(buyPoor.json));
  await setCitizen(USERS.A, { coins: 20000 });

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
  check('buy home studio (800)', buyHome.status === 200 && buyHome.json.citizen.owned.some((e) => e.id === 'studio'));
  const eqHome = await call('POST', '/api/cloud/equip', { body: { type: 'home', itemId: 'studio' }, cookie: ckA });
  check('set studio as my home → equipped.home studio', eqHome.status === 200 && eqHome.json.equipped.home === 'studio');
  await setCitizen(USERS.A, { energy: 15 });
  const rest1 = await call('POST', '/api/cloud/use-item', { body: { rest: true }, cookie: ckA });
  check('resting at my home restores energy to 100', rest1.status === 200 && rest1.json.rested === true && rest1.json.citizen.energy === 100 && rest1.json.energyGained === 85, JSON.stringify(rest1.json));
  const rest2 = await call('POST', '/api/cloud/use-item', { body: { rest: true }, cookie: ckA });
  check('resting again right away → 429 rest_cooldown', rest2.status === 429 && rest2.json.code === 'rest_cooldown');

  // food buff applies to the next work
  const buySoup = await call('POST', '/api/cloud/buy', { body: { itemId: 'steak' }, cookie: ckA });
  const useSteak = await call('POST', '/api/cloud/use-item', { body: { itemId: 'steak' }, cookie: ckA });
  check('eating 황금 스테이크 grants work buff ×1.4 (3 uses)', buySoup.status === 200 && useSteak.status === 200 && useSteak.json.citizen.equipped.buffs.workMult === 1.4 && useSteak.json.citizen.equipped.buffs.workUses >= 2, JSON.stringify(useSteak.json.citizen && useSteak.json.citizen.equipped.buffs));
  await sleep(850);
  const wBuff = await call('POST', '/api/cloud/work', { body: { job: 'logistics' }, cookie: ckA });
  check('buffed work applies ×1.4 to the payout and consumes one buff use', wBuff.status === 200 && wBuff.json.result.buffMult === 1.4 && wBuff.json.result.amount === Math.round(55 * 1 * wBuff.json.result.luck.mult * 1.4) && wBuff.json.citizen.equipped.buffs.workUses === useSteak.json.citizen.equipped.buffs.workUses - 1, JSON.stringify(wBuff.json.result));

  console.log('\n[계급 승급 · 5층 출입 규칙 (1 <= 층 <= tier)]');
  await setCitizen(USERS.A, { totalEarned: 999, tier: 1, currentFloor: 1, energy: 100 });
  const upTooEarly = await call('POST', '/api/cloud/tier-up', { cookie: ckA });
  check('tier-up below threshold → 400 not_enough_earned (required 1000)', upTooEarly.status === 400 && upTooEarly.json.code === 'not_enough_earned' && upTooEarly.json.required === 1000);
  await setCitizen(USERS.A, { totalEarned: 1000 });
  const up1 = await call('POST', '/api/cloud/tier-up', { cookie: ckA });
  check('tier-up at 1000 totalEarned → tier 2, floor 2 unlocked', up1.status === 200 && up1.json.tier === 2 && up1.json.citizen.tier === 2 && up1.json.citizen.currentFloor === 2 && up1.json.citizen.nextTierAt === 4000, JSON.stringify(up1.json.citizen));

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

  // tier 5 (C): after enough totalEarned, climb to 5 and roam all floors 1..5
  await setCitizen(USERS.C, { totalEarned: 30000, tier: 1, currentFloor: 1 });
  const climbs = [];
  for (let i = 0; i < 4; i += 1) climbs.push(await call('POST', '/api/cloud/tier-up', { cookie: ckC }));
  check('4 tier-ups with 30000 totalEarned reach tier 5 (unlocked floors 2·3·4·5)', climbs.every((r) => r.status === 200) && climbs[3].json.tier === 5, JSON.stringify(climbs.map((r) => r.json.tier)));
  const cUpMax = await call('POST', '/api/cloud/tier-up', { cookie: ckC });
  check('tier-up at tier 5 → 400 max_tier', cUpMax.status === 400 && cUpMax.json.code === 'max_tier');
  const cFloors = {};
  for (const n of [5, 3, 1, 4, 2, 5, 1]) {
    const r = await call('POST', '/api/cloud/floor', { body: { floor: n }, cookie: ckC });
    cFloors[n] = r.status === 200 && r.json.floor === n;
  }
  check('tier 5 citizen roams every floor 1..5 freely (5→3→1→4→2→5→1)', Object.values(cFloors).every(Boolean), JSON.stringify(cFloors));

  console.log('\n[WebSocket · 같은 층 동기화 · 앉기 · 악세서리/차량 · 층 이동]');
  // A currently stored floor 2 (from HTTP tier-up), tier 2; B tier 1 floor 1. Put A on floor 1 for a shared room.
  await call('POST', '/api/cloud/floor', { body: { floor: 1 }, cookie: ckA });
  const a = wsClient('A', ckA); const b = wsClient('B', ckB);
  opened.push(a, b);
  await a.open(); await b.open();
  a.send({ type: 'cloud-join', nickname: '시민A' });
  const jA = await a.waitFor((m) => m.type === 'cloud-joined');
  b.send({ type: 'cloud-join', nickname: '시민B' });
  const jB = await b.waitFor((m) => m.type === 'cloud-joined');
  check('cloud-joined carries floor + citizen (tier · unlockedFloors)', jA && jA.floor === 1 && jA.citizen.tier === 2 && JSON.stringify(jA.citizen.unlockedFloors) === JSON.stringify([1, 2]) && jB && jB.floor === 1 && jB.citizen.tier === 1, JSON.stringify(jA && { floor: jA.floor, tier: jA.citizen.tier, unlocked: jA.citizen.unlockedFloors }));
  const bSeesOnJoin = Array.isArray(jB.participants) ? jB.participants.find((p) => p.id === `acct:${USERS.A}`) : null;
  check('floor 1 participants for B include A with tier 2, equipped accessory cap and no vehicle', bSeesOnJoin && Array.isArray(bSeesOnJoin.accessories) && bSeesOnJoin.accessories.includes('cap') && bSeesOnJoin.vehicle === null && bSeesOnJoin.tier === 2 && bSeesOnJoin.floor === 1, JSON.stringify(bSeesOnJoin));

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
  check('/api/cloud/info exposes sitting state (null after standing up)', bInfo && bInfo.sitting === null && 'sitting' in bInfo && 'vehicle' in bInfo && 'accessories' in bInfo && 'floor' in bInfo, JSON.stringify(bInfo));

  // vehicle + accessory via HTTP equip → realtime cloud-equip to peer
  const buyCar = await call('POST', '/api/cloud/buy', { body: { itemId: 'compact' }, cookie: ckA });
  check('buy compact car (1200) with the test coins', buyCar.status === 200 && buyCar.json.citizen.owned.some((e) => e.id === 'compact'), JSON.stringify(buyCar.json.error || ''));
  a.drain(); b.drain();
  const ride = await call('POST', '/api/cloud/equip', { body: { type: 'vehicle', itemId: 'compact' }, cookie: ckA });
  const eqEvent = await b.waitFor((m) => m.type === 'cloud-equip' && m.id === `acct:${USERS.A}`);
  check('POST /api/cloud/equip (vehicle) → peer on the same floor receives cloud-equip with vehicle compact', ride.status === 200 && ride.json.equipped.vehicle === 'compact' && eqEvent && eqEvent.vehicle === 'compact' && Array.isArray(eqEvent.accessories) && eqEvent.accessories.includes('cap'), JSON.stringify(eqEvent));
  const offCar = await call('POST', '/api/cloud/equip', { body: { type: 'vehicle', itemId: null }, cookie: ckA });
  const eqEvent2 = await b.waitFor((m) => m.type === 'cloud-equip' && m.id === `acct:${USERS.A}` && m.vehicle === null);
  check('exiting the vehicle broadcasts vehicle null to peers', offCar.status === 200 && offCar.json.equipped.vehicle === null && Boolean(eqEvent2));
  // wrong floor equip must not reach peers on another floor (later after A moves up)

  // floor switching via WS + floor-scoped broadcast
  a.drain(); b.drain();
  a.send({ type: 'cloud-floor', floor: 2 });
  const fOk = await a.waitFor((m) => m.type === 'cloud-floor-ok');
  const leftB = await b.waitFor((m) => m.type === 'cloud-left' && m.id === `acct:${USERS.A}`);
  check('WS cloud-floor to unlocked floor 2 → cloud-floor-ok with floor 2 participants, peers on floor 1 get cloud-left', fOk && fOk.floor === 2 && fOk.participants.every((p) => p.floor === 2) && fOk.count === 1 && Boolean(leftB), JSON.stringify(fOk && { floor: fOk.floor, count: fOk.count }));
  a.drain(); b.drain();
  b.send({ type: 'cloud-move', x: 3100, y: 1900, floor: 1 });
  const leaked = await a.waitFor((m) => m.type === 'cloud-move', 600);
  check('floor-scoped broadcast: B on floor 1 moving is NOT delivered to A on floor 2', leaked === undefined);
  // A on floor 2 moves; B on floor 1 must not see it
  a.send({ type: 'cloud-move', x: 3000, y: 1650, floor: 2 });
  await sleep(80);
  const leaked2 = await b.waitFor((m) => m.type === 'cloud-move' && m.id === `acct:${USERS.A}`, 500);
  check('A on floor 2 moving is NOT delivered to B on floor 1', leaked2 === undefined);
  // B (tier 1) cannot switch to floor 2 via WS
  b.send({ type: 'cloud-floor', floor: 2 });
  const bLock = await b.waitFor((m) => m.type === 'cloud-error' && m.code === 'floor_locked');
  check('WS cloud-floor: tier 1 citizen trying floor 2 → cloud-error floor_locked', Boolean(bLock));
  // A (tier 2) cannot jump to floor 3 via WS
  a.send({ type: 'cloud-floor', floor: 3 });
  const aLock = await a.waitFor((m) => m.type === 'cloud-error' && m.code === 'floor_locked');
  check('WS cloud-floor: tier 2 citizen trying floor 3 → cloud-error floor_locked', Boolean(aLock));
  // cloud-move with a mismatched/locked floor is rejected
  b.send({ type: 'cloud-move', x: 100, y: 100, floor: 4 });
  const mMoveLock = await b.waitFor((m) => m.type === 'cloud-error' && m.code === 'floor_locked');
  check('WS cloud-move tagged with a locked floor → cloud-error floor_locked', Boolean(mMoveLock));

  // equip on floor 2 must not reach peers on floor 1
  b.drain(); a.drain();
  const eqFloor2 = await call('POST', '/api/cloud/equip', { body: { type: 'vehicle', itemId: 'compact' }, cookie: ckA });
  const eqLeak = await b.waitFor((m) => m.type === 'cloud-equip', 600);
  check('cloud-equip stays on the same floor (A on floor 2 equipping does not reach B on floor 1)', eqFloor2.status === 200 && eqLeak === undefined);

  // A returns to floor 1 via WS → gets joined, B gets peer-joined with refreshed equipped state
  a.drain(); b.drain();
  a.send({ type: 'cloud-floor', floor: 1 });
  const backOk = await a.waitFor((m) => m.type === 'cloud-floor-ok' && m.floor === 1);
  const bSeesA = await b.waitFor((m) => m.type === 'cloud-peer-joined' && m.participant.id === `acct:${USERS.A}`);
  check('A moves back down to floor 1 (tier 2 → floor 1 allowed) and B sees the refreshed citizen (vehicle compact)', backOk && bSeesA && bSeesA.participant.vehicle === 'compact' && bSeesA.participant.tier === 2, JSON.stringify(bSeesA && bSeesA.participant));

  // full-room cloud-join with locked floor is rejected
  const b2 = wsClient('B2', ckB);
  opened.push(b2);
  await b2.open();
  b2.send({ type: 'cloud-join', nickname: '시민B', floor: 2 });
  const joinLock = await b2.waitFor((m) => m.type === 'cloud-error' && m.code === 'floor_locked');
  check('cloud-join requesting a locked floor (tier 1 → floor 2) is rejected with cloud-error floor_locked', Boolean(joinLock));
  b2.close();
  // join for tier 2 account on floor 2 is allowed when requested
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
  check('restart: /api/health version 4.0.1 + db connected', health2.version === '4.0.1' && health2.db.connected === true);
  const citAfter = (await call('GET', '/api/cloud/citizen', { cookie: ckA })).json.citizen;
  check('restart: citizen keeps tier 2, floor 2 (last floor joined), owned items, equipped accessories/vehicle/home and totalEarned', citAfter.tier === 2 && citAfter.currentFloor === 2 && citAfter.owned.some((e) => e.id === 'cap') && citAfter.owned.some((e) => e.id === 'compact') && citAfter.owned.some((e) => e.id === 'studio') && citAfter.equipped.vehicle === 'compact' && citAfter.equipped.accessories.includes('cap') && citAfter.equipped.home === 'studio' && citAfter.totalEarned === 1000, JSON.stringify(citAfter));
  const rowAfter = await tierRows(USERS.A);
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
