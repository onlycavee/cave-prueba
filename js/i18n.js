/*
  CAVE · idiomas (ES / EN)
  ========================
  Acá están TODOS los textos traducidos, escritos a mano (no es traducción
  automática de Google). Cada texto tiene una "clave" (por ejemplo
  "nav.works") y esa misma clave aparece en index.html como data-i18n.

  Para cambiar un texto: buscá la clave y cambiá la frase en "es" y en "en".
*/

const TEXTOS = {
  es: {
    'nav.works': 'Trabajos',
    'nav.about': 'Sobre mí',
    'nav.contact': 'Contacto',
    'nav.archive': 'Archivo',
    'nav.ba': 'Antes / Después',
    'works.details': 'Ver proyecto',
    'works.archive': 'Ver archivo completo',
    'ex.tag': 'Ejemplo',
    'ba.before': 'Antes',
    'ba.after': 'Después',
    'ba.aria': 'Comparar antes y después',
    'ba.type.color': 'Color grading',
    'ba.type.vfx': 'VFX',
    'ba.type.original': 'Original / final',
    'project.back': '← Trabajos',
    'project.about': 'Sobre el proyecto',
    'project.gear': 'Equipo',
    'project.bts': 'Detrás de escena',
    'project.prev': 'Anterior',
    'project.next': 'Siguiente',
    'project.descExample': 'Texto de ejemplo. Acá va una descripción breve del trabajo: la idea, cómo se filmó y qué hiciste vos.',
    'project.btsExample': 'Foto de ejemplo',
    'gear.camera': 'Cámara',
    'gear.lens': 'Lente',
    'gear.light': 'Luces',
    'gear.software': 'Software de edición',
    'archive.all': 'Todo',
    'archive.video': 'video',
    'archive.videos': 'videos',
    'archive.close': 'Cerrar',
    'archive.noVideo': 'Lugar de ejemplo: todavía no hay video cargado.',
    'kind.videoclip': 'Videoclip',
    'kind.live': 'En vivo',
    'kind.short': 'Cortometraje',
    'kind.experiment': 'Experimento',
    'kind.composition': 'Composición',
    'works.aria': 'Trabajos. Usá las flechas para pasar de video.',
    'works.prev': 'Video anterior',
    'works.next': 'Video siguiente',
    'works.play': 'Reproducir',
    'works.watch': 'Ver',
    'role.direction': 'Dirección',
    'role.direction_edit': 'Dirección y full edit',
    'role.vfx': 'VFX',
    'about.label': 'Sobre mí',
    'about.bio': 'Dirijo videoclips y me encargo de la post: edición, color y VFX. Busco que cada pieza tenga una identidad visual propia, no una plantilla.',
    'services.label': 'Servicios',
    'services.direction': 'Dirección de videoclips',
    'services.editing': 'Edición',
    'services.color': 'Color grading',
    'contact.label': 'Contacto',
    'contact.whatsapp': 'Escribime por WhatsApp'
  },
  en: {
    'nav.works': 'Work',
    'nav.about': 'About',
    'nav.contact': 'Contact',
    'nav.archive': 'Archive',
    'nav.ba': 'Before / After',
    'works.details': 'View project',
    'works.archive': 'See full archive',
    'ex.tag': 'Sample',
    'ba.before': 'Before',
    'ba.after': 'After',
    'ba.aria': 'Compare before and after',
    'ba.type.color': 'Color grading',
    'ba.type.vfx': 'VFX',
    'ba.type.original': 'Raw / final',
    'project.back': '← Work',
    'project.about': 'About the project',
    'project.gear': 'Gear',
    'project.bts': 'Behind the scenes',
    'project.prev': 'Previous',
    'project.next': 'Next',
    'project.descExample': 'Sample text. A short description of the work goes here: the idea, how it was shot and what you did.',
    'project.btsExample': 'Sample photo',
    'gear.camera': 'Camera',
    'gear.lens': 'Lens',
    'gear.light': 'Lights',
    'gear.software': 'Editing software',
    'archive.all': 'All',
    'archive.video': 'video',
    'archive.videos': 'videos',
    'archive.close': 'Close',
    'archive.noVideo': 'Sample slot: no video uploaded yet.',
    'kind.videoclip': 'Music video',
    'kind.live': 'Live',
    'kind.short': 'Short film',
    'kind.experiment': 'Experiment',
    'kind.composition': 'Composition',
    'works.aria': 'Work. Use the arrow keys to switch videos.',
    'works.prev': 'Previous video',
    'works.next': 'Next video',
    'works.play': 'Play',
    'works.watch': 'Watch',
    'role.direction': 'Direction',
    'role.direction_edit': 'Direction and full edit',
    'role.vfx': 'VFX',
    'about.label': 'About',
    'about.bio': 'I direct music videos and handle the post: editing, color and VFX. I want every piece to have its own visual identity, not a template.',
    'services.label': 'Services',
    'services.direction': 'Music video direction',
    'services.editing': 'Editing',
    'services.color': 'Color grading',
    'contact.label': 'Contact',
    'contact.whatsapp': 'Message me on WhatsApp'
  }
};

/* ---- De acá para abajo es la "máquina" que cambia los textos ---- */

const i18n = {
  lang: 'es',
  listeners: [],

  // Devuelve el texto de una clave en el idioma actual
  t(key) {
    return (TEXTOS[this.lang] && TEXTOS[this.lang][key]) || TEXTOS.es[key] || key;
  },

  // Cambia el idioma y reescribe todos los textos de la página
  set(lang) {
    this.lang = TEXTOS[lang] ? lang : 'es';
    document.documentElement.lang = this.lang;            // avisa al navegador el idioma
    try { localStorage.setItem('cave-lang', this.lang); } catch (e) {} // lo recuerda para la próxima visita

    // Textos visibles: todo lo que tenga data-i18n
    document.querySelectorAll('[data-i18n]').forEach(el => {
      el.textContent = this.t(el.dataset.i18n);
    });
    // Textos para lectores de pantalla: data-i18n-aria
    document.querySelectorAll('[data-i18n-aria]').forEach(el => {
      el.setAttribute('aria-label', this.t(el.dataset.i18nAria));
    });
    // Marca cuál de los dos (ES o EN) está activo en el botón
    document.querySelectorAll('#lang-toggle [data-lang]').forEach(el => {
      el.classList.toggle('on', el.dataset.lang === this.lang);
    });
    // Avisa a otras partes (el carrusel) que cambió el idioma
    this.listeners.forEach(fn => fn(this.lang));
  },

  onChange(fn) { this.listeners.push(fn); },

  // Elige el idioma al entrar:
  // 1) si el link trae ?lang=en o ?lang=es, usa ese
  // 2) si la persona ya eligió antes, usa lo que eligió
  // 3) si no, mira el idioma del navegador: español -> ES, cualquier otro -> EN
  start() {
    const fromUrl = new URLSearchParams(location.search).get('lang');
    let saved = null;
    try { saved = localStorage.getItem('cave-lang'); } catch (e) {}
    const fromBrowser = (navigator.language || 'es').toLowerCase().startsWith('es') ? 'es' : 'en';
    this.set(fromUrl || saved || fromBrowser);

    // Al tocar el botón: los textos se apagan, cambian de idioma y vuelven
    // a aparecer (el fundido está en css/style.css, sección 9).
    document.getElementById('lang-toggle').addEventListener('click', () => {
      const nuevo = this.lang === 'es' ? 'en' : 'es';
      const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (sinMovimiento) { this.set(nuevo); return; }
      document.body.classList.add('is-switching');
      setTimeout(() => {
        this.set(nuevo);
        requestAnimationFrame(() => document.body.classList.remove('is-switching'));
      }, 200);
    });
  }
};

window.i18n = i18n;
