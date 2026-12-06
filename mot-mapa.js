/* Árbol del MOT → plano real. Al hacer clic en un reto, una política o una copa,
   se abre el mapa de Bogotá con las capas oficiales del POT 555 que le corresponden,
   cifras calculadas sobre la geometría y convenciones. */
(() => {
  const host = document.getElementById('mot-tree');
  if (!host || !window.MapaBogota) return;
  const box = host.closest('.mot-tree-box'); box.style.position = 'relative';
  const { Mapa, load } = window.MapaBogota;
  const fmt = (n, d = 0) => n.toLocaleString('es-CO', { maximumFractionDigits: d, minimumFractionDigits: d });
  const ov = document.createElement('div'); ov.className = 'mot-mapa'; ov.setAttribute('aria-hidden', 'true');
  ov.innerHTML = `<canvas></canvas>
    <div class="mm-head"><span class="mm-k">Plano real · POT Decreto 555 de 2021</span><h4 id="mm-t">—</h4><p id="mm-d"></p></div>
    <button type="button" class="mm-x">← Volver al árbol</button>
    <div class="mm-stats" id="mm-s"></div>
    <div class="mm-leg" id="mm-l"></div>`;
  box.appendChild(ov);
  let map = null;
  const L = (c, t, k = 'l') => `<span><i class="${k}" style="--c:${c}"></i>${t}</span>`;
  const LEG = {
    agua: [L('rgba(63,191,138,.6)', 'Estructura Ecológica Principal', 'a'), L('rgba(95,212,176,.8)', 'Humedales', 'a'), L('#5fd4b0', 'Ríos')],
    upl: [L('rgba(220,240,200,.7)', 'Límite de UPL')],
    mov: [L('#ffb547', 'Metro línea 1'), L('#5fe0b0', 'Otras líneas de metro (POT)'), L('#e6ecff', 'Red férrea · RegioTram', 'd'), L('#ff8f7a', 'Cable aéreo', 'p'), L('rgba(230,236,255,.6)', 'Troncales TransMilenio')],
    cui: [L('#ff8f7a', 'Manzana existente', 'c'), L('#ff8f7a', 'Manzana proyectada', 'r')],
    ries: [L('rgba(255,90,80,.75)', 'Amenaza cat. 3', 'a'), L('rgba(255,150,70,.7)', 'Amenaza cat. 2', 'a'), L('rgba(255,210,90,.6)', 'Amenaza cat. 1', 'a'), L('#5fd4b0', 'Ríos')],
    sue: [L('rgba(212,242,92,.3)', 'Suelo urbano', 'a'), L('rgba(255,181,71,.55)', 'Suelo de expansión', 'a'), L('rgba(60,110,90,.6)', 'Suelo rural', 'a')],
    fer: [L('#e6ecff', 'Red férrea · RegioTram', 'd'), L('#5fd4b0', 'Ríos')],
  };
  // qué muestra cada elemento del árbol
  const CFG = (S) => ({
    ms: { t: 'Integración multiescalar', d: 'Estructura ecológica regional, humedales, ríos y Unidades de Planeamiento Local.', l: ['suelo', 'eep', 'humedal', 'rios', 'upl'], g: [...LEG.agua, ...LEG.upl], s: [[`${fmt(S.eep)} km²`, 'EEP'], [S.humedales, 'humedales'], [S.upl, 'UPL']] },
    mv: { t: 'Red de movilidad descarbonizada', d: 'Metro, RegioTram, cables y troncales de TransMilenio.', l: ['suelo', 'tm', 'ferrea', 'metro', 'cable'], g: LEG.mov, s: [[`${fmt(S.metroKm)} km`, 'metro POT'], [`${fmt(S.ferreaKm)} km`, 'red férrea'], [S.cableN, 'cables'], [`${fmt(S.tmKm)} km`, 'TransMilenio']] },
    cu: { t: 'Sistema del cuidado', d: 'Manzanas del cuidado existentes y proyectadas sobre las UPL.', l: ['suelo', 'upl', 'cuidado'], g: [...LEG.cui, ...LEG.upl], s: [[S.cuidado, 'manzanas'], [S.cuidadoExist, 'existentes'], [S.cuidado - S.cuidadoExist, 'proyectadas']] },
    p1: { t: 'Movilidad sostenible', d: 'La política se materializa en la red estructurante de transporte masivo.', ref: 'mv' },
    p2: { t: 'Reverdecimiento', d: 'Estructura Ecológica Principal y humedales como soporte del territorio.', l: ['suelo', 'eep', 'humedal', 'rios'], g: LEG.agua, s: [[`${fmt(S.eep)} km²`, 'EEP'], [S.humedales, 'humedales'], [S.rios, 'ríos']] },
    p3: { t: 'Hábitat', d: 'Clasificación del suelo: dónde está la ciudad y dónde puede crecer.', l: ['suelo', 'upl'], g: [...LEG.sue, ...LEG.upl], s: [[`${fmt(S.urbano * 100)} ha`, 'suelo urbano'], [`${fmt(S.expansion * 100)} ha`, 'expansión']] },
    p4: { t: 'Equidad de género', d: 'Las manzanas del cuidado redistribuyen el trabajo de cuidado en el territorio.', ref: 'cu' },
    p5: { t: 'Gestión local', d: 'Planeación desde las Unidades de Planeamiento Local.', l: ['suelo', 'upl'], g: LEG.upl, s: [[S.upl, 'UPL en el encuadre'], [33, 'UPL en el POT']] },
    p6: { t: '11 políticas de largo plazo', d: 'Vista integrada de las capas estructurantes del modelo.', l: ['suelo', 'eep', 'rios', 'metro', 'cuidado'], g: [...LEG.agua.slice(0, 1), LEG.mov[0], LEG.cui[0]], s: [[11, 'políticas'], [6, 'retos']] },
    r1: { t: 'Resiliencia ambiental', d: 'Amenaza por inundación por desbordamiento y estructura ecológica.', l: ['suelo', 'eep', 'rios', 'inund'], g: [...LEG.ries, LEG.agua[0]], s: [[`${fmt(S.inund, 1)} km²`, 'amenaza'], [`${fmt(S.eep)} km²`, 'EEP']], zoom: 'inund' },
    r2: { t: 'Reactivación económica', d: 'Proximidad entre vivienda y empleo por la red de transporte masivo.', ref: 'mv' },
    r3: { t: 'Sistemas de cuidado', d: 'Cobertura de las manzanas del cuidado.', ref: 'cu' },
    r4: { t: 'Hábitat sostenible', d: 'Crecimiento compacto: suelo urbano frente a expansión y ruralidad.', l: ['suelo'], g: LEG.sue, s: [[`${fmt(S.urbano * 100)} ha`, 'urbano'], [`${fmt(S.expansion * 100)} ha`, 'expansión']] },
    r5: { t: 'Gobernanza regional', d: 'Conexión con la región: RegioTram y río Bogotá.', l: ['suelo', 'ferrea', 'rios'], g: LEG.fer, s: [[`${fmt(S.ferreaKm)} km`, 'red férrea POT'], [S.rios, 'ríos']] },
    r6: { t: 'Equidad social', d: 'Servicios de cuidado y transporte masivo frente a la ciudad.', l: ['suelo', 'cuidado', 'tm', 'upl'], g: [...LEG.cui, LEG.mov[4]], s: [[S.cuidado, 'manzanas'], [`${fmt(S.tmKm)} km`, 'TransMilenio']] },
  });
  let C = null;
  load().then((d) => { C = CFG(d.stats); C._d = d; });
  const bbox = (feats, f = () => true) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; feats.filter(f).forEach((q) => q.g.forEach((r) => r.forEach(([x, y]) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }))); return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 }; };

  function abrir(id) {
    if (!C || !C[id]) return;
    let c = C[id]; if (c.ref) c = { ...C[c.ref], t: c.t, d: c.d };
    ov.classList.add('on'); ov.setAttribute('aria-hidden', 'false');
    ov.querySelector('#mm-t').textContent = c.t; ov.querySelector('#mm-d').textContent = c.d;
    ov.querySelector('#mm-s').innerHTML = c.s.map(([v, l]) => `<span><b>${v}</b>${l}</span>`).join('');
    ov.querySelector('#mm-l').innerHTML = '<b>Convenciones</b>' + c.g.join('');
    const cv = ov.querySelector('canvas');
    if (!map) map = new Mapa(cv, { layers: c.l });
    map.ready.then(() => {
      map.resize();
      const d = C._d; const b = (C[id].zoom || (C[C[id].ref || ''] || {}).zoom) === 'inund' ? bbox(d.capas.inund, (f) => f.k === 3) : bbox(d.capas.suelo, (s) => s.k === 1);
      const w = Math.max(b.w * 1.25, b.h * 1.2 * map.W / map.H);
      const v = { cx: b.cx + w * 0.08, cy: b.cy, w };
      map.cur = { ...v, w: v.w * 1.4 }; map.set(c.l, v);
    });
  }
  const cerrar = () => { ov.classList.remove('on'); ov.setAttribute('aria-hidden', 'true'); };
  ov.querySelector('.mm-x').addEventListener('click', cerrar);
  host.addEventListener('click', (e) => { const g = e.target.closest('[data-k]'); if (g) abrir(g.getAttribute('data-k')); }, true);
  const call = document.getElementById('mot-callout'); if (call) call.textContent = 'Pasa el cursor para seguir un recorrido; haz clic en un reto, una política o una copa para abrir su plano real del POT.';
})();
