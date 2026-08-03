/* ═══════════════════════════════════════════════════════════
   Dheekshanya Dhandayuthapani — Portfolio interactions
   Vanilla JS, no dependencies.
   ═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $  = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ── Intro sketch (preloader) ─────────────────────────── */
  (function preloader() {
    var pre = $('#preloader');
    if (!pre) return;

    function done() {
      if (pre.classList.contains('is-done')) return;
      pre.classList.add('is-done');
      document.body.classList.remove('is-loading');
      window.setTimeout(function () { if (pre.parentNode) pre.parentNode.removeChild(pre); }, 800);
    }

    // reduced motion → the CSS hides it; make sure it's gone and never blocks
    if (reduced) { done(); return; }

    document.body.classList.add('is-loading');
    var timer = window.setTimeout(done, 2500);          // auto-reveal after the sketch
    var hardStop = window.setTimeout(done, 6000);        // safety net if anything stalls
    function skip() { clearTimeout(timer); clearTimeout(hardStop); done(); }

    pre.addEventListener('click', skip);
    window.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') skip();
    }, { once: true });
  })();

  /* ── Theme ────────────────────────────────────────────── */
  var root = document.documentElement;
  var stored = null;
  try { stored = localStorage.getItem('dd-theme'); } catch (e) {}
  var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  setTheme(stored || (prefersDark ? 'dark' : 'light'));

  function setTheme(t) {
    root.setAttribute('data-theme', t);
    var meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', t === 'dark' ? '#14110E' : '#F6F1E9');
    try { localStorage.setItem('dd-theme', t); } catch (e) {}
  }
  var themeBtn = $('#themeToggle');
  if (themeBtn) themeBtn.addEventListener('click', function () {
    setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  });

  /* ── Year ─────────────────────────────────────────────── */
  var yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ── Scroll: progress bar + sticky nav ────────────────── */
  var bar = $('#progressBar');
  var nav = $('#nav');
  var ticking = false;

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    var h = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
    if (nav) nav.classList.toggle('is-stuck', y > 24);
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  /* ── Mobile drawer ────────────────────────────────────── */
  var burger = $('#burger');
  var drawer = $('#drawer');
  function closeDrawer() {
    if (!drawer || drawer.hidden) return;
    drawer.hidden = true;
    burger.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Open menu');
    document.body.style.overflow = '';
  }
  if (burger && drawer) {
    burger.addEventListener('click', function () {
      var open = drawer.hidden;
      drawer.hidden = !open;
      burger.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      document.body.style.overflow = open ? 'hidden' : '';
    });
    $$('a', drawer).forEach(function (a) { a.addEventListener('click', closeDrawer); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDrawer(); });
  }

  /* ── Reveal on scroll ─────────────────────────────────── */
  var reveals = $$('.reveal');
  if (reduced || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); ro.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    reveals.forEach(function (el) { ro.observe(el); });
  }

  /* ── Active nav link ──────────────────────────────────── */
  var navLinks = $$('.nav__links a');
  var sections = navLinks
    .map(function (a) { return $(a.getAttribute('href')); })
    .filter(Boolean);

  if (sections.length && 'IntersectionObserver' in window) {
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (a) {
          a.classList.toggle('is-active', a.getAttribute('href') === '#' + en.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { so.observe(s); });
  }

  /* ── Count-up stats ───────────────────────────────────── */
  $$('.stat__n').forEach(function (el) {
    var target = parseFloat(el.getAttribute('data-count')) || 0;
    var pre = el.getAttribute('data-prefix') || '';
    var suf = el.getAttribute('data-suffix') || '';
    var done = false;

    function run() {
      if (done) return;
      done = true;
      // final value already sits in the HTML, so a no-JS visitor sees the real
      // number; only wind it back to zero once we know we can animate it up.
      // the suffix is wrapped so CSS can raise and shrink it
      var write = function (n) {
        el.innerHTML = pre + n + (suf ? '<i>' + suf + '</i>' : '');
      };
      if (reduced) { write(target); return; }
      write(0);
      var start = performance.now(), dur = 1500;
      (function step(now) {
        var p = Math.min((now - start) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        write(Math.round(target * eased));
        if (p < 1) requestAnimationFrame(step);
      })(start);
    }

    if (!('IntersectionObserver' in window)) { run(); return; }
    var o = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { run(); o.disconnect(); } });
    }, { threshold: 0.5 });
    o.observe(el);
  });

  /* ── Lifecycle wheel ──────────────────────────────────── */
  (function lifecycle() {
    var section = $('.lifecycle');
    var wheel = $('#wheel');
    var arcsG = $('#wheelArcs');
    var nodesWrap = $('#wheelNodes');
    var tabsWrap = $('#stageTabs');
    var hubNo = $('#wheelNo');
    var hubName = $('#wheelName');
    var panels = $$('.stage', section);
    if (!section || !wheel || !panels.length) return;

    var stages = ['Attract', 'Hire', 'Onboard', 'Support', 'Grow'];
    var R = 80, C = 2 * Math.PI * R, SEG = C / stages.length, GAP = 12;
    var halfGapDeg = (GAP / 2 / C) * 360;
    var NS = 'http://www.w3.org/2000/svg';
    var arcs = [], nodes = [], tabs = [], active = -1, autoTimer = null, engaged = false;

    stages.forEach(function (name, i) {
      var angle = -90 + i * (360 / stages.length);

      var arc = document.createElementNS(NS, 'circle');
      arc.setAttribute('class', 'wheel__arc');
      arc.setAttribute('cx', 100); arc.setAttribute('cy', 100); arc.setAttribute('r', R);
      arc.setAttribute('stroke-dasharray', (SEG - GAP).toFixed(2) + ' ' + (C - SEG + GAP).toFixed(2));
      arc.style.transform = 'rotate(' + (angle - 36 + halfGapDeg).toFixed(2) + 'deg)';
      arcsG.appendChild(arc);
      arcs.push(arc);

      var rad = angle * Math.PI / 180;
      var node = document.createElement('button');
      node.type = 'button';
      node.className = 'wnode';
      node.innerHTML = '<b>' + name + '</b>';
      node.setAttribute('aria-label', 'Stage ' + (i + 1) + ': ' + name);
      node.style.left = (50 + 40 * Math.cos(rad)) + '%';
      node.style.top = (50 + 40 * Math.sin(rad)) + '%';
      node.addEventListener('click', function () { engage(); show(i); });
      nodesWrap.appendChild(node);
      nodes.push(node);

      var tab = document.createElement('button');
      tab.type = 'button';
      tab.id = 'tab-' + i;
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-controls', 'stage-' + i);
      tab.textContent = (i + 1) + '. ' + name;
      tab.addEventListener('click', function () { engage(); show(i); });
      tabsWrap.appendChild(tab);
      tabs.push(tab);
    });

    // arrow-key navigation across the wheel
    wheel.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1
            : e.key === 'ArrowLeft'  || e.key === 'ArrowUp'   ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      engage();
      var next = (active + d + stages.length) % stages.length;
      show(next);
      nodes[next].focus();
    });

    function show(i) {
      if (i === active) return;
      active = i;
      arcs.forEach(function (a, n) { a.classList.toggle('is-on', n === i); });
      nodes.forEach(function (n, x) { n.classList.toggle('is-on', x === i); n.setAttribute('aria-current', x === i ? 'true' : 'false'); });
      tabs.forEach(function (t, x) { t.classList.toggle('is-on', x === i); t.setAttribute('aria-selected', x === i ? 'true' : 'false'); });
      panels.forEach(function (p, x) {
        p.hidden = x !== i;
        if (x === i) { p.style.animation = 'none'; void p.offsetWidth; p.style.animation = ''; }
      });
      hubNo.textContent = '0' + (i + 1);
      hubName.textContent = stages[i];
    }

    function engage() { engaged = true; if (autoTimer) { clearInterval(autoTimer); autoTimer = null; } }

    wheel.removeAttribute('aria-hidden');
    section.classList.add('is-ready');
    show(0);

    // gentle auto-advance until the visitor takes over
    if (!reduced && 'IntersectionObserver' in window) {
      var vo = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting && !engaged && !autoTimer) {
            autoTimer = setInterval(function () { show((active + 1) % stages.length); }, 5200);
          } else if (!e.isIntersecting && autoTimer) {
            clearInterval(autoTimer); autoTimer = null;
          }
        });
      }, { threshold: 0.4 });
      vo.observe(section);
    }
  })();

  /* ── Magnetic buttons ─────────────────────────────────── */
  if (!reduced && window.matchMedia('(pointer: fine)').matches) {
    $$('.magnetic').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left - r.width / 2) * 0.22;
        var y = (e.clientY - r.top - r.height / 2) * 0.32;
        el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
      });
      el.addEventListener('mouseleave', function () { el.style.transform = ''; });
    });
  }

  /* ── Hero: drifting network of people ─────────────────── */
  (function web() {
    var cv = $('#web');
    if (!cv || reduced) { if (cv) cv.style.display = 'none'; return; }
    var ctx = cv.getContext('2d');
    if (!ctx) return;

    var pts = [], w = 0, h = 0, dpr = 1, raf = null, running = true;

    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      var r = cv.getBoundingClientRect();
      w = r.width; h = r.height;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      var count = Math.round(Math.min(64, Math.max(22, (w * h) / 22000)));
      pts = [];
      for (var i = 0; i < count; i++) {
        pts.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.18,
          vy: (Math.random() - 0.5) * 0.18,
          r: Math.random() * 1.6 + 0.9
        });
      }
    }

    function tint() {
      return getComputedStyle(root).getPropertyValue('--clay').trim() || '#B85C38';
    }
    function hexToRgb(hex) {
      var m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex.replace(/\s/g, ''));
      return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : [184, 92, 56];
    }

    function draw() {
      if (!running) return;
      var rgb = hexToRgb(tint());
      var base = rgb[0] + ',' + rgb[1] + ',' + rgb[2];
      ctx.clearRect(0, 0, w, h);

      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;

        for (var j = i + 1; j < pts.length; j++) {
          var q = pts[j], dx = p.x - q.x, dy = p.y - q.y;
          var d = Math.sqrt(dx * dx + dy * dy);
          if (d < 132) {
            ctx.strokeStyle = 'rgba(' + base + ',' + (0.2 * (1 - d / 132)).toFixed(3) + ')';
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }
        }
        ctx.fillStyle = 'rgba(' + base + ',.34)';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    }

    size();
    draw();

    var rt;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () { size(); }, 180);
    });

    // stop painting when the hero scrolls away or the tab is hidden
    function setRunning(on) {
      if (on === running) return;
      running = on;
      if (on) { raf = requestAnimationFrame(draw); }
      else if (raf) { cancelAnimationFrame(raf); raf = null; }
    }
    document.addEventListener('visibilitychange', function () { setRunning(!document.hidden); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { setRunning(e.isIntersecting && !document.hidden); });
      }, { threshold: 0 }).observe(cv);
    }
  })();

  /* ── Diary: turning-page essay ────────────────────────── */
  (function diary() {
    var book = $('#book');
    if (!book) return;
    var stack = $('#bookStack');
    var leaves = $$('.leaf', stack);
    var prevBtn = $('#bookPrev'), nextBtn = $('#bookNext'), dotsWrap = $('#bookDots');
    var n = leaves.length;
    if (!n) return;

    var cur = 0, busy = false;

    // progress dots
    var dots = leaves.map(function (_, i) {
      var d = document.createElement('li');
      d.setAttribute('role', 'button');
      d.setAttribute('tabindex', '0');
      d.setAttribute('aria-label', 'Go to page ' + (i + 1));
      var jump = function () { go(i); };
      d.addEventListener('click', jump);
      d.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); jump(); } });
      dotsWrap.appendChild(d);
      return d;
    });

    // place every leaf for the current index, no animation
    function layout() {
      leaves.forEach(function (lf, i) {
        if (i === cur) {
          lf.style.transform = 'rotateY(0deg)';
          lf.style.visibility = 'visible';
          lf.style.zIndex = 40;
        } else if (i < cur) {
          lf.style.transform = 'rotateY(-179deg)';
          lf.style.visibility = 'hidden';
          lf.style.zIndex = 10 + i;
        } else {
          lf.style.transform = 'rotateY(0deg)';
          lf.style.visibility = 'hidden';
          lf.style.zIndex = 30 - i;
        }
      });
    }

    function ui() {
      prevBtn.disabled = cur === 0;
      nextBtn.disabled = cur === n - 1;
      dots.forEach(function (d, i) { d.classList.toggle('is-on', i === cur); });
    }

    function onEnd(el, cb) {
      var done = false;
      var fire = function () { if (done) return; done = true; el.removeEventListener('transitionend', fire); cb(); };
      el.addEventListener('transitionend', fire);
      setTimeout(fire, 1050); // fallback if transitionend is missed
    }

    function next() {
      if (busy || cur >= n - 1) return;
      var out = leaves[cur], inc = leaves[cur + 1];
      inc.style.transform = 'rotateY(0deg)';
      inc.style.visibility = 'visible';
      inc.style.zIndex = 30;
      out.style.zIndex = 41;
      if (reduced) { cur++; layout(); ui(); return; }
      busy = true;
      requestAnimationFrame(function () { out.style.transform = 'rotateY(-179deg)'; });
      onEnd(out, function () { cur++; out.style.visibility = 'hidden'; layout(); ui(); busy = false; });
    }

    function prev() {
      if (busy || cur <= 0) return;
      var back = leaves[cur - 1], here = leaves[cur];
      back.style.transition = 'none';
      back.style.transform = 'rotateY(-179deg)';
      back.style.visibility = 'visible';
      back.style.zIndex = 41;
      here.style.zIndex = 30;
      void back.offsetWidth;           // commit the start state before animating
      back.style.transition = '';
      if (reduced) { cur--; layout(); ui(); return; }
      busy = true;
      requestAnimationFrame(function () { back.style.transform = 'rotateY(0deg)'; });
      onEnd(back, function () { cur--; here.style.visibility = 'hidden'; layout(); ui(); busy = false; });
    }

    // jump straight to a page (dot navigation) — no per-page flip
    function go(i) {
      if (busy || i === cur || i < 0 || i > n - 1) return;
      cur = i; layout(); ui();
    }

    // click the sheet to turn forward; ignore clicks on links/buttons
    stack.addEventListener('click', function (e) {
      if (e.target.closest('a, button')) return;
      if (cur < n - 1) next();
    });

    nextBtn.addEventListener('click', next);
    prevBtn.addEventListener('click', prev);

    book.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); next(); }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); prev(); }
    });

    // touch swipe
    var x0 = null;
    stack.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    stack.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 45) { dx < 0 ? next() : prev(); }
      x0 = null;
    }, { passive: true });

    layout();
    ui();
  })();

  /* ── Blog gallery + lightbox ──────────────────────────────
     Photos come from blog-data.js — a plain list you hand-edit. No login and no
     backend: with an empty list the gallery simply hides itself, leaving just
     the diary. ─────────────────────────────────────────────────────────────── */
  (function blog() {
    var grid = $('#gallery');
    if (!grid) return;

    var empty = $('#galleryEmpty');
    var label = $('.gallery__label');
    var items = (window.BLOG_POSTS || []).map(function (p) {
      return { src: p.src, alt: p.alt || '', caption: p.caption || '', date: p.date || '' };
    });

    /* ---- render ---- */
    grid.textContent = '';
    items.forEach(function (p, i) {
      var tile = document.createElement('div');
      tile.className = 'gallery__item';

      var open = document.createElement('button');
      open.type = 'button';
      open.className = 'gallery__open';
      open.setAttribute('aria-label', 'Open image' + (p.caption ? ': ' + p.caption : ''));

      var img = document.createElement('img');
      img.src = p.src;
      img.alt = p.alt;
      img.loading = 'lazy';
      open.appendChild(img);

      if (p.caption || p.date) {
        var meta = document.createElement('span');
        meta.className = 'gallery__meta';
        if (p.caption) {
          var c = document.createElement('span');
          c.className = 'gallery__cap';
          c.textContent = p.caption;
          meta.appendChild(c);
        }
        if (p.date) {
          var d = document.createElement('span');
          d.className = 'gallery__date';
          d.textContent = p.date;
          meta.appendChild(d);
        }
        open.appendChild(meta);
      }

      open.addEventListener('click', function () { openBox(i); });
      tile.appendChild(open);
      grid.appendChild(tile);
    });

    // With no photos the section still has the diary, so hide the empty gallery.
    var bare = items.length === 0;
    grid.hidden = bare;
    if (label) label.hidden = bare;
    if (empty) empty.hidden = true;

    /* ---- lightbox ---- */
    var box = $('#lightbox'), boxImg = $('#lightboxImg'), boxCap = $('#lightboxCap');
    var at = 0, lastFocus = null;

    function show(i) {
      at = (i + items.length) % items.length;
      var p = items[at];
      boxImg.src = p.src;
      boxImg.alt = p.alt || '';
      boxCap.textContent = p.caption || '';
    }
    function openBox(i) {
      if (!items.length) return;
      lastFocus = document.activeElement;
      show(i);
      box.hidden = false;
      document.body.style.overflow = 'hidden';
      $('#lightboxClose').focus();
    }
    function closeBox() {
      box.hidden = true;
      boxImg.src = '';
      document.body.style.overflow = '';
      if (lastFocus) lastFocus.focus();
    }
    if (box) {
      $('#lightboxClose').addEventListener('click', closeBox);
      $('#lightboxPrev').addEventListener('click', function () { show(at - 1); });
      $('#lightboxNext').addEventListener('click', function () { show(at + 1); });
      box.addEventListener('click', function (e) { if (e.target === box) closeBox(); });
      document.addEventListener('keydown', function (e) {
        if (box.hidden) return;
        if (e.key === 'Escape') closeBox();
        else if (e.key === 'ArrowLeft') show(at - 1);
        else if (e.key === 'ArrowRight') show(at + 1);
      });
    }
  })();

  /* ── Contact form ─────────────────────────────────────── */
  (function form() {
    var f = $('#cform');
    var note = $('#cformNote');
    if (!f) return;

    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var endpoint = (f.getAttribute('data-endpoint') || '').trim();
      var name = $('#cname').value.trim();
      var email = $('#cemail').value.trim();
      var msg = $('#cmsg').value.trim();
      if (!name || !email || !msg) { note.textContent = 'Please fill in every field.'; return; }

      // No backend configured → hand off to the visitor's mail client.
      if (!endpoint) {
        var subject = encodeURIComponent('Portfolio enquiry from ' + name);
        var body = encodeURIComponent(msg + '\n\n— ' + name + '\n' + email);
        window.location.href = 'mailto:dheeks1999@gmail.com?subject=' + subject + '&body=' + body;
        note.textContent = 'Opening your email app…';
        return;
      }

      note.textContent = 'Sending…';
      fetch(endpoint, {
        method: 'POST',
        headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name, email: email, message: msg })
      }).then(function (r) {
        if (!r.ok) throw new Error('bad response');
        f.reset();
        note.textContent = 'Thank you — your message is on its way.';
      }).catch(function () {
        note.textContent = 'Something went wrong. Please email dheeks1999@gmail.com directly.';
      });
    });
  })();
})();
