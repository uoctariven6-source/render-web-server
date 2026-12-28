// 수다방 v4.0 · 5층 구름 도시 빌더 (6000×3800) — 한 층의 도시를 통째로 만듭니다.
// v4.4.0: 6층 「천상 궁전」 신설 — 하늘/황금 대리석·네온/크리스탈 랜드마크 · 천상 레스토랑 · 천상 부티크(스킨) ·
//   천상 주거(억 단위 저택) · 귀족 금고(8개 금고 슬롯) · 구름 코인 거래소 · 황금 궁전 · 크리스탈 정원
// v4.3.0: 19번째 장소 「무기 매장 (2F+)」 — 공원 블록을 나눠 배치 · 3D 진열대(칼·총·폭탄·전투기) · 1층 잠금 안내
// 대로·사거리·횡단보도·가로수·가로등·신호등, 높은 천장의 오픈형 건물,
// 실제로 앉을 수 있는 좌석(seat), 클릭/근접 상호작용 지점(interact)을 모두 등록합니다.
import {
  THREE, G, mat, sph, box, cyl, cone, torus, octa, makeLabelSprite, Batcher
} from '/cloud-kit.js';
import { buildAvatar, buildVehicle, buildWeapon, AVATAR_SCALE, normalizeAvatarCfg } from '/cloud-avatar.js';

export const WORLD_W = 6000;
export const WORLD_H = 3800;
export const CITY_CENTER = { x: 3000, y: 1900 };
export const FLOOR_Y = 4.4; // 건물 내부 바닥(월드 Y)

// ---------------------------------------------------------------------------
// 5개 층 테마 팔레트 (낮 색감) — 밤 테마는 cloud-3d.js 의 NIGHT 와 섞입니다.
// ---------------------------------------------------------------------------
export const FLOOR_PALETTES = [
  null,
  {
    id: 'day', name: '1층 · 구름 광장', accent: '#3b5bdb', roof: '#6b8cff', trim: '#ffffff',
    ground: '#ded8f5', road: '#8b91b8', lane: '#fff7d6', sidewalk: '#f5f2ff', block: '#efeaff',
    grass: '#9fe0b2', leaf: '#5fc986', leaf2: '#8fe3a6', trunk: '#8a6a52', water: '#8fd3ff',
    wall: '#fff8f2', wall2: '#ffe9d6', wall3: '#e8f1ff', glass: '#bfe4ff', counter: '#f6d7b8', table: '#fff0dc', chair: '#7c9bff',
    skyTop: '#4f9bff', skyMid: '#a9d9ff', skyBot: '#ffe2cc', fog: '#c4e2ff', fogNear: 2600, fogFar: 8200,
    hemiSky: '#eef6ff', hemiGround: '#ffc3a8', hemiI: 0.56, key: '#ffefd2', keyI: 1.5, keyPos: [520, 760, 420],
    fill: '#a9c8ff', fillI: 0.38, rim: '#ffc6e6', rimI: 0.42, exposure: 0.9, sun: 1, moon: 0, stars: 0
  },
  {
    id: 'mint', name: '2층 · 민트 가든', accent: '#17997a', roof: '#34c39b', trim: '#f4fffb',
    ground: '#d3f2e6', road: '#7fa8a0', lane: '#fffbe6', sidewalk: '#ecfff7', block: '#e2f8ee',
    grass: '#86ddb3', leaf: '#3fc191', leaf2: '#77e2ba', trunk: '#7a6552', water: '#7fe0e6',
    wall: '#f6fffb', wall2: '#d9f7ea', wall3: '#e2f4ff', glass: '#bff2e6', counter: '#e8dcc0', table: '#f2fff8', chair: '#38b896',
    skyTop: '#2fa0c8', skyMid: '#9fe8e0', skyBot: '#e6ffe9', fog: '#c6f2ea', fogNear: 2600, fogFar: 8400,
    hemiSky: '#ecfff8', hemiGround: '#c8f0d8', hemiI: 0.58, key: '#f4ffe8', keyI: 1.45, keyPos: [480, 780, 380],
    fill: '#9fe6d8', fillI: 0.36, rim: '#c6ffe6', rimI: 0.4, exposure: 0.9, sun: 1, moon: 0, stars: 0
  },
  {
    id: 'sunset', name: '3층 · 노을 타운', accent: '#e06b2d', roof: '#ff9b54', trim: '#fff5e6',
    ground: '#f5dfc8', road: '#a88f86', lane: '#fff2cf', sidewalk: '#fff1e2', block: '#fbe7d4',
    grass: '#e8c97a', leaf: '#f0a34a', leaf2: '#ffcd7a', trunk: '#8a6248', water: '#ffc98a',
    wall: '#fff7ee', wall2: '#ffe2c4', wall3: '#ffeede', glass: '#ffe0b8', counter: '#e8c8a0', table: '#fff3e2', chair: '#f08a4b',
    skyTop: '#3d4f9e', skyMid: '#f2895f', skyBot: '#ffe2a8', fog: '#ffcaa0', fogNear: 2500, fogFar: 8200,
    hemiSky: '#ffe9d0', hemiGround: '#b07a66', hemiI: 0.54, key: '#ffd9a8', keyI: 1.6, keyPos: [-460, 620, 420],
    fill: '#ffb78a', fillI: 0.36, rim: '#ffe066', rimI: 0.46, exposure: 0.92, sun: 1, moon: 0, stars: 0.15
  },
  {
    id: 'rose', name: '4층 · 로즈 힐', accent: '#c53f7a', roof: '#f26aa0', trim: '#fff2f7',
    ground: '#f4d9e8', road: '#9c8598', lane: '#fff0f6', sidewalk: '#fff0f7', block: '#fae3ef',
    grass: '#f0bfd4', leaf: '#e86a9c', leaf2: '#ff9ec4', trunk: '#8a5f6a', water: '#ffb8d8',
    wall: '#fff7fb', wall2: '#ffdcea', wall3: '#f2e6ff', glass: '#ffd0e4', counter: '#e8c8d4', table: '#fff2f8', chair: '#e86a9c',
    skyTop: '#5a3a8e', skyMid: '#d98bc0', skyBot: '#ffe0ec', fog: '#ecc0dc', fogNear: 2500, fogFar: 8200,
    hemiSky: '#fff0f8', hemiGround: '#b088a6', hemiI: 0.54, key: '#ffe4f0', keyI: 1.5, keyPos: [460, 700, -380],
    fill: '#e0b0ff', fillI: 0.38, rim: '#ffd9a8', rimI: 0.42, exposure: 0.92, sun: 0.85, moon: 0.25, stars: 0.35
  },
  {
    id: 'starlight', name: '5층 · 별빛 스카이', accent: '#c9a227', roof: '#ffd76a', trim: '#fffbe8',
    ground: '#2c3260', road: '#4a518c', lane: '#ffe9a8', sidewalk: '#3a4282', block: '#333a72',
    grass: '#3f7f8f', leaf: '#6fd4c8', leaf2: '#a8f0e6', trunk: '#6a5f86', water: '#7fb8ff',
    wall: '#3d4488', wall2: '#524a9e', wall3: '#2a3168', glass: '#9fc4ff', counter: '#6a68b8', table: '#4a52a0', chair: '#ffd76a',
    skyTop: '#060b24', skyMid: '#1a2358', skyBot: '#4a3a8a', fog: '#1c2458', fogNear: 2700, fogFar: 8600,
    hemiSky: '#9fb0ff', hemiGround: '#3a3a7a', hemiI: 0.6, key: '#ffe9b0', keyI: 1.45, keyPos: [420, 760, 320],
    fill: '#7a8cff', fillI: 0.42, rim: '#ffd76a', rimI: 0.5, exposure: 0.96, sun: 0.5, moon: 0.9, stars: 0.9
  },
  // v4.4.0: 6층 · 천상 궁전 — 황금 대리석 바닥 · 하늘빛 크리스털 · 금빛 네온 랜드마크
  {
    id: 'celestial', name: '6층 · 천상 궁전', accent: '#ffd24d', roof: '#ffe08a', trim: '#fffbe8',
    ground: '#f4e8cf', road: '#c9a75c', lane: '#fff6d6', sidewalk: '#fff8e8', block: '#faf0da',
    grass: '#c8ece4', leaf: '#7fe6d6', leaf2: '#c4f8ee', trunk: '#b8905a', water: '#a8e8ff',
    wall: '#fffaf0', wall2: '#ffeec4', wall3: '#eaf4ff', glass: '#ffe9a8', counter: '#ffe3a0', table: '#fff5dc', chair: '#e8b84a',
    skyTop: '#1a0e4a', skyMid: '#7a55c8', skyBot: '#ffe0a8', fog: '#f0dcff', fogNear: 2800, fogFar: 9200,
    hemiSky: '#fff6e0', hemiGround: '#d9b978', hemiI: 0.64, key: '#fff0c8', keyI: 1.55, keyPos: [420, 840, 360],
    fill: '#c8b8ff', fillI: 0.42, rim: '#ffd76a', rimI: 0.58, exposure: 0.96, sun: 0.8, moon: 0.45, stars: 0.55
  },
  // v5.0.0: 7층 · 클래시 아레나 — 왕실 잔디 아레나 · 파란/빨간 진영
  {
    id: 'royale', name: '7층 · 클래시 아레나', accent: '#3b7bdb', roof: '#5b9bff', trim: '#fff8e8',
    ground: '#e6d9a8', road: '#b8a468', lane: '#fff4c8', sidewalk: '#f5ecc8', block: '#efe2b0',
    grass: '#7fd68e', leaf: '#4fc47a', leaf2: '#9be8a8', trunk: '#8a6a52', water: '#6fc8ff',
    wall: '#fff6e0', wall2: '#ffe4b8', wall3: '#e6f0ff', glass: '#bfe4ff', counter: '#e8d0a0', table: '#fff0d0', chair: '#3b7bdb',
    skyTop: '#2e5fc0', skyMid: '#8fc4ff', skyBot: '#ffe8c4', fog: '#cfe4ff', fogNear: 2800, fogFar: 9000,
    hemiSky: '#f0f8ff', hemiGround: '#c8b878', hemiI: 0.62, key: '#fff4d8', keyI: 1.55, keyPos: [460, 820, 360],
    fill: '#9fc8ff', fillI: 0.4, rim: '#ffd76a', rimI: 0.48, exposure: 0.95, sun: 0.85, moon: 0.35, stars: 0.4
  },
  // v5.0.0: 8층 · 닥터 둠의 성 — 불길한 녹색 마법 불꽃 · 검은 철성
  {
    id: 'doom', name: '8층 · 닥터 둠의 성', accent: '#4fd18b', roof: '#3a7a5a', trim: '#b8ffd8',
    ground: '#2a2c3a', road: '#44485f', lane: '#8fe0a8', sidewalk: '#3a3d52', block: '#333648',
    grass: '#3a5550', leaf: '#4f8f7a', leaf2: '#7fc8a8', trunk: '#4a4458', water: '#6fe0a8',
    wall: '#3a3f55', wall2: '#4a5068', wall3: '#2a2e42', glass: '#8fe0b8', counter: '#4a5268', table: '#3f4560', chair: '#4fd18b',
    skyTop: '#0a0c18', skyMid: '#39304a', skyBot: '#5a5a3a', fog: '#2a2f3a', fogNear: 2500, fogFar: 8000,
    hemiSky: '#b8c8c0', hemiGround: '#3a4a40', hemiI: 0.52, key: '#c8ffd8', keyI: 1.35, keyPos: [300, 760, 300],
    fill: '#6fb890', fillI: 0.35, rim: '#4fd18b', rimI: 0.6, exposure: 0.92, sun: 0.25, moon: 0.75, stars: 0.85
  }
];

export const FLOOR_JOBS = [
  null,
  [{ id: 'office', name: '구름 오피스' }, { id: 'logistics', name: '물류센터' }],
  [{ id: 'finance', name: '클라우드 금융' }, { id: 'boutique', name: '부티크' }],
  [{ id: 'tech', name: '테크 랩' }, { id: 'design', name: '디자인 스튜디오' }],
  [{ id: 'gallery', name: '아트 갤러리' }, { id: 'law', name: '하늘 법무법인' }],
  [{ id: 'council', name: '하늘 의회' }, { id: 'venture', name: '벤처 캐피탈' }],
  null // v4.4.0: 6층 천상 궁전 — 일터 대신 귀족 금고·코인 거래소·초호화 상점
];

export const CITY_BLOCKS = [
  { id: 'restaurant', name: '구름 식당', wx: 735, wy: 440, w: 1160, d: 640, h: 224, kind: 'restaurant' },
  { id: 'mart', name: '구름 마트', wx: 2250, wy: 440, w: 1180, d: 640, h: 214, kind: 'mart' },
  { id: 'accessory', name: '악세서리 상점', wx: 3750, wy: 440, w: 1160, d: 640, h: 214, kind: 'accessory' },
  { id: 'cafe', name: '구름 카페', wx: 5265, wy: 420, w: 1080, d: 600, h: 206, kind: 'cafe' },
  { id: 'workA', name: '일터 A', wx: 735, wy: 1425, w: 1160, d: 640, h: 262, kind: 'work', jobSlot: 0 },
  // v4.3.0: 공원 블록을 나눠 서쪽에 구름 공원(740), 동쪽에 19번째 장소 무기 매장(520)을 배치
  { id: 'park', name: '구름 공원', wx: 1970, wy: 1425, w: 740, d: 740, kind: 'park' },
  { id: 'weapon', name: '무기 매장', wx: 2630, wy: 1425, w: 520, d: 640, h: 218, kind: 'weapon' },
  { id: 'dealer', name: '자동차 전시장', wx: 3750, wy: 1425, w: 1160, d: 640, h: 200, kind: 'dealer' },
  { id: 'workB', name: '일터 B', wx: 5265, wy: 1425, w: 1160, d: 640, h: 244, kind: 'work', jobSlot: 1 },
  { id: 'sports', name: '구름 운동장', wx: 735, wy: 2375, w: 1300, d: 740, kind: 'sports' },
  { id: 'housing', name: '주거 단지', wx: 2250, wy: 2375, w: 1300, d: 740, kind: 'housing' },
  { id: 'library', name: '구름 도서관', wx: 3750, wy: 2375, w: 1160, d: 640, h: 206, kind: 'library' },
  { id: 'towers', name: '구름 타워', wx: 5265, wy: 2375, w: 1200, d: 700, kind: 'towers' },
  { id: 'garden', name: '구름 정원', wx: 735, wy: 3340, w: 1300, d: 740, kind: 'garden' },
  { id: 'farm', name: '구름 농장', wx: 2250, wy: 3340, w: 1300, d: 740, kind: 'farm' },
  { id: 'casino', name: '구름 도박장', wx: 3460, wy: 3340, w: 620, d: 700, h: 218, kind: 'casino' },
  { id: 'parking', name: '구름 주차장', wx: 4130, wy: 3340, w: 560, d: 700, kind: 'parking' },
  { id: 'hotel', name: '구름 호텔', wx: 4955, wy: 3340, w: 580, d: 700, kind: 'hotel' },
  // v4.2.0: 18번째 장소 — 구름 결투장 (호텔 옆 블록을 나눠 배치, 도로·다른 블록과 겹치지 않음)
  { id: 'arena', name: '구름 결투장', wx: 5560, wy: 3340, w: 590, d: 700, kind: 'arena' }
];
// v4.2.0: 결투장 전투 경계 (무대 사각 링 380×380) — server.js CLOUD_ARENA 와 같은 값
export const ARENA = { id: 'arena', x: 5560, y: 3340, w: 590, d: 700, halfW: 190, halfD: 190 };
export function inArena(wx, wy) {
  return Math.abs(Number(wx) - ARENA.x) <= ARENA.halfW && Math.abs(Number(wy) - ARENA.y) <= ARENA.halfD;
}
// v4.3.0: 2층 이상 전용 무기 매장 — 1층에서는 잠금 안내만 표시됩니다.
export const WEAPON_SHOP = { id: 'weapon', minFloor: 2, name: '무기 매장' };

// v4.4.0: 6층 천상 궁전 전용 블록 (server.js CLOUD_VAULT.slots·CLOUD_ITEMS shop 값과 일치)
export const CITY_BLOCKS_6F = [
  { id: 'skydining', name: '천상 레스토랑', wx: 735, wy: 440, w: 1160, d: 640, h: 250, kind: 'sky_dining' },
  { id: 'skyboutique', name: '천상 부티크', wx: 2250, wy: 440, w: 1180, d: 640, h: 244, kind: 'sky_boutique' },
  { id: 'skyhousing', name: '천상 주거', wx: 3750, wy: 440, w: 1160, d: 640, h: 240, kind: 'sky_housing' },
  { id: 'skyvault', name: '귀족 금고', wx: 735, wy: 1425, w: 1160, d: 640, h: 270, kind: 'vault' },
  { id: 'coin', name: '구름 코인 거래소', wx: 3750, wy: 1425, w: 1160, d: 640, h: 240, kind: 'coin' },
  { id: 'palace', name: '황금 궁전', wx: 5265, wy: 1425, w: 1160, d: 640, h: 320, kind: 'palace' },
  { id: 'crystal', name: '크리스탈 정원', wx: 735, wy: 2375, w: 1300, d: 740, kind: 'crystal' },
  // v5.0.0: 6층 옆 매우매우 거대하고 화려한 뽑기 건물 (1회 500,000원)
  { id: 'gacha', name: '천상 뽑기 성', wx: 2900, wy: 2375, w: 1500, d: 740, h: 420, kind: 'gacha' }
];
// v5.0.0: 7층 클래시 로얄 아레나 · 8층 닥터 둠의 성
export const CITY_BLOCKS_7F = [
  { id: 'royale', name: '클래시 아레나', wx: 3000, wy: 2880, w: 2600, d: 1100, kind: 'royale' }
];
export const CITY_BLOCKS_8F = [
  { id: 'doom', name: '닥터 둠의 성', wx: 3000, wy: 1150, w: 2600, d: 1300, kind: 'doom' }
];
export const DOOM_SPOT = { x: 3000, y: 1200 };
export const ROYALE_SPOT = { x: 3000, y: 2880 };
// 6F 귀족 금고 8개 슬롯 좌표 (server.js CLOUD_VAULT.slots 와 같은 값) — 앞쪽(남쪽 +y)에 경찰 NPC 가 섭니다.
export const VAULT_SLOTS = [
  { x: 345, y: 1285 }, { x: 605, y: 1285 }, { x: 865, y: 1285 }, { x: 1125, y: 1285 },
  { x: 345, y: 1545 }, { x: 605, y: 1545 }, { x: 865, y: 1545 }, { x: 1125, y: 1545 }
];

export const CITY_ROADS = {
  horizontal: [{ y: 950, w: 180 }, { y: 1900, w: 240 }, { y: 2850, w: 180 }],
  vertical: [{ x: 1500, w: 180 }, { x: 3000, w: 240 }, { x: 4500, w: 180 }]
};

export const CITY_SPOTS = (() => {
  const s = { plaza: { x: 3000, y: 1900 } };
  for (const b of CITY_BLOCKS) s[b.id] = { x: b.wx, y: b.wy, name: b.name, block: b.id };
  return s;
})();

export const HOUSE_KINDS = [
  { id: 'studio', name: '구름 원룸', w: 210, d: 170, h: 120, color: 0 },
  { id: 'row_house', name: '구름 연립주택', w: 230, d: 180, h: 150, color: 1 },
  { id: 'villa', name: '별빛 빌라', w: 240, d: 190, h: 200, color: 2 },
  { id: 'townhouse', name: '구름 타운하우스', w: 250, d: 200, h: 240, color: 3 },
  { id: 'penthouse', name: '하늘 펜트하우스', w: 230, d: 200, h: 320, color: 4 }
];

const ELEVATOR_COLORS = ['#6b8cff', '#34c39b', '#ff9b54', '#f26aa0', '#ffd76a', '#f0f6ff'];
// v4.1.0: 돌림판 도박장 — 색 섹터가 그려진 원형 휠 텍스처 (서버 CLOUD_CASINO_COLORS와 같은 색)
export const ROULETTE_COLORS = ['#3b5bdb', '#17997a', '#e06b2d', '#c53f7a', '#b78a00', '#6b5bd6'];
function makeRouletteTexture() {
  if (typeof document === 'undefined') return null;
  const size = 256;
  const cv = document.createElement('canvas');
  cv.width = size; cv.height = size;
  const ctx = cv.getContext('2d');
  const cx = size / 2, cy = size / 2, r = size / 2 - 6;
  ctx.clearRect(0, 0, size, size);
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fillStyle = '#2c3352'; ctx.fill();
  const n = ROULETTE_COLORS.length;
  for (let i = 0; i < n; i += 1) {
    const a0 = (i / n) * Math.PI * 2 - Math.PI / 2;
    const a1 = ((i + 1) / n) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r - 4, a0, a1);
    ctx.closePath();
    ctx.fillStyle = ROULETTE_COLORS[i];
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = '#f0c44a'; ctx.lineWidth = 8; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.22, 0, Math.PI * 2);
  ctx.fillStyle = '#f7e6a8'; ctx.fill(); ctx.strokeStyle = '#8a6a12'; ctx.lineWidth = 3; ctx.stroke();
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

// ---------------------------------------------------------------------------
// buildFloorCity(floor) → { group, pickables, seats, interactives, floorAt, tick, stats, spots }
// group 은 world 좌표(0..6000, 0..3800)를 그대로 사용하도록 (-WORLD_W/2, 0, -WORLD_H/2)에 놓입니다.
// ---------------------------------------------------------------------------
export function buildFloorCity(floor = 1) {
  const f = Math.max(1, Math.min(8, floor | 0));
  const P = FLOOR_PALETTES[f];
  const JOBS = FLOOR_JOBS[f];
  const BLOCKS = f === 6 ? CITY_BLOCKS_6F : (f === 7 ? CITY_BLOCKS_7F : (f === 8 ? CITY_BLOCKS_8F : CITY_BLOCKS));
  const root = new THREE.Group();
  root.name = `cloud-city-floor-${f}`;
  root.position.set(-WORLD_W / 2, 0, -WORLD_H / 2);

  const batch = new Batcher();
  const pickables = [];
  const seats = [];
  const interactives = [];
  const labels = []; // v4.0.2: 16개 장소 + 광장·엘리베이터 공중 장소명 표지판
  const animated = { mannequins: [], cars: [], elevatorRings: [], lanternGlow: [], water: null, roulette: null };
  const stats = {
    floor: f, world: { width: WORLD_W, height: WORLD_H }, floors: 8,
    buildings: 0, seats: 0, interactives: 0, tables: 0, chairs: 0, lamps: 0, trees: 0,
    crosswalks: 0, benches: 0, goals: 0, hoops: 0, bleachers: 0, houses: 0, parkedCars: 0,
    mannequins: 0, shelves: 0, fridges: 0, flowerBeds: 0, pathStones: 0, towers: 0, windows: 0, pickables: 0, airSigns: 0, roulette: false, arena: false, weaponShop: false, weaponLocked: false, weaponDisplays: 0,
    sixthFloor: f === 6, vaultSlots: 0, vaults: 0, crystalSpires: 0, neonStrips: 0, skyBlocks: 0,
    gacha: false, gachaHeight: 0, gachaNeon: 0, royale: false, royaleTowers: 0, doomCastle: false, doomModel: false
  };

  const M = {
    road: mat(P.road, { roughness: 0.92 }),
    lane: mat(P.lane, { roughness: 0.7, emissive: P.lane, emissiveDay: 0.06, emissiveNight: 0.5 }),
    sidewalk: mat(P.sidewalk, { roughness: 0.9 }),
    block: mat(P.block, { roughness: 0.92 }),
    grass: mat(P.grass, { roughness: 0.95 }),
    leaf: mat(P.leaf, { roughness: 0.85 }),
    leaf2: mat(P.leaf2, { roughness: 0.85 }),
    trunk: mat(P.trunk, { roughness: 0.9 }),
    water: mat(P.water, { roughness: 0.25, metalness: 0.1, emissive: P.water, emissiveDay: 0.12, emissiveNight: 0.45, opacity: 0.86, transparent: true }),
    wall: mat(P.wall, { roughness: 0.82 }),
    wall2: mat(P.wall2, { roughness: 0.82 }),
    wall3: mat(P.wall3, { roughness: 0.85 }),
    roof: mat(P.roof, { roughness: 0.6 }),
    trim: mat(P.trim, { roughness: 0.6 }),
    glass: mat(P.glass, { roughness: 0.15, metalness: 0.1, opacity: 0.085, transparent: true, depthWrite: false, side: THREE.DoubleSide }),
    glassSolid: mat(P.glass, { roughness: 0.2, metalness: 0.12, opacity: 0.5, transparent: true }),
    accent: mat(P.accent, { roughness: 0.5, emissive: P.accent, emissiveDay: 0.08, emissiveNight: 0.55 }),
    counter: mat(P.counter, { roughness: 0.7 }),
    table: mat(P.table, { roughness: 0.7 }),
    chair: mat(P.chair, { roughness: 0.65 }),
    cushion: mat(P.chair, { roughness: 0.55, emissive: P.chair, emissiveDay: 0.1, emissiveNight: 0.55 }),
    dark: mat('#2c3352', { roughness: 0.5 }),
    metal: mat('#c8d2ee', { roughness: 0.35, metalness: 0.45 }),
    lampGlow: mat('#fff3b0', { roughness: 0.3, emissive: '#ffe066', emissiveDay: 0.5, emissiveNight: 2.4 }),
    red: mat('#ff6b6b', { roughness: 0.5, emissive: '#ff6b6b', emissiveDay: 0.2, emissiveNight: 1.2 }),
    green: mat('#4fd18b', { roughness: 0.5, emissive: '#4fd18b', emissiveDay: 0.2, emissiveNight: 1.2 }),
    wood: mat('#c99b6e', { roughness: 0.8 }),
    white: mat('#ffffff', { roughness: 0.65 }),
    cloud: mat('#ffffff', { roughness: 0.95, opacity: 0.92, transparent: true }),
    cloud2: mat('#e8eeff', { roughness: 0.95, opacity: 0.8, transparent: true })
  };

  // ---- helpers -------------------------------------------------------------
  function addSeat(id, wx, wy, yaw, opts = {}) {
    const baseY = opts.baseY || 0;
    const top = baseY + (opts.top == null ? 18 : opts.top);
    const cushionMat = opts.color ? mat(opts.color, { roughness: 0.55, emissive: opts.color, emissiveDay: 0.08, emissiveNight: 0.4 }) : M.cushion;
    // v4.0: 쿠션·등받이·다리는 InstancedMesh로 배칭하고, 클릭 판정은 world.pick()이
    // 바닥 클릭 지점 주변(34)의 가장 가까운 좌석을 찾아 처리합니다.
    batch.box(cushionMat, 27, 6, 27, wx, top - 3, wy, { ry: yaw });
    const bx = wx - Math.sin(yaw) * 13;
    const bz = wy - Math.cos(yaw) * 13;
    batch.box(opts.backMat || M.chair, 27, opts.backH || 30, 5, bx, top + (opts.backH || 30) / 2 - 1, bz, { ry: yaw });
    const c = Math.cos(yaw), s = Math.sin(yaw);
    for (const [lx, lz] of [[-10, -10], [10, -10], [-10, 10], [10, 10]]) {
      const legH = (opts.top == null ? 18 : opts.top) - 6;
      batch.cyl(M.dark, 1.6, legH, wx + lx * c + lz * s, baseY + legH / 2, wy - lx * s + lz * c);
    }
    const seat = { id, type: 'seat', x: wx, y: top, z: wy, yaw, kind: opts.kind || 'chair', floor: f, pickRadius: 34 };
    seats.push(seat);
    return seat;
  }

  function addInteract(obj, mesh, info) {
    const rec = { type: info.type || 'interact', kind: info.kind || info.type || 'interact', label: info.label || '', x: info.x, y: info.y, floor: f, ...info };
    mesh.userData.interact = rec;
    pickables.push(mesh);
    interactives.push(rec);
    return rec;
  }

  function addTree(wx, wy, s = 1) {
    batch.cyl(M.trunk, 5 * s, 26 * s, wx, 13 * s, wy);
    batch.sph(M.leaf, 26 * s, wx, 46 * s, wy);
    batch.sph(M.leaf2, 19 * s, wx - 16 * s, 38 * s, wy + 4 * s);
    batch.sph(M.leaf, 17 * s, wx + 15 * s, 40 * s, wy - 5 * s);
    stats.trees += 1;
  }

  function addLamp(wx, wy) {
    batch.cyl(M.dark, 3.2, 74, wx, 37, wy);
    batch.cyl(M.lampGlow, 9, 7, wx, 78, wy);
    batch.cone(M.accent, 11, 9, wx, 85, wy);
    stats.lamps += 1;
  }

  function addBench(id, wx, wy, yaw) {
    // bench = 1 wide seat with backrest & arm rests
    addSeat(id, wx, wy, yaw, { top: 17, backH: 34, kind: 'bench', backMat: M.wood });
    const c = Math.cos(yaw), s = Math.sin(yaw);
    for (const side of [-15, 15]) {
      batch.box(M.wood, 4, 5, 28, wx + side * c, 23, wy - side * s);
    }
    stats.benches += 1;
  }

  function addTable(wx, wy, r = 30, chairs = 4, idPrefix = 't', chairOpts = {}, baseY = FLOOR_Y) {
    batch.cyl(M.table, r, 5, wx, baseY + 19, wy);
    batch.cyl(M.wood, 5, 17, wx, baseY + 8.5, wy);
    batch.cyl(M.wood, r * 0.55, 3, wx, baseY + 1.5, wy);
    stats.tables += 1;
    const dist = r + 18;
    const angles = chairs === 2 ? [0, Math.PI] : chairs === 6 ? [0, 1, 2, 3, 4, 5].map((i) => (i / 6) * Math.PI * 2) : [0, Math.PI / 2, Math.PI, -Math.PI / 2];
    angles.forEach((a, i) => {
      const sx = wx + Math.sin(a) * dist;
      const sy = wy + Math.cos(a) * dist;
      const yaw = Math.atan2(wx - sx, wy - sy); // face the table
      const seat = addSeat(`${idPrefix}-c${i}`, sx, sy, yaw, { kind: 'chair', baseY, ...chairOpts });
      seat.table = { x: wx, y: wy };
      stats.chairs += 1;
    });
  }

  function addStool(idPrefix, wx, wy, yaw, count, dx, dy, baseY = FLOOR_Y) {
    for (let i = 0; i < count; i += 1) {
      const x = wx + dx * i;
      const y = wy + dy * i;
      addSeat(`${idPrefix}-${i}`, x, y, yaw, { top: 22, backH: 14, kind: 'stool', baseY });
      cyl(root, M.dark, 6, 7, 3, x, baseY + 3.5, y);
      stats.chairs += 1;
    }
  }

  // ---- open hall shell (high ceiling + columns + glass roof + cutaway walls) ----
  function buildHall(b, opts = {}) {
    const { wx, wy, w, d, h } = b;
    const wallMat = opts.wallMat || M.wall;
    const wallMat2 = opts.wallMat2 || M.wall2;
    const roofMat = opts.roofMat || M.roof;
    // interior floor slab (pickable, top at FLOOR_Y)
    const slab = box(root, M.wall2, w, 4.4, d, wx, FLOOR_Y - 2.2, wy, { receive: true });
    slab.userData.ground = true;
    pickables.push(slab);
    // back wall (north = -z) tall
    batch.box(wallMat, w, h, 14, wx, h / 2, wy - d / 2 + 7);
    // side walls: lower half-height so the interior stays visible from orbit
    const sideH = Math.round(h * 0.42);
    batch.box(wallMat2, 14, sideH, d, wx - w / 2 + 7, sideH / 2, wy);
    batch.box(wallMat2, 14, sideH, d, wx + w / 2 - 7, sideH / 2, wy);
    // low front sill
    batch.box(wallMat2, w, 14, 12, wx, 7, wy + d / 2 - 6);
    // tall columns (140~200+ world units)
    const colMat = opts.colMat || M.trim;
    const colR = 9;
    const colsX = [wx - w / 2 + 26, wx - w / 6, wx + w / 6, wx + w / 2 - 26];
    for (const cx of [colsX[0], colsX[3]]) {
      for (const cz of [wy - d / 2 + 26, wy, wy + d / 2 - 26]) {
        batch.cyl(colMat, colR + 1, h, cx, h / 2, cz);
      }
    }
    for (const cx of [colsX[1], colsX[2]]) {
      batch.cyl(colMat, colR + 1, h, cx, h / 2, wy - d / 2 + 26);
      batch.cyl(colMat, colR + 1, h * 0.55, cx, h * 0.275, wy + d / 2 - 20); // front arch columns
    }
    // roof truss frame + translucent glass roof (high ceiling, cutaway)
    const roofY = h;
    batch.box(roofMat, w + 20, 14, 16, wx, roofY + 7, wy - d / 2 + 8);
    batch.box(roofMat, w + 20, 14, 16, wx, roofY + 7, wy + d / 2 - 8);
    batch.box(roofMat, 16, 14, d + 16, wx - w / 2 + 8, roofY + 7, wy);
    batch.box(roofMat, 16, 14, d + 16, wx + w / 2 - 8, roofY + 7, wy);
    for (let i = 1; i <= 3; i += 1) {
      batch.box(roofMat, w, 8, 10, wx, roofY + 4, wy - d / 2 + (d * i) / 4);
    }
    const glassRoof = box(root, M.glass, w - 10, 3, d - 10, wx, roofY + 13, wy, {});
    glassRoof.renderOrder = 3;
    // hanging pendant lights (emissive at night)
    for (let i = 0; i < 4; i += 1) {
      const px = wx - w / 2 + (w * (i + 0.5)) / 4;
      batch.cyl(M.dark, 0.8, 26, px, roofY - 13, wy);
      batch.sph(M.lampGlow, 9, px, roofY - 30, wy, 1, 0.7, 1);
    }
    // v4.0.2: 큰 공중 장소명 표지판 — 지붕 위 충분한 높이(roofY + 88) · scaleH 70 · 2x DPI
    const label = opts.label || b.name;
    addAirSign(`sign-${b.id}`, label, wx, wy + d / 2 + 8, roofY + 88, {
      scaleH: opts.signScaleH || 70, baseY: roofY, poleGap: 18, blockId: b.id
    });
    // glowing entrance mat
    box(root, M.accent, 150, 1.2, 26, wx, 0.9, wy + d / 2 + 22, {});
    stats.buildings += 1;
    return { slab };
  }

  function addSpotRing(wx, wy, color = P.accent, r = 26, baseY = 0) {
    const ring = torus(root, mat(color, { roughness: 0.4, emissive: color, emissiveDay: 0.5, emissiveNight: 1.6 }), r, 2.6, wx, baseY + 0.9, wy, { rx: Math.PI / 2, radial: 6, tubular: 28 });
    ring.renderOrder = 2;
    return ring;
  }

  // v4.0.2: 공중 장소명 표지판 — 2x DPI 캔버스 · 굵은 폰트 · 높은 대비 · 큰 scaleH(64~78)
  // 16개 장소 + 중앙 광장·엘리베이터 모두에 지붕/구조물보다 높이 뜨는 큰 간판을 답니다.
  function addAirSign(id, text, wx, wy, y, opts = {}) {
    const scaleH = opts.scaleH || 70;
    const h = opts.h || 112;
    const chars = Array.from(String(text)).length;
    const w = opts.w || Math.max(300, Math.min(620, Math.round(120 + chars * 56)));
    const sprite = makeLabelSprite(text, {
      scaleH, w, h,
      bg: opts.bg || 'rgba(255,255,255,0.98)',
      fg: opts.fg || '#17224d',
      border: opts.border || P.accent,
      fontPx: opts.fontPx || Math.round(h * 0.52)
    });
    sprite.position.set(wx, y, wy);
    sprite.name = id;
    root.add(sprite);
    // 표지판을 받치는 기둥 (지붕~표지판 또는 지면~표지판)
    const baseY = opts.baseY != null ? opts.baseY : 0;
    if (y - baseY > 26) {
      const poleH = Math.max(18, y - baseY - (opts.poleGap == null ? 22 : opts.poleGap));
      batch.cyl(M.metal, opts.poleR || 4.5, poleH, wx, baseY + poleH / 2, wy);
    }
    labels.push({ id, blockId: opts.blockId || id.replace(/^sign-/, ''), text, scaleH, x: wx, y, z: wy, sprite });
    return sprite;
  }

  // ---- ground platform + cloud sea ------------------------------------------
  const base = box(root, M.block, WORLD_W, 14, WORLD_H, WORLD_W / 2, -7.2, WORLD_H / 2, { receive: true });
  base.userData.ground = true;
  pickables.push(base);
  // soft cloud rim around the floating city (batched)
  for (let i = 0; i < 34; i += 1) {
    const t = i / 34 * Math.PI * 2;
    const rx = WORLD_W / 2 + 70 * Math.cos(t) + Math.sin(t * 3) * 40;
    const rz = WORLD_H / 2 + 70 * Math.sin(t) + Math.cos(t * 2) * 30;
    batch.sph(i % 3 ? M.cloud : M.cloud2, 120 + (i % 4) * 26, rx, -16 - (i % 3) * 8, rz, 1.3, 0.5, 1.3);
  }
  for (let i = 0; i < 26; i += 1) {
    const wx = 300 + ((i * 7919) % (WORLD_W - 600));
    const wy = 400 + ((i * 4703) % (WORLD_H - 500));
    // far below the platform — visible when orbiting low
    batch.sph(i % 2 ? M.cloud : M.cloud2, 90 + (i % 3) * 42, wx, -170 - (i % 4) * 70, wy, 1.6, 0.6, 1.6);
  }

  // ---- roads, lanes, crosswalks, sidewalks ----------------------------------
  const RH = CITY_ROADS.horizontal, RV = CITY_ROADS.vertical;
  for (const r of RH) {
    box(root, M.road, WORLD_W, 0.4, r.w, WORLD_W / 2, 0.2, r.y, { receive: true });
    box(root, M.sidewalk, WORLD_W, 0.9, 26, WORLD_W / 2, 0.45, r.y - r.w / 2 - 13, {});
    box(root, M.sidewalk, WORLD_W, 0.9, 26, WORLD_W / 2, 0.45, r.y + r.w / 2 + 13, {});
    // dashed centre lane
    for (let x = 90; x < WORLD_W - 60; x += 140) {
      if (Math.abs(x - CITY_CENTER.x) < 400) continue;
      if (RV.some((v) => Math.abs(x - v.x) < v.w / 2 + 30)) continue;
      batch.box(M.lane, 64, 0.5, 7, x, 0.55, r.y);
    }
  }
  for (const r of RV) {
    box(root, M.road, r.w, 0.4, WORLD_H, r.x, 0.2, WORLD_H / 2, { receive: true });
    box(root, M.sidewalk, 26, 0.9, WORLD_H, r.x - r.w / 2 - 13, 0.45, WORLD_H / 2, {});
    box(root, M.sidewalk, 26, 0.9, WORLD_H, r.x + r.w / 2 + 13, 0.45, WORLD_H / 2, {});
    for (let y = 90; y < WORLD_H - 60; y += 140) {
      if (Math.abs(y - CITY_CENTER.y) < 400) continue;
      if (RH.some((h) => Math.abs(y - h.y) < h.w / 2 + 30)) continue;
      batch.box(M.lane, 7, 0.5, 64, r.x, 0.55, y);
    }
  }
  // crosswalks at each intersection (4 arms)
  for (const h of RH) {
    for (const v of RV) {
      const ix = v.x, iy = h.y;
      if (Math.hypot(ix - CITY_CENTER.x, iy - CITY_CENTER.y) < 300) continue; // plaza roundabout
      for (const dir of [-1, 1]) {
        // across the horizontal road, just outside the vertical road edge
        const cx = ix + dir * (v.w / 2 + 34);
        for (let k = -3; k <= 3; k += 1) batch.box(M.white, 10, 0.5, 24, cx, 0.6, iy + k * 22);
        // across the vertical road, just outside the horizontal road edge
        const cy = iy + dir * (h.w / 2 + 34);
        for (let k = -3; k <= 3; k += 1) batch.box(M.white, 24, 0.5, 10, ix + k * 22, 0.6, cy);
      }
      stats.crosswalks += 4;
      // traffic lights on the four corners
      for (const sx of [-1, 1]) {
        for (const sy of [-1, 1]) {
          const lx = ix + sx * (v.w / 2 + 16), ly = iy + sy * (h.w / 2 + 16);
          batch.cyl(M.dark, 2.6, 62, lx, 31, ly);
          batch.box(M.dark, 9, 22, 9, lx, 66, ly);
          batch.sph(sx > 0 ? M.green : M.red, 3.2, lx, sy > 0 ? 70 : 62, ly + 3 * sy);
        }
      }
    }
  }
  // street lamps along the avenues
  for (const r of RH) {
    for (let x = 260; x < WORLD_W - 200; x += 430) {
      if (Math.abs(x - CITY_CENTER.x) < 360) continue;
      if (RV.some((v) => Math.abs(x - v.x) < v.w / 2 + 60)) continue;
      addLamp(x, r.y - r.w / 2 - 10);
      addLamp(x + 180, r.y + r.w / 2 + 10);
    }
  }
  for (const r of RV) {
    for (let y = 240; y < WORLD_H - 200; y += 430) {
      if (Math.abs(y - CITY_CENTER.y) < 360) continue;
      if (RH.some((h) => Math.abs(y - h.y) < h.w / 2 + 60)) continue;
      addLamp(r.x - r.w / 2 - 10, y);
      addLamp(r.x + r.w / 2 + 10, y + 180);
    }
  }

  // ---- block aprons (lawns / plazas) -----------------------------------------
  for (const b of BLOCKS) {
    const lawn = ['park', 'sports', 'housing', 'garden', 'farm'].includes(b.kind);
    box(root, lawn ? M.grass : M.block, b.w, 0.8, b.d, b.wx, 0.4, b.wy, { receive: true });
    // sidewalk border
    box(root, M.sidewalk, b.w + 40, 1.3, 20, b.wx, 0.65, b.wy - b.d / 2 - 10, {});
    box(root, M.sidewalk, b.w + 40, 1.3, 20, b.wx, 0.65, b.wy + b.d / 2 + 10, {});
    box(root, M.sidewalk, 20, 1.3, b.d + 40, b.wx - b.w / 2 - 10, 0.65, b.wy, {});
    box(root, M.sidewalk, 20, 1.3, b.d + 40, b.wx + b.w / 2 + 10, 0.65, b.wy, {});
  }

  // ---- 1) 중앙 구름 광장 & 엘리베이터 타워 ------------------------------------
  {
    const cx = CITY_CENTER.x, cy = CITY_CENTER.y;
    // roundabout plaza disc
    cyl(root, M.sidewalk, 400, 400, 1.0, cx, 0.75, cy, { receive: true });
    cyl(root, M.block, 360, 360, 1.2, cx, 0.9, cy, { receive: true });
    // elevator tower
    const towerBase = cyl(root, M.trim, 74, 86, 26, cx, 13.5, cy, { cast: true, receive: true });
    cyl(root, M.glassSolid, 44, 48, 300, cx, 26 + 150, cy, { cast: true });
    cyl(root, M.metal, 8, 8, 300, cx - 22, 176, cy + 22, {});
    cyl(root, M.metal, 8, 8, 300, cx + 22, 176, cy + 22, {});
    // 6 floor rings in distinct colors
    for (let i = 0; i < 6; i += 1) {
      const col = ELEVATOR_COLORS[i];
      const ring = torus(root, mat(col, { roughness: 0.4, emissive: col, emissiveDay: 0.4, emissiveNight: 1.8 }), 50 - i * 1.5, 7, cx, 58 + i * 54, cy, { rx: Math.PI / 2, radial: 8, tubular: 36 });
      animated.elevatorRings.push({ mesh: ring, phase: i * 0.9 });
      // little platform ledge at each floor
      cyl(root, mat(col, { roughness: 0.7 }), 66, 66, 5, cx, 44 + i * 54, cy, {});
    }
    // crown + spire with beacon
    cone(root, M.roof, 62, 40, cx, 342, cy, { cast: true });
    sph(root, M.lampGlow, 12, cx, 372, cy, 1, 1, 1);
    // v4.0.2: 중앙 광장 · 엘리베이터 공중 장소명
    addAirSign('sign-plaza', '중앙 광장', cx, cy + 300, 330, { scaleH: 76, baseY: 0 });
    addAirSign('sign-elevator', '엘리베이터', cx, cy, 462, { scaleH: 64, baseY: 386, poleGap: 16 });
    addInteract(towerBase, towerBase, { type: 'elevator', label: '층 이동 엘리베이터', x: cx, y: cy, marker: false });
    addSpotRing(cx + 100, cy + 66, '#ffe066', 30);
    // fountain ring around the tower base
    torus(root, M.trim, 128, 12, cx, 12, cy, { rx: Math.PI / 2, radial: 10, tubular: 40, cast: true });
    const water = cyl(root, M.water, 120, 120, 3, cx, 11, cy, {});
    animated.water = water;
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      sph(root, M.water, 8, cx + Math.cos(a) * 70, 40 + (i % 3) * 12, cy + Math.sin(a) * 70, 1, 1.8, 1);
    }
    // 4 benches around the plaza (diagonal corners, facing the fountain)
    for (let i = 0; i < 4; i += 1) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const r = 218;
      const bx = cx + Math.cos(a) * r, by = cy + Math.sin(a) * r;
      addBench(`plaza-bench-${i}`, bx, by, Math.atan2(cx - bx, cy - by));
    }
    // city info board
    const board = box(root, M.accent, 96, 56, 8, cx - 150, 42, cy + 150, { ry: 0.5, cast: true });
    cyl(root, M.dark, 4, 4, 24, cx - 150, 12, cy + 150);
    addInteract(null, board, { type: 'info', label: '도시 안내판', x: cx - 150, y: cy + 150, marker: false });
    for (const [dx, dy] of [[-300, -260], [300, -260], [-300, 260], [300, 260]]) addLamp(cx + dx, cy + dy);
  }

  // v4.4.0: 1~5층 블록 (6층·7층·8층은 아래 전용 블록으로 구성됩니다)
  if (f !== 6 && f !== 7 && f !== 8) {
  // ---- 2) 구름 식당 -----------------------------------------------------------
  {
    const b = CITY_BLOCKS.find((x) => x.kind === 'restaurant');
    buildHall(b, { label: '구름 식당', wallMat: M.wall, wallMat2: M.wall2, roofMat: M.roof });
    const { wx, wy, w, d } = b;
    // open kitchen along the back wall
    box(root, M.counter, w - 300, 58, 54, wx, FLOOR_Y + 29, wy - d / 2 + 86, { cast: true });
    box(root, M.metal, w - 320, 6, 46, wx, FLOOR_Y + 61, wy - d / 2 + 86, {});
    box(root, M.wall3, w - 200, 150, 20, wx, FLOOR_Y + 75, wy - d / 2 + 32, {});
    for (let i = 0; i < 5; i += 1) {
      sph(root, M.metal, 14, wx - 380 + i * 190, FLOOR_Y + 70, wy - d / 2 + 78, 1, 0.55, 1);
      cyl(root, M.accent, 5, 5, 22, wx - 380 + i * 190, FLOOR_Y + 86, wy - d / 2 + 60);
    }
    // menu board
    const menu = makeLabelSprite('오늘의 메뉴 · 수프 / 버거 / 파스타 / 스테이크', { scaleH: 26, w: 520, h: 78, bg: 'rgba(255,255,255,0.94)', fg: '#7a4a1f', border: P.accent });
    menu.position.set(wx, FLOOR_Y + 132, wy - d / 2 + 46);
    root.add(menu);
    // counter hotspot
    const counter = box(root, M.accent, 120, 12, 34, wx + 140, FLOOR_Y + 68, wy - d / 2 + 86, {});
    addInteract(null, counter, { type: 'shop', shop: 'restaurant', label: '구름 식당에서 주문하기', x: wx + 140, y: wy - d / 2 + 86, marker: false });
    addSpotRing(wx + 140, wy - d / 2 + 128, P.accent, 24, FLOOR_Y);
    // 12 dining tables × 4 chairs
    const rows = [wy - 120, wy + 35, wy + 190];
    const cols = [wx - 420, wx - 140, wx + 140, wx + 420];
    let ti = 0;
    for (const rz of rows) {
      for (const cx of cols) {
        addTable(cx, rz, 30, 4, `rest-t${ti}`);
        ti += 1;
      }
    }
    // plants & wall art
    for (const px of [wx - w / 2 + 70, wx + w / 2 - 70]) {
      cyl(root, M.wood, 18, 14, 24, px, FLOOR_Y + 12, wy + d / 2 - 70, {});
      sph(root, M.leaf, 26, px, FLOOR_Y + 44, wy + d / 2 - 70);
    }
  }

  // ---- 3) 구름 카페 -----------------------------------------------------------
  {
    const b = CITY_BLOCKS.find((x) => x.kind === 'cafe');
    buildHall(b, { label: '구름 카페', wallMat: M.wall, wallMat2: M.wall2, roofMat: M.roof });
    const { wx, wy, w, d } = b;
    // espresso bar along the west side
    box(root, M.counter, 44, 56, 380, wx - w / 2 + 120, FLOOR_Y + 28, wy - 20, { cast: true });
    box(root, M.metal, 54, 7, 380, wx - w / 2 + 120, FLOOR_Y + 60, wy - 20, {});
    box(root, M.wall3, 16, 130, 300, wx - w / 2 + 34, FLOOR_Y + 65, wy - 20, {});
    for (let i = 0; i < 4; i += 1) {
      cyl(root, M.accent, 12, 14, 26, wx - w / 2 + 120, FLOOR_Y + 76, wy - 170 + i * 100, {});
    }
    const barHot = box(root, M.accent, 14, 22, 90, wx - w / 2 + 143, FLOOR_Y + 76, wy + 70, {});
    addInteract(null, barHot, { type: 'shop', shop: 'cafe', label: '구름 카페에서 주문하기', x: wx - w / 2 + 150, y: wy + 70, marker: false });
    addSpotRing(wx - w / 2 + 170, wy + 70, P.accent, 22, FLOOR_Y);
    // 4 bar stools
    addStool('cafe-stool', wx - w / 2 + 180, wy - 150, -Math.PI / 2, 4, 0, 96, FLOOR_Y);
    // 6 tables × 2 chairs inside
    const cols = [wx - 150, wx + 70, wx + 290];
    const rows = [wy - 130, wy + 90];
    let ti = 0;
    for (const rz of rows) for (const cx of cols) { addTable(cx, rz, 26, 2, `cafe-t${ti}`); ti += 1; }
    // terrace outside the front (south) with parasols
    const ty = wy + d / 2 + 74;
    for (let i = 0; i < 4; i += 1) {
      const tx = wx - 330 + i * 220;
      addTable(tx, ty, 24, 2, `cafe-terrace-t${i}`, {}, 0);
      cyl(root, M.trim, 3, 3, 120, tx, 60, ty, {});
      cone(root, M.roof, 52, 26, tx, 126, ty, { ry: i * 0.7 });
    }
    // menu board
    const menu = makeLabelSprite('아메리카노 · 라떼 · 케이크 · 디저트 세트', { scaleH: 26, w: 520, h: 78, bg: 'rgba(255,255,255,0.94)', fg: '#6a3f1f', border: P.accent });
    menu.position.set(wx - w / 2 + 60, FLOOR_Y + 140, wy - 20);
    root.add(menu);
  }

  // ---- 4) 구름 마트 -----------------------------------------------------------
  {
    const b = CITY_BLOCKS.find((x) => x.kind === 'mart');
    buildHall(b, { label: '구름 마트', wallMat: M.wall, wallMat2: M.wall2, roofMat: M.roof });
    const { wx, wy, w, d } = b;
    // shelves: 3 rows × 2 columns
    for (let r = 0; r < 3; r += 1) {
      for (let c = 0; c < 2; c += 1) {
        const sx = wx - 300 + c * 360;
        const sy = wy - 150 + r * 130;
        box(root, M.wall3, 240, 74, 34, sx, FLOOR_Y + 37, sy, { cast: true });
        for (let k = 0; k < 4; k += 1) {
          box(root, mat(['#ffd76a', '#ff8fa3', '#8fd3ff', '#9fe0b2'][(r + c + k) % 4], { roughness: 0.6 }), 52, 16, 28, sx - 84 + k * 56, FLOOR_Y + 82, sy, {});
        }
        stats.shelves += 1;
      }
    }
    // fridges along the back wall
    for (let i = 0; i < 4; i += 1) {
      const fx = wx + 220 + (i % 2) * 130;
      const fy = wy - d / 2 + 60 + Math.floor(i / 2) * 110;
      box(root, M.wall3, 110, 140, 54, fx, FLOOR_Y + 70, fy, { cast: true });
      box(root, M.glassSolid, 96, 120, 4, fx, FLOOR_Y + 72, fy + 28, {});
      stats.fridges += 1;
    }
    // checkout counter near the entrance
    box(root, M.counter, 260, 54, 50, wx - 260, FLOOR_Y + 27, wy + d / 2 - 100, { cast: true });
    box(root, M.dark, 50, 26, 36, wx - 340, FLOOR_Y + 67, wy + d / 2 - 100, {});
    box(root, M.glassSolid, 40, 30, 4, wx - 230, FLOOR_Y + 72, wy + d / 2 - 74, {});
    const chk = box(root, M.accent, 70, 10, 30, wx - 260, FLOOR_Y + 60, wy + d / 2 - 100, {});
    addInteract(null, chk, { type: 'shop', shop: 'mart', label: '구름 마트에서 장보기', x: wx - 260, y: wy + d / 2 - 100, marker: false });
    addSpotRing(wx - 260, wy + d / 2 - 52, P.accent, 24, FLOOR_Y);
    // shopping carts
    for (let i = 0; i < 3; i += 1) {
      const cx = wx - 60 + i * 44;
      box(root, M.metal, 30, 24, 42, cx, FLOOR_Y + 26, wy + d / 2 - 70, {});
      for (const lx of [-11, 11]) for (const lz of [-15, 15]) batch.cyl(M.dark, 3, 8, cx + lx, FLOOR_Y + 5, wy + d / 2 - 70 + lz, { rz: Math.PI / 2 });
    }
    const sign = makeLabelSprite('간식 · 음료 · 생활용품 · 선물', { scaleH: 26, w: 480, h: 78, bg: 'rgba(255,255,255,0.94)', fg: '#2f3a66', border: P.accent });
    sign.position.set(wx, FLOOR_Y + 140, wy - d / 2 + 46);
    root.add(sign);
  }

  // ---- 5) 악세서리 상점 -------------------------------------------------------
  {
    const b = CITY_BLOCKS.find((x) => x.kind === 'accessory');
    buildHall(b, { label: '악세서리 상점', wallMat: M.wall, wallMat2: M.wall2, roofMat: M.roof });
    const { wx, wy, w, d } = b;
    const mannequins = [
      { cfg: { v: 1, body: 'fairy', theme: 'rose', eyes: 'happy', hair: 'twin', accessory: 'ribbon', pedestal: 'none', aura: 'none' }, acc: ['crown'] },
      { cfg: { v: 1, body: 'round', theme: 'mint', eyes: 'sparkle', hair: 'bangs', accessory: 'sunglasses', pedestal: 'none', aura: 'none' }, acc: ['cap'] },
      { cfg: { v: 1, body: 'star', theme: 'sunset', eyes: 'wink', hair: 'tuft', accessory: 'headphones', pedestal: 'none', aura: 'none' }, acc: ['halo'] }
    ];
    mannequins.forEach((m, i) => {
      const mx = wx - 330 + i * 300;
      const my = wy - 120;
      cyl(root, M.trim, 52, 58, 30, mx, FLOOR_Y + 15, my, { cast: true });
      const av = buildAvatar(normalizeAvatarCfg(m.cfg), AVATAR_SCALE * 1.05, m.acc);
      av.group.position.set(mx, FLOOR_Y + 30, my);
      av.group.rotation.y = 0.15;
      root.add(av.group);
      av.tick(0, 0, { sitting: false, dt: 0.016 });
      animated.mannequins.push(av);
      stats.mannequins += 1;
    });
    // glass display cases (necklaces, wings on stands) + counter
    for (let i = 0; i < 3; i += 1) {
      const dx = wx - 330 + i * 300;
      const dy = wy + 130;
      box(root, M.counter, 180, 34, 60, dx, FLOOR_Y + 17, dy, { cast: true });
      box(root, M.glassSolid, 174, 50, 54, dx, FLOOR_Y + 60, dy, {});
      sph(root, i === 0 ? mat('#ffe066', { roughness: 0.3, metalness: 0.4, emissive: '#ffcf4d', emissiveDay: 0.4, emissiveNight: 1.4 }) : i === 1 ? mat('#8fd3ff', { roughness: 0.3, emissive: '#8fd3ff', emissiveDay: 0.3, emissiveNight: 1.1 }) : mat('#ff8fa3', { roughness: 0.3, emissive: '#ff8fa3', emissiveDay: 0.3, emissiveNight: 1.1 }), 16, dx, FLOOR_Y + 76, dy, 1, 0.7, 0.7);
    }
    box(root, M.counter, 260, 54, 50, wx + 300, FLOOR_Y + 27, wy + d / 2 - 90, { cast: true });
    const desk = box(root, M.accent, 90, 10, 30, wx + 300, FLOOR_Y + 60, wy + d / 2 - 90, {});
    addInteract(null, desk, { type: 'shop', shop: 'accessory', label: '악세서리 구경하고 사기', x: wx + 300, y: wy + d / 2 - 90, marker: false });
    addSpotRing(wx + 300, wy + d / 2 - 42, P.accent, 24, FLOOR_Y);
    const sign = makeLabelSprite('모자 · 선글라스 · 왕관 · 날개', { scaleH: 26, w: 480, h: 78, bg: 'rgba(255,255,255,0.94)', fg: '#6a2f52', border: P.accent });
    sign.position.set(wx, FLOOR_Y + 140, wy - d / 2 + 46);
    root.add(sign);
  }

  // ---- 6) 구름 일터 A / B (층마다 직업이 달라짐) --------------------------------
  for (const slot of [0, 1]) {
    const b = CITY_BLOCKS.find((x) => x.kind === 'work' && x.jobSlot === slot);
    if (!b) continue;
    const job = JOBS[slot];
    b.currentJob = job.id;
    buildHall(b, { label: job.name, wallMat: M.wall3, wallMat2: M.wall, roofMat: M.roof });
    const { wx, wy, w, d } = b;
    // rows of desks with monitors (6 desks)
    for (let r = 0; r < 2; r += 1) {
      for (let c = 0; c < 3; c += 1) {
        const dx = wx - 320 + c * 320;
        const dy = wy - 90 + r * 170;
        box(root, M.wood, 150, 8, 70, dx, FLOOR_Y + 40, dy, { cast: true });
        box(root, M.dark, 8, 38, 8, dx - 60, FLOOR_Y + 19, dy, {});
        box(root, M.dark, 8, 38, 8, dx + 60, FLOOR_Y + 19, dy, {});
        box(root, M.dark, 54, 36, 6, dx, FLOOR_Y + 63, dy - 12, { rx: -0.12 });
        box(root, M.glassSolid, 46, 28, 2, dx, FLOOR_Y + 63, dy - 8.4, { rx: -0.12 });
        // desk chairs (you can sit and work is via the work hotspot)
        addSeat(`work${slot}-chair-${r}${c}`, dx, dy + 56, Math.PI, { top: 19, kind: 'office-chair', backH: 34, baseY: FLOOR_Y });
        stats.chairs += 1;
      }
    }
    // work station hotspot near the front centre
    const podium = cyl(root, M.accent, 30, 34, 46, wx, FLOOR_Y + 23, wy + d / 2 - 90, { cast: true });
    const screen = box(root, M.glassSolid, 70, 44, 5, wx, FLOOR_Y + 66, wy + d / 2 - 90, {});
    cyl(root, M.dark, 5, 5, 30, wx, FLOOR_Y + 46, wy + d / 2 - 90, {});
    addInteract(podium, screen, { type: 'work', job: job.id, jobName: job.name, label: `${job.name} 안내판`, x: wx, y: wy + d / 2 - 90 });
    addSpotRing(wx, wy + d / 2 - 44, P.accent, 26, FLOOR_Y);
    const sign = makeLabelSprite(`${job.name} · 일터`, { scaleH: 26, w: 420, h: 78, bg: 'rgba(255,255,255,0.94)', fg: '#2f3a66', border: P.accent });
    sign.position.set(wx, FLOOR_Y + 140, wy - d / 2 + 46);
    root.add(sign);
    // v4.1.0: 안내판 — 업무용 의자에 앉아 근무하면 급여 지급
    const howto = makeLabelSprite('업무용 의자에 앉아 근무 · 1시간(10초) / 2시간(20초) / 3시간(30초)', { scaleH: 20, w: 560, h: 54, bg: 'rgba(255,255,255,0.94)', fg: '#2f3a66', border: P.accent });
    howto.position.set(wx, FLOOR_Y + 104, wy + d / 2 - 24);
    root.add(howto);
    // tall office tower floors above the hall (visual high-rise)
    for (let k = 1; k <= 3; k += 1) {
      box(root, M.glass, w - 80, 4, d - 80, wx, b.h + 34 + k * 44, wy, {});
      box(root, M.window || M.glassSolid, w - 30, 34, 8, wx, b.h + 36 + k * 44, wy - d / 2 + 4, {});
    }
    for (let i = 0; i < 6; i += 1) stats.windows += 1;
  }

  // ---- 7) 자동차 전시장 ---------------------------------------------------------
  {
    const b = CITY_BLOCKS.find((x) => x.kind === 'dealer');
    buildHall(b, { label: '자동차 전시장', wallMat: M.wall, wallMat2: M.wall2, roofMat: M.roof });
    const { wx, wy, w, d } = b;
    const showCars = ['compact', 'sedan', 'sports', 'cloud_convertible'];
    showCars.forEach((id, i) => {
      const cx = wx - 390 + i * 260;
      const cy = wy - 60;
      cyl(root, M.trim, 70, 76, 12, cx, FLOOR_Y + 6, cy, { cast: true });
      const car = buildVehicle(id);
      root.add(car.group);
      car.group.position.set(cx, FLOOR_Y + 12, cy);
      car.group.rotation.y = i % 2 ? -0.5 : 0.5;
      car.group.scale.setScalar(0.92);
      animated.cars.push(car);
      stats.parkedCars += 1;
    });
    box(root, M.counter, 280, 54, 50, wx, FLOOR_Y + 27, wy + d / 2 - 90, { cast: true });
    const desk = box(root, M.accent, 96, 10, 30, wx, FLOOR_Y + 60, wy + d / 2 - 90, {});
    addInteract(null, desk, { type: 'shop', shop: 'dealer', label: '자동차 전시장 상담하기', x: wx, y: wy + d / 2 - 90, marker: false });
    addSpotRing(wx, wy + d / 2 - 42, P.accent, 26, FLOOR_Y);
    const sign = makeLabelSprite('소형차 · 세단 · 스포츠카 · 구름 오픈카', { scaleH: 26, w: 560, h: 78, bg: 'rgba(255,255,255,0.94)', fg: '#2f3a66', border: P.accent });
    sign.position.set(wx, FLOOR_Y + 132, wy - d / 2 + 46);
    root.add(sign);
  }

  // ---- 8) 주거 단지 (5가지 집) ---------------------------------------------------
  {
    const b = CITY_BLOCKS.find((x) => x.kind === 'housing');
    const { wx, wy } = b;
    const lots = [
      { k: 0, x: wx - 420, y: wy - 185 },
      { k: 1, x: wx, y: wy - 185 },
      { k: 2, x: wx + 420, y: wy - 185 },
      { k: 3, x: wx - 210, y: wy + 175 },
      { k: 4, x: wx + 210, y: wy + 175 }
    ];
    for (const lot of lots) {
      const hk = HOUSE_KINDS[lot.k];
      const hx = lot.x, hy = lot.y;
      // lot slab
      box(root, M.sidewalk, hk.w + 50, 2, hk.d + 50, hx, 1.4, hy, { receive: true });
      // house body (2 stories for villa+)
      const stories = hk.id === 'studio' || hk.id === 'row_house' ? 1 : 2;
      const storyH = hk.h / stories;
      for (let s = 0; s < stories; s += 1) {
        box(root, s % 2 ? M.wall2 : M.wall, hk.w, storyH - 4, hk.d, hx, 2.5 + s * storyH + (storyH - 4) / 2, hy, { cast: true, receive: true });
        box(root, M.glassSolid, hk.w - 60, storyH * 0.38, 6, hx, 2.5 + s * storyH + storyH * 0.52, hy + hk.d / 2 + 1.5, {});
        box(root, M.glassSolid, 40, storyH * 0.5, 6, hx - hk.w * 0.28, 2.5 + s * storyH + storyH * 0.5, hy - hk.d / 2 - 0.5, {});
        stats.windows += 1;
      }
      // roof
      if (hk.id === 'penthouse') {
        box(root, M.roof, hk.w + 20, 10, hk.d + 20, hx, 2.5 + hk.h + 4, hy, { cast: true });
        box(root, M.glassSolid, hk.w - 50, 34, hk.d - 50, hx, 2.5 + hk.h + 26, hy, {});
        // roof deck railings
        box(root, M.trim, hk.w + 10, 12, 4, hx, 2.5 + hk.h + 10, hy + hk.d / 2 + 6, {});
        box(root, M.trim, hk.w + 10, 12, 4, hx, 2.5 + hk.h + 10, hy - hk.d / 2 - 6, {});
      } else if (hk.id === 'townhouse') {
        box(root, M.roof, hk.w + 24, 16, hk.d + 24, hx, 2.5 + hk.h + 6, hy, { rx: 0, cast: true });
        cone(root, M.roof, hk.w * 0.62, 70, hx, 2.5 + hk.h + 48, hy, { four: true, ry: Math.PI / 4 });
      } else if (hk.id === 'villa') {
        box(root, M.roof, hk.w + 18, 12, hk.d + 18, hx, 2.5 + hk.h + 4, hy, { cast: true });
        // terrace railing on the roof
        box(root, M.trim, hk.w, 14, 5, hx, 2.5 + hk.h + 16, hy + hk.d / 2 + 4, {});
      } else if (hk.id === 'row_house') {
        box(root, M.roof, hk.w + 10, 12, hk.d + 12, hx, 2.5 + hk.h + 4, hy, { cast: true });
        // shared wall with neighbour unit
        box(root, M.wall3, hk.w, hk.h, 16, hx, 2.5 + hk.h / 2, hy, {});
      } else {
        box(root, M.roof, hk.w + 14, 12, hk.d + 14, hx, 2.5 + hk.h + 4, hy, { cast: true });
        box(root, M.trim, 70, 8, 40, hx - 40, 2.5 + hk.h + 12, hy, {});
        sph(root, M.roof, 12, hx + 40, 2.5 + hk.h + 12, hy, 1, 0.8, 1);
      }
      // door + label
      box(root, M.wood, 40, 64, 8, hx, 34, hy + hk.d / 2 + 3, { cast: true });
      const label = makeLabelSprite(hk.name, { scaleH: 34, w: 300, h: 84, bg: 'rgba(255,255,255,0.97)', fg: '#17224d', border: P.accent });
      label.position.set(hx, 2.5 + hk.h + (hk.id === 'townhouse' ? 104 : 44), hy + hk.d / 2 - 20);
      root.add(label);
      // front door hotspot
      const doorMesh = box(root, M.accent, 52, 68, 10, hx, 36, hy + hk.d / 2 + 8, {});
      addInteract(null, doorMesh, { type: 'shop', shop: 'housing', homeId: hk.id, label: `${hk.name} 보기 / 구매`, x: hx, y: hy + hk.d / 2 + 8, marker: false });
      addSpotRing(hx, hy + hk.d / 2 + 46, P.accent, 22);
      // porch bench (rest spot marker)
      addBench(`home-bench-${hk.id}`, hx + hk.w / 2 + 44, hy + hk.d / 2 - 10, Math.PI / 2);
      const restRing = addSpotRing(hx - hk.w / 2 - 40, hy + hk.d / 2 + 30, '#ffb86b', 20);
      restRing.userData.interact = {
        type: 'rest', label: '내 집에서 휴식하기', x: hx - hk.w / 2 - 40, y: hy + hk.d / 2 + 30, floor: f
      };
      pickables.push(restRing);
      interactives.push({ ...restRing.userData.interact, homeId: hk.id });
      stats.houses += 1;
    }
    // fences & trees around the district
    for (let i = 0; i < 6; i += 1) addTree(wx - 560 + i * 224, wy + 320, 0.8);
    addAirSign('sign-housing', '주거 단지', wx, wy - 185, 425, { scaleH: 72, baseY: 155 });
  }

  // ---- 9) 구름 공원 (v4.3.0: 동쪽을 무기 매장에 내어 주고 740 폭으로 다듬음) --------------------------------
  {
    const b = CITY_BLOCKS.find((x) => x.kind === 'park');
    const { wx, wy } = b;
    const pondX = wx - 170;
    // pond
    cyl(root, M.grass, 190, 190, 1.4, pondX, 1.1, wy - 60, { receive: true });
    const water = cyl(root, M.water, 150, 150, 2.6, pondX, 1.5, wy - 60, {});
    torus(root, M.wood, 156, 8, pondX, 2.4, wy - 60, { rx: Math.PI / 2, radial: 8, tubular: 36 });
    // little wooden bridge
    box(root, M.wood, 64, 6, 210, pondX, 9, wy - 60, {});
    for (const sx of [-26, 26]) box(root, M.wood, 5, 16, 210, pondX + sx, 21, wy - 60, {});
    // pavilion (정자) with 4 benches
    const px = wx + 170, py = wy - 110;
    for (const [dx, dz] of [[-70, -70], [70, -70], [-70, 70], [70, 70]]) cyl(root, M.wood, 8, 9, 110, px + dx, 55, py + dz, { cast: true });
    cone(root, M.roof, 120, 70, px, 145, py, { four: false, ry: Math.PI / 8 });
    cyl(root, M.trim, 104, 112, 8, px, 112, py, {});
    // path stones
    for (let i = 0; i < 64; i += 1) {
      const a = i * 0.42;
      const r = 40 + i * 4.2;
      const sx = wx + Math.cos(a) * r * 0.62;
      const sy = wy + Math.sin(a * 1.3) * 250;
      if (Math.abs(sx - wx) > 320 || Math.abs(sy - wy) > 330) continue;
      batch.cyl(M.trim, 13, 1.6, sx, 1.2, sy);
      stats.pathStones += 1;
    }
    // flower beds
    for (let i = 0; i < 6; i += 1) {
      const fx = wx - 220 + (i % 3) * 220, fy = wy + 260 - Math.floor(i / 3) * 110;
      batch.cyl(M.wood, 40, 8, fx, 4, fy);
      for (let k = 0; k < 6; k += 1) {
        const a = (k / 6) * Math.PI * 2;
        batch.sph(mat(['#ff8fa3', '#ffe066', '#c3a6ff', '#8fd3ff'][(i + k) % 4], { roughness: 0.6 }), 7, fx + Math.cos(a) * 22, 12, fy + Math.sin(a) * 18);
      }
      stats.flowerBeds += 1;
    }
    // trees
    for (let i = 0; i < 16; i += 1) {
      const tx = wx - 320 + ((i * 173) % 640);
      const ty = wy - 310 + ((i * 97) % 620);
      if (Math.hypot(tx - pondX, ty - (wy - 60)) < 185) continue;
      if (Math.abs(tx - px) < 150 && Math.abs(ty - py) < 150) continue;
      addTree(tx, ty, 0.85 + (i % 3) * 0.14);
    }
    // benches around the pond + pavilion
    const benchAngles = [0.2, 1.1, 2.0, 2.9, 3.8, 4.7, 5.6];
    benchAngles.forEach((a, i) => {
      const bx = pondX + Math.cos(a) * 196;
      const by = wy - 60 + Math.sin(a) * 196;
      addBench(`park-bench-${i}`, bx, by, Math.atan2(pondX - bx, wy - 60 - by));
    });
    addBench('park-pavilion-bench-0', px - 60, py + 40, Math.PI);
    addBench('park-pavilion-bench-1', px + 60, py + 40, Math.PI);
    addAirSign('sign-park', '구름 공원', wx, wy + 40, 285, { scaleH: 70, baseY: 0 });
  }

  // ---- 9-2) 무기 매장 (v4.3.0 · 19번째 장소 — 2층 이상에서만 이용 · 1층은 잠금 안내) --------------------------
  {
    const b = CITY_BLOCKS.find((x) => x.kind === 'weapon');
    if (b) {
      buildHall(b, { label: '무기 매장 (2F+)', wallMat: M.wall, wallMat2: M.wall3, roofMat: M.roof, signScaleH: 62 });
      const { wx, wy, w, d } = b;
      const locked = f < WEAPON_SHOP.minFloor; // 1층에서는 잠금 안내
      const steelMat = mat('#cfd7ee', { roughness: 0.35, metalness: 0.4 });
      const redMat = mat('#c0392b', { roughness: 0.5, emissive: '#c0392b', emissiveDay: 0.12, emissiveNight: 0.5 });
      const woodMat = M.wood;
      // 벽쪽 진열대 배경판
      box(root, steelMat, w - 130, 118, 14, wx, FLOOR_Y + 74, wy - d / 2 + 36, { cast: true });
      const banner = makeLabelSprite('전술 단검 · 권총 · 돌격 소총 · 수류탄 · 구름 전투기', { scaleH: 20, w: 470, h: 54, bg: 'rgba(255,255,255,0.95)', fg: '#2a3152', border: P.accent });
      banner.position.set(wx, FLOOR_Y + 146, wy - d / 2 + 46);
      root.add(banner);
      // 3D 진열대 5개: 칼 · 총 · 소총 · 폭탄 · 전투기 축소 모형
      const displays = [
        { id: 'combat_knife', label: '전술 단검', scale: 1.5 },
        { id: 'pistol', label: '권총', scale: 1.7 },
        { id: 'rifle', label: '돌격 소총', scale: 1.25 },
        { id: 'grenade', label: '수류탄', scale: 1.5 },
        { id: 'cloud_jet', label: '구름 전투기', scale: 0.42 }
      ];
      displays.forEach((disp, i) => {
        const dx = wx - 196 + i * 98;
        const dy = wy - 62;
        // 받침대 (pedestal)
        box(root, woodMat, 78, 40, 74, dx, FLOOR_Y + 20, dy, { cast: true });
        box(root, M.glassSolid, 84, 8, 80, dx, FLOOR_Y + 44, dy, {});
        box(root, redMat, 84, 3, 20, dx, FLOOR_Y + 49, dy + 24, {});
        const model = buildWeapon(disp.id, disp.scale);
        model.group.position.set(dx, FLOOR_Y + 48 + (disp.id === 'cloud_jet' ? 20 : 8), dy);
        model.group.rotation.y = -0.35;
        root.add(model.group);
        stats.weaponDisplays += 1;
        const tag = makeLabelSprite(disp.label, { scaleH: 14, w: 118, h: 36, bg: 'rgba(255,255,255,0.94)', fg: '#2a3152', border: P.accent });
        tag.position.set(dx, FLOOR_Y + 108, dy - 28);
        root.add(tag);
      });
      // 카운터 + 상점 상호작용
      box(root, M.counter, 260, 54, 50, wx, FLOOR_Y + 27, wy + d / 2 - 96, { cast: true });
      const desk = box(root, M.accent, 90, 10, 30, wx, FLOOR_Y + 60, wy + d / 2 - 96, {});
      const interactLabel = locked ? '무기 매장 · 2층 이상에서만 이용할 수 있어요' : '무기 매장 · 무기 구매';
      addInteract(null, desk, { type: 'shop', shop: 'weapon', label: interactLabel, x: wx, y: wy + d / 2 - 96, marker: false });
      addSpotRing(wx, wy + d / 2 - 44, locked ? '#8a94b5' : P.accent, 24, FLOOR_Y);
      // 안내판: 1층은 잠금 안내, 2층 이상은 이용 안내
      const infoText = locked ? '무기 매장 · 2층 이상에서만 이용할 수 있어요 (1층 무효)' : '칼 · 총 · 폭탄 · 전투기 판매 · 2층 이상에서는 어디서나 자유 전투';
      const howto = makeLabelSprite(infoText, { scaleH: 18, w: 470, h: 48, bg: locked ? 'rgba(244,246,252,0.96)' : 'rgba(255,255,255,0.95)', fg: locked ? '#5a6487' : '#2a3152', border: locked ? '#8a94b5' : P.accent });
      howto.position.set(wx, FLOOR_Y + 112, wy + d / 2 - 26);
      root.add(howto);
      stats.weaponShop = true;
      stats.weaponLocked = locked;
    }
  }

  // ---- 10) 구름 운동장 ----------------------------------------------------------------
  {
    const b = CITY_BLOCKS.find((x) => x.kind === 'sports');
    const { wx, wy } = b;
    // soccer pitch
    const fx = wx - 130, fy = wy - 40;
    box(root, mat('#7fd694', { roughness: 0.95 }), 640, 1.6, 380, fx, 1.4, fy, { receive: true });
    box(root, M.white, 640, 0.6, 5, fx, 2.3, fy - 190, {});
    box(root, M.white, 640, 0.6, 5, fx, 2.3, fy + 190, {});
    box(root, M.white, 5, 0.6, 380, fx - 320, 2.3, fy, {});
    box(root, M.white, 5, 0.6, 380, fx + 320, 2.3, fy, {});
    box(root, M.white, 5, 0.6, 380, fx, 2.3, fy, {});
    torus(root, M.white, 50, 3, fx, 2.4, fy, { rx: Math.PI / 2, radial: 6, tubular: 32 });
    for (const side of [-1, 1]) {
      const gx = fx + side * 320;
      for (const s of [-1, 1]) cyl(root, M.white, 5, 5, 60, gx, 30, fy + s * 44, { cast: true });
      box(root, M.white, 5, 5, 92, gx, 60, fy, { cast: true });
      stats.goals += 1;
    }
    // basketball court
    const bx = wx + 450, by = wy + 110;
    box(root, mat('#e8b078', { roughness: 0.9 }), 260, 1.8, 180, bx, 1.5, by, { receive: true });
    box(root, M.white, 260, 0.6, 4, bx, 2.5, by - 90, {});
    box(root, M.white, 260, 0.6, 4, bx, 2.5, by + 90, {});
    for (const side of [-1, 1]) {
      const hx = bx + side * 118;
      cyl(root, M.dark, 5, 5, 110, hx, 55, by, { cast: true });
      box(root, M.white, 6, 50, 70, hx - side * 10, 106, by, {});
      torus(root, M.red, 15, 2.4, hx - side * 26, 98, by, { rx: Math.PI / 2, radial: 6, tubular: 20 });
      stats.hoops += 1;
    }
    // bleachers (관중석) with seats — 3 rows × 4 seats
    const sx0 = wx - 180, sy0 = wy + 300;
    for (let r = 0; r < 3; r += 1) {
      box(root, M.trim, 560, 14, 44, wx - 60, 8 + r * 26, sy0 - r * 44, { cast: true });
      for (let c = 0; c < 4; c += 1) {
        addSeat(`bleacher-${r}-${c}`, wx - 270 + c * 140, sy0 - r * 44, Math.PI, { top: 18 + r * 26, kind: 'bleacher' });
        stats.chairs += 1;
        stats.bleachers += 1;
      }
    }
    // lighting towers
    for (const [tx, ty] of [[wx - 580, wy - 330], [wx + 580, wy - 330], [wx - 580, wy + 330], [wx + 580, wy + 330]]) {
      batch.cyl(M.dark, 4.5, 150, tx, 75, ty);
      batch.box(M.lampGlow, 46, 20, 8, tx, 158, ty);
    }
    // trees at corners
    addTree(wx - 590, wy - 300, 0.8);
    addTree(wx + 590, wy + 250, 0.8);
    addTree(wx - 590, wy + 250, 0.8);
    addAirSign('sign-sports', '구름 운동장', wx - 60, wy, 255, { scaleH: 70, baseY: 0 });
  }

  // ---- 11) 구름 도서관 & 라운지 -----------------------------------------------------------
  {
    const b = CITY_BLOCKS.find((x) => x.kind === 'library');
    buildHall(b, { label: '구름 도서관', wallMat: M.wall, wallMat2: M.wall3, roofMat: M.roof });
    const { wx, wy, w, d } = b;
    // bookshelves along the back wall
    for (let i = 0; i < 5; i += 1) {
      const sx = wx - 440 + i * 220;
      box(root, M.wood, 180, 130, 34, sx, FLOOR_Y + 65, wy - d / 2 + 46, { cast: true });
      for (let k = 0; k < 4; k += 1) {
        box(root, mat(['#ff8fa3', '#8fd3ff', '#ffd76a', '#9fe0b2', '#c3a6ff'][(i + k) % 5], { roughness: 0.6 }), 160, 20, 26, sx, FLOOR_Y + 20 + k * 28, wy - d / 2 + 62, {});
      }
    }
    // reading tables × 4 (each 4 seats)
    const cols = [wx - 330, wx + 330];
    const rows = [wy - 60, wy + 130];
    let ti = 0;
    for (const rz of rows) for (const cx of cols) { addTable(cx, rz, 34, 4, `lib-t${ti}`, { top: 18 }); ti += 1; }
    // lounge sofa area (6 seats)
    for (let i = 0; i < 6; i += 1) {
      addSeat(`lib-sofa-${i}`, wx - 130 + i * 52, wy - 190, 0, { top: 17, kind: 'sofa', backH: 38, baseY: FLOOR_Y });
      stats.chairs += 1;
    }
    const sign = makeLabelSprite('조용히 책을 읽고 쉬어 가는 곳', { scaleH: 26, w: 460, h: 78, bg: 'rgba(255,255,255,0.94)', fg: '#2f3a66', border: P.accent });
    sign.position.set(wx, FLOOR_Y + 140, wy - d / 2 + 46);
    root.add(sign);
  }

  // ---- 12) 구름 타워 (스카이라인) ---------------------------------------------------------
  {
    const b = CITY_BLOCKS.find((x) => x.kind === 'towers');
    const { wx, wy } = b;
    const towerSpecs = [
      { dx: -340, dy: -140, w: 200, d: 190, h: 460, c: P.wall }, { dx: -90, dy: -150, w: 220, d: 200, h: 560, c: P.wall2 },
      { dx: 190, dy: -130, w: 190, d: 190, h: 480, c: P.wall3 }, { dx: 400, dy: -120, w: 170, d: 170, h: 380, c: P.wall },
      { dx: -180, dy: 150, w: 210, d: 190, h: 420, c: P.wall2 }, { dx: 130, dy: 160, w: 220, d: 200, h: 500, c: P.wall }
    ];
    towerSpecs.forEach((t, i) => {
      const tx = wx + t.dx, ty = wy + t.dy;
      box(root, mat(t.c, { roughness: 0.8 }), t.w, t.h, t.d, tx, t.h / 2 + 1, ty, { cast: true });
      box(root, M.roof, t.w + 14, 14, t.d + 14, tx, t.h + 8, ty, {});
      for (let k = 0; k < Math.floor(t.h / 60); k += 1) {
        for (let c = 0; c < 3; c += 1) {
          box(root, M.lampGlow, t.w / 4, 22, 4, tx - t.w / 3 + c * (t.w / 3), 38 + k * 60, ty + t.d / 2 + 2, {});
          box(root, M.glassSolid, t.w / 4, 22, 4, tx - t.w / 3 + c * (t.w / 3), 38 + k * 60, ty - t.d / 2 - 2, {});
          stats.windows += 2;
        }
      }
      stats.towers += 1;
    });
    addAirSign('sign-towers', '구름 타워', wx, wy - 140, 670, { scaleH: 74, baseY: 585, blockId: 'towers' });
  }

  // ---- 13) 구름 호텔 (스카이라인) -----------------------------------------------------------
  {
    const b = CITY_BLOCKS.find((x) => x.kind === 'hotel');
    const { wx, wy } = b;
    box(root, M.wall, 520, 420, 260, wx, 211, wy - 60, { cast: true });
    box(root, M.wall2, 260, 320, 420, wx - 100, 161, wy + 130, { cast: true });
    box(root, M.roof, 560, 18, 300, wx, 430, wy - 60, {});
    cone(root, M.roof, 150, 70, wx, 470, wy - 60, { four: true, ry: Math.PI / 4 });
    for (let k = 0; k < 6; k += 1) {
      for (let c = 0; c < 5; c += 1) {
        box(root, M.lampGlow, 60, 28, 4, wx - 200 + c * 100, 50 + k * 58, wy - 60 + 132, {});
        stats.windows += 1;
      }
    }
    addAirSign('sign-hotel', '구름 호텔', wx, wy - 60, 600, { scaleH: 74, baseY: 508, blockId: 'hotel' });
    stats.towers += 1;
  }

  // ---- 14) 구름 정원 (산책 공원) ---------------------------------------------------------------
  {
    const b = CITY_BLOCKS.find((x) => x.kind === 'garden');
    const { wx, wy } = b;
    // winding path
    for (let i = 0; i < 40; i += 1) {
      const t = i / 39;
      const sx = wx - 560 + t * 1120;
      const sy = wy + Math.sin(t * Math.PI * 3) * 140;
      batch.cyl(M.trim, 18, 1.4, sx, 1.2, sy);
      stats.pathStones += 1;
    }
    // gazebo
    const gx = wx, gy = wy - 230;
    cyl(root, M.wood, 110, 110, 8, gx, 6, gy, { cast: true });
    for (const [dx, dz] of [[-70, -70], [70, -70], [-70, 70], [70, 70]]) cyl(root, M.trim, 7, 8, 120, gx + dx, 68, gy + dz, { cast: true });
    cone(root, M.roof, 130, 70, gx, 160, gy, {});
    sph(root, M.lampGlow, 12, gx, 118, gy);
    // benches 6
    [[-380, 90, 0.6], [-190, 180, 0.2], [190, 180, -0.2], [380, 90, -0.6], [0, 250, Math.PI], [-330, -80, 1.4]].forEach((s, i) => {
      addBench(`garden-bench-${i}`, wx + s[0], wy + s[1], s[2]);
    });
    // trees 14
    for (let i = 0; i < 14; i += 1) {
      const tx = wx - 560 + ((i * 211) % 1120);
      const ty = wy - 260 + ((i * 131) % 520);
      if (Math.hypot(tx - gx, ty - gy) < 140) continue;
      addTree(tx, ty, 0.9 + (i % 3) * 0.15);
    }
    // flower beds 8
    for (let i = 0; i < 8; i += 1) {
      const fx = wx - 450 + (i % 4) * 300, fy = wy + (i < 4 ? -60 : -110);
      batch.cyl(M.wood, 42, 7, fx, 3.5, fy);
      for (let k = 0; k < 5; k += 1) {
        const a = (k / 5) * Math.PI * 2;
        batch.sph(mat(['#ff8fa3', '#ffe066', '#c3a6ff', '#8fd3ff'][(i + k) % 4], { roughness: 0.6 }), 7, fx + Math.cos(a) * 22, 11, fy + Math.sin(a) * 16);
      }
      stats.flowerBeds += 1;
    }
    addAirSign('sign-garden', '구름 정원', wx, wy + 40, 275, { scaleH: 70, baseY: 0 });
  }

  // ---- 15) 구름 농장 ---------------------------------------------------------------------------
  {
    const b = CITY_BLOCKS.find((x) => x.kind === 'farm');
    const { wx, wy } = b;
    // barn
    const bx = wx - 380, by = wy - 150;
    box(root, mat('#ffb3a1', { roughness: 0.8 }), 280, 160, 220, bx, 81, by, { cast: true });
    cone(root, M.roof, 210, 90, bx, 205, by, { four: true, ry: Math.PI / 4 });
    box(root, M.wood, 70, 100, 8, bx, 52, by + 112, {});
    // crop rows
    for (let r = 0; r < 3; r += 1) {
      for (let c = 0; c < 6; c += 1) {
        const cx = wx - 180 + c * 110, cy = wy - 200 + r * 140;
        batch.box(M.wood, 96, 4, 10, cx, 3, cy);
        batch.sph(M.leaf, 15, cx, 14, cy, 1, 0.8, 1);
        batch.sph(M.leaf2, 11, cx + 22, 11, cy + 5);
        batch.sph(mat('#ff8fa3', { roughness: 0.6 }), 5, cx - 22, 12, cy - 5);
      }
    }
    // windmill
    const mx = wx + 420, my = wy - 160;
    cyl(root, M.wall, 58, 76, 220, mx, 110, my, { cast: true });
    cone(root, M.roof, 72, 60, mx, 248, my, {});
    const blades = new THREE.Group();
    blades.position.set(mx, 230, my + 70);
    for (let i = 0; i < 4; i += 1) {
      const arm = box(blades, M.trim, 16, 120, 5, 0, 0, 0, {});
      arm.geometry = G.box();
      arm.position.set(Math.sin((i / 4) * Math.PI * 2) * 56, Math.cos((i / 4) * Math.PI * 2) * 56, 0);
      arm.rotation.z = -(i / 4) * Math.PI * 2;
      arm.castShadow = true;
    }
    root.add(blades);
    animated.windmill = blades;
    // hay bales & benches
    for (let i = 0; i < 4; i += 1) cyl(root, mat('#f0d27a', { roughness: 0.9 }), 26, 26, 44, wx + 120 + i * 80, 22, wy + 240, { rx: Math.PI / 2 });
    addBench('farm-bench-0', wx - 40, wy + 280, Math.PI);
    addBench('farm-bench-1', wx + 60, wy + 280, Math.PI);
    addTree(wx - 560, wy + 300, 0.9);
    addTree(wx + 560, wy + 280, 0.9);
    addTree(wx + 580, wy - 300, 0.9);
    addAirSign('sign-farm', '구름 농장', wx, wy + 60, 305, { scaleH: 70, baseY: 0 });
  }

  // ---- 16) 구름 도박장 (돌림판 라운지 · v4.1.0) -------------------------------------------------
  {
    const b = CITY_BLOCKS.find((x) => x.kind === 'casino');
    if (b) {
      buildHall(b, { label: '구름 도박장', wallMat: M.wall, wallMat2: M.wall3, roofMat: M.roof, signScaleH: 62 });
      const { wx, wy, w, d } = b;
      const tx = wx, ty = wy + 16;
      // v4.1.0: 조명·금장을 절제한 따뜻한 카지노 톤 (네온 없음)
      const gold = mat('#d9a827', { roughness: 0.35, metalness: 0.3, emissive: '#d9a827', emissiveDay: 0.18, emissiveNight: 0.9 });
      const felt = mat('#1f6b4f', { roughness: 0.85 });
      // 중앙 돌림판 테이블 (원형)
      cyl(root, M.wood, 62, 62, 9, tx, FLOOR_Y + 27, ty, { cast: true });
      cyl(root, M.counter, 58, 58, 6, tx, FLOOR_Y + 34.5, ty, {});
      torus(root, gold, 58, 3.6, tx, FLOOR_Y + 38, ty, { rx: Math.PI / 2, radial: 8, tubular: 40 });
      cyl(root, M.dark, 18, 24, 28, tx, FLOOR_Y + 14, ty, {});
      // 회전하는 3D 돌림판 (색 섹터 텍스처 원판 + 중앙 금장 허브)
      const wheelTex = makeRouletteTexture();
      const wheelMat = wheelTex
        ? new THREE.MeshBasicMaterial({ map: wheelTex, transparent: false })
        : mat('#3b5bdb', { roughness: 0.4 });
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(46, 46, 4, 48), wheelMat);
      wheel.position.set(tx, FLOOR_Y + 40.5, ty);
      wheel.castShadow = true;
      root.add(wheel);
      sph(root, gold, 7, tx, FLOOR_Y + 43.5, ty, 1, 0.7, 1);
      animated.roulette = { wheel, angle: 0 };
      stats.roulette = true;
      // 판돈 칩 더미 (장식)
      for (let i = 0; i < 6; i += 1) {
        const a = (i / 6) * Math.PI * 2 + 0.55;
        const px = tx + Math.sin(a) * 50, pz = ty + Math.cos(a) * 50;
        cyl(root, i % 2 ? M.red : M.green, 6, 6, 5, px, FLOOR_Y + 40.5, pz, {});
      }
      // 돌림판 테이블 의자 6석 (casino-seat-0..5 — 서버 CLOUD_CASINO_SEATS와 같은 id)
      for (let i = 0; i < 6; i += 1) {
        const a = (i / 6) * Math.PI * 2;
        const sx = tx + Math.sin(a) * 86;
        const sy = ty + Math.cos(a) * 86;
        const yaw = Math.atan2(tx - sx, ty - sy);
        const seat = addSeat(`casino-seat-${i}`, sx, sy, yaw, { top: 20, kind: 'casino', baseY: FLOOR_Y, color: '#e0b13a', backH: 30, backMat: M.dark });
        seat.table = { x: tx, y: ty };
        stats.chairs += 1;
      }
      // 벽쪽 안내판 · 펠트 카펫 · 칩 카운터 · 슬롯 머신 장식
      box(root, felt, w - 180, 1.2, 120, wx, FLOOR_Y + 0.7, ty, { receive: true });
      box(root, M.dark, 54, 84, 30, wx - 210, FLOOR_Y + 42, wy - d / 2 + 60, { cast: true });
      box(root, M.lampGlow, 30, 34, 4, wx - 210, FLOOR_Y + 58, wy - d / 2 + 76, {});
      box(root, M.dark, 54, 84, 30, wx + 210, FLOOR_Y + 42, wy - d / 2 + 60, { cast: true });
      box(root, M.lampGlow, 30, 34, 4, wx + 210, FLOOR_Y + 58, wy - d / 2 + 76, {});
      box(root, M.counter, 120, 50, 44, wx, FLOOR_Y + 25, wy - d / 2 + 84, { cast: true });
      const board = makeLabelSprite('돌림판 · 2명 이상 앉아서 판돈을 걸어요 · 승자가 판돈을 다 가져가요', { scaleH: 22, w: 540, h: 60, bg: 'rgba(255,255,255,0.95)', fg: '#4a3200', border: '#d9a827' });
      board.position.set(wx, FLOOR_Y + 132, wy - d / 2 + 46);
      root.add(board);
    }
  }

  // ---- 17) 구름 주차장 (구경용 작은 차고) ----------------------------------------------------------
  {
    const b = CITY_BLOCKS.find((x) => x.kind === 'parking');
    const { wx, wy } = b;
    box(root, M.road, 520, 0.8, 640, wx, 1.4, wy, { receive: true });
    for (let r = 0; r < 3; r += 1) {
      for (let c = 0; c < 2; c += 1) {
        const px = wx - 130 + c * 260, py = wy - 200 + r * 200;
        batch.box(M.white, 5, 0.7, 150, px - 105, 1.9, py);
        batch.box(M.white, 5, 0.7, 150, px + 105, 1.9, py);
      }
    }
    const parked = ['compact', 'sedan', 'sports', 'cloud_convertible', 'sedan', 'compact'];
    parked.forEach((id, i) => {
      const px = wx - 130 + (i % 2) * 260, py = wy - 200 + Math.floor(i / 2) * 200;
      const car = buildVehicle(id);
      root.add(car.group);
      car.group.position.set(px, 1.8, py);
      car.group.rotation.y = i % 2 ? 0 : Math.PI;
      car.group.scale.setScalar(0.86);
      animated.cars.push(car);
      stats.parkedCars += 1;
    });
    addAirSign('sign-parking', '구름 주차장', wx, wy, 190, { scaleH: 62, baseY: 0 });
  }

  // ---- 18) 구름 결투장 (v4.2.0 · 18번째 장소 — 무대 안에서만 대결 가능) ----------------------------------------
  {
    const b = CITY_BLOCKS.find((x) => x.kind === 'arena');
    if (b) {
      const { wx, wy } = b;
      const ax = wx, ay = wy;
      const ringHalf = 180; // 코너 기둥 반폭 — 전투 경계(ARENA.halfW 190) 안쪽
      const stone = mat('#e6eaf6', { roughness: 0.9 });
      const canvasMat = mat('#cfd7ee', { roughness: 0.88 });
      const postMat = mat('#33406e', { roughness: 0.5, metalness: 0.2 });
      const ropeMat = mat('#f7f9ff', { roughness: 0.6 });
      const cornerMat = mat(P.accent, { roughness: 0.55, emissive: P.accent, emissiveDay: 0.12, emissiveNight: 0.5 });
      // 바닥 매트 + 사각 링 무대
      box(root, stone, 540, 1.0, 640, ax, 0.9, ay, { receive: true });
      const ringFloor = box(root, canvasMat, ringHalf * 2 + 26, 0.8, ringHalf * 2 + 26, ax, 1.3, ay, { receive: true });
      ringFloor.userData.ground = true;
      pickables.push(ringFloor);
      // 경계 페인트 라인 (4면) + 중앙 원형 마크
      box(root, M.white, ringHalf * 2 + 10, 0.35, 9, ax, 1.85, ay - ringHalf, {});
      box(root, M.white, ringHalf * 2 + 10, 0.35, 9, ax, 1.85, ay + ringHalf, {});
      box(root, M.white, 9, 0.35, ringHalf * 2 + 10, ax - ringHalf, 1.85, ay, {});
      box(root, M.white, 9, 0.35, ringHalf * 2 + 10, ax + ringHalf, 1.85, ay, {});
      torus(root, M.white, 52, 3.6, ax, 1.9, ay, { rx: Math.PI / 2, radial: 6, tubular: 32 });
      cyl(root, cornerMat, 11, 11, 0.4, ax, 1.95, ay, {});
      // 코너 기둥 4개 + 램프 캡
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        const px = ax + sx * ringHalf, pz = ay + sz * ringHalf;
        cyl(root, postMat, 9, 9, 122, px, 62, pz, { cast: true });
        cyl(root, cornerMat, 12, 12, 9, px, 6, pz, {});
        sph(root, M.lampGlow, 7.5, px, 128, pz, 1, 1.25, 1);
      }
      // 로프 3줄 (4면 × 3단 — 가운데 줄은 강조색)
      const ropeHeights = [46, 74, 102];
      for (const hy of ropeHeights) {
        for (const sz of [-1, 1]) box(root, hy === 74 ? cornerMat : ropeMat, ringHalf * 2, 5, 5, ax, hy, ay + sz * ringHalf, {});
        for (const sx of [-1, 1]) box(root, hy === 74 ? cornerMat : ropeMat, 5, 5, ringHalf * 2, ax + sx * ringHalf, hy, ay, {});
      }
      // 남쪽 입구 아치 (기둥 2 + 상단 빔 + 입구 간판)
      const archZ = ay + ringHalf + 36;
      for (const sx of [-1, 1]) {
        cyl(root, postMat, 10, 10, 132, ax + sx * 78, 67, archZ, { cast: true });
        sph(root, cornerMat, 10, ax + sx * 78, 138, archZ);
      }
      box(root, postMat, 176, 14, 14, ax, 130, archZ, { cast: true });
      const archLabel = makeLabelSprite('결투장 입구', { scaleH: 14, w: 168, h: 40, bg: 'rgba(255,255,255,0.95)', fg: '#17224d', border: P.accent });
      archLabel.position.set(ax, 152, archZ);
      root.add(archLabel);
      // 관람석 벤치 6개 (서 2 · 동 2 · 북 2)
      for (let i = 0; i < 2; i += 1) {
        addBench(`arena-bench-w${i}`, ax - b.w / 2 + 46, ay - 110 + i * 220, Math.PI / 2);
        addBench(`arena-bench-e${i}`, ax + b.w / 2 - 46, ay - 110 + i * 220, -Math.PI / 2);
        addBench(`arena-bench-n${i}`, ax - 150 + i * 300, ay - ringHalf - 42, 0);
      }
      addLamp(ax - ringHalf - 44, ay - ringHalf - 44);
      addLamp(ax + ringHalf + 44, ay - ringHalf - 44);
      // 크고 선명한 공중 장소명
      addAirSign('sign-arena', '구름 결투장', ax, ay, 300, { scaleH: 72, baseY: 0, blockId: 'arena' });
      stats.arena = true;
    }
  }

  } // end 1~5F blocks


  // ---- v4.4.0: 6층 천상 궁전 전용 블록 — 하늘·황금 대리석·네온·크리스탈 랜드마크 -------------------------
  if (f === 6) {
    const goldMat = mat('#ffd76a', { roughness: 0.3, metalness: 0.4, emissive: '#ffd76a', emissiveDay: 0.18, emissiveNight: 0.9 });
    const goldLite = mat('#fff3c4', { roughness: 0.25, metalness: 0.35, emissive: '#fff3c4', emissiveDay: 0.2, emissiveNight: 0.8 });
    const marbleW = mat('#fff8e8', { roughness: 0.3, metalness: 0.15 });
    const crystalMat = mat('#9fe8ff', { roughness: 0.08, metalness: 0.4, opacity: 0.78, transparent: true, emissive: '#8fe0ff', emissiveDay: 0.45, emissiveNight: 1.8 });
    const pinkCrystal = mat('#ff9fe0', { roughness: 0.08, metalness: 0.4, opacity: 0.78, transparent: true, emissive: '#ff8fd8', emissiveDay: 0.45, emissiveNight: 1.8 });
    const neon = mat('#ffe066', { roughness: 0.3, emissive: '#ffd24d', emissiveDay: 0.9, emissiveNight: 2.6 });
    const darkMarble = mat('#4a3a86', { roughness: 0.35, metalness: 0.3 });
    const hallBase = { wallMat: M.wall, wallMat2: M.wall2, roofMat: M.roof };
    const addNeonFrame = (wx, wy, w, d, y) => {
      box(root, neon, w, 4, 5, wx, y, wy - d / 2 + 4, {});
      box(root, neon, w, 4, 5, wx, y, wy + d / 2 - 4, {});
      box(root, neon, 5, 4, d, wx - w / 2 + 4, y, wy, {});
      box(root, neon, 5, 4, d, wx + w / 2 - 4, y, wy, {});
      stats.neonStrips += 4;
    };
    const addCrystalSpire = (x, y, h, m = crystalMat) => {
      octa(root, m, 16, x, FLOOR_Y + h, y).scale.set(0.6, h / 16, 0.6);
      stats.crystalSpires += 1;
    };

    // 6-1) 천상 레스토랑 — 6층 초고가 음식 (한 접시 100만 원 이상)
    {
      const b = BLOCKS.find((x) => x.kind === 'sky_dining');
      buildHall(b, { label: '천상 레스토랑', ...hallBase });
      const { wx, wy, w, d, h } = b;
      addNeonFrame(wx, wy, w, d, h + 20);
      // 황금 대리석 카운터 + 주방 배경
      box(root, goldMat, w - 280, 64, 56, wx, FLOOR_Y + 32, wy - d / 2 + 92, { cast: true });
      box(root, goldLite, w - 300, 8, 46, wx, FLOOR_Y + 68, wy - d / 2 + 92, {});
      box(root, M.wall3, w - 200, 150, 18, wx, FLOOR_Y + 78, wy - d / 2 + 38, {});
      for (let i = 0; i < 7; i += 1) {
        const cx = wx - 360 + i * 120;
        sph(root, i % 2 ? goldMat : crystalMat, 15, cx, FLOOR_Y + 74, wy - d / 2 + 84, 1, 0.6, 1);
        cyl(root, goldLite, 5, 5, 26, cx, FLOOR_Y + 94, wy - d / 2 + 66);
      }
      // 크리스털 샹들리에 4개
      for (let i = 0; i < 4; i += 1) {
        const cx = wx - w / 2 + (w * (i + 0.5)) / 4;
        torus(root, goldMat, 26, 2.6, cx, FLOOR_Y + h - 62, wy, { rx: Math.PI / 2, radial: 8, tubular: 28 });
        for (let k = 0; k < 5; k += 1) octa(root, k % 2 ? crystalMat : pinkCrystal, 5.5, cx + Math.cos(k * 1.257) * 20, FLOOR_Y + h - 84, wy + Math.sin(k * 1.257) * 20).scale.set(0.7, 1.7, 0.7);
        stats.crystalSpires += 5;
      }
      // 6개 테이블 × 4의자
      const cols = [wx - 390, wx - 130, wx + 130, wx + 390];
      const rows = [wy - 60, wy + 150];
      let ti = 0;
      for (const rz of rows) for (const cx of cols.slice(0, 3)) { addTable(cx, rz, 30, 4, `skydine-t${ti}`, { top: 19 }); ti += 1; }
      box(root, goldMat, 140, 12, 36, wx, FLOOR_Y + 72, wy - d / 2 + 92, {});
      addInteract(null, box(root, neon, 120, 12, 34, wx, FLOOR_Y + 74, wy - d / 2 + 92, {}), { type: 'shop', shop: 'sky_dining', label: '천상 레스토랑에서 주문하기', x: wx, y: wy - d / 2 + 132, marker: false });
      addSpotRing(wx, wy - d / 2 + 134, '#ffd24d', 24, FLOOR_Y);
      const banner = makeLabelSprite('트러플 캐비어 1,000,000 · 황금 스테이크 2,500,000 · 다이아 샴페인 1,500,000 · 천상 디저트 3,000,000', { scaleH: 22, w: 700, h: 60, bg: 'rgba(255,251,236,0.97)', fg: '#5a3d00', border: '#ffd24d' });
      banner.position.set(wx, FLOOR_Y + 140, wy - d / 2 + 48);
      root.add(banner);
      stats.skyBlocks += 1;
    }

    // 6-2) 천상 부티크 — 6층 전용 매우 비싼 화려한 스킨 3종
    {
      const b = BLOCKS.find((x) => x.kind === 'sky_boutique');
      buildHall(b, { label: '천상 부티크', ...hallBase });
      const { wx, wy, w, d, h } = b;
      addNeonFrame(wx, wy, w, d, h + 20);
      const skins = [
        { skin: 'skin_golden_knight', cfg: { v: 1, body: 'fairy', theme: 'sunset', eyes: 'happy', hair: 'bun', accessory: 'crown', pedestal: 'ring', aura: 'glow' } },
        { skin: 'skin_diamond_prism', cfg: { v: 1, body: 'star', theme: 'midnight', eyes: 'sparkle', hair: 'twin', accessory: 'halo', pedestal: 'starlight', aura: 'sparkles' } },
        { skin: 'skin_galaxy_emperor', cfg: { v: 1, body: 'moon', theme: 'midnight', eyes: 'sparkle', hair: 'bangs', accessory: 'crown', pedestal: 'starlight', aura: 'orbit' } }
      ];
      skins.forEach((sk, i) => {
        const mx = wx - 360 + i * 360;
        const my = wy - 110;
        cyl(root, goldMat, 62, 70, 30, mx, FLOOR_Y + 15, my, { cast: true });
        cyl(root, darkMarble, 54, 62, 10, mx, FLOOR_Y + 34, my, {});
        const av = buildAvatar(normalizeAvatarCfg(sk.cfg), AVATAR_SCALE * 1.25, [], null, sk.skin);
        av.group.position.set(mx, FLOOR_Y + 38, my);
        av.group.rotation.y = 0.12;
        root.add(av.group);
        av.tick(0, 0, { sitting: false, dt: 0.016 });
        animated.mannequins.push(av);
        stats.mannequins += 1;
        const tag = makeLabelSprite(sk.skin === 'skin_golden_knight' ? '황금 기사 갑옷 · 5,000만' : sk.skin === 'skin_diamond_prism' ? '다이아몬드 프리즘 · 1억 5천만' : '은하수 황제 로브 · 5억', { scaleH: 16, w: 230, h: 44, bg: 'rgba(255,251,236,0.97)', fg: '#5a3d00', border: '#ffd24d' });
        tag.position.set(mx, FLOOR_Y + 168, my - 20);
        root.add(tag);
      });
      // 유리 진열장 (크리스털)
      for (let i = 0; i < 3; i += 1) {
        const dx = wx - 360 + i * 360;
        const dy = wy + 130;
        box(root, goldLite, 190, 34, 62, dx, FLOOR_Y + 17, dy, { cast: true });
        box(root, M.glassSolid, 182, 52, 56, dx, FLOOR_Y + 62, dy, {});
        octa(root, i === 0 ? goldMat : i === 1 ? crystalMat : pinkCrystal, 16, dx, FLOOR_Y + 80, dy).scale.set(0.9, 1.2, 0.9);
      }
      box(root, goldMat, 280, 58, 52, wx, FLOOR_Y + 29, wy + d / 2 - 96, { cast: true });
      addInteract(null, box(root, neon, 100, 10, 30, wx, FLOOR_Y + 64, wy + d / 2 - 96, {}), { type: 'shop', shop: 'sky_boutique', label: '천상 부티크 · 스킨 구매', x: wx, y: wy + d / 2 - 54, marker: false });
      addSpotRing(wx, wy + d / 2 - 46, '#ffd24d', 24, FLOOR_Y);
      const banner = makeLabelSprite('황금 기사 갑옷 50,000,000 · 다이아몬드 프리즘 슈트 150,000,000 · 은하수 황제 로브 500,000,000', { scaleH: 20, w: 700, h: 56, bg: 'rgba(255,251,236,0.97)', fg: '#5a3d00', border: '#ffd24d' });
      banner.position.set(wx, FLOOR_Y + 142, wy - d / 2 + 48);
      root.add(banner);
      stats.skyBlocks += 1;
    }

    // 6-3) 천상 주거 — 억 단위 6층 전용 초호화 저택
    {
      const b = BLOCKS.find((x) => x.kind === 'sky_housing');
      buildHall(b, { label: '천상 주거', ...hallBase });
      const { wx, wy, w, d, h } = b;
      addNeonFrame(wx, wy, w, d, h + 20);
      const homes = [
        { id: 'sky_penthouse', name: '스카이 펜트하우스', price: '1억', color: '#dfe8ff' },
        { id: 'royal_palace', name: '로열 팰리스', price: '3억', color: '#ffe08a' },
        { id: 'golden_palace', name: '황금 궁전 저택', price: '10억', color: '#ffd24d' }
      ];
      homes.forEach((hm, i) => {
        const hx = wx - 360 + i * 360;
        const hy = wy - 70;
        box(root, M.sidewalk, 280, 2, 230, hx, FLOOR_Y + 1.4, hy, { receive: true });
        box(root, mat(hm.color, { roughness: 0.35, metalness: 0.25, emissive: '#ffd76a', emissiveDay: 0.1, emissiveNight: 0.5 }), 230, 130, 180, hx, FLOOR_Y + 67, hy, { cast: true });
        box(root, goldMat, 250, 12, 200, hx, FLOOR_Y + 138, hy, {});
        cone(root, goldMat, 160, 64, hx, FLOOR_Y + 176, hy, { four: true, ry: Math.PI / 4, cast: true });
        for (const px of [-100, -35, 35, 100]) cyl(root, goldLite, 8, 8, 120, hx + px, FLOOR_Y + 62, hy + 96, { cast: true });
        sph(root, i === 1 ? pinkCrystal : crystalMat, 12, hx, FLOOR_Y + 216, hy, 1, 1.5, 1);
        stats.crystalSpires += 1;
        box(root, darkMarble, 42, 70, 8, hx, FLOOR_Y + 37, hy + 92, {});
        const nm = makeLabelSprite(`${hm.name} · ${hm.price}`, { scaleH: 18, w: 230, h: 46, bg: 'rgba(255,251,236,0.97)', fg: '#5a3d00', border: '#ffd24d' });
        nm.position.set(hx, FLOOR_Y + 150, hy + 104);
        root.add(nm);
        stats.houses += 1;
      });
      box(root, goldMat, 280, 58, 52, wx, FLOOR_Y + 29, wy + d / 2 - 96, { cast: true });
      addInteract(null, box(root, neon, 100, 10, 30, wx, FLOOR_Y + 64, wy + d / 2 - 96, {}), { type: 'shop', shop: 'sky_housing', label: '천상 주거 · 초호화 저택 보기 / 구매', x: wx, y: wy + d / 2 - 54, marker: false });
      addSpotRing(wx, wy + d / 2 - 46, '#ffd24d', 24, FLOOR_Y);
      const restRing = addSpotRing(wx - 470, wy + d / 2 - 70, '#ffb86b', 20, FLOOR_Y);
      restRing.userData.interact = { type: 'rest', label: '천상 저택에서 휴식하기', x: wx - 470, y: wy + d / 2 - 70, floor: f };
      pickables.push(restRing);
      interactives.push({ ...restRing.userData.interact });
      stats.skyBlocks += 1;
    }

    // 6-4) 귀족 금고 — 8개 금고 슬롯 (5층 귀족의 재산과 연결 · 앞에 경찰 NPC 배치)
    {
      const b = BLOCKS.find((x) => x.kind === 'vault');
      buildHall(b, { label: '귀족 금고', ...hallBase });
      const { wx, wy, w, d, h } = b;
      addNeonFrame(wx, wy, w, d, h + 20);
      // 중앙 안내 데스크
      box(root, goldMat, 220, 56, 48, wx, FLOOR_Y + 28, wy + d / 2 - 78, { cast: true });
      box(root, goldLite, 240, 8, 56, wx, FLOOR_Y + 60, wy + d / 2 - 78, {});
      addInteract(null, box(root, neon, 90, 10, 30, wx, FLOOR_Y + 66, wy + d / 2 - 78, {}), { type: 'vault', slot: -1, label: '귀족 금고 안내 · 경찰 관리', x: wx, y: wy + d / 2 - 40, marker: false });
      addSpotRing(wx, wy + d / 2 - 32, '#ffd24d', 26, FLOOR_Y);
      // 8개 금고 문 (황금 대리석 벽 + 거대한 원형 다이얼)
      VAULT_SLOTS.forEach((slot, i) => {
        box(root, darkMarble, 104, 138, 30, slot.x, FLOOR_Y + 69, slot.y - 10, { cast: true });
        box(root, goldMat, 92, 124, 22, slot.x, FLOOR_Y + 66, slot.y + 4, { cast: true });
        const wheel = torus(root, goldLite, 26, 4.5, slot.x, FLOOR_Y + 72, slot.y + 17, { radial: 8, tubular: 28 });
        sph(root, neon, 7, slot.x, FLOOR_Y + 72, slot.y + 19, 1, 1, 0.7);
        for (let k = 0; k < 4; k += 1) box(root, goldLite, 4, 22, 6, slot.x + Math.cos(k * Math.PI / 2) * 22, FLOOR_Y + 72 + Math.sin(k * Math.PI / 2) * 22, slot.y + 17, { rz: k * Math.PI / 2 });
        const num = makeLabelSprite(`금고 ${i + 1}`, { scaleH: 12, w: 96, h: 32, bg: 'rgba(255,251,236,0.95)', fg: '#5a3d00', border: '#ffd24d' });
        num.position.set(slot.x, FLOOR_Y + 152, slot.y + 6);
        root.add(num);
        const doorMesh = box(root, goldMat, 92, 124, 24, slot.x, FLOOR_Y + 66, slot.y + 6, {});
        addInteract(null, doorMesh, { type: 'vault', slot: i, label: `귀족 금고 ${i + 1}`, x: slot.x, y: slot.y + 48, marker: false });
        stats.vaultSlots += 1;
      });
      const banner = makeLabelSprite('5층 귀족: 보유 현금 20%로 경찰 고용 · 추가 1,000만 · 레벨업 100만(최대 10Lv) / 2~4층 강도: 경찰을 모두 물리치고 재산 20% 약탈', { scaleH: 20, w: 760, h: 56, bg: 'rgba(255,251,236,0.97)', fg: '#5a3d00', border: '#ffd24d' });
      banner.position.set(wx, FLOOR_Y + 196, wy - d / 2 + 48);
      root.add(banner);
      stats.vaults = VAULT_SLOTS.length;
      stats.skyBlocks += 1;
    }

    // 6-5) 구름 코인 거래소 — 시세가 주기적으로 변동하는 코인(투자) 거래
    {
      const b = BLOCKS.find((x) => x.kind === 'coin');
      buildHall(b, { label: '구름 코인 거래소', ...hallBase });
      const { wx, wy, w, d, h } = b;
      addNeonFrame(wx, wy, w, d, h + 20);
      // 대형 시세 전광판
      box(root, darkMarble, w - 160, 128, 14, wx, FLOOR_Y + 86, wy - d / 2 + 48, { cast: true });
      const board = makeLabelSprite('CLD 10,000 · MNT 25,000 · AUR 80,000 · SKY 500,000', { scaleH: 26, w: 640, h: 68, bg: 'rgba(18,14,46,0.96)', fg: '#ffe27a', border: '#ffd24d' });
      board.position.set(wx, FLOOR_Y + 150, wy - d / 2 + 58);
      root.add(board);
      const sub = makeLabelSprite('구름 코인 거래소 · 시세는 5초마다 변동 · 매수 / 매도', { scaleH: 18, w: 470, h: 46, bg: 'rgba(255,251,236,0.97)', fg: '#5a3d00', border: '#ffd24d' });
      sub.position.set(wx, FLOOR_Y + 116, wy - d / 2 + 84);
      root.add(sub);
      // 초록/빨강 캔들 차트 장식
      for (let i = 0; i < 14; i += 1) {
        const cx = wx - 440 + i * 66;
        const up = i % 3 !== 1;
        const bh = 24 + ((i * 53) % 84);
        box(root, up ? M.green : M.red, 26, bh, 16, cx, FLOOR_Y + 22 + bh / 2, wy - d / 2 + 96, {});
      }
      // 중앙 거대 황금 코인 조각상
      cyl(root, goldMat, 76, 82, 20, wx, FLOOR_Y + 10, wy + 20, { cast: true });
      cyl(root, goldLite, 56, 56, 12, wx, FLOOR_Y + 84, wy + 20, { rx: Math.PI / 2, cast: true });
      torus(root, goldMat, 56, 5, wx, FLOOR_Y + 84, wy + 20, { radial: 8, tubular: 36 });
      sph(root, neon, 18, wx, FLOOR_Y + 84, wy + 27, 1, 1, 0.5);
      cyl(root, goldMat, 8, 12, 74, wx, FLOOR_Y + 37, wy + 20, {});
      box(root, goldMat, 280, 58, 52, wx, FLOOR_Y + 29, wy + d / 2 - 96, { cast: true });
      addInteract(null, box(root, neon, 100, 10, 30, wx, FLOOR_Y + 64, wy + d / 2 - 96, {}), { type: 'shop', shop: 'coin', label: '구름 코인 거래소에서 거래하기', x: wx, y: wy + d / 2 - 54, marker: false });
      addSpotRing(wx, wy + d / 2 - 46, '#ffd24d', 24, FLOOR_Y);
      stats.skyBlocks += 1;
    }

    // 6-6) 황금 궁전 — 6층의 상징인 초대형 황금·크리스털 랜드마크
    {
      const b = BLOCKS.find((x) => x.kind === 'palace');
      const { wx, wy } = b;
      // 계단식 기단
      box(root, marbleW, 900, 18, 520, wx, 9, wy + 10, { cast: true, receive: true });
      box(root, goldLite, 760, 16, 420, wx, 26, wy, { cast: true });
      box(root, marbleW, 620, 14, 320, wx, 41, wy, {});
      // 중앙 궁전 몸체 · 기둥 · 돔
      box(root, mat('#fff3d0', { roughness: 0.35, metalness: 0.2 }), 560, 240, 300, wx, 166, wy, { cast: true });
      for (let i = 0; i < 8; i += 1) {
        const px = wx - 350 + i * 100;
        cyl(root, goldMat, 14, 16, 220, px, 148, wy + 168, { cast: true });
        cyl(root, goldLite, 20, 22, 12, px, 262, wy + 168, {});
        sph(root, neon, 8, px, 274, wy + 168, 1, 1.1, 1);
      }
      sph(root, goldMat, 150, wx, 300, wy, 1, 0.82, 1);
      torus(root, goldLite, 156, 8, wx, 286, wy, { rx: Math.PI / 2, radial: 10, tubular: 40 });
      // 크리스털 첨탑 5개
      [[-230, 420, 110], [-110, 480, 130], [0, 560, 170], [110, 480, 130], [230, 420, 110]].forEach(([dx, sy, sh], i) => {
        cyl(root, goldMat, 14, 20, sy - 300, wx + dx, 300 + (sy - 300) / 2, wy, { cast: true });
        octa(root, i % 2 ? crystalMat : pinkCrystal, 20, wx + dx, sy + 20, wy).scale.set(0.75, sh / 22, 0.75);
        stats.crystalSpires += 1;
      });
      // 궁전 입구 + 안내
      const gate = box(root, darkMarble, 130, 170, 16, wx, 112, wy + 156, { cast: true });
      const gateTrim = torus(root, neon, 72, 5, wx, 120, wy + 166, { radial: 8, tubular: 32 });
      addInteract(null, gateTrim, { type: 'info', label: '황금 궁전 안내', x: wx, y: wy + 200, marker: false });
      // 금빛 깃발 + 궁전 앞 광장 분수
      for (const side of [-1, 1]) {
        cyl(root, goldLite, 5, 5, 140, wx + side * 330, 70, wy + 190, { cast: true });
        box(root, neon, 60, 34, 3, wx + side * 356, 128, wy + 190, {});
        stats.neonStrips += 1;
      }
      cyl(root, goldLite, 70, 80, 16, wx, 18, wy + 250, { cast: true });
      cyl(root, M.water, 58, 58, 4, wx, 28, wy + 250, {});
      sph(root, crystalMat, 16, wx, 58, wy + 250, 1, 1.6, 1);
      addBench('palace-bench-0', wx - 150, wy + 280, Math.PI);
      addBench('palace-bench-1', wx + 150, wy + 280, Math.PI);
      addAirSign('sign-palace', '황금 궁전', wx, wy - 20, 670, { scaleH: 78, baseY: 590, blockId: 'palace' });
      // 궁전 위 크리스털 빛기둥
      box(root, neon, 12, 360, 12, wx - 260, 500, wy - 130, {});
      box(root, neon, 12, 360, 12, wx + 260, 500, wy - 130, {});
      stats.towers += 1;
      stats.buildings += 1;
      stats.skyBlocks += 1;
    }

    // 6-7) 크리스탈 정원 — 거대 크리스털 군락과 하늘빛 연못
    {
      const b = BLOCKS.find((x) => x.kind === 'crystal');
      const { wx, wy } = b;
      cyl(root, M.water, 190, 190, 2.6, wx - 260, 1.5, wy - 40, {});
      torus(root, goldMat, 196, 7, wx - 260, 2.4, wy - 40, { rx: Math.PI / 2, radial: 8, tubular: 36 });
      sph(root, pinkCrystal, 30, wx - 260, 34, wy - 40, 1, 1.8, 1);
      // 크리스털 군락
      const clusters = [[-60, 40], [40, -80], [150, 60], [240, -30], [-60, 180], [330, 150]];
      clusters.forEach(([dx, dy], i) => {
        for (let k = 0; k < 4; k += 1) {
          const cm = (i + k) % 2 ? crystalMat : pinkCrystal;
          const h = 90 + ((i * 37 + k * 29) % 110);
          const mesh = octa(root, cm, 18 + k * 4, wx + dx + (k - 1.5) * 24, 36 + h / 2, wy + dy + (k % 2) * 18);
          mesh.scale.set(0.62, h / 34, 0.62);
          mesh.rotation.z = (k - 1.5) * 0.14;
          stats.crystalSpires += 1;
        }
      });
      cyl(root, marbleW, 60, 70, 18, wx, 9, wy + 40, { cast: true });
      sph(root, neon, 22, wx, 70, wy + 40, 1, 1.7, 1);
      torus(root, goldMat, 80, 4, wx, 66, wy + 40, { rx: Math.PI / 2, radial: 8, tubular: 32 });
      [[-330, 180, 0.4], [120, 210, Math.PI], [380, -10, -0.6], [-40, -190, 0]].forEach(([dx, dy, yaw], i) => addBench(`crystal-bench-${i}`, wx + dx, wy + dy, yaw));
      for (const [lx, ly] of [[wx - 480, wy - 250], [wx + 480, wy - 250], [wx - 480, wy + 250], [wx + 480, wy + 250]]) addLamp(lx, ly);
      addCrystalSpire(wx + 470, wy + 290, 120, pinkCrystal);
      addCrystalSpire(wx - 470, wy + 290, 100, crystalMat);
      addAirSign('sign-crystal', '크리스탈 정원', wx, wy + 40, 300, { scaleH: 70, baseY: 0, blockId: 'crystal' });
      stats.skyBlocks += 1;
    }

    // 6-8) v5.0.0 천상 뽑기 성 — 6층 옆 매우매우 거대하고 화려한 뽑기 건물 (1회 500,000원)
    {
      const b = BLOCKS.find((x) => x.kind === 'gacha');
      const { wx, wy, w, d } = b;
      const pinkNeon = mat('#ff7bd5', { roughness: 0.3, emissive: '#ff6bd0', emissiveDay: 0.8, emissiveNight: 2.4 });
      const blueNeon = mat('#7bd8ff', { roughness: 0.3, emissive: '#6fcfff', emissiveDay: 0.8, emissiveNight: 2.4 });
      const starMat = mat('#fff3a8', { roughness: 0.2, metalness: 0.5, emissive: '#ffe066', emissiveDay: 0.6, emissiveNight: 2.2 });
      // 거대한 다층 성 기단
      box(root, marbleW, w - 120, 16, d - 120, wx, 8, wy, { receive: true });
      box(root, darkMarble, w - 260, 22, d - 220, wx, 27, wy, { receive: true });
      box(root, goldMat, w - 420, 14, d - 320, wx, 45, wy, { receive: true });
      // 중앙 거대 탑 (높이 420) — 황금 기둥 4개 + 3층 지붕
      const towerW = 300, towerD = 300;
      box(root, marbleW, towerW, 300, towerD, wx, 45 + 150, wy, { cast: true });
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        cyl(root, goldMat, 14, 16, 300, wx + sx * (towerW / 2 - 12), 45 + 150, wy + sz * (towerD / 2 - 12), { cast: true });
      }
      for (let tier = 0; tier < 3; tier += 1) {
        const ty = 120 + tier * 115;
        const tw = towerW + 90 - tier * 40;
        box(root, goldLite, tw, 14, towerD + 90 - tier * 40, wx, ty + 62, wy, { cast: true });
        box(root, tier % 2 ? pinkNeon : blueNeon, tw - 16, 6, towerD + 74 - tier * 40, wx, ty + 70, wy, {});
        torus(root, tier % 2 ? blueNeon : pinkNeon, tw / 2 + 18, 5, wx, ty + 44, wy, { rx: Math.PI / 2, radial: 8, tubular: 44 });
        stats.gachaNeon += 3;
      }
      // 옥상 거대 크리스탈 구슬 + 별 + 빛기둥
      sph(root, crystalMat, 46, wx, 45 + 340, wy, 1, 1, 1);
      sph(root, starMat, 22, wx, 45 + 420, wy, 1, 1, 1);
      for (let i = 0; i < 6; i += 1) {
        const a = (i / 6) * Math.PI * 2;
        cone(root, i % 2 ? pinkCrystal : crystalMat, 18, 90, wx + Math.cos(a) * 70, 45 + 360, wy + Math.sin(a) * 70, { cast: true });
        const beam = box(root, i % 2 ? pinkNeon : blueNeon, 8, 420, 8, wx + Math.cos(a) * (towerW / 2 + 60), 250, wy + Math.sin(a) * (towerD / 2 + 60), {});
        beam.rotation.z = Math.cos(a) * 0.06;
        stats.gachaNeon += 1;
      }
      // 좌우 거대 날개 탑 + 회전 룰렛 휠 2개
      for (const side of [-1, 1]) {
        const sx = wx + side * 430;
        box(root, marbleW, 250, 220, 250, sx, 45 + 110, wy, { cast: true });
        cone(root, goldMat, 170, 110, sx, 45 + 275, wy, { cast: true });
        torus(root, side < 0 ? pinkNeon : blueNeon, 130, 8, sx, 45 + 340, wy, { rx: Math.PI / 2, radial: 8, tubular: 44 });
        const wheel = torus(root, side < 0 ? pinkNeon : blueNeon, 70, 9, sx, 45 + 195, wy + 130, { radial: 8, tubular: 36 });
        animated.elevatorRings.push({ mesh: wheel, phase: side * 1.2 });
        for (let k = 0; k < 6; k += 1) {
          const a = (k / 6) * Math.PI * 2;
          sph(root, k % 2 ? goldLite : starMat, 9, sx + Math.cos(a) * 48, 45 + 195 + Math.sin(a) * 48, wy + 132, 1, 1, 1);
        }
        stats.gachaNeon += 2;
      }
      // 입구 아치 + 선물상자 + 안내
      const arch = torus(root, goldMat, 110, 12, wx, 45 + 100, wy + d / 2 - 150, { radial: 8, tubular: 40 });
      box(root, pinkNeon, 200, 12, 10, wx, 45 + 216, wy + d / 2 - 150, {});
      for (const side of [-1, 1]) cyl(root, goldMat, 16, 18, 180, wx + side * 110, 45 + 90, wy + d / 2 - 150, { cast: true });
      for (let i = 0; i < 8; i += 1) {
        const gx = wx - 560 + i * 160;
        box(root, i % 2 ? pinkCrystal : crystalMat, 44, 44, 44, gx, 68, wy + d / 2 - 70, { cast: true });
        box(root, goldLite, 48, 6, 48, gx, 92, wy + d / 2 - 70, {});
      }
      for (const [lx, ly] of [[wx - 640, wy - 250], [wx + 640, wy - 250], [wx - 640, wy + 260], [wx + 640, wy + 260]]) addLamp(lx, ly);
      addBench('gacha-bench-0', wx - 200, wy + d / 2 - 40, Math.PI);
      addBench('gacha-bench-1', wx + 200, wy + d / 2 - 40, Math.PI);
      addInteract(null, arch, { type: 'shop', shop: 'gacha', label: '천상 뽑기 성 · 1회 500,000원', x: wx, y: wy + d / 2 - 10, marker: false });
      addSpotRing(wx, wy + d / 2 - 10, '#ff7bd5', 34);
      addAirSign('sign-gacha', '천상 뽑기 성 (500,000원)', wx, wy - 40, 560, { scaleH: 80, baseY: 480, blockId: 'gacha', bg: 'rgba(255,240,252,0.98)', fg: '#6a1b5a', border: '#ff7bd5' });
      const gbanner = makeLabelSprite('희귀 1만 · 초희귀 10만 · 영웅 100만 · 신화 1,000만 · 전설 약 1억 (플레이보이 팬티)', { scaleH: 22, w: 760, h: 60, bg: 'rgba(255,250,240,0.97)', fg: '#5a2a00', border: '#ffd24d' });
      gbanner.position.set(wx, 45 + 250, wy + d / 2 - 60);
      root.add(gbanner);
      stats.gacha = true;
      stats.gachaHeight = 470;
      stats.gachaNeon += 6;
      stats.buildings += 1;
      stats.skyBlocks += 1;
    }
  }

  // v5.0.0: 7층 — 클래시 아레나 (클래시 로얄 미니게임 영역)
  if (f === 7) {
    const b = BLOCKS.find((x) => x.kind === 'royale');
    const { wx, wy, w, d } = b;
    const blueT = mat('#3b7bdb', { roughness: 0.4, emissive: '#3b7bdb', emissiveDay: 0.25, emissiveNight: 1.2 });
    const redT = mat('#e04a5a', { roughness: 0.4, emissive: '#e04a5a', emissiveDay: 0.25, emissiveNight: 1.2 });
    const stone = mat('#e8e2d0', { roughness: 0.8 });
    const gold = mat('#ffd24d', { roughness: 0.3, metalness: 0.4, emissive: '#ffd24d', emissiveDay: 0.25, emissiveNight: 1.1 });
    box(root, M.grass, w, 1.2, d, wx, 0.8, wy, { receive: true });
    box(root, M.water, w, 1.4, 70, wx, 1.1, wy, {});
    for (const bx of [wx - w / 4, wx + w / 4]) box(root, M.wood, 150, 3, 90, bx, 2.6, wy, { cast: true });
    const tower = (tx, ty, colorMat, h, r) => {
      cyl(root, stone, r, r + 6, h, tx, h / 2 + 1, ty, { cast: true });
      cyl(root, colorMat, r - 6, r - 4, 16, tx, h + 10, ty, {});
      for (let k = 0; k < 4; k += 1) {
        const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
        box(root, stone, 14, 16, 14, tx + Math.cos(a) * (r - 10), h + 24, ty + Math.sin(a) * (r - 10), {});
      }
      cone(root, colorMat, r * 0.72, 46, tx, h + 56, ty, { cast: true });
      sph(root, gold, 8, tx, h + 84, ty, 1, 1, 1);
      stats.royaleTowers += 1;
    };
    tower(wx - 520, wy - 300, blueT, 110, 46);
    tower(wx + 520, wy - 300, blueT, 110, 46);
    tower(wx, wy - 340, blueT, 150, 60);
    tower(wx - 520, wy + 300, redT, 110, 46);
    tower(wx + 520, wy + 300, redT, 110, 46);
    tower(wx, wy + 340, redT, 150, 60);
    for (let i = 0; i < 5; i += 1) addBench(`royale-bench-${i}`, wx - w / 2 + 120 + i * 120, wy - d / 2 - 30, 0);
    addAirSign('sign-royale', '클래시 아레나', wx, wy - d / 2 - 10, 330, { scaleH: 74, baseY: 0, blockId: 'royale' });
    const pad = cyl(root, gold, 110, 120, 8, wx, 6, wy + d / 2 - 90, {});
    torus(root, gold, 110, 5, wx, 11, wy + d / 2 - 90, { rx: Math.PI / 2, radial: 8, tubular: 36 });
    addInteract(null, pad, { type: 'royale', label: '클래시 로얄 시작 · 7층 아레나', x: wx, y: wy + d / 2 - 90, marker: false });
    stats.royale = true;
  }

  // v5.0.0: 8층 — 닥터 둠의 성 (무적 보스)
  if (f === 8) {
    const b = BLOCKS.find((x) => x.kind === 'doom');
    const { wx, wy, w, d } = b;
    const iron = mat('#2f3548', { roughness: 0.5, metalness: 0.4 });
    const iron2 = mat('#464d66', { roughness: 0.55, metalness: 0.35 });
    const greenFlame = mat('#4fd18b', { roughness: 0.25, metalness: 0.2, emissive: '#4fd18b', emissiveDay: 0.7, emissiveNight: 2.4 });
    const cloak = mat('#2a5a3a', { roughness: 0.7, emissive: '#2a5a3a', emissiveDay: 0.1, emissiveNight: 0.7 });
    const steel = mat('#b8c4cc', { roughness: 0.3, metalness: 0.6 });
    box(root, iron, w, 90, 40, wx, 46, wy - d / 2 + 20, { cast: true });
    box(root, iron, 40, 90, d, wx - w / 2 + 20, 46, wy, { cast: true });
    box(root, iron, 40, 90, d, wx + w / 2 - 20, 46, wy, { cast: true });
    for (const sx of [-1, 1]) {
      cyl(root, iron2, 70, 80, 240, wx + sx * (w / 2 - 80), 120, wy - d / 2 + 80, { cast: true });
      cone(root, iron, 80, 130, wx + sx * (w / 2 - 80), 305, wy - d / 2 + 80, { cast: true });
      box(root, greenFlame, 14, 60, 14, wx + sx * 360, 160, wy - d / 2 + 120, {});
    }
    for (const [fx, fy] of [[wx - 760, wy], [wx + 760, wy], [wx - 760, wy + 520], [wx + 760, wy + 520]]) {
      cyl(root, iron, 46, 54, 46, fx, 23, fy, { cast: true });
      sph(root, greenFlame, 30, fx, 66, fy, 1, 1.5, 1);
      const ring = torus(root, greenFlame, 46, 4, fx, 96, fy, { rx: Math.PI / 2, radial: 8, tubular: 32 });
      animated.elevatorRings.push({ mesh: ring, phase: fx * 0.01 });
    }
    // 거대 닥터 둠 상 (서버 CLOUD_DOOM x=3000 y=1200) — 무적 초록 오라
    const dx = DOOM_SPOT.x, dy = DOOM_SPOT.y;
    const pedestal = cyl(root, iron2, 120, 140, 34, dx, 17, dy, { cast: true });
    cyl(root, greenFlame, 110, 120, 4, dx, 36, dy, {});
    box(root, iron, 34, 90, 34, dx - 30, 82, dy, { cast: true });
    box(root, iron, 34, 90, 34, dx + 30, 82, dy, { cast: true });
    cone(root, cloak, 120, 200, dx, 128, dy - 6, { cast: true });
    box(root, cloak, 200, 150, 110, dx, 190, dy, { cast: true });
    box(root, steel, 70, 16, 70, dx - 128, 236, dy, { cast: true });
    box(root, steel, 70, 16, 70, dx + 128, 236, dy, { cast: true });
    box(root, iron, 38, 110, 38, dx - 138, 168, dy + 8, { cast: true });
    box(root, iron, 38, 110, 38, dx + 138, 168, dy + 8, { cast: true });
    cyl(root, cloak, 58, 74, 60, dx, 292, dy, { cast: true });
    box(root, steel, 58, 72, 22, dx, 288, dy + 42, { cast: true });
    box(root, iron, 10, 12, 6, dx - 16, 298, dy + 54, {});
    box(root, iron, 10, 12, 6, dx + 16, 298, dy + 54, {});
    sph(root, greenFlame, 6, dx - 16, 298, dy + 56, 1, 1, 1);
    sph(root, greenFlame, 6, dx + 16, 298, dy + 56, 1, 1, 1);
    torus(root, greenFlame, 34, 4, dx, 270, dy + 44, { radial: 8, tubular: 28 });
    const aura = torus(root, greenFlame, 150, 6, dx, 44, dy, { rx: Math.PI / 2, radial: 8, tubular: 44 });
    animated.elevatorRings.push({ mesh: aura, phase: 0.4 });
    box(root, greenFlame, 10, 420, 10, dx, 240, dy - 60, {});
    box(root, greenFlame, 10, 420, 10, dx + 70, 240, dy + 40, {});
    addAirSign('sign-doom', '닥터 둠 (무적)', dx, dy + 200, 430, { scaleH: 76, baseY: 0, blockId: 'doom', bg: 'rgba(20,28,24,0.95)', fg: '#b8ffd8', border: '#4fd18b' });
    addInteract(null, pedestal, { type: 'info', label: '닥터 둠 — 무적 보스', x: dx, y: dy + 150, marker: false });
    stats.doomCastle = true;
    stats.doomModel = true;
    stats.buildings += 1;
  }

  // ---- what the world needs ------------------------------------------------------
  batch.build(root, { castShadow: true });

  function floorAt(wx, wy) {
    for (const b of BLOCKS) {
      if (!b.h) continue;
      if (Math.abs(wx - b.wx) <= b.w / 2 - 10 && Math.abs(wy - b.wy) <= b.d / 2 - 10) return FLOOR_Y;
    }
    return 0;
  }

  function tick(dt, tMs) {
    const t = (tMs || 0) / 1000;
    for (const r of animated.elevatorRings) {
      const k = 0.75 + 0.25 * Math.sin(t * 1.8 + r.phase);
      r.mesh.scale.setScalar(k);
      r.mesh.rotation.z = t * 0.2;
    }
    if (animated.water) animated.water.scale.y = 1 + Math.sin(t * 2.2) * 0.15;
    if (animated.windmill) animated.windmill.rotation.z = t * 0.6;
    // v4.1.0: 돌림판 휠은 app.js가 정한 각도(시계 방향, 꼭대기 기준)를 그대로 반영합니다.
    if (animated.roulette) animated.roulette.wheel.rotation.y = -animated.roulette.angle;
    for (const m of animated.mannequins) m.tick(t + m.phase, 0, { sitting: false, dt });
    // float the far cloud puffs is intentionally subtle (static instancing cost = 0)
  }

  stats.seats = seats.length;
  stats.interactives = interactives.length;
  stats.pickables = pickables.length;
  stats.airSigns = labels.length;

  return {
    group: root, pickables, seats, interactives, labels, floorAt, tick, stats, spots: CITY_SPOTS, palette: P,
    setRoulette(angle) { if (animated.roulette) animated.roulette.angle = Number(angle) || 0; },
    getRouletteAngle() { return animated.roulette ? animated.roulette.angle : 0; }
  };
}


// ---------------------------------------------------------------------------
// v4.4.0 · 집(하우스) 프라이빗 실내 인스턴스 — 주인과 초대받은 사람만 들어오는 나만의 방
//   실내 좌표는 월드 좌표계 중앙(3000,1900)의 1120×760 방을 그대로 사용합니다 (server.js CLOUD_HOUSE.room).
// ---------------------------------------------------------------------------
export const HOUSE_ROOM = { minX: 2440, maxX: 3560, minY: 1520, maxY: 2280, center: { x: 3000, y: 1900 } };

export function buildHouseInterior(homeId = 'studio', opts = {}) {
  const f = ['sky_penthouse', 'royal_palace', 'golden_palace'].includes(homeId) ? 6 : 1;
  const P = FLOOR_PALETTES[f];
  const luxury = f === 6;
  const root = new THREE.Group();
  root.name = `cloud-house-${homeId}`;
  const pickables = [];
  const seats = [];
  const interactives = [];
  const animated = { sparkles: [], fire: null, water: null };

  const M = {
    floor: mat(luxury ? '#f0dfb4' : '#d9b98c', { roughness: 0.62, metalness: luxury ? 0.2 : 0 }),
    wall: mat(luxury ? '#fff6dc' : '#f4ece0', { roughness: 0.85 }),
    wall2: mat(luxury ? '#ffe7a8' : '#e6d2bc', { roughness: 0.85 }),
    trim: mat(luxury ? '#ffd24d' : '#c99b6e', { roughness: 0.5, metalness: luxury ? 0.35 : 0.05, emissive: luxury ? '#ffd24d' : '#000000', emissiveDay: luxury ? 0.15 : 0, emissiveNight: luxury ? 0.7 : 0 }),
    wood: mat('#b8865a', { roughness: 0.85 }),
    cloth: mat(luxury ? '#6a3ea8' : '#7c9bff', { roughness: 0.85 }),
    cloth2: mat(luxury ? '#ffe9a8' : '#ffd7c2', { roughness: 0.85 }),
    white: mat('#ffffff', { roughness: 0.7 }),
    dark: mat('#3a4066', { roughness: 0.6 }),
    glass: mat(luxury ? '#ffe9a8' : '#bfe4ff', { roughness: 0.15, metalness: 0.1, opacity: 0.4, transparent: true }),
    glow: mat('#fff3b0', { roughness: 0.3, emissive: '#ffe066', emissiveDay: 0.6, emissiveNight: 2.4 }),
    red: mat('#ff8a7a', { roughness: 0.6, emissive: '#ff8a7a', emissiveDay: 0.1, emissiveNight: 0.5 }),
    crystal: mat('#9fe8ff', { roughness: 0.08, metalness: 0.4, opacity: 0.78, transparent: true, emissive: '#8fe0ff', emissiveDay: 0.45, emissiveNight: 1.8 })
  };

  function addSeat(id, wx, wy, yaw, opts2 = {}) {
    const top = opts2.top == null ? 18 : opts2.top;
    box(root, opts2.cushion || M.cloth, 34, 7, 30, wx, top - 3.5, wy, { ry: yaw });
    const bx = wx - Math.sin(yaw) * 15;
    const bz = wy - Math.cos(yaw) * 15;
    box(root, opts2.back || M.wood, 34, 34, 6, bx, top + 14, bz, { ry: yaw });
    box(root, M.dark, 4, top - 6, 4, wx, (top - 6) / 2, wy, {});
    const seat = { id, type: 'seat', x: wx, y: top, z: wy, yaw, kind: opts2.kind || 'chair', floor: f, pickRadius: 40 };
    seats.push(seat);
    return seat;
  }

  function addFurnitureBox(w, h, d, x, y, z, m, o = {}) { return box(root, m, w, h, d, x, y, z, o); }

  // ---- 바닥 · 벽 · 천장 들보 (남쪽 앞면은 컷어웨이로 열어 Orbit 시점에서 잘 보이게) ----
  const floorSlab = box(root, M.floor, 1120, 4, 760, 3000, -2, 1900, { receive: true });
  pickables.push(floorSlab);
  box(root, mat(luxury ? '#7a4da8' : '#ffd7c2', { roughness: 0.92 }), 620, 1.2, 430, 3000, 0.8, 1950, { receive: true }); // rug
  // 벽
  box(root, M.wall, 1120, 176, 14, 3000, 88, 1527, { cast: true });
  box(root, M.wall2, 14, 176, 760, 2447, 88, 1900, { cast: true });
  box(root, M.wall2, 14, 176, 760, 3553, 88, 1900, { cast: true });
  box(root, M.wall2, 1120, 34, 14, 3000, 17, 2273, {});
  // 기둥 · 들보 · 샹들리에
  for (const [cx, cz] of [[2466, 1548], [3534, 1548], [2466, 2252], [3534, 2252]]) cyl(root, M.trim, 9, 10, 176, cx, 88, cz, { cast: true });
  box(root, M.trim, 1120, 12, 14, 3000, 182, 1534, {});
  box(root, M.trim, 14, 12, 760, 2460, 182, 1900, {});
  box(root, M.trim, 14, 12, 760, 3540, 182, 1900, {});
  cyl(root, M.dark, 2, 2, 46, 3000, 158, 1900, {});
  torus(root, M.trim, 42, 3, 3000, 132, 1900, { rx: Math.PI / 2, radial: 8, tubular: 30 });
  for (let k = 0; k < 5; k += 1) octa(root, luxury ? (k % 2 ? M.crystal : M.trim) : M.glow, 7, 3000 + Math.cos(k * 1.257) * 33, 122, 1900 + Math.sin(k * 1.257) * 33);
  // 북쪽 창문 (구름 하늘)
  box(root, M.glass, 360, 110, 4, 3000, 100, 1536, {});
  box(root, M.trim, 380, 8, 8, 3000, 158, 1536, {});
  box(root, M.trim, 380, 8, 8, 3000, 42, 1536, {});
  box(root, M.trim, 8, 124, 8, 2810, 100, 1536, {});
  box(root, M.trim, 8, 124, 8, 3190, 100, 1536, {});
  box(root, M.trim, 6, 124, 6, 3000, 100, 1536, {});

  // ---- 침실 구역 (서쪽) : 침대 + 베개 + 이불 ----
  box(root, M.wood, 150, 26, 230, 2620, 13, 1710, { cast: true });
  box(root, M.white, 140, 16, 218, 2620, 34, 1712, { cast: true });
  box(root, M.cloth2, 140, 9, 130, 2620, 46, 1752, {});
  box(root, M.white, 62, 12, 40, 2590, 48, 1622, {});
  box(root, M.white, 62, 12, 40, 2650, 48, 1622, {});
  box(root, M.wood, 160, 90, 14, 2620, 60, 1588, { cast: true });
  if (luxury) { box(root, M.trim, 170, 8, 20, 2620, 108, 1588, {}); sph(root, M.crystal, 12, 2620, 124, 1588, 1, 1.4, 1); }

  // ---- 거실 : 소파 3석 + 테이블 + 의자 2개 ----
  addSeat('house-sofa-0', 3230, 1800, Math.PI, { top: 19, kind: 'sofa', cushion: M.cloth, back: M.cloth });
  addSeat('house-sofa-1', 3280, 1800, Math.PI, { top: 19, kind: 'sofa', cushion: M.cloth, back: M.cloth });
  addSeat('house-sofa-2', 3330, 1800, Math.PI, { top: 19, kind: 'sofa', cushion: M.cloth, back: M.cloth });
  box(root, M.wood, 150, 6, 90, 3280, 34, 1950, { cast: true });
  cyl(root, M.wood, 8, 8, 30, 3280, 17, 1950, {});
  addSeat('house-chair-0', 3200, 1990, 0.3, { top: 18 });
  addSeat('house-chair-1', 3360, 1990, -0.3, { top: 18 });

  // ---- 책장 · 벽난로 · 화분 · 그림 ----
  box(root, M.wood, 170, 130, 34, 3340, 65, 1560, { cast: true });
  for (let k = 0; k < 4; k += 1) box(root, mat(['#ff8fa3', '#8fd3ff', '#ffd76a', '#9fe0b2'][k % 4], { roughness: 0.6 }), 150, 18, 26, 3340, 18 + k * 28, 1578, {});
  box(root, M.wall2, 180, 150, 26, 2540, 75, 1990, { cast: true }); // 벽난로 굴뚝 벽 (서쪽)
  box(root, M.dark, 110, 70, 10, 2470, 36, 1990, { rx: 0 }); // (장식)
  const fire = sph(root, M.red, 16, 2500, 30, 2070, 1, 1.2, 1);
  animated.fire = fire;
  for (const [px, py] of [[3480, 1620], [2500, 2180]]) { cyl(root, M.wood, 16, 13, 26, px, 13, py, {}); sph(root, M.cloth, 24, px, 44, py, 1, 0.9, 1); }
  // 벽 그림 (황금 프레임)
  box(root, M.trim, 120, 80, 4, 3000, 108, 1536, {});
  box(root, mat(luxury ? '#8f6bff' : '#9fd9ff', { roughness: 0.5, emissive: luxury ? '#8f6bff' : '#9fd9ff', emissiveDay: 0.1, emissiveNight: 0.5 }), 104, 64, 3, 3000, 108, 1540, {});
  box(root, M.trim, 120, 80, 4, 2740, 108, 1536, {});
  box(root, mat('#ffd7a8', { roughness: 0.6 }), 104, 64, 3, 2740, 108, 1540, {});

  // 6층 초호화 저택 추가 장식 (황금 기둥·크리스털·금빛 트로피)
  if (luxury) {
    for (const [cx, cz] of [[2700, 1870], [3300, 1870]]) cyl(root, M.trim, 10, 11, 150, cx, 75, cz, { cast: true });
    for (let k = 0; k < 6; k += 1) {
      const st = octa(root, k % 2 ? M.crystal : M.trim, 4.4, 0, 0, 0);
      animated.sparkles.push({ mesh: st, cx: 3000 + Math.cos(k) * 300, cz: 1900 + Math.sin(k * 1.7) * 200, baseY: 80 + k * 10, phase: k * 0.9 });
    }
    sph(root, M.trim, 16, 3000, 36, 2080, 1, 1.3, 1); // 중앙 금빛 조각
    cyl(root, M.trim, 26, 30, 20, 3000, 10, 2080, {});
  }

  // ---- 현관 매트 & 나가기 상호작용 (남쪽 입구) ----
  box(root, mat(luxury ? '#ffd24d' : '#7c9bff', { roughness: 0.5, emissive: luxury ? '#ffd24d' : '#7c9bff', emissiveDay: 0.2, emissiveNight: 0.8 }), 170, 2, 46, 3000, 1.0, 2206, {});
  const exitMat = box(root, mat(luxury ? '#ffd24d' : '#7c9bff', { roughness: 0.5 }), 170, 3, 46, 3000, 1.4, 2206, {});
  const exitRec = { type: 'house-exit', kind: 'house-exit', label: '집 밖으로 나가기', x: 3000, y: 2200, floor: f, marker: false };
  exitMat.userData.interact = exitRec;
  pickables.push(exitMat);
  interactives.push(exitRec);

  // 이름 표지판 (집 주인 · 집 이름)
  const owner = String(opts.ownerNickname || '주인').slice(0, 20);
  const homeName = String(opts.homeName || '내 집').slice(0, 30);
  const sign = makeLabelSprite(`${owner}님의 집 · ${homeName}`, {
    scaleH: 30, w: 460, h: 82,
    bg: luxury ? 'rgba(255,251,236,0.97)' : 'rgba(255,255,255,0.96)',
    fg: luxury ? '#5a3d00' : '#17224d',
    border: luxury ? '#ffd24d' : P.accent, fontPx: 34
  });
  sign.position.set(3000, 150, 1620);
  root.add(sign);
  const privateSign = makeLabelSprite('주인과 초대받은 사람만 입장 가능', {
    scaleH: 16, w: 320, h: 46,
    bg: 'rgba(244,246,252,0.95)', fg: '#4a5478', border: luxury ? '#ffd24d' : P.accent
  });
  privateSign.position.set(3000, 120, 1640);
  root.add(privateSign);

  function tick(dt, tMs) {
    const t = (tMs || 0) / 1000;
    if (animated.fire) animated.fire.scale.setScalar(1 + Math.sin(t * 7.5) * 0.12);
    for (const sObj of animated.sparkles) {
      const m = sObj.mesh;
      m.position.set(sObj.cx + Math.cos(t * 0.7 + sObj.phase) * 16, sObj.baseY + Math.sin(t * 1.9 + sObj.phase) * 8, sObj.cz + Math.sin(t * 0.7 + sObj.phase) * 16);
      m.rotation.y = t * 1.4 + sObj.phase;
    }
  }

  return {
    group: root, pickables, seats, interactives, labels: [], tick,
    floorAt: () => 0,
    stats: { floor: f, house: homeId, luxury, seats: seats.length, interactives: interactives.length, pickables: pickables.length, rooms: 1 },
    palette: P, spots: {},
    setRoulette() {}, getRouletteAngle() { return 0; }
  };
}
