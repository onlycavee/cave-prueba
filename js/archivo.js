/*
  CAVE · archivo de videos
  ========================
  1) Arma la grilla con la lista ARCHIVO de js/datos.js
  2) Las pestañas filtran por categoría. El filtro queda en el link
     (archivo.html#vfx o archivo.html#direc), así se puede compartir
  3) Al tocar un video se abre una ventana con el reproductor de CAVE.
     Se cierra con la ×, tocando afuera o con la tecla Esc, y el video se frena.
*/

(function () {
  const grid = document.getElementById('archive-grid');
  const tabs = document.querySelectorAll('#archive-tabs button');
  const contador = document.getElementById('archive-count');
  const modal = document.getElementById('modal');
  let filtro = ['vfx', 'direc'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'all';
  let frenar = null;        // función para cortar el video de la ventana
  let ultimoFoco = null;    // para devolver el foco al cerrar (teclado)

  const nombreCat = (cat) => cat === 'vfx' ? 'ONLY VFX' : 'ONLY DIREC';
  const lineaMeta = (v) => [v.year, v.kind ? i18n.t('kind.' + v.kind) : null, nombreCat(v.cat)].filter(Boolean).join(' · ');

  // --- La grilla ---
  function armar() {
    const lista = ARCHIVO.filter(v => filtro === 'all' || v.cat === filtro);
    grid.innerHTML = '';
    lista.forEach(v => {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'archive-item' + (v.ejemplo ? ' ejemplo' : '');

      const thumb = document.createElement('span');
      thumb.className = 'archive-thumb';
      if (v.id || v.poster) {
        const img = document.createElement('img');
        img.alt = '';
        img.loading = 'lazy';              // solo baja las miniaturas que se ven
        img.decoding = 'async';
        // mqdefault: miniatura chica (320×180) y sin franjas negras: liviana y justa para la grilla
        img.src = v.poster || miniaturaYT(v.id, 'mqdefault');
        thumb.appendChild(img);
      } else {
        thumb.innerHTML = '<span class="tag-ejemplo">' + i18n.t('ex.tag') + '</span>';
      }

      const titulo = document.createElement('span');
      titulo.className = 'archive-item-title';
      titulo.textContent = v.artist ? v.artist + ' · ' + v.title : v.title;

      const meta = document.createElement('span');
      meta.className = 'archive-meta';
      meta.textContent = lineaMeta(v);

      item.append(thumb, titulo, meta);
      item.addEventListener('click', () => abrir(v, item));
      grid.appendChild(item);
    });

    const n = lista.length;
    contador.textContent = n + ' ' + i18n.t(n === 1 ? 'archive.video' : 'archive.videos');
    tabs.forEach(t => t.setAttribute('aria-selected', t.dataset.cat === filtro ? 'true' : 'false'));
    grid.classList.remove('is-changing');
  }

  // Cambiar de pestaña con un fundido corto
  tabs.forEach(t => t.addEventListener('click', () => {
    if (t.dataset.cat === filtro) return;
    filtro = t.dataset.cat;
    history.replaceState(null, '', filtro === 'all' ? location.pathname : '#' + filtro);
    grid.classList.add('is-changing');
    setTimeout(armar, 180);
  }));

  // --- La ventana con el video ---
  function abrir(v, desde) {
    ultimoFoco = desde;
    document.getElementById('modal-title').textContent = v.artist ? v.artist + ' · ' + v.title : v.title;
    document.getElementById('modal-meta').textContent = lineaMeta(v);
    const caja = document.getElementById('modal-player');
    if (v.id) {
      frenar = crearReproductor(caja, { id: v.id, poster: v.poster, titulo: v.title });
    } else {
      // Lugar de ejemplo: todavía no hay video
      frenar = null;
      caja.className = 'modal-player player ejemplo';
      caja.innerHTML = '<span class="tag-ejemplo">' + i18n.t('ex.tag') + '</span><span>' + i18n.t('archive.noVideo') + '</span>';
    }
    modal.hidden = false;
    requestAnimationFrame(() => modal.classList.add('is-open'));
    document.body.style.overflow = 'hidden';   // que no se mueva la página de atrás
    document.getElementById('modal-close').focus();
  }

  function cerrar() {
    if (modal.hidden) return;
    if (frenar) frenar();
    modal.classList.remove('is-open');
    document.body.style.overflow = '';
    setTimeout(() => {
      modal.hidden = true;
      document.getElementById('modal-player').className = 'modal-player';
    }, 250);
    if (ultimoFoco) ultimoFoco.focus();
  }

  document.getElementById('modal-close').addEventListener('click', cerrar);
  modal.addEventListener('click', (e) => { if (e.target === modal) cerrar(); }); // tocar afuera
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrar(); });

  i18n.onChange(armar);
  i18n.start();
})();
