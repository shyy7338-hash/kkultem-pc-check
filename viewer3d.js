import * as THREE from './vendor/three.module.min.js';

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(t) {
  const u = clamp01(t);
  return 1 - Math.pow(1 - u, 3);
}

function roundedRectShape(w, h, r) {
  const s = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  const rad = Math.min(r, hw, hh);
  s.moveTo(-hw + rad, -hh);
  s.lineTo(hw - rad, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + rad);
  s.lineTo(hw, hh - rad);
  s.quadraticCurveTo(hw, hh, hw - rad, hh);
  s.lineTo(-hw + rad, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - rad);
  s.lineTo(-hw, -hh + rad);
  s.quadraticCurveTo(-hw, -hh, -hw + rad, -hh);
  return s;
}

function createStudioEnv(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x0b1522);

  const addPanel = (color, intensity, pos, rot, sx, sy) => {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
      side: THREE.DoubleSide
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(sx, sy), mat);
    m.position.set(...pos);
    m.rotation.set(...rot);
    envScene.add(m);
  };

  addPanel(0xe2f1ff, 3.8, [0, 7.5, 1.5], [Math.PI / 2, 0, 0], 10, 7);
  addPanel(0x2dd4bf, 3.6, [-7, 2.5, 3], [0, Math.PI / 2.2, 0], 5, 7);
  addPanel(0xfff4e0, 2.8, [7, 2.4, 2.8], [0, -Math.PI / 2.2, 0], 5, 7);
  addPanel(0x67e8f9, 2.4, [0, 4.0, -7], [0.35, 0, 0], 9, 4);

  const rt = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  envScene.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose();
    if (obj.material) obj.material.dispose();
  });
  return rt.texture;
}

function createTextures() {
  // 1. Brushed aluminum bump texture
  const brC = document.createElement('canvas');
  brC.width = 256;
  brC.height = 256;
  const brCtx = brC.getContext('2d');
  brCtx.fillStyle = '#888';
  brCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y++) {
    const v = 116 + Math.floor(Math.sin(y * 1.9) * 16 + (Math.sin(y * 13.7) * 0.5 + 0.5) * 26);
    brCtx.fillStyle = `rgb(${v},${v},${v})`;
    brCtx.fillRect(0, y, 256, 1);
  }
  const brushedBump = new THREE.CanvasTexture(brC);
  brushedBump.wrapS = THREE.RepeatWrapping;
  brushedBump.wrapT = THREE.RepeatWrapping;
  brushedBump.repeat.set(2, 2);

  // 2. PCB trace diffuse & subtle emissive map
  const pC = document.createElement('canvas');
  pC.width = 512;
  pC.height = 512;
  const pCtx = pC.getContext('2d');
  pCtx.fillStyle = '#111b27';
  pCtx.fillRect(0, 0, 512, 512);

  const eC = document.createElement('canvas');
  eC.width = 512;
  eC.height = 512;
  const eCtx = eC.getContext('2d');
  eCtx.fillStyle = '#000';
  eCtx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 28; i++) {
    const y0 = 24 + i * 17;
    const accent = i % 4 === 0;
    pCtx.strokeStyle = accent ? '#0f766e' : '#1e2f42';
    pCtx.lineWidth = accent ? 2.2 : 1.4;
    pCtx.beginPath();
    pCtx.moveTo(20, y0);
    pCtx.lineTo(150 + (i % 4) * 28, y0);
    pCtx.lineTo(220 + (i % 3) * 35, y0 + (i % 2 === 0 ? 14 : -14));
    pCtx.lineTo(490, y0 + (i % 2 === 0 ? 14 : -14));
    pCtx.stroke();

    if (accent) {
      eCtx.strokeStyle = '#0d9488';
      eCtx.lineWidth = 1.6;
      eCtx.beginPath();
      eCtx.moveTo(20, y0);
      eCtx.lineTo(150 + (i % 4) * 28, y0);
      eCtx.lineTo(220 + (i % 3) * 35, y0 + (i % 2 === 0 ? 14 : -14));
      eCtx.lineTo(490, y0 + (i % 2 === 0 ? 14 : -14));
      eCtx.stroke();
    }
  }
  for (let i = 0; i < 80; i++) {
    const vx = 28 + ((i * 67) % 456);
    const vy = 28 + ((i * 43) % 456);
    pCtx.fillStyle = '#c9a145';
    pCtx.beginPath();
    pCtx.arc(vx, vy, 2.4, 0, Math.PI * 2);
    pCtx.fill();
  }
  const pcbMap = new THREE.CanvasTexture(pC);
  pcbMap.colorSpace = THREE.SRGBColorSpace;
  const pcbEmissive = new THREE.CanvasTexture(eC);
  pcbEmissive.colorSpace = THREE.SRGBColorSpace;

  // 3. Perforated mesh texture for front airflow panel
  const mC = document.createElement('canvas');
  mC.width = 256;
  mC.height = 256;
  const mCtx = mC.getContext('2d');
  mCtx.fillStyle = '#141c26';
  mCtx.fillRect(0, 0, 256, 256);
  mCtx.fillStyle = '#070b11';
  for (let y = 8; y < 256; y += 16) {
    for (let x = 8; x < 256; x += 16) {
      mCtx.beginPath();
      mCtx.arc(x + ((y / 16) % 2) * 8, y, 4.5, 0, Math.PI * 2);
      mCtx.fill();
    }
  }
  const meshMap = new THREE.CanvasTexture(mC);
  meshMap.colorSpace = THREE.SRGBColorSpace;
  meshMap.wrapS = THREE.RepeatWrapping;
  meshMap.wrapT = THREE.RepeatWrapping;
  meshMap.repeat.set(4, 8);

  return { brushedBump, pcbMap, pcbEmissive, meshMap };
}

function makeSpinFan(radius, accentRing = true) {
  const wrap = new THREE.Group();
  const rotor = new THREE.Group();

  const frame = new THREE.Mesh(
    new THREE.TorusGeometry(radius, radius * 0.11, 10, 28),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.48, metalness: 0.35 })
  );
  wrap.add(frame);

  if (accentRing) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(radius * 0.86, radius * 0.028, 8, 28),
      new THREE.MeshStandardMaterial({
        color: 0x22d3ee,
        emissive: 0x0891b2,
        emissiveIntensity: 0.9,
        roughness: 0.2
      })
    );
    wrap.add(ring);
  }

  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.24, radius * 0.24, radius * 0.16, 18),
    new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.72, roughness: 0.28 })
  );
  hub.rotation.x = Math.PI / 2;
  rotor.add(hub);

  const bladeMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.38, metalness: 0.25 });
  const bladeCount = 7;
  for (let i = 0; i < bladeCount; i++) {
    const pivot = new THREE.Group();
    pivot.rotation.z = (i / bladeCount) * Math.PI * 2;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(radius * 0.16, radius * 0.62, radius * 0.04), bladeMat);
    blade.position.y = radius * 0.46;
    blade.rotation.y = 0.42;
    pivot.add(blade);
    rotor.add(pivot);
  }
  wrap.add(rotor);
  return { wrap, rotor };
}

function disposeObject(obj) {
  obj.traverse((child) => {
    if (child.geometry) child.geometry.dispose();
    if (child.material) {
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      mats.forEach((m) => {
        if (m && m.dispose) m.dispose();
      });
    }
  });
}

class Kkultem3DViewer {
  constructor() {
    this.viewport = document.getElementById('stage3dViewport');
    this.canvas = document.getElementById('stage3dCanvas');
    this.stepsEl = document.getElementById('stage3dSteps');
    this.headingEl = document.getElementById('stage3dHeading');
    if (!this.viewport || !this.canvas || !this.stepsEl) return;

    this.viewMode = 'assemble'; // 'assemble' | 'explode'
    this.focusedIndex = -1;
    this.focusFlash = 0;
    this.buildKey = '';
    this.parts = [];
    this.spinFans = [];
    this.animStart = performance.now();
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.dragging = false;
    this.lastPtr = { x: 0, y: 0 };
    this.rotVel = { x: 0, y: 0 };
    this.baseRadius = 6.9;
    this.orbit = { theta: 0.42, phi: 1.15, radius: 6.9, targetTheta: 0.42, targetPhi: 1.15, targetRadius: 6.9 };
    this.centerY = 0.05;

    try {
      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: true,
        powerPreference: 'high-performance'
      });
    } catch (_err) {
      this.showFallback();
      return;
    }

    if (!this.renderer || !this.renderer.getContext()) {
      this.showFallback();
      return;
    }

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene = new THREE.Scene();
    this.envTex = createStudioEnv(this.renderer);
    this.scene.environment = this.envTex;
    this.tex = createTextures();

    this.camera = new THREE.PerspectiveCamera(34, 16 / 9, 0.1, 60);

    const key = new THREE.DirectionalLight(0xffffff, 2.5);
    key.position.set(4.2, 6.5, 5.2);
    key.castShadow = true;
    this.scene.add(key);

    const rimCyan = new THREE.DirectionalLight(0x2dd4bf, 2.0);
    rimCyan.position.set(-5.0, 3.0, -4.0);
    this.scene.add(rimCyan);

    const fillWarm = new THREE.PointLight(0xffedd5, 1.4, 20);
    fillWarm.position.set(4.5, 1.5, -3.5);
    this.scene.add(fillWarm);

    const frontFill = new THREE.DirectionalLight(0xe2f1ff, 1.35);
    frontFill.position.set(1.2, 2.0, 5.5);
    this.scene.add(frontFill);

    this.scene.add(new THREE.HemisphereLight(0xdbeafe, 0x0b1522, 0.92));

    this.pedestalGroup = new THREE.Group();
    const baseDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(2.35, 2.45, 0.08, 48),
      new THREE.MeshStandardMaterial({ color: 0x0d1928, metalness: 0.65, roughness: 0.42 })
    );
    baseDisc.receiveShadow = true;
    this.pedestalGroup.add(baseDisc);

    const rimGlow = new THREE.Mesh(
      new THREE.TorusGeometry(2.34, 0.018, 8, 64),
      new THREE.MeshStandardMaterial({ color: 0x14b8a6, emissive: 0x0f766e, emissiveIntensity: 0.75, roughness: 0.3 })
    );
    rimGlow.rotation.x = Math.PI / 2;
    rimGlow.position.y = 0.04;
    this.pedestalGroup.add(rimGlow);
    this.scene.add(this.pedestalGroup);

    this.buildGroup = new THREE.Group();
    this.scene.add(this.buildGroup);

    this.bindPointer();
    this.resize();
    if (window.ResizeObserver) {
      this.ro = new ResizeObserver(() => this.resize());
      this.ro.observe(this.viewport);
    } else {
      window.addEventListener('resize', () => this.resize());
    }

    const pending = window.__KKULTEM_PENDING_3D__;
    if (pending) {
      delete window.__KKULTEM_PENDING_3D__;
      this.updateBuild(pending);
    }

    this.startLoop();
  }

  showFallback() {
    this.viewport.classList.add('is-fallback');
    this.canvas.hidden = true;
    const msg = document.createElement('p');
    msg.className = 'stage-3d-fallback';
    msg.textContent = '이 환경에서는 3D 가속이 비활성화되어 아래 표에서 사양과 호환 기준을 바로 확인하실 수 있습니다.';
    this.viewport.appendChild(msg);
    this.stepsEl.innerHTML = '';
  }

  resize() {
    if (!this.renderer) return;
    const rect = this.viewport.getBoundingClientRect();
    const w = Math.max(260, Math.round(rect.width));
    const h = Math.max(200, Math.round(rect.height));
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  bindPointer() {
    this.canvas.addEventListener('pointerdown', (e) => {
      this.dragging = true;
      this.lastPtr = { x: e.clientX, y: e.clientY };
      this.rotVel = { x: 0, y: 0 };
      this.canvas.setPointerCapture(e.pointerId);
    });
    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.dragging) return;
      const dx = e.clientX - this.lastPtr.x;
      const dy = e.clientY - this.lastPtr.y;
      this.lastPtr = { x: e.clientX, y: e.clientY };
      this.orbit.targetTheta -= dx * 0.0085;
      this.orbit.targetPhi = Math.max(0.45, Math.min(1.48, this.orbit.targetPhi - dy * 0.007));
      this.rotVel.x = -dx * 0.0025;
      this.rotVel.y = -dy * 0.002;
    });
    const endDrag = () => {
      this.dragging = false;
    };
    this.canvas.addEventListener('pointerup', endDrag);
    this.canvas.addEventListener('pointercancel', endDrag);
  }

  updateBuild(cfg) {
    if (!this.renderer) return;
    const norm = {
      onlyMacMini: Boolean(cfg.onlyMacMini),
      cpuIdx: Number(cfg.cpuIdx) || 1,
      gpuIdx: Number(cfg.gpuIdx) || 0,
      ramGb: Number(cfg.ramGb) || 16,
      ssdIdx: Number(cfg.ssdIdx) || 1,
      recWatt: Number(cfg.recWatt) || 500,
      pcie5: Boolean(cfg.pcie5)
    };
    const key = norm.onlyMacMini
      ? 'mac-m4'
      : `pc-${norm.cpuIdx >= 4 ? 'aio' : 'air'}-${norm.gpuIdx === 0 ? 0 : norm.gpuIdx <= 2 ? 2 : norm.gpuIdx <= 4 ? 3 : 4}-${norm.ramGb >= 32 ? 32 : 16}-${norm.recWatt >= 900 ? 1000 : norm.recWatt}`;

    this.cfg = norm;
    if (this.headingEl) {
      this.headingEl.textContent = norm.onlyMacMini
        ? '맥미니 M4 + 외장 NVMe 3D 실물 배치'
        : '선택 사양 기반 조립PC 3D 실시간 조립';
    }

    if (key === this.buildKey) return;
    this.buildKey = key;

    this.clearBuild();
    if (norm.onlyMacMini) {
      this.buildMacMini();
      this.pedestalGroup.position.y = -0.60;
      this.centerY = 0.08;
      this.baseRadius = 5.4;
      this.orbit.targetTheta = 0.56;
      this.orbit.targetPhi = 1.02;
      this.orbit.targetRadius = this.viewMode === 'explode' ? 6.2 : 5.4;
    } else {
      this.buildCustomPc(norm);
      this.pedestalGroup.position.y = -1.92;
      this.centerY = -0.02;
      this.baseRadius = 6.9;
      this.orbit.targetTheta = 0.42;
      this.orbit.targetPhi = 1.12;
      this.orbit.targetRadius = this.viewMode === 'explode' ? 7.9 : 6.9;
    }

    this.focusedIndex = -1;
    this.renderStepButtons();
    this.replay();
  }

  clearBuild() {
    while (this.buildGroup.children.length > 0) {
      const child = this.buildGroup.children[0];
      this.buildGroup.remove(child);
      disposeObject(child);
    }
    this.parts = [];
    this.spinFans = [];
    this.macSsdLid = null;
  }

  registerPart(key, label, meshGroup, enterOffset, explodeOffset, viewAngles) {
    meshGroup.traverse((c) => {
      if (c.isMesh && c.material && c.material.emissive) {
        c.userData.origEmissive = c.material.emissive.getHex();
        c.userData.origEmissiveIntensity = c.material.emissiveIntensity || 0;
      }
    });
    this.buildGroup.add(meshGroup);
    this.parts.push({
      key,
      label,
      group: meshGroup,
      basePos: meshGroup.position.clone(),
      enterOffset: new THREE.Vector3(...enterOffset),
      explodeOffset: new THREE.Vector3(...explodeOffset),
      viewAngles
    });
  }

  buildMacMini() {
    // 1. M4 Aluminum Unibody
    const m4 = new THREE.Group();
    const silverMat = new THREE.MeshStandardMaterial({
      color: 0xdbe3ec,
      metalness: 0.88,
      roughness: 0.22,
      bumpMap: this.tex.brushedBump,
      bumpScale: 0.004
    });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.55, metalness: 0.25 });

    const bodyShape = roundedRectShape(2.1, 2.1, 0.28);
    const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
      depth: 0.72,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.04,
      bevelSegments: 4
    });
    bodyGeo.rotateX(-Math.PI / 2);
    const body = new THREE.Mesh(bodyGeo, silverMat);
    body.castShadow = true;
    m4.add(body);

    // Bottom thermal intake base pedestal
    const baseFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.82, 0.09, 36), darkMat);
    baseFoot.position.y = -0.04;
    m4.add(baseFoot);

    // Front USB-C x2, audio jack, subtle white power LED (+Z)
    [-0.22, 0.0].forEach((px) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 0.04), darkMat);
      p.position.set(px, 0.22, 1.07);
      m4.add(p);
    });
    const audio = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.04, 14), darkMat);
    audio.rotation.x = Math.PI / 2;
    audio.position.set(0.24, 0.22, 1.07);
    m4.add(audio);

    const powerLed = new THREE.Mesh(
      new THREE.SphereGeometry(0.025, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xe2e8f0, emissiveIntensity: 1.4 })
    );
    powerLed.position.set(0.72, 0.14, 1.08);
    m4.add(powerLed);

    // Rear I/O strip (-Z)
    const rearBar = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.24, 0.04), darkMat);
    rearBar.position.set(0, 0.24, -1.07);
    m4.add(rearBar);

    const acPort = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.06), new THREE.MeshStandardMaterial({ color: 0x090d14, roughness: 0.7 }));
    acPort.position.set(-0.48, 0.24, -1.08);
    m4.add(acPort);

    [-0.14, 0.06, 0.26, 0.48].forEach((rx) => {
      const port = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.07, 0.05),
        new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.3 })
      );
      port.position.set(rx, 0.24, -1.08);
      m4.add(port);
    });

    m4.position.set(-0.22, -0.06, 0);

    // 2. Under-chassis M4 Docking Hub + Internal M.2 SSD bay
    const dock = new THREE.Group();
    const dockMat = new THREE.MeshStandardMaterial({
      color: 0x475569,
      metalness: 0.84,
      roughness: 0.28,
      bumpMap: this.tex.brushedBump,
      bumpScale: 0.005
    });
    const dockShape = roundedRectShape(2.14, 2.14, 0.28);
    const dockGeo = new THREE.ExtrudeGeometry(dockShape, {
      depth: 0.30,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.03,
      bevelSegments: 3
    });
    dockGeo.rotateX(-Math.PI / 2);
    const dockBody = new THREE.Mesh(dockGeo, dockMat);
    dockBody.castShadow = true;
    dock.add(dockBody);

    const cradleRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.84, 0.035, 10, 40),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 })
    );
    cradleRing.rotation.x = Math.PI / 2;
    cradleRing.position.y = 0.32;
    dock.add(cradleRing);

    // Front hub ports (+Z)
    [-0.65, -0.35].forEach((fx) => {
      const usba = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.08, 0.04), darkMat);
      usba.position.set(fx, 0.16, 1.09);
      dock.add(usba);
    });
    const sdSlot = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.035, 0.04), darkMat);
    sdSlot.position.set(0.28, 0.16, 1.09);
    dock.add(sdSlot);

    // Internal M.2 SSD strip nested inside dock top bay
    const dockNvme = new THREE.Mesh(
      new THREE.BoxGeometry(0.96, 0.04, 0.30),
      new THREE.MeshStandardMaterial({ map: this.tex.pcbMap, emissiveMap: this.tex.pcbEmissive, emissive: 0x14b8a6, emissiveIntensity: 0.8 })
    );
    dockNvme.position.set(0, 0.31, 0.25);
    dock.add(dockNvme);

    dock.position.set(-0.22, -0.50, 0);

    // 3. 40Gbps External NVMe SSD Enclosure (right side of Mac Mini)
    const extSsd = new THREE.Group();
    const ssdLower = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.14, 1.24),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.85, roughness: 0.28 })
    );
    ssdLower.castShadow = true;
    extSsd.add(ssdLower);

    const ssdPcb = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.04, 0.96),
      new THREE.MeshStandardMaterial({ map: this.tex.pcbMap, emissiveMap: this.tex.pcbEmissive, emissive: 0x14b8a6, emissiveIntensity: 0.95 })
    );
    ssdPcb.position.y = 0.09;
    extSsd.add(ssdPcb);

    const ssdLid = new THREE.Group();
    const lidPlate = new THREE.Mesh(
      new THREE.BoxGeometry(0.66, 0.08, 1.22),
      new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.88, roughness: 0.22, bumpMap: this.tex.brushedBump, bumpScale: 0.006 })
    );
    ssdLid.add(lidPlate);
    for (let r = 0; r < 5; r++) {
      const fin = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, 0.045, 1.10),
        new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.9, roughness: 0.2 })
      );
      fin.position.set(-0.22 + r * 0.11, 0.055, 0);
      ssdLid.add(fin);
    }
    ssdLid.position.y = 0.14;
    this.macSsdLid = ssdLid;
    extSsd.add(ssdLid);
    extSsd.position.set(1.52, -0.34, 0.18);

    // 4. Thunderbolt 4 40Gbps Cable linking rear Mac Mini TB4 port to External SSD
    const cableGrp = new THREE.Group();
    const cablePts = [
      new THREE.Vector3(0.26, 0.18, -1.09),
      new THREE.Vector3(0.32, 0.18, -1.52),
      new THREE.Vector3(1.18, -0.05, -1.40),
      new THREE.Vector3(1.52, -0.28, -0.92),
      new THREE.Vector3(1.52, -0.30, -0.44)
    ];
    const cableCurve = new THREE.CatmullRomCurve3(cablePts);
    const cableTube = new THREE.Mesh(
      new THREE.TubeGeometry(cableCurve, 32, 0.036, 10, false),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65, metalness: 0.2 })
    );
    cableGrp.add(cableTube);

    const plugMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.22 });
    const plugA = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.09, 0.20), plugMat);
    plugA.position.set(0.26, 0.18, -1.17);
    const plugB = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.09, 0.20), plugMat);
    plugB.position.set(1.52, -0.30, -0.52);
    cableGrp.add(plugA, plugB);

    this.registerPart('dock', 'M4 일체형 도킹', dock, [0, -1.6, 0], [0, -0.65, 0], { theta: 0.45, phi: 1.05 });
    this.registerPart('macmini', '맥미니 M4 본체', m4, [0, 2.2, 0], [0, 0.85, 0], { theta: 0.56, phi: 1.0 });
    this.registerPart('extssd', '40Gbps 외장 SSD', extSsd, [2.0, 0.8, 0.5], [0.95, 0.15, 0.35], { theta: 0.88, phi: 0.95 });
    this.registerPart('tb4cable', '썬더볼트 4 케이블', cableGrp, [0, 1.4, -2.0], [0, 0.35, -0.8], { theta: 2.35, phi: 0.98 });
  }

  buildCustomPc(cfg) {
    const steelDark = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.72, roughness: 0.36 });
    const steelMid = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.78, roughness: 0.3 });
    const shroudMat = new THREE.MeshStandardMaterial({ color: 0x131c29, metalness: 0.6, roughness: 0.42 });

    // 1. Mid-Tower Case Chassis (open +Z side faces viewer)
    const chassis = new THREE.Group();

    const addBar = (w, h, d, x, y, z, mat = steelDark) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      m.castShadow = true;
      m.receiveShadow = true;
      chassis.add(m);
      return m;
    };

    // Top, Bottom, Rear wall, Motherboard Spine
    addBar(3.48, 0.08, 1.80, 0, 1.72, 0);
    addBar(3.48, 0.08, 1.80, 0, -1.72, 0);
    addBar(0.08, 3.44, 1.80, -1.70, 0, 0);
    addBar(3.36, 3.36, 0.06, -0.02, 0, -0.84, shroudMat);

    // Subtle case feet
    [
      [-1.35, -1.80, -0.68],
      [1.35, -1.80, -0.68],
      [-1.35, -1.80, 0.68],
      [1.35, -1.80, 0.68]
    ].forEach((p) => addBar(0.28, 0.14, 0.24, p[0], p[1], p[2], steelMid));

    // Front PSU shroud section (leaves rear x < -0.25 visible for PSU!)
    addBar(1.88, 0.05, 1.72, 0.74, -1.04, 0, shroudMat);
    addBar(1.88, 0.66, 0.05, 0.74, -1.36, 0.84, shroudMat);

    // Front perforated mesh bezel + 3 front 120mm intake fans (+X)
    const frontMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 3.38, 1.76),
      new THREE.MeshStandardMaterial({ map: this.tex.meshMap, roughness: 0.55, metalness: 0.45 })
    );
    frontMesh.position.set(1.70, 0, 0);
    chassis.add(frontMesh);

    [-0.64, 0.26, 1.14].forEach((fy) => {
      const f = makeSpinFan(0.38, true);
      f.wrap.rotation.y = Math.PI / 2;
      f.wrap.position.set(1.56, fy, 0.0);
      chassis.add(f.wrap);
      this.spinFans.push(f.rotor);
    });

    // Rear 120mm exhaust fan (-X)
    const rearFan = makeSpinFan(0.36, false);
    rearFan.wrap.rotation.y = Math.PI / 2;
    rearFan.wrap.position.set(-1.60, 0.82, -0.08);
    chassis.add(rearFan.wrap);
    this.spinFans.push(rearFan.rotor);

    // 2. ATX Motherboard
    const mobo = new THREE.Group();
    const pcb = new THREE.Mesh(
      new THREE.BoxGeometry(1.94, 2.38, 0.045),
      new THREE.MeshStandardMaterial({
        map: this.tex.pcbMap,
        emissiveMap: this.tex.pcbEmissive,
        emissive: 0x0d9488,
        emissiveIntensity: 0.7,
        roughness: 0.45,
        metalness: 0.2
      })
    );
    mobo.add(pcb);

    // VRM & I/O heatsinks
    const vrmLeft = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.96, 0.18),
      new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.86, roughness: 0.24, bumpMap: this.tex.brushedBump, bumpScale: 0.005 })
    );
    vrmLeft.position.set(-0.78, 0.48, 0.11);
    mobo.add(vrmLeft);

    const vrmTop = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.18, 0.16),
      new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.86, roughness: 0.24 })
    );
    vrmTop.position.set(-0.22, 0.98, 0.10);
    mobo.add(vrmTop);

    const pchPlate = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.46, 0.09),
      new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.84, roughness: 0.28 })
    );
    pchPlate.position.set(0.46, -0.68, 0.06);
    mobo.add(pchPlate);

    // CPU Socket retention plate
    const socket = new THREE.Mesh(
      new THREE.BoxGeometry(0.44, 0.44, 0.04),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.2 })
    );
    socket.position.set(-0.18, 0.44, 0.04);
    mobo.add(socket);

    // 4 DIMM Slots
    [0.24, 0.34, 0.44, 0.54].forEach((dx) => {
      const slot = new THREE.Mesh(
        new THREE.BoxGeometry(0.055, 0.82, 0.05),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 })
      );
      slot.position.set(dx, 0.44, 0.045);
      mobo.add(slot);
    });

    // Steel-reinforced PCIe x16 Primary Slot
    const pcieSlot = new THREE.Mesh(
      new THREE.BoxGeometry(0.84, 0.075, 0.075),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.92, roughness: 0.18 })
    );
    pcieSlot.position.set(-0.34, -0.44, 0.06);
    mobo.add(pcieSlot);

    mobo.position.set(-0.32, 0.22, -0.62);

    // 3. CPU + Air Tower or 360mm AIO Liquid Cooler
    const cpuCooler = new THREE.Group();
    const cpuIhs = new THREE.Mesh(
      new THREE.BoxGeometry(0.34, 0.34, 0.05),
      new THREE.MeshStandardMaterial({ color: 0xd9e2ec, metalness: 0.94, roughness: 0.16, bumpMap: this.tex.brushedBump, bumpScale: 0.003 })
    );
    cpuIhs.position.set(-0.50, 0.66, -0.55);
    cpuCooler.add(cpuIhs);

    const isAio = cfg.cpuIdx >= 4;
    if (isAio) {
      // Cylindrical pump block with glowing cyan trim
      const pump = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.24, 0.20, 28),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.82, roughness: 0.25 })
      );
      pump.rotation.x = Math.PI / 2;
      pump.position.set(-0.50, 0.66, -0.42);
      cpuCooler.add(pump);

      const pumpRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.18, 0.022, 8, 28),
        new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x06b6d4, emissiveIntensity: 1.1 })
      );
      pumpRing.position.set(-0.50, 0.66, -0.31);
      cpuCooler.add(pumpRing);

      // Top 360mm Radiator + 3 spinning fans
      const rad = new THREE.Mesh(
        new THREE.BoxGeometry(2.38, 0.16, 0.80),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.78, roughness: 0.34 })
      );
      rad.position.set(0.06, 1.56, -0.04);
      cpuCooler.add(rad);

      [-0.72, 0.06, 0.84].forEach((rx) => {
        const tf = makeSpinFan(0.35, true);
        tf.wrap.rotation.x = Math.PI / 2;
        tf.wrap.position.set(rx, 1.44, -0.04);
        cpuCooler.add(tf.wrap);
        this.spinFans.push(tf.rotor);
      });

      // Twin curved braided coolant hoses
      [-0.06, 0.06].forEach((dz) => {
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.30, 0.66 + dz * 0.6, -0.38),
          new THREE.Vector3(0.25, 0.88, -0.18 + dz),
          new THREE.Vector3(0.82, 1.24, -0.08 + dz),
          new THREE.Vector3(1.06, 1.48, -0.04 + dz)
        ]);
        const hose = new THREE.Mesh(
          new THREE.TubeGeometry(curve, 24, 0.042, 10, false),
          new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.72, metalness: 0.18 })
        );
        cpuCooler.add(hose);
      });
    } else {
      // Stacked aluminum fin tower air cooler + copper heatpipes + fan
      const finMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.24 });
      for (let f = 0; f < 10; f++) {
        const plate = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.024, 0.48), finMat);
        plate.position.set(-0.50, 0.36 + f * 0.064, -0.22);
        cpuCooler.add(plate);
      }
      const cuMat = new THREE.MeshStandardMaterial({ color: 0xd97736, metalness: 0.92, roughness: 0.2 });
      [-0.14, 0.14].forEach((pz) => {
        const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.72, 10), cuMat);
        pipe.position.set(-0.50, 0.68, -0.22 + pz);
        cpuCooler.add(pipe);
      });
      const towerFan = makeSpinFan(0.28, false);
      towerFan.wrap.rotation.y = Math.PI / 2;
      towerFan.wrap.position.set(-0.22, 0.66, -0.22);
      cpuCooler.add(towerFan.wrap);
      this.spinFans.push(towerFan.rotor);
    }

    // 4. Dual-Channel RAM x2 (Slots 2 & 4)
    const ramGroup = new THREE.Group();
    const isRgbRam = cfg.ramGb >= 32;
    const ramBodyMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.85, roughness: 0.24 });
    [0.02, 0.22].forEach((rx) => {
      const stick = new THREE.Group();
      const spreader = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.78, 0.24), ramBodyMat);
      stick.add(spreader);
      if (isRgbRam) {
        const glowBar = new THREE.Mesh(
          new THREE.BoxGeometry(0.044, 0.76, 0.036),
          new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x06b6d4, emissiveIntensity: 1.0 })
        );
        glowBar.position.z = 0.125;
        stick.add(glowBar);
      }
      stick.position.set(rx, 0.66, -0.44);
      ramGroup.add(stick);
    });

    // 5. M.2 NVMe SSD in Slot 1
    const ssdGroup = new THREE.Group();
    const nvmePcb = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.16, 0.025),
      new THREE.MeshStandardMaterial({ map: this.tex.pcbMap, emissiveMap: this.tex.pcbEmissive, emissive: 0x14b8a6, emissiveIntensity: 0.9 })
    );
    ssdGroup.add(nvmePcb);
    const nvmeSink = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.14, 0.055),
      new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.88, roughness: 0.22, bumpMap: this.tex.brushedBump, bumpScale: 0.005 })
    );
    nvmeSink.position.z = 0.04;
    ssdGroup.add(nvmeSink);
    ssdGroup.position.set(-0.42, 0.04, -0.55);

    // 6. ATX 3.1 Full-Modular PSU + Braided Cables
    const psuGroup = new THREE.Group();
    const psuLen = cfg.recWatt >= 900 ? 1.26 : 1.08;
    const psuBox = new THREE.Mesh(
      new THREE.BoxGeometry(psuLen, 0.56, 0.94),
      new THREE.MeshStandardMaterial({ color: 0x1a2433, metalness: 0.82, roughness: 0.3, bumpMap: this.tex.brushedBump, bumpScale: 0.004 })
    );
    psuBox.position.set(-1.02, -1.36, -0.14);
    psuGroup.add(psuBox);

    const psuStripe = new THREE.Mesh(
      new THREE.BoxGeometry(psuLen * 0.72, 0.12, 0.02),
      new THREE.MeshStandardMaterial({
        color: cfg.recWatt >= 900 ? 0xf59e0b : 0x14b8a6,
        emissive: cfg.recWatt >= 900 ? 0xb45309 : 0x0f766e,
        emissiveIntensity: 0.65
      })
    );
    psuStripe.position.set(-1.02, -1.36, 0.34);
    psuGroup.add(psuStripe);

    // 24-pin motherboard braided power cable
    const cableMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.75, metalness: 0.2 });
    const atx24Curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.46, -1.26, -0.34),
      new THREE.Vector3(0.45, -1.22, -0.38),
      new THREE.Vector3(0.72, -0.50, -0.46),
      new THREE.Vector3(0.46, 0.50, -0.52)
    ]);
    psuGroup.add(new THREE.Mesh(new THREE.TubeGeometry(atx24Curve, 28, 0.046, 10, false), cableMat));

    if (cfg.gpuIdx >= 1) {
      const gpuXEnd = cfg.gpuIdx <= 2 ? -0.32 : cfg.gpuIdx <= 4 ? 0.12 : 0.32;
      const pcieCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.46, -1.24, 0.06),
        new THREE.Vector3(0.18, -1.04, 0.36),
        new THREE.Vector3(gpuXEnd, -0.62, 0.34),
        new THREE.Vector3(gpuXEnd, -0.34, 0.12)
      ]);
      const gpuCableMat = cfg.pcie5
        ? new THREE.MeshStandardMaterial({ color: 0x0d9488, emissive: 0x0f766e, emissiveIntensity: 0.25, roughness: 0.5 })
        : cableMat;
      psuGroup.add(new THREE.Mesh(new THREE.TubeGeometry(pcieCurve, 26, 0.036, 10, false), gpuCableMat));
    }

    // 7. Discrete Graphics Card (scaled by gpuIdx)
    const gpuGroup = new THREE.Group();
    if (cfg.gpuIdx >= 1) {
      const isTriple = cfg.gpuIdx >= 3;
      const isFlagship = cfg.gpuIdx >= 5;
      const gpuLen = !isTriple ? 1.48 : isFlagship ? 2.38 : 2.04;
      const gpuThick = !isTriple ? 0.26 : isFlagship ? 0.44 : 0.34;
      const gpuDepth = isFlagship ? 0.78 : 0.68;
      const centerX = -1.58 + gpuLen / 2;

      const shroud = new THREE.Mesh(
        new THREE.BoxGeometry(gpuLen, gpuThick, gpuDepth),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.84, roughness: 0.28 })
      );
      shroud.castShadow = true;
      gpuGroup.add(shroud);

      // Brushed metal backplate
      const backplate = new THREE.Mesh(
        new THREE.BoxGeometry(gpuLen - 0.04, 0.032, gpuDepth + 0.01),
        new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.9, roughness: 0.22, bumpMap: this.tex.brushedBump, bumpScale: 0.005 })
      );
      backplate.position.y = gpuThick / 2 + 0.014;
      gpuGroup.add(backplate);

      // Exposed aluminum cooling fin stack + cyan accent strip along viewer side (+Z)
      const fins = new THREE.Mesh(
        new THREE.BoxGeometry(gpuLen - 0.22, gpuThick * 0.62, 0.05),
        new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.22 })
      );
      fins.position.z = gpuDepth / 2 + 0.01;
      gpuGroup.add(fins);

      const accentBar = new THREE.Mesh(
        new THREE.BoxGeometry(gpuLen * 0.45, 0.035, 0.025),
        new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x0891b2, emissiveIntensity: 1.0 })
      );
      accentBar.position.set(gpuLen * 0.14, gpuThick * 0.26, gpuDepth / 2 + 0.022);
      gpuGroup.add(accentBar);

      // Bottom spinning GPU fans (2 or 3 fans facing downward)
      const fanCount = isTriple ? 3 : 2;
      const fanR = isFlagship ? 0.27 : 0.23;
      for (let i = 0; i < fanCount; i++) {
        const fx = -gpuLen * 0.34 + (i / (fanCount - 1)) * (gpuLen * 0.68);
        const gf = makeSpinFan(fanR, false);
        gf.wrap.rotation.x = Math.PI / 2;
        gf.wrap.position.set(fx, -gpuThick / 2 - 0.01, 0);
        gpuGroup.add(gf.wrap);
        this.spinFans.push(gf.rotor);
      }

      gpuGroup.position.set(centerX, -0.22 - gpuThick / 2 + 0.08, -0.18);
    }

    this.registerPart('chassis', '미들타워 케이스', chassis, [0, -2.0, 0], [0, 0, -0.55], { theta: 0.42, phi: 1.15 });
    this.registerPart('mobo', 'ATX 메인보드', mobo, [0, 0, 2.2], [0, 0, 0.35], { theta: 0.28, phi: 1.12 });
    this.registerPart('cooler', cfg.cpuIdx >= 4 ? 'CPU + 360 수랭' : 'CPU + 공랭 쿨러', cpuCooler, [0, 2.0, 1.2], [0, 0.65, 0.55], { theta: 0.52, phi: 0.96 });
    this.registerPart('ram', `DDR5 ${cfg.ramGb}GB 2장`, ramGroup, [0, 0.4, 2.2], [0, 0.1, 0.95], { theta: 0.24, phi: 1.08 });
    this.registerPart('ssd', 'M.2 NVMe SSD', ssdGroup, [0, 0.2, 2.2], [0, 0, 1.15], { theta: 0.36, phi: 1.15 });
    this.registerPart('psu', `정격 ${cfg.recWatt}W 파워`, psuGroup, [-2.2, -0.2, 0.8], [-0.85, -0.2, 0.5], { theta: 0.65, phi: 1.25 });
    if (cfg.gpuIdx >= 1) {
      this.registerPart('gpu', cfg.gpuIdx >= 3 ? '3팬 그래픽카드' : '2팬 그래픽카드', gpuGroup, [0, 0, 2.6], [0.25, -0.1, 1.45], { theta: 0.48, phi: 1.22 });
    } else {
      const igpuGroup = new THREE.Group();
      this.registerPart('gpu', '내장 그래픽 사용', igpuGroup, [0, 0, 0], [0, 0, 0], { theta: 0.42, phi: 1.15 });
    }
  }

  renderStepButtons() {
    this.stepsEl.innerHTML = '';
    this.parts.forEach((p, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'stage-step-btn';
      btn.textContent = `${idx + 1}. ${p.label}`;
      btn.addEventListener('click', () => this.focusPart(idx));
      this.stepsEl.appendChild(btn);
    });
  }

  setViewMode(mode) {
    this.viewMode = mode === 'explode' ? 'explode' : 'assemble';
    const base = this.baseRadius || 6.9;
    this.orbit.targetRadius = this.viewMode === 'explode' ? base + 0.95 : base;
    this.focusedIndex = -1;
  }

  replay() {
    this.animStart = performance.now();
    this.focusedIndex = -1;
  }

  focusPart(index) {
    const p = this.parts[index];
    if (!p) return;
    this.focusedIndex = index;
    this.focusFlash = performance.now();
    if (p.viewAngles) {
      this.orbit.targetTheta = p.viewAngles.theta;
      this.orbit.targetPhi = p.viewAngles.phi;
    }
    Array.from(this.stepsEl.children).forEach((el, i) => {
      el.classList.toggle('is-active', i === index);
    });
  }

  startLoop() {
    const step = (now) => {
      this.rafId = requestAnimationFrame(step);
      if (!this.renderer) return;

      // Inertial orbit damping
      if (!this.dragging) {
        this.orbit.targetTheta += this.rotVel.x;
        this.orbit.targetPhi = Math.max(0.45, Math.min(1.48, this.orbit.targetPhi + this.rotVel.y));
        this.rotVel.x *= 0.92;
        this.rotVel.y *= 0.92;
        if (this.viewMode === 'assemble' && !this.reducedMotion && performance.now() - this.focusFlash > 3500) {
          this.orbit.targetTheta += 0.0018;
        }
      }

      this.orbit.theta += (this.orbit.targetTheta - this.orbit.theta) * 0.12;
      this.orbit.phi += (this.orbit.targetPhi - this.orbit.phi) * 0.12;
      this.orbit.radius += (this.orbit.targetRadius - this.orbit.radius) * 0.12;

      const sinPhi = Math.sin(this.orbit.phi);
      this.camera.position.set(
        this.orbit.radius * sinPhi * Math.sin(this.orbit.theta),
        this.centerY + this.orbit.radius * Math.cos(this.orbit.phi),
        this.orbit.radius * sinPhi * Math.cos(this.orbit.theta)
      );
      this.camera.lookAt(0, this.centerY, 0);

      // Animate fans
      if (!this.reducedMotion) {
        this.spinFans.forEach((rotor) => {
          rotor.rotation.z -= 0.075;
        });
      }

      // Sequential part assembly + explode offsets
      const elapsedSec = (now - this.animStart) / 1000;
      const stepBtns = this.stepsEl.children;
      const explodeMix = this.viewMode === 'explode' ? 1 : 0;

      this.parts.forEach((p, idx) => {
        const delay = idx * 0.30;
        const rawT = this.reducedMotion ? 1 : clamp01((elapsedSec - delay) / 0.52);
        const snap = easeOutCubic(rawT);

        const enterX = p.enterOffset.x * (1 - snap);
        const enterY = p.enterOffset.y * (1 - snap);
        const enterZ = p.enterOffset.z * (1 - snap);

        const targetExX = explodeMix ? p.explodeOffset.x * snap : 0;
        const targetExY = explodeMix ? p.explodeOffset.y * snap : 0;
        const targetExZ = explodeMix ? p.explodeOffset.z * snap : 0;

        if (!p.curEx) p.curEx = new THREE.Vector3();
        p.curEx.x += (targetExX - p.curEx.x) * (this.reducedMotion ? 1 : 0.14);
        p.curEx.y += (targetExY - p.curEx.y) * (this.reducedMotion ? 1 : 0.14);
        p.curEx.z += (targetExZ - p.curEx.z) * (this.reducedMotion ? 1 : 0.14);

        p.group.position.set(
          p.basePos.x + enterX + p.curEx.x,
          p.basePos.y + enterY + p.curEx.y,
          p.basePos.z + enterZ + p.curEx.z
        );
        p.group.visible = rawT > 0.01;

        if (stepBtns[idx] && this.focusedIndex === -1) {
          stepBtns[idx].classList.toggle('is-active', rawT >= 0.05 && rawT < 1);
          stepBtns[idx].classList.toggle('is-done', rawT >= 1);
        } else if (stepBtns[idx]) {
          stepBtns[idx].classList.toggle('is-done', true);
        }

        // Highlight pulse on focused part
        const isFocused = idx === this.focusedIndex && now - this.focusFlash < 1800;
        p.group.traverse((c) => {
          if (c.isMesh && c.material && c.material.emissive && c.userData.origEmissive !== undefined) {
            if (isFocused) {
              c.material.emissive.setHex(0x14b8a6);
              c.material.emissiveIntensity = 0.45 + 0.25 * Math.sin(now * 0.01);
            } else {
              c.material.emissive.setHex(c.userData.origEmissive);
              c.material.emissiveIntensity = c.userData.origEmissiveIntensity;
            }
          }
        });
      });

      if (this.macSsdLid) {
        const targetLidY = explodeMix ? 0.48 : 0.14;
        this.macSsdLid.position.y += (targetLidY - this.macSsdLid.position.y) * (this.reducedMotion ? 1 : 0.14);
      }

      this.renderer.render(this.scene, this.camera);
    };
    this.rafId = requestAnimationFrame(step);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.KKULTEM_3D = new Kkultem3DViewer();
});
