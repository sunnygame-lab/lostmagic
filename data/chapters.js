// ============================================================
// 關卡地圖（12x9 格子）與敵軍配置
// 地形代號：0=平地, 1=森林, 2=要塞, 3=高山, 4=河流, 5=木橋, 6=石牆, 7=王座
// 新增關卡：在 CHAPTERS 陣列尾端複製一個物件修改地圖同敵人即可！
// ============================================================

const CHAPTERS = [
  {
    id: 0,
    title: '序章：邊境要塞之戰',
    objectiveType: 'rout',
    objectiveText: '勝利條件：全滅敵軍',
    intro: '山賊團佔據了廣闊的邊境哨站！善用「武器相剋（劍剋斧）」、森林掩體與東西兩路包抄，將敵軍一舉擊潰。',
    map: [
      [3,3,3,1,0,0,0,0,0,1,2,1,0,3,3,3],
      [3,3,1,1,0,0,1,0,0,0,0,0,0,1,3,3],
      [3,1,0,0,0,1,1,0,0,0,1,0,0,0,1,3],
      [1,0,0,0,2,0,0,0,0,4,4,4,0,0,0,1],
      [0,0,1,0,0,0,0,0,4,4,4,5,0,1,0,0],
      [0,0,0,0,0,1,1,0,4,4,0,0,0,0,0,0],
      [0,1,0,0,0,0,0,0,0,0,0,1,2,0,1,0],
      [1,0,0,1,0,0,2,0,0,1,0,0,0,0,0,1],
      [3,0,0,0,0,0,0,0,0,0,0,0,1,0,0,3],
      [3,3,0,0,0,0,0,0,0,0,0,0,0,0,3,3],
      [3,3,3,0,0,0,1,0,0,0,1,0,0,3,3,3]
    ],
    playerSpawns: [
      { x: 3, y: 9 }, { x: 5, y: 8 }, { x: 2, y: 8 }, { x: 6, y: 9 }, { x: 4, y: 10 }
    ],
    enemies: [
      { id: 'e1', name: '山賊頭目 巴茲', cls: '狂戰士', role: 'fighter', isBoss: true, ai: 'guard', lv: 3, maxHp: 26, atk: 9, skl: 6, spd: 6, def: 5, res: 2, mov: 4, weaponKey: 'steelAxe', x: 10, y: 0 },
      { id: 'e2', name: '山賊斧兵', cls: '戰士', role: 'fighter', ai: 'chase', lv: 1, maxHp: 20, atk: 7, skl: 5, spd: 5, def: 3, res: 1, mov: 4, weaponKey: 'ironAxe', x: 6, y: 2 },
      { id: 'e3', name: '山賊斧兵', cls: '戰士', role: 'fighter', ai: 'chase', lv: 1, maxHp: 20, atk: 7, skl: 5, spd: 5, def: 3, res: 1, mov: 4, weaponKey: 'ironAxe', x: 12, y: 4 },
      { id: 'e4', name: '傭兵劍士', cls: '傭兵', role: 'lord', ai: 'chase', lv: 1, maxHp: 19, atk: 7, skl: 7, spd: 7, def: 4, res: 2, mov: 5, weaponKey: 'ironSword', x: 7, y: 6 },
      { id: 'e5', name: '山賊弓手', cls: '弓兵', role: 'archer', ai: 'chase', lv: 1, maxHp: 17, atk: 6, skl: 7, spd: 6, def: 3, res: 2, mov: 4, weaponKey: 'ironBow', x: 12, y: 6 },
      { id: 'e6', name: '山賊斥候', cls: '傭兵', role: 'lord', ai: 'chase', lv: 1, maxHp: 18, atk: 6, skl: 7, spd: 7, def: 3, res: 2, mov: 5, weaponKey: 'ironSword', x: 4, y: 3 },
      { id: 'e7', name: '山賊斧兵', cls: '戰士', role: 'fighter', ai: 'chase', lv: 2, maxHp: 21, atk: 7, skl: 5, spd: 5, def: 4, res: 1, mov: 4, weaponKey: 'ironAxe', x: 10, y: 2 }
    ]
  },
  {
    id: 1,
    title: '第一章：斷橋攻防戰',
    objectiveType: 'rout',
    objectiveText: '勝利條件：全滅敵軍',
    intro: '帝國先鋒隊封鎖了寬闊的黎明三橋水域。重甲騎士防禦極高，建議用索拉的「烈焰魔法」突破重甲防線！',
    map: [
      [3,3,3,0,0,0,0,2,0,0,0,0,1,3,3,3],
      [3,3,0,0,1,0,0,0,0,0,1,0,0,0,3,3],
      [3,0,0,1,0,0,0,0,0,0,0,0,1,0,0,3],
      [0,0,0,0,0,1,0,0,0,1,0,0,0,0,0,0],
      [4,4,4,5,4,4,4,5,4,4,4,4,5,4,4,4],
      [4,4,4,5,4,4,4,5,4,4,4,4,5,4,4,4],
      [0,0,0,0,0,1,0,0,0,1,0,0,0,0,0,0],
      [0,1,0,0,2,0,0,0,0,0,0,2,0,0,1,0],
      [0,0,0,0,0,0,1,0,0,1,0,0,0,0,0,0],
      [3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3],
      [3,3,0,0,0,0,0,0,0,0,0,0,0,0,3,3]
    ],
    playerSpawns: [
      { x: 7, y: 9 }, { x: 5, y: 9 }, { x: 9, y: 9 }, { x: 6, y: 10 }, { x: 8, y: 10 }
    ],
    enemies: [
      { id: 'e1', name: '將軍 韋恩', cls: '重甲騎士', role: 'armor', isBoss: true, ai: 'guard', lv: 5, maxHp: 30, atk: 10, skl: 7, spd: 5, def: 11, res: 2, mov: 4, weaponKey: 'steelLance', x: 7, y: 0 },
      { id: 'e2', name: '帝國重甲兵', cls: '重甲騎士', role: 'armor', ai: 'chase', lv: 3, maxHp: 24, atk: 8, skl: 6, spd: 4, def: 10, res: 2, mov: 4, weaponKey: 'ironLance', x: 3, y: 3 },
      { id: 'e3', name: '帝國重甲兵', cls: '重甲騎士', role: 'armor', ai: 'chase', lv: 3, maxHp: 24, atk: 8, skl: 6, spd: 4, def: 10, res: 2, mov: 4, weaponKey: 'ironLance', x: 12, y: 3 },
      { id: 'e4', name: '帝國騎士', cls: '騎士', role: 'cavalier', ai: 'chase', lv: 3, maxHp: 22, atk: 8, skl: 7, spd: 8, def: 6, res: 3, mov: 6, weaponKey: 'ironSword', x: 3, y: 6 },
      { id: 'e5', name: '帝國弓箭手', cls: '弓兵', role: 'archer', ai: 'chase', lv: 3, maxHp: 19, atk: 8, skl: 8, spd: 7, def: 4, res: 3, mov: 4, weaponKey: 'longBow', x: 12, y: 6 },
      { id: 'e6', name: '帝國法師', cls: '魔導士', role: 'mage', ai: 'chase', lv: 3, maxHp: 18, atk: 8, skl: 8, spd: 7, def: 3, res: 7, mov: 4, weaponKey: 'fireTome', x: 7, y: 3 },
      { id: 'e7', name: '帝國斧兵', cls: '戰士', role: 'fighter', ai: 'chase', lv: 3, maxHp: 23, atk: 9, skl: 6, spd: 6, def: 5, res: 2, mov: 4, weaponKey: 'ironAxe', x: 7, y: 6 },
      { id: 'e8', name: '帝國弓箭手', cls: '弓兵', role: 'archer', ai: 'chase', lv: 3, maxHp: 19, atk: 8, skl: 8, spd: 7, def: 4, res: 3, mov: 4, weaponKey: 'ironBow', x: 10, y: 2 }
    ]
  },
  {
    id: 2,
    title: '第二章：赤紅王座決戰',
    objectiveType: 'boss',
    objectiveText: '勝利條件：擊敗暗黑領主 莫德雷德',
    intro: '最終決戰！廣大的赤紅城塞分為三條戰線，敵方暗黑領主坐鎮於北方王座。突破重圍擊敗首領即可贏得勝利！',
    map: [
      [6,6,6,6,6,6,0,7,0,6,6,6,6,6,6,6],
      [6,2,0,0,0,0,0,0,0,0,0,0,0,0,2,6],
      [6,0,0,0,6,0,0,0,0,0,6,0,0,0,0,6],
      [6,0,1,0,6,0,0,2,0,0,6,0,1,0,0,6],
      [6,0,0,0,6,0,0,0,0,0,6,0,0,0,0,6],
      [6,0,0,0,0,0,1,0,1,0,0,0,0,0,0,6],
      [6,0,1,0,6,0,0,0,0,0,6,0,1,0,0,6],
      [6,0,0,0,6,0,0,2,0,0,6,0,0,0,0,6],
      [6,0,0,0,6,0,0,0,0,0,6,0,0,0,0,6],
      [6,0,0,0,0,0,0,0,0,0,0,0,0,0,0,6],
      [6,6,6,6,0,0,0,0,0,0,0,0,6,6,6,6]
    ],
    playerSpawns: [
      { x: 7, y: 10 }, { x: 6, y: 10 }, { x: 8, y: 10 }, { x: 6, y: 9 }, { x: 8, y: 9 }
    ],
    enemies: [
      { id: 'e1', name: '暗黑領主 莫德雷德', cls: '暗黑魔將', role: 'mage', isBoss: true, ai: 'guard', lv: 7, maxHp: 34, atk: 12, skl: 9, spd: 9, def: 8, res: 10, mov: 4, weaponKey: 'darkTome', x: 7, y: 0 },
      { id: 'e2', name: '近衛重甲', cls: '重甲騎士', role: 'armor', ai: 'chase', lv: 5, maxHp: 27, atk: 10, skl: 7, spd: 5, def: 11, res: 3, mov: 4, weaponKey: 'silverLance', x: 7, y: 3 },
      { id: 'e3', name: '赤紅劍聖', cls: '劍士', role: 'lord', ai: 'chase', lv: 5, maxHp: 24, atk: 10, skl: 10, spd: 11, def: 6, res: 4, mov: 5, weaponKey: 'steelSword', x: 2, y: 5 },
      { id: 'e4', name: '狂暴斧將', cls: '狂戰士', role: 'fighter', ai: 'chase', lv: 5, maxHp: 28, atk: 11, skl: 7, spd: 7, def: 6, res: 2, mov: 5, weaponKey: 'steelAxe', x: 13, y: 5 },
      { id: 'e5', name: '禁衛弓手', cls: '神射手', role: 'archer', ai: 'chase', lv: 5, maxHp: 22, atk: 9, skl: 10, spd: 9, def: 5, res: 4, mov: 5, weaponKey: 'longBow', x: 1, y: 1 },
      { id: 'e6', name: '暗影法師', cls: '暗魔導士', role: 'mage', ai: 'chase', lv: 5, maxHp: 21, atk: 10, skl: 8, spd: 8, def: 4, res: 9, mov: 5, weaponKey: 'darkTome', x: 14, y: 1 },
      { id: 'e7', name: '帝國先鋒', cls: '重甲騎士', role: 'armor', ai: 'chase', lv: 5, maxHp: 26, atk: 9, skl: 7, spd: 5, def: 10, res: 3, mov: 4, weaponKey: 'steelLance', x: 7, y: 7 },
      { id: 'e8', name: '暗影法師', cls: '暗魔導士', role: 'mage', ai: 'chase', lv: 5, maxHp: 20, atk: 10, skl: 8, spd: 8, def: 4, res: 8, mov: 5, weaponKey: 'darkTome', x: 2, y: 8 }
    ]
  }
];

