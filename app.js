(function () {
  "use strict";

  const DATA = window.KKULTEM_DATA;

  const state = {
    activeTab: "spec",
    selectedIds: new Set(["unreal", "fps_esports"]),
    customRaw: "",
    customMatchedLabels: [],
    customUnmatchedTokens: [],
    customCategory: "creator",
    scale: "qhd",
    load: "144",
    tier: "rec",
    lastCalc: { cpuWatts: 140, gpuWatts: 285, margin: 1.4 },
    powerMargin: 1.4,
    compatMode: "gpu-case",
    gpuCable: "12v",
    ramGen: "ddr5",
    ramCount: 2
  };

  function el(id) {
    return document.getElementById(id);
  }

  function cshopById(id) {
    return DATA.cshopItems.find((item) => item.id === id);
  }

  function renderShopBlock({ listId, titleId, linkId, disclosureId, title, itemIds, ctaText, ctaHref }) {
    const list = el(listId);
    if (!list) return;
    if (titleId && el(titleId)) el(titleId).textContent = title;
    if (linkId && el(linkId)) {
      el(linkId).textContent = ctaText;
      el(linkId).href = ctaHref || DATA.cshop.homeUrl;
    }
    if (disclosureId && el(disclosureId)) {
      el(disclosureId).textContent = DATA.cshop.disclosure;
    }

    list.innerHTML = "";
    itemIds.forEach((id) => {
      const item = cshopById(id);
      if (!item) return;
      const li = document.createElement("li");
      li.className = "shop-rec-item";

      const a = document.createElement("a");
      a.className = "shop-rec-link";
      a.href = item.url || DATA.cshop.homeUrl;
      a.target = "_blank";
      a.rel = "noopener";

      const meta = document.createElement("div");
      meta.className = "shop-rec-meta";

      const nameEl = document.createElement("span");
      nameEl.className = "shop-rec-name";
      nameEl.textContent = item.name;

      const reasonEl = document.createElement("span");
      reasonEl.className = "shop-rec-reason";
      reasonEl.textContent = item.reason;

      const ctaEl = document.createElement("span");
      ctaEl.className = "shop-rec-cta";
      ctaEl.textContent = "샵에서 보기";

      meta.appendChild(nameEl);
      meta.appendChild(reasonEl);
      a.appendChild(meta);
      a.appendChild(ctaEl);
      li.appendChild(a);
      list.appendChild(li);
    });
  }

  function setActiveNav(tabName) {
    state.activeTab = tabName;
    document.querySelectorAll(".nav-tab").forEach((btn) => {
      const active = btn.dataset.tab === tabName;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });
    document.querySelectorAll(".tool-panel").forEach((panel) => {
      const match = panel.id === "panel-" + tabName;
      panel.classList.toggle("is-active", match);
      panel.hidden = !match;
    });
  }

  function initTabs() {
    document.querySelectorAll(".nav-tab").forEach((btn) => {
      btn.addEventListener("click", () => setActiveNav(btn.dataset.tab));
    });
    el("brandHome").addEventListener("click", (e) => {
      e.preventDefault();
      setActiveNav("spec");
    });
  }

  function renderWorkloadGrid() {
    const grid = el("workloadGrid");
    grid.innerHTML = "";
    DATA.workloads.forEach((item) => {
      const label = document.createElement("label");
      const checked = state.selectedIds.has(item.id);
      label.className = "work-item" + (checked ? " is-checked" : "");
      const input = document.createElement("input");
      input.type = "checkbox";
      input.value = item.id;
      input.checked = checked;
      input.addEventListener("change", () => {
        if (input.checked) {
          state.selectedIds.add(item.id);
        } else {
          state.selectedIds.delete(item.id);
        }
        label.classList.toggle("is-checked", input.checked);
        updateSpecView();
      });
      const span = document.createElement("span");
      span.className = "work-item-text";
      span.textContent = item.label;
      label.appendChild(input);
      label.appendChild(span);
      grid.appendChild(label);
    });
  }

  function syncWorkloadCheckboxes() {
    const grid = el("workloadGrid");
    grid.querySelectorAll("label.work-item").forEach((label) => {
      const box = label.querySelector("input[type='checkbox']");
      const on = state.selectedIds.has(box.value);
      box.checked = on;
      label.classList.toggle("is-checked", on);
    });
  }

  function parseNaturalInput(raw) {
    state.customRaw = raw;
    const text = raw.trim().toLowerCase();
    state.customMatchedLabels = [];
    state.customUnmatchedTokens = [];

    if (!text) {
      el("customFallbackBox").hidden = true;
      el("queryMatchNote").textContent = "쉼표나 띄어쓰기로 여러 개를 함께 적으면 관련 항목이 자동 반영됩니다.";
      updateSpecView();
      return;
    }

    // 해상도·주사율 힌트 자동 인식
    if (/(4k|uhd|2160)/.test(text)) {
      state.scale = "uhd";
      syncSeg("#scaleSeg", "scale", "uhd");
    } else if (/(qhd|1440)/.test(text)) {
      state.scale = "qhd";
      syncSeg("#scaleSeg", "scale", "qhd");
    }
    if (/(240hz|360hz|풀로드)/.test(text)) {
      state.load = "240";
      syncSeg("#loadSeg", "load", "240");
    } else if (/(144hz|165hz|고주사율)/.test(text)) {
      state.load = "144";
      syncSeg("#loadSeg", "load", "144");
    }

    const tokens = text
      .split(/[,/+]+|\s+/)
      .map((t) => t.trim())
      .filter((t) => t.length >= 2);

    const newlyMatched = [];
    tokens.forEach((token) => {
      let matchedAny = false;
      DATA.workloads.forEach((w) => {
        const hit = w.aliases.some((alias) => token.includes(alias) || alias.includes(token) && token.length >= 2);
        if (hit) {
          matchedAny = true;
          state.selectedIds.add(w.id);
          if (!newlyMatched.includes(w.label)) newlyMatched.push(w.label);
        }
      });
      if (!matchedAny && !/^(작업|게임|사양|컴퓨터|피씨|pc|조립|하기|할때|할|등|4k|qhd|fhd|144hz|240hz|로컬)$/.test(token)) {
        state.customUnmatchedTokens.push(token);
      }
    });

    // 전체 문장 단위로 2어절 동의어(예: 로컬 ai) 추가 확인
    DATA.workloads.forEach((w) => {
      if (w.aliases.some((alias) => text.includes(alias))) {
        state.selectedIds.add(w.id);
        if (!newlyMatched.includes(w.label)) newlyMatched.push(w.label);
      }
    });

    state.customMatchedLabels = newlyMatched;
    syncWorkloadCheckboxes();

    if (state.customUnmatchedTokens.length > 0) {
      el("customFallbackBox").hidden = false;
      el("customUnknownLabel").textContent = state.customUnmatchedTokens.join(", ");
    } else {
      el("customFallbackBox").hidden = true;
    }

    const parts = [];
    if (newlyMatched.length > 0) {
      parts.push("자동 선택됨: " + newlyMatched.join(", "));
    }
    if (state.customUnmatchedTokens.length > 0) {
      parts.push("목록 외 항목(" + state.customUnmatchedTokens.join(", ") + ")은 아래 성격 설정으로 함께 계산합니다.");
    }
    el("queryMatchNote").textContent = parts.length > 0
      ? parts.join(" · ")
      : "쉼표나 띄어쓰기로 여러 개를 함께 적으면 관련 항목이 자동 반영됩니다.";

    updateSpecView();
  }

  function syncSeg(selector, dataKey, value) {
    document.querySelectorAll(selector + " .seg-btn").forEach((btn) => {
      btn.classList.toggle("is-selected", btn.dataset[dataKey] === String(value));
    });
  }

  function bindSeg(selector, dataKey, onChange) {
    document.querySelectorAll(selector + " .seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const val = btn.dataset[dataKey];
        syncSeg(selector, dataKey, val);
        onChange(val);
      });
    });
  }

  function roundUpWatt(w) {
    const steps = [500, 600, 650, 750, 850, 1000, 1200];
    return steps.find((s) => s >= w) || 1200;
  }

  function updateSpecView() {
    const tier = state.tier;
    const selected = DATA.workloads.filter((w) => state.selectedIds.has(w.id));
    const hasUnknownCustom = state.customUnmatchedTokens.length > 0;

    if (selected.length === 0 && !hasUnknownCustom) {
      el("specSelectionSummary").textContent = "선택된 작업이 없어 표준 사무·가벼운 작업 기준으로 표시합니다.";
      renderSpecRows(1, 0, 16, 1, "60~85만 원대", ["작업을 1개 이상 고르거나 위 검색창에 직접 입력하면 맞춤 견적이 바로 계산됩니다."], ["36", "34"]);
      return;
    }

    let cpu = 1;
    let gpu = 0;
    let ram = 16;
    let ssd = 1;
    let budgetRef = "75~110만 원대";
    let rankScore = 0;
    const notes = [];
    const guideIds = new Set();

    selected.forEach((w) => {
      const spec = w.tiers[tier];
      cpu = Math.max(cpu, spec.cpu);
      gpu = Math.max(gpu, spec.gpu);
      ram = Math.max(ram, spec.ram);
      ssd = Math.max(ssd, spec.ssd);
      const score = spec.cpu * 2 + spec.gpu * 3 + spec.ram / 16;
      if (score >= rankScore) {
        rankScore = score;
        budgetRef = spec.budget;
      }
      notes.push(w.bottleneck);
      w.guides.forEach((g) => guideIds.add(g));
    });

    if (hasUnknownCustom) {
      const customSpec = DATA.customCategoryMap[state.customCategory][tier];
      cpu = Math.max(cpu, customSpec.cpu);
      gpu = Math.max(gpu, customSpec.gpu);
      ram = Math.max(ram, customSpec.ram);
      ssd = Math.max(ssd, customSpec.ssd);
      const customScore = customSpec.cpu * 2 + customSpec.gpu * 3 + customSpec.ram / 16;
      if (customScore >= rankScore) budgetRef = customSpec.budget;
      notes.unshift(DATA.customCategoryMap[state.customCategory].note);
      guideIds.add("35");
      guideIds.add("36");
    }

    // 해상도 및 주사율 현실 보정 (공식 권장 RAM 초과 과잉 합산 방지)
    if (state.scale === "uhd") {
      if (gpu > 0 && gpu < 4 && tier !== "min") gpu += 1;
      if (ssd < 3) ssd = 3;
      if (ram < 32 && tier !== "min") ram = 32;
      const hasHeavyCreatorOrAi = selected.some((w) => w.category === "creator" || w.category === "ai")
        || (hasUnknownCustom && (state.customCategory === "creator" || state.customCategory === "ai"));
      if (tier === "high" && hasHeavyCreatorOrAi && ram < 64) {
        ram = 64;
      }
    } else if (state.scale === "fhd" && tier === "min" && gpu > 1 && selected.every((w) => w.category !== "ai")) {
      gpu = Math.max(1, gpu - 1);
    }

    if (state.load === "240") {
      if (cpu < 3 && tier !== "min") cpu = 3;
    } else if (state.load === "144") {
      const hasGame = selected.some((w) => w.category === "esports" || w.category === "aaa")
        || (hasUnknownCustom && (state.customCategory === "esports" || state.customCategory === "aaa"));
      if (hasGame && tier === "rec" && gpu >= 2 && cpu < 3) {
        cpu = 3;
      }
    }

    if (selected.length >= 2) {
      notes.unshift("여러 작업을 한 PC에서 번갈아 쓰는 기준이므로 요구치를 중복 합산하지 않고, 가장 높은 공식 권장 기준(RAM " + ram + "GB)으로 맞췄습니다.");
    }

    const summaryNames = selected.map((w) => w.label.split(" (")[0]);
    if (hasUnknownCustom) summaryNames.push("직접 입력(" + state.customUnmatchedTokens.join(", ") + ")");
    const scaleText = state.scale === "uhd" ? "4K" : state.scale === "qhd" ? "QHD" : "FHD";
    const loadText = state.load + "Hz 기준";
    el("specSelectionSummary").textContent = summaryNames.slice(0, 3).join(" + ") + (summaryNames.length > 3 ? " 외 " + (summaryNames.length - 3) + "건" : "") + " · " + scaleText + " · " + loadText;

    renderSpecRows(cpu, gpu, ram, ssd, budgetRef, notes.slice(0, 4), Array.from(guideIds).slice(0, 4));
  }

  function renderSpecRows(cpuIdx, gpuIdx, ramGb, ssdIdx, budgetText, notes, guideKeys) {
    const cpuObj = DATA.cpuTiers.find((c) => c.level === cpuIdx) || DATA.cpuTiers[0];
    const gpuObj = DATA.gpuTiers.find((g) => g.level === gpuIdx) || DATA.gpuTiers[0];
    const ssdObj = DATA.ssdTiers.find((s) => s.level === ssdIdx) || DATA.ssdTiers[0];

    const systemBase = cpuObj.watts + gpuObj.watts + (gpuObj.watts > 0 ? 100 : 60);
    const margin = (gpuObj.level >= 4 || state.load === "240") ? 1.5 : 1.4;
    const recWatt = gpuObj.watts === 0 ? 500 : roundUpWatt(Math.ceil(systemBase * margin));

    state.lastCalc = { cpuWatts: cpuObj.watts, gpuWatts: gpuObj.watts, margin };

    const ramGenNote = ramGb >= 32
      ? "DDR5 2장 듀얼 채널 권장 (기존 AM4·DDR4 보드는 DDR4로 맞춤)"
      : "8GB×2장 듀얼 채널 권장 (추후 언리얼·영상 작업 확장 시 32GB 선택)";
    const psuNote = gpuObj.pcie5 ? "ATX 3.1 (12V-2x6 네이티브 케이블) 80 PLUS 골드 권장" : "정격 80 PLUS 브론즈·골드 이상";

    const onlyMacMini = state.selectedIds.size === 1 && state.selectedIds.has("mac_mini") && state.customUnmatchedTokens.length === 0;
    const ramStickLabel = ramGb >= 64 ? "32GB×2장" : ramGb === 32 ? "16GB×2장" : ramGb === 24 ? "24GB 구성" : "8GB×2장";
    const rows = onlyMacMini ? [
      ["칩셋 · CPU", "Apple M4 기본 또는 M4 Pro 12코어", "고정 12.7cm 폼팩터 · 10Gbps USB-C·Thunderbolt 포트 내장"],
      ["통합 메모리", ramGb + "GB 통합 메모리", "구매 후 메모리 추가 증설 불가, AI·멀티태스킹은 24~32GB+ 권장"],
      ["저장장치 구성", "내장 256~512GB + USB4 외장 NVMe 1~2TB", "APFS 포맷 외장 SSD 및 전용 M4 독 활용 권장"],
      ["전원 · 소비전력", "내장 전원 어댑터 (실전 소비 20~65W급)", "별도 ATX 파워 불필요 · 주변기기 다수 연결 시 유전원 허브 권장"],
      ["참고 예산 구간", budgetText, "애플 공홈·오픈마켓 옵션 및 외장 SSD 구성 기준 (시세 변동 가능)"]
    ] : [
      ["CPU (프로세서)", cpuObj.label, cpuObj.socketNote],
      ["GPU · VRAM", gpuObj.label, "VRAM: " + gpuObj.vram + (gpuObj.lengthMm ? " · 통상 카드 길이 약 " + gpuObj.lengthMm + "mm 안팎" : "")],
      ["시스템 램 (RAM)", ramGb + "GB (" + ramStickLabel + ")", ramGenNote],
      ["저장장치 (SSD)", ssdObj.label, "작업용 PC는 디램(DRAM) 탑재 NVMe 권장"],
      ["권장 파워 용량", recWatt + "W 정격 (" + margin + "배 여유 반영)", psuNote],
      ["참고 예산 구간", budgetText, "조립 PC 부품 시장 기준 대략 구간 (출시·환율 시세에 따라 변동)"]
    ];

    const tbody = el("specTableBody");
    tbody.innerHTML = "";
    rows.forEach(([part, val, sub]) => {
      const tr = document.createElement("tr");
      const td1 = document.createElement("td");
      td1.textContent = part;
      const td2 = document.createElement("td");
      const strong = document.createElement("strong");
      strong.textContent = val;
      const span = document.createElement("span");
      span.className = "spec-sub";
      span.textContent = sub;
      td2.appendChild(strong);
      td2.appendChild(span);
      tr.appendChild(td1);
      tr.appendChild(td2);
      tbody.appendChild(tr);
    });

    const bList = el("specBottleneckList");
    bList.innerHTML = "";
    notes.forEach((n) => {
      const li = document.createElement("li");
      li.textContent = n;
      bList.appendChild(li);
    });

    el("powerCarryHint").textContent = "CPU " + cpuObj.watts + "W + GPU " + gpuObj.watts + "W 기준으로 파워 계산 탭으로 바로 전달합니다.";

    const gList = el("specGuideLinks");
    gList.innerHTML = "";
    guideKeys.forEach((key) => {
      const g = DATA.blogGuides[key];
      if (!g) return;
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = g.url;
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = g.title;
      li.appendChild(a);
      gList.appendChild(li);
    });

    let shopTitle = "이 사양 구성에 맞는 꿀템노트 추천템";
    let shopItems = ["corsair_ddr5", "samsung_990pro", "artmu_dp14"];
    let shopCta = "꿀템노트 크리에이터샵에서 전체 추천템 보기";
    let shopHref = DATA.cshop.homeUrl;

    if (onlyMacMini) {
      shopTitle = "맥미니 셋업·외장 스토리지 추천 조합";
      shopItems = ["quokkasee_dock", "belkin_tb4_5in1", "acasis_tb4"];
      shopCta = "크리에이터샵 맥미니·호환 컬렉션 보기";
    } else if (recWatt >= 900 || gpuObj.level >= 4) {
      shopTitle = "고전력·대형 작업 구성 추천 부품 (ATX 3.1 · 1000W)";
      shopItems = ["nzxt_1000w", "corsair_ddr5_cl30", "samsung_990pro"];
      shopCta = "크리에이터샵 조립PC 업그레이드 컬렉션 보기";
    } else if (recWatt >= 800) {
      shopTitle = "권장 850W 파워·메모리·SSD 추천";
      shopItems = ["micronix_850w", "corsair_ddr5", "samsung_990pro"];
      shopCta = "크리에이터샵에서 850W·업그레이드템 보기";
    } else if (recWatt >= 650 || gpuObj.pcie5) {
      shopTitle = "권장 750W~850W 파워·메모리 추천";
      shopItems = ["micronix_750w", "micronix_850w", "corsair_ddr5"];
      shopCta = "크리에이터샵에서 추천 파워·램 보기";
    } else {
      shopTitle = "메모리·모니터 연결·거치 추천템";
      shopItems = ["corsair_ddr5", "artmu_dp14", "camel_mss1h"];
      shopCta = "크리에이터샵 16개 추천 상품 전체 보기";
      shopHref = DATA.cshop.productsUrl;
    }

    renderShopBlock({
      listId: "specShopList",
      titleId: "specShopTitle",
      linkId: "specShopLink",
      disclosureId: "specShopDisclosure",
      title: shopTitle,
      itemIds: shopItems,
      ctaText: shopCta,
      ctaHref: shopHref
    });

    const buildCfg = {
      onlyMacMini,
      cpuIdx,
      gpuIdx,
      ramGb,
      ssdIdx,
      recWatt,
      pcie5: gpuObj.pcie5
    };
    if (window.KKULTEM_3D && typeof window.KKULTEM_3D.updateBuild === "function") {
      window.KKULTEM_3D.updateBuild(buildCfg);
    } else {
      window.__KKULTEM_PENDING_3D__ = buildCfg;
    }
  }

  function initSpecTab() {
    renderWorkloadGrid();

    let debounceTimer = null;
    el("customQueryInput").addEventListener("input", (e) => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => parseNaturalInput(e.target.value), 120);
    });

    el("customCategorySelect").addEventListener("change", (e) => {
      state.customCategory = e.target.value;
      updateSpecView();
    });

    el("clearPresetsBtn").addEventListener("click", () => {
      state.selectedIds.clear();
      el("customQueryInput").value = "";
      parseNaturalInput("");
      syncSeg("#quickPresetBar", "preset", "");
      syncWorkloadCheckboxes();
      updateSpecView();
    });

    const QUICK_PRESETS = {
      unreal4k: { ids: ["unreal", "video_4k"], scale: "uhd", load: "144", tier: "high" },
      macmini: { ids: ["mac_mini"], scale: "qhd", load: "60", tier: "rec" },
      ow144: { ids: ["fps_esports"], scale: "fhd", load: "144", tier: "rec" },
      localai: { ids: ["llm_ai"], scale: "qhd", load: "60", tier: "rec" }
    };

    bindSeg("#quickPresetBar", "preset", (key) => {
      const p = QUICK_PRESETS[key];
      if (!p) return;
      state.selectedIds = new Set(p.ids);
      state.scale = p.scale;
      state.load = p.load;
      state.tier = p.tier;
      el("customQueryInput").value = "";
      parseNaturalInput("");
      syncWorkloadCheckboxes();
      syncSeg("#scaleSeg", "scale", p.scale);
      syncSeg("#loadSeg", "load", p.load);
      syncSeg("#tierSeg", "tier", p.tier);
      syncSeg("#quickPresetBar", "preset", key);
      updateSpecView();
    });

    bindSeg("#scaleSeg", "scale", (v) => {
      state.scale = v;
      updateSpecView();
    });
    bindSeg("#loadSeg", "load", (v) => {
      state.load = v;
      updateSpecView();
    });
    bindSeg("#tierSeg", "tier", (v) => {
      state.tier = v;
      updateSpecView();
    });

    bindSeg("#stage3dModeSeg", "viewmode", (mode) => {
      if (window.KKULTEM_3D && typeof window.KKULTEM_3D.setViewMode === "function") {
        window.KKULTEM_3D.setViewMode(mode);
      }
    });
    if (el("stage3dReplayBtn")) {
      el("stage3dReplayBtn").addEventListener("click", () => {
        syncSeg("#stage3dModeSeg", "viewmode", "assemble");
        if (window.KKULTEM_3D) {
          window.KKULTEM_3D.setViewMode("assemble");
          window.KKULTEM_3D.replay();
        }
      });
    }

    el("sendToPowerBtn").addEventListener("click", () => {
      el("cpuWattInput").value = state.lastCalc.cpuWatts;
      el("gpuWattInput").value = state.lastCalc.gpuWatts;
      el("extraWattRange").value = state.lastCalc.gpuWatts > 0 ? 100 : 70;
      el("extraWattLabel").textContent = el("extraWattRange").value + "W";
      state.powerMargin = state.lastCalc.margin;
      syncSeg("#marginSeg", "margin", String(state.powerMargin));
      updatePowerView();
      setActiveNav("power");
    });

    updateSpecView();
  }

  function initPowerTab() {
    const cpuSel = el("cpuSelect");
    DATA.cpuPresets.forEach((p, idx) => {
      const opt = document.createElement("option");
      opt.value = p.watts;
      opt.textContent = p.label;
      if (idx === 2) opt.selected = true;
      cpuSel.appendChild(opt);
    });

    const gpuSel = el("gpuSelect");
    DATA.gpuPresets.forEach((p, idx) => {
      const opt = document.createElement("option");
      opt.value = p.watts;
      opt.textContent = p.label;
      if (idx === 4) opt.selected = true;
      gpuSel.appendChild(opt);
    });

    cpuSel.addEventListener("change", () => {
      el("cpuWattInput").value = cpuSel.value;
      updatePowerView();
    });
    gpuSel.addEventListener("change", () => {
      el("gpuWattInput").value = gpuSel.value;
      updatePowerView();
    });
    el("cpuWattInput").addEventListener("input", updatePowerView);
    el("gpuWattInput").addEventListener("input", updatePowerView);
    el("extraWattRange").addEventListener("input", () => {
      el("extraWattLabel").textContent = el("extraWattRange").value + "W";
      updatePowerView();
    });

    bindSeg("#marginSeg", "margin", (v) => {
      state.powerMargin = parseFloat(v);
      updatePowerView();
    });

    updatePowerView();
  }

  function updatePowerView() {
    const cpuW = Math.max(0, Number(el("cpuWattInput").value) || 0);
    const gpuW = Math.max(0, Number(el("gpuWattInput").value) || 0);
    const extraW = Number(el("extraWattRange").value) || 100;
    const totalMax = cpuW + gpuW + extraW;
    const withMargin = Math.ceil(totalMax * state.powerMargin);
    const rec = roundUpWatt(withMargin);
    const loadPct = Math.min(100, Math.round((totalMax / rec) * 100));

    el("powerTotalMax").textContent = totalMax + "W";
    el("powerWithMargin").textContent = withMargin + "W";
    el("powerRecommended").textContent = rec + "W";
    el("powerLoadPercent").textContent = loadPct + "%";

    const fill = el("powerMeterFill");
    fill.style.width = loadPct + "%";
    fill.style.backgroundColor = loadPct > 80 ? "var(--danger)" : loadPct > 70 ? "var(--warn)" : "var(--accent)";

    el("powerEfficiencyNote").textContent = loadPct >= 45 && loadPct <= 70
      ? "최대 부하 기준 50~70% 고효율 구간에 알맞게 들어가 소음과 효율이 안정적입니다."
      : loadPct < 45
      ? "여유가 매우 넉넉합니다. 추후 고전력 그래픽카드 업그레이드까지 대비한 구성입니다."
      : "최대 부하 비중이 높은 편이므로 장시간 풀로드 작업이 잦다면 한 단계 위 정격을 권장합니다.";

    const notes = [];
    if (gpuW >= 220) {
      notes.push("고전력 GPU 구간이므로 ATX 3.1 규격과 네이티브 12V-2x6 (16핀) 케이블 동봉 여부를 먼저 확인하세요.");
      notes.push("기존 8핀 보조전원을 여러 개 꽂을 때는 Y자 분기선 1가닥이 아니라 개별 8핀 선으로 나눠 꽂아야 안전합니다.");
    } else if (gpuW === 0) {
      notes.push("내장 그래픽 구성으로 정격 500~600W 80 PLUS 인증 제품이면 소음과 효율 모두 충분합니다.");
    } else {
      notes.push("보급·중급 GPU 구간으로 보조전원 8핀 커넥터 수(1개 또는 2개)와 케이블 길이만 맞추면 무난합니다.");
    }
    notes.push("케이스 하단 파워 장착 최대 깊이(mm)와 모듈러/직결 배선 여유도 함께 확인하세요.");

    const list = el("powerNotesList");
    list.innerHTML = "";
    notes.forEach((t) => {
      const li = document.createElement("li");
      li.textContent = t;
      list.appendChild(li);
    });

    let powerShopItems = ["micronix_850w", "nzxt_1000w"];
    let powerShopTitle = "산출된 " + rec + "W 기준 여유 있는 ATX 3.1 풀모듈러 파워";
    if (gpuW === 0) {
      powerShopItems = ["quokkasee_dock", "belkin_tb4_5in1", "ugreen_cm767"];
      powerShopTitle = "미니PC·내장 그래픽 책상 구성 추천템";
    } else if (rec > 1000) {
      powerShopItems = ["nzxt_1000w", "corsair_ddr5_cl30", "samsung_990pro"];
      powerShopTitle = "고전력(1000W~1200W급) ATX 3.1 파워 · 핵심 부품 추천";
    } else if (rec >= 900) {
      powerShopItems = ["nzxt_1000w", "corsair_ddr5_cl30"];
      powerShopTitle = "산출된 1000W 기준 ATX 3.1 풀모듈러 파워 추천";
    } else if (rec <= 750) {
      powerShopItems = ["micronix_750w", "micronix_850w"];
      powerShopTitle = "산출된 " + rec + "W 기준 750W~850W ATX 3.1 풀모듈러 파워";
    }

    renderShopBlock({
      listId: "powerShopList",
      titleId: "powerShopTitle",
      linkId: "powerShopLink",
      disclosureId: "powerShopDisclosure",
      title: powerShopTitle,
      itemIds: powerShopItems,
      ctaText: gpuW === 0 ? "크리에이터샵에서 추천템 보기" : "크리에이터샵에서 추천 파워 보기",
      ctaHref: DATA.cshop.homeUrl
    });
  }

  function initCompatTab() {
    bindSeg("#compatModeSeg", "compat", (mode) => {
      state.compatMode = mode;
      document.querySelectorAll(".compat-view").forEach((v) => {
        const active = v.id === "compat-" + mode;
        v.classList.toggle("is-active", active);
        v.hidden = !active;
      });
    });

    // 3-1 GPU 케이스 크기
    el("caseLengthRange").addEventListener("input", () => {
      el("caseLengthVal").textContent = el("caseLengthRange").value + "mm";
      updateGpuCase();
    });
    el("gpuLengthRange").addEventListener("input", () => {
      el("gpuLengthVal").textContent = el("gpuLengthRange").value + "mm";
      updateGpuCase();
    });
    el("caseCoolerLimit").addEventListener("input", updateGpuCase);
    el("gpuWidthInput").addEventListener("input", updateGpuCase);
    el("frontRadCheck").addEventListener("change", updateGpuCase);
    bindSeg("#gpuCableSeg", "gpucable", (v) => {
      state.gpuCable = v;
      updateGpuCase();
    });
    updateGpuCase();

    // 3-2 외장 SSD 속도 병목
    el("hostPortSelect").addEventListener("change", updateSsdSpeed);
    el("cableSpecSelect").addEventListener("change", updateSsdSpeed);
    el("ssdDriveSelect").addEventListener("change", updateSsdSpeed);
    updateSsdSpeed();

    // 3-3 DDR4·DDR5 소켓 호환
    el("boardPlatformSelect").addEventListener("change", updateRamSocket);
    bindSeg("#ramGenSeg", "ramgen", (v) => {
      state.ramGen = v;
      updateRamSocket();
    });
    bindSeg("#ramCountSeg", "ramcnt", (v) => {
      state.ramCount = Number(v);
      updateRamSocket();
    });
    updateRamSocket();
  }

  function updateGpuCase() {
    const rawCaseLen = Number(el("caseLengthRange").value);
    const hasRad = el("frontRadCheck").checked;
    const effCaseLen = hasRad ? rawCaseLen - 30 : rawCaseLen;
    const gpuLen = Number(el("gpuLengthRange").value);
    const lenMargin = effCaseLen - gpuLen;

    const coolerLimit = Number(el("caseCoolerLimit").value) || 165;
    const gpuWidth = Number(el("gpuWidthInput").value) || 138;
    const neededCableGap = state.gpuCable === "12v" ? 35 : 22;
    const sideMargin = coolerLimit - (gpuWidth + neededCableGap);

    const banner = el("gpuCaseVerdict");
    banner.className = "verdict-banner";

    if (lenMargin < 0 || sideMargin < -5) {
      banner.classList.add("verdict-danger");
      banner.textContent = "장착 불가 또는 측면 유리 간섭 위험 (주문 전 케이스 교체 필요)";
    } else if (lenMargin < 15 || sideMargin < 5) {
      banner.classList.add("verdict-warn");
      banner.textContent = "간신히 들어가거나 커넥터 꺾임 주의 구간 (실측 필수)";
    } else {
      banner.classList.add("verdict-ok");
      banner.textContent = "장착 여유 양호 (길이 +" + lenMargin + "mm / 측면 선 여유 +" + sideMargin + "mm)";
    }

    const details = [
      "가로 길이: 실제 유효 공간 " + effCaseLen + "mm " + (hasRad ? "(전면 라디에이터 30mm 차감)" : "") + " 대비 GPU " + gpuLen + "mm -> 여유 " + lenMargin + "mm",
      "측면 배선: 케이스 허용폭 " + coolerLimit + "mm 대비 카드 폭 " + gpuWidth + "mm + 커넥터 굴곡 여유 " + neededCableGap + "mm -> 차이 " + sideMargin + "mm",
      state.gpuCable === "12v"
        ? "12V-2x6(16핀) 케이블은 단자 앞에서 최소 35mm 이상 곧게 빼야 발열을 막을 수 있습니다."
        : "8핀 케이블은 상대적으로 굽힘 허용 폭이 넓지만 측면 유리에 닿지 않도록 여유를 두세요."
    ];

    const list = el("gpuCaseDetails");
    list.innerHTML = "";
    details.forEach((d) => {
      const li = document.createElement("li");
      li.textContent = d;
      list.appendChild(li);
    });

    const gpuShopItems = state.gpuCable === "12v"
      ? ["micronix_850w", "nzxt_1000w", "artmu_dp14"]
      : ["micronix_850w", "artmu_dp14", "camel_mss1h"];
    renderShopBlock({
      listId: "gpuShopList",
      titleId: "gpuShopTitle",
      linkId: "gpuShopLink",
      disclosureId: "gpuShopDisclosure",
      title: state.gpuCable === "12v" ? "12V-2x6 네이티브 파워 · VESA 인증 DP 케이블" : "그래픽카드 배선·모니터 연결 추천템",
      itemIds: gpuShopItems,
      ctaText: "크리에이터샵에서 관련 부품 보기",
      ctaHref: DATA.cshop.homeUrl
    });
  }

  function updateSsdSpeed() {
    const port = el("hostPortSelect").value;
    const cable = el("cableSpecSelect").value;
    const ssd = el("ssdDriveSelect").value;

    const mapMbps = { usb2: 0.48, gen1: 5, gen2: 10, gen2x2: 20, mac_usb4: 40, win_usb4: 40, usb4: 40 };
    const portG = mapMbps[port];
    const cableG = mapMbps[cable];
    const ssdG = mapMbps[ssd];

    let realG = Math.min(portG, cableG, ssdG);
    let macCapNote = null;

    // 맥 USB4/썬더볼트는 USB 3.2 Gen2x2(20Gbps) 미지원 -> 10Gbps로 하향 협상
    if (port === "mac_usb4" && ssd === "gen2x2") {
      realG = Math.min(realG, 10);
      macCapNote = "애플 맥(맥미니·맥북)은 40Gbps 포트가 있어도 USB 3.2 Gen2x2(20Gbps) 규격을 지원하지 않아 자동으로 10Gbps로 내려가 동작합니다.";
    }
    if (ssdG >= 20 && cable === "gen2") {
      realG = Math.min(realG, 10);
    }

    const speedMap = {
      0.48: { label: "약 35~45 MB/s (USB 2.0 병목)", pct: 8, level: "danger", text: "충전 전용 선이나 USB 2.0 포트 때문에 속도가 10분의 1 이하로 떨어졌습니다." },
      5: { label: "약 400~500 MB/s (5Gbps 동작)", pct: 22, level: "warn", text: "문서·사진 백업은 무난하지만 고속 SSD 성능을 절반도 쓰지 못하고 있습니다." },
      10: { label: "약 900~1,050 MB/s (10Gbps 동작)", pct: 48, level: macCapNote ? "warn" : "ok", text: macCapNote ? "맥 + 20Gbps SSD 조합으로 10Gbps로 제한됩니다." : "안정적인 주력 고속 구간입니다. 발열 관리만 챙기면 4K 편집에도 무난합니다." },
      20: { label: "약 1,800~2,050 MB/s (20Gbps 동작)", pct: 72, level: "ok", text: "윈도우 Gen2x2 직결 포트와 규격 케이블이 맞아 제 속도가 나옵니다." },
      40: { label: "약 2,800~3,600+ MB/s (USB4 · TB4 동작)", pct: 100, level: "ok", text: "최고 속도 구간입니다. 대용량 파일 연속 복사 시 알루미늄 방열 바디 여부를 확인하세요." }
    };

    const res = speedMap[realG] || speedMap[10];
    const banner = el("ssdSpeedVerdict");
    banner.className = "verdict-banner verdict-" + res.level;
    banner.textContent = res.text;

    el("ssdSpeedLabel").textContent = res.label;
    const fill = el("ssdSpeedFill");
    fill.style.width = res.pct + "%";
    fill.style.backgroundColor = res.level === "danger" ? "var(--danger)" : res.level === "warn" ? "var(--warn)" : "var(--accent)";

    const hints = [];
    if (macCapNote) hints.push(macCapNote);
    if (cable === "usb2") hints.push("PD 100W 고속 충전 케이블 상당수는 데이터선이 USB 2.0(480Mbps)만 연결돼 있으니 SSD 동봉 번들 선으로 교체하세요.");
    if (port === "usb2") hints.push("본체 전면이나 저가 무전원 허브 대신 PC 뒷면 메인보드 직결 포트 또는 맥 후면 포트에 직접 연결하세요.");
    if (hints.length === 0) hints.push("현재 선택한 포트·케이블·SSD 3단계 조합에 큰 병목 함정이 없습니다. 수십 GB 연속 쓰기 시 SLC 캐시 소진 및 방열만 점검하세요.");

    const list = el("ssdSpeedDetails");
    list.innerHTML = "";
    hints.forEach((h) => {
      const li = document.createElement("li");
      li.textContent = h;
      list.appendChild(li);
    });

    let ssdItems = ["ugreen_cm767", "samsung_t7_1tb", "acasis_tb4"];
    let ssdTitle = "현재 연결 규격에 맞춘 외장 SSD · 인클로저";
    if (port === "mac_usb4" && ssd === "usb4") {
      ssdItems = ["acasis_tb4", "belkin_tb4_5in1", "quokkasee_dock"];
      ssdTitle = "맥 40Gbps 풀스피드 · 썬더볼트4 도킹 추천 조합";
    } else if (port === "mac_usb4") {
      ssdItems = ["quokkasee_dock", "satechi_hub", "belkin_tb4_5in1"];
      ssdTitle = "맥미니 M4 책상 확장 · 병목 없는 외장 스토리지";
    } else if (ssd === "gen2x2") {
      ssdItems = ["samsung_t9_2tb", "acasis_tb4", "samsung_t7_1tb"];
      ssdTitle = "20Gbps~40Gbps 초고속 외장 SSD 추천";
    }

    renderShopBlock({
      listId: "ssdShopList",
      titleId: "ssdShopTitle",
      linkId: "ssdShopLink",
      disclosureId: "ssdShopDisclosure",
      title: ssdTitle,
      itemIds: ssdItems,
      ctaText: "크리에이터샵에서 외장 SSD · 독 보기",
      ctaHref: DATA.cshop.homeUrl
    });
  }

  function updateRamSocket() {
    const plat = el("boardPlatformSelect").value;
    const reqGen = {
      am4: "ddr4",
      am5: "ddr5",
      lga1700_d4: "ddr4",
      lga1700_d5: "ddr5",
      lga1851: "ddr5"
    }[plat];

    const compatible = reqGen === state.ramGen;
    const banner = el("ramSocketVerdict");
    banner.className = "verdict-banner";

    if (!compatible) {
      banner.classList.add("verdict-danger");
      banner.textContent = "물리적 호환 불가 (" + reqGen.toUpperCase() + " 전용 보드에 " + state.ramGen.toUpperCase() + " 램 장착 불가)";
    } else if (state.ramCount === 1) {
      banner.classList.add("verdict-warn");
      banner.textContent = "장착은 가능하지만 1장(싱글 채널) 구성이라 대역폭 손실이 생깁니다";
    } else {
      banner.classList.add("verdict-ok");
      banner.textContent = "정상 호환 (" + reqGen.toUpperCase() + " 규격 일치 · " + state.ramCount + "장 구성)";
    }

    const details = [];
    if (!compatible) {
      details.push("DDR4와 DDR5는 같은 288핀이라도 하단 노치(홈) 위치가 달라 힘으로 밀어 넣으면 슬롯이 파손됩니다.");
      details.push("메인보드를 교체하지 않고 램만 추가한다면 반드시 " + reqGen.toUpperCase() + " 규격을 고르셔야 합니다.");
    } else {
      details.push(reqGen === "ddr5"
        ? "DDR5는 모듈 기판 안에 PMIC(전원 관리 칩)가 들어가며, 기본 4800MT/s 이상 고대역폭으로 동작합니다."
        : "DDR4 1.2V 플랫폼입니다. 기존 램에 추가 장착 시 동일 클럭·용량 짝을 맞춰 듀얼 채널을 유지하세요.");
      details.push(state.ramCount === 4
        ? "DDR5에서 4장 풀뱅크 구성 시 기본 클럭 하향이나 XMP/EXPO 안정화 제한이 걸릴 수 있으므로, 대용량이 필요하면 2장(32GB×2 또는 48GB×2) 세트가 안정적입니다."
        : state.ramCount === 2
        ? "메인보드 매뉴얼상 권장 2·4번 슬롯에 2장을 꽂아 듀얼 채널을 활성화하세요."
        : "나중을 위해 1장만 꽂기보다 동일 규격 2장 세트로 맞추면 게임·작업 체감 성능이 안정적입니다.");
      details.push(plat === "am5" || plat === "lga1851"
        ? "최신 소켓(AM5·LGA1851)에서는 기존 구형 CPU 쿨러의 나사 간격·브래킷 호환 여부도 함께 확인하세요."
        : "CPU 소켓과 쿨러 브래킷이 기존 세대 기준과 일치하는지 제품 설명서를 한 번 더 확인하세요.");
    }

    const list = el("ramSocketDetails");
    list.innerHTML = "";
    details.forEach((d) => {
      const li = document.createElement("li");
      li.textContent = d;
      list.appendChild(li);
    });

    const ramItems = reqGen === "ddr5"
      ? ["corsair_ddr5", "corsair_ddr5_cl30", "corsair_ddr5_cl36_white"]
      : ["samsung_990pro", "micronix_850w", "ugreen_cm767"];
    renderShopBlock({
      listId: "ramShopList",
      titleId: "ramShopTitle",
      linkId: "ramShopLink",
      disclosureId: "ramShopDisclosure",
      title: reqGen === "ddr5" ? "DDR5-6000 2장 듀얼 채널 (CL36·CL30·화이트) 추천" : "기존 DDR4 보드 업그레이드 · 스토리지 추천템",
      itemIds: ramItems,
      ctaText: "크리에이터샵에서 PC 업그레이드템 보기",
      ctaHref: reqGen === "ddr5" ? DATA.cshop.homeUrl : DATA.cshop.productsUrl
    });
  }

  function applyQueryParams() {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("q");
    if (q) {
      state.selectedIds.clear();
      syncWorkloadCheckboxes();
      el("customQueryInput").value = q;
      parseNaturalInput(q);
    }
    const cpu = params.get("cpu");
    const gpu = params.get("gpu");
    const margin = params.get("margin");
    if (cpu !== null) el("cpuWattInput").value = cpu;
    if (gpu !== null) el("gpuWattInput").value = gpu;
    if (margin && ["1.3", "1.4", "1.5"].includes(margin)) {
      state.powerMargin = parseFloat(margin);
      syncSeg("#marginSeg", "margin", margin);
    }
    if (cpu !== null || gpu !== null || margin !== null) updatePowerView();

    const mode = params.get("mode");
    if (mode && ["gpu-case", "ssd-speed", "ram-socket"].includes(mode)) {
      state.compatMode = mode;
      syncSeg("#compatModeSeg", "compat", mode);
      document.querySelectorAll(".compat-view").forEach((v) => {
        const active = v.id === "compat-" + mode;
        v.classList.toggle("is-active", active);
        v.hidden = !active;
      });
    }

    const tab = params.get("tab");
    if (tab && ["spec", "power", "compat"].includes(tab)) {
      setActiveNav(tab);
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (el("navShopLink")) el("navShopLink").href = DATA.cshop.homeUrl;
    if (el("footerShopLink")) el("footerShopLink").href = DATA.cshop.homeUrl;
    initTabs();
    initSpecTab();
    initPowerTab();
    initCompatTab();
    applyQueryParams();
  });
})();
