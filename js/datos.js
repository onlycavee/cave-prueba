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
   - kind: tipo de trabajo: "videoclip", "live" (en vivo), "short" (cortometraje),
           "experiment" (experimento), "composition" (composición) o null (no se muestra)
   - year: año de publicación
   - id: el código de YouTube. Con null es un lugar de ejemplo sin video.
   - poster: miniatura propia o null para usar la de YouTube
   Se cargó de tus dos listas de YouTube. Los años salen de la fecha de publicación. */
const ARCHIVO = [
  // ONLY DIREC: lista "Portfolio Filmmaking" de tu YouTube + Right Now (no está en la lista)
  { cat: 'direc', kind: 'videoclip', artist: 'Kid Bauta',      title: 'Right Now',                     year: 2026, id: 'OsHs_JMSTTw', poster: null },
  { cat: 'direc', kind: 'videoclip', artist: 'SAREZ',          title: 'Una mas',                       year: 2026, id: 'eu29eNQ8Sxw', poster: null },
  { cat: 'direc', kind: null,        artist: 'Kid Bauta',      title: 'En Liverpool Club',             year: 2026, id: 'KryvUfhlVIM', poster: null },
  { cat: 'direc', kind: 'videoclip', artist: 'Kid Bauta ft. Manso', title: '360',                      year: 2026, id: 'bn56MesfP0A', poster: null },
  { cat: 'direc', kind: 'videoclip', artist: 'Lulo',           title: 'Hasta q me mate un fan',        year: 2026, id: 'Qahr3_TsE3g', poster: null },
  { cat: 'direc', kind: 'videoclip', artist: 'Lulo',           title: 'Mas pronto que tarde',          year: 2026, id: '_FFLfk51A-E', poster: null },
  { cat: 'direc', kind: 'videoclip', artist: 'Lulo',           title: 'Sin ganas de seguir en detox',  year: 2026, id: 'jMulahB0oqU', poster: null },
  { cat: 'direc', kind: 'videoclip', artist: 'Lulo',           title: 'No me expliques nada',          year: 2026, id: '0IoI24xATTA', poster: null },
  { cat: 'direc', kind: 'videoclip', artist: 'Lulo',           title: 'En una nube',                   year: 2026, id: 'JN15MiaXdDw', poster: null },
  { cat: 'direc', kind: 'videoclip', artist: 'Pabloxo',        title: 'Vos y yo',                      year: 2026, id: 'UGH3Nxazzm8', poster: null },
  { cat: 'direc', kind: 'live',      artist: 'Pabloxo',        title: 'En Uniclub (backstage + show)', year: 2026, id: 'uVa0tTgNZz4', poster: null },
  { cat: 'direc', kind: 'videoclip', artist: 'Soowney & Lulo', title: 'Sharapova',                     year: 2026, id: 'mtnPeMYt8k8', poster: null },

  // ONLY VFX: lista "Portfolio Cave (Videoclips)" de tu YouTube
  { cat: 'vfx', kind: 'videoclip', artist: 'Mach',               title: 'Aunq me lo jures',        year: 2026, id: 'VorlF8QOR10', poster: null },
  { cat: 'vfx', kind: 'videoclip', artist: 'Mach',               title: 'Plata timba y fierros',   year: 2025, id: 'axIk4D68Z-o', poster: null },
  { cat: 'vfx', kind: 'videoclip', artist: 'Manso, 1millonusd',  title: 'La cuarta',               year: 2026, id: 'uBmfCnK52AU', poster: null },
  { cat: 'vfx', kind: 'videoclip', artist: 'Manso, br47no',      title: 'Background',              year: 2025, id: 'tqT_a58zs0U', poster: null },
  { cat: 'vfx', kind: 'videoclip', artist: 'Manso ft. Clúster',  title: 'Fetti',                   year: 2025, id: 'zCOobKeodOE', poster: null },
  { cat: 'vfx', kind: 'videoclip', artist: 'Manso',              title: 'Mi pe y mi main',         year: 2025, id: 'KY9jdKiB8YM', poster: null },
  { cat: 'vfx', kind: 'videoclip', artist: 'Manso',              title: 'F1',                      year: 2025, id: 'crRqonPjR-I', poster: null },
  { cat: 'vfx', kind: 'videoclip', artist: 'Kid Bauta',          title: 'Como si valieras algo',   year: 2026, id: 'kiYr9k7H29E', poster: null },
  { cat: 'vfx', kind: 'videoclip', artist: 'SAREZ',              title: 'Mami',                    year: 2026, id: 't6QA1n1g13Y', poster: null },
  { cat: 'vfx', kind: 'videoclip', artist: 'SAREZ',              title: 'Chico lindo chico sucio', year: 2026, id: 'mr-qNGDv2CU', poster: null },
  { cat: 'vfx', kind: 'videoclip', artist: 'Soowney',            title: 'Noche loca',              year: 2026, id: '6o_LYkYA4tc', poster: null },
  { cat: 'vfx', kind: 'videoclip', artist: 'Dreiko Estrada',     title: 'Dranker (Duro)',          year: 2026, id: '-FHv3F7cLEE', poster: null }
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
