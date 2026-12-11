/* ============================================
   作品集氛围交互 — 配合 css/atmosphere.css
   1. 展柜射灯跟随鼠标（rAF 节流，仅精确指针）
   2. 滚动分层浮现（IntersectionObserver）
   3. 筛选标签过滤案例
   全部尊重 prefers-reduced-motion，触屏自动降级
   ============================================ */

(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js-atm');

  function reduced() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  /* ---------- 1. 展柜射灯跟随 ---------- */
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

  /* ---------- 2. 滚动分层浮现 ---------- */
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

  /* ---------- 3. 筛选过滤 ---------- */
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

  /* ---------- 启动 ---------- */
  function start() {
    initCaseGlow();
    initReveal();
    initFilter();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();

/* ============================================
   顶部导航：向下滚动隐藏，向上滚动立即出现（腾讯式）
   只在桌面端启用，手机端已有底部 Tab
   ============================================ */
(function () {
  var nav = document.querySelector('.g-nav');
  if (!nav) return;

  var lastY = window.pageYOffset || document.documentElement.scrollTop;
  var ticking = false;
  var HIDE_AFTER = 120;   // 超过这个距离才允许隐藏，避免顶部抖动
  var DELTA = 6;          // 滚动量阈值，过滤细碎抖动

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

  // 直接计算 + 60ms 节流：不依赖 rAF，滚动即生效
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    update();
    setTimeout(function () { ticking = false; }, 60);
  }, { passive: true });
})();
