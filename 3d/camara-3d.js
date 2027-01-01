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
import { crearRig } from './modelo-rig.js?v=10';

/* BRILLO general de la escena (como la exposición de una foto).
   Más alto = más claro. Si lo ves oscuro o quemado, cambiá solo este número. */
const BRILLO = 1.7;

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
renderer.toneMappingExposure = BRILLO;
contenedor.appendChild(renderer.domElement);

/* ---------- 2. Escena, cámara virtual y luces ---------- */
const escena = new THREE.Scene();

/* Estudio de foto de producto (invisible): un cuarto negro con tres
   "softboxes" blancos y una tira roja atrás. No se ve, pero es lo que
   reflejan el metal, el vidrio y el plástico: por eso aparecen esos
   brillos largos en los bordes y un reflejo rojo chiquito. El resto del
   cuarto es negro, así los negros quedan profundos. */
function crearEstudio() {
  const estudio = new THREE.Scene();
  estudio.add(new THREE.Mesh(new THREE.BoxGeometry(14, 10, 14),
    new THREE.MeshBasicMaterial({ color: 0x020202, side: THREE.BackSide })));
  const panel = (w, h, brillo, color, x, y, z) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(brillo), side: THREE.DoubleSide }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    estudio.add(m);
  };
  panel(5, 3, 8, 0xffffff, -1, 4.8, 2);      // softbox grande arriba, un poco adelante
  panel(1, 5, 5, 0xf4f6ff, -6, 0.5, 1.5);    // tira alta a la izquierda
  panel(1, 5, 2.5, 0xffffff, 5.5, 0.5, -3);  // tira de recorte atrás a la derecha
  panel(4, 0.6, 4, 0xE10600, 0, 1.2, -6.5);  // tira roja atrás: el acento rojo
  return estudio;
}
const pmrem = new THREE.PMREMGenerator(renderer);
escena.environment = pmrem.fromScene(crearEstudio(), 0.03).texture;
escena.environmentIntensity = 2.0;

// Cámara virtual: 30° de ángulo, como un tele corto (deforma poco)
const camara = new THREE.PerspectiveCamera(30, 1, 0.1, 100);

// Luz principal blanca, arriba y adelante a la izquierda
const luzPrincipal = new THREE.DirectionalLight(0xfff4ea, 7);
luzPrincipal.position.set(-3, 4, 4);
escena.add(luzPrincipal);

// Contraluz roja desde atrás: dibuja el borde del rig sobre el negro
const contraluz = new THREE.DirectionalLight(0xE10600, 3);
contraluz.position.set(3, 2, -4);
escena.add(contraluz);

// Relleno suave del otro lado, para que se lean las formas en la sombra
const relleno = new THREE.DirectionalLight(0xb8c4d6, 1.8);
relleno.position.set(4, 0.5, 2);
escena.add(relleno);

// Luz de ambiente muy suave (de arriba un poco más clara que de abajo),
// para que ninguna parte del rig quede negro puro
escena.add(new THREE.HemisphereLight(0xdfe4ee, 0x0b0b0b, 0.9));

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
const { rig, piso, foco, centroLente } = crearRig({ texturaPantalla });
escena.add(rig);
rig.updateMatrixWorld(true);

// El centro del giro: el centro del lente de la ZV-1
const objetivo = centroLente.getWorldPosition(new THREE.Vector3());
const medidaRig = new THREE.Box3().setFromObject(rig);

/* La luz W140 prendida: una luz de verdad apenas delante del panel, blanca
   fría. Ilumina las partes del rig que tiene cerca y el piso de adelante. */
const posLuz = foco.getWorldPosition(new THREE.Vector3());
const luzLed = new THREE.PointLight(0xE3ECFF, 2.2, 4, 2);
luzLed.position.copy(posLuz).add(new THREE.Vector3(0, 0, 0.12));
escena.add(luzLed);

// Mancha de luz fría en el piso, delante del panel (un degradé, no cuesta nada)
const lienzoLuz = document.createElement('canvas');
lienzoLuz.width = lienzoLuz.height = 256;
const cl = lienzoLuz.getContext('2d');
const gl = cl.createRadialGradient(128, 128, 0, 128, 128, 128);
gl.addColorStop(0, 'rgba(225,235,255,0.22)');
gl.addColorStop(1, 'rgba(225,235,255,0)');
cl.fillStyle = gl;
cl.fillRect(0, 0, 256, 256);
const manchaLuz = new THREE.Mesh(
  new THREE.PlaneGeometry(1.6, 2.4),
  new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(lienzoLuz), transparent: true,
    depthWrite: false, blending: THREE.AdditiveBlending })
);
manchaLuz.rotation.x = -Math.PI / 2;
manchaLuz.position.set(posLuz.x, piso + 0.001, posLuz.z + 1.1);
escena.add(manchaLuz);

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
  new THREE.PlaneGeometry(4.4, 4.4),
  new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(lienzoSombra), transparent: true, depthWrite: false })
);
sombra.rotation.x = -Math.PI / 2;
sombra.position.set(objetivo.x, piso - 0.01, objetivo.z);   // centrada bajo el lente
escena.add(sombra);

/* ---------- 5. Girar con el dedo o el mouse ----------
   OrbitControls mueve la cámara alrededor del rig cuando arrastrás.
   - enablePan: false → no se puede correr de lugar, solo girar.
   - Zoom con la ruedita o pellizcando, con un mínimo y un máximo.
   - Se gira para los costados y también de arriba hacia abajo, con un
     tope para que no quede dado vuelta.
   - autoRotate: gira solo. Cuando lo tocás se frena y a los 3 segundos
     de soltarlo vuelve a girar. */
const controles = new OrbitControls(camara, renderer.domElement);
controles.target.copy(objetivo);     // gira alrededor del lente
controles.enableDamping = true;      // frena suave, como con inercia
controles.dampingFactor = 0.07;
controles.rotateSpeed = 0.85;        // un poco más suave con el dedo
controles.zoomSpeed = 0.9;
controles.enablePan = false;
controles.minDistance = 1.2;    // se puede acercar bastante al lente
controles.maxDistance = 14;
controles.minPolarAngle = 0.08;             // casi desde arriba
controles.maxPolarAngle = Math.PI * 0.86;   // y un poco desde abajo, sin darse vuelta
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
   Como todo gira alrededor del lente (y no del medio del rig), medimos
   hasta dónde llega el rig desde el lente: para arriba/abajo y para los
   costados en cualquier giro. Con eso calculamos a qué distancia poner
   la cámara para que entre entero. En el celular parado la pantalla es
   angosta, así que la cámara se aleja más. */
const esquinas = [];
[medidaRig.min.x, medidaRig.max.x].forEach((x) => [medidaRig.min.z, medidaRig.max.z]
  .forEach((z) => esquinas.push(Math.hypot(x - objetivo.x, z - objetivo.z))));
const arribaDelLente = medidaRig.max.y - objetivo.y;   // del lente al monitor
const abajoDelLente = objetivo.y - medidaRig.min.y;    // del lente al piso
const anchoDesdeLente = Math.max(...esquinas) * 0.85;   // las esquinas de la caja casi nunca se ven

function ajustarTamanio() {
  const w = contenedor.clientWidth, h = contenedor.clientHeight;
  renderer.setSize(w, h);
  camara.aspect = w / h;
  const tan = Math.tan(THREE.MathUtils.degToRad(camara.fov / 2));
  const necesario = Math.max((arribaDelLente + abajoDelLente) * 1.15, 2 * anchoDesdeLente / camara.aspect * 1.08);
  const distancia = necesario / (2 * tan);
  controles.maxDistance = Math.max(14, distancia * 1.3);
  if (!ajustarTamanio.listo) {
    camara.position.set(-0.55, 0.32, 0.78).normalize().multiplyScalar(distancia).add(objetivo);
    ajustarTamanio.listo = true;
  }
  // El lente está abajo en el rig (arriba queda el monitor). Para que el rig
  // se vea entero y centrado, corremos el "encuadre" hacia abajo: el lente
  // queda más abajo en la pantalla, pero todo sigue girando alrededor de él.
  const corrimiento = ((arribaDelLente - abajoDelLente) / 2) / necesario * h;
  camara.setViewOffset(w, h, 0, -corrimiento, w, h);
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
