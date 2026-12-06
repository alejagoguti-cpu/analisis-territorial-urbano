/* Convierte todo color azul o morado (tono 185°–300°) a la familia verde de la paleta,
   conservando claridad y saturación. Uso: node tools/sin_azul.js archivo1 archivo2 ... */
const fs = require('fs');
const toHsl = (r, g, b) => { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0; const l = (mx + mn) / 2; if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; } return [h, s, l]; };
const toRgb = (h, s, l) => { h /= 360; const f = (p, q, t) => { if (t < 0) t += 1; if (t > 1) t -= 1; if (t < 1 / 6) return p + (q - p) * 6 * t; if (t < 1 / 2) return q; if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6; return p; }; if (!s) return [l, l, l].map((v) => Math.round(v * 255)); const q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q; return [f(p, q, h + 1 / 3), f(p, q, h), f(p, q, h - 1 / 3)].map((v) => Math.round(v * 255)); };
const conv = (r, g, b) => {
  const [h, s, l] = toHsl(r, g, b);
  if (h < 185 || h > 300 || s < 0.06) return null;
  const nh = s < 0.35 ? 150 : 76;            // neutros azulados → gris verdoso; acentos → lima
  return toRgb(nh, Math.min(s, l < 0.25 ? 0.45 : 0.85), l);
};
const hex2 = (n) => n.toString(16).padStart(2, '0');
let total = 0;
for (const f of process.argv.slice(2)) {
  let t = fs.readFileSync(f, 'utf8'), c = 0;
  t = t.replace(/#([0-9a-fA-F]{6})\b/g, (m, x) => { const o = conv(parseInt(x.slice(0, 2), 16), parseInt(x.slice(2, 4), 16), parseInt(x.slice(4), 16)); if (!o) return m; c++; return '#' + o.map(hex2).join(''); });
  t = t.replace(/#([0-9a-fA-F]{3})\b(?![0-9a-fA-F])/g, (m, x) => { const o = conv(...[...x].map((d) => parseInt(d + d, 16))); if (!o) return m; c++; return '#' + o.map(hex2).join(''); });
  t = t.replace(/rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})(\s*[,)])/g, (m, r, g, b, rest) => { const o = conv(+r, +g, +b); if (!o) return m; c++; return `${m.startsWith('rgba') ? 'rgba' : 'rgb'}(${o.join(', ')}${rest}`; });
  t = t.replace(/0x([0-9a-fA-F]{6})\b/g, (m, x) => { const o = conv(parseInt(x.slice(0, 2), 16), parseInt(x.slice(2, 4), 16), parseInt(x.slice(4), 16)); if (!o) return m; c++; return '0x' + o.map(hex2).join(''); });
  fs.writeFileSync(f, t); total += c; console.log(f.padEnd(20), c);
}
console.log('total', total);
