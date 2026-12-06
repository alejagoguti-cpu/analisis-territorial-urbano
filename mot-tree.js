/* Árbol del Modelo de Ocupación Territorial (POT Bogotá, Decreto 555 de 2021)
   Raíces: 37.909 aportes ciudadanos → tronco: 6 retos y 11 políticas →
   tres copas: integración multiescalar, movilidad descarbonizada, sistema del cuidado.
   SVG vectorial, interactivo, sin imágenes. */
(() => {
  const host = document.getElementById('mot-tree');
  if (!host) return;
  const NS = 'http://www.w3.org/2000/svg';
  const W = 1200, H = 880, CX = 600;
  const callout = document.getElementById('mot-callout');
  const DEFAULT_MSG = 'Pasa el cursor o toca un reto, una política o una de las tres copas para seguir su recorrido en el modelo.';

  const CAN = {
    ms: { name: 'Integración multiescalar', sub: 'Regional · Distrital · Local', col: '#5fe0b0', x: 215, anchorY: 380,
      desc: 'Conecta la estructura ecológica regional con el Distrito y las 33 Unidades de Planeamiento Local (UPL).' },
    mv: { name: 'Red de movilidad descarbonizada', sub: 'Metro · trenes · cables · peatón', col: '#6ea8ff', x: CX, anchorY: 380,
      desc: 'Red estructurante de 5 líneas de metro, 2 trenes regionales, cables aéreos y corredores peatonales.' },
    cu: { name: 'Sistema del cuidado', sub: 'Manzanas del cuidado', col: '#ff8f7a', x: 985, anchorY: 380,
      desc: 'Manzanas del cuidado: servicios sociales cercanos que reducen la carga de trabajo de cuidado no remunerado.' },
  };

  const IC = {
    bike: 'M6 17a3 3 0 1 0 0-.1M18 17a3 3 0 1 0 0-.1M6 17l4-7h5l3 7M10 10l-1-3H7M15 10l-2 7',
    leaf: 'M5 19c0-8 5-13 14-14 0 9-5 14-13 14M5 19l7-7',
    house: 'M4 11l8-6 8 6M6 10v9h12v-9M10 19v-5h4v5',
    gender: 'M12 13a4 4 0 1 0 0-.1M12 13v8M9 18h6M15 6l4-4M16 2h3v3',
    hall: 'M3 20h18M5 20v-9M9 20v-9M15 20v-9M19 20v-9M3 11l9-6 9 6z',
    plus: 'M12 5v14M5 12h14',
    tree: 'M12 21v-6M7 15a5 5 0 0 1 1-9 5 5 0 0 1 8 0 5 5 0 0 1 1 9z',
    chart: 'M4 20h16M6 16l4-4 3 3 6-7M15 8h4v4',
    heart: 'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z',
    hands: 'M3 12l4-4 5 3 5-3 4 4M7 8l5 7 5-7M9 15l3 3 3-3',
    scale: 'M12 4v16M7 20h10M5 8h14M5 8l-2 6a3 3 0 0 0 4 0zM19 8l-2 6a3 3 0 0 0 4 0z',
  };

  const XS = [190, 320, 450, 750, 880, 1010];
  const POL_Y = 545, RET_Y = 680;
  const POLICIES = [
    { id: 'p1', k: 'Movilidad sostenible', ic: 'bike', to: ['mv'], d: 'Prioriza el transporte público, la bicicleta y el peatón sobre el vehículo particular.' },
    { id: 'p2', k: 'Reverdecimiento', ic: 'leaf', to: ['ms'], d: 'Amplía la estructura ecológica principal y el arbolado urbano como soporte del territorio.' },
    { id: 'p3', k: 'Hábitat', ic: 'house', to: ['ms', 'cu'], d: 'Vivienda digna con soportes urbanos, equipamientos y espacio público cercanos.' },
    { id: 'p4', k: 'Equidad de género', ic: 'gender', to: ['cu'], d: 'Reconoce y redistribuye el trabajo de cuidado a través del ordenamiento territorial.' },
    { id: 'p5', k: 'Gestión local', ic: 'hall', to: ['ms'], d: 'Planeación desde las Unidades de Planeamiento Local (UPL), más cerca de la gente.' },
    { id: 'p6', k: '+6 políticas', ic: 'plus', to: ['ms', 'mv', 'cu'], d: 'En total el modelo se sostiene en 11 políticas de largo plazo.' },
  ];
  const RETOS = [
    { id: 'r1', k: 'Resiliencia ambiental', ic: 'tree', to: ['ms'], d: 'Adaptación al cambio climático y gestión del riesgo desde la estructura ecológica.' },
    { id: 'r2', k: 'Reactivación económica', ic: 'chart', to: ['mv'], d: 'Proximidad entre vivienda, empleo y servicios conectados por transporte masivo.' },
    { id: 'r3', k: 'Sistemas de cuidado', ic: 'heart', to: ['cu'], d: 'Servicios de cuidado accesibles para quienes cuidan y quienes son cuidados.' },
    { id: 'r4', k: 'Hábitat sostenible', ic: 'house', to: ['ms'], d: 'Crecimiento compacto que protege los bordes y la ruralidad.' },
    { id: 'r5', k: 'Gobernanza regional', ic: 'hands', to: ['ms'], d: 'Articulación con la región: agua, suelo, movilidad y seguridad alimentaria.' },
    { id: 'r6', k: 'Equidad social', ic: 'scale', to: ['cu', 'mv'], d: 'Reduce brechas en el acceso a servicios, empleo y transporte entre localidades.' },
  ];
  POLICIES.forEach((p, i) => { p.x = XS[i]; p.y = POL_Y; });
  RETOS.forEach((p, i) => { p.x = XS[i]; p.y = RET_Y; });
  const NODES = [...POLICIES, ...RETOS];

  // ── helpers ──
  const el = (tag, attrs = {}, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };
  const txt = (s, attrs, parent) => { const t = el('text', attrs, parent); t.textContent = s; return t; };
  // isometric plate: unit square (u,v) → plate
  const plate = (cx, cy, w, h) => (u, v) => [cx + (u - v) * w, cy - h + (u + v) * h];
  const poly = (f, pts) => pts.map(([u, v]) => f(u, v).map((n) => n.toFixed(1)).join(',')).join(' ');
  const pathOf = (f, pts) => 'M' + pts.map(([u, v]) => f(u, v).map((n) => n.toFixed(1)).join(' ')).join(' L');
  const smooth = (f, pts) => {
    const P = pts.map(([u, v]) => f(u, v));
    let d = `M${P[0][0].toFixed(1)} ${P[0][1].toFixed(1)}`;
    for (let i = 1; i < P.length; i++) {
      const [x0, y0] = P[i - 1], [x1, y1] = P[i];
      const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
      d += i === 1 ? ` L${mx.toFixed(1)} ${my.toFixed(1)}` : ` Q${x0.toFixed(1)} ${y0.toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
    }
    const L = P[P.length - 1];
    return d + ` L${L[0].toFixed(1)} ${L[1].toFixed(1)}`;
  };

  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'mot-svg' });
  const defs = el('defs', {}, svg);
  defs.innerHTML = `
    <linearGradient id="mt-plate" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a3a9a" stop-opacity=".55"/><stop offset="1" stop-color="#0b1140" stop-opacity=".85"/></linearGradient>
    <linearGradient id="mt-side" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a2470" stop-opacity=".9"/><stop offset="1" stop-color="#070a2a" stop-opacity=".9"/></linearGradient>
    <radialGradient id="mt-root" cx="50%" cy="100%" r="70%"><stop offset="0" stop-color="#3d6bff" stop-opacity=".45"/><stop offset="1" stop-color="#3d6bff" stop-opacity="0"/></radialGradient>
    <linearGradient id="mt-pill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3550d8"/><stop offset="1" stop-color="#1d2a8a"/></linearGradient>
    <filter id="mt-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;

  const gRoots = el('g', { class: 'mt-roots' }, svg);
  const gFlows = el('g', { class: 'mt-flows' }, svg);
  const gTrunk = el('g', { class: 'mt-trunk' }, svg);
  const gCan = el('g', { class: 'mt-canopies' }, svg);
  const gRows = el('g', { class: 'mt-rows' }, svg);
  const gLabels = el('g', { class: 'mt-labels' }, svg);

  const related = []; // {el, keys:Set}
  const tag = (e, keys) => { related.push({ e, keys: new Set(keys) }); return e; };

  // ── RAÍCES: 37.909 aportes ──
  el('ellipse', { cx: CX, cy: H, rx: 360, ry: 150, fill: 'url(#mt-root)' }, gRoots);
  const rootCols = ['#5fe0b0', '#6ea8ff', '#9b8cff', '#ff8f7a', '#ffb547', '#7cc4ff'];
  for (let i = 0; i < 26; i++) {
    const t = i / 25;
    const x0 = CX - 340 + t * 680 + Math.sin(i * 1.7) * 14;
    const y0 = H - 6 - Math.abs(Math.sin(i * 2.3)) * 40;
    const tx = CX - 18 + t * 36;
    const d = `M${x0.toFixed(1)} ${y0.toFixed(1)} C${(x0 * 0.6 + tx * 0.4).toFixed(1)} ${(y0 - 70).toFixed(1)} ${tx.toFixed(1)} ${(RET_Y + 120).toFixed(1)} ${tx.toFixed(1)} ${(RET_Y + 40).toFixed(1)}`;
    const col = rootCols[i % rootCols.length];
    el('path', { d, class: 'mt-root', stroke: col }, gRoots);
    if (i % 2 === 0) {
      const dot = el('circle', { r: 2.2, fill: col, class: 'mt-spark' }, gRoots);
      const am = el('animateMotion', { dur: `${3.2 + (i % 5) * 0.5}s`, repeatCount: 'indefinite', path: d, begin: `${(i * 0.37) % 3}s` }, dot);
      void am;
    }
  }
  // voces ciudadanas (burbujas)
  [[CX - 290, H - 70], [CX - 190, H - 110], [CX - 80, H - 60], [CX + 70, H - 115], [CX + 180, H - 70], [CX + 280, H - 105]].forEach(([x, y], i) => {
    const g = el('g', { class: 'mt-bubble', style: `animation-delay:${i * 0.6}s` }, gRoots);
    el('rect', { x: x - 16, y: y - 11, width: 32, height: 22, rx: 8, fill: 'rgba(120,150,255,.16)', stroke: 'rgba(170,195,255,.45)' }, g);
    el('path', { d: `M${x - 6} ${y + 11} l-4 7 l9 -7`, fill: 'rgba(120,150,255,.16)', stroke: 'rgba(170,195,255,.45)' }, g);
    for (let k = -1; k <= 1; k++) el('circle', { cx: x + k * 7, cy: y, r: 1.8, fill: '#cfdcff' }, g);
  });

  // ── TRONCO ──
  const trunkCols = ['#5fe0b0', '#5fe0b0', '#6ea8ff', '#6ea8ff', '#9b8cff', '#6ea8ff', '#ff8f7a', '#ff8f7a'];
  const trunkTop = 420;
  trunkCols.forEach((col, i) => {
    const x = CX - 21 + i * 6;
    el('path', { d: `M${x} ${RET_Y + 40} L${x} ${trunkTop}`, stroke: col, class: 'mt-trunk-line' }, gTrunk);
  });

  // ── RAMAS tronco → copas ──
  Object.entries(CAN).forEach(([key, c], ci) => {
    for (let j = 0; j < 3; j++) {
      const sx = CX - 12 + ci * 12 + (j - 1) * 3;
      const ex = c.x + (j - 1) * 14;
      const d = `M${sx} ${trunkTop + 10} C${sx} ${trunkTop - 40} ${ex} ${c.anchorY + 60} ${ex} ${c.anchorY}`;
      tag(el('path', { d, stroke: c.col, class: 'mt-branch' }, gTrunk), [key]);
    }
  });

  // ── FLUJOS nodo → copa ──
  NODES.forEach((n) => {
    n.to.forEach((key, k) => {
      const c = CAN[key];
      const ex = c.x + (n.x - CX) * 0.06 + k * 6;
      const sy = n.y - 30;
      const d = `M${n.x} ${sy} C${n.x} ${sy - 90} ${ex} ${c.anchorY + 110} ${ex} ${c.anchorY + 4}`;
      tag(el('path', { d, stroke: c.col, class: 'mt-flow' }, gFlows), [n.id, key]);
    });
  });

  // ── COPA 1: integración multiescalar (3 placas) ──
  {
    const g = el('g', { class: 'mt-can', 'data-k': 'ms' }, gCan);
    tag(g, ['ms']);
    const levels = [
      { y: 130, n: 'Regional', s: 'Estructura ecológica' },
      { y: 215, n: 'Distrital', s: 'Sistemas estructurantes' },
      { y: 300, n: 'Local', s: '33 UPL' },
    ];
    levels.forEach((L, li) => {
      const f = plate(CAN.ms.x + 52, L.y, 118, 42);
      const lg = el('g', { class: 'mt-level' }, g);
      // espesor
      const [lx, ly] = f(0, 1), [bx, by] = f(1, 1), [rx, ry] = f(1, 0);
      el('polygon', { points: `${lx},${ly} ${bx},${by} ${bx},${by + 9} ${lx},${ly + 9}`, fill: '#0a0f38', stroke: 'rgba(95,224,176,.25)' }, lg);
      el('polygon', { points: `${bx},${by} ${rx},${ry} ${rx},${ry + 9} ${bx},${by + 9}`, fill: '#0d1446', stroke: 'rgba(95,224,176,.25)' }, lg);
      el('polygon', { points: poly(f, [[0, 0], [1, 0], [1, 1], [0, 1]]), fill: 'url(#mt-plate)', stroke: 'rgba(95,224,176,.55)', 'stroke-width': 1.2, class: 'mt-plate' }, lg);
      if (li === 0) {
        el('path', { d: smooth(f, [[0.05, 0.2], [0.3, 0.35], [0.45, 0.3], [0.6, 0.55], [0.8, 0.6], [0.98, 0.85]]), stroke: '#7cc4ff', 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round', class: 'mt-river' }, lg);
        [[0.15, 0.7], [0.25, 0.8], [0.7, 0.2], [0.82, 0.3], [0.4, 0.75], [0.6, 0.15], [0.9, 0.45]].forEach(([u, v]) => {
          const [x, y] = f(u, v);
          el('circle', { cx: x, cy: y - 4, r: 4.5, fill: '#3fbf8a', opacity: .9 }, lg);
          el('line', { x1: x, y1: y - 1, x2: x, y2: y + 3, stroke: '#2a8a64' }, lg);
        });
      } else if (li === 1) {
        [[[0, 0.5], [1, 0.5]], [[0.5, 0], [0.5, 1]], [[0.15, 0], [0.9, 1]]].forEach((seg, si) =>
          el('path', { d: pathOf(f, seg), stroke: ['#ff8f7a', '#ffb547', '#9b8cff'][si], 'stroke-width': 2.4, fill: 'none', opacity: .85 }, lg));
        for (let k = 0; k < 9; k++) {
          const u = 0.12 + (k % 3) * 0.32, v = 0.12 + Math.floor(k / 3) * 0.32;
          if (Math.abs(u - 0.5) < 0.1 || Math.abs(v - 0.5) < 0.1) continue;
          const [x, y] = f(u, v);
          el('rect', { x: x - 4, y: y - 14, width: 8, height: 14, fill: 'rgba(170,195,255,.5)', rx: 1 }, lg);
        }
      } else {
        for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) {
          const u = 0.08 + a * 0.24, v = 0.08 + b * 0.24;
          el('polygon', { points: poly(f, [[u, v], [u + 0.15, v], [u + 0.15, v + 0.15], [u, v + 0.15]]), fill: (a + b) % 3 === 0 ? 'rgba(95,224,176,.45)' : 'rgba(170,195,255,.28)' }, lg);
        }
      }
      txt(L.n, { x: 22, y: L.y - 4, class: 'mt-lv-n' }, g);
      txt(L.s, { x: 22, y: L.y + 12, class: 'mt-lv-s' }, g);
      if (li < 2) el('line', { x1: CAN.ms.x + 52, y1: L.y + 50, x2: CAN.ms.x + 52, y2: L.y + 45, class: 'mt-dash' }, g);
    });
  }

  // ── COPA 2: red de movilidad (placa urbana con líneas) ──
  {
    const g = el('g', { class: 'mt-can', 'data-k': 'mv' }, gCan);
    tag(g, ['mv']);
    const f = plate(CX, 225, 190, 96);
    const [lx, ly] = f(0, 1), [bx, by] = f(1, 1), [rx, ry] = f(1, 0);
    el('polygon', { points: `${lx},${ly} ${bx},${by} ${bx},${by + 12} ${lx},${ly + 12}`, fill: '#0a0f38', stroke: 'rgba(110,168,255,.3)' }, g);
    el('polygon', { points: `${bx},${by} ${rx},${ry} ${rx},${ry + 12} ${bx},${by + 12}`, fill: '#0d1446', stroke: 'rgba(110,168,255,.3)' }, g);
    el('polygon', { points: poly(f, [[0, 0], [1, 0], [1, 1], [0, 1]]), fill: 'url(#mt-plate)', stroke: 'rgba(110,168,255,.6)', 'stroke-width': 1.2, class: 'mt-plate' }, g);
    // retícula
    for (let k = 1; k < 8; k++) {
      el('path', { d: pathOf(f, [[k / 8, 0], [k / 8, 1]]), stroke: 'rgba(170,195,255,.08)' }, g);
      el('path', { d: pathOf(f, [[0, k / 8], [1, k / 8]]), stroke: 'rgba(170,195,255,.08)' }, g);
    }
    // peatonal
    const ped = [[[0.05, 0.7], [0.3, 0.62], [0.45, 0.85], [0.7, 0.8], [0.95, 0.95]], [[0.6, 0.05], [0.66, 0.3], [0.85, 0.42], [0.95, 0.6]]];
    ped.forEach((p) => el('path', { d: smooth(f, p), stroke: '#5fe0b0', 'stroke-width': 1.6, fill: 'none', 'stroke-dasharray': '1 5', 'stroke-linecap': 'round' }, g));
    // edificios
    const bld = [];
    for (let k = 0; k < 22; k++) {
      const u = 0.08 + ((k * 37) % 84) / 100, v = 0.08 + ((k * 53) % 84) / 100;
      bld.push([u, v, 10 + ((k * 29) % 34)]);
    }
    bld.sort((a, b) => (a[0] + a[1]) - (b[0] + b[1]));
    // metro: 5 líneas
    const metro = [
      { c: '#ffb547', p: [[0.0, 0.3], [0.35, 0.32], [0.55, 0.45], [1.0, 0.5]] },
      { c: '#ff6b5a', p: [[0.2, 0.0], [0.25, 0.4], [0.4, 0.6], [0.45, 1.0]] },
      { c: '#6ea8ff', p: [[0.0, 0.62], [0.4, 0.55], [0.7, 0.35], [1.0, 0.2]] },
      { c: '#9b8cff', p: [[0.55, 0.0], [0.5, 0.35], [0.62, 0.7], [0.8, 1.0]] },
      { c: '#5fe0b0', p: [[0.0, 0.92], [0.3, 0.8], [0.62, 0.7], [1.0, 0.75]] },
    ];
    metro.forEach((m, i) => {
      const d = smooth(f, m.p);
      el('path', { d, stroke: m.c, 'stroke-width': 7, fill: 'none', opacity: .18, 'stroke-linecap': 'round' }, g);
      el('path', { d, stroke: m.c, 'stroke-width': 2.6, fill: 'none', 'stroke-linecap': 'round' }, g);
      const tr = el('circle', { r: 3.4, fill: '#fff', filter: 'url(#mt-glow)' }, g);
      el('animateMotion', { dur: `${5 + i * 0.9}s`, repeatCount: 'indefinite', path: d, begin: `${i * 0.7}s` }, tr);
    });
    // 2 trenes regionales
    [[[-0.0, 0.08], [1.0, 0.12]], [[0.0, 0.45], [1.0, 0.98]]].forEach((p, i) => {
      const d = pathOf(f, p);
      el('path', { d, stroke: '#e6ecff', 'stroke-width': 1.6, fill: 'none', 'stroke-dasharray': '8 4', opacity: .75 }, g);
      const t = el('rect', { x: -7, y: -2.5, width: 14, height: 5, rx: 2, fill: '#e6ecff' }, g);
      el('animateMotion', { dur: `${8 + i * 2}s`, repeatCount: 'indefinite', path: d, rotate: 'auto' }, t);
    });
    // edificios (encima de líneas, prismas de vidrio)
    bld.forEach(([u, v, hgt], k) => {
      if (k % 2) return;
      const [x, y] = f(u, v);
      const w = 6;
      el('polygon', { points: `${x - w},${y} ${x},${y + 3.5} ${x},${y + 3.5 - hgt} ${x - w},${y - hgt}`, fill: 'rgba(80,110,230,.55)' }, g);
      el('polygon', { points: `${x},${y + 3.5} ${x + w},${y} ${x + w},${y - hgt} ${x},${y + 3.5 - hgt}`, fill: 'rgba(120,150,255,.65)' }, g);
      el('polygon', { points: `${x - w},${y - hgt} ${x},${y - hgt - 3.5} ${x + w},${y - hgt} ${x},${y + 3.5 - hgt}`, fill: 'rgba(200,215,255,.8)' }, g);
    });
    // cable aéreo
    const [c1x, c1y] = f(0.72, 0.02), [c2x, c2y] = f(0.98, 0.3);
    const cd = `M${c1x} ${c1y - 46} Q${(c1x + c2x) / 2} ${(c1y + c2y) / 2 - 30} ${c2x} ${c2y - 46}`;
    el('line', { x1: c1x, y1: c1y, x2: c1x, y2: c1y - 46, stroke: 'rgba(230,236,255,.6)' }, g);
    el('line', { x1: c2x, y1: c2y, x2: c2x, y2: c2y - 46, stroke: 'rgba(230,236,255,.6)' }, g);
    el('path', { d: cd, stroke: 'rgba(230,236,255,.8)', fill: 'none', 'stroke-width': 1.2 }, g);
    for (let i = 0; i < 2; i++) {
      const gd = el('rect', { x: -4, y: 0, width: 8, height: 8, rx: 2, fill: '#ff8f7a' }, g);
      el('animateMotion', { dur: '6s', repeatCount: 'indefinite', path: cd, begin: `${i * 3}s` }, gd);
    }
    // leyenda
    const leg = [['#ffb547', '5 líneas de metro', 'line'], ['#e6ecff', '2 trenes regionales', 'dash'], ['#ff8f7a', 'cables aéreos', 'box'], ['#5fe0b0', 'peatonal', 'dot']];
    let lxp = CX - 205;
    leg.forEach(([c, s2, kind]) => {
      if (kind === 'line') el('line', { x1: lxp, y1: 362, x2: lxp + 16, y2: 362, stroke: c, 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
      if (kind === 'dash') el('line', { x1: lxp, y1: 362, x2: lxp + 16, y2: 362, stroke: c, 'stroke-width': 1.6, 'stroke-dasharray': '5 3' }, g);
      if (kind === 'box') el('rect', { x: lxp + 4, y: 358, width: 8, height: 8, rx: 2, fill: c }, g);
      if (kind === 'dot') el('line', { x1: lxp, y1: 362, x2: lxp + 16, y2: 362, stroke: c, 'stroke-width': 2, 'stroke-dasharray': '1 4', 'stroke-linecap': 'round' }, g);
      const t = txt(s2, { x: lxp + 22, y: 366, class: 'mt-in' }, g);
      lxp += 30 + s2.length * 6.4;
    });
  }

  // ── COPA 3: sistema del cuidado (red de manzanas) ──
  {
    const g = el('g', { class: 'mt-can', 'data-k': 'cu' }, gCan);
    tag(g, ['cu']);
    const cx = CAN.cu.x, cy = 225;
    el('ellipse', { cx, cy: cy + 10, rx: 175, ry: 92, fill: 'rgba(255,143,122,.06)', stroke: 'rgba(255,143,122,.25)', 'stroke-dasharray': '2 6' }, g);
    const sats = [];
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 - Math.PI / 2;
      sats.push([cx + Math.cos(a) * 140, cy + 10 + Math.sin(a) * 72]);
    }
    sats.forEach(([x, y], i) => {
      const nx = sats[(i + 1) % sats.length];
      el('line', { x1: x, y1: y, x2: nx[0], y2: nx[1], stroke: 'rgba(255,181,71,.35)', 'stroke-width': 1.2 }, g);
      const d = `M${cx} ${cy + 10} L${x} ${y}`;
      el('path', { d, stroke: 'rgba(255,143,122,.55)', 'stroke-width': 1.6 }, g);
      const p = el('circle', { r: 2.4, fill: '#ffd2c8' }, g);
      el('animateMotion', { dur: '2.6s', repeatCount: 'indefinite', path: d, begin: `${i * 0.37}s` }, p);
    });
    const satIc = ['heart', 'house', 'tree', 'hands', 'scale', 'chart', 'leaf'];
    sats.forEach(([x, y], i) => {
      const f = plate(x, y + 8, 26, 12);
      el('polygon', { points: poly(f, [[0, 0], [1, 0], [1, 1], [0, 1]]), fill: 'rgba(255,181,71,.18)', stroke: 'rgba(255,181,71,.5)' }, g);
      el('circle', { cx: x, cy: y - 6, r: 13, fill: '#1a1440', stroke: '#ff8f7a', 'stroke-width': 1.3 }, g);
      el('path', { d: IC[satIc[i]], transform: `translate(${x - 7},${y - 13}) scale(.58)`, fill: 'none', stroke: '#ffd2c8', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
    });
    const hf = plate(cx, cy + 22, 48, 22);
    el('polygon', { points: poly(hf, [[0, 0], [1, 0], [1, 1], [0, 1]]), fill: 'rgba(255,143,122,.25)', stroke: '#ff8f7a' }, g);
    el('circle', { cx, cy: cy + 4, r: 24, fill: '#2a1840', stroke: '#ff8f7a', 'stroke-width': 1.6, filter: 'url(#mt-glow)' }, g);
    el('path', { d: IC.heart, transform: `translate(${cx - 12},${cy - 8}) scale(1)`, fill: 'rgba(255,143,122,.35)', stroke: '#ffe2dc', 'stroke-width': 1.6, 'stroke-linejoin': 'round' }, g);
    txt('Manzana del cuidado', { x: cx, y: cy + 58, 'text-anchor': 'middle', class: 'mt-in' }, g);
  }

  // títulos de copas
  Object.entries(CAN).forEach(([key, c]) => {
    const tx = key === 'ms' ? c.x + 30 : c.x;
    const g = tag(el('g', { class: 'mt-can-title', 'data-k': key }, gLabels), [key]);
    txt(c.name, { x: tx, y: 34, 'text-anchor': 'middle', class: 'mt-h' }, g);
    txt(c.sub, { x: tx, y: 54, 'text-anchor': 'middle', class: 'mt-hs', fill: c.col }, g);
  });

  // ── FILAS: políticas y retos ──
  const row = (y, label, sub, nodes) => {
    el('line', { x1: XS[0], y1: y, x2: XS[5], y2: y, class: 'mt-rowline' }, gRows);
    nodes.forEach((n) => {
      const g = el('g', { class: 'mt-node', 'data-k': n.id, tabindex: 0, role: 'button', 'aria-label': `${n.k}: ${n.d}` }, gRows);
      tag(g, [n.id, ...n.to]);
      const col = CAN[n.to[0]].col;
      el('circle', { cx: n.x, cy: n.y, r: 34, class: 'mt-halo', fill: col }, g);
      el('circle', { cx: n.x, cy: n.y, r: 27, class: 'mt-disc', stroke: col }, g);
      el('path', { d: IC[n.ic], transform: `translate(${n.x - 12},${n.y - 12})`, class: 'mt-ic' }, g);
      const words = n.k.split(' ');
      const t = el('text', { x: n.x, y: n.y + 48, 'text-anchor': 'middle', class: 'mt-nl' }, g);
      const lines = words.length > 1 && n.k.length > 10 ? [words.slice(0, Math.ceil(words.length / 2)).join(' '), words.slice(Math.ceil(words.length / 2)).join(' ')] : [n.k];
      lines.forEach((ln, li) => { const ts = el('tspan', { x: n.x, dy: li ? 15 : 0 }, t); ts.textContent = ln; });
      n.g = g;
    });
    const pg = el('g', { class: 'mt-pill' }, gRows);
    el('rect', { x: CX - 104, y: y - 30, width: 208, height: 60, rx: 30, fill: 'url(#mt-pill)', stroke: 'rgba(190,210,255,.55)', 'stroke-width': 1.2, filter: 'url(#mt-glow)' }, pg);
    txt(label, { x: CX, y: y - 3, 'text-anchor': 'middle', class: 'mt-pill-n' }, pg);
    txt(sub, { x: CX, y: y + 17, 'text-anchor': 'middle', class: 'mt-pill-s' }, pg);
  };
  row(POL_Y, '11 políticas', 'de largo plazo', POLICIES);
  row(RET_Y, '6 retos', 'estratégicos', RETOS);

  // ── base democrática ──
  const bl = el('g', { class: 'mt-base' }, gLabels);
  txt('Base democrática', { x: 40, y: H - 74, class: 'mt-h', 'text-anchor': 'start' }, bl);
  txt('Marco participativo de largo plazo', { x: 40, y: H - 52, class: 'mt-lv-s' }, bl);
  txt('para lo urbano y lo rural de Bogotá.', { x: 40, y: H - 36, class: 'mt-lv-s' }, bl);
  const br = el('g', { class: 'mt-base' }, gLabels);
  txt('37.909', { x: W - 40, y: H - 62, class: 'mt-big', 'text-anchor': 'end' }, br);
  txt('aportes ciudadanos · cabildos abiertos', { x: W - 40, y: H - 38, class: 'mt-lv-s', 'text-anchor': 'end' }, br);

  host.appendChild(svg);

  // ── interacción ──
  let pinned = null;
  const focus = (id) => {
    if (!id) {
      svg.classList.remove('is-focus');
      related.forEach((r) => r.e.classList.remove('on'));
      if (callout) callout.textContent = DEFAULT_MSG;
      return;
    }
    svg.classList.add('is-focus');
    const node = NODES.find((n) => n.id === id);
    const keys = new Set(node ? [id, ...node.to] : [id]);
    related.forEach((r) => {
      const hit = node ? (r.keys.has(id) || ([...r.keys].length === 1 && node.to.includes([...r.keys][0])))
                       : r.keys.has(id);
      r.e.classList.toggle('on', hit);
    });
    if (callout) {
      if (node) callout.textContent = `${node.k} → ${node.to.map((k) => CAN[k].name).join(' + ')}. ${node.d}`;
      else callout.textContent = `${CAN[id].name}: ${CAN[id].desc}`;
    }
    void keys;
  };
  svg.querySelectorAll('[data-k]').forEach((g) => {
    const id = g.getAttribute('data-k');
    g.addEventListener('pointerenter', () => { if (!pinned) focus(id); });
    g.addEventListener('pointerleave', () => { if (!pinned) focus(null); });
    g.addEventListener('focus', () => focus(id));
    g.addEventListener('blur', () => { if (!pinned) focus(null); });
    g.addEventListener('click', (e) => { e.stopPropagation(); pinned = pinned === id ? null : id; focus(pinned || id); if (!pinned) focus(null); });
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); g.dispatchEvent(new MouseEvent('click')); } });
  });
  svg.addEventListener('click', () => { pinned = null; focus(null); });
  document.getElementById('mot-reset-filter')?.addEventListener('click', () => { pinned = null; focus(null); });
})();
