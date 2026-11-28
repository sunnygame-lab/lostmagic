// ============================================================
// 遊戲核心邏輯：地圖渲染、動態 Q版步行、四格戰鬥／治療動畫、AI 與介面
// ============================================================
(() => {
// ============================================================
// 3. GAME STATE
// ============================================================
const state = {
  chapterIdx: 0,
  roster: createInitialRoster(),
  units: [],
  map: [],
  turn: 1,
  phase: 'player',
  cursor: { x: 2, y: 7 },
  selectedUnit: null,
  moveOrigin: null,
  mode: 'idle',
  moveTiles: new Map(),
  attackTiles: new Set(),
  healTiles: new Set(),
  hoverPath: [],
  showDanger: false,
  dangerTiles: new Set(),
  showBattleAnim: true,
  pendingCombat: null,
  floatingTexts: [],
  mapEffects: [],
  dustPuffs: [],
  animTime: 0,
  lastInspectedId: null,
  statusModalUnit: null,
  statusArtMode: 'card',
  statusQuoteIdx: 0,
  hudUnit: null,
  logs: []
};

const terrainCache = document.createElement('canvas');
const tcCtx = terrainCache.getContext('2d');
let terrainCacheDirty = true;

// ============================================================
// 4. DOM REFERENCES
// ============================================================
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const battleCanvas = document.getElementById('battle-canvas');
const bCtx = battleCanvas.getContext('2d');

const ui = {
  chapterLabel: document.getElementById('chapter-label'),
  objectiveLabel: document.getElementById('objective-label'),
  turnBadge: document.getElementById('turn-badge'),
  phaseIndicator: document.getElementById('phase-indicator'),
  btnDanger: document.getElementById('btn-danger'),
  btnAnim: document.getElementById('btn-anim'),
  btnSound: document.getElementById('btn-sound'),
  btnVoice: document.getElementById('btn-voice'),
  btnLog: document.getElementById('btn-log'),
  btnChapters: document.getElementById('btn-chapters'),
  floatingUnitHud: document.getElementById('floating-unit-hud'),
  fieldMenu: document.getElementById('field-menu'),
  fmRoster: document.getElementById('fm-roster'),
  fmReadyBadge: document.getElementById('fm-ready-badge'),
  fmLog: document.getElementById('fm-log'),
  fmEndTurn: document.getElementById('fm-end-turn'),
  fmCancel: document.getElementById('fm-cancel'),
  rosterModal: document.getElementById('roster-modal'),
  rmClose: document.getElementById('rm-close'),
  rmCloseX: document.getElementById('rm-close-x'),
  logModal: document.getElementById('log-modal'),
  lmClose: document.getElementById('lm-close'),
  lmCloseX: document.getElementById('lm-close-x'),
  statusHint: document.getElementById('status-hint'),
  phaseBannerHost: document.getElementById('phase-banner-host'),
  actionMenu: document.getElementById('action-menu'),
  actionUnitName: document.getElementById('action-unit-name'),
  actAttack: document.getElementById('act-attack'),
  actHeal: document.getElementById('act-heal'),
  actItem: document.getElementById('act-item'),
  actItemCount: document.getElementById('act-item-count'),
  actWait: document.getElementById('act-wait'),
  actCancel: document.getElementById('act-cancel'),
  forecastModal: document.getElementById('forecast-modal'),
  fcTriNote: document.getElementById('fc-tri-note'),
  fcCounterBadge: document.getElementById('fc-counter-badge'),
  fcAtkImg: document.getElementById('fc-atk-img'),
  fcAtkName: document.getElementById('fc-atk-name'),
  fcAtkWeapon: document.getElementById('fc-atk-weapon'),
  fcAtkArrow: document.getElementById('fc-atk-arrow'),
  fcAtkHp: document.getElementById('fc-atk-hp'),
  fcAtkDmg: document.getElementById('fc-atk-dmg'),
  fcAtkHit: document.getElementById('fc-atk-hit'),
  fcAtkCrit: document.getElementById('fc-atk-crit'),
  fcDefImg: document.getElementById('fc-def-img'),
  fcDefName: document.getElementById('fc-def-name'),
  fcDefWeapon: document.getElementById('fc-def-weapon'),
  fcDefArrow: document.getElementById('fc-def-arrow'),
  fcDefHp: document.getElementById('fc-def-hp'),
  fcDefDmg: document.getElementById('fc-def-dmg'),
  fcDefHit: document.getElementById('fc-def-hit'),
  fcDefCrit: document.getElementById('fc-def-crit'),
  fcConfirm: document.getElementById('fc-confirm'),
  fcCancel: document.getElementById('fc-cancel'),
  battleOverlay: document.getElementById('battle-overlay'),
  battleStage: document.getElementById('battle-stage'),
  battleSkillTag: document.getElementById('battle-skill-tag'),
  battleCutin: document.getElementById('battle-cutin'),
  cutinImg: document.getElementById('cutin-img'),
  cutinQuote: document.getElementById('cutin-quote'),
  btLeftName: document.getElementById('bt-left-name'),
  btLeftHpText: document.getElementById('bt-left-hp-text'),
  btLeftHpBar: document.getElementById('bt-left-hp-bar'),
  btLeftMeta: document.getElementById('bt-left-meta'),
  btRightName: document.getElementById('bt-right-name'),
  btRightHpText: document.getElementById('bt-right-hp-text'),
  btRightHpBar: document.getElementById('bt-right-hp-bar'),
  btRightMeta: document.getElementById('bt-right-meta'),
  btLogLine: document.getElementById('bt-log-line'),
  levelupModal: document.getElementById('levelup-modal'),
  luImg: document.getElementById('lu-img'),
  luTitle: document.getElementById('lu-title'),
  luGrid: document.getElementById('lu-grid'),
  luClose: document.getElementById('lu-close'),
  resultModal: document.getElementById('result-modal'),
  resBadge: document.getElementById('res-badge'),
  resTitle: document.getElementById('res-title'),
  resDesc: document.getElementById('res-desc'),
  resStats: document.getElementById('res-stats'),
  resPrimary: document.getElementById('res-primary'),
  resSecondary: document.getElementById('res-secondary'),
  statusModal: document.getElementById('status-modal'),
  smTeamBadge: document.getElementById('sm-team-badge'),
  smCloseX: document.getElementById('sm-close-x'),
  smArtStage: document.getElementById('sm-art-stage'),
  smToggleArt: document.getElementById('sm-toggle-art'),
  smQuote: document.getElementById('sm-quote'),
  smFullImg: document.getElementById('sm-full-img'),
  smName: document.getElementById('sm-name'),
  smCls: document.getElementById('sm-cls'),
  smLv: document.getElementById('sm-lv'),
  smExp: document.getElementById('sm-exp'),
  smPotions: document.getElementById('sm-potions'),
  smHpText: document.getElementById('sm-hp-text'),
  smHpBar: document.getElementById('sm-hp-bar'),
  smStatsBars: document.getElementById('sm-stats-bars'),
  smWeaponName: document.getElementById('sm-weapon-name'),
  smSkillName: document.getElementById('sm-skill-name'),
  smWeaponMeta: document.getElementById('sm-weapon-meta'),
  smActHere: document.getElementById('sm-act-here'),
  smClose: document.getElementById('sm-close'),
  hudPortraitBtn: document.getElementById('hud-portrait-btn'),
  voiceModal: document.getElementById('voice-modal'),
  vmLoadedBadge: document.getElementById('vm-loaded-badge'),
  vmCloseX: document.getElementById('vm-close-x'),
  vmToggle: document.getElementById('vm-toggle'),
  vmFileInput: document.getElementById('vm-file-input'),
  vmScriptList: document.getElementById('vm-script-list'),
  vmClose: document.getElementById('vm-close'),
  chapterModal: document.getElementById('chapter-modal'),
  chList: document.getElementById('ch-list'),
  chClose: document.getElementById('ch-close'),
  chResetRoster: document.getElementById('ch-reset-roster'),
  hudPortraitImg: document.getElementById('hud-portrait-img'),
  hudName: document.getElementById('hud-name'),
  hudTeamTag: document.getElementById('hud-team-tag'),
  hudLv: document.getElementById('hud-lv'),
  hudHpText: document.getElementById('hud-hp-text'),
  hudHpBar: document.getElementById('hud-hp-bar'),
  hudWeapon: document.getElementById('hud-weapon'),
  terIcon: document.getElementById('ter-icon'),
  terName: document.getElementById('ter-name'),
  terNote: document.getElementById('ter-note'),
  terDef: document.getElementById('ter-def'),
  terAvo: document.getElementById('ter-avo'),
  rosterCount: document.getElementById('roster-count'),
  rosterList: document.getElementById('roster-list'),
  battleLog: document.getElementById('battle-log')
};

// ============================================================
// 5. UTILITY & LOGGING
// ============================================================
const keyOf = (x, y) => `${x},${y}`;
const inBounds = (x, y) => x >= 0 && x < COLS && y >= 0 && y < ROWS;
const manhattan = (ax, ay, bx, by) => Math.abs(ax - bx) + Math.abs(ay - by);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const tileHash = (x, y, s = 0) => {
  const n = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453;
  return n - Math.floor(n);
};

function unitAt(x, y, excludeId = null) {
  return state.units.find((u) => u.alive && u.x === x && u.y === y && u.id !== excludeId) || null;
}

function addLog(msg, tone = 'normal') {
  state.logs.unshift({ msg, tone });
  if (state.logs.length > 25) state.logs.pop();
  ui.battleLog.innerHTML = state.logs
    .map((item) => {
      const cls =
        item.tone === 'good' ? 'text-emerald-300' :
        item.tone === 'bad' ? 'text-rose-300' :
        item.tone === 'gold' ? 'text-amber-300 font-semibold' :
        'text-slate-300';
      return `<div class="${cls} leading-snug">• ${item.msg}</div>`;
    })
    .join('');
}

function addFloatingText(x, y, text, color = '#fde047') {
  state.floatingTexts.push({ x, y, text, color, life: 1.0 });
}

function addMapEffect(x, y, type) {
  state.mapEffects.push({ x, y, type, life: 1.0 });
}

function spawnDust(x, y) {
  state.dustPuffs.push({ x, y, r: 4, life: 1.0 });
}

function showPhaseBanner(isPlayer) {
  AudioFX.phase(isPlayer);
  const bg = isPlayer
    ? 'bg-gradient-to-r from-transparent via-blue-800/95 to-transparent border-y-2 border-amber-300'
    : 'bg-gradient-to-r from-transparent via-red-800/95 to-transparent border-y-2 border-amber-300';
  const title = isPlayer ? 'PLAYER PHASE' : 'ENEMY PHASE';
  const sub = isPlayer ? `第 ${state.turn} 回合 — 我方行動` : `第 ${state.turn} 回合 — 敵軍行動`;
  ui.phaseBannerHost.innerHTML = `
    <div class="phase-banner ${bg} py-3 text-center shadow-2xl">
      <div class="font-title text-xl sm:text-2xl font-black tracking-[0.22em] text-amber-200 drop-shadow">${title}</div>
      <div class="text-sm font-bold text-white/95 mt-0.5">${sub}</div>
    </div>
  `;
  setTimeout(() => { ui.phaseBannerHost.innerHTML = ''; }, 1400);
}

// ============================================================
// 6. PATHFINDING, STEP-BY-STEP WALKING & COMBAT MATH
// ============================================================
function computeMovementRange(unit) {
  const visited = new Map();
  const queue = [{ x: unit.x, y: unit.y, cost: 0, parent: null }];
  visited.set(keyOf(unit.x, unit.y), { x: unit.x, y: unit.y, cost: 0, parent: null });

  while (queue.length > 0) {
    queue.sort((a, b) => a.cost - b.cost);
    const cur = queue.shift();
    const dirs = [[1,0],[-1,0],[0,1],[0,-1]];
    for (const [dx, dy] of dirs) {
      const nx = cur.x + dx;
      const ny = cur.y + dy;
      if (!inBounds(nx, ny)) continue;
      const ter = TERRAIN[state.map[ny][nx]];
      if (!ter.passable) continue;
      const occ = unitAt(nx, ny);
      if (occ && occ.team !== unit.team) continue;
      const stepCost = unit.role === 'cavalier' && ter.id === 1 ? 2 : ter.cost;
      const newCost = cur.cost + stepCost;
      if (newCost > unit.mov) continue;
      const k = keyOf(nx, ny);
      if (!visited.has(k) || visited.get(k).cost > newCost) {
        const node = { x: nx, y: ny, cost: newCost, parent: cur };
        visited.set(k, node);
        queue.push(node);
      }
    }
  }

  for (const [k, node] of visited.entries()) {
    const occ = unitAt(node.x, node.y, unit.id);
    if (occ) visited.delete(k);
  }
  return visited;
}

function extractPath(moveMap, tx, ty) {
  const node = moveMap.get(keyOf(tx, ty));
  if (!node) return [{ x: tx, y: ty }];
  const path = [];
  let cur = node;
  while (cur) {
    path.unshift({ x: cur.x, y: cur.y });
    cur = cur.parent;
  }
  return path;
}

async function walkUnitAlongPath(u, path) {
  if (!path || path.length <= 1) {
    u.x = path && path[0] ? path[0].x : u.x;
    u.y = path && path[0] ? path[0].y : u.y;
    u.rx = u.x;
    u.ry = u.y;
    return;
  }
  u.walking = true;
  for (let i = 1; i < path.length; i++) {
    const prev = path[i - 1];
    const next = path[i];
    if (next.x < prev.x) u.facing = -1;
    else if (next.x > prev.x) u.facing = 1;
    AudioFX.step();
    spawnDust(prev.x, prev.y);
    const steps = 7;
    for (let s = 1; s <= steps; s++) {
      const p = s / steps;
      u.rx = prev.x + (next.x - prev.x) * p;
      u.ry = prev.y + (next.y - prev.y) * p;
      u.walkPhase = (i * steps + s) * 0.9;
      await sleep(16);
    }
    u.x = next.x;
    u.y = next.y;
    u.rx = next.x;
    u.ry = next.y;
  }
  u.walking = false;
  u.walkPhase = 0;
}

function computeAttackTilesFrom(unit, moveMap) {
  const w = WEAPONS[unit.weaponKey];
  const atkSet = new Set();
  if (w.type === 'staff') return atkSet;
  for (const node of moveMap.values()) {
    for (let dy = -w.maxR; dy <= w.maxR; dy++) {
      for (let dx = -w.maxR; dx <= w.maxR; dx++) {
        const dist = Math.abs(dx) + Math.abs(dy);
        if (dist < w.minR || dist > w.maxR) continue;
        const tx = node.x + dx;
        const ty = node.y + dy;
        if (inBounds(tx, ty)) atkSet.add(keyOf(tx, ty));
      }
    }
  }
  return atkSet;
}

function computeSinglePosAttackTargets(unit) {
  const w = WEAPONS[unit.weaponKey];
  const targets = [];
  if (w.type === 'staff') return targets;
  for (const other of state.units) {
    if (!other.alive || other.team === unit.team) continue;
    const d = manhattan(unit.x, unit.y, other.x, other.y);
    if (d >= w.minR && d <= w.maxR) targets.push(other);
  }
  return targets;
}

function computeHealTargets(unit) {
  const w = WEAPONS[unit.weaponKey];
  if (w.type !== 'staff') return [];
  return state.units.filter(
    (other) =>
      other.alive &&
      other.team === unit.team &&
      other.id !== unit.id &&
      other.hp < other.maxHp &&
      manhattan(unit.x, unit.y, other.x, other.y) === 1
  );
}

function recomputeDangerZone() {
  state.dangerTiles.clear();
  if (!state.showDanger) return;
  for (const u of state.units) {
    if (!u.alive || u.team !== 'enemy') continue;
    const m = computeMovementRange(u);
    const a = computeAttackTilesFrom(u, m);
    for (const k of a) state.dangerTiles.add(k);
  }
}

function calcCombatForecast(attacker, defender) {
  const aw = WEAPONS[attacker.weaponKey];
  const dw = WEAPONS[defender.weaponKey];
  const dist = manhattan(attacker.x, attacker.y, defender.x, defender.y);

  const aTer = TERRAIN[state.map[attacker.y][attacker.x]];
  const dTer = TERRAIN[state.map[defender.y][defender.x]];

  const tri = getTriangleAdvantage(aw.type, dw.type);
  const defTri = -tri;

  const atkMtBonus = tri === 1 ? 1 : tri === -1 ? -1 : 0;
  const atkHitBonus = tri === 1 ? 15 : tri === -1 ? -15 : 0;

  const atkDefStat = aw.isMagic ? defender.res : defender.def + dTer.def;
  const atkDmg = Math.max(0, attacker.atk + aw.mt + atkMtBonus - atkDefStat);
  const atkHit = clamp(aw.hit + attacker.skl * 2 - (defender.spd * 2 + dTer.avo) + atkHitBonus, 10, 100);
  const atkCrit = clamp(aw.crit + Math.floor(attacker.skl / 2) - Math.floor(defender.spd / 3), 0, 100);
  const atkDouble = attacker.spd - defender.spd >= 4;

  const canCounter = dw.type !== 'staff' && dist >= dw.minR && dist <= dw.maxR;
  let defDmg = 0, defHit = 0, defCrit = 0, defDouble = false;
  if (canCounter) {
    const defMtBonus = defTri === 1 ? 1 : defTri === -1 ? -1 : 0;
    const defHitBonus = defTri === 1 ? 15 : defTri === -1 ? -15 : 0;
    const defDefStat = dw.isMagic ? attacker.res : attacker.def + aTer.def;
    defDmg = Math.max(0, defender.atk + dw.mt + defMtBonus - defDefStat);
    defHit = clamp(dw.hit + defender.skl * 2 - (attacker.spd * 2 + aTer.avo) + defHitBonus, 10, 100);
    defCrit = clamp(dw.crit + Math.floor(defender.skl / 2) - Math.floor(attacker.spd / 3), 0, 100);
    defDouble = defender.spd - attacker.spd >= 4;
  }

  let simAtkHp = attacker.hp;
  let simDefHp = defender.hp;
  simDefHp = Math.max(0, simDefHp - atkDmg);
  if (simDefHp > 0 && canCounter) simAtkHp = Math.max(0, simAtkHp - defDmg);
  if (simAtkHp > 0 && simDefHp > 0 && atkDouble) simDefHp = Math.max(0, simDefHp - atkDmg);
  else if (simAtkHp > 0 && simDefHp > 0 && canCounter && defDouble) simAtkHp = Math.max(0, simAtkHp - defDmg);

  return {
    attacker, defender, aw, dw, tri, canCounter,
    atkDmg, atkHit, atkCrit, atkDouble,
    defDmg, defHit, defCrit, defDouble,
    simAtkHp, simDefHp
  };
}

// ============================================================
// 7. CHAPTER LOADING & SYNC
// ============================================================
function loadChapter(idx) {
  state.chapterIdx = idx;
  const ch = CHAPTERS[idx];
  state.map = ch.map.map((row) => [...row]);
  terrainCacheDirty = true;
  state.turn = 1;
  state.phase = 'player';
  state.selectedUnit = null;
  state.moveOrigin = null;
  state.mode = 'idle';
  state.moveTiles.clear();
  state.attackTiles.clear();
  state.healTiles.clear();
  state.hoverPath = [];
  state.floatingTexts = [];
  state.mapEffects = [];
  state.dustPuffs = [];
  state.logs = [];
  hideAllModals();

  const units = [];
  state.roster.forEach((p, i) => {
    const sp = ch.playerSpawns[i] || { x: 1 + i, y: ROWS - 1 };
    units.push({
      ...p,
      team: 'player',
      hp: p.maxHp,
      potions: Math.max(p.potions, 2),
      x: sp.x, y: sp.y, rx: sp.x, ry: sp.y,
      facing: 1, walking: false, walkPhase: 0,
      acted: false, alive: true
    });
  });

  ch.enemies.forEach((e) => {
    units.push({
      ...e,
      team: 'enemy',
      hp: e.maxHp,
      exp: 0, potions: 0,
      color: e.isBoss ? '#7f1d1d' : '#b91c1c',
      accent: e.isBoss ? '#fbbf24' : '#fca5a5',
      rx: e.x, ry: e.y,
      facing: -1, walking: false, walkPhase: 0,
      acted: false, alive: true
    });
  });

  state.units = units;
  state.cursor = { x: units[0].x, y: units[0].y };
  recomputeDangerZone();

  ui.chapterLabel.textContent = ch.title;
  ui.objectiveLabel.textContent = ch.objectiveText;
  addLog(`【${ch.title}】${ch.intro}`, 'gold');

  updateTopBar();
  updateUnitHUD(units[0]);
  updateTerrainHUD(state.cursor.x, state.cursor.y);
  renderRosterList();
  showPhaseBanner(true);
}

function syncRosterFromChapter() {
  for (const p of state.roster) {
    const active = state.units.find((u) => u.id === p.id);
    if (active) {
      p.lv = active.lv; p.exp = active.exp; p.maxHp = active.maxHp;
      p.atk = active.atk; p.skl = active.skl; p.spd = active.spd;
      p.def = active.def; p.res = active.res;
    }
  }
}

function hideAllModals() {
  ui.actionMenu.classList.add('hidden');
  ui.fieldMenu.classList.add('hidden');
  ui.forecastModal.classList.add('hidden');
  ui.battleOverlay.classList.add('hidden');
  ui.levelupModal.classList.add('hidden');
  ui.resultModal.classList.add('hidden');
  ui.chapterModal.classList.add('hidden');
  ui.statusModal.classList.add('hidden');
  ui.voiceModal.classList.add('hidden');
  ui.fieldMenu.classList.add('hidden');
  ui.rosterModal.classList.add('hidden');
  ui.logModal.classList.add('hidden');
}

// ============================================================
// 8. RICH PAINTERLY TERRAIN & ANIMATED Q版 (CHIBI) MAP SPRITES
// ============================================================
function drawGrassBase(c, px, py, tw, th, x, y, dark = false) {
  const g = c.createLinearGradient(px, py, px + tw, py + th);
  if (dark) {
    g.addColorStop(0, '#36602d');
    g.addColorStop(1, '#284a22');
  } else {
    const warm = (x + y) % 2 === 0;
    g.addColorStop(0, warm ? '#5b8f43' : '#53863d');
    g.addColorStop(1, warm ? '#497836' : '#436f32');
  }
  c.fillStyle = g;
  c.fillRect(px, py, tw, th);

  for (let i = 0; i < 6; i++) {
    const rx = tileHash(x, y, i * 3 + 1);
    const ry = tileHash(x, y, i * 3 + 2);
    const gx = px + (0.12 + rx * 0.76) * tw;
    const gy = py + (0.14 + ry * 0.72) * th;
    c.fillStyle = i % 2 === 0 ? 'rgba(187, 247, 150, 0.14)' : 'rgba(20, 50, 20, 0.16)';
    c.beginPath();
    c.ellipse(gx, gy, tw * 0.12, th * 0.06, 0, 0, Math.PI * 2);
    c.fill();
  }

  for (let i = 0; i < 4; i++) {
    const rx = tileHash(x, y, 20 + i * 2);
    const ry = tileHash(x, y, 21 + i * 2);
    const bx = px + (0.15 + rx * 0.7) * tw;
    const by = py + (0.2 + ry * 0.65) * th;
    c.strokeStyle = 'rgba(163, 230, 120, 0.35)';
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(bx, by); c.lineTo(bx - 2, by - 5);
    c.moveTo(bx, by); c.lineTo(bx + 2.5, by - 4.5);
    c.stroke();
  }
  if (!dark && tileHash(x, y, 99) > 0.68) {
    const fx = px + (0.2 + tileHash(x, y, 81) * 0.6) * tw;
    const fy = py + (0.2 + tileHash(x, y, 82) * 0.6) * th;
    c.fillStyle = tileHash(x, y, 83) > 0.5 ? '#fef08a' : '#f9a8d4';
    c.beginPath();
    c.arc(fx, fy, 2.2, 0, Math.PI * 2);
    c.fill();
  }
}

function drawTree(c, cx, cy, r) {
  c.fillStyle = 'rgba(10, 22, 12, 0.38)';
  c.beginPath();
  c.ellipse(cx + r * 0.12, cy + r * 0.72, r * 0.85, r * 0.34, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#5a3820';
  c.fillRect(cx - r * 0.18, cy + r * 0.18, r * 0.36, r * 0.54);
  c.fillStyle = '#1b4725';
  c.beginPath(); c.arc(cx, cy, r * 0.86, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#2c6b34';
  c.beginPath();
  c.arc(cx - r * 0.25, cy - r * 0.12, r * 0.56, 0, Math.PI * 2);
  c.arc(cx + r * 0.28, cy - r * 0.04, r * 0.5, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#539e46';
  c.beginPath(); c.arc(cx - r * 0.18, cy - r * 0.32, r * 0.42, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#84cc62';
  c.beginPath(); c.arc(cx - r * 0.26, cy - r * 0.42, r * 0.18, 0, Math.PI * 2); c.fill();
}

function rebuildTerrainCache(w, h) {
  terrainCache.width = w;
  terrainCache.height = h;
  const tw = w / COLS;
  const th = h / ROWS;
  tcCtx.clearRect(0, 0, w, h);

  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const t = state.map[y][x];
      const px = x * tw;
      const py = y * th;

      if (t === 0) {
        drawGrassBase(tcCtx, px, py, tw, th, x, y, false);
      } else if (t === 1) {
        drawGrassBase(tcCtx, px, py, tw, th, x, y, true);
        drawTree(tcCtx, px + tw * 0.3, py + th * 0.38, tw * 0.24);
        drawTree(tcCtx, px + tw * 0.72, py + th * 0.42, tw * 0.23);
        drawTree(tcCtx, px + tw * 0.5, py + th * 0.62, tw * 0.26);
      } else if (t === 2) {
        drawGrassBase(tcCtx, px, py, tw, th, x, y, false);
        tcCtx.fillStyle = 'rgba(0,0,0,0.35)';
        tcCtx.beginPath();
        tcCtx.ellipse(px + tw * 0.52, py + th * 0.84, tw * 0.42, th * 0.12, 0, 0, Math.PI * 2);
        tcCtx.fill();
        const stG = tcCtx.createLinearGradient(px + tw * 0.14, py, px + tw * 0.86, py + th);
        stG.addColorStop(0, '#cbd5e1'); stG.addColorStop(0.5, '#94a3b8'); stG.addColorStop(1, '#475569');
        tcCtx.fillStyle = stG;
        tcCtx.fillRect(px + tw * 0.16, py + th * 0.26, tw * 0.68, th * 0.58);
        for (let i = 0; i < 3; i++) {
          tcCtx.fillStyle = '#e2e8f0';
          tcCtx.fillRect(px + tw * (0.16 + i * 0.25), py + th * 0.14, tw * 0.18, th * 0.14);
          tcCtx.strokeStyle = '#334155'; tcCtx.lineWidth = 1;
          tcCtx.strokeRect(px + tw * (0.16 + i * 0.25), py + th * 0.14, tw * 0.18, th * 0.14);
        }
        tcCtx.strokeStyle = 'rgba(30,41,59,0.45)'; tcCtx.lineWidth = 1;
        tcCtx.strokeRect(px + tw * 0.16, py + th * 0.26, tw * 0.68, th * 0.58);
        tcCtx.fillStyle = '#0f172a';
        tcCtx.beginPath();
        tcCtx.arc(px + tw * 0.5, py + th * 0.68, tw * 0.15, Math.PI, 0);
        tcCtx.lineTo(px + tw * 0.65, py + th * 0.84);
        tcCtx.lineTo(px + tw * 0.35, py + th * 0.84);
        tcCtx.closePath();
        tcCtx.fill();
        tcCtx.strokeStyle = '#fbbf24'; tcCtx.lineWidth = 1.5;
        tcCtx.beginPath(); tcCtx.moveTo(px + tw * 0.5, py + th * 0.14); tcCtx.lineTo(px + tw * 0.5, py + th * 0.04); tcCtx.stroke();
        tcCtx.fillStyle = '#dc2626';
        tcCtx.beginPath(); tcCtx.moveTo(px + tw * 0.5, py + th * 0.04); tcCtx.lineTo(px + tw * 0.7, py + th * 0.08); tcCtx.lineTo(px + tw * 0.5, py + th * 0.12); tcCtx.closePath(); tcCtx.fill();
      } else if (t === 3) {
        drawGrassBase(tcCtx, px, py, tw, th, x, y, true);
        tcCtx.fillStyle = '#475569';
        tcCtx.beginPath(); tcCtx.moveTo(px - tw * 0.04, py + th * 0.94); tcCtx.lineTo(px + tw * 0.34, py + th * 0.22); tcCtx.lineTo(px + tw * 0.72, py + th * 0.94); tcCtx.closePath(); tcCtx.fill();
        const mg = tcCtx.createLinearGradient(px + tw * 0.1, py + th * 0.1, px + tw * 0.9, py + th * 0.95);
        mg.addColorStop(0, '#94a3b8'); mg.addColorStop(0.55, '#64748b'); mg.addColorStop(1, '#334155');
        tcCtx.fillStyle = mg;
        tcCtx.beginPath(); tcCtx.moveTo(px + tw * 0.08, py + th * 0.94); tcCtx.lineTo(px + tw * 0.54, py + th * 0.1); tcCtx.lineTo(px + tw * 0.96, py + th * 0.94); tcCtx.closePath(); tcCtx.fill();
        tcCtx.fillStyle = 'rgba(15, 23, 42, 0.36)';
        tcCtx.beginPath(); tcCtx.moveTo(px + tw * 0.54, py + th * 0.1); tcCtx.lineTo(px + tw * 0.96, py + th * 0.94); tcCtx.lineTo(px + tw * 0.56, py + th * 0.94); tcCtx.closePath(); tcCtx.fill();
        tcCtx.fillStyle = '#f8fafc';
        tcCtx.beginPath();
        tcCtx.moveTo(px + tw * 0.54, py + th * 0.1); tcCtx.lineTo(px + tw * 0.38, py + th * 0.38); tcCtx.lineTo(px + tw * 0.48, py + th * 0.34); tcCtx.lineTo(px + tw * 0.56, py + th * 0.41); tcCtx.lineTo(px + tw * 0.69, py + th * 0.38);
        tcCtx.closePath(); tcCtx.fill();
      } else if (t === 4) {
        const wg = tcCtx.createLinearGradient(px, py, px, py + th);
        wg.addColorStop(0, '#0284c7'); wg.addColorStop(0.5, '#1d4ed8'); wg.addColorStop(1, '#1e3a8a');
        tcCtx.fillStyle = wg; tcCtx.fillRect(px, py, tw, th);
        const isLand = (nx, ny) => inBounds(nx, ny) && state.map[ny][nx] !== 4 && state.map[ny][nx] !== 5;
        tcCtx.fillStyle = '#a38956';
        if (isLand(x, y - 1)) tcCtx.fillRect(px, py, tw, th * 0.12);
        if (isLand(x, y + 1)) tcCtx.fillRect(px, py + th * 0.88, tw, th * 0.12);
        if (isLand(x - 1, y)) tcCtx.fillRect(px, py, tw * 0.12, th);
        if (isLand(x + 1, y)) tcCtx.fillRect(px + tw * 0.88, py, tw * 0.12, th);
      } else if (t === 5) {
        const wg = tcCtx.createLinearGradient(px, py, px, py + th);
        wg.addColorStop(0, '#0284c7'); wg.addColorStop(1, '#1e3a8a');
        tcCtx.fillStyle = wg; tcCtx.fillRect(px, py, tw, th);
        tcCtx.fillStyle = 'rgba(0,0,0,0.35)'; tcCtx.fillRect(px + tw * 0.1, py + 2, tw * 0.86, th);
        const bg = tcCtx.createLinearGradient(px, py, px + tw, py);
        bg.addColorStop(0, '#78350f'); bg.addColorStop(0.5, '#b45309'); bg.addColorStop(1, '#78350f');
        tcCtx.fillStyle = bg; tcCtx.fillRect(px + tw * 0.08, py, tw * 0.84, th);
        tcCtx.strokeStyle = '#451a03'; tcCtx.lineWidth = 1.4;
        for (let i = 1; i < 5; i++) {
          tcCtx.beginPath(); tcCtx.moveTo(px + tw * 0.08, py + (th * i) / 5); tcCtx.lineTo(px + tw * 0.92, py + (th * i) / 5); tcCtx.stroke();
        }
        tcCtx.fillStyle = '#d97706';
        tcCtx.fillRect(px + tw * 0.06, py, tw * 0.07, th);
        tcCtx.fillRect(px + tw * 0.87, py, tw * 0.07, th);
      } else if (t === 6) {
        const cg = tcCtx.createLinearGradient(px, py, px, py + th);
        cg.addColorStop(0, '#475569'); cg.addColorStop(0.35, '#334155'); cg.addColorStop(1, '#1e293b');
        tcCtx.fillStyle = cg; tcCtx.fillRect(px, py, tw, th);
        tcCtx.fillStyle = '#64748b'; tcCtx.fillRect(px, py, tw, th * 0.16);
        tcCtx.strokeStyle = 'rgba(15, 23, 42, 0.7)'; tcCtx.lineWidth = 1.4;
        tcCtx.strokeRect(px + 1, py + th * 0.16, tw * 0.5, th * 0.42);
        tcCtx.strokeRect(px + tw * 0.5, py + th * 0.16, tw * 0.5 - 1, th * 0.42);
        tcCtx.strokeRect(px + tw * 0.25, py + th * 0.58, tw * 0.5, th * 0.41);
      } else if (t === 7) {
        tcCtx.fillStyle = '#3b0712'; tcCtx.fillRect(px, py, tw, th);
        tcCtx.fillStyle = '#991b1b'; tcCtx.fillRect(px + tw * 0.1, py + th * 0.08, tw * 0.8, th * 0.84);
        tcCtx.strokeStyle = '#f59e0b'; tcCtx.lineWidth = 2.5; tcCtx.strokeRect(px + tw * 0.14, py + th * 0.12, tw * 0.72, th * 0.76);
        const tg = tcCtx.createLinearGradient(px, py + th * 0.18, px, py + th * 0.75);
        tg.addColorStop(0, '#fef08a'); tg.addColorStop(0.5, '#eab308'); tg.addColorStop(1, '#a16207');
        tcCtx.fillStyle = tg;
        tcCtx.beginPath(); tcCtx.roundRect(px + tw * 0.28, py + th * 0.2, tw * 0.44, th * 0.52, 6); tcCtx.fill();
        tcCtx.fillStyle = '#b91c1c'; tcCtx.fillRect(px + tw * 0.36, py + th * 0.3, tw * 0.28, th * 0.32);
      }

      tcCtx.strokeStyle = 'rgba(10, 18, 30, 0.2)';
      tcCtx.lineWidth = 1;
      tcCtx.strokeRect(px, py, tw, th);
    }
  }
  terrainCacheDirty = false;
}

// Cute High-Detail Animated Q版 (Chibi) Map Sprite Renderer!
function drawChibiMapUnit(u, cx, cy, tw, th) {
  const s = Math.min(tw, th) * 0.86;
  const isSelected = state.selectedUnit && state.selectedUnit.id === u.id;
  const acted = u.team === 'player' && u.acted;
  const t = state.animTime;

  // Animated walk hop & leg stride OR gentle idle breathing
  const walkHop = u.walking ? -Math.abs(Math.sin(u.walkPhase)) * s * 0.16 : 0;
  const idleBob = (!acted && !u.walking)
    ? Math.sin(t * (isSelected ? 8.5 : 4.2) + u.x * 1.3) * (isSelected ? 2.6 : 1.4)
    : 0;
  const legSwing = u.walking ? Math.sin(u.walkPhase) * s * 0.1 : 0;
  const capeWave = Math.sin(t * (u.walking ? 12 : 5) + u.x) * s * 0.05;

  ctx.save();

  // Ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.44)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + th * 0.31, s * 0.32, s * 0.11, 0, 0, Math.PI * 2);
  ctx.fill();

  // Selected / Boss Aura Ring on ground
  if (isSelected) {
    const glow = 0.55 + 0.45 * Math.sin(t * 9);
    ctx.strokeStyle = `rgba(253, 224, 71, ${glow})`;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(cx, cy + th * 0.31, s * 0.42, s * 0.16, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (u.isBoss) {
    const glow = 0.4 + 0.4 * Math.sin(t * 5);
    ctx.strokeStyle = `rgba(192, 132, 252, ${glow})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(cx, cy + th * 0.31, s * 0.42, s * 0.16, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Character transform
  ctx.save();
  ctx.translate(cx, cy + walkHop + idleBob);
  if (acted) ctx.filter = 'grayscale(82%) brightness(0.72)';
  const flip = (u.facing || (u.team === 'player' ? 1 : -1)) < 0;
  if (flip) ctx.scale(-1, 1);

  const outline = '#111827';
  const isHero = u.team === 'player';

  // 1. Flowing Cape (behind body)
  if (u.id === 'alwin' || u.id === 'sora' || u.id === 'lyra' || u.isBoss || !isHero) {
    ctx.fillStyle =
      u.id === 'alwin' ? '#1d4ed8' :
      u.id === 'lyra' ? '#15803d' :
      u.id === 'sora' ? '#312e81' :
      u.isBoss ? '#581c87' : '#991b1b';
    ctx.beginPath();
    ctx.moveTo(-s * 0.1, -s * 0.05);
    ctx.quadraticCurveTo(-s * 0.36, s * 0.08 + capeWave, -s * 0.34, s * 0.28 + capeWave);
    ctx.lineTo(s * 0.04, s * 0.25);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }

  // 2. Warhorse for Cavalier (Marcus / Enemy Cavalier)
  if (u.role === 'cavalier') {
    const hLeg = u.walking ? Math.sin(u.walkPhase * 1.4) * s * 0.1 : Math.sin(t * 4) * s * 0.02;
    // Horse tail
    ctx.strokeStyle = '#fef3c7';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-s * 0.3, s * 0.08);
    ctx.quadraticCurveTo(-s * 0.42, s * 0.12 + capeWave, -s * 0.38, s * 0.24);
    ctx.stroke();
    // Horse body
    ctx.fillStyle = isHero ? '#92400e' : '#3f3f46';
    ctx.beginPath();
    ctx.roundRect(-s * 0.3, s * 0.02, s * 0.56, s * 0.21, 7);
    ctx.fill();
    ctx.strokeStyle = outline; ctx.lineWidth = 1.6; ctx.stroke();
    // Saddle cloth
    ctx.fillStyle = isHero ? '#2563eb' : '#b91c1c';
    ctx.fillRect(-s * 0.12, s * 0.02, s * 0.24, s * 0.14);
    // Horse legs (animated)
    ctx.fillStyle = isHero ? '#78350f' : '#27272a';
    ctx.fillRect(-s * 0.24 + hLeg, s * 0.2, s * 0.08, s * 0.14);
    ctx.fillRect(s * 0.14 - hLeg, s * 0.2, s * 0.08, s * 0.14);
    // Horse head & neck
    ctx.fillStyle = isHero ? '#92400e' : '#3f3f46';
    ctx.beginPath();
    ctx.roundRect(s * 0.18, -s * 0.14, s * 0.18, s * 0.22, 5);
    ctx.fill(); ctx.stroke();
    // Horse eye
    ctx.fillStyle = '#fff';
    ctx.fillRect(s * 0.29, -s * 0.08, 2.5, 2.5);
  } else {
    // 3. Cute Chibi Boots/Legs (animated stride)
    ctx.fillStyle = u.id === 'claire' ? '#e0f2fe' : '#1e293b';
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-s * 0.14 + legSwing, s * 0.19, s * 0.11, s * 0.14, 3);
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(s * 0.03 - legSwing, s * 0.19, s * 0.11, s * 0.14, 3);
    ctx.fill(); ctx.stroke();
  }

  // 4. Chibi Torso / Armor / Robe
  const bodyY = u.role === 'cavalier' ? -s * 0.15 : -s * 0.03;
  const bodyW = (isHero || u.role === 'armor') ? s * 0.42 : s * 0.34;
  const bodyH = u.role === 'cavalier' ? s * 0.24 : s * 0.26;
  ctx.fillStyle =
    u.id === 'alwin' ? '#1e3a8a' :
    u.id === 'marcus' ? '#cbd5e1' :
    u.id === 'lyra' ? '#15803d' :
    u.id === 'sora' ? '#3730a3' :
    u.id === 'claire' ? '#f8fafc' :
    u.isBoss ? '#1f2937' : '#991b1b';
  ctx.beginPath();
  ctx.roundRect(-bodyW / 2, bodyY, bodyW, bodyH, 7);
  ctx.fill();
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.7;
  ctx.stroke();

  // Armor / Robe Trim & Belt
  ctx.fillStyle =
    u.id === 'claire' ? '#38bdf8' :
    u.id === 'sora' ? '#dc2626' :
    u.isBoss ? '#dc2626' : '#f59e0b';
  ctx.fillRect(-bodyW * 0.34, bodyY + bodyH * 0.42, bodyW * 0.68, s * 0.06);
  if (u.id === 'alwin' || u.id === 'marcus' || u.role === 'armor') {
    // Gleaming shoulder pauldrons
    ctx.fillStyle = u.id === 'marcus' ? '#e2e8f0' : (isHero ? '#2563eb' : '#b91c1c');
    ctx.beginPath();
    ctx.arc(-bodyW * 0.44, bodyY + s * 0.06, s * 0.085, 0, Math.PI * 2);
    ctx.arc(bodyW * 0.44, bodyY + s * 0.06, s * 0.085, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  // 5. Big Cute Anime Chibi Head!
  const headY = u.role === 'cavalier' ? -s * 0.31 : -s * 0.21;
  const headR = s * 0.215;

  // Wolf ears for Kain (lyra)
  if (u.id === 'lyra') {
    ctx.fillStyle = '#166534';
    ctx.strokeStyle = outline; ctx.lineWidth = 1.5;
    [[-0.14, -0.26, -0.02], [0.14, -0.26, 0.02]].forEach(([ex, ey, ix]) => {
      ctx.beginPath();
      ctx.moveTo(s * ex, headY - s * 0.14);
      ctx.lineTo(s * (ex * 1.25), headY + s * ey - s * 0.08);
      ctx.lineTo(s * ix, headY - s * 0.18);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    });
  }

  // Face skin
  ctx.fillStyle = u.isBoss ? '#374151' : (u.id === 'lyra' ? '#e6b17e' : '#f5cba0');
  ctx.beginPath();
  ctx.arc(0, headY, headR, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.7;
  ctx.stroke();

  // Expressive Anime Chibi Eyes
  if (u.isBoss) {
    // Glowing crimson boss eyes
    ctx.fillStyle = '#f43f5e';
    ctx.fillRect(s * 0.03, headY - s * 0.02, s * 0.06, s * 0.035);
    ctx.fillRect(-s * 0.07, headY - s * 0.02, s * 0.05, s * 0.035);
  } else if (!isHero) {
    // Imperial Visor Slit
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.arc(0, headY - s * 0.02, headR + 1, Math.PI * 0.92, Math.PI * 2.08);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-s * 0.12, headY - s * 0.04, s * 0.26, s * 0.065);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(s * 0.04, headY - s * 0.02, s * 0.04, s * 0.025);
  } else {
    const eyeCol =
      u.id === 'alwin' ? '#1d4ed8' :
      u.id === 'lyra' ? '#16a34a' :
      u.id === 'sora' ? '#d97706' :
      u.id === 'claire' ? '#b45309' : '#78350f';
    // Big anime eyes + white catchlight
    [[-s * 0.06, 0.05], [s * 0.07, 0.055]].forEach(([ex, er]) => {
      ctx.fillStyle = eyeCol;
      ctx.beginPath();
      ctx.ellipse(ex, headY + s * 0.01, s * er * 0.85, s * er * 1.15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex + s * 0.015, headY - s * 0.015, s * 0.018, 0, Math.PI * 2);
      ctx.fill();
    });
    // Rugged bear-hunk beard for all 5 heroes
    const beardCol = u.id === 'claire' ? '#eab308' : u.id === 'sora' ? '#9a3412' : u.id === 'alwin' ? '#334155' : '#78350f';
    ctx.fillStyle = beardCol;
    ctx.beginPath();
    ctx.arc(0, headY + s * 0.05, headR * (u.id === 'lyra' ? 0.6 : 0.74), 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.closePath();
    ctx.fill();
  }

  // Hair / Crown / Helmet
  if (isHero) {
    const hairCol =
      u.id === 'alwin' ? '#2563eb' :
      u.id === 'marcus' ? '#78350f' :
      u.id === 'lyra' ? '#16a34a' :
      u.id === 'sora' ? '#c2410c' : '#facc15';
    ctx.fillStyle = hairCol;
    ctx.beginPath();
    ctx.arc(0, headY - s * 0.04, headR * 1.08, Math.PI * 0.85, Math.PI * 2.15);
    // Anime bangs
    ctx.lineTo(s * 0.18, headY - s * 0.02);
    ctx.lineTo(s * 0.08, headY - s * 0.08);
    ctx.lineTo(0, headY - s * 0.01);
    ctx.lineTo(-s * 0.1, headY - s * 0.08);
    ctx.lineTo(-s * 0.2, headY);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = outline; ctx.lineWidth = 1.5; ctx.stroke();

    // Balder's golden collar trim
    if (u.id === 'claire') {
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-s * 0.14, bodyY + s * 0.02);
      ctx.lineTo(s * 0.14, bodyY + s * 0.02);
      ctx.stroke();
    }
  } else if (u.isBoss) {
    // Horned Dark Crown
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.moveTo(-s * 0.18, headY - s * 0.16);
    ctx.lineTo(-s * 0.24, headY - s * 0.36);
    ctx.lineTo(-s * 0.09, headY - s * 0.22);
    ctx.lineTo(0, headY - s * 0.32);
    ctx.lineTo(s * 0.09, headY - s * 0.22);
    ctx.lineTo(s * 0.24, headY - s * 0.36);
    ctx.lineTo(s * 0.18, headY - s * 0.16);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = outline; ctx.lineWidth = 1.4; ctx.stroke();
  } else {
    // Imperial Helmet Crest
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.moveTo(-s * 0.05, headY - headR);
    ctx.quadraticCurveTo(0, headY - headR * 1.65, s * 0.12, headY - headR * 0.95);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
  }

  // 6. Animated Weapon in Hand
  const w = WEAPONS[u.weaponKey];
  const wSway = Math.sin(t * (u.walking ? 12 : 4.5) + u.y) * 0.14;
  ctx.save();
  ctx.translate(s * 0.22, bodyY + s * 0.12);
  ctx.rotate(wSway);
  if (w.type === 'sword') {
    ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(s * 0.2, -s * 0.32); ctx.stroke();
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(-s * 0.07, -s * 0.03); ctx.lineTo(s * 0.09, s * 0.05); ctx.stroke();
  } else if (w.type === 'lance') {
    ctx.strokeStyle = '#92400e'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(-s * 0.1, s * 0.2); ctx.lineTo(s * 0.26, -s * 0.36); ctx.stroke();
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath(); ctx.moveTo(s * 0.3, -s * 0.45); ctx.lineTo(s * 0.18, -s * 0.3); ctx.lineTo(s * 0.3, -s * 0.26); ctx.closePath(); ctx.fill();
  } else if (w.type === 'axe') {
    ctx.strokeStyle = '#78350f'; ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.moveTo(0, s * 0.14); ctx.lineTo(s * 0.16, -s * 0.28); ctx.stroke();
    ctx.fillStyle = u.isBoss ? '#a855f7' : '#cbd5e1';
    ctx.beginPath(); ctx.arc(s * 0.18, -s * 0.22, s * 0.13, -Math.PI * 0.65, Math.PI * 0.5); ctx.fill();
    ctx.strokeStyle = outline; ctx.lineWidth = 1.2; ctx.stroke();
  } else if (w.type === 'bow') {
    ctx.strokeStyle = '#92400e'; ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.arc(s * 0.02, -s * 0.06, s * 0.2, -Math.PI * 0.48, Math.PI * 0.48); ctx.stroke();
    ctx.strokeStyle = '#86efac'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(s * 0.04, -s * 0.25); ctx.lineTo(s * 0.04, s * 0.13); ctx.stroke();
  } else if (w.type === 'magic' || w.type === 'dark') {
    const orbCol = w.type === 'dark' ? '#a855f7' : '#f97316';
    const orbR = s * (0.1 + Math.sin(t * 9) * 0.02);
    ctx.fillStyle = orbCol;
    ctx.beginPath(); ctx.arc(s * 0.08, -s * 0.16, orbR, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath(); ctx.arc(s * 0.08, -s * 0.16, orbR * 0.48, 0, Math.PI * 2); ctx.fill();
  } else if (w.type === 'staff') {
    ctx.strokeStyle = '#eab308'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(0, s * 0.18); ctx.lineTo(s * 0.09, -s * 0.3); ctx.stroke();
    ctx.fillStyle = '#34d399';
    ctx.beginPath(); ctx.arc(s * 0.09, -s * 0.32, s * 0.085, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  ctx.restore(); // end character transform

  // 7. Sleek HP Bar & Team Indicator Pill
  const bw = tw * 0.74;
  const bh = Math.max(4.5, th * 0.095);
  const hx = cx - bw / 2;
  const hy = cy + th * 0.35;
  const pct = clamp(u.hp / u.maxHp, 0, 1);
  ctx.fillStyle = 'rgba(5, 8, 18, 0.88)';
  ctx.beginPath();
  ctx.roundRect(hx - 1.5, hy - 1.5, bw + 3, bh + 3, 3);
  ctx.fill();

  const hpCol = u.team === 'player'
    ? (pct > 0.45 ? '#38bdf8' : pct > 0.22 ? '#f59e0b' : '#ef4444')
    : (pct > 0.45 ? '#f87171' : '#fb923c');
  ctx.fillStyle = hpCol;
  if (pct > 0) {
    ctx.beginPath();
    ctx.roundRect(hx, hy, Math.max(3, bw * pct), bh, 2);
    ctx.fill();
  }

  // Small weapon badge on top-right corner of tile
  const wObj = WEAPONS[u.weaponKey];
  const br = Math.max(6.5, s * 0.16);
  const bx = cx + tw * 0.32;
  const by = cy - th * 0.3;
  ctx.fillStyle = acted ? '#475569' : wObj.badgeBg;
  ctx.beginPath();
  ctx.arc(bx, by, br, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.3;
  ctx.stroke();
  ctx.font = `${Math.max(8, Math.floor(br * 1.15))}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(wObj.icon, bx, by + 0.5);

  ctx.restore();
}

function renderMap() {
  const w = canvas.width;
  const h = canvas.height;
  if (w === 0 || h === 0) return;

  if (terrainCacheDirty || terrainCache.width !== w || terrainCache.height !== h) {
    rebuildTerrainCache(w, h);
  }

  const tw = w / COLS;
  const th = h / ROWS;
  const pulse = 0.5 + 0.5 * Math.sin(state.animTime * 5);

  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(terrainCache, 0, 0);

  // Animated water shimmer
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      if (state.map[y][x] === 4) {
        const px = x * tw;
        const py = y * th;
        const shift = Math.sin(state.animTime * 2.6 + x * 0.9 + y * 1.3) * 4;
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.45)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(px + tw * 0.16, py + th * 0.34 + shift);
        ctx.quadraticCurveTo(px + tw * 0.36, py + th * 0.28 + shift, px + tw * 0.56, py + th * 0.34 + shift);
        ctx.moveTo(px + tw * 0.42, py + th * 0.68 - shift);
        ctx.quadraticCurveTo(px + tw * 0.64, py + th * 0.74 - shift, px + tw * 0.84, py + th * 0.68 - shift);
        ctx.stroke();
      }
    }
  }

  // Danger Zone Overlay
  if (state.showDanger && state.dangerTiles.size > 0) {
    ctx.fillStyle = `rgba(220, 38, 38, ${0.24 + pulse * 0.08})`;
    for (const k of state.dangerTiles) {
      const [x, y] = k.split(',').map(Number);
      ctx.fillRect(x * tw + 1, y * th + 1, tw - 2, th - 2);
    }
  }

  // Movement / Attack / Heal Range Tiles
  if (state.mode === 'move') {
    for (const k of state.attackTiles) {
      if (state.moveTiles.has(k)) continue;
      const [x, y] = k.split(',').map(Number);
      ctx.fillStyle = `rgba(239, 68, 68, ${0.28 + pulse * 0.14})`;
      ctx.fillRect(x * tw + 2, y * th + 2, tw - 4, th - 4);
      ctx.strokeStyle = 'rgba(252, 165, 165, 0.85)';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(x * tw + 2, y * th + 2, tw - 4, th - 4);
    }
    for (const node of state.moveTiles.values()) {
      ctx.fillStyle = `rgba(56, 189, 248, ${0.28 + pulse * 0.14})`;
      ctx.fillRect(node.x * tw + 2, node.y * th + 2, tw - 4, th - 4);
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.85)';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(node.x * tw + 2, node.y * th + 2, tw - 4, th - 4);
    }

    if (state.hoverPath.length > 1) {
      ctx.save();
      ctx.strokeStyle = '#fde047';
      ctx.shadowColor = 'rgba(250, 204, 21, 0.7)';
      ctx.shadowBlur = 8;
      ctx.lineWidth = Math.max(5, tw * 0.14);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      state.hoverPath.forEach((p, idx) => {
        const px = (p.x + 0.5) * tw;
        const py = (p.y + 0.5) * th;
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();

      const last = state.hoverPath[state.hoverPath.length - 1];
      const prev = state.hoverPath[state.hoverPath.length - 2];
      const ang = Math.atan2(last.y - prev.y, last.x - prev.x);
      const tipX = (last.x + 0.5) * tw;
      const tipY = (last.y + 0.5) * th;
      const headLen = tw * 0.24;
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.moveTo(tipX + Math.cos(ang) * headLen * 0.4, tipY + Math.sin(ang) * headLen * 0.4);
      ctx.lineTo(tipX - Math.cos(ang - 0.65) * headLen, tipY - Math.sin(ang - 0.65) * headLen);
      ctx.lineTo(tipX - Math.cos(ang + 0.65) * headLen, tipY - Math.sin(ang + 0.65) * headLen);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  } else if (state.mode === 'target_attack') {
    for (const k of state.attackTiles) {
      const [x, y] = k.split(',').map(Number);
      ctx.fillStyle = `rgba(239, 68, 68, ${0.38 + pulse * 0.18})`;
      ctx.fillRect(x * tw + 2, y * th + 2, tw - 4, th - 4);
      ctx.strokeStyle = '#fecaca';
      ctx.lineWidth = 2.2;
      ctx.strokeRect(x * tw + 2, y * th + 2, tw - 4, th - 4);
    }
  } else if (state.mode === 'target_heal') {
    for (const k of state.healTiles) {
      const [x, y] = k.split(',').map(Number);
      ctx.fillStyle = `rgba(16, 185, 129, ${0.38 + pulse * 0.18})`;
      ctx.fillRect(x * tw + 2, y * th + 2, tw - 4, th - 4);
      ctx.strokeStyle = '#a7f3d0';
      ctx.lineWidth = 2.2;
      ctx.strokeRect(x * tw + 2, y * th + 2, tw - 4, th - 4);
    }
  }

  // Walking Dust Puffs
  for (let i = state.dustPuffs.length - 1; i >= 0; i--) {
    const d = state.dustPuffs[i];
    d.life -= 0.04;
    d.r += 0.35;
    if (d.life <= 0) { state.dustPuffs.splice(i, 1); continue; }
    ctx.fillStyle = `rgba(226, 232, 240, ${d.life * 0.55})`;
    ctx.beginPath();
    ctx.arc((d.x + 0.5) * tw, (d.y + 0.72) * th, d.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Draw Animated Q版 Units (Y-sorted)
  const sortedUnits = [...state.units].filter((u) => u.alive).sort((a, b) => a.ry - b.ry);
  for (const u of sortedUnits) {
    drawChibiMapUnit(u, (u.rx + 0.5) * tw, (u.ry + 0.5) * th, tw, th);
  }

  // Map Skill VFX (Heal Light Pillar / Fast Slash)
  for (let i = state.mapEffects.length - 1; i >= 0; i--) {
    const ef = state.mapEffects[i];
    ef.life -= 0.03;
    if (ef.life <= 0) { state.mapEffects.splice(i, 1); continue; }
    const ex = (ef.x + 0.5) * tw;
    const ey = (ef.y + 0.5) * th;
    ctx.save();
    ctx.globalAlpha = ef.life;
    if (ef.type === 'heal') {
      // Sacred light pillar + magic ring
      const pil = ctx.createLinearGradient(ex, ey - th * 0.9, ex, ey + th * 0.4);
      pil.addColorStop(0, 'rgba(110, 231, 183, 0)');
      pil.addColorStop(0.5, 'rgba(52, 211, 153, 0.55)');
      pil.addColorStop(1, 'rgba(254, 240, 138, 0.75)');
      ctx.fillStyle = pil;
      ctx.fillRect(ex - tw * 0.28, ey - th * 0.9, tw * 0.56, th * 1.3);
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(ex, ey + th * 0.3, tw * (0.25 + (1 - ef.life) * 0.35), th * 0.14, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.strokeStyle = '#fde047';
      ctx.shadowColor = '#f59e0b';
      ctx.shadowBlur = 10;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(ex - tw * 0.35, ey - th * 0.35);
      ctx.lineTo(ex + tw * 0.35, ey + th * 0.35);
      ctx.moveTo(ex + tw * 0.32, ey - th * 0.28);
      ctx.lineTo(ex - tw * 0.32, ey + th * 0.28);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Golden Tactical Cursor
  const curX = state.cursor.x * tw;
  const curY = state.cursor.y * th;
  const pad = 2 + pulse * 2.2;
  const corner = Math.min(tw, th) * 0.26;
  ctx.save();
  ctx.strokeStyle = '#fef08a';
  ctx.shadowColor = 'rgba(250, 204, 21, 0.85)';
  ctx.shadowBlur = 8;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(curX + pad, curY + pad + corner); ctx.lineTo(curX + pad, curY + pad); ctx.lineTo(curX + pad + corner, curY + pad);
  ctx.moveTo(curX + tw - pad - corner, curY + pad); ctx.lineTo(curX + tw - pad, curY + pad); ctx.lineTo(curX + tw - pad, curY + pad + corner);
  ctx.moveTo(curX + tw - pad, curY + th - pad - corner); ctx.lineTo(curX + tw - pad, curY + th - pad); ctx.lineTo(curX + tw - pad - corner, curY + th - pad);
  ctx.moveTo(curX + pad + corner, curY + th - pad); ctx.lineTo(curX + pad, curY + th - pad); ctx.lineTo(curX + pad, curY + th - pad - corner);
  ctx.stroke();
  ctx.restore();

  // Floating Combat Text
  for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
    const ft = state.floatingTexts[i];
    ft.life -= 0.018;
    if (ft.life <= 0) { state.floatingTexts.splice(i, 1); continue; }
    const fx = (ft.x + 0.5) * tw;
    const fy = (ft.y + 0.2) * th - (1 - ft.life) * 30;
    ctx.save();
    ctx.globalAlpha = clamp(ft.life * 1.4, 0, 1);
    ctx.font = `900 ${Math.max(13, Math.floor(tw * 0.28))}px "Noto Sans TC", sans-serif`;
    ctx.textAlign = 'center';
    ctx.strokeStyle = '#070b16';
    ctx.lineWidth = 4.5;
    ctx.strokeText(ft.text, fx, fy);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, fx, fy);
    ctx.restore();
  }

  // Subtle cinematic vignette
  const vig = ctx.createRadialGradient(w / 2, h / 2, w * 0.35, w / 2, h / 2, w * 0.72);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(4, 8, 18, 0.26)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);
}

// ============================================================
// 9. HUD UPDATES
// ============================================================
function updateTopBar() {
  ui.turnBadge.textContent = `第 ${state.turn} 回合`;
  if (state.phase === 'player') {
    ui.phaseIndicator.textContent = '我方回合';
    ui.phaseIndicator.className = 'text-sky-400';
    ui.fmEndTurn.disabled = false;
  } else if (state.phase === 'enemy') {
    ui.phaseIndicator.textContent = '敵方回合';
    ui.phaseIndicator.className = 'text-rose-400';
    ui.fmEndTurn.disabled = true;
  } else {
    ui.fmEndTurn.disabled = true;
  }
}

function updateUnitHUD(u) {
  state.hudUnit = u || null;
  if (!u) {
    ui.floatingUnitHud.classList.add('hidden');
    return;
  }
  ui.floatingUnitHud.classList.remove('hidden');
  ui.hudPortraitImg.src = getUnitArtSrc(u);
  const w = WEAPONS[u.weaponKey];
  ui.hudName.textContent = u.name;
  if (isDamaged(u)) {
    ui.hudTeamTag.textContent = '⚡ 戰損';
    ui.hudTeamTag.className = 'text-sm px-1.5 py-0.2 rounded font-bold bg-rose-600/35 text-rose-200 border border-rose-400/60 animate-pulse shrink-0';
  } else {
    ui.hudTeamTag.textContent = u.team === 'player' ? (u.acted ? '已待機' : '我方') : '敵軍';
    ui.hudTeamTag.className = u.team === 'player'
      ? (u.acted ? 'text-sm px-1.5 py-0.2 rounded font-bold bg-slate-700 text-slate-300 shrink-0' : 'text-sm px-1.5 py-0.2 rounded font-bold bg-blue-500/25 text-sky-300 shrink-0')
      : 'text-sm px-1.5 py-0.2 rounded font-bold bg-red-500/25 text-rose-300 shrink-0';
  }
  ui.hudLv.textContent = `LV ${u.lv}`;
  ui.hudHpText.textContent = `${u.hp}/${u.maxHp}`;
  ui.hudHpBar.style.width = `${clamp((u.hp / u.maxHp) * 100, 0, 100)}%`;
  ui.hudWeapon.textContent = `${w.icon} ${w.name}`;
}

function updateTerrainHUD(x, y) {
  if (!inBounds(x, y)) return;
  const ter = TERRAIN[state.map[y][x]];
  ui.terIcon.textContent = ter.icon;
  ui.terName.textContent = ter.name;
  ui.terNote.textContent = ter.note;
  ui.terDef.textContent = `+${ter.def}`;
  ui.terAvo.textContent = `+${ter.avo}%`;
}

function renderRosterList() {
  const players = state.units.filter((u) => u.team === 'player' && u.alive);
  const ready = players.filter((u) => !u.acted).length;
  ui.rosterCount.textContent = `${ready}/${players.length} 可行動`;
  ui.fmReadyBadge.textContent = `${ready}/${players.length}`;

  ui.rosterList.innerHTML = players.map((u) => {
    const w = WEAPONS[u.weaponKey];
    const isSel = state.selectedUnit && state.selectedUnit.id === u.id;
    const border = isSel ? 'border-amber-400 bg-blue-950/70' : u.acted ? 'border-slate-800 bg-slate-900/50 opacity-65' : 'border-slate-700 bg-slate-950/85 hover:border-sky-400';
    return `
      <div class="p-2 rounded-xl border ${border} flex items-center gap-2.5 transition">
        <button type="button" data-uid="${u.id}" class="roster-item flex items-center gap-2.5 flex-1 min-w-0 text-left">
          <img src="${getUnitArtSrc(u)}" alt="" class="w-11 h-11 rounded-full object-cover border-2 ${isDamaged(u) ? 'border-rose-400' : u.acted ? 'border-slate-600 grayscale' : 'border-sky-400'} shrink-0" />
          <div class="min-w-0 flex-1">
            <div class="flex items-center justify-between text-sm font-extrabold">
              <span class="truncate text-white">${u.name} <span class="text-sm text-slate-400 font-normal">${u.cls}</span></span>
              <span class="text-sm text-amber-300 shrink-0">Lv${u.lv}</span>
            </div>
            <div class="flex items-center justify-between text-sm text-slate-300 mt-0.5">
              <span class="${isDamaged(u) ? 'text-rose-300 font-bold' : 'text-emerald-300'}">HP ${u.hp}/${u.maxHp}${isDamaged(u) ? ' ⚡' : ''}</span>
              <span class="text-sm ${u.acted ? 'text-slate-500' : 'text-sky-300 font-bold'}">${u.acted ? '已待機' : '可行動'}</span>
            </div>
            <div class="text-sm text-amber-200/80 truncate mt-0.5">${w.icon} ${w.name}</div>
          </div>
        </button>
        <button type="button" data-uid="${u.id}" class="roster-detail fe-btn px-2 py-1.5 rounded-lg text-sm font-bold shrink-0">詳情</button>
      </div>
    `;
  }).join('');

  ui.rosterList.querySelectorAll('.roster-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (state.phase !== 'player') return;
      const u = state.units.find((x) => x.id === btn.dataset.uid && x.alive);
      if (!u) return;
      ui.rosterModal.classList.add('hidden');
      cancelSelection(false);
      state.cursor = { x: u.x, y: u.y };
      updateUnitHUD(u);
      updateTerrainHUD(u.x, u.y);
      if (!u.acted) selectPlayerUnit(u);
      else AudioFX.cursor();
    });
  });
  ui.rosterList.querySelectorAll('.roster-detail').forEach((btn) => {
    btn.addEventListener('click', () => {
      const u = state.units.find((x) => x.id === btn.dataset.uid && x.alive);
      if (!u) return;
      ui.rosterModal.classList.add('hidden');
      openStatusModal(u, false);
    });
  });
}

// ============================================================
// 10. PLAYER INTERACTION FLOW
// ============================================================
function renderStatusModalArt() {
  const u = state.statusModalUnit;
  if (!u) return;
  const artKey = getUnitArtKey(u);
  const hasCard = Boolean(ART_PATHS[`${artKey}_card`]);
  const hasDmg = Boolean(ART_PATHS[`${artKey}_dmg`]);
  ui.smToggleArt.classList.toggle('hidden', !hasCard);
  let item;
  if (hasDmg && state.statusArtMode === 'dmg') {
    ui.smFullImg.src = ART_PATHS[`${artKey}_dmg`];
    ui.smFullImg.className = 'max-w-full max-h-full w-auto h-full object-contain rounded-xl transition-transform duration-300 group-hover:scale-[1.02]';
    ui.smToggleArt.textContent = '切換：戰鬥精靈';
    item = VoiceJP.getDamaged(artKey);
  } else if (hasCard && state.statusArtMode === 'card') {
    ui.smFullImg.src = ART_PATHS[`${artKey}_card`];
    ui.smFullImg.className = 'max-w-full max-h-full w-auto h-full object-contain rounded-xl transition-transform duration-300 group-hover:scale-[1.02]';
    ui.smToggleArt.textContent = '🔥 預覽戰損立繪';
    item = VoiceJP.getShowcase(artKey, state.statusQuoteIdx);
  } else {
    ui.smFullImg.src = ART_PATHS[`${artKey}_f0`] || ART_PATHS.enemy_f0;
    ui.smFullImg.className = 'h-[72%] w-auto object-contain drop-shadow-[0_12px_22px_rgba(0,0,0,0.8)] transition-transform duration-300 group-hover:scale-[1.04]';
    ui.smToggleArt.textContent = '切換：專屬立繪';
    item = VoiceJP.getShowcase(artKey, state.statusQuoteIdx);
  }
  const dmgTag = state.statusArtMode === 'dmg' ? '<span class="inline-block mr-1.5 px-1.5 py-0.2 rounded bg-rose-600/80 text-white text-sm font-extrabold">HP&lt;50% 戰損破衣</span>' : '';
  ui.smQuote.innerHTML = `<div class="text-sky-200 font-bold text-sm">${dmgTag}🔊 ${item.jp}</div><div class="text-amber-100/95 text-sm mt-0.5">${item.zh}</div>`;
}

function openStatusModal(u, allowActHere = false) {
  if (!u) return;
  AudioFX.select();
  state.statusModalUnit = u;
  state.statusArtMode = isDamaged(u) ? 'dmg' : 'card';
  state.statusQuoteIdx = 0;
  const w = WEAPONS[u.weaponKey];
  renderStatusModalArt();
  const k = getUnitArtKey(u);
  const initItem = isDamaged(u) ? VoiceJP.getDamaged(k) : VoiceJP.getShowcase(k, 0);
  VoiceJP.playStem(initItem.stem);
  ui.smName.textContent = u.name;
  ui.smCls.textContent = u.cls + (u.isLord ? ' ★主將' : u.isBoss ? ' ★首領' : '');
  ui.smTeamBadge.textContent = u.team === 'player' ? (u.acted ? '我方（已待機）' : '我方部隊') : '敵方軍團';
  ui.smTeamBadge.className = u.team === 'player'
    ? 'text-sm px-2 py-0.5 rounded-full font-bold bg-sky-500/20 text-sky-300'
    : 'text-sm px-2 py-0.5 rounded-full font-bold bg-rose-500/20 text-rose-300';
  ui.smLv.textContent = `LV ${u.lv}`;
  ui.smExp.textContent = u.team === 'player' ? `EXP ${u.exp} / 100` : 'ENEMY';
  ui.smPotions.textContent = u.team === 'player' ? `🧪 傷藥 x${u.potions}` : '—';
  ui.smHpText.textContent = `${u.hp} / ${u.maxHp}`;
  ui.smHpBar.style.width = `${clamp((u.hp / u.maxHp) * 100, 0, 100)}%`;

  const statDefs = [
    ['力量/魔力', u.atk, 20, 'from-amber-500 to-yellow-300'],
    ['技巧 SKL',  u.skl, 20, 'from-sky-500 to-cyan-300'],
    ['速度 SPD',  u.spd, 20, 'from-emerald-500 to-teal-300'],
    ['防禦 DEF',  u.def, 20, 'from-blue-500 to-indigo-400'],
    ['魔防 RES',  u.res, 20, 'from-purple-500 to-fuchsia-400'],
    ['移動 MOV',  u.mov, 8,  'from-rose-500 to-orange-400']
  ];
  ui.smStatsBars.innerHTML = statDefs.map(([label, val, maxV, grad]) => `
    <div class="flex items-center gap-2">
      <span class="w-16 text-sm text-slate-300 shrink-0">${label}</span>
      <div class="stat-bar-bg h-2 flex-1">
        <div class="h-full bg-gradient-to-r ${grad}" style="width:${clamp((val / maxV) * 100, 8, 100)}%"></div>
      </div>
      <span class="w-6 text-right font-mono font-extrabold text-white">${val}</span>
    </div>
  `).join('');

  ui.smWeaponName.textContent = `${w.icon} ${w.name}`;
  ui.smSkillName.textContent = `✦ ${w.skill}`;
  ui.smWeaponMeta.innerHTML = w.type === 'staff'
    ? `<span>回復量：<b>${w.mt + u.atk}</b></span><span>射程：<b>1</b></span><span>類型：<b>聖光杖</b></span>`
    : `<span>威力：<b>${w.mt}</b></span><span>命中：<b>${w.hit}%</b></span><span>必殺：<b>${w.crit}%</b></span><span>射程：<b>${w.minR === w.maxR ? w.minR : `${w.minR}-${w.maxR}`}</b></span>`;

  ui.smActHere.classList.toggle('hidden', !allowActHere);
  ui.smClose.textContent = allowActHere ? '返回移動' : '關閉面板';
  ui.statusModal.classList.remove('hidden');
}

function selectPlayerUnit(u) {
  AudioFX.select();
  VoiceJP.play(u, 'select');
  state.selectedUnit = u;
  state.moveOrigin = { x: u.x, y: u.y };
  state.mode = 'move';
  state.moveTiles = computeMovementRange(u);
  state.attackTiles = computeAttackTilesFrom(u, state.moveTiles);
  state.hoverPath = [{ x: u.x, y: u.y }];
  updateUnitHUD(u);
  renderRosterList();
  ui.statusHint.textContent = `已選取 ${u.name}：點擊藍色格移動，再按一次 ${u.name} 開啟能力面板`;
}

function cancelSelection(playSound = true) {
  if (playSound) AudioFX.cancel();
  if (state.selectedUnit && state.moveOrigin && (state.mode === 'action' || state.mode === 'target_attack' || state.mode === 'target_heal')) {
    state.selectedUnit.x = state.moveOrigin.x;
    state.selectedUnit.y = state.moveOrigin.y;
    state.selectedUnit.rx = state.moveOrigin.x;
    state.selectedUnit.ry = state.moveOrigin.y;
  }
  state.selectedUnit = null;
  state.moveOrigin = null;
  state.mode = 'idle';
  state.moveTiles.clear();
  state.attackTiles.clear();
  state.healTiles.clear();
  state.hoverPath = [];
  ui.actionMenu.classList.add('hidden');
  ui.forecastModal.classList.add('hidden');
  ui.statusHint.textContent = '點擊我方藍色 Q版單位開始移動';
  renderRosterList();
}

function openFieldMenuAt(x, y) {
  const wrap = document.getElementById('map-wrapper');
  const rect = wrap.getBoundingClientRect();
  const px = ((x + 0.5) / COLS) * rect.width;
  const py = ((y + 0.5) / ROWS) * rect.height;
  const menuW = 200, menuH = 220;
  const left = px + menuW + 12 > rect.width ? Math.max(8, px - menuW - 8) : Math.min(rect.width - menuW - 8, px + 8);
  const top = clamp(py - menuH * 0.3, 8, Math.max(8, rect.height - menuH - 8));
  ui.fieldMenu.style.left = `${left}px`;
  ui.fieldMenu.style.top = `${top}px`;
  renderRosterList();
  ui.fieldMenu.classList.remove('hidden');
}

function openActionMenu(u) {
  state.mode = 'action';
  state.attackTiles.clear();
  state.healTiles.clear();
  ui.actionUnitName.textContent = u.name;

  const atkTargets = computeSinglePosAttackTargets(u);
  const healTargets = computeHealTargets(u);

  ui.actAttack.classList.toggle('hidden', atkTargets.length === 0);
  ui.actHeal.classList.toggle('hidden', healTargets.length === 0);
  ui.actItem.disabled = u.potions <= 0 || u.hp >= u.maxHp;
  ui.actItemCount.textContent = `x${u.potions}`;

  const wrap = document.getElementById('map-wrapper');
  const rect = wrap.getBoundingClientRect();
  const px = ((u.x + 1) / COLS) * rect.width;
  const py = (u.y / ROWS) * rect.height;
  const menuW = 200;
  const menuH = 235;
  const left = px + menuW > rect.width ? Math.max(8, ((u.x / COLS) * rect.width) - menuW - 6) : Math.min(rect.width - menuW - 8, px + 6);
  const top = clamp(py, 8, Math.max(8, rect.height - menuH - 8));

  ui.actionMenu.style.left = `${left}px`;
  ui.actionMenu.style.top = `${top}px`;
  ui.actionMenu.classList.remove('hidden');
  ui.statusHint.textContent = `選擇 ${u.name} 的行動指令`;
}

function finishUnitAction(u) {
  u.acted = true;
  state.selectedUnit = null;
  state.moveOrigin = null;
  state.mode = 'idle';
  state.moveTiles.clear();
  state.attackTiles.clear();
  state.healTiles.clear();
  state.hoverPath = [];
  ui.actionMenu.classList.add('hidden');
  recomputeDangerZone();
  renderRosterList();
  updateUnitHUD(u);

  if (checkVictoryOrDefeat()) return;

  const remaining = state.units.filter((x) => x.team === 'player' && x.alive && !x.acted);
  if (remaining.length === 0) {
    ui.statusHint.textContent = '全軍行動完畢，進入敵方回合...';
    setTimeout(() => startEnemyPhase(), 450);
  } else {
    ui.statusHint.textContent = `尚餘 ${remaining.length} 名單位可行動`;
  }
}

function showCombatForecast(attacker, defender) {
  const fc = calcCombatForecast(attacker, defender);
  state.pendingCombat = fc;

  ui.fcAtkImg.src = getUnitArtSrc(attacker);
  ui.fcDefImg.src = getUnitArtSrc(defender);

  ui.fcAtkName.textContent = attacker.name;
  ui.fcAtkWeapon.textContent = `${fc.aw.icon} ${fc.aw.name}`;
  ui.fcAtkHp.textContent = `${attacker.hp} → ${fc.simAtkHp}`;
  ui.fcAtkDmg.textContent = fc.atkDouble ? `${fc.atkDmg} x2` : `${fc.atkDmg}`;
  ui.fcAtkHit.textContent = `${fc.atkHit}%`;
  ui.fcAtkCrit.textContent = `${fc.atkCrit}%`;

  ui.fcDefName.textContent = defender.name;
  ui.fcDefWeapon.textContent = `${fc.dw.icon} ${fc.dw.name}`;
  ui.fcDefHp.textContent = `${defender.hp} → ${fc.simDefHp}`;
  ui.fcDefDmg.textContent = fc.canCounter ? (fc.defDouble ? `${fc.defDmg} x2` : `${fc.defDmg}`) : '—';
  ui.fcDefHit.textContent = fc.canCounter ? `${fc.defHit}%` : '—';
  ui.fcDefCrit.textContent = fc.canCounter ? `${fc.defCrit}%` : '—';

  if (fc.tri === 1) {
    ui.fcTriNote.textContent = '▲ 我方武器相剋優勢';
    ui.fcTriNote.className = 'text-sm font-bold px-2 py-0.5 rounded bg-emerald-900/80 text-emerald-300';
    ui.fcAtkArrow.innerHTML = '<span class="text-emerald-400">▲ 優勢</span>';
    ui.fcDefArrow.innerHTML = '<span class="text-rose-400">▼ 劣勢</span>';
  } else if (fc.tri === -1) {
    ui.fcTriNote.textContent = '▼ 敵方武器相剋優勢';
    ui.fcTriNote.className = 'text-sm font-bold px-2 py-0.5 rounded bg-rose-900/80 text-rose-300';
    ui.fcAtkArrow.innerHTML = '<span class="text-rose-400">▼ 劣勢</span>';
    ui.fcDefArrow.innerHTML = '<span class="text-emerald-400">▲ 優勢</span>';
  } else {
    ui.fcTriNote.textContent = '武器均勢';
    ui.fcTriNote.className = 'text-sm font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300';
    ui.fcAtkArrow.textContent = '';
    ui.fcDefArrow.textContent = '';
  }

  ui.fcCounterBadge.textContent = fc.canCounter ? '敵方可反擊' : '敵方無法反擊';
  ui.forecastModal.classList.remove('hidden');
}

async function handleTileClick(x, y) {
  if (state.phase !== 'player') return;
  state.cursor = { x, y };
  updateTerrainHUD(x, y);
  const clicked = unitAt(x, y);

  if (state.mode === 'idle') {
    updateUnitHUD(clicked);
    if (clicked && clicked.team === 'player' && !clicked.acted) {
      state.lastInspectedId = clicked.id;
      selectPlayerUnit(clicked);
    } else if (clicked) {
      if (state.lastInspectedId === clicked.id) {
        openStatusModal(clicked, false);
      } else {
        state.lastInspectedId = clicked.id;
        AudioFX.cursor();
        ui.statusHint.textContent = `再按一次 ${clicked.name} 可彈出完整角色能力面板`;
      }
    } else {
      state.lastInspectedId = null;
      if (!ui.fieldMenu.classList.contains('hidden')) {
        AudioFX.cancel();
        ui.fieldMenu.classList.add('hidden');
      } else {
        AudioFX.select();
        openFieldMenuAt(x, y);
      }
    }
    return;
  }

  if (state.mode === 'move') {
    const u = state.selectedUnit;
    const k = keyOf(x, y);

    // Click selected character again -> Pop up Character Status Modal!
    if (clicked && clicked.id === u.id) {
      openStatusModal(u, true);
      return;
    }

    if (clicked && clicked.team === 'enemy') {
      const w = WEAPONS[u.weaponKey];
      const dist = manhattan(u.x, u.y, clicked.x, clicked.y);
      if (w.type !== 'staff' && dist >= w.minR && dist <= w.maxR) {
        AudioFX.select();
        showCombatForecast(u, clicked);
        return;
      }
    }

    if (state.moveTiles.has(k)) {
      const path = extractPath(state.moveTiles, x, y);
      state.phase = 'busy';
      state.hoverPath = [];
      await walkUnitAlongPath(u, path);
      state.phase = 'player';
      openActionMenu(u);
    } else {
      cancelSelection(true);
      if (clicked) {
        updateUnitHUD(clicked);
        if (clicked.team === 'player' && !clicked.acted) selectPlayerUnit(clicked);
      }
    }
    return;
  }

  if (state.mode === 'action') {
    cancelSelection(true);
    return;
  }

  if (state.mode === 'target_attack') {
    const k = keyOf(x, y);
    if (state.attackTiles.has(k) && clicked && clicked.team === 'enemy') {
      AudioFX.select();
      showCombatForecast(state.selectedUnit, clicked);
    } else {
      AudioFX.cancel();
      openActionMenu(state.selectedUnit);
    }
    return;
  }

  if (state.mode === 'target_heal') {
    const k = keyOf(x, y);
    if (state.healTiles.has(k) && clicked && clicked.team === 'player' && clicked.id !== state.selectedUnit.id) {
      executeHeal(state.selectedUnit, clicked);
    } else {
      AudioFX.cancel();
      openActionMenu(state.selectedUnit);
    }
  }
}

function buildHoverPath(x, y) {
  if (state.mode !== 'move') return;
  const node = state.moveTiles.get(keyOf(x, y));
  if (!node) { state.hoverPath = []; return; }
  state.hoverPath = extractPath(state.moveTiles, x, y);
}

// ============================================================
// 11. COMBAT RESOLUTION & FULL-BODY ANIMATED BATTLE CUTSCENE + SKILL VFX
// ============================================================
async function executeCombat(attacker, defender) {
  const prevPhase = state.phase;
  state.phase = 'busy';
  updateTopBar();
  ui.forecastModal.classList.add('hidden');
  ui.actionMenu.classList.add('hidden');

  const fc = calcCombatForecast(attacker, defender);

  const strikes = [];
  strikes.push({ actor: attacker, target: defender, dmg: fc.atkDmg, hit: fc.atkHit, crit: fc.atkCrit, weapon: fc.aw });
  if (fc.canCounter) {
    strikes.push({ actor: defender, target: attacker, dmg: fc.defDmg, hit: fc.defHit, crit: fc.defCrit, weapon: fc.dw });
  }
  if (fc.atkDouble) {
    strikes.push({ actor: attacker, target: defender, dmg: fc.atkDmg, hit: fc.atkHit, crit: fc.atkCrit, weapon: fc.aw, isDouble: true });
  } else if (fc.canCounter && fc.defDouble) {
    strikes.push({ actor: defender, target: attacker, dmg: fc.defDmg, hit: fc.defHit, crit: fc.defCrit, weapon: fc.dw, isDouble: true });
  }

  if (state.showBattleAnim) {
    await runBattleCutscene(attacker, defender, fc, strikes);
  } else {
    await runFastMapCombat(strikes);
  }

  const playerUnit = attacker.team === 'player' ? attacker : defender;
  const enemyUnit = attacker.team === 'enemy' ? attacker : defender;

  if (!enemyUnit.alive) addLog(`${enemyUnit.name} 被擊倒了！`, 'good');
  if (!playerUnit.alive) addLog(`${playerUnit.name} 力竭撤退了...`, 'bad');

  if (playerUnit.alive) {
    const expGain = !enemyUnit.alive ? (enemyUnit.isBoss ? 75 : 42) : 18;
    await awardExp(playerUnit, expGain);
  }

  state.phase = prevPhase;
  updateTopBar();
}

async function runFastMapCombat(strikes) {
  for (const s of strikes) {
    if (!s.actor.alive || !s.target.alive) break;
    playWeaponSound(s.weapon);
    await sleep(160);
    const rollHit = Math.random() * 100;
    if (rollHit <= s.hit) {
      const isCrit = Math.random() * 100 <= s.crit;
      const dealt = isCrit ? s.dmg * 3 : s.dmg;
      s.target.hp = Math.max(0, s.target.hp - dealt);
      if (isCrit) AudioFX.crit(); else AudioFX.hit();
      addMapEffect(s.target.x, s.target.y, 'slash');
      addFloatingText(s.target.x, s.target.y, isCrit ? `必殺! -${dealt}` : `-${dealt}`, isCrit ? '#fde047' : '#fb7185');
      addLog(`${s.actor.name} ${isCrit ? '發動必殺！' : '攻擊'} ${s.target.name}，造成 ${dealt} 點傷害`, s.actor.team === 'player' ? 'good' : 'bad');
      if (s.target.hp <= 0) s.target.alive = false;
    } else {
      AudioFX.miss();
      addFloatingText(s.target.x, s.target.y, 'MISS!', '#cbd5e1');
      addLog(`${s.actor.name} 的攻擊被 ${s.target.name} 閃避了！`);
    }
    await sleep(340);
  }
}

function playWeaponSound(w) {
  if (w.isMagic) AudioFX.magic();
  else if (w.type === 'bow') AudioFX.arrow();
  else if (w.type === 'lance') AudioFX.lance();
  else if (w.type === 'axe') AudioFX.axe();
  else AudioFX.slash();
}

async function runBattleCutscene(attacker, defender, fc, strikes) {
  const rightUnit = attacker.team === 'player' ? attacker : defender;
  const leftUnit = attacker.team === 'enemy' ? attacker : defender;

  ui.battleOverlay.classList.remove('hidden');
  ui.battleCutin.classList.add('hidden');
  ui.battleSkillTag.classList.add('hidden');

  const rect = battleCanvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  battleCanvas.width = Math.max(640, Math.floor(rect.width * dpr));
  battleCanvas.height = Math.max(340, Math.floor(rect.height * dpr));

  const leftW = WEAPONS[leftUnit.weaponKey];
  const rightW = WEAPONS[rightUnit.weaponKey];
  const leftHit = attacker === leftUnit ? fc.atkHit : (fc.canCounter ? fc.defHit : 0);
  const rightHit = attacker === rightUnit ? fc.atkHit : (fc.canCounter ? fc.defHit : 0);

  ui.btLeftName.textContent = leftUnit.name;
  ui.btRightName.textContent = rightUnit.name;
  ui.btLeftMeta.innerHTML = `<span>${leftW.icon} ${leftW.name}</span><span>HIT ${leftHit || '—'}%</span>`;
  ui.btRightMeta.innerHTML = `<span>${rightW.icon} ${rightW.name}</span><span>HIT ${rightHit || '—'}%</span>`;

  const syncBars = () => {
    ui.btLeftHpText.textContent = `${leftUnit.hp}/${leftUnit.maxHp}`;
    ui.btLeftHpBar.style.width = `${clamp((leftUnit.hp / leftUnit.maxHp) * 100, 0, 100)}%`;
    ui.btRightHpText.textContent = `${rightUnit.hp}/${rightUnit.maxHp}`;
    ui.btRightHpBar.style.width = `${clamp((rightUnit.hp / rightUnit.maxHp) * 100, 0, 100)}%`;
  };
  syncBars();

  const anim = {
    t: 0,
    left:  { dx: 0, dy: 0, scaleX: 1, scaleY: 1, rot: 0, alpha: 1, flash: 0, frame: 0, aura: 0, auraColor: '#f87171', ghosts: [] },
    right: { dx: 0, dy: 0, scaleX: 1, scaleY: 1, rot: 0, alpha: 1, flash: 0, frame: 0, aura: 0, auraColor: '#38bdf8', ghosts: [] },
    magicCircle: null,
    proj: null,
    skillVfx: null,
    lensFlare: null,   // { xNorm, color, size, alpha }
    speedLines: 0,     // 0..1 dramatic anime speedline intensity
    lightWash: null,   // { color, alpha }
    particles: [],
    flash: 0,
    dim: 0,
    popText: null
  };

  function drawFullFighter(u, sideState, baseX, baseY, maxH, isRight) {
    if (sideState.alpha <= 0.02) return;
    const fIdx = sideState.frame || 0;
    const im = getUnitFrameImg(u, fIdx);
    const artKey = getUnitArtKey(u);
    const wantFacing = isRight ? 'left' : 'right';
    const needFlip = (SHEET_FACING[artKey] || 'right') !== wantFacing;

    // Pure 2D sprite rendering (zero squash/stretch or spinning distortion)
    const idleY = fIdx === 0 ? Math.sin(anim.t * 4.2 + (isRight ? 0 : 1.7)) * 2.5 : 0;
    const sx = 1;
    const sy = 1;

    const drawOne = (imgToDraw, ox, oy, alphaMult, tint, additive = false) => {
      if (!imgToDraw || !imgToDraw.complete || imgToDraw.naturalWidth === 0) return;
      const ratio = imgToDraw.naturalWidth / imgToDraw.naturalHeight;
      const dh = maxH * (BODY_SCALE[artKey] || 1.0);
      const dw = dh * ratio;
      const cx = baseX + ox;
      const bottomY = baseY + oy + idleY;

      bCtx.save();
      if (additive) bCtx.globalCompositeOperation = 'lighter';
      bCtx.globalAlpha = clamp(sideState.alpha * alphaMult, 0, 1);

      // Dynamic Ground Shadow + Elemental Bounce Light Reflection
      if (alphaMult >= 0.9 && !additive) {
        const liftScale = clamp(1 + oy / 160, 0.55, 1.05);
        bCtx.fillStyle = 'rgba(4, 8, 20, 0.52)';
        bCtx.beginPath();
        bCtx.ellipse(cx, baseY + 4, dw * 0.36 * liftScale, maxH * 0.065 * liftScale, 0, 0, Math.PI * 2);
        bCtx.fill();

        if (sideState.aura > 0.05) {
          bCtx.save();
          bCtx.globalCompositeOperation = 'lighter';
          const rg = bCtx.createRadialGradient(cx, baseY, 4, cx, baseY, dw * 0.65);
          rg.addColorStop(0, sideState.auraColor);
          rg.addColorStop(1, 'rgba(0,0,0,0)');
          bCtx.globalAlpha = sideState.aura * 0.55;
          bCtx.fillStyle = rg;
          bCtx.beginPath();
          bCtx.ellipse(cx, baseY + 2, dw * 0.62, maxH * 0.14, 0, 0, Math.PI * 2);
          bCtx.fill();
          bCtx.restore();
        }
      }

      bCtx.translate(cx, bottomY);
      // Pure sprite keyframe orientation (no artificial tilt/spin)
      bCtx.scale(needFlip ? -sx : sx, sy);

      if (tint) {
        bCtx.filter = tint;
      } else if (sideState.flash > 0.1) {
        bCtx.filter = `brightness(${1 + sideState.flash * 2.6}) drop-shadow(0 0 14px rgba(255,255,255,0.9))`;
      } else if (sideState.aura > 0.1) {
        bCtx.filter = `drop-shadow(0 0 ${Math.round(sideState.aura * 16)}px ${sideState.auraColor})`;
      }
      bCtx.drawImage(imgToDraw, -dw / 2, -dh, dw, dh);
      bCtx.filter = 'none';
      bCtx.restore();
    };

    // Luminous additive afterimage ghosts during high-speed dash/swing!
    for (const g of sideState.ghosts) {
      const gImg = getUnitFrameImg(u, g.frame ?? fIdx);
      drawOne(gImg, g.dx, g.dy, g.alpha, 'brightness(1.45)', true);
    }
    // Main 4-frame full-body sprite
    drawOne(im, sideState.dx, sideState.dy, 1, null, false);
  }

  function drawMagicCircle(mc, bw, bh) {
    const cx = mc.xNorm * bw;
    const cy = bh * 0.84;
    const r = bh * 0.22 * mc.scale;
    bCtx.save();
    bCtx.translate(cx, cy);
    bCtx.scale(1, 0.36);
    bCtx.rotate(mc.rot);
    bCtx.strokeStyle = mc.color;
    bCtx.shadowColor = mc.color;
    bCtx.shadowBlur = 16;
    bCtx.lineWidth = 3;
    bCtx.beginPath(); bCtx.arc(0, 0, r, 0, Math.PI * 2); bCtx.stroke();
    bCtx.beginPath(); bCtx.arc(0, 0, r * 0.72, 0, Math.PI * 2); bCtx.stroke();
    // Arcane star polygon
    bCtx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const x = Math.cos(a) * r * 0.95;
      const y = Math.sin(a) * r * 0.95;
      if (i === 0) bCtx.moveTo(x, y); else bCtx.lineTo(x, y);
    }
    bCtx.closePath();
    bCtx.stroke();
    bCtx.restore();
  }

  function drawSkillImpactVfx(v, bw, bh) {
    const cx = v.xNorm * bw;
    const cy = bh * 0.54;
    const p = v.progress;
    const amp = v.isCrit ? 1.35 : 1.0;

    bCtx.save();
    bCtx.globalAlpha = clamp(1.15 - p * 0.9, 0, 1);

    if (v.type === 'sword') {
      // Triple crescent slash waves + golden/cyan glow
      const col = v.isCrit ? '#fde047' : '#38bdf8';
      bCtx.strokeStyle = col;
      bCtx.shadowColor = col;
      bCtx.shadowBlur = 20;
      bCtx.lineCap = 'round';
      const slashes = [
        [-0.85, 0.4, -0.2, 8],
        [0.3, -0.8, 0.25, 6],
        [-0.6, -0.5, 0.65, 10]
      ];
      slashes.forEach(([a0, a1, off, lw], idx) => {
        const sp = clamp(p * 1.6 - idx * 0.2, 0, 1);
        if (sp <= 0) return;
        bCtx.lineWidth = lw * amp * (1 - sp * 0.4);
        bCtx.beginPath();
        bCtx.moveTo(cx - bh * 0.34 * amp, cy + bh * off * 0.4 + bh * a0 * 0.35);
        bCtx.quadraticCurveTo(cx, cy - bh * 0.14 * amp, cx + bh * 0.34 * amp * sp, cy + bh * a1 * 0.38);
        bCtx.stroke();
      });
    } else if (v.type === 'lance') {
      // Piercing spiral beam + concentric shockwave rings
      const col = v.isCrit ? '#fde047' : '#7dd3fc';
      bCtx.strokeStyle = col;
      bCtx.shadowColor = col;
      bCtx.shadowBlur = 22;
      bCtx.lineWidth = 10 * amp * (1 - p * 0.6);
      bCtx.beginPath();
      bCtx.moveTo(cx - bw * 0.22, cy);
      bCtx.lineTo(cx + bw * 0.22, cy);
      bCtx.stroke();
      for (let r = 0; r < 3; r++) {
        const rp = clamp(p * 1.4 - r * 0.18, 0, 1);
        if (rp <= 0) continue;
        bCtx.lineWidth = 3.5;
        bCtx.beginPath();
        bCtx.ellipse(cx + (r - 1) * 26, cy, bh * 0.08 * rp * amp, bh * 0.28 * rp * amp, 0, 0, Math.PI * 2);
        bCtx.stroke();
      }
    } else if (v.type === 'axe') {
      // Heavy crimson-amber overhead cleave + ground shockwave
      const col = v.isCrit ? '#fde047' : '#f97316';
      bCtx.strokeStyle = col;
      bCtx.shadowColor = '#ef4444';
      bCtx.shadowBlur = 24;
      bCtx.lineWidth = 14 * amp * (1 - p * 0.5);
      bCtx.beginPath();
      bCtx.arc(cx, cy + bh * 0.12, bh * 0.38 * amp, -Math.PI * 0.9, -Math.PI * 0.9 + Math.PI * 0.95 * p);
      bCtx.stroke();
      // Ground shockwave ring
      bCtx.lineWidth = 5;
      bCtx.beginPath();
      bCtx.ellipse(cx, bh * 0.84, bh * 0.45 * p * amp, bh * 0.11 * p * amp, 0, 0, Math.PI * 2);
      bCtx.stroke();
    } else if (v.type === 'bow') {
      // Emerald wind starburst + sonic rings
      const col = v.isCrit ? '#fde047' : '#34d399';
      bCtx.strokeStyle = col;
      bCtx.shadowColor = col;
      bCtx.shadowBlur = 18;
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4 + p * 0.8;
        bCtx.lineWidth = 4 * (1 - p * 0.5);
        bCtx.beginPath();
        bCtx.moveTo(cx + Math.cos(ang) * 10, cy + Math.sin(ang) * 10);
        bCtx.lineTo(cx + Math.cos(ang) * bh * 0.34 * p * amp, cy + Math.sin(ang) * bh * 0.34 * p * amp);
        bCtx.stroke();
      }
    } else if (v.type === 'magic') {
      // Blazing Pillar of Fire!
      const fw = bh * 0.34 * amp * (1 - p * 0.25);
      const fg = bCtx.createLinearGradient(cx, bh * 0.05, cx, bh * 0.88);
      fg.addColorStop(0, 'rgba(254, 240, 138, 0)');
      fg.addColorStop(0.35, 'rgba(251, 146, 60, 0.85)');
      fg.addColorStop(0.75, 'rgba(239, 68, 68, 0.92)');
      fg.addColorStop(1, 'rgba(254, 240, 138, 0.95)');
      bCtx.fillStyle = fg;
      bCtx.fillRect(cx - fw / 2, bh * 0.06, fw, bh * 0.82);
      // Bright white-gold core
      bCtx.fillStyle = 'rgba(255, 255, 230, 0.75)';
      bCtx.fillRect(cx - fw * 0.22, bh * 0.18, fw * 0.44, bh * 0.68);
    } else if (v.type === 'dark') {
      // Dark Void Vortex + Violet Lightning
      const dg = bCtx.createRadialGradient(cx, cy, 4, cx, cy, bh * 0.42 * amp);
      dg.addColorStop(0, '#090214');
      dg.addColorStop(0.55, 'rgba(147, 51, 234, 0.85)');
      dg.addColorStop(1, 'rgba(168, 85, 247, 0)');
      bCtx.fillStyle = dg;
      bCtx.beginPath();
      bCtx.arc(cx, cy, bh * 0.42 * amp * Math.min(1, p * 1.4), 0, Math.PI * 2);
      bCtx.fill();
      // Jagged violet lightning bolts
      bCtx.strokeStyle = '#e9d5ff';
      bCtx.lineWidth = 3.5;
      for (let b = 0; b < 3; b++) {
        bCtx.beginPath();
        let lx = cx + (b - 1) * 32;
        let ly = bh * 0.08;
        bCtx.moveTo(lx, ly);
        for (let s = 1; s <= 5; s++) {
          lx += (Math.random() - 0.5) * 34;
          ly += bh * 0.15;
          bCtx.lineTo(lx, ly);
        }
        bCtx.stroke();
      }
    }
    bCtx.restore();
  }

  function drawBattleScene() {
    const bw = battleCanvas.width;
    const bh = battleCanvas.height;
    bCtx.clearRect(0, 0, bw, bh);

    // 1. Illustrated Medieval Valley Backdrop
    const bg = IMG.battle_bg;
    if (bg && bg.complete && bg.naturalWidth > 0) {
      const scale = Math.max(bw / bg.naturalWidth, bh / bg.naturalHeight);
      const dw = bg.naturalWidth * scale;
      const dh = bg.naturalHeight * scale;
      bCtx.drawImage(bg, (bw - dw) / 2, (bh - dh) / 2, dw, dh);
      const ov = bCtx.createLinearGradient(0, 0, 0, bh);
      ov.addColorStop(0, 'rgba(8, 12, 26, 0.16)');
      ov.addColorStop(1, 'rgba(6, 10, 20, 0.36)');
      bCtx.fillStyle = ov;
      bCtx.fillRect(0, 0, bw, bh);
    } else {
      bCtx.fillStyle = '#1e293b';
      bCtx.fillRect(0, 0, bw, bh);
    }

    // Dramatic dim & anime radial speedlines during charge / strike
    if (anim.dim > 0) {
      bCtx.fillStyle = `rgba(5, 8, 22, ${anim.dim})`;
      bCtx.fillRect(0, 0, bw, bh);
    }
    if (anim.speedLines > 0.05) {
      bCtx.save();
      bCtx.globalCompositeOperation = 'lighter';
      bCtx.strokeStyle = `rgba(255, 245, 200, ${anim.speedLines * 0.28})`;
      bCtx.lineWidth = 2;
      const cx = bw * 0.5, cy = bh * 0.5;
      for (let i = 0; i < 24; i++) {
        const ang = (i / 24) * Math.PI * 2 + anim.t * 3;
        bCtx.beginPath();
        bCtx.moveTo(cx + Math.cos(ang) * bw * 0.22, cy + Math.sin(ang) * bh * 0.22);
        bCtx.lineTo(cx + Math.cos(ang) * bw * 0.72, cy + Math.sin(ang) * bh * 0.72);
        bCtx.stroke();
      }
      bCtx.restore();
    }
    if (anim.lightWash && anim.lightWash.alpha > 0.02) {
      bCtx.save();
      bCtx.globalCompositeOperation = 'lighter';
      bCtx.globalAlpha = anim.lightWash.alpha;
      const lg = bCtx.createRadialGradient(bw * 0.5, bh * 0.52, 10, bw * 0.5, bh * 0.52, bw * 0.55);
      lg.addColorStop(0, anim.lightWash.color);
      lg.addColorStop(1, 'rgba(0,0,0,0)');
      bCtx.fillStyle = lg;
      bCtx.fillRect(0, 0, bw, bh);
      bCtx.restore();
    }

    // 2. Arcane Magic Circle under caster
    if (anim.magicCircle) drawMagicCircle(anim.magicCircle, bw, bh);

    // 3. Full-Body Animated Fighters!
    const fighterH = bh * 0.48;
    const groundY = bh * 0.88;
    drawFullFighter(leftUnit, anim.left, bw * 0.2, groundY, fighterH, false);
    drawFullFighter(rightUnit, anim.right, bw * 0.8, groundY, fighterH, true);

    // 4. Ranged / Magic Projectile with Glowing Trail
    if (anim.proj) {
      const px = anim.proj.x * bw;
      const py = bh * 0.52;
      anim.proj.trail.forEach((tr, idx) => {
        bCtx.fillStyle = anim.proj.color;
        bCtx.globalAlpha = (idx / anim.proj.trail.length) * 0.55;
        bCtx.beginPath();
        bCtx.arc(tr.x * bw, py, 6 + idx * 1.4, 0, Math.PI * 2);
        bCtx.fill();
      });
      bCtx.globalAlpha = 1;
      const glow = bCtx.createRadialGradient(px, py, 2, px, py, 30);
      glow.addColorStop(0, '#ffffff');
      glow.addColorStop(0.45, anim.proj.color);
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      bCtx.fillStyle = glow;
      bCtx.beginPath();
      bCtx.arc(px, py, 30, 0, Math.PI * 2);
      bCtx.fill();
    }

    // 5. Weapon / Class Skill VFX + Additive Lens-Flare Starburst
    if (anim.skillVfx) drawSkillImpactVfx(anim.skillVfx, bw, bh);
    if (anim.lensFlare && anim.lensFlare.alpha > 0.03) {
      const fx = anim.lensFlare.xNorm * bw;
      const fy = bh * 0.52;
      const sz = bh * 0.42 * anim.lensFlare.size;
      bCtx.save();
      bCtx.globalCompositeOperation = 'lighter';
      bCtx.globalAlpha = anim.lensFlare.alpha;
      const fl = bCtx.createRadialGradient(fx, fy, 2, fx, fy, sz);
      fl.addColorStop(0, '#ffffff');
      fl.addColorStop(0.25, anim.lensFlare.color);
      fl.addColorStop(1, 'rgba(0,0,0,0)');
      bCtx.fillStyle = fl;
      bCtx.beginPath(); bCtx.arc(fx, fy, sz, 0, Math.PI * 2); bCtx.fill();
      // Horizontal & vertical anamorphic light flare cross
      bCtx.fillStyle = '#ffffff';
      bCtx.fillRect(fx - sz * 1.35, fy - 2.5, sz * 2.7, 5);
      bCtx.fillRect(fx - 2.5, fy - sz * 0.85, 5, sz * 1.7);
      bCtx.restore();
    }

    // 6. Spark / Ember Particles
    for (const pt of anim.particles) {
      bCtx.fillStyle = pt.color;
      bCtx.globalAlpha = clamp(pt.life, 0, 1);
      bCtx.beginPath();
      bCtx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      bCtx.fill();
    }
    bCtx.globalAlpha = 1;

    // 7. Impact Screen Flash
    if (anim.flash > 0) {
      bCtx.fillStyle = `rgba(255, 250, 230, ${anim.flash})`;
      bCtx.fillRect(0, 0, bw, bh);
    }

    // 8. Floating Damage / Miss Pop Text
    if (anim.popText) {
      bCtx.font = `900 ${Math.floor(bh * 0.16)}px "Noto Sans TC", sans-serif`;
      bCtx.textAlign = 'center';
      bCtx.strokeStyle = '#070b16';
      bCtx.lineWidth = 7;
      bCtx.strokeText(anim.popText.text, anim.popText.x * bw, bh * 0.3);
      bCtx.fillStyle = anim.popText.color;
      bCtx.fillText(anim.popText.text, anim.popText.x * bw, bh * 0.3);
    }
  }

  // Smooth 60fps battle render loop while overlay is open
  let battleRunning = true;
  let lastBt = performance.now();
  function battleRaf(now) {
    if (!battleRunning) return;
    const dt = Math.min(0.05, (now - lastBt) / 1000);
    lastBt = now;
    anim.t += dt;
    if (anim.magicCircle) anim.magicCircle.rot += dt * 4.2;
    anim.particles.forEach((pt) => {
      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.vy += 0.18;
      pt.life -= 0.04;
    });
    anim.particles = anim.particles.filter((pt) => pt.life > 0);
    drawBattleScene();
    requestAnimationFrame(battleRaf);
  }
  requestAnimationFrame(battleRaf);

  ui.btLogLine.textContent = `${attacker.name} 進入戰鬥姿態！`;
  await sleep(340);

  for (const s of strikes) {
    if (!s.actor.alive || !s.target.alive) break;
    const actorIsRight = s.actor === rightUnit;
    const actorState = actorIsRight ? anim.right : anim.left;
    const targetState = actorIsRight ? anim.left : anim.right;
    const actorXNorm = actorIsRight ? 0.8 : 0.2;
    const targetXNorm = actorIsRight ? 0.2 : 0.8;
    const isRanged = s.weapon.isMagic || s.weapon.type === 'bow';
    const isCrit = Math.random() * 100 <= s.crit;
    const isHit = Math.random() * 100 <= s.hit;

    ui.btLogLine.textContent = `${s.actor.name}${s.isDouble ? ' 發動追擊！' : ' 發動技能：' + s.weapon.skill}`;
    ui.battleSkillTag.textContent = `✦ ${s.weapon.skill} ✦`;
    ui.battleSkillTag.classList.remove('hidden');

    // 1. Critical Hit Anime Cut-In!
    if (isHit && isCrit) {
      anim.dim = 0.55;
      ui.cutinImg.src = getUnitArtSrc(s.actor);
      ui.cutinQuote.textContent = CRIT_QUOTES[getUnitArtKey(s.actor)] || '「必殺一擊！」';
      ui.battleCutin.classList.remove('hidden');
      ui.battleCutin.classList.remove('crit-cutin');
      void ui.battleCutin.offsetWidth;
      ui.battleCutin.classList.add('crit-cutin');
      AudioFX.crit();
      VoiceJP.play(s.actor, 'crit');
      await sleep(650);
      ui.battleCutin.classList.add('hidden');
    } else {
      VoiceJP.play(s.actor, 'attack');
    }

    const elemCol = isCrit ? '#fde047'
      : s.weapon.type === 'magic' ? '#fb923c'
      : s.weapon.type === 'dark' ? '#c084fc'
      : s.weapon.type === 'bow' ? '#34d399'
      : s.weapon.type === 'lance' ? '#7dd3fc'
      : '#38bdf8';
    actorState.auraColor = elemCol;

    // 2. Frame 1 — Pure Sprite Wind-Up Keyframe + Charge Aura & Speedlines
    AudioFX.charge();
    actorState.frame = 1;
    anim.speedLines = 0.72;
    anim.lightWash = { color: elemCol, alpha: 0.16 };
    if (isRanged) {
      anim.magicCircle = { xNorm: actorXNorm, color: elemCol, rot: 0, scale: 0.25 };
      for (let f = 1; f <= 9; f++) {
        const p = f / 9;
        anim.magicCircle.scale = 0.25 + p * 0.9;
        actorState.aura = p;
        await sleep(24);
      }
    } else {
      for (let f = 1; f <= 8; f++) {
        const p = f / 8;
        actorState.aura = p;
        actorState.dx = (actorIsRight ? 16 : -16) * p;
        await sleep(22);
      }
    }

    playWeaponSound(s.weapon);

    // 3. Frame 2 — Pure Sprite Strike Keyframe + Clean Horizontal Dash & Afterimages
    actorState.frame = 2;
    anim.speedLines = 1.0;
    const travelFrames = 10;
    for (let f = 1; f <= travelFrames; f++) {
      const p = f / travelFrames;
      if (isRanged) {
        if (f >= 6) actorState.frame = 3;
        const px = actorIsRight ? 0.72 - p * 0.52 : 0.28 + p * 0.52;
        if (!anim.proj) anim.proj = { x: px, color: elemCol, trail: [] };
        anim.proj.x = px;
        anim.proj.trail.push({ x: px });
        if (anim.proj.trail.length > 7) anim.proj.trail.shift();
      } else {
        const dist = battleCanvas.width * 0.46 * p;
        if (f % 2 === 0) {
          actorState.ghosts.push({ dx: actorState.dx, dy: 0, frame: actorState.frame, alpha: 0.42 });
          if (actorState.ghosts.length > 3) actorState.ghosts.shift();
        }
        actorState.dx = actorIsRight ? -dist : dist;
        actorState.dy = 0;
      }
      await sleep(18);
    }
    anim.proj = null;
    anim.magicCircle = null;

    // 4. Frame 3 — Follow-Through + Hit-Stop + Lens-Flare & Lighting Impact!
    actorState.frame = 3;
    if (isHit) {
      const wasAboveHalf = s.target.hp >= s.target.maxHp * 0.5;
      const dealt = isCrit ? s.dmg * 3 : s.dmg;
      s.target.hp = Math.max(0, s.target.hp - dealt);
      const triggeredDamageBreak = wasAboveHalf && isDamaged(s.target);
      if (!isCrit) AudioFX.hit();
      anim.flash = isCrit ? 0.82 : 0.45;
      targetState.flash = 1.0;
      anim.lightWash = { color: elemCol, alpha: isCrit ? 0.45 : 0.28 };
      anim.lensFlare = { xNorm: targetXNorm, color: elemCol, size: isCrit ? 1.45 : 1.05, alpha: 1.0 };
      anim.popText = {
        x: targetXNorm,
        text: isCrit ? `必殺! -${dealt}` : `-${dealt}`,
        color: isCrit ? '#fde047' : '#fb7185'
      };

      for (let i = 0; i < (isCrit ? 32 : 18); i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 3.5 + Math.random() * 8.5;
        anim.particles.push({
          x: targetXNorm * battleCanvas.width,
          y: battleCanvas.height * 0.54,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 2.2,
          r: 2.5 + Math.random() * 4.2,
          color: i % 3 === 0 ? '#ffffff' : elemCol,
          life: 1
        });
      }

      ui.battleStage.classList.add('battle-shake');
      syncBars();
      addLog(`${s.actor.name} 使出「${s.weapon.skill}」${isCrit ? '必殺' : '命中'} ${s.target.name} (-${dealt} HP)`, s.actor.team === 'player' ? 'good' : 'bad');
      if (triggeredDamageBreak) {
        for (let c = 0; c < 14; c++) {
          const a = Math.random() * Math.PI * 2;
          const sp = 4 + Math.random() * 8;
          anim.particles.push({
            x: targetXNorm * battleCanvas.width,
            y: battleCanvas.height * (0.45 + Math.random() * 0.25),
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp - 3,
            r: 4 + Math.random() * 4,
            color: s.target.color || '#60a5fa',
            life: 1.15
          });
        }
        addLog(`💥 ${s.target.name} HP 跌破 50%，戰衣被劃破進入「戰損狀態」！`, 'bad');
        ui.btLogLine.textContent = `💥 ${s.target.name} 衣甲被劃破！進入戰損狀態！`;
        ui.cutinImg.src = getUnitArtSrc(s.target);
        const dmgLine = VoiceJP.getDamaged(getUnitArtKey(s.target));
        ui.cutinQuote.textContent = `⚡ 戰損破衣！${dmgLine.zh}`;
        ui.battleCutin.classList.remove('hidden');
        ui.battleCutin.classList.remove('crit-cutin');
        void ui.battleCutin.offsetWidth;
        ui.battleCutin.classList.add('crit-cutin');
        VoiceJP.playStem(dmgLine.stem);
        setTimeout(() => ui.battleCutin.classList.add('hidden'), 700);
      }
      if (s.target.hp <= 0) s.target.alive = false;

      // Brief Fire Emblem Hit-Stop Freeze Frame for punchy impact!
      anim.skillVfx = { type: s.weapon.type, xNorm: targetXNorm, progress: 0.22, isCrit };
      await sleep(75);

      for (let k = 1; k <= 12; k++) {
        const kp = k / 12;
        anim.skillVfx = { type: s.weapon.type, xNorm: targetXNorm, progress: kp, isCrit };
        anim.flash = Math.max(0, anim.flash - 0.1);
        anim.dim = Math.max(0, anim.dim - 0.06);
        anim.speedLines = Math.max(0, anim.speedLines - 0.1);
        if (anim.lightWash) anim.lightWash.alpha = Math.max(0, anim.lightWash.alpha - 0.035);
        if (anim.lensFlare) {
          anim.lensFlare.alpha = Math.max(0, 1 - kp * 1.15);
          anim.lensFlare.size = (isCrit ? 1.45 : 1.05) * (1 + kp * 0.35);
        }
        targetState.flash = Math.max(0, targetState.flash - 0.14);
        const kb = Math.sin(kp * Math.PI) * 26;
        targetState.dx = actorIsRight ? -kb : kb;
        targetState.rot = actorIsRight ? -0.14 * Math.sin(kp * Math.PI) : 0.14 * Math.sin(kp * Math.PI);
        if (!s.target.alive) {
          targetState.alpha = Math.max(0, 1 - kp * 1.15);
        }
        await sleep(25);
      }
      anim.skillVfx = null;
      anim.lensFlare = null;
      anim.lightWash = null;
      anim.speedLines = 0;
      targetState.dx = 0;
      targetState.rot = 0;
      ui.battleStage.classList.remove('battle-shake');
      await sleep(140);
    } else {
      AudioFX.miss();
      anim.speedLines = 0;
      anim.lightWash = null;
      anim.popText = { x: targetXNorm, text: 'MISS!', color: '#e2e8f0' };
      addLog(`${s.actor.name} 的「${s.weapon.skill}」被 ${s.target.name} 敏捷閃避！`);
      for (let k = 1; k <= 10; k++) {
        const kp = k / 10;
        if (k === 2) targetState.ghosts.push({ dx: 0, dy: 0, frame: 0, alpha: 0.45 });
        targetState.dx = (actorIsRight ? -42 : 42) * Math.sin(kp * Math.PI);
        targetState.dy = -22 * Math.sin(kp * Math.PI);
        await sleep(24);
      }
      targetState.dx = 0; targetState.dy = 0; targetState.ghosts = [];
      await sleep(140);
    }

    // 5. Smooth Sprite-Afterimage Dash Back to Frame 0 Idle Stance
    const startDx = actorState.dx;
    for (let k = 1; k <= 9; k++) {
      const p = k / 9;
      if (!isRanged && k <= 4 && k % 2 === 0) {
        actorState.ghosts.push({ dx: actorState.dx, dy: 0, frame: 3, alpha: 0.32 });
        if (actorState.ghosts.length > 2) actorState.ghosts.shift();
      }
      actorState.dx = startDx * (1 - p);
      actorState.dy = 0;
      actorState.aura = Math.max(0, actorState.aura - 0.15);
      if (k >= 5) actorState.frame = 0;
      if (k >= 6) actorState.ghosts = [];
      await sleep(20);
    }
    actorState.frame = 0;
    actorState.aura = 0;
    actorState.dx = 0; actorState.dy = 0; actorState.rot = 0; actorState.ghosts = [];
    anim.popText = null;
    anim.dim = 0;
    ui.battleSkillTag.classList.add('hidden');
    await sleep(180);
  }

  await sleep(240);
  battleRunning = false;
  ui.battleOverlay.classList.add('hidden');
}

async function runHealCutscene(healer, target, beforeHp, afterHp) {
  ui.battleOverlay.classList.remove('hidden');
  ui.battleCutin.classList.add('hidden');
  ui.battleSkillTag.textContent = '✦ 聖光治癒 ✦';
  ui.battleSkillTag.classList.remove('hidden');

  const rect = battleCanvas.getBoundingClientRect();
  battleCanvas.width = Math.max(540, Math.floor(rect.width * Math.min(window.devicePixelRatio || 1, 2)));
  battleCanvas.height = Math.max(260, Math.floor(rect.height * Math.min(window.devicePixelRatio || 1, 2)));

  const hw = WEAPONS[healer.weaponKey];
  const twObj = WEAPONS[target.weaponKey];
  ui.btLeftName.textContent = target.name;
  ui.btRightName.textContent = healer.name;
  ui.btLeftMeta.innerHTML = `<span>${twObj.icon} ${twObj.name}</span><span class="text-emerald-300">接受治療</span>`;
  ui.btRightMeta.innerHTML = `<span>${hw.icon} ${hw.name}</span><span class="text-emerald-300">回復 +${afterHp - beforeHp}</span>`;
  ui.btLogLine.textContent = `${healer.name} 高舉聖杖，為 ${target.name} 施放「聖光治癒」！`;

  let displayTargetHp = beforeHp;
  const syncHealBars = () => {
    ui.btLeftHpText.textContent = `${Math.round(displayTargetHp)}/${target.maxHp}`;
    ui.btLeftHpBar.style.width = `${clamp((displayTargetHp / target.maxHp) * 100, 0, 100)}%`;
    ui.btRightHpText.textContent = `${healer.hp}/${healer.maxHp}`;
    ui.btRightHpBar.style.width = `${clamp((healer.hp / healer.maxHp) * 100, 0, 100)}%`;
  };
  syncHealBars();

  const hAnim = {
    t: 0,
    healerFrame: 0,
    healerAura: 0,
    pillarAlpha: 0,
    circleScale: 0,
    circleRot: 0,
    flareAlpha: 0,
    popText: null,
    particles: []
  };

  let running = true;
  let lastT = performance.now();

  function drawSpriteAt(u, fIdx, cx, baseY, maxH, wantFacing, aura, auraCol) {
    const im = getUnitFrameImg(u, fIdx);
    if (!im || !im.complete || im.naturalWidth === 0) return;
    const artKey = getUnitArtKey(u);
    const needFlip = (SHEET_FACING[artKey] || 'right') !== wantFacing;
    const ratio = im.naturalWidth / im.naturalHeight;
    const dh = maxH * (BODY_SCALE[artKey] || 1.0);
    const dw = dh * ratio;
    const idleY = fIdx === 0 ? Math.sin(hAnim.t * 4.2) * 2.5 : 0;

    bCtx.save();
    bCtx.fillStyle = 'rgba(4, 8, 20, 0.48)';
    bCtx.beginPath();
    bCtx.ellipse(cx, baseY + 4, dw * 0.36, maxH * 0.065, 0, 0, Math.PI * 2);
    bCtx.fill();

    if (aura > 0.05) {
      bCtx.save();
      bCtx.globalCompositeOperation = 'lighter';
      bCtx.globalAlpha = aura * 0.55;
      const rg = bCtx.createRadialGradient(cx, baseY, 4, cx, baseY, dw * 0.65);
      rg.addColorStop(0, auraCol);
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      bCtx.fillStyle = rg;
      bCtx.beginPath();
      bCtx.ellipse(cx, baseY + 2, dw * 0.65, maxH * 0.14, 0, 0, Math.PI * 2);
      bCtx.fill();
      bCtx.restore();
    }

    bCtx.translate(cx, baseY + idleY);
    if (needFlip) bCtx.scale(-1, 1);
    if (aura > 0.1) bCtx.filter = `drop-shadow(0 0 ${Math.round(aura * 16)}px ${auraCol})`;
    bCtx.drawImage(im, -dw / 2, -dh, dw, dh);
    bCtx.filter = 'none';
    bCtx.restore();
  }

  function drawHealScene() {
    const bw = battleCanvas.width;
    const bh = battleCanvas.height;
    bCtx.clearRect(0, 0, bw, bh);

    const bg = IMG.battle_bg;
    if (bg && bg.complete && bg.naturalWidth > 0) {
      const sc = Math.max(bw / bg.naturalWidth, bh / bg.naturalHeight);
      const dw = bg.naturalWidth * sc, dh = bg.naturalHeight * sc;
      bCtx.drawImage(bg, (bw - dw) / 2, (bh - dh) / 2, dw, dh);
      bCtx.fillStyle = 'rgba(6, 20, 24, 0.25)';
      bCtx.fillRect(0, 0, bw, bh);
    }

    // Sacred Emerald-Gold Magic Circle beneath Ally
    if (hAnim.circleScale > 0.05) {
      const cx = bw * 0.22, cy = bh * 0.86, r = bh * 0.22 * hAnim.circleScale;
      bCtx.save();
      bCtx.globalCompositeOperation = 'lighter';
      bCtx.translate(cx, cy);
      bCtx.scale(1, 0.35);
      bCtx.rotate(hAnim.circleRot);
      bCtx.strokeStyle = '#6ee7b7';
      bCtx.shadowColor = '#34d399';
      bCtx.shadowBlur = 16;
      bCtx.lineWidth = 3.5;
      bCtx.beginPath(); bCtx.arc(0, 0, r, 0, Math.PI * 2); bCtx.stroke();
      bCtx.beginPath(); bCtx.arc(0, 0, r * 0.72, 0, Math.PI * 2); bCtx.stroke();
      bCtx.restore();
    }

    const fH = bh * 0.48;
    const gY = bh * 0.88;
    drawSpriteAt(target, 0, bw * 0.22, gY, fH, 'right', hAnim.pillarAlpha, '#34d399');
    drawSpriteAt(healer, hAnim.healerFrame, bw * 0.78, gY, fH, 'left', hAnim.healerAura, '#fef08a');

    // Rising Sacred Healing Light Pillar enveloping Ally!
    if (hAnim.pillarAlpha > 0.02) {
      bCtx.save();
      bCtx.globalCompositeOperation = 'lighter';
      bCtx.globalAlpha = hAnim.pillarAlpha * 0.78;
      const px = bw * 0.22, pw = bh * 0.34;
      const pg = bCtx.createLinearGradient(px, 0, px, bh * 0.88);
      pg.addColorStop(0, 'rgba(110, 231, 183, 0)');
      pg.addColorStop(0.4, 'rgba(52, 211, 153, 0.55)');
      pg.addColorStop(0.85, 'rgba(254, 240, 138, 0.85)');
      pg.addColorStop(1, 'rgba(255, 255, 255, 0.95)');
      bCtx.fillStyle = pg;
      bCtx.fillRect(px - pw / 2, 0, pw, bh * 0.88);
      bCtx.restore();
    }

    // Rising Golden/Emerald Healing Sparkles
    for (const pt of hAnim.particles) {
      bCtx.save();
      bCtx.globalCompositeOperation = 'lighter';
      bCtx.globalAlpha = clamp(pt.life, 0, 1);
      bCtx.fillStyle = pt.color;
      bCtx.beginPath();
      bCtx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      bCtx.fill();
      bCtx.restore();
    }

    // Starburst Flare
    if (hAnim.flareAlpha > 0.03) {
      const fx = bw * 0.22, fy = bh * 0.52, sz = bh * 0.3;
      bCtx.save();
      bCtx.globalCompositeOperation = 'lighter';
      bCtx.globalAlpha = hAnim.flareAlpha;
      const fl = bCtx.createRadialGradient(fx, fy, 2, fx, fy, sz);
      fl.addColorStop(0, '#ffffff');
      fl.addColorStop(0.35, '#34d399');
      fl.addColorStop(1, 'rgba(0,0,0,0)');
      bCtx.fillStyle = fl;
      bCtx.beginPath(); bCtx.arc(fx, fy, sz, 0, Math.PI * 2); bCtx.fill();
      bCtx.restore();
    }

    if (hAnim.popText) {
      bCtx.font = `900 ${Math.floor(bh * 0.16)}px "Noto Sans TC", sans-serif`;
      bCtx.textAlign = 'center';
      bCtx.strokeStyle = '#064e3b';
      bCtx.lineWidth = 7;
      bCtx.strokeText(hAnim.popText, bw * 0.22, bh * 0.36);
      bCtx.fillStyle = '#6ee7b7';
      bCtx.fillText(hAnim.popText, bw * 0.22, bh * 0.36);
    }
  }

  function healRaf(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    hAnim.t += dt;
    hAnim.circleRot += dt * 3.5;
    hAnim.particles.forEach((pt) => { pt.y += pt.vy; pt.x += pt.vx; pt.life -= 0.028; });
    hAnim.particles = hAnim.particles.filter((pt) => pt.life > 0);
    drawHealScene();
    requestAnimationFrame(healRaf);
  }
  requestAnimationFrame(healRaf);

  // 4-Frame Healing Sequence: f0 -> f1 (raise staff) -> f2 (cast emerald burst) -> f3 (serene blessing)
  await sleep(220);
  hAnim.healerFrame = 1;
  AudioFX.charge();
  for (let i = 1; i <= 8; i++) {
    hAnim.healerAura = i / 8;
    hAnim.circleScale = i / 8;
    await sleep(28);
  }

  hAnim.healerFrame = 2;
  AudioFX.heal();
  VoiceJP.play(healer, 'heal');
  hAnim.flareAlpha = 1.0;
  hAnim.popText = `+${afterHp - beforeHp} HP`;
  for (let i = 0; i < 26; i++) {
    hAnim.particles.push({
      x: battleCanvas.width * (0.16 + Math.random() * 0.2),
      y: battleCanvas.height * (0.55 + Math.random() * 0.32),
      vx: (Math.random() - 0.5) * 1.4,
      vy: -2.2 - Math.random() * 3.5,
      r: 2.5 + Math.random() * 4,
      color: i % 2 === 0 ? '#fef08a' : '#6ee7b7',
      life: 1
    });
  }

  for (let i = 1; i <= 14; i++) {
    const p = i / 14;
    hAnim.pillarAlpha = Math.sin(p * Math.PI);
    hAnim.flareAlpha = Math.max(0, 1 - p * 1.2);
    displayTargetHp = beforeHp + (afterHp - beforeHp) * p;
    syncHealBars();
    if (i === 9) hAnim.healerFrame = 3;
    await sleep(38);
  }

  displayTargetHp = afterHp;
  syncHealBars();
  await sleep(360);
  hAnim.healerFrame = 0;
  running = false;
  ui.battleSkillTag.classList.add('hidden');
  ui.battleOverlay.classList.add('hidden');
}

async function executeHeal(healer, target) {
  const prevPhase = state.phase;
  state.phase = 'busy';
  updateTopBar();
  ui.actionMenu.classList.add('hidden');
  const w = WEAPONS[healer.weaponKey];
  const amt = w.mt + healer.atk;
  const before = target.hp;
  target.hp = Math.min(target.maxHp, target.hp + amt);
  const healed = target.hp - before;

  if (state.showBattleAnim) {
    await runHealCutscene(healer, target, before, target.hp);
  } else {
    AudioFX.heal();
  }
  addMapEffect(target.x, target.y, 'heal');
  addFloatingText(target.x, target.y, `+${healed} HP`, '#34d399');
  addLog(`${healer.name} 施放「聖光治癒」，為 ${target.name} 回復 ${healed} 點 HP！`, 'good');
  state.mode = 'idle';
  state.phase = prevPhase;
  updateTopBar();
  await awardExp(healer, 28);
  finishUnitAction(healer);
}

async function awardExp(u, amount) {
  u.exp += amount;
  addFloatingText(u.x, u.y, `+${amount} EXP`, '#fbbf24');
  if (u.exp < 100) {
    updateUnitHUD(u);
    return;
  }
  u.exp -= 100;
  const prevLv = u.lv;
  u.lv += 1;
  const gains = {};
  const statMeta = [
    ['maxHp', '最大 HP'],
    ['atk', '力量/魔力'],
    ['skl', '技巧'],
    ['spd', '速度'],
    ['def', '防禦'],
    ['res', '魔防']
  ];
  let totalGain = 0;
  statMeta.forEach(([k]) => {
    const rate = (u.growths && u.growths[k]) || 50;
    if (Math.random() * 100 < rate) {
      u[k] += 1;
      if (k === 'maxHp') u.hp += 1;
      gains[k] = 1;
      totalGain++;
    } else {
      gains[k] = 0;
    }
  });
  if (totalGain < 2) {
    u.maxHp += 1; u.hp += 1; gains.maxHp += 1;
    u.atk += 1; gains.atk += 1;
  }

  AudioFX.levelUp();
  VoiceJP.play(u, 'levelup');
  addLog(`✨ ${u.name} 升級至 Lv.${u.lv}！`, 'gold');

  ui.luImg.src = getUnitArtSrc(u);
  ui.luTitle.innerHTML = `<div class="text-base text-white">${u.name} <span class="text-sm text-slate-300">(${u.cls})</span></div><div class="text-amber-300 mt-0.5">Lv.${prevLv} → Lv.${u.lv}</div>`;
  ui.luGrid.innerHTML = statMeta.map(([k, label]) => `
    <div class="bg-slate-900/90 border ${gains[k] ? 'border-amber-400/80' : 'border-slate-800'} rounded-lg px-2.5 py-1.5 flex items-center justify-between">
      <span class="text-slate-300">${label}</span>
      <span class="font-mono font-bold ${gains[k] ? 'text-amber-300' : 'text-slate-400'}">
        ${u[k]} ${gains[k] ? `<span class="text-emerald-400">+${gains[k]}</span>` : ''}
      </span>
    </div>
  `).join('');

  ui.levelupModal.classList.remove('hidden');
  await new Promise((resolve) => {
    const handler = () => {
      ui.luClose.removeEventListener('click', handler);
      ui.levelupModal.classList.add('hidden');
      resolve();
    };
    ui.luClose.addEventListener('click', handler);
  });
  updateUnitHUD(u);
}

// ============================================================
// 12. ENEMY PHASE AI & TURN CYCLE
// ============================================================
async function startEnemyPhase() {
  if (state.phase === 'gameover') return;
  cancelSelection(false);
  state.phase = 'enemy';
  updateTopBar();
  showPhaseBanner(false);

  for (const u of state.units) {
    if (u.alive && u.team === 'enemy') {
      u.acted = false;
      const ter = TERRAIN[state.map[u.y][u.x]];
      if (ter.heal > 0 && u.hp < u.maxHp) {
        const rec = Math.max(2, Math.round(u.maxHp * ter.heal));
        u.hp = Math.min(u.maxHp, u.hp + rec);
        addFloatingText(u.x, u.y, `+${rec}`, '#34d399');
      }
    }
  }

  await sleep(1100);

  const enemies = state.units.filter((u) => u.alive && u.team === 'enemy');
  for (const enemy of enemies) {
    if (!enemy.alive || state.phase === 'gameover') continue;
    const players = state.units.filter((u) => u.alive && u.team === 'player');
    if (players.length === 0) break;

    state.cursor = { x: enemy.x, y: enemy.y };
    updateUnitHUD(enemy);
    updateTerrainHUD(enemy.x, enemy.y);

    const moveMap = enemy.ai === 'guard'
      ? new Map([[keyOf(enemy.x, enemy.y), { x: enemy.x, y: enemy.y, cost: 0, parent: null }]])
      : computeMovementRange(enemy);

    const w = WEAPONS[enemy.weaponKey];
    let bestAttack = null;

    for (const node of moveMap.values()) {
      for (const p of players) {
        const d = manhattan(node.x, node.y, p.x, p.y);
        if (d < w.minR || d > w.maxR) continue;
        const ox = enemy.x, oy = enemy.y;
        enemy.x = node.x; enemy.y = node.y;
        const fc = calcCombatForecast(enemy, p);
        enemy.x = ox; enemy.y = oy;

        const expectedDmg = fc.atkDmg * (fc.atkDouble ? 2 : 1) * (fc.atkHit / 100);
        const killBonus = fc.simDefHp <= 0 ? 50 : 0;
        const counterPenalty = fc.canCounter ? fc.defDmg * 0.35 : 0;
        const score = expectedDmg + killBonus - counterPenalty;

        if (!bestAttack || score > bestAttack.score) {
          bestAttack = { x: node.x, y: node.y, target: p, score };
        }
      }
    }

    if (bestAttack) {
      if (bestAttack.x !== enemy.x || bestAttack.y !== enemy.y) {
        const path = extractPath(moveMap, bestAttack.x, bestAttack.y);
        await walkUnitAlongPath(enemy, path);
        state.cursor = { x: enemy.x, y: enemy.y };
        await sleep(160);
      }
      await executeCombat(enemy, bestAttack.target);
      if (checkVictoryOrDefeat()) return;
      await sleep(220);
    } else if (enemy.ai !== 'guard') {
      let bestTile = { x: enemy.x, y: enemy.y, dist: Infinity };
      for (const node of moveMap.values()) {
        let minD = Infinity;
        for (const p of players) {
          const d = manhattan(node.x, node.y, p.x, p.y);
          if (d < minD) minD = d;
        }
        if (minD < bestTile.dist) bestTile = { x: node.x, y: node.y, dist: minD };
      }
      if (bestTile.x !== enemy.x || bestTile.y !== enemy.y) {
        const path = extractPath(moveMap, bestTile.x, bestTile.y);
        await walkUnitAlongPath(enemy, path);
        state.cursor = { x: enemy.x, y: enemy.y };
        await sleep(140);
      }
    }
    enemy.acted = true;
  }

  if (checkVictoryOrDefeat()) return;

  state.turn += 1;
  state.phase = 'player';
  for (const u of state.units) {
    if (u.alive && u.team === 'player') {
      u.acted = false;
      const ter = TERRAIN[state.map[u.y][u.x]];
      if (ter.heal > 0 && u.hp < u.maxHp) {
        const rec = Math.max(2, Math.round(u.maxHp * ter.heal));
        u.hp = Math.min(u.maxHp, u.hp + rec);
        addMapEffect(u.x, u.y, 'heal');
        addFloatingText(u.x, u.y, `+${rec} HP`, '#34d399');
        addLog(`${u.name} 在${ter.name}回復了 ${rec} 點 HP`, 'good');
      }
    }
  }
  recomputeDangerZone();
  updateTopBar();
  renderRosterList();
  showPhaseBanner(true);
  ui.statusHint.textContent = '我方回合開始！點擊藍色 Q版單位進行作戰';
}

function checkVictoryOrDefeat() {
  const ch = CHAPTERS[state.chapterIdx];
  const lord = state.units.find((u) => u.isLord);
  const alivePlayers = state.units.filter((u) => u.team === 'player' && u.alive);
  const aliveEnemies = state.units.filter((u) => u.team === 'enemy' && u.alive);
  const boss = state.units.find((u) => u.isBoss);

  if (!lord || !lord.alive || alivePlayers.length === 0) {
    state.phase = 'gameover';
    updateTopBar();
    AudioFX.defeat();
    showResultModal(false);
    return true;
  }

  const won = ch.objectiveType === 'boss' ? (!boss || !boss.alive) : (aliveEnemies.length === 0);
  if (won) {
    state.phase = 'gameover';
    syncRosterFromChapter();
    updateTopBar();
    AudioFX.victory();
    showResultModal(true);
    return true;
  }
  return false;
}

function showResultModal(isVictory) {
  const ch = CHAPTERS[state.chapterIdx];
  const hasNext = state.chapterIdx < CHAPTERS.length - 1;
  const alivePlayers = state.units.filter((u) => u.team === 'player' && u.alive).length;

  ui.resBadge.textContent = isVictory ? 'VICTORY' : 'DEFEAT';
  ui.resBadge.className = isVictory
    ? 'inline-block px-3 py-1 rounded-full text-sm font-extrabold tracking-widest bg-amber-500/20 text-amber-300 border border-amber-400/50 mb-2'
    : 'inline-block px-3 py-1 rounded-full text-sm font-extrabold tracking-widest bg-rose-500/20 text-rose-300 border border-rose-400/50 mb-2';

  if (isVictory) {
    ui.resTitle.textContent = hasNext ? `${ch.title} 過關！` : '👑 蒼穹之誓：全章節通關！';
    ui.resDesc.textContent = hasNext
      ? '幹得好！你的部隊已保留所有升級與經驗值，準備好迎接下一場戰役了嗎？'
      : '暗黑領主莫德雷德已被擊敗，王國重迎曙光！感謝遊玩《火焰之紋章：蒼穹之誓》。';
    ui.resPrimary.textContent = hasNext ? '進入下一章 →' : '從序章重新挑戰';
    ui.resSecondary.textContent = '重玩本章';
  } else {
    ui.resTitle.textContent = '戰線崩潰...';
    ui.resDesc.textContent = '主將艾爾文倒下了！試試善用森林的 +20% 迴避、武器相剋優勢，以及巴爾德的聖光治療支援！';
    ui.resPrimary.textContent = '重新挑戰本章';
    ui.resSecondary.textContent = '選擇關卡';
  }

  ui.resStats.innerHTML = `
    <div><div class="text-slate-400">通關回合</div><div class="font-extrabold text-amber-300 text-sm">${state.turn}</div></div>
    <div><div class="text-slate-400">存活隊員</div><div class="font-extrabold text-sky-300 text-sm">${alivePlayers} / ${state.roster.length}</div></div>
    <div><div class="text-slate-400">主將等級</div><div class="font-extrabold text-emerald-300 text-sm">Lv.${state.roster[0].lv}</div></div>
  `;

  ui.resPrimary.onclick = () => {
    if (isVictory) {
      if (hasNext) loadChapter(state.chapterIdx + 1);
      else { state.roster = createInitialRoster(); loadChapter(0); }
    } else {
      loadChapter(state.chapterIdx);
    }
  };
  ui.resSecondary.onclick = () => {
    if (isVictory) loadChapter(state.chapterIdx);
    else openChapterModal();
  };
  ui.resultModal.classList.remove('hidden');
}

function openChapterModal() {
  ui.chList.innerHTML = CHAPTERS.map((ch, idx) => `
    <button type="button" data-ch="${idx}" class="ch-pick w-full text-left p-3 rounded-xl border ${idx === state.chapterIdx ? 'border-amber-400 bg-blue-950/60' : 'border-slate-700 bg-slate-900/80 hover:border-sky-400'} transition">
      <div class="flex items-center justify-between">
        <span class="font-extrabold text-sm text-white">${ch.title}</span>
        <span class="text-sm px-2 py-0.5 rounded bg-slate-800 text-amber-300">${idx === state.chapterIdx ? '目前章節' : '開始'}</span>
      </div>
      <div class="text-sm text-slate-400 mt-1">${ch.objectiveText}</div>
    </button>
  `).join('');

  ui.chList.querySelectorAll('.ch-pick').forEach((btn) => {
    btn.addEventListener('click', () => loadChapter(Number(btn.dataset.ch)));
  });
  ui.chapterModal.classList.remove('hidden');
}

// ============================================================
// 13. EVENT LISTENERS & CANVAS SIZING
// ============================================================
const MAP_ZOOM = 1.0;

function centerMapOnTile(tx, ty, smooth = true) {
  const scroller = document.getElementById('map-scroll');
  const wrap = document.getElementById('map-wrapper');
  if (!scroller || !wrap) return;
  const w = wrap.offsetWidth || 1;
  const h = wrap.offsetHeight || 1;
  const targetX = ((tx + 0.5) / COLS) * w - scroller.clientWidth / 2;
  const targetY = ((ty + 0.5) / ROWS) * h - scroller.clientHeight / 2;
  scroller.scrollTo({
    left: Math.max(0, targetX),
    top: Math.max(0, targetY),
    behavior: smooth ? 'smooth' : 'auto',
  });
}

function resizeCanvas() {
  const stage = document.getElementById('map-stage');
  const wrap = document.getElementById('map-wrapper');
  if (stage) {
    const sr = stage.getBoundingClientRect();
    const availW = Math.max(320, sr.width);
    const availH = Math.max(240, sr.height);
    const targetRatio = COLS / ROWS;
    let fitW = availW;
    let fitH = fitW / targetRatio;
    if (fitH > availH) {
      fitH = availH;
      fitW = fitH * targetRatio;
    }
    const w = Math.floor(fitW * MAP_ZOOM);
    const h = Math.floor(fitH * MAP_ZOOM);
    wrap.style.width = `${w}px`;
    wrap.style.height = `${h}px`;
  }
  const rect = wrap.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
  canvas.width = Math.min(2600, Math.max(720, Math.floor(rect.width * dpr)));
  canvas.height = Math.min(1950, Math.max(540, Math.floor(rect.height * dpr)));
  terrainCacheDirty = true;
  renderMap();
}

function getTileFromPointer(evt) {
  const rect = canvas.getBoundingClientRect();
  const clientX = evt.touches ? evt.touches[0].clientX : evt.clientX;
  const clientY = evt.touches ? evt.touches[0].clientY : evt.clientY;
  const x = Math.floor(((clientX - rect.left) / rect.width) * COLS);
  const y = Math.floor(((clientY - rect.top) / rect.height) * ROWS);
  return { x: clamp(x, 0, COLS - 1), y: clamp(y, 0, ROWS - 1) };
}

// Smooth drag-to-pan on the 1.5x scrollable map
let mapDragging = false;
let mapDragged = false;
let dragStartX = 0, dragStartY = 0, dragScrollL = 0, dragScrollT = 0;
const mapScrollEl = document.getElementById('map-scroll');
if (mapScrollEl) {
  mapScrollEl.addEventListener('mousedown', (e) => {
    if (e.button !== 0 || e.target !== canvas) return;
    mapDragging = true;
    mapDragged = false;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    dragScrollL = mapScrollEl.scrollLeft;
    dragScrollT = mapScrollEl.scrollTop;
    mapScrollEl.classList.add('is-dragging');
  });
  window.addEventListener('mousemove', (e) => {
    if (!mapDragging) return;
    const dx = e.clientX - dragStartX;
    const dy = e.clientY - dragStartY;
    if (Math.abs(dx) > 6 || Math.abs(dy) > 6) mapDragged = true;
    if (mapDragged) {
      mapScrollEl.scrollLeft = dragScrollL - dx;
      mapScrollEl.scrollTop = dragScrollT - dy;
    }
  });
  window.addEventListener('mouseup', () => {
    if (!mapDragging) return;
    mapDragging = false;
    mapScrollEl.classList.remove('is-dragging');
    if (mapDragged) setTimeout(() => { mapDragged = false; }, 40);
  });
}

canvas.addEventListener('mousemove', (e) => {
  if (state.phase !== 'player' || mapDragged) return;
  const { x, y } = getTileFromPointer(e);
  if (x !== state.cursor.x || y !== state.cursor.y) {
    state.cursor = { x, y };
    updateTerrainHUD(x, y);
    const u = unitAt(x, y);
    if (u) updateUnitHUD(u);
    else if (state.selectedUnit) updateUnitHUD(state.selectedUnit);
    buildHoverPath(x, y);
  }
});

canvas.addEventListener('click', (e) => {
  if (mapDragged) return;
  const { x, y } = getTileFromPointer(e);
  handleTileClick(x, y);
});

ui.actAttack.addEventListener('click', () => {
  const u = state.selectedUnit;
  if (!u) return;
  AudioFX.select();
  ui.actionMenu.classList.add('hidden');
  const targets = computeSinglePosAttackTargets(u);
  state.attackTiles = new Set(targets.map((t) => keyOf(t.x, t.y)));
  state.mode = 'target_attack';
  ui.statusHint.textContent = '請點擊紅色範圍內的敵軍目標';
});

ui.actHeal.addEventListener('click', () => {
  const u = state.selectedUnit;
  if (!u) return;
  AudioFX.select();
  ui.actionMenu.classList.add('hidden');
  const targets = computeHealTargets(u);
  state.healTiles = new Set(targets.map((t) => keyOf(t.x, t.y)));
  state.mode = 'target_heal';
  ui.statusHint.textContent = '請點擊綠色範圍內受傷的隊友進行治療';
});

ui.actItem.addEventListener('click', () => {
  const u = state.selectedUnit;
  if (!u || u.potions <= 0 || u.hp >= u.maxHp) return;
  u.potions -= 1;
  const before = u.hp;
  u.hp = Math.min(u.maxHp, u.hp + 10);
  const rec = u.hp - before;
  AudioFX.heal();
  addMapEffect(u.x, u.y, 'heal');
  addFloatingText(u.x, u.y, `+${rec} HP`, '#34d399');
  addLog(`${u.name} 使用了傷藥，回復 ${rec} 點 HP！`, 'good');
  finishUnitAction(u);
});

ui.actWait.addEventListener('click', () => {
  if (!state.selectedUnit) return;
  AudioFX.cursor();
  finishUnitAction(state.selectedUnit);
});

ui.actCancel.addEventListener('click', () => cancelSelection(true));

ui.fcConfirm.addEventListener('click', async () => {
  if (!state.pendingCombat) return;
  const { attacker, defender } = state.pendingCombat;
  state.pendingCombat = null;
  await executeCombat(attacker, defender);
  if (state.phase !== 'gameover') finishUnitAction(attacker);
});

ui.fcCancel.addEventListener('click', () => {
  AudioFX.cancel();
  state.pendingCombat = null;
  ui.forecastModal.classList.add('hidden');
  if (state.selectedUnit) openActionMenu(state.selectedUnit);
});

ui.btnDanger.addEventListener('click', () => {
  AudioFX.cursor();
  state.showDanger = !state.showDanger;
  ui.btnDanger.classList.toggle('fe-btn-active', state.showDanger);
  recomputeDangerZone();
});

ui.btnAnim.addEventListener('click', () => {
  AudioFX.cursor();
  state.showBattleAnim = !state.showBattleAnim;
  ui.btnAnim.textContent = state.showBattleAnim ? '🎬' : '⚡';
  ui.btnAnim.title = `戰鬥演出動畫：${state.showBattleAnim ? '開' : '關（快速模式）'}`;
  ui.btnAnim.classList.toggle('fe-icon-btn-off', !state.showBattleAnim);
});

ui.btnSound.addEventListener('click', () => {
  const on = AudioFX.toggle();
  ui.btnSound.textContent = on ? '🔊' : '🔇';
  ui.btnSound.title = `遊戲音效：${on ? '開' : '關'}`;
  ui.btnSound.classList.toggle('fe-icon-btn-off', !on);
  if (on) AudioFX.select();
});

function renderVoiceModal() {
  ui.vmLoadedBadge.textContent = `已載入 ${VoiceJP.localCount} 個本機語音`;
  ui.vmToggle.textContent = `語音：${VoiceJP.enabled ? '開' : '關'}`;
  ui.vmScriptList.innerHTML = VoiceJP.MANIFEST.map((m) => {
    const loaded = VoiceJP.hasLocal(m.stem);
    return `
      <div class="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-slate-900/80 border ${loaded ? 'border-emerald-500/60' : 'border-slate-800'}">
        <div class="min-w-0">
          <div class="flex items-center gap-1.5 flex-wrap">
            <code class="text-amber-300 font-bold">${m.stem}.wav</code>
            <span class="text-slate-400">(${m.char} · ${m.speaker})</span>
            ${loaded ? '<span class="text-sm px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 font-bold">已載入</span>' : ''}
          </div>
          <div class="text-slate-200 mt-0.5 truncate">${m.jp}</div>
        </div>
        <button type="button" data-stem="${m.stem}" class="vm-test-btn fe-btn px-2.5 py-1 rounded text-sm shrink-0">▶ 試播</button>
      </div>
    `;
  }).join('');
  ui.vmScriptList.querySelectorAll('.vm-test-btn').forEach((b) => {
    b.addEventListener('click', () => VoiceJP.playStem(b.dataset.stem));
  });
}

ui.btnVoice.addEventListener('click', () => {
  AudioFX.cursor();
  renderVoiceModal();
  ui.voiceModal.classList.remove('hidden');
});
ui.vmClose.addEventListener('click', () => ui.voiceModal.classList.add('hidden'));
ui.vmCloseX.addEventListener('click', () => ui.voiceModal.classList.add('hidden'));
ui.vmToggle.addEventListener('click', () => {
  VoiceJP.toggle();
  renderVoiceModal();
});
ui.vmFileInput.addEventListener('change', (e) => {
  if (e.target.files && e.target.files.length > 0) {
    VoiceJP.loadLocalFiles(e.target.files);
    renderVoiceModal();
    AudioFX.select();
  }
});

ui.btnLog.addEventListener('click', () => {
  AudioFX.cursor();
  ui.fieldMenu.classList.add('hidden');
  ui.logModal.classList.remove('hidden');
});
ui.fmRoster.addEventListener('click', () => {
  AudioFX.select();
  ui.fieldMenu.classList.add('hidden');
  renderRosterList();
  ui.rosterModal.classList.remove('hidden');
});
ui.fmLog.addEventListener('click', () => {
  AudioFX.select();
  ui.fieldMenu.classList.add('hidden');
  ui.logModal.classList.remove('hidden');
});
ui.fmEndTurn.addEventListener('click', () => {
  if (state.phase !== 'player') return;
  ui.fieldMenu.classList.add('hidden');
  startEnemyPhase();
});
ui.fmCancel.addEventListener('click', () => {
  AudioFX.cancel();
  ui.fieldMenu.classList.add('hidden');
});
ui.rmClose.addEventListener('click', () => ui.rosterModal.classList.add('hidden'));
ui.rmCloseX.addEventListener('click', () => ui.rosterModal.classList.add('hidden'));
ui.lmClose.addEventListener('click', () => ui.logModal.classList.add('hidden'));
ui.lmCloseX.addEventListener('click', () => ui.logModal.classList.add('hidden'));

ui.btnChapters.addEventListener('click', () => {
  AudioFX.cursor();
  openChapterModal();
});

ui.chClose.addEventListener('click', () => ui.chapterModal.classList.add('hidden'));
ui.smClose.addEventListener('click', () => { AudioFX.cancel(); ui.statusModal.classList.add('hidden'); });
ui.smCloseX.addEventListener('click', () => { AudioFX.cancel(); ui.statusModal.classList.add('hidden'); });
ui.smToggleArt.addEventListener('click', () => {
  AudioFX.cursor();
  state.statusArtMode = state.statusArtMode === 'card' ? 'dmg' : state.statusArtMode === 'dmg' ? 'sprite' : 'card';
  renderStatusModalArt();
});
ui.smArtStage.addEventListener('click', () => {
  AudioFX.select();
  state.statusQuoteIdx += 1;
  renderStatusModalArt();
  if (state.statusModalUnit) {
    const k = getUnitArtKey(state.statusModalUnit);
    const scItem = VoiceJP.getShowcase(k, state.statusQuoteIdx);
    VoiceJP.playStem(scItem.stem);
  }
});
ui.smActHere.addEventListener('click', () => {
  ui.statusModal.classList.add('hidden');
  if (state.selectedUnit) openActionMenu(state.selectedUnit);
});
ui.hudPortraitBtn.addEventListener('click', () => {
  if (state.hudUnit) openStatusModal(state.hudUnit, state.mode === 'move' && state.selectedUnit && state.selectedUnit.id === state.hudUnit.id);
});
ui.chResetRoster.addEventListener('click', () => {
  state.roster = createInitialRoster();
  loadChapter(0);
});

window.addEventListener('keydown', (e) => {
  if (!ui.voiceModal.classList.contains('hidden')) {
    if (e.key === 'Escape') ui.voiceModal.classList.add('hidden');
    return;
  }
  if (!ui.statusModal.classList.contains('hidden')) {
    if (e.key === 'Escape') ui.statusModal.classList.add('hidden');
    return;
  }
  if (!ui.chapterModal.classList.contains('hidden')) {
    if (e.key === 'Escape') ui.chapterModal.classList.add('hidden');
    return;
  }
  if (state.phase !== 'player') return;
  if (!ui.forecastModal.classList.contains('hidden')) {
    if (e.key === 'Escape') ui.fcCancel.click();
    if (e.key === 'Enter' || e.key === ' ') ui.fcConfirm.click();
    return;
  }

  if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
    e.preventDefault();
    state.cursor.y = clamp(state.cursor.y - 1, 0, ROWS - 1);
    AudioFX.cursor();
  } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
    e.preventDefault();
    state.cursor.y = clamp(state.cursor.y + 1, 0, ROWS - 1);
    AudioFX.cursor();
  } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
    e.preventDefault();
    state.cursor.x = clamp(state.cursor.x - 1, 0, COLS - 1);
    AudioFX.cursor();
  } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
    if ((e.key === 'd' || e.key === 'D') && e.shiftKey) { ui.btnDanger.click(); return; }
    e.preventDefault();
    state.cursor.x = clamp(state.cursor.x + 1, 0, COLS - 1);
    AudioFX.cursor();
  } else if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    handleTileClick(state.cursor.x, state.cursor.y);
    return;
  } else if (e.key === 'Escape') {
    cancelSelection(true);
    return;
  } else if (e.key === 'e' || e.key === 'E') {
    startEnemyPhase();
    return;
  } else {
    return;
  }

  updateTerrainHUD(state.cursor.x, state.cursor.y);
  const u = unitAt(state.cursor.x, state.cursor.y);
  if (u) updateUnitHUD(u);
  buildHoverPath(state.cursor.x, state.cursor.y);
});

let rafId = null;
let lastTs = 0;
function loop(ts) {
  const dt = Math.min(0.05, (ts - lastTs) / 1000 || 0.016);
  lastTs = ts;
  state.animTime += dt;
  renderMap();
  rafId = requestAnimationFrame(loop);
}

window.addEventListener('resize', resizeCanvas);
window.onload = () => {
  if (rafId) cancelAnimationFrame(rafId);
  loadChapter(0);
  resizeCanvas();
  const lead = state.units.find((u) => u.team === 'player');
  if (lead) centerMapOnTile(lead.x, lead.y, false);
  rafId = requestAnimationFrame(loop);
};
})();
