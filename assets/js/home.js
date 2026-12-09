/* ══════════════════════════════════════════════════════════════
   home.js — Hero del Home (pantalla completa)
   1. Cabecera transparente mientras está sobre el hero.
   2. Rotación: crean · recuerden · escriban, cada palabra con su caso.
   Sin JS el hero queda fijo en el primer caso y la cabecera, sólida.
   ══════════════════════════════════════════════════════════════ */
(function () {
  const hero = document.querySelector('.hm-hero');
  if (!hero) return;

  /* ── 1. Cabecera sobre el hero ── */
  const header = document.querySelector('.site-header');
  const centinela = hero.querySelector('.hm-sentinel');

  // El centinela va un alto de cabecera por encima del borde inferior del hero.
  function ajustarCentinela() {
    if (header) hero.style.setProperty('--hm-hdr', header.offsetHeight + 'px');
  }
  ajustarCentinela();
  addEventListener('resize', ajustarCentinela);

  if (centinela && 'IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => {
      const pasado = !e.isIntersecting && e.boundingClientRect.top < 0;
      document.body.classList.toggle('hdr-over-hero', !pasado);
    }, { threshold: 0 }).observe(centinela);
  }

  /* ── 2. Rotación de casos ── */
  const DWELL = 5600;            // ms por caso; también lo usa la barra de avance
  const SALIDA = 820;            // lo que tarda la palabra en salir por arriba
  hero.style.setProperty('--hm-dwell', DWELL + 'ms');

  const fondos = Array.from(hero.querySelectorAll('.hm-bg'));
  const palabras = Array.from(hero.querySelectorAll('.hm-rw b'));
  const fichas = Array.from(hero.querySelectorAll('.hm-cap'));
  const botones = Array.from(hero.querySelectorAll('.hm-wn'));
  const zona = hero.querySelector('.hm-zone');
  const pausa = hero.querySelector('.hm-pp');
  const N = palabras.length;
  if (N < 2 || fondos.length !== N || fichas.length !== N || botones.length !== N) return;

  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let i = 0, timer = null, resta = DWELL, inicio = 0;
  const frenos = new Set();      // cursor en la ficha, cursor en la imagen, botón de pausa
  const aparcadas = new Map();

  // El 2.º y 3.º fondo se piden después de la carga, para no competir con el primero.
  function cargarFondos() {
    fondos.forEach(f => {
      const img = f.querySelector('img[data-srcset]');
      if (img) { img.srcset = img.dataset.srcset; img.removeAttribute('data-srcset'); }
    });
  }
  if (document.readyState === 'complete') cargarFondos();
  else addEventListener('load', cargarFondos, { once: true });

  function mostrar(n) {
    const prev = i;
    i = (n + N) % N;
    [fondos, palabras, fichas, botones].forEach(lista =>
      lista.forEach((el, k) => el.classList.toggle('is-on', k === i)));
    if (zona) zona.href = fichas[i].getAttribute('href');
    if (prev === i) return;

    // La palabra que sale sube y desaparece. Al terminar vuelve a su sitio
    // de espera, abajo, de un salto y sin transición: si no, cruzaría la
    // línea a la vista.
    const sale = palabras[prev];
    clearTimeout(aparcadas.get(palabras[i]));
    palabras[i].classList.remove('is-out');
    sale.classList.add('is-out');
    clearTimeout(aparcadas.get(sale));
    aparcadas.set(sale, setTimeout(() => {
      if (sale.classList.contains('is-on')) return;
      sale.style.transition = 'none';
      sale.classList.remove('is-out');
      void sale.offsetWidth;
      sale.style.transition = '';
    }, SALIDA));

    // Reinicia la barra de avance del caso activo
    const barra = botones[i].querySelector('i');
    if (barra) { barra.style.animation = 'none'; void barra.offsetWidth; barra.style.animation = ''; }
  }

  function programar(ms) {
    clearTimeout(timer);
    resta = ms;
    inicio = performance.now();
    timer = setTimeout(() => { mostrar(i + 1); programar(DWELL); }, ms);
  }

  function frenar(motivo, on) {
    const antes = frenos.size > 0;
    if (on) frenos.add(motivo); else frenos.delete(motivo);
    const ahora = frenos.size > 0;
    hero.classList.toggle('is-hold', ahora || quieto);
    if (quieto || antes === ahora) return;
    if (ahora) { clearTimeout(timer); resta = Math.max(700, resta - (performance.now() - inicio)); }
    else programar(resta);
  }

  // Mirar un caso (ficha o imagen) lo saca a color y detiene la rotación
  function mirar(motivo, on) {
    frenar(motivo, on);
    hero.classList.toggle('is-peek', frenos.has('ficha') || frenos.has('zona'));
  }

  botones.forEach((b, k) => b.addEventListener('click', () => {
    mostrar(k);
    resta = DWELL;
    if (!frenos.size && !quieto) programar(DWELL);
  }));

  if (pausa) pausa.addEventListener('click', () => {
    const on = pausa.getAttribute('aria-pressed') !== 'true';
    pausa.setAttribute('aria-pressed', String(on));
    pausa.setAttribute('aria-label', on ? 'Reanudar la rotación' : 'Pausar la rotación');
    frenar('usuario', on);
  });

  const cajaFichas = hero.querySelector('.hm-caps');
  if (cajaFichas) {
    cajaFichas.addEventListener('pointerenter', () => mirar('ficha', true));
    cajaFichas.addEventListener('pointerleave', () => mirar('ficha', false));
    cajaFichas.addEventListener('focusin', () => mirar('ficha', true));
    cajaFichas.addEventListener('focusout', () => mirar('ficha', false));
  }
  if (zona) {
    zona.addEventListener('pointerenter', () => mirar('zona', true));
    zona.addEventListener('pointerleave', () => mirar('zona', false));
    zona.addEventListener('pointermove', e => {
      const r = zona.getBoundingClientRect();
      zona.style.setProperty('--hm-cx', Math.round(e.clientX - r.left) + 'px');
      zona.style.setProperty('--hm-cy', Math.round(e.clientY - r.top) + 'px');
    });
  }

  // Si la pestaña queda en segundo plano, la rotación espera
  document.addEventListener('visibilitychange', () => frenar('oculta', document.hidden));

  if (quieto) hero.classList.add('is-hold');
  else programar(DWELL);
})();
