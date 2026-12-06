/* ==========================================================================
   simulators.js — Motores HiDPI Obsidian: CLD Animado, 6.1 Trade-off & Ackoff,
                   y 6.2 ABM + Autómata Celular + Red de Movilidad y Cuidado
   ========================================================================== */

(() => {
  const DPR = Math.min(window.devicePixelRatio || 1, 2);

  function setupHiDPI(canvas, logicalW, logicalH) {
    canvas.width = logicalW * DPR;
    canvas.height = logicalH * DPR;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    return ctx;
  }

  /* ========================================================================
     SECCIÓN 5: RED CAUSAL INTERACTIVA (CLD ANIMADO HiDPI)
     ======================================================================== */
  const cldCanvas = document.getElementById('cld-canvas');
  const CLD_W = 1180, CLD_H = 460;
  const cctx = setupHiDPI(cldCanvas, CLD_W, CLD_H);
  const cldModeBtn = document.getElementById('cld-mode-btn');
  const cldPulseBtn = document.getElementById('cld-pulse-btn');
  const cldStatus = document.getElementById('cld-status-text');

  let cldSystemic = false;
  let cldSelected = null;
  let cldPulses = [];

  const cldNodes = [
    { id: 'crec', label: 'Crecimiento\nUrbano', x: 145, y: 118, color: '#38bdf8' },
    { id: 'imp', label: 'Área de\nImpermeabilización', x: 365, y: 118, color: '#f59e0b' },
    { id: 'esc', label: 'Caudal Pico\nde Escorrentía', x: 590, y: 118, color: '#ff5a36' },
    { id: 'cap', label: 'Superación\nCapacidad Cauce', x: 825, y: 118, color: '#ff5a36' },
    { id: 'inu', label: 'Inundaciones\nLocales', x: 1025, y: 230, color: '#ff5a36' },
    { id: 'inv', label: 'Inversión en\nCanalización Rígida', x: 755, y: 358, color: '#a78bfa' },
    { id: 'vel', label: 'Velocidad de\nTránsito del Flujo', x: 470, y: 358, color: '#f59e0b' },
    { id: 'aba', label: 'Inundaciones\nAguas Abajo', x: 195, y: 358, color: '#ff5a36' }
  ];

  function getCldEdges() {
    if (!cldSystemic) {
      return [
        { from: 'crec', to: 'imp', pol: '+' },
        { from: 'imp', to: 'esc', pol: '+' },
        { from: 'esc', to: 'cap', pol: '+' },
        { from: 'cap', to: 'inu', pol: '+' },
        { from: 'inu', to: 'inv', pol: '+' },
        { from: 'inv', to: 'inu', pol: '−', curve: -55 },
        { from: 'inv', to: 'vel', pol: '+' },
        { from: 'vel', to: 'aba', pol: '+' },
        { from: 'aba', to: 'crec', pol: '−', curve: -45 }
      ];
    }
    return [
      { from: 'crec', to: 'imp', pol: '+' },
      { from: 'imp', to: 'esc', pol: '+' },
      { from: 'esc', to: 'cap', pol: '+' },
      { from: 'cap', to: 'inu', pol: '+' },
      { from: 'inu', to: 'inv', pol: '+' },
      { from: 'inv', to: 'imp', pol: '−', curve: -42 },
      { from: 'inv', to: 'vel', pol: '−' },
      { from: 'vel', to: 'aba', pol: '+' }
    ];
  }

  function spawnCldPulse(startId = 'crec') {
    getCldEdges().filter((e) => e.from === startId).forEach((e) => {
      cldPulses.push({ edge: e, t: 0, speed: 0.015 });
    });
  }

  cldModeBtn.addEventListener('click', () => {
    cldSystemic = !cldSystemic;
    cldNodes[5].label = cldSystemic ? 'Inversión en\nInfraestructura Verde\n(SUDS)' : 'Inversión en\nCanalización Rígida';
    cldNodes[5].color = cldSystemic ? '#2dd4bf' : '#a78bfa';
    cldModeBtn.textContent = cldSystemic ? 'Volver a Canalización (Bucle R)' : 'Cambiar a Enfoque SUDS (Bucle B)';
    cldStatus.textContent = cldSystemic
      ? 'MODO: SISTÉMICO SUDS (BUCLE BALANCEADOR B)'
      : 'MODO: MECANICISTA (TRANSFERENCIA AGUAS ABAJO)';
    cldPulses = [];
    spawnCldPulse('crec');
  });

  cldPulseBtn.addEventListener('click', () => spawnCldPulse(cldSelected || 'crec'));

  cldCanvas.addEventListener('click', (e) => {
    const rect = cldCanvas.getBoundingClientRect();
    const mx = (e.clientX - rect.left) * (CLD_W / rect.width);
    const my = (e.clientY - rect.top) * (CLD_H / rect.height);
    const hit = cldNodes.find((n) => Math.hypot(n.x - mx, n.y - my) < 55);
    cldSelected = hit ? hit.id : null;
    if (hit) spawnCldPulse(hit.id);
  });

  function drawCld() {
    cctx.clearRect(0, 0, CLD_W, CLD_H);
    const edges = getCldEdges();

    // Subtle background grid
    cctx.strokeStyle = 'rgba(255,255,255,0.035)';
    cctx.lineWidth = 1;
    for (let x = 0; x < CLD_W; x += 40) { cctx.beginPath(); cctx.moveTo(x, 0); cctx.lineTo(x, CLD_H); cctx.stroke(); }
    for (let y = 0; y < CLD_H; y += 40) { cctx.beginPath(); cctx.moveTo(0, y); cctx.lineTo(CLD_W, y); cctx.stroke(); }

    // Center loop emblem
    cctx.save();
    cctx.beginPath();
    cctx.arc(590, 238, 36, 0, Math.PI * 2);
    cctx.fillStyle = cldSystemic ? 'rgba(45,212,191,0.1)' : 'rgba(245,158,11,0.1)';
    cctx.strokeStyle = cldSystemic ? '#2dd4bf' : '#f59e0b';
    cctx.lineWidth = 1.5;
    cctx.fill();
    cctx.stroke();
    cctx.fillStyle = cldSystemic ? '#2dd4bf' : '#f59e0b';
    cctx.font = '700 18px "JetBrains Mono", monospace';
    cctx.textAlign = 'center';
    cctx.fillText(cldSystemic ? 'B' : 'R', 590, 238);
    cctx.font = '600 9.5px "JetBrains Mono", monospace';
    cctx.fillText(cldSystemic ? 'BALANCE' : 'REFORZADOR', 590, 253);
    cctx.restore();

    edges.forEach((e) => {
      const a = cldNodes.find((n) => n.id === e.from);
      const b = cldNodes.find((n) => n.id === e.to);
      const hi = !cldSelected || cldSelected === e.from || cldSelected === e.to;
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2 + (e.curve || 0);
      const col = e.pol === '+' ? '#38bdf8' : '#ff5a36';

      cctx.save();
      cctx.beginPath();
      cctx.moveTo(a.x, a.y);
      cctx.quadraticCurveTo(mx, my, b.x, b.y);
      cctx.strokeStyle = col;
      cctx.globalAlpha = hi ? 0.78 : 0.16;
      cctx.lineWidth = hi ? 2 : 1;
      cctx.stroke();

      const lx = 0.25 * a.x + 0.5 * mx + 0.25 * b.x;
      const ly = 0.25 * a.y + 0.5 * my + 0.25 * b.y;
      cctx.fillStyle = '#070b28';
      cctx.beginPath(); cctx.arc(lx, ly, 11, 0, Math.PI * 2); cctx.fill();
      cctx.strokeStyle = col; cctx.lineWidth = 1.3; cctx.stroke();
      cctx.fillStyle = col;
      cctx.font = '700 12px "JetBrains Mono", monospace';
      cctx.textAlign = 'center'; cctx.textBaseline = 'middle';
      cctx.fillText(e.pol, lx, ly + 0.5);
      cctx.restore();
    });

    const nextPulses = [];
    cldPulses.forEach((p) => {
      p.t += p.speed;
      const a = cldNodes.find((n) => n.id === p.edge.from);
      const b = cldNodes.find((n) => n.id === p.edge.to);
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2 + (p.edge.curve || 0);
      const t = p.t;
      const px = (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * mx + t * t * b.x;
      const py = (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * my + t * t * b.y;

      cctx.save();
      cctx.beginPath(); cctx.arc(px, py, 5.5, 0, Math.PI * 2);
      cctx.fillStyle = p.edge.pol === '+' ? '#38bdf8' : '#ff5a36';
      cctx.shadowColor = cctx.fillStyle; cctx.shadowBlur = 16;
      cctx.fill();
      cctx.restore();

      if (p.t < 1) nextPulses.push(p);
      else if (nextPulses.length < 16) {
        edges.filter((e) => e.from === p.edge.to).forEach((ne) => {
          if (Math.random() < 0.72) nextPulses.push({ edge: ne, t: 0, speed: 0.013 });
        });
      }
    });
    cldPulses = nextPulses;
    if (cldPulses.length === 0 && Math.random() < 0.015) spawnCldPulse('crec');

    cldNodes.forEach((n) => {
      const sel = cldSelected === n.id;
      cctx.save();
      cctx.beginPath();
      cctx.roundRect(n.x - 76, n.y - 34, 152, 68, 4);
      cctx.fillStyle = '#080c2a';
      cctx.strokeStyle = sel ? '#fff' : n.color;
      cctx.lineWidth = sel ? 2 : 1.2;
      cctx.fill(); cctx.stroke();

      cctx.fillStyle = '#f5f7fa';
      cctx.font = '600 12px Manrope, sans-serif';
      cctx.textAlign = 'center'; cctx.textBaseline = 'middle';
      const lines = n.label.split('\n');
      lines.forEach((line, i) => cctx.fillText(line, n.x, n.y + (i - (lines.length - 1) / 2) * 15));
      cctx.restore();
    });

    requestAnimationFrame(drawCld);
  }
  spawnCldPulse('crec');
  drawCld();

  /* ========================================================================
     SECCIÓN 6.1: SIMULADOR CENTRALIZADO (KROES & ACKOFF HiDPI)
     ======================================================================== */
  const sDens = document.getElementById('s61-dens');
  const sGreen = document.getElementById('s61-green');
  const sStud = document.getElementById('s61-studies');
  const sGov = document.getElementById('s61-gov');

  const tfCanvas = document.getElementById('tradeoff-canvas');
  const trCanvas = document.getElementById('trajectory-canvas');
  const TF_W = 460, TF_H = 310;
  const tfCtx = setupHiDPI(tfCanvas, TF_W, TF_H);
  const trCtx = setupHiDPI(trCanvas, TF_W, TF_H);

  function compute61() {
    const u1 = Number(sDens.value);
    const u2 = Number(sGreen.value);
    const u3 = Number(sStud.value);
    const u4 = Number(sGov.value);

    document.getElementById('o61-dens').textContent = `${u1}%`;
    document.getElementById('o61-green').textContent = `${u2}%`;
    document.getElementById('o61-studies').textContent = `${u3}%`;
    document.getElementById('o61-gov').textContent = `${u4}%`;

    const eff = Math.min(100, Math.max(8, Math.round(0.62 * u1 + 0.34 * u3 + 0.12 * u4 - 0.14 * u2 + 10)));
    const res = Math.min(100, Math.max(5, Math.round(88 - 0.62 * u1 + 0.55 * u2 + 0.22 * u3 + 0.18 * u4)));
    const informal = Math.min(100, Math.max(4, Math.round(78 - 0.52 * u3 - 0.34 * u4 + 0.24 * Math.max(0, u1 - 50))));
    const mismatch = Math.min(100, Math.max(5, Math.round(0.45 * informal + 0.35 * (100 - res) + 0.25 * (100 - u4))));

    document.getElementById('m61-eff').textContent = `${eff}`;
    document.getElementById('m61-res').textContent = `${res}`;
    document.getElementById('m61-mis').textContent = `${mismatch}%`;
    document.getElementById('m61-inf').textContent = `${informal}%`;

    const diag = document.getElementById('s61-diagnosis');
    if (mismatch >= 60) {
      diag.style.borderLeftColor = '#ff5a36';
      diag.innerHTML = `<strong style="color:#ff5a36;">Alto Desacople (Ackoff):</strong> La rigidez normativa y baja cobertura 1:2.000 disparan informalidad (${informal}%) y transfieren crecientes aguas abajo.`;
    } else if (mismatch >= 35) {
      diag.style.borderLeftColor = '#f59e0b';
      diag.innerHTML = `<strong style="color:#f59e0b;">Trade-off Activo (Kroes):</strong> Tensión entre edificabilidad (${eff}) y resiliencia hídrica (${res}). Incrementa SUDS o financiación 1:2.000.`;
    } else {
      diag.style.borderLeftColor = '#2dd4bf';
      diag.innerHTML = `<strong style="color:#2dd4bf;">Equilibrio Sistémico MOT:</strong> Gobernanza participativa y estudios 1:2.000 habilitan suelo formal resiliente (desacople ${mismatch}%).`;
    }

    drawTradeoff(eff, res, u2);
    drawTrajectory(u1, u2, u3, u4);
  }

  function drawTradeoff(eff, res, u2) {
    tfCtx.clearRect(0, 0, TF_W, TF_H);
    const pad = { l: 46, r: 22, t: 22, b: 38 };
    const pw = TF_W - pad.l - pad.r, ph = TF_H - pad.t - pad.b;

    tfCtx.strokeStyle = 'rgba(255,255,255,0.06)';
    tfCtx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const gx = pad.l + (pw * i) / 4;
      const gy = pad.t + (ph * i) / 4;
      tfCtx.beginPath(); tfCtx.moveTo(gx, pad.t); tfCtx.lineTo(gx, TF_H - pad.b); tfCtx.stroke();
      tfCtx.beginPath(); tfCtx.moveTo(pad.l, gy); tfCtx.lineTo(TF_W - pad.r, gy); tfCtx.stroke();
    }

    tfCtx.beginPath();
    for (let x = 0; x <= 100; x += 2) {
      const fy = Math.max(0, Math.min(100, 96 - Math.pow(x / 100, 1.85) * 76 + (u2 - 50) * 0.14));
      const px = pad.l + (x / 100) * pw;
      const py = TF_H - pad.b - (fy / 100) * ph;
      if (x === 0) tfCtx.moveTo(px, py); else tfCtx.lineTo(px, py);
    }
    tfCtx.strokeStyle = '#2dd4bf';
    tfCtx.lineWidth = 2;
    tfCtx.setLineDash([5, 4]);
    tfCtx.stroke();
    tfCtx.setLineDash([]);

    tfCtx.strokeStyle = 'rgba(255,255,255,0.22)';
    tfCtx.beginPath();
    tfCtx.moveTo(pad.l, pad.t); tfCtx.lineTo(pad.l, TF_H - pad.b); tfCtx.lineTo(TF_W - pad.r, TF_H - pad.b);
    tfCtx.stroke();

    tfCtx.fillStyle = 'rgba(255,255,255,0.5)';
    tfCtx.font = '500 10px "JetBrains Mono", monospace';
    tfCtx.textAlign = 'center';
    tfCtx.fillText('EFICIENCIA CONSTRUCTIVA →', pad.l + pw / 2, TF_H - 12);
    tfCtx.save();
    tfCtx.translate(14, pad.t + ph / 2);
    tfCtx.rotate(-Math.PI / 2);
    tfCtx.fillText('RESILIENCIA HÍDRICA →', 0, 0);
    tfCtx.restore();

    const cx = pad.l + (eff / 100) * pw;
    const cy = TF_H - pad.b - (res / 100) * ph;
    tfCtx.beginPath(); tfCtx.arc(cx, cy, 14, 0, Math.PI * 2); tfCtx.fillStyle = 'rgba(56,189,248,0.18)'; tfCtx.fill();
    tfCtx.beginPath(); tfCtx.arc(cx, cy, 5, 0, Math.PI * 2); tfCtx.fillStyle = '#38bdf8'; tfCtx.fill();
    tfCtx.fillStyle = '#fff';
    tfCtx.font = '600 10.5px "JetBrains Mono", monospace';
    tfCtx.fillText(`(${eff}, ${res})`, Math.min(TF_W - 42, Math.max(pad.l + 32, cx)), cy - 16);
  }

  function drawTrajectory(u1, u2, u3, u4) {
    trCtx.clearRect(0, 0, TF_W, TF_H);
    const pad = { l: 40, r: 18, t: 28, b: 38 };
    const pw = TF_W - pad.l - pad.r, ph = TF_H - pad.t - pad.b;

    const riskArr = [], infArr = [], wellArr = [];
    let risk = 35, inf = 28, well = 50;
    for (let y = 0; y <= 12; y++) {
      riskArr.push(risk); infArr.push(inf); wellArr.push(well);
      risk = Math.max(5, Math.min(98, risk + (u1 * 0.11 - u2 * 0.10 - u3 * 0.04) * 0.75));
      inf = Math.max(4, Math.min(96, inf + ((100 - u3) * 0.09 + (100 - u4) * 0.06 - 5.2) * 0.7));
      well = Math.max(6, Math.min(98, 100 - 0.52 * risk - 0.42 * inf + u4 * 0.16));
    }

    trCtx.strokeStyle = 'rgba(255,255,255,0.06)';
    for (let i = 0; i <= 4; i++) {
      const gy = pad.t + (ph * i) / 4;
      trCtx.beginPath(); trCtx.moveTo(pad.l, gy); trCtx.lineTo(TF_W - pad.r, gy); trCtx.stroke();
    }

    const plot = (arr, col) => {
      trCtx.beginPath();
      arr.forEach((v, i) => {
        const x = pad.l + (i / 12) * pw;
        const y = TF_H - pad.b - (v / 100) * ph;
        if (i === 0) trCtx.moveTo(x, y); else trCtx.lineTo(x, y);
      });
      trCtx.strokeStyle = col; trCtx.lineWidth = 2.2; trCtx.stroke();
    };
    plot(riskArr, '#ff5a36');
    plot(infArr, '#f59e0b');
    plot(wellArr, '#2dd4bf');

    trCtx.fillStyle = 'rgba(255,255,255,0.5)';
    trCtx.font = '500 10px "JetBrains Mono", monospace';
    trCtx.textAlign = 'center';
    trCtx.fillText('HORIZONTE POT (AÑO 0 → AÑO 12)', pad.l + pw / 2, TF_H - 12);

    [
      { l: 'BIENESTAR', c: '#2dd4bf', x: pad.l },
      { l: 'RIESGO', c: '#ff5a36', x: pad.l + 115 },
      { l: 'INFORMALIDAD', c: '#f59e0b', x: pad.l + 205 }
    ].forEach((k) => {
      trCtx.fillStyle = k.c; trCtx.fillRect(k.x, 9, 8, 8);
      trCtx.fillStyle = 'rgba(255,255,255,0.75)'; trCtx.textAlign = 'left';
      trCtx.fillText(k.l, k.x + 12, 16);
    });
  }

  [sDens, sGreen, sStud, sGov].forEach((el) => el.addEventListener('input', compute61));
  document.querySelectorAll('.preset-61').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = btn.dataset.preset;
      if (p === 'mecanicista') { sDens.value = 85; sGreen.value = 10; sStud.value = 30; sGov.value = 15; }
      else if (p === 'bloqueo') { sDens.value = 55; sGreen.value = 25; sStud.value = 5; sGov.value = 20; }
      else { sDens.value = 52; sGreen.value = 78; sStud.value = 85; sGov.value = 85; }
      compute61();
    });
  });
  compute61();

  /* ========================================================================
     SECCIÓN 6.2: SIMULADOR COMPLEJO ABM + AUTÓMATA CELULAR + REDES (HiDPI)
     ======================================================================== */
  const abmCanvas = document.getElementById('abm-canvas');
  const ABM_W = 840, ABM_H = 460;
  const actx = setupHiDPI(abmCanvas, ABM_W, ABM_H);
  const abmPlayBtn = document.getElementById('abm-play');
  const abmStormBtn = document.getElementById('abm-storm');
  const abmResetBtn = document.getElementById('abm-reset');
  const abmRigidBtn = document.getElementById('abm-mode-rigido');
  const abmSystBtn = document.getElementById('abm-mode-sistemico');
  const abmGrowth = document.getElementById('abm-growth');
  const abmStudies = document.getElementById('abm-studies');
  const abmCare = document.getElementById('abm-care');
  const abmShowNet = document.getElementById('abm-show-net');

  const COLS = 42, ROWS = 24;
  const CW = ABM_W / COLS, CH = ABM_H / ROWS;

  let grid = [], agents = [], careNodes = [], floodParticles = [];
  let abmRunning = true, abmSystemic = false, stormTimer = 0, tick = 0;

  const riverRow = (c) => Math.round(11 + Math.sin(c * 0.19) * 3.2);

  function buildCareNodes() {
    const count = Number(abmCare.value);
    document.getElementById('o-abm-care').textContent = count;
    careNodes = [];
    for (let i = 0; i < count; i++) {
      const col = Math.round(5 + ((COLS - 10) / Math.max(1, count - 1)) * i);
      const rc = riverRow(col);
      const row = i % 2 === 0 ? Math.max(3, rc - 6) : Math.min(ROWS - 4, rc + 6);
      careNodes.push({ col, row, x: (col + 0.5) * CW, y: (row + 0.5) * CH });
    }
  }

  function initAbm() {
    grid = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
    agents = []; floodParticles = []; stormTimer = 0;
    for (let c = 0; c < COLS; c++) {
      const rc = riverRow(c);
      for (let r = 0; r < ROWS; r++) {
        const d = Math.abs(r - rc);
        if (d <= 1) grid[r][c] = 1;
        else if (d <= 3) grid[r][c] = 2;
      }
    }
    for (let r = 2; r < 8; r++) for (let c = 6; c < 15; c++) if (grid[r][c] === 0 && Math.random() < 0.7) grid[r][c] = 3;
    if (abmSystemic) {
      for (let c = 4; c < COLS - 4; c += 3) {
        const rc = riverRow(c);
        if (rc - 2 >= 0) grid[rc - 2][c] = 5;
        if (rc + 2 < ROWS) grid[rc + 2][c] = 5;
      }
    }
    buildCareNodes();
    for (let i = 0; i < 42; i++) {
      agents.push({ x: Math.random() * ABM_W, y: Math.random() * ABM_H, vx: (Math.random() - 0.5) * 1.4, vy: (Math.random() - 0.5) * 1.4, income: Math.random() });
    }
  }

  function stepAbm() {
    const growth = Number(abmGrowth.value) / 100;
    const studies = Number(abmStudies.value) / 100;
    document.getElementById('o-abm-growth').textContent = `${abmGrowth.value}%`;
    document.getElementById('o-abm-studies').textContent = `${abmStudies.value}%`;

    agents.forEach((ag) => {
      let nearest = careNodes[0], bestD = Infinity;
      careNodes.forEach((cn) => { const d = Math.hypot(cn.x - ag.x, cn.y - ag.y); if (d < bestD) { bestD = d; nearest = cn; } });
      if (nearest && bestD > 12) {
        ag.vx += ((nearest.x - ag.x) / bestD) * 0.08;
        ag.vy += ((nearest.y - ag.y) / bestD) * 0.08;
      }
      ag.vx = Math.max(-1.8, Math.min(1.8, ag.vx + (Math.random() - 0.5) * 0.25));
      ag.vy = Math.max(-1.8, Math.min(1.8, ag.vy + (Math.random() - 0.5) * 0.25));
      ag.x = (ag.x + ag.vx + ABM_W) % ABM_W;
      ag.y = (ag.y + ag.vy + ABM_H) % ABM_H;

      if (Math.random() < growth * 0.045) {
        const c = Math.floor(ag.x / CW), r = Math.floor(ag.y / CH);
        const cell = grid[r]?.[c];
        if (cell === 0 && Math.random() < studies + (abmSystemic ? 0.35 : 0.05)) grid[r][c] = 3;
        else if (cell === 2) {
          const pInf = (1 - studies) * (abmSystemic ? 0.14 : 0.72) * (ag.income < 0.55 ? 1.3 : 0.3);
          if (Math.random() < pInf) grid[r][c] = 4;
        }
      }
    });

    if (stormTimer > 0) {
      stormTimer--;
      for (let i = 0; i < 6; i++) {
        const c = Math.floor(Math.random() * 6);
        floodParticles.push({ x: c * CW, y: (riverRow(c) + (Math.random() - 0.5) * 2.4) * CH, vx: abmSystemic ? 2.2 : 4.2, life: 160 });
      }
    }
    floodParticles.forEach((fp) => {
      fp.x += fp.vx;
      const c = Math.min(COLS - 1, Math.max(0, Math.floor(fp.x / CW)));
      fp.y += ((riverRow(c) + 0.5) * CH - fp.y) * 0.1 + (Math.random() - 0.5) * 2.2;
      fp.life--;
    });
    floodParticles = floodParticles.filter((fp) => fp.life > 0 && fp.x < ABM_W);
  }

  function renderAbm() {
    actx.clearRect(0, 0, ABM_W, ABM_H);
    let formal = 0, informal = 0, green = 0, accessSum = 0;

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const val = grid[r][c];
        let fill = 'rgba(120, 145, 255, 0.05)';
        if (val === 1) fill = 'rgba(61, 107, 255, 0.85)';
        else if (val === 2) fill = 'rgba(122, 108, 255, 0.16)';
        else if (val === 3) { fill = '#a9c2ff'; formal++; }
        else if (val === 4) { fill = '#ff6b5a'; informal++; }
        else if (val === 5) { fill = '#5fe0b0'; green++; }

        actx.fillStyle = fill;
        const g = Math.max(1.5, CW * 0.12), rx = c * CW + g / 2, ry = r * CH + g / 2;
        if (actx.roundRect) { actx.beginPath(); actx.roundRect(rx, ry, CW - g, CH - g, Math.min(5, CW * 0.22)); actx.fill(); }
        else actx.fillRect(rx, ry, CW - g, CH - g);

        if (val === 3 || val === 4) {
          const cx = (c + 0.5) * CW, cy = (r + 0.5) * CH;
          let minD = Infinity;
          careNodes.forEach((cn) => { minD = Math.min(minD, Math.hypot(cn.x - cx, cn.y - cy)); });
          accessSum += Math.max(0, 1 - minD / 280);
        }
      }
    }

    if (abmShowNet.checked) {
      actx.save();
      actx.strokeStyle = 'rgba(190, 175, 255, 0.7)'; actx.setLineDash([5, 5]);
      actx.lineWidth = 1.6;
      for (let i = 0; i < careNodes.length - 1; i++) {
        actx.beginPath(); actx.moveTo(careNodes[i].x, careNodes[i].y); actx.lineTo(careNodes[i + 1].x, careNodes[i + 1].y); actx.stroke();
      }
      careNodes.forEach((cn) => {
        actx.beginPath(); actx.arc(cn.x, cn.y, 7, 0, Math.PI * 2);
        actx.setLineDash([]); actx.shadowColor = '#9b8cff'; actx.shadowBlur = 18; actx.fillStyle = '#9b8cff'; actx.fill(); actx.shadowBlur = 0;
        actx.strokeStyle = '#fff'; actx.lineWidth = 1.5; actx.stroke();
      });
      actx.restore();
    }

    actx.fillStyle = '#ffffff';
    agents.forEach((ag) => { actx.beginPath(); actx.arc(ag.x, ag.y, 2.2, 0, Math.PI * 2); actx.fill(); });
    actx.fillStyle = 'rgba(160, 200, 255, 0.85)';
    floodParticles.forEach((fp) => { actx.beginPath(); actx.arc(fp.x, fp.y, 3.8, 0, Math.PI * 2); actx.fill(); });

    if (tick % 8 === 0) {
      const tot = formal + informal;
      const runoff = Math.min(100, Math.max(12, Math.round(25 + tot * 0.28 - green * 1.15 + (abmSystemic ? -12 : 16) + (stormTimer > 0 ? 18 : 0))));
      const access = tot > 0 ? Math.round((accessSum / tot) * 100) : 0;
      document.getElementById('abm-m-formal').textContent = formal;
      document.getElementById('abm-m-informal').textContent = informal;
      document.getElementById('abm-m-runoff').textContent = `${runoff}%`;
      document.getElementById('abm-m-access').textContent = `${access}%`;
    }
  }

  function abmLoop() {
    tick++;
    if (abmRunning) stepAbm();
    renderAbm();
    requestAnimationFrame(abmLoop);
  }

  abmCanvas.addEventListener('click', (e) => {
    const rect = abmCanvas.getBoundingClientRect();
    const c = Math.floor(((e.clientX - rect.left) * (ABM_W / rect.width)) / CW);
    const r = Math.floor(((e.clientY - rect.top) * (ABM_H / rect.height)) / CH);
    if (grid[r]?.[c] !== undefined && grid[r][c] !== 1) grid[r][c] = 5;
  });

  abmPlayBtn.addEventListener('click', () => {
    abmRunning = !abmRunning;
    abmPlayBtn.textContent = abmRunning ? 'PAUSAR' : 'REANUDAR';
  });
  abmStormBtn.addEventListener('click', () => { stormTimer = 95; });
  abmResetBtn.addEventListener('click', initAbm);
  abmCare.addEventListener('input', buildCareNodes);

  abmRigidBtn.addEventListener('click', () => {
    abmSystemic = false; abmRigidBtn.classList.add('active'); abmSystBtn.classList.remove('active');
    abmStudies.value = 20; abmCare.value = 3; initAbm();
  });
  abmSystBtn.addEventListener('click', () => {
    abmSystemic = true; abmSystBtn.classList.add('active'); abmRigidBtn.classList.remove('active');
    abmStudies.value = 82; abmCare.value = 6; initAbm();
  });

  initAbm();
  abmLoop();
})();
