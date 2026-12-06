/* Diagrama de bucle causal con convenciones de dinámica de sistemas (estilo Vensim/Stella):
   variables como texto, flechas curvas con polaridad en la punta, marcas de retardo ‖,
   identificadores de bucle (R/B con flecha circular) en el centro de cada ciclo.
   Polaridad de bucles y propagación de efectos CALCULADAS. Indicadores reales del POT 555 al pasar el cursor.
   Basado en la sección 5.2: ciclo de impermeabilización y riesgo hídrico urbano. */
(() => {
  const old = document.getElementById('cld-canvas');
  if (!old) return;
  const box = old.parentElement; old.style.display = 'none'; box.classList.add('cld-box');
  const NS = 'http://www.w3.org/2000/svg';
  const W = 1200, H = 640;
  const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('class', 'cld-svg');
  svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'Diagrama de bucle causal del ciclo de impermeabilización y riesgo hídrico');
  box.appendChild(svg);
  const tip = document.createElement('div'); tip.className = 'cld-tip'; box.appendChild(tip);
  const $ = (id) => document.getElementById(id);
  const el = (t, a = {}, p = svg) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; };
  svg.innerHTML = `<defs>
    <marker id="cl-ap" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#e8f0ea"/></marker>
    <marker id="cl-an" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#ff8a7a"/></marker>
    <marker id="cl-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#d4f25c"/></marker>
  </defs>`;
  const gE = el('g'), gL = el('g'), gV = el('g'), gP = el('g');

  const V = {
    U: { t: 'Crecimiento del\nsuelo urbano', x: 150, y: 300 },
    I: { t: 'Área\nimpermeable', x: 310, y: 150 },
    Q: { t: 'Caudal pico de\nescorrentía', x: 560, y: 95 },
    S: { t: 'Superación de la\ncapacidad del cauce', x: 815, y: 150 },
    F: { t: 'Frecuencia de\ninundaciones urbanas', x: 975, y: 315 },
    C: { t: 'Inversión en\ncanalizaciones físicas', x: 805, y: 470 },
    K: { t: 'Capacidad hidráulica\ndel cauce', x: 1085, y: 175 },
    P: { t: 'Percepción de\nseguridad', x: 455, y: 480 },
    Vv: { t: 'Velocidad de\ntránsito del flujo', x: 640, y: 590 },
    D: { t: 'Inundaciones aguas abajo\n(municipios vecinos)', x: 270, y: 590 },
    G: { t: 'Infraestructura\nverde (SUDS)', x: 640, y: 320, suds: true },
    R: { t: 'Retención e\ninfiltración', x: 430, y: 270, suds: true },
  };
  // [origen, destino, polaridad, retardo, curvatura, modo]
  const E = [
    ['U', 'I', '+', 0, 0.18], ['I', 'Q', '+', 0, 0.12], ['Q', 'S', '+', 0, 0.12], ['S', 'F', '+', 0, 0.18],
    ['F', 'C', '+', 1, 0.2, 'mec'], ['C', 'K', '+', 1, -0.35, 'mec'], ['K', 'S', '−', 0, 0.25, 'mec'],
    ['C', 'P', '+', 0, -0.12, 'mec'], ['P', 'U', '+', 1, 0.2, 'mec'], ['C', 'Vv', '+', 0, 0.2, 'mec'], ['Vv', 'D', '+', 0, 0.12, 'mec'],
    ['F', 'U', '−', 1, -0.22],
    ['F', 'G', '+', 1, 0.15, 'sis'], ['G', 'R', '+', 0, 0.1, 'sis'], ['R', 'Q', '−', 0, -0.2, 'sis'], ['G', 'I', '−', 0, -0.25, 'sis'],
  ];
  const NOMBRES = { 'C,F,K,S': 'Respuesta local', 'C,F,I,P,Q,S,U': 'Efecto dique', 'F,I,Q,S,U': 'Freno por riesgo', 'F,G,Q,R,S': 'Control en la fuente', 'F,G,I,Q,S': 'Desimpermeabilización' };
  let mode = 'mec', sel = null, loopSel = null, data = null;
  const act = () => E.filter((e) => !e[5] || e[5] === mode);
  const vars = () => Object.keys(V).filter((k) => (mode === 'sis' ? !['C', 'K', 'P', 'Vv'].includes(k) : !V[k].suds));

  if (window.MapaBogota) window.MapaBogota.load().then((d) => {
    const S = d.stats; data = {
      U: `Suelo urbano ${Math.round(S.urbano * 100).toLocaleString('es-CO')} ha · expansión ${Math.round(S.expansion * 100).toLocaleString('es-CO')} ha (POT 555)`,
      I: 'Coeficiente de escorrentía: urbano 0,75 (supuesto) · cubiertas 0,95 (Chow 1988)',
      Q: 'Método racional Q = C·i·A: el simulador 6.1 calcula ΔQp por política',
      S: `Amenaza por desbordamiento en el encuadre: ${S.inund.toFixed(1).replace('.', ',')} km² (POT 555)`,
      F: 'Amenaza por inundación, categorías 1, 2 y 3 (POT 555)',
      C: 'Variable de decisión del enfoque mecanicista',
      K: 'Río Tunjuelito: 34,7 km de cauce en el encuadre (OSM)',
      P: 'Efecto dique: la obra hace percibir segura la zona y atrae ocupación (Tobin, 1995)',
      Vv: 'Canalizar reduce rugosidad y acelera el tránsito de la creciente',
      D: 'Amenaza a ≤ 600 m del río Bogotá: 692 ha (POT 555, medido en el plano)',
      G: `Estructura Ecológica Principal: ${Math.round(S.eep)} km² · ${S.humedales} humedales (POT 555, OSM)`,
      R: 'SUDS: retención, infiltración y laminación en la fuente',
    };
  });

  const bb = {};
  const ellipseHit = (k, x, y) => { const b = bb[k]; return b && ((x - b.cx) / b.rx) ** 2 + ((y - b.cy) / b.ry) ** 2 <= 1; };
  function curve(a, b, k) {
    const A = V[a], B = V[b]; const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2, dx = B.x - A.x, dy = B.y - A.y;
    const cx = mx - dy * k, cy = my + dx * k;
    const P = (t) => [(1 - t) ** 2 * A.x + 2 * (1 - t) * t * cx + t * t * B.x, (1 - t) ** 2 * A.y + 2 * (1 - t) * t * cy + t * t * B.y];
    let t0 = 0, t1 = 1; while (t0 < 0.5 && ellipseHit(a, ...P(t0))) t0 += 0.01; while (t1 > 0.5 && ellipseHit(b, ...P(t1))) t1 -= 0.01;
    return { P, t0, t1 };
  }
  function loops() {
    const ed = act().filter(([a, b]) => vars().includes(a) && vars().includes(b)), adj = {}; ed.forEach(([a, b, s]) => { (adj[a] = adj[a] || []).push([b, s]); });
    const out = [], seen = new Set();
    const dfs = (st, cur, path, neg) => (adj[cur] || []).forEach(([nx, s]) => {
      const n2 = neg + (s === '−' ? 1 : 0);
      if (nx === st) { const key = [...path].sort().join(','); if (!seen.has(key)) { seen.add(key); out.push({ path: [...path], neg: n2, key }); } }
      else if (!path.includes(nx) && nx > st) dfs(st, nx, [...path, nx], n2);
    });
    Object.keys(V).forEach((k) => dfs(k, k, [k], 0));
    const ORD = ['U', 'I', 'Q', 'S', 'F', 'C', 'K', 'P', 'G', 'R', 'Vv', 'D'];
    return out.map((l) => { const i0 = l.path.indexOf(ORD.find((o) => l.path.includes(o))); return { ...l, path: l.path.slice(i0).concat(l.path.slice(0, i0)), type: l.neg % 2 ? 'B' : 'R', name: NOMBRES[l.key] || 'Bucle' }; });
  }

  function draw() {
    [gE, gL, gV, gP].forEach((g) => { g.innerHTML = ''; });
    const vs = vars();
    vs.forEach((k) => {
      const v = V[k]; const g = el('g', { class: 'cv-var' + (sel === k ? ' on' : ''), 'data-k': k, tabindex: 0 }, gV);
      const hit = el('rect', { class: 'cv-hit', rx: 8 }, g);
      const lines = v.t.split('\n'); const t = el('text', { x: v.x, y: v.y - (lines.length - 1) * 11 + 6, 'text-anchor': 'middle', class: 'cv-t' }, g);
      lines.forEach((ln, i) => { const ts = el('tspan', { x: v.x, dy: i ? 22 : 0 }, t); ts.textContent = ln; });
      const b = t.getBBox(); bb[k] = { cx: b.x + b.width / 2, cy: b.y + b.height / 2, rx: b.width / 2 + 14, ry: b.height / 2 + 12 };
      hit.setAttribute('x', b.x - 10); hit.setAttribute('y', b.y - 6); hit.setAttribute('width', b.width + 20); hit.setAttribute('height', b.height + 12);
      g.addEventListener('pointerenter', () => showTip(k)); g.addEventListener('pointerleave', () => { tip.style.opacity = 0; });
      g.addEventListener('click', () => { sel = sel === k ? null : k; loopSel = null; draw(); if (sel) pulse(sel); });
    });
    const ed = act(); const down = new Set();
    if (sel) { const walk = (k) => ed.forEach(([a, b]) => { if (a === k && !down.has(b)) { down.add(b); walk(b); } }); walk(sel); }
    const L = loops(); const inLoop = loopSel ? L.find((l) => l.key === loopSel) : null;
    ed.forEach(([a, b, s, del, k]) => {
      if (!vs.includes(a) || !vs.includes(b)) return;
      const c = curve(a, b, k); const pts = []; for (let t = c.t0; t < c.t1; t += 0.02) pts.push(c.P(t).map((n) => n.toFixed(1)).join(',')); pts.push(c.P(c.t1).map((n) => n.toFixed(1)).join(','));
      const inL = inLoop && inLoop.path.includes(a) && inLoop.path.indexOf(b) === (inLoop.path.indexOf(a) + 1) % inLoop.path.length;
      const hot = inL || (!inLoop && sel && (a === sel || down.has(a)) && down.has(b));
      const dim = (sel || inLoop) && !hot;
      el('polyline', { points: pts.join(' '), class: 'cv-e' + (s === '−' ? ' neg' : '') + (hot ? ' hot' : '') + (dim ? ' dim' : ''), 'marker-end': `url(#${hot ? 'cl-ah' : s === '−' ? 'cl-an' : 'cl-ap'})` }, gE);
      const [px1, py1] = c.P(c.t1 - 0.08), [px2, py2] = c.P(c.t1 - 0.03); const nx = -(py2 - py1), ny = px2 - px1, nl = Math.hypot(nx, ny) || 1;
      const sp = el('text', { x: (px1 + nx / nl * 14).toFixed(1), y: (py1 + ny / nl * 14 + 6).toFixed(1), 'text-anchor': 'middle', class: 'cv-pol' + (s === '−' ? ' neg' : '') + (dim ? ' dim' : '') }, gE); sp.textContent = s;
      if (del) { const tm = (c.t0 + c.t1) / 2; const [mx, my] = c.P(tm), [mx2, my2] = c.P(tm + 0.01); const tx = mx2 - mx, ty = my2 - my, tl = Math.hypot(tx, ty) || 1; const ux = -ty / tl * 8, uy = tx / tl * 8; [-3, 3].forEach((o) => el('line', { x1: mx + tx / tl * o - ux, y1: my + ty / tl * o - uy, x2: mx + tx / tl * o + ux, y2: my + ty / tl * o + uy, class: 'cv-del' + (dim ? ' dim' : '') }, gE)); }
    });
    const count = { R: 0, B: 0 };
    L.forEach((l) => {
      let x = 0, y = 0; l.path.forEach((k) => { x += V[k].x; y += V[k].y; }); x /= l.path.length; y /= l.path.length;
      const FIX = { 'Respuesta local': [985, 240], 'Efecto dique': [640, 380], 'Freno por riesgo': [560, 225], 'Desimpermeabilización': [470, 205], 'Control en la fuente': [700, 210] };
      if (FIX[l.name]) [x, y] = FIX[l.name];
      count[l.type]++; l.id = l.type + count[l.type];
      const g = el('g', { class: 'cv-loop ' + l.type + (loopSel === l.key ? ' on' : ''), transform: `translate(${x.toFixed(0)},${y.toFixed(0)})`, tabindex: 0 }, gL);
      el('circle', { r: 26, class: 'cv-loop-bg' }, g);
      el('path', { d: 'M -14 -9 A 17 17 0 1 1 -9 14', class: 'cv-loop-arc' }, g);
      el('path', { d: 'M -15 9 L -9 14 L -7 7', class: 'cv-loop-arc' }, g);
      const t = el('text', { x: 1, y: 6, 'text-anchor': 'middle', class: 'cv-loop-t' }, g); t.textContent = l.id;
      const n = el('text', { x: 0, y: 44, 'text-anchor': 'middle', class: 'cv-loop-n' }, g); n.textContent = l.name;
      g.addEventListener('click', () => { loopSel = loopSel === l.key ? null : l.key; sel = null; draw(); });
    });
    report(L);
  }

  function showTip(k) {
    const r = box.getBoundingClientRect(), v = V[k];
    tip.innerHTML = `<b>${v.t.replace('\n', ' ')}</b><span>${data ? data[k] : 'Cargando dato…'}</span>`;
    tip.style.left = `${(v.x / W) * r.width}px`; tip.style.top = `${(bb[k] ? bb[k].cy - bb[k].ry : v.y) / H * r.height}px`; tip.style.opacity = 1;
  }

  function pulse(start) {
    gP.innerHTML = ''; const ed = act(); const vs = vars(); const sign = { [start]: 1 }; const Q = [start]; const order = [];
    while (Q.length) { const a = Q.shift(); ed.forEach(([x, b, s, , k]) => { if (x !== a || sign[b] !== undefined || !vs.includes(b)) return; sign[b] = sign[a] * (s === '−' ? -1 : 1); order.push([a, b, k, sign[b]]); Q.push(b); }); }
    const mark = (k, sg) => { const b = bb[k]; if (!b) return; const m = el('text', { x: (b.cx + b.rx - 2).toFixed(0), y: (b.cy - b.ry + 12).toFixed(0), class: 'cv-sg ' + (sg > 0 ? 'up' : 'dn') }, gP); m.textContent = sg > 0 ? '▲' : '▼'; setTimeout(() => { m.style.transition = 'opacity .6s'; m.style.opacity = 0; setTimeout(() => m.remove(), 700); }, 3200); };
    mark(start, 1);
    order.forEach(([a, b, k, sg], i) => {
      const c = curve(a, b, k); const dot = el('circle', { r: 5, class: 'cv-dot ' + (sg > 0 ? 'up' : 'dn') }, gP); dot.style.opacity = 0;
      const t0 = performance.now() + i * 280;
      const step = (now) => { const f = Math.min(1, Math.max(0, (now - t0) / 650)); const [x, y] = c.P(c.t0 + (c.t1 - c.t0) * f); dot.setAttribute('cx', x); dot.setAttribute('cy', y); dot.style.opacity = f > 0 && f < 1 ? 1 : 0;
        if (f < 1) requestAnimationFrame(step); else mark(b, sg); };
      requestAnimationFrame(step);
    });
  }

  function report(L) {
    const st = $('cld-status-text'); if (st) st.textContent = mode === 'sis' ? 'ENFOQUE SISTÉMICO · SUDS' : 'ENFOQUE MECANICISTA · CANALIZACIÓN';
    const lbox = $('cld-loops'); if (!lbox) return;
    const name = (k) => V[k].t.replace('\n', ' ').toLowerCase();
    lbox.innerHTML = L.map((l) => `<div class="loop ${l.type}${loopSel === l.key ? ' on' : ''}" data-key="${l.key}"><b>${l.id} · ${l.name}</b><span>${l.path.map(name).join(' → ')} → ${name(l.path[0])}</span><em>${l.neg} relación${l.neg === 1 ? '' : 'es'} negativa${l.neg === 1 ? '' : 's'} → ${l.type === 'R' ? 'reforzador' : 'balanceador'}</em></div>`).join('')
      + (mode === 'mec' ? '<div class="loop note"><span>La canalización alivia el bucle local (B) pero acelera el flujo y transfiere el pico a los municipios vecinos: las inundaciones aguas abajo quedan por fuera de todo bucle de control.</span></div>' : '<div class="loop note"><span>Con SUDS los bucles balanceadores actúan en la fuente: retienen e infiltran antes de que el caudal llegue al cauce, sin transferir el pico aguas abajo.</span></div>');
    lbox.querySelectorAll('.loop[data-key]').forEach((d) => d.addEventListener('click', () => { loopSel = loopSel === d.dataset.key ? null : d.dataset.key; sel = null; draw(); }));
  }

  $('cld-mode-btn')?.addEventListener('click', () => { mode = mode === 'mec' ? 'sis' : 'mec'; sel = null; loopSel = null; $('cld-mode-btn').textContent = mode === 'sis' ? 'Volver a canalización' : 'Cambiar a enfoque SUDS'; draw(); });
  $('cld-pulse-btn')?.addEventListener('click', () => pulse(sel || 'U'));
  const start = () => { draw(); setTimeout(() => pulse('U'), 900); };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(start); else start();
})();
