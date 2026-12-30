(() => {
  "use strict";

  function sanitizeCsvCell(val) {
    const str = val === null || val === undefined ? "" : String(val);
    const trimmedStart = str.replace(/^[ \t]+/, "");
    const firstChar = str.charAt(0);
    const trimmedFirst = trimmedStart.charAt(0);
    const isFormulaRisk =
      (str.length > 0 && ["=", "+", "-", "@", "\t", "\r"].includes(firstChar)) ||
      (trimmedStart.length > 0 && ["=", "+", "-", "@"].includes(trimmedFirst));
    const safe = isFormulaRisk ? `'${str}` : str;
    return `"${safe.replace(/"/g, '""')}"`;
  }

  function formatPct(ratio) {
    if (ratio === null || ratio === undefined || !Number.isFinite(Number(ratio))) {
      return "--";
    }
    return `${(Number(ratio) * 100).toFixed(1)}%`;
  }

  function formatOneDec(val) {
    if (val === null || val === undefined || !Number.isFinite(Number(val))) {
      return "--";
    }
    return Number(val).toFixed(1);
  }

  function formatMaskedCount(val, k) {
    const num = Number(val) || 0;
    if (num === 0) return "0";
    if (num > 0 && num < k) return `<${k}`;
    return String(num);
  }

  function applySecondarySuppression(rows, valueField, k) {
    const primaryCount = rows.filter((r) => r[valueField] > 0 && r[valueField] < k).length;
    const nonSup = rows.filter((r) => r[valueField] >= k);
    const minVal = nonSup.length > 0 ? Math.min(...nonSup.map((r) => r[valueField])) : null;
    const minCandidates =
      minVal !== null
        ? nonSup
            .filter((r) => r[valueField] === minVal)
            .sort((a, b) => a.key.localeCompare(b.key))
        : [];
    const secondaryKey =
      primaryCount === 1 && minCandidates.length > 0 ? minCandidates[0].key : null;

    return {
      primaryCount,
      secondaryCount: secondaryKey ? 1 : 0,
      tieWarning: primaryCount === 1 && minCandidates.length > 1,
      noSecondaryCandidate: primaryCount === 1 && nonSup.length === 0,
      rows: rows.map((r) => {
        const v = r[valueField];
        let state = "visible";
        if (v === 0) state = "zero";
        else if (v < k) state = "primary";
        else if (r.key === secondaryKey) state = "secondary";
        return { ...r, state };
      })
    };
  }

  function getRoleDepartments(allDepts, role) {
    if (role === "Role_FieldOps_Manager") {
      return allDepts.filter((d) => d.dept === "Field Operations");
    }
    if (role === "Role_CorpGov_Protected") {
      return allDepts.filter((d) => d.bu === "Corporate & Governance" && d.active < 5);
    }
    return allDepts.slice();
  }

  function evaluateDepartments(data, role, viewMode, k) {
    const scoped = getRoleDepartments(data.departments, role);
    const activeTotal = scoped.reduce((sum, d) => sum + d.active, 0);
    const leaversTotal = scoped.reduce((sum, d) => sum + d.leavers, 0);

    if (viewMode === "unmasked") {
      const rows = scoped
        .slice()
        .sort((a, b) => a.dept.localeCompare(b.dept))
        .map((d) => ({
          key: d.dept,
          bu: d.bu,
          dept: d.dept,
          isAggregated: false,
          rawDeptCount: 1,
          active: d.active,
          leavers: d.leavers,
          activeState: "unmasked",
          leaverState: "unmasked",
          state: "unmasked"
        }));

      return {
        rows,
        activeTotal,
        leaversTotal,
        rawDeptCount: scoped.length,
        groupCount: rows.length,
        activePrimaryCount: 0,
        leaverPrimaryCount: 0,
        secondaryCount: 0,
        suppressedTotal: 0,
        tieWarning: false,
        noSecondaryCandidate: false
      };
    }

    const groupMap = new Map();
    for (const d of scoped) {
      const isSmall = d.active < k;
      const key = isSmall ? `${d.bu} - Other / Aggregated` : d.dept;
      if (!groupMap.has(key)) {
        groupMap.set(key, {
          key,
          bu: d.bu,
          dept: d.dept,
          isAggregated: isSmall,
          rawDeptCount: 0,
          active: 0,
          leavers: 0
        });
      }
      const entry = groupMap.get(key);
      entry.rawDeptCount += 1;
      entry.active += d.active;
      entry.leavers += d.leavers;
    }

    const groupedRows = Array.from(groupMap.values()).sort((a, b) => a.key.localeCompare(b.key));
    const sup = applySecondarySuppression(groupedRows, "leavers", k);

    let activePrimaryCount = 0;
    const rows = sup.rows.map((r) => {
      let activeState = "visible";
      if (r.active === 0) {
        activeState = "zero";
      } else if (r.active < k) {
        activeState = "primary";
        activePrimaryCount += 1;
      }
      return {
        ...r,
        activeState,
        leaverState: r.state
      };
    });

    return {
      rows,
      activeTotal,
      leaversTotal,
      rawDeptCount: scoped.length,
      groupCount: rows.length,
      activePrimaryCount,
      leaverPrimaryCount: sup.primaryCount,
      secondaryCount: sup.secondaryCount,
      suppressedTotal: activePrimaryCount + sup.primaryCount + sup.secondaryCount,
      tieWarning: sup.tieWarning,
      noSecondaryCandidate: sup.noSecondaryCandidate
    };
  }

  function evaluateReasons(data, role, viewMode, k) {
    const countsMap =
      Object.prototype.hasOwnProperty.call(data.reasonCounts, role)
        ? data.reasonCounts[role]
        : data.reasonCounts.Role_Executive_Unmasked;

    const nonZeroRows = data.exitReasons
      .map((reason) => ({
        key: reason,
        reason,
        count: Number(countsMap[reason]) || 0
      }))
      .filter((r) => r.count > 0)
      .sort((a, b) => a.key.localeCompare(b.key));

    const totalLeavers = nonZeroRows.reduce((sum, r) => sum + r.count, 0);

    if (viewMode === "unmasked") {
      const rows = nonZeroRows.map((r) => {
        const shareRatio = totalLeavers > 0 ? r.count / totalLeavers : 0;
        return {
          ...r,
          shareRatio,
          sharePct: formatPct(shareRatio),
          state: "unmasked"
        };
      });

      return {
        rows,
        totalLeavers,
        primaryCount: 0,
        secondaryCount: 0,
        suppressedTotal: 0,
        tieWarning: false,
        noSecondaryCandidate: false
      };
    }

    const sup = applySecondarySuppression(nonZeroRows, "count", k);
    const rows = sup.rows.map((r) => ({
      ...r,
      shareRatio: null,
      sharePct: "--"
    }));

    return {
      rows,
      totalLeavers,
      primaryCount: sup.primaryCount,
      secondaryCount: sup.secondaryCount,
      suppressedTotal: sup.primaryCount + sup.secondaryCount,
      tieWarning: sup.tieWarning,
      noSecondaryCandidate: sup.noSecondaryCandidate
    };
  }

  function buildEnrichedBridge(rawRows) {
    return rawRows.map((row, idx) => {
      const close = row.open + row.hires - row.leavers;
      const net = row.hires - row.leavers;
      const avgHc = (row.open + close) / 2;
      const monthlyRate = avgHc > 0 ? row.leavers / avgHc : null;
      const rolling3m =
        idx >= 2
          ? (rawRows[idx - 2].leavers + rawRows[idx - 1].leavers + row.leavers) / 3
          : null;

      return {
        ym: row.ym,
        year: row.year,
        open: row.open,
        hires: row.hires,
        leavers: row.leavers,
        net,
        close,
        avgHc,
        monthlyRate,
        rolling3m
      };
    });
  }

  function summarizeBridgeRows(rows, isFullYear, isPartial) {
    if (rows.length === 0) {
      return {
        open: null,
        hires: null,
        leavers: 0,
        net: null,
        close: null,
        avgMonthly: null,
        avgSimple: null,
        rateMonthly: null,
        rateSimple: null,
        diffPp: null,
        isFullYear: false,
        isPartial: true
      };
    }

    const open = rows[0].open;
    const close = rows[rows.length - 1].close;
    const hires = rows.reduce((sum, r) => sum + r.hires, 0);
    const leavers = rows.reduce((sum, r) => sum + r.leavers, 0);
    const net = hires - leavers;
    const avgMonthly = rows.reduce((sum, r) => sum + r.avgHc, 0) / rows.length;

    if (isFullYear && rows.length === 12) {
      const avgSimple = (open + close) / 2;
      const rateMonthly = avgMonthly > 0 ? leavers / avgMonthly : null;
      const rateSimple = avgSimple > 0 ? leavers / avgSimple : null;
      const diffPp =
        rateMonthly !== null && rateSimple !== null
          ? (rateMonthly - rateSimple) * 100
          : null;

      return {
        open,
        hires,
        leavers,
        net,
        close,
        avgMonthly,
        avgSimple,
        rateMonthly,
        rateSimple,
        diffPp,
        isFullYear: true,
        isPartial: false
      };
    }

    return {
      open,
      hires,
      leavers,
      net,
      close,
      avgMonthly,
      avgSimple: null,
      rateMonthly: null,
      rateSimple: null,
      diffPp: null,
      isFullYear: false,
      isPartial: Boolean(isPartial)
    };
  }

  function evaluateBridge(data, role, period) {
    const targetYear = period === "2025" ? 2025 : period === "2026" ? 2026 : null;

    if (role === "Role_CorpGov_Protected") {
      const enriched = buildEnrichedBridge(data.corpGovBridge2026);
      if (targetYear === 2025) {
        return {
          rows: [],
          noteKey: "bridgeNoteCorpGov",
          isPartial: true,
          summary: summarizeBridgeRows([], false, true)
        };
      }
      return {
        rows: enriched,
        noteKey: "bridgeNoteCorpGov",
        isPartial: period === "all",
        summary: summarizeBridgeRows(enriched, true, false)
      };
    }

    if (role === "Role_FieldOps_Manager") {
      const enriched = buildEnrichedBridge(data.fieldOpsBridgePartial);
      if (targetYear === 2025) {
        const rows2025 = enriched.filter((r) => r.year === 2025);
        return {
          rows: rows2025,
          noteKey: "bridgeNoteFieldOps",
          isPartial: false,
          summary: summarizeBridgeRows(rows2025, true, false)
        };
      }
      if (targetYear === 2026) {
        const rows2026 = enriched.filter((r) => r.year === 2026);
        return {
          rows: rows2026,
          noteKey: "bridgeNoteFieldOps",
          isPartial: true,
          summary: summarizeBridgeRows(rows2026, false, true)
        };
      }
      const foTot = data.fieldOps24mTotals;
      return {
        rows: enriched,
        noteKey: "bridgeNoteFieldOps",
        isPartial: true,
        summary: {
          open: foTot.open,
          hires: foTot.hires,
          leavers: foTot.leavers,
          net: foTot.net,
          close: foTot.close,
          avgMonthly: foTot.avg24,
          avgSimple: null,
          rateMonthly: null,
          rateSimple: null,
          diffPp: null,
          isFullYear: false,
          isPartial: true
        }
      };
    }

    const enrichedAll = buildEnrichedBridge(data.companyBridge24m);
    const filtered = targetYear ? enrichedAll.filter((r) => r.year === targetYear) : enrichedAll;
    return {
      rows: filtered,
      noteKey: "bridgeNoteCompany",
      isPartial: false,
      summary: summarizeBridgeRows(filtered, targetYear !== null, false)
    };
  }

  function evaluateAudit(deptResult, reasonResult, viewMode, k, selectedDeptKey, lockAuditCard) {
    const deptActiveSum = deptResult.rows.reduce((sum, r) => sum + r.active, 0);
    const deptLeaverSum = deptResult.rows.reduce((sum, r) => sum + r.leavers, 0);
    const isBalanced =
      deptActiveSum === deptResult.activeTotal &&
      deptLeaverSum === deptResult.leaversTotal &&
      deptLeaverSum === reasonResult.totalLeavers;

    const pickedRow =
      selectedDeptKey ? deptResult.rows.find((r) => r.key === selectedDeptKey) || null : null;
    const isNarrowed = !lockAuditCard && pickedRow !== null;

    const displayedActive = isNarrowed ? pickedRow.active : deptResult.activeTotal;
    const displayedLeavers = isNarrowed ? pickedRow.leavers : deptResult.leaversTotal;

    const displayedActiveText =
      viewMode === "masked" ? formatMaskedCount(displayedActive, k) : String(displayedActive);
    const displayedLeaversText =
      viewMode === "masked" ? formatMaskedCount(displayedLeavers, k) : String(displayedLeavers);

    return {
      isBalanced,
      isNarrowed,
      selectedRow: pickedRow,
      displayedActive,
      displayedLeavers,
      displayedActiveText,
      displayedLeaversText,
      scopeType: isNarrowed ? "narrowed" : viewMode === "unmasked" ? "global" : "visible"
    };
  }

  function evaluateTurnoverComparison(input) {
    const open = Number(input.open);
    const close = Number(input.close);
    const leavers = Number(input.leavers);
    const monthlyAvg = Number(input.monthlyAvg);

    const isValid =
      Number.isFinite(open) &&
      Number.isFinite(close) &&
      Number.isFinite(leavers) &&
      Number.isFinite(monthlyAvg) &&
      open > 0 &&
      close > 0 &&
      leavers >= 0 &&
      monthlyAvg > 0;

    if (!isValid) {
      return {
        isValid: false,
        open: 0,
        close: 0,
        leavers: 0,
        monthlyAvg: 0,
        simpleAvg: 0,
        rateMonthly: null,
        rateSimple: null,
        diffPp: null
      };
    }

    const simpleAvg = (open + close) / 2;
    const rateMonthly = leavers / monthlyAvg;
    const rateSimple = simpleAvg > 0 ? leavers / simpleAvg : null;
    const diffPp =
      rateMonthly !== null && rateSimple !== null
        ? (rateMonthly - rateSimple) * 100
        : null;

    return {
      isValid: true,
      open,
      close,
      leavers,
      monthlyAvg,
      simpleAvg,
      rateMonthly,
      rateSimple,
      diffPp
    };
  }

  function buildAlerts(role, viewMode, k, lockAuditCard, deptResult, reasonResult) {
    const alerts = [];

    if (role === "Role_CorpGov_Protected" && viewMode === "unmasked") {
      alerts.push({ tone: "fail", key: "alertCrossPageCorpGov", params: {} });
    } else if (role === "Role_FieldOps_Manager" && viewMode === "unmasked") {
      alerts.push({ tone: "fail", key: "alertCrossPageFieldOps", params: {} });
    } else if (role === "Role_Executive_Unmasked" && viewMode === "unmasked") {
      alerts.push({ tone: "warn", key: "alertUnmaskedExec", params: {} });
    } else {
      alerts.push({ tone: "ok", key: "alertMaskedOk", params: { k: String(k) } });
    }

    if (!lockAuditCard && viewMode === "masked") {
      alerts.push({ tone: "warn", key: "alertAuditUnlocked", params: {} });
    }

    if (viewMode === "masked" && (deptResult.tieWarning || reasonResult.tieWarning)) {
      alerts.push({ tone: "warn", key: "alertTieNote", params: {} });
    }

    if (
      viewMode === "masked" &&
      (deptResult.noSecondaryCandidate || reasonResult.noSecondaryCandidate)
    ) {
      alerts.push({ tone: "warn", key: "alertNoSecondary", params: {} });
    }

    return alerts;
  }

  function evaluateAll(data, state) {
    const policy = data.policy;
    const role = policy.allowedRoles.includes(state.role)
      ? state.role
      : policy.defaults.role;
    const viewMode = policy.allowedViewModes.includes(state.viewMode)
      ? state.viewMode
      : policy.defaults.viewMode;
    const kThreshold = policy.allowedKThresholds.includes(Number(state.kThreshold))
      ? Number(state.kThreshold)
      : policy.defaults.kThreshold;
    const period = policy.allowedPeriods.includes(state.period)
      ? state.period
      : policy.defaults.period;
    const lockAuditCard = Boolean(state.lockAuditCard);
    const selectedDeptKey = typeof state.selectedDeptKey === "string" ? state.selectedDeptKey : "";

    const departments = evaluateDepartments(data, role, viewMode, kThreshold);
    const reasons = evaluateReasons(data, role, viewMode, kThreshold);
    const bridge = evaluateBridge(data, role, period);
    const audit = evaluateAudit(
      departments,
      reasons,
      viewMode,
      kThreshold,
      selectedDeptKey,
      lockAuditCard
    );
    const probation =
      Object.prototype.hasOwnProperty.call(data.probationExits, role)
        ? data.probationExits[role]
        : data.probationExits.Role_Executive_Unmasked;
    const alerts = buildAlerts(role, viewMode, kThreshold, lockAuditCard, departments, reasons);

    return {
      role,
      viewMode,
      kThreshold,
      period,
      lockAuditCard,
      selectedDeptKey: audit.selectedRow ? audit.selectedRow.key : "",
      departments,
      reasons,
      bridge,
      audit,
      probation,
      alerts
    };
  }

  function buildCsvExport(bridgeResult, headers, totalLabel) {
    const lines = [headers.map(sanitizeCsvCell).join(",")];

    for (const r of bridgeResult.rows) {
      lines.push(
        [
          r.ym,
          r.open,
          r.hires,
          r.leavers,
          r.net,
          r.close,
          formatOneDec(r.avgHc),
          formatPct(r.monthlyRate),
          r.rolling3m !== null ? formatOneDec(r.rolling3m) : ""
        ]
          .map(sanitizeCsvCell)
          .join(",")
      );
    }

    const s = bridgeResult.summary;
    if (s && s.open !== null) {
      lines.push(
        [
          totalLabel || "Total",
          s.open,
          s.hires,
          s.leavers,
          s.net,
          s.close,
          formatOneDec(s.avgMonthly),
          s.rateMonthly !== null ? formatPct(s.rateMonthly) : "",
          ""
        ]
          .map(sanitizeCsvCell)
          .join(",")
      );
    }

    return `\uFEFF${lines.join("\r\n")}`;
  }

  window.TURNOVER_ENGINE = Object.freeze({
    sanitizeCsvCell,
    formatPct,
    formatOneDec,
    formatMaskedCount,
    applySecondarySuppression,
    getRoleDepartments,
    evaluateDepartments,
    evaluateReasons,
    evaluateBridge,
    evaluateAudit,
    evaluateTurnoverComparison,
    evaluateAll,
    buildCsvExport
  });
})();
