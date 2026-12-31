(() => {
  "use strict";

  function deepFreeze(obj) {
    if (obj !== null && typeof obj === "object" && !Object.isFrozen(obj)) {
      Object.freeze(obj);
      for (const key of Object.keys(obj)) {
        deepFreeze(obj[key]);
      }
    }
    return obj;
  }

  const POLICY = {
    meta: {
      projectName: "EnterpriseDemo-TurnoverBI",
      version: "1.0.0",
      docsVersion: "1.0.0",
      artifactFile: "TurnoverBI_Demo.pbix",
      totalRecords: 352,
      activeSnapshot: 280,
      totalLeavers: 72
    },
    defaults: {
      role: "Role_Executive_Unmasked",
      viewMode: "unmasked",
      kThreshold: 5,
      period: "2026",
      lockAuditCard: true
    },
    allowedRoles: [
      "Role_Executive_Unmasked",
      "Role_FieldOps_Manager",
      "Role_CorpGov_Protected"
    ],
    allowedViewModes: ["masked", "unmasked"],
    allowedKThresholds: [3, 5, 7, 10],
    allowedPeriods: ["all", "2025", "2026"]
  };

  // Verified v1.0.0 synthetic dataset summaries (Zero PII)
  const DEPARTMENTS = [
    { bu: "Operations & Delivery", dept: "Project Delivery", active: 58, leavers: 13 },
    { bu: "Operations & Delivery", dept: "Field Operations", active: 112, leavers: 36 },
    { bu: "Operations & Delivery", dept: "Supply Chain & Logistics", active: 16, leavers: 5 },
    { bu: "Engineering & Commercial", dept: "Engineering & Design", active: 22, leavers: 5 },
    { bu: "Engineering & Commercial", dept: "Quantity Surveying", active: 18, leavers: 3 },
    { bu: "Engineering & Commercial", dept: "Procurement & Contracts", active: 12, leavers: 2 },
    { bu: "Engineering & Commercial", dept: "Safety & Quality", active: 14, leavers: 3 },
    { bu: "Corporate & Governance", dept: "Administration & Office", active: 19, leavers: 4 },
    { bu: "Corporate & Governance", dept: "Finance & Accounting", active: 4, leavers: 1 },
    { bu: "Corporate & Governance", dept: "Human Resources", active: 3, leavers: 0 },
    { bu: "Corporate & Governance", dept: "Internal Audit & Risk", active: 2, leavers: 0 }
  ];

  const EXIT_REASONS = [
    "Workload & Site Pressure",
    "Career Progression",
    "Compensation & Benefits",
    "Contract End",
    "Management & Communication",
    "Performance / Probation Fail",
    "Personal / Relocation"
  ];

  // Verified exit-reason counts by role scope
  const REASON_COUNTS = {
    Role_Executive_Unmasked: {
      "Workload & Site Pressure": 24,
      "Career Progression": 13,
      "Compensation & Benefits": 12,
      "Contract End": 8,
      "Management & Communication": 7,
      "Performance / Probation Fail": 4,
      "Personal / Relocation": 4
    },
    Role_FieldOps_Manager: {
      "Workload & Site Pressure": 10,
      "Career Progression": 5,
      "Compensation & Benefits": 6,
      "Contract End": 5,
      "Management & Communication": 3,
      "Performance / Probation Fail": 3,
      "Personal / Relocation": 4
    },
    Role_CorpGov_Protected: {
      "Workload & Site Pressure": 1,
      "Career Progression": 0,
      "Compensation & Benefits": 0,
      "Contract End": 0,
      "Management & Communication": 0,
      "Performance / Probation Fail": 0,
      "Personal / Relocation": 0
    }
  };

  // Probation exits (<=180 days) verified against v1.0.0 prototype output
  const PROBATION_EXITS = {
    Role_Executive_Unmasked: { count: 31, total: 72, share: "43.1%" },
    Role_FieldOps_Manager: { count: 16, total: 36, share: "44.4%" },
    Role_CorpGov_Protected: { count: 0, total: 1, share: "--" }
  };

  // Verified 24-month company-wide bridge (2025-01 to 2026-12)
  const COMPANY_BRIDGE_24M = [
    { ym: "2025-01", year: 2025, open: 166, hires: 4, leavers: 3 },
    { ym: "2025-02", year: 2025, open: 167, hires: 5, leavers: 2 },
    { ym: "2025-03", year: 2025, open: 170, hires: 7, leavers: 4 },
    { ym: "2025-04", year: 2025, open: 173, hires: 3, leavers: 6 },
    { ym: "2025-05", year: 2025, open: 170, hires: 6, leavers: 1 },
    { ym: "2025-06", year: 2025, open: 175, hires: 12, leavers: 0 },
    { ym: "2025-07", year: 2025, open: 187, hires: 7, leavers: 1 },
    { ym: "2025-08", year: 2025, open: 193, hires: 7, leavers: 2 },
    { ym: "2025-09", year: 2025, open: 198, hires: 6, leavers: 3 },
    { ym: "2025-10", year: 2025, open: 201, hires: 4, leavers: 3 },
    { ym: "2025-11", year: 2025, open: 202, hires: 3, leavers: 2 },
    { ym: "2025-12", year: 2025, open: 203, hires: 5, leavers: 1 },
    { ym: "2026-01", year: 2026, open: 207, hires: 7, leavers: 1 },
    { ym: "2026-02", year: 2026, open: 213, hires: 5, leavers: 4 },
    { ym: "2026-03", year: 2026, open: 214, hires: 10, leavers: 8 },
    { ym: "2026-04", year: 2026, open: 216, hires: 9, leavers: 2 },
    { ym: "2026-05", year: 2026, open: 223, hires: 11, leavers: 7 },
    { ym: "2026-06", year: 2026, open: 227, hires: 8, leavers: 2 },
    { ym: "2026-07", year: 2026, open: 233, hires: 10, leavers: 3 },
    { ym: "2026-08", year: 2026, open: 240, hires: 11, leavers: 3 },
    { ym: "2026-09", year: 2026, open: 248, hires: 19, leavers: 3 },
    { ym: "2026-10", year: 2026, open: 264, hires: 15, leavers: 1 },
    { ym: "2026-11", year: 2026, open: 278, hires: 4, leavers: 8 },
    { ym: "2026-12", year: 2026, open: 274, hires: 8, leavers: 2 }
  ];

  // Verified CorpGov 2026 monthly bridge rows (illustrates cross-page observation)
  const CORPGOV_BRIDGE_2026 = [
    { ym: "2026-01", year: 2026, open: 8, hires: 0, leavers: 0 },
    { ym: "2026-02", year: 2026, open: 8, hires: 0, leavers: 0 },
    { ym: "2026-03", year: 2026, open: 8, hires: 0, leavers: 0 },
    { ym: "2026-04", year: 2026, open: 8, hires: 0, leavers: 0 },
    { ym: "2026-05", year: 2026, open: 8, hires: 0, leavers: 0 },
    { ym: "2026-06", year: 2026, open: 8, hires: 1, leavers: 0 },
    { ym: "2026-07", year: 2026, open: 9, hires: 0, leavers: 0 },
    { ym: "2026-08", year: 2026, open: 9, hires: 1, leavers: 0 },
    { ym: "2026-09", year: 2026, open: 10, hires: 0, leavers: 0 },
    { ym: "2026-10", year: 2026, open: 10, hires: 0, leavers: 0 },
    { ym: "2026-11", year: 2026, open: 10, hires: 0, leavers: 1 },
    { ym: "2026-12", year: 2026, open: 9, hires: 0, leavers: 0 }
  ];

  // Verified FieldOps rows (2025-01 to 2026-01 only; later 2026 months omitted to avoid guessing)
  const FIELDOPS_BRIDGE_PARTIAL = [
    { ym: "2025-01", year: 2025, open: 75, hires: 3, leavers: 1 },
    { ym: "2025-02", year: 2025, open: 77, hires: 1, leavers: 1 },
    { ym: "2025-03", year: 2025, open: 77, hires: 4, leavers: 0 },
    { ym: "2025-04", year: 2025, open: 81, hires: 0, leavers: 2 },
    { ym: "2025-05", year: 2025, open: 79, hires: 0, leavers: 1 },
    { ym: "2025-06", year: 2025, open: 78, hires: 5, leavers: 0 },
    { ym: "2025-07", year: 2025, open: 83, hires: 1, leavers: 1 },
    { ym: "2025-08", year: 2025, open: 83, hires: 6, leavers: 1 },
    { ym: "2025-09", year: 2025, open: 88, hires: 2, leavers: 2 },
    { ym: "2025-10", year: 2025, open: 88, hires: 2, leavers: 2 },
    { ym: "2025-11", year: 2025, open: 88, hires: 2, leavers: 2 },
    { ym: "2025-12", year: 2025, open: 88, hires: 2, leavers: 1 },
    { ym: "2026-01", year: 2026, open: 89, hires: 3, leavers: 1 }
  ];

  const FIELDOPS_24M_TOTALS = {
    open: 75,
    hires: 73,
    leavers: 36,
    net: 37,
    close: 112,
    avg24: 90.4
  };

  const SCENARIOS = {
    s1: {
      role: "Role_Executive_Unmasked",
      viewMode: "unmasked",
      kThreshold: 5,
      period: "2026",
      lockAuditCard: true,
      zh: {
        plain: "展示 2026 全公司未遮罩管理層全景：因下半年集中入職（9 月 19 人、10 月 15 人），用 12 個月月均人數 239.5 計算得全年流失率 18.4%，高於簡單平均口徑的 18.1%。",
        tech: "對應報表第 1–2 頁（1_Executive_Unmasked 與 2_Monthly_Bridge_Exec）。未套用 k=5 遮罩，所有 11 個原始部門與 7 類離職原因均顯示實數；此視圖在正式環境建議與主管報表分開部署。"
      },
      en: {
        plain: "Shows the unmasked 2026 executive view: because hiring clustered in late 2026 (19 hires in Sep, 15 in Oct), 12-month average headcount (239.5) produces 18.4% turnover versus 18.1% under a simple midpoint average.",
        tech: "Mirrors Pages 1–2 (1_Executive_Unmasked and 2_Monthly_Bridge_Exec) with no k=5 masking across all 11 raw departments and 7 exit reasons. Recommended for a separate app in production."
      }
    },
    s2: {
      role: "Role_Executive_Unmasked",
      viewMode: "masked",
      kThreshold: 5,
      period: "all",
      lockAuditCard: true,
      zh: {
        plain: "切換至部門主管受控視角：財會（4 人）、人力資源（3 人）與內審（2 人）歸入 9 人的「企業管治 — 其他／受保護合併組」，離職 1–4 人的細格顯示為 <5（主抑制），並隱藏總計列。",
        tech: "對應第 3 頁（3_Manager_k5_Masked）：11 個原始部門整合為 9 個顯示組別，5 組部門細格與 2 類離職原因觸發主抑制；同時鎖定對賬卡互動，點選單一部門時對賬數字保持 280 / 72。"
      },
      en: {
        plain: "Switches to the masked manager view: Finance (4), HR (3), and Internal Audit (2) roll up into a 9-person protected group; counts of 1–4 exits display as <5 (Primary Suppressed), and totals are hidden.",
        tech: "Mirrors Page 3 (3_Manager_k5_Masked): 11 raw departments group into 9 rows, 5 department cells and 2 reason rows trigger primary suppression, and locked card interactions keep reconciliation at 280 / 72."
      }
    },
    s3: {
      role: "Role_FieldOps_Manager",
      viewMode: "masked",
      kThreshold: 5,
      period: "2025",
      lockAuditCard: true,
      zh: {
        plain: "模擬前線工程主管（Role_FieldOps_Manager）：登入後只看到負責部門（現職 112 人、離職 36 人）；右側離職原因中，少於 5 人的三個類別遮罩成 <5（主抑制）。",
        tech: "透過 Dim_Dept_k5[Dept_Manager_View_k5] 單向 RLS 鎖定範圍，連帶全域對賬卡亦只反映 112 / 36。已核對 2025 年月均流失率為 16.9%（28 入職、14 離職）；切換至未遮罩視圖即可看見該 3 類原因實數（4 / 3 / 3）。"
      },
      en: {
        plain: "Simulates the Field Operations manager role: only Field Operations (112 active, 36 exits) is visible, and the 3 exit reasons below 5 exits are masked as <5 (Primary Suppressed).",
        tech: "Single-direction RLS on Dim_Dept_k5[Dept_Manager_View_k5] scopes all visuals—including reconciliation—to 112 / 36. Verified 2025 turnover is 16.9% (28 hires, 14 exits); switching to Unmasked reveals the underlying 4 / 3 / 3 counts."
      }
    },
    s4: {
      role: "Role_CorpGov_Protected",
      viewMode: "masked",
      kThreshold: 5,
      period: "2026",
      lockAuditCard: true,
      zh: {
        plain: "模擬受保護合併組視角（Role_CorpGov_Protected）：只見到合併後的 9 位現職同事，離職人數與唯一發生的離職原因均顯示為 <5（主抑制），不會暴露具體來自哪一個細部門。",
        tech: "對賬卡顯示 PASS | 可見範圍 HC (9) | 可見離職 (<5)，於受控頁面內不直接點名個別員工或 2–4 人細部門。"
      },
      en: {
        plain: "Simulates the protected corporate group view: only the combined 9 active staff appear, and both the exit count and its single exit reason display as <5 without naming the underlying small department.",
        tech: "The reconciliation card displays PASS | Visible HC (9) | Visible Exits (<5), avoiding direct attribution inside the masked manager view."
      }
    },
    s5: {
      role: "Role_CorpGov_Protected",
      viewMode: "unmasked",
      kThreshold: 5,
      period: "2026",
      lockAuditCard: true,
      zh: {
        plain: "重要觀察：同一位受保護組主管只要切到「未遮罩視圖」（如同在同一個 .pbix 檔內切回第 1–2 頁），就能看到離職其實來自「財務及會計」，且發生於 2026-11（當月流失率 10.5%、全年率 11.4%）。",
        tech: "此觀察說明視覺層 k=5 遮罩本身不足以作為正式安全邊界。企業在正式環境部署時，建議把管理層報表與主管報表拆分為獨立語意模型與獨立 Power BI App。"
      },
      en: {
        plain: "Key observation: when the same restricted role switches to the Unmasked view (mirroring Pages 1–2 inside the same .pbix), it reveals that the exit came from Finance & Accounting in 2026-11 (10.5% monthly, 11.4% full-year).",
        tech: "Demonstrates why visual k=5 masking alone is not a production security boundary. Live deployments should separate executive and manager reports into distinct semantic models and Power BI Apps."
      }
    }
  };

  const I18N = {
    zh: {
      pageTitle: "離職分析與小樣本保護示範原型 | EnterpriseDemo-TurnoverBI",
      pageDesc: "以 352 筆合成資料示範中小企離職分析：24 個月人頭變動橋（月均流失率 15.1% / 18.4%）、k=5 部門合併與小樣本遮罩、雙口徑對賬及 RLS 角色測試紀錄。非 AI 確定性計算。",
      toggleBtn: "English",
      brandTitle: "離職分析與小樣本保護原型",
      eyebrow: "中小企離職流動分析・純合成資料參考原型（v1.0.0・非 AI 確定性規則）",
      heroTitle: "看清離職數字，同時守住小部門私隱：從月均人數口徑到權限邊界的實務示範",
      heroLead: "中小型機構在整理年度離職報告時，常見兩個難題：一是下半年集中請人令簡單平均算低了流失率；二是財會、人力資源等小部門只有 2–4 人，直接列數字容易變相指向個別同事。本示範頁以 352 筆虛擬員工紀錄（無真實個資、無 AI 模型），讓你免裝軟件即可試玩月度人數變動橋、小樣本合併保護、角色權限篩選，以及「只遮蔽畫面為何不等同真正安全」。",
      chipSynthetic: "純合成資料・352 筆紀錄",
      chipNonAi: "確定性計算・非 AI 系統",
      chipRef: "參考原則：小樣本保護 (k=5) / RLS",
      chipCsp: "Strict CSP・零對外傳輸",
      painTitle: "整理離職報告時最常見的三個難題",
      pain1: "全年流失率容易算低：若下半年急促增聘，只用「(期初 + 期末) ÷ 2」做分母會拉高平均人數，低估實際人員流動壓力。",
      pain2: "小部門數字容易「一眼認出是誰」：2–4 人的後勤團隊一旦列出單月離職數或細分類原因，同事之間往往很快就能猜到對象。",
      pain3: "只改圖表外觀容易忽略跨頁漏數：若把「未遮罩全景頁」與「主管簡化頁」放在同一個報表檔內，切換分頁仍可能看到受限細節。",
      solTitle: "本示範原型提供的實用做法",
      sol1: "建立 24 個月人頭變動橋：按月追蹤期初、入職、離職與期末人數，改以 12 個月月均人數作全年分母，並支援跨年 3 個月滾動平均。",
      sol2: "合併小部門與遮罩細格：現職低於門檻（預設 k=5）的部門歸入同業務單元受保護組，明細隱藏總計列，以降低單表直接相減風險。",
      sol3: "分開全域與可見範圍對賬，並如實記錄邊界：鎖定對賬卡互動以免點選某列時跳數，同時把測試發現的跨頁揭露情況完整攤開說明。",
      simTitle: "互動體驗沙盒：切換角色、門檻與視圖，即時觀察數字與保護效果",
      simSub: "免登入、免上傳任何公司資料。點選下方五個情境，或手動切換「角色身分」、「保護門檻 k」及「是否展示未遮罩頁」，所有運算均在瀏覽器本地執行，無資料外傳。",
      btnS1: "情境 1：管理層全景（280 / 72）",
      btnS2: "情境 2：主管受控視角（k=5 合併）",
      btnS3: "情境 3：前線工程主管（112 / 36）",
      btnS4: "情境 4：受保護合併組（9 / <5）",
      btnS5: "情境 5：跨頁資訊揭露觀察",
      lblRoleSelect: "模擬角色 (RLS)：",
      lblViewMode: "頁面視圖：",
      lblKThreshold: "保護門檻 k：",
      lblPeriodSelect: "變動橋年份：",
      lblLockAudit: "鎖定對賬卡互動",
      btnReset: "重設預設",
      panelScope: "1. 當前可見範圍與部門分組",
      lblActiveHc: "現職人數（2026-12 快照）",
      lblLeavers: "2025–2026 累計離職人數",
      lblGroupCount: "顯示組別數（原始部門）",
      lblSuppressedCells: "觸發小樣本抑制的細格",
      lblAuditCard: "對賬檢查結果",
      panelTurnover: "2. 流失率口徑對照（月均 vs 簡單平均）",
      lblOpeningClosing: "期初 → 期末人數",
      lblAvgMonthly: "月均人數（新口徑）",
      lblRateMonthly: "全年總流失率（月均口徑）",
      lblRateSimple: "對照：簡單平均口徑",
      lblProbation: "試用期離職佔比（≤180 日）",
      lblRateBar: "所選年份流失率刻度（以 30% 為上限）",
      panelGuardrails: "3. 保護狀態與風險提示",
      lblPlainTakeaway: "管理與業務重點：",
      lblTechTakeaway: "規則與權限說明：",
      workbenchTitle: "明細試算表、變動橋驗證與口徑試算器",
      detDeptTitle: "1. 各部門人數與小樣本保護表（Dim_Dept_k5 門檻模擬）",
      btnClearDeptPick: "清除部門點選",
      thDeptGroup: "顯示組別／部門名稱",
      thBu: "業務單元",
      thActive: "現職人數",
      thLeavers: "離職人數",
      thProtectState: "保護狀態",
      thPickDemo: "點選模擬",
      detReasonTitle: "2. 離職原因分佈與遮罩對照表（Exit_Reason）",
      thReason: "離職原因",
      thReasonDisplay: "當前視圖顯示值",
      thReasonShare: "佔比（未遮罩時顯示）",
      detBridgeTitle: "3. 月度人頭變動橋（2025-01 至 2026-12）",
      thYm: "月份",
      thOpen: "期初",
      thHires: "入職",
      thExit: "離職",
      thNet: "淨增減",
      thClose: "期末",
      thAvgHc: "月均人數",
      thMonthRate: "月流失率",
      thRoll3m: "3 個月滾動平均",
      detCalcTitle: "4. 流失率口徑試算器與原型下載",
      detCalcDesc: "輸入貴公司的期初、期末、全年離職與實際月均人數，即時比較「月均口徑」與「簡單平均口徑」的差異（全程本地計算，不儲存或上傳任何數字）。",
      lblCalcOpen: "年初人數（期初）",
      lblCalcClose: "年末人數（期末）",
      lblCalcLeavers: "全年離職人數",
      lblCalcMonthlyAvg: "12 個月平均人數",
      btnDownloadPbix: "下載 Power BI 原型 (.pbix)",
      btnExportCsv: "匯出目前變動橋 (.csv · 防公式注入)",
      btnViewRepo: "查看 GitHub 說明與原型 →",
      pbixNote: "備註：TurnoverBI_Demo.pbix 內僅含 352 筆合成資料，建議以 Power BI Desktop 開啟檢視；正式環境使用真實員工資料前，請參考下方文件進行權限拆分與安全設定。",
      deepTitle: "技術規格、法規適用範圍與資安說明",
      det1Title: "1. 欄位規格、運作流程與治理文件（Schemas, Flows & Docs）",
      det1Desc: "即使不安裝 Power BI Desktop，亦可直接透過以下開放文件檢視欄位定義、保護門檻與控制範圍：",
      linkEmpSchema: "14 欄員工快照輸入結構（JSON Schema Draft 2020-12）",
      linkK5Schema: "k=5 部門合併、主／次級抑制參數與已知限制規格",
      linkGovJson: "法規與 ISO 標準適用性評估清單（v1.0.0・無 AI・純合成資料）",
      linkFlowDoc: "資料流與揭露控制 5 步說明（v1.0.0）",
      linkFlowSample: "未來 Microsoft 365 排程異常通知參考樣板（未接通正式租戶）",
      linkGovDoc: "中英雙語適用性說明與重評觸發條件（v1.0.0）",
      linkSecDoc: "資料禁上傳聲明、跨頁揭露限制紀錄與私密通報方式",
      det2Title: "2. 法規與國際標準適用性概覽",
      det2Disclaimer: "本專案為使用合成資料之確定性示範原型，並非已認證之管理體系。下表按實際技術內容與資料性質如實標示適用範圍：",
      thFramework: "法規／標準",
      thApplicability: "現況判定",
      thRationale: "實務說明與重評條件",
      fw1Name: "EU AI Act / 國家網信辦 AI 規定 / ISO/IEC 42001:2023",
      fw1Status: "不適用（無 AI）",
      fw1Note: "僅使用確定性公式與靜態角色規則，無機器學習、預測評分或生成式 AI 元件；僅於未來導入預測模型或 Copilot 代理時須重評。",
      fw2Name: "反歧視及僱傭平等法例",
      fw2Status: "不適用",
      fw2Note: "14 欄輸入結構不含性別、年齡、種族、殘疾或家庭崗位等受保護特徵欄位，亦無自動化人事評分決策。",
      fw3Name: "香港 PDPO (Cap. 486) / EU GDPR / 內地個保法",
      fw3Status: "示範檔不適用／真實資料視法域評估",
      fw3Note: "公開示範頁僅含合成資料；如企業未來接入真實員工名冊或涉及跨境傳送，通常須由法務與私隱人員按適用法域評估合法基礎、最小化與安全措施。",
      fw4Name: "ISO/IEC 27001:2022 / ISO/IEC 27701:2025",
      fw4Status: "僅作設計參考",
      fw4Note: "不聲稱通過認證；僅於原型與未來部署建議中參考最小權限、職責分離、限制原始資料匯出及異常紀錄等常見控制方向。",
      fw5Name: "統計揭露控制（小樣本保護 k=5）",
      fw5Status: "已作基礎示範",
      fw5Note: "已示範部門合併、1–4 主抑制與單格次級保護；並列最小值僅遮蔽 1 格、外部總數引致的區間收窄及單檔跨頁揭露均列為已知限制。",
      det3Title: "3. 展示頁資安防護與代管邊界（Security Posture）",
      sec1: "嚴格內容安全政策（CSP）：設定 default-src 'none' 並封鎖 connect-src、object-src 與 media-src，零 unsafe-inline，亦無任何外部字體、CDN 或追蹤請求。",
      sec2: "零儲存與 DOM 注入防護：不設 Cookie、localStorage 或 sessionStorage；示範資料與多語系字典經 Object.freeze 深層凍結，畫面僅使用 textContent 與安全 DOM API，無 innerHTML 注入面。",
      sec3: "CSV 公式注入防護與靜態代管邊界：匯出 CSV 自動於 = + - @ 等危險開頭字元（含前導空白情況）前加上單引號；GitHub Pages 不支援自訂 HTTP 回應標頭（如 frame-ancestors），如於企業內網自行代管應在反向代理層補齊。",
      footerLeft: "© 2026 EnterpriseDemo-TurnoverBI • Synthetic Non-AI Reference Prototype (v1.0.0) • MIT License",
      footerDisclaimer: "免責聲明：本專案為離職分析與小樣本保護示範原型，頁面內所有紀錄與部門數值均為合成示範資料，不構成法律、合規認證、資安保證或正式上線建議。",
      footerLink: "查看 GitHub 原始碼與說明文件",
      roleLabels: {
        Role_Executive_Unmasked: "管理層（無 RLS 限制）",
        Role_FieldOps_Manager: "前線工程主管（Field Operations）",
        Role_CorpGov_Protected: "受保護合併組（CorpGov <5）"
      },
      viewModeLabels: {
        masked: "受控視圖（k 合併與遮罩）",
        unmasked: "未遮罩視圖（如同切回第 1–2 頁）"
      },
      periodLabels: {
        all: "全部 24 個月（僅展示總計）",
        "2025": "2025 全年（12 個月）",
        "2026": "2026 全年（12 個月）"
      },
      buLabels: {
        "Operations & Delivery": "營運及交付",
        "Engineering & Commercial": "工程及商業",
        "Corporate & Governance": "企業管治"
      },
      deptLabels: {
        "Project Delivery": "項目交付",
        "Field Operations": "前線工程",
        "Supply Chain & Logistics": "供應鏈及物流",
        "Engineering & Design": "工程及設計",
        "Quantity Surveying": "工料測量",
        "Procurement & Contracts": "採購及合約",
        "Safety & Quality": "安全及品質",
        "Administration & Office": "行政及辦公室",
        "Finance & Accounting": "財務及會計",
        "Human Resources": "人力資源",
        "Internal Audit & Risk": "內部審計及風險"
      },
      aggSuffix: " — 其他／受保護合併組",
      reasonLabels: {
        "Workload & Site Pressure": "工作量及工地壓力",
        "Career Progression": "職業發展",
        "Compensation & Benefits": "薪酬及福利",
        "Contract End": "合約完結",
        "Management & Communication": "管理及溝通",
        "Performance / Probation Fail": "表現／試用期未達標",
        "Personal / Relocation": "個人／遷居"
      },
      statusLabels: {
        unmasked: "未遮罩（實數）",
        visible: "正常顯示",
        zero: "無離職",
        primary: "主抑制 (<{k})",
        secondary: "次級保護"
      },
      maskedPrimaryText: "<{k}（主抑制）",
      maskedSecondaryText: "已遮罩（次級保護）",
      btnPick: "點選",
      btnPicked: "已選",
      auditPassGlobal: "PASS（全域）",
      auditPassVisible: "PASS（可見範圍）",
      auditDriftSelected: "提醒：隨點選縮窄",
      auditDetailLocked: "對賬範圍：{scope}｜現職 {hc}、離職 {lv}（已鎖定，不受點選單列影響）。",
      auditDetailUnlocked: "警告：未鎖定對賬卡！因點選了「{dept}」，對賬卡已縮窄為局部數值（現職 {hc}、離職 {lv}），容易誤導為整體總數。",
      deptHintMasked: "現職低於 {k} 的部門已合併並隱藏總計列；點選任一列可比較「鎖定／未鎖定」對賬卡差異。",
      deptHintUnmasked: "現正顯示未遮罩原始部門；正式環境不應與受控主管報表放於同一檔案。",
      deptTotalHidden: "受控視圖已隱藏表尾總計列，以減少單表直接相減反推小樣本數字的機會（惟外部取得總數時仍可能出現區間收窄）。",
      deptTotalShown: "未遮罩總計：現職 {hc} 人、累計離職 {lv} 人。",
      reasonHintDefault: "顯示當前角色與保護門檻下的離職原因分佈；0 筆原因列已省略（與報表設定一致）。",
      reasonHintNoSplit: "說明：已點選單一部門「{dept}」，惟本靜態頁僅收錄全公司、前線工程及受保護組三組已核對明細；目前維持顯示角色層級明細。",
      bridgeNoteCompany: "顯示全公司已核實之 24 個月變動橋（2025-01 至 2026-12）。2026-01 的 3 個月滾動平均為 1.3，反映跨年銜接 2025-11 及 2025-12。注意：24 個月總計列的月均人數（212.5）不宜作單年分母。",
      bridgeNoteCorpGov: "顯示受保護組（Role_CorpGov_Protected）2026 年已核實之 12 個月變動橋：可見離職集中於 2026-11（當月流失率 10.5%、全年率 11.4%）。此為未遮罩跨頁揭露的實例。",
      bridgeNoteFieldOps: "為免展示未經核對的模擬月數，此處僅列出原型驗證期間已逐行核實的 2025-01 至 2026-01（共 13 個月）及 24 個月總計（75 / 73 / 36 / 37 / 112 / 90.4）。",
      totalRowLabel: "總計",
      alertCrossPageCorpGov: "偵測到跨頁揭露風險：受保護組在未遮罩視圖中直接露出「財務及會計」1 筆離職（2026-11・工作量及工地壓力）。",
      alertCrossPageFieldOps: "偵測到跨頁揭露風險：前線工程主管在未遮罩視圖中可直接看到原應遮罩的 3 類原因實數（4 / 3 / 3）及試用期離職 16 人。",
      alertUnmaskedExec: "目前為未遮罩管理層全景視圖（僅供獲授權高層獨立檢視，建議與主管 App 分開部署）。",
      alertAuditUnlocked: "已關閉「鎖定對賬卡互動」：點選單一部門列將導致對賬數字局部漂移。",
      alertMaskedOk: "已啟用 k={k} 部門合併、細格抑制與隱藏總計；請留意仍存在區間收窄與跨時間差分等統計限制。",
      alertTieNote: "提示：若僅有 1 格觸發主抑制且出現並列最小值，本原型只會遮蔽其中 1 格。",
      alertNoSecondary: "目前角色範圍內並無大於或等於 k 的對照組可供次級遮罩，因此仍應配合限制匯出與分開部署。",
      chipPrimary: "主抑制：{n} 格",
      chipSecondary: "次級保護：{n} 格",
      chipGroups: "組別：{n} 組",
      chipDq: "示範檔 DQ 異常：0",
      diffNoteSingle: "兩者相差 {diff} 個百分點（簡單平均：{simple}）。",
      csvHeaders: ["月份", "期初", "入職", "離職", "淨增減", "期末", "月均人數", "月流失率", "3個月滾動平均"]
    },
    en: {
      pageTitle: "Turnover Analytics & Small-Cell Protection Prototype | EnterpriseDemo-TurnoverBI",
      pageDesc: "Synthetic-data turnover analytics prototype (352 rows): 24-month headcount bridge (15.1% / 18.4% turnover), k=5 department grouping and suppression, dual-scope reconciliation, and RLS testing notes. Deterministic non-AI.",
      toggleBtn: "繁體中文",
      brandTitle: "Turnover Analytics & k=5 Prototype",
      eyebrow: "SME Turnover Analytics • Synthetic Data Reference Prototype (v1.0.0 • Deterministic Non-AI)",
      heroTitle: "Read Turnover Clearly While Protecting Small Teams: Headcount Denominators to Access Boundaries",
      heroLead: "Small and mid-sized organizations face two recurring hurdles in annual turnover reporting: late-year hiring causes simple midpoint averages to understate turnover, while 2–4 person support teams make individual exits easy to infer. Built with 352 synthetic records (no real personal data, no AI models), this browser sandbox lets you test monthly bridges, k-threshold grouping, role filtering, and why masking visuals alone is not a security boundary.",
      chipSynthetic: "Synthetic Data • 352 Rows",
      chipNonAi: "Deterministic Logic • Non-AI",
      chipRef: "Concepts: k=5 Grouping / RLS",
      chipCsp: "Strict CSP • Zero Egress",
      painTitle: "Three Common Challenges in Turnover Reporting",
      pain1: "Understated annual turnover: When hiring clusters in the second half of the year, dividing exits by (opening + closing) / 2 inflates average headcount and softens apparent turnover.",
      pain2: "Small teams become identifiable: Showing monthly exits or granular exit reasons for 2–4 person back-office teams often points straight to an individual.",
      pain3: "Visual fixes can miss cross-page exposure: Keeping unmasked executive tabs and masked manager tabs inside the same report file lets restricted roles switch pages to view raw details.",
      solTitle: "What This Reference Prototype Demonstrates",
      sol1: "24-month headcount bridge: Tracks opening, hires, exits, and closing counts monthly, using 12-month average headcount as the annual denominator plus a cross-year 3-month rolling average.",
      sol2: "Department grouping and cell suppression: Teams below the active threshold (default k=5) roll up into a business-unit group, with table totals hidden to reduce single-table subtraction risk.",
      sol3: "Separated reconciliation and candid limits: Locks audit-card interactions against row clicks and documents cross-page disclosure observations alongside known statistical limits.",
      simTitle: "Interactive Sandbox: Switch Roles, Thresholds & Views Live",
      simSub: "No login or company upload required. Select a preset scenario below or adjust Role, threshold k, and View Mode manually. Everything runs locally in your browser with zero data egress.",
      btnS1: "Scenario 1: Executive Overview (280 / 72)",
      btnS2: "Scenario 2: Masked Manager View (k=5)",
      btnS3: "Scenario 3: Field Ops Manager (112 / 36)",
      btnS4: "Scenario 4: Protected Group (9 / <5)",
      btnS5: "Scenario 5: Cross-Page Exposure Check",
      lblRoleSelect: "Simulated Role (RLS):",
      lblViewMode: "Page View:",
      lblKThreshold: "Threshold k:",
      lblPeriodSelect: "Bridge Period:",
      lblLockAudit: "Lock reconciliation card",
      btnReset: "Reset Default",
      panelScope: "1. Visible Scope & Department Grouping",
      lblActiveHc: "Active Headcount (2026-12 snapshot)",
      lblLeavers: "Cumulative Exits (2025–2026)",
      lblGroupCount: "Displayed Groups (Raw Depts)",
      lblSuppressedCells: "Suppressed Cells",
      lblAuditCard: "Reconciliation Check",
      panelTurnover: "2. Turnover Denominator (Monthly Avg vs. Simple)",
      lblOpeningClosing: "Opening → Closing HC",
      lblAvgMonthly: "Monthly Avg HC (Preferred)",
      lblRateMonthly: "Full-Year Turnover (Monthly Avg)",
      lblRateSimple: "Reference: Simple Midpoint Avg",
      lblProbation: "Probation Exits (≤180 days)",
      lblRateBar: "Selected-Year Turnover Scale (30% cap)",
      panelGuardrails: "3. Protection Status & Risk Notes",
      lblPlainTakeaway: "Management Takeaway:",
      lblTechTakeaway: "Rule & Access Notes:",
      workbenchTitle: "Interactive Tables, Monthly Bridge & Denominator Calculator",
      detDeptTitle: "1. Department Counts & Small-Cell Protection (Dim_Dept_k5 Threshold Simulation)",
      btnClearDeptPick: "Clear Selection",
      thDeptGroup: "Displayed Group / Department",
      thBu: "Business Unit",
      thActive: "Active HC",
      thLeavers: "Exits",
      thProtectState: "Protection State",
      thPickDemo: "Click Test",
      detReasonTitle: "2. Exit Reason Distribution & Masking Table (Exit_Reason)",
      thReason: "Exit Reason",
      thReasonDisplay: "Displayed Value",
      thReasonShare: "Share (Unmasked Only)",
      detBridgeTitle: "3. Monthly Headcount Bridge (2025-01 to 2026-12)",
      thYm: "Month",
      thOpen: "Opening",
      thHires: "Hires",
      thExit: "Exits",
      thNet: "Net",
      thClose: "Closing",
      thAvgHc: "Monthly Avg",
      thMonthRate: "Monthly Rate",
      thRoll3m: "3M Rolling Avg",
      detCalcTitle: "4. Turnover Denominator Calculator & Prototype Download",
      detCalcDesc: "Enter opening headcount, closing headcount, annual exits, and actual 12-month average headcount to compare monthly-average vs. simple-midpoint turnover locally (nothing is stored or sent).",
      lblCalcOpen: "Opening Headcount",
      lblCalcClose: "Closing Headcount",
      lblCalcLeavers: "Annual Exits",
      lblCalcMonthlyAvg: "12-Month Average HC",
      btnDownloadPbix: "Download Power BI Prototype (.pbix)",
      btnExportCsv: "Export Current Bridge (.csv · Formula-Safe)",
      btnViewRepo: "View GitHub Repo & Prototype →",
      pbixNote: "Note: TurnoverBI_Demo.pbix contains 352 synthetic rows only for Power BI Desktop review. Before connecting real employee records, review the documentation below for report separation and access hardening.",
      deepTitle: "Technical Specifications, Regulatory Scope & Security Posture",
      det1Title: "1. Schemas, Process Flow & Governance Docs",
      det1Desc: "Inspect field definitions, suppression parameters, and control boundaries directly without opening Power BI Desktop:",
      linkEmpSchema: "14-column employee snapshot schema (JSON Schema Draft 2020-12)",
      linkK5Schema: "k=5 grouping, primary/secondary suppression rules & known limits",
      linkGovJson: "Regulatory & ISO applicability manifest (v1.0.0, non-AI, synthetic data)",
      linkFlowDoc: "5-step data flow and disclosure-control overview (v1.0.0)",
      linkFlowSample: "Future M365 refresh/alert flow template (not connected to live tenant)",
      linkGovDoc: "Bilingual applicability statement and reassessment triggers (v1.0.0)",
      linkSecDoc: "No-real-data notice, cross-page observations & private reporting",
      det2Title: "2. Regulatory & Standards Applicability Overview",
      det2Disclaimer: "This repository is a deterministic, synthetic-data prototype—not a certified management system. Applicability below reflects actual technical scope and data posture:",
      thFramework: "Regulation / Standard",
      thApplicability: "Current Status",
      thRationale: "Practical Assessment & Reassessment Triggers",
      fw1Name: "EU AI Act / CAC AI Rules / ISO/IEC 42001:2023",
      fw1Status: "Not Applicable (No AI)",
      fw1Note: "Uses deterministic formulas and static role rules only, with zero ML, scoring, or generative AI. Reassess only if predictive models or Copilot agents are later added.",
      fw2Name: "Anti-Discrimination & Employment Equality Laws",
      fw2Status: "Not Applicable",
      fw2Note: "The 14-column input excludes protected demographic attributes (sex, age, race, disability, family status) and produces no automated employment decisions.",
      fw3Name: "HK PDPO (Cap. 486) / EU GDPR / Mainland PIPL",
      fw3Status: "N/A to Demo / Conditional on Live Data",
      fw3Note: "Public pages hold synthetic records only. Production ingestion of live or cross-border employee rosters typically requires legal/privacy review under applicable jurisdictions.",
      fw4Name: "ISO/IEC 27001:2022 / ISO/IEC 27701:2025",
      fw4Status: "Design Reference Only",
      fw4Note: "No certification claimed. Common themes such as least privilege, separation of duties, export restriction, and audit logging are referenced conceptually.",
      fw5Name: "Statistical Disclosure Control (k=5)",
      fw5Status: "Basic Demo Implemented",
      fw5Note: "Demonstrates grouping, primary suppression (1–4), and single-cell secondary masking. Masking one cell on ties, interval disclosure with external totals, and cross-page exposure remain documented limits.",
      det3Title: "3. Static Web Security Posture & Hosting Boundary",
      sec1: "Strict Content Security Policy (CSP): Enforces default-src 'none' blocking connect-src, object-src, and media-src, with zero unsafe-inline and zero external fonts, CDNs, or telemetry.",
      sec2: "Zero Storage & Safe DOM Rendering: Uses no cookies, localStorage, or sessionStorage. Datasets and translations are deep-frozen via Object.freeze; rendering uses textContent and safe DOM APIs with zero innerHTML.",
      sec3: "CSV Formula Defense & Hosting Boundary: Exported CSV files prefix leading = + - @ characters (including after leading spaces) with a single quote. Because GitHub Pages does not allow custom HTTP headers (e.g., frame-ancestors), self-hosted intranet deployments should enforce them at the reverse proxy.",
      footerLeft: "© 2026 EnterpriseDemo-TurnoverBI • Synthetic Non-AI Reference Prototype (v1.0.0) • MIT License",
      footerDisclaimer: "Disclaimer: This turnover analytics and small-cell protection prototype uses synthetic data only. It does not constitute legal advice, compliance certification, security assurance, or production deployment guidance.",
      footerLink: "View GitHub Source & Documentation",
      roleLabels: {
        Role_Executive_Unmasked: "Executive (No RLS Filter)",
        Role_FieldOps_Manager: "Field Operations Manager",
        Role_CorpGov_Protected: "Protected Corporate Group (<5)"
      },
      viewModeLabels: {
        masked: "Masked View (k Grouping & Suppression)",
        unmasked: "Unmasked View (Like Pages 1–2)"
      },
      periodLabels: {
        all: "All 24 Months (Total Only)",
        "2025": "Full Year 2025 (12M)",
        "2026": "Full Year 2026 (12M)"
      },
      buLabels: {
        "Operations & Delivery": "Operations & Delivery",
        "Engineering & Commercial": "Engineering & Commercial",
        "Corporate & Governance": "Corporate & Governance"
      },
      deptLabels: {
        "Project Delivery": "Project Delivery",
        "Field Operations": "Field Operations",
        "Supply Chain & Logistics": "Supply Chain & Logistics",
        "Engineering & Design": "Engineering & Design",
        "Quantity Surveying": "Quantity Surveying",
        "Procurement & Contracts": "Procurement & Contracts",
        "Safety & Quality": "Safety & Quality",
        "Administration & Office": "Administration & Office",
        "Finance & Accounting": "Finance & Accounting",
        "Human Resources": "Human Resources",
        "Internal Audit & Risk": "Internal Audit & Risk"
      },
      aggSuffix: " — Other / Aggregated",
      reasonLabels: {
        "Workload & Site Pressure": "Workload & Site Pressure",
        "Career Progression": "Career Progression",
        "Compensation & Benefits": "Compensation & Benefits",
        "Contract End": "Contract End",
        "Management & Communication": "Management & Communication",
        "Performance / Probation Fail": "Performance / Probation Fail",
        "Personal / Relocation": "Personal / Relocation"
      },
      statusLabels: {
        unmasked: "Unmasked",
        visible: "Visible",
        zero: "Zero exits",
        primary: "Primary (<{k})",
        secondary: "Secondary Mask"
      },
      maskedPrimaryText: "<{k} (Primary)",
      maskedSecondaryText: "Masked (Secondary)",
      btnPick: "Select",
      btnPicked: "Selected",
      auditPassGlobal: "PASS (Global)",
      auditPassVisible: "PASS (Visible Scope)",
      auditDriftSelected: "Notice: Narrowed",
      auditDetailLocked: "Scope: {scope} | Active {hc}, Exits {lv} (locked against row clicks).",
      auditDetailUnlocked: "Warning: card unlocked! Clicking \"{dept}\" narrowed the audit card to Active {hc}, Exits {lv}, which can be mistaken for the overall total.",
      deptHintMasked: "Departments below {k} active staff are rolled up with totals hidden. Click any row to compare locked vs. unlocked audit cards.",
      deptHintUnmasked: "Showing unmasked raw departments. Avoid publishing unmasked tabs in the same file used by restricted managers.",
      deptTotalHidden: "Totals are hidden in the masked view to reduce single-table subtraction risk (interval disclosure can still occur if totals are known externally).",
      deptTotalShown: "Unmasked Total: {hc} Active, {lv} Exits.",
      reasonHintDefault: "Shows exit reasons for the active role and k threshold. Zero-count rows are omitted.",
      reasonHintNoSplit: "Note: \"{dept}\" was selected, but this static page stores verified reason splits only for All, Field Operations, and Protected CorpGov. Showing the role-level breakdown instead.",
      bridgeNoteCompany: "Verified company-wide 24-month bridge (2025-01 to 2026-12). The 2026-01 rolling 3M average (1.3) bridges across 2025-11 and 2025-12. Avoid using the 24M average (212.5) as a single-year turnover denominator.",
      bridgeNoteCorpGov: "Verified 2026 12-month bridge for Role_CorpGov_Protected: the single exit appears in 2026-11 (10.5% monthly, 11.4% full-year), illustrating cross-page exposure.",
      bridgeNoteFieldOps: "To avoid presenting unverified monthly rows, only the 13 months verified during prototype testing (2025-01 to 2026-01) and the verified 24M totals (75 / 73 / 36 / 37 / 112 / 90.4) are shown.",
      totalRowLabel: "Total",
      alertCrossPageCorpGov: "Cross-page exposure observed: unmasked view reveals the single exit came from Finance & Accounting (2026-11, Workload & Site Pressure).",
      alertCrossPageFieldOps: "Cross-page exposure observed: unmasked view reveals the 3 masked reason counts (4 / 3 / 3) and 16 probation exits.",
      alertUnmaskedExec: "Viewing unmasked executive data. Keep separated from manager-facing apps in live M365 deployments.",
      alertAuditUnlocked: "Card interaction lock is OFF: clicking a department row narrows the reconciliation card.",
      alertMaskedOk: "Threshold k={k} grouping, suppression, and hidden totals active. Interval disclosure and cross-period differencing limits still apply.",
      alertTieNote: "Tie-breaking note: when exactly 1 primary cell exists and multiple rows tie for smallest >=k, only 1 cell is masked.",
      alertNoSecondary: "No comparison row >=k exists in this role scope for secondary masking; enforce separate apps and export controls.",
      chipPrimary: "Primary: {n}",
      chipSecondary: "Secondary: {n}",
      chipGroups: "Groups: {n}",
      chipDq: "Demo DQ Issues: 0",
      diffNoteSingle: "Difference: {diff} pp (simple midpoint: {simple}).",
      csvHeaders: ["Month", "Opening", "Hires", "Exits", "Net", "Closing", "MonthlyAvg", "MonthlyRate", "Rolling3M"]
    }
  };

  window.TURNOVER_DATA = deepFreeze({
    policy: POLICY,
    departments: DEPARTMENTS,
    exitReasons: EXIT_REASONS,
    reasonCounts: REASON_COUNTS,
    probationExits: PROBATION_EXITS,
    companyBridge24m: COMPANY_BRIDGE_24M,
    corpGovBridge2026: CORPGOV_BRIDGE_2026,
    fieldOpsBridgePartial: FIELDOPS_BRIDGE_PARTIAL,
    fieldOps24mTotals: FIELDOPS_24M_TOTALS,
    scenarios: SCENARIOS,
    i18n: I18N
  });
})();
