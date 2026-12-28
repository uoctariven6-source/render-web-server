// 수다방 v5.0.0 · 7층 클래시 로얄 미니게임 (cloud-royale.js)
// - 프린세스 타워 2 + 킹 타워 1 (양측) · 엘릭서 자동 충전 · 4장 카드 덱 · 유닛 배치·진격·교전
// - AI 대전 및 같은 방(7층) 유저 대전 지원 (서버 cloud-royale-join / cloud-royale-action 릴레이)
// - 순수 로직(createBattle)은 Node 테스트에서도 실행 가능하도록 DOM 의존 없이 작성합니다.
export const ROYALE_VERSION = '5.0.0';
export const ROYALE_ARENA = { w: 480, h: 720, riverY: 360, bridgeX: [120, 360] };
export const ROYALE_ELIXIR = { max: 10, regenMs: 2800, start: 5 };
export const ROYALE_CARDS = [
  { id: 'knight', name: '기사', cost: 3, hp: 90, damage: 12, attackMs: 800, range: 34, speed: 42, radius: 13, color: '#3b7bdb' },
  { id: 'archer', name: '궁수', cost: 3, hp: 50, damage: 9, attackMs: 700, range: 120, speed: 44, radius: 11, color: '#7a5ad8' },
  { id: 'giant', name: '대형 병사', cost: 5, hp: 220, damage: 20, attackMs: 1200, range: 36, speed: 30, radius: 17, color: '#d88a2a' },
  { id: 'goblin', name: '고블린', cost: 2, hp: 36, damage: 7, attackMs: 500, range: 28, speed: 62, radius: 10, color: '#3fa860' }
];
export const ROYALE_DECK = ['knight', 'archer', 'giant', 'goblin', 'goblin', 'archer', 'knight', 'giant'];

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

export function createTowers() {
  // side 'bottom' (left player, y > river) · 'top' (right player / AI, y < river)
  return {
    bottom: [
      { id: 'bottom-princess-l', kind: 'princess', side: 'bottom', x: 100, y: 520, hp: 120, maxHp: 120, range: 110, damage: 10, attackMs: 800, attackAt: 0 },
      { id: 'bottom-princess-r', kind: 'princess', side: 'bottom', x: 380, y: 520, hp: 120, maxHp: 120, range: 110, damage: 10, attackMs: 800, attackAt: 0 },
      { id: 'bottom-king', kind: 'king', side: 'bottom', x: 240, y: 640, hp: 240, maxHp: 240, range: 120, damage: 16, attackMs: 1000, attackAt: 0, active: false }
    ],
    top: [
      { id: 'top-princess-l', kind: 'princess', side: 'top', x: 100, y: 200, hp: 120, maxHp: 120, range: 110, damage: 10, attackMs: 800, attackAt: 0 },
      { id: 'top-princess-r', kind: 'princess', side: 'top', x: 380, y: 200, hp: 120, maxHp: 120, range: 110, damage: 10, attackMs: 800, attackAt: 0 },
      { id: 'top-king', kind: 'king', side: 'top', x: 240, y: 80, hp: 240, maxHp: 240, range: 120, damage: 16, attackMs: 1000, attackAt: 0, active: false }
    ]
  };
}

export function createBattle(opts = {}) {
  const state = {
    towers: createTowers(),
    units: [],
    elixir: { bottom: ROYALE_ELIXIR.start, top: ROYALE_ELIXIR.start },
    cycles: { bottom: 0, top: 0 },
    time: 0,
    winner: null,
    aiTimer: 0,
    vsAI: Boolean(opts.vsAI),
    playerSide: opts.playerSide === 'top' ? 'top' : 'bottom',
    log: []
  };
  const regenMs = opts.regenMs || ROYALE_ELIXIR.regenMs;
  const maxElixir = ROYALE_ELIXIR.max;

  function handOf(side) {
    const c = state.cycles[side] || 0;
    return [0, 1, 2, 3].map((i) => ROYALE_DECK[(c + i) % ROYALE_DECK.length]);
  }
  function cardCost(cardId) {
    const c = ROYALE_CARDS.find((x) => x.id === cardId);
    return c ? c.cost : 99;
  }
  function canDeploy(side, cardIndex, x, y) {
    if (state.winner) return false;
    const hand = handOf(side);
    const cardId = hand[cardIndex];
    const card = ROYALE_CARDS.find((c) => c.id === cardId);
    if (!card) return false;
    if (state.elixir[side] < card.cost) return false;
    if (side === 'bottom') {
      if (y < ROYALE_ARENA.riverY + 12 || y > ROYALE_ARENA.h - 16 || x < 18 || x > ROYALE_ARENA.w - 18) return false;
    } else {
      if (y > ROYALE_ARENA.riverY - 12 || y < 16 || x < 18 || x > ROYALE_ARENA.w - 18) return false;
    }
    return true;
  }
  function deploy(side, cardIndex, x, y) {
    if (!canDeploy(side, cardIndex, x, y)) return null;
    const hand = handOf(side);
    const cardId = hand[cardIndex];
    const card = ROYALE_CARDS.find((c) => c.id === cardId);
    state.elixir[side] = Math.max(0, state.elixir[side] - card.cost);
    state.cycles[side] = (state.cycles[side] || 0) + 1;
    const cx = clamp(Number(x) || (side === 'bottom' ? 240 : 240), 18, ROYALE_ARENA.w - 18);
    const cy = clamp(Number(y) || (side === 'bottom' ? 450 : 270), side === 'bottom' ? ROYALE_ARENA.riverY + 14 : 16, side === 'bottom' ? ROYALE_ARENA.h - 18 : ROYALE_ARENA.riverY - 14);
    const unit = {
      id: `u${state.units.length + 1}_${side}_${Math.round(cx)}_${Math.round(cy)}`,
      side, card: card.id, name: card.name, x: cx, y: cy,
      hp: card.hp, maxHp: card.hp, damage: card.damage, attackMs: card.attackMs, range: card.range,
      speed: card.speed, radius: card.radius, color: card.color, attackAt: 0, alive: true, lane: cx < 240 ? 0 : 1
    };
    state.units.push(unit);
    state.log.push(`${side === 'bottom' ? '아군' : '상대'} ${card.name} 배치`);
    if (state.log.length > 40) state.log.splice(0, state.log.length - 40);
    return unit;
  }
  function enemyOf(side) { return side === 'bottom' ? 'top' : 'bottom'; }
  function towersOf(side) { return state.towers[side]; }
  function livingTowers(side) { return state.towers[side].filter((t) => t.hp > 0); }

  function nearestTarget(unit) {
    const foe = enemyOf(unit.side);
    // 유닛이 가까우면 유닛, 아니면 진격 방향의 가장 가까운 타워
    let best = null;
    let bestD = Infinity;
    for (const u of state.units) {
      if (!u.alive || u.side === unit.side) continue;
      const d = Math.hypot(u.x - unit.x, u.y - unit.y);
      if (d < bestD && d <= unit.range + 90) { best = u; bestD = d; }
    }
    if (best) return { kind: 'unit', ref: best, d: bestD };
    for (const t of state.towers[foe]) {
      if (t.hp <= 0) continue;
      if (t.kind === 'king' && !t.active) {
        // 킹 타워는 프린세스 타워가 하나라도 남아 있으면 비활성(직접 공격 대상이 아님)
        if (state.towers[foe].some((p) => p.kind === 'princess' && p.hp > 0)) continue;
      }
      const d = Math.hypot(t.x - unit.x, t.y - unit.y);
      if (d < bestD) { best = t; bestD = d; best = { ...t, __kind: 'tower' }; }
    }
    return best ? { kind: 'tower', ref: best, d: Math.hypot(best.x - unit.x, best.y - unit.y) } : null;
  }

  function damageTower(t, dmg) {
    const real = state.towers[t.side].find((x) => x.id === t.id);
    if (!real || real.hp <= 0) return;
    real.hp = Math.max(0, real.hp - dmg);
    if (real.kind === 'king') real.active = true;
    if (real.kind === 'princess') {
      // 프린세스 타워가 무너지면 킹 타워 활성화
      const king = state.towers[real.side].find((x) => x.kind === 'king');
      if (king) king.active = true;
    }
    if (real.kind === 'king' && real.hp <= 0 && !state.winner) {
      state.winner = enemyOf(real.side);
      state.log.push(state.winner === 'bottom' ? '승리! 상대 킹 타워를 무너뜨렸어요!' : '패배… 아군 킹 타워가 무너졌어요.');
    }
  }

  function tick(dt) {
    if (state.winner) return state;
    const step = Math.min(0.1, Math.max(0, dt || 0));
    state.time += step;
    // 엘릭서 자동 충전
    for (const side of ['bottom', 'top']) {
      state.elixir[side] = Math.min(maxElixir, state.elixir[side] + (step * 1000) / regenMs);
    }
    // 유닛 이동·교전
    const nowMs = state.time * 1000;
    for (const u of state.units) {
      if (!u.alive) continue;
      const tgt = nearestTarget(u);
      if (!tgt) continue;
      if (tgt.d <= u.range) {
        if (nowMs - u.attackAt >= u.attackMs) {
          u.attackAt = nowMs;
          if (tgt.kind === 'unit') {
            tgt.ref.hp = Math.max(0, tgt.ref.hp - u.damage);
            if (tgt.ref.hp <= 0) tgt.ref.alive = false;
          } else {
            damageTower(tgt.ref, u.damage);
          }
        }
      } else {
        const dx = tgt.ref.x - u.x;
        const dy = tgt.ref.y - u.y;
        const d = Math.hypot(dx, dy) || 1;
        const nx = u.x + (dx / d) * u.speed * step;
        const ny = u.y + (dy / d) * u.speed * step;
        u.x = clamp(nx, 12, ROYALE_ARENA.w - 12);
        u.y = clamp(ny, 10, ROYALE_ARENA.h - 10);
      }
    }
    // 타워 방어 사격
    for (const side of ['bottom', 'top']) {
      for (const t of state.towers[side]) {
        if (t.hp <= 0) continue;
        if (t.kind === 'king' && !t.active) continue;
        if (nowMs - t.attackAt < t.attackMs) continue;
        let best = null; let bd = Infinity;
        for (const u of state.units) {
          if (!u.alive || u.side === side) continue;
          const d = Math.hypot(u.x - t.x, u.y - t.y);
          if (d <= t.range && d < bd) { best = u; bd = d; }
        }
        if (best) {
          t.attackAt = nowMs;
          best.hp = Math.max(0, best.hp - t.damage);
          if (best.hp <= 0) best.alive = false;
        }
      }
    }
    state.units = state.units.filter((u) => u.alive || u.hp > 0);
    for (const u of state.units) if (u.hp <= 0) u.alive = false;
    state.units = state.units.filter((u) => u.alive);
    // AI 대전
    if (state.vsAI && !state.winner) {
      state.aiTimer += step;
      if (state.aiTimer >= 2.4) {
        state.aiTimer = 0;
        const aiSide = enemyOf(state.playerSide);
        const hand = handOf(aiSide);
        const affordable = hand.map((id, i) => ({ id, i })).filter((h) => cardCost(h.id) <= state.elixir[aiSide]);
        if (affordable.length) {
          const pick = affordable[Math.floor(Math.random() * affordable.length)];
          // 아군 유닛이 많은 라인에 방어 배치, 없으면 무작위 라인
          const foes = state.units.filter((u) => u.side === state.playerSide);
          let lane = Math.random() < 0.5 ? 0 : 1;
          if (foes.length) {
            const avgX = foes.reduce((s, u) => s + u.x, 0) / foes.length;
            lane = avgX < 240 ? 0 : 1;
          }
          const x = lane === 0 ? 120 + Math.random() * 60 : 300 + Math.random() * 60;
          const y = aiSide === 'top' ? 300 - Math.random() * 80 : 420 + Math.random() * 80;
          deploy(aiSide, pick.i, x, y);
        }
      }
    }
    return state;
  }

  return {
    state, tick, deploy, canDeploy, handOf, cardCost,
    getSnapshot() {
      return {
        winner: state.winner, time: state.time,
        elixir: { bottom: Math.round(state.elixir.bottom * 10) / 10, top: Math.round(state.elixir.top * 10) / 10 },
        hands: { bottom: handOf('bottom'), top: handOf('top') },
        towers: state.towers,
        units: state.units.map((u) => ({ id: u.id, side: u.side, card: u.card, name: u.name, x: Math.round(u.x), y: Math.round(u.y), hp: u.hp, maxHp: u.maxHp, color: u.color, radius: u.radius })),
        log: state.log.slice(-8)
      };
    }
  };
}

// ---------------------------------------------------------------------------
// 브라우저 캔버스 게임 (DOM 이 있을 때만 사용)
// ---------------------------------------------------------------------------
export function createGame(canvas, opts = {}) {
  const ctx = canvas ? canvas.getContext('2d') : null;
  const battle = createBattle({ vsAI: opts.vsAI !== false, playerSide: opts.side === 'top' ? 'top' : 'bottom' });
  let raf = null;
  let last = 0;
  let running = false;
  let frames = 0;
  let lastGameError = null;
  let selectedCard = 0;
  let onAction = typeof opts.onAction === 'function' ? opts.onAction : null;
  let onState = typeof opts.onState === 'function' ? opts.onState : null;
  let onEnd = typeof opts.onEnd === 'function' ? opts.onEnd : null;
  const remoteSide = battle.state.playerSide === 'bottom' ? 'top' : 'bottom';
  const floaters = [];

  function drawTower(t) {
    if (t.hp <= 0) return;
    const isKing = t.kind === 'king';
    const base = t.side === 'bottom' ? '#3b7bdb' : '#e04a5a';
    ctx.fillStyle = t.side === 'bottom' ? '#d8e6ff' : '#ffdcdc';
    ctx.beginPath();
    ctx.arc(t.x, t.y, isKing ? 24 : 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = base;
    ctx.beginPath();
    ctx.arc(t.x, t.y, isKing ? 17 : 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd24d';
    ctx.beginPath();
    ctx.arc(t.x, t.y - (isKing ? 19 : 15), 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#17224d';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${isKing ? '킹' : '프린세스'} ${Math.max(0, Math.round(t.hp))}`, t.x, t.y + (isKing ? 36 : 30));
  }

  function draw() {
    if (!ctx) return;
    const W = ROYALE_ARENA.w, H = ROYALE_ARENA.h;
    // 잔디 + 강 + 다리
    ctx.fillStyle = '#8fd68e';
    ctx.fillRect(0, 0, W, H / 2);
    ctx.fillStyle = '#9fe0a8';
    ctx.fillRect(0, H / 2, W, H / 2);
    ctx.fillStyle = '#6fc8ff';
    ctx.fillRect(0, ROYALE_ARENA.riverY - 16, W, 32);
    ctx.fillStyle = '#c99b6e';
    for (const bx of ROYALE_ARENA.bridgeX) ctx.fillRect(bx - 28, ROYALE_ARENA.riverY - 22, 56, 44);
    // 타워
    for (const side of ['top', 'bottom']) for (const t of battle.state.towers[side]) drawTower(t);
    // 유닛
    for (const u of battle.state.units) {
      ctx.fillStyle = u.color;
      ctx.beginPath();
      ctx.arc(u.x, u.y, u.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.35)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      // HP 바
      const w = u.radius * 2;
      ctx.fillStyle = 'rgba(20,28,50,0.55)';
      ctx.fillRect(u.x - w / 2, u.y - u.radius - 7, w, 4);
      ctx.fillStyle = u.side === 'bottom' ? '#4f8aff' : '#ff6b6b';
      ctx.fillRect(u.x - w / 2, u.y - u.radius - 7, w * Math.max(0, u.hp / u.maxHp), 4);
    }
    // 총알 이펙트(플로터)
    for (const f of floaters) {
      ctx.globalAlpha = Math.max(0, 1 - f.age / f.ttl);
      ctx.fillStyle = f.color;
      ctx.beginPath();
      ctx.arc(f.x, f.y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // 배치 가능 영역 안내(선택 카드가 있을 때)
    if (selectedCard != null) {
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.setLineDash([6, 6]);
      const y0 = battle.state.playerSide === 'bottom' ? ROYALE_ARENA.riverY + 12 : 12;
      const h0 = ROYALE_ARENA.riverY - 24;
      ctx.strokeRect(12, y0, W - 24, h0);
      ctx.setLineDash([]);
    }
  }

  function emitState() {
    if (!onState) return;
    const snap = battle.getSnapshot();
    snap.selectedCard = selectedCard;
    snap.playerSide = battle.state.playerSide;
    snap.elixirMine = snap.elixir[battle.state.playerSide];
    snap.hand = battle.handOf(battle.state.playerSide);
    snap.cards = snap.hand.map((id) => ROYALE_CARDS.find((c) => c.id === id));
    snap.winner = battle.state.winner;
    onState(snap);
  }

  function step(ts) {
    if (!running) return;
    try {
      frames += 1;
      const dt = last ? Math.min(0.05, (ts - last) / 1000) : 0.016;
      last = ts;
      const before = battle.state.units.length;
      battle.tick(dt);
      for (const f of floaters) f.age += dt * 1000;
      while (floaters.length && floaters[0].age > floaters[0].ttl) floaters.shift();
      if (battle.state.units.length !== before) emitState();
      draw();
      if (battle.state.winner) {
        running = false;
        emitState();
        if (onEnd) onEnd({ winner: battle.state.winner, won: battle.state.winner === battle.state.playerSide, snapshot: battle.getSnapshot() });
        return;
      }
      raf = requestAnimationFrame(step);
    } catch (err) {
      lastGameError = String((err && err.stack) || err);
      running = false;
    }
  }

  function deployAt(x, y) {
    if (battle.state.winner) return null;
    const side = battle.state.playerSide;
    if (!battle.canDeploy(side, selectedCard, x, y)) return null;
    const unit = battle.deploy(side, selectedCard, x, y);
    if (unit && onAction) onAction({ type: 'deploy', cardIndex: selectedCard, x: unit.x, y: unit.y });
    emitState();
    return unit;
  }

  function applyRemoteAction(action) {
    if (!action || action.type !== 'deploy') return;
    // 상대 카드 인덱스는 상대 핸드 기준 → 그대로 deploy
    const unit = battle.deploy(remoteSide, action.cardIndex, action.x, action.y);
    if (unit) {
      floaters.push({ x: unit.x, y: unit.y, age: 0, ttl: 500, color: '#ffffff' });
      emitState();
    }
  }

  function onPointer(ev) {
    if (!canvas || !running) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((ev.clientX - rect.left) / rect.width) * ROYALE_ARENA.w;
    const y = ((ev.clientY - rect.top) / rect.height) * ROYALE_ARENA.h;
    const unit = deployAt(x, y);
    if (unit) floaters.push({ x, y, age: 0, ttl: 400, color: '#ffffff' });
  }
  if (canvas) canvas.addEventListener('pointerdown', onPointer);

  return {
    battle,
    start({ vsAI = true, side } = {}) {
      battle.state.vsAI = Boolean(vsAI);
      if (side === 'top' || side === 'bottom') battle.state.playerSide = side;
      running = true;
      last = 0;
      emitState();
      raf = requestAnimationFrame(step);
    },
    stop() {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = null;
    },
    setCard(i) { selectedCard = Math.max(0, Math.min(3, Number(i) || 0)); emitState(); },
    // 테스트·검증용: 지정한 초만큼 시뮬레이션을 고정 스텝(0.05s)으로 진행합니다 (저fps 환경에서도 규칙 검증).
    advance(seconds) {
      const total = Math.max(0, Number(seconds) || 0);
      const steps = Math.min(1200, Math.max(1, Math.round(total / 0.05)));
      for (let i = 0; i < steps; i += 1) battle.tick(0.05);
      emitState();
      draw();
      return battle.getSnapshot();
    },
    deployAt,
    applyRemoteAction,
    getSnapshot: () => battle.getSnapshot(),
    isRunning: () => running,
    getDebug: () => ({ running, frames, error: lastGameError, raf: Boolean(raf), time: battle.state.time }),
    destroy() {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      if (canvas) canvas.removeEventListener('pointerdown', onPointer);
    }
  };
}

try {
  if (typeof window !== 'undefined') {
    window.SUDACloudRoyale = {
      version: ROYALE_VERSION, ARENA: ROYALE_ARENA, ELIXIR: ROYALE_ELIXIR, CARDS: ROYALE_CARDS, DECK: ROYALE_DECK,
      createBattle, createGame, createTowers
    };
    window.dispatchEvent(new CustomEvent('sudabang:cloudroyale-ready', { detail: window.SUDACloudRoyale }));
  }
} catch (_) {}
