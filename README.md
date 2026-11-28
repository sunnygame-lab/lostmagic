# 火焰之紋章：蒼穹之誓（GitHub Pages 專案版）

## 資料夾架構
```text
├── index.html          # 遊戲主畫面入口
├── css/
│   └── style.css       # 樣式與響應式佈局
├── data/
│   ├── config.js       # 圖片路徑、角色縮放比例、地形與武器技能設定
│   ├── characters.js   # 我方角色能力、成長率與 VOICEVOX 台詞清單
│   └── chapters.js     # 關卡 12×9 地圖與敵軍配置
├── js/
│   ├── audio.js        # Web Audio 合成音效與 VOICEVOX 語音載入器
│   └── game.js         # 戰棋引擎、動態 Q 版、4 格戰鬥／治療動畫與 AI
├── assets/
│   ├── portraits/      # 頭像圖（一般＋半血戰損）
│   ├── cards/          # 全畫面專屬立繪（一般＋半血戰損）
│   ├── sprites/        # 4 格戰鬥動作去背精靈圖（一般＋高度戰損）
│   └── bg/             # 戰鬥場景背景
└── voices/             # 放入 VOICEVOX 匯出嘅 .wav / .mp3 即自動發聲
```

## 上傳到 GitHub Pages 步驟
1. 將整個資料夾入面所有檔案上傳到你嘅 GitHub Repository 根目錄。
2. 進入 Repository **Settings → Pages**，喺 **Branch** 揀 `main` + `/ (root)` 再按 **Save**。
3. 等約 1 分鐘即可用 `https://<你嘅用戶名>.github.io/<Repo名稱>/` 直接開玩！

## 以後點加新角色？
1. 將新角色圖片放入 `assets/portraits/`、`assets/cards/`、`assets/sprites/`。
2. 喺 `data/config.js` 嘅 `ART_PATHS`、`SHEET_FACING`、`BODY_SCALE` 加入對應路徑。
3. 喺 `data/characters.js` 嘅 `createInitialRoster()` 同 `VOICE_MANIFEST` 複製加一筆物件即可！

## 以後點加新關卡？
直接打開 `data/chapters.js`，喺 `CHAPTERS` 陣列尾端複製一個關卡物件，改 12×9 地形數字同 `enemies` 列表就即刻多一關！
