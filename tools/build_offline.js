/* Genera una versión que se abre con doble clic (file://), sin servidor ni terminal.
   Incrusta en cada HTML los CSS y JS locales, los datos JSON y las imágenes.
   Uso: node tools/build_offline.js "<carpeta de salida>"
   Requiere internet solo para lo que viene de la red: fuentes, three.js, Leaflet y las teselas satelitales. */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const OUT = process.argv[2] || path.join(ROOT, 'offline');
const NOMBRE = { 'index.html': 'Sistemas-Urbanos.html', 'nexo.html': 'NEXO.html' };
const rd = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const seguro = (js) => js.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--');

// datos: se sirven a fetch() desde memoria
const datos = {};
for (const f of fs.readdirSync(path.join(ROOT, 'datos'))) if (f.endsWith('.json')) datos['datos/' + f] = JSON.parse(rd('datos/' + f));
const shim = `<script>
window.__SU_DATOS__ = ${seguro(JSON.stringify(datos))};
(() => {
  const nativo = window.fetch ? window.fetch.bind(window) : null;
  window.fetch = (u, o) => {
    const k = String(u).replace(/^\\.\\//, '').split('?')[0];
    if (window.__SU_DATOS__[k]) { const d = window.__SU_DATOS__[k]; return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(d), text: () => Promise.resolve(JSON.stringify(d)) }); }
    return nativo(u, o);
  };
})();
</script>`;

function construir(src) {
  let h = rd(src);
  // hojas de estilo locales → <style>
  h = h.replace(/<link rel="stylesheet" href="(?!https?:)([^"]+)"[^>]*>/g, (m, f) => `<style>/* ${f} */\n${rd(f)}\n</style>`);
  // scripts locales (clásicos y módulos) → en línea
  h = h.replace(/<script( type="module")? src="(?!https?:)([^"]+)"><\/script>/g, (m, mod, f) => `<script${mod || ''}>/* ${f} */\n${seguro(rd(f))}\n</script>`);
  // imágenes locales → data URI
  h = h.replace(/(["(])(assets\/[^")]+\.(jpg|jpeg|png|webp|svg))/g, (m, q, f, ext) => {
    const mime = ext === 'svg' ? 'image/svg+xml' : 'image/' + (ext === 'jpg' ? 'jpeg' : ext);
    return q + `data:${mime};base64,` + fs.readFileSync(path.join(ROOT, f)).toString('base64');
  });
  // enlaces entre las dos páginas
  for (const [a, b] of Object.entries(NOMBRE)) h = h.split(`"${a}`).join(`"${b}`).split(`'${a}`).join(`'${b}`);
  // datos antes de cualquier script
  h = h.replace('<head>', '<head>\n' + shim);
  // nada de redirecciones a páginas que no existen fuera del sitio
  h = h.replace(/<script>try \{ const v = JSON\.parse\(localStorage\.getItem\('su_acceso'\)[^\n]*<\/script>\n?/, '');
  return h;
}

fs.mkdirSync(OUT, { recursive: true });
for (const [src, dst] of Object.entries(NOMBRE)) {
  const h = construir(src);
  fs.writeFileSync(path.join(OUT, dst), h);
  console.log(dst, (Buffer.byteLength(h) / 1e6).toFixed(1) + ' MB');
}
