/*
  CAVE · datos de la web
  ======================
  Este es el ÚNICO lugar donde se cargan los trabajos. Todas las páginas
  (el inicio, la página de cada proyecto, el archivo y el antes/después)
  leen de acá. Para sumar o cambiar algo, tocá solo este archivo.

  Lo que todavía es de EJEMPLO está marcado con  ejemplo: true  o con  null.
  En la web se ve con la etiqueta "EJEMPLO" para que no se confunda con
  material real. Cuando tengas el material, lo reemplazás acá.
*/

/* ---------- 1. LOS 4 PROYECTOS PRINCIPALES ----------
   Son la carta de presentación: salen en el carrusel del inicio y cada uno
   tiene su página (proyecto.html?p=slug).
   - slug: el nombre corto que va en el link (sin espacios ni tildes)
   - artist / title: artista y nombre del tema
   - id: lo que va después de "v=" en el link de YouTube
   - role: "direction", "direction_edit" o "vfx" (traducción en js/i18n.js)
   - date: fecha de salida, año-mes-día
   - poster: miniatura propia (por ejemplo 'img/posters/vos-y-yo.jpg').
             Con null se usa la miniatura de YouTube.
   - descripcion: { es: '...', en: '...' }. Con null se muestra un texto de ejemplo.
   - equipo: lista de lo que usaste, por ejemplo ['Sony ZV-1', 'Jaula SmallRig'].
             Con null se muestra una lista de ejemplo.
   - detras: fotos del detrás de escena, por ejemplo
             [{ src: 'img/detras/vos-y-yo-1.jpg', alt: 'Armando la luz' }].
             Con [] (lista vacía) la sección no aparece. */
const PROYECTOS = [
  {
    slug: 'vos-y-yo', artist: 'Pabloxo', title: 'Vos y yo', id: 'UGH3Nxazzm8',
    role: 'direction', date: '2026-10-07', poster: null,
    descripcion: null, equipo: null,
    detras: [{ ejemplo: true }, { ejemplo: true }, { ejemplo: true }]
  },
  {
    slug: 'en-una-nube', artist: 'Lulo', title: 'En una nube', id: 'JN15MiaXdDw',
    role: 'direction', date: '2026-08-02', poster: null,
    descripcion: null, equipo: null,
    detras: [{ ejemplo: true }, { ejemplo: true }, { ejemplo: true }]
  },
  {
    slug: 'right-now', artist: 'Kid Bauta', title: 'Right Now', id: 'OsHs_JMSTTw',
    role: 'direction_edit', date: '2026-12-25', poster: null,
    descripcion: null, equipo: null,
    detras: [{ ejemplo: true }, { ejemplo: true }, { ejemplo: true }]
  },
  {
    slug: 'aunq-me-lo-jures', artist: 'Mach', title: 'Aunq me lo jures', id: 'VorlF8QOR10',
    role: 'vfx', date: '2026-03-27', poster: null,
    descripcion: null, equipo: null,
    detras: [{ ejemplo: true }, { ejemplo: true }, { ejemplo: true }]
  }
];

/* ---------- 2. ARCHIVO DE VIDEOS ----------
   La biblioteca grande (archivo.html). Para sumar un video, copiá una línea
   y cambiá los datos. No hace falta tocar nada más.
   - cat: "vfx" (ONLY VFX) o "direc" (ONLY DIREC)
   - kind: tipo de trabajo: "videoclip", "short" (cortometraje),
           "experiment" (experimento) o "composition" (composición)
   - year: año de publicación
   - id: el código de YouTube. Con null es un lugar de ejemplo sin video.
   - poster: miniatura propia o null para usar la de YouTube
   Los primeros 4 son los proyectos principales (también viven en el archivo). */
const ARCHIVO = [
  { cat: 'direc', kind: 'videoclip', title: 'Vos y yo',         artist: 'Pabloxo',   year: 2026, id: 'UGH3Nxazzm8', poster: null },
  { cat: 'direc', kind: 'videoclip', title: 'En una nube',      artist: 'Lulo',      year: 2026, id: 'JN15MiaXdDw', poster: null },
  { cat: 'direc', kind: 'videoclip', title: 'Right Now',        artist: 'Kid Bauta', year: 2026, id: 'OsHs_JMSTTw', poster: null },
  { cat: 'vfx',   kind: 'videoclip', title: 'Aunq me lo jures', artist: 'Mach',      year: 2026, id: 'VorlF8QOR10', poster: null },

  // EJEMPLOS: reemplazalos por tus videos (o borralos)
  { cat: 'vfx',   kind: 'composition', title: 'Ejemplo VFX 1',   artist: '', year: null, id: null, poster: null, ejemplo: true },
  { cat: 'vfx',   kind: 'experiment',  title: 'Ejemplo VFX 2',   artist: '', year: null, id: null, poster: null, ejemplo: true },
  { cat: 'vfx',   kind: 'experiment',  title: 'Ejemplo VFX 3',   artist: '', year: null, id: null, poster: null, ejemplo: true },
  { cat: 'direc', kind: 'short',       title: 'Ejemplo DIREC 1', artist: '', year: null, id: null, poster: null, ejemplo: true },
  { cat: 'direc', kind: 'videoclip',   title: 'Ejemplo DIREC 2', artist: '', year: null, id: null, poster: null, ejemplo: true }
];

/* ---------- 3. ANTES / DESPUÉS ----------
   Comparaciones con el deslizador (sección del inicio).
   - type: "color" (color grading), "vfx" o "original" (material original / final)
   - title: de qué trabajo es
   - antes / despues: las dos imágenes, del MISMO tamaño y encuadre
     (por ejemplo 'img/antes-despues/vos-y-yo-antes.jpg').
     Con null se usa una imagen de ejemplo. */
const ANTES_DESPUES = [
  { type: 'color',    title: 'Ejemplo · Color grading', antes: null, despues: null, ejemplo: true },
  { type: 'vfx',      title: 'Ejemplo · VFX',           antes: null, despues: null, ejemplo: true },
  { type: 'original', title: 'Ejemplo · Original / final', antes: null, despues: null, ejemplo: true }
];

/* ---------- 4. Ayudas que usan todas las páginas ---------- */

// Miniatura de YouTube. "mqdefault" es chica (320×180) y liviana; "maxresdefault" es la grande.
function miniaturaYT(id, calidad) {
  return 'https://i.ytimg.com/vi/' + id + '/' + (calidad || 'hqdefault') + '.jpg';
}

// Escribe la fecha según el idioma: "7 oct 2026" en español, "Oct 7, 2026" en inglés
function fechaLinda(texto) {
  const [a, m, d] = texto.split('-').map(Number);
  const f = new Date(a, m - 1, d);
  return f.toLocaleDateString(i18n.lang === 'es' ? 'es-AR' : 'en-US',
    { day: 'numeric', month: 'short', year: 'numeric' }).replace('.', '').replace(/ de /g, ' ');
}
