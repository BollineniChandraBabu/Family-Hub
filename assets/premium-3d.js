/* ============================================================
   Family Hub — Premium Glass & 3D interaction layer
   Adds: aurora background, cursor spotlight, scroll progress,
   glassmorphism surfaces, 3D tilt and scroll reveals.
   ============================================================ */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  var TARGET_SELECTOR = [
    '.card', '.m-card', '.memory-card', '.wait-ev-card', '.message-card',
    '.wish-card', '.milestone-banner', '.mem-card', '.cd-card',
    '.certificate-link-card', '.hl-card', '.poem-card', '.msg-card',
    '.prose-card', '.stat-card', '.quote-card', '.word-card', '.ncard',
    '.tl-card', '.ff-card', '.vahanam-card', '.astro-card', '.story-frame',
    '.viewer-card', '.glass', '.panel', '.tile', '.ln-inner', '.qs-card',
    '.section-card', '.date-card', '.event-card', '.countdown-card'
  ].join(',');

  var BUTTON_SELECTOR = [
    '.yn-btn', '.astro-cta', '.btn', '.cta', '.viewer-tab', '.tab',
    '.nav-btn', '.hero-cta', '.cf-btn'
  ].join(',');

  var NO_REVEAL = '.viewer-card,.cd-card,.q-slide,.page-enter';
  var REVEAL_CLASSES = /(^|\s)(reveal|reveal-left|reveal-right|rv|sr|page-enter|fade|in)(\s|$)/;

  var revealObserver = null;
  if ('IntersectionObserver' in window) {
    revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('pg-in');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  }

  function hasReveal(el) {
    return REVEAL_CLASSES.test(el.className || '');
  }

  function isHidden(el) {
    var cs = getComputedStyle(el);
    return cs.display === 'none' || cs.visibility === 'hidden' || cs.position === 'fixed';
  }

  function applyTilt(el) {
    if (!finePointer || reduceMotion || el.dataset.pgTilt) return;
    el.dataset.pgTilt = '1';
    var raf = 0;

    el.addEventListener('pointermove', function (ev) {
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(function () {
        var rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        // Large layout panels shouldn't swing like cards.
        if (rect.width > 1100 || rect.height > 900) return;
        var px = (ev.clientX - rect.left) / rect.width;
        var py = (ev.clientY - rect.top) / rect.height;
        var rx = (0.5 - py) * 7;
        var ry = (px - 0.5) * 7;
        el.style.transform =
          'perspective(900px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' +
          ry.toFixed(2) + 'deg) translateY(-4px) scale(1.012)';
      });
    }, { passive: true });

    el.addEventListener('pointerleave', function () {
      if (raf) cancelAnimationFrame(raf);
      el.style.transform = '';
    });
  }

  function enhanceElement(el, index) {
    if (!el || !el.classList) return;
    if (el.classList.contains('pg-glass') || el.classList.contains('pg-skip')) return;
    if (el.closest('#pg-bg,#pg-spot,#pg-progress')) return;
    if (isHidden(el)) return;
    if (el.parentElement && el.parentElement.closest('.pg-glass')) return;

    el.classList.add('pg-glass');
    var rect = el.getBoundingClientRect();
    if (rect.width > 1100 || rect.height > 900) el.classList.add('pg-static');
    applyTilt(el);

    if (revealObserver && !reduceMotion && !el.matches(NO_REVEAL) &&
        !hasReveal(el) && !el.style.transitionDelay) {
      el.classList.add('pg-reveal');
      if (typeof index === 'number') {
        el.style.setProperty('--pg-delay', Math.min(index * 55, 440) + 'ms');
      }
      revealObserver.observe(el);
    }
  }

  function enhance(rootEl) {
    if (!rootEl || !rootEl.querySelectorAll) return;
    var nodes = rootEl.querySelectorAll(TARGET_SELECTOR);
    for (var i = 0; i < nodes.length; i++) enhanceElement(nodes[i], i);
  }

  function enhanceButtons(rootEl) {
    if (!rootEl || !rootEl.querySelectorAll) return;
    var nodes = rootEl.querySelectorAll(BUTTON_SELECTOR);
    for (var i = 0; i < nodes.length; i++) nodes[i].classList.add('pg-btn');
  }

  function colorLuminance(color) {
    var match = color && color.match(/rgba?\(([^)]+)\)/);
    if (!match) return 1;
    var parts = match[1].split(',').map(parseFloat);
    var alpha = parts.length > 3 ? parts[3] : 1;
    if (alpha < 0.2) return 1;
    return (0.2126 * parts[0] + 0.7152 * parts[1] + 0.0722 * parts[2]) / 255;
  }

  var isDark = false;
  function detectTheme() {
    isDark = colorLuminance(getComputedStyle(document.body).backgroundColor) < 0.4;
    root.classList.toggle('pg-dark', isDark);
  }

  function buildBackground() {
    var existing = document.getElementById('pg-bg');
    if (existing) existing.remove();

    var bg = document.createElement('div');
    bg.id = 'pg-bg';
    bg.setAttribute('aria-hidden', 'true');

    var light = [
      { c: 'rgba(244,176,190,.55)', s: 46, x: -8, y: -6, d: 0,  t: 26 },
      { c: 'rgba(240,206,130,.50)', s: 40, x: 68, y: -10, d: 4,  t: 30 },
      { c: 'rgba(150,210,180,.42)', s: 42, x: 78, y: 62, d: 8,  t: 24 },
      { c: 'rgba(190,170,240,.42)', s: 38, x: 4,  y: 70, d: 12, t: 28 },
      { c: 'rgba(150,200,255,.38)', s: 34, x: 42, y: 40, d: 16, t: 32 }
    ];
    var dark = [
      { c: 'rgba(212,168,67,.30)', s: 48, x: -6, y: -8, d: 0,  t: 28 },
      { c: 'rgba(139,26,46,.34)',  s: 44, x: 70, y: 6,  d: 6,  t: 32 },
      { c: 'rgba(58,122,114,.26)', s: 40, x: 30, y: 66, d: 12, t: 26 },
      { c: 'rgba(212,168,67,.18)', s: 34, x: 84, y: 72, d: 18, t: 34 }
    ];

    var palette = isDark ? dark : light;
    palette.forEach(function (b) {
      var blob = document.createElement('div');
      blob.className = 'pg-blob';
      blob.style.width = b.s + 'vmax';
      blob.style.height = b.s + 'vmax';
      blob.style.left = b.x + '%';
      blob.style.top = b.y + '%';
      blob.style.background = 'radial-gradient(circle at 40% 40%, ' + b.c + ', transparent 70%)';
      blob.style.animationDelay = '-' + b.d + 's';
      blob.style.animationDuration = b.t + 's';
      bg.appendChild(blob);
    });

    var vignette = document.createElement('div');
    vignette.className = 'pg-vignette';
    bg.appendChild(vignette);

    document.body.insertBefore(bg, document.body.firstChild);
  }

  function buildSpotlight() {
    if (!finePointer || reduceMotion) return;
    if (document.getElementById('pg-spot')) return;

    var spot = document.createElement('div');
    spot.id = 'pg-spot';
    spot.setAttribute('aria-hidden', 'true');
    document.body.appendChild(spot);

    var raf = 0;
    window.addEventListener('pointermove', function (ev) {
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = 0;
        root.style.setProperty('--pg-mx', ev.clientX + 'px');
        root.style.setProperty('--pg-my', ev.clientY + 'px');
      });
    }, { passive: true });
  }

  function buildProgress() {
    if (document.getElementById('pg-progress')) return;

    var bar = document.createElement('div');
    bar.id = 'pg-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);

    var raf = 0;
    function update() {
      raf = 0;
      var doc = document.documentElement;
      var max = doc.scrollHeight - doc.clientHeight;
      var progress = max > 0 ? Math.min(1, doc.scrollTop / max) : 0;
      bar.style.transform = 'scaleX(' + progress + ')';
    }
    function queue() {
      if (!raf) raf = requestAnimationFrame(update);
    }
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue, { passive: true });
    update();
  }

  function refreshTheme() {
    var wasDark = isDark;
    detectTheme();
    if (wasDark !== isDark) buildBackground();
  }

  function observeMutations() {
    var observer = new MutationObserver(function (mutations) {
      for (var m = 0; m < mutations.length; m++) {
        var added = mutations[m].addedNodes;
        for (var n = 0; n < added.length; n++) {
          var node = added[n];
          if (!node || node.nodeType !== 1) continue;
          if (node.matches && node.matches(TARGET_SELECTOR)) enhanceElement(node);
          if (node.querySelectorAll) { enhance(node); enhanceButtons(node); }
          if (node.matches && node.matches(BUTTON_SELECTOR)) node.classList.add('pg-btn');
        }
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  function init() {
    root.classList.add('pg-enhanced');
    detectTheme();
    buildBackground();
    buildSpotlight();
    buildProgress();
    enhance(document);
    enhanceButtons(document);
    observeMutations();

    new MutationObserver(refreshTheme).observe(document.body, {
      attributes: true,
      attributeFilter: ['data-theme', 'class', 'style']
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
