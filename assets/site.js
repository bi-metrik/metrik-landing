/* MéTRIK: script compartido de la portada y /clarity.
   El contenido se lee sin este archivo; aqui solo viven las animaciones y el plegado de las preguntas. */
(function () {
  var nav = document.getElementById('nav');
  if (nav) {
    var onScroll = function () { nav.classList.toggle('scrolled', window.scrollY > 80); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* Entrada de los bloques */
  var fades = document.querySelectorAll('.fade-up');
  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    fades.forEach(function (el) { observer.observe(el); });
  } else {
    fades.forEach(function (el) { el.classList.add('visible'); });
  }

  /* Preguntas frecuentes: el HTML las trae abiertas (se leen sin JavaScript); aqui se pliegan */
  document.querySelectorAll('.faq details').forEach(function (d) { d.removeAttribute('open'); });

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* HERO BEAM: el wordmark se anima en menos de 1,2 s y no retiene nada */
  (function () {
    var chars = document.querySelectorAll('.hero-ch');
    var trail = document.getElementById('hero-trail');
    var orb = document.getElementById('hero-orb');
    var tail = document.getElementById('hero-tail');
    var cone = document.getElementById('hero-cone');
    var glow = document.getElementById('hero-glow');
    if (!chars.length || !trail || reduce) return;

    var beamStarted = false, beamFinished = false, beamProgress = 0, startTime = null;

    function update() {
      chars.forEach(function (s) {
        var at = parseFloat(s.dataset.at), reveal = beamProgress - 0.02, op = 0;
        if (reveal >= at + 0.10) op = 1;
        else if (reveal >= at - 0.03) op = Math.max(0, (reveal - (at - 0.03)) / 0.13);
        s.style.opacity = op;
        s.classList.toggle('lit', beamStarted && !beamFinished && Math.abs(beamProgress - at - 0.05) < 0.09);
      });
      var pct = beamProgress * 100;
      trail.style.width = Math.min(pct, 100) + '%';
      orb.style.left = pct + '%';
      tail.style.left = Math.max(0, pct - 14) + '%';
      tail.style.width = Math.min(pct, 14) + '%';
      cone.style.left = pct + '%';
    }

    function tick(now) {
      if (!startTime) startTime = now;
      var raw = Math.min((now - startTime) / 800, 1);
      beamProgress = 1 - Math.pow(1 - raw, 2.6);
      update();
      if (raw < 1) requestAnimationFrame(tick);
      else { beamFinished = true; update(); }
    }

    /* Arranca cuando la fuente ya llego: si el cambio de fuente cae a mitad del haz, el brillo
       de las letras multiplica el desplazamiento de layout. */
    function start() {
      if (beamStarted) return;
      beamStarted = true;
      orb.style.opacity = 1; tail.style.opacity = 1; cone.style.opacity = 1;
      requestAnimationFrame(tick);
      setTimeout(function () { glow.classList.add('on'); orb.style.opacity = 0; tail.style.opacity = 0; cone.style.opacity = 0; }, 800);
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(start);
    setTimeout(start, 1500);
  })();

  /* LOCKUP BEAM: se anima cuando el bloque entra en pantalla */
  (function () {
    if (reduce) return;
    var K_REVEALED = 0.60;

    function animateLockup(wrapper) {
      if (wrapper.dataset.lockupDone) return;
      wrapper.dataset.lockupDone = '1';

      var chars = wrapper.querySelectorAll('.lockup-ch');
      var trail = wrapper.querySelector('.lockup-beam-trail');
      var orb = wrapper.querySelector('.lockup-beam-orb');
      var tail = wrapper.querySelector('.lockup-beam-tail');
      var cone = wrapper.querySelector('.lockup-beam-cone');
      var glow = wrapper.querySelector('.lockup-beam-glow');
      var destello = wrapper.querySelector('.lockup-destello');
      var ring = wrapper.querySelector('.lockup-destello-ring');
      var prodText = wrapper.querySelector('.lockup-prod-text');

      var beamStarted = false, beamFinished = false, beamProgress = 0;
      var startTime = null, prodTriggered = false;

      function update() {
        chars.forEach(function (s) {
          var at = parseFloat(s.dataset.at), reveal = beamProgress - 0.02, op = 0.04;
          if (reveal >= at + 0.07) op = 1;
          else if (reveal >= at - 0.02) op = Math.max(0.04, (reveal - (at - 0.02)) / 0.09);
          s.style.opacity = op;
          s.classList.toggle('lit', beamStarted && !beamFinished && Math.abs(beamProgress - at - 0.04) < 0.07);
        });
        var pct = beamProgress * 100;
        trail.style.width = Math.min(pct, 100) + '%';
        orb.style.left = pct + '%';
        tail.style.left = Math.max(0, pct - 14) + '%';
        tail.style.width = Math.min(pct, 14) + '%';
        cone.style.left = pct + '%';
      }

      function tick(now) {
        if (!startTime) startTime = now;
        var raw = Math.min((now - startTime) / 2200, 1);
        beamProgress = 1 - Math.pow(1 - raw, 2.6);

        if (!prodTriggered && beamProgress >= K_REVEALED) {
          prodTriggered = true;
          destello.classList.add('fire');
          ring.classList.add('fire');
          prodText.style.opacity = '1';
          prodText.style.color = '#0E5C43';
          prodText.style.textShadow = '0 0 25px rgba(14,92,67,0.5), 0 0 50px rgba(14,92,67,0.2)';
          prodText.style.transition = 'opacity 0.1s ease, color 0.1s ease, text-shadow 0.3s ease';
        }

        update();
        if (raw < 1) requestAnimationFrame(tick);
        else { beamFinished = true; update(); }
      }

      setTimeout(function () {
        beamStarted = true;
        orb.style.opacity = 1; tail.style.opacity = 1; cone.style.opacity = 1;
        requestAnimationFrame(tick);
      }, 200);

      setTimeout(function () {
        prodText.style.transition = 'color 1s cubic-bezier(0.4,0,0.2,1), text-shadow 1s cubic-bezier(0.4,0,0.2,1)';
        prodText.style.color = '#191713';
        prodText.style.textShadow = '0 0 0 transparent';
      }, 2000);

      setTimeout(function () { glow.classList.add('on'); }, 2400);
      setTimeout(function () { orb.style.opacity = 0; tail.style.opacity = 0; cone.style.opacity = 0; }, 2500);
    }

    var lockups = document.querySelectorAll('[data-lockup-beam]');
    if ('IntersectionObserver' in window) {
      var obs = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { animateLockup(e.target); obs.unobserve(e.target); }
        });
      }, { threshold: 0.5 });
      lockups.forEach(function (el) { obs.observe(el); });
    } else {
      lockups.forEach(function (el) { animateLockup(el); });
    }
  })();
})();
