(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ----------------------------------------------------------
     THEME MODULE
     NOTE: localStorage isn't available in this sandboxed preview,
     so theme choice persists for this session only. Uncomment the
     marked lines once this is hosted on your own domain.
     ---------------------------------------------------------- */
  var ThemeModule = (function () {
    var themeState = { current: document.documentElement.getAttribute('data-theme') || 'light' };

    function apply(theme) {
      themeState.current = theme;
      document.documentElement.setAttribute('data-theme', theme);
      // localStorage.setItem('theme', theme); // enable on a real domain
    }

    function init() {
      // var saved = localStorage.getItem('theme'); if (saved) apply(saved); // enable on a real domain
      var toggle = document.getElementById('themeToggle');
      var wipe = document.getElementById('themeWipe');

      toggle.addEventListener('click', function () {
        var rect = toggle.getBoundingClientRect();
        wipe.style.setProperty('--wipe-x', (rect.left + rect.width / 2) + 'px');
        wipe.style.setProperty('--wipe-y', (rect.top + rect.height / 2) + 'px');
        var next = themeState.current === 'dark' ? 'light' : 'dark';

        if (reduceMotion) { apply(next); return; }

        wipe.classList.add('is-active');
        setTimeout(function () { apply(next); }, 150);
        setTimeout(function () { wipe.classList.remove('is-active'); }, 650);
      });
    }
    return { init: init };
  })();

  /* ----------------------------------------------------------
     LOADER MODULE
     ---------------------------------------------------------- */
  var LoaderModule = (function () {
    function init() {
      var loader = document.getElementById('loader');
      window.setTimeout(function () { loader.classList.add('is-hidden'); }, reduceMotion ? 200 : 1400);
    }
    return { init: init };
  })();

  /* ----------------------------------------------------------
     SCROLL PROGRESS + SIDE NAV ACTIVE STATE
     ---------------------------------------------------------- */
  var NavModule = (function () {
    var sections = [], dots = [], progressBar;

    function onScroll() {
      var doc = document.documentElement;
      var max = doc.scrollHeight - doc.clientHeight;
      progressBar.style.width = (max > 0 ? (doc.scrollTop / max) * 100 : 0) + '%';
    }

    function setupObserver() {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            dots.forEach(function (dot) { dot.removeAttribute('aria-current'); });
            var match = dots.filter(function (d) { return d.dataset.navTarget === entry.target.id; })[0];
            if (match) match.setAttribute('aria-current', 'true');
          }
        });
      }, { rootMargin: '-45% 0px -45% 0px' });
      sections.forEach(function (s) { observer.observe(s); });
    }

    function setupClicks() {
      dots.forEach(function (dot) {
        dot.addEventListener('click', function () {
          var target = document.getElementById(dot.dataset.navTarget);
          if (target) target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
        });
      });
    }

    function init() {
      progressBar = document.getElementById('scrollProgress');
      dots = Array.prototype.slice.call(document.querySelectorAll('.side-nav-dot'));
      sections = dots.map(function (d) { return document.getElementById(d.dataset.navTarget); }).filter(Boolean);
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
      setupObserver();
      setupClicks();
    }
    return { init: init };
  })();

  /* ----------------------------------------------------------
     GENERIC SCROLL-REVEAL
     ---------------------------------------------------------- */
  var RevealModule = (function () {
    function init() {
      var items = document.querySelectorAll('[data-reveal]');
      if (reduceMotion) { items.forEach(function (el) { el.classList.add('is-visible'); }); return; }
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
        });
      }, { threshold: 0.15 });
      items.forEach(function (el) { observer.observe(el); });
    }
    return { init: init };
  })();

  /* ----------------------------------------------------------
     JOURNEY FOCUS MODULE
     ---------------------------------------------------------- */
  var JourneyModule = (function () {
    function init() {
      var movements = document.querySelectorAll('[data-movement]');
      if (!movements.length) return;
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) { entry.target.classList.toggle('is-active', entry.isIntersecting); });
      }, { threshold: 0.55 });
      movements.forEach(function (m) { observer.observe(m); });
    }
    return { init: init };
  })();

  /* ----------------------------------------------------------
     GLOBAL CURSOR GLOW — site-wide, smoothed cursor-follow light
     ---------------------------------------------------------- */
  var GlobalGlowModule = (function () {
    function init() {
      if (reduceMotion) return;
      var glow = document.getElementById('globalGlow');
      var target = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
      var current = { x: target.x, y: target.y };
      var active = false;
      var paused = false;

      document.addEventListener('mousemove', function (e) {
        target.x = e.clientX; target.y = e.clientY;
        if (!active) { glow.classList.add('is-active'); active = true; }
      });
      document.addEventListener('mouseleave', function () { glow.classList.remove('is-active'); active = false; });
      document.addEventListener('visibilitychange', function () { paused = document.hidden; });

      function tick() {
        if (!paused) {
          current.x += (target.x - current.x) * 0.12;
          current.y += (target.y - current.y) * 0.12;
          glow.style.setProperty('--gx', current.x + 'px');
          glow.style.setProperty('--gy', current.y + 'px');
        }
        requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }
    return { init: init };
  })();

  /* ----------------------------------------------------------
     GLOW-CARD MODULE — local spotlight on hover, used by cards,
     panels, work items, journey movements and connect rows
     ---------------------------------------------------------- */
  var GlowCardModule = (function () {
    function init() {
      if (reduceMotion) return;
      document.querySelectorAll('.glow-card').forEach(function (card) {
        card.addEventListener('mousemove', function (e) {
          var rect = card.getBoundingClientRect();
          card.style.setProperty('--mx', ((e.clientX - rect.left) / rect.width * 100).toFixed(1) + '%');
          card.style.setProperty('--my', ((e.clientY - rect.top) / rect.height * 100).toFixed(1) + '%');
        });
      });
    }
    return { init: init };
  })();

  /* ----------------------------------------------------------
     SKILLS PROXIMITY MODULE
     ---------------------------------------------------------- */
  var SkillsProximityModule = (function () {
    function init() {
      if (reduceMotion) return;
      document.querySelectorAll('[data-magnetic-cloud]').forEach(function (cloud) {
        var items = cloud.querySelectorAll('.skill-item');
        var raf = null;

        cloud.addEventListener('mousemove', function (e) {
          if (raf) return;
          raf = requestAnimationFrame(function () {
            items.forEach(function (item) {
              var rect = item.getBoundingClientRect();
              var dist = Math.hypot(e.clientX - (rect.left + rect.width / 2), e.clientY - (rect.top + rect.height / 2));
              var proximity = Math.max(0, 1 - dist / 120);
              item.style.setProperty('--prox-scale', (1 + proximity * 0.12).toFixed(3));
              item.style.setProperty('--prox-glow', proximity.toFixed(3));
              item.classList.toggle('is-near', proximity > 0.15);
            });
            raf = null;
          });
        });

        cloud.addEventListener('mouseleave', function () {
          items.forEach(function (item) {
            item.style.setProperty('--prox-scale', 1);
            item.style.setProperty('--prox-glow', 0);
            item.classList.remove('is-near');
          });
        });
      });
    }
    return { init: init };
  })();

  /* ----------------------------------------------------------
     MAGNETIC BUTTONS
     ---------------------------------------------------------- */
  var MagneticModule = (function () {
    function attach(el, strength) {
      if (reduceMotion || !el) return;
      el.addEventListener('mousemove', function (e) {
        var rect = el.getBoundingClientRect();
        var x = e.clientX - (rect.left + rect.width / 2);
        var y = e.clientY - (rect.top + rect.height / 2);
        el.style.transform = 'translate(' + (x * strength) + 'px,' + (y * strength) + 'px)';
      });
      el.addEventListener('mouseleave', function () { el.style.transform = 'translate(0,0)'; });
    }
    function init() {
      attach(document.getElementById('themeToggle'), 0.25);
      attach(document.getElementById('paletteTrigger'), 0.18);
    }
    return { init: init };
  })();

  /* ----------------------------------------------------------
     COMMAND PALETTE MODULE
     ---------------------------------------------------------- */
  var PaletteModule = (function () {
    var actions = [
      { group: 'Navigate', label: 'Go to Identity', run: function () { scrollTo('identity'); } },
      { group: 'Navigate', label: 'Go to Journey', run: function () { scrollTo('journey'); } },
      { group: 'Navigate', label: 'Go to Skills', run: function () { scrollTo('skills'); } },
      { group: 'Navigate', label: 'Go to Certifications', run: function () { scrollTo('certifications'); } },
      { group: 'Navigate', label: 'Go to Connect', run: function () { scrollTo('connect'); } },
      { group: 'Theme', label: 'Toggle dark / light theme', run: function () { document.getElementById('themeToggle').click(); } },
      { group: 'Social', label: 'Copy email address', run: function () { copyText('hello@example.com'); } }
    ];
    var overlay, input, list, activeIndex = 0, filtered = actions;

    function scrollTo(id) { var el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' }); }
    function copyText(text) { if (navigator.clipboard) navigator.clipboard.writeText(text).catch(function () {}); }

    function render() {
      list.innerHTML = '';
      if (!filtered.length) { list.innerHTML = '<div class="palette-empty">No matching actions</div>'; return; }
      var lastGroup = null;
      filtered.forEach(function (action, i) {
        if (action.group !== lastGroup) {
          var label = document.createElement('div');
          label.className = 'palette-group-label'; label.textContent = action.group;
          list.appendChild(label); lastGroup = action.group;
        }
        var btn = document.createElement('button');
        btn.className = 'palette-item' + (i === activeIndex ? ' is-active' : '');
        btn.setAttribute('role', 'option');
        btn.setAttribute('aria-selected', i === activeIndex ? 'true' : 'false');
        btn.textContent = action.label;
        btn.addEventListener('click', function () { execute(i); });
        list.appendChild(btn);
      });
    }

    function filter(query) {
      var q = query.trim().toLowerCase();
      filtered = !q ? actions : actions.filter(function (a) { return a.label.toLowerCase().indexOf(q) > -1; });
      activeIndex = 0; render();
    }

    function execute(i) { var action = filtered[i]; if (!action) return; close(); action.run(); }
    function open() { overlay.classList.add('is-open'); input.value = ''; filter(''); window.setTimeout(function () { input.focus(); }, 50); }
    function close() { overlay.classList.remove('is-open'); }

    function onKeydown(e) {
      if (!overlay.classList.contains('is-open')) return;
      if (e.key === 'Escape') { close(); return; }
      if (e.key === 'ArrowDown') { e.preventDefault(); activeIndex = Math.min(activeIndex + 1, filtered.length - 1); render(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); activeIndex = Math.max(activeIndex - 1, 0); render(); }
      if (e.key === 'Enter') { e.preventDefault(); execute(activeIndex); }
    }

    function init() {
      overlay = document.getElementById('paletteOverlay');
      input = document.getElementById('paletteInput');
      list = document.getElementById('paletteList');

      document.getElementById('paletteTrigger').addEventListener('click', open);
      overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); });
      input.addEventListener('input', function () { filter(input.value); });
      document.addEventListener('keydown', onKeydown);
      document.addEventListener('keydown', function (e) {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
          e.preventDefault();
          overlay.classList.contains('is-open') ? close() : open();
        }
      });
    }
    return { init: init };
  })();

  /* ----------------------------------------------------------
     KONAMI CODE EASTER EGG
     Fix: the embedded preview can load without document focus,
     so arrow/letter keydowns never reached the page. We now
     force focus onto the page on load and on first click, and
     listen in the capture phase on window so nothing upstream
     can swallow the keystrokes first.
     ---------------------------------------------------------- */
  var KonamiModule = (function () {
    var sequence = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
    var progress = 0;

    function trigger() {
      var egg = document.getElementById('eggOverlay');
      egg.classList.add('is-active');
      var hide = function () { egg.classList.remove('is-active'); };
      window.setTimeout(hide, 3200);
      egg.addEventListener('click', hide, { once: true });
    }

    function ensureFocus() {
      if (!document.body.hasAttribute('tabindex')) document.body.setAttribute('tabindex', '-1');
      document.body.style.outline = 'none';
      document.body.focus();
    }

    function init() {
      ensureFocus();
      document.addEventListener('click', ensureFocus);

      window.addEventListener('keydown', function (e) {
        var key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
        if (key === sequence[progress]) {
          progress++;
          if (progress === sequence.length) { trigger(); progress = 0; }
        } else {
          progress = (key === sequence[0]) ? 1 : 0;
        }
      }, true);
    }
    return { init: init };
  })();

  /* ----------------------------------------------------------
     INIT
     ---------------------------------------------------------- */
  document.addEventListener('DOMContentLoaded', function () {
    ThemeModule.init();
    LoaderModule.init();
    NavModule.init();
    RevealModule.init();
    JourneyModule.init();
    GlobalGlowModule.init();
    GlowCardModule.init();
    SkillsProximityModule.init();
    MagneticModule.init();
    PaletteModule.init();
    KonamiModule.init();
  });

})();