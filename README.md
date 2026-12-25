# 晉升計畫

把喝水、運動、深度學習等好習慣變成等級成長的手機網頁 App。可加入主畫面、可離線使用，紀錄只存在使用者的手機。

- `js/data.js`：活動、難度、經驗值、等級、飲水與熱量消耗的估算係數，調整數值改這裡
- `js/app.js`：行動、紀錄（看某一天、補記）、趨勢（看一段期間、和前期比較）、檔案的畫面與規則
- `js/ledger.js`：記帳（項目、細項、報表、固定收支、預算、外幣、CSV），操作流程參考「簡單記帳」
- `css/app.css`：外觀
- `sw.js`：離線支援。新增檔案時要加進 `FILES`，並把 `CACHE` 編號加一
- `node scripts/serve.js . 8830`：本機預覽
- `node tests/logic.js`：規則測試
- `node scripts/make-icons.js`：重新產生 App 圖示

數字與英文字型為 Bender（Jovanny Lemonad），授權見 `fonts/LICENSE.txt`。
