# PRD-007 執行紀錄

2026-12-12 · 上線日 T。台北時間 06:55 發布 recipe Worker e16f1b7f-a180-441c-b438-19c8aed43180，前版 23bc795b-35ea-46f0-aef2-915676403d04。07:03 部署網站地圖修正 777ec4cf-4b54-4035-9ac0-4269eec59c47，已承接全部流量。詳見[搜尋基準與處理紀錄](search-baseline.md)。

## 目前狀態

| 內容 | 可驗證證據 | 待完成 |
| --- | --- | --- |
| 搜尋基準 | 正式站首頁、robots.txt、sitemap-pages.xml、首批三篇食譜以一般 HTTP GET 測試均為 200。三篇食譜均自指 canonical，未見 meta noindex | GSC 已確認主機正常，無人工處罰。待補截至 12/11 的完整成效和 Cloudflare 歷史事件，追蹤要求後的實際收錄 |
| 料理指南 | 正式站 /guides/stir-fry-moisture/、/guides/pan-fried-tofu/、/guides/cabbage-five-meals/。共連至九道不同食譜 | 正式站三頁皆回 200。Google 已讀到 67 筆頁面地圖，三篇指南皆已要求索引，待重查 |
| 內容 | 累計 15 篇繁中檔案有修改，含首批 3 篇與個別錯置提示修正。原 105 篇清單仍有 94 篇含待核對句子。見[審查紀錄](../../reviews/recipe-audit/audit-summary-2026-12-12.md) | 保留原搜尋網址。新增指南與順手修正的頁面須和首批分開計算，不納入對照。待試做與跨語版校對 |
| 菜單與工具 | 本機瀏覽器實測淨重 310、760、1000 公克，分別顯示差 450、剛好、剩 240 公克。點擊剩料推薦帶入高麗菜、雞蛋、豆腐，首筆為高麗菜豆腐蛋花湯 | GA4 實際回訪和點擊尚未取得。持續使用後再評估整週採買清單 |
| 廣告與外語 | 保持食材與做法連續，沒有新增廣告位或批量翻譯 | 待流量穩定再比較非操作區版位，依各語系實際需求選文。沒有採買憑證就不刊登實際價格 |

## 本機驗收紀錄

2026-12-12 執行 npm run build、npm test、npm run typecheck 與 wrangler deploy --dry-run。1,450 份 HTML、784 個 Sitemap URL 通過檢查，型別檢查 0 錯誤、42 則提示。建置列出 7 個重複 ID 警告，對應本批更新的檔案。289 個繁中來源檔未發現同名，另已核對 15 篇修改稿的食材、步驟、提示和問答確實出現在產物。部署預演讀取 3,439 個資產，沒有上傳。事件和成效報表用模擬資料測試，不代表 GA4 收到事件或搜尋表現變化。

## 上線前對照候選

2026-12-12 由原始食譜欄位篩出同日發布、一人份、平底鍋、家常菜或便當菜，排除本批改稿與餐廳料理。以下六個候選與三道首批食譜皆已抽查正式站 /recipes/{slug}/。一般 HTTP GET 回傳 200，canonical 指向自身，未見 noindex，Recipe 公開日期均為 2026-06-03。無法由此推斷 Google 收錄狀態。

| 首批食譜 | 候選一 | 候選二 | 內容上的可比性 |
| --- | --- | --- | --- |
| garlic-tomato-tofu-eggs | water-lily-stem-tofu-braise | beef-mushroom-stirfry | 前者同用豆腐，後者同類快炒，時間分別為 16、17 分鐘 |
| bento-stir-fried-cabbage | bento-black-pepper-beef | bento-ginger-chicken | 同為一人便當，主菜與配菜搜尋意圖仍有差異 |
| high-protein-egg-white-stirfry | water-lily-stem-egg-stirfry | beef-broccoli-stirfry | 前者同為 14 分鐘蛋料理，後者為蔬菜搭蛋白質的快炒 |

兩道水蓮仍在編輯複查名單，若需先改稿則退出配對。固定前要核對 GSC 曝光與收錄狀態，找不到相近樣本就從其餘未改頁另選或註明不可比較。任何入選的對照頁若有改動，要記錄變更日期並停止當作未改頁比較。

## 發布與觀察

1. 確認 GSC 資源為 https://recipe.bloss0m.com/ ，記錄上線前 28 天曝光、點擊、原網頁日期和收錄狀態。按首批三道分別選擇頁齡接近、曝光接近、收錄狀態相同的未修改繁中家常菜，先保留候選，T+8～30 固定配對。沒有適合對照就記為資料不足。
2. 取得 Cloudflare 授權後依專案部署流程發佈。記錄版本、時間與前一版本。核對正式站三篇指南為 200、內鏈與 sitemap 一致、冰箱帶參數頁 noindex。GSC 即時測試和 Cloudflare 事件須另查，一般 HTTP 200 無法代表 Googlebot。
3. T+7 查抓取、索引與 GA4 即時事件。指南轉食譜率用看過該指南後點入任一食譜的工作階段數除以看過該指南的工作階段數。冰箱點入率以先觸發 fridge_results_view 且接著觸發 fridge_recipe_click 的工作階段，除以觸發 fridge_results_view 的工作階段。結果卡進入可視區才計入，涵蓋預填食材和主動搜尋。不能把 fridge_recipe_click 和 recipe_card_click 加總。無結果曝光資料時只報點擊量。
4. T+28 起每 14 天檢視最近完整 28 天。T+56 查試點與對照差距，T+61～90 依 PRD 連續兩期規則決定是否擴批。T+90 另外記錄 GA4 回訪、AdSense 網頁瀏覽量、RPM、實際收益與語系欄位。缺資料留空，不自動擴量。

## 同口徑計算

以 node scripts/prd007-report.mjs .local-reports/prd007.json 在本機計算。原始匯出與配對檔放在忽略版控的 .local-reports/。資料結構見 scripts/test-prd007-report.mjs，該檔僅為模擬測試，禁止直接當成真實基準。

- 完成建置後，先以 node scripts/prd007-report.mjs .local-reports/prd007.json --candidates 讀取 baseline。候選名單排除已改的 15 篇，只保留收錄狀態相同且有實際曝光資料的繁中家常菜和便當菜，按曝光差、頁齡差排序。逐一核對相似度後選三個不同網址，缺少資料時不自動配對。
- launch 是 T 的 YYYY-MM-DD。controls 依首批順序列出三個未修改 slug。baseline 與每一期 reviews 都含 begin、end、nonBrand、pages。日期使用同一報表時區。
- 在 GSC 先排除 Bloom Kitchen、bloss0m、今天煮什麼及其品牌變形，再匯出頁面。確認篩選後才設 nonBrand 為 true。pages 以完整網址為鍵，包含 impressions、clicks、indexed 布林值、lastCrawl 日期。狀態要對應當期，抓取日只有日期時排除上線當天。
- 無數據用 null，不把未出現在匯出清單的頁面記為零。零基期不算百分比成長。工具輸出分組總量、中位數、收錄與重抓數。樣本量和配對品質仍需人工核對。指南除分組加總，也在 guidePages 分網址列出，不混入舊文。

## 試做紀錄

每次用「食譜 slug、日期、鍋具與尺寸、食材實秤、分段耗時、失敗現象、調整方式、原始照片位置」記錄。未取得真人紀錄前，封面保留示意說明，不宣稱實測。

## 2026-12-12　對照候選調整

本次[提示和問答複查](../../reviews/recipe-audit/faq-review-2026-12-12.md)修改 water-lily-stem-egg-stirfry 和 water-lily-stem-tofu-braise，兩者退出未修改對照候選。報表工具依繁中食譜更新日排除 12/12 起改動的頁面，包括只調整分類者。其餘候選仍待實際資料配對。
