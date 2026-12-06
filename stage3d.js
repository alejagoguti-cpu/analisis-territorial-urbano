/* ==========================================================================
   stage3d.js — Gemelo Urbano 3D Real en WebGL (Three.js)
   Extrusión de ciudad + cuenca hidrográfica + arcos de movilidad + balizas
   de riesgo con coreografía de cámara suave en cada capítulo al hacer scroll.
   ========================================================================== */

import * as THREE from 'https://esm.sh/three@0.170.0';

const canvas = document.getElementById('webgl-stage');
if (canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x000000, 0.015);

  const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 200);
  camera.position.set(17, 13.5, 20);

  // Crisp luminous architectural lighting
  scene.add(new THREE.AmbientLight(0x93c5fd, 0.85));
  const dirLight = new THREE.DirectionalLight(0x38bdf8, 2.0);
  dirLight.position.set(14, 28, 16);
  scene.add(dirLight);
  const rimLight = new THREE.DirectionalLight(0xff5a36, 1.15);
  rimLight.position.set(-18, 12, -14);
  scene.add(rimLight);

  const world = new THREE.Group();
  world.position.set(5.4, -1.2, 0);
  scene.add(world);

  // ── CAPA 1: CUENCA & TOPOGRAFÍA ──
  const gCuenca = new THREE.Group();
  const gridHelper = new THREE.GridHelper(34, 34, 0x265273, 0x102233);
  gridHelper.position.y = -0.05;
  gCuenca.add(gridHelper);

  // River spline glowing ribbon
  const riverPts = [];
  for (let i = -16; i <= 16; i += 1.2) {
    riverPts.push(new THREE.Vector3(Math.sin(i * 0.24) * 3.6, 0.08, i));
  }
  const riverCurve = new THREE.CatmullRomCurve3(riverPts);
  const riverTube = new THREE.Mesh(
    new THREE.TubeGeometry(riverCurve, 80, 0.48, 8, false),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.92 })
  );
  gCuenca.add(riverTube);

  // Ronda hídrica wireframe band
  const rondaTube = new THREE.Mesh(
    new THREE.TubeGeometry(riverCurve, 64, 1.45, 6, false),
    new THREE.MeshBasicMaterial({ color: 0x2dd4bf, wireframe: true, transparent: true, opacity: 0.28 })
  );
  gCuenca.add(rondaTube);
  world.add(gCuenca);

  // ── CAPA 2: EDIFICABILIDAD (BLOQUES URBANOS 3D) ──
  const gSuelo = new THREE.Group();
  const blockMat = new THREE.MeshStandardMaterial({
    color: 0x12263a,
    emissive: 0x0b253d,
    roughness: 0.35,
    metalness: 0.6
  });
  const edgeMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.58 });
  const riskBlockMat = new THREE.MeshStandardMaterial({
    color: 0x361414,
    emissive: 0x7c1d13,
    roughness: 0.4,
    metalness: 0.35
  });
  const riskEdgeMat = new THREE.LineBasicMaterial({ color: 0xff5a36, transparent: true, opacity: 0.85 });

  const buildings = [];
  for (let x = -11; x <= 11; x += 2.1) {
    for (let z = -11; z <= 11; z += 2.1) {
      const riverX = Math.sin(z * 0.24) * 3.6;
      const distRiver = Math.abs(x - riverX);
      if (distRiver < 1.7) continue; // keep channel open

      const isRiskZone = distRiver < 3.4;
      const distCenter = Math.hypot(x, z);
      if (distCenter > 13.5 && Math.random() > 0.35) continue;

      const h = isRiskZone
        ? 0.5 + Math.random() * 1.1
        : Math.max(0.6, (5.8 - distCenter * 0.34) * (0.45 + Math.random() * 0.85));
      const w = 1.1 + Math.random() * 0.55;
      const d = 1.1 + Math.random() * 0.55;

      const geo = new THREE.BoxGeometry(w, h, d);
      const mesh = new THREE.Mesh(geo, isRiskZone ? riskBlockMat : blockMat);
      mesh.position.set(x, h / 2, z);
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), isRiskZone ? riskEdgeMat : edgeMat);
      mesh.add(edges);
      mesh.userData = { baseH: h, isRisk: isRiskZone, phase: Math.random() * Math.PI * 2 };
      gSuelo.add(mesh);
      buildings.push(mesh);
    }
  }
  world.add(gSuelo);

  // ── CAPA 3: MOVILIDAD & REDES (ARCOS DE TRÁNSITO) ──
  const gMovilidad = new THREE.Group();
  const hubs = [
    new THREE.Vector3(-7, 0.2, -5),
    new THREE.Vector3(6, 0.2, -6),
    new THREE.Vector3(7, 0.2, 6),
    new THREE.Vector3(-6, 0.2, 7),
    new THREE.Vector3(0, 0.2, 0)
  ];
  const transitPulses = [];
  hubs.forEach((a, i) => {
    const b = hubs[(i + 1) % hubs.length];
    const mid = a.clone().lerp(b, 0.5);
    mid.y = 3.2 + (i % 2) * 1.4;
    const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
    const line = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(curve.getPoints(36)),
      new THREE.LineBasicMaterial({ color: 0xa78bfa, transparent: true, opacity: 0.45 })
    );
    gMovilidad.add(line);

    const pulse = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0x2dd4bf })
    );
    gMovilidad.add(pulse);
    transitPulses.push({ mesh: pulse, curve, t: Math.random(), speed: 0.004 + Math.random() * 0.003 });
  });
  world.add(gMovilidad);

  // ── CAPA 4: BALIZAS DE RIESGO & DECISIÓN ──
  const gRiesgo = new THREE.Group();
  for (let i = 0; i < 8; i++) {
    const z = -9 + i * 2.6;
    const x = Math.sin(z * 0.24) * 3.6 + (i % 2 === 0 ? 2.4 : -2.4);
    const beamH = 2.6 + (i % 3) * 1.1;
    const beam = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x, 0.2, z), new THREE.Vector3(x, beamH, z)]),
      new THREE.LineBasicMaterial({ color: 0xff5a36, transparent: true, opacity: 0.75 })
    );
    const tip = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xff5a36 })
    );
    tip.position.set(x, beamH, z);
    gRiesgo.add(beam, tip);
  }
  world.add(gRiesgo);

  // ── COREOGRAFÍA DE CÁMARA POR CAPÍTULO ──
  const cameraTargets = {
    hero: { pos: [17, 14, 21], look: [2.5, 1.2, 0] },
    capas: { pos: [0, 26, 14], look: [0, 0, 0] },
    epistemologia: { pos: [-16, 11, 18], look: [3, 1.5, 0] },
    normativa: { pos: [4, 29, 6], look: [3, 0, 0] },
    fases: { pos: [21, 9, -14], look: [2, 1, 0] },
    matriz: { pos: [14, 18, 18], look: [0, 0, 0] },
    cld: { pos: [-14, 16, -16], look: [0, 0, 0] },
    'sim-centralizado': { pos: [18, 12, 18], look: [0, 0, 0] },
    'sim-complejo': { pos: [0, 24, 16], look: [0, 0, 0] }
  };

  let curCam = new THREE.Vector3(17, 14, 21);
  let curLook = new THREE.Vector3(2.5, 1.2, 0);
  const pointer = { x: 0, y: 0 };

  window.addEventListener('mousemove', (e) => {
    pointer.x = (e.clientX / window.innerWidth - 0.5) * 2;
    pointer.y = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // Expose layer toggles to the bottom dock
  const layersMap = { cuenca: gCuenca, suelo: gSuelo, movilidad: gMovilidad, riesgo: gRiesgo };
  document.querySelectorAll('#layer-dock .dock-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.layer;
      if (!layersMap[key]) return;
      btn.classList.toggle('on');
      layersMap[key].visible = btn.classList.contains('on');
    });
  });

  let clock = 0;
  function animate() {
    clock += 0.012;
    const sc = document.body.getAttribute('data-scene') || 'hero';
    const tgt = cameraTargets[sc] || cameraTargets.hero;

    curCam.x += (tgt.pos[0] + pointer.x * 2.2 - curCam.x) * 0.04;
    curCam.y += (tgt.pos[1] - pointer.y * 1.4 - curCam.y) * 0.04;
    curCam.z += (tgt.pos[2] - curCam.z) * 0.04;
    curLook.x += (tgt.look[0] - curLook.x) * 0.04;
    curLook.y += (tgt.look[1] - curLook.y) * 0.04;
    curLook.z += (tgt.look[2] - curLook.z) * 0.04;

    camera.position.copy(curCam);
    camera.lookAt(curLook);

    world.rotation.y = Math.sin(clock * 0.22) * 0.22;

    transitPulses.forEach((p) => {
      p.t = (p.t + p.speed) % 1;
      p.mesh.position.copy(p.curve.getPoint(p.t));
    });

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }
  animate();
}
