/* Escenas con mapas reales: portada (6 capas del POT), lente de escalas sobre la
   amenaza de inundación real, y lentes de las tres copas del árbol MOT. */
(() => {
  const { Mapa, load } = window.MapaBogota;
  const fmt = (n, d = 0) => n.toLocaleString('es-CO', { maximumFractionDigits: d, minimumFractionDigits: d });

  const bbox = (feats, filter = () => true) => {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    feats.filter(filter).forEach((f) => (f.g || [[[f.x, f.y]]]).forEach((r) => r.forEach(([x, y]) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); })));
    return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: (x1 - x0), h: (y1 - y0) };
  };

  // ── 1. PORTADA ──
  const hc = document.getElementById('hero-map');
  if (hc) {
    const map = new Mapa(hc, { layers: ['suelo', 'eep', 'humedal', 'rios'] });
    const chips = [...document.querySelectorAll('#hm-chips button')];
    const big = document.getElementById('hm-big'), lab = document.getElementById('hm-lab'), src = document.getElementById('hm-src');
    map.ready.then((d) => {
      const S = d.stats, C = d.capas;
      const city = bbox(C.suelo, (s) => s.k === 1);
      const fitW = (b, pad = 1.12) => Math.max(b.w, b.h * (map.W / map.H)) * pad;
      const avail = map.H - 230; const wv = Math.max(city.w * 1.15, city.h * 1.05 * map.W / avail); const ppm = map.W / wv; const whole = { cx: city.cx, cy: city.cy - 60 / ppm, w: wv };
      const inb = bbox(C.inund, (f) => f.k === 3);
      const SC = {
        agua: { l: ['suelo', 'eep', 'humedal', 'rios'], v: whole, big: `${fmt(S.eep)} km²`, lab: `de Estructura Ecológica Principal en el encuadre · ${S.humedales} humedales · ${S.rios} ríos con nombre`, src: 'POT Decreto 555 de 2021 · OpenStreetMap' },
        suelo: { l: ['suelo'], v: whole, big: `${fmt(S.urbano)} km²`, lab: `de suelo urbano y ${fmt(S.expansion, 1)} km² de expansión urbana; el resto del encuadre es suelo rural`, src: 'Clasificación del suelo · POT Decreto 555 de 2021' },
        movilidad: { l: ['suelo', 'tm', 'ferrea', 'metro', 'cable'], v: whole, big: `${fmt(S.metroKm)} km`, lab: `de red metro proyectada en ${S.metroN} trazados · ${fmt(S.ferreaKm)} km de red férrea · ${S.cableN} cables · ${fmt(S.tmKm)} km de troncales TransMilenio`, src: 'Red metro, férrea y cable · POT 555 · TransMilenio S.A.' },
        riesgo: { l: ['suelo', 'rios', 'inund'], v: { cx: inb.cx, cy: inb.cy, w: fitW(inb, 1.25) }, big: `${fmt(S.inund, 1)} km²`, lab: 'con amenaza por inundación por desbordamiento (categorías 1, 2 y 3 del POT)', src: 'Amenaza por inundación · POT Decreto 555 de 2021' },
        upl: { l: ['suelo', 'upl'], v: whole, big: `${S.upl}`, lab: 'Unidades de Planeamiento Local en el encuadre urbano (el POT define 33; Sumapaz queda fuera)', src: 'UPL · POT Decreto 555 de 2021' },
        cuidado: { l: ['suelo', 'upl', 'cuidado'], v: whole, big: `${S.cuidado}`, lab: `Manzanas del Cuidado: ${S.cuidadoExist} existentes y ${S.cuidado - S.cuidadoExist} proyectadas a corto, mediano y largo plazo`, src: 'Manzanas del cuidado · POT Decreto 555 de 2021' },
      };
      map.cur = { ...whole }; map.view = { ...whole };
      const stage = document.getElementById('hero-stage');
      const TIT = { agua: 'Cuenca · agua y Estructura Ecológica', suelo: 'Suelo · clasificación del POT', movilidad: 'Movilidad · red de transporte', riesgo: 'Riesgo · amenaza por inundación', upl: 'Gobernanza · Unidades de Planeamiento Local', cuidado: 'Cuidado · manzanas del cuidado' };
      const A = (c, t) => `<span class="lg"><i class="a" style="background:${c}"></i>${t}</span>`;
      const Li = (c, t, d) => `<span class="lg"><i class="l${d ? ' ' + d : ''}" style="--c:${c}"></i>${t}</span>`;
      const P = (c, t, ring) => `<span class="lg"><i class="p${ring ? ' r' : ''}" style="--c:${c}"></i>${t}</span>`;
      const URB = '<span class="lg"><i class="a o"></i>Suelo urbano</span>';
      const LEG = {
        agua: [A('rgba(63,191,138,.55)', 'Estructura Ecológica Principal'), A('rgba(95,212,176,.75)', 'Humedales'), Li('#5fd4b0', 'Ríos'), URB],
        suelo: ['<span class="lg"><i class="a o f"></i>Suelo urbano</span>', A('rgba(255,181,71,.55)', 'Suelo de expansión'), A('rgba(60,110,90,.6)', 'Suelo rural')],
        movilidad: [Li('#ffb547', 'Metro línea 1'), Li('#5fe0b0', 'Otras líneas de metro (POT)'), Li('#f7fde8', 'Red férrea · RegioTram', 'd'), Li('#ff8f7a', 'Cable aéreo', 'p'), Li('rgba(247, 253, 232,.6)', 'Troncales TransMilenio'), URB],
        riesgo: [A('rgba(255,90,80,.75)', 'Amenaza categoría 3'), A('rgba(255,150,70,.7)', 'Amenaza categoría 2'), A('rgba(255,210,90,.6)', 'Amenaza categoría 1'), Li('#5fd4b0', 'Ríos'), URB],
        upl: [Li('rgba(220,240,200,.6)', 'Límite de UPL'), URB],
        cuidado: [P('#ff8f7a', 'Manzana existente'), P('#ff8f7a', 'Manzana proyectada', true), Li('rgba(220,240,200,.6)', 'Límite de UPL'), URB],
      };
      const show = (k) => {
        const s = SC[k]; map.set(s.l, s.v);
        document.getElementById('hm-title').textContent = TIT[k];
        document.getElementById('hm-legend').innerHTML = '<b>Convenciones</b>' + LEG[k].join('') + '<span class="lg esc">Escala gráfica y norte en el plano</span>';
        chips.forEach((b) => b.classList.toggle('on', b.dataset.k === k));
        big.textContent = s.big; lab.textContent = s.lab; src.textContent = s.src;
        big.parentElement.classList.remove('flash'); void big.offsetWidth; big.parentElement.classList.add('flash');
      };
      chips.forEach((b) => b.addEventListener('click', () => show(b.dataset.k)));
      window.abrirMapaHero = (k) => {
        stage.classList.add('map-open');
        document.getElementById('hero-map-wrap').setAttribute('aria-hidden', 'false');
        map.resize(); map.cur = { ...SC[k].v, w: SC[k].v.w * 1.8 }; show(k);
      };
      document.getElementById('hm-back').addEventListener('click', () => {
        stage.classList.remove('map-open');
        document.getElementById('hero-map-wrap').setAttribute('aria-hidden', 'true');
      });
      show('agua');
    });
  }

  // ── 2. LENTE DE ESCALAS (normativa) ──
  const sc = document.getElementById('scale-map');
  const slider = document.getElementById('scale-slider');
  if (sc && slider) {
    const out = document.getElementById('scale-out'), desc = document.getElementById('scale-desc'), read = document.getElementById('lens-readout');
    const map = new Mapa(sc, { layers: ['suelo', 'eep', 'rios', 'inund', 'upl'] });
    map.ready.then((d) => {
      // foco: el polígono de amenaza categoría 3 más grande
      const big = d.capas.inund.filter((f) => f.k === 3).map((f) => ({ f, b: bbox([f]) })).sort((a, b) => b.b.w * b.b.h - a.b.w * a.b.h)[0].b;
      const W0 = 26000, W1 = 900;
      const apply = () => {
        const v = slider.value / 100;
        const w = W0 * Math.pow(W1 / W0, v);
        map.set(['suelo', 'eep', 'rios', 'inund', 'upl'], { cx: big.cx, cy: big.cy, w });
        map.labels = v < 0.35;
        const pxm = sc.getBoundingClientRect().width / w;
        const ratio = Math.round(1 / (pxm * 0.0254 / 96) / 500) * 500;
        out.textContent = `1:${fmt(ratio)}`;
        const lvl = v < 0.34 ? 0 : v < 0.7 ? 1 : 2;
        read.textContent = ['NIVEL REGIONAL · POMCA (CAR) · 1:25.000', 'NIVEL MUNICIPAL · POT / PBOT / EOT · 1:5.000', 'NIVEL DETALLADO · ESTUDIO DE RIESGO · 1:2.000'][lvl];
        desc.textContent = [
          'A escala de cuenca la amenaza se lee como manchas continuas sobre los ríos: es la lógica del POMCA, determinante de superior jerarquía (Ley 388 de 1997, art. 10).',
          'El municipio incorpora esas zonas en su POT como áreas en condición de amenaza o de riesgo, con uso condicionado.',
          'Para licenciar, la norma exige estudios detallados a 1:5.000 o 1:2.000 (Decreto 1077 de 2015) que califiquen el riesgo como mitigable o no mitigable, predio a predio. Esta capa del POT no tiene ese detalle: ahí está el desacople de escalas.',
        ][lvl];
      };
      slider.addEventListener('input', apply);
      apply();
      map.cur = { ...map.view };
    });
  }

  // ── 3. LENTES DE LAS COPAS DEL ÁRBOL MOT ──
  window.renderLente = async (layers, viewFn, size = 560) => {
    const d = await load();
    const cv = document.createElement('canvas');
    const m = Object.create(Mapa.prototype);
    m.cv = cv; m.ctx = cv.getContext('2d'); m.d = d; m.dpr = 1; m.W = size; m.H = size; cv.width = size; cv.height = size;
    m.op = {}; layers.forEach((l) => { m.op[l] = 1; }); m.labels = false; m.hud = false; m.hover = null; m.t0 = 0;
    m.cur = viewFn(d, bbox);
    m.draw(0);
    return cv.toDataURL('image/png');
  };
})();
