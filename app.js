/* ==========================================================================
   app.js — Coreografía de scroll, Mazo 6 Capas, Lente Cartográfico 1:25k→2k,
            Bogotá POT, 4 Fases, Actores y Matriz de Integración CSV
   ========================================================================== */

(() => {
  // Fallback for range progress if accent-color unsupported
  if (!CSS.supports('accent-color', 'auto')) {
    document.querySelectorAll('input[type="range"]').forEach((el) => {
      const sync = () => {
        const pct = ((el.value - el.min) / (el.max - el.min)) * 100;
        el.style.setProperty('--progress', `${pct}%`);
      };
      sync();
      el.addEventListener('input', sync);
    });
  }

  // 1. SCROLL CHOREOGRAPHY & ACTIVE SCENE (Drives Three.js camera!)
  const scrollLine = document.getElementById('scroll-line');
  const navLinks = document.querySelectorAll('.nav-links a');
  const scenes = document.querySelectorAll('section.scene');
  const triggered = new Set();

  // Slide-over Doctoral Reader
  const readerDialog = document.getElementById('doctoral-reader');
  document.querySelectorAll('[data-open-doc]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      if (!readerDialog) return;
      readerDialog.showModal();
      const targetId = el.dataset.openDoc;
      const targetEl = document.getElementById(targetId);
      if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
  document.getElementById('close-reader')?.addEventListener('click', () => readerDialog?.close());
  readerDialog?.addEventListener('click', (e) => { if (e.target === readerDialog) readerDialog.close(); });

  // Fullscreen toggle for embedded Figma platform
  const figmaShell = document.getElementById('figma-shell');
  document.getElementById('figma-fs-btn')?.addEventListener('click', () => {
    if (!figmaShell) return;
    if (document.fullscreenElement) document.exitFullscreen?.();
    else figmaShell.requestFullscreen?.();
  });

  window.addEventListener('scroll', () => {
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docH > 0 ? Math.min(100, (window.scrollY / docH) * 100) : 0;
    if (scrollLine) scrollLine.style.width = `${pct}%`;
  }, { passive: true });

  const sceneObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        const sc = e.target.dataset.scene || e.target.id;
        document.body.setAttribute('data-scene', sc);
        navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${e.target.id}`));
        if (!triggered.has(sc)) {
          triggered.add(sc);
          if (sc === 'cld') document.getElementById('cld-pulse-btn')?.click();
          if (sc === 'sim-complejo') document.getElementById('abm-storm')?.click();
        }
      }
    });
  }, { threshold: 0.22 });
  scenes.forEach((s) => sceneObs.observe(s));

  // 2. FANNED 6-CARD HOLOGRAPHIC DECK
  const deckCards = document.querySelectorAll('#layer-deck .iso-card');
  const deckLegs = document.querySelectorAll('#deck-legend .deck-leg-item');

  function highlightDeck(idx) {
    deckCards.forEach((c) => c.classList.toggle('lifted', c.dataset.card === idx));
    deckLegs.forEach((l) => l.classList.toggle('active', l.dataset.card === idx));
  }
  function clearDeck() {
    deckCards.forEach((c) => c.classList.remove('lifted'));
    deckLegs.forEach((l) => l.classList.remove('active'));
  }

  deckCards.forEach((c) => {
    c.addEventListener('mouseenter', () => highlightDeck(c.dataset.card));
    c.addEventListener('mouseleave', clearDeck);
  });
  deckLegs.forEach((l) => {
    l.addEventListener('mouseenter', () => highlightDeck(l.dataset.card));
    l.addEventListener('mouseleave', clearDeck);
    l.addEventListener('click', () => {
      document.querySelector(`#layer-deck .iso-card[data-card="${l.dataset.card}"]`)?.click();
    });
  });

  // 2.5. SECTION 01 INTERACTIVE EPISTEMOLOGICAL NETWORK (REAL vs MODEL vs MISMATCH)
  const epCanvas = document.getElementById('epist-network-canvas');
  if (epCanvas) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const EW = 1180, EH = 430;
    epCanvas.width = EW * dpr;
    epCanvas.height = EH * dpr;
    const ectx = epCanvas.getContext('2d');
    ectx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const modeBtns = document.querySelectorAll('#epist-modes .mode-btn');
    const txtPanels = document.querySelectorAll('#epist-txt [data-ep-panel]');
    const rigSlider = document.getElementById('epist-rig-slider');
    const rigOut = document.getElementById('epist-rig-out');
    const nodeCallout = document.getElementById('epist-node-callout');
    const modeBadge = document.getElementById('epist-mode-badge');

    let epMode = 'real';
    let epSelected = null;
    let epHover = null;
    let epTick = 0;

    // 5 nodos EXCLUSIVOS del Sistema Real (red orgánica viva)
    const realNodes = [
      { id: 'agua', label: 'Cuenca y Agua', sub: 'Biofísico', color: '#38bdf8', rx: 210, ry: 155, info: 'Cuenca y Agua: hidrología variable y rondas naturales en evolución continua.' },
      { id: 'eco', label: 'Ecosistemas', sub: 'Biofísico', color: '#2dd4bf', rx: 370, ry: 310, info: 'Ecosistemas: estructura ecológica y recarga hídrica que amortiguan crecientes.' },
      { id: 'hab', label: 'Habitantes (Dopfer)', sub: 'Reglas adaptativas', color: '#a78bfa', rx: 600, ry: 145, info: 'Homo sapiens oeconomicus (Dopfer): ciudadanos creadores y usuarios de reglas adaptativas.' },
      { id: 'auto', label: 'Autoconstrucción', sub: 'Dinámica social', color: '#a78bfa', rx: 785, ry: 305, info: 'Autoconstrucción: respuesta real del sistema social para satisfacer vivienda y acceso.' },
      { id: 'cult', label: 'Cultura y Prácticas', sub: 'Geels & Kemp', color: '#2dd4bf', rx: 970, ry: 165, info: 'Innovación Multinivel (Geels & Kemp): co-evolución entre tecnología, prácticas sociales y territorio.' }
    ];
    realNodes.forEach((n) => { n.x = n.rx; n.y = n.ry; n.phase = Math.random() * Math.PI * 2; });

    // 5 nodos EXCLUSIVOS del Modelo Diseñado (retícula simbólica ortogonal)
    const modelNodes = [
      { id: 'hec', label: 'HEC-RAS / SWMM', sub: 'Modelo Hidráulico', color: '#38bdf8', gx: 220, gy: 135, pair: 'agua', alert: 'RONDA RÍGIDA VS. BARRIOS', info: 'Simulación hidráulica 1D/2D diseñada para delimitar manchas de inundación y rondas.' },
      { id: 'geo', label: 'Estabilidad / CA', sub: 'Modelo Geotécnico', color: '#38bdf8', gx: 405, gy: 295, pair: 'eco', alert: 'BRECHA ESCALA 1:2.000', info: 'Modelos de susceptibilidad y autómatas celulares para calificar amenaza.' },
      { id: 'pot', label: 'Zonificación POT', sub: 'Ackoff & Kroes', color: '#38bdf8', gx: 590, gy: 135, pair: 'hab', alert: 'INCUMPLIMIENTO NORMATIVO', info: 'Estatuto de usos del suelo: construcción simbólica diseñada para orientar el territorio.' },
      { id: 'od', label: 'Matriz Origen-Destino', sub: 'Modelo Tráfico', color: '#38bdf8', gx: 775, gy: 295, pair: 'auto', alert: 'CONGESTIÓN NO PREVISTA', info: 'Modelo formal de flujo vehicular que simplifica movilidad activa y transporte informal.' },
      { id: 'dec', label: 'Decreto Reglamentario', sub: 'Artefacto Legal', color: '#38bdf8', gx: 960, gy: 135, pair: 'cult', alert: 'RECHAZO SOCIAL', info: 'Regla formal prescrita desde arriba (top-down) para condicionar el comportamiento urbano.' }
    ];

    const realLinks = [['agua', 'eco'], ['agua', 'hab'], ['eco', 'hab'], ['eco', 'auto'], ['hab', 'auto'], ['hab', 'cult'], ['auto', 'cult']];
    const modelLinks = [['hec', 'geo'], ['hec', 'pot'], ['geo', 'pot'], ['geo', 'od'], ['pot', 'od'], ['pot', 'dec'], ['od', 'dec']];

    const realSignals = realLinks.map(([a, b]) => ({ a, b, t: Math.random(), speed: 0.005 + Math.random() * 0.004 }));
    const modelSignals = modelLinks.map(([a, b]) => ({ a, b, t: Math.random(), speed: 0.006 + Math.random() * 0.003 }));

    function setEpMode(mode) {
      epMode = mode;
      epSelected = null;
      epHover = null;
      modeBtns.forEach((b) => b.classList.toggle('active', b.dataset.mode === mode));
      txtPanels.forEach((p) => { p.hidden = p.dataset.epPanel !== mode; });
      if (mode === 'real') {
        modeBadge.textContent = 'SISTEMA REAL · RED ADAPTATIVA (GEELS · KEMP · DOPFER)';
        modeBadge.style.color = '#2dd4bf';
        nodeCallout.textContent = 'Vista exclusiva del Sistema Real: pasa o haz clic sobre un nodo vivo para inspeccionarlo.';
      } else if (mode === 'model') {
        modeBadge.textContent = 'MODELO DISEÑADO · ARTEFACTOS SIMBÓLICOS (ACKOFF · KROES)';
        modeBadge.style.color = '#38bdf8';
        nodeCallout.textContent = 'Vista exclusiva del Modelo Diseñado: artefactos técnicos y normativos en retícula rígida.';
      } else {
        modeBadge.textContent = 'DESACOPLE (MISMATCH) · BRECHA MODELO VS. SISTEMA REAL';
        modeBadge.style.color = '#ff5a36';
        nodeCallout.textContent = 'Desacople activo: mueve la RIGIDEZ para ver cómo se separan el modelo y la realidad.';
      }
    }

    modeBtns.forEach((b) => b.addEventListener('click', () => setEpMode(b.dataset.mode)));
    rigSlider.addEventListener('input', () => {
      rigOut.textContent = `${rigSlider.value}%`;
      if (epMode !== 'mismatch') setEpMode('mismatch');
    });

    function visibleNodes() {
      if (epMode === 'real') return realNodes.map((n) => ({ ...n, px: n.x, py: n.y }));
      if (epMode === 'model') return modelNodes.map((n) => ({ ...n, px: n.gx, py: n.gy }));
      const rig = Number(rigSlider.value) / 100;
      const shiftY = 24 + rig * 46;
      return [
        ...realNodes.map((n) => ({ ...n, px: n.x, py: n.y + shiftY * 0.45 })),
        ...modelNodes.map((n) => ({ ...n, px: n.gx, py: n.gy - shiftY * 0.45 }))
      ];
    }

    function hitEpNode(e) {
      const r = epCanvas.getBoundingClientRect();
      const mx = (e.clientX - r.left) * (EW / r.width);
      const my = (e.clientY - r.top) * (EH / r.height);
      return visibleNodes().find((n) => Math.hypot(n.px - mx, n.py - my) < 34) || null;
    }

    epCanvas.addEventListener('mousemove', (e) => {
      const hit = hitEpNode(e);
      epHover = hit ? hit.id : null;
      if (hit) nodeCallout.textContent = hit.info;
    });
    epCanvas.addEventListener('click', (e) => {
      const hit = hitEpNode(e);
      epSelected = hit ? hit.id : null;
      if (hit) nodeCallout.textContent = hit.info;
    });

    function drawEpNetwork() {
      epTick += 0.018;
      const rig = Number(rigSlider.value) / 100;
      const activeId = epSelected || epHover;
      ectx.clearRect(0, 0, EW, EH);

      ectx.strokeStyle = 'rgba(255,255,255,0.035)';
      ectx.lineWidth = 1;
      for (let x = 0; x < EW; x += 48) { ectx.beginPath(); ectx.moveTo(x, 0); ectx.lineTo(x, EH); ectx.stroke(); }
      for (let y = 0; y < EH; y += 48) { ectx.beginPath(); ectx.moveTo(0, y); ectx.lineTo(EW, y); ectx.stroke(); }

      realNodes.forEach((n) => {
        n.x = n.rx + Math.sin(epTick + n.phase) * 14;
        n.y = n.ry + Math.cos(epTick * 0.85 + n.phase) * 12;
      });

      if (epMode === 'real') {
        realLinks.forEach(([aId, bId]) => {
          const a = realNodes.find((n) => n.id === aId), b = realNodes.find((n) => n.id === bId);
          const hi = !activeId || activeId === aId || activeId === bId;
          const cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2 - 22;
          ectx.save();
          ectx.beginPath(); ectx.moveTo(a.x, a.y); ectx.quadraticCurveTo(cx, cy, b.x, b.y);
          ectx.strokeStyle = a.color; ectx.globalAlpha = hi ? 0.55 : 0.12; ectx.lineWidth = hi ? 1.6 : 1; ectx.stroke();
          ectx.restore();
        });
        realSignals.forEach((s) => {
          s.t = (s.t + s.speed) % 1;
          const a = realNodes.find((n) => n.id === s.a), b = realNodes.find((n) => n.id === s.b);
          const cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2 - 22, t = s.t;
          const px = (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * cx + t * t * b.x;
          const py = (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * cy + t * t * b.y;
          ectx.beginPath(); ectx.arc(px, py, 3, 0, Math.PI * 2); ectx.fillStyle = a.color; ectx.fill();
        });
        realNodes.forEach((n) => {
          const hi = !activeId || activeId === n.id;
          ectx.save();
          ectx.globalAlpha = hi ? 0.14 : 0.04;
          ectx.beginPath(); ectx.arc(n.x, n.y, activeId === n.id ? 28 : 20, 0, Math.PI * 2); ectx.fillStyle = n.color; ectx.fill();
          ectx.globalAlpha = hi ? 1 : 0.3;
          ectx.fillStyle = '#080c2a'; ectx.strokeStyle = n.color; ectx.lineWidth = activeId === n.id ? 2.5 : 1.6;
          ectx.beginPath(); ectx.arc(n.x, n.y, 12, 0, Math.PI * 2); ectx.fill(); ectx.stroke();
          ectx.fillStyle = n.color; ectx.beginPath(); ectx.arc(n.x, n.y, 4, 0, Math.PI * 2); ectx.fill();
          ectx.fillStyle = '#f5f7fa'; ectx.font = '600 12.5px Manrope, sans-serif'; ectx.textAlign = 'center';
          ectx.fillText(n.label, n.x, n.y + 30);
          ectx.fillStyle = 'rgba(255,255,255,0.48)'; ectx.font = '500 9.5px "JetBrains Mono", monospace';
          ectx.fillText(n.sub.toUpperCase(), n.x, n.y + 44);
          ectx.restore();
        });
      }

      if (epMode === 'model') {
        modelLinks.forEach(([aId, bId]) => {
          const a = modelNodes.find((n) => n.id === aId), b = modelNodes.find((n) => n.id === bId);
          const hi = !activeId || activeId === aId || activeId === bId;
          ectx.save();
          ectx.beginPath(); ectx.moveTo(a.gx, a.gy); ectx.lineTo(b.gx, a.gy); ectx.lineTo(b.gx, b.gy);
          ectx.strokeStyle = '#38bdf8'; ectx.globalAlpha = hi ? 0.55 : 0.12; ectx.lineWidth = hi ? 1.5 : 1; ectx.stroke();
          ectx.restore();
        });
        modelSignals.forEach((s) => {
          s.t = (s.t + s.speed) % 1;
          const a = modelNodes.find((n) => n.id === s.a), b = modelNodes.find((n) => n.id === s.b), t = s.t;
          const px = t < 0.5 ? a.gx + (b.gx - a.gx) * (t * 2) : b.gx;
          const py = t < 0.5 ? a.gy : a.gy + (b.gy - a.gy) * ((t - 0.5) * 2);
          ectx.beginPath(); ectx.arc(px, py, 2.8, 0, Math.PI * 2); ectx.fillStyle = '#38bdf8'; ectx.fill();
        });
        modelNodes.forEach((n) => {
          const hi = !activeId || activeId === n.id;
          ectx.save();
          ectx.globalAlpha = hi ? 1 : 0.3;
          ectx.fillStyle = '#080c2a'; ectx.strokeStyle = '#38bdf8'; ectx.lineWidth = activeId === n.id ? 2.4 : 1.5;
          ectx.fillRect(n.gx - 12, n.gy - 12, 24, 24); ectx.strokeRect(n.gx - 12, n.gy - 12, 24, 24);
          ectx.fillStyle = '#38bdf8'; ectx.fillRect(n.gx - 3.5, n.gy - 3.5, 7, 7);
          ectx.fillStyle = '#f5f7fa'; ectx.font = '600 12.5px Manrope, sans-serif'; ectx.textAlign = 'center';
          ectx.fillText(n.label, n.gx, n.gy + 30);
          ectx.fillStyle = 'rgba(56,189,248,0.68)'; ectx.font = '500 9.5px "JetBrains Mono", monospace';
          ectx.fillText(n.sub.toUpperCase(), n.gx, n.gy + 44);
          ectx.restore();
        });
      }

      if (epMode === 'mismatch') {
        const shiftY = 24 + rig * 46;
        modelNodes.forEach((m) => {
          const r = realNodes.find((x) => x.id === m.pair);
          const my = m.gy - shiftY * 0.45;
          const ry = r.y + shiftY * 0.45;
          ectx.save();
          ectx.beginPath(); ectx.moveTo(m.gx, my); ectx.lineTo(r.x, ry);
          ectx.strokeStyle = `rgba(255, 90, 54, ${0.35 + rig * 0.6})`;
          ectx.lineWidth = 1.8; ectx.setLineDash([4, 4]); ectx.stroke(); ectx.setLineDash([]);

          ectx.fillStyle = '#080c2a'; ectx.strokeStyle = '#38bdf8'; ectx.lineWidth = 1.5;
          ectx.fillRect(m.gx - 9, my - 9, 18, 18); ectx.strokeRect(m.gx - 9, my - 9, 18, 18);
          ectx.fillStyle = '#38bdf8'; ectx.font = '600 10px "JetBrains Mono", monospace'; ectx.textAlign = 'center';
          ectx.fillText(m.label, m.gx, my - 15);

          ectx.fillStyle = '#080c2a'; ectx.strokeStyle = r.color; ectx.lineWidth = 1.5;
          ectx.beginPath(); ectx.arc(r.x, ry, 9, 0, Math.PI * 2); ectx.fill(); ectx.stroke();
          ectx.fillStyle = '#f5f7fa'; ectx.font = '600 10.5px Manrope, sans-serif';
          ectx.fillText(r.label, r.x, ry + 22);

          const midX = (m.gx + r.x) / 2, midY = (my + ry) / 2;
          ectx.fillStyle = 'rgba(255, 90, 54, 0.16)'; ectx.strokeStyle = '#ff5a36'; ectx.lineWidth = 1;
          ectx.fillRect(midX - 78, midY - 10, 156, 20); ectx.strokeRect(midX - 78, midY - 10, 156, 20);
          ectx.fillStyle = '#ff8a75'; ectx.font = '600 9px "JetBrains Mono", monospace';
          ectx.fillText(m.alert, midX, midY + 3);
          ectx.restore();
        });
      }

      requestAnimationFrame(drawEpNetwork);
    }
    setEpMode('real');
    drawEpNetwork();
  }

  // 3. BOGOTÁ MOT COMMAND CENTER (XSIAM-STYLE LIVE FLOW & RADIAL CORE) + LIGHTBOX
  const lightbox = document.getElementById('img-lightbox');
  document.getElementById('open-lightbox')?.addEventListener('click', () => lightbox?.showModal());
  document.getElementById('close-lightbox')?.addEventListener('click', () => lightbox?.close());
  lightbox?.addEventListener('click', (e) => { if (e.target === lightbox) lightbox.close(); });

  const motCanvas = document.getElementById('mot-command-canvas');
  if (motCanvas) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const MW = 1220, MH = 470;
    motCanvas.width = MW * dpr;
    motCanvas.height = MH * dpr;
    const mctx = motCanvas.getContext('2d');
    mctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const motCallout = document.getElementById('mot-callout');
    let motFilter = null; // null = all, or source/target id
    let motTick = 0;

    const sources = [
      { id: 'aportes', label: '37.9K APORTES', sub: 'Cabildos abiertos', y: 64, col: '#38bdf8', to: ['multi', 'mov', 'cuidado'], desc: '37.909 aportes ciudadanos y propuestas comunitarias que sustentan la legitimidad democrática del POT.' },
      { id: 'pomca', label: 'POMCA CUENCA', sub: 'Determinante 1:25k', y: 118, col: '#2dd4bf', to: ['multi'], desc: 'Estructura ecológica regional y determinantes hídricas de cuenca incorporadas al modelo.' },
      { id: 'resil', label: 'RESILIENCIA', sub: 'Reto ambiental', y: 172, col: '#34d399', to: ['multi', 'mov'], desc: 'Adaptación climática, reverdecimiento urbano y protección de rondas hídricas.' },
      { id: 'habitat', label: 'HÁBITAT', sub: 'Suelo sostenible', y: 226, col: '#60a5fa', to: ['multi', 'cuidado'], desc: 'Vivienda digna, densificación equilibrada y mejoramiento integral de barrios.' },
      { id: 'genero', label: 'EQUIDAD GÉNERO', sub: 'Política cuidado', y: 280, col: '#a78bfa', to: ['cuidado'], desc: 'Reducción de la sobrecarga de trabajo de cuidado no remunerado mediante proximidad.' },
      { id: 'econ', label: 'REACTIVACIÓN', sub: 'Reto económico', y: 334, col: '#f59e0b', to: ['mov', 'multi'], desc: 'Productividad regional conectada mediante corredores férreos y logísticos.' },
      { id: 'gob', label: 'GOBERNANZA', sub: 'Región + UPL', y: 388, col: '#ff5a36', to: ['multi', 'cuidado'], desc: 'Articulación institucional entre región metropolitana, distrito y 33 Unidades de Planeamiento Local.' }
    ];

    const outputs = [
      { id: 'multi', label: 'INTEGRACIÓN MULTIESCALAR', kpi: '3 ESCALAS', sub: 'Regional → Distrital → 33 UPL', x: 1030, y: 108, col: '#2dd4bf', desc: 'Coherencia territorial entre estructura ecológica regional, escala distrital y unidades locales (UPL).' },
      { id: 'mov', label: 'MOVILIDAD DESCARBONIZADA', kpi: '5 METRO', sub: '2 Trenes · Cables · Peatonal', x: 1030, y: 235, col: '#38bdf8', desc: 'Red activa y férrea: 5 líneas de metro, 2 trenes regionales, cables aéreos y corredores peatonales.' },
      { id: 'cuidado', label: 'SISTEMA DEL CUIDADO', kpi: 'EQUIDAD', sub: 'Manzanas · Servicios Sociales', x: 1030, y: 362, col: '#ff5a36', desc: 'Territorialización de equipamientos sociales accesibles para reducir brechas de cuidado y exclusión.' }
    ];

    const CORE_X = 610, CORE_Y = 235;
    const SRC_X = 215, CORE_IN_X = 465, CORE_OUT_X = 755;

    // Streaming particles
    const inParticles = [];
    for (let i = 0; i < 42; i++) {
      inParticles.push({ sIdx: i % sources.length, t: Math.random(), spd: 0.004 + Math.random() * 0.004 });
    }
    const outParticles = [];
    for (let i = 0; i < 24; i++) {
      outParticles.push({ oIdx: i % outputs.length, t: Math.random(), spd: 0.005 + Math.random() * 0.004 });
    }

    // Concentric dot-matrix core rings
    const coreDots = [];
    for (let ring = 1; ring <= 4; ring++) {
      const count = ring * 12;
      const rad = ring * 15;
      for (let k = 0; k < count; k++) {
        coreDots.push({
          ring, rad, angle: (k / count) * Math.PI * 2,
          col: ring === 1 ? '#ff5a36' : ring === 2 ? '#f59e0b' : ring === 3 ? '#2dd4bf' : '#38bdf8'
        });
      }
    }

    document.getElementById('mot-reset-filter')?.addEventListener('click', () => {
      motFilter = null;
      motCallout.textContent = 'Mostrando todos los flujos integrados del POT Bogotá (Decreto 555 / 2021).';
    });

    function checkMotHit(e) {
      const r = motCanvas.getBoundingClientRect();
      const mx = (e.clientX - r.left) * (MW / r.width);
      const my = (e.clientY - r.top) * (MH / r.height);
      const sHit = sources.find((s) => mx < 250 && Math.abs(my - s.y) < 22);
      if (sHit) return { kind: 'src', item: sHit };
      const oHit = outputs.find((o) => mx > 890 && Math.abs(my - o.y) < 38);
      if (oHit) return { kind: 'out', item: oHit };
      if (Math.hypot(mx - CORE_X, my - CORE_Y) < 95) return { kind: 'core' };
      return null;
    }

    motCanvas.addEventListener('click', (e) => {
      const hit = checkMotHit(e);
      if (!hit || hit.kind === 'core') {
        motFilter = null;
        motCallout.textContent = 'NÚCLEO MOT (DECRETO 555/2021): Sintetiza 37.909 aportes en 6 retos estratégicos y 11 políticas de largo plazo.';
      } else {
        motFilter = hit.item.id;
        motCallout.textContent = `${hit.item.label}: ${hit.item.desc}`;
      }
    });

    function drawMotCommand() {
      motTick += 0.014;
      mctx.clearRect(0, 0, MW, MH);

      // 1. LEFT INPUT RIBBONS (Smooth S-curves into Core)
      sources.forEach((s, i) => {
        const active = !motFilter || motFilter === s.id || s.to.includes(motFilter);
        const endY = CORE_Y + (i - 3) * 14;
        mctx.save();
        mctx.beginPath();
        mctx.moveTo(SRC_X, s.y);
        mctx.bezierCurveTo(SRC_X + 115, s.y, CORE_IN_X - 95, endY, CORE_IN_X, endY);
        mctx.strokeStyle = active ? s.col : 'rgba(255,255,255,0.12)';
        mctx.lineWidth = active ? 8 : 3;
        mctx.globalAlpha = active ? 0.22 : 0.08;
        mctx.stroke();

        mctx.lineWidth = active ? 1.4 : 0.8;
        mctx.globalAlpha = active ? 0.85 : 0.2;
        mctx.stroke();

        // Source label & node dot
        mctx.globalAlpha = active ? 1 : 0.3;
        mctx.fillStyle = s.col;
        mctx.beginPath(); mctx.arc(SRC_X, s.y, 4, 0, Math.PI * 2); mctx.fill();

        mctx.textAlign = 'right';
        mctx.fillStyle = '#f5f7fa';
        mctx.font = '700 10.5px "JetBrains Mono", monospace';
        mctx.fillText(s.label, SRC_X - 14, s.y - 2);
        mctx.fillStyle = 'rgba(255,255,255,0.45)';
        mctx.font = '400 9.5px Manrope, sans-serif';
        mctx.fillText(s.sub, SRC_X - 14, s.y + 12);
        mctx.restore();
      });

      // Input particles
      inParticles.forEach((p) => {
        p.t = (p.t + p.spd) % 1;
        const s = sources[p.sIdx];
        if (motFilter && motFilter !== s.id && !s.to.includes(motFilter)) return;
        const endY = CORE_Y + (p.sIdx - 3) * 14;
        const t = p.t, u = 1 - t;
        const x0 = SRC_X, y0 = s.y, x1 = SRC_X + 115, y1 = s.y, x2 = CORE_IN_X - 95, y2 = endY, x3 = CORE_IN_X, y3 = endY;
        const px = u*u*u*x0 + 3*u*u*t*x1 + 3*u*t*t*x2 + t*t*t*x3;
        const py = u*u*u*y0 + 3*u*u*t*y1 + 3*u*t*t*y2 + t*t*t*y3;
        mctx.beginPath(); mctx.arc(px, py, 2.5, 0, Math.PI * 2);
        mctx.fillStyle = s.col; mctx.fill();
      });

      // 2. RIGHT OUTPUT BRANCHES (Core -> 3 Strategic MOT Pillars)
      outputs.forEach((o) => {
        const active = !motFilter || motFilter === o.id || sources.some((s) => s.id === motFilter && s.to.includes(o.id));
        mctx.save();
        mctx.beginPath();
        mctx.moveTo(CORE_OUT_X, CORE_Y);
        mctx.bezierCurveTo(CORE_OUT_X + 95, CORE_Y, o.x - 115, o.y, o.x - 24, o.y);
        mctx.strokeStyle = o.col;
        mctx.lineWidth = active ? 10 : 3;
        mctx.globalAlpha = active ? 0.2 : 0.06;
        mctx.stroke();

        mctx.lineWidth = active ? 2.2 : 1;
        mctx.globalAlpha = active ? 0.92 : 0.2;
        mctx.stroke();

        // Output Node Emblem
        mctx.globalAlpha = active ? 1 : 0.3;
        mctx.fillStyle = '#080c2a';
        mctx.strokeStyle = o.col;
        mctx.lineWidth = 2;
        mctx.beginPath(); mctx.arc(o.x - 24, o.y, 13, 0, Math.PI * 2); mctx.fill(); mctx.stroke();
        mctx.fillStyle = o.col;
        mctx.beginPath(); mctx.arc(o.x - 24, o.y, 4.5, 0, Math.PI * 2); mctx.fill();

        // Output KPI & Label
        mctx.textAlign = 'left';
        mctx.fillStyle = o.col;
        mctx.font = '700 15px "JetBrains Mono", monospace';
        mctx.fillText(o.kpi, o.x, o.y - 10);
        mctx.fillStyle = '#ffffff';
        mctx.font = '700 10.5px "JetBrains Mono", monospace';
        mctx.fillText(o.label, o.x, o.y + 6);
        mctx.fillStyle = 'rgba(255,255,255,0.48)';
        mctx.font = '400 10.5px Manrope, sans-serif';
        mctx.fillText(o.sub, o.x, o.y + 22);
        mctx.restore();
      });

      // Output particles
      outParticles.forEach((p) => {
        p.t = (p.t + p.spd) % 1;
        const o = outputs[p.oIdx];
        const active = !motFilter || motFilter === o.id || sources.some((s) => s.id === motFilter && s.to.includes(o.id));
        if (!active) return;
        const t = p.t, u = 1 - t;
        const x0 = CORE_OUT_X, y0 = CORE_Y, x1 = CORE_OUT_X + 95, y1 = CORE_Y, x2 = o.x - 115, y2 = o.y, x3 = o.x - 24, y3 = o.y;
        const px = u*u*u*x0 + 3*u*u*t*x1 + 3*u*t*t*x2 + t*t*t*x3;
        const py = u*u*u*y0 + 3*u*u*t*y1 + 3*u*t*t*y2 + t*t*t*y3;
        mctx.beginPath(); mctx.arc(px, py, 3, 0, Math.PI * 2);
        mctx.fillStyle = '#ffffff'; mctx.fill();
      });

      // 3. CENTRAL RADIAL MOT PROCESSING CORE (XSIAM-style rotating tick ring + dot mandala)
      mctx.save();
      mctx.translate(CORE_X, CORE_Y);

      // Outer subtle tick-mark halo
      for (let i = 0; i < 96; i++) {
        const a = (i / 96) * Math.PI * 2 + motTick * 0.08;
        const r1 = 112, r2 = i % 4 === 0 ? 126 : 120;
        mctx.beginPath();
        mctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
        mctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
        mctx.strokeStyle = 'rgba(255,255,255,0.14)';
        mctx.lineWidth = 1;
        mctx.stroke();
      }

      // Luminous partial arc rings
      mctx.beginPath(); mctx.arc(0, 0, 88, motTick, motTick + Math.PI * 1.15);
      mctx.strokeStyle = '#2dd4bf'; mctx.lineWidth = 2; mctx.stroke();
      mctx.beginPath(); mctx.arc(0, 0, 96, -motTick * 0.7, -motTick * 0.7 + Math.PI * 0.85);
      mctx.strokeStyle = '#38bdf8'; mctx.lineWidth = 1.4; mctx.stroke();

      // Rotating dot mandala
      coreDots.forEach((d) => {
        const a = d.angle + motTick * (d.ring % 2 === 0 ? 0.25 : -0.32);
        const pulse = 1.6 + Math.sin(motTick * 3 + d.angle * 2) * 0.7;
        mctx.beginPath();
        mctx.arc(Math.cos(a) * d.rad, Math.sin(a) * d.rad, pulse, 0, Math.PI * 2);
        mctx.fillStyle = d.col;
        mctx.globalAlpha = 0.78;
        mctx.fill();
      });
      mctx.globalAlpha = 1;
      mctx.restore();

      // Core left/right live KPIs (just like XSIAM "2,422 ALERTS" / "93 INCIDENTS")
      mctx.textAlign = 'center';
      mctx.fillStyle = '#ffffff';
      mctx.font = '700 22px "JetBrains Mono", monospace';
      mctx.fillText('37,909', CORE_IN_X - 18, CORE_Y - 4);
      mctx.fillStyle = 'rgba(255,255,255,0.5)';
      mctx.font = '600 9.5px "JetBrains Mono", monospace';
      mctx.fillText('APORTES', CORE_IN_X - 18, CORE_Y + 12);

      mctx.fillStyle = '#ffffff';
      mctx.font = '700 22px "JetBrains Mono", monospace';
      mctx.fillText('11 · 6', CORE_OUT_X + 16, CORE_Y - 4);
      mctx.fillStyle = 'rgba(255,255,255,0.5)';
      mctx.font = '600 9.5px "JetBrains Mono", monospace';
      mctx.fillText('POLÍTICAS / RETOS', CORE_OUT_X + 16, CORE_Y + 12);

      requestAnimationFrame(drawMotCommand);
    }
    drawMotCommand();
  }

  // 4. INTERACTIVE CARTOGRAPHIC SCALE ZOOM LENS (1:25.000 -> 1:5.000 -> 1:2.000)
  // Municipal Population Calculator
  const popSlider = document.getElementById('pop-slider');
  const popOut = document.getElementById('pop-out');
  const instBadge = document.getElementById('inst-badge');

  function updatePop() {
    const pop = Number(popSlider.value);
    popOut.textContent = `${pop.toLocaleString('es-CO')} hab.`;
    instBadge.textContent = pop > 100000 ? 'POT' : pop > 30000 ? 'PBOT' : 'EOT';
  }
  popSlider.addEventListener('input', updatePop);
  updatePop();

  // 5. 4-PHASE VISUAL PIPELINE + STAKEHOLDER POWER-INTEREST SVG
  const phases = [
    {
      title: 'FASE 01 · DELIMITACIÓN Y RECOPILACIÓN',
      desc: 'Caracterización técnica y legal del municipio y su cuenca hidrográfica.',
      items: [
        'Paso 1.1 · Seleccionar municipio, cuenca y CAR competente (CAR, Corantioquia, CVC, Cortolima).',
        'Paso 1.2 · Descargar POT, PBOT o EOT vigente en la Secretaría de Planeación.',
        'Paso 1.3 · Extraer zonificación ambiental y amenazas del POMCA (1:25.000).',
        'Paso 1.4 · Recopilar Planes Maestros (Acueducto, Movilidad) y Gestión del Riesgo.'
      ]
    },
    {
      title: 'FASE 02 · DIAGNÓSTICO DE 4 SUBSISTEMAS',
      desc: 'Evaluación estructurada del sistema real en sus cuatro dimensiones interdependientes.',
      items: [
        'Físico-Hídrico · Cuencas, rondas hídricas, recarga de acuíferos y EEP.',
        'Físico-Construido · Clases de suelo, densidades, edificabilidad y polígonos informales.',
        'Movilidad e Infraestructura · Jerarquía vial, transporte público y servicios.',
        'Social y Gobernanza · Vulnerabilidad, organizaciones comunitarias y capacidad local.'
      ]
    },
    {
      title: 'FASE 03 · MODELOS Y DESACOPLES (MISMATCH)',
      desc: 'Detección de brechas entre los modelos diseñados y la dinámica territorial real.',
      items: [
        'Hídrico · Modelos HEC-RAS/SWMM vs. mapa 1:25.000 y barrios consolidados.',
        'Movilidad · Matrices O-D formales frente a transporte informal y aceras.',
        'Suelo y Riesgo · Predios paralizados por falta de estudios 1:2.000 que impulsan informalidad.'
      ]
    },
    {
      title: 'FASE 04 · MODELACIÓN SISTÉMICA INTEGRADA',
      desc: 'Síntesis causal y diseño participativo de puntos de palanca territoriales.',
      items: [
        'CLD · Diagramas de Bucle Causal (Daniel Kim, Jan Adamowski e Irène Pluchinotta) con bucles R y B.',
        'Actores · Modelling with Stakeholders (Alexey Voinov y François Bousquet) y leverage points.',
        'Simulación · Validación en Trade-off de Kroes / Ackoff (6.1) y ABM + Redes (6.2).'
      ]
    }
  ];

  const phaseTitle = document.getElementById('phase-title');
  const phaseDesc = document.getElementById('phase-desc');
  const phaseSteps = document.getElementById('phase-steps-visual');

  function renderPhase(idx) {
    const p = phases[idx];
    phaseTitle.textContent = p.title;
    phaseDesc.textContent = p.desc;
    phaseSteps.innerHTML = p.items.map((text, i) => `
      <div style="display:flex; gap:12px; align-items:baseline; padding:10px 0; border-bottom:1px solid var(--line); font-size:13px; color:var(--text-2);">
        <span class="mono" style="color:var(--cyan); font-size:11px;">0${i + 1}</span>
        <span>${text}</span>
      </div>
    `).join('');
  }

  document.querySelectorAll('#phase-tabs .pipe-node').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#phase-tabs .pipe-node').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderPhase(Number(btn.dataset.phase));
    });
  });
  renderPhase(0);

  // Stakeholder SVG
  const stakeholders = [
    { name: 'CAR (Ambiental)', x: 82, y: 84, color: '#2dd4bf', role: 'Alto Poder · Alto Interés', detail: 'Formula POMCA (1:25.000). Palanca: cofinanciación técnica para estudios 1:2.000.' },
    { name: 'Alcaldía / POT', x: 86, y: 69, color: '#38bdf8', role: 'Alto Poder · Articulador', detail: 'Adopta el POT y licencia. Palanca: presupuesto prioritario para SUDS y estudios detallados.' },
    { name: 'Constructores', x: 74, y: 54, color: '#f59e0b', role: 'Alto Poder · Interés Medio', detail: 'Impulsan oferta formal. Palanca: cargas urbanísticas vinculadas a drenaje sostenible.' },
    { name: 'Comunidades', x: 24, y: 88, color: '#ff5a36', role: 'Bajo Poder · Máximo Interés', detail: 'Sufren inundaciones y exclusión. Palanca: cabildos abiertos y reasentamiento concertado.' },
    { name: 'Consejo de Cuenca', x: 42, y: 74, color: '#a78bfa', role: 'Poder Moderado · Alto Interés', detail: 'Vigilancia socioambiental. Palanca: mediación participativa (Voinov & Bousquet).' },
    { name: 'Academia', x: 35, y: 40, color: '#94a3b8', role: 'Soporte Técnico', detail: 'Aporta modelación hidráulica, CLD y simulaciones ABM independientes.' }
  ];

  const stSvg = document.getElementById('stakeholder-svg');
  const stInfo = document.getElementById('stakeholder-info');
  stSvg.innerHTML = `
    <rect x="46" y="16" width="450" height="262" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="1"/>
    <line x1="271" y1="16" x2="271" y2="278" stroke="rgba(255,255,255,0.12)" stroke-dasharray="3 4"/>
    <line x1="46" y1="147" x2="496" y2="147" stroke="rgba(255,255,255,0.12)" stroke-dasharray="3 4"/>
    <text x="271" y="305" text-anchor="middle" fill="rgba(255,255,255,0.45)" font-size="10" font-family="JetBrains Mono, monospace">PODER INSTITUCIONAL / ECONÓMICO →</text>
    <text x="16" y="147" text-anchor="middle" fill="rgba(255,255,255,0.45)" font-size="10" font-family="JetBrains Mono, monospace" transform="rotate(-90 16 147)">INTERÉS TERRITORIAL →</text>
    ${stakeholders.map((s, idx) => {
      const cx = 46 + (s.x / 100) * 450;
      const cy = 278 - (s.y / 100) * 262;
      return `
        <g class="st-node" data-idx="${idx}" style="cursor:pointer;">
          <circle cx="${cx}" cy="${cy}" r="11" fill="${s.color}" fill-opacity="0.16" stroke="${s.color}" stroke-width="1.2"/>
          <circle cx="${cx}" cy="${cy}" r="3.5" fill="${s.color}"/>
          <text x="${cx}" y="${cy - 15}" text-anchor="middle" fill="#f5f7fa" font-size="10.5" font-weight="600">${s.name}</text>
        </g>`;
    }).join('')}
  `;
  stSvg.querySelectorAll('.st-node').forEach((g) => {
    g.addEventListener('click', () => {
      const s = stakeholders[Number(g.dataset.idx)];
      stInfo.innerHTML = `<strong style="color:${s.color};">${s.name}</strong> · <span style="color:var(--muted);">${s.role}</span><br>${s.detail}`;
    });
  });

  // 6. INTEGRATION MATRIX TABLE
  const matrixRows = [
    { sub: 'Físico-Hídrico', model: 'Modelos hidráulicos 1D/2D (HEC-RAS, SWMM, Iber).', law: 'POMCA (Decreto 1076/15) / Rondas hídricas.', scale: 'CAR · 1:25.000', mismatch: 'La mancha de inundación TR=100 años abarca barrios legales consolidados en la década de 1990.', sev: 'Crítica', rec: 'Modelación 2D de alta resolución + parques inundables (SUDS) + alertas comunitarias.' },
    { sub: 'Uso del Suelo y Riesgo', model: 'Estabilidad de taludes (GeoStudio), Autómatas Celulares.', law: 'POT / PBOT / EOT (Ley 388/97) y Decreto 1077/15.', scale: 'Planeación · 1:2.000', mismatch: 'Amenaza alta en POMCA sin recursos municipales para estudios detallados (1:2.000) de mitigabilidad.', sev: 'Crítica', rec: 'Fondos concurrentes CAR–Municipio para estudios 1:2.000 y habilitación de suelo formal.' },
    { sub: 'Movilidad e Infraestructura', model: 'Matrices Origen-Destino, simulación (VISSIM, TransCAD).', law: 'Plan Maestro de Movilidad / Componente Urbano POT.', scale: 'Tránsito · Aforos', mismatch: 'Vías diseñadas por flujo vehicular ignoraron transporte informal y ancho efectivo peatonal.', sev: 'Alta', rec: 'Redes multimodales activas integradas a nodos del Sistema del Cuidado.' },
    { sub: 'Gobernanza y Social', model: 'Diagramas de Bucle Causal (CLD), ABM y Actores.', law: 'Acuerdos Municipales del POT / Consejos de Cuenca.', scale: 'Talleres · PDM', mismatch: 'Normas urbanísticas sin participación comunitaria generan rechazo e incumplimiento sistemático.', sev: 'Alta', rec: 'Modelación participativa (Voinov & Bousquet) y consulta ciudadana vinculante.' }
  ];

  let sortKey = null, sortAsc = true;
  const tbody = document.getElementById('matrix-tbody');
  const searchInput = document.getElementById('matrix-search');
  const filterSelect = document.getElementById('matrix-filter');
  const rowDetail = document.getElementById('matrix-row-detail');

  const sevClass = (s) => s === 'Crítica' ? 'crit' : s === 'Alta' ? 'alta' : 'med';

  function renderMatrix() {
    const q = searchInput.value.trim().toLowerCase();
    const f = filterSelect.value;
    let rows = matrixRows.filter((r) => (f === 'all' || r.sub === f) && (!q || Object.values(r).join(' ').toLowerCase().includes(q)));
    if (sortKey) rows = [...rows].sort((a, b) => sortAsc ? a[sortKey].localeCompare(b[sortKey], 'es') : b[sortKey].localeCompare(a[sortKey], 'es'));

    tbody.innerHTML = rows.map((r, i) => `
      <tr data-ridx="${i}">
        <th>${r.sub}</th>
        <td>${r.model}</td>
        <td>${r.law}</td>
        <td class="mono" style="font-size:11.5px; color:var(--muted);">${r.scale}</td>
        <td>${r.mismatch}</td>
        <td><span class="sev ${sevClass(r.sev)}">${r.sev}</span></td>
      </tr>
    `).join('');

    tbody.querySelectorAll('tr').forEach((tr) => {
      tr.addEventListener('click', () => {
        const r = rows[Number(tr.dataset.ridx)];
        rowDetail.style.display = 'block';
        rowDetail.innerHTML = `<span class="micro-tag">Intervención Sistémica · ${r.sub}</span><p style="margin:0; font-size:13.5px; color:var(--text-2);">${r.rec}</p>`;
      });
    });
  }

  searchInput.addEventListener('input', renderMatrix);
  filterSelect.addEventListener('change', renderMatrix);
  document.querySelectorAll('#integration-table thead th[data-sort]').forEach((th) => {
    th.addEventListener('click', () => {
      const k = th.dataset.sort;
      if (sortKey === k) sortAsc = !sortAsc; else { sortKey = k; sortAsc = true; }
      renderMatrix();
    });
  });

  const addForm = document.getElementById('add-row-form');
  document.getElementById('add-row-toggle').addEventListener('click', () => {
    addForm.style.display = addForm.style.display === 'none' ? 'block' : 'none';
  });
  addForm.addEventListener('submit', (e) => {
    e.preventDefault();
    matrixRows.push({
      sub: document.getElementById('new-sub').value,
      model: document.getElementById('new-model').value.trim(),
      law: document.getElementById('new-law').value.trim(),
      scale: document.getElementById('new-scale').value.trim(),
      mismatch: document.getElementById('new-mismatch').value.trim(),
      sev: document.getElementById('new-sev').value,
      rec: 'Hallazgo de campo registrado: validar en taller participativo y modelar en el CLD local.'
    });
    addForm.reset();
    addForm.style.display = 'none';
    renderMatrix();
  });

  document.getElementById('export-csv-btn').addEventListener('click', () => {
    const header = ['Subsistema', 'Modelo', 'Instrumento Legal', 'Escala', 'Desacople', 'Severidad'];
    const lines = [header.join(',')].concat(matrixRows.map((r) => [r.sub, r.model, r.law, r.scale, r.mismatch, r.sev].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')));
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'matriz-integracion-territorial.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  });

  renderMatrix();
})();
