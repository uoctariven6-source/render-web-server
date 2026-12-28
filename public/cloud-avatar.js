// 수다방 v4.0 · 구름 도시 사람형 3D 아바타 & 3D 차량
// v4.2.0: 결투 자세(주먹 스윙 · 피격 젖힘 · KO 쓰러짐)
// v4.3.0: 3D 무기 모델(전술 단검 · 권총 · 돌격 소총 · 수류탄 · 구름 전투기) — 손 장착 · 무기 매장 진열
// v4.4.0: 6층 전용 화려한 스킨 3종(황금 기사 갑옷 · 다이아몬드 프리즘 슈트 · 은하수 황제 로브) — 3D 외형·광택·오라/파티클/날개
// - 머리 · 목 · 몸통(옷) · 양팔 · 양다리 · 발 로 비율이 잡힌 귀여운 휴머노이드
// - 걷기(팔·다리 스윙) / 서기 / 앉기(무릎 굽힘, 의자 높이에 착석) 포즈
// - 기존 cloud_avatars 7개 옵션(body·theme·eyes·hair·accessory·pedestal·aura)과 100% 호환
// - 상점 악세서리(모자·비니·선글라스·헤드폰·리본·꽃·왕관·헤일로·날개)를 추가로 장착
import {
  THREE, G, mat, glowMat, sph, box, cyl, cone, torus, octa, starShape, makeCanvas, texCache
} from '/cloud-kit.js';

export const AVATAR_SCALE = 0.58;
export const AVATAR_RAW_HEIGHT = 112;
export const AVATAR_HEIGHT = Math.round(AVATAR_RAW_HEIGHT * AVATAR_SCALE); // ≈ 65
export const AVATAR_HIP_RAW = 46; // 다리 회전축(골반) 높이(원본 단위)
export const AVATAR_HIP_WORLD = AVATAR_HIP_RAW * AVATAR_SCALE; // ≈ 26.7

const DEFAULT_THEME = { from: '#d9edff', mid: '#8ec5ff', to: '#4f7fe0', deep: '#3554b8', accent: '#3b5bdb' };
const AVATAR_DEFAULT = { v: 1, body: 'fairy', theme: 'sky', eyes: 'happy', hair: 'none', accessory: 'none', pedestal: 'puff', aura: 'none' };

export function normalizeAvatarCfg(cfg) {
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

export function themeOf(id) {
  const o = (typeof window !== 'undefined' && window.SUDA && window.SUDA.CLOUD_AVATAR_OPTIONS) || null;
  if (o && Array.isArray(o.theme)) {
    const t = o.theme.find((x) => x.id === id);
    if (t) return t;
  }
  return DEFAULT_THEME;
}

function crescentShape(outerR, innerR, shiftX) {
  const s = new THREE.Shape();
  s.absarc(0, 0, outerR, -Math.PI / 2, Math.PI / 2, false);
  s.absarc(shiftX, 0, innerR, Math.PI / 2, -Math.PI / 2, true);
  s.closePath();
  return s;
}

// ---------------------------------------------------------------------------
// buildAvatar(cfg, scale, accessories) → { group, tilt, tick, setPose, dispose, ... }
// ---------------------------------------------------------------------------
// v4.4.0: 6층 전용 스킨 — 실제 3D 외형·광택·오라/파티클/날개가 눈에 띄게 화려하게 변합니다.
export const SKIN_SPECS = {
  skin_golden_knight: { id: 'skin_golden_knight', name: '황금 기사 갑옷', fx: 'golden' },
  skin_diamond_prism: { id: 'skin_diamond_prism', name: '다이아몬드 프리즘 슈트', fx: 'prism' },
  skin_galaxy_emperor: { id: 'skin_galaxy_emperor', name: '은하수 황제 로브', fx: 'galaxy' },
  // v5.0.0: 6층 뽑기 전설 등급 — 장착 가능한 전설 수집품 스킨
  playboy_panties: { id: 'playboy_panties', name: '플레이보이 팬티', fx: 'playboy' }
};

export function buildAvatar(cfgIn, scale = AVATAR_SCALE, accessories = [], weaponId = null, skinIdIn = null) {
  const skinId = (typeof skinIdIn === 'string' && SKIN_SPECS[skinIdIn]) ? skinIdIn : null;
  const cfg = normalizeAvatarCfg(cfgIn);
  const acc = new Set(Array.isArray(accessories) ? accessories : []);
  if (cfg.accessory && cfg.accessory !== 'none') acc.add(cfg.accessory === 'hat' ? 'cap' : cfg.accessory);
  const th = themeOf(cfg.theme);
  const body = cfg.body;

  const group = new THREE.Group(); // yaw + position + 전역 스케일
  group.scale.setScalar(scale);
  const tilt = new THREE.Group(); // bob / lean / 앉기 기울기
  group.add(tilt);
  const disposables = [];

  const mFrom = mat(th.from, { roughness: 0.62 });
  const mMid = mat(th.mid, { roughness: 0.58 });
  const mTo = mat(th.to, { roughness: 0.6 });
  const mDeep = mat(th.deep, { roughness: 0.7 });
  const mAccent = mat(th.accent, { roughness: 0.5, emissive: th.accent, emissiveDay: 0.08, emissiveNight: 0.45 });
  const mWhite = mat('#ffffff', { roughness: 0.55 });
  const mHi = mat('#ffffff', { roughness: 0.35, emissive: '#ffffff', emissiveDay: 0.18, emissiveNight: 0.35 });
  const mSoftWhite = mat('#ffffff', { roughness: 0.8, opacity: 0.62 });
  const mBlush = mat('#ff8fa3', { roughness: 0.7, emissive: '#ff8fa3', emissiveDay: 0.05, emissiveNight: 0.25, opacity: 0.55 });
  const mFace = mat(cfg.theme === 'midnight' ? '#f3f5ff' : '#2a2f4a', { roughness: 0.35 });
  const mSkin = mat(cfg.theme === 'midnight' ? '#f1eeff' : '#ffe1cc', { roughness: 0.62 });
  const mHair = mat(th.deep, { roughness: 0.72 });
  const mPants = mat('#3d4670', { roughness: 0.8 });
  const mShoe = mat('#2c3352', { roughness: 0.55 });
  const mGold = mat('#ffe066', { roughness: 0.35, metalness: 0.25, emissive: '#ffcf4d', emissiveDay: 0.45, emissiveNight: 1.6 });
  const mStarGlow = mat('#fff2b0', { roughness: 0.3, emissive: '#ffd24d', emissiveDay: 0.6, emissiveNight: 2.2 });
  const mPed = mat('#ffffff', { roughness: 0.9 });
  const mPedShade = mat('#c9d8f2', { roughness: 0.95 });
  const mPedNight = mat('#7f8ad6', { roughness: 0.9 });
  const mPedNight2 = mat('#3b4380', { roughness: 0.9 });
  const mGlass = mat('#1d2238', { roughness: 0.25, metalness: 0.15 });

  const extras = { aura: [], orbiters: [], sparkles: [], halo: null };

  // --- Optional cloud pedestal at the feet (hidden while sitting) -----------
  const ped = new THREE.Group();
  tilt.add(ped);
  if (cfg.pedestal === 'puff' || cfg.pedestal === 'rainbow') {
    if (cfg.pedestal === 'rainbow') {
      const cols = ['#ff8fa3', '#ffb45e', '#ffe066', '#7fe0b0', '#7fb8ff'];
      cols.forEach((c, i) => {
        torus(ped, mat(c, { roughness: 0.6, emissive: c, emissiveDay: 0.1, emissiveNight: 0.7 }), 36 - i * 5, 2.2, 0, 4, -16, { arc: Math.PI, radial: 8, tubular: 26 });
      });
    }
    sph(ped, mPed, 9, -22, 3, 2, 1, 0.72, 1.05);
    sph(ped, mPed, 11, -7, 2, 4, 1, 0.72, 1.1);
    sph(ped, mPed, 10, 10, 3, 3, 1, 0.72, 1.08);
    sph(ped, mPed, 8, 24, 4, 1, 1, 0.75, 1);
    sph(ped, mPed, 29, 1, 2, 2, 1, 0.3, 0.72);
    sph(ped, mSoftWhite, 6, -15, 8, 7, 1, 0.7, 0.9);
  } else if (cfg.pedestal === 'starlight') {
    sph(ped, mPedNight, 9, -22, 3, 2, 1, 0.72, 1.05);
    sph(ped, mPedNight, 11, -7, 2, 4, 1, 0.72, 1.1);
    sph(ped, mPedNight, 10, 10, 3, 3, 1, 0.72, 1.08);
    sph(ped, mPedNight2, 28, 1, 2, 2, 1, 0.3, 0.72);
    for (const s of [[-16, 9, 10], [4, 11, 13], [18, 8, 9]]) {
      const st = octa(ped, mStarGlow, 2.8, s[0], s[1], s[2]);
      extras.sparkles.push({ mesh: st, baseY: s[1], phase: Math.random() * 6.28, spin: 0.6 });
    }
  } else if (cfg.pedestal === 'ring') {
    torus(ped, mPed, 27, 3.4, 0, 3, 0, { rx: Math.PI / 2, radial: 10, tubular: 30 });
    torus(ped, mPedShade, 27, 0.8, 0, 3, 0, { rx: Math.PI / 2, radial: 6, tubular: 30 });
  }

  // --- Aura behind the body --------------------------------------------------
  const auraGroup = new THREE.Group();
  tilt.add(auraGroup);
  let glowSprite = null;
  if (cfg.aura === 'glow' || cfg.aura === 'sparkles') {
    const gm = glowMat(th.accent, 0.62).clone();
    gm.opacity = cfg.aura === 'glow' ? 0.6 : 0.34;
    glowSprite = new THREE.Sprite(gm);
    glowSprite.position.set(0, 62, -22);
    glowSprite.scale.set(cfg.aura === 'glow' ? 130 : 104, cfg.aura === 'glow' ? 130 : 104, 1);
    auraGroup.add(glowSprite);
    extras.aura.push(glowSprite);
  }
  if (cfg.aura === 'sparkles') {
    [[-30, 92, 4], [32, 98, 0], [28, 40, 8], [-28, 36, 6], [12, 116, -2]].forEach((p, i) => {
      const st = octa(auraGroup, i % 2 ? mStarGlow : mWhite, 2.6 + (i % 3) * 0.7, p[0], p[1], p[2]);
      extras.sparkles.push({ mesh: st, baseY: p[1], phase: i * 1.1, spin: 1.1 + i * 0.17 });
    });
  }
  if (cfg.aura === 'orbit') {
    const orbRing = torus(auraGroup, mAccent, 38, 1.1, 0, 60, 0, { rx: 0.5, rz: -0.25, radial: 6, tubular: 40 });
    const moon = sph(auraGroup, mStarGlow, 3.2, 32, 60, 22);
    extras.orbiters.push({ ring: orbRing, moon });
  }

  // --- Legs (pivot at hips) ---------------------------------------------------
  function makeLeg(side) {
    const leg = new THREE.Group();
    leg.position.set(side * 7.5, AVATAR_HIP_RAW, 0);
    // thigh (trousers or tights)
    box(leg, body === 'fairy' ? mWhite : mPants, 10.5, 21, 11.5, 0, -10.5, 0);
    const knee = new THREE.Group();
    knee.position.set(0, -20, 0);
    leg.add(knee);
    box(knee, mSkin, 8.5, 17, 9.5, 0, -8.5, 0); // shin (skin)
    box(knee, mWhite, 9, 4, 10.5, 0, -19, 0); // sock
    box(knee, mShoe, 11, 6, 17, 0, -22.2, 3.2); // shoe
    for (const m of leg.children) if (m.isMesh) m.castShadow = true;
    leg.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    return { leg, knee };
  }
  const legL = makeLeg(-1);
  const legR = makeLeg(1);
  tilt.add(legL.leg, legR.leg);

  // --- Torso / outfit ---------------------------------------------------------
  sph(tilt, body === 'fairy' ? mWhite : mPants, 12.5, 0, 48, 0, 1.2, 0.82, 0.98, { cast: true });
  if (body === 'fairy') {
    // pastel dress with flared skirt + ribbon trim
    cone(tilt, mFrom, 21, 20, 0, 51, 0, { cast: true });
    torus(tilt, mAccent, 20.5, 2, 0, 42.5, 0, { rx: Math.PI / 2, radial: 8, tubular: 28 });
  }
  if (body === 'round') {
    sph(tilt, mMid, 16.5, 0, 64, 0, 1, 1.02, 0.86, { hi: true, cast: true });
  } else {
    cyl(tilt, mMid, 14, 11.5, 31, 0, 67.5, 0, { cast: true });
  }
  // collar / shirt highlight
  cyl(tilt, mFrom, 10.5, 13, 5, 0, 81, 0, { cast: true });
  sph(tilt, mWhite, 5, 0, 74, 10.5, 1, 0.75, 0.35);
  if (body === 'star') {
    const sGeo = new THREE.ExtrudeGeometry(starShape(8.5, 4.2, 5), { depth: 2.4, bevelEnabled: false });
    disposables.push(sGeo);
    const emblem = new THREE.Mesh(sGeo, mGold);
    emblem.position.set(0, 68, 12);
    tilt.add(emblem);
  } else if (body === 'moon') {
    const cGeo = new THREE.ExtrudeGeometry(crescentShape(7.5, 6, -2.6), { depth: 2.2, bevelEnabled: false, curveSegments: 16 });
    disposables.push(cGeo);
    const emblem = new THREE.Mesh(cGeo, mStarGlow);
    emblem.position.set(1.5, 68, 12);
    tilt.add(emblem);
  } else if (body === 'fairy') {
    // translucent wings on the back
    const wingMat = mat(th.from, { roughness: 0.4, emissive: th.from, emissiveDay: 0.15, emissiveNight: 0.55, opacity: 0.86, transparent: true, side: THREE.DoubleSide });
    sph(tilt, wingMat, 10, -15, 74, -12, 0.42, 1.7, 0.16, { rz: 0.55 });
    sph(tilt, wingMat, 10, 15, 74, -12, 0.42, 1.7, 0.16, { rz: -0.55 });
    sph(tilt, wingMat, 7, -13, 58, -11, 0.42, 1.2, 0.16, { rz: 0.95 });
    sph(tilt, wingMat, 7, 13, 58, -11, 0.42, 1.2, 0.16, { rz: -0.95 });
  }

  // --- Arms (pivot at shoulders) ----------------------------------------------
  function makeArm(side) {
    const arm = new THREE.Group();
    arm.position.set(side * 17.5, 78, 0);
    sph(arm, mMid, 6.5, 0, 0, 0, 1, 1, 1, { cast: true }); // shoulder puff
    box(arm, mMid, 7, 16, 7.5, 0, -10, 0); // sleeve
    box(arm, mSkin, 6, 12, 6.5, 0, -23, 0); // forearm
    sph(arm, mSkin, 4.4, 0, -31, 0, 1, 1, 1, { cast: true }); // hand
    arm.rotation.z = side * 0.14;
    arm.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    return arm;
  }
  const armL = makeArm(-1);
  const armR = makeArm(1);
  tilt.add(armL, armR);

  // --- Neck & Head --------------------------------------------------------------
  cyl(tilt, mSkin, 4.8, 5.4, 8, 0, 86, 0);
  const head = new THREE.Group();
  head.position.set(0, 99, 0);
  tilt.add(head);
  sph(head, mSkin, 15.5, 0, 0, 0, 1, 1, 0.98, { hi: true, cast: true });

  // face
  const eyeY = 1.5, eyeX = [-5.7, 5.7], ez = 14.6;
  if (cfg.eyes === 'sparkle') {
    for (const ex of eyeX) {
      sph(head, mFace, 3.0, ex, eyeY, ez - 0.5, 1, 1.15, 0.7);
      sph(head, mHi, 1.2, ex - 0.9, eyeY + 1.2, ez + 2.2, 1, 1, 1);
      sph(head, mHi, 0.6, ex + 1.0, eyeY - 1.0, ez + 2.1, 1, 1, 1);
    }
  } else if (cfg.eyes === 'wink') {
    sph(head, mFace, 2.9, eyeX[0], eyeY, ez - 0.4, 1, 1.15, 0.7);
    sph(head, mHi, 1.0, eyeX[0] - 0.9, eyeY + 1.1, ez + 2.0, 1, 1, 1);
    torus(head, mFace, 2.9, 0.85, eyeX[1], eyeY - 1.0, ez - 0.3, { arc: Math.PI, radial: 8, tubular: 16 });
  } else if (cfg.eyes === 'sleepy') {
    for (const ex of eyeX) {
      box(head, mFace, 7.5, 1.1, 1.2, ex, eyeY + 1.3, ez);
      torus(head, mFace, 2.7, 0.8, ex, eyeY - 0.6, ez - 0.4, { arc: Math.PI, rz: Math.PI, radial: 8, tubular: 14 });
    }
  } else if (cfg.eyes === 'surprised') {
    for (const ex of eyeX) {
      sph(head, mWhite, 3.5, ex, eyeY, ez - 0.2, 1, 1, 0.6);
      sph(head, mFace, 1.5, ex, eyeY, ez + 2.0, 1, 1, 0.6);
    }
  } else if (cfg.eyes === 'closed') {
    for (const ex of eyeX) torus(head, mFace, 2.9, 0.85, ex, eyeY + 0.9, ez - 0.4, { arc: Math.PI, rz: Math.PI, radial: 8, tubular: 16 });
  } else {
    for (const ex of eyeX) torus(head, mFace, 2.9, 0.9, ex, eyeY - 0.9, ez - 0.4, { arc: Math.PI, radial: 8, tubular: 16 });
  }
  if (cfg.eyes === 'surprised') sph(head, mFace, 2.1, 0, -5.5, 15.0, 1, 1.25, 0.6);
  else if (cfg.eyes === 'sleepy' || cfg.eyes === 'closed') torus(head, mFace, 2.4, 0.8, 0, -4.5, 15.0, { arc: Math.PI, rz: Math.PI, radial: 8, tubular: 12 });
  else torus(head, mFace, 3.4, 0.85, 0, -4.2, 15.0, { arc: Math.PI, rz: Math.PI, radial: 8, tubular: 16 });
  sph(head, mBlush, 3.2, -9.2, -4.8, 13.2, 1, 0.72, 0.22);
  sph(head, mBlush, 3.2, 9.2, -4.8, 13.2, 1, 0.72, 0.22);

  // hair (on head, relative to head centre)
  if (cfg.hair === 'tuft') {
    cone(head, mHair, 3.2, 11, 0, 19, 1, { rz: -0.25, cast: true });
    cone(head, mHair, 2.1, 8, 3.4, 17.5, 0, { rz: 0.55 });
  } else if (cfg.hair === 'bangs') {
    const gGeo = new THREE.SphereGeometry(1, 22, 12, 0, Math.PI * 2, 0, Math.PI * 0.48);
    disposables.push(gGeo);
    const cap = new THREE.Mesh(gGeo, mHair);
    cap.position.set(0, 0.6, 0.4);
    cap.scale.set(16.4, 16.4, 16.4);
    cap.rotation.x = -0.26;
    cap.castShadow = true;
    head.add(cap);
  } else if (cfg.hair === 'twin') {
    sph(head, mHair, 6.4, -16.5, -2, -2, 1, 1, 1, { cast: true });
    sph(head, mHair, 6.4, 16.5, -2, -2, 1, 1, 1, { cast: true });
    sph(head, mAccent, 2.6, -16.5, 3.6, 0, 1, 1, 1);
    sph(head, mAccent, 2.6, 16.5, 3.6, 0, 1, 1, 1);
  } else if (cfg.hair === 'bun') {
    sph(head, mHair, 6.6, 0, 16.5, -2.5, 1, 1, 1, { cast: true });
    torus(head, mAccent, 4.2, 1.2, 0, 12.5, -1.5, { rx: Math.PI / 2, radial: 8, tubular: 18 });
  }

  // --- Accessories (builder + shop items) -------------------------------------
  if (acc.has('sunglasses')) {
    box(head, mGlass, 9.6, 6.2, 2, -5.8, eyeY, ez + 2.2);
    box(head, mGlass, 9.6, 6.2, 2, 5.8, eyeY, ez + 2.2);
    box(head, mGlass, 3.4, 1.3, 1.6, 0, eyeY + 1.2, ez + 2.2);
    box(head, mGlass, 1.3, 1.3, 13, -11.2, eyeY + 1, ez - 4.5);
    box(head, mGlass, 1.3, 1.3, 13, 11.2, eyeY + 1, ez - 4.5);
  }
  if (acc.has('headphones')) {
    torus(head, mAccent, 16.6, 1.7, 0, 1.5, -1, { arc: Math.PI, radial: 8, tubular: 26, cast: true });
    cyl(head, mAccent, 4.4, 4.4, 5.5, -16.8, 0, 0, { rz: Math.PI / 2, cast: true });
    cyl(head, mAccent, 4.4, 4.4, 5.5, 16.8, 0, 0, { rz: Math.PI / 2, cast: true });
    cyl(head, mSoftWhite, 2.1, 2.1, 5.8, -17.2, 0, 0, { rz: Math.PI / 2 });
    cyl(head, mSoftWhite, 2.1, 2.1, 5.8, 17.2, 0, 0, { rz: Math.PI / 2 });
  }
  if (acc.has('ribbon')) {
    const pink = mat('#ff7d9c', { roughness: 0.55, emissive: '#ff7d9c', emissiveDay: 0.08, emissiveNight: 0.4 });
    const pinkL = mat('#ffd1dc', { roughness: 0.5 });
    const rg = new THREE.Group();
    rg.position.set(11, 11.5, 4);
    rg.rotation.z = -0.3;
    head.add(rg);
    cone(rg, pink, 4.6, 8, -5.5, 0, 0, { rz: Math.PI / 2, low: true, cast: true });
    cone(rg, pink, 4.6, 8, 5.5, 0, 0, { rz: -Math.PI / 2, low: true, cast: true });
    sph(rg, pinkL, 2.8, 0, 0, 0.6, 1, 1, 1);
  }
  if (acc.has('crown')) {
    const cy = 11;
    cyl(head, mGold, 10.2, 8.6, 4, 0, cy, 0, { cast: true });
    [-0.55, -0.27, 0, 0.27, 0.55].forEach((a, i) => {
      const x = Math.sin(a) * 9.4;
      const z = Math.cos(a) * 9.4 - 1;
      cone(head, mGold, 2.2, i === 2 ? 8 : 6, x, cy + 5 + (i === 2 ? 0.8 : 0), z, { low: true, cast: true });
    });
    sph(head, mat('#e5484d', { roughness: 0.3, emissive: '#e5484d', emissiveDay: 0.3, emissiveNight: 1 }), 1.5, 0, cy + 0.6, 8.8, 1, 1, 0.7);
  }
  if (acc.has('cap')) {
    sph(head, mAccent, 16.6, 0, 5.2, 0, 1, 0.62, 1, { cast: true });
    box(head, mAccent, 20, 1.5, 13, 0, 5.4, 16.5, { rx: 0.08, cast: true });
    sph(head, mWhite, 3.2, 0, 15.6, 0.5, 1, 1, 1);
  }
  if (acc.has('beanie')) {
    const pinkW = mat('#ff9bb5', { roughness: 0.85 });
    sph(head, pinkW, 16.8, 0, 5.4, 0, 1, 0.78, 1, { cast: true });
    torus(head, mat('#ffe3ea', { roughness: 0.85 }), 15.8, 2, 0, 4.6, 0, { rx: Math.PI / 2, radial: 8, tubular: 26, cast: true });
    sph(head, mWhite, 3.4, 0, 17.6, 0, 1, 1, 1);
  }
  if (acc.has('flower')) {
    const fg = new THREE.Group();
    fg.position.set(11.5, 5, 10.5);
    fg.rotation.z = -0.35;
    fg.rotation.y = 0.35;
    head.add(fg);
    const pk = mat('#ff8fa3', { roughness: 0.6, emissive: '#ff8fa3', emissiveDay: 0.08, emissiveNight: 0.45 });
    for (let i = 0; i < 5; i += 1) {
      const a = (i / 5) * Math.PI * 2;
      sph(fg, pk, 3.0, Math.cos(a) * 4, Math.sin(a) * 4, 0, 1, 1, 0.55);
    }
    sph(fg, mGold, 2.4, 0, 0, 0.9, 1, 1, 0.8);
  }
  if (acc.has('halo')) {
    const halo = torus(head, mGold, 10.5, 1.5, 0, 21, 0, { rx: Math.PI / 2, radial: 8, tubular: 26 });
    extras.halo = halo;
  }
  if (acc.has('wings')) {
    const wingMat = mat('#ffffff', { roughness: 0.42, emissive: th.from, emissiveDay: 0.2, emissiveNight: 0.7, opacity: 0.9, transparent: true, side: THREE.DoubleSide });
    sph(tilt, wingMat, 12, -17, 70, -13, 0.42, 1.9, 0.16, { rz: 0.5 });
    sph(tilt, wingMat, 12, 17, 70, -13, 0.42, 1.9, 0.16, { rz: -0.5 });
    sph(tilt, wingMat, 8, -14, 52, -12, 0.42, 1.25, 0.16, { rz: 0.95 });
    sph(tilt, wingMat, 8, 14, 52, -12, 0.42, 1.25, 0.16, { rz: -0.95 });
  }

  // v4.4.0: 6층 전용 화려한 스킨 — 갑옷/로브 + 날개 + 오라 + 파티클(궤도) 을 아바타 위에 덧입힙니다.
  let skinPieces = 0;
  let skinGlow = null;
  const skinOrbit = [];
  const skinColorMat = (color, opts = {}) => mat(color, { roughness: 0.28, metalness: 0.45, emissive: color, emissiveDay: 0.35, emissiveNight: 1.4, ...opts });
  if (skinId) {
    const sg = new THREE.Group();
    sg.name = `skin-${skinId}`;
    tilt.add(sg);
    group.userData.skin = skinId;
    if (skinId === 'skin_golden_knight') {
      const gold = skinColorMat('#ffd24d');
      const goldLight = skinColorMat('#fff0a8', { roughness: 0.2, metalness: 0.55, emissiveDay: 0.5 });
      const whiteGold = mat('#fffbe6', { roughness: 0.3, metalness: 0.4, emissive: '#ffe680', emissiveDay: 0.25, emissiveNight: 1.0 });
      // 흉갑 · 허리 갑옷 · 견갑 · 각반 · 건틀릿
      box(sg, gold, 28, 26, 20, 0, 66, 0, { cast: true });
      sph(sg, gold, 8.5, 0, 66, 12, 1, 1, 0.6);
      torus(sg, goldLight, 18, 2.4, 0, 53, 0, { rx: Math.PI / 2, radial: 8, tubular: 30 });
      sph(sg, gold, 9.5, -18, 80, 0, 1.1, 0.9, 1.1, { cast: true });
      sph(sg, gold, 9.5, 18, 80, 0, 1.1, 0.9, 1.1, { cast: true });
      box(sg, goldLight, 17, 14, 14, -13, 12, 0, { cast: true });
      box(sg, goldLight, 17, 14, 14, 13, 12, 0, { cast: true });
      box(sg, gold, 8, 9, 9, -17.5, 45, 4, { cast: true });
      box(sg, gold, 8, 9, 9, 17.5, 45, 4, { cast: true });
      // 황금 투구 + 관모
      sph(sg, gold, 16.8, 0, 101.5, -1, 1, 0.7, 1, { cast: true });
      torus(sg, goldLight, 15.2, 1.6, 0, 107, 0, { rx: Math.PI / 2, radial: 8, tubular: 28 });
      [-0.5, 0, 0.5].forEach((a, i) => cone(sg, goldLight, 2.6, i === 1 ? 14 : 9, Math.sin(a) * 9, 116 + (i === 1 ? 4 : 0), Math.cos(a) * 5 - 1, { low: true, cast: true }));
      // 거대한 황금 날개 (3겹)
      for (const side of [-1, 1]) {
        for (let k = 0; k < 3; k += 1) {
          sph(sg, k === 0 ? goldLight : gold, 12 - k * 2, side * (18 + k * 8), 78 - k * 8, -16 - k * 3, 0.36, 2.4 - k * 0.5, 0.14, { rz: side * (0.35 + k * 0.32), cast: true });
        }
        // 날개 깃털 끝 반짝이
        octa(sg, goldLight, 2.4, side * 34, 86, -22);
        octa(sg, goldLight, 2.0, side * 42, 66, -24);
      }
      // 금빛 후광 + 오라
      torus(sg, goldLight, 20, 1.8, 0, 130, 0, { rx: Math.PI / 2, radial: 8, tubular: 32 });
      skinGlow = new THREE.Sprite(glowMat('#ffd24d', 0.55).clone());
      skinGlow.position.set(0, 62, -18);
      skinGlow.scale.set(160, 160, 1);
      sg.add(skinGlow);
      // 금빛 파티클 (궤도)
      for (let i = 0; i < 8; i += 1) {
        const st = octa(sg, goldLight, 2.6 + (i % 3) * 0.7, 0, 60, 0);
        skinOrbit.push({ mesh: st, r: 34 + (i % 3) * 8, y: 26 + i * 11, speed: 1.2 + (i % 4) * 0.3, phase: i * 0.8 });
      }
      skinPieces = 30;
    } else if (skinId === 'skin_diamond_prism') {
      const crystal = mat('#bff4ff', { roughness: 0.08, metalness: 0.65, emissive: '#7fe0ff', emissiveDay: 0.45, emissiveNight: 1.8, opacity: 0.92, transparent: true });
      const pinkCrystal = mat('#ffb8f0', { roughness: 0.08, metalness: 0.6, emissive: '#ff8fe0', emissiveDay: 0.45, emissiveNight: 1.8, opacity: 0.92, transparent: true });
      const white = mat('#ffffff', { roughness: 0.05, metalness: 0.7, emissive: '#ffffff', emissiveDay: 0.5, emissiveNight: 1.6 });
      // 프리즘 흉갑 · 어깨 크리스털 · 각반
      box(sg, crystal, 28, 24, 20, 0, 66, 0, { cast: true });
      octa(sg, white, 8, 0, 68, 14);
      octa(sg, pinkCrystal, 8.5, -19, 81, 0);
      octa(sg, crystal, 8.5, 19, 81, 0);
      octa(sg, crystal, 7, -13.5, 12, 0);
      octa(sg, pinkCrystal, 7, 13.5, 12, 0);
      // 다이아 왕관 (5개 크리스털)
      for (let i = 0; i < 5; i += 1) {
        const a = (i / 5) * Math.PI * 2;
        octa(sg, i % 2 ? pinkCrystal : white, 4.2, Math.sin(a) * 10, 113 + (i === 0 ? 4 : 0), Math.cos(a) * 6);
      }
      // 프리즘 결정 날개 (크고 각진)
      for (const side of [-1, 1]) {
        for (let k = 0; k < 3; k += 1) {
          const wg = octa(sg, k % 2 ? pinkCrystal : crystal, 14 - k * 2.5, side * (24 + k * 8), 78 - k * 8, -16 - k * 3);
          wg.scale.set(0.34, 2.2 - k * 0.35, 0.14);
          wg.rotation.z = side * (0.42 + k * 0.32);
        }
      }
      // 무지개 프리즘 오라
      skinGlow = new THREE.Sprite(glowMat('#ff9fe8', 0.5).clone());
      skinGlow.position.set(0, 62, -18);
      skinGlow.scale.set(172, 172, 1);
      sg.add(skinGlow);
      const skinGlow2 = new THREE.Sprite(glowMat('#8fe8ff', 0.42).clone());
      skinGlow2.position.set(0, 64, -20);
      skinGlow2.scale.set(130, 130, 1);
      sg.add(skinGlow2);
      // 궤도 크리스털 파티클 10개
      for (let i = 0; i < 10; i += 1) {
        const st = octa(sg, i % 2 ? pinkCrystal : white, 3.2 + (i % 3) * 0.9, 0, 60, 0);
        skinOrbit.push({ mesh: st, r: 32 + (i % 4) * 9, y: 24 + i * 9.5, speed: 1.5 + (i % 5) * 0.35, phase: i * 0.63 });
      }
      skinPieces = 32;
    } else if (skinId === 'skin_galaxy_emperor') {
      const cosmic = mat('#2a1b6e', { roughness: 0.32, metalness: 0.35, emissive: '#6a4dff', emissiveDay: 0.35, emissiveNight: 1.5 });
      const nebula = mat('#5b2a9e', { roughness: 0.3, metalness: 0.3, emissive: '#a05bff', emissiveDay: 0.4, emissiveNight: 1.7, opacity: 0.9, transparent: true });
      const starGold = skinColorMat('#ffe27a', { roughness: 0.25, metalness: 0.4 });
      const starWhite = mat('#ffffff', { roughness: 0.15, emissive: '#ffffff', emissiveDay: 0.7, emissiveNight: 2.2 });
      // 은하수 황제 로브 (발끝까지 흐르는 긴 로브) + 케이프 + 황금 허리띠
      cone(sg, cosmic, 34, 82, 0, 41, 0, { cast: true });
      sph(sg, nebula, 24, 0, 62, -8, 1.15, 1.05, 0.55, { cast: true });
      torus(sg, starGold, 20, 2.6, 0, 54, 0, { rx: Math.PI / 2, radial: 8, tubular: 32 });
      // 거대한 황금 은하 날개
      for (const side of [-1, 1]) {
        for (let k = 0; k < 3; k += 1) {
          sph(sg, k === 0 ? nebula : cosmic, 14 - k * 2.5, side * (22 + k * 10), 84 - k * 10, -18 - k * 3, 0.34, 2.9 - k * 0.55, 0.12, { rz: side * (0.3 + k * 0.3), cast: true });
        }
        // 날개 별빛
        octa(sg, starWhite, 2.6, side * 40, 92, -24);
        octa(sg, starWhite, 2.2, side * 52, 70, -28);
        octa(sg, starGold, 2.8, side * 30, 60, -22);
      }
      // 황제의 거대한 황금 왕관 (7뿔)
      cyl(sg, starGold, 13, 11, 5, 0, 113, 0, { cast: true });
      for (let i = 0; i < 7; i += 1) {
        const a = (i / 7) * Math.PI * 2;
        cone(sg, starGold, 2.8, i === 0 ? 13 : 9, Math.sin(a) * 11, 121 + (i === 0 ? 2 : 0), Math.cos(a) * 7, { low: true, cast: true });
      }
      // 은하수 오라 (보라 + 금빛)
      skinGlow = new THREE.Sprite(glowMat('#8f6bff', 0.55).clone());
      skinGlow.position.set(0, 60, -20);
      skinGlow.scale.set(188, 188, 1);
      sg.add(skinGlow);
      const skinGlow2 = new THREE.Sprite(glowMat('#ffd76a', 0.38).clone());
      skinGlow2.position.set(0, 70, -22);
      skinGlow2.scale.set(140, 140, 1);
      sg.add(skinGlow2);
      // 궤도를 도는 행성 3개 + 별 파티클
      const planets = [
        { color: '#ffb86b', r: 6, orbit: 46, y: 70, speed: 0.9 },
        { color: '#8fd3ff', r: 4.5, orbit: 38, y: 52, speed: -1.15 },
        { color: '#ff8fa3', r: 3.8, orbit: 52, y: 88, speed: 0.7 }
      ];
      for (const pl of planets) {
        const planet = sph(sg, skinColorMat(pl.color), pl.r, 0, pl.y, 0);
        skinOrbit.push({ mesh: planet, r: pl.orbit, y: pl.y, speed: pl.speed, phase: Math.random() * 6.28, planet: true });
        torus(sg, starWhite, pl.r + 3, 0.7, 0, 0, 0, { rx: 0.4, radial: 6, tubular: 20 });
      }
      for (let i = 0; i < 9; i += 1) {
        const st = octa(sg, i % 2 ? starWhite : starGold, 2.4 + (i % 3) * 0.7, 0, 60, 0);
        skinOrbit.push({ mesh: st, r: 36 + (i % 4) * 8, y: 20 + i * 10, speed: 1.1 + (i % 4) * 0.3, phase: i * 0.9 });
      }
      skinPieces = 36;
    } else if (skinId === 'playboy_panties') {
      // v5.0.0: 전설 수집품 '플레이보이 팬티' — 분홍 실크 팬티 + 토끼 엠블럼 + 토끼귀 + 하트 파티클 + 전설 오라
      const silk = mat('#ff6fb5', { roughness: 0.18, metalness: 0.25, emissive: '#ff5aa8', emissiveDay: 0.35, emissiveNight: 1.4 });
      const silkLight = mat('#ffd0e8', { roughness: 0.2, metalness: 0.2, emissive: '#ffb8dc', emissiveDay: 0.3, emissiveNight: 1.1 });
      const black = mat('#1b1b24', { roughness: 0.5 });
      const white = mat('#ffffff', { roughness: 0.3, emissive: '#ffffff', emissiveDay: 0.3, emissiveNight: 1.0 });
      // 분홍 실크 팬티 (골반 + 다리 상단)
      box(sg, silk, 24, 15, 19, 0, 44, 0, { cast: true });
      torus(sg, silkLight, 12.5, 1.8, 0, 50, 0, { rx: Math.PI / 2, radial: 8, tubular: 28 });
      sph(sg, silk, 7.5, -9.5, 39, 1, 1.05, 0.85, 1, { cast: true });
      sph(sg, silk, 7.5, 9.5, 39, 1, 1.05, 0.85, 1, { cast: true });
      // 앞면 토끼 엠블럼 (흰 테두리 + 검은 토끼 머리)
      cyl(sg, white, 5.4, 5.4, 1.6, 0, 45, 10.2, { rx: Math.PI / 2 });
      cyl(sg, black, 4.2, 4.2, 1.9, 0, 45, 10.5, { rx: Math.PI / 2 });
      sph(sg, white, 1.5, -1.6, 46.4, 11.6, 1, 1, 0.5);
      sph(sg, white, 1.5, 1.6, 46.4, 11.6, 1, 1, 0.5);
      box(sg, white, 4.4, 0.8, 0.6, 0, 44.2, 11.6, {});
      // 토끼귀 + 나비넥타이
      for (const side of [-1, 1]) {
        sph(sg, white, 4.4, side * 5.4, 118, -1, 0.55, 2.1, 0.3, { rz: side * 0.22, cast: true });
        sph(sg, silk, 2.4, side * 5.4, 117, 0.4, 0.55, 1.7, 0.28);
      }
      sph(sg, white, 4.2, 0, 84, 12.5, 1.1, 0.7, 0.4);
      sph(sg, black, 2.2, 0, 84, 13.4, 1, 1, 0.4);
      // 전설 오라 + 하트 파티클
      skinGlow = new THREE.Sprite(glowMat('#ff7bc8', 0.55).clone());
      skinGlow.position.set(0, 62, -18);
      skinGlow.scale.set(172, 172, 1);
      sg.add(skinGlow);
      for (let i = 0; i < 8; i += 1) {
        const hrt = octa(sg, i % 2 ? silkLight : white, 3.2 + (i % 3) * 0.8, 0, 60, 0);
        skinOrbit.push({ mesh: hrt, r: 32 + (i % 4) * 8, y: 26 + i * 9, speed: 1.3 + (i % 4) * 0.3, phase: i * 0.8 });
      }
      skinPieces = 24;
    }
  }

  // v4.3.0: 손에 드는 3D 무기 (칼 · 권총 · 소총 · 수류탄) — 구름 전투기는 cloud-3d.js 가 탑승 모델로 띄웁니다.
  let heldWeapon = null;
  if (weaponId && weaponId !== 'cloud_jet') {
    heldWeapon = buildWeapon(weaponId, 1);
    heldWeapon.group.position.set(0, -31, 1.5);
    heldWeapon.group.rotation.x = -0.12;
    armR.add(heldWeapon.group);
  }

  let meshCount = 0;
  group.traverse((o) => { if (o.isMesh) meshCount += 1; });

  // --- Animation ---------------------------------------------------------------
  const cur = {
    legL: 0, legR: 0, kneeL: 0, kneeR: 0, armL: 0, armR: 0,
    tiltX: 0, sit: 0, armOut: 0.14
  };
  const state = { group, tilt, cfg, body, accessories: Array.from(acc), phase: Math.random() * Math.PI * 2, meshCount, disposables, extras, weapon: heldWeapon ? weaponId : null, weaponMesh: heldWeapon, skin: skinId, skinFx: skinId ? SKIN_SPECS[skinId].fx : null, skinPieces };

  state.tick = (t, speed = 0, pose = {}) => {
    const dt = Math.min(0.08, Math.max(0.001, pose.dt == null ? 0.016 : pose.dt));
    const sitting = Boolean(pose.sitting);
    const sp = Math.max(0, Math.min(1.25, speed || 0));
    const k = Math.min(1, dt * 12);
    // v4.2.0: 결투 자세 — 공격(주먹 스윙) · 피격(뒤로 젖힘) · KO(쓰러짐)
    const ko = Boolean(pose.ko);
    const atk = pose.attack != null ? Math.max(0, Math.min(1, Number(pose.attack) || 0)) : 0;
    const hitP = pose.hit != null ? Math.max(0, Math.min(1, Number(pose.hit) || 0)) : 0;
    // aura / sparkle idle motion
    for (const s of extras.sparkles) {
      const m = s.mesh;
      m.position.y = s.baseY + Math.sin(t * 1.7 + s.phase) * 1.8;
      m.rotation.y = t * s.spin + s.phase;
      const sc = 0.85 + 0.25 * Math.sin(t * 3.1 + s.phase);
      m.scale.setScalar((m.userData.baseR || 3) * sc);
    }
    for (const ob of extras.orbiters) {
      ob.ring.rotation.z = -0.25 + Math.sin(t * 0.9) * 0.18;
      const a = t * 1.2;
      ob.moon.position.set(Math.cos(a) * 32, 60 + Math.sin(a * 1.3) * 6, Math.sin(a) * 22);
    }
    if (extras.halo) extras.halo.position.y = 21 + Math.sin(t * 2.1) * 1.4;
    // v4.4.0: 스킨 궤도 파티클(금빛 별 · 크리스털 · 행성) 애니메이션
    for (const ob of skinOrbit) {
      const a = t * ob.speed + ob.phase;
      ob.mesh.position.set(Math.cos(a) * ob.r, ob.y + Math.sin(a * 1.6 + ob.phase) * (ob.planet ? 3 : 4), Math.sin(a) * ob.r * 0.72);
      if (!ob.planet) ob.mesh.rotation.y = a * 1.5;
    }
    if (skinGlow) {
      const sc = (skinId === 'skin_galaxy_emperor' ? 188 : skinId === 'skin_diamond_prism' ? 172 : 160) * (1 + Math.sin(t * 2.4) * 0.05 + sp * 0.05);
      skinGlow.scale.set(sc, sc, 1);
    }
    if (glowSprite) {
      const sc = (cfg.aura === 'glow' ? 130 : 104) * (1 + Math.sin(t * 2.3) * 0.04 + sp * 0.06);
      glowSprite.scale.set(sc, sc, 1);
    }
    ped.visible = !sitting;
    if (ped.visible) ped.rotation.y = Math.sin(t * 0.7 + state.phase) * 0.04;

    // Targets
    let tLegL, tLegR, tKneeL, tKneeR, tArmL, tArmR, tTilt;
    if (sitting) {
      tLegL = -Math.PI / 2; tLegR = -Math.PI / 2;
      tKneeL = Math.PI / 2; tKneeR = Math.PI / 2;
      tArmL = -0.55; tArmR = -0.55;
      tTilt = 0.05;
      // v4.1.0: 업무 중 — 책상 앞 타이핑 모션 (양팔 번갈아 두드림 + 살짝 앞으로 기울임)
      if (pose.working) {
        const tapA = Math.sin(t * 13.5 + state.phase);
        const tapB = Math.sin(t * 13.5 + state.phase + 1.7);
        tArmL = -1.05 + tapA * 0.22;
        tArmR = -1.05 + tapB * 0.22;
        tTilt = 0.16;
      }
    } else {
      const stride = Math.sin(t * 9.2 + state.phase) * 0.62 * sp;
      tLegL = stride; tLegR = -stride;
      tKneeL = Math.max(0, -stride) * 1.15; tKneeR = Math.max(0, stride) * 1.15;
      tArmL = -stride * 0.62; tArmR = stride * 0.62;
      tTilt = sp * 0.07;
    }
    // v4.2.0: 주먹을 뻗는 공격 모션 (오른팔 스윙 + 살짝 앞으로 기울임)
    if (!ko && !sitting && atk > 0) {
      const pulse = Math.sin(Math.min(1, atk * 1.35) * Math.PI);
      tArmR = -2.25 * pulse - 0.15;
      tArmL = -0.65 * pulse;
      tTilt = 0.14 * pulse;
      tLegL = 0.22 * pulse; tLegR = -0.18 * pulse;
      tKneeL = 0.1 * pulse; tKneeR = 0.1 * pulse;
    }
    // v4.2.0: 맞았을 때 뒤로 젖혀지는 피격 모션
    if (!ko && hitP > 0) {
      const hp = Math.sin(hitP * Math.PI);
      tTilt = -0.42 * hp;
      tArmL = 0.5 * hp; tArmR = 0.5 * hp;
      tLegL = 0.25 * hp; tLegR = 0.25 * hp;
    }
    // v5.0.0: 점프 중 모션(무릎 굽힘 · 팔 스윙) · 착지 모션(무릎 흡수 · 상체 숙임)
    const jK = pose.jump != null ? Math.max(0, Math.min(1, Number(pose.jump) || 0)) : 0;
    const lK = pose.landing != null ? Math.max(0, Math.min(1, Number(pose.landing) || 0)) : 0;
    if (!ko && !sitting && jK > 0) {
      tLegL = -0.5 * jK + (cur.legL * 0.35); tLegR = 0.42 * jK + (cur.legR * 0.35);
      tKneeL = 0.95 * jK; tKneeR = 0.8 * jK;
      tArmL = -1.35 * jK - 0.15; tArmR = -1.05 * jK + 0.1;
      tTilt = 0.12 * jK;
    }
    if (!ko && !sitting && lK > 0) {
      tLegL = -0.28 * lK; tLegR = -0.28 * lK;
      tKneeL = 0.9 * lK; tKneeR = 0.9 * lK;
      tArmL = 0.42 * lK; tArmR = 0.42 * lK;
      tTilt = 0.2 * lK;
    }
    // v4.2.0: KO — 바닥에 쓰러져 눕는 포즈
    if (ko) {
      tLegL = 0.12; tLegR = -0.08; tKneeL = 0.08; tKneeR = 0.05;
      tArmL = -0.35; tArmR = -0.35;
      tTilt = -1.45;
    }
    cur.legL += (tLegL - cur.legL) * k; cur.legR += (tLegR - cur.legR) * k;
    cur.kneeL += (tKneeL - cur.kneeL) * k; cur.kneeR += (tKneeR - cur.kneeR) * k;
    cur.armL += (tArmL - cur.armL) * k; cur.armR += (tArmR - cur.armR) * k;
    cur.tiltX += (tTilt - cur.tiltX) * k;
    legL.leg.rotation.x = cur.legL; legR.leg.rotation.x = cur.legR;
    legL.knee.rotation.x = cur.kneeL; legR.knee.rotation.x = cur.kneeR;
    armL.rotation.x = cur.armL; armR.rotation.x = cur.armR;
    armL.rotation.z = ko ? -0.95 : -0.14 - (sitting ? 0 : sp * 0.05);
    armR.rotation.z = ko ? 0.95 : 0.14 + (sitting ? 0 : sp * 0.05);
    tilt.rotation.x = cur.tiltX;
    tilt.position.y = ko ? 6 : (sitting ? 0 : Math.abs(Math.sin(t * 9.2 + state.phase)) * 3.4 * sp + Math.sin(t * 1.7 + state.phase) * 0.7);
    tilt.rotation.z = sitting || ko ? 0 : Math.sin(t * 9.2 + state.phase) * 0.025 * sp;
    head.rotation.x = ko ? 0.1 : (sitting ? (pose.working ? 0.05 + Math.sin(t * 2.4 + state.phase) * 0.03 : -0.04) : Math.sin(t * 9.2 + state.phase) * 0.03 * sp);
  };

  state.dispose = () => {
    for (const g of disposables) { try { g.dispose(); } catch (_) {} }
  };
  return state;
}

// ---------------------------------------------------------------------------
// 3D vehicles (world units — peer sees you driving)
// ---------------------------------------------------------------------------
export const VEHICLE_SPECS = {
  compact: { len: 118, wid: 58, bodyH: 26, cabinH: 20, cabinLen: 52, color: '#6fb8ff', accent: '#e8f4ff' },
  sedan: { len: 150, wid: 64, bodyH: 26, cabinH: 22, cabinLen: 70, color: '#8f9bd8', accent: '#dfe6ff' },
  sports: { len: 160, wid: 70, bodyH: 20, cabinH: 15, cabinLen: 52, color: '#ff6b6b', accent: '#ffe066' },
  cloud_convertible: { len: 150, wid: 66, bodyH: 26, cabinH: 0, cabinLen: 48, color: '#ffe08a', accent: '#7fd4ff' }
};
export const VEHICLE_SEAT_HEIGHT = 20; // 월드 단위 — 운전석에 앉는 높이

export function buildVehicle(id) {
  const spec = VEHICLE_SPECS[id] || VEHICLE_SPECS.compact;
  const g = new THREE.Group();
  const mBody = mat(spec.color, { roughness: 0.35, metalness: 0.18, emissive: spec.color, emissiveDay: 0.05, emissiveNight: 0.25 });
  const mTrim = mat(spec.accent, { roughness: 0.4, metalness: 0.2 });
  const mGlass = mat('#1c2a4a', { roughness: 0.18, metalness: 0.3, opacity: 0.82, transparent: true });
  const mTire = mat('#23283f', { roughness: 0.85 });
  const mHub = mat('#dfe6ff', { roughness: 0.35, metalness: 0.4 });
  const baseY = 16;
  // chassis
  box(g, mBody, spec.wid, spec.bodyH, spec.len, 0, baseY + spec.bodyH / 2, 0, { cast: true });
  // hood / trunk rounding
  sph(g, mBody, spec.wid * 0.46, 0, baseY + spec.bodyH, spec.len * 0.34, 1.0, 0.34, 0.72, { cast: true });
  sph(g, mBody, spec.wid * 0.46, 0, baseY + spec.bodyH, -spec.len * 0.36, 1.0, 0.34, 0.62, { cast: true });
  if (spec.cabinH > 0) {
    const cabZ = -4;
    box(g, mBody, spec.wid - 12, spec.cabinH, spec.cabinLen, 0, baseY + spec.bodyH + spec.cabinH / 2, cabZ, { cast: true });
    box(g, mGlass, spec.wid - 8, spec.cabinH - 7, spec.cabinLen + 3, 0, baseY + spec.bodyH + spec.cabinH / 2 + 1, cabZ, {});
    box(g, mTrim, spec.wid - 12, 3, spec.cabinLen - 6, 0, baseY + spec.bodyH + spec.cabinH + 1, cabZ, {});
    box(g, mGlass, spec.wid - 14, spec.cabinH - 8, 3, 0, baseY + spec.bodyH + spec.cabinH / 2, cabZ + spec.cabinLen / 2 + 2, { rx: 0.32 });
  } else {
    // open-top cloud convertible: seats + windshield + fluffy cloud trail
    box(g, mTrim, spec.wid - 16, 8, spec.cabinLen, 0, baseY + spec.bodyH + 2, -8, {});
    box(g, mBody, spec.wid - 26, 12, 16, 0, baseY + spec.bodyH + 6, 2, { cast: true });
    box(g, mGlass, spec.wid - 16, 16, 3, 0, baseY + spec.bodyH + 8, 26, { rx: 0.28 });
    for (const px of [-16, 0, 16]) sph(g, mSoftPuff(), 12, px, 16, -spec.len / 2 - 6, 1, 0.7, 1);
  }
  // wheels
  const wheelR = 13;
  const wxo = spec.wid / 2 - 1;
  for (const [sx, sz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
    const wx = sx * wxo, wz = sz * (spec.len / 2 - 25);
    cyl(g, mTire, wheelR, wheelR, 8, wx, wheelR, wz, { rz: Math.PI / 2, cast: true });
    cyl(g, mHub, wheelR * 0.52, wheelR * 0.52, 8.6, wx, wheelR, wz, { rz: Math.PI / 2 });
  }
  // lights
  const lightMat = mat('#fff3b0', { roughness: 0.3, emissive: '#ffe066', emissiveDay: 0.7, emissiveNight: 2.2 });
  const tailMat = mat('#ff5a66', { roughness: 0.3, emissive: '#ff5a66', emissiveDay: 0.4, emissiveNight: 1.4 });
  for (const sx of [-1, 1]) {
    sph(g, lightMat, 4.4, sx * (spec.wid / 2 - 11), baseY + spec.bodyH * 0.62, spec.len / 2 + 1, 1, 0.8, 0.5);
    sph(g, tailMat, 3.6, sx * (spec.wid / 2 - 11), baseY + spec.bodyH * 0.62, -spec.len / 2 - 1, 1, 0.8, 0.5);
  }
  if (id === 'sports') {
    box(g, mTrim, spec.wid - 8, 3, 12, 0, baseY + spec.bodyH + 20, -spec.len / 2 + 10, { cast: true });
    box(g, mTrim, 4, 18, 4, -spec.wid / 2 + 12, baseY + spec.bodyH + 10, -spec.len / 2 + 10, {});
    box(g, mTrim, 4, 18, 4, spec.wid / 2 - 12, baseY + spec.bodyH + 10, -spec.len / 2 + 10, {});
    box(g, mTrim, spec.wid - 20, 2, 30, 0, baseY + 2, 0, {});
  }
  // v5.0.0 디테일: 사이드미러 · 그릴 · 도어 라인 · 배기구 · 번호판 · 루프 안테나
  for (const sx of [-1, 1]) {
    box(g, mBody, 9, 4.5, 4.5, sx * (spec.wid / 2 + 4), baseY + spec.bodyH + 7, spec.len * 0.14, { cast: true });
    box(g, mGlass, 6, 3.2, 1.2, sx * (spec.wid / 2 + 5), baseY + spec.bodyH + 7, spec.len * 0.14 - 2.4, {});
    box(g, mTire, 1.6, 1.2, 22, sx * (spec.wid / 2 + 0.4), baseY + 4.4, 0, {});
  }
  for (let i = 0; i < 4; i += 1) {
    box(g, mTrim, 2.4, 2.4, 1.4, -9 + i * 6, baseY + spec.bodyH * 0.5, spec.len / 2 + 2.4, {});
  }
  box(g, mTrim, 16, 5, 1.2, 0, baseY + 8, spec.len / 2 + 2.2, {});
  box(g, mTrim, 16, 5, 1.2, 0, baseY + 8, -spec.len / 2 - 2.2, {});
  cyl(g, mTire, 2.2, 2.2, 6, spec.wid / 2 - 14, baseY + 2.2, -spec.len / 2 - 3, { rx: Math.PI / 2 });
  if (spec.cabinH > 0) {
    box(g, mTrim, 2.4, 8, 2.4, 0, baseY + spec.bodyH + spec.cabinH + 6, -spec.len * 0.18, {});
    for (const sx of [-1, 1]) box(g, mGlass, 1.4, spec.cabinH - 10, spec.cabinLen * 0.44, sx * (spec.wid / 2 - 6.2), baseY + spec.bodyH + spec.cabinH / 2 + 1, -4, {});
  }
  let meshCount = 0;
  g.traverse((o) => { if (o.isMesh) meshCount += 1; });
  return { group: g, meshCount, id };
}

let _puffMat = null;
function mSoftPuff() {
  if (!_puffMat) _puffMat = mat('#ffffff', { roughness: 0.9, opacity: 0.85, transparent: true });
  return _puffMat;
}

// ---------------------------------------------------------------------------
// v4.3.0: 3D 무기 모델 — 전술 단검 · 권총 · 돌격 소총 · 수류탄 · 구름 전투기
// 로컬 +Z 가 앞(총구/칼끝) 방향입니다. 아바타 손 장착(raw 단위)과 매장 진열(확대)에 같이 씁니다.
// ---------------------------------------------------------------------------
export const WEAPON_SPECS = {
  combat_knife: { kind: 'melee', name: '기본 단검' },
  pistol: { kind: 'ranged', name: '권총' },
  smg: { kind: 'ranged', name: '기관단총' },
  shotgun: { kind: 'ranged', name: '샷건' },
  rifle: { kind: 'ranged', name: '돌격 소총' },
  sniper: { kind: 'ranged', name: '저격총' },
  grenade: { kind: 'aoe', name: '수류탄' },
  bazooka: { kind: 'launcher', name: '바주카' },
  tank: { kind: 'tank', name: '탱크' },
  cloud_jet: { kind: 'jet', name: '구름 전투기' }
};

// v4.3.0: 같은 무기 모델은 템플릿 1개를 만들어 clone(true) 로 공유합니다.
// — 지오메트리·재질 GPU 버퍼를 무기 매장 진열대(5층×5종×페이지)와 아바타들이 함께 재사용해 메모리를 크게 줄입니다.
const WEAPON_PROTO_CACHE = new Map();
export function buildWeapon(id, scale = 1) {
  let proto = WEAPON_PROTO_CACHE.get(id);
  if (!proto) {
    proto = buildWeaponProto(id);
    WEAPON_PROTO_CACHE.set(id, proto);
  }
  const g = proto.group.clone(true);
  g.name = `weapon-${id}`;
  g.scale.setScalar(scale);
  let meshCount = 0;
  g.traverse((o) => { if (o.isMesh) meshCount += 1; });
  return { group: g, meshCount, id, kind: (WEAPON_SPECS[id] || {}).kind || 'melee' };
}

function buildWeaponProto(id) {
  const g = new THREE.Group();
  g.name = `weapon-${id}`;
  const steel = mat('#dfe6ff', { roughness: 0.32, metalness: 0.55 });
  const dark = mat('#2f3554', { roughness: 0.55, metalness: 0.2 });
  const grip = mat('#3a4066', { roughness: 0.75 });
  const gold = mat('#f0c44a', { roughness: 0.4, metalness: 0.3, emissive: '#d9a827', emissiveDay: 0.2, emissiveNight: 0.8 });
  const olive = mat('#4d6a4a', { roughness: 0.8 });
  const glow = mat('#8fd3ff', { roughness: 0.3, emissive: '#8fd3ff', emissiveDay: 0.5, emissiveNight: 1.8 });
  if (id === 'combat_knife') {
    // 칼날(앞 +Z) + 가드 + 손잡이
    box(g, steel, 2.2, 0.7, 24, 0, 1.2, 15, { cast: true });
    cone(g, steel, 1.5, 6, 0, 1.2, 29, { rx: Math.PI / 2 });
    box(g, gold, 6.4, 1.4, 1.8, 0, 1.2, 2.2, {});
    box(g, grip, 2.8, 3.2, 9, 0, 1.2, -3.2, { cast: true });
    sph(g, gold, 1.8, 0, 1.2, -8, 1, 1, 1);
  } else if (id === 'pistol') {
    box(g, dark, 3.2, 3.2, 15, 0, 2.4, 6, { cast: true });
    cyl(g, steel, 1.1, 1.1, 5, 0, 2.8, 15.5, { rx: Math.PI / 2 });
    box(g, grip, 3.0, 8.4, 3.8, 0, -2.6, -1.4, { rx: 0.22, cast: true });
    box(g, steel, 1.4, 1.4, 4, 0, 1.0, 6, {});
    torus(g, dark, 2.4, 0.55, 0, -1.6, 3.6, { rx: Math.PI / 2, radial: 6, tubular: 12 });
    sph(g, gold, 0.9, 0, 4.3, 12.5, 1, 1, 1);
  } else if (id === 'rifle') {
    box(g, dark, 3.2, 4.2, 26, 0, 2.6, 5, { cast: true });
    box(g, grip, 3.0, 4.8, 13, 0, 1.8, -14, { cast: true });
    cyl(g, steel, 1.2, 1.2, 24, 0, 3.0, 29, { rx: Math.PI / 2, cast: true });
    cyl(g, dark, 1.8, 1.8, 6, 0, 3.0, 41, { rx: Math.PI / 2 });
    box(g, grip, 2.4, 8, 3.6, 0, -3.2, 6, { rx: 0.12 });
    box(g, dark, 2.2, 2.2, 9, 0, 6.2, 7, {});
    sph(g, glow, 1.0, 0, 6.2, 12.2, 1, 1, 1);
    box(g, gold, 3.6, 0.8, 5, 0, 4.9, 10, {});
    box(g, grip, 3.0, 6, 8, 0, 2.0, 19, {});
  } else if (id === 'grenade') {
    sph(g, olive, 5.2, 0, 2, 0, 1, 1.15, 1, { cast: true });
    cyl(g, dark, 2.2, 2.6, 3.2, 0, 8.6, 0, {});
    torus(g, gold, 3.0, 0.7, 0, 10.6, 0, { radial: 6, tubular: 14 });
    box(g, steel, 1.2, 5.2, 1.2, 3.2, 6.6, 0, { rz: -0.35 });
    box(g, gold, 6.2, 0.8, 6.2, 0, 2.4, 0, {});
  } else if (id === 'cloud_jet') {
    // 2층 이상에서 탑승/출격하는 3D 구름 전투기 (월드 단위, 길이 ≈ 150)
    const mJet = mat('#9fc8ff', { roughness: 0.35, metalness: 0.3, emissive: '#9fc8ff', emissiveDay: 0.1, emissiveNight: 0.5 });
    const mJetDark = mat('#3d4a7a', { roughness: 0.5, metalness: 0.3 });
    const mGlass = mat('#1c2a4a', { roughness: 0.18, metalness: 0.3, opacity: 0.85, transparent: true });
    const mFlame = mat('#ffcf4d', { roughness: 0.3, emissive: '#ffcf4d', emissiveDay: 0.8, emissiveNight: 2.4 });
    sph(g, mJet, 17, 0, 26, 2, 1.0, 0.72, 3.4, { cast: true }); // 동체
    cone(g, mJet, 15, 34, 0, 26, 68, { rx: Math.PI / 2, cast: true }); // 기수
    sph(g, mGlass, 8, 0, 35, 24, 1, 0.9, 1.9, {}); // 조종석 캐노피
    box(g, mJetDark, 14, 4, 26, 0, 31, -26, {});
    // 주익 (좌우 sweep)
    for (const side of [-1, 1]) {
      box(g, mJet, 46, 3, 24, side * 28, 25, -4, { ry: side * 0.32, rz: side * -0.06, cast: true });
      box(g, gold, 8, 2.4, 16, side * 24, 27.4, -8, { ry: side * 0.32 });
      // 수직 미익
      box(g, mJetDark, 3, 18, 18, side * 8, 40, -38, { rz: side * -0.18 });
      // 엔진 + 불꽃
      cyl(g, mJetDark, 5.6, 6.4, 20, side * 9, 22, -42, { rx: Math.PI / 2 });
      cone(g, mFlame, 4.4, 16, side * 9, 22, -60, { rx: -Math.PI / 2 });
      // 미사일 파일런
      box(g, mJetDark, 4, 4, 22, side * 20, 21, -2, {});
    }
    box(g, gold, 6, 1.2, 40, 0, 38.6, 20, {});
  } else if (id === 'smg') {
    // 기관단총 — 짧은 총신 · 탄창 · 접이식 개머리판
    box(g, dark, 3.2, 4.0, 18, 0, 2.6, 4, { cast: true });
    cyl(g, steel, 1.1, 1.1, 14, 0, 3.0, 19, { rx: Math.PI / 2, cast: true });
    cyl(g, dark, 1.6, 1.6, 5, 0, 3.0, 27, { rx: Math.PI / 2 });
    box(g, grip, 2.8, 9, 3.8, 0, -3.2, 2, { rx: 0.16, cast: true });
    box(g, steel, 2.4, 9, 4.4, 0, -3.4, 9, { rx: -0.12 });
    box(g, grip, 2.4, 3.2, 10, 0, 3.4, -9, {});
    sph(g, glow, 0.9, 0, 5.6, 9, 1, 1, 1);
  } else if (id === 'shotgun') {
    // 샷건 — 긴 이중 총열 + 펌프 손잡이
    box(g, grip, 3.6, 4.4, 22, 0, 2.2, -2, { cast: true });
    cyl(g, steel, 1.6, 1.6, 30, -1.3, 3.6, 22, { rx: Math.PI / 2, cast: true });
    cyl(g, dark, 1.4, 1.4, 28, 1.4, 2.6, 21, { rx: Math.PI / 2 });
    box(g, grip, 4.6, 4.6, 9, 0, 1.4, 18, {});
    box(g, grip, 3.2, 8, 14, 0, -1.6, -14, { rx: 0.18, cast: true });
    box(g, gold, 2.4, 2.4, 4, 0, 5.4, 4, {});
  } else if (id === 'sniper') {
    // 저격총 — 초장 거리 총열 + 스코프 + 양각대
    box(g, olive, 3.4, 4.6, 28, 0, 2.4, 0, { cast: true });
    cyl(g, steel, 1.2, 1.2, 42, 0, 2.8, 34, { rx: Math.PI / 2, cast: true });
    cyl(g, dark, 2.2, 2.2, 7, 0, 2.8, 55, { rx: Math.PI / 2 });
    cyl(g, dark, 2.4, 2.4, 18, 0, 8.6, 6, { rx: Math.PI / 2 });
    cyl(g, glow, 1.7, 1.7, 2, 0, 8.6, 15.4, { rx: Math.PI / 2 });
    box(g, grip, 3.0, 8, 12, 0, -1.8, -16, { rx: 0.16, cast: true });
    box(g, grip, 2.6, 8, 3.8, 0, -3.0, -2, { rx: 0.2 });
    box(g, dark, 1.2, 8, 1.2, -3, -2, 40, { rz: 0.35 });
    box(g, dark, 1.2, 8, 1.2, 3, -2, 40, { rz: -0.35 });
    box(g, gold, 4.2, 1.2, 5, 0, 5.2, 12, {});
  } else if (id === 'bazooka') {
    // 바주카 — 두꺼운 발사관 + 로켓탄 머리 + 손잡이
    cyl(g, olive, 4.4, 4.4, 56, 0, 6, 4, { rx: Math.PI / 2, cast: true });
    cone(g, steel, 6.2, 14, 0, 6, 38, { rx: Math.PI / 2, cast: true });
    cyl(g, dark, 5.4, 5.4, 6, 0, 6, 23, { rx: Math.PI / 2 });
    cyl(g, dark, 5.4, 5.4, 6, 0, 6, -16, { rx: Math.PI / 2 });
    box(g, grip, 3.2, 9, 4, 0, -1.2, 2, { rx: 0.08, cast: true });
    box(g, grip, 3.2, 8, 4, 0, -0.6, 14, { rx: 0.08 });
    box(g, glow, 2.4, 2.4, 3, 0, 11.4, 18, {});
    box(g, gold, 5.4, 1.2, 8, 0, 6, -6, {});
  } else if (id === 'tank') {
    // 탱크 — 궤도 · 차체 · 포탑 · 포신 (월드 단위, 전투기와 비슷한 크기)
    const mTank = mat('#5a6b52', { roughness: 0.7, metalness: 0.25 });
    const mTankDark = mat('#2f3830', { roughness: 0.8, metalness: 0.2 });
    box(g, mTankDark, 46, 16, 110, 0, 12, 0, { cast: true });
    for (const side of [-1, 1]) {
      box(g, mTankDark, 12, 18, 118, side * 26, 11, 0, { cast: true });
      for (let k = 0; k < 6; k += 1) cyl(g, mTank, 8, 8, 14, side * 26, 9, -46 + k * 18, { rz: Math.PI / 2 });
    }
    box(g, mTank, 42, 20, 92, 0, 30, 0, { cast: true });
    sph(g, mTank, 20, 0, 42, -4, 1.15, 0.72, 1.25, { cast: true });
    cyl(g, mTank, 10, 12, 16, 0, 52, 0, { cast: true });
    cyl(g, mTankDark, 5.2, 5.8, 86, 0, 53, 52, { rx: Math.PI / 2, cast: true });
    cyl(g, mTankDark, 8, 8, 12, 0, 53, 94, { rx: Math.PI / 2 });
    box(g, glow, 6, 4, 4, 14, 56, 4, {});
    box(g, gold, 12, 2, 20, 0, 62, -18, {});
  } else {
    box(g, steel, 2, 2, 12, 0, 0, 6, {});
  }
  let meshCount = 0;
  g.traverse((o) => { if (o.isMesh) meshCount += 1; });
  return { group: g, meshCount, id, kind: (WEAPON_SPECS[id] || {}).kind || 'melee' };
}
