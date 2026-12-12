/* reel.js — pinned horizontal reel driver */

(function () {
  'use strict';

  var section = document.querySelector('[data-reel]');
  if (!section) return;

  var stage = section.querySelector('.m-reel__stage');
  var viewport = section.querySelector('.m-reel__viewport');
  var track = section.querySelector('.m-reel__track');
  var fill = section.querySelector('.m-reel__fill');
  var curEl = section.querySelector('.m-reel__cur');
  if (!stage || !viewport || !track) return;

  document.documentElement.classList.add('has-reel');

  var total = track.querySelectorAll('.m-reel__item').length;
  if (!total) return;

  var RATIO = 0.35;
  var MOUSE = 56;

  var pinned = false;
  var maxX = 0;
  var docTop = 0;
  var travel = 1;
  var x = 0;
  var mo = 0;
  var lastIdx = 0;

  var mqNarrow = window.matchMedia('(max-width: 900px)');
  var mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  function enabled() {
    return window.innerWidth > 900 && !mqReduced.matches;
  }

  function offsetTop(el) {
    var t = 0;
    while (el) { t += el.offsetTop; el = el.offsetParent; }
    return t;
  }

  function apply() {
    track.style.transform = 'translate3d(' + (x + mo).toFixed(2) + 'px,0,0)';
  }

  function progress() {
    var y = window.pageYOffset || document.documentElement.scrollTop;
    var p = (y - docTop) / travel;
    return p < 0 ? 0 : p > 1 ? 1 : p;
  }

  function renderBar(p) {
    if (fill) fill.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    if (curEl) {
      var i = Math.min(total, Math.max(1, Math.ceil(p * total)));
      if (i !== lastIdx) {
        lastIdx = i;
        curEl.textContent = (i < 10 ? '0' : '') + i;
      }
    }
  }

  function update() {
    if (!pinned) return;
    var p = progress();
    x = -p * maxX;
    apply();
    renderBar(p);
    if (p > 0.015) section.classList.add('is-moved');
    else section.classList.remove('is-moved');
  }

  function measure() {
    pinned = enabled();
    section.classList.toggle('is-pinned', pinned);

    if (!pinned) {
      section.style.height = '';
      track.style.transform = '';
      x = 0;
      mo = 0;
      return;
    }

    var pad = parseFloat(window.getComputedStyle(track).paddingLeft) || 0;
    MOUSE = Math.max(18, Math.min(56, pad - 10));

    maxX = Math.max(0, track.scrollWidth - viewport.clientWidth);
    if (maxX < 2) {
      pinned = false;
      section.classList.remove('is-pinned');
      section.style.height = '';
      return;
    }

    var stageH = stage.offsetHeight || window.innerHeight;
    section.style.height = Math.round(stageH + maxX * RATIO) + 'px';
    docTop = offsetTop(section);
    travel = Math.max(1, section.offsetHeight - stageH);

    update();
  }

  window.addEventListener('scroll', update, { passive: true });

  window.addEventListener('mousemove', function (e) {
    if (!pinned) return;
    var n = (e.clientX / window.innerWidth - 0.5) * 2;
    var next = -n * MOUSE;
    if (next === mo) return;
    mo = next;
    apply();
  }, { passive: true });

  document.addEventListener('mouseleave', function () {
    if (!mo) return;
    mo = 0;
    apply();
  });

  var skip = section.querySelector('.m-reel__skip');
  if (skip) {
    skip.addEventListener('click', function () {
      if (!pinned) return;
      window.scrollTo({ top: docTop + travel + 4, behavior: 'smooth' });
    });
  }

  var rt = 0;
  window.addEventListener('resize', function () {
    window.clearTimeout(rt);
    rt = window.setTimeout(measure, 180);
  }, { passive: true });

  if (mqReduced.addEventListener) {
    mqReduced.addEventListener('change', measure);
    mqNarrow.addEventListener('change', measure);
  }

  window.addEventListener('load', measure);

  measure();
})();
