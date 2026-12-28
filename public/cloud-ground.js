// 수다방 v5.0.0 · 지상(사막 서바이벌) & 천국(힐링 공간) 3D 모듈 (cloud-ground.js)
// - 지상: 구름 아래 사막 — 기본 총만 사용, 자동 배회하는 거미 NPC 처치 → 지상 전용 크레딧
// - 천국: 지상에서 10명 처치로 해금 — 바닷가 · 강 · 산 · 노을 3D 힐링 공간
import { THREE, G, mat, box, cyl, sph, cone, torus, glowMat, makeLabelSprite } from '/cloud-kit.js';
import { buildAvatar, AVATAR_SCALE } from '/cloud-avatar.js';

export const GROUND_VERSION = '5.0.0';
export const GROUND_CONFIG = {
  width: 3000, height: 3000, spawn: { x: 1500, y: 1500 },
  spiders: 8, spiderHp: 30, spiderCredit: 150, spiderRespawnMs: 2500,
  basicGunDamage: 5, basicGunRange: 520, upgradeDamagePerLevel: 1, maxWeaponLevel: 20
};
export const HEAVEN_CONFIG = { beach: true, river: true, mountains: true, sunset: true, width: 2600, height: 2200 };

function createRenderer(host) {
  if (!host) return null;
  // 지상·천국은 하나의 WebGL 렌더러(컨텍스트)를 공유합니다 — 페이지 WebGL 컨텍스트 수를 늘리지 않아 메모리·컨텍스트 한도에 안전합니다.
  const shared = (typeof window !== 'undefined') ? window.__SUDACloudGroundGL : null;
  if (shared && shared.renderer && shared.canvas) {
    try { if (shared.canvas.parentNode) shared.canvas.parentNode.removeChild(shared.canvas); } catch (_) {}
    host.appendChild(shared.canvas);
    return { renderer: shared.renderer, canvas: shared.canvas, shared: true };
  }
  const canvas = document.createElement('canvas');
  canvas.className = 'cloud-ground-canvas';
  host.appendChild(canvas);
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'default' });
  } catch (_) {
    try { host.removeChild(canvas); } catch (__) {}
    return null;
  }
  renderer.setPixelRatio(Math.min((typeof window !== 'undefined' && window.devicePixelRatio) || 1, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  try { if (typeof window !== 'undefined') window.__SUDACloudGroundGL = { renderer, canvas }; } catch (_) {}
  return { renderer, canvas, shared: true };
}

function spiderSeed(i) {
  // 결정적 의사난수 — 테스트·검증 재현성을 위해
  const s = (i * 7919 + 12345) % 100003;
  const a = (s / 100003) * Math.PI * 2;
  const r = 280 + ((i * 613) % 760);
  return { homeX: GROUND_CONFIG.spawn.x + Math.cos(a) * r, homeY: GROUND_CONFIG.spawn.y + Math.sin(a) * r, phase: i * 0.9 };
}

export function createGroundScene(host, opts = {}) {
  const made = createRenderer(host);
  if (!made) return null;
  const { renderer, canvas } = made;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#f7d9a8');
  scene.fog = new THREE.Fog('#f7d9a8', 1200, 3600);
  const camera = new THREE.PerspectiveCamera(52, 1, 2, 7000);
  const hemi = new THREE.HemisphereLight('#fff3d8', '#c98f5a', 0.95);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight('#ffe0a8', 1.35);
  sun.position.set(600, 900, 420);
  scene.add(sun);

  const W = GROUND_CONFIG.width, H = GROUND_CONFIG.height;
  const root = new THREE.Group();
  root.position.set(-W / 2, 0, -H / 2);
  scene.add(root);

  const mSand = mat('#e8b878', { roughness: 0.95 });
  const mSandDark = mat('#d09a58', { roughness: 0.95 });
  const mSandLight = mat('#f5d29a', { roughness: 0.9 });
  const mRock = mat('#b48a62', { roughness: 0.9 });
  const mCactus = mat('#4f9b6a', { roughness: 0.85 });
  const mCactusDark = mat('#3a7a52', { roughness: 0.85 });
  const mSun = mat('#fff3c4', { roughness: 0.4, emissive: '#fff0a8', emissiveDay: 0.9, emissiveNight: 0.2 });

  // 사막 지면 + 모래 언덕 + 바위 + 선인장 + 피라미드
  box(root, mSand, W, 4, H, W / 2, -2, H / 2, { receive: true });
  let seed = 20261228;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  for (let i = 0; i < 26; i += 1) {
    const dx = 180 + rnd() * (W - 360);
    const dz = 180 + rnd() * (H - 360);
    sph(root, i % 2 ? mSandDark : mSandLight, 90 + rnd() * 90, dx, 4, dz, 1.8 + rnd(), 0.24 + rnd() * 0.14, 1.4 + rnd(), { receive: true });
  }
  for (let i = 0; i < 40; i += 1) {
    const rx = 120 + rnd() * (W - 240);
    const rz = 120 + rnd() * (H - 240);
    if (Math.hypot(rx - 1500, rz - 1500) < 180) continue;
    const rr = 14 + rnd() * 26;
    sph(root, mRock, rr, rx, rr * 0.5, rz, 1.2, 0.7, 1.0, { cast: true });
  }
  for (let i = 0; i < 18; i += 1) {
    const cx = 160 + rnd() * (W - 320);
    const cz = 160 + rnd() * (H - 320);
    if (Math.hypot(cx - 1500, cz - 1500) < 220) continue;
    const ch = 90 + rnd() * 70;
    cyl(root, mCactus, 16, 20, ch, cx, ch / 2, cz, { cast: true });
    cyl(root, mCactusDark, 10, 12, 42, cx + 30, ch * 0.62, cz, { rz: -0.9, cast: true });
    cyl(root, mCactusDark, 10, 12, 36, cx - 30, ch * 0.5, cz, { rz: 0.9, cast: true });
  }
  // 피라미드 3개 (원경)
  for (const [px, pz, ph] of [[520, 520, 320], [2480, 760, 260], [2350, 2420, 380]]) {
    cone(root, mSandDark, 260, ph, px, ph / 2, pz, { cast: true });
    cone(root, mSandLight, 200, ph * 0.72, px, ph * 0.36 + 2, pz, {});
  }
  // 태양
  const sunSprite = new THREE.Sprite(glowMat('#fff0a8', 0.95).clone());
  sunSprite.position.set(-900, 1300, -2600);
  sunSprite.scale.set(900, 900, 1);
  scene.add(sunSprite);

  // 플레이어 (기본 총 — 지상 전용, 기존 아이템 무시)
  const player = buildAvatar({ v: 1, body: 'round', theme: 'sunset', eyes: 'happy', hair: 'tuft', accessory: 'none', pedestal: 'none', aura: 'none' }, AVATAR_SCALE, []);
  player.group.position.set(0, 0, 0);
  scene.add(player.group);
  const playerState = { x: GROUND_CONFIG.spawn.x, y: GROUND_CONFIG.spawn.y, yaw: 0, hp: 100, gunLevel: 1, damage: GROUND_CONFIG.basicGunDamage, range: GROUND_CONFIG.basicGunRange };
  const keys = new Set();

  // 거미 NPC 8마리 (자동 배회)
  const spiders = [];
  const spiderRoot = new THREE.Group();
  scene.add(spiderRoot);
  const mSpider = mat('#2a2338', { roughness: 0.7 });
  const mSpiderEye = mat('#ff4d5a', { roughness: 0.3, emissive: '#ff4d5a', emissiveDay: 0.9, emissiveNight: 1.4 });
  for (let i = 0; i < GROUND_CONFIG.spiders; i += 1) {
    const sd = spiderSeed(i);
    const g = new THREE.Group();
    sph(g, mSpider, 26, 0, 22, 0, 1.1, 0.8, 1.3, { cast: true });
    sph(g, mSpider, 15, 0, 22, 30, 1, 0.9, 1, { cast: true });
    sph(g, mSpiderEye, 3.6, -6, 26, 40, 1, 1, 1);
    sph(g, mSpiderEye, 3.6, 6, 26, 40, 1, 1, 1);
    const legs = [];
    for (let k = 0; k < 8; k += 1) {
      const side = k < 4 ? -1 : 1;
      const idx = k % 4;
      const lx = side * 30;
      const lz = -18 + idx * 14;
      const leg = box(g, mSpider, 44, 4, 4, lx, 16, lz, { rz: side * -0.5, cast: true });
      legs.push(leg);
    }
    g.position.set(sd.homeX - W / 2, 0, sd.homeY - H / 2);
    spiderRoot.add(g);
    spiders.push({
      id: i, group: g, legs, homeX: sd.homeX, homeY: sd.homeY,
      x: sd.homeX, y: sd.homeY, dx: sd.homeX, dy: sd.homeY,
      angle: (i * 1.7) % (Math.PI * 2), turnIn: 1.5 + (i % 3), speed: 34 + (i % 4) * 9,
      hp: GROUND_CONFIG.spiderHp, maxHp: GROUND_CONFIG.spiderHp, alive: true, respawnAt: 0, phase: sd.phase
    });
  }

  // 총알 궤적 FX
  const fx = [];
  function addTracer(fx0, fy0, fz0, tx, ty, tz) {
    const mat2 = new THREE.MeshBasicMaterial({ color: 0xfff0a0, transparent: true, opacity: 0.95, depthWrite: false, fog: false });
    const mesh = new THREE.Mesh(G.cyl(), mat2);
    const from = new THREE.Vector3(fx0, fy0, fz0);
    const to = new THREE.Vector3(tx, ty, tz);
    const dir = to.clone().sub(from);
    const len = Math.max(1, dir.length());
    mesh.position.copy(from).add(to).multiplyScalar(0.5);
    mesh.scale.set(1.6, len, 1.6);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    scene.add(mesh);
    fx.push({ mesh, ttl: 200, age: 0 });
  }

  function onSpiderKilled(sp) {
    sp.alive = false;
    sp.hp = 0;
    sp.group.visible = false;
    sp.respawnAt = performance.now() + GROUND_CONFIG.spiderRespawnMs;
    if (typeof opts.onSpiderKill === 'function') {
      try { opts.onSpiderKill(sp.id, { credit: GROUND_CONFIG.spiderCredit }); } catch (_) {}
    }
  }
  function respawnSpider(sp) {
    sp.alive = true;
    sp.hp = sp.maxHp;
    sp.x = sp.homeX; sp.y = sp.homeY; sp.dx = sp.homeX; sp.dy = sp.homeY;
    sp.group.visible = true;
  }

  // 사격 — 조준점/대상까지의 직선 상에 있는 가장 가까운 거미를 맞춥니다 (정확 판정)
  function shootAt(wx, wy, targetId) {
    const ox = playerState.x, oy = playerState.y;
    let tx = Number(wx), ty = Number(wy);
    if (targetId != null) {
      const sp = spiders.find((s) => s.id === Number(targetId));
      if (sp && sp.alive) { tx = sp.x; ty = sp.y; }
    }
    if (!Number.isFinite(tx) || !Number.isFinite(ty)) { tx = ox; ty = oy + playerState.range * 0.5; }
    let dx = tx - ox, dy = ty - oy;
    let len = Math.hypot(dx, dy);
    if (len < 1) { dx = Math.sin(playerState.yaw); dy = Math.cos(playerState.yaw); len = 1; }
    const ux = dx / len, uy = dy / len;
    const travel = Math.min(len, playerState.range);
    const ex = ox + ux * travel, ey = oy + uy * travel;
    playerState.yaw = Math.atan2(ux, uy);
    // 맞은 거미 찾기
    let hit = null; let bestT = Infinity;
    for (const sp of spiders) {
      if (!sp.alive) continue;
      const along = (sp.x - ox) * ux + (sp.y - oy) * uy;
      if (along < 0 || along > travel + 40) continue;
      const perp = Math.abs((sp.x - ox) * (-uy) + (sp.y - oy) * ux);
      if (perp <= 46 && along < bestT) { bestT = along; hit = sp; }
    }
    addTracer(ox - W / 2, 26, oy - H / 2, (hit ? hit.x : ex) - W / 2, 22, (hit ? hit.y : ey) - H / 2);
    let killed = null;
    if (hit) {
      hit.hp = Math.max(0, hit.hp - playerState.damage);
      if (hit.hp <= 0) { killed = hit.id; onSpiderKilled(hit); }
    }
    if (typeof opts.onShoot === 'function') { try { opts.onShoot({ x: Math.round(ex), y: Math.round(ey), hit: hit ? hit.id : null, killed, damage: playerState.damage }); } catch (_) {} }
    return { hit: hit ? hit.id : null, killed, hp: hit ? hit.hp : null, x: Math.round(ex), y: Math.round(ey) };
  }

  // 입력 — 터치/클릭: 그 지점으로 사격 · WASD: 이동
  function groundPoint(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -((clientY - rect.top) / rect.height) * 2 + 1;
    const ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2(nx, ny), camera);
    const o = ray.ray.origin; const d = ray.ray.direction;
    if (Math.abs(d.y) < 1e-5) return null;
    const t = -o.y / d.y;
    if (t < 0) return null;
    return { x: o.x + d.x * t + W / 2, y: o.z + d.z * t + H / 2 };
  }
  let lastShotAt = 0;
  function onPointer(ev) {
    const now = performance.now();
    if (now - lastShotAt < 260) return;
    const p = groundPoint(ev.clientX, ev.clientY);
    if (!p) return;
    lastShotAt = now;
    shootAt(p.x, p.y);
  }
  canvas.addEventListener('pointerdown', onPointer);
  const onKeyDown = (e) => {
    const k = (e.key || '').toLowerCase();
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) keys.add(k);
  };
  const onKeyUp = (e) => keys.delete((e.key || '').toLowerCase());
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  let width = 0, height = 0, raf = null, running = false, lastTs = 0, disposed = false;
  let camX = playerState.x - W / 2, camZ = playerState.y - H / 2;
  function resize() {
    if (!host) return;
    const r = host.getBoundingClientRect();
    width = Math.max(1, Math.round(r.width));
    height = Math.max(1, Math.round(r.height));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
  if (ro) ro.observe(host);

  function step(ts) {
    if (!running || disposed) return;
    const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    const t = ts / 1000;
    // 이동 (WASD)
    let mx = 0, mz = 0;
    if (keys.has('w') || keys.has('arrowup')) mz -= 1;
    if (keys.has('s') || keys.has('arrowdown')) mz += 1;
    if (keys.has('a') || keys.has('arrowleft')) mx -= 1;
    if (keys.has('d') || keys.has('arrowright')) mx += 1;
    if (mx || mz) {
      const l = Math.hypot(mx, mz) || 1;
      playerState.x = Math.max(40, Math.min(W - 40, playerState.x + (mx / l) * 190 * dt));
      playerState.y = Math.max(40, Math.min(H - 40, playerState.y + (mz / l) * 190 * dt));
      playerState.yaw = Math.atan2(mx, mz);
    }
    player.group.position.set(playerState.x - W / 2, 0, playerState.y - H / 2);
    player.group.rotation.y = playerState.yaw;
    player.tick(t, mx || mz ? 0.8 : 0, { sitting: false, dt });
    // 카메라 추적 (약간 뒤에서 내려다보기)
    const tx = playerState.x - W / 2;
    const tz = playerState.y - H / 2;
    camX += (tx - camX) * Math.min(1, dt * 5);
    camZ += (tz - camZ) * Math.min(1, dt * 5);
    camera.position.set(camX, 330, camZ + 470);
    camera.lookAt(camX, 10, camZ);
    // 거미 배회 + 다리 애니메이션 + 리스폰
    for (const sp of spiders) {
      if (!sp.alive) {
        if (ts >= sp.respawnAt) respawnSpider(sp);
        continue;
      }
      sp.turnIn -= dt;
      if (sp.turnIn <= 0) { sp.turnIn = 1.4 + Math.random() * 2.4; sp.angle += (Math.random() * 2 - 1) * 1.8; }
      // 홈 반경 380 안에서 배회
      const hx = sp.homeX, hy = sp.homeY;
      const dHome = Math.hypot(sp.x - hx, sp.y - hy);
      if (dHome > 380) sp.angle = Math.atan2(hx - sp.x, hy - sp.y);
      sp.x += Math.sin(sp.angle) * sp.speed * dt;
      sp.y += Math.cos(sp.angle) * sp.speed * dt;
      sp.x = Math.max(30, Math.min(W - 30, sp.x));
      sp.y = Math.max(30, Math.min(H - 30, sp.y));
      sp.group.position.set(sp.x - W / 2, 0, sp.y - H / 2);
      sp.group.rotation.y = sp.angle;
      for (let k = 0; k < sp.legs.length; k += 1) {
        sp.legs[k].rotation.x = Math.sin(t * 9 + sp.phase + k * 0.9) * 0.35;
      }
    }
    // FX
    for (let i = fx.length - 1; i >= 0; i -= 1) {
      const f = fx[i];
      f.age += dt * 1000;
      if (f.age >= f.ttl) {
        scene.remove(f.mesh);
        if (f.mesh.material) f.mesh.material.dispose();
        fx.splice(i, 1);
      } else {
        f.mesh.material.opacity = 0.95 * (1 - f.age / f.ttl);
      }
    }
    renderer.render(scene, camera);
    raf = requestAnimationFrame(step);
  }

  function start() {
    if (running || disposed) return;
    resize();
    running = true;
    lastTs = 0;
    raf = requestAnimationFrame(step);
  }
  function stop() { running = false; if (raf) cancelAnimationFrame(raf); raf = null; }
  function dispose() {
    disposed = true; stop();
    canvas.removeEventListener('pointerdown', onPointer);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    if (ro) ro.disconnect();
    try { renderer.setSize(1, 1, false); } catch (_) {}
    try { if (canvas.parentNode) canvas.parentNode.removeChild(canvas); } catch (_) {}
  }
  function setGun(level, damage, range) {
    playerState.gunLevel = Math.max(1, Number(level) || 1);
    if (damage != null) playerState.damage = Number(damage) || GROUND_CONFIG.basicGunDamage;
    if (range != null) playerState.range = Number(range) || GROUND_CONFIG.basicGunRange;
  }
  function resetSpiders() {
    for (const sp of spiders) respawnSpider(sp);
  }
  return {
    canvas, scene, camera, start, stop, dispose, shootAt, setGun, resetSpiders, groundPoint,
    moveTo(x, y) { playerState.x = Math.max(40, Math.min(W - 40, Number(x) || 1500)); playerState.y = Math.max(40, Math.min(H - 40, Number(y) || 1500)); },
    debug() {
      return {
        version: GROUND_VERSION, running, canvas: { w: width, h: height },
        player: { x: Math.round(playerState.x), y: Math.round(playerState.y), hp: playerState.hp, gunLevel: playerState.gunLevel, damage: playerState.damage, range: playerState.range },
        spiders: spiders.map((s) => ({ id: s.id, x: Math.round(s.x), y: Math.round(s.y), hp: s.hp, maxHp: s.maxHp, alive: s.alive, visible: s.group.visible })),
        aliveSpiders: spiders.filter((s) => s.alive).length,
        fx: fx.length, frames: renderer.info && renderer.info.render ? renderer.info.render.frame : 0
      };
    }
  };
}

// ---------------------------------------------------------------------------
// 천국 — 바닷가 · 강 · 산 · 노을이 있는 힐링 3D 공간
// ---------------------------------------------------------------------------
export function createHeavenScene(host, opts = {}) {
  const made = createRenderer(host);
  if (!made) return null;
  const { renderer, canvas } = made;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#ffb88a');
  scene.fog = new THREE.Fog('#ffc49a', 1400, 4200);
  const camera = new THREE.PerspectiveCamera(50, 1, 2, 8000);
  const hemi = new THREE.HemisphereLight('#ffe6d0', '#6a7ab0', 0.8);
  scene.add(hemi);
  const sunLight = new THREE.DirectionalLight('#ffcf9a', 1.5);
  sunLight.position.set(-700, 420, -900);
  scene.add(sunLight);
  const root = new THREE.Group();
  scene.add(root);

  const mSea = mat('#3f7bd8', { roughness: 0.15, metalness: 0.2, opacity: 0.9, transparent: true, emissive: '#ffb070', emissiveDay: 0.2, emissiveNight: 0.1 });
  const mSeaDeep = mat('#2a5ab0', { roughness: 0.2, metalness: 0.15 });
  const mSand = mat('#ffe0b0', { roughness: 0.95 });
  const mGrass = mat('#7fd68e', { roughness: 0.9 });
  const mLeaf = mat('#3f9f72', { roughness: 0.85 });
  const mTrunk = mat('#8a6a52', { roughness: 0.9 });
  const mStone = mat('#9a9ab8', { roughness: 0.8 });
  const mSnow = mat('#ffffff', { roughness: 0.5, emissive: '#ffd0a0', emissiveDay: 0.2, emissiveNight: 0.1 });
  const mWood = mat('#b8865a', { roughness: 0.85 });

  // 바다 (북쪽 -z) · 해변 모래사장 · 잔디 언덕
  box(root, mSeaDeep, 3600, 2, 1800, 0, -2, -1500, { receive: true });
  const sea = box(root, mSea, 3600, 3, 1800, 0, 0.5, -1500, { receive: true });
  box(root, mSand, 3600, 4, 520, 0, 1, -480, { receive: true });
  box(root, mGrass, 3600, 4, 1700, 0, 1, 500, { receive: true });
  // 강 — 산에서 바다로 흐르는 굽이치는 물길
  const riverPts = [[-1100, 1200], [-760, 760], [-420, 420], [-120, 120], [60, -160], [180, -420]];
  for (let i = 0; i < riverPts.length - 1; i += 1) {
    const [x0, z0] = riverPts[i];
    const [x1, z1] = riverPts[i + 1];
    const len = Math.hypot(x1 - x0, z1 - z0);
    const seg = box(root, mat('#6fc8ff', { roughness: 0.2, metalness: 0.15, opacity: 0.88, transparent: true }), 130, 2, len + 40, (x0 + x1) / 2, 3.6, (z0 + z1) / 2, {});
    seg.rotation.y = Math.atan2(x1 - x0, z1 - z0);
  }
  // 산맥 (동/서/남쪽)
  const mountains = [[-1500, 400, 620], [-1250, 900, 480], [-1650, -80, 700], [1400, 600, 560], [1700, 1100, 420], [1100, 1250, 380], [-700, 1450, 480], [300, 1500, 420], [900, 1550, 520]];
  for (const [mx, mz, mh] of mountains) {
    cone(root, mStone, 420, mh, mx, mh / 2, mz, { cast: true });
    cone(root, mSnow, 150, mh * 0.26, mx, mh * 0.87, mz, {});
  }
  // 야자수 + 벤치 + 낙서 없는 평화 표지
  function palm(x, z, s = 1) {
    cyl(root, mTrunk, 10 * s, 14 * s, 150 * s, x, 75 * s + 3, z, { cast: true });
    for (let k = 0; k < 6; k += 1) {
      const a = (k / 6) * Math.PI * 2;
      sph(root, mLeaf, 40 * s, x + Math.cos(a) * 52 * s, 158 * s + 3, z + Math.sin(a) * 52 * s, 1.4, 0.28, 0.62, { ry: a, cast: true });
    }
    sph(root, mat('#8a5a3a', { roughness: 0.8 }), 9 * s, x + 10 * s, 146 * s, z + 8 * s, 1, 1, 1);
  }
  for (const [px, pz, ps] of [[-520, -300, 1.1], [-320, -340, 0.9], [380, -280, 1.0], [620, -220, 1.2], [820, -380, 0.95], [-800, -180, 1.0], [120, -120, 0.85]]) palm(px, pz, ps);
  for (let i = 0; i < 4; i += 1) {
    const bx = -600 + i * 400;
    box(root, mWood, 130, 8, 34, bx, 26, -360, { cast: true });
    box(root, mWood, 130, 30, 8, bx, 42, -378, {});
    for (const lx of [-52, 52]) box(root, mStone, 10, 24, 30, bx + lx, 14, -360, {});
  }
  // 노을 태양 + 구름 + 반짝이는 불빛(반딧불)
  const sunSprite = new THREE.Sprite(glowMat('#ffd08a', 1).clone());
  sunSprite.position.set(-500, 320, -1900);
  sunSprite.scale.set(1100, 1100, 1);
  scene.add(sunSprite);
  const fireflies = [];
  const mFly = mat('#fff0a0', { roughness: 0.3, emissive: '#fff0a0', emissiveDay: 0.9, emissiveNight: 1.2 });
  for (let i = 0; i < 28; i += 1) {
    const fx = -1200 + Math.random() * 2400;
    const fz = -300 + Math.random() * 1400;
    const fy = 40 + Math.random() * 160;
    sph(root, mFly, 4.2, fx, fy, fz, 1, 1, 1);
    fireflies.push({ x: fx, y: fy, z: fz, ph: Math.random() * 6.28 });
  }
  // 중앙 힐링 라운지 — 등받이 소파 원형 배치 (구름 도시와 다른 고요한 풍경)
  cyl(root, mWood, 120, 130, 14, 0, 10, 300, {});
  torus(root, mat('#ffd76a', { roughness: 0.4, emissive: '#ffd76a', emissiveDay: 0.4, emissiveNight: 0.8 }), 128, 5, 0, 18, 300, { rx: Math.PI / 2, radial: 8, tubular: 36 });
  const lbl = makeLabelSprite('천국 · 바닷가 · 강 · 산 · 노을', { scaleH: 70, w: 620, h: 112, bg: 'rgba(255,248,236,0.95)', fg: '#7a3a1f', border: '#ffb070' });
  lbl.position.set(0, 300, 300);
  root.add(lbl);
  // 구름 몇 점
  const mCloud = mat('#ffffff', { roughness: 0.95, opacity: 0.85, transparent: true });
  for (const [cx, cy, cz, cs] of [[-900, 520, -900, 1.4], [700, 600, -1200, 1.8], [1200, 480, -600, 1.2], [-300, 680, -1500, 1.6]]) {
    sph(root, mCloud, 110 * cs, cx, cy, cz, 1.7, 0.5, 1.2);
  }

  let width = 0, height = 0, raf = null, running = false, lastTs = 0, disposed = false;
  function resize() {
    if (!host) return;
    const r = host.getBoundingClientRect();
    width = Math.max(1, Math.round(r.width));
    height = Math.max(1, Math.round(r.height));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
  if (ro) ro.observe(host);
  function step(ts) {
    if (!running || disposed) return;
    const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    const t = ts / 1000;
    // 천천히 도는 힐링 카메라
    const a = t * 0.07;
    camera.position.set(Math.sin(a) * 1150, 430 + Math.sin(t * 0.3) * 24, Math.cos(a) * 1150 + 120);
    camera.lookAt(0, 60, -100);
    sea.position.y = 0.5 + Math.sin(t * 0.9) * 1.2;
    for (const f of fireflies) {
      f.meshY = undefined;
    }
    root.traverse((o) => { if (o.isMesh && o.material && o.material === mFly && o.position.y < 220) o.position.y += Math.sin(t * 2 + o.position.x * 0.01) * 0.12; });
    renderer.render(scene, camera);
    raf = requestAnimationFrame(step);
  }
  function start() { if (running || disposed) return; resize(); running = true; lastTs = 0; raf = requestAnimationFrame(step); }
  function stop() { running = false; if (raf) cancelAnimationFrame(raf); raf = null; }
  function dispose() {
    disposed = true; stop();
    if (ro) ro.disconnect();
    try { renderer.setSize(1, 1, false); } catch (_) {}
    try { if (canvas.parentNode) canvas.parentNode.removeChild(canvas); } catch (_) {}
  }
  return {
    canvas, scene, camera, start, stop, dispose,
    debug() {
      return { version: GROUND_VERSION, zone: 'heaven', running, canvas: { w: width, h: height }, beaches: 1, rivers: 1, mountains: mountains.length, sunset: Boolean(sunSprite), labels: ['천국 · 바닷가 · 강 · 산 · 노을'] };
    }
  };
}

try {
  if (typeof window !== 'undefined') {
    window.SUDACloudGround = {
      version: GROUND_VERSION, GROUND_CONFIG, HEAVEN_CONFIG, createGroundScene, createHeavenScene, spiderSeed
    };
    window.dispatchEvent(new CustomEvent('sudabang:cloudground-ready', { detail: window.SUDACloudGround }));
  }
} catch (_) {}
