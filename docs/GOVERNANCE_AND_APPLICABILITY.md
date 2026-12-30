# Governance & Regulatory Applicability Statement
# 治理範圍與法規適用性說明

- **Repository / 儲存庫：** `EnterpriseDemo-TurnoverBI`
- **Prototype Version / 原型版本：** `v0.3` (`v0.3-desktop-poc`)
- **Artifact / 報表檔案：** `powerbi/People_Analytics_Governed_Demo_v0.3.pbix`
- **Machine-Readable Companion / 對應規格檔：** `schemas/governance-applicability.json`
- **Review Date / 檢視日期：** `2026-12-30`

> **範圍聲明｜Scope Statement：** 本文件依據 `v0.3` Power BI Desktop 原型之實際功能、14 欄輸入結構與純合成資料狀態撰寫，僅供範圍界定、架構討論與概念驗證之用，**不構成法律意見、正式合規認證或獨立審計結論**。
> This statement reflects the actual features, 14-column input schema, and synthetic-data posture of the `v0.3` Power BI Desktop prototype. It is provided for scoping and discussion purposes only and **does not constitute legal advice, formal compliance certification, or an independent audit opinion**.

---

## 1. 專案技術與資料特徵 | Project Characteristics

### 繁體中文

在評估任何法規或管理標準前，須先界定本原型**實際包含**與**不包含**的內容：

- **處理邏輯（無 AI 元件）：** 僅採用確定性 Power Query M 語言、DAX 度量公式與靜態資料列層級安全性（RLS），**不包含**機器學習模型、離職風險預測、生成式 AI / LLM、Copilot 代理或自動化僱傭決策輸出。
- **資料性質（純合成資料）：** 輸入檔共 `352` 筆模擬紀錄（`2026-12` 現職快照 `280` 人及 `2025–2026` 離職紀錄 `72` 人），不包含真實員工姓名、聯絡方式、薪酬數字、其他個人識別資料，亦不含性別、年齡、種族、殘疾或家庭崗位等受保護人口統計欄位（見 `schemas/employee-master.schema.json`）。
- **部署型態：** 僅為本機 Power BI Desktop `.pbix` 示範檔，尚未接通實際 Microsoft 365 租戶、Power Automate 流程或企業 HRIS（`flows/refresh-alert-flow.sample.json` 僅屬參考樣板）。
- **已知展示邊界：** 示範檔將未遮罩頁面（第 1–2 頁）與受控主管頁面（第 3 頁）置於同一 `.pbix` 內作比較測試，因此已記錄跨頁資訊揭露情況，詳見 `README.md` 第 4 節與 `SECURITY.md`。

### English

Before mapping laws or standards, the actual scope of this prototype must be distinguished from features not present:

- **Deterministic logic (no AI):** Built solely with deterministic Power Query M, DAX measures, and static Row-Level Security (RLS). It **does not include** machine-learning models, predictive attrition scoring, generative AI/LLMs, Copilot agents, or automated employment decision-making.
- **Synthetic data only:** Contains `352` synthetic records (`280` active snapshot rows for `2026-12` and `72` separation rows across `2025–2026`), with no real names, contact details, pay records, personal identifiers, or protected demographic fields such as sex, age, race, disability, or family status (see `schemas/employee-master.schema.json`).
- **Deployment posture:** Local Power BI Desktop `.pbix` prototype only; not connected to a live Microsoft 365 tenant, Power Automate environment, or HRIS (`flows/refresh-alert-flow.sample.json` is a reference template only).
- **Documented demo boundary:** Because unmasked executive pages (`1–2`) and the masked manager page (`3`) coexist inside the same `.pbix` file for demonstration, cross-page disclosure behavior has been observed and documented in `README.md` Section 4 and `SECURITY.md`.

---

## 2. 狀態標籤定義 | Status Legend

| 狀態代碼 | 繁體中文說明 | English Description |
| :--- | :--- | :--- |
| **`NOT_APPLICABLE`** | 現況不適用（無對應技術、資料或司法管轄範圍；無須硬套相關控制文件） | Not applicable under current scope (no relevant technology, data, or jurisdictional trigger) |
| **`CONDITIONAL_ON_REAL_DATA`** | 對純合成示範檔不適用；僅於未來接入真實員工資料及符合管轄條件時適用 | Not triggered by synthetic data; applies only if deployed with real employee records in scope |
| **`CONDITIONAL_ON_AI_EXTENSION`** | 現況無 AI 不適用；僅於未來導入預測模型、LLM/Copilot 或自動化決策時須重新評估 | Not applicable without AI; reassess only if predictive ML, LLMs/Copilot, or automated decisions are added |
| **`DESIGN_REFERENCE_ONLY`** | 僅借鑑其控制原則或方法論作設計參考，不代表已通過認證或完整符合該標準 | Referenced for control concepts only; does not imply certification or full conformance |
| **`IMPLEMENTED_BASIC_DEMO`** | 已於 `v0.3` 原型實作基礎示範版本，並附帶已文件化之邊界與限制 | Basic demonstration implemented in `v0.3` with documented boundaries and limits |

---

## 3. 法規與標準適用性矩陣 | Applicability Matrix

> 以下判定僅針對公開儲存庫內之 `v0.3` 純合成示範原型。任何機構如改作真實業務部署，應依其設立地、員工所在法域、系統架構與具體用途，由法務、私隱及資訊安全團隊重新評估。

| 法規／標準 | 類別 | 現況判定 | 理由摘要（中英對照） | 重評觸發條件 |
| :--- | :--- | :--- | :--- | :--- |
| **EU AI Act** *(Regulation (EU) 2024/1689)* | AI 法規 | **`NOT_APPLICABLE`** *(未來觸發：`CONDITIONAL_ON_AI_EXTENSION`)* | 僅用確定性 M/DAX 與靜態 RLS，一般不構成歐盟定義之 AI 系統，亦無歐盟市場或人員資料。<br>*Deterministic BI logic without ML, GenAI, or automated HR decisions; does not target EU persons.* | 導入離職風險預測、自動排序或涉及歐盟員工之 AI 決策輔助功能 |
| **國家網信辦 AI／演算法規定** *(生成式 AI 辦法、算法推薦規定等)* | AI 法規（內地） | **`NOT_APPLICABLE`** *(未來觸發：`CONDITIONAL_ON_AI_EXTENSION`)* | 不提供生成式 AI 服務或面向公眾之演算法推薦，相關備案及監管要求現況不適用。<br>*Neither offers public generative AI services nor internet recommendation algorithms.* | 於內地對外或對內整合生成式 AI 問答助理或外部大模型 API |
| **ISO/IEC 42001** *(AIMS)* | ISO（AI） | **`NOT_APPLICABLE`** *(未來觸發：`CONDITIONAL_ON_AI_EXTENSION`)* | 範圍內無 AI 系統，硬套 AI 管理體系或編製 AI 影響評估易造成誤導性宣稱。<br>*No AI system in scope; forcing AIMS paperwork onto deterministic BI would be misleading.* | 將預測模型、NLP 訪談摘要或 Copilot 代理正式納入分析流程 |
| **反歧視及僱傭平等法例** *(如香港 Cap. 480 / 487 / 527 / 602 及相近海外法規)* | 僱傭與公平性 | **`NOT_APPLICABLE`** | 14 欄輸入結構不含性別、年齡、種族、殘疾、家庭崗位或宗教等受保護特徵欄位，亦無自動化績效／晉升決策。<br>*Schema excludes protected demographic attributes and automated employment outputs.* | 未來擴充人口統計切片分析（須同步檢討合法目的與更高抑制門檻） |
| **EU GDPR** *(Regulation (EU) 2016/679)* | 私隱／資料保護 | **`CONDITIONAL_ON_REAL_DATA`** | 現況僅含合成資料，不涉及歐盟自然人個人資料。<br>*Synthetic records only; no EU/EEA personal data is processed in `v0.3`.* | 正式處理歐盟／EEA 員工資料，或由歐盟設立實體處理 HR 名冊 |
| **內地《個人信息保護法》／《數據安全法》** *(PIPL / DSL)* | 私隱與資料安全（內地） | **`CONDITIONAL_ON_REAL_DATA`** | 現況無內地真實個人信息或跨境傳輸。<br>*No Mainland China personal information or live cross-border transfer in the demo.* | 匯入內地分公司真實名冊，或跨境傳送至香港／海外 M365 租戶（須評估員工規模與出境機制） |
| **香港《個人資料（私隱）條例》** *(Cap. 486)* **及 HR 實務守則** | 私隱／資料保護（香港） | **`CONDITIONAL_ON_REAL_DATA`** | 公開示範檔不含可識別在世個人之資料；設計上僅借鑑資料最小化與存取管控思路。<br>*Public synthetic file contains no identifiable living individuals; real deployment requires DPP & HR Code review.* | 接入含 `Employee_ID` 或其他可間接識別個人之真實 HRIS 名冊 |
| **ISO/IEC 27001** *(ISMS)* | ISO（資安） | **`DESIGN_REFERENCE_ONLY`** | 不聲稱已認證或完整符合；僅參考最小權限、職責分離、限制匯出與異常紀錄等常見資安主題。<br>*No certification claimed; common security themes used conceptually for future M365 guidance.* | 若納入機構已認證之 ISMS 範圍，須依風險評鑑與適用性聲明（SoA）正式評估 |
| **ISO/IEC 27701** *(PIMS)* | ISO（私隱） | **`DESIGN_REFERENCE_ONLY`** | 現況無真實個人資料，不構成 PIMS 宣稱；僅供日後處理真實 HR 資料時作管控參考。<br>*No PIMS conformance claimed; reference framework only when real HR data is introduced.* | 正式將真實員工分析流程納管至企業 PIMS 範圍 |
| **統計揭露控制（SDC）** *(`k=5` 分組與抑制)* | 領域實務（人力分析） | **`IMPLEMENTED_BASIC_DEMO`** | 本原型實際落地之核心控制：合併現職 `<5` 部門（11→9 組）、1–4 主抑制、單格條件下基礎次級保護、隱藏總計及鎖定審計卡互動。<br>*Core implemented demo control, with documented tie-breaking, interval-disclosure, and cross-page limits.* | 若接入真實資料或高敏感維度，須重新校驗門檻值、抑制演算法與報表拆分策略 |

---

## 4. 刻意不編製之文件 | Intentionally Excluded Artifacts

為避免將簡單確定性示範原型過度包裝為已認證合規產品，本儲存庫**刻意不納入**以下文件：

- **AI 影響評估（AIA）／Model Card／演算法備案包：** 本原型無 AI、ML 或 LLM 元件；硬寫反而與事實不符。
- **完整 DPIA 與處理活動紀錄（RoPA）：** 公開示範檔不含真實個人資料；實際部署機構應按自身系統架構與處理目的完成。
- **ISO/IEC 27001 適用性聲明（SoA）或合規證書：** 開源原型無對應認證主體與外部稽核，不應製作看似官方認證之聲明。
- **資料處理協議（DPA）／標準合約條款（SCC）：** 本機原型不涉及委外處理商或真實資料跨境移轉。

---

## 5. 重評觸發條件 | Reassessment Triggers

出現下列任一情況時，應先檢視並更新本文件與 `schemas/governance-applicability.json`：

1. 以真實員工名冊或可間接識別之 HRIS 資料取代合成示範資料。
2. 導入離職預測模型、自動評分排序、NLP 摘要或生成式 AI / Copilot 互動功能。
3. 新增跨法域員工群體（例如 EU/EEA、中國內地）或跨境資料傳輸架構。
4. 於輸入結構新增性別、年齡、種族、殘疾或家庭崗位等受保護特徵欄位。
5. 將原型發佈至共享 Microsoft 365 Workspace、Power BI App 或外部共享渠道。

---

## 6. 作者責任界線 | Maintainer Disclaimer

本儲存庫（`EnterpriseDemo-TurnoverBI`）提供之報表原型、結構規格與流程樣板均基於合成資料建構，僅供學習、架構討論與概念驗證之用，不構成法律意見、私隱審計結論、資安認證或正式上線建議。本原型未包含 AI 或自動化個人決策元件；使用者如欲於真實環境處理員工資料或擴充 AI 功能，應由所屬機構之法務、私隱、資訊安全與人力資源部門自行完成風險評估、權限隔離與適用法規審查。

The prototype, schemas, and flow templates in `EnterpriseDemo-TurnoverBI` are built solely with synthetic data for educational, architectural discussion, and proof-of-concept purposes. They do not constitute legal advice, privacy audit conclusions, security certifications, or production deployment recommendations. No AI or automated individual decision-making components are included. Any organization adapting these materials to process live employee data or add AI capabilities remains responsible for conducting its own legal, privacy, information security, and HR risk assessments and implementing appropriate access isolation.
