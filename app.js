/* ==========================================================================
   app.js — Escenario Espacial Fijo que Muta por Capítulo + Interactividad
   ========================================================================== */

(() => {
  const root = document.documentElement;
  const themeBtn = document.getElementById('theme-toggle');

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    localStorage.setItem('atu-theme', theme);
    themeBtn.textContent = theme === 'light' ? 'Tema: Claro' : 'Tema: Oscuro';
    window.dispatchEvent(new CustomEvent('themechange', { detail: theme }));
  }
  applyTheme(localStorage.getItem('atu-theme') || 'dark');
  themeBtn.addEventListener('click', () => {
    applyTheme(root.getAttribute('data-theme') === 'light' ? 'dark' : 'light');
  });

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

  // =========================================================================
  // 1. SCROLL CHOREOGRAPHY, PROGRESS BAR, DOCK & SCENE STATE
  // =========================================================================
  const progressBar = document.querySelector('#barra i');
  const sceneReadout = document.getElementById('scene-readout');
  const dockLinks = document.querySelectorAll('#dock a');
  const sections = document.querySelectorAll('section.esc');
  let activeScene = 'hero';
  let scrollNorm = 0;
  const triggered = new Set();

  window.addEventListener('scroll', () => {
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    scrollNorm = docH > 0 ? Math.min(1, Math.max(0, window.scrollY / docH)) : 0;
    if (progressBar) progressBar.style.width = `${scrollNorm * 100}%`;
  }, { passive: true });

  const sceneObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        const scene = e.target.dataset.scene || e.target.id;
        activeScene = scene;
        document.body.setAttribute('data-scene', scene);
        if (sceneReadout && e.target.dataset.label) {
          sceneReadout.textContent = e.target.dataset.label;
        }
        dockLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${e.target.id}`));

        if (!triggered.has(scene)) {
          triggered.add(scene);
          if (scene === 'cld') document.getElementById('cld-pulse-btn')?.click();
          if (scene === 'sim-complejo') document.getElementById('abm-storm')?.click();
        }
      }
    });
  }, { threshold: 0.25 });
  sections.forEach((s) => sceneObs.observe(s));

  // =========================================================================
  // 2. PERSISTENT FULL-VIEWPORT MORPHING ARCHITECTURAL CANVAS (#stage-canvas)
  // =========================================================================
  const stage = document.getElementById('stage-canvas');
  const sctx = stage.getContext('2d');
  let sW = 0, sH = 0, t = 0;
  const ptr = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };

  function resizeStage() {
    sW = stage.width = window.innerWidth * devicePixelRatio;
    sH = stage.height = window.innerHeight * devicePixelRatio;
    sctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  }
  resizeStage();
  window.addEventListener('resize', resizeStage);
  window.addEventListener('mousemove', (e) => {
    ptr.tx = e.clientX / window.innerWidth;
    ptr.ty = e.clientY / window.innerHeight;
  }, { passive: true });

  // Isometric projection helper
  function iso(x, y, z, cx, cy, scale) {
    return {
      x: cx + (x - y) * 0.866 * scale,
      y: cy + (x + y) * 0.48 * scale - z * scale
    };
  }

  function drawIsoTerritorial(w, h, light) {
    const cx = w * 0.72 + (ptr.x - 0.5) * -32;
    const cy = h * 0.56 + (ptr.y - 0.5) * -22;
    const sc = Math.min(w, h) * 0.032;
    const layers = [
      { z: -4.2, col: '#2dd4bf', label: 'ESCALA REGIONAL · CUENCA' },
      { z: 0.0, col: '#38bdf8', label: 'ESCALA DISTRITAL · POT' },
      { z: 4.2, col: '#e6a84c', label: 'ESCALA LOCAL · UPL / CUIDADO' }
    ];

    layers.forEach((L, li) => {
      const floatZ = L.z + Math.sin(t * 0.9 + li * 1.4) * 0.25;
      const N = 6;
      sctx.strokeStyle = L.col;
      sctx.globalAlpha = light ? 0.28 : 0.22;
      sctx.lineWidth = 1;

      for (let i = -N; i <= N; i += 2) {
        const p1 = iso(i, -N, floatZ, cx, cy, sc);
        const p2 = iso(i, N, floatZ, cx, cy, sc);
        sctx.beginPath(); sctx.moveTo(p1.x, p1.y); sctx.lineTo(p2.x, p2.y); sctx.stroke();

        const q1 = iso(-N, i, floatZ, cx, cy, sc);
        const q2 = iso(N, i, floatZ, cx, cy, sc);
        sctx.beginPath(); sctx.moveTo(q1.x, q1.y); sctx.lineTo(q2.x, q2.y); sctx.stroke();
      }

      // Layer perimeter
      const c1 = iso(-N, -N, floatZ, cx, cy, sc);
      const c2 = iso(N, -N, floatZ, cx, cy, sc);
      const c3 = iso(N, N, floatZ, cx, cy, sc);
      const c4 = iso(-N, N, floatZ, cx, cy, sc);
      sctx.globalAlpha = light ? 0.55 : 0.65;
      sctx.lineWidth = 1.4;
      sctx.beginPath();
      sctx.moveTo(c1.x, c1.y); sctx.lineTo(c2.x, c2.y); sctx.lineTo(c3.x, c3.y); sctx.lineTo(c4.x, c4.y);
      sctx.closePath();
      sctx.stroke();

      // River curve on regional layer, urban blocks on middle layer, nodes on top layer
      if (li === 0) {
        sctx.beginPath();
        for (let k = -N; k <= N; k += 0.5) {
          const rx = Math.sin(k * 0.5 + t * 0.6) * 2.1;
          const pt = iso(rx, k, floatZ, cx, cy, sc);
          if (k === -N) sctx.moveTo(pt.x, pt.y); else sctx.lineTo(pt.x, pt.y);
        }
        sctx.strokeStyle = '#38bdf8';
        sctx.lineWidth = 2.6;
        sctx.globalAlpha = 0.85;
        sctx.stroke();
      } else if (li === 1) {
        const blocks = [[-3, -2, 1.4], [1, -3, 2.2], [2, 1, 1.7], [-2, 2, 1.2], [0, 0, 2.5]];
        blocks.forEach(([bx, by, bh]) => {
          const b0 = iso(bx, by, floatZ, cx, cy, sc);
          const b1 = iso(bx, by, floatZ + bh * (0.85 + 0.15 * Math.sin(t + bx)), cx, cy, sc);
          sctx.beginPath(); sctx.moveTo(b0.x, b0.y); sctx.lineTo(b1.x, b1.y);
          sctx.strokeStyle = '#38bdf8'; sctx.lineWidth = 5; sctx.globalAlpha = 0.55; sctx.stroke();
        });
      } else {
        const pts = [[-4, -2], [3, -3], [4, 2], [-3, 3], [0, 0]];
        pts.forEach(([px, py]) => {
          const p = iso(px, py, floatZ, cx, cy, sc);
          sctx.beginPath(); sctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
          sctx.fillStyle = '#e6a84c'; sctx.globalAlpha = 0.9; sctx.fill();
        });
      }

      // Layer technical label
      sctx.globalAlpha = 0.7;
      sctx.fillStyle = L.col;
      sctx.font = '600 10px "JetBrains Mono", monospace';
      sctx.fillText(L.label, c2.x + 12, c2.y + 4);
    });
    sctx.globalAlpha = 1;
  }

  function drawMismatchStage(w, h, light) {
    const cx = w * 0.72, cy = h * 0.52;
    const sc = Math.min(w, h) * 0.036;
    const N = 6;
    // Organic undulating real terrain vs rigid misaligned top grid
    for (let x = -N; x <= N; x += 1.5) {
      sctx.beginPath();
      for (let y = -N; y <= N; y += 0.75) {
        const z = Math.sin(x * 0.5 + t) * Math.cos(y * 0.45 + t * 0.7) * 1.4 - 2.2;
        const p = iso(x, y, z, cx, cy, sc);
        if (y === -N) sctx.moveTo(p.x, p.y); else sctx.lineTo(p.x, p.y);
      }
      sctx.strokeStyle = '#2dd4bf';
      sctx.globalAlpha = light ? 0.35 : 0.4;
      sctx.lineWidth = 1.4;
      sctx.stroke();
    }
    // Rigid tilted designed model above with red tension lines
    const shift = Math.sin(t * 0.8) * 0.9;
    for (let x = -N; x <= N; x += 2) {
      const a = iso(x + shift, -N, 2.5, cx, cy, sc);
      const b = iso(x + shift, N, 2.5, cx, cy, sc);
      sctx.beginPath(); sctx.moveTo(a.x, a.y); sctx.lineTo(b.x, b.y);
      sctx.strokeStyle = '#e0533f'; sctx.globalAlpha = 0.42; sctx.lineWidth = 1.1; sctx.stroke();

      // Tension vertical vector
      const realZ = Math.sin(x * 0.5 + t) * 1.1 - 2.2;
      const pReal = iso(x, 0, realZ, cx, cy, sc);
      const pMod = iso(x + shift, 0, 2.5, cx, cy, sc);
      sctx.beginPath(); sctx.moveTo(pReal.x, pReal.y); sctx.lineTo(pMod.x, pMod.y);
      sctx.setLineDash([3, 4]); sctx.stroke(); sctx.setLineDash([]);
    }
    sctx.globalAlpha = 1;
  }

  function drawScaleReticles(w, h) {
    const cx = w * 0.76, cy = h * 0.5;
    const rings = [
      { r: 240, label: '1:25.000 · POMCA', col: '#2dd4bf' },
      { r: 155, label: '1:5.000 · POT', col: '#38bdf8' },
      { r: 78, label: '1:2.000 · DETALLE', col: '#e6a84c' }
    ];
    rings.forEach((rg, i) => {
      const pulse = rg.r + Math.sin(t * 1.4 + i) * 6;
      sctx.beginPath();
      sctx.arc(cx, cy, pulse, 0, Math.PI * 2);
      sctx.strokeStyle = rg.col;
      sctx.globalAlpha = 0.45;
      sctx.lineWidth = 1.2;
      sctx.stroke();
      sctx.fillStyle = rg.col;
      sctx.globalAlpha = 0.75;
      sctx.font = '600 10px "JetBrains Mono", monospace';
      sctx.fillText(rg.label, cx + pulse * 0.72, cy - pulse * 0.72);
    });
    // Crosshair
    sctx.strokeStyle = 'rgba(210,226,240,0.22)';
    sctx.beginPath();
    sctx.moveTo(cx - 280, cy); sctx.lineTo(cx + 280, cy);
    sctx.moveTo(cx, cy - 280); sctx.lineTo(cx, cy + 280);
    sctx.stroke();
    sctx.globalAlpha = 1;
  }

  function drawOrbitalNetwork(w, h) {
    const cx = w * 0.75, cy = h * 0.5;
    const pts = [];
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2 + t * 0.18;
      const rad = 110 + (i % 2) * 85;
      pts.push({ x: cx + Math.cos(ang) * rad, y: cy + Math.sin(ang) * rad * 0.72 });
    }
    sctx.strokeStyle = '#38bdf8';
    sctx.lineWidth = 1;
    pts.forEach((a, i) => {
      pts.forEach((b, j) => {
        if (j > i && (i + j) % 3 !== 0) {
          sctx.globalAlpha = 0.16;
          sctx.beginPath(); sctx.moveTo(a.x, a.y); sctx.lineTo(b.x, b.y); sctx.stroke();
        }
      });
      sctx.globalAlpha = 0.75;
      sctx.fillStyle = i % 2 === 0 ? '#2dd4bf' : '#a78bfa';
      sctx.beginPath(); sctx.arc(a.x, a.y, 4.5, 0, Math.PI * 2); sctx.fill();
    });
    sctx.globalAlpha = 1;
  }

  function drawSubtleFlow(w, h) {
    sctx.strokeStyle = '#2dd4bf';
    sctx.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
      sctx.globalAlpha = 0.12;
      sctx.beginPath();
      const baseY = h * (0.2 + i * 0.15);
      for (let x = 0; x <= w; x += 28) {
        const y = baseY + Math.sin(x * 0.006 + t * 0.8 + i) * 26;
        if (x === 0) sctx.moveTo(x, y); else sctx.lineTo(x, y);
      }
      sctx.stroke();
    }
    sctx.globalAlpha = 1;
  }

  function renderStage() {
    t += 0.016;
    ptr.x += (ptr.tx - ptr.x) * 0.06;
    ptr.y += (ptr.ty - ptr.y) * 0.06;
    const w = window.innerWidth, h = window.innerHeight;
    const light = root.getAttribute('data-theme') === 'light';
    sctx.clearRect(0, 0, w, h);

    if (activeScene === 'hero') drawIsoTerritorial(w, h, light);
    else if (activeScene === 'epistemologia') drawMismatchStage(w, h, light);
    else if (activeScene === 'normativa') drawScaleReticles(w, h);
    else if (activeScene === 'fases') drawOrbitalNetwork(w, h);
    else drawSubtleFlow(w, h);

    requestAnimationFrame(renderStage);
  }
  renderStage();

  // =========================================================================
  // 2.5. FANNED ISOMETRIC LAYER DECK INTERACTION
  // =========================================================================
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
      const targetCard = document.querySelector(`#layer-deck .iso-card[data-card="${l.dataset.card}"]`);
      if (targetCard) targetCard.click();
    });
  });

  // =========================================================================
  // 3. BOGOTÁ HOTSPOTS & LIGHTBOX
  // =========================================================================
  const hotspotBtns = document.querySelectorAll('#bogota-hotspots .hotspot-btn');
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

  // =========================================================================
  // 4. NORMATIVE CASCADE & POPULATION CALCULATOR
  // =========================================================================
  const cascadeData = [
    {
      title: 'Componentes Vinculantes del POMCA (Escala 1:25.000)',
      desc: 'Compilado en el Decreto 1076 de 2015 (origen Decreto 1640 de 2012) y Ley 388/97 Art. 10. Determinante ambiental de superior jerarquía formulado por la CAR:',
      bullets: [
        '<strong>Zonificación Ambiental:</strong> Conservación y protección frente a áreas de uso múltiple a escala regional.',
        '<strong>Componente Programático:</strong> Proyectos estratégicos de restauración, conservación y saneamiento hídrico.',
        '<strong>Gestión del Riesgo:</strong> Delimita zonas de amenaza alta por inundaciones, remoción en masa y avenidas torrenciales.'
      ]
    },
    {
      title: 'Plan de Ordenamiento Territorial Municipal (POT / PBOT / EOT)',
      desc: 'Regido por la Ley 388 de 1997, Decreto 1077 de 2015 y Decreto 1232 de 2020. Reglamenta uso, ocupación y transformación del suelo:',
      bullets: [
        '<strong>Clasificación del Suelo:</strong> Urbano, expansión urbana, rural, suburbano y de protección.',
        '<strong>Estructura Ecológica Principal:</strong> Integra rondas hídricas, humedales y ecosistemas locales.',
        '<strong>Uso Condicionado:</strong> Incorpora áreas de amenaza alta del POMCA hasta ejecutar estudios detallados.'
      ]
    },
    {
      title: 'Estudios Detallados de Riesgo (Escala 1:5.000 o 1:2.000)',
      desc: 'Exigidos por el Decreto 1077 de 2015 (compilatorio del Decreto 1807 de 2014) para resolver el desacople de escala antes de licenciar:',
      bullets: [
        '<strong>Modelación Cuantitativa:</strong> Estudios geotécnicos (GeoStudio) o hidráulicos (HEC-RAS / SWMM / Iber) de alta resolución.',
        '<strong>Calificación del Riesgo:</strong> Determina si el riesgo es mitigable o no mitigable.',
        '<strong>Decisión Vinculante:</strong> Declara suelo de protección o exige obras civiles de mitigación.'
      ]
    }
  ];

  const cascadeNodes = document.querySelectorAll('#cascade-steps .cascade-node');
  const cTitle = document.getElementById('cascade-title');
  const cDesc = document.getElementById('cascade-desc');
  const cBullets = document.getElementById('cascade-bullets');

  function setCascade(idx) {
    const d = cascadeData[idx];
    cTitle.textContent = d.title;
    cDesc.textContent = d.desc;
    cBullets.innerHTML = d.bullets.map((b) => `<li>${b}</li>`).join('');
  }
  cascadeNodes.forEach((node) => {
    node.addEventListener('click', () => {
      cascadeNodes.forEach((n) => n.classList.remove('active'));
      node.classList.add('active');
      setCascade(Number(node.dataset.level));
    });
  });
  setCascade(0);

  const popSlider = document.getElementById('pop-slider');
  const popOut = document.getElementById('pop-out');
  const instBadge = document.getElementById('inst-badge');
  const instName = document.getElementById('inst-name');
  const instDesc = document.getElementById('inst-desc');

  function updatePopCalc() {
    const pop = Number(popSlider.value);
    popOut.textContent = `${pop.toLocaleString('es-CO')} hab.`;
    if (pop > 100000) {
      instBadge.textContent = 'POT';
      instName.textContent = 'Plan de Ordenamiento Territorial';
      instDesc.textContent = 'Municipios > 100.000 habitantes (Ley 388/97). Armonización multiescalar con POMCA y planes maestros sectoriales.';
    } else if (pop > 30000) {
      instBadge.textContent = 'PBOT';
      instName.textContent = 'Plan Básico de Ordenamiento Territorial';
      instDesc.textContent = 'Municipios entre 30.001 y 100.000 habitantes. Alta sensibilidad presupuestal para financiar estudios 1:2.000.';
    } else {
      instBadge.textContent = 'EOT';
      instName.textContent = 'Esquema de Ordenamiento Territorial';
      instDesc.textContent = 'Municipios < 30.000 habitantes. Requiere articulación técnica directa con la CAR para cartografía de riesgo.';
    }
  }
  popSlider.addEventListener('input', updatePopCalc);
  updatePopCalc();

  // =========================================================================
  // 5. 4-PHASE CHECKLIST + STAKEHOLDER POWER-INTEREST MATRIX
  // =========================================================================
  const phases = [
    {
      title: 'Fase 1: Delimitación y Recopilación',
      desc: 'Caracterización del municipio y su cuenca con fuentes oficiales locales y regionales.',
      items: [
        'Paso 1.1: Seleccionar municipio, cuenca hidrográfica y CAR competente (CAR, Corantioquia, CVC, Cortolima, etc.).',
        'Paso 1.2: Descargar el POT, PBOT o EOT vigente en la Secretaría de Planeación.',
        'Paso 1.3: Extraer zonificación ambiental y amenazas del POMCA (1:25.000) en la plataforma de la CAR.',
        'Paso 1.4: Recopilar Planes Maestros (Acueducto, Movilidad) y diagnósticos de Gestión del Riesgo.'
      ]
    },
    {
      title: 'Fase 2: Diagnóstico de los 4 Subsistemas',
      desc: 'Evaluación estructurada del sistema real en sus cuatro dimensiones interdependientes.',
      items: [
        'Físico-Ecológico e Hídrico: cuencas, rondas hídricas, recarga de acuíferos y Estructura Ecológica Principal.',
        'Físico-Construido y Suelo: clases de suelo, densidades, edificabilidad y polígonos informales.',
        'Movilidad e Infraestructura: jerarquía vial, transporte público, logística y servicios públicos.',
        'Social, Institucional y Gobernanza: vulnerabilidad socioeconómica, actores comunitarios y capacidad local.'
      ]
    },
    {
      title: 'Fase 3: Mapeo de Modelos y Desacoples (Mismatch)',
      desc: 'Identificación de brechas entre herramientas regulatorias/numéricas y la realidad territorial.',
      items: [
        'Hídrico: uso de HEC-RAS/SWMM vs. mapa general 1:25.000 y conflictos con barrios consolidados.',
        'Movilidad: contraste entre matrices O-D formales, transporte informal y espacio peatonal.',
        'Suelo y Riesgo: predios paralizados por falta de estudios 1:2.000 que impulsan ocupación informal.'
      ]
    },
    {
      title: 'Fase 4: Modelación Sistémica Integrada',
      desc: 'Síntesis dinámica y diseño participativo de puntos de palanca territoriales.',
      items: [
        'Construir Diagrama de Bucle Causal (CLD) con bucles reforzadores (R) y balanceadores (B).',
        'Categorizar actores en la Matriz Poder–Interés (Voinov & Bousquet) y definir puntos de palanca.',
        'Validar escenarios con los simuladores de la Sección 6.1 (Trade-off) y 6.2 (ABM y Redes).'
      ]
    }
  ];

  let checkedState = JSON.parse(localStorage.getItem('atu-checklist') || '{}');
  const phaseTitle = document.getElementById('phase-title');
  const phaseDesc = document.getElementById('phase-desc');
  const phaseList = document.getElementById('phase-checklist');
  const progressPill = document.getElementById('progress-pill');

  function updateProgress() {
    const total = phases.reduce((acc, p) => acc + p.items.length, 0);
    const done = Object.values(checkedState).filter(Boolean).length;
    progressPill.textContent = `Progreso: ${Math.round((done / total) * 100)}% (${done}/${total})`;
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

  // Stakeholder Power-Interest SVG
  const stakeholders = [
    { name: 'CAR (Ambiental)', x: 82, y: 84, color: '#2dd4bf', role: 'Alto Poder · Alto Interés', detail: 'Formula el POMCA (1:25.000). Punto de palanca: cofinanciación técnica para transición de escala 1:2.000.' },
    { name: 'Alcaldía / POT', x: 86, y: 70, color: '#38bdf8', role: 'Alto Poder · Actor Articulador', detail: 'Adopta el POT y otorga licencias. Punto de palanca: priorizar presupuesto de estudios detallados y SUDS.' },
    { name: 'Constructores', x: 74, y: 55, color: '#e6a84c', role: 'Alto Poder · Interés Medio', detail: 'Impulsan expansión formal. Punto de palanca: cargas urbanísticas vinculadas a drenaje sostenible y vivienda asequible.' },
    { name: 'Comunidades en Amenaza', x: 24, y: 88, color: '#e0533f', role: 'Bajo Poder · Muy Alto Interés', detail: 'Sufren inundaciones y exclusión formal. Punto de palanca: cabildos abiertos, reasentamiento concertado y alerta temprana.' },
    { name: 'Consejo de Cuenca', x: 42, y: 75, color: '#a78bfa', role: 'Poder Moderado · Alto Interés', detail: 'Vigilancia socioambiental. Punto de palanca: mediación participativa (Voinov & Bousquet) entre CAR y municipio.' },
    { name: 'Academia', x: 35, y: 42, color: '#94a3b8', role: 'Interés Técnico Independiente', detail: 'Aporta modelación hidráulica, CLD y simulaciones ABM para reducir asimetrías de información.' }
  ];

  const stSvg = document.getElementById('stakeholder-svg');
  const stInfo = document.getElementById('stakeholder-info');

  function renderStakeholders() {
    const light = root.getAttribute('data-theme') === 'light';
    const gridStroke = light ? 'rgba(11,21,34,0.14)' : 'rgba(210,226,240,0.18)';
    const textFill = light ? '#334155' : '#94a3b8';

    let html = `
      <rect x="48" y="18" width="448" height="270" fill="none" stroke="${gridStroke}" stroke-width="1"/>
      <line x1="272" y1="18" x2="272" y2="288" stroke="${gridStroke}" stroke-dasharray="4 4"/>
      <line x1="48" y1="153" x2="496" y2="153" stroke="${gridStroke}" stroke-dasharray="4 4"/>
      <text x="272" y="315" text-anchor="middle" fill="${textFill}" font-size="10.5" font-weight="700" font-family="JetBrains Mono, monospace">PODER INSTITUCIONAL / ECONÓMICO →</text>
      <text x="18" y="153" text-anchor="middle" fill="${textFill}" font-size="10.5" font-weight="700" font-family="JetBrains Mono, monospace" transform="rotate(-90 18 153)">INTERÉS TERRITORIAL →</text>
      <text x="58" y="34" fill="${textFill}" font-size="10">Empoderar</text>
      <text x="486" y="34" text-anchor="end" fill="${textFill}" font-size="10">Co-diseño Clave</text>
      <text x="58" y="278" fill="${textFill}" font-size="10">Monitorear</text>
      <text x="486" y="278" text-anchor="end" fill="${textFill}" font-size="10">Mantener Satisfechos</text>
    `;

    stakeholders.forEach((s, idx) => {
      const cx = 48 + (s.x / 100) * 448;
      const cy = 288 - (s.y / 100) * 270;
      html += `
        <g class="st-node" data-idx="${idx}" style="cursor:pointer;">
          <rect x="${cx - 7}" y="${cy - 7}" width="14" height="14" fill="${s.color}" fill-opacity="0.2" stroke="${s.color}" stroke-width="1.5"/>
          <rect x="${cx - 3}" y="${cy - 3}" width="6" height="6" fill="${s.color}"/>
          <text x="${cx}" y="${cy - 12}" text-anchor="middle" fill="${light ? '#0b1522' : '#e6eef5'}" font-size="10.5" font-weight="600">${s.name}</text>
        </g>
      `;
    });
    stSvg.innerHTML = html;

    stSvg.querySelectorAll('.st-node').forEach((g) => {
      g.addEventListener('click', () => {
        const s = stakeholders[Number(g.dataset.idx)];
        stInfo.innerHTML = `<strong style="color:${s.color};">${s.name}</strong> · <span style="color:var(--muted);">${s.role}</span><br>${s.detail}`;
      });
    });
  }
  renderStakeholders();
  window.addEventListener('themechange', renderStakeholders);

  // =========================================================================
  // 6. INTEGRATION MATRIX TABLE (Filter, Search, Sort, Add, CSV)
  // =========================================================================
  const matrixRows = [
    {
      sub: 'Físico-Hídrico',
      model: 'Modelos hidráulicos 1D/2D (HEC-RAS, SWMM, Iber).',
      law: 'POMCA (Decreto 1076/15) / Acotamiento de rondas hídricas.',
      scale: 'CAR regional / 1:25.000.',
      mismatch: 'La mancha de inundación modelada para TR=100 años abarca barrios construidos legalmente en la década de 1990.',
      sev: 'Crítica',
      rec: 'Combinar modelación 2D de alta resolución con infraestructura verde (SUDS), parques inundables y sistemas de alerta temprana comunitaria.'
    },
    {
      sub: 'Uso del Suelo y Riesgo',
      model: 'Estabilidad de taludes (GeoStudio), susceptibilidad o Autómatas Celulares.',
      law: 'POT / PBOT / EOT (Ley 388/97) y Decreto 1077/15.',
      scale: 'Secretaría de Planeación / 1:5.000 o 1:2.000.',
      mismatch: 'El POMCA clasifica una zona como amenaza alta, pero el municipio carece de recursos para estudios 1:2.000 que definan mitigabilidad.',
      sev: 'Crítica',
      rec: 'Crear fondos concurrentes CAR–Municipio–Departamento para estudios 1:2.000 priorizados y habilitar suelo formal asequible.'
    },
    {
      sub: 'Movilidad e Infraestructura',
      model: 'Matrices Origen-Destino, micro/macrosimulación (VISSIM, TransCAD).',
      law: 'Plan Maestro de Movilidad / Componente Urbano del POT.',
      scale: 'Secretaría de Tránsito / Aforos locales.',
      mismatch: 'Las vías diseñadas según flujo vehicular no contemplaron transporte informal ni el ancho efectivo de aceras peatonales.',
      sev: 'Alta',
      rec: 'Migrar de modelos centrados en vehículos a redes multimodales activas conectadas a nodos del Sistema del Cuidado.'
    },
    {
      sub: 'Gobernanza y Social',
      model: 'Diagramas de Bucle Causal (CLD), ABM o Matrices de Actores.',
      law: 'Acuerdos Municipales del POT / Consejos de Cuenca.',
      scale: 'Talleres comunitarios / PDM.',
      mismatch: 'Normas urbanísticas diseñadas sin participación comunitaria, generando rechazo social e incumplimiento sistemático.',
      sev: 'Alta',
      rec: 'Implementar modelación participativa (Voinov & Bousquet) y consulta ciudadana vinculante.'
    }
  ];

  let sortKey = null, sortAsc = true;
  const tbody = document.getElementById('matrix-tbody');
  const searchInput = document.getElementById('matrix-search');
  const filterSelect = document.getElementById('matrix-filter');
  const rowDetail = document.getElementById('matrix-row-detail');

  function sevClass(s) {
    if (s === 'Crítica') return 'crit';
    if (s === 'Alta') return 'alta';
    return 'med';
  }

  function renderMatrix() {
    const q = searchInput.value.trim().toLowerCase();
    const f = filterSelect.value;
    let rows = matrixRows.filter((r) => (f === 'all' || r.sub === f) && (!q || Object.values(r).join(' ').toLowerCase().includes(q)));
    if (sortKey) {
      rows = [...rows].sort((a, b) => sortAsc ? a[sortKey].localeCompare(b[sortKey], 'es') : b[sortKey].localeCompare(a[sortKey], 'es'));
    }
    tbody.innerHTML = rows.map((r, i) => `
      <tr data-ridx="${i}">
        <th>${r.sub}</th>
        <td>${r.model}</td>
        <td>${r.law}</td>
        <td class="mono" style="font-size:12px;">${r.scale}</td>
        <td>${r.mismatch}</td>
        <td><span class="sev ${sevClass(r.sev)}">${r.sev}</span></td>
      </tr>
    `).join('');

    tbody.querySelectorAll('tr').forEach((tr) => {
      tr.addEventListener('click', () => {
        const r = rows[Number(tr.dataset.ridx)];
        rowDetail.style.display = 'block';
        rowDetail.innerHTML = `
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
            <strong style="color:var(--accent); text-transform:uppercase; font-size:12px; letter-spacing:0.1em;">Intervención Sistémica · ${r.sub}</strong>
            <span class="sev ${sevClass(r.sev)}">${r.sev}</span>
          </div>
          <p style="margin:8px 0 0; font-size:13.5px; color:var(--text);">${r.rec}</p>
        `;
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
    const header = ['Subsistema', 'Modelo Diseñado', 'Instrumento Legal', 'Fuente/Escala', 'Desacople (Mismatch)', 'Severidad'];
    const lines = [header.join(',')].concat(
      matrixRows.map((r) => [r.sub, r.model, r.law, r.scale, r.mismatch, r.sev]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
    );
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'matriz-integracion-territorial.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  });

  renderMatrix();
})();
