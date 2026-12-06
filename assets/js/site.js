/* Nandhu Cargos: site interactions.
   Vanilla JS; GSAP + ScrollTrigger (vendored, optional) enhance motion when present.
   Everything degrades to CSS/IntersectionObserver behaviour without GSAP or with reduced motion. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var G = !reduce && window.gsap && window.ScrollTrigger ? window.gsap : null;
  if (G) G.registerPlugin(window.ScrollTrigger);
  var ST = G ? window.ScrollTrigger : null;
  var docEl = document.documentElement;
  function two(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- smooth scrolling: Lenis, driven by the GSAP ticker so ScrollTrigger stays in sync ---------- */
  var lenis = null;
  if (G && window.Lenis) {
    lenis = new window.Lenis({ autoRaf: false, lerp: 0.1 });
    lenis.on('scroll', ST.update);
    G.ticker.add(function (t) { lenis.raf(t * 1000); });
    G.ticker.lagSmoothing(0);
  }
  function scrollToY(y) {
    if (lenis) lenis.scrollTo(y, { duration: 1.2 });
    else window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  }
  function lockScroll(on) { if (lenis) { if (on) lenis.stop(); else lenis.start(); } }
  if (lenis) {
    // in-page anchors glide, land below the fixed header, then take focus for keyboard users
    document.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target.closest ? e.target.closest('a[href*="#"]') : null;
      if (!a || a.classList.contains('skip')) return;
      var url = new URL(a.href, location.href);
      if (url.pathname !== location.pathname || url.hash.length < 2) return;
      var t = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (!t) return;
      e.preventDefault();
      // Lenis already subtracts the root's scroll-padding-top (header height + 1rem) for element targets
      lenis.scrollTo(t, { duration: 1.4, onComplete: function () {
        if (!t.hasAttribute('tabindex')) t.setAttribute('tabindex', '-1');
        t.focus({ preventScroll: true });
      } });
      if (history.pushState) history.pushState(null, '', url.hash);
    });
  }

  /* ---------- intro: first visit per session on desktop (flag set by an inline script in <head>) ---------- */
  if (docEl.classList.contains('is-intro')) {
    var ld = $('.loader');
    if (!G || !ld) docEl.classList.remove('is-intro');
    else {
      lockScroll(true);
      ld.style.display = 'flex';
      var ldN = $('.ld-n', ld), ldBar = $('.ld-bar i', ld), ldC = { v: 0 };
      G.timeline({ delay: 0.1, onComplete: function () { ld.parentNode.removeChild(ld); } })
        .to(ldC, { v: 25, duration: 1.05, ease: 'power2.inOut', onUpdate: function () {
          var v = Math.round(ldC.v);
          ldN.textContent = two(v) + (v >= 25 ? '+' : '');
          ldBar.style.transform = 'scaleX(' + (ldC.v / 25).toFixed(3) + ')';
        } })
        .to(ldN, { y: 40, scale: 0.72, opacity: 0, duration: 0.55, ease: 'power2.in' }, '+=0.1')
        .to(ld, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.85, ease: 'expo.inOut' }, '-=0.4')
        .add(function () {
          docEl.classList.remove('is-intro'); lockScroll(false);
          try { sessionStorage.setItem('nc-intro', '1'); } catch (e) {}
        }, '-=0.6');
    }
  }

  /* ---------- year + live Chennai clock ---------- */
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
  var clocks = $$('[data-clock]');
  if (clocks.length && window.Intl) {
    var fmt;
    try { fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' }); } catch (e) { fmt = null; }
    var tick = function () {
      if (!fmt) return;
      var t = fmt.format(new Date());
      clocks.forEach(function (c) { c.textContent = t; c.setAttribute('datetime', t); });
    };
    tick(); setInterval(tick, 15000);
  }

  /* ---------- header: stuck / hide on scroll ---------- */
  var header = $('.site-header');
  var callbar = $('.callbar');
  var lastY = 0, ticking = false;
  function onScroll() {
    var y = window.scrollY;
    if (header) {
      header.classList.toggle('is-stuck', y > 24);
      var menuOpen = document.body.classList.contains('menu-open');
      var hide = !menuOpen && y > lastY && y > 640;
      header.classList.toggle('is-hidden', hide);
      document.body.classList.toggle('hdr-hidden', hide);
    }
    if (callbar) callbar.classList.toggle('is-on', y > window.innerHeight * 0.8);
    if (y < window.innerHeight * 0.6) $$('.nav a.is-active').forEach(function (a) { a.classList.remove('is-active'); });
    lastY = y; ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ---------- mobile menu ---------- */
  var burger = $('.burger'), menu = $('#mobile-menu');
  function setMenu(open) {
    if (!burger || !menu) return;
    burger.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
    lockScroll(open);
    if (open) { if (header) header.classList.remove('is-hidden'); var f = $('a', menu); if (f) f.focus(); }
  }
  if (burger && menu) {
    burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('is-open')) { setMenu(false); burger.focus(); }
    });
    window.addEventListener('resize', function () { if (window.innerWidth > 1100) setMenu(false); });
  }

  /* ---------- reveal on scroll (CSS-driven) ---------- */
  var revealEls = $$('.rv, .rv-img');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        (en.target._rv || en.target).classList.add('in'); io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    // clip-path hides .rv-img from IntersectionObserver, so watch its parent instead
    revealEls.forEach(function (el) {
      var t = el.classList.contains('rv-img') && el.parentElement ? el.parentElement : el;
      t._rv = el; io.observe(t);
    });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- active nav link (scroll spy) ---------- */
  var navLinks = $$('.nav a[href^="#"]');
  if (navLinks.length && 'IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + en.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    navLinks.forEach(function (a) { var t = $(a.getAttribute('href')); if (t) spy.observe(t); });
  }

  /* ---------- text splitting (word masks), only when GSAP will animate them ---------- */
  function wrapWords(root, cls, inner) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var nodes = [], n;
    while ((n = walker.nextNode())) nodes.push(n);
    var out = [];
    nodes.forEach(function (tn) {
      var parts = tn.nodeValue.split(/(\s+)/);
      if (parts.length === 1 && !parts[0]) return;
      var frag = document.createDocumentFragment();
      parts.forEach(function (p) {
        if (!p) return;
        if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
        var w = document.createElement('span'); w.className = cls;
        if (inner) { var s = document.createElement('span'); s.textContent = p; w.appendChild(s); out.push(s); }
        else { w.textContent = p; out.push(w); }
        frag.appendChild(w);
      });
      tn.parentNode.replaceChild(frag, tn);
    });
    return out;
  }

  if (G) {
    /* split headings rise word by word */
    $$('.split').forEach(function (h) {
      var words = wrapWords(h, 'w', true);
      if (!words.length) return;
      G.set(words, { yPercent: 115 });
      G.to(words, {
        yPercent: 0, duration: 1.15, ease: 'expo.out', stagger: 0.055,
        scrollTrigger: { trigger: h, start: 'top 88%', once: true }
      });
    });

    /* statement: words brighten as you read */
    $$('[data-words]').forEach(function (p) {
      var words = wrapWords(p, 'sw', false);
      // start values keep unread words at 3:1+ contrast (large text); lime-deep words need more
      G.fromTo(words, { opacity: function (i, el) { return el.closest('em') ? 0.78 : 0.5; } }, {
        opacity: 1, ease: 'none', stagger: 0.12,
        scrollTrigger: { trigger: p, start: 'top 82%', end: 'bottom 48%', scrub: 0.6 }
      });
    });

    /* image parallax inside frames */
    $$('[data-speed]').forEach(function (img) {
      var sp = parseFloat(img.getAttribute('data-speed')) || -6;
      G.fromTo(img, { yPercent: 0 }, {
        yPercent: Math.max(-15, sp * 1.4), ease: 'none',
        scrollTrigger: { trigger: img.parentNode, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });

    /* marquee: GSAP loop whose speed and direction follow scroll velocity */
    var mq = $('.mq-track');
    if (mq) {
      mq.style.animation = 'none';
      var loop = G.to(mq, { xPercent: -50, duration: 46, ease: 'none', repeat: -1 });
      loop.totalTime(loop.duration() * 50);
      var dir = 1;
      ST.create({
        trigger: '.marquee', start: 'top bottom', end: 'bottom top',
        onUpdate: function (self) {
          dir = self.direction;
          var boost = Math.min(Math.abs(self.getVelocity()) / 220, 6);
          loop.timeScale(dir * (1 + boost));
          G.to(loop, { timeScale: dir, duration: 0.9, ease: 'power2.out', overwrite: true });
        }
      });
    }

    /* footer wordmark rises in */
    var wm = $('.wordmark svg');
    if (wm) G.from(wm, { yPercent: 35, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.wordmark', start: 'top 95%', once: true } });
  }

  /* ---------- hero: inline photo reel (wipes between three duotone frames) ---------- */
  var reel = $('[data-reel]');
  if (reel && !reduce) {
    var rimgs = $$('img', reel), ri = 0;
    window.addEventListener('load', function () {
      rimgs.forEach(function (im) { var ds = im.getAttribute('data-src'); if (ds) { im.src = ds; im.removeAttribute('data-src'); } });
      setInterval(function () {
        if (document.hidden) return;
        var prev = rimgs[ri];
        ri = (ri + 1) % rimgs.length;
        rimgs.forEach(function (im) { im.classList.remove('was-on'); });
        prev.classList.remove('is-on'); prev.classList.add('was-on');
        rimgs[ri].classList.add('is-on');
      }, 2800);
    });
  }

  if (G) {
    var heroEl = $('.hero');
    if (heroEl) {
      var heroLines = $$('.hero-title .line', heroEl);
      var hz = $('.hero-zoom', heroEl), hzWin = hz && $('.hz-win', hz), tp2 = $('.tp-2 .tp-frame', heroEl);
      var mmHero = G.matchMedia();
      /* desktop: the hero pins; Fig. 02 opens out to fill the screen, turns to colour, then a line lands */
      mmHero.add('(min-width: 961px) and (min-height: 700px)', function () {
        if (!hz || !tp2) return;
        heroEl.classList.add('is-stage');
        var hzCol = $('.hz-col', hz);
        var loadCol = function () { var ds = hzCol.getAttribute('data-src'); if (ds) { hzCol.src = ds; hzCol.removeAttribute('data-src'); } };
        if (document.readyState === 'complete') loadCol(); else window.addEventListener('load', loadCol, { once: true });
        var box = function () {
          var hr = heroEl.getBoundingClientRect(), fr = tp2.getBoundingClientRect();
          return { top: fr.top - hr.top, left: fr.left - hr.left, width: fr.width, height: fr.height };
        };
        G.set(hzWin, box());
        G.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: heroEl, start: 'top top', end: function () { return '+=' + Math.round(window.innerHeight * 1.6); },
            pin: true, scrub: 0.8, anticipatePin: 1, invalidateOnRefresh: true, refreshPriority: 5
          }
        })
          .to($$('.hero-meta, .hero-row', heroEl), { y: -70, autoAlpha: 0, duration: 0.3, ease: 'power2.in', stagger: 0.04 }, 0)
          .to(heroLines[0], { xPercent: -16, autoAlpha: 0, duration: 0.42, ease: 'power2.in' }, 0)
          .to(heroLines[1], { xPercent: 12, autoAlpha: 0, duration: 0.42, ease: 'power2.in' }, 0)
          .to($('.tp-1', heroEl), { xPercent: -70, autoAlpha: 0, duration: 0.5, ease: 'power2.in' }, 0.04)
          .to($('.tp-3', heroEl), { xPercent: 70, autoAlpha: 0, duration: 0.5, ease: 'power2.in' }, 0.04)
          .to($('.badge', heroEl), { scale: 0, rotate: 90, duration: 0.25, ease: 'power2.in' }, 0)
          .to($('.tp-2 figcaption', heroEl), { autoAlpha: 0, duration: 0.15 }, 0)
          .fromTo(hzWin, {
            top: function () { return box().top; }, left: function () { return box().left; },
            width: function () { return box().width; }, height: function () { return box().height; }
          }, {
            top: 0, left: 0, width: function () { return heroEl.clientWidth; }, height: function () { return heroEl.clientHeight; },
            duration: 0.72, ease: 'power2.inOut'
          }, 0.06)
          .fromTo($$('img', hzWin), { scale: 1.14 }, { scale: 1, duration: 0.72 }, 0.06)
          .to(hzCol, { opacity: 1, duration: 0.3 }, 0.5)
          .to($('.hz-shade', hz), { opacity: 1, duration: 0.25 }, 0.58)
          .fromTo($('.hz-copy', hz), { y: 50, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.25, ease: 'power2.out' }, 0.66)
          .to({}, { duration: 0.2 });

        /* hero -> company handoff: photo shrinks across ledger/marquee and lands on .ct-stage */
        var handoff = $('.hz-handoff'), ctTarget = $('#company .ct-stage'), ledgerEl = $('.ledger-band');
        var handoffST = null;
        if (handoff && ctTarget && ledgerEl) {
          var tgtBox = { x: 0, y: 0, sx: 0.35, sy: 0.35 };
          var calcTarget = function () {
            var r = ctTarget.getBoundingClientRect(), vw = window.innerWidth || 1, vh = window.innerHeight || 1;
            var endTop = Math.max(84, Math.round(vh * 0.28));
            tgtBox = { x: r.left, y: endTop, sx: Math.max(0.15, r.width / vw), sy: Math.max(0.15, r.height / vh) };
          };
          handoffST = ST.create({
            trigger: ledgerEl, start: 'top bottom', endTrigger: ctTarget, end: 'top 28%',
            scrub: true, invalidateOnRefresh: true, refreshPriority: 4.6,
            onRefresh: calcTarget,
            onUpdate: function (self) {
              var p = self.progress;
              if (p <= 0.001 || p >= 0.999) {
                handoff.classList.remove('is-active');
                handoff.style.opacity = '0';
                ctTarget.style.opacity = '1';
                return;
              }
              handoff.classList.add('is-active');
              var e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
              var x = tgtBox.x * e, y = tgtBox.y * e;
              var sx = 1 + (tgtBox.sx - 1) * e, sy = 1 + (tgtBox.sy - 1) * e;
              var fade = p < 0.68 ? 1 : Math.max(0, 1 - (p - 0.68) / 0.32);
              handoff.style.opacity = fade.toFixed(3);
              handoff.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) scale(' + sx.toFixed(4) + ',' + sy.toFixed(4) + ')';
              ctTarget.style.opacity = (p < 0.6 ? 0.25 : 0.25 + 0.75 * ((p - 0.6) / 0.4)).toFixed(3);
            }
          });
        }
        return function () {
          heroEl.classList.remove('is-stage');
          if (handoffST) { handoffST.kill(); }
          if (handoff) { handoff.classList.remove('is-active'); handoff.style.opacity = ''; handoff.style.transform = ''; }
          if (ctTarget) ctTarget.style.opacity = '';
        };
      });
      /* smaller screens: the headline lines drift apart as the hero scrolls away */
      mmHero.add('(max-width: 960px), (max-height: 699px)', function () {
        var heroST = { trigger: heroEl, start: 'top top', end: 'bottom top', scrub: true };
        if (heroLines[0]) G.to(heroLines[0], { xPercent: -7, ease: 'none', scrollTrigger: heroST });
        if (heroLines[1]) G.to(heroLines[1], { xPercent: 5, ease: 'none', scrollTrigger: heroST });
      });
    }
    /* footer wordmark fills with lime as it scrolls into place */
    var wmr = $('.wm-rect');
    if (wmr) G.to(wmr, { attr: { width: 1400 }, ease: 'none', scrollTrigger: { trigger: '.wordmark', start: 'top bottom', end: 'bottom bottom', scrub: 0.8 } });
  }

  /* ---------- scroll-driven sections: the block holds in place and each scroll step shows the next item ---------- */
  if (ST) ST.config({ ignoreMobileResize: true });
  function scrolly(o) {
    if (!G || !o.pin) return;
    G.matchMedia().add(o.mq || 'all', function () {
      var cur = -1, prog = $('.sc-n', o.root);
      o.root.classList.add('is-scrolly');
      var st = ST.create({
        trigger: o.pin, pin: o.pin,
        // hold the block centred in the space below the header (never under it)
        start: function () { return 'top ' + Math.max(84, Math.round((window.innerHeight - o.pin.offsetHeight) / 2 + 36)) + 'px'; },
        end: function () { return '+=' + Math.round(window.innerHeight * (o.per || 0.75) * o.n); },
        anticipatePin: 1, invalidateOnRefresh: true, refreshPriority: o.prio || 0,
        onUpdate: function (self) {
          var i = Math.min(o.n - 1, Math.floor(self.progress * o.n));
          o.root.style.setProperty('--sp', self.progress.toFixed(3));
          if (i !== cur) { cur = i; if (prog) prog.textContent = two(i + 1) + ' / ' + two(o.n); o.step(i); }
        }
      });
      o.root._st = st;
      return function () { o.root.classList.remove('is-scrolly'); st.kill(); o.root._st = null; };
    });
  }
  function scrollToStep(root, i, n) {
    var st = root && root._st; if (!st) return false;
    scrollToY(Math.round(st.start + (st.end - st.start) * ((i + 0.5) / n))); return true;
  }

  /* ---------- services accordion + sticky plate ---------- */
  var svcs = $$('.svc');
  var svcSec = $('#services');
  var plateImgs = $$('.svc-plate .frames img');
  var plateN = $('.svc-plate .plate-n'), plateT = $('.svc-plate .plate-t'), plateBig = $('.svc-plate .plate-big');
  function showPlate(i) {
    plateImgs.forEach(function (im, k) { im.classList.toggle('is-on', k === i); });
    if (plateN) plateN.textContent = two(i + 1) + ' / ' + two(plateImgs.length);
    if (plateT && plateImgs[i]) plateT.textContent = plateImgs[i].getAttribute('data-cap');
    if (plateBig) plateBig.textContent = two(i + 1);
  }
  function openSvc(li) {
    svcs.forEach(function (s) {
      var on = s === li;
      s.classList.toggle('is-active', on);
      $('.svc-btn', s).setAttribute('aria-expanded', String(on));
    });
    showPlate(+li.getAttribute('data-img'));
    if (svcSec) svcSec.style.setProperty('--pacc', getComputedStyle(li).getPropertyValue('--acc'));
  }
  svcs.forEach(function (li) {
    var btn = $('.svc-btn', li);
    btn.addEventListener('click', function () {
      if (scrollToStep(svcSec, svcs.indexOf(li), svcs.length)) { openSvc(li); return; }
      if (li.classList.contains('is-active') && window.innerWidth <= 960) {
        li.classList.remove('is-active'); btn.setAttribute('aria-expanded', 'false');
      } else { openSvc(li); }
    });
    if (window.matchMedia('(hover: hover) and (min-width: 961px)').matches) {
      btn.addEventListener('mouseenter', function () { if (!svcSec.classList.contains('is-scrolly')) openSvc(li); });
    }
  });

  if (svcs.length) {
    openSvc(svcs[0]);
    scrolly({ root: svcSec, pin: $('.services-body', svcSec), n: svcs.length, prio: 4, step: function (i) { openSvc(svcs[i]); } });
  }

  /* ---------- journey (signature interaction) ---------- */
  var J = $('.journey');
  if (J) {
    var DATA = {
      export: [
        { t: 'Enquiry & planning', ill: 'docs', d: 'We confirm the cargo, destination, timeline and documents required, and advise on the right mode: a full container, a consolidated LCL shipment or air freight.', docs: ['Commercial invoice', 'Packing list', 'Importer-Exporter Code (IEC)'] },
        { t: 'Documentation', ill: 'form', d: 'Export documents are prepared and checked before filing, so the declaration matches the cargo and nothing is held up later.', docs: ['Shipping Bill preparation', 'Invoice & packing list checks', 'Licences or certificates where applicable'] },
        { t: 'Cargo handling',
          sea: { ill: 'load-sea', d: 'Cargo is packed and stuffed into a container, or consolidated with other shipments for LCL, then moved to the port.', docs: ['Container stuffing', 'FCL or LCL consolidation', 'Transport to port'] },
          air: { ill: 'load-air', d: 'Cargo is packed and labelled for air carriage and moved to the air cargo terminal for acceptance.', docs: ['Packing & labelling', 'Transport to air cargo terminal', 'Terminal acceptance'] } },
        { t: 'Customs clearance', ill: 'stamp', d: 'The export declaration is filed and the cargo is examined if selected. Once cleared, customs grants permission to export.', docs: ['Shipping Bill filing', 'Examination, if selected', 'Let Export Order'] },
        { t: 'Departure',
          sea: { ill: 'ship', d: 'The container is loaded on board the vessel and the Bill of Lading is issued for your buyer and bank.', docs: ['Vessel loading', 'Bill of Lading', 'Shipment updates'] },
          air: { ill: 'plane', d: 'Cargo is booked onto a flight and the Air Waybill is issued for your consignee.', docs: ['Flight booking', 'Air Waybill (AWB)', 'Shipment updates'] } }
      ],
      import: [
        { t: 'Pre-alert & documents',
          sea: { ill: 'docs', d: 'We collect the shipping documents from you and the overseas shipper before the vessel arrives, so filing can begin early.', docs: ['Bill of Lading', 'Commercial invoice', 'Packing list'] },
          air: { ill: 'docs', d: 'We collect the shipping documents from you and the overseas shipper before the flight lands, so filing can begin early.', docs: ['Air Waybill (AWB)', 'Commercial invoice', 'Packing list'] } },
        { t: 'Classification & filing', ill: 'form', d: 'Goods are classified under the correct HSN tariff codes and the Bill of Entry is filed with customs.', docs: ['HSN classification', 'Bill of Entry', 'EPCG or other licences where applicable'] },
        { t: 'Duty & examination', ill: 'inspect', d: 'Customs assesses the duty payable; once it is paid, the cargo is examined if selected.', docs: ['Duty assessment', 'Duty payment', 'Examination, if selected'] },
        { t: 'Release',
          sea: { ill: 'stamp', d: 'Customs grants Out of Charge, the delivery order is obtained from the shipping line and the container is released from the port or CFS.', docs: ['Out of Charge', 'Delivery order', 'Port / CFS release'] },
          air: { ill: 'stamp', d: 'Customs grants Out of Charge and the cargo is released from the air cargo terminal.', docs: ['Out of Charge', 'Delivery order', 'Terminal release'] } },
        { t: 'Delivery', ill: 'truck', d: 'Cargo is transported from the port or airport to your warehouse, factory or project site.', docs: ['Transport coordination', 'Container movement', 'Delivery to site'] }
      ]
    };
    var stops = $$('.stop-btn', J);
    var stage = $('#stage', J);
    var stageMain = $('.stage-main', stage);
    var stageNum = $('.stage-num', stage), stageH = $('h3', stageMain), stageP = $('p', stageMain), stageUl = $('.stage-docs ul', stage);
    var stageN = $('.stage-n', stage);
    var ills = $$('.ill', stage);
    var cur = 0, timer = null, pinST = null, curIll = null;

    function state() {
      return { dir: $('input[name="dir"]:checked', J).value, mode: $('input[name="mode"]:checked', J).value };
    }
    var isoBlks = $$('.iso-blk', J), iso = $('.iso', J);
    function setProgress(pct) {
      var v = Math.max(0, Math.min(1, pct / 100));
      J.style.setProperty('--p', pct + '%');
      if (iso) iso.style.setProperty('--v', v.toFixed(4));
      isoBlks.forEach(function (b, k) { b.classList.toggle('is-lit', v >= k / (isoBlks.length - 1) - 0.02); });
    }
    function render(i, animate) {
      var s = state(), set = DATA[s.dir], item = set[i];
      var body = item[s.mode] || item;
      var ill = body.ill || item.ill;
      J.setAttribute('data-mode', s.mode); J.setAttribute('data-dir', s.dir);
      stops.forEach(function (b, k) {
        $('.stop-t', b).textContent = set[k].t;
        var on = k === i;
        b.setAttribute('aria-selected', String(on));
        b.tabIndex = on ? 0 : -1;
        b.classList.toggle('is-past', k < i);
      });
      stage.setAttribute('aria-labelledby', stops[i].id);
      stageNum.textContent = two(i + 1);
      if (stageN) stageN.textContent = two(i + 1);
      stageH.textContent = item.t;
      stageP.textContent = body.d;
      stageUl.innerHTML = '';
      body.docs.forEach(function (d) { var li = document.createElement('li'); li.textContent = d; stageUl.appendChild(li); });
      if (ill !== curIll) {
        ills.forEach(function (svg) { svg.classList.toggle('is-on', svg.getAttribute('data-ill') === ill); });
        curIll = ill;
      }
      if (!pinST) setProgress(i / (stops.length - 1) * 100);
      if (animate && !reduce) { stage.classList.remove('stage-anim'); void stage.offsetWidth; stage.classList.add('stage-anim'); }
      cur = i;
    }
    function stopAuto() { if (timer) { clearInterval(timer); timer = null; } }
    function scrollToStage(i) {
      if (!pinST) return;
      var y = pinST.start + (pinST.end - pinST.start) * ((i + 0.5) / stops.length);
      scrollToY(Math.round(y));
    }
    function go(i) { stopAuto(); render(i, true); scrollToStage(i); }
    stops.forEach(function (b, i) {
      b.addEventListener('click', function () { go(i); });
      b.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (i + 1) % stops.length;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (i - 1 + stops.length) % stops.length;
        if (e.key === 'Home') n = 0;
        if (e.key === 'End') n = stops.length - 1;
        if (n !== null) { e.preventDefault(); go(n); stops[n].focus({ preventScroll: true }); }
      });
    });
    $$('input[name="dir"], input[name="mode"]', J).forEach(function (r) {
      r.addEventListener('change', function () { stopAuto(); curIll = null; render(cur, true); });
    });
    render(0, false);

    if (G) {
      // tall desktops hold the whole section; other screens hold the track and stage. Scroll drives the five stages.
      G.matchMedia().add({ desk: '(min-width: 961px) and (min-height: 760px)', small: '(max-width: 960px), (max-height: 759px)' }, function (ctx) {
        var desk = ctx.conditions.desk, scene = $('.j-scene', J);
        J.classList.add(desk ? 'is-pinned-mode' : 'is-scene-mode');
        pinST = ST.create({
          trigger: desk ? J : scene, pin: desk ? $('.journey-pin', J) : scene, start: desk ? 'top top' : 'top 72px',
          end: function () { return '+=' + Math.round(window.innerHeight * (desk ? 2.6 : 2.2)); },
          anticipatePin: 1, invalidateOnRefresh: true, refreshPriority: 3,
          onUpdate: function (self) {
            var p = self.progress;
            var idx = Math.min(stops.length - 1, Math.floor(p * stops.length));
            var v = Math.max(0, Math.min(1, (p * stops.length - 0.5) / (stops.length - 1)));
            setProgress(v * 100); // continuous: the ship sits on block k at the middle of stage k, and reaches stage 5
            if (idx !== cur) render(idx, true);
          }
        });
        return function () {
          J.classList.remove('is-pinned-mode', 'is-scene-mode');
          if (pinST) { pinST.kill(); pinST = null; }
          render(cur, false);
        };
      });
    }

    // smaller screens: play through the stages once, the first time the section is in view
    if (!G && !reduce && 'IntersectionObserver' in window) {
      var jio = new IntersectionObserver(function (en) {
        if (!en[0].isIntersecting) return;
        jio.disconnect();
        if (pinST) return;
        timer = setInterval(function () {
          if (pinST || cur >= stops.length - 1) { stopAuto(); return; }
          render(cur + 1, true);
        }, 2600);
      }, { threshold: 0.45 });
      jio.observe($('.track-wrap', J));
      J.addEventListener('pointerdown', stopAuto);
      J.addEventListener('focusin', stopAuto);
    }
  }

  /* ---------- industries: one cargo type per scroll step ---------- */
  var indSec = $('#industries'), inds = $$('#industries .ind');
  if (inds.length) {
    scrolly({ root: indSec, pin: $('.ind-stage', indSec), n: inds.length, prio: 2, step: function (i) {
      inds.forEach(function (li, k) { li.classList.toggle('is-active', k === i); });
      indSec.style.setProperty('--pacc', getComputedStyle(inds[i]).getPropertyValue('--acc'));
    } });
  }

  /* ---------- V4.2 / V4.3: isometric container. Settles, doors swing open, cargo pops, KPIs count ----------
     Geometry mirrors tools/svg_container.py (static markup = fully open, used without GSAP or with reduced motion). */
  var ct = $('svg.ct');
  if (ct && G) {
    var cS = +ct.getAttribute('data-s'), cOX = +ct.getAttribute('data-ox'), cOY = +ct.getAttribute('data-oy');
    var cL = 6.058, cW = 2.438, cH = 2.591, cC = Math.cos(Math.PI / 6), cPOST = 0.1, cHING = 0.03, cDW = (cW - 2 * cPOST) / 2, cOPEN = 250, cLIFT = 0.52;
    var ctLift = $('.ct-lift', ct), ctSh = $('.ct-sh', ct), ctBack = $('.ct-dr-back', ct), ctFront = $('.ct-dr-front', ct);
    var dR = $('.ct-door[data-side="r"]', ct), dL = $('.ct-door[data-side="l"]', ct);
    var pops = $$('.ct-pop', ct);
    var cP = function (x, y, z) { return [(x - y) * cC * cS + cOX, (x + y) * 0.5 * cS - z * cS + cOY]; };
    var f1 = function (n) { return n.toFixed(1); };
    var leaf = function (side, th) {
      var t = th * Math.PI / 180, px = cL + cHING, py = side === 'l' ? cW + cHING : -cHING;
      var dx = Math.sin(t), dy = side === 'l' ? -Math.cos(t) : Math.cos(t), a0 = cPOST + cHING, a1 = a0 + cDW;
      var A = [px + dx * a0, py + dy * a0], B = [px + dx * a1, py + dy * a1], z0 = cPOST, z1 = cH - cPOST;
      var pts = [cP(A[0], A[1], z0), cP(B[0], B[1], z0), cP(B[0], B[1], z1), cP(A[0], A[1], z1)], area = 0;
      for (var i = 0; i < 4; i++) { var q = pts[(i + 1) % 4]; area += pts[i][0] * q[1] - q[0] * pts[i][1]; }
      return { pts: pts, area: area, px: px, py: py, dx: dx, dy: dy, a0: a0, z0: z0, z1: z1 };
    };
    var sign0 = { l: leaf('l', 0).area > 0, r: leaf('r', 0).area > 0 };
    var drawDoor = function (g, side, th) {
      var o = leaf(side, th), outer = (o.area > 0) === sign0[side];
      var d = 'M' + o.pts.map(function (p) { return f1(p[0]) + ' ' + f1(p[1]); }).join('L') + 'Z', h = '<path class="' + (outer ? 'c-end' : 'c-din') + ' o" d="' + d + '"/>';
      if (outer) {
        var bars = '';
        [0.24, 0.74].forEach(function (f) {
          var u = o.a0 + cDW * f, x = o.px + o.dx * u, y = o.py + o.dy * u, p0 = cP(x, y, o.z0 + 0.06), p1 = cP(x, y, o.z1 - 0.06);
          bars += 'M' + f1(p0[0]) + ' ' + f1(p0[1]) + 'L' + f1(p1[0]) + ' ' + f1(p1[1]);
          var h0 = cP(x, y, o.z0 + 0.52), h1 = cP(x + o.dx * 0.14, y + o.dy * 0.14, o.z0 + 0.52);
          bars += 'M' + f1(h0[0]) + ' ' + f1(h0[1]) + 'L' + f1(h1[0]) + ' ' + f1(h1[1]);
        });
        h += '<path class="bar" d="' + bars + '"/>';
      }
      g.innerHTML = h;
    };
    var clamp01 = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
    var eio = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
    var popBump = function (p, a, b) {
      if (p <= a || p >= b) return 0;
      var t = (p - a) / (b - a);
      return t < 0.42 ? eio(t / 0.42) : 1 - eio((t - 0.42) / 0.58);
    };

    /* V4.3: KPI stats count up with the container doors; screen readers keep static .sr-only values */
    var kpis = [];
    $$('.kpis dd').forEach(function (dd) {
      var valEl = $('.kpi-val', dd);
      if (!valEl) return;
      var tn = valEl.firstChild;
      if (!tn || tn.nodeType !== 3) return;
      var raw = tn.nodeValue.trim(), end = parseInt(raw, 10);
      if (!end) return;
      var pad = raw.length;
      valEl.classList.add('sr-only');
      var anim = document.createElement('span');
      anim.className = 'kpi-anim'; anim.setAttribute('aria-hidden', 'true');
      var numNode = document.createTextNode(pad > 1 ? '00'.slice(0, pad) : '0');
      anim.appendChild(numNode);
      var sup = $('sup', valEl);
      if (sup) anim.appendChild(sup.cloneNode(true));
      dd.appendChild(anim);
      kpis.push({ node: numNode, end: end, pad: pad, last: '' });
    });

    var lastKey = '';
    var ctRender = function (p) {
      var lift = 1 - eio(clamp01(p / 0.26)), thL = cOPEN * eio(clamp01((p - 0.3) / 0.55)), thR = cOPEN * eio(clamp01((p - 0.4) / 0.55));
      var kp = eio(clamp01((p - 0.3) / 0.62));
      var dz0 = 0.11 * popBump(p, 0.56, 0.86);
      var dz1 = 0.12 * popBump(p, 0.61, 0.91);
      var dz2 = dz1 + 0.03 * popBump(p, 0.65, 0.95);
      var dz3 = 0.13 * popBump(p, 0.67, 0.97);
      var key = lift.toFixed(3) + '|' + thL.toFixed(1) + '|' + thR.toFixed(1) + '|' + kp.toFixed(3) + '|' + dz0.toFixed(3) + '|' + dz1.toFixed(3) + '|' + dz2.toFixed(3) + '|' + dz3.toFixed(3);
      if (key === lastKey) return; lastKey = key;
      ctLift.setAttribute('transform', 'translate(0 ' + f1(-lift * cLIFT * cS) + ')');
      ctSh.style.opacity = (1 - 0.65 * lift).toFixed(3);
      drawDoor(dL, 'l', thL); drawDoor(dR, 'r', thR);
      var slot = thR > 90 ? ctBack : ctFront;           // the back leaf passes behind the box once it swings past 90 degrees
      if (dR.parentNode !== slot) { if (slot === ctFront) ctFront.insertBefore(dR, dL); else slot.appendChild(dR); }
      var dzs = [dz0, dz1, dz2, dz3];
      for (var i = 0; i < pops.length; i++) {
        var dz = dzs[i] || 0;
        if (dz > 0.0005) pops[i].setAttribute('transform', 'translate(0 ' + f1(-dz * cS) + ')');
        else if (pops[i].hasAttribute('transform')) pops[i].removeAttribute('transform');
      }
      for (var j = 0; j < kpis.length; j++) {
        var k = kpis[j], s = String(Math.round(k.end * kp));
        while (s.length < k.pad) s = '0' + s;
        if (k.last !== s) { k.last = s; k.node.nodeValue = s; }
      }
    };
    var stGrid = $('.st-grid'), ctFig = $('.ct-frame');
    G.matchMedia().add({ desk: '(min-width: 961px) and (min-height: 700px)', small: '(max-width: 960px), (max-height: 699px)' }, function (cx) {
      var pinEl = cx.conditions.desk ? stGrid : ctFig;
      ctRender(0);
      var st = ST.create({
        trigger: pinEl, pin: pinEl, anticipatePin: 1, invalidateOnRefresh: true, refreshPriority: 4.5,
        start: function () { return 'top ' + Math.max(84, Math.round((window.innerHeight - pinEl.offsetHeight) / 2 + 36)) + 'px'; },
        end: function () { return '+=' + Math.round(window.innerHeight * (cx.conditions.desk ? 1 : 0.9)); },
        onUpdate: function (self) { ctRender(self.progress); },
        onRefresh: function (self) { ctRender(self.progress); }
      });
      return function () { st.kill(); ctRender(1); };
    });
  }

  /* ---------- corridors map ---------- */
  var map = $('.worldmap');
  if (map) {
    if ('IntersectionObserver' in window && !reduce) {
      var mio = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { map.classList.add('is-in'); mio.disconnect(); }
      }, { threshold: 0.3 });
      mio.observe(map);
    } else { map.classList.add('is-in'); }
    var hl = function (r, on) {
      map.classList.toggle('has-hl', on);
      $$('[data-r="' + r + '"]', map).forEach(function (el) { el.classList.toggle('is-hl', on); });
      $$('.cor-list li[data-r="' + r + '"]').forEach(function (el) { el.classList.toggle('is-hl', on); });
    };
    $$('.cor-list li[data-r]').forEach(function (li) {
      var r = li.getAttribute('data-r');
      li.addEventListener('mouseenter', function () { hl(r, true); });
      li.addEventListener('mouseleave', function () { hl(r, false); });
      li.addEventListener('focus', function () { hl(r, true); });
      li.addEventListener('blur', function () { hl(r, false); });
    });

    /* desktop horizontal pinned corridors sequence (prio 2.5, between Journey 3 and Industries 2) */
    var corSec = $('#corridors');
    if (corSec && G) {
      var arcs = $$('.arc', map), corItems = $$('.cor-list li[data-r]', corSec);
      G.matchMedia().add('(min-width: 961px) and (min-height: 720px)', function () {
        corSec.classList.add('is-pinned-seq');
        var setMapX = G.quickSetter(map, 'xPercent', '%');
        var st = ST.create({
          trigger: corSec, pin: true, start: 'top top', end: function () { return '+=' + Math.round(window.innerHeight * 1.8); },
          scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true, refreshPriority: 2.5,
          onUpdate: function (self) {
            var p = self.progress;
            setMapX(-24 * p);
            var n = arcs.length;
            arcs.forEach(function (a, i) {
              var local = Math.max(0, Math.min(1, (p * n - i * 0.75) / 1.15));
              a.style.strokeDashoffset = (1 - local).toFixed(3);
            });
            var activeIdx = Math.min(n - 1, Math.floor(p * n));
            corItems.forEach(function (li, i) { li.classList.toggle('is-hl', i === activeIdx && p > 0.02); });
          }
        });
        return function () {
          st.kill();
          corSec.classList.remove('is-pinned-seq');
          G.set(map, { clearProps: 'transform' });
          arcs.forEach(function (a) { a.style.strokeDashoffset = ''; });
          corItems.forEach(function (li) { li.classList.remove('is-hl'); });
        };
      });
    }
  }

  /* ---------- operations strip: buttons + drag to scroll ---------- */
  var strip = $('#ops-strip');
  if (strip) {
    $$('.strip-ctrl button').forEach(function (b) {
      b.addEventListener('click', function () {
        var d = +b.getAttribute('data-dir');
        strip.scrollBy({ left: d * strip.clientWidth * 0.7, behavior: reduce ? 'auto' : 'smooth' });
      });
    });
    var down = false, sx0 = 0, sl0 = 0, moved = false;
    var opsSec = $('#operations');
    strip.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0 || (opsSec && opsSec.classList.contains('is-reel'))) return;
      down = true; moved = false; sx0 = e.clientX; sl0 = strip.scrollLeft;
    });
    window.addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - sx0;
      if (!moved && Math.abs(dx) > 4) { moved = true; strip.classList.add('is-drag'); }
      if (moved) { strip.scrollLeft = sl0 - dx; e.preventDefault(); }
    });
    window.addEventListener('pointerup', function () {
      if (!down) return;
      down = false;
      if (moved) {
        strip.classList.remove('is-drag');
        var w = strip.querySelector('figure');
        if (w && !reduce) {
          var step = w.getBoundingClientRect().width + 16;
          strip.scrollTo({ left: Math.round(strip.scrollLeft / step) * step, behavior: 'smooth' });
        }
      }
    });
    strip.addEventListener('dragstart', function (e) { e.preventDefault(); });

    // desktop: vertical scroll drives the strip sideways while the section is pinned
    if (G && opsSec) {
      G.matchMedia().add('(min-width: 961px) and (min-height: 720px)', function () {
        opsSec.classList.add('is-reel');
        strip.setAttribute('tabindex', '-1'); strip.removeAttribute('data-cursor'); strip.scrollLeft = 0;
        var figs = $$('figure', strip), rn = $('.reel-n', opsSec), rbar = $('.reel-bar i', opsSec), rhint = $('.reel-progress .label:last-child', opsSec);
        var dist = function () { return Math.max(0, strip.scrollWidth - document.documentElement.clientWidth); };
        var tw = G.to(strip, {
          x: function () { return -dist(); }, ease: 'none',
          scrollTrigger: {
            trigger: opsSec, pin: true, start: 'top top', end: function () { return '+=' + dist(); },
            scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1, refreshPriority: 1,
            onUpdate: function (self) {
              var k = Math.round(self.progress * (figs.length - 1));
              rn.textContent = two(k + 1) + ' / ' + two(figs.length);
              rbar.style.transform = 'scaleX(' + self.progress.toFixed(3) + ')';
              rhint.style.opacity = String(Math.max(0, 1 - self.progress * 1.6).toFixed(2));
            }
          }
        });
        figs.forEach(function (f) {
          var im = $('img', f);
          G.fromTo(im, { xPercent: 0 }, { xPercent: -12, ease: 'none', scrollTrigger: { trigger: f, containerAnimation: tw, start: 'left right', end: 'right left', scrub: true } });
        });
        return function () {
          opsSec.classList.remove('is-reel');
          strip.setAttribute('tabindex', '0');
          if (document.documentElement.classList.contains('has-cursor')) strip.setAttribute('data-cursor', 'Drag');
        };
      });
    }
  }

  /* ---------- enquiry form ---------- */
  var form = $('#enq-form');
  if (form) {
    var status = $('#form-status');
    var EMAIL = 'nandhucargos7@gmail.com', TEL = '+919444047945';
    var val = function (n) { var el = form.elements[n]; return el && typeof el.value === 'string' ? el.value.trim() : ''; };
    var setErr = function (id, msg) {
      var input = $('#f-' + id), err = $('#e-' + id);
      if (err) err.textContent = msg || '';
      if (input) { if (msg) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid'); }
    };
    var validate = function () {
      var ok = true, first = null;
      var name = val('name'), phone = val('phone'), email = val('email');
      setErr('name', ''); setErr('phone', ''); setErr('email', '');
      if (name.length < 2) { setErr('name', 'Please enter your name.'); ok = false; first = first || 'name'; }
      var digits = phone.replace(/[^\d]/g, '');
      if (digits.length < 8 || digits.length > 15) { setErr('phone', 'Please enter a phone number we can call.'); ok = false; first = first || 'phone'; }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { setErr('email', 'Please check the email address.'); ok = false; first = first || 'email'; }
      if (first) $('#f-' + first).focus();
      return ok;
    };
    var summary = function () {
      return [
        'Name: ' + val('name'),
        'Company: ' + (val('company') || '-'),
        'Phone: ' + val('phone'),
        'Email: ' + (val('email') || '-'),
        'Service: ' + (val('service') || '-'),
        'Direction: ' + (val('direction') || '-'),
        'Mode: ' + (val('mode') || '-'),
        '',
        'Cargo details:',
        val('message') || '-'
      ].join('\n');
    };
    var mailtoHref = function () {
      return 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Shipment enquiry from ' + val('name')) + '&body=' + encodeURIComponent(summary());
    };
    var show = function (kind, title, text, withFallback) {
      status.className = 'form-status' + (kind === 'ok' ? ' is-ok' : '');
      status.innerHTML = '';
      var h = document.createElement('h3'); h.textContent = title; status.appendChild(h);
      var p = document.createElement('p'); p.textContent = text; status.appendChild(p);
      if (withFallback) {
        var a = document.createElement('div'); a.className = 'actions';
        a.innerHTML = '<a class="btn btn-dark" data-mail>Email these details</a><a class="btn btn-outline" href="tel:' + TEL + '">Call +91 94440 47945</a>';
        $('[data-mail]', a).setAttribute('href', mailtoHref());
        status.appendChild(a);
      }
      status.hidden = false;
      status.focus({ preventScroll: true });
      status.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
    };
    $$('input, textarea', form).forEach(function (el) {
      el.addEventListener('input', function () { if (el.getAttribute('aria-invalid')) setErr(el.id.replace('f-', ''), ''); });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate()) return;
      var btn = $('button[type="submit"]', form);
      btn.disabled = true;
      var data = {};
      new FormData(form).forEach(function (v, k) { data[k] = typeof v === 'string' ? v.trim() : v; });
      var ctrl = 'AbortController' in window ? new AbortController() : null;
      var to = setTimeout(function () { if (ctrl) ctrl.abort(); }, 15000);
      fetch(form.getAttribute('action'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(data),
        signal: ctrl ? ctrl.signal : undefined
      }).then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok && j.ok === true, j: j }; });
      }).then(function (res) {
        if (res.ok) {
          show('ok', 'Enquiry sent. Thank you.', 'Our team has received your details and will contact you by phone or email.', false);
          form.reset();
        } else {
          show('fallback', 'We could not send this online.', 'Online sending is not available right now. Your details are ready to send by email, or you can call us directly.', true);
        }
      }).catch(function () {
        show('fallback', 'We could not send this online.', 'Please check your connection, or send your details by email or phone instead.', true);
      }).then(function () { clearTimeout(to); btn.disabled = false; });
    });
  }

  /* ---------- gallery + lightbox ---------- */
  var grid = $('#g-grid');
  if (grid) {
    var items = $$('.g-item', grid), gEmpty = $('#g-empty');
    var filterBtns = $$('.filters button');
    filterBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-k'), shown = 0;
        filterBtns.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        items.forEach(function (it) {
          var hide = !(k === 'all' || it.getAttribute('data-c') === k);
          it.hidden = hide;
          if (!hide) shown++;
        });
        if (gEmpty) gEmpty.hidden = shown > 0;
        if (ST) ST.refresh();
      });
    });
    var lb = $('#lightbox'), lbImg = $('#lb-img'), lbCap = $('#lb-cap'), lbCount = $('#lb-count');
    var list = [], pos = 0, opener = null, flipping = false;
    var showLb = function () {
      var it = list[pos];
      lbImg.src = it.getAttribute('data-full');
      lbImg.alt = $('img', it).alt;
      lbCap.textContent = it.getAttribute('data-cap');
      lbCount.textContent = (pos + 1) + ' / ' + list.length;
    };
    var step = function (d) { pos = (pos + d + list.length) % list.length; showLb(); };
    var flipOpen = function (it) {
      var thumb = $('img', it), srcRect = thumb && !reduce ? thumb.getBoundingClientRect() : null;
      if (!srcRect || !G) {
        if (typeof lb.showModal === 'function') lb.showModal(); else lb.setAttribute('open', '');
        lockScroll(true); return;
      }
      lb.classList.add('is-flipping');
      if (typeof lb.showModal === 'function') lb.showModal(); else lb.setAttribute('open', '');
      lockScroll(true);
      var clone = document.createElement('img');
      clone.className = 'lb-clone'; clone.src = thumb.currentSrc || thumb.src; clone.alt = '';
      clone.style.left = srcRect.left + 'px'; clone.style.top = srcRect.top + 'px';
      clone.style.width = srcRect.width + 'px'; clone.style.height = srcRect.height + 'px';
      // Append inside the top-layer <dialog> so it renders above the lightbox backdrop
      lb.appendChild(clone);
      var runOpen = function () {
        var dst = lbImg.getBoundingClientRect();
        if (!dst.width || !dst.height) {
          var vw = window.innerWidth * 0.84, vh = window.innerHeight - 144;
          var ratio = (thumb.naturalWidth && thumb.naturalHeight) ? thumb.naturalWidth / thumb.naturalHeight : (srcRect.width / Math.max(1, srcRect.height));
          var w = Math.min(vw, vh * ratio), h = w / ratio;
          dst = { left: (window.innerWidth - w) / 2, top: (window.innerHeight - h) / 2, width: w, height: h };
        }
        G.to(clone, {
          left: dst.left, top: dst.top, width: dst.width, height: dst.height,
          duration: 0.38, ease: 'power3.out',
          onComplete: function () { lb.classList.remove('is-flipping'); if (clone.parentNode) clone.parentNode.removeChild(clone); }
        });
      };
      requestAnimationFrame(runOpen);
    };
    var closeLb = function () {
      if (flipping) return;
      var activeItem = list[pos], thumb = activeItem && !activeItem.hidden && !reduce ? $('img', activeItem) : null;
      if (thumb) {
        var pre = thumb.getBoundingClientRect();
        if (pre.bottom < 0 || pre.top > window.innerHeight) activeItem.scrollIntoView({ block: 'nearest', behavior: 'instant' });
      }
      var dstRect = thumb ? thumb.getBoundingClientRect() : null;
      var srcRect = lbImg ? lbImg.getBoundingClientRect() : null;
      if (!dstRect || !srcRect || !srcRect.width || !G) { lb.close(); return; }
      flipping = true;
      lb.classList.add('is-flipping');
      var clone = document.createElement('img');
      clone.className = 'lb-clone'; clone.src = lbImg.currentSrc || lbImg.src; clone.alt = '';
      clone.style.left = srcRect.left + 'px'; clone.style.top = srcRect.top + 'px';
      clone.style.width = srcRect.width + 'px'; clone.style.height = srcRect.height + 'px';
      lb.appendChild(clone);
      G.to(clone, {
        left: dstRect.left, top: dstRect.top, width: dstRect.width, height: dstRect.height,
        duration: 0.32, ease: 'power2.inOut',
        onComplete: function () {
          lb.classList.remove('is-flipping');
          if (clone.parentNode) clone.parentNode.removeChild(clone);
          flipping = false;
          lb.close();
        }
      });
    };
    items.forEach(function (it) {
      it.addEventListener('click', function () {
        list = items.filter(function (x) { return !x.hidden; });
        pos = list.indexOf(it); opener = it; showLb(); flipOpen(it);
      });
    });
    $('#lb-close').addEventListener('click', closeLb);
    $('#lb-prev').addEventListener('click', function () { step(-1); });
    $('#lb-next').addEventListener('click', function () { step(1); });
    lb.addEventListener('cancel', function (e) { e.preventDefault(); closeLb(); });
    lb.addEventListener('close', function () { lockScroll(false); if (opener) opener.focus(); });
    lb.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    });
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target.classList.contains('lb-stage')) closeLb(); });
    var tx = 0;
    lb.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) { var dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1); });
  }

  // decorative extras: desktop pointers only, so phones spend their time on the scroll-driven sections
  if (G && window.matchMedia('(hover: hover) and (min-width: 961px)').matches) {
    /* photographs lean into fast scrolling, then settle */
    var skY = $$('.ind .photo, .company-photos .photo'), skX = $$('.ops-strip .photo');
    if (skY.length || skX.length) {
      var sk = { v: 0 }, clampSk = G.utils.clamp(-6, 6);
      var setSkY = skY.length ? G.quickSetter(skY, 'skewY', 'deg') : null;
      var setSkX = skX.length ? G.quickSetter(skX, 'skewX', 'deg') : null;
      var applySk = function () { if (setSkY) setSkY(sk.v * 0.6); if (setSkX) setSkX(-sk.v); };
      ST.create({
        start: 0, end: 'max',
        onUpdate: function (self) {
          var v = clampSk(self.getVelocity() / -320);
          if (Math.abs(v) > Math.abs(sk.v)) {
            sk.v = v; applySk();
            G.to(sk, { v: 0, duration: 0.8, ease: 'power3', overwrite: true, onUpdate: applySk });
          }
        }
      });
    }

    /* dark chapters open out from the page edges as they arrive */
    $$('.journey, #operations, #enquiry').forEach(function (sec) {
      G.fromTo(sec, { clipPath: 'inset(0% 4% 0% 4%)' }, {
        clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
        scrollTrigger: { trigger: sec, start: 'top bottom', end: 'top 30%', scrub: true }
      });
    });

    /* section labels decode like a departure board when they arrive */
    var SCR = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#';
    var scramble = function (el) {
      var fin = el.textContent, len = fin.length, t0 = null, dur = 600 + len * 16;
      var step = function (now) {
        if (t0 === null) t0 = now;
        var p = Math.min(1, (now - t0) / dur), out = '';
        for (var i = 0; i < len; i++) {
          var ch = fin.charAt(i);
          out += (ch === ' ' || i < p * len) ? ch : SCR.charAt((Math.random() * SCR.length) | 0);
        }
        el.textContent = p < 1 ? out : fin;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    $$('.sec-head').forEach(function (sh) {
      var labels = $$('.label', sh).filter(function (l) { return !l.children.length && l.textContent.trim(); });
      ST.create({ trigger: sh, start: 'top 92%', once: true, onEnter: function () { labels.forEach(scramble); } });
    });
  }

  /* ---------- rolling labels on links and buttons (hover devices) ---------- */
  if (window.matchMedia('(hover: hover)').matches) {
    $$('.btn, .nav a, .foot-cols a, .header-phone').forEach(function (el) {
      var tn = null;
      for (var i = 0; i < el.childNodes.length; i++) {
        var c = el.childNodes[i];
        if (c.nodeType === 3 && c.nodeValue.trim()) { tn = c; break; }
      }
      if (!tn) return;
      var o = document.createElement('span'), inn = document.createElement('span');
      o.className = 'tr'; inn.className = 'tr-i'; inn.textContent = tn.nodeValue.trim();
      o.appendChild(inn);
      el.replaceChild(o, tn);
    });
  }

  /* ---------- custom cursor + magnetic CTAs (mouse only) ---------- */
  if (G && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    docEl.classList.add('has-cursor');
    $$('.g-item').forEach(function (el) { el.setAttribute('data-cursor', 'View'); });
    $$('a[href^="tel:"]').forEach(function (el) { el.setAttribute('data-cursor', 'Call'); });
    var stripEl = $('#ops-strip');
    if (stripEl && !stripEl.closest('.is-reel')) stripEl.setAttribute('data-cursor', 'Drag');
    var cursorEl = document.createElement('div');
    cursorEl.className = 'cursor is-out'; cursorEl.setAttribute('aria-hidden', 'true');
    cursorEl.innerHTML = '<span class="c-dot"><i></i></span><span class="c-follow"><span class="c-ring"></span><span class="c-label"></span></span>';
    document.body.appendChild(cursorEl);
    var cDot = $('.c-dot', cursorEl), cFol = $('.c-follow', cursorEl), cLab = $('.c-label', cursorEl);
    var cdx = G.quickSetter(cDot, 'x', 'px'), cdy = G.quickSetter(cDot, 'y', 'px');
    var cfx = G.quickTo(cFol, 'x', { duration: 0.5, ease: 'power3' }), cfy = G.quickTo(cFol, 'y', { duration: 0.5, ease: 'power3' });
    var C_LINK = 'a, button, summary, select, [role="tab"]';
    var C_TEXT = 'input:not([type="radio"]):not([type="checkbox"]), textarea';
    var C_DARK = '.ink, .hero, .site-footer, .site-header, .mobile-menu, .page-hero, .callbar, .loader';
    var C_LIGHT = '.enq-form, .marquee';
    var lastTarget = null;
    var classify = function (t) {
      var media = t.closest('[data-cursor]'), isText = !!t.closest(C_TEXT);
      cursorEl.classList.toggle('is-text', isText);
      cursorEl.classList.toggle('is-media', !!media && !isText);
      cursorEl.classList.toggle('is-link', !media && !isText && !!t.closest(C_LINK));
      if (media) { var l = media.getAttribute('data-cursor'); if (cLab.textContent !== l) cLab.textContent = l; }
      if (docEl.classList.contains('has-page-bg') && !t.closest('.enq-form, .marquee, .site-header, .mobile-menu, .callbar, .loader') && !(window.innerWidth <= 960 && t.closest('.services.is-scrolly .svc'))) {
        cursorEl.classList.toggle('on-light', docEl.classList.contains('page-light'));
      } else {
        cursorEl.classList.toggle('on-light', !!t.closest(C_LIGHT) || !t.closest(C_DARK));
      }
    };
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      cdx(e.clientX); cdy(e.clientY); cfx(e.clientX); cfy(e.clientY);
      cursorEl.classList.remove('is-out');
      if (e.target !== lastTarget && e.target && e.target.closest) { lastTarget = e.target; classify(e.target); }
    }, { passive: true });
    // content moves under a still pointer while scrolling: re-check what is beneath it
    window.addEventListener('scroll', function () { lastTarget = null; }, { passive: true });
    window.addEventListener('pointerdown', function () { cursorEl.classList.add('is-down'); });
    window.addEventListener('pointerup', function () { cursorEl.classList.remove('is-down'); });
    docEl.addEventListener('mouseleave', function () { cursorEl.classList.add('is-out'); });

    $$('.hero-actions .btn, .foot-cta .btn, .journey-note .btn, .header-cta .btn, .g-cta .btn, .strip-ctrl button, .kpis > div').forEach(function (btn) {
      var mx = G.quickTo(btn, 'x', { duration: 0.6, ease: 'power3' }), my = G.quickTo(btn, 'y', { duration: 0.6, ease: 'power3' });
      btn.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse') return;
        var r = btn.getBoundingClientRect();
        mx((e.clientX - r.left - r.width / 2) * 0.22); my((e.clientY - r.top - r.height / 2) * 0.35);
      });
      btn.addEventListener('pointerleave', function () { mx(0); my(0); });
    });

    /* V4.3: container mouse-tilt (desktop only, independent of scroll) */
    var ctStage = $('.ct-stage'), ctSvg = ctStage && $('.ct', ctStage);
    if (ctStage && ctSvg) {
      var rtx = G.quickTo(ctSvg, 'rotationX', { duration: 0.5, ease: 'power3' });
      var rty = G.quickTo(ctSvg, 'rotationY', { duration: 0.5, ease: 'power3' });
      ctStage.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse') return;
        var r = ctStage.getBoundingClientRect();
        var nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
        rty(nx * 6); rtx(-ny * 6);
      });
      ctStage.addEventListener('pointerleave', function () { rtx(0); rty(0); });
    }

    /* V4.3: floating hover preview on services list */
    var svcPrev = $('.svc-preview'), svcPrevImg = svcPrev && $('img', svcPrev);
    if (svcPrev && svcPrevImg && svcs.length) {
      var spx = G.quickTo(svcPrev, 'x', { duration: 0.35, ease: 'power3' });
      var spy = G.quickTo(svcPrev, 'y', { duration: 0.35, ease: 'power3' });
      svcs.forEach(function (li) {
        var idx = +li.getAttribute('data-img');
        li.addEventListener('pointerenter', function (e) {
          if (e.pointerType !== 'mouse' || !plateImgs[idx]) return;
          svcPrevImg.src = plateImgs[idx].getAttribute('src');
          svcPrev.classList.add('is-on');
        });
        li.addEventListener('pointermove', function (e) {
          if (e.pointerType !== 'mouse') return;
          spx(e.clientX + 24); spy(e.clientY - 40);
        });
        li.addEventListener('pointerleave', function () { svcPrev.classList.remove('is-on'); });
      });
    }
  }

  /* V4.3: heading crop-scroll, variable-font weight shift (on scroll only, zero load layout), crane vignette, footer finale */
  if (G) {
    $$('.sec-crop .h2').forEach(function (h) {
      var setX = G.quickSetter(h, 'xPercent', '%');
      ST.create({
        trigger: h, start: 'top bottom', end: 'bottom top',
        onUpdate: function (self) { setX(2.5 - 5 * self.progress); }
      });
    });
    $$('main .h2').forEach(function (h) {
      var lastW = 0;
      ST.create({
        trigger: h, start: 'top 92%', end: 'top 32%',
        onUpdate: function (self) {
          var w = Math.round(620 + 180 * self.progress);
          if (w !== lastW) { lastW = w; h.style.fontWeight = String(w); }
        }
      });
    });

    /* isometric gantry crane vignette in #why animates trolley + container drop on scroll */
    var whySec = $('#why'), crTrolley = $('.cr-trolley', whySec), crDrop = $('.cr-drop', whySec);
    if (whySec && crTrolley && crDrop) {
      var setTX = G.quickSetter(crTrolley, 'x', 'px'), setDY = G.quickSetter(crDrop, 'y', 'px');
      ST.create({
        trigger: whySec, start: 'top 80%', end: 'bottom 45%',
        onUpdate: function (self) {
          setTX(-24 + 42 * self.progress);
          setDY(-18 + 26 * self.progress);
        }
      });
    }

    /* footer finale: full-screen "Let's clear your cargo" pinned with footer sheet sliding up beneath (prio 0.5) */
    var footerEl = $('.site-footer'), finaleEl = $('.foot-finale', footerEl), sheetEl = $('.foot-sheet', footerEl);
    if (footerEl && finaleEl && sheetEl) {
      G.matchMedia().add('(min-width: 961px) and (min-height: 700px)', function () {
        footerEl.classList.add('has-finale');
        var setY = G.quickSetter(sheetEl, 'y', 'px');
        setY(72);
        var st = ST.create({
          trigger: finaleEl, pin: true, start: 'top top', end: '+=55%',
          anticipatePin: 1, invalidateOnRefresh: true, refreshPriority: 0.5,
          onUpdate: function (self) { setY(72 * (1 - self.progress)); }
        });
        return function () {
          footerEl.classList.remove('has-finale');
          st.kill();
          G.set(sheetEl, { clearProps: 'transform' });
        };
      });
    }
  }
  var secTicker = $('.sec-ticker'), numberedSecs = $$('main > .section[id]');
  if (secTicker && numberedSecs.length && 'IntersectionObserver' in window) {
    var secIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var idx = numberedSecs.indexOf(en.target);
        if (idx >= 0) secTicker.textContent = two(idx + 1) + ' / ' + two(numberedSecs.length);
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    numberedSecs.forEach(function (s) { secIO.observe(s); });
  }
  if (!reduce) {
    var origTitle = document.title;
    document.addEventListener('visibilitychange', function () {
      document.title = document.hidden ? 'Your cargo is waiting — Nandhu Cargos' : origTitle;
    });
  }

  /* ---------- V4.3: page-wide colour transitions + persistent scroll-progress mark ---------- */
  if (G) {
    var heroBand = $('.hero'), compBand = $('#company');
    if (heroBand && compBand) {
      docEl.classList.add('has-page-bg');
      var THEMES = {
        ink: [13, 15, 52],
        paper: [240, 237, 226],
        white: [250, 249, 245],
        paper2: [230, 226, 213]
      };
      var bands = [
        { el: heroBand, key: 'ink' },
        { el: compBand, key: 'paper' },
        { el: $('#services'), key: 'white' },
        { el: $('#process'), key: 'ink' },
        { el: $('#corridors'), key: 'ink' },
        { el: $('#industries'), key: 'paper' },
        { el: $('#operations'), key: 'ink' },
        { el: $('#why'), key: 'paper2' },
        { el: $('#faq'), key: 'paper' },
        { el: $('#enquiry'), key: 'ink' },
        { el: $('.site-footer'), key: 'ink' }
      ].filter(function (b) { return !!b.el; });

      bands.forEach(function (b) {
        b.st = ST.create({ trigger: b.el, start: 'top 52%', refreshPriority: -1 });
      });

      var rgb = { r: THEMES.ink[0], g: THEMES.ink[1], b: THEMES.ink[2] };
      var curTheme = 'ink', lastLight = null;
      var mixC = function (a, b, k) {
        var t = k < 0 ? 0 : k > 1 ? 1 : k;
        return 'rgb(' + Math.round(a[0] + (b[0] - a[0]) * t) + ',' + Math.round(a[1] + (b[1] - a[1]) * t) + ',' + Math.round(a[2] + (b[2] - a[2]) * t) + ')';
      };
      var srgb = function (c) { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
      var applyTheme = function () {
        var r = rgb.r, g = rgb.g, b = rgb.b;
        var L = 0.2126 * srgb(r) + 0.7152 * srgb(g) + 0.0722 * srgb(b);
        var light = L > 0.181;
        var rs = docEl.style;
        rs.setProperty('--page-bg', 'rgb(' + Math.round(r) + ',' + Math.round(g) + ',' + Math.round(b) + ')');
        if (!light) {
          // dark side: keep WCAG AA (>= 4.5:1) by lifting fg/muted/accent toward white as bg lightens
          var kd = (L - 0.02) / 0.161;
          var km = kd < 0 ? 0 : kd * 1.4;
          rs.setProperty('--page-fg', mixC([236, 238, 248], [255, 255, 255], kd));
          rs.setProperty('--page-muted', mixC([163, 168, 198], [255, 255, 255], km));
          rs.setProperty('--page-soft', mixC([200, 203, 226], [255, 255, 255], kd));
          rs.setProperty('--page-heading', mixC([236, 238, 248], [255, 255, 255], kd));
          rs.setProperty('--page-accent', mixC([163, 213, 44], [255, 255, 255], kd));
          rs.setProperty('--page-rule', 'rgba(236,238,248,.14)');
          rs.setProperty('--page-rule-strong', 'rgba(236,238,248,.36)');
          rs.setProperty('--page-map-dot', 'rgba(236,238,248,.42)');
        } else {
          // light side: start at pure black right past midpoint and ease into navy/ink/muted
          var kl = (L - 0.181) / 0.419;
          var kms = (L - 0.35) / 0.35;
          rs.setProperty('--page-fg', mixC([0, 0, 0], [19, 21, 58], kl));
          rs.setProperty('--page-muted', mixC([0, 0, 0], [83, 86, 110], kms));
          rs.setProperty('--page-soft', mixC([0, 0, 0], [58, 61, 86], kms));
          rs.setProperty('--page-heading', mixC([0, 0, 0], [30, 33, 89], kl));
          rs.setProperty('--page-accent', mixC([0, 0, 0], [76, 102, 9], kms));
          rs.setProperty('--page-rule', 'rgba(19,21,58,.14)');
          rs.setProperty('--page-rule-strong', 'rgba(19,21,58,.4)');
          rs.setProperty('--page-map-dot', 'rgba(19,21,58,.25)');
        }
        if (light !== lastLight) {
          lastLight = light;
          docEl.classList.toggle('page-light', light);
        }
      };
      applyTheme();

      var syncTheme = function (self) {
        var y = self ? self.scroll() : window.scrollY;
        var next = bands[0].key;
        for (var i = 1; i < bands.length; i++) {
          if (bands[i].st.start <= y + 1) next = bands[i].key;
          else break;
        }
        if (next === curTheme) return;
        curTheme = next;
        var tgt = THEMES[next];
        G.to(rgb, {
          r: tgt[0], g: tgt[1], b: tgt[2],
          duration: 0.48, ease: 'power2.inOut', overwrite: true,
          onUpdate: applyTheme
        });
      };

      ST.create({
        start: 0, end: 'max', refreshPriority: -2,
        onUpdate: syncTheme, onRefresh: syncTheme
      });
    }

    var pMark = $('.page-mark');
    if (pMark) {
      var pmFill = $('.pm-fill', pMark), pmShip = $('.pm-ship', pMark);
      var pmTravel = 0, pmDesk = false;
      var measureMark = function () {
        pmDesk = window.innerWidth >= 961;
        if (pmDesk && pmShip) pmTravel = Math.max(0, pMark.clientHeight - pmShip.offsetHeight);
      };
      var renderMark = function (p) {
        var v = p < 0 ? 0 : p > 1 ? 1 : p;
        if (pmDesk) {
          if (pmFill) pmFill.style.transform = 'scaleY(' + v.toFixed(4) + ')';
          if (pmShip) pmShip.style.transform = 'translate3d(0,' + (v * pmTravel).toFixed(1) + 'px,0)';
        } else {
          if (pmFill) pmFill.style.transform = 'scaleX(' + v.toFixed(4) + ')';
        }
      };
      docEl.classList.add('has-page-mark');
      measureMark();
      ST.create({
        start: 0, end: 'max', refreshPriority: -2,
        onRefresh: function (self) { measureMark(); renderMark(self.progress); },
        onUpdate: function (self) { renderMark(self.progress); }
      });
    }
  }

  /* recalc trigger positions once fonts and images settle */
  if (ST) {
    window.addEventListener('load', function () { ST.refresh(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ST.refresh(); });
  }
})();
