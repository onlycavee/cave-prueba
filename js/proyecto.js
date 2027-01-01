/*
  CAVE · página de un proyecto
  ============================
  1) Lee del link qué proyecto mostrar (proyecto.html?p=vos-y-yo)
  2) Busca sus datos en PROYECTOS (js/datos.js)
  3) Llena el molde de proyecto.html: video, título, descripción, equipo,
     fotos del detrás de escena y links al anterior / siguiente
  Lo que todavía no cargaste se muestra como EJEMPLO.
*/

(function () {
  const slug = new URLSearchParams(location.search).get('p');
  let k = PROYECTOS.findIndex(p => p.slug === slug);
  if (k < 0) k = 0;                       // si el link está mal, muestra el primero
  const p = PROYECTOS[k];
  const $ = (id) => document.getElementById(id);

  // El video se arma una sola vez (no cambia con el idioma)
  crearReproductor($('project-player'), { id: p.id, poster: p.poster, titulo: p.artist + ' · ' + p.title });

  // Etiqueta chiquita de "EJEMPLO"
  const etiqueta = () => '<span class="tag-ejemplo">' + i18n.t('ex.tag') + '</span>';

  // Todo lo que tiene texto se vuelve a escribir al cambiar de idioma
  function llenar() {
    document.title = 'CAVE · ' + p.title + ' · ' + p.artist;
    $('p-artist').textContent = p.artist;
    $('p-title').textContent = p.title;
    $('p-meta').textContent = i18n.t('role.' + p.role) + ' · ' + fechaLinda(p.date);

    // Descripción
    const desc = $('p-desc');
    if (p.descripcion) {
      desc.innerHTML = '';
      const txt = document.createElement('p');
      txt.className = 'project-desc';
      txt.textContent = p.descripcion[i18n.lang] || p.descripcion.es;
      desc.appendChild(txt);
    } else {
      desc.innerHTML = '<p class="project-desc ejemplo">' + etiqueta() + ' ' + i18n.t('project.descExample') + '</p>';
    }

    // Equipo
    const gear = $('p-gear');
    gear.innerHTML = '';
    if (p.equipo) {
      p.equipo.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        gear.appendChild(li);
      });
      gear.classList.remove('ejemplo');
    } else {
      gear.classList.add('ejemplo');
      ['gear.camera', 'gear.lens', 'gear.light', 'gear.software'].forEach(clave => {
        const li = document.createElement('li');
        li.innerHTML = etiqueta() + ' ';
        li.append(i18n.t(clave));
        gear.appendChild(li);
      });
    }

    // Detrás de escena
    const grid = $('p-bts-grid');
    grid.innerHTML = '';
    $('p-bts').hidden = !p.detras || p.detras.length === 0;
    (p.detras || []).forEach(foto => {
      const fig = document.createElement('figure');
      fig.className = 'bts-item';
      if (foto.ejemplo) {
        fig.classList.add('ejemplo');
        fig.innerHTML = etiqueta() + '<span>' + i18n.t('project.btsExample') + '</span>';
      } else {
        const img = document.createElement('img');
        img.src = foto.src;
        img.alt = foto.alt || '';
        img.loading = 'lazy';
        img.decoding = 'async';
        fig.appendChild(img);
      }
      grid.appendChild(fig);
    });

    // Anterior / siguiente (da la vuelta)
    const ant = PROYECTOS[(k - 1 + PROYECTOS.length) % PROYECTOS.length];
    const sig = PROYECTOS[(k + 1) % PROYECTOS.length];
    const nav = $('p-nav');
    nav.innerHTML = '';
    [[ant, 'project.prev', 'prev'], [sig, 'project.next', 'next']].forEach(([q, clave, lado]) => {
      const a = document.createElement('a');
      a.href = 'proyecto.html?p=' + q.slug;
      a.className = 'project-nav-' + lado;
      const chico = document.createElement('span');
      chico.className = 'label';
      chico.textContent = i18n.t(clave);
      const grande = document.createElement('span');
      grande.className = 'project-nav-title';
      grande.textContent = q.title;
      a.append(chico, grande);
      nav.appendChild(a);
    });
  }

  i18n.onChange(llenar);
  i18n.start();
})();
