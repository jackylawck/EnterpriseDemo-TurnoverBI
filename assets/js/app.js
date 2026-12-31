(() => {
  "use strict";

  const DATA = window.TURNOVER_DATA;
  const ENGINE = window.TURNOVER_ENGINE;
  if (!DATA || !ENGINE) {
    return;
  }

  const POLICY = DATA.policy;
  const ALLOWED_LANGS = new Set(Object.keys(DATA.i18n || {}).filter((k) => k === "zh" || k === "en"));
  const ALLOWED_CASES = new Set(Object.keys(DATA.scenarios || {}));
  const DEFAULT_LANG = ALLOWED_LANGS.has("zh") ? "zh" : Array.from(ALLOWED_LANGS)[0] || "zh";
  const DEFAULT_CASE = ALLOWED_CASES.has("s1") ? "s1" : Array.from(ALLOWED_CASES)[0] || "";

  const params = new URLSearchParams(window.location.search);
  const initialLang = params.get("lang");
  const initialCase = params.get("case");

  // Ephemeral in-memory state only (zero cookies, browser storage, or network egress)
  const state = {
    lang: ALLOWED_LANGS.has(initialLang) ? initialLang : DEFAULT_LANG,
    scenario: ALLOWED_CASES.has(initialCase) ? initialCase : DEFAULT_CASE,
    role: POLICY.defaults.role,
    viewMode: POLICY.defaults.viewMode,
    kThreshold: POLICY.defaults.kThreshold,
    period: POLICY.defaults.period,
    lockAuditCard: Boolean(POLICY.defaults.lockAuditCard),
    selectedDeptKey: "",
    latestResult: null
  };

  const el = {
    toggle: document.getElementById("langToggle"),
    metaDesc: document.querySelector('meta[name="description"]'),
    scenarioBtns: Array.from(document.querySelectorAll(".scenario-btn")),
    roleSelect: document.getElementById("roleSelect"),
    viewModeSelect: document.getElementById("viewModeSelect"),
    kThresholdSelect: document.getElementById("kThresholdSelect"),
    periodSelect: document.getElementById("periodSelect"),
    lockAuditCard: document.getElementById("lockAuditCard"),
    btnReset: document.getElementById("btnReset"),
    simActiveHc: document.getElementById("simActiveHc"),
    simLeavers: document.getElementById("simLeavers"),
    simGroupCount: document.getElementById("simGroupCount"),
    simSuppressedCount: document.getElementById("simSuppressedCount"),
    simAuditBadge: document.getElementById("simAuditBadge"),
    simAuditDetail: document.getElementById("simAuditDetail"),
    simOpenClose: document.getElementById("simOpenClose"),
    simAvgMonthly: document.getElementById("simAvgMonthly"),
    simRateMonthly: document.getElementById("simRateMonthly"),
    simRateSimple: document.getElementById("simRateSimple"),
    simProbation: document.getElementById("simProbation"),
    simRateBarText: document.getElementById("simRateBarText"),
    simRateFill: document.getElementById("simRateFill"),
    simAlertsList: document.getElementById("simAlertsList"),
    simStatusChips: document.getElementById("simStatusChips"),
    simPlain: document.getElementById("simPlain"),
    simTech: document.getElementById("simTech"),
    deptHintText: document.getElementById("deptHintText"),
    btnClearDeptPick: document.getElementById("btnClearDeptPick"),
    deptTableBody: document.getElementById("deptTableBody"),
    deptTotalNote: document.getElementById("deptTotalNote"),
    reasonHintText: document.getElementById("reasonHintText"),
    reasonTableBody: document.getElementById("reasonTableBody"),
    bridgeScopeNote: document.getElementById("bridgeScopeNote"),
    bridgeTableBody: document.getElementById("bridgeTableBody"),
    calcOpen: document.getElementById("calcOpen"),
    calcClose: document.getElementById("calcClose"),
    calcLeavers: document.getElementById("calcLeavers"),
    calcMonthlyAvg: document.getElementById("calcMonthlyAvg"),
    calcOutput: document.getElementById("calcOutput"),
    btnExportCsv: document.getElementById("btnExportCsv")
  };

  function hasOwn(obj, key) {
    return Boolean(obj) && Object.prototype.hasOwnProperty.call(obj, key);
  }

  function lookup(map, key, fallback) {
    return hasOwn(map, key) ? map[key] : fallback;
  }

  function clearNode(node) {
    while (node && node.firstChild) {
      node.removeChild(node.firstChild);
    }
  }

  function createEl(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function fmt(template, vars) {
    let out = String(template || "");
    if (!vars || typeof vars !== "object") return out;
    Object.keys(vars).forEach((k) => {
      const raw = vars[k];
      const replacement = raw === null || raw === undefined ? "" : String(raw);
      out = out.split(`{${k}}`).join(replacement);
    });
    return out;
  }

  function formatSignedPp(val) {
    const num = Number(val);
    if (!Number.isFinite(num)) return "--";
    // formatOneDec normalizes -0.0 to 0.0
    const text = ENGINE.formatOneDec(num);
    if (text === "0.0") return "0.0";
    return num > 0 ? `+${text}` : text;
  }

  function setPill(node, text, tone) {
    if (!node) return;
    node.textContent = text;
    const toneClass =
      tone === "ok"
        ? "pill-ok"
        : tone === "warn"
          ? "pill-warn"
          : tone === "fail"
            ? "pill-fail"
            : tone === "info"
              ? "pill-info"
              : "pill-neutral";
    node.className = `pill ${toneClass}`;
  }

  function stateTone(st) {
    if (st === "primary") return "warn";
    if (st === "secondary") return "fail";
    if (st === "visible") return "ok";
    if (st === "unmasked") return "info";
    return "neutral";
  }

  function localizeGroupName(row, dict) {
    if (row.isAggregated) {
      const buName = lookup(dict.buLabels, row.bu, row.bu);
      return `${buName}${dict.aggSuffix}`;
    }
    return lookup(dict.deptLabels, row.dept, row.dept);
  }

  function localizeBu(bu, dict) {
    return lookup(dict.buLabels, bu, bu);
  }

  function localizeReason(reason, dict) {
    return lookup(dict.reasonLabels, reason, reason);
  }

  function findMatchingScenarioKey() {
    const keys = Object.keys(DATA.scenarios);
    for (let i = 0; i < keys.length; i += 1) {
      const key = keys[i];
      const sc = DATA.scenarios[key];
      if (
        sc.role === state.role &&
        sc.viewMode === state.viewMode &&
        sc.kThreshold === state.kThreshold &&
        sc.period === state.period
      ) {
        return key;
      }
    }
    return "";
  }

  function syncUrlState() {
    if (!window.history || typeof window.history.replaceState !== "function") {
      return;
    }
    try {
      const nextUrl = new URL(window.location.href);
      nextUrl.searchParams.set("lang", state.lang);
      if (ALLOWED_CASES.has(state.scenario)) {
        nextUrl.searchParams.set("case", state.scenario);
      } else {
        nextUrl.searchParams.delete("case");
      }
      window.history.replaceState(null, "", nextUrl.toString());
    } catch (_err) {
      // Ignore history restrictions under file:// or opaque origins
    }
  }

  function syncControlsFromState() {
    if (el.roleSelect) el.roleSelect.value = state.role;
    if (el.viewModeSelect) el.viewModeSelect.value = state.viewMode;
    if (el.kThresholdSelect) el.kThresholdSelect.value = String(state.kThreshold);
    if (el.periodSelect) el.periodSelect.value = state.period;
    if (el.lockAuditCard) el.lockAuditCard.checked = Boolean(state.lockAuditCard);
  }

  function applyScenarioState(scenarioKey) {
    const key = ALLOWED_CASES.has(scenarioKey) ? scenarioKey : DEFAULT_CASE;
    const sc = lookup(DATA.scenarios, key, null);
    if (!sc) return;
    state.scenario = key;
    state.role = sc.role;
    state.viewMode = sc.viewMode;
    state.kThreshold = sc.kThreshold;
    state.period = sc.period;
    state.lockAuditCard = Boolean(sc.lockAuditCard);
    state.selectedDeptKey = "";
  }

  function loadScenario(scenarioKey) {
    applyScenarioState(scenarioKey);
    syncControlsFromState();
    renderAll();
  }

  function populateSelect(selectEl, values, labelFn) {
    if (!selectEl) return;
    clearNode(selectEl);
    const frag = document.createDocumentFragment();
    values.forEach((val) => {
      const opt = createEl("option", "", labelFn(val));
      opt.value = String(val);
      frag.appendChild(opt);
    });
    selectEl.appendChild(frag);
  }

  function populateSelectOptions() {
    const dict = DATA.i18n[state.lang];
    populateSelect(el.roleSelect, POLICY.allowedRoles, (roleKey) =>
      lookup(dict.roleLabels, roleKey, roleKey)
    );
    populateSelect(el.viewModeSelect, POLICY.allowedViewModes, (modeKey) =>
      lookup(dict.viewModeLabels, modeKey, modeKey)
    );
    populateSelect(el.kThresholdSelect, POLICY.allowedKThresholds, (kVal) => `k = ${kVal}`);
    populateSelect(el.periodSelect, POLICY.allowedPeriods, (pKey) =>
      lookup(dict.periodLabels, pKey, pKey)
    );
    syncControlsFromState();
  }

  function renderDashboard(res) {
    const dict = DATA.i18n[state.lang];
    const d = res.departments;
    const r = res.reasons;
    const b = res.bridge.summary;
    const a = res.audit;
    const k = res.kThreshold;
    const isMasked = res.viewMode === "masked";

    const totalSuppressed = d.suppressedTotal + r.suppressedTotal;
    const isBridgeRateMasked = isMasked && b.leavers > 0 && b.leavers < k;

    if (el.simActiveHc) {
      el.simActiveHc.textContent = isMasked
        ? ENGINE.formatMaskedCount(d.activeTotal, k)
        : String(d.activeTotal);
    }
    if (el.simLeavers) {
      el.simLeavers.textContent = isMasked
        ? ENGINE.formatMaskedCount(d.leaversTotal, k)
        : String(d.leaversTotal);
    }
    if (el.simGroupCount) {
      setPill(el.simGroupCount, `${d.groupCount} / ${d.rawDeptCount}`, "info");
    }
    if (el.simSuppressedCount) {
      setPill(
        el.simSuppressedCount,
        String(totalSuppressed),
        totalSuppressed > 0 ? "warn" : "ok"
      );
    }

    if (el.simAuditBadge) {
      if (!a.isBalanced) {
        setPill(el.simAuditBadge, "FAIL", "fail");
      } else if (a.isNarrowed) {
        setPill(el.simAuditBadge, dict.auditDriftSelected, "warn");
      } else if (a.scopeType === "global") {
        setPill(el.simAuditBadge, dict.auditPassGlobal, "ok");
      } else {
        setPill(el.simAuditBadge, dict.auditPassVisible, "ok");
      }
    }

    if (el.simAuditDetail) {
      if (a.isNarrowed && a.selectedRow) {
        el.simAuditDetail.textContent = fmt(dict.auditDetailUnlocked, {
          dept: localizeGroupName(a.selectedRow, dict),
          hc: a.displayedActiveText,
          lv: a.displayedLeaversText
        });
      } else {
        const scopeText =
          a.scopeType === "global" ? dict.auditPassGlobal : dict.auditPassVisible;
        el.simAuditDetail.textContent = fmt(dict.auditDetailLocked, {
          scope: scopeText,
          hc: a.displayedActiveText,
          lv: a.displayedLeaversText
        });
      }
    }

    if (el.simOpenClose) {
      if (b.open !== null && b.close !== null) {
        const openTxt = isMasked ? ENGINE.formatMaskedCount(b.open, k) : String(b.open);
        const closeTxt = isMasked ? ENGINE.formatMaskedCount(b.close, k) : String(b.close);
        el.simOpenClose.textContent = `${openTxt} → ${closeTxt}`;
      } else {
        el.simOpenClose.textContent = "--";
      }
    }
    if (el.simAvgMonthly) {
      el.simAvgMonthly.textContent =
        b.avgMonthly !== null && (!isMasked || b.avgMonthly >= k)
          ? ENGINE.formatOneDec(b.avgMonthly)
          : "--";
    }

    if (el.simRateMonthly) {
      if (b.rateMonthly !== null && !isBridgeRateMasked) {
        const tone = b.rateMonthly >= 0.2 ? "fail" : b.rateMonthly >= 0.15 ? "warn" : "ok";
        setPill(el.simRateMonthly, ENGINE.formatPct(b.rateMonthly), tone);
      } else {
        setPill(el.simRateMonthly, isBridgeRateMasked ? `-- (<${k})` : "--", "neutral");
      }
    }

    if (el.simRateSimple) {
      if (b.rateSimple !== null && b.diffPp !== null && !isBridgeRateMasked) {
        el.simRateSimple.textContent = `${ENGINE.formatPct(b.rateSimple)} (${formatSignedPp(b.diffPp)} pp)`;
      } else {
        el.simRateSimple.textContent = "--";
      }
    }

    if (el.simProbation) {
      const prob = res.probation || { count: 0, total: 0, share: "--" };
      if (isMasked && (res.role === "Role_CorpGov_Protected" || (prob.count > 0 && prob.count < k))) {
        el.simProbation.textContent = "--";
      } else if (prob.share === "--") {
        el.simProbation.textContent = `${prob.count} / ${prob.total} (--)`;
      } else {
        el.simProbation.textContent = `${prob.count} (${prob.share})`;
      }
    }

    if (el.simRateBarText && el.simRateFill) {
      if (b.rateMonthly !== null && !isBridgeRateMasked) {
        const ratePct = ENGINE.formatPct(b.rateMonthly);
        const bucket = Math.min(
          100,
          Math.round(Math.max(0, (b.rateMonthly / 0.3) * 100) / 5) * 5
        );
        const toneCls =
          b.rateMonthly >= 0.2 ? " over" : b.rateMonthly >= 0.15 ? " warn" : "";
        el.simRateBarText.textContent = ratePct;
        el.simRateFill.className = `progress-fill pct-${bucket}${toneCls}`;
      } else {
        el.simRateBarText.textContent = "--";
        el.simRateFill.className = "progress-fill pct-0";
      }
    }

    if (el.simAlertsList) {
      clearNode(el.simAlertsList);
      const alertFrag = document.createDocumentFragment();
      res.alerts.forEach((al) => {
        const text = fmt(lookup(dict, al.key, al.key), al.params);
        alertFrag.appendChild(createEl("li", `trigger-item ${al.tone}`, text));
      });
      el.simAlertsList.appendChild(alertFrag);
    }

    if (el.simStatusChips) {
      clearNode(el.simStatusChips);
      const primSum = d.activePrimaryCount + d.leaverPrimaryCount + r.primaryCount;
      const secSum = d.secondaryCount + r.secondaryCount;
      const chips = [
        {
          label: fmt(dict.chipPrimary, { n: primSum }),
          cls: primSum > 0 ? "warn" : "ok"
        },
        {
          label: fmt(dict.chipSecondary, { n: secSum }),
          cls: secSum > 0 ? "fail" : "neutral"
        },
        {
          label: fmt(dict.chipGroups, { n: d.groupCount }),
          cls: "neutral"
        },
        {
          label: dict.chipDq,
          cls: "ok"
        }
      ];
      const chipFrag = document.createDocumentFragment();
      chips.forEach((c) => {
        chipFrag.appendChild(createEl("span", `dist-chip ${c.cls}`, c.label));
      });
      el.simStatusChips.appendChild(chipFrag);
    }

    if (el.simPlain) {
      if (ALLOWED_CASES.has(state.scenario)) {
        el.simPlain.textContent = DATA.scenarios[state.scenario][state.lang].plain;
      } else {
        el.simPlain.textContent =
          state.lang === "en"
            ? `Custom view: ${lookup(dict.roleLabels, res.role, res.role)} / ${lookup(dict.viewModeLabels, res.viewMode, res.viewMode)} / k=${res.kThreshold} / ${lookup(dict.periodLabels, res.period, res.period)}. Review the alerts and tables below for current scope effects.`
            : `自訂組合：${lookup(dict.roleLabels, res.role, res.role)}／${lookup(dict.viewModeLabels, res.viewMode, res.viewMode)}／k=${res.kThreshold}／${lookup(dict.periodLabels, res.period, res.period)}。請查看上方提示與下方明細表。`;
      }
    }

    if (el.simTech) {
      if (ALLOWED_CASES.has(state.scenario)) {
        el.simTech.textContent = DATA.scenarios[state.scenario][state.lang].tech;
      } else {
        const scopeDescZh =
          a.scopeType === "narrowed"
            ? "已隨點選縮窄"
            : a.scopeType === "global"
              ? "未遮罩角色範圍"
              : "受控可見範圍";
        const scopeDescEn =
          a.scopeType === "narrowed"
            ? "narrowed to clicked row"
            : a.scopeType === "global"
              ? "unmasked role scope"
              : "masked visible scope";
        el.simTech.textContent =
          state.lang === "en"
            ? `Active reconciliation scope: ${scopeDescEn}. Select any preset button above to return to documented reference states.`
            : `目前對賬範圍：${scopeDescZh}。點選上方任一預設情境按鈕可返回基準範例。`;
      }
    }

    el.scenarioBtns.forEach((btn) => {
      const btnKey = btn.getAttribute("data-scenario");
      const isActive = Boolean(state.scenario) && btnKey === state.scenario;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
    });
  }

  function renderDeptTable(res) {
    const dict = DATA.i18n[state.lang];
    const d = res.departments;
    const k = res.kThreshold;

    if (el.deptHintText) {
      el.deptHintText.textContent =
        res.viewMode === "masked"
          ? fmt(dict.deptHintMasked, { k })
          : dict.deptHintUnmasked;
    }

    if (el.btnClearDeptPick) {
      el.btnClearDeptPick.disabled = !res.selectedDeptKey;
    }

    if (!el.deptTableBody) return;
    clearNode(el.deptTableBody);

    const frag = document.createDocumentFragment();
    d.rows.forEach((row) => {
      const isSelected = row.key === res.selectedDeptKey;
      const tr = createEl("tr", isSelected ? "selected-row" : "");

      const displayName = localizeGroupName(row, dict);
      tr.appendChild(createEl("td", "", displayName));
      tr.appendChild(createEl("td", "", localizeBu(row.bu, dict)));

      let activeText = String(row.active);
      if (res.viewMode === "masked" && row.activeState === "primary") {
        activeText = fmt(dict.maskedPrimaryText, { k });
      }
      tr.appendChild(createEl("td", "center", activeText));

      let leaverText = String(row.leavers);
      if (res.viewMode === "masked") {
        if (row.leaverState === "primary") {
          leaverText = fmt(dict.maskedPrimaryText, { k });
        } else if (row.leaverState === "secondary") {
          leaverText = dict.maskedSecondaryText;
        }
      }
      tr.appendChild(createEl("td", "center", leaverText));

      const tdState = createEl("td", "center");
      const pill = createEl("span");
      const badgeKey = row.leaverState;
      setPill(
        pill,
        fmt(lookup(dict.statusLabels, badgeKey, badgeKey), { k }),
        stateTone(badgeKey)
      );
      tdState.appendChild(pill);
      tr.appendChild(tdState);

      const tdBtn = createEl("td", "center");
      const btnText = isSelected ? dict.btnPicked : dict.btnPick;
      const pickBtn = createEl(
        "button",
        `btn-outline btn-sm${isSelected ? " active-pick" : ""}`,
        btnText
      );
      pickBtn.type = "button";
      pickBtn.setAttribute("aria-pressed", String(isSelected));
      pickBtn.setAttribute("aria-label", `${displayName}: ${btnText}`);
      pickBtn.addEventListener("click", () => {
        state.selectedDeptKey = isSelected ? "" : row.key;
        renderAll();
      });
      tdBtn.appendChild(pickBtn);
      tr.appendChild(tdBtn);

      frag.appendChild(tr);
    });

    if (res.viewMode === "unmasked") {
      const trTot = createEl("tr", "total-row");
      trTot.appendChild(createEl("td", "", dict.totalRowLabel));
      trTot.appendChild(createEl("td", "", "—"));
      trTot.appendChild(createEl("td", "center", String(d.activeTotal)));
      trTot.appendChild(createEl("td", "center", String(d.leaversTotal)));
      trTot.appendChild(createEl("td", "center", "—"));
      trTot.appendChild(createEl("td", "center", "—"));
      frag.appendChild(trTot);
    }

    el.deptTableBody.appendChild(frag);

    if (el.deptTotalNote) {
      el.deptTotalNote.textContent =
        res.viewMode === "masked"
          ? dict.deptTotalHidden
          : fmt(dict.deptTotalShown, { hc: d.activeTotal, lv: d.leaversTotal });
    }
  }

  function renderReasonTable(res) {
    const dict = DATA.i18n[state.lang];
    const r = res.reasons;
    const k = res.kThreshold;

    if (el.reasonHintText) {
      if (res.departments.groupCount > 1 && res.audit.selectedRow) {
        el.reasonHintText.textContent = fmt(dict.reasonHintNoSplit, {
          dept: localizeGroupName(res.audit.selectedRow, dict)
        });
      } else {
        el.reasonHintText.textContent = dict.reasonHintDefault;
      }
    }

    if (!el.reasonTableBody) return;
    clearNode(el.reasonTableBody);

    const frag = document.createDocumentFragment();
    r.rows.forEach((row) => {
      const tr = createEl("tr");
      tr.appendChild(createEl("td", "", localizeReason(row.reason, dict)));

      let displayCount = String(row.count);
      if (res.viewMode === "masked") {
        if (row.state === "primary") {
          displayCount = fmt(dict.maskedPrimaryText, { k });
        } else if (row.state === "secondary") {
          displayCount = dict.maskedSecondaryText;
        }
      }
      tr.appendChild(createEl("td", "center", displayCount));
      tr.appendChild(
        createEl("td", "center", res.viewMode === "unmasked" ? row.sharePct : "--")
      );

      const tdState = createEl("td", "center");
      const pill = createEl("span");
      setPill(
        pill,
        fmt(lookup(dict.statusLabels, row.state, row.state), { k }),
        stateTone(row.state)
      );
      tdState.appendChild(pill);
      tr.appendChild(tdState);

      frag.appendChild(tr);
    });

    if (res.viewMode === "unmasked") {
      const trTot = createEl("tr", "total-row");
      trTot.appendChild(createEl("td", "", dict.totalRowLabel));
      trTot.appendChild(createEl("td", "center", String(r.totalLeavers)));
      trTot.appendChild(createEl("td", "center", "100.0%"));
      trTot.appendChild(createEl("td", "center", "—"));
      frag.appendChild(trTot);
    }

    el.reasonTableBody.appendChild(frag);
  }

  function renderBridgeTable(res) {
    const dict = DATA.i18n[state.lang];
    const br = res.bridge;

    if (el.bridgeScopeNote) {
      el.bridgeScopeNote.textContent = lookup(dict, br.noteKey, "");
    }

    if (el.btnExportCsv) {
      el.btnExportCsv.disabled = br.rows.length === 0;
    }

    if (!el.bridgeTableBody) return;
    clearNode(el.bridgeTableBody);

    if (br.rows.length === 0) {
      const trEmpty = createEl("tr");
      const msg =
        state.lang === "en"
          ? "No verified monthly rows for the selected year and role (switch period to 2026)."
          : "此角色於所選年份並無已核實之單月明細（請將變動橋年份切換至 2026）。";
      const td = createEl("td", "center", msg);
      td.colSpan = 9;
      trEmpty.appendChild(td);
      el.bridgeTableBody.appendChild(trEmpty);
      return;
    }

    const frag = document.createDocumentFragment();
    br.rows.forEach((row) => {
      const tr = createEl("tr");
      tr.appendChild(createEl("td", "", row.ym));
      tr.appendChild(createEl("td", "center", String(row.open)));
      tr.appendChild(createEl("td", "center", String(row.hires)));
      tr.appendChild(createEl("td", "center", String(row.leavers)));
      tr.appendChild(createEl("td", "center", row.net > 0 ? `+${row.net}` : String(row.net)));
      tr.appendChild(createEl("td", "center", String(row.close)));
      tr.appendChild(createEl("td", "center", ENGINE.formatOneDec(row.avgHc)));
      tr.appendChild(createEl("td", "num", ENGINE.formatPct(row.monthlyRate)));
      tr.appendChild(
        createEl(
          "td",
          "num",
          row.rolling3m !== null ? ENGINE.formatOneDec(row.rolling3m) : "--"
        )
      );
      frag.appendChild(tr);
    });

    const s = br.summary;
    if (s && s.open !== null) {
      const trTot = createEl("tr", "total-row");
      trTot.appendChild(createEl("td", "", dict.totalRowLabel));
      trTot.appendChild(createEl("td", "center", String(s.open)));
      trTot.appendChild(createEl("td", "center", String(s.hires)));
      trTot.appendChild(createEl("td", "center", String(s.leavers)));
      trTot.appendChild(createEl("td", "center", s.net > 0 ? `+${s.net}` : String(s.net)));
      trTot.appendChild(createEl("td", "center", String(s.close)));
      trTot.appendChild(createEl("td", "center", ENGINE.formatOneDec(s.avgMonthly)));
      trTot.appendChild(
        createEl("td", "num", s.rateMonthly !== null ? ENGINE.formatPct(s.rateMonthly) : "--")
      );
      trTot.appendChild(createEl("td", "num", "--"));
      frag.appendChild(trTot);
    }

    el.bridgeTableBody.appendChild(frag);
  }

  function renderCalculator() {
    if (!el.calcOutput || !el.calcOpen || !el.calcClose || !el.calcLeavers || !el.calcMonthlyAvg) {
      return;
    }

    const res = ENGINE.evaluateTurnoverComparison({
      open: el.calcOpen.value,
      close: el.calcClose.value,
      leavers: el.calcLeavers.value,
      monthlyAvg: el.calcMonthlyAvg.value
    });

    clearNode(el.calcOutput);
    if (!res.isValid) {
      el.calcOutput.appendChild(
        createEl(
          "p",
          "",
          state.lang === "en"
            ? "Please enter positive numbers for headcount fields and 0 or above for exits."
            : "請輸入大於 0 的人數欄位，以及大於或等於 0 的全年離職人數。"
        )
      );
      return;
    }

    const monthlyRateText = ENGINE.formatPct(res.rateMonthly);
    const simpleRateText = ENGINE.formatPct(res.rateSimple);
    const diffText = formatSignedPp(res.diffPp);
    const dict = DATA.i18n[state.lang];

    const p1 = createEl("p");
    const p2 = createEl("p");

    if (state.lang === "en") {
      p1.appendChild(createEl("strong", "", `Monthly-average turnover: ${monthlyRateText} `));
      p1.appendChild(
        document.createTextNode(
          `(${res.leavers} exits ÷ ${ENGINE.formatOneDec(res.monthlyAvg)} avg HC).`
        )
      );
      p2.textContent = `Simple midpoint reference: ${ENGINE.formatOneDec(res.simpleAvg)} avg HC → ${simpleRateText}. ${fmt(dict.diffNoteSingle, { diff: diffText, simple: simpleRateText })}`;
    } else {
      p1.appendChild(createEl("strong", "", `月均口徑全年流失率：${monthlyRateText} `));
      p1.appendChild(
        document.createTextNode(
          `（${res.leavers} 人 ÷ ${ENGINE.formatOneDec(res.monthlyAvg)} 月均人數）。`
        )
      );
      p2.textContent = `簡單平均參考：(${res.open} + ${res.close}) ÷ 2 = ${ENGINE.formatOneDec(res.simpleAvg)} 人 → ${simpleRateText}｜${fmt(dict.diffNoteSingle, { diff: diffText, simple: simpleRateText })}`;
    }

    el.calcOutput.appendChild(p1);
    el.calcOutput.appendChild(p2);
  }

  function renderLanguage() {
    const dict = DATA.i18n[state.lang];
    document.documentElement.lang = state.lang === "zh" ? "zh-HK" : "en";
    document.title = dict.pageTitle;
    if (el.metaDesc) {
      el.metaDesc.setAttribute("content", dict.pageDesc);
    }
    if (el.toggle) {
      el.toggle.textContent = dict.toggleBtn;
      el.toggle.setAttribute(
        "aria-label",
        state.lang === "zh" ? "Switch language to English" : "切換語言至繁體中文"
      );
    }

    document.querySelectorAll("[data-i18n]").forEach((node) => {
      const key = node.getAttribute("data-i18n");
      if (hasOwn(dict, key)) {
        node.textContent = dict[key];
      }
    });

    populateSelectOptions();
    renderAll();
    renderCalculator();
  }

  function renderAll() {
    const res = ENGINE.evaluateAll(DATA, state);
    state.latestResult = res;
    state.selectedDeptKey = res.selectedDeptKey;
    renderDashboard(res);
    renderDeptTable(res);
    renderReasonTable(res);
    renderBridgeTable(res);
  }

  function onManualChange() {
    state.scenario = findMatchingScenarioKey();
    renderAll();
    syncUrlState();
  }

  if (el.toggle) {
    el.toggle.addEventListener("click", () => {
      state.lang = state.lang === "zh" ? "en" : "zh";
      renderLanguage();
      syncUrlState();
    });
  }

  el.scenarioBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = btn.getAttribute("data-scenario");
      if (ALLOWED_CASES.has(next)) {
        loadScenario(next);
        syncUrlState();
      }
    });
  });

  if (el.roleSelect) {
    el.roleSelect.addEventListener("change", (ev) => {
      const nextRole = ev.target.value;
      if (POLICY.allowedRoles.includes(nextRole)) {
        state.role = nextRole;
        state.selectedDeptKey = "";
        onManualChange();
      }
    });
  }

  if (el.viewModeSelect) {
    el.viewModeSelect.addEventListener("change", (ev) => {
      const nextMode = ev.target.value;
      if (POLICY.allowedViewModes.includes(nextMode)) {
        state.viewMode = nextMode;
        onManualChange();
      }
    });
  }

  if (el.kThresholdSelect) {
    el.kThresholdSelect.addEventListener("change", (ev) => {
      const nextK = Number(ev.target.value);
      if (POLICY.allowedKThresholds.includes(nextK)) {
        state.kThreshold = nextK;
        state.selectedDeptKey = "";
        onManualChange();
      }
    });
  }

  if (el.periodSelect) {
    el.periodSelect.addEventListener("change", (ev) => {
      const nextPeriod = ev.target.value;
      if (POLICY.allowedPeriods.includes(nextPeriod)) {
        state.period = nextPeriod;
        onManualChange();
      }
    });
  }

  if (el.lockAuditCard) {
    el.lockAuditCard.addEventListener("change", (ev) => {
      state.lockAuditCard = Boolean(ev.target.checked);
      renderAll();
    });
  }

  if (el.btnClearDeptPick) {
    el.btnClearDeptPick.addEventListener("click", () => {
      state.selectedDeptKey = "";
      renderAll();
    });
  }

  if (el.btnReset) {
    el.btnReset.addEventListener("click", () => {
      loadScenario(DEFAULT_CASE);
      syncUrlState();
    });
  }

  [el.calcOpen, el.calcClose, el.calcLeavers, el.calcMonthlyAvg].forEach((inputEl) => {
    if (!inputEl) return;
    inputEl.addEventListener("input", renderCalculator);
    inputEl.addEventListener("change", renderCalculator);
  });

  if (el.btnExportCsv) {
    el.btnExportCsv.addEventListener("click", () => {
      const res = state.latestResult;
      if (!res || !res.bridge || res.bridge.rows.length === 0) return;
      const dict = DATA.i18n[state.lang];
      const csvContent = ENGINE.buildCsvExport(
        res.bridge,
        dict.csvHeaders,
        dict.totalRowLabel
      );
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `TurnoverBI_Bridge_${res.role}_${res.period}_${state.lang}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => {
        URL.revokeObjectURL(url);
      }, 1000);
    });
  }

  // Initialize state once before first full language & DOM render
  applyScenarioState(state.scenario);
  renderLanguage();
})();
