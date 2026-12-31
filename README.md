# EnterpriseDemo-TurnoverBI

Employee Turnover Analytics & Small-Cell Protection Reference Prototype | 離職分析與小樣本保護參考原型

- **Live Interactive Sandbox / 互動網頁沙盒：** https://jackylawck.github.io/EnterpriseDemo-TurnoverBI/ （純瀏覽器本地運算・中英雙語切換）
- **Version / 版本：** Prototype `v0.3` · Docs / Schemas / Flow `v1.1.0`
- **Model File / 報表原型：** `TurnoverBI_Demo.pbix`（Power BI Desktop 原型，置於根目錄）
- **Schemas & Flows / 規格與流程：** `schemas/employee-master.schema.json` · `schemas/k5-suppression-rules.schema.json` · `flows/turnover-governance-flow.md` · `flows/refresh-alert-flow.sample.json`（離線參考樣板）
- **Governance & Security / 治理與安全：** `docs/GOVERNANCE_AND_APPLICABILITY.md` · `schemas/governance-applicability.json` · `SECURITY.md`
- **Data Posture / 資料說明：** 僅使用合成示範資料（共 `352` 筆紀錄：`2026-12` 現職快照 `280` 人及 `2025–2026` 離職紀錄 `72` 人），不包含真實員工姓名、個人識別資料、受保護人口統計特徵或公司內部紀錄。
- **License / 授權條款：** MIT（見 `LICENSE`）

---

## Quick Start | 快速開始

1. **Try the interactive sandbox / 線上體驗：** 開啟上方 GitHub Pages 互動沙盒（`index.html`），免登入即可切換 5 個預設情境、模擬 3 個角色、調整門檻 `k` 及試用流失率口徑試算器（全程本地計算，無資料上傳）。
2. **Review schemas, flow & applicability / 檢視規格與適用範圍：** 閱讀 `schemas/employee-master.schema.json`、`schemas/k5-suppression-rules.schema.json`、`flows/turnover-governance-flow.md` 及 `docs/GOVERNANCE_AND_APPLICABILITY.md`，毋須開啟 Power BI 即可了解輸入欄位、分組邏輯與非 AI 範圍界定。
3. **Inspect the `.pbix` prototype / 開啟報表原型：** 以 Power BI Desktop 開啟根目錄的 `TurnoverBI_Demo.pbix`，瀏覽 `1_Executive_Unmasked`、`2_Monthly_Bridge_Exec` 及 `3_Manager_k5_Masked` 三個分頁。
4. **Test role views & observe boundaries / 測試角色檢視：** 於「模型化 → 檢視身分」分別選取 `Role_Executive_Unmasked`、`Role_FieldOps_Manager` 與 `Role_CorpGov_Protected`，觀察資料篩選、小樣本抑制效果，以及同一檔案內切換未遮罩分頁時的跨頁資訊揭露情況（見第 4 節）。

---

## 1. 專案背景與核心價值 | Background & Purpose

### 繁體中文

中小型機構（一般約 100–300 人）整理離職率與部門流動報告時，常依賴人手在 Excel 匯總原始名冊。實務上通常面對三個常見困擾：

1. **流失率分母失真：** 當入職集中於下半年時，以簡單的「(期初人數 + 期末人數) ÷ 2」作分母，容易高估平均人頭並低估實際流失率。本原型建立獨立月份表與 24 個月人頭變動橋，改以 12 個月月均人數計算全年流失率。
2. **小部門資料容易辨識：** 財會、人力資源及內審等部門只有 2–4 位現職同事，若在主管層報表直接列出部門明細或單月離職數，容易間接指向個別員工。本原型在 Power Query 建立分組維度表，將現職低於 5 人的部門合併至同業務單元之受保護組，並於明細表加入主抑制與基礎次級保護。
3. **對賬漂移與權限範圍混淆：** 交叉篩選或切片器常令對賬數字隨點選而縮窄，且報表層視覺遮罩本身不足以取代存取隔離。本原型將全域與可見範圍對賬分開計算，鎖定主管頁對賬卡互動，並如實記錄靜態角色測試期間觀察到的跨頁資訊揭露情況。

### English

Small and mid-sized organizations (typically ~100–300 employees) often compile turnover reports manually from HR spreadsheets. In practice, three recurring issues tend to arise:

1. **Distorted turnover denominators:** When hiring clusters in the second half of a year, a simple `(opening + closing) / 2` average can overstate average headcount and understate turnover. This prototype introduces an unrelated month table and a 24-month headcount bridge to calculate full-year turnover using 12-month average headcount.
2. **Small-team identifiability:** Corporate support teams with 2–4 active staff make individual exits easy to infer if displayed verbatim in manager-facing views. A Power Query reference dimension (`Dim_Dept_k5`) rolls departments below 5 active employees into a business-unit protected group, paired with cell-level suppression.
3. **Reconciliation drift and role boundaries:** Cross-filtering can silently narrow audit cards to a clicked row, and visual masking alone does not establish a security boundary. This prototype separates global and visible-scope reconciliation, locks card interactions on the manager page, and records cross-page disclosure behavior observed during role testing.

---

## 2. 運作流程 | How It Works

完整處理步驟、關係架構與檔案對應見 `flows/turnover-governance-flow.md` (`v1.1.0`)。模型採單向星型關係加獨立時間表設計：

- **`Dim_Dept_k5[Department]` `1 → *` `Employee_Master[Department]`**（單向篩選；關閉雙向套用安全性篩選）。
- **`Dim_Month`** 為獨立日期維度表（24 列，`2025-01` 至 `2026-12`），不與主表連線。

報表內設三個分頁：

1. **`1_Executive_Unmasked`（管理層檢視）：** 顯示原始部門與離職原因分佈、試用期離職指標及 `MECE Audit (Executive Global)` 對賬卡。
2. **`2_Monthly_Bridge_Exec`（月度變動橋與資料品質）：** 呈現 24 個月期初、入職、離職、淨增減、期末人數、月流失率、跨年 3 個月滾動平均，以及兩項資料品質檢查卡（`DQ Row Issues`、`DQ Duplicate ID Groups`）。
3. **`3_Manager_k5_Masked`（部門主管受控檢視）：** 採用合併後部門名稱、隱藏 `總計` 列、只顯示年度／兩年彙總，並關閉兩張明細表對 `MECE Audit (Visible Scope)` 卡片的交叉篩選互動。

*(註：未來導入 Microsoft 365 時的排程刷新與異常通知構想見 `flows/refresh-alert-flow.sample.json`，目前 `connectedToLiveTenant: false`，未接通任何正式租戶。)*

---

## 3. 關鍵數據與計算口徑 | Key Figures & Metric Definitions

### 月度變動橋與流失率（全公司合成資料）

因 `2026` 年下半年入職較集中（`2026-09` 入職 19 人、`2026-10` 入職 15 人），下表列出月均人數口徑與簡單平均口徑的對照：

| 期間 | 期初 → 期末 | 入職 | 離職 | 淨增 | 月均 HC（新口徑） | 簡單平均 HC | 全年總流失率（新） | 舊口徑 | 差異 |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **2025** | `166 → 207` | `69` | `28` | `+41` | `185.5` | `186.5` | **`15.1%`** | `15.0%` | `+0.1 pp` |
| **2026** | `207 → 280` | `117` | `44` | `+73` | `239.5` | `243.5` | **`18.4%`** | `18.1%` | `+0.3 pp` |
| **24 個月總計列** | `166 → 280` | `186` | `72` | `+114` | `212.5` *(24M 平均)* | — | `--` *(留空以免誤用)* | — | — |

- **試用期與按年變化：** 試用期離職（≤180 日）全公司為 **31 人（43.1%）**，前線部門 `Field Operations` 為 **16 人（44.4%）**；離職人數按年變化（`2025 → 2026`）全公司為 `28 → 44 (+57.1%)`，`Field Operations` 為 `14 → 22 (+57.1%)`（`Field Operations` 2025 年月均流失率為 `16.9%`）。
- **高峰與滾動銜接：** 單月離職較高月份為 `2026-03`（8 人，3.7%）與 `2026-11`（8 人，淨減 -4）；3 個月滾動平均於 `2026-05` 達 `5.7`。`2026-01` 滾動平均為 **`1.3`**，反映跨年銜接 `2025-11` 與 `2025-12`。
- **資料品質檢查：** 目前示範檔中 `DQ Row Issues (Visible)` 與 `DQ Duplicate ID Groups (Visible)` 均為 **`0`**。

### `Dim_Dept_k5` 小部門合併結果

11 個原始部門於主管視角整合為 9 組，受保護組如下：

| 原始部門（`Corporate & Governance`） | 現職 HC | 總紀錄 | 隱含離職 | 狀態 | 主管視角顯示名稱 |
| :--- | :---: | :---: | :---: | :--- | :--- |
| `Finance & Accounting` | `4` | `5` | `1` | `Suppressed (<5 Active)` | `Corporate & Governance - Other / Aggregated` |
| `Human Resources` | `3` | `3` | `0` | `Suppressed (<5 Active)` | `Corporate & Governance - Other / Aggregated` |
| `Internal Audit & Risk` | `2` | `2` | `0` | `Suppressed (<5 Active)` | `Corporate & Governance - Other / Aggregated` |
| **小計** | **`9`** | **`10`** | **`1`** | — | **合併為單一組別** |

---

## 4. 角色隔離測試與已知限制 | Role Testing & Known Limitations

### 靜態 RLS 測試結果（`3_Manager_k5_Masked`・未選切片器）

| 角色名稱 | 套用表與 DAX 篩選規則 | 審計卡（`Visible Scope`） | 部門表結果 | 離職原因表結果 |
| :--- | :--- | :--- | :--- | :--- |
| `Role_Executive_Unmasked` | 無篩選 | `PASS (280 / 72)` | 9 組：4 組實數（`36 / 13 / 5 / 5`）＋ 5 組 `<5 (主抑制)` | 7 類：5 類實數（`24 / 13 / 12 / 8 / 7`）＋ 2 類 `<5 (主抑制)` |
| `Role_FieldOps_Manager` | `Dim_Dept_k5`: `[Dept_Manager_View_k5] = "Field Operations"` | `PASS (112 / 36)` | 1 組：`Field Operations`（`112` / `36`） | 7 類：4 類實數（`10 / 6 / 5 / 5`）＋ 3 類 `<5 (主抑制)` |
| `Role_CorpGov_Protected` | `Dim_Dept_k5`: `[Dept_Manager_View_k5] = "Corporate & Governance - Other / Aggregated"` | `PASS (9 / <5)` | 1 組：受保護合併組（`9` / `<5 (主抑制)`） | 1 類：`Workload & Site Pressure`（`<5 (主抑制)`） |

*(註：在編輯模式下點選 `Corporate & Governance - Other / Aggregated` 時，右側原因表聯動篩選，而審計卡維持 `PASS (280 / 72)`。)*

### 跨頁資訊揭露觀察（Cross-Page Disclosure Observations）

報表層級的視覺遮罩本身不足以構成存取邊界。在同一 `.pbix` 檔內保留未遮罩頁面時，測試期間觀察到兩個具體例子（可於線上沙盒切換「情境 5」體驗）：

1. **`Role_CorpGov_Protected`：** 於第 3 頁只見受保護組現職 `9` 人與 `<5 (主抑制)`；切換至第 1 頁與第 2 頁後，可從原始圖表與單月橋看出 `Finance & Accounting` 有 `1` 名 `Salaried Staff` 於 `2026-11` 因 `Workload & Site Pressure` 離職（當月流失率 `10.5%`、2026 全年率 `11.4%`）。
2. **`Role_FieldOps_Manager`：** 於第 3 頁有 3 類離職原因顯示為 `<5 (主抑制)`；切換至第 1 頁後，環圈圖顯示該 3 類的實際筆數（`Personal / Relocation: 4`、`Management & Communication: 3`、`Performance / Probation Fail: 3`）及試用期離職數 `16` 人（`44.4%`）。

因此在實際部署時，不建議將未遮罩頁面與受控主管頁面置於同一個對外開放的報表或 App 內。

### 其他已知限制與口徑假設

- **期初人數假設：** `2025-01-01` 期初 `166` 人假設輸入表涵蓋該日所有在職者及 `2025–2026` 離職紀錄（一人一列、無重聘）；缺少 `2019–2024` 歷史離職紀錄不影響 `166`，但不適合用以推算更早年份的歷史人數。部門層級月度橋因無內部調職紀錄，僅供趨勢參考。
- **`Avg HC (Monthly Avg)` 總計列：** 未選年份時總計列為 24 個月平均（`212.5`），不宜當作單一年份流失率分母。
- **`DQ` 檢查與時間篩選：** `DQ` 卡片刻意忽略 `Exit Year` 切片器以減少漏報跨年重複編號；因 `Dim_Month` 獨立未連線，`DQ` 卡片亦不會隨 `Dim_Month[Year]` 變動（但仍受當前 RLS 角色範圍約束）。
- **次級保護與區間收窄：** 現有邏輯只在「恰好 1 個主抑制格」時遮蔽最小可見格，並列最小值時僅按字母順序遮蔽其中一格。即使隱藏總計列可減少單表直接相減，若閱讀者另有管道取得總數，仍可能出現區間收窄（interval disclosure）、多細格重組或跨期差分推測。
- **`Dim_Dept_k5` 維護提醒：** `Dept_Active_HC` 屬靜態快照分類屬性，動態人數仍需使用 `[Active Headcount]` 量值。若未來不同業務單元出現同名部門，建議改用複合鍵（`Business_Unit & "|" & Department`）並在上游統一清理前後空格。
- **量值命名與 `REMOVEFILTERS`：** DAX 量值名稱避免包含 `=` 號，以免編輯列截斷公式；Power BI 中 `REMOVEFILTERS` 一般不會繞過底層 RLS，`MECE Audit (Executive Global)` 僅反映當前角色的可見範圍。
- **靜態互動沙盒邊界：** `index.html` 採 `default-src 'none'` / `connect-src 'none'` CSP、零 Cookie／瀏覽器儲存、深層凍結字典與 `textContent` 安全 DOM 操作，並於匯出 CSV 時轉義危險開頭字元（含前導空白情況）；惟 GitHub Pages 不支援自訂 HTTP 回應標頭（例如 `frame-ancestors`），如於企業內網自行代管應在反向代理層補齊。

---

## 5. 治理範圍與正式環境差異 | Governance Scope & Production Considerations

本專案屬無 AI、純合成資料的確定性示範原型，並非已認證之管理體系；詳細判定與重評觸發條件見 `docs/GOVERNANCE_AND_APPLICABILITY.md` 及 `schemas/governance-applicability.json` (`v1.1.0`)。

| 項目 | 現況判定／`v0.3` 原型 | 正式環境常見考量 |
| :--- | :--- | :--- |
| **EU AI Act / 國家網信辦 AI 規定 / `ISO/IEC 42001:2023`** | `NOT_APPLICABLE`（無 AI、ML 或 LLM 元件） | 僅於未來導入預測模型或 Copilot 代理時須重評 |
| **反歧視及僱傭平等法例** | `NOT_APPLICABLE`（14 欄無受保護人口統計特徵） | 若未來增加性別／年齡等切片，須同步檢視合法目的與門檻 |
| **香港 PDPO (Cap. 486) / EU GDPR / 內地 PIPL & DSL** | `CONDITIONAL_ON_REAL_DATA`（公開示範僅含合成資料） | 接入真實或跨境員工名冊前，通常須由法務／私隱人員覆核 |
| **`ISO/IEC 27001:2022` / `ISO/IEC 27701:2025`** | `DESIGN_REFERENCE_ONLY`（非認證聲明） | 僅借鑑最小權限、職責分離、限制匯出與異常紀錄等常見主題 |
| **報表分發與權限模型** | 單一 `.pbix` 內含 3 頁與 3 個靜態角色 | 建議分拆管理層與主管獨立語意模型／App，並配合 Entra ID 群組實作動態 RLS |
| **自動化與例外紀錄** | 離線檢視（參考 `flows/refresh-alert-flow.sample.json`） | 排程刷新、摘要異常通知、獨立審計區與小樣本例外審批流程 |

---

## 6. 專案目錄 | Repository Structure

```text
EnterpriseDemo-TurnoverBI/
├── assets/
│   ├── css/
│   │   └── style.css                        # 零內聯樣式表與離散進度條類別
│   └── js/
│       ├── app.js                           # 互動沙盒、試算器與安全 DOM 渲染
│       ├── i18n.js                          # 中英雙語字典與已核實合成統計數據
│       └── rule-engine.js                   # k 抑制、變動橋計算與 CSV 公式防護
├── docs/
│   └── GOVERNANCE_AND_APPLICABILITY.md      # v1.1.0 雙語適用性說明與重評條件
├── flows/
│   ├── refresh-alert-flow.sample.json       # 未來 M365 異常通知樣板（未接通）
│   └── turnover-governance-flow.md          # v1.1.0 資料流與揭露控制 5 步說明
├── schemas/
│   ├── employee-master.schema.json          # 14 欄員工快照輸入契約
│   ├── governance-applicability.json        # v1.1.0 機器可讀法規與標準清單
│   └── k5-suppression-rules.schema.json     # k=5 合併、抑制規則與已知限制結構
├── index.html                               # GitHub Pages 靜態互動沙盒
├── LICENSE                                  # MIT License
├── README.md                                # 本說明文件
├── SECURITY.md                              # 安全政策、禁上傳聲明與通報渠道
└── TurnoverBI_Demo.pbix                     # Power BI Desktop v0.3 原型檔
```

*(註：為保持公開儲存庫簡潔，未收錄靜態桌面截圖；可直接檢視 `TurnoverBI_Demo.pbix` 或上方線上互動沙盒。)*

---

## 7. 授權與免責聲明 | License & Disclaimer

本專案採用 [MIT License](LICENSE)。所有報表原型、互動沙盒、結構規格與流程樣板均基於合成資料建構，僅供學習、架構討論與概念驗證之用，不構成法律意見、私隱審計結論、資安認證或正式上線建議。切勿透過公開 Issue 或 PR 上傳真實員工資料；安全疑慮請依 `SECURITY.md` 使用私密通報渠道。

Licensed under the [MIT License](LICENSE). All materials use synthetic data for educational, architectural discussion, and proof-of-concept purposes only, and do not constitute legal advice, privacy audit conclusions, security certifications, or production recommendations. Do not submit real employee data via public issues or pull requests; see `SECURITY.md` for private reporting instructions.
