/* mobile-ui.js — bottom tab bar: active trail, ripple, double tap to top */

(function () {
  'use strict';

  var bar = document.querySelector('.m-tabbar');
  if (!bar) return;

  var items = bar.querySelectorAll('.m-tabbar__item');
  if (!items.length) return;

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var STORE_KEY = 'm-tabbar-idx';

  var activeIndex = 0;
  for (var i = 0; i < items.length; i++) {
    if (items[i].classList.contains('is-active')) { activeIndex = i; break; }
  }

  var glowNow = null;
  var rafId = 0;

  function centerOf(index) {
    var it = items[index];
    if (!it) return null;
    var barRect = bar.getBoundingClientRect();
    var r = it.getBoundingClientRect();
    if (!barRect.width) return null;
    return r.left - barRect.left + r.width / 2;
  }

  function setGlow(px) {
    glowNow = px;
    bar.style.setProperty('--tab-glow', px.toFixed(1) + 'px');
  }

  function easeInOut(p) {
    return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  }

  function slideGlow(to, dur) {
    if (to === null) return;
    if (glowNow === null || reduce) { setGlow(to); return; }
    var from = glowNow;
    var dist = Math.abs(to - from);
    if (dist < 2) { setGlow(to); return; }
    var d = dur || Math.min(760, 460 + dist * 0.6);
    var t0 = window.performance.now();
    var settled = false;
    if (rafId) window.cancelAnimationFrame(rafId);

    function settle() {
      if (settled) return;
      settled = true;
      setGlow(to);
    }

    function step(t) {
      var p = Math.min(1, (t - t0) / d);
      setGlow(from + (to - from) * easeInOut(p));
      if (p < 1) {
        rafId = window.requestAnimationFrame(step);
      } else {
        rafId = 0;
        settled = true;
      }
    }
    rafId = window.requestAnimationFrame(step);

    window.setTimeout(settle, d + 160);
  }

  function placeGlow(animateFromLast) {
    var target = centerOf(activeIndex);
    if (target === null) return;

    var last = null;
    try { last = window.sessionStorage.getItem(STORE_KEY); } catch (err) { last = null; }

    var fromIndex = last === null ? activeIndex : parseInt(last, 10);
    if (isNaN(fromIndex)) fromIndex = activeIndex;

    if (animateFromLast && fromIndex !== activeIndex) {
      var from = centerOf(fromIndex);
      if (from !== null) {
        setGlow(from);
        var kicked = false;
        var kick = function () {
          if (kicked) return;
          kicked = true;
          slideGlow(target);
        };
        window.requestAnimationFrame(function () {
          window.requestAnimationFrame(kick);
        });
        window.setTimeout(kick, 80);
      } else {
        setGlow(target);
      }
    } else {
      setGlow(target);
    }

    try { window.sessionStorage.setItem(STORE_KEY, String(activeIndex)); } catch (err) {}
  }

  placeGlow(!reduce);

  window.addEventListener('resize', function () {
    if (rafId) { window.cancelAnimationFrame(rafId); rafId = 0; }
    var c = centerOf(activeIndex);
    if (c !== null) setGlow(c);
  }, { passive: true });

  var activeItem = items[activeIndex];
  if (activeItem && !reduce) {
    activeItem.classList.add('is-enter');
    window.setTimeout(function () {
      activeItem.classList.remove('is-enter');
    }, 680);
  }

  function makeRipple(item, x, y) {
    if (reduce) return;
    var rect = item.getBoundingClientRect();
    var size = Math.max(rect.width, rect.height) * 1.9;
    var dot = document.createElement('span');
    dot.className = 'm-tabbar__ripple';
    dot.style.width = size + 'px';
    dot.style.height = size + 'px';
    dot.style.left = (x - rect.left) + 'px';
    dot.style.top = (y - rect.top) + 'px';
    item.appendChild(dot);
    window.setTimeout(function () {
      if (dot.parentNode) dot.parentNode.removeChild(dot);
    }, 640);
  }

  bar.addEventListener('pointerdown', function (e) {
    var item = e.target.closest ? e.target.closest('.m-tabbar__item') : null;
    if (!item) return;
    makeRipple(item, e.clientX, e.clientY);
    item.classList.remove('is-tapped');
    void item.offsetWidth;
    item.classList.add('is-tapped');
    window.setTimeout(function () {
      item.classList.remove('is-tapped');
    }, 590);
  }, { passive: true });

  var lastActiveTap = 0;
  var DOUBLE_MS = 340;

  function backToTop() {
    try {
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    } catch (err) {
      window.scrollTo(0, 0);
    }

    var it = items[activeIndex];
    if (!it || reduce) return;
    it.classList.remove('is-totop');
    void it.offsetWidth;
    it.classList.add('is-totop');
    window.setTimeout(function () { it.classList.remove('is-totop'); }, 560);
  }

  bar.addEventListener('click', function (e) {
    var item = e.target.closest ? e.target.closest('.m-tabbar__item') : null;
    if (!item) return;
    if (item.classList.contains('is-active')) {
      e.preventDefault();
      var now = Date.now();
      if (now - lastActiveTap < DOUBLE_MS) {
        lastActiveTap = 0;
        backToTop();
      } else {
        lastActiveTap = now;
      }
      return;
    }
    lastActiveTap = 0;
    if (reduce || e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
    var href = item.getAttribute('href');
    if (!href) return;
    e.preventDefault();
    window.setTimeout(function () {
      window.location.href = href;
    }, 170);
  });

  if (!reduce) {
    var scrollTimer = 0;
    window.addEventListener('scroll', function () {
      bar.classList.add('is-scrolling');
      window.clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(function () {
        bar.classList.remove('is-scrolling');
      }, 340);
    }, { passive: true });
  }
})();
