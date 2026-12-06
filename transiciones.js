/* Transiciones premium al hacer scroll + entrada cinematográfica de la portada.
   - Títulos: palabras que suben desde una máscara, escalonadas.
   - Paneles: se abren con un recorte redondeado, de desenfoque a nítido.
   - Textos laterales: entran desde su lado, uno tras otro.
   - Cifras: cuentan hasta su valor.
   - Barrido de luz en el borde superior de cada sección.
   Respeta prefers-reduced-motion. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('fx');
  if (reduce) { document.documentElement.classList.add('fx-off'); return; }

  // dividir títulos en palabras (respetando <strong>, <em>)
  const split = (el) => {
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const w = document.createElement('span'); w.className = 'fx-w';
            const wi = document.createElement('span'); wi.className = 'fx-wi'; wi.style.setProperty('--i', i++); wi.textContent = part;
            w.appendChild(wi); frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && !n.classList.contains('fx-w')) walk(n);
      });
    };
    walk(el);
  };
  document.querySelectorAll('section.scene h1, section.scene h2, .mot-title').forEach(split);

  // marcar elementos animables con su índice
  document.querySelectorAll('section.scene').forEach((sec) => {
    sec.querySelectorAll('.stage-box, .table-wrapper, .hero-stage, .card-fan, .supuestos').forEach((e, k) => { e.classList.add('fx-panel'); e.style.setProperty('--k', k); });
    sec.querySelectorAll('.txt-item, .lead, .trio-item, .pipe-node, .kpi-line > div, .sim-hud, .hm-item, .deck-leg-item').forEach((e, k) => { e.classList.add('fx-up'); e.style.setProperty('--k', k); });
    sec.querySelectorAll('.lay > .txt').forEach((t) => t.classList.add(t.parentElement.classList.contains('rev') ? 'fx-from-r' : 'fx-from-l'));
  });

  // contadores
  const count = (el) => {
    const raw = el.textContent; const m = raw.match(/[\d.,]+/); if (!m) return;
    const target = parseFloat(m[0].replace(/\./g, '').replace(',', '.')); if (!isFinite(target) || target === 0) return;
    const dec = (m[0].split(',')[1] || '').length; const t0 = performance.now(), D = 1400;
    const f = (now) => { const p = Math.min(1, (now - t0) / D); const e = 1 - Math.pow(1 - p, 4);
      el.textContent = raw.replace(m[0], (target * e).toLocaleString('es-CO', { minimumFractionDigits: dec, maximumFractionDigits: dec })); if (p < 1) requestAnimationFrame(f); };
    requestAnimationFrame(f);
  };

  const io = new IntersectionObserver((ents) => {
    ents.forEach((en) => {
      if (!en.isIntersecting) return;
      const sec = en.target; sec.classList.add('fx-in'); io.unobserve(sec);
      sec.querySelectorAll('.hm-item b, .mt-big').forEach(count);
    });
  }, { threshold: 0.18, rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('section.scene').forEach((s) => io.observe(s));

  // portada: secuencia de entrada
  const hero = document.getElementById('hero');
  if (hero) {
    hero.insertAdjacentHTML('afterbegin', '<div class="hero-fx" aria-hidden="true"><i class="hx-arc"></i><i class="hx-arc2"></i><i class="hx-sweep"></i><i class="hx-spot"></i></div>');
    requestAnimationFrame(() => setTimeout(() => { hero.classList.add('fx-in', 'hero-go'); hero.querySelectorAll('.hm-item b').forEach(count); }, 120));
    const spot = hero.querySelector('.hx-spot');
    hero.addEventListener('pointermove', (e) => { const r = hero.getBoundingClientRect(); spot.style.setProperty('--x', `${e.clientX - r.left}px`); spot.style.setProperty('--y', `${e.clientY - r.top}px`); spot.style.opacity = 1; }, { passive: true });
    hero.addEventListener('pointerleave', () => { spot.style.opacity = 0; });
    // al salir de la portada: se hunde y se desenfoca con el scroll
    const heroInner = hero.querySelector('.hero-grid');
    window.addEventListener('scroll', () => {
      const p = Math.min(1, Math.max(0, scrollY / (innerHeight * 0.9)));
      if (heroInner) { heroInner.style.transform = `translateY(${p * 80}px) scale(${1 - p * 0.06})`; heroInner.style.opacity = String(1 - p * 0.85); heroInner.style.filter = p > 0.02 ? `blur(${p * 6}px)` : ''; }
    }, { passive: true });
  }
})();
