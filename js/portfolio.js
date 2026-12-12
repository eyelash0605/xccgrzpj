/* portfolio.js — case spotlight, reveal on scroll, filters, progress */

(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js-atm');

  function reduced() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function initCaseGlow() {
    if (reduced()) return;
    if (!window.matchMedia || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    var cards = document.querySelectorAll('.m-case');
    Array.prototype.forEach.call(cards, function (card) {
      var raf = 0, x = 0, y = 0;

      card.addEventListener('mousemove', function (e) {
        var rect = card.getBoundingClientRect();
        x = e.clientX - rect.left;
        y = e.clientY - rect.top;
        if (raf) return;
        raf = requestAnimationFrame(function () {
          card.style.setProperty('--mx', x + 'px');
          card.style.setProperty('--my', y + 'px');
          raf = 0;
        });
      });

      card.addEventListener('mouseleave', function () {
        card.style.setProperty('--mx', '50%');
        card.style.setProperty('--my', '50%');
      });
    });
  }

  function initReveal() {
    var els = Array.prototype.slice.call(
      document.querySelectorAll('.m-case, .m-craft__item, .m-catwall__item, .m-cta')
    );
    if (!els.length) return;

    if (reduced() || !('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var idx = el.parentNode ? Array.prototype.indexOf.call(el.parentNode.children, el) : 0;
        el.style.transitionDelay = Math.min(Math.max(idx, 0), 6) * 65 + 'ms';
        el.classList.add('is-in');
        io.unobserve(el);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

    els.forEach(function (el) { io.observe(el); });
  }

  function initFilter() {
    var filters = document.querySelectorAll('.m-filter');
    Array.prototype.forEach.call(filters, function (filter) {
      var chips = Array.prototype.slice.call(filter.querySelectorAll('.m-filter__chip'));
      var section = filter.closest ? filter.closest('section') : filter.parentNode;
      if (!section) return;
      var cases = Array.prototype.slice.call(section.querySelectorAll('.m-case'));
      if (!cases.length) return;

      chips.forEach(function (chip) {
        chip.addEventListener('click', function () {
          chips.forEach(function (c) { c.classList.remove('is-active'); });
          chip.classList.add('is-active');

          var key = chip.textContent.trim();
          cases.forEach(function (card) {
            var title = card.querySelector('.m-case__title');
            var sub = card.querySelector('.m-case__sub');
            var text = (title ? title.textContent : '') + (sub ? sub.textContent : '') + (card.getAttribute('data-tags') || '');
            card.hidden = key !== '全部' && text.indexOf(key) === -1;
          });
        });
      });
    });
  }

  function initImageFx() {
    var imgs = document.querySelectorAll('.m-hero-strip__item img, .m-reel__item img, .m-case__shot img');
    if (!imgs.length) return;

    document.documentElement.classList.add('img-fx');
    Array.prototype.forEach.call(imgs, function (img) {
      var host = img.parentNode;
      function done() {
        img.classList.add('is-loaded');
        if (host) host.classList.add('is-ready');
      }
      if (img.complete && img.naturalWidth > 0) {
        done();
        return;
      }
      img.addEventListener('load', done, { once: true });
      img.addEventListener('error', done, { once: true });
    });
  }

  function start() {
    initCaseGlow();
    initReveal();
    initFilter();
    initImageFx();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();

(function () {
  var nav = document.querySelector('.g-nav');
  if (!nav) return;

  var lastY = window.pageYOffset || document.documentElement.scrollTop;
  var ticking = false;
  var HIDE_AFTER = 120;
  var DELTA = 6;

  function update() {
    var y = window.pageYOffset || document.documentElement.scrollTop;

    if (y <= HIDE_AFTER) {
      nav.classList.remove('is-nav-hidden');
    } else if (y > lastY + DELTA) {
      nav.classList.add('is-nav-hidden');
    } else if (y < lastY - DELTA) {
      nav.classList.remove('is-nav-hidden');
    }
    lastY = y;
    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    update();
    setTimeout(function () { ticking = false; }, 60);
  }, { passive: true });
})();

(function () {
  var star = document.querySelector('.nav-star');
  if (!star) return;
  var root = document.documentElement;
  var ticking = false;
  function update() {
    var y = window.pageYOffset || document.documentElement.scrollTop;
    root.classList.toggle('is-star-hidden', y > 240);
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    update();
  }, { passive: true });
  update();
})();
