/* Matriz de poder e interés (Mendelow) con actores reales del ordenamiento de Bogotá.
   Posiciones por fase = valoración analítica (se pueden arrastrar para recalibrar);
   cuadrante, estrategia y grados de influencia se recalculan en vivo. */
(() => {
  const svg = document.getElementById('stakeholder-svg');
  if (!svg) return;
  const info = document.getElementById('stakeholder-info');
  const NS = 'http://www.w3.org/2000/svg';
  const W = 540, H = 330, M = { l: 54, r: 14, t: 14, b: 40 };
  const sc = (v) => 9 + v * 0.8, us = (v) => (v - 9) / 0.8;
  const X = (p) => M.l + sc(p) / 100 * (W - M.l - M.r), Y = (i) => H - M.b - sc(i) / 100 * (H - M.t - M.b);
  const XQ = (p) => M.l + p / 100 * (W - M.l - M.r), YQ = (i) => H - M.b - i / 100 * (H - M.t - M.b);
  const iX = (x) => Math.max(0, Math.min(100, us((x - M.l) / (W - M.l - M.r) * 100))), iY = (y) => Math.max(0, Math.min(100, us((H - M.b - y) / (H - M.t - M.b) * 100)));
  const TIPO = { amb: '#5fd4b0', ins: '#d4f25c', inf: '#cfe9e4', soc: '#ff8a7a', pri: '#ffb547', con: '#b9c4bd' };
  // [poder, interés] por fase 01–04
  const A = [
    { id: 'car', n: 'CAR Cundinamarca', t: 'amb', d: 'Autoridad ambiental; formula el POMCA del río Bogotá (determinante de superior jerarquía).', pal: 'Cofinanciar estudios detallados 1:2.000 con el municipio.', f: [[72, 92], [70, 82], [72, 88], [70, 80]] },
    { id: 'sdp', n: 'Secretaría Distrital de Planeación', t: 'ins', d: 'Formula y hace seguimiento al POT (Decreto 555 de 2021) y las UPL.', pal: 'Incorporar la amenaza y la EEP en la norma de cada UPL.', f: [[94, 74], [92, 70], [94, 78], [92, 84]] },
    { id: 'idiger', n: 'IDIGER', t: 'ins', d: 'Gestión del riesgo; califica el riesgo mitigable o no mitigable.', pal: 'Priorizar estudios 1:2.000 donde hay ocupación informal.', f: [[62, 60], [66, 84], [68, 90], [66, 80]] },
    { id: 'eaab', n: 'Acueducto de Bogotá (EAAB)', t: 'inf', d: 'Drenaje pluvial, rondas y canales; ejecuta obras hidráulicas.', pal: 'Pasar de canalizar a SUDS y parques inundables.', f: [[86, 38], [80, 62], [82, 70], [78, 80]] },
    { id: 'concejo', n: 'Concejo de Bogotá', t: 'ins', d: 'Control político y aprobación de instrumentos y presupuesto.', pal: 'Ligar el presupuesto a metas de reducción de amenaza.', f: [[76, 20], [74, 26], [84, 50], [84, 64]] },
    { id: 'jac', n: 'Juntas de Acción Comunal', t: 'soc', d: 'Comunidades en zonas de amenaza y borde urbano; viven el desacople.', pal: 'Modelación participativa y cabildos con decisión vinculante.', f: [[18, 62], [20, 74], [24, 92], [46, 90]] },
    { id: 'camacol', n: 'Camacol (constructores)', t: 'pri', d: 'Oferta formal de vivienda; responde a cargas y licencias.', pal: 'Cargas urbanísticas atadas a drenaje sostenible.', f: [[58, 44], [60, 48], [64, 62], [60, 56]] },
    { id: 'cuenca', n: 'Consejo de Cuenca río Bogotá', t: 'soc', d: 'Instancia de participación del POMCA.', pal: 'Mediación entre municipios aguas arriba y aguas abajo.', f: [[30, 70], [32, 72], [36, 80], [52, 84]] },
    { id: 'acad', n: 'Academia (universidades)', t: 'con', d: 'Modelación hidráulica, CLD y ABM independientes.', pal: 'Validar los modelos con datos abiertos y talleres.', f: [[26, 38], [34, 62], [36, 70], [44, 76]] },
  ];
  const INF = [['car', 'sdp'], ['idiger', 'sdp'], ['eaab', 'sdp'], ['concejo', 'sdp'], ['sdp', 'camacol'], ['jac', 'concejo'], ['camacol', 'concejo'], ['cuenca', 'car'], ['acad', 'idiger'], ['jac', 'cuenca']];
  const Q = (p, i) => p >= 50 && i >= 50 ? ['Gestionar de cerca', 'q1'] : p >= 50 ? ['Mantener satisfecho', 'q2'] : i >= 50 ? ['Mantener informado', 'q3'] : ['Monitorear', 'q4'];
  let fase = 0, sel = null, drag = null;
  const pos = A.map((a) => [...a.f[0]]);

  const el = (t, at = {}, p = svg) => { const e = document.createElementNS(NS, t); for (const k in at) e.setAttribute(k, at[k]); p.appendChild(e); return e; };
  svg.innerHTML = `<defs><marker id="st-ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="rgba(220,235,225,.55)"/></marker></defs>`;
  svg.classList.add('st-svg');
  // cuadrantes
  const mx = X(50), my = Y(50);
  [[mx, M.t, W - M.r - mx, my - M.t, 'q1'], [mx, my, W - M.r - mx, H - M.b - my, 'q2'], [M.l, M.t, mx - M.l, my - M.t, 'q3'], [M.l, my, mx - M.l, H - M.b - my, 'q4']].forEach(([x, y, w, h, q]) => el('rect', { x, y, width: w, height: h, class: 'st-q ' + q, 'data-q': q }));
  const ql = { q1: ['Gestionar de cerca', W - M.r - 8, M.t + 16, 'end'], q2: ['Mantener satisfecho', W - M.r - 8, H - M.b - 8, 'end'], q3: ['Mantener informado', M.l + 8, M.t + 16, 'start'], q4: ['Monitorear', M.l + 8, H - M.b - 8, 'start'] };
  const qcount = {};
  Object.entries(ql).forEach(([q, [t, x, y, a]]) => { const tx = el('text', { x, y, 'text-anchor': a, class: 'st-ql' }); tx.textContent = t; qcount[q] = el('text', { x, y: y + (q === 'q1' || q === 'q3' ? 14 : -14), 'text-anchor': a, class: 'st-qc' }); });
  el('line', { x1: mx, y1: M.t, x2: mx, y2: H - M.b, class: 'st-mid' }); el('line', { x1: M.l, y1: my, x2: W - M.r, y2: my, class: 'st-mid' });
  const ax1 = el('text', { x: (M.l + W - M.r) / 2, y: H - 12, 'text-anchor': 'middle', class: 'st-ax' }); ax1.textContent = 'Poder institucional / económico →';
  const ax2 = el('text', { x: 16, y: (M.t + H - M.b) / 2, 'text-anchor': 'middle', class: 'st-ax', transform: `rotate(-90 16 ${(M.t + H - M.b) / 2})` }); ax2.textContent = 'Interés en el territorio →';
  const gI = el('g'), gA = el('g');
  const G = A.map((a, k) => {
    const g = el('g', { class: 'st-a', tabindex: 0, 'data-k': k }, gA);
    el('circle', { r: 13, class: 'st-halo', fill: TIPO[a.t] }, g);
    el('circle', { r: 7, class: 'st-dot', stroke: TIPO[a.t] }, g);
    const t = el('text', { y: -13, 'text-anchor': 'middle', class: 'st-n' }, g); t.textContent = a.n.replace(' (constructores)', '').replace(' (universidades)', '').replace('Acueducto de Bogotá (EAAB)', 'EAAB').replace('Secretaría Distrital de Planeación', 'SDP').replace('Consejo de Cuenca río Bogotá', 'Consejo de Cuenca').replace('Juntas de Acción Comunal', 'JAC · comunidades');
    g.addEventListener('pointerdown', (e) => { drag = k; svg.setPointerCapture(e.pointerId); select(k); });
    g.addEventListener('click', () => select(k));
    return g;
  });
  const lines = INF.map(([a, b]) => ({ a: A.findIndex((x) => x.id === a), b: A.findIndex((x) => x.id === b), e: el('line', { class: 'st-inf', 'marker-end': 'url(#st-ar)' }, gI) }));

  function render() {
    A.forEach((a, k) => { const [p, i] = pos[k]; G[k].setAttribute('transform', `translate(${X(p).toFixed(1)},${Y(i).toFixed(1)})`); G[k].classList.toggle('on', sel === k); G[k].classList.toggle('dim', sel !== null && sel !== k && !INF.some(([x, y]) => (A[sel].id === x && a.id === y) || (A[sel].id === y && a.id === x))); });
    lines.forEach(({ a, b, e }) => { const [x1, y1] = [X(pos[a][0]), Y(pos[a][1])], [x2, y2] = [X(pos[b][0]), Y(pos[b][1])]; const L = Math.hypot(x2 - x1, y2 - y1) || 1, s = 11 / L;
      e.setAttribute('x1', x1 + (x2 - x1) * s); e.setAttribute('y1', y1 + (y2 - y1) * s); e.setAttribute('x2', x2 - (x2 - x1) * s); e.setAttribute('y2', y2 - (y2 - y1) * s);
      e.classList.toggle('on', sel === a || sel === b); e.classList.toggle('dim', sel !== null && sel !== a && sel !== b); });
    const c = { q1: 0, q2: 0, q3: 0, q4: 0 }; pos.forEach(([p, i]) => { c[Q(p, i)[1]]++; });
    Object.entries(c).forEach(([q, n]) => { qcount[q].textContent = `${n} actor${n === 1 ? '' : 'es'}`; });
    svg.querySelectorAll('.st-q').forEach((r) => r.classList.toggle('hot', sel !== null && Q(...pos[sel])[1] === r.dataset.q));
    if (info) {
      if (sel === null) info.innerHTML = `<b>Fase ${String(fase + 1).padStart(2, '0')}</b> · ${c.q1} actores para gestionar de cerca. Haz clic en un actor para ver su ficha; arrástralo para recalibrar su poder o interés.`;
      else { const a = A[sel], [p, i] = pos[sel], q = Q(p, i)[0]; const kin = INF.filter(([, y]) => y === a.id).length, kout = INF.filter(([x]) => x === a.id).length;
        info.innerHTML = `<b style="color:${TIPO[a.t]}">${a.n}</b> · ${q} · poder ${Math.round(p)}, interés ${Math.round(i)} · influye en ${kout}, recibe ${kin}<br>${a.d} <b>Palanca:</b> ${a.pal}`; }
    }
  }
  function select(k) { sel = sel === k && drag === null ? null : k; render(); }
  svg.addEventListener('pointermove', (e) => { if (drag === null) return; const r = svg.getBoundingClientRect(); pos[drag] = [iX((e.clientX - r.left) * W / r.width), iY((e.clientY - r.top) * H / r.height)]; render(); });
  svg.addEventListener('pointerup', () => { drag = null; });
  svg.addEventListener('click', (e) => { if (e.target === svg || e.target.classList.contains('st-q')) { sel = null; render(); } });
  // animación entre fases
  function irFase(f) {
    fase = f; const from = pos.map((p) => [...p]), to = A.map((a) => a.f[f]); const t0 = performance.now();
    const step = (now) => { const k = Math.min(1, (now - t0) / 900), e = 1 - Math.pow(1 - k, 3); pos.forEach((p, i) => { p[0] = from[i][0] + (to[i][0] - from[i][0]) * e; p[1] = from[i][1] + (to[i][1] - from[i][1]) * e; }); render(); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  document.querySelectorAll('#phase-tabs [data-phase]').forEach((b) => b.addEventListener('click', () => irFase(+b.dataset.phase)));
  render();
})();
