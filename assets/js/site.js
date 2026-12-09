/* ═══════════════════════════════════════════════════════
   site.js — Nozoe Studio Web 2026

   JavaScript común externalizado del sitio. Refactorizado
   en Fase 1 del cierre del proyecto.

   Reglas:
   - Vanilla JS, sin dependencias externas
   - IIFE o módulos ES6 según el caso
   - Sin frameworks, sin librerías
   ═══════════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {
  /* Menú hamburguesa */
  const navHam = document.getElementById('nav-ham');
  const navMenu = document.querySelector('.nav-links');
  if (navHam && navMenu) {
    navHam.addEventListener('click', () => navMenu.classList.toggle('open'));
  }
});

/* ── Scroll-reveal ── */
document.addEventListener('DOMContentLoaded', function() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.anim').forEach(el => observer.observe(el));
});

/* ── Dinamismo moderno (rama feature) ── */

/* Count-up: anima números con [data-count-to] al entrar en viewport */
(function(){
  var els = document.querySelectorAll('[data-count-to]');
  if (!els.length) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function animate(el){
    var to = parseFloat(el.dataset.countTo);
    var prefix = el.dataset.countPrefix || '';
    var suffix = el.dataset.countSuffix || '';
    if (reduce){ el.textContent = prefix + to + suffix; return; }
    var dur = 1200, start = null;
    function step(ts){
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3); // easeOutCubic
      el.textContent = prefix + Math.round(to * eased) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if (e.isIntersecting){ animate(e.target); io.unobserve(e.target); }
    });
  }, { threshold: 0.6 });
  els.forEach(function(el){ io.observe(el); });
})();

/* Demo del editor conversacional (tarjeta "Web Profesional" del home) */
(function(){
  var chat = document.getElementById('wp-feature-chat');
  if (!chat) return;
  var msgs = [
    { who: 'user', html: '¿Pueden cambiar mi horario a lun–sáb, 9am a 7pm?' },
    { who: 'bot',  html: 'Listo. Actualizado en Contacto. <span class="wp-feature-ok">Publicado ✓</span>' },
    { who: 'user', html: 'Les mando la foto nueva para la portada' },
    { who: 'bot',  html: 'Hecho, ya se ve en la portada. <span class="wp-feature-ok">Publicado ✓</span>' }
  ];
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function bubble(m){
    var d = document.createElement('div');
    d.className = 'wp-feature-msg wp-feature-msg--' + m.who;
    d.innerHTML = m.html;
    return d;
  }

  if (reduce) { msgs.forEach(function(m){ chat.appendChild(bubble(m)); }); return; }

  var typing = document.createElement('div');
  typing.className = 'wp-feature-typing';
  typing.innerHTML = '<i></i><i></i><i></i>';
  chat.appendChild(typing);

  var i = 0;
  function step(){
    if (i >= msgs.length){
      setTimeout(function(){
        chat.querySelectorAll('.wp-feature-msg').forEach(function(n){ n.remove(); });
        i = 0; setTimeout(step, 600);
      }, 4200);
      return;
    }
    var m = msgs[i++];
    if (m.who === 'bot'){
      typing.classList.add('on');
      setTimeout(function(){
        typing.classList.remove('on');
        chat.insertBefore(bubble(m), typing);
        setTimeout(step, 1500);
      }, 1100);
    } else {
      chat.insertBefore(bubble(m), typing);
      setTimeout(step, 1300);
    }
  }
  var seen = false;
  var chatIo = new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if (e.isIntersecting && !seen){ seen = true; setTimeout(step, 400); chatIo.disconnect(); }
    });
  }, { threshold: 0.35 });
  chatIo.observe(chat);
})();

/* Botones magnéticos: el CTA sigue sutilmente el cursor (solo desktop) */
(function(){
  if (!window.matchMedia('(pointer: fine)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var STRENGTH = 0.2;
  document.querySelectorAll('.btn-ember, .btn-ink').forEach(function(btn){
    btn.addEventListener('mousemove', function(e){
      var r = btn.getBoundingClientRect();
      var x = (e.clientX - r.left - r.width / 2) * STRENGTH;
      var y = (e.clientY - r.top - r.height / 2) * STRENGTH;
      btn.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    });
    btn.addEventListener('mouseleave', function(){ btn.style.transform = ''; });
  });
})();

/* ── Caja de luz de piezas ──
   Compartida por el home y trabajo.html: se engancha a cualquier .proj-card
   que tenga un .proj-thumb con imagen. Las tarjetas con data-caso navegan a
   su caso de estudio en vez de abrir el modal, y las que declaran data-full
   amplían esa versión en vez de la miniatura. Con data-modal-link la pieza sí
   abre el modal y además muestra un enlace a su caso en la descripción. */
document.addEventListener('DOMContentLoaded', function() {
  const cards = document.querySelectorAll('.proj-card');

  const modal      = document.getElementById('proj-modal');
  const modalClose = document.getElementById('modal-close');
  const modalSlot  = document.getElementById('modal-thumb-slot');
  const modalLabel = document.getElementById('modal-label');
  const modalYear  = document.getElementById('modal-year');
  const modalLink  = document.getElementById('modal-link');

  function closeModal() {
    if (!modal) return;
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }

  if (modal) {
    cards.forEach(card => {
      card.addEventListener('click', e => {
        e.preventDefault();
        // Tiles con caso de estudio propio → navegar al caso en vez del modal
        if (card.dataset.caso) { window.location.href = card.dataset.caso; return; }
        const thumbImg = card.querySelector('.proj-thumb img');
        if (!thumbImg) return;

        // data-full apunta a la versión grande; si no hay, sirve la miniatura
        const src = card.dataset.full || thumbImg.getAttribute('src');
        const alt = thumbImg.getAttribute('alt') || '';
        const name = card.querySelector('.proj-name');
        const tags = card.querySelector('.proj-tags');

        if (modalSlot && src) {
          modalSlot.innerHTML = '';
          const img = document.createElement('img');
          img.src = src;
          img.alt = alt;
          // Nunca ampliar por encima de la resolución nativa: si el original
          // es menor que el hueco disponible, se muestra más pequeño pero nítido.
          // El tope de 100% se repite aquí porque el estilo en línea gana al de
          // la hoja: sin él, una pieza vertical en móvil se sale del modal.
          img.addEventListener('load', function() {
            if (img.naturalWidth) img.style.maxWidth = 'min(100%, ' + img.naturalWidth + 'px)';
          });
          // el resto de estilos vive en CSS (.modal-inner img)
          modalSlot.appendChild(img);
        }
        if (modalLabel) modalLabel.textContent = name ? name.textContent : '';
        if (modalYear)  modalYear.textContent  = tags ? tags.textContent : '';

        // Enlace opcional al caso de estudio de la pieza ampliada
        if (modalLink) {
          const href = card.dataset.modalLink;
          if (href) {
            modalLink.href = href;
            modalLink.textContent = card.dataset.modalLinkText || 'Ver el caso';
            modalLink.hidden = false;
          } else {
            modalLink.hidden = true;
            modalLink.removeAttribute('href');
          }
        }

        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
      });
    });

    if (modalClose) modalClose.addEventListener('click', closeModal);
    modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
  }

});

/* ── Caso destacado del home: reel de fondo ──
   · El home cuida mucho su peso: el póster se pide cuando la sección
     se acerca, y el video (preload="none") solo al reproducirse.
   · Se reproduce en pantalla y se pausa al salir, sin sonido.
   · Con "reducir movimiento" o ahorro de datos queda el póster. */
document.addEventListener('DOMContentLoaded', function() {
  const video = document.querySelector('.caso-feature-video');
  if (!video) return;

  const poster = window.matchMedia('(max-width: 767px)').matches
    ? video.dataset.posterSm : video.dataset.poster;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    || (navigator.connection && navigator.connection.saveData);

  if (!('IntersectionObserver' in window)) {
    video.poster = poster;
    return;
  }

  const near = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) {
      video.poster = poster;
      near.disconnect();
    }
  }, { rootMargin: '300px 0px' });
  near.observe(video);

  if (still) return;
  new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const p = video.play();
        if (p && p.catch) p.catch(() => {});
      } else {
        video.pause();
      }
    });
  }, { threshold: 0.15 }).observe(video);
});

/* Analítica: cuenta los clics a WhatsApp y al correo en GA4. Los enlaces
   del diagnóstico se registran aparte para medir esa puerta de entrada.
   Los envíos de formularios se miden en contacto.html y cuestionario.html. */
(function(){
  document.addEventListener('click', function(e){
    var a = e.target.closest ? e.target.closest('a[href*="wa.me/"], a[href^="mailto:"]') : null;
    if (!a || typeof window.gtag !== 'function') return;
    var href = a.getAttribute('href');
    var evento = /^mailto:/i.test(href) ? 'clic_email'
      : (/diagn%C3%B3stico|diagnóstico/i.test(href) ? 'clic_diagnostico' : 'clic_whatsapp');
    window.gtag('event', evento, {
      ubicacion: location.pathname,
      texto: (a.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60)
    });
  });
})();
