/* Acceso con código (cliente). GitHub Pages es estático: esto frena accesos casuales,
   no es seguridad real. Se guarda solo la huella SHA-256 del código. Sesión de 12 h. */
(() => {
  const HUELLA = '51077e7f777f739a3f0ba6a88c443ba0bc25396ee312953fc4f7157fa5e7c8ff';
  const CLAVE = 'su_acceso', DURA = 12 * 3600 * 1000;
  const hoy = () => Date.now();
  const leer = () => { try { const v = JSON.parse(localStorage.getItem(CLAVE) || 'null'); return v && v.exp > hoy() ? v : null; } catch (e) { return null; } };
  window.Acceso = {
    activo: () => !!leer(),
    salir: () => { try { localStorage.removeItem(CLAVE); } catch (e) { /* sin almacenamiento */ } location.href = 'acceso.html'; },
    async probar(codigo) {
      const datos = new TextEncoder().encode(codigo.trim().toUpperCase());
      const h = await crypto.subtle.digest('SHA-256', datos);
      const hex = [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, '0')).join('');
      if (hex !== HUELLA) return false;
      try { localStorage.setItem(CLAVE, JSON.stringify({ exp: hoy() + DURA })); } catch (e) { sessionStorage.setItem(CLAVE, '1'); }
      return true;
    },
  };
})();
