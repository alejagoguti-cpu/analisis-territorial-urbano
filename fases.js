/* Proyecto práctico en 4 fases (sección 3 del documento) como láminas interactivas con datos reales.
   Cada fase tiene su lámina; cada paso o subsistema cambia el plano real de Bogotá y su explicación.
   Derecha: capas apiladas con planos reales del POT 555. Abajo: selector de fases. */
(() => {
  const sec = document.getElementById('fases');
  if (!sec || !window.MapaBogota) return;
  const { Mapa, load } = window.MapaBogota;
  const fmt = (n, d = 0) => n.toLocaleString('es-CO', { maximumFractionDigits: d, minimumFractionDigits: d });
  const IC = {
    pin: 'M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12zM12 11a2 2 0 1 0 0-.1',
    doc: 'M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5',
    layers: 'M12 3l9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5',
    folder: 'M3 7h6l2 2h10v10H3zM3 7v12',
    agua: 'M12 3c3 4 6 7.5 6 11a6 6 0 0 1-12 0c0-3.5 3-7 6-11z',
    suelo: 'M4 20V9l6-4 6 4v11M14 20v-6h6v6M3 20h18',
    mov: 'M8 3L4 21M16 3l4 18M12 4v3M12 10v3M12 16v3',
    social: 'M8 11a3 3 0 1 0 0-.1M16 11a3 3 0 1 0 0-.1M3 20c1-3 3-4 5-4s4 1 5 4M11 20c1-3 3-4 5-4s4 1 5 4',
    riesgo: 'M12 3l9 16H3zM12 10v4M12 17v.1',
    cld: 'M12 5a7 7 0 1 1-6.5 4.4M5 5v4h4',
    actores: 'M12 5a2 2 0 1 0 0-.1M5 18a2 2 0 1 0 0-.1M19 18a2 2 0 1 0 0-.1M11 7l-5 9M13 7l5 9M7 18h10',
  };
  const PH = [
    { n: 1, tit: 'Delimitación del territorio', sub: 'y recopilación de información primaria y secundaria',
      desc: 'Caracterizar la zona de estudio con información técnica y legal disponible en las instituciones locales y regionales.',
      obj: 'Delimitar el municipio, su cuenca y la autoridad ambiental, y reunir los instrumentos oficiales que serán la base del diagnóstico.',
      items: [
        { k: 'Paso 1.1 · Municipio, cuenca y CAR', ic: 'pin', l: ['suelo', 'rios', 'humedal', 'eep'], v: 'region', doc: 'Seleccionar el municipio objetivo e identificar la cuenca hidrográfica a la que pertenece, precisando la CAR con jurisdicción ambiental en la zona.',
          bog: (S) => ['Municipio: Bogotá D.C.', 'Cuenca: río Bogotá (subcuencas Tunjuelo, Fucha, Salitre y Torca)', 'Autoridad ambiental: CAR Cundinamarca en suelo rural; Secretaría Distrital de Ambiente en suelo urbano', `${S.rios} ríos con nombre y ${S.humedales} humedales en el encuadre`] },
        { k: 'Paso 1.2 · POT vigente', ic: 'doc', l: ['suelo', 'upl'], v: 'city', doc: 'Consultar y descargar los documentos oficiales del instrumento de ordenamiento territorial municipal (POT, PBOT o EOT vigente).',
          bog: (S) => ['Instrumento: POT, Decreto 555 de 2021 (más de 100.000 habitantes)', 'Fuente: Secretaría Distrital de Planeación · Datos Abiertos Bogotá', `Suelo urbano ${fmt(S.urbano * 100)} ha · expansión ${fmt(S.expansion * 100)} ha`, `${S.upl} UPL en el encuadre (33 en el POT)`] },
        { k: 'Paso 1.3 · Estado del POMCA', ic: 'layers', l: ['suelo', 'eep', 'rios', 'inund'], v: 'city', doc: 'Identificar el estado del POMCA en la plataforma de la CAR, extrayendo la cartografía de zonificación ambiental y la delimitación de amenazas naturales.',
          bog: (S) => ['POMCA del río Bogotá (CAR Cundinamarca)', `Estructura Ecológica Principal del POT: ${fmt(S.eep)} km²`, `Amenaza por inundación del POT: ${fmt(S.inund, 1)} km² (referencia en el plano)`, 'La zonificación del POMCA se descarga en la plataforma de la CAR'] },
        { k: 'Paso 1.4 · Estudios sectoriales', ic: 'folder', l: ['suelo', 'rios', 'tm', 'metro'], v: 'city', doc: 'Recopilar estudios sectoriales complementarios: Planes Maestros de Acueducto y Alcantarillado, Planes de Movilidad o diagnósticos del Consejo Municipal para la Gestión del Riesgo.',
          bog: (S) => ['Acueducto y alcantarillado: Empresa de Acueducto de Bogotá (EAAB)', `Movilidad: troncales TransMilenio ${fmt(S.tmKm)} km · red metro POT ${fmt(S.metroKm)} km`, 'Gestión del riesgo: IDIGER', 'Capas medidas sobre los datos oficiales del plano'] },
      ],
      stack: [['Estudios sectoriales', ['suelo', 'rios', 'tm']], ['POT · Decreto 555', ['suelo', 'upl']], ['Cuenca y POMCA', ['suelo', 'eep', 'rios']]],
      res: 'Zona de estudio delimitada y expediente técnico-legal reunido: insumo para el diagnóstico de la Fase 2.' },
    { n: 2, tit: 'Caracterización y diagnóstico', sub: 'de los 4 subsistemas urbanos',
      desc: 'Diagnóstico territorial que evalúa el sistema real en relación con cuatro subsistemas interconectados.',
      obj: 'Leer el sistema real de Bogotá subsistema por subsistema, con las capas oficiales disponibles.',
      items: [
        { k: 'Físico-ecológico e hídrico', ic: 'agua', l: ['suelo', 'eep', 'humedal', 'rios'], v: 'city', doc: 'Delimitación de cuencas y microcuencas, fuentes superficiales y subterráneas, rondas hídricas, zonas de recarga de acuíferos y ecosistemas de la EEP.',
          bog: (S) => [`${S.rios} ríos con nombre`, `${S.humedales} humedales`, `Estructura Ecológica Principal: ${fmt(S.eep)} km²`] },
        { k: 'Físico-construido y uso del suelo', ic: 'suelo', l: ['suelo', 'upl'], v: 'city', doc: 'Clases de suelo (urbano, expansión, rural, suburbano y de protección), densidades, índices de construibilidad, usos e informalidad.',
          bog: (S) => [`Urbano ${fmt(S.urbano * 100)} ha`, `Expansión ${fmt(S.expansion * 100)} ha`, `${S.upl} UPL en el encuadre`] },
        { k: 'Movilidad e infraestructura', ic: 'mov', l: ['suelo', 'tm', 'ferrea', 'metro', 'cable'], v: 'city', doc: 'Jerarquía vial, sistemas de transporte público, nodos logísticos y cobertura de redes de servicios públicos.',
          bog: (S) => [`Troncales TransMilenio: ${fmt(S.tmKm)} km`, `Red metro POT: ${fmt(S.metroKm)} km en ${S.metroN} trazados`, `Red férrea ${fmt(S.ferreaKm)} km · ${S.cableN} cables`] },
        { k: 'Social, institucional y gobernanza', ic: 'social', l: ['suelo', 'upl', 'cuidado'], v: 'city', doc: 'Población, vulnerabilidad socioeconómica, organizaciones comunitarias, actores gremiales y capacidad institucional.',
          bog: (S) => [`${S.upl} UPL como unidad de planeación local`, `${S.cuidado} manzanas del cuidado (${S.cuidadoExist} existentes)`, 'Índices de vulnerabilidad: por incorporar (DANE, SDP)'] },
      ],
      stack: [['Social y gobernanza', ['suelo', 'upl', 'cuidado']], ['Movilidad', ['suelo', 'metro', 'tm']], ['Construido y suelo', ['suelo']], ['Hídrico y EEP', ['suelo', 'eep', 'rios']]],
      res: 'Sistema real caracterizado en cuatro subsistemas interconectados, listo para contrastarlo con los modelos en la Fase 3.' },
    { n: 3, tit: 'Mapeo de modelos diseñados', sub: 'y diagnóstico de desacoples (mismatch)',
      desc: 'Análisis de las herramientas cuantitativas, numéricas o regulatorias aplicadas en el municipio y de las fallas generadas por la disparidad entre modelo y sistema real.',
      obj: 'Evaluar los modelos que hoy usa el municipio en cada subsistema y diagnosticar sus desacoples con la realidad del territorio.',
      items: [
        { k: 'Subsistema hídrico', ic: 'agua', l: ['suelo', 'rios', 'inund'], v: 'tunj', m: ['Modelos de simulación hidráulica (HEC-RAS, SWMM) para acotar rondas', 'O solo el mapa general 1:25.000 del POMCA'], r: ['Barrios consolidados en zonas de ronda y amenaza', 'Red hídrica con dinámicas no capturadas por el modelo'], d: 'Las rondas normativas ignoran la presencia de barrios consolidados.' },
        { k: 'Subsistema de movilidad', ic: 'mov', l: ['suelo', 'tm', 'metro'], v: 'centro', m: ['Modelos formales de asignación de tráfico', 'Matrices origen-destino'], r: ['Trazados empíricos', 'Saturación de la red en corredores principales'], d: 'La infraestructura no responde a la demanda real y satura la red.' },
        { k: 'Suelo y riesgo', ic: 'riesgo', l: ['suelo', 'eep', 'inund'], v: 'tunjw', m: ['Zonificación ambiental del POMCA', 'Clasificación del suelo del POT municipal'], r: ['Predios con zonificaciones no armonizadas (POMCA – POT)', 'Falta de presupuesto para estudios detallados 1:2.000'], d: 'La desarticulación normativa y la falta de estudios detallados fomentan la ocupación informal en zonas de amenaza.' },
      ],
      stack: [['Modelo diseñado (POMCA / POT)', ['inund', 'rios']], ['Sistema real (ocupación / red)', ['suelo', 'upl']], ['Desacople (mismatch)', ['suelo', 'inund']]],
      res: 'Brechas identificadas entre el modelo diseñado y el sistema real, como insumo para la modelación sistémica de la Fase 4.' },
    { n: 4, tit: 'Modelación sistémica integrada', sub: 'y propuesta de solución',
      desc: 'Integración de los diagnósticos sectoriales con herramientas cualitativas y participativas de pensamiento sistémico.',
      obj: 'Integrar los cuatro subsistemas en un diagrama causal y mapear a los actores para definir puntos de palanca.',
      items: [
        { k: 'Diagramas de bucle causal (CLD)', ic: 'cld', l: ['suelo', 'rios', 'inund', 'humedal'], v: 'tunj', doc: 'Siguiendo a Daniel Kim, Jan Adamowski e Irène Pluchinotta, diagramar las interacciones entre las variables de los cuatro subsistemas, identificando bucles reforzadores (R) y balanceadores (B).',
          bog: () => ['Caso: ciclo de impermeabilización y riesgo hídrico (sección 5.2)', 'Territorio: cuenca baja del río Tunjuelo', 'Bucle B1 calculado: alivio local por canalización'], link: ['#cld', 'Abrir el CLD construido ↗'] },
        { k: 'Mapeo de actores', ic: 'actores', actores: true, doc: 'Aplicando Modelling with Stakeholders (Voinov y Bousquet), categorizar a los actores clave en una matriz de poder e interés y definir los puntos de palanca.' },
      ],
      stack: [['Bucles causales (CLD)', ['suelo', 'rios', 'inund']], ['Actores y gobernanza', ['suelo', 'upl', 'cuidado']], ['Diagnósticos integrados', ['suelo', 'eep', 'metro', 'rios']]],
      res: 'Modelo sistémico integrado y mapa de actores con puntos de palanca: base de la propuesta de solución.' },
  ];

  // construir la lámina
  const oldTabs = sec.querySelector('#phase-tabs'), oldSplit = sec.querySelector('.split-visual');
  const actBox = sec.querySelector('#stakeholder-svg')?.closest('.stage-box'), actInfo = sec.querySelector('#stakeholder-info')?.parentElement;
  if (oldTabs) oldTabs.style.display = 'none';
  if (oldSplit) oldSplit.style.display = 'none';
  const lam = document.createElement('div'); lam.className = 'fl';
  lam.innerHTML = `
    <header class="fl-head"><span class="fl-num" id="fl-num">Fase 1</span><div><h3 id="fl-tit"></h3><p id="fl-sub"></p></div><p class="fl-desc" id="fl-desc"></p></header>
    <div class="fl-grid">
      <aside class="fl-izq"><h4>Objetivo de la fase</h4><p id="fl-obj"></p><h4 id="fl-lt">Pasos</h4><div class="fl-items" id="fl-items"></div>
        <h4>Convenciones</h4><div class="fl-conv" id="fl-conv"></div></aside>
      <div class="fl-centro"><div class="fl-mapa"><canvas id="fl-canvas"></canvas><span class="fl-chip" id="fl-chip"></span></div><div class="fl-act" id="fl-act"></div><div class="fl-txt" id="fl-txt"></div></div>
      <aside class="fl-der"><h4 id="fl-st">Capas</h4><div class="fl-stack" id="fl-stack"></div><div class="fl-res"><b>Resultado de la fase</b><p id="fl-res"></p></div></aside>
    </div>
    <nav class="fl-fases" id="fl-fases">${PH.map((p, i) => `<button type="button" data-f="${i}"><b>${p.n}</b>${['Delimitación', 'Diagnóstico de subsistemas', 'Modelos y desacoples', 'Modelación sistémica'][i]}</button>`).join('<i></i>')}</nav>`;
  sec.querySelector('.sec-top').after(lam);
  const $ = (id) => lam.querySelector('#' + id);
  if (actBox) $('fl-act').appendChild(actBox);
  const sv = (d) => (id) => `<svg viewBox="0 0 24 24"><path d="${IC[id]}"/></svg>`;
  const icon = sv();

  let D = null, map = null, fase = 0, item = 0;
  const bbox = (feats, f = () => true) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; feats.filter(f).forEach((q) => q.g.forEach((r) => r.forEach(([x, y]) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }))); return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 }; };
  const VIEW = (v, W, H) => {
    const C = D.capas; const city = bbox(C.suelo, (s) => s.k === 1); const fit = (b, p) => ({ cx: b.cx, cy: b.cy, w: Math.max(b.w * p, b.h * p * W / H) });
    const big = C.inund.filter((f) => f.k === 3).map((f) => bbox([f])).sort((a, b) => b.w * b.h - a.w * a.h)[0];
    if (v === 'region') return fit(city, 1.6);
    if (v === 'tunj') return { cx: big.cx, cy: big.cy, w: Math.max(big.w, big.h) * 1.3 };
    if (v === 'tunjw') return { cx: big.cx, cy: big.cy, w: Math.max(big.w, big.h) * 2.4 };
    if (v === 'centro') return { cx: city.cx + city.w * 0.08, cy: city.cy + city.h * 0.05, w: city.w * 0.55 };
    return fit(city, 1.05);
  };
  const CONV = {
    1: [['a', 'rgba(212,242,92,.3)', 'Suelo urbano'], ['a', 'rgba(63,191,138,.6)', 'Estructura Ecológica Principal'], ['l', '#5fd4b0', 'Ríos'], ['a', 'rgba(255,90,80,.7)', 'Amenaza por inundación']],
    2: [['a', 'rgba(63,191,138,.6)', 'EEP y humedales'], ['a', 'rgba(255,181,71,.55)', 'Suelo de expansión'], ['l', '#ffb547', 'Metro y transporte'], ['c', '#ff8f7a', 'Manzanas del cuidado']],
    3: [['a', 'rgba(255,90,80,.7)', 'Modelo diseñado (amenaza normativa)'], ['h', '', 'Sistema real (ocupación urbana)'], ['d', '', 'Desacople (mismatch)']],
    4: [['l', '#5fd4b0', 'Territorio del CLD (Tunjuelo)'], ['c', '#d4f25c', 'Actor (matriz de Mendelow)'], ['l', 'rgba(220,235,225,.6)', 'Influencia entre actores']],
  };

  function pintarFase() {
    const p = PH[fase];
    $('fl-num').textContent = 'Fase ' + p.n; $('fl-tit').textContent = p.tit; $('fl-sub').textContent = p.sub; $('fl-desc').textContent = p.desc;
    $('fl-obj').textContent = p.obj; $('fl-lt').textContent = fase === 1 ? 'Subsistemas' : fase === 2 ? 'Subsistemas analizados' : fase === 3 ? 'Herramientas' : 'Pasos';
    $('fl-items').innerHTML = p.items.map((it, i) => `<button type="button" data-i="${i}" class="${i === item ? 'on' : ''}"><span class="fi-ic">${icon(it.ic)}</span>${it.k}</button>`).join('');
    $('fl-conv').innerHTML = CONV[p.n].map(([t, c, l]) => `<span><i class="cv-${t}" style="--c:${c}"></i>${l}</span>`).join('');
    $('fl-res').textContent = p.res; $('fl-st').textContent = fase === 2 ? 'Diagnóstico de desacoples' : fase === 1 ? 'Subsistemas apilados' : fase === 3 ? 'Integración' : 'Insumos recopilados';
    lam.querySelectorAll('#fl-fases button').forEach((b) => b.classList.toggle('on', +b.dataset.f === fase));
    const hid = sec.querySelector(`#phase-tabs [data-phase="${fase}"]`); if (hid) hid.click();
    pintarStack(); pintarItem();
  }
  async function pintarStack() {
    const p = PH[fase], f0 = fase; const st = $('fl-stack'); st.innerHTML = p.stack.map(([l], i) => `<div class="fs-p" style="--i:${i}"><div class="fs-pl"><img alt=""></div><span><b>${String(i + 1).padStart(2, "0")}</b>${l}</span></div>`).join('');
    if (!D) return;
    const imgs = st.querySelectorAll('img');
    for (let i = 0; i < p.stack.length; i++) {
      const url = await window.renderLente(p.stack[i][1], (d, bb) => { const b = bb(d.capas.suelo, (s) => s.k === 1); return { cx: b.cx, cy: b.cy, w: Math.max(b.w, b.h) * 1.02 }; }, 320);
      if (f0 !== fase) return; imgs[i].src = url;
    }
  }
  function pintarItem() {
    const p = PH[fase], it = p.items[item];
    lam.querySelectorAll('#fl-items button').forEach((b) => b.classList.toggle('on', +b.dataset.i === item));
    $('fl-chip').innerHTML = icon(it.ic) + it.k;
    const centro = lam.querySelector('.fl-centro'); centro.classList.toggle('modo-act', !!it.actores);
    let h = '';
    if (it.m) h = `<div class="fx-mr"><div><span class="fx-tag m">Modelo diseñado</span><ul>${it.m.map((x) => `<li>${x}</li>`).join('')}</ul></div><div><span class="fx-tag r">Sistema real</span><ul>${it.r.map((x) => `<li>${x}</li>`).join('')}</ul></div></div><div class="fx-d">${icon('riesgo')}<p><b>Desacople:</b> ${it.d}</p></div>`;
    else {
      const S = D ? D.stats : null;
      h = `<span class="fx-tag m">Qué indica el documento</span><p class="fx-doc">${it.doc}</p>` + (it.bog && S ? `<span class="fx-tag r">Aplicado a Bogotá · datos reales</span><ul>${it.bog(S).map((x) => `<li>${x}</li>`).join('')}</ul>` : '') + (it.link ? `<a class="fx-link" href="${it.link[0]}">${it.link[1]}</a>` : '');
    }
    $('fl-txt').innerHTML = h;
    if (it.actores && actInfo) { const t = document.createElement('span'); t.className = 'fx-tag r'; t.textContent = 'Ficha del actor · haz clic en un círculo'; $('fl-txt').append(t, actInfo); }
    if (it.actores || !D) return;
    if (!map) map = new Mapa($('fl-canvas'), { layers: it.l });
    map.ready.then(() => { map.resize(); const v = VIEW(it.v, map.W, map.H); map.cur = { ...v, w: v.w * 1.3 }; map.set(it.l, v); });
  }
  lam.addEventListener('click', (e) => {
    const f = e.target.closest('#fl-fases [data-f]'); if (f) { fase = +f.dataset.f; item = 0; pintarFase(); return; }
    const b = e.target.closest('#fl-items [data-i]'); if (b) { item = +b.dataset.i; pintarItem(); }
  });
  pintarFase();
  load().then((d) => { D = d; pintarFase(); });
  const h2 = sec.querySelector('h2'); if (h2) h2.innerHTML = 'Proyecto práctico en <strong>4 fases</strong>';
  const eb = sec.querySelector('.eyebrow'); if (eb) eb.textContent = '03 · Proyecto práctico · ejecución remota';
})();
