/* Simulador 6.2 sobre TERRENO REAL: cuenca baja del río Tunjuelo (Bogotá).
   Datos reales: clasificación del suelo, amenaza por inundación (cat. 1-3), Estructura Ecológica
   Principal, ríos, Manzanas del Cuidado (POT Decreto 555 de 2021) y troncales TransMilenio.
   Las REGLAS de ocupación son hipótesis didácticas del modelo, no datos. */
(() => {
  const cv = document.getElementById('abm-canvas');
  if (!cv || !window.MapaBogota) return;
  const { Mapa, load } = window.MapaBogota;
  const $ = (id) => document.getElementById(id);
  const W = 840, H = 460, COLS = 140, ROWS = 77; // celdas ≈ 64 m
  const ctx = cv.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = W * dpr; cv.height = H * dpr;

  const pip = (p, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { if (((r[i][1] > p[1]) !== (r[j][1] > p[1])) && (p[0] < (r[j][0] - r[i][0]) * (p[1] - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0])) c = !c; } return c; };
  const bb = (rings) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; rings.forEach((r) => r.forEach(([x, y]) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); })); return [x0, y0, x1, y1]; };
  const segD = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1]; const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(a[0] + t * dx - p[0], a[1] + t * dy - p[1]); };

  // estados dinámicos
  const NONE = 0, FORMAL = 1, INFORMAL = 2, SUDS = 3;
  let D, view, cellM, base, cells, dyn, mode = 'mec', running = true, storm = 0, tick = 0, care = [], careAll = [], agents = [], river = [];

  load().then((d) => {
    D = d;
    const C = d.capas;
    // dominio: alrededor de la mancha de amenaza cat. 3 más grande (Tunjuelo)
    const big = C.inund.filter((f) => f.k === 3).map((f) => ({ f, b: bb(f.g) })).sort((a, b) => (b.b[2] - b.b[0]) * (b.b[3] - b.b[1]) - (a.b[2] - a.b[0]) * (a.b[3] - a.b[1]))[0].b;
    const cx = (big[0] + big[2]) / 2, cy = (big[1] + big[3]) / 2;
    const wM = 9000; cellM = wM / COLS;
    view = { cx, cy, w: wM, x0: cx - wM / 2, y1: cy + (wM * H / W) / 2 };

    // mapa base real (estático)
    const off = document.createElement('canvas');
    const m = Object.create(Mapa.prototype);
    m.cv = off; m.ctx = off.getContext('2d'); m.d = d; m.dpr = dpr; m.W = W; m.H = H; off.width = W * dpr; off.height = H * dpr;
    m.op = { suelo: 1, eep: 1, humedal: 1, rios: 1, upl: 1, tm: 1 }; m.labels = true; m.hud = true; m.hover = null; m.t0 = 0;
    m.cur = { cx, cy, w: wM };
    m.draw(0); base = off;

    // clasificar cada celda con las capas reales
    const toM = (c, r) => [view.x0 + (c + 0.5) * cellM, view.y1 - (r + 0.5) * cellM];
    const pre = (arr) => arr.map((f) => ({ f, b: bb(f.g) }));
    const inund = pre(C.inund), suelo = pre(C.suelo), eep = pre(C.eep.filter((e) => e.k !== 'Áreas de especial importancia ecosistémica'));
    const hit = (list, p) => list.find(({ f, b }) => p[0] >= b[0] && p[0] <= b[2] && p[1] >= b[1] && p[1] <= b[3] && f.g.some((r) => pip(p, r)));
    const rivSegs = [];
    C.rios.forEach((rv) => rv.g.forEach((l) => { for (let i = 1; i < l.length; i++) rivSegs.push([l[i - 1], l[i], rv.n]); }));
    cells = [];
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const p = toM(c, r);
      const s = hit(suelo, p); const i = hit(inund, p);
      let water = false; for (const [a, b] of rivSegs) { if (Math.abs(a[0] - p[0]) > 400 && Math.abs(b[0] - p[0]) > 400) continue; if (segD(p, a, b) < cellM * 0.6) { water = true; break; } }
      cells.push({ c, r, suelo: s ? s.f.k : 3, k: i ? i.f.k : 0, eep: !!hit(eep, p), water });
    }
    // río Tunjuelo real para la onda de creciente
    const tun = C.rios.filter((rv) => /Tunjuel/.test(rv.n)).flatMap((rv) => rv.g);
    river = tun.sort((a, b) => b.length - a.length)[0] || [];
    // manzanas del cuidado reales en el dominio + 2 km
    careAll = C.cuidado.filter((mz) => Math.abs(mz.x - cx) < wM * 0.62 && Math.abs(mz.y - cy) < wM * 0.42)
      .sort((a, b) => (a.e === 'Existente' ? 0 : 1) - (b.e === 'Existente' ? 0 : 1));
    const careSl = $('abm-care');
    careSl.min = 0; careSl.max = careAll.length; careSl.value = Math.min(careAll.filter((x) => x.e === 'Existente').length, careAll.length);
    reset();
    loop();
  });

  const px = (x, y) => [(x - view.x0) / cellM * (W / COLS), (view.y1 - y) / cellM * (H / ROWS)];
  const idx = (c, r) => r * COLS + c;
  const built = (cl, i) => cl.suelo === 1 || dyn[i] === FORMAL || dyn[i] === INFORMAL;

  function reset() {
    dyn = new Uint8Array(cells.length); storm = 0;
    if (mode === 'sis') cells.forEach((cl, i) => { if (!cl.water && cl.suelo !== 1 && cl.k >= 2) dyn[i] = SUDS; });
    agents = Array.from({ length: 60 }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: 0, vy: 0 }));
    setCare();
  }
  function setCare() {
    const n = +$('abm-care').value; $('o-abm-care').textContent = n;
    care = careAll.slice(0, n);
  }

  function step() {
    const g = +$('abm-growth').value / 100, s = +$('abm-studies').value / 100;
    $('o-abm-growth').textContent = `${$('abm-growth').value}%`; $('o-abm-studies').textContent = `${$('abm-studies').value}%`;
    // presión de ocupación sobre celdas no urbanas contiguas a lo construido (regla del modelo)
    const tries = Math.round(4 + g * 26);
    for (let t = 0; t < tries; t++) {
      const i = Math.floor(Math.random() * cells.length); const cl = cells[i];
      if (cl.water || cl.suelo === 1 || dyn[i] !== NONE) continue;
      let nb = 0; for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const c2 = cl.c + dc, r2 = cl.r + dr; if (c2 < 0 || r2 < 0 || c2 >= COLS || r2 >= ROWS) continue; const j = idx(c2, r2); if (built(cells[j], j)) nb++; }
      if (!nb || Math.random() > nb / 8 + 0.05) continue;
      if (cl.eep && mode === 'sis') continue; // la EEP se respeta en el enfoque sistémico
      const legal = cl.suelo === 2 && (cl.k === 0 || Math.random() < s);
      if (legal) dyn[i] = FORMAL;
      else if (cl.k > 0 && Math.random() < s * (mode === 'sis' ? 1 : 0.4)) dyn[i] = mode === 'sis' ? SUDS : FORMAL;
      else if (Math.random() < (1 - s) * (mode === 'sis' ? 0.25 : 0.8)) dyn[i] = INFORMAL;
    }
    // hogares (agentes) buscan la manzana del cuidado más cercana
    agents.forEach((a) => {
      let best = null, bd = 1e9; care.forEach((mz) => { const [x, y] = px(mz.x, mz.y); const dd = Math.hypot(x - a.x, y - a.y); if (dd < bd) { bd = dd; best = [x, y]; } });
      if (best && bd > 10) { a.vx += (best[0] - a.x) / bd * 0.05; a.vy += (best[1] - a.y) / bd * 0.05; }
      a.vx = Math.max(-1.4, Math.min(1.4, a.vx + (Math.random() - 0.5) * 0.3)); a.vy = Math.max(-1.4, Math.min(1.4, a.vy + (Math.random() - 0.5) * 0.3));
      a.x = (a.x + a.vx + W) % W; a.y = (a.y + a.vy + H) % H;
    });
    if (storm > 0) storm = Math.max(0, storm - 0.004);
  }

  function metrics() {
    const a = cellM * cellM / 1e6; let formal = 0, informal = 0, sudsN = 0, exposed = 0, acc = 0, bN = 0;
    const R = 800; // radio de caminata supuesto
    cells.forEach((cl, i) => {
      const d = dyn[i];
      if (d === FORMAL) formal++; if (d === INFORMAL && cl.k > 0) informal++; if (d === SUDS) sudsN++;
      if (built(cl, i)) {
        bN++; if (cl.k > 0) exposed++;
        const p = [view.x0 + (cl.c + 0.5) * cellM, view.y1 - (cl.r + 0.5) * cellM];
        if (care.some((mz) => Math.hypot(mz.x - p[0], mz.y - p[1]) < R)) acc++;
      }
    });
    const peak = Math.min(100, Math.round(40 + exposed / bN * 140 + informal * 0.08 - sudsN * 0.06 + (mode === 'mec' ? 12 : -10)));
    $('abm-m-formal').textContent = `${Math.round(formal * a * 100)} ha`;
    $('abm-m-informal').textContent = `${Math.round(informal * a * 100)} ha`;
    $('abm-m-runoff').textContent = `${Math.max(5, peak)}%`;
    $('abm-m-access').textContent = `${Math.round(acc / Math.max(1, bN) * 100)}%`;
  }

  function along(l, s) { for (let i = 1; i < l.length; i++) { const sg = Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]); if (s <= sg) { const k = s / (sg || 1); return [l[i - 1][0] + (l[i][0] - l[i - 1][0]) * k, l[i - 1][1] + (l[i][1] - l[i - 1][1]) * k]; } s -= sg; } return l[l.length - 1]; }

  function draw(now) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(base, 0, 0, W, H);
    const cw = W / COLS, ch = H / ROWS;
    // amenaza real (tenue) + inundación activa durante la tormenta
    const lvl = storm * (mode === 'mec' ? 1 : 0.62);
    cells.forEach((cl, i) => {
      const x = cl.c * cw, y = cl.r * ch; const d = dyn[i];
      if (cl.k) {
        const flooded = lvl > 0 && cl.k >= 3 - Math.floor(lvl * 3) && !(d === SUDS);
        ctx.fillStyle = flooded ? `rgba(95, 212, 176,${0.35 + 0.35 * lvl})` : ['', 'rgba(255,210,90,.10)', 'rgba(255,150,70,.14)', 'rgba(255,90,80,.18)'][cl.k];
        ctx.fillRect(x, y, cw, ch);
      }
      if (d === FORMAL) { ctx.fillStyle = 'rgba(229, 249, 175,.85)'; ctx.fillRect(x + .6, y + .6, cw - 1.2, ch - 1.2); }
      else if (d === INFORMAL) { ctx.fillStyle = 'rgba(255,107,90,.9)'; ctx.fillRect(x + .6, y + .6, cw - 1.2, ch - 1.2); }
      else if (d === SUDS) { ctx.fillStyle = 'rgba(95,224,176,.75)'; ctx.fillRect(x + .6, y + .6, cw - 1.2, ch - 1.2); }
    });
    // onda de creciente sobre el trazado real del Tunjuelo (hacia el río Bogotá)
    if (storm > 0 && river.length) {
      let L = 0; for (let i = 1; i < river.length; i++) L += Math.hypot(river[i][0] - river[i - 1][0], river[i][1] - river[i - 1][1]);
      const sp = mode === 'mec' ? 900 : 520; const t = now / 1000;
      ctx.fillStyle = 'rgba(229, 249, 176,.9)';
      for (let k = 0; k < 40; k++) { const s = (t * sp + k * L / 40) % L; const [x, y] = px(...along(river, s)); ctx.beginPath(); ctx.arc(x, y, 2.4 + storm * 2.5, 0, 7); ctx.fill(); }
    }
    // manzanas del cuidado reales
    care.forEach((mz) => {
      const [x, y] = px(mz.x, mz.y);
      ctx.strokeStyle = 'rgba(255,143,122,.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, 800 / cellM * cw, 0, 7); ctx.stroke();
      ctx.fillStyle = '#ff8f7a'; ctx.shadowColor = '#ff8f7a'; ctx.shadowBlur = 12; ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
    });
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    agents.forEach((a) => { ctx.beginPath(); ctx.arc(a.x, a.y, 1.6, 0, 7); ctx.fill(); });
  }

  function loop() {
    const f = (now) => {
      tick++;
      const r = cv.getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight) { if (running) step(); draw(now); if (tick % 20 === 0) metrics(); }
      requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  }

  cv.addEventListener('click', (e) => {
    if (!cells) return;
    const r = cv.getBoundingClientRect();
    const c = Math.floor((e.clientX - r.left) / r.width * COLS), rr = Math.floor((e.clientY - r.top) / r.height * ROWS);
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const c2 = c + dc, r2 = rr + dr; if (c2 < 0 || r2 < 0 || c2 >= COLS || r2 >= ROWS) continue; const i = idx(c2, r2); if (!cells[i].water && cells[i].suelo !== 1) dyn[i] = SUDS; }
  });
  $('abm-play').addEventListener('click', () => { running = !running; $('abm-play').textContent = running ? 'PAUSAR' : 'REANUDAR'; });
  $('abm-storm').addEventListener('click', () => { storm = 1; });
  $('abm-reset').addEventListener('click', () => cells && reset());
  $('abm-care').addEventListener('input', () => cells && setCare());
  $('abm-mode-rigido').addEventListener('click', () => { mode = 'mec'; $('abm-mode-rigido').classList.add('active'); $('abm-mode-sistemico').classList.remove('active'); $('abm-studies').value = 20; cells && reset(); });
  $('abm-mode-sistemico').addEventListener('click', () => { mode = 'sis'; $('abm-mode-sistemico').classList.add('active'); $('abm-mode-rigido').classList.remove('active'); $('abm-studies').value = 82; cells && reset(); });
})();
