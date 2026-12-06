/* Diagrama de bucle causal (CLD) ANCLADO AL TERRITORIO REAL:
   ciclo de impermeabilización y riesgo hídrico en la cuenca baja del río Tunjuelo
   hasta su entrega al río Bogotá. Cada variable se ubica en un lugar real y lleva un
   indicador medido en el POT Decreto 555 de 2021 / OpenStreetMap. El tipo de bucle
   (R o B) se calcula contando relaciones negativas en cada ciclo detectado. */
(() => {
  const cv = document.getElementById('cld-canvas');
  if (!cv || !window.MapaBogota) return;
  const { Mapa, load } = window.MapaBogota;
  const $ = (id) => document.getElementById(id);
  const fmt = (n, d = 0) => n.toLocaleString('es-CO', { maximumFractionDigits: d, minimumFractionDigits: d });
  const W = 1180, H = 560;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = W * dpr; cv.height = H * dpr; cv.style.aspectRatio = `${W} / ${H}`;
  const ctx = cv.getContext('2d');

  const lineLen = (l) => { let s = 0; for (let i = 1; i < l.length; i++) s += Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]); return s; };
  const along = (l, s) => { for (let i = 1; i < l.length; i++) { const g = Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]); if (s <= g) { const k = s / (g || 1); return [l[i - 1][0] + (l[i][0] - l[i - 1][0]) * k, l[i - 1][1] + (l[i][1] - l[i - 1][1]) * k]; } s -= g; } return l[l.length - 1]; };
  const ringArea = (r) => { let s = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) s += (r[j][0] + r[i][0]) * (r[j][1] - r[i][1]); return Math.abs(s / 2); };
  const cen = (g) => { let x = 0, y = 0, n = 0; g.forEach((r) => r.forEach(([a, b]) => { x += a; y += b; n++; })); return [x / n, y / n]; };
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const segD = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1]; const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(a[0] + t * dx - p[0], a[1] + t * dy - p[1]); };

  let base, view, N = {}, systemic = false, pulses = [], sel = null, ready = false;

  load().then((d) => {
    const C = d.capas;
    // cauce real del Tunjuelo: unir tramos y orientar de aguas arriba a aguas abajo (hacia el río Bogotá)
    const pieces = C.rios.filter((r) => /Tunjuel/.test(r.n)).flatMap((r) => r.g).map((l) => [...l]).sort((a, b) => lineLen(b) - lineLen(a));
    let tun = pieces.shift(); let grew = true;
    while (grew && pieces.length) {
      grew = false;
      for (let i = 0; i < pieces.length; i++) {
        const p = pieces[i], a = tun[0], z = tun[tun.length - 1], pa = p[0], pz = p[p.length - 1], T = 120;
        if (dist(z, pa) < T) tun = tun.concat(p.slice(1)); else if (dist(z, pz) < T) tun = tun.concat([...p].reverse().slice(1));
        else if (dist(a, pz) < T) tun = p.concat(tun.slice(1)); else if (dist(a, pa) < T) tun = [...p].reverse().concat(tun.slice(1));
        else continue;
        pieces.splice(i, 1); grew = true; break;
      }
    }
    const bog = C.rios.find((r) => r.n === 'Río Bogotá').g;
    const dBog = (p) => Math.min(...bog.flatMap((l) => l.slice(1).map((q, i) => segD(p, l[i], q))));
    const river = dBog(tun[0]) < dBog(tun[tun.length - 1]) ? [...tun].reverse() : tun;
    const L = lineLen(river);
    const at = (f) => along(river, L * f);
    const mouth = river[river.length - 1];
    // punto aguas abajo sobre el río Bogotá (~4 km después de la entrega)
    const bl = bog.sort((a, b) => lineLen(b) - lineLen(a))[0];
    let bi = 0, bd = 1e12; bl.forEach((p, i) => { const dd = dist(p, mouth); if (dd < bd) { bd = dd; bi = i; } });
    const bLen = lineLen(bl.slice(0, bi + 1)); const down1 = along(bl, Math.max(0, bLen - 4000)), down2 = along(bl, bLen + 4000);
    const aguasAbajo = dist(down1, at(0.5)) > dist(down2, at(0.5)) ? down1 : down2;

    // indicadores reales
    const exp = C.suelo.filter((s) => s.k === 2).flatMap((s) => s.g).map((r) => ({ r, c: cen([r]), a: ringArea(r) }));
    const expNear = exp.sort((a, b) => dist(a.c, at(0.15)) - dist(b.c, at(0.15)))[0];
    const big = C.inund.filter((f) => f.k === 3).map((f) => ({ f, c: cen(f.g), a: f.g.reduce((s, r) => s + ringArea(r), 0) }))
      .filter((x) => river.some((p) => dist(p, x.c) < 1500)).sort((a, b) => b.a - a.a)[0];
    const segs = (g) => { const s = []; g.forEach((l) => { for (let i = 1; i < l.length; i++) s.push([l[i - 1], l[i]]); }); return s; };
    const amzNear = (g) => { const sg = segs(g); return C.inund.filter((f) => sg.some(([a, b]) => segD(cen(f.g), a, b) < 600)).reduce((s, f) => s + f.g.reduce((t, r) => t + ringArea(r), 0), 0) / 1e4; };
    const upl = C.upl.filter((u) => river.some((p) => u.g.some((r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { if (((r[i][1] > p[1]) !== (r[j][1] > p[1])) && (p[0] < (r[j][0] - r[i][0]) * (p[1] - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0])) c = !c; } return c; })));
    const uplMid = upl.map((u) => ({ u, dd: dist([u.cx, u.cy], at(0.55)) })).sort((a, b) => a.dd - b.dd)[0].u;
    const hum = C.humedal.map((h) => ({ h, c: cen(h.g), a: h.g.reduce((s, r) => s + ringArea(r), 0) })).sort((a, b) => dist(a.c, at(0.8)) - dist(b.c, at(0.8)))[0];

    N = {
      crec: { p: expNear.c, t: 'Crecimiento urbano', v: `Suelo de expansión cercano: ${fmt(expNear.a / 1e4)} ha`, col: '#b7e539' },
      imp: { p: [uplMid.cx, uplMid.cy], t: 'Área impermeable', v: `${uplMid.c.replace('UPL', 'UPL ')} ${uplMid.n}: ${fmt(uplMid.area / 1e4)} ha urbanas`, col: '#c98500' },
      esc: { p: at(0.42), t: 'Caudal pico de escorrentía', v: `Río Tunjuelito: ${fmt(L / 1000, 1)} km de cauce en el encuadre`, col: '#d95926' },
      cap: { p: at(0.62), t: 'Superación de capacidad del cauce', v: `Amenaza a ≤ 600 m del Tunjuelito: ${fmt(amzNear(C.rios.filter((r) => /Tunjuel/.test(r.n)).flatMap((r) => r.g)))} ha`, col: '#d95926' },
      inu: { p: big.c, t: 'Inundaciones locales', v: `Mancha de amenaza cat. 3: ${fmt(big.a / 1e4, 1)} ha (POT)`, col: '#e66767' },
      inv: { p: at(0.8), t: 'Inversión en canalización rígida', v: 'Rectifica y reviste el cauce', col: '#cdf366', alt: { p: hum.c, t: 'Infraestructura verde (SUDS)', v: `${hum.h.n}: ${fmt(hum.a / 1e4, 1)} ha`, col: '#199e70' } },
      vel: { p: at(0.93), t: 'Velocidad de tránsito del flujo', v: `Entrega al río Bogotá`, col: '#c98500' },
      aba: { p: aguasAbajo, t: 'Inundaciones aguas abajo', v: `Amenaza a ≤ 600 m del río Bogotá: ${fmt(amzNear(C.rios.find((r) => r.n === 'Río Bogotá').g))} ha`, col: '#e66767' },
    };
    // encuadre que contiene todos los nodos
    const pts = Object.values(N).flatMap((n) => [n.p, n.alt ? n.alt.p : n.p]);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; pts.concat(river).forEach(([x, y]) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); });
    const w = Math.max((x1 - x0) * 2.3, (y1 - y0) * 1.25 * W / H);
    view = { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w };
    // mapa base real
    const off = document.createElement('canvas');
    const m = Object.create(Mapa.prototype);
    m.cv = off; m.ctx = off.getContext('2d'); m.d = d; m.dpr = dpr; m.W = W; m.H = H; off.width = W * dpr; off.height = H * dpr;
    m.op = { suelo: 1, eep: 0.6, humedal: 1, inund: 1, rios: 1, upl: 0.7 }; m.labels = true; m.hud = true; m.hover = null; m.t0 = 0; m.cur = view;
    m.draw(0); base = off;
    ready = true; spawn('crec'); loop();
  });

  const px = ([x, y]) => [W / 2 + (x - view.cx) * W / view.w, H / 2 - (y - view.cy) * W / view.w];
  const node = (id) => (systemic && N[id].alt ? N[id].alt : N[id]);
  const EDGES = () => systemic ? [
    ['crec', 'imp', '+'], ['imp', 'esc', '+'], ['esc', 'cap', '+'], ['cap', 'inu', '+'], ['inu', 'inv', '+'], ['inv', 'imp', '−'], ['inv', 'vel', '−'], ['vel', 'aba', '+'],
  ] : [
    ['crec', 'imp', '+'], ['imp', 'esc', '+'], ['esc', 'cap', '+'], ['cap', 'inu', '+'], ['inu', 'inv', '+'], ['inv', 'inu', '−'], ['inv', 'vel', '+'], ['vel', 'aba', '+'], ['aba', 'crec', '−'],
  ];
  // ciclos simples y su tipo: número par de (−) → R; impar → B
  function loops() {
    const E = EDGES(), out = [], seen = new Set();
    const adj = {}; E.forEach(([a, b, s]) => { (adj[a] = adj[a] || []).push([b, s]); });
    const dfs = (start, cur, path, neg) => {
      for (const [nx, s] of adj[cur] || []) {
        const n2 = neg + (s === '−' ? 1 : 0);
        if (nx === start) { const key = [...path].sort().join(); if (!seen.has(key)) { seen.add(key); out.push({ path: [...path], neg: n2 }); } }
        else if (!path.includes(nx) && nx > start) dfs(start, nx, [...path, nx], n2);
      }
    };
    Object.keys(N).forEach((s) => dfs(s, s, [s], 0));
    const ORD = ['crec', 'imp', 'esc', 'cap', 'inu', 'inv', 'vel', 'aba'];
    return out.map((l) => { const k = l.path.indexOf(ORD.find((o) => l.path.includes(o))); return { ...l, path: l.path.slice(k).concat(l.path.slice(0, k)), type: l.neg % 2 === 0 ? 'R' : 'B' }; }).sort((a, b) => a.path.length - b.path.length);
  }
  function spawn(id) { EDGES().filter((e) => e[0] === id).forEach((e) => pulses.push({ e, t: 0 })); }

  function curve(a, b) {
    const [ax, ay] = px(node(a).p), [bx, by] = px(node(b).p);
    const mx = (ax + bx) / 2, my = (ay + by) / 2, dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1;
    const k = Math.min(70, L * 0.22);
    return { ax, ay, bx, by, cx: mx - dy / L * k, cy: my + dx / L * k };
  }
  const qpt = (c, t) => [(1 - t) * (1 - t) * c.ax + 2 * (1 - t) * t * c.cx + t * t * c.bx, (1 - t) * (1 - t) * c.ay + 2 * (1 - t) * t * c.cy + t * t * c.by];

  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.globalAlpha = 0.8; ctx.drawImage(base, 0, 0, W, H); ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(21, 25, 10,.35)'; ctx.fillRect(0, 0, W, H);
    const E = EDGES();
    // aristas
    E.forEach(([a, b, s]) => {
      const c = curve(a, b); const on = !sel || sel === a || sel === b;
      ctx.globalAlpha = on ? 1 : 0.25;
      ctx.strokeStyle = s === '−' ? '#e66767' : 'rgba(229, 249, 176,.85)'; ctx.lineWidth = 1.8;
      ctx.setLineDash(s === '−' ? [6, 4] : []);
      ctx.beginPath(); ctx.moveTo(c.ax, c.ay); ctx.quadraticCurveTo(c.cx, c.cy, c.bx, c.by); ctx.stroke(); ctx.setLineDash([]);
      // flecha
      const [ex, ey] = qpt(c, 0.86), [fx, fy] = qpt(c, 0.9); const ang = Math.atan2(fy - ey, fx - ex);
      ctx.fillStyle = ctx.strokeStyle; ctx.beginPath(); ctx.moveTo(fx + Math.cos(ang) * 6, fy + Math.sin(ang) * 6); ctx.lineTo(fx + Math.cos(ang + 2.5) * 8, fy + Math.sin(ang + 2.5) * 8); ctx.lineTo(fx + Math.cos(ang - 2.5) * 8, fy + Math.sin(ang - 2.5) * 8); ctx.fill();
      // polaridad
      const [qx, qy] = qpt(c, 0.5);
      ctx.fillStyle = '#272e12'; ctx.beginPath(); ctx.arc(qx, qy, 9, 0, 7); ctx.fill(); ctx.strokeStyle = s === '−' ? '#e66767' : '#ddf797'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = '700 12px "Plus Jakarta Sans", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, qx, qy + 0.5);
      ctx.globalAlpha = 1;
    });
    // pulsos
    pulses.forEach((p) => {
      const c = curve(p.e[0], p.e[1]); const [x, y] = qpt(c, p.t);
      ctx.fillStyle = p.e[2] === '−' ? '#ff9a8a' : '#f1fbd3'; ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 14;
      ctx.beginPath(); ctx.arc(x, y, 4.5, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
    });
    // nodos: anillo en el lugar real; tarjetas en columnas laterales con línea guía
    const ids = Object.keys(N);
    const anchors = ids.map((id) => { const n = node(id); const [x, y] = px(n.p); return { id, n, x, y }; });
    const left = anchors.filter((q) => q.x < W / 2).sort((p, q) => p.y - q.y);
    const right = anchors.filter((q) => q.x >= W / 2).sort((p, q) => p.y - q.y);
    // equilibrar columnas
    while (left.length - right.length > 1) right.push(left.splice(left.reduce((m, q, i) => (q.x > left[m].x ? i : m), 0), 1)[0]);
    while (right.length - left.length > 1) left.push(right.splice(right.reduce((m, q, i) => (q.x < right[m].x ? i : m), 0), 1)[0]);
    left.sort((p, q) => p.y - q.y); right.sort((p, q) => p.y - q.y);
    const BW = 268, BH = 44, GAP = 12;
    const place = (col, side) => {
      const tot = col.length * BH + (col.length - 1) * GAP; let y = Math.max(16, (H - tot) / 2);
      col.forEach((q) => { q.bx = side === 'l' ? 16 : W - BW - 16; q.by = y; y += BH + GAP; });
    };
    place(left, 'l'); place(right, 'r');
    anchors.forEach((q) => {
      const { n, x, y, id } = q; const on = !sel || sel === id;
      ctx.globalAlpha = on ? 1 : 0.35;
      const ex = q.bx < W / 2 ? q.bx + BW : q.bx, ey = q.by + BH / 2;
      ctx.strokeStyle = n.col; ctx.lineWidth = 1; ctx.globalAlpha = (on ? 0.8 : 0.25);
      ctx.beginPath(); ctx.moveTo(ex, ey); const kx = q.bx < W / 2 ? ex + 24 : ex - 24; ctx.lineTo(kx, ey); ctx.lineTo(x, y); ctx.stroke();
      ctx.globalAlpha = on ? 1 : 0.35;
      ctx.strokeStyle = n.col; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 9, 0, 7); ctx.stroke();
      ctx.fillStyle = n.col; ctx.beginPath(); ctx.arc(x, y, 3.5, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(31, 38, 14,.92)'; ctx.strokeStyle = n.col; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(q.bx, q.by, BW, BH, 10) : ctx.rect(q.bx, q.by, BW, BH); ctx.fill(); ctx.stroke();
      ctx.fillStyle = n.col; ctx.fillRect(q.bx, q.by + 8, 3, BH - 16);
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = '#fff'; ctx.font = '700 12.5px "Plus Jakarta Sans", sans-serif'; ctx.fillText(n.t, q.bx + 14, q.by + 18);
      ctx.fillStyle = 'rgba(240, 251, 209,.8)'; ctx.font = '500 11px "Plus Jakarta Sans", sans-serif';
      let v = n.v; while (ctx.measureText(v).width > BW - 24 && v.length > 8) v = v.slice(0, -2); if (v !== n.v) v = v.slice(0, -1) + '…';
      ctx.fillText(v, q.bx + 14, q.by + 33);
      n._box = [q.bx, q.by, BW, BH, x, y];
      ctx.globalAlpha = 1;
    });
  }

  function loop() {
    const f = () => {
      const r = cv.getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight) {
        pulses.forEach((p) => { p.t += 0.012; });
        const done = pulses.filter((p) => p.t >= 1); pulses = pulses.filter((p) => p.t < 1);
        done.forEach((p) => { if (pulses.length < 14) spawn(p.e[1]); });
        if (!pulses.length) spawn('crec');
        draw();
      }
      requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
    report();
  }

  function report() {
    const L = loops();
    const name = (id) => node(id).t.toLowerCase();
    $('cld-status-text').textContent = systemic ? 'ENFOQUE SISTÉMICO · SUDS' : 'ENFOQUE MECANICISTA · CANALIZACIÓN';
    const box = $('cld-loops');
    if (box) box.innerHTML = L.map((l, i) => `<div class="loop ${l.type}"><b>${l.type}${i + 1}</b><span>${l.path.map(name).join(' → ')} → ${name(l.path[0])}</span><em>${l.neg} relación${l.neg === 1 ? '' : 'es'} negativa${l.neg === 1 ? '' : 's'} → ${l.type === 'R' ? 'reforzador' : 'balanceador'}</em></div>`).join('')
      + (systemic ? '' : '<div class="loop note"><span>La canalización acelera el flujo (+) y transfiere el pico al río Bogotá: alivia el bucle local y agrava aguas abajo.</span></div>');
  }

  $('cld-mode-btn')?.addEventListener('click', () => {
    if (!ready) return;
    systemic = !systemic; pulses = []; spawn('crec');
    $('cld-mode-btn').textContent = systemic ? 'Volver a canalización' : 'Cambiar a enfoque SUDS';
    report();
  });
  $('cld-pulse-btn')?.addEventListener('click', () => ready && spawn(sel || 'crec'));
  cv.addEventListener('click', (e) => {
    if (!ready) return;
    const r = cv.getBoundingClientRect(); const mx = (e.clientX - r.left) * W / r.width, my = (e.clientY - r.top) * H / r.height;
    const hit = Object.keys(N).find((id) => { const b = node(id)._box; return b && ((mx >= b[0] && mx <= b[0] + b[2] && my >= b[1] && my <= b[1] + b[3]) || Math.hypot(mx - b[4], my - b[5]) < 14); });
    sel = hit && sel !== hit ? hit : null; if (hit) spawn(hit);
  });
})();
