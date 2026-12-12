# PRD-007 繁中食譜複查

[第二批 39 篇修訂及複查](#batch39)

## 第一批嚴重問題

本批未發現需列為 Critical 的項目。這是文字審查，未實際測量火候、時間、營養或口感。

## 修訂後複查

本批 15 篇文字複查結果為 Pass 15、Warning 0、Critical 0。逐篇核對份數、用量、實作順序、補救方式及保存說明。4 篇移除不符總耗時的「10 分鐘料理」分類。12 篇提供食安參考。實際鍋具、火力、食材重量與營養值仍待試做和量測，沒有試吃或試做背書。

第一批完成時，全庫執行 `npm run recipe-review:precheck`，289 篇中 39 篇仍有機械警告，本批 15 篇均無機械警告。各篇 JSON 的 `issues` 表示本次尚未解決的項目，`initial_issues` 保留初審問題。

| 食譜與報告 | 狀態 | 修訂重點 |
| --- | --- | --- |
| [bento-braised-tofu-egg](reports/bento-braised-tofu-egg.json) | Pass | 分開煮蛋水與滷汁用水，確認蛋黃凝固，改用小鍋加熱切半的蛋。 |
| [bento-stir-fried-cabbage](reports/bento-stir-fried-cabbage.json) | Pass | 用厚梗脆度決定是否省略燜煮，葉熟梗硬時先夾出葉片。 |
| [budget-cabbage-noodle-soup](reports/budget-cabbage-noodle-soup.json) | Pass | 先煮厚梗，麵快熟才放薄葉。加計升溫時間，估計總需 21 分鐘。 |
| [cabbage-mushroom-rice](reports/cabbage-mushroom-rice.json) | Pass | 分列內外鍋水和 3 份分裝法。燜飯計入總時間 43 分鐘，補充濕飯與硬米心的不同補救。 |
| [cajun-fries](reports/cajun-fries.json) | Pass | 改用厚底深鍋，兩次油炸均分批。補上薯心檢查和氣炸分批時間。 |
| [clearout-tofu-veggie-soup](reports/clearout-tofu-veggie-soup.json) | Pass | 按蔬菜種類調整下鍋時機，紅蘿蔔可穿透後才下豆腐。 |
| [electricpot-tofu-egg-bento-side](reports/electricpot-tofu-egg-bento-side.json) | Pass | 先調蛋液再拌豆腐，區分滲水與未熟，補上續蒸方法。 |
| [fridge-bottom-soup-noodles](reports/fridge-bottom-soup-noodles.json) | Pass | 淋蛋時機提前至麵快熟，麵熟時可先撈出，調味分次進行。 |
| [garlic-beef-cabbage-stirfry](reports/garlic-beef-cabbage-stirfry.json) | Pass | 統一改切薄片，分開生熟器具。改在炒菜時才下蒜末，避免兩輪受熱。 |
| [garlic-egg-cabbage-bento-side](reports/garlic-egg-cabbage-bento-side.json) | Pass | 先炒梗後炒葉，舀去菜汁再加蛋。分列炒菜及煎蛋用油。 |
| [garlic-mushroom-tofu-rice-bowl](reports/garlic-mushroom-tofu-rice-bowl.json) | Pass | 註明白飯已煮好。分配炒菇與煎豆腐的用油，菇汁留作調整蒜香醬汁。 |
| [garlic-tomato-tofu-eggs](reports/garlic-tomato-tofu-eggs.json) | Pass | 添加番茄偏乾時的做法，區分番茄出水和鍋底缺汁。 |
| [high-protein-egg-white-stirfry](reports/high-protein-egg-white-stirfry.json) | Pass | 補充蛋白攪散程度和厚薄不均時的處理，選配與示意圖對齊。 |
| [onion-carrot-egg-bento-side](reports/onion-carrot-egg-bento-side.json) | Pass | 按粗細分段炒紅蘿蔔和洋蔥，紅蘿蔔仍硬時先移出洋蔥。 |
| [seasonal-greens-salad-bowl](reports/seasonal-greens-salad-bowl.json) | Pass | 避免生菜變成必需品，分次淋油醋醬，補上碗底積水時的處理。 |

## 食安核對依據

蛋料理與剩菜中心溫度依 [FoodSafety.gov 溫度表](https://www.foodsafety.gov/food-safety-charts/safe-minimum-internal-temperatures)，分裝依 [USDA 熟食處理說明](https://ask.fsis.usda.gov/article/How-do-I-handle-leftovers-safely/)。牛肉分切及加熱參照[衛福部食品衛生原則](https://www.mohw.gov.tw/cp-3160-25243-1.html)。米飯冷卻參照[英國食品標準局米飯指引](https://www.food.gov.uk/sites/default/files/media/document/sfbb-chinese-05-cooking-04-rice_0.pdf)。油鍋容量及食材乾燥參照[大曼徹斯特消防救援局油炸說明](https://manchesterfire.gov.uk/your-safety/home-fire-safety/cooking-safety/deep-frying-with-oil/)。

## 本批初審結果

僅審查相對 64084ba 改過的 15 篇。Pass 5 篇、Warning 10 篇、Critical 0 篇。先處理豆腐蔬菜清湯耗時、沙拉碗缺料和蒸蛋用水，再核對替代調味和便當問答。下表記錄編輯前的判斷，最新結果見上方複查表。

全庫另做 289 篇機械檢查。修正 Windows 換行、選配清單與同義詞後，食材、調味料及步驟數量均已與 YAML 解析值比對。全庫 39 篇機械警告與本批 10 篇語意問題分開計算。

| 食譜與報告 | 狀態 | 判斷依據 |
| --- | --- | --- |
| [bento-braised-tofu-egg](reports/bento-braised-tofu-egg.json) | Warning | 前言說滷汁可重複使用，但步驟沒有交代如何處理剩汁。 |
| [bento-stir-fried-cabbage](reports/bento-stir-fried-cabbage.json) | Pass | 原稿未見明顯衝突，待試做。 |
| [budget-cabbage-noodle-soup](reports/budget-cabbage-noodle-soup.json) | Warning | 提示建議先留一半醬油，步驟卻一次加完兩大匙。 |
| [cabbage-mushroom-rice](reports/cabbage-mushroom-rice.json) | Warning | 炊飯已將菜和米一起加熱，提前備料問答卻要求煮好後分開。 |
| [cajun-fries](reports/cajun-fries.json) | Warning | 設備列平底鍋或氣炸鍋，主步驟是兩次油炸，氣炸提示沒有交代哪些步驟要換掉。 |
| [clearout-tofu-veggie-soup](reports/clearout-tofu-veggie-soup.json) | Warning | 拌炒 2 分鐘、燜煮 8 分鐘及續煮 3 分鐘已達 13 分鐘，超過標示的 12 分鐘，尚未計入煮滾時間。 |
| [electricpot-tofu-egg-bento-side](reports/electricpot-tofu-egg-bento-side.json) | Warning | 蛋液中要加兩大匙冷水，備料欄漏列。提前準備問答提及本菜沒有的主食。 |
| [fridge-bottom-soup-noodles](reports/fridge-bottom-soup-noodles.json) | Warning | 泡麵替代法沒有說清楚調味包與原配方兩大匙醬油是否並用。 |
| [garlic-beef-cabbage-stirfry](reports/garlic-beef-cabbage-stirfry.json) | Pass | 原稿未見明顯衝突，待試做。 |
| [garlic-egg-cabbage-bento-side](reports/garlic-egg-cabbage-bento-side.json) | Warning | 提前準備問答說明主食與配料混合，這道菜只有高麗菜與蛋。 |
| [garlic-mushroom-tofu-rice-bowl](reports/garlic-mushroom-tofu-rice-bowl.json) | Pass | 原稿未見明顯衝突，待試做。 |
| [garlic-tomato-tofu-eggs](reports/garlic-tomato-tofu-eggs.json) | Pass | 原稿未見明顯衝突，待試做。 |
| [high-protein-egg-white-stirfry](reports/high-protein-egg-white-stirfry.json) | Pass | 原稿未見明顯衝突，待試做。 |
| [onion-carrot-egg-bento-side](reports/onion-carrot-egg-bento-side.json) | Warning | 提前準備問答要求主食分開保存，和炒蛋配菜不相符。 |
| [seasonal-greens-salad-bowl](reports/seasonal-greens-salad-bowl.json) | Warning | 第一步使用生菜但清單沒有份量，提前準備問答還要求加熱拌合。油醋比例正文為二比一，問答為三比一。 |

<a id="batch39"></a>

## 第二批 39 篇繁中食譜

### 嚴重問題

複查後未列待處理的嚴重項目。這是文字校閱，未實際試煮或量測營養，未同步改寫翻譯。

### 初審與複查

初審 39 篇共有 44 筆警告。25 篇原警告僅來自黑胡椒碎或白芝麻的複合詞比對。其餘 14 篇包含步驟漏寫、名稱不同或清單缺項。即使只有誤報也逐篇複查用量、步驟順序、時間、廚具、問答與保存。

修後逐篇報告為 Pass 39、Warning 0、Critical 0。23 篇調整總時長，38 篇附參考來源。血腥瑪麗辣味飯、唐揚雞麵、海陸飯、培根長管麵、烏斯特肉醬歐姆蕾及芝麻雞蓋飯的舊營養值缺少依據或不再適合新用量，已移除。全庫 289 篇機械預檢通過，這不代表全庫皆已完成同等深度的文字審查。

預檢要求這類複合詞同時出現在清單與步驟，另測試漏列仍會告警。單篇檢查不再覆寫全庫清單。情境驗證改為同時讀取兩種 YAML 縮排，補上既有的平日快速料理與單人料理別名。

| 食譜與報告 | 修後狀態 | 原估 → 新估（分鐘） | 修改重點 |
| --- | --- | ---: | --- |
| [氣炸鮭魚青花菜](reports/air-fryer-salmon-broccoli.json) | Pass | 20 → 23 | 補黑胡椒選配，將預熱計入 23 分鐘，用最厚處中心 63°C 判斷，分開處理先熟的魚與菜。 |
| [紅蘿蔔牛肉湯](reports/beef-carrot-soup.json) | Pass | 50 → 82 | 補上黑胡椒，選小塊牛腩，以肉的軟度決定何時放蔬菜，總時間改估 82 分鐘。 |
| [番茄牛肉麵](reports/beef-tomato-noodles.json) | Pass | 30 | 列黑胡椒、第二口鍋與溫度計，分鍋煮麵和湯，按牛肉厚度確認熟度並靜置。 |
| [省錢豆腐蓋飯](reports/budget-tofu-rice-bowl.json) | Pass | 16 | 保留白芝麻，改用一大匙醬油兌水，補上防黏、收汁與裝飯時機，移除無依據的價格保證。 |
| [鮪魚罐頭飯](reports/canned-tuna-rice-bowl.json) | Pass | 8 | 保留白芝麻，改用不沾鍋煎全熟蛋，區分水浸和油浸罐頭，說明 8 分鐘從備好熱飯起算。 |
| [韓式牛肉年糕高麗菜捲](reports/dh-bbq-wrap.json) | Pass | 45 | 註明白糖用於醃肉，先煮軟年糕再煎牛肉，將高麗菜去厚梗、折邊與封口拆清楚。 |
| [雙醬韓式炸雞](reports/dh-korean-fried-chicken-combo.json) | Pass | 70 | 列出清水、醬油與芝麻油分配量，補油溫計與各批雞塊測溫說明，區分兩醬濃度。 |
| [韓式冬粉豆腐皮捲](reports/dh-korean-vermicelli-tofu-roll.json) | Pass | 40 | 指定新鮮豆腐皮，紅蘿蔔先切絲，補足蔬菜份量和四張皮的分餡、定型及破皮補救。 |
| [高蛋白豆腐排](reports/high-protein-tofu-steak-plate.json) | Pass | 22 → 33 | 壓水統一為 15 分鐘，另計川燙與煎製時間，保留白芝麻並說明照燒汁焦化前的停火時機。 |
| [快速泡菜炒飯](reports/quick-kimchi-fried-rice.json) | Pass | 13 → 10 | 以現成飯和切碎泡菜估備料 3 分鐘、快炒 7 分鐘，保留白芝麻，補冷飯保存與復熱判準。 |
| [酪梨培根開放三明治](reports/sf-avocado-bacon-open-toast.json) | Pass | 32 → 38 | 改用果肉彈性選酪梨，寫明每片培根份量、瀝蛋方式和海鹽上限。 |
| [酪梨香腸丹麥三明治](reports/sf-avocado-local-sausage-danish-open.json) | Pass | 32 → 43 | 先煎香腸再分切，補上探針插法，統一烤麵包時間與兩份的海鹽用量。 |
| [酪梨燻鮭魚開放三明治](reports/sf-avocado-smoked-salmon-open-toast.json) | Pass | 32 | 註明即食熱燻鮭魚和酸豆的分配、海鹽上限及高風險族群替代選擇，移除多餘鍋具。 |
| [焗豬排奶油飯](reports/sf-baked-thick-cut-pork-cream-rice.json) | Pass | 53 | 區分厚切豬排與整盤焗飯的熟度，補上海鹽分配、飯底含水判斷及熟飯保存方式。 |
| [血腥瑪麗辣味飯](reports/sf-bloody-mary-spicy-rice.json) | Pass | 36 | 設定熱水上限、說明離火加酒和無酒版本，保留黑胡椒碎全名，撤下無法核實的營養估值。 |
| [起司香腸奶油麵](reports/sf-cheesy-local-sausage-cream-pasta.json) | Pass | 36 → 46 | 香腸整條煎熟再切片，補齊溫度計和煮麵順序，白醬與起司分開加熱。 |
| [經典牛肉奶油炒菇班尼蛋](reports/sf-classic-beef-mushroom-eggs-benedict.json) | Pass | 38 → 55 | 補上整塊牛肉測溫與靜置、全熟水波蛋和殺菌蛋黃要求，將奶油分給歐包、炒菇和荷蘭醬。 |
| [經典青醬鮮蝦麵](reports/sf-classic-pesto-shrimp-pasta.json) | Pass | 36 → 40 | 先用麵水煮開鍋底蝦汁，麵熟後關火拌青醬，蝦仁最後回鍋，明列淨重。 |
| [番茄奶油雞蝦義大利麵](reports/sf-dawn-shrimp-chicken-linguine.json) | Pass | 30 → 39 | 明列海鹽上限、雞蝦分開處理和測溫工具，採降火分次拌入鮮奶油。 |
| [厚烤奶油火腿三明治](reports/sf-griddled-butter-ham-sandwich.json) | Pass | 33 → 50 | 先烤小薯塊再煎麵包與內餡，量化奶油，分配每份火腿與起司。 |
| [家鄉肉醬長管麵佐老媽肉丸](reports/sf-homestyle-meat-sauce-penne-with-meatballs.json) | Pass | 36 → 43 | 先處理肉丸再炒洋蔥蒜末，明列生熟分流及醬汁收稠判斷。 |
| [蕈菇奶起司歐姆蕾](reports/sf-mushroom-cheese-omelette.json) | Pass | 38 | 從切片蘑菇開始炒，列明鮮奶油、油脂分配和蛋液中心熟度。 |
| [丹麥酥皮蕈菇水波蛋馬鈴薯早午餐盤](reports/sf-orange-danish-mushroom-poached-potato.json) | Pass | 40 | 改用已烤熟酥皮，薯丁先加水煮再加油煎，減少海鹽並分配調味。 |
| [橙香丹麥舒肥牛排荷包蛋早午餐盤](reports/sf-orange-danish-sous-vide-steak.json) | Pass | 38 → 45 | 改成先回熱熟薯塊，擦乾牛排再煎，肉到組盤前才逆紋切片。 |
| [橙香丹麥舒肥雞荷包蛋早午餐盤](reports/sf-orange-danish-sunny-sous-vide-chicken.json) | Pass | 38 → 45 | 指定熟薯塊，雞肉依包裝整塊回熱，按厚度斜切分盤，蜂蜜芥末留到最後。 |
| [燻牛肉水波蛋丹麥開放三明治](reports/sf-poached-egg-smoked-beef-danish-open.json) | Pass | 32 → 38 | 省去奶油，列出白醋，分開下蛋煮到全熟，補上燻牛肉加熱和麵包防潮。 |
| [金黃流沙海鮮披薩](reports/sf-salted-egg-seafood-pizza.json) | Pass | 38 | 指定熟餅皮和蝦仁用量，統一烤溫、餅底判斷、蝦肉熟度與九層塔加入時機。 |
| [費氏鮮蝦長管麵](reports/sf-second-floor-fiesta-shrimp-penne.json) | Pass | 36 → 40 | 熟蝦先盛出，小火調奶油醬後先拌麵，最後才拌回蝦仁並補充濃度調整。 |
| [台胃口水雞奶油炒菇班尼蛋](reports/sf-sichuan-chicken-mushroom-eggs-benedict.json) | Pass | 38 → 50 | 明列全熟口水雞、復熱溫度、蛋醬用巴氏殺菌蛋黃，統一辣椒與鹽用量。 |
| [燻鮭魚奶油炒菇班尼蛋](reports/sf-smoked-salmon-mushroom-eggs-benedict.json) | Pass | 38 → 50 | 明列燻鮭冷藏與高風險族群替換方式，訂正歐包組裝時機、蛋黃選擇與鹹度。 |
| [香爆椒麻唐揚雞麵](reports/sf-spicy-pepper-karaage-pasta.json) | Pass | 36 | 補上花椒粉的用量和離火時機，改用一人份乾麵，分開盛雞塊，刪除與正文不符的醬油醋配方。 |
| [西班牙辣炒海陸飯](reports/sf-spicy-spanish-surf-and-turf-rice.json) | Pass | 36 → 43 | 改用全熟香腸與熱熟飯，縮減單人配料及高湯，分開蒸蛤蜊和煎蝦，補上濕飯收汁判斷。 |
| [辣茄汁香煸培根長管麵](reports/sf-spicy-tomato-bacon-penne.json) | Pass | 36 | 釐清單人乾麵重量、煸培根留油量與兩次放起司的時機，統一問答中的鹽量和煮麵時間。 |
| [總匯奶起司歐姆蕾](reports/sf-supreme-cheese-omelette.json) | Pass | 38 → 45 | 補齊馬鈴薯從生切到煎脆的做法，去掉未列奶油，減少包入蛋皮的餡量並補蛋心熟度。 |
| [松露蕈菇奶油麵](reports/sf-truffle-mushroom-cream-pasta.json) | Pass | 36 | 補列蒜頭，統一用同一口鍋煎菇和調醬，補上鮮奶油油水分離時的處理。 |
| [酒香蒜味蛤蜊墨魚麵](reports/sf-white-wine-garlic-clam-squid-ink-pasta.json) | Pass | 36 → 43 | 改用已吐沙蛤蜊，說明蒸氣與開殼判斷，統一拌麵用水和回鍋時機。 |
| [烏斯特肉醬歐姆蕾](reports/sf-worcester-meat-sauce-omelette.json) | Pass | 38 → 42 | 明確指定熟肉醬、熟薯和一人份麵包，分開調味與留餡，避免餡料溢出和生熟混淆。 |
| [芝麻雞蓋飯](reports/solo-sesame-chicken-rice.json) | Pass | 22 → 27 | 把切配與冷藏醃漬分開計時，調低單人醬油量，補上雞肉熟度、醃汁處置和飯菜復熱。 |
| [麻油拌水蓮](reports/water-lily-stem-sesame-toss.json) | Pass | 10 | 統一汆燙時間和鹽的用途，移除快炒提示，補上粗細梗處理及瀝水方法。 |

### 部署與驗收

2026-12-12 台北時間 07:43，Cloudflare 版本 `1c4ae9de-29ab-4cbb-b6bb-ba6420923047` 承接全部流量。前版 `a0bdcc6d-e5b1-46c3-bfbb-a7f6f8e184b5`。

- 建置、npm test、型別檢查通過。型別檢查 41 個提示。1,452 個 HTML 無失效站內連結，網站地圖 786 個網址。
- Astro 增量建置對本批 39 個 ID 提醒重複。核對繁中來源檔共 289 個不同 ID，建置及正式站逐頁驗證本批 39 個網址、261 個步驟、用量、時間、問答、保存及提示，並核對正式站一週菜單與冰箱工具資料。
- PRD-007 七個優先網址與工具入口的公開檢查通過。這批是既有頁面修訂，沒有重複送出索引申請，也未取得新的收錄成效。


## 快手料理與甜點的繁中內容複核

本批 7 篇。通過 5 篇、注意 2 篇、嚴重 0 篇。兩篇既有試做警告保留，未變更索引政策。

| 食譜 | 狀態 | 本輪修訂 |
| --- | --- | --- |
| [canned-tuna-rice-bowl](reports/canned-tuna-rice-bowl.json) | 通過 | 明列熱飯與鮪魚瀝乾重量，說明美乃滋分次加的判斷。 |
| [scallion-egg-rice](reports/scallion-egg-rice.json) | 通過 | 統一先淋醬油再回鍋炒蛋，補上蔥白爆香前的準備。 |
| [seasonal-greens-salad-bowl](reports/seasonal-greens-salad-bowl.json) | 通過 | 補上小碗和刨絲器，說明番茄最後拌入的原因。 |
| [water-lily-stem-garlic-stirfry](reports/water-lily-stem-garlic-stirfry.json) | 通過 | 補上小鍋分批時如何分配油、蒜和鹽。 |
| [water-lily-stem-sesame-toss](reports/water-lily-stem-sesame-toss.json) | 通過 | 註明預備熱水，冷水煮滾另計。 |
| [sf-brownie-ice-cream](reports/sf-brownie-ice-cream.json) | 注意 | 統一回烤時間，說明預熱另計，實際回烤時間仍待試做。 |
| [sf-tropical-yogurt-bowl](reports/sf-tropical-yogurt-bowl.json) | 注意 | 刪除問答中的奇異果和奇亞籽，補上水果重量，時間與口感仍待試做。 |
