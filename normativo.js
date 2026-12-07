/* Sección 2 del documento · Marco normativo e instrumentos de planificación local.
   Lámina interactiva: apartados 2.1–2.4 abajo, temas a la izquierda, plano real o diagrama en el centro,
   cascada de los tres niveles normativos (planos reales a tres escalas) y base legal a la derecha. */
(() => {
  const wrap = document.getElementById('mot');
  if (!wrap || !window.MapaBogota) return;
  const { Mapa, load } = window.MapaBogota;
  const fmt = (n, d = 0) => n.toLocaleString('es-CO', { maximumFractionDigits: d, minimumFractionDigits: d });
  const IC = {
    reg: 'M3 18l5-9 4 6 3-4 6 7zM12 4c1.5 2 3 3.8 3 5.5a3 3 0 0 1-6 0C9 7.8 10.5 6 12 4z',
    mun: 'M4 20V9l6-4 6 4v11M14 20v-6h6v6M3 20h18',
    det: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5M8 11h6M11 8v6',
    zon: 'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14',
    prog: 'M4 19h16M6 16V10M10 16V6M14 16v-4M18 16V8',
    ries: 'M12 3l9 16H3zM12 10v4M12 17v.1',
    nota: 'M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5',
    pob: 'M8 11a3 3 0 1 0 0-.1M16 11a3 3 0 1 0 0-.1M3 20c1-3 3-4 5-4s4 1 5 4M11 20c1-3 3-4 5-4s4 1 5 4',
    capas: 'M12 3l9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5',
    hoja: 'M5 19C5 10 11 5 20 4c-1 9-6 15-15 15zM5 19l8-8',
    flujo: 'M5 4h6v5H5zM13 15h6v5h-6zM8 9v4h8v2',
  };
  const LEYES = [
    ['1997', 'Ley 388', 'art. 10 · determinantes de superior jerarquía', 'l388'],
    ['2012', 'Decreto 1640', 'origen del POMCA', 'd1640'],
    ['2014', 'Decreto 1807', 'estudios detallados de riesgo', 'd1807'],
    ['2015', 'Decreto 1076', 'único reglamentario de Ambiente · POMCA', 'd1076'],
    ['2015', 'Decreto 1077', 'único reglamentario de Vivienda · POT y riesgo', 'd1077'],
    ['2020', 'Decreto 1232', 'modifica el 1077 · ordenamiento', 'd1232'],
    ['2021', 'Decreto 555', 'POT de Bogotá', 'd555'],
  ];
  const AP = [
    { k: '2.1', t: 'Estructura jerárquica', tit: 'Estructura jerárquica del ordenamiento territorial', sub: 'en cascada, de mayor a menor jerarquía normativa',
      desc: 'La legislación nacional establece un principio de superior jerarquía: las disposiciones ambientales regionales condicionan de forma obligatoria las decisiones municipales.',
      obj: 'Reconocer los tres niveles que rigen la planificación del suelo y del agua y cómo cada uno condiciona al siguiente.',
      lt: 'Niveles',
      items: [
        { k: 'Nivel regional y ambiental', ic: 'reg', lv: 0, n: ['l388', 'd1076'], vis: 'map', l: ['suelo', 'eep', 'rios', 'inund'], v: 'region',
          doc: 'Determinantes de superior jerarquía: los POMCA, reglamentados por el Decreto 1076 de 2015 y la Ley 388 de 1997 (art. 10), elaborados por las CAR a escala 1:25.000.',
          bog: (S) => ['Cuenca del río Bogotá · POMCA de la CAR Cundinamarca', `${S.rios} ríos con nombre en el encuadre`, `Amenaza por inundación (POT): ${fmt(S.inund, 1)} km²`] },
        { k: 'Nivel municipal', ic: 'mun', lv: 1, n: ['l388', 'd1077', 'd1232', 'd555'], vis: 'map', l: ['suelo', 'eep', 'upl'], v: 'city',
          doc: 'POT, PBOT o EOT elaborados por los municipios (Ley 388 de 1997, Decretos 1077 de 2015 y 1232 de 2020): clasificación del suelo y Estructura Ecológica Principal municipal.',
          bog: (S) => ['Bogotá: POT, Decreto 555 de 2021', `Urbano ${fmt(S.urbano * 100)} ha · expansión ${fmt(S.expansion * 100)} ha`, `EEP ${fmt(S.eep)} km² · ${S.upl} UPL`] },
        { k: 'Nivel operativo y detallado', ic: 'det', lv: 2, n: ['d1077', 'd1807'], vis: 'map', l: ['suelo', 'rios', 'inund', 'eep'], v: 'det',
          doc: 'Estudios específicos de riesgo a escala 1:5.000 o 1:2.000 (Decreto 1077 de 2015, compilatorio del 1807 de 2014) para determinar la mitigabilidad del riesgo y habilitar licencias u obras.',
          bog: () => ['Encuadre: cuenca baja del río Tunjuelo', 'Amenaza por inundación categorías 1 a 3 del POT', 'Aquí el estudio califica el riesgo predio a predio'] },
      ] },
    { k: '2.2', t: 'POMCA', tit: 'Plan de Ordenación y Manejo de Cuencas (POMCA)', sub: 'determinante ambiental de superior jerarquía',
      desc: 'Instrumento con el que la CAR planifica el uso coordinado del suelo, el agua, la flora y la fauna en la unidad hidrográfica (Decreto 1076 de 2015, originado en el Decreto 1640 de 2012).',
      obj: 'Identificar los tres componentes del POMCA que vinculan al municipio de manera inmediata y el alcance real de su zonificación.',
      lt: 'Componentes',
      items: [
        { k: 'Zonificación ambiental', ic: 'zon', lv: 0, n: ['d1076', 'd1640'], vis: 'map', l: ['suelo', 'eep', 'humedal', 'rios'], v: 'region',
          doc: 'Define las áreas de conservación y protección ambiental frente a las áreas de uso múltiple, a escala regional (habitualmente 1:25.000).',
          bog: (S) => [`Estructura Ecológica Principal: ${fmt(S.eep)} km²`, `${S.humedales} humedales`, 'Capa equivalente del POT 555 (la zonificación del POMCA se descarga en la CAR)'] },
        { k: 'Componente programático', ic: 'prog', lv: 0, n: ['d1076'], vis: 'map', l: ['suelo', 'rios', 'humedal'], v: 'city',
          doc: 'Establece los proyectos estratégicos de restauración, conservación y saneamiento ambiental del recurso hídrico.',
          bog: (S) => [`Red hídrica objeto de saneamiento: ${S.rios} ríos con nombre`, 'Subcuencas Torca, Salitre, Fucha y Tunjuelo', `${S.humedales} humedales en el encuadre`] },
        { k: 'Gestión del riesgo', ic: 'ries', lv: 0, n: ['d1076', 'l388'], vis: 'map', l: ['suelo', 'rios', 'inund'], v: 'tunjw',
          doc: 'Delimita las zonas de amenaza alta por movimientos en masa, inundaciones y avenidas torrenciales a nivel de cuenca.',
          bog: (S) => [`Amenaza por inundación del POT: ${fmt(S.inund, 1)} km²`, 'Mayor mancha continua: río Tunjuelo', 'Escala de cuenca: manchas, no predios'] },
        { k: 'Alcance (MinAmbiente)', ic: 'nota', lv: 1, n: ['l388'], vis: 'alcance',
          doc: 'La zonificación del POMCA no define directamente los suelos de protección municipal ni reglamenta usos prediales urbanos: establece determinantes y limitantes sobre las que el municipio reglamenta en su POT.' },
      ] },
    { k: '2.3', t: 'POT · PBOT · EOT', tit: 'Plan de Ordenamiento Territorial municipal', sub: 'POT · PBOT · EOT según rango poblacional',
      desc: 'Instrumento básico con el que los municipios reglamentan el uso, la ocupación y la transformación del suelo (Ley 388 de 1997; Decreto 1077 de 2015, modificado por el 1232 de 2020).',
      obj: 'Entender qué instrumento le corresponde a cada municipio y qué define: clasificación del suelo y Estructura Ecológica Principal.',
      lt: 'Contenido',
      items: [
        { k: 'Categoría por población', ic: 'pob', lv: 1, n: ['l388', 'd1077', 'd1232'], vis: 'umbral',
          doc: 'POT para más de 100.000 habitantes, PBOT entre 30.001 y 100.000, y EOT para menos de 30.000.' },
        { k: 'Clasificación del suelo', ic: 'capas', lv: 1, n: ['d1077', 'd555'], vis: 'map', l: ['suelo', 'upl'], v: 'city',
          doc: 'Urbano, rural, de expansión urbana y de protección.',
          bog: (S) => [`Suelo urbano: ${fmt(S.urbano * 100)} ha`, `Suelo de expansión: ${fmt(S.expansion * 100)} ha`, 'Resto del distrito: suelo rural', 'Medido sobre la capa oficial del Decreto 555'] },
        { k: 'Estructura Ecológica Principal', ic: 'hoja', lv: 1, n: ['d555'], vis: 'map', l: ['suelo', 'eep', 'humedal', 'rios'], v: 'city',
          doc: 'El POT define la Estructura Ecológica Principal municipal como soporte ambiental del territorio.',
          bog: (S) => [`EEP: ${fmt(S.eep)} km²`, `${S.humedales} humedales · ${S.rios} ríos`] },
      ] },
    { k: '2.4', t: 'Transición de escalas', tit: 'Transición de escalas en la gestión del riesgo', sub: 'del 1:25.000 del POMCA al 1:2.000 del estudio detallado',
      desc: 'Uno de los desacoples técnicos y normativos más frecuentes surge de la transición de escalas cartográficas entre el POMCA y el POT.',
      obj: 'Seguir la misma zona de amenaza a través de las tres escalas y ver qué decisión habilita cada una.',
      lt: 'Secuencia',
      items: [
        { k: '1 · POMCA · 1:25.000', ic: 'reg', lv: 0, n: ['d1076'], vis: 'map', l: ['suelo', 'rios', 'inund'], v: 'region',
          doc: 'La evaluación del riesgo se hace a escala regional. Las zonas de alta amenaza aparecen como manchas continuas sobre la red hídrica.',
          bog: (S) => [`${fmt(S.inund, 1)} km² de amenaza por inundación`, 'Mira la escala en pantalla en la esquina del plano'] },
        { k: '2 · POT · uso condicionado', ic: 'mun', lv: 1, n: ['l388', 'd1077'], vis: 'map', l: ['suelo', 'upl', 'inund'], v: 'tunjw',
          doc: 'El municipio incorpora las zonas de alta amenaza del POMCA en su POT bajo uso condicionado, como áreas en condición de amenaza o en condición de riesgo.',
          bog: () => ['Cruce de la amenaza con el suelo urbano y las UPL', 'La mancha ya toca barrios consolidados'] },
        { k: '3 · Estudio detallado · 1:2.000', ic: 'det', lv: 2, n: ['d1077', 'd1807'], vis: 'map', l: ['suelo', 'rios', 'inund', 'eep'], v: 'det',
          doc: 'Para autorizar actuaciones urbanísticas o licencias, el municipio debe adelantar estudios detallados a escala 1:5.000 o 1:2.000 que evalúan amenaza y vulnerabilidad.',
          bog: () => ['Encuadre de unos 2,6 km en el Tunjuelo', 'El POT solo trae la mancha: el estudio debe bajar al predio'] },
        { k: '4 · Mitigable o no mitigable', ic: 'flujo', lv: 2, n: ['d1077', 'd1807'], vis: 'decision',
          doc: 'El estudio califica el riesgo: si es mitigable, el área se desarrolla con obras de ingeniería civil; si no lo es, se declara suelo de protección.' },
      ] },
  ];
  const NIV = [['Nivel regional', '1:25.000 · POMCA · CAR', ['suelo', 'rios', 'inund', 'eep'], 'region'], ['Nivel municipal', 'POT · PBOT · EOT', ['suelo', 'eep', 'upl'], 'city'], ['Nivel detallado', '1:5.000 – 1:2.000', ['suelo', 'rios', 'inund', 'eep'], 'det']];
  const CONV = [['a', 'rgba(212,242,92,.3)', 'Suelo urbano'], ['a', 'rgba(255,181,71,.55)', 'Suelo de expansión'], ['a', 'rgba(63,191,138,.6)', 'Estructura Ecológica Principal'], ['l', '#5fd4b0', 'Ríos'], ['a', 'rgba(255,90,80,.7)', 'Amenaza por inundación'], ['l', 'rgba(230,240,232,.6)', 'Límite de UPL']];

  // ocultar el árbol anterior y montar la lámina
  ['.duo', '.mot-tree-box', '.hud-bar', '.trio', '.mot-spark-grid'].forEach((q) => { const e = wrap.querySelector(':scope > ' + q); if (e) e.style.display = 'none'; });
  const rb = wrap.querySelector('#mot-reset-filter'); if (rb) rb.style.display = 'none';
  const ttl = wrap.querySelector('.mot-title'); if (ttl) ttl.innerHTML = 'Marco normativo e <strong>instrumentos de planificación local</strong>';
  const lam = document.createElement('div'); lam.className = 'fl nm';
  lam.innerHTML = `
    <header class="fl-head"><span class="fl-num" id="nm-num"></span><div><h3 id="nm-tit"></h3><p id="nm-sub"></p></div><p class="fl-desc" id="nm-desc"></p></header>
    <div class="fl-grid">
      <aside class="fl-izq"><h4>Objetivo</h4><p id="nm-obj"></p><h4 id="nm-lt"></h4><div class="fl-items" id="nm-items"></div><h4>Convenciones</h4><div class="fl-conv">${CONV.map(([t, c, l]) => `<span><i class="cv-${t}" style="--c:${c}"></i>${l}</span>`).join('')}</div></aside>
      <div class="fl-centro"><div class="fl-mapa"><canvas id="nm-canvas"></canvas><div class="nm-svg" id="nm-svg"></div><span class="fl-chip" id="nm-chip"></span></div><div class="fl-txt" id="nm-txt"></div></div>
      <aside class="fl-der nm-der"><h4>Cascada normativa</h4><div class="nm-casc" id="nm-casc">${NIV.map(([a, b], i) => `<div class="nc" data-lv="${i}"><div class="nc-pl"><img alt=""></div><span><b>0${i + 1} · ${a}</b>${b}</span></div>${i < 2 ? '<em class="nc-ar">determina ↓</em>' : ''}`).join('')}</div>
        <div class="nm-ley"><b>Base legal</b><ol id="nm-ley">${LEYES.map(([y, n, d, id]) => `<li data-id="${id}"><i>${y}</i><span><b>${n}</b> ${d}</span></li>`).join('')}</ol></div></aside>
    </div>
    <nav class="fl-fases" id="nm-ap">${AP.map((a, i) => `<button type="button" data-a="${i}"><b>${a.k}</b>${a.t}</button>`).join('<i></i>')}</nav>`;
  wrap.querySelector('.sec-top').after(lam);
  const $ = (id) => lam.querySelector('#' + id);
  const icon = (id) => `<svg viewBox="0 0 24 24"><path d="${IC[id]}"/></svg>`;

  let D = null, map = null, ap = 0, it = 0;
  const bbox = (feats, f = () => true) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; feats.filter(f).forEach((q) => q.g.forEach((r) => r.forEach(([x, y]) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }))); return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 }; };
  const VIEW = (v, W, H) => {
    const C = D.capas; const city = bbox(C.suelo, (s) => s.k === 1);
    const big = C.inund.filter((f) => f.k === 3).map((f) => bbox([f])).sort((a, b) => b.w * b.h - a.w * a.h)[0];
    const fit = (b, p) => ({ cx: b.cx, cy: b.cy, w: Math.max(b.w * p, b.h * p * W / H) });
    if (v === 'region') return fit(city, 1.6);
    if (v === 'tunjw') return { cx: big.cx, cy: big.cy, w: Math.max(big.w, big.h) * 2.4 };
    if (v === 'det') return { cx: big.cx, cy: big.cy, w: 2600 };
    return fit(city, 1.05);
  };

  const SVG_UMBRAL = () => {
    const x = (p) => 30 + Math.log10(p / 1000) / 4 * 400; // 1.000 a 10.000.000 hab, escala logarítmica
    const bx = x(7.9e6), m1 = x(30000), m2 = x(100000);
    return `<svg viewBox="0 0 460 440"><text x="30" y="30" class="ns-h ns-l">Rango poblacional del municipio</text><text x="30" y="50" class="ns-s ns-l">escala logarítmica · habitantes</text>
      <rect x="30" y="150" width="${m1 - 30}" height="80" rx="10" class="ns-b b1"/><rect x="${m1}" y="150" width="${m2 - m1}" height="80" class="ns-b b2"/><rect x="${m2}" y="150" width="${430 - m2}" height="80" rx="10" class="ns-b b3"/>
      <text x="${(30 + m1) / 2}" y="196" class="ns-k">EOT</text><text x="${(m1 + m2) / 2}" y="196" class="ns-k">PBOT</text><text x="${(m2 + 430) / 2}" y="196" class="ns-k">POT</text>
      <text x="${(30 + m1) / 2}" y="262" class="ns-s">menos de 30.000</text><text x="${(m1 + m2) / 2}" y="282" class="ns-s">30.001–100.000</text><text x="${(m2 + 430) / 2}" y="262" class="ns-s">más de 100.000</text>
      ${[1e3, 1e4, 1e5, 1e6, 1e7].map((p) => `<line x1="${x(p)}" x2="${x(p)}" y1="232" y2="240" class="ns-t"/><text x="${x(p)}" y="310" class="ns-s dim">${p >= 1e6 ? fmt(p / 1e6) + ' M' : fmt(p)}</text>`).join('')}
      <line x1="${bx}" x2="${bx}" y1="110" y2="236" class="ns-bog"/><circle cx="${bx}" cy="110" r="7" class="ns-bogc"/>
      <text x="${bx - 14}" y="104" class="ns-k bog ns-e">Bogotá D.C.</text><text x="${bx - 14}" y="124" class="ns-s ns-e">≈ 7,9 M hab. (DANE)</text>
      <line x1="30" x2="430" y1="344" y2="344" class="ns-t"/>
      <text x="30" y="372" class="ns-s ns-l">Umbrales: Ley 388 de 1997 y Decreto 1077 de 2015.</text>
      <text x="30" y="394" class="ns-s ns-l">Bogotá supera los 100.000 habitantes: le corresponde</text>
      <text x="30" y="414" class="ns-s ns-l">un POT, adoptado por el Decreto 555 de 2021.</text></svg>`;
  };
  const SVG_DEC = () => `<svg viewBox="0 0 460 440"><defs><marker id="nm-ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#d4f25c"/></marker></defs>
    <g class="nd"><rect x="60" y="10" width="340" height="62" rx="12"/><text x="230" y="38">Zona en condición de amenaza</text><text x="230" y="58" class="s">incorporada al POT con uso condicionado</text></g>
    <g class="nd"><rect x="60" y="118" width="340" height="62" rx="12"/><text x="230" y="146">Estudio detallado 1:5.000 – 1:2.000</text><text x="230" y="166" class="s">evalúa amenaza y vulnerabilidad</text></g>
    <g class="nd q"><path d="M230 222l110 42-110 42-110-42z"/><text x="230" y="270">¿Riesgo mitigable?</text></g>
    <g class="nd ok"><rect x="4" y="350" width="218" height="80" rx="12"/><text x="113" y="380">Sí · mitigable</text><text x="113" y="400" class="s">obras de ingeniería civil</text><text x="113" y="417" class="s">habilitan licencias</text></g>
    <g class="nd no"><rect x="238" y="350" width="218" height="80" rx="12"/><text x="347" y="380">No · no mitigable</text><text x="347" y="400" class="s">se declara</text><text x="347" y="417" class="s">suelo de protección</text></g>
    ${["M230 72v40", "M230 180v36", "M120 264H113v80", "M340 264h7v80"].map((d) => `<path d="${d}" class="nd-l" marker-end="url(#nm-ar)"/>`).join("")}</svg>`;
  const SVG_ALC = () => `<svg viewBox="0 0 460 440"><defs><marker id="nm-ar2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#d4f25c"/></marker></defs>
    <g class="nd"><rect x="40" y="10" width="380" height="96" rx="14"/><text x="230" y="42">POMCA · CAR · escala 1:25.000</text><text x="230" y="66" class="s">fija determinantes y limitantes ambientales</text><text x="230" y="86" class="s">(Decreto 1076 de 2015)</text></g>
    <text x="244" y="140" class="ns-s ns-l">condiciona · Ley 388 de 1997, art. 10</text>
    <g class="nd ok"><rect x="40" y="166" width="380" height="96" rx="14"/><text x="230" y="198">POT · municipio</text><text x="230" y="222" class="s">define los suelos de protección</text><text x="230" y="242" class="s">y reglamenta los usos prediales</text></g>
    <g class="nd no"><rect x="40" y="300" width="380" height="120" rx="14"/><text x="230" y="334">Lo que el POMCA no hace</text><text x="230" y="360" class="s">no define directamente los suelos</text><text x="230" y="380" class="s">de protección municipal ni reglamenta</text><text x="230" y="400" class="s">usos prediales urbanos (MinAmbiente)</text></g>
    <path d="M230 106v54" class="nd-l" marker-end="url(#nm-ar2)"/></svg>`;
  function pintarAp() {
    const a = AP[ap];
    $('nm-num').textContent = a.k; $('nm-tit').textContent = a.tit; $('nm-sub').textContent = a.sub; $('nm-desc').textContent = a.desc; $('nm-obj').textContent = a.obj; $('nm-lt').textContent = a.lt;
    $('nm-items').innerHTML = a.items.map((x, i) => `<button type="button" data-i="${i}"><span class="fi-ic">${icon(x.ic)}</span>${x.k}</button>`).join('');
    lam.querySelectorAll('#nm-ap button').forEach((b) => b.classList.toggle('on', +b.dataset.a === ap));
    pintarIt();
  }
  function pintarIt() {
    const x = AP[ap].items[it];
    lam.querySelectorAll('#nm-items button').forEach((b) => b.classList.toggle('on', +b.dataset.i === it));
    lam.querySelectorAll('.nc').forEach((n) => n.classList.toggle('on', +n.dataset.lv === x.lv));
    lam.querySelectorAll('#nm-ley li').forEach((li) => li.classList.toggle('on', x.n.includes(li.dataset.id)));
    $('nm-chip').innerHTML = icon(x.ic) + x.k;
    const S = D ? D.stats : null;
    $('nm-txt').innerHTML = `<span class="fx-tag m">Qué establece la norma</span><p class="fx-doc">${x.doc}</p>` + (x.bog && S ? `<span class="fx-tag r">Bogotá · datos reales del POT 555</span><ul>${x.bog(S).map((q) => `<li>${q}</li>`).join('')}</ul>` : '');
    const box = lam.querySelector('.fl-mapa'); box.classList.toggle('es-svg', x.vis !== 'map');
    const sv = $('nm-svg');
    if (x.vis === 'umbral') sv.innerHTML = SVG_UMBRAL(); else if (x.vis === 'decision') sv.innerHTML = SVG_DEC(); else if (x.vis === 'alcance') sv.innerHTML = SVG_ALC(); else sv.innerHTML = '';
    if (x.vis !== 'map' || !D) return;
    if (!map) map = new Mapa($('nm-canvas'), { layers: x.l });
    map.ready.then(() => { map.resize(); const v = VIEW(x.v, map.W, map.H); map.cur = { ...v, w: v.w * 1.35 }; map.set(x.l, v); });
  }
  async function placas() {
    const im = lam.querySelectorAll('.nc img');
    for (let i = 0; i < 3; i++) im[i].src = await window.renderLente(NIV[i][2], (d, bb) => {
      if (NIV[i][3] === 'det') { const big = d.capas.inund.filter((f) => f.k === 3).map((f) => bb([f])).sort((a, b) => b.w * b.h - a.w * a.h)[0]; return { cx: big.cx, cy: big.cy, w: 2600 }; }
      const b = bb(d.capas.suelo, (s) => s.k === 1); return { cx: b.cx, cy: b.cy, w: Math.max(b.w, b.h) * (NIV[i][3] === 'region' ? 1.5 : 1.02) };
    }, 300);
  }
  lam.addEventListener('click', (e) => {
    const a = e.target.closest('#nm-ap [data-a]'); if (a) { ap = +a.dataset.a; it = 0; pintarAp(); return; }
    const b = e.target.closest('#nm-items [data-i]'); if (b) { it = +b.dataset.i; pintarIt(); return; }
    const n = e.target.closest('.nc'); if (n) { ap = 0; it = +n.dataset.lv; pintarAp(); }
  });
  pintarAp();
  load().then((d) => { D = d; pintarIt(); placas(); });
})();
