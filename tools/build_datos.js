/* Construye datos/bogota.json con capas REALES:
   - POT Bogotá, Decreto 555 de 2021 (Datos Abiertos Bogotá): UPL, clasificación del suelo,
     Estructura Ecológica Principal, amenaza de inundación por desbordamiento, red metro,
     red férrea, cable aéreo, manzanas del cuidado.
   - TransMilenio (datos abiertos TransMilenio): trazados troncales.
   - OpenStreetMap (ODbL): ríos y humedales.
   Todo se lleva a MAGNA Ciudad Bogotá (CarMAGBOG, metros) y se simplifica.
   Uso: node tools/build_datos.js <carpeta_pot> <carpeta_osm> <upl.geojson>  (requiere proj4) */
const fs = require('fs');
const path = require('path');
const proj4 = require(process.env.PROJ4 || 'proj4');
const [POT, OSM, UPL] = process.argv.slice(2);
const BOG = '+proj=tmerc +lat_0=4.680486111 +lon_0=-74.14659167 +k=1 +x_0=92334.879 +y_0=109320.965 +a=6380687 +rf=298.257222101 +units=m +no_defs';
const toBog = proj4('WGS84', BOG);
const rd = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

// Encuadre: Bogotá urbana y su borde (sin Sumapaz)
const BOX = { x0: 78000, x1: 112000, y0: 88000, y1: 128000 };
const inBox = ([x, y]) => x > BOX.x0 && x < BOX.x1 && y > BOX.y0 && y < BOX.y1;

function dp(pts, tol) {
  if (pts.length < 3) return pts;
  const [fx, fy] = pts[0], [lx, ly] = pts[pts.length - 1];
  if (pts.length > 4 && Math.hypot(fx - lx, fy - ly) < 1e-6) { const m = pts.length >> 1; return dp(pts.slice(0, m + 1), tol).concat(dp(pts.slice(m), tol).slice(1)); }
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const st = [[0, pts.length - 1]];
  while (st.length) {
    const [a, b] = st.pop(); let md = 0, mi = -1;
    const [ax, ay] = pts[a], [bx, by] = pts[b]; const dx = bx - ax, dy = by - ay; const L = Math.hypot(dx, dy) || 1;
    for (let i = a + 1; i < b; i++) { const d = Math.abs(dy * pts[i][0] - dx * pts[i][1] + bx * ay - by * ax) / L; if (d > md) { md = d; mi = i; } }
    if (md > tol) { keep[mi] = 1; st.push([a, mi], [mi, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}
const area = (r) => { let s = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) s += (r[j][0] + r[i][0]) * (r[j][1] - r[i][1]); return Math.abs(s / 2); };
const q = (r) => r.map(([x, y]) => [Math.round(x - BOX.x0), Math.round(y - BOX.y0)]);

// lectores → lista de {props, rings|lines} en CarMAGBOG
function esri(file) {
  const j = rd(file);
  return j.features.map((f) => ({ p: f.attributes, g: f.geometry.rings || f.geometry.paths }));
}
function geo(file, wgs) {
  const j = rd(file);
  const out = [];
  for (const f of j.features) {
    if (!f.geometry) continue;
    const t = f.geometry.type, c = f.geometry.coordinates;
    const conv = (r) => wgs ? r.map((p) => toBog.forward([p[0], p[1]])) : r.map((p) => [p[0], p[1]]);
    let parts = [];
    if (t === 'Polygon') parts = c.map(conv);
    else if (t === 'MultiPolygon') parts = c.flatMap((pl) => pl.map(conv));
    else if (t === 'LineString') parts = [conv(c)];
    else if (t === 'MultiLineString') parts = c.map(conv);
    out.push({ p: f.properties, g: parts });
  }
  return out;
}
function prep(feats, { tol, minArea = 0, poly = true, props = () => ({}) }) {
  const out = [];
  for (const f of feats) {
    let g = f.g.map((r) => dp(r, tol)).filter((r) => r.length >= (poly ? 4 : 2));
    if (poly && minArea) g = g.filter((r) => area(r) >= minArea);
    g = g.filter((r) => r.some(inBox));
    if (!g.length) continue;
    out.push({ ...props(f.p), g: g.map(q) });
  }
  return out;
}

const L = {};
L.upl = prep(geo(UPL, true), { tol: 25, props: (p) => ({ n: p.NOMBRE, c: p.CODIGO_UPL }) });
L.suelo = prep(esri(path.join(POT, 'suelo.json')), { tol: 25, minArea: 5e4, props: (p) => ({ k: p.CLASE_SUELO }) });
L.eep = prep(geo(path.join(POT, 'eep.json'), true).filter((f) => f.p.COMPONENTE !== 'Áreas de especial importancia ecosistémica' || /Humedal|Ríos|Parque/i.test(f.p.AREA_AMBIENTAL || f.p.ELEMENTO || '')),
  { tol: 20, minArea: 2e4, props: (p) => ({ k: p.COMPONENTE, e: p.ELEMENTO || p.CATEGORIA, n: p.NOMBRE_TOTAL }) });
L.inund = prep(geo(path.join(POT, 'inund.json'), false), { tol: 10, minArea: 3000, props: (p) => ({ k: +p.CATEGORIZA }) });
L.metro = prep(esri(path.join(POT, 'metro.json')), { tol: 8, poly: false, props: (p) => ({ n: p.NOMBRE, f: p.FASE }) });
L.ferrea = prep(geo(path.join(POT, 'ferrea.json'), false), { tol: 8, poly: false, props: (p) => ({ n: p.NOMBRE }) });
L.cable = prep(esri(path.join(POT, 'cable.json')), { tol: 5, poly: false, props: (p) => ({ n: p.NOMBRE }) });
L.tm = prep(geo(path.join(POT, 'tm.json'), true), { tol: 8, poly: false, props: (p) => ({ n: p.nom_tronc, l: p.le_troncal }) });
L.cuidado = esri(path.join(POT, 'cuidado.json')).map((f) => {
  const r = f.g[0]; let cx = 0, cy = 0; r.forEach(([x, y]) => { cx += x; cy += y; });
  return { n: f.p.NOMBRE, e: f.p.ETAPA, x: Math.round(cx / r.length - BOX.x0), y: Math.round(cy / r.length - BOX.y0) };
}).filter((m) => m.x > 0 && m.y > 0 && m.x < BOX.x1 - BOX.x0 && m.y < BOX.y1 - BOX.y0);

// OSM: ríos principales y humedales con nombre
const osm = (f) => rd(path.join(OSM, f)).elements;
const rios = {};
for (const e of osm('rios.json')) {
  if (e.type !== 'way' || !e.geometry || e.tags.waterway !== 'river' || !e.tags.name) continue;
  (rios[e.tags.name] = rios[e.tags.name] || []).push(e.geometry.map((p) => toBog.forward([p.lon, p.lat])));
}
L.rios = prep(Object.entries(rios).map(([n, g]) => ({ p: { n }, g })), { tol: 12, poly: false, props: (p) => ({ n: p.n }) });
const hum = [];
for (const e of osm('humedal.json')) {
  if (!e.tags || !e.tags.name) continue;
  const rings = e.type === 'way' ? [e.geometry] : (e.members || []).filter((m) => m.role === 'outer' && m.geometry).map((m) => m.geometry);
  hum.push({ p: { n: e.tags.name }, g: rings.filter(Boolean).map((r) => r.map((p) => toBog.forward([p.lon, p.lat]))) });
}
L.humedal = prep(hum, { tol: 8, minArea: 5000, props: (p) => ({ n: p.n }) });

const out = {
  fuente: 'POT Bogotá Decreto 555 de 2021 (Datos Abiertos Bogotá) · TransMilenio S.A. · © OpenStreetMap (ODbL)',
  crs: 'MAGNA Ciudad Bogotá (CarMAGBOG), metros, origen desplazado',
  origen: [BOX.x0, BOX.y0], w: BOX.x1 - BOX.x0, h: BOX.y1 - BOX.y0,
  capas: L,
};
fs.mkdirSync('datos', { recursive: true });
fs.writeFileSync('datos/bogota.json', JSON.stringify(out));
for (const k in L) console.log(k.padEnd(8), L[k].length);
console.log('bytes', fs.statSync('datos/bogota.json').size);
