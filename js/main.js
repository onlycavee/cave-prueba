/*
  CAVE · carrusel de trabajos
  ===========================
  Este archivo arma el carrusel tipo Cover Flow y lo hace funcionar:
  - el video del centro se ve de frente y se reproduce ahí mismo
  - los de los costados quedan girados, con miniatura quieta
  - se pasa con las flechas, tocando un costado, deslizando (dedo o mouse)
    o con las flechas del teclado
*/

/* ---------- 1. LA LISTA DE VIDEOS ----------
   Para sumar, sacar o reordenar trabajos, tocá solo esta lista.
   - artist: el artista (se ve chiquito arriba del título)
   - title: el nombre del tema (se ve grande)
   - id: lo que va después de "v=" en el link de YouTube
   - role: qué hiciste vos. Opciones: "direction", "direction_edit" o "vfx"
     (la traducción de cada una está en js/i18n.js, claves role.*)
   - date: la fecha de salida, escrita año-mes-día. Si la dejás en null, no se muestra. */
const TRABAJOS = [
  { artist: 'Pabloxo',   title: 'Vos y yo',         id: 'UGH3Nxazzm8', role: 'direction',      date: '2026-10-07' },
  { artist: 'Lulo',      title: 'En una nube',      id: 'JN15MiaXdDw', role: 'direction',      date: '2026-08-02' },
  { artist: 'Kid Bauta', title: 'Right Now',        id: 'OsHs_JMSTTw', role: 'direction_edit', date: '2026-12-25' },
  { artist: 'Mach',      title: 'Aunq me lo jures', id: 'VorlF8QOR10', role: 'vfx',            date: '2026-03-27' }
];

/* ---------- 2. Referencias a partes de la página ---------- */
const flow = document.getElementById('flow');
const artistEl = document.getElementById('flow-artist');
const titleEl = document.getElementById('flow-title');
const metaEl = document.getElementById('flow-meta');
const counterEl = document.getElementById('flow-counter');

let actual = 0;      // qué video está en el centro (0 = el primero)
let cards = [];      // las tarjetas ya armadas

/* ---------- 3. Armar las tarjetas ---------- */
function miniatura(id, calidad) {
  // Las miniaturas salen directo de YouTube
  return 'https://i.ytimg.com/vi/' + id + '/' + calidad + '.jpg';
}

function armarTarjetas() {
  TRABAJOS.forEach((w, k) => {
    const card = document.createElement('div');
    card.className = 'card';

    const media = document.createElement('div');
    media.className = 'card-media';

    const img = document.createElement('img');
    img.alt = '';
    img.loading = 'lazy';
    img.src = miniatura(w.id, 'maxresdefault');
    // Si YouTube no tiene la miniatura en alta (devuelve una gris de 120px),
    // pasamos a la de calidad media, que siempre existe.
    img.addEventListener('load', () => {
      if (img.naturalWidth <= 120) img.src = miniatura(w.id, 'hqdefault');
    });
    img.addEventListener('error', () => { img.src = miniatura(w.id, 'hqdefault'); });

    const play = document.createElement('button');
    play.className = 'card-play';
    play.type = 'button';
    play.addEventListener('click', (e) => { e.stopPropagation(); reproducir(); });

    // El reflejo usa la misma miniatura, dada vuelta desde el CSS
    const reflejo = document.createElement('div');
    reflejo.className = 'card-reflection';
    reflejo.setAttribute('aria-hidden', 'true');
    reflejo.style.backgroundImage = 'url(' + miniatura(w.id, 'hqdefault') + ')';

    media.append(img, play);
    card.append(media, reflejo);

    // Tocar una tarjeta de costado la trae al centro
    card.addEventListener('click', () => {
      if (arrastrado) return;      // si fue un deslizamiento, no cuenta como toque
      if (k !== actual) ir(k);
    });

    flow.appendChild(card);
    cards.push({ card, media, play });
  });
}

/* ---------- 4. Ubicar cada tarjeta (el efecto Cover Flow) ---------- */
function ubicar() {
  const ancho = cards[0].card.offsetWidth;       // ancho real de una tarjeta
  const celular = window.innerWidth <= 640;
  const visibles = celular ? 1 : 2;              // cuántas se ven a cada lado

  cards.forEach(({ card }, k) => {
    const d = k - actual;                        // distancia al centro (-2, -1, 0, 1, 2...)
    const a = Math.abs(d);
    const lado = Math.sign(d);                   // -1 izquierda, 1 derecha

    if (d === 0) {
      card.style.transform = 'translateX(0) translateZ(80px) rotateY(0deg)';
    } else {
      // la primera de cada lado se corre un poco más de media tarjeta,
      // y las siguientes se apilan más juntas
      const x = lado * (ancho * 0.55 + (a - 1) * ancho * 0.2);
      card.style.transform = 'translateX(' + x + 'px) translateZ(-220px) rotateY(' + (-lado * 62) + 'deg)';
    }
    card.style.zIndex = 20 - a;
    card.style.opacity = a > visibles ? 0 : (d === 0 ? 1 : 0.75);
    card.style.pointerEvents = a > visibles ? 'none' : '';
    card.classList.toggle('is-center', d === 0);
    card.setAttribute('aria-hidden', a > visibles ? 'true' : 'false');
  });
}

/* ---------- 5. Textos debajo del carrusel ---------- */

// Escribe la fecha según el idioma: "7 oct 2026" en español, "Oct 7, 2026" en inglés
function fecha(texto) {
  const [a, m, d] = texto.split('-').map(Number);
  const f = new Date(a, m - 1, d);
  return f.toLocaleDateString(i18n.lang === 'es' ? 'es-AR' : 'en-US',
    { day: 'numeric', month: 'short', year: 'numeric' }).replace('.', '').replace(/ de /g, ' ');
}

function actualizarTextos() {
  const w = TRABAJOS[actual];
  artistEl.textContent = w.artist;
  titleEl.textContent = w.title;
  const partes = [i18n.t('role.' + w.role)];
  if (w.date) partes.push(fecha(w.date));
  metaEl.textContent = partes.join(' · ');
  counterEl.textContent = String(actual + 1).padStart(2, '0') + ' / ' + String(TRABAJOS.length).padStart(2, '0');

  cards.forEach(({ play }, k) => {
    play.setAttribute('aria-label', i18n.t('works.play') + ': ' + TRABAJOS[k].artist + ', ' + TRABAJOS[k].title);
  });
}

/* ---------- 6. Moverse y reproducir ---------- */
const flowInfo = document.querySelector('.flow-info');
let cambioTexto = null;

function ir(n, sinFundido) {
  frenarVideo();                                         // corta el video que estaba sonando
  actual = (n + TRABAJOS.length) % TRABAJOS.length;      // da la vuelta al llegar al final
  ubicar();
  if (sinFundido) { actualizarTextos(); return; }
  // El título y el rol se apagan, cambian y vuelven a aparecer
  flowInfo.classList.add('is-changing');
  clearTimeout(cambioTexto);
  cambioTexto = setTimeout(() => {
    actualizarTextos();
    flowInfo.classList.remove('is-changing');
  }, 200);
}

// Mete el reproductor de YouTube en la tarjeta del centro.
// Recién se carga al tocar play: así la página abre rápido, sobre todo en el celu.
function reproducir() {
  const { media } = cards[actual];
  if (media.querySelector('iframe')) return;
  const iframe = document.createElement('iframe');
  // youtube-nocookie = versión de YouTube que no guarda cookies hasta que le das play.
  // rel=0 muestra al final videos del mismo canal; playsinline evita pantalla completa forzada en iPhone.
  iframe.src = 'https://www.youtube-nocookie.com/embed/' + TRABAJOS[actual].id +
               '?autoplay=1&rel=0&playsinline=1&modestbranding=1';
  iframe.title = TRABAJOS[actual].artist + ' · ' + TRABAJOS[actual].title;
  iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  iframe.allowFullscreen = true;
  media.appendChild(iframe);
}

function frenarVideo() {
  cards.forEach(({ media }) => {
    const iframe = media.querySelector('iframe');
    if (iframe) iframe.remove();
  });
}

/* ---------- 7. Deslizar con el dedo o el mouse ---------- */
let inicioX = null;
let arrastrado = false;

flow.addEventListener('pointerdown', (e) => {
  inicioX = e.clientX;
  arrastrado = false;
});
flow.addEventListener('pointermove', (e) => {
  if (inicioX !== null && Math.abs(e.clientX - inicioX) > 10) arrastrado = true;
});
flow.addEventListener('pointerup', (e) => {
  if (inicioX === null) return;
  const dx = e.clientX - inicioX;
  inicioX = null;
  if (dx > 50) ir(actual - 1);        // deslizó a la derecha: el anterior
  else if (dx < -50) ir(actual + 1);  // deslizó a la izquierda: el siguiente
  // dejamos pasar el "click" que viene justo después y recién ahí reseteamos
  setTimeout(() => { arrastrado = false; }, 0);
});
flow.addEventListener('pointercancel', () => { inicioX = null; });

/* ---------- 8. Botones y teclado ---------- */
document.getElementById('prev').addEventListener('click', () => ir(actual - 1));
document.getElementById('next').addEventListener('click', () => ir(actual + 1));
document.getElementById('play').addEventListener('click', () => {
  reproducir();
  flow.scrollIntoView({ behavior: 'smooth', block: 'center' });
});

document.addEventListener('keydown', (e) => {
  // no molestar si la persona está escribiendo en algún campo
  if (/input|textarea|select/i.test(document.activeElement.tagName)) return;
  if (e.key === 'ArrowLeft') ir(actual - 1);
  if (e.key === 'ArrowRight') ir(actual + 1);
});

// Si se gira el celu o cambia el tamaño de la ventana, se reacomoda
window.addEventListener('resize', ubicar);

/* ---------- 9. Transiciones de la página ---------- */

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
document.querySelectorAll('.reveal').forEach(el => aparecer.observe(el));

// b) El encabezado se oscurece apenas bajás un poco.
const header = document.querySelector('.header');
const marcarScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 20);
window.addEventListener('scroll', marcarScroll, { passive: true }); // passive = no frena el scroll en el celu
marcarScroll();

// c) En el menú se marca la sección en la que estás.
const linksMenu = document.querySelectorAll('.nav a[href^="#"]');
const seccionActual = new IntersectionObserver((entradas) => {
  entradas.forEach(e => {
    if (!e.isIntersecting) return;
    linksMenu.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id));
  });
}, { rootMargin: '-45% 0px -50% 0px' }); // cuenta la sección que cruza el medio de la pantalla
['top', 'trabajos', 'sobre', 'contacto'].forEach(id => {
  const el = document.getElementById(id);
  if (el) seccionActual.observe(el);
});

/* ---------- 10. Arranque ---------- */
armarTarjetas();
i18n.onChange(actualizarTextos);   // si cambia el idioma, se traducen los textos del carrusel
i18n.start();                      // elige idioma y traduce la página
ir(0, true);                       // el primero entra sin fundido
document.getElementById('year').textContent = new Date().getFullYear();
