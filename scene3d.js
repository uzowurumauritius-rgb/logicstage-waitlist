import * as THREE from "./assets/vendor/three.module.min.js";

/**
 * LogicStage Waitlist — Real-Time PBR Metallic & Obsidian 3D Sculptures
 * Renders the 6 floating chrome/obsidian studio objects inspired by Waitlyst 2.0:
 *   1. Top-Left     : Ribbed Obsidian-Chrome Sphere
 *   2. Mid-Left     : Rounded Hollow Mirror-Chrome Cube
 *   3. Bottom-Left  : 8-Spoke Brushed Dark-Metal Starburst
 *   4. Top-Right    : Sculpted Brushed-Metal Lightning Bolt
 *   5. Mid-Right    : Faceted Dark Obsidian Prism Shard
 *   6. Bottom-Right : Glossy Liquid-Chrome Twisted Torus Knot
 */

const initStarDust = () => {
  const canvas = document.getElementById("dust-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const stars = Array.from({ length: 75 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 0.5 + Math.random() * 1.15,
    a: 0.12 + Math.random() * 0.42,
    vy: 0.000018 + Math.random() * 0.00003,
    phase: Math.random() * Math.PI * 2,
  }));

  const resize = () => {
    canvas.width = window.innerWidth * Math.min(window.devicePixelRatio, 2);
    canvas.height = window.innerHeight * Math.min(window.devicePixelRatio, 2);
  };
  resize();
  window.addEventListener("resize", resize);

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const draw = (t) => {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    for (const s of stars) {
      if (!reduced) {
        s.y -= s.vy;
        if (s.y < 0) s.y = 1;
      }
      const twinkle = 0.65 + 0.35 * Math.sin(t * 0.0014 + s.phase);
      ctx.fillStyle = `rgba(226, 232, 240, ${s.a * twinkle})`;
      ctx.beginPath();
      ctx.arc(s.x * w, s.y * h, s.r * (w / 1440), 0, Math.PI * 2);
      ctx.fill();
    }
    if (!reduced) requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
};

/**
 * Procedural high-contrast studio softbox HDRI equirectangular reflection texture.
 * High-contrast dark-studio + sharp white softbox strips create true cinema chrome reflections.
 */
const createStudioEnvMap = (renderer) => {
  const w = 1024;
  const h = 512;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");

  // Pure studio dark base
  const base = ctx.createLinearGradient(0, 0, 0, h);
  base.addColorStop(0, "#050608");
  base.addColorStop(0.45, "#0d0f15");
  base.addColorStop(0.55, "#040507");
  base.addColorStop(1, "#090b10");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);

  // Overhead primary crisp white studio softbox strip
  const box1 = ctx.createLinearGradient(0, 48, 0, 155);
  box1.addColorStop(0, "rgba(255,255,255,0)");
  box1.addColorStop(0.35, "rgba(255,255,255,0.96)");
  box1.addColorStop(0.65, "rgba(241,245,249,0.98)");
  box1.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = box1;
  ctx.fillRect(60, 48, 420, 108);

  // Secondary cool silver rim softbox
  const box2 = ctx.createLinearGradient(560, 100, 960, 260);
  box2.addColorStop(0, "rgba(226,232,240,0)");
  box2.addColorStop(0.5, "rgba(248,250,252,0.92)");
  box2.addColorStop(1, "rgba(186,230,253,0)");
  ctx.fillStyle = box2;
  ctx.fillRect(540, 110, 420, 120);

  // Lower bounce light strip (gives liquid-chrome belly reflections!)
  const box3 = ctx.createLinearGradient(0, 320, 0, 430);
  box3.addColorStop(0, "rgba(255,255,255,0)");
  box3.addColorStop(0.5, "rgba(203,213,225,0.75)");
  box3.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = box3;
  ctx.fillRect(140, 320, 740, 110);

  // Subtle LogicStage brand accents: whisper of Spotlight Gold & Electric Cyan rim glints
  const goldRim = ctx.createRadialGradient(250, 240, 10, 250, 240, 110);
  goldRim.addColorStop(0, "rgba(250,204,21,0.34)");
  goldRim.addColorStop(1, "rgba(250,204,21,0)");
  ctx.fillStyle = goldRim;
  ctx.fillRect(120, 120, 260, 240);

  const cyanRim = ctx.createRadialGradient(800, 290, 10, 800, 290, 110);
  cyanRim.addColorStop(0, "rgba(56,189,248,0.28)");
  cyanRim.addColorStop(1, "rgba(56,189,248,0)");
  ctx.fillStyle = cyanRim;
  ctx.fillRect(680, 170, 260, 240);

  const tex = new THREE.CanvasTexture(c);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const env = pmrem.fromEquirectangular(tex).texture;
  tex.dispose();
  pmrem.dispose();
  return env;
};

/* 1. Top-Left: Ribbed Obsidian-Chrome Sphere */
const buildRibbedSphere = (mat) => {
  const geo = new THREE.SphereGeometry(0.95, 112, 84);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const len = v.length();
    const lat = Math.asin(Math.max(-1, Math.min(1, v.y / len)));
    // Smooth architectural concentric groove rings
    const rib = 1.0 + 0.075 * Math.sin(lat * 26.0);
    v.multiplyScalar(rib);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.set(0.32, 0.25, -0.52);
  return mesh;
};

/* 2. Mid-Left: Rounded Hollow Mirror-Chrome Cube */
const buildHollowCube = (mat) => {
  const group = new THREE.Group();
  const half = 0.56;
  const r = 0.145;
  const cylGeo = new THREE.CylinderGeometry(r, r, half * 2, 24);
  const cornerGeo = new THREE.SphereGeometry(r, 24, 20);

  const signs = [-1, 1];
  // 8 Rounded Corners
  for (const sx of signs) {
    for (const sy of signs) {
      for (const sz of signs) {
        const corner = new THREE.Mesh(cornerGeo, mat);
        corner.position.set(sx * half, sy * half, sz * half);
        group.add(corner);
      }
    }
  }
  // 12 Smooth Chrome Edges
  for (const a of signs) {
    for (const b of signs) {
      // Y-axis pillars
      const py = new THREE.Mesh(cylGeo, mat);
      py.position.set(a * half, 0, b * half);
      group.add(py);
      // X-axis beams
      const px = new THREE.Mesh(cylGeo, mat);
      px.rotation.z = Math.PI / 2;
      px.position.set(0, a * half, b * half);
      group.add(px);
      // Z-axis beams
      const pz = new THREE.Mesh(cylGeo, mat);
      pz.rotation.x = Math.PI / 2;
      pz.position.set(a * half, b * half, 0);
      group.add(pz);
    }
  }
  group.rotation.set(0.55, 0.72, 0.22);
  return group;
};

/* 3. Bottom-Left: 8-Spoke Brushed Dark-Metal Starburst / Asterisk */
const buildStarburst = (mat) => {
  const group = new THREE.Group();
  const barShape = new THREE.Shape();
  const w = 0.24;
  const l = 1.48;
  const rad = 0.06;
  barShape.moveTo(-w + rad, -l);
  barShape.lineTo(w - rad, -l);
  barShape.quadraticCurveTo(w, -l, w, -l + rad);
  barShape.lineTo(w, l - rad);
  barShape.quadraticCurveTo(w, l, w - rad, l);
  barShape.lineTo(-w + rad, l);
  barShape.quadraticCurveTo(-w, l, -w, l - rad);
  barShape.lineTo(-w, -l + rad);
  barShape.quadraticCurveTo(-w, -l, -w + rad, -l);

  const geo = new THREE.ExtrudeGeometry(barShape, {
    depth: 0.34,
    bevelEnabled: true,
    bevelSegments: 5,
    steps: 1,
    bevelSize: 0.055,
    bevelThickness: 0.06,
  });
  geo.center();

  // 4 intersecting beveled dark-chrome bars -> classic 8-spoke sculptural asterisk
  for (let i = 0; i < 4; i++) {
    const bar = new THREE.Mesh(geo, mat);
    bar.rotation.z = (i * Math.PI) / 4;
    bar.position.z = (i - 1.5) * 0.015;
    group.add(bar);
  }
  group.rotation.set(0.24, 0.36, -0.08);
  return group;
};

/* 4. Top-Right: Sculpted Brushed-Metal Lightning Bolt */
const buildLightningBolt = (mat) => {
  const s = new THREE.Shape();
  s.moveTo(0.12, 0.96);
  s.lineTo(-0.46, 0.04);
  s.lineTo(-0.04, 0.04);
  s.lineTo(-0.24, -0.96);
  s.lineTo(0.48, -0.02);
  s.lineTo(0.06, -0.02);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.24,
    bevelEnabled: true,
    bevelSegments: 6,
    steps: 1,
    bevelSize: 0.055,
    bevelThickness: 0.065,
  });
  geo.center();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.set(0.12, -0.26, -0.04);
  return mesh;
};

/* 5. Mid-Right: Faceted Gunmetal-Obsidian Prism Shard */
const buildObsidianPrism = (mat) => {
  const geo = new THREE.ConeGeometry(0.66, 1.15, 4);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.set(0.42, 0.82, 0.88);
  return mesh;
};

/* 6. Bottom-Right: Liquid-Chrome Twisted Torus Loop */
const buildLiquidKnot = (mat) => {
  const geo = new THREE.TorusKnotGeometry(0.92, 0.31, 220, 44, 2, 3);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.set(0.45, -0.58, 0.18);
  return mesh;
};

const init3DScene = () => {
  const canvas = document.getElementById("scene-3d");
  if (!canvas) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
  } catch {
    return; // Graceful CSS-only fallback if WebGL is unavailable
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;

  const scene = new THREE.Scene();
  const envMap = createStudioEnvMap(renderer);
  scene.environment = envMap;

  const camera = new THREE.PerspectiveCamera(
    38,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );
  camera.position.set(0, 0, 12.2);

  // Dramatic studio key + bilateral rim lighting (so right-side facets gleam cleanly)
  const keyLight = new THREE.DirectionalLight(0xffffff, 2.5);
  keyLight.position.set(6, 9, 8);
  scene.add(keyLight);

  const rightRim = new THREE.DirectionalLight(0xe2e8f0, 2.0);
  rightRim.position.set(10, 2.5, 7.5);
  scene.add(rightRim);

  const coolFill = new THREE.DirectionalLight(0x93c5fd, 1.25);
  coolFill.position.set(-8, -4, 6);
  scene.add(coolFill);

  const goldRim = new THREE.PointLight(0xfacc15, 1.6, 22);
  goldRim.position.set(0, 5.5, 4.5);
  scene.add(goldRim);

  // Curated Dark-Chrome & Mirror-Chrome PBR Materials
  const darkChrome = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#646d7f"),
    metalness: 0.96,
    roughness: 0.16,
    clearcoat: 0.95,
    clearcoatRoughness: 0.12,
    envMapIntensity: 1.75,
  });

  const mirrorChrome = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#e8eef7"),
    metalness: 1.0,
    roughness: 0.06,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    envMapIntensity: 1.78,
  });

  const brushedSilver = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#adb6c7"),
    metalness: 0.95,
    roughness: 0.2,
    clearcoat: 0.72,
    envMapIntensity: 1.65,
  });

  const darkObsidian = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#737d91"),
    metalness: 0.93,
    roughness: 0.15,
    flatShading: true,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.95,
  });

  // Build all 6 floating sculptures matching Waitlyst 2.0 spatial halo
  const sculptures = [
    {
      mesh: buildRibbedSphere(darkChrome),
      desktop: [-5.0, 2.75, -0.4],
      mobile: [-1.96, 4.38, -1.8],
      scaleDesktop: 0.95,
      scaleMobile: 0.36,
      hideOnMobile: false,
      mode: "spin",
      bobAmp: 0.14,
      bobSpeed: 0.72,
      rotSpeed: [0.06, 0.16, 0.04],
      phase: 0.2,
    },
    {
      mesh: buildHollowCube(mirrorChrome),
      desktop: [-4.55, 0.35, 0.2],
      mobile: [-2.4, 1.15, -2.0],
      scaleDesktop: 0.84,
      scaleMobile: 0.36,
      hideOnMobile: true,
      mode: "spin",
      bobAmp: 0.13,
      bobSpeed: 0.85,
      rotSpeed: [0.14, 0.2, 0.08],
      phase: 1.4,
    },
    {
      mesh: buildStarburst(darkChrome),
      desktop: [-4.85, -2.25, 0.1],
      mobile: [-2.05, -4.42, -1.7],
      scaleDesktop: 0.92,
      scaleMobile: 0.34,
      hideOnMobile: false,
      mode: "front-spin-z",
      bobAmp: 0.12,
      bobSpeed: 0.64,
      rotSpeed: [0.04, 0.06, 0.14],
      phase: 2.6,
    },
    {
      mesh: buildLightningBolt(brushedSilver),
      desktop: [4.95, 2.6, -0.25],
      mobile: [1.96, 4.35, -1.7],
      scaleDesktop: 0.94,
      scaleMobile: 0.36,
      hideOnMobile: false,
      mode: "front-sway",
      bobAmp: 0.14,
      bobSpeed: 0.78,
      rotSpeed: [0.05, 0.08, 0.04],
      phase: 3.8,
    },
    {
      mesh: buildObsidianPrism(darkObsidian),
      desktop: [4.5, 0.42, 0.2],
      mobile: [2.4, 1.0, -2.0],
      scaleDesktop: 0.92,
      scaleMobile: 0.36,
      hideOnMobile: true,
      mode: "spin",
      bobAmp: 0.11,
      bobSpeed: 0.92,
      rotSpeed: [0.12, 0.18, 0.09],
      phase: 5.0,
    },
    {
      mesh: buildLiquidKnot(mirrorChrome),
      desktop: [4.75, -2.1, 0.15],
      mobile: [2.05, -4.4, -1.6],
      scaleDesktop: 1.02,
      scaleMobile: 0.36,
      hideOnMobile: false,
      mode: "spin",
      bobAmp: 0.15,
      bobSpeed: 0.68,
      rotSpeed: [0.08, 0.18, 0.07],
      phase: 4.1,
    },
  ];

  const baseRotations = sculptures.map((s) => s.mesh.rotation.clone());
  sculptures.forEach((s) => scene.add(s.mesh));

  const layout = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const aspect = w / h;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);

    const isMobile = w < 760;
    const xStretch = isMobile ? 1 : Math.min(1.22, Math.max(0.86, aspect / 1.6));

    sculptures.forEach((s) => {
      s.mesh.visible = !(isMobile && s.hideOnMobile);
      const target = isMobile ? s.mobile : s.desktop;
      const sc = isMobile ? s.scaleMobile : s.scaleDesktop;
      s.basePos = [target[0] * xStretch, target[1], target[2]];
      s.mesh.scale.setScalar(sc);
      s.mesh.position.set(s.basePos[0], s.basePos[1], s.basePos[2]);
    });
  };

  layout();
  window.addEventListener("resize", layout);

  // Subtle damped cursor parallax
  const pointer = { tx: 0, ty: 0, x: 0, y: 0 };
  window.addEventListener("pointermove", (e) => {
    pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
    pointer.ty = -(e.clientY / window.innerHeight - 0.5) * 2;
  });

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clock = new THREE.Clock();

  const animate = () => {
    const t = clock.getElapsedTime();
    pointer.x += (pointer.tx - pointer.x) * 0.045;
    pointer.y += (pointer.ty - pointer.y) * 0.045;

    sculptures.forEach((s, idx) => {
      if (!s.mesh.visible) return;
      const bp = s.basePos;
      const bob = reduced ? 0 : Math.sin(t * s.bobSpeed + s.phase) * s.bobAmp;
      const depthFactor = 0.24 + (idx % 3) * 0.08;

      s.mesh.position.x = bp[0] + pointer.x * depthFactor;
      s.mesh.position.y = bp[1] + bob + pointer.y * depthFactor;

      if (!reduced) {
        const br = baseRotations[idx];
        if (s.mode === "front-spin-z") {
          s.mesh.rotation.x = br.x + Math.sin(t * 0.45 + s.phase) * 0.14;
          s.mesh.rotation.y = 0.22 + Math.sin(t * 0.52 + s.phase) * 0.26;
          s.mesh.rotation.z = br.z + t * s.rotSpeed[2];
        } else if (s.mode === "front-sway") {
          s.mesh.rotation.x = br.x + Math.sin(t * 0.5 + s.phase) * 0.14;
          s.mesh.rotation.y = br.y + Math.sin(t * 0.62 + s.phase) * 0.28;
          s.mesh.rotation.z = br.z + Math.cos(t * 0.42 + s.phase) * 0.08;
        } else {
          s.mesh.rotation.x = br.x + Math.sin(t * 0.45 + s.phase) * 0.16 + t * s.rotSpeed[0] * 0.15;
          s.mesh.rotation.y = br.y + t * s.rotSpeed[1];
          s.mesh.rotation.z = br.z + Math.cos(t * 0.35 + s.phase) * 0.1;
        }
      }
    });

    renderer.render(scene, camera);
    if (!reduced) requestAnimationFrame(animate);
  };

  renderer.render(scene, camera);
  if (!reduced) requestAnimationFrame(animate);
};

initStarDust();
init3DScene();
