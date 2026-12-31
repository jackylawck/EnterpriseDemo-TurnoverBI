# Security Policy | 安全政策

- **Repository / 儲存庫：** `EnterpriseDemo-TurnoverBI`
- **Version / 現行版本：** `v1.0.0`
- **Artifact / 報表原型：** `TurnoverBI_Demo.pbix`
- **Last Updated / 更新日期：** `2026-12-31`

> **重要提醒｜Notice：** 本儲存庫為使用**合成示範資料（Synthetic Data）**之本機 Power BI Desktop 原型與靜態瀏覽器互動沙盒，**不含真實員工資料，亦未連接正式 Microsoft 365 租戶**。視覺層之小樣本抑制（`k=5`）不等同生產環境存取安全邊界。

---

## 1. 支援版本 | Supported Versions

| 版本 | 狀態 | 說明 |
| :--- | :---: | :--- |
| **`v1.0.0`** | 示範維護中 | 僅提供文件修正與合成示範範例更新；不設商業 SLA 或正式系統支援承諾 |
| `< v1.0.0` | 不再支援 | 早期 PoC 版本（如 `v0.3`）已由 `v1.0.0` 取代 |

---

## 2. 請勿上傳真實資料 | No Real Personal Data

為保護當事人私隱及維持公開儲存庫之資料邊界，**請勿透過 Public Issue、Pull Request、Discussion 或截圖附件提交以下內容**：

- 真實員工名冊、姓名、員工編號、聯絡資料或薪酬紀錄；
- 未經去識別化處理之離職訪談紀錄、評核意見或內部報表截圖；
- 任何真實租戶之 Tenant ID、Workspace ID、密碼、API 金鑰或權杖（Token）。

若誤貼上述敏感內容，請立即聯絡儲存庫維護者協助處理並刪除相關歷史紀錄。

---

## 3. 安全邊界與已知示範限制 | Known Limitations & Non-Vulnerabilities

本專案之目的之一是如實紀錄「報表視覺控制」在單檔原型下的限制。下列行為屬**已文件化之原型限制**，而非意外漏洞：

1. **單一 `.pbix` 跨頁資訊揭露：**
   `TurnoverBI_Demo.pbix` 刻意將未遮罩頁面（`1_Executive_Unmasked`、`2_Monthly_Bridge_Exec`）與受控主管頁面（`3_Manager_k5_Masked`）並置以供比較。測試中已觀察到：
   - `Role_CorpGov_Protected` 在第 3 頁僅見受保護組現職 `9` 人與 `<5 (主抑制)`，但切換至第 1–2 頁後可識別出 `Finance & Accounting` 有 `1` 名 `Salaried Staff` 於 `2026-11` 因 `Workload & Site Pressure` 離職（當月流失率 `10.5%`、2026 年率 `11.4%`）。
   - `Role_FieldOps_Manager` 在第 3 頁有 3 類原因顯示 `<5 (主抑制)`，但切換至第 1 頁環圈圖後可見實數（`4` / `3` / `3`）與試用期離職數 `16` 人（`44.4%`）。
2. **`k=5` 次級保護與區間收窄：**
   現行次級保護規則僅處理「恰好 1 個主抑制格」，並列最小值時只遮蔽其中一格。即使隱藏 `總計` 列可降低單表直接相減的風險，若外部另行得知總數，仍可能出現區間收窄（interval disclosure）、多細格重組或跨期差分推測。
3. **本機靜態 RLS：**
   `v1.0.0` 採用 3 個靜態角色作 Desktop「檢視身分」示範，並非動態身份驗證或企業權限矩陣。
4. **`REMOVEFILTERS` 與 RLS 互動：**
   在 Power BI 中，`REMOVEFILTERS` 一般不會繞過底層 RLS，`MECE Audit (Executive Global)` 僅對當前角色可見範圍有效。
5. **非正式租戶連線：**
   `flows/refresh-alert-flow.sample.json` 為離線概念樣板（`connectedToLiveTenant: false`），不構成可執行之雲端自動化腳本。
6. **靜態網頁沙盒代管邊界：**
   `index.html` 採 `default-src 'none'` / `connect-src 'none'` 嚴格 CSP、零 Cookie／瀏覽器儲存、`textContent` 安全 DOM 渲染，並於匯出 CSV 時對危險開頭字元（含前導空白）加上單引號；惟 GitHub Pages 不支援自訂 HTTP 回應標頭（例如 `frame-ancestors`），如於企業內網自行代管應在反向代理層補齊。

---

## 4. 通報安全問題 | Reporting a Vulnerability

如發現本儲存庫之檔案、JSON 規格或文件存在以下問題，請優先使用 **私密通報渠道**，切勿於公開 Issue 披露細節：

- 檔案中意外夾帶真實個人資料、敏感中繼資料或憑證；
- 文檔或範例規則存在重大誤導性風險；
- 示範用 JSON Schema、M Code、DAX 或前端 JS 邏輯出現未文件化之資料錯誤或異常揭露問題。

**通報步驟：**
1. 前往本儲存庫頁面上方的 **`Security`** 分頁；
2. 點選 **`Report a vulnerability`**（GitHub Private Vulnerability Reporting）提交精簡說明、受影響檔名與重現步驟；
3. 請勿在報告內附上任何真實員工資料；如需提及範例數值，請以 `v1.0.0` 合成資料（如 `EMP-1001`）示意。

*維護者一般會在方便時檢視通報並回覆處理方向；若該功能尚未開啟，可先於公開 Issue 簡短留言「請求私密聯繫方式以回報儲存庫檔案疑慮」（切勿寫出任何敏感細節）。*

---

## 5. 正式環境部署前之常見加固方向 | Production Hardening Considerations

`v1.0.0` 不建議直接作為正式員工資料報表發佈。若機構參考本架構落地至 Microsoft 365 環境，建議先評估並完成以下控制（視組織風險與資安政策調整）：

- **拆分語意模型與 App：** 將管理層未遮罩報表與部門主管受控報表分開部署於獨立語意模型與獨立 Power BI App，避免同一報表內出現跨頁揭露。
- **改用動態存取矩陣：** 配合 Entra ID 安全群組與權限對照表實作動態 RLS，並定期覆核群組成員異動。
- **收緊建模與匯出權限：** 檢視 Workspace 角色、限制非必要之語意模型 Build 權限，並視風險評估停用 `Export Underlying Data`。
- **分離審計與通知：** 將數據品質異常紀錄、權限異動及例外審批放置於受限制之審計區域，只向負責人員發送摘要層級通知（見 `flows/refresh-alert-flow.sample.json`）。
- **完成內部法規與私隱審查：** 接入真實資料前，依 `docs/GOVERNANCE_AND_APPLICABILITY.md` 所列之適用法域重新評估合法基礎、最小化、保存期限與安全措施。

---

## 6. English Summary

### Supported Versions
- **`v1.0.0`:** Demo prototype maintained on a best-effort basis for documentation fixes and synthetic examples only (no commercial SLA).
- **`< v1.0.0`:** Earlier PoC versions (e.g., `v0.3`) superseded and unsupported.

### Do Not Submit Real Personal Data
Please do not post real employee rosters, identifiers, compensation figures, HR interview notes, internal screenshots, or live tenant IDs/credentials in public issues, pull requests, or discussions.

### Known Demo Limitations (Not Treated as Unexpected Vulnerabilities)
- **Cross-page disclosure inside the single `.pbix`:** Pages `1–2` intentionally remain unmasked alongside masked Page `3` in `TurnoverBI_Demo.pbix` to demonstrate why visual suppression is not a production security boundary. Observed cases under `Role_CorpGov_Protected` and `Role_FieldOps_Manager` are documented above and in `README.md`.
- **Small-cell suppression limits:** Secondary suppression covers only cases with exactly one primary-suppressed cell (masking one cell on ties). Interval disclosure remains possible if totals are known externally.
- **Static Desktop RLS only:** The three roles demonstrate local "View as" behavior rather than enterprise Entra ID governance.
- **Offline flow template:** `flows/refresh-alert-flow.sample.json` is not connected to a live tenant.
- **Static sandbox hosting boundary:** `index.html` enforces a strict `connect-src 'none'` CSP with zero cookies/storage and formula-safe CSV exports, but GitHub Pages does not support custom HTTP response headers (e.g., `frame-ancestors`).

### Reporting a Vulnerability
If you identify accidental real data, credentials, misleading security statements, or undocumented disclosure bugs in this repository, please use **`Security` → `Report a vulnerability`** (GitHub Private Vulnerability Reporting) with the affected filename and synthetic reproduction steps. If private reporting is not yet enabled, open a brief public issue requesting a private contact channel without sharing sensitive details.

### Production Hardening
Before adapting this pattern to live employee data, organizations should evaluate separating Executive and Manager semantic models/Power BI Apps, implementing dynamic RLS via Entra ID security groups, restricting Workspace roles and Build permissions, disabling `Export Underlying Data` where appropriate, separating audit logs from business models, and completing applicable privacy/legal reviews noted in `docs/GOVERNANCE_AND_APPLICABILITY.md`.

---

## 7. 免責聲明 | Disclaimer

本專案所有範例均基於合成資料建構，僅供學習與概念驗證參考。作者不就任何第三方將本原型修改、連結真實資料或部署至正式環境所衍生之合規、私隱或資安風險承擔責任。

All materials in this repository use synthetic data for educational and proof-of-concept purposes only. The maintainer assumes no responsibility for privacy, security, or compliance outcomes resulting from third-party adaptation or production deployment with live data.
