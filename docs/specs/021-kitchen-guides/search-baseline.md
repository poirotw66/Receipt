# 2026-12-12 搜尋基準與處理紀錄

後續週檢沿用原排程。有當期匯出時按[營運流程](../028-growth/spec.md)執行 `npm run growth -- YYYY-MM-DD`，分列索引更新日、搜尋成效區間與 GA4 統計期間。沒有新檔時直接採用可核對的後台數字，勿沿用舊值作為新進度。

資源限定 https://recipe.bloss0m.com/ 。本機原始匯出放在 .local-reports/2026-12-12/，不提交版控。下列數字來自上線前的資料期間，不能當作改版後成效。

## 收錄變化

[網頁索引報表](https://search.google.com/search-console/index?resource_id=https%3A%2F%2Frecipe.bloss0m.com%2F) 在 9/15 有 83 頁收錄，10/13 降到 25，10/17 剩 14，10/20 剩 5，10/24 起至 12/7 僅 1 頁。唯一範例為 /ko/recipes/beef-carrot-soup/。人工判決處罰和安全性均未偵測到問題。沒有證據能把降幅歸因於特定演算法或 AI。

| 未收錄原因 | 12/7 頁數 | 12/12 處理 |
| --- | ---: | --- |
| 已檢索未建立索引 | 1,205 | 匯出 1,000 筆範例，其中 754 筆為外語路徑。匯出檔中最新檢索日為 10/3。重查首頁與繁中三篇試點 |
| 已找到未建立索引 | 147 | 匯出樣本，先核對入口、地圖與主機回應 |
| 找不到網頁 | 66 | 一般 GET 逐筆複查，26 筆恢復 200，40 筆為目前未產生的食材頁。建置測試未見斷鏈，保留 404。逐筆結果在 .local-reports/404-check-2026-12-12.json |
| noindex | 9 | 三筆冰箱查詢參數保留排除，六筆舊食譜重查均為 200、自指 canonical、未見 noindex |
| 重新導向 | 2 | 不列為內容改寫依據 |
| 替代頁面 | 3 | GSC 顯示驗證通過 |

截至 12/10 的 90 天共 448 次檢索，主機正常，平均回應 142 毫秒，200 占 99.11%，圖片占 81.25%，HTML 約 8%。GSC 回應分類未列 403。Wrangler 權限未列歷史安全事件讀取權，並未由 Cloudflare 事件紀錄排除個別封鎖。

## 需求與對照

[搜尋成效](https://search.google.com/search-console/performance/search-analytics?resource_id=https%3A%2F%2Frecipe.bloss0m.com%2F) 9/10～12/9 共 3 次曝光、0 點擊。最新可匯出 28 天為 11/12～12/9，總計 0 曝光、0 點擊，查詢和網頁表皆無明細。11/14～12/11 完整上線前窗口尚未齊備。不得將缺漏逐頁資料補成零、計算零基期百分比或據此擴批。

六個候選頁均同日發布、已檢索未收錄、允許檢索與索引、抓取成功，Google 所選 canonical 為受檢測網址。beef-mushroom-stirfry 上次檢索為 8/30，beef-broccoli-stirfry 為 6/17，bento-black-pepper-beef 和 water-lily-stem-tofu-braise 為 6/8，bento-ginger-chicken 和 water-lily-stem-egg-stirfry 為 6/9。未向 Google 提交對照頁的單頁索引要求。

## Google 網址檢查

12/12 06:56～06:59，首頁、三篇指南及三篇繁中試點全部通過 Google 即時測試。逐筆送出要求，七筆皆收到已加入優先檢索佇列的回覆。這是處理狀態，收錄結果仍待核對。

| 路徑 | 提交前的上次檢索 | Google 所選標準網址 |
| --- | --- | --- |
| / | 9/3 | 受檢測網址 |
| /recipes/garlic-tomato-tofu-eggs/ | 6/9 | 受檢測網址 |
| /recipes/bento-stir-fried-cabbage/ | 6/10 | 受檢測網址 |
| /recipes/high-protein-egg-white-stirfry/ | 6/8 | 受檢測網址 |
| /guides/stir-fry-moisture/ | 尚未辨識 | 不適用 |
| /guides/pan-fried-tofu/ | 尚未辨識 | 不適用 |
| /guides/cabbage-five-meals/ | 尚未辨識 | 不適用 |

舊頁四筆皆已檢索未收錄。三篇食譜皆偵測到有效 Recipe 與導覽標記。蛋白食譜的非重大提醒含選填影片、評分，沒有實際資料就不補造。部分舊頁的網址檢查曾顯示 Sitemap 暫時性處理錯誤，追蹤下次抓取。

## 追蹤節點

12/19 重查 7 頁和子地圖。2027/1/9、1/23、2/6、2/20、3/6 複盤，3/12 為第 90 天。依各報表實際更新日取完整窗口。若基準仍為零，優先列絕對曝光、重抓與新增收錄頁數，不宣告達成成長門檻。

## 12/12 上線後修正

Google 回報空白的 sitemap-core-recipes.xml 缺少 url 標籤。07:03 台北時間發布修正版，只有核心食譜有資料時才列入主地圖，並加入防止提交空白子地圖的測試。

重新提交後，[Search Console](https://search.google.com/search-console/sitemaps?resource_id=https%3A%2F%2Frecipe.bloss0m.com%2F) 顯示主地圖處理成功，六份子地圖全數成功。頁面地圖已讀到 67 筆。正式站實測共 784 個不重複網址，與六份明細加總一致，Google 總覽仍顯示 781。兩者均為探索資料，收錄情況另看網頁索引報表。12/19 回查總數與七個優先網址的檢索日期、收錄狀態。

## 12/12 後續發布

同日後續 [全站備料換算與內容更新](../024-portions/spec.md) 涵蓋所有繁中食譜。原本未改版對照頁不再適用，後續以無對照模式追蹤，分開記錄實際收錄、檢索與曝光。

07:20 [編輯與料理工具更新](../022-weekly-kitchen/spec.md)新增 /editorial/ 和 /weekly-menu/，正式站一般頁面地圖從 67 增至 69，全站從 784 增至 786。未重複提交七個優先網址。每週六台北時間 07:00 已設定本機複查，12/19 起核對 GSC 的實際數字，並以 `npm run check:live` 比對公開網址。
