/* ==========================================================================
   nexo-app.js — NEXO / Observatorio Urbano · Full-Viewport Obsidian GIS
   Mapa real de Bogotá (POT 555) a 100vh + HUD flotante de capas + Inspector
   derecho con KPIs reales, búsqueda, vuelo al clic y exportación CSV.
   ========================================================================== */

(() => {
  const root = document.getElementById('nexo-root');
  if (!root || !window.MapaBogota) return;

  const { Mapa, load } = window.MapaBogota;
  const fmt = (n, d = 0) => Number(n).toLocaleString('es-CO', { maximumFractionDigits: d, minimumFractionDigits: d });

  const LAYER_META = {
    suelo: { label: 'Suelo POT', col: '#38bdf8' },
    eep: { label: 'EEP', col: '#2dd4bf' },
    humedal: { label: 'Humedales', col: '#22d3ee' },
    rios: { label: 'Ríos', col: '#60a5fa' },
    inund: { label: 'Inundación', col: '#ff5a36' },
    upl: { label: '32 UPL', col: '#cbd5e1' },
    metro: { label: 'Metro', col: '#f59e0b' },
    ferrea: { label: 'Férrea', col: '#f8fafc' },
    cable: { label: 'Cables', col: '#ff8a75' },
    tm: { label: 'TransMilenio', col: '#94a3b8' },
    cuidado: { label: 'Cuidado', col: '#ff8f7a' }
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
    return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: Math.max(2200, Math.max(x1 - x0, (y1 - y0) * 1.4) * 1.35) };
  }

  function buildSubs(d) {
    const S = d.stats, C = d.capas;
    const lineKm = (f) => f.g.reduce((a, l) => a + l.reduce((s, p, k) => k ? s + Math.hypot(p[0] - l[k - 1][0], p[1] - l[k - 1][1]) : 0, 0), 0) / 1000;

    return {
      '01': {
        code: '01', name: 'Físico-Hídrico', domain: 'POMCA · EEP · AMENAZA',
        subtitle: 'Estructura Ecológica Principal, red hídrica y amenaza por inundación.',
        defaultLayers: ['suelo', 'eep', 'humedal', 'rios', 'inund'],
        availableLayers: ['suelo', 'eep', 'humedal', 'rios', 'inund', 'upl'],
        kpis: [
          { v: `${fmt(S.eep, 1)} km²`, l: 'EEP oficial' },
          { v: `${fmt(S.inund, 1)} km²`, l: 'Amenaza inund.' },
          { v: `${S.humedales} · ${S.rios}`, l: 'Humedales / Ríos' }
        ],
        bars: [
          { l: 'Estructura Ecológica (EEP)', v: `${fmt(S.eep, 1)} km²`, pct: Math.min(100, (S.eep / (S.urbano + S.eep)) * 100), col: '#2dd4bf' },
          { l: 'Amenaza Inundación (Cat. 1–3)', v: `${fmt(S.inund, 1)} km²`, pct: Math.min(100, (S.inund / S.eep) * 100), col: '#ff5a36' }
        ],
        priority: 'Cruzar la mancha real de inundación con bordes urbanos y exigir estudios detallados 1:2.000 (Decreto 1077/15).',
        rows: [...C.rios]
          .map((r, i) => ({ id: `r-${i}`, name: r.n || `Cauce ${i + 1}`, sub: 'Red hídrica POT', metric: `${fmt(lineKm(r), 1)} km`, view: bboxOf([r]) }))
          .sort((a, b) => parseFloat(b.metric.replace(',', '.')) - parseFloat(a.metric.replace(',', '.')))
          .slice(0, 14)
      },
      '02': {
        code: '02', name: 'Uso del Suelo', domain: 'POT 555 · SUELO Y UPL',
        subtitle: 'Clasificación real del suelo urbano, expansión y 32 Unidades de Planeamiento Local.',
        defaultLayers: ['suelo', 'upl', 'eep'],
        availableLayers: ['suelo', 'upl', 'eep', 'inund', 'rios', 'cuidado'],
        kpis: [
          { v: `${fmt(S.urbano, 1)} km²`, l: 'Suelo urbano' },
          { v: `${fmt(S.expansion, 1)} km²`, l: 'Expansión' },
          { v: `${S.upl} UPL`, l: 'Unidades locales' }
        ],
        bars: [
          { l: 'Suelo Urbano Consolidado', v: `${fmt(S.urbano, 1)} km²`, pct: Math.min(100, (S.urbano / (S.urbano + S.eep + S.expansion)) * 100), col: '#38bdf8' },
          { l: 'Estructura Ecológica Principal', v: `${fmt(S.eep, 1)} km²`, pct: Math.min(100, (S.eep / (S.urbano + S.eep + S.expansion)) * 100), col: '#2dd4bf' },
          { l: 'Suelo de Expansión', v: `${fmt(S.expansion, 1)} km²`, pct: Math.max(6, (S.expansion / (S.urbano + S.eep + S.expansion)) * 100), col: '#f59e0b' }
        ],
        priority: 'Contrastar densidad por UPL frente a zonas de amenaza hídrica y cobertura de equipamientos.',
        rows: [...C.upl]
          .sort((a, b) => b.area - a.area)
          .map((u, i) => ({ id: `u-${i}`, name: u.n || `UPL ${i + 1}`, sub: 'Unidad de Planeamiento Local', metric: `${fmt(u.area / 1e6, 2)} km²`, view: bboxOf([u]) }))
      },
      '03': {
        code: '03', name: 'Movilidad', domain: 'RED MULTIMODAL · POT 555',
        subtitle: 'Red metro proyectada, corredores férreos, cables aéreos y troncales TransMilenio.',
        defaultLayers: ['suelo', 'tm', 'ferrea', 'metro', 'cable'],
        availableLayers: ['suelo', 'metro', 'ferrea', 'cable', 'tm', 'upl'],
        kpis: [
          { v: `${fmt(S.metroKm, 1)} km`, l: `Metro (${S.metroN})` },
          { v: `${fmt(S.tmKm, 1)} km`, l: 'TransMilenio' },
          { v: `${fmt(S.ferreaKm, 1)} km`, l: `Férrea · ${S.cableN} cab.` }
        ],
        bars: [
          { l: 'Troncales TransMilenio', v: `${fmt(S.tmKm, 1)} km`, pct: 100, col: '#94a3b8' },
          { l: 'Red Metro Proyectada', v: `${fmt(S.metroKm, 1)} km`, pct: Math.min(100, (S.metroKm / S.tmKm) * 100), col: '#f59e0b' },
          { l: 'Red Férrea Regional', v: `${fmt(S.ferreaKm, 1)} km`, pct: Math.min(100, (S.ferreaKm / S.tmKm) * 100), col: '#f8fafc' },
          { l: 'Cables Aéreos', v: `${fmt(S.cableKm, 1)} km`, pct: Math.max(8, (S.cableKm / S.tmKm) * 100), col: '#ff8a75' }
        ],
        priority: 'Integrar corredores férreos y cables con movilidad activa para reducir tiempos en bordes periféricos.',
        rows: [
          ...C.metro.map((m, i) => ({ id: `m-${i}`, name: m.n || `Metro ${i + 1}`, sub: 'Red Metro Proyectada', metric: `${fmt(m.len / 1000, 1)} km`, view: bboxOf([m]) })),
          ...C.cable.map((cb, i) => ({ id: `c-${i}`, name: cb.n || `Cable ${i + 1}`, sub: 'Cable Aéreo', metric: `${fmt(lineKm(cb), 1)} km`, view: bboxOf([cb]) }))
        ]
      },
      '04': {
        code: '04', name: 'Gobernanza', domain: 'SISTEMA DEL CUIDADO · UPL',
        subtitle: 'Manzanas del Cuidado existentes y proyectadas articuladas con 32 UPL.',
        defaultLayers: ['suelo', 'upl', 'cuidado'],
        availableLayers: ['suelo', 'upl', 'cuidado', 'metro', 'eep'],
        kpis: [
          { v: `${S.cuidado}`, l: 'Manzanas totales' },
          { v: `${S.cuidadoExist}`, l: 'En operación' },
          { v: `${S.cuidado - S.cuidadoExist}`, l: 'Proyectadas' }
        ],
        bars: [
          { l: 'Existentes en operación', v: `${S.cuidadoExist} nodos`, pct: (S.cuidadoExist / S.cuidado) * 100, col: '#2dd4bf' },
          { l: 'Proyectadas POT 555', v: `${S.cuidado - S.cuidadoExist} nodos`, pct: ((S.cuidado - S.cuidadoExist) / S.cuidado) * 100, col: '#a78bfa' }
        ],
        priority: 'Priorizar Manzanas del Cuidado en UPL con mayor brecha de acceso y alta participación ciudadana.',
        rows: C.cuidado.map((c, i) => ({
          id: `k-${i}`, name: c.n || `Manzana ${i + 1}`,
          sub: `${c.e || 'Proyectada'} · ${c.l || 'Bogotá D.C.'}`,
          metric: c.e === 'Existente' ? 'ACTIVA' : 'POT 555',
          view: { cx: c.x, cy: c.y, w: 3600 }
        }))
      }
    };
  }

  let geo = null, SUBS = null, map = null;
  let cityView = { cx: 17000, cy: 21000, w: 32000 };
  const initHash = location.hash.replace('#', '');
  let view = ['01', '02', '03', '04'].includes(initHash) ? initHash : 'panel';
  let activeLayers = [];
  let selectedId = null;
  let searchQ = '';

  function buildShell() {
    root.innerHTML = `
      <aside class="nx-rail" aria-label="Subsistema NEXO">
        <button type="button" class="nx-mark" data-nav="panel" title="NEXO Panel"><i></i><i></i><i></i><i></i></button>
        <button type="button" class="nx-rbtn" data-nav="panel" title="Panel general">⊞</button>
        <span class="nx-rsep"></span>
        <button type="button" class="nx-rbtn mono" data-nav="01" title="01 Físico-Hídrico">01</button>
        <button type="button" class="nx-rbtn mono" data-nav="02" title="02 Uso del Suelo">02</button>
        <button type="button" class="nx-rbtn mono" data-nav="03" title="03 Movilidad">03</button>
        <button type="button" class="nx-rbtn mono" data-nav="04" title="04 Gobernanza">04</button>
        <span class="nx-rtag mono">BOG</span>
      </aside>

      <header class="nx-top">
        <div class="nx-brand">
          <strong>NEXO</strong>
          <span class="mono">/ OBSERVATORIO URBANO · BOGOTÁ</span>
        </div>
        <nav class="nx-nav" aria-label="Vistas">
          <button type="button" data-nav="panel">Panel</button>
          <button type="button" data-nav="01">01 Hídrico</button>
          <button type="button" data-nav="02">02 Suelo</button>
          <button type="button" data-nav="03">03 Movilidad</button>
          <button type="button" data-nav="04">04 Gobernanza</button>
        </nav>
        <div class="nx-top-right">
          <span class="nx-live mono"><i></i>POT 555 REAL</span>
          <button type="button" class="nx-btn on" id="nx-toggle-drawer" aria-pressed="true">Inspector</button>
          <a href="index.html#plataforma" class="nx-btn primary">← Sitio</a>
        </div>
      </header>

      <div id="nx-map-stage"><canvas id="nx-canvas"></canvas></div>

      <div class="nx-hud-bl">
        <div class="nx-hover-bar mono" id="nx-hover-out">Cargando cartografía real de Bogotá...</div>
        <div class="nx-layer-bar" id="nx-layer-bar"></div>
      </div>

      <aside class="nx-drawer" id="nx-drawer" aria-label="Inspector territorial">
        <div class="nx-drawer-head" id="nx-dhead"></div>
        <div class="nx-drawer-body" id="nx-dbody"></div>
        <div class="nx-drawer-foot mono">
          <span>POT DECRETO 555 · OSM</span>
          <span id="nx-foot-right">32 UPL · EN VIVO</span>
        </div>
      </aside>
    `;

    root.querySelectorAll('[data-nav]').forEach((b) => {
      b.addEventListener('click', () => setView(b.dataset.nav));
    });
    const drawerBtn = root.querySelector('#nx-toggle-drawer');
    drawerBtn.addEventListener('click', () => {
      const closed = document.body.classList.toggle('drawer-closed');
      drawerBtn.classList.toggle('on', !closed);
      drawerBtn.setAttribute('aria-pressed', String(!closed));
      setTimeout(() => map?.resize(), 340);
    });
  }

  function renderLayerBar() {
    const bar = document.getElementById('nx-layer-bar');
    const avail = view === 'panel'
      ? ['suelo', 'eep', 'rios', 'inund', 'upl', 'metro', 'cuidado']
      : SUBS[view].availableLayers;

    bar.innerHTML = `
      ${avail.map((lk) => {
        const on = activeLayers.includes(lk);
        const lm = LAYER_META[lk];
        return `<button type="button" class="nx-chip ${on ? 'on' : ''}" data-layer="${lk}" style="--lc:${lm.col};"><i></i>${lm.label}</button>`;
      }).join('')}
      <span class="nx-zsep"></span>
      <button type="button" class="nx-zbtn" id="nx-zin" title="Acercar">+</button>
      <button type="button" class="nx-zbtn" id="nx-zout" title="Alejar">−</button>
      <button type="button" class="nx-zbtn" id="nx-zrst" title="Centrar Bogotá">◎</button>
    `;

    bar.querySelectorAll('[data-layer]').forEach((b) => {
      b.addEventListener('click', () => {
        const lk = b.dataset.layer;
        activeLayers = activeLayers.includes(lk) ? activeLayers.filter((x) => x !== lk) : [...activeLayers, lk];
        b.classList.toggle('on', activeLayers.includes(lk));
        map?.set(activeLayers);
      });
    });

    bar.querySelector('#nx-zin').addEventListener('click', () => map?.set(activeLayers, { ...map.view, w: Math.max(1600, map.view.w * 0.65) }));
    bar.querySelector('#nx-zout').addEventListener('click', () => map?.set(activeLayers, { ...map.view, w: Math.min(52000, map.view.w * 1.5) }));
    bar.querySelector('#nx-zrst').addEventListener('click', () => {
      selectedId = null;
      document.querySelectorAll('.nx-row').forEach((el) => el.classList.remove('on'));
      map?.set(activeLayers, cityView);
    });
  }

  function renderDrawer() {
    const head = document.getElementById('nx-dhead');
    const body = document.getElementById('nx-dbody');
    const hoverOut = document.getElementById('nx-hover-out');

    root.querySelectorAll('[data-nav]').forEach((b) => {
      b.classList.toggle('active', b.dataset.nav === view);
    });

    if (view === 'panel') {
      const S = geo.stats;
      head.innerHTML = `
        <span class="nx-crumb mono">OBSERVATORIO GEOESPACIAL · BOGOTÁ</span>
        <h1>El territorio, <strong>en vivo.</strong></h1>
        <p>Cartografía real del POT Decreto 555. Pasa por un subsistema para previsualizar capas o haz clic para analizarlo.</p>
      `;
      body.innerHTML = `
        <div class="nx-kpis">
          <div class="nx-kpi"><b>${fmt(S.urbano, 0)} km²</b><span>Urbano</span></div>
          <div class="nx-kpi"><b style="color:var(--teal);">${fmt(S.eep, 0)} km²</b><span>EEP</span></div>
          <div class="nx-kpi"><b style="color:var(--amber);">${fmt(S.metroKm, 0)} km</b><span>Metro</span></div>
        </div>
        <div class="nx-mod-list">
          ${['01', '02', '03', '04'].map((c) => {
            const s = SUBS[c];
            return `
              <button type="button" class="nx-mod-item" data-open="${c}">
                <div>
                  <span class="code mono">${s.code} · ${s.domain}</span>
                  <strong>${s.name}</strong>
                  <small>${s.kpis[0].l}</small>
                </div>
                <span class="val mono">${s.kpis[0].v} ↗</span>
              </button>
            `;
          }).join('')}
        </div>
        <div class="nx-prio">
          <small class="mono">MODO INSPECTOR</small>
          Activa o apaga capas GIS en la barra inferior izquierda y pasa el cursor sobre el mapa para leer cada polígono oficial.
        </div>
      `;
      body.querySelectorAll('[data-open]').forEach((btn) => {
        btn.addEventListener('mouseenter', () => {
          const s = SUBS[btn.dataset.open];
          activeLayers = [...s.defaultLayers];
          map?.set(activeLayers, cityView);
          renderLayerBar();
        });
        btn.addEventListener('click', () => setView(btn.dataset.open));
      });
      return;
    }

    const s = SUBS[view];
    head.innerHTML = `
      <span class="nx-crumb mono">${s.code} · ${s.domain}</span>
      <h1><strong>${s.name}</strong></h1>
      <p>${s.subtitle}</p>
    `;

    const drawRows = () => {
      const q = searchQ.trim().toLowerCase();
      const rows = s.rows.filter((r) => !q || `${r.name} ${r.sub} ${r.metric}`.toLowerCase().includes(q));
      const list = document.getElementById('nx-list');
      if (!list) return;
      list.innerHTML = rows.map((r) => `
        <div class="nx-row ${selectedId === r.id ? 'on' : ''}" data-fly="${r.id}">
          <div><strong>${r.name}</strong><small>${r.sub}</small></div>
          <span class="m mono">${r.metric}</span>
        </div>
      `).join('');

      list.querySelectorAll('[data-fly]').forEach((el) => {
        el.addEventListener('click', () => {
          const row = s.rows.find((r) => r.id === el.dataset.fly);
          if (!row || !map) return;
          selectedId = row.id;
          list.querySelectorAll('[data-fly]').forEach((x) => x.classList.toggle('on', x.dataset.fly === selectedId));
          map.set(activeLayers, row.view);
          if (hoverOut) hoverOut.textContent = `ENFOCADO · ${row.name} (${row.metric})`;
        });
      });
    };

    body.innerHTML = `
      <div class="nx-kpis">
        ${s.kpis.map((k, i) => `
          <div class="nx-kpi"><b style="${i === 1 ? 'color:var(--cyan);' : ''}">${k.v}</b><span>${k.l}</span></div>
        `).join('')}
      </div>

      <div class="nx-bars">
        ${s.bars.map((b) => `
          <div class="nx-bar-row">
            <div class="top"><span>${b.l}</span><b class="mono">${b.v}</b></div>
            <div class="nx-bar-track"><i style="width:${Math.max(4, Math.round(b.pct))}%; background:${b.col};"></i></div>
          </div>
        `).join('')}
      </div>

      <div class="nx-prio">
        <small class="mono">PRIORIDAD DE ANÁLISIS</small>
        ${s.priority}
      </div>

      <div class="nx-tbl-head">
        <input type="search" id="nx-search" class="nx-search" value="${searchQ.replace(/"/g, '&quot;')}" placeholder="Buscar y volar en mapa...">
        <button type="button" class="nx-btn" id="nx-csv">CSV ↗</button>
      </div>
      <div class="nx-list" id="nx-list"></div>
    `;

    drawRows();
    document.getElementById('nx-search').addEventListener('input', (e) => {
      searchQ = e.target.value;
      drawRows();
    });
    document.getElementById('nx-csv').addEventListener('click', () => {
      const lines = ['Elemento,Tipo,Metrica'].concat(s.rows.map((r) => [r.name, r.sub, r.metric].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')));
      const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `nexo-bogota-${s.code}.csv`;
      a.click();
      URL.revokeObjectURL(a.href);
    });
  }

  function setView(next) {
    view = next;
    selectedId = null;
    searchQ = '';
    activeLayers = view === 'panel'
      ? ['suelo', 'eep', 'rios', 'metro', 'cuidado']
      : [...SUBS[view].defaultLayers];
    history.replaceState(null, '', view === 'panel' ? '#panel' : `#${view}`);
    map?.set(activeLayers, cityView);
    renderLayerBar();
    renderDrawer();
  }

  function computeCityView(d) {
    const b = bboxOf(d.capas.suelo.filter((s) => s.k === 1));
    const stage = document.getElementById('nx-map-stage');
    const r = stage ? stage.getBoundingClientRect() : { width: 820, height: 700 };
    const aspect = Math.max(0.7, r.width / Math.max(300, r.height - 96));
    const fullH = b.w / 1.35; // approximate height from bboxOf
    const w = Math.max(b.w * 1.18, fullH * aspect * 1.32);
    // Shift slightly south (lower cy) so Bogotá sits cleanly centered above the bottom-left HUD
    return { cx: b.cx, cy: b.cy - w * 0.06, w };
  }

  buildShell();
  load().then((d) => {
    geo = d;
    SUBS = buildSubs(d);
    cityView = computeCityView(d);
    activeLayers = view === 'panel' ? ['suelo', 'eep', 'rios', 'metro', 'cuidado'] : [...SUBS[view].defaultLayers];

    const hoverOut = document.getElementById('nx-hover-out');
    hoverOut.textContent = 'Pasa el cursor sobre el mapa para inspeccionar geometrías oficiales del POT 555';

    map = new Mapa(document.getElementById('nx-canvas'), {
      layers: activeLayers,
      view: cityView,
      hud: false,
      onHover: (h) => {
        if (!h) {
          hoverOut.textContent = 'Pasa el cursor sobre el mapa para inspeccionar geometrías oficiales del POT 555';
          return;
        }
        const parts = [h.t, h.n, h.sub].filter((x) => x && String(x).trim());
        hoverOut.textContent = parts.join(' · ').toUpperCase();
      }
    });
    map.ready.then(() => {
      cityView = computeCityView(d);
      map.cur = { ...cityView };
      map.view = { ...cityView };
      map.dirty = true;
    });

    renderLayerBar();
    renderDrawer();
  });
})();
