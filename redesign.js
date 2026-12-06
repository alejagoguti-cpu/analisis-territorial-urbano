/* Rediseño premium: diagrama orbital del hero, parallax suave del fondo y
   halo que sigue al cursor en los paneles de vidrio. Sin dependencias. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── Diagrama orbital de las 6 capas ──
  const LAYERS = [
    { k: 'Cuenca', d: 'POMCA 1:25.000 · rondas · recarga', href: '#normativa', ic: 'M4 14c3-3 5-3 8 0s5 3 8 0M4 9c3-3 5-3 8 0s5 3 8 0' },
    { k: 'Suelo', d: 'POT / PBOT / EOT · densidad', href: '#epistemologia', ic: 'M4 20V10l5-3 5 3v10M14 20v-6l3-2 3 2v6M3 20h18' },
    { k: 'Movilidad', d: 'Red multimodal · matrices O-D', href: '#matriz', ic: 'M5 18a2 2 0 1 0 0-.1M19 6a2 2 0 1 0 0-.1M7 17c6 0 4-10 10-10' },
    { k: 'Riesgo', d: 'Amenaza por inundación · POT', href: '#cld', ic: 'M12 3l9 16H3zM12 10v4M12 17v.1' },
    { k: 'Gobernanza', d: 'UPL · planeación local', href: '#fases', ic: 'M8 11a3 3 0 1 0 0-.1M16 11a3 3 0 1 0 0-.1M3 20c1-3 3-4 5-4s4 1 5 4M11 20c1-3 3-4 5-4s4 1 5 4' },
    { k: 'Cuidado', d: 'Manzanas del cuidado · POT 555', href: '#sim-complejo', ic: 'M4 19h16M7 16V9M12 16V5M17 16v-4' },
  ];
  const orbit = document.getElementById('orbit');
  const nodesEl = document.getElementById('orbit-nodes');
  const linksEl = document.getElementById('orbit-links');
  const sub = document.getElementById('orbit-sub');
  if (orbit && nodesEl && linksEl) {
    const NS = 'http://www.w3.org/2000/svg';
    const R = 250, C = 300;
    LAYERS.forEach((L, i) => {
      const a = (-90 + i * 60) * Math.PI / 180;
      const x = C + R * Math.cos(a), y = C + R * Math.sin(a);
      const line = document.createElementNS(NS, 'line');
      line.setAttribute('x1', C); line.setAttribute('y1', C);
      line.setAttribute('x2', x); line.setAttribute('y2', y);
      line.setAttribute('class', 'link');
      linksEl.appendChild(line);
      const pulse = document.createElementNS(NS, 'circle');
      pulse.setAttribute('r', 2.6); pulse.setAttribute('class', 'pulse');
      pulse.style.setProperty('--dx', (x - C) + 'px');
      pulse.style.setProperty('--dy', (y - C) + 'px');
      pulse.style.animationDelay = (i * 0.55) + 's';
      pulse.setAttribute('cx', C); pulse.setAttribute('cy', C);
      linksEl.appendChild(pulse);

      const n = document.createElement('a');
      n.className = 'onode';
      n.href = L.href;
      n.dataset.k = ['agua', 'suelo', 'movilidad', 'riesgo', 'upl', 'cuidado'][i];
      n.addEventListener('click', (e) => { if (window.abrirMapaHero) { e.preventDefault(); window.abrirMapaHero(n.dataset.k); } });
      n.style.left = (x / 6) + '%';
      n.style.top = (y / 6) + '%';
      n.innerHTML = `<span class="onode-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${L.ic}"/></svg></span><span class="onode-lb"><b>${String(i + 1).padStart(2, '0')} · ${L.k}</b><small>${L.d}</small><em>Ver en el mapa →</em></span>`;
      const on = () => { orbit.classList.add('focus'); n.classList.add('on'); line.classList.add('on'); sub.textContent = L.d; };
      const off = () => { orbit.classList.remove('focus'); n.classList.remove('on'); line.classList.remove('on'); sub.textContent = '6 capas acopladas'; };
      n.addEventListener('pointerenter', on); n.addEventListener('pointerleave', off);
      n.addEventListener('focus', on); n.addEventListener('blur', off);
      nodesEl.appendChild(n);
    });

    // Inclinación 3D suave hacia el cursor
    if (!reduce) {
      let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
      const tick = () => {
        cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
        orbit.style.setProperty('--rx', (cy * -6).toFixed(2) + 'deg');
        orbit.style.setProperty('--ry', (cx * 8).toFixed(2) + 'deg');
        raf = (Math.abs(tx - cx) + Math.abs(ty - cy) > 0.001) ? requestAnimationFrame(tick) : 0;
      };
      window.addEventListener('pointermove', (e) => {
        tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5;
        if (!raf) raf = requestAnimationFrame(tick);
      }, { passive: true });
    }
  }

  // ── Parallax del fondo con el scroll ──
  const aurora = document.getElementById('aurora');
  if (aurora && !reduce) {
    let pending = false;
    window.addEventListener('scroll', () => {
      if (pending) return; pending = true;
      requestAnimationFrame(() => {
        const p = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight);
        aurora.style.setProperty('--p', p.toFixed(4));
        pending = false;
      });
    }, { passive: true });
  }

  // ── Halo que sigue al cursor en paneles de vidrio ──
  document.querySelectorAll('.stage-box, .iso-card, .pipe-node, .table-wrapper').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
      el.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
    }, { passive: true });
  });
})();
