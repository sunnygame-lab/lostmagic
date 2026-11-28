// ============================================================
// 遊戲基礎設定：圖檔路徑、角色比例、地形、武器與技能
// 如要新增角色圖片，請將圖片放入 assets/ 並在下方 ART_PATHS 補上路徑
// ============================================================

// ============================================================
// 0. ART ASSETS (Bust Portraits + Full-Body Transparent Battle Sprites + Backdrop)
// ============================================================
const ART_PATHS = {
  // Bust portraits (HUD, Forecast, Level Up, Cut-in, Roster)
  alwin: "assets/portraits/alwin.jpg",
  marcus: "assets/portraits/marcus.jpg",
  lyra: "assets/portraits/lyra.jpg",
  sora: "assets/portraits/sora.jpg",
  claire: "assets/portraits/claire.jpg",
  boss: "assets/portraits/boss.jpg",
  enemy: "assets/portraits/enemy.jpg",
  // 4-frame Cartoon-Bara Hero Keyframes (f0: idle, f1: wind-up, f2: strike, f3: follow-through)
  alwin_f0: "assets/sprites/alwin_f0.png",
  alwin_f1: "assets/sprites/alwin_f1.png",
  alwin_f2: "assets/sprites/alwin_f2.png",
  alwin_f3: "assets/sprites/alwin_f3.png",
  marcus_f0: "assets/sprites/marcus_f0.png",
  marcus_f1: "assets/sprites/marcus_f1.png",
  marcus_f2: "assets/sprites/marcus_f2.png",
  marcus_f3: "assets/sprites/marcus_f3.png",
  lyra_f0: "assets/sprites/lyra_f0.png",
  lyra_f1: "assets/sprites/lyra_f1.png",
  lyra_f2: "assets/sprites/lyra_f2.png",
  lyra_f3: "assets/sprites/lyra_f3.png",
  sora_f0: "assets/sprites/sora_f0.png",
  sora_f1: "assets/sprites/sora_f1.png",
  sora_f2: "assets/sprites/sora_f2.png",
  sora_f3: "assets/sprites/sora_f3.png",
  claire_f0: "assets/sprites/claire_f0.png",
  claire_f1: "assets/sprites/claire_f1.png",
  claire_f2: "assets/sprites/claire_f2.png",
  claire_f3: "assets/sprites/claire_f3.png",
  // 4-frame Heavily Battle-Damaged Combat Sprites (auto-triggered when HP < 50% in Battle & Heal Cutscenes!)
  alwin_dmg_f0: "assets/sprites/alwin_dmg_f0.png",
  alwin_dmg_f1: "assets/sprites/alwin_dmg_f1.png",
  alwin_dmg_f2: "assets/sprites/alwin_dmg_f2.png",
  alwin_dmg_f3: "assets/sprites/alwin_dmg_f3.png",
  marcus_dmg_f0: "assets/sprites/marcus_dmg_f0.png",
  marcus_dmg_f1: "assets/sprites/marcus_dmg_f1.png",
  marcus_dmg_f2: "assets/sprites/marcus_dmg_f2.png",
  marcus_dmg_f3: "assets/sprites/marcus_dmg_f3.png",
  lyra_dmg_f0: "assets/sprites/lyra_dmg_f0.png",
  lyra_dmg_f1: "assets/sprites/lyra_dmg_f1.png",
  lyra_dmg_f2: "assets/sprites/lyra_dmg_f2.png",
  lyra_dmg_f3: "assets/sprites/lyra_dmg_f3.png",
  sora_dmg_f0: "assets/sprites/sora_dmg_f0.png",
  sora_dmg_f1: "assets/sprites/sora_dmg_f1.png",
  sora_dmg_f2: "assets/sprites/sora_dmg_f2.png",
  sora_dmg_f3: "assets/sprites/sora_dmg_f3.png",
  claire_dmg_f0: "assets/sprites/claire_dmg_f0.png",
  claire_dmg_f1: "assets/sprites/claire_dmg_f1.png",
  claire_dmg_f2: "assets/sprites/claire_dmg_f2.png",
  claire_dmg_f3: "assets/sprites/claire_dmg_f3.png",
  // 4-frame Cartoon-Bara Boss & Enemy Keyframes
  boss_f0: "assets/sprites/boss_f0.png",
  boss_f1: "assets/sprites/boss_f1.png",
  boss_f2: "assets/sprites/boss_f2.png",
  boss_f3: "assets/sprites/boss_f3.png",
  enemy_f0: "assets/sprites/enemy_f0.png",
  enemy_f1: "assets/sprites/enemy_f1.png",
  enemy_f2: "assets/sprites/enemy_f2.png",
  enemy_f3: "assets/sprites/enemy_f3.png",
  // Dedicated SSR Standing Illustrations (Normal + HP < 50% Battle-Damaged!)
  alwin_card: "assets/cards/alwin_card.jpg",
  marcus_card: "assets/cards/marcus_card.jpg",
  lyra_card: "assets/cards/lyra_card.jpg",
  sora_card: "assets/cards/sora_card.jpg",
  claire_card: "assets/cards/claire_card.jpg",
  alwin_dmg: "assets/cards/alwin_dmg.jpg",
  marcus_dmg: "assets/cards/marcus_dmg.jpg",
  lyra_dmg: "assets/cards/lyra_dmg.jpg",
  sora_dmg: "assets/cards/sora_dmg.jpg",
  claire_dmg: "assets/cards/claire_dmg.jpg",
  alwin_dmg_icon: "assets/portraits/alwin_dmg_icon.jpg",
  marcus_dmg_icon: "assets/portraits/marcus_dmg_icon.jpg",
  lyra_dmg_icon: "assets/portraits/lyra_dmg_icon.jpg",
  sora_dmg_icon: "assets/portraits/sora_dmg_icon.jpg",
  claire_dmg_icon: "assets/portraits/claire_dmg_icon.jpg",
  // Battle arena backdrop
  battle_bg: "assets/bg/battle_bg.jpg"
};

// Natural facing direction of all 4-frame sprite sheets ('right' -> flipped when player stands on right)
const SHEET_FACING = {
  alwin: 'right',
  marcus: 'right',
  lyra: 'right',
  sora: 'right',
  claire: 'right',
  boss: 'right',
  enemy: 'right'
};
// Compensate for tall vertical weapons (lances/staves/halberds) so every fighter's body is equally massive!
const BODY_SCALE = {
  alwin: 1.116,
  marcus: 1.348,
  lyra: 1.073,
  sora: 0.932,
  claire: 1.025,
  boss: 1.154,
  enemy: 1.094
};

const IMG = {};
for (const [k, src] of Object.entries(ART_PATHS)) {
  const im = new Image();
  im.src = src;
  IMG[k] = im;
}

function getUnitArtKey(u) {
  if (u.team === 'player') return u.id;
  return u.isBoss ? 'boss' : 'enemy';
}

function isDamaged(u) {
  return Boolean(u && u.team === 'player' && u.hp > 0 && (u.hp / u.maxHp) < 0.5);
}

function getUnitArtSrc(u) {
  const k = getUnitArtKey(u);
  if (isDamaged(u) && ART_PATHS[`${k}_dmg_icon`]) return ART_PATHS[`${k}_dmg_icon`];
  return ART_PATHS[k] || ART_PATHS.enemy;
}

function getUnitFrameImg(u, frameIdx = 0) {
  const k = getUnitArtKey(u);
  if (isDamaged(u)) {
    if (IMG[`${k}_dmg_f${frameIdx}`]) return IMG[`${k}_dmg_f${frameIdx}`];
    if (IMG[`${k}_dmg_f0`]) return IMG[`${k}_dmg_f0`];
  }
  if (IMG[`${k}_f${frameIdx}`]) return IMG[`${k}_f${frameIdx}`];
  if (frameIdx > 0 && IMG[`${k}_f2`]) return IMG[`${k}_f2`];
  return IMG[`${k}_f0`] || IMG.enemy_f0;
}


// ============================================================
// 2. GAME DATA: TERRAIN, WEAPONS, CLASSES, CHAPTERS
// ============================================================
const COLS = 16;
const ROWS = 11;

const TERRAIN = {
  0: { id: 0, name: '平地', icon: '🌿', def: 0, avo: 0, cost: 1, passable: true, heal: 0, note: '標準通行地形' },
  1: { id: 1, name: '森林', icon: '🌲', def: 1, avo: 20, cost: 2, passable: true, heal: 0, note: '防禦+1、迴避+20% (移動耗2)' },
  2: { id: 2, name: '要塞', icon: '🏰', def: 2, avo: 20, cost: 1, passable: true, heal: 0.2, note: '防禦+2、迴避+20%、回合回血' },
  3: { id: 3, name: '高山', icon: '⛰️', def: 0, avo: 0, cost: 99, passable: false, heal: 0, note: '險峻山脈，無法通行' },
  4: { id: 4, name: '河流', icon: '🌊', def: 0, avo: 0, cost: 99, passable: false, heal: 0, note: '深水區域，無法通行' },
  5: { id: 5, name: '木橋', icon: '🌉', def: 0, avo: 0, cost: 1, passable: true, heal: 0, note: '橫跨河流的戰略要道' },
  6: { id: 6, name: '石牆', icon: '🧱', def: 0, avo: 0, cost: 99, passable: false, heal: 0, note: '城塞牆壁，阻擋通行' },
  7: { id: 7, name: '王座', icon: '👑', def: 3, avo: 25, cost: 1, passable: true, heal: 0.25, note: '防禦+3、迴避+25%、大幅回血' }
};

const WEAPONS = {
  rapier:     { name: '蒼穹細劍', skill: '蒼穹連斬', type: 'sword', mt: 7, hit: 95, crit: 12, minR: 1, maxR: 1, isMagic: false, icon: '🗡️', badgeBg: '#ef4444' },
  ironSword:  { name: '鐵劍',     skill: '疾風劍擊', type: 'sword', mt: 5, hit: 90, crit: 5,  minR: 1, maxR: 1, isMagic: false, icon: '🗡️', badgeBg: '#ef4444' },
  steelSword: { name: '鋼劍',     skill: '烈風斬',   type: 'sword', mt: 8, hit: 82, crit: 5,  minR: 1, maxR: 1, isMagic: false, icon: '🗡️', badgeBg: '#ef4444' },
  ironLance:  { name: '鐵槍',     skill: '銀槍貫穿', type: 'lance', mt: 7, hit: 82, crit: 5,  minR: 1, maxR: 1, isMagic: false, icon: '🔱', badgeBg: '#3b82f6' },
  steelLance: { name: '鋼槍',     skill: '破甲突刺', type: 'lance', mt: 10, hit: 76, crit: 5, minR: 1, maxR: 1, isMagic: false, icon: '🔱', badgeBg: '#3b82f6' },
  silverLance:{ name: '銀槍',     skill: '蒼雷貫刺', type: 'lance', mt: 12, hit: 84, crit: 8, minR: 1, maxR: 1, isMagic: false, icon: '🔱', badgeBg: '#3b82f6' },
  ironAxe:    { name: '鐵斧',     skill: '裂地重劈', type: 'axe',   mt: 8, hit: 75, crit: 4,  minR: 1, maxR: 1, isMagic: false, icon: '🪓', badgeBg: '#22c55e' },
  steelAxe:   { name: '鋼斧',     skill: '霸王碎岩斬', type: 'axe', mt: 11, hit: 68, crit: 6, minR: 1, maxR: 1, isMagic: false, icon: '🪓', badgeBg: '#22c55e' },
  ironBow:    { name: '鐵弓',     skill: '疾風貫箭', type: 'bow',   mt: 7, hit: 88, crit: 10, minR: 2, maxR: 2, isMagic: false, icon: '🏹', badgeBg: '#eab308' },
  longBow:    { name: '鋼弓',     skill: '流星狙擊', type: 'bow',   mt: 9, hit: 82, crit: 10, minR: 2, maxR: 2, isMagic: false, icon: '🏹', badgeBg: '#eab308' },
  fireTome:   { name: '烈焰魔法書', skill: '業火隕星', type: 'magic', mt: 6, hit: 90, crit: 8, minR: 1, maxR: 2, isMagic: true, icon: '🔥', badgeBg: '#f97316' },
  darkTome:   { name: '暗影魔典', skill: '暗影審判', type: 'dark',  mt: 9, hit: 82, crit: 8,  minR: 1, maxR: 2, isMagic: true, icon: '🟣', badgeBg: '#9333ea' },
  healStaff:  { name: '治療之杖', skill: '聖光治癒', type: 'staff', mt: 10, hit: 100, crit: 0, minR: 1, maxR: 1, isMagic: true, icon: '✨', badgeBg: '#10b981' }
};

const SHOWCASE_QUOTES = {
  alwin: [
    '「睇夠未呀？我把大劍同呢副胸膛，隨時都可以幫你擋風遮雨！」',
    '「打完呢仗一齊去慶功啦，我請你飲返杯！」'
  ],
  marcus: [
    '「哈哈，係咪畀我啲二頭肌吸引住咗？想摸下都唔介意㗎～」',
    '「有我雷歐頂喺最前線，冇人可以傷到你一條頭髮！」'
  ],
  lyra: [
    '「唔好成日望住我對狼耳啦……不過如果係你嘅話，摸兩下都得嘅。」',
    '「箭無虛發係基本功，鎖定你嘅心先係我真正嘅拿手絕活～」'
  ],
  sora: [
    '「喂喂，行咁近唔怕辣親咩？我身上嘅火熱度可唔係講笑㗎！」',
    '「想睇更勁嘅火焰魔法？過嚟我身邊，我慢慢示範畀你睇～」'
  ],
  claire: [
    '「辛苦晒啦，過嚟靠喺我胸口唞陣，聖光會幫你撫平所有疲勞。」',
    '「只要有我巴爾德喺度，無論幾重傷我都一定會溫柔咁醫返好你。」'
  ],
  boss: ['「哼，敢直視本王嘅威壓，算你有幾分膽色！」'],
  enemy: ['「帝國猛士絕不退縮，放馬過嚟！」']
};

const CRIT_QUOTES = {
  alwin: '「以蒼穹之誓，斬破黑暗！」',
  marcus: '「騎士的榮耀，絕不退讓！」',
  lyra: '「鎖定目標——一箭穿心！」',
  sora: '「感受業火的咆哮吧！」',
  claire: '「以吾輩之身，守護所有夥伴！」',
  boss: '「愚蠢的凡人，化為灰燼吧！」',
  enemy: '「休想過去！接招！」'
};

function getTriangleAdvantage(atkType, defType) {
  if ((atkType === 'sword' && defType === 'axe') ||
      (atkType === 'axe' && defType === 'lance') ||
      (atkType === 'lance' && defType === 'sword')) return 1;
  if ((atkType === 'axe' && defType === 'sword') ||
      (atkType === 'lance' && defType === 'axe') ||
      (atkType === 'sword' && defType === 'lance')) return -1;
  return 0;
}

