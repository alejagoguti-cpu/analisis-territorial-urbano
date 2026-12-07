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
  const DEFAULT_MSG = 'Pasa el cursor sobre un instrumento para seguir su recorrido; haz clic para abrir su plano real.';

  // Punto 2 del documento: marco normativo e instrumentos de planificación local
  const CAN = {
    ms: { name: '1:25.000 · Cuenca (POMCA)', sub: 'Nivel regional y ambiental · CAR', col: '#5fd4b0', x: 215, anchorY: 385,
      desc: 'La CAR evalúa la amenaza a escala regional (1:25.000): determinante de superior jerarquía.' },
    mv: { name: 'POT municipal', sub: 'Clasificación del suelo · EEP', col: '#d3f479', x: CX, anchorY: 380,
      desc: 'El municipio incorpora las zonas de amenaza alta como áreas en condición de amenaza o de riesgo, con uso condicionado.' },
    cu: { name: '1:5.000 – 1:2.000 · Estudio detallado', sub: 'Riesgo mitigable / no mitigable', col: '#ff8f7a', x: 985, anchorY: 380,
      desc: 'Para licenciar, estudios detallados califican el riesgo: suelo de protección u obras de mitigación (Decreto 1077 de 2015).' },
  };

  const IC = {
    bike: 'M6 17a3 3 0 1 0 0-.1M18 17a3 3 0 1 0 0-.1M6 17l4-7h5l3 7M10 10l-1-3H7M15 10l-2 7',
    leaf: 'M5 19c0-8 5-13 14-14 0 9-5 14-13 14M5 19l7-7',
    house: 'M4 11l8-6 8 6M6 10v9h12v-9M10 19v-5h4v5',
    gender: 'M12 13a4 4 0 1 0 0-.1M12 13v8M9 18h6M15 6l4-4M16 2h3v3',
    hall: 'M3 20h18M5 20v-9M9 20v-9M15 20v-9M19 20v-9M3 11l9-6 9 6z',
    plus: 'M12 5v14M5 12h14',
    warn: 'M12 3l9 16H3zM12 10v4M12 17v.1',
    doc: 'M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5',
    layers: 'M12 3l9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5',
    tree: 'M12 21v-6M7 15a5 5 0 0 1 1-9 5 5 0 0 1 8 0 5 5 0 0 1 1 9z',
    chart: 'M4 20h16M6 16l4-4 3 3 6-7M15 8h4v4',
    heart: 'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z',
    hands: 'M3 12l4-4 5 3 5-3 4 4M7 8l5 7 5-7M9 15l3 3 3-3',
    scale: 'M12 4v16M7 20h10M5 8h14M5 8l-2 6a3 3 0 0 0 4 0zM19 8l-2 6a3 3 0 0 0 4 0z',
  };

  const XS = [190, 320, 450, 750, 880, 1010];
  const POL_Y = 545, RET_Y = 680;
  // fila superior: nivel municipal · fila inferior: nivel regional (POMCA)
  const POLICIES = [
    { id: 'p1', k: 'POT', ic: 'hall', to: ['mv'], d: 'Plan de Ordenamiento Territorial: municipios con más de 100.000 habitantes.' },
    { id: 'p2', k: 'PBOT', ic: 'hall', to: ['mv'], d: 'Plan Básico de Ordenamiento Territorial: entre 30.001 y 100.000 habitantes.' },
    { id: 'p3', k: 'EOT', ic: 'hall', to: ['mv'], d: 'Esquema de Ordenamiento Territorial: menos de 30.000 habitantes.' },
    { id: 'p4', k: 'Clasificación del suelo', ic: 'layers', to: ['mv'], d: 'Urbano, rural, de expansión urbana y de protección (Ley 388 de 1997; Decreto 1077 de 2015).' },
    { id: 'p5', k: 'Estructura Ecológica Principal', ic: 'leaf', to: ['mv', 'ms'], d: 'El POT define la Estructura Ecológica Principal municipal.' },
    { id: 'p6', k: 'Condición de amenaza', ic: 'warn', to: ['cu', 'mv'], d: 'Las zonas de amenaza alta del POMCA entran al POT como áreas de uso condicionado.' },
  ];
  const RETOS = [
    { id: 'r1', k: 'Zonificación ambiental', ic: 'tree', to: ['ms'], d: 'Áreas de conservación y protección frente a áreas de uso múltiple, a escala 1:25.000.' },
    { id: 'r2', k: 'Componente programático', ic: 'chart', to: ['ms'], d: 'Proyectos de restauración, conservación y saneamiento del recurso hídrico.' },
    { id: 'r3', k: 'Gestión del riesgo', ic: 'warn', to: ['ms', 'cu'], d: 'Zonas de amenaza alta por movimientos en masa, inundaciones y avenidas torrenciales.' },
    { id: 'r4', k: 'Determinante superior', ic: 'scale', to: ['mv'], d: 'Ley 388 de 1997, art. 10: obligatorio al formular, revisar o actualizar el POT.' },
    { id: 'r5', k: 'Autoridad: la CAR', ic: 'hands', to: ['ms'], d: 'La Corporación Autónoma Regional formula el POMCA (Decreto 1076 de 2015).' },
    { id: 'r6', k: 'No reglamenta predios', ic: 'doc', to: ['mv'], d: 'Fija determinantes; el municipio reglamenta los usos del suelo en su POT.' },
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
    <linearGradient id="mt-plate" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7c9a2a" stop-opacity=".55"/><stop offset="1" stop-color="#162a35" stop-opacity=".85"/></linearGradient>
    <linearGradient id="mt-side" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#284d62" stop-opacity=".9"/><stop offset="1" stop-color="#0e1b23" stop-opacity=".9"/></linearGradient>
    <radialGradient id="mt-root" cx="50%" cy="100%" r="70%"><stop offset="0" stop-color="#c4f04c" stop-opacity=".45"/><stop offset="1" stop-color="#c4f04c" stop-opacity="0"/></radialGradient>
    <linearGradient id="mt-pill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#add835"/><stop offset="1" stop-color="#6d8a1d"/></linearGradient>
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
  const rootCols = ['#5fe0b0', '#d3f479', '#d3f477', '#ff8f7a', '#ffb547', '#d7f586'];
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
    el('rect', { x: x - 16, y: y - 11, width: 32, height: 22, rx: 8, fill: 'rgba(214, 245, 130,.16)', stroke: 'rgba(229, 249, 176,.45)' }, g);
    el('path', { d: `M${x - 6} ${y + 11} l-4 7 l9 -7`, fill: 'rgba(214, 245, 130,.16)', stroke: 'rgba(229, 249, 176,.45)' }, g);
    for (let k = -1; k <= 1; k++) el('circle', { cx: x + k * 7, cy: y, r: 1.8, fill: '#f1fbd3' }, g);
  });

  // ── TRONCO ──
  const trunkCols = ['#5fe0b0', '#5fe0b0', '#d3f479', '#d3f479', '#d3f477', '#d3f479', '#ff8f7a', '#ff8f7a'];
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

  // ── COPAS: lentes con mapa real de Bogotá ──
  const LENS = {
    ms: { layers: ['suelo', 'eep', 'rios', 'inund'], leg: (S) => `Amenaza ${S.inund.toFixed(1).replace('.', ',')} km² · ${S.rios} ríos · escala de cuenca`, zoom: 1.25 },
    mv: { layers: ['suelo', 'eep', 'upl'], leg: (S) => `Urbano ${Math.round(S.urbano * 100).toLocaleString('es-CO')} ha · expansión ${Math.round(S.expansion * 100).toLocaleString('es-CO')} ha · ${S.upl} UPL` },
    cu: { layers: ['suelo', 'rios', 'inund', 'eep'], leg: () => 'Amenaza cat. 1–3 en el Tunjuelo · predio a predio', detalle: true },
  };
  const LR = 138, LY = 212;
  Object.entries(LENS).forEach(([key, L]) => {
    const c = CAN[key]; const cx = key === 'ms' ? c.x + 30 : c.x;
    const g = el('g', { class: 'mt-can', 'data-k': key }, gCan);
    tag(g, [key]);
    const cp = el('clipPath', { id: 'mt-clip-' + key }, defs); el('circle', { cx, cy: LY, r: LR }, cp);
    el('circle', { cx, cy: LY, r: LR + 10, fill: c.col, opacity: .08, filter: 'url(#mt-glow)' }, g);
    el('circle', { cx, cy: LY, r: LR, fill: '#0d1920' }, g);
    const img = el('image', { x: cx - LR, y: LY - LR, width: LR * 2, height: LR * 2, 'clip-path': `url(#mt-clip-${key})`, preserveAspectRatio: 'xMidYMid slice' }, g);
    el('circle', { cx, cy: LY, r: LR, fill: 'none', stroke: c.col, 'stroke-opacity': .6, 'stroke-width': 1.4, class: 'mt-plate' }, g);
    const lg = txt('', { x: cx, y: LY + LR + 22, 'text-anchor': 'middle', class: 'mt-in' }, g);
    if (window.renderLente) window.renderLente(L.layers, (d, bbox) => { if (L.detalle) { const big = d.capas.inund.filter((f) => f.k === 3).map((f) => bbox([f])).sort((a, b) => b.w * b.h - a.w * a.h)[0]; return { cx: big.cx, cy: big.cy, w: Math.max(big.w, big.h) * 1.15 }; } const b = bbox(d.capas.suelo, (s) => s.k === 1); return { cx: b.cx, cy: b.cy, w: Math.max(b.w, b.h) * (L.zoom || 1.02) }; }).then((url) => {
      img.setAttribute('href', url);
      window.MapaBogota.load().then((d) => { lg.textContent = L.leg(d.stats); });
    });
  });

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
    el('rect', { x: CX - 104, y: y - 30, width: 208, height: 60, rx: 30, fill: 'url(#mt-pill)', stroke: 'rgba(235, 250, 195,.55)', 'stroke-width': 1.2, filter: 'url(#mt-glow)' }, pg);
    txt(label, { x: CX, y: y - 3, 'text-anchor': 'middle', class: 'mt-pill-n' }, pg);
    txt(sub, { x: CX, y: y + 17, 'text-anchor': 'middle', class: 'mt-pill-s' }, pg);
  };
  row(POL_Y, 'Nivel municipal', 'POT · PBOT · EOT', POLICIES);
  row(RET_Y, 'Nivel regional', 'POMCA · CAR', RETOS);

  // ── base democrática ──
  const bl = el('g', { class: 'mt-base' }, gLabels);
  txt('Base normativa', { x: 40, y: H - 74, class: 'mt-h', 'text-anchor': 'start' }, bl);
  txt('Ley 388 de 1997 (art. 10) · Decreto 1076 de 2015', { x: 40, y: H - 52, class: 'mt-lv-s' }, bl);
  txt('Decretos 1077 de 2015, 1232 de 2020 y 1807 de 2014', { x: 40, y: H - 36, class: 'mt-lv-s' }, bl);
  const br = el('g', { class: 'mt-base' }, gLabels);
  txt('3 niveles', { x: W - 40, y: H - 62, class: 'mt-big', 'text-anchor': 'end' }, br);
  txt('jerarquía normativa · 1:25.000 → 1:2.000', { x: W - 40, y: H - 38, class: 'mt-lv-s', 'text-anchor': 'end' }, br);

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
