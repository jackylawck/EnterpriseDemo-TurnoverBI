# Turnover Analytics & Disclosure Control Flow
# 離職分析與揭露控制運作流程

- **Repository / 儲存庫：** `EnterpriseDemo-TurnoverBI`
- **Document Version / 文件版本：** `1.1.0`
- **Prototype Version / 原型版本：** `v0.3` (`v0.3-poc`)
- **Artifact / 報表檔案：** `TurnoverBI_Demo.pbix`
- **Companion Sample Flow / 參考流程樣板：** `flows/refresh-alert-flow.sample.json` (`connectedToLiveTenant: false`)
- **Review Date / 檢視日期：** `2026-12-31`

> **範圍說明｜Scope Note：** 以下第 1 至第 4 步已於本機 `TurnoverBI_Demo.pbix` 原型內實作並完成測試（同時另有前端靜態互動沙盒 `index.html` 供免裝軟件體驗）；第 5 步屬未來導入 Microsoft 365 時的參考擴展流程，尚未接通任何正式租戶。
> Steps 1–4 are implemented and tested locally inside `TurnoverBI_Demo.pbix` (with `index.html` providing a client-side sandbox preview). Step 5 is a conceptual extension for future Microsoft 365 deployment and is not connected to a live tenant.

---

## 1. 流程概覽 | Flow Summary

```text
[1] Data Inputs (Synthetic, Local Only)
    ├── Employee_Master (14-col snapshot, 352 rows: 280 active / 72 exits)
    │       └── Power Query Reference ─► Dim_Dept_k5 (11 depts → 9 groups)
    │                                    [Dim_Dept_k5 (1) ──► (*) Employee_Master]
    │                                    (Single-direction; bi-dir security OFF)
    │
    └── Dim_Month (Standalone unrelated table, 24 rows: 2025-01 to 2026-12)
                                         (No relationship line to Employee_Master)
        │
[2] Semantic Layer & Reconciliation (Power BI DAX)
    ├── Monthly Bridge Measures (Opening / Hires / Leavers / Net / Closing)
    ├── Monthly Avg HC Turnover % (2025: 15.1% | 2026: 18.4%) & Cross-Year 3M Rolling
    ├── DQ Checks (Row Issues & Duplicate ID Groups — ignore Exit Year & Dim_Month)
    └── Dual-Scope MECE Audit
          ├── Executive Global (REMOVEFILTERS + TREATAS; still bounded by RLS)
          └── Visible Scope    (respects active RLS and page slicers)
        │
[3] Presentation & Small-Cell Controls (Single .pbix Prototype)
    ├── 1_Executive_Unmasked    (Raw depts & reasons; MECE Global card)
    ├── 2_Monthly_Bridge_Exec   (24M bridge & DQ cards; Exec scope)
    └── 3_Manager_k5_Masked     (Grouped depts, k=5 masking, hidden totals,
                                 audit card cross-filter locked to None)
        │
[4] Static RLS Role Verification (Desktop "View as")
    ├── Role_Executive_Unmasked (no filter)
    ├── Role_FieldOps_Manager   ([Dept_Manager_View_k5] = "Field Operations")
    └── Role_CorpGov_Protected  ([Dept_Manager_View_k5] = "Corporate & Governance - Other / Aggregated")
        │
[5] Production Reference Extension (Not connected — see refresh-alert-flow.sample.json)
    └── Scheduled monthly refresh
          └── Run DAX DQ & MECE checks (summary counts only)
                ├── PASS ─► Write run metadata to restricted audit store
                └── FAIL ─► Alert HR Data Steward & hold report distribution
```

---

## 2. 關鍵控制點 | Key Control Points

### 繁體中文

1. **資料結構與品質檢核：** 匯入符合 `schemas/employee-master.schema.json` 的 14 欄去識別化合成快照（`352` 筆）後，由 `DQ Row Issues (Visible)` 與 `DQ Duplicate ID Groups (Visible)` 檢查日期異常、缺漏離職欄位與重複員工編號。兩項檢查刻意以 `REMOVEFILTERS` 保留跨年份視野，且不受獨立表 `Dim_Month[Year]` 篩選影響，但仍會受當前 RLS 角色範圍約束。
2. **小部門合併維度（快照分類）：** `Dim_Dept_k5` 由 Power Query 參考 `Employee_Master` 產生（`11` 列對應原始部門 → `9` 個主管視角組別），將現職 `<5` 的部門歸入同業務單元的 `Other / Aggregated` 組別。此分類屬靜態快照屬性，而報表上呈現的人數與離職數仍由 `[Active Headcount]` 及 `[Leavers Count]` 等量值動態計算。關係設為 `Dim_Dept_k5 (1) → (*) Employee_Master`（單向篩選、關閉雙向套用安全性篩選）。
3. **視覺遮罩、隱藏總計與互動鎖定：** 在 `3_Manager_k5_Masked` 頁面（規則見 `schemas/k5-suppression-rules.schema.json`），單一細格介乎 `1–4` 人時套用主抑制（`<5 (主抑制)`）；若同表恰好只有 `1` 個主抑制格，則對最小可見格（`≥5`）套用次級保護（並列最小值時目前僅遮蔽其中 `1` 格）。兩張明細表皆隱藏 `總計` 列以降低單表直接相減風險（若外部另行得知總數，仍可能出現區間收窄），並將其對 `MECE Audit (Visible Scope)` 卡片的互動設為「無」，讓卡片維持反映當前角色與切片器下的可見範圍。
4. **雙口徑對賬與 RLS 邊界：** 第 1 頁的 `MECE Audit (Executive Global)` 採對稱 `REMOVEFILTERS` ＋ `TREATAS` 寫法，減少圖表點選造成對賬漂移；但 Power BI 中 `REMOVEFILTERS` 一般不會繞過底層 RLS，因此在受限角色（例如 `Role_FieldOps_Manager`）下，該卡片亦僅反映該角色可見總數（`112 / 36`），不宜誤解為全公司對賬。
5. **跨頁資訊揭露評估與部署建議：** 雖然 `Dim_Dept_k5` 上的單向 RLS 會同步套用至全部頁面，但因示範檔將未遮罩頁面（第 1–2 頁）與受控頁（第 3 頁）置於同一 `.pbix`，測試期間已觀察到跨頁揭露（例如 `Role_CorpGov_Protected` 切回第 1–2 頁可見 `Finance & Accounting` 於 `2026-11` 離職 `1` 人；`Role_FieldOps_Manager` 切回第 1 頁環圈圖可見 `4 / 3 / 3` 原因實數及試用期離職 `16` 人）。在正式環境導入時，建議將管理層報表與部門主管報表拆分為獨立語意模型與獨立 Power BI App。
6. **未來自動化提醒擴展（第 5 步，未接通）：** 參考 `flows/refresh-alert-flow.sample.json`，正式環境可於每月排程刷新後自動執行 `DQ` 與 `MECE` 摘要查詢；僅在檢查異常時向 HR Data Steward 發送不含個人明細列的通知並暫緩分發，正常執行紀錄則寫入獨立受限的審計區。

### English

1. **Schema & Data-Quality Checks:** After loading the 14-column synthetic snapshot matching `schemas/employee-master.schema.json` (`352` rows), `DQ Row Issues (Visible)` and `DQ Duplicate ID Groups (Visible)` screen for date anomalies, missing exit fields, and duplicate employee IDs. Both measures ignore `Exit Year` slicers and the unrelated `Dim_Month[Year]` table to preserve cross-year visibility while still respecting the active RLS role scope.
2. **Snapshot-Based Department Grouping:** `Dim_Dept_k5` is generated as a Power Query reference of `Employee_Master` (`11` raw department rows rolled up to `9` manager-facing groups), placing teams with fewer than `5` active staff into a business-unit `Other / Aggregated` group. This grouping is a static snapshot attribute, while displayed counts continue to evaluate dynamically via measures (`[Active Headcount]`, `[Leavers Count]`). The relationship is single-direction `Dim_Dept_k5 (1) → (*) Employee_Master` with bi-directional security filtering turned off.
3. **Cell Suppression, Hidden Totals & Locked Interactions:** On `3_Manager_k5_Masked` (see `schemas/k5-suppression-rules.schema.json`), counts of `1–4` receive primary suppression (`<5 (主抑制)`). When a table contains exactly one primary-suppressed cell, basic secondary suppression masks the smallest visible cell (`≥5`), masking one cell if tied. Both detail tables hide total rows to reduce single-table subtraction risk (interval disclosure can still arise if totals are known externally) and disable cross-filtering into `MECE Audit (Visible Scope)` so the card reflects the full visible scope for the active role and slicers.
4. **Dual-Scope Reconciliation & RLS Behavior:** On Page 1, `MECE Audit (Executive Global)` applies symmetric `REMOVEFILTERS` + `TREATAS` logic to limit visual cross-filter drift. Because `REMOVEFILTERS` generally does not bypass RLS in Power BI, restricted roles still see their own scoped totals on that card (e.g., `112 / 36` under `Role_FieldOps_Manager`).
5. **Cross-Page Disclosure & Separation Recommendation:** Single-direction RLS on `Dim_Dept_k5` filters all tabs, yet keeping unmasked tabs (Pages 1–2) alongside a masked tab (Page 3) in the same `.pbix` produced observed cross-page disclosure (`Role_CorpGov_Protected` exposing `Finance & Accounting` / `2026-11`; `Role_FieldOps_Manager` exposing `4 / 3 / 3` masked reasons and `16` probation exits). For production rollouts, separate executive and manager reports into distinct semantic models and Power BI Apps.
6. **Production Automation Extension (Step 5, Not Connected):** As sketched in `flows/refresh-alert-flow.sample.json`, a future M365 setup can run summary-only DQ/MECE queries after each monthly refresh—logging clean runs to a restricted audit store and sending steward alerts (no employee rows) while pausing distribution on failures.

---

## 3. 流程與檔案對應 | Mapping to Repository Files

| 流程步驟 | 狀態 | 對應檔案 |
| :--- | :--- | :--- |
| `[1]` 輸入結構與維度 | 已實作（合成資料） | `TurnoverBI_Demo.pbix`、`schemas/employee-master.schema.json` |
| `[2]–[3]` 度量、遮罩與版面 | 已實作（桌面原型＋網頁沙盒） | `TurnoverBI_Demo.pbix`、`schemas/k5-suppression-rules.schema.json`、`index.html` |
| `[4]` 靜態 RLS 測試與揭露邊界 | 已實測並文件化 | `README.md`、`SECURITY.md`、`docs/GOVERNANCE_AND_APPLICABILITY.md`、`schemas/governance-applicability.json` |
| `[5]` 排程刷新與異常通知 | 參考樣板（未接通租戶） | `flows/refresh-alert-flow.sample.json` |
