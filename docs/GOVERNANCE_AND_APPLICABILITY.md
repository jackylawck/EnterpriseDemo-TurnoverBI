# Governance & Regulatory Applicability Statement
# 治理範圍與法規適用性說明

- **Repository / 儲存庫：** `EnterpriseDemo-TurnoverBI`
- **Document Version / 文件版本：** `1.1.0`
- **Prototype Version / 原型版本：** `v0.3` (`v0.3-poc`)
- **Live Sandbox / 互動沙盒：** `https://jackylawck.github.io/EnterpriseDemo-TurnoverBI/`
- **Artifact / 報表檔案：** `TurnoverBI_Demo.pbix`
- **Machine-Readable Companion / 對應規格檔：** `schemas/governance-applicability.json` (`v1.1.0`)
- **Review Date / 檢視日期：** `2026-12-31`

> **範圍聲明｜Scope Statement：** 本文件依據儲存庫現有檔案（根目錄 `TurnoverBI_Demo.pbix`、14 欄輸入結構、純合成資料狀態及靜態互動頁）撰寫，僅供範圍界定、架構討論與概念驗證之用，**不構成法律意見、正式合規認證或獨立審計結論**。
> This statement reflects current repository artifacts (root-level `TurnoverBI_Demo.pbix`, 14-column input schema, synthetic-data posture, and static interactive page). It is provided for scoping and discussion purposes only and **does not constitute legal advice, formal compliance certification, or an independent audit opinion**.

---

## 1. 專案技術與資料特徵 | Project Characteristics

### 繁體中文

在評估任何法規或管理標準前，須先界定本原型**實際包含**與**不包含**的內容：

- **處理邏輯（無 AI 元件）：** 僅採用確定性 Power Query M 語言、DAX 度量公式、靜態資料列層級安全性（RLS）與前端固定 JavaScript 規則，**不包含**機器學習模型、離職風險預測、生成式 AI / LLM、Copilot 代理或自動化僱傭決策輸出。
- **資料性質（純合成資料）：** 輸入結構共 `352` 筆模擬紀錄（`2026-12` 現職快照 `280` 人及 `2025–2026` 離職紀錄 `72` 人；`11` 個原始部門整合為 `9` 個主管視角組別），不包含真實員工姓名、聯絡方式、薪酬數字或其他個人識別資料，亦不含性別、年齡、種族、殘疾、家庭崗位或宗教等受保護人口統計欄位（見 `schemas/employee-master.schema.json`）。
- **部署與網頁型態：** 由本機 Power BI Desktop `.pbix` 原型與 GitHub Pages 靜態互動沙盒（`index.html`）組成，尚未接通實際 Microsoft 365 租戶、Power Automate 流程或企業 HRIS（`flows/refresh-alert-flow.sample.json` 僅屬參考樣板）。靜態互動頁採 `default-src 'none'`／`connect-src 'none'` 嚴格 CSP，不使用 Cookie 或瀏覽器儲存；惟 GitHub Pages 不支援自訂 HTTP 回應標頭（如 `frame-ancestors`）。
- **已知展示邊界：** 為保持儲存庫簡潔，未收錄靜態桌面截圖（`docs/screenshots/`），改以 `TurnoverBI_Demo.pbix` 及線上互動沙盒供直接檢視。因示範檔將未遮罩頁面（第 1–2 頁）與受控主管頁面（第 3 頁）置於同一 `.pbix` 內作比較測試，跨頁資訊揭露情況已如實記錄於 `README.md` 第 4 節與 `SECURITY.md`。

### English

Before mapping laws or standards, the actual scope of this prototype must be distinguished from features not present:

- **Deterministic logic (no AI):** Built solely with deterministic Power Query M, DAX measures, static Row-Level Security (RLS), and fixed client-side JavaScript rules. It **does not include** machine-learning models, predictive attrition scoring, generative AI/LLMs, Copilot agents, or automated employment decision-making.
- **Synthetic data only:** Contains `352` synthetic records (`280` active snapshot rows for `2026-12` and `72` separation rows across `2025–2026`; `11` raw departments rolled up to `9` manager-facing groups), with no real names, contact details, pay records, personal identifiers, or protected demographic fields such as sex, age, race, disability, family status, or religion (see `schemas/employee-master.schema.json`).
- **Deployment & sandbox posture:** Consists of a local Power BI Desktop `.pbix` prototype and a static GitHub Pages interactive sandbox (`index.html`), with no connection to a live Microsoft 365 tenant, Power Automate environment, or HRIS (`flows/refresh-alert-flow.sample.json` is a reference template only). The sandbox enforces a strict `default-src 'none'` / `connect-src 'none'` CSP with no cookies or browser storage; note that GitHub Pages does not support custom HTTP response headers (e.g., `frame-ancestors`).
- **Documented demo boundary:** Static desktop screenshots (`docs/screenshots/`) are intentionally omitted so readers inspect `TurnoverBI_Demo.pbix` or the static sandbox directly. Because unmasked executive pages (`1–2`) and the masked manager page (`3`) coexist inside the same `.pbix` file for demonstration, cross-page disclosure behavior has been observed and documented in `README.md` Section 4 and `SECURITY.md`.

---

## 2. 狀態標籤定義 | Status Legend

| 狀態代碼 | 繁體中文說明 | English Description |
| :--- | :--- | :--- |
| **`NOT_APPLICABLE`** | 現況不適用（無對應技術、資料或司法管轄範圍；無須套用相關控制文件） | Not applicable under current scope (no relevant technology, data, or jurisdictional trigger) |
| **`CONDITIONAL_ON_REAL_DATA`** | 對純合成示範檔一般不適用；僅於未來接入真實員工資料及符合管轄條件時須評估 | Generally not triggered by synthetic demo data; assess if deployed with real employee data in scope |
| **`CONDITIONAL_ON_AI_EXTENSION`** | 現況無 AI 不適用；僅於未來導入預測模型、Copilot 或自動化決策時須重新評估 | Not applicable without AI; reassess if predictive ML, Copilot, or automated decisions are added |
| **`DESIGN_REFERENCE_ONLY`** | 僅參考其控制概念作設計方向，不代表已通過認證或完整符合該標準 | Referenced for control concepts only; does not imply certification or full conformance |
| **`IMPLEMENTED_BASIC_DEMO`** | 已於示範原型實作基礎版本，並附帶已文件化之邊界與限制 | Basic demonstration implemented in the prototype with documented boundaries and limitations |

---

## 3. 法規與標準適用性矩陣 | Applicability Matrix

> 以下判定僅針對公開儲存庫內之 `v0.3` 純合成示範原型與靜態互動頁。任何機構如改作真實業務部署，應依其設立地、員工所在法域、系統架構與具體用途，由法務、私隱及資訊安全團隊重新評估。

| 法規／標準 | 類別 | 現況判定 | 理由摘要（中英對照） | 重評觸發條件 | 佐證／對應檔案 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **EU AI Act** *(Regulation (EU) 2024/1689)* | AI 法規 | **`NOT_APPLICABLE`** *(未來觸發：`CONDITIONAL_ON_AI_EXTENSION`)* | 僅用確定性 M、DAX、靜態 RLS 與固定前端規則，一般不構成該法規定義之 AI 系統，亦不面向歐盟市場或人員。<br>*Deterministic BI and JS rules without ML, GenAI, or automated HR decisions; does not target EU persons.* | 導入離職風險預測、自動排序或涉及歐盟人員之 AI 決策輔助功能 | `docs/GOVERNANCE_AND_APPLICABILITY.md` |
| **國家網信辦 AI／演算法規定** *(生成式 AI 辦法、算法推薦規定等)* | AI 法規（內地） | **`NOT_APPLICABLE`** *(未來觸發：`CONDITIONAL_ON_AI_EXTENSION`)* | 不提供生成式 AI 服務，亦不屬面向公眾提供互聯網信息推薦或演算法定價／派單之系統，一般不適用相關備案與監管規定。<br>*Neither delivers generative AI services nor public-facing recommendation algorithms.* | 在中國內地對外或對內整合生成式 AI 問答助理（如接入外部大模型 API） | `docs/GOVERNANCE_AND_APPLICABILITY.md` |
| **ISO/IEC 42001:2023** *(AIMS)* | ISO（AI） | **`NOT_APPLICABLE`** *(未來觸發：`CONDITIONAL_ON_AI_EXTENSION`)* | 原型範圍內並無 AI 系統，強行套用 AI 管理體系或編製 AI 影響評估易造成範圍失真或誤導。<br>*No AI system in scope; forcing AIMS controls onto a deterministic prototype would be inaccurate.* | 組織正式將預測模型、NLP 離職訪談摘要或 Copilot 分析代理納入分析流程 | `docs/GOVERNANCE_AND_APPLICABILITY.md` |
| **反歧視及僱傭平等法例** *(如香港 Cap. 480 / 487 / 527 / 602 及相近 EU/UK 法規)* | 僱傭與公平性 | **`NOT_APPLICABLE`** | 14 欄輸入結構不含性別、年齡、種族、殘疾、家庭崗位或宗教等受保護特徵欄位，亦無自動化績效／晉升決策輸出。<br>*Input schema excludes protected demographic attributes and automated employment decisions.* | 新增人口統計維度切片（須同步檢視反歧視規定、合法目的與小樣本門檻） | `schemas/employee-master.schema.json` |
| **EU GDPR** *(Regulation (EU) 2016/679)* | 私隱／資料保護 | **`CONDITIONAL_ON_REAL_DATA`** | 僅載入 352 筆合成示範資料，不涉及歐盟自然人個人資料，一般不適用。<br>*Synthetic records only; no EU/EEA personal data is processed in the repository.* | 接入歐盟／EEA 真實員工資料，或由歐盟設立實體處理 HR 名冊 | `docs/GOVERNANCE_AND_APPLICABILITY.md`、`SECURITY.md` |
| **內地《個人信息保護法》／《數據安全法》** *(PIPL / DSL)* | 私隱與資料安全（內地） | **`CONDITIONAL_ON_REAL_DATA`** | 現況無內地真實個人信息或跨境傳輸；正式匯入內地名冊至香港或海外 M365 租戶通常須諮詢法律顧問評估出境機制。<br>*No Mainland China personal information or live cross-border transfer in the demo; production ingestion typically requires legal review.* | 匯入中國內地真實員工個人信息或涉及跨法域集中分析 | `docs/GOVERNANCE_AND_APPLICABILITY.md`、`SECURITY.md` |
| **香港《個人資料（私隱）條例》** *(Cap. 486)* **及 HR 實務守則** | 私隱／資料保護（香港） | **`CONDITIONAL_ON_REAL_DATA`** | 公開示範檔僅含合成資料且無可識別在世個人，一般不直接觸發；正式部署須對照 `DPP1–DPP6`、人力資源管理實務守則及跨境指引覆核。<br>*No identifiable living individuals in demo; live Hong Kong deployment requires DPP1–DPP6 and HR Code review.* | 接入含 `Employee_ID` 或其他可間接識別個人之真實 HRIS 名冊 | `docs/GOVERNANCE_AND_APPLICABILITY.md`、`SECURITY.md` |
| **ISO/IEC 27001:2022** *(ISMS)* | ISO（資安） | **`DESIGN_REFERENCE_ONLY`** | 不聲稱已認證或完整符合；僅參考最小權限、職責分離、限制匯出、嚴格 CSP 及異常紀錄等常見資安主題。<br>*Not certified; common security themes are referenced conceptually only.* | 納入企業已認證之 ISMS 範圍時，依風險評鑑與適用性聲明（SoA）評估 | `SECURITY.md`、`flows/refresh-alert-flow.sample.json` |
| **ISO/IEC 27701:2025** *(PIMS)* | ISO（私隱） | **`DESIGN_REFERENCE_ONLY`** | 現況無真實個人資料，不構成 PIMS 導入或認證聲明；僅供未來處理真實員工資料時作為最小化與存取審批參考。<br>*No PIMS conformance claimed; conceptual guidance for future live HR data use.* | 企業導入真實員工數據並將 HR 分析納管至正式 PIMS 範圍 | `docs/GOVERNANCE_AND_APPLICABILITY.md` |
| **統計揭露控制（SDC）** *(`k=5` 分組與抑制)* | 領域實務（人力分析） | **`IMPLEMENTED_BASIC_DEMO`** | 核心示範控制：合併現職 `<5` 部門（11→9 組）、1–4 主抑制、單格條件下基礎次級保護、隱藏總計及鎖定對賬卡互動；惟並列最小值僅遮 1 格，且外部總數可能導致區間收窄，單檔內亦已觀察到跨頁揭露。<br>*Core implemented demo control, with documented tie-breaking, interval-disclosure, and cross-page limits.* | 接入真實員工資料、增加高敏感維度或對外部門主管發佈（須分拆報表與 App） | `schemas/k5-suppression-rules.schema.json`、`flows/turnover-governance-flow.md`、`README.md` |

---

## 4. 刻意不納入之文件與檔案 | Intentionally Excluded Artifacts

為避免將簡單確定性示範原型過度包裝為已認證合規產品，並保持公開儲存庫簡潔，本專案**刻意不納入**以下項目：

- **AI 影響評估（AIA）／Model Card／演算法備案包：** 原型不含 AI、ML 或 LLM 元件；編製此類文件反而失真。
- **完整 DPIA 與處理活動紀錄（RoPA）：** 公開示範檔僅含合成資料；DPIA 與 RoPA 應由實際部署企業處理真實名冊時依系統架構完成。
- **ISO/IEC 27001 適用性聲明（SoA）或合規證書：** 開源原型無對應認證主體與外部稽核，不應製作近似官方認證之聲明。
- **資料處理協議（DPA）／標準合約條款（SCC）：** 不涉及委外處理商或真實資料跨境移轉；僅於正式採購與跨區傳輸時評估。
- **靜態桌面截圖（`docs/screenshots/`）：** 為保持公開儲存庫簡潔低調，已改由根目錄 `TurnoverBI_Demo.pbix` 與線上互動沙盒供直接檢視。

*(註：期初人數前提、指標口徑與已知限制現已整合於 `README.md`；如日後指標複雜度增加，再考慮獨立拆分 `docs/DATA_AND_METRIC_ASSUMPTIONS.md`。)*

---

## 5. 重評觸發條件與維護原則 | Reassessment Triggers & Maintenance

本文件採**事件驅動（event-driven）**檢視機制。公開示範層由儲存庫維護者更新；如第三方機構改作正式部署，則應由採用機構負責評估。出現下列任一情況時，須先檢視並更新本文件與 `schemas/governance-applicability.json`：

1. 以真實員工名冊或可間接識別之 HRIS 資料取代合成示範資料。
2. 導入離職預測模型、自動評分排序、NLP 摘要或生成式 AI / Copilot 互動功能。
3. 新增跨法域員工群體（例如 EU/EEA、中國內地）或跨境資料傳輸架構。
4. 於輸入結構新增性別、年齡、種族、殘疾、家庭崗位或宗教等受保護特徵欄位。
5. 將原型發佈至共享 Microsoft 365 Workspace、Power BI App 或外部共享渠道。

---

## 6. 作者責任界線 | Maintainer Disclaimer

本儲存庫（`EnterpriseDemo-TurnoverBI`）提供之報表原型、互動網頁、結構規格與流程樣板均基於合成資料建構，僅供學習、架構討論與概念驗證之用，不構成法律意見、私隱審計結論、資安認證或正式上線建議。原型未包含 AI 或自動化個人決策元件；使用者如於真實環境處理員工資料或擴充 AI 功能，應由所屬機構之法務、私隱、資訊安全與人力資源部門自行完成風險評估、權限隔離與適用法規審查。請勿於公開 Issue 或 PR 上傳真實個人資料。

The prototype, static sandbox, schemas, and flow templates in `EnterpriseDemo-TurnoverBI` are built solely with synthetic data for educational, architectural discussion, and proof-of-concept purposes. They do not constitute legal advice, privacy audit conclusions, security certifications, or production deployment recommendations. No AI or automated individual decision-making components are included. Any organization adapting these materials to process live employee data or add AI capabilities remains responsible for conducting its own legal, privacy, information security, and HR risk assessments and implementing appropriate access isolation. Please do not submit real personal data in public issues or pull requests.
