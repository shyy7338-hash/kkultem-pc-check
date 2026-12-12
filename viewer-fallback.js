(function () {
  "use strict";

  var ASSETS = "assets/3d/";
  var VIEWPORT = document.getElementById("stage3dViewport");
  var RIG = document.getElementById("stage3dRig");
  var STEPS_EL = document.getElementById("stage3dSteps");
  var HEADING_EL = document.getElementById("stage3dHeading");
  var MODE_SEG = document.getElementById("stage3dModeSeg");
  var REPLAY_BTN = document.getElementById("stage3dReplayBtn");

  if (!VIEWPORT || !RIG) return;

  var PREF_REDUCED = Boolean(
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  var state = {
    viewMode: "assemble",
    rotX: 4,
    rotY: -10,
    dragging: false,
    startX: 0,
    startY: 0,
    baseRotX: 4,
    baseRotY: -10,
    focusedIdx: -1,
    settledCount: 0,
    currentSig: "",
    lastCfg: null,
    parts: [],
    layerNodes: [],
    stepBtns: [],
    timers: []
  };

  function preloadAssets() {
    [
      "pc-case.webp",
      "pc-mobo.webp",
      "pc-psu.webp",
      "pc-ssd.webp",
      "pc-ram.webp",
      "pc-cooler-air.webp",
      "pc-cooler-aio.webp",
      "pc-gpu-dual.webp",
      "pc-gpu-triple.webp",
      "mac-dock.webp",
      "mac-mini.webp",
      "mac-ext-ssd.webp"
    ].forEach(function (file) {
      var img = new Image();
      img.src = ASSETS + file;
    });
  }

  function clearTimers() {
    while (state.timers.length) {
      clearTimeout(state.timers.pop());
    }
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function buildSignature(cfg) {
    return [
      cfg.halo?"halo":cfg.onlyMacMini ? "mac" : "pc",
      Number(cfg.cpuIdx) >= 3 ? "aio" : "air",
      String(cfg.gpuIdx),
      Number(cfg.ramGb) >= 64 ? "64" : "32"
    ].join(":");
  }

  function resolveParts(cfg) {
    if(cfg.halo)return [{
      id:"ryzen", label:"Ryzen AI 본체",src:ASSETS+"halo.png",left:7,top:19,width:91,z:3,
      explodeX:0,explodeY:0,explodeZ:0,enter:{dx:0,dy:-24,dz:10},hiddenWhenSettled:false
    }];
    if (cfg.onlyMacMini) {
      return [
        {
          id: "dock",
          label: "1. 허브 도크",
          src: ASSETS + "mac-dock.webp",
          left: 14,
          top: 56,
          width: 50,
          z: 0,
          explodeX: 0,
          explodeY: 24,
          explodeZ: -24,
          enter: { dx: 0, dy: 28, dz: 40 },
          hiddenWhenSettled: false
        },
        {
          id: "mac-ssd",
          label: "2. NVMe SSD",
          src: ASSETS + "pc-ssd.webp",
          left: 26,
          top: 66,
          width: 26,
          z: 10,
          explodeX: 0,
          explodeY: 8,
          explodeZ: 38,
          enter: { dx: 0, dy: 16, dz: 56 },
          hiddenWhenSettled: true
        },
        {
          id: "mac-mini",
          label: "3. 맥미니 M4",
          src: ASSETS + "mac-mini.webp",
          left: 15.5,
          top: 26,
          width: 47,
          z: 26,
          explodeX: 0,
          explodeY: -28,
          explodeZ: 58,
          enter: { dx: 0, dy: -48, dz: 65 },
          hiddenWhenSettled: false
        },
        {
          id: "mac-ext",
          label: "4. 외장 SSD",
          src: ASSETS + "mac-ext-ssd.webp",
          left: 69,
          top: 63,
          width: 26,
          z: 36,
          explodeX: 18,
          explodeY: 0,
          explodeZ: 76,
          enter: { dx: 48, dy: 0, dz: 65 },
          hiddenWhenSettled: false
        }
      ];
    }

    var isAio = Number(cfg.cpuIdx) >= 3;
    var isTripleGpu = Number(cfg.gpuIdx) >= 3 && cfg.gpuIdx!==8;
    var isQuadRam = false;

    return [
      {
        id: "case",
        label: "1. 케이스",
        src: ASSETS + "pc-case.webp",
        left: 0,
        top: 0,
        width: 100,
        z: -24,
        explodeX: 0,
        explodeY: 0,
        explodeZ: -58,
        enter: { dx: 0, dy: 0, dz: -40 }
      },
      {
        id: "mobo",
        label: "2. 메인보드",
        src: ASSETS + "pc-mobo.webp",
        left: 15.0,
        top: 13.4,
        width: 48,
        z: 0,
        explodeX: 0,
        explodeY: 0,
        explodeZ: -14,
        enter: { dx: 0, dy: -18, dz: 65 }
      },
      {
        id: "psu",
        label: "3. 파워",
        src: ASSETS + "pc-psu.webp",
        left: 13.5,
        top: 72.2,
        width: 39,
        z: 16,
        explodeX: 0,
        explodeY: 18,
        explodeZ: 28,
        enter: { dx: -48, dy: 0, dz: 50 }
      },
      {
        id: "ssd",
        label: "4. NVMe SSD",
        src: ASSETS + "pc-ssd.webp",
        left: 28.7,
        top: 41.4,
        width: 15.5,
        z: 14,
        explodeX: 0,
        explodeY: 0,
        explodeZ: 42,
        enter: { dx: 0, dy: -16, dz: 85 }
      },
      {
        id: "ram",
        label: isQuadRam ? "5. DDR5 램(4슬롯)" : "5. DDR5 램",
        src: ASSETS + "pc-ram.webp",
        left: 49.5,
        top: 22.6,
        width: 4.8,
        z: 24,
        explodeX: 18,
        explodeY: 0,
        explodeZ: 66,
        enter: { dx: 26, dy: -22, dz: 95 },
        quad: isQuadRam
      },
      {
        id: "cooler",
        label: isAio ? "6. 수랭 쿨러" : "6. 공랭 쿨러",
        src: ASSETS + (isAio ? "pc-cooler-aio.webp" : "pc-cooler-air.webp"),
        left: isAio ? 28.5 : 29.5,
        top: isAio ? 10.8 : 21.8,
        width: isAio ? 50 : 21.5,
        z: 36,
        explodeX: 0,
        explodeY: isAio ? -8 : -12,
        explodeZ: 92,
        enter: { dx: 0, dy: isAio ? -44 : -36, dz: 105 }
      },
      {
        id: "gpu",
        label: "7. 그래픽카드",
        src: ASSETS + (isTripleGpu ? "pc-gpu-triple.webp" : "pc-gpu-dual.webp"),
        left: 14.2,
        top: isTripleGpu ? 44.2 : 44.6,
        width: isTripleGpu ? 60 : 47,
        z: 48,
        explodeX: 12,
        explodeY: 10,
        explodeZ: 124,
        enter: { dx: 46, dy: 16, dz: 135 }
      }
    ];
  }

  function applyRigTransform() {
    RIG.style.transform =
      "rotateX(" + state.rotX.toFixed(1) + "deg) rotateY(" + state.rotY.toFixed(1) + "deg)";
  }

  function renderLayerStates() {
    var explode = state.viewMode === "explode";
    var hasFocus = state.focusedIdx >= 0;

    state.parts.forEach(function (part, idx) {
      var node = state.layerNodes[idx];
      if (!node) return;

      var seated = idx < state.settledCount;
      var focused = hasFocus && state.focusedIdx === idx;
      var dimmed = hasFocus && state.focusedIdx !== idx;

      node.classList.toggle("is-focused", focused);
      node.classList.toggle("is-dim", dimmed);

      var tx = 0;
      var ty = 0;
      var tz = part.z;
      var scale = 1;
      var opacity = 1;

      if (!seated) {
        tx = part.enter.dx;
        ty = part.enter.dy;
        tz = part.z + part.enter.dz;
        scale = 0.94;
        opacity = 0;
      } else {
        if (explode) {
          tx = part.explodeX;
          ty = part.explodeY;
          tz = part.explodeZ;
        }
        if (focused) {
          tz += 18;
        }
        if (part.hiddenWhenSettled) {
          var settledLater = state.settledCount > idx + 1;
          var visiblyOut = explode || focused || !settledLater;
          opacity = visiblyOut ? 1 : 0;
          if (!explode && focused) {
            tz = 34;
          }
        }
      }

      node.style.opacity = String(opacity);
      node.style.transform =
        "translate3d(" +
        tx +
        "px, " +
        ty +
        "px, " +
        tz +
        "px) scale(" +
        scale +
        ")";
    });

    state.stepBtns.forEach(function (btn, idx) {
      var done = idx < state.settledCount;
      var active = state.focusedIdx === idx;
      btn.classList.toggle("is-done", done);
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  function syncModeButtons() {
    if (!MODE_SEG) return;
    MODE_SEG.querySelectorAll("button[data-viewmode]").forEach(function (btn) {
      var isSel = btn.getAttribute("data-viewmode") === state.viewMode;
      btn.classList.toggle("is-selected", isSel);
      btn.setAttribute("aria-pressed", isSel ? "true" : "false");
    });
  }

  function buildDomForParts(cfg) {
    state.parts = resolveParts(cfg).filter(p=>p.id!=="gpu"||cfg.gpuIdx>0);
    state.focusedIdx = -1;
    state.layerNodes = [];
    state.stepBtns = [];

    RIG.className = "stage-3d-rig " + (cfg.onlyMacMini ? "is-mac" : "is-pc");
    RIG.replaceChildren();

    if (HEADING_EL) {
      HEADING_EL.textContent = cfg.onlyMacMini
        ? "소형 PC 배치 예시"
        : "조립 PC 배치 예시";
    }

    state.parts.forEach(function (part) {
      var layer = document.createElement("div");
      layer.className = "stage-layer";
      layer.setAttribute("data-part", part.id);
      layer.style.left = part.left + "%";
      layer.style.top = part.top + "%";
      layer.style.width = part.width + "%";

      var img = document.createElement("img");
      img.src = part.src;
      img.alt = part.label;
      img.decoding = "async";
      layer.appendChild(img);

      if (part.quad) {
        layer.classList.add("is-ram-quad");
        var extra = document.createElement("img");
        extra.src = part.src;
        extra.alt = "";
        extra.decoding = "async";
        extra.className = "stage-layer-sub";
        extra.style.transform = "translate3d(-38%, 0, -2px)";
        layer.appendChild(extra);
      }

      RIG.appendChild(layer);
      state.layerNodes.push(layer);
    });

    if (STEPS_EL) {
      STEPS_EL.replaceChildren();
      state.parts.forEach(function (part, idx) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "stage-step-btn";
        btn.textContent = part.label;
        btn.setAttribute("aria-pressed", "false");
        btn.addEventListener("click", function () {
          focusPart(idx);
        });
        STEPS_EL.appendChild(btn);
        state.stepBtns.push(btn);
      });
    }
  }

  function runAssemblySequence() {
    clearTimers();
    if (PREF_REDUCED) {
      state.settledCount = state.parts.length;
      renderLayerStates();
      return;
    }

    state.settledCount = 0;
    renderLayerStates();

    // Wait one animation frame so initial off-stage transform paints cleanly before sliding in
    requestAnimationFrame(function () {
      state.parts.forEach(function (_, idx) {
        var t = setTimeout(function () {
          state.settledCount = Math.max(state.settledCount, idx + 1);
          renderLayerStates();
        }, 60 + idx * 170);
        state.timers.push(t);
      });
    });
  }

  function setDefaultAngles() {
    if (state.viewMode === "explode") {
      state.rotX = 7;
      state.rotY = -22;
    } else {
      state.rotX = 4;
      state.rotY = -10;
    }
    applyRigTransform();
  }

  function updateBuild(cfg) {
    if (!cfg) return;
    state.lastCfg = cfg;
    var sig = buildSignature(cfg);
    if (sig === state.currentSig && state.layerNodes.length) {
      return;
    }
    state.currentSig = sig;
    buildDomForParts(cfg);
    setDefaultAngles();
    syncModeButtons();
    runAssemblySequence();
  }

  function setViewMode(mode) {
    if (mode !== "assemble" && mode !== "explode") return;
    state.viewMode = mode;
    if (state.settledCount < state.parts.length) {
      clearTimers();
      state.settledCount = state.parts.length;
    }
    setDefaultAngles();
    syncModeButtons();
    renderLayerStates();
  }

  function replay() {
    state.focusedIdx = -1;
    state.viewMode = "assemble";
    setDefaultAngles();
    syncModeButtons();
    runAssemblySequence();
  }

  function focusPart(idx) {
    if (idx < 0 || idx >= state.parts.length) return;
    clearTimers();
    state.settledCount = state.parts.length;

    if (state.focusedIdx === idx) {
      state.focusedIdx = -1;
      setDefaultAngles();
    } else {
      state.focusedIdx = idx;
      var p = state.parts[idx];
      var targetX = clamp(p.top < 30 ? 8 : p.top > 60 ? -5 : 4, -14, 14);
      var targetY = clamp(p.left < 20 ? -16 : p.left > 50 ? 16 : -10, -28, 28);
      state.rotX = targetX;
      state.rotY = targetY;
      applyRigTransform();
    }
    renderLayerStates();
  }

  function bindEvents() {
    VIEWPORT.addEventListener("pointerdown", function (ev) {
      if (ev.button && ev.button !== 0) return;
      state.dragging = true;
      state.startX = ev.clientX;
      state.startY = ev.clientY;
      state.baseRotX = state.rotX;
      state.baseRotY = state.rotY;
      VIEWPORT.classList.add("is-dragging");
      if (VIEWPORT.setPointerCapture) {
        try {
          VIEWPORT.setPointerCapture(ev.pointerId);
        } catch (e) {}
      }
    });

    VIEWPORT.addEventListener("pointermove", function (ev) {
      if (!state.dragging) return;
      var dx = ev.clientX - state.startX;
      var dy = ev.clientY - state.startY;
      state.rotY = clamp(state.baseRotY + dx * 0.22, -28, 28);
      state.rotX = clamp(state.baseRotX - dy * 0.14, -14, 14);
      applyRigTransform();
    });

    function endDrag(ev) {
      if (!state.dragging) return;
      state.dragging = false;
      VIEWPORT.classList.remove("is-dragging");
      if (VIEWPORT.releasePointerCapture && ev.pointerId != null) {
        try {
          VIEWPORT.releasePointerCapture(ev.pointerId);
        } catch (e) {}
      }
    }

    VIEWPORT.addEventListener("pointerup", endDrag);
    VIEWPORT.addEventListener("pointercancel", endDrag);
    VIEWPORT.addEventListener("dblclick", function () {
      state.focusedIdx = -1;
      setDefaultAngles();
      renderLayerStates();
    });
  }

  preloadAssets();
  bindEvents();

  window.KKULTEM_3D = {
    updateBuild: updateBuild,
    setViewMode: setViewMode,
    replay: replay,
    focusPart: focusPart
  };

  if (window.__KKULTEM_PENDING_3D__) {
    updateBuild(window.__KKULTEM_PENDING_3D__);
  }
})();
