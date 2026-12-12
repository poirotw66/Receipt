# 流量分析驗證清單

正式站：`https://recipe.bloss0m.com`

## GA4

正式站透過 `PUBLIC_GA_MEASUREMENT_ID` 載入 Google tag。部署後：

1. 開啟 GA4 的「報表 → 即時」。
2. 使用關閉廣告阻擋器的無痕視窗瀏覽正式站。
3. 依序測試首頁、食譜列表、食譜詳情與冰箱工具。
4. 確認 `page_view`，以及下列自訂事件：

| 事件 | 觸發時機 | 主要參數 |
| --- | --- | --- |
| `recipe_save`、`recipe_unsave`、`library_open` | 切換收藏或打開我的食譜 | 收藏事件附 recipe_slug、placement |
| `suggestions_view`、`suggestion_click` | 推薦區首次可見、點擊料理 | 點擊附 recipe_slug、quick_only |
| `suggestions_more`、`suggestions_filter` | 換一批、切換時間限制 | 篩選附 quick_only |
| `cook_open`、`timer_start`、`cook_complete` | 開啟料理模式、啟動有效計時、模式內首次全數勾選 | recipe_slug |
| `menu_generate`、`shopping_copy` | 手動重排成功、清單複製成功 | 不附清單 |
| `trial_open`、`trial_download`、`trial_pack` | 展開表單、觸發文字或 ZIP 下載 | recipe_slug |
| `social_card_download`、`social_caption_copy` | 觸發 PNG 下載、複製文案成功 | recipe_slug，圖卡另附 card_format |
| `guide_recipe_click` | 指南連到繁中食譜 | `guide_slug`, `recipe_slug` |
| `guide_fridge_click` | 指南連到冰箱工具 | `guide_slug` |
| `fridge_results_view` | 有推薦卡的結果區首次進入可視範圍，含預填食材的入口，每次載入至多一次 | `result_count` |
| `fridge_recipe_click` | 點擊冰箱結果內的食譜卡 | `recipe_slug`，同時保留原卡片事件 |
| `recipe_card_click` | 點擊任一食譜卡 | `recipe_slug`, `link_url` |
| `fridge_search` | 主動送出冰箱食材 | 食材、命中、偏好與結果數量 |
| `language_change` | 切換網站語言 | `target_locale`, `target_path` |
| `outbound_link_click` | 點擊站外連結 | `link_domain`, `link_url` |

冰箱工具只記錄數量，不把使用者輸入的食材文字送進 GA4，以避免高基數維度與不必要的原始輸入收集。

下載事件只表示瀏覽器觸發下載。要確認 GA4 入庫，請在[即時報表](https://analytics.google.com/analytics/web/)查看本次事件，並在後續報表依日期核對。[每週彙整與計算口徑](../specs/028-growth/spec.md)分開記錄工作階段與各事件次數。

## Cloudflare Web Analytics

此站以 Worker + Static Assets 部署，`recipe.bloss0m.com` 已由 Cloudflare 邊緣自動注入 Web Analytics beacon。專案原始碼不應再放手動 JS Snippet，否則同一個頁面會送出兩份 RUM 資料。

1. 在 Cloudflare 的 `Analytics & Logs → Web Analytics` 管理 `recipe.bloss0m.com`。
2. 建置產物的原始 HTML 不應包含 `static.cloudflareinsights.com` 或 `data-cf-beacon`。
3. 部署後，正式站 HTML 應只出現一個由 Cloudflare 自動注入、帶有 `integrity` 屬性的 beacon。
4. 在瀏覽器 Network 面板確認只有一組 `/cdn-cgi/rum` POST 請求成功。

Cloudflare Web Analytics 用於核對訪客、熱門頁面與實際效能；GA4 用於分析來源、內容路徑與站內互動。兩者應並行，不以 Worker observability 取代。

## Search Console

1. 確認已有 `https://recipe.bloss0m.com/` URL-prefix property 或 `bloss0m.com` Domain property。
2. 提交 `https://recipe.bloss0m.com/sitemap-index.xml`。
3. 每月記錄曝光、點擊、CTR、索引頁數與 Core Web Vitals。
