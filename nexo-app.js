/* ==========================================================================
   nexo-app.js — NEXO / Observatorio Urbano con PLANOS REALES de Bogotá
   Datos: POT Decreto 555 de 2021 (Datos Abiertos Bogotá), TransMilenio S.A.,
   © OpenStreetMap. Todas las cifras se calculan de la geometría (datos/bogota.json).
   Escenario: «Existente» (lo construido hoy) ⇄ «MOT · POT 555» (lo proyectado).
   ========================================================================== */
(() => {
  const root = document.getElementById('nexo-root');
  if (!root || !window.MapaBogota) return;
  const { Mapa, load } = window.MapaBogota;
  const fmt = (n, d = 0) => n.toLocaleString('es-CO', { maximumFractionDigits: d, minimumFractionDigits: d });

  // ── geometría ──
  const lineLen = (l) => { let s = 0; for (let i = 1; i < l.length; i++) s += Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]); return s; };
  const ringArea = (r) => { let s = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) s += (r[j][0] + r[i][0]) * (r[j][1] - r[i][1]); return Math.abs(s / 2); };
  const pip = (p, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { if (((r[i][1] > p[1]) !== (r[j][1] > p[1])) && (p[0] < (r[j][0] - r[i][0]) * (p[1] - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0])) c = !c; } return c; };
  const bbox = (gs) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; gs.forEach((r) => r.forEach(([x, y]) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); })); return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 }; };
  const segD = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1]; const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(a[0] + t * dx - p[0], a[1] + t * dy - p[1]); };

  let D = null, SCEN = null, META = null;
  let scenario = 'base';
  const initHash = location.hash.replace('#', '');
  let view = ['01', '02', '03', '04'].includes(initHash) ? initHash : 'panel';
  let activeRow = null;
  const isStandalone = root.dataset.standalone === 'true';
  let maps = [];
  const thumbs = {};

  root.innerHTML = '<div class="nx-app nx-loading"><div class="nx-load">Cargando planos del POT…</div></div>';

  load().then((d) => {
    D = d; build(); render();
  });

  function build() {
    const C = D.capas, S = D.stats;
    // 01 · ríos principales: longitud y amenaza asociada (polígonos a ≤ 600 m del cauce)
    const RIOS = ['Río Bogotá', 'Río Tunjuelito', 'Río Fucha', 'Río Salitre', 'Río Juan Amarillo', 'Río Torca'];
    const inC = C.inund.map((f) => { const b = bbox(f.g); return { c: [b.cx, b.cy], a: f.g.reduce((s, r) => s + ringArea(r), 0) }; });
    const rios = RIOS.map((n) => C.rios.find((r) => r.n === n)).filter(Boolean).map((r) => {
      const segs = []; r.g.forEach((l) => { for (let i = 1; i < l.length; i++) segs.push([l[i - 1], l[i]]); });
      const amz = inC.filter((f) => segs.some(([a, b]) => segD(f.c, a, b) < 600)).reduce((s, f) => s + f.a, 0) / 1e4;
      return { id: r.n, km: r.g.reduce((s, l) => s + lineLen(l), 0) / 1000, amz };
    });
    const maxAmz = Math.max(...rios.map((r) => r.amz));
    const rank = [...rios].sort((a, b) => b.amz - a.amz);
    const topRio = rank[0].id, segRio = rank[1].id;
    const rowsRios = rios.map((r) => ({ id: r.id, sel: { layer: 'rios', key: 'n', val: r.id }, vals: [r.id, `${fmt(r.km, 1)} km`, `${fmt(r.amz)} ha`, r.amz === maxAmz ? 'Mayor mancha de amenaza' : r.amz > 0 ? 'Amenaza en su ronda' : 'Sin amenaza mapeada'] }));

    // 02 · clasificación del suelo
    const km2 = (k) => C.suelo.filter((s) => s.k === k).reduce((a, s) => a + s.g.reduce((b, r) => b + ringArea(r), 0), 0) / 1e4;
    const su = { u: km2(1), e: km2(2), r: km2(3) }; const tot = su.u + su.e + su.r;
    const rowsSuelo = [
      { id: 's1', sel: { layer: 'suelo', key: 'k', val: 1 }, vals: ['Suelo urbano', `${fmt(su.u)} ha`, `${fmt(su.u / tot * 100, 1)} %`, 'Ciudad consolidada'] },
      { id: 's2', sel: { layer: 'suelo', key: 'k', val: 2 }, vals: ['Suelo de expansión', `${fmt(su.e)} ha`, `${fmt(su.e / tot * 100, 1)} %`, 'Crecimiento planificado'] },
      { id: 's3', sel: { layer: 'suelo', key: 'k', val: 3 }, vals: ['Suelo rural (encuadre)', `${fmt(su.r)} ha`, `${fmt(su.r / tot * 100, 1)} %`, 'Cerros, borde y ruralidad'] },
    ];

    // 03 · movilidad
    const tmBy = {}; C.tm.forEach((t) => { tmBy[t.n] = (tmBy[t.n] || 0) + t.g.reduce((s, l) => s + lineLen(l), 0); });
    const rowsTM = Object.entries(tmBy).sort((a, b) => b[1] - a[1]).map(([n, L]) => ({ id: 'tm-' + n, sel: { layer: 'tm', key: 'n', val: n }, vals: [`Troncal ${n}`, `${fmt(L / 1000, 1)} km`, 'TransMilenio', 'En operación'] }));
    const rowsMetro = C.metro.map((m) => ({ id: 'm-' + m.n, sel: { layer: 'metro', key: 'n', val: m.n }, vals: [m.n, `${fmt(m.len / 1000, 1)} km`, 'Metro', /Línea metro 1/.test(m.n) ? 'En construcción' : 'Proyectada POT 555'] }));

    // 04 · UPL y manzanas del cuidado
    const uplRows = (filter) => C.upl.map((u) => {
      const n = C.cuidado.filter(filter).filter((m) => u.g.some((r) => pip([m.x, m.y], r))).length;
      return { u, n };
    }).filter((x) => x.n > 0).sort((a, b) => b.n - a.n || b.u.area - a.u.area).map(({ u, n }) => ({ id: 'u-' + u.c, sel: { layer: 'upl', key: 'n', val: u.n }, upl: u.n, vals: [`${u.c.replace('UPL', 'UPL ')} · ${u.n}`, `${fmt(u.area / 1e4)} ha`, `${n}`, n >= 3 ? 'Nodo de cuidado' : 'Cobertura parcial'] }));
    const exist = (m) => m.e === 'Existente';

    SCEN = {
      base: {
        label: 'Existente · Bogotá hoy',
        '01': { layers: ['suelo', 'humedal', 'rios'], kpi1Val: `${S.rios}`, kpi1Lbl: 'ríos con nombre en el encuadre', kpi2Val: `${S.humedales}`, kpi2Lbl: 'humedales', priority: `Cruzar las rondas de los ríos con la ocupación urbana: el ${topRio} concentra la mayor mancha de amenaza, seguido del ${segRio}.`, rows: rowsRios },
        '02': { layers: ['suelo'], kpi1Val: `${fmt(su.u)} ha`, kpi1Lbl: 'suelo urbano', kpi2Val: `${fmt(su.e)} ha`, kpi2Lbl: 'suelo de expansión', priority: 'Contrastar la expansión con la Estructura Ecológica Principal y las zonas de amenaza.', rows: rowsSuelo },
        '03': { layers: ['suelo', 'tm', 'cable'], kpi1Val: `${fmt(S.tmKm)} km`, kpi1Lbl: 'troncales TransMilenio', kpi2Val: `${S.tmN}`, kpi2Lbl: 'troncales con trazado', priority: 'La red hoy depende de troncales BRT: la cobertura del sur y el occidente es la más débil.', rows: rowsTM },
        '04': { layers: ['suelo', 'upl', 'cuidado'], cuidado: exist, kpi1Val: `${S.upl}`, kpi1Lbl: 'UPL en el encuadre urbano', kpi2Val: `${S.cuidadoExist}`, kpi2Lbl: 'manzanas del cuidado existentes', priority: 'Identificar las UPL sin manzana del cuidado para priorizar su localización.', rows: uplRows(exist) },
      },
      mot: {
        label: 'MOT · POT 555 proyectado',
        '01': { layers: ['suelo', 'eep', 'humedal', 'inund', 'rios'], kpi1Val: `${fmt(S.eep)} km²`, kpi1Lbl: 'Estructura Ecológica Principal', kpi2Val: `${fmt(S.inund, 1)} km²`, kpi2Lbl: 'amenaza por inundación', priority: `La EEP del POT protege rondas y humedales; la amenaza por desbordamiento se concentra en el ${topRio} y el ${segRio}.`, rows: rowsRios },
        '02': { layers: ['suelo', 'eep'], kpi1Val: `${fmt(su.u)} ha`, kpi1Lbl: 'suelo urbano', kpi2Val: `${fmt(S.eep)} km²`, kpi2Lbl: 'EEP superpuesta', priority: 'El POT condiciona el suelo con la Estructura Ecológica Principal antes de habilitar expansión.', rows: rowsSuelo },
        '03': { layers: ['suelo', 'tm', 'ferrea', 'metro', 'cable'], kpi1Val: `${fmt(S.metroKm)} km`, kpi1Lbl: `red metro en ${S.metroN} trazados`, kpi2Val: `${S.cableN}`, kpi2Lbl: 'cables aéreos POT', priority: 'Metro, RegioTram y cables reestructuran la red hacia el sur y el occidente.', rows: rowsMetro },
        '04': { layers: ['suelo', 'upl', 'cuidado'], cuidado: () => true, kpi1Val: `${S.upl}`, kpi1Lbl: 'UPL en el encuadre urbano', kpi2Val: `${S.cuidado}`, kpi2Lbl: 'manzanas existentes + proyectadas', priority: 'El MOT completa la red del cuidado con manzanas a corto, mediano y largo plazo.', rows: uplRows(() => true) },
      },
    };
    META = {
      '01': { code: '01', name: 'Físico-Hídrico', badge: 'Cuencas', domain: 'POMCA · EEP', shortSub: 'Ríos, humedales, EEP y amenaza', subtitle: 'Red hídrica real de Bogotá, humedales, Estructura Ecológica Principal y amenaza por inundación.', cta: 'Explorar cuencas', vizTitle: 'Plano · red hídrica y amenaza', summary: 'Ríos y humedales de OpenStreetMap; EEP y amenaza del POT Decreto 555 de 2021.', caption: 'Haz clic en un río de la tabla para resaltarlo en el plano. Pasa el cursor sobre el plano.', tableTitle: 'Ríos principales', cols: ['RÍO', 'LONGITUD (ENCUADRE)', 'AMENAZA A ≤ 600 m', 'LECTURA'], ref: 'Fuente: POT Bogotá Decreto 555 de 2021 · © OpenStreetMap. Amenaza: polígonos de desbordamiento cuyo centro está a 600 m o menos del cauce.' },
      '02': { code: '02', name: 'Uso del Suelo', badge: 'POT', domain: 'CLASIFICACIÓN DEL SUELO', shortSub: 'Urbano, expansión y rural', subtitle: 'Clasificación del suelo adoptada por el POT Decreto 555 de 2021.', cta: 'Explorar el suelo', vizTitle: 'Plano · clasificación del suelo', summary: 'Áreas medidas sobre la capa oficial de clasificación del suelo.', caption: 'Haz clic en una clase para resaltarla en el plano.', tableTitle: 'Clasificación del suelo', cols: ['CLASE', 'SUPERFICIE', 'PARTICIPACIÓN', 'LECTURA'], ref: 'Fuente: Clasificación del suelo, POT Decreto 555 de 2021 (Datos Abiertos Bogotá). El suelo rural se mide solo dentro del encuadre urbano.' },
      '03': { code: '03', name: 'Movilidad', badge: 'Red', domain: 'TRANSPORTE MASIVO', shortSub: 'TransMilenio, metro, férrea y cables', subtitle: 'Red de transporte masivo existente y la red estructurante proyectada por el POT.', cta: 'Explorar la red', vizTitle: 'Plano · red de transporte', summary: 'Troncales de TransMilenio S.A.; metro, red férrea y cables del POT Decreto 555 de 2021.', caption: 'Haz clic en una línea de la tabla para resaltarla. Pasa el cursor sobre el metro.', tableTitle: 'Líneas de la red', cols: ['LÍNEA', 'LONGITUD', 'MODO', 'ESTADO'], ref: 'Fuente: Trazados troncales (TransMilenio S.A.) · Red metro, red férrea y cable aéreo (POT Decreto 555 de 2021). Longitudes medidas en el encuadre.' },
      '04': { code: '04', name: 'Gobernanza', badge: 'UPL', domain: 'UPL · SISTEMA DEL CUIDADO', shortSub: 'UPL y manzanas del cuidado', subtitle: 'Unidades de Planeamiento Local y la red de manzanas del cuidado.', cta: 'Explorar UPL', vizTitle: 'Plano · UPL y manzanas del cuidado', summary: 'UPL y manzanas del cuidado oficiales del POT Decreto 555 de 2021.', caption: 'Haz clic en una UPL para resaltarla. Pasa el cursor sobre una manzana para ver su nombre.', tableTitle: 'UPL con manzanas del cuidado', cols: ['UPL', 'ÁREA', 'MANZANAS', 'LECTURA'], ref: 'Fuente: UPL y Manzanas del cuidado, POT Decreto 555 de 2021 (Datos Abiertos Bogotá).' },
    };
  }

  const getD = (code) => ({ ...META[code], ...SCEN[scenario][code] });
  const city = () => { const b = bbox(D.capas.suelo.filter((s) => s.k === 1).flatMap((s) => s.g)); return b; };

  function vizHTML(code, compact) {
    const d = getD(code);
    if (compact) return `<div class="nx-map-mini"><img data-thumb="${code}" alt="Plano ${d.name}"></div>`;
    return `<div class="nx-map-wrap"><canvas class="nx-map" data-map="${code}" aria-label="Plano ${d.name}"></canvas></div>`;
  }

  function mountMaps() {
    maps.forEach((m) => m.destroy()); maps = [];
    root.querySelectorAll('canvas[data-map]').forEach((cv) => {
      const code = cv.dataset.map; const d = getD(code);
      const row = d.rows.find((r) => r.id === activeRow);
      const m = new Mapa(cv, { layers: d.layers, sel: row ? row.sel : null });
      maps.push(m);
      m.ready.then(() => {
        const b = city();
        let v = { cx: b.cx, cy: b.cy, w: Math.max(b.w * 1.1, b.h * 1.08 * m.W / m.H) };
        if (row) {
          const f = D.capas[row.sel.layer].filter((x) => x[row.sel.key] === row.sel.val).flatMap((x) => x.g);
          const fb = bbox(f); v = { cx: fb.cx, cy: fb.cy, w: Math.max(fb.w * 1.35, fb.h * 1.35 * m.W / m.H, 3500) };
        }
        m.cuidadoFiltro = d.cuidado || null;
        m.cur = { ...v, w: v.w * 1.25 }; m.view = v; m.dirty = true;
      });
    });
    root.querySelectorAll('img[data-thumb]').forEach(async (img) => {
      const code = img.dataset.thumb; const d = getD(code); const key = scenario + code;
      if (!thumbs[key]) thumbs[key] = window.renderLente(d.layers, (dd, bb) => { const b = city(); return { cx: b.cx, cy: b.cy, w: Math.max(b.w, b.h) * 1.05 }; }, 420);
      img.src = await thumbs[key];
    });
  }

  function renderPanel() {
    return `
      <div class="nx-hero">
        <h2>El territorio, <strong>conectado.</strong></h2>
        <p>Cuatro subsistemas sobre los planos oficiales del POT de Bogotá.</p>
      </div>
      <div class="nx-sec-bar">
        <span class="mono">PANEL DE SUBSISTEMAS · ${SCEN[scenario].label.toUpperCase()}</span>
        <span class="nx-hint mono">Selecciona una tarjeta para abrir su plano ↗</span>
      </div>
      <div class="nx-card-grid">
        ${['01', '02', '03', '04'].map((code) => {
          const d = getD(code);
          return `
            <article class="nx-card" data-nav="${d.code}" tabindex="0" role="button">
              <div class="nx-card-head">
                <div><span class="nx-code mono">${d.code}</span><h3>${d.name}</h3></div>
                <span class="nx-pill">${d.badge}</span>
              </div>
              <p class="nx-card-sub">${d.shortSub}</p>
              <div class="nx-mini-box">${vizHTML(d.code, true)}</div>
              <div class="nx-card-kpis">
                <div><b>${d.kpi1Val}</b><span>${d.kpi1Lbl}</span></div>
                <div><b style="color:var(--violet);">${d.kpi2Val}</b><span>${d.kpi2Lbl}</span></div>
              </div>
              <div class="nx-card-foot"><span>${d.cta}</span><span>↗</span></div>
            </article>`;
        }).join('')}
      </div>`;
  }

  function renderDetail(code) {
    const d = getD(code);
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
        ${['01', '02', '03', '04'].map((c) => `
          <button type="button" class="nx-tab ${c === code ? 'active' : ''}" data-nav="${c}" role="tab" aria-selected="${c === code}"><span class="mono">${c}</span> ${META[c].name}</button>`).join('')}
      </div>
      <div class="nx-det-grid">
        <div class="nx-panel-box">
          <div class="nx-box-head">
            <h3>${d.vizTitle}</h3>
            <div style="display:flex; gap:8px; align-items:center;">
              ${activeRow ? '<button type="button" class="nx-mini-btn" id="nx-clear-pick">Ver toda la ciudad</button>' : ''}
              <span class="mono nx-micro">${SCEN[scenario].label.toUpperCase()}</span>
            </div>
          </div>
          <div class="nx-viz-stage nx-viz-map">${vizHTML(code, false)}</div>
          <p class="nx-summary">${d.summary}</p>
          <p class="nx-caption">${d.caption}</p>
        </div>
        <aside class="nx-panel-box nx-kpi-col">
          <span class="mono nx-micro">INDICADORES · MEDIDOS EN EL PLANO</span>
          <div class="nx-kpi-big"><b>${d.kpi1Val}</b><span>${d.kpi1Lbl}</span></div>
          <hr class="nx-div">
          <div class="nx-kpi-big"><b style="color:var(--violet);">${d.kpi2Val}</b><span>${d.kpi2Lbl}</span></div>
          <div class="nx-priority"><span class="mono">LECTURA</span><p>${d.priority}</p></div>
        </aside>
      </div>
      <div class="nx-panel-box nx-table-box">
        <div class="nx-box-head">
          <h3>${d.tableTitle}</h3>
          <button type="button" class="nx-mini-btn" id="nx-export-csv">Exportar CSV ↗</button>
        </div>
        <div class="nx-tbl-scroll">
          <table class="nx-table">
            <thead><tr>${d.cols.map((c) => `<th>${c}</th>`).join('')}</tr></thead>
            <tbody>
              ${d.rows.map((r) => `
                <tr class="${activeRow === r.id ? 'on' : ''}" data-pick="${r.id}">
                  <td><strong>${r.vals[0]}</strong></td><td>${r.vals[1]}</td><td class="nx-hi mono">${r.vals[2]}</td><td>${r.vals[3]}</td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>
        <p class="nx-ref">${d.ref}</p>
      </div>`;
  }

  function render() {
    root.innerHTML = `
      <div class="nx-app" id="nexo-app-shell">
        <aside class="nx-rail" aria-label="Navegación NEXO">
          <button type="button" class="nx-brand-ic" data-nav="panel" title="NEXO Panel"><i></i><i></i><i></i><i></i></button>
          <button type="button" class="nx-rail-btn ${view === 'panel' ? 'active' : ''}" data-nav="panel" title="Panel general">⊞</button>
          <span class="nx-rail-sep"></span>
          ${['01', '02', '03', '04'].map((c) => `<button type="button" class="nx-rail-btn mono ${view === c ? 'active' : ''}" data-nav="${c}" title="${META[c].name}">${c}</button>`).join('')}
          <span class="nx-rail-urb mono">BOG</span>
        </aside>
        <div class="nx-main">
          <header class="nx-top">
            <div class="nx-top-brand"><strong>NEXO</strong><span class="mono">/ OBSERVATORIO URBANO · BOGOTÁ</span></div>
            <div class="nx-top-right">
              <button type="button" class="nx-scope-pill mono" id="nx-toggle-scen" title="Cambiar entre lo existente y lo proyectado por el POT">${SCEN[scenario].label} ⇄</button>
              ${isStandalone ? '<a href="index.html#plataforma" class="nx-back-btn">← Volver al sitio</a>' : ''}
            </div>
          </header>
          <div class="nx-body">${view === 'panel' ? renderPanel() : renderDetail(view)}</div>
          <footer class="nx-foot">
            <span><strong>NEXO</strong> / Planos: POT Decreto 555 de 2021 · TransMilenio S.A. · © OpenStreetMap</span>
            <span class="mono">Cifras calculadas sobre la geometría oficial</span>
          </footer>
        </div>
      </div>`;

    root.querySelectorAll('[data-nav]').forEach((el) => {
      const go = () => { const next = el.dataset.nav; if (next !== view) { view = next; activeRow = null; history.replaceState(null, '', next === 'panel' ? location.pathname : `#${next}`); render(); } };
      el.addEventListener('click', go);
      el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    });
    root.querySelectorAll('[data-pick]').forEach((el) => el.addEventListener('click', (e) => { e.stopPropagation(); activeRow = activeRow === el.dataset.pick ? null : el.dataset.pick; render(); }));
    root.querySelector('#nx-toggle-scen')?.addEventListener('click', () => { scenario = scenario === 'base' ? 'mot' : 'base'; activeRow = null; render(); });
    root.querySelector('#nx-clear-pick')?.addEventListener('click', () => { activeRow = null; render(); });
    root.querySelector('#nx-export-csv')?.addEventListener('click', () => {
      if (view === 'panel') return;
      const d = getD(view);
      const lines = [d.cols.join(',')].concat(d.rows.map((r) => r.vals.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')));
      const blob = new Blob(['﻿' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `nexo-${d.code}-${scenario}.csv`; a.click(); URL.revokeObjectURL(a.href);
    });
    mountMaps();
  }
})();
