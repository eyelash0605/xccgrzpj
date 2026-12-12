/* lightbox.js — lightbox: open, prev / next, keyboard, swipe */

(function () {
  'use strict';

  var lb = document.getElementById('reel-lightbox') || document.getElementById('lightbox');
  if (!lb) return;

  var stage = lb.querySelector('.m-lb__stage');
  var img = lb.querySelector('.m-lb__img');
  var closeBtn = lb.querySelector('.m-lb__close');
  var prevBtn = lb.querySelector('.m-lb__nav--prev');
  var nextBtn = lb.querySelector('.m-lb__nav--next');
  var countEl = lb.querySelector('.m-lb__count');
  if (!stage || !img) return;

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var GROUPS = [
    '.m-reel__item img',
    '.m-hero-strip__item img',
    '.m-case__shot img'
  ];
  var groups = GROUPS.map(function (sel) {
    return Array.prototype.slice.call(document.querySelectorAll(sel));
  }).filter(function (arr) { return arr.length; });

  var allImgs = groups.reduce(function (a, g) { return a.concat(g); }, []);
  if (!allImgs.length) return;

  var curGroup = null, cur = 0;
  var isOpen = false;
  var lastFocus = null;
  var scrollY = 0;

  function groupOf(el) {
    for (var g = 0; g < groups.length; g++) {
      var i = groups[g].indexOf(el);
      if (i >= 0) return { gi: g, idx: i };
    }
    return null;
  }
  function group() { return groups[curGroup] || []; }
  function srcOf(i) { return group()[i].src; }
  function altOf(i) { return group()[i].alt || '作品图片 ' + (i + 1); }

  function renderCount() {
    if (!countEl) return;
    var total = group().length;
    countEl.innerHTML = '<b>' + (cur + 1 < 10 ? '0' : '') + (cur + 1) + '</b> / ' +
                        (total < 10 ? '0' : '') + total;
  }

  function load(i) {
    var total = group().length;
    cur = (i + total) % total;
    img.classList.remove('is-ready');
    var pre = new Image();
    pre.onload = function () {
      img.src = pre.src;
      img.alt = altOf(cur);
      img.classList.add('is-ready');
    };
    pre.onerror = function () { img.classList.add('is-ready'); };
    pre.src = srcOf(cur);
    renderCount();

    if (total > 1) {
      [cur + 1, cur - 1].forEach(function (n) {
        n = (n + total) % total;
        if (n !== cur) { var p = new Image(); p.src = srcOf(n); }
      });
    }
    updateNav();
  }

  function updateNav() {
    var single = group().length < 2;
    if (prevBtn) prevBtn.hidden = single;
    if (nextBtn) nextBtn.hidden = single;
  }

  function lockScroll() {
    scrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.position = 'fixed';
    document.body.style.top = (-scrollY) + 'px';
    document.body.style.left = '0';
    document.body.style.right = '0';
    document.body.style.width = '100%';
  }
  function unlockScroll() {
    document.documentElement.style.overflow = '';
    document.body.style.position = '';
    document.body.style.top = '';
    document.body.style.left = '';
    document.body.style.right = '';
    document.body.style.width = '';
    window.scrollTo(0, scrollY);
  }

  function showAt(gi, idx) {
    lastFocus = document.activeElement;
    curGroup = gi;
    isOpen = true;
    load(idx);
    lb.classList.add('is-open');
    lb.setAttribute('aria-hidden', 'false');
    lockScroll();
    if (closeBtn) closeBtn.focus({ preventScroll: true });
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;
    lb.classList.remove('is-open');
    lb.setAttribute('aria-hidden', 'true');
    img.classList.remove('is-ready');
    unlockScroll();
    window.setTimeout(function () { if (!isOpen) img.src = ''; }, reduce ? 0 : 280);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  function next() { load(cur + 1); }
  function prev() { load(cur - 1); }

  var downX = 0, downY = 0, downT = 0, downImg = null;

  document.addEventListener('pointerdown', function (e) {
    var el = e.target;
    downImg = (el && el.tagName === 'IMG' && allImgs.indexOf(el) >= 0) ? el : null;
    if (downImg) {
      downX = e.clientX;
      downY = e.clientY;
      downT = Date.now();
    }
  }, { passive: true });

  document.addEventListener('pointerup', function (e) {
    if (!downImg || isOpen) { downImg = null; return; }
    var target = downImg;
    downImg = null;
    var dx = e.clientX - downX;
    var dy = e.clientY - downY;
    var moved = Math.sqrt(dx * dx + dy * dy);
    if (moved < 10 && Date.now() - downT < 700) {
      var found = groupOf(target);
      if (!found) return;
      e.preventDefault();
      showAt(found.gi, found.idx);
    }
  });

  if (closeBtn) closeBtn.addEventListener('click', close);
  if (prevBtn) prevBtn.addEventListener('click', prev);
  if (nextBtn) nextBtn.addEventListener('click', next);

  lb.addEventListener('click', function (e) {
    if (e.target === lb || e.target === stage) close();
  });

  document.addEventListener('keydown', function (e) {
    if (!isOpen) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); next(); }
  });

  var tx = 0, ty = 0;
  stage.addEventListener('touchstart', function (e) {
    if (e.touches.length === 1) {
      tx = e.touches[0].clientX;
      ty = e.touches[0].clientY;
    }
  }, { passive: true });

  stage.addEventListener('touchend', function (e) {
    if (!e.changedTouches.length || group().length < 2) return;
    var dx = e.changedTouches[0].clientX - tx;
    var dy = e.changedTouches[0].clientY - ty;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) next(); else prev();
    }
  }, { passive: true });
})();
