/* Matriz de integración → plano real. Al presionar una fila se abre el plano de Bogotá
   con las capas oficiales del POT 555 que corresponden a ese subsistema y a su desacople. */
(() => {
  const tbody = document.getElementById('matrix-tbody');
  if (!tbody || !window.MapaBogota) return;
  const { Mapa, load } = window.MapaBogota;
  const fmt = (n, d = 0) => n.toLocaleString('es-CO', { maximumFractionDigits: d, minimumFractionDigits: d });
  const tw = tbody.closest('.table-wrapper');
  const box = document.createElement('div'); box.className = 'mx-box'; tw.before(box); box.appendChild(tw);
  const ov = document.createElement('div'); ov.className = 'mot-mapa mx-mapa'; ov.setAttribute('aria-hidden', 'true');
  ov.innerHTML = `<canvas></canvas>
    <div class="mm-head"><span class="mm-k" id="mx-k"></span><h4 id="mx-t"></h4><p id="mx-d"></p><p class="mx-int" id="mx-i"></p></div>
    <button type="button" class="mm-x">← Volver a la matriz</button>
    <div class="mm-stats" id="mx-s"></div><div class="mm-leg" id="mx-l"></div>`;
  box.appendChild(ov);
  const L = (c, t, k = 'l') => `<span><i class="${k}" style="--c:${c}"></i>${t}</span>`;
  const CFG = (S) => ({
    'Físico-Hídrico': { l: ['suelo', 'upl', 'rios', 'humedal', 'inund'], v: 'tunj', t: 'Amenaza por inundación sobre barrios consolidados',
      g: [L('rgba(255,90,80,.75)', 'Amenaza cat. 3', 'a'), L('rgba(255,150,70,.7)', 'Amenaza cat. 2', 'a'), L('rgba(255,210,90,.6)', 'Amenaza cat. 1', 'a'), L('rgba(212,242,92,.3)', 'Suelo urbano', 'a'), L('#5fd4b0', 'Ríos'), L('rgba(220,240,200,.7)', 'Límite de UPL')],
      s: [[`${fmt(S.inund, 1)} km²`, 'amenaza por inundación'], [S.rios, 'ríos con nombre'], [S.humedales, 'humedales']] },
    'Uso del Suelo y Riesgo': { l: ['suelo', 'eep', 'inund'], v: 'city', t: 'Clasificación del suelo frente a la amenaza',
      g: [L('rgba(212,242,92,.3)', 'Suelo urbano', 'a'), L('rgba(255,181,71,.55)', 'Suelo de expansión', 'a'), L('rgba(60,110,90,.6)', 'Suelo rural', 'a'), L('rgba(63,191,138,.6)', 'Estructura Ecológica Principal', 'a'), L('rgba(255,90,80,.75)', 'Amenaza por inundación', 'a')],
      s: [[`${fmt(S.urbano * 100)} ha`, 'suelo urbano'], [`${fmt(S.expansion * 100)} ha`, 'expansión'], [`${fmt(S.inund, 1)} km²`, 'amenaza']] },
    'Movilidad e Infraestructura': { l: ['suelo', 'tm', 'ferrea', 'metro', 'cable'], v: 'city', t: 'Red de transporte estructurante',
      g: [L('#ffb547', 'Metro línea 1'), L('#5fe0b0', 'Otras líneas de metro (POT)'), L('#e6ecff', 'Red férrea · RegioTram', 'd'), L('#ff8f7a', 'Cable aéreo', 'p'), L('rgba(230,236,255,.6)', 'Troncales TransMilenio')],
      s: [[`${fmt(S.tmKm)} km`, 'troncales TransMilenio'], [`${fmt(S.metroKm)} km`, 'red metro POT'], [S.cableN, 'cables aéreos']] },
    'Gobernanza y Social': { l: ['suelo', 'upl', 'cuidado'], v: 'city', t: 'Unidades de planeación local y Sistema del Cuidado',
      g: [L('rgba(220,240,200,.7)', 'Límite de UPL'), L('#ff8f7a', 'Manzana del cuidado existente', 'c'), L('#ff8f7a', 'Manzana del cuidado proyectada', 'r'), L('rgba(212,242,92,.3)', 'Suelo urbano', 'a')],
      s: [[S.upl, 'UPL'], [S.cuidado, 'manzanas del cuidado'], [S.cuidadoExist, 'existentes']] },
  });
  let C = null, D = null, map = null;
  load().then((d) => { D = d; C = CFG(d.stats); });
  const bbox = (feats, f = () => true) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; feats.filter(f).forEach((q) => q.g.forEach((r) => r.forEach(([x, y]) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }))); return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 }; };

  function abrir(tr) {
    const cells = tr.querySelectorAll('th, td'); const sub = cells[0].textContent.trim();
    if (!C || !C[sub]) return;
    const c = C[sub];
    ov.querySelector('#mx-k').textContent = `${sub} · plano real POT Decreto 555`;
    ov.querySelector('#mx-t').textContent = c.t;
    ov.querySelector('#mx-d').innerHTML = `<b>Desacople:</b> ${cells[4].textContent.trim()}`;
    const rec = document.getElementById('matrix-row-detail'); const p = rec && rec.querySelector('p');
    ov.querySelector('#mx-i').innerHTML = p ? `<b>Intervención sistémica:</b> ${p.textContent}` : '';
    ov.querySelector('#mx-s').innerHTML = c.s.map(([v, l]) => `<span><b>${v}</b>${l}</span>`).join('');
    ov.querySelector('#mx-l').innerHTML = '<b>Convenciones</b>' + c.g.join('');
    box.classList.add('abierto'); ov.classList.add('on'); ov.setAttribute('aria-hidden', 'false');
    setTimeout(() => window.scrollTo({ top: box.getBoundingClientRect().top + scrollY - 90, behavior: 'smooth' }), 60);
    const cv = ov.querySelector('canvas');
    if (!map) map = new Mapa(cv, { layers: c.l });
    map.ready.then(() => {
      map.resize();
      let b = bbox(D.capas.suelo, (s) => s.k === 1);
      if (c.v === 'tunj') { const big = D.capas.inund.filter((f) => f.k === 3).map((f) => bbox([f])).sort((a, q) => q.w * q.h - a.w * a.h)[0]; b = { ...big, w: Math.max(big.w, big.h) * 1.6, h: Math.max(big.w, big.h) * 1.1 }; }
      const w = Math.max(b.w * 1.2, b.h * 1.15 * map.W / map.H);
      const v = { cx: b.cx + w * 0.06, cy: b.cy, w };
      map.cur = { ...v, w: v.w * 1.4 }; map.set(c.l, v);
    });
  }
  const cerrar = () => { ov.classList.remove('on'); box.classList.remove('abierto'); ov.setAttribute('aria-hidden', 'true'); };
  ov.querySelector('.mm-x').addEventListener('click', cerrar);
  // después del manejador de app.js, para tomar también la intervención recomendada
  tbody.addEventListener('click', (e) => { const tr = e.target.closest('tr'); if (tr) setTimeout(() => abrir(tr), 0); });
  const cap = document.getElementById('matrix-caption'); if (cap) cap.textContent = 'Ordena haciendo clic en encabezados · Presiona una fila para abrir su plano real de Bogotá.';
})();
