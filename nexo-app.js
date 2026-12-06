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
    suelo: { label: 'Suelo POT', col: '#74b9ff' },
    eep: { label: 'Estructura Ecológica', col: '#38d9a9' },
    humedal: { label: 'Humedales', col: '#22d3ee' },
    rios: { label: 'Red Hídrica', col: '#60a5fa' },
    inund: { label: 'Amenaza Inundación', col: '#ff6b5a' },
    upl: { label: '32 UPL', col: '#cbd5e1' },
    metro: { label: 'Red Metro', col: '#74b9ff' },
    tm: { label: 'TransMilenio', col: '#93c5fd' },
    ferrea: { label: 'Red Férrea', col: '#f59e0b' },
    cable: { label: 'Cables Aéreos', col: '#fbbf24' },
    cuidado: { label: 'Manzanas Cuidado', col: '#ff8f7a' }
  };

  let map = null, basemaps = {}, layerGroups = {}, SUBS = null;
  let activeBasemap = 'dark';
  const initHash = location.hash.replace('#', '');
  let view = ['01', '02', '03', '04'].includes(initHash) ? initHash : '03';
  let activeLayers = [];
  let selectedId = null;
  let searchQ = '';

  function buildShell() {
    root.innerHTML = `
      <div id="nx-leaflet"></div>

      <header class="nx-top glass-panel">
        <div class="nx-top-left">
          <button type="button" class="nx-logo" data-nav="03">${IC.logo}<span>NEXO</span></button>
          <span class="nx-vsep"></span>
          <span class="nx-loc">Observatorio Urbano · Bogotá POT 555</span>
        </div>
        <nav class="nx-top-nav" aria-label="Subsistemas">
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
        <a href="index.html#plataforma" class="nx-rbtn" title="Volver a la landing">${IC.home}</a>
        <button type="button" class="nx-rbtn" data-nav="01" title="01 Físico-Hídrico">${IC.water}</button>
        <button type="button" class="nx-rbtn" data-nav="02" title="02 Uso del Suelo">${IC.layers}</button>
        <button type="button" class="nx-rbtn" data-nav="03" title="03 Movilidad">${IC.train}</button>
        <button type="button" class="nx-rbtn" data-nav="04" title="04 Gobernanza">${IC.nodes}</button>
      </aside>

      <div class="nx-layers-float glass-panel" id="nx-layers-float">
        <button type="button" class="nx-lf-head" id="nx-lf-toggle">
          <span>${IC.layers} <em id="nx-lf-title" style="font-style:normal;">Capas</em></span>
          <span>▾</span>
        </button>
        <div class="nx-lf-list" id="nx-lf-list"></div>
        <div class="nx-bm-row">
          <button type="button" class="nx-bm-btn on" data-bm="dark">Oscuro</button>
          <button type="button" class="nx-bm-btn" data-bm="sat">Satélite</button>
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

    root.querySelectorAll('[data-bm]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = btn.dataset.bm;
        if (next === activeBasemap || !map) return;
        map.removeLayer(basemaps[activeBasemap]);
        basemaps[next].addTo(map);
        activeBasemap = next;
        root.querySelectorAll('[data-bm]').forEach((b) => b.classList.toggle('on', b.dataset.bm === next));
      });
    });
  }

  function buildLeafletLayers(d) {
    const C = d.capas;
    const renderer = L.canvas({ padding: 0.5 });

    const gSuelo = L.layerGroup();
    C.suelo.forEach((s) => {
      const col = s.k === 1 ? '#74b9ff' : s.k === 2 ? '#f59e0b' : '#38d9a9';
      s.g.forEach((r) => L.polygon(r.map(toLL), { renderer, color: col, weight: 0.8, opacity: 0.45, fillColor: col, fillOpacity: s.k === 2 ? 0.25 : 0.08 }).addTo(gSuelo));
    });

    const gEep = L.layerGroup();
    C.eep.forEach((f) => f.g.forEach((r) => L.polygon(r.map(toLL), { renderer, color: '#38d9a9', weight: 1, opacity: 0.65, fillColor: '#38d9a9', fillOpacity: 0.24 }).addTo(gEep)));

    const gHum = L.layerGroup();
    C.humedal.forEach((f) => f.g.forEach((r) => {
      const p = L.polygon(r.map(toLL), { renderer, color: '#22d3ee', weight: 1.4, fillColor: '#22d3ee', fillOpacity: 0.45 }).addTo(gHum);
      if (f.n) p.bindTooltip(`Humedal · ${f.n}`, { className: 'nx-tip', sticky: true });
    }));

    const gRios = L.layerGroup();
    C.rios.forEach((f) => f.g.forEach((l) => {
      const pl = L.polyline(l.map(toLL), { renderer, color: '#60a5fa', weight: 2.2, opacity: 0.88 }).addTo(gRios);
      if (f.n) pl.bindTooltip(`Río · ${f.n}`, { className: 'nx-tip', sticky: true });
    }));

    const gInund = L.layerGroup();
    const inCol = ['', '#fbbf24', '#fb923c', '#ff6b5a'];
    C.inund.forEach((f) => f.g.forEach((r) => L.polygon(r.map(toLL), { renderer, color: inCol[f.k] || '#ff6b5a', weight: 0.9, fillColor: inCol[f.k] || '#ff6b5a', fillOpacity: 0.42 }).addTo(gInund)));

    const gUpl = L.layerGroup();
    C.upl.forEach((u) => u.g.forEach((r) => {
      const p = L.polygon(r.map(toLL), { renderer, color: 'rgba(203, 213, 225, 0.55)', weight: 1.1, fillOpacity: 0.02 }).addTo(gUpl);
      if (u.n) p.bindTooltip(`UPL · ${u.n} (${fmt(u.area / 1e6, 1)} km²)`, { className: 'nx-tip', sticky: true });
    }));

    const gMetro = L.layerGroup();
    C.metro.forEach((m) => m.g.forEach((l) => {
      const pl = L.polyline(l.map(toLL), { renderer, color: m.col || '#74b9ff', weight: 3.4, opacity: 0.95 }).addTo(gMetro);
      if (m.n) pl.bindTooltip(`${m.n} (${fmt(m.len / 1000, 1)} km)`, { className: 'nx-tip', sticky: true });
    }));

    const gTm = L.layerGroup();
    C.tm.forEach((t) => t.g.forEach((l) => L.polyline(l.map(toLL), { renderer, color: '#93c5fd', weight: 1.6, opacity: 0.55 }).addTo(gTm)));

    const gFerrea = L.layerGroup();
    C.ferrea.forEach((f) => f.g.forEach((l) => L.polyline(l.map(toLL), { renderer, color: '#f59e0b', weight: 2.6, dashArray: '6 5', opacity: 0.9 }).addTo(gFerrea)));

    const gCable = L.layerGroup();
    C.cable.forEach((c) => c.g.forEach((l) => {
      const pl = L.polyline(l.map(toLL), { renderer, color: '#fbbf24', weight: 3, opacity: 0.95 }).addTo(gCable);
      if (c.n) pl.bindTooltip(`Cable · ${c.n}`, { className: 'nx-tip', sticky: true });
    }));

    const gCuidado = L.layerGroup();
    C.cuidado.forEach((c) => {
      const mk = L.circleMarker(toLL([c.x, c.y]), { renderer, radius: 6, color: '#fff', weight: 1.5, fillColor: '#ff8f7a', fillOpacity: 0.9 }).addTo(gCuidado);
      mk.bindTooltip(`Manzana del Cuidado · ${c.n} (${c.e || 'POT'})`, { className: 'nx-tip' });
    });

    layerGroups = { suelo: gSuelo, eep: gEep, humedal: gHum, rios: gRios, inund: gInund, upl: gUpl, metro: gMetro, tm: gTm, ferrea: gFerrea, cable: gCable, cuidado: gCuidado };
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
        code: '01', name: 'Físico-Hídrico', icon: IC.water, layersTitle: 'Capas hídricas',
        subtitle: 'Estructura Ecológica Principal, ríos, humedales y amenaza por inundación.',
        defaultLayers: ['eep', 'humedal', 'rios', 'inund'],
        availableLayers: ['eep', 'humedal', 'rios', 'inund', 'suelo', 'upl'],
        kpis: [
          { v: `${fmt(S.eep, 1)} km²`, l: 'EEP oficial', c: '#38d9a9' },
          { v: `${fmt(S.inund, 1)} km²`, l: 'Amenaza', c: '#ff6b5a' },
          { v: `${S.humedales} · ${S.rios}`, l: 'Hum. / Ríos', c: '#74b9ff' }
        ],
        bars: [
          { l: 'Estructura Ecológica', v: `${fmt(S.eep, 1)} km²`, pct: 100, col: '#38d9a9' },
          { l: 'Amenaza Inundación', v: `${fmt(S.inund, 1)} km²`, pct: Math.min(100, (S.inund / S.eep) * 100), col: '#ff6b5a' },
          { l: 'Humedales POT', v: `${S.humedales} hum.`, pct: 64, col: '#74b9ff' }
        ],
        priority: 'Cruzar la mancha real de amenaza por inundación con bordes urbanos y exigir estudios 1:2.000 (Decreto 1077/15).',
        rows: [...C.rios]
          .map((r, i) => ({ id: `r-${i}`, name: r.n || `Cauce ${i + 1}`, sub: 'Red Hídrica POT 555', metric: `${fmt(lineKm(r), 1)} km`, bounds: polyBounds(r.g) }))
          .sort((a, b) => parseFloat(b.metric.replace(',', '.')) - parseFloat(a.metric.replace(',', '.')))
          .slice(0, 14)
      },
      '02': {
        code: '02', name: 'Uso del Suelo', icon: IC.layers, layersTitle: 'Capas de suelo',
        subtitle: 'Clasificación real del suelo urbano, expansión y 32 Unidades de Planeamiento Local.',
        defaultLayers: ['suelo', 'upl', 'eep'],
        availableLayers: ['suelo', 'upl', 'eep', 'inund', 'rios', 'cuidado'],
        kpis: [
          { v: `${fmt(S.urbano, 1)} km²`, l: 'Urbano', c: '#74b9ff' },
          { v: `${fmt(S.expansion, 1)} km²`, l: 'Expansión', c: '#f59e0b' },
          { v: `${S.upl} UPL`, l: 'Unidades', c: '#38d9a9' }
        ],
        bars: [
          { l: 'Estructura Ecológica', v: `${fmt(S.eep, 1)} km²`, pct: 100, col: '#38d9a9' },
          { l: 'Suelo Urbano', v: `${fmt(S.urbano, 1)} km²`, pct: (S.urbano / S.eep) * 100, col: '#74b9ff' },
          { l: 'Suelo Expansión', v: `${fmt(S.expansion, 1)} km²`, pct: Math.max(10, (S.expansion / S.eep) * 100), col: '#f59e0b' }
        ],
        priority: 'Contrastar densidad por UPL con zonas de amenaza por inundación y proximidad a transporte y cuidado.',
        rows: [...C.upl]
          .sort((a, b) => b.area - a.area)
          .map((u, i) => ({ id: `u-${i}`, name: u.n || `UPL ${i + 1}`, sub: 'Unidad de Planeamiento Local', metric: `${fmt(u.area / 1e6, 2)} km²`, bounds: polyBounds(u.g) }))
      },
      '03': {
        code: '03', name: 'Movilidad', icon: IC.train, layersTitle: 'Capas de movilidad',
        subtitle: 'Red metro proyectada, corredores férreos, cables aéreos y troncales TransMilenio.',
        defaultLayers: ['metro', 'tm', 'ferrea', 'cable'],
        availableLayers: ['metro', 'tm', 'ferrea', 'cable', 'suelo', 'upl'],
        kpis: [
          { v: `${fmt(S.metroKm, 1)} km`, l: `Metro (${S.metroN})`, c: '#74b9ff' },
          { v: `${fmt(S.tmKm, 1)} km`, l: 'TransMilenio', c: '#93c5fd' },
          { v: `${fmt(S.ferreaKm, 1)} km`, l: `Férrea (${S.cableN} cab.)`, c: '#f59e0b' }
        ],
        bars: [
          { l: 'Troncales TransMilenio', v: `${fmt(S.tmKm, 1)} km`, pct: 100, col: '#74b9ff' },
          { l: 'Red Metro Proyectada', v: `${fmt(S.metroKm, 1)} km`, pct: (S.metroKm / S.tmKm) * 100, col: '#4da3ff' },
          { l: 'Red Férrea Regional', v: `${fmt(S.ferreaKm, 1)} km`, pct: (S.ferreaKm / S.tmKm) * 100, col: '#93c5fd' },
          { l: 'Cables Aéreos', v: `${fmt(S.cableKm, 1)} km`, pct: Math.max(12, (S.cableKm / S.tmKm) * 100), col: '#f59e0b' }
        ],
        priority: 'Integrar corredores férreos y cables con movilidad activa para reducir tiempos en bordes periféricos.',
        rows: [
          ...C.metro.map((m, i) => ({ id: `m-${i}`, name: m.n || `Línea Metro ${i + 1}`, sub: 'Red Metro Proyectada', metric: `${fmt(m.len / 1000, 1)} km`, bounds: polyBounds(m.g) })),
          ...C.cable.map((cb, i) => ({ id: `c-${i}`, name: cb.n || `Cable Aéreo ${i + 1}`, sub: 'Cable Aéreo POT 555', metric: `${fmt(lineKm(cb), 1)} km`, bounds: polyBounds(cb.g) }))
        ]
      },
      '04': {
        code: '04', name: 'Gobernanza', icon: IC.nodes, layersTitle: 'Capas de gobernanza',
        subtitle: 'Manzanas del Cuidado existentes y proyectadas articuladas con 32 UPL.',
        defaultLayers: ['upl', 'cuidado', 'eep'],
        availableLayers: ['upl', 'cuidado', 'metro', 'eep', 'suelo'],
        kpis: [
          { v: `${S.cuidado}`, l: 'Manzanas', c: '#ff8f7a' },
          { v: `${S.cuidadoExist}`, l: 'Activas', c: '#38d9a9' },
          { v: `${S.cuidado - S.cuidadoExist}`, l: 'Proyectadas', c: '#74b9ff' }
        ],
        bars: [
          { l: 'Manzanas Existentes', v: `${S.cuidadoExist} nodos`, pct: (S.cuidadoExist / S.cuidado) * 100, col: '#38d9a9' },
          { l: 'Proyectadas POT 555', v: `${S.cuidado - S.cuidadoExist} nodos`, pct: ((S.cuidado - S.cuidadoExist) / S.cuidado) * 100, col: '#74b9ff' },
          { l: 'Cobertura UPL', v: `${S.upl} UPL`, pct: 95, col: '#f59e0b' }
        ],
        priority: 'Priorizar Manzanas del Cuidado proyectadas en UPL periféricas con mayor brecha de accesibilidad.',
        rows: C.cuidado.map((c, i) => ({
          id: `k-${i}`, name: c.n || `Manzana ${i + 1}`,
          sub: `${c.e || 'Proyectada'} · ${c.l || 'Bogotá D.C.'}`,
          metric: c.e === 'Existente' ? 'Activa' : 'POT 555',
          point: toLL([c.x, c.y])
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
      document.querySelectorAll('.nx-item').forEach((x) => x.classList.remove('on'));
      map?.flyTo([4.648, -74.085], 11.4, { duration: 0.8 });
    });
  }

  function renderInspector() {
    const s = SUBS[view];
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

  function setView(next) {
    if (!SUBS[next]) return;
    view = next;
    selectedId = null;
    searchQ = '';
    activeLayers = [...SUBS[view].defaultLayers];
    history.replaceState(null, '', `#${view}`);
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
    dark: L.layerGroup([
      L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 16,
        attribution: '&copy; Esri Dark Gray Canvas · POT Bogotá Decreto 555'
      }),
      L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 16,
        opacity: 0.85
      })
    ]),
    sat: L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 18,
      attribution: '&copy; Esri World Imagery · POT Bogotá Decreto 555'
    })
  };
  basemaps.dark.addTo(map);

  load().then((d) => {
    SUBS = buildSubs(d);
    buildLeafletLayers(d);
    activeLayers = [...SUBS[view].defaultLayers];
    applyLayersToMap();
    syncLayersUI();
    renderInspector();
  });
})();
