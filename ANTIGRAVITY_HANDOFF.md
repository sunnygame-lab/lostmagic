# 《艾瑟利亞戰記：蒼穹之誓》Antigravity 專案交接手冊 (2026-12-12)

## 1. 專案總覽
- **遊戲名稱**：《艾瑟利亞戰記：蒼穹之誓》（HTML5 Canvas Fire Emblem 風格戰棋 SRPG）
- **主程式**：單檔 `fire_emblem.html`（與 `index.html` 內容同步，修改後兩檔需保持一致）
- **GitHub Repo**：`https://github.com/sunnygame-lab/lostmagic`
- **GitHub Pages**：`https://sunnygame-lab.github.io/lostmagic/`
- **圖片 CDN Fallback**：`https://cdn.jsdelivr.net/gh/sunnygame-lab/lostmagic@main/assets/`
- **雲端存檔**：Firebase Cloud Save（Project ID: `lostmagic-71269`）
- **劇情劇本參考**：`docs/aetheria_script_deep_foreshadowing.txt`

## 2. 最新已完成升級（2026-12-12）
1. **19 張鎖臉角色與劇情美術升級**：
   - 嚴格鎖定原定角色 4.5 頭身猛漢面孔與服裝比例（100% 人類）：標題封面 `opt_title_cover.webp`、7 張劇情 CG（`ch3_arena`、`ch6_harbor`、`ch13_vault`、`ch14_onsen`、`ch17_defection`、`ch21_atlas`、`ch28_emperor`）、5 張轉職 SSR 卡（`alwin`、`fenrir`、`gaston`、`rex`、`julian`）、`opt_boss_corrupt_king_card.webp`，以及 5 張戰損卡（`alwin`、`fenrir`、`torin`、`claire`、`boss_marcus_evil`）。
2. **Langrisser-HD 手繪戰棋地圖系統（`rebuildTerrainCache` & `renderMap`）**：
   - 4 款主題底圖：`opt_map_meadow.webp`、`opt_map_autumn.webp`、`opt_map_twilight.webp`、`opt_map_highland.webp`。
   - **無縫統一湖泊與自然泥岸**：單一離屏遮罩鋪設連續水紋（零格線接縫），搭配與地板協調嘅暖橄欖湖水調色、濕泥岸線與淺水漸層。
   - **自動拼接城堡石牆（`opt_tile_wall.webp`）**：立體女牆、南側磚牆立面與陰影。
   - **雙向手繪木橋**：打橫用 `opt_tile_bridge.webp`，打直用專用俯視 3/4 縱向木橋 `opt_tile_bridge_v.webp`（不作 90° 硬旋轉）。
   - **手繪中世紀民宅（`opt_tile_village.webp`）**：取代舊版向量三角屋，未拜訪帶暖黃燈籠光暈，拜訪後自動轉暗。
3. **戰鬥動作精靈**：
   - 維持原有備份版戰鬥精靈圖與原版 `BODY_SCALE`（已移除實驗性 Live2D 虛擬骨架，改回原版流暢 `drawFullFighter` 渲染）。

## 3. 開發與驗證規範
- **語法檢查**：每次修改 `fire_emblem.html` 後，先抽取 `<script>` 執行 `node --check` 確認零語法錯誤，再同步覆寫 `index.html`。
- **美術風格鐵律**：所有新角色／CG／立繪必須為 100% 人類、XXL Woofia（猛漢町）厚塗動畫壯熊風格，並必須對照既有角色原圖鎖定五官與服裝，不可擅自改樣或變成高瘦美型。
- **去背標準**：所有地圖物件與戰鬥圖塊均使用純洋紅 `#FF00FF` 去背＋軟去紫邊（0 像素洋紅殘留）轉存為透明 WebP。
- **本地預覽**：在專案根目錄執行 `python3 -m http.server 8000` 或 VS Code Live Server，於瀏覽器開啟 `http://localhost:8000/fire_emblem.html`。

## 4. 給 Antigravity Agent 的建議開場指令
> 請先閱讀根目錄嘅 `ANTIGRAVITY_HANDOFF.md` 了解《艾瑟利亞戰記：蒼穹之誓》嘅架構、美術規格同最新改動。之後我哋會喺呢度繼續開發同微調 `fire_emblem.html`（並同步 `index.html`）。請用廣東話同我溝通，每次改完 JS 都幫我用 `node --check` 檢查語法。
