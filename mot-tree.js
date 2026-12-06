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
    ms: { name: 'Integración multiescalar', sub: 'Regional · Distrital · Local', col: '#5fe0b0', x: 215, anchorY: 385,
      desc: 'Conecta la estructura ecológica regional con el Distrito y las 33 Unidades de Planeamiento Local (UPL).' },
    mv: { name: 'Red de movilidad descarbonizada', sub: 'Metro · trenes · cables · peatón', col: '#d3f479', x: CX, anchorY: 380,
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
    <linearGradient id="mt-plate" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7c9a2a" stop-opacity=".55"/><stop offset="1" stop-color="#2d3615" stop-opacity=".85"/></linearGradient>
    <linearGradient id="mt-side" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#59701a" stop-opacity=".9"/><stop offset="1" stop-color="#1e240d" stop-opacity=".9"/></linearGradient>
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
    ms: { layers: ['suelo', 'eep', 'humedal', 'rios', 'upl'], leg: (S) => `EEP ${Math.round(S.eep)} km² · ${S.humedales} humedales · ${S.upl} UPL` },
    mv: { layers: ['suelo', 'tm', 'ferrea', 'metro', 'cable'], leg: (S) => `Metro ${Math.round(S.metroKm)} km · férrea ${Math.round(S.ferreaKm)} km · ${S.cableN} cables · TM ${Math.round(S.tmKm)} km` },
    cu: { layers: ['suelo', 'upl', 'cuidado'], leg: (S) => `${S.cuidado} manzanas · ${S.cuidadoExist} existentes · ${S.cuidado - S.cuidadoExist} proyectadas` },
  };
  const LR = 138, LY = 212;
  Object.entries(LENS).forEach(([key, L]) => {
    const c = CAN[key]; const cx = key === 'ms' ? c.x + 30 : c.x;
    const g = el('g', { class: 'mt-can', 'data-k': key }, gCan);
    tag(g, [key]);
    const cp = el('clipPath', { id: 'mt-clip-' + key }, defs); el('circle', { cx, cy: LY, r: LR }, cp);
    el('circle', { cx, cy: LY, r: LR + 10, fill: c.col, opacity: .08, filter: 'url(#mt-glow)' }, g);
    el('circle', { cx, cy: LY, r: LR, fill: '#1b210c' }, g);
    const img = el('image', { x: cx - LR, y: LY - LR, width: LR * 2, height: LR * 2, 'clip-path': `url(#mt-clip-${key})`, preserveAspectRatio: 'xMidYMid slice' }, g);
    el('circle', { cx, cy: LY, r: LR, fill: 'none', stroke: c.col, 'stroke-opacity': .6, 'stroke-width': 1.4, class: 'mt-plate' }, g);
    const lg = txt('', { x: cx, y: LY + LR + 22, 'text-anchor': 'middle', class: 'mt-in' }, g);
    if (window.renderLente) window.renderLente(L.layers, (d, bbox) => { const b = bbox(d.capas.suelo, (s) => s.k === 1); return { cx: b.cx, cy: b.cy, w: Math.max(b.w, b.h) * 1.02 }; }).then((url) => {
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
