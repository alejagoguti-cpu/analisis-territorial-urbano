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
  const navLinks = document.querySelectorAll('.nav-brackets a');
  const scenes = document.querySelectorAll('section.scene');
  const triggered = new Set();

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

    const modeBtns = document.querySelectorAll('#epist-modes .epist-mode-btn');
    const stripCols = document.querySelectorAll('#epist-strip .epist-col');
    const rigSlider = document.getElementById('epist-rig-slider');
    const rigOut = document.getElementById('epist-rig-out');
    const nodeCallout = document.getElementById('epist-node-callout');
    const modeBadge = document.getElementById('epist-mode-badge');

    let epMode = 'real';
    let epSelected = null;
    let epHover = null;
    let epTick = 0;

    // 10 living socio-technical nodes with BOTH organic positions (real) & rigid grid positions (model)
    const epNodes = [
      { id: 'agua', label: 'Cuenca y Agua', sub: 'Biofísico', color: '#38bdf8', rx: 210, ry: 120, gx: 220, gy: 125, info: 'Cuenca y Agua: hidrología variable y rondas naturales que no obedecen líneas rectas.' },
      { id: 'eco', label: 'Ecosistemas', sub: 'Biofísico', color: '#38bdf8', rx: 145, ry: 275, gx: 220, gy: 300, info: 'Ecosistemas: estructura ecológica y zonas de recarga que amortiguan crecientes.' },
      { id: 'vias', label: 'Redes Viales', sub: 'Infraestructura', color: '#2dd4bf', rx: 455, ry: 105, gx: 465, gy: 125, info: 'Redes Viales: artefactos físicos diseñados para movilidad que condicionan el crecimiento.' },
      { id: 'dren', label: 'Drenaje / SUDS', sub: 'Infraestructura', color: '#2dd4bf', rx: 410, ry: 295, gx: 465, gy: 300, info: 'Drenaje Urbano: infraestructura hidráulica (canalización rígida vs. SUDS adaptativos).' },
      { id: 'hab', label: 'Habitantes (Dopfer)', sub: 'Actores', color: '#a78bfa', rx: 710, ry: 140, gx: 715, gy: 125, info: 'Homo sapiens oeconomicus (Dopfer): ciudadanos creadores y usuarios de reglas que se adaptan a su entorno.' },
      { id: 'auto', label: 'Autoconstrucción', sub: 'Emergente', color: '#a78bfa', rx: 695, ry: 315, gx: 715, gy: 300, info: 'Autoconstrucción: respuesta adaptativa real cuando el suelo formal se encarece o paraliza.' },
      { id: 'pot', label: 'Norma POT', sub: 'Reglas', color: '#f59e0b', rx: 955, ry: 115, gx: 960, gy: 125, info: 'Norma POT (Ackoff & Kroes): modelo regulatorio diseñado para orientar usos del suelo.' },
      { id: 'cult', label: 'Cultura y Gobernanza', sub: 'Geels & Kemp', color: '#f59e0b', rx: 995, ry: 285, gx: 960, gy: 300, info: 'Innovación Multinivel (Geels & Kemp): co-evolución entre tecnología, prácticas sociales y regulación.' }
    ];

    // Current interpolated positions
    epNodes.forEach((n) => { n.x = n.rx; n.y = n.ry; n.phase = Math.random() * Math.PI * 2; });

    const epLinks = [
      ['agua', 'eco'], ['agua', 'dren'], ['eco', 'dren'], ['vias', 'hab'], ['vias', 'pot'],
      ['dren', 'auto'], ['hab', 'auto'], ['hab', 'cult'], ['pot', 'cult'], ['pot', 'vias'],
      ['agua', 'hab'], ['auto', 'eco'], ['cult', 'auto']
    ];

    const mismatchAlerts = [
      { node: 'auto', text: 'OCUPACIÓN INFORMAL EN RONDA' },
      { node: 'vias', text: 'CONGESTIÓN NO PREVISTA' },
      { node: 'pot', text: 'INCUMPLIMIENTO NORMATIVO' }
    ];

    const epSignals = epLinks.map(([a, b]) => ({ a, b, t: Math.random(), speed: 0.005 + Math.random() * 0.004 }));

    function setEpMode(mode) {
      epMode = mode;
      modeBtns.forEach((b) => b.classList.toggle('active', b.dataset.mode === mode));
      stripCols.forEach((c) => c.classList.toggle('active', c.dataset.mode === mode));
      if (mode === 'real') {
        modeBadge.textContent = 'SISTEMA REAL · RED ADAPTATIVA EN CO-EVOLUCIÓN';
        modeBadge.style.color = '#2dd4bf';
      } else if (mode === 'model') {
        modeBadge.textContent = 'MODELO DISEÑADO · RETÍCULA SIMBÓLICA DETERMINISTA';
        modeBadge.style.color = '#38bdf8';
      } else {
        modeBadge.textContent = 'DESACOPLE (MISMATCH) · BRECHA MODELO VS. REALIDAD';
        modeBadge.style.color = '#ff5a36';
      }
    }

    modeBtns.forEach((b) => b.addEventListener('click', () => setEpMode(b.dataset.mode)));
    stripCols.forEach((c) => c.addEventListener('click', () => setEpMode(c.dataset.mode)));
    rigSlider.addEventListener('input', () => {
      rigOut.textContent = `${rigSlider.value}%`;
      if (Number(rigSlider.value) > 70 && epMode === 'real') setEpMode('mismatch');
    });

    function hitEpNode(e) {
      const r = epCanvas.getBoundingClientRect();
      const mx = (e.clientX - r.left) * (EW / r.width);
      const my = (e.clientY - r.top) * (EH / r.height);
      return epNodes.find((n) => Math.hypot(n.x - mx, n.y - my) < 34) || null;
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
      ectx.clearRect(0, 0, EW, EH);

      // Subtle architectural grid
      ectx.strokeStyle = 'rgba(255,255,255,0.035)';
      ectx.lineWidth = 1;
      for (let x = 0; x < EW; x += 48) { ectx.beginPath(); ectx.moveTo(x, 0); ectx.lineTo(x, EH); ectx.stroke(); }
      for (let y = 0; y < EH; y += 48) { ectx.beginPath(); ectx.moveTo(0, y); ectx.lineTo(EW, y); ectx.stroke(); }

      // Update node positions smoothly based on mode
      epNodes.forEach((n) => {
        const wobbleX = Math.sin(epTick + n.phase) * 14;
        const wobbleY = Math.cos(epTick * 0.85 + n.phase) * 12;
        const targetX = epMode === 'model' ? n.gx : n.rx + wobbleX;
        const targetY = epMode === 'model' ? n.gy : n.ry + wobbleY;
        n.x += (targetX - n.x) * 0.08;
        n.y += (targetY - n.y) * 0.08;
      });

      // In MISMATCH mode, draw ghost rigid blueprint grid + red tension vectors!
      if (epMode === 'mismatch') {
        const offset = 28 + rig * 52;
        // Rigid model ghost boxes & orthogonal links
        ectx.save();
        ectx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
        ectx.setLineDash([4, 4]);
        ectx.lineWidth = 1;
        ectx.strokeRect(220, 125 - offset * 0.35, 740, 175);
        ectx.beginPath();
        ectx.moveTo(465, 125 - offset * 0.35); ectx.lineTo(465, 300 - offset * 0.35);
        ectx.moveTo(715, 125 - offset * 0.35); ectx.lineTo(715, 300 - offset * 0.35);
        ectx.stroke();
        ectx.setLineDash([]);

        // Coral tension lines connecting rigid model node (ghost) to living real node!
        epNodes.forEach((n) => {
          const mx = n.gx;
          const my = n.gy - offset * 0.35;
          ectx.beginPath();
          ectx.moveTo(mx, my);
          ectx.lineTo(n.x, n.y);
          ectx.strokeStyle = `rgba(255, 90, 54, ${0.35 + rig * 0.55})`;
          ectx.lineWidth = 1.6;
          ectx.stroke();

          // Ghost rigid anchor
          ectx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
          ectx.strokeRect(mx - 6, my - 6, 12, 12);
        });
        ectx.restore();
      }

      // Draw network edges
      const activeId = epSelected || epHover;
      epLinks.forEach(([aId, bId]) => {
        const a = epNodes.find((n) => n.id === aId);
        const b = epNodes.find((n) => n.id === bId);
        const hi = !activeId || activeId === aId || activeId === bId;
        ectx.save();
        ectx.beginPath();
        ectx.moveTo(a.x, a.y);
        if (epMode === 'model') {
          ectx.lineTo(b.x, a.y);
          ectx.lineTo(b.x, b.y);
        } else {
          const cx = (a.x + b.x) / 2;
          const cy = (a.y + b.y) / 2 - 18;
          ectx.quadraticCurveTo(cx, cy, b.x, b.y);
        }
        ectx.strokeStyle = epMode === 'model' ? '#38bdf8' : epMode === 'mismatch' ? 'rgba(255,255,255,0.22)' : a.color;
        ectx.globalAlpha = hi ? 0.5 : 0.1;
        ectx.lineWidth = hi ? 1.5 : 1;
        ectx.stroke();
        ectx.restore();
      });

      // Flowing signal pulses along links
      epSignals.forEach((s) => {
        s.t = (s.t + s.speed) % 1;
        const a = epNodes.find((n) => n.id === s.a);
        const b = epNodes.find((n) => n.id === s.b);
        const t = s.t;
        let px, py;
        if (epMode === 'model') {
          px = t < 0.5 ? a.x + (b.x - a.x) * (t * 2) : b.x;
          py = t < 0.5 ? a.y : a.y + (b.y - a.y) * ((t - 0.5) * 2);
        } else {
          const cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2 - 18;
          px = (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * cx + t * t * b.x;
          py = (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * cy + t * t * b.y;
        }
        ectx.beginPath();
        ectx.arc(px, py, 2.8, 0, Math.PI * 2);
        ectx.fillStyle = epMode === 'mismatch' ? '#ff5a36' : a.color;
        ectx.fill();
      });

      // Draw nodes
      epNodes.forEach((n) => {
        const hi = !activeId || activeId === n.id;
        ectx.save();
        ectx.globalAlpha = hi ? 1 : 0.3;
        // Outer halo
        ectx.beginPath();
        ectx.arc(n.x, n.y, activeId === n.id ? 26 : 19, 0, Math.PI * 2);
        ectx.fillStyle = n.color;
        ectx.globalAlpha = hi ? 0.12 : 0.04;
        ectx.fill();

        // Core shape (circle in real, square in model!)
        ectx.globalAlpha = hi ? 1 : 0.35;
        ectx.fillStyle = '#05070b';
        ectx.strokeStyle = epMode === 'model' ? '#38bdf8' : n.color;
        ectx.lineWidth = activeId === n.id ? 2.4 : 1.5;
        if (epMode === 'model') {
          ectx.fillRect(n.x - 11, n.y - 11, 22, 22);
          ectx.strokeRect(n.x - 11, n.y - 11, 22, 22);
        } else {
          ectx.beginPath(); ectx.arc(n.x, n.y, 11, 0, Math.PI * 2); ectx.fill(); ectx.stroke();
        }
        ectx.fillStyle = epMode === 'model' ? '#38bdf8' : n.color;
        ectx.beginPath(); ectx.arc(n.x, n.y, 3.8, 0, Math.PI * 2); ectx.fill();

        // Label
        ectx.fillStyle = '#f5f7fa';
        ectx.font = '600 12px Manrope, sans-serif';
        ectx.textAlign = 'center';
        ectx.fillText(n.label, n.x, n.y + 28);
        ectx.fillStyle = 'rgba(255,255,255,0.45)';
        ectx.font = '500 9.5px "JetBrains Mono", monospace';
        ectx.fillText(n.sub.toUpperCase(), n.x, n.y + 42);
        ectx.restore();
      });

      // Mismatch emergent failure callout pills
      if (epMode === 'mismatch') {
        mismatchAlerts.forEach((al) => {
          const n = epNodes.find((x) => x.id === al.node);
          const bx = n.x - 86, by = n.y - 44;
          ectx.save();
          ectx.fillStyle = 'rgba(255, 90, 54, 0.16)';
          ectx.strokeStyle = '#ff5a36';
          ectx.lineWidth = 1;
          ectx.fillRect(bx, by, 172, 20);
          ectx.strokeRect(bx, by, 172, 20);
          ectx.fillStyle = '#ff8a75';
          ectx.font = '600 9.5px "JetBrains Mono", monospace';
          ectx.textAlign = 'center';
          ectx.fillText(al.text, n.x, by + 13);
          ectx.restore();
        });
      }

      requestAnimationFrame(drawEpNetwork);
    }
    drawEpNetwork();
  }

  // 3. BOGOTÁ HOTSPOTS & LIGHTBOX
  const hotspotBtns = document.querySelectorAll('#bogota-hotspots .hot-btn');
  const hotspotDetail = document.getElementById('hotspot-detail');
  hotspotBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      hotspotBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      hotspotDetail.textContent = btn.dataset.info;
    });
  });

  const lightbox = document.getElementById('img-lightbox');
  document.getElementById('open-lightbox').addEventListener('click', () => lightbox.showModal());
  document.getElementById('close-lightbox').addEventListener('click', () => lightbox.close());
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) lightbox.close(); });

  // 4. INTERACTIVE CARTOGRAPHIC SCALE ZOOM LENS (1:25.000 -> 1:5.000 -> 1:2.000)
  const scaleCanvas = document.getElementById('scale-canvas');
  const sctx = scaleCanvas.getContext('2d');
  const scaleSlider = document.getElementById('scale-slider');
  const scaleOut = document.getElementById('scale-out');
  const scaleDesc = document.getElementById('scale-desc');
  const lensReadout = document.getElementById('lens-readout');

  function drawScaleLens() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = 680, H = 400;
    if (scaleCanvas.width !== W * dpr) {
      scaleCanvas.width = W * dpr;
      scaleCanvas.height = H * dpr;
    }
    sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sctx.clearRect(0, 0, W, H);

    const v = Number(scaleSlider.value) / 100; // 0 = 1:25k, 0.5 = 1:5k, 1 = 1:2k
    const zoom = 1 + v * 3.2;

    if (v < 0.35) {
      scaleOut.textContent = '1:25.000';
      lensReadout.textContent = 'ESCALA 1:25.000 · POMCA (CAR)';
      scaleDesc.textContent = 'Nivel 1 · POMCA (Decreto 1076/15): Zonificación ambiental y mancha gruesa de amenaza alta a escala de cuenca.';
    } else if (v < 0.72) {
      scaleOut.textContent = '1:5.000';
      lensReadout.textContent = 'ESCALA 1:5.000 · POT MUNICIPAL';
      scaleDesc.textContent = 'Nivel 2 · POT/PBOT/EOT (Ley 388/97): Clasificación de suelo urbano, expansión y áreas en condición de amenaza.';
    } else {
      scaleOut.textContent = '1:2.000';
      lensReadout.textContent = 'ESCALA 1:2.000 · ESTUDIO DETALLADO';
      scaleDesc.textContent = 'Nivel 3 · Decreto 1077/15 (1807/14): Delimitación predial de riesgo mitigable (obras civiles/SUDS) vs. no mitigable.';
    }

    sctx.save();
    sctx.translate(W / 2, H / 2);
    sctx.scale(zoom, zoom);
    sctx.translate(-W / 2, -H / 2);

    // Coordinate grid
    sctx.strokeStyle = 'rgba(255,255,255,0.06)';
    sctx.lineWidth = 1 / zoom;
    for (let x = 0; x <= W; x += 28) {
      sctx.beginPath(); sctx.moveTo(x, 0); sctx.lineTo(x, H); sctx.stroke();
    }
    for (let y = 0; y <= H; y += 28) {
      sctx.beginPath(); sctx.moveTo(0, y); sctx.lineTo(W, y); sctx.stroke();
    }

    // Coarse POMCA high-threat polygon (fades as detailed 1:2k emerges)
    sctx.beginPath();
    for (let x = 0; x <= W; x += 12) {
      const y = H * 0.5 + Math.sin(x * 0.015) * 44 - 58;
      if (x === 0) sctx.moveTo(x, y); else sctx.lineTo(x, y);
    }
    for (let x = W; x >= 0; x -= 12) {
      const y = H * 0.5 + Math.sin(x * 0.015) * 44 + 58;
      sctx.lineTo(x, y);
    }
    sctx.closePath();
    sctx.fillStyle = `rgba(245, 158, 11, ${0.28 - v * 0.16})`;
    sctx.fill();
    sctx.strokeStyle = `rgba(245, 158, 11, ${0.65 - v * 0.3})`;
    sctx.lineWidth = 1.5 / zoom;
    sctx.stroke();

    // Detailed 1:5000 & 1:2000 urban blocks & parcels emerging with zoom!
    if (v > 0.25) {
      const alpha = Math.min(1, (v - 0.25) * 1.6);
      for (let gx = 180; gx <= 500; gx += 26) {
        for (let gy = 110; gy <= 290; gy += 22) {
          const ry = H * 0.5 + Math.sin(gx * 0.015) * 44;
          const dist = Math.abs(gy - ry);
          if (dist < 18) continue;
          const nonMit = dist < 34;
          const mit = dist < 56;
          sctx.fillStyle = nonMit
            ? `rgba(255, 90, 54, ${0.38 * alpha})`
            : mit
              ? `rgba(45, 212, 191, ${0.28 * alpha})`
              : `rgba(56, 189, 248, ${0.18 * alpha})`;
          sctx.strokeStyle = nonMit
            ? `rgba(255, 90, 54, ${0.85 * alpha})`
            : mit
              ? `rgba(45, 212, 191, ${0.75 * alpha})`
              : `rgba(56, 189, 248, ${0.45 * alpha})`;
          sctx.lineWidth = 1 / zoom;
          sctx.fillRect(gx, gy, 20, 16);
          sctx.strokeRect(gx, gy, 20, 16);
        }
      }
    }

    // River channel
    sctx.beginPath();
    for (let x = 0; x <= W; x += 8) {
      const y = H * 0.5 + Math.sin(x * 0.015) * 44;
      if (x === 0) sctx.moveTo(x, y); else sctx.lineTo(x, y);
    }
    sctx.strokeStyle = '#38bdf8';
    sctx.lineWidth = 14 / Math.sqrt(zoom);
    sctx.stroke();
    sctx.restore();

    // Reticle overlay
    sctx.strokeStyle = 'rgba(255,255,255,0.22)';
    sctx.lineWidth = 1;
    sctx.beginPath();
    sctx.arc(W / 2, H / 2, 76, 0, Math.PI * 2);
    sctx.moveTo(W / 2 - 96, H / 2); sctx.lineTo(W / 2 - 64, H / 2);
    sctx.moveTo(W / 2 + 64, H / 2); sctx.lineTo(W / 2 + 96, H / 2);
    sctx.moveTo(W / 2, H / 2 - 96); sctx.lineTo(W / 2, H / 2 - 64);
    sctx.moveTo(W / 2, H / 2 + 64); sctx.lineTo(W / 2, H / 2 + 96);
    sctx.stroke();
  }
  scaleSlider.addEventListener('input', drawScaleLens);
  drawScaleLens();

  // Municipal Population Calculator
  const popSlider = document.getElementById('pop-slider');
  const popOut = document.getElementById('pop-out');
  const instBadge = document.getElementById('inst-badge');
  const instName = document.getElementById('inst-name');
  const instDesc = document.getElementById('inst-desc');

  function updatePop() {
    const pop = Number(popSlider.value);
    popOut.textContent = `${pop.toLocaleString('es-CO')} hab.`;
    if (pop > 100000) {
      instBadge.textContent = 'POT';
      instName.textContent = 'Plan de Ordenamiento Territorial';
      instDesc.textContent = 'Municipios > 100.000 hab. Armonización multiescalar con POMCA y planes maestros.';
    } else if (pop > 30000) {
      instBadge.textContent = 'PBOT';
      instName.textContent = 'Plan Básico de Ordenamiento Territorial';
      instDesc.textContent = 'Municipios de 30.001 a 100.000 hab. Alta sensibilidad presupuestal para estudios 1:2.000.';
    } else {
      instBadge.textContent = 'EOT';
      instName.textContent = 'Esquema de Ordenamiento Territorial';
      instDesc.textContent = 'Municipios < 30.000 hab. Requiere cofinanciación directa con la CAR para cartografía de riesgo.';
    }
  }
  popSlider.addEventListener('input', updatePop);
  updatePop();

  // 5. 4-PHASE CHECKLIST + STAKEHOLDER POWER-INTEREST SVG
  const phases = [
    {
      title: 'Fase 1: Delimitación y Recopilación',
      desc: 'Caracterización técnica y legal del municipio y su cuenca hidrográfica.',
      items: [
        'Paso 1.1: Seleccionar municipio, cuenca y CAR competente (CAR, Corantioquia, CVC, Cortolima).',
        'Paso 1.2: Descargar el POT, PBOT o EOT vigente en la Secretaría de Planeación.',
        'Paso 1.3: Extraer zonificación ambiental y amenazas del POMCA (1:25.000) en la CAR.',
        'Paso 1.4: Recopilar Planes Maestros (Acueducto, Movilidad) y Gestión del Riesgo.'
      ]
    },
    {
      title: 'Fase 2: Diagnóstico de los 4 Subsistemas',
      desc: 'Caracterización del sistema real en sus cuatro dimensiones interdependientes.',
      items: [
        'Físico-Hídrico: cuencas, rondas hídricas, recarga de acuíferos y Estructura Ecológica Principal.',
        'Físico-Construido: clases de suelo, densidades, edificabilidad y polígonos informales.',
        'Movilidad e Infraestructura: jerarquía vial, transporte público, logística y servicios.',
        'Social y Gobernanza: vulnerabilidad socioeconómica, organizaciones comunitarias y capacidad local.'
      ]
    },
    {
      title: 'Fase 3: Modelos y Desacoples (Mismatch)',
      desc: 'Detección de brechas entre los modelos diseñados y la dinámica territorial real.',
      items: [
        'Hídrico: modelos HEC-RAS/SWMM vs. mapa 1:25.000 y conflictos con barrios consolidados.',
        'Movilidad: contraste entre matrices O-D, transporte informal y espacio peatonal efectivo.',
        'Suelo y Riesgo: predios bloqueados por falta de estudios 1:2.000 que impulsan informalidad.'
      ]
    },
    {
      title: 'Fase 4: Modelación Sistémica Integrada y Propuesta de Solución',
      desc: 'Síntesis causal y diseño participativo de puntos de palanca territoriales.',
      items: [
        'Construir Diagramas de Bucle Causal (CLD) siguiendo a Daniel Kim, Jan Adamowski e Irène Pluchinotta, identificando bucles reforzadores (R) y balanceadores (B).',
        'Mapeo de Actores (Modelling with Stakeholders de Alexey Voinov y François Bousquet): matriz Poder–Interés y puntos de palanca (leverage points).',
        'Validar escenarios con los simuladores de la Sección 6.1 (Trade-off de Kroes / Desacople de Ackoff) y 6.2 (Simulación compleja ABM y Redes).'
      ]
    }
  ];

  let checkedState = JSON.parse(localStorage.getItem('atu-checklist') || '{}');
  const phaseTitle = document.getElementById('phase-title');
  const phaseDesc = document.getElementById('phase-desc');
  const phaseList = document.getElementById('phase-checklist');
  const progressPill = document.getElementById('progress-pill');

  function updateProgress() {
    const total = phases.reduce((a, p) => a + p.items.length, 0);
    const done = Object.values(checkedState).filter(Boolean).length;
    progressPill.textContent = `PROGRESO: ${Math.round((done / total) * 100)}% (${done}/${total})`;
  }

  function renderPhase(idx) {
    const p = phases[idx];
    phaseTitle.textContent = p.title;
    phaseDesc.textContent = p.desc;
    phaseList.innerHTML = '';
    p.items.forEach((text, i) => {
      const key = `${idx}-${i}`;
      const isDone = Boolean(checkedState[key]);
      const li = document.createElement('li');
      if (isDone) li.classList.add('done');
      li.innerHTML = `<input type="checkbox" id="chk-${key}" ${isDone ? 'checked' : ''}><label for="chk-${key}" style="cursor:pointer; flex:1;">${text}</label>`;
      li.querySelector('input').addEventListener('change', (e) => {
        checkedState[key] = e.target.checked;
        li.classList.toggle('done', e.target.checked);
        localStorage.setItem('atu-checklist', JSON.stringify(checkedState));
        updateProgress();
      });
      phaseList.appendChild(li);
    });
    updateProgress();
  }

  document.querySelectorAll('#phase-tabs .tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#phase-tabs .tab-btn').forEach((b) => {
        b.classList.remove('active'); b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active'); btn.setAttribute('aria-selected', 'true');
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
