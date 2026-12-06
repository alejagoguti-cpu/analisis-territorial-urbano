/* Fondo de la portada = simulador 3D: centro de Bogotá de noche con edificios y vías
   REALES de OpenStreetMap (datos/ciudad.json). Ventanas procedurales por piso (3,2 m),
   vías con luz, cámara aérea en deriva lenta. Solo dibuja mientras la portada es visible. */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const hero = document.getElementById('hero');
if (hero && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const cv = document.createElement('canvas');
  cv.id = 'ciudad3d'; cv.setAttribute('aria-hidden', 'true');
  document.body.prepend(cv);
  const veil = document.createElement('div'); veil.id = 'ciudad-velo'; veil.setAttribute('aria-hidden', 'true');
  document.body.prepend(veil);

  document.documentElement.classList.add('con-ciudad');
  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
  renderer.setClearColor(0x0c1a20, 1);
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x0c1a20, 0.00012);
  const cam = new THREE.PerspectiveCamera(38, 1, 5, 9000);

  const data = await fetch('datos/ciudad.json').then((r) => r.json());

  // suelo: imagen satelital REAL de Bogotá (Esri World Imagery), en clave nocturna
  const [lon0, lat0] = data.origen;
  const kx = 111320 * Math.cos(lat0 * Math.PI / 180), ky = 110574;
  const Z = 16, N = 12;
  const tx = (lon) => (lon + 180) / 360 * 2 ** Z;
  const ty = (lat) => { const r = lat * Math.PI / 180; return (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * 2 ** Z; };
  const lonOf = (x) => x / 2 ** Z * 360 - 180;
  const latOf = (y) => { const n = Math.PI - 2 * Math.PI * y / 2 ** Z; return 180 / Math.PI * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n))); };
  const x0 = Math.floor(tx(lon0)) - N / 2, y0 = Math.floor(ty(lat0)) - N / 2;
  const sat = document.createElement('canvas'); sat.width = sat.height = 256 * N;
  const sc = sat.getContext('2d'); sc.fillStyle = '#0b171c'; sc.fillRect(0, 0, sat.width, sat.height);
  const satTex = new THREE.CanvasTexture(sat); satTex.colorSpace = THREE.SRGBColorSpace; satTex.anisotropy = 8;
  const W0 = (lonOf(x0) - lon0) * kx, W1 = (lonOf(x0 + N) - lon0) * kx;
  const N0 = (latOf(y0) - lat0) * ky, N1 = (latOf(y0 + N) - lat0) * ky;
  const gw = W1 - W0, gh = N0 - N1;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(gw, gh), new THREE.MeshBasicMaterial({ map: satTex }));
  ground.rotation.x = -Math.PI / 2; ground.position.set((W0 + W1) / 2, 0, -(N0 + N1) / 2); scene.add(ground);
  let pending = N * N;
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const im = new Image(); im.crossOrigin = 'anonymous';
    im.onload = () => {
      sc.filter = 'saturate(0.7) brightness(0.62) contrast(1.2)'; sc.drawImage(im, i * 256, j * 256); sc.filter = 'none';
      if (--pending % 10 === 0 || pending === 0) {
        if (pending === 0) { sc.globalCompositeOperation = 'multiply'; sc.fillStyle = '#8fb39a'; sc.fillRect(0, 0, sat.width, sat.height); sc.globalCompositeOperation = 'source-over'; }
        satTex.needsUpdate = true;
      }
    };
    im.onerror = () => { pending--; };
    im.src = `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${Z}/${y0 + j}/${x0 + i}`;
  }

  // edificios: extrusión propia (muros + techo) en una sola malla
  const pos = [], nor = [], hgt = [], seed = [];
  const push = (x, y, z, nx, nz, h, s) => { pos.push(x, y, z); nor.push(nx, 0, nz); hgt.push(h); seed.push(s); };
  data.edificios.forEach((b, bi) => {
    const h = b[0]; const pts = [];
    for (let i = 2; i < b.length; i += 2) pts.push(new THREE.Vector2(b[i], -b[i + 1]));
    if (pts.length > 3 && pts[0].equals(pts[pts.length - 1])) pts.pop();
    if (pts.length < 3) return;
    const s = (bi * 0.6180339) % 1;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], c = pts[(i + 1) % pts.length];
      const dx = c.x - a.x, dz = c.y - a.y, L = Math.hypot(dx, dz) || 1; const nx = dz / L, nz = -dx / L;
      push(a.x, 0, a.y, nx, nz, h, s); push(c.x, 0, c.y, nx, nz, h, s); push(c.x, h, c.y, nx, nz, h, s);
      push(a.x, 0, a.y, nx, nz, h, s); push(c.x, h, c.y, nx, nz, h, s); push(a.x, h, a.y, nx, nz, h, s);
    }
    const tri = THREE.ShapeUtils.triangulateShape(pts, []);
    tri.forEach(([i, j, k]) => { [i, j, k].forEach((q) => { pos.push(pts[q].x, h, pts[q].y); nor.push(0, 1, 0); hgt.push(h); seed.push(s); }); });
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('aH', new THREE.Float32BufferAttribute(hgt, 1));
  g.setAttribute('aS', new THREE.Float32BufferAttribute(seed, 1));
  const mat = new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uFog: { value: new THREE.Color(0x0c1a20) }, uDens: { value: 0.00032 } },
    vertexShader: `
      attribute float aH; attribute float aS; varying vec3 vW; varying vec3 vN; varying float vS; varying float vD;
      void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; vN = normal; vS = aS;
        vec4 mv = viewMatrix * w; vD = -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `
      uniform float uT; uniform vec3 uFog; uniform float uDens; varying vec3 vW; varying vec3 vN; varying float vS; varying float vD;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
      void main(){
        vec3 base = vec3(0.055,0.085,0.10);
        vec3 col;
        if (vN.y > 0.5) { col = base * 1.25; }
        else {
          float along = dot(vW.xz, vec2(-vN.z, vN.x));
          vec2 cell = vec2(floor(along / 3.6), floor(vW.y / 3.2));
          vec2 f = vec2(fract(along / 3.6), fract(vW.y / 3.2));
          float win = step(0.18, f.x) * step(f.x, 0.82) * step(0.25, f.y) * step(f.y, 0.78);
          float r = h(cell + vS * 91.0);
          float lit = step(0.58, r) * win;
          float flick = 0.85 + 0.15 * sin(uT * 0.6 + r * 40.0);
          vec3 warm = mix(vec3(1.0,0.78,0.48), vec3(0.85,0.95,1.0), step(0.85, r));
          float side = 0.55 + 0.45 * abs(vN.x);
          col = base * side + warm * lit * 0.9 * flick;
          col += vec3(0.75,0.95,0.35) * 0.05 * step(vW.y, 1.2);
        }
        float fog = 1.0 - exp(-uDens * uDens * vD * vD);
        gl_FragColor = vec4(mix(col, uFog, clamp(fog,0.0,1.0)), 1.0);
      }`,
  });
  // edificios 3D desactivados: el fondo es la imagen satelital real vista desde arriba

  // vías con luz (aditivo)
  const seg = { 1: [], 2: [], 3: [] };
  data.vias.forEach((v) => {
    const k = v[0] >= 3 ? 3 : v[0] === 2 ? 2 : 1;
    for (let i = 3; i + 1 < v.length; i += 2) seg[k].push(v[i - 2], 0.6, -v[i - 1], v[i], 0.6, -v[i + 1]);
  });
  const lineMat = (c, o) => new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false });
  [[1, 0xffc27a, 0.22], [2, 0xffd9a0, 0.45], [3, 0xd8f56a, 0.8]].forEach(([k, c, o]) => {
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(seg[k], 3));
    scene.add(new THREE.LineSegments(lg, lineMat(c, o)));
  });
  // pulsos de tráfico sobre avenidas
  const avs = data.vias.filter((v) => v[0] >= 3).map((v) => { const p = []; for (let i = 1; i + 1 < v.length; i += 2) p.push(new THREE.Vector3(v[i], 1.5, -v[i + 1])); return p; }).filter((p) => p.length > 1);
  const NP = 260; const pg = new THREE.BufferGeometry(); const pp = new Float32Array(NP * 3); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  const cars = Array.from({ length: NP }, () => ({ a: avs[Math.floor(Math.random() * avs.length)], t: Math.random(), v: 0.0006 + Math.random() * 0.0012 }));
  scene.add(new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xeaffb0, size: 3.2, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })));
  const along = (pts, t) => { const L = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = pts[i].distanceTo(pts[i - 1]); L.push(d); tot += d; } let s = t * tot; for (let i = 0; i < L.length; i++) { if (s <= L[i]) return pts[i].clone().lerp(pts[i + 1], s / (L[i] || 1)); s -= L[i]; } return pts[pts.length - 1]; };

  // cámara aérea oblicua en deriva
  let mx = 0, my = 0;
  addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; }, { passive: true });
  const resize = () => { renderer.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); };
  resize(); addEventListener('resize', resize);
  const clock = new THREE.Clock();
  let last = 0;
  const loop = (now = 0) => {
    if (now - last < 32) { requestAnimationFrame(loop); return; } last = now;
    const r = hero.getBoundingClientRect();
    const vis = true;
    const fade = Math.max(0, Math.min(1, r.bottom / innerHeight));
    cv.style.opacity = (0.55 + 0.45 * fade).toFixed(3);
    veil.style.setProperty('--fuera', (1 - fade).toFixed(3));
    if (vis && !document.hidden) {
      const t = clock.getElapsedTime();
      mat.uniforms.uT.value = t;
      const cx = 300 + Math.sin(t * 0.02) * 500 + mx * 120, cz = -120 + Math.cos(t * 0.017) * 380 + my * 90;
      cam.position.set(cx - 260, 2300, cz + 900);
      cam.lookAt(cx, 0, cz);
      cars.forEach((c, i) => { c.t = (c.t + c.v) % 1; const p = along(c.a, c.t); pp[i * 3] = p.x; pp[i * 3 + 1] = p.y; pp[i * 3 + 2] = p.z; });
      pg.attributes.position.needsUpdate = true;
      renderer.render(scene, cam);
    }
    requestAnimationFrame(loop);
  };
  loop();
}
