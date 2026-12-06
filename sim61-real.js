/* Simulador 6.1 · Trade-off (Kroes) y desacople (Ackoff) con ÁREAS REALES del POT 555.
   Modelo explícito (ecuaciones y supuestos visibles en la página):
   - Áreas: suelo urbano A_U, suelo de expansión A_E y área con amenaza por inundación en
     suelo no urbano A_Z, medidas sobre las capas oficiales del POT (Decreto 555 de 2021).
   - Caudal pico (método racional, misma tormenta y misma cuenca): Q/Q0 = C̄ / C̄0.
   - Frontera de Pareto: enumeración exhaustiva de 11³ políticas (u1, u2, u3) y filtro de no dominadas.
   - Desacople (Ackoff): ocupación real (planeada + informal) frente a la planeada, 12 años. */
(() => {
  const host1 = document.getElementById('s61-pareto'), host2 = document.getElementById('s61-tray');
  if (!host1 || !window.MapaBogota) return;
  const $ = (id) => document.getElementById(id);
  const NS = 'http://www.w3.org/2000/svg';
  const COL = { blue: '#3987e5', orange: '#d95926', aqua: '#199e70' };
  const fmt = (n, d = 0) => n.toLocaleString('es-CO', { maximumFractionDigits: d, minimumFractionDigits: d });
  // Coeficientes de escorrentía (Chow, Maidment y Mays 1988, Applied Hydrology, tabla 15.1.1, Tr = 100 años)
  const C_IMP = 0.95;   // asfalto / cubiertas
  const C_VER = 0.34;   // zonas verdes en buena condición, pendiente plana
  const C_URB = 0.75;   // suelo urbano consolidado: SUPUESTO ponderado (≈ 70 % impermeable)
  const MIT = 0.5;      // SUPUESTO: fracción del área estudiada que resulta mitigable
  const PHI = 0.6;
  const KAP = 0.15;     // SUPUESTO: fracción del suelo nuevo que ocupan los SUDS
  const ETA = 0.5;      // SUPUESTO: reducción de escorrentía de lo impermeable por SUDS      // SUPUESTO: fracción de la demanda no atendida que absorbe la informalidad
  const YEARS = 12;

  const pip = (p, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { if (((r[i][1] > p[1]) !== (r[j][1] > p[1])) && (p[0] < (r[j][0] - r[i][0]) * (p[1] - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0])) c = !c; } return c; };
  const bb = (rings) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; rings.forEach((r) => r.forEach(([x, y]) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); })); return [x0, y0, x1, y1]; };

  let A = null;
  window.MapaBogota.load().then((d) => {
    const S = d.stats;
    // A_Z: amenaza por inundación en suelo no urbano, por muestreo a 40 m sobre las capas reales
    const urb = d.capas.suelo.filter((s) => s.k === 1).map((s) => ({ s, b: bb(s.g) }));
    const STEP = 40; let nz = 0, nt = 0;
    d.capas.inund.forEach((f) => {
      const [x0, y0, x1, y1] = bb(f.g);
      for (let x = x0 + STEP / 2; x < x1; x += STEP) for (let y = y0 + STEP / 2; y < y1; y += STEP) {
        const p = [x, y]; if (!f.g.some((r) => pip(p, r))) continue; nt++;
        const inU = urb.some(({ s, b }) => x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3] && s.g.some((r) => pip(p, r)));
        if (!inU) nz++;
      }
    });
    A = { U: S.urbano * 100, E: S.expansion * 100, Z: nz * STEP * STEP / 1e4, Zt: nt * STEP * STEP / 1e4 }; // ha
    $('s61-aU').textContent = fmt(A.U); $('s61-aE').textContent = fmt(A.E); $('s61-aZ').textContent = fmt(A.Z); $('s61-aZt').textContent = fmt(A.Zt);
    build();
  });

  // ── modelo ──
  function model(u1, u2, u3, u4) {
    const Enew = u1 * A.E;                       // expansión urbanizada (ha)
    const Ez = MIT * u3 * A.Z;                   // área en amenaza habilitada por estudios (ha)
    const hab = (Enew + Ez) * (1 - KAP * u2);    // suelo edificable neto (ha)
    const base = A.U + A.E + A.Z;
    const C0 = (C_URB * A.U + C_VER * (A.E + A.Z)) / base;
    const C1 = (C_URB * A.U + C_IMP * (1 - ETA * u2) * hab + C_VER * (A.E + A.Z - hab)) / base;
    const dQ = (C1 / C0 - 1) * 100;              // % de aumento del caudal pico
    // trayectoria: demanda = suelo de expansión en el horizonte (SUPUESTO)
    const dem = A.E / YEARS, sup = hab / YEARS;
    const plan = [], real = [];
    let inf = 0;
    for (let t = 0; t <= YEARS; t++) {
      plan.push(sup * t);
      if (t > 0) inf += Math.max(0, dem - sup) * (1 - u4) * PHI;
      real.push(sup * t + inf);
    }
    const des = real[YEARS] > 0 ? (inf / real[YEARS]) * 100 : 0;
    return { hab, dQ, plan, real, inf, des };
  }

  let pts = [], front = [];
  function build() {
    pts = [];
    for (let a = 0; a <= 10; a++) for (let b = 0; b <= 10; b++) for (let c = 0; c <= 10; c++) {
      const m = model(a / 10, b / 10, c / 10, 0.5); pts.push({ u1: a / 10, u2: b / 10, u3: c / 10, x: m.hab, y: m.dQ });
    }
    // no dominadas sobre una malla más fina (21³ = 9.261 políticas): máximo x, mínimo y
    const fine = [];
    for (let a2 = 0; a2 <= 20; a2++) for (let b2 = 0; b2 <= 20; b2++) for (let c2 = 0; c2 <= 20; c2++) {
      const mm = model(a2 / 20, b2 / 20, c2 / 20, 0.5); fine.push({ u1: a2 / 20, u2: b2 / 20, u3: c2 / 20, x: mm.hab, y: mm.dQ });
    }
    const s2 = fine.sort((p, q) => q.x - p.x || p.y - q.y);
    front = []; let bestY = Infinity;
    for (const p of s2) if (p.y < bestY - 1e-9) { front.push(p); bestY = p.y; }
    front.reverse();
    ['s61-dens', 's61-green', 's61-studies', 's61-gov'].forEach((id) => $(id).addEventListener('input', update));
    document.querySelectorAll('.preset-61').forEach((b) => b.addEventListener('click', () => {
      const P = { mecanicista: [90, 5, 10, 15], bloqueo: [60, 20, 0, 20], sistemico: [70, 35, 80, 80] }[b.dataset.preset];
      ['s61-dens', 's61-green', 's61-studies', 's61-gov'].forEach((id, i) => { $(id).value = P[i]; });
      update();
    }));
    update();
  }

  // ── gráficos SVG ──
  const el = (tag, at = {}, p) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (p) p.appendChild(e); return e; };
  const ticks = (max, n = 5) => { const raw = max / n; const p = Math.pow(10, Math.floor(Math.log10(raw))); const st = [1, 2, 2.5, 5, 10].map((m) => m * p).find((v) => v >= raw); const out = []; for (let v = 0; v <= max + 1e-9; v += st) out.push(+v.toFixed(6)); return out; };

  function axes(svg, W, H, M, xmax, ymax, xl, yl, xf = (v) => fmt(v), yf = (v) => fmt(v)) {
    const g = el('g', { class: 'ax' }, svg);
    const X = (v) => M.l + v / xmax * (W - M.l - M.r), Y = (v) => H - M.b - v / ymax * (H - M.t - M.b);
    ticks(ymax).forEach((v) => { el('line', { x1: M.l, x2: W - M.r, y1: Y(v), y2: Y(v), class: 'grid' }, g); const t = el('text', { x: M.l - 8, y: Y(v) + 4, 'text-anchor': 'end', class: 'tick' }, g); t.textContent = yf(v); });
    ticks(xmax).forEach((v) => { const t = el('text', { x: X(v), y: H - M.b + 18, 'text-anchor': 'middle', class: 'tick' }, g); t.textContent = xf(v); });
    el('line', { x1: M.l, x2: W - M.r, y1: H - M.b, y2: H - M.b, class: 'base' }, g);
    const tx = el('text', { x: (M.l + W - M.r) / 2, y: H - 6, 'text-anchor': 'middle', class: 'axl' }, g); tx.textContent = xl;
    const ty = el('text', { x: 14, y: (M.t + H - M.b) / 2, 'text-anchor': 'middle', class: 'axl', transform: `rotate(-90 14 ${(M.t + H - M.b) / 2})` }, g); ty.textContent = yl;
    return { X, Y };
  }
  const tip = (host) => { let t = host.querySelector('.ch-tip'); if (!t) { t = document.createElement('div'); t.className = 'ch-tip'; host.appendChild(t); } return t; };

  function update() {
    if (!A) return;
    const u = ['s61-dens', 's61-green', 's61-studies', 's61-gov'].map((id) => +$(id).value / 100);
    ['o61-dens', 'o61-green', 'o61-studies', 'o61-gov'].forEach((id, i) => { $(id).textContent = `${Math.round(u[i] * 100)}%`; });
    const m = model(...u);
    $('m61-eff').textContent = `${fmt(m.hab)} ha`;
    $('m61-res').textContent = `+${fmt(m.dQ, 2)} %`;
    $('m61-mis').textContent = `${fmt(m.des, 0)} %`;
    $('m61-inf').textContent = `${fmt(m.inf)} ha`;
    // distancia a la frontera (Kroes): ¿la política es eficiente?
    const fy = front.reduce((best, p) => (p.x >= m.hab - 1e-6 && p.y < best ? p.y : best), Infinity);
    const gap = isFinite(fy) ? m.dQ - fy : 0;
    $('s61-diagnosis').innerHTML = gap > 0.05
      ? `<strong>Política dominada.</strong> Existe otra combinación con el mismo suelo habilitado y ${fmt(gap, 2)} puntos menos de caudal pico: mejorar SUDS o estudios mueve la política hacia la frontera.`
      : `<strong>Política sobre la frontera de Pareto.</strong> Solo se gana suelo habilitado aceptando más caudal pico: es el trade-off de Kroes.`;
    pareto(m); tray(m);
  }

  function pareto(m) {
    const W = 520, H = 340, M = { l: 58, r: 18, t: 18, b: 46 };
    host1.querySelector('svg')?.remove();
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'chart', role: 'img', 'aria-label': 'Frontera de Pareto: suelo habilitado frente a aumento del caudal pico' });
    host1.prepend(svg);
    const xmax = Math.max(...pts.map((p) => p.x)) * 1.05, ymax = Math.max(...pts.map((p) => p.y)) * 1.1;
    const { X, Y } = axes(svg, W, H, M, xmax, ymax, 'Suelo edificable habilitado (ha)', 'Aumento del caudal pico Tr 100 (%)', (v) => fmt(v), (v) => fmt(v, 1));
    const gp = el('g', {}, svg);
    pts.forEach((p) => el('circle', { cx: X(p.x), cy: Y(p.y), r: 2.2, class: 'pt' }, gp));
    el('polyline', { points: front.map((p) => `${X(p.x)},${Y(p.y)}`).join(' '), class: 'front', stroke: COL.aqua }, svg);
    const lp = front[Math.floor(front.length * 0.62)];
    const fl = el('text', { x: X(lp.x) - 8, y: Y(lp.y) - 10, 'text-anchor': 'end', class: 'dlab' }, svg); fl.textContent = 'Frontera de Pareto';
    el('circle', { cx: X(m.hab), cy: Y(m.dQ), r: 7, fill: COL.blue, stroke: '#0b1035', 'stroke-width': 2 }, svg);
    const cl = el('text', { x: X(m.hab) + 12, y: Y(m.dQ) + 4, class: 'dlab' }, svg); cl.textContent = 'Política actual';
    const t = tip(host1);
    svg.addEventListener('pointermove', (e) => {
      const r = svg.getBoundingClientRect(); const sx = (e.clientX - r.left) * W / r.width, sy = (e.clientY - r.top) * H / r.height;
      let best = null, bd = 1e9; for (const p of pts) { const dd = Math.hypot(X(p.x) - sx, Y(p.y) - sy); if (dd < bd) { bd = dd; best = p; } }
      if (bd > 14) { t.style.opacity = 0; return; }
      t.innerHTML = `<b>u₁ ${best.u1 * 100}% · u₂ ${best.u2 * 100}% · u₃ ${best.u3 * 100}%</b><br>${fmt(best.x)} ha · +${fmt(best.y, 2)} % caudal pico`;
      t.style.left = `${(X(best.x) / W) * 100}%`; t.style.top = `${(Y(best.y) / H) * 100}%`; t.style.opacity = 1;
    });
    svg.addEventListener('pointerleave', () => { t.style.opacity = 0; });
  }

  function tray(m) {
    const W = 520, H = 340, M = { l: 58, r: 96, t: 18, b: 46 };
    host2.querySelector('svg')?.remove();
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'chart', role: 'img', 'aria-label': 'Ocupación planeada frente a ocupación real simulada en 12 años' });
    host2.prepend(svg);
    const ymax = Math.max(A.E * 1.05, ...m.real) * 1.05;
    const { X, Y } = axes(svg, W, H, M, YEARS, ymax, 'Años desde la adopción del plan', 'Suelo ocupado (ha)', (v) => `${v}`, (v) => fmt(v));
    const P = (arr) => arr.map((v, t) => `${X(t)},${Y(v)}`).join(' ');
    el('polygon', { points: P(m.real) + ' ' + m.plan.map((v, t) => `${X(t)},${Y(v)}`).reverse().join(' '), fill: COL.orange, opacity: 0.16 }, svg);
    el('polyline', { points: P(m.plan), class: 'ln', stroke: COL.blue }, svg);
    el('polyline', { points: P(m.real), class: 'ln', stroke: COL.orange }, svg);
    const l1 = el('text', { x: X(YEARS) + 8, y: Y(m.plan[YEARS]) + 4, class: 'dlab' }, svg); l1.textContent = 'Planeada (POT)';
    const l2 = el('text', { x: X(YEARS) + 8, y: Y(m.real[YEARS]) + (Math.abs(Y(m.real[YEARS]) - Y(m.plan[YEARS])) < 14 ? -10 : 4), class: 'dlab' }, svg); l2.textContent = 'Real simulada';
    const cross = el('line', { y1: M.t, y2: H - M.b, class: 'cross', opacity: 0 }, svg);
    const t = tip(host2);
    svg.addEventListener('pointermove', (e) => {
      const r = svg.getBoundingClientRect(); const sx = (e.clientX - r.left) * W / r.width;
      const yr = Math.max(0, Math.min(YEARS, Math.round((sx - M.l) / (W - M.l - M.r) * YEARS)));
      cross.setAttribute('x1', X(yr)); cross.setAttribute('x2', X(yr)); cross.setAttribute('opacity', 1);
      const gap = m.real[yr] - m.plan[yr];
      t.innerHTML = `<b>Año ${yr}</b><br>Planeada ${fmt(m.plan[yr])} ha<br>Real ${fmt(m.real[yr])} ha<br>Desacople ${fmt(gap)} ha`;
      t.style.left = `${(X(yr) / W) * 100}%`; t.style.top = '18%'; t.style.opacity = 1;
    });
    svg.addEventListener('pointerleave', () => { t.style.opacity = 0; cross.setAttribute('opacity', 0); });
  }
})();
