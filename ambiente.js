/* Ambiente vivo: nada estático.
   - Campo de partículas azules que derivan y titilan detrás de todo (canvas fijo, liviano).
   - Inclinación 3D y brillo que sigue al cursor en tarjetas y paneles.
   - Botones magnéticos.
   Se pausa con la pestaña oculta y respeta prefers-reduced-motion. */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // ── partículas ──
  const cv = document.createElement('canvas');
  cv.id = 'particulas'; cv.setAttribute('aria-hidden', 'true');
  document.body.prepend(cv);
  const ctx = cv.getContext('2d');
  let W, H, dpr, P = [];
  const resize = () => {
    dpr = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(140, W * H / 14000));
    P = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, z: Math.random(), vx: (Math.random() - 0.5) * 0.12, vy: -0.05 - Math.random() * 0.18, ph: Math.random() * 6.28 }));
  };
  resize(); addEventListener('resize', resize);
  let mx = W / 2, my = H / 2, sy = 0;
  addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });
  addEventListener('scroll', () => { sy = scrollY; }, { passive: true });
  const tick = (t) => {
    if (!document.hidden) {
      ctx.clearRect(0, 0, W, H);
      const ox = (mx - W / 2) * 0.012, oy = (my - H / 2) * 0.012;
      for (const p of P) {
        p.x += p.vx; p.y += p.vy * (0.6 + p.z);
        if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; }
        if (p.x < -10) p.x = W + 10; if (p.x > W + 10) p.x = -10;
        const par = (p.z * 0.6 + 0.2);
        const x = p.x + ox * par * 10, y = ((p.y - sy * par * 0.15) % (H + 20) + H + 20) % (H + 20) - 10 + oy * par * 10;
        const a = (0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t / 900 + p.ph))) * (0.35 + p.z * 0.65);
        const r = 0.6 + p.z * 1.4;
        ctx.fillStyle = `rgba(212, 242, 120, ${a * 0.8})`;
        ctx.beginPath(); ctx.arc(x, y, r, 0, 6.29); ctx.fill();
        if (p.z > 0.85) { ctx.fillStyle = `rgba(190, 235, 90, ${a * 0.2})`; ctx.beginPath(); ctx.arc(x, y, r * 4, 0, 6.29); ctx.fill(); }
      }
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  // ── inclinación 3D + brillo en tarjetas ──
  const tilt = (sel, max = 6) => {
    document.addEventListener('pointermove', (e) => {
      const el = e.target.closest && e.target.closest(sel); if (!el) return;
      const r = el.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      el.style.setProperty('--tx', `${(-y * max).toFixed(2)}deg`); el.style.setProperty('--ty', `${(x * max).toFixed(2)}deg`);
      el.style.setProperty('--mx', `${((x + 0.5) * 100).toFixed(1)}%`); el.style.setProperty('--my', `${((y + 0.5) * 100).toFixed(1)}%`);
      el.classList.add('tilting');
    }, { passive: true });
    document.addEventListener('pointerout', (e) => {
      const el = e.target.closest && e.target.closest(sel); if (!el || el.contains(e.relatedTarget)) return;
      el.style.setProperty('--tx', '0deg'); el.style.setProperty('--ty', '0deg'); el.classList.remove('tilting');
    });
  };
  tilt('.trio-item, .kpi-line > div, .pipe-node, .nx-card, .hm-item, .cld-loops .loop', 7);

  // ── botones magnéticos ──
  document.addEventListener('pointermove', (e) => {
    const b = e.target.closest && e.target.closest('.btn, .nav-cta, .nx-scope-pill, .hm-chips button');
    document.querySelectorAll('.magnet').forEach((m) => { if (m !== b) { m.style.transform = ''; m.classList.remove('magnet'); } });
    if (!b) return;
    const r = b.getBoundingClientRect(); const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
    b.classList.add('magnet'); b.style.transform = `translate(${x * 0.18}px, ${y * 0.28}px)`;
  }, { passive: true });
})();
