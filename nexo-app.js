/* ==========================================================================
   nexo-app.js — Observatorio Geoespacial REAL NEXO (Bogotá · POT Decreto 555)
   Conecta directamente con window.MapaBogota + datos/bogota.json para renderizar
   mapas reales interactivos, capas GIS conmutables, KPIs calculados de la
   geometría real, tablas buscables con vuelo en mapa y exportación CSV.
   ========================================================================== */

(() => {
  const root = document.getElementById('nexo-root');
  if (!root || !window.MapaBogota) return;

  const { Mapa, load } = window.MapaBogota;
  const fmt = (n, d = 0) => Number(n).toLocaleString('es-CO', { maximumFractionDigits: d, minimumFractionDigits: d });
  const isStandalone = root.dataset.standalone === 'true';

  const LAYER_META = {
    suelo: { label: 'Suelo POT', col: '#9b8cff' },
    eep: { label: 'Estructura Ecológica', col: '#5fe0b0' },
    humedal: { label: 'Humedales', col: '#5fd4e6' },
    rios: { label: 'Ríos', col: '#5fb3ff' },
    inund: { label: 'Amenaza Inundación', col: '#ff6b5a' },
    upl: { label: 'UPL', col: '#a9bcff' },
    metro: { label: 'Red Metro', col: '#ffb547' },
    ferrea: { label: 'Red Férrea', col: '#e6ecff' },
    cable: { label: 'Cables Aéreos', col: '#ff8f7a' },
    tm: { label: 'TransMilenio', col: '#7cc4ff' },
    cuidado: { label: 'Manzanas Cuidado', col: '#ff8f7a' }
  };

  function bboxOf(feats) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    feats.forEach((f) => {
      const rings = f.g || [[[f.x, f.y]]];
      rings.forEach((r) => r.forEach(([x, y]) => {
        if (x < x0) x0 = x; if (x > x1) x1 = x;
        if (y < y0) y0 = y; if (y > y1) y1 = y;
      }));
    });
    if (!isFinite(x0)) return { cx: 17000, cy: 21000, w: 30000 };
    return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: Math.max(2200, Math.max(x1 - x0, (y1 - y0) * 1.45) * 1.25) };
  }

  let geo = null;
  let cityView = { cx: 17000, cy: 21000, w: 30000 };
  let activeMap = null;

  const initHash = location.hash.replace('#', '');
  let view = ['01', '02', '03', '04'].includes(initHash) ? initHash : 'panel';
  let activeLayers = [];
  let selectedId = null;
  let searchQ = '';

  function buildSubsystems(d) {
    const S = d.stats, C = d.capas;

    // 01: Real rivers + flood threat
    const riosTop = [...C.rios]
      .map((r, i) => ({
        id: `rio-${i}`,
        name: r.n || `Cauce ${i + 1}`,
        type: 'Río / Quebrada',
        metric: `${fmt(r.g.reduce((a, l) => a + l.reduce((s, p, k) => k ? s + Math.hypot(p[0] - l[k - 1][0], p[1] - l[k - 1][1]) : 0, 0), 0) / 1000, 1)} km`,
        status: 'Conectividad hídrica',
        view: bboxOf([r])
      }))
      .sort((a, b) => parseFloat(b.metric.replace(',', '.')) - parseFloat(a.metric.replace(',', '.')))
      .slice(0, 10);

    // 02: Real UPLs by area + soil classes
    const uplRows = [...C.upl]
      .sort((a, b) => b.area - a.area)
      .map((u, i) => ({
        id: `upl-${i}`,
        name: u.n || `UPL ${i + 1}`,
        type: 'Unidad de Planeamiento Local',
        metric: `${fmt(u.area / 1e6, 2)} km²`,
        status: 'POT Decreto 555',
        view: bboxOf([u])
      }));

    // 03: Real Metro + Cable lines
    const movRows = [
      ...C.metro.map((m, i) => ({
        id: `metro-${i}`,
        name: m.n || `Línea Metro ${i + 1}`,
        type: 'Red Metro Proyectada',
        metric: `${fmt(m.len / 1000, 1)} km`,
        status: 'Eje estructurante',
        view: bboxOf([m])
      })),
      ...C.cable.map((cb, i) => ({
        id: `cable-${i}`,
        name: cb.n || `Cable Aéreo ${i + 1}`,
        type: 'Cable Aéreo',
        metric: `${fmt(cb.g.reduce((a, l) => a + l.reduce((s, p, k) => k ? s + Math.hypot(p[0] - l[k - 1][0], p[1] - l[k - 1][1]) : 0, 0), 0) / 1000, 1)} km`,
        status: 'Integración periférica',
        view: bboxOf([cb])
      }))
    ];

    // 04: Real Manzanas del Cuidado
    const careRows = C.cuidado.map((c, i) => ({
      id: `care-${i}`,
      name: c.n || `Manzana del Cuidado ${i + 1}`,
      type: c.e || 'Proyectada',
      metric: c.l || 'Bogotá D.C.',
      status: c.e === 'Existente' ? 'En operación' : 'Proyectada POT',
      view: { cx: c.x, cy: c.y, w: 3600 }
    }));

    return {
      '01': {
        code: '01', name: 'Físico-Hídrico', domain: 'POMCA · EEP · RIESGO', badge: 'Datos reales POT',
        subtitle: 'Estructura Ecológica Principal, ríos, humedales y amenaza por inundación en Bogotá.',
        defaultLayers: ['suelo', 'eep', 'humedal', 'rios', 'inund'],
        availableLayers: ['suelo', 'eep', 'humedal', 'rios', 'inund', 'upl'],
        kpi1: { v: `${fmt(S.eep, 1)} km²`, l: 'Estructura Ecológica Principal' },
        kpi2: { v: `${fmt(S.inund, 1)} km²`, l: 'Amenaza por inundación POT' },
        kpi3: { v: `${S.humedales} · ${S.rios}`, l: 'Humedales y ríos con nombre' },
        bars: [
          { l: 'Estructura Ecológica (EEP)', v: `${fmt(S.eep, 1)} km²`, pct: Math.min(100, (S.eep / (S.urbano + S.eep)) * 100), col: '#5fe0b0' },
          { l: 'Amenaza Inundación (Cat. 1–3)', v: `${fmt(S.inund, 1)} km²`, pct: Math.min(100, (S.inund / S.eep) * 100), col: '#ff6b5a' },
          { l: 'Humedales protegidos', v: `${S.humedales} polígonos`, pct: 72, col: '#5fd4e6' }
        ],
        priority: 'Cruzar la mancha real de amenaza por inundación (categorías 1–3) con los bordes urbanos y exigir estudios 1:2.000 (Decreto 1077/15).',
        tableTitle: 'Principales ríos y cauces en el encuadre',
        cols: ['CAUCE', 'TIPO', 'LONGITUD REAL', 'LECTURA'],
        rows: riosTop,
        ref: 'Fuente real: POT Decreto 555 de 2021 (Datos Abiertos Bogotá) · OpenStreetMap.'
      },
      '02': {
        code: '02', name: 'Uso del Suelo', domain: 'POT · CLASIFICACIÓN Y UPL', badge: 'Datos reales POT',
        subtitle: 'Clasificación real del suelo urbano, expansión, estructura ecológica y 32 Unidades de Planeamiento Local (UPL).',
        defaultLayers: ['suelo', 'upl', 'eep'],
        availableLayers: ['suelo', 'upl', 'eep', 'inund', 'rios', 'cuidado'],
        kpi1: { v: `${fmt(S.urbano, 1)} km²`, l: 'Suelo urbano oficial' },
        kpi2: { v: `${fmt(S.expansion, 1)} km²`, l: 'Suelo de expansión urbana' },
        kpi3: { v: `${S.upl} UPL`, l: 'Unidades de Planeamiento Local' },
        bars: [
          { l: 'Suelo Urbano Consolidado', v: `${fmt(S.urbano, 1)} km²`, pct: Math.min(100, (S.urbano / (S.urbano + S.eep + S.expansion)) * 100), col: '#9b8cff' },
          { l: 'Estructura Ecológica Principal', v: `${fmt(S.eep, 1)} km²`, pct: Math.min(100, (S.eep / (S.urbano + S.eep + S.expansion)) * 100), col: '#5fe0b0' },
          { l: 'Suelo de Expansión Urbana', v: `${fmt(S.expansion, 1)} km²`, pct: Math.max(6, (S.expansion / (S.urbano + S.eep + S.expansion)) * 100), col: '#ffb547' }
        ],
        priority: 'Contrastar la edificabilidad por UPL con las zonas de amenaza por inundación y la proximidad a nodos de transporte y cuidado.',
        tableTitle: 'Unidades de Planeamiento Local (UPL) — Clic para volar en el mapa',
        cols: ['UPL', 'INSTRUMENTO', 'ÁREA REAL', 'MARCO'],
        rows: uplRows,
        ref: 'Fuente real: Clasificación del suelo y UPL oficiales · POT Decreto 555 de 2021.'
      },
      '03': {
        code: '03', name: 'Movilidad', domain: 'RED MULTIMODAL · POT 555', badge: 'Datos reales',
        subtitle: 'Red de metro proyectada, corredores férreos regionales, cables aéreos y troncales de TransMilenio.',
        defaultLayers: ['suelo', 'tm', 'ferrea', 'metro', 'cable'],
        availableLayers: ['suelo', 'metro', 'ferrea', 'cable', 'tm', 'upl'],
        kpi1: { v: `${fmt(S.metroKm, 1)} km`, l: `Red metro (${S.metroN} trazados)` },
        kpi2: { v: `${fmt(S.tmKm, 1)} km`, l: `Troncales TransMilenio (${S.tmN})` },
        kpi3: { v: `${fmt(S.ferreaKm, 1)} km`, l: `Red férrea · ${S.cableN} cables` },
        bars: [
          { l: 'Troncales TransMilenio', v: `${fmt(S.tmKm, 1)} km`, pct: 100, col: '#7cc4ff' },
          { l: 'Red Metro Proyectada', v: `${fmt(S.metroKm, 1)} km`, pct: Math.min(100, (S.metroKm / S.tmKm) * 100), col: '#ffb547' },
          { l: 'Corredores Férreos Regionales', v: `${fmt(S.ferreaKm, 1)} km`, pct: Math.min(100, (S.ferreaKm / S.tmKm) * 100), col: '#e6ecff' },
          { l: 'Cables Aéreos', v: `${fmt(S.cableKm, 1)} km`, pct: Math.max(8, (S.cableKm / S.tmKm) * 100), col: '#ff8f7a' }
        ],
        priority: 'Articular las nuevas líneas de metro y cables aéreos con corredores peatonales y Manzanas del Cuidado para descarbonizar los viajes.',
        tableTitle: 'Corredores de Metro y Cables Aéreos — Clic para enfocar trazado',
        cols: ['CORREDOR', 'SISTEMA', 'EXTENSIÓN REAL', 'ROL'],
        rows: movRows,
        ref: 'Fuente real: Red metro, férrea y cable (POT Decreto 555) · TransMilenio S.A.'
      },
      '04': {
        code: '04', name: 'Gobernanza', domain: 'SISTEMA DEL CUIDADO · UPL', badge: 'Datos reales POT',
        subtitle: 'Territorialización del Sistema del Cuidado y escala local (UPL) como espacio de equidad y gobernanza.',
        defaultLayers: ['suelo', 'upl', 'cuidado'],
        availableLayers: ['suelo', 'upl', 'cuidado', 'metro', 'eep'],
        kpi1: { v: `${S.cuidado}`, l: 'Manzanas del Cuidado totales' },
        kpi2: { v: `${S.cuidadoExist}`, l: 'En operación actualmente' },
        kpi3: { v: `${S.cuidado - S.cuidadoExist}`, l: 'Proyectadas corto–largo plazo' },
        bars: [
          { l: 'Manzanas Existentes', v: `${S.cuidadoExist} nodos`, pct: (S.cuidadoExist / S.cuidado) * 100, col: '#5fe0b0' },
          { l: 'Manzanas Proyectadas POT', v: `${S.cuidado - S.cuidadoExist} nodos`, pct: ((S.cuidado - S.cuidadoExist) / S.cuidado) * 100, col: '#ff8f7a' },
          { l: 'Cobertura UPL', v: `${S.upl} unidades`, pct: 94, col: '#9b8cff' }
        ],
        priority: 'Priorizar la consolidación de Manzanas del Cuidado proyectadas en UPL periféricas con mayor carga de cuidado no remunerado.',
        tableTitle: 'Manzanas del Cuidado Oficiales — Clic para ubicar en Bogotá',
        cols: ['MANZANA DEL CUIDADO', 'ESTADO', 'LOCALIDAD / UPL', 'FASE'],
        rows: careRows,
        ref: 'Fuente real: Manzanas del Cuidado oficiales · POT Decreto 555 de 2021 (37.909 aportes ciudadanos).'
      }
    };
  }

  let SUBS = null;

  function openView(nextView) {
    view = nextView;
    selectedId = null;
    searchQ = '';
    if (view !== 'panel') {
      activeLayers = [...SUBS[view].defaultLayers];
      if (isStandalone) history.replaceState(null, '', `#${view}`);
    } else if (isStandalone) {
      history.replaceState(null, '', '#panel');
    }
    render();
  }

  function mountMap(canvasEl, layers, initialView, hoverEl) {
    if (!canvasEl) return null;
    const map = new Mapa(canvasEl, {
      layers,
      view: initialView,
      onHover: (h) => {
        if (!hoverEl) return;
        hoverEl.textContent = h ? `${h.t}: ${h.n}` : 'Pasa el cursor sobre el mapa para consultar geometrías reales del POT 555';
      }
    });
    map.ready.then(() => {
      map.cur = { ...initialView };
      map.view = { ...initialView };
      map.dirty = true;
    });
    return map;
  }

  function renderPanel() {
    return `
      <div class="nx-hero-row">
        <div>
          <span class="nx-crumb mono">BOGOTÁ D.C. · POT DECRETO 555 DE 2021 · DATOS ABIERTOS</span>
          <h2>El territorio, <strong>en tiempo real.</strong></h2>
          <p>Cuatro subsistemas conectados sobre la cartografía oficial de Bogotá. Selecciona un módulo para explorar sus capas geográficas y tablas reales.</p>
        </div>
      </div>

      <div class="nx-live-overview">
        <div class="nx-map-panel">
          <div class="nx-map-top">
            <span class="mono nx-micro">VISOR GEOESPACIAL INTEGRADO · BOGOTÁ</span>
            <div class="nx-zoom-btns">
              <button type="button" class="nx-mini-btn" id="nx-z-in">+</button>
              <button type="button" class="nx-mini-btn" id="nx-z-out">−</button>
              <button type="button" class="nx-mini-btn" id="nx-z-rst">Centrar</button>
            </div>
          </div>
          <canvas id="nx-overview-canvas" class="nx-real-canvas"></canvas>
          <div class="nx-map-foot mono" id="nx-hover-out">Pasa el cursor sobre el mapa para consultar UPLs, ríos y capas del POT 555</div>
        </div>

        <div class="nx-card-stack">
          ${['01', '02', '03', '04'].map((c) => {
            const s = SUBS[c];
            return `
              <article class="nx-card" data-nav="${c}" data-preview="${c}" tabindex="0" role="button">
                <div class="nx-card-head">
                  <div><span class="nx-code mono">${s.code}</span><h3>${s.name}</h3></div>
                  <span class="nx-pill">${s.badge}</span>
                </div>
                <p class="nx-card-sub">${s.domain}</p>
                <div class="nx-card-kpis">
                  <div><b>${s.kpi1.v}</b><span>${s.kpi1.l}</span></div>
                  <div><b style="color:var(--violet);">${s.kpi2.v}</b><span>${s.kpi2.l}</span></div>
                </div>
                <div class="nx-card-foot"><span>Abrir visor ${s.name}</span><span>↗</span></div>
              </article>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderDetail(code) {
    const s = SUBS[code];
    const q = searchQ.trim().toLowerCase();
    const filtered = s.rows.filter((r) => !q || `${r.name} ${r.type} ${r.metric} ${r.status}`.toLowerCase().includes(q));

    return `
      <div class="nx-det-head">
        <div>
          <span class="nx-crumb mono">Panel / ${s.code} · ${s.domain}</span>
          <h2>${s.name}</h2>
          <p>${s.subtitle}</p>
        </div>
        <button type="button" class="nx-back-btn" data-nav="panel">← Volver al panel</button>
      </div>

      <div class="nx-tabs" role="tablist">
        ${['01', '02', '03', '04'].map((c) => `
          <button type="button" class="nx-tab ${c === code ? 'active' : ''}" data-nav="${c}" role="tab" aria-selected="${c === code}">
            <span class="mono">${c}</span> ${SUBS[c].name}
          </button>
        `).join('')}
      </div>

      <div class="nx-gis-grid">
        <div class="nx-map-panel">
          <div class="nx-map-top">
            <div class="nx-layer-chips">
              ${s.availableLayers.map((lk) => {
                const on = activeLayers.includes(lk);
                const lm = LAYER_META[lk];
                return `<button type="button" class="nx-lchip ${on ? 'on' : ''}" data-layer="${lk}" style="--lc:${lm.col};"><i></i>${lm.label}</button>`;
              }).join('')}
            </div>
            <div class="nx-zoom-btns">
              <button type="button" class="nx-mini-btn" id="nx-z-in" title="Acercar">+</button>
              <button type="button" class="nx-mini-btn" id="nx-z-out" title="Alejar">−</button>
              <button type="button" class="nx-mini-btn" id="nx-z-rst" title="Vista completa">Centrar</button>
            </div>
          </div>
          <canvas id="nx-detail-canvas" class="nx-real-canvas"></canvas>
          <div class="nx-map-foot mono" id="nx-hover-out">Pasa el cursor sobre el mapa o haz clic en una fila de la tabla para hacer zoom</div>
        </div>

        <aside class="nx-panel-box nx-kpi-col">
          <span class="mono nx-micro">INDICADORES GEOMÉTRICOS REALES</span>
          <div class="nx-kpi-big"><b>${s.kpi1.v}</b><span>${s.kpi1.l}</span></div>
          <hr class="nx-div">
          <div class="nx-kpi-big"><b style="color:var(--violet);">${s.kpi2.v}</b><span>${s.kpi2.l}</span></div>
          <hr class="nx-div">
          <div class="nx-kpi-sm"><b>${s.kpi3.v}</b><span>${s.kpi3.l}</span></div>

          <div class="nx-bars-real">
            ${s.bars.map((b) => `
              <div class="nx-br-row">
                <div class="nx-br-top"><span>${b.l}</span><b class="mono">${b.v}</b></div>
                <div class="nx-br-track"><i style="width:${Math.max(4, Math.round(b.pct))}%; background:${b.col};"></i></div>
              </div>
            `).join('')}
          </div>

          <div class="nx-priority">
            <span class="mono">PRIORIDAD DE ANÁLISIS</span>
            <p>${s.priority}</p>
          </div>
        </aside>
      </div>

      <div class="nx-panel-box nx-table-box">
        <div class="nx-box-head">
          <h3>${s.tableTitle} <span class="mono" style="color:var(--muted); font-size:12px;">(${filtered.length})</span></h3>
          <div style="display:flex; gap:10px; align-items:center; flex-wrap:wrap;">
            <input type="search" id="nx-search" class="nx-search" value="${searchQ.replace(/"/g, '&quot;')}" placeholder="Filtrar registros reales...">
            <button type="button" class="nx-mini-btn" id="nx-export-csv">Exportar CSV ↗</button>
          </div>
        </div>
        <div class="nx-tbl-scroll" style="max-height:320px; overflow-y:auto;">
          <table class="nx-table">
            <thead><tr>${s.cols.map((c) => `<th>${c}</th>`).join('')}</tr></thead>
            <tbody id="nx-tbody">
              ${filtered.map((r) => `
                <tr class="${selectedId === r.id ? 'on' : ''}" data-fly="${r.id}">
                  <td><strong>${r.name}</strong></td>
                  <td>${r.type}</td>
                  <td class="nx-hi mono">${r.metric}</td>
                  <td>${r.status}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        <p class="nx-ref">${s.ref}</p>
      </div>
    `;
  }

  function render() {
    activeMap = null;
    root.innerHTML = `
      <div class="nx-app" id="nexo-app-shell">
        <aside class="nx-rail" aria-label="Navegación NEXO">
          <button type="button" class="nx-brand-ic" data-nav="panel" title="NEXO Panel"><i></i><i></i><i></i><i></i></button>
          <button type="button" class="nx-rail-btn ${view === 'panel' ? 'active' : ''}" data-nav="panel" title="Panel general">⊞</button>
          <span class="nx-rail-sep"></span>
          ${['01', '02', '03', '04'].map((c) => `
            <button type="button" class="nx-rail-btn mono ${view === c ? 'active' : ''}" data-nav="${c}" title="${SUBS[c].name}">${c}</button>
          `).join('')}
          <span class="nx-rail-urb mono">BOG</span>
        </aside>

        <div class="nx-main">
          <header class="nx-top">
            <div class="nx-top-brand">
              <strong>NEXO</strong>
              <span class="mono">/ OBSERVATORIO URBANO · BOGOTÁ POT 555</span>
            </div>
            <div class="nx-top-right">
              <span class="nx-live-tag mono"><i></i>DATOS REALES CARGADOS</span>
              ${isStandalone ? '<a href="index.html#plataforma" class="nx-back-btn">← Volver al sitio</a>' : ''}
            </div>
          </header>

          <div class="nx-body">
            ${view === 'panel' ? renderPanel() : renderDetail(view)}
          </div>

          <footer class="nx-foot">
            <span><strong>NEXO</strong> / Inteligencia Territorial · POT Decreto 555 de 2021</span>
            <span class="mono">Geometrías reales: Datos Abiertos Bogotá · TransMilenio S.A. · OpenStreetMap</span>
          </footer>
        </div>
      </div>
    `;

    // Wire navigation
    root.querySelectorAll('[data-nav]').forEach((el) => {
      const go = () => { if (el.dataset.nav !== view) openView(el.dataset.nav); };
      el.addEventListener('click', go);
      el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    });

    const hoverOut = root.querySelector('#nx-hover-out');

    if (view === 'panel') {
      activeMap = mountMap(root.querySelector('#nx-overview-canvas'), ['suelo', 'eep', 'rios', 'metro', 'cuidado'], cityView, hoverOut);
      // Hovering a subsystem card live-switches the real Bogotá map layers!
      root.querySelectorAll('[data-preview]').forEach((card) => {
        card.addEventListener('mouseenter', () => {
          const s = SUBS[card.dataset.preview];
          if (activeMap && s) activeMap.set(s.defaultLayers, cityView);
        });
      });
    } else {
      const s = SUBS[view];
      activeMap = mountMap(root.querySelector('#nx-detail-canvas'), activeLayers, cityView, hoverOut);

      // Layer chips
      root.querySelectorAll('[data-layer]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const lk = btn.dataset.layer;
          if (activeLayers.includes(lk)) activeLayers = activeLayers.filter((x) => x !== lk);
          else activeLayers = [...activeLayers, lk];
          btn.classList.toggle('on', activeLayers.includes(lk));
          if (activeMap) activeMap.set(activeLayers);
        });
      });

      // Table row click -> fly & zoom real Bogotá map!
      const bindRows = () => {
        root.querySelectorAll('[data-fly]').forEach((tr) => {
          tr.addEventListener('click', () => {
            const row = s.rows.find((r) => r.id === tr.dataset.fly);
            if (!row || !activeMap) return;
            selectedId = row.id;
            root.querySelectorAll('[data-fly]').forEach((el) => el.classList.toggle('on', el.dataset.fly === selectedId));
            activeMap.set(activeLayers, row.view);
            if (hoverOut) hoverOut.textContent = `ENFOCADO: ${row.name} (${row.metric}) · ${row.status}`;
          });
        });
      };
      bindRows();

      // Live search without re-mounting map!
      const searchInput = root.querySelector('#nx-search');
      searchInput?.addEventListener('input', () => {
        searchQ = searchInput.value;
        const q = searchQ.trim().toLowerCase();
        const filtered = s.rows.filter((r) => !q || `${r.name} ${r.type} ${r.metric} ${r.status}`.toLowerCase().includes(q));
        const tb = root.querySelector('#nx-tbody');
        if (tb) {
          tb.innerHTML = filtered.map((r) => `
            <tr class="${selectedId === r.id ? 'on' : ''}" data-fly="${r.id}">
              <td><strong>${r.name}</strong></td>
              <td>${r.type}</td>
              <td class="nx-hi mono">${r.metric}</td>
              <td>${r.status}</td>
            </tr>
          `).join('');
          bindRows();
        }
      });

      // CSV Export
      root.querySelector('#nx-export-csv')?.addEventListener('click', () => {
        const lines = [s.cols.join(',')].concat(
          s.rows.map((r) => [r.name, r.type, r.metric, r.status].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
        );
        const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `nexo-bogota-${s.code}.csv`;
        a.click();
        URL.revokeObjectURL(a.href);
      });
    }

    // Zoom controls
    root.querySelector('#nx-z-in')?.addEventListener('click', () => {
      if (activeMap) activeMap.set(activeLayers.length ? activeLayers : ['suelo', 'eep', 'rios', 'metro'], { ...activeMap.view, w: Math.max(1800, activeMap.view.w * 0.65) });
    });
    root.querySelector('#nx-z-out')?.addEventListener('click', () => {
      if (activeMap) activeMap.set(activeLayers.length ? activeLayers : ['suelo', 'eep', 'rios', 'metro'], { ...activeMap.view, w: Math.min(48000, activeMap.view.w * 1.5) });
    });
    root.querySelector('#nx-z-rst')?.addEventListener('click', () => {
      selectedId = null;
      root.querySelectorAll('[data-fly]').forEach((el) => el.classList.remove('on'));
      if (activeMap) activeMap.set(activeLayers.length ? activeLayers : ['suelo', 'eep', 'rios', 'metro'], cityView);
    });
  }

  // Boot with real Bogotá geospatial dataset
  root.innerHTML = `<div style="margin:auto; padding:60px; font-family:'JetBrains Mono',monospace; color:#a9bcff; font-size:13px;">Cargando cartografía real de Bogotá (POT Decreto 555)...</div>`;
  load().then((d) => {
    geo = d;
    cityView = bboxOf(d.capas.suelo.filter((s) => s.k === 1));
    SUBS = buildSubsystems(d);
    if (view !== 'panel') activeLayers = [...SUBS[view].defaultLayers];
    render();
  });
})();
