/* "El sistema no es el modelo": cada tarjeta lleva a la red viva en el modo correspondiente. */
(() => {
  document.querySelectorAll('#sistema-modelo [data-ir]').forEach((el) => {
    const go = () => {
      const b = document.querySelector('#epist-modes [data-mode="' + el.dataset.ir + '"]');
      document.getElementById('epistemologia')?.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => b && b.click(), 600);
    };
    el.addEventListener('click', go);
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });
})();
