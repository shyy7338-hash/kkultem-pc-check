(function () {
  "use strict";

  const DATA = window.KKULTEM_DATA;
  // 공개 통계에서 확인한 글만 연결합니다. 예약 원고는 공개 확인 뒤 추가합니다.
  const livePosts = new Set(["224482646773", "224496455546", "224496457034", "224498796318", "224496458595", "224498800136", "224498804026", "224499770875", "224510898990", "224510089565"]);
  const unavailable = new Set(["corsair_ddr5_cl30"]);
  function showGuides(list, choices, fallback) {
    list.replaceChildren();
    const seen = new Set();
    for (const guide of [...choices, ...fallback]) {
      if (!guide || seen.has(guide.url) || !livePosts.has(guide.url.split("/").pop())) continue;
      const li = document.createElement("li");
      const link = document.createElement("a");
      link.href = guide.url;
      link.target = "_blank";
      link.rel = "noopener";
      link.textContent = guide.title;
      li.appendChild(link);
      list.appendChild(li);
      seen.add(guide.url);
      if (seen.size >= 4) break;
    }
  }

  function refreshStaticGuides() {
    const guides = Object.values(DATA.blogGuides);
    for (const list of document.querySelectorAll(".guide-link-list[data-upcoming]")) {
      const planned = list.dataset.upcoming.split(",").map(id => guides.find(g => g.url.endsWith("/" + id)));
      const fallback = [...list.querySelectorAll("a")].map(a => ({ title: a.textContent, url: a.href }));
      showGuides(list, planned, fallback);
    }
  }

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
    device:"desktop",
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
    const ids = itemIds.map(id => unavailable.has(id) ? "corsair_ddr5_cl36_white" : id);
    [...new Set(ids)].filter(id => !unavailable.has(id)).forEach((id) => {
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
      ctaEl.textContent = "컬렉션 보기";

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
    el("shortcuts").hidden=tabName!=="spec";
    document.querySelector(".masthead").hidden=tabName!=="spec";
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
        syncSeg("#quickPresetBar","preset","")
        if(input.checked && item.id==="mac_mini"){state.selectedIds.clear();el("customQueryInput").value="";state.customRaw="";state.customUnmatchedTokens=[];el("customFallbackBox").hidden=true}
        if(input.checked && item.id!=="mac_mini")state.selectedIds.delete("mac_mini")
        if (input.checked) {
          state.selectedIds.add(item.id);
        } else {
          state.selectedIds.delete(item.id);
        }
        syncWorkloadCheckboxes();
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
    const s=raw.toLowerCase().trim().replace(/로컬\s+ai/g,"로컬ai").replace(/맥\s+미니|mac mini/g,"맥미니").replace(/영상\s+편집/g,"영상편집")
    if(s||state.customRaw){state.selectedIds.clear();syncSeg("#quickPresetBar","preset","")}
    state.customRaw=raw
    state.customUnmatchedTokens=[]
    if(/4k|uhd|2160/.test(s))state.scale="uhd"
    else if(/qhd|1440/.test(s))state.scale="qhd"
    else if(/fhd|1080/.test(s))state.scale="fhd"
    if(/240hz|360hz/.test(s))state.load="240"
    else if(/144hz|165hz/.test(s))state.load="144"
    else if(/60hz/.test(s))state.load="60"
    syncSeg("#scaleSeg","scale",state.scale);syncSeg("#loadSeg","load",state.load)
    const routes=[
      [/amperite|암페라이트/,"amp","amperite"],[/3060/,"amp","q3060"],
      [/8700g|780m/,"apu","vkAPU"],[/tensorrt/,"rtx","trt"],[/gaia/,"halo","gaia"],
      [/lm\s*studio/,"rtx","studio"],[/ik_llama/,"cpu","ik"],[/vulkan/,"amd","vulkan"],
      [/basalt|바살트|바잘트/,"rtx","basalt"],[/geode/,"rtx","geode"],
      [/fastflowlm|\bflm\b|npu/,"halo","flm"],[/lemonade|라이젠\s*ai|ryzen\s*ai|8060s/,"halo","lemon"],
      [/radeon|라데온|rocm|9070/,"amd","hip"],[/mlx/,"mac","mlx"],
      [/vllm/,"rtx","vllm"],[/sglang/,"rtx","sg"],[/ktransformers/,"rtx","kt"],
      [/ollama|올라마/,"rtx","ollama"],[/qwen4|큐웬4/,"rtx","compact"],
      [/strata|스트라타|qwen3.8|5070\s*ti/,"lab","tested"],
      [/llama\.cpp|라이젠|ryzen/,"cpu","cpu"]
    ]
    const route=routes.find(r=>r[0].test(s))
    if(route){LocalModels.pick(route[1],route[2]);state.selectedIds.add("llm_ai")}
    for(const token of s.split(/[,/+\s]+/)){
      if(token.length<2||/^(작업|게임|사양|컴퓨터|피씨|pc|조립|하기|할때|로컬|4k|uhd|qhd|fhd|\d+hz|\d+gb|\d+b|rtx|ti|ai엔진|엔진|cpu|gpu|max|맥|\d+)$/.test(token))continue
      if(route&&(/^(ai|맥미니|mac|studio|lm|llm|max|로컬ai|메모리|라이젠|ryzen|qwen.*|큐웬.*|radeon|라데온)$/i.test(token)||routes.some(r=>r[0].test(token))))continue
      const hit=DATA.workloads.find(w=>w.aliases.some(t=>t===token||t.length>1&&/[가-힣]/.test(t)&&token.includes(t)))
      if(hit)state.selectedIds.add(hit.id)
      else if(!routes.some(r=>r[0].test(token))&&!/^qwen|^큐웬/.test(token))state.customUnmatchedTokens.push(token)
    }
    if(state.selectedIds.has("llm_ai")&&/맥미니|mac/.test(s))LocalModels.pick("mac","mlx")
    if(state.selectedIds.size>1)state.selectedIds.delete("mac_mini")
    el("customFallbackBox").hidden=!state.customUnmatchedTokens.length
    el("customUnknownLabel").textContent=state.customUnmatchedTokens.join(", ")
    syncWorkloadCheckboxes()
    el("queryMatchNote").textContent=s?"입력한 이름을 기준으로 다시 선택했습니다. 아래에서 항목을 조정하세요.":"쉼표나 띄어쓰기로 여러 개를 함께 적을 수 있습니다."
    updateSpecView()
  }

  function syncSeg(selector, dataKey, value) {
    document.querySelectorAll(selector + " .seg-btn").forEach((btn) => {
      btn.classList.toggle("is-selected", btn.dataset[dataKey] === String(value));
      btn.setAttribute("aria-pressed", String(btn.classList.contains("is-selected")));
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

  function capacity(total,margin,minW){
    const target=Math.max(minW,Math.ceil(total*Math.round(margin*10)/10))
    return [500,550,600,650,750,850,1000,1200,1300,1500,1600].find(n=>n>=target)||Math.ceil(target/100)*100
  }
  function compare(query){
    const line=document.createElement("div")
    line.className="prices"
    for(const [name,base] of [["다나와","https://search.danawa.com/dsearch.php?query="],["에누리","https://price.enuri.com/search?keyword="]]){
      const a=document.createElement("a")
      a.href=base+encodeURIComponent(query);a.target="_blank";a.rel="noopener noreferrer"
      a.textContent=name+" ↗";a.setAttribute("aria-label",query+" "+name+" 가격 비교 새 창")
      line.append(a)
    }
    return line
  }
  function updateSpecView(){
    const tier=state.tier
    const selected=DATA.workloads.filter(w=>state.selectedIds.has(w.id))
    const ai=state.selectedIds.has("llm_ai")?LocalModels.select(tier):null
    const notes=[],guideIds=new Set(),names=[]
    const specs=[]
    let games=false
    for(const w of selected){
      names.push(w.label.split(" (")[0])
      if(w.id!=="llm_ai")specs.push(w.tiers[tier])
      if(["esports","aaa"].includes(w.category))games=true
      notes.push(w.bottleneck);w.guides.forEach(id=>guideIds.add(id))
    }
    if(state.customUnmatchedTokens.length){
      const other=DATA.customCategoryMap[state.customCategory]
      names.push(state.customUnmatchedTokens.join(", "))
      notes.push("목록 외 작업은 고른 분야의 예시를 반영합니다. 프로그램별 사양은 별도로 확인하세요.")
      specs.push(other[tier]);games ||= ["aaa","esports"].includes(state.customCategory)
    }
    const max=field=>Math.max(0,...specs.map(s=>s[field]))
    let cpu=Math.max(1,max("cpu")),gpu=max("gpu"),ram=Math.max(16,max("ram")),ssd=Math.max(1,max("ssd"))
    if(games&&tier!=="min"){
      if(state.scale==="uhd"&&gpu>0&&gpu<4)gpu=gpu===2?4:gpu+1
      if(state.load==="240"||state.load==="144"&&gpu>=2)cpu=Math.max(3,cpu)
    }
    const mac=ai?ai.platform==="mac":state.selectedIds.has("mac_mini")
    if(ai){
      if(specs.length)notes.unshift("여러 작업을 선택해도 AI 하드웨어가 우선입니다. 다른 작업의 GPU·운영체제 요구 사항을 따로 확인하세요.")
      cpu=ai.cpu;gpu=ai.gpu
      ram=ai.mini?ai.ram:Math.max(ram,ai.ram);ssd=Math.max(ssd,ai.ssd)
    }else if(mac){
      ram={min:16,rec:24,high:32}[tier];gpu=0
      if(specs.length>1)notes.unshift("Mac mini 기준입니다. 추가 작업의 macOS 지원 여부를 확인하세요.")
    }else if(specs.length>1)notes.unshift("번갈아 사용하는 조건으로 부품별 높은 요구치를 적용했습니다. 동시 실행 시 메모리를 더 확보하세요.")
    if(ai)guideIds.add("27")
    if(!names.length)notes.push("위에서 작업을 선택하면 부품별 예시가 바뀝니다.")
    el("specSelectionSummary").textContent=names.slice(0,2).join(" + ")+(names.length>2?" 외 "+(names.length-2)+"건":"")+(games?" · "+(state.scale==="uhd"?"4K":state.scale.toUpperCase())+" "+state.load+"Hz":"")||"일반 사무 예시"
    renderSpecRows(cpu,gpu,ram,ssd,notes.slice(0,5),Array.from(guideIds),mac,ai)
  }

  function renderSpecRows(cpuIdx,gpuIdx,ramGb,ssdIdx,notes,guideKeys,mac,ai){
    const cpuObj=DATA.cpuTiers[cpuIdx-1],gpuObj=DATA.gpuTiers[gpuIdx],ssdObj=DATA.ssdTiers[ssdIdx-1]
    const halo=ai?.platform==="halo",onlyMacMini=!!(mac||halo)
    LocalModels.show(ai,ramGb,gpuObj)
    const extra=gpuIdx?100:70,margin=gpuObj.watts>=350?1.5:1.4
    const recWatt=capacity(cpuObj.watts+gpuObj.watts+extra,margin,gpuObj.minW)
    state.lastCalc={cpuWatts:cpuObj.watts,gpuWatts:gpuObj.watts,extra,margin}
    const board=cpuIdx===6?"Z890 LGA1851":"B650 AM5"
    const gpuModel=gpuObj.label+(gpuObj.vram?" "+gpuObj.vram+"GB":"")
    const rows=halo?[
      ["일체형 플랫폼","Ryzen AI Max+ 395","Radeon 8060S 내장 · XDNA 2 NPU","Ryzen AI Max+ 395 128GB"],
      ["공유 메모리","128GB 구성 예시","CPU와 GPU가 공유합니다. 실제 할당량과 확장 가능 여부는 기기별로 확인하세요."],
      ["저장장치","NVMe 2TB 예시","기기별 M.2 규격을 확인하세요.","M.2 NVMe 2TB"]
    ]:mac?[
      ["본체","Mac mini M4 · "+ramGb+"GB","통합 메모리 · 내장 SSD 512GB 예시","Mac mini M4 "+ramGb+"GB 512GB"],
      ["외장 SSD","USB 10Gbps 1TB","별도 선택 사항 · 전면 USB 3 최대 10Gb/s","외장 SSD USB 10Gbps 1TB"]
    ]:[
      ["CPU",cpuObj.label,cpuObj.socketNote,cpuObj.label],
      ["메인보드",board,"DDR5 · CPU 지원 BIOS와 메모리 목록 확인",board+" DDR5"],
      ["그래픽",gpuModel,gpuIdx?"보드 전력 "+gpuObj.watts+"W · 제조사 시스템 전력 기준 "+gpuObj.minW+"W":"모니터 연결용 보드 출력 단자를 확인하세요.",gpuIdx?gpuModel:null],
      ["메모리",ramGb+"GB ("+ramGb/2+"GB × 2)","DDR5 데스크톱용 · 두 장 한 세트 기준","DDR5 "+ramGb+"GB "+ramGb/2+"GBx2"],
      ["SSD",ssdObj.label,"M.2 2280 슬롯과 방열판 간섭 확인","M.2 "+ssdObj.label],
      ["파워",recWatt+"W 정격 예시","계산 여유 "+margin+"배 · 실제 그래픽카드 설명서 우선","ATX 3.1 파워 "+recWatt+"W"],
      ["쿨러",board.split(" ")[1]+" 지원 제품","CPU 발열과 케이스 높이·라디에이터 규격 확인",board.split(" ")[1]+" CPU 쿨러"],
      ["케이스","ATX 미들타워 예시","카드 길이와 전원선 공간을 호환 탭에서 확인하세요.","ATX 미들타워 케이스"]
    ]
    const tbody=el("specTableBody");
    tbody.innerHTML = "";
    rows.forEach(([part, val, sub, query]) => {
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
      if(query)td2.append(compare(query));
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

    el("sendToPowerBtn").parentElement.hidden=onlyMacMini
    el("powerCarryHint").textContent = "CPU " + cpuObj.watts + "W + GPU " + gpuObj.watts + "W 기준으로 파워 계산 탭으로 바로 전달합니다.";

    const gList = el("specGuideLinks");
    const fallbackKeys = guideKeys.includes("28") ? ["28", "24", "23"] : ["27", "9", "24"];
    showGuides(gList, guideKeys.map(k => DATA.blogGuides[k]), fallbackKeys.map(k => DATA.blogGuides[k]));

    const shopTitle=mac?"Mac mini 외장 스토리지와 도크":"함께 비교할 액세서리와 부품"
    const shopItems=mac?["quokkasee_dock","acasis_tb4"]:halo?["samsung_t7_1tb"]:
      [recWatt===1000?"nzxt_1000w":recWatt===850?"micronix_850w":recWatt===750?"micronix_750w":null,
       ramGb===32?"corsair_ddr5":null,ssdIdx===2||ssdIdx===3?"samsung_990pro":null].filter(Boolean)
    el("specShopBlock").hidden=!shopItems.length
    const shopCta="크리에이터샵 전체 보기",shopHref=DATA.cshop.homeUrl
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
      halo, intel:cpuIdx===6, gpuLabel:gpuObj.label, cpuLabel:cpuObj.label, ssdLabel:ssdObj.label
    };
    if (window.KKULTEM_3D && typeof window.KKULTEM_3D.updateBuild === "function") {
      window.KKULTEM_3D.updateBuild(buildCfg);
    } else {
      window.__KKULTEM_PENDING_3D__ = buildCfg;
    }
  }

  function initSpecTab() {
    LocalModels.setup(updateSpecView);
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
      clearTimeout(debounceTimer);state.customRaw="";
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
      syncSeg("#quickPresetBar","preset","");state.scale = v;
      updateSpecView();
    });
    bindSeg("#loadSeg", "load", (v) => {
      syncSeg("#quickPresetBar","preset","");state.load = v;
      updateSpecView();
    });
    bindSeg("#tierSeg", "tier", (v) => {
      syncSeg("#quickPresetBar","preset","");state.tier = v;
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
      el("cpuSelect").value=state.lastCalc.cpuWatts
      el("gpuSelect").value=state.lastCalc.gpuWatts
      el("cpuWattInput").value = state.lastCalc.cpuWatts;
      el("gpuWattInput").value = state.lastCalc.gpuWatts;
      el("extraWattRange").value = state.lastCalc.extra;
      el("extraWattLabel").textContent = el("extraWattRange").value + "W";
      state.powerMargin = state.lastCalc.margin;
      syncSeg("#marginSeg", "margin", String(state.powerMargin));
      updatePowerView();
      setActiveNav("power");window.scrollTo(0,0);
    });

    updateSpecView();
  }

  function initPowerTab() {
    const cpuSel = el("cpuSelect");
    const gpuSel=el("gpuSelect")
    for(const [sel,items] of [[cpuSel,DATA.cpuTiers],[gpuSel,DATA.gpuTiers]]){
      sel.add(new Option("직접 입력",""))
      for(const row of items)sel.add(new Option(row.label+" · "+row.watts+"W",row.watts))
    }
    cpuSel.value=el("cpuWattInput").value;gpuSel.value=el("gpuWattInput").value
    cpuSel.addEventListener("change", () => {
      el("cpuWattInput").value = cpuSel.value;
      updatePowerView();
    });
    gpuSel.addEventListener("change", () => {
      el("gpuWattInput").value = gpuSel.value;
      updatePowerView();
    });
    el("cpuWattInput").addEventListener("input", ()=>{cpuSel.value="";updatePowerView()});
    el("gpuWattInput").addEventListener("input", ()=>{gpuSel.value="";updatePowerView()});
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
    const inputs=[el("cpuWattInput"),el("gpuWattInput")]
    const [cpuW,gpuW]=inputs.map((input,i)=>{
      const select=el(i?"gpuSelect":"cpuSelect")
      if(select.value&&Number(select.value)!==input.valueAsNumber)select.value=""
      return input.valueAsNumber
    })
    const invalid=inputs.some(input=>!input.validity.valid||input.value==="")
    el("powerShopBlock").hidden=invalid
    el("powerPrices").replaceChildren()
    if(invalid){
      for(const id of ["powerTotalMax","powerRecommended","powerWithMargin","powerLoadPercent"])el(id).textContent="계산 보류"
      el("powerMeterFill").style.width="0"
      el("powerEfficiencyNote").textContent="CPU는 25~400W, 그래픽은 0~700W 사이의 정수를 입력하세요."
      el("powerNotesList").replaceChildren();return
    }
    const extraW=Number(el("extraWattRange").value),totalMax=cpuW+gpuW+extraW
    const withMargin=Math.ceil(totalMax*Math.round(state.powerMargin*10)/10)
    const card=el("gpuSelect").value?DATA.gpuTiers.find(g=>g.watts===gpuW):null
    const rec=capacity(totalMax,state.powerMargin,card?.minW||0)
    const loadPct=Math.round(totalMax/rec*100)
    el("powerTotalMax").textContent=totalMax+"W"
    el("powerWithMargin").textContent=withMargin+"W"
    el("powerRecommended").textContent=rec+"W"
    el("powerLoadPercent").textContent=loadPct+"%"
    el("powerMeterFill").style.width=loadPct+"%"
    el("powerEfficiencyNote").textContent="예상 부하율은 전력 예산 ÷ 정격입니다. 실제 효율과 소음은 파워 모델과 부하에 따라 다릅니다."
    const notes=[card?.minW?card.label+" 기준 시스템 전력 "+card.minW+"W 이상을 적용했습니다.":"입력 전력에 여유율을 적용한 예시입니다.",
      "직접 입력한 전력에는 개별 카드의 제조사 하한이 적용되지 않습니다. 실제 권장 정격과 보조전원 종류를 확인하세요.",
      "케이스의 파워 장착 길이와 배선 공간을 확인하세요."]
    el("powerPrices").append(compare("ATX 3.1 파워 "+rec+"W"))
    const list = el("powerNotesList");
    list.innerHTML = "";
    notes.forEach((t) => {
      const li = document.createElement("li");
      li.textContent = t;
      list.appendChild(li);
    });

    const powerShopItems=rec>1000?[]:rec>850?["nzxt_1000w"]:rec>750?["micronix_850w","nzxt_1000w"]:["micronix_750w","micronix_850w"]
    const powerShopTitle="정격 "+rec+"W 이상 비교 후보"
    el("powerShopBlock").hidden=!powerShopItems.length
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
    for(const id of ["caseWidth","gap","loss"])el(id).addEventListener("input",updateGpuCase);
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
    bindSeg("#deviceSeg","device",v=>{state.device=v;updateRamSocket()})
    for(const id of ["notebookType","notebookSlots","notebookRam"])el(id).addEventListener("change",updateRamSocket)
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
    el("loss").hidden=el("lossLabel").hidden=!hasRad
    const value=id=>el(id).validity.valid?el(id).valueAsNumber:NaN
    const lenMargin=rawCaseLen-(hasRad?value("loss"):0)-Number(el("gpuLengthRange").value)
    const sideMargin=value("caseWidth")-value("gpuWidthInput")-value("gap")
    const banner=el("gpuCaseVerdict")
    const bad=lenMargin<0||sideMargin<0
    const check=!(lenMargin>0&&sideMargin>0)
    banner.className="verdict-banner verdict-"+(bad?"danger":check?"warn":"ok")
    banner.textContent=bad?"입력 치수상 공간 부족":check?"여유 확인 필요 · 실측값을 모두 확인하세요":"입력 범위에서 길이와 배선 공간에 여유가 있습니다."
    const details=["길이 여유 "+(Number.isFinite(lenMargin)?lenMargin+"mm":"계산 보류"),
      "측면 여유 "+(Number.isFinite(sideMargin)?sideMargin+"mm":"계산 보류"),
      "CPU 쿨러 허용 높이로 측판 거리를 대신할 수 없습니다. 카드 두께와 슬롯 수, "+(state.gpuCable==="12v"?"16핀":"8핀")+" 케이블의 굽힘 기준도 확인하세요."]
    const list = el("gpuCaseDetails");
    list.innerHTML = "";
    details.forEach((d) => {
      const li = document.createElement("li");
      li.textContent = d;
      list.appendChild(li);
    });

    const gpuShopItems=["artmu_dp14"]
    el("gpuShopBlock").hidden=check
    renderShopBlock({
      listId: "gpuShopList",
      titleId: "gpuShopTitle",
      linkId: "gpuShopLink",
      disclosureId: "gpuShopDisclosure",
      title: "모니터 연결용 케이블 비교",
      itemIds: gpuShopItems,
      ctaText: "크리에이터샵에서 관련 부품 보기",
      ctaHref: DATA.cshop.homeUrl
    });
  }

  function updateSsdSpeed() {
    const port = el("hostPortSelect").value;
    const cable = el("cableSpecSelect").value;
    const ssd = el("ssdDriveSelect").value;

    const rates={none:0,usb2:.48,gen1:5,gen2:10,gen2x2:20,mac_usb4:40,win_usb4:40,usb4:40}
    const portG=rates[port],cableG=rates[cable],ssdG=rates[ssd]
    const macCapNote=portG===40&&ssd==="gen2x2"
    const fallback=ssd==="usb4"&&Math.min(portG,cableG)<40
    const realG=Math.min(portG,cableG,ssdG,macCapNote||fallback?10:40)
    const hints=["표시값은 연결 규격의 상한입니다. 실제 파일 전송 속도는 저장장치, 허브와 발열 등에도 영향을 받습니다."]
    let msg="공통 지원 규격을 기준으로 최대 "+realG+"Gbps입니다."
    if(macCapNote){
      msg=port==="win_usb4"?"Gen2x2 지원 미확인 · USB 3 10Gbps 지원 가정":"USB 3 경로에서 최대 10Gbps입니다."
      hints.push("USB4 40Gbps와 USB 3.2 Gen2x2는 별도 규격입니다. 양쪽 모두 Gen2x2를 지원한다면 해당 포트를 선택하세요.")
    }
    if(fallback){msg="USB 3 호환 모드를 지원하는지 확인하세요.";hints.push("USB 3 최대 10Gbps로 동작하는 경우의 예시입니다. 호환 모드가 없으면 연결되지 않을 수 있습니다.")}
    if(realG<10)msg="가장 낮은 연결 규격이 "+realG+"Gbps입니다."
    if(cable==="none"){msg="데이터 전송 불가";hints.splice(0,hints.length,"충전 전용 선은 데이터 전송이 안 됩니다. SSD 동봉 선이나 지원 규격이 명시된 데이터 케이블을 사용하세요.")}
    else if(cableG<Math.min(portG,ssdG))hints.push("컴퓨터와 SSD를 동봉 케이블로 직접 연결해 비교하세요.")
    el("ssdSpeedVerdict").className="verdict-banner verdict-"+(!realG?"danger":realG<ssdG||macCapNote?"warn":"ok")
    el("ssdSpeedVerdict").textContent=msg
    el("ssdSpeedLabel").textContent=realG+" Gbps"+(realG&&fallback?" (호환 가정)":"")
    el("ssdSpeedFill").style.width=realG/40*100+"%"
    const list = el("ssdSpeedDetails");
    list.innerHTML = "";
    hints.forEach((h) => {
      const li = document.createElement("li");
      li.textContent = h;
      list.appendChild(li);
    });

    let ssdItems = ["samsung_t7_1tb", "ugreen_cm767"];
    let ssdTitle = "10Gbps 완제품과 빈 케이스 비교";
    if (fallback || cableG < Math.min(portG, ssdG, macCapNote ? 10 : 40)) {
      ssdTitle = "새 SSD를 사기 전에 동봉 케이블부터 확인하세요";
      ssdItems = [];
    } else if (portG < ssdG) {
      ssdTitle = "다른 포트에서 먼저 확인하세요. SSD 교체만으로는 속도가 늘지 않아요.";
      ssdItems = [];
    } else if (macCapNote) {
      ssdTitle = "용량을 더 늘릴 때만 비교하세요. 독을 추가해도 이 SSD의 20Gbps를 보장하지 않습니다.";
    } else if (realG === 40) {
      ssdItems = ["acasis_tb4"];
      ssdTitle = "여분의 NVMe SSD가 있다면 비교할 외장 케이스";
    } else if (realG === 20) {
      ssdItems = ["samsung_t9_2tb"];
      ssdTitle = "20Gbps 지원 포트에서 비교할 외장 SSD";
    } else if (realG < 10) {
      ssdItems = [];
      ssdTitle = "연결 규격을 확인한 뒤 필요한 용량을 결정하세요.";
    }
    const hideOffer = ssdItems.length === 0;
    el("ssdShopLink").hidden = hideOffer;
    el("ssdShopLink").style.display = hideOffer ? "none" : "";
    el("ssdShopDisclosure").hidden = hideOffer;
    el("ssdShopList").hidden = hideOffer;

    renderShopBlock({
      listId: "ssdShopList",
      titleId: "ssdShopTitle",
      linkId: "ssdShopLink",
      disclosureId: "ssdShopDisclosure",
      title: ssdTitle,
      itemIds: ssdItems,
      ctaText: "크리에이터샵 전체 보기",
      ctaHref: DATA.cshop.homeUrl
    });
  }

  function updateRamSocket() {
    const pc=state.device==="desktop",laptop=state.device==="laptop"
    el("desktopFields").hidden=!pc
    el("notebookFields").hidden=!laptop
    el("ramCompare").replaceChildren()
    if(!pc){
      el("ramShopBlock").hidden=true
      const type=el("notebookType").value,slots=el("notebookSlots").value
      const sodimm=["ddr4","ddr5"].includes(type)
      el("sodimmFields").hidden=!sodimm
      const banner=el("ramSocketVerdict")
      banner.className="verdict-banner verdict-warn"
      let title="노트북과 데스크톱 중 기기를 먼저 선택하세요."
      let note="정확한 모델명의 제조사 사양표에서 슬롯 종류와 최대 용량을 확인하세요."
      if(laptop){
        if(type==="soldered"){title="확장 슬롯이 없다면 램 구매 보류";note="온보드 메모리만 있는 모델에는 SO-DIMM을 꽂을 수 없습니다."}
        else if(type==="other"){title="전용 모듈 규격 확인 필요";note="SO-DIMM을 주문하기 전에 제조사가 지정한 모듈과 부품 번호를 확인하세요."}
        else if(!sodimm)title="제품명 끝의 세부 모델 번호까지 확인하세요."
        else{
          const query=type.toUpperCase()+" SO-DIMM "+el("notebookRam").value+"GB"
          title=slots==="empty"?"빈 슬롯에 추가 검토":slots==="full"?"빈 슬롯 없음 · 기존 모듈 교체 검토":"빈 슬롯부터 확인하세요."
          note=query+" 한 장을 검토할 때는 슬롯당 한도와 온보드 포함 최대 용량, 지원 속도를 확인하세요."
          if(slots!=="unknown")el("ramCompare").append("선택 규격 비제휴 가격 검색",compare(query))
        }
      }
      banner.textContent=title
      el("ramSocketDetails").replaceChildren(...[note,"데스크톱용 DIMM과 노트북용 SO-DIMM은 크기와 단자 규격이 다릅니다."].map(s=>{const li=document.createElement("li");li.textContent=s;return li}))
      return
    }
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
      banner.textContent = "세대 일치 · 한 장 구성은 듀얼 채널보다 대역폭이 작을 수 있습니다.";
    } else {
      banner.classList.add("verdict-ok");
      banner.textContent = "슬롯 수·지원 용량 확인 필요 (" + reqGen.toUpperCase() + " 규격 일치 · " + state.ramCount + "장 구성)";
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
        ? "슬롯이 4개 이상인지 먼저 확인하세요. 4장 구성 시 기본 클럭 하향이나 XMP/EXPO 안정화 제한이 걸릴 수 있으므로, 대용량이 필요하면 2장(32GB×2 또는 48GB×2) 세트가 안정적입니다."
        : state.ramCount === 2
        ? "메인보드 설명서의 두 장 권장 슬롯 위치와 메모리 호환 목록을 확인하세요."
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

    el("ramShopBlock").hidden=!compatible||reqGen!=="ddr5";
    const ramItems = reqGen === "ddr5"
      ? ["corsair_ddr5", "corsair_ddr5_cl30", "corsair_ddr5_cl36_white"]
      : ["samsung_990pro", "micronix_850w", "ugreen_cm767"];
    renderShopBlock({
      listId: "ramShopList",
      titleId: "ramShopTitle",
      linkId: "ramShopLink",
      disclosureId: "ramShopDisclosure",
      title: reqGen === "ddr5" ? "DDR5-6000 CL36 32GB 두 가지 색상" : "기존 DDR4 보드 업그레이드 · 스토리지 추천템",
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
    if(params.has("engine")||params.has("platform")){
      if(["min","rec","high"].includes(params.get("tier"))){state.tier=params.get("tier");syncSeg("#tierSeg","tier",state.tier)}
      state.selectedIds=new Set(["llm_ai"]);state.customUnmatchedTokens=[]
      el("customQueryInput").value="";state.customRaw="";el("customFallbackBox").hidden=true
      LocalModels.pick(params.get("platform")||"rtx",params.get("engine"));syncWorkloadCheckboxes();updateSpecView()
    }
    const cpu = params.get("cpu");
    const gpu = params.get("gpu");
    const margin = params.get("margin");
    if (cpu !== null){el("cpuSelect").value="";el("cpuWattInput").value = cpu;}
    if (gpu !== null){el("gpuSelect").value="";el("gpuWattInput").value = gpu;}
    if (margin && ["1.3", "1.4", "1.5"].includes(margin)) {
      state.powerMargin = parseFloat(margin);
      syncSeg("#marginSeg", "margin", margin);
    }
    if (cpu !== null || gpu !== null || margin !== null) updatePowerView();

    const mode = params.get("mode");
    if (mode && ["gpu-case", "ssd-speed", "ram-socket"].includes(mode)) {
      state.compatMode = mode;
      if(mode==="ram-socket"){
        state.device=["laptop","desktop"].includes(params.get("device"))?params.get("device"):""
        syncSeg("#deviceSeg","device",state.device);updateRamSocket()
      }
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
    refreshStaticGuides();
    initTabs();
    initSpecTab();
    initPowerTab();
    initCompatTab();
    applyQueryParams();
  });
})();
