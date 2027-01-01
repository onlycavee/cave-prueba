# CAVE · web portfolio

Web de CAVE (Only Cave · *Unauthorized imagery*). Es un sitio estático: solo HTML, CSS y JavaScript, sin programas extra ni pasos de "compilado". Por eso funciona tal cual en GitHub Pages.

## Qué hay en cada archivo

| Archivo | Para qué sirve |
| --- | --- |
| `index.html` | El contenido: textos, links y el orden de las secciones. |
| `proyecto.html` | Página de cada uno de los 4 proyectos (una sola página: el link dice cuál, por ejemplo `proyecto.html?p=vos-y-yo`). |
| `archivo.html` | Archivo de videos con filtro ONLY VFX / ONLY DIREC. |
| `js/datos.js` | **Todos los datos**: los 4 proyectos, el archivo y el antes/después. Es el archivo que vas a tocar para sumar material. |
| `js/comun.js` | Encabezado que se oscurece, apariciones al hacer scroll y año del pie. Va en todas las páginas. |
| `js/reproductor.js` | El reproductor de CAVE (miniatura, play rojo, YouTube recién al tocar play). |
| `js/proyecto.js` | Llena la página de un proyecto. |
| `js/archivo.js` | Arma la grilla del archivo, los filtros y la ventana del video. |
| `js/antes-despues.js` | El deslizador de antes / después del inicio. |
| `img/ejemplos/` | Imágenes de ejemplo del antes / después. Se reemplazan por las tuyas. |
| `css/style.css` | El diseño: colores, tipografías, tamaños y cómo se acomoda en el celular. |
| `js/i18n.js` | Los textos en español e inglés y el botón ES / EN. |
| `js/main.js` | El carrusel de videos (lista de trabajos al principio del archivo). |
| `img/` | Logo (`only.svg`, `cave-neon.svg`) e ícono de la pestaña (`favicon.svg`). |
| `3d/` | Página de prueba del modelo 3D del rig (ZV-1 + jaula SmallRig + Feelworld F759). `modelo-rig.js` arma las piezas con medidas reales en milímetros; `camara-3d.js` pone luces y lo hace girar. Usa Three.js desde internet (CDN). `3d/modelos/zv1-escaneo.glb` es tu escaneo de la ZV-1 (Scaniverse) recortado; está guardado sin usar (`USAR_ESCANEO = false` en modelo-rig.js). |
| `.nojekyll` | Archivo vacío. Le dice a GitHub Pages que publique los archivos como están. |

## Cambios comunes

- **Sumar o reordenar un proyecto principal:** editá la lista `PROYECTOS` en `js/datos.js`.
- **Sumar un video al archivo:** copiá una línea de la lista `ARCHIVO` en `js/datos.js` y cambiale los datos.
- **Sumar un antes / después:** poné las dos imágenes (mismo tamaño) en `img/` y cargalas en `ANTES_DESPUES` en `js/datos.js`.
- **Después de cambiar CSS o JS:** subí el número `?v=` en `index.html`, `proyecto.html` y `archivo.html`, así el celu baja la versión nueva.
- **Cambiar la fecha o el rol de un video:** en la lista `PROYECTOS`, `date` va como año-mes-día (por ejemplo `'2026-10-07'`) y `role` puede ser `direction`, `direction_edit` o `vfx`.
- **Cambiar un texto:** buscalo en `js/i18n.js` y cambialo en `es` y en `en`.
- **Cambiar un color:** en `css/style.css`, bloque `:root` del principio.

## Más adelante

- **Dominio propio (onlycave.com):** cuando lo compres, se crea un archivo llamado `CNAME` en esta carpeta con una sola línea: `onlycave.com`. Después se configuran los DNS del dominio para que apunten a GitHub y se activa HTTPS en Settings > Pages del repositorio.
- **Modelo 3D de la ZV-1:** en `index.html` hay un lugar reservado (comentado) para la sección. El modelo iría en `models/` y su código en `js/camara-3d.js`.

## Modo prueba

Ahora la web está en modo prueba: en `index.html` hay una línea `<meta name="robots" content="noindex, nofollow">` que les pide a Google y a otros buscadores que no la muestren. Cuando pase a onlycave.com o a onlycavee.github.io de verdad, esa línea se borra.
