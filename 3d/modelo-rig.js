/*
  CAVE · modelo 3D del rig
  ========================
  Acá se ARMA el rig pieza por pieza: la Sony ZV-1, la jaula SmallRig
  y el monitor Feelworld F759 arriba, con su rótula.

  Cómo está pensado:
  - Todo se mide en MILÍMETROS, con las medidas reales de cada equipo.
    Al final se achica todo junto para que entre en la escena.
  - Cada pieza es una forma simple (una caja con bordes redondeados o un
    cilindro). No es un escaneo: es una maqueta, como armar el rig con
    bloques.
  - Ejes: X = ancho (izquierda / derecha), Y = alto, Z = profundidad.
    El lente mira hacia +Z (adelante) y la pantalla del monitor hacia -Z
    (hacia vos, que estás atrás de la cámara).

  Medidas usadas:
  - Sony ZV-1: 106 x 60 x 44 mm (con el lente guardado).
  - Jaula SmallRig 2938 para ZV-1: 119 x 75 x 38 mm.
  - Feelworld F759: 175 x 130 x 18 mm, pantalla de 7" (16:10).
*/
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

/* ---------- 1. Materiales: de qué "está hecha" cada parte ----------
   color = el color base · roughness = qué tan mate (1) o brillante (0)
   metalness = qué tan metálico se ve (refleja la luz como metal) */
function crearMateriales() {
  return {
    cuerpo: new THREE.MeshStandardMaterial({ color: 0x141415, roughness: 0.55, metalness: 0.15 }),
    goma: new THREE.MeshStandardMaterial({ color: 0x0c0c0c, roughness: 0.9, metalness: 0 }),
    jaula: new THREE.MeshStandardMaterial({ color: 0x26262a, roughness: 0.32, metalness: 0.75 }),
    metalOscuro: new THREE.MeshStandardMaterial({ color: 0x3a3a3e, roughness: 0.25, metalness: 0.9 }),
    agujero: new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 1, metalness: 0 }),
    vidrio: new THREE.MeshStandardMaterial({ color: 0x06070a, roughness: 0.04, metalness: 1 }),
    rojo: new THREE.MeshStandardMaterial({ color: 0xE10600, roughness: 0.4, metalness: 0.1 }),
    luzRoja: new THREE.MeshStandardMaterial({ color: 0x400000, emissive: 0xE10600, emissiveIntensity: 2.2 }),
    pantallaChica: new THREE.MeshStandardMaterial({
      color: 0x050505, roughness: 0.15, metalness: 0.4,
      emissive: 0x1a1816, emissiveIntensity: 1
    }),
    bateria: new THREE.MeshStandardMaterial({ color: 0x1b1b1d, roughness: 0.6, metalness: 0.2 })
  };
}

/* ---------- 2. Ayudantes para no repetir código ---------- */

// Caja con bordes redondeados: ancho, alto, profundidad, radio del borde.
function caja(w, h, d, r, mat, x = 0, y = 0, z = 0) {
  const radio = Math.min(r, w / 2 - 0.01, h / 2 - 0.01, d / 2 - 0.01);
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, radio), mat);
  m.position.set(x, y, z);
  return m;
}

// Cilindro. "eje" dice para dónde apunta: 'y' (parado), 'z' (hacia adelante) o 'x'.
function cilindro(radio, alto, mat, x = 0, y = 0, z = 0, eje = 'y', radioAbajo = radio) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(radio, radioAbajo, alto, 40), mat);
  if (eje === 'z') m.rotation.x = Math.PI / 2;
  if (eje === 'x') m.rotation.z = Math.PI / 2;
  m.position.set(x, y, z);
  return m;
}

/* ---------- 3. La Sony ZV-1 ----------
   Centro de la cámara en (0, 0, 0). Frente del cuerpo en z = +15. */
function crearZV1(mat) {
  const zv1 = new THREE.Group();
  zv1.name = 'ZV-1';

  // Cuerpo: 106 de ancho, 60 de alto, 30 de profundidad (sin lente)
  zv1.add(caja(105.5, 60, 30, 5, mat.cuerpo));

  // Agarre de goma en el frente, del lado de la mano derecha
  zv1.add(caja(16, 48, 6, 2.5, mat.goma, -40, -2, 16));

  // Lente: aro fijo, tubo que sale y el vidrio al centro
  const lx = 8, ly = -2;
  zv1.add(cilindro(25, 7, mat.metalOscuro, lx, ly, 18.5, 'z'));     // aro
  zv1.add(cilindro(21, 9, mat.cuerpo, lx, ly, 26, 'z'));            // tubo
  zv1.add(cilindro(19, 1.2, mat.metalOscuro, lx, ly, 30.6, 'z'));   // borde del tubo
  zv1.add(cilindro(13, 1, mat.vidrio, lx, ly, 30.9, 'z'));          // vidrio

  // Luz piloto roja del frente (la "tally" que avisa que graba)
  zv1.add(cilindro(1.6, 1, mat.luzRoja, 40, 20, 15.3, 'z'));

  // Arriba: rejilla del micrófono, botón rojo de grabar, disparador y encendido
  zv1.add(caja(24, 3, 12, 1.2, mat.goma, 30, 31, 3));
  zv1.add(cilindro(4, 2.4, mat.rojo, -24, 31, 2));                  // REC
  zv1.add(cilindro(7.5, 2.2, mat.metalOscuro, -40, 31, 3));         // palanca de zoom
  zv1.add(cilindro(5, 3.4, mat.cuerpo, -40, 31.6, 3));              // disparador
  zv1.add(cilindro(3, 1.6, mat.metalOscuro, -12, 30.6, 2));         // encendido

  // Atrás: pantalla de 3" rebatible (bisagra del lado izquierdo mirando de atrás)
  zv1.add(caja(74, 50, 5, 2, mat.cuerpo, 8, 0, -17.5));
  const lcd = caja(66, 44, 1, 0.4, mat.pantallaChica, 8, 0, -20.1);
  zv1.add(lcd);
  zv1.add(cilindro(2.5, 46, mat.metalOscuro, 46, 0, -17.5));        // bisagra

  // Atrás: ruedita de control del lado del agarre
  zv1.add(cilindro(9, 2, mat.metalOscuro, -38, -8, -15.8, 'z'));
  zv1.add(cilindro(4, 2.4, mat.cuerpo, -38, -8, -16, 'z'));

  return zv1;
}

/* ---------- 4. La jaula SmallRig 2938 ----------
   Envuelve la cámara: base, techo con dos rieles y un puente con zapata,
   costado del agarre cerrado y el otro abierto para la pantalla. */
function crearJaula(mat) {
  const jaula = new THREE.Group();
  jaula.name = 'Jaula SmallRig';
  const W = 119, H = 74.5, D = 38, grosor = 7;
  const yArriba = H / 2 - grosor / 2;   // 33.75
  const yAbajo = -yArriba;

  // Base (donde va la rosca del trípode)
  jaula.add(caja(W, grosor, D, 2, mat.jaula, 0, yAbajo, 0));

  // Techo: riel de adelante, riel de atrás y puente central
  jaula.add(caja(W, grosor, 6, 2, mat.jaula, 0, yArriba, D / 2 - 3));
  jaula.add(caja(W, grosor, 6, 2, mat.jaula, 0, yArriba, -D / 2 + 3));
  jaula.add(caja(36, grosor, D, 2, mat.jaula, 2, yArriba, 0));

  // Costado del agarre: placa cerrada con la ranura para la correa
  jaula.add(caja(grosor, H, D, 2, mat.jaula, -W / 2 + grosor / 2, 0, 0));
  jaula.add(caja(1, 22, 5, 1, mat.agujero, -W / 2 - 0.1, 0, 0));

  // Costado de la pantalla: dos parantes finos, queda abierto en el medio
  jaula.add(caja(grosor, H, 6, 2, mat.jaula, W / 2 - grosor / 2, 0, D / 2 - 3));
  jaula.add(caja(grosor, H, 6, 2, mat.jaula, W / 2 - grosor / 2, 0, -D / 2 + 3));

  // Agujeros de rosca 1/4" (los puntitos negros que tienen todas las jaulas)
  const agujeros = [
    [-48, yArriba, D / 2 - 3], [-30, yArriba, D / 2 - 3], [40, yArriba, D / 2 - 3],
    [-48, yArriba, -D / 2 + 3], [40, yArriba, -D / 2 + 3]
  ];
  agujeros.forEach(([x, y, z]) => jaula.add(cilindro(2.4, 0.6, mat.agujero, x, y + grosor / 2, z)));
  [-14, 14].forEach((z) => jaula.add(cilindro(2.4, 0.6, mat.agujero, -W / 2 - 0.1, 24, z, 'x')));
  [-14, 14].forEach((z) => jaula.add(cilindro(2.4, 0.6, mat.agujero, -W / 2 - 0.1, -24, z, 'x')));

  // Zapata fría sobre el puente (donde se engancha la rótula del monitor)
  const yTecho = yArriba + grosor / 2;
  jaula.add(caja(22, 2.5, 20, 0.8, mat.metalOscuro, 2, yTecho + 1.25, 0));
  jaula.add(caja(18, 2.5, 20, 0.8, mat.metalOscuro, 2, yTecho + 3.75, 0));

  return { jaula, yTecho: yTecho + 5 };
}

/* ---------- 5. Rótula (ball head) entre la jaula y el monitor ---------- */
function crearRotula(mat, yBase) {
  const rotula = new THREE.Group();
  rotula.name = 'Rótula';
  rotula.add(cilindro(9, 8, mat.metalOscuro, 0, yBase + 4, 0));        // pie de zapata
  rotula.add(cilindro(6.5, 8, mat.jaula, 0, yBase + 12, 0));          // cuello
  const bola = new THREE.Mesh(new THREE.SphereGeometry(10, 40, 24), mat.metalOscuro);
  bola.position.set(0, yBase + 22, 0);
  rotula.add(bola);
  rotula.add(cilindro(6, 8, mat.jaula, 0, yBase + 33, 0));            // vástago
  rotula.add(cilindro(13, 4, mat.metalOscuro, 0, yBase + 39, 0));     // platito con rosca
  rotula.add(cilindro(14.5, 1.5, mat.rojo, 0, yBase + 36.6, 0));      // perilla roja (detalle)
  return { rotula, yArriba: yBase + 41 };
}

/* ---------- 6. El monitor Feelworld F759 ----------
   La pantalla mira hacia -Z (hacia el camarógrafo).
   "pantalla" es la textura que se ve encendida (la arma camara-3d.js). */
function crearMonitor(mat, yBase, texturaPantalla) {
  const monitor = new THREE.Group();
  monitor.name = 'Feelworld F759';
  const W = 175.3, H = 129.5, D = 17.8;
  const yc = yBase + H / 2;

  // Carcasa
  monitor.add(caja(W, H, D, 7, mat.cuerpo, 0, yc, 0));

  // Pantalla de 7" (151 x 94 mm)
  const matPantalla = new THREE.MeshStandardMaterial({
    color: 0x000000, roughness: 0.12, metalness: 0.2,
    emissive: 0xffffff, emissiveIntensity: texturaPantalla ? 1 : 0.02,
    emissiveMap: texturaPantalla || null
  });
  const pantalla = new THREE.Mesh(new THREE.PlaneGeometry(151, 94), matPantalla);
  pantalla.rotation.y = Math.PI;           // que mire hacia atrás (-Z)
  pantalla.position.set(0, yc + 6, -D / 2 - 0.3);
  monitor.add(pantalla);

  // Marco fino alrededor de la pantalla
  monitor.add(caja(157, 100, 1, 1, mat.goma, 0, yc + 6, -D / 2 - 0.1));

  // Botonera abajo de la pantalla
  for (let i = 0; i < 5; i++) {
    monitor.add(caja(9, 4, 2, 1, mat.metalOscuro, -46 + i * 14, yc - 50, -D / 2 - 0.6));
  }
  monitor.add(cilindro(1.2, 1, mat.luzRoja, 60, yc - 50, -D / 2 - 0.4, 'z'));  // luz de encendido

  // Atrás (mirando al frente del rig): placa y batería NP-F
  monitor.add(caja(80, 46, 5, 2, mat.goma, 0, yc + 4, D / 2 + 2.5));
  monitor.add(caja(70, 38, 40, 3, mat.bateria, 0, yc + 4, D / 2 + 25));

  return monitor;
}

/* ---------- 7. Todo junto ----------
   Devuelve un grupo con el rig entero, centrado y a escala de escena. */
export function crearRig({ texturaPantalla = null } = {}) {
  const mat = crearMateriales();
  const rig = new THREE.Group();
  rig.name = 'Rig CAVE';

  rig.add(crearZV1(mat));
  const { jaula, yTecho } = crearJaula(mat);
  rig.add(jaula);

  const { rotula, yArriba } = crearRotula(mat, yTecho);
  rotula.position.x = 2;      // la rótula está sobre la zapata del puente
  rig.add(rotula);

  const monitor = crearMonitor(mat, yArriba, texturaPantalla);
  monitor.position.x = 2;
  rig.add(monitor);

  // Centrar: medimos la caja que ocupa todo y lo movemos al medio
  const medida = new THREE.Box3().setFromObject(rig);
  const centro = medida.getCenter(new THREE.Vector3());
  rig.children.forEach((hijo) => hijo.position.sub(centro));

  // De milímetros a "metros de escena": 1 unidad = 100 mm
  const contenedor = new THREE.Group();
  contenedor.add(rig);
  contenedor.scale.setScalar(0.01);

  const alto = (medida.max.y - medida.min.y) * 0.01;
  return { rig: contenedor, alto, piso: -alto / 2 };
}
