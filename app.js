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
      title: 'Fase 4: Modelación Sistémica Integrada',
      desc: 'Síntesis causal y diseño participativo de puntos de palanca territoriales.',
      items: [
        'Construir Diagrama de Bucle Causal (CLD) identificando bucles R y B.',
        'Categorizar actores clave en la Matriz Poder–Interés (Voinov & Bousquet).',
        'Validar escenarios con los simuladores de la Sección 6.1 (Trade-off) y 6.2 (ABM).'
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
