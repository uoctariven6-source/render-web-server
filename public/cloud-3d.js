// 수다방 v4.4.1 · 구름 도시 3D (Cloud City 3D) — Three.js r169 (vendored, no CDN)
// - v4.4.1: 화면 기준 조이스틱/WASD 이동 — 현재 3D 카메라의 수평 전방(forward = camera -> target XZ 정규화)과
//   우측(right = forward × up) 벡터로 화면 입력을 월드 (dx, dz)로 변환 (cameraBasis · screenDirToWorld · debug.camera.forward/right)
// - v4.4.0: 6층 천상 궁전 · 6층 전용 스킨 3D(황금 기사 갑옷·다이아몬드 프리즘·은하수 황제 로브) · 귀족 금고/경찰 NPC(레벨·HP 바)
//   포물선 점프 애니메이션 · 방향(회전) 지정 setFacing · 차량 모델별 속도 버프(440/540/720/920)
// ---------------------------------------------------------------------------
// - v4.3.0: 2층 이상 무기 매장(19번째 장소) · 무기 3D 모델(손 장착/전투기 탑승) · 총알 궤적/폭발/미사일 이펙트
//   2층 이상 어디서나 자유 전투 · 1층은 결투장 무대 안에서만 맨손 전투
//   내 아바타 클릭으로 아바타 꾸미기 모달을 열지 않음(전용 버튼만) · pick() 의자/시설 우선순위 정리
// - v4.2.0: 구름 결투장(18번째 장소) 전투 — 주먹 공격 모션 · 피격/타격 이펙트 · KO 쓰러짐 포즈
//   참가자 hp/ko/attackAt/hitAt 동기화 · debug 에 arena/fight 상태 노출
// - v4.1.0: 구름 도박장(돌림판 라운지) 17번째 장소 — 중앙 돌림판 테이블 · 6석 · 회전 휠
//   + 업무용 의자에 앉았을 때 3D 타이핑(업무) 모션 + 머리 위 "업무 중" 상태 배지
// - v4.0.2: 장소명 가독성 강화 — 16개 장소 + 중앙 광장·엘리베이터 공중 장소명 표지판
//   (2x DPI 캔버스 · 굵은 폰트 · 높은 대비 · scaleH 64~76 · depthTest off · 지붕 위 높이) + 미니맵/확장 지도
// - v4.0.1: 모바일 WebGL2 안정화 — 안전한 컨텍스트 속성 재시도, 모바일 안전 프로파일
//   (antialias:false · pixelRatio<=1.5 · 그림자 512), 지원 확인 시 강제 loseContext 제거
// - 6000×3800 월드 좌표(서버와 동일) → Three.js XZ 평면 (X = wx - 3000, Z = wy - 1900, Y = 위)
// - 5개 층(1~5층)의 도시: 현재 층만 풀 3D로 렌더링, 위/아래 층은 아득한 구름·도시 실루엣으로
//   수직 입체감을 표현합니다. 층마다 하늘·색감·건축 분위기가 달라집니다.
// - 사람형 3D 아바타(걷기 팔·다리 스윙 / 의자 앉기 / 차량 운전) + 3D 차량
// - 실제로 앉을 수 있는 좌석(seat), 클릭·근접 상호작용 지점(interact)을 world.pick /
//   nearestSeat / nearestInteract 로 노출 → app.js HUD 가 사용
// - WebGL 미지원 환경에서는 window.SUDACloud3D.available = false → 2D 폴백
import { THREE, G, mat, glowMat, setEmissiveMix, blobShadowTexture, makeLabelSprite, sph, box, cyl, cone, torus, octa, Batcher, EMISSIVE } from '/cloud-kit.js';
import { buildAvatar, buildVehicle, buildWeapon, WEAPON_SPECS, SKIN_SPECS, AVATAR_SCALE, AVATAR_HEIGHT, AVATAR_HIP_WORLD, VEHICLE_SEAT_HEIGHT, normalizeAvatarCfg } from '/cloud-avatar.js';
import { buildFloorCity, buildHouseInterior, HOUSE_ROOM, FLOOR_PALETTES, FLOOR_JOBS, CITY_SPOTS, CITY_CENTER, CITY_BLOCKS, CITY_BLOCKS_6F, CITY_BLOCKS_7F, CITY_BLOCKS_8F, DOOM_SPOT, ROYALE_SPOT, VAULT_SLOTS, HOUSE_KINDS, WORLD_W, WORLD_H, ARENA, WEAPON_SHOP } from '/cloud-city.js';

// v5.0.0: 차량 모델별 이동 속도 버프 · 점프 상수
const VEHICLE_SPEEDS = { compact: 440, sedan: 540, sports: 720, cloud_convertible: 920 };
const JUMP_MS = 650;
const JUMP_HEIGHT = 58;
const MAX_FLOORS = 8;

const VERSION = '5.0.1';
export { buildAvatar };

// ---------------------------------------------------------------------------
// v4.0.1: WebGL2 컨텍스트 안전 생성 · 모바일 안전 프로파일
// ---------------------------------------------------------------------------
function detectMobile() {
  try {
    if (typeof window === 'undefined') return false;
    const w = Number(window.innerWidth) || 0;
    const coarse = typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
    const touch = typeof navigator !== 'undefined' && ((Number(navigator.maxTouchPoints) || 0) > 0 || 'ontouchstart' in window);
    return (w > 0 && w <= 900) || coarse || touch;
  } catch (_) {
    return false;
  }
}

// 여러 속성 조합으로 getContext('webgl2')를 순서대로 시도합니다. 각 시도는 새 캔버스로 합니다.
// (안드로이드 WebView/GPU에 따라 antialias+high-performance 조합이 실패하거나 즉시 OOM이 나므로
//  실패하면 더 가벼운 속성으로 내려갑니다.)
function createGL2(mobile, alpha = false) {
  const base = {
    alpha: Boolean(alpha), depth: true, stencil: false, premultipliedAlpha: false,
    preserveDrawingBuffer: false, failIfMajorPerformanceCaveat: false
  };
  const tries = mobile
    ? [
        { ...base, antialias: false, powerPreference: 'default' },
        { ...base, antialias: false },
        { alpha: Boolean(alpha), depth: true }
      ]
    : [
        { ...base, antialias: true, powerPreference: 'high-performance' },
        { ...base, antialias: false, powerPreference: 'default' },
        { alpha: Boolean(alpha), depth: true }
      ];
  for (const attrs of tries) {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl2', attrs);
      if (gl) return { canvas, gl, attrs, mobile, antialias: Boolean(attrs.antialias) };
    } catch (_) { /* try next attribute set */ }
  }
  return null;
}

// 지원 확인용으로 만든 컨텍스트는 강제 loseContext() 하지 않고 보관했다가 첫 3D 월드에 그대로 재사용합니다.
// (일부 안드로이드 GPU/WebView는 새 컨텍스트에 곧바로 loseContext()를 부르면 GPU 프로세스가 리셋되어
//  바로 다음 getContext('webgl2')가 실패합니다 — v4.0.0 모바일 2D 폴백의 원인 중 하나.)
let probeCtx = null;
function takeProbe(mobile) {
  if (probeCtx && probeCtx.mobile === mobile) {
    const p = probeCtx;
    probeCtx = null;
    return p;
  }
  return null;
}
function redetectWebGL2() {
  if (probeCtx) return true;
  try {
    probeCtx = createGL2(detectMobile(), false);
    return Boolean(probeCtx);
  } catch (_) {
    probeCtx = null;
    return false;
  }
}

const NIGHT = {
  skyTop: new THREE.Color('#070d26'), skyMid: new THREE.Color('#131c46'), skyBot: new THREE.Color('#2c2358'),
  fog: new THREE.Color('#12183e'), fogNear: 2300, fogFar: 7400,
  hemiSky: new THREE.Color('#5a6ac0'), hemiGround: new THREE.Color('#1d1a3c'), hemiI: 0.38,
  key: new THREE.Color('#a9bcff'), keyI: 0.95, keyPos: [-520, 700, -260],
  fill: new THREE.Color('#3c4c9c'), fillI: 0.25, rim: new THREE.Color('#ffc27a'), rimI: 0.32,
  exposure: 0.92, stars: 1, sun: 0, moon: 1
};
const _c1 = new THREE.Color();
const _c2 = new THREE.Color();
const COL = (h) => new THREE.Color(h);

function makeLightRig(scene, { shadows = true, mobile = false } = {}) {
  const hemi = new THREE.HemisphereLight(0xffffff, 0xffd7c2, 1.05);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xfff2dc, 2.5);
  key.position.set(520, 760, 420);
  if (shadows) {
    key.castShadow = true;
    const size = mobile ? 512 : 1024;
    key.shadow.mapSize.set(size, size);
    key.shadow.camera.left = -860;
    key.shadow.camera.right = 860;
    key.shadow.camera.top = 780;
    key.shadow.camera.bottom = -780;
    key.shadow.camera.near = 60;
    key.shadow.camera.far = 3200;
    key.shadow.bias = -0.0009;
    key.shadow.normalBias = 0.9;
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
    hemi, key, fill, rim, keyPos: [520, 760, 420],
    follow(tx, tz) {
      key.position.set(this.keyPos[0] + tx, this.keyPos[1], this.keyPos[2] + tz);
      if (key.target) { key.target.position.set(tx, 0, tz); key.target.updateMatrixWorld(); }
    },
    apply(palette, mix) {
      const d = palette, n = NIGHT;
      hemi.color.copy(_c1.set(d.hemiSky)).lerp(_c2.copy(n.hemiSky), mix);
      hemi.groundColor.copy(_c1.set(d.hemiGround)).lerp(_c2.copy(n.hemiGround), mix);
      hemi.intensity = d.hemiI + (n.hemiI - d.hemiI) * mix;
      key.color.copy(_c1.set(d.key)).lerp(_c2.copy(n.key), mix);
      key.intensity = d.keyI + (n.keyI - d.keyI) * mix;
      const kp = [0, 1, 2].map((i) => d.keyPos[i] + (n.keyPos[i] - d.keyPos[i]) * mix);
      this.keyPos = kp;
      fill.color.copy(_c1.set(d.fill)).lerp(_c2.copy(n.fill), mix);
      fill.intensity = d.fillI + (n.fillI - d.fillI) * mix;
      fill.position.set(-520, 320, 280);
      rim.color.copy(_c1.set(d.rim)).lerp(_c2.copy(n.rim), mix);
      rim.intensity = d.rimI + (n.rimI - d.rimI) * mix;
      rim.position.set(-60, 280, -700);
    }
  };
  return api;
}

// ---------------------------------------------------------------------------
// World (main 3D cloud city scene)
// ---------------------------------------------------------------------------
const DEFAULT_CAM = { theta: 0, phi: 1.0, radiusDesktop: 780, radiusMobile: 860, minRadius: 220, maxRadius: 5000 };

function createWorld(container) {
  if (!container) return null;
  const mobile = detectMobile();
  const maxDpr = mobile ? 1.5 : 2;
  let renderer;
  let canvas;
  let antialias = false;
  let acquired = null;
  try {
    acquired = takeProbe(mobile) || createGL2(mobile, false);
    if (!acquired) return null;
    canvas = acquired.canvas;
    const gl = acquired.gl;
    antialias = Boolean(acquired.attrs && acquired.attrs.antialias);
    renderer = new THREE.WebGLRenderer({
      canvas, context: gl, antialias, alpha: false, depth: true, stencil: false,
      powerPreference: (acquired.attrs && acquired.attrs.powerPreference) || 'default'
    });
  } catch (err) {
    if (acquired && !probeCtx) probeCtx = acquired;
    return null;
  }
  if (!renderer || !renderer.getContext()) return null;
  try { if (typeof window !== 'undefined' && window.SUDACloud3D) window.SUDACloud3D.available = true; } catch (_) {}
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.setPixelRatio(Math.min((typeof window !== 'undefined' && window.devicePixelRatio) || 1, maxDpr));
  renderer.setClearColor(0xd9ecff, 1);

  let disposed = false;
  canvas = renderer.domElement;
  canvas.className = 'cloud-3d-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.addEventListener('webglcontextlost', (event) => {
    if (disposed) return;
    event.preventDefault();
    try {
      const gl = renderer.getContext();
      const ext = gl && typeof gl.getExtension === 'function' ? gl.getExtension('WEBGL_lose_context') : null;
      if (ext && typeof ext.restoreContext === 'function') {
        window.setTimeout(() => {
          if (disposed) return;
          try { if (gl.isContextLost()) ext.restoreContext(); } catch (_) {}
        }, 350);
      }
    } catch (_) {}
  }, false);
  canvas.addEventListener('webglcontextrestored', () => {
    try {
      // 복구된 뒤에는 한 단계 가볍게(해상도 상한) 다시 그려 재발을 줄입니다.
      if (mobile && renderer.getPixelRatio() > 1.25) renderer.setPixelRatio(1.25);
      if (width && height) renderer.setSize(width, height, false);
      renderer.shadowMap.needsUpdate = true;
    } catch (_) {}
  }, false);
  container.insertBefore(canvas, container.firstChild);

  let width = 0, height = 0;
  let camTouched = false;
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xc4e2ff, 2600, 8200);
  const camera = new THREE.PerspectiveCamera(45, 1, 4, 15000);
  camera.position.set(0, 420, 700);
  camera.lookAt(0, 40, 0);

  // Sky dome
  const skyUniforms = {
    cTop: { value: COL(FLOOR_PALETTES[1].skyTop) },
    cMid: { value: COL(FLOOR_PALETTES[1].skyMid) },
    cBot: { value: COL(FLOOR_PALETTES[1].skyBot) }
  };
  const skyMat = new THREE.ShaderMaterial({
    uniforms: skyUniforms, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `varying vec3 vDir; uniform vec3 cTop; uniform vec3 cMid; uniform vec3 cBot;
      void main(){
        float h = vDir.y;
        vec3 col = h >= 0.0 ? mix(cMid, cTop, pow(clamp(h, 0.0, 1.0), 0.62)) : mix(cMid, cBot, pow(clamp(-h * 1.6, 0.0, 1.0), 0.6));
        gl_FragColor = vec4(col, 1.0);
      }`
  });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(8200, 32, 20), skyMat);
  skyDome.renderOrder = -10;
  scene.add(skyDome);

  // starfield
  const starGeo = new THREE.BufferGeometry();
  {
    const pts = [];
    let seed = 1234567;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    for (let i = 0; i < 620; i += 1) {
      const th = rnd() * Math.PI * 2;
      const ph = Math.acos(rnd() * 0.95);
      const r = 7000;
      pts.push(Math.sin(ph) * Math.cos(th) * r, Math.cos(ph) * r, Math.sin(ph) * Math.sin(th) * r);
    }
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  }
  const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 20, sizeAttenuation: true, transparent: true, opacity: 0, depthWrite: false, fog: false });
  const starPoints = new THREE.Points(starGeo, starMat);
  starPoints.renderOrder = -9;
  scene.add(starPoints);

  // sun & moon glow sprites in the sky
  const sunSprite = new THREE.Sprite(glowMat('#fff3c4', 1).clone());
  sunSprite.material.opacity = 0; sunSprite.scale.set(1500, 1500, 1); sunSprite.position.set(-2600, 1900, -6200); sunSprite.renderOrder = -8;
  scene.add(sunSprite);
  const moonSprite = new THREE.Sprite(glowMat('#dfe8ff', 1).clone());
  moonSprite.material.opacity = 0; moonSprite.scale.set(1100, 1100, 1); moonSprite.position.set(2400, 1700, -6000); moonSprite.renderOrder = -8;
  scene.add(moonSprite);

  const rig = makeLightRig(scene, { shadows: true, mobile });
  rig.apply(FLOOR_PALETTES[1], 0);

  // blob shadow plane per avatar (pooled material)
  const shadowGeo = G.plane();
  const shadowMat = new THREE.MeshBasicMaterial({ map: blobShadowTexture(), transparent: true, depthWrite: false, opacity: 0.82 });
  const avatars = new Map(); // id -> record
  // v4.3.0: 무기 전투 이펙트(총알 궤적 · 폭발 · 미사일) — 잠시 보였다 사라지는 목록
  const fxList = [];
  let fxCount = 0;
  let lastFx = null;
  const avatarRoot = new THREE.Group();
  scene.add(avatarRoot);

  // v5.0.0: 1인칭(FPS) 시점 — 총(원거리 무기)을 들면 기본 1인칭 · 크로스헤어(앱 DOM) · 총기 뷰모델 · 조준선
  // v5.0.1: 1인칭은 독립적인 시선 각도(fpsYaw/fpsPitch)를 사용 — 이동(조이스틱/WASD)이 시선을 덮어쓰지 않고,
  //   시선 회전은 오직 화면 드래그(lookBy)나 조준(setFacing)으로만 바뀝니다. 시야(FOV)도 1인칭에서 넓게.
  let firstPerson = false;
  let fpsActiveNow = false;
  let fpsYaw = 0;
  let fpsPitch = -0.04;
  const FPS_FOV = 80;
  const TPS_FOV = 45;
  const FPS_PITCH_DEFAULT = -0.04;
  const FPS_PITCH_MIN = -1.05;
  const FPS_PITCH_MAX = 1.05;
  let viewModel = null;
  let viewModelWeaponId = null;
  const aimLine = (() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0], 3));
    const mm = new THREE.LineBasicMaterial({ color: 0xff5a5a, transparent: true, opacity: 0.88, depthWrite: false, fog: false });
    const line = new THREE.Line(geo, mm);
    line.frustumCulled = false;
    line.visible = false;
    line.renderOrder = 23;
    scene.add(line);
    const ring = new THREE.Mesh(G.torus(1, 0.08, 6, 24), new THREE.MeshBasicMaterial({ color: 0xff5a5a, transparent: true, opacity: 0.9, depthWrite: false, fog: false }));
    ring.rotation.x = -Math.PI / 2;
    ring.visible = false;
    ring.renderOrder = 23;
    scene.add(ring);
    return { line, ring, target: null, range: 0 };
  })();
  function isGunWeaponId(id) {
    const sp = id ? WEAPON_SPECS[id] : null;
    return Boolean(sp && (sp.kind === 'ranged' || sp.kind === 'launcher' || sp.kind === 'jet' || sp.kind === 'tank'));
  }
  function setFirstPerson(on) {
    firstPerson = Boolean(on);
    if (!firstPerson) fpsActiveNow = false;
    return firstPerson;
  }
  function toggleFirstPerson() { return setFirstPerson(!firstPerson); }
  // v5.0.1: 1인칭 시선 회전 — 화면 드래그(포인터) 전용. fpsYaw 는 좌우 시선, fpsPitch 는 위아래 시선.
  function lookBy(dxPx, dyPx) {
    if (!fpsActiveNow) return null;
    const dx = Number(dxPx) || 0;
    const dy = Number(dyPx) || 0;
    fpsYaw -= dx * 0.0052;
    while (fpsYaw > Math.PI) fpsYaw -= Math.PI * 2;
    while (fpsYaw < -Math.PI) fpsYaw += Math.PI * 2;
    fpsPitch = Math.max(FPS_PITCH_MIN, Math.min(FPS_PITCH_MAX, fpsPitch - dy * 0.0042));
    return { yaw: fpsYaw, pitch: fpsPitch };
  }
  function getLook() {
    return { yaw: fpsYaw, pitch: fpsPitch, active: Boolean(fpsActiveNow), fov: camera.fov };
  }
  function setAimTarget(wx, wy, range) {
    if (wx == null || wy == null || !Number.isFinite(Number(wx)) || !Number.isFinite(Number(wy))) { aimLine.target = null; return; }
    aimLine.target = { x: Number(wx), y: Number(wy) };
    aimLine.range = Number(range) || 0;
  }
  // 화면 좌표(터치/클릭) → 바닥 월드 좌표 (3D 피킹 + y=0 평면 폴백)
  function groundPointAt(clientX, clientY) {
    const rect = container.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -((clientY - rect.top) / rect.height) * 2 + 1;
    if (!raycaster) { raycaster = new THREE.Raycaster(); pointerNdc = new THREE.Vector2(); }
    pointerNdc.set(nx, ny);
    raycaster.setFromCamera(pointerNdc, camera);
    if (village && village.pickables) {
      const hits = raycaster.intersectObjects(village.pickables, false);
      if (hits.length) return { x: hits[0].point.x + WORLD_W / 2, y: hits[0].point.z + WORLD_H / 2, y3: hits[0].point.y };
    }
    const o = raycaster.ray.origin;
    const d = raycaster.ray.direction;
    if (Math.abs(d.y) < 1e-5) return null;
    const t = -o.y / d.y;
    if (t < 0) return null;
    const px = o.x + d.x * t;
    const pz = o.z + d.z * t;
    return { x: Math.max(70, Math.min(WORLD_W - 70, px + WORLD_W / 2)), y: Math.max(90, Math.min(WORLD_H - 70, pz + WORLD_H / 2)), y3: 0 };
  }
  // 1인칭일 때 화면 중앙(크로스헤어)이 가리키는 바닥 지점 → 조준점
  function centerAimPoint(rangeHint) {
    if (!width || !height) return null;
    const o = camera.position;
    const dir = new THREE.Vector3();
    camera.getWorldDirection(dir);
    const maxD = Number(rangeHint) || 800;
    const horiz = Math.hypot(dir.x, dir.z) || 1;
    // 눈높이에서 지면(y=0)까지의 거리
    let dist = maxD;
    if (dir.y < -0.01) dist = Math.min(maxD, -o.y / dir.y);
    const px = o.x + dir.x * dist;
    const pz = o.z + dir.z * dist;
    return {
      x: Math.max(70, Math.min(WORLD_W - 70, (dir.y < -0.01 ? px : o.x + (dir.x / horiz) * maxD) + WORLD_W / 2)),
      y: Math.max(90, Math.min(WORLD_H - 70, (dir.y < -0.01 ? pz : o.z + (dir.z / horiz) * maxD) + WORLD_H / 2))
    };
  }
  function updateViewModel(rec) {
    const wantId = rec && rec.weapon && isGunWeaponId(rec.weapon) ? rec.weapon : null;
    if (wantId !== viewModelWeaponId) {
      if (viewModel) { scene.remove(viewModel); viewModel = null; }
      viewModelWeaponId = wantId;
      if (wantId) {
        const holder = new THREE.Group();
        const w = buildWeapon(wantId, 1);
        w.group.rotation.y = Math.PI; // +Z 총구 → -Z(화면 앞)
        w.group.position.set(0, 0, 0);
        holder.add(w.group);
        // v5.0.1: 넓어진 1인칭 시야(FOV 80)에서도 시야를 가리지 않도록 오른쪽 아래로 살짝 내립니다.
        holder.position.set(12, -11, -58);
        holder.rotation.set(0.02, -0.08, 0.03);
        viewModel = new THREE.Group();
        viewModel.add(holder);
        viewModel.visible = false;
        scene.add(viewModel);
      }
    }
    if (!viewModel) return;
    const on = Boolean(firstPerson && wantId);
    viewModel.visible = on;
    if (on) {
      viewModel.position.copy(camera.position);
      viewModel.quaternion.copy(camera.quaternion);
      // 공격/이동 시 살짝 흔들리는 반동
      const bob = rec.speed > 0.05 ? Math.sin(((typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000) * 9) * 1.1 * rec.speed : 0;
      viewModel.children[0].position.set(12 + bob * 0.6, -11 + Math.abs(bob), -58);
    }
  }
  // v4.4.0: 귀족 금고 · 경찰 NPC (서버 상태로 동적 갱신) · 점프/피격 이펙트
  const vaultRoot = new THREE.Group();
  vaultRoot.name = 'cloud-vault-runtime';
  scene.add(vaultRoot);
  const vaultState = new Map(); // ownerId -> public vault
  const vaultPoliceRecs = new Map(); // `${ownerId}:${index}` -> { group, hpSprite, ... }
  const vaultPoliceHitAt = new Map(); // v4.4.0: 피격 시각을 재빌드 후에도 유지
  let lastVaultHit = null;
  let vaultPoliceCount = 0;
  // v4.4.0: 집(하우스) 프라이빗 실내 — 도시 대신 실내 방을 렌더링합니다.
  let inHouse = false;
  let houseInfo = null;
  let houseGroup = null;
  let cityFloor = 1;
  let housePrevVillage = null;
  let housePrevLayers = null;

  // ---- floor city management ------------------------------------------------
  let floor = 1;
  let village = null;
  let seatMap = new Map();
  let layersGroup = null;
  const layerCloudMat = mat('#ffffff', { roughness: 1, opacity: 0.45, transparent: true, depthWrite: false });

  let layerMetas = [];
  function buildLayers(f) {
    const g = new THREE.Group();
    g.name = 'vertical-city-layers';
    layerMetas = [];
    for (let k = 1; k <= MAX_FLOORS; k += 1) {
      if (k === f) continue;
      if (k >= 6 && f < 6) continue;
      if (f >= 6 && k >= 6 && k !== f) continue;
      // 6층 이상은 무거운 도시 + 실내(집)까지 있어 저사양 GPU 보호를 위해 아래 실루엣을 가까운 2개 층만 그립니다.
      if (f === 6 && (k < 4)) continue;
      if (f >= 6 && k < f - 2) continue;
      const sub = new THREE.Group();
      sub.name = `city-layer-${k}`;
      const batch = new Batcher();
      const dy = (k - f) * 340;
      const pal = FLOOR_PALETTES[k];
      const above = k > f;
      const slabMat = mat(pal.block, { roughness: 1, opacity: above ? 0.3 : 0.3, transparent: true, depthWrite: false });
      const bodyMat = mat(pal.roof, { roughness: 0.9, opacity: above ? 0.32 : 0.24, transparent: true, depthWrite: false });
      if (above) {
        // 위층은 가운데가 트인 테두리 링으로만 표현합니다. (기본 시점에서는 실루엣, 줌아웃 시에는 프레임에서 숨김)
        batch.box(slabMat, 5600, 20, 620, 0, dy - 24, -1390);
        batch.box(slabMat, 5600, 20, 620, 0, dy - 24, 1390);
        batch.box(slabMat, 840, 20, 2160, -2380, dy - 24, 0);
        batch.box(slabMat, 840, 20, 2160, 2380, dy - 24, 0);
        for (let i = 0; i < 12; i += 1) {
          const ring = i % 4;
          const bx = ring === 0 ? -2250 + ((i * 977) % 4500) : (ring === 1 ? 2500 : (ring === 2 ? -2500 : -2250 + ((i * 977) % 4500)));
          const bz = ring === 0 ? -1450 : (ring === 1 ? -1300 + ((i * 613) % 2600) : (ring === 2 ? -1300 + ((i * 613) % 2600) : 1450));
          const bh = 150 + ((i * 137) % 260);
          batch.box(bodyMat, 230 + (i % 3) * 90, bh, 230 + (i % 2) * 90, bx, dy + bh / 2, bz);
        }
        for (const [cx, cz] of [[-2550, -1350], [2550, 1350], [-2550, 1350], [2550, -1350]]) {
          batch.sph(layerCloudMat, 340, cx, dy - 70, cz, 1.5, 0.4, 1.5);
        }
      } else {
        batch.box(slabMat, 5600, 20, 3400, 0, dy - 24, 0);
        for (let i = 0; i < 12; i += 1) {
          const bx = -2250 + ((i * 977) % 4500);
          const bz = -1250 + ((i * 613) % 2500);
          const bh = 150 + ((i * 137) % 260);
          batch.box(bodyMat, 230 + (i % 3) * 90, bh, 230 + (i % 2) * 90, bx, dy + bh / 2, bz);
        }
        for (const [cx, cz] of [[-2600, -800], [2200, 1200], [600, -1500], [-1400, 1300]]) {
          batch.sph(layerCloudMat, 340, cx, dy - 70, cz, 1.5, 0.4, 1.5);
        }
      }
      batch.build(sub, { castShadow: false });
      sub.traverse((o) => { if (o.isMesh) o.renderOrder = -2; });
      g.add(sub);
      layerMetas.push({ group: sub, k, above });
    }
    return g;
  }

  // v5.0.0: 이전 층 그룹 정리 — 공유 지오메트리·재질(userData.shared)은 건드리지 않고, 층에서만 만든 고유분만 dispose 합니다. (모바일 WebGL 메모리 관리)
  function disposeGroupNonShared(grp) {
    if (!grp) return 0;
    let disposed = 0;
    const seenGeo = new Set();
    const seenMat = new Set();
    grp.traverse((o) => {
      if (!o || !o.isMesh) return;
      const geos = Array.isArray(o.geometry) ? o.geometry : [o.geometry];
      for (const g2 of geos) {
        if (g2 && !(g2.userData && g2.userData.shared) && !seenGeo.has(g2)) { seenGeo.add(g2); try { g2.dispose(); disposed += 1; } catch (_) {} }
      }
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of mats) {
        if (m && !(m.userData && m.userData.shared) && !seenMat.has(m)) { seenMat.add(m); try { m.dispose(); disposed += 1; } catch (_) {} }
      }
    });
    return disposed;
  }

  function setFloor(f) {
    const nf = Math.max(1, Math.min(MAX_FLOORS, Math.floor(Number(f) || 1)));
    if (inHouse) {
      // v4.4.0: 집 실내에서 층을 옮기면 도시 그룹을 복원한 뒤 정상적으로 층을 다시 그립니다.
      if (houseGroup) { scene.remove(houseGroup.group); disposeGroupNonShared(houseGroup.group); }
      houseGroup = null; inHouse = false; houseInfo = null;
      village = housePrevVillage; layersGroup = housePrevLayers;
      housePrevVillage = null; housePrevLayers = null;
      if (village) village.group.visible = true;
      if (layersGroup) layersGroup.visible = true;
    }
    if (village && nf === floor) { cityFloor = nf; if (!seatMap) seatMap = new Map(village.seats.map((s) => [s.id, s])); return village; }
    // v5.0.0: 층을 옮길 때 이전 층 그룹을 제거하고 고유 지오메트리·재질을 정리합니다.
    if (village) { scene.remove(village.group); disposeGroupNonShared(village.group); }
    if (layersGroup) { scene.remove(layersGroup); disposeGroupNonShared(layersGroup); }
    floor = nf;
    cityFloor = nf;
    village = buildFloorCity(floor);
    scene.add(village.group);
    layersGroup = buildLayers(floor);
    scene.add(layersGroup);
    seatMap = new Map(village.seats.map((s) => [s.id, s]));
    try { renderer.compile(scene, camera); } catch (_) {}
    try { renderer.shadowMap.needsUpdate = true; } catch (_) {}
    return village;
  }
  setFloor(1);

  // orbit camera state
  const cam = {
    theta: 0, phi: DEFAULT_CAM.phi, radius: DEFAULT_CAM.radiusDesktop,
    tTheta: 0, tPhi: DEFAULT_CAM.phi, tRadius: DEFAULT_CAM.radiusDesktop,
    tx: 0, ty: 52, tz: 0, ttx: 0, tty: 52, ttz: 0,
    recentering: false
  };
  let themeMix = (typeof document !== 'undefined' && document.documentElement.classList.contains('dark')) ? 1 : 0;
  let lastRenderMs = 0;
  let frameCount = 0;
  let raycaster = null;
  let pointerNdc = null;
  let adaptLastTs = 0;
  let slowFrames = 0;
  let adaptLevel = 0;
  const basePixelRatio = Math.min((typeof window !== 'undefined' && window.devicePixelRatio) || 1, maxDpr);

  function defaultRadius() { return width > 0 && width <= 720 ? DEFAULT_CAM.radiusMobile : DEFAULT_CAM.radiusDesktop; }

  function resize(w, h) {
    if (!w || !h) return;
    width = Math.round(w);
    height = Math.round(h);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    if (!camTouched) {
      const dr = defaultRadius();
      if (Math.abs(cam.tRadius - dr) > 1) {
        cam.tRadius = dr;
        if (frameCount === 0) cam.radius = dr;
      }
    }
  }

  // ---- avatar management ------------------------------------------------------
  function normWeaponId(id) {
    return (typeof id === 'string' && WEAPON_SPECS[id]) ? id : null;
  }

  function normSkinId(id) {
    return (typeof id === 'string' && SKIN_SPECS[id]) ? id : null;
  }

  function makeRec(p, isMe) {
    const cfg = normalizeAvatarCfg(p.cloudAvatar || null);
    const accessories = Array.isArray(p.accessories) ? p.accessories.slice() : [];
    const weapon = normWeaponId(p.weapon);
    const skin = normSkinId(p.skin);
    const av = buildAvatar(cfg, AVATAR_SCALE, accessories, weapon && weapon !== 'cloud_jet' ? weapon : null, skin);
    avatarRoot.add(av.group);
    const sh = new THREE.Mesh(shadowGeo, shadowMat.clone());
    sh.rotation.x = -Math.PI / 2;
    sh.scale.set(60 * AVATAR_SCALE, 42 * AVATAR_SCALE, 1);
    sh.renderOrder = 1;
    scene.add(sh);
    const rec = {
      id: p.id, avatar: av, shadow: sh, cfg, accessories, weapon, skin, cfgKey: JSON.stringify([cfg, accessories, weapon, skin]),
      wx: Number(p.x) || CITY_CENTER.x, wy: Number(p.y) || CITY_CENTER.y,
      lastX: Number(p.x) || CITY_CENTER.x, lastY: Number(p.y) || CITY_CENTER.y,
      lift: 0, yaw: p.sitting && Number.isFinite(p.sitting.yaw) ? p.sitting.yaw : (Number.isFinite(Number(p.yaw)) ? Number(p.yaw) : 0), targetYaw: 0,
      jumpAt: 0, jumping: false, jumpHeight: 0, jumpPeak: 0,
      speed: 0, isMe, phase: Math.random() * 6.28, lastMoveAt: 0,
      sitting: p.sitting || null, vehicle: p.vehicle || null,
      work: p.work || null, weaponActive: false,
      hp: p.hp == null ? 100 : Number(p.hp), ko: Boolean(p.ko), attackAt: Number(p.attackAt) || 0, hitAt: Number(p.hitAt) || 0, pose: 'idle', hitFx: null,
      vehicleId: null, vehicleMesh: null, jetMesh: null
    };
    if (Number.isFinite(Number(p.yaw))) rec.targetYaw = Number(p.yaw); else rec.targetYaw = rec.yaw;
    if (p.vehicle) ensureVehicle(rec, p.vehicle);
    if (weapon === 'cloud_jet') ensureJet(rec, weapon);
    avatars.set(p.id, rec);
    return rec;
  }

  function ensureVehicle(rec, id) {
    if (id === rec.vehicleId) return;
    if (rec.vehicleMesh) {
      avatarRoot.remove(rec.vehicleMesh.group);
      rec.vehicleMesh.group.traverse((o) => { if (o.isMesh && o.geometry && !Object.values(G).includes(o.geometry)) { /* shared geos cached */ } });
      rec.vehicleMesh = null;
    }
    rec.vehicleId = id || null;
    if (!id) return;
    const vm = buildVehicle(id);
    avatarRoot.add(vm.group);
    vm.group.visible = false;
    rec.vehicleMesh = vm;
  }

  // v4.3.0: 구름 전투기(2층 이상 무기) — 아바타가 탑승해 날아다니는 3D 전투기 모델
  function ensureJet(rec, weaponId) {
    if (weaponId !== 'cloud_jet') {
      if (rec.jetMesh) { avatarRoot.remove(rec.jetMesh.group); rec.jetMesh = null; }
      return;
    }
    if (rec.jetMesh) return;
    const jet = buildWeapon('cloud_jet', 1);
    avatarRoot.add(jet.group);
    jet.group.visible = false;
    rec.jetMesh = jet;
  }

  function syncParticipants(list) {
    const seen = new Set();
    for (const p of list || []) {
      if (!p || !p.id) continue;
      seen.add(p.id);
      let rec = avatars.get(p.id);
      if (!rec) {
        rec = makeRec(p, Boolean(p.isMe));
      } else {
        rec.isMe = Boolean(p.isMe);
        const cfg = normalizeAvatarCfg(p.cloudAvatar || null);
        const accessories = Array.isArray(p.accessories) ? p.accessories.slice() : [];
        const weapon = p.weapon !== undefined ? normWeaponId(p.weapon) : rec.weapon;
        const skin = p.skin !== undefined ? normSkinId(p.skin) : rec.skin;
        const key = JSON.stringify([cfg, accessories, weapon, skin]);
        if (key !== rec.cfgKey) {
          avatarRoot.remove(rec.avatar.group);
          rec.avatar.dispose();
          rec.avatar = buildAvatar(cfg, AVATAR_SCALE, accessories, weapon && weapon !== 'cloud_jet' ? weapon : null, skin);
          avatarRoot.add(rec.avatar.group);
          rec.cfg = cfg; rec.accessories = accessories; rec.weapon = weapon; rec.skin = skin; rec.cfgKey = key;
          ensureJet(rec, weapon);
        }
      }
      if (p.floor != null) rec.floor = p.floor;
      rec.sitting = p.sitting || null;
      rec.vehicle = p.vehicle || null;
      if (p.work !== undefined) rec.work = p.work || null;
      if (p.hp !== undefined) rec.hp = Number(p.hp) || 0;
      if (p.ko !== undefined) rec.ko = Boolean(p.ko);
      if (p.attackAt !== undefined) rec.attackAt = Number(p.attackAt) || 0;
      if (p.hitAt !== undefined) rec.hitAt = Number(p.hitAt) || 0;
      if (rec.vehicle !== rec.vehicleId) ensureVehicle(rec, rec.vehicle);
      if (rec.weapon === 'cloud_jet' && !rec.jetMesh) ensureJet(rec, rec.weapon);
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
    if (rec.hitFx) { scene.remove(rec.hitFx); try { rec.hitFx.material.dispose(); } catch (_) {} rec.hitFx = null; }
    if (rec.vehicleMesh) { avatarRoot.remove(rec.vehicleMesh.group); rec.vehicleMesh = null; }
    if (rec.jetMesh) { avatarRoot.remove(rec.jetMesh.group); rec.jetMesh = null; }
    if (rec.shadow) {
      scene.remove(rec.shadow);
      if (rec.shadow.material && rec.shadow.material !== shadowMat) rec.shadow.material.dispose();
    }
    avatars.delete(id);
  }

  function clearAvatars() {
    for (const id of Array.from(avatars.keys())) removeAvatar(id);
  }

  function updateAvatar(id, cfgIn, accessories, weaponIn, skinIn) {
    const rec = avatars.get(id);
    if (!rec) return;
    const cfg = normalizeAvatarCfg(cfgIn);
    const acc = Array.isArray(accessories) ? accessories.slice() : rec.accessories;
    const weapon = weaponIn !== undefined ? normWeaponId(weaponIn) : rec.weapon;
    const skin = skinIn !== undefined ? normSkinId(skinIn) : rec.skin;
    const key = JSON.stringify([cfg, acc, weapon, skin]);
    if (key === rec.cfgKey) return;
    avatarRoot.remove(rec.avatar.group);
    rec.avatar.dispose();
    rec.avatar = buildAvatar(cfg, AVATAR_SCALE, acc, weapon && weapon !== 'cloud_jet' ? weapon : null, skin);
    avatarRoot.add(rec.avatar.group);
    rec.cfg = cfg; rec.accessories = acc; rec.weapon = weapon; rec.skin = skin; rec.cfgKey = key;
    ensureJet(rec, weapon);
  }

  // v4.4.0: 아바타 방향(회전) 지정 — 화면 클릭 방향 자동 공격 시 사용
  function setFacing(id, yaw) {
    const rec = avatars.get(id);
    const y = Number(yaw);
    if (!rec || !Number.isFinite(y)) return;
    rec.targetYaw = y;
    // v5.0.1: 1인칭 중 조준/클릭 방향 지정이면 1인칭 시선(fpsYaw)도 그 방향으로 함께 회전
    if (rec.isMe && fpsActiveNow) {
      fpsYaw = y;
      while (fpsYaw > Math.PI) fpsYaw -= Math.PI * 2;
      while (fpsYaw < -Math.PI) fpsYaw += Math.PI * 2;
      rec.yaw = fpsYaw;
    }
  }

  // v4.4.0: 포물선 점프 — 650ms 동안 최고 58 월드 단위로 부드럽게 솟았다 내려옵니다.
  function startJump(id) {
    const rec = id ? avatars.get(id) : null;
    const target = rec || (() => { for (const r of avatars.values()) if (r.isMe) return r; return null; })();
    if (!target || target.sitting) return false;
    const nowPerf = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    target.jumpAt = nowPerf;
    target.jumping = true;
    target.jumpPeak = 0;
    return true;
  }

  // ---- v4.4.0: 귀족 금고 · 경찰 NPC 3D --------------------------------------
  function clearVaultMeshes() {
    for (const rec of vaultPoliceRecs.values()) {
      vaultRoot.remove(rec.group);
    }
    vaultPoliceRecs.clear();
    while (vaultRoot.children.length) vaultRoot.remove(vaultRoot.children[0]);
    vaultPoliceCount = 0;
  }

  function rebuildVaultMeshes() {
    clearVaultMeshes();
    const FLOOR = 4.4;
    for (const v of vaultState.values()) {
      const slot = VAULT_SLOTS[v.slot] || VAULT_SLOTS[0];
      if (!slot) continue;
      const gx = slot.x - WORLD_W / 2;
      const gz = slot.y - WORLD_H / 2;
      // 금고 주인 이름판 + 상태 표시
      const ownerText = v.ownerNickname ? `${v.ownerNickname}의 금고` : '귀족 금고';
      const plate = makeLabelSprite(ownerText, { scaleH: 14, w: 190, h: 42, bg: 'rgba(255,251,236,0.96)', fg: '#5a3d00', border: '#ffd24d' });
      plate.position.set(gx, FLOOR + 162, gz + 14);
      vaultRoot.add(plate);
      const statusText = v.inCooldown ? `쿨다운 ${Math.ceil((v.cooldownRemainingMs || 0) / 1000)}초` : (v.alivePolice > 0 ? `경찰 ${v.alivePolice}명 방어 중` : '경찰 없음 · 약탈 가능');
      const statusPlate = makeLabelSprite(statusText, { scaleH: 11, w: 190, h: 34, bg: v.inCooldown ? 'rgba(244,246,252,0.95)' : (v.alivePolice > 0 ? 'rgba(232,240,255,0.95)' : 'rgba(255,235,225,0.95)'), fg: '#2a3152', border: v.alivePolice > 0 ? '#3b5bdb' : '#e0846b' });
      statusPlate.position.set(gx, FLOOR + 140, gz + 14);
      vaultRoot.add(statusPlate);
      // 경찰 NPC (앞쪽 남쪽 +z 에 진형)
      const police = Array.isArray(v.police) ? v.police : [];
      police.forEach((p, idx) => {
        const col = idx % 4;
        const row = Math.floor(idx / 4);
        const px = gx + (col - 1.5) * 26;
        const pz = gz + 40 + row * 24;
        const group = new THREE.Group();
        group.position.set(px, FLOOR, pz);
        const blue = mat('#27408f', { roughness: 0.6 });
        const blueDark = mat('#1a2b66', { roughness: 0.6 });
        const skinMat = mat('#ffe1cc', { roughness: 0.65 });
        const badge = mat('#ffd24d', { roughness: 0.3, metalness: 0.4, emissive: '#ffd24d', emissiveDay: 0.3, emissiveNight: 1.2 });
        if (p.ko) {
          // 쓰러진 경찰 — 눕힌 자세로 회색 처리
          group.rotation.z = Math.PI / 2;
          group.position.y = FLOOR + 4;
        }
        // 다리 · 몸통(유니폼) · 머리 · 경찰모 · 배지 · 진압봉
        box(group, blueDark, 5.5, 14, 5.5, -4.6, 14, 0, { cast: true });
        box(group, blueDark, 5.5, 14, 5.5, 4.6, 14, 0, { cast: true });
        box(group, blue, 17, 20, 10, 0, 31, 0, { cast: true });
        box(group, badge, 4, 4, 1, -4, 34, 5.4, {});
        sph(group, skinMat, 7.2, 0, 48, 0, 1, 1, 1, { cast: true });
        sph(group, blueDark, 8, 0, 53.5, 0, 1, 0.62, 1, { cast: true });
        box(group, blueDark, 11, 1.8, 9, 0, 52.6, 6.5, {});
        box(group, badge, 3.4, 3.4, 1, 0, 55, 8.4, {});
        box(group, blue, 4.5, 17, 4.5, -10.8, 30, 0, { cast: true });
        box(group, blue, 4.5, 17, 4.5, 10.8, 30, 0, { cast: true });
        cyl(group, blueDark, 1.3, 1.3, 20, 13, 22, 4, { rx: 0.5, cast: true });
        if (p.ko) group.traverse((o) => { if (o.isMesh && o.material && o.material.color) o.material = mat('#8a92b2', { roughness: 0.9 }); });
        vaultRoot.add(group);
        // 레벨 · HP 바 (머리 위 라벨)
        const hpLabel = makeLabelSprite(`경찰 Lv.${p.level} · HP ${p.hp}/${p.maxHp}`, {
          scaleH: 11, w: 176, h: 34,
          bg: p.ko ? 'rgba(110,116,140,0.92)' : 'rgba(255,255,255,0.95)',
          fg: p.ko ? '#ffffff' : '#17224d', border: p.ko ? '#6a7390' : '#3b5bdb'
        });
        hpLabel.position.set(px, FLOOR + 68, pz);
        vaultRoot.add(hpLabel);
        // HP 바 게이지 (얇은 막대)
        const barBg = new THREE.Mesh(G.plane(), new THREE.MeshBasicMaterial({ color: 0x1f2740, transparent: true, opacity: 0.85, depthWrite: false }));
        barBg.rotation.x = -Math.PI / 2;
        barBg.position.set(px, FLOOR + 61, pz);
        barBg.scale.set(22, 3.5, 1);
        vaultRoot.add(barBg);
        const hpRatio = Math.max(0, Math.min(1, p.maxHp > 0 ? p.hp / p.maxHp : 0));
        const barFill = new THREE.Mesh(G.plane(), new THREE.MeshBasicMaterial({ color: p.ko ? 0x6a7390 : 0x3b7bdb, depthWrite: false }));
        barFill.rotation.x = -Math.PI / 2;
        barFill.position.set(px - 11 + (22 * hpRatio) / 2, FLOOR + 61.3, pz);
        barFill.scale.set(Math.max(0.2, 22 * hpRatio), 2.2, 1);
        vaultRoot.add(barFill);
        const pkey = `${v.ownerId}:${idx}`;
        vaultPoliceRecs.set(pkey, { group, hpLabel, ownerId: v.ownerId, index: idx, level: p.level, hp: p.hp, maxHp: p.maxHp, ko: Boolean(p.ko), hitAt: vaultPoliceHitAt.get(pkey) || 0, meshCount: 15 });
        vaultPoliceCount += 1;
      });
    }
  }

  function setVaults(list) {
    vaultState.clear();
    for (const v of Array.isArray(list) ? list : []) {
      if (!v || !v.ownerId) continue;
      vaultState.set(v.ownerId, v);
    }
    rebuildVaultMeshes();
  }

  function playVaultFx(msg) {
    if (!msg || msg.type !== 'cloud-vault-hit') return false;
    const ts = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    const slot = VAULT_SLOTS[msg.slot] || VAULT_SLOTS[0];
    const wx = Number(msg.x) || (slot ? slot.x : 0);
    const wy = Number(msg.y) || (slot ? slot.y : 0);
    const pkey = `${msg.ownerId}:${msg.policeIndex}`;
    vaultPoliceHitAt.set(pkey, ts);
    const target = vaultPoliceRecs.get(pkey);
    if (target) target.hitAt = ts;
    const attacker = avatars.get(msg.attackerId);
    if (attacker) attacker.attackAt = ts;
    const px = wx - WORLD_W / 2 + (((msg.policeIndex || 0) % 4) - 1.5) * 26;
    const pz = wy - WORLD_H / 2 + 40 + Math.floor((msg.policeIndex || 0) / 4) * 24;
    if (msg.weaponKind === 'aoe') addExplosion3D(px, 0, pz, 80, ts, 0xffa63d);
    else if (msg.weaponKind === 'ranged' || msg.weaponKind === 'jet') addTracer3D(attacker ? attacker.wx - WORLD_W / 2 : px, 44, attacker ? attacker.wy - WORLD_H / 2 : pz, px, 46, pz, 0xffe08a, ts, 220);
    else {
      const sp = new THREE.Sprite(glowMat('#fff3c4', 0.95).clone());
      sp.position.set(px, 52, pz);
      sp.scale.set(46, 46, 1);
      sp.renderOrder = 22;
      vaultRoot.add(sp);
      fxList.push({ mesh: sp, start: ts, ttl: 280, mode: 'slash', parent: vaultRoot });
    }
    if (msg.vault) {
      const cur = vaultState.get(msg.ownerId) || {};
      vaultState.set(msg.ownerId, { ...cur, ...msg.vault });
      rebuildVaultMeshes();
    }
    lastVaultHit = {
      ownerId: msg.ownerId, policeIndex: msg.policeIndex, damage: msg.damage, policeHp: msg.policeHp, policeKo: Boolean(msg.policeKo),
      robberHp: msg.robberHp, robberKo: Boolean(msg.robberKo), ts
    };
    return true;
  }

  function vaultsDebug() {
    return {
      count: vaultState.size, slots: VAULT_SLOTS.length, policeCount: vaultPoliceCount,
      list: Array.from(vaultState.values()).map((v) => ({
        ownerId: v.ownerId, ownerNickname: v.ownerNickname || '', slot: v.slot, x: v.x, y: v.y,
        policeCount: v.policeCount, alivePolice: v.alivePolice, inCooldown: Boolean(v.inCooldown), canOpen: Boolean(v.canOpen),
        police: (v.police || []).map((p) => ({ index: p.index, level: p.level, hp: p.hp, maxHp: p.maxHp, attack: p.attack, ko: Boolean(p.ko) }))
      })),
      meshes: Array.from(vaultPoliceRecs.values()).map((r) => ({ ownerId: r.ownerId, index: r.index, level: r.level, hp: r.hp, maxHp: r.maxHp, ko: r.ko, hasHpLabel: Boolean(r.hpLabel && r.hpLabel.parent), meshCount: r.meshCount, hitAt: r.hitAt })),
      lastHit: lastVaultHit ? { ...lastVaultHit } : null
    };
  }

  // v4.4.0: 집 내부 입장/퇴장 — 도시 그룹은 제거하지 않고 숨겨 두어 퇴장 시 재빌드(셰이더/메모리 부담)를 피합니다.
  function enterHouse(info) {
    if (!info || typeof info !== 'object') return false;
    if (inHouse) {
      if (houseGroup) scene.remove(houseGroup.group);
    } else {
      housePrevVillage = village;
      housePrevLayers = layersGroup;
      if (village) village.group.visible = false;
      if (layersGroup) layersGroup.visible = false;
    }
    inHouse = true;
    houseInfo = {
      ownerId: info.ownerId || null, ownerNickname: info.ownerNickname || '', homeId: info.homeId || 'studio',
      homeName: info.homeName || '내 집', isOwner: Boolean(info.isOwner), floor: cityFloor || 1
    };
    houseGroup = buildHouseInterior(houseInfo.homeId, { ownerNickname: houseInfo.ownerNickname, homeName: houseInfo.homeName, isOwner: houseInfo.isOwner });
    scene.add(houseGroup.group);
    village = houseGroup;
    seatMap = new Map(village.seats.map((s) => [s.id, s]));
    try { renderer.shadowMap.needsUpdate = true; } catch (_) {}
    return true;
  }

  function exitHouse() {
    if (!inHouse) return false;
    if (houseGroup) scene.remove(houseGroup.group);
    houseGroup = null; inHouse = false; houseInfo = null;
    village = housePrevVillage;
    layersGroup = housePrevLayers;
    housePrevVillage = null; housePrevLayers = null;
    if (village) village.group.visible = true;
    if (layersGroup) layersGroup.visible = true;
    seatMap = new Map((village ? village.seats : []).map((s) => [s.id, s]));
    return true;
  }

  function orbitBy(dxPx, dyPx) {
    // v5.0.1: 1인칭 중에는 궤도 카메라 대신 1인칭 시선을 회전합니다.
    if (fpsActiveNow) { lookBy(dxPx, dyPx); return; }
    cam.tTheta -= dxPx * 0.0052;
    cam.tPhi = Math.max(0.40, Math.min(1.28, cam.tPhi - dyPx * 0.0042));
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

  // v4.0.2: 카메라 보간을 기다리지 않고 목표 시점으로 즉시 스냅 (검증·스크린샷 보조)
  function snapCamera() {
    cam.theta = cam.tTheta;
    cam.phi = cam.tPhi;
    cam.radius = cam.tRadius;
    cam.tx = cam.ttx;
    cam.ty = 52;
    cam.tz = cam.ttz;
  }

  // v4.4.1: 화면 기준 이동 — 현재 3D 카메라의 수평 전방(forward = camera -> target 의 XZ 평면 정규화 벡터)과
  //   우측(right = forward × up) 벡터. 월드 X = wx - WORLD_W/2, Z = wy - WORLD_H/2 이므로
  //   방향 성분(fx, fz)·(rx, rz)은 app.js 월드 좌표의 (dx, dy) 성분과 그대로 같습니다.
  const _moveBasis = { fx: 0, fz: -1, rx: 1, rz: 0 };
  function cameraBasis() {
    // v5.0.1: 1인칭에서는 독립적인 1인칭 시선(fpsYaw) 기준 — 이동 방향·camera->target 거리와 무관하게 항상 유효한 단위 벡터.
    if (fpsActiveNow) {
      const sy = Math.sin(fpsYaw), cy = Math.cos(fpsYaw);
      _moveBasis.fx = sy; _moveBasis.fz = cy;
      _moveBasis.rx = -cy; _moveBasis.rz = sy;
      return _moveBasis;
    }
    // 3인칭: forward = camera -> target 수평 정규화. 거리가 0에 가까우면(퇴화) orbit theta 로 폴백해 NaN/0 을 차단합니다.
    let fx = cam.tx - camera.position.x;
    let fz = cam.tz - camera.position.z;
    let fl = Math.hypot(fx, fz);
    if (!Number.isFinite(fl) || fl < 1e-3) {
      // 카메라가 아직 배치되기 전(초기)이거나 camera -> target 거리가 0에 가까운 경우: orbit yaw(theta) 기준으로 계산
      fx = -Math.sin(cam.theta);
      fz = -Math.cos(cam.theta);
      fl = Math.hypot(fx, fz);
      if (!Number.isFinite(fl) || fl < 1e-6) { fx = 0; fz = -1; fl = 1; }
    }
    fx /= fl; fz /= fl;
    // right = forward × up (up = (0, 1, 0)) → 3D (X, Z) 에서 (-fz, fx)
    _moveBasis.fx = fx; _moveBasis.fz = fz;
    _moveBasis.rx = -fz; _moveBasis.rz = fx;
    return _moveBasis;
  }

  // 화면 기준 입력(screenX: 오른쪽 +, screenY: 아래 + · 조이스틱 joyX/joyY 와 같은 부호)을
  // 현재 카메라 기준 월드 이동 벡터 { x: dx, y: dz } 로 변환합니다.
  //   위로(screenY < 0) → +forward · 아래로(screenY > 0) → -forward
  //   오른쪽(screenX > 0) → +right · 왼쪽(screenX < 0) → -right
  function screenDirToWorld(screenX, screenY) {
    const sx = Number(screenX) || 0;
    const sy = Number(screenY) || 0;
    const b = cameraBasis();
    const fwd = -sy; // 위로 밀기 = 화면 앞쪽(+forward)
    return { x: fwd * b.fx + sx * b.rx, y: fwd * b.fz + sx * b.rz };
  }

  // ---- picking (ground / seat / interactive) -----------------------------------
  // v4.3.0: 의자·시설 상호작용을 바닥보다 우선합니다. 아바타는 pickables 에 포함되지 않으므로
  // 내 아바타(또는 다른 아바타)가 의자·벤치·시설 클릭을 가리지 않습니다.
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
    const firstDist = hits[0].distance;
    let groundCand = null;
    for (const h of hits) {
      const o = h.object;
      // 1순위: 직접 등록된 좌석·상호작용 오브젝트
      if (o.userData && o.userData.seat) return { type: 'seat', seat: o.userData.seat };
      if (o.userData && o.userData.interact) return { type: 'interact', interact: o.userData.interact };
      const wx = h.point.x + WORLD_W / 2;
      const wy = h.point.z + WORLD_H / 2;
      if (wx < 50 || wx > WORLD_W - 50 || wy < 50 || wy > WORLD_H - 50) continue;
      // 2순위: 바닥·실내 슬래브 클릭 지점 주변의 가장 가까운 좌석
      const seated = nearestSeat(wx, wy, 42);
      if (seated && Math.abs((seated.y - 4.4) - h.point.y) < 40) return { type: 'seat', seat: seated };
      // 3순위: 바닥 이동
      if (!groundCand) groundCand = { type: 'ground', x: Math.max(70, Math.min(WORLD_W - 70, wx)), y: Math.max(90, Math.min(WORLD_H - 70, wy)) };
      // 첫 바닥 히트 뒤 조금 더 멀리(<=90) 있는 좌석·상호작용 오브젝트를 한 번 더 살펴봅니다.
      if (h.distance > firstDist + 90) break;
    }
    return groundCand;
  }

  function nearestSeat(wx, wy, maxDist = 70) {
    let best = null, bd = maxDist;
    for (const s of village.seats) {
      const d = Math.hypot(s.x - wx, s.z - wy);
      if (d < bd) { bd = d; best = s; }
    }
    return best;
  }
  function nearestInteract(wx, wy, maxDist = 130) {
    let best = null, bd = maxDist;
    for (const it of village.interactives) {
      const d = Math.hypot(it.x - wx, it.y - wy);
      if (d < bd) { bd = d; best = it; }
    }
    return best;
  }

  function seatById(id) {
    return seatMap.get(id) || null;
  }

  const _v = new THREE.Vector3();
  function project(wx, wy, h) {
    if (!width || !height) return { x: 0, y: 0, visible: false, scale: 1 };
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

  function pickSceneDebug(clientX, clientY) {
    const rect = container.getBoundingClientRect();
    const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -((clientY - rect.top) / rect.height) * 2 + 1;
    if (!raycaster) { raycaster = new THREE.Raycaster(); pointerNdc = new THREE.Vector2(); }
    pointerNdc.set(nx, ny);
    raycaster.setFromCamera(pointerNdc, camera);
    return raycaster.intersectObjects(scene.children, true).slice(0, 6).map((h) => ({ d: Math.round(h.distance), type: h.object.type, pt: [Math.round(h.point.x + WORLD_W / 2), Math.round(h.point.y), Math.round(h.point.z + WORLD_H / 2)] }));
  }

  let baseFogNear = 2600;
  let baseFogFar = 8200;
  function applyTheme(palette, mix) {
    const d = palette, n = NIGHT;
    skyUniforms.cTop.value.copy(_c1.set(d.skyTop)).lerp(_c2.copy(n.skyTop), mix);
    skyUniforms.cMid.value.copy(_c1.set(d.skyMid)).lerp(_c2.copy(n.skyMid), mix);
    skyUniforms.cBot.value.copy(_c1.set(d.skyBot)).lerp(_c2.copy(n.skyBot), mix);
    scene.fog.color.copy(_c1.set(d.fog)).lerp(_c2.copy(n.fog), mix);
    baseFogNear = d.fogNear + (n.fogNear - d.fogNear) * mix;
    baseFogFar = d.fogFar + (n.fogFar - d.fogFar) * mix;
    scene.fog.near = baseFogNear;
    scene.fog.far = baseFogFar;
    renderer.setClearColor(scene.fog.color, 1);
    renderer.toneMappingExposure = d.exposure + (n.exposure - d.exposure) * mix;
    rig.apply(palette, mix);
    setEmissiveMix(mix);
    const stars = (d.stars || 0) + ((n.stars || 0) - (d.stars || 0)) * mix;
    const sun = (d.sun == null ? 1 : d.sun) + ((n.sun == null ? 0 : n.sun) - (d.sun == null ? 1 : d.sun)) * mix;
    const moon = (d.moon || 0) + ((n.moon || 0) - (d.moon || 0)) * mix;
    starMat.opacity = stars;
    sunSprite.material.opacity = sun;
    moonSprite.material.opacity = moon;
  }

  // v4.3.0: 무기 전투 이펙트 — 총알 궤적(권총·소총) · 폭발 구체(수류탄) · 미사일 궤적/폭발(전투기) · 근접 베기 섬광
  function addTracer3D(x0, y0, z0, x1, y1, z1, color, ts, ttl = 220) {
    const from = new THREE.Vector3(x0, y0, z0);
    const to = new THREE.Vector3(x1, y1, z1);
    const dir = to.clone().sub(from);
    const len = Math.max(1, dir.length());
    const mid = from.clone().add(to).multiplyScalar(0.5);
    const mat2 = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.92, depthWrite: false, fog: false });
    const mesh = new THREE.Mesh(G.cyl(), mat2);
    mesh.position.copy(mid);
    mesh.scale.set(1.7, len, 1.7);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    mesh.renderOrder = 22;
    scene.add(mesh);
    fxList.push({ mesh, start: ts, ttl, mode: 'tracer' });
    // 총구 섬광
    const sp = new THREE.Sprite(glowMat('#fff3c4', 0.95).clone());
    sp.position.set(x0, y0, z0);
    sp.scale.set(38, 38, 1);
    sp.renderOrder = 22;
    scene.add(sp);
    fxList.push({ mesh: sp, start: ts, ttl: 140, mode: 'slash' });
  }

  function addExplosion3D(x, y, z, radius, ts, color = 0xffa63d) {
    const mat2 = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85, depthWrite: false, fog: false });
    const mesh = new THREE.Mesh(G.sphere(), mat2);
    mesh.position.set(x, 28, z);
    mesh.renderOrder = 22;
    scene.add(mesh);
    fxList.push({ mesh, start: ts, ttl: 460, mode: 'explode', r0: 8, r1: Math.max(40, radius * 0.8) });
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xffd76a, transparent: true, opacity: 0.8, depthWrite: false, fog: false });
    const ring = new THREE.Mesh(G.torus(1, 0.06, 6, 30), ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(x, 8, z);
    ring.renderOrder = 22;
    scene.add(ring);
    fxList.push({ mesh: ring, start: ts, ttl: 460, mode: 'ring', r0: 0.25, r1: Math.max(1, radius / 22) });
  }

  function playAttackFx(msg) {
    if (!msg || msg.type !== 'cloud-attack') return false;
    const ts = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    const attacker = avatars.get(msg.attackerId);
    const hits = Array.isArray(msg.hits) && msg.hits.length ? msg.hits : [{ id: msg.targetId, x: msg.x, y: msg.y }];
    const first = hits[0] || {};
    const tX = (Number(first.x) || 0) - WORLD_W / 2;
    const tZ = (Number(first.y) || 0) - WORLD_H / 2;
    const kind = msg.weaponKind || (msg.weapon ? (WEAPON_SPECS[msg.weapon] || {}).kind : 'melee') || 'melee';
    const aX = attacker ? attacker.wx - WORLD_W / 2 : tX;
    const aZ = attacker ? attacker.wy - WORLD_H / 2 : tZ;
    const aY = attacker ? 46 : 46;
    const tY = 42;
    fxCount += 1;
    lastFx = {
      weapon: msg.weapon || null, weaponName: msg.weaponName || '맨손', kind, aoe: Boolean(msg.aoe),
      aoeRadius: Number(msg.aoeRadius) || 0, hits: hits.length, ts
    };
    if (kind === 'aoe' || msg.aoe) {
      addExplosion3D(tX, 0, tZ, Number(msg.aoeRadius) || 150, ts, 0xffa63d);
    } else if (kind === 'ranged' || kind === 'jet') {
      const color = (kind === 'jet' || msg.weapon === 'cloud_jet') ? 0x8fd3ff : 0xffe08a;
      addTracer3D(aX, aY, aZ, tX, tY, tZ, color, ts, kind === 'jet' ? 280 : 220);
      if (kind === 'jet') addExplosion3D(tX, 0, tZ, 70, ts, 0x8fd3ff);
    } else {
      // 근접(단검·맨손): 대상 위 섬광 슬래시
      const sp = new THREE.Sprite(glowMat('#ffffff', 0.9).clone());
      sp.position.set(tX, 44, tZ);
      sp.renderOrder = 22;
      scene.add(sp);
      fxList.push({ mesh: sp, start: ts, ttl: 260, mode: 'slash' });
    }
    return true;
  }

  function updateWeaponFx(nowMs) {
    for (let i = fxList.length - 1; i >= 0; i -= 1) {
      const fx = fxList[i];
      const age = nowMs - fx.start;
      if (age < 0 || age >= fx.ttl) {
        if (fx.parent) fx.parent.remove(fx.mesh); else scene.remove(fx.mesh);
        if (fx.mesh.material && typeof fx.mesh.material.dispose === 'function') { try { fx.mesh.material.dispose(); } catch (_) {} }
        fxList.splice(i, 1);
        continue;
      }
      const k = Math.max(0, Math.min(1, age / fx.ttl));
      if (fx.mode === 'tracer') {
        fx.mesh.material.opacity = 0.92 * (1 - k);
      } else if (fx.mode === 'explode') {
        const sc = fx.r0 + (fx.r1 - fx.r0) * (1 - Math.pow(1 - k, 2));
        fx.mesh.scale.setScalar(sc);
        fx.mesh.material.opacity = 0.85 * (1 - k);
      } else if (fx.mode === 'ring') {
        fx.mesh.scale.setScalar(fx.r0 + (fx.r1 - fx.r0) * (1 - Math.pow(1 - k, 2)));
        fx.mesh.material.opacity = 0.8 * (1 - k);
      } else {
        const sc = 16 + 44 * k;
        fx.mesh.scale.set(sc, sc, 1);
        fx.mesh.material.opacity = 0.9 * (1 - k);
      }
    }
  }

  function frame(dt, ts, snapshot) {
    const t0 = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    const time = (ts || 0) / 1000;
    frameCount += 1;
    if (ts && frameCount > 8 && !(typeof window !== 'undefined' && window.__cloud3dNoAdapt) && !(typeof document !== 'undefined' && document.hidden)) {
      if (adaptLastTs) {
        const gap = ts - adaptLastTs;
        const gapLimit = adaptLevel >= 2 ? 55 : 95;
        if (gap > gapLimit) slowFrames += 1; else slowFrames = Math.max(0, slowFrames - 1);
        if (slowFrames >= 8 && adaptLevel < 3) {
          adaptLevel += 1;
          slowFrames = 0;
          const next = basePixelRatio * (adaptLevel === 1 ? 0.8 : adaptLevel === 2 ? 0.6 : 0.5);
          renderer.setPixelRatio(Math.max(0.5, next));
          if (width && height) renderer.setSize(width, height, false);
          const shadowSize = mobile ? (adaptLevel === 1 ? 512 : 384) : (adaptLevel === 1 ? 768 : 512);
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
    applyTheme(village.palette, themeMix);

    const list = (snapshot && snapshot.participants) || [];
    let meRec = null;
    for (const p of list) {
      const rec = avatars.get(p.id);
      if (!rec) continue;
      if (rec.isMe) meRec = rec;
      if (p.floor != null && p.floor !== floor) continue;
      if (Number.isFinite(Number(p.x))) rec.wx = Number(p.x);
      if (Number.isFinite(Number(p.y))) rec.wy = Number(p.y);
      rec.sitting = p.sitting || null;
      if (p.work !== undefined) rec.work = p.work || null;
      if (p.vehicle !== undefined) rec.vehicle = p.vehicle || null;
      if (p.hp !== undefined) rec.hp = Number(p.hp) || 0;
      if (p.ko !== undefined) rec.ko = Boolean(p.ko);
      if (p.attackAt !== undefined) rec.attackAt = Number(p.attackAt) || 0;
      if (p.hitAt !== undefined) rec.hitAt = Number(p.hitAt) || 0;
      if (rec.vehicle !== rec.vehicleId) ensureVehicle(rec, rec.vehicle);
    }
    if (!meRec) {
      for (const rec of avatars.values()) if (rec.isMe) { meRec = rec; break; }
    }

    // v5.0.1: 1인칭(FPS) 활성 판정 — 내 아바타가 총을 들고 2층 이상·집 밖일 때. 진입 시 현재 아바타 방향에서 시선 시작.
    const meFpActive = Boolean(firstPerson && meRec && !inHouse && floor >= WEAPON_SHOP.minFloor && meRec.weapon && isGunWeaponId(meRec.weapon));
    if (meFpActive && !fpsActiveNow) {
      const initYaw = Number.isFinite(meRec.targetYaw) ? meRec.targetYaw : (Number.isFinite(meRec.yaw) ? meRec.yaw : 0);
      fpsYaw = initYaw;
      while (fpsYaw > Math.PI) fpsYaw -= Math.PI * 2;
      while (fpsYaw < -Math.PI) fpsYaw += Math.PI * 2;
      fpsPitch = FPS_PITCH_DEFAULT;
    }

    const nowMs = ts || 0;
    for (const rec of avatars.values()) {
      const X = rec.wx - WORLD_W / 2;
      const Z = rec.wy - WORLD_H / 2;
      const dx = rec.wx - rec.lastX;
      const dy = rec.wy - rec.lastY;
      const moved = Math.hypot(dx, dy);
      const sitting = rec.sitting && rec.sitting.seatId ? rec.sitting : null;
      // v4.3.0: 무기는 2층 이상에서만 활성화 (1층에서는 자동 비활성화/미표시)
      const weaponActive = !inHouse && floor >= WEAPON_SHOP.minFloor && Boolean(rec.weapon);
      rec.weaponActive = weaponActive;
      const usingJet = weaponActive && rec.weapon === 'cloud_jet';
      const ridingVeh = !sitting && !usingJet && rec.vehicle ? rec.vehicle : null;
      const riding = ridingVeh || (usingJet && !sitting ? 'cloud_jet' : null);
      // v4.4.0: 차량 모델별 속도 버프 — 소형차 440 · 세단 540 · 스포츠카 720 · 구름 오픈카 920
      const maxSpd = usingJet ? 620 : (ridingVeh ? (VEHICLE_SPEEDS[ridingVeh] || 440) : 190);
      if (moved > 0.08 && !sitting) {
        // v5.0.1: 1인칭(FPS)에서는 조이스틱/WASD 이동 방향이 1인칭 시선을 덮어쓰지 않습니다 (제자리 고속 회전 방지).
        if (!(rec.isMe && meFpActive)) rec.targetYaw = Math.atan2(dx, dy);
        rec.speed += (Math.min(1.15, moved / Math.max(0.5, maxSpd * dt)) - rec.speed) * Math.min(1, dt * 10);
        rec.lastMoveAt = nowMs;
      } else {
        rec.speed += (0 - rec.speed) * Math.min(1, dt * 7);
      }
      rec.lastX = rec.wx;
      rec.lastY = rec.wy;
      // v5.0.1: 1인칭 시선(fpsYaw)을 아바타 방향으로 동기화 — 시선은 드래그/조준으로만 바뀜
      if (rec.isMe && meFpActive) rec.targetYaw = fpsYaw;
      if (sitting && Number.isFinite(sitting.yaw)) rec.targetYaw = sitting.yaw;
      let diff = rec.targetYaw - rec.yaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      rec.yaw += diff * Math.min(1, dt * (rec.isMe && meFpActive ? 18 : 10));

      const floorY = sitting ? 0 : village.floorAt(rec.wx, rec.wy);
      rec.lift += (floorY - (rec.lift || 0)) * Math.min(1, dt * 9);
      let baseY = rec.lift;
      if (sitting) {
        const seat = seatMap.get(sitting.seatId);
        const seatTop = seat ? seat.y : (rec.lift + 18);
        baseY = seatTop - AVATAR_HIP_WORLD;
      } else if (riding === 'cloud_jet') {
        baseY = rec.lift - AVATAR_HIP_WORLD + VEHICLE_SEAT_HEIGHT + 14;
      } else if (ridingVeh) {
        baseY = rec.lift - AVATAR_HIP_WORLD + VEHICLE_SEAT_HEIGHT + 1;
      }
      // v4.4.0: 포물선 점프 (650ms · 최고 58) — v5.0.0: 착지 모션(landing) 추가
      let jumpY = 0;
      let jumpK = 0;
      if (!sitting && rec.jumpAt) {
        const jm = nowMs - rec.jumpAt;
        if (jm >= 0 && jm < JUMP_MS) {
          const jp = jm / JUMP_MS;
          jumpY = 4 * JUMP_HEIGHT * jp * (1 - jp);
          jumpK = Math.sin(Math.PI * jp);
          rec.jumping = true;
        } else if (jm >= JUMP_MS) { rec.jumpAt = 0; rec.jumping = false; rec.landingAt = nowMs; }
      } else if (sitting) { rec.jumping = false; }
      const landingK = rec.landingAt && nowMs - rec.landingAt < 240 ? Math.max(0, 1 - (nowMs - rec.landingAt) / 240) : 0;
      rec.jumpHeight = jumpY;
      rec.jumpK = jumpK;
      rec.landingK = landingK;
      if (jumpY > (rec.jumpPeak || 0)) rec.jumpPeak = jumpY;
      const av = rec.avatar;
      av.group.position.set(X, baseY + jumpY, Z);
      av.group.rotation.y = rec.yaw;
      // v5.0.0: 1인칭(FPS) + 총기 — 내 아바타는 숨기고 총기 뷰모델을 카메라 앞에 보여 줍니다.
      const fpActive = Boolean(firstPerson && weaponActive && isGunWeaponId(rec.weapon) && rec.isMe);
      av.group.visible = !fpActive;
      // v4.3.0: 손에 든 무기는 2층 이상에서만 보입니다.
      if (av.weaponMesh && av.weaponMesh.group) av.weaponMesh.group.visible = weaponActive;
      // v4.1.0: 업무 의자에 앉아 근무 중이면 타이핑 모션
      rec.working = Boolean(sitting && rec.work && rec.work.seatId === sitting.seatId);
      // v4.2.0: 결투 모션 — 공격(0..1) · 피격(0..1) · KO
      const atkMs = rec.attackAt ? nowMs - rec.attackAt : -1;
      const atkP = atkMs >= 0 && atkMs < 420 ? atkMs / 420 : 0;
      const hitMs = rec.hitAt ? nowMs - rec.hitAt : -1;
      const hitP = hitMs >= 0 && hitMs < 320 ? hitMs / 320 : 0;
      rec.pose = rec.ko ? 'ko' : (sitting ? (rec.working ? 'working' : 'sitting') : (riding ? 'driving' : (atkP > 0 ? 'attacking' : (rec.speed > 0.05 ? 'walking' : 'idle'))));
      av.tick(time, sitting ? 0 : rec.speed, { sitting: Boolean(sitting || riding), dt, working: rec.working, attack: atkP, hit: hitP, ko: rec.ko, jump: jumpK, landing: landingK });
      // 타격 이펙트: 맞은 순간 잠깐 빛나는 충격 링
      if (rec.hitFx && !(hitMs >= 0 && hitMs < 300)) rec.hitFx.visible = false;
      if (hitMs >= 0 && hitMs < 300) {
        let sp = rec.hitFx;
        if (!sp) {
          const mat2 = glowMat('#ffd76a', 0.9).clone();
          sp = new THREE.Sprite(mat2);
          sp.renderOrder = 21;
          scene.add(sp);
          rec.hitFx = sp;
        }
        sp.visible = true;
        const fk = hitMs / 300;
        const sc = 14 + 46 * fk;
        sp.scale.set(sc, sc, 1);
        sp.material.opacity = 0.95 * (1 - fk);
        sp.position.set(X, baseY + 46 + fk * 6, Z);
      }
      if (rec.vehicleMesh) {
        if (ridingVeh) {
          rec.vehicleMesh.group.visible = true;
          rec.vehicleMesh.group.position.set(X, rec.lift + 0.4, Z);
          rec.vehicleMesh.group.rotation.y = rec.yaw;
        } else {
          rec.vehicleMesh.group.visible = false;
        }
      }
      if (rec.jetMesh) {
        if (riding === 'cloud_jet') {
          rec.jetMesh.group.visible = true;
          rec.jetMesh.group.position.set(X, rec.lift + 4, Z);
          rec.jetMesh.group.rotation.y = rec.yaw;
        } else {
          rec.jetMesh.group.visible = false;
        }
      }
      rec.shadow.visible = !sitting && !fpActive;
      rec.shadow.position.set(X, rec.lift + 0.5, Z);
      const shK = riding ? 1.55 : 1;
      const shBob = 1 - Math.min(0.1, Math.max(0, rec.speed) * 0.05);
      const shJump = 1 - 0.35 * jumpK;
      rec.shadow.scale.set(60 * AVATAR_SCALE * shK * shBob * shJump, 42 * AVATAR_SCALE * shK * shBob * shJump, 1);
      rec.shadow.rotation.z = rec.yaw;
      rec.bob = Math.sin(time * 9.2 + rec.phase) * 3.4 * rec.speed * AVATAR_SCALE;
    }

    // v4.3.0: 무기 전투 이펙트(궤적·폭발·섬광) 감쇠·정리
    updateWeaponFx(nowMs);
    // camera follow + orbit damping
    if (meRec && meRec.floor != null && meRec.floor !== floor) {
      // the player moved to another floor — nothing to show until app calls setFloor
    }
    if (meRec && !cam.recentering) {
      cam.ttx = meRec.wx - WORLD_W / 2;
      cam.ttz = meRec.wy - WORLD_H / 2;
    } else if (meRec && cam.recentering) {
      cam.ttx = meRec.wx - WORLD_W / 2;
      cam.ttz = meRec.wy - WORLD_H / 2;
    }
    const k = 1 - Math.exp(-dt * 7.5);
    cam.tx += (cam.ttx - cam.tx) * k;
    cam.tz += (cam.ttz - cam.tz) * k;
    cam.ty += (52 - cam.ty) * k;
    const ko = 1 - Math.exp(-dt * 9);
    cam.theta += (cam.tTheta - cam.theta) * ko;
    cam.phi += (cam.tPhi - cam.phi) * ko;
    cam.radius += (cam.tRadius - cam.radius) * ko;
    const sp = Math.sin(cam.phi), cp = Math.cos(cam.phi);
    camera.position.set(cam.tx + Math.sin(cam.theta) * sp * cam.radius, cam.ty + cp * cam.radius, cam.tz + Math.cos(cam.theta) * sp * cam.radius);
    camera.lookAt(cam.tx, cam.ty, cam.tz);
    // v5.0.0: 1인칭(FPS) — 총을 들면 기본 1인칭 시점(눈높이 · 바라보는 방향)
    // v5.0.1: 독립 1인칭 시선(fpsYaw/fpsPitch) · 넓은 시야(FOV 80°) · 눈높이/뷰모델 조정
    let fpNow = false;
    if (meFpActive && meRec) {
      const eyeY = (meRec.lift || 0) + 46 + (meRec.jumpHeight || 0);
      const mx = meRec.wx - WORLD_W / 2;
      const mz = meRec.wy - WORLD_H / 2;
      const cosp = Math.cos(fpsPitch);
      const dirX = Math.sin(fpsYaw) * cosp;
      const dirY = Math.sin(fpsPitch);
      const dirZ = Math.cos(fpsYaw) * cosp;
      // 눈높이에서 1인칭 시선 방향으로 카메라 배치 (아바타는 숨기고 총기 뷰모델만 표시)
      camera.position.set(mx + dirX * 3, eyeY, mz + dirZ * 3);
      camera.lookAt(camera.position.x + dirX * 100, eyeY + dirY * 100, camera.position.z + dirZ * 100);
      if (camera.fov !== FPS_FOV) { camera.fov = FPS_FOV; camera.updateProjectionMatrix(); }
      fpNow = true;
      fpsActiveNow = true;
    } else {
      if (camera.fov !== TPS_FOV) { camera.fov = TPS_FOV; camera.updateProjectionMatrix(); }
      fpsActiveNow = false;
    }
    // v5.0.0: 조준선(레이저) — 무기를 들고 조준점이 있으면 내 위치 → 조준점까지 선과 목표 링을 그립니다.
    if (meRec && meRec.weaponActive && aimLine.target && !inHouse) {
      const ox = meRec.wx;
      const oy = meRec.wy;
      const tdx = aimLine.target.x - ox;
      const tdy = aimLine.target.y - oy;
      const tlen = Math.hypot(tdx, tdy) || 1;
      const maxLen = aimLine.range > 0 ? aimLine.range : tlen;
      const reach = Math.min(tlen, maxLen);
      const ex = ox + (tdx / tlen) * reach;
      const ey2 = oy + (tdy / tlen) * reach;
      const posAttr = aimLine.line.geometry.attributes.position;
      posAttr.setXYZ(0, ox - WORLD_W / 2, (meRec.lift || 0) + 34 + (meRec.jumpHeight || 0), oy - WORLD_H / 2);
      posAttr.setXYZ(1, ex - WORLD_W / 2, 6, ey2 - WORLD_H / 2);
      posAttr.needsUpdate = true;
      aimLine.line.geometry.computeBoundingSphere();
      aimLine.line.visible = true;
      aimLine.ring.position.set(ex - WORLD_W / 2, 3.2, ey2 - WORLD_H / 2);
      aimLine.ring.scale.setScalar(12);
      aimLine.ring.visible = true;
    } else {
      aimLine.line.visible = false;
      aimLine.ring.visible = false;
    }
    updateViewModel(fpNow ? meRec : null);
    // 줌아웃(도시 전체 보기)에서는 안개를 카메라 거리에 맞춰 밀어내 멀리서도 도시가 선명하게 보이도록 합니다.
    const fogK = Math.max(1, cam.radius / 1050);
    scene.fog.near = baseFogNear * fogK;
    scene.fog.far = baseFogFar * fogK;
    // v4.0.2: 공중 장소명 스프라이트 — 멀리서는 scaleH(64~76) 그대로 크게, 가까이서는 화면을 덮지 않도록
    // 화면 픽셀 크기 상한(모바일 32×140px · 데스크톱 42×210px)으로 세계 크기를 줄입니다.
    if (village && village.labels && village.labels.length && height > 0) {
      const halfH = height * 0.5;
      const tanHalf = Math.tan((camera.fov * Math.PI) / 360);
      const maxHpx = mobile ? 32 : 42;
      const maxWpx = mobile ? 140 : 210;
      for (const l of village.labels) {
        const sp = l.sprite;
        if (!sp || !sp.userData || !sp.userData.label) continue;
        const aspect = sp.userData.label.w / sp.userData.label.h;
        const dx = camera.position.x - (l.x - WORLD_W / 2);
        const dy = camera.position.y - l.y;
        const dz = camera.position.z - (l.z - WORLD_H / 2);
        const dist = Math.max(40, Math.hypot(dx, dy, dz));
        const pxPerUnit = halfH / (tanHalf * dist);
        const capH = Math.min(l.scaleH, maxHpx / pxPerUnit, maxWpx / (pxPerUnit * aspect));
        const hWorld = Math.max(2, capH);
        if (Math.abs(sp.scale.y - hWorld) > 0.05) sp.scale.set(hWorld * aspect, hWorld, 1);
      }
    }
    for (const m of layerMetas) m.group.visible = m.above ? cam.radius < 980 : true;
    skyDome.position.copy(camera.position);
    starPoints.position.copy(camera.position);
    sunSprite.position.set(camera.position.x - 2600, camera.position.y + 1900, camera.position.z - 6200);
    moonSprite.position.set(camera.position.x + 2400, camera.position.y + 1700, camera.position.z - 6000);
    if (typeof rig.follow === 'function') rig.follow(cam.tx, cam.tz);

    village.tick(dt, ts || 0);
    if (frameCount <= 4 || (frameCount % 2 === 0 && adaptLevel < 3)) renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera);
    lastRenderMs = ((typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now()) - t0;
  }

  function debug() {
    let me = null;
    for (const rec of avatars.values()) {
      if (rec.isMe) {
        me = {
          id: rec.id, x: Math.round(rec.wx), y: Math.round(rec.wy), bob: rec.bob || 0,
          lift: Math.round((rec.lift || 0) * 100) / 100, floorY: village.floorAt ? village.floorAt(rec.wx, rec.wy) : 0,
          yaw: rec.yaw, speed: rec.speed, meshes: rec.avatar.meshCount, cfg: rec.cfg,
          accessories: rec.accessories, accessoriesEquipped: rec.avatar.accessories,
          sitting: rec.sitting || null, vehicle: rec.vehicle || null,
          vehicleVisible: Boolean(rec.vehicleMesh && rec.vehicleMesh.group.visible),
          vehicleMeshes: rec.vehicleMesh ? rec.vehicleMesh.meshCount : 0,
          avatarY: Math.round(rec.avatar.group.position.y * 100) / 100,
          working: Boolean(rec.working),
          work: rec.work || null,
          weapon: rec.weapon || null,
          weaponActive: Boolean(rec.weaponActive),
          skin: rec.skin || null,
          skinFx: rec.avatar.skinFx || null,
          skinPieces: rec.avatar.skinPieces || 0,
          skinMeshes: rec.avatar.meshCount,
          facing: rec.targetYaw,
          jumping: Boolean(rec.jumping),
          jumpHeight: Math.round((rec.jumpHeight || 0) * 10) / 10,
          jumpPeak: Math.round((rec.jumpPeak || 0) * 10) / 10,
          weaponHeld: Boolean(rec.avatar.weaponMesh),
          weaponMeshes: rec.avatar.weaponMesh ? rec.avatar.weaponMesh.meshCount : 0,
          jetRiding: Boolean(rec.jetMesh && rec.jetMesh.group.visible),
          jetMeshes: rec.jetMesh ? rec.jetMesh.meshCount : 0,
          hp: rec.hp, ko: Boolean(rec.ko), attackAt: rec.attackAt || 0, hitAt: rec.hitAt || 0,
          pose: rec.pose || (rec.sitting ? (rec.working ? 'working' : 'sitting') : (rec.vehicle ? 'driving' : (rec.speed > 0.05 ? 'walking' : 'idle')))
        };
        break;
      }
    }
    const st = village.stats;
    return {
      engine: 'three', three: THREE.REVISION, mode3d: true, version: VERSION,
      floor,
      inHouse,
      house: inHouse && houseInfo ? {
        ownerId: houseInfo.ownerId, ownerNickname: houseInfo.ownerNickname, homeId: houseInfo.homeId,
        homeName: houseInfo.homeName, isOwner: houseInfo.isOwner,
        seats: village.seats.length, interactives: village.interactives.length,
        stats: village.stats
      } : null,
      floorName: village.palette.name,
      canvas: { w: canvas.width, h: canvas.height, cssW: width, cssH: height },
      themeMix: Math.round(themeMix * 1000) / 1000,
      theme: themeMix > 0.5 ? 'dark' : 'light',
      camera: {
        theta: cam.theta, phi: cam.phi, radius: cam.radius,
        tTheta: cam.tTheta, tPhi: cam.tPhi, tRadius: cam.tRadius,
        pos: camera.position.toArray().map((v) => Math.round(v * 10) / 10),
        target: [Math.round(cam.tx), Math.round(cam.ty), Math.round(cam.tz)],
        // v5.0.1: 1인칭 시선(독립 yaw/pitch) · 활성 여부 · 현재 FOV
        fpsYaw: Math.round(fpsYaw * 1000) / 1000,
        fpsPitch: Math.round(fpsPitch * 1000) / 1000,
        fpsActive: Boolean(fpsActiveNow),
        fov: camera.fov,
        // v4.4.1: 화면 기준 이동 변환에 쓰는 수평 전방/우측 벡터 (월드 dx, dy 성분)
        forward: (() => { const b = cameraBasis(); return [Math.round(b.fx * 1000) / 1000, Math.round(b.fz * 1000) / 1000]; })(),
        right: (() => { const b = cameraBasis(); return [Math.round(b.rx * 1000) / 1000, Math.round(b.rz * 1000) / 1000]; })()
      },
      cameraChanged: Math.abs(cam.theta - cam.tTheta) + Math.abs(cam.phi - cam.tPhi) + Math.abs(cam.radius - cam.tRadius),
      stats: {
        ...st,
        // v5.0.0: 1인칭(FPS) · 조준선 · 룩모델 · 신규 층/뽑기/아레나/닥터둠
        firstPerson: Boolean(firstPerson),
        fpsActive: Boolean(firstPerson && me && me.weaponActive && isGunWeaponId(me.weapon)),
        fpsCameraActive: Boolean(fpsActiveNow),
        fpsYaw: Math.round(fpsYaw * 1000) / 1000,
        fpsPitch: Math.round(fpsPitch * 1000) / 1000,
        viewModel: Boolean(viewModel && viewModel.visible),
        viewModelWeapon: viewModelWeaponId,
        aimTarget: aimLine.target ? { x: aimLine.target.x, y: aimLine.target.y, range: aimLine.range } : null,
        aimLineVisible: Boolean(aimLine.line.visible),
        gacha: {
          present: Boolean(st.gacha), height: st.gachaHeight || 0, neon: st.gachaNeon || 0,
          sign: (() => { const l = (village.labels || []).find((x) => x.id === 'sign-gacha'); return l ? l.text : ''; })()
        },
        royale: { present: Boolean(st.royale), towers: st.royaleTowers || 0 },
        doom: { castle: Boolean(st.doomCastle), model: Boolean(st.doomModel), spot: { ...DOOM_SPOT }, sign: (() => { const l = (village.labels || []).find((x) => x.id === 'sign-doom'); return l ? l.text : ''; })() },
        avatarScale: AVATAR_SCALE,
        avatarHeight: AVATAR_HEIGHT,
        world: { width: WORLD_W, height: WORLD_H },
        floors: MAX_FLOORS,
        seats: village.seats.length,
        interactives: village.interactives.length,
        pickables: village.pickables.length,
        avatarCount: avatars.size,
        avatarMeshes: me ? me.meshes : 0,
        me,
        roulette: {
          present: Boolean(st.roulette), angle: village.getRouletteAngle ? Math.round(village.getRouletteAngle() * 1000) / 1000 : 0,
          workSeats: village.seats.filter((s) => /^work/.test(s.id)).length,
          casinoSeats: village.seats.filter((s) => /^casino-seat-/.test(s.id)).length
        },
        // v4.2.0: 구름 결투장 — 무대 존재 여부 · 전투 경계 · 관람석 벤치 수 · 공중 장소명
        arena: {
          present: Boolean(st.arena), zone: { ...ARENA },
          benches: village.seats.filter((s) => /^arena-bench-/.test(s.id)).length,
          sign: (() => { const l = (village.labels || []).find((x) => x.id === 'sign-arena'); return l ? l.text : ''; })()
        },
        // v4.3.0: 2층 이상 무기 매장 — 19번째 블록 · 진열대 5개 · 1층 잠금 · 공중 장소명
        weaponShop: {
          present: Boolean(st.weaponShop), displays: st.weaponDisplays || 0, locked: Boolean(st.weaponLocked), minFloor: WEAPON_SHOP.minFloor,
          sign: (() => { const l = (village.labels || []).find((x) => x.id === 'sign-weapon'); return l ? l.text : ''; })()
        },
        weaponFx: { count: fxCount, active: fxList.length, last: lastFx ? { ...lastFx } : null },
        // v4.4.0: 6층 천상 궁전 · 귀족 금고/경찰 · 스킨
        sixthFloor: Boolean(st.sixthFloor),
        skyBlocks: st.skyBlocks || 0,
        vaultSlots: st.vaultSlots || 0,
        crystalSpires: st.crystalSpires || 0,
        neonStrips: st.neonStrips || 0,
        vaults: vaultsDebug(),
        jump: { ms: JUMP_MS, height: JUMP_HEIGHT },
        vehicleSpeeds: { ...VEHICLE_SPEEDS },
        avatars: Array.from(avatars.values()).map((rec) => ({
          id: rec.id, isMe: rec.isMe, x: Math.round(rec.wx), y: Math.round(rec.wy),
          body: rec.cfg.body, theme: rec.cfg.theme, eyes: rec.cfg.eyes, hair: rec.cfg.hair,
          accessory: rec.cfg.accessory, accessories: rec.accessories, sitting: rec.sitting, vehicle: rec.vehicle, work: rec.work || null, working: Boolean(rec.working),
          weapon: rec.weapon || null, weaponActive: Boolean(rec.weaponActive), jetRiding: Boolean(rec.jetMesh && rec.jetMesh.group.visible),
          skin: rec.skin || null, skinPieces: rec.avatar.skinPieces || 0,
          hp: rec.hp, ko: Boolean(rec.ko), pose: rec.pose || '',
          meshes: rec.avatar.meshCount, yaw: Math.round(rec.yaw * 1000) / 1000, speed: Math.round(rec.speed * 1000) / 1000
        })),
        fov: camera.fov,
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
        starOpacity: starMat.opacity,
        sunOpacity: sunSprite.material.opacity,
        moonOpacity: moonSprite.material.opacity,
        mobileProfile: mobile,
        antialias,
        maxDpr,
        shadowMapSize: rig.key.shadow.mapSize.x,
        // v4.0.2: 공중 장소명 스프라이트 (16개 장소 + 광장·엘리베이터) — 크기·해상도·가시성 검증용
        labels: labelsDebug(),
        airSigns: village.labels ? village.labels.length : 0
      }
    };
  }

  function labelsDebug() {
    const list = (village && village.labels) || [];
    const tanHalf = Math.tan((camera.fov * Math.PI) / 360);
    return list.map((l) => {
      const sp = l.sprite;
      const map = sp && sp.material ? sp.material.map : null;
      const img = map && map.image ? map.image : null;
      const proj = project(l.x, l.z, l.y);
      const dx = camera.position.x - (l.x - WORLD_W / 2);
      const dy = camera.position.y - l.y;
      const dz = camera.position.z - (l.z - WORLD_H / 2);
      const dist = Math.max(1, Math.hypot(dx, dy, dz));
      const pxPerUnit = height > 0 ? height / (2 * tanHalf * dist) : 0;
      return {
        id: l.id, blockId: l.blockId, text: l.text, scaleH: l.scaleH,
        worldW: sp ? Math.round(sp.scale.x * 10) / 10 : 0, worldH: sp ? Math.round(sp.scale.y * 10) / 10 : 0,
        screenW: sp ? Math.round(sp.scale.x * pxPerUnit) : 0, screenH: sp ? Math.round(sp.scale.y * pxPerUnit) : 0,
        x: l.x, y: l.y, z: l.z,
        texW: img ? img.width : 0, texH: img ? img.height : 0,
        depthTest: sp ? Boolean(sp.material.depthTest) : null,
        visible: sp ? Boolean(sp.visible && sp.material && sp.material.visible && sp.parent) : false,
        onScreen: Boolean(proj.visible && proj.x >= 0 && proj.x <= width && proj.y >= 0 && proj.y <= height),
        screen: { x: Math.round(proj.x), y: Math.round(proj.y) },
        dist: Math.round(dist)
      };
    });
  }

  function dispose() {
    disposed = true;
    clearAvatars();
    clearVaultMeshes();
    if (houseGroup) { try { scene.remove(houseGroup.group); } catch (_) {} houseGroup = null; }
    try { renderer.dispose(); } catch (_) {}
    try { if (renderer.forceContextLoss) renderer.forceContextLoss(); } catch (_) {}
    if (canvas && canvas.parentNode) canvas.parentNode.removeChild(canvas);
  }

  return {
    resize, setFocus, syncParticipants, updateAvatar, removeAvatar, clearAvatars,
    orbitBy, zoomBy, recenter, pick, project, frame, debug, dispose, snapCamera,
    setFloor,
    // v4.3.0: 무기 공격 이펙트 재생 (궤적·폭발·섬광) + 무기/전투기 디버그
    playAttackFx,
    // v5.0.0: 1인칭(FPS) · 조준선 · 화면→지면 조준점 · 탈것/뽑기/아레나/닥터둠
    setFirstPerson, toggleFirstPerson, getFirstPerson: () => firstPerson, isGunWeaponId,
    // v5.0.1: 1인칭 독립 시선 회전(드래그 전용) · 시선 상태 조회
    lookBy, getLook,
    setAimTarget, groundPointAt, centerAimPoint,
    DOOM_SPOT, ROYALE_SPOT, SEVEN_BLOCKS: CITY_BLOCKS_7F, EIGHT_BLOCKS: CITY_BLOCKS_8F,
    // v4.4.0: 6층 금고/경찰 · 방향 지정 · 포물선 점프
    setVaults, playVaultFx, vaultsDebug, setFacing, startJump, jump: startJump,
    // v4.4.1: 화면 기준 이동 — 카메라 수평 전방/우측 벡터와 화면 입력 → 월드 이동 벡터 변환
    cameraBasis, screenDirToWorld,
    enterHouse, exitHouse, HOUSE_ROOM,
    WEAPON_SHOP, VAULT_SLOTS, SIX_BLOCKS: CITY_BLOCKS_6F,
    // v4.1.0: 돌림판 휠 각도(시계 방향, 꼭대기 기준 라디안)를 3D 휠에 반영
    setRoulette(angle) { if (village && typeof village.setRoulette === 'function') village.setRoulette(angle); },
    getRouletteAngle() { return village && typeof village.getRouletteAngle === 'function' ? village.getRouletteAngle() : 0; },
    getFloor: () => floor,
    floorAt: (wx, wy) => (village && village.floorAt ? village.floorAt(wx, wy) : 0),
    nearestSeat, nearestInteract, seatById,
    seats: () => village.seats,
    interactives: () => village.interactives,
    stats: () => village.stats,
    spots: CITY_SPOTS,
    blocks: CITY_BLOCKS,
    houseKinds: HOUSE_KINDS,
    places: CITY_SPOTS,
    floorJobs: FLOOR_JOBS,
    _scene: scene,
    _camera: camera,
    _pickScene: pickSceneDebug,
    isContextLost() {
      try { const gl = renderer.getContext(); return Boolean(gl && gl.isContextLost && gl.isContextLost()); } catch (_) { return false; }
    },
    defaultRadius,
    setTheme() {},
    get canvas() { return canvas; }
  };
}

// ---------------------------------------------------------------------------
// Avatar builder 3D preview (rotating turntable) — original raw size (scale 1)
// ---------------------------------------------------------------------------
function createAvatarPreview(container) {
  if (!container) return null;
  let renderer = null;
  let scene = null, camera = null, rig = null, holder = null, blob = null, avatar = null;
  let running = false;
  let raf = null;
  let lastTs = 0;
  let themeMix = 0;
  let yaw = 0;
  let dragging = false, dragX = 0, dragY = 0, dragPitch = 0, autoPausedUntil = 0;
  let frames = 0;
  let cfg = normalizeAvatarCfg(null);
  let acc = [];
  let canvas = null;
  let resizeObserver = null;
  let disposed = false;

  function ensure() {
    if (renderer) return true;
    try {
      const mobile = detectMobile();
      const acquired = createGL2(mobile, true);
      if (!acquired) return false;
      canvas = acquired.canvas;
      renderer = new THREE.WebGLRenderer({
        canvas, context: acquired.gl, antialias: Boolean(acquired.attrs.antialias), alpha: true, depth: true, stencil: false,
        powerPreference: (acquired.attrs && acquired.attrs.powerPreference) || 'default'
      });
    } catch (err) {
      renderer = null;
      return false;
    }
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setPixelRatio(Math.min((typeof window !== 'undefined' && window.devicePixelRatio) || 1, detectMobile() ? 1.5 : 2));
    renderer.setClearColor(0x000000, 0);
    canvas = renderer.domElement;
    canvas.className = 'cav-3d-canvas';
    canvas.addEventListener('webglcontextlost', (event) => { if (!disposed) event.preventDefault(); }, false);
    container.appendChild(canvas);
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(30, 1, 1, 2400);
    camera.position.set(0, 84, 310);
    camera.lookAt(0, 56, 0);
    rig = makeLightRig(scene, { shadows: false });
    holder = new THREE.Group();
    scene.add(holder);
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
    // sparkles in preview backdrop
    const sp = mat('#fff2b0', { roughness: 0.3, emissive: '#ffd24d', emissiveDay: 0.5, emissiveNight: 1.8 });
    for (const [sx, sy, sz, sr] of [[-58, 112, -40, 3.2], [62, 92, -46, 2.6], [40, 132, -60, 2.2], [-44, 52, -52, 2]]) octaPreview(scene, sp, sr, sx, sy, sz);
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
    if (!w || !h) return;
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
    avatar = buildAvatar(cfg, 1, []);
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
    rig.apply(FLOOR_PALETTES[1], themeMix);
    setEmissiveMix(themeMix);
    renderer.toneMappingExposure = 1.05 - themeMix * 0.06;
    if (!dragging && ts > autoPausedUntil) {
      const sway = Math.sin((ts / 1000) * 0.82) * 0.62;
      yaw += (sway - yaw) * Math.min(1, dt * 2.4);
    }
    holder.rotation.y = yaw;
    holder.rotation.x = dragPitch * 0.45;
    holder.position.y = Math.sin((ts / 1000) * 1.6) * 3.5;
    holder.rotation.z = Math.sin((ts / 1000) * 0.9) * 0.02;
    if (avatar) avatar.tick(ts / 1000, 0, { sitting: false, dt });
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

function octaPreview(parent, material, r, x, y, z) {
  const m = new THREE.Mesh(G.octa(), material);
  m.scale.setScalar(r);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}

// ---------------------------------------------------------------------------
// Expose
// ---------------------------------------------------------------------------
let available = false;
try {
  // v4.0.1: 지원 확인용 컨텍스트를 만들되 강제 loseContext()는 하지 않고 보관해 첫 월드에 재사용합니다.
  probeCtx = createGL2(detectMobile(), false);
  available = Boolean(probeCtx);
} catch (_) { available = false; probeCtx = null; }

window.SUDACloud3D = {
  version: VERSION,
  three: THREE.REVISION,
  available,
  createWorld,
  createAvatarPreview,
  buildAvatar,
  // v4.0.1: 재시도 버튼에서 WebGL2 지원을 다시 확인합니다 (강제 loseContext 없음)
  refreshAvailability() {
    if (available) return true;
    available = redetectWebGL2();
    window.SUDACloud3D.available = available;
    return available;
  },
  WORLD: { width: WORLD_W, height: WORLD_H },
  CENTER: CITY_CENTER,
  FLOORS: FLOOR_PALETTES.slice(1),
  FLOOR_JOBS,
  BLOCKS: CITY_BLOCKS,
  BLOCKS_6F: CITY_BLOCKS_6F,
  VAULT_SLOTS,
  HOUSE_ROOM,
  SPOTS: CITY_SPOTS,
  HOUSE_KINDS,
  WEAPON_SHOP,
  SKIN_SPECS,
  AVATAR_SCALE,
  AVATAR_HEIGHT,
  AVATAR_HIP_WORLD,
  world: null,
  preview: null
};
try {
  window.dispatchEvent(new CustomEvent('sudabang:cloud3d-ready', { detail: window.SUDACloud3D }));
} catch (_) {}
