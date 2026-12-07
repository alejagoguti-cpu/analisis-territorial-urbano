/* ==========================================================================
   nexo-app.js — NEXO / Observatorio Urbano · Leaflet API + Glassmorphism
   Proyecta las capas REALES de datos/bogota.json (CarMAGBOG -> WGS84) sobre
   mapa base real CartoDB Dark Matter / Esri Satélite con vuelo animado.
   ========================================================================== */

(() => {
  const root = document.getElementById('nexo-root');
  if (!root || !window.L || !window.MapaBogota) return;

  const { load } = window.MapaBogota;
  const fmt = (n, d = 0) => Number(n).toLocaleString('es-CO', { maximumFractionDigits: d, minimumFractionDigits: d });

  // Conversión exacta CarMAGBOG (datos/bogota.json) -> WGS84 [lat, lng]
  const LAT0 = 4.680486111, LON0 = -74.14659167;
  const R_LAT = 110574.3;
  const R_LON = 111319.5 * Math.cos((LAT0 * Math.PI) / 180);
  const toLL = ([px, py]) => [LAT0 + (py + 88000 - 109320.965) / R_LAT, LON0 + (px + 78000 - 92334.879) / R_LON];
  const polyBounds = (rings) => L.latLngBounds(rings.flatMap((r) => r.map(toLL)));

  const IC = {
    logo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/><path d="M11 7h4a2 2 0 0 1 2 2v4M7 11v4a2 2 0 0 0 2 2h4"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
    water: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2.7 5.6 11a7.4 7.4 0 1 0 12.8 0L12 2.7Z"/></svg>',
    layers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m12 3 9 4.5-9 4.5-9-4.5L12 3Z"/><path d="m3 12 9 4.5 9-4.5"/><path d="m3 16.5 9 4.5 9-4.5"/></svg>',
    train: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 10h14M9 14h.01M15 14h.01M8 21l2-4M16 21l-2-4"/></svg>',
    nodes: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="18" r="2.5"/><circle cx="19" cy="18" r="2.5"/><path d="M10.8 7.2 6.2 15.8M13.2 7.2l4.6 8.6M7.5 18h9"/></svg>',
    target: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>',
    search: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    panel: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M15 4v16"/></svg>',
    back: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>'
  };

  const LAYER_META = {
    suelo: { label: 'Suelo POT', col: '#d4f25c' },
    eep: { label: 'Estructura Ecológica', col: '#5fd4b0' },
    humedal: { label: 'Humedales', col: '#7fe3c4' },
    rios: { label: 'Red Hídrica', col: '#7fe3c4' },
    inund: { label: 'Amenaza Inundación', col: '#ff6b5a' },
    upl: { label: '32 UPL', col: '#dfe8e2' },
    metro: { label: 'Red Metro', col: '#d4f25c' },
    tm: { label: 'TransMilenio', col: '#e8f0ea' },
    ferrea: { label: 'Red Férrea', col: '#ffb547' },
    cable: { label: 'Cables Aéreos', col: '#ffd166' },
    cuidado: { label: 'Manzanas Cuidado', col: '#ff8f7a' }
  };

  let map = null, basemaps = {}, layerGroups = {}, highlightGroup = null, SUBS = null;
  let activeBasemap = 'sat';
  const initHash = location.hash.replace('#', '');
  let view = ['01', '02', '03', '04'].includes(initHash) ? initHash : 'panel';
  let activeLayers = [];
  let selectedId = null;
  let searchQ = '';

  function buildShell() {
    root.innerHTML = `
      <div id="nx-leaflet"></div>

      <header class="nx-top glass-panel">
        <div class="nx-top-left">
          <button type="button" class="nx-logo" data-nav="panel">${IC.logo}<span>NEXO</span></button>
          <span class="nx-vsep"></span>
          <span class="nx-loc">Observatorio Urbano · Bogotá POT 555</span>
        </div>
        <nav class="nx-top-nav" aria-label="Subsistemas">
          <button type="button" data-nav="panel">Panel</button>
          <button type="button" data-nav="01">01 Hídrico</button>
          <button type="button" data-nav="02">02 Suelo</button>
          <button type="button" data-nav="03">03 Movilidad</button>
          <button type="button" data-nav="04">04 Gobernanza</button>
          <a href="index.html#plataforma">← Landing</a>
        </nav>
        <div class="nx-top-right">
          <button type="button" class="nx-ic-btn" id="nx-toggle-insp" title="Mostrar / ocultar inspector">${IC.panel}</button>
          <a href="index.html#plataforma" class="nx-ic-btn" title="Volver a la landing">${IC.back}</a>
          <span class="nx-avatar" title="POT Bogotá · Decreto 555">AG</span>
        </div>
      </header>

      <aside class="nx-rail glass-panel" aria-label="Accesos rápidos">
        <button type="button" class="nx-rbtn" data-nav="panel" title="Panel de subsistemas">${IC.home}</button>
        <button type="button" class="nx-rbtn" data-nav="01" title="01 Físico-Hídrico">${IC.water}</button>
        <button type="button" class="nx-rbtn" data-nav="02" title="02 Uso del Suelo">${IC.layers}</button>
        <button type="button" class="nx-rbtn" data-nav="03" title="03 Movilidad">${IC.train}</button>
        <button type="button" class="nx-rbtn" data-nav="04" title="04 Gobernanza">${IC.nodes}</button>
      </aside>

      <section class="nx-panel-overlay" id="nx-panel-overlay" aria-label="Panel de cuatro subsistemas"></section>

      <div class="nx-layers-float glass-panel" id="nx-layers-float">
        <button type="button" class="nx-lf-head" id="nx-lf-toggle">
          <span>${IC.layers} <em id="nx-lf-title" style="font-style:normal;">Capas</em></span>
          <span>▾</span>
        </button>
        <div class="nx-lf-list" id="nx-lf-list"></div>
        <div class="nx-bm-row">
          <button type="button" class="nx-bm-btn" data-bm="dark">Oscuro</button>
          <button type="button" class="nx-bm-btn on" data-bm="sat">Satélite</button>
        </div>
      </div>

      <div class="nx-bottom-dock glass-panel" id="nx-bottom-dock"></div>

      <aside class="nx-inspector glass-panel" aria-label="Inspector del subsistema">
        <div class="nx-insp-banner" id="nx-insp-banner"></div>
        <div class="nx-insp-body" id="nx-insp-body"></div>
      </aside>
    `;

    root.querySelectorAll('[data-nav]').forEach((b) => b.addEventListener('click', () => setView(b.dataset.nav)));
    root.querySelector('#nx-lf-toggle').addEventListener('click', () => root.querySelector('#nx-layers-float').classList.toggle('collapsed'));
    root.querySelector('#nx-toggle-insp').addEventListener('click', () => document.body.classList.toggle('insp-closed'));

    const setBasemap = (next) => {
      if (next === activeBasemap || !map) return;
      map.removeLayer(basemaps[activeBasemap]);
      basemaps[next].addTo(map);
      activeBasemap = next;
      document.body.classList.toggle('bm-dark', next === 'dark');
      document.body.classList.toggle('bm-sat', next === 'sat');
      root.querySelectorAll('[data-bm]').forEach((b) => b.classList.toggle('on', b.dataset.bm === next));
    };
    root.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-bm]');
      if (btn) setBasemap(btn.dataset.bm);
    });
  }

  function buildLeafletLayers(d) {
    const C = d.capas;
    const renderer = L.canvas({ padding: 0.5 });

    const gSuelo = L.layerGroup();
    C.suelo.forEach((s) => {
      const col = s.k === 1 ? '#d4f25c' : s.k === 2 ? '#ffb547' : '#5fd4b0';
      s.g.forEach((r) => L.polygon(r.map(toLL), { renderer, color: col, weight: 0.9, opacity: 0.5, fillColor: col, fillOpacity: s.k === 2 ? 0.26 : 0.1 }).addTo(gSuelo));
    });

    const gEep = L.layerGroup();
    C.eep.forEach((f) => f.g.forEach((r) => L.polygon(r.map(toLL), { renderer, color: '#5fd4b0', weight: 1, opacity: 0.68, fillColor: '#5fd4b0', fillOpacity: 0.24 }).addTo(gEep)));

    const gHum = L.layerGroup();
    C.humedal.forEach((f) => f.g.forEach((r) => {
      const p = L.polygon(r.map(toLL), { renderer, color: '#7fe3c4', weight: 1.5, fillColor: '#7fe3c4', fillOpacity: 0.48 }).addTo(gHum);
      if (f.n) p.bindTooltip(`Humedal · ${f.n}`, { className: 'nx-tip', sticky: true });
    }));

    const gRios = L.layerGroup();
    C.rios.forEach((f) => f.g.forEach((l) => {
      const pl = L.polyline(l.map(toLL), { renderer, color: '#7fe3c4', weight: 2.2, opacity: 0.9 }).addTo(gRios);
      if (f.n) pl.bindTooltip(`Río · ${f.n}`, { className: 'nx-tip', sticky: true });
    }));

    const gInund = L.layerGroup();
    const inCol = ['', '#ffd166', '#fb923c', '#ff6b5a'];
    C.inund.forEach((f) => f.g.forEach((r) => L.polygon(r.map(toLL), { renderer, color: inCol[f.k] || '#ff6b5a', weight: 0.9, fillColor: inCol[f.k] || '#ff6b5a', fillOpacity: 0.44 }).addTo(gInund)));

    const gUpl = L.layerGroup();
    C.upl.forEach((u) => u.g.forEach((r) => {
      const p = L.polygon(r.map(toLL), { renderer, color: 'rgba(203, 213, 225, 0.52)', weight: 1.1, fillOpacity: 0.03 }).addTo(gUpl);
      if (u.n) p.bindTooltip(`UPL · ${u.n} (${fmt(u.area / 1e6, 1)} km²)`, { className: 'nx-tip', sticky: true });
    }));

    const gMetro = L.layerGroup();
    C.metro.forEach((m) => m.g.forEach((l) => {
      const pl = L.polyline(l.map(toLL), { renderer, color: m.col || '#d4f25c', weight: 3.5, opacity: 0.96 }).addTo(gMetro);
      if (m.n) pl.bindTooltip(`${m.n} (${fmt(m.len / 1000, 1)} km)`, { className: 'nx-tip', sticky: true });
    }));

    const gTm = L.layerGroup();
    C.tm.forEach((t) => t.g.forEach((l) => L.polyline(l.map(toLL), { renderer, color: '#e8f0ea', weight: 1.6, opacity: 0.58 }).addTo(gTm)));

    const gFerrea = L.layerGroup();
    C.ferrea.forEach((f) => f.g.forEach((l) => L.polyline(l.map(toLL), { renderer, color: '#ffb547', weight: 2.6, dashArray: '6 5', opacity: 0.92 }).addTo(gFerrea)));

    const gCable = L.layerGroup();
    C.cable.forEach((c) => c.g.forEach((l) => {
      const pl = L.polyline(l.map(toLL), { renderer, color: '#ffd166', weight: 3, opacity: 0.95 }).addTo(gCable);
      if (c.n) pl.bindTooltip(`Cable · ${c.n}`, { className: 'nx-tip', sticky: true });
    }));

    const gCuidado = L.layerGroup();
    C.cuidado.forEach((c) => {
      const mk = L.circleMarker(toLL([c.x, c.y]), { renderer, radius: 6, color: '#fff', weight: 1.5, fillColor: '#ff8f7a', fillOpacity: 0.92 }).addTo(gCuidado);
      mk.bindTooltip(`Manzana del Cuidado · ${c.n} (${c.e || 'POT'})`, { className: 'nx-tip' });
    });

    layerGroups = { suelo: gSuelo, eep: gEep, humedal: gHum, rios: gRios, inund: gInund, upl: gUpl, metro: gMetro, tm: gTm, ferrea: gFerrea, cable: gCable, cuidado: gCuidado };
  }

  function highlightRow(row) {
    if (!highlightGroup || !map) return;
    highlightGroup.clearLayers();
    if (!row) return;
    const col = row.col || '#74b9ff';

    if (row.point) {
      // Triple glowing beacon for point features (Manzanas del Cuidado)
      L.circleMarker(row.point, { radius: 22, color: col, weight: 0, fillColor: col, fillOpacity: 0.22 }).addTo(highlightGroup);
      L.circleMarker(row.point, { radius: 13, color: col, weight: 2, fillColor: col, fillOpacity: 0.38 }).addTo(highlightGroup);
      L.circleMarker(row.point, { radius: 6, color: '#ffffff', weight: 2.5, fillColor: col, fillOpacity: 1 })
        .bindTooltip(`${row.name} · ${row.metric}`, { className: 'nx-tip', permanent: true, direction: 'top', offset: [0, -10] })
        .addTo(highlightGroup);
    } else if (row.geomType === 'poly' && row.geom) {
      // Glowing polygon halo for UPLs
      row.geom.forEach((r) => {
        const pts = r.map(toLL);
        L.polygon(pts, { color: col, weight: 8, opacity: 0.25, fillColor: col, fillOpacity: 0.22 }).addTo(highlightGroup);
        L.polygon(pts, { color: '#ffffff', weight: 2.2, opacity: 0.95, fillOpacity: 0 }).addTo(highlightGroup);
      });
    } else if (row.geom) {
      // Triple neon line glow for Metro lines, Cables & Rivers
      row.geom.forEach((l) => {
        const pts = l.map(toLL);
        L.polyline(pts, { color: col, weight: 14, opacity: 0.25, lineCap: 'round' }).addTo(highlightGroup);
        L.polyline(pts, { color: col, weight: 7, opacity: 0.6, lineCap: 'round' }).addTo(highlightGroup);
        L.polyline(pts, { color: '#ffffff', weight: 2.8, opacity: 1, lineCap: 'round' }).addTo(highlightGroup);
      });
    }
  }

  function applyLayersToMap() {
    Object.entries(layerGroups).forEach(([k, grp]) => {
      if (activeLayers.includes(k)) { if (!map.hasLayer(grp)) grp.addTo(map); }
      else { if (map.hasLayer(grp)) map.removeLayer(grp); }
    });
  }

  function buildSubs(d) {
    const S = d.stats, C = d.capas;
    const lineKm = (f) => f.g.reduce((a, l) => a + l.reduce((s, p, k) => k ? s + Math.hypot(p[0] - l[k - 1][0], p[1] - l[k - 1][1]) : 0, 0), 0) / 1000;

    return {
      '01': {
        code: '01', name: 'Físico-Hídrico', accent: '#5fd4b0', icon: IC.water, layersTitle: 'Capas hídricas',
        subtitle: 'Estructura Ecológica Principal, ríos, humedales y amenaza por inundación.',
        defaultLayers: ['eep', 'humedal', 'rios', 'inund'],
        availableLayers: ['eep', 'humedal', 'rios', 'inund', 'suelo', 'upl'],
        kpis: [
          { v: `${fmt(S.eep, 1)} km²`, l: 'EEP oficial', c: '#5fd4b0' },
          { v: `${fmt(S.inund, 1)} km²`, l: 'Amenaza', c: '#ff6b5a' },
          { v: `${S.humedales} · ${S.rios}`, l: 'Hum. / Ríos', c: '#7fe3c4' }
        ],
        bars: [
          { l: 'Estructura Ecológica', v: `${fmt(S.eep, 1)} km²`, pct: 100, col: '#5fd4b0' },
          { l: 'Amenaza Inundación', v: `${fmt(S.inund, 1)} km²`, pct: Math.min(100, (S.inund / S.eep) * 100), col: '#ff6b5a' },
          { l: 'Humedales POT', v: `${S.humedales} hum.`, pct: 64, col: '#7fe3c4' }
        ],
        priority: 'Cruzar la mancha real de amenaza por inundación con bordes urbanos y exigir estudios 1:2.000 (Decreto 1077/15).',
        rows: [...C.rios]
          .map((r, i) => ({ id: `r-${i}`, name: r.n || `Cauce ${i + 1}`, sub: 'Red Hídrica POT 555', metric: `${fmt(lineKm(r), 1)} km`, bounds: polyBounds(r.g), geom: r.g, geomType: 'line', col: '#7fe3c4' }))
          .sort((a, b) => parseFloat(b.metric.replace(',', '.')) - parseFloat(a.metric.replace(',', '.')))
          .slice(0, 14)
      },
      '02': {
        code: '02', name: 'Uso del Suelo', accent: '#ffb547', icon: IC.layers, layersTitle: 'Capas de suelo',
        subtitle: 'Clasificación real del suelo urbano, expansión y 32 Unidades de Planeamiento Local.',
        defaultLayers: ['suelo', 'upl', 'eep'],
        availableLayers: ['suelo', 'upl', 'eep', 'inund', 'rios', 'cuidado'],
        kpis: [
          { v: `${fmt(S.urbano, 1)} km²`, l: 'Urbano', c: '#d4f25c' },
          { v: `${fmt(S.expansion, 1)} km²`, l: 'Expansión', c: '#ffb547' },
          { v: `${S.upl} UPL`, l: 'Unidades', c: '#5fd4b0' }
        ],
        bars: [
          { l: 'Estructura Ecológica', v: `${fmt(S.eep, 1)} km²`, pct: 100, col: '#5fd4b0' },
          { l: 'Suelo Urbano', v: `${fmt(S.urbano, 1)} km²`, pct: (S.urbano / S.eep) * 100, col: '#d4f25c' },
          { l: 'Suelo Expansión', v: `${fmt(S.expansion, 1)} km²`, pct: Math.max(10, (S.expansion / S.eep) * 100), col: '#ffb547' }
        ],
        priority: 'Contrastar densidad por UPL con zonas de amenaza por inundación y proximidad a transporte y cuidado.',
        rows: [...C.upl]
          .sort((a, b) => b.area - a.area)
          .map((u, i) => ({ id: `u-${i}`, name: u.n || `UPL ${i + 1}`, sub: 'Unidad de Planeamiento Local', metric: `${fmt(u.area / 1e6, 2)} km²`, bounds: polyBounds(u.g), geom: u.g, geomType: 'poly', col: '#ffb547' }))
      },
      '03': {
        code: '03', name: 'Movilidad', accent: '#d4f25c', icon: IC.train, layersTitle: 'Capas de movilidad',
        subtitle: 'Red metro proyectada, corredores férreos, cables aéreos y troncales TransMilenio.',
        defaultLayers: ['metro', 'tm', 'ferrea', 'cable'],
        availableLayers: ['metro', 'tm', 'ferrea', 'cable', 'suelo', 'upl'],
        kpis: [
          { v: `${fmt(S.metroKm, 1)} km`, l: `Metro (${S.metroN})`, c: '#d4f25c' },
          { v: `${fmt(S.tmKm, 1)} km`, l: 'TransMilenio', c: '#e8f0ea' },
          { v: `${fmt(S.ferreaKm, 1)} km`, l: `Férrea (${S.cableN} cab.)`, c: '#ffb547' }
        ],
        bars: [
          { l: 'Troncales TransMilenio', v: `${fmt(S.tmKm, 1)} km`, pct: 100, col: '#e8f0ea' },
          { l: 'Red Metro Proyectada', v: `${fmt(S.metroKm, 1)} km`, pct: (S.metroKm / S.tmKm) * 100, col: '#d4f25c' },
          { l: 'Red Férrea Regional', v: `${fmt(S.ferreaKm, 1)} km`, pct: (S.ferreaKm / S.tmKm) * 100, col: '#cfe9e4' },
          { l: 'Cables Aéreos', v: `${fmt(S.cableKm, 1)} km`, pct: Math.max(12, (S.cableKm / S.tmKm) * 100), col: '#ffb547' }
        ],
        priority: 'Integrar corredores férreos y cables con movilidad activa para reducir tiempos en bordes periféricos.',
        rows: [
          ...C.metro.map((m, i) => ({ id: `m-${i}`, name: m.n || `Línea Metro ${i + 1}`, sub: 'Red Metro Proyectada', metric: `${fmt(m.len / 1000, 1)} km`, bounds: polyBounds(m.g), geom: m.g, geomType: 'line', col: m.col || '#d4f25c' })),
          ...C.cable.map((cb, i) => ({ id: `c-${i}`, name: cb.n || `Cable Aéreo ${i + 1}`, sub: 'Cable Aéreo POT 555', metric: `${fmt(lineKm(cb), 1)} km`, bounds: polyBounds(cb.g), geom: cb.g, geomType: 'line', col: '#ffd166' }))
        ]
      },
      '04': {
        code: '04', name: 'Gobernanza', accent: '#ff8f7a', icon: IC.nodes, layersTitle: 'Capas de gobernanza',
        subtitle: 'Manzanas del Cuidado existentes y proyectadas articuladas con 32 UPL.',
        defaultLayers: ['upl', 'cuidado', 'eep'],
        availableLayers: ['upl', 'cuidado', 'metro', 'eep', 'suelo'],
        kpis: [
          { v: `${S.cuidado}`, l: 'Manzanas', c: '#ff8f7a' },
          { v: `${S.cuidadoExist}`, l: 'Activas', c: '#5fd4b0' },
          { v: `${S.cuidado - S.cuidadoExist}`, l: 'Proyectadas', c: '#d4f25c' }
        ],
        bars: [
          { l: 'Manzanas Existentes', v: `${S.cuidadoExist} nodos`, pct: (S.cuidadoExist / S.cuidado) * 100, col: '#5fd4b0' },
          { l: 'Proyectadas POT 555', v: `${S.cuidado - S.cuidadoExist} nodos`, pct: ((S.cuidado - S.cuidadoExist) / S.cuidado) * 100, col: '#ff8f7a' },
          { l: 'Cobertura UPL', v: `${S.upl} UPL`, pct: 95, col: '#d4f25c' }
        ],
        priority: 'Priorizar Manzanas del Cuidado proyectadas en UPL periféricas con mayor brecha de accesibilidad.',
        rows: C.cuidado.map((c, i) => ({
          id: `k-${i}`, name: c.n || `Manzana ${i + 1}`,
          sub: `${c.e || 'Proyectada'} · ${c.l || 'Bogotá D.C.'}`,
          metric: c.e === 'Existente' ? 'Activa' : 'POT 555',
          point: toLL([c.x, c.y]), col: '#ff8f7a'
        }))
      }
    };
  }

  function syncLayersUI() {
    const s = SUBS[view];
    document.getElementById('nx-lf-title').textContent = s.layersTitle;

    const lfList = document.getElementById('nx-lf-list');
    lfList.innerHTML = s.availableLayers.map((lk) => {
      const on = activeLayers.includes(lk);
      const lm = LAYER_META[lk];
      return `
        <label class="nx-lf-item">
          <input type="checkbox" data-layer="${lk}" ${on ? 'checked' : ''}>
          <span class="nx-lf-swatch" style="background:${lm.col};"></span>
          <span>${lm.label}</span>
        </label>
      `;
    }).join('');

    const dock = document.getElementById('nx-bottom-dock');
    dock.innerHTML = `
      ${s.availableLayers.map((lk) => {
        const on = activeLayers.includes(lk);
        const lm = LAYER_META[lk];
        return `<button type="button" class="nx-pill ${on ? 'on' : ''}" data-layer="${lk}" style="--lc:${lm.col};"><i></i>${lm.label}</button>`;
      }).join('')}
      <span class="nx-zsep"></span>
      <button type="button" class="nx-zbtn" id="nx-zin" title="Acercar">+</button>
      <button type="button" class="nx-zbtn" id="nx-zout" title="Alejar">−</button>
      <button type="button" class="nx-zbtn" id="nx-zrst" title="Centrar Bogotá">◎</button>
    `;

    const toggle = (lk) => {
      activeLayers = activeLayers.includes(lk) ? activeLayers.filter((x) => x !== lk) : [...activeLayers, lk];
      applyLayersToMap();
      syncLayersUI();
    };

    lfList.querySelectorAll('[data-layer]').forEach((cb) => cb.addEventListener('change', () => toggle(cb.dataset.layer)));
    dock.querySelectorAll('[data-layer]').forEach((btn) => btn.addEventListener('click', () => toggle(btn.dataset.layer)));
    dock.querySelector('#nx-zin').addEventListener('click', () => map?.zoomIn());
    dock.querySelector('#nx-zout').addEventListener('click', () => map?.zoomOut());
    dock.querySelector('#nx-zrst').addEventListener('click', () => {
      selectedId = null;
      highlightRow(null);
      document.querySelectorAll('.nx-item').forEach((x) => x.classList.remove('on'));
      map?.flyToBounds([[4.47, -74.22], [4.83, -74.0]], { paddingTopLeft: [340, 90], paddingBottomRight: [Math.min(420, innerWidth * 0.3), 90], duration: 0.8 });
    });
  }

  function renderInspector() {
    const s = SUBS[view];
    document.documentElement.style.setProperty('--accent', s.accent || '#d4f25c');
    root.querySelectorAll('[data-nav]').forEach((b) => b.classList.toggle('active', b.dataset.nav === view));

    document.getElementById('nx-insp-banner').innerHTML = `
      <div class="nx-insp-ic">${s.icon}</div>
      <div><h2>${s.name}</h2><p>${s.subtitle}</p></div>
    `;

    const drawList = () => {
      const q = searchQ.trim().toLowerCase();
      const rows = s.rows.filter((r) => !q || `${r.name} ${r.sub} ${r.metric}`.toLowerCase().includes(q));
      const list = document.getElementById('nx-list');
      if (!list) return;
      list.innerHTML = rows.map((r) => `
        <div class="nx-item ${selectedId === r.id ? 'on' : ''}" data-fly="${r.id}">
          <div class="nx-item-l">
            <span class="nx-item-ic">${s.icon}</span>
            <div style="min-width:0;"><strong>${r.name}</strong><small>${r.sub}</small></div>
          </div>
          <span class="nx-item-r mono">${r.metric} <span>›</span></span>
        </div>
      `).join('');

      list.querySelectorAll('[data-fly]').forEach((el) => {
        el.addEventListener('click', () => {
          const row = s.rows.find((r) => r.id === el.dataset.fly);
          if (!row || !map) return;
          selectedId = row.id;
          list.querySelectorAll('[data-fly]').forEach((x) => x.classList.toggle('on', x.dataset.fly === selectedId));
          highlightRow(row);
          if (row.point) map.flyTo(row.point, 14.5, { duration: 0.9 });
          else if (row.bounds) map.flyToBounds(row.bounds, { paddingTopLeft: [320, 90], paddingBottomRight: [420, 80], maxZoom: 14, duration: 0.9 });
        });
      });
    };

    document.getElementById('nx-insp-body').innerHTML = `
      <div class="nx-kpis">
        ${s.kpis.map((k) => `<div class="nx-kpi"><b>${k.v}</b><span><i style="--kc:${k.c};"></i>${k.l}</span></div>`).join('')}
      </div>
      <div class="nx-bars">
        ${s.bars.map((b) => `
          <div class="nx-bar-row">
            <span class="lbl">${b.l}</span>
            <div class="nx-bar-track"><i style="width:${Math.max(6, Math.round(b.pct))}%; background:${b.col};"></i></div>
            <span class="val mono">${b.v}</span>
          </div>
        `).join('')}
      </div>
      <div class="nx-prio-box">
        <div class="nx-prio-ic">${IC.target}</div>
        <div><small class="mono">PRIORIDAD DE ANÁLISIS</small><p>${s.priority}</p></div>
      </div>
      <div class="nx-search-row">
        <div class="nx-search-wrap">${IC.search}<input type="search" id="nx-search" value="${searchQ.replace(/"/g, '&quot;')}" placeholder="Buscar y volar en mapa..."></div>
        <button type="button" class="nx-csv-btn" id="nx-csv">CSV ⬇</button>
      </div>
      <div class="nx-list" id="nx-list"></div>
    `;

    drawList();
    document.getElementById('nx-search').addEventListener('input', (e) => { searchQ = e.target.value; drawList(); });
    document.getElementById('nx-csv').addEventListener('click', () => {
      const lines = ['Elemento,Categoria,Metrica'].concat(s.rows.map((r) => [r.name, r.sub, r.metric].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')));
      const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `nexo-bogota-${s.code}.csv`;
      a.click();
      URL.revokeObjectURL(a.href);
    });
  }

  function renderPanelGrid() {
    const ov = document.getElementById('nx-panel-overlay');
    if (!ov || !SUBS) return;
    const badges = { '01': 'Seguimiento · POMCA', '02': 'Planificación · POT', '03': 'Red Multimodal', '04': 'Sistema del Cuidado' };
    const ctas = { '01': 'Explorar cuencas', '02': 'Explorar usos del suelo', '03': 'Explorar movilidad', '04': 'Explorar gobernanza' };

    ov.innerHTML = `
      <aside class="nx-home">
        <div class="nx-home-hero">
          <span class="nx-home-k"><i class="nx-live-dot"></i>Observatorio geoespacial · Bogotá D.C.</span>
          <h1>El territorio, <strong>conectado</strong></h1>
          <p>Cuatro subsistemas reales del POT (Decreto 555 de 2021) sobre el mapa de Bogotá. Pasa el cursor por un subsistema para ver sus capas; haz clic para abrir el visor.</p>
        </div>
        <div class="nx-home-list">
          ${['01', '02', '03', '04'].map((c) => {
            const s = SUBS[c];
            return `
              <button type="button" class="nx-hcard" data-open="${c}" style="--card-accent:${s.accent};">
                <span class="nx-hcard-ic">${s.icon}</span>
                <span class="nx-hcard-main">
                  <span class="nx-hcard-k">${s.code} · ${badges[c]}</span>
                  <b>${s.name}</b>
                  <span class="nx-hcard-d">${s.subtitle}</span>
                  <span class="nx-hcard-kpis">
                    <span><em>${s.kpis[0].v}</em>${s.kpis[0].l}</span>
                    <span><em class="hi">${s.kpis[1].v}</em>${s.kpis[1].l}</span>
                  </span>
                </span>
                <span class="nx-hcard-go" aria-hidden="true">→</span>
              </button>`;
          }).join('')}
        </div>
        <div class="nx-home-foot">
          <div class="nx-panel-bm" role="group" aria-label="Mapa base">
            <button type="button" class="${activeBasemap === 'sat' ? 'on' : ''}" data-bm="sat">Satélite</button>
            <button type="button" class="${activeBasemap === 'dark' ? 'on' : ''}" data-bm="dark">Oscuro</button>
          </div>
          <span>11 capas oficiales · ${SUBS['02'].kpis[2].v}</span>
        </div>
      </aside>
      <div class="nx-home-tag" id="nx-home-tag">Vista general · suelo, UPL y Estructura Ecológica</div>
    `;

    ov.querySelectorAll('[data-open]').forEach((card) => {
      card.addEventListener('mouseenter', () => {
        const tg = document.getElementById('nx-home-tag'); if (tg) tg.innerHTML = '<b>' + SUBS[card.dataset.open].name + '</b> · ' + SUBS[card.dataset.open].defaultLayers.map((l) => LAYER_META[l].label).join(' · ');
        activeLayers = [...SUBS[card.dataset.open].defaultLayers];
        applyLayersToMap();
      });
      card.addEventListener('click', () => setView(card.dataset.open));
    });
  }

  function setView(next) {
    if (next !== 'panel' && !SUBS[next]) return;
    view = next;
    selectedId = null;
    searchQ = '';
    highlightRow(null);
    document.body.classList.toggle('is-panel', view === 'panel');
    root.querySelectorAll('[data-nav]').forEach((b) => b.classList.toggle('active', b.dataset.nav === view));
    history.replaceState(null, '', view === 'panel' ? '#panel' : `#${view}`);

    if (view === 'panel') {
      activeLayers = ['suelo', 'upl', 'eep'];
      applyLayersToMap();
      map?.flyToBounds([[4.47, -74.22], [4.83, -74.0]], { paddingTopLeft: [Math.min(560, innerWidth * 0.42), 90], paddingBottomRight: [40, 40], duration: 0.8 });
      return;
    }

    activeLayers = [...SUBS[view].defaultLayers];
    applyLayersToMap();
    syncLayersUI();
    renderInspector();
  }

  buildShell();

  // Inicializar Leaflet con API real de mapas base (CartoDB Dark Matter + Esri Satellite)
  map = L.map('nx-leaflet', {
    center: [4.648, -74.085],
    zoom: 11.4,
    zoomSnap: 0.2,
    zoomControl: false
  });

  basemaps = {
    dark: L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors · POT Bogotá Decreto 555'
    }),
    sat: L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 19, maxNativeZoom: 18,
      attribution: 'Imagen satelital: Esri, Maxar, Earthstar Geographics · POT Bogotá Decreto 555'
    })
  };
  document.body.classList.add('bm-sat');
  basemaps.sat.addTo(map);
  highlightGroup = L.layerGroup().addTo(map);

  load().then((d) => {
    SUBS = buildSubs(d);
    buildLeafletLayers(d);
    renderPanelGrid();
    setView(view);
  });
})();
