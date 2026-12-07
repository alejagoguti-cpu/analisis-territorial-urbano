/* Diagrama de bucle causal (sección 5 del documento) con la estética de referencia:
   variables en cajas redondeadas con ícono, flechas curvas con insignia de polaridad,
   bucles coloreados con su identificador (R/B calculado), construcción paso a paso
   (metodología 5.1) y narrativa textual de la sección 5.2. Datos reales del POT al pasar el cursor. */
(() => {
  const old = document.getElementById('cld-canvas');
  if (!old) return;
  const box = old.parentElement; old.style.display = 'none'; box.classList.add('cld-box');
  const NS = 'http://www.w3.org/2000/svg';
  const W = 1200, H = 600;
  const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('class', 'cld-svg');
  svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'Diagrama de bucle causal del ciclo de impermeabilización y riesgo hídrico urbano');
  box.appendChild(svg);
  const tip = document.createElement('div'); tip.className = 'cld-tip'; box.appendChild(tip);
  const $ = (id) => document.getElementById(id);
  const el = (t, a = {}, p = svg) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; };
  const COL = { cad: '#d4f25c', b: '#5fd4b0', ext: '#ff8a7a' };
  svg.innerHTML = `<defs>${Object.entries(COL).map(([k, c]) => `<marker id="cl-${k}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="${c}"/></marker>`).join('')}
    <filter id="cl-glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>`;
  const gE = el('g'), gL = el('g'), gV = el('g'), gB = el('g'), gP = el('g');

  const IC = {
    U: 'M3 21h18M5 21V10l4-3v14M9 21V5l6-2v18M15 21V9l4 2v10',
    I: 'M3 8l9-4 9 4-9 4zM3 12l9 4 9-4M3 16l9 4 9-4',
    Q: 'M3 8c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 13c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 18c2-2 4-2 6 0s4 2 6 0 4-2 6 0',
    S: 'M3 16c2-2 4-2 6 0s4 2 6 0 4-2 6 0M5 12V6M19 12V6M3 6h4M17 6h4M8 9l4-4 4 4',
    F: 'M7 14a4 4 0 1 1 .5-8 5 5 0 0 1 9.5 1.5A3.5 3.5 0 1 1 17 14zM8 17l-1 3M12 17l-1 3M16 17l-1 3',
    C: 'M3 9h14a4 4 0 0 1 0 8H3zM3 9v8M7 9v8',
    T: 'M5 6l6 6-6 6M12 6l6 6-6 6',
    A: 'M12 3v9M8 7l4-4 4 4M3 16c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 20c2-2 4-2 6 0s4 2 6 0 4-2 6 0',
    M: 'M3 20c2-2 4-2 6 0s4 2 6 0 4-2 6 0M5 15V9l4-3 4 3v6M13 15v-4l3-2 3 2v4',
    G: 'M12 21v-8M12 13c-4 0-7-3-7-8 5 0 7 3 7 8zM12 13c4 0 7-3 7-8-5 0-7 3-7 8z',
  };
  // variables de la sección 5.2 (textuales); G = alternativa sistémica
  const V = {
    U: { t: 'Crecimiento del\nsuelo urbano', x: 130, y: 300 },
    I: { t: 'Área de\nimpermeabilización', x: 330, y: 105 },
    Q: { t: 'Caudal pico de\nescorrentía', x: 600, y: 105 },
    S: { t: 'Superación de la\ncapacidad del cauce', x: 880, y: 105 },
    F: { t: 'Frecuencia de\ninundaciones urbanas', x: 1070, y: 300 },
    C: { t: 'Inversión en\ncanalizaciones físicas', x: 880, y: 495 },
    T: { t: 'Velocidad de\ntránsito del agua', x: 600, y: 300 },
    A: { t: 'Pico de creciente\naguas abajo', x: 600, y: 495 },
    M: { t: 'Inundaciones en\nmunicipios colindantes', x: 320, y: 495 },
    G: { t: 'Infraestructura\nverde (SUDS)', x: 600, y: 495, suds: true },
  };
  // [origen, destino, polaridad, retardo, curvatura, modo]
  const E = [
    ['U', 'I', '+', 0, 0.2], ['I', 'Q', '+', 0, 0.08], ['Q', 'S', '+', 0, 0.08], ['S', 'F', '+', 0, 0.2],
    ['F', 'C', '+', 1, 0.2, 'mec'], ['C', 'T', '+', 1, -0.15, 'mec'], ['T', 'S', '−', 0, 0.15, 'mec'],
    ['T', 'A', '+', 0, 0, 'mec'], ['A', 'M', '+', 0, 0, 'mec'],
    ['F', 'G', '+', 1, -0.2, 'sis'], ['G', 'Q', '−', 0, 0.12, 'sis'], ['G', 'I', '−', 0, -0.25, 'sis'],
  ];
  const NOMBRES = { 'C,F,S,T': 'Alivio local por canalización', 'F,G,Q,S': 'Control en la fuente', 'F,G,I,Q,S': 'Desimpermeabilización' };
  const FIX = { 'Alivio local por canalización': [860, 300], 'Control en la fuente': [820, 330], 'Desimpermeabilización': [420, 330] };
  const NARR = [
    ['U', null, 'A medida que aumenta el Crecimiento del Suelo Urbano,'],
    ['I', 'U', 'se incrementa el Área de Impermeabilización,'],
    ['Q', 'I', 'lo que eleva el Caudal Pico de Escorrentía durante eventos lluviosos.'],
    ['S', 'Q', 'Esto genera una Superación de la Capacidad del Cauce'],
    ['F', 'S', 'e incrementa la Frecuencia de Inundaciones Urbanas.'],
    ['C', 'F', 'La respuesta tradicional (modelo mecanicista) consiste en aumentar la Inversión en Canalizaciones Físicas'],
    ['T', 'C', 'para acelerar el tránsito del agua.'],
    ['A', 'T', 'Sin embargo, acelerar el flujo transfiere el pico de creciente aguas abajo,'],
    ['M', 'A', 'exacerbando las inundaciones en municipios colindantes de la misma cuenca.'],
  ];
  let mode = 'mec', sel = null, loopSel = null, data = null, step = 3, narrT = null, visV = null, visE = null, nuevo = null;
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
      A: 'Río Tunjuelito entrega al río Bogotá (34,7 km de cauce en el encuadre, OSM)',
      M: 'Amenaza a ≤ 600 m del río Bogotá: 692 ha (POT 555, medido en el plano)',
      G: `Estructura Ecológica Principal: ${Math.round(S.eep)} km² · ${S.humedales} humedales (POT 555, OSM)`,
    };
  });

  const BW = 196, BH = 78;
  const rectHit = (k, x, y) => Math.abs(x - V[k].x) <= BW / 2 + 6 && Math.abs(y - V[k].y) <= BH / 2 + 6;
  function curve(a, b, k) {
    const A = V[a], B = V[b]; const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2, dx = B.x - A.x, dy = B.y - A.y;
    const cx = mx - dy * k, cy = my + dx * k;
    const P = (t) => [(1 - t) ** 2 * A.x + 2 * (1 - t) * t * cx + t * t * B.x, (1 - t) ** 2 * A.y + 2 * (1 - t) * t * cy + t * t * B.y];
    let t0 = 0, t1 = 1; while (t0 < 0.5 && rectHit(a, ...P(t0))) t0 += 0.005; while (t1 > 0.5 && rectHit(b, ...P(t1))) t1 -= 0.005;
    return { P, t0, t1 };
  }
  function loops() {
    const vs = vars(); const ed = act().filter(([a, b]) => vs.includes(a) && vs.includes(b)), adj = {}; ed.forEach(([a, b, s]) => { (adj[a] = adj[a] || []).push([b, s]); });
    const out = [], seen = new Set();
    const dfs = (st, cur, path, neg) => (adj[cur] || []).forEach(([nx, s]) => {
      const n2 = neg + (s === '−' ? 1 : 0);
      if (nx === st) { const key = [...path].sort().join(','); if (!seen.has(key)) { seen.add(key); out.push({ path: [...path], neg: n2, key }); } }
      else if (!path.includes(nx) && nx > st) dfs(st, nx, [...path, nx], n2);
    });
    Object.keys(V).forEach((k) => dfs(k, k, [k], 0));
    const ORD = ['U', 'I', 'Q', 'S', 'F', 'C', 'T', 'G', 'A', 'M']; const cnt = { R: 0, B: 0 };
    return out.map((l) => { const i0 = l.path.indexOf(ORD.find((o) => l.path.includes(o))); const type = l.neg % 2 ? 'B' : 'R'; cnt[type]++; return { ...l, path: l.path.slice(i0).concat(l.path.slice(0, i0)), type, id: type + cnt[type], name: NOMBRES[l.key] || 'Bucle' }; });
  }
  const edgeLoop = (L, a, b) => L.find((l) => l.path.includes(a) && l.path.indexOf(b) === (l.path.indexOf(a) + 1) % l.path.length);

  function draw() {
    [gE, gL, gV, gB, gP].forEach((g) => { g.innerHTML = ''; });
    const vs = vars(), ed = act(), L = loops();
    const down = new Set(); if (sel) { const walk = (k) => ed.forEach(([a, b]) => { if (a === k && !down.has(b)) { down.add(b); walk(b); } }); walk(sel); }
    const inLoop = loopSel ? L.find((l) => l.key === loopSel) : null;
    // vínculos
    ed.forEach(([a, b, s, del, k]) => {
      if (!vs.includes(a) || !vs.includes(b) || step < 2) return;
      if (visE && !visE.has(a + b)) return;
      const lp = edgeLoop(L, a, b); const tono = lp ? 'b' : (mode === 'mec' && (a === 'T' && b === 'A' || a === 'A')) ? 'ext' : 'cad';
      const c = curve(a, b, k); const pts = []; for (let t = c.t0; t < c.t1; t += 0.02) pts.push(c.P(t).map((n) => n.toFixed(1)).join(',')); pts.push(c.P(c.t1).map((n) => n.toFixed(1)).join(','));
      const hot = inLoop ? (lp && lp.key === inLoop.key) : sel ? ((a === sel || down.has(a)) && down.has(b)) : false;
      const dim = (sel || inLoop) && !hot; const esNuevo = nuevo === a + b;
      el('polyline', { points: pts.join(' '), class: `cv-e t-${tono}` + (hot ? ' hot' : '') + (dim ? ' dim' : '') + (esNuevo ? ' traza' : ''), pathLength: 1, 'marker-end': `url(#cl-${tono})` }, gE);
      const [mx, my] = c.P((c.t0 + c.t1) / 2);
      const g = el('g', { class: `cv-badge t-${tono}` + (dim ? ' dim' : '') + (esNuevo ? ' tarde' : ''), transform: `translate(${mx.toFixed(1)},${my.toFixed(1)})` }, gB);
      el('circle', { r: 13 }, g); const st = el('text', { y: 5, 'text-anchor': 'middle' }, g); st.textContent = s === '−' ? '−' : '+';
      if (del) { const [qx, qy] = c.P((c.t0 + c.t1) / 2 + 0.12), [qx2, qy2] = c.P((c.t0 + c.t1) / 2 + 0.13); const tx = qx2 - qx, ty = qy2 - qy, tl = Math.hypot(tx, ty) || 1; const ux = -ty / tl * 9, uy = tx / tl * 9; [-3, 3].forEach((o) => el('line', { x1: qx + tx / tl * o - ux, y1: qy + ty / tl * o - uy, x2: qx + tx / tl * o + ux, y2: qy + ty / tl * o + uy, class: `cv-del t-${tono}` + (dim ? ' dim' : '') }, gE)); }
    });
    // variables en cajas con ícono
    vs.forEach((k) => {
      if (visV && !visV.has(k)) return;
      const v = V[k]; const lp = L.find((l) => l.path.includes(k)); const tono = lp && step >= 3 ? 'b' : (mode === 'mec' && (k === 'A' || k === 'M')) ? 'ext' : 'cad';
      const dim = (sel && sel !== k && !down.has(k)) || (inLoop && !inLoop.path.includes(k));
      const g = el('g', { class: `cv-var t-${tono}` + (sel === k ? ' on' : '') + (nuevo === k ? ' nuevo on' : '') + (dim ? ' dim' : ''), transform: `translate(${v.x},${v.y})`, tabindex: 0, 'data-k': k }, gV);
      el('rect', { x: -BW / 2, y: -BH / 2, width: BW, height: BH, rx: 16, class: 'cv-box' }, g);
      el('path', { d: IC[k], transform: 'translate(-12,-35) scale(1)', class: 'cv-ic' }, g);
      const lines = v.t.split('\n'); const t = el('text', { y: 4, 'text-anchor': 'middle', class: 'cv-t' }, g);
      lines.forEach((ln, i) => { const ts = el('tspan', { x: 0, dy: i ? 17 : 0 }, t); ts.textContent = ln; });
      if (step === 1) { const ar = el('text', { y: BH / 2 + 18, 'text-anchor': 'middle', class: 'cv-up' }, g); ar.textContent = '↑↓ aumenta o disminuye'; }
      g.addEventListener('pointerenter', () => showTip(k)); g.addEventListener('pointerleave', () => { tip.style.opacity = 0; });
      g.addEventListener('click', () => { sel = sel === k ? null : k; loopSel = null; draw(); if (sel) pulse(sel); });
    });
    // identificadores de bucle
    if (step >= 3 && !visV) L.forEach((l) => {
      let [x, y] = FIX[l.name] || [l.path.reduce((a, k) => a + V[k].x, 0) / l.path.length, l.path.reduce((a, k) => a + V[k].y, 0) / l.path.length];
      const g = el('g', { class: 'cv-loop ' + l.type + (loopSel === l.key ? ' on' : '') + (nuevo === 'loops' ? ' pop' : ''), transform: `translate(${x},${y})`, tabindex: 0 }, gL);
      el('path', { d: 'M -20 -14 A 25 25 0 1 1 -14 21', class: 'cv-loop-arc' }, g);
      el('path', { d: 'M -22 13 L -14 21 L -11 11', class: 'cv-loop-arc' }, g);
      const t = el('text', { y: 8, 'text-anchor': 'middle', class: 'cv-loop-t' }, g); t.textContent = l.id;
      const n1 = el('text', { y: 54, 'text-anchor': 'middle', class: 'cv-loop-n' }, g); n1.textContent = l.name;
      const n2 = el('text', { y: 74, 'text-anchor': 'middle', class: 'cv-loop-s' }, g); n2.textContent = l.type === 'R' ? '(Reforzador)' : '(Balanceador)';
      g.addEventListener('click', () => { loopSel = loopSel === l.key ? null : l.key; sel = null; draw(); });
    });
    if (step >= 3 && !visV && mode === 'mec') { const t = el('text', { x: 460, y: 570, 'text-anchor': 'middle', class: 'cv-ext' }, gL); t.textContent = 'Transferencia aguas abajo · fuera de todo bucle de control'; }
    report(L);
  }

  function showTip(k) {
    const r = box.getBoundingClientRect(), v = V[k];
    tip.innerHTML = `<b>${v.t.replace('\n', ' ')}</b><span>${data ? data[k] : 'Cargando dato…'}</span>`;
    tip.style.left = `${(v.x / W) * r.width}px`; tip.style.top = `${((v.y - BH / 2) / H) * r.height}px`; tip.style.opacity = 1;
  }
  function pulse(start) {
    gP.innerHTML = ''; const ed = act(); const vs = vars(); const sign = { [start]: 1 }; const Q = [start]; const order = [];
    while (Q.length) { const a = Q.shift(); ed.forEach(([x, b, s, , k]) => { if (x !== a || sign[b] !== undefined || !vs.includes(b)) return; sign[b] = sign[a] * (s === '−' ? -1 : 1); order.push([a, b, k, sign[b]]); Q.push(b); }); }
    const mark = (k, sg) => { const m = el('text', { x: V[k].x + BW / 2 - 12, y: V[k].y - BH / 2 + 18, class: 'cv-sg ' + (sg > 0 ? 'up' : 'dn') }, gP); m.textContent = sg > 0 ? '▲' : '▼'; setTimeout(() => { m.style.transition = 'opacity .6s'; m.style.opacity = 0; setTimeout(() => m.remove(), 700); }, 3200); };
    mark(start, 1);
    order.forEach(([a, b, k, sg], i) => {
      const c = curve(a, b, k); const dot = el('circle', { r: 6, class: 'cv-dot ' + (sg > 0 ? 'up' : 'dn') }, gP); dot.style.opacity = 0;
      const t0 = performance.now() + i * 280;
      const stepf = (now) => { const f = Math.min(1, Math.max(0, (now - t0) / 650)); const [x, y] = c.P(c.t0 + (c.t1 - c.t0) * f); dot.setAttribute('cx', x); dot.setAttribute('cy', y); dot.style.opacity = f > 0 && f < 1 ? 1 : 0; if (f < 1) requestAnimationFrame(stepf); else mark(b, sg); };
      requestAnimationFrame(stepf);
    });
  }
  function report(L) {
    const st = $('cld-status-text'); if (st) st.textContent = mode === 'sis' ? 'ENFOQUE SISTÉMICO · SUDS (alternativa)' : 'ENFOQUE MECANICISTA · SECCIÓN 5.2';
    const lbox = $('cld-loops'); if (!lbox) return;
    const name = (k) => V[k].t.replace('\n', ' ').toLowerCase();
    lbox.innerHTML = L.map((l) => `<div class="loop ${l.type}${loopSel === l.key ? ' on' : ''}" data-key="${l.key}"><b>${l.id} · ${l.name}</b><span>${l.path.map(name).join(' → ')} → ${name(l.path[0])}</span><em>${l.neg} relación${l.neg === 1 ? '' : 'es'} negativa${l.neg === 1 ? '' : 's'} → ${l.type === 'R' ? 'reforzador' : 'balanceador'}</em></div>`).join('')
      + (mode === 'mec' ? '<div class="loop note"><span>Sección 5.2: acelerar el flujo transfiere el pico de creciente aguas abajo y exacerba las inundaciones en municipios colindantes. Esa cadena queda por fuera de todo bucle de control.</span></div>' : '<div class="loop note"><span>Alternativa sistémica: con SUDS los bucles balanceadores actúan en la fuente, sin transferir el pico aguas abajo.</span></div>');
    lbox.querySelectorAll('.loop[data-key]').forEach((d) => d.addEventListener('click', () => { loopSel = loopSel === d.dataset.key ? null : d.dataset.key; sel = null; draw(); }));
  }

  // metodología 5.1: pasos y construcción progresiva
  const pasos = document.createElement('div'); pasos.className = 'cld-pasos';
  pasos.innerHTML = '<span class="cp-t">Metodología 5.1 · construir el CLD</span>' + ['Variables', 'Polaridades', 'Bucles', 'Narrativa 5.2'].map((t, i) => `<button type="button" data-step="${i + 1}"><b>${i + 1}</b>${t}</button>`).join('');
  box.parentElement.insertBefore(pasos, box);
  const cap = document.createElement('div'); cap.className = 'cld-cap'; box.appendChild(cap);
  const TXT = { 1: '<b>Paso 1 · Identificación de variables.</b> Magnitudes o conceptos que pueden aumentar o disminuir.', 2: '<b>Paso 2 · Polaridades.</b> (+) la variable afectada cambia en la misma dirección; (−) relación inversa. ‖ indica retardo.', 3: '<b>Paso 3 · Bucles.</b> Reforzador (R): número par de relaciones negativas. Balanceador (B): número impar. Calculados automáticamente.' };
  const marcar = (n) => pasos.querySelectorAll('button').forEach((b) => b.classList.toggle('on', +b.dataset.step === n));
  function setStep(n) {
    clearTimeout(narrT); visV = null; visE = null; nuevo = null; sel = null; loopSel = null;
    if (n === 4) { construir(); return; }
    step = n; marcar(n); cap.innerHTML = TXT[n]; cap.classList.add('on'); draw();
  }
  function construir() {
    clearTimeout(narrT); mode = 'mec'; sel = null; loopSel = null; step = 3;
    const btn = $('cld-mode-btn'); if (btn) btn.textContent = 'Cambiar a enfoque SUDS';
    const SEQ = NARR.map(([v, from, txt]) => ({ v, e: from ? from + v : null, txt }));
    SEQ.push({ e: 'TS', txt: 'Cierre del bucle: al aumentar el tránsito del agua disminuye localmente la superación del cauce (−).' });
    SEQ.push({ loops: true, txt: 'Bucle detectado con una relación negativa → B1 «Alivio local por canalización» (balanceador). La transferencia aguas abajo queda por fuera del bucle.' });
    visV = new Set(); visE = new Set(); let k = 0;
    const paso = () => {
      const it = SEQ[k]; nuevo = it.v || it.e || 'loops';
      if (it.v) visV.add(it.v); if (it.e) visE.add(it.e); if (it.loops) { visV = null; visE = null; }
      draw();
      cap.innerHTML = '<b>Construcción ' + (k + 1) + '/' + SEQ.length + '</b> ' + SEQ.slice(0, k + 1).map((q, j) => (j === k ? '<em>' + q.txt + '</em>' : q.txt)).slice(-3).join(' ');
      cap.classList.add('on'); marcar(it.loops ? 3 : it.e ? 2 : 1);
      k++;
      if (k < SEQ.length) narrT = setTimeout(paso, it.v ? 1500 : 1300);
      else narrT = setTimeout(() => { nuevo = null; draw(); marcar(4); cap.innerHTML = '<b>Diagrama completo.</b> Clic en una variable para ver su árbol de efectos, en el bucle para aislarlo, o cambia al enfoque SUDS. <button type="button" class="cp-re">↺ Repetir construcción</button>'; cap.querySelector('.cp-re').onclick = construir; }, 3500);
    };
    paso();
  }
  pasos.addEventListener('click', (e) => { const b = e.target.closest('[data-step]'); if (b) setStep(+b.dataset.step); });
  $('cld-mode-btn')?.addEventListener('click', () => { clearTimeout(narrT); visV = null; visE = null; nuevo = null; step = 3; mode = mode === 'mec' ? 'sis' : 'mec'; sel = null; loopSel = null; $('cld-mode-btn').textContent = mode === 'sis' ? 'Volver a canalización' : 'Cambiar a enfoque SUDS'; marcar(3); draw(); });
  $('cld-pulse-btn')?.addEventListener('click', () => pulse(sel || 'U'));
  const start = () => {
    setStep(3);
    let hecho = false;
    new IntersectionObserver((ents, ob) => { if (!hecho && ents.some((e) => e.isIntersecting)) { hecho = true; ob.disconnect(); setTimeout(construir, 500); } }, { threshold: 0.45 }).observe(box);
  };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(start); else start();
})();
