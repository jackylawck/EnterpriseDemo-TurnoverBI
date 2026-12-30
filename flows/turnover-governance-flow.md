# Turnover Analytics & Disclosure Control Flow | 離職分析與揭露控制運作流程

> **範圍說明｜Scope Note：** 以下第 1 至第 4 步已於本機 `People_Analytics_Governed_Demo_v0.3.pbix` 原型內實作並驗證；第 5 步屬正式導入 Microsoft 365 時的擴展參考流程，尚未接通實際租戶。

## 1. 流程概覽 | Flow Summary

```text
[1] Employee_Master (14-col synthetic snapshot, 352 rows)
        │
        ├─► Power Query Reference ─► Dim_Dept_k5 (11 depts → 9 manager groups)
        │                            (1 → * single-direction to Employee_Master)
        │
        └─► Unrelated Table ───────► Dim_Month (24 months: 2025-01 to 2026-12)
        │
[2] Semantic Layer & Reconciliation
        ├─► Monthly Bridge Measures (Opening / Hires / Leavers / Net / Closing)
        ├─► Monthly Avg HC Turnover % & Cross-Year 3M Rolling Average
        ├─► DQ Checks (Row Issues & Duplicate ID Groups — independent of Dim_Month)
        └─► Dual-Scope MECE Audit (Executive Global vs. Visible Scope)
        │
[3] Presentation & Suppression Controls
        ├─► 1_Executive_Unmasked    (Full visibility; intended for separate Exec app)
        ├─► 2_Monthly_Bridge_Exec   (24-month bridge & DQ cards; Exec scope)
        └─► 3_Manager_k5_Masked     (Grouped depts, k=5 masking, hidden totals,
                                     locked audit card cross-filter interactions)
        │
[4] Static RLS Role Verification (Desktop "View as")
        ├─► Role_Executive_Unmasked (no filter)
        ├─► Role_FieldOps_Manager   (Field Operations)
        └─► Role_CorpGov_Protected  (Corporate & Governance - Other / Aggregated)
        │
[5] Production Reference Extension (Not connected in v0.3)
        └─► Scheduled refresh ─► Automated DQ/MECE check ─► Exception notice to HR steward
```

## 2. 關鍵控制點 | Key Control Points

1. **資料結構與品質檢核：** 匯入符合 `schemas/employee-master.schema.json` 的去識別化快照後，透過 `DQ Row Issues (Visible)` 與 `DQ Duplicate ID Groups (Visible)` 檢查時間軸異常、缺漏離職欄位與重複員工編號。兩項檢查刻意保留跨年份視野，不隨 `Dim_Month[Year]` 篩選變動。
2. **動態部門分組：** `Dim_Dept_k5` 由 Power Query 參考 `Employee_Master` 產生，現職人數 `<5` 的部門歸入同業務單元的 `Other / Aggregated` 組別。此分類屬靜態快照屬性，實際報表人數仍由 `[Active Headcount]` 量值動態計算。
3. **視覺遮罩與互動鎖定：** 在 `3_Manager_k5_Masked` 頁面，當單一細格介乎 1–4 人時套用主抑制；若同表恰好只有 1 個主抑制格，則對最小可見格（≥5）套用次級保護。兩張明細表皆隱藏 `總計` 列，並關閉其對 `MECE Audit (Visible Scope)` 卡片的交叉篩選，確保卡片反映當前角色與切片器下的完整可見範圍。
4. **權限隔離評估：** 雖然 `Dim_Dept_k5` 上的單向 RLS 會將篩選套用至所有頁面，但若同一份 `.pbix` 同時保留未遮罩頁面，主管切換分頁時仍可看到原始明細。因此在正式環境中，建議將管理層報表與部門主管報表拆分為獨立語意模型與獨立 App。
