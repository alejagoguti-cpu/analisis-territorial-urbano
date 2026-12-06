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
  const pasos = document.createElement('div'); pasos.className = 'cld-pasos';
  pasos.innerHTML = '<span class="cp-t">Metodología 5.1 · construir el CLD</span>' +
    ['Variables', 'Polaridades', 'Bucles', 'Narrativa 5.2'].map((t, i) => `<button type="button" data-step="${i + 1}"><b>${i + 1}</b>${t}</button>`).join('');
  box.parentElement.insertBefore(pasos, box);
  const cap = document.createElement('div'); cap.className = 'cld-cap'; box.appendChild(cap);
  const TXT = { 1: '<b>Paso 1 · Identificación de variables.</b> Magnitudes o conceptos que pueden aumentar o disminuir.', 2: '<b>Paso 2 · Polaridades.</b> (+) la variable afectada cambia en la misma dirección; (−) relación inversa. ‖ indica retardo.', 3: '<b>Paso 3 · Bucles.</b> Reforzador (R): número par de relaciones negativas. Balanceador (B): número impar. Calculados automáticamente.' };
  function setStep(n) {
    clearTimeout(narrT); step = Math.min(n, 3); narr = -1; visV = null; visE = null; nuevo = null;
    pasos.querySelectorAll('button').forEach((b) => b.classList.toggle('on', +b.dataset.step === n));
    if (n === 4) { construir(); return; }
    cap.innerHTML = TXT[n]; cap.classList.add('on'); draw();
  }
  // construcción progresiva estilo Vensim
  function construir() {
    clearTimeout(narrT); mode = 'mec'; sel = null; loopSel = null; step = 3;
    const SEQ = [];
    NARR.forEach(([v, from, txt]) => { SEQ.push({ v, e: from ? from + v : null, txt }); });
    SEQ.push({ e: 'TS', txt: 'Cierre del bucle: al aumentar el tránsito del agua disminuye localmente la superación del cauce (−).' });
    SEQ.push({ loops: true, txt: 'Bucle balanceador detectado: una relación negativa → B1 «Alivio local por canalización». La cadena hacia los municipios colindantes queda por fuera del bucle.' });
    visV = new Set(); visE = new Set(); nuevo = null; let k = 0;
    const paso = () => {
      const it = SEQ[k]; nuevo = it.v || it.e || 'loops';
      if (it.v) visV.add(it.v); if (it.e) visE.add(it.e);
      if (it.loops) { visV = null; visE = null; }
      narr = k; draw();
      const hecho = SEQ.slice(0, k + 1).map((q, j) => (j === k ? '<em>' + q.txt + '</em>' : q.txt));
      cap.innerHTML = '<b>Construcción ' + (k + 1) + '/' + SEQ.length + '</b> ' + hecho.slice(-3).join(' ');
      cap.classList.add('on');
      pasos.querySelectorAll('button').forEach((b) => b.classList.toggle('on', +b.dataset.step === (it.loops ? 3 : it.e ? 2 : 1)));
      k++;
      if (k < SEQ.length) narrT = setTimeout(paso, it.v ? 1500 : 1300);
      else narrT = setTimeout(() => { narr = -1; nuevo = null; draw(); cap.innerHTML = '<b>Diagrama completo.</b> Haz clic en una variable para ver su árbol de efectos, en el bucle para aislarlo, o cambia al enfoque SUDS. <button type="button" class="cp-re">↺ Repetir construcción</button>'; cap.querySelector('.cp-re').onclick = construir; pasos.querySelectorAll('button').forEach((b) => b.classList.toggle('on', +b.dataset.step === 4)); }, 3500);
    };
    paso();
  }
  pasos.addEventListener('click', (e) => { const b = e.target.closest('[data-step]'); if (b) setStep(+b.dataset.step); });
  const tip = document.createElement('div'); tip.className = 'cld-tip'; box.appendChild(tip);
  const $ = (id) => document.getElementById(id);
  const el = (t, a = {}, p = svg) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; };
  svg.innerHTML = `<defs>
    <marker id="cl-ap" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#e8f0ea"/></marker>
    <marker id="cl-an" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#ff8a7a"/></marker>
    <marker id="cl-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#d4f25c"/></marker>
  </defs>`;
  const gE = el('g'), gL = el('g'), gV = el('g'), gP = el('g');

  // Variables de la sección 5.2 del documento (nombres textuales). SUDS = alternativa sistémica.
  const V = {
    U: { t: 'Crecimiento del\nSuelo Urbano', x: 150, y: 290 },
    I: { t: 'Área de\nImpermeabilización', x: 330, y: 135 },
    Q: { t: 'Caudal Pico\nde Escorrentía', x: 590, y: 85 },
    S: { t: 'Superación de la\nCapacidad del Cauce', x: 860, y: 140 },
    F: { t: 'Frecuencia de\nInundaciones Urbanas', x: 1030, y: 320 },
    C: { t: 'Inversión en\nCanalizaciones Físicas', x: 850, y: 485 },
    T: { t: 'Velocidad de\nTránsito del Agua', x: 590, y: 400 },
    A: { t: 'Pico de Creciente\nAguas Abajo', x: 470, y: 585 },
    M: { t: 'Inundaciones en\nMunicipios Colindantes', x: 170, y: 520 },
    G: { t: 'Infraestructura Verde\n(SUDS) · alternativa', x: 590, y: 290, suds: true },
  };
  // [origen, destino, polaridad, retardo, curvatura, modo]
  const E = [
    ['U', 'I', '+', 0, 0.16], ['I', 'Q', '+', 0, 0.1], ['Q', 'S', '+', 0, 0.1], ['S', 'F', '+', 0, 0.16],
    ['F', 'C', '+', 1, 0.2, 'mec'], ['C', 'T', '+', 1, -0.1, 'mec'], ['T', 'S', '−', 0, -0.18, 'mec'],
    ['T', 'A', '+', 0, -0.12, 'mec'], ['A', 'M', '+', 0, -0.12, 'mec'],
    ['F', 'G', '+', 1, 0.12, 'sis'], ['G', 'Q', '−', 0, 0.12, 'sis'], ['G', 'I', '−', 0, -0.2, 'sis'],
  ];
  const NOMBRES = { 'C,F,S,T': 'Alivio local por canalización', 'F,G,Q,S': 'Control en la fuente', 'F,G,I,Q,S': 'Desimpermeabilización' };
  // Narrativa textual de la sección 5.2
  const NARR = [
    ['U', null, 'A medida que aumenta el Crecimiento del Suelo Urbano,'],
    ['I', 'U', 'se incrementa el Área de Impermeabilización,'],
    ['Q', 'I', 'lo que eleva el Caudal Pico de Escorrentía durante eventos lluviosos.'],
    ['S', 'Q', 'Esto genera una Superación de la Capacidad del Cauce'],
    ['F', 'S', 'e incrementa la Frecuencia de Inundaciones Urbanas.'],
    ['C', 'F', 'La respuesta tradicional de la ingeniería civil (modelo mecanicista) consiste en aumentar la Inversión en Canalizaciones Físicas'],
    ['T', 'C', 'para acelerar el tránsito del agua.'],
    ['A', 'T', 'Sin embargo, acelerar el flujo transfiere el pico de creciente aguas abajo,'],
    ['M', 'A', 'exacerbando las inundaciones en municipios colindantes de la misma cuenca.'],
  ];
  let mode = 'mec', sel = null, loopSel = null, data = null, step = 3, narr = -1, narrT = null, visV = null, visE = null, nuevo = null;
  const act = () => E.filter((e) => !e[5] || e[5] === mode);
  const vars = () => Object.keys(V).filter((k) => (mode === 'sis' ? !['C', 'T', 'A', 'M'].includes(k) : !V[k].suds));

  if (window.MapaBogota) window.MapaBogota.load().then((d) => {
    const S = d.stats; data = {
      U: `Suelo urbano ${Math.round(S.urbano * 100).toLocaleString('es-CO')} ha · expansión ${Math.round(S.expansion * 100).toLocaleString('es-CO')} ha (POT 555)`,
      I: 'Coeficiente de escorrentía: urbano 0,75 (supuesto) · cubiertas 0,95 (Chow 1988)',
      Q: 'Método racional Q = C·i·A: el simulador 6.1 calcula ΔQp por política',
      S: `Amenaza por desbordamiento en el encuadre: ${S.inund.toFixed(1).replace('.', ',')} km² (POT 555)`,
      F: 'Amenaza por inundación, categorías 1, 2 y 3 (POT 555)',
      C: 'Variable de decisión del enfoque mecanicista',
      T: 'Canalizar reduce rugosidad y acelera el tránsito de la creciente',
      A: 'Río Tunjuelito entrega al río Bogotá: 34,7 km de cauce en el encuadre (OSM)',
      M: 'Amenaza a ≤ 600 m del río Bogotá: 692 ha (POT 555, medido en el plano)',
      G: `Estructura Ecológica Principal: ${Math.round(S.eep)} km² · ${S.humedales} humedales (POT 555, OSM)`,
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
    const ORD = ['U', 'I', 'Q', 'S', 'F', 'C', 'T', 'G', 'A', 'M'];
    return out.map((l) => { const i0 = l.path.indexOf(ORD.find((o) => l.path.includes(o))); return { ...l, path: l.path.slice(i0).concat(l.path.slice(0, i0)), type: l.neg % 2 ? 'B' : 'R', name: NOMBRES[l.key] || 'Bucle' }; });
  }

  function draw() {
    [gE, gL, gV, gP].forEach((g) => { g.innerHTML = ''; });
    const vs = vars();
    const narrSet = new Set(NARR.slice(0, narr + 1).map((n) => n[0]));
    vs.forEach((k) => {
      if (visV && !visV.has(k)) return;
      const v = V[k]; const g = el('g', { class: 'cv-var' + (sel === k ? ' on' : '') + (nuevo === k ? ' nuevo on' : ''), 'data-k': k, tabindex: 0 }, gV);
      const hit = el('rect', { class: 'cv-hit', rx: 8 }, g);
      const lines = v.t.split('\n'); const t = el('text', { x: v.x, y: v.y - (lines.length - 1) * 11 + 6, 'text-anchor': 'middle', class: 'cv-t' }, g);
      lines.forEach((ln, i) => { const ts = el('tspan', { x: v.x, dy: i ? 22 : 0 }, t); ts.textContent = ln; });
      if (step === 1) { const ar = el('text', { x: v.x, y: v.y + (lines.length) * 12 + 12, 'text-anchor': 'middle', class: 'cv-up' }, g); ar.textContent = '↑↓ aumenta o disminuye'; }
      const b = t.getBBox(); bb[k] = { cx: b.x + b.width / 2, cy: b.y + b.height / 2, rx: b.width / 2 + 14, ry: b.height / 2 + 12 };
      hit.setAttribute('x', b.x - 10); hit.setAttribute('y', b.y - 6); hit.setAttribute('width', b.width + 20); hit.setAttribute('height', b.height + 12);
      g.addEventListener('pointerenter', () => showTip(k)); g.addEventListener('pointerleave', () => { tip.style.opacity = 0; });
      g.addEventListener('click', () => { sel = sel === k ? null : k; loopSel = null; draw(); if (sel) pulse(sel); });
    });
    const ed = act(); const down = new Set();
    if (sel) { const walk = (k) => ed.forEach(([a, b]) => { if (a === k && !down.has(b)) { down.add(b); walk(b); } }); walk(sel); }
    const L = loops(); const inLoop = loopSel ? L.find((l) => l.key === loopSel) : null;
    ed.forEach(([a, b, s, del, k]) => {
      if (!vs.includes(a) || !vs.includes(b) || step < 2) return;
      if (visE && !visE.has(a + b)) return;
      const esNuevo = nuevo === a + b;
      const c = curve(a, b, k); const pts = []; for (let t = c.t0; t < c.t1; t += 0.02) pts.push(c.P(t).map((n) => n.toFixed(1)).join(',')); pts.push(c.P(c.t1).map((n) => n.toFixed(1)).join(','));
      const inL = inLoop && inLoop.path.includes(a) && inLoop.path.indexOf(b) === (inLoop.path.indexOf(a) + 1) % inLoop.path.length;
      const hot = inL || (!inLoop && sel && (a === sel || down.has(a)) && down.has(b));
      const dim = (sel || inLoop) && !hot;
      el('polyline', { points: pts.join(' '), class: 'cv-e' + (s === '−' ? ' neg' : '') + (hot || esNuevo ? ' hot' : '') + (dim ? ' dim' : '') + (esNuevo ? ' traza' : ''), pathLength: 1, 'marker-end': `url(#${hot ? 'cl-ah' : s === '−' ? 'cl-an' : 'cl-ap'})` }, gE);
      const [px1, py1] = c.P(c.t1 - 0.08), [px2, py2] = c.P(c.t1 - 0.03); const nx = -(py2 - py1), ny = px2 - px1, nl = Math.hypot(nx, ny) || 1;
      const sp = el('text', { x: (px1 + nx / nl * 14).toFixed(1), y: (py1 + ny / nl * 14 + 6).toFixed(1), 'text-anchor': 'middle', class: 'cv-pol' + (s === '−' ? ' neg' : '') + (dim ? ' dim' : '') + (esNuevo ? ' tarde' : '') }, gE); sp.textContent = s;
      if (del) { const tm = (c.t0 + c.t1) / 2; const [mx, my] = c.P(tm), [mx2, my2] = c.P(tm + 0.01); const tx = mx2 - mx, ty = my2 - my, tl = Math.hypot(tx, ty) || 1; const ux = -ty / tl * 8, uy = tx / tl * 8; [-3, 3].forEach((o) => el('line', { x1: mx + tx / tl * o - ux, y1: my + ty / tl * o - uy, x2: mx + tx / tl * o + ux, y2: my + ty / tl * o + uy, class: 'cv-del' + (dim ? ' dim' : '') }, gE)); }
    });
    const count = { R: 0, B: 0 };
    L.forEach((l) => {
      count[l.type]++; l.id = l.type + count[l.type];
      if (step < 3 || visV) return;
      let x = 0, y = 0; l.path.forEach((k) => { x += V[k].x; y += V[k].y; }); x /= l.path.length; y /= l.path.length;
      const FIX = { 'Alivio local por canalización': [835, 330], 'Control en la fuente': [760, 225], 'Desimpermeabilización': [430, 230] };
      if (FIX[l.name]) [x, y] = FIX[l.name];
      const g = el('g', { class: 'cv-loop ' + l.type + (loopSel === l.key ? ' on' : '') + (nuevo === 'loops' ? ' pop' : ''), transform: `translate(${x.toFixed(0)},${y.toFixed(0)})`, tabindex: 0 }, gL);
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
      + (mode === 'mec' ? '<div class="loop note"><span>Sección 5.2: acelerar el flujo transfiere el pico de creciente aguas abajo y exacerba las inundaciones en municipios colindantes. Esa cadena queda por fuera de todo bucle de control.</span></div>' : '<div class="loop note"><span>Con SUDS los bucles balanceadores actúan en la fuente: retienen e infiltran antes de que el caudal llegue al cauce, sin transferir el pico aguas abajo.</span></div>');
    lbox.querySelectorAll('.loop[data-key]').forEach((d) => d.addEventListener('click', () => { loopSel = loopSel === d.dataset.key ? null : d.dataset.key; sel = null; draw(); }));
  }

  $('cld-mode-btn')?.addEventListener('click', () => { clearTimeout(narrT); narr = -1; step = 3; mode = mode === 'mec' ? 'sis' : 'mec'; sel = null; loopSel = null; $('cld-mode-btn').textContent = mode === 'sis' ? 'Volver a canalización' : 'Cambiar a enfoque SUDS'; draw(); });
  $('cld-pulse-btn')?.addEventListener('click', () => pulse(sel || 'U'));
  const start = () => {
    setStep(3);
    let hecho = false;
    new IntersectionObserver((ents, ob) => { if (!hecho && ents.some((e) => e.isIntersecting)) { hecho = true; ob.disconnect(); setTimeout(construir, 500); } }, { threshold: 0.45 }).observe(box);
  };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(start); else start();
})();
