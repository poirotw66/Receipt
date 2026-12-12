# Spec-021｜小鍋快炒試點

對應 PRD-007。目標 URL 為 /guides/stir-fry-moisture/ 與下列 /recipes/{slug}/。

| slug | 待試做記錄 |
| --- | --- |
| garlic-tomato-tofu-eggs | 番茄重量、收汁時間、豆腐破碎程度 |
| high-protein-egg-white-stirfry | 蛋白重量、瓜丁尺寸、盛盤積水 |
| bento-stir-fried-cabbage | 鍋徑、分批重量、實際加水量與復熱口感 |

驗收條件：指南在 sitemap 且雙向連結。無 JS 可查 2～4 份總量，原始一份步驟與 Recipe JSON-LD 一致。其他語系及非試點頁維持原功能。未配置廣告時無發布者設定提示。執行 npm run build、npm test、npm run typecheck。

## 編輯複查

[繁中重複提示與問答清單](review-queue.md) 收錄 105 篇待核對頁。另有六篇已移除錯置的冷飯／麵條建議，分別為便當滷蛋豆腐、高麗菜菇菇炊飯、電鍋豆腐蛋便當菜、蒜香蛋炒高麗菜便當菜、洋蔥紅蘿蔔炒蛋便當菜與季節鮮蔬沙拉碗。這六篇有修改，不可作為未修改對照組。

這次試點為繁中，舊翻譯的做法可能不同（例如小黃瓜與蛋白的下鍋次序）。試做確定後再同步各語版。份量換算僅用於已核對的三篇，新增前須檢查單位、食材名中的數量及非數字用量。

蛋料理與復熱說明參考 [FDA 蛋品安全指南](https://www.fda.gov/food/buy-store-serve-safe-food/what-you-need-know-about-egg-safety) 和 [USDA 剩食保存與復熱指引](https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/leftovers-and-food-safety)。

## 延伸指南

[執行紀錄與驗收狀態](rollout.md) 追蹤豆腐指南、五餐菜單、首頁入口、冰箱與 GA4。首批三道的份量工具保持原範圍。三篇指南皆只提供繁中，依 src/data/kitchen-guides.json 決定首頁、食譜內鏈及 Sitemap。

## 上線追蹤
2026-12-12 正式發布並匯出 GSC 報表，見[上線紀錄](search-baseline.md)。候選對照頁已核對收錄狀態，曝光資料不足，尚未固定配對。原始匯出不入版控。試做與 T+7/28/56/90 追蹤待完成。
