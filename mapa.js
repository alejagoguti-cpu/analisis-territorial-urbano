/* Motor cartográfico con datos REALES de Bogotá (datos/bogota.json).
   POT Decreto 555 de 2021 (Datos Abiertos Bogotá), TransMilenio S.A., © OpenStreetMap.
   Canvas 2D, HiDPI, transiciones de vista y de capas, escala gráfica y norte reales. */
(() => {
  let DATA = null;
  const load = () => DATA || (DATA = fetch('datos/bogota.json').then((r) => r.json()).then((d) => { prepare(d); return d; }));

  // ── utilidades geométricas (metros) ──
  const ringArea = (r) => { let s = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) s += (r[j][0] + r[i][0]) * (r[j][1] - r[i][1]); return Math.abs(s / 2); };
  const lineLen = (l) => { let s = 0; for (let i = 1; i < l.length; i++) s += Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]); return s; };
  const pip = (p, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { if (((r[i][1] > p[1]) !== (r[j][1] > p[1])) && (p[0] < (r[j][0] - r[i][0]) * (p[1] - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0])) c = !c; } return c; };

  function prepare(d) {
    const C = d.capas;
    // estadísticas reales calculadas de la geometría
    const km = (arr) => arr.reduce((a, f) => a + f.g.reduce((b, l) => b + lineLen(l), 0), 0) / 1000;
    const km2 = (arr) => arr.reduce((a, f) => a + f.g.reduce((b, r) => b + ringArea(r), 0), 0) / 1e6;
    d.stats = {
      upl: C.upl.length,
      urbano: km2(C.suelo.filter((s) => s.k === 1)),
      expansion: km2(C.suelo.filter((s) => s.k === 2)),
      eep: km2(C.eep),
      humedales: C.humedal.length,
      rios: C.rios.length,
      inund: km2(C.inund),
      metroKm: km(C.metro),
      metroN: C.metro.length,
      ferreaKm: km(C.ferrea),
      cableKm: km(C.cable),
      cableN: C.cable.length,
      tmKm: km(C.tm),
      tmN: new Set(C.tm.map((t) => t.n)).size,
      cuidado: C.cuidado.length,
      cuidadoExist: C.cuidado.filter((c) => c.e === 'Existente').length,
    };
    // UPL: centroide de etiqueta (punto interior aproximado)
    C.upl.forEach((u) => {
      const r = u.g.reduce((a, b) => (ringArea(b) > ringArea(a) ? b : a));
      let x = 0, y = 0; r.forEach((p) => { x += p[0]; y += p[1]; }); x /= r.length; y /= r.length;
      if (!pip([x, y], r)) { const p = r[Math.floor(r.length / 3)]; x = (x + p[0]) / 2; y = (y + p[1]) / 2; }
      u.cx = x; u.cy = y; u.area = ringArea(r);
    });
    // metro: colores por línea
    const MC = ['#ffb547', '#ff6b5a', '#c4f04c', '#5fe0b0', '#ffe066', '#d8f589', '#ff9e6b'];
    C.metro.forEach((m, i) => { m.col = /Línea metro 1/.test(m.n) ? '#ffb547' : MC[(i + 1) % MC.length]; m.len = m.g.reduce((a, l) => a + lineLen(l), 0); });
  }

  const STYLE = {
    rural: 'rgba(60, 110, 90, 0.22)', urbano: 'rgba(212, 242, 92, 0.05)', urbanoEdge: 'rgba(212, 242, 92, 0.45)', expansion: 'rgba(255, 181, 71, 0.16)',
    eep: 'rgba(63, 191, 138, 0.30)', eepEdge: 'rgba(95, 224, 176, 0.55)', humedal: 'rgba(95, 212, 176, 0.55)',
    rio: '#5fd4b0', inund: ['', 'rgba(255, 210, 90, 0.45)', 'rgba(255, 150, 70, 0.55)', 'rgba(255, 90, 80, 0.62)'],
    upl: 'rgba(220, 240, 200, 0.32)', tm: 'rgba(247, 253, 232, 0.55)', ferrea: '#f7fde8', cable: '#ff8f7a', cuidado: '#ff8f7a',
  };

  class Mapa {
    constructor(canvas, opts = {}) {
      this.cv = canvas; this.ctx = canvas.getContext('2d');
      this.layers = {}; // nombre → opacidad objetivo
      this.op = {};     // opacidad actual
      (opts.layers || []).forEach((l) => { this.layers[l] = 1; this.op[l] = 1; });
      this.view = opts.view || { cx: 17000, cy: 21000, w: 30000 };
      this.cur = { ...this.view };
      this.labels = opts.labels !== false;
      this.hud = opts.hud !== false;
      this.focusUpl = null;
      this.sel = opts.sel || null; // { layer, key, val }
      this.hover = null;
      this.t0 = performance.now();
      this.onHover = opts.onHover || null;
      this.ready = load().then((d) => { this.d = d; this.resize(); this.loop(); return d; });
      this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(canvas);
      canvas.addEventListener('pointermove', (e) => this.pick(e));
      canvas.addEventListener('pointerleave', () => { this.hover = null; this.onHover && this.onHover(null); });
    }
    destroy() { this.dead = true; this.ro && this.ro.disconnect(); }
    select(sel) { this.sel = sel; this.dirty = true; }
    isSel(layer, f) { const s = this.sel; if (!s || s.layer !== layer) return null; return f[s.key] === s.val; }
    resize() {
      const r = this.cv.getBoundingClientRect(); const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.W = Math.max(10, r.width); this.H = Math.max(10, r.height);
      this.cv.width = Math.round(this.W * dpr); this.cv.height = Math.round(this.H * dpr);
      this.dpr = dpr; this.dirty = true;
    }
    set(layers, view) {
      Object.keys(this.layers).forEach((k) => { this.layers[k] = 0; });
      layers.forEach((l) => { this.layers[l] = 1; if (this.op[l] == null) this.op[l] = 0; });
      if (view) this.view = { ...view };
      this.dirty = true;
    }
    toPx(x, y) { const s = this.W / this.cur.w; return [this.W / 2 + (x - this.cur.cx) * s, this.H / 2 - (y - this.cur.cy) * s]; }
    toM(px, py) { const s = this.W / this.cur.w; return [this.cur.cx + (px - this.W / 2) / s, this.cur.cy - (py - this.H / 2) / s]; }
    pick(e) {
      if (!this.d) return;
      const r = this.cv.getBoundingClientRect(); const px = e.clientX - r.left, py = e.clientY - r.top;
      let best = null;
      if (this.op.cuidado > 0.5) {
        for (const c of this.d.capas.cuidado) { const [x, y] = this.toPx(c.x, c.y); const dd = Math.hypot(x - px, y - py); if (dd < 14 && (!best || dd < best.d)) best = { d: dd, t: c.n.replace(/^Manzana del Cuidado\s*-\s*/, 'Manzana del Cuidado · '), s: c.e === 'Existente' ? 'Existente' : `Proyectada · plazo ${c.e.toLowerCase()}` }; }
      }
      if (!best && this.op.metro > 0.5) {
        const [mx, my] = this.toM(px, py); const tol = 10 * this.cur.w / this.W;
        for (const m of this.d.capas.metro) for (const l of m.g) for (let i = 1; i < l.length; i++) {
          const [ax, ay] = l[i - 1], [bx, by] = l[i]; const dx = bx - ax, dy = by - ay; const t = Math.max(0, Math.min(1, ((mx - ax) * dx + (my - ay) * dy) / (dx * dx + dy * dy || 1)));
          const dd = Math.hypot(ax + t * dx - mx, ay + t * dy - my); if (dd < tol && (!best || dd < best.dm)) best = { dm: dd, t: m.n, s: `${(m.len / 1000).toFixed(1)} km · POT Decreto 555` };
        }
      }
      if (!best && this.op.upl > 0.5) {
        const p = this.toM(px, py);
        const u = this.d.capas.upl.find((u) => u.g.some((r) => pip(p, r)));
        if (u) best = { t: `UPL ${u.c.replace('UPL', '')} · ${u.n}`, s: `${(u.area / 1e6).toFixed(1)} km²` };
      }
      this.hover = best ? { ...best, px, py } : null;
      this.onHover && this.onHover(this.hover);
      this.dirty = true;
    }
    loop() {
      const tick = (now) => {
        if (this.dead) return;
        const k = 0.085; let moving = false;
        for (const key of ['cx', 'cy', 'w']) { const dv = this.view[key] - this.cur[key]; if (Math.abs(dv) > (key === 'w' ? 2 : 0.5)) { this.cur[key] += dv * k; moving = true; } else this.cur[key] = this.view[key]; }
        for (const l in this.layers) { const dv = this.layers[l] - (this.op[l] || 0); if (Math.abs(dv) > 0.01) { this.op[l] = (this.op[l] || 0) + dv * 0.12; moving = true; } else this.op[l] = this.layers[l]; }
        const vis = this.cv.getBoundingClientRect(); const onScreen = vis.bottom > 0 && vis.top < innerHeight;
        if (onScreen && (moving || this.dirty || this.anim())) this.draw(now);
        this.dirty = false;
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
    anim() { return (this.op.metro || 0) > 0.05 || (this.op.cable || 0) > 0.05 || (this.op.cuidado || 0) > 0.05 || (this.op.rios || 0) > 0.05; }

    path(rings, close) {
      const c = this.ctx; c.beginPath();
      for (const r of rings) { for (let i = 0; i < r.length; i++) { const [x, y] = this.toPx(r[i][0], r[i][1]); if (i) c.lineTo(x, y); else c.moveTo(x, y); } if (close) c.closePath(); }
    }
    draw(now) {
      const c = this.ctx, d = this.d.capas, o = this.op, t = (now - this.t0) / 1000;
      c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      c.clearRect(0, 0, this.W, this.H);
      const px = this.W / this.cur.w; // px por metro
      const A = (k) => o[k] || 0;

      // suelo
      if (A('suelo') > 0.01) {
        c.globalAlpha = A('suelo');
        for (const s of d.suelo) { const sl = this.isSel('suelo', s); c.globalAlpha = A('suelo') * (sl === false ? 0.3 : 1); this.path(s.g, true); c.fillStyle = sl ? (s.k === 1 ? 'rgba(214, 245, 130,.32)' : s.k === 2 ? 'rgba(255,181,71,.5)' : 'rgba(60,140,110,.45)') : (s.k === 1 ? STYLE.urbano : s.k === 2 ? STYLE.expansion : STYLE.rural); c.fill('evenodd'); if (s.k === 1 || sl) { c.strokeStyle = sl ? '#fff' : STYLE.urbanoEdge; c.lineWidth = sl ? 1.6 : 1; c.stroke(); } }
      }
      // EEP
      if (A('eep') > 0.01) {
        c.globalAlpha = A('eep');
        for (const e of d.eep) { this.path(e.g, true); c.fillStyle = STYLE.eep; c.fill('evenodd'); }
        c.strokeStyle = STYLE.eepEdge; c.lineWidth = 0.6;
        for (const e of d.eep) { if (e.k === 'Zonas de conservación' || e.k === 'Áreas Protegidas SINAP') { this.path(e.g, true); c.stroke(); } }
      }
      if (A('humedal') > 0.01) {
        c.globalAlpha = A('humedal');
        for (const h of d.humedal) { this.path(h.g, true); c.fillStyle = STYLE.humedal; c.fill(); }
      }
      // inundación
      if (A('inund') > 0.01) {
        c.globalAlpha = A('inund');
        for (const k of [1, 2, 3]) for (const f of d.inund) if (f.k === k) { this.path(f.g, true); c.fillStyle = STYLE.inund[k]; c.fill('evenodd'); }
      }
      // UPL
      if (A('upl') > 0.01) {
        c.globalAlpha = A('upl');
        c.strokeStyle = STYLE.upl; c.lineWidth = 1;
        for (const u of d.upl) { const sl = this.isSel('upl', u); this.path(u.g, true); if (sl || (this.hover && this.hover.t && this.hover.t.endsWith(u.n))) { c.fillStyle = sl ? 'rgba(211, 244, 121,.32)' : 'rgba(211, 244, 121,.16)'; c.fill(); } c.strokeStyle = sl ? '#fff' : STYLE.upl; c.lineWidth = sl ? 2 : 1; c.stroke(); }
        if (this.labels && px > 0.018) {
          c.font = '600 11px "Plus Jakarta Sans", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
          for (const u of d.upl) { if (u.area * px * px < 2600) continue; const [x, y] = this.toPx(u.cx, u.cy); c.fillStyle = 'rgba(244, 252, 223,.62)'; c.fillText(u.n, x, y); }
        }
      }
      // ríos
      if (A('rios') > 0.01) {
        c.globalAlpha = A('rios'); c.lineCap = 'round'; c.lineJoin = 'round';
        for (const r of d.rios) { const sl = this.isSel('rios', r); const main = /Bogotá|Tunjuel|Fucha|Salitre|Juan Amarillo|Torca/.test(r.n); c.globalAlpha = A('rios') * (sl === false ? 0.3 : 1); this.path(r.g, false); c.strokeStyle = sl ? 'rgba(140, 230, 200,.45)' : 'rgba(95, 212, 176,.25)'; c.lineWidth = sl ? 12 : main ? 6 : 3; c.stroke(); c.strokeStyle = sl ? '#d6fff0' : STYLE.rio; c.lineWidth = sl ? 3.2 : main ? 2 : 1; c.stroke(); }
        c.globalAlpha = A('rios');
      }
      // TransMilenio troncales
      if (A('tm') > 0.01) {
        c.globalAlpha = A('tm') * 0.9; c.strokeStyle = STYLE.tm; c.lineWidth = 1.4; c.setLineDash([]);
        for (const f of d.tm) { const sl = this.isSel('tm', f); c.globalAlpha = A('tm') * (sl === false ? 0.25 : 0.9); c.lineWidth = sl ? 3.4 : 1.4; c.strokeStyle = sl ? '#fff' : STYLE.tm; this.path(f.g, false); c.stroke(); }
      }
      // red férrea
      if (A('ferrea') > 0.01) {
        c.globalAlpha = A('ferrea'); c.strokeStyle = STYLE.ferrea; c.lineWidth = 1.6; c.setLineDash([7, 4]);
        for (const f of d.ferrea) { this.path(f.g, false); c.stroke(); }
        c.setLineDash([]);
      }
      // metro + trenes animados sobre la geometría real
      if (A('metro') > 0.01) {
        c.globalAlpha = A('metro'); c.lineCap = 'round';
        for (const m of d.metro) {
          const sl = this.isSel('metro', m); const k = sl === false ? 0.22 : 1;
          this.path(m.g, false); c.strokeStyle = m.col; c.globalAlpha = A('metro') * 0.22 * k; c.lineWidth = sl ? 14 : 8; c.stroke();
          c.globalAlpha = A('metro') * k; c.lineWidth = sl ? 4 : 2.6; c.stroke();
        }
        c.globalAlpha = A('metro');
        c.fillStyle = '#fff';
        for (const m of d.metro) for (const l of m.g) {
          const L = lineLen(l); if (L < 500) continue;
          const n = Math.max(1, Math.round(L / 6000));
          for (let k = 0; k < n; k++) { const s = ((t * 450 + k * L / n) % L); const p = along(l, s); const [x, y] = this.toPx(p[0], p[1]); c.beginPath(); c.arc(x, y, 2.6, 0, 7); c.shadowColor = m.col; c.shadowBlur = 10; c.fill(); }
        }
        c.shadowBlur = 0;
      }
      // cables
      if (A('cable') > 0.01) {
        c.globalAlpha = A('cable'); c.strokeStyle = STYLE.cable; c.lineWidth = 1.8; c.setLineDash([2, 4]);
        for (const f of d.cable) { this.path(f.g, false); c.stroke(); }
        c.setLineDash([]); c.fillStyle = STYLE.cable;
        for (const f of d.cable) for (const l of f.g) { for (const p of [l[0], l[l.length - 1]]) { const [x, y] = this.toPx(p[0], p[1]); c.beginPath(); c.arc(x, y, 3, 0, 7); c.fill(); } }
      }
      // manzanas del cuidado: anillo + haz
      if (A('cuidado') > 0.01) {
        for (const m of d.cuidado) {
          const [x, y] = this.toPx(m.x, m.y); const ex = m.e === 'Existente';
          if (this.cuidadoFiltro && !this.cuidadoFiltro(m)) continue;
          const pulse = (t * 0.6 + (m.x % 997) / 997) % 1;
          c.globalAlpha = A('cuidado') * (1 - pulse) * 0.6; c.strokeStyle = STYLE.cuidado; c.lineWidth = 1.2;
          c.beginPath(); c.arc(x, y, 4 + pulse * 16, 0, 7); c.stroke();
          c.globalAlpha = A('cuidado');
          c.beginPath(); c.arc(x, y, ex ? 4.5 : 3.5, 0, 7);
          if (ex) { c.fillStyle = STYLE.cuidado; c.shadowColor = STYLE.cuidado; c.shadowBlur = 12; c.fill(); c.shadowBlur = 0; }
          else { c.strokeStyle = STYLE.cuidado; c.lineWidth = 1.4; c.stroke(); }
        }
      }
      c.globalAlpha = 1;
      if (this.hud) this.drawHud(px);
      if (this.hover) {
        const { px: hx, py: hy, t: tt, s } = this.hover;
        c.font = '700 12.5px "Plus Jakarta Sans", sans-serif'; const w1 = c.measureText(tt).width; c.font = '500 11.5px "Plus Jakarta Sans", sans-serif'; const w2 = c.measureText(s).width;
        const w = Math.max(w1, w2) + 22, h = 44; let bx = hx + 14, by = hy - h - 10; if (bx + w > this.W - 8) bx = hx - w - 14; if (by < 8) by = hy + 14;
        c.fillStyle = 'rgba(15, 29, 37, .92)'; c.strokeStyle = 'rgba(223, 247, 158, .35)'; c.lineWidth = 1;
        c.beginPath(); c.roundRect ? c.roundRect(bx, by, w, h, 10) : c.rect(bx, by, w, h); c.fill(); c.stroke();
        c.textAlign = 'left'; c.textBaseline = 'alphabetic';
        c.fillStyle = '#fff'; c.font = '700 12.5px "Plus Jakarta Sans", sans-serif'; c.fillText(tt, bx + 11, by + 18);
        c.fillStyle = 'rgba(238, 251, 204,.75)'; c.font = '500 11.5px "Plus Jakarta Sans", sans-serif'; c.fillText(s, bx + 11, by + 34);
      }
    }
    drawHud(px) {
      const c = this.ctx;
      // escala gráfica real
      const target = 110 / px; const pow = Math.pow(10, Math.floor(Math.log10(target)));
      const step = [1, 2, 5, 10].map((m) => m * pow).find((v) => v >= target * 0.6) || pow * 10;
      const bw = step * px; const x0 = 18, y0 = this.H - 22;
      c.fillStyle = 'rgba(244, 252, 223,.85)'; c.fillRect(x0, y0, bw / 2, 3); c.fillStyle = 'rgba(244, 252, 223,.3)'; c.fillRect(x0 + bw / 2, y0, bw / 2, 3);
      c.strokeStyle = 'rgba(244, 252, 223,.6)'; c.lineWidth = 1; c.strokeRect(x0, y0, bw, 3);
      c.font = '600 10.5px "Plus Jakarta Sans", sans-serif'; c.textAlign = 'left'; c.fillStyle = 'rgba(244, 252, 223,.8)';
      c.fillText('0', x0 - 2, y0 - 6); c.textAlign = 'right'; c.fillText(step >= 1000 ? `${step / 1000} km` : `${step} m`, x0 + bw + 4, y0 - 6);
      // escala numérica aproximada (96 dpi)
      const ratio = Math.round(1 / (px * 0.0254 / 96) / 500) * 500;
      c.textAlign = 'left'; c.fillStyle = 'rgba(238, 251, 204,.55)'; c.fillText(`≈ 1:${ratio.toLocaleString('es-CO')} en pantalla`, x0 + bw + 14, y0 + 3);
      // norte
      const nx = this.W - 26, ny = 30;
      c.fillStyle = 'rgba(244, 252, 223,.85)'; c.beginPath(); c.moveTo(nx, ny - 13); c.lineTo(nx + 6, ny + 6); c.lineTo(nx, ny + 2); c.lineTo(nx - 6, ny + 6); c.closePath(); c.fill();
      c.textAlign = 'center'; c.font = '700 10px "Plus Jakarta Sans", sans-serif'; c.fillText('N', nx, ny + 19);
      // fuente
      c.textAlign = 'right'; c.font = '500 9.5px "Plus Jakarta Sans", sans-serif'; c.fillStyle = 'rgba(238, 251, 204,.42)';
      c.fillText('POT Bogotá · Decreto 555 de 2021 · TransMilenio · © OpenStreetMap', this.W - 12, this.H - 10);
    }
  }
  function along(l, s) {
    for (let i = 1; i < l.length; i++) { const seg = Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]); if (s <= seg) { const k = s / (seg || 1); return [l[i - 1][0] + (l[i][0] - l[i - 1][0]) * k, l[i - 1][1] + (l[i][1] - l[i - 1][1]) * k]; } s -= seg; }
    return l[l.length - 1];
  }
  window.MapaBogota = { Mapa, load };
})();
