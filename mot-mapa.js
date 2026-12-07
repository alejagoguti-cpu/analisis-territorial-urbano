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
    ms: { t: '1:25.000 · Cuenca (POMCA)', d: 'Escala regional: la amenaza se lee como manchas continuas sobre los ríos y la estructura ecológica.', l: ['suelo', 'eep', 'rios', 'inund'], g: [...LEG.ries, LEG.agua[0]], s: [[`${fmt(S.inund, 1)} km²`, 'amenaza'], [`${fmt(S.eep)} km²`, 'EEP'], [S.rios, 'ríos']] },
    mv: { t: 'POT municipal', d: 'Clasificación del suelo y Estructura Ecológica Principal adoptadas por el POT de Bogotá (Decreto 555 de 2021).', l: ['suelo', 'eep', 'upl'], g: [...LEG.sue, LEG.agua[0], ...LEG.upl], s: [[`${fmt(S.urbano * 100)} ha`, 'urbano'], [`${fmt(S.expansion * 100)} ha`, 'expansión'], [S.upl, 'UPL']] },
    cu: { t: '1:5.000 – 1:2.000 · Estudio detallado', d: 'A esta escala el estudio califica el riesgo predio a predio: mitigable (obras) o no mitigable (suelo de protección). El POT solo trae la mancha.', l: ['suelo', 'rios', 'inund', 'eep'], g: LEG.ries, s: [['1:2.000', 'escala exigida'], ['predio', 'unidad de análisis']], zoom: 'detalle' },
    p1: { t: 'POT · más de 100.000 hab.', d: 'Bogotá adopta POT: el instrumento más completo de la Ley 388 de 1997.', ref: 'mv' },
    p2: { t: 'PBOT · 30.001 a 100.000 hab.', d: 'Plan Básico de Ordenamiento Territorial (mismo contenido, menor detalle).', ref: 'mv' },
    p3: { t: 'EOT · menos de 30.000 hab.', d: 'Esquema de Ordenamiento Territorial para municipios pequeños.', ref: 'mv' },
    p4: { t: 'Clasificación del suelo', d: 'Urbano, de expansión urbana y rural, medidos sobre la capa oficial del POT.', l: ['suelo'], g: LEG.sue, s: [[`${fmt(S.urbano * 100)} ha`, 'urbano'], [`${fmt(S.expansion * 100)} ha`, 'expansión']] },
    p5: { t: 'Estructura Ecológica Principal', d: 'Definida por el POT como soporte ambiental del territorio.', l: ['suelo', 'eep', 'humedal', 'rios'], g: LEG.agua, s: [[`${fmt(S.eep)} km²`, 'EEP'], [S.humedales, 'humedales']] },
    p6: { t: 'Condición de amenaza en el POT', d: 'Las zonas de amenaza alta del POMCA se incorporan al POT con uso condicionado.', l: ['suelo', 'rios', 'inund'], g: LEG.ries, s: [[`${fmt(S.inund, 1)} km²`, 'en condición de amenaza']], zoom: 'inund' },
    r1: { t: 'Zonificación ambiental', d: 'Áreas de conservación y protección frente a uso múltiple (escala de cuenca).', l: ['suelo', 'eep', 'humedal', 'rios'], g: LEG.agua, s: [[`${fmt(S.eep)} km²`, 'EEP'], [S.humedales, 'humedales']] },
    r2: { t: 'Componente programático', d: 'Restauración, conservación y saneamiento del recurso hídrico: la red de ríos de la cuenca.', l: ['suelo', 'rios', 'humedal'], g: [LEG.agua[2], LEG.agua[1]], s: [[S.rios, 'ríos con nombre'], [S.humedales, 'humedales']] },
    r3: { t: 'Gestión del riesgo (POMCA)', d: 'Amenaza alta por inundación a nivel de cuenca.', ref: 'ms' },
    r4: { t: 'Determinante de superior jerarquía', d: 'Ley 388 de 1997, art. 10: el POMCA condiciona el POT.', ref: 'mv' },
    r5: { t: 'Autoridad ambiental: la CAR', d: 'La CAR planifica suelo, agua, flora y fauna en la unidad hidrográfica (Decreto 1076 de 2015).', ref: 'ms' },
    r6: { t: 'No reglamenta usos prediales', d: 'El POMCA fija determinantes; el municipio reglamenta los usos en su POT (orientación de MinAmbiente).', ref: 'mv' },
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
      const d = C._d; const z = C[id].zoom || (C[C[id].ref || ''] || {}).zoom;
      let b = z === 'inund' ? bbox(d.capas.inund, (f) => f.k === 3) : bbox(d.capas.suelo, (s) => s.k === 1);
      if (z === 'detalle') { const big = d.capas.inund.filter((f) => f.k === 3).map((f) => bbox([f])).sort((p, q) => q.w * q.h - p.w * p.h)[0]; b = { ...big, w: Math.max(big.w, big.h) * 1.1, h: Math.max(big.w, big.h) * 0.8 }; }
      const w = Math.max(b.w * 1.25, b.h * 1.2 * map.W / map.H);
      const v = { cx: b.cx + w * 0.08, cy: b.cy, w };
      map.cur = { ...v, w: v.w * 1.4 }; map.set(c.l, v);
    });
  }
  const cerrar = () => { ov.classList.remove('on'); ov.setAttribute('aria-hidden', 'true'); };
  ov.querySelector('.mm-x').addEventListener('click', cerrar);
  host.addEventListener('click', (e) => { const g = e.target.closest('[data-k]'); if (g) abrir(g.getAttribute('data-k')); }, true);
  const call = document.getElementById('mot-callout'); if (call) call.textContent = 'Pasa el cursor sobre un instrumento para seguir su recorrido; haz clic para abrir su plano real.';
})();
