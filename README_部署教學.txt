《艾瑟利亞戰記：蒼穹之誓》外掛資源版部署教學
================================================
呢個壓縮包已經將程式碼（index.html，約 0.46 MB）同全部高清圖片（assets/ 資料夾，共 330 張高清 WebP，包括全 25 位英雄嘅 3:4 全身戰損立繪）完全分拆，從此徹底解除單檔容量上限！

【方法 A：免費上載到 GitHub Pages（最簡單、5 分鐘搞掂）】
1. 登入 GitHub，開一個新嘅 Public Repository（例如叫 aetheria-tactics）。
2. 解壓呢個 ZIP，將入面嘅 index.html 同成個 assets/ 資料夾直接拖入 Repository 上載並 Commit。
3. 去 Repository 嘅 Settings → Pages → Source 揀 "Deploy from a branch" → main / (root) → Save。
4. 等約 1 分鐘，打開 https://你嘅帳號.github.io/aetheria-tactics/ 就可以用手機或電腦全高清暢玩！
   （※ 記得將你嘅 github.io 網址加落 Firebase Authentication → Settings → Authorized domains，Google 雲端存檔就會即時生效！）

【方法 B：部署到你現有嘅 Firebase Hosting（lostmagic-71269）】
1. 喺電腦裝好 Node.js 後執行：npm install -g firebase-tools
2. 解壓到一個資料夾（將 index.html 同 assets/ 放喺 public/ 入面），喺終端機執行：
   firebase login
   firebase init hosting   （揀現有專案 lostmagic-71269，public directory 填 public）
   firebase deploy
3. 部署完成即可打開 https://lostmagic-71269.web.app 遊玩（而且 Firebase 網域預設已授權 Google 登入存檔）！
