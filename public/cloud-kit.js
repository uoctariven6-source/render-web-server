// 수다방 v4.0 · 구름 도시 3D 키트 — 지오메트리·재질·라벨·기본 메시 헬퍼
// cloud-avatar.js · cloud-city.js · cloud-3d.js 가 함께 사용합니다.
import * as THREE from '/vendor/three.module.min.js';

export { THREE };

// ---------------------------------------------------------------------------
// Geometry cache (shared unit geometries, scaled per mesh)
// ---------------------------------------------------------------------------
const GEO = {};
// v5.0.0: 공유 지오메트리·재질 표시 — 층 이동 시 이전 층 그룹을 정리(dispose)할 때 공유분은 건드리지 않습니다.
const sharedGeo = (g) => { g.userData.shared = true; return g; };
export const G = {
  sphere: () => GEO.sphere || (GEO.sphere = sharedGeo(new THREE.SphereGeometry(1, 16, 12))),
  sphereHi: () => GEO.sphereHi || (GEO.sphereHi = sharedGeo(new THREE.SphereGeometry(1, 26, 18))),
  sphereLow: () => GEO.sphereLow || (GEO.sphereLow = sharedGeo(new THREE.SphereGeometry(1, 8, 6))),
  box: () => GEO.box || (GEO.box = sharedGeo(new THREE.BoxGeometry(1, 1, 1))),
  cone: () => GEO.cone || (GEO.cone = sharedGeo(new THREE.ConeGeometry(1, 1, 20))),
  coneLow: () => GEO.coneLow || (GEO.coneLow = sharedGeo(new THREE.ConeGeometry(1, 1, 8))),
  cone4: () => GEO.cone4 || (GEO.cone4 = sharedGeo(new THREE.ConeGeometry(1, 1, 4))),
  cyl: () => GEO.cyl || (GEO.cyl = sharedGeo(new THREE.CylinderGeometry(1, 1, 1, 20))),
  cylLow: () => GEO.cylLow || (GEO.cylLow = sharedGeo(new THREE.CylinderGeometry(1, 1, 1, 10))),
  octa: () => GEO.octa || (GEO.octa = sharedGeo(new THREE.OctahedronGeometry(1, 0))),
  circle: () => GEO.circle || (GEO.circle = sharedGeo(new THREE.CircleGeometry(1, 44))),
  plane: () => GEO.plane || (GEO.plane = sharedGeo(new THREE.PlaneGeometry(1, 1))),
  torus: (R, tube, radial, tubular, arc) => torusGeo(R, tube, radial, tubular, arc)
};

const torusCache = new Map();
export function torusGeo(radius, tube, radial, tubular, arc) {
  const key = `${radius}|${tube}|${radial || 10}|${tubular || 28}|${arc == null ? 'f' : arc}`;
  let g = torusCache.get(key);
  if (!g) {
    g = new THREE.TorusGeometry(radius, tube, radial || 10, tubular || 28, arc == null ? Math.PI * 2 : arc);
    g.userData.shared = true;
    torusCache.set(key, g);
  }
  return g;
}

// ---------------------------------------------------------------------------
// Material cache + theme-driven emissive registry
// ---------------------------------------------------------------------------
const matCache = new Map();
export const EMISSIVE = [];

export function mat(color, opts = {}) {
  const o = {
    roughness: opts.roughness == null ? 0.86 : opts.roughness,
    metalness: opts.metalness == null ? 0.02 : opts.metalness
  };
  const key = JSON.stringify([
    color, o.roughness, o.metalness,
    opts.emissive || '', opts.emissiveDay == null ? '' : opts.emissiveDay,
    opts.emissiveNight == null ? '' : opts.emissiveNight,
    opts.opacity == null ? '' : opts.opacity, opts.transparent ? 1 : 0,
    opts.side || '', opts.flat ? 1 : 0, opts.depthWrite === false ? 0 : 1
  ]);
  let m = matCache.get(key);
  if (m) return m;
  m = new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: o.roughness, metalness: o.metalness });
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
  m.userData.shared = true; // v5.0.0: 공유 재질 표시
  matCache.set(key, m);
  return m;
}

export function setEmissiveMix(mix) {
  for (const e of EMISSIVE) e.mat.emissiveIntensity = e.day + (e.night - e.day) * mix;
}

// ---------------------------------------------------------------------------
// Canvas textures (glow, blob shadow, labels, signboards)
// ---------------------------------------------------------------------------
export const texCache = new Map();
export const KOREAN_FONT = '"Noto Sans KR", "Apple SD Gothic Neo", "Malgun Gothic", "Nanum Gothic", sans-serif';

export function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

export function glowTexture(color) {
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

export function glowMat(color, opacity = 0.8) {
  const key = `glow|${color}|${opacity}`;
  let m = matCache.get(key);
  if (m) return m;
  m = new THREE.SpriteMaterial({ map: glowTexture(color), color: 0xffffff, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  matCache.set(key, m);
  return m;
}

export function blobShadowTexture() {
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

export function roundRectPath(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

// v4.0.2: 장소명 가독성 강화 — 논리 크기의 2배 해상도(2x DPI) 캔버스에 굵은 폰트와
// 높은 대비의 판(불투명 배경 + 두꺼운 테두리 + 은은한 그림자)을 그립니다.
export function labelTexture(text, opts = {}) {
  const bg = opts.bg || 'rgba(255,255,255,0.98)';
  const fg = opts.fg || '#17224d';
  const border = opts.border || '#8ea2e0';
  const w = opts.w || 420;
  const h = opts.h || 112;
  const dpr = opts.dpr || 2;
  const weight = opts.weight || 900;
  const maxFontPx = opts.fontPx || Math.round(h * 0.52);
  const key = `label|${text}|${bg}|${fg}|${border}|${weight}|${maxFontPx}|${w}|${h}|${dpr}`;
  if (texCache.has(key)) return texCache.get(key);
  const c = makeCanvas(Math.round(w * dpr), Math.round(h * dpr));
  const ctx = c.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);
  const pad = Math.max(4, Math.round(h * 0.055));
  const radius = Math.max(8, Math.round(h * 0.14));
  // 판 그림자 + 본체
  ctx.save();
  ctx.shadowColor = 'rgba(14, 22, 60, 0.32)';
  ctx.shadowBlur = Math.round(h * 0.09);
  ctx.shadowOffsetY = Math.round(h * 0.035);
  roundRectPath(ctx, pad, pad, w - pad * 2, h - pad * 2, radius);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.restore();
  // 두꺼운 테두리 + 안쪽 얇은 헤어라인
  const borderW = Math.max(4, Math.round(h * 0.07));
  roundRectPath(ctx, pad, pad, w - pad * 2, h - pad * 2, radius);
  ctx.lineWidth = borderW;
  ctx.strokeStyle = border;
  ctx.stroke();
  roundRectPath(ctx, pad + borderW + 2, pad + borderW + 2, w - (pad + borderW + 2) * 2, h - (pad + borderW + 2) * 2, Math.max(4, radius - 4));
  ctx.lineWidth = Math.max(1, Math.round(h * 0.012));
  ctx.strokeStyle = 'rgba(23, 34, 77, 0.12)';
  ctx.stroke();
  // 글자가 판 안에 꽉 차도록 크기를 맞춥니다 (굵은 폰트 · 외곽선)
  let fontPx = maxFontPx;
  const maxTextW = w - pad * 2 - borderW * 2 - Math.round(h * 0.34);
  const setFont = () => { ctx.font = `${weight} ${fontPx}px ${KOREAN_FONT}`; };
  setFont();
  while (fontPx > 14 && ctx.measureText(text).width > maxTextW) {
    fontPx -= 2;
    setFont();
  }
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, w / 2, h / 2 + Math.round(h * 0.02), maxTextW);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.needsUpdate = true;
  texCache.set(key, tex);
  return tex;
}

export function makeLabelSprite(text, opts = {}) {
  const tex = labelTexture(text, opts);
  const m = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: opts.depthTest === undefined ? false : Boolean(opts.depthTest), fog: false });
  const s = new THREE.Sprite(m);
  s.renderOrder = opts.renderOrder || 20;
  const h = opts.scaleH || 34;
  const w = opts.w || 420;
  const hh = opts.h || 112;
  s.scale.set(h * (w / hh), h, 1);
  s.userData.label = { text, scaleH: h, w, h: hh, texW: tex.image ? tex.image.width : 0, texH: tex.image ? tex.image.height : 0 };
  return s;
}

// ---------------------------------------------------------------------------
// Mesh helpers
// ---------------------------------------------------------------------------
export function sph(parent, material, r, x, y, z, sx, sy, sz, opts = {}) {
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

export function box(parent, material, w, h, d, x, y, z, opts = {}) {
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

export function cyl(parent, material, rTop, rBot, h, x, y, z, opts = {}) {
  const geo = opts.low ? G.cylLow() : G.cyl();
  const m = new THREE.Mesh(geo, material);
  if (rTop !== rBot) {
    const key = `cyl|${Math.min(rTop, rBot) / Math.max(rTop, rBot)}|${opts.seg || 20}`;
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

export function cone(parent, material, r, h, x, y, z, opts = {}) {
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

export function torus(parent, material, R, tube, x, y, z, opts = {}) {
  const m = new THREE.Mesh(torusGeo(R, tube, opts.radial || 10, opts.tubular || 28, opts.arc), material);
  m.position.set(x, y, z);
  if (opts.rx) m.rotation.x = opts.rx;
  if (opts.ry) m.rotation.y = opts.ry;
  if (opts.rz) m.rotation.z = opts.rz;
  if (opts.cast) m.castShadow = true;
  if (parent) parent.add(m);
  return m;
}

export function octa(parent, material, r, x, y, z, opts = {}) {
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

export function starShape(outer, inner, points = 5) {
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

// ---------------------------------------------------------------------------
// Instanced batcher — many repeated props in a handful of draw calls
// ---------------------------------------------------------------------------
export class Batcher {
  constructor() { this.pools = new Map(); }
  add(geoType, material, w, h, d, x, y, z, rx = 0, ry = 0, rz = 0) {
    const key = `${geoType}|${material.uuid}`;
    let p = this.pools.get(key);
    if (!p) { p = { geoType, material, items: [] }; this.pools.set(key, p); }
    p.items.push({ w, h, d, x, y, z, rx, ry, rz });
  }
  box(material, w, h, d, x, y, z, o = {}) { this.add('box', material, w, h, d, x, y, z, o.rx || 0, o.ry || 0, o.rz || 0); }
  cyl(material, r, h, x, y, z, o = {}) { this.add('cyl', material, r, h, r, x, y, z, o.rx || 0, o.ry || 0, o.rz || 0); }
  cone(material, r, h, x, y, z, o = {}) { this.add('cone', material, r, h, r, x, y, z, o.rx || 0, o.ry || 0, o.rz || 0); }
  sph(material, r, x, y, z, sx = 1, sy = 1, sz = 1) { this.add('sph', material, r * sx, r * sy, r * sz, x, y, z); }
  build(parent, { castShadow = true, receiveShadow = false } = {}) {
    let meshes = 0;
    const dummy = new THREE.Object3D();
    for (const p of this.pools.values()) {
      let geo;
      if (p.geoType === 'box') geo = G.box();
      else if (p.geoType === 'cyl') geo = G.cyl();
      else if (p.geoType === 'cone') geo = G.cone();
      else geo = G.sphere();
      const inst = new THREE.InstancedMesh(geo, p.material, p.items.length);
      p.items.forEach((it, i) => {
        dummy.position.set(it.x, it.y, it.z);
        dummy.rotation.set(it.rx, it.ry, it.rz);
        dummy.scale.set(it.w, it.h, it.d);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
      });
      inst.instanceMatrix.needsUpdate = true;
      inst.castShadow = castShadow && p.geoType !== 'sph' ? true : castShadow;
      inst.receiveShadow = receiveShadow;
      inst.frustumCulled = false;
      parent.add(inst);
      meshes += 1;
    }
    return meshes;
  }
}
