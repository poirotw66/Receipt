# 營運追蹤、試做原照與社群分享

## 週報

沿用每週六的搜尋復甦追蹤。從 Search Console 網址前置字元資源 https://recipe.bloss0m.com/ 匯出繁中或英文的網頁索引、搜尋成效 ZIP，保留預設檔名，放在 `.local-reports/YYYY-MM-DD/`。使用全站、網頁搜尋、無額外查詢或國家篩選的同一口徑。比對前先確認來源和篩選條件。每個資料夾只放同一批匯出。

執行 `npm run growth -- YYYY-MM-DD`，於同一資料夾產生 growth.json。讀取最新有值的收錄日與七日前的絕對變化，搜尋曝光及點擊只計連續完整 28 日。Google 的更新日可能落後匯出日。另跑 `npm run check:live` 檢查地圖、HTTP、canonical 和 noindex，無法據此推定已收錄。

GA4 與 AdSense 可另填同資料夾 metrics.json。下列空值表示沒有數據，可省略整個 ga4 或 ads。填 ads 時需有完整三欄。以實際報表期間替換起訖日，不寫入其他網域的收入。GA4 總瀏覽和 AdSense 頁面瀏覽分開處理。

```json
{
  "site":"https://recipe.bloss0m.com/",
  "start":"2026-12-12",
  "end":"2026-12-18",
  "ga4":{
    "activeUsers":null,"views":null,"events":null,"returningUsers":null,
    "directSessions":null,"organicSearchSessions":null,
    "suggestionViewSessions":null,"suggestionClickSessions":null,
    "cookSessions":null,"completedCookSessions":null
  },
  "ads":null
}
```

GA4 探索使用同一日期、主機與工作階段範圍。先取有 suggestions_view 的工作階段，再取其中有 suggestion_click 的工作階段。cook_open 和 cook_complete 使用相同方式。不要用事件總次數當作不重複的工作階段。只有首頁相對日期時改填 observed 和 period「過去 7 天」，不混入廣告數字。

## 廣告

本期保持關閉。取得核准與有效發布商資料後，另行確認 ads.txt、隱私與同意設定，核對兩個單元 ID，再決定啟用。PUBLIC_ADSENSE_ENABLED 預設 false。缺少 client、單元不完整、使用舊範例值或兩個單元相同時均不載入。不可自行點擊廣告測試。

ads 物件的 currency 為三碼幣別，pageViews 為 AdSense 頁面瀏覽，earnings 為相同範圍預估收益。頁面 RPM 使用 [AdSense 定義](https://support.google.com/adsense/answer/112030?hl=zh-Hant)。零瀏覽不計算。資料足夠後比較相同天數、同幣別和相同版位的兩個完整窗口，並排檢查回訪、料理完成率與版面位移。一次僅調整一個位置，保留食材與步驟操作空間。初期沒有可核實收益，不擴增版位。

## 試做

從 /editorial/#trials 選菜，填表並選擇過程與成品原照，下載 ZIP。原始檔僅存本機私有資料夾。檔案不自動上傳，使用者仍需自行保管原檔。執行 `npm run trial:review -- "本機檔案路徑.zip"`。工具在記憶體中核對格式、日期、必要欄位、SHA-256、相同檔案及與本站食譜封面重複的檔案。雜湊無法證明拍攝者身分或防止重製。另依 [試做規格](../027-kitchen-trials/spec.md) 人工逐項核對，確認是否改配方、是否有發表授權、照片能否公開，移除定位資訊後再編輯。保留原始包，勿提交至 Git。

## 社群圖卡

繁中食譜摘要下方展開「製作食譜分享圖卡」，選 1:1、4:5 或 2:3，下載 PNG 並複製文字。採用食譜原始份量和示意封面。文案使用固定 social / organic_social / recipe_card 來源，發布者可依平台修改 utm_source。圖卡在瀏覽器生成，不代發社群。
