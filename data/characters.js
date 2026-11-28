// ============================================================
// 我方角色資料、成長率與 VOICEVOX 語音台詞對照表
// 新增角色：在 createInitialRoster() 陣列尾端加一筆物件即可！
// ============================================================

function createInitialRoster() {
  return [
    {
      id: 'alwin', name: '艾爾文', cls: '領主', role: 'lord', isLord: true,
      lv: 1, exp: 0, maxHp: 22, hp: 22, atk: 8, skl: 9, spd: 10, def: 6, res: 4, mov: 5,
      weaponKey: 'rapier', potions: 2, color: '#2563eb', accent: '#fbbf24',
      growths: { maxHp: 80, atk: 55, skl: 65, spd: 65, def: 40, res: 30 }
    },
    {
      id: 'marcus', name: '雷歐', cls: '重騎士', role: 'cavalier',
      lv: 1, exp: 0, maxHp: 25, hp: 25, atk: 9, skl: 7, spd: 8, def: 8, res: 3, mov: 6,
      weaponKey: 'ironLance', potions: 2, color: '#3b82f6', accent: '#e2e8f0',
      growths: { maxHp: 85, atk: 55, skl: 50, spd: 45, def: 50, res: 25 }
    },
    {
      id: 'lyra', name: '凱恩', cls: '疾風獵手', role: 'archer',
      lv: 1, exp: 0, maxHp: 19, hp: 19, atk: 7, skl: 10, spd: 9, def: 4, res: 4, mov: 5,
      weaponKey: 'ironBow', potions: 2, color: '#15803d', accent: '#34d399',
      growths: { maxHp: 65, atk: 55, skl: 70, spd: 60, def: 30, res: 35 }
    },
    {
      id: 'sora', name: '索拉', cls: '火焰法師', role: 'mage',
      lv: 1, exp: 0, maxHp: 18, hp: 18, atk: 9, skl: 8, spd: 9, def: 3, res: 8, mov: 5,
      weaponKey: 'fireTome', potions: 2, color: '#4338ca', accent: '#fb7185',
      growths: { maxHp: 55, atk: 65, skl: 55, spd: 60, def: 20, res: 60 }
    },
    {
      id: 'claire', name: '巴爾德', cls: '聖光祭司', role: 'cleric',
      lv: 1, exp: 0, maxHp: 18, hp: 18, atk: 7, skl: 7, spd: 8, def: 3, res: 9, mov: 5,
      weaponKey: 'healStaff', potions: 2, color: '#38bdf8', accent: '#fef08a',
      growths: { maxHp: 60, atk: 55, skl: 50, spd: 55, def: 20, res: 65 }
    }
  ];
}


  // Complete VOICEVOX script manifest & filename mapping
const VOICE_MANIFEST = [
    { stem: 'alwin_select',     char: '艾爾文', speaker: '玄野武宏（熱血男聲）', jp: '行くぞ！任せてくれ！' },
    { stem: 'alwin_attack',     char: '艾爾文', speaker: '玄野武宏（熱血男聲）', jp: 'はあっ！蒼穹連斬！' },
    { stem: 'alwin_crit',       char: '艾爾文', speaker: '玄野武宏（熱血男聲）', jp: '蒼穹の誓いに懸けて！切り裂く！' },
    { stem: 'alwin_levelup',    char: '艾爾文', speaker: '玄野武宏（熱血男聲）', jp: '強くなったな！まだまだ行けるぜ！' },
    { stem: 'alwin_showcase_1', char: '艾爾文', speaker: '玄野武宏（熱血男聲）', jp: '見惚れてるのか？俺の剣も胸も、いつでもお前のものだぜ！', zh: '「睇夠未呀？我把大劍同呢副胸膛，隨時都可以幫你擋風遮雨！」' },
    { stem: 'alwin_showcase_2', char: '艾爾文', speaker: '玄野武宏（熱血男聲）', jp: 'この戦いが終わったら、一緒に一杯やろうぜ！', zh: '「打完呢仗一齊去慶功啦，我請你飲返杯！」' },

    { stem: 'marcus_select',     char: '雷歐', speaker: '青山龍星（低沉巨漢）', jp: '俺に任せな！さあ、暴れるぜ！' },
    { stem: 'marcus_attack',     char: '雷歐', speaker: '青山龍星（低沉巨漢）', jp: 'うおおっ！貫くぜ！' },
    { stem: 'marcus_crit',       char: '雷歐', speaker: '青山龍星（低沉巨漢）', jp: '騎士の誇り、見せてやるぜ！銀槍貫穿！' },
    { stem: 'marcus_levelup',    char: '雷歐', speaker: '青山龍星（低沉巨漢）', jp: '筋肉が喜んでるぜ！最高だ！' },
    { stem: 'marcus_showcase_1', char: '雷歐', speaker: '青山龍星（低沉巨漢）', jp: 'ははっ、俺の筋肉に見惚れたか？触ってもいいんだぜ！', zh: '「哈哈，係咪畀我啲二頭肌吸引住咗？想摸下都唔介意㗎～」' },
    { stem: 'marcus_showcase_2', char: '雷歐', speaker: '青山龍星（低沉巨漢）', jp: '俺が前線を守る！指一本触れさせねえよ！', zh: '「有我雷歐頂喺最前線，冇人可以傷到你一條頭髮！」' },

    { stem: 'lyra_select',     char: '凱恩', speaker: '雀松朱司（型格低音）', jp: '獲物はどこだ？準備はいいぜ。' },
    { stem: 'lyra_attack',     char: '凱恩', speaker: '雀松朱司（型格低音）', jp: '逃がさない！疾風貫箭！' },
    { stem: 'lyra_crit',       char: '凱恩', speaker: '雀松朱司（型格低音）', jp: '狙い定めた…一撃で仕留める！' },
    { stem: 'lyra_levelup',    char: '凱恩', speaker: '雀松朱司（型格低音）', jp: '嗅覚がさらに冴えてきたな！' },
    { stem: 'lyra_showcase_1', char: '凱恩', speaker: '雀松朱司（型格低音）', jp: 'おいおい、狼耳ばっかり見るなよ…お前なら撫でてもいいけどな。', zh: '「唔好成日望住我對狼耳啦……不過如果係你嘅話，摸兩下都得嘅。」' },
    { stem: 'lyra_showcase_2', char: '凱恩', speaker: '雀松朱司（型格低音）', jp: '矢は外さない。お前の心も、もう射抜いたぜ？', zh: '「箭無虛發係基本功，鎖定你嘅心先係我真正嘅拿手絕活～」' },

    { stem: 'sora_select',     char: '索拉', speaker: '白上虎太郎（活力男聲）', jp: '燃えてきたぜ！俺の出番だな！' },
    { stem: 'sora_attack',     char: '索拉', speaker: '白上虎太郎（活力男聲）', jp: '焼き尽くせ！業火隕星！' },
    { stem: 'sora_crit',       char: '索拉', speaker: '白上虎太郎（活力男聲）', jp: '業火の咆哮を味わえ！吹き飛べ！' },
    { stem: 'sora_levelup',    char: '索拉', speaker: '白上虎太郎（活力男聲）', jp: 'もっと熱い炎が出せそうだぜ！' },
    { stem: 'sora_showcase_1', char: '索拉', speaker: '白上虎太郎（活力男聲）', jp: 'おいおい、近すぎると火傷するぜ？俺の炎は熱いからな！', zh: '「喂喂，行咁近唔怕辣親咩？我身上嘅火熱度可唔係講笑㗎！」' },
    { stem: 'sora_showcase_2', char: '索拉', speaker: '白上虎太郎（活力男聲）', jp: 'もっと凄い魔法が見たいのか？近くに来いよ！', zh: '「想睇更勁嘅火焰魔法？過嚟我身邊，我慢慢示範畀你睇～」' },

    { stem: 'claire_select',     char: '巴爾德', speaker: '剣崎雌雄（溫柔大叔）', jp: '皆さんを守ります。お任せください。' },
    { stem: 'claire_heal',       char: '巴爾德', speaker: '剣崎雌雄（溫柔大叔）', jp: '聖なる光よ、仲間を癒やしたまえ！' },
    { stem: 'claire_levelup',    char: '巴爾德', speaker: '剣崎雌雄（溫柔大叔）', jp: 'この力で、みんなをもっと支えられます！' },
    { stem: 'claire_showcase_1', char: '巴爾德', speaker: '剣崎雌雄（溫柔大叔）', jp: 'お疲れ様です。疲れたら、いつでも私の胸で休んでくださいね。', zh: '「辛苦晒啦，過嚟靠喺我胸口唞陣，聖光會幫你撫平所有疲勞。」' },
    { stem: 'claire_showcase_2', char: '巴爾德', speaker: '剣崎雌雄（溫柔大叔）', jp: '私がいる限り、どんな傷も優しく癒やしてみせます。', zh: '「只要有我巴爾德喺度，無論幾重傷我都一定會溫柔咁醫返好你。」' },

    { stem: 'boss_attack',       char: '暗黑首領', speaker: '麒ヶ島宗麟（威壓低音）', jp: '愚か者め！暗影審判！' },
    { stem: 'boss_crit',         char: '暗黑首領', speaker: '麒ヶ島宗麟（威壓低音）', jp: '灰燼に帰すがよい！はははは！' },
    { stem: 'boss_showcase_1',   char: '暗黑首領', speaker: '麒ヶ島宗麟（威壓低音）', jp: 'ほう、我の威圧に耐えるとは見事だ！', zh: '「哼，敢直視本王嘅威壓，算你有幾分膽色！」' },

    { stem: 'enemy_attack',      char: '帝國士兵', speaker: 'ちび式じい／玄野武宏', jp: '覚悟しろ！てりゃあっ！' },
    { stem: 'enemy_showcase_1',  char: '帝國士兵', speaker: 'ちび式じい／玄野武宏', jp: '帝国兵の意地を見せてやる！', zh: '「帝國猛士絕不退縮，放馬過嚟！」' },
    { stem: 'alwin_damaged',  char: '艾爾文(戰損)', speaker: '玄野武宏', jp: 'くっ…服を斬り裂かれたか！だが、まだ倒れん！', zh: '「嘖……戰袍都畀佢劃破咗！不過我仲未倒下！」' },
    { stem: 'marcus_damaged', char: '雷歐(戰損)',   speaker: '青山龍星', jp: 'ちっ、鎧が割れたぜ…ここからが本番だ！', zh: '「哼，肩甲同皮帶都裂開晒……而家先係真正開始！」' },
    { stem: 'lyra_damaged',   char: '凱恩(戰損)',   speaker: '雀松朱司', jp: 'うぐっ…自慢のベストがボロボロだぜ…倍返しだ！', zh: '「唔……件背心畀佢劃到爛晒……我一定加倍奉還！」' },
    { stem: 'sora_damaged',   char: '索拉(戰損)',   speaker: '白上虎太郎', jp: 'へっ、服が破れてちょうど動きやすくなったぜ！', zh: '「呵，衫爛咗反而更鬆身好郁動呀！睇我燒光佢哋！」' },
    { stem: 'claire_damaged', char: '巴爾德(戰損)', speaker: '剣崎雌雄', jp: 'うっ…法衣が裂けてしまいましたが、まだ戦えます！', zh: '「唔……聖袍畀劃破咗，但我仲頂得住，唔會放棄大家！」' }
  ];

