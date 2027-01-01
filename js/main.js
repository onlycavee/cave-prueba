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
   Los trabajos ahora se cargan en js/datos.js (lista PROYECTOS), así el
   carrusel, la página de cada proyecto y el archivo usan los mismos datos. */
const TRABAJOS = PROYECTOS;

/* ---------- 2. Referencias a partes de la página ---------- */
const flow = document.getElementById('flow');
const artistEl = document.getElementById('flow-artist');
const titleEl = document.getElementById('flow-title');
const metaEl = document.getElementById('flow-meta');
const counterEl = document.getElementById('flow-counter');

let actual = 0;      // qué video está en el centro (0 = el primero)
let cards = [];      // las tarjetas ya armadas

/* ---------- 3. Armar las tarjetas ---------- */
// La miniatura: la propia si está cargada en js/datos.js (poster), si no la de YouTube
const miniatura = (id, calidad) => miniaturaYT(id, calidad);

function armarTarjetas() {
  TRABAJOS.forEach((w, k) => {
    const card = document.createElement('div');
    card.className = 'card';

    const media = document.createElement('div');
    media.className = 'card-media';

    const img = document.createElement('img');
    img.alt = '';
    img.loading = 'lazy';
    img.decoding = 'async';
    img.src = w.poster || miniatura(w.id, 'maxresdefault');
    // Si YouTube no tiene la miniatura en alta (devuelve una gris de 120px),
    // pasamos a la de calidad media, que siempre existe.
    // El reflejo usa la MISMA imagen ya bajada, así no se descarga dos veces.
    img.addEventListener('load', () => {
      if (!w.poster && img.naturalWidth <= 120) { img.src = miniatura(w.id, 'hqdefault'); return; }
      reflejo.style.backgroundImage = 'url(' + img.currentSrc + ')';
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

const fecha = fechaLinda; // está en js/datos.js

function actualizarTextos() {
  const w = TRABAJOS[actual];
  artistEl.textContent = w.artist;
  titleEl.textContent = w.title;
  const partes = [i18n.t('role.' + w.role)];
  if (w.date) partes.push(fecha(w.date));
  metaEl.textContent = partes.join(' · ');
  document.getElementById('details').href = 'proyecto.html?p=' + w.slug;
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

/* ---------- 9. Transiciones de la página ----------
   Las apariciones al hacer scroll y el encabezado que se oscurece están
   en js/comun.js, porque las usan todas las páginas. */

// c) En el menú se marca la sección en la que estás.
const linksMenu = document.querySelectorAll('.nav a[href^="#"]');
const seccionActual = new IntersectionObserver((entradas) => {
  entradas.forEach(e => {
    if (!e.isIntersecting) return;
    linksMenu.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id));
  });
}, { rootMargin: '-45% 0px -50% 0px' }); // cuenta la sección que cruza el medio de la pantalla
['top', 'trabajos', 'antes-despues', 'sobre', 'contacto'].forEach(id => {
  const el = document.getElementById(id);
  if (el) seccionActual.observe(el);
});

/* ---------- 10. Arranque ---------- */
armarTarjetas();
i18n.onChange(actualizarTextos);   // si cambia el idioma, se traducen los textos del carrusel
i18n.start();                      // elige idioma y traduce la página
ir(0, true);                       // el primero entra sin fundido
