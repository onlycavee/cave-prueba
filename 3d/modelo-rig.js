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
  - Manija superior SmallRig 3765: 135 de largo, 74 de alto, 24,5 de ancho.
  - Grip lateral SmallRig (tomé de referencia el mini side handle 2916):
    100 de alto, 76 de ancho, 42 de profundidad.
  - Luz LED W140 RGB: 114 de alto, 15 de espesor; el ancho (75) es
    estimado mirando las fotos.

  "Derecha" e "izquierda" son como vos ves el rig desde atrás, filmando:
  el grip va del lado de tu mano derecha (-X) y la luz del otro (+X).
*/
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

/* Inclinación del monitor respecto del piso (90 = derecho, parado) */
export const INCLINACION_MONITOR = 75;

/* Dónde está el puente de la jaula (y la manija encima), en mm desde el centro */
const X_PUENTE = 46;

/* ---------- 1. Materiales: de qué "está hecha" cada parte ----------
   color = el color base · roughness = qué tan mate (1) o brillante (0)
   metalness = qué tan metálico se ve (refleja la luz como metal) */
function crearMateriales() {
  return {
    cuerpo: new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.5, metalness: 0.15 }),
    goma: new THREE.MeshStandardMaterial({ color: 0x18181a, roughness: 0.9, metalness: 0 }),
    cuerpoBrillo: new THREE.MeshStandardMaterial({ color: 0x1c1c1e, roughness: 0.28, metalness: 0.3 }),
    pelo: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0 }),
    jaula: new THREE.MeshStandardMaterial({ color: 0x404046, roughness: 0.35, metalness: 0.6 }),
    metalOscuro: new THREE.MeshStandardMaterial({ color: 0x5a5a61, roughness: 0.28, metalness: 0.8 }),
    agujero: new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 1, metalness: 0 }),
    vidrio: new THREE.MeshStandardMaterial({ color: 0x06070a, roughness: 0.04, metalness: 1 }),
    rojo: new THREE.MeshStandardMaterial({ color: 0xE10600, roughness: 0.4, metalness: 0.1 }),
    luzRoja: new THREE.MeshStandardMaterial({ color: 0x400000, emissive: 0xE10600, emissiveIntensity: 1.6 }),
    pantallaChica: new THREE.MeshStandardMaterial({
      color: 0x050505, roughness: 0.15, metalness: 0.4,
      emissive: 0x1a1816, emissiveIntensity: 1
    }),
    bateria: new THREE.MeshStandardMaterial({ color: 0x2c2c30, roughness: 0.6, metalness: 0.2 }),
    // Panel de la luz prendido en blanco frío (~6500K, un blanco apenas azulado)
    ledFrio: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xE8F0FF, emissiveIntensity: 2.6, roughness: 0.3 }),
    oled: new THREE.MeshStandardMaterial({ color: 0x050505, emissive: 0x9fb4ff, emissiveIntensity: 0.6 })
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
   Centro de la cámara en (0, 0, 0). Frente del cuerpo en z = +15.
   Armada mirando tu foto del frente: agarre vertical a la izquierda,
   lente grande un poco a la derecha, luz piloto arriba a la izquierda del
   lente y el peludo (deadcat) arriba, sobre el micrófono. */

// Números al azar pero siempre los mismos, para que el pelo del deadcat
// quede igual cada vez que se carga la página.
function azarFijo(semilla) {
  let s = semilla;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

// Dibuja en un lienzo (canvas) y lo devuelve como textura.
// En Node (cuando pruebo el modelo sin navegador) no hay lienzo: devuelve null.
function texturaDibujada(ancho, alto, dibujar) {
  if (typeof document === 'undefined') return null;
  const lienzo = document.createElement('canvas');
  lienzo.width = ancho; lienzo.height = alto;
  const ctx = lienzo.getContext('2d');
  const tex = new THREE.CanvasTexture(lienzo);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const pintar = () => { ctx.clearRect(0, 0, ancho, alto); dibujar(ctx); tex.needsUpdate = true; };
  pintar();
  // Cuando termina de cargar la tipografía, lo vuelve a dibujar con ella
  if (document.fonts) document.fonts.ready.then(pintar);
  return tex;
}

// Aro del lente con el texto de la focal y la apertura, en curva
function texturaAroLente() {
  return texturaDibujada(1024, 1024, (ctx) => {
    ctx.fillStyle = '#0d0d0e';
    ctx.fillRect(0, 0, 1024, 1024);
    const texto = '1.8-2.8/9.4-25.7';
    ctx.fillStyle = '#e8e6e2';
    ctx.font = '600 44px Helvetica, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const radio = 440;                       // dónde cae el texto dentro del aro
    const paso = 0.07;                       // separación entre letras (en ángulo)
    const inicio = Math.PI * 0.32;           // abajo a la derecha...
    [...texto].forEach((letra, k) => {       // ...y sube por el lado derecho
      const a = inicio - k * paso;
      ctx.save();
      ctx.translate(512 + Math.cos(a) * radio, 512 + Math.sin(a) * radio);
      ctx.rotate(a - Math.PI / 2);          // cada letra siguiendo la curva
      ctx.fillText(letra, 0, 0);
      ctx.restore();
    });
  });
}

// Tu marca en plateado, en el lugar donde la cámara tiene su logo
function texturaMarca() {
  return texturaDibujada(512, 128, (ctx) => {
    ctx.fillStyle = '#d9d9dc';
    ctx.font = '500 92px "JetBrains Mono", ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('CAVE', 256, 68);
  });
}

// El peludo: una "almohada" gris con cientos de pelitos encima
function crearDeadcat(mat) {
  const deadcat = new THREE.Group();
  deadcat.name = 'Deadcat';
  const rx = 27, ry = 9, rz = 11;            // medio ancho, medio alto, media profundidad

  const base = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 16), mat.pelo);
  base.scale.set(rx, ry, rz);
  deadcat.add(base);

  // Cada pelito es un conito finito. Con InstancedMesh el navegador dibuja
  // los 1400 de una sola vez, así no se pone lento.
  const cantidad = 1400;
  const pelos = new THREE.InstancedMesh(new THREE.ConeGeometry(0.55, 1, 3), mat.pelo, cantidad);
  const azar = azarFijo(7);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), arriba = new THREE.Vector3(0, 1, 0);
  const color = new THREE.Color();
  let k = 0;
  while (k < cantidad) {
    // un punto al azar sobre la superficie (sin la parte de abajo, que apoya)
    const u = new THREE.Vector3(azar() * 2 - 1, azar() * 2 - 1, azar() * 2 - 1);
    if (u.lengthSq() > 1 || u.lengthSq() < 0.01) continue;
    u.normalize();
    if (u.y < -0.35) continue;
    const punto = new THREE.Vector3(u.x * rx, u.y * ry, u.z * rz);
    const normal = new THREE.Vector3(u.x / rx, u.y / ry, u.z / rz).normalize();
    const dir = normal.add(new THREE.Vector3(azar() - 0.5, azar() - 0.5, azar() - 0.5).multiplyScalar(0.9)).normalize();
    const largo = 4 + azar() * 5;
    q.setFromUnitVectors(arriba, dir);
    m.compose(punto.addScaledVector(dir, largo / 2 - 1), q, new THREE.Vector3(1, largo, 1));
    pelos.setMatrixAt(k, m);
    const g = 0.16 + azar() * 0.14;          // grises distintos, como pelo de verdad
    pelos.setColorAt(k, color.setRGB(g, g * 1.03, g * 1.03));
    k++;
  }
  deadcat.add(pelos);
  return deadcat;
}

function crearZV1(mat) {
  const zv1 = new THREE.Group();
  zv1.name = 'ZV-1';

  // Cuerpo: 106 de ancho, 60 de alto, 30 de profundidad (sin lente),
  // con las esquinas bien redondeadas como la real
  zv1.add(caja(105.5, 60, 30, 8, mat.cuerpo));

  // Agarre vertical en relieve, a la izquierda mirando de frente
  zv1.add(caja(17, 44, 7, 3.4, mat.goma, -44.5, -4.5, 16.5));

  // Lente (centro un poco a la derecha y abajo del medio del cuerpo)
  const lx = 7.5, ly = -2.5;
  zv1.add(cilindro(29, 2, mat.cuerpo, lx, ly, 16, 'z'));             // aro grande que sale del cuerpo
  const aro = new THREE.Mesh(
    new THREE.RingGeometry(20, 28.2, 96),
    new THREE.MeshStandardMaterial({ color: 0xffffff, map: texturaAroLente(), roughness: 0.45, metalness: 0.2 })
  );
  if (!aro.material.map) aro.material.color.set(0x0d0d0e);
  aro.position.set(lx, ly, 17.05);
  zv1.add(aro);                                                      // cara del aro con el texto
  zv1.add(cilindro(20, 5, mat.cuerpoBrillo, lx, ly, 19.5, 'z'));     // tubo interno
  zv1.add(cilindro(17.6, 0.8, mat.metalOscuro, lx, ly, 22.1, 'z'));  // borde del vidrio
  zv1.add(cilindro(17, 0.6, mat.vidrio, lx, ly, 22.3, 'z'));         // vidrio
  zv1.add(caja(22, 18, 0.4, 3, mat.agujero, lx, ly + 0.5, 22.6));    // ventana oscura del lente

  // Luz piloto (tally), arriba a la izquierda del lente
  zv1.add(cilindro(1.4, 1, mat.luzRoja, -16, 24, 15.3, 'z'));

  // Tu marca, donde la cámara tiene su logo (arriba a la derecha)
  const texMarca = texturaMarca();
  if (texMarca) {
    const marca = new THREE.Mesh(new THREE.PlaneGeometry(18, 4.5),
      new THREE.MeshStandardMaterial({ map: texMarca, transparent: true, metalness: 0.7, roughness: 0.3 }));
    marca.position.set(38, 22, 15.05);
    zv1.add(marca);
  }

  // Arriba: palanca de zoom con disparador (adelante a la izquierda),
  // botón rojo de grabar y encendido atrás, y el deadcat en el centro
  zv1.add(cilindro(7.5, 2.2, mat.metalOscuro, -33, 31, 6));         // palanca de zoom
  zv1.add(caja(4, 2.5, 3, 0.8, mat.metalOscuro, -33, 31.4, 14));    // pestañita de la palanca
  zv1.add(cilindro(5, 3.4, mat.cuerpo, -33, 31.6, 6));              // disparador
  zv1.add(cilindro(4, 2.4, mat.rojo, -41, 31, -7));                 // REC
  zv1.add(cilindro(3, 1.6, mat.metalOscuro, -28, 30.6, -8));        // encendido
  const deadcat = crearDeadcat(mat);
  deadcat.position.set(5, 36, 0);
  zv1.add(deadcat);

  // Atrás: pantalla de 3" rebatible (bisagra del lado izquierdo mirando de atrás)
  zv1.add(caja(74, 50, 5, 2, mat.cuerpo, 8, 0, -17.5));
  const lcd = caja(66, 44, 1, 0.4, mat.pantallaChica, 8, 0, -20.1);
  zv1.add(lcd);
  zv1.add(cilindro(2.5, 46, mat.metalOscuro, 46, 0, -17.5));        // bisagra

  // Atrás: ruedita de control del lado del agarre
  zv1.add(cilindro(9, 2, mat.metalOscuro, -38, -8, -15.8, 'z'));
  zv1.add(cilindro(4, 2.4, mat.cuerpo, -38, -8, -16, 'z'));

  // Punto invisible en el centro del lente: la escena gira alrededor de él
  const centroLente = new THREE.Object3D();
  centroLente.name = 'centroLente';
  centroLente.position.set(lx, ly, 22);
  zv1.add(centroLente);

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

  // Techo: riel de adelante, riel de atrás y un puente del lado derecho
  // (mirando de frente), así el deadcat queda libre en el medio
  jaula.add(caja(W, grosor, 6, 2, mat.jaula, 0, yArriba, D / 2 - 3));
  jaula.add(caja(W, grosor, 6, 2, mat.jaula, 0, yArriba, -D / 2 + 3));
  jaula.add(caja(26, grosor, D, 2, mat.jaula, X_PUENTE, yArriba, 0));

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

  // Arriba del puente se atornilla la manija (ver crearManija)
  return { jaula, yTecho: yArriba + grosor / 2 };
}

/* ---------- 5. Manija superior SmallRig 3765 ----------
   Tiene forma de L dada vuelta: un bloque alto atrás, una pata que baja
   y se atornilla a la jaula con la perilla, y la barra de arriba que
   sale hacia adelante (por encima del lente). Está dibujada con la parte
   de atrás en z = 0 y la barra yendo hacia +Z. */
function crearManija(mat) {
  const manija = new THREE.Group();
  manija.name = 'Manija SmallRig 3765';
  const ancho = 24.5, alto = 74.3, largo = 135;

  manija.add(caja(ancho, 6, 44, 2, mat.jaula, 0, 3, 22));             // pata que apoya en la jaula
  manija.add(caja(ancho, alto - 4, 24, 3, mat.jaula, 0, (alto - 4) / 2 + 2, 12)); // bloque de atrás
  manija.add(caja(ancho, 17, largo, 3, mat.jaula, 0, alto - 8.5, largo / 2));     // barra de arriba
  manija.add(caja(20, 5, 88, 2, mat.goma, 0, alto - 19, 80));         // goma donde va la mano

  // Perilla moleteada que la ajusta a la jaula
  manija.add(cilindro(9, 9, mat.metalOscuro, 0, 10.5, 34));

  // Ranuras de los costados y agujeros de rosca de arriba
  [-1, 1].forEach((lado) => {
    manija.add(caja(0.8, 6, 80, 1, mat.agujero, lado * (ancho / 2 + 0.05), alto - 8.5, 82));
    manija.add(cilindro(4.5, 0.8, mat.agujero, lado * (ancho / 2 + 0.05), 48, 12, 'x'));
  });
  for (let k = 0; k < 6; k++) {
    manija.add(cilindro(2.6, 0.6, mat.agujero, 0, alto + 0.05, 48 + k * 14));
  }
  return { manija, alto };
}

/* Soporte chico que une la manija con el monitor: zapata, bola y platito */
function crearSoporteMonitor(mat) {
  const soporte = new THREE.Group();
  soporte.add(caja(18, 4, 18, 1, mat.metalOscuro, 0, 2, 0));
  soporte.add(cilindro(6, 6, mat.jaula, 0, 7, 0));
  const bola = new THREE.Mesh(new THREE.SphereGeometry(8, 32, 20), mat.metalOscuro);
  bola.position.y = 17;
  soporte.add(bola);
  soporte.add(cilindro(11, 1.5, mat.rojo, 0, 12.5, 0));              // perilla roja (detalle)
  soporte.add(cilindro(5, 6, mat.jaula, 0, 26, 0));
  soporte.add(cilindro(12, 3, mat.metalOscuro, 0, 30.5, 0));
  return { soporte, alto: 32 };
}

/* ---------- 5b. Grip lateral SmallRig (a tu derecha) ----------
   Una plaquita que se atornilla al costado de la jaula con dos perillas,
   un brazo corto y el mango vertical, que baja más que la cámara. */
function crearGrip(mat) {
  const grip = new THREE.Group();
  grip.name = 'Grip lateral SmallRig';
  grip.add(caja(4, 50, 30, 1.5, mat.jaula, -2, 8, 0));               // plaquita contra la jaula
  [22, -6].forEach((y) => grip.add(cilindro(6, 4, mat.metalOscuro, -6, y, 0, 'x'))); // perillas
  grip.add(caja(14, 16, 30, 3, mat.jaula, -10, 26, 0));              // brazo de arriba
  grip.add(caja(34, 16, 42, 4, mat.jaula, -31, 30, 0));              // tapa del mango (3 roscas 1/4)
  [-10, 0, 10].forEach((z) => grip.add(cilindro(2.4, 0.6, mat.agujero, -31, 38.05, z)));
  grip.add(caja(32, 86, 38, 10, mat.goma, -31, -20, 0));             // mango de goma
  [-40, -20, 0].forEach((y) => grip.add(caja(1, 3, 30, 0.4, mat.agujero, -47.2, y, 0))); // ranuras del agarre
  return grip;
}

/* ---------- 5c. Luz LED W140 (a tu izquierda), prendida en blanco frío ----------
   El panel mira para adelante (+Z), hacia lo que filmás. Se engancha al
   costado de la jaula con un brazo corto y una bolita.
   "foco" es un punto invisible en el centro del panel: camara-3d.js lo usa
   para poner ahí la luz de verdad de la escena. */
function crearLuz(mat) {
  const luz = new THREE.Group();
  luz.name = 'Luz W140';
  const W = 75, H = 114, D = 15;
  const x = 14 + W / 2;                     // el panel queda separado de la jaula
  luz.add(cilindro(4, 12, mat.metalOscuro, 6, 0, 0, 'x'));          // brazo
  const bola = new THREE.Mesh(new THREE.SphereGeometry(6, 24, 16), mat.metalOscuro);
  bola.position.set(12, 0, 0);
  luz.add(bola);

  luz.add(caja(W, H, D, 6, mat.cuerpo, x, 0, 0));                   // carcasa negra
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(W - 8, H - 8), mat.ledFrio);
  panel.position.set(x, 0, D / 2 + 0.2);                            // cara que ilumina
  luz.add(panel);

  // Atrás: pantallita y botones (como en tu foto)
  const oled = new THREE.Mesh(new THREE.PlaneGeometry(12, 26), mat.oled);
  oled.rotation.y = Math.PI;
  oled.position.set(x + 14, 24, -D / 2 - 0.2);
  luz.add(oled);
  [-6, 8, 22].forEach((dx) => luz.add(caja(8, 3, 2, 1, mat.metalOscuro, x + dx - 6, H / 2 - 10, -D / 2 - 0.6)));

  const foco = new THREE.Object3D();
  foco.position.set(x, 0, D / 2 + 1);
  luz.add(foco);
  return { luz, foco };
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

  // La manija se atornilla arriba de la jaula, con la barra hacia adelante
  const { manija, alto: altoManija } = crearManija(mat);
  const zManija = -22;                       // dónde queda la parte de atrás de la manija
  manija.position.set(X_PUENTE, yTecho, zManija);
  rig.add(manija);

  // El soporte va arriba de la barra, en la punta de adelante
  const { soporte, alto: altoSoporte } = crearSoporteMonitor(mat);
  const zSoporte = zManija + 135 - 22;
  soporte.position.set(X_PUENTE, yTecho + altoManija, zSoporte);
  rig.add(soporte);

  // El monitor va arriba del soporte, INCLINADO: 75° respecto del piso,
  // o sea, tirado 15° hacia atrás para que la pantalla mire un poco
  // hacia arriba, a tus ojos. Se gira desde su borde de abajo.
  const monitor = crearMonitor(mat, 0, texturaPantalla);
  monitor.position.set(X_PUENTE, yTecho + altoManija + altoSoporte, zSoporte);
  monitor.rotation.x = THREE.MathUtils.degToRad(90 - INCLINACION_MONITOR);
  rig.add(monitor);

  // Grip a tu derecha, pegado al costado cerrado de la jaula
  const grip = crearGrip(mat);
  grip.position.set(-59.5, 0, 0);
  rig.add(grip);

  // Luz a tu izquierda, enganchada al parante de adelante de la jaula
  const { luz, foco } = crearLuz(mat);
  luz.position.set(59.5, 0, 16);
  rig.add(luz);

  // Centrar: medimos la caja que ocupa todo y lo movemos al medio
  const medida = new THREE.Box3().setFromObject(rig);
  const centro = medida.getCenter(new THREE.Vector3());
  rig.children.forEach((hijo) => hijo.position.sub(centro));

  // De milímetros a "metros de escena": 1 unidad = 100 mm
  const contenedor = new THREE.Group();
  contenedor.add(rig);
  contenedor.scale.setScalar(0.01);

  const alto = (medida.max.y - medida.min.y) * 0.01;
  const centroLente = rig.getObjectByName('centroLente');
  return { rig: contenedor, alto, piso: -alto / 2, foco, centroLente };
}
