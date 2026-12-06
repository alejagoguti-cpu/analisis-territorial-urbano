/* ==========================================================================
   simulators.js — Red Causal Animada (CLD), Simulador 6.1 (Kroes/Ackoff)
                   y Simulador Complejo 6.2 (ABM + Autómata Celular + Redes)
   ========================================================================== */

(() => {
  const isLight = () => document.documentElement.getAttribute('data-theme') === 'light';

  /* ========================================================================
     SECCIÓN 5: RED CAUSAL INTERACTIVA (CLD ANIMADO)
     ======================================================================== */
  const cldCanvas = document.getElementById('cld-canvas');
  const cctx = cldCanvas.getContext('2d');
  const cldModeBtn = document.getElementById('cld-mode-btn');
  const cldPulseBtn = document.getElementById('cld-pulse-btn');
  const cldStatus = document.getElementById('cld-status-text');

  let cldSystemic = false;
  let cldSelected = null;
  let cldPulses = [];

  const cldNodes = [
    { id: 'crec', label: 'Crecimiento\nUrbano', x: 140, y: 120, color: '#38bdf8' },
    { id: 'imp', label: 'Área de\nImpermeabilización', x: 350, y: 120, color: '#fbbf24' },
    { id: 'esc', label: 'Caudal Pico\nde Escorrentía', x: 580, y: 120, color: '#f87171' },
    { id: 'cap', label: 'Superación\nCapacidad Cauce', x: 820, y: 120, color: '#f87171' },
    { id: 'inu', label: 'Inundaciones\nLocales', x: 1020, y: 235, color: '#ef4444' },
    { id: 'inv', label: 'Inversión en\nCanalización Rígida', x: 750, y: 365, color: '#a78bfa' },
    { id: 'vel', label: 'Velocidad de\nTránsito del Flujo', x: 470, y: 365, color: '#fbbf24' },
    { id: 'aba', label: 'Inundaciones\nAguas Abajo (Cuenca)', x: 200, y: 365, color: '#ef4444' }
  ];

  function getCldEdges() {
    if (!cldSystemic) {
      return [
        { from: 'crec', to: 'imp', pol: '+' },
        { from: 'imp', to: 'esc', pol: '+' },
        { from: 'esc', to: 'cap', pol: '+' },
        { from: 'cap', to: 'inu', pol: '+' },
        { from: 'inu', to: 'inv', pol: '+' },
        { from: 'inv', to: 'inu', pol: '-', curve: -55 },
        { from: 'inv', to: 'vel', pol: '+' },
        { from: 'vel', to: 'aba', pol: '+' },
        { from: 'aba', to: 'crec', pol: '-', curve: -45 }
      ];
    }
    return [
      { from: 'crec', to: 'imp', pol: '+' },
      { from: 'imp', to: 'esc', pol: '+' },
      { from: 'esc', to: 'cap', pol: '+' },
      { from: 'cap', to: 'inu', pol: '+' },
      { from: 'inu', to: 'inv', pol: '+' },
      { from: 'inv', to: 'imp', pol: '-', curve: -40 },
      { from: 'inv', to: 'vel', pol: '-' },
      { from: 'vel', to: 'aba', pol: '+' }
    ];
  }

  function spawnCldPulse(startId = 'crec') {
    const edges = getCldEdges().filter((e) => e.from === startId);
    edges.forEach((e) => cldPulses.push({ edge: e, t: 0, speed: 0.014 }));
  }

  cldModeBtn.addEventListener('click', () => {
    cldSystemic = !cldSystemic;
    cldNodes[5].label = cldSystemic ? 'Inversión en\nInfraestructura Verde\n(SUDS)' : 'Inversión en\nCanalización Rígida';
    cldNodes[5].color = cldSystemic ? '#2dd4bf' : '#a78bfa';
    cldModeBtn.textContent = cldSystemic
      ? 'Volver a Enfoque Mecanicista (Canalización · Bucle R)'
      : 'Cambiar a Enfoque Sistémico (SUDS · Bucle B)';
    cldStatus.textContent = cldSystemic
      ? 'Modo actual: Sistémico (SUDS e Infiltración — Bucle Balanceador B)'
      : 'Modo actual: Mecanicista (Canalización Rígida — Transferencia Aguas Abajo)';
    cldPulses = [];
    spawnCldPulse('crec');
  });

  cldPulseBtn.addEventListener('click', () => spawnCldPulse(cldSelected || 'crec'));

  cldCanvas.addEventListener('click', (e) => {
    const rect = cldCanvas.getBoundingClientRect();
    const mx = (e.clientX - rect.left) * (cldCanvas.width / rect.width);
    const my = (e.clientY - rect.top) * (cldCanvas.height / rect.height);
    const hit = cldNodes.find((n) => Math.hypot(n.x - mx, n.y - my) < 52);
    cldSelected = hit ? hit.id : null;
    if (hit) spawnCldPulse(hit.id);
  });

  function drawCld() {
    const w = cldCanvas.width, h = cldCanvas.height;
    cctx.clearRect(0, 0, w, h);
    const light = isLight();
    const edges = getCldEdges();

    // Loop badge in center
    cctx.save();
    cctx.beginPath();
    cctx.arc(580, 245, 38, 0, Math.PI * 2);
    cctx.fillStyle = cldSystemic ? 'rgba(45,212,191,0.14)' : 'rgba(251,191,36,0.14)';
    cctx.strokeStyle = cldSystemic ? '#2dd4bf' : '#fbbf24';
    cctx.lineWidth = 2;
    cctx.fill();
    cctx.stroke();
    cctx.fillStyle = cldSystemic ? '#2dd4bf' : '#fbbf24';
    cctx.font = '800 18px Inter, system-ui, sans-serif';
    cctx.textAlign = 'center';
    cctx.fillText(cldSystemic ? 'B' : 'R', 580, 244);
    cctx.font = '600 10px Inter, system-ui, sans-serif';
    cctx.fillText(cldSystemic ? 'Balanceador' : 'Transferencia', 580, 260);
    cctx.restore();

    // Draw edges
    edges.forEach((e) => {
      const a = cldNodes.find((n) => n.id === e.from);
      const b = cldNodes.find((n) => n.id === e.to);
      const highlighted = !cldSelected || cldSelected === e.from || cldSelected === e.to;
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2 + (e.curve || 0);
      const col = e.pol === '+' ? '#38bdf8' : '#f87171';

      cctx.save();
      cctx.beginPath();
      cctx.moveTo(a.x, a.y);
      cctx.quadraticCurveTo(mx, my, b.x, b.y);
      cctx.strokeStyle = col;
      cctx.globalAlpha = highlighted ? 0.85 : 0.2;
      cctx.lineWidth = highlighted ? 2.6 : 1.4;
      cctx.stroke();

      // Polarity label
      const lx = 0.25 * a.x + 0.5 * mx + 0.25 * b.x;
      const ly = 0.25 * a.y + 0.5 * my + 0.25 * b.y;
      cctx.fillStyle = light ? '#ffffff' : '#0e1824';
      cctx.beginPath();
      cctx.arc(lx, ly, 12, 0, Math.PI * 2);
      cctx.fill();
      cctx.strokeStyle = col;
      cctx.lineWidth = 1.6;
      cctx.stroke();
      cctx.fillStyle = col;
      cctx.font = '800 13px monospace';
      cctx.textAlign = 'center';
      cctx.textBaseline = 'middle';
      cctx.fillText(e.pol, lx, ly + 0.5);
      cctx.restore();
    });

    // Animate pulses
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
      cctx.beginPath();
      cctx.arc(px, py, 6.5, 0, Math.PI * 2);
      cctx.fillStyle = p.edge.pol === '+' ? '#38bdf8' : '#f87171';
      cctx.shadowColor = cctx.fillStyle;
      cctx.shadowBlur = 14;
      cctx.fill();
      cctx.restore();

      if (p.t < 1) {
        nextPulses.push(p);
      } else if (nextPulses.length < 18) {
        const outgoing = edges.filter((e) => e.from === p.edge.to);
        outgoing.forEach((ne) => {
          if (Math.random() < 0.72) nextPulses.push({ edge: ne, t: 0, speed: 0.013 });
        });
      }
    });
    cldPulses = nextPulses;
    if (cldPulses.length === 0 && Math.random() < 0.015) spawnCldPulse('crec');

    // Draw nodes (crisp architectural 3px corners)
    cldNodes.forEach((n) => {
      const selected = cldSelected === n.id;
      cctx.save();
      cctx.beginPath();
      cctx.roundRect(n.x - 74, n.y - 34, 148, 68, 3);
      cctx.fillStyle = light ? '#ffffff' : '#0c131c';
      cctx.strokeStyle = selected ? '#2dd4bf' : n.color;
      cctx.lineWidth = selected ? 2.5 : 1.4;
      cctx.fill();
      cctx.stroke();

      cctx.fillStyle = light ? '#0b1522' : '#e6eef5';
      cctx.font = '600 12px Manrope, system-ui, sans-serif';
      cctx.textAlign = 'center';
      cctx.textBaseline = 'middle';
      const lines = n.label.split('\n');
      lines.forEach((line, i) => {
        const offset = (i - (lines.length - 1) / 2) * 15;
        cctx.fillText(line, n.x, n.y + offset);
      });
      cctx.restore();
    });

    requestAnimationFrame(drawCld);
  }
  spawnCldPulse('crec');
  drawCld();

  /* ========================================================================
     SECCIÓN 6.1: SIMULADOR CENTRALIZADO (TRADE-OFF KROES & DESACOPLE ACKOFF)
     ======================================================================== */
  const sDens = document.getElementById('s61-dens');
  const sGreen = document.getElementById('s61-green');
  const sStud = document.getElementById('s61-studies');
  const sGov = document.getElementById('s61-gov');

  const oDens = document.getElementById('o61-dens');
  const oGreen = document.getElementById('o61-green');
  const oStud = document.getElementById('o61-studies');
  const oGov = document.getElementById('o61-gov');

  const mEff = document.getElementById('m61-eff');
  const mRes = document.getElementById('m61-res');
  const mMis = document.getElementById('m61-mis');
  const mInf = document.getElementById('m61-inf');
  const s61Diag = document.getElementById('s61-diagnosis');

  const tfCanvas = document.getElementById('tradeoff-canvas');
  const tfCtx = tfCanvas.getContext('2d');
  const trCanvas = document.getElementById('trajectory-canvas');
  const trCtx = trCanvas.getContext('2d');

  function compute61() {
    const u1 = Number(sDens.value);    // Densification / impermeabilization
    const u2 = Number(sGreen.value);   // Green infrastructure / SUDS
    const u3 = Number(sStud.value);    // 1:2000 detailed studies funding
    const u4 = Number(sGov.value);     // Participatory governance

    oDens.textContent = `${u1}%`;
    oGreen.textContent = `${u2}%`;
    oStud.textContent = `${u3}%`;
    oGov.textContent = `${u4}%`;

    // Constructive/Economic efficiency (benefits from u1 & u3, slightly tempered by u2 cost)
    const eff = Math.min(100, Math.max(8, Math.round(0.62 * u1 + 0.34 * u3 + 0.12 * u4 - 0.14 * u2 + 10)));
    // Hydrological & territorial resilience
    const res = Math.min(100, Math.max(5, Math.round(88 - 0.62 * u1 + 0.55 * u2 + 0.22 * u3 + 0.18 * u4)));
    // Informal settlement pressure (high when studies u3 & governance u4 are low under high pressure)
    const informal = Math.min(100, Math.max(4, Math.round(78 - 0.52 * u3 - 0.34 * u4 + 0.24 * Math.max(0, u1 - 50))));
    // Ackoff Mismatch Index (gap between designed model and adaptive reality)
    const mismatch = Math.min(100, Math.max(5, Math.round(0.45 * informal + 0.35 * (100 - res) + 0.25 * (100 - u4))));

    mEff.textContent = `${eff}/100`;
    mRes.textContent = `${res}/100`;
    mMis.textContent = `${mismatch}%`;
    mInf.textContent = `${informal}%`;

    if (mismatch >= 60) {
      s61Diag.style.borderLeftColor = 'var(--danger)';
      s61Diag.innerHTML = `<strong>Alto Desacople (Ackoff):</strong> La brecha entre el modelo normativo y el sistema real dispara la ocupación informal (${informal}%) y transfiere riesgo aguas abajo.`;
    } else if (mismatch >= 35) {
      s61Diag.style.borderLeftColor = 'var(--warn)';
      s61Diag.innerHTML = `<strong>Trade-off en Tensión (Kroes):</strong> Existen compromisos activos entre edificabilidad (${eff}) y resiliencia hídrica (${res}). Incrementa SUDS o estudios 1:2.000.`;
    } else {
      s61Diag.style.borderLeftColor = 'var(--accent)';
      s61Diag.innerHTML = `<strong>Equilibrio Sistémico Sostenible:</strong> Gobernanza participativa y estudios 1:2.000 habilitan suelo formal resiliente con bajo desacople (${mismatch}%).`;
    }

    drawTradeoffChart(eff, res, u2);
    drawTrajectoryChart(u1, u2, u3, u4);
  }

  function drawTradeoffChart(eff, res, u2) {
    const w = tfCanvas.width, h = tfCanvas.height;
    tfCtx.clearRect(0, 0, w, h);
    const light = isLight();
    const axisCol = light ? '#64748b' : '#475569';
    const textCol = light ? '#0f1c2e' : '#cbd5e1';

    const pad = { l: 48, r: 22, t: 24, b: 40 };
    const pw = w - pad.l - pad.r;
    const ph = h - pad.t - pad.b;

    // Grid
    tfCtx.strokeStyle = light ? 'rgba(15,28,46,0.08)' : 'rgba(148,163,184,0.12)';
    for (let i = 0; i <= 4; i++) {
      const gx = pad.l + (pw * i) / 4;
      const gy = pad.t + (ph * i) / 4;
      tfCtx.beginPath(); tfCtx.moveTo(gx, pad.t); tfCtx.lineTo(gx, h - pad.b); tfCtx.stroke();
      tfCtx.beginPath(); tfCtx.moveTo(pad.l, gy); tfCtx.lineTo(w - pad.r, gy); tfCtx.stroke();
    }

    // Pareto frontier curve (shifts outward with SUDS / governance innovation)
    tfCtx.beginPath();
    for (let x = 0; x <= 100; x += 2) {
      const frontierY = Math.max(0, Math.min(100, 96 - Math.pow(x / 100, 1.85) * 76 + (u2 - 50) * 0.14));
      const px = pad.l + (x / 100) * pw;
      const py = h - pad.b - (frontierY / 100) * ph;
      if (x === 0) tfCtx.moveTo(px, py); else tfCtx.lineTo(px, py);
    }
    tfCtx.strokeStyle = '#2dd4bf';
    tfCtx.lineWidth = 2.5;
    tfCtx.setLineDash([6, 4]);
    tfCtx.stroke();
    tfCtx.setLineDash([]);

    // Axes
    tfCtx.strokeStyle = axisCol;
    tfCtx.lineWidth = 1.5;
    tfCtx.beginPath();
    tfCtx.moveTo(pad.l, pad.t);
    tfCtx.lineTo(pad.l, h - pad.b);
    tfCtx.lineTo(w - pad.r, h - pad.b);
    tfCtx.stroke();

    // Labels
    tfCtx.fillStyle = textCol;
    tfCtx.font = '600 11px Inter, system-ui, sans-serif';
    tfCtx.textAlign = 'center';
    tfCtx.fillText('Eficiencia Constructiva / Edificabilidad →', pad.l + pw / 2, h - 12);
    tfCtx.save();
    tfCtx.translate(15, pad.t + ph / 2);
    tfCtx.rotate(-Math.PI / 2);
    tfCtx.fillText('Resiliencia Hídrica & Equidad →', 0, 0);
    tfCtx.restore();

    // Current policy point
    const cx = pad.l + (eff / 100) * pw;
    const cy = h - pad.b - (res / 100) * ph;
    tfCtx.beginPath();
    tfCtx.arc(cx, cy, 14, 0, Math.PI * 2);
    tfCtx.fillStyle = 'rgba(56, 189, 248, 0.22)';
    tfCtx.fill();
    tfCtx.beginPath();
    tfCtx.arc(cx, cy, 6.5, 0, Math.PI * 2);
    tfCtx.fillStyle = '#38bdf8';
    tfCtx.fill();
    tfCtx.fillStyle = textCol;
    tfCtx.font = '700 11px Inter, system-ui, sans-serif';
    tfCtx.fillText(`Escenario (${eff}, ${res})`, Math.min(w - 62, Math.max(pad.l + 55, cx)), cy - 16);
  }

  function drawTrajectoryChart(u1, u2, u3, u4) {
    const w = trCanvas.width, h = trCanvas.height;
    trCtx.clearRect(0, 0, w, h);
    const light = isLight();
    const pad = { l: 44, r: 18, t: 28, b: 38 };
    const pw = w - pad.l - pad.r;
    const ph = h - pad.t - pad.b;

    // Simulate 12 years of POT horizon
    const years = 12;
    const riskSeries = [];
    const informalSeries = [];
    const wellbeingSeries = [];

    let risk = 35, inf = 28, well = 50;
    for (let y = 0; y <= years; y++) {
      riskSeries.push(risk);
      informalSeries.push(inf);
      wellbeingSeries.push(well);

      const dRisk = (u1 * 0.11 - u2 * 0.10 - u3 * 0.04) * 0.75;
      const dInf = ((100 - u3) * 0.09 + (100 - u4) * 0.06 - 5.2) * 0.7;
      risk = Math.max(5, Math.min(98, risk + dRisk));
      inf = Math.max(4, Math.min(96, inf + dInf));
      well = Math.max(6, Math.min(98, 100 - 0.52 * risk - 0.42 * inf + u4 * 0.16));
    }

    // Grid
    trCtx.strokeStyle = light ? 'rgba(15,28,46,0.08)' : 'rgba(148,163,184,0.12)';
    for (let i = 0; i <= 4; i++) {
      const gy = pad.t + (ph * i) / 4;
      trCtx.beginPath(); trCtx.moveTo(pad.l, gy); trCtx.lineTo(w - pad.r, gy); trCtx.stroke();
    }

    const plotLine = (arr, color) => {
      trCtx.beginPath();
      arr.forEach((v, i) => {
        const x = pad.l + (i / years) * pw;
        const y = h - pad.b - (v / 100) * ph;
        if (i === 0) trCtx.moveTo(x, y); else trCtx.lineTo(x, y);
      });
      trCtx.strokeStyle = color;
      trCtx.lineWidth = 2.6;
      trCtx.stroke();
    };

    plotLine(riskSeries, '#f87171');
    plotLine(informalSeries, '#fbbf24');
    plotLine(wellbeingSeries, '#2dd4bf');

    // Legend & x-axis
    const textCol = light ? '#0f1c2e' : '#cbd5e1';
    trCtx.fillStyle = textCol;
    trCtx.font = '600 10.5px Inter, system-ui, sans-serif';
    trCtx.textAlign = 'center';
    trCtx.fillText('Horizonte de Vigencia del POT (Año 0 → Año 12)', pad.l + pw / 2, h - 12);

    const legend = [
      { label: 'Bienestar Territorial', col: '#2dd4bf', x: pad.l + 10 },
      { label: 'Riesgo Hídrico', col: '#f87171', x: pad.l + 155 },
      { label: 'Informalidad', col: '#fbbf24', x: pad.l + 270 }
    ];
    legend.forEach((l) => {
      trCtx.fillStyle = l.col;
      trCtx.fillRect(l.x, 8, 10, 10);
      trCtx.fillStyle = textCol;
      trCtx.textAlign = 'left';
      trCtx.fillText(l.label, l.x + 14, 16);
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
  window.addEventListener('themechange', compute61);
  compute61();

  /* ========================================================================
     SECCIÓN 6.2: SIMULADOR COMPLEJO (ABM + AUTÓMATA CELULAR + REDES URBANAS)
     ======================================================================== */
  const abmCanvas = document.getElementById('abm-canvas');
  const actx = abmCanvas.getContext('2d');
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
  const CELL_W = abmCanvas.width / COLS;
  const CELL_H = abmCanvas.height / ROWS;

  // Cell states: 0=rural, 1=river, 2=pomca_high_risk, 3=formal, 4=informal, 5=green_suds
  let grid = [];
  let agents = [];
  let careNodes = [];
  let floodParticles = [];
  let abmRunning = true;
  let abmSystemic = false;
  let stormTimer = 0;
  let frameTick = 0;

  function riverCenterRow(col) {
    return Math.round(11 + Math.sin(col * 0.19) * 3.2);
  }

  function buildCareNodes() {
    const count = Number(abmCare.value);
    document.getElementById('o-abm-care').textContent = count;
    careNodes = [];
    for (let i = 0; i < count; i++) {
      const col = Math.round(5 + ((COLS - 10) / Math.max(1, count - 1)) * i);
      const rCenter = riverCenterRow(col);
      const row = i % 2 === 0 ? Math.max(3, rCenter - 6) : Math.min(ROWS - 4, rCenter + 6);
      careNodes.push({ col, row, x: (col + 0.5) * CELL_W, y: (row + 0.5) * CELL_H });
    }
  }

  function initAbm() {
    grid = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
    agents = [];
    floodParticles = [];
    stormTimer = 0;

    for (let c = 0; c < COLS; c++) {
      const rc = riverCenterRow(c);
      for (let r = 0; r < ROWS; r++) {
        const d = Math.abs(r - rc);
        if (d <= 1) grid[r][c] = 1; // river + ronda
        else if (d <= 3) grid[r][c] = 2; // POMCA high risk
      }
    }

    // Initial urban core
    for (let r = 2; r < 8; r++) {
      for (let c = 6; c < 15; c++) {
        if (grid[r][c] === 0 && Math.random() < 0.7) grid[r][c] = 3;
      }
    }

    // Initial green SUDS if systemic
    if (abmSystemic) {
      for (let c = 4; c < COLS - 4; c += 3) {
        const rc = riverCenterRow(c);
        if (rc - 2 >= 0) grid[rc - 2][c] = 5;
        if (rc + 2 < ROWS) grid[rc + 2][c] = 5;
      }
    }

    buildCareNodes();

    // Seed autonomous agents
    for (let i = 0; i < 40; i++) {
      agents.push({
        x: Math.random() * abmCanvas.width,
        y: Math.random() * abmCanvas.height,
        vx: (Math.random() - 0.5) * 1.4,
        vy: (Math.random() - 0.5) * 1.4,
        income: Math.random() // < 0.45 lower income households
      });
    }
  }

  function stepAbm() {
    const growth = Number(abmGrowth.value) / 100;
    const studies = Number(abmStudies.value) / 100;
    document.getElementById('o-abm-growth').textContent = `${abmGrowth.value}%`;
    document.getElementById('o-abm-studies').textContent = `${abmStudies.value}%`;

    // Move agents toward nearest care/mobility node and occasionally settle
    agents.forEach((ag) => {
      let nearest = careNodes[0];
      let bestD = Infinity;
      careNodes.forEach((cn) => {
        const d = Math.hypot(cn.x - ag.x, cn.y - ag.y);
        if (d < bestD) { bestD = d; nearest = cn; }
      });

      if (nearest && bestD > 12) {
        ag.vx += ((nearest.x - ag.x) / bestD) * 0.08;
        ag.vy += ((nearest.y - ag.y) / bestD) * 0.08;
      }
      ag.vx = Math.max(-1.8, Math.min(1.8, ag.vx + (Math.random() - 0.5) * 0.25));
      ag.vy = Math.max(-1.8, Math.min(1.8, ag.vy + (Math.random() - 0.5) * 0.25));
      ag.x = (ag.x + ag.vx + abmCanvas.width) % abmCanvas.width;
      ag.y = (ag.y + ag.vy + abmCanvas.height) % abmCanvas.height;

      // Settlement decision (Homo sapiens oeconomicus rule-user)
      if (Math.random() < growth * 0.045) {
        const c = Math.floor(ag.x / CELL_W);
        const r = Math.floor(ag.y / CELL_H);
        const cell = grid[r]?.[c];
        if (cell === 0) {
          // Rural cell: becomes formal if studies/legal land available
          if (Math.random() < studies + (abmSystemic ? 0.35 : 0.05)) {
            grid[r][c] = 3;
          }
        } else if (cell === 2) {
          // POMCA High Threat zone: informal emergence when formal land is blocked!
          const informalProb = (1 - studies) * (abmSystemic ? 0.14 : 0.72) * (ag.income < 0.55 ? 1.3 : 0.3);
          if (Math.random() < informalProb) grid[r][c] = 4;
        }
      }
    });

    // Storm particles
    if (stormTimer > 0) {
      stormTimer--;
      for (let i = 0; i < 6; i++) {
        const c = Math.floor(Math.random() * 6);
        const r = riverCenterRow(c) + (Math.random() - 0.5) * 2.5;
        floodParticles.push({
          x: c * CELL_W,
          y: r * CELL_H,
          vx: abmSystemic ? 2.1 : 4.2,
          life: 160
        });
      }
    }

    floodParticles.forEach((fp) => {
      fp.x += fp.vx;
      const c = Math.min(COLS - 1, Math.max(0, Math.floor(fp.x / CELL_W)));
      const targetY = (riverCenterRow(c) + 0.5) * CELL_H;
      fp.y += (targetY - fp.y) * 0.1 + (Math.random() - 0.5) * 2.4;
      fp.life--;
    });
    floodParticles = floodParticles.filter((fp) => fp.life > 0 && fp.x < abmCanvas.width);
  }

  function renderAbm() {
    const light = isLight();
    actx.clearRect(0, 0, abmCanvas.width, abmCanvas.height);

    let formalCount = 0, informalCount = 0, greenCount = 0, accessSum = 0;

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const val = grid[r][c];
        let fill = light ? '#e2e8f0' : '#0b1623';
        if (val === 1) fill = '#0284c7';
        else if (val === 2) fill = 'rgba(245, 158, 11, 0.34)';
        else if (val === 3) { fill = '#38bdf8'; formalCount++; }
        else if (val === 4) { fill = '#f87171'; informalCount++; }
        else if (val === 5) { fill = '#10b981'; greenCount++; }

        actx.fillStyle = fill;
        actx.fillRect(c * CELL_W + 0.5, r * CELL_H + 0.5, CELL_W - 1, CELL_H - 1);

        if (val === 3 || val === 4) {
          const cx = (c + 0.5) * CELL_W;
          const cy = (r + 0.5) * CELL_H;
          let minD = Infinity;
          careNodes.forEach((cn) => { minD = Math.min(minD, Math.hypot(cn.x - cx, cn.y - cy)); });
          accessSum += Math.max(0, 1 - minD / 280);
        }
      }
    }

    // Mobility & Care Network overlay
    if (abmShowNet.checked) {
      actx.save();
      actx.strokeStyle = 'rgba(167, 139, 250, 0.65)';
      actx.lineWidth = 2;
      for (let i = 0; i < careNodes.length - 1; i++) {
        const a = careNodes[i], b = careNodes[i + 1];
        actx.beginPath();
        actx.moveTo(a.x, a.y);
        actx.lineTo(b.x, b.y);
        actx.stroke();
      }
      careNodes.forEach((cn) => {
        actx.beginPath();
        actx.arc(cn.x, cn.y, 8, 0, Math.PI * 2);
        actx.fillStyle = '#a78bfa';
        actx.fill();
        actx.strokeStyle = '#ffffff';
        actx.lineWidth = 2;
        actx.stroke();
      });
      actx.restore();
    }

    // Draw agents
    actx.fillStyle = light ? '#0f1c2e' : '#f8fafc';
    agents.forEach((ag) => {
      actx.beginPath();
      actx.arc(ag.x, ag.y, 2.5, 0, Math.PI * 2);
      actx.fill();
    });

    // Draw flood particles
    floodParticles.forEach((fp) => {
      actx.beginPath();
      actx.arc(fp.x, fp.y, 4.2, 0, Math.PI * 2);
      actx.fillStyle = '#7dd3fc';
      actx.fill();
    });

    // Update telemetry every 8 frames
    if (frameTick % 8 === 0) {
      const totalUrban = formalCount + informalCount;
      const runoff = Math.min(100, Math.max(12, Math.round(25 + totalUrban * 0.28 - greenCount * 1.15 + (abmSystemic ? -12 : 16) + (stormTimer > 0 ? 18 : 0))));
      const access = totalUrban > 0 ? Math.round((accessSum / totalUrban) * 100) : 0;
      document.getElementById('abm-m-formal').textContent = formalCount;
      document.getElementById('abm-m-informal').textContent = informalCount;
      document.getElementById('abm-m-runoff').textContent = `${runoff}%`;
      document.getElementById('abm-m-access').textContent = `${access}%`;
    }
  }

  function abmLoop() {
    frameTick++;
    if (abmRunning) stepAbm();
    renderAbm();
    requestAnimationFrame(abmLoop);
  }

  abmCanvas.addEventListener('click', (e) => {
    const rect = abmCanvas.getBoundingClientRect();
    const c = Math.floor(((e.clientX - rect.left) * (abmCanvas.width / rect.width)) / CELL_W);
    const r = Math.floor(((e.clientY - rect.top) * (abmCanvas.height / rect.height)) / CELL_H);
    if (grid[r]?.[c] !== undefined && grid[r][c] !== 1) {
      grid[r][c] = 5; // Place green SUDS park
    }
  });

  abmPlayBtn.addEventListener('click', () => {
    abmRunning = !abmRunning;
    abmPlayBtn.textContent = abmRunning ? '⏸ Pausar' : '▶ Reanudar';
  });
  abmStormBtn.addEventListener('click', () => { stormTimer = 95; });
  abmResetBtn.addEventListener('click', initAbm);
  abmCare.addEventListener('input', buildCareNodes);

  abmRigidBtn.addEventListener('click', () => {
    abmSystemic = false;
    abmRigidBtn.classList.add('active');
    abmSystBtn.classList.remove('active');
    abmStudies.value = 20;
    abmCare.value = 3;
    initAbm();
  });
  abmSystBtn.addEventListener('click', () => {
    abmSystemic = true;
    abmSystBtn.classList.add('active');
    abmRigidBtn.classList.remove('active');
    abmStudies.value = 82;
    abmCare.value = 6;
    initAbm();
  });

  initAbm();
  abmLoop();
})();
