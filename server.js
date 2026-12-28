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

const APP_VERSION = '5.0.1';
const MAX_HISTORY = 100;
const MAX_MESSAGE_LENGTH = 500;

// ── 구름 도시 (Cloud City v4.0) ──────────────────────────────────────────────
// A huge 5-floor floating city (6000×3800 world coordinates). Everyone starts
// on floor 1 (tier 1) and works their way up: earning coins at jobs (with a
// luck roll), buying food / mart goods / accessories / vehicles / homes and
// moving freely between every floor they have unlocked (1 <= floor <= tier).
// Cities are rendered per floor and WebSocket broadcasts are scoped to the
// sender's floor so hundreds of citizens never clutter each other's view.
const CLOUD_WORLD = { width: 6000, height: 3800 };
const CLOUD_CITY_CENTER = { x: 3000, y: 1900 };
// v5.0.0: 7층(클래시 로얄) · 8층(닥터 둠) 신설 — 계급(tier)은 1~5 그대로이고, 층은 1~8층.
//   6층·7층은 2층 이상(tier>=2), 8층은 3층 이상(tier>=3) 입장 가능.
const CLOUD_CITY_FLOORS = 8;
const CLOUD_MAX_TIER = 5;
const CLOUD_FLOOR6 = 6;
const CLOUD_FLOOR6_MIN_TIER = 2; // 1층 새내기(tier 1)는 6층 진입 불가 (403 floor_restricted)
const CLOUD_FLOOR7 = 7;
const CLOUD_FLOOR7_MIN_TIER = 2;
const CLOUD_FLOOR8 = 8;
const CLOUD_FLOOR8_MIN_TIER = 3;
function cloudFloorMinTier(floor) {
  const f = Math.floor(Number(floor) || 1);
  if (f === CLOUD_FLOOR6) return CLOUD_FLOOR6_MIN_TIER;
  if (f === CLOUD_FLOOR7) return CLOUD_FLOOR7_MIN_TIER;
  if (f === CLOUD_FLOOR8) return CLOUD_FLOOR8_MIN_TIER;
  return 1;
}
const CLOUD_SPAWN_MARGIN = { x: 120, y: 120 };
// Central plaza ring (fountain ring) on every floor — where citizens arrive.
const CLOUD_SPAWN_RING = { minR: 150, maxR: 380 };
const CLOUD_HEARING_RADIUS = 780; // world units — client fades bubbles past this
const CLOUD_SPAWN_MIN_DISTANCE = 70;
const MAX_CLOUD_TEXT_LENGTH = 200;
const MAX_CLOUD_BUBBLE_LOG = 60;
const CLOUD_BUBBLE_TTL_MS = 10 * 60 * 1000;
const CLOUD_ENERGY_MAX = 100;
const CLOUD_REST_COOLDOWN_MS = 30000;
// v4.3.0: 한국 돈(원) · 시간 기준 — 실제 10초 = 게임 1시간, 1층 일터 게임 1시간당 10,000원 · 현실 한국 물가
const CLOUD_GAME_HOUR_MS = 10000;
// v5.0.0: 일터 근무 시간을 최대 12시간(게임 1시간 = 10초 → 최대 120초)까지 선택 가능
const CLOUD_WORK_HOUR_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const CLOUD_WORK_CLAIM_GRACE_MS = 5 * 60 * 1000; // 근무 종료 후 급여를 받을 수 있는 시간
const CLOUD_WORK_SEAT_PATTERN = /^work(\d)-chair-(\d)(\d)$/;
// v4.3.0: 천천히 자연 기운 회복 — 근무 중이 아닐 때 5초마다 +1 (최대 100)
const CLOUD_ENERGY_REGEN_INTERVAL_MS = 5000;
const CLOUD_ENERGY_REGEN_AMOUNT = 1;
// v4.3.0: 2층 이상 전용 무기 매장 — 1층에서는 구매·장착·사용 모두 무효
const CLOUD_WEAPON_MIN_FLOOR = 2;
const CLOUD_FIGHT_FREE_FLOOR = 2; // v4.3.0: 2층 이상은 도시 어디서나 자유 전투
// v4.1.0: 2인 이상 돌림판 도박장
const CLOUD_CASINO_SEATS = ['casino-seat-0', 'casino-seat-1', 'casino-seat-2', 'casino-seat-3', 'casino-seat-4', 'casino-seat-5'];
const CLOUD_CASINO_MIN_PLAYERS = 2;
const CLOUD_CASINO_SPIN_MS = 4200;
const CLOUD_CASINO_BET_PRESETS = [1000, 5000, 10000, 50000];
const CLOUD_CASINO_MAX_BET = 10000000;
const CLOUD_CASINO_COLORS = ['#3b5bdb', '#17997a', '#e06b2d', '#c53f7a', '#b78a00', '#6b5bd6'];
// v4.2.0: 구름 결투장 (18번째 장소) — 이 무대 안에서만 대결할 수 있습니다.
// v4.3.0: 2층 이상에서는 도시 어디서나 자유 전투, 1층은 결투장 무대 안에서만 맨손 전투(무기 무효).
// 무대 사각 링(380×380)이 전투 경계이며, 블록 좌표·크기는 cloud-city.js CITY_BLOCKS 의 arena 와 같습니다.
const CLOUD_ARENA = { id: 'arena', x: 5560, y: 3340, w: 590, d: 700, halfW: 190, halfD: 190 };
const CLOUD_FIGHT_HP_MAX = 100;
const CLOUD_FIGHT_DAMAGE = 15; // 맨손 공격력 (1층 결투장 · 2층 이상 무기 미장착 시)
const CLOUD_FIGHT_RANGE = 140;
const CLOUD_FIGHT_COOLDOWN_MS = 650;
const CLOUD_FIGHT_KO_MS = 3000;
const CLOUD_FIGHT_KNOCKBACK = 14;
const CLOUD_FIGHT_AOE_RADIUS = 150; // v4.3.0: 수류탄 범위 폭발 반경
// Total earned (누적 수익, 원) needed to reach each tier — index = target tier.
// v4.3.0: 시급 10,000원 기준 — 2층 100,000원(10시간=100초 근무 또는 도박), 3층 400,000원, 4층 1,500,000원, 5층 5,000,000원
const CLOUD_TIER_THRESHOLDS = [0, 0, 100000, 400000, 1500000, 5000000];
const CLOUD_TIER_LABELS = ['', '1층 새내기', '2층 주민', '3층 시민', '4층 명사', '5층 귀족'];
const CLOUD_FLOORS = [
  { floor: 1, name: '1층 · 구름 광장', theme: 'day', payMult: 1.0 },
  { floor: 2, name: '2층 · 민트 가든', theme: 'mint', payMult: 1.5 },
  { floor: 3, name: '3층 · 노을 타운', theme: 'sunset', payMult: 2.2 },
  { floor: 4, name: '4층 · 로즈 힐', theme: 'rose', payMult: 3.0 },
  { floor: 5, name: '5층 · 별빛 스카이', theme: 'starlight', payMult: 4.2 },
  // v4.4.0: 6층 천상 궁전 — 하늘/황금 대리석·네온/크리스탈 랜드마크의 초고가 특별 층.
  // tier 2~4 는 강도, tier 5 는 귀족(금고 주인) 역할.
  { floor: 6, name: '6층 · 천상 궁전', theme: 'celestial', payMult: 6.0, minTier: 2, special: true },
  // v5.0.0: 7층 클래시 로얄 아레나 · 8층 닥터 둠의 성
  { floor: 7, name: '7층 · 클래시 아레나', theme: 'royale', payMult: 6.0, minTier: 2, special: true, kind: 'royale' },
  { floor: 8, name: '8층 · 닥터 둠의 성', theme: 'doom', payMult: 6.0, minTier: 3, special: true, kind: 'doom' }
];
// v4.4.0: 6층 진입 규칙 — 2층 이상(tier>=2)이면 6층 입장 가능. tier 1 은 예외적으로 불가.
function cloudCanEnterFloor(tier, floor) {
  const t = Math.max(1, Math.min(CLOUD_MAX_TIER, Math.floor(Number(tier) || 1)));
  const f = Math.floor(Number(floor) || 1);
  if (f < 1 || f > CLOUD_CITY_FLOORS) return false;
  const minTier = cloudFloorMinTier(f);
  if (minTier > 1) return t >= minTier;
  return f <= t;
}
// v5.0.0: 층 입장 거절 사유 — 특별 층(6/7/8)은 floor_restricted, 그 외는 floor_locked
function cloudFloorDeny(tier, floor) {
  const t = Math.max(1, Math.min(CLOUD_MAX_TIER, Math.floor(Number(tier) || 1)));
  const f = Math.floor(Number(floor) || 1);
  if (f < 1 || f > CLOUD_CITY_FLOORS) return { code: 'invalid_floor', message: `층은 1~${CLOUD_CITY_FLOORS} 사이여야 해요.` };
  if (cloudCanEnterFloor(t, f)) return null;
  const minTier = cloudFloorMinTier(f);
  if (minTier > 1) {
    const label = f === CLOUD_FLOOR6 ? '6층 천상 궁전' : f === CLOUD_FLOOR7 ? '7층 클래시 아레나' : '8층 닥터 둠의 성';
    return { code: 'floor_restricted', message: `${label}은(는) ${minTier}층 이상부터 입장할 수 있어요.`, requiredTier: minTier };
  }
  return { code: 'floor_locked', message: `${f}층은 아직 잠겨 있어요. (내 계급: ${t}층)`, requiredTier: f };
}
// v4.4.0: 6층에서의 역할 — tier 2~4 강도(robber), tier 5 귀족(금고 주인, noble)
function cloudRoleFor(tier, floor) {
  const f = Math.floor(Number(floor) || 1);
  if (f !== CLOUD_FLOOR6) return null;
  const t = Math.floor(Number(tier) || 1);
  if (t >= 5) return 'noble';
  if (t >= CLOUD_FLOOR6_MIN_TIER) return 'robber';
  return null;
}
function cloudRoleLabel(role) {
  if (role === 'noble') return '귀족 (금고 주인)';
  if (role === 'robber') return '강도';
  return '';
}
function cloudMaxFloorForTier(tier) {
  const t = Math.max(1, Math.min(CLOUD_MAX_TIER, Math.floor(Number(tier) || 1)));
  if (t >= CLOUD_FLOOR8_MIN_TIER) return CLOUD_FLOOR8;
  if (t >= CLOUD_FLOOR6_MIN_TIER) return CLOUD_FLOOR7;
  return 1;
}
const CLOUD_LUCK_TIERS = [
  { id: 'mishap', label: '아차, 실수!', max: 0.08, mult: 0.65, bonus: 0, message: '일이 살짝 꼬였어요. 그래도 내일은 잘될 거예요.' },
  { id: 'normal', label: '평범한 하루', max: 0.38, mult: 1.0, bonus: 0, message: '무난하게 일을 마쳤어요.' },
  { id: 'good', label: '기분 좋은 성과', max: 0.68, mult: 1.25, bonus: 100, message: '능률이 좋았어요! 보너스를 받았어요.' },
  { id: 'great', label: '대성공!', max: 0.88, mult: 1.6, bonus: 300, message: '대성공! 팀이 박수를 보내요.' },
  { id: 'jackpot', label: '잭팟!', max: 0.97, mult: 2.5, bonus: 1000, message: '잭팟! 뜻밖의 큰 보너스가 터졌어요!' },
  { id: 'fever', label: '피버 타임!!', max: 1.0, mult: 3.5, bonus: 2500, message: '피버 타임!! 오늘 운이 하늘을 뚫었어요!' }
];
// Authoritative item catalog (v5.0.0 — 현실 한국 물가 · 무기 10종 · 음식 대폭 확장 · 6층 뽑기 수집품)
// kind: food | cafe | mart | accessory | vehicle | home | weapon | skin | collectible
const CLOUD_ITEMS = {
  // ---- 식당 (현실 한국 물가) ----
  cloud_soup: { id: 'cloud_soup', name: '구름 수프', kind: 'food', shop: 'restaurant', price: 8000, energy: 25, workMult: 1.1, workUses: 2, desc: '기운 +25 · 다음 근무 1번 보상 1.1배' },
  cloud_burger: { id: 'cloud_burger', name: '구름 버거 세트', kind: 'food', shop: 'restaurant', price: 9500, energy: 35, workMult: 1.15, workUses: 2, desc: '기운 +35 · 다음 근무 1번 보상 1.15배' },
  pasta: { id: 'pasta', name: '별빛 파스타', kind: 'food', shop: 'restaurant', price: 16000, energy: 45, workMult: 1.25, workUses: 3, desc: '기운 +45 · 다음 근무 1번 보상 1.25배' },
  steak: { id: 'steak', name: '별빛 스테이크', kind: 'food', shop: 'restaurant', price: 35000, energy: 70, workMult: 1.4, workUses: 3, desc: '기운 +70 · 다음 근무 1번 보상 1.4배' },
  ramyeon_set: { id: 'ramyeon_set', name: '라면 정식', kind: 'food', shop: 'restaurant', price: 5500, energy: 22, workMult: 1.08, workUses: 1, desc: '기운 +22 · 다음 근무 1번 보상 1.08배' },
  kimchi_fried_rice: { id: 'kimchi_fried_rice', name: '김치볶음밥', kind: 'food', shop: 'restaurant', price: 10000, energy: 32, workMult: 1.15, workUses: 2, desc: '기운 +32 · 다음 근무 1번 보상 1.15배' },
  bibimbap: { id: 'bibimbap', name: '구름 비빔밥', kind: 'food', shop: 'restaurant', price: 11000, energy: 34, workMult: 1.15, workUses: 2, desc: '기운 +34 · 다음 근무 1번 보상 1.15배' },
  chicken_hof: { id: 'chicken_hof', name: '후라이드 치킨 한 마리', kind: 'food', shop: 'restaurant', price: 24000, energy: 55, workMult: 1.3, workUses: 3, desc: '기운 +55 · 다음 근무 1번 보상 1.3배' },
  sushi_platter: { id: 'sushi_platter', name: '모둠 초밥', kind: 'food', shop: 'restaurant', price: 32000, energy: 62, workMult: 1.35, workUses: 2, desc: '기운 +62 · 다음 근무 1번 보상 1.35배' },
  galbi_set: { id: 'galbi_set', name: '한우 갈비 세트', kind: 'food', shop: 'restaurant', price: 68000, energy: 85, workMult: 1.55, workUses: 3, desc: '기운 +85 · 다음 근무 1번 보상 1.55배' },
  // ---- 카페 ----
  americano: { id: 'americano', name: '구름 아메리카노', kind: 'cafe', shop: 'cafe', price: 4500, energy: 15, workMult: 1.1, workUses: 1, desc: '기운 +15 · 다음 근무 1번 보상 1.1배' },
  latte: { id: 'latte', name: '솜사탕 라떼', kind: 'cafe', shop: 'cafe', price: 5500, energy: 20, workMult: 1.15, workUses: 2, desc: '기운 +20 · 다음 근무 1번 보상 1.15배' },
  cake: { id: 'cake', name: '무지개 케이크', kind: 'cafe', shop: 'cafe', price: 7000, energy: 20, workMult: 1.1, workUses: 2, desc: '기운 +20 · 다음 근무 1번 보상 1.1배' },
  dessert_set: { id: 'dessert_set', name: '디저트 세트', kind: 'cafe', shop: 'cafe', price: 14000, energy: 30, workMult: 1.3, workUses: 2, desc: '기운 +30 · 다음 근무 1번 보상 1.3배' },
  cold_brew: { id: 'cold_brew', name: '콜드브루', kind: 'cafe', shop: 'cafe', price: 5500, energy: 20, workMult: 1.12, workUses: 1, desc: '기운 +20 · 다음 근무 1번 보상 1.12배' },
  vanilla_latte: { id: 'vanilla_latte', name: '바닐라 라떼', kind: 'cafe', shop: 'cafe', price: 6000, energy: 22, workMult: 1.15, workUses: 2, desc: '기운 +22 · 다음 근무 1번 보상 1.15배' },
  croissant: { id: 'croissant', name: '크루아상', kind: 'cafe', shop: 'cafe', price: 4800, energy: 16, workMult: 1.1, workUses: 1, desc: '기운 +16 · 다음 근무 1번 보상 1.1배' },
  tiramisu: { id: 'tiramisu', name: '티라미수', kind: 'cafe', shop: 'cafe', price: 8500, energy: 24, workMult: 1.2, workUses: 2, desc: '기운 +24 · 다음 근무 1번 보상 1.2배' },
  club_sandwich: { id: 'club_sandwich', name: '클럽 샌드위치', kind: 'cafe', shop: 'cafe', price: 11000, energy: 30, workMult: 1.2, workUses: 2, desc: '기운 +30 · 다음 근무 1번 보상 1.2배' },
  // ---- 마트 ----
  energy_drink: { id: 'energy_drink', name: '번개 에너지 드링크', kind: 'mart', shop: 'mart', price: 3000, energy: 40, desc: '기운 +40' },
  snack_box: { id: 'snack_box', name: '간식 꾸러미', kind: 'mart', shop: 'mart', price: 2500, energy: 15, desc: '기운 +15' },
  picnic_set: { id: 'picnic_set', name: '구름 피크닉 세트', kind: 'mart', shop: 'mart', price: 15000, energy: 35, workMult: 1.2, workUses: 2, desc: '기운 +35 · 다음 근무 1번 보상 1.2배' },
  lucky_clover: { id: 'lucky_clover', name: '행운의 네잎클로버', kind: 'mart', shop: 'mart', price: 20000, charm: 0.3, charmUses: 4, desc: '다음 근무 4번 운 판정에 행운 보정 +0.3' },
  cloud_gift: { id: 'cloud_gift', name: '구름 선물 상자', kind: 'mart', shop: 'mart', price: 30000, charm: 0.2, charmUses: 2, energy: 10, desc: '소중한 선물 · 기운 +10 · 운 보정 +0.2 (2회)' },
  triangle_kimbap: { id: 'triangle_kimbap', name: '삼각김밥', kind: 'mart', shop: 'mart', price: 2000, energy: 12, desc: '기운 +12 · 출출할 때 딱 좋아요' },
  banana_milk: { id: 'banana_milk', name: '바나나 우유', kind: 'mart', shop: 'mart', price: 3200, energy: 15, desc: '기운 +15 · 달콤한 한 모금' },
  cup_noodle: { id: 'cup_noodle', name: '컵라면', kind: 'mart', shop: 'mart', price: 1800, energy: 14, desc: '기운 +14 · 뜨끈한 야식' },
  protein_shake: { id: 'protein_shake', name: '프로틴 쉐이크', kind: 'mart', shop: 'mart', price: 4500, energy: 38, desc: '기운 +38 · 운동 후 한 잔' },
  lunch_box: { id: 'lunch_box', name: '도시락', kind: 'mart', shop: 'mart', price: 9800, energy: 48, workMult: 1.2, workUses: 2, desc: '기운 +48 · 다음 근무 1번 보상 1.2배' },
  // ---- 악세서리 ----
  cap: { id: 'cap', name: '구름 야구 모자', kind: 'accessory', shop: 'accessory', price: 15000, slot: 'head', desc: '머리에 쓰는 캐주얼 모자' },
  beanie: { id: 'beanie', name: '포근 비니', kind: 'accessory', shop: 'accessory', price: 19000, slot: 'head', desc: '겨울에도 따뜻한 니트 비니' },
  sunglasses: { id: 'sunglasses', name: '별빛 선글라스', kind: 'accessory', shop: 'accessory', price: 35000, slot: 'face', desc: '눈을 가려 주는 멋쟁이 선글라스' },
  headphones: { id: 'headphones', name: '구름 헤드폰', kind: 'accessory', shop: 'accessory', price: 89000, slot: 'head', desc: '음악이 들릴 것 같은 헤드폰' },
  ribbon: { id: 'ribbon', name: '리본 머리핀', kind: 'accessory', shop: 'accessory', price: 17000, slot: 'head', desc: '사랑스러운 리본 장식' },
  flower: { id: 'flower', name: '들꽃 머리장식', kind: 'accessory', shop: 'accessory', price: 15000, slot: 'head', desc: '머리 옆에 피는 작은 꽃' },
  crown: { id: 'crown', name: '황금 왕관', kind: 'accessory', shop: 'accessory', price: 150000, slot: 'head', desc: '당당한 황금 왕관' },
  halo: { id: 'halo', name: '빛나는 헤일로', kind: 'accessory', shop: 'accessory', price: 220000, slot: 'head', desc: '머리 위에 떠 있는 천사의 고리' },
  wings: { id: 'wings', name: '구름 날개', kind: 'accessory', shop: 'accessory', price: 350000, slot: 'back', desc: '등에 달린 폭신한 구름 날개' },
  // ---- 자동차 (현실 한국 가격대) ----
  compact: { id: 'compact', name: '구름 경차', kind: 'vehicle', shop: 'dealer', price: 14500000, speed: 440, durability: 120, desc: '도심에 딱 맞는 경차 · 이동 속도 440 · 내구도 120' },
  sedan: { id: 'sedan', name: '구름 세단', kind: 'vehicle', shop: 'dealer', price: 32000000, speed: 540, durability: 180, desc: '준중형 세단 · 이동 속도 540 · 내구도 180' },
  sports: { id: 'sports', name: '번개 스포츠카', kind: 'vehicle', shop: 'dealer', price: 160000000, minTier: 3, speed: 720, durability: 240, desc: '번개처럼 빠른 스포츠카 · 이동 속도 720 · 내구도 240' },
  cloud_convertible: { id: 'cloud_convertible', name: '구름 컨버터블', kind: 'vehicle', shop: 'dealer', price: 250000000, minTier: 4, speed: 920, durability: 300, desc: '바람을 가르는 하늘색 컨버터블 · 이동 속도 920 · 내구도 300' },
  // ---- 주거 (현실 한국 부동산 가격대) ----
  studio: { id: 'studio', name: '구름 원룸', kind: 'home', shop: 'housing', price: 60000000, desc: '아늑한 첫 보금자리 · 6,000만 원' },
  row_house: { id: 'row_house', name: '구름 연립주택', kind: 'home', shop: 'housing', price: 150000000, desc: '정겨운 연립주택 · 1억 5천만 원' },
  villa: { id: 'villa', name: '별빛 빌라', kind: 'home', shop: 'housing', price: 280000000, minTier: 2, desc: '테라스가 있는 빌라 · 2억 8천만 원' },
  townhouse: { id: 'townhouse', name: '구름 타운하우스', kind: 'home', shop: 'housing', price: 550000000, minTier: 3, desc: '2층 구조의 넓은 타운하우스 · 5억 5천만 원' },
  penthouse: { id: 'penthouse', name: '하늘 펜트하우스', kind: 'home', shop: 'housing', price: 1200000000, minTier: 4, desc: '도시가 내려다보이는 최고급 주택 · 12억 원' },
  // ---- v5.0.0: 무기 10종 (2층 이상 전용 · 기본 단검 Lv1 공격력 5 = 20대를 때려야 HP 100) ----
  combat_knife: { id: 'combat_knife', name: '기본 단검', kind: 'weapon', shop: 'weapon', weapon: 'melee', price: 35000, damage: 5, range: 150, cooldownMs: 550, minFloor: 2, desc: '가장 기초적인 근접 무기 · Lv1 공격력 5 (HP 100을 20번에) · 강화하면 조금씩 상승 · 사거리 150 · 쿨타임 0.55초 · 2층 이상 전용' },
  pistol: { id: 'pistol', name: '권총', kind: 'weapon', shop: 'weapon', weapon: 'ranged', price: 4500000, damage: 12, range: 520, cooldownMs: 650, minFloor: 2, desc: '원거리 사격 · 공격력 12 · 사거리 520 · 쿨타임 0.65초 · 1인칭 조준 · 2층 이상 전용' },
  smg: { id: 'smg', name: '기관단총', kind: 'weapon', shop: 'weapon', weapon: 'ranged', price: 9000000, damage: 8, range: 480, cooldownMs: 220, minFloor: 2, desc: '초고속 연사 · 공격력 8 · 사거리 480 · 쿨타임 0.22초 · 2층 이상 전용' },
  shotgun: { id: 'shotgun', name: '샷건', kind: 'weapon', shop: 'weapon', weapon: 'ranged', price: 12000000, damage: 28, range: 260, cooldownMs: 900, minFloor: 2, desc: '근거리 고위력 산탄 · 공격력 28 · 사거리 260 · 쿨타임 0.9초 · 2층 이상 전용' },
  rifle: { id: 'rifle', name: '돌격 소총', kind: 'weapon', shop: 'weapon', weapon: 'ranged', price: 18000000, damage: 16, range: 650, cooldownMs: 420, minFloor: 2, desc: '고위력 원거리 연사 · 공격력 16 · 사거리 650 · 쿨타임 0.42초 · 2층 이상 전용' },
  sniper: { id: 'sniper', name: '저격총', kind: 'weapon', shop: 'weapon', weapon: 'ranged', price: 25000000, damage: 55, range: 1100, cooldownMs: 1600, minFloor: 2, desc: '초장거리 저격 · 공격력 55 · 사거리 1100 · 쿨타임 1.6초 · 2층 이상 전용' },
  grenade: { id: 'grenade', name: '수류탄', kind: 'weapon', shop: 'weapon', weapon: 'aoe', price: 800000, damage: 30, range: 420, cooldownMs: 1200, aoeRadius: 150, minFloor: 2, desc: '투척 폭발 · 범위 공격력 30 · 사거리 420 · 쿨타임 1.2초 · 2층 이상 전용' },
  bazooka: { id: 'bazooka', name: '바주카', kind: 'weapon', shop: 'weapon', weapon: 'launcher', price: 45000000, damage: 70, range: 900, cooldownMs: 2200, aoeRadius: 180, minFloor: 2, desc: '로켓 발사기 · 범위 공격력 70 · 사거리 900 · 쿨타임 2.2초 · 2층 이상 전용' },
  tank: { id: 'tank', name: '탱크', kind: 'weapon', shop: 'weapon', weapon: 'tank', price: 80000000, damage: 45, range: 800, cooldownMs: 1400, aoeRadius: 120, rideSpeed: 300, durability: 900, minFloor: 2, desc: '탑승 포격 · 공격력 45 · 사거리 800 · 이동 속도 300 · 내구도 900 · 2층 이상 전용' },
  cloud_jet: { id: 'cloud_jet', name: '구름 전투기', kind: 'weapon', shop: 'weapon', weapon: 'jet', price: 65000000, damage: 30, range: 850, cooldownMs: 500, rideSpeed: 620, durability: 500, minFloor: 2, desc: '탑승/출격 전투기 · 공격력 30 · 사거리 850 · 연사 0.5초 · 이동 속도 620 · 내구도 500 · 2층 이상 전용' },
  // ---- v4.4.0: 6층 천상 궁전 — 초고가 음식/음료 (하나에 100만 원 이상) · 천상 레스토랑 ----
  truffle_caviar: { id: 'truffle_caviar', name: '트러플 캐비어', kind: 'food', shop: 'sky_dining', price: 1000000, energy: 60, workMult: 1.8, workUses: 3, minFloor: 6, desc: '6층 초호화 요리 · 기운 +60 · 다음 근무 1.8배 (3회) · 6층 전용' },
  sky_golden_steak: { id: 'sky_golden_steak', name: '황금 스테이크', kind: 'food', shop: 'sky_dining', price: 2500000, energy: 80, workMult: 2.0, workUses: 3, minFloor: 6, desc: '금가루를 입힌 6층 명품 스테이크 · 기운 +80 · 다음 근무 2.0배 (3회) · 6층 전용' },
  diamond_champagne: { id: 'diamond_champagne', name: '다이아 샴페인', kind: 'cafe', shop: 'sky_dining', price: 1500000, energy: 70, workMult: 1.7, workUses: 3, minFloor: 6, desc: '다이아몬드처럼 반짝이는 샴페인 · 기운 +70 · 다음 근무 1.7배 (3회) · 6층 전용' },
  celestial_dessert: { id: 'celestial_dessert', name: '천상 디저트', kind: 'food', shop: 'sky_dining', price: 3000000, energy: 100, workMult: 2.2, workUses: 4, minFloor: 6, desc: '하늘의 별을 담은 디저트 · 기운 +100 · 다음 근무 2.2배 (4회) · 6층 전용' },
  // ---- v4.4.0: 6층 천상 주거 — 억 단위 초호화 저택 ----
  sky_penthouse: { id: 'sky_penthouse', name: '6층 스카이 펜트하우스', kind: 'home', shop: 'sky_housing', price: 100000000, minFloor: 6, desc: '구름 위 하늘을 품은 초호화 펜트하우스 · 1억 원 · 6층 전용' },
  royal_palace: { id: 'royal_palace', name: '6층 로열 팰리스', kind: 'home', shop: 'sky_housing', price: 300000000, minFloor: 6, desc: '황금 대리석으로 지은 왕실 궁전 · 3억 원 · 6층 전용' },
  golden_palace: { id: 'golden_palace', name: '6층 황금 궁전', kind: 'home', shop: 'sky_housing', price: 1000000000, minFloor: 6, desc: '천상 궁전의 주인이 되는 황금 궁전 · 10억 원 · 6층 전용' },
  // ---- v4.4.0: 6층 전용 매우매우 비싼 화려한 스킨 — 천상 부티크 ----
  skin_golden_knight: { id: 'skin_golden_knight', name: '황금 기사 갑옷', kind: 'skin', slot: 'skin', shop: 'sky_boutique', price: 50000000, minFloor: 6, skinFx: 'golden', desc: '찬란한 황금 갑옷 · 황금 날개 · 금빛 오라와 반짝임 · 5,000만 원 · 6층 전용' },
  skin_diamond_prism: { id: 'skin_diamond_prism', name: '다이아몬드 프리즘 슈트', kind: 'skin', slot: 'skin', shop: 'sky_boutique', price: 150000000, minFloor: 6, skinFx: 'prism', desc: '다이아몬드 프리즘 갑옷 · 회오리 크리스탈 파티클 · 무지개 오라 · 1억 5천만 원 · 6층 전용' },
  skin_galaxy_emperor: { id: 'skin_galaxy_emperor', name: '은하수 황제 로브', kind: 'skin', slot: 'skin', shop: 'sky_boutique', price: 500000000, minFloor: 6, skinFx: 'galaxy', desc: '별이 흐르는 은하수 황제 로브 · 은하 날개 · 행성 궤도 오라 · 5억 원 · 6층 전용' },
  // ---- v5.0.0: 6층 천상 뽑기 성 (1회 500,000원) — 등급별 희귀(1만)·초희귀(10만)·영웅(100만)·신화(1,000만)·전설(약 1억) ----
  gacha_sticker: { id: 'gacha_sticker', name: '천상 스티커', kind: 'collectible', shop: 'gacha', gacha: true, rarity: 'rare', price: 10000, desc: '희귀 수집품 · 구름과 별이 반짝이는 스티커' },
  gacha_postcard: { id: 'gacha_postcard', name: '천상 엽서', kind: 'collectible', shop: 'gacha', gacha: true, rarity: 'rare', price: 11000, desc: '희귀 수집품 · 천상 궁전의 풍경이 담긴 엽서' },
  gacha_keyring: { id: 'gacha_keyring', name: '천상 열쇠고리', kind: 'collectible', shop: 'gacha', gacha: true, rarity: 'rare', price: 12000, desc: '희귀 수집품 · 황금빛 열쇠고리' },
  gacha_pen: { id: 'gacha_pen', name: '크리스탈 펜', kind: 'collectible', shop: 'gacha', gacha: true, rarity: 'rare', price: 14000, desc: '희귀 수집품 · 반짝이는 크리스탈 만년필' },
  gacha_mug: { id: 'gacha_mug', name: '황금 머그컵', kind: 'collectible', shop: 'gacha', gacha: true, rarity: 'rare', price: 15000, desc: '희귀 수집품 · 금빛으로 빛나는 머그컵' },
  gacha_badge: { id: 'gacha_badge', name: '별빛 배지', kind: 'collectible', shop: 'gacha', gacha: true, rarity: 'rare', price: 18000, desc: '희귀 수집품 · 별빛이 새겨진 배지' },
  gacha_figure: { id: 'gacha_figure', name: '구름 피규어', kind: 'collectible', shop: 'gacha', gacha: true, rarity: 'super_rare', price: 110000, desc: '초희귀 수집품 · 한정판 구름 피규어' },
  gacha_watch: { id: 'gacha_watch', name: '천상 손목시계', kind: 'collectible', shop: 'gacha', gacha: true, rarity: 'super_rare', price: 120000, desc: '초희귀 수집품 · 시간이 멈춘 듯한 손목시계' },
  gacha_chain: { id: 'gacha_chain', name: '구름 목걸이', kind: 'collectible', shop: 'gacha', gacha: true, rarity: 'super_rare', price: 150000, desc: '초희귀 수집품 · 구름 펜던트 목걸이' },
  gacha_earphone: { id: 'gacha_earphone', name: '스텔라 이어폰', kind: 'collectible', shop: 'gacha', gacha: true, rarity: 'super_rare', price: 180000, desc: '초희귀 수집품 · 별빛 사운드 이어폰' },
  gacha_lamp: { id: 'gacha_lamp', name: '천상 무드 램프', kind: 'collectible', shop: 'gacha', gacha: true, rarity: 'super_rare', price: 190000, desc: '초희귀 수집품 · 은은하게 빛나는 무드 램프' },
  gacha_cloak: { id: 'gacha_cloak', name: '영웅의 망토', kind: 'collectible', shop: 'gacha', gacha: true, rarity: 'hero', price: 1100000, desc: '영웅 수집품 · 바람을 가르는 영웅의 망토' },
  gacha_armor: { id: 'gacha_armor', name: '영웅의 투구', kind: 'collectible', shop: 'gacha', gacha: true, rarity: 'hero', price: 1200000, desc: '영웅 수집품 · 빛나는 영웅의 투구' },
  gacha_ring: { id: 'gacha_ring', name: '영웅의 반지', kind: 'collectible', shop: 'gacha', gacha: true, rarity: 'hero', price: 1500000, desc: '영웅 수집품 · 힘이 깃든 영웅의 반지' },
  gacha_sword: { id: 'gacha_sword', name: '영웅의 검', kind: 'collectible', shop: 'gacha', gacha: true, rarity: 'hero', price: 1800000, desc: '영웅 수집품 · 전설의 영웅이 쓰던 검' },
  gacha_dragon_horn: { id: 'gacha_dragon_horn', name: '용의 뿔', kind: 'collectible', shop: 'gacha', gacha: true, rarity: 'mythic', price: 12000000, desc: '신화 수집품 · 고대 용의 뿔' },
  gacha_phoenix_feather: { id: 'gacha_phoenix_feather', name: '불사조 깃털', kind: 'collectible', shop: 'gacha', gacha: true, rarity: 'mythic', price: 15000000, desc: '신화 수집품 · 영원히 타오르는 불사조 깃털' },
  gacha_crown: { id: 'gacha_crown', name: '신화의 왕관', kind: 'collectible', shop: 'gacha', gacha: true, rarity: 'mythic', price: 18000000, desc: '신화 수집품 · 신들이 인정한 왕관' },
  gacha_eternal_crown: { id: 'gacha_eternal_crown', name: '영원의 왕관', kind: 'collectible', shop: 'gacha', gacha: true, rarity: 'legend', price: 90000000, desc: '전설 수집품 · 천상 궁전의 주인만이 쓸 수 있다는 영원의 왕관' },
  playboy_panties: { id: 'playboy_panties', name: '플레이보이 팬티', kind: 'skin', slot: 'skin', shop: 'gacha', gacha: true, rarity: 'legend', price: 100000000, skinFx: 'playboy', desc: '전설 수집품 · 장착 가능한 특수 스킨 · 분홍 토끼 엠블럼과 반짝이는 전설 오라 · 약 1억 원 상당' }
};

// v4.4.0: 6층 귀족 금고 & 경찰 · 강도 시스템
// 금고 좌표는 public/cloud-city.js 의 VAULT_SLOTS 와 같은 값 (6F 귀족 금고 홀 안 8개 금고).
const CLOUD_VAULT = {
  floor: CLOUD_FLOOR6,
  minTier: 2, // 강도 tier 2~4 · v5.0.0: 귀족(tier 5)도 다른 귀족의 금고를 약탈할 수 있음
  ownerTier: 5, // 귀족(금고 주인) tier 5
  nobleCanRaid: true, // v5.0.0: 5층 귀족도 다른 귀족의 금고 약탈 가능
  robberyPercent: 20, // 약탈 시 귀족 보유 현금의 20%
  firstPolicePercent: 20, // 첫 경찰 고용: 보유 현금의 20%
  extraPoliceCost: 10000000, // 추가 경찰 1명당 1,000만 원
  levelUpCost: 1000000, // 레벨업 1레벨당 100만 원
  maxPoliceLevel: 10, // 경찰 최대 레벨 10
  maxPolice: 10, // 금고당 최대 경찰 10명
  policeBaseHp: 120,
  policeHpPerLevel: 60, // Lv1 120 → Lv10 660
  policeBaseAttack: 12,
  policeAttackPerLevel: 5, // Lv1 12 → Lv10 57
  policeAttackCooldownMs: 900,
  attackCooldownMs: 500,
  openRange: 360, // 금고 앞 전투/열기 가능 거리
  cooldownMs: 120000, // 약탈 후 금고 재약탈 쿨다운 2분
  slots: [
    { x: 345, y: 1285 }, { x: 605, y: 1285 }, { x: 865, y: 1285 }, { x: 1125, y: 1285 },
    { x: 345, y: 1545 }, { x: 605, y: 1545 }, { x: 865, y: 1545 }, { x: 1125, y: 1545 }
  ]
};
function cloudPoliceMaxHp(level) { return CLOUD_VAULT.policeBaseHp + (Math.max(1, Math.min(CLOUD_VAULT.maxPoliceLevel, Number(level) || 1)) - 1) * CLOUD_VAULT.policeHpPerLevel; }
function cloudPoliceAttack(level) { return CLOUD_VAULT.policeBaseAttack + (Math.max(1, Math.min(CLOUD_VAULT.maxPoliceLevel, Number(level) || 1)) - 1) * CLOUD_VAULT.policeAttackPerLevel; }

// v4.4.0: 코인(투자) — 6층 구름 코인 거래소. 시세는 주기적으로 변동하고 DB(cloud_markets)에 영속화됩니다.
const CLOUD_COIN_MARKETS = [
  { symbol: 'CLD', id: 'cloud', name: '구름코인', price: 10000, vol: 0.05 },
  { symbol: 'MNT', id: 'mint', name: '민트코인', price: 25000, vol: 0.07 },
  { symbol: 'AUR', id: 'aurora', name: '오로라코인', price: 80000, vol: 0.09 },
  { symbol: 'SKY', id: 'celestial', name: '천상코인', price: 500000, vol: 0.11 }
];
const CLOUD_MARKET_TICK_MS = 5000;
const CLOUD_MARKET_MIN_PRICE = 1000;
const CLOUD_MARKET_HISTORY_MAX = 60;
// v5.0.0: 시세 등락 이유 설명 템플릿 (상승/하락/보합)
const CLOUD_MARKET_NEWS = {
  up: [
    '구름 중앙은행의 금리 인하 발표로 매수세가 몰렸어요.',
    '천상 정원 축제 개최 소식에 투자 심리가 살아났어요.',
    '대형 고래 투자자의 대량 매수 주문이 체결됐어요.',
    '구름 도시 경기 회복 지표가 발표되며 기대감이 커졌어요.',
    '신규 거래소 유동성 공급 확대로 수요가 늘었어요.'
  ],
  down: [
    '차익 실현 매물이 쏟아지며 가격이 조정받았어요.',
    '구름 도시 규제 강화 소식에 투자 심리가 위축됐어요.',
    '대형 투자자의 대량 매도로 하락 압력이 커졌어요.',
    '글로벌 시장 불안으로 안전 자산 선호가 강해졌어요.',
    '거래량이 줄며 단기 조정이 이어졌어요.'
  ],
  flat: [
    '뚜렷한 재료 없이 보합권에서 등락했어요.',
    '매수·매도 세력이 팽팽해 좁은 범위에서 움직였어요.'
  ]
};

// v5.0.0: 무기 무제한 강화 — 성공 시 레벨 +1, 실패 시 레벨 -1(최소 1). 레벨이 오를수록 비용 상승.
const CLOUD_ENHANCE = {
  maxLevel: 9999,
  minLevel: 1,
  // 공격력 = round(기본 공격력 × (1 + 0.1 × (레벨 - 1))) — 기본 단검 Lv1 5 → Lv2 6 → Lv11 10
  damagePerLevel: 0.1,
  // 강화 비용 = max(1,000, round(무기 가격 × 0.1 × 레벨^1.4))
  costBaseRate: 0.1,
  costExponent: 1.4,
  minCost: 1000,
  // 성공 확률 = max(30%, 95% - 2.5% × (레벨 - 1))
  baseChance: 0.95,
  chanceDropPerLevel: 0.025,
  minChance: 0.3
};
function cloudWeaponDamageAt(item, level) {
  const lv = Math.max(CLOUD_ENHANCE.minLevel, Math.min(CLOUD_ENHANCE.maxLevel, Math.floor(Number(level) || 1)));
  const base = Number(item && item.damage) || 0;
  return Math.max(1, Math.round(base * (1 + CLOUD_ENHANCE.damagePerLevel * (lv - 1))));
}
function cloudEnhanceCost(item, level) {
  const lv = Math.max(1, Math.floor(Number(level) || 1));
  const price = Number(item && item.price) || 0;
  return Math.max(CLOUD_ENHANCE.minCost, Math.round(price * CLOUD_ENHANCE.costBaseRate * Math.pow(lv, CLOUD_ENHANCE.costExponent)));
}
function cloudEnhanceChance(level) {
  const lv = Math.max(1, Math.floor(Number(level) || 1));
  return Math.max(CLOUD_ENHANCE.minChance, Math.round((CLOUD_ENHANCE.baseChance - CLOUD_ENHANCE.chanceDropPerLevel * (lv - 1)) * 1000) / 1000);
}

// v5.0.0: 6층 옆 천상 뽑기 성 — 1회 500,000원 · 등급별 가격대(희귀 1만 · 초희귀 10만 · 영웅 100만 · 신화 1,000만 · 전설 약 1억)
const CLOUD_GACHA = {
  floor: CLOUD_FLOOR6,
  cost: 500000,
  maxPulls: 10,
  tiers: [
    // v5.0.1: 좋은 등급 확률 대폭 상향 — 희귀 15% · 초희귀 27% · 영웅 30% · 신화 18% · 전설 10% (합계 100%)
    { id: 'rare', label: '희귀', priceRange: '1만 원대', color: '#4f8ad8', probability: 0.15 },
    { id: 'super_rare', label: '초희귀', priceRange: '10만 원대', color: '#2aa876', probability: 0.27 },
    { id: 'hero', label: '영웅', priceRange: '100만 원대', color: '#9b59d0', probability: 0.30 },
    { id: 'mythic', label: '신화', priceRange: '1,000만 원대', color: '#e08a1e', probability: 0.18 },
    { id: 'legend', label: '전설', priceRange: '약 1억 원대', color: '#e5484d', probability: 0.10 }
  ]
};
function cloudGachaItemsOf(rarity) {
  return Object.values(CLOUD_ITEMS).filter((i) => i.gacha && i.rarity === rarity);
}
function rollCloudGacha() {
  let r = Math.random();
  let tier = CLOUD_GACHA.tiers[0];
  for (const t of CLOUD_GACHA.tiers) { if (r < t.probability) { tier = t; break; } r -= t.probability; }
  const pool = cloudGachaItemsOf(tier.id);
  const item = pool[Math.floor(Math.random() * pool.length)] || Object.values(CLOUD_ITEMS).find((i) => i.gacha);
  return { tier, item };
}

// v5.0.0: PvP — 사람을 쓰러뜨리면 상대 보유 현금의 5%를 얻습니다. (8층 닥터 둠 사망 · 지상 서바이벌은 별도 규칙)
const CLOUD_PVP_LOOT_PERCENT = 5;
// v5.0.0: 탈것 내구도 — 무기로 계속 맞으면 부서짐 → 강제 하차 + 이펙트 + 재소환 쿨다운(20초) / 수리
const CLOUD_VEHICLE_DURABILITY = { compact: 120, sedan: 180, sports: 240, cloud_convertible: 300, tank: 900, cloud_jet: 500 };
const CLOUD_VEHICLE_RESPAWN_COOLDOWN_MS = 20000;
const CLOUD_VEHICLE_REPAIR_PERCENT = 10;
function cloudVehicleMaxHp(idOrItem) {
  const id = typeof idOrItem === 'string' ? idOrItem : (idOrItem && idOrItem.id);
  if (CLOUD_VEHICLE_DURABILITY[id]) return CLOUD_VEHICLE_DURABILITY[id];
  const item = CLOUD_ITEMS[id];
  if (item && item.durability) return Number(item.durability);
  return 120;
}
// v5.0.0: 8층 닥터 둠 — 무적 보스 (invincible 플래그로 추후 조정 가능) · 강력한 공격 패턴 · 사망 시 잃는 것 없이 1층 귀환
const CLOUD_DOOM = {
  floor: CLOUD_FLOOR8,
  name: '닥터 둠',
  x: 3000, y: 1200,
  invincible: true,
  hp: 1000000,
  attackDamage: 45,
  attackRange: 520,
  attackCooldownMs: 1400,
  patternIntervalMs: 500,
  returnFloor: 1,
  noLossOnDeath: true
};
// v5.0.0: '지상' 사막 서바이벌 · '천국' — 지상 전용 자본/아이템 사용 불가, 기본 총만 사용
const CLOUD_GROUND = {
  unlocked: true,
  width: 3000, height: 3000,
  spawn: { x: 1500, y: 1500 },
  spiders: 8,
  spiderHp: 30,
  spiderCredit: 150,
  spiderRespawnMs: 2500,
  basicGunDamage: 5,
  basicGunRange: 520,
  upgradeCostBase: 500,
  upgradeCostStep: 400,
  maxWeaponLevel: 20,
  upgradeDamagePerLevel: 1,
  heavenKillsRequired: 10
};
const CLOUD_HEAVEN = { id: 'heaven', name: '천국', beach: true, river: true, mountains: true, sunset: true, spawn: { x: 1500, y: 1500 } };
// v5.0.0: 7층 클래시 로얄 미니게임 — 프린세스 타워 2 + 킹 타워 1 · 엘릭서 자동 충전 · 4장 덱 · AI/유저 대전
const CLOUD_ROYALE = {
  floor: CLOUD_FLOOR7,
  elixirMax: 10,
  elixirRegenMs: 2800,
  deckSize: 4,
  towers: { princess: 2, king: 1 },
  arena: { w: 900, h: 1500 },
  cards: ['knight', 'archer', 'giant', 'goblin']
};
// v4.4.0: 집(하우스) 프라이빗 인스턴스 — 실내 좌표 경계(월드 좌표계의 중앙 방)와 스폰 위치
const CLOUD_HOUSE = {
  room: { minX: 2440, maxX: 3560, minY: 1520, maxY: 2280 },
  spawn: { x: 3000, y: 2050 },
  center: { x: 3000, y: 1900 }
};
// v4.3.0: base = 게임 1시간(실제 10초) 근무당 임금(원) — 1층 10,000원/10,000~12,000원 · 층 배율 별도.
// 일하는 효율 개선: 시간당 기운 소모를 기존 8~22 → 2~5로 대폭 낮춤.
const CLOUD_JOBS = {
  office: { id: 'office', name: '구름 오피스', floor: 1, slot: 0, base: 10000, energy: 2, desc: '서류 정리와 회의' },
  logistics: { id: 'logistics', name: '물류센터', floor: 1, slot: 1, base: 12000, energy: 3, desc: '소포 분류와 배송' },
  finance: { id: 'finance', name: '클라우드 금융', floor: 2, slot: 0, base: 10000, energy: 3, desc: '계좌와 투자 상담' },
  boutique: { id: 'boutique', name: '부티크 매니저', floor: 2, slot: 1, base: 12000, energy: 3, desc: '고급 상품 진열과 응대' },
  tech: { id: 'tech', name: '테크 랩', floor: 3, slot: 0, base: 10000, energy: 3, desc: '신제품을 개발하는 연구원' },
  design: { id: 'design', name: '디자인 스튜디오', floor: 3, slot: 1, base: 12000, energy: 4, desc: '도시의 간판을 디자인' },
  gallery: { id: 'gallery', name: '아트 갤러리', floor: 4, slot: 0, base: 10000, energy: 4, desc: '작품을 소개하는 큐레이터' },
  law: { id: 'law', name: '하늘 법무법인', floor: 4, slot: 1, base: 12000, energy: 4, desc: '구름 도시의 법률 자문' },
  council: { id: 'council', name: '하늘 의회', floor: 5, slot: 0, base: 10000, energy: 4, desc: '도시 정책을 의결하는 의원' },
  venture: { id: 'venture', name: '벤처 캐피탈', floor: 5, slot: 1, base: 12000, energy: 5, desc: '미래 유망 기업에 투자' }
};
const CLOUD_WORK_BUFF_MAX_USES = 10;
const CLOUD_CHARM_MAX_USES = 12;
const CLOUD_AVATAR_SPEC = {
  body: ['fairy', 'round', 'star', 'moon'],
  theme: ['sky', 'peach', 'mint', 'lilac', 'sunset', 'ocean', 'rose', 'midnight'],
  eyes: ['happy', 'sparkle', 'wink', 'sleepy', 'surprised', 'closed'],
  hair: ['none', 'tuft', 'bangs', 'twin', 'bun'],
  accessory: ['none', 'sunglasses', 'headphones', 'ribbon', 'crown', 'hat', 'flower', 'halo'],
  pedestal: ['none', 'puff', 'rainbow', 'starlight', 'ring'],
  aura: ['none', 'glow', 'sparkles', 'orbit']
};
const CLOUD_AVATAR_DEFAULTS = {
  v: 1, body: 'fairy', theme: 'sky', eyes: 'happy', hair: 'none', accessory: 'none', pedestal: 'puff', aura: 'none'
};
const MAX_FRIEND_ID_LENGTH = 80;
const MAX_FRIENDS_PER_ACCOUNT = 200;

// Reaction keys rendered as hand-drawn SVG icons on the client (no unicode emoji).
const REACTION_EMOJIS = ['heart', 'like', 'laugh', 'wow', 'sad', 'check'];
const MAX_REPLY_SUMMARY_LENGTH = 120;
const MAX_IMAGE_BYTES = 3 * 1024 * 1024; // 사진 첨부 최대 3MB
const MAX_FILE_BYTES = 2 * 1024 * 1024; // 일반 파일 첨부 최대 2MB
const MAX_ATTACHMENT_NAME_LENGTH = 120;
const MAX_BROWSE_CODES = 50;
const ATTACHMENT_ID_PATTERN = /^[a-f0-9-]{36}$/i;
const ATTACHMENT_JSON_LIMIT = '6mb'; // base64(3MB) + 여유분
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
// Sliding session: whenever under 29 days remain until expiry, the session is
// extended back to a full 30 days on the next authenticated request.
const SESSION_SLIDE_THRESHOLD_MS = 29 * 24 * 60 * 60 * 1000;
const SCRYPT_KEYLEN = 64;
const SCRYPT_OPTIONS = { N: 16384, r: 8, p: 1 };
const AUTH_WINDOW_MS = 60 * 1000;
const AUTH_MAX_ATTEMPTS = 40;

const startedAt = new Date();

// Persistent storage (Neon Postgres) when DATABASE_URL is set; otherwise the
// server keeps its original in-memory behaviour.
const DATABASE_URL = typeof process.env.DATABASE_URL === 'string' ? process.env.DATABASE_URL.trim() : '';

// Web Push (VAPID) — keys come from environment variables only and are never committed.
const VAPID_PUBLIC_KEY = typeof process.env.VAPID_PUBLIC_KEY === 'string' ? process.env.VAPID_PUBLIC_KEY.trim() : '';
const VAPID_PRIVATE_KEY = typeof process.env.VAPID_PRIVATE_KEY === 'string' ? process.env.VAPID_PRIVATE_KEY.trim() : '';
const VAPID_SUBJECT = typeof process.env.VAPID_SUBJECT === 'string' && process.env.VAPID_SUBJECT.trim()
  ? process.env.VAPID_SUBJECT.trim()
  : 'mailto:admin@sudabang.app';
const PUSH_TTL_SECONDS = 24 * 60 * 60;
const PUSH_ENDPOINT_MAX_LENGTH = 1024;
const PUSH_ROOM_LIMIT = 60;
const PUSH_KEYS_PATTERN = /^[A-Za-z0-9_\-+/=]{6,512}$/;
const GUEST_ID_PATTERN = /^[A-Za-z0-9_-]{8,64}$/;
const PUSH_TEST_WINDOW_MS = 60 * 1000;
const PUSH_TEST_MAX = 10;
const pushLog = new Map();

app.disable('x-powered-by');
const smallJsonParser = express.json({ limit: '16kb' });
const largeJsonParser = express.json({ limit: ATTACHMENT_JSON_LIMIT });
app.use((req, res, next) => {
  // Attachment uploads carry base64 file data and get their own larger parser.
  if (req.method === 'POST' && req.path === '/api/attachments') return next();
  return smallJsonParser(req, res, next);
});
app.use(express.static(path.join(__dirname, 'public'), {
  setHeaders(res, filePath) {
    if (filePath.endsWith('sw.js')) {
      // The service worker script must always be revalidated so updates roll out quickly.
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.setHeader('Service-Worker-Allowed', '/');
    } else if (filePath.endsWith('manifest.webmanifest')) {
      res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=3600');
    }
  }
}));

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
    seqCounter: 0, // room-local fallback counter when Postgres is not configured
    reads: new Map(), // userId -> lastReadSeq (memory mode)
    members: new Set(), // persistent (account) member ids: acct:<username>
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
const memoryAttachments = new Map(); // attachmentId -> { id, messageId, roomCode, kind, name, mime, size, data }
const memoryAccountRooms = new Map(); // username -> Set(roomCode) (memory mode only)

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

// 구름 공간 입체 아바타: only whitelisted builder parts are kept; missing or
// unknown parts fall back to the default cloud fairy. `null` means 'no avatar
// chosen yet' so the caller can decide whether to load the saved one.
function validateCloudAvatar(raw) {
  if (raw === undefined || raw === null || raw === '') return { value: null };
  if (typeof raw !== 'object' || Array.isArray(raw)) return { error: '구름 아바타 설정이 올바르지 않아요.' };
  const out = { ...CLOUD_AVATAR_DEFAULTS };
  for (const key of Object.keys(CLOUD_AVATAR_SPEC)) {
    const val = raw[key];
    if (val === undefined || val === null) continue;
    if (typeof val !== 'string' || !CLOUD_AVATAR_SPEC[key].includes(val)) {
      return { error: '구름 아바타 구성 요소가 올바르지 않아요.' };
    }
    out[key] = val;
  }
  return { value: out };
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
    expires_at TIMESTAMPTZ NOT NULL,
    remember BOOLEAN NOT NULL DEFAULT TRUE
  )`,
  `ALTER TABLE sessions ADD COLUMN IF NOT EXISTS remember BOOLEAN NOT NULL DEFAULT TRUE`,
  `CREATE INDEX IF NOT EXISTS sessions_username_idx ON sessions (username)`,
  `CREATE INDEX IF NOT EXISTS sessions_expires_idx ON sessions (expires_at)`,
  `ALTER TABLE messages ADD COLUMN IF NOT EXISTS reply_to JSONB`,
  `ALTER TABLE messages ADD COLUMN IF NOT EXISTS reactions JSONB NOT NULL DEFAULT '{}'::jsonb`,
  `ALTER TABLE messages ADD COLUMN IF NOT EXISTS edited_at TIMESTAMPTZ`,
  `CREATE TABLE IF NOT EXISTS attachments (
    id TEXT PRIMARY KEY,
    message_id TEXT NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
    room_code TEXT NOT NULL,
    kind TEXT NOT NULL DEFAULT 'file',
    file_name TEXT NOT NULL DEFAULT '',
    mime TEXT NOT NULL DEFAULT 'application/octet-stream',
    size INTEGER NOT NULL DEFAULT 0,
    data BYTEA NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE INDEX IF NOT EXISTS attachments_message_idx ON attachments (message_id)`,
  `CREATE TABLE IF NOT EXISTS account_rooms (
    username TEXT NOT NULL REFERENCES accounts(username) ON DELETE CASCADE,
    room_code TEXT NOT NULL REFERENCES rooms(code) ON DELETE CASCADE,
    joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (username, room_code)
  )`,
  `CREATE INDEX IF NOT EXISTS account_rooms_room_idx ON account_rooms (room_code)`,
  `CREATE TABLE IF NOT EXISTS room_reads (
    room_code TEXT NOT NULL REFERENCES rooms(code) ON DELETE CASCADE,
    user_id TEXT NOT NULL,
    last_read_seq BIGINT NOT NULL DEFAULT 0,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (room_code, user_id)
  )`,
  `CREATE TABLE IF NOT EXISTS cloud_avatars (
    username TEXT PRIMARY KEY REFERENCES accounts(username) ON DELETE CASCADE,
    avatar JSONB NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS cloud_citizens (
    account_id TEXT PRIMARY KEY,
    coins INTEGER NOT NULL DEFAULT 0,
    total_earned INTEGER NOT NULL DEFAULT 0,
    tier INTEGER NOT NULL DEFAULT 1,
    current_floor INTEGER NOT NULL DEFAULT 1,
    energy INTEGER NOT NULL DEFAULT 100,
    energy_regen_at TIMESTAMPTZ,
    owned_items_json JSONB NOT NULL DEFAULT '[]'::jsonb,
    equipped_json JSONB NOT NULL DEFAULT '{}'::jsonb,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  // v4.3.0: 기존 운영 DB에도 무손실(additive)로 자연 기운 회복 기준 시각 컬럼을 추가합니다.
  `ALTER TABLE cloud_citizens ADD COLUMN IF NOT EXISTS energy_regen_at TIMESTAMPTZ`,
  // v4.4.0: 코인 보유 수량(무손실 컬럼) · 6층 귀족 금고/경찰 · 코인 시세
  `ALTER TABLE cloud_citizens ADD COLUMN IF NOT EXISTS coin_holdings_json JSONB NOT NULL DEFAULT '{}'::jsonb`,
  // v5.0.0: 지상 사막 서바이벌 전용 상태(크레딧·처치 수·천국 해금·총 레벨) — 무손실 컬럼
  `ALTER TABLE cloud_citizens ADD COLUMN IF NOT EXISTS ground_json JSONB NOT NULL DEFAULT '{}'::jsonb`,
  // v5.0.0: 코인 시세 히스토리(차트용) — 무손실 테이블
  `CREATE TABLE IF NOT EXISTS cloud_market_history (
    id BIGSERIAL PRIMARY KEY,
    symbol TEXT NOT NULL,
    price BIGINT NOT NULL,
    reason TEXT NOT NULL DEFAULT '',
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE INDEX IF NOT EXISTS cloud_market_history_symbol_idx ON cloud_market_history (symbol, id DESC)`,
  `CREATE TABLE IF NOT EXISTS cloud_vaults (
    owner_id TEXT PRIMARY KEY,
    slot INTEGER NOT NULL DEFAULT 0,
    police_json JSONB NOT NULL DEFAULT '[]'::jsonb,
    last_robbed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS cloud_markets (
    symbol TEXT PRIMARY KEY,
    price BIGINT NOT NULL,
    prev_price BIGINT NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  // v4.4.0: 집(하우스) 초대 — 주인(owner_id)이 초대한 손님(guest_id)만 그 집 안에 들어갈 수 있습니다.
  `CREATE TABLE IF NOT EXISTS cloud_house_invites (
    owner_id TEXT NOT NULL,
    guest_id TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (owner_id, guest_id)
  )`,
  `CREATE TABLE IF NOT EXISTS friends (
    username TEXT NOT NULL REFERENCES accounts(username) ON DELETE CASCADE,
    friend_id TEXT NOT NULL,
    nickname TEXT NOT NULL DEFAULT '',
    cloud_avatar JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (username, friend_id)
  )`,
  `CREATE INDEX IF NOT EXISTS friends_username_idx ON friends (username)`,
  `CREATE TABLE IF NOT EXISTS push_subscriptions (
    endpoint TEXT PRIMARY KEY,
    p256dh TEXT NOT NULL,
    auth TEXT NOT NULL,
    account_id TEXT,
    guest_id TEXT,
    rooms_json JSONB NOT NULL DEFAULT '[]'::jsonb,
    muted BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE INDEX IF NOT EXISTS push_subscriptions_account_idx ON push_subscriptions (account_id)`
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

function messageRowToMessage(row, attachment = null) {
  const reactions = row.reactions && typeof row.reactions === 'object' && !Array.isArray(row.reactions)
    ? row.reactions
    : {};
  return {
    id: row.id,
    seq: Number(row.seq) || 0,
    senderId: row.sender_id || null,
    nickname: row.sender,
    avatar: row.avatar || null,
    text: row.text,
    createdAt: new Date(row.created_at).toISOString(),
    reply_to: row.reply_to || null,
    reactions,
    editedAt: row.edited_at ? new Date(row.edited_at).toISOString() : null,
    attachment: attachment || null
  };
}

function attachmentMetaFromRow(row) {
  return {
    id: row.id,
    kind: row.kind === 'image' ? 'image' : 'file',
    name: row.file_name || row.name || 'file',
    mime: row.mime || 'application/octet-stream',
    size: Number(row.size) || 0
  };
}

async function attachmentMetaMap(messageIds) {
  const map = new Map();
  if (!db.pool || !messageIds.length) return map;
  const res = await dbQuery(
    'SELECT id, message_id, kind, file_name, mime, size FROM attachments WHERE message_id = ANY($1::text[])',
    [messageIds]
  );
  for (const row of res.rows) {
    if (!map.has(row.message_id)) map.set(row.message_id, attachmentMetaFromRow(row));
  }
  return map;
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
  const result = await dbQuery(
    `INSERT INTO messages (id, room_code, sender_id, sender, avatar, text, type, reply_to, reactions, edited_at, created_at)
     VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7, $8::jsonb, $9::jsonb, $10, $11)
     ON CONFLICT (id) DO NOTHING
     RETURNING seq`,
    [
      message.id, roomKey, message.senderId || null, message.nickname || message.sender || '시스템',
      message.avatar ? JSON.stringify(message.avatar) : null, message.text || '', type,
      message.reply_to ? JSON.stringify(message.reply_to) : null,
      JSON.stringify(message.reactions || {}),
      message.editedAt || null,
      message.createdAt
    ]
  );
  return result.rows[0] ? Number(result.rows[0].seq) : null;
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
  if (!db.pool) return null;
  try {
    return await insertMessageRow(roomKey, message, type);
  } catch (err) {
    reportDbError('saveMessage', err);
    return null;
  }
}

function saveMessageInBackground(roomKey, message, type = 'system') {
  saveMessage(roomKey, message, type).catch(() => {});
}

async function deleteRoomRow(roomKey) {
  if (db.pool) {
    try {
      await dbQuery('DELETE FROM rooms WHERE code = $1 AND is_free = FALSE', [roomKey]);
    } catch (err) {
      reportDbError('deleteRoom', err);
    }
  }
  for (const set of memoryAccountRooms.values()) set.delete(roomKey);
  await removeRoomFromPushSubscriptions(roomKey);
}

// ---------------------------------------------------------------------------
// Web Push (v3.6): VAPID subscriptions, delivery, expired-subscription cleanup
// ---------------------------------------------------------------------------
const pushState = { webpush: null, ready: false, lastError: null };
const memoryPushSubscriptions = new Map(); // endpoint -> record (memory mode only)

function normalizeGuestId(raw) {
  const value = typeof raw === 'string' ? raw.trim() : '';
  return GUEST_ID_PATTERN.test(value) ? value : null;
}

function isValidPushEndpoint(raw) {
  if (typeof raw !== 'string' || raw.length < 16 || raw.length > PUSH_ENDPOINT_MAX_LENGTH) return false;
  try {
    const u = new URL(raw);
    return u.protocol === 'https:';
  } catch (_) {
    return false;
  }
}

function normalizePushRooms(raw) {
  const out = new Set();
  const list = Array.isArray(raw) ? raw : [];
  for (const item of list.slice(0, PUSH_ROOM_LIMIT)) {
    if (typeof item !== 'string') continue;
    const value = item.trim();
    if (!value) continue;
    if (value.toLowerCase() === FREE_ROOM_KEY) { out.add(FREE_ROOM_KEY); continue; }
    const code = value.toUpperCase();
    if (!CODE_PATTERN.test(code)) continue;
    out.add(code);
  }
  out.add(FREE_ROOM_KEY);
  return Array.from(out).slice(0, PUSH_ROOM_LIMIT);
}

function pushRecordFromRow(row) {
  let rooms = [];
  try {
    rooms = Array.isArray(row.rooms_json) ? row.rooms_json : JSON.parse(row.rooms_json || '[]');
  } catch (_) { rooms = []; }
  return {
    endpoint: row.endpoint,
    p256dh: row.p256dh,
    auth: row.auth,
    accountId: row.account_id || null,
    guestId: row.guest_id || null,
    rooms: normalizePushRooms(rooms),
    muted: Boolean(row.muted),
    updatedAt: row.updated_at ? new Date(row.updated_at).toISOString() : null
  };
}

function pushConfigured() {
  return Boolean(pushState.ready && pushState.webpush && VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY);
}

async function initWebPush() {
  if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY) {
    pushState.ready = false;
    console.log('[push] VAPID keys are not set; web push delivery is disabled');
    return;
  }
  try {
    const mod = await import('web-push');
    mod.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
    pushState.webpush = mod;
    pushState.ready = true;
    pushState.lastError = null;
    console.log('[push] web push ready (VAPID configured)');
  } catch (err) {
    pushState.webpush = null;
    pushState.ready = false;
    pushState.lastError = redactError(err);
    console.error('[push] init failed:', pushState.lastError);
  }
}

async function listPushSubscriptions() {
  if (db.pool) {
    const res = await dbQuery('SELECT * FROM push_subscriptions');
    return res.rows.map(pushRecordFromRow);
  }
  return Array.from(memoryPushSubscriptions.values(), (rec) => ({ ...rec, rooms: rec.rooms.slice() }));
}

async function getPushSubscription(endpoint) {
  if (db.pool) {
    const res = await dbQuery('SELECT * FROM push_subscriptions WHERE endpoint = $1', [endpoint]);
    return res.rows[0] ? pushRecordFromRow(res.rows[0]) : null;
  }
  const rec = memoryPushSubscriptions.get(endpoint);
  return rec ? { ...rec, rooms: rec.rooms.slice() } : null;
}

async function upsertPushSubscription(record) {
  if (db.pool) {
    await dbQuery(
      `INSERT INTO push_subscriptions (endpoint, p256dh, auth, account_id, guest_id, rooms_json, muted, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7, NOW())
       ON CONFLICT (endpoint) DO UPDATE SET
         p256dh = EXCLUDED.p256dh,
         auth = EXCLUDED.auth,
         account_id = EXCLUDED.account_id,
         guest_id = EXCLUDED.guest_id,
         rooms_json = EXCLUDED.rooms_json,
         muted = EXCLUDED.muted,
         updated_at = NOW()`,
      [record.endpoint, record.p256dh, record.auth, record.accountId || null, record.guestId || null,
        JSON.stringify(record.rooms || []), Boolean(record.muted)]
    );
    return;
  }
  memoryPushSubscriptions.set(record.endpoint, {
    ...record,
    rooms: (record.rooms || []).slice(),
    updatedAt: new Date().toISOString()
  });
}

async function deletePushSubscription(endpoint) {
  if (db.pool) {
    const res = await dbQuery('DELETE FROM push_subscriptions WHERE endpoint = $1', [endpoint]);
    return (res.rowCount || 0) > 0;
  }
  return memoryPushSubscriptions.delete(endpoint);
}

// v3.8.1: remove every push subscription bound to an account (used on logout).
async function deletePushSubscriptionsForAccount(accountId) {
  if (!accountId) return 0;
  if (db.pool) {
    const res = await dbQuery('DELETE FROM push_subscriptions WHERE account_id = $1', [accountId]);
    return res.rowCount || 0;
  }
  let removed = 0;
  for (const [endpoint, rec] of memoryPushSubscriptions) {
    if (rec.accountId === accountId) {
      memoryPushSubscriptions.delete(endpoint);
      removed += 1;
    }
  }
  return removed;
}

async function removeRoomFromPushSubscriptions(roomKey) {
  if (!roomKey || roomKey === FREE_ROOM_KEY) return;
  try {
    if (db.pool) {
      const rows = (await dbQuery('SELECT endpoint, rooms_json FROM push_subscriptions')).rows;
      for (const row of rows) {
        const rec = pushRecordFromRow(row);
        if (!rec.rooms.includes(roomKey)) continue;
        const next = rec.rooms.filter((c) => c !== roomKey);
        await dbQuery('UPDATE push_subscriptions SET rooms_json = $1::jsonb, updated_at = NOW() WHERE endpoint = $2',
          [JSON.stringify(next), rec.endpoint]);
      }
    } else {
      for (const [endpoint, rec] of memoryPushSubscriptions) {
        if (!rec.rooms.includes(roomKey)) continue;
        memoryPushSubscriptions.set(endpoint, { ...rec, rooms: rec.rooms.filter((c) => c !== roomKey) });
      }
    }
  } catch (err) {
    reportDbError('push room cleanup', err);
  }
}

function buildPushPayload(room, message) {
  const roomId = room.isFree ? FREE_ROOM_KEY : room.code;
  const preview = notifyPreviewForMessage(message) || '새 메시지가 도착했어요.';
  const sender = message.nickname || '익명';
  return {
    title: `${room.name} · ${sender}`,
    body: preview,
    roomId,
    roomName: room.name,
    sender,
    senderId: message.senderId || null,
    seq: Number(message.seq) || 0,
    createdAt: message.createdAt || new Date().toISOString(),
    url: `/?room=${encodeURIComponent(roomId)}`,
    icon: '/icons/icon-192.png',
    badge: '/icons/badge-72.png',
    tag: `sudabang-${roomId}`,
    vibrate: [90, 50, 90]
  };
}

async function sendPushToRecord(record, payload, extraOptions = {}) {
  if (!pushConfigured()) return { ok: false, skipped: true, reason: 'push_disabled' };
  const subscription = { endpoint: record.endpoint, keys: { p256dh: record.p256dh, auth: record.auth } };
  try {
    const res = await pushState.webpush.sendNotification(
      subscription,
      JSON.stringify(payload),
      Object.assign({ TTL: PUSH_TTL_SECONDS, urgency: 'high' }, extraOptions)
    );
    return { ok: true, statusCode: res && res.statusCode ? res.statusCode : 201 };
  } catch (err) {
    const statusCode = err && (err.statusCode || err.status) ? Number(err.statusCode || err.status) : 0;
    if (statusCode === 404 || statusCode === 410) {
      try { await deletePushSubscription(record.endpoint); } catch (_) { /* ignore */ }
      console.log(`[push] removed expired subscription (${statusCode})`);
      return { ok: false, expired: true, statusCode };
    }
    console.error('[push] send failed:', statusCode ? `HTTP ${statusCode}` : redactError(err));
    return { ok: false, statusCode, error: redactError(err) };
  }
}

// Send to subscribers who watch this room but do not have it open right now.
// v3.8.1: only logged-in account subscriptions receive message pushes. A socket
// that reported `{ type: 'presence', active: false }` (screen off / app in the
// background) no longer counts as viewing the room, so the push goes out at once.
function dispatchPushForMessage(room, message, sender) {
  if (!pushConfigured() || !room || !message) return Promise.resolve({ sent: 0, skipped: true });
  const roomKey = room.isFree ? FREE_ROOM_KEY : room.code;
  const senderId = message.senderId || null;
  const viewingAccountIds = new Set();
  for (const c of room.clients) {
    if (c.active === false) continue; // hidden/background socket -> push instead of WS only
    if (!c.ws || c.ws.readyState !== 1) continue; // socket is not open
    if (c.account && c.account.username) viewingAccountIds.add(`acct:${c.account.username}`);
    else if (typeof c.id === 'string' && c.id.startsWith('acct:')) viewingAccountIds.add(c.id);
  }
  const payload = buildPushPayload(room, message);
  return (async () => {
    let subs = [];
    try {
      subs = await listPushSubscriptions();
    } catch (err) {
      reportDbError('push list', err);
      return { sent: 0, failed: 1 };
    }
    let sent = 0;
    let expired = 0;
    let failed = 0;
    for (const rec of subs) {
      if (!rec.accountId || !String(rec.accountId).startsWith('acct:')) continue; // v3.8.1: login-only push
      if (rec.muted || !rec.rooms.includes(roomKey)) continue;
      if (senderId && rec.accountId === senderId) continue; // sender's own device
      if (viewingAccountIds.has(rec.accountId)) continue; // actively viewing the room
      const result = await sendPushToRecord(rec, payload);
      if (result.ok) sent += 1;
      else if (result.expired) expired += 1;
      else failed += 1;
    }
    return { sent, expired, failed };
  })().catch((err) => {
    console.error('[push] dispatch failed:', redactError(err));
    return { sent: 0, failed: 1 };
  });
}

function pushTestAllowed(req) {
  const ip = clientIp(req);
  const now = Date.now();
  const recent = (pushLog.get(ip) || []).filter((t) => now - t < PUSH_TEST_WINDOW_MS);
  if (recent.length >= PUSH_TEST_MAX) {
    pushLog.set(ip, recent);
    return false;
  }
  recent.push(now);
  pushLog.set(ip, recent);
  return true;
}

async function accountFromSessionRequest(req) {
  for (const candidate of sessionTokensFromRequest(req)) {
    try {
      const account = await findAccountBySessionToken(candidate.token);
      if (account) return account;
    } catch (err) {
      reportDbError('session lookup', err);
      return null;
    }
  }
  return null;
}

// ---------------------------------------------------------------------------
// Attachments, per-account joined rooms and read receipts
// ---------------------------------------------------------------------------
async function saveAttachmentRow(record) {
  await dbQuery(
    `INSERT INTO attachments (id, message_id, room_code, kind, file_name, mime, size, data)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [record.id, record.messageId, record.roomCode, record.kind, record.name, record.mime, record.size, record.data]
  );
}

async function getAttachmentRecord(id) {
  if (db.pool) {
    const res = await dbQuery(
      'SELECT id, message_id, room_code, kind, file_name, mime, size, data FROM attachments WHERE id = $1',
      [id]
    );
    return res.rows[0] || null;
  }
  const rec = memoryAttachments.get(id);
  return rec ? { ...rec, file_name: rec.name } : null;
}

async function addAccountRoom(username, roomCode) {
  if (!username || !roomCode) return;
  if (db.pool) {
    try {
      await dbQuery(
        'INSERT INTO account_rooms (username, room_code) VALUES ($1, $2) ON CONFLICT (username, room_code) DO NOTHING',
        [username, roomCode]
      );
    } catch (err) {
      reportDbError('addAccountRoom', err);
    }
    return;
  }
  if (!memoryAccountRooms.has(username)) memoryAccountRooms.set(username, new Set());
  memoryAccountRooms.get(username).add(roomCode);
}

async function removeAccountRoom(username, roomCode) {
  if (!username || !roomCode) return;
  if (db.pool) {
    try {
      await dbQuery('DELETE FROM account_rooms WHERE username = $1 AND room_code = $2', [username, roomCode]);
    } catch (err) {
      reportDbError('removeAccountRoom', err);
    }
    return;
  }
  const set = memoryAccountRooms.get(username);
  if (set) set.delete(roomCode);
}

async function listAccountRoomCodes(username) {
  if (!username) return [];
  if (db.pool) {
    const res = await dbQuery(
      'SELECT room_code FROM account_rooms WHERE username = $1 ORDER BY joined_at DESC',
      [username]
    );
    return res.rows.map((r) => r.room_code);
  }
  return Array.from(memoryAccountRooms.get(username) || []).reverse();
}

// ---------------------------------------------------------------------------
// Cloud Space (구름 공간): avatars, friends and live floating presence
// ---------------------------------------------------------------------------
const memoryCloudAvatars = new Map(); // username -> cloud avatar config (memory mode)
const memoryFriends = new Map(); // username -> Map(friendId -> friend record) (memory mode)
const cloudClients = new Set(); // live sockets currently floating in the cloud space
const cloudBubbles = []; // recent bubbles (talk / think) for the mini log + late joiners

function cloudParticipantOf(client) {
  return {
    id: client.id,
    nickname: client.nickname,
    cloudAvatar: client.cloudAvatar || null,
    x: Number(client.cloudX) || 0,
    y: Number(client.cloudY) || 0,
    floor: client.cloudFloor || 1,
    tier: client.cloudTier || 1,
    sitting: client.cloudSitting || null,
    vehicle: client.cloudVehicle || null,
    accessories: Array.isArray(client.cloudAccessories) ? client.cloudAccessories : [],
    work: client.cloudWork || null,
    weapon: client.cloudWeapon || null,
    skin: client.cloudSkin || null,
    yaw: Number.isFinite(Number(client.cloudYaw)) ? Number(client.cloudYaw) : null,
    role: cloudRoleFor(client.cloudTier || 1, client.cloudFloor || 1),
    hp: cloudHpOf(client),
    ko: cloudIsKnockedOut(client),
    koMs: cloudKoRemainingMs(client),
    weaponLevel: (client.cloudWeapon && client.cloudWeaponLevels && client.cloudWeaponLevels[client.cloudWeapon]) || 1,
    vehicleHp: client.cloudVehicleHp ? { ...client.cloudVehicleHp } : null,
    vehicleDown: Boolean(client.cloudVehicleDown),
    inGround: Boolean(client.cloudInGround),
    joinedAt: client.cloudJoinedAt || null
  };
}

// v4.2.0: 결투장 전투 상태 도우미 — HP(100) · KO(3초)는 같은 층 세션에만 존재합니다.
function cloudHpOf(client) {
  return client && client.cloudHp != null ? Math.max(0, Math.min(CLOUD_FIGHT_HP_MAX, Number(client.cloudHp) || 0)) : CLOUD_FIGHT_HP_MAX;
}
function cloudIsKnockedOut(client) {
  return Boolean(client && client.cloudKoUntil && client.cloudKoUntil > Date.now());
}
function cloudKoRemainingMs(client) {
  return client && client.cloudKoUntil ? Math.max(0, client.cloudKoUntil - Date.now()) : 0;
}
function cloudInArena(x, y) {
  const px = Number(x);
  const py = Number(y);
  if (!Number.isFinite(px) || !Number.isFinite(py)) return false;
  return Math.abs(px - CLOUD_ARENA.x) <= CLOUD_ARENA.halfW && Math.abs(py - CLOUD_ARENA.y) <= CLOUD_ARENA.halfD;
}
function cloudFightPublic() {
  const weapons = Object.values(CLOUD_ITEMS).filter((i) => i.kind === 'weapon').map((w) => ({
    id: w.id, name: w.name, price: w.price, weapon: w.weapon, damage: w.damage, range: w.range,
    cooldownMs: w.cooldownMs, aoeRadius: w.aoeRadius || 0, rideSpeed: w.rideSpeed || 0,
    durability: cloudVehicleMaxHp(w.id), minFloor: w.minFloor || CLOUD_WEAPON_MIN_FLOOR
  }));
  return {
    arena: { ...CLOUD_ARENA },
    hpMax: CLOUD_FIGHT_HP_MAX, damage: CLOUD_FIGHT_DAMAGE, range: CLOUD_FIGHT_RANGE,
    cooldownMs: CLOUD_FIGHT_COOLDOWN_MS, koMs: CLOUD_FIGHT_KO_MS, knockback: CLOUD_FIGHT_KNOCKBACK,
    freeFromFloor: CLOUD_FIGHT_FREE_FLOOR, weaponMinFloor: CLOUD_WEAPON_MIN_FLOOR, aoeRadius: CLOUD_FIGHT_AOE_RADIUS,
    enhance: {
      maxLevel: CLOUD_ENHANCE.maxLevel, minLevel: CLOUD_ENHANCE.minLevel, damagePerLevel: CLOUD_ENHANCE.damagePerLevel,
      costBaseRate: CLOUD_ENHANCE.costBaseRate, costExponent: CLOUD_ENHANCE.costExponent, minCost: CLOUD_ENHANCE.minCost,
      baseChance: CLOUD_ENHANCE.baseChance, chanceDropPerLevel: CLOUD_ENHANCE.chanceDropPerLevel, minChance: CLOUD_ENHANCE.minChance
    },
    pvpLootPercent: CLOUD_PVP_LOOT_PERCENT,
    vehicleDurability: { ...CLOUD_VEHICLE_DURABILITY },
    vehicleRespawnCooldownMs: CLOUD_VEHICLE_RESPAWN_COOLDOWN_MS,
    weaponHitRadius: 46,
    weapons
  };
}
// 결투장을 벗어나거나(밖으로 이동·층 이동·입장) KO 가 풀리면 체력을 100으로 되돌립니다.
function reviveCloudClient(client, { reason = 'refresh' } = {}) {
  if (!client || !client.cloudJoined) return;
  if (client.cloudKoimer) { clearTimeout(client.cloudKoimer); client.cloudKoimer = null; }
  const wasKo = Boolean(client.cloudKoUntil && client.cloudKoUntil > 0);
  const prevHp = cloudHpOf(client);
  client.cloudKoUntil = 0;
  client.cloudHp = CLOUD_FIGHT_HP_MAX;
  if (wasKo || prevHp !== CLOUD_FIGHT_HP_MAX || reason === 'respawn') {
    cloudBroadcastFloor(client.cloudFloor || 1, { type: 'cloud-hp', id: client.id, hp: CLOUD_FIGHT_HP_MAX, ko: false, revived: true, reason }, {});
  }
}
function cloudRefreshArenaPresence(client) {
  if (!client || !client.cloudJoined) return;
  const floor = client.cloudFloor || 1;
  const inside = cloudInArena(client.cloudX, client.cloudY);
  client.cloudInArena = inside;
  // v4.3.0: 1층은 결투장 밖으로 나가면 체력·KO 초기화. 2층 이상은 어디서나 전투 가능하므로 유지합니다.
  if (floor < CLOUD_FIGHT_FREE_FLOOR && !inside && (cloudHpOf(client) !== CLOUD_FIGHT_HP_MAX || client.cloudKoUntil)) reviveCloudClient(client, { reason: 'left_arena' });
}

function cloudParticipantsList(floor = null) {
  const all = Array.from(cloudClients).filter((c) => !c.cloudHouse).map(cloudParticipantOf);
  if (floor == null) return all;
  return all.filter((p) => p.floor === floor);
}

function cloudFloorCount(floor) {
  let n = 0;
  for (const c of cloudClients) if (!c.cloudHouse && (c.cloudFloor || 1) === floor) n += 1;
  return n;
}

function cloudClientIds() {
  return new Set(Array.from(cloudClients, (c) => c.id));
}

function pruneCloudBubbles() {
  const cutoff = Date.now() - CLOUD_BUBBLE_TTL_MS;
  while (cloudBubbles.length && (cloudBubbles.length > MAX_CLOUD_BUBBLE_LOG || Date.parse(cloudBubbles[0].createdAt) < cutoff)) {
    cloudBubbles.shift();
  }
}

function cloudBroadcast(payload, { except = null, floor = null } = {}) {
  const data = JSON.stringify(payload);
  for (const client of cloudClients) {
    if (client === except) continue;
    if (client.cloudHouse) continue; // v4.4.0: 집 안에 있는 사람은 도시 채널을 받지 않습니다 (프라이빗)
    if (floor != null && (client.cloudFloor || 1) !== floor) continue;
    if (client.ws.readyState === client.ws.OPEN) {
      try { client.ws.send(data); } catch (_) { /* ignore broken socket */ }
    }
  }
}

function cloudBroadcastFloor(floor, payload, opts = {}) {
  cloudBroadcast(payload, { ...opts, floor });
}

// Deliver a payload to every open socket belonging to a user id (acct:<name> or
// a guest's per-socket id). Used for realtime cloud chat-room invites.
function sendToUserId(userId, payload, { except = null } = {}) {
  if (!userId) return false;
  let delivered = false;
  for (const client of liveClients) {
    if (client === except) continue;
    if (client.id !== userId) continue;
    if (client.ws.readyState !== client.ws.OPEN) continue;
    safeSend(client.ws, payload);
    delivered = true;
  }
  return delivered;
}

async function loadCloudAvatarFor(username) {
  if (!username) return null;
  if (db.pool) {
    try {
      const res = await dbQuery('SELECT avatar FROM cloud_avatars WHERE username = $1', [username]);
      if (!res.rows[0]) return null;
      const checked = validateCloudAvatar(res.rows[0].avatar);
      return checked.value || null;
    } catch (err) {
      reportDbError('loadCloudAvatar', err);
      return null;
    }
  }
  return memoryCloudAvatars.get(username) || null;
}

async function saveCloudAvatarFor(username, avatar) {
  if (!username || !avatar) return;
  if (db.pool) {
    try {
      await dbQuery(
        `INSERT INTO cloud_avatars (username, avatar, updated_at) VALUES ($1, $2::jsonb, NOW())
         ON CONFLICT (username) DO UPDATE SET avatar = EXCLUDED.avatar, updated_at = NOW()`,
        [username, JSON.stringify(avatar)]
      );
    } catch (err) {
      reportDbError('saveCloudAvatar', err);
    }
    return;
  }
  memoryCloudAvatars.set(username, avatar);
}

// ---------------------------------------------------------------------------
// Cloud City economy (v4.0) — citizens, jobs with luck, shop, tiers & floors
// ---------------------------------------------------------------------------
const memoryCitizens = new Map(); // username -> citizen (memory mode)

const cloudRestCooldowns = new Map(); // username -> last rest timestamp

function citizenAccountId(username) {
  return `acct:${username}`;
}

function defaultEquipped() {
  return { accessories: [], vehicle: null, home: null, weapon: null, skin: null, weaponLevels: {}, buffs: { workMult: 1, workUses: 0, charm: 0, charmUses: 0 } };
}

// v5.0.0: 지상 사막 서바이벌 전용 상태 — 기존 보유 자본·아이템과 완전히 분리
function defaultGround() {
  return { credits: 0, kills: 0, spiderKills: 0, weaponLevel: 1, heavenUnlocked: false };
}
function normalizeGround(raw) {
  const out = defaultGround();
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    out.credits = Math.max(0, Math.floor(Number(raw.credits) || 0));
    out.kills = Math.max(0, Math.floor(Number(raw.kills) || 0));
    out.spiderKills = Math.max(0, Math.floor(Number(raw.spiderKills) || 0));
    out.weaponLevel = Math.max(1, Math.min(CLOUD_GROUND.maxWeaponLevel, Math.floor(Number(raw.weaponLevel) || 1)));
    out.heavenUnlocked = Boolean(raw.heavenUnlocked) || out.kills >= CLOUD_GROUND.heavenKillsRequired;
  }
  return out;
}

function defaultCitizen() {
  return { coins: 0, totalEarned: 0, tier: 1, currentFloor: 1, energy: CLOUD_ENERGY_MAX, energyRegenAt: Date.now(), owned: [], equipped: defaultEquipped(), holdings: {}, ground: defaultGround() };
}

// v4.4.0: 코인 보유 수량 { CLD: 3, SKY: 1 } — 양의 정수만 유지
function normalizeHoldings(raw) {
  const out = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const m of CLOUD_COIN_MARKETS) {
    const qty = Math.max(0, Math.min(100000000, Math.floor(Number(raw[m.symbol]) || 0)));
    if (qty > 0) out[m.symbol] = qty;
  }
  return out;
}

function normalizeEquipped(raw) {
  const out = defaultEquipped();
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    if (Array.isArray(raw.accessories)) {
      out.accessories = raw.accessories.filter((id) => typeof id === 'string' && CLOUD_ITEMS[id] && CLOUD_ITEMS[id].kind === 'accessory').slice(0, 4);
    }
    if (typeof raw.vehicle === 'string' && CLOUD_ITEMS[raw.vehicle] && CLOUD_ITEMS[raw.vehicle].kind === 'vehicle') out.vehicle = raw.vehicle;
    if (typeof raw.home === 'string' && CLOUD_ITEMS[raw.home] && CLOUD_ITEMS[raw.home].kind === 'home') out.home = raw.home;
    if (typeof raw.weapon === 'string' && CLOUD_ITEMS[raw.weapon] && CLOUD_ITEMS[raw.weapon].kind === 'weapon') out.weapon = raw.weapon;
    if (typeof raw.skin === 'string' && CLOUD_ITEMS[raw.skin] && CLOUD_ITEMS[raw.skin].kind === 'skin') out.skin = raw.skin;
    // v5.0.0: 무기별 무제한 강화 레벨 { weaponId: level } (최소 1, 최대 9999)
    if (raw.weaponLevels && typeof raw.weaponLevels === 'object' && !Array.isArray(raw.weaponLevels)) {
      for (const [id, lv] of Object.entries(raw.weaponLevels)) {
        if (!CLOUD_ITEMS[id] || CLOUD_ITEMS[id].kind !== 'weapon') continue;
        const n = Math.floor(Number(lv) || 1);
        if (n >= 1) out.weaponLevels[id] = Math.max(CLOUD_ENHANCE.minLevel, Math.min(CLOUD_ENHANCE.maxLevel, n));
      }
    }
    const b = raw.buffs && typeof raw.buffs === 'object' ? raw.buffs : {};
    out.buffs = {
      workMult: Math.max(1, Math.min(2, Number(b.workMult) || 1)),
      workUses: Math.max(0, Math.min(CLOUD_WORK_BUFF_MAX_USES, Math.floor(Number(b.workUses) || 0))),
      charm: Math.max(0, Math.min(1, Number(b.charm) || 0)),
      charmUses: Math.max(0, Math.min(CLOUD_CHARM_MAX_USES, Math.floor(Number(b.charmUses) || 0)))
    };
  }
  return out;
}

function normalizeOwned(raw) {
  const list = [];
  if (!Array.isArray(raw)) return list;
  for (const entry of raw) {
    if (!entry) continue;
    const id = typeof entry === 'string' ? entry : entry.id;
    if (typeof id !== 'string' || !CLOUD_ITEMS[id]) continue;
    const item = CLOUD_ITEMS[id];
    if (item.kind === 'accessory' || item.kind === 'vehicle' || item.kind === 'home' || item.kind === 'weapon' || item.kind === 'skin') {
      if (!list.some((e) => e.id === id)) list.push({ id, qty: 1 });
    } else {
      const qty = Math.max(1, Math.min(9999, Math.floor(Number(entry.qty) || 1)));
      const existing = list.find((e) => e.id === id);
      if (existing) existing.qty = Math.min(9999, existing.qty + qty);
      else list.push({ id, qty });
    }
  }
  return list;
}

function clampCitizen(c) {
  c.coins = Math.max(0, Math.floor(Number(c.coins) || 0));
  c.totalEarned = Math.max(0, Math.floor(Number(c.totalEarned) || 0));
  c.tier = Math.max(1, Math.min(CLOUD_MAX_TIER, Math.floor(Number(c.tier) || 1)));
  const wantFloor = Math.max(1, Math.min(CLOUD_CITY_FLOORS, Math.floor(Number(c.currentFloor) || 1)));
  // v4.4.0: 6층은 2층 이상이면 입장 가능, 그 외 층은 1 <= floor <= tier
  c.currentFloor = cloudCanEnterFloor(c.tier, wantFloor) ? wantFloor : Math.min(c.tier, CLOUD_MAX_TIER);
  c.energy = Math.max(0, Math.min(CLOUD_ENERGY_MAX, Math.floor(Number(c.energy) || 0)));
  const regenAt = Number(c.energyRegenAt);
  c.energyRegenAt = Number.isFinite(regenAt) && regenAt > 0 ? Math.floor(regenAt) : Date.now();
  c.equipped = normalizeEquipped(c.equipped);
  c.owned = normalizeOwned(c.owned);
  c.holdings = normalizeHoldings(c.holdings);
  c.ground = normalizeGround(c.ground);
  return c;
}

function citizenFromRow(row) {
  return clampCitizen({
    coins: Number(row.coins) || 0,
    totalEarned: Number(row.total_earned) || 0,
    tier: Number(row.tier) || 1,
    currentFloor: Number(row.current_floor) || 1,
    energy: Number(row.energy) || 0,
    energyRegenAt: row.energy_regen_at ? new Date(row.energy_regen_at).getTime() : Date.now(),
    owned: normalizeOwned(row.owned_items_json),
    equipped: normalizeEquipped(row.equipped_json),
    holdings: normalizeHoldings(row.coin_holdings_json),
    ground: normalizeGround(row.ground_json)
  });
}

function cloneCitizen(c) {
  return JSON.parse(JSON.stringify(c));
}

// v4.3.0: 근무 중이면 자연 회복이 멈추고, 근무가 끝난 시각(endsAt)부터 다시 천천히 회복합니다.
// v4.4.0: 종료·만료된 근무 세션(endsAt 이 과거이거나 비정상적으로 먼 미래/NaN)이 회복을 영원히 막지 않도록 정리합니다.
function cloudWorkRegenInfo(username, now = Date.now()) {
  const s = username ? cloudWorkSessions.get(username) : null;
  if (!s) return { working: false, regenFrom: null };
  const endsAt = Number(s.endsAt);
  if (!Number.isFinite(endsAt)) {
    cloudWorkSessions.delete(username);
    return { working: false, regenFrom: null };
  }
  // 정상 근무는 최대 30초(3시간). endsAt 이 터무니없이 먼 미래면 깨진 세션으로 보고 정리합니다.
  if (endsAt - now > 10 * 60 * 1000) {
    cloudWorkSessions.delete(username);
    return { working: false, regenFrom: null };
  }
  if (now < endsAt) return { working: true, regenFrom: null };
  return { working: false, regenFrom: endsAt };
}

// v4.3.0: 자연 기운 회복 — 근무 중이 아닐 때 5초마다 +1, 최대 100. 실제 경과 시간 기반(서버 권위).
// v4.4.0: energy_regen_at 이 NULL(0) 이거나 미래 시각이면 지금으로 보정하고 그 보정도 '변경'으로 저장되게 합니다.
//   (보정을 저장하지 않으면 DB 값이 NULL 로 남아 매 틱 regenAt=now 로 리셋되어 기운이 영원히 차지 않던 버그 수정)
function applyPassiveEnergyRegen(c, { now = Date.now(), working = false, regenFrom = null } = {}) {
  if (!c) return false;
  let changed = false;
  if (c.energy >= CLOUD_ENERGY_MAX) {
    c.energy = CLOUD_ENERGY_MAX;
    if (!c.energyRegenAt || Number(c.energyRegenAt) > now + 1000 || now - Number(c.energyRegenAt) > CLOUD_ENERGY_REGEN_INTERVAL_MS) { c.energyRegenAt = now; changed = true; }
    return changed;
  }
  let regenAt = Number(c.energyRegenAt);
  if (!Number.isFinite(regenAt) || regenAt <= 0) {
    regenAt = now;
    c.energyRegenAt = now;
    changed = true;
  } else if (regenAt > now) {
    // 미래 시각(시계 오차·잘못 저장) → 지금부터 다시 계산하고 저장
    regenAt = now;
    c.energyRegenAt = now;
    changed = true;
  }
  if (working) {
    if (c.energyRegenAt !== now) { c.energyRegenAt = now; changed = true; }
    return changed;
  }
  if (regenFrom != null && Number.isFinite(Number(regenFrom)) && Number(regenFrom) > regenAt) regenAt = Number(regenFrom);
  const elapsed = now - regenAt;
  if (elapsed < CLOUD_ENERGY_REGEN_INTERVAL_MS) {
    if (c.energyRegenAt !== regenAt) { c.energyRegenAt = regenAt; changed = true; }
    return changed;
  }
  const steps = Math.floor(elapsed / CLOUD_ENERGY_REGEN_INTERVAL_MS);
  const gain = Math.min(CLOUD_ENERGY_MAX - c.energy, steps * CLOUD_ENERGY_REGEN_AMOUNT);
  if (gain <= 0) {
    if (c.energyRegenAt !== now) { c.energyRegenAt = now; changed = true; }
    return changed;
  }
  c.energy = Math.min(CLOUD_ENERGY_MAX, c.energy + gain);
  c.energyRegenAt = c.energy >= CLOUD_ENERGY_MAX ? now : regenAt + steps * CLOUD_ENERGY_REGEN_INTERVAL_MS;
  return true;
}

function cloudRegenFor(citizen, username, now = Date.now()) {
  const info = cloudWorkRegenInfo(username, now);
  return applyPassiveEnergyRegen(citizen, { now, working: info.working, regenFrom: info.regenFrom });
}

async function loadCitizenFor(username, { skipRegen = false } = {}) {
  if (!username) return defaultCitizen();
  let citizen;
  if (db.pool) {
    const res = await dbQuery(
      'SELECT coins, total_earned, tier, current_floor, energy, energy_regen_at, owned_items_json, equipped_json, coin_holdings_json, ground_json FROM cloud_citizens WHERE account_id = $1',
      [citizenAccountId(username)]
    );
    citizen = res.rows[0] ? citizenFromRow(res.rows[0]) : defaultCitizen();
  } else {
    const stored = memoryCitizens.get(username);
    citizen = stored ? cloneCitizen(stored) : defaultCitizen();
  }
  if (!skipRegen) {
    const changed = cloudRegenFor(citizen, username, Date.now());
    if (changed) {
      try { await saveCitizenFor(username, citizen, { skipRegen: true }); } catch (err) { reportDbError('cloud energy regen', err); }
    }
  }
  return citizen;
}

async function saveCitizenFor(username, citizen, { skipRegen = false } = {}) {
  if (!username) return;
  if (!skipRegen) cloudRegenFor(citizen, username, Date.now());
  const c = clampCitizen(citizen);
  if (db.pool) {
    await dbQuery(
      `INSERT INTO cloud_citizens (account_id, coins, total_earned, tier, current_floor, energy, energy_regen_at, owned_items_json, equipped_json, coin_holdings_json, ground_json, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, to_timestamp($7 / 1000.0), $8::jsonb, $9::jsonb, $10::jsonb, $11::jsonb, NOW())
       ON CONFLICT (account_id) DO UPDATE SET
         coins = EXCLUDED.coins, total_earned = EXCLUDED.total_earned, tier = EXCLUDED.tier,
         current_floor = EXCLUDED.current_floor, energy = EXCLUDED.energy, energy_regen_at = EXCLUDED.energy_regen_at,
         owned_items_json = EXCLUDED.owned_items_json, equipped_json = EXCLUDED.equipped_json,
         coin_holdings_json = EXCLUDED.coin_holdings_json, ground_json = EXCLUDED.ground_json, updated_at = NOW()`,
      [citizenAccountId(username), c.coins, c.totalEarned, c.tier, c.currentFloor, c.energy, c.energyRegenAt, JSON.stringify(c.owned), JSON.stringify(c.equipped), JSON.stringify(c.holdings || {}), JSON.stringify(c.ground || defaultGround())]
    );
    return;
  }
  memoryCitizens.set(username, cloneCitizen(c));
}

// v4.3.0: 클라우드에 접속 중인 계정들의 자연 기운 회복을 주기적으로 반영하고 cloud-energy 로 알립니다.
async function tickCloudPassiveEnergy() {
  if (!cloudClients.size) return;
  const now = Date.now();
  const usernames = new Set();
  for (const c of cloudClients) {
    if (c.cloudJoined && c.account && c.account.username) usernames.add(c.account.username);
  }
  for (const username of usernames) {
    try {
      const out = await withCitizenLock(username, async () => {
        const citizen = await loadCitizenFor(username, { skipRegen: true });
        const info = cloudWorkRegenInfo(username, now);
        const changed = applyPassiveEnergyRegen(citizen, { now, working: info.working, regenFrom: info.regenFrom });
        if (changed) await saveCitizenFor(username, citizen, { skipRegen: true });
        return { citizen, changed };
      });
      if (!out.changed) continue;
      for (const c of cloudClients) {
        if (c.cloudJoined && c.account && c.account.username === username && c.ws.readyState === c.ws.OPEN) {
          safeSend(c.ws, { type: 'cloud-energy', energy: out.citizen.energy, maxEnergy: CLOUD_ENERGY_MAX, energyRegenAt: out.citizen.energyRegenAt, at: now });
        }
      }
    } catch (err) {
      reportDbError('cloud energy tick', err);
    }
  }
}

function nextTierThreshold(tier) {
  if (tier >= CLOUD_MAX_TIER) return null;
  return CLOUD_TIER_THRESHOLDS[tier + 1];
}

// v5.0.1: 관리자(account.role === 'admin')는 구름 도시에서 돈 무제한 — 모든 지출의 잔액 검사·차감을 건너뜁니다.
//   (지상 서바이벌의 지상 전용 크레딧 격리 규칙은 별도라 그대로 유지됩니다.)
const cloudAdminCache = new Map(); // username -> boolean
function cloudIsAdminAccount(account) { return Boolean(account && account.role === 'admin'); }
function cloudSetAdminCached(username, isAdmin) { if (username) cloudAdminCache.set(username, Boolean(isAdmin)); }
function cloudIsAdminUsername(username) { return Boolean(username && cloudAdminCache.get(username)); }
async function refreshCloudAdminCache() {
  try {
    if (db.pool) {
      const res = await dbQuery("SELECT username FROM accounts WHERE role = 'admin'");
      cloudAdminCache.clear();
      for (const row of res.rows) cloudAdminCache.set(row.username, true);
    } else {
      cloudAdminCache.clear();
      for (const [u, rec] of memoryAccounts.entries()) if (rec && rec.role === 'admin') cloudAdminCache.set(u, true);
    }
  } catch (err) { reportDbError('admin cache', err); }
}

function publicCitizen(c, username) {
  const next = nextTierThreshold(c.tier);
  const adminUnlimited = cloudIsAdminUsername(username);
  const floorInfo = CLOUD_FLOORS.find((f) => f.floor === c.currentFloor) || CLOUD_FLOORS[0];
  const role = cloudRoleFor(c.tier, c.currentFloor);
  const holdings = normalizeHoldings(c.holdings);
  let holdingsValue = 0;
  let holdingsCost = 0;
  for (const [sym, qty] of Object.entries(holdings)) {
    const mkt = cloudMarketState.get(sym);
    const mk = CLOUD_COIN_MARKETS.find((m) => m.symbol === sym);
    const price = mkt ? mkt.price : (mk ? mk.price : 0);
    holdingsValue += price * qty;
    holdingsCost += (mk ? mk.price : 0) * qty;
  }
  const unlocked = [];
  for (let f = 1; f <= CLOUD_CITY_FLOORS; f += 1) if (cloudCanEnterFloor(c.tier, f)) unlocked.push(f);
  return {
    accountId: username ? citizenAccountId(username) : null,
    isAdmin: adminUnlimited,
    adminUnlimited,
    coins: c.coins,
    totalEarned: c.totalEarned,
    tier: c.tier,
    tierLabel: CLOUD_TIER_LABELS[c.tier] || CLOUD_TIER_LABELS[1],
    maxTier: CLOUD_MAX_TIER,
    maxFloor: CLOUD_CITY_FLOORS,
    currentFloor: c.currentFloor,
    floorName: floorInfo.name,
    floorPayMult: floorInfo.payMult,
    role,
    roleLabel: cloudRoleLabel(role),
    energy: c.energy,
    maxEnergy: CLOUD_ENERGY_MAX,
    energyRegenAt: c.energyRegenAt || null,
    energyRegenMs: CLOUD_ENERGY_REGEN_INTERVAL_MS,
    energyRegenAmount: CLOUD_ENERGY_REGEN_AMOUNT,
    owned: c.owned,
    equipped: c.equipped,
    holdings,
    holdingsValue,
    holdingsCost,
    ground: normalizeGround(c.ground),
    nextTierAt: next,
    canTierUp: next != null && c.totalEarned >= next,
    canAfford: {},
    unlockedFloors: unlocked,
    thresholds: CLOUD_TIER_THRESHOLDS.slice(2),
    workSession: username ? publicWorkSession(cloudWorkSessions.get(username)) : null,
    updatedAt: new Date().toISOString()
  };
}

function ownedQty(c, itemId) {
  const entry = c.owned.find((e) => e.id === itemId);
  return entry ? entry.qty : 0;
}

function addOwned(c, itemId, qty = 1) {
  const item = CLOUD_ITEMS[itemId];
  if (!item) return;
  const unique = item.kind === 'accessory' || item.kind === 'vehicle' || item.kind === 'home' || item.kind === 'weapon' || item.kind === 'skin';
  const existing = c.owned.find((e) => e.id === itemId);
  if (existing) existing.qty = unique ? 1 : Math.min(9999, existing.qty + qty);
  else c.owned.push({ id: itemId, qty: unique ? 1 : Math.min(9999, qty) });
}

function removeOwnedOne(c, itemId) {
  const idx = c.owned.findIndex((e) => e.id === itemId);
  if (idx < 0) return false;
  c.owned[idx].qty -= 1;
  if (c.owned[idx].qty <= 0) c.owned.splice(idx, 1);
  return true;
}

function floorConfigOf(floor) {
  return CLOUD_FLOORS.find((f) => f.floor === floor) || CLOUD_FLOORS[0];
}

function rollCloudLuck(charm) {
  let r = Math.random();
  if (charm > 0) r = Math.min(0.9999, r + charm * 0.5);
  let pick = CLOUD_LUCK_TIERS[CLOUD_LUCK_TIERS.length - 1];
  for (const t of CLOUD_LUCK_TIERS) {
    if (r < t.max) { pick = t; break; }
  }
  return pick;
}

// v4.1.0: 원 표기 도우미 (예: 1000 → "1,000원")
function formatWon(n) {
  const v = Math.round(Number(n) || 0);
  return `${v < 0 ? '-' : ''}${String(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}원`;
}

// v4.1.0: 같은 시민의 코인/근무/베팅 변경을 직렬화하는 잠금 (원자적 정산)
const cloudCitizenLocks = new Map();
function withCitizenLock(username, fn) {
  const key = username || '__anon__';
  const prev = cloudCitizenLocks.get(key) || Promise.resolve();
  const run = prev.then(() => fn());
  const tail = run.catch(() => {});
  cloudCitizenLocks.set(key, tail);
  tail.then(() => { if (cloudCitizenLocks.get(key) === tail) cloudCitizenLocks.delete(key); });
  return run;
}

// v4.1.0: 앉아서 근무하는 근무 세션 (게임 1시간 = 실제 10초)
const cloudWorkSessions = new Map(); // username -> work session

function publicWorkSession(s) {
  if (!s) return null;
  return {
    id: s.id, jobId: s.jobId, jobName: s.jobName, seatId: s.seatId, hours: s.hours, floor: s.floor,
    startedAt: s.startedAt, endsAt: s.endsAt, durationMs: s.endsAt - s.startedAt, energyCost: s.energyCost
  };
}

function workSeatMatchesJob(job, seatId) {
  const m = CLOUD_WORK_SEAT_PATTERN.exec(String(seatId || ''));
  if (!m) return false;
  return Number(m[1]) === Number(job.slot);
}

function broadcastWorkFor(username, session) {
  const pub = publicWorkSession(session);
  for (const client of cloudClients) {
    if (!client.account || client.account.username !== username) continue;
    client.cloudWork = pub;
    cloudBroadcastFloor(client.cloudFloor || 1, { type: 'cloud-work', id: client.id, work: pub }, {});
  }
}

// 근무 취소(중간 이탈·이동·연결 종료) — 미지급
function cancelClientWork(client, reason = 'left') {
  if (!client || !client.cloudWork) return;
  const username = client.account ? client.account.username : null;
  if (username && cloudWorkSessions.get(username)) cloudWorkSessions.delete(username);
  client.cloudWork = null;
  cloudBroadcastFloor(client.cloudFloor || 1, { type: 'cloud-work', id: client.id, work: null, reason }, {});
}

// v4.1.0: 2인 이상 돌림판 도박장 (층마다 하나의 테이블)
const cloudCasinoTables = new Map();
function casinoTableFor(floor) {
  let t = cloudCasinoTables.get(floor);
  if (!t) {
    t = { floor, roundId: crypto.randomUUID(), phase: 'betting', bets: new Map(), spin: null, lastResult: null, timer: null };
    cloudCasinoTables.set(floor, t);
  }
  return t;
}
function casinoSeatIndex(seatId) {
  return CLOUD_CASINO_SEATS.indexOf(String(seatId || ''));
}
function casinoBetsOrdered(table) {
  return Array.from(table.bets.values()).sort((a, b) => (a.seatIndex - b.seatIndex) || String(a.id).localeCompare(String(b.id)));
}
function casinoBetsPublic(table) {
  const list = casinoBetsOrdered(table);
  const total = list.reduce((n, b) => n + b.amount, 0);
  return {
    list: list.map((b) => ({
      id: b.id, nickname: b.nickname, seatId: b.seatId, seatIndex: b.seatIndex, amount: b.amount, color: b.color,
      probability: total > 0 ? b.amount / total : 0
    })),
    total
  };
}
function publicCasinoState(floor) {
  const f = Math.max(1, Math.min(CLOUD_CITY_FLOORS, Math.floor(Number(floor) || 1)));
  const table = casinoTableFor(f);
  const { list, total } = casinoBetsPublic(table);
  const seated = [];
  for (const c of cloudClients) {
    if ((c.cloudFloor || 1) !== f) continue;
    const sid = c.cloudSitting && c.cloudSitting.seatId;
    const idx = casinoSeatIndex(sid);
    if (idx >= 0) seated.push({ id: c.id, nickname: c.nickname, seatId: sid, seatIndex: idx });
  }
  seated.sort((a, b) => a.seatIndex - b.seatIndex);
  return {
    floor: f, phase: table.phase, roundId: table.roundId,
    minPlayers: CLOUD_CASINO_MIN_PLAYERS, spinMs: CLOUD_CASINO_SPIN_MS,
    seats: CLOUD_CASINO_SEATS.slice(), presets: CLOUD_CASINO_BET_PRESETS.slice(), maxBet: CLOUD_CASINO_MAX_BET,
    seated, bets: list, total,
    spin: table.spin, lastResult: table.lastResult
  };
}
function broadcastCasinoState(floor) {
  cloudBroadcastFloor(floor, { type: 'cloud-casino-state', state: publicCasinoState(floor) }, {});
}
function sendCitizenSnapshotToAccount(username, citizen) {
  if (!username || !citizen) return;
  const payload = { type: 'cloud-citizen', citizen: publicCitizen(citizen, username) };
  for (const c of cloudClients) {
    if (c.account && c.account.username === username) safeSend(c.ws, payload);
  }
}
// 베팅 확정 전/스핀 전에 자리를 뜨면 건 돈을 돌려줍니다.
async function dropCasinoBet(client) {
  if (!client || !client.cloudJoined) return;
  const floor = client.cloudFloor || 1;
  const table = casinoTableFor(floor);
  const bet = table.bets.get(client.id);
  if (!bet) return;
  if (table.phase !== 'betting') return; // 돌림판이 도는 중이면 결과를 기다립니다.
  table.bets.delete(client.id);
  const username = client.account ? client.account.username : null;
  if (username) {
    const refunded = await withCitizenLock(username, async () => {
      const citizen = await loadCitizenFor(username);
      citizen.coins += bet.amount;
      await saveCitizenFor(username, citizen);
      return citizen;
    });
    sendCitizenSnapshotToAccount(username, refunded);
  }
  broadcastCasinoState(floor);
}

function cloudCatalog() {
  return {
    world: CLOUD_WORLD,
    center: CLOUD_CITY_CENTER,
    maxFloor: CLOUD_CITY_FLOORS,
    maxTier: CLOUD_MAX_TIER,
    floors: CLOUD_FLOORS.map((f) => ({
      ...f,
      unlockAt: cloudFloorMinTier(f.floor) > 1 ? CLOUD_TIER_THRESHOLDS[cloudFloorMinTier(f.floor)] : CLOUD_TIER_THRESHOLDS[f.floor],
      minTier: cloudFloorMinTier(f.floor) > 1 ? cloudFloorMinTier(f.floor) : null,
      roleFor: f.floor === CLOUD_FLOOR6 ? { robber: '2~4층 주민', noble: '5층 귀족' } : null
    })),
    sixFloor: {
      floor: CLOUD_FLOOR6, minTier: CLOUD_FLOOR6_MIN_TIER, name: '6층 · 천상 궁전', theme: 'celestial',
      roles: { robber: '강도', noble: '귀족 (금고 주인)' }, lockedForTier1: true
    },
    sevenFloor: { floor: CLOUD_FLOOR7, minTier: CLOUD_FLOOR7_MIN_TIER, name: '7층 · 클래시 아레나', theme: 'royale', kind: 'royale' },
    eightFloor: { floor: CLOUD_FLOOR8, minTier: CLOUD_FLOOR8_MIN_TIER, name: '8층 · 닥터 둠의 성', theme: 'doom', kind: 'doom' },
    gacha: {
      floor: CLOUD_GACHA.floor, cost: CLOUD_GACHA.cost, maxPulls: CLOUD_GACHA.maxPulls,
      tiers: CLOUD_GACHA.tiers.map((t) => ({ ...t, items: cloudGachaItemsOf(t.id).map((i) => ({ id: i.id, name: i.name, price: i.price, kind: i.kind, rarity: i.rarity, skinFx: i.skinFx || null, desc: i.desc })) })),
      legendItem: 'playboy_panties'
    },
    enhance: {
      unlimited: true, maxLevel: CLOUD_ENHANCE.maxLevel, minLevel: CLOUD_ENHANCE.minLevel,
      damagePerLevel: CLOUD_ENHANCE.damagePerLevel, costBaseRate: CLOUD_ENHANCE.costBaseRate,
      costExponent: CLOUD_ENHANCE.costExponent, minCost: CLOUD_ENHANCE.minCost,
      baseChance: CLOUD_ENHANCE.baseChance, chanceDropPerLevel: CLOUD_ENHANCE.chanceDropPerLevel, minChance: CLOUD_ENHANCE.minChance
    },
    pvpLootPercent: CLOUD_PVP_LOOT_PERCENT,
    transfer: { anywhere: true, anyFloor: true },
    vehicleDurability: { ...CLOUD_VEHICLE_DURABILITY },
    vehicleRespawnCooldownMs: CLOUD_VEHICLE_RESPAWN_COOLDOWN_MS,
    ground: { ...CLOUD_GROUND, heaven: { ...CLOUD_HEAVEN } },
    heaven: { ...CLOUD_HEAVEN, killsRequired: CLOUD_GROUND.heavenKillsRequired },
    doom: { ...CLOUD_DOOM },
    royale: { ...CLOUD_ROYALE },
    vault: {
      floor: CLOUD_VAULT.floor, minTier: CLOUD_VAULT.minTier, ownerTier: CLOUD_VAULT.ownerTier,
      robberyPercent: CLOUD_VAULT.robberyPercent, firstPolicePercent: CLOUD_VAULT.firstPolicePercent,
      extraPoliceCost: CLOUD_VAULT.extraPoliceCost, levelUpCost: CLOUD_VAULT.levelUpCost,
      maxPoliceLevel: CLOUD_VAULT.maxPoliceLevel, maxPolice: CLOUD_VAULT.maxPolice,
      policeBaseHp: CLOUD_VAULT.policeBaseHp, policeHpPerLevel: CLOUD_VAULT.policeHpPerLevel,
      policeBaseAttack: CLOUD_VAULT.policeBaseAttack, policeAttackPerLevel: CLOUD_VAULT.policeAttackPerLevel,
      policeAttackCooldownMs: CLOUD_VAULT.policeAttackCooldownMs, attackCooldownMs: CLOUD_VAULT.attackCooldownMs,
      openRange: CLOUD_VAULT.openRange, cooldownMs: CLOUD_VAULT.cooldownMs, slotCount: CLOUD_VAULT.slots.length
    },
    coin: {
      tickMs: CLOUD_MARKET_TICK_MS, minPrice: CLOUD_MARKET_MIN_PRICE,
      markets: CLOUD_COIN_MARKETS.map((m) => ({ symbol: m.symbol, id: m.id, name: m.name, vol: m.vol, basePrice: m.price }))
    },
    vehicleSpeeds: Object.fromEntries(Object.values(CLOUD_ITEMS).filter((i) => i.kind === 'vehicle').map((v) => [v.id, v.speed])),
    thresholds: CLOUD_TIER_THRESHOLDS.slice(2),
    tierLabels: CLOUD_TIER_LABELS.slice(1),
    energyMax: CLOUD_ENERGY_MAX,
    energyRegen: { intervalMs: CLOUD_ENERGY_REGEN_INTERVAL_MS, amount: CLOUD_ENERGY_REGEN_AMOUNT, max: CLOUD_ENERGY_MAX },
    currency: 'KRW',
    gameHourMs: CLOUD_GAME_HOUR_MS,
    payPerHour: 10000,
    workHours: CLOUD_WORK_HOUR_OPTIONS.slice(),
    weaponShop: { minFloor: CLOUD_WEAPON_MIN_FLOOR, name: '무기 매장', floorText: '2층 이상에서만 이용할 수 있어요' },
    casino: {
      minPlayers: CLOUD_CASINO_MIN_PLAYERS, maxSeats: CLOUD_CASINO_SEATS.length, spinMs: CLOUD_CASINO_SPIN_MS,
      seats: CLOUD_CASINO_SEATS.slice(), betPresets: CLOUD_CASINO_BET_PRESETS.slice(), maxBet: CLOUD_CASINO_MAX_BET
    },
    arena: { ...CLOUD_ARENA },
    fight: cloudFightPublic(),
    luck: CLOUD_LUCK_TIERS,
    jobs: Object.values(CLOUD_JOBS),
    items: Object.values(CLOUD_ITEMS)
  };
}

// Apply a citizen's equipped state to every live cloud socket of that account
// and tell the people standing on the same floor.
function applyCitizenToLiveClients(username, citizen) {
  if (!username || !citizen) return;
  const id = citizenAccountId(username);
  for (const client of cloudClients) {
    if (client.id !== id) continue;
    client.cloudAccessories = citizen.equipped.accessories.slice();
    client.cloudVehicle = citizen.equipped.vehicle;
    client.cloudWeapon = citizen.equipped.weapon || null;
    client.cloudSkin = citizen.equipped.skin || null;
    client.cloudTier = citizen.tier; // v4.4.0: 승급/픽스처 변경 후에도 역할·층 판정이 최신 계급을 쓰도록 동기화
    client.cloudWeaponLevels = { ...(citizen.equipped.weaponLevels || {}) }; // v5.0.0: 강화 레벨 동기화
    // v5.0.0: 장착/강화/수리 시 탈것 파괴 상태를 풀고 최신 장착 상태로 되돌립니다.
    client.cloudVehicleDown = false;
    client.cloudVehicleDownUntil = 0;
    client.cloudVehicleHp = null;
    if (client.cloudFloor !== citizen.currentFloor) {
      moveClientToFloor(client, citizen.currentFloor, { announce: true, silentSelf: false });
      continue;
    }
    cloudScopeBroadcast(client, { type: 'cloud-equip', id, accessories: client.cloudAccessories, vehicle: client.cloudVehicle, weapon: client.cloudWeapon || null, skin: client.cloudSkin }, {});
  }
}


// ---------------------------------------------------------------------------
// v4.4.0 · 6층 귀족 금고 & 경찰 · 강도 · 코인(투자) 시세 — 서버 권위 상태
// ---------------------------------------------------------------------------
const cloudMarketState = new Map(); // symbol -> { symbol, price, prevPrice, updatedAt }
let cloudMarketsLoaded = false;
let cloudMarketTimer = null;
const memoryVaults = new Map(); // ownerId -> { ownerId, slot, police: [], lastRobbedAt }
const cloudPoliceCooldown = new Map(); // `${ownerId}:${policeId}` -> last attack ms
const cloudGroundSpiderKills = new Map(); // v5.0.0: `${username}:${spiderId}` -> last kill ms
const cloudRoyaleWaiters = []; // v5.0.0: 7층 클래시 로얄 매칭 대기열

const cloudMarketHistory = new Map(); // symbol -> [{ t, price, reason }]
function pickMarketReason(direction) {
  const pool = CLOUD_MARKET_NEWS[direction] || CLOUD_MARKET_NEWS.flat;
  return pool[Math.floor(Math.random() * pool.length)];
}
function pushMarketHistory(symbol, price, reason, t = Date.now()) {
  let list = cloudMarketHistory.get(symbol);
  if (!list) { list = []; cloudMarketHistory.set(symbol, list); }
  list.push({ t, price, reason: reason || '' });
  if (list.length > CLOUD_MARKET_HISTORY_MAX) list.splice(0, list.length - CLOUD_MARKET_HISTORY_MAX);
  return list;
}

function seedCloudMarkets() {
  for (const m of CLOUD_COIN_MARKETS) {
    if (!cloudMarketState.has(m.symbol)) cloudMarketState.set(m.symbol, { symbol: m.symbol, price: m.price, prevPrice: m.price, updatedAt: Date.now(), reason: '기준 시세로 거래를 시작했어요.' });
    if (!cloudMarketHistory.has(m.symbol)) pushMarketHistory(m.symbol, m.price, '기준 시세로 거래를 시작했어요.');
  }
}
seedCloudMarkets();

async function ensureCloudMarketsLoaded() {
  if (cloudMarketsLoaded) return;
  cloudMarketsLoaded = true;
  if (!db.pool) return;
  try {
    const res = await dbQuery('SELECT symbol, price, prev_price, updated_at FROM cloud_markets');
    const rows = new Map(res.rows.map((r) => [r.symbol, r]));
    for (const m of CLOUD_COIN_MARKETS) {
      const row = rows.get(m.symbol);
      if (row) {
        cloudMarketState.set(m.symbol, {
          symbol: m.symbol, price: Math.max(CLOUD_MARKET_MIN_PRICE, Math.floor(Number(row.price) || m.price)),
          prevPrice: Math.max(CLOUD_MARKET_MIN_PRICE, Math.floor(Number(row.prev_price) || m.price)),
          updatedAt: row.updated_at ? new Date(row.updated_at).getTime() : Date.now(),
          reason: '이전 시세에서 이어서 거래 중이에요.'
        });
      } else {
        const cur = cloudMarketState.get(m.symbol) || { symbol: m.symbol, price: m.price, prevPrice: m.price, updatedAt: Date.now() };
        await dbQuery('INSERT INTO cloud_markets (symbol, price, prev_price, updated_at) VALUES ($1, $2, $3, NOW()) ON CONFLICT (symbol) DO NOTHING', [m.symbol, cur.price, cur.prevPrice]);
      }
    }
    // v5.0.0: 저장된 시세 히스토리(최근 60개)를 불러와 차트를 이어 그립니다.
    const hist = await dbQuery(
      `SELECT id, symbol, price, reason, recorded_at FROM (
         SELECT id, symbol, price, reason, recorded_at, ROW_NUMBER() OVER (PARTITION BY symbol ORDER BY id DESC) AS rn FROM cloud_market_history
       ) t WHERE rn <= $1 ORDER BY id ASC`, [CLOUD_MARKET_HISTORY_MAX]
    );
    for (const m of CLOUD_COIN_MARKETS) {
      const list = hist.rows.filter((r) => r.symbol === m.symbol).map((r) => ({ t: new Date(r.recorded_at).getTime(), price: Number(r.price) || m.price, reason: r.reason || '' }));
      if (list.length >= 2) cloudMarketHistory.set(m.symbol, list.slice(-CLOUD_MARKET_HISTORY_MAX));
    }
  } catch (err) {
    reportDbError('cloud markets load', err);
    cloudMarketsLoaded = false;
  }
}

function publicMarkets() {
  return CLOUD_COIN_MARKETS.map((m) => {
    const st = cloudMarketState.get(m.symbol) || { price: m.price, prevPrice: m.price, updatedAt: Date.now() };
    const price = Math.max(CLOUD_MARKET_MIN_PRICE, Math.floor(st.price));
    const prevPrice = Math.max(1, Math.floor(st.prevPrice));
    const changePct = Math.round(((price - prevPrice) / prevPrice) * 10000) / 100;
    const direction = changePct > 0 ? 'up' : (changePct < 0 ? 'down' : 'flat');
    const history = (cloudMarketHistory.get(m.symbol) || []).map((h) => ({ t: h.t, price: h.price, reason: h.reason || '' }));
    const reason = st.reason || (direction === 'up' ? '상승세예요.' : direction === 'down' ? '하락세예요.' : '보합세예요.');
    return {
      symbol: m.symbol, id: m.id, name: m.name, price, prevPrice,
      changePct, direction, reason, history,
      updatedAt: st.updatedAt || Date.now(), vol: m.vol, basePrice: m.price
    };
  });
}

// 한 번의 시세 변동: 종목별로 ±vol 범위의 난수 변동(반드시 전 시세와 다르게) → DB 저장 → 접속자에게 cloud-market 푸시
async function tickCloudMarkets({ force = false } = {}) {
  await ensureCloudMarketsLoaded();
  const now = Date.now();
  let changed = false;
  for (const m of CLOUD_COIN_MARKETS) {
    const cur = cloudMarketState.get(m.symbol) || { price: m.price, prevPrice: m.price, reason: '' };
    const roll = (Math.random() * 2 - 1) * m.vol;
    let next = Math.round(cur.price * (1 + roll));
    next = Math.max(CLOUD_MARKET_MIN_PRICE, Math.min(500000000, next));
    if (next === cur.price) next = Math.max(CLOUD_MARKET_MIN_PRICE, cur.price + (roll >= 0 ? Math.max(1, Math.round(cur.price * 0.01)) : -Math.max(1, Math.round(cur.price * 0.01))));
    if (next === cur.price) continue;
    const direction = next > cur.price ? 'up' : (next < cur.price ? 'down' : 'flat');
    const reason = pickMarketReason(direction);
    const entry = { symbol: m.symbol, price: next, prevPrice: cur.price, updatedAt: now, reason };
    cloudMarketState.set(m.symbol, entry);
    pushMarketHistory(m.symbol, next, reason, now);
    changed = true;
    if (db.pool) {
      try {
        await dbQuery(
          `INSERT INTO cloud_markets (symbol, price, prev_price, updated_at) VALUES ($1, $2, $3, NOW())
           ON CONFLICT (symbol) DO UPDATE SET price = EXCLUDED.price, prev_price = EXCLUDED.prev_price, updated_at = NOW()`,
          [m.symbol, next, cur.price]
        );
        await dbQuery('INSERT INTO cloud_market_history (symbol, price, reason, recorded_at) VALUES ($1, $2, $3, NOW())', [m.symbol, next, reason]);
      } catch (err) { reportDbError('cloud market tick save', err); }
    }
  }
  if (changed || force) {
    const payload = { type: 'cloud-market', markets: publicMarkets(), at: now };
    for (const c of cloudClients) { try { safeSend(c.ws, payload); } catch (_) {} }
  }
  return changed;
}

function startCloudMarketTicker() {
  if (cloudMarketTimer) return;
  cloudMarketTimer = setInterval(() => { tickCloudMarkets().catch((err) => reportDbError('cloud market tick', err)); }, CLOUD_MARKET_TICK_MS);
  if (typeof cloudMarketTimer.unref === 'function') cloudMarketTimer.unref();
}
startCloudMarketTicker();

// ---- 귀족 금고/경찰 ---------------------------------------------------------
function makeCloudPolice(level = 1) {
  const lv = Math.max(1, Math.min(CLOUD_VAULT.maxPoliceLevel, Math.floor(Number(level) || 1)));
  const maxHp = cloudPoliceMaxHp(lv);
  return { id: crypto.randomUUID(), level: lv, hp: maxHp, maxHp, attack: cloudPoliceAttack(lv) };
}

function normalizeCloudPolice(raw) {
  const list = [];
  if (!Array.isArray(raw)) return list;
  for (const entry of raw.slice(0, CLOUD_VAULT.maxPolice)) {
    if (!entry || typeof entry !== 'object') continue;
    const lv = Math.max(1, Math.min(CLOUD_VAULT.maxPoliceLevel, Math.floor(Number(entry.level) || 1)));
    const maxHp = cloudPoliceMaxHp(lv);
    const hp = Math.max(0, Math.min(maxHp, Math.floor(Number(entry.hp))));
    list.push({
      id: typeof entry.id === 'string' && entry.id ? entry.id.slice(0, 64) : crypto.randomUUID(),
      level: lv, hp: Number.isFinite(Number(entry.hp)) ? hp : maxHp, maxHp, attack: cloudPoliceAttack(lv)
    });
  }
  return list;
}

function vaultFromRow(row) {
  return {
    ownerId: row.owner_id,
    slot: Math.max(0, Math.min(CLOUD_VAULT.slots.length - 1, Math.floor(Number(row.slot) || 0))),
    police: normalizeCloudPolice(row.police_json),
    lastRobbedAt: row.last_robbed_at ? new Date(row.last_robbed_at).getTime() : 0
  };
}

function vaultSlotOf(slot) {
  const idx = Math.max(0, Math.min(CLOUD_VAULT.slots.length - 1, Math.floor(Number(slot) || 0)));
  return CLOUD_VAULT.slots[idx];
}

function publicVault(vault, owner, ownerNickname = '', now = Date.now()) {
  const police = (vault.police || []).map((p, index) => ({
    index, id: p.id, level: p.level, hp: p.hp, maxHp: p.maxHp, attack: p.attack, ko: p.hp <= 0
  }));
  const alivePolice = police.filter((p) => !p.ko).length;
  const cooldownUntil = vault.lastRobbedAt ? vault.lastRobbedAt + CLOUD_VAULT.cooldownMs : 0;
  const inCooldown = cooldownUntil > now;
  const ownerCoins = owner ? Math.max(0, Math.floor(Number(owner.coins) || 0)) : 0;
  const slotPos = vaultSlotOf(vault.slot);
  return {
    ownerId: vault.ownerId, ownerNickname: ownerNickname || '', slot: vault.slot,
    x: slotPos.x, y: slotPos.y, floor: CLOUD_VAULT.floor,
    ownerCoins, police, policeCount: police.length, alivePolice,
    maxPolice: CLOUD_VAULT.maxPolice, maxPoliceLevel: CLOUD_VAULT.maxPoliceLevel,
    hireCost: Math.floor(ownerCoins * CLOUD_VAULT.firstPolicePercent / 100),
    extraPoliceCost: CLOUD_VAULT.extraPoliceCost, levelUpCost: CLOUD_VAULT.levelUpCost,
    robberyPercent: CLOUD_VAULT.robberyPercent, cooldownMs: CLOUD_VAULT.cooldownMs,
    lastRobbedAt: vault.lastRobbedAt || 0, cooldownUntil: inCooldown ? cooldownUntil : 0, cooldownRemainingMs: inCooldown ? cooldownUntil - now : 0,
    inCooldown, canOpen: alivePolice === 0 && !inCooldown
  };
}

function memoryVaultOfOwner(ownerId) {
  let v = memoryVaults.get(ownerId);
  if (!v) { v = { ownerId, slot: 0, police: [], lastRobbedAt: 0 }; memoryVaults.set(ownerId, v); }
  return v;
}

// tier 5 계정들의 금고 행을 슬롯과 함께 보장합니다 (없으면 생성).
async function ensureCloudVaults() {
  if (db.pool) {
    try {
      const ownersRes = await dbQuery(
        `SELECT c.account_id, c.coins, a.nickname, a.username FROM cloud_citizens c
         LEFT JOIN accounts a ON c.account_id = ('acct:' || a.username)
         WHERE c.tier >= $1 ORDER BY c.account_id`,
        [CLOUD_VAULT.ownerTier]
      );
      const ownerIds = ownersRes.rows.map((r) => r.account_id);
      await ensureCloudMarketsLoaded();
      let vaultRes = await dbQuery('SELECT owner_id, slot, police_json, last_robbed_at FROM cloud_vaults ORDER BY slot ASC');
      const existing = new Map(vaultRes.rows.map((r) => [r.owner_id, vaultFromRow(r)]));
      const usedSlots = new Set(Array.from(existing.values(), (v) => v.slot));
      for (const ownerId of ownerIds) {
        if (existing.has(ownerId)) continue;
        let slot = 0;
        while (usedSlots.has(slot) && slot < CLOUD_VAULT.slots.length - 1) slot += 1;
        usedSlots.add(slot);
        await dbQuery('INSERT INTO cloud_vaults (owner_id, slot, police_json) VALUES ($1, $2, $3::jsonb) ON CONFLICT (owner_id) DO NOTHING', [ownerId, slot, '[]']);
        existing.set(ownerId, { ownerId, slot, police: [], lastRobbedAt: 0 });
      }
      const owners = new Map(ownersRes.rows.map((r) => [r.account_id, { coins: Number(r.coins) || 0, nickname: r.nickname || r.username || '' }]));
      return { vaults: existing, owners };
    } catch (err) {
      reportDbError('cloud vaults list', err);
      return { vaults: new Map(), owners: new Map() };
    }
  }
  const vaults = new Map();
  const owners = new Map();
  const tier5 = [];
  for (const [username, citizen] of memoryCitizens.entries()) {
    if ((Number(citizen.tier) || 1) >= CLOUD_VAULT.ownerTier) tier5.push(username);
  }
  tier5.sort();
  const used = new Set(Array.from(memoryVaults.values(), (v) => v.slot));
  for (const username of tier5) {
    const ownerId = citizenAccountId(username);
    let v = memoryVaults.get(ownerId);
    if (!v) {
      let slot = 0;
      while (used.has(slot) && slot < CLOUD_VAULT.slots.length - 1) slot += 1;
      used.add(slot);
      v = { ownerId, slot, police: [], lastRobbedAt: 0 };
      memoryVaults.set(ownerId, v);
    }
    vaults.set(ownerId, v);
    const acct = memoryAccounts.get(username);
    owners.set(ownerId, { coins: Number(memoryCitizens.get(username).coins) || 0, nickname: (acct && (acct.nickname || acct.username)) || username });
  }
  return { vaults, owners };
}

async function loadCloudVault(ownerId) {
  if (db.pool) {
    const res = await dbQuery('SELECT owner_id, slot, police_json, last_robbed_at FROM cloud_vaults WHERE owner_id = $1', [ownerId]);
    if (res.rows[0]) return vaultFromRow(res.rows[0]);
    return null;
  }
  const v = memoryVaults.get(ownerId);
  return v ? { ...v, police: v.police.map((p) => ({ ...p })) } : null;
}

async function saveCloudVault(vault) {
  if (!vault) return;
  if (db.pool) {
    await dbQuery(
      `INSERT INTO cloud_vaults (owner_id, slot, police_json, last_robbed_at, updated_at)
       VALUES ($1, $2, $3::jsonb, ${vault.lastRobbedAt ? 'to_timestamp($4 / 1000.0)' : 'NULL'}, NOW())
       ON CONFLICT (owner_id) DO UPDATE SET slot = EXCLUDED.slot, police_json = EXCLUDED.police_json,
         last_robbed_at = EXCLUDED.last_robbed_at, updated_at = NOW()`,
      vault.lastRobbedAt ? [vault.ownerId, vault.slot, JSON.stringify(vault.police), vault.lastRobbedAt] : [vault.ownerId, vault.slot, JSON.stringify(vault.police)]
    );
    return;
  }
  memoryVaults.set(vault.ownerId, { ...vault, police: vault.police.map((p) => ({ ...p })) });
}

async function ensureCloudVaultFor(ownerId) {
  let vault = await loadCloudVault(ownerId);
  if (vault) return vault;
  const { vaults } = await ensureCloudVaults();
  vault = vaults.get(ownerId) || await loadCloudVault(ownerId);
  return vault;
}

async function ownerInfoFor(ownerId) {
  const username = String(ownerId).startsWith('acct:') ? String(ownerId).slice(5) : null;
  if (!username) return null;
  const [citizen, account] = await Promise.all([loadCitizenFor(username), findAccountByUsername(username)]);
  return { username, citizen, nickname: (account && (account.nickname || account.username)) || username };
}

function broadcastVaultState(floor = CLOUD_VAULT.floor) {
  ensureCloudVaults().then(({ vaults, owners }) => {
    const now = Date.now();
    const list = Array.from(vaults.values())
      .map((v) => publicVault(v, owners.get(v.ownerId) ? { coins: owners.get(v.ownerId).coins } : null, owners.get(v.ownerId) ? owners.get(v.ownerId).nickname : '', now))
      .sort((a, b) => a.slot - b.slot);
    cloudBroadcastFloor(floor, { type: 'cloud-vault-state', vaults: list }, {});
  }).catch((err) => reportDbError('cloud vault broadcast', err));
}

async function publicVaultList() {
  const { vaults, owners } = await ensureCloudVaults();
  const now = Date.now();
  return Array.from(vaults.values())
    .map((v) => publicVault(v, owners.get(v.ownerId) ? { coins: owners.get(v.ownerId).coins } : null, owners.get(v.ownerId) ? owners.get(v.ownerId).nickname : '', now))
    .sort((a, b) => a.slot - b.slot);
}

// ---------------------------------------------------------------------------
// v4.4.0 · 집(하우스) 소유자 전용 입장 · 초대 시스템 — 남의 집은 초대받아야만 들어갈 수 있음
// ---------------------------------------------------------------------------
const memoryHouseInvites = new Map(); // ownerId -> Map(guestId -> { guestId, createdAt })

function houseHomeOf(citizen) {
  const homeId = citizen && citizen.equipped ? citizen.equipped.home : null;
  if (!homeId) return null;
  const item = CLOUD_ITEMS[homeId];
  if (!item || item.kind !== 'home') return null;
  return { homeId, name: item.name, desc: item.desc || '', price: item.price };
}

async function listHouseInvites(ownerId) {
  if (db.pool) {
    try {
      const res = await dbQuery(
        `SELECT i.guest_id, i.created_at, a.nickname, a.username FROM cloud_house_invites i
         LEFT JOIN accounts a ON i.guest_id = ('acct:' || a.username)
         WHERE i.owner_id = $1 ORDER BY i.created_at ASC`,
        [ownerId]
      );
      return res.rows.map((r) => ({ guestId: r.guest_id, nickname: r.nickname || r.username || r.guest_id, createdAt: new Date(r.created_at).getTime() }));
    } catch (err) { reportDbError('house invites list', err); return []; }
  }
  const m = memoryHouseInvites.get(ownerId) || new Map();
  return Array.from(m.values());
}

async function houseInviteExists(ownerId, guestId) {
  if (db.pool) {
    try {
      const res = await dbQuery('SELECT 1 FROM cloud_house_invites WHERE owner_id = $1 AND guest_id = $2', [ownerId, guestId]);
      return res.rows.length > 0;
    } catch (err) { reportDbError('house invite check', err); return false; }
  }
  const m = memoryHouseInvites.get(ownerId);
  return Boolean(m && m.has(guestId));
}

async function addHouseInvite(ownerId, guestId) {
  if (db.pool) {
    await dbQuery('INSERT INTO cloud_house_invites (owner_id, guest_id) VALUES ($1, $2) ON CONFLICT (owner_id, guest_id) DO NOTHING', [ownerId, guestId]);
    return;
  }
  let m = memoryHouseInvites.get(ownerId);
  if (!m) { m = new Map(); memoryHouseInvites.set(ownerId, m); }
  if (!m.has(guestId)) m.set(guestId, { guestId, createdAt: Date.now() });
}

async function removeHouseInvite(ownerId, guestId) {
  if (db.pool) {
    await dbQuery('DELETE FROM cloud_house_invites WHERE owner_id = $1 AND guest_id = $2', [ownerId, guestId]);
    return;
  }
  const m = memoryHouseInvites.get(ownerId);
  if (m) m.delete(guestId);
}

async function listInvitesForGuest(guestId) {
  if (db.pool) {
    try {
      const res = await dbQuery(
        `SELECT i.owner_id, i.created_at, a.nickname, a.username, c.equipped_json FROM cloud_house_invites i
         LEFT JOIN accounts a ON i.owner_id = ('acct:' || a.username)
         LEFT JOIN cloud_citizens c ON c.account_id = i.owner_id
         WHERE i.guest_id = $1 ORDER BY i.created_at ASC`,
        [guestId]
      );
      return res.rows.map((r) => {
        const eq = r.equipped_json && typeof r.equipped_json === 'object' ? r.equipped_json : {};
        const hm = CLOUD_ITEMS[eq.home] && CLOUD_ITEMS[eq.home].kind === 'home' ? { homeId: eq.home, name: CLOUD_ITEMS[eq.home].name } : null;
        return { ownerId: r.owner_id, ownerNickname: r.nickname || r.username || r.owner_id, home: hm, createdAt: new Date(r.created_at).getTime() };
      }).filter((x) => x.home);
    } catch (err) { reportDbError('house invites for guest', err); return []; }
  }
  const out = [];
  for (const [ownerId, m] of memoryHouseInvites.entries()) {
    if (!m.has(guestId)) continue;
    const ownerUsername = ownerId.startsWith('acct:') ? ownerId.slice(5) : null;
    const cit = ownerUsername ? memoryCitizens.get(ownerUsername) : null;
    const hm = houseHomeOf(cit);
    if (!hm) continue;
    const acct = ownerUsername ? memoryAccounts.get(ownerUsername) : null;
    out.push({ ownerId, ownerNickname: (acct && (acct.nickname || acct.username)) || ownerUsername || ownerId, home: hm, createdAt: m.get(guestId).createdAt });
  }
  return out;
}

function cloudHouseOccupants(ownerId, { except = null } = {}) {
  const out = [];
  for (const c of cloudClients) {
    if (c === except) continue;
    if (!c.cloudHouse || c.cloudHouse.ownerId !== ownerId) continue;
    out.push(c);
  }
  return out;
}

function cloudHouseBroadcast(ownerId, payload, { except = null } = {}) {
  const data = JSON.stringify(payload);
  for (const c of cloudClients) {
    if (c === except) continue;
    if (!c.cloudHouse || c.cloudHouse.ownerId !== ownerId) continue;
    if (c.ws.readyState === c.ws.OPEN) { try { c.ws.send(data); } catch (_) {} }
  }
}

function cloudScopeBroadcast(client, payload, opts = {}) {
  if (client.cloudHouse) cloudHouseBroadcast(client.cloudHouse.ownerId, payload, opts);
  else cloudBroadcastFloor(client.cloudFloor || 1, payload, opts);
}

// 입장 권한 검증 — 주인 본인 또는 초대받은 계정만 허용
async function cloudHouseAccessFor(client, ownerId) {
  if (!ownerId || typeof ownerId !== 'string' || !ownerId.startsWith('acct:')) return { allowed: false, code: 'unknown_house', message: '그런 집은 없어요.' };
  const ownerUsername = ownerId.slice(5);
  let ownerCit = null;
  let ownerNickname = ownerUsername;
  if (db.pool) {
    try {
      ownerCit = await loadCitizenFor(ownerUsername);
      const acct = await findAccountByUsername(ownerUsername);
      if (acct) ownerNickname = acct.nickname || acct.username || ownerUsername;
    } catch (_) { ownerCit = null; }
  } else {
    ownerCit = memoryCitizens.get(ownerUsername) || null;
    const acct = memoryAccounts.get(ownerUsername);
    ownerNickname = (acct && (acct.nickname || acct.username)) || ownerUsername;
  }
  const home = houseHomeOf(ownerCit);
  if (!home) return { allowed: false, code: 'no_home', message: '아직 그 사람은 내 집이 없어요.' };
  if (!client.account) return { allowed: false, code: 'login_required', message: '로그인한 계정만 남의 집에 초대받아 들어갈 수 있어요.' };
  const guestId = citizenAccountId(client.account.username);
  if (guestId === ownerId) return { allowed: true, isOwner: true, ownerId, ownerUsername, ownerNickname, home };
  const invited = await houseInviteExists(ownerId, guestId);
  if (!invited) {
    return { allowed: false, code: 'house_locked', message: '초대받지 않은 사람은 남의 집에 들어갈 수 없어요. 집 주인의 초대가 필요해요.', ownerId, ownerNickname, home };
  }
  return { allowed: true, isOwner: false, ownerId, ownerUsername, ownerNickname, home };
}

async function enterCloudHouse(client, msg) {
  if (!client.cloudJoined) return;
  const reject = (code, message, extra = {}) => {
    safeSend(client.ws, { type: 'cloud-error', code, message, ...extra });
    safeSend(client.ws, { type: 'cloud-house-denied', code, message, ownerId: typeof msg.ownerId === 'string' ? msg.ownerId : '', pushBack: true });
  };
  const ownerId = typeof msg.ownerId === 'string' ? msg.ownerId.trim() : '';
  const access = await cloudHouseAccessFor(client, ownerId);
  if (!access.allowed) { reject(access.code, access.message, { ownerId }); return; }
  if (client.cloudHouse && client.cloudHouse.ownerId === ownerId) {
    // 이미 그 집 안 — 현재 상태를 다시 내려줍니다.
    sendCloudHouseEntered(client, access, client.cloudHouse.returnInfo || null, true);
    return;
  }
  if (client.cloudHouse) await leaveCloudHouse(client, { reason: 'switched', quiet: true });
  // 도시에서 하던 행동 정리 (근무 취소·베팅 환불·자리에서 일어남)
  cancelClientWork(client, 'house');
  if (client.cloudSitting && casinoSeatIndex(client.cloudSitting.seatId) >= 0) dropCasinoBet(client).catch(() => {});
  if (client.cloudKoimer) { clearTimeout(client.cloudKoimer); client.cloudKoimer = null; }
  client.cloudKoUntil = 0;
  client.cloudHp = CLOUD_FIGHT_HP_MAX;
  const returnInfo = { floor: client.cloudFloor || 1, x: Number(client.cloudX) || CLOUD_HOUSE.spawn.x, y: Number(client.cloudY) || CLOUD_HOUSE.spawn.y };
  client.cloudSitting = null;
  client.cloudHouse = {
    ownerId, ownerUsername: access.ownerUsername, ownerNickname: access.ownerNickname,
    homeId: access.home.homeId, homeName: access.home.name, isOwner: access.isOwner,
    returnInfo, joinedAt: Date.now()
  };
  client.cloudHouseReturn = returnInfo;
  client.cloudX = CLOUD_HOUSE.spawn.x;
  client.cloudY = CLOUD_HOUSE.spawn.y;
  // 도시 층 사람들에게서는 사라지고, 집 안 사람들에게만 보입니다.
  cloudBroadcastFloor(returnInfo.floor, { type: 'cloud-left', id: client.id, count: cloudFloorCount(returnInfo.floor) }, { except: client });
  sendCloudHouseEntered(client, access, returnInfo, false);
  cloudHouseBroadcast(ownerId, { type: 'cloud-house-peer-joined', ownerId, participant: cloudParticipantOf(client), count: cloudHouseOccupants(ownerId).length }, { except: client });
  broadcastVaultState();
}

function sendCloudHouseEntered(client, access, returnInfo, rejoin) {
  const h = client.cloudHouse;
  const occupants = cloudHouseOccupants(h.ownerId, { except: client }).map(cloudParticipantOf);
  const recent = cloudBubbles.filter((b) => b.house === h.ownerId).slice(-20);
  safeSend(client.ws, {
    type: 'cloud-house-entered', ownerId: h.ownerId, ownerNickname: h.ownerNickname,
    homeId: h.homeId, homeName: h.homeName, isOwner: Boolean(h.isOwner),
    floor: returnInfo ? returnInfo.floor : (client.cloudFloor || 1),
    x: client.cloudX, y: client.cloudY,
    room: { ...CLOUD_HOUSE.room }, center: { ...CLOUD_HOUSE.center },
    occupants, recent, rejoin: Boolean(rejoin), serverTime: new Date().toISOString()
  });
}

async function leaveCloudHouse(client, { reason = 'left', quiet = false } = {}) {
  if (!client || !client.cloudHouse) return;
  const info = client.cloudHouse;
  const ret = client.cloudHouseReturn || info.returnInfo || { floor: client.cloudFloor || 1, x: CLOUD_HOUSE.spawn.x, y: CLOUD_HOUSE.spawn.y };
  client.cloudHouse = null;
  client.cloudHouseReturn = null;
  client.cloudSitting = null;
  cloudHouseBroadcast(info.ownerId, { type: 'cloud-house-peer-left', ownerId: info.ownerId, id: client.id, reason, count: cloudHouseOccupants(info.ownerId).length });
  if (client.cloudJoined && client.ws && client.ws.readyState === client.ws.OPEN) {
    moveClientToFloor(client, ret.floor, { announce: false, silentSelf: false, pos: { x: ret.x, y: ret.y } });
    cloudBroadcastFloor(ret.floor, { type: 'cloud-peer-joined', participant: cloudParticipantOf(client), count: cloudFloorCount(ret.floor) }, { except: client });
    if (!quiet) safeSend(client.ws, { type: 'cloud-house-left', ownerId: info.ownerId, reason, floor: ret.floor });
  }
}

async function forceLeaveHouseToTarget(ownerId, guestId, { reason = 'kicked' } = {}) {
  // 주인에 의해 초대 취소/내보내기 — 그 집 안에 있는 해당 손님을 즉시 밖으로 내보냅니다.
  let kicked = 0;
  for (const c of Array.from(cloudClients)) {
    if (!c.cloudHouse || c.cloudHouse.ownerId !== ownerId) continue;
    if (c.id !== guestId) continue;
    safeSend(c.ws, { type: 'cloud-house-kicked', ownerId, reason, message: '집 주인이 초대를 취소했거나 내보내서 집 밖으로 나왔어요.' });
    await leaveCloudHouse(c, { reason: 'kicked', quiet: false });
    kicked += 1;
  }
  return kicked;
}

function handleCloudHouseMove(client, msg) {
  if (!client.cloudJoined || !client.cloudHouse) return;
  if (cloudIsKnockedOut(client)) return;
  const x = Number(msg.x);
  const y = Number(msg.y);
  if (!Number.isFinite(x) || !Number.isFinite(y)) return;
  const now = Date.now();
  if (client.cloudLastMoveAt && now - client.cloudLastMoveAt < 25) return;
  client.cloudLastMoveAt = now;
  // 실내 방 경계로 클램프 (강제 진입/벽 통과 방지)
  client.cloudX = Math.max(CLOUD_HOUSE.room.minX, Math.min(CLOUD_HOUSE.room.maxX, x));
  client.cloudY = Math.max(CLOUD_HOUSE.room.minY, Math.min(CLOUD_HOUSE.room.maxY, y));
  cloudHouseBroadcast(client.cloudHouse.ownerId, { type: 'cloud-house-move', id: client.id, x: client.cloudX, y: client.cloudY }, { except: client });
}



function friendRowToFriend(row) {
  return {
    friendId: row.friend_id,
    nickname: row.nickname || '',
    cloudAvatar: row.cloud_avatar || null,
    createdAt: isoString(row.created_at) || new Date().toISOString()
  };
}

async function listFriendsFor(username) {
  if (!username) return [];
  if (db.pool) {
    const res = await dbQuery(
      'SELECT friend_id, nickname, cloud_avatar, created_at FROM friends WHERE username = $1 ORDER BY created_at DESC',
      [username]
    );
    return res.rows.map(friendRowToFriend);
  }
  return Array.from((memoryFriends.get(username) || new Map()).values()).reverse();
}

async function upsertFriendFor(username, friend) {
  if (!username || !friend || !friend.friendId) return null;
  const record = {
    friendId: friend.friendId,
    nickname: friend.nickname || '',
    cloudAvatar: friend.cloudAvatar || null,
    createdAt: new Date().toISOString()
  };
  if (db.pool) {
    const res = await dbQuery(
      `INSERT INTO friends (username, friend_id, nickname, cloud_avatar, created_at)
       VALUES ($1, $2, $3, $4::jsonb, NOW())
       ON CONFLICT (username, friend_id) DO UPDATE SET nickname = EXCLUDED.nickname, cloud_avatar = EXCLUDED.cloud_avatar
       RETURNING friend_id, nickname, cloud_avatar, created_at`,
      [username, record.friendId, record.nickname, record.cloudAvatar ? JSON.stringify(record.cloudAvatar) : null]
    );
    return friendRowToFriend(res.rows[0]);
  }
  if (!memoryFriends.has(username)) memoryFriends.set(username, new Map());
  const map = memoryFriends.get(username);
  const prev = map.get(record.friendId);
  if (prev) record.createdAt = prev.createdAt;
  map.set(record.friendId, record);
  return record;
}

async function deleteFriendFor(username, friendId) {
  if (!username || !friendId) return;
  if (db.pool) {
    await dbQuery('DELETE FROM friends WHERE username = $1 AND friend_id = $2', [username, friendId]);
    return;
  }
  const map = memoryFriends.get(username);
  if (map) map.delete(friendId);
}

async function loadReadState(room, userId) {
  if (!userId) return 0;
  if (db.pool) {
    try {
      const res = await dbQuery('SELECT last_read_seq FROM room_reads WHERE room_code = $1 AND user_id = $2', [room.key, userId]);
      return res.rows[0] ? Number(res.rows[0].last_read_seq) || 0 : 0;
    } catch (err) {
      reportDbError('loadReadState', err);
      return 0;
    }
  }
  return room.reads.get(userId) || 0;
}

async function saveReadState(room, userId, seq) {
  if (!userId) return;
  room.reads.set(userId, Math.max(room.reads.get(userId) || 0, seq));
  if (db.pool) {
    try {
      await dbQuery(
        `INSERT INTO room_reads (room_code, user_id, last_read_seq, updated_at) VALUES ($1, $2, $3, NOW())
         ON CONFLICT (room_code, user_id) DO UPDATE SET last_read_seq = GREATEST(room_reads.last_read_seq, EXCLUDED.last_read_seq), updated_at = NOW()`,
        [room.key, userId, seq]
      );
    } catch (err) {
      reportDbError('saveReadState', err);
    }
  }
}

// Who has actually read up to which seq in this room.
//
// The audience is made of:
//   - logged-in account members (account_rooms for team rooms, plus any acct: rows
//     in room_reads) — being a member does NOT mean they read; their stored
//     last_read_seq only moves when they actually enter the room and send `read`.
//   - sockets currently inside the room (connected right now).
// Guests who already disconnected are not counted as members because their id is
// per-connection; they count again as soon as they re-enter.
async function roomReadStates(room) {
  const map = new Map();
  if (db.pool) {
    try {
      const res = await dbQuery('SELECT user_id, last_read_seq FROM room_reads WHERE room_code = $1', [room.key]);
      for (const row of res.rows) {
        if (String(row.user_id).startsWith('acct:')) map.set(row.user_id, Number(row.last_read_seq) || 0);
      }
    } catch (err) {
      reportDbError('roomReadStates reads', err);
    }
    if (!room.isFree) {
      try {
        const res = await dbQuery('SELECT username FROM account_rooms WHERE room_code = $1', [room.key]);
        for (const row of res.rows) {
          const id = `acct:${row.username}`;
          if (!map.has(id)) map.set(id, 0);
        }
      } catch (err) {
        reportDbError('roomReadStates members', err);
      }
    }
  }
  for (const id of room.members) {
    if (!map.has(id)) map.set(id, 0);
  }
  for (const [uid, seq] of room.reads) {
    if (!String(uid).startsWith('acct:')) continue;
    map.set(uid, Math.max(map.get(uid) || 0, Number(seq) || 0));
  }
  // Live sockets inside the room always override with their in-memory seq.
  for (const c of room.clients) {
    map.set(c.id, Math.max(map.get(c.id) || 0, Number(c.lastReadSeq) || 0));
  }
  return map;
}

async function roomReadsPayload(room) {
  const map = await roomReadStates(room);
  return Array.from(map, ([userId, lastReadSeq]) => ({ userId, lastReadSeq }));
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
    if (room) {
      const seq = Number(row.seq) || 0;
      room.seqCounter = Math.max(room.seqCounter, seq);
      room.history.push({ row, seq });
    }
  }
  const allHistoryIds = [];
  for (const room of rooms.values()) {
    for (const entry of room.history) allHistoryIds.push(entry.row.id);
  }
  let metaMap = new Map();
  try {
    metaMap = await attachmentMetaMap(allHistoryIds);
  } catch (err) {
    reportDbError('load attachments', err);
  }
  for (const room of rooms.values()) {
    room.history = room.history.map((entry) => messageRowToMessage(entry.row, metaMap.get(entry.row.id) || null));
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
      await refreshCloudAdminCache();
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

// Session token sent as `Authorization: Bearer <token>` or `X-Session-Token`.
// Mobile browsers / PWAs / in-app webviews can drop the HttpOnly cookie when
// the app is closed and reopened; the client keeps the token in localStorage
// (when "로그인 상태 유지" is on) and restores the session with it.
function headerSessionToken(req) {
  const headers = req && req.headers ? req.headers : {};
  const auth = typeof headers.authorization === 'string' ? headers.authorization.trim() : '';
  if (auth) {
    const match = /^Bearer\s+(.+)$/i.exec(auth);
    if (match && match[1].trim()) return match[1].trim();
  }
  const alt = headers['x-session-token'];
  if (typeof alt === 'string' && alt.trim()) return alt.trim();
  return '';
}

function sessionTokensFromRequest(req) {
  const cookies = parseCookieHeader(req && req.headers ? req.headers.cookie : '');
  const list = [];
  const cookieToken = cookies[SESSION_COOKIE] || '';
  if (cookieToken) list.push({ token: cookieToken, source: 'cookie' });
  const headerToken = headerSessionToken(req);
  if (headerToken && headerToken !== cookieToken) list.push({ token: headerToken, source: 'header' });
  return list;
}

function sessionTokenFromRequest(req) {
  const candidates = sessionTokensFromRequest(req);
  return candidates.length ? candidates[0].token : '';
}

function isSecureRequest(req) {
  const proto = String((req && req.headers && req.headers['x-forwarded-proto']) || '').split(',')[0].trim();
  return Boolean(req && req.secure) || proto === 'https';
}

// persistent=false issues a browser-session cookie (no Max-Age/Expires) used
// when "로그인 상태 유지" is off: closing the browser ends the login.
function setSessionCookie(req, res, token, options = {}) {
  const persistent = options.persistent !== false;
  const parts = [
    `${SESSION_COOKIE}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax'
  ];
  if (persistent) parts.push(`Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`);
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
    cloudSetAdminCached(record.username, res.rows[0] && res.rows[0].role === 'admin');
    return res.rows[0];
  }
  memoryAccounts.set(username, record);
  cloudSetAdminCached(username, record.role === 'admin');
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
    const updatedRow = res.rows[0] || null;
    if (updatedRow) cloudSetAdminCached(username, updatedRow.role === 'admin');
    return updatedRow;
  }
  const rec = memoryAccounts.get(username);
  if (!rec) return null;
  if (has('nickname')) rec.nickname = String(updates.nickname || '');
  if (has('avatar')) rec.avatar = updates.avatar || null;
  if (has('is_banned')) rec.is_banned = Boolean(updates.is_banned);
  if (has('role')) rec.role = updates.role === 'admin' ? 'admin' : 'user';
  if (has('password')) rec.password_hash = hashPassword(String(updates.password));
  rec.updated_at = new Date().toISOString();
  cloudSetAdminCached(username, rec.role === 'admin');
  return rec;
}

async function createSessionToken(username, options = {}) {
  const remember = options.remember !== false;
  const token = crypto.randomBytes(32).toString('base64url');
  const tokenHash = sha256Hex(token);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();
  if (db.pool) {
    await dbQuery(
      'INSERT INTO sessions (token_hash, username, expires_at, remember) VALUES ($1, $2, $3, $4)',
      [tokenHash, username, expiresAt, remember]
    );
  } else {
    memorySessions.set(tokenHash, { username, expiresAt, remember });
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

// Returns { account, expiresAt, remember, tokenHash } for a valid, unexpired token.
async function findSessionByToken(token) {
  if (!token) return null;
  const tokenHash = sha256Hex(token);
  if (db.pool) {
    const res = await dbQuery(
      `SELECT a.*, s.expires_at AS session_expires_at, s.remember AS session_remember
         FROM sessions s JOIN accounts a ON a.username = s.username
        WHERE s.token_hash = $1 AND s.expires_at > NOW()`,
      [tokenHash]
    );
    const row = res.rows[0];
    if (!row) return null;
    const { session_expires_at: sessionExpiresAt, session_remember: sessionRemember, ...account } = row;
    return { account, expiresAt: sessionExpiresAt, remember: sessionRemember !== false, tokenHash };
  }
  const session = memorySessions.get(tokenHash);
  if (!session) return null;
  if (new Date(session.expiresAt).getTime() <= Date.now()) {
    memorySessions.delete(tokenHash);
    return null;
  }
  const account = memoryAccounts.get(session.username) || null;
  if (!account) return null;
  return { account, expiresAt: session.expiresAt, remember: session.remember !== false, tokenHash };
}

// Extends a session to now + 30 days. Returns the new expiry (ISO string) or null.
async function renewSessionByTokenHash(tokenHash) {
  if (!tokenHash) return null;
  const nextExpiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();
  if (db.pool) {
    const res = await dbQuery(
      'UPDATE sessions SET expires_at = $2 WHERE token_hash = $1 RETURNING expires_at',
      [tokenHash, nextExpiresAt]
    );
    if (!res.rows[0]) return null;
    return isoString(res.rows[0].expires_at) || nextExpiresAt;
  }
  const session = memorySessions.get(tokenHash);
  if (!session) return null;
  session.expiresAt = nextExpiresAt;
  return nextExpiresAt;
}

// Sliding renewal: when under 29 days remain, push the expiry back out to 30 days.
async function slideSessionIfNeeded(found) {
  if (!found) return false;
  const remainingMs = new Date(found.expiresAt).getTime() - Date.now();
  if (!Number.isFinite(remainingMs) || remainingMs >= SESSION_SLIDE_THRESHOLD_MS) return false;
  try {
    const renewed = await renewSessionByTokenHash(found.tokenHash);
    if (renewed) {
      found.expiresAt = renewed;
      return true;
    }
  } catch (err) {
    reportDbError('session slide', err);
  }
  return false;
}

// Session lookup without an HTTP response (WebSocket upgrade, push subscribe):
// still slides the expiry when due, just cannot refresh the cookie.
async function findAccountBySessionToken(token) {
  const found = await findSessionByToken(token);
  if (!found) return null;
  if (found.account && !found.account.is_banned) await slideSessionIfNeeded(found);
  return found.account;
}

// Resolves a logged-in account for an HTTP request: the HttpOnly cookie first,
// then the Authorization: Bearer / X-Session-Token header (cookie lost on
// mobile/PWA reopen). Slides the session when under 29 days remain and sends
// a refreshed Set-Cookie — also whenever the session was restored from the
// header — so a following WebSocket upgrade is authenticated as well.
// Returns { account, token, source, remember, tokenHash } or null.
async function resolveRequestSession(req, res) {
  for (const candidate of sessionTokensFromRequest(req)) {
    let found = null;
    try {
      found = await findSessionByToken(candidate.token);
    } catch (err) {
      reportDbError('session lookup', err);
      return null;
    }
    if (!found) continue;
    const banned = Boolean(found.account && found.account.is_banned);
    const slid = banned ? false : await slideSessionIfNeeded(found);
    if (res && !banned && (slid || candidate.source === 'header')) {
      setSessionCookie(req, res, candidate.token, { persistent: found.remember });
    }
    if (found.account) cloudSetAdminCached(found.account.username, found.account.role === 'admin');
    return {
      account: found.account,
      token: candidate.token,
      source: candidate.source,
      remember: found.remember,
      tokenHash: found.tokenHash
    };
  }
  return null;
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

// "로그인 상태 유지" (default ON). true => 30-day persistent cookie + token in
// the response so the client can keep it in localStorage; false => browser
// session cookie (no Max-Age) and no token returned.
function parseRememberFlag(body) {
  const b = body && typeof body === 'object' ? body : {};
  if (!Object.prototype.hasOwnProperty.call(b, 'remember') || b.remember === undefined || b.remember === null) return true;
  if (typeof b.remember === 'string') {
    return !['0', 'false', 'off', 'no'].includes(b.remember.trim().toLowerCase());
  }
  return Boolean(b.remember);
}

// ---------------------------------------------------------------------------
// HTTP API — accounts & sessions
// ---------------------------------------------------------------------------
app.get('/api/auth/me', async (req, res, next) => {
  try {
    const session = await resolveRequestSession(req, res);
    const account = session ? session.account : null;
    if (!account) return res.json({ ok: true, account: null });
    if (account.is_banned) {
      try { await deleteSessionToken(session.token); } catch (_) { /* ignore */ }
      clearSessionCookie(req, res);
      return res.json({ ok: true, account: null, code: 'account_banned' });
    }
    res.json({
      ok: true,
      account: publicAccount(account),
      remember: session.remember,
      sessionSource: session.source
    });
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

    const remember = parseRememberFlag(req.body);
    const token = await createSessionToken(username, { remember });
    setSessionCookie(req, res, token, { persistent: remember });
    res.status(201).json({
      ok: true,
      account: publicAccount(account),
      remember,
      token: remember ? token : null
    });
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

    const remember = parseRememberFlag(req.body);
    const token = await createSessionToken(username, { remember });
    setSessionCookie(req, res, token, { persistent: remember });
    res.json({
      ok: true,
      account: publicAccount(account),
      remember,
      token: remember ? token : null
    });
  } catch (err) {
    if (res.headersSent) return;
    if (db.pool) return storageUnavailable(res, 'login', err);
    next(err);
  }
});

app.post('/api/auth/logout', async (req, res) => {
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const rawSub = body.subscription && typeof body.subscription === 'object' ? body.subscription : body;
  const endpointRaw = typeof rawSub.endpoint === 'string'
    ? rawSub.endpoint.trim()
    : (typeof body.endpoint === 'string' ? body.endpoint.trim() : '');
  let account = null;
  try { account = await accountFromSessionRequest(req); } catch (_) { account = null; }
  try {
    // Delete every session token presented (cookie and/or Authorization header).
    for (const candidate of sessionTokensFromRequest(req)) {
      await deleteSessionToken(candidate.token);
    }
  } catch (err) {
    reportDbError('logout', err);
  }
  // v3.8.1: logged-out browsers must stop receiving pushes. Remove the endpoint
  // this browser reported (only when it belongs to the account), otherwise every
  // subscription bound to the account.
  let pushRemoved = 0;
  try {
    if (account) {
      const accountId = `acct:${account.username}`;
      let removedEndpoint = false;
      if (isValidPushEndpoint(endpointRaw)) {
        const rec = await getPushSubscription(endpointRaw);
        if (rec && (!rec.accountId || rec.accountId === accountId)) {
          removedEndpoint = await deletePushSubscription(endpointRaw);
        }
      }
      if (removedEndpoint) pushRemoved = 1;
      else pushRemoved = await deletePushSubscriptionsForAccount(accountId);
    } else if (isValidPushEndpoint(endpointRaw)) {
      if (await deletePushSubscription(endpointRaw)) pushRemoved = 1;
    }
  } catch (err) {
    reportDbError('logout push cleanup', err);
  }
  clearSessionCookie(req, res);
  res.json({ ok: true, pushRemoved });
});

app.patch('/api/auth/profile', async (req, res, next) => {
  try {
    const session = await resolveRequestSession(req, res);
    const account = session ? session.account : null;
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
    if (!sessionTokensFromRequest(req).length) return res.status(401).json({ ok: false, code: 'login_required', error: '관리자 로그인이 필요해요.' });
    const session = await resolveRequestSession(req, res);
    const account = session ? session.account : null;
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
    push: { enabled: pushConfigured() },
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
    cloudOnlineCount: cloudClients.size,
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

  // Creating a team room counts as joining it for logged-in accounts.
  let membershipUser = null;
  try {
    const session = await resolveRequestSession(req, res);
    const account = session ? session.account : null;
    if (account && !account.is_banned) {
      membershipUser = account.username;
      await addAccountRoom(account.username, code);
    }
  } catch (err) {
    reportDbError('room create membership', err);
  }

  res.status(201).json({ ok: true, room: publicRoom(room), membership: Boolean(membershipUser) });
  } catch (err) {
    next(err);
  }
});

// Room list preview (last chat message) used by the side panel.
async function buildRoomListing(room) {
  let lastMessage = null;
  if (db.pool) {
    try {
      const res = await dbQuery(
        `SELECT m.text, m.created_at, a.kind AS attachment_kind, a.file_name
         FROM messages m LEFT JOIN attachments a ON a.message_id = m.id
         WHERE m.room_code = $1 AND m.type = 'chat'
         ORDER BY m.seq DESC LIMIT 1`,
        [room.key]
      );
      if (res.rows[0]) {
        const r = res.rows[0];
        const preview = r.text || (r.attachment_kind === 'image' ? '사진' : r.attachment_kind ? `파일: ${r.file_name || ''}` : '');
        lastMessage = { text: preview, createdAt: isoString(r.created_at) };
      }
    } catch (err) {
      reportDbError('room listing', err);
    }
  } else {
    const m = room.history[room.history.length - 1];
    if (m) {
      const preview = m.text || (m.attachment ? (m.attachment.kind === 'image' ? '사진' : `파일: ${m.attachment.name}`) : '');
      lastMessage = { text: preview, createdAt: m.createdAt };
    }
  }
  return {
    code: room.code,
    room: publicRoom(room),
    lastMessage,
    onlineCount: room.clients.size
  };
}

// Team rooms the logged-in account has joined (and has not explicitly left).
app.get('/api/account/rooms', async (req, res) => {
  try {
    const session = await resolveRequestSession(req, res);
    const account = session ? session.account : null;
    if (!account) return res.status(401).json({ ok: false, code: 'login_required', error: '로그인이 필요해요.' });
    if (account.is_banned) return res.status(403).json({ ok: false, code: 'account_banned', error: '차단된 계정이에요.' });
    const codes = await listAccountRoomCodes(account.username);
    const roomsOut = [];
    const missing = [];
    for (const code of codes) {
      const room = rooms.get(code);
      if (!room || room.isFree) {
        missing.push(code);
        continue;
      }
      roomsOut.push(await buildRoomListing(room));
    }
    const freeRoom = rooms.get(FREE_ROOM_KEY);
    res.json({ ok: true, free: freeRoom ? await buildRoomListing(freeRoom) : null, rooms: roomsOut, missing });
  } catch (err) {
    storageUnavailable(res, 'account rooms', err);
  }
});

// Explicit leave over HTTP (fallback when the WebSocket is not connected).
app.post('/api/account/rooms/:code/leave', async (req, res) => {
  try {
    const session = await resolveRequestSession(req, res);
    const account = session ? session.account : null;
    if (!account) return res.status(401).json({ ok: false, code: 'login_required', error: '로그인이 필요해요.' });
    const code = String(req.params.code || '').trim().toUpperCase();
    if (!CODE_PATTERN.test(code)) {
      return res.status(400).json({ ok: false, code: 'invalid_code', error: '팀 코드는 영문 대문자와 숫자 6자리예요.' });
    }
    await removeAccountRoom(account.username, code);
    res.json({ ok: true, code });
  } catch (err) {
    storageUnavailable(res, 'account room leave', err);
  }
});

// Guest room list: resolve the team codes kept in localStorage.
app.post('/api/rooms/browse', async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const rawCodes = Array.isArray(body.codes) ? body.codes : [];
    const codes = [];
    for (const raw of rawCodes.slice(0, MAX_BROWSE_CODES)) {
      const code = String(raw || '').trim().toUpperCase();
      if (CODE_PATTERN.test(code) && !codes.includes(code)) codes.push(code);
    }
    const roomsOut = [];
    const missing = [];
    for (const code of codes) {
      const room = rooms.get(code);
      if (!room || room.isFree) {
        missing.push(code);
        continue;
      }
      roomsOut.push(await buildRoomListing(room));
    }
    const freeRoom = rooms.get(FREE_ROOM_KEY);
    res.json({ ok: true, free: freeRoom ? await buildRoomListing(freeRoom) : null, rooms: roomsOut, missing });
  } catch (err) {
    storageUnavailable(res, 'rooms browse', err);
  }
});

function cleanAttachmentName(raw) {
  let name = typeof raw === 'string' ? raw : '';
  name = name.replace(/[\u0000-\u001f\u007f<>"\\/]+/g, ' ').replace(/\s{2,}/g, ' ').trim();
  if (!name) name = 'attachment';
  if (Array.from(name).length > MAX_ATTACHMENT_NAME_LENGTH) {
    name = Array.from(name).slice(0, MAX_ATTACHMENT_NAME_LENGTH).join('');
  }
  return name;
}

// Upload an image or file attachment as a chat message (base64 JSON body).
app.post('/api/attachments', largeJsonParser, async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const roomRaw = typeof body.room === 'string' ? body.room.trim() : '';
    const roomKey = !roomRaw || roomRaw.toLowerCase() === FREE_ROOM_KEY ? FREE_ROOM_KEY : roomRaw.toUpperCase();
    const room = rooms.get(roomKey);
    if (!room) return res.status(404).json({ ok: false, code: 'room_not_found', error: '채팅방을 찾을 수 없어요.' });

    const senderId = typeof body.senderId === 'string' ? body.senderId : '';
    const uploadToken = typeof body.uploadToken === 'string' ? body.uploadToken : '';
    const client = Array.from(room.clients).find((c) => c.joined && c.id === senderId && c.uploadToken === uploadToken);
    if (!client || client.ws.readyState !== client.ws.OPEN) {
      return res.status(403).json({ ok: false, code: 'not_in_room', error: '채팅방에 접속한 상태에서만 첨부할 수 있어요.' });
    }
    if (client.account && client.account.is_banned) {
      return res.status(403).json({ ok: false, code: 'account_banned', error: '차단된 계정이라 메시지를 보낼 수 없어요.' });
    }

    const now = Date.now();
    client.recentMessages = (client.recentMessages || []).filter((t) => now - t < RATE_WINDOW_MS);
    if (client.recentMessages.length >= RATE_MAX_MESSAGES) {
      return res.status(429).json({ ok: false, code: 'rate_limited', error: '메시지를 너무 빠르게 보내고 있어요. 잠시 후 다시 시도해 주세요.' });
    }

    const text = typeof body.text === 'string' ? body.text.replace(/\r/g, '').trim() : '';
    if (text.length > MAX_MESSAGE_LENGTH) {
      return res.status(400).json({ ok: false, code: 'message_too_long', error: `메시지는 ${MAX_MESSAGE_LENGTH}자 이하로 입력해 주세요.` });
    }

    const kind = body.kind === 'file' ? 'file' : 'image';
    const name = cleanAttachmentName(body.name);
    const mime = typeof body.mime === 'string' ? body.mime.trim().toLowerCase().slice(0, 100) : '';
    let base64 = typeof body.data === 'string' ? body.data : '';
    if (base64.startsWith('data:')) {
      const comma = base64.indexOf(',');
      base64 = comma >= 0 ? base64.slice(comma + 1) : '';
    }
    base64 = base64.replace(/\s+/g, '');
    if (!base64 || base64.length % 4 === 1 || !/^[A-Za-z0-9+/]+={0,2}$/.test(base64)) {
      return res.status(400).json({ ok: false, code: 'invalid_attachment', error: '첨부 파일 내용이 올바르지 않아요.' });
    }
    const data = Buffer.from(base64, 'base64');
    if (!data.length) {
      return res.status(400).json({ ok: false, code: 'invalid_attachment', error: '빈 파일은 첨부할 수 없어요.' });
    }
    if (kind === 'image') {
      if (!/^image\/(png|jpeg|jpg|webp|gif)$/.test(mime)) {
        return res.status(400).json({ ok: false, code: 'invalid_image_type', error: '사진은 PNG·JPEG·WebP·GIF 형식만 첨부할 수 있어요.' });
      }
      if (data.length > MAX_IMAGE_BYTES) {
        return res.status(413).json({ ok: false, code: 'image_too_large', error: '사진은 3MB 이하만 첨부할 수 있어요.' });
      }
    } else if (data.length > MAX_FILE_BYTES) {
      return res.status(413).json({ ok: false, code: 'file_too_large', error: '파일은 2MB 이하만 첨부할 수 있어요.' });
    }

    client.recentMessages.push(now);

    const message = {
      id: crypto.randomUUID(),
      senderId: client.id,
      nickname: client.nickname,
      avatar: client.avatar || null,
      text,
      createdAt: new Date(now).toISOString(),
      reply_to: buildReplySummary(room, body.replyTo),
      reactions: {},
      editedAt: null
    };
    const attachmentRecord = {
      id: crypto.randomUUID(),
      messageId: message.id,
      roomCode: room.key,
      kind,
      name,
      mime: kind === 'image' ? mime : (mime || 'application/octet-stream'),
      size: data.length,
      data
    };
    message.attachment = { id: attachmentRecord.id, kind, name, mime: attachmentRecord.mime, size: data.length };

    const dbSeq = await saveMessage(room.key, message, 'chat');
    if (db.pool) {
      try {
        await saveAttachmentRow(attachmentRecord);
      } catch (err) {
        reportDbError('saveAttachment', err);
        try { await dbQuery('DELETE FROM messages WHERE id = $1', [message.id]); } catch (_) { /* ignore */ }
        return storageUnavailable(res, 'attachment upload', err);
      }
    } else {
      memoryAttachments.set(attachmentRecord.id, attachmentRecord);
    }

    message.seq = dbSeq != null ? dbSeq : nextRoomSeq(room);
    room.seqCounter = Math.max(room.seqCounter, message.seq);
    room.history.push(message);
    if (room.history.length > MAX_HISTORY) room.history.splice(0, room.history.length - MAX_HISTORY);
    room.messageCount += 1;
    totalMessages += 1;

    client.lastReadSeq = Math.max(client.lastReadSeq || 0, message.seq);
    await saveReadState(room, client.id, client.lastReadSeq);

    broadcast(room, { type: 'message', message });
    broadcast(room, { type: 'read-update', room: room.key, userId: client.id, lastReadSeq: client.lastReadSeq });
    notifyRoomSubscribers(room, message);
    dispatchPushForMessage(room, message, client).catch(() => {});
    res.status(201).json({ ok: true, message });
  } catch (err) {
    storageUnavailable(res, 'attachment upload', err);
  }
});

// Serve an attachment (images inline, other files as a download).
app.get('/api/attachments/:id', async (req, res) => {
  try {
    const id = String(req.params.id || '').trim();
    if (!ATTACHMENT_ID_PATTERN.test(id)) {
      return res.status(400).json({ ok: false, code: 'invalid_attachment_id', error: '첨부 주소가 올바르지 않아요.' });
    }
    const rec = await getAttachmentRecord(id);
    if (!rec) {
      return res.status(404).json({ ok: false, code: 'attachment_not_found', error: '첨부 파일을 찾을 수 없어요.' });
    }
    const buf = Buffer.isBuffer(rec.data) ? rec.data : Buffer.from(rec.data || '');
    const filename = rec.file_name || rec.name || 'file';
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'private, max-age=3600');
    if (rec.kind === 'image') {
      res.setHeader('Content-Type', rec.mime || 'application/octet-stream');
      res.setHeader('Content-Disposition', `inline; filename*=UTF-8''${encodeURIComponent(filename)}`);
    } else {
      res.setHeader('Content-Type', 'application/octet-stream');
      res.setHeader('Content-Disposition', `attachment; filename*=UTF-8''${encodeURIComponent(filename)}`);
    }
    res.setHeader('Content-Length', String(buf.length));
    res.send(buf);
  } catch (err) {
    storageUnavailable(res, 'attachment fetch', err);
  }
});

// ---------------------------------------------------------------------------
// HTTP API — 구름 공간 (Cloud Space) & friends
// ---------------------------------------------------------------------------
app.get('/api/cloud/info', (req, res) => {
  pruneCloudBubbles();
  res.json({
    ok: true,
    world: CLOUD_WORLD,
    center: CLOUD_CITY_CENTER,
    maxFloor: CLOUD_CITY_FLOORS,
    floors: CLOUD_FLOORS,
    hearingRadius: CLOUD_HEARING_RADIUS,
    arena: { ...CLOUD_ARENA },
    fight: cloudFightPublic(),
    count: cloudClients.size,
    participants: cloudParticipantsList(),
    bubbles: cloudBubbles.slice(-MAX_CLOUD_BUBBLE_LOG)
  });
});

app.get('/api/cloud/catalog', (req, res) => {
  res.json({ ok: true, catalog: cloudCatalog() });
});

// v4.0 · 구름 도시 경제 API — citizens, work(luck), buy, equip, use-item, tier-up, floor
async function requireCloudAccount(req, res) {
  const session = await resolveRequestSession(req, res);
  const account = session ? session.account : null;
  if (!account) {
    res.status(401).json({ ok: false, code: 'login_required', error: '로그인하면 구름 도시 경제 활동을 할 수 있어요.' });
    return null;
  }
  if (account.is_banned) {
    res.status(403).json({ ok: false, code: 'account_banned', error: '차단된 계정이에요.' });
    return null;
  }
  return account;
}

app.get('/api/cloud/citizen', async (req, res, next) => {
  try {
    const session = await resolveRequestSession(req, res);
    const account = session ? session.account : null;
    if (!account) {
      return res.json({ ok: true, guest: true, citizen: { ...publicCitizen(defaultCitizen(), null), accountId: null, guest: true } });
    }
    if (account.is_banned) return res.status(403).json({ ok: false, code: 'account_banned', error: '차단된 계정이에요.' });
    const citizen = await loadCitizenFor(account.username);
    res.json({ ok: true, guest: false, citizen: publicCitizen(citizen, account.username) });
  } catch (err) {
    if (res.headersSent) return;
    if (db.pool) return storageUnavailable(res, 'citizen load', err);
    next(err);
  }
});

// v4.1.0 · 앉아서 근무하기 — 일터 의자에 앉아 1시간(10초) / 2시간(20초) / 3시간(30초) 근무
// 보상 = 직업 시급(base) × 근무 시간 × 층 배율 × 운(Luck) × 음식/부적 버프 (+ 보너스 × 층 배율)
function cloudWorkSettlement({ job, floorInfo, hours, luck, buffMult }) {
  const base = job.base;
  const amount = Math.round(base * hours * floorInfo.payMult * luck.mult * buffMult);
  const bonus = Math.round(luck.bonus * floorInfo.payMult);
  return { base, amount, bonus, total: amount + bonus };
}

app.get('/api/cloud/work/status', async (req, res, next) => {
  try {
    const account = await requireCloudAccount(req, res);
    if (!account) return;
    const session = cloudWorkSessions.get(account.username) || null;
    res.json({ ok: true, workSession: publicWorkSession(session), now: Date.now(), gameHourMs: CLOUD_GAME_HOUR_MS });
  } catch (err) {
    if (res.headersSent) return;
    if (db.pool) return storageUnavailable(res, 'cloud work status', err);
    next(err);
  }
});

app.post('/api/cloud/work/start', async (req, res, next) => {
  try {
    const account = await requireCloudAccount(req, res);
    if (!account) return;
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const job = typeof body.job === 'string' ? CLOUD_JOBS[body.job] : null;
    if (!job) return res.status(404).json({ ok: false, code: 'unknown_job', error: '그런 일터는 없어요.' });
    const hours = Number(body.hours);
    if (!Number.isInteger(hours) || !CLOUD_WORK_HOUR_OPTIONS.includes(hours)) {
      return res.status(400).json({ ok: false, code: 'invalid_hours', error: '근무 시간은 1시간(10초) ~ 12시간(120초) 사이에서 골라 주세요.' });
    }
    const seatId = typeof body.seatId === 'string' ? body.seatId.slice(0, 48) : '';
    if (!workSeatMatchesJob(job, seatId)) {
      return res.status(400).json({ ok: false, code: 'invalid_work_seat', error: '그 일터의 업무용 의자에 앉아서 시작해야 해요.' });
    }
    const now = Date.now();
    const out = await withCitizenLock(account.username, async () => {
      const existing = cloudWorkSessions.get(account.username);
      if (existing) {
        if (now < existing.endsAt) {
          return { status: 409, body: { ok: false, code: 'work_in_progress', error: `이미 ${existing.jobName}에서 근무 중이에요. 근무가 끝나면 급여를 받아요.`, workSession: publicWorkSession(existing), remainingMs: existing.endsAt - now } };
        }
        return { status: 400, body: { ok: false, code: 'work_claim_first', error: '끝난 근무의 급여를 먼저 받아 주세요.', workSession: publicWorkSession(existing) } };
      }
      const citizen = await loadCitizenFor(account.username);
      if (citizen.currentFloor !== job.floor) {
        return { status: 400, body: { ok: false, code: 'job_wrong_floor', error: `${job.name}은(는) ${job.floor}층에 있어요. ${job.floor}층으로 이동해 주세요.`, requiredFloor: job.floor } };
      }
      const energyCost = job.energy * hours;
      if (citizen.energy < energyCost) {
        return { status: 400, body: { ok: false, code: 'insufficient_energy', error: `기운이 부족해요. (필요 ${energyCost}, 지금 ${citizen.energy}) 음식을 먹거나 집에서 쉬어요.`, energy: citizen.energy, required: energyCost } };
      }
      citizen.energy = Math.max(0, citizen.energy - energyCost);
      // v4.3.0: 근무 중에는 자연 기운 회복이 멈춥니다 (근무 시작 시각부터 정지)
      citizen.energyRegenAt = now;
      await saveCitizenFor(account.username, citizen, { skipRegen: true });
      const session = {
        id: crypto.randomUUID(), username: account.username, jobId: job.id, jobName: job.name, seatId,
        hours, floor: job.floor, startedAt: now, endsAt: now + hours * CLOUD_GAME_HOUR_MS, energyCost
      };
      cloudWorkSessions.set(account.username, session);
      return { status: 200, body: { ok: true, workSession: publicWorkSession(session), citizen: publicCitizen(citizen, account.username), now, gameHourMs: CLOUD_GAME_HOUR_MS } };
    });
    if (out.status === 200) broadcastWorkFor(account.username, cloudWorkSessions.get(account.username));
    res.status(out.status).json(out.body);
  } catch (err) {
    if (res.headersSent) return;
    if (db.pool) return storageUnavailable(res, 'cloud work start', err);
    next(err);
  }
});

app.post('/api/cloud/work/finish', async (req, res, next) => {
  try {
    const account = await requireCloudAccount(req, res);
    if (!account) return;
    const now = Date.now();
    const out = await withCitizenLock(account.username, async () => {
      const session = cloudWorkSessions.get(account.username);
      if (!session) return { status: 404, body: { ok: false, code: 'no_work_session', error: '진행 중인 근무가 없어요.' } };
      if (now < session.endsAt) {
        return { status: 400, body: { ok: false, code: 'work_not_done', error: `아직 근무 중이에요. ${Math.ceil((session.endsAt - now) / 1000)}초 남았어요.`, remainingMs: session.endsAt - now, workSession: publicWorkSession(session) } };
      }
      if (now > session.endsAt + CLOUD_WORK_CLAIM_GRACE_MS) {
        cloudWorkSessions.delete(account.username);
        return { status: 410, body: { ok: false, code: 'work_expired', error: '근무가 끝난 지 너무 오래되어 급여를 받을 수 없어요.' } };
      }
      const job = CLOUD_JOBS[session.jobId];
      const citizen = await loadCitizenFor(account.username);
      const floorInfo = floorConfigOf(session.floor);
      const buffs = citizen.equipped.buffs;
      const charmActive = buffs.charmUses > 0 && buffs.charm > 0;
      const luck = rollCloudLuck(charmActive ? buffs.charm : 0);
      if (charmActive) {
        buffs.charmUses = Math.max(0, buffs.charmUses - 1);
        if (buffs.charmUses === 0) buffs.charm = 0;
      }
      const buffActive = buffs.workUses > 0 && buffs.workMult > 1;
      const buffMult = buffActive ? buffs.workMult : 1;
      if (buffActive) {
        buffs.workUses = Math.max(0, buffs.workUses - 1);
        if (buffs.workUses === 0) buffs.workMult = 1;
      }
      const settled = cloudWorkSettlement({ job, floorInfo, hours: session.hours, luck, buffMult });
      citizen.coins += settled.total;
      citizen.totalEarned += settled.total;
      await saveCitizenFor(account.username, citizen);
      cloudWorkSessions.delete(account.username);
      return {
        status: 200,
        body: {
          ok: true,
          result: {
            sessionId: session.id, job: job.id, jobName: job.name, floor: session.floor, floorMult: floorInfo.payMult, hours: session.hours,
            base: settled.base, luck: { id: luck.id, label: luck.label, mult: luck.mult, bonus: luck.bonus, message: luck.message },
            buffMult, buffUsed: buffActive, charmUsed: charmActive,
            amount: settled.amount, bonus: settled.bonus, total: settled.total,
            energyCost: session.energyCost, workedMs: session.endsAt - session.startedAt
          },
          citizen: publicCitizen(citizen, account.username)
        }
      };
    });
    if (out.status === 200) broadcastWorkFor(account.username, null);
    res.status(out.status).json(out.body);
  } catch (err) {
    if (res.headersSent) return;
    if (db.pool) return storageUnavailable(res, 'cloud work finish', err);
    next(err);
  }
});

app.post('/api/cloud/work/cancel', async (req, res, next) => {
  try {
    const account = await requireCloudAccount(req, res);
    if (!account) return;
    const out = await withCitizenLock(account.username, async () => {
      const session = cloudWorkSessions.get(account.username) || null;
      if (session) cloudWorkSessions.delete(account.username);
      return { canceled: Boolean(session), jobId: session ? session.jobId : null };
    });
    broadcastWorkFor(account.username, null);
    res.json({ ok: true, canceled: out.canceled, jobId: out.jobId, paid: 0, workSession: null });
  } catch (err) {
    if (res.headersSent) return;
    if (db.pool) return storageUnavailable(res, 'cloud work cancel', err);
    next(err);
  }
});

app.post('/api/cloud/buy', handleCloudBuy);
// v4.3.0: 무기 매장 구매 별칭 경로 (같은 핸들러)
app.post('/api/cloud/shop/buy', handleCloudBuy);
async function handleCloudBuy(req, res, next) {
  try {
    const account = await requireCloudAccount(req, res);
    if (!account) return;
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const item = typeof body.itemId === 'string' ? CLOUD_ITEMS[body.itemId] : null;
    if (!item) return res.status(404).json({ ok: false, code: 'unknown_item', error: '그런 상품은 없어요.' });
    const unique = item.kind === 'accessory' || item.kind === 'vehicle' || item.kind === 'home' || item.kind === 'weapon' || item.kind === 'skin';
    const qty = unique ? 1 : Math.max(1, Math.min(20, Math.floor(Number(body.qty) || 1)));
    const citizen = await loadCitizenFor(account.username);
    // v4.3.0: 무기 매장은 2층 이상에서만 이용할 수 있어요 (1층 무효)
    if (item.kind === 'weapon' && citizen.currentFloor < CLOUD_WEAPON_MIN_FLOOR) {
      return res.status(403).json({ ok: false, code: 'floor_restricted', error: '무기 매장은 2층 이상에서만 이용할 수 있어요.', requiredFloor: CLOUD_WEAPON_MIN_FLOOR, currentFloor: citizen.currentFloor });
    }
    // v4.4.0: 6층 전용 상품(초고가 음식·저택·스킨)은 6층에서만 구매할 수 있어요.
    if (item.minFloor && citizen.currentFloor < item.minFloor) {
      return res.status(403).json({ ok: false, code: 'floor_restricted', error: `${item.name}은(는) ${item.minFloor}층에서만 살 수 있어요.`, requiredFloor: item.minFloor, currentFloor: citizen.currentFloor });
    }
    if (item.minTier && citizen.tier < item.minTier) {
      return res.status(403).json({ ok: false, code: 'tier_locked', error: `${item.name}은(는) ${item.minTier}층 계급부터 살 수 있어요.`, requiredTier: item.minTier });
    }
    if (unique && ownedQty(citizen, item.id) > 0) {
      return res.status(409).json({ ok: false, code: 'already_owned', error: '이미 가지고 있는 상품이에요.' });
    }
    const cost = item.price * qty;
    const adminUnlimited = cloudIsAdminAccount(account);
    if (!adminUnlimited && citizen.coins < cost) {
      return res.status(400).json({ ok: false, code: 'insufficient_coins', error: `원이 부족해요. (필요 ${formatWon(cost)}, 보유 ${formatWon(citizen.coins)})`, coins: citizen.coins, cost });
    }
    if (!adminUnlimited) citizen.coins -= cost;
    addOwned(citizen, item.id, qty);
    await saveCitizenFor(account.username, citizen);
    res.json({ ok: true, item: { ...item }, qty, cost, adminUnlimited, citizen: publicCitizen(citizen, account.username) });
  } catch (err) {
    if (res.headersSent) return;
    if (db.pool) return storageUnavailable(res, 'cloud buy', err);
    next(err);
  }
}

app.post('/api/cloud/equip', async (req, res, next) => {
  try {
    const account = await requireCloudAccount(req, res);
    if (!account) return;
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const type = body.type === 'accessory' || body.type === 'vehicle' || body.type === 'home' || body.type === 'weapon' || body.type === 'skin' ? body.type : null;
    if (!type) return res.status(400).json({ ok: false, code: 'invalid_equip_type', error: '장착 종류가 올바르지 않아요.' });
    const itemId = body.itemId == null || body.itemId === '' ? null : String(body.itemId);
    const citizen = await loadCitizenFor(account.username);
    // v4.3.0: 무기는 2층 이상에서만 장착할 수 있어요 (1층 무효)
    if (type === 'weapon' && itemId !== null && citizen.currentFloor < CLOUD_WEAPON_MIN_FLOOR) {
      return res.status(403).json({ ok: false, code: 'floor_restricted', error: '무기는 2층 이상에서만 장착할 수 있어요.', requiredFloor: CLOUD_WEAPON_MIN_FLOOR, currentFloor: citizen.currentFloor });
    }
    if (type === 'accessory') {
      if (itemId === null) {
        citizen.equipped.accessories = [];
      } else {
        const item = CLOUD_ITEMS[itemId];
        if (!item || item.kind !== 'accessory') return res.status(400).json({ ok: false, code: 'invalid_item', error: '악세서리가 아니에요.' });
        if (ownedQty(citizen, itemId) <= 0) return res.status(403).json({ ok: false, code: 'not_owned', error: '아직 가지고 있지 않은 악세서리예요.' });
        const list = citizen.equipped.accessories;
        const idx = list.indexOf(itemId);
        if (idx >= 0) list.splice(idx, 1);
        else {
          if (list.length >= 4) return res.status(400).json({ ok: false, code: 'accessory_limit', error: '악세서리는 한 번에 4개까지 착용할 수 있어요.' });
          list.push(itemId);
        }
      }
    } else if (type === 'vehicle') {
      if (itemId !== null) {
        const item = CLOUD_ITEMS[itemId];
        if (!item || item.kind !== 'vehicle') return res.status(400).json({ ok: false, code: 'invalid_item', error: '자동차가 아니에요.' });
        if (ownedQty(citizen, itemId) <= 0) return res.status(403).json({ ok: false, code: 'not_owned', error: '아직 사지 않은 자동차예요.' });
      }
      citizen.equipped.vehicle = itemId;
    } else if (type === 'weapon') {
      if (itemId !== null) {
        const item = CLOUD_ITEMS[itemId];
        if (!item || item.kind !== 'weapon') return res.status(400).json({ ok: false, code: 'invalid_item', error: '무기가 아니에요.' });
        if (ownedQty(citizen, itemId) <= 0) return res.status(403).json({ ok: false, code: 'not_owned', error: '아직 사지 않은 무기예요.' });
      }
      citizen.equipped.weapon = itemId;
    } else if (type === 'skin') {
      // v4.4.0: 6층 전용 화려한 스킨 장착 (한 번에 1개)
      if (itemId !== null) {
        const item = CLOUD_ITEMS[itemId];
        if (!item || item.kind !== 'skin') return res.status(400).json({ ok: false, code: 'invalid_item', error: '스킨이 아니에요.' });
        if (ownedQty(citizen, itemId) <= 0) return res.status(403).json({ ok: false, code: 'not_owned', error: '아직 사지 않은 스킨이에요.' });
      }
      citizen.equipped.skin = itemId;
    } else {
      if (itemId !== null) {
        const item = CLOUD_ITEMS[itemId];
        if (!item || item.kind !== 'home') return res.status(400).json({ ok: false, code: 'invalid_item', error: '집이 아니에요.' });
        if (ownedQty(citizen, itemId) <= 0) return res.status(403).json({ ok: false, code: 'not_owned', error: '아직 사지 않은 집이에요.' });
      }
      citizen.equipped.home = itemId;
    }
    await saveCitizenFor(account.username, citizen);
    applyCitizenToLiveClients(account.username, citizen);
    res.json({ ok: true, type, itemId, equipped: citizen.equipped, citizen: publicCitizen(citizen, account.username) });
  } catch (err) {
    if (res.headersSent) return;
    if (db.pool) return storageUnavailable(res, 'cloud equip', err);
    next(err);
  }
});

app.post('/api/cloud/use-item', async (req, res, next) => {
  try {
    const account = await requireCloudAccount(req, res);
    if (!account) return;
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const citizen = await loadCitizenFor(account.username);
    if (body.rest === true) {
      if (!citizen.equipped.home) return res.status(400).json({ ok: false, code: 'no_home', error: '먼저 내 집을 마련해야 쉴 수 있어요.' });
      const now = Date.now();
      const last = cloudRestCooldowns.get(account.username) || 0;
      if (now - last < CLOUD_REST_COOLDOWN_MS) {
        return res.status(429).json({ ok: false, code: 'rest_cooldown', retryAfterMs: CLOUD_REST_COOLDOWN_MS - (now - last), error: '조금만 더 휴식한 뒤 다시 쉬어요.' });
      }
      const before = citizen.energy;
      citizen.energy = CLOUD_ENERGY_MAX;
      citizen.energyRegenAt = now;
      await saveCitizenFor(account.username, citizen, { skipRegen: true });
      cloudRestCooldowns.set(account.username, now);
      return res.json({ ok: true, rested: true, home: citizen.equipped.home, energyGained: citizen.energy - before, citizen: publicCitizen(citizen, account.username) });
    }
    const item = typeof body.itemId === 'string' ? CLOUD_ITEMS[body.itemId] : null;
    if (!item) return res.status(404).json({ ok: false, code: 'unknown_item', error: '그런 아이템은 없어요.' });
    if (item.kind === 'accessory' || item.kind === 'vehicle' || item.kind === 'home' || item.kind === 'weapon' || item.kind === 'skin') {
      return res.status(400).json({ ok: false, code: 'not_usable', error: '이 아이템은 사용하는 대신 장착할 수 있어요.' });
    }
    if (ownedQty(citizen, item.id) <= 0) return res.status(400).json({ ok: false, code: 'not_owned', error: '가지고 있지 않은 아이템이에요.' });
    const before = citizen.energy;
    if (item.energy) citizen.energy = Math.min(CLOUD_ENERGY_MAX, citizen.energy + item.energy);
    const buffs = citizen.equipped.buffs;
    if (item.workMult && item.workUses) {
      buffs.workMult = Math.max(buffs.workMult || 1, item.workMult);
      buffs.workUses = Math.min(CLOUD_WORK_BUFF_MAX_USES, (buffs.workUses || 0) + item.workUses);
    }
    if (item.charm && item.charmUses) {
      buffs.charm = Math.max(buffs.charm || 0, item.charm);
      buffs.charmUses = Math.min(CLOUD_CHARM_MAX_USES, (buffs.charmUses || 0) + item.charmUses);
    }
    removeOwnedOne(citizen, item.id);
    await saveCitizenFor(account.username, citizen);
    res.json({ ok: true, used: item.id, name: item.name, energyGained: citizen.energy - before, citizen: publicCitizen(citizen, account.username) });
  } catch (err) {
    if (res.headersSent) return;
    if (db.pool) return storageUnavailable(res, 'cloud use-item', err);
    next(err);
  }
});

app.post('/api/cloud/tier-up', async (req, res, next) => {
  try {
    const account = await requireCloudAccount(req, res);
    if (!account) return;
    const citizen = await loadCitizenFor(account.username);
    if (citizen.tier >= CLOUD_MAX_TIER) {
      return res.status(400).json({ ok: false, code: 'max_tier', error: '이미 최고 계급(5층 귀족)이에요.' });
    }
    const need = CLOUD_TIER_THRESHOLDS[citizen.tier + 1];
    if (citizen.totalEarned < need) {
      return res.status(400).json({ ok: false, code: 'not_enough_earned', error: `${citizen.tier + 1}층으로 승급하려면 누적 수익 ${formatWon(need)}이 필요해요. (지금 ${formatWon(citizen.totalEarned)})`, required: need, totalEarned: citizen.totalEarned });
    }
    const prevTier = citizen.tier;
    citizen.tier += 1;
    citizen.currentFloor = citizen.tier;
    await saveCitizenFor(account.username, citizen);
    applyCitizenToLiveClients(account.username, citizen);
    cloudBroadcastFloor(citizen.currentFloor, { type: 'cloud-tier', id: citizenAccountId(account.username), tier: citizen.tier });
    if (citizen.tier >= CLOUD_VAULT.ownerTier) { try { await ensureCloudVaultFor(citizenAccountId(account.username)); broadcastVaultState(); } catch (_) {} }
    res.json({ ok: true, tier: citizen.tier, unlockedFloor: citizen.tier, floor: citizen.currentFloor, unlockedFloors: publicCitizen(citizen, account.username).unlockedFloors, citizen: publicCitizen(citizen, account.username), previousTier: prevTier });
  } catch (err) {
    if (res.headersSent) return;
    if (db.pool) return storageUnavailable(res, 'cloud tier-up', err);
    next(err);
  }
});

app.post('/api/cloud/floor', async (req, res, next) => {
  try {
    const account = await requireCloudAccount(req, res);
    if (!account) return;
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const floor = Number(body.floor);
    if (!Number.isInteger(floor) || floor < 1 || floor > CLOUD_CITY_FLOORS) {
      return res.status(400).json({ ok: false, code: 'invalid_floor', error: `층은 1~${CLOUD_CITY_FLOORS} 사이여야 해요.` });
    }
    const citizen = await loadCitizenFor(account.username);
    // v5.0.0: 6·7층은 tier>=2, 8층은 tier>=3 (그 외 1<=floor<=tier)
    const deny = cloudFloorDeny(citizen.tier, floor);
    if (deny) {
      return res.status(deny.code === 'floor_restricted' ? 403 : 403).json({ ...deny, ok: false, error: deny.message, tier: citizen.tier, floor });
    }
    citizen.currentFloor = floor;
    await saveCitizenFor(account.username, citizen);
    applyCitizenToLiveClients(account.username, citizen);
    let vaults = null;
    if (floor === CLOUD_FLOOR6) {
      try { await ensureCloudVaultFor(citizenAccountId(account.username)); } catch (_) {}
      try { vaults = await publicVaultList(); } catch (_) { vaults = []; }
      broadcastVaultState();
    }
    res.json({
      ok: true, floor, floorInfo: floorConfigOf(floor), role: cloudRoleFor(citizen.tier, floor), roleLabel: cloudRoleLabel(cloudRoleFor(citizen.tier, floor)),
      vaults, citizen: publicCitizen(citizen, account.username), count: cloudFloorCount(floor), participants: cloudParticipantsList(floor)
    });
  } catch (err) {
    if (res.headersSent) return;
    if (db.pool) return storageUnavailable(res, 'cloud floor', err);
    next(err);
  }
});


// ---------------------------------------------------------------------------
// v4.4.0 · 6층 귀족 금고/경찰 HTTP API · 코인 거래소 API
// ---------------------------------------------------------------------------
app.get('/api/cloud/vaults', async (req, res, next) => {
  try {
    const session = await resolveRequestSession(req, res);
    const account = session ? session.account : null;
    let myVault = null;
    let myRole = null;
    let citizen = null;
    if (account) {
      citizen = await loadCitizenFor(account.username);
      myRole = cloudRoleFor(citizen.tier, citizen.currentFloor);
      if (citizen.tier >= CLOUD_VAULT.ownerTier) {
        try { await ensureCloudVaultFor(citizenAccountId(account.username)); } catch (_) {}
      }
    }
    const vaults = await publicVaultList();
    if (account && citizen && citizen.tier >= CLOUD_VAULT.ownerTier) {
      myVault = vaults.find((v) => v.ownerId === citizenAccountId(account.username)) || null;
    }
    res.json({
      ok: true, vaults, myVault, myRole, myRoleLabel: cloudRoleLabel(myRole), floor: CLOUD_VAULT.floor,
      config: {
        minTier: CLOUD_VAULT.minTier, ownerTier: CLOUD_VAULT.ownerTier, robberyPercent: CLOUD_VAULT.robberyPercent,
        firstPolicePercent: CLOUD_VAULT.firstPolicePercent, extraPoliceCost: CLOUD_VAULT.extraPoliceCost,
        levelUpCost: CLOUD_VAULT.levelUpCost, maxPoliceLevel: CLOUD_VAULT.maxPoliceLevel, maxPolice: CLOUD_VAULT.maxPolice,
        policeAttackCooldownMs: CLOUD_VAULT.policeAttackCooldownMs, attackCooldownMs: CLOUD_VAULT.attackCooldownMs,
        openRange: CLOUD_VAULT.openRange, cooldownMs: CLOUD_VAULT.cooldownMs
      }
    });
  } catch (err) {
    if (res.headersSent) return;
    if (db.pool) return storageUnavailable(res, 'cloud vaults', err);
    next(err);
  }
});

app.post('/api/cloud/vault/police', async (req, res, next) => {
  try {
    const account = await requireCloudAccount(req, res);
    if (!account) return;
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const action = body.action === 'hire' || body.action === 'add' || body.action === 'levelup' ? body.action : null;
    if (!action) return res.status(400).json({ ok: false, code: 'invalid_action', error: 'action 은 hire / add / levelup 중 하나여야 해요.' });
    const adminUnlimited = cloudIsAdminAccount(account);
    const out = await withCitizenLock(account.username, async () => {
      const citizen = await loadCitizenFor(account.username);
      if (citizen.tier < CLOUD_VAULT.ownerTier) {
        return { status: 403, body: { ok: false, code: 'noble_only', error: '6층 귀족(5층 계급)만 자기 금고에 경찰을 배치할 수 있어요.', requiredTier: CLOUD_VAULT.ownerTier, tier: citizen.tier } };
      }
      if (citizen.currentFloor !== CLOUD_VAULT.floor) {
        return { status: 403, body: { ok: false, code: 'floor_restricted', error: '6층 자기 금고 앞에서만 경찰을 관리할 수 있어요.', requiredFloor: CLOUD_VAULT.floor, currentFloor: citizen.currentFloor } };
      }
      const vault = await ensureCloudVaultFor(citizenAccountId(account.username));
      if (!vault) return { status: 500, body: { ok: false, code: 'vault_missing', error: '금고를 불러오지 못했어요.' } };
      let cost = 0;
      let note = '';
      if (action === 'hire') {
        if (vault.police.length > 0) return { status: 409, body: { ok: false, code: 'already_hired', error: '이미 경찰이 있어요. 경찰을 더 세우려면 추가(1,000만 원)를 이용해 주세요.' } };
        cost = adminUnlimited ? 0 : Math.floor(citizen.coins * CLOUD_VAULT.firstPolicePercent / 100);
        if (!adminUnlimited) citizen.coins = Math.max(0, citizen.coins - cost);
        vault.police.push(makeCloudPolice(1));
        note = adminUnlimited ? '관리자 무제한 — 경찰 1명을 무료로 세웠어요.' : `보유 현금의 ${CLOUD_VAULT.firstPolicePercent}% (${formatWon(cost)})를 내고 경찰 1명을 세웠어요.`;
      } else if (action === 'add') {
        if (vault.police.length === 0) return { status: 400, body: { ok: false, code: 'hire_first', error: '먼저 첫 경찰을 고용해 주세요. (보유 현금의 20%)' } };
        if (vault.police.length >= CLOUD_VAULT.maxPolice) return { status: 409, body: { ok: false, code: 'police_limit', error: `경찰은 금고당 최대 ${CLOUD_VAULT.maxPolice}명까지 세울 수 있어요.` } };
        cost = adminUnlimited ? 0 : CLOUD_VAULT.extraPoliceCost;
        if (!adminUnlimited && citizen.coins < cost) return { status: 400, body: { ok: false, code: 'insufficient_coins', error: `원이 부족해요. (필요 ${formatWon(cost)}, 보유 ${formatWon(citizen.coins)})`, coins: citizen.coins, cost } };
        if (!adminUnlimited) citizen.coins -= cost;
        vault.police.push(makeCloudPolice(1));
        note = adminUnlimited ? '관리자 무제한 — 경찰 1명을 무료로 추가했어요.' : `${formatWon(cost)}을 내고 경찰 1명을 추가했어요.`;
      } else {
        if (vault.police.length === 0) return { status: 400, body: { ok: false, code: 'no_police', error: '레벨업할 경찰이 없어요. 먼저 경찰을 세워 주세요.' } };
        const idx = Math.floor(Number(body.index != null ? body.index : (body.policeIndex != null ? body.policeIndex : 0)));
        const target = Number.isInteger(idx) ? vault.police[idx] : null;
        if (!target) return { status: 404, body: { ok: false, code: 'police_not_found', error: '그 번호의 경찰이 없어요.', policeCount: vault.police.length } };
        if (target.level >= CLOUD_VAULT.maxPoliceLevel) return { status: 400, body: { ok: false, code: 'max_level', error: `경찰은 이미 최고 레벨(${CLOUD_VAULT.maxPoliceLevel}레벨)이에요.` } };
        cost = adminUnlimited ? 0 : CLOUD_VAULT.levelUpCost;
        if (!adminUnlimited && citizen.coins < cost) return { status: 400, body: { ok: false, code: 'insufficient_coins', error: `원이 부족해요. (필요 ${formatWon(cost)}, 보유 ${formatWon(citizen.coins)})`, coins: citizen.coins, cost } };
        if (!adminUnlimited) citizen.coins -= cost;
        target.level += 1;
        target.maxHp = cloudPoliceMaxHp(target.level);
        target.attack = cloudPoliceAttack(target.level);
        target.hp = target.maxHp;
        note = `경찰 #${idx + 1}을(를) ${target.level}레벨로 올렸어요. (HP ${target.maxHp} · 공격력 ${target.attack})`;
      }
      await saveCitizenFor(account.username, citizen);
      await saveCloudVault(vault);
      return { status: 200, body: { ok: true, action, cost, adminUnlimited, note, citizen: publicCitizen(citizen, account.username), vault: publicVault(vault, citizen, account.nickname || account.username) } };
    });
    if (out.status === 200) broadcastVaultState();
    res.status(out.status).json(out.body);
  } catch (err) {
    if (res.headersSent) return;
    if (db.pool) return storageUnavailable(res, 'cloud vault police', err);
    next(err);
  }
});

app.get('/api/cloud/markets', async (req, res, next) => {
  try {
    await ensureCloudMarketsLoaded();
    const session = await resolveRequestSession(req, res);
    const account = session ? session.account : null;
    let holdings = {};
    if (account) {
      const citizen = await loadCitizenFor(account.username);
      holdings = normalizeHoldings(citizen.holdings);
    }
    res.json({ ok: true, markets: publicMarkets(), holdings, tickMs: CLOUD_MARKET_TICK_MS });
  } catch (err) {
    if (res.headersSent) return;
    if (db.pool) return storageUnavailable(res, 'cloud markets', err);
    next(err);
  }
});

async function handleCloudCoinTrade(req, res, next, side) {
  try {
    const account = await requireCloudAccount(req, res);
    if (!account) return;
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const symbol = typeof body.symbol === 'string' ? body.symbol.trim().toUpperCase() : '';
    const marketDef = CLOUD_COIN_MARKETS.find((m) => m.symbol === symbol);
    if (!marketDef) return res.status(404).json({ ok: false, code: 'unknown_symbol', error: '그런 코인 종목은 없어요.', symbols: CLOUD_COIN_MARKETS.map((m) => m.symbol) });
    const qty = Math.floor(Number(body.qty == null ? 1 : body.qty));
    if (!Number.isInteger(qty) || qty < 1 || qty > 100000000) {
      return res.status(400).json({ ok: false, code: 'invalid_qty', error: '수량은 1개 이상의 정수여야 해요.' });
    }
    await ensureCloudMarketsLoaded();
    const out = await withCitizenLock(account.username, async () => {
      const citizen = await loadCitizenFor(account.username);
      // v4.4.0: 귀족(tier 5)은 어디서나, 그 외(2~4층 강도)는 6층 코인 거래소에서만 거래할 수 있어요.
      if (citizen.tier < CLOUD_VAULT.ownerTier && citizen.currentFloor !== CLOUD_VAULT.floor) {
        return { status: 403, body: { ok: false, code: 'floor_restricted', error: '코인 거래는 귀족(5층) 또는 6층 구름 코인 거래소에서만 할 수 있어요.', floor: CLOUD_VAULT.floor } };
      }
      const mkt = cloudMarketState.get(symbol) || { price: marketDef.price, prevPrice: marketDef.price, updatedAt: Date.now() };
      const price = Math.max(CLOUD_MARKET_MIN_PRICE, Math.floor(mkt.price));
      const holdings = normalizeHoldings(citizen.holdings);
      const held = holdings[symbol] || 0;
      if (side === 'buy') {
        const cost = price * qty;
        const adminUnlimited = cloudIsAdminAccount(account);
        if (!adminUnlimited && citizen.coins < cost) {
          return { status: 400, body: { ok: false, code: 'insufficient_coins', error: `원이 부족해요. (필요 ${formatWon(cost)}, 보유 ${formatWon(citizen.coins)})`, coins: citizen.coins, cost, price } };
        }
        if (!adminUnlimited) citizen.coins -= cost;
        holdings[symbol] = held + qty;
        citizen.holdings = holdings;
        await saveCitizenFor(account.username, citizen, { skipRegen: true });
        return { status: 200, body: { ok: true, side: 'buy', symbol, name: marketDef.name, qty, price, total: cost, holdings, citizen: publicCitizen(citizen, account.username), markets: publicMarkets() } };
      }
      if (held < qty) {
        return { status: 400, body: { ok: false, code: 'insufficient_holdings', error: `${marketDef.name}을(를) ${qty}개 팔려면 보유 수량이 부족해요. (보유 ${held}개)`, holdings, held } };
      }
      const revenue = price * qty;
      holdings[symbol] = held - qty;
      if (holdings[symbol] <= 0) delete holdings[symbol];
      citizen.holdings = holdings;
      citizen.coins += revenue;
      await saveCitizenFor(account.username, citizen, { skipRegen: true });
      return { status: 200, body: { ok: true, side: 'sell', symbol, name: marketDef.name, qty, price, total: revenue, holdings, citizen: publicCitizen(citizen, account.username), markets: publicMarkets() } };
    });
    if (out.status === 200) sendCitizenSnapshotToAccount(account.username, await loadCitizenFor(account.username));
    res.status(out.status).json(out.body);
  } catch (err) {
    if (res.headersSent) return;
    if (db.pool) return storageUnavailable(res, 'cloud coin trade', err);
    next(err);
  }
}
app.post('/api/cloud/coin/buy', (req, res, next) => handleCloudCoinTrade(req, res, next, 'buy'));
app.post('/api/cloud/coin/sell', (req, res, next) => handleCloudCoinTrade(req, res, next, 'sell'));

// ---------------------------------------------------------------------------
// v5.0.0 HTTP API — 무기 무제한 강화 · 6층 뽑기(500,000원) · 어디서나 송금 ·
//   탈것 수리 · 지상 사막 서바이벌 · 천국 입장
// ---------------------------------------------------------------------------
app.post('/api/cloud/weapon/enhance', async (req, res, next) => {
  try {
    const account = await requireCloudAccount(req, res);
    if (!account) return;
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const weaponId = typeof body.weaponId === 'string' ? body.weaponId : '';
    const item = CLOUD_ITEMS[weaponId];
    if (!item || item.kind !== 'weapon') return res.status(404).json({ ok: false, code: 'unknown_weapon', error: '그런 무기는 없어요.' });
    const out = await withCitizenLock(account.username, async () => {
      const citizen = await loadCitizenFor(account.username);
      if (citizen.currentFloor < CLOUD_WEAPON_MIN_FLOOR) {
        return { status: 403, body: { ok: false, code: 'floor_restricted', error: '무기 강화는 2층 이상에서만 할 수 있어요.', requiredFloor: CLOUD_WEAPON_MIN_FLOOR, currentFloor: citizen.currentFloor } };
      }
      if (ownedQty(citizen, weaponId) <= 0) return { status: 403, body: { ok: false, code: 'not_owned', error: '아직 가지고 있지 않은 무기예요.' } };
      if (!citizen.equipped.weaponLevels) citizen.equipped.weaponLevels = {};
      const level = Math.max(CLOUD_ENHANCE.minLevel, Math.floor(Number(citizen.equipped.weaponLevels[weaponId]) || 1));
      if (level >= CLOUD_ENHANCE.maxLevel) return { status: 400, body: { ok: false, code: 'max_level', error: '이미 최고 강화 레벨이에요.' } };
      const cost = cloudEnhanceCost(item, level);
      const adminUnlimited = cloudIsAdminAccount(account);
      if (!adminUnlimited && citizen.coins < cost) {
        return { status: 400, body: { ok: false, code: 'insufficient_coins', error: `원이 부족해요. (필요 ${formatWon(cost)}, 보유 ${formatWon(citizen.coins)})`, coins: citizen.coins, cost } };
      }
      if (!adminUnlimited) citizen.coins -= cost;
      const chance = cloudEnhanceChance(level);
      const success = Math.random() < chance;
      // v5.0.0: 무제한 강화 — 성공 시 +1, 실패 시 -1 (최소 1), 상한 없음
      const nextLevel = success ? level + 1 : Math.max(CLOUD_ENHANCE.minLevel, level - 1);
      citizen.equipped.weaponLevels[weaponId] = nextLevel;
      await saveCitizenFor(account.username, citizen, { skipRegen: true });
      return {
        status: 200,
        body: {
          ok: true, weaponId, name: item.name, success, level: nextLevel, prevLevel: level, cost, chance,
          damage: cloudWeaponDamageAt(item, nextLevel), prevDamage: cloudWeaponDamageAt(item, level),
          nextCost: cloudEnhanceCost(item, nextLevel), nextChance: cloudEnhanceChance(nextLevel),
          maxLevel: CLOUD_ENHANCE.maxLevel, unlimited: true, citizen: publicCitizen(citizen, account.username)
        }
      };
    });
    if (out.status === 200) {
      try { applyCitizenToLiveClients(account.username, await loadCitizenFor(account.username)); } catch (_) {}
    }
    res.status(out.status).json(out.body);
  } catch (err) {
    if (res.headersSent) return;
    if (db.pool) return storageUnavailable(res, 'cloud weapon enhance', err);
    next(err);
  }
});

app.post('/api/cloud/gacha/pull', async (req, res, next) => {
  try {
    const account = await requireCloudAccount(req, res);
    if (!account) return;
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const count = Math.max(1, Math.min(CLOUD_GACHA.maxPulls, Math.floor(Number(body.count) || 1)));
    const totalCost = CLOUD_GACHA.cost * count;
    const out = await withCitizenLock(account.username, async () => {
      const citizen = await loadCitizenFor(account.username);
      if (citizen.currentFloor !== CLOUD_GACHA.floor) {
        return { status: 403, body: { ok: false, code: 'floor_restricted', error: '천상 뽑기 성은 6층에 있어요. 6층에서 뽑을 수 있어요.', requiredFloor: CLOUD_GACHA.floor, currentFloor: citizen.currentFloor } };
      }
      const adminUnlimited = cloudIsAdminAccount(account);
      if (!adminUnlimited && citizen.coins < totalCost) {
        return { status: 400, body: { ok: false, code: 'insufficient_coins', error: `원이 부족해요. (필요 ${formatWon(totalCost)}, 보유 ${formatWon(citizen.coins)})`, coins: citizen.coins, cost: totalCost, costEach: CLOUD_GACHA.cost } };
      }
      if (!adminUnlimited) citizen.coins -= totalCost;
      const results = [];
      for (let i = 0; i < count; i += 1) {
        const rolled = rollCloudGacha();
        const it = rolled.item;
        const hadBefore = ownedQty(citizen, it.id) > 0;
        addOwned(citizen, it.id, 1);
        results.push({
          rarity: rolled.tier.id, rarityLabel: rolled.tier.label, rarityColor: rolled.tier.color, priceRange: rolled.tier.priceRange,
          item: { id: it.id, name: it.name, kind: it.kind, price: it.price, rarity: it.rarity, skinFx: it.skinFx || null, desc: it.desc },
          isNew: !hadBefore
        });
      }
      await saveCitizenFor(account.username, citizen, { skipRegen: true });
      return { status: 200, body: { ok: true, count, costEach: CLOUD_GACHA.cost, totalCost, results, citizen: publicCitizen(citizen, account.username) } };
    });
    if (out.status === 200) sendCitizenSnapshotToAccount(account.username, await loadCitizenFor(account.username));
    res.status(out.status).json(out.body);
  } catch (err) {
    if (res.headersSent) return;
    if (db.pool) return storageUnavailable(res, 'cloud gacha pull', err);
    next(err);
  }
});

// v5.0.0: 어디서나 누구나 돈 송금 — 층·위치와 무관하게 계정 아이디로 보냅니다.
async function performCloudTransfer(account, body) {
  const fromUsername = account.username;
  let targetRaw = '';
  if (typeof body.toUsername === 'string' && body.toUsername.trim()) targetRaw = body.toUsername.trim().toLowerCase();
  else if (typeof body.to === 'string' && body.to.trim()) {
    targetRaw = body.to.trim();
    if (targetRaw.startsWith('acct:')) targetRaw = targetRaw.slice(5);
    targetRaw = targetRaw.toLowerCase();
  }
  const amount = Math.floor(Number(body.amount));
  if (!targetRaw) return { status: 400, body: { ok: false, code: 'invalid_target', error: '돈을 보낼 상대 아이디를 입력해 주세요.' } };
  if (!Number.isFinite(amount) || amount < 1) return { status: 400, body: { ok: false, code: 'invalid_amount', error: '보낼 금액은 1원 이상이어야 해요.' } };
  if (amount > 1000000000000) return { status: 400, body: { ok: false, code: 'invalid_amount', error: '한 번에 보낼 수 있는 금액을 넘었어요.' } };
  if (targetRaw === fromUsername) return { status: 400, body: { ok: false, code: 'self_transfer', error: '자기 자신에게는 보낼 수 없어요.' } };
  const targetAcct = await findAccountByUsername(targetRaw);
  if (!targetAcct) return { status: 404, body: { ok: false, code: 'no_account', error: '그 아이디의 계정을 찾을 수 없어요.', to: targetRaw } };
  if (targetAcct.is_banned) return { status: 403, body: { ok: false, code: 'account_banned', error: '차단된 계정에는 보낼 수 없어요.' } };
  const out = await cloudTransferCoins(fromUsername, targetAcct.username, amount, { fromAdmin: cloudIsAdminAccount(account) });
  if (!out.ok) {
    if (out.code === 'insufficient_coins') return { status: 400, body: { ok: false, code: 'insufficient_coins', error: `원이 부족해요. (필요 ${formatWon(amount)}, 보유 ${formatWon(out.coins)})`, coins: out.coins, amount } };
    return { status: 400, body: { ok: false, code: out.code || 'transfer_failed', error: '송금하지 못했어요.' } };
  }
  const senderPublic = publicCitizen(out.fromCitizen, fromUsername);
  const receiverPublic = publicCitizen(out.toCitizen, targetAcct.username);
  sendCitizenSnapshotToAccount(targetAcct.username, out.toCitizen);
  for (const c of cloudClients) {
    if (c.account && c.account.username === targetAcct.username) {
      safeSend(c.ws, { type: 'cloud-transfer', fromId: citizenAccountId(fromUsername), fromNickname: account.nickname || fromUsername, amount, coins: out.toCitizen.coins, message: `${account.nickname || fromUsername}님이 ${formatWon(amount)}을(를) 보냈어요!` });
    }
  }
  return { status: 200, body: { ok: true, amount, to: { username: targetAcct.username, nickname: targetAcct.nickname || targetAcct.username }, anywhere: true, citizen: senderPublic, receiver: receiverPublic } };
}
app.post('/api/cloud/transfer', async (req, res, next) => {
  try {
    const account = await requireCloudAccount(req, res);
    if (!account) return;
    const out = await performCloudTransfer(account, req.body && typeof req.body === 'object' ? req.body : {});
    res.status(out.status).json(out.body);
  } catch (err) {
    if (res.headersSent) return;
    if (db.pool) return storageUnavailable(res, 'cloud transfer', err);
    next(err);
  }
});

// v5.0.0: 탈것 수리 — 파괴된 차량/탱크/전투기를 무기 가격의 10%로 즉시 복구합니다.
app.post('/api/cloud/vehicle/repair', async (req, res, next) => {
  try {
    const account = await requireCloudAccount(req, res);
    if (!account) return;
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const out = await withCitizenLock(account.username, async () => {
      const citizen = await loadCitizenFor(account.username);
      const downClients = Array.from(cloudClients).filter((c) => c.account && c.account.username === account.username && c.cloudVehicleDown && (!body.vehicleId || c.cloudVehicleDownId === body.vehicleId));
      if (!downClients.length) return { status: 400, body: { ok: false, code: 'nothing_to_repair', error: '파괴된 탈것이 없어요.' } };
      const vehicleId = body.vehicleId || downClients[0].cloudVehicleDownId || citizen.equipped.vehicle || null;
      const item = vehicleId ? CLOUD_ITEMS[vehicleId] : null;
      if (!item || (item.kind !== 'vehicle' && item.kind !== 'weapon')) return { status: 404, body: { ok: false, code: 'unknown_vehicle', error: '수리할 탈것을 찾을 수 없어요.' } };
      const cost = Math.max(1000, Math.round(item.price * CLOUD_VEHICLE_REPAIR_PERCENT / 100));
      const adminUnlimited = cloudIsAdminAccount(account);
      if (!adminUnlimited && citizen.coins < cost) return { status: 400, body: { ok: false, code: 'insufficient_coins', error: `원이 부족해요. (필요 ${formatWon(cost)}, 보유 ${formatWon(citizen.coins)})`, coins: citizen.coins, cost } };
      if (!adminUnlimited) citizen.coins -= cost;
      await saveCitizenFor(account.username, citizen, { skipRegen: true });
      for (const c of downClients) {
        if (c.cloudVehicleDownId && c.cloudVehicleDownId !== vehicleId) continue;
        if (vehicleId === 'cloud_jet' || vehicleId === 'tank') c.cloudWeapon = vehicleId; else c.cloudVehicle = vehicleId;
        const maxHp = cloudRestoreVehicleRuntime(c, vehicleId);
        safeSend(c.ws, { type: 'cloud-vehicle-state', vehicleId, hp: maxHp, maxHp, cooldownUntil: 0, repaired: true });
      }
      return { status: 200, body: { ok: true, vehicleId, cost, repaired: true, citizen: publicCitizen(citizen, account.username) } };
    });
    if (out.status === 200) sendCitizenSnapshotToAccount(account.username, await loadCitizenFor(account.username));
    res.status(out.status).json(out.body);
  } catch (err) {
    if (res.headersSent) return;
    if (db.pool) return storageUnavailable(res, 'cloud vehicle repair', err);
    next(err);
  }
});

// v5.0.0: '지상' 사막 서바이벌 — 기존 자본·아이템과 분리된 지상 전용 상태(크레딧·처치·총 레벨)
app.get('/api/cloud/ground', async (req, res, next) => {
  try {
    const session = await resolveRequestSession(req, res);
    const account = session ? session.account : null;
    if (!account) {
      return res.json({ ok: true, guest: true, ground: defaultGround(), config: { ...CLOUD_GROUND, heaven: { ...CLOUD_HEAVEN } } });
    }
    if (account.is_banned) return res.status(403).json({ ok: false, code: 'account_banned', error: '차단된 계정이에요.' });
    const citizen = await loadCitizenFor(account.username);
    const ground = normalizeGround(citizen.ground);
    res.json({
      ok: true, guest: false, ground,
      gun: { level: ground.weaponLevel, damage: CLOUD_GROUND.basicGunDamage + (ground.weaponLevel - 1) * CLOUD_GROUND.upgradeDamagePerLevel, range: CLOUD_GROUND.basicGunRange, nextCost: ground.weaponLevel >= CLOUD_GROUND.maxWeaponLevel ? null : CLOUD_GROUND.upgradeCostBase + (ground.weaponLevel - 1) * CLOUD_GROUND.upgradeCostStep },
      heavenUnlocked: ground.heavenUnlocked, killsToHeaven: Math.max(0, CLOUD_GROUND.heavenKillsRequired - ground.kills),
      config: { ...CLOUD_GROUND, heaven: { ...CLOUD_HEAVEN } }, heaven: { ...CLOUD_HEAVEN, killsRequired: CLOUD_GROUND.heavenKillsRequired }
    });
  } catch (err) {
    if (res.headersSent) return;
    if (db.pool) return storageUnavailable(res, 'cloud ground state', err);
    next(err);
  }
});

app.post('/api/cloud/ground/enter', async (req, res, next) => {
  try {
    const account = await requireCloudAccount(req, res);
    if (!account) return;
    const citizen = await loadCitizenFor(account.username);
    const ground = normalizeGround(citizen.ground);
    // 지상에서는 기존 자본·아이템을 일절 사용할 수 없어요 (지상 전용 상태만 반환)
    for (const c of cloudClients) {
      if (c.account && c.account.username === account.username) {
        c.cloudInGround = true; c.cloudInHeaven = false;
        c.cloudGroundX = CLOUD_GROUND.spawn.x; c.cloudGroundY = CLOUD_GROUND.spawn.y; c.cloudGroundHp = CLOUD_FIGHT_HP_MAX;
      }
    }
    res.json({
      ok: true, entered: true, ground, spawn: CLOUD_GROUND.spawn, config: { ...CLOUD_GROUND, heaven: { ...CLOUD_HEAVEN } },
      gun: { level: ground.weaponLevel, damage: CLOUD_GROUND.basicGunDamage + (ground.weaponLevel - 1) * CLOUD_GROUND.upgradeDamagePerLevel, range: CLOUD_GROUND.basicGunRange },
      isolated: true, note: '지상에서는 기존 보유 자본과 아이템을 쓸 수 없어요. 기본 총과 지상 크레딧만으로 경쟁해요.'
    });
  } catch (err) {
    if (res.headersSent) return;
    if (db.pool) return storageUnavailable(res, 'cloud ground enter', err);
    next(err);
  }
});

app.post('/api/cloud/ground/spider', async (req, res, next) => {
  try {
    const account = await requireCloudAccount(req, res);
    if (!account) return;
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const spiderId = Math.floor(Number(body.spiderId));
    if (!Number.isInteger(spiderId) || spiderId < 0 || spiderId >= CLOUD_GROUND.spiders) {
      return res.status(400).json({ ok: false, code: 'invalid_spider', error: `스파이더 번호는 0~${CLOUD_GROUND.spiders - 1} 이어야 해요.` });
    }
    const now = Date.now();
    const key = `${account.username}:${spiderId}`;
    const last = cloudGroundSpiderKills.get(key) || 0;
    if (now - last < CLOUD_GROUND.spiderRespawnMs) {
      return res.status(429).json({ ok: false, code: 'spider_respawning', error: '거미가 다시 나타나는 중이에요.', retryAfterMs: CLOUD_GROUND.spiderRespawnMs - (now - last) });
    }
    const out = await withCitizenLock(account.username, async () => {
      const citizen = await loadCitizenFor(account.username);
      const ground = normalizeGround(citizen.ground);
      cloudGroundSpiderKills.set(key, now);
      ground.credits += CLOUD_GROUND.spiderCredit;
      ground.spiderKills += 1;
      citizen.ground = ground;
      await saveCitizenFor(account.username, citizen, { skipRegen: true });
      return { status: 200, body: { ok: true, spiderId, gained: CLOUD_GROUND.spiderCredit, credits: ground.credits, spiderKills: ground.spiderKills, ground, respawnMs: CLOUD_GROUND.spiderRespawnMs } };
    });
    res.status(out.status).json(out.body);
  } catch (err) {
    if (res.headersSent) return;
    if (db.pool) return storageUnavailable(res, 'cloud ground spider', err);
    next(err);
  }
});

app.post('/api/cloud/ground/upgrade', async (req, res, next) => {
  try {
    const account = await requireCloudAccount(req, res);
    if (!account) return;
    const out = await withCitizenLock(account.username, async () => {
      const citizen = await loadCitizenFor(account.username);
      const ground = normalizeGround(citizen.ground);
      if (ground.weaponLevel >= CLOUD_GROUND.maxWeaponLevel) return { status: 400, body: { ok: false, code: 'max_level', error: '지상 총은 이미 최고 레벨이에요.' } };
      const cost = CLOUD_GROUND.upgradeCostBase + (ground.weaponLevel - 1) * CLOUD_GROUND.upgradeCostStep;
      if (ground.credits < cost) return { status: 400, body: { ok: false, code: 'insufficient_credits', error: `지상 크레딧이 부족해요. (필요 ${cost}, 보유 ${ground.credits})`, credits: ground.credits, cost } };
      ground.credits -= cost;
      ground.weaponLevel += 1;
      citizen.ground = ground;
      await saveCitizenFor(account.username, citizen, { skipRegen: true });
      const damage = CLOUD_GROUND.basicGunDamage + (ground.weaponLevel - 1) * CLOUD_GROUND.upgradeDamagePerLevel;
      return { status: 200, body: { ok: true, cost, level: ground.weaponLevel, damage, credits: ground.credits, nextCost: ground.weaponLevel >= CLOUD_GROUND.maxWeaponLevel ? null : CLOUD_GROUND.upgradeCostBase + (ground.weaponLevel - 1) * CLOUD_GROUND.upgradeCostStep, ground } };
    });
    res.status(out.status).json(out.body);
  } catch (err) {
    if (res.headersSent) return;
    if (db.pool) return storageUnavailable(res, 'cloud ground upgrade', err);
    next(err);
  }
});

app.post('/api/cloud/ground/leave', async (req, res, next) => {
  try {
    const session = await resolveRequestSession(req, res);
    const account = session ? session.account : null;
    if (account) {
      for (const c of cloudClients) {
        if (c.account && c.account.username === account.username) c.cloudInGround = false;
      }
    }
    res.json({ ok: true, left: true });
  } catch (err) {
    next(err);
  }
});

// v5.0.0: '천국' 입장 — 지상에서 사람 10명 처치(heavenUnlocked)한 계정만 입장
app.post('/api/cloud/heaven/enter', async (req, res, next) => {
  try {
    const account = await requireCloudAccount(req, res);
    if (!account) return;
    const citizen = await loadCitizenFor(account.username);
    const ground = normalizeGround(citizen.ground);
    if (!ground.heavenUnlocked) {
      return res.status(403).json({
        ok: false, code: 'heaven_locked',
        error: `천국은 지상 서바이벌에서 사람을 ${CLOUD_GROUND.heavenKillsRequired}명 쓰러뜨려야 입장할 수 있어요. (지금 ${ground.kills}명)`,
        kills: ground.kills, required: CLOUD_GROUND.heavenKillsRequired
      });
    }
    for (const c of cloudClients) {
      if (c.account && c.account.username === account.username) { c.cloudInHeaven = true; c.cloudInGround = false; }
    }
    res.json({
      ok: true, entered: true, heaven: { ...CLOUD_HEAVEN, killsRequired: CLOUD_GROUND.heavenKillsRequired },
      unlocks: { floor: CLOUD_FLOOR8, note: '천국은 바닷가·강·산·노을이 있는 힐링 공간이에요.' }, ground
    });
  } catch (err) {
    if (res.headersSent) return;
    if (db.pool) return storageUnavailable(res, 'cloud heaven enter', err);
    next(err);
  }
});



// ---------------------------------------------------------------------------
// v4.4.0 · 집(하우스) 소유자 전용 입장 · 초대 HTTP API
// ---------------------------------------------------------------------------
app.get('/api/cloud/house', async (req, res, next) => {
  try {
    const session = await resolveRequestSession(req, res);
    const account = session ? session.account : null;
    if (!account) {
      return res.json({ ok: true, guest: true, myHome: null, invites: [], invitedTo: [], visitors: [], inside: null });
    }
    const citizen = await loadCitizenFor(account.username);
    const myId = citizenAccountId(account.username);
    const myHome = houseHomeOf(citizen);
    const invites = myHome ? await listHouseInvites(myId) : [];
    const invitedTo = await listInvitesForGuest(myId);
    const visitors = cloudHouseOccupants(myId).map((c) => ({ id: c.id, nickname: c.nickname }));
    const insideClient = Array.from(cloudClients).find((c) => c.account && c.account.username === account.username && c.cloudHouse);
    res.json({
      ok: true, guest: false, myId, myHome,
      invites: invites.map((i) => ({ guestId: i.guestId, nickname: i.nickname, created: i.createdAt || null })),
      invitedTo,
      visitors,
      inside: insideClient ? { ...insideClient.cloudHouse } : null,
      room: { ...CLOUD_HOUSE.room }
    });
  } catch (err) {
    if (res.headersSent) return;
    if (db.pool) return storageUnavailable(res, 'cloud house', err);
    next(err);
  }
});

app.post('/api/cloud/house/enter', async (req, res, next) => {
  try {
    const account = await requireCloudAccount(req, res);
    if (!account) return;
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const ownerId = typeof body.ownerId === 'string' ? body.ownerId.trim() : '';
    const fakeClient = { account };
    const access = await cloudHouseAccessFor(fakeClient, ownerId);
    if (!access.allowed) {
      const status = access.code === 'no_home' || access.code === 'unknown_house' ? 404 : 403;
      return res.status(status).json({ ok: false, code: access.code, error: access.message, ownerId });
    }
    res.json({ ok: true, allowed: true, isOwner: access.isOwner, ownerId, ownerNickname: access.ownerNickname, home: access.home });
  } catch (err) {
    if (res.headersSent) return;
    if (db.pool) return storageUnavailable(res, 'cloud house enter', err);
    next(err);
  }
});

app.post('/api/cloud/house/invite', async (req, res, next) => {
  try {
    const account = await requireCloudAccount(req, res);
    if (!account) return;
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    let targetId = '';
    if (typeof body.targetId === 'string' && body.targetId.trim()) targetId = body.targetId.trim();
    else if (typeof body.username === 'string' && body.username.trim()) targetId = citizenAccountId(normalizeUsername(body.username));
    if (!targetId.startsWith('acct:') || targetId.length < 8) {
      return res.status(400).json({ ok: false, code: 'invalid_target', error: '초대할 계정(아이디)을 지정해 주세요.' });
    }
    const ownerId = citizenAccountId(account.username);
    const targetUsername = targetId.slice(5);
    if (targetId === ownerId) return res.status(400).json({ ok: false, code: 'self_invite', error: '자기 자신은 초대할 수 없어요.' });
    const ownerCit = await loadCitizenFor(account.username);
    const home = houseHomeOf(ownerCit);
    if (!home) return res.status(400).json({ ok: false, code: 'no_home', error: '먼저 내 집을 마련해야 사람을 초대할 수 있어요.' });
    const targetAcct = await findAccountByUsername(targetUsername);
    if (!targetAcct) return res.status(404).json({ ok: false, code: 'no_account', error: '그 아이디의 계정을 찾을 수 없어요.' });
    if (targetAcct.is_banned) return res.status(403).json({ ok: false, code: 'account_banned', error: '차단된 계정은 초대할 수 없어요.' });
    await addHouseInvite(ownerId, targetId);
    // 초대받은 사람의 접속 소켓으로 알림
    for (const c of cloudClients) {
      if (c.account && c.account.username === targetUsername && c.ws.readyState === c.ws.OPEN) {
        safeSend(c.ws, {
          type: 'cloud-house-invite', ownerId, ownerNickname: account.nickname || account.username,
          homeId: home.homeId, homeName: home.name, message: `${account.nickname || account.username}님이 자기 집(${home.name})에 초대했어요. 주거 단지에서 [초대된 집 들어가기]로 입장!`
        });
      }
    }
    const invites = await listHouseInvites(ownerId);
    res.json({ ok: true, home, invite: { guestId: targetId, nickname: targetAcct.nickname || targetUsername }, invites });
  } catch (err) {
    if (res.headersSent) return;
    if (db.pool) return storageUnavailable(res, 'cloud house invite', err);
    next(err);
  }
});

async function revokeHouseInvite(req, res, next, kind) {
  try {
    const account = await requireCloudAccount(req, res);
    if (!account) return;
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    let guestId = typeof body.guestId === 'string' ? body.guestId.trim() : (typeof body.targetId === 'string' ? body.targetId.trim() : '');
    if (guestId && !guestId.startsWith('acct:') && body.username) guestId = citizenAccountId(normalizeUsername(body.username));
    if (!guestId && typeof body.username === 'string' && body.username.trim()) guestId = citizenAccountId(normalizeUsername(body.username));
    if (!guestId || !guestId.startsWith('acct:')) return res.status(400).json({ ok: false, code: 'invalid_target', error: '초대를 취소할 손님을 지정해 주세요.' });
    const ownerId = citizenAccountId(account.username);
    await removeHouseInvite(ownerId, guestId);
    const kicked = await forceLeaveHouseToTarget(ownerId, guestId, { reason: kind === 'kick' ? 'kicked' : 'uninvited' });
    // 상대에게 알림
    const guestUsername = guestId.slice(5);
    for (const c of cloudClients) {
      if (c.account && c.account.username === guestUsername && c.ws.readyState === c.ws.OPEN) {
        safeSend(c.ws, { type: 'cloud-house-uninvited', ownerId, reason: kind, message: kind === 'kick' ? '집 주인이 내보냈어요.' : '집 주인이 초대를 취소했어요.' });
      }
    }
    const invites = await listHouseInvites(ownerId);
    res.json({ ok: true, guestId, kicked, kind, invites });
  } catch (err) {
    if (res.headersSent) return;
    if (db.pool) return storageUnavailable(res, 'cloud house revoke', err);
    next(err);
  }
}
app.post('/api/cloud/house/uninvite', (req, res, next) => revokeHouseInvite(req, res, next, 'uninvite'));
app.post('/api/cloud/house/kick', (req, res, next) => revokeHouseInvite(req, res, next, 'kick'));

app.get('/api/cloud/avatar', async (req, res, next) => {
  try {
    const session = await resolveRequestSession(req, res);
    const account = session ? session.account : null;
    if (!account) return res.json({ ok: true, guest: true, cloudAvatar: null });
    const cloudAvatar = await loadCloudAvatarFor(account.username);
    res.json({ ok: true, guest: false, cloudAvatar });
  } catch (err) {
    next(err);
  }
});

app.put('/api/cloud/avatar', async (req, res, next) => {
  try {
    const session = await resolveRequestSession(req, res);
    const account = session ? session.account : null;
    if (!account) return res.status(401).json({ ok: false, code: 'login_required', error: '로그인이 필요해요.' });
    if (account.is_banned) return res.status(403).json({ ok: false, code: 'account_banned', error: '차단된 계정이에요.' });
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const checked = validateCloudAvatar(body.cloudAvatar);
    if (checked.error) return res.status(400).json({ ok: false, code: 'invalid_cloud_avatar', error: checked.error });
    const cloudAvatar = checked.value || { ...CLOUD_AVATAR_DEFAULTS };
    await saveCloudAvatarFor(account.username, cloudAvatar);
    res.json({ ok: true, cloudAvatar });
  } catch (err) {
    if (res.headersSent) return;
    if (db.pool) return storageUnavailable(res, 'cloud avatar save', err);
    next(err);
  }
});

function cleanFriendId(raw) {
  const value = typeof raw === 'string' ? raw.trim() : '';
  if (!value || value.length > MAX_FRIEND_ID_LENGTH) return '';
  if (/[\u0000-\u001f\u007f\s]/.test(value)) return '';
  return value;
}

app.get('/api/friends', async (req, res, next) => {
  try {
    const session = await resolveRequestSession(req, res);
    const account = session ? session.account : null;
    if (!account) return res.status(401).json({ ok: false, code: 'login_required', error: '로그인이 필요해요.' });
    if (account.is_banned) return res.status(403).json({ ok: false, code: 'account_banned', error: '차단된 계정이에요.' });
    const friends = await listFriendsFor(account.username);
    const online = cloudClientIds();
    res.json({
      ok: true,
      friends: friends.map((f) => ({ ...f, online: online.has(f.friendId) }))
    });
  } catch (err) {
    if (res.headersSent) return;
    if (db.pool) return storageUnavailable(res, 'friends list', err);
    next(err);
  }
});

app.post('/api/friends', async (req, res, next) => {
  try {
    const session = await resolveRequestSession(req, res);
    const account = session ? session.account : null;
    if (!account) return res.status(401).json({ ok: false, code: 'login_required', error: '로그인이 필요해요.' });
    if (account.is_banned) return res.status(403).json({ ok: false, code: 'account_banned', error: '차단된 계정이에요.' });
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const friendId = cleanFriendId(body.friendId);
    if (!friendId) return res.status(400).json({ ok: false, code: 'invalid_friend', error: '친구 정보가 올바르지 않아요.' });
    if (friendId === `acct:${account.username}`) {
      return res.status(400).json({ ok: false, code: 'self_friend', error: '나 자신은 친구로 추가할 수 없어요.' });
    }
    const existing = await listFriendsFor(account.username);
    if (!existing.some((f) => f.friendId === friendId) && existing.length >= MAX_FRIENDS_PER_ACCOUNT) {
      return res.status(400).json({ ok: false, code: 'friend_limit', error: '친구는 최대 200명까지 추가할 수 있어요.' });
    }
    const av = validateCloudAvatar(body.cloudAvatar);
    if (av.error) return res.status(400).json({ ok: false, code: 'invalid_cloud_avatar', error: av.error });
    const friend = await upsertFriendFor(account.username, {
      friendId,
      nickname: cleanSingleLine(body.nickname, MAX_NICKNAME_LENGTH),
      cloudAvatar: av.value
    });
    res.status(201).json({ ok: true, friend: { ...friend, online: cloudClientIds().has(friendId) } });
  } catch (err) {
    if (res.headersSent) return;
    if (db.pool) return storageUnavailable(res, 'friend add', err);
    next(err);
  }
});

app.delete('/api/friends/:friendId', async (req, res, next) => {
  try {
    const session = await resolveRequestSession(req, res);
    const account = session ? session.account : null;
    if (!account) return res.status(401).json({ ok: false, code: 'login_required', error: '로그인이 필요해요.' });
    if (account.is_banned) return res.status(403).json({ ok: false, code: 'account_banned', error: '차단된 계정이에요.' });
    const friendId = cleanFriendId(decodeURIComponent(String(req.params.friendId || '')));
    if (!friendId) return res.status(400).json({ ok: false, code: 'invalid_friend', error: '친구 정보가 올바르지 않아요.' });
    await deleteFriendFor(account.username, friendId);
    res.json({ ok: true, friendId });
  } catch (err) {
    if (res.headersSent) return;
    if (db.pool) return storageUnavailable(res, 'friend delete', err);
    next(err);
  }
});

// ---------------------------------------------------------------------------
// Web Push HTTP API (v3.6)
// ---------------------------------------------------------------------------
app.get('/api/push/vapid-public-key', (req, res) => {
  res.json({
    ok: true,
    enabled: pushConfigured(),
    publicKey: VAPID_PUBLIC_KEY || null
  });
});

app.post('/api/push/subscribe', async (req, res, next) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const rawSub = body.subscription && typeof body.subscription === 'object' ? body.subscription : body;
    const endpoint = typeof rawSub.endpoint === 'string' ? rawSub.endpoint.trim() : '';
    const keys = rawSub.keys && typeof rawSub.keys === 'object' ? rawSub.keys : {};
    const p256dh = typeof keys.p256dh === 'string' ? keys.p256dh.trim() : '';
    const auth = typeof keys.auth === 'string' ? keys.auth.trim() : '';
    if (!isValidPushEndpoint(endpoint) || !PUSH_KEYS_PATTERN.test(p256dh) || !PUSH_KEYS_PATTERN.test(auth)) {
      return res.status(400).json({ ok: false, code: 'invalid_subscription', error: '푸시 구독 정보가 올바르지 않아요.' });
    }
    const account = await accountFromSessionRequest(req);
    if (account && account.is_banned) {
      return res.status(403).json({ ok: false, code: 'account_banned', error: '차단된 계정이라 푸시를 구독할 수 없어요.' });
    }
    // v3.8.1: push notifications are for logged-in accounts only.
    if (!account) {
      return res.status(401).json({ ok: false, code: 'login_required', error: '로그인한 계정에서만 알림을 받을 수 있어요.' });
    }
    const accountId = `acct:${account.username}`;
    const roomsRequested = normalizePushRooms(body.rooms);
    const roomsAllowed = roomsRequested.filter((code) => code === FREE_ROOM_KEY || (rooms.has(code) && !rooms.get(code).isFree));
    if (!roomsAllowed.includes(FREE_ROOM_KEY)) roomsAllowed.unshift(FREE_ROOM_KEY);
    const muted = Boolean(body.muted);
    const record = {
      endpoint, p256dh, auth,
      accountId,
      guestId: null,
      rooms: roomsAllowed,
      muted,
      updatedAt: new Date().toISOString()
    };
    await upsertPushSubscription(record);
    res.json({
      ok: true,
      subscribed: true,
      endpoint,
      account: true,
      guest: false,
      rooms: roomsAllowed,
      muted,
      pushEnabled: pushConfigured()
    });
  } catch (err) {
    if (res.headersSent) return;
    if (db.pool) return storageUnavailable(res, 'push subscribe', err);
    next(err);
  }
});

app.post('/api/push/unsubscribe', async (req, res, next) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const rawSub = body.subscription && typeof body.subscription === 'object' ? body.subscription : body;
    const endpoint = typeof rawSub.endpoint === 'string' ? rawSub.endpoint.trim() : (typeof body.endpoint === 'string' ? body.endpoint.trim() : '');
    if (!isValidPushEndpoint(endpoint)) {
      return res.status(400).json({ ok: false, code: 'invalid_subscription', error: '구독 주소가 올바르지 않아요.' });
    }
    const removed = await deletePushSubscription(endpoint);
    res.json({ ok: true, removed });
  } catch (err) {
    if (res.headersSent) return;
    if (db.pool) return storageUnavailable(res, 'push unsubscribe', err);
    next(err);
  }
});

app.post('/api/push/test', async (req, res, next) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const rawSub = body.subscription && typeof body.subscription === 'object' ? body.subscription : body;
    const endpoint = typeof rawSub.endpoint === 'string' ? rawSub.endpoint.trim() : (typeof body.endpoint === 'string' ? body.endpoint.trim() : '');
    if (!isValidPushEndpoint(endpoint)) {
      return res.status(400).json({ ok: false, code: 'invalid_subscription', error: '구독 주소가 올바르지 않아요.' });
    }
    const account = await accountFromSessionRequest(req);
    if (account && account.is_banned) {
      return res.status(403).json({ ok: false, code: 'account_banned', error: '차단된 계정이라 테스트 알림을 보낼 수 없어요.' });
    }
    if (!account) {
      return res.status(401).json({ ok: false, code: 'login_required', error: '로그인한 계정에서만 테스트 알림을 보낼 수 있어요.' });
    }
    if (!pushConfigured()) {
      return res.status(503).json({ ok: false, code: 'push_disabled', error: '서버에 웹 푸시가 설정되어 있지 않아요.' });
    }
    if (!pushTestAllowed(req)) {
      return res.status(429).json({ ok: false, code: 'rate_limited', error: '테스트 알림을 너무 자주 보내고 있어요. 잠시 후 다시 시도해 주세요.' });
    }
    const record = await getPushSubscription(endpoint);
    if (!record) {
      return res.status(404).json({ ok: false, code: 'subscription_not_found', error: '먼저 푸시 알림을 켜 주세요.' });
    }
    if (record.accountId !== `acct:${account.username}`) {
      return res.status(403).json({ ok: false, code: 'not_owner', error: '본인 계정의 알림 구독에서만 테스트 알림을 보낼 수 있어요.' });
    }
    const payload = {
      title: '수다방 · 알림 테스트',
      body: '이 알림이 보이면 상단 푸시 알림이 정상적으로 작동해요.',
      roomId: FREE_ROOM_KEY,
      roomName: '자유채팅',
      sender: '수다방',
      senderId: null,
      seq: 0,
      createdAt: new Date().toISOString(),
      url: '/?room=free',
      icon: '/icons/icon-192.png',
      badge: '/icons/badge-72.png',
      tag: 'sudabang-test',
      vibrate: [90, 50, 90],
      test: true
    };
    const result = await sendPushToRecord(record, payload, { TTL: 600, urgency: 'high' });
    if (result.ok) {
      return res.json({ ok: true, sent: true, statusCode: result.statusCode });
    }
    if (result.expired) {
      return res.status(410).json({ ok: false, code: 'subscription_expired', error: '푸시 구독이 만료되어 정리했어요. 다시 켜 주세요.' });
    }
    return res.status(502).json({ ok: false, code: 'push_send_failed', error: '테스트 알림을 보내지 못했어요.', statusCode: result.statusCode || 0 });
  } catch (err) {
    if (res.headersSent) return;
    if (db.pool) return storageUnavailable(res, 'push test', err);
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
const liveClients = new Set(); // every open socket (in-room or notify-only) for multi-room notifications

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

// ---------------------------------------------------------------------------
// Multi-room notifications (v3.2)
//   A socket subscribes to every room its user participates in (free + joined
//   team rooms). When a chat message lands in one of those rooms while the
//   socket is elsewhere, the server pushes a compact `room-notify` summary.
// ---------------------------------------------------------------------------
const NOTIFY_PREVIEW_LENGTH = 80;

function notifyPreviewForMessage(message) {
  let text = typeof message.text === 'string' ? message.text.replace(/\s+/g, ' ').trim() : '';
  if (!text && message.attachment) {
    text = message.attachment.kind === 'image' ? '사진' : `파일: ${message.attachment.name || ''}`;
  }
  return Array.from(text).slice(0, NOTIFY_PREVIEW_LENGTH).join('');
}

function notifyRoomSubscribers(room, message) {
  if (!room || !message) return;
  const preview = notifyPreviewForMessage(message);
  if (!preview) return;
  const senderId = message.senderId || null;
  const payload = {
    type: 'room-notify',
    roomCode: room.isFree ? FREE_ROOM_KEY : room.code,
    roomName: room.name,
    sender: message.nickname || '익명',
    senderId,
    preview,
    seq: Number(message.seq) || 0,
    createdAt: message.createdAt || new Date().toISOString()
  };
  for (const client of liveClients) {
    if (!client.subscribedRooms || !client.subscribedRooms.has(room.key)) continue;
    if (client.roomKey === room.key) continue; // in-room sockets get the full `message` event
    const selfId = client.account ? `acct:${client.account.username}` : (client.accountId || null);
    if (selfId && senderId && selfId === senderId) continue; // never notify the sender about their own message
    safeSend(client.ws, payload);
  }
}

// `subscribe-rooms`: { rooms: ['free', 'AB12CD', ...] }
//   - free room is open to everyone
//   - logged-in accounts may only subscribe to rooms in their account_rooms list
//     (plus the room they are currently inside)
//   - guests may subscribe to existing team rooms they kept in localStorage
async function handleSubscribeRooms(client, msg) {
  const raw = Array.isArray(msg.rooms) ? msg.rooms : [];
  if (client.sessionToken) {
    try {
      const account = await findAccountBySessionToken(client.sessionToken);
      if (account && !account.is_banned) { client.account = account; cloudSetAdminCached(account.username, account.role === 'admin'); }
      else if (!client.joined) client.account = null;
    } catch (err) {
      reportDbError('ws subscribe account', err);
    }
  }
  // Let logged-in accounts on the list screen receive invites/bubbles addressed to their user id.
  if (!client.joined && client.account) {
    client.id = `acct:${client.account.username}`;
    if (!client.nickname) client.nickname = client.account.nickname || client.account.username;
  }
  let accountRooms = null;
  if (client.account) {
    try {
      accountRooms = new Set(await listAccountRoomCodes(client.account.username));
    } catch (err) {
      reportDbError('ws subscribe rooms', err);
      accountRooms = new Set();
    }
  }
  const next = new Set();
  const limit = Math.min(raw.length, 60);
  for (let i = 0; i < limit; i += 1) {
    const value = typeof raw[i] === 'string' ? raw[i].trim() : '';
    if (!value) continue;
    if (value.toLowerCase() === FREE_ROOM_KEY) {
      next.add(FREE_ROOM_KEY);
      continue;
    }
    const code = value.toUpperCase();
    if (!CODE_PATTERN.test(code)) continue;
    const room = rooms.get(code);
    if (!room || room.isFree) continue;
    if (accountRooms && !accountRooms.has(code) && client.roomKey !== code) continue;
    next.add(code);
  }
  client.subscribedRooms = next;
  safeSend(client.ws, { type: 'subscribed-rooms', rooms: Array.from(next) });
}

function participantsList(room) {
  return Array.from(room.clients, (c) => ({
    id: c.id,
    nickname: c.nickname,
    avatar: c.avatar || null,
    lastReadSeq: Number(c.lastReadSeq) || 0
  }));
}

function nextRoomSeq(room) {
  room.seqCounter = (Number(room.seqCounter) || 0) + 1;
  return room.seqCounter;
}

function buildReplySummary(room, replyId) {
  if (typeof replyId !== 'string' || !replyId) return null;
  const orig = room.history.find((m) => m.id === replyId);
  if (!orig) return null;
  let summary = orig.text || '';
  if (!summary && orig.attachment) {
    summary = orig.attachment.kind === 'image' ? '사진' : `파일: ${orig.attachment.name}`;
  }
  return {
    id: orig.id,
    senderId: orig.senderId || null,
    nickname: orig.nickname || '익명',
    text: Array.from(summary).slice(0, MAX_REPLY_SUMMARY_LENGTH).join('')
  };
}

function broadcastPresence(room) {
  const send = async () => {
    const reads = await roomReadsPayload(room);
    broadcast(room, {
      type: 'presence',
      count: room.clients.size,
      participants: participantsList(room),
      reads
    });
  };
  return send().catch((err) => reportDbError('broadcastPresence', err));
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
    client.uploadToken = crypto.randomUUID();
    client.joined = true;
    client.roomKey = room.key;
    client.recentMessages = [];
    client.lastReadSeq = await loadReadState(room, client.id);
    room.clients.add(client);

    // Entering a team room keeps it in the member's chat list until they leave explicitly.
    if (!room.isFree && account) {
      await addAccountRoom(account.username, room.code);
    }
    // Only logged-in accounts are persistent room members (read state survives re-entry).
    if (account) room.members.add(client.id);

    safeSend(client.ws, {
      type: 'joined',
      you: {
        id: client.id,
        nickname: client.nickname,
        avatar: client.avatar || null,
        account: account ? publicAccount(account) : null,
        uploadToken: client.uploadToken,
        lastReadSeq: client.lastReadSeq
      },
      room: publicRoom(room),
      history: room.history.slice(-MAX_HISTORY),
      count: room.clients.size,
      participants: participantsList(room),
      reads: await roomReadsPayload(room),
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
    createdAt: new Date(now).toISOString(),
    reply_to: buildReplySummary(room, msg.replyTo),
    reactions: {},
    editedAt: null
  };

  // Store first so a restart right after delivery still has the message.
  const dbSeq = await saveMessage(room.key, message, 'chat');
  message.seq = dbSeq != null ? dbSeq : nextRoomSeq(room);
  room.seqCounter = Math.max(room.seqCounter || 0, message.seq);

  room.history.push(message);
  if (room.history.length > MAX_HISTORY) {
    room.history.splice(0, room.history.length - MAX_HISTORY);
  }
  room.messageCount += 1;
  totalMessages += 1;

  // The sender has obviously read everything up to their own message.
  if (message.seq > (client.lastReadSeq || 0)) {
    client.lastReadSeq = message.seq;
    await saveReadState(room, client.id, client.lastReadSeq);
    broadcast(room, { type: 'read-update', room: room.key, userId: client.id, lastReadSeq: client.lastReadSeq });
  }

  broadcast(room, { type: 'message', message });
  notifyRoomSubscribers(room, message);
  dispatchPushForMessage(room, message, client).catch(() => {});
}

async function handleReaction(client, msg) {
  if (!client.joined) return;
  const room = rooms.get(client.roomKey);
  if (!room) return;
  if (client.account && client.account.is_banned) return;
  const messageId = typeof msg.messageId === 'string' ? msg.messageId : '';
  const emoji = typeof msg.emoji === 'string' ? msg.emoji : '';
  if (!messageId || !REACTION_EMOJIS.includes(emoji)) return;
  const target = room.history.find((m) => m.id === messageId);
  if (!target) {
    safeSend(client.ws, { type: 'error', code: 'message_not_found', message: '공감할 메시지를 찾을 수 없어요.' });
    return;
  }
  const reactions = target.reactions && typeof target.reactions === 'object' ? { ...target.reactions } : {};
  const list = Array.isArray(reactions[emoji]) ? reactions[emoji].slice() : [];
  const idx = list.indexOf(client.id);
  if (idx >= 0) {
    list.splice(idx, 1);
    if (list.length) reactions[emoji] = list;
    else delete reactions[emoji];
  } else {
    reactions[emoji] = [...list, client.id];
  }
  target.reactions = reactions;
  if (db.pool) {
    try {
      await dbQuery('UPDATE messages SET reactions = $1::jsonb WHERE id = $2', [JSON.stringify(reactions), messageId]);
    } catch (err) {
      reportDbError('reaction', err);
    }
  }
  broadcast(room, { type: 'reaction-update', messageId, reactions });
}

async function handleEditMessage(client, msg) {
  if (!client.joined) return;
  const room = rooms.get(client.roomKey);
  if (!room) return;
  if (client.account && client.account.is_banned) {
    safeSend(client.ws, { type: 'error', code: 'account_banned', message: '차단된 계정이라 메시지를 수정할 수 없어요.' });
    return;
  }
  const messageId = typeof msg.messageId === 'string' ? msg.messageId : '';
  const text = typeof msg.text === 'string' ? msg.text.replace(/\r/g, '').trim() : '';
  if (!messageId) return;
  if (!text) {
    safeSend(client.ws, { type: 'error', code: 'edit_empty', message: '수정할 내용을 입력해 주세요.' });
    return;
  }
  if (text.length > MAX_MESSAGE_LENGTH) {
    safeSend(client.ws, { type: 'error', code: 'message_too_long', message: `메시지는 ${MAX_MESSAGE_LENGTH}자 이하로 입력해 주세요.` });
    return;
  }
  const target = room.history.find((m) => m.id === messageId);
  if (!target) {
    safeSend(client.ws, { type: 'error', code: 'message_not_found', message: '수정할 메시지를 찾을 수 없어요.' });
    return;
  }
  if (target.senderId !== client.id) {
    safeSend(client.ws, { type: 'error', code: 'not_message_owner', message: '본인 메시지만 수정할 수 있어요.' });
    return;
  }
  target.text = text;
  target.editedAt = new Date().toISOString();
  if (db.pool) {
    try {
      await dbQuery('UPDATE messages SET text = $1, edited_at = $2 WHERE id = $3', [text, target.editedAt, messageId]);
    } catch (err) {
      reportDbError('edit message', err);
    }
  }
  broadcast(room, { type: 'message-edited', id: target.id, messageId: target.id, text: target.text, editedAt: target.editedAt });
}

async function handleDeleteMessage(client, msg) {
  if (!client.joined) return;
  const room = rooms.get(client.roomKey);
  if (!room) return;
  if (client.account && client.account.is_banned) {
    safeSend(client.ws, { type: 'error', code: 'account_banned', message: '차단된 계정이라 메시지를 삭제할 수 없어요.' });
    return;
  }
  const messageId = typeof msg.messageId === 'string' ? msg.messageId : '';
  if (!messageId) return;
  const idx = room.history.findIndex((m) => m.id === messageId);
  if (idx < 0) {
    safeSend(client.ws, { type: 'error', code: 'message_not_found', message: '이미 삭제되었거나 없는 메시지예요.' });
    return;
  }
  const target = room.history[idx];
  const isOwner = Boolean(target.senderId) && target.senderId === client.id;
  const isAdminUser = Boolean(client.account && client.account.role === 'admin');
  if (!isOwner && !isAdminUser) {
    safeSend(client.ws, { type: 'error', code: 'not_message_owner', message: '본인 메시지만 삭제할 수 있어요.' });
    return;
  }
  room.history.splice(idx, 1);
  room.messageCount = Math.max(0, room.messageCount - 1);
  totalMessages = Math.max(0, totalMessages - 1);
  if (db.pool) {
    try {
      await dbQuery('DELETE FROM messages WHERE id = $1', [messageId]);
    } catch (err) {
      reportDbError('delete own message', err);
    }
  } else if (target.attachment) {
    memoryAttachments.delete(target.attachment.id);
  }
  broadcast(room, { type: 'message-deleted', id: messageId, room: room.key, by: isOwner ? 'self' : 'admin' });
}

async function handleRead(client, msg) {
  if (!client.joined) return;
  const room = rooms.get(client.roomKey);
  if (!room) return;
  const requested = Number(msg.seq);
  if (!Number.isFinite(requested) || requested <= 0) return;
  // A read receipt can only cover messages that actually exist in the room.
  const maxSeq = room.history.reduce((max, m) => Math.max(max, Number(m.seq) || 0), 0);
  const seq = Math.min(Math.floor(requested), maxSeq);
  if (seq <= 0 || seq <= (client.lastReadSeq || 0)) return;
  client.lastReadSeq = seq;
  await saveReadState(room, client.id, seq);
  broadcast(room, { type: 'read-update', room: room.key, userId: client.id, lastReadSeq: seq });
}

// Explicit "방 나가기": removes the team room from the member's list and closes the socket.
async function handleLeaveRoom(client) {
  if (!client.joined) {
    closeSocketSoon(client.ws, 1000, 'leave_room');
    return;
  }
  const room = rooms.get(client.roomKey);
  if (room && !room.isFree && client.account) {
    await removeAccountRoom(client.account.username, room.code);
  }
  if (room && client.account) {
    // Explicit leave: the account is no longer an audience member of this room.
    room.members.delete(client.id);
    room.reads.delete(client.id);
    if (db.pool) {
      try { await dbQuery('DELETE FROM room_reads WHERE room_code = $1 AND user_id = $2', [room.key, client.id]); }
      catch (err) { reportDbError('leave-room read state', err); }
    }
  }
  safeSend(client.ws, { type: 'room-left', room: room ? room.key : null });
  leaveRoom(client);
  closeSocketSoon(client.ws, 1000, 'left_room');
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

// ---------------------------------------------------------------------------
// Cloud Space WebSocket messages (구름 공간)
//   cloud-join   → cloud-joined (+ cloud-peer-joined to others)
//   cloud-move   → cloud-move broadcast
//   cloud-say    → cloud-say broadcast (mode: 'talk' | 'think')
//   cloud-avatar → cloud-avatar broadcast + persisted for accounts
//   cloud-invite → cloud-invite forwarded to the target user's sockets
//   cloud-leave  → cloud-left broadcast
// ---------------------------------------------------------------------------
function cloudNicknameFor(raw, account) {
  let nickname = cleanSingleLine(raw, MAX_NICKNAME_LENGTH);
  if (!nickname && account) nickname = account.nickname || account.username;
  if (!nickname) nickname = `손님${1000 + crypto.randomInt(0, 9000)}`;
  const taken = new Set(Array.from(cloudClients, (c) => c.nickname));
  if (taken.has(nickname)) {
    for (let n = 2; n < 100; n += 1) {
      const suffix = ` (${n})`;
      const candidate = nickname.slice(0, MAX_NICKNAME_LENGTH - suffix.length) + suffix;
      if (!taken.has(candidate)) return candidate;
    }
  }
  return nickname;
}

// v4.0: every floor has its own city around the central plaza (CLOUD_CITY_CENTER).
// New citizens arrive on the four road arms just outside the central plaza (never inside a block).
function cloudFloorSpawn(floor = 1) {
  const minX = CLOUD_SPAWN_MARGIN.x;
  const maxX = CLOUD_WORLD.width - CLOUD_SPAWN_MARGIN.x;
  const minY = CLOUD_SPAWN_MARGIN.y;
  const maxY = CLOUD_WORLD.height - CLOUD_SPAWN_MARGIN.y;
  for (let attempt = 0; attempt < 32; attempt += 1) {
    const arm = Math.floor(Math.random() * 4);
    const dir = arm < 2 ? -1 : 1;
    const horizontal = arm % 2 === 1;
    const along = 130 + Math.random() * 290;
    const off = (Math.random() * 2 - 1) * 76;
    let x, y;
    if (!horizontal) { x = CLOUD_CITY_CENTER.x + dir * along; y = CLOUD_CITY_CENTER.y + off; }
    else { x = CLOUD_CITY_CENTER.x + off; y = CLOUD_CITY_CENTER.y + dir * along; }
    x = Math.round(Math.max(minX, Math.min(maxX, x)));
    y = Math.round(Math.max(minY, Math.min(maxY, y)));
    let tooClose = false;
    for (const c of cloudClients) {
      if ((c.cloudFloor || 1) !== floor) continue;
      if (Math.hypot((Number(c.cloudX) || 0) - x, (Number(c.cloudY) || 0) - y) < CLOUD_SPAWN_MIN_DISTANCE) { tooClose = true; break; }
    }
    if (!tooClose) return { x, y };
  }
  return { x: CLOUD_CITY_CENTER.x + 240, y: CLOUD_CITY_CENTER.y + Math.round((Math.random() * 2 - 1) * 60) };
}

function clampCloudX(v) {
  return Math.max(60, Math.min(CLOUD_WORLD.width - 60, Number(v) || 0));
}

function clampCloudY(v) {
  return Math.max(110, Math.min(CLOUD_WORLD.height - 70, Number(v) || 0));
}

// Move a live cloud socket to another floor (already validated <= tier by callers).
// Peers on the old floor get cloud-left, peers on the new floor get cloud-peer-joined,
// and the client itself receives cloud-floor-ok with the new floor's city state.
function moveClientToFloor(client, floor, { announce = true, silentSelf = false, pos = null } = {}) {
  if (!client.cloudJoined) return;
  const oldFloor = client.cloudFloor || 1;
  const f = Math.max(1, Math.min(CLOUD_CITY_FLOORS, Math.floor(Number(floor) || 1)));
  // v4.4.0: 6층은 2층 이상(tier>=2)이면 입장 가능. 이동 시 6층이면 금고 목록을 함께 내려줍니다.
  const role = cloudRoleFor(client.cloudTier || 1, f);
  // v4.1.0: 층을 이동하면 진행 중인 근무는 취소(미지급)되고 베팅도 돌려받습니다.
  cancelClientWork(client, 'floor');
  if (client.cloudSitting && casinoSeatIndex(client.cloudSitting.seatId) >= 0) dropCasinoBet(client).catch(() => {});
  // v4.2.0: 층을 옮기면 결투 상태(HP·KO)도 초기화합니다.
  if (client.cloudKoimer) { clearTimeout(client.cloudKoimer); client.cloudKoimer = null; }
  client.cloudKoUntil = 0;
  client.cloudHp = CLOUD_FIGHT_HP_MAX;
  client.cloudInArena = false;
  client.cloudFloor = f;
  client.cloudSitting = null;
  client.cloudInGround = false;
  client.cloudInHeaven = false;
  const spawn = pos && Number.isFinite(Number(pos.x)) && Number.isFinite(Number(pos.y)) ? { x: clampCloudX(pos.x), y: clampCloudY(pos.y) } : cloudFloorSpawn(f);
  client.cloudX = spawn.x;
  client.cloudY = spawn.y;
  client.cloudLastMoveAt = 0;
  pruneCloudBubbles();
  if (announce && oldFloor !== f) {
    cloudBroadcastFloor(oldFloor, { type: 'cloud-left', id: client.id, count: cloudFloorCount(oldFloor) }, { except: client });
    cloudBroadcastFloor(f, { type: 'cloud-peer-joined', participant: cloudParticipantOf(client), count: cloudFloorCount(f) }, { except: client });
  }
  if (!silentSelf) {
    const finish = (vaults) => safeSend(client.ws, {
      type: 'cloud-floor-ok',
      floor: f,
      x: spawn.x,
      y: spawn.y,
      count: cloudFloorCount(f),
      participants: cloudParticipantsList(f),
      recent: cloudBubbles.filter((b) => (b.floor || 1) === f).slice(-20),
      floorInfo: floorConfigOf(f),
      role,
      roleLabel: cloudRoleLabel(role),
      vaults: vaults || null,
      casino: publicCasinoState(f),
      arena: { ...CLOUD_ARENA },
      fight: cloudFightPublic(),
      hp: CLOUD_FIGHT_HP_MAX,
      ko: false,
      work: client.cloudWork || null,
      doom: f === CLOUD_DOOM.floor ? { ...CLOUD_DOOM } : null,
      royale: f === CLOUD_ROYALE.floor ? { ...CLOUD_ROYALE } : null,
      serverTime: new Date().toISOString()
    });
    if (f === CLOUD_FLOOR6) publicVaultList().then((list) => finish(list)).catch(() => finish([]));
    else finish(null);
  }
}

async function handleCloudJoin(client, msg) {
  if (client.cloudJoined || client.cloudJoining) return;
  client.cloudJoining = true;
  try {
    // One socket, one place: entering the cloud leaves any chat room first.
    if (client.joined) leaveRoom(client);

    let account = null;
    if (client.sessionToken) {
      try {
        account = await findAccountBySessionToken(client.sessionToken);
      } catch (err) {
        reportDbError('ws cloud session lookup', err);
        account = null;
      }
      if (client.closed || client.ws.readyState !== client.ws.OPEN) return;
      if (account && account.is_banned) {
        safeSend(client.ws, { type: 'cloud-error', code: 'account_banned', message: '관리자에 의해 차단된 계정이라 구름 공간에 들어갈 수 없어요.' });
        return;
      }
    }

    let cloudAvatar = null;
    let providedAvatar = false;
    if (msg.cloudAvatar !== undefined && msg.cloudAvatar !== null && msg.cloudAvatar !== '') {
      const checked = validateCloudAvatar(msg.cloudAvatar);
      if (checked.error) {
        safeSend(client.ws, { type: 'cloud-error', code: 'invalid_cloud_avatar', message: checked.error });
        return;
      }
      cloudAvatar = checked.value;
      providedAvatar = Boolean(cloudAvatar);
    }
    if (!cloudAvatar && account) cloudAvatar = await loadCloudAvatarFor(account.username);
    if (!cloudAvatar) cloudAvatar = { ...CLOUD_AVATAR_DEFAULTS };
    if (client.closed || client.ws.readyState !== client.ws.OPEN) return;

    // v4.0: load the account's citizen record (tier, coins, floor, equipped state).
    let citizen = defaultCitizen();
    if (account) {
      try { citizen = await loadCitizenFor(account.username); } catch (err) { reportDbError('ws cloud citizen load', err); citizen = defaultCitizen(); }
      if (!cloudCanEnterFloor(citizen.tier, citizen.currentFloor)) citizen.currentFloor = Math.min(citizen.tier, CLOUD_MAX_TIER);
    }
    let joinFloor = account ? citizen.currentFloor : 1;
    if (msg.floor !== undefined && msg.floor !== null) {
      const want = Number(msg.floor);
      if (!Number.isInteger(want) || want < 1 || want > CLOUD_CITY_FLOORS) {
        safeSend(client.ws, { type: 'cloud-error', code: 'invalid_floor', message: `층은 1~${CLOUD_CITY_FLOORS} 사이여야 해요.` });
        return;
      }
      // v5.0.0: 6·7층은 2층 이상, 8층은 3층 이상 입장 가능
      const joinDeny = cloudFloorDeny(citizen.tier, want);
      if (joinDeny) {
        safeSend(client.ws, { type: 'cloud-error', ...joinDeny });
        return;
      }
      joinFloor = want;
    }

    client.id = account ? `acct:${account.username}` : crypto.randomUUID();
    client.account = account;
    // A reconnecting socket (page reload / second tab) replaces any stale cloud client
    // of the same user silently, so the old socket's later close does not evict the new one.
    for (const other of Array.from(cloudClients)) {
      if (other !== client && other.id === client.id) {
        other.cloudJoined = false;
        cloudClients.delete(other);
        try { closeSocketSoon(other.ws, 4002, 'replaced'); } catch (_) {}
      }
    }
    if (account) cloudSetAdminCached(account.username, account.role === 'admin');
    client.nickname = cloudNicknameFor(msg.nickname, account);
    client.cloudAvatar = cloudAvatar;
    client.cloudJoined = true;
    client.cloudJoinedAt = new Date().toISOString();
    client.cloudRecent = [];
    client.cloudFloor = joinFloor;
    client.cloudTier = account ? citizen.tier : 1;
    client.cloudSitting = null;
    client.cloudWork = null;
    client.cloudAccessories = account ? citizen.equipped.accessories.slice() : [];
    client.cloudVehicle = account ? citizen.equipped.vehicle : null;
    client.cloudWeapon = account ? (citizen.equipped.weapon || null) : null;
    client.cloudWeaponLevels = account ? { ...(citizen.equipped.weaponLevels || {}) } : {};
    client.cloudVehicleHp = null;
    client.cloudVehicleDown = false;
    client.cloudVehicleDownUntil = 0;
    client.cloudSkin = account ? (citizen.equipped.skin || null) : null;
    client.cloudYaw = null;
    client.cloudJumpAt = 0;
    client.cloudLastVaultAttackAt = 0;
    client.cloudHp = CLOUD_FIGHT_HP_MAX;
    client.cloudKoUntil = 0;
    client.cloudLastAttackAt = 0;
    client.cloudInArena = false;
    if (account && joinFloor !== citizen.currentFloor) {
      citizen.currentFloor = joinFloor;
      saveCitizenFor(account.username, citizen).catch((err) => reportDbError('cloud floor save', err));
    }
    const spawn = cloudFloorSpawn(joinFloor);
    client.cloudX = spawn.x;
    client.cloudY = spawn.y;
    client.cloudLastMoveAt = 0;
    cloudClients.add(client);

    if (account && providedAvatar) {
      saveCloudAvatarFor(account.username, cloudAvatar).catch((err) => reportDbError('cloud avatar save', err));
    }

    pruneCloudBubbles();
    const sendJoined = (vaults) => {
      safeSend(client.ws, {
        type: 'cloud-joined',
        you: {
          id: client.id,
          nickname: client.nickname,
          cloudAvatar: client.cloudAvatar,
          x: spawn.x,
          y: spawn.y,
          floor: joinFloor,
          tier: client.cloudTier,
          sitting: null,
          vehicle: client.cloudVehicle,
          accessories: client.cloudAccessories,
          weapon: client.cloudWeapon || null,
          skin: client.cloudSkin || null,
          role: cloudRoleFor(client.cloudTier || 1, joinFloor),
          hp: cloudHpOf(client),
          ko: false,
          work: client.cloudWork || null,
          account: account ? publicAccount(account) : null
        },
        floor: joinFloor,
        floorInfo: floorConfigOf(joinFloor),
        role: cloudRoleFor(client.cloudTier || 1, joinFloor),
        roleLabel: cloudRoleLabel(cloudRoleFor(client.cloudTier || 1, joinFloor)),
        vaults: vaults || null,
        citizen: account ? publicCitizen(citizen, account.username) : { ...publicCitizen(citizen, null), accountId: null, guest: true },
        casino: publicCasinoState(joinFloor),
        arena: { ...CLOUD_ARENA },
        fight: cloudFightPublic(),
        doom: joinFloor === CLOUD_DOOM.floor ? { ...CLOUD_DOOM } : null,
        royale: joinFloor === CLOUD_ROYALE.floor ? { ...CLOUD_ROYALE } : null,
        world: CLOUD_WORLD,
        center: CLOUD_CITY_CENTER,
        maxFloor: CLOUD_CITY_FLOORS,
        maxTier: CLOUD_MAX_TIER,
        hearingRadius: CLOUD_HEARING_RADIUS,
        count: cloudFloorCount(joinFloor),
        totalCount: cloudClients.size,
        participants: cloudParticipantsList(joinFloor),
        recent: cloudBubbles.filter((b) => (b.floor || 1) === joinFloor).slice(-20),
        serverTime: new Date().toISOString()
      });
      cloudBroadcastFloor(joinFloor, { type: 'cloud-peer-joined', participant: cloudParticipantOf(client), count: cloudFloorCount(joinFloor) }, { except: client });
    };
    if (joinFloor === CLOUD_FLOOR6) publicVaultList().then((list) => sendJoined(list)).catch(() => sendJoined([]));
    else sendJoined(null);
  } finally {
    client.cloudJoining = false;
  }
}

function handleCloudMove(client, msg) {
  if (!client.cloudJoined) return;
  if (client.cloudHouse) {
    safeSend(client.ws, { type: 'cloud-error', code: 'in_house', message: '집 안에서는 실내 이동만 할 수 있어요.' });
    return;
  }
  if (msg.floor !== undefined && msg.floor !== null) {
    const want = Number(msg.floor);
    if (want !== (client.cloudFloor || 1)) {
      const locked = !cloudCanEnterFloor(client.cloudTier || 1, want);
      safeSend(client.ws, { type: 'cloud-error', code: locked ? 'floor_locked' : 'floor_mismatch', message: locked ? `${want}층은 아직 잠겨 있어요.` : '지금 있는 층에서만 이동할 수 있어요.' });
      return;
    }
  }
  const x = Number(msg.x);
  const y = Number(msg.y);
  if (!Number.isFinite(x) || !Number.isFinite(y)) return;
  // v4.1.0: 앉아 있는 채로 이동하는 요청이 오면 기립으로 간주 — 근무 취소 · 베팅 환불
  if (client.cloudSitting) {
    cancelClientWork(client, 'move');
    if (casinoSeatIndex(client.cloudSitting.seatId) >= 0) dropCasinoBet(client).catch(() => {});
    client.cloudSitting = null;
    cloudBroadcastFloor(client.cloudFloor || 1, { type: 'cloud-pose', id: client.id, sitting: null }, { except: client });
  }
  const now = Date.now();
  if (client.cloudLastMoveAt && now - client.cloudLastMoveAt < 25) return; // flood guard
  // v4.2.0: 쓰러진(KO) 동안에는 스스로 움직일 수 없습니다. (3초 뒤 또는 다시 일어나기로 회복)
  if (cloudIsKnockedOut(client)) return;
  client.cloudLastMoveAt = now;
  client.cloudX = clampCloudX(x);
  client.cloudY = clampCloudY(y);
  cloudRefreshArenaPresence(client);
  cloudBroadcastFloor(client.cloudFloor || 1, { type: 'cloud-move', id: client.id, x: client.cloudX, y: client.cloudY, floor: client.cloudFloor || 1 }, { except: client });
}

function handleCloudPose(client, msg) {
  if (!client.cloudJoined) return;
  const raw = msg.sitting;
  if (cloudIsKnockedOut(client) && raw) {
    safeSend(client.ws, { type: 'cloud-error', code: 'knocked_out', message: '쓰러진 상태에서는 앉을 수 없어요. 잠시 후 다시 일어나요.' });
    return;
  }
  const prevSitting = client.cloudSitting;
  if (raw === null || raw === undefined || raw === false) {
    client.cloudSitting = null;
  } else if (raw && typeof raw === 'object') {
    const seatId = typeof raw.seatId === 'string' ? raw.seatId.slice(0, 48) : '';
    const x = Number(raw.x);
    const y = Number(raw.y);
    const yaw = Number(raw.yaw);
    if (!seatId || !Number.isFinite(x) || !Number.isFinite(y)) return;
    // v4.1.0: 업무용 의자 · 도박장 의자는 같은 층에 이미 앉아 있는 사람이 있으면 거절
    const reserved = CLOUD_WORK_SEAT_PATTERN.test(seatId) || casinoSeatIndex(seatId) >= 0;
    if (reserved) {
      for (const other of cloudClients) {
        if (other === client) continue;
        if (Boolean(other.cloudHouse) !== Boolean(client.cloudHouse)) continue;
        if (client.cloudHouse ? other.cloudHouse.ownerId !== client.cloudHouse.ownerId : (other.cloudFloor || 1) !== (client.cloudFloor || 1)) continue;
        if (other.cloudSitting && other.cloudSitting.seatId === seatId) {
          safeSend(client.ws, { type: 'cloud-error', code: 'seat_taken', message: '그 의자에는 이미 다른 사람이 앉아 있어요. 다른 의자를 골라 주세요.' });
          return;
        }
      }
    }
    client.cloudSitting = { seatId, x: clampCloudX(x), y: clampCloudY(y), yaw: Number.isFinite(yaw) ? yaw : 0 };
    client.cloudX = clampCloudX(x);
    client.cloudY = clampCloudY(y);
  } else {
    return;
  }
  // v4.1.0: 자리를 옮기거나 일어나면 근무는 취소(미지급), 베팅은 돌려받습니다.
  if (client.cloudWork && (!client.cloudSitting || client.cloudSitting.seatId !== (client.cloudWork.seatId || ''))) {
    cancelClientWork(client, 'stand');
  }
  if (prevSitting && casinoSeatIndex(prevSitting.seatId) >= 0 && (!client.cloudSitting || client.cloudSitting.seatId !== prevSitting.seatId)) {
    dropCasinoBet(client).catch(() => {});
  }
  cloudRefreshArenaPresence(client);
  cloudScopeBroadcast(client, { type: 'cloud-pose', id: client.id, sitting: client.cloudSitting }, { except: client });
  if (!client.cloudHouse) {
    if (prevSitting && casinoSeatIndex(prevSitting.seatId) >= 0 && (!client.cloudSitting || client.cloudSitting.seatId !== prevSitting.seatId)) {
      broadcastCasinoState(client.cloudFloor || 1);
    }
    if (client.cloudSitting && casinoSeatIndex(client.cloudSitting.seatId) >= 0 && (!prevSitting || prevSitting.seatId !== client.cloudSitting.seatId)) {
      broadcastCasinoState(client.cloudFloor || 1);
    }
  }
}

// v5.0.0: 무기 능력치(강화 레벨 반영) — 공격력 = 기본 × (1 + 0.1×(레벨-1))
function cloudWeaponStatsOf(itemId, levelIn = 1) {
  const item = itemId ? CLOUD_ITEMS[itemId] : null;
  if (!item || item.kind !== 'weapon') return null;
  const level = Math.max(CLOUD_ENHANCE.minLevel, Math.min(CLOUD_ENHANCE.maxLevel, Math.floor(Number(levelIn) || 1)));
  return {
    id: item.id, name: item.name, kind: item.weapon || 'melee', level,
    damage: cloudWeaponDamageAt(item, level), baseDamage: Number(item.damage) || CLOUD_FIGHT_DAMAGE,
    range: Number(item.range) || CLOUD_FIGHT_RANGE,
    cooldownMs: Number(item.cooldownMs) || CLOUD_FIGHT_COOLDOWN_MS,
    aoeRadius: (item.weapon === 'aoe' || item.weapon === 'launcher' || item.weapon === 'tank') ? (Number(item.aoeRadius) || CLOUD_FIGHT_AOE_RADIUS) : 0,
    rideSpeed: Number(item.rideSpeed) || 0,
    durability: cloudVehicleMaxHp(item.id)
  };
}

// v5.0.0: 탈것 판정 — 무기 jet/tank 를 들면 탑승, 아니면 장착 차량
function cloudRidingVehicleOf(c) {
  if (!c) return null;
  if (c.cloudWeapon === 'cloud_jet' || c.cloudWeapon === 'tank') return c.cloudWeapon;
  return c.cloudVehicle || null;
}
function cloudVehicleRuntime(c, id) {
  const maxHp = cloudVehicleMaxHp(id);
  if (!c.cloudVehicleHp || c.cloudVehicleHp.id !== id) {
    c.cloudVehicleHp = { id, hp: maxHp, maxHp };
  } else {
    c.cloudVehicleHp.maxHp = maxHp;
    c.cloudVehicleHp.hp = Math.min(maxHp, Math.max(0, Number(c.cloudVehicleHp.hp)));
  }
  return c.cloudVehicleHp;
}
// v5.0.0: 두 계정의 현금을 원자적으로 옮깁니다 (송금 · PvP 5% 약탈). 잠금은 아이디 정렬 순서로 획득합니다.
function withCitizenLocks(usernames, fn) {
  const uniq = Array.from(new Set((usernames || []).filter(Boolean))).sort();
  const run = (i) => (i >= uniq.length ? Promise.resolve().then(fn) : withCitizenLock(uniq[i], () => run(i + 1)));
  return run(0);
}
async function cloudTransferCoins(fromUsername, toUsername, amount, { fromAdmin = false } = {}) {
  if (!fromUsername || !toUsername || fromUsername === toUsername) return { ok: false, code: 'invalid_target' };
  const amt = Math.floor(Number(amount) || 0);
  if (!Number.isInteger(amt) || amt < 1) return { ok: false, code: 'invalid_amount' };
  return withCitizenLocks([fromUsername, toUsername], async () => {
    const fromCit = await loadCitizenFor(fromUsername);
    const toCit = await loadCitizenFor(toUsername);
    // v5.0.1: 관리자 송금은 잔액 검사·차감 없이 항상 성공 (받는 사람 잔액은 그대로 증가)
    if (!fromAdmin && fromCit.coins < amt) return { ok: false, code: 'insufficient_coins', coins: fromCit.coins, amount: amt };
    if (!fromAdmin) fromCit.coins -= amt;
    toCit.coins += amt;
    await saveCitizenFor(fromUsername, fromCit, { skipRegen: true });
    await saveCitizenFor(toUsername, toCit, { skipRegen: true });
    return { ok: true, amount: amt, fromCitizen: fromCit, toCitizen: toCit };
  });
}
// v5.0.0: PvP — 상대 보유 현금의 5% 획득 (8층 닥터 둠 사망 · 지상 서바이벌은 별도 규칙이라 호출하지 않습니다)
async function cloudApplyPvpLoot(attackerUsername, victimUsername) {
  if (!attackerUsername || !victimUsername || attackerUsername === victimUsername) return null;
  return withCitizenLocks([attackerUsername, victimUsername], async () => {
    const attackerCit = await loadCitizenFor(attackerUsername);
    const victimCit = await loadCitizenFor(victimUsername);
    const amount = Math.floor(victimCit.coins * CLOUD_PVP_LOOT_PERCENT / 100);
    if (amount <= 0) return { amount: 0, attackerCitizen: attackerCit, victimCitizen: victimCit };
    victimCit.coins = Math.max(0, victimCit.coins - amount);
    attackerCit.coins += amount;
    await saveCitizenFor(victimUsername, victimCit, { skipRegen: true });
    await saveCitizenFor(attackerUsername, attackerCit, { skipRegen: true });
    return { amount, percent: CLOUD_PVP_LOOT_PERCENT, attackerCitizen: attackerCit, victimCitizen: victimCit };
  });
}
// v5.0.0: 탈것 파괴 — 강제 하차 + 이펙트 이벤트 + 재소환 쿨다운
function cloudBreakVehicleRuntime(tgt, vehicleId, now) {
  const wasRideWeapon = tgt.cloudWeapon === 'cloud_jet' || tgt.cloudWeapon === 'tank';
  tgt.cloudVehicleDown = true;
  tgt.cloudVehicleDownUntil = now + CLOUD_VEHICLE_RESPAWN_COOLDOWN_MS;
  tgt.cloudVehicleDownId = vehicleId;
  tgt.cloudVehicle = null;
  if (wasRideWeapon) tgt.cloudWeapon = null;
  cloudScopeBroadcast(tgt, { type: 'cloud-equip', id: tgt.id, accessories: tgt.cloudAccessories || [], vehicle: null, weapon: tgt.cloudWeapon || null, skin: tgt.cloudSkin || null }, {});
  safeSend(tgt.ws, { type: 'cloud-vehicle-destroyed', vehicleId, cooldownMs: CLOUD_VEHICLE_RESPAWN_COOLDOWN_MS, cooldownUntil: tgt.cloudVehicleDownUntil });
}
function cloudRestoreVehicleRuntime(target, vehicleId) {
  const item = CLOUD_ITEMS[vehicleId];
  const ridingWeapon = item && item.kind === 'weapon' && (vehicleId === 'cloud_jet' || vehicleId === 'tank');
  target.cloudVehicleDown = false;
  target.cloudVehicleDownUntil = 0;
  target.cloudVehicleDownId = null;
  if (!ridingWeapon) target.cloudVehicle = vehicleId;
  const maxHp = cloudVehicleMaxHp(vehicleId);
  target.cloudVehicleHp = { id: vehicleId, hp: maxHp, maxHp };
  cloudScopeBroadcast(target, { type: 'cloud-equip', id: target.id, accessories: target.cloudAccessories || [], vehicle: target.cloudVehicle || null, weapon: target.cloudWeapon || null, skin: target.cloudSkin || null }, {});
  return maxHp;
}

function handleCloudAttack(client, msg) {
  if (!client.cloudJoined) return;
  const floor = client.cloudFloor || 1;
  const now = Date.now();
  const reject = (code, message, extra = {}) => safeSend(client.ws, { type: 'cloud-error', code, message, ...extra });
  if (client.account && client.account.is_banned) return;
  if (client.cloudHouse) { reject('in_house', '집 안에서는 공격할 수 없어요.'); return; }
  if (cloudIsKnockedOut(client)) { reject('knocked_out', '쓰러진 상태에서는 공격할 수 없어요. 잠시 후 다시 일어나요.'); return; }
  const ax = Number(client.cloudX) || 0;
  const ay = Number(client.cloudY) || 0;
  const freeFight = floor >= CLOUD_FIGHT_FREE_FLOOR;
  // v4.3.0: 1층에서는 무기 공격 무효 (floor_restricted)
  const weaponId = typeof msg.weaponId === 'string' && msg.weaponId ? msg.weaponId : null;
  if (weaponId && floor < CLOUD_WEAPON_MIN_FLOOR) {
    reject('floor_restricted', '무기는 2층 이상에서만 사용할 수 있어요.');
    return;
  }
  let stats = { id: null, name: '맨손', kind: 'melee', damage: CLOUD_FIGHT_DAMAGE, range: CLOUD_FIGHT_RANGE, cooldownMs: CLOUD_FIGHT_COOLDOWN_MS, aoeRadius: 0, rideSpeed: 0, level: 0 };
  if (weaponId) {
    if ((client.cloudWeapon || null) !== weaponId) { reject('weapon_not_equipped', '먼저 무기를 장착해 주세요.'); return; }
    // v5.0.0: 무기 강화 레벨에 따른 공격력
    const lvl = (client.cloudWeaponLevels && client.cloudWeaponLevels[weaponId]) || 1;
    const w = cloudWeaponStatsOf(weaponId, lvl);
    if (!w) { reject('unknown_weapon', '그런 무기는 없어요.'); return; }
    stats = w;
  }
  if (!freeFight && !cloudInArena(ax, ay)) {
    reject('outside_arena', '구름 결투장 안에서만 공격할 수 있어요. (2층 이상은 어디서나 전투 가능)');
    return;
  }
  if (client.cloudSitting) { reject('sitting', '자리에서 일어나야 공격할 수 있어요.'); return; }
  if (client.cloudWork && now < client.cloudWork.endsAt) { reject('working', '근무 중에는 공격할 수 없어요.'); return; }
  if (now - (client.cloudLastAttackAt || 0) < stats.cooldownMs) {
    reject('attack_cooldown', '아직 팔이 돌아오지 않았어요. 잠시만 기다려 주세요.');
    return;
  }

  const targetId = typeof msg.targetId === 'string' ? msg.targetId : '';
  const rawAimX = Number(msg.aimX);
  const rawAimY = Number(msg.aimY);
  const hasAim = Number.isFinite(rawAimX) && Number.isFinite(rawAimY);
  const aimMode = hasAim && !targetId;
  let aimX = hasAim ? rawAimX : ax;
  let aimY = hasAim ? rawAimY : ay;

  const doomTargeted = (px, py) => floor === CLOUD_DOOM.floor && Math.hypot(px - CLOUD_DOOM.x, py - CLOUD_DOOM.y) <= 150;
  const sendDoomBlocked = (px, py, shotEndX, shotEndY) => {
    client.cloudLastAttackAt = now;
    const payload = {
      type: 'cloud-doom-hit', floor, attackerId: client.id, attackerNickname: client.nickname,
      weapon: stats.id, weaponName: stats.name, weaponKind: stats.kind, weaponLevel: stats.level || 0,
      damage: 0, blocked: true, invincible: Boolean(CLOUD_DOOM.invincible), doomHp: CLOUD_DOOM.hp,
      aim: { x: aimX, y: aimY, endX: Math.round(shotEndX), endY: Math.round(shotEndY) },
      x: CLOUD_DOOM.x, y: CLOUD_DOOM.y, at: now,
      text: `${CLOUD_DOOM.name}은(는) 무적이에요! (공격력 0)`
    };
    cloudBroadcastFloor(floor, payload, {});
    safeSend(client.ws, { type: 'cloud-error', code: 'doom_invincible', message: `${CLOUD_DOOM.name}은(는) 무적이라 피해를 입지 않아요.` });
    return payload;
  };

  const collectCandidates = () => Array.from(cloudClients).filter((c) => (
    c !== client && c.cloudJoined && !c.cloudHouse && (c.cloudFloor || 1) === floor && !cloudIsKnockedOut(c)
    && !(freeFight && (c.cloudSitting || (c.cloudWork && now < c.cloudWork.endsAt)))
  ));

  let targets = [];
  let endX = aimX;
  let endY = aimY;

  if (aimMode) {
    let dx = aimX - ax;
    let dy = aimY - ay;
    let len = Math.hypot(dx, dy);
    if (len < 1) { dx = Math.sin(client.cloudYaw || 0); dy = Math.cos(client.cloudYaw || 0); len = 1; }
    const ux = dx / len;
    const uy = dy / len;
    const travel = Math.min(len, stats.range);
    endX = ax + ux * travel;
    endY = ay + uy * travel;
    // 닥터 둠은 무적 — 조준한 곳이 둠 근처면 무적 이펙트만
    if (doomTargeted(endX, endY) || doomTargeted(aimX, aimY)) {
      sendDoomBlocked(aimX, aimY, endX, endY);
      return;
    }
    const isBlast = Boolean(stats.aoeRadius);
    const hitRadius = stats.kind === 'melee' ? 75 : 48;
    const cands = collectCandidates();
    const scored = [];
    for (const c of cands) {
      const cx = Number(c.cloudX) || 0;
      const cy = Number(c.cloudY) || 0;
      if (isBlast) {
        if (Math.hypot(cx - endX, cy - endY) <= stats.aoeRadius) scored.push({ c, d: 0, t: Math.hypot(cx - ax, cy - ay) });
      } else {
        const along = (cx - ax) * ux + (cy - ay) * uy;
        if (along < 0 || along > travel + hitRadius) continue;
        const perp = Math.abs((cx - ax) * (-uy) + (cy - ay) * ux);
        if (perp <= hitRadius) scored.push({ c, d: perp, t: along });
      }
    }
    scored.sort((p, q) => (p.t - q.t) || (p.d - q.d));
    if (isBlast) targets = scored.map((s) => s.c);
    else if (weaponId === 'shotgun') targets = scored.slice(0, 3).map((s) => s.c);
    else targets = scored.slice(0, 1).map((s) => s.c);
    if (!targets.length) {
      // 빗나간 투사체 — 정확한 판정: 맞은 사람 없음, 궤적만 브로드캐스트
      client.cloudLastAttackAt = now;
      cloudBroadcastFloor(floor, {
        type: 'cloud-attack', floor,
        attackerId: client.id, attackerNickname: client.nickname,
        weapon: stats.id, weaponName: stats.name, weaponKind: stats.kind, weaponLevel: stats.level || 0,
        targetId: null, targetNickname: '', damage: 0, hp: null, hpBefore: null, ko: false, koMs: 0,
        cooldownMs: stats.cooldownMs, range: stats.range,
        x: Math.round(endX), y: Math.round(endY), dist: Math.round(travel),
        aim: { x: Math.round(aimX), y: Math.round(aimY), endX: Math.round(endX), endY: Math.round(endY), traveled: Math.round(travel) },
        miss: true, hits: [], aoe: Boolean(stats.aoeRadius), aoeRadius: stats.aoeRadius || 0, at: now, text: null
      }, {});
      return;
    }
  } else {
    if (!targetId) { reject('invalid_target', '공격할 상대를 찾을 수 없어요.'); return; }
    const target = Array.from(cloudClients).find((c) => c !== client && c.cloudJoined && !c.cloudHouse && c.id === targetId && (c.cloudFloor || 1) === floor);
    if (!target) { reject('invalid_target', '공격할 상대를 찾을 수 없어요.'); return; }
    const tx = Number(target.cloudX) || 0;
    const ty = Number(target.cloudY) || 0;
    if (!freeFight && !cloudInArena(tx, ty)) { reject('outside_arena', '상대가 결투장 밖에 있어서 공격할 수 없어요.'); return; }
    if (cloudIsKnockedOut(target)) { reject('target_knocked_out', '이미 쓰러진 상대예요.'); return; }
    const targetBusy = Boolean(target.cloudSitting || (target.cloudWork && now < target.cloudWork.endsAt));
    if (targetBusy) { reject('target_restricted', '일하거나 자리에 앉아 있는 상대는 공격할 수 없어요.'); return; }
    const dist = Math.hypot(tx - ax, ty - ay);
    if (dist > stats.range) {
      reject('out_of_range', `사거리가 닿지 않아요. 가까이 다가가세요. (${Math.round(dist)} / ${stats.range})`);
      return;
    }
    if (doomTargeted(tx, ty)) { sendDoomBlocked(tx, ty, tx, ty); return; }
    aimX = tx;
    aimY = ty;
    endX = tx;
    endY = ty;
    if (stats.aoeRadius) {
      targets = collectCandidates().filter((c) => c === target || Math.hypot((Number(c.cloudX) || 0) - tx, (Number(c.cloudY) || 0) - ty) <= stats.aoeRadius);
    } else {
      targets = [target];
    }
  }
  client.cloudLastAttackAt = now;

  const hitTarget = (tgt) => {
    const curX = Number(tgt.cloudX) || 0;
    const curY = Number(tgt.cloudY) || 0;
    let remaining = stats.damage;
    let vehicleHit = null;
    let vehicleDestroyed = null;
    const riding = cloudRidingVehicleOf(tgt);
    if (riding && !tgt.cloudVehicleDown) {
      const vr = cloudVehicleRuntime(tgt, riding);
      const vhpBefore = vr.hp;
      const toVehicle = Math.min(vhpBefore, remaining);
      vr.hp = Math.max(0, vhpBefore - toVehicle);
      remaining = Math.max(0, remaining - toVehicle);
      vehicleHit = { id: riding, name: (CLOUD_ITEMS[riding] || {}).name || riding, hp: vr.hp, hpBefore: vhpBefore, maxHp: vr.maxHp, damage: toVehicle };
      if (vr.hp <= 0) {
        vehicleDestroyed = { id: riding, name: vehicleHit.name };
        cloudBreakVehicleRuntime(tgt, riding, now);
      }
    }
    const damageToPlayer = vehicleHit ? remaining : stats.damage;
    const hpBefore = cloudHpOf(tgt);
    const hp = Math.max(0, hpBefore - damageToPlayer);
    tgt.cloudHp = hp;
    const ddx = curX - ax;
    const ddy = curY - ay;
    const dd = Math.hypot(ddx, ddy);
    let nx = curX;
    let ny = curY;
    if (dd > 0.01) {
      nx = curX + (ddx / dd) * CLOUD_FIGHT_KNOCKBACK;
      ny = curY + (ddy / dd) * CLOUD_FIGHT_KNOCKBACK;
    }
    if (floor < CLOUD_FIGHT_FREE_FLOOR) {
      nx = Math.max(CLOUD_ARENA.x - CLOUD_ARENA.halfW + 8, Math.min(CLOUD_ARENA.x + CLOUD_ARENA.halfW - 8, nx));
      ny = Math.max(CLOUD_ARENA.y - CLOUD_ARENA.halfD + 8, Math.min(CLOUD_ARENA.y + CLOUD_ARENA.halfD - 8, ny));
    }
    tgt.cloudX = clampCloudX(nx);
    tgt.cloudY = clampCloudY(ny);
    let ko = false;
    if (hp <= 0 && hpBefore > 0) {
      ko = true;
      tgt.cloudKoUntil = now + CLOUD_FIGHT_KO_MS;
      if (tgt.cloudKoimer) clearTimeout(tgt.cloudKoimer);
      tgt.cloudKoimer = setTimeout(() => {
        if (tgt.cloudKoUntil && tgt.cloudKoUntil <= Date.now() + 20) reviveCloudClient(tgt, { reason: 'timeout' });
      }, CLOUD_FIGHT_KO_MS + 10);
      if (typeof tgt.cloudKoimer.unref === 'function') tgt.cloudKoimer.unref();
    }
    return {
      id: tgt.id, nickname: tgt.nickname, damage: damageToPlayer, totalDamage: stats.damage,
      hp, hpBefore, ko, koMs: ko ? CLOUD_FIGHT_KO_MS : 0,
      respawnAt: ko ? tgt.cloudKoUntil : 0,
      x: Math.round(tgt.cloudX * 10) / 10, y: Math.round(tgt.cloudY * 10) / 10,
      dist: Math.round(Math.hypot(curX - ax, curY - ay)),
      vehicle: vehicleHit, vehicleDestroyed
    };
  };

  const hits = targets.map((t) => hitTarget(t));
  if (!hits.length) { reject('invalid_target', '공격할 상대를 찾을 수 없어요.'); return; }
  const primary = hits[0];
  const text = primary.ko ? `${client.nickname}님이 ${primary.nickname}님을 쓰러뜨렸어요!` : null;
  const event = {
    type: 'cloud-attack', floor,
    attackerId: client.id, attackerNickname: client.nickname,
    weapon: stats.id, weaponName: stats.name, weaponKind: stats.kind, weaponLevel: stats.level || 0,
    targetId: primary.id, targetNickname: primary.nickname,
    damage: primary.damage, totalDamage: stats.damage, hp: primary.hp, hpBefore: primary.hpBefore, ko: primary.ko, koMs: primary.koMs,
    cooldownMs: stats.cooldownMs, range: stats.range,
    x: primary.x, y: primary.y, dist: primary.dist, at: now, text,
    aim: { x: Math.round(aimX), y: Math.round(aimY), endX: Math.round(endX), endY: Math.round(endY), traveled: Math.round(Math.hypot(endX - ax, endY - ay)) },
    miss: false, aoe: Boolean(stats.aoeRadius), aoeRadius: stats.aoeRadius || 0,
    hits
  };
  cloudBroadcastFloor(floor, event, {});
  for (const h of hits) {
    if (h.vehicle) {
      cloudBroadcastFloor(floor, {
        type: 'cloud-vehicle-hit', floor, attackerId: client.id, targetId: h.id, targetNickname: h.nickname,
        vehicle: h.vehicle, destroyed: Boolean(h.vehicleDestroyed), x: h.x, y: h.y, at: now,
        text: h.vehicleDestroyed ? `${h.nickname}님의 ${h.vehicle.name}이(가) 파괴됐어요!` : null
      }, {});
    }
    if (!h.ko) continue;
    cloudBroadcastFloor(floor, {
      type: 'cloud-ko', floor, attackerId: client.id, attackerNickname: client.nickname,
      targetId: h.id, targetNickname: h.nickname, respawnAt: h.respawnAt,
      koMs: CLOUD_FIGHT_KO_MS, text: `${client.nickname}님이 ${h.nickname}님을 쓰러뜨렸어요!`, at: now
    }, {});
  }
  // v5.0.0: PvP 5% 약탈 (사람을 쓰러뜨린 사람이 상대 보유 현금의 5% 획득)
  if (client.account && hits.some((h) => h.ko)) {
    const attackerUsername = client.account.username;
    const pairs = targets.filter((t) => t.account && t.account.username !== attackerUsername).map((t) => ({ tgt: t, username: t.account.username }));
    if (pairs.length) {
      (async () => {
        let attackerCit = null;
        for (const pair of pairs) {
          try {
            const loot = await cloudApplyPvpLoot(attackerUsername, pair.username);
            if (!loot) continue;
            attackerCit = loot.attackerCitizen;
            sendCitizenSnapshotToAccount(pair.username, loot.victimCitizen);
            if (loot.amount > 0) {
              cloudBroadcastFloor(floor, {
                type: 'cloud-pvp-loot', floor,
                attackerId: client.id, attackerNickname: client.nickname, victimId: pair.tgt.id, victimNickname: pair.tgt.nickname,
                amount: loot.amount, percent: loot.percent, at: now,
                text: `${client.nickname}님이 ${pair.tgt.nickname}님의 현금 5%(${formatWon(loot.amount)})를 빼앗았어요!`
              }, {});
            }
          } catch (err) { reportDbError('cloud pvp loot', err); }
        }
        if (attackerCit) sendCitizenSnapshotToAccount(attackerUsername, attackerCit);
      })();
    }
  }
}

function handleCloudRespawn(client) {
  if (!client.cloudJoined) return;
  if (!client.cloudKoUntil) return;
  reviveCloudClient(client, { reason: 'respawn' });
}

// v4.4.0 · 6층 귀족 금고 전투/약탈 · 점프 · 방향(회전) WebSocket 핸들러
function cloudVaultKnockOut(tgt, now) {
  tgt.cloudHp = 0;
  tgt.cloudKoUntil = now + CLOUD_FIGHT_KO_MS;
  if (tgt.cloudKoimer) clearTimeout(tgt.cloudKoimer);
  tgt.cloudKoimer = setTimeout(() => {
    if (tgt.cloudKoUntil && tgt.cloudKoUntil <= Date.now() + 20) reviveCloudClient(tgt, { reason: 'timeout' });
  }, CLOUD_FIGHT_KO_MS + 10);
  if (typeof tgt.cloudKoimer.unref === 'function') tgt.cloudKoimer.unref();
}

async function handleCloudVaultHit(client, msg) {
  if (!client.cloudJoined) return;
  const reject = (code, message, extra = {}) => safeSend(client.ws, { type: 'cloud-error', code, message, ...extra });
  const floor = client.cloudFloor || 1;
  const now = Date.now();
  if (client.cloudHouse) { reject('in_house', '집 밖으로 나와야 금고에 도전할 수 있어요.'); return; }
  if (floor !== CLOUD_VAULT.floor) { reject('floor_restricted', '6층 귀족 금고 앞에서만 경찰과 전투할 수 있어요.'); return; }
  if (!client.account) { reject('login_required', '로그인한 계정만 금고에 도전할 수 있어요.'); return; }
  const tier = client.cloudTier || 1;
  // v5.0.0: 5층 귀족도 다른 귀족의 금고를 약탈할 수 있어요. (자기 금고만 제외)
  if (!CLOUD_VAULT.nobleCanRaid && tier >= CLOUD_VAULT.ownerTier) { reject('role_restricted', '귀족은 자기 금고의 경찰을 공격할 수 없어요.'); return; }
  if (tier < CLOUD_VAULT.minTier) { reject('role_restricted', '6층 강도·귀족은 2층 이상 주민만 할 수 있어요.'); return; }
  if (cloudIsKnockedOut(client)) { reject('knocked_out', '쓰러진 상태에서는 공격할 수 없어요. 잠시 후 다시 일어나요.'); return; }
  if (client.cloudSitting) { reject('sitting', '자리에서 일어나야 공격할 수 있어요.'); return; }
  if (client.cloudWork && now < client.cloudWork.endsAt) { reject('working', '근무 중에는 공격할 수 없어요.'); return; }
  if (now - (client.cloudLastVaultAttackAt || 0) < CLOUD_VAULT.attackCooldownMs) { reject('attack_cooldown', '아직 팔이 돌아오지 않았어요. 잠시만 기다려 주세요.'); return; }
  const ownerId = typeof msg.ownerId === 'string' ? msg.ownerId.trim() : '';
  if (!ownerId || !ownerId.startsWith('acct:')) { reject('unknown_vault', '그런 금고는 없어요.'); return; }
  const ownerUsername = ownerId.slice(5);
  if (ownerUsername === client.account.username) { reject('own_vault', '자기 금고는 약탈할 수 없어요.'); return; }
  const owner = await ownerInfoFor(ownerId);
  if (!owner || !owner.citizen || owner.citizen.tier < CLOUD_VAULT.ownerTier) { reject('unknown_vault', '6층 귀족의 금고가 아니에요.'); return; }
  const vault = await ensureCloudVaultFor(ownerId);
  if (!vault) { reject('unknown_vault', '금고를 불러오지 못했어요.'); return; }
  const slotPos = vaultSlotOf(vault.slot);
  const dist = Math.hypot((Number(client.cloudX) || 0) - slotPos.x, (Number(client.cloudY) || 0) - slotPos.y);
  if (dist > CLOUD_VAULT.openRange) {
    reject('out_of_range', `금고까지 너무 멀어요. 가까이 다가가세요. (${Math.round(dist)} / ${CLOUD_VAULT.openRange})`);
    return;
  }
  const alive = vault.police.filter((p) => p.hp > 0);
  if (!alive.length) { reject('vault_unprotected', '배치된 경찰이 없어요. 금고를 열 수 있어요.'); return; }
  // 공격력: 2층 이상이므로 장착 무기(있으면) 또는 맨손 15
  let stats = {
    id: null, name: '맨손', kind: 'melee', damage: CLOUD_FIGHT_DAMAGE, range: CLOUD_FIGHT_RANGE,
    cooldownMs: CLOUD_FIGHT_COOLDOWN_MS, aoeRadius: 0
  };
  if (client.cloudWeapon) {
    const lvl = (client.cloudWeaponLevels && client.cloudWeaponLevels[client.cloudWeapon]) || 1;
    const w = cloudWeaponStatsOf(client.cloudWeapon, lvl);
    if (w) stats = w;
  }
  client.cloudLastVaultAttackAt = now;
  const firstAlive = alive[0];
  const targets = stats.kind === 'aoe' ? alive : [firstAlive];
  const policeHits = [];
  for (const p of targets) {
    const idx = vault.police.indexOf(p);
    const hpBefore = p.hp;
    p.hp = Math.max(0, p.hp - stats.damage);
    policeHits.push({ index: idx, level: p.level, damage: stats.damage, hp: p.hp, hpBefore, maxHp: p.maxHp, ko: p.hp <= 0 });
  }
  // 경찰 반격: 살아 있는 경찰 각자 쿨다운(900ms)마다 공격력만큼 강도를 공격
  let policeDamage = 0;
  const policeAttackers = [];
  for (let i = 0; i < vault.police.length; i += 1) {
    const p = vault.police[i];
    if (p.hp <= 0) continue;
    const key = `${ownerId}:${p.id}`;
    if (now - (cloudPoliceCooldown.get(key) || 0) < CLOUD_VAULT.policeAttackCooldownMs) continue;
    cloudPoliceCooldown.set(key, now);
    policeDamage += p.attack;
    policeAttackers.push({ index: i, level: p.level, damage: p.attack });
  }
  const robberHpBefore = cloudHpOf(client);
  let robberHp = robberHpBefore;
  let robberKo = false;
  if (policeDamage > 0) {
    robberHp = Math.max(0, robberHpBefore - policeDamage);
    client.cloudHp = robberHp;
    if (robberHp <= 0) { robberKo = true; cloudVaultKnockOut(client, now); }
  }
  await saveCloudVault(vault);
  const ownerCoins = owner.citizen ? Math.max(0, Math.floor(Number(owner.citizen.coins) || 0)) : 0;
  const pubVault = publicVault(vault, { coins: ownerCoins }, owner.nickname, now);
  const primary = policeHits[0];
  const event = {
    type: 'cloud-vault-hit', floor,
    attackerId: client.id, attackerNickname: client.nickname,
    ownerId, ownerNickname: owner.nickname, slot: vault.slot, x: slotPos.x, y: slotPos.y,
    weapon: stats.id, weaponName: stats.name, weaponKind: stats.kind,
    policeIndex: primary.index, policeLevel: primary.level, damage: stats.damage,
    policeHp: primary.hp, policeHpBefore: primary.hpBefore, policeMaxHp: primary.maxHp, policeKo: primary.ko,
    policeHits, policeDamage, policeAttackers,
    robberHp, robberHpBefore, robberKo, koMs: robberKo ? CLOUD_FIGHT_KO_MS : 0, respawnAt: robberKo ? client.cloudKoUntil : 0,
    cooldownMs: CLOUD_VAULT.attackCooldownMs, at: now, vault: pubVault,
    text: primary.ko ? `${client.nickname}님이 Lv.${primary.level} 경찰을 쓰러뜨렸어요!` : null
  };
  cloudBroadcastFloor(floor, event, {});
  if (robberKo) {
    cloudBroadcastFloor(floor, {
      type: 'cloud-ko', floor, attackerId: `vault:${ownerId}`, attackerNickname: '경찰',
      targetId: client.id, targetNickname: client.nickname, respawnAt: client.cloudKoUntil,
      koMs: CLOUD_FIGHT_KO_MS, text: `${client.nickname}님이 경찰에게 제압당했어요!`, at: now
    }, {});
  }
  broadcastVaultState();
}

async function handleCloudVaultOpen(client, msg) {
  if (!client.cloudJoined) return;
  const reject = (code, message, extra = {}) => safeSend(client.ws, { type: 'cloud-error', code, message, ...extra });
  const floor = client.cloudFloor || 1;
  const now = Date.now();
  if (client.cloudHouse) { reject('in_house', '집 밖으로 나와야 금고를 열 수 있어요.'); return; }
  if (floor !== CLOUD_VAULT.floor) { reject('floor_restricted', '6층 귀족 금고에서만 약탈할 수 있어요.'); return; }
  if (!client.account) { reject('login_required', '로그인한 계정만 금고를 약탈할 수 있어요.'); return; }
  const tier = client.cloudTier || 1;
  // v5.0.0: 5층 귀족도 다른 귀족의 금고를 약탈할 수 있어요. (자기 금고만 제외)
  if (!CLOUD_VAULT.nobleCanRaid && tier >= CLOUD_VAULT.ownerTier) { reject('role_restricted', '귀족은 금고를 약탈할 수 없어요.'); return; }
  if (tier < CLOUD_VAULT.minTier) { reject('role_restricted', '금고 약탈은 2층 이상 주민만 할 수 있어요.'); return; }
  if (cloudIsKnockedOut(client)) { reject('knocked_out', '쓰러진 상태에서는 금고를 열 수 없어요. 잠시 후 다시 일어나요.'); return; }
  if (client.cloudSitting) { reject('sitting', '자리에서 일어나야 금고를 열 수 있어요.'); return; }
  if (client.cloudWork && now < client.cloudWork.endsAt) { reject('working', '근무 중에는 금고를 열 수 없어요.'); return; }
  const ownerId = typeof msg.ownerId === 'string' ? msg.ownerId.trim() : '';
  if (!ownerId || !ownerId.startsWith('acct:')) { reject('unknown_vault', '그런 금고는 없어요.'); return; }
  const ownerUsername = ownerId.slice(5);
  if (ownerUsername === client.account.username) { reject('own_vault', '자기 금고는 약탈할 수 없어요.'); return; }
  const owner = await ownerInfoFor(ownerId);
  if (!owner || !owner.citizen || owner.citizen.tier < CLOUD_VAULT.ownerTier) { reject('unknown_vault', '6층 귀족의 금고가 아니에요.'); return; }
  const vault = await ensureCloudVaultFor(ownerId);
  if (!vault) { reject('unknown_vault', '금고를 불러오지 못했어요.'); return; }
  const slotPos = vaultSlotOf(vault.slot);
  const dist = Math.hypot((Number(client.cloudX) || 0) - slotPos.x, (Number(client.cloudY) || 0) - slotPos.y);
  if (dist > CLOUD_VAULT.openRange) {
    reject('out_of_range', `금고까지 너무 멀어요. 가까이 다가가세요. (${Math.round(dist)} / ${CLOUD_VAULT.openRange})`);
    return;
  }
  // v4.4.0: 약탈 쿨다운을 먼저 확인 (약탈 후 경찰은 재정비되어 다시 서 있음)
  if (vault.lastRobbedAt && now < vault.lastRobbedAt + CLOUD_VAULT.cooldownMs) {
    const remaining = vault.lastRobbedAt + CLOUD_VAULT.cooldownMs - now;
    reject('vault_cooldown', `이 금고는 방금 털렸어요. ${Math.ceil(remaining / 1000)}초 뒤에 다시 노릴 수 있어요.`, { cooldownRemainingMs: remaining, cooldownUntil: vault.lastRobbedAt + CLOUD_VAULT.cooldownMs });
    return;
  }
  const alivePolice = vault.police.filter((p) => p.hp > 0).length;
  if (alivePolice > 0) {
    reject('police_remaining', `금고 앞 경찰 ${alivePolice}명을 모두 물리쳐야 금고를 열 수 있어요.`, { alivePolice });
    return;
  }
  // 원자적 약탈: 귀족 보유 현금의 20% 차감 → 강도 보유 현금 20% 가산
  const robberUsername = client.account.username;
  const robbed = await withCitizenLock(ownerUsername, async () => {
    const ownerCit = await loadCitizenFor(ownerUsername);
    const amount = Math.floor(ownerCit.coins * CLOUD_VAULT.robberyPercent / 100);
    ownerCit.coins = Math.max(0, ownerCit.coins - amount);
    await saveCitizenFor(ownerUsername, ownerCit);
    return { amount, ownerCit };
  });
  const robberCit = await withCitizenLock(robberUsername, async () => {
    const rCit = await loadCitizenFor(robberUsername);
    rCit.coins += robbed.amount;
    await saveCitizenFor(robberUsername, rCit);
    return rCit;
  });
  // 약탈 후: 금고 쿨다운 시작 + 경찰 재정비(HP 최대 회복, 다음 약탈까지 다시 지킴)
  vault.lastRobbedAt = now;
  for (const p of vault.police) p.hp = p.maxHp;
  await saveCloudVault(vault);
  sendCitizenSnapshotToAccount(ownerUsername, robbed.ownerCit);
  sendCitizenSnapshotToAccount(robberUsername, robberCit);
  const pubVault = publicVault(vault, robbed.ownerCit, owner.nickname, now);
  const text = `${client.nickname}님이 ${owner.nickname}님의 금고를 열어 ${formatWon(robbed.amount)}을(를) 가져갔어요!`;
  cloudBroadcastFloor(floor, {
    type: 'cloud-vault-robbed', floor, ownerId, ownerNickname: owner.nickname,
    robberId: client.id, robberNickname: client.nickname, amount: robbed.amount,
    robberyPercent: CLOUD_VAULT.robberyPercent, ownerCoins: robbed.ownerCit.coins, robberCoins: robberCit.coins,
    slot: vault.slot, x: slotPos.x, y: slotPos.y, at: now, vault: pubVault, text
  }, {});
  safeSend(client.ws, { type: 'cloud-vault-open-ok', ownerId, amount: robbed.amount, vault: pubVault, text });
  broadcastVaultState();
}

// v4.4.0: 클라이언트 주기 기운 동기화 — WS 재연결·타이밍으로 cloud-energy 푸시를 놓쳐도 회복분을 즉시 반영합니다.
async function handleCloudEnergySync(client) {
  if (!client.cloudJoined || !client.account) return;
  const username = client.account.username;
  try {
    const out = await withCitizenLock(username, async () => {
      const citizen = await loadCitizenFor(username);
      return citizen;
    });
    if (client.ws.readyState === client.ws.OPEN) {
      safeSend(client.ws, { type: 'cloud-energy', energy: out.energy, maxEnergy: CLOUD_ENERGY_MAX, energyRegenAt: out.energyRegenAt, at: Date.now() });
      safeSend(client.ws, { type: 'cloud-citizen', citizen: publicCitizen(out, username), energyOnly: true });
    }
  } catch (err) { reportDbError('cloud energy sync', err); }
}

function handleCloudJump(client) {
  if (!client.cloudJoined) return;
  if (cloudIsKnockedOut(client)) return;
  const now = Date.now();
  if (client.cloudJumpAt && now - client.cloudJumpAt < 400) return;
  client.cloudJumpAt = now;
  cloudScopeBroadcast(client, { type: 'cloud-jump', id: client.id, at: now, x: Number(client.cloudX) || 0, y: Number(client.cloudY) || 0 }, { except: client });
}

function handleCloudFace(client, msg) {
  if (!client.cloudJoined) return;
  const yaw = Number(msg.yaw);
  if (!Number.isFinite(yaw)) return;
  const norm = Math.atan2(Math.sin(yaw), Math.cos(yaw));
  client.cloudYaw = norm;
  cloudScopeBroadcast(client, { type: 'cloud-face', id: client.id, yaw: norm }, { except: client });
}


// v4.1.0 · 돌림판 도박장 WebSocket 핸들러 — 베팅 확정 · 베팅 취소 · 돌림판 돌리기
async function handleCloudCasinoBet(client, msg) {
  if (!client.cloudJoined) return;
  if (!client.account) {
    safeSend(client.ws, { type: 'cloud-error', code: 'login_required', message: '로그인하면 돌림판 도박에 참여해 돈을 걸 수 있어요.' });
    return;
  }
  if (client.account.is_banned) return;
  const seated = client.cloudSitting && casinoSeatIndex(client.cloudSitting.seatId) >= 0;
  if (!seated) {
    safeSend(client.ws, { type: 'cloud-error', code: 'not_seated', message: '도박장 테이블 의자에 앉아야 베팅할 수 있어요.' });
    return;
  }
  const floor = client.cloudFloor || 1;
  const table = casinoTableFor(floor);
  if (table.phase !== 'betting') {
    safeSend(client.ws, { type: 'cloud-error', code: 'casino_spinning', message: '돌림판이 돌아가는 중이에요. 끝나면 다시 베팅하세요.' });
    return;
  }
  const amount = Math.floor(Number(msg.amount));
  if (!Number.isFinite(amount) || amount < 1 || amount > CLOUD_CASINO_MAX_BET) {
    safeSend(client.ws, { type: 'cloud-error', code: 'invalid_bet', message: `판돈은 1원부터 ${formatWon(CLOUD_CASINO_MAX_BET)}까지 걸 수 있어요.` });
    return;
  }
  const seatId = client.cloudSitting.seatId;
  const seatIndex = casinoSeatIndex(seatId);
  const username = client.account.username;
  const outcome = await withCitizenLock(username, async () => {
    const citizen = await loadCitizenFor(username);
    const existing = table.bets.get(client.id);
    const prev = existing ? existing.amount : 0;
    const delta = amount - prev;
    const adminUnlimited = cloudIsAdminAccount(client.account);
    if (delta > 0 && !adminUnlimited && citizen.coins < delta) {
      return { ok: false, code: 'insufficient_coins', message: `원이 부족해요. (필요 ${formatWon(delta)}, 보유 ${formatWon(citizen.coins)})`, coins: citizen.coins };
    }
    if (!adminUnlimited) citizen.coins -= delta;
    await saveCitizenFor(username, citizen);
    table.bets.set(client.id, {
      id: client.id, nickname: client.nickname, seatId, seatIndex, amount,
      color: CLOUD_CASINO_COLORS[seatIndex % CLOUD_CASINO_COLORS.length]
    });
    return { ok: true, citizen };
  });
  if (!outcome.ok) {
    safeSend(client.ws, { type: 'cloud-error', code: outcome.code, message: outcome.message, coins: outcome.coins });
    return;
  }
  safeSend(client.ws, { type: 'cloud-citizen', citizen: publicCitizen(outcome.citizen, username) });
  broadcastCasinoState(floor);
}

async function handleCloudCasinoCancel(client) {
  if (!client.cloudJoined) return;
  const floor = client.cloudFloor || 1;
  const table = casinoTableFor(floor);
  if (!table.bets.has(client.id)) return;
  if (table.phase !== 'betting') {
    safeSend(client.ws, { type: 'cloud-error', code: 'casino_spinning', message: '돌림판이 돌아가는 중에는 베팅을 취소할 수 없어요.' });
    return;
  }
  await dropCasinoBet(client);
}

function handleCloudCasinoSpin(client, msg) {
  if (!client.cloudJoined) return;
  if (!client.account) {
    safeSend(client.ws, { type: 'cloud-error', code: 'login_required', message: '로그인해야 돌림판을 돌릴 수 있어요.' });
    return;
  }
  const seated = client.cloudSitting && casinoSeatIndex(client.cloudSitting.seatId) >= 0;
  if (!seated) {
    safeSend(client.ws, { type: 'cloud-error', code: 'not_seated', message: '도박장 테이블 의자에 앉아야 돌림판을 돌릴 수 있어요.' });
    return;
  }
  const floor = client.cloudFloor || 1;
  const table = casinoTableFor(floor);
  if (table.phase !== 'betting') {
    safeSend(client.ws, { type: 'cloud-error', code: 'casino_spinning', message: '돌림판이 이미 돌아가고 있어요.' });
    return;
  }
  const ordered = casinoBetsOrdered(table);
  const total = ordered.reduce((n, b) => n + b.amount, 0);
  if (ordered.length < CLOUD_CASINO_MIN_PLAYERS) {
    safeSend(client.ws, { type: 'cloud-error', code: 'casino_need_players', message: `2명 이상 앉아서 베팅을 확정해야 돌림판을 돌릴 수 있어요. (지금 ${ordered.length}명)` });
    return;
  }
  // 공정 난수: 건 금액 비율만큼의 가중 추첨으로 승자를 정하고, 승자 섹터 안의 임의 지점에 멈춥니다.
  const roll = crypto.randomInt(0, total);
  let acc = 0;
  let winner = ordered[ordered.length - 1];
  let sectorStartFrac = 0;
  let sectorEndFrac = 1;
  for (const bet of ordered) {
    const start = acc;
    acc += bet.amount;
    if (roll < acc) { winner = bet; sectorStartFrac = start / total; sectorEndFrac = acc / total; break; }
  }
  const pickMilli = crypto.randomInt(0, 1000000) / 1000000;
  const point = (sectorStartFrac + pickMilli * (sectorEndFrac - sectorStartFrac)) * Math.PI * 2;
  const stopAngle = (Math.PI * 2 - point) % (Math.PI * 2);
  const now = Date.now();
  const snapshot = ordered.map((b) => ({ id: b.id, nickname: b.nickname, seatId: b.seatId, seatIndex: b.seatIndex, amount: b.amount, color: b.color, probability: b.amount / total }));
  const spin = {
    roundId: table.roundId, winnerId: winner.id, winnerNickname: winner.nickname, winnerSeatId: winner.seatId, winnerColor: winner.color,
    total, bets: snapshot, stopAngle, durationMs: CLOUD_CASINO_SPIN_MS, startedAt: now, endsAt: now + CLOUD_CASINO_SPIN_MS
  };
  table.phase = 'spinning';
  table.spin = spin;
  const roundId = table.roundId;
  // 원자적 정산: 승자에게 팟 전체(다른 사람이 건 돈 포함) 지급 — 패자의 판돈은 이미 베팅 확정 시 차감됨
  const winnerUsername = winner.id.startsWith('acct:') ? winner.id.slice(5) : null;
  if (winnerUsername) {
    withCitizenLock(winnerUsername, async () => {
      const citizen = await loadCitizenFor(winnerUsername);
      citizen.coins += total;
      await saveCitizenFor(winnerUsername, citizen);
      return citizen;
    }).then((citizen) => sendCitizenSnapshotToAccount(winnerUsername, citizen)).catch((err) => reportDbError('casino settle', err));
  }
  // 돌림판이 멈출 때(약 4.2초 뒤) 승자 말풍선으로 결과를 알립니다 — 바퀴가 도는 동안에는 승자를 미리 보여 주지 않습니다.
  const winnerClient = Array.from(cloudClients).find((c) => c.id === winner.id && (c.cloudFloor || 1) === floor);
  const winnerCoords = winnerClient ? { x: winnerClient.cloudX, y: winnerClient.cloudY, cloudAvatar: winnerClient.cloudAvatar || null } : (winner.x != null ? { x: winner.x, y: winner.y, cloudAvatar: null } : { x: client.cloudX, y: client.cloudY, cloudAvatar: null });
  cloudBroadcastFloor(floor, { type: 'cloud-casino-spin', spin, state: publicCasinoState(floor) }, {});
  if (table.timer) clearTimeout(table.timer);
  table.timer = setTimeout(() => {
    if (table.spin !== spin) return;
    table.lastResult = {
      roundId, winnerId: winner.id, winnerNickname: winner.nickname, winnerSeatId: winner.seatId, winnerColor: winner.color,
      total, bets: snapshot, endedAt: new Date().toISOString()
    };
    table.bets = new Map();
    table.spin = null;
    table.phase = 'betting';
    table.roundId = crypto.randomUUID();
    const bubble = {
      id: crypto.randomUUID(), senderId: winner.id, nickname: winner.nickname, cloudAvatar: winnerCoords.cloudAvatar,
      mode: 'talk', text: `돌림판에서 ${formatWon(total)}을(를) 땄어요!`, x: winnerCoords.x, y: winnerCoords.y,
      floor, createdAt: new Date().toISOString()
    };
    cloudBubbles.push(bubble);
    pruneCloudBubbles();
    cloudBroadcastFloor(floor, { type: 'cloud-say', bubble });
    cloudBroadcastFloor(floor, { type: 'cloud-casino-end', result: table.lastResult, state: publicCasinoState(floor) }, {});
  }, CLOUD_CASINO_SPIN_MS + 150);
}

async function handleCloudFloor(client, msg) {
  if (!client.cloudJoined) return;
  if (client.cloudHouse) {
    safeSend(client.ws, { type: 'cloud-error', code: 'in_house', message: '집 안에서는 층을 이동할 수 없어요. 먼저 집 밖으로 나와 주세요.' });
    return;
  }
  const floor = Number(msg.floor);
  if (!Number.isInteger(floor) || floor < 1 || floor > CLOUD_CITY_FLOORS) {
    safeSend(client.ws, { type: 'cloud-error', code: 'invalid_floor', message: `층은 1~${CLOUD_CITY_FLOORS} 사이여야 해요.` });
    return;
  }
  let tier = client.cloudTier || 1;
  let citizen = null;
  if (client.account) {
    try { citizen = await loadCitizenFor(client.account.username); tier = citizen.tier; } catch (err) { reportDbError('ws cloud floor load', err); }
  }
  if (floor === CLOUD_FLOOR6 && tier < CLOUD_FLOOR6_MIN_TIER) {
    safeSend(client.ws, { type: 'cloud-error', code: 'floor_restricted', message: '6층은 2층 이상부터 입장할 수 있어요. (1층 새내기는 예외적으로 6층 진입 불가)' });
    return;
  }
  // v5.0.0: 7층(2층 이상) · 8층(3층 이상) 진입 규칙
  const floorDeny = cloudFloorDeny(tier, floor);
  if (floorDeny) {
    safeSend(client.ws, { type: 'cloud-error', ...floorDeny });
    return;
  }
  client.cloudTier = tier;
  if (citizen) {
    if (citizen.currentFloor !== floor) {
      citizen.currentFloor = floor;
      try { await saveCitizenFor(client.account.username, citizen); } catch (err) { reportDbError('ws cloud floor save', err); }
    }
    if (floor === CLOUD_FLOOR6 && tier >= CLOUD_VAULT.ownerTier) { try { await ensureCloudVaultFor(citizenAccountId(client.account.username)); } catch (_) {} }
    client.cloudTier = tier;
    safeSend(client.ws, { type: 'cloud-citizen', citizen: publicCitizen(citizen, client.account.username) });
    if (floor === CLOUD_FLOOR6) broadcastVaultState();
  }
  moveClientToFloor(client, floor, { announce: true });
}

function handleCloudSay(client, msg) {
  if (!client.cloudJoined) return;
  if (client.account && client.account.is_banned) return;
  const mode = msg.mode === 'think' ? 'think' : 'talk';
  let text = typeof msg.text === 'string'
    ? msg.text.replace(/\r/g, '').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim()
    : '';
  if (!text) return;
  const chars = Array.from(text);
  if (chars.length > MAX_CLOUD_TEXT_LENGTH) text = chars.slice(0, MAX_CLOUD_TEXT_LENGTH).join('');

  const now = Date.now();
  client.cloudRecent = (client.cloudRecent || []).filter((t) => now - t < RATE_WINDOW_MS);
  if (client.cloudRecent.length >= RATE_MAX_MESSAGES) {
    safeSend(client.ws, { type: 'cloud-error', code: 'rate_limited', message: '너무 빠르게 말하고 있어요. 잠시 후 다시 시도해 주세요.' });
    return;
  }
  client.cloudRecent.push(now);

  const bubble = {
    id: crypto.randomUUID(),
    senderId: client.id,
    nickname: client.nickname,
    cloudAvatar: client.cloudAvatar || null,
    mode,
    text,
    x: client.cloudX,
    y: client.cloudY,
    floor: client.cloudFloor || 1,
    house: client.cloudHouse ? client.cloudHouse.ownerId : undefined,
    createdAt: new Date(now).toISOString()
  };
  if (client.cloudHouse) {
    cloudBubbles.push(bubble);
    pruneCloudBubbles();
    cloudHouseBroadcast(client.cloudHouse.ownerId, { type: 'cloud-say', bubble });
    return;
  }
  cloudBubbles.push(bubble);
  pruneCloudBubbles();
  cloudBroadcastFloor(client.cloudFloor || 1, { type: 'cloud-say', bubble });
}

async function handleCloudAvatar(client, msg) {
  const checked = validateCloudAvatar(msg.cloudAvatar);
  if (checked.error || !checked.value) {
    safeSend(client.ws, { type: 'cloud-error', code: 'invalid_cloud_avatar', message: checked.error || '구름 아바타 설정이 올바르지 않아요.' });
    return;
  }
  const avatar = checked.value;
  client.cloudAvatar = avatar;
  if (client.account) {
    try { await saveCloudAvatarFor(client.account.username, avatar); } catch (err) { reportDbError('cloud avatar save', err); }
  }
  if (client.cloudJoined) {
    cloudBroadcastFloor(client.cloudFloor || 1, { type: 'cloud-avatar', id: client.id, cloudAvatar: avatar });
    safeSend(client.ws, { type: 'cloud-avatar-saved', cloudAvatar: avatar, persisted: Boolean(client.account) });
  } else {
    safeSend(client.ws, { type: 'cloud-avatar-saved', cloudAvatar: avatar, persisted: Boolean(client.account) });
  }
}

function handleCloudInvite(client, msg) {
  const targetId = typeof msg.targetId === 'string' ? msg.targetId.trim() : '';
  const rawCode = typeof msg.roomCode === 'string' ? msg.roomCode.trim().toUpperCase() : '';
  const room = CODE_PATTERN.test(rawCode) ? rooms.get(rawCode) : null;
  if (!client.id || !targetId || !room || room.isFree) {
    safeSend(client.ws, { type: 'cloud-invite-sent', ok: false, code: 'invalid_invite', roomCode: rawCode || null });
    return;
  }
  if (targetId === client.id) {
    safeSend(client.ws, { type: 'cloud-invite-sent', ok: false, code: 'self_invite', roomCode: rawCode });
    return;
  }
  const fromNickname = client.nickname || (client.account ? (client.account.nickname || client.account.username) : '친구');
  const delivered = sendToUserId(targetId, {
    type: 'cloud-invite',
    from: { id: client.id, nickname: fromNickname },
    roomCode: rawCode,
    roomName: room.name,
    createdAt: new Date().toISOString()
  }, { except: client });
  safeSend(client.ws, { type: 'cloud-invite-sent', ok: true, delivered, roomCode: rawCode });
}

// v5.0.0: 탈것 재소환 — 파괴된 탈것을 쿨다운(20초)이 지나면 무료로 다시 소환합니다.
function handleCloudVehicleSummon(client, msg) {
  if (!client.cloudJoined) return;
  const now = Date.now();
  if (!client.cloudVehicleDown) {
    safeSend(client.ws, { type: 'cloud-vehicle-state', vehicleId: client.cloudVehicle, hp: client.cloudVehicleHp ? client.cloudVehicleHp.hp : cloudVehicleMaxHp(client.cloudVehicle), maxHp: cloudVehicleMaxHp(client.cloudVehicle), cooldownUntil: 0 });
    return;
  }
  if (now < (client.cloudVehicleDownUntil || 0)) {
    safeSend(client.ws, { type: 'cloud-error', code: 'vehicle_cooldown', message: `탈것이 파괴돼 재소환까지 ${Math.ceil((client.cloudVehicleDownUntil - now) / 1000)}초 남았어요.`, cooldownUntil: client.cloudVehicleDownUntil });
    return;
  }
  const vehicleId = client.cloudVehicleDownId || client.cloudVehicle || null;
  if (!vehicleId) { safeSend(client.ws, { type: 'cloud-error', code: 'nothing_to_summon', message: '다시 소환할 탈것이 없어요.' }); return; }
  const item = CLOUD_ITEMS[vehicleId];
  if (vehicleId === 'cloud_jet' || vehicleId === 'tank') client.cloudWeapon = vehicleId;
  else if (item && item.kind === 'vehicle') client.cloudVehicle = vehicleId;
  const maxHp = cloudRestoreVehicleRuntime(client, vehicleId);
  safeSend(client.ws, { type: 'cloud-vehicle-state', vehicleId, hp: maxHp, maxHp, cooldownUntil: 0, summoned: true });
}

async function handleCloudTransferWs(client, msg) {
  if (!client.cloudJoined) return;
  if (!client.account) { safeSend(client.ws, { type: 'cloud-error', code: 'login_required', message: '로그인해야 송금할 수 있어요.' }); return; }
  const out = await performCloudTransfer(client.account, msg);
  safeSend(client.ws, { type: out.status === 200 ? 'cloud-transfer-ok' : 'cloud-error', ...out.body, ...(out.status === 200 ? {} : { code: out.body.code, message: out.body.error }) });
}

// ---- v5.0.0: 지상 사막 서바이벌 --------------------------------
function cloudGroundClients() {
  return Array.from(cloudClients).filter((c) => c.cloudJoined && c.cloudInGround);
}
function cloudGroundParticipant(client) {
  const lv = client.cloudGroundWeaponLevel || 1;
  return {
    id: client.id, nickname: client.nickname, cloudAvatar: client.cloudAvatar || null,
    x: Number(client.cloudGroundX) || CLOUD_GROUND.spawn.x, y: Number(client.cloudGroundY) || CLOUD_GROUND.spawn.y,
    hp: client.cloudGroundHp == null ? CLOUD_FIGHT_HP_MAX : client.cloudGroundHp,
    ko: Boolean(client.cloudGroundKoUntil && client.cloudGroundKoUntil > Date.now()),
    weaponLevel: lv, damage: CLOUD_GROUND.basicGunDamage + (lv - 1) * CLOUD_GROUND.upgradeDamagePerLevel
  };
}
function cloudGroundBroadcast(payload, except = null) {
  for (const c of cloudGroundClients()) {
    if (except && c === except) continue;
    safeSend(c.ws, payload);
  }
}
async function handleCloudGroundJoin(client, msg) {
  if (!client.cloudJoined) return;
  if (client.cloudHouse) { safeSend(client.ws, { type: 'cloud-error', code: 'in_house', message: '먼저 집 밖으로 나와 주세요.' }); return; }
  client.cloudInGround = true;
  client.cloudInHeaven = false;
  client.cloudGroundX = CLOUD_GROUND.spawn.x;
  client.cloudGroundY = CLOUD_GROUND.spawn.y;
  client.cloudGroundHp = CLOUD_FIGHT_HP_MAX;
  client.cloudGroundKoUntil = 0;
  let ground = defaultGround();
  if (client.account) {
    try {
      const cit = await loadCitizenFor(client.account.username);
      ground = normalizeGround(cit.ground);
    } catch (_) {}
  }
  client.cloudGroundWeaponLevel = ground.weaponLevel;
  const participants = cloudGroundClients().map(cloudGroundParticipant);
  safeSend(client.ws, {
    type: 'cloud-ground-joined', floor: 0, zone: 'ground',
    you: cloudGroundParticipant(client), ground, participants,
    config: { ...CLOUD_GROUND, heaven: { ...CLOUD_HEAVEN } },
    gun: { level: ground.weaponLevel, damage: CLOUD_GROUND.basicGunDamage + (ground.weaponLevel - 1) * CLOUD_GROUND.upgradeDamagePerLevel, range: CLOUD_GROUND.basicGunRange },
    isolated: true, note: '지상에서는 기존 보유 자본·아이템을 쓸 수 없어요. 기본 총과 지상 전용 크레딧만 사용해요.'
  });
  cloudGroundBroadcast({ type: 'cloud-ground-peer-joined', participant: cloudGroundParticipant(client), count: cloudGroundClients().length }, client);
}
function handleCloudGroundMove(client, msg) {
  if (!client.cloudJoined || !client.cloudInGround) return;
  const x = Number(msg.x);
  const y = Number(msg.y);
  if (!Number.isFinite(x) || !Number.isFinite(y)) return;
  const now = Date.now();
  if (client.cloudGroundLastMoveAt && now - client.cloudGroundLastMoveAt < 25) return;
  client.cloudGroundLastMoveAt = now;
  client.cloudGroundX = Math.max(20, Math.min(CLOUD_GROUND.width - 20, x));
  client.cloudGroundY = Math.max(20, Math.min(CLOUD_GROUND.height - 20, y));
  cloudGroundBroadcast({ type: 'cloud-ground-move', id: client.id, x: Math.round(client.cloudGroundX), y: Math.round(client.cloudGroundY) }, client);
}
function handleCloudGroundLeave(client) {
  if (!client.cloudInGround) return;
  client.cloudInGround = false;
  cloudGroundBroadcast({ type: 'cloud-ground-left', id: client.id, count: cloudGroundClients().length });
}
async function handleCloudGroundAttack(client, msg) {
  if (!client.cloudJoined || !client.cloudInGround) return;
  const now = Date.now();
  const reject = (code, message, extra = {}) => safeSend(client.ws, { type: 'cloud-error', code, message, ...extra });
  if (client.cloudGroundKoUntil && client.cloudGroundKoUntil > now) { reject('knocked_out', '쓰러진 상태에서는 쏠 수 없어요.'); return; }
  const lv = Math.max(1, client.cloudGroundWeaponLevel || 1);
  const damage = CLOUD_GROUND.basicGunDamage + (lv - 1) * CLOUD_GROUND.upgradeDamagePerLevel;
  const cooldownMs = 420;
  if (now - (client.cloudGroundLastAttackAt || 0) < cooldownMs) { reject('attack_cooldown', '아직 총이 식지 않았어요.'); return; }
  const ax = Number(client.cloudGroundX) || CLOUD_GROUND.spawn.x;
  const ay = Number(client.cloudGroundY) || CLOUD_GROUND.spawn.y;
  const targetId = typeof msg.targetId === 'string' ? msg.targetId : '';
  const hasAim = Number.isFinite(Number(msg.aimX)) && Number.isFinite(Number(msg.aimY));
  let aimX = hasAim ? Number(msg.aimX) : ax;
  let aimY = hasAim ? Number(msg.aimY) : ay;
  const cands = cloudGroundClients().filter((c) => c !== client && !(c.cloudGroundKoUntil && c.cloudGroundKoUntil > now));
  let target = null;
  if (targetId) {
    target = cands.find((c) => c.id === targetId) || null;
    if (target) { aimX = Number(target.cloudGroundX) || 0; aimY = Number(target.cloudGroundY) || 0; }
  } else if (hasAim) {
    let dx = aimX - ax;
    let dy = aimY - ay;
    let len = Math.hypot(dx, dy);
    if (len < 1) { dx = 0; dy = 1; len = 1; }
    const ux = dx / len; const uy = dy / len;
    const travel = Math.min(len, CLOUD_GROUND.basicGunRange);
    let best = null; let bestAlong = Infinity;
    for (const c of cands) {
      const cx = Number(c.cloudGroundX) || 0; const cy = Number(c.cloudGroundY) || 0;
      const along = (cx - ax) * ux + (cy - ay) * uy;
      if (along < 0 || along > travel + 48) continue;
      const perp = Math.abs((cx - ax) * (-uy) + (cy - ay) * ux);
      if (perp <= 48 && along < bestAlong) { bestAlong = along; best = c; }
    }
    target = best;
  } else {
    reject('invalid_target', '조준할 위치나 상대를 지정해 주세요.');
    return;
  }
  client.cloudGroundLastAttackAt = now;
  const dist = target ? Math.hypot((Number(target.cloudGroundX) || 0) - ax, (Number(target.cloudGroundY) || 0) - ay) : Math.hypot(aimX - ax, aimY - ay);
  if (!target) {
    cloudGroundBroadcast({
      type: 'cloud-ground-attack', attackerId: client.id, attackerNickname: client.nickname,
      aimX: Math.round(aimX), aimY: Math.round(aimY), damage: 0, miss: true, hits: [], at: now, damageBase: damage, weaponLevel: lv
    }, client);
    safeSend(client.ws, { type: 'cloud-ground-attack', attackerId: client.id, attackerNickname: client.nickname, aimX: Math.round(aimX), aimY: Math.round(aimY), damage: 0, miss: true, hits: [], at: now, self: true, weaponLevel: lv });
    return;
  }
  if (dist > CLOUD_GROUND.basicGunRange) { reject('out_of_range', `사거리가 닿지 않아요. (${Math.round(dist)} / ${CLOUD_GROUND.basicGunRange})`); return; }
  const hpBefore = target.cloudGroundHp == null ? CLOUD_FIGHT_HP_MAX : target.cloudGroundHp;
  const hp = Math.max(0, hpBefore - damage);
  target.cloudGroundHp = hp;
  let ko = false;
  if (hp <= 0) {
    ko = true;
    target.cloudGroundKoUntil = now + CLOUD_FIGHT_KO_MS;
    setTimeout(() => {
      if (target.cloudGroundKoUntil && target.cloudGroundKoUntil <= Date.now() + 20) {
        target.cloudGroundKoUntil = 0;
        target.cloudGroundHp = CLOUD_FIGHT_HP_MAX;
        target.cloudGroundX = CLOUD_GROUND.spawn.x;
        target.cloudGroundY = CLOUD_GROUND.spawn.y;
        cloudGroundBroadcast({ type: 'cloud-ground-respawn', id: target.id, x: target.cloudGroundX, y: target.cloudGroundY, hp: CLOUD_FIGHT_HP_MAX });
      }
    }, CLOUD_FIGHT_KO_MS + 10);
  }
  const event = {
    type: 'cloud-ground-attack', attackerId: client.id, attackerNickname: client.nickname,
    targetId: target.id, targetNickname: target.nickname, aimX: Math.round(aimX), aimY: Math.round(aimY),
    damage, hp, hpBefore, ko, miss: false, kills: null, heavenUnlocked: false, animalKill: false, at: now, weaponLevel: lv,
    hits: [{ id: target.id, nickname: target.nickname, damage, hp, hpBefore, ko }]
  };
  let killerGround = null;
  if (ko && client.account) {
    const killerUsername = client.account.username;
    const victimUsername = target.account ? target.account.username : null;
    const usernames = [killerUsername, victimUsername].filter(Boolean);
    try {
      const out = await withCitizenLocks(usernames, async () => {
        const killerCit = await loadCitizenFor(killerUsername);
        const g = normalizeGround(killerCit.ground);
        g.kills += 1;
        let unlockedNow = false;
        if (!g.heavenUnlocked && g.kills >= CLOUD_GROUND.heavenKillsRequired) { g.heavenUnlocked = true; unlockedNow = true; }
        killerCit.ground = g;
        await saveCitizenFor(killerUsername, killerCit, { skipRegen: true });
        let victimCit = null;
        if (victimUsername && victimUsername !== killerUsername) {
          victimCit = await loadCitizenFor(victimUsername);
          victimCit.ground = normalizeGround(victimCit.ground);
          await saveCitizenFor(victimUsername, victimCit, { skipRegen: true });
        }
        return { g, unlockedNow, killerCit, victimCit };
      });
      killerGround = out.g;
      event.kills = out.g.kills;
      event.heavenUnlocked = out.unlockedNow;
      event.killsToHeaven = Math.max(0, CLOUD_GROUND.heavenKillsRequired - out.g.kills);
      safeSend(client.ws, { type: 'cloud-ground-state', ground: out.g, heavenUnlocked: out.g.heavenUnlocked });
      if (out.unlockedNow) {
        cloudGroundBroadcast({ type: 'cloud-heaven-unlocked', id: client.id, nickname: client.nickname, kills: out.g.kills, required: CLOUD_GROUND.heavenKillsRequired, at: now, text: `${client.nickname}님이 지상에서 ${CLOUD_GROUND.heavenKillsRequired}명을 쓰러뜨려 '천국' 입장을 해금했어요!` });
      }
    } catch (err) { reportDbError('cloud ground kill', err); }
  }
  cloudGroundBroadcast(event, null);
}

// ---- v5.0.0: 7층 클래시 로얄 매칭 · 릴레이 --------------------------------
function cloudRoyaleClear(client) {
  const idx = cloudRoyaleWaiters.indexOf(client);
  if (idx >= 0) cloudRoyaleWaiters.splice(idx, 1);
  const match = client.cloudRoyale || null;
  client.cloudRoyale = null;
  return match;
}
function handleCloudRoyaleJoin(client, msg) {
  if (!client.cloudJoined) return;
  if ((client.cloudFloor || 1) !== CLOUD_ROYALE.floor) {
    safeSend(client.ws, { type: 'cloud-error', code: 'floor_restricted', message: '클래시 로얄은 7층 클래시 아레나에서만 즐길 수 있어요.', requiredFloor: CLOUD_ROYALE.floor });
    return;
  }
  if (client.cloudRoyale) { safeSend(client.ws, { type: 'cloud-error', code: 'already_in_match', message: '이미 대전 중이에요.' }); return; }
  const wi = cloudRoyaleWaiters.indexOf(client);
  if (wi >= 0) cloudRoyaleWaiters.splice(wi, 1);
  // 같은 계정의 다른 소켓·이미 대전 중인 사람은 건너뜀
  let oppIndex = -1;
  for (let i = 0; i < cloudRoyaleWaiters.length; i += 1) {
    const w = cloudRoyaleWaiters[i];
    if (w === client || !w.cloudJoined) continue;
    if (w.ws.readyState !== w.ws.OPEN) continue;
    if (w.id === client.id) continue;
    if (w.cloudRoyale) continue;
    oppIndex = i; break;
  }
  if (oppIndex >= 0) {
    const opponent = cloudRoyaleWaiters.splice(oppIndex, 1)[0];
    const matchId = crypto.randomUUID();
    client.cloudRoyale = { matchId, side: 'right', opponentId: opponent.id, opponentNickname: opponent.nickname };
    opponent.cloudRoyale = { matchId, side: 'left', opponentId: client.id, opponentNickname: client.nickname };
    const config = { ...CLOUD_ROYALE };
    safeSend(client.ws, { type: 'cloud-royale-start', matchId, side: 'right', vsAI: false, opponent: { id: opponent.id, nickname: opponent.nickname, cloudAvatar: opponent.cloudAvatar || null }, config });
    safeSend(opponent.ws, { type: 'cloud-royale-start', matchId, side: 'left', vsAI: false, opponent: { id: client.id, nickname: client.nickname, cloudAvatar: client.cloudAvatar || null }, config });
    return;
  }
  cloudRoyaleWaiters.push(client);
  safeSend(client.ws, { type: 'cloud-royale-waiting', queue: cloudRoyaleWaiters.length, config: { ...CLOUD_ROYALE }, vsAI: true, message: '상대를 기다리는 중이에요. AI와 바로 대전할 수도 있어요.' });
}
function handleCloudRoyaleAction(client, msg) {
  if (!client.cloudRoyale) return;
  const opp = cloudClients.size ? Array.from(cloudClients).find((c) => c.id === client.cloudRoyale.opponentId && c.cloudRoyale && c.cloudRoyale.matchId === client.cloudRoyale.matchId) : null;
  if (!opp) {
    safeSend(client.ws, { type: 'cloud-royale-end', matchId: client.cloudRoyale.matchId, reason: 'opponent_left', won: true, text: '상대가 나가서 승리했어요!' });
    client.cloudRoyale = null;
    return;
  }
  safeSend(opp.ws, { type: 'cloud-royale-action', matchId: client.cloudRoyale.matchId, from: client.id, fromSide: client.cloudRoyale.side, action: msg.action });
}
function handleCloudRoyaleLeave(client) {
  const match = cloudRoyaleClear(client);
  if (match) {
    const opp = Array.from(cloudClients).find((c) => c.id === match.opponentId && c.cloudRoyale && c.cloudRoyale.matchId === match.matchId);
    if (opp) {
      opp.cloudRoyale = null;
      safeSend(opp.ws, { type: 'cloud-royale-end', matchId: match.matchId, reason: 'opponent_left', won: true, text: '상대가 나가서 승리했어요!' });
    }
  }
  safeSend(client.ws, { type: 'cloud-royale-left' });
}

// ---- v5.0.0: 8층 닥터 둠 — 무적 보스의 주기적 공격 패턴 · 사망 시 무손실 1층 귀환 ----
let cloudDoomPatternIndex = 0;
async function tickCloudDoom() {
  const now = Date.now();
  for (const client of Array.from(cloudClients)) {
    if (!client.cloudJoined || client.cloudHouse) continue;
    if ((client.cloudFloor || 1) !== CLOUD_DOOM.floor) continue;
    if (cloudIsKnockedOut(client)) continue;
    const dx = (Number(client.cloudX) || 0) - CLOUD_DOOM.x;
    const dy = (Number(client.cloudY) || 0) - CLOUD_DOOM.y;
    if (Math.hypot(dx, dy) > CLOUD_DOOM.attackRange) continue;
    if (now - (client.cloudDoomHitAt || 0) < CLOUD_DOOM.attackCooldownMs) continue;
    client.cloudDoomHitAt = now;
    cloudDoomPatternIndex = (cloudDoomPatternIndex + 1) % 3;
    const pattern = ['energy_blast', 'missile_barrage', 'ground_slam'][cloudDoomPatternIndex];
    const damage = CLOUD_DOOM.attackDamage + cloudDoomPatternIndex * 10;
    const hpBefore = cloudHpOf(client);
    const hp = Math.max(0, hpBefore - damage);
    client.cloudHp = hp;
    const killed = hp <= 0;
    cloudBroadcastFloor(CLOUD_DOOM.floor, {
      type: 'cloud-doom-attack', floor: CLOUD_DOOM.floor, bossId: 'doom', bossName: CLOUD_DOOM.name,
      x: CLOUD_DOOM.x, y: CLOUD_DOOM.y, pattern, invincible: Boolean(CLOUD_DOOM.invincible),
      targetId: client.id, targetNickname: client.nickname, damage, hp, hpBefore, ko: killed, at: now,
      text: killed ? `${client.nickname}님이 ${CLOUD_DOOM.name}에게 쓰러졌어요. 잃는 것 없이 1층으로 귀환합니다.` : null
    }, {});
    if (!killed) continue;
    safeSend(client.ws, { type: 'cloud-doom-kill', floor: CLOUD_DOOM.floor, targetId: client.id, noLoss: true, loss: 0, returnFloor: CLOUD_DOOM.returnFloor, message: `${CLOUD_DOOM.name}에게 쓰러졌어요. 아무것도 잃지 않고 1층으로 귀환합니다.` });
    // 무손실: 코인·아이템·계급 변화 없음. HP만 회복하고 1층으로 귀환.
    client.cloudKoUntil = 0;
    client.cloudHp = CLOUD_FIGHT_HP_MAX;
    if (client.account) {
      try {
        await withCitizenLock(client.account.username, async () => {
          const citizen = await loadCitizenFor(client.account.username);
          citizen.currentFloor = CLOUD_DOOM.returnFloor;
          await saveCitizenFor(client.account.username, citizen, { skipRegen: true });
          sendCitizenSnapshotToAccount(client.account.username, citizen);
        });
      } catch (err) { reportDbError('cloud doom return save', err); }
    }
    moveClientToFloor(client, CLOUD_DOOM.returnFloor, { announce: true });
  }
}
setInterval(() => { tickCloudDoom().catch((err) => reportDbError('cloud doom tick', err)); }, CLOUD_DOOM.patternIntervalMs).unref();

function leaveCloud(client) {
  if (!client.cloudJoined) return;
  if (client.cloudKoimer) { clearTimeout(client.cloudKoimer); client.cloudKoimer = null; }
  client.cloudKoUntil = 0;
  client.cloudHp = CLOUD_FIGHT_HP_MAX;
  client.cloudInArena = false;
  // v5.0.0: 지상·천국·클래시 로얄 상태 정리
  if (client.cloudInGround) handleCloudGroundLeave(client);
  client.cloudInGround = false;
  client.cloudInHeaven = false;
  try {
    const match = cloudRoyaleClear(client);
    if (match) {
      const opp = Array.from(cloudClients).find((c) => c.id === match.opponentId && c.cloudRoyale && c.cloudRoyale.matchId === match.matchId);
      if (opp) { opp.cloudRoyale = null; safeSend(opp.ws, { type: 'cloud-royale-end', matchId: match.matchId, reason: 'opponent_left', won: true, text: '상대가 나가서 승리했어요!' }); }
    }
  } catch (_) {}
  if (client.cloudHouse) {
    // v4.4.0: 집 안에 있던 채 연결이 끊기면 같은 집 사람들에게 알립니다.
    const houseOwner = client.cloudHouse.ownerId;
    client.cloudHouse = null;
    cloudClients.delete(client);
    cloudHouseBroadcast(houseOwner, { type: 'cloud-house-peer-left', ownerId: houseOwner, id: client.id, reason: 'leave', count: cloudHouseOccupants(houseOwner).length });
    return;
  }
  cancelClientWork(client, 'leave');
  if (client.cloudSitting && casinoSeatIndex(client.cloudSitting.seatId) >= 0) dropCasinoBet(client).catch(() => {});
  client.cloudJoined = false;
  cloudClients.delete(client);
  // Only announce the departure when this user has no other live cloud socket
  // (a reloading account briefly holds both the old and the new socket).
  const stillHere = Array.from(cloudClients).some((c) => c.id === client.id);
  if (stillHere) return;
  const floor = client.cloudFloor || 1;
  cloudBroadcastFloor(floor, { type: 'cloud-left', id: client.id, count: cloudFloorCount(floor) });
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
    active: true, // v3.8.1: false while the screen is off / app is in the background
    recentMessages: [],
    uploadToken: null,
    lastReadSeq: 0,
    subscribedRooms: new Set(),
    guestId: null,
    cloudJoined: false,
    cloudJoining: false,
    cloudAvatar: null,
    cloudX: 0,
    cloudY: 0,
    cloudFloor: 1,
    cloudTier: 1,
    cloudSitting: null,
    cloudWork: null,
    cloudVehicle: null,
    cloudAccessories: [],
    cloudHp: CLOUD_FIGHT_HP_MAX,
    cloudKoUntil: 0,
    cloudKoimer: null,
    cloudLastAttackAt: 0,
    cloudInArena: false,
    cloudJoinedAt: null,
    cloudLastMoveAt: 0,
    cloudRecent: []
  };
  clientByWs.set(ws, client);
  liveClients.add(client);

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
        client.guestId = normalizeGuestId(msg.guestId);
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
      case 'reaction':
        handleReaction(client, msg).catch((err) => {
          console.error('[chat] reaction handling failed:', redactError(err));
        });
        break;
      case 'edit':
        handleEditMessage(client, msg).catch((err) => {
          console.error('[chat] edit handling failed:', redactError(err));
        });
        break;
      case 'delete':
        handleDeleteMessage(client, msg).catch((err) => {
          console.error('[chat] delete handling failed:', redactError(err));
        });
        break;
      case 'read':
        handleRead(client, msg).catch((err) => {
          console.error('[chat] read handling failed:', redactError(err));
        });
        break;
      case 'subscribe-rooms':
        handleSubscribeRooms(client, msg).catch((err) => {
          console.error('[chat] subscribe-rooms handling failed:', redactError(err));
        });
        break;
      case 'leave-room':
        handleLeaveRoom(client).catch((err) => {
          console.error('[chat] leave-room handling failed:', redactError(err));
        });
        break;
      case 'cloud-join':
        handleCloudJoin(client, msg).catch((err) => {
          console.error('[cloud] join handling failed:', redactError(err));
        });
        break;
      case 'cloud-move':
        handleCloudMove(client, msg);
        break;
      case 'cloud-say':
        handleCloudSay(client, msg);
        break;
      case 'cloud-avatar':
        handleCloudAvatar(client, msg).catch((err) => {
          console.error('[cloud] avatar handling failed:', redactError(err));
        });
        break;
      case 'cloud-invite':
        handleCloudInvite(client, msg);
        break;
      case 'cloud-pose':
        handleCloudPose(client, msg);
        break;
      case 'cloud-attack':
        try { handleCloudAttack(client, msg); } catch (err) { console.error('[cloud] attack failed:', redactError(err)); }
        break;
      case 'cloud-respawn':
        handleCloudRespawn(client);
        break;
      case 'cloud-jump':
        handleCloudJump(client);
        break;
      case 'cloud-energy-sync':
        handleCloudEnergySync(client).catch((err) => { console.error('[cloud] energy sync failed:', redactError(err)); });
        break;
      case 'cloud-face':
        handleCloudFace(client, msg);
        break;
      case 'cloud-vault-hit':
        handleCloudVaultHit(client, msg).catch((err) => { console.error('[cloud] vault hit failed:', redactError(err)); });
        break;
      case 'cloud-vault-open':
        handleCloudVaultOpen(client, msg).catch((err) => { console.error('[cloud] vault open failed:', redactError(err)); });
        break;
      case 'cloud-casino-bet':
        handleCloudCasinoBet(client, msg).catch((err) => {
          console.error('[cloud] casino bet failed:', redactError(err));
        });
        break;
      case 'cloud-casino-cancel':
        handleCloudCasinoCancel(client).catch((err) => {
          console.error('[cloud] casino cancel failed:', redactError(err));
        });
        break;
      case 'cloud-casino-spin':
        try { handleCloudCasinoSpin(client, msg); } catch (err) { console.error('[cloud] casino spin failed:', redactError(err)); }
        break;
      case 'cloud-floor':
        handleCloudFloor(client, msg).catch((err) => {
          console.error('[cloud] floor handling failed:', redactError(err));
        });
        break;
      case 'cloud-house-enter':
        enterCloudHouse(client, msg).catch((err) => { console.error('[cloud] house enter failed:', redactError(err)); });
        break;
      case 'cloud-house-leave':
        leaveCloudHouse(client, { reason: 'left' }).catch((err) => { console.error('[cloud] house leave failed:', redactError(err)); });
        break;
      case 'cloud-house-move':
        handleCloudHouseMove(client, msg);
        break;
      case 'cloud-leave':
        leaveCloud(client);
        break;
      // v5.0.0: 탈것 재소환 · 송금 · 지상 · 클래시 로얄
      case 'cloud-vehicle-summon':
        handleCloudVehicleSummon(client, msg);
        break;
      case 'cloud-transfer':
        handleCloudTransferWs(client, msg).catch((err) => { console.error('[cloud] transfer failed:', redactError(err)); });
        break;
      case 'cloud-ground-join':
        handleCloudGroundJoin(client, msg).catch((err) => { console.error('[cloud] ground join failed:', redactError(err)); });
        break;
      case 'cloud-ground-move':
        handleCloudGroundMove(client, msg);
        break;
      case 'cloud-ground-leave':
        handleCloudGroundLeave(client);
        break;
      case 'cloud-ground-attack':
        handleCloudGroundAttack(client, msg).catch((err) => { console.error('[cloud] ground attack failed:', redactError(err)); });
        break;
      case 'cloud-royale-join':
        handleCloudRoyaleJoin(client, msg);
        break;
      case 'cloud-royale-action':
        handleCloudRoyaleAction(client, msg);
        break;
      case 'cloud-royale-leave':
        handleCloudRoyaleLeave(client);
        break;
      case 'presence':
        // v3.8.1: the page reports whether it is actually visible (screen on,
        // foreground). Hidden sockets are treated as not viewing the room.
        if (typeof msg.active === 'boolean') client.active = msg.active;
        break;
      case 'leave':
        leaveRoom(client);
        leaveCloud(client);
        closeSocketSoon(ws, 1000, 'leave');
        break;
      default:
        break;
    }
  });

  ws.on('close', () => {
    client.closed = true;
    liveClients.delete(client);
    leaveRoom(client);
    leaveCloud(client);
  });

  ws.on('error', () => {
    try {
      ws.terminate();
    } catch (_) {}
  });
});

// Drop dead connections so participant counts stay accurate.
// v3.8.1: ping every 20 seconds so sockets that died while a phone's screen was
// turned off are cleaned up soon after.
const WS_HEARTBEAT_INTERVAL_MS = 20000;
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
}, WS_HEARTBEAT_INTERVAL_MS);

// v4.3.0: 자연 기운 회복 틱 (5초마다 +1, 근무 중에는 멈춤) — 1초마다 점검하고 변동이 있으면 cloud-energy 로 알림
const cloudEnergyRegenTimer = setInterval(() => {
  tickCloudPassiveEnergy().catch(() => {});
}, 1000);
if (typeof cloudEnergyRegenTimer.unref === 'function') cloudEnergyRegenTimer.unref();

async function startServer() {
  await initWebPush();
  await initDatabase();
  if (!db.configured) await ensureBootstrapAdmin();
  await refreshCloudAdminCache();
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
  clearInterval(cloudEnergyRegenTimer);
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
