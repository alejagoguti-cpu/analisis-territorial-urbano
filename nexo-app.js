/* ==========================================================================
   nexo-app.js — Plataforma Real NEXO / Observatorio Urbano
   Implementación funcional de las 5 pantallas del prototipo Ingeniería y
   Urbanismo (Panel + 01 Físico-Hídrico, 02 Uso del Suelo, 03 Movilidad,
   04 Gobernanza) con estética morado–índigo y vidrio de la landing.
   ========================================================================== */

(() => {
  const root = document.getElementById('nexo-root');
  if (!root) return;

  const DATA = {
    '01': {
      code: '01',
      name: 'Físico-Hídrico',
      badge: 'Seguimiento',
      domain: 'POMCA',
      shortSub: 'POMCA · Cuencas y estructura ecológica',
      subtitle: 'Cuencas, conectividad ecológica y seguimiento del recurso hídrico.',
      cta: 'Explorar cuencas',
      vizTitle: 'Estructura hídrica del territorio',
      summary: '12 microcuencas organizadas en cuatro sectores de análisis.',
      caption: 'Esquema territorial · Haz clic en un sector o fila para resaltarlo',
      kpi1Val: '12', kpi1Lbl: 'microcuencas',
      kpi2Val: '84%', kpi2Lbl: 'cobertura de monitoreo',
      priority: 'Cruzar la cobertura de monitoreo con las áreas de ocupación urbana.',
      tableTitle: 'Seguimiento por sector',
      cols: ['SECTOR', 'MICROCUENCAS', 'COBERTURA', 'LECTURA'],
      rows: [
        { id: 'norte', vals: ['Norte', '4', '92%', 'Cobertura alta'] },
        { id: 'centro', vals: ['Centro', '3', '88%', 'Cobertura alta'] },
        { id: 'oriente', vals: ['Oriente', '3', '80%', 'Ampliar monitoreo'] },
        { id: 'sur', vals: ['Sur', '2', '76%', 'Ampliar monitoreo'] }
      ],
      ref: 'Referencia temática: POMCA · Cuencas y estructura ecológica.'
    },
    '02': {
      code: '02',
      name: 'Uso del Suelo',
      badge: 'Planificación',
      domain: 'POT',
      shortSub: 'POT · Ordenamiento y ocupación',
      subtitle: 'Una lectura de la distribución del suelo y su vocación territorial.',
      cta: 'Explorar usos del suelo',
      vizTitle: 'Mosaico de usos del suelo',
      summary: '2.450 hectáreas distribuidas en cuatro categorías de uso.',
      caption: 'Distribución esquemática · Cada celda representa una manzana (clic para filtrar)',
      kpi1Val: '2.450 ha', kpi1Lbl: 'superficie urbana',
      kpi2Val: '38%', kpi2Lbl: 'suelo residencial',
      priority: 'Contrastar los usos residenciales con las zonas de protección hídrica.',
      tableTitle: 'Distribución por categoría',
      cols: ['CATEGORÍA', 'SUPERFICIE', 'PARTICIPACIÓN', 'LECTURA'],
      rows: [
        { id: 'res', vals: ['Residencial', '931 ha', '38%', 'Uso predominante'] },
        { id: 'pro', vals: ['Protección', '661,5 ha', '27%', 'Estructura ecológica'] },
        { id: 'mix', vals: ['Mixto', '514,5 ha', '21%', 'Diversidad de usos'] },
        { id: 'dot', vals: ['Dotacional', '343 ha', '14%', 'Servicios urbanos'] }
      ],
      ref: 'Referencia temática: POT · Clasificación ilustrativa, no normativa.'
    },
    '03': {
      code: '03',
      name: 'Movilidad',
      badge: 'Hora pico',
      domain: 'TRÁFICO / ORIGEN-DESTINO',
      shortSub: 'Tráfico / Origen-Destino',
      subtitle: 'Demanda de viajes y conexiones entre los sectores de la ciudad.',
      cta: 'Explorar flujos',
      vizTitle: 'Perfil diario de la demanda',
      summary: '18.400 viajes diarios en las cuatro relaciones origen-destino.',
      caption: 'Perfil de intensidad relativo · Pico de demanda a las 08:00 (clic en corredor)',
      kpi1Val: '32 min', kpi1Lbl: 'tiempo medio de viaje',
      kpi2Val: '18,4 mil', kpi2Lbl: 'viajes por día',
      priority: 'Priorizar el análisis del corredor Norte → Centro en la hora pico.',
      tableTitle: 'Relaciones origen-destino',
      cols: ['CORREDOR', 'VIAJES / DÍA', 'TIEMPO MEDIO', 'LECTURA'],
      rows: [
        { id: 'nc', vals: ['Norte → Centro', '4.200', '38 min', 'Demanda en hora pico'] },
        { id: 'sc', vals: ['Sur → Centro', '3.800', '30 min', 'Conexión urbana'] },
        { id: 'oc', vals: ['Oriente → Centro', '5.600', '28 min', 'Mayor volumen diario'] },
        { id: 'wc', vals: ['Occidente → Centro', '4.800', '32 min', 'Conexión urbana'] }
      ],
      ref: 'Referencia temática: movilidad · Demanda y tiempos ilustrativos.'
    },
    '04': {
      code: '04',
      name: 'Gobernanza',
      badge: 'Articulación',
      domain: 'STAKEHOLDERS',
      shortSub: 'Stakeholders · Actores y articulación',
      subtitle: 'Actores, vínculos de colaboración y espacios de decisión compartida.',
      cta: 'Explorar actores',
      vizTitle: 'Red de articulación territorial',
      summary: '48 actores agrupados por sector en seis mesas de trabajo.',
      caption: 'Red esquemática · Los nodos representan grupos de actores (clic para filtrar)',
      kpi1Val: '48', kpi1Lbl: 'actores identificados',
      kpi2Val: '6', kpi2Lbl: 'mesas de trabajo',
      priority: 'Integrar las mesas sectoriales para coordinar las decisiones territoriales.',
      tableTitle: 'Participación por sector',
      cols: ['SECTOR', 'ACTORES', 'MESAS', 'ROL EN LA RED'],
      rows: [
        { id: 'pub', vals: ['Público', '18', '2', 'Coordinación institucional'] },
        { id: 'com', vals: ['Comunidad', '16', '2', 'Participación territorial'] },
        { id: 'pri', vals: ['Privado', '14', '2', 'Articulación productiva'] }
      ],
      ref: 'Referencia temática: stakeholders · Red de colaboración ilustrativa.'
    }
  };

  // 36 cells (9x4): 14 res (38%), 10 pro (27%), 7 mix (21%), 5 dot (14%)
  const MOSAIC = [
    'pro','pro','res','res','res','mix','res','res','pro',
    'pro','res','res','mix','dot','mix','res','pro','pro',
    'res','res','mix','dot','dot','mix','res','res','pro',
    'pro','res','res','mix','dot','mix','dot','res','pro'
  ];
  const MOSAIC_COLORS = {
    res: '#7c6cff',
    pro: '#5fe0b0',
    mix: '#5b8cff',
    dot: '#c4b5fd'
  };

  // 15 hourly bars (06:00 to 20:00)
  const DEMAND_BARS = [34, 58, 96, 82, 64, 52, 60, 56, 48, 54, 68, 84, 92, 66, 40];

  let view = 'panel'; // 'panel' | '01' | '02' | '03' | '04'
  let activeRow = null;

  function renderViz01(compact = false) {
    const h = compact ? 116 : 190;
    const pts = [
      { id: 'norte', x: 64, y: 38, lbl: 'Norte · 92%' },
      { id: 'centro', x: 136, y: 74, lbl: 'Centro · 88%' },
      { id: 'oriente', x: 204, y: 54, lbl: 'Oriente · 80%' },
      { id: 'sur', x: 256, y: 112, lbl: 'Sur · 76%' }
    ];
    return `
      <div class="nx-viz-split ${compact ? 'is-mini' : ''}">
        <svg viewBox="0 0 320 150" class="nx-svg" style="height:${h}px">
          <defs>
            <linearGradient id="nx-rv" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#9b8cff"/><stop offset="100%" stop-color="#5fd4e6"/>
            </linearGradient>
          </defs>
          <path d="M24 34 L126 14 L268 28 L302 98 L216 138 L62 126 Z" fill="rgba(106,92,255,0.10)" stroke="rgba(155,140,255,0.32)" stroke-width="1.2"/>
          <path d="M36 96 Q98 62 150 74 T288 54" fill="none" stroke="rgba(155,140,255,0.28)" stroke-width="1.2" stroke-dasharray="3 4"/>
          <path d="M32 42 C92 48, 114 82, 168 78 C220 74, 240 108, 286 116" fill="none" stroke="url(#nx-rv)" stroke-width="3.2" stroke-linecap="round"/>
          ${pts.map((p) => {
            const on = activeRow === p.id;
            return `<g class="nx-hit" data-pick="${p.id}" style="cursor:pointer;">
              <circle cx="${p.x}" cy="${p.y}" r="${on ? 12 : 8}" fill="rgba(155,140,255,${on ? 0.35 : 0.16})"/>
              <circle cx="${p.x}" cy="${p.y}" r="${on ? 5 : 3.8}" fill="${on ? '#5fd4e6' : '#9b8cff'}" stroke="#fff" stroke-width="1"/>
              ${compact ? '' : `<text x="${p.x}" y="${p.y - 12}" text-anchor="middle" fill="#eef1ff" font-size="9.5" font-weight="600">${p.lbl}</text>`}
            </g>`;
          }).join('')}
        </svg>
        <div class="nx-viz-meta">
          <span class="nx-micro">RED HÍDRICA</span>
          <b class="nx-big-num">12</b>
          <span class="nx-muted">microcuencas</span>
          <span class="nx-leg"><i style="background:#9b8cff;"></i>Cauce principal</span>
        </div>
      </div>
    `;
  }

  function renderViz02(compact = false) {
    return `
      <div class="nx-viz-split ${compact ? 'is-mini' : ''}">
        <div class="nx-mosaic">
          ${MOSAIC.map((cat) => {
            const dim = activeRow && activeRow !== cat;
            return `<button type="button" class="nx-cell ${dim ? 'dim' : ''}" data-pick="${cat}" style="background:${MOSAIC_COLORS[cat]};" aria-label="Uso ${cat}"></button>`;
          }).join('')}
        </div>
        <div class="nx-viz-meta">
          <span class="nx-micro">DISTRIBUCIÓN</span>
          <span class="nx-leg nx-hit ${activeRow === 'res' ? 'on' : ''}" data-pick="res"><i style="background:${MOSAIC_COLORS.res};"></i>Residencial <b>38%</b></span>
          <span class="nx-leg nx-hit ${activeRow === 'pro' ? 'on' : ''}" data-pick="pro"><i style="background:${MOSAIC_COLORS.pro};"></i>Protección <b>27%</b></span>
          <span class="nx-leg nx-hit ${activeRow === 'mix' ? 'on' : ''}" data-pick="mix"><i style="background:${MOSAIC_COLORS.mix};"></i>Mixto <b>21%</b></span>
          <span class="nx-leg nx-hit ${activeRow === 'dot' ? 'on' : ''}" data-pick="dot"><i style="background:${MOSAIC_COLORS.dot};"></i>Dotacional <b>14%</b></span>
        </div>
      </div>
    `;
  }

  function renderViz03(compact = false) {
    const corr = DATA['03'].rows.find((r) => r.id === activeRow) || DATA['03'].rows[0];
    return `
      <div class="nx-viz-split ${compact ? 'is-mini' : ''}">
        <div class="nx-bars-wrap">
          <div class="nx-bars">
            ${DEMAND_BARS.map((v, i) => {
              const peak = i === 2 || i === 12;
              return `<span class="nx-bar ${peak ? 'peak' : ''}" style="height:${v}%;" title="${6 + i}:00 · intensidad ${v}%"></span>`;
            }).join('')}
          </div>
          <div class="nx-axis mono"><span>06:00</span><span>12:00</span><span>20:00</span></div>
        </div>
        <div class="nx-viz-meta">
          <span class="nx-micro">CORREDOR EN HORA PICO</span>
          <b style="font-size:15px; color:#fff;">${corr.vals[0]}</b>
          <span style="color:var(--violet); font-weight:700; font-size:13px;">${corr.vals[1]} viajes / día</span>
          <span class="nx-muted">Pico de demanda · 08:00</span>
        </div>
      </div>
    `;
  }

  function renderViz04(compact = false) {
    const h = compact ? 116 : 190;
    const nodes = [
      { id: 'pub', x: 96, y: 38, col: '#9b8cff', lbl: 'Público' },
      { id: 'pub', x: 224, y: 38, col: '#9b8cff', lbl: 'CAR / POT' },
      { id: 'com', x: 56, y: 92, col: '#5fe0b0', lbl: 'Comunidad' },
      { id: 'com', x: 112, y: 128, col: '#5fe0b0', lbl: 'Cabildos' },
      { id: 'pri', x: 262, y: 92, col: '#5b8cff', lbl: 'Privado' },
      { id: 'pri', x: 208, y: 128, col: '#5b8cff', lbl: 'Gremios' },
      { id: 'pub', x: 160, y: 24, col: '#9b8cff', lbl: 'Mesas' }
    ];
    return `
      <div class="nx-viz-split ${compact ? 'is-mini' : ''}">
        <svg viewBox="0 0 320 150" class="nx-svg" style="height:${h}px">
          ${nodes.map((n) => {
            const dim = activeRow && activeRow !== n.id;
            return `<line x1="160" y1="78" x2="${n.x}" y2="${n.y}" stroke="${n.col}" stroke-opacity="${dim ? 0.12 : 0.45}" stroke-width="1.4"/>`;
          }).join('')}
          <circle cx="160" cy="78" r="16" fill="rgba(106,92,255,0.28)" stroke="#9b8cff" stroke-width="2"/>
          <circle cx="160" cy="78" r="5" fill="#fff"/>
          ${nodes.map((n) => {
            const dim = activeRow && activeRow !== n.id;
            return `<g class="nx-hit" data-pick="${n.id}" style="cursor:pointer; opacity:${dim ? 0.25 : 1};">
              <circle cx="${n.x}" cy="${n.y}" r="7" fill="#090d28" stroke="${n.col}" stroke-width="1.8"/>
              ${compact ? '' : `<text x="${n.x}" y="${n.y - 10}" text-anchor="middle" fill="#eef1ff" font-size="9" font-weight="600">${n.lbl}</text>`}
            </g>`;
          }).join('')}
        </svg>
        <div class="nx-viz-meta">
          <span class="nx-micro">RED DE ACTORES</span>
          <span class="nx-leg nx-hit ${activeRow === 'pub' ? 'on' : ''}" data-pick="pub"><i style="background:#9b8cff;"></i>Público <b>18</b></span>
          <span class="nx-leg nx-hit ${activeRow === 'com' ? 'on' : ''}" data-pick="com"><i style="background:#5fe0b0;"></i>Comunidad <b>16</b></span>
          <span class="nx-leg nx-hit ${activeRow === 'pri' ? 'on' : ''}" data-pick="pri"><i style="background:#5b8cff;"></i>Privado <b>14</b></span>
        </div>
      </div>
    `;
  }

  function renderViz(code, compact = false) {
    if (code === '01') return renderViz01(compact);
    if (code === '02') return renderViz02(compact);
    if (code === '03') return renderViz03(compact);
    return renderViz04(compact);
  }

  function renderPanel() {
    return `
      <div class="nx-hero">
        <h2>El territorio, <strong>conectado.</strong></h2>
        <p>Cuatro subsistemas. Una mirada integral para planificar la ciudad.</p>
      </div>
      <div class="nx-sec-bar">
        <span class="mono">PANEL DE SUBSISTEMAS</span>
        <span class="nx-hint mono">Selecciona una tarjeta para explorar ↗</span>
      </div>
      <div class="nx-card-grid">
        ${Object.values(DATA).map((d) => `
          <article class="nx-card" data-nav="${d.code}" tabindex="0" role="button">
            <div class="nx-card-head">
              <div><span class="nx-code mono">${d.code}</span><h3>${d.name}</h3></div>
              <span class="nx-pill">${d.badge}</span>
            </div>
            <p class="nx-card-sub">${d.shortSub}</p>
            <div class="nx-mini-box">${renderViz(d.code, true)}</div>
            <div class="nx-card-kpis">
              <div><b>${d.kpi1Val}</b><span>${d.kpi1Lbl}</span></div>
              <div><b style="color:var(--violet);">${d.kpi2Val}</b><span>${d.kpi2Lbl}</span></div>
            </div>
            <div class="nx-card-foot"><span>${d.cta}</span><span>↗</span></div>
          </article>
        `).join('')}
      </div>
    `;
  }

  function renderDetail(code) {
    const d = DATA[code];
    return `
      <div class="nx-det-head">
        <div>
          <span class="nx-crumb mono">Panel / ${d.code} · ${d.domain}</span>
          <h2>${d.name}</h2>
          <p>${d.subtitle}</p>
        </div>
        <button type="button" class="nx-back-btn" data-nav="panel">← Volver al panel</button>
      </div>

      <div class="nx-tabs" role="tablist">
        ${Object.values(DATA).map((t) => `
          <button type="button" class="nx-tab ${t.code === code ? 'active' : ''}" data-nav="${t.code}" role="tab" aria-selected="${t.code === code}">
            <span class="mono">${t.code}</span> ${t.name}
          </button>
        `).join('')}
      </div>

      <div class="nx-det-grid">
        <div class="nx-panel-box">
          <div class="nx-box-head">
            <h3>${d.vizTitle}</h3>
            <span class="mono nx-micro">LECTURA DEL SUBSISTEMA / ${d.code}</span>
          </div>
          <div class="nx-viz-stage">${renderViz(d.code, false)}</div>
          <p class="nx-summary">${d.summary}</p>
          <p class="nx-caption">${d.caption}</p>
        </div>

        <aside class="nx-panel-box nx-kpi-col">
          <span class="mono nx-micro">INDICADORES CLAVE</span>
          <div class="nx-kpi-big"><b>${d.kpi1Val}</b><span>${d.kpi1Lbl}</span></div>
          <hr class="nx-div">
          <div class="nx-kpi-big"><b style="color:var(--violet);">${d.kpi2Val}</b><span>${d.kpi2Lbl}</span></div>
          <div class="nx-priority">
            <span class="mono">PRIORIDAD DE ANÁLISIS</span>
            <p>${d.priority}</p>
          </div>
        </aside>
      </div>

      <div class="nx-panel-box nx-table-box">
        <div class="nx-box-head">
          <h3>${d.tableTitle}</h3>
          <span class="mono nx-micro">ESCENARIO DEMO</span>
        </div>
        <div class="nx-tbl-scroll">
          <table class="nx-table">
            <thead><tr>${d.cols.map((c) => `<th>${c}</th>`).join('')}</tr></thead>
            <tbody>
              ${d.rows.map((r) => `
                <tr class="${activeRow === r.id ? 'on' : ''}" data-pick="${r.id}">
                  <td><strong>${r.vals[0]}</strong></td>
                  <td>${r.vals[1]}</td>
                  <td class="nx-hi mono">${r.vals[2]}</td>
                  <td>${r.vals[3]}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        <p class="nx-ref">${d.ref}</p>
      </div>
    `;
  }

  function render() {
    root.innerHTML = `
      <div class="nx-app" id="nexo-app-shell">
        <aside class="nx-rail" aria-label="Navegación NEXO">
          <button type="button" class="nx-brand-ic" data-nav="panel" title="NEXO Panel">
            <i></i><i></i><i></i><i></i>
          </button>
          <button type="button" class="nx-rail-btn ${view === 'panel' ? 'active' : ''}" data-nav="panel" title="Panel general">⊞</button>
          <span class="nx-rail-sep"></span>
          ${['01', '02', '03', '04'].map((c) => `
            <button type="button" class="nx-rail-btn mono ${view === c ? 'active' : ''}" data-nav="${c}" title="${DATA[c].name}">${c}</button>
          `).join('')}
          <span class="nx-rail-urb mono">URB</span>
        </aside>

        <div class="nx-main">
          <header class="nx-top">
            <div class="nx-top-brand">
              <strong>NEXO</strong>
              <span class="mono">/ OBSERVATORIO URBANO</span>
            </div>
            <div class="nx-top-right">
              <span class="nx-scope-pill mono">Ámbito urbano · Escenario demo</span>
            </div>
          </header>

          <div class="nx-body">
            ${view === 'panel' ? renderPanel() : renderDetail(view)}
          </div>

          <footer class="nx-foot">
            <span><strong>NEXO</strong> / Inteligencia para el territorio</span>
            <span class="mono">Datos ilustrativos · Plataforma interactiva en vivo</span>
          </footer>
        </div>
      </div>
    `;

    root.querySelectorAll('[data-nav]').forEach((el) => {
      el.addEventListener('click', () => {
        const next = el.dataset.nav;
        if (next !== view) { view = next; activeRow = null; render(); }
      });
    });

    root.querySelectorAll('[data-pick]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        if (view === 'panel') return;
        const id = el.dataset.pick;
        activeRow = activeRow === id ? null : id;
        render();
      });
    });
  }

  render();

  // Fullscreen button wiring
  document.getElementById('figma-fs-btn')?.addEventListener('click', () => {
    const shell = document.getElementById('nexo-app-shell');
    if (!shell) return;
    if (document.fullscreenElement) document.exitFullscreen?.();
    else shell.requestFullscreen?.();
  });
})();
