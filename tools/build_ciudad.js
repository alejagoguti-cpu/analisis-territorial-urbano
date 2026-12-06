/* datos/ciudad.json: edificios y vías REALES (© OpenStreetMap, ODbL) del centro de Bogotá
   para el fondo 3D de la portada. Altura = height o building:levels × 3,2 m; sin dato: 3 pisos (estimado).
   Uso: node tools/build_ciudad.js <edif.json> <vias.json> */
const fs = require('fs');
const [E, V] = process.argv.slice(2);
const lat0 = 4.614, lon0 = -74.0685;
const kx = 111320 * Math.cos(lat0 * Math.PI / 180), ky = 110574;
const P = (p) => [Math.round((p.lon - lon0) * kx), Math.round((p.lat - lat0) * ky)];
const b = [];
let conAltura = 0;
for (const e of JSON.parse(fs.readFileSync(E)).elements) {
  if (!e.geometry || e.geometry.length < 4) continue;
  const t = e.tags || {};
  let h = parseFloat(t.height);
  if (!isFinite(h)) { const lv = parseFloat(t['building:levels']); h = isFinite(lv) ? lv * 3.2 : NaN; }
  const real = isFinite(h); if (real) conAltura++;
  if (!real) h = 9.6;
  const ring = e.geometry.map(P);
  b.push([Math.round(Math.min(h, 260)), real ? 1 : 0, ...ring.flat()]);
}
const W = { motorway: 4, trunk: 4, primary: 3, secondary: 2, tertiary: 2, residential: 1, unclassified: 1 };
const v = [];
for (const e of JSON.parse(fs.readFileSync(V)).elements) {
  if (!e.geometry) continue;
  v.push([W[e.tags.highway] || 1, ...e.geometry.map(P).flat()]);
}
fs.writeFileSync('datos/ciudad.json', JSON.stringify({ fuente: '© OpenStreetMap (ODbL) · centro de Bogotá', origen: [lon0, lat0], edificios: b, vias: v }));
console.log('edificios', b.length, 'con altura real', conAltura, 'vías', v.length, 'bytes', fs.statSync('datos/ciudad.json').size);
