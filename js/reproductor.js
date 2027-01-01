/*
  CAVE · reproductor de video
  ===========================
  Arma un reproductor con la estética de CAVE adentro de cualquier caja:
  - antes de reproducir muestra la miniatura (la tuya si la cargaste en
    js/datos.js como "poster", si no la de YouTube) y un botón de play rojo
  - recién al tocar play carga YouTube (así la página abre rápido)
  - nunca arranca solo: el sonido empieza solo cuando la persona toca play
  - la barra de progreso, el volumen y la pantalla completa son los de
    YouTube, que funcionan bien en iPhone, Android y compu

  Uso:  crearReproductor(caja, { id, poster, titulo })
*/

function crearReproductor(caja, opciones) {
  caja.classList.add('player');
  caja.innerHTML = '';

  // Miniatura
  const img = document.createElement('img');
  img.className = 'player-poster';
  img.alt = '';
  img.decoding = 'async';
  if (opciones.poster) {
    img.src = opciones.poster;
  } else {
    img.src = miniaturaYT(opciones.id, 'maxresdefault');
    // si YouTube no tiene la grande, devuelve una gris de 120px: pasamos a la media
    img.addEventListener('load', () => {
      if (img.naturalWidth <= 120) img.src = miniaturaYT(opciones.id, 'hqdefault');
    });
  }

  // Botón de play
  const play = document.createElement('button');
  play.type = 'button';
  play.className = 'player-play';
  play.setAttribute('aria-label', i18n.t('works.play') + ': ' + opciones.titulo);

  // Barrita roja de abajo: solo decora la miniatura
  const barra = document.createElement('span');
  barra.className = 'player-bar';
  barra.setAttribute('aria-hidden', 'true');

  caja.append(img, play, barra);

  play.addEventListener('click', () => {
    const iframe = document.createElement('iframe');
    // autoplay=1 acá está bien: la persona ya tocó play.
    // rel=0: al final sugiere videos del mismo canal. playsinline: en iPhone no fuerza pantalla completa.
    // color=red: la barra de progreso de YouTube en rojo.
    iframe.src = 'https://www.youtube-nocookie.com/embed/' + opciones.id +
      '?autoplay=1&rel=0&playsinline=1&modestbranding=1&color=red';
    iframe.title = opciones.titulo;
    iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    iframe.allowFullscreen = true;
    caja.classList.add('is-playing');
    caja.appendChild(iframe);
  });

  // Devuelve una función para frenar el video (por ejemplo al cerrar una ventana)
  return function frenar() {
    const iframe = caja.querySelector('iframe');
    if (iframe) iframe.remove();
    caja.classList.remove('is-playing');
  };
}
