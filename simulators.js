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

})();
