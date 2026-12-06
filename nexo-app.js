/* ==========================================================================
   nexo-app.js — NEXO / Observatorio Urbano · Interfaz Ejecutiva Grafito+Cielo
   Cartografía real de Bogotá (mapa.js + datos/bogota.json POT 555) con panel
   flotante de capas con checkboxes, píldoras inferiores e inspector derecho.
   ========================================================================== */

(() => {
  const root = document.getElementById('nexo-root');
  if (!root || !window.MapaBogota) return;

  const { Mapa, load } = window.MapaBogota;
  const fmt = (n, d = 0) => Number(n).toLocaleString('es-CO', { maximumFractionDigits: d, minimumFractionDigits: d });

  const IC = {
    logo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/><path d="M11 7h4a2 2 0 0 1 2 2v4M7 11v4a2 2 0 0 0 2 2h4"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
    water: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2.7 5.6 11a7.4 7.4 0 1 0 12.8 0L12 2.7Z"/></svg>',
    layers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m12 3 9 4.5-9 4.5-9-4.5L12 3Z"/><path d="m3 12 9 4.5 9-4.5"/><path d="m3 16.5 9 4.5 9-4.5"/></svg>',
    train: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 10h14M9 14h.01M15 14h.01M8 21l2-4M16 21l-2-4"/></svg>',
    nodes: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="18" r="2.5"/><circle cx="19" cy="18" r="2.5"/><path d="M10.8 7.2 6.2 15.8M13.2 7.2l4.6 8.6M7.5 18h9"/></svg>',
    target: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>',
    search: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    back: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>'
  };

  const LAYER_META = {
    suelo: { label: 'Suelo POT', col: '#74b9ff' },
    eep: { label: 'Estructura Ecológica', col: '#38d9a9' },
    humedal: { label: 'Humedales', col: '#22d3ee' },
    rios: { label: 'Red Hídrica', col: '#60a5fa' },
    inund: { label: 'Amenaza Inundación', col: '#ff6b5a' },
    upl: { label: '32 UPL', col: '#94a3b8' },
    metro: { label: 'Red Metro Proyectada', col: '#74b9ff' },
    tm: { label: 'Troncales TransMilenio', col: '#93c5fd' },
    ferrea: { label: 'Red Férrea Regional', col: '#f59e0b' },
    cable: { label: 'Cables Aéreos', col: '#fbbf24' },
    cuidado: { label: 'Manzanas del Cuidado', col: '#ff8f7a' }
  };

  function bboxOf(feats) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    feats.forEach((f) => {
      (f.g || [[[f.x, f.y]]]).forEach((r) => r.forEach(([x, y]) => {
        if (x < x0) x0 = x; if (x > x1) x1 = x;
        if (y < y0) y0 = y; if (y > y1) y1 = y;
      }));
    });
    if (!isFinite(x0)) return { cx: 17000, cy: 21000, w: 30000 };
    return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: Math.max(2200, Math.max(x1 - x0, (y1 - y0) * 1.4) * 1.32) };
  }

  function buildSubs(d) {
    const S = d.stats, C = d.capas;
    const lineKm = (f) => f.g.reduce((a, l) => a + l.reduce((s, p, k) => k ? s + Math.hypot(p[0] - l[k - 1][0], p[1] - l[k - 1][1]) : 0, 0), 0) / 1000;

    return {
      '01': {
        code: '01', name: 'Físico-Hídrico', domain: 'POMCA · CUENCAS Y ESTRUCTURA ECOLÓGICA',
        icon: IC.water, layersTitle: 'Capas hídricas',
        subtitle: 'Estructura Ecológica Principal, ríos, humedales y amenaza por inundación.',
        defaultLayers: ['suelo', 'eep', 'humedal', 'rios', 'inund'],
        availableLayers: ['suelo', 'eep', 'humedal', 'rios', 'inund', 'upl'],
        kpis: [
          { v: `${fmt(S.eep, 1)} km²`, l: 'EEP oficial', c: '#38d9a9' },
          { v: `${fmt(S.inund, 1)} km²`, l: 'Amenaza', c: '#ff6b5a' },
          { v: `${S.humedales} · ${S.rios}`, l: 'Hum. / Ríos', c: '#74b9ff' }
        ],
        bars: [
          { l: 'Estructura Ecológica', v: `${fmt(S.eep, 1)} km²`, pct: 100, col: '#38d9a9' },
          { l: 'Amenaza Inundación', v: `${fmt(S.inund, 1)} km²`, pct: Math.min(100, (S.inund / S.eep) * 100), col: '#ff6b5a' },
          { l: 'Humedales POT', v: `${S.humedales} hum.`, pct: 62, col: '#74b9ff' }
        ],
        priority: 'Cruzar la mancha real de amenaza por inundación con bordes urbanos y exigir estudios 1:2.000 (Decreto 1077/15).',
        rows: [...C.rios]
          .map((r, i) => ({ id: `r-${i}`, name: r.n || `Cauce ${i + 1}`, sub: 'Red Hídrica POT 555', metric: `${fmt(lineKm(r), 1)} km`, view: bboxOf([r]) }))
          .sort((a, b) => parseFloat(b.metric.replace(',', '.')) - parseFloat(a.metric.replace(',', '.')))
          .slice(0, 14)
      },
      '02': {
        code: '02', name: 'Uso del Suelo', domain: 'POT 555 · CLASIFICACIÓN Y UPL',
        icon: IC.layers, layersTitle: 'Capas de suelo',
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
          { l: 'Suelo Expansión', v: `${fmt(S.expansion, 1)} km²`, pct: Math.max(8, (S.expansion / S.eep) * 100), col: '#f59e0b' }
        ],
        priority: 'Contrastar densidad por UPL con zonas de amenaza por inundación y proximidad a transporte y cuidado.',
        rows: [...C.upl]
          .sort((a, b) => b.area - a.area)
          .map((u, i) => ({ id: `u-${i}`, name: u.n || `UPL ${i + 1}`, sub: 'Unidad de Planeamiento Local', metric: `${fmt(u.area / 1e6, 2)} km²`, view: bboxOf([u]) }))
      },
      '03': {
        code: '03', name: 'Movilidad', domain: 'RED MULTIMODAL · POT 555',
        icon: IC.train, layersTitle: 'Capas de movilidad',
        subtitle: 'Red metro proyectada, corredores férreos, cables aéreos y troncales TransMilenio.',
        defaultLayers: ['suelo', 'metro', 'tm', 'ferrea', 'cable'],
        availableLayers: ['metro', 'tm', 'ferrea', 'cable', 'suelo', 'upl', 'eep'],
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
          ...C.metro.map((m, i) => ({ id: `m-${i}`, name: m.n || `Línea Metro ${i + 1}`, sub: 'Red Metro Proyectada', metric: `${fmt(m.len / 1000, 1)} km`, view: bboxOf([m]) })),
          ...C.cable.map((cb, i) => ({ id: `c-${i}`, name: cb.n || `Cable Aéreo ${i + 1}`, sub: 'Cable Aéreo POT 555', metric: `${fmt(lineKm(cb), 1)} km`, view: bboxOf([cb]) }))
        ]
      },
      '04': {
        code: '04', name: 'Gobernanza', domain: 'SISTEMA DEL CUIDADO · UPL',
        icon: IC.nodes, layersTitle: 'Capas de gobernanza',
        subtitle: 'Manzanas del Cuidado existentes y proyectadas articuladas con 32 UPL.',
        defaultLayers: ['suelo', 'upl', 'cuidado'],
        availableLayers: ['suelo', 'upl', 'cuidado', 'metro', 'eep'],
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
          view: { cx: c.x, cy: c.y, w: 3600 }
        }))
      }
    };
  }

  let geo = null, SUBS = null, map = null;
  let cityView = { cx: 17000, cy: 21000, w: 34000 };
  const initHash = location.hash.replace('#', '');
  let view = ['01', '02', '03', '04'].includes(initHash) ? initHash : '03';
  let activeLayers = [];
  let selectedId = null;
  let searchQ = '';

  function buildShell() {
    root.innerHTML = `
      <div class="nx-shell">
        <header class="nx-top">
          <div class="nx-top-left">
            <button type="button" class="nx-logo" data-nav="03">${IC.logo}<span>NEXO</span></button>
            <span class="nx-vsep"></span>
            <span class="nx-loc">Observatorio Urbano · Bogotá</span>
          </div>
          <nav class="nx-top-nav" aria-label="Subsistemas">
            <button type="button" data-nav="01">01 Hídrico</button>
            <button type="button" data-nav="02">02 Suelo</button>
            <button type="button" data-nav="03">03 Movilidad</button>
            <button type="button" data-nav="04">04 Gobernanza</button>
            <a href="index.html#plataforma">← Landing</a>
          </nav>
          <div class="nx-top-right">
            <a href="index.html#plataforma" class="nx-ic-btn" title="Volver a la landing">${IC.back}</a>
            <span class="nx-avatar" title="POT Bogotá · Decreto 555">AG</span>
          </div>
        </header>

        <aside class="nx-rail" aria-label="Navegación rápida">
          <a href="index.html#plataforma" class="nx-rbtn" title="Inicio / Landing">${IC.home}</a>
          <button type="button" class="nx-rbtn" data-nav="01" title="01 Físico-Hídrico">${IC.water}</button>
          <button type="button" class="nx-rbtn" data-nav="02" title="02 Uso del Suelo">${IC.layers}</button>
          <button type="button" class="nx-rbtn" data-nav="03" title="03 Movilidad">${IC.train}</button>
          <button type="button" class="nx-rbtn" data-nav="04" title="04 Gobernanza">${IC.nodes}</button>
        </aside>

        <div class="nx-workspace">
          <section class="nx-map-card" style="position:relative;">
            <div class="nx-map-head">
              <div>
                <span class="nx-eyebrow mono" id="nx-eyebrow"></span>
                <div class="nx-map-title">
                  <h1>Lente cartográfico</h1>
                  <span class="nx-scale-tag mono" id="nx-scale-tag">1:25.000 → 1:2.000</span>
                </div>
              </div>
              <button type="button" class="nx-decree-btn" id="nx-decree-btn">Decretos 1076 / 1077 / 1232 ▾</button>
            </div>

            <div class="nx-decree-pop" id="nx-decree-pop">
              <strong>Cascada Normativa Colombia:</strong><br>
              • <strong>Decreto 1076/2015:</strong> POMCA (CAR · 1:25.000).<br>
              • <strong>Ley 388/97 & Dec. 1232/2020:</strong> POT / PBOT / EOT.<br>
              • <strong>Decreto 1077/2015 (1807/14):</strong> Estudios de riesgo 1:2.000.<br>
              • <strong>Decreto 555/2021:</strong> POT Bogotá (MOT y 33 UPL).
            </div>

            <div class="nx-map-wrap" id="nx-map-wrap">
              <canvas id="nx-canvas"></canvas>

              <div class="nx-layers-float" id="nx-layers-float">
                <button type="button" class="nx-lf-head" id="nx-lf-toggle">
                  <span>${IC.layers} <em id="nx-lf-title" style="font-style:normal;">Capas</em></span>
                  <span>▾</span>
                </button>
                <div class="nx-lf-list" id="nx-lf-list"></div>
              </div>

              <div class="nx-north" aria-hidden="true"><span>▲</span><span>N</span></div>

              <div class="nx-zoom-stack">
                <div class="nx-zoom-group">
                  <button type="button" class="nx-zbtn" id="nx-zin" title="Acercar">+</button>
                  <button type="button" class="nx-zbtn" id="nx-zout" title="Alejar">−</button>
                </div>
                <button type="button" class="nx-zbtn solo" id="nx-zrst" title="Centrar Bogotá">◎</button>
              </div>

              <div class="nx-scale-float">
                <div class="nx-hover-pill mono" id="nx-hover-out">Cargando cartografía real de Bogotá...</div>
                <div class="nx-scale-bar mono">
                  <div class="nx-scale-nums"><span>0</span><span>5 km</span><span>10 km</span></div>
                  <div class="nx-scale-line"></div>
                </div>
              </div>
            </div>

            <div class="nx-bottom-pills" id="nx-bottom-pills"></div>
          </section>

          <aside class="nx-inspector" aria-label="Inspector del subsistema">
            <div class="nx-insp-banner" id="nx-insp-banner"></div>
            <div class="nx-insp-body" id="nx-insp-body"></div>
          </aside>
        </div>
      </div>
    `;

    root.querySelectorAll('[data-nav]').forEach((b) => {
      b.addEventListener('click', () => setView(b.dataset.nav));
    });
    root.querySelector('#nx-lf-toggle').addEventListener('click', () => {
      root.querySelector('#nx-layers-float').classList.toggle('collapsed');
    });
    root.querySelector('#nx-decree-btn').addEventListener('click', () => {
      root.querySelector('#nx-decree-pop').classList.toggle('open');
    });
    root.querySelector('#nx-zin').addEventListener('click', () => map?.set(activeLayers, { ...map.view, w: Math.max(1600, map.view.w * 0.65) }));
    root.querySelector('#nx-zout').addEventListener('click', () => map?.set(activeLayers, { ...map.view, w: Math.min(52000, map.view.w * 1.5) }));
    root.querySelector('#nx-zrst').addEventListener('click', () => {
      selectedId = null;
      document.querySelectorAll('.nx-item').forEach((x) => x.classList.remove('on'));
      map?.set(activeLayers, cityView);
    });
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

    const bPills = document.getElementById('nx-bottom-pills');
    bPills.innerHTML = s.availableLayers.map((lk) => {
      const on = activeLayers.includes(lk);
      const lm = LAYER_META[lk];
      return `<button type="button" class="nx-pill ${on ? 'on' : ''}" data-layer="${lk}" style="--lc:${lm.col};"><i></i>${lm.label}</button>`;
    }).join('');

    const toggle = (lk) => {
      activeLayers = activeLayers.includes(lk) ? activeLayers.filter((x) => x !== lk) : [...activeLayers, lk];
      map?.set(activeLayers);
      syncLayersUI();
    };

    lfList.querySelectorAll('[data-layer]').forEach((cb) => cb.addEventListener('change', () => toggle(cb.dataset.layer)));
    bPills.querySelectorAll('[data-layer]').forEach((btn) => btn.addEventListener('click', () => toggle(btn.dataset.layer)));
  }

  function renderInspector() {
    const s = SUBS[view];
    const hoverOut = document.getElementById('nx-hover-out');
    document.getElementById('nx-eyebrow').textContent = `${s.code} · ${s.name.toUpperCase()} / ${s.domain}`;

    root.querySelectorAll('[data-nav]').forEach((b) => b.classList.toggle('active', b.dataset.nav === view));

    document.getElementById('nx-insp-banner').innerHTML = `
      <div class="nx-insp-ic">${s.icon}</div>
      <div>
        <h2>${s.name}</h2>
        <p>${s.subtitle}</p>
      </div>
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
          map.set(activeLayers, row.view);
          if (hoverOut) hoverOut.textContent = `ENFOCADO · ${row.name} (${row.metric})`;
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
        <div>
          <small class="mono">PRIORIDAD DE ANÁLISIS</small>
          <p>${s.priority}</p>
        </div>
      </div>

      <div class="nx-search-row">
        <div class="nx-search-wrap">
          ${IC.search}
          <input type="search" id="nx-search" value="${searchQ.replace(/"/g, '&quot;')}" placeholder="Buscar y volar en mapa...">
        </div>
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
    map?.set(activeLayers, cityView);
    syncLayersUI();
    renderInspector();
  }

  function computeCityView(d) {
    const b = bboxOf(d.capas.suelo.filter((s) => s.k === 1));
    const wrap = document.getElementById('nx-map-wrap');
    const r = wrap ? wrap.getBoundingClientRect() : { width: 780, height: 560 };
    const aspect = Math.max(0.8, r.width / Math.max(300, r.height));
    const fullH = b.w / 1.32;
    const w = Math.max(b.w * 1.15, fullH * aspect * 1.18);
    // Offset slightly right so floating layer checklist on the left never covers downtown
    return { cx: b.cx - w * 0.08, cy: b.cy, w };
  }

  buildShell();
  load().then((d) => {
    geo = d;
    SUBS = buildSubs(d);
    activeLayers = [...SUBS[view].defaultLayers];
    cityView = computeCityView(d);

    const hoverOut = document.getElementById('nx-hover-out');
    hoverOut.textContent = 'Pasa el cursor sobre Bogotá para consultar capas reales del POT 555';

    map = new Mapa(document.getElementById('nx-canvas'), {
      layers: activeLayers,
      view: cityView,
      hud: false,
      onHover: (h) => {
        if (!h) {
          hoverOut.textContent = 'Pasa el cursor sobre Bogotá para consultar capas reales del POT 555';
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

    syncLayersUI();
    renderInspector();
  });
})();
