/*
  CAVE · cosas comunes a todas las páginas
  ========================================
  - el encabezado que se oscurece al bajar
  - las secciones que aparecen suave al llegar con el scroll (clase .reveal)
  - el año del pie de página
  Va en todas las páginas, después de i18n.js.
*/

// a) Secciones que aparecen al llegar con el scroll.
//    "IntersectionObserver" avisa cuando algo entra en la pantalla; ahí le
//    ponemos la clase is-visible y el CSS hace el fundido. Pasa una sola vez.
//    Si el navegador es muy viejo y no lo tiene, se muestra todo de una.
if (!('IntersectionObserver' in window)) {
  window.IntersectionObserver = class {
    constructor(fn) { this.fn = fn; }
    observe(el) { el.classList.add('is-visible'); }
    unobserve() {}
  };
}
const aparecer = new IntersectionObserver((entradas) => {
  entradas.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('is-visible');
      aparecer.unobserve(e.target);
    }
  });
}, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

// Se puede llamar de nuevo si una página agrega secciones después de cargar
function activarApariciones() {
  document.querySelectorAll('.reveal:not(.is-visible)').forEach(el => aparecer.observe(el));
}
activarApariciones();

// b) El encabezado se oscurece apenas bajás un poco.
const header = document.querySelector('.header');
const marcarScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 20);
window.addEventListener('scroll', marcarScroll, { passive: true }); // passive = no frena el scroll en el celu
marcarScroll();

// c) Año del pie de página
const anio = document.getElementById('year');
if (anio) anio.textContent = new Date().getFullYear();
