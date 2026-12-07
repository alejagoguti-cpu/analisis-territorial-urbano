/* Laboratorio · Pensamiento sistémico y coherencia de políticas.
   Simulador del principio de trade-off (Kroes) y desacople por conflicto (Ackoff), con sobrecarga informacional (Meier).
   Mismas ecuaciones del laboratorio 1A de ciudad-sistema-sociotecnico; gráficos propios en SVG. */
(() => {
  const root = document.getElementById('lab-tradeoff');
  if (!root) return;
  const $ = (id) => root.querySelector('#' + id);
  const NS = 'http://www.w3.org/2000/svg';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const FRAG = [30, 34, 42, 56, 74, 92];
  const frag = (c) => { const i = Math.min(4, Math.floor(c / 20)), t = (c - i * 20) / 20; return FRAG[i] + (FRAG[i + 1] - FRAG[i]) * t; };
  const autoorg = (c) => Math.max(5, 100 - c * 0.88);
  const sobre = (inf) => Math.min(100, inf <= 45 ? inf * 0.45 : 20 + (inf - 45) * 1.45);
  const escal = (cf, inf) => Math.min(100, cf * 0.55 + (inf * cf / 100) * 0.45);
  const PRE = {
    base: [55, 60, 65],
    control: [92, 40, 50],
    mediacion: [45, 60, 30],
    escasez: [50, 88, 90],
  };
  const sl = { c: $('lt-c'), cf: $('lt-cf'), inf: $('lt-inf') };

  // gráficos
  const W = 520, H = 250, P = { l: 44, r: 16, t: 18, b: 38 };
  const X = (v) => P.l + v / 100 * (W - P.l - P.r), Y = (v) => H - P.b - v / 100 * (H - P.t - P.b);
  const path = (f) => Array.from({ length: 51 }, (_, i) => { const v = i * 2; return (i ? 'L' : 'M') + X(v).toFixed(1) + ' ' + Y(f(v)).toFixed(1); }).join('');
  const base = (svg, xl) => {
    let h = '';
    for (let v = 0; v <= 100; v += 25) h += `<line x1="${X(0)}" x2="${X(100)}" y1="${Y(v)}" y2="${Y(v)}" class="lt-g"/><text x="${X(0) - 8}" y="${Y(v) + 4}" class="lt-ax e">${v}</text><text x="${X(v)}" y="${H - P.b + 18}" class="lt-ax">${v}%</text>`;
    h += `<text x="${(X(0) + X(100)) / 2}" y="${H - 4}" class="lt-ax t">${xl}</text>`;
    svg.innerHTML = h;
  };
  const sA = $('lt-chA'), sB = $('lt-chB');
  base(sA, 'Especificación y control normativo (%)');
  sA.insertAdjacentHTML('beforeend', `<rect x="${X(70)}" y="${Y(100)}" width="${X(100) - X(70)}" height="${Y(0) - Y(100)}" class="lt-zone"/><text x="${X(85)}" y="${Y(100) + 14}" class="lt-ax zt">rigidez</text>
    <path d="${path(autoorg)}" class="lt-c1"/><path d="${path(frag)}" class="lt-c2"/><line id="lt-esc" x1="${X(0)}" x2="${X(100)}" class="lt-c3"/>
    <line id="lt-vA" y1="${Y(0)}" y2="${Y(100)}" class="lt-v"/><circle id="lt-pA1" r="6" class="lt-p1"/><circle id="lt-pA2" r="6" class="lt-p2"/>`);
  base(sB, 'Flujo técnico de datos sin mediación (%)');
  sB.insertAdjacentHTML('beforeend', `<line x1="${X(45)}" x2="${X(45)}" y1="${Y(0)}" y2="${Y(100)}" class="lt-cap"/><text x="${X(45) + 6}" y="${Y(100) + 14}" class="lt-ax zt s">capacidad institucional</text>
    <path d="${path(sobre)}" class="lt-c4"/><path id="lt-escB" class="lt-c3b"/>
    <line id="lt-vB" y1="${Y(0)}" y2="${Y(100)}" class="lt-v"/><circle id="lt-pB1" r="6" class="lt-p4"/><circle id="lt-pB2" r="6" class="lt-p3"/>`);

  const ring = (id, v) => { const el = $(id); el.style.setProperty('--v', v); el.querySelector('b').textContent = Math.round(v) + '%'; };
  function update() {
    const c = +sl.c.value, cf = +sl.cf.value, inf = +sl.inf.value;
    $('lv-c').textContent = c + '%'; $('lv-cf').textContent = cf + '%'; $('lv-inf').textContent = inf + '%';
    root.querySelectorAll('.lt-sl input').forEach((i) => i.style.setProperty('--p', i.value + '%'));
    const so = Math.round(autoorg(c)), ov = Math.round(sobre(inf)), es = Math.round(escal(cf, inf));
    ring('lr-so', so); ring('lr-ov', ov); ring('lr-es', es);
    // gráfico A
    $('lt-vA').setAttribute('x1', X(c)); $('lt-vA').setAttribute('x2', X(c));
    $('lt-pA1').setAttribute('cx', X(c)); $('lt-pA1').setAttribute('cy', Y(autoorg(c)));
    $('lt-pA2').setAttribute('cx', X(c)); $('lt-pA2').setAttribute('cy', Y(frag(c)));
    $('lt-esc').setAttribute('y1', Y(es)); $('lt-esc').setAttribute('y2', Y(es));
    // gráfico B
    $('lt-escB').setAttribute('d', path((i) => escal(cf, i)));
    $('lt-vB').setAttribute('x1', X(inf)); $('lt-vB').setAttribute('x2', X(inf));
    $('lt-pB1').setAttribute('cx', X(inf)); $('lt-pB1').setAttribute('cy', Y(sobre(inf)));
    $('lt-pB2').setAttribute('cx', X(inf)); $('lt-pB2').setAttribute('cy', Y(escal(cf, inf)));
    // ecuaciones con valores
    $('le-so').textContent = `= max(5, 100 − 0,88·${c}) = ${so}%`;
    $('le-ov').textContent = inf <= 45 ? `= 0,45·${inf} = ${ov}%` : `= 20 + 1,45·(${inf} − 45) = ${ov}%`;
    $('le-es').textContent = `= 0,55·${cf} + 0,45·(${inf}·${cf}/100) = ${es}%`;
    // diagnóstico
    let k, t, cls;
    if (c > 70 && so < 35) { k = 'Rigidez excesiva · Kroes'; cls = 'r'; t = `Al intentar ejercer «control total de diseño», la especificación normativa suprime la autoorganización territorial (${so}%) y vuelve frágil la ciudad frente a eventos emergentes no previstos. En Bogotá: rondas y licencias que ignoran los barrios ya consolidados.`; }
    else if (es > 65) { k = 'Agravamiento del conflicto · Ackoff'; cls = 'c'; t = `Con divergencia de valores (${cf}%), inyectar más datos técnicos (${inf}%) sin mediación democrática arma a las partes en disputa y satura la capacidad de decisión (sobrecarga ${ov}%). Más información no resuelve un conflicto de valores.`; }
    else if (ov > 65) { k = 'Supersaturación informacional · Meier'; cls = 'a'; t = `El volumen de reportes y normas (${ov}%) supera la capacidad de procesamiento institucional: los actores descartan información crítica.`; }
    else { k = 'Balance adaptativo parcial'; cls = 'ok'; t = `El grado de control (${c}%) preserva margen de autoorganización (${so}%) y mantiene el conflicto contenido (${es}%), lo que habilita el aprendizaje iterativo.`; }
    const d = $('lt-diag'); d.className = 'lt-diag ' + cls; d.querySelector('b').textContent = k; d.querySelector('p').textContent = t;
    root.querySelectorAll('[data-pre]').forEach((b) => { const p = PRE[b.dataset.pre]; b.classList.toggle('on', p[0] === c && p[1] === cf && p[2] === inf); });
  }
  let anim = null;
  const ir = (p) => {
    cancelAnimationFrame(anim); const a = [+sl.c.value, +sl.cf.value, +sl.inf.value], t0 = performance.now();
    const step = (t) => { const k = Math.min(1, (t - t0) / 700), e = 1 - Math.pow(1 - k, 3); [sl.c, sl.cf, sl.inf].forEach((s, i) => { s.value = Math.round(a[i] + (p[i] - a[i]) * e); }); update(); if (k < 1) anim = requestAnimationFrame(step); };
    anim = requestAnimationFrame(step);
  };
  Object.values(sl).forEach((s) => s.addEventListener('input', update));
  root.addEventListener('click', (e) => { const b = e.target.closest('[data-pre]'); if (b) ir(PRE[b.dataset.pre]); });
  update();
})();
