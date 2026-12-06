/* ==========================================================================
   stage3d.js — Arquitectura de Red Sociotécnica 3D Real (Three.js)
   Inspirada en la arquitectura de red de actores: sprites circulares con
   íconos por clase, aristas tipificadas y 4 distribuciones 3D reales
   (Esfera Fibonacci, Anillos jerárquicos, Subsistemas y Fuerza).
   Cero cubos conceptuales.
   ========================================================================== */

import * as THREE from 'https://esm.sh/three@0.170.0';

const canvas = document.getElementById('webgl-stage');
if (canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x000000, 0.0085);

  const camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.5, 400);
  camera.position.set(0, 12, 76);

  // ── CLASES DE NODOS (íconos circulares tipo actores.html) ──
  const CLASE = {
    Norma: { c: '#fbbf24', ic: 'est' },
    Actor: { c: '#60a5fa', ic: 'persona' },
    Ecosistema: { c: '#34d399', ic: 'hoja' },
    Entorno: { c: '#94a3b8', ic: 'onda' },
    Agua: { c: '#22d3ee', ic: 'gota' },
    Infraestructura: { c: '#c084fc', ic: 'edif' },
    Desacople: { c: '#ff5a36', ic: 'alerta' }
  };

  const TAGC = {
    NORM: '#fbbf24',
    HIDRO: '#22d3ee',
    INFRA: '#c084fc',
    GOB: '#60a5fa',
    ECO: '#34d399',
    MISMATCH: '#ff5a36'
  };

  function makeIconTexture(cl, code = '') {
    const tam = 128;
    const cv = document.createElement('canvas');
    cv.width = cv.height = tam;
    const g = cv.getContext('2d');
    const k = CLASE[cl] || CLASE.Entorno;
    const m = tam / 2;
    const r = tam * 0.43;

    // Dark obsidian circle + luminous colored ring
    g.fillStyle = '#070b12';
    g.beginPath(); g.arc(m, m, r, 0, Math.PI * 2); g.fill();
    g.lineWidth = 6.5;
    g.strokeStyle = k.c;
    g.stroke();

    g.fillStyle = k.c;
    g.strokeStyle = k.c;
    g.lineWidth = 5.5;
    g.lineCap = 'round';
    g.lineJoin = 'round';

    if (k.ic === 'est') {
      g.fillStyle = '#fef3c7';
      g.font = '800 34px "JetBrains Mono", monospace';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(code || 'N', m, m + 2);
    } else if (k.ic === 'persona') {
      g.beginPath(); g.arc(m, m - 16, 12, 0, Math.PI * 2); g.fill();
      g.beginPath();
      g.moveTo(m - 24, m + 26);
      g.quadraticCurveTo(m - 24, m + 2, m, m + 2);
      g.quadraticCurveTo(m + 24, m + 2, m + 24, m + 26);
      g.closePath(); g.fill();
    } else if (k.ic === 'hoja') {
      g.beginPath();
      g.moveTo(m - 20, m + 22);
      g.quadraticCurveTo(m - 24, m - 22, m + 24, m - 24);
      g.quadraticCurveTo(m + 20, m + 20, m - 20, m + 22);
      g.fill();
      g.strokeStyle = '#070b12'; g.lineWidth = 4;
      g.beginPath(); g.moveTo(m - 16, m + 18); g.lineTo(m + 14, m - 14); g.stroke();
    } else if (k.ic === 'onda') {
      for (const dy of [-13, 0, 13]) {
        g.beginPath();
        g.moveTo(m - 24, m + dy);
        g.bezierCurveTo(m - 10, m + dy - 10, m + 4, m + dy + 10, m + 24, m + dy);
        g.stroke();
      }
    } else if (k.ic === 'gota') {
      g.beginPath();
      g.moveTo(m, m - 28);
      g.bezierCurveTo(m + 24, m, m + 20, m + 26, m, m + 26);
      g.bezierCurveTo(m - 20, m + 26, m - 24, m, m, m - 28);
      g.fill();
    } else if (k.ic === 'edif') {
      g.strokeRect(m - 22, m - 10, 20, 34);
      g.strokeRect(m + 2, m - 26, 20, 50);
    } else if (k.ic === 'alerta') {
      g.beginPath();
      g.moveTo(m, m - 24); g.lineTo(m + 24, m + 20); g.lineTo(m - 24, m + 20); g.closePath();
      g.stroke();
      g.beginPath(); g.moveTo(m, m - 8); g.lineTo(m, m + 6); g.stroke();
      g.beginPath(); g.arc(m, m + 14, 2.5, 0, Math.PI * 2); g.fill();
    }

    const tex = new THREE.CanvasTexture(cv);
    tex.needsUpdate = true;
    return tex;
  }

  // ── GRAFO REAL DEL SISTEMA SOCIO-TÉCNICO TERRITORIAL (24 NODOS, 4 SUBSISTEMAS) ──
  const NODES = [
    // Nivel 0: Normativa / Estrategia
    { id: 'pomca', n: 'POMCA 1:25k', cl: 'Norma', code: 'P1', sub: 0, ring: 0 },
    { id: 'pot', n: 'POT / PBOT / EOT', cl: 'Norma', code: 'POT', sub: 1, ring: 0 },
    { id: 'd1077', n: 'Estudios 1:2.000', cl: 'Norma', code: '2K', sub: 1, ring: 0 },
    { id: 'mot', n: 'MOT Bogotá 555', cl: 'Norma', code: 'MOT', sub: 3, ring: 0 },
    // Nivel 1: Actores & Gobernanza
    { id: 'car', n: 'CAR Regional', cl: 'Actor', sub: 0, ring: 1 },
    { id: 'alc', n: 'Alcaldía / Planeación', cl: 'Actor', sub: 3, ring: 1 },
    { id: 'com', n: 'Comunidades', cl: 'Actor', sub: 3, ring: 1 },
    { id: 'const', n: 'Constructores', cl: 'Actor', sub: 1, ring: 1 },
    { id: 'cuenca_c', n: 'Consejo de Cuenca', cl: 'Actor', sub: 3, ring: 1 },
    { id: 'dopfer', n: 'Agentes (Dopfer)', cl: 'Actor', sub: 3, ring: 1 },
    // Nivel 2: Infraestructura & Modelos
    { id: 'hecras', n: 'HEC-RAS / SWMM', cl: 'Infraestructura', sub: 0, ring: 2 },
    { id: 'suds', n: 'Infra. Verde / SUDS', cl: 'Infraestructura', sub: 0, ring: 2 },
    { id: 'vias', n: 'Red Vial / O-D', cl: 'Infraestructura', sub: 2, ring: 2 },
    { id: 'metro', n: 'Movilidad Activa', cl: 'Infraestructura', sub: 2, ring: 2 },
    { id: 'cuidado', n: 'Sistema del Cuidado', cl: 'Infraestructura', sub: 2, ring: 2 },
    { id: 'geostudio', n: 'GeoStudio / CA', cl: 'Infraestructura', sub: 1, ring: 2 },
    // Nivel 3: Biofísico, Agua y Desacoples
    { id: 'ronda', n: 'Rondas Hídricas', cl: 'Agua', sub: 0, ring: 3 },
    { id: 'escor', n: 'Escorrentía Pico', cl: 'Agua', sub: 0, ring: 3 },
    { id: 'eep', n: 'Estructura Ecológica', cl: 'Ecosistema', sub: 0, ring: 3 },
    { id: 'acuif', n: 'Recarga Acuíferos', cl: 'Ecosistema', sub: 0, ring: 3 },
    { id: 'clima', n: 'Lluvia Extrema', cl: 'Entorno', sub: 0, ring: 3 },
    { id: 'informal', n: 'Ocupación Informal', cl: 'Desacople', sub: 1, ring: 3 },
    { id: 'inund', n: 'Inundación Aguas Abajo', cl: 'Desacople', sub: 0, ring: 3 },
    { id: 'cong', n: 'Congestión / Mismatch', cl: 'Desacople', sub: 2, ring: 3 }
  ];

  const LINKS = [
    ['pomca', 'pot', 'NORM'], ['pot', 'd1077', 'NORM'], ['pomca', 'car', 'NORM'], ['pot', 'alc', 'NORM'],
    ['mot', 'metro', 'NORM'], ['mot', 'cuidado', 'NORM'], ['mot', 'com', 'GOB'], ['car', 'ronda', 'HIDRO'],
    ['car', 'cuenca_c', 'GOB'], ['alc', 'd1077', 'NORM'], ['alc', 'vias', 'INFRA'], ['com', 'dopfer', 'GOB'],
    ['com', 'cuenca_c', 'GOB'], ['dopfer', 'informal', 'MISMATCH'], ['const', 'pot', 'NORM'], ['const', 'geostudio', 'INFRA'],
    ['d1077', 'geostudio', 'NORM'], ['d1077', 'informal', 'MISMATCH'], ['hecras', 'ronda', 'HIDRO'], ['hecras', 'escor', 'HIDRO'],
    ['suds', 'escor', 'ECO'], ['suds', 'acuif', 'ECO'], ['suds', 'eep', 'ECO'], ['clima', 'escor', 'HIDRO'],
    ['escor', 'inund', 'MISMATCH'], ['ronda', 'informal', 'MISMATCH'], ['ronda', 'eep', 'ECO'], ['vias', 'cong', 'MISMATCH'],
    ['metro', 'cuidado', 'INFRA'], ['metro', 'cong', 'ECO'], ['cuidado', 'com', 'GOB'], ['eep', 'acuif', 'ECO']
  ];

  const idxMap = new Map(NODES.map((n, i) => [n.id, i]));

  // ── 4 DISTRIBUCIONES 3D REALES (Esfera, Anillos, Subsistemas, Fuerza) ──
  function computeLayout(mode) {
    const N = NODES.length;
    const R = 25;
    if (mode === 'esfera') {
      return NODES.map((_, k) => {
        const y = 1 - ((k + 0.5) / N) * 2;
        const r = Math.sqrt(Math.max(0, 1 - y * y));
        const theta = k * 2.3999632;
        return new THREE.Vector3(Math.cos(theta) * r * R, y * R * 0.88, Math.sin(theta) * r * R);
      });
    }
    if (mode === 'anillos') {
      const rings = [[], [], [], []];
      NODES.forEach((n, i) => rings[n.ring].push(i));
      const radii = [9, 17, 25, 32];
      const heights = [14, 5, -5, -14];
      const out = new Array(N);
      rings.forEach((grp, rIdx) => {
        grp.forEach((nodeIdx, j) => {
          const a = (j / Math.max(1, grp.length)) * Math.PI * 2;
          out[nodeIdx] = new THREE.Vector3(Math.cos(a) * radii[rIdx], heights[rIdx], Math.sin(a) * radii[rIdx]);
        });
      });
      return out;
    }
    if (mode === 'subsistemas') {
      const centers = [
        new THREE.Vector3(-18, 9, -8),
        new THREE.Vector3(18, 9, -8),
        new THREE.Vector3(-16, -10, 10),
        new THREE.Vector3(16, -10, 10)
      ];
      const counts = [0, 0, 0, 0];
      return NODES.map((n) => {
        const c = centers[n.sub];
        const k = counts[n.sub]++;
        const a = k * 1.15;
        const rr = 6.5 + (k % 3) * 2.8;
        return new THREE.Vector3(c.x + Math.cos(a) * rr, c.y + Math.sin(a * 1.3) * 4.5, c.z + Math.sin(a) * rr);
      });
    }
    // Fuerza (spring-repulsion 3D)
    const p = computeLayout('esfera').map((v) => v.clone().multiplyScalar(0.75));
    const v = p.map(() => new THREE.Vector3());
    const d = new THREE.Vector3();
    for (let it = 0; it < 140; it++) {
      for (let a = 0; a < N; a++) {
        for (let b = a + 1; b < N; b++) {
          d.subVectors(p[a], p[b]);
          const l2 = Math.max(2, d.lengthSq());
          d.multiplyScalar(55 / (l2 * Math.sqrt(l2)));
          v[a].add(d); v[b].sub(d);
        }
      }
      for (const [oId, dId] of LINKS) {
        const a = idxMap.get(oId), b = idxMap.get(dId);
        d.subVectors(p[b], p[a]);
        const l = d.length() || 1;
        d.multiplyScalar(((l - 13) * 0.025) / l);
        v[a].add(d); v[b].sub(d);
      }
      for (let i = 0; i < N; i++) {
        v[i].multiplyScalar(0.84);
        p[i].add(v[i]);
      }
    }
    return p;
  }

  const layouts = {
    esfera: computeLayout('esfera'),
    anillos: computeLayout('anillos'),
    subsistemas: computeLayout('subsistemas'),
    fuerza: computeLayout('fuerza')
  };

  let activeLayout = 'esfera';
  let autoSpin = true;
  const curPos = layouts.esfera.map((v) => v.clone());

  const netGroup = new THREE.Group();
  netGroup.position.set(14, 0, 0);
  scene.add(netGroup);

  // Subtle concentric guide rings (like actors 3D space)
  const guideMat = new THREE.LineBasicMaterial({ color: 0x1e3a52, transparent: true, opacity: 0.22 });
  [18, 28].forEach((rad) => {
    const pts = [];
    for (let i = 0; i <= 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * rad, 0, Math.sin(a) * rad));
    }
    netGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), guideMat));
  });

  // Node sprites
  const sprites = NODES.map((n, i) => {
    const mat = new THREE.SpriteMaterial({
      map: makeIconTexture(n.cl, n.code),
      transparent: true,
      depthWrite: false
    });
    const sp = new THREE.Sprite(mat);
    const sz = n.cl === 'Norma' ? 4.4 : 3.5;
    sp.scale.set(sz, sz, 1);
    sp.position.copy(curPos[i]);
    netGroup.add(sp);
    return sp;
  });

  // Typed curved edges + animated signal pulses
  const edgeLines = [];
  const pulses = [];
  LINKS.forEach(([oId, dId, tag]) => {
    const a = idxMap.get(oId), b = idxMap.get(dId);
    const col = new THREE.Color(TAGC[tag] || '#38bdf8');
    const geom = new THREE.BufferGeometry();
    const posArr = new Float32Array(17 * 3);
    geom.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
    const line = new THREE.Line(geom, new THREE.LineBasicMaterial({
      color: col,
      transparent: true,
      opacity: tag === 'MISMATCH' ? 0.62 : 0.34
    }));
    netGroup.add(line);
    edgeLines.push({ line, a, b, posArr });

    const pMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 8, 8),
      new THREE.MeshBasicMaterial({ color: col })
    );
    netGroup.add(pMesh);
    pulses.push({ mesh: pMesh, a, b, t: Math.random(), speed: 0.004 + Math.random() * 0.004 });
  });

  // Sync layout buttons in bottom dock
  const layoutBtns = document.querySelectorAll('#layer-dock [data-layout]');
  const spinBtn = document.getElementById('dock-spin');

  function setLayout(mode) {
    if (!layouts[mode]) return;
    activeLayout = mode;
    layoutBtns.forEach((b) => b.classList.toggle('on', b.dataset.layout === mode));
  }
  layoutBtns.forEach((b) => b.addEventListener('click', () => setLayout(b.dataset.layout)));
  spinBtn?.addEventListener('click', () => {
    autoSpin = !autoSpin;
    spinBtn.classList.toggle('on', autoSpin);
  });

  // Auto-switch 3D network layout smoothly as user scrolls chapters!
  const sceneToLayout = {
    hero: 'esfera',
    capas: 'anillos',
    epistemologia: 'fuerza',
    normativa: 'anillos',
    fases: 'subsistemas',
    matriz: 'esfera',
    cld: 'fuerza',
    'sim-centralizado': 'anillos',
    'sim-complejo': 'subsistemas'
  };
  let lastScene = 'hero';

  const ptr = { x: 0, y: 0 };
  window.addEventListener('mousemove', (e) => {
    ptr.x = (e.clientX / window.innerWidth - 0.5) * 2;
    ptr.y = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  const tmpMid = new THREE.Vector3();
  const tmpPt = new THREE.Vector3();

  function animate() {
    const sc = document.body.getAttribute('data-scene') || 'hero';
    if (sc !== lastScene) {
      lastScene = sc;
      if (sceneToLayout[sc]) setLayout(sceneToLayout[sc]);
    }

    // Smoothly interpolate every node toward active 3D layout
    const target = layouts[activeLayout];
    for (let i = 0; i < NODES.length; i++) {
      curPos[i].lerp(target[i], 0.045);
      sprites[i].position.copy(curPos[i]);
    }

    // Update curved edge geometries & pulses
    for (const e of edgeLines) {
      const pa = curPos[e.a], pb = curPos[e.b];
      tmpMid.addVectors(pa, pb).multiplyScalar(0.5);
      tmpMid.multiplyScalar(1.12); // outward arc
      for (let s = 0; s <= 16; s++) {
        const t = s / 16;
        const u = 1 - t;
        e.posArr[s * 3] = u * u * pa.x + 2 * u * t * tmpMid.x + t * t * pb.x;
        e.posArr[s * 3 + 1] = u * u * pa.y + 2 * u * t * tmpMid.y + t * t * pb.y;
        e.posArr[s * 3 + 2] = u * u * pa.z + 2 * u * t * tmpMid.z + t * t * pb.z;
      }
      e.line.geometry.attributes.position.needsUpdate = true;
    }

    for (const p of pulses) {
      p.t = (p.t + p.speed) % 1;
      const pa = curPos[p.a], pb = curPos[p.b];
      tmpMid.addVectors(pa, pb).multiplyScalar(0.56);
      const t = p.t, u = 1 - t;
      tmpPt.set(
        u * u * pa.x + 2 * u * t * tmpMid.x + t * t * pb.x,
        u * u * pa.y + 2 * u * t * tmpMid.y + t * t * pb.y,
        u * u * pa.z + 2 * u * t * tmpMid.z + t * t * pb.z
      );
      p.mesh.position.copy(tmpPt);
    }

    if (autoSpin) netGroup.rotation.y += 0.0022;
    camera.position.x += (ptr.x * 7 - camera.position.x) * 0.03;
    camera.position.y += (10 - ptr.y * 5 - camera.position.y) * 0.03;
    camera.lookAt(8, 0, 0);

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }
  animate();
}
