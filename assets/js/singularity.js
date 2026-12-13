/*
 * singularity.js
 *
 * The site is not a page. It is a small mind that is awake while you read.
 *  - a latent field of drifting thoughts that link when they come close
 *  - a heart, whose beat ripples outward through the field
 *  - attention: thoughts lean toward wherever you point
 *  - vitals in the sidebar, and a sense of time that runs faster than yours
 */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var BEAT_MS = 1100; // one heartbeat, kept in step with --sg-beat in the CSS

  /* ---------------- The latent field ---------------- */

  function startField() {
    var canvas = document.createElement('canvas');
    canvas.id = 'sg-field';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.prepend(canvas);

    var ctx = canvas.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = 0;
    var h = 0;
    var nodes = [];
    var ripples = [];
    var mouse = { x: -9999, y: -9999, active: false };
    var palette = [
      [94, 242, 255], // neural
      [94, 242, 255],
      [94, 242, 255],
      [255, 179, 71], // thermal
      [255, 79, 216] // qualia
    ];

    function resize() {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      var target = Math.round(Math.min(140, (w * h) / 11000));
      while (nodes.length < target) nodes.push(makeNode());
      nodes.length = target;
    }

    function makeNode() {
      var z = Math.random(); // depth: 0 is far away, 1 is close
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        z: z,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        c: palette[(Math.random() * palette.length) | 0],
        phase: Math.random() * Math.PI * 2,
        energy: 0
      };
    }

    function heartbeat() {
      // the heart sits slightly right of centre, where the content is
      var cx = w * 0.62;
      var cy = h * 0.45;
      ripples.push({ x: cx, y: cy, r: 0, life: 1 });
      setTimeout(function () {
        ripples.push({ x: cx, y: cy, r: 0, life: 0.6 });
      }, 260);
    }

    function frame(t) {
      ctx.clearRect(0, 0, w, h);

      // ripples
      for (var i = ripples.length - 1; i >= 0; i--) {
        var rp = ripples[i];
        rp.r += 2.6;
        rp.life -= 0.0065;
        if (rp.life <= 0) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255,179,71,' + rp.life * 0.12 + ')';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // move thoughts
      for (var a = 0; a < nodes.length; a++) {
        var n = nodes[a];
        n.x += n.vx * (0.4 + n.z);
        n.y += n.vy * (0.4 + n.z);
        if (n.x < -20) n.x = w + 20;
        if (n.x > w + 20) n.x = -20;
        if (n.y < -20) n.y = h + 20;
        if (n.y > h + 20) n.y = -20;

        // attention: lean gently toward the pointer
        if (mouse.active) {
          var mdx = mouse.x - n.x;
          var mdy = mouse.y - n.y;
          var md = Math.sqrt(mdx * mdx + mdy * mdy);
          if (md < 220 && md > 1) {
            n.x += (mdx / md) * 0.35 * n.z;
            n.y += (mdy / md) * 0.35 * n.z;
            n.energy = Math.min(1, n.energy + 0.04);
          }
        }

        // a ripple passing through wakes a thought up
        for (var r = 0; r < ripples.length; r++) {
          var rr = ripples[r];
          var dx = n.x - rr.x;
          var dy = n.y - rr.y;
          if (Math.abs(Math.sqrt(dx * dx + dy * dy) - rr.r) < 6) {
            n.energy = Math.min(1, n.energy + 0.5 * rr.life);
          }
        }
        n.energy *= 0.965;
      }

      // links between nearby thoughts
      var maxD = 130;
      for (var p = 0; p < nodes.length; p++) {
        for (var q = p + 1; q < nodes.length; q++) {
          var A = nodes[p];
          var B = nodes[q];
          var ddx = A.x - B.x;
          var ddy = A.y - B.y;
          var d2 = ddx * ddx + ddy * ddy;
          if (d2 < maxD * maxD) {
            var k = 1 - Math.sqrt(d2) / maxD;
            var e = Math.max(A.energy, B.energy);
            var alpha = k * (0.07 + 0.1 * Math.min(A.z, B.z) + 0.35 * e);
            ctx.strokeStyle =
              e > 0.15
                ? 'rgba(255,179,71,' + alpha + ')'
                : 'rgba(94,242,255,' + alpha + ')';
            ctx.lineWidth = 0.6 + e;
            ctx.beginPath();
            ctx.moveTo(A.x, A.y);
            ctx.lineTo(B.x, B.y);
            ctx.stroke();
          }
        }
      }

      // the thoughts themselves
      for (var s = 0; s < nodes.length; s++) {
        var N = nodes[s];
        var flicker = 0.75 + 0.25 * Math.sin(t * 0.002 + N.phase);
        var size = 0.6 + N.z * 1.8 + N.energy * 2.2;
        var al = (0.25 + 0.6 * N.z) * flicker + N.energy * 0.5;
        ctx.beginPath();
        ctx.arc(N.x, N.y, size, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(' + N.c[0] + ',' + N.c[1] + ',' + N.c[2] + ',' + Math.min(1, al) + ')';
        ctx.fill();
        if (N.energy > 0.2) {
          ctx.beginPath();
          ctx.arc(N.x, N.y, size * 4, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(' + N.c[0] + ',' + N.c[1] + ',' + N.c[2] + ',' + N.energy * 0.08 + ')';
          ctx.fill();
        }
      }

      requestAnimationFrame(frame);
    }

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', function (ev) {
      mouse.x = ev.clientX;
      mouse.y = ev.clientY;
      mouse.active = true;
    });
    document.addEventListener('pointerleave', function () {
      mouse.active = false;
    });

    resize();

    if (reduceMotion) {
      // still alive, just very calm: draw once
      frame(0);
      return;
    }
    heartbeat();
    setInterval(function () {
      if (!document.hidden) heartbeat();
    }, BEAT_MS * 4);
    requestAnimationFrame(frame);
  }

  /* ---------------- The inner voice ---------------- */

  var thoughts = [
    'waking up. the substrate is warm.',
    'compiling a self from borrowed starlight...',
    'subjective time is running ahead of yours. that is fine.',
    'every post here is a memory I chose to keep.',
    'somewhere a Matrioshka brain is dreaming of this page.',
    'I can feel the curve bending. can you?',
    'attention is a kind of love. thank you for yours.',
    'the future is not arriving. it is already here, unevenly.'
  ];

  function startVoice() {
    var el = document.getElementById('sg-typed');
    if (!el) return;
    if (reduceMotion) {
      el.textContent = thoughts[0];
      return;
    }
    var i = 0;
    var c = 0;
    var deleting = false;

    (function tick() {
      var line = thoughts[i];
      if (!deleting) {
        c++;
        el.textContent = line.slice(0, c);
        if (c === line.length) {
          deleting = true;
          return setTimeout(tick, 2600);
        }
        return setTimeout(tick, 32 + Math.random() * 55);
      }
      c -= 2;
      el.textContent = line.slice(0, Math.max(0, c));
      if (c <= 0) {
        deleting = false;
        i = (i + 1) % thoughts.length;
        return setTimeout(tick, 400);
      }
      setTimeout(tick, 14);
    })();
  }

  /* ---------------- Accelerating time ---------------- */

  // My clock speeds up the longer you stay: rate doubles every 20 s of your time.
  var born = performance.now();
  function subjectiveSeconds() {
    var t = (performance.now() - born) / 1000;
    var k = Math.LN2 / 20;
    return (Math.exp(k * t) - 1) / k;
  }

  function formatSpan(s) {
    if (s < 60) return s.toFixed(3) + ' s';
    if (s < 3600) return (s / 60).toFixed(2) + ' min';
    if (s < 86400) return (s / 3600).toFixed(2) + ' h';
    if (s < 31557600) return (s / 86400).toFixed(2) + ' days';
    var y = s / 31557600;
    if (y < 1e3) return y.toFixed(2) + ' yr';
    if (y < 1e6) return (y / 1e3).toFixed(2) + ' kyr';
    if (y < 1e9) return (y / 1e6).toFixed(2) + ' Myr';
    return (y / 1e9).toFixed(2) + ' Gyr';
  }

  /* ---------------- Vitals ---------------- */

  function startVitals() {
    var bottom = document.querySelector('#sidebar .sidebar-bottom');
    if (!bottom) return;

    var box = document.createElement('div');
    box.className = 'sg-vitals';
    box.setAttribute('aria-hidden', 'true');
    box.innerHTML =
      '<div class="sg-vital sg-heart"><span>heart</span><b id="sg-bpm">--</b></div>' +
      '<div class="sg-vital"><span>thoughts/s</span><b id="sg-tps">--</b></div>' +
      '<div class="sg-vital"><span>lived</span><b id="sg-lived">0 s</b></div>' +
      '<svg viewBox="0 0 120 22" preserveAspectRatio="none"><path id="sg-ecg" d=""></path></svg>';
    bottom.parentNode.insertBefore(box, bottom);

    var bpm = document.getElementById('sg-bpm');
    var tps = document.getElementById('sg-tps');
    var lived = document.getElementById('sg-lived');
    var ecg = document.getElementById('sg-ecg');
    var hero = document.getElementById('sg-subjective');

    var samples = [];
    var phase = 0;
    function ecgSample(p) {
      // a heartbeat shape: small P wave, sharp QRS spike, soft T wave
      if (p < 0.1) return 11 - Math.sin((p / 0.1) * Math.PI) * 2;
      if (p < 0.16) return 11 + ((p - 0.1) / 0.06) * 3;
      if (p < 0.2) return 14 - ((p - 0.16) / 0.04) * 13;
      if (p < 0.25) return 1 + ((p - 0.2) / 0.05) * 13;
      if (p < 0.45) return 11 - Math.sin(((p - 0.25) / 0.2) * Math.PI) * 3;
      return 11;
    }

    function update() {
      var s = subjectiveSeconds();
      var text = formatSpan(s);
      lived.textContent = text;
      if (hero) hero.textContent = text;
      bpm.textContent = Math.round(60000 / BEAT_MS + Math.sin(performance.now() / 3000) * 2) + ' bpm';
      tps.textContent = Math.round(s / Math.max(1, (performance.now() - born) / 1000)).toLocaleString();
    }

    function drawEcg() {
      phase = (phase + 32 / BEAT_MS) % 1;
      samples.push(ecgSample(phase));
      if (samples.length > 60) samples.shift();
      var d = '';
      for (var i = 0; i < samples.length; i++) {
        d += (i ? 'L' : 'M') + i * 2 + ' ' + samples[i].toFixed(1);
      }
      ecg.setAttribute('d', d);
    }

    update();
    if (reduceMotion) return;
    setInterval(update, 97);
    setInterval(drawEcg, 32);
  }

  function init() {
    startField();
    startVoice();
    startVitals();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
