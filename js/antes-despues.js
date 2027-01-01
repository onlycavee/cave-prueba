/*
  CAVE · antes / después
  ======================
  Arma la sección de comparaciones del inicio:
  - arriba, pestañas para elegir el tipo (Color grading, VFX, Original / final)
  - abajo, las dos imágenes una encima de la otra y una línea que se arrastra
    con el mouse o el dedo: a la izquierda se ve el ANTES, a la derecha el DESPUÉS
  - también se mueve con las flechas del teclado (accesibilidad)
  Los datos salen de la lista ANTES_DESPUES en js/datos.js.
*/

(function () {
  const caja = document.getElementById('ba');
  const tabs = document.getElementById('ba-tabs');
  const leyenda = document.getElementById('ba-caption');
  if (!caja || !ANTES_DESPUES.length) return;

  let elegido = 0;   // qué comparación se muestra
  let pos = 50;      // dónde se ve la línea ahora, en % del ancho
  let destino = 50;  // adónde tiene que ir la línea
  let animando = false;
  const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --- Arma la caja con las dos imágenes, la línea y el control ---
  caja.innerHTML = `
    <img class="ba-img ba-antes" alt="" decoding="async">
    <img class="ba-img ba-despues" alt="" decoding="async">
    <span class="ba-tag ba-tag-antes" data-i18n="ba.before">Antes</span>
    <span class="ba-tag ba-tag-despues" data-i18n="ba.after">Después</span>
    <span class="ba-line" aria-hidden="true"><span class="ba-knob"></span></span>
    <span class="ba-ejemplo" data-i18n="ex.tag">Ejemplo</span>
    <input class="ba-range" type="range" min="0" max="100" value="50" aria-label="Comparar antes y después" data-i18n-aria="ba.aria">
  `;
  const antes = caja.querySelector('.ba-antes');
  const despues = caja.querySelector('.ba-despues');
  const rango = caja.querySelector('.ba-range');
  const marcaEjemplo = caja.querySelector('.ba-ejemplo');

  // Dibuja la línea en "pos": el "después" se recorta desde la izquierda hasta ahí
  function dibujar() {
    caja.style.setProperty('--pos', pos + '%');
  }

  // Movimiento suave: en vez de saltar, la línea se acerca al destino un poco
  // en cada cuadro (unas 60 veces por segundo), como si tuviera inercia.
  function paso() {
    const falta = destino - pos;
    if (Math.abs(falta) < 0.05) {       // ya llegó
      pos = destino; dibujar(); animando = false; return;
    }
    pos += falta * 0.2;                 // 0.2 = qué tan rápido la sigue (más alto = más rápido)
    dibujar();
    requestAnimationFrame(paso);
  }

  function mover(p) {
    destino = Math.max(0, Math.min(100, p));
    rango.value = Math.round(destino);
    if (sinMovimiento) { pos = destino; dibujar(); return; }
    if (!animando) { animando = true; requestAnimationFrame(paso); }
  }

  // Muestra una comparación
  function mostrar(k) {
    elegido = k;
    const par = ANTES_DESPUES[k];
    antes.src = par.antes || 'img/ejemplos/antes.svg';
    despues.src = par.despues || 'img/ejemplos/despues.svg';
    marcaEjemplo.hidden = !par.ejemplo;
    leyenda.textContent = par.title;
    tabs.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-selected', i === k ? 'true' : 'false'));
    mover(50);
  }

  // Pestañas (una por cada comparación cargada)
  function armarPestanas() {
    tabs.innerHTML = '';
    ANTES_DESPUES.forEach((par, k) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.textContent = i18n.t('ba.type.' + par.type);
      b.addEventListener('click', () => mostrar(k));
      tabs.appendChild(b);
    });
    tabs.hidden = ANTES_DESPUES.length < 2;
  }

  // Arrastrar con mouse o dedo. "touch-action: pan-y" en el CSS deja
  // scrollear la página para arriba y abajo sin trabar el deslizador.
  let arrastrando = false;
  let medidas = null;   // tamaño de la caja, se mide una vez al empezar a arrastrar
  const desdeEvento = (e) => {
    mover(((e.clientX - medidas.left) / medidas.width) * 100);
  };
  caja.addEventListener('pointerdown', (e) => {
    arrastrando = true;
    medidas = caja.getBoundingClientRect();
    caja.setPointerCapture(e.pointerId);
    caja.classList.add('is-dragging');
    desdeEvento(e);
  });
  caja.addEventListener('pointermove', (e) => { if (arrastrando) desdeEvento(e); });
  const soltar = () => { arrastrando = false; caja.classList.remove('is-dragging'); };
  caja.addEventListener('pointerup', soltar);
  caja.addEventListener('pointercancel', soltar);

  // Teclado: el control invisible recibe las flechas
  rango.addEventListener('input', () => mover(Number(rango.value)));

  armarPestanas();
  mostrar(0);
  i18n.onChange(() => { armarPestanas(); mostrar(elegido); });
})();
