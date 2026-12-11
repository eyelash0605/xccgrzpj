/* ============================================
   starfield.js — 伪 3D 星尘粒子（跟随鼠标）
   独立文件：删除本文件并从 HTML 移除引用即可回退
   原理：每个点带一个深度 z(0.2~1)，鼠标移动产生相机偏移，
        近点位移大、远点位移小 => 视差纵深；
        鼠标半径内的点提亮+放大+聚光 => "浮起来"的伪 3D 感。
   性能：粒子数 <=130，rAF，页面隐藏暂停，触屏减半，
        无 Canvas / reduced-motion 时降级为静态点陈。
   ============================================ */

(function () {
  'use strict';

  var canvas = document.getElementById('starfield');
  if (!canvas) return;
  var ctx = canvas.getContext('2d');
  if (!ctx) return;

  var html = document.documentElement;
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isTouch = window.matchMedia && window.matchMedia('(hover: none)').matches;

  /* 隐藏 CSS 静态点阵，交给 Canvas 接管 */
  html.classList.add('js-star');

  var W = 0, H = 0, DPR = 1;
  var pts = [];
  var tx = 0, ty = 0, px = 0, py = 0;   // 目标 / 平滑指针
  var hasPtr = false;
  var camX = 0, camY = 0;               // 平滑相机偏移
  var raf = 0, running = false, t0 = 0;

  var COLOR = '208,218,242';            // 中性冷白星尘（配鹰角平面黑白）
  var LIGHT_R = 170;                    // 点亮半径

  function build() {
    var base = Math.round((W * H) / 14000);
    var count = Math.max(40, Math.min(base, isTouch ? 64 : 130));
    pts = [];
    for (var i = 0; i < count; i++) {
      var z = 0.2 + Math.random() * 0.8;           // 深度
      pts.push({
        x: Math.random() * W,
        y: Math.random() * H,
        z: z,
        r: (0.5 + Math.random() * 1.5) * z + 0.4,
        a: 0.12 + Math.random() * 0.42,
        ph: Math.random() * Math.PI * 2,
        sp: 0.15 + Math.random() * 0.5
      });
    }
  }

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.max(1, Math.round(W * DPR));
    canvas.height = Math.max(1, Math.round(H * DPR));
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    build();
    if (reduced) drawStatic();
  }

  function drawStatic() {
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i];
      ctx.beginPath();
      ctx.fillStyle = 'rgba(' + COLOR + ',' + p.a.toFixed(3) + ')';
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    drawPointerGlow(px, py, 0.05);
  }

  function drawPointerGlow(x, y, strength) {
    var g = ctx.createRadialGradient(x, y, 0, x, y, 220);
    g.addColorStop(0, 'rgba(' + COLOR + ',' + (0.12 * strength).toFixed(3) + ')');
    g.addColorStop(1, 'rgba(' + COLOR + ',0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, 220, 0, Math.PI * 2);
    ctx.fill();
  }

  function frame(now) {
    if (!running) return;
    if (!t0) t0 = now;
    var t = (now - t0) / 1000;

    /* 平滑指针 & 相机 */
    px += (tx - px) * 0.10;
    py += (ty - py) * 0.10;
    var gx = hasPtr ? (px - W / 2) : 0;
    var gy = hasPtr ? (py - H / 2) : 0;
    camX += (gx - camX) * 0.06;
    camY += (gy - camY) * 0.06;

    ctx.clearRect(0, 0, W, H);

    /* 鼠标位置一团柔光（伪 3D 聚光） */
    if (hasPtr) drawPointerGlow(px, py, 1);

    var par = isTouch ? 0.014 : 0.038;   // 视差强度
    var r2max = LIGHT_R * LIGHT_R;

    for (var i = 0; i < pts.length; i++) {
      var p = pts[i];

      /* 缓慢上浮漂移 + 出界回绕 */
      p.y -= p.sp * (0.35 + p.z) * 0.55;
      if (p.y < -12) { p.y = H + 12; p.x = Math.random() * W; }

      /* 视差位移：近点(z大)位移大、远点位移小 */
      var sx = p.x - camX * par * p.z;
      var sy = p.y - camY * par * p.z;

      /* 鼠标邻近提亮 + 放大 */
      var boost = 0;
      if (hasPtr) {
        var ddx = sx - px, ddy = sy - py;
        var d2 = ddx * ddx + ddy * ddy;
        if (d2 < r2max) {
          var k = 1 - Math.sqrt(d2) / LIGHT_R;
          boost = k * k;
        }
      }

      var tw = 0.72 + 0.28 * Math.sin(t * p.sp * 2 + p.ph);   // 闪烁
      var a = Math.min(1, (p.a + boost * 0.85) * tw);
      var r = p.r * (1 + boost * 1.5);

      ctx.beginPath();
      ctx.fillStyle = 'rgba(' + COLOR + ',' + a.toFixed(3) + ')';
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (reduced || running) return;
    running = true;
    t0 = 0;
    raf = requestAnimationFrame(frame);
  }
  function stop() {
    running = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  /* ---------- 事件 ---------- */
  window.addEventListener('pointermove', function (e) {
    tx = e.clientX; ty = e.clientY;
    if (!hasPtr) { px = tx; py = ty; hasPtr = true; }
  }, { passive: true });

  window.addEventListener('pointerleave', function () { hasPtr = false; }, { passive: true });

  window.addEventListener('resize', function () {
    clearTimeout(resize._t);
    resize._t = setTimeout(resize, 150);
  }, { passive: true });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop();
    else if (!reduced) start();
  });

  /* ---------- 启动 ---------- */
  resize();
  if (reduced) drawStatic();
  else start();
})();
