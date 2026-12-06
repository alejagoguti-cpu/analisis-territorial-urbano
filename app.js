/* ==========================================================================
   app.js — Interactividad principal, tablas, redes de actores y normativa
   ========================================================================== */

(() => {
  // 1. THEME TOGGLE (dark default, respects data-theme)
  const root = document.documentElement;
  const themeBtn = document.getElementById('theme-toggle');
  const themeIcon = document.getElementById('theme-icon');
  const themeLabel = document.getElementById('theme-label');

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    localStorage.setItem('atu-theme', theme);
    if (theme === 'light') {
      themeIcon.textContent = '☾';
      themeLabel.textContent = 'Oscuro';
    } else {
      themeIcon.textContent = '☀';
      themeLabel.textContent = 'Claro';
    }
    window.dispatchEvent(new CustomEvent('themechange', { detail: theme }));
  }

  const savedTheme = localStorage.getItem('atu-theme') || 'dark';
  applyTheme(savedTheme);
  themeBtn.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    applyTheme(next);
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

  // 2. SCROLL PROGRESS, DISTINCT SECTION ANIMATIONS & ACTIVE NAV
  const progressBar = document.createElement('div');
  progressBar.className = 'scroll-progress';
  document.body.prepend(progressBar);

  window.addEventListener('scroll', () => {
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docH > 0 ? Math.min(100, (window.scrollY / docH) * 100) : 0;
    progressBar.style.width = `${pct}%`;

    // Subtle hero parallax on scroll
    const heroContent = document.querySelector('.hero-content');
    if (heroContent && window.scrollY < window.innerHeight) {
      heroContent.style.transform = `translateY(${window.scrollY * 0.14}px)`;
      heroContent.style.opacity = String(Math.max(0.25, 1 - window.scrollY / (window.innerHeight * 0.95)));
    }
  }, { passive: true });

  // Interactive 3D tilt on Section 1 cards
  document.querySelectorAll('#epistemologia .grid-3 .card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width - 0.5) * 8;
      const y = ((e.clientY - r.top) / r.height - 0.5) * -8;
      card.style.transform = `perspective(700px) rotateX(${y}deg) rotateY(${x}deg) translateY(-3px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });

  const modules = document.querySelectorAll('section.module');
  const navLinks = document.querySelectorAll('.nav-links a');
  const triggered = new Set();

  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        const id = e.target.id;
        if (!triggered.has(id)) {
          triggered.add(id);
          // Trigger bespoke interactive animation when scrolling into each simulator
          if (id === 'cld') document.getElementById('cld-pulse-btn')?.click();
          if (id === 'sim-complejo') document.getElementById('abm-storm')?.click();
        }
      }
    });
  }, { threshold: 0.12 });
  modules.forEach((m) => revealObs.observe(m));

  const navObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        const id = e.target.id;
        navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${id}`));
      }
    });
  }, { rootMargin: '-35% 0px -55% 0px' });
  modules.forEach((m) => navObs.observe(m));

  // 3. HERO ANIMATED SOCIOTECHNICAL NETWORK CANVAS
  const heroCanvas = document.getElementById('hero-canvas');
  const hctx = heroCanvas.getContext('2d');
  let hW = 0, hH = 0;
  const mouse = { x: -999, y: -999 };
  const nodeTypes = [
    { color: '#2dd4bf', label: 'Biofísico' },
    { color: '#38bdf8', label: 'Infraestructura' },
    { color: '#a78bfa', label: 'Actores' },
    { color: '#fbbf24', label: 'Normativa' }
  ];
  const heroNodes = [];

  function resizeHero() {
    hW = heroCanvas.width = heroCanvas.offsetWidth * devicePixelRatio;
    hH = heroCanvas.height = heroCanvas.offsetHeight * devicePixelRatio;
    hctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  }
  resizeHero();
  window.addEventListener('resize', resizeHero);

  for (let i = 0; i < 48; i++) {
    const t = nodeTypes[i % nodeTypes.length];
    heroNodes.push({
      x: Math.random() * 1400,
      y: Math.random() * 700,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      r: 2.8 + Math.random() * 2.5,
      color: t.color
    });
  }

  heroCanvas.parentElement.addEventListener('mousemove', (e) => {
    const rect = heroCanvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });
  heroCanvas.parentElement.addEventListener('mouseleave', () => {
    mouse.x = -999; mouse.y = -999;
  });

  function drawHero() {
    const w = heroCanvas.offsetWidth;
    const h = heroCanvas.offsetHeight;
    hctx.clearRect(0, 0, w, h);

    for (let i = 0; i < heroNodes.length; i++) {
      const a = heroNodes[i];
      a.x += a.vx;
      a.y += a.vy;
      if (a.x < 0 || a.x > w) a.vx *= -1;
      if (a.y < 0 || a.y > h) a.vy *= -1;

      const mdx = mouse.x - a.x;
      const mdy = mouse.y - a.y;
      const mdist = Math.hypot(mdx, mdy);
      if (mdist < 150 && mdist > 1) {
        a.x -= (mdx / mdist) * 0.6;
        a.y -= (mdy / mdist) * 0.6;
      }

      for (let j = i + 1; j < heroNodes.length; j++) {
        const b = heroNodes[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < 145) {
          hctx.beginPath();
          hctx.moveTo(a.x, a.y);
          hctx.lineTo(b.x, b.y);
          hctx.strokeStyle = `rgba(56, 189, 248, ${(1 - dist / 145) * 0.28})`;
          hctx.lineWidth = 1;
          hctx.stroke();
        }
      }

      hctx.beginPath();
      hctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      hctx.fillStyle = a.color;
      hctx.fill();
    }
    requestAnimationFrame(drawHero);
  }
  drawHero();

  // 4. BOGOTÁ HOTSPOTS & LIGHTBOX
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

  // 5. NORMATIVE CASCADE & MUNICIPAL CALCULATOR
  const cascadeData = [
    {
      title: 'Componentes Vinculantes del POMCA (Escala 1:25.000)',
      desc: 'Compilado en el Decreto 1076 de 2015 (origen Decreto 1640 de 2012) y Ley 388/97 Art. 10. Es determinante ambiental de superior jerarquía formulado por la CAR:',
      bullets: [
        '<strong>Zonificación Ambiental:</strong> Conservación y protección frente a áreas de uso múltiple a escala regional.',
        '<strong>Componente Programático:</strong> Proyectos estratégicos de restauración, conservación y saneamiento hídrico.',
        '<strong>Gestión del Riesgo:</strong> Delimita zonas de amenaza alta por inundaciones, remoción en masa y avenidas torrenciales.'
      ]
    },
    {
      title: 'Plan de Ordenamiento Territorial Municipal (POT / PBOT / EOT)',
      desc: 'Regido por la Ley 388 de 1997, Decreto 1077 de 2015 y Decreto 1232 de 2020. Traduce las determinantes ambientales en reglas sobre el territorio municipal:',
      bullets: [
        '<strong>Clasificación del Suelo:</strong> Urbano, de expansión urbana, rural, suburbano y suelo de protección.',
        '<strong>Estructura Ecológica Principal (EEP):</strong> Integra rondas hídricas, humedales y ecosistemas estratégicos.',
        '<strong>Uso Condicionado:</strong> Incorpora las áreas de amenaza alta del POMCA hasta realizar estudios detallados.'
      ]
    },
    {
      title: 'Estudios Detallados de Riesgo (Escala 1:5.000 o 1:2.000)',
      desc: 'Exigidos por el Decreto 1077 de 2015 (compilatorio del Decreto 1807 de 2014) para resolver el desacople cartográfico antes de licenciar urbanismo:',
      bullets: [
        '<strong>Evaluación Cuantitativa:</strong> Modelación geotécnica (GeoStudio) o hidráulica (HEC-RAS / SWMM / Iber) de alta resolución.',
        '<strong>Calificación del Riesgo:</strong> Determina técnicamente si el riesgo es mitigable o no mitigable.',
        '<strong>Decisión Vinculante:</strong> Declara suelo de protección estricto o define obras civiles obligatorias de mitigación.'
      ]
    }
  ];

  const cascadeNodes = document.querySelectorAll('#cascade-steps .cascade-node');
  const cTitle = document.getElementById('cascade-title');
  const cDesc = document.getElementById('cascade-desc');
  const cBullets = document.getElementById('cascade-bullets');

  cascadeNodes.forEach((node) => {
    node.addEventListener('click', () => {
      cascadeNodes.forEach((n) => n.classList.remove('active'));
      node.classList.add('active');
      const d = cascadeData[Number(node.dataset.level)];
      cTitle.textContent = d.title;
      cDesc.textContent = d.desc;
      cBullets.innerHTML = d.bullets.map((b) => `<li>${b}</li>`).join('');
    });
  });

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
      instDesc.textContent = 'Obligatorio para municipios con más de 100.000 habitantes (Ley 388/97). Exige armonización multiescalar con POMCA y planes maestros sectoriales.';
    } else if (pop > 30000) {
      instBadge.textContent = 'PBOT';
      instName.textContent = 'Plan Básico de Ordenamiento Territorial';
      instDesc.textContent = 'Aplica a municipios entre 30.001 y 100.000 habitantes. Alta sensibilidad al desacople financiero para estudios detallados 1:2.000.';
    } else {
      instBadge.textContent = 'EOT';
      instName.textContent = 'Esquema de Ordenamiento Territorial';
      instDesc.textContent = 'Aplica a municipios con menos de 30.000 habitantes. Requiere fuerte articulación técnica con la CAR para cartografía de amenazas y rondas.';
    }
  }
  popSlider.addEventListener('input', updatePopCalc);
  updatePopCalc();

  // 6. 4-PHASE INTERACTIVE CHECKLIST + STAKEHOLDER MATRIX
  const phases = [
    {
      title: 'Fase 1: Delimitación del Territorio y Recopilación',
      desc: 'Caracterización del municipio y su cuenca con fuentes oficiales locales y regionales.',
      items: [
        'Paso 1.1: Seleccionar municipio, cuenca hidrográfica y CAR competente (CAR, Corantioquia, CVC, Cortolima, etc.).',
        'Paso 1.2: Descargar el POT, PBOT o EOT vigente desde la Secretaría de Planeación.',
        'Paso 1.3: Extraer zonificación ambiental y mapa de amenazas del POMCA (1:25.000) en la plataforma de la CAR.',
        'Paso 1.4: Recopilar Planes Maestros (Acueducto/Alcantarillado, Movilidad) y diagnósticos de Gestión del Riesgo.'
      ]
    },
    {
      title: 'Fase 2: Caracterización de los 4 Subsistemas Urbanos',
      desc: 'Diagnóstico estructurado del sistema real en sus cuatro dimensiones interdependientes.',
      items: [
        'Subsistema Físico-Ecológico e Hídrico: cuencas, rondas hídricas, recarga de acuíferos y Estructura Ecológica Principal.',
        'Subsistema Físico-Construido y Suelo: clases de suelo, densidades, edificabilidad y polígonos informales.',
        'Subsistema de Movilidad e Infraestructura: jerarquía vial, transporte público, logística y cobertura de servicios.',
        'Subsistema Social e Institucional: vulnerabilidad socioeconómica, organizaciones comunitarias y capacidad local.'
      ]
    },
    {
      title: 'Fase 3: Mapeo de Modelos y Diagnóstico de Desacoples (Mismatch)',
      desc: 'Identificación de brechas entre las herramientas regulatorias/numéricas y la realidad territorial.',
      items: [
        'Hídrico: verificar uso de HEC-RAS/SWMM vs. mapa general 1:25.000 y conflictos con barrios consolidados.',
        'Movilidad: evaluar si las vías responden a matrices O-D o trazados empíricos saturados sin enfoque peatonal.',
        'Suelo y Riesgo: detectar predios donde la falta de estudios 1:2.000 bloquea el suelo legal e impulsa informalidad.'
      ]
    },
    {
      title: 'Fase 4: Modelación Sistémica Integrada y Propuesta',
      desc: 'Síntesis dinámica y diseño participativo de puntos de palanca territoriales.',
      items: [
        'Construir Diagrama de Bucle Causal (CLD) integrando variables de los 4 subsistemas con bucles R y B.',
        'Categorizar actores clave en la Matriz Poder–Interés (Voinov & Bousquet) y definir puntos de palanca.',
        'Simular escenarios de intervención (Secciones 6.1 y 6.2) para validar la propuesta de gobernanza.'
      ]
    }
  ];

  let checkedState = JSON.parse(localStorage.getItem('atu-checklist') || '{}');
  let currentPhase = 0;
  const phaseTitle = document.getElementById('phase-title');
  const phaseDesc = document.getElementById('phase-desc');
  const phaseList = document.getElementById('phase-checklist');
  const progressPill = document.getElementById('progress-pill');

  function updateProgress() {
    const total = phases.reduce((acc, p) => acc + p.items.length, 0);
    const done = Object.values(checkedState).filter(Boolean).length;
    const pct = Math.round((done / total) * 100);
    progressPill.textContent = `Progreso: ${pct}% (${done}/${total})`;
  }

  function renderPhase(idx) {
    currentPhase = idx;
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
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      renderPhase(Number(btn.dataset.phase));
    });
  });
  renderPhase(0);

  // Stakeholder Power-Interest SVG
  const stakeholders = [
    { name: 'CAR (Autoridad Ambiental)', x: 82, y: 84, color: '#2dd4bf', role: 'Alto Poder · Alto Interés (Gestionar de cerca)', detail: 'Formula el POMCA (1:25.000) y aprueba determinantes ambientales. Punto de palanca: cofinanciación técnica para transición de escala 1:2.000.' },
    { name: 'Alcaldía / Planeación', x: 86, y: 72, color: '#38bdf8', role: 'Alto Poder · Alto Interés (Actor articulador)', detail: 'Adopta el POT/PBOT/EOT y otorga licencias. Punto de palanca: priorizar presupuesto de estudios detallados e infraestructura verde.' },
    { name: 'Constructores / Gremios', x: 74, y: 58, color: '#fbbf24', role: 'Alto Poder · Interés Medio-Alto', detail: 'Impulsan la expansión formal y la densificación. Punto de palanca: cargas urbanísticas vinculadas a SUDS y vivienda asequible.' },
    { name: 'Comunidades en Zona de Amenaza', x: 24, y: 90, color: '#f87171', role: 'Bajo Poder · Muy Alto Interés (Empoderar)', detail: 'Sufren directamente inundaciones y exclusión del suelo formal. Punto de palanca: cabildos abiertos, reasentamiento concertado y sistemas de alerta comunitaria.' },
    { name: 'Consejo de Cuenca / ONG', x: 42, y: 78, color: '#a78bfa', role: 'Poder Moderado · Alto Interés', detail: 'Articulan vigilancia socioambiental y memoria hídrica. Punto de palanca: mediación participativa (Voinov & Bousquet) entre CAR y municipio.' },
    { name: 'Academia / Centros Técnicos', x: 35, y: 45, color: '#94a3b8', role: 'Poder Moderado · Interés Técnico', detail: 'Aportan modelación hidráulica, CLD y simulaciones ABM independientes para reducir asimetrías de información.' }
  ];

  const stSvg = document.getElementById('stakeholder-svg');
  const stInfo = document.getElementById('stakeholder-info');

  function renderStakeholders() {
    const isLight = root.getAttribute('data-theme') === 'light';
    const gridStroke = isLight ? 'rgba(15,28,46,0.14)' : 'rgba(148,163,184,0.22)';
    const textFill = isLight ? '#334155' : '#94a3b8';

    let html = `
      <rect x="48" y="18" width="448" height="270" fill="none" stroke="${gridStroke}" stroke-width="1"/>
      <line x1="272" y1="18" x2="272" y2="288" stroke="${gridStroke}" stroke-dasharray="4 4"/>
      <line x1="48" y1="153" x2="496" y2="153" stroke="${gridStroke}" stroke-dasharray="4 4"/>
      <text x="272" y="315" text-anchor="middle" fill="${textFill}" font-size="11" font-weight="700">PODER INSTITUCIONAL / ECONÓMICO →</text>
      <text x="18" y="153" text-anchor="middle" fill="${textFill}" font-size="11" font-weight="700" transform="rotate(-90 18 153)">INTERÉS TERRITORIAL →</text>
      <text x="58" y="34" fill="${textFill}" font-size="10">Mantener informados / Empoderar</text>
      <text x="486" y="34" text-anchor="end" fill="${textFill}" font-size="10">Actores Clave (Co-diseño)</text>
      <text x="58" y="278" fill="${textFill}" font-size="10">Monitorear</text>
      <text x="486" y="278" text-anchor="end" fill="${textFill}" font-size="10">Mantener satisfechos</text>
    `;

    stakeholders.forEach((s, idx) => {
      const cx = 48 + (s.x / 100) * 448;
      const cy = 288 - (s.y / 100) * 270;
      html += `
        <g class="st-node" data-idx="${idx}" style="cursor:pointer;">
          <circle cx="${cx}" cy="${cy}" r="14" fill="${s.color}" fill-opacity="0.22" stroke="${s.color}" stroke-width="2"/>
          <circle cx="${cx}" cy="${cy}" r="5" fill="${s.color}"/>
          <text x="${cx}" y="${cy - 18}" text-anchor="middle" fill="${isLight ? '#0f1c2e' : '#e6f0f8'}" font-size="10.5" font-weight="700">${s.name}</text>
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

  // 7. INTERACTIVE INTEGRATION MATRIX TABLE
  const matrixRows = [
    {
      sub: 'Físico-Hídrico',
      model: 'Modelos hidráulicos 1D/2D (HEC-RAS, SWMM, Iber).',
      law: 'POMCA (Decreto 1076/15) / Acotamiento de rondas hídricas.',
      scale: 'CAR regional / Cartografía 1:25.000.',
      mismatch: 'La mancha de inundación modelada para periodo de retorno de 100 años abarca barrios construidos legalmente en la década de 1990.',
      sev: 'Crítica',
      rec: 'Combinar modelación 2D de alta resolución con infraestructura verde (SUDS), parques inundables y sistemas de alerta temprana comunitaria en lugar de canalizaciones rígidas.'
    },
    {
      sub: 'Uso del Suelo y Riesgo',
      model: 'Estabilidad de taludes (GeoStudio), susceptibilidad o Autómatas Celulares.',
      law: 'POT / PBOT / EOT (Ley 388/97) y Decreto 1077/15.',
      scale: 'Secretaría de Planeación / Escala 1:5.000 o 1:2.000.',
      mismatch: 'El POMCA clasifica una zona como amenaza alta, pero el municipio carece de recursos para financiar los estudios detallados (1:2.000) requeridos para definir mitigabilidad.',
      sev: 'Crítica',
      rec: 'Establecer fondos concurrentes CAR–Municipio–Departamento para estudios 1:2.000 priorizados en bordes de expansión y habilitar suelo formal asequible.'
    },
    {
      sub: 'Movilidad e Infraestructura',
      model: 'Matrices Origen-Destino, micro/macrosimulación (VISSIM, TransCAD).',
      law: 'Plan Maestro de Movilidad / Componente Urbano del POT.',
      scale: 'Secretaría de Tránsito / Aforos viales locales.',
      mismatch: 'Las vías diseñadas según modelos de flujo vehicular no contemplaron el crecimiento de transporte informal ni el ancho efectivo de aceras para peatones.',
      sev: 'Alta',
      rec: 'Migrar de modelos centrados en vehículos a redes multimodales activas (peatón, bicicleta, transporte público y nodos del Sistema del Cuidado).'
    },
    {
      sub: 'Gobernanza y Social',
      model: 'Diagramas de Bucle Causal (CLD), Modelos Basados en Agentes (ABM) o Matrices de Actores.',
      law: 'Acuerdos Municipales de adopción del POT / Consejos de Cuenca.',
      scale: 'Talleres comunitarios / Plan de Desarrollo Municipal.',
      mismatch: 'Las normas urbanísticas se diseñaron sin participación de la comunidad local, generando rechazo social e incumplimiento sistemático de las reglas de edificación.',
      sev: 'Alta',
      rec: 'Implementar modelación participativa (Voinov & Bousquet) y mecanismos vinculantes de consulta ciudadana como los 37.909 aportes del MOT de Bogotá.'
    }
  ];

  let sortKey = null;
  let sortAsc = true;
  const tbody = document.getElementById('matrix-tbody');
  const searchInput = document.getElementById('matrix-search');
  const filterSelect = document.getElementById('matrix-filter');
  const rowDetail = document.getElementById('matrix-row-detail');

  function sevClass(s) {
    if (s === 'Crítica') return 'danger';
    if (s === 'Alta') return 'warn';
    return 'accent';
  }

  function renderMatrix() {
    const q = searchInput.value.trim().toLowerCase();
    const f = filterSelect.value;
    let rows = matrixRows.filter((r) => {
      const matchFilter = f === 'all' || r.sub === f;
      const matchQuery = !q || Object.values(r).join(' ').toLowerCase().includes(q);
      return matchFilter && matchQuery;
    });

    if (sortKey) {
      rows = [...rows].sort((a, b) => sortAsc
        ? a[sortKey].localeCompare(b[sortKey], 'es')
        : b[sortKey].localeCompare(a[sortKey], 'es'));
    }

    tbody.innerHTML = rows.map((r, i) => `
      <tr data-ridx="${i}">
        <th>${r.sub}</th>
        <td>${r.model}</td>
        <td>${r.law}</td>
        <td>${r.scale}</td>
        <td>${r.mismatch}</td>
        <td><span class="pill ${sevClass(r.sev)}">${r.sev}</span></td>
      </tr>
    `).join('');

    tbody.querySelectorAll('tr').forEach((tr) => {
      tr.addEventListener('click', () => {
        const r = rows[Number(tr.dataset.ridx)];
        rowDetail.style.display = 'block';
        rowDetail.innerHTML = `
          <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem;">
            <strong style="color:var(--accent);">Diagnóstico Sistémico · ${r.sub}</strong>
            <span class="pill ${sevClass(r.sev)}">Severidad ${r.sev}</span>
          </div>
          <p style="margin:0.5rem 0 0; color:var(--text);"><strong>Intervención sugerida:</strong> ${r.rec || 'Articular estudio detallado local con participación comunitaria y seguimiento en Consejo de Cuenca.'}</p>
        `;
      });
    });
  }

  searchInput.addEventListener('input', renderMatrix);
  filterSelect.addEventListener('change', renderMatrix);
  document.querySelectorAll('#integration-table thead th[data-sort]').forEach((th) => {
    th.addEventListener('click', () => {
      const k = th.dataset.sort;
      if (sortKey === k) sortAsc = !sortAsc;
      else { sortKey = k; sortAsc = true; }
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
      rec: 'Hallazgo registrado en campo: validar en taller participativo y modelar en el CLD local.'
    });
    addForm.reset();
    addForm.style.display = 'none';
    renderMatrix();
  });

  document.getElementById('export-csv-btn').addEventListener('click', () => {
    const header = ['Subsistema', 'Modelo Aplicado', 'Instrumento Legal', 'Fuente/Escala', 'Desacople (Mismatch)', 'Severidad'];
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
