/* Red viva vs. modelo diseñado SOBRE BOGOTÁ REAL.
   Fondo: imagen satelital (Esri World Imagery) + Estructura Ecológica Principal y límite
   urbano del POT 555 (datos/bogota.json). Cada nodo está en un lugar real de la ciudad.
   Tamaño = grado (calculado). Doble clic oculta un nodo y la red se recalcula. */
(() => {
  const old = document.getElementById('epist-network-canvas');
  if (!old || !window.MapaBogota) return;
  const box = old.parentElement;
  old.style.display = 'none';
  const cv = document.createElement('canvas');
  cv.id = 'red-bogota'; cv.setAttribute('aria-label', 'Red sociotécnica sobre el mapa satelital de Bogotá');
  box.appendChild(cv);
  box.classList.add('red-box');
  { const conv = document.querySelector('.red-conv'); const lay = conv && conv.closest('.lay'); if (lay) lay.after(conv); }
  const ctl = document.createElement('div'); ctl.className = 'red-zoom';
  ctl.innerHTML = '<button type="button" data-z="1.25" aria-label="Acercar">+</button><button type="button" data-z="0.8" aria-label="Alejar">−</button><button type="button" data-z="0" aria-label="Encuadre inicial" title="Encuadre inicial">⌖</button>';
  box.appendChild(ctl);
  ctl.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const z = +b.dataset.z; zoomF = z ? Math.max(0.7, Math.min(2.4, zoomF * z)) : 1; setup(); });
  let W = 1180, H = 560; const dpr = Math.min(devicePixelRatio || 1, 2);
  const ctx = cv.getContext('2d');
  const $ = (id) => document.getElementById(id);

  // encuadre geográfico (lon/lat) y proyección Web Mercator a píxeles
  const C = { lon: -74.122, lat: 4.628 }, Z = 13, TS = 256;
  const wx = (lon) => (lon + 180) / 360 * 2 ** Z * TS;
  const wy = (lat) => { const r = lat * Math.PI / 180; return (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * 2 ** Z * TS; };
  let SCALE = 0.76, ox = 0, oy = 0, zoomF = 1;
  const px = (lon, lat) => [(wx(lon) - ox) * SCALE, (wy(lat) - oy) * SCALE];
  // CarMAGBOG (datos/bogota.json) → lon/lat (aproximación lineal, error de pocos metros)
  const lat0 = 4.680486111, lon0 = -74.14659167, kx = 111320 * Math.cos(lat0 * Math.PI / 180), ky = 110574;
  let ORX = 78000, ORY = 88000;
  const fromBog = (x, y) => px(lon0 + (x + ORX - 92334.879) / kx, lat0 + (y + ORY - 109320.965) / ky);

  // satélite: se reconstruye al cambiar el tamaño para encajar en la pantalla
  let sat = document.createElement('canvas'), sc = sat.getContext('2d');
  function setup() {
    const bw = box.clientWidth || 1180;
    const bh = Math.max(300, Math.min(innerHeight - 500, bw * 0.6));
    W = bw; H = bh; cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + 'px';
    // que quepan los nodos: ~16 km × 13 km
    SCALE = Math.min(W / 700, H / 720) * 0.76 * zoomF;
    ox = wx(C.lon) - W / 2 / SCALE; oy = wy(C.lat) - H / 2 / SCALE;
    sat = document.createElement('canvas'); sat.width = W * dpr; sat.height = H * dpr; sc = sat.getContext('2d'); sc.scale(dpr, dpr);
    sc.fillStyle = '#0b161c'; sc.fillRect(0, 0, W, H);
    const t0x = Math.floor(ox / TS), t1x = Math.floor((ox + W / SCALE) / TS), t0y = Math.floor(oy / TS), t1y = Math.floor((oy + H / SCALE) / TS);
    let pend = (t1x - t0x + 1) * (t1y - t0y + 1); const mySat = sc;
    for (let x = t0x; x <= t1x; x++) for (let y = t0y; y <= t1y; y++) {
      const im = new Image(); im.crossOrigin = 'anonymous';
      im.onload = () => { if (mySat !== sc) return; sc.filter = 'saturate(0.55) brightness(0.6) contrast(1.25)'; sc.drawImage(im, (x * TS - ox) * SCALE, (y * TS - oy) * SCALE, TS * SCALE + 0.5, TS * SCALE + 0.5); sc.filter = 'none'; if (--pend === 0) tint(); };
      im.onerror = () => { if (--pend === 0 && mySat === sc) tint(); };
      im.src = `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${Z}/${y}/${x}`;
    }
    NODES.forEach((n) => { n.xy = n.geo ? fromBog(n.geo[0], n.geo[1]) : px(n.lon, n.lat); n.p = [n.xy[0], n.xy[1]]; n.v = [0, 0]; });
  }
  function tint() { sc.globalCompositeOperation = 'multiply'; sc.fillStyle = '#88a3bf'; sc.fillRect(0, 0, W, H); sc.globalCompositeOperation = 'source-over'; dirty = true; }

  // nodos en lugares reales
  const CAT = { soc: '#d4f25c', eco: '#5fd4b0', inf: '#dfe8e2', ins: '#9aa7a0' };
  const IC = {
    hab: 'M8 11a3 3 0 1 0 0-.1M16 11a3 3 0 1 0 0-.1M3 20c1-3 3-4 5-4s4 1 5 4M11 20c1-3 3-4 5-4s4 1 5 4',
    agua: 'M12 3c3 4 6 7.5 6 11a6 6 0 0 1-12 0c0-3.5 3-7 6-11z',
    cult: 'M12 3l8 4.5-8 4.5-8-4.5zM4 12l8 4.5 8-4.5M4 16.5L12 21l8-4.5',
    cuid: 'M5 19V9M10 19V5M15 19v-8M20 19v-5M3 19h18',
    suelo: 'M4 20V9l6-4 6 4v11M14 20v-6h6v6M3 20h18M8 12h4M8 16h4',
    eco: 'M12 21v-8M12 13c-4 0-6-3-6-7 4 0 6 3 6 7zM12 13c4 0 6-3 6-7-4 0-6 3-6 7z',
    auto: 'M12 3l7 4v5l-7 4-7-4V7zM5 7l7 4 7-4M12 11v5',
    mov: 'M7 4h10a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM5 11h14M9 20l-1 1M15 20l1 1M8 14.5v.1M16 14.5v.1',
    gob: 'M3 20h18M5 20v-8M9 20v-8M15 20v-8M19 20v-8M3 12l9-7 9 7z',
  };
  const NODES = [
    { id: 'hab', t: 'Habitantes', cat: 'soc', lon: -74.150, lat: 4.628, lugar: 'Kennedy, la localidad más poblada' },
    { id: 'agua', t: 'Cuenca y Agua', cat: 'eco', lon: -74.137, lat: 4.585, lugar: 'Río Tunjuelo (Tunjuelito)' },
    { id: 'eco', t: 'Ecosistemas', cat: 'eco', lon: -74.094, lat: 4.658, lugar: 'Parque Metropolitano Simón Bolívar' },
    { id: 'cult', t: 'Cultura y Prácticas', cat: 'soc', lon: -74.0758, lat: 4.5981, lugar: 'Centro Histórico, Plaza de Bolívar' },
    { id: 'gob', t: 'Gobernanza', cat: 'ins', lon: -74.0905, lat: 4.6289, lugar: 'Centro Administrativo Distrital (CAD)' },
    { id: 'mov', t: 'Movilidad', cat: 'inf', lon: -74.1886, lat: 4.6296, lugar: 'Portal de las Américas (TransMilenio)' },
    { id: 'auto', t: 'Autoconstrucción', cat: 'soc', lon: -74.158, lat: 4.556, lugar: 'Borde sur: Bosa y Ciudad Bolívar' },
    { id: 'cuid', t: 'Cuidado', cat: 'soc', lon: -74.10, lat: 4.565, lugar: 'Manzana del Cuidado (POT 555)' },
    { id: 'suelo', t: 'Suelo', cat: 'inf', lon: -74.05, lat: 4.70, lugar: 'Suelo de expansión urbana (POT 555)' },
  ];
  const EDGES = {
    real: [['hab', 'cuid', 'p'], ['hab', 'auto', 'p'], ['hab', 'mov', 'p'], ['hab', 'cult', 'p'], ['hab', 'agua', 's'], ['hab', 'gob', 's'], ['eco', 'agua', 'p'], ['eco', 'suelo', 's'],
      ['agua', 'auto', 's'], ['suelo', 'auto', 'p'], ['mov', 'suelo', 's'], ['gob', 'cult', 's'], ['cuid', 'gob', 's'], ['cult', 'cuid', 'v'], ['eco', 'hab', 's']],
    model: [['gob', 'suelo', 'p'], ['gob', 'mov', 'p'], ['gob', 'agua', 's'], ['gob', 'cuid', 's'], ['gob', 'eco', 's'], ['gob', 'hab', 'v'], ['suelo', 'mov', 's']],
  };
  let mode = 'real', hidden = new Set(), sel = null, hover = null, dirty = true, D = null;

  window.MapaBogota.load().then((d) => {
    D = d; ORX = d.origen[0]; ORY = d.origen[1];
    // anclar Cuidado y Suelo a geometría oficial del POT
    const N = (id) => NODES.find((n) => n.id === id);
    const near = (pts, lon, lat) => { const [tx, ty] = px(lon, lat); return pts.map((p) => ({ p, d: Math.hypot(p.xy[0] - tx, p.xy[1] - ty) })).sort((a, b) => a.d - b.d)[0].p; };
    const cu = d.capas.cuidado.filter((c) => c.e === 'Existente').map((c) => ({ c, xy: fromBog(c.x, c.y) }));
    const k = near(cu, N('cuid').lon, N('cuid').lat); N('cuid').geo = [k.c.x, k.c.y]; N('cuid').xy = k.xy; N('cuid').lugar = k.c.n.replace(/\s+/g, ' ');
    const ex = d.capas.suelo.filter((s) => s.k === 2).flatMap((s) => s.g).map((r) => { let x = 0, y = 0; r.forEach((p) => { x += p[0]; y += p[1]; }); return { geo: [x / r.length, y / r.length], xy: fromBog(x / r.length, y / r.length), a: r.length }; })
      .filter((e) => e.xy[0] > 60 && e.xy[0] < W - 60 && e.xy[1] > 60 && e.xy[1] < H - 60);
    if (ex.length) { const e = near(ex, N('suelo').lon, N('suelo').lat); N('suelo').geo = e.geo; N('suelo').xy = e.xy; }
    dirty = true;
  });
  setup();
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(setup, 250); });

  function edges() {
    let E = EDGES[mode === 'model' ? 'model' : 'real'].filter(([a, b]) => !hidden.has(a) && !hidden.has(b));
    if (mode === 'mismatch') {
      const inModel = new Set(EDGES.model.map(([a, b]) => [a, b].sort().join()));
      const rig = (+($('epist-rig-slider')?.value || 65)) / 100;
      const gaps = E.filter(([a, b]) => !inModel.has([a, b].sort().join()));
      const nShow = Math.round(gaps.length * rig);
      E = E.filter(([a, b]) => inModel.has([a, b].sort().join())).concat(gaps.slice(0, nShow).map(([a, b]) => [a, b, 'x']));
    }
    return E;
  }
  const degree = (E) => { const g = {}; NODES.forEach((n) => { g[n.id] = 0; }); E.forEach(([a, b, t]) => { if (t !== 'v') { g[a]++; g[b]++; } }); return g; };

  function metrics(E) {
    const ids = NODES.filter((n) => !hidden.has(n.id)).map((n) => n.id);
    const adj = {}; ids.forEach((i) => { adj[i] = []; });
    E.forEach(([a, b, k]) => { if (k === 'v' || k === 'x') return; adj[a].push(b); adj[b].push(a); });
    const deg = {}; ids.forEach((i) => { deg[i] = adj[i].length; });
    const bt = {}; ids.forEach((i) => { bt[i] = 0; });
    ids.forEach((s0) => {
      const S = [], P = {}, sg = {}, d = {}; ids.forEach((i) => { P[i] = []; sg[i] = 0; d[i] = -1; }); sg[s0] = 1; d[s0] = 0; const Q = [s0];
      while (Q.length) { const v = Q.shift(); S.push(v); adj[v].forEach((w) => { if (d[w] < 0) { Q.push(w); d[w] = d[v] + 1; } if (d[w] === d[v] + 1) { sg[w] += sg[v]; P[w].push(v); } }); }
      const dl = {}; ids.forEach((i) => { dl[i] = 0; });
      while (S.length) { const w = S.pop(); P[w].forEach((v) => { dl[v] += sg[v] / sg[w] * (1 + dl[w]); }); if (w !== s0) bt[w] += dl[w]; }
    });
    const n = ids.length, norm = n > 2 ? (n - 1) * (n - 2) : 1;
    ids.forEach((i) => { bt[i] = bt[i] / norm; });
    const seen = new Set(); let comps = 0;
    ids.forEach((i) => { if (seen.has(i)) return; comps++; const st = [i]; seen.add(i); while (st.length) { const v = st.pop(); adj[v].forEach((w) => { if (!seen.has(w)) { seen.add(w); st.push(w); } }); } });
    const m = E.filter(([, , k]) => k !== 'v' && k !== 'x').length;
    return { deg, bt, comps, m, n, dens: n > 1 ? 2 * m / (n * (n - 1)) : 0, aisl: ids.filter((i) => deg[i] === 0) };
  }
  // simulación de fuerzas: ancla geográfica + repulsión con etiquetas + resortes de vínculo
  let heat = 1, firma = '';
  const reheat = (h = 1) => { heat = Math.max(heat, h); };
  function simulate(E, M) {
    const f0 = E.length + '|' + hidden.size; if (f0 !== firma) { firma = f0; reheat(1); }
    if (heat < 0.004 && !drag) return;
    const vis = NODES.filter((n) => !hidden.has(n.id));
    const cx = vis.reduce((a, n) => a + n.p[0], 0) / vis.length, cy = vis.reduce((a, n) => a + n.p[1], 0) / vis.length;
    vis.forEach((n) => {
      const iso = M.deg[n.id] === 0;
      const ka = iso ? 0.004 : 0.018;
      n.v[0] += (n.xy[0] - n.p[0]) * ka; n.v[1] += (n.xy[1] - n.p[1]) * ka;
      if (iso) { const dx = n.p[0] - cx, dy = n.p[1] - cy, L = Math.hypot(dx, dy) || 1; n.v[0] += dx / L * 0.9; n.v[1] += dy / L * 0.9; }
    });
    for (let i = 0; i < vis.length; i++) for (let j = i + 1; j < vis.length; j++) {
      const a = vis[i], b = vis[j]; let dx = b.p[0] - a.p[0], dy = b.p[1] - a.p[1]; let L = Math.hypot(dx, dy) || 0.01;
      const need = (a.rr || 24) + (b.rr || 24) + 34 + ((a.id === 'hab' || b.id === 'hab') && dy > 0 === (a.id === 'hab') ? 26 : 0) + ((a.lw || 90) + (b.lw || 90)) * 0.45 * Math.max(0, 1 - Math.abs(dy) / 46);
      if (L < need) { const f = (need - L) / L * 0.09; dx *= f; dy *= f; a.v[0] -= dx; a.v[1] -= dy; b.v[0] += dx; b.v[1] += dy; }
    }
    E.forEach(([a, b, k]) => {
      if (k === 'v' || k === 'x') return;
      const A = NODES.find((n) => n.id === a), B = NODES.find((n) => n.id === b);
      const dx = B.p[0] - A.p[0], dy = B.p[1] - A.p[1], L = Math.hypot(dx, dy) || 1, rest = 150;
      const f = (L - rest) / L * 0.006; A.v[0] += dx * f; A.v[1] += dy * f; B.v[0] -= dx * f; B.v[1] -= dy * f;
    });
    vis.forEach((n) => {
      if (n === drag) { n.v = [0, 0]; return; }
      n.v[0] *= 0.78; n.v[1] *= 0.78;
      const lim = 14 * heat + 0.4; n.v[0] = Math.max(-lim, Math.min(lim, n.v[0])); n.v[1] = Math.max(-lim, Math.min(lim, n.v[1]));
      n.p[0] += n.v[0] * heat; n.p[1] += n.v[1] * heat;
      const m = (n.rr || 24) + 8; n.p[0] = Math.max(m, Math.min(W - m - (n.lw || 90), n.p[0])); n.p[1] = Math.max(m + 10, Math.min(H - m - 22, n.p[1]));
    });
    heat *= drag ? 1 : 0.992;
  }
  let drag = null, lastM = null;
  function draw(now) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(sat, 0, 0, W, H);
    // EEP y límite urbano oficiales
    if (D) {
      ctx.fillStyle = 'rgba(120, 200, 80, .16)'; ctx.strokeStyle = 'rgba(160, 230, 90, .25)'; ctx.lineWidth = .6;
      D.capas.eep.forEach((e) => { if (e.k === 'Áreas de especial importancia ecosistémica') return; ctx.beginPath(); e.g.forEach((r) => r.forEach((p, i) => { const [x, y] = fromBog(p[0], p[1]); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); })); ctx.fill(); ctx.stroke(); });
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1; ctx.setLineDash([]);
      D.capas.suelo.filter((s) => s.k === 1).forEach((s) => s.g.forEach((r) => { ctx.beginPath(); r.forEach((p, i) => { const [x, y] = fromBog(p[0], p[1]); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); ctx.stroke(); }));
    }
    const grad = ctx.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, W * .7); grad.addColorStop(0, 'rgba(11, 21, 26,0)'); grad.addColorStop(1, 'rgba(11, 21, 26,.75)');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);

    const E = edges(), M = metrics(E), deg = M.deg, t = now / 1000; lastM = M;
    simulate(E, M);
    const btMax = Math.max(0.0001, ...Object.values(M.bt));
    const N = (id) => NODES.find((n) => n.id === id);
    E.forEach(([a, b, k], i) => {
      const A = N(a).p, B = N(b).p; const on = !sel || sel === a || sel === b;
      ctx.globalAlpha = on ? 1 : .2;
      ctx.lineCap = 'round';
      if (k === 'x') { ctx.strokeStyle = '#ff6b5a'; ctx.lineWidth = 2; ctx.setLineDash([7, 6]); }
      else if (k === 'v') { ctx.strokeStyle = 'rgba(212,242,92,.7)'; ctx.lineWidth = 1.4; ctx.setLineDash([4, 6]); }
      else { ctx.strokeStyle = '#d4f25c'; ctx.lineWidth = k === 'p' ? 3.2 : 1.4; ctx.setLineDash([]); ctx.shadowColor = '#d4f25c'; ctx.shadowBlur = k === 'p' ? 14 : 6; }
      ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke();
      ctx.shadowBlur = 0; ctx.setLineDash([]);
      // nodos intermedios y pulsos
      const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2;
      ctx.fillStyle = k === 'x' ? '#ff6b5a' : '#fff'; ctx.beginPath(); ctx.arc(mx, my, 2.6, 0, 7); ctx.fill();
      if (k === 'p' || k === 'x') { const f = (t * .35 + i * .13) % 1; ctx.fillStyle = k === 'x' ? '#ffb0a6' : '#f4ffd0'; ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 10; ctx.beginPath(); ctx.arc(A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, 3.2, 0, 7); ctx.fill(); ctx.shadowBlur = 0; }
      ctx.globalAlpha = 1;
    });
    NODES.forEach((n) => {
      if (hidden.has(n.id)) return;
      const [x, y] = n.p; const g = deg[n.id] || 0;
      const target = g === 0 ? 14 : 16 + g * 4.5 + (M.bt[n.id] / btMax) * 14;
      n.rr = (n.rr || target) + (target - (n.rr || target)) * 0.12; const r = n.rr; const iso = g === 0;
      const col = CAT[n.cat]; const on = !sel || sel === n.id || E.some(([a, b]) => (a === sel && b === n.id) || (b === sel && a === n.id));
      ctx.globalAlpha = iso ? .55 : (on ? 1 : .35);
      ctx.fillStyle = 'rgba(13, 24, 31,.9)'; ctx.strokeStyle = iso ? 'rgba(220,235,225,.5)' : col; if (iso) ctx.setLineDash([4, 4]); ctx.lineWidth = 2.2; ctx.shadowColor = col; ctx.shadowBlur = (hover === n.id || sel === n.id) ? 30 : 16;
      ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0; ctx.setLineDash([]);
      ctx.save(); ctx.translate(x - r * .5, y - r * .5); ctx.scale(r / 24, r / 24); ctx.strokeStyle = col; ctx.lineWidth = 1.7; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(new Path2D(IC[n.id])); ctx.restore();
      // etiqueta en cápsula
      ctx.font = '600 13px Montserrat, sans-serif'; const lab = iso ? n.t + ' · sin conexión' : n.t; const tw = ctx.measureText(lab).width + 22; n.lw = tw;
      let lx = x + r + 6, ly = y - 13; if (n.id === 'hab') { lx = x - tw / 2; ly = y + r + 6; }
      if (lx + tw > W - 10 || (n.id !== 'hab' && x < W * 0.42)) lx = x - r - 6 - tw;
      { ctx.fillStyle = 'rgba(13, 24, 31,.88)'; ctx.strokeStyle = 'rgba(230,240,232,.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(lx, ly, tw, 26, 13) : ctx.rect(lx, ly, tw, 26); ctx.fill(); ctx.stroke(); }
      ctx.fillStyle = '#f2f6f3'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(lab, lx + 11, ly + 13);
      n.r = r; ctx.globalAlpha = 1;
    });
    // métricas en la barra superior (calculadas)
    const fmt = (v) => String(v);
    const setT = (id, v) => { const e = document.getElementById(id); if (e && e.textContent !== v) e.textContent = v; };
    setT('rm-n', fmt(M.n)); setT('rm-m', fmt(M.m)); setT('rm-d', M.dens.toFixed(2).replace('.', ',')); setT('rm-c', fmt(M.comps));
    const cb = document.getElementById('rm-cbox'); if (cb) { cb.classList.toggle('alerta', M.comps > 1); cb.querySelector('small').textContent = M.comps === 1 ? 'componente' : 'componentes'; }
    // escala gráfica real (Web Mercator)
    const mpp = 156543.03392 * Math.cos(C.lat * Math.PI / 180) / 2 ** Z / SCALE;
    const target = 120 * mpp; const pw = Math.pow(10, Math.floor(Math.log10(target))); const step = [1, 2, 2.5, 5, 10].map((q) => q * pw).find((q) => q >= target * 0.6);
    const bw = step / mpp, sx = 22, sy = H - 26;
    ctx.fillStyle = '#e8f0ea'; ctx.font = '600 11px Montserrat, sans-serif'; ctx.textAlign = 'center';
    ctx.fillRect(sx, sy, bw, 2); [0, 0.5, 1].forEach((f) => { ctx.fillRect(sx + bw * f - 1, sy - 6, 2, 8); ctx.fillText(f === 0 ? '0' : (step * f >= 1000 ? (step * f / 1000).toLocaleString('es-CO') + (f === 1 ? ' km' : '') : step * f + (f === 1 ? ' m' : '')), sx + bw * f, sy - 10); });
    // norte
    ctx.fillStyle = '#f2f6f3'; ctx.beginPath(); ctx.moveTo(W - 34, 22); ctx.lineTo(W - 26, 42); ctx.lineTo(W - 34, 37); ctx.lineTo(W - 42, 42); ctx.closePath(); ctx.fill();
    ctx.font = '700 12px Montserrat, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('N', W - 34, 56);
    ctx.textAlign = 'right'; ctx.font = '500 9.5px Montserrat, sans-serif'; ctx.fillStyle = 'rgba(220,235,225,.5)';
    ctx.fillText('Imagen satelital: Esri, Maxar · EEP y límite urbano: POT Decreto 555 de 2021', W - 12, H - 10);
  }
  const loop = (now) => { const r = cv.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) draw(now); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);

  const hit = (e) => { const r = cv.getBoundingClientRect(); const x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height; return NODES.find((n) => !hidden.has(n.id) && Math.hypot(n.p[0] - x, n.p[1] - y) < (n.rr || 24) + 4); };
  const info = $('epist-node-callout');
  cv.addEventListener('pointermove', (e) => { const n = hit(e); hover = n ? n.id : null; cv.style.cursor = n ? 'pointer' : 'default'; });
  cv.addEventListener('click', (e) => {
    const n = hit(e); sel = n && sel !== n.id ? n.id : null;
    if (info) info.textContent = n ? `${n.t} · ${n.lugar} · ${degree(edges())[n.id]} conexiones en esta vista.` : 'Pasa o haz clic sobre un nodo para inspeccionarlo. Doble clic lo oculta.';
  });
  cv.addEventListener('dblclick', (e) => {
    const n = hit(e); if (!n) return; const before = lastM; hidden.add(n.id); sel = null;
    reheat(1);
    const after = metrics(edges());
    if (info) info.textContent = `Sin «${n.t}»: ${after.m} vínculos (antes ${before ? before.m : '—'}), ${after.comps} componente${after.comps === 1 ? '' : 's'}${after.aisl.length ? ', aislados: ' + after.aisl.map((i) => NODES.find((q) => q.id === i).t).join(', ') : ''}. Usa «Restablecer red» para volver.`;
  });
  const toCanvas = (e) => { const rc = cv.getBoundingClientRect(); return [(e.clientX - rc.left) * W / rc.width, (e.clientY - rc.top) * H / rc.height]; };
  cv.addEventListener('pointerdown', (e) => { const n = hit(e); if (n) { drag = n; reheat(0.6); cv.setPointerCapture(e.pointerId); } });
  cv.addEventListener('pointermove', (e) => { if (drag) { const [x, y] = toCanvas(e); drag.p = [x, y]; } });
  cv.addEventListener('pointerup', () => { if (drag) reheat(0.5); drag = null; });
  document.querySelectorAll('#epist-modes [data-mode]').forEach((b) => b.addEventListener('click', () => { mode = b.dataset.mode; sel = null; }));
  $('red-reset')?.addEventListener('click', () => { hidden.clear(); sel = null; NODES.forEach((n) => { n.v = [0, 0]; }); reheat(1); });
})();
