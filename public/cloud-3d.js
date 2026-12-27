// 수다방 v3.8 · 구름 마을 3D (Cloud Village 3D) — Three.js r169 (vendored, no CDN)
// ---------------------------------------------------------------------------
// - 1600×1000 월드 좌표(서버/기존 프로토콜과 동일) → Three.js XZ 평면
//     X = wx - 800, Z = wy - 500, Y = 위쪽  (월드 거리 = hypot(dx, dz) 그대로)
// - 원근 카메라 + 3점 조명 + 반구광 + 부드러운 그림자 + 안개/하늘 그라데이션
// - 라이트/다크 테마(html.dark)에 맞춰 하늘·별·가로등·창문·구름 색감 전환
// - 중앙 구름 광장(분수·소원 나무·벤치·표지판) + 다리로 이어진 4개 구름 섬
//     (카페 섬 · 전망대 풍차 섬 · 우체국 섬 · 별빛 집 섬) + 작은 구름 섬들
// - 파스텔 지붕 오두막, 도는 풍차, 랜턴, 구름 나무, 우체통, 울타리, 열기구,
//   날아다니는 새, 반짝이는 별 입자
// - cloud_avatars 옵션(체형 4·테마 8·눈 6·헤어 5·액세서리 8·받침대 5·오라 4)을
//   실제 3D 지오메트리(구·원뿔·토러스·별 돌출체 등)로 조립
// - 아바타 빌더용 3D 회전 미리보기(createAvatarPreview)
// - WebGL 미지원 환경에서는 window.SUDACloud3D.available = false → 2D 폴백
// ---------------------------------------------------------------------------
import * as THREE from '/vendor/three.module.min.js';

const VERSION = '3.8.1';
const WORLD_W = 1600;
const WORLD_H = 1000;
const AVATAR_HEIGHT = 112; // 대략적인 아바타 키(월드 단위) — 오버레이/클릭 영역 계산용

// ---------------------------------------------------------------------------
// Geometry cache (shared unit geometries, scaled per mesh)
// ---------------------------------------------------------------------------
const GEO = {};
const G = {
  sphere: () => GEO.sphere || (GEO.sphere = new THREE.SphereGeometry(1, 16, 12)),
  sphereHi: () => GEO.sphereHi || (GEO.sphereHi = new THREE.SphereGeometry(1, 28, 20)),
  sphereLow: () => GEO.sphereLow || (GEO.sphereLow = new THREE.SphereGeometry(1, 10, 8)),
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

function buildAvatar(cfgIn) {
  const cfg = normalizeAvatarCfg(cfgIn);
  const th = themeOf(cfg.theme);
  const faceColor = cfg.theme === 'midnight' ? '#f3f5ff' : '#2a2f4a';
  const group = new THREE.Group();      // yaw + position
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
    fog: C('#c4e2ff'), fogNear: 1400, fogFar: 3700,
    hemiSky: C('#eef6ff'), hemiGround: C('#ffc3a8'), hemiI: 0.55,
    key: C('#ffefd2'), keyI: 1.55, keyPos: [420, 640, 380],
    fill: C('#a9c8ff'), fillI: 0.38, fillPos: [-520, 320, 280],
    rim: C('#ffc6e6'), rimI: 0.46, rimPos: [-60, 280, -700],
    pointI: 0.18, exposure: 0.88, starOpacity: 0.0, sunOpacity: 1.0, moonOpacity: 0.0
  },
  night: {
    skyTop: C('#070d26'), skyMid: C('#131c46'), skyBot: C('#2c2358'),
    fog: C('#12183e'), fogNear: 1050, fogFar: 3000,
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
    key.shadow.camera.left = -700;
    key.shadow.camera.right = 700;
    key.shadow.camera.top = 580;
    key.shadow.camera.bottom = -580;
    key.shadow.camera.near = 60;
    key.shadow.camera.far = 2000;
    key.shadow.bias = -0.0012;
    key.shadow.normalBias = 1.1;
  }
  scene.add(key);
  if (key.target) { key.target.position.set(0, 0, 0); scene.add(key.target); }
  const fill = new THREE.DirectionalLight(0xcfe0ff, 0.8);
  fill.position.set(-520, 320, 280);
  scene.add(fill);
  const rim = new THREE.DirectionalLight(0xffd6ee, 0.65);
  rim.position.set(-60, 280, -700);
  scene.add(rim);
  return {
    hemi, key, fill, rim,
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
}

// ---------------------------------------------------------------------------
// Cloud Village layout — 1600×1000 world coordinates (wx, wy)
// ---------------------------------------------------------------------------
const ISLANDS = [
  { id: 'plaza', name: '구름 광장', wx: 800, wy: 500, r: 150, top: '#e6d8ff', rim: '#ffffff', puffs: 16, depth: 1.15, labelY: 168 },
  { id: 'cafe', name: '카페 섬', wx: 470, wy: 300, r: 88, top: '#ffd9b8', rim: '#ffffff', puffs: 11, depth: 1, labelY: 130 },
  { id: 'windmill', name: '전망대 풍차 섬', wx: 1120, wy: 285, r: 90, top: '#cfe4ff', rim: '#ffffff', puffs: 11, depth: 1, labelY: 156 },
  { id: 'post', name: '우체국 섬', wx: 480, wy: 705, r: 86, top: '#ffc9dc', rim: '#ffffff', puffs: 11, depth: 1, labelY: 130 },
  { id: 'star', name: '별빛 집 섬', wx: 1115, wy: 710, r: 88, top: '#c4eedc', rim: '#ffffff', puffs: 11, depth: 1, labelY: 124 }
];
const MINI_ISLETS = [
  { wx: 625, wy: 455, r: 17, y: -4 },
  { wx: 985, wy: 415, r: 15, y: 2 },
  { wx: 620, wy: 590, r: 16, y: -10 },
  { wx: 990, wy: 615, r: 16, y: -6 },
  { wx: 800, wy: 205, r: 19, y: 16 },
  { wx: 800, wy: 825, r: 18, y: -12 }
];
const BRIDGES = [
  ['plaza', 'cafe'], ['plaza', 'windmill'], ['plaza', 'post'], ['plaza', 'star']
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
  // ---- Instanced wood boxes (fence posts/rails) ----
  const WOOD_BOXES = [];
  const addWoodBox = (w, h, d, x, y, z, ry = 0) => WOOD_BOXES.push({ w, h, d, x, y, z, ry });

  // shared materials
  const mCloud = mat('#ffffff', { roughness: 1, emissive: '#dcecff', emissiveDay: 0.16, emissiveNight: 0.03 });
  const mCloudShade = mat('#cfe1fb', { roughness: 1, emissive: '#bcd6ff', emissiveDay: 0.12, emissiveNight: 0.04 });
  const mCloudDeep = mat('#b2cbf4', { roughness: 1, emissive: '#9fc0f7', emissiveDay: 0.1, emissiveNight: 0.05 });
  const mWood = mat('#c08f60', { roughness: 0.85 });
  const mWoodDark = mat('#9c6f45', { roughness: 0.85 });
  const mTrunk = mat('#c39b74', { roughness: 0.9 });
  const mLeaf = mat('#ffffff', { roughness: 0.95 });
  const mLeafPink = mat('#ffd9e6', { roughness: 0.95 });
  const mLeafMint = mat('#d6f5e6', { roughness: 0.95 });
  const mLeafLilac = mat('#e6ddff', { roughness: 0.95 });
  const mLeafBlue = mat('#dcebff', { roughness: 0.95 });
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
  const stats = { houses: 0, trees: 0, lanterns: 0, windows: 0, fences: 0, islands: ISLANDS.length, miniIslets: MINI_ISLETS.length, bridges: BRIDGES.length };

  // Lantern / window / fountain glow comes from emissive materials + additive glow sprites
  // (kept light-count small so the scene stays fast on mobile GPUs and software WebGL).
  const pointLights = [];

  // ---- helpers --------------------------------------------------------------
  function makeIsland(def) {
    const cx = toX(def.wx);
    const cz = toZ(def.wy);
    const r = def.r;
    const g = new THREE.Group();
    g.position.set(cx, 0, cz);
    root.add(g);
    const topGeo = new THREE.CylinderGeometry(r, r * 0.93, 13, 44);
    const top = new THREE.Mesh(topGeo, mat(def.top, { roughness: 0.95 }));
    top.position.y = -6.5;
    top.receiveShadow = true;
    g.add(top);
    pickables.push(top);
    top.userData.islandId = def.id;
    // rim ring (white cloud lip)
    const rim = torus(g, mat(def.rim, { roughness: 0.95 }), r - 0.5, 4.2, 0, 0.2, 0, { rx: Math.PI / 2, radial: 8, tubular: 48 });
    rim.receiveShadow = true;
    // pastel center ring pattern on plaza
    if (def.id === 'plaza') {
      const ring1 = new THREE.Mesh(new THREE.RingGeometry(52, 66, 48), mat('#e9dcff', { roughness: 0.95 }));
      ring1.rotation.x = -Math.PI / 2;
      ring1.position.y = 0.08;
      ring1.receiveShadow = true;
      g.add(ring1);
      const ring2 = new THREE.Mesh(new THREE.RingGeometry(104, 114, 48), mat('#e3e9ff', { roughness: 0.95 }));
      ring2.rotation.x = -Math.PI / 2;
      ring2.position.y = 0.08;
      ring2.receiveShadow = true;
      g.add(ring2);
    }
    // fluffy cloud underside (multiple layers for depth) — instanced puffs
    const n = def.puffs || 12;
    const depth = def.depth || 1;
    for (let layer = 0; layer < 2; layer += 1) {
      const count = layer === 0 ? n : Math.round(n * 0.7);
      for (let i = 0; i < count; i += 1) {
        const a = (i / count) * Math.PI * 2 + layer * 0.35;
        const rr = r * (layer === 0 ? 0.78 : 0.5) * (0.9 + ((i * 37) % 10) * 0.022);
        const pr = r * (layer === 0 ? 0.36 : 0.42) * (0.85 + ((i * 17) % 7) * 0.04);
        addPuff(layer === 0 ? 'cloud' : (i % 3 === 0 ? 'shade' : 'deep'), pr, cx + Math.cos(a) * rr, -18 - layer * 22 * depth - (i % 2) * 5, cz + Math.sin(a) * rr, 1, 0.62, 1);
      }
    }
    for (let i = 0; i < 5; i += 1) {
      const a = (i / 5) * Math.PI * 2 + 0.5;
      addPuff('deep', r * 0.3, cx + Math.cos(a) * r * 0.3, -54 - (i % 2) * 12, cz + Math.sin(a) * r * 0.3, 1, 0.62, 1);
    }
    // soft bottom puffs
    addPuff('shade', r * 0.42, cx, -64 * depth, cz, 1, 0.55, 1);
    return g;
  }

  function makeCloudTree(x, z, s = 1, tone = 'white') {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    root.add(g);
    cyl(g, mTrunk, 5.5 * s, 7 * s, 34 * s, 0, 17 * s, 0, { cast: true });
    const leaf = tone === 'pink' ? mLeafPink : tone === 'mint' ? mLeafMint : tone === 'lilac' ? mLeafLilac : tone === 'blue' ? mLeafBlue : mLeaf;
    sph(g, leaf, 22 * s, 0, 58 * s, 0, 1, 1, 1, { cast: true });
    sph(g, leaf, 16 * s, -19 * s, 48 * s, 3 * s, 1, 1, 1, { cast: true });
    sph(g, leaf, 16 * s, 19 * s, 48 * s, 3 * s, 1, 1, 1, { cast: true });
    sph(g, leaf, 14 * s, 0, 76 * s, -2 * s, 1, 1, 1, { cast: true });
    stats.trees += 1;
    return g;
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
    // pastel 4-sided pyramid roof with overhang
    cone(g, roof, Math.max(w, d) * 0.86, h * 0.74, 0, h + h * 0.37, 0, { four: true, ry: Math.PI / 4, cast: true });
    // roof trim
    box(g, mat(opts.trim || '#ffffff', { roughness: 0.9 }), w + 8, 4, d + 8, 0, h + 1, 0, {});
    // chimney
    box(g, mat('#d9b9a6', { roughness: 0.9 }), 10, 24, 10, -w * 0.28, h + h * 0.5, -d * 0.22, { cast: true });
    box(g, mat('#fff2e0', { roughness: 0.9 }), 12, 4, 12, -w * 0.28, h + h * 0.5 + 13, -d * 0.22, {});
    // door (front = +Z)
    box(g, doorM, w * 0.25, h * 0.52, 3, 0, h * 0.26, d / 2 + 1.6, { cast: false });
    sph(g, mGold, 1.8, w * 0.07, h * 0.27, d / 2 + 3.6, 1, 1, 0.7);
    // step
    box(g, mStoneShade, w * 0.36, 4, 10, 0, 2, d / 2 + 5, {});
    // windows (front ±, sides) — warm emissive at night
    const winW = opts.winSize || 14;
    const winH = winW;
    const winY = h * 0.62;
    const addWindow = (wx, wy, wz, ry) => {
      const wg = new THREE.Group();
      wg.position.set(wx, wy, wz);
      wg.rotation.y = ry;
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
    const s = opts.scale || 1;
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    root.add(g);
    const poleM = opts.pole || mPole;
    cyl(g, poleM, 2.4 * s, 3.2 * s, 62 * s, 0, 31 * s, 0, { cast: true });
    cyl(g, poleM, 5.5 * s, 6.5 * s, 5 * s, 0, 2.5 * s, 0, {});
    box(g, poleM, 16 * s, 2.6 * s, 2.6 * s, 6 * s, 60 * s, 0, {});
    sph(g, mLamp, 7.2 * s, 13 * s, 55 * s, 0, 1, 1, 1, { cast: true });
    cone(g, poleM, 5.4 * s, 6 * s, 13 * s, 63.5 * s, 0, { low: true });
    const glow = new THREE.Sprite(glowMat('#ffbe55', 0.6).clone());
    glow.position.set(13 * s, 55 * s, 0);
    glow.scale.set(54 * s, 54 * s, 1);
    g.add(glow);
    anim.lanternGlows.push({ sprite: glow, base: 54 * s, phase: Math.random() * 6.28 });
    stats.lanterns += 1;
    return g;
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
    glow.scale.set(50, 50, 1);
    g.add(glow);
    anim.lanternGlows.push({ sprite: glow, base: 50, phase: Math.random() * 6.28 });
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

  function makeFence(cx, cz, r, a0, a1, count) {
    const posts = [];
    for (let i = 0; i < count; i += 1) {
      const a = a0 + ((a1 - a0) * i) / (count - 1);
      const px = cx + Math.cos(a) * r;
      const pz = cz + Math.sin(a) * r;
      addWoodBox(4.5, 20, 4.5, px, 10, pz, 0);
      addPuff('cloud', 4.2, px, 21, pz, 1, 0.8, 1);
      posts.push([px, pz]);
    }
    for (let i = 0; i < posts.length - 1; i += 1) {
      const [x1, z1] = posts[i];
      const [x2, z2] = posts[i + 1];
      const len = Math.hypot(x2 - x1, z2 - z1);
      const ang = Math.atan2(x2 - x1, z2 - z1);
      addWoodBox(2.6, 3.6, len, (x1 + x2) / 2, 14, (z1 + z2) / 2, ang);
      addWoodBox(2.6, 3.6, len, (x1 + x2) / 2, 6, (z1 + z2) / 2, ang);
    }
    stats.fences += 1;
    return null;
  }

  function makeSignboard(text, bg, fg, border) {
    const g = new THREE.Group();
    box(g, mat(bg, { roughness: 0.85 }), 84, 17, 3, 0, 0, 0, { cast: true });
    const sign = new THREE.Mesh(G.plane(), new THREE.MeshBasicMaterial({ map: labelTexture(text, { bg, fg, border, w: 420, h: 85, font: `700 44px ${KOREAN_FONT}` }), transparent: true }));
    sign.scale.set(80, 16.2, 1);
    sign.position.set(0, 0, 1.8);
    g.add(sign);
    return g;
  }

  // ---- Islands ---------------------------------------------------------------
  const islandGroups = {};
  for (const def of ISLANDS) {
    islandGroups[def.id] = makeIsland(def);
    const spr = makeLabelSprite(def.name, { scaleH: def.id === 'plaza' ? 26 : 22, font: `700 34px ${KOREAN_FONT}` });
    spr.position.set(toX(def.wx), def.labelY, toZ(def.wy));
    root.add(spr);
  }
  // mini floating islets (decorative + depth)
  for (const m of MINI_ISLETS) {
    const g = new THREE.Group();
    g.position.set(toX(m.wx), m.y, toZ(m.wy));
    root.add(g);
    cyl(g, mCloud, m.r * 0.95, m.r * 0.8, 9, 0, -4.5, 0, { low: true });
    torus(g, mCloud, m.r * 0.92, 2.4, 0, 0, 0, { rx: Math.PI / 2, radial: 6, tubular: 20 });
    addPuff('cloud', m.r * 0.55, toX(m.wx), m.y - 12, toZ(m.wy), 1, 0.7, 1);
    addPuff('shade', m.r * 0.4, toX(m.wx), m.y - 18, toZ(m.wy), 1, 0.6, 1);
    if (m.r >= 17) {
      makeCloudTree(toX(m.wx) + 3, toZ(m.wy) - 2, 0.42, m.wx % 2 ? 'pink' : 'mint');
    }
  }
  // bridges — puffy cloud paths
  for (const [aId, bId] of BRIDGES) {
    const a = islandById(aId);
    const b = islandById(bId);
    const ax = toX(a.wx), az = toZ(a.wy), bx = toX(b.wx), bz = toZ(b.wy);
    const dist = Math.hypot(bx - ax, bz - az);
    const ux = (bx - ax) / dist, uz = (bz - az) / dist;
    const start = a.r + 4;
    const end = dist - b.r - 4;
    const count = Math.max(4, Math.round((end - start) / 26));
    const ang = Math.atan2(ux, uz);
    for (let i = 0; i < count; i += 1) {
      const t = (i + 0.5) / count;
      const d = start + (end - start) * t;
      const px = ax + ux * d, pz = az + uz * d;
      addPuff(i % 2 ? 'cloud' : 'shade', 26, px, -7 + (i % 3 === 0 ? 1.5 : 0), pz, 1.15, 0.4, 0.85, ang);
      if (i % 2 === 0) {
        addPuff('cloud', 15, px - uz * 18, -5, pz + ux * 18, 1.1, 0.45, 0.9, ang);
        addPuff('cloud', 15, px + uz * 18, -5, pz - ux * 18, 1.1, 0.45, 0.9, ang);
      }
    }
  }
  // invisible ground plane for clicks anywhere within the world bounds
  const pickPlane = new THREE.Mesh(new THREE.PlaneGeometry(WORLD_W - 40, WORLD_H - 40), new THREE.MeshBasicMaterial({ visible: false }));
  pickPlane.rotation.x = -Math.PI / 2;
  pickPlane.position.set(0, -0.5, 0);
  root.add(pickPlane);
  pickables.push(pickPlane);

  // ---- Central plaza: fountain, wishing tree, benches, signpost, lanterns ----
  const plaza = islandGroups.plaza;
  // fountain (at plaza center 0,0)
  const fountain = new THREE.Group();
  plaza.add(fountain);
  cyl(fountain, mStone, 46, 50, 14, 0, 7, 0, { cast: true, receive: true });
  torus(fountain, mCloud, 47, 4.5, 0, 14, 0, { rx: Math.PI / 2, radial: 8, tubular: 40 });
  cyl(fountain, mWater, 40, 40, 3, 0, 13.6, 0, { roughness: 0.2 });
  torus(fountain, mStoneShade, 40, 2, 0, 15, 0, { rx: Math.PI / 2, radial: 6, tubular: 40 });
  cyl(fountain, mStone, 9, 12, 28, 0, 27, 0, { cast: true });
  cyl(fountain, mStone, 22, 16, 5, 0, 42, 0, { cast: true });
  cyl(fountain, mWater, 18, 18, 2, 0, 44.6, 0, { roughness: 0.2 });
  cyl(fountain, mStone, 5, 7, 16, 0, 54, 0, { cast: true });
  sph(fountain, mGold, 8.5, 0, 68, 0, 1, 1, 1, { cast: true });
  const fountainStar = octa(fountain, mStarLamp, 6, 0, 83, 0, {});
  anim.skyStars.push({ mesh: fountainStar, baseY: 83, phase: 0.4, spin: 1.3 });
  const fGlow = new THREE.Sprite(glowMat('#ffc866', 0.55).clone());
  fGlow.position.set(0, 68, 0);
  fGlow.scale.set(78, 78, 1);
  fountain.add(fGlow);
  anim.lanternGlows.push({ sprite: fGlow, base: 78, phase: 0.2 });
  // water droplets (arc jets)
  const dropMat = mat('#c6ebff', { roughness: 0.2, emissive: '#9fd8ff', emissiveDay: 0.35, emissiveNight: 1.3 });
  for (let i = 0; i < 16; i += 1) {
    const d = sph(fountain, dropMat, 2.1, 0, 72, 0, 1, 1, 1, { low: true });
    anim.droplets.push({ mesh: d, angle: (i / 16) * Math.PI * 2, phase: (i / 16) * 1.0 });
  }

  // wishing tree (소원 나무) east side of fountain
  const tree = new THREE.Group();
  tree.position.set(72, 0, -52);
  plaza.add(tree);
  cyl(tree, mTrunk, 7, 10, 58, 0, 29, 0, { cast: true });
  cyl(tree, mTrunk, 4.2, 5, 26, -12, 62, 0, { rz: 0.7 });
  cyl(tree, mTrunk, 4.2, 5, 26, 12, 62, 0, { rz: -0.7 });
  sph(tree, mLeafPink, 25, 0, 86, 0, 1, 1, 1, { cast: true });
  sph(tree, mLeafLilac, 19, -24, 76, 4, 1, 1, 1, { cast: true });
  sph(tree, mLeafPink, 19, 24, 76, 4, 1, 1, 1, { cast: true });
  sph(tree, mLeaf, 17, 0, 104, -2, 1, 1, 1, { cast: true });
  sph(tree, mLeafLilac, 15, 6, 82, 16, 1, 1, 1, { cast: true });
  sph(tree, mLeaf, 12, -10, 98, 12, 1, 1, 1, { cast: true });
  for (let i = 0; i < 10; i += 1) {
    const a = (i / 10) * Math.PI * 2 + 0.3;
    const rr = 20 + (i % 3) * 7;
    const st = octa(tree, mStarLamp, 3.4, Math.cos(a) * rr, 64 + (i % 4) * 10, Math.sin(a) * rr * 0.7 + 6, {});
    anim.skyStars.push({ mesh: st, baseY: 64 + (i % 4) * 10, phase: i * 0.8, spin: 1.1 });
  }
  const treeGlow = new THREE.Sprite(glowMat('#ffbcdc', 0.45).clone());
  treeGlow.position.set(0, 86, 0);
  treeGlow.scale.set(96, 96, 1);
  tree.add(treeGlow);
  anim.lanternGlows.push({ sprite: treeGlow, base: 96, phase: 1.4 });

  // benches around fountain (facing center)
  const benchR = 98;
  const benchCushions = ['#ffd3e0', '#d7e6ff', '#d6f5e6', '#ffe9b8'];
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    makeBench(Math.cos(a) * benchR, Math.sin(a) * benchR, Math.atan2(-Math.cos(a), -Math.sin(a)), benchCushions[i]);
  }
  // signpost with 4 arrow boards near the south bridge entrance
  const signpost = new THREE.Group();
  signpost.position.set(-104, 0, 116);
  plaza.add(signpost);
  cyl(signpost, mWoodDark, 4, 5, 100, 0, 50, 0, { cast: true });
  sph(signpost, mCloud, 6.5, 0, 103, 0);
  const signDefs = [
    ['카페 섬', '#ffe3ef', '#b3456b', '#ff9dbf', 82, -0.32, 0.30],
    ['전망대 풍차 섬', '#dcebff', '#2f5aa8', '#8fb6ff', 62, 0.28, 0.26],
    ['우체국 섬', '#fff0d2', '#9a6a1c', '#ffc96b', 42, -0.24, 0.26],
    ['별빛 집 섬', '#e0f7ec', '#1f7a5a', '#7fd6b4', 22, 0.22, 0.26]
  ];
  for (const [text, bg, fg, border, y, ry, tilt] of signDefs) {
    const b = makeSignboard(text, bg, fg, border);
    b.position.set(text.length > 5 ? 8 : 4, y, 4);
    b.rotation.y = ry;
    b.rotation.z = text.length > 5 ? -0.04 : 0.03;
    signpost.add(b);
  }
  // plaza lanterns + flowers
  makeLanternPost(118, 92);
  makeLanternPost(-120, -88);
  makeLanternPost(-112, 96);
  makeLanternPost(116, -98);
  for (const [fx, fz, col] of [[-98, -44, '#ff9fb5'], [92, 56, '#c3a6ff'], [-60, 112, '#ffd166'], [104, 8, '#7fe0b0']]) {
    const pot = new THREE.Group();
    pot.position.set(fx, 0, fz);
    plaza.add(pot);
    cyl(pot, mat('#f3e8dc', { roughness: 0.9 }), 9, 7, 12, 0, 6, 0, { cast: true });
    sph(pot, mat('#8fd6a8', { roughness: 0.9 }), 9, 0, 14, 0, 1, 0.7, 1);
    const fm = mat(col, { roughness: 0.7, emissive: col, emissiveDay: 0.08, emissiveNight: 0.5 });
    for (let i = 0; i < 5; i += 1) {
      const a = (i / 5) * Math.PI * 2;
      sph(pot, fm, 3.6, Math.cos(a) * 5, 19, Math.sin(a) * 5, 1, 1, 0.8);
    }
    sph(pot, mGold, 2.8, 0, 20.5, 0, 1, 1, 0.8);
  }
  makeFence(0, 0, 140, Math.PI * 0.68, Math.PI * 1.32, 9);
  makeFence(0, 0, 140, -Math.PI * 0.32, Math.PI * 0.32, 9);

  // ---- Cafe island (카페 섬) — NW --------------------------------------------
  const cafe = islandGroups.cafe;
  makeHouse(-334, -214, 0.32, { wall: '#fff4e6', roof: '#ff9c78', door: '#b0744a', shutter: '#ffd08a', w: 74, h: 50, d: 56, scale: 1.05, winSize: 15 });
  // cafe awning stripes
  const awning = new THREE.Group();
  awning.position.set(toX(470) - 4, 41, toZ(300) + 17);
  awning.rotation.y = 0.32;
  root.add(awning);
  for (let i = 0; i < 6; i += 1) {
    box(awning, mat(i % 2 ? '#ffffff' : '#ff9fb5', { roughness: 0.85 }), 10, 2.4, 20, -26 + i * 10.5, 0, 6, { rx: 0.28 });
  }
  // outdoor cafe tables + cups
  for (const [tx, tz, col] of [[-262, -142, '#ffd3a8'], [-300, -118, '#d6f5e6']]) {
    const tb = new THREE.Group();
    tb.position.set(tx, 0, tz);
    root.add(tb);
    cyl(tb, mStoneShade, 11, 11, 3, 0, 20, 0, { cast: true });
    cyl(tb, mPole, 2.2, 3, 19, 0, 9.5, 0, {});
    cyl(tb, mat(col, { roughness: 0.8 }), 5.4, 4.4, 6, 2.5, 24.5, 1.5, { low: true });
    torus(tb, mat(col, { roughness: 0.8 }), 3.2, 1.1, 6.4, 24.5, 0, { rz: Math.PI / 2, radial: 6, tubular: 12 });
    for (const [sx, sz] of [[-16, 2], [15, -3]]) {
      cyl(tb, mWood, 5, 5, 3, sx, 15, sz, { cast: true });
      cyl(tb, mWoodDark, 2.4, 3, 14, sx, 7.5, sz, {});
    }
  }
  makeCloudTree(toX(470) + 56, toZ(300) - 46, 1.0, 'pink');
  makeCloudTree(toX(470) - 30, toZ(300) + 58, 0.82, 'white');
  makeLanternPost(toX(470) + 62, toZ(300) + 40);
  makeStarLantern(toX(470) - 64, toZ(300) - 6, '#ffa8c0');
  makeFence(toX(470), toZ(300), 78, Math.PI * 0.55, Math.PI * 1.15, 7);

  // ---- Observatory windmill island (전망대 풍차 섬) — NE ------------------------
  const wmBase = islandGroups.windmill;
  const wm = new THREE.Group();
  wm.position.set(toX(1120), 0, toZ(285));
  wm.rotation.y = Math.atan2(toX(800) - toX(1120), toZ(500) - toZ(285));
  root.add(wm);
  cyl(wm, mat('#f5eeff', { roughness: 0.9 }), 17, 25, 92, 0, 46, 0, { cast: true, receive: true });
  torus(wm, mat('#ffd3e0', { roughness: 0.85 }), 24, 3, 0, 6, 0, { rx: Math.PI / 2, radial: 6, tubular: 28 });
  torus(wm, mat('#ffd3e0', { roughness: 0.85 }), 18.5, 2.6, 0, 52, 0, { rx: Math.PI / 2, radial: 6, tubular: 28 });
  cone(wm, mat('#ff9fb5', { roughness: 0.8 }), 21, 30, 0, 92 + 15, 0, { cast: true });
  sph(wm, mGold, 4.2, 0, 124, 0, 1, 1, 1);
  box(wm, mat('#b0744a', { roughness: 0.8 }), 15, 25, 3, 0, 12.5, 23.6, {});
  // small balcony
  torus(wm, mWood, 21, 2.2, 0, 58, 0, { rx: Math.PI / 2, radial: 6, tubular: 26 });
  // rotor
  const rotor = new THREE.Group();
  rotor.position.set(0, 86, 24);
  wm.add(rotor);
  cyl(rotor, mat('#ffffff', { roughness: 0.7 }), 5, 5, 10, 0, 0, 0, { rx: Math.PI / 2, cast: true });
  sph(rotor, mGold, 3.6, 0, 0, 6, 1, 1, 1);
  const bladeM = mat('#fff8ee', { roughness: 0.8 });
  const bladeEdge = mat('#ffc2d4', { roughness: 0.8 });
  for (let i = 0; i < 4; i += 1) {
    const arm = new THREE.Group();
    arm.rotation.z = (i / 4) * Math.PI * 2;
    rotor.add(arm);
    box(arm, mWood, 4, 62, 3.4, 0, 31, 0, { cast: true });
    box(arm, bladeM, 16, 46, 2, 0, 44, 0.8, { cast: true });
    box(arm, bladeEdge, 16, 7, 2.4, 0, 68, 0.8, {});
  }
  anim.windmill = rotor;
  // lookout telescope
  const scope = new THREE.Group();
  scope.position.set(toX(1120) - 54, 0, toZ(285) + 40);
  scope.rotation.y = -0.6;
  root.add(scope);
  const legM = mat('#9aa3c7', { roughness: 0.6 });
  cyl(scope, legM, 1.8, 1.8, 46, -8, 22, 0, { rz: 0.28 });
  cyl(scope, legM, 1.8, 1.8, 46, 8, 22, 0, { rz: -0.28 });
  cyl(scope, legM, 1.8, 1.8, 46, 0, 22, 8, { rx: -0.28 });
  const tube = cyl(scope, mGold, 5.2, 6.6, 44, 0, 52, 0, { rx: Math.PI / 2 - 0.5, cast: true });
  cyl(scope, mDark, 4.2, 4.2, 4, 0, 63, 18, { rx: Math.PI / 2 - 0.5 });
  makeCloudTree(toX(1120) + 52, toZ(285) + 44, 0.9, 'blue');
  makeLanternPost(toX(1120) + 48, toZ(285) - 44);
  makeFence(toX(1120), toZ(285), 80, -Math.PI * 0.42, Math.PI * 0.18, 7);

  // ---- Post office island (우체국 섬) — SW ------------------------------------
  const post = islandGroups.post;
  makeHouse(toX(480) - 8, toZ(705) - 14, -0.3, { wall: '#fff3f6', roof: '#a487ff', door: '#7c5ccc', shutter: '#ffc4d6', w: 66, h: 46, d: 52, scale: 1.0, winSize: 14, trim: '#ffffff' });
  // 우체국 sign
  const postSign = new THREE.Mesh(G.plane(), new THREE.MeshBasicMaterial({ map: labelTexture('우체국', { bg: '#ece4ff', fg: '#5b3fb0', border: '#b9a6ff', w: 260, h: 82, font: `700 40px ${KOREAN_FONT}` }), transparent: true }));
  postSign.scale.set(34, 11, 1);
  postSign.position.set(toX(480) + 8, 37, toZ(705) + 15);
  postSign.rotation.y = -0.3;
  root.add(postSign);
  // red mailbox
  const mailbox = new THREE.Group();
  mailbox.position.set(toX(480) + 52, 0, toZ(705) + 34);
  mailbox.rotation.y = -0.55;
  root.add(mailbox);
  const red = mat('#ff6b7a', { roughness: 0.55, emissive: '#ff6b7a', emissiveDay: 0.06, emissiveNight: 0.35 });
  cyl(mailbox, mWoodDark, 3, 4, 26, 0, 13, 0, { cast: true });
  box(mailbox, red, 18, 15, 24, 0, 33, 0, { cast: true });
  cyl(mailbox, red, 9, 9, 24, 0, 40.5, 0, { rx: Math.PI / 2, cast: true });
  box(mailbox, mDark, 12, 2, 1.5, 0, 36, 12.3, {});
  box(mailbox, mat('#ffe066', { roughness: 0.5 }), 2, 10, 2, 10.5, 42, -2, {});
  box(mailbox, mat('#ffe066', { roughness: 0.5 }), 6, 4, 1.6, 12.6, 46.5, -2, {});
  makeCloudTree(toX(480) - 52, toZ(705) - 44, 0.92, 'lilac');
  makeCloudTree(toX(480) + 36, toZ(705) - 52, 0.74, 'mint');
  makeLanternPost(toX(480) - 52, toZ(705) + 44);
  makeStarLantern(toX(480) + 58, toZ(705) - 16, '#ffb5a8');
  makeFence(toX(480), toZ(705), 77, Math.PI * 0.12, Math.PI * 0.72, 7);

  // ---- Starlight house island (별빛 집 섬) — SE --------------------------------
  const star = islandGroups.star;
  makeHouse(toX(1115) + 10, toZ(710) - 14, Math.PI - 0.35, { wall: '#f2fbf6', roof: '#5fc99a', door: '#3f8f6f', shutter: '#ffe08a', w: 60, h: 44, d: 50, scale: 0.86, winSize: 13 });
  // little pond
  const pond = new THREE.Group();
  pond.position.set(toX(1115) - 40, 0, toZ(710) + 34);
  root.add(pond);
  torus(pond, mStone, 22, 3.2, 0, 2, 0, { rx: Math.PI / 2, radial: 8, tubular: 28 });
  cyl(pond, mWater, 20, 20, 2, 0, 1.4, 0, { roughness: 0.2 });
  sph(pond, mLeafMint, 7, -6, 2.2, 4, 1, 0.25, 1);
  sph(pond, mLeafPink, 4.4, 6, 2.2, -4, 1, 0.3, 1);
  // telescope on a little hillock
  const sc2 = new THREE.Group();
  sc2.position.set(toX(1115) + 50, 0, toZ(710) + 40);
  sc2.rotation.y = 0.7;
  root.add(sc2);
  cyl(sc2, legM, 1.6, 1.6, 40, -7, 19, 0, { rz: 0.28 });
  cyl(sc2, legM, 1.6, 1.6, 40, 7, 19, 0, { rz: -0.28 });
  cyl(sc2, legM, 1.6, 1.6, 40, 0, 19, 7, { rx: -0.28 });
  cyl(sc2, mat('#c3a6ff', { roughness: 0.5 }), 4.4, 5.6, 38, 0, 46, 0, { rx: Math.PI / 2 - 0.35, cast: true });
  makeCloudTree(toX(1115) + 54, toZ(710) - 42, 0.88, 'mint');
  makeCloudTree(toX(1115) - 56, toZ(710) - 34, 0.78, 'lilac');
  makeStarLantern(toX(1115) - 6, toZ(710) + 56, '#9b8fe0');
  makeStarLantern(toX(1115) + 2, toZ(710) - 56, '#9b8fe0');
  makeStarLantern(toX(1115) - 58, toZ(710) + 14, '#9b8fe0');
  makeBench(toX(1115) + 26, toZ(710) + 44, Math.PI - 0.5, '#d9ecff');
  makeFence(toX(1115), toZ(710), 79, -Math.PI * 0.72, -Math.PI * 0.18, 6);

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
    return { group: g, baseX: x, baseY: y, baseZ: z, phase: Math.random() * 6.28, drift: 16 + Math.random() * 14, speed: 0.22 + Math.random() * 0.16 };
  }
  anim.balloons.push(makeBalloon(-360, 165, -120, ['#ffb3c7', '#ffe0e8', '#fff4d6'], 1.0));
  anim.balloons.push(makeBalloon(350, 190, 60, ['#a9d4ff', '#dcebff', '#fff1c9'], 0.86));
  anim.balloons.push(makeBalloon(60, 250, -420, ['#c9b6ff', '#efe6ff', '#ffe9a8'], 0.8));

  // ---- Birds (slow circling flock) ---------------------------------------------
  const birdMat = mat('#5b6592', { roughness: 0.8 });
  const birdMat2 = mat('#ffffff', { roughness: 0.8, emissive: '#ffffff', emissiveDay: 0.1, emissiveNight: 0.3 });
  for (let i = 0; i < 7; i += 1) {
    const g = new THREE.Group();
    const wingL = box(g, i % 2 ? birdMat : birdMat2, 18, 1.4, 5.5, -9, 0, 0, {});
    const wingR = box(g, i % 2 ? birdMat : birdMat2, 18, 1.4, 5.5, 9, 0, 0, {});
    const body = sph(g, birdMat, 3.2, 0, 0, 0, 1.3, 0.8, 0.9, { low: true });
    root.add(g);
    anim.birds.push({
      group: g, wingL, wingR, body,
      radius: 150 + i * 42, height: 150 + (i % 4) * 32, speed: 0.16 + (i % 3) * 0.05,
      phase: i * 1.25, flap: 5 + (i % 3)
    });
  }

  // ---- Night sky: stars, sun, moon ---------------------------------------------
  const starCount = 900;
  const sPos = new Float32Array(starCount * 3);
  const sCol = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i += 1) {
    const a = Math.random() * Math.PI * 2;
    const el = Math.asin(Math.random() * 0.94 + 0.04); // above horizon
    const R = 2100;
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
  const starMat = new THREE.PointsMaterial({ size: 2.6, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 0, depthWrite: false, fog: false });
  const starPoints = new THREE.Points(starGeo, starMat);
  scene.add(starPoints);
  anim.starPoints = starPoints;
  anim.starMat = starMat;

  // sun + moon sprites (additive glow)
  const sunSprite = new THREE.Sprite(glowMat('#fff0b8', 0.95).clone());
  sunSprite.position.set(-900, 1050, -1900);
  sunSprite.scale.set(420, 420, 1);
  scene.add(sunSprite);
  anim.sunSprite = sunSprite;
  const moonSprite = new THREE.Sprite(glowMat('#dfe8ff', 0.9).clone());
  moonSprite.position.set(950, 900, -1850);
  moonSprite.scale.set(300, 300, 1);
  scene.add(moonSprite);
  anim.moonSprite = moonSprite;
  // small moon disc (occludes the glow centre a bit)
  const moonDiscMat = new THREE.MeshBasicMaterial({ color: 0xf4f7ff, transparent: true, opacity: 0, fog: false });
  const moonDisc = new THREE.Mesh(G.circle(), moonDiscMat);
  moonDisc.position.set(925, 878, -1840);
  moonDisc.scale.setScalar(52);
  scene.add(moonDisc);
  anim.moonDiscMat = moonDiscMat;

  // ---- Background cloud banks (multi-layer depth) — instanced puffs -------------
  for (let i = 0; i < 26; i += 1) {
    const a = (i / 26) * Math.PI * 2 + (i % 3) * 0.22;
    const R = 1040 + (i % 5) * 150 + Math.random() * 120;
    const x = Math.cos(a) * R;
    const z = Math.sin(a) * R;
    const y = -150 + (i % 6) * 58 + Math.random() * 30;
    const s = 52 + (i % 4) * 28 + Math.random() * 30;
    const kind = i % 3 === 0 ? 'cloud' : i % 3 === 1 ? 'shade' : 'deep';
    addPuff(kind, s, x, y, z, 1.5, 0.62, 1.1);
    addPuff(kind, s * 0.72, x - s * 0.95, y - s * 0.1, z + s * 0.15, 1.2, 0.6, 1);
    addPuff(kind, s * 0.78, x + s * 0.9, y - s * 0.05, z - s * 0.1, 1.25, 0.62, 1);
    addPuff('cloud', s * 0.55, x + s * 0.2, y + s * 0.3, z + s * 0.2, 1.1, 0.66, 1);
  }

  // ---- Cloud sea below (fills the world, gives depth + landing feel) ------------
  const seaDisc = new THREE.Mesh(new THREE.CircleGeometry(2600, 48), mat('#d3e6ff', { roughness: 1, emissive: '#b9d8ff', emissiveDay: 0.2, emissiveNight: 0.05 }));
  seaDisc.rotation.x = -Math.PI / 2;
  seaDisc.position.set(0, -88, 0);
  root.add(seaDisc);
  for (let i = 0; i < 34; i += 1) {
    const a = (i / 34) * Math.PI * 2;
    const R = 260 + (i % 5) * 160 + ((i * 53) % 90);
    const s = 46 + ((i * 29) % 50);
    const px = Math.cos(a) * R, pz = Math.sin(a) * R, py = -100 - (i % 3) * 10;
    addPuff(i % 2 ? 'cloud' : 'shade', s, px, py, pz, 1.7, 0.42, 1.3);
    addPuff('cloud', s * 0.7, px + s * 0.9, py + 2, pz, 1.4, 0.45, 1.2);
  }

  // ---- Finalize instanced meshes ------------------------------------------------
  {
    const dummy = new THREE.Object3D();
    const puffKinds = [['cloud', mCloud], ['shade', mCloudShade], ['deep', mCloudDeep]];
    const puffGeo = new THREE.SphereGeometry(1, 12, 8);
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
    if (WOOD_BOXES.length) {
      const inst = new THREE.InstancedMesh(G.box(), mWood, WOOD_BOXES.length);
      WOOD_BOXES.forEach((b, i) => {
        dummy.position.set(b.x, b.y, b.z);
        dummy.rotation.set(0, b.ry || 0, 0);
        dummy.scale.set(b.w, b.h, b.d);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
      });
      inst.instanceMatrix.needsUpdate = true;
      inst.castShadow = true;
      inst.frustumCulled = false;
      root.add(inst);
    }
  }

  // ---- Village tick ------------------------------------------------------------
  function tick(dt, t) {
    const time = t / 1000;
    if (anim.windmill) anim.windmill.rotation.z -= dt * 0.85;
    for (const b of anim.balloons) {
      const a = time * b.speed + b.phase;
      b.group.position.x = b.baseX + Math.sin(a) * b.drift;
      b.group.position.z = b.baseZ + Math.cos(a * 0.8) * b.drift * 0.7;
      b.group.position.y = b.baseY + Math.sin(time * 0.7 + b.phase) * 12;
      b.group.rotation.y = Math.sin(a * 0.5) * 0.3;
    }
    for (const bd of anim.birds) {
      const a = time * bd.speed + bd.phase;
      const x = Math.cos(a) * bd.radius;
      const z = Math.sin(a) * bd.radius * 0.72;
      const y = bd.height + Math.sin(time * 0.9 + bd.phase) * 14;
      bd.group.position.set(x, y, z);
      bd.group.rotation.y = -a + Math.PI / 2;
      const flap = Math.sin(time * bd.flap + bd.phase) * 0.55;
      bd.wingL.rotation.z = flap;
      bd.wingR.rotation.z = -flap;
    }
    for (const d of anim.droplets) {
      const u = ((time * 0.62 + d.phase) % 1 + 1) % 1;
      const rr = 6 + u * 34;
      d.mesh.position.set(Math.cos(d.angle) * rr, 76 + u * 22 - 62 * u * u, Math.sin(d.angle) * rr);
      d.mesh.scale.setScalar(u > 0.9 ? 1.6 - u * 6 : 2.1);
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

  return { root, pickables, anim, stats, tick, pointLights, starMat, moonDiscMat, sunSprite, moonSprite };
}

// ---------------------------------------------------------------------------
// World (main cloud village scene)
// ---------------------------------------------------------------------------
const DEFAULT_CAM = { theta: 0, phi: 1.02, radiusDesktop: 590, radiusMobile: 660 };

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
    // 모바일 백그라운드 전환 등으로 컨텍스트가 잃어도 자동 복구되도록 기본 동작을 취소합니다.
    event.preventDefault();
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
  scene.fog = new THREE.Fog(0xc4e2ff, 1400, 3700);
  const camera = new THREE.PerspectiveCamera(45, 1, 2, 6000);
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
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(2900, 32, 20), skyMat);
  scene.add(skyDome);

  const rig = makeLightRig(scene, { shadows: true, mobile: Math.min(width || 1440, height || 900) <= 720 });
  const village = buildVillage(scene);
  rig.apply(0);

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
    tx: 0, ty: 42, tz: 0, ttx: 0, tty: 42, ttz: 0,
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
        sh.scale.set(58, 40, 1);
        sh.renderOrder = 1;
        scene.add(sh);
        rec = {
          id: p.id, avatar: av, shadow: sh, cfg, cfgKey,
          wx: Number(p.x) || 800, wy: Number(p.y) || 500,
          lastX: Number(p.x) || 800, lastY: Number(p.y) || 500,
          yaw: 0, targetYaw: 0, speed: 0, isMe: Boolean(p.isMe), phase: Math.random() * 6.28,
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
    cam.tPhi = Math.max(0.40, Math.min(1.30, cam.tPhi - dyPx * 0.0042));
    cam.recentering = false;
    camTouched = true;
  }

  function zoomBy(factor) {
    cam.tRadius = Math.max(260, Math.min(1150, cam.tRadius * factor));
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
    return { x: Math.max(70, Math.min(WORLD_W - 70, wx)), y: Math.max(120, Math.min(WORLD_H - 60, wy)) };
  }

  const _v = (typeof THREE.Vector3 !== 'undefined') ? new THREE.Vector3() : null;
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
        if (gap > 95) slowFrames += 1; else slowFrames = Math.max(0, slowFrames - 1);
        if (slowFrames >= 8 && adaptLevel < 2) {
          adaptLevel += 1;
          slowFrames = 0;
          const next = basePixelRatio * (adaptLevel === 1 ? 0.8 : 0.6);
          renderer.setPixelRatio(Math.max(0.55, next));
          if (width && height) { renderer.setSize(width, height, false); }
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
        rec.speed += (Math.min(1, moved / Math.max(0.5, 330 * dt)) - rec.speed) * Math.min(1, dt * 10);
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
      av.group.position.set(X, 0, Z);
      av.group.rotation.y = rec.yaw;
      av.tilt.position.y = 2 + bob;
      av.tilt.rotation.x = rec.speed * 0.10;
      av.tilt.rotation.z = Math.sin(time * 0.9 + rec.phase) * 0.035;
      av.tick(time, rec.speed);
      rec.bob = bob;
      rec.shadow.position.set(X, 0.45, Z);
      const shK = 1 - bob * 0.014;
      rec.shadow.scale.set(58 * shK, 40 * shK, 1);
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
    cam.ty += (42 - cam.ty) * k;
    const ko = 1 - Math.exp(-dt * 9);
    cam.theta += (cam.tTheta - cam.theta) * ko;
    cam.phi += (cam.tPhi - cam.phi) * ko;
    cam.radius += (cam.tRadius - cam.radius) * ko;
    const sp = Math.sin(cam.phi), cp = Math.cos(cam.phi);
    camera.position.set(cam.tx + Math.sin(cam.theta) * sp * cam.radius, cam.ty + cp * cam.radius, cam.tz + Math.cos(cam.theta) * sp * cam.radius);
    camera.lookAt(cam.tx, cam.ty, cam.tz);
    skyDome.position.copy(camera.position);

    village.tick(dt, ts || 0);
    if (village.starMat) village.starMat.opacity *= 0.86 + 0.14 * Math.sin(time * 2.2);
    // shadow map refresh (every other frame keeps moving shadows smooth and halves the shadow pass)
    if (frameCount <= 4 || frameCount % 2 === 0) renderer.shadowMap.needsUpdate = true;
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
    avatar = buildAvatar(cfg);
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
  WORLD: { width: WORLD_W, height: WORLD_H },
  AVATAR_HEIGHT,
  world: null,
  preview: null
};
try {
  window.dispatchEvent(new CustomEvent('sudabang:cloud3d-ready', { detail: window.SUDACloud3D }));
} catch (_) {}
