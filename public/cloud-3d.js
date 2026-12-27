// 수다방 v3.9 · 구름 마을 3D (Cloud Village 3D) — Three.js r169 (vendored, no CDN)
// ---------------------------------------------------------------------------
// - 3200×2000 월드 좌표(서버/기존 프로토콜과 동일) → Three.js XZ 평면
//     X = wx - 1600, Z = wy - 1000, Y = 위쪽  (월드 거리 = hypot(dx, dz) 그대로)
// - 원근 카메라 + 3점 조명 + 반구광 + 부드러운 그림자(플레이어 추적) + 안개/하늘 그라데이션
// - 라이트/다크 테마(html.dark)에 맞춰 하늘·별·가로등·창문·실내등·구름 색감 전환
// - v3.9 확장 구름 마을: 중앙 구름 광장 + 실제로 걸어 들어갈 수 있는 오픈형 장소들
//     구름 카페(데크·바 카운터·에스프레소·디저트 진열·2인/4인 테이블·파라솔)
//     구름 운동장(트랙·축구 골대 2·축구공·농구 코트/농구대·관중석·조명탑)
//     구름 공원(굽이진 산책로·연못과 나무 다리·정자(파고라)·꽃밭·벤치)
//     구름 식당(오픈 홀·오픈 주방 카운터/조리대·긴 식탁·4인/2인 테이블·펜던트)
//     + 전망대 풍차 섬 · 우체국 섬 · 별빛 집 섬 + 작은 구름 섬들 + 넓은 구름 다리
// - 아바타는 0.58배로 줄여(AVATAR_SCALE) 마을·건물·내부가 거대하고 시원하게 느껴짐
//   (아바타 빌더 미리보기는 원래 크기 그대로)
// - InstancedMesh 배칭(구름·울타리·가구·식기·꽃잎 등)과 적응형 해상도로 성능 유지
// - WebGL 미지원 환경에서는 window.SUDACloud3D.available = false → 2D 폴백
// ---------------------------------------------------------------------------
import * as THREE from '/vendor/three.module.min.js';

const VERSION = '3.9.0';
const WORLD_W = 3200;
const WORLD_H = 2000;
const AVATAR_SCALE = 0.58; // v3.9: 캐릭터를 0.58배로 축소 (마을·건물은 그대로/확대 → 상대적 스케일 업)
const AVATAR_RAW_HEIGHT = 112; // 아바타 원본 지오메트리 기준 대략적 키
const AVATAR_HEIGHT = Math.round(AVATAR_RAW_HEIGHT * AVATAR_SCALE); // ≈ 65 월드 단위 — 오버레이/클릭 영역 계산용

// ---------------------------------------------------------------------------
// Geometry cache (shared unit geometries, scaled per mesh)
// ---------------------------------------------------------------------------
const GEO = {};
const G = {
  sphere: () => GEO.sphere || (GEO.sphere = new THREE.SphereGeometry(1, 16, 12)),
  sphereHi: () => GEO.sphereHi || (GEO.sphereHi = new THREE.SphereGeometry(1, 28, 20)),
  sphereLow: () => GEO.sphereLow || (GEO.sphereLow = new THREE.SphereGeometry(1, 8, 6)),
  box: () => GEO.box || (GEO.box = new THREE.BoxGeometry(1, 1, 1)),
  cone: () => GEO.cone || (GEO.cone = new THREE.ConeGeometry(1, 1, 20)),
  coneLow: () => GEO.coneLow || (GEO.coneLow = new THREE.ConeGeometry(1, 1, 8)),
  cone4: () => GEO.cone4 || (GEO.cone4 = new THREE.ConeGeometry(1, 1, 4)),
  cyl: () => GEO.cyl || (GEO.cyl = new THREE.CylinderGeometry(1, 1, 1, 20)),
  cylLow: () => GEO.cylLow || (GEO.cylLow = new THREE.CylinderGeometry(1, 1, 1, 10)),
  octa: () => GEO.octa || (GEO.octa = new THREE.OctahedronGeometry(1, 0)),
  circle: () => GEO.circle || (GEO.circle = new THREE.CircleGeometry(1, 40)),
  plane: () => GEO.plane || (GEO.plane = new THREE.PlaneGeometry(1, 1))
};

const torusCache = new Map();
function torusGeo(radius, tube, radial, tubular, arc) {
  const key = `${radius}|${tube}|${radial || 10}|${tubular || 28}|${arc == null ? 'f' : arc}`;
  let g = torusCache.get(key);
  if (!g) {
    g = new THREE.TorusGeometry(radius, tube, radial || 10, tubular || 28, arc == null ? Math.PI * 2 : arc);
    torusCache.set(key, g);
  }
  return g;
}

// ---------------------------------------------------------------------------
// Material cache + theme-driven emissive registry
// ---------------------------------------------------------------------------
const matCache = new Map();
const EMISSIVE = []; // { mat, day, night }

function mat(color, opts = {}) {
  const o = {
    roughness: opts.roughness == null ? 0.86 : opts.roughness,
    metalness: opts.metalness == null ? 0.02 : opts.metalness
  };
  const key = JSON.stringify([
    color, o.roughness, o.metalness,
    opts.emissive || '', opts.emissiveDay == null ? '' : opts.emissiveDay,
    opts.opacity == null ? '' : opts.opacity, opts.transparent ? 1 : 0,
    opts.side || '', opts.flat ? 1 : 0, opts.depthWrite === false ? 0 : 1
  ]);
  let m = matCache.get(key);
  if (m) return m;
  m = new THREE.MeshStandardMaterial({
    color: new THREE.Color(color),
    roughness: o.roughness,
    metalness: o.metalness
  });
  if (opts.emissive) {
    m.emissive = new THREE.Color(opts.emissive);
    const day = opts.emissiveDay == null ? 0.4 : opts.emissiveDay;
    const night = opts.emissiveNight == null ? day : opts.emissiveNight;
    m.emissiveIntensity = day;
    EMISSIVE.push({ mat: m, day, night });
  }
  if (opts.opacity != null && opts.opacity < 1) {
    m.transparent = true;
    m.opacity = opts.opacity;
  }
  if (opts.side) m.side = opts.side;
  if (opts.flat) m.flatShading = true;
  if (opts.depthWrite === false) m.depthWrite = false;
  matCache.set(key, m);
  return m;
}

function glowMat(color, opacity = 0.8) {
  const key = `glow|${color}|${opacity}`;
  let m = matCache.get(key);
  if (m) return m;
  m = new THREE.SpriteMaterial({
    map: glowTexture(color),
    color: 0xffffff,
    transparent: true,
    opacity,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false
  });
  matCache.set(key, m);
  return m;
}

function setEmissiveMix(mix) {
  for (const e of EMISSIVE) e.mat.emissiveIntensity = e.day + (e.night - e.day) * mix;
}

// ---------------------------------------------------------------------------
// Canvas textures (glow, blob shadow, labels, signboards)
// ---------------------------------------------------------------------------
const texCache = new Map();
const KOREAN_FONT = '"Noto Sans KR", "Apple SD Gothic Neo", "Malgun Gothic", "Nanum Gothic", sans-serif';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function glowTexture(color) {
  const key = `glow|${color}`;
  if (texCache.has(key)) return texCache.get(key);
  const c = makeCanvas(128, 128);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, color);
  g.addColorStop(0.35, color);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  texCache.set(key, tex);
  return tex;
}

function blobShadowTexture() {
  if (texCache.has('blob')) return texCache.get('blob');
  const c = makeCanvas(128, 128);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, 'rgba(22,30,62,0.52)');
  g.addColorStop(0.55, 'rgba(22,30,62,0.26)');
  g.addColorStop(1, 'rgba(22,30,62,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  texCache.set('blob', tex);
  return tex;
}

function roundRectPath(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function labelTexture(text, opts = {}) {
  const bg = opts.bg || 'rgba(255,255,255,0.96)';
  const fg = opts.fg || '#333c5c';
  const border = opts.border || '#a9bbe6';
  const font = opts.font || `700 34px ${KOREAN_FONT}`;
  const key = `label|${text}|${bg}|${fg}|${border}|${font}|${opts.w || 320}|${opts.h || 88}`;
  if (texCache.has(key)) return texCache.get(key);
  const w = opts.w || 320;
  const h = opts.h || 88;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, w, h);
  roundRectPath(ctx, 6, 8, w - 12, h - 16, (h - 16) / 2);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = border;
  ctx.stroke();
  ctx.font = font;
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, w / 2, h / 2 + 2);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  texCache.set(key, tex);
  return tex;
}

function makeLabelSprite(text, opts = {}) {
  const tex = labelTexture(text, opts);
  const m = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false, fog: false });
  const s = new THREE.Sprite(m);
  s.renderOrder = 20;
  const h = opts.scaleH || 24;
  s.scale.set(h * ((opts.w || 320) / (opts.h || 88)), h, 1);
  return s;
}

// ---------------------------------------------------------------------------
// Mesh helpers
// ---------------------------------------------------------------------------
function sph(parent, material, r, x, y, z, sx, sy, sz, opts = {}) {
  const m = new THREE.Mesh(opts.hi ? G.sphereHi() : (opts.low ? G.sphereLow() : G.sphere()), material);
  m.position.set(x, y, z);
  m.scale.set(r * (sx == null ? 1 : sx), r * (sy == null ? 1 : sy), r * (sz == null ? 1 : sz));
  if (opts.rx) m.rotation.x = opts.rx;
  if (opts.ry) m.rotation.y = opts.ry;
  if (opts.rz) m.rotation.z = opts.rz;
  if (opts.cast) m.castShadow = true;
  if (opts.receive) m.receiveShadow = true;
  if (parent) parent.add(m);
  return m;
}

function box(parent, material, w, h, d, x, y, z, opts = {}) {
  const m = new THREE.Mesh(G.box(), material);
  m.position.set(x, y, z);
  m.scale.set(w, h, d);
  if (opts.rx) m.rotation.x = opts.rx;
  if (opts.ry) m.rotation.y = opts.ry;
  if (opts.rz) m.rotation.z = opts.rz;
  if (opts.cast) m.castShadow = true;
  if (opts.receive) m.receiveShadow = true;
  if (parent) parent.add(m);
  return m;
}

function cyl(parent, material, rTop, rBot, h, x, y, z, opts = {}) {
  const geo = opts.low ? G.cylLow() : G.cyl();
  const m = new THREE.Mesh(geo, material);
  // CylinderGeometry(radiusTop, radiusBottom, height) — scale unit cylinder (r=1)
  m.scale.set((rTop + rBot) / 2, h, (rTop + rBot) / 2);
  // Use a tapered geometry when top/bottom differ
  if (rTop !== rBot) {
    const key = `cyl|${rTop / Math.max(rTop, rBot)}|${opts.seg || 20}`;
    let g = torusCache.get(key);
    if (!g) {
      const ratio = Math.min(rTop, rBot) / Math.max(rTop, rBot);
      g = new THREE.CylinderGeometry(ratio, 1, 1, opts.seg || 20);
      torusCache.set(key, g);
    }
    m.geometry = g;
    m.scale.set(Math.max(rTop, rBot), h, Math.max(rTop, rBot));
  } else {
    m.scale.set(rTop, h, rTop);
  }
  m.position.set(x, y, z);
  if (opts.rx) m.rotation.x = opts.rx;
  if (opts.ry) m.rotation.y = opts.ry;
  if (opts.rz) m.rotation.z = opts.rz;
  if (opts.cast) m.castShadow = true;
  if (opts.receive) m.receiveShadow = true;
  if (parent) parent.add(m);
  return m;
}

function cone(parent, material, r, h, x, y, z, opts = {}) {
  const geo = opts.four ? G.cone4() : (opts.low ? G.coneLow() : G.cone());
  const m = new THREE.Mesh(geo, material);
  m.scale.set(r, h, r);
  m.position.set(x, y, z);
  if (opts.rx) m.rotation.x = opts.rx;
  if (opts.ry) m.rotation.y = opts.ry;
  if (opts.rz) m.rotation.z = opts.rz;
  if (opts.cast) m.castShadow = true;
  if (parent) parent.add(m);
  return m;
}

function torus(parent, material, R, tube, x, y, z, opts = {}) {
  const m = new THREE.Mesh(torusGeo(R, tube, opts.radial || 10, opts.tubular || 28, opts.arc), material);
  m.position.set(x, y, z);
  if (opts.rx) m.rotation.x = opts.rx;
  if (opts.ry) m.rotation.y = opts.ry;
  if (opts.rz) m.rotation.z = opts.rz;
  if (opts.cast) m.castShadow = true;
  if (parent) parent.add(m);
  return m;
}

function octa(parent, material, r, x, y, z, opts = {}) {
  const m = new THREE.Mesh(G.octa(), material);
  m.scale.setScalar(r);
  m.userData.baseR = r;
  m.position.set(x, y, z);
  if (opts.rx) m.rotation.x = opts.rx;
  if (opts.ry) m.rotation.y = opts.ry;
  if (opts.rz) m.rotation.z = opts.rz;
  if (parent) parent.add(m);
  return m;
}

// ---------------------------------------------------------------------------
// Avatar option data (mirrors icons.js CLOUD_AVATAR_OPTIONS)
// ---------------------------------------------------------------------------
const DEFAULT_OPTIONS = {
  body: ['fairy', 'round', 'star', 'moon'],
  theme: {
    sky: { from: '#d9edff', mid: '#8ec5ff', to: '#4f7fe0', deep: '#3554b8', accent: '#3b5bdb' },
    peach: { from: '#ffe6d4', mid: '#ffb38f', to: '#f4794f', deep: '#c2552f', accent: '#e8663d' },
    mint: { from: '#d6fbe9', mid: '#8fe6c2', to: '#37b48b', deep: '#1e8e6b', accent: '#1e8e6b' },
    lilac: { from: '#efe4ff', mid: '#c3a6ff', to: '#8b6fe8', deep: '#6347c4', accent: '#6b4fd8' },
    sunset: { from: '#fff0c8', mid: '#ffc172', to: '#ff8a4c', deep: '#cc5f2a', accent: '#e8683d' },
    ocean: { from: '#cdf3fb', mid: '#74cbe9', to: '#2e86c1', deep: '#1b5f8f', accent: '#1f6fa8' },
    rose: { from: '#ffe1ea', mid: '#ffa3c0', to: '#ef6396', deep: '#bf3c72', accent: '#d8437a' },
    midnight: { from: '#8f9be6', mid: '#5a63b8', to: '#33397e', deep: '#23275e', accent: '#aeb9ff' }
  }
};
const AVATAR_DEFAULT = { v: 1, body: 'fairy', theme: 'sky', eyes: 'happy', hair: 'none', accessory: 'none', pedestal: 'puff', aura: 'none' };

function optionsOf() {
  const o = (typeof window !== 'undefined' && window.SUDA && window.SUDA.CLOUD_AVATAR_OPTIONS) || null;
  if (!o) return null;
  return o;
}

function normalizeAvatarCfg(cfg) {
  if (typeof window !== 'undefined' && window.SUDA && typeof window.SUDA.normalizeCloudAvatar === 'function') {
    return window.SUDA.normalizeCloudAvatar(cfg);
  }
  const out = { ...AVATAR_DEFAULT };
  if (cfg && typeof cfg === 'object') {
    for (const k of ['body', 'theme', 'eyes', 'hair', 'accessory', 'pedestal', 'aura']) {
      if (typeof cfg[k] === 'string' && cfg[k]) out[k] = cfg[k];
    }
  }
  return out;
}

function themeOf(id) {
  const o = optionsOf();
  if (o && Array.isArray(o.theme)) {
    const t = o.theme.find((x) => x.id === id);
    if (t) return t;
  }
  return DEFAULT_OPTIONS.theme[id] || DEFAULT_OPTIONS.theme.sky;
}

// ---------------------------------------------------------------------------
// 3D Avatar builder — every customization option becomes real geometry
// ---------------------------------------------------------------------------
function starShape(outer, inner, points = 5) {
  const s = new THREE.Shape();
  for (let i = 0; i < points * 2; i += 1) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  s.closePath();
  return s;
}

function crescentShape(outerR, innerR, shiftX, shiftY) {
  // crescent on the right side: outer circle minus an inner circle shifted left
  const s = new THREE.Shape();
  s.absarc(0, 0, outerR, -Math.PI / 2, Math.PI / 2, false);
  s.absarc(shiftX, shiftY, innerR, Math.PI / 2, -Math.PI / 2, true);
  s.closePath();
  return s;
}

function buildAvatar(cfgIn, scale = AVATAR_SCALE) {
  const cfg = normalizeAvatarCfg(cfgIn);
  const th = themeOf(cfg.theme);
  const faceColor = cfg.theme === 'midnight' ? '#f3f5ff' : '#2a2f4a';
  const group = new THREE.Group();      // yaw + position (+ 전역 스케일)
  group.scale.setScalar(scale);         // v3.9: 월드에서는 0.58배, 미리보기는 1배
  const tilt = new THREE.Group();       // bob / lean
  group.add(tilt);

  const mFrom = mat(th.from, { roughness: 0.62 });
  const mMid = mat(th.mid, { roughness: 0.58 });
  const mTo = mat(th.to, { roughness: 0.6 });
  const mDeep = mat(th.deep, { roughness: 0.7 });
  const mAccent = mat(th.accent, { roughness: 0.5, emissive: th.accent, emissiveDay: 0.08, emissiveNight: 0.45 });
  const mWhite = mat('#ffffff', { roughness: 0.55 });
  const mHi = mat('#ffffff', { roughness: 0.35, emissive: '#ffffff', emissiveDay: 0.18, emissiveNight: 0.35 });
  const mSpec = mat('#ffffff', { roughness: 0.35, emissive: '#ffffff', emissiveDay: 0.16, emissiveNight: 0.32, opacity: 0.42 });
  const mBlush = mat('#ff8fa3', { roughness: 0.7, emissive: '#ff8fa3', emissiveDay: 0.05, emissiveNight: 0.25, opacity: 0.55 });
  const mSoftWhite = mat('#ffffff', { roughness: 0.8, opacity: 0.62 });
  const mPedShadeSoft = mat('#c9d8f2', { roughness: 0.95, opacity: 0.5 });
  const mFace = mat(faceColor, { roughness: 0.35 });
  const mPink = mat('#ff8fa3', { roughness: 0.7, emissive: '#ff8fa3', emissiveDay: 0.05, emissiveNight: 0.25 });
  const mGold = mat('#ffe066', { roughness: 0.35, metalness: 0.25, emissive: '#ffcf4d', emissiveDay: 0.45, emissiveNight: 1.6 });
  const mStarGlow = mat('#fff2b0', { roughness: 0.3, emissive: '#ffd24d', emissiveDay: 0.6, emissiveNight: 2.2 });
  const mPed = mat('#ffffff', { roughness: 0.9 });
  const mPedShade = mat('#c9d8f2', { roughness: 0.95 });
  const mPedNight = mat('#7f8ad6', { roughness: 0.9 });
  const mPedNight2 = mat('#3b4380', { roughness: 0.9 });
  const disposables = [];
  const extras = { aura: [], orbiters: [], sparkles: [], starGroup: null, halo: null };

  const BODIES = { fairy: 0, round: 1, star: 2, moon: 3 };
  const body = cfg.body;

  // Blob shadow is owned by the world (not the avatar group); preview adds its own.

  // --- Pedestal (cloud base) -------------------------------------------------
  const ped = new THREE.Group();
  tilt.add(ped);
  if (cfg.pedestal === 'puff' || cfg.pedestal === 'rainbow') {
    if (cfg.pedestal === 'rainbow') {
      const cols = ['#ff8fa3', '#ffb45e', '#ffe066', '#7fe0b0', '#7fb8ff'];
      cols.forEach((c, i) => {
        const R = 40 - i * 5;
        const arc = torus(ped, mat(c, { roughness: 0.6, emissive: c, emissiveDay: 0.1, emissiveNight: 0.7 }), R, 2.4, 0, 26, -16, { arc: Math.PI, radial: 8, tubular: 26 });
        arc.rotation.z = 0;
      });
    }
    sph(ped, mPed, 11, -26, 13, 2, 1, 0.82, 1.05, { cast: true });
    sph(ped, mPed, 13, -8, 12, 4, 1, 0.82, 1.1, { cast: true });
    sph(ped, mPed, 12, 12, 13, 3, 1, 0.82, 1.08, { cast: true });
    sph(ped, mPed, 9, 29, 14, 1, 1, 0.85, 1, { cast: true });
    sph(ped, mPed, 34, 1, 12, 2, 1, 0.36, 0.72, { cast: true });
    sph(ped, mPedShadeSoft, 30, 1, 8.5, 2, 1, 0.22, 0.62);
    sph(ped, mSoftWhite, 6, -17, 19, 7, 1, 0.7, 0.9);
  } else if (cfg.pedestal === 'starlight') {
    sph(ped, mPedNight, 10, -25, 13, 2, 1, 0.82, 1.05, { cast: true });
    sph(ped, mPedNight, 12, -8, 12, 4, 1, 0.82, 1.1, { cast: true });
    sph(ped, mPedNight, 11, 12, 13, 3, 1, 0.82, 1.08, { cast: true });
    sph(ped, mPedNight, 8, 28, 14, 1, 1, 0.85, 1, { cast: true });
    sph(ped, mPedNight2, 33, 1, 12, 2, 1, 0.36, 0.72, { cast: true });
    const stars = [[-20, 20, 12], [4, 22, 16], [22, 18, 12], [-8, 15, 18]];
    for (const s of stars) {
      const st = octa(ped, mStarGlow, 3.2, s[0], s[1], s[2]);
      extras.sparkles.push({ mesh: st, baseY: s[1], phase: Math.random() * 6.28, spin: 0.6 });
    }
  } else if (cfg.pedestal === 'ring') {
    torus(ped, mPed, 34, 4.4, 0, 15, 0, { rx: Math.PI / 2, radial: 10, tubular: 34, cast: true });
    torus(ped, mPedShadeSoft, 34, 1, 0, 15, 0, { rx: Math.PI / 2, radial: 6, tubular: 34 });
    sph(ped, mWhite, 6, -34, 15, 0, 1, 0.9, 1, { cast: true });
    sph(ped, mWhite, 5, 34, 15, 0, 1, 0.9, 1, { cast: true });
    sph(ped, mWhite, 4, 0, 15, 34, 1, 0.9, 1);
  }

  // --- Aura (behind body) -----------------------------------------------------
  const auraGroup = new THREE.Group();
  tilt.add(auraGroup);
  let glowSprite = null;
  if (cfg.aura === 'glow' || cfg.aura === 'sparkles') {
    const gm = glowMat(th.accent, 0.62).clone();
    gm.opacity = cfg.aura === 'glow' ? 0.66 : 0.36;
    glowSprite = new THREE.Sprite(gm);
    glowSprite.position.set(0, 66, -26);
    glowSprite.scale.set(cfg.aura === 'glow' ? 156 : 124, cfg.aura === 'glow' ? 156 : 124, 1);
    auraGroup.add(glowSprite);
    extras.aura.push(glowSprite);
  }
  if (cfg.aura === 'sparkles') {
    const spots = [[-44, 86, 6], [46, 94, 2], [40, 40, 10], [-40, 36, 8], [16, 116, 0], [-22, 112, -4]];
    spots.forEach((p, i) => {
      const st = octa(auraGroup, i % 2 ? mStarGlow : mat('#ffffff', { roughness: 0.3, emissive: '#fff4c9', emissiveDay: 0.5, emissiveNight: 1.9 }), 3.2 + (i % 3) * 0.9, p[0], p[1], p[2]);
      extras.sparkles.push({ mesh: st, baseY: p[1], phase: i * 1.1, spin: 1.1 + i * 0.17 });
    });
  }
  if (cfg.aura === 'orbit') {
    const orbRing = torus(auraGroup, mAccent, 52, 1.4, 0, 66, 0, { rx: 0.5, rz: -0.25, radial: 6, tubular: 44, opacity: 0.85 });
    orbRing.material.transparent = true;
    const moon = sph(auraGroup, mStarGlow, 3.8, 44, 66, 30);
    extras.orbiters.push({ ring: orbRing, moon, bob: moon.position.clone() });
  }

  // --- Body ------------------------------------------------------------------
  const faceZ = { fairy: 24.6, round: 29.6, star: 10.5, moon: 28.6 }[body];
  const mouthZ = { fairy: 27.3, round: 32.2, star: 12.0, moon: 31.0 }[body];
  const blushZ = { fairy: 22.0, round: 25.0, star: 10.8, moon: 24.2 }[body];
  const hairTop = { fairy: 103, round: 96, moon: 95, star: 100 }[body];
  const hatBase = { fairy: 104, round: 94, moon: 93, star: 100 }[body];
  const twinX = { fairy: 42, round: 33, moon: 33, star: 26 }[body];
  const bodyGroup = new THREE.Group();
  tilt.add(bodyGroup);

  if (body === 'fairy') {
    // fluffy cloud fairy: over-lapping puffs + translucent wings
    sph(bodyGroup, mMid, 28, 0, 64, 0, 1, 1, 1, { hi: true, cast: true });
    sph(bodyGroup, mFrom, 19, -24, 59, 1, 1, 1, 1, { cast: true });
    sph(bodyGroup, mFrom, 19, 24, 59, 1, 1, 1, 1, { cast: true });
    sph(bodyGroup, mMid, 16, -15, 47, 3, 1, 1, 1, { cast: true });
    sph(bodyGroup, mMid, 16, 15, 47, 3, 1, 1, 1, { cast: true });
    sph(bodyGroup, mTo, 15, 0, 90, -1, 1, 0.9, 1, { cast: true });
    sph(bodyGroup, mSpec, 9, -11, 79, 17, 1, 0.7, 0.55, { rz: -0.45 });
    sph(bodyGroup, mHi, 3.8, -18, 78, 24, 1, 1, 1);
    // wings
    const wingMat = mat(th.from, { roughness: 0.4, emissive: th.from, emissiveDay: 0.15, emissiveNight: 0.55, opacity: 0.86, transparent: true, side: THREE.DoubleSide });
    sph(bodyGroup, wingMat, 14, -44, 76, -10, 0.45, 1.75, 0.16, { rz: 0.55, cast: false });
    sph(bodyGroup, wingMat, 14, 44, 76, -10, 0.45, 1.75, 0.16, { rz: -0.55, cast: false });
    sph(bodyGroup, wingMat, 10, -40, 56, -8, 0.45, 1.25, 0.16, { rz: 0.95 });
    sph(bodyGroup, wingMat, 10, 40, 56, -8, 0.45, 1.25, 0.16, { rz: -0.95 });
  } else if (body === 'round') {
    sph(bodyGroup, mMid, 32, 0, 64, 0, 1, 1, 1, { hi: true, cast: true });
    sph(bodyGroup, mTo, 9, 0, 90, -2, 1, 1, 1, { low: true, cast: true });
    sph(bodyGroup, mDeep, 3.4, 2, 101, -2, 1, 1.4, 1, { low: true, rz: 0.35 });
    sph(bodyGroup, mDeep, 2.8, 8, 105, -2, 1, 1.2, 1, { low: true, rz: 0.9 });
    sph(bodyGroup, mSpec, 12, -13, 80, 19, 1, 0.72, 0.5, { rz: -0.45 });
    sph(bodyGroup, mHi, 4.2, -21, 80, 26, 1, 1, 1);
    sph(bodyGroup, mFrom, 13, -20, 43, 8, 1, 0.9, 1, { cast: true });
    sph(bodyGroup, mFrom, 13, 20, 43, 8, 1, 0.9, 1, { cast: true });
  } else if (body === 'star') {
    const shape = starShape(39, 18.5, 5);
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 14, bevelEnabled: true, bevelSize: 3.2, bevelThickness: 3, bevelSegments: 2, curveSegments: 4 });
    geo.center();
    disposables.push(geo);
    const starMesh = new THREE.Mesh(geo, mMid);
    starMesh.position.set(0, 66, 0);
    starMesh.castShadow = true;
    bodyGroup.add(starMesh);
    sph(bodyGroup, mSpec, 10, -12, 80, 9.5, 1, 0.72, 0.35, { rz: -0.35 });
    sph(bodyGroup, mHi, 3.6, -18, 79, 11, 1, 1, 0.7);
  } else {
    // moon: sphere + crescent shade + craters
    sph(bodyGroup, mMid, 31, 0, 64, 0, 1, 1, 1, { hi: true, cast: true });
    const cShape = crescentShape(30.5, 25, -9, 1);
    const cGeo = new THREE.ExtrudeGeometry(cShape, { depth: 22, bevelEnabled: false, curveSegments: 24 });
    cGeo.translate(0, 0, -11);
    disposables.push(cGeo);
    const cres = new THREE.Mesh(cGeo, mat(th.to, { roughness: 0.62, emissive: th.accent, emissiveDay: 0.04, emissiveNight: 0.3 }));
    cres.position.set(0, 64, 0);
    cres.rotation.y = -0.42;
    bodyGroup.add(cres);
    sph(bodyGroup, mSpec, 11, -12, 79, 19, 1, 0.7, 0.5, { rz: -0.45 });
    sph(bodyGroup, mHi, 4, -20, 79, 25, 1, 1, 1);
    sph(bodyGroup, mPedShadeSoft, 4.2, 15, 47, 26, 1, 1, 0.5);
    sph(bodyGroup, mPedShadeSoft, 2.8, 5, 84, 26, 1, 1, 0.5);
  }

  // --- Face: eyes / mouth / blush --------------------------------------------
  const eyeY = body === 'star' ? 68 : 67;
  const eyeDX = body === 'star' ? 10.5 : 10.5;
  const eyeX = [(-eyeDX), eyeDX];
  const ez = faceZ + 1.2;
  const eyeM = mFace;
  if (cfg.eyes === 'sparkle') {
    for (const ex of eyeX) {
      sph(bodyGroup, eyeM, 4.8, ex, eyeY, ez + 0.8, 1, 1, 0.7);
      sph(bodyGroup, mHi, 1.8, ex - 1.5, eyeY + 1.7, ez + 4.2, 1, 1, 1);
      sph(bodyGroup, mHi, 0.9, ex + 1.7, eyeY - 1.6, ez + 4.1, 1, 1, 1);
    }
  } else if (cfg.eyes === 'wink') {
    sph(bodyGroup, eyeM, 4.4, eyeX[0], eyeY, ez + 0.8, 1, 1, 0.7);
    sph(bodyGroup, mHi, 1.5, eyeX[0] - 1.4, eyeY + 1.5, ez + 4, 1, 1, 1);
    torus(bodyGroup, eyeM, 4.2, 1.25, eyeX[1], eyeY - 1.8, ez + 0.8, { arc: Math.PI, radial: 8, tubular: 18 });
  } else if (cfg.eyes === 'sleepy') {
    for (const ex of eyeX) {
      box(bodyGroup, eyeM, 11, 1.6, 1.6, ex, eyeY + 2, ez, {});
      torus(bodyGroup, eyeM, 4, 1.15, ex, eyeY - 1.2, ez + 0.5, { arc: Math.PI, rz: Math.PI, radial: 8, tubular: 16 });
    }
  } else if (cfg.eyes === 'surprised') {
    for (const ex of eyeX) {
      sph(bodyGroup, mWhite, 5.4, ex, eyeY, ez + 0.6, 1, 1, 0.55);
      sph(bodyGroup, eyeM, 2.2, ex, eyeY, ez + 4.2, 1, 1, 0.6);
    }
  } else if (cfg.eyes === 'closed') {
    for (const ex of eyeX) {
      torus(bodyGroup, eyeM, 4.2, 1.3, ex, eyeY + 1.6, ez + 0.6, { arc: Math.PI, rz: Math.PI, radial: 8, tubular: 18 });
    }
  } else {
    // happy (∩ ∩)
    for (const ex of eyeX) {
      torus(bodyGroup, eyeM, 4.3, 1.35, ex, eyeY - 1.6, ez + 0.6, { arc: Math.PI, radial: 8, tubular: 18 });
    }
  }
  // mouth
  if (cfg.eyes === 'surprised') sph(bodyGroup, eyeM, 3.2, 0, 57, mouthZ, 1, 1.25, 0.6);
  else if (cfg.eyes === 'sleepy' || cfg.eyes === 'closed') torus(bodyGroup, eyeM, 3.6, 1.15, 0, 60.5, mouthZ, { arc: Math.PI, rz: Math.PI, radial: 8, tubular: 14 });
  else torus(bodyGroup, eyeM, 5.2, 1.25, 0, 61.5, mouthZ, { arc: Math.PI, rz: Math.PI, radial: 8, tubular: 18 });
  // blush
  sph(bodyGroup, mBlush, 4.8, -20, 57, blushZ, 1, 0.72, 0.22);
  sph(bodyGroup, mBlush, 4.8, 20, 57, blushZ, 1, 0.72, 0.22);

  // --- Hair ------------------------------------------------------------------
  if (cfg.hair === 'tuft') {
    cone(bodyGroup, mDeep, 4.2, 15, 0, hairTop + 6, 1, { rz: -0.25, cast: true });
    cone(bodyGroup, mDeep, 2.8, 11, 5, hairTop + 3, 1, { rz: 0.55 });
    cone(bodyGroup, mDeep, 2.2, 8, -5, hairTop + 2, 1, { rz: -0.75 });
  } else if (cfg.hair === 'bangs') {
    const capR = body === 'round' ? 33 : body === 'fairy' ? 28.6 : body === 'moon' ? 31.6 : 0;
    if (capR) {
      const gGeo = new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.46);
      disposables.push(gGeo);
      const cap = new THREE.Mesh(gGeo, mDeep);
      cap.position.set(0, 65, 0.5);
      cap.scale.set(capR, capR, capR);
      cap.rotation.x = -0.28;
      cap.castShadow = true;
      bodyGroup.add(cap);
    } else {
      box(bodyGroup, mDeep, 34, 9, 12, 0, 97, 2, { rx: 0.25, cast: true });
      box(bodyGroup, mDeep, 12, 12, 10, -17, 90, 4, { rz: 0.4 });
      box(bodyGroup, mDeep, 12, 12, 10, 17, 90, 4, { rz: -0.4 });
    }
  } else if (cfg.hair === 'twin') {
    sph(bodyGroup, mMid, 10, -twinX, 66, -4, 1, 1, 1, { cast: true });
    sph(bodyGroup, mMid, 10, twinX, 66, -4, 1, 1, 1, { cast: true });
    sph(bodyGroup, mAccent, 4.6, -twinX + 9, 83, 0, 1, 1, 1);
    sph(bodyGroup, mAccent, 4.6, twinX - 9, 83, 0, 1, 1, 1);
  } else if (cfg.hair === 'bun') {
    sph(bodyGroup, mMid, 10.5, 0, hairTop + 3, -2, 1, 1, 1, { cast: true });
    torus(bodyGroup, mAccent, 7.2, 2, 0, hairTop - 6, 0, { rx: Math.PI / 2, radial: 8, tubular: 20 });
  }

  // --- Accessory / hat ---------------------------------------------------------
  if (cfg.accessory === 'sunglasses') {
    const lens = mat('#1d2238', { roughness: 0.25, metalness: 0.15 });
    box(bodyGroup, lens, 19, 12.5, 3, -11.5, eyeY, ez + 3, { cast: false });
    box(bodyGroup, lens, 19, 12.5, 3, 11.5, eyeY, ez + 3, {});
    box(bodyGroup, lens, 6, 2.4, 2.4, 0, eyeY + 2.5, ez + 3, {});
    box(bodyGroup, lens, 2.4, 2.4, 22, -22, eyeY + 2, ez - 9, {});
    box(bodyGroup, lens, 2.4, 2.4, 22, 22, eyeY + 2, ez - 9, {});
    box(bodyGroup, mHi, 5, 1.2, 0.6, -14, eyeY + 3, ez + 4.7, { opacity: 0.7 });
    box(bodyGroup, mHi, 5, 1.2, 0.6, 9, eyeY + 3, ez + 4.7, { opacity: 0.7 });
  } else if (cfg.accessory === 'headphones') {
    torus(bodyGroup, mAccent, 33, 2.8, 0, 68, -2, { arc: Math.PI, radial: 8, tubular: 28, cast: true });
    cyl(bodyGroup, mAccent, 6.5, 6.5, 9, -34.5, 64, 0, { rz: Math.PI / 2, cast: true });
    cyl(bodyGroup, mAccent, 6.5, 6.5, 9, 34.5, 64, 0, { rz: Math.PI / 2, cast: true });
    cyl(bodyGroup, mSoftWhite, 3.2, 3.2, 9.5, -35.5, 64, 0, { rz: Math.PI / 2 });
    cyl(bodyGroup, mSoftWhite, 3.2, 3.2, 9.5, 35.5, 64, 0, { rz: Math.PI / 2 });
  } else if (cfg.accessory === 'ribbon') {
    const pink = mat('#ff7d9c', { roughness: 0.55, emissive: '#ff7d9c', emissiveDay: 0.08, emissiveNight: 0.4 });
    const pinkL = mat('#ffd1dc', { roughness: 0.5 });
    const rg = new THREE.Group();
    rg.position.set(21, 93, 5);
    rg.rotation.z = -0.3;
    bodyGroup.add(rg);
    cone(rg, pink, 8, 13, -10, 0, 0, { rz: Math.PI / 2, low: true, cast: true });
    cone(rg, pink, 8, 13, 10, 0, 0, { rz: -Math.PI / 2, low: true, cast: true });
    sph(rg, pinkL, 4.6, 0, 0, 1, 1, 1, 1);
  } else if (cfg.accessory === 'crown') {
    const gold = mGold;
    const crownY = Math.max(hairTop - 4, 90);
    cyl(bodyGroup, gold, 17.5, 14.5, 5.5, 0, crownY, 0, { cast: true });
    const spikes = [-0.5, -0.25, 0, 0.25, 0.5];
    spikes.forEach((a, i) => {
      const x = Math.sin(a) * 16.5;
      const z = Math.cos(a) * 16.5 - 3;
      cone(bodyGroup, gold, 3.4, i === 2 ? 12 : 9, x, crownY + 8 + (i === 2 ? 1 : 0), z, { low: true, cast: true });
    });
    sph(bodyGroup, mat('#e5484d', { roughness: 0.3, emissive: '#e5484d', emissiveDay: 0.3, emissiveNight: 1 }), 2.3, 0, crownY + 1, 15.6, 1, 1, 0.7);
    sph(bodyGroup, mat('#3b5bdb', { roughness: 0.3 }), 1.8, -9, crownY + 1, 13.4, 1, 1, 0.7);
    sph(bodyGroup, mat('#2e86c1', { roughness: 0.3 }), 1.8, 9, crownY + 1, 13.4, 1, 1, 0.7);
  } else if (cfg.accessory === 'hat') {
    sph(bodyGroup, mWhite, 24, 0, hatBase, 0, 1, 0.34, 1, { cast: true });
    sph(bodyGroup, mWhite, 11, -14, hatBase + 7, 0, 1, 1, 1, { cast: true });
    sph(bodyGroup, mWhite, 12.5, 0, hatBase + 12, 0, 1, 1, 1, { cast: true });
    sph(bodyGroup, mWhite, 10.5, 14, hatBase + 7, 0, 1, 1, 1, { cast: true });
    sph(bodyGroup, mPedShadeSoft, 22, 0, hatBase - 1, 0, 1, 0.2, 0.9);
  } else if (cfg.accessory === 'flower') {
    const fg = new THREE.Group();
    fg.position.set(24, 82, faceZ - 11);
    fg.rotation.z = -0.35;
    fg.rotation.y = 0.35;
    bodyGroup.add(fg);
    const pk = mat('#ff8fa3', { roughness: 0.6, emissive: '#ff8fa3', emissiveDay: 0.08, emissiveNight: 0.45 });
    for (let i = 0; i < 5; i += 1) {
      const a = (i / 5) * Math.PI * 2;
      sph(fg, pk, 5.4, Math.cos(a) * 7.2, Math.sin(a) * 7.2, 0, 1, 1, 0.55);
    }
    sph(fg, mGold, 4.4, 0, 0, 1.5, 1, 1, 0.8);
  } else if (cfg.accessory === 'halo') {
    const halo = torus(bodyGroup, mGold, 19.5, 2.5, 0, hairTop + 15, 0, { rx: Math.PI / 2, radial: 8, tubular: 30 });
    extras.halo = halo;
    extras.haloY = hairTop + 15;
  }

  // count meshes
  let meshCount = 0;
  group.traverse((o) => { if (o.isMesh) meshCount += 1; });

  const state = { group, tilt, cfg, body, phase: Math.random() * Math.PI * 2, meshCount, disposables };

  state.tick = (t, speed = 0) => {
    // aura / sparkle idle motion
    for (const sp of extras.sparkles) {
      const m = sp.mesh;
      m.position.y = sp.baseY + Math.sin(t * 1.7 + sp.phase) * 2.2;
      m.rotation.y = t * sp.spin + sp.phase;
      const s = 0.85 + 0.25 * Math.sin(t * 3.1 + sp.phase);
      m.scale.setScalar((m.userData.baseR || 3) * s);
    }
    for (const ob of extras.orbiters) {
      ob.ring.rotation.z = -0.25 + Math.sin(t * 0.9) * 0.18;
      const a = t * 1.2;
      ob.moon.position.set(Math.cos(a) * 44, 66 + Math.sin(a * 1.3) * 8, Math.sin(a) * 30);
    }
    if (extras.halo) extras.halo.position.y = (extras.haloY || 111) + Math.sin(t * 2.1) * 1.6;
    if (glowSprite) {
      const s = (cfg.aura === 'glow' ? 156 : 124) * (1 + Math.sin(t * 2.3) * 0.04 + speed * 0.06);
      glowSprite.scale.set(s, s, 1);
    }
    if (ped) ped.rotation.y = Math.sin(t * 0.7 + state.phase) * 0.04;
  };

  state.dispose = () => {
    for (const g of disposables) { try { g.dispose(); } catch (_) {} }
  };

  return state;
}

// ---------------------------------------------------------------------------
// Theme palette (light / dark)
// ---------------------------------------------------------------------------
const C = (h) => new THREE.Color(h);
const THEME = {
  day: {
    skyTop: C('#4f9bff'), skyMid: C('#a9d9ff'), skyBot: C('#ffe2cc'),
    fog: C('#c4e2ff'), fogNear: 2300, fogFar: 6800,
    hemiSky: C('#eef6ff'), hemiGround: C('#ffc3a8'), hemiI: 0.55,
    key: C('#ffefd2'), keyI: 1.55, keyPos: [420, 640, 380],
    fill: C('#a9c8ff'), fillI: 0.38, fillPos: [-520, 320, 280],
    rim: C('#ffc6e6'), rimI: 0.46, rimPos: [-60, 280, -700],
    pointI: 0.18, exposure: 0.88, starOpacity: 0.0, sunOpacity: 1.0, moonOpacity: 0.0
  },
  night: {
    skyTop: C('#070d26'), skyMid: C('#131c46'), skyBot: C('#2c2358'),
    fog: C('#12183e'), fogNear: 1900, fogFar: 6000,
    hemiSky: C('#5a6ac0'), hemiGround: C('#1d1a3c'), hemiI: 0.34,
    key: C('#a9bcff'), keyI: 0.95, keyPos: [-360, 580, -220],
    fill: C('#3c4c9c'), fillI: 0.25, fillPos: [420, 260, 300],
    rim: C('#ffc27a'), rimI: 0.32, rimPos: [120, 240, 640],
    pointI: 1.1, exposure: 0.9, starOpacity: 1.0, sunOpacity: 0.0, moonOpacity: 1.0
  }
};
const _c1 = new THREE.Color();
const _c2 = new THREE.Color();
function mixCol(out, a, b, t) { return out.copy(a).lerp(b, t); }

function makeLightRig(scene, { shadows = true, mobile = false } = {}) {
  const hemi = new THREE.HemisphereLight(0xffffff, 0xffd7c2, 1.05);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xfff2dc, 2.5);
  key.position.set(420, 640, 380);
  if (shadows) {
    key.castShadow = true;
    const size = mobile ? 768 : 1024;
    key.shadow.mapSize.set(size, size);
    key.shadow.camera.left = -780;
    key.shadow.camera.right = 780;
    key.shadow.camera.top = 700;
    key.shadow.camera.bottom = -700;
    key.shadow.camera.near = 60;
    key.shadow.camera.far = 2600;
    key.shadow.bias = -0.0009;
    key.shadow.normalBias = 0.8;
  }
  scene.add(key);
  if (key.target) { key.target.position.set(0, 0, 0); scene.add(key.target); }
  const fill = new THREE.DirectionalLight(0xcfe0ff, 0.8);
  fill.position.set(-520, 320, 280);
  scene.add(fill);
  const rim = new THREE.DirectionalLight(0xffd6ee, 0.65);
  rim.position.set(-60, 280, -700);
  scene.add(rim);
  const api = {
    hemi, key, fill, rim,
    keyPos: [420, 640, 380],
    // v3.9: 그림자 카메라(직교 범위)와 키 라이트를 플레이어(카메라 초점) 주변으로 이동
    follow(tx, tz) {
      key.position.set(this.keyPos[0] + tx, this.keyPos[1], this.keyPos[2] + tz);
      if (key.target) {
        key.target.position.set(tx, 0, tz);
        key.target.updateMatrixWorld();
      }
    },
    apply(mix) {
      const d = THEME.day, n = THEME.night;
      hemi.color.copy(mixCol(_c1, d.hemiSky, n.hemiSky, mix));
      hemi.groundColor.copy(mixCol(_c2, d.hemiGround, n.hemiGround, mix));
      hemi.intensity = d.hemiI + (n.hemiI - d.hemiI) * mix;
      key.color.copy(mixCol(_c1, d.key, n.key, mix));
      key.intensity = d.keyI + (n.keyI - d.keyI) * mix;
      key.position.set(
        d.keyPos[0] + (n.keyPos[0] - d.keyPos[0]) * mix,
        d.keyPos[1] + (n.keyPos[1] - d.keyPos[1]) * mix,
        d.keyPos[2] + (n.keyPos[2] - d.keyPos[2]) * mix
      );
      this.keyPos = [
        d.keyPos[0] + (n.keyPos[0] - d.keyPos[0]) * mix,
        d.keyPos[1] + (n.keyPos[1] - d.keyPos[1]) * mix,
        d.keyPos[2] + (n.keyPos[2] - d.keyPos[2]) * mix
      ];
      fill.color.copy(mixCol(_c1, d.fill, n.fill, mix));
      fill.intensity = d.fillI + (n.fillI - d.fillI) * mix;
      fill.position.set(
        d.fillPos[0] + (n.fillPos[0] - d.fillPos[0]) * mix,
        d.fillPos[1] + (n.fillPos[1] - d.fillPos[1]) * mix,
        d.fillPos[2] + (n.fillPos[2] - d.fillPos[2]) * mix
      );
      rim.color.copy(mixCol(_c1, d.rim, n.rim, mix));
      rim.intensity = d.rimI + (n.rimI - d.rimI) * mix;
      rim.position.set(
        d.rimPos[0] + (n.rimPos[0] - d.rimPos[0]) * mix,
        d.rimPos[1] + (n.rimPos[1] - d.rimPos[1]) * mix,
        d.rimPos[2] + (n.rimPos[2] - d.rimPos[2]) * mix
      );
    }
  };
  return api;
}

// ---------------------------------------------------------------------------
// Cloud Village layout — v3.9: 3200×2000 world coordinates (wx, wy)
//   중앙 구름 광장 + 실사용 장소 7곳 (구름 카페 · 구름 운동장 · 구름 공원 ·
//   구름 식당 · 전망대 풍차 섬 · 우체국 섬 · 별빛 집 섬)
//   모두 오픈/반오픈(들보·기둥·부분 차양) 구조라 Orbit 시점에서도 내부가 시원하게
//   보이고, 아바타가 실제로 안을 걸어 다닐 수 있는 넓은 공간입니다.
// ---------------------------------------------------------------------------
const ISLANDS = [
  { id: 'plaza', name: '구름 광장', wx: 1600, wy: 1000, r: 320, top: '#d6c4ff', rim: '#ffffff', puffs: 22, depth: 1.6, labelY: 240 },
  { id: 'cafe', name: '구름 카페', wx: 620, wy: 480, r: 250, top: '#a6e3b6', rim: '#ffffff', puffs: 16, depth: 1.3, labelY: 190 },
  { id: 'sports', name: '구름 운동장', wx: 2350, wy: 470, r: 300, top: '#9fe0b0', rim: '#ffffff', puffs: 20, depth: 1.4, labelY: 204 },
  { id: 'park', name: '구름 공원', wx: 620, wy: 1520, r: 300, top: '#a3e2b4', rim: '#ffffff', puffs: 20, depth: 1.4, labelY: 204 },
  { id: 'restaurant', name: '구름 식당', wx: 2350, wy: 1530, r: 270, top: '#a8e4b8', rim: '#ffffff', puffs: 18, depth: 1.3, labelY: 196 },
  { id: 'windmill', name: '전망대 풍차 섬', wx: 1600, wy: 300, r: 190, top: '#bcd8ff', rim: '#ffffff', puffs: 13, depth: 1.2, labelY: 252 },
  { id: 'post', name: '우체국 섬', wx: 1600, wy: 1710, r: 180, top: '#ffbcd5', rim: '#ffffff', puffs: 12, depth: 1.1, labelY: 172 },
  { id: 'star', name: '별빛 집 섬', wx: 2950, wy: 1000, r: 160, top: '#b4e8cf', rim: '#ffffff', puffs: 11, depth: 1, labelY: 156 }
];
const PLACES = {
  plaza: { name: '중앙 구름 광장', wx: 1600, wy: 1000, r: 320, kind: 'open' },
  cafe: { name: '구름 카페', wx: 620, wy: 480, r: 250, kind: 'semi-open' },
  sports: { name: '구름 운동장', wx: 2350, wy: 470, r: 300, kind: 'open' },
  park: { name: '구름 공원', wx: 620, wy: 1520, r: 300, kind: 'open' },
  restaurant: { name: '구름 식당', wx: 2350, wy: 1530, r: 270, kind: 'semi-open' },
  windmill: { name: '전망대 풍차 섬', wx: 1600, wy: 300, r: 190, kind: 'landmark' },
  post: { name: '우체국 섬', wx: 1600, wy: 1710, r: 180, kind: 'landmark' },
  star: { name: '별빛 집 섬', wx: 2950, wy: 1000, r: 160, kind: 'landmark' }
};
const MINI_ISLETS = [
  { wx: 1180, wy: 620, r: 34, y: -4 },
  { wx: 1960, wy: 600, r: 30, y: 2 },
  { wx: 1160, wy: 1400, r: 32, y: -10 },
  { wx: 1960, wy: 1420, r: 30, y: -6 },
  { wx: 1290, wy: 480, r: 26, y: 14 },
  { wx: 1900, wy: 1540, r: 26, y: -12 },
  { wx: 2740, wy: 760, r: 26, y: 8 },
  { wx: 2740, wy: 1240, r: 26, y: -6 }
];
const BRIDGES = [
  ['plaza', 'cafe'], ['plaza', 'sports'], ['plaza', 'park'], ['plaza', 'restaurant'],
  ['plaza', 'windmill'], ['plaza', 'post'], ['plaza', 'star']
];
const toX = (wx) => wx - WORLD_W / 2;
const toZ = (wy) => wy - WORLD_H / 2;
const islandById = (id) => ISLANDS.find((i) => i.id === id);

function buildVillage(scene) {
  const root = new THREE.Group();
  root.name = 'cloud-village';
  scene.add(root);
  const pickables = [];
  const anim = {
    windmill: null, balloons: [], birds: [], droplets: [], starPoints: null,
    sunSprite: null, moonSprite: null, lanternGlows: [], lanternLights: [], skyStars: [],
    bgClouds: [], seaClouds: [], sparkles: []
  };

  // ---- Instanced cloud puffs (draw-call 절약: 구름 수백 개를 3번의 드로우로) ----
  const PUFFS = { cloud: [], shade: [], deep: [] };
  const addPuff = (kind, r, x, y, z, sx = 1, sy = 1, sz = 1, ry = 0) => {
    (PUFFS[kind] || PUFFS.cloud).push({ r, x, y, z, sx, sy, sz, ry });
  };
  // ---- Instanced props (같은 지오메트리+재질을 한 번의 드로우로 묶음) ----
  const POOLS = new Map();
  function poolAdd(geo, key, material, item) {
    const merged = `${geo}|${material.uuid}`; // 같은 재질은 의미 키와 무관하게 한 풀로 배칭 (드로우콜 절감)
    let p = POOLS.get(merged);
    if (!p) { p = { geo, material, items: [] }; POOLS.set(merged, p); }
    p.items.push(item);
  }
  function ibox(key, material, w, h, d, x, y, z, o = {}) {
    poolAdd('box', key, material, { w, h, d, x, y, z, rx: o.rx || 0, ry: o.ry || 0, rz: o.rz || 0 });
  }
  function icyl(key, material, r, h, x, y, z, o = {}) {
    poolAdd('cyl', key, material, { w: r, h, d: r, x, y, z, rx: o.rx || 0, ry: o.ry || 0, rz: o.rz || 0 });
  }
  function icone(key, material, r, h, x, y, z, o = {}) {
    poolAdd('cone', key, material, { w: r, h, d: r, x, y, z, rx: o.rx || 0, ry: o.ry || 0, rz: o.rz || 0 });
  }
  function isph(key, material, r, x, y, z, sx = 1, sy = 1, sz = 1) {
    poolAdd('sph', key, material, { w: r * sx, h: r * sy, d: r * sz, x, y, z, rx: 0, ry: 0, rz: 0 });
  }
  // 섬/건물 바닥 높이 (아바타가 데크·식당 홀·운동장 코트 안에서 바닥 위에 서도록)
  const FLOORS = [];
  function addFloorRect(cx, cz, hw, hd, y) {
    FLOORS.push({ x0: cx - hw, x1: cx + hw, z0: cz - hd, z1: cz + hd, y });
  }
  function floorAt(wx, wy) {
    const X = wx - WORLD_W / 2;
    const Z = wy - WORLD_H / 2;
    let y = 0;
    for (const f of FLOORS) {
      if (X >= f.x0 && X <= f.x1 && Z >= f.z0 && Z <= f.z1 && f.y > y) y = f.y;
    }
    return y;
  }
  function rotOff(ox, oz, ry) {
    const c = Math.cos(ry), s = Math.sin(ry);
    return [ox * c + oz * s, -ox * s + oz * c];
  }
  function islandCenter(id) {
    const d = islandById(id);
    return [toX(d.wx), toZ(d.wy)];
  }

  // shared materials
  const mCloud = mat('#ffffff', { roughness: 1, emissive: '#dcecff', emissiveDay: 0.16, emissiveNight: 0.03 });
  const mCloudShade = mat('#cfe1fb', { roughness: 1, emissive: '#bcd6ff', emissiveDay: 0.12, emissiveNight: 0.04 });
  const mCloudDeep = mat('#b2cbf4', { roughness: 1, emissive: '#9fc0f7', emissiveDay: 0.1, emissiveNight: 0.05 });
  const mWood = mat('#c08f60', { roughness: 0.85 });
  const mWoodDark = mat('#9c6f45', { roughness: 0.85 });
  const mWoodLight = mat('#e2bd8f', { roughness: 0.85 });
  const mDeck = mat('#e6c293', { roughness: 0.88 });
  const mDeckLine = mat('#cfa574', { roughness: 0.9 });
  const mTrunk = mat('#c39b74', { roughness: 0.9 });
  const mLeaf = mat('#ffffff', { roughness: 0.95 });
  const mLeafPink = mat('#ffd9e6', { roughness: 0.95 });
  const mLeafMint = mat('#d6f5e6', { roughness: 0.95 });
  const mLeafLilac = mat('#e6ddff', { roughness: 0.95 });
  const mLeafBlue = mat('#dcebff', { roughness: 0.95 });
  const NO_CAST_MATS = new Set(); // 아래에서 재질 정의 후 채움 (바닥·라인 등 그림자 불필요 풀)
  const mWindow = mat('#ffe2a8', { roughness: 0.4, emissive: '#ffc45e', emissiveDay: 0.55, emissiveNight: 2.5 });
  const mWindowFrame = mat('#8a6b55', { roughness: 0.8 });
  const mLamp = mat('#ffe9a8', { roughness: 0.35, emissive: '#ffcf66', emissiveDay: 0.7, emissiveNight: 2.9 });
  const mStarLamp = mat('#fff0b8', { roughness: 0.3, emissive: '#ffd24d', emissiveDay: 0.6, emissiveNight: 2.6 });
  const mPole = mat('#7b83a6', { roughness: 0.7 });
  const mWater = mat('#62b8ff', { roughness: 0.22, metalness: 0.05, emissive: '#4aa8ff', emissiveDay: 0.18, emissiveNight: 1.0 });
  const mStone = mat('#e3d9f7', { roughness: 0.9 });
  const mStoneShade = mat('#c9bde8', { roughness: 0.95 });
  const mGold = mat('#ffe066', { roughness: 0.35, metalness: 0.2, emissive: '#ffcf4d', emissiveDay: 0.5, emissiveNight: 1.9 });
  const mDark = mat('#3d4363', { roughness: 0.60 });
  // v3.9 실사용 장소 재질
  const mGrass = mat('#86d99a', { roughness: 0.95 });
  const mGrassLight = mat('#9be6ab', { roughness: 0.95 });
  const mTrack = mat('#e8a17c', { roughness: 0.92 });
  const mLine = mat('#ffffff', { roughness: 0.7, emissive: '#ffffff', emissiveDay: 0.06, emissiveNight: 0.14 });
  const mCourt = mat('#7fa8e8', { roughness: 0.88 });
  const mBleacher = mat('#e3ebff', { roughness: 0.9 });
  const mWallCream = mat('#fff3e2', { roughness: 0.9 });
  const mFloorWood = mat('#e8c59a', { roughness: 0.86 });
  const mFloorLine = mat('#c99b6d', { roughness: 0.9 });
  const mCounter = mat('#fbf1e2', { roughness: 0.6 });
  const mMetal = mat('#d7dce8', { roughness: 0.35, metalness: 0.45 });
  const mDarkMetal = mat('#4a5068', { roughness: 0.5, metalness: 0.3 });
  const mGlass = mat('#eaf6ff', { roughness: 0.15, metalness: 0.05, opacity: 0.26 });
  const mAwningPink = mat('#ff9fb5', { roughness: 0.85 });
  const mAwningWhite = mat('#ffffff', { roughness: 0.85 });
  const mAwningCream = mat('#ffe2b8', { roughness: 0.85 });
  const mCushionPink = mat('#ffd3e0', { roughness: 0.9 });
  const mCushionBlue = mat('#d7e6ff', { roughness: 0.9 });
  const mCushionMint = mat('#d6f5e6', { roughness: 0.9 });
  const mCushionYellow = mat('#ffe9b8', { roughness: 0.9 });
  const mPlate = mat('#ffffff', { roughness: 0.5 });
  const mFoodOrange = mat('#ffb45e', { roughness: 0.7 });
  const mFoodRed = mat('#ff7d7d', { roughness: 0.7 });
  const mFoodGreen = mat('#8fdc9f', { roughness: 0.7 });
  const mPastry = mat('#ffcf8a', { roughness: 0.75 });
  const mRed = mat('#e5484d', { roughness: 0.5 });
  const mPath = mat('#e8d8ba', { roughness: 0.95 });
  const mRoofBlue = mat('#9fc4ff', { roughness: 0.8 });
  const mPetalPink = mat('#ff9fb5', { roughness: 0.7, emissive: '#ff9fb5', emissiveDay: 0.06, emissiveNight: 0.45 });
  const mPetalLilac = mat('#c3a6ff', { roughness: 0.7, emissive: '#c3a6ff', emissiveDay: 0.06, emissiveNight: 0.45 });
  const mPetalYellow = mat('#ffd166', { roughness: 0.7, emissive: '#ffd166', emissiveDay: 0.06, emissiveNight: 0.45 });
  const mPetalWhite = mat('#ffffff', { roughness: 0.7, emissive: '#ffffff', emissiveDay: 0.05, emissiveNight: 0.35 });
  for (const m of [mLine, mPath, mFloorLine, mDeckLine, mGrassLight, mDeck, mFloorWood, mCourt, mTrack, mBleacher]) NO_CAST_MATS.add(m);

  const stats = {
    houses: 0, trees: 0, lanterns: 0, windows: 0, fences: 0,
    islands: ISLANDS.length, miniIslets: MINI_ISLETS.length, bridges: BRIDGES.length,
    places: Object.keys(PLACES).length, interiors: 4,
    cafeTables: 0, cafeChairs: 0, sportsGoals: 0, basketballHoops: 0, bleachers: 0,
    parkPond: 0, parkBridge: 0, parkPavilion: 0, parkTrees: 0, parkPathStones: 0, parkFlowerBeds: 0,
    restTables: 0, restChairs: 0, pendants: 0, kitchens: 0, floors: 0
  };

  const pointLights = [];

  // ---- helpers --------------------------------------------------------------
  function makeIsland(def) {
    const cx = toX(def.wx);
    const cz = toZ(def.wy);
    const r = def.r;
    const g = new THREE.Group();
    g.position.set(cx, 0, cz);
    root.add(g);
    const topGeo = new THREE.CylinderGeometry(r, r * 0.93, 13, 56);
    const top = new THREE.Mesh(topGeo, mat(def.top, { roughness: 0.95 }));
    top.position.y = -6.5;
    top.receiveShadow = true;
    g.add(top);
    pickables.push(top);
    top.userData.islandId = def.id;
    // rim ring (white cloud lip)
    const rim = torus(g, mat(def.rim, { roughness: 0.95 }), r - 0.5, 5.5, 0, 0.2, 0, { rx: Math.PI / 2, radial: 6, tubular: 44 });
    rim.receiveShadow = true;
    // pastel concentric paving rings on plaza
    if (def.id === 'plaza') {
      for (const [ri, ro, col] of [[112, 160, '#efe6ff'], [168, 238, '#e9dcff'], [246, 312, '#e3e9ff']]) {
        const ring = new THREE.Mesh(new THREE.RingGeometry(ri, ro, 72), mat(col, { roughness: 0.95 }));
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.08;
        ring.receiveShadow = true;
        g.add(ring);
      }
    }
    // fluffy cloud underside (multiple layers for depth) — instanced puffs
    // v3.9: 퍼프가 섬 윗면(광장·트랙·운동장 등) 위로 숫아오르지 않도록 아래쪽에 붙이고 납작하게 깔았습니다.
    const n = def.puffs || 12;
    const depth = def.depth || 1;
    for (let layer = 0; layer < 2; layer += 1) {
      const count = layer === 0 ? n : Math.round(n * 0.7);
      for (let i = 0; i < count; i += 1) {
        const a = (i / count) * Math.PI * 2 + layer * 0.35;
        const rr = r * (layer === 0 ? 0.86 : 0.55) * (0.9 + ((i * 37) % 10) * 0.022);
        const pr = r * (layer === 0 ? 0.32 : 0.36) * (0.85 + ((i * 17) % 7) * 0.04);
        const py = -(pr * 0.42) - 14 - layer * 26 * depth - (i % 2) * 5;
        addPuff(layer === 0 ? 'cloud' : (i % 3 === 0 ? 'shade' : 'deep'), pr, cx + Math.cos(a) * rr, py, cz + Math.sin(a) * rr, 1, 0.55, 1);
      }
    }
    for (let i = 0; i < 5; i += 1) {
      const a = (i / 5) * Math.PI * 2 + 0.5;
      addPuff('deep', r * 0.28, cx + Math.cos(a) * r * 0.3, -62 - (i % 2) * 12, cz + Math.sin(a) * r * 0.3, 1, 0.55, 1);
    }
    addPuff('shade', r * 0.42, cx, -62 * depth, cz, 1, 0.55, 1);
    return g;
  }

  function makeCloudTree(x, z, s = 1, tone = 'white') {
    // v3.9: 나무도 Instanced 풀로 배칭 (나무 47그루 × 5메시 → 드로우콜 절감)
    icyl('treeTrunk', mTrunk, 6.4 * s, 34 * s, x, 17 * s, z);
    const leaf = tone === 'pink' ? mLeafPink : tone === 'mint' ? mLeafMint : tone === 'lilac' ? mLeafLilac : tone === 'blue' ? mLeafBlue : mLeaf;
    isph('treeLeaf_' + tone, leaf, 22 * s, x, 58 * s, z, 1, 1, 1);
    isph('treeLeaf_' + tone, leaf, 16 * s, x - 19 * s, 48 * s, z + 3 * s, 1, 1, 1);
    isph('treeLeaf_' + tone, leaf, 16 * s, x + 19 * s, 48 * s, z + 3 * s, 1, 1, 1);
    isph('treeLeaf_' + tone, leaf, 14 * s, x, 76 * s, z - 2 * s, 1, 1, 1);
    stats.trees += 1;
  }

  function makeHouse(x, z, ry, opts = {}) {
    const s = opts.scale || 1;
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = ry || 0;
    g.scale.setScalar(s);
    root.add(g);
    const wall = mat(opts.wall || '#fff6ee', { roughness: 0.92 });
    const roof = mat(opts.roof || '#ffa8bd', { roughness: 0.82 });
    const doorM = mat(opts.door || '#b98b62', { roughness: 0.8 });
    const w = opts.w || 64;
    const h = opts.h || 46;
    const d = opts.d || 52;
    box(g, wall, w, h, d, 0, h / 2, 0, { cast: true, receive: true });
    cone(g, roof, Math.max(w, d) * 0.86, h * 0.74, 0, h + h * 0.37, 0, { four: true, ry: Math.PI / 4, cast: true });
    box(g, mat(opts.trim || '#ffffff', { roughness: 0.9 }), w + 8, 4, d + 8, 0, h + 1, 0, {});
    box(g, mat('#d9b9a6', { roughness: 0.9 }), 10, 24, 10, -w * 0.28, h + h * 0.5, -d * 0.22, { cast: true });
    box(g, mat('#fff2e0', { roughness: 0.9 }), 12, 4, 12, -w * 0.28, h + h * 0.5 + 13, -d * 0.22, {});
    box(g, doorM, w * 0.25, h * 0.52, 3, 0, h * 0.26, d / 2 + 1.6, { cast: false });
    sph(g, mGold, 1.8, w * 0.07, h * 0.27, d / 2 + 3.6, 1, 1, 0.7);
    box(g, mStoneShade, w * 0.36, 4, 10, 0, 2, d / 2 + 5, {});
    const winW = opts.winSize || 14;
    const winH = winW;
    const winY = h * 0.62;
    const addWindow = (wx, wy, wz, wry) => {
      const wg = new THREE.Group();
      wg.position.set(wx, wy, wz);
      wg.rotation.y = wry;
      g.add(wg);
      box(wg, mWindowFrame, winW + 4, winH + 4, 2.4, 0, 0, 0, {});
      box(wg, mWindow, winW, winH, 2.8, 0, 0, 0.4, {});
      const shutterM = mat(opts.shutter || '#cfe0ff', { roughness: 0.9 });
      box(wg, shutterM, 4.5, winH + 4, 2.2, -(winW / 2 + 4.5), 0, 0.2, {});
      box(wg, shutterM, 4.5, winH + 4, 2.2, (winW / 2 + 4.5), 0, 0.2, {});
      stats.windows += 1;
    };
    addWindow(-w * 0.3, winY, d / 2 + 1.2, 0);
    addWindow(w * 0.3, winY, d / 2 + 1.2, 0);
    addWindow(w / 2 + 1.2, winY, 0, Math.PI / 2);
    addWindow(-w / 2 - 1.2, winY, 0, -Math.PI / 2);
    stats.houses += 1;
    return g;
  }

  function makeLanternPost(x, z, opts = {}) {
    const s = opts.scale || 1.1;
    const poleM = opts.pole || mPole;
    icyl('lanternPole', poleM, 2.8 * s, 62 * s, x, 31 * s, z);
    icyl('lanternPole', poleM, 6 * s, 5 * s, x, 2.5 * s, z);
    ibox('lanternPole', poleM, 16 * s, 2.6 * s, 2.6 * s, x + 6 * s, 60 * s, z);
    isph('lanternLamp', mLamp, 7.2 * s, x + 13 * s, 55 * s, z, 1, 1, 1);
    icone('lanternPole', poleM, 5.4 * s, 6 * s, x + 13 * s, 63.5 * s, z);
    const glow = new THREE.Sprite(glowMat('#ffbe55', 0.6).clone());
    glow.position.set(x + 13 * s, 55 * s, z);
    glow.scale.set(56 * s, 56 * s, 1);
    root.add(glow);
    anim.lanternGlows.push({ sprite: glow, base: 56 * s, phase: Math.random() * 6.28 });
    stats.lanterns += 1;
  }

  function makeStarLantern(x, z, poleColor) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    root.add(g);
    const pm = mat(poleColor || '#9b8fe0', { roughness: 0.7 });
    cyl(g, pm, 2.2, 2.8, 56, 0, 28, 0, { cast: true });
    torus(g, pm, 8, 1.6, 0, 56, 0, { rx: Math.PI / 2, radial: 6, tubular: 18 });
    const star = octa(g, mStarLamp, 8.5, 0, 68, 0, { cast: true });
    anim.skyStars.push({ mesh: star, baseY: 68, phase: Math.random() * 6.28, spin: 0.8 });
    const glow = new THREE.Sprite(glowMat('#ffd166', 0.6).clone());
    glow.position.set(0, 68, 0);
    glow.scale.set(52, 52, 1);
    g.add(glow);
    anim.lanternGlows.push({ sprite: glow, base: 52, phase: Math.random() * 6.28 });
    stats.lanterns += 1;
    return g;
  }

  function makeBench(x, z, ry, cushion = '#ffd3e0') {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = ry || 0;
    root.add(g);
    box(g, mWood, 46, 4.5, 15, 0, 25, 0, { cast: true });
    box(g, mat(cushion, { roughness: 0.9 }), 42, 3, 13, 0, 28, 1, {});
    box(g, mWood, 46, 19, 4.5, 0, 39, -7, { cast: true });
    box(g, mWoodDark, 4.5, 24, 13, -17, 12, 0, { cast: true });
    box(g, mWoodDark, 4.5, 24, 13, 17, 12, 0, { cast: true });
    return g;
  }

  // 원형 울타리 — gaps(라디안) 방향은 다리 입구로 비워 둡니다.
  function makeFenceWithGaps(cx, cz, r, gaps = [], opts = {}) {
    const count = opts.count || Math.max(12, Math.round((Math.PI * 2 * r) / 42));
    const gapHalf = opts.gapHalf == null ? 0.16 : opts.gapHalf;
    const norm = (a) => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };
    const angles = [];
    for (let i = 0; i < count; i += 1) {
      const a = (i / count) * Math.PI * 2;
      if (gaps.some((g) => Math.abs(norm(a - g)) < gapHalf)) continue;
      angles.push(a);
    }
    const step = (Math.PI * 2) / count;
    const posts = angles.map((a) => [cx + Math.cos(a) * r, cz + Math.sin(a) * r]);
    for (const [px, pz] of posts) {
      ibox('fencePost', mWoodDark, 5, 26, 5, px, 13, pz);
      addPuff('cloud', 4.8, px, 27, pz, 1, 0.8, 1);
    }
    for (let i = 0; i < angles.length; i += 1) {
      let diff = angles[(i + 1) % angles.length] - angles[i];
      if (diff <= 0) diff += Math.PI * 2;
      if (diff > step * 1.8) continue; // 다리 입구(gap) 사이는 잇지 않음
      const [x1, z1] = posts[i];
      const [x2, z2] = posts[(i + 1) % angles.length];
      const len = Math.hypot(x2 - x1, z2 - z1);
      const ang = Math.atan2(x2 - x1, z2 - z1);
      for (const yy of [17, 8]) ibox('fenceRail', mWood, 2.8, 3.8, len, (x1 + x2) / 2, yy, (z1 + z2) / 2, { ry: ang });
    }
    stats.fences += 1;
  }

  function makeSignboard(text, bg, fg, border, opts = {}) {
    const bw = opts.w || 84;
    const bh = opts.h || 18;
    const g = new THREE.Group();
    box(g, mat(bg, { roughness: 0.85 }), bw, bh, 3, 0, 0, 0, { cast: true });
    const sign = new THREE.Mesh(G.plane(), new THREE.MeshBasicMaterial({ map: labelTexture(text, { bg, fg, border, w: 420, h: 85, font: `700 44px ${KOREAN_FONT}` }), transparent: true }));
    sign.scale.set(bw - 4, bh - 2, 1);
    sign.position.set(0, 0, 1.8);
    g.add(sign);
    return g;
  }

  // 두 기둥 + 큰 간판 (장소 입구)
  function makeBigSign(x, z, ry, text, opts = {}) {
    const w = opts.w || 150;
    const h = opts.h || 30;
    const y = opts.y || 92;
    const postH = opts.postH || 78;
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = ry;
    root.add(g);
    for (const side of [-1, 1]) box(g, mWoodDark, 6, postH, 6, side * (w / 2 - 12), postH / 2, 0, { cast: true });
    const b = makeSignboard(text, opts.bg || '#ffffff', opts.fg || '#3b4a7a', opts.border || '#a9bbe6', { w, h });
    b.position.set(0, y, 0);
    g.add(b);
    return g;
  }

  // 의자 · 탁자 · 식기 (Instanced 풀에 쌓아 드로우콜 절약)
  function addChair(seatKey, seatMat, x, z, baseY, ry = 0, cushionMat = null) {
    ibox(seatKey, seatMat, 20, 4, 20, x, baseY + 17, z, { ry });
    const [bx, bz] = rotOff(0, -9, ry);
    ibox(seatKey, seatMat, 20, 22, 3.6, x + bx, baseY + 29, z + bz, { ry });
    for (const [lx, lz] of [[-8, -8], [8, -8], [-8, 8], [8, 8]]) {
      const [px, pz] = rotOff(lx, lz, ry);
      ibox(seatKey + '-leg', mWoodDark, 3.6, 15, 3.6, x + px, baseY + 7.5, z + pz, { ry });
    }
    if (cushionMat) ibox(seatKey + '-cush', cushionMat, 17, 2.4, 17, x, baseY + 20, z, { ry });
  }
  function addTable(key, topMat, x, z, w, d, baseY, h, ry = 0) {
    ibox(key, topMat, w, 3.6, d, x, baseY + h, z, { ry });
    for (const [lx, lz] of [[-w / 2 + 5, -d / 2 + 5], [w / 2 - 5, -d / 2 + 5], [-w / 2 + 5, d / 2 - 5], [w / 2 - 5, d / 2 - 5]]) {
      const [px, pz] = rotOff(lx, lz, ry);
      ibox(key + '-leg', mWoodDark, 4, h - 2, 4, x + px, baseY + (h - 2) / 2, z + pz, { ry });
    }
  }
  function addSetting(x, y, z, foodMat, foodKey) {
    icyl('dishPlate', mPlate, 7.5, 1.3, x, y + 0.7, z);
    isph('dishCup', mPlate, 3.2, x + 10, y + 4, z - 5, 1, 0.9, 1);
    if (foodMat) isph(foodKey, foodMat, 4.6, x, y + 3.5, z, 1, 0.7, 1);
  }
  function makeFlowerPot(x, z, col, s = 1.3) {
    icyl('pot', mat('#f3e8dc', { roughness: 0.9 }), 9 * s, 12 * s, x, 6 * s, z);
    isph('potLeaf', mat('#8fd6a8', { roughness: 0.9 }), 9 * s, x, 14 * s, z, 1, 0.7, 1);
    const fm = mat(col, { roughness: 0.7, emissive: col, emissiveDay: 0.08, emissiveNight: 0.5 });
    for (let i = 0; i < 5; i += 1) {
      const a = (i / 5) * Math.PI * 2;
      isph('potPetal_' + col, fm, 3.6 * s, x + Math.cos(a) * 5 * s, 19 * s, z + Math.sin(a) * 5 * s, 1, 1, 0.8);
    }
    isph('potCenter', mGold, 2.8 * s, x, 20.5 * s, z, 1, 1, 0.8);
  }

  // ---- Islands ---------------------------------------------------------------
  const islandGroups = {};
  for (const def of ISLANDS) {
    islandGroups[def.id] = makeIsland(def);
    const spr = makeLabelSprite(def.name, { scaleH: def.id === 'plaza' ? 30 : 26, font: `700 34px ${KOREAN_FONT}` });
    spr.position.set(toX(def.wx), def.labelY, toZ(def.wy));
    root.add(spr);
  }
  // mini floating islets (decorative + depth)
  for (const m of MINI_ISLETS) {
    const g = new THREE.Group();
    g.position.set(toX(m.wx), m.y, toZ(m.wy));
    root.add(g);
    cyl(g, mCloud, m.r * 0.95, m.r * 0.8, 9, 0, -4.5, 0, { low: true });
    torus(g, mCloud, m.r * 0.92, 2.8, 0, 0, 0, { rx: Math.PI / 2, radial: 6, tubular: 20 });
    addPuff('cloud', m.r * 0.55, toX(m.wx), m.y - 12, toZ(m.wy), 1, 0.7, 1);
    addPuff('shade', m.r * 0.4, toX(m.wx), m.y - 18, toZ(m.wy), 1, 0.6, 1);
    if (m.r >= 26) makeCloudTree(toX(m.wx) + 3, toZ(m.wy) - 2, 0.46, m.wx % 2 ? 'pink' : 'mint');
  }
  // bridges — puffy cloud paths (넓고 포근한 구름 산책로)
  for (const [aId, bId] of BRIDGES) {
    const a = islandById(aId);
    const b = islandById(bId);
    const ax = toX(a.wx), az = toZ(a.wy), bx = toX(b.wx), bz = toZ(b.wy);
    const dist = Math.hypot(bx - ax, bz - az);
    const ux = (bx - ax) / dist, uz = (bz - az) / dist;
    const start = a.r + 6;
    const end = dist - b.r - 6;
    const count = Math.max(4, Math.round((end - start) / 40));
    const ang = Math.atan2(ux, uz);
    for (let i = 0; i < count; i += 1) {
      const t = (i + 0.5) / count;
      const d = start + (end - start) * t;
      const px = ax + ux * d, pz = az + uz * d;
      addPuff(i % 2 ? 'cloud' : 'shade', 40, px, -8 + (i % 3 === 0 ? 2 : 0), pz, 1.2, 0.42, 0.92, ang);
      if (i % 2 === 0) {
        addPuff('cloud', 22, px - uz * 30, -5, pz + ux * 30, 1.15, 0.45, 0.9, ang);
        addPuff('cloud', 22, px + uz * 30, -5, pz - ux * 30, 1.15, 0.45, 0.9, ang);
      }
    }
    // 긴 다리(별빛 집)에는 가장자리 가로등
    if (end - start > 520) {
      for (const t of [0.22, 0.5, 0.78]) {
        const d = start + (end - start) * t;
        const px = ax + ux * d, pz = az + uz * d;
        makeLanternPost(px - uz * 48, pz + ux * 48, { scale: 0.95 });
      }
    }
  }
  // invisible ground plane for clicks anywhere within the world bounds
  const pickPlane = new THREE.Mesh(new THREE.PlaneGeometry(WORLD_W - 40, WORLD_H - 40), new THREE.MeshBasicMaterial({ visible: false }));
  pickPlane.rotation.x = -Math.PI / 2;
  pickPlane.position.set(0, -0.5, 0);
  root.add(pickPlane);
  pickables.push(pickPlane);

  // ===========================================================================
  // 1) 중앙 구름 광장 (plaza) — 분수대 · 소원 나무 · 벤치 · 이정표 · 가로등
  // ===========================================================================
  const plaza = islandGroups.plaza;
  {
    const F = 1.7;
    const fountain = new THREE.Group();
    plaza.add(fountain);
    cyl(fountain, mStone, 46 * F, 50 * F, 14 * F, 0, 7 * F, 0, { cast: true, receive: true });
    torus(fountain, mCloud, 47 * F, 4.5 * F, 0, 14 * F, 0, { rx: Math.PI / 2, radial: 8, tubular: 48 });
    cyl(fountain, mWater, 40 * F, 40 * F, 3 * F, 0, 13.6 * F, 0, { roughness: 0.2 });
    torus(fountain, mStoneShade, 40 * F, 2 * F, 0, 15 * F, 0, { rx: Math.PI / 2, radial: 6, tubular: 48 });
    cyl(fountain, mStone, 9 * F, 12 * F, 28 * F, 0, 27 * F, 0, { cast: true });
    cyl(fountain, mStone, 22 * F, 16 * F, 5 * F, 0, 42 * F, 0, { cast: true });
    cyl(fountain, mWater, 18 * F, 18 * F, 2 * F, 0, 44.6 * F, 0, { roughness: 0.2 });
    cyl(fountain, mStone, 5 * F, 7 * F, 16 * F, 0, 54 * F, 0, { cast: true });
    sph(fountain, mGold, 8.5 * F, 0, 68 * F, 0, 1, 1, 1, { cast: true });
    const fountainStar = octa(fountain, mStarLamp, 6 * F, 0, 83 * F, 0, {});
    anim.skyStars.push({ mesh: fountainStar, baseY: 83 * F, phase: 0.4, spin: 1.3 });
    const fGlow = new THREE.Sprite(glowMat('#ffc866', 0.55).clone());
    fGlow.position.set(0, 68 * F, 0);
    fGlow.scale.set(78 * F, 78 * F, 1);
    fountain.add(fGlow);
    anim.lanternGlows.push({ sprite: fGlow, base: 78 * F, phase: 0.2 });
    const dropMat = mat('#c6ebff', { roughness: 0.2, emissive: '#9fd8ff', emissiveDay: 0.35, emissiveNight: 1.3 });
    for (let i = 0; i < 16; i += 1) {
      const d = sph(fountain, dropMat, 1, 0, 72 * F, 0, 1, 1, 1, { low: true });
      anim.droplets.push({ mesh: d, angle: (i / 16) * Math.PI * 2, phase: (i / 16) * 1.0, F });
    }

    // wishing tree (소원 나무) east side of fountain
    const K = 1.7;
    const tree = new THREE.Group();
    tree.position.set(140, 0, -100);
    plaza.add(tree);
    cyl(tree, mTrunk, 7 * K, 10 * K, 58 * K, 0, 29 * K, 0, { cast: true });
    cyl(tree, mTrunk, 4.2 * K, 5 * K, 26 * K, -12 * K, 62 * K, 0, { rz: 0.7 });
    cyl(tree, mTrunk, 4.2 * K, 5 * K, 26 * K, 12 * K, 62 * K, 0, { rz: -0.7 });
    sph(tree, mLeafPink, 25 * K, 0, 86 * K, 0, 1, 1, 1, { cast: true });
    sph(tree, mLeafLilac, 19 * K, -24 * K, 76 * K, 4 * K, 1, 1, 1, { cast: true });
    sph(tree, mLeafPink, 19 * K, 24 * K, 76 * K, 4 * K, 1, 1, 1, { cast: true });
    sph(tree, mLeaf, 17 * K, 0, 104 * K, -2 * K, 1, 1, 1, { cast: true });
    sph(tree, mLeafLilac, 15 * K, 6 * K, 82 * K, 16 * K, 1, 1, 1, { cast: true });
    sph(tree, mLeaf, 12 * K, -10 * K, 98 * K, 12 * K, 1, 1, 1, { cast: true });
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * Math.PI * 2 + 0.3;
      const rr = (20 + (i % 3) * 7) * K;
      const yy = (64 + (i % 4) * 10) * K;
      const st = octa(tree, mStarLamp, 3.4 * K, Math.cos(a) * rr, yy, Math.sin(a) * rr * 0.7 + 6 * K, {});
      anim.skyStars.push({ mesh: st, baseY: yy, phase: i * 0.8, spin: 1.1 });
    }
    const treeGlow = new THREE.Sprite(glowMat('#ffbcdc', 0.5).clone());
    treeGlow.position.set(0, 86 * K, 0);
    treeGlow.scale.set(96 * K, 96 * K, 1);
    tree.add(treeGlow);
    anim.lanternGlows.push({ sprite: treeGlow, base: 96 * K, phase: 1.4 });

    // benches around fountain (facing center)
    const benchR = 205;
    const benchCushions = ['#ffd3e0', '#d7e6ff', '#d6f5e6', '#ffe9b8'];
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2 + 0.35;
      makeBench(Math.cos(a) * benchR, Math.sin(a) * benchR, Math.atan2(-Math.cos(a), -Math.sin(a)), benchCushions[i % 4]);
    }
    // 이정표 (7개 장소 방향 한글 표지판)
    const signpost = new THREE.Group();
    signpost.position.set(-100, 0, 250);
    plaza.add(signpost);
    cyl(signpost, mWoodDark, 5, 6.5, 190, 0, 95, 0, { cast: true });
    sph(signpost, mCloud, 8.5, 0, 194, 0);
    const signDefs = [
      ['구름 카페', '#ffe3ef', '#b3456b', '#ff9dbf', 168, -0.30, 0.26],
      ['구름 운동장', '#dcebff', '#2f5aa8', '#8fb6ff', 143, 0.26, 0.22],
      ['구름 공원', '#e0f7ec', '#1f7a5a', '#7fd6b4', 118, -0.26, 0.24],
      ['구름 식당', '#fff0d2', '#9a6a1c', '#ffc96b', 93, 0.24, 0.24],
      ['전망대 풍차', '#ece4ff', '#5b3fb0', '#b9a6ff', 68, -0.28, 0.22],
      ['우체국', '#ffe6e6', '#b23a48', '#ffa8a8', 43, 0.28, 0.22],
      ['별빛 집', '#e0f7ec', '#1f7a5a', '#7fd6b4', 20, -0.22, 0.2]
    ];
    for (const [text, bg, fg, border, y, ry, tilt] of signDefs) {
      const b = makeSignboard(text, bg, fg, border, { w: 92, h: 19 });
      b.position.set(text.length > 5 ? 10 : 5, y, 4);
      b.rotation.y = ry;
      b.rotation.z = tilt;
      signpost.add(b);
    }
    // 환영 간판 (남쪽 다리 입구 옆)
    const welcome = new THREE.Group();
    welcome.position.set(95, 0, 258);
    plaza.add(welcome);
    box(welcome, mWoodDark, 7, 100, 7, -66, 50, 0, { cast: true });
    box(welcome, mWoodDark, 7, 100, 7, 66, 50, 0, { cast: true });
    const wb = makeSignboard('구름 마을', '#ffffff', '#3b4a7a', '#a9bbe6', { w: 160, h: 32 });
    wb.position.set(0, 112, 0);
    welcome.add(wb);

    // plaza lanterns + flower pots + trees
    for (const [lx, lz] of [[252, 62], [62, 262], [-62, 262], [-252, 62], [252, -62], [62, -262], [-62, -262], [-252, -62]]) makeLanternPost(lx, lz);
    const potCols = ['#ff9fb5', '#c3a6ff', '#ffd166', '#7fe0b0'];
    for (let i = 0; i < 8; i += 1) {
      const a = ((i + 0.5) / 8) * Math.PI * 2;
      makeFlowerPot(Math.cos(a) * 218, Math.sin(a) * 218, potCols[i % 4], 1.35);
    }
    makeCloudTree(190, 160, 1.2, 'pink');
    makeCloudTree(-190, 160, 1.2, 'lilac');
    makeCloudTree(190, -165, 1.2, 'mint');
    makeCloudTree(-190, -165, 1.2, 'white');
    makeFenceWithGaps(0, 0, 310, [0, 0.615, -0.615, 1.571, -1.571, 2.653, -2.653], { count: 40 });
  }

  // ===========================================================================
  // 2) 구름 카페 (cafe · NW) — 오픈 데크 · 바 카운터 · 에스프레소 · 디저트 진열
  //    · 2인/4인 테이블 · 야외 파라솔 좌석 (기둥+들보+뒤쪽 차양만 있는 반오픈)
  // ===========================================================================
  {
    const [cx, cz] = islandCenter('cafe');
    const floorY = 3.2;
    const deckZ = cz + 30;
    addFloorRect(cx, deckZ, 170, 150, floorY);
    const deckMesh = box(root, mDeck, 340, 5, 300, cx, floorY - 2.5, deckZ, { receive: true });
    pickables.push(deckMesh);
    for (let i = 0; i < 20; i += 1) ibox('cafeDeckLine', mDeckLine, 334, 0.4, 1.2, cx, floorY + 0.12, cz - 116 + i * 15.6);
    ibox('cafeTrim', mWoodDark, 348, 5.5, 5, cx, floorY - 2.3, cz - 120);
    ibox('cafeTrim', mWood, 348, 5.5, 5, cx, floorY - 2.3, cz + 180);
    ibox('cafeTrim', mWood, 5, 5.5, 300, cx - 170, floorY - 2.3, deckZ);
    ibox('cafeTrim', mWood, 5, 5.5, 300, cx + 170, floorY - 2.3, deckZ);
    const postH = 112;
    for (const [lx, lz] of [[-160, -112], [160, -112], [-160, 44], [160, 44], [0, -112], [0, 44]]) {
      icyl('cafePost', mWoodDark, 5.5, postH, cx + lx, floorY + postH / 2, cz + lz);
    }
    ibox('cafeBeam', mWoodDark, 340, 7.5, 7.5, cx, floorY + postH + 2, cz - 112);
    ibox('cafeBeam', mWoodDark, 340, 7.5, 7.5, cx, floorY + postH + 2, cz + 44);
    for (const lx of [-160, 0, 160]) ibox('cafeBeam', mWoodDark, 7, 7, 164, cx + lx, floorY + postH + 2, cz - 34);
    // 뒷줄만 덮는 줄무늬 차양 (앞쪽은 들보만 → 위에서도 내부가 다 보임)
    for (let i = 0; i < 14; i += 1) {
      ibox(i % 2 ? 'cafeAwnW' : 'cafeAwnP', i % 2 ? mAwningWhite : mAwningPink, 24.4, 2.6, 110, cx - 157.2 + i * 24.2, floorY + postH + 7, cz - 60);
    }
    // 앞쪽 펄고라 전구 줄
    for (let i = 0; i < 7; i += 1) {
      const lx = -135 + i * 45;
      icyl('cafeCord', mDark, 0.9, 14, cx + lx, floorY + postH - 7, cz + 44);
      isph('cafeBulb', mStarLamp, 5.5, cx + lx, floorY + postH - 16, cz + 44);
    }
    for (const lx of [-90, 0, 90]) {
      const gl = new THREE.Sprite(glowMat('#ffe08a', 0.5).clone());
      gl.position.set(cx + lx, floorY + postH - 16, cz + 44);
      gl.scale.set(52, 52, 1);
      root.add(gl);
      anim.lanternGlows.push({ sprite: gl, base: 52, phase: Math.random() * 6.28 });
    }
    // 바 뒤 선반 + 병 + 간판
    ibox('cafeShelfUnit', mWood, 200, 96, 14, cx, floorY + 50, cz - 104);
    for (const sy of [44, 68, 92]) ibox('cafeShelfLine', mWoodDark, 196, 3, 16, cx, floorY + sy, cz - 104);
    const bottles = [[mFoodRed, 'R'], [mFoodOrange, 'O'], [mFoodGreen, 'G']];
    for (let i = 0; i < 12; i += 1) {
      const [bm, bk] = bottles[i % 3];
      const baseY = [44, 68, 92][i % 3];
      icyl('cafeBottle' + bk, bm, 3.2, 13, cx - 84 + i * 15.2, floorY + baseY + 8, cz - 104);
    }
    const cafeSign = new THREE.Mesh(G.plane(), new THREE.MeshBasicMaterial({ map: labelTexture('구름 카페', { bg: '#fff1ec', fg: '#b3456b', border: '#ff9dbf', w: 520, h: 130, font: `700 66px ${KOREAN_FONT}` }), transparent: true }));
    cafeSign.scale.set(118, 29.5, 1);
    cafeSign.position.set(cx, floorY + 120, cz - 102.5);
    root.add(cafeSign);
    // 바 카운터
    ibox('cafeCounter', mCounter, 210, 44, 26, cx, floorY + 22, cz - 66);
    ibox('cafeCounterFront', mWood, 210, 44, 4, cx, floorY + 22, cz - 54);
    ibox('cafeCounterTop', mStone, 216, 4, 30, cx, floorY + 46, cz - 66);
    // 에스프레소 머신
    ibox('cafeMachine', mMetal, 38, 24, 24, cx - 58, floorY + 60, cz - 66);
    ibox('cafeMachineDark', mDarkMetal, 30, 4, 20, cx - 58, floorY + 74, cz - 66);
    for (const ox of [-8, 8]) {
      icyl('cafeMachineDark', mDarkMetal, 4, 8, cx - 58 + ox, floorY + 55, cz - 52, { rx: Math.PI / 2 });
      icyl('cafeCup', mPlate, 3.2, 6, cx - 58 + ox, floorY + 79, cz - 66);
    }
    icyl('cafeMachineDark', mDarkMetal, 1.4, 14, cx - 40, floorY + 57, cz - 53, { rz: 0.4 });
    ibox('cafeMachineDark', mDarkMetal, 34, 2, 8, cx - 58, floorY + 50, cz - 52);
    // 디저트 진열대
    ibox('cafeCaseBase', mWoodDark, 74, 4, 24, cx + 42, floorY + 50, cz - 66);
    ibox('cafeCaseGlass', mGlass, 72, 26, 22, cx + 42, floorY + 64, cz - 66);
    ibox('cafeCaseShelf', mMetal, 68, 1.4, 18, cx + 42, floorY + 63, cz - 66);
    for (let i = 0; i < 6; i += 1) {
      const px = cx + 14 + i * 11.2;
      isph(i % 2 ? 'cafePastry' : 'cafePastry2', i % 2 ? mPastry : mFoodOrange, 4.8, px, floorY + 69, cz - 66, 1, 0.8, 1);
      isph('cafePastry', mPastry, 4.4, px, floorY + 55, cz - 66, 1, 0.8, 1);
    }
    // 계산대
    ibox('cafeRegister', mDarkMetal, 16, 14, 14, cx + 96, floorY + 55, cz - 66);
    ibox('cafeRegisterScreen', mGlass, 14, 11, 2, cx + 96, floorY + 68, cz - 64);
    for (const ox of [-4, 6, 16]) icyl('cafeCup', mPlate, 3.2, 6, cx + ox, floorY + 51, cz - 65);
    // 2인 테이블 4개 (실내)
    for (const lx of [-95, 95]) {
      for (const lz of [-22, 18]) {
        const tx = cx + lx, tz = cz + lz;
        addTable('cafeTableTop', mWoodLight, tx, tz, 34, 34, floorY, 30);
        addChair('cafeChair', mWood, tx - 29, tz, floorY, Math.PI / 2, mCushionPink);
        addChair('cafeChair', mWood, tx + 29, tz, floorY, -Math.PI / 2, mCushionPink);
        addSetting(tx - 6, floorY + 33, tz, mPastry, 'cafePastry');
        addSetting(tx + 6, floorY + 33, tz, null);
        stats.cafeTables += 1;
        stats.cafeChairs += 2;
      }
    }
    // 4인 테이블 2개 (펄고라·테라스 앞)
    for (const lx of [-92, 92]) {
      const tx = cx + lx, tz = cz + 92;
      addTable('cafeTableTop4', mWoodLight, tx, tz, 62, 46, floorY, 31);
      addChair('cafeChair', mWood, tx - 15, tz - 36, floorY, 0, mCushionMint);
      addChair('cafeChair', mWood, tx + 15, tz - 36, floorY, 0, mCushionMint);
      addChair('cafeChair', mWood, tx - 15, tz + 36, floorY, Math.PI, mCushionMint);
      addChair('cafeChair', mWood, tx + 15, tz + 36, floorY, Math.PI, mCushionMint);
      for (const [ox, oz] of [[-15, -12], [15, -12], [-15, 12], [15, 12]]) addSetting(tx + ox, floorY + 34, tz + oz, null);
      stats.cafeTables += 1;
      stats.cafeChairs += 4;
    }
    // 야외 파라솔 좌석 2세트
    for (const lx of [-135, 135]) {
      const tx = cx + lx, tz = cz + 150;
      icyl('cafeParaPole', mPole, 2.6, 94, tx, floorY + 47, tz);
      cone(root, mAwningPink, 50, 22, tx, floorY + 100, tz, { low: true, cast: true });
      torus(root, mAwningWhite, 49, 2.2, tx, floorY + 89.5, tz, { rx: Math.PI / 2, radial: 6, tubular: 28 });
      cyl(root, mWoodLight, 20, 20, 3.6, tx, floorY + 31, tz, { cast: true });
      addChair('cafeChair', mWood, tx - 28, tz, floorY, Math.PI / 2, mCushionYellow);
      addChair('cafeChair', mWood, tx + 28, tz, floorY, -Math.PI / 2, mCushionYellow);
      addSetting(tx - 6, floorY + 33, tz, mFoodOrange, 'cafePastry2');
      addSetting(tx + 6, floorY + 33, tz, null);
      stats.cafeTables += 1;
      stats.cafeChairs += 2;
    }
    // 화분 · 간판 · 나무 · 가로등 · 울타리
    makeFlowerPot(cx - 156, cz - 100, '#ff9fb5', 1.1);
    makeFlowerPot(cx + 156, cz - 100, '#ffd166', 1.1);
    makeFlowerPot(cx - 156, cz + 166, '#c3a6ff', 1.1);
    makeFlowerPot(cx + 156, cz + 166, '#7fe0b0', 1.1);
    makeBigSign(cx, cz + 224, 0, '구름 카페', { bg: '#fff1ec', fg: '#b3456b', border: '#ff9dbf', w: 140, h: 28, y: 88 });
    makeCloudTree(cx + 185, cz - 55, 1.5, 'pink');
    makeCloudTree(cx - 190, cz - 40, 1.4, 'white');
    makeCloudTree(cx + 140, cz + 196, 1.3, 'mint');
    makeCloudTree(cx - 140, cz + 196, 1.3, 'lilac');
    makeCloudTree(cx, cz - 215, 1.5, 'pink');
    makeLanternPost(cx + 210, cz + 95);
    makeLanternPost(cx - 210, cz + 95);
    makeLanternPost(cx + 100, cz + 225);
    makeLanternPost(cx - 100, cz + 225);
    makeFenceWithGaps(cx, cz, 242, [Math.atan2(1000 - 480, 1600 - 620)], { count: 26 });
  }

  // ===========================================================================
  // 3) 구름 운동장 (sports · NE) — 트랙·잔디 필드 · 축구 골대 2 · 축구공
  //    · 농구 코트/농구대 · 관중석 스탠드 · 코트 라인 · 조명탑
  // ===========================================================================
  {
    const [sx, sz] = islandCenter('sports');
    const trackY = 3.0;
    const trackMesh = box(root, mTrack, 474, 3, 304, sx, trackY - 1.5, sz, { receive: true });
    pickables.push(trackMesh);
    addFloorRect(sx, sz, 237, 152, trackY);
    box(root, mGrass, 418, 0.8, 248, sx, trackY + 0.2, sz, { receive: true });
    for (let i = 0; i < 8; i += 1) ibox('sportsStripe', mGrassLight, 416, 0.2, 13, sx, trackY + 0.66, sz - 108 + i * 31);
    // 트랙 라인 3겹
    for (const [hw, hd] of [[236, 150], [223, 137], [210, 124]]) {
      ibox('sportsLine', mLine, hw * 2, 0.2, 2.2, sx, trackY + 0.12, sz - hd);
      ibox('sportsLine', mLine, hw * 2, 0.2, 2.2, sx, trackY + 0.12, sz + hd);
      ibox('sportsLine', mLine, 2.2, 0.2, hd * 2, sx - hw, trackY + 0.12, sz);
      ibox('sportsLine', mLine, 2.2, 0.2, hd * 2, sx + hw, trackY + 0.12, sz);
    }
    // 축구 필드 라인
    const grassY = trackY + 0.72;
    ibox('sportsLine', mLine, 2.2, 0.2, 246, sx, grassY, sz); // 하프라인
    torus(root, mLine, 34, 1.1, sx, grassY + 0.05, sz, { rx: Math.PI / 2, radial: 6, tubular: 40 });
    icyl('sportsSpot', mLine, 2.4, 0.2, sx, grassY, sz);
    for (const side of [-1, 1]) {
      ibox('sportsLine', mLine, 2.2, 0.2, 118, sx + side * 162, grassY, sz);
      for (const zz of [-58, 58]) ibox('sportsLine', mLine, 44, 0.2, 2.2, sx + side * 184, grassY, sz + zz);
      ibox('sportsLine', mLine, 2.2, 0.2, 56, sx + side * 193, grassY, sz);
      for (const zz of [-28, 28]) ibox('sportsLine', mLine, 14, 0.2, 2.2, sx + side * 200, grassY, sz + zz);
    }
    // 축구 골대 2개 + 골망
    for (const side of [-1, 1]) {
      const gx = sx + side * 209;
      icyl('goalPost', mPlate, 2.8, 46, gx, grassY + 23, sz - 28);
      icyl('goalPost', mPlate, 2.8, 46, gx, grassY + 23, sz + 28);
      ibox('goalPost', mPlate, 2.8, 2.8, 59, gx, grassY + 46, sz);
      ibox('goalNet', mGlass, 2, 46, 56, sx + side * 219, grassY + 23, sz);
      ibox('goalNet', mGlass, 20, 0.6, 56, gx + side * 5, grassY + 46.3, sz);
      stats.sportsGoals += 1;
    }
    // 축구공
    const ballY = grassY + 14;
    sph(root, mPlate, 14, sx, ballY, sz, 1, 1, 1, { hi: true, cast: true });
    const patchMat = mat('#2f3550', { roughness: 0.6 });
    for (const [px, py, pz] of [[0, 1, 0], [0.85, 0.35, 0.4], [-0.85, 0.35, -0.4], [0.2, -0.9, 0.4], [-0.3, 0.1, 0.95], [0.3, 0.1, -0.95]]) {
      sph(root, patchMat, 4.8, sx + px * 11.4, ballY + py * 11.4, sz + pz * 11.4, 1, 1, 1, { low: true });
    }
    // 코너 깃발
    for (const [fx, fz, col, key] of [[-207, -122, mRed, 'flagR'], [207, -122, mCushionBlue, 'flagB'], [-207, 122, mCushionYellow, 'flagY'], [207, 122, mCushionMint, 'flagM']]) {
      icyl('flagPole', mPlate, 1.2, 30, sx + fx, grassY + 15, sz + fz);
      ibox(key, col, 12, 8, 0.8, sx + fx + 6, grassY + 26, sz + fz);
    }
    // 관중석 스탠드 3단 (북쪽)
    for (let t = 0; t < 3; t += 1) {
      const bz = sz - 176 - t * 24;
      const bh = 12 + t * 12;
      ibox('bleacher', mBleacher, 340, bh, 24, sx, 3 + bh / 2, bz);
      for (let i = 0; i < 8; i += 1) {
        const px = sx - 147 + i * 42;
        ibox(i % 2 ? 'bleacherPadB' : 'bleacherPadP', i % 2 ? mCushionBlue : mCushionPink, 32, 3, 16, px, 3 + bh + 1.5, bz);
      }
      stats.bleachers += 1;
    }
    // 농구 하프코트 (남쪽)
    const bx0 = sx, bz0 = sz + 178;
    const courtY = 4.4;
    const courtMesh = box(root, mCourt, 150, 1.4, 74, bx0, courtY - 0.7, bz0, { receive: true });
    pickables.push(courtMesh);
    addFloorRect(bx0, bz0, 75, 37, courtY);
    ibox('sportsLine', mLine, 150, 0.2, 2.2, bx0, courtY + 0.1, bz0 - 36);
    ibox('sportsLine', mLine, 150, 0.2, 2.2, bx0, courtY + 0.1, bz0 + 36);
    ibox('sportsLine', mLine, 2.2, 0.2, 74, bx0 - 74, courtY + 0.1, bz0);
    ibox('sportsLine', mLine, 2.2, 0.2, 74, bx0 + 74, courtY + 0.1, bz0);
    torus(root, mLine, 18, 1.0, bx0, courtY + 0.1, bz0 + 14, { rx: Math.PI / 2, radial: 6, tubular: 32 });
    const hx = bx0, hz = bz0 + 37;
    icyl('hoopPole', mPole, 3, 80, hx, courtY + 40, hz + 6);
    ibox('hoopPole', mPole, 6, 4, 28, hx, courtY + 78, hz - 4);
    ibox('hoopBoard', mPlate, 48, 32, 3.5, hx, courtY + 75, hz - 18);
    ibox('hoopSquare', mRed, 17, 12, 1.2, hx, courtY + 71, hz - 19.8);
    torus(root, mRed, 9.5, 1.4, hx, courtY + 62, hz - 24, { rx: Math.PI / 2, radial: 8, tubular: 24 });
    cone(root, mGlass, 8.5, 16, hx, courtY + 54, hz - 24, { low: true, rx: Math.PI });
    stats.basketballHoops += 1;
    // 조명탑 4개
    for (const [lx, lz] of [[-236, 168], [236, 168], [-236, -160], [236, -160]]) {
      const fx = sx + lx, fz = sz + lz;
      icyl('floodPole', mPole, 4.5, 150, fx, 75, fz);
      ibox('floodHead', mLamp, 38, 10, 16, fx, 152, fz);
      const gl = new THREE.Sprite(glowMat('#ffe08a', 0.55).clone());
      gl.position.set(fx, 152, fz);
      gl.scale.set(90, 90, 1);
      root.add(gl);
      anim.lanternGlows.push({ sprite: gl, base: 90, phase: Math.random() * 6.28 });
      stats.lanterns += 1;
    }
    makeBigSign(sx - 232, sz + 150, -0.956, '구름 운동장', { bg: '#e3f0ff', fg: '#2f5aa8', border: '#8fb6ff', w: 150, h: 30, y: 92 });
    makeCloudTree(sx, sz - 266, 1.5, 'mint');
    makeCloudTree(sx + 264, sz, 1.4, 'pink');
    makeCloudTree(sx - 264, sz, 1.4, 'white');
    makeCloudTree(sx, sz + 268, 1.4, 'lilac');
    makeLanternPost(sx + 262, sz + 60);
    makeLanternPost(sx - 262, sz - 60);
    makeLanternPost(sx + 110, sz + 256);
    makeLanternPost(sx - 110, sz + 256);
    makeFenceWithGaps(sx, sz, 288, [Math.atan2(1000 - 470, 1600 - 2350)], { count: 30 });
  }

  // ===========================================================================
  // 4) 구름 공원 (park · SW) — 잔디밭 · 굽이진 산책로 · 연못과 나무 다리
  //    · 쉼터 정자(파고라) · 풍성한 구름 나무 · 꽃밭 · 벤치 · 랜턴
  // ===========================================================================
  {
    const [px, pz] = islandCenter('park');
    // 굽이진 산책로 (Catmull-Rom 곡선을 따라 돌 디딤돌)
    const pathControls = [
      [238, -132], [165, -75], [90, -30], [30, 0], [-24, 0], [-90, 0], [-156, 0],
      [-205, 40], [-185, 118], [-105, 150], [-10, 125], [85, 140], [150, 200],
      [45, 238], [-70, 226], [-185, 226]
    ];
    const curve = new THREE.CatmullRomCurve3(pathControls.map(([lx, lz]) => new THREE.Vector3(lx, 0, lz)), false, 'catmullrom', 0.5);
    const totalLen = curve.getLength();
    const nStones = Math.round(totalLen / 14);
    const pts = curve.getSpacedPoints(nStones);
    for (const p of pts) icyl('parkPath', mPath, 17, 1.4, px + p.x, 0.7, pz + p.z);
    for (const [lx, lz] of [[92, -42], [98, -62], [103, -82]]) icyl('parkPath', mPath, 15, 1.4, px + lx, 0.7, pz + lz);
    stats.parkPathStones = nStones + 4;
    // 연못 (local -90, 0) + 수련잎 + 돌
    const pdx = px - 90, pdz = pz;
    cyl(root, mWater, 56, 56, 2.4, pdx, 0.8, pdz, { roughness: 0.2 });
    torus(root, mStone, 58, 5.5, pdx, 1.4, pdz, { rx: Math.PI / 2, radial: 8, tubular: 48 });
    torus(root, mStoneShade, 54, 1.6, pdx, 1.9, pdz, { rx: Math.PI / 2, radial: 6, tubular: 40 });
    for (const [lx, lz, r, col] of [[-22, 14, 8, mLeafMint], [18, -16, 7, mLeafPink], [-6, -24, 6, mLeafMint], [26, 20, 6, mLeafPink], [-34, -10, 6, mLeaf]]) {
      sph(root, col, r, pdx + lx, 2.2, pdz + lz, 1, 0.22, 1, {});
    }
    for (const [lx, lz, r] of [[64, 18, 7], [-62, 26, 6], [44, -46, 6], [-30, 52, 5]]) sph(root, mStoneShade, r, pdx + lx, 3, pdz + lz, 1, 0.75, 1, { cast: true });
    stats.parkPond += 1;
    // 연못 위 아치형 나무 다리 (동→서)
    const spans = 10;
    for (let i = 0; i < spans; i += 1) {
      const lx = -158 + 6 + i * 13.6;
      const u = (i + 0.5) / spans;
      const py = 5.5 + Math.sin(u * Math.PI) * 8;
      ibox('parkBridgePlank', mWoodLight, 13, 3, 30, px + lx, py, pz);
      for (const zz of [-15, 15]) {
        ibox('parkBridgePost', mWoodDark, 2.8, 20, 2.8, px + lx, py + 11, pz + zz);
        ibox('parkBridgeRail', mWood, 13.4, 3, 3, px + lx, py + 20, pz + zz);
      }
    }
    addFloorRect(px - 90, pz, 68, 16, 11.5);
    stats.parkBridge += 1;
    // 쉼터 정자 (파고라) at local (95, -80)
    const vx = px + 95, vz = pz - 80;
    const pavBase = cyl(root, mStone, 46, 48, 2.4, vx, 1.2, vz, { receive: true });
    pickables.push(pavBase);
    addFloorRect(vx, vz, 46, 46, 2.4);
    for (const [lx, lz] of [[-32, -32], [32, -32], [-32, 32], [32, 32]]) icyl('pavPost', mWoodDark, 4.5, 84, vx + lx, 2.4 + 42, vz + lz);
    for (const [lx, lz, w, d] of [[0, -32, 74, 5], [0, 32, 74, 5], [-32, 0, 5, 74], [32, 0, 5, 74]]) ibox('pavBeam', mWood, w, 5, d, vx + lx, 2.4 + 86, vz + lz);
    cone(root, mRoofBlue, 62, 28, vx, 2.4 + 86 + 16, vz, { low: true, cast: true });
    sph(root, mGold, 5, vx, 2.4 + 86 + 32, vz, 1, 1, 1, {});
    icyl('pavCord', mDark, 0.8, 12, vx, 2.4 + 80, vz);
    isph('pavLamp', mLamp, 7.5, vx, 2.4 + 70, vz);
    const pvGlow = new THREE.Sprite(glowMat('#ffd07a', 0.55).clone());
    pvGlow.position.set(vx, 2.4 + 70, vz);
    pvGlow.scale.set(56, 56, 1);
    root.add(pvGlow);
    anim.lanternGlows.push({ sprite: pvGlow, base: 56, phase: 1.1 });
    ibox('pavBench', mWood, 56, 4, 12, vx, 2.4 + 24, vz - 24);
    ibox('pavBenchCush', mCushionPink, 52, 3, 10, vx, 2.4 + 27, vz - 24);
    ibox('pavBench', mWood, 12, 4, 56, vx - 24, 2.4 + 24, vz);
    ibox('pavBenchCush', mCushionMint, 10, 3, 52, vx - 24, 2.4 + 27, vz);
    ibox('pavBench', mWood, 12, 4, 56, vx + 24, 2.4 + 24, vz);
    ibox('pavBenchCush', mCushionBlue, 10, 3, 52, vx + 24, 2.4 + 27, vz);
    for (const [lx, lz] of [[-24, -24], [24, -24], [-24, 24], [24, 24]]) icyl('pavLeg', mWoodDark, 3.4, 22, vx + lx, 2.4 + 11, vz + lz);
    stats.parkPavilion += 1;
    // 풍성한 구름 나무
    const parkTrees = [
      [30, -270, 1.6, 'pink'], [-120, -250, 1.3, 'white'], [190, -200, 1.5, 'mint'], [270, -20, 1.4, 'white'],
      [255, 90, 1.6, 'lilac'], [180, 235, 1.3, 'pink'], [-20, 272, 1.5, 'white'], [-195, 220, 1.4, 'mint'],
      [-270, 120, 1.5, 'white'], [-265, -100, 1.4, 'pink'], [-170, -235, 1.3, 'lilac'], [60, -270, 1.2, 'mint'],
      [-30, -112, 1.2, 'pink'], [150, 30, 1.2, 'white']
    ];
    for (const [lx, lz, s, tone] of parkTrees) {
      makeCloudTree(px + lx, pz + lz, s, tone);
      stats.parkTrees += 1;
    }
    // 꽃밭
    for (const [lx, lz, tone] of [[-175, -25, 'pink'], [25, -185, 'lilac'], [205, 140, 'yellow'], [-55, 110, 'pink'], [125, 215, 'white']]) {
      const fx = px + lx, fz = pz + lz;
      isph('parkMound', mGrass, 17, fx, 2.2, fz, 1, 0.45, 1);
      const petal = tone === 'lilac' ? mPetalLilac : tone === 'yellow' ? mPetalYellow : tone === 'white' ? mPetalWhite : mPetalPink;
      for (let i = 0; i < 7; i += 1) {
        const a = (i / 7) * Math.PI * 2 + lx;
        isph('parkPetal_' + tone, petal, 4.2, fx + Math.cos(a) * 10, 6.5, fz + Math.sin(a) * 10, 1, 0.8, 1);
      }
      isph('parkPetalCenter', mGold, 2.6, fx, 7, fz, 1, 0.8, 1);
      stats.parkFlowerBeds += 1;
    }
    makeBench(px - 200, pz + 85, 0.8, '#ffd3e0');
    makeBench(px + 10, pz + 112, 3.0, '#d7e6ff');
    makeBench(px + 140, pz + 180, -0.9, '#d6f5e6');
    makeBench(px - 110, pz + 205, 0.2, '#ffe9b8');
    for (const [lx, lz] of [[-230, -30], [60, -220], [235, 35], [-80, 255], [185, -160], [-250, 150]]) makeLanternPost(px + lx, pz + lz);
    makeBigSign(px + 212, pz - 182, 2.06, '구름 공원', { bg: '#e0f7ec', fg: '#1f7a5a', border: '#7fd6b4', w: 130, h: 27, y: 88 });
    makeFenceWithGaps(px, pz, 292, [Math.atan2(1000 - 1520, 1600 - 620)], { count: 30 });
  }

  // ===========================================================================
  // 5) 구름 식당 (restaurant · SE) — 넓은 오픈 홀 · 오픈 주방 카운터/조리대
  //    · 긴 식탁 · 4인/2인 테이블 · 식기/음식 · 따뜻한 펜던트 조명 · 간판
  // ===========================================================================
  {
    const [rx, rz] = islandCenter('restaurant');
    const floorY = 3.0;
    const HW = 190, HD = 125;
    const floorMesh = box(root, mFloorWood, HW * 2, 5, HD * 2, rx, floorY - 2.5, rz, { receive: true });
    pickables.push(floorMesh);
    addFloorRect(rx, rz, HW, HD, floorY);
    for (let i = 0; i < 8; i += 1) ibox('restTileLine', mFloorLine, 1.4, 0.2, HD * 2 - 4, rx - 168 + i * 48, floorY + 0.12, rz);
    for (let i = 0; i < 5; i += 1) ibox('restTileLine', mFloorLine, HW * 2 - 4, 0.2, 1.4, rx, floorY + 0.12, rz - 96 + i * 48);
    // 낮은 벽 (남쪽 가운데 출입구 92 폭)
    const wallH = 26, wallT = 7;
    for (const side of [-1, 1]) {
      ibox('restWall', mWallCream, 144, wallH, wallT, rx + side * 118, floorY + wallH / 2, rz + HD - 4);
      ibox('restWall', mWallCream, wallT, wallH, HD * 2, rx + side * (HW - 4), floorY + wallH / 2, rz);
      ibox('restWallTrim', mWood, 144, 3, wallT + 3, rx + side * 118, floorY + wallH + 1.5, rz + HD - 4);
      ibox('restWallTrim', mWood, wallT + 3, 3, HD * 2, rx + side * (HW - 4), floorY + wallH + 1.5, rz);
    }
    ibox('restWall', mWallCream, HW * 2, wallH, wallT, rx, floorY + wallH / 2, rz - HD + 4);
    ibox('restWallTrim', mWood, HW * 2, 3, wallT + 3, rx, floorY + wallH + 1.5, rz - HD + 4);
    // 기둥 8개 + 오픈 지붕 들보
    for (const [lx, lz] of [[-182, -117], [182, -117], [-182, 117], [182, 117], [-52, 117], [52, 117], [-52, -117], [52, -117]]) {
      icyl('restPillar', mWoodDark, 5.5, 116, rx + lx, floorY + 58, rz + lz);
    }
    const beamY = floorY + 116;
    ibox('restBeam', mWoodDark, HW * 2 + 6, 7.5, 7.5, rx, beamY, rz - 117);
    ibox('restBeam', mWoodDark, HW * 2 + 6, 7.5, 7.5, rx, beamY, rz + 117);
    for (const side of [-1, 1]) ibox('restBeam', mWoodDark, 7.5, 7.5, 240, rx + side * 182, beamY, rz);
    for (let i = 0; i < 9; i += 1) ibox('restBeam', mWood, 6, 6, 236, rx - 168 + i * 42, beamY + 2, rz);
    for (const lz of [-58, 0, 58]) ibox('restBeam', mWood, HW * 2, 5.5, 5.5, rx, beamY + 5, rz + lz);
    // 주방 쪽만 덮는 줄무늬 차양
    for (let i = 0; i < 13; i += 1) {
      ibox(i % 2 ? 'restAwnW' : 'restAwnC', i % 2 ? mAwningWhite : mAwningCream, 28.6, 2.6, 56, rx - 178 + i * 29.6, beamY + 9, rz - 90);
    }
    // 오픈 주방 카운터
    const kz = rz - 96;
    ibox('restCounter', mCounter, 250, 46, 30, rx, floorY + 23, kz);
    ibox('restCounterFront', mWood, 250, 44, 4, rx, floorY + 22, kz + 17);
    ibox('restCounterTop', mStone, 256, 4.5, 34, rx, floorY + 47.5, kz);
    icyl('restCounterFoot', mWoodDark, 4, 46, rx - 120, floorY + 23, kz + 13);
    icyl('restCounterFoot', mWoodDark, 4, 46, rx + 120, floorY + 23, kz + 13);
    // 조리대 (스토브) 서쪽
    ibox('restStove', mDarkMetal, 96, 36, 20, rx - 72, floorY + 18, rz - 108);
    for (let i = 0; i < 4; i += 1) torus(root, mRed, 8, 1.3, rx - 105 + (i % 2) * 34, floorY + 36.2, rz - 108 + (i < 2 ? -4 : 4), { rx: Math.PI / 2, radial: 6, tubular: 18 });
    icyl('restPot', mMetal, 12, 15, rx - 72, floorY + 44, rz - 108);
    icyl('restPot', mMetal, 10, 13, rx - 105, floorY + 43, rz - 108);
    // 싱크/조리 준비대 동쪽
    ibox('restSink', mMetal, 96, 40, 18, rx + 72, floorY + 20, rz - 108);
    icyl('restFaucet', mMetal, 1.6, 16, rx + 72, floorY + 48, rz - 104);
    // 뒤쪽 선반 + 접시/병
    ibox('restShelf', mWood, 230, 72, 10, rx, floorY + 62, rz - 118.5);
    for (const sy of [60, 84, 108]) ibox('restShelfLine', mWoodDark, 226, 3, 12, rx, floorY + sy, rz - 118.5);
    for (let i = 0; i < 6; i += 1) icyl('restPlateStack', mPlate, 8.5, 6, rx - 90 + i * 36, floorY + 66, rz - 118.5);
    for (let i = 0; i < 7; i += 1) {
      icyl(i % 2 ? 'restJarR' : 'restJarG', i % 2 ? mFoodRed : mFoodGreen, 4.2, 12, rx - 96 + i * 32, floorY + 115, rz - 118.5);
    }
    stats.kitchens += 1;
    // 긴 식탁 (세로 배치, local x=-105)
    const ltx = rx - 105, ltz = rz + 20;
    addTable('restLongTable', mWoodLight, ltx, ltz, 46, 150, floorY, 36);
    ibox('restRunner', mCushionYellow, 16, 0.8, 140, ltx, floorY + 39.4, ltz);
    for (const dz of [-50, 0, 50]) {
      addSetting(ltx - 10, floorY + 39, ltz + dz, mFoodOrange, 'restFoodO');
      addSetting(ltx + 10, floorY + 39, ltz + dz, mFoodRed, 'restFoodR');
      addChair('restChair', mWood, ltx - 37, ltz + dz, floorY, Math.PI / 2, mCushionPink);
      addChair('restChair', mWood, ltx + 37, ltz + dz, floorY, -Math.PI / 2, mCushionPink);
    }
    stats.restTables += 1;
    stats.restChairs += 6;
    // 4인 테이블 2개
    for (const [lx, lz, cush] of [[55, -40, mCushionMint], [55, 62, mCushionBlue]]) {
      const tx = rx + lx, tz = rz + lz;
      addTable('restTable4', mWoodLight, tx, tz, 64, 54, floorY, 34);
      for (const ox of [-15, 15]) {
        addChair('restChair', mWood, tx + ox, tz - 38, floorY, 0, cush);
        addChair('restChair', mWood, tx + ox, tz + 38, floorY, Math.PI, cush);
        addSetting(tx + ox, floorY + 37, tz - 12, mFoodGreen, 'restFoodG');
        addSetting(tx + ox, floorY + 37, tz + 12, mFoodOrange, 'restFoodO');
      }
      stats.restTables += 1;
      stats.restChairs += 4;
    }
    // 2인 테이블 2개 (창가 쪽)
    for (const lz of [-55, 72]) {
      const tx = rx + 140, tz = rz + lz;
      addTable('restTable2', mWoodLight, tx, tz, 36, 36, floorY, 32);
      addChair('restChair', mWood, tx, tz - 27, floorY, 0, mCushionYellow);
      addChair('restChair', mWood, tx, tz + 27, floorY, Math.PI, mCushionYellow);
      addSetting(tx - 6, floorY + 35, tz, mFoodOrange, 'restFoodO');
      addSetting(tx + 6, floorY + 35, tz, null);
      stats.restTables += 1;
      stats.restChairs += 2;
    }
    // 따뜻한 펜던트 조명
    for (const [lx, lz] of [[-105, -30], [-105, 20], [-105, 70], [55, -40], [55, 62], [140, -55], [140, 72]]) {
      const lampY = floorY + 86;
      const topY = beamY + 5;
      icyl('pendCord', mDark, 1.1, topY - lampY - 7, rx + lx, (topY + lampY + 7) / 2, rz + lz);
      isph('pendLamp', mLamp, 7.5, rx + lx, lampY, rz + lz);
      const gl = new THREE.Sprite(glowMat('#ffcf70', 0.5).clone());
      gl.position.set(rx + lx, lampY, rz + lz);
      gl.scale.set(52, 52, 1);
      root.add(gl);
      anim.lanternGlows.push({ sprite: gl, base: 52, phase: Math.random() * 6.28 });
      stats.pendants += 1;
    }
    // 간판 (정면 빔 위) + 메뉴판
    ibox('restSignBack', mWoodDark, 180, 42, 3.5, rx, beamY + 22, rz + 121);
    const rSign = new THREE.Mesh(G.plane(), new THREE.MeshBasicMaterial({ map: labelTexture('구름 식당', { bg: '#fff1df', fg: '#9a5a1c', border: '#ffc27a', w: 520, h: 120, font: `700 66px ${KOREAN_FONT}` }), transparent: true }));
    rSign.scale.set(174, 40, 1);
    rSign.position.set(rx, beamY + 22, rz + 123);
    root.add(rSign);
    const menu = new THREE.Mesh(G.plane(), new THREE.MeshBasicMaterial({ map: labelTexture('오늘의 메뉴 · 수프 · 파스타 · 스테이크', { bg: '#fffaf0', fg: '#6b4a2a', border: '#e0b98a', w: 720, h: 96, font: `700 40px ${KOREAN_FONT}` }), transparent: true }));
    menu.scale.set(110, 14.6, 1);
    menu.position.set(rx, beamY - 6, rz - 60);
    root.add(menu);
    makeCloudTree(rx, rz - 250, 1.5, 'pink');
    makeCloudTree(rx + 250, rz, 1.4, 'mint');
    makeCloudTree(rx - 250, rz, 1.4, 'white');
    makeCloudTree(rx, rz + 252, 1.4, 'lilac');
    makeLanternPost(rx + 170, rz + 232);
    makeLanternPost(rx - 170, rz + 232);
    makeLanternPost(rx + 232, rz - 155);
    makeLanternPost(rx - 232, rz - 155);
    makeFenceWithGaps(rx, rz, 262, [Math.atan2(1000 - 1530, 1600 - 2350)], { count: 28 });
  }

  // ===========================================================================
  // 6) 전망대 풍차 섬 (windmill · N) — 확장 스케일 풍차 · 망원경 · 나무 · 가로등
  // ===========================================================================
  {
    const [wmx, wmz] = islandCenter('windmill');
    const K = 1.55;
    const wm = new THREE.Group();
    wm.position.set(wmx, 0, wmz);
    wm.rotation.y = 0; // 남쪽(광장)을 향해 문이 보이도록
    root.add(wm);
    cyl(wm, mat('#f5eeff', { roughness: 0.9 }), 17 * K, 25 * K, 92 * K, 0, 46 * K, 0, { cast: true, receive: true });
    torus(wm, mat('#ffd3e0', { roughness: 0.85 }), 24 * K, 3 * K, 0, 6 * K, 0, { rx: Math.PI / 2, radial: 6, tubular: 32 });
    torus(wm, mat('#ffd3e0', { roughness: 0.85 }), 18.5 * K, 2.6 * K, 0, 52 * K, 0, { rx: Math.PI / 2, radial: 6, tubular: 32 });
    cone(wm, mat('#ff9fb5', { roughness: 0.8 }), 21 * K, 30 * K, 0, 92 * K + 15 * K, 0, { cast: true });
    sph(wm, mGold, 4.2 * K, 0, 124 * K, 0, 1, 1, 1);
    box(wm, mat('#b0744a', { roughness: 0.8 }), 15 * K, 25 * K, 3 * K, 0, 12.5 * K, 23.6 * K, {});
    torus(wm, mWood, 21 * K, 2.2 * K, 0, 58 * K, 0, { rx: Math.PI / 2, radial: 6, tubular: 28 });
    const rotor = new THREE.Group();
    rotor.position.set(0, 86 * K, 24 * K + 1.5);
    wm.add(rotor);
    cyl(rotor, mat('#ffffff', { roughness: 0.7 }), 5 * K, 5 * K, 10 * K, 0, 0, 0, { rx: Math.PI / 2, cast: true });
    sph(rotor, mGold, 3.6 * K, 0, 0, 6 * K, 1, 1, 1);
    const bladeM = mat('#fff8ee', { roughness: 0.8 });
    const bladeEdge = mat('#ffc2d4', { roughness: 0.8 });
    for (let i = 0; i < 4; i += 1) {
      const arm = new THREE.Group();
      arm.rotation.z = (i / 4) * Math.PI * 2;
      rotor.add(arm);
      box(arm, mWood, 4 * K, 62 * K, 3.4 * K, 0, 31 * K, 0, { cast: true });
      box(arm, bladeM, 16 * K, 46 * K, 2 * K, 0, 44 * K, 0.8, { cast: true });
      box(arm, bladeEdge, 16 * K, 7 * K, 2.4 * K, 0, 68 * K, 0.8, {});
    }
    anim.windmill = rotor;
    // 망원경 (lookout telescope)
    const sk = 1.4;
    const scope = new THREE.Group();
    scope.position.set(wmx - 96, 0, wmz + 74);
    scope.rotation.y = -0.6;
    root.add(scope);
    const legM = mat('#9aa3c7', { roughness: 0.6 });
    cyl(scope, legM, 1.8 * sk, 1.8 * sk, 46 * sk, -8 * sk, 22 * sk, 0, { rz: 0.28 });
    cyl(scope, legM, 1.8 * sk, 1.8 * sk, 46 * sk, 8 * sk, 22 * sk, 0, { rz: -0.28 });
    cyl(scope, legM, 1.8 * sk, 1.8 * sk, 46 * sk, 0, 22 * sk, 8 * sk, { rx: -0.28 });
    cyl(scope, mGold, 5.2 * sk, 6.6 * sk, 44 * sk, 0, 52 * sk, 0, { rx: Math.PI / 2 - 0.5, cast: true });
    cyl(scope, mDark, 4.2 * sk, 4.2 * sk, 4 * sk, 0, 63 * sk, 18 * sk, { rx: Math.PI / 2 - 0.5 });
    makeCloudTree(wmx + 104, wmz + 84, 1.3, 'blue');
    makeCloudTree(wmx - 88, wmz - 92, 1.2, 'white');
    makeCloudTree(wmx + 98, wmz - 88, 1.15, 'lilac');
    makeLanternPost(wmx + 118, wmz - 36);
    makeLanternPost(wmx - 108, wmz - 58);
    makeStarLantern(wmx + 30, wmz - 118, '#c3a6ff');
    makeFenceWithGaps(wmx, wmz, 180, [Math.PI / 2], { count: 22 });
  }

  // ===========================================================================
  // 7) 우체국 섬 (post · S) — 우체국 오두막 · 빨간 우체통 · 나무 · 가로등
  // ===========================================================================
  {
    const [pox, poz] = islandCenter('post');
    makeHouse(pox - 8, poz - 12, -0.3, { wall: '#fff3f6', roof: '#a487ff', door: '#7c5ccc', shutter: '#ffc4d6', w: 84, h: 60, d: 66, scale: 1.25, winSize: 15, trim: '#ffffff' });
    const postSign = new THREE.Mesh(G.plane(), new THREE.MeshBasicMaterial({ map: labelTexture('우체국', { bg: '#ece4ff', fg: '#5b3fb0', border: '#b9a6ff', w: 260, h: 82, font: `700 40px ${KOREAN_FONT}` }), transparent: true }));
    postSign.scale.set(48, 15, 1);
    postSign.position.set(pox + 8, 56, poz + 34);
    postSign.rotation.y = -0.3;
    root.add(postSign);
    const red = mat('#ff6b7a', { roughness: 0.55, emissive: '#ff6b7a', emissiveDay: 0.06, emissiveNight: 0.35 });
    const mailbox = new THREE.Group();
    mailbox.position.set(pox + 78, 0, poz + 45);
    mailbox.rotation.y = -0.55;
    mailbox.scale.setScalar(1.6);
    root.add(mailbox);
    cyl(mailbox, mWoodDark, 3, 4, 26, 0, 13, 0, { cast: true });
    box(mailbox, red, 18, 15, 24, 0, 33, 0, { cast: true });
    cyl(mailbox, red, 9, 9, 24, 0, 40.5, 0, { rx: Math.PI / 2, cast: true });
    box(mailbox, mDark, 12, 2, 1.5, 0, 36, 12.3, {});
    box(mailbox, mat('#ffe066', { roughness: 0.5 }), 2, 10, 2, 10.5, 42, -2, {});
    box(mailbox, mat('#ffe066', { roughness: 0.5 }), 6, 4, 1.6, 12.6, 46.5, -2, {});
    makeCloudTree(pox - 92, poz - 78, 1.3, 'lilac');
    makeCloudTree(pox + 70, poz - 96, 1.2, 'mint');
    makeCloudTree(pox - 110, poz + 58, 1.1, 'white');
    makeLanternPost(pox - 96, poz + 72);
    makeLanternPost(pox + 102, poz - 46);
    makeStarLantern(pox + 100, poz - 30, '#ffb5a8');
    makeFenceWithGaps(pox, poz, 172, [-Math.PI / 2], { count: 22 });
  }

  // ===========================================================================
  // 8) 별빛 집 섬 (star · E) — 별빛 오두막 · 연못 · 망원경 · 별빛 랜턴
  // ===========================================================================
  {
    const [stx, stz] = islandCenter('star');
    makeHouse(stx + 14, stz - 24, Math.PI - 0.35, { wall: '#f2fbf6', roof: '#5fc99a', door: '#3f8f6f', shutter: '#ffe08a', w: 68, h: 50, d: 56, scale: 1.15, winSize: 14 });
    const pond = new THREE.Group();
    pond.position.set(stx - 72, 0, stz + 56);
    root.add(pond);
    torus(pond, mStone, 36, 5, 0, 2, 0, { rx: Math.PI / 2, radial: 8, tubular: 32 });
    cyl(pond, mWater, 33, 33, 2, 0, 1.4, 0, { roughness: 0.2 });
    sph(pond, mLeafMint, 9, -10, 2.4, 6, 1, 0.25, 1);
    sph(pond, mLeafPink, 6, 10, 2.4, -6, 1, 0.3, 1);
    const sk = 1.3;
    const sc2 = new THREE.Group();
    sc2.position.set(stx + 82, 0, stz + 64);
    sc2.rotation.y = 0.7;
    root.add(sc2);
    const legM = mat('#9aa3c7', { roughness: 0.6 });
    cyl(sc2, legM, 1.6 * sk, 1.6 * sk, 40 * sk, -7 * sk, 19 * sk, 0, { rz: 0.28 });
    cyl(sc2, legM, 1.6 * sk, 1.6 * sk, 40 * sk, 7 * sk, 19 * sk, 0, { rz: -0.28 });
    cyl(sc2, legM, 1.6 * sk, 1.6 * sk, 40 * sk, 0, 19 * sk, 7 * sk, { rx: -0.28 });
    cyl(sc2, mat('#c3a6ff', { roughness: 0.5 }), 4.4 * sk, 5.6 * sk, 38 * sk, 0, 46 * sk, 0, { rx: Math.PI / 2 - 0.35, cast: true });
    makeCloudTree(stx + 92, stz - 66, 1.2, 'mint');
    makeCloudTree(stx - 96, stz - 52, 1.1, 'lilac');
    makeStarLantern(stx - 10, stz + 112, '#9b8fe0');
    makeStarLantern(stx + 8, stz - 112, '#9b8fe0');
    makeStarLantern(stx - 116, stz + 8, '#9b8fe0');
    makeBench(stx + 52, stz + 82, Math.PI - 0.5, '#d9ecff');
    makeFenceWithGaps(stx, stz, 152, [Math.PI], { count: 20 });
  }

  // ---- Hot air balloons --------------------------------------------------------
  function makeBalloon(x, y, z, colors, s = 1) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.scale.setScalar(s);
    root.add(g);
    const mA = mat(colors[0], { roughness: 0.7 });
    const mB = mat(colors[1], { roughness: 0.7 });
    const mC = mat(colors[2] || '#ffffff', { roughness: 0.7 });
    sph(g, mA, 27, 0, 0, 0, 1, 1.14, 1, { cast: false });
    torus(g, mB, 27.4, 3.2, 0, 7, 0, { rx: Math.PI / 2, radial: 8, tubular: 28 });
    torus(g, mB, 27.4, 3.2, 0, -7, 0, { rx: Math.PI / 2, radial: 8, tubular: 28 });
    cone(g, mC, 14, 12, 0, -36, 0, { rx: Math.PI, low: true });
    box(g, mWoodDark, 14, 10, 14, 0, -52, 0, { cast: false });
    for (const [rx, rz] of [[-5, -5], [5, -5], [-5, 5], [5, 5]]) {
      cyl(g, mWoodDark, 0.6, 0.6, 22, rx, -41, rz, { low: true });
    }
    const glow = new THREE.Sprite(glowMat('#ffcf70', 0.55).clone());
    glow.position.set(0, -46, 0);
    glow.scale.set(34, 34, 1);
    g.add(glow);
    anim.lanternGlows.push({ sprite: glow, base: 34 * s, phase: Math.random() * 6.28 });
    return { group: g, baseX: x, baseY: y, baseZ: z, phase: Math.random() * 6.28, drift: 28 + Math.random() * 26, speed: 0.22 + Math.random() * 0.16 };
  }
  anim.balloons.push(makeBalloon(1100, 430, -960, ['#ffb3c7', '#ffe0e8', '#fff4d6'], 1.9));
  anim.balloons.push(makeBalloon(-1180, 470, 960, ['#a9d4ff', '#dcebff', '#fff1c9'], 1.7));
  anim.balloons.push(makeBalloon(-320, 520, -1060, ['#c9b6ff', '#efe6ff', '#ffe9a8'], 1.6));

  // ---- Birds (slow circling flock) ------------------------------------------------
  const birdMat = mat('#5b6592', { roughness: 0.8 });
  const birdMat2 = mat('#ffffff', { roughness: 0.8, emissive: '#ffffff', emissiveDay: 0.1, emissiveNight: 0.3 });
  for (let i = 0; i < 7; i += 1) {
    const g = new THREE.Group();
    const wingL = box(g, i % 2 ? birdMat : birdMat2, 18, 1.4, 5.5, -9, 0, 0, {});
    const wingR = box(g, i % 2 ? birdMat : birdMat2, 18, 1.4, 5.5, 9, 0, 0, {});
    const body = sph(g, birdMat, 3.2, 0, 0, 0, 1.3, 0.8, 0.9, { low: true });
    g.scale.setScalar(1.5);
    root.add(g);
    anim.birds.push({
      group: g, wingL, wingR, body,
      radius: 340 + i * 84, height: 300 + (i % 4) * 64, speed: 0.16 + (i % 3) * 0.05,
      phase: i * 1.25, flap: 5 + (i % 3)
    });
  }

  // ---- Night sky: stars, sun, moon -------------------------------------------------
  const starCount = 1100;
  const sPos = new Float32Array(starCount * 3);
  const sCol = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i += 1) {
    const a = Math.random() * Math.PI * 2;
    const el = Math.asin(Math.random() * 0.94 + 0.04);
    const R = 4200;
    sPos[i * 3] = Math.cos(a) * Math.cos(el) * R;
    sPos[i * 3 + 1] = Math.sin(el) * R;
    sPos[i * 3 + 2] = Math.sin(a) * Math.cos(el) * R;
    const tint = Math.random();
    const c = tint < 0.55 ? [1, 1, 1] : tint < 0.8 ? [1, 0.93, 0.72] : [0.75, 0.86, 1];
    const b = 0.65 + Math.random() * 0.35;
    sCol[i * 3] = c[0] * b; sCol[i * 3 + 1] = c[1] * b; sCol[i * 3 + 2] = c[2] * b;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(sCol, 3));
  const starMat = new THREE.PointsMaterial({ size: 2.8, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 0, depthWrite: false, fog: false });
  const starPoints = new THREE.Points(starGeo, starMat);
  scene.add(starPoints);
  anim.starPoints = starPoints;
  anim.starMat = starMat;

  const sunSprite = new THREE.Sprite(glowMat('#fff0b8', 0.95).clone());
  sunSprite.position.set(-1800, 2100, -3800);
  sunSprite.scale.set(840, 840, 1);
  scene.add(sunSprite);
  anim.sunSprite = sunSprite;
  const moonSprite = new THREE.Sprite(glowMat('#dfe8ff', 0.9).clone());
  moonSprite.position.set(1900, 1800, -3700);
  moonSprite.scale.set(600, 600, 1);
  scene.add(moonSprite);
  anim.moonSprite = moonSprite;
  const moonDiscMat = new THREE.MeshBasicMaterial({ color: 0xf4f7ff, transparent: true, opacity: 0, fog: false });
  const moonDisc = new THREE.Mesh(G.circle(), moonDiscMat);
  moonDisc.position.set(1850, 1756, -3680);
  moonDisc.scale.setScalar(104);
  scene.add(moonDisc);
  anim.moonDiscMat = moonDiscMat;

  // ---- Background cloud banks (multi-layer depth) — instanced puffs -----------------
  for (let i = 0; i < 24; i += 1) {
    const a = (i / 24) * Math.PI * 2 + (i % 3) * 0.22;
    const R = 2150 + (i % 5) * 300 + Math.random() * 220;
    const x = Math.cos(a) * R;
    const z = Math.sin(a) * R;
    const y = -260 + (i % 6) * 112 + Math.random() * 50;
    const s = 104 + (i % 4) * 56 + Math.random() * 52;
    const kind = i % 3 === 0 ? 'cloud' : i % 3 === 1 ? 'shade' : 'deep';
    addPuff(kind, s, x, y, z, 1.5, 0.62, 1.1);
    addPuff(kind, s * 0.72, x - s * 0.95, y - s * 0.1, z + s * 0.15, 1.2, 0.6, 1);
    addPuff(kind, s * 0.78, x + s * 0.9, y - s * 0.05, z - s * 0.1, 1.25, 0.62, 1);
    addPuff('cloud', s * 0.55, x + s * 0.2, y + s * 0.3, z + s * 0.2, 1.1, 0.66, 1);
  }

  // ---- Cloud sea below (fills the world, gives depth + landing feel) -----------------
  const seaDisc = new THREE.Mesh(new THREE.CircleGeometry(4600, 56), mat('#d3e6ff', { roughness: 1, emissive: '#b9d8ff', emissiveDay: 0.2, emissiveNight: 0.05 }));
  seaDisc.rotation.x = -Math.PI / 2;
  seaDisc.position.set(0, -170, 0);
  root.add(seaDisc);
  for (let i = 0; i < 36; i += 1) {
    const a = (i / 36) * Math.PI * 2;
    const R = 540 + (i % 5) * 320 + ((i * 53) % 180);
    const s = 92 + ((i * 29) % 100);
    const px = Math.cos(a) * R, pz = Math.sin(a) * R, py = -186 - (i % 3) * 18;
    addPuff(i % 2 ? 'cloud' : 'shade', s, px, py, pz, 1.7, 0.42, 1.3);
    addPuff('cloud', s * 0.7, px + s * 0.9, py + 2, pz, 1.4, 0.45, 1.2);
  }

  // ---- Finalize instanced meshes -----------------------------------------------------
  {
    const dummy = new THREE.Object3D();
    const puffKinds = [['cloud', mCloud], ['shade', mCloudShade], ['deep', mCloudDeep]];
    const puffGeo = new THREE.SphereGeometry(1, 8, 6);
    for (const [kind, material] of puffKinds) {
      const list = PUFFS[kind];
      if (!list.length) continue;
      const inst = new THREE.InstancedMesh(puffGeo, material, list.length);
      list.forEach((p, i) => {
        dummy.position.set(p.x, p.y, p.z);
        dummy.rotation.set(0, p.ry || 0, 0);
        dummy.scale.set(p.r * p.sx, p.r * p.sy, p.r * p.sz);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
      });
      inst.instanceMatrix.needsUpdate = true;
      inst.frustumCulled = false;
      root.add(inst);
    }
    for (const [key, p] of POOLS) {
      if (!p.items.length) continue;
      const geo = p.geo === 'box' ? G.box() : p.geo === 'cyl' ? G.cylLow() : p.geo === 'cone' ? G.coneLow() : G.sphereLow();
      const inst = new THREE.InstancedMesh(geo, p.material, p.items.length);
      p.items.forEach((it, i) => {
        dummy.position.set(it.x, it.y, it.z);
        dummy.rotation.set(it.rx || 0, it.ry || 0, it.rz || 0);
        dummy.scale.set(it.w, it.h, it.d);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
      });
      inst.instanceMatrix.needsUpdate = true;
      inst.castShadow = p.geo !== 'sph' && !NO_CAST_MATS.has(p.material);
      inst.receiveShadow = false;
      inst.frustumCulled = false;
      root.add(inst);
    }
  }
  stats.floors = FLOORS.length;

  // ---- Village tick ---------------------------------------------------------------------
  function tick(dt, t) {
    const time = t / 1000;
    if (anim.windmill) anim.windmill.rotation.z -= dt * 0.85;
    for (const b of anim.balloons) {
      const a = time * b.speed + b.phase;
      b.group.position.x = b.baseX + Math.sin(a) * b.drift;
      b.group.position.z = b.baseZ + Math.cos(a * 0.8) * b.drift * 0.7;
      b.group.position.y = b.baseY + Math.sin(time * 0.7 + b.phase) * 16;
      b.group.rotation.y = Math.sin(a * 0.5) * 0.3;
    }
    for (const bd of anim.birds) {
      const a = time * bd.speed + bd.phase;
      const x = Math.cos(a) * bd.radius;
      const z = Math.sin(a) * bd.radius * 0.72;
      const y = bd.height + Math.sin(time * 0.9 + bd.phase) * 20;
      bd.group.position.set(x, y, z);
      bd.group.rotation.y = -a + Math.PI / 2;
      const flap = Math.sin(time * bd.flap + bd.phase) * 0.55;
      bd.wingL.rotation.z = flap;
      bd.wingR.rotation.z = -flap;
    }
    for (const d of anim.droplets) {
      const u = ((time * 0.62 + d.phase) % 1 + 1) % 1;
      const f = d.F || 1;
      const rr = (6 + u * 34) * f;
      d.mesh.position.set(Math.cos(d.angle) * rr, (76 + u * 22 - 62 * u * u) * f, Math.sin(d.angle) * rr);
      d.mesh.scale.setScalar((u > 0.9 ? 1.6 - u * 6 : 2.1) * f * 1.6);
    }
    for (const s of anim.skyStars) {
      s.mesh.position.y = s.baseY + Math.sin(time * 1.8 + s.phase) * 2;
      s.mesh.rotation.y = time * s.spin + s.phase;
      const k = 0.86 + 0.24 * Math.sin(time * 3 + s.phase);
      s.mesh.scale.setScalar((s.mesh.userData.baseR || 1) * k);
    }
    for (const g of anim.lanternGlows) {
      const k = 0.9 + 0.1 * Math.sin(time * 2.6 + g.phase);
      g.sprite.scale.set(g.base * k, g.base * k, 1);
    }
  }

  return { root, pickables, anim, stats, tick, pointLights, starMat, moonDiscMat, sunSprite, moonSprite, floorAt, places: PLACES };
}

// ---------------------------------------------------------------------------
// World (main cloud village scene)
// ---------------------------------------------------------------------------
const DEFAULT_CAM = { theta: 0, phi: 1.02, radiusDesktop: 900, radiusMobile: 1020, minRadius: 380, maxRadius: 1950 };

function createWorld(container) {
  if (!container) return null;
  let renderer;
  let canvas;
  try {
    // Three.js r169는 WebGL2 전용 — 컨텍스트를 먼저 확인해 실패 시 조용하게 2D 폴백합니다.
    canvas = document.createElement('canvas');
    const attrs = { antialias: true, alpha: false, depth: true, stencil: false, powerPreference: 'high-performance' };
    const gl = canvas.getContext('webgl2', attrs);
    if (!gl) return null;
    renderer = new THREE.WebGLRenderer({ canvas, context: gl, antialias: true, alpha: false });
  } catch (err) {
    return null;
  }
  if (!renderer || !renderer.getContext()) return null;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false; // 그림자 맵은 몇 프레임마다 갱신 (비용 절감)
  renderer.setPixelRatio(Math.min((typeof window !== 'undefined' && window.devicePixelRatio) || 1, 2));
  renderer.setClearColor(0xd9ecff, 1);

  let disposed = false;
  canvas = renderer.domElement;
  canvas.className = 'cloud-3d-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.addEventListener('webglcontextlost', (event) => {
    if (disposed) return; // 해제 중에는 복구를 요청하지 않고 브라우저가 컨텍스트를 회수하게 둡니다.
    // 모바일 배경 전환 등으로 컨텍스트가 잃어도 자동 복구되도록 기본 동작을 취소합니다.
    event.preventDefault();
    // v3.9: 브라우저 자동 복구가 늦은 환경도 있어 WEBGL_lose_context.restoreContext()로 복구를 요청합니다.
    try {
      const gl = renderer.getContext();
      const ext = gl && typeof gl.getExtension === 'function' ? gl.getExtension('WEBGL_lose_context') : null;
      if (ext && typeof ext.restoreContext === 'function') {
        window.setTimeout(() => {
          if (disposed) return;
          try { if (gl.isContextLost()) ext.restoreContext(); } catch (_) { /* ignore */ }
        }, 350);
      }
    } catch (_) { /* ignore */ }
  }, false);
  canvas.addEventListener('webglcontextrestored', () => {
    try {
      if (width && height) renderer.setSize(width, height, false);
      renderer.shadowMap.needsUpdate = true;
    } catch (_) { /* ignore */ }
  }, false);
  container.insertBefore(canvas, container.firstChild);

  let width = 0, height = 0;
  let camTouched = false;
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xc4e2ff, 2300, 6800);
  const camera = new THREE.PerspectiveCamera(45, 1, 2, 9500);
  camera.position.set(0, 340, 560);
  camera.lookAt(0, 40, 0);

  // Sky dome with a 3-stop vertical gradient (theme-lerped)
  const skyUniforms = {
    cTop: { value: THEME.day.skyTop.clone() },
    cMid: { value: THEME.day.skyMid.clone() },
    cBot: { value: THEME.day.skyBot.clone() }
  };
  const skyMat = new THREE.ShaderMaterial({
    uniforms: skyUniforms,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `varying vec3 vDir; uniform vec3 cTop; uniform vec3 cMid; uniform vec3 cBot;
      void main(){
        float h = vDir.y;
        vec3 col = h >= 0.0 ? mix(cMid, cTop, pow(clamp(h, 0.0, 1.0), 0.62)) : mix(cMid, cBot, pow(clamp(-h * 1.6, 0.0, 1.0), 0.6));
        gl_FragColor = vec4(col, 1.0);
      }`
  });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(5200, 32, 20), skyMat);
  scene.add(skyDome);

  const rig = makeLightRig(scene, { shadows: true, mobile: Math.min(width || 1440, height || 900) <= 720 });
  const village = buildVillage(scene);
  rig.apply(0);
  // v3.9: 이동 중 새 재질이 화면에 들어오며 셰이더를 다시 컴파일하는 긴 프레임을 막기 위해
  // 시작할 때 모든 셰이더 프로그램을 미리 컴파일해 둡니다.
  try { renderer.compile(scene, camera); } catch (_) { /* compile is best-effort */ }

  // blob shadow texture plane per avatar (pooled)
  const shadowGeo = G.plane();
  const shadowMat = new THREE.MeshBasicMaterial({ map: blobShadowTexture(), transparent: true, depthWrite: false, opacity: 0.85 });
  const avatars = new Map(); // id -> record
  const avatarRoot = new THREE.Group();
  scene.add(avatarRoot);

  // orbit camera state (target = smoothed focus point)
  const cam = {
    theta: 0, phi: DEFAULT_CAM.phi, radius: DEFAULT_CAM.radiusDesktop,
    tTheta: 0, tPhi: DEFAULT_CAM.phi, tRadius: DEFAULT_CAM.radiusDesktop,
    tx: 0, ty: 48, tz: 0, ttx: 0, tty: 48, ttz: 0,
    recentering: false
  };
  let themeMix = (typeof document !== 'undefined' && document.documentElement.classList.contains('dark')) ? 1 : 0;
  let lastTime = 0;
  let frameCount = 0;
  let lastRenderMs = 0;
  let raycaster = null;
  let pointerNdc = null;
  // adaptive quality: 소프트웨어/저사양 GPU에서 프레임이 매우 느리면 해상도를 자동으로 낮춥니다.
  let adaptLastTs = 0;
  let slowFrames = 0;
  let adaptLevel = 0;
  let basePixelRatio = Math.min((typeof window !== 'undefined' && window.devicePixelRatio) || 1, 2);

  function defaultRadius() { return width > 0 && width <= 720 ? DEFAULT_CAM.radiusMobile : DEFAULT_CAM.radiusDesktop; }

  function resize(w, h) {
    if (!w || !h) return;
    width = Math.round(w);
    height = Math.round(h);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    // 모바일처럼 좁은 화면은 더 넓게 보이도록 기본 줌 거리를 조정 (사용자가 줌/회전하기 전까지)
    if (!camTouched) {
      const dr = defaultRadius();
      if (Math.abs(cam.tRadius - dr) > 1) {
        cam.tRadius = dr;
        if (frameCount === 0) cam.radius = dr;
      }
    }
  }

  function syncParticipants(list) {
    const seen = new Set();
    for (const p of list || []) {
      if (!p || !p.id) continue;
      seen.add(p.id);
      let rec = avatars.get(p.id);
      const cfg = normalizeAvatarCfg(p.cloudAvatar || null);
      const cfgKey = JSON.stringify(cfg);
      if (!rec) {
        const av = buildAvatar(cfg);
        avatarRoot.add(av.group);
        const sh = new THREE.Mesh(shadowGeo, shadowMat.clone());
        sh.rotation.x = -Math.PI / 2;
        sh.scale.set(58 * AVATAR_SCALE, 40 * AVATAR_SCALE, 1);
        sh.renderOrder = 1;
        scene.add(sh);
        rec = {
          id: p.id, avatar: av, shadow: sh, cfg, cfgKey,
          wx: Number(p.x) || 1600, wy: Number(p.y) || 1000,
          lastX: Number(p.x) || 1600, lastY: Number(p.y) || 1000,
          lift: 0, yaw: 0, targetYaw: 0, speed: 0, isMe: Boolean(p.isMe), phase: Math.random() * 6.28,
          lastMoveAt: 0
        };
        // initially face the default camera (+Z) so the face is visible on arrival
        rec.yaw = 0;
        rec.targetYaw = 0;
        avatars.set(p.id, rec);
      } else {
        rec.isMe = Boolean(p.isMe);
        if (rec.cfgKey !== cfgKey) {
          avatarRoot.remove(rec.avatar.group);
          rec.avatar.dispose();
          rec.avatar = buildAvatar(cfg);
          avatarRoot.add(rec.avatar.group);
          rec.cfg = cfg;
          rec.cfgKey = cfgKey;
        }
      }
    }
    for (const [id, rec] of Array.from(avatars.entries())) {
      if (!seen.has(id)) removeAvatar(id);
    }
  }

  function removeAvatar(id) {
    const rec = avatars.get(id);
    if (!rec) return;
    avatarRoot.remove(rec.avatar.group);
    rec.avatar.dispose();
    if (rec.shadow) {
      scene.remove(rec.shadow);
      if (rec.shadow.material && rec.shadow.material !== shadowMat) rec.shadow.material.dispose();
    }
    avatars.delete(id);
  }

  function clearAvatars() {
    for (const id of Array.from(avatars.keys())) removeAvatar(id);
  }

  function updateAvatar(id, cfg) {
    const rec = avatars.get(id);
    if (!rec) return;
    const norm = normalizeAvatarCfg(cfg);
    const key = JSON.stringify(norm);
    if (key === rec.cfgKey) return;
    avatarRoot.remove(rec.avatar.group);
    rec.avatar.dispose();
    rec.avatar = buildAvatar(norm);
    avatarRoot.add(rec.avatar.group);
    rec.cfg = norm;
    rec.cfgKey = key;
  }

  function orbitBy(dxPx, dyPx) {
    cam.tTheta -= dxPx * 0.0052;
    cam.tPhi = Math.max(0.40, Math.min(1.30, cam.tPhi - dyPx * 0.0042));   // (범위는 그대로)
    cam.recentering = false;
    camTouched = true;
  }

  function zoomBy(factor) {
    cam.tRadius = Math.max(DEFAULT_CAM.minRadius, Math.min(DEFAULT_CAM.maxRadius, cam.tRadius * factor));
    camTouched = true;
  }

  function recenter() {
    cam.tTheta = 0;
    cam.tPhi = DEFAULT_CAM.phi;
    cam.tRadius = defaultRadius();
    cam.recentering = true;
    camTouched = false;
  }

  function setFocus(wx, wy) {
    cam.ttx = wx - WORLD_W / 2;
    cam.ttz = wy - WORLD_H / 2;
  }

  function pick(clientX, clientY) {
    const rect = container.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -((clientY - rect.top) / rect.height) * 2 + 1;
    if (!raycaster) { raycaster = new THREE.Raycaster(); pointerNdc = new THREE.Vector2(); }
    pointerNdc.set(nx, ny);
    raycaster.setFromCamera(pointerNdc, camera);
    const hits = raycaster.intersectObjects(village.pickables, false);
    if (!hits.length) return null;
    const pt = hits[0].point;
    const wx = pt.x + WORLD_W / 2;
    const wy = pt.z + WORLD_H / 2;
    if (wx < 40 || wx > WORLD_W - 40 || wy < 40 || wy > WORLD_H - 40) return null;
    return { x: Math.max(70, Math.min(WORLD_W - 70, wx)), y: Math.max(110, Math.min(WORLD_H - 70, wy)) };
  }

  const _v = (typeof THREE.Vector3 !== 'undefined') ? new THREE.Vector3() : null;
  function pickSceneDebug(clientX, clientY) {
    const rect = container.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -((clientY - rect.top) / rect.height) * 2 + 1;
    if (!raycaster) { raycaster = new THREE.Raycaster(); pointerNdc = new THREE.Vector2(); }
    pointerNdc.set(nx, ny);
    raycaster.setFromCamera(pointerNdc, camera);
    return raycaster.intersectObjects(scene.children, true).slice(0, 6).map((h) => {
      const o = h.object; const g = o.geometry;
      return { d: Math.round(h.distance), type: o.type, inst: o.isInstancedMesh ? o.count : 0, instId: h.instanceId, geo: g ? g.type : '', color: o.material && o.material.color ? o.material.color.getHexString() : '', op: o.material ? o.material.opacity : 1, tr: o.material ? o.material.transparent : false, pt: [Math.round(h.point.x + 1600), Math.round(h.point.y), Math.round(h.point.z + 1000)], scale: o.scale ? [Math.round(o.scale.x), Math.round(o.scale.y), Math.round(o.scale.z)] : null };
    });
  }
  function project(wx, wy, h) {
    if (!_v || !width || !height) return { x: 0, y: 0, visible: false, scale: 1 };
    _v.set(wx - WORLD_W / 2, h || 0, wy - WORLD_H / 2);
    const dist = _v.distanceTo(camera.position);
    _v.project(camera);
    return {
      x: (_v.x * 0.5 + 0.5) * width,
      y: (-_v.y * 0.5 + 0.5) * height,
      visible: _v.z < 1 && _v.z > -1,
      scale: height / (2 * Math.tan((camera.fov * Math.PI) / 360) * Math.max(1, dist))
    };
  }

  function applyTheme(mix) {
    const d = THEME.day, n = THEME.night;
    skyUniforms.cTop.value.copy(mixCol(_c1, d.skyTop, n.skyTop, mix));
    skyUniforms.cMid.value.copy(mixCol(_c1, d.skyMid, n.skyMid, mix));
    skyUniforms.cBot.value.copy(mixCol(_c1, d.skyBot, n.skyBot, mix));
    scene.fog.color.copy(mixCol(_c1, d.fog, n.fog, mix));
    scene.fog.near = d.fogNear + (n.fogNear - d.fogNear) * mix;
    scene.fog.far = d.fogFar + (n.fogFar - d.fogFar) * mix;
    renderer.setClearColor(scene.fog.color, 1);
    renderer.toneMappingExposure = d.exposure + (n.exposure - d.exposure) * mix;
    rig.apply(mix);
    setEmissiveMix(mix);
    for (const pl of village.pointLights) pl.intensity = d.pointI + (n.pointI - d.pointI) * mix;
    village.starMat.opacity = d.starOpacity + (n.starOpacity - d.starOpacity) * mix;
    village.sunSprite.material.opacity = d.sunOpacity + (n.sunOpacity - d.sunOpacity) * mix;
    village.moonSprite.material.opacity = d.moonOpacity + (n.moonOpacity - d.moonOpacity) * mix;
    village.moonDiscMat.opacity = mix * 0.9;
    for (const g of village.anim.lanternGlows) {
      g.sprite.material.opacity = 0.12 + mix * 0.5;
    }
  }

  function frame(dt, ts, snapshot) {
    const t0 = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    const time = (ts || 0) / 1000;
    frameCount += 1;
    // adaptive resolution (only when visible and after warm-up frames)
    if (ts && frameCount > 8 && !(typeof window !== 'undefined' && window.__cloud3dNoAdapt) && !(typeof document !== 'undefined' && document.hidden)) {
      if (adaptLastTs) {
        const gap = ts - adaptLastTs;
        const gapLimit = adaptLevel >= 2 ? 55 : 95; // 고단계에서는 조금 느려도 바로 한 단계 더 낮춤
        if (gap > gapLimit) slowFrames += 1; else slowFrames = Math.max(0, slowFrames - 1);
        if (slowFrames >= 8 && adaptLevel < 3) {
          adaptLevel += 1;
          slowFrames = 0;
          const next = basePixelRatio * (adaptLevel === 1 ? 0.8 : adaptLevel === 2 ? 0.6 : 0.5);
          renderer.setPixelRatio(Math.max(0.5, next));
          if (width && height) { renderer.setSize(width, height, false); }
          // v3.9: 저사양 GPU에서는 그림자 맵 해상도도 낮추고(3단계에서는 그림자 맵 갱신을 멈춤) 프레임을 부드럽게 유지
          const shadowSize = adaptLevel === 1 ? 768 : 512;
          if (rig.key.castShadow && rig.key.shadow.mapSize.x > shadowSize) {
            rig.key.shadow.mapSize.set(shadowSize, shadowSize);
            if (rig.key.shadow.map) { try { rig.key.shadow.map.dispose(); } catch (_) {} rig.key.shadow.map = null; }
            renderer.shadowMap.needsUpdate = true;
          }
        }
      }
      adaptLastTs = ts;
    }
    const dark = typeof document !== 'undefined' && document.documentElement.classList.contains('dark');
    const targetMix = dark ? 1 : 0;
    themeMix += (targetMix - themeMix) * Math.min(1, dt * 4.5);
    if (Math.abs(targetMix - themeMix) < 0.002) themeMix = targetMix;
    applyTheme(themeMix);

    const list = (snapshot && snapshot.participants) || [];
    let meRec = null;
    for (const p of list) {
      const rec = avatars.get(p.id);
      if (!rec) continue;
      if (rec.isMe) meRec = rec;
      const nx = Number(p.x);
      const ny = Number(p.y);
      if (Number.isFinite(nx)) rec.wx = nx;
      if (Number.isFinite(ny)) rec.wy = ny;
    }
    if (!meRec) {
      for (const rec of avatars.values()) if (rec.isMe) { meRec = rec; break; }
    }

    const nowMs = ts || 0;
    for (const rec of avatars.values()) {
      const X = rec.wx - WORLD_W / 2;
      const Z = rec.wy - WORLD_H / 2;
      const dx = rec.wx - rec.lastX;
      const dy = rec.wy - rec.lastY;
      const moved = Math.hypot(dx, dy);
      if (moved > 0.08) {
        rec.targetYaw = Math.atan2(dx, dy);
        rec.speed += (Math.min(1, moved / Math.max(0.5, 600 * dt)) - rec.speed) * Math.min(1, dt * 10);
        rec.lastMoveAt = nowMs;
      } else {
        rec.speed += (0 - rec.speed) * Math.min(1, dt * 7);
      }
      rec.lastX = rec.wx;
      rec.lastY = rec.wy;
      // shortest-angle yaw damping
      let diff = rec.targetYaw - rec.yaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      rec.yaw += diff * Math.min(1, dt * 10);
      const av = rec.avatar;
      const bobT = time * 1.55 + rec.phase;
      const bob = Math.sin(bobT) * (4.2 + rec.speed * 3.2);
      // v3.9: 데크·식당 홀·운동장 코트 등 바닥이 있는 곳에서는 바닥 높이만큼 부드럽게 올라서게 함
      const floorY = typeof village.floorAt === 'function' ? village.floorAt(rec.wx, rec.wy) : 0;
      rec.lift = (rec.lift || 0) + (floorY - (rec.lift || 0)) * Math.min(1, dt * 9);
      av.group.position.set(X, rec.lift, Z);
      av.group.rotation.y = rec.yaw;
      av.tilt.position.y = 2 + bob;
      av.tilt.rotation.x = rec.speed * 0.10;
      av.tilt.rotation.z = Math.sin(time * 0.9 + rec.phase) * 0.035;
      av.tick(time, rec.speed);
      rec.bob = bob * AVATAR_SCALE;
      rec.shadow.position.set(X, rec.lift + 0.45, Z);
      const shK = 1 - bob * AVATAR_SCALE * 0.014;
      rec.shadow.scale.set(58 * AVATAR_SCALE * shK, 40 * AVATAR_SCALE * shK, 1);
      rec.shadow.rotation.z = rec.yaw;
    }

    // camera follow + orbit damping
    if (meRec) {
      cam.ttx = meRec.wx - WORLD_W / 2;
      cam.ttz = meRec.wy - WORLD_H / 2;
    }
    const k = 1 - Math.exp(-dt * 7.5);
    cam.tx += (cam.ttx - cam.tx) * k;
    cam.tz += (cam.ttz - cam.tz) * k;
    cam.ty += (48 - cam.ty) * k;
    const ko = 1 - Math.exp(-dt * 9);
    cam.theta += (cam.tTheta - cam.theta) * ko;
    cam.phi += (cam.tPhi - cam.phi) * ko;
    cam.radius += (cam.tRadius - cam.radius) * ko;
    const sp = Math.sin(cam.phi), cp = Math.cos(cam.phi);
    camera.position.set(cam.tx + Math.sin(cam.theta) * sp * cam.radius, cam.ty + cp * cam.radius, cam.tz + Math.cos(cam.theta) * sp * cam.radius);
    camera.lookAt(cam.tx, cam.ty, cam.tz);
    skyDome.position.copy(camera.position);
    // v3.9: 그림자 맵과 키 라이트가 카메라 초점(플레이어)을 따라가 넓은 월드 어디서나 그림자가 생기도록
    if (typeof rig.follow === 'function') rig.follow(cam.tx, cam.tz);

    village.tick(dt, ts || 0);
    if (village.starMat) village.starMat.opacity *= 0.86 + 0.14 * Math.sin(time * 2.2);
    // shadow map refresh (every other frame keeps moving shadows smooth and halves the shadow pass)
    // v3.9: 적응형 최저 단계(adaptLevel 3)에서는 그림자 맵 갱신을 멈춰 소프트웨어/저사양 GPU 부하를 크게 줄입니다.
    if (frameCount <= 4 || (frameCount % 2 === 0 && adaptLevel < 3)) renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera);
    lastTime = ts || 0;
    lastRenderMs = ((typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now()) - t0;
  }

  function debug() {
    let me = null;
    for (const rec of avatars.values()) {
      if (!me || rec.isMe) {
        if (rec.isMe) {
          me = {
            id: rec.id, x: Math.round(rec.wx), y: Math.round(rec.wy), bob: rec.bob || 0,
            lift: Math.round((rec.lift || 0) * 100) / 100, floorY: village.floorAt ? village.floorAt(rec.wx, rec.wy) : 0,
            yaw: rec.yaw, speed: rec.speed, meshes: rec.avatar.meshCount, cfg: rec.cfg
          };
          break;
        }
      }
    }
    return {
      engine: 'three', three: THREE.REVISION, mode3d: true,
      canvas: { w: canvas.width, h: canvas.height, cssW: width, cssH: height },
      themeMix: Math.round(themeMix * 1000) / 1000,
      theme: themeMix > 0.5 ? 'dark' : 'light',
      camera: {
        theta: cam.theta, phi: cam.phi, radius: cam.radius,
        tTheta: cam.tTheta, tPhi: cam.tPhi, tRadius: cam.tRadius,
        pos: camera.position.toArray().map((v) => Math.round(v * 10) / 10),
        target: [Math.round(cam.tx), Math.round(cam.ty), Math.round(cam.tz)]
      },
      cameraChanged: Math.abs(cam.theta - cam.tTheta) + Math.abs(cam.phi - cam.tPhi) + Math.abs(cam.radius - cam.tRadius),
      stats: {
        ...village.stats,
        avatarScale: AVATAR_SCALE,
        avatarHeight: AVATAR_HEIGHT,
        world: { width: WORLD_W, height: WORLD_H },
        places: Object.keys(village.places || {}).length,
        floors: village.stats.floors,
        balloons: village.anim.balloons.length,
        birds: village.anim.birds.length,
        stars: village.anim.starPoints.geometry.attributes.position.count,
        droplets: village.anim.droplets.length,
        windmillAngle: village.anim.windmill ? village.anim.windmill.rotation.z : 0,
        balloonY: village.anim.balloons[0] ? village.anim.balloons[0].group.position.y : 0,
        birdX: village.anim.birds[0] ? village.anim.birds[0].group.position.x : 0,
        avatarCount: avatars.size,
        avatarMeshes: me ? me.meshes : 0,
        me,
        avatars: Array.from(avatars.values()).map((rec) => ({
          id: rec.id, isMe: rec.isMe, x: Math.round(rec.wx), y: Math.round(rec.wy),
          body: rec.cfg.body, theme: rec.cfg.theme, eyes: rec.cfg.eyes, hair: rec.cfg.hair,
          accessory: rec.cfg.accessory, pedestal: rec.cfg.pedestal, aura: rec.cfg.aura,
          meshes: rec.avatar.meshCount, bob: Math.round((rec.bob || 0) * 100) / 100, yaw: Math.round(rec.yaw * 1000) / 1000
        })),
        fov: camera.fov,
        pickables: village.pickables.length,
        frames: frameCount,
        drawCalls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
        mem: { geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures, programs: renderer.info.programs ? renderer.info.programs.length : 0 },
        renderMs: Math.round(lastRenderMs * 10) / 10,
        shadowMap: renderer.shadowMap.enabled,
        contextLost: Boolean(renderer.getContext() && renderer.getContext().isContextLost && renderer.getContext().isContextLost()),
        pixelRatio: renderer.getPixelRatio(),
        adaptLevel,
        fog: { near: scene.fog.near, far: scene.fog.far },
        lightKeyI: rig.key.intensity, lightHemiI: rig.hemi.intensity,
        starOpacity: village.starMat.opacity,
        sunOpacity: village.sunSprite.material.opacity,
        moonOpacity: village.moonSprite.material.opacity
      }
    };
  }

  function dispose() {
    disposed = true;
    clearAvatars();
    try { renderer.dispose(); } catch (_) {}
    try { if (renderer.forceContextLoss) renderer.forceContextLoss(); } catch (_) {}
    if (canvas && canvas.parentNode) canvas.parentNode.removeChild(canvas);
  }

  return {
    resize, setFocus, syncParticipants, updateAvatar, removeAvatar, clearAvatars,
    orbitBy, zoomBy, recenter, pick, project, frame, debug, dispose,
    floorAt: (wx, wy) => (village.floorAt ? village.floorAt(wx, wy) : 0),
    places: village.places,
    _scene: scene,
    _camera: camera,
    _pickScene: pickSceneDebug,
    isContextLost() {
      try { const gl = renderer.getContext(); return Boolean(gl && gl.isContextLost && gl.isContextLost()); } catch (_) { return false; }
    },
    defaultRadius,
    setTheme(dark) { /* theme is read from html.dark each frame; kept for API symmetry */ },
    get canvas() { return canvas; }
  };
}

// ---------------------------------------------------------------------------
// Avatar builder 3D preview (rotating turntable)
// ---------------------------------------------------------------------------
function createAvatarPreview(container) {
  if (!container) return null;
  let renderer = null;
  let scene = null, camera = null, rig = null, holder = null, blob = null, avatar = null;
  let running = false;
  let raf = null;
  let lastTs = 0;
  let themeMix = 0;
  let yaw = 0; // 현재 회전각 (앞면이 카메라를 향하는 0에서 시작)
  let dragging = false, dragX = 0, dragY = 0, dragPitch = 0, autoPausedUntil = 0;
  let frames = 0;
  let cfg = normalizeAvatarCfg(null);
  let canvas = null;
  let resizeObserver = null;
  let disposed = false;

  function ensure() {
    if (renderer) return true;
    try {
      const testCanvas = document.createElement('canvas');
      const attrs = { antialias: true, alpha: true, depth: true, stencil: false, powerPreference: 'high-performance' };
      const gl = testCanvas.getContext('webgl2', attrs);
      if (!gl) return false;
      renderer = new THREE.WebGLRenderer({ canvas: testCanvas, context: gl, antialias: true, alpha: true });
    } catch (err) {
      renderer = null;
      return false;
    }
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setPixelRatio(Math.min((typeof window !== 'undefined' && window.devicePixelRatio) || 1, 2));
    renderer.setClearColor(0x000000, 0);
    canvas = renderer.domElement;
    canvas.className = 'cav-3d-canvas';
    canvas.addEventListener('webglcontextlost', (event) => { if (!disposed) event.preventDefault(); }, false);
    container.appendChild(canvas);
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(30, 1, 1, 2000);
    camera.position.set(0, 84, 300);
    camera.lookAt(0, 56, 0);
    rig = makeLightRig(scene, { shadows: false });
    holder = new THREE.Group();
    scene.add(holder);
    // turntable disc + blob shadow
    const disc = new THREE.Mesh(G.circle(), new THREE.MeshBasicMaterial({ color: 0xdce8ff, transparent: true, opacity: 0.55 }));
    disc.rotation.x = -Math.PI / 2;
    disc.position.y = -0.5;
    disc.scale.setScalar(74);
    scene.add(disc);
    blob = new THREE.Mesh(G.plane(), new THREE.MeshBasicMaterial({ map: blobShadowTexture(), transparent: true, depthWrite: false, opacity: 0.8 }));
    blob.rotation.x = -Math.PI / 2;
    blob.position.y = 0.2;
    blob.scale.set(96, 74, 1);
    scene.add(blob);
    // ambient sparkle orbs in the preview backdrop
    const sp = mat('#fff2b0', { roughness: 0.3, emissive: '#ffd24d', emissiveDay: 0.5, emissiveNight: 1.8 });
    for (const [sx, sy, sz, sr] of [[-58, 112, -40, 3.2], [62, 92, -46, 2.6], [40, 132, -60, 2.2], [-44, 52, -52, 2]]) {
      octa(scene, sp, sr, sx, sy, sz);
    }
    // drag to rotate
    canvas.addEventListener('pointerdown', (e) => {
      dragging = true; dragX = e.clientX; dragY = e.clientY;
      try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
      e.preventDefault();
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      yaw += (e.clientX - dragX) * 0.012;
      dragPitch = Math.max(-0.5, Math.min(0.5, dragPitch + (e.clientY - dragY) * 0.006));
      dragX = e.clientX; dragY = e.clientY;
      autoPausedUntil = performance.now() + 2200;
    });
    const up = () => { dragging = false; };
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);
    if (typeof ResizeObserver === 'function') {
      resizeObserver = new ResizeObserver(() => resize());
      resizeObserver.observe(container);
    }
    return true;
  }

  function resize() {
    if (!renderer) return;
    const w = Math.round(container.clientWidth);
    const h = Math.round(container.clientHeight);
    if (!w || !h) return; // 모달이 숨겨진 동안(0×0)에는 크기를 건드리지 않음
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function setAvatar(cfgIn) {
    cfg = normalizeAvatarCfg(cfgIn);
    container.dataset.body = cfg.body;
    container.dataset.theme = cfg.theme;
    container.dataset.eyes = cfg.eyes;
    container.dataset.hair = cfg.hair;
    container.dataset.accessory = cfg.accessory;
    container.dataset.pedestal = cfg.pedestal;
    container.dataset.aura = cfg.aura;
    container.classList.remove('cav-body-fairy', 'cav-body-round', 'cav-body-star', 'cav-body-moon');
    container.classList.remove('cav-theme-sky', 'cav-theme-peach', 'cav-theme-mint', 'cav-theme-lilac', 'cav-theme-sunset', 'cav-theme-ocean', 'cav-theme-rose', 'cav-theme-midnight');
    container.classList.add(`cav-body-${cfg.body}`, `cav-theme-${cfg.theme}`);
    if (!ensure()) return;
    if (avatar) {
      holder.remove(avatar.group);
      avatar.dispose();
      avatar = null;
    }
    avatar = buildAvatar(cfg, 1); // 미리보기는 축소 전 원래 크기(카메라 거리 유지)
    holder.add(avatar.group);
    blob.scale.set(96, 74, 1);
  }

  function loop(ts) {
    if (!running) { raf = null; return; }
    const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    frames += 1;
    const dark = typeof document !== 'undefined' && document.documentElement.classList.contains('dark');
    themeMix += ((dark ? 1 : 0) - themeMix) * Math.min(1, dt * 4.5);
    rig.apply(themeMix);
    setEmissiveMix(themeMix);
    renderer.toneMappingExposure = 1.05 - themeMix * 0.06;
    if (!dragging && ts > autoPausedUntil) {
      // 앞면이 보이는 3/4 뷰에서 좌우로 천천히 회전 (드래그하면 자유 회전)
      const sway = Math.sin(ts / 1000 * 0.82) * 0.62;
      yaw += (sway - yaw) * Math.min(1, dt * 2.4);
    }
    holder.rotation.y = yaw;
    holder.rotation.x = dragPitch * 0.45;
    holder.position.y = Math.sin(ts / 1000 * 1.6) * 3.5;
    holder.rotation.z = Math.sin(ts / 1000 * 0.9) * 0.02;
    if (avatar) avatar.tick(ts / 1000, 0);
    const w = container.clientWidth, h = container.clientHeight;
    if (w && h && canvas && (canvas.width !== Math.round(w * renderer.getPixelRatio()) || canvas.height !== Math.round(h * renderer.getPixelRatio()))) resize();
    renderer.render(scene, camera);
    raf = window.requestAnimationFrame(loop);
  }

  return {
    start(cfgIn) {
      if (!ensure()) return false;
      container.classList.add('cav-3d');
      setAvatar(cfgIn == null ? cfg : cfgIn);
      resize();
      running = true;
      if (!raf) { lastTs = 0; raf = window.requestAnimationFrame(loop); }
      return true;
    },
    stop() {
      running = false;
      if (raf) { window.cancelAnimationFrame(raf); raf = null; }
    },
    setAvatar(cfgIn) {
      if (!ensure()) return false;
      container.classList.add('cav-3d');
      setAvatar(cfgIn);
      resize();
      return true;
    },
    resize,
    debug() {
      return {
        engine: 'three', three: THREE.REVISION, running, frames, yaw,
        hasCanvas: Boolean(canvas && canvas.parentNode === container),
        canvas: canvas ? { w: canvas.width, h: canvas.height, cssW: container.clientWidth, cssH: container.clientHeight } : null,
        body: cfg.body, theme: cfg.theme, accessory: cfg.accessory, pedestal: cfg.pedestal, aura: cfg.aura,
        meshes: avatar ? avatar.meshCount : 0, themeMix
      };
    },
    dispose() {
      this.stop();
      disposed = true;
      if (resizeObserver) { try { resizeObserver.disconnect(); } catch (_) {} resizeObserver = null; }
      if (renderer) {
        try { renderer.dispose(); } catch (_) {}
        try { if (renderer.forceContextLoss) renderer.forceContextLoss(); } catch (_) {}
      }
      if (canvas && canvas.parentNode) canvas.parentNode.removeChild(canvas);
      renderer = null; canvas = null; scene = null; camera = null; rig = null; holder = null; blob = null; avatar = null;
      container.classList.remove('cav-3d');
    }
  };
}

// ---------------------------------------------------------------------------
// Expose
// ---------------------------------------------------------------------------
let available = false;
try {
  const test = document.createElement('canvas');
  const gl = test.getContext('webgl2'); // Three.js r169 = WebGL2 only
  available = Boolean(gl);
  if (gl && typeof gl.getExtension === 'function') {
    const lose = gl.getExtension('WEBGL_lose_context');
    if (lose) lose.loseContext();
  }
} catch (_) { available = false; }

window.SUDACloud3D = {
  version: VERSION,
  three: THREE.REVISION,
  available,
  createWorld,
  createAvatarPreview,
  buildAvatar,
  ISLANDS: ISLANDS.map((i) => ({ id: i.id, name: i.name, wx: i.wx, wy: i.wy, r: i.r })),
  PLACES,
  WORLD: { width: WORLD_W, height: WORLD_H },
  AVATAR_SCALE,
  AVATAR_HEIGHT,
  world: null,
  preview: null
};
try {
  window.dispatchEvent(new CustomEvent('sudabang:cloud3d-ready', { detail: window.SUDACloud3D }));
} catch (_) {}
