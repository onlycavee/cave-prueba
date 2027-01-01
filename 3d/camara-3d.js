/*
  CAVE · escena 3D
  ================
  Este archivo pone el rig (que se arma en modelo-rig.js) en pantalla:
  1. Crea el "renderer", que dibuja el 3D dentro de la página.
  2. Pone la cámara virtual, las luces y una sombra suave abajo.
  3. Prende la pantalla del monitor con el logo Only Cave.
  4. Deja girar el rig con el dedo o el mouse, y si nadie lo toca
     gira solo, despacito.

  Three.js es la librería que hace el 3D. Se baja de internet (CDN):
  la dirección está en el "importmap" de index.html.
*/
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { crearRig } from './modelo-rig.js?v=1';

const contenedor = document.getElementById('escena');
const aviso = document.getElementById('aviso');

/* ---------- 1. Renderer ----------
   alpha: true deja el fondo transparente, así se ve el degradé del CSS.
   La resolución se limita a 2x: en celulares con pantallas 3x se veía
   igual y gastaba mucha más batería. */
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
} catch (e) {
  aviso.textContent = 'Tu navegador no puede mostrar 3D.';
  throw e;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;   // luces más de "cine"
renderer.toneMappingExposure = 1.0;
contenedor.appendChild(renderer.domElement);

/* ---------- 2. Escena, cámara virtual y luces ---------- */
const escena = new THREE.Scene();

// Un "cuarto" invisible que solo sirve para que los metales reflejen algo
const pmrem = new THREE.PMREMGenerator(renderer);
escena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
escena.environmentIntensity = 0.45;

// Cámara virtual: 30° de ángulo, como un tele corto (deforma poco)
const camara = new THREE.PerspectiveCamera(30, 1, 0.1, 100);

// Luz principal blanca, arriba y adelante a la izquierda
const luzPrincipal = new THREE.DirectionalLight(0xfff4ea, 2.4);
luzPrincipal.position.set(-3, 4, 4);
escena.add(luzPrincipal);

// Contraluz roja desde atrás: dibuja el borde del rig sobre el negro
const contraluz = new THREE.DirectionalLight(0xE10600, 3.2);
contraluz.position.set(3, 2, -4);
escena.add(contraluz);

// Relleno muy suave del otro lado, para que las sombras no sean negro puro
const relleno = new THREE.DirectionalLight(0xb8c4d6, 0.5);
relleno.position.set(4, 0.5, 2);
escena.add(relleno);

/* ---------- 3. Pantalla del monitor con el logo ----------
   Dibujamos el logo en un lienzo (canvas) y ese dibujo se usa como
   imagen de la pantalla. */
const lienzo = document.createElement('canvas');
lienzo.width = 1024; lienzo.height = 640;     // 16:10, como el F759
const texturaPantalla = new THREE.CanvasTexture(lienzo);
texturaPantalla.colorSpace = THREE.SRGBColorSpace;

function fondoPantalla(ctx) {
  const g = ctx.createRadialGradient(512, 300, 40, 512, 320, 620);
  g.addColorStop(0, '#2a2a2a');
  g.addColorStop(1, '#050505');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 640);
}
fondoPantalla(lienzo.getContext('2d'));

// Los SVG del logo no traen ancho y alto, y algunos navegadores (Safari)
// los dibujan mal sin eso. Se los agregamos antes de usarlos.
async function cargarSVG(url) {
  const texto = await (await fetch(url)).text();
  const conMedidas = texto.replace('<svg ', '<svg width="425" height="306" ');
  const img = new Image();
  img.src = URL.createObjectURL(new Blob([conMedidas], { type: 'image/svg+xml' }));
  await img.decode();
  return img;
}

Promise.all([cargarSVG('../img/only.svg'), cargarSVG('../img/cave-neon.svg')])
  .then(([only, cave]) => {
    const ctx = lienzo.getContext('2d');
    fondoPantalla(ctx);
    const w = 560, h = w * 306 / 425, x = (1024 - w) / 2, y = (640 - h) / 2;
    ctx.drawImage(only, x, y, w, h);
    ctx.shadowColor = '#E10600';       // el brillo del neón
    ctx.shadowBlur = 28;
    ctx.drawImage(cave, x, y, w, h);
    ctx.shadowBlur = 10;
    ctx.drawImage(cave, x, y, w, h);
    texturaPantalla.needsUpdate = true;
  })
  .catch(() => { /* si falla, la pantalla queda con el degradé */ });

/* ---------- 4. El rig y su sombra ---------- */
const { rig, piso } = crearRig({ texturaPantalla });
escena.add(rig);

// Sombra: un círculo difuminado abajo (mucho más liviano que sombras reales)
const lienzoSombra = document.createElement('canvas');
lienzoSombra.width = lienzoSombra.height = 256;
const cs = lienzoSombra.getContext('2d');
const gs = cs.createRadialGradient(128, 128, 0, 128, 128, 128);
gs.addColorStop(0, 'rgba(0,0,0,0.75)');
gs.addColorStop(1, 'rgba(0,0,0,0)');
cs.fillStyle = gs;
cs.fillRect(0, 0, 256, 256);
const sombra = new THREE.Mesh(
  new THREE.PlaneGeometry(3.2, 2.4),
  new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(lienzoSombra), transparent: true, depthWrite: false })
);
sombra.rotation.x = -Math.PI / 2;
sombra.position.y = piso - 0.01;
escena.add(sombra);

/* ---------- 5. Girar con el dedo o el mouse ----------
   OrbitControls mueve la cámara alrededor del rig cuando arrastrás.
   - enablePan: false → no se puede correr de lugar, solo girar.
   - Zoom con la ruedita o pellizcando, con un mínimo y un máximo.
   - No deja mirar desde abajo del piso.
   - autoRotate: gira solo. Cuando lo tocás se frena y a los 3 segundos
     de soltarlo vuelve a girar. */
const controles = new OrbitControls(camara, renderer.domElement);
controles.enableDamping = true;      // frena suave, como con inercia
controles.dampingFactor = 0.08;
controles.enablePan = false;
controles.minDistance = 3.5;
controles.maxDistance = 12;
controles.minPolarAngle = 0.25;
controles.maxPolarAngle = Math.PI * 0.58;
controles.autoRotate = true;
controles.autoRotateSpeed = 1.4;

let pausa;
controles.addEventListener('start', () => {
  controles.autoRotate = false;
  clearTimeout(pausa);
  document.body.classList.add('tocado');   // esconde el "Arrastrá para girar"
});
controles.addEventListener('end', () => {
  clearTimeout(pausa);
  pausa = setTimeout(() => { controles.autoRotate = true; }, 3000);
});

// Si la persona pidió menos movimiento en su teléfono, no gira solo
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  controles.autoRotate = false;
}

/* ---------- 6. Tamaño de pantalla ----------
   Calcula a qué distancia poner la cámara para que el rig entre entero
   (3 de alto y 2,3 de ancho, contando que gira). En el celular parado
   la pantalla es angosta, así que la cámara se aleja más. */
function ajustarTamanio() {
  const w = contenedor.clientWidth, h = contenedor.clientHeight;
  renderer.setSize(w, h);
  camara.aspect = w / h;
  const tan = Math.tan(THREE.MathUtils.degToRad(camara.fov / 2));
  const distancia = Math.max(3.0, 2.3 / camara.aspect) / (2 * tan);
  if (!ajustarTamanio.listo) {
    camara.position.set(-0.55, 0.32, 0.78).normalize().multiplyScalar(distancia);
    ajustarTamanio.listo = true;
  }
  camara.updateProjectionMatrix();
}
window.addEventListener('resize', ajustarTamanio);
ajustarTamanio();

/* ---------- 7. Dibujar ~60 veces por segundo ---------- */
renderer.setAnimationLoop(() => {
  controles.update();
  renderer.render(escena, camara);
});

document.body.classList.add('listo');   // aparece con un fundido (ver CSS)
aviso.textContent = 'Arrastrá para girar';
