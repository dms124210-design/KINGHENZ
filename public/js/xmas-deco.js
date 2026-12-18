/* Christmas decoration shared by the site and the app: a pine-garland rope across the top (bows, baubles, pine cones, lights)
   and a Christmas tree with gift boxes in the bottom corner. Both are pictures drawn here (SVG) and handed to the page as CSS
   variables (--xm-garland, --xm-tree); the page's own CSS puts them BEHIND its content, so text and buttons sit on top.
   window.XmasDeco.on() / .off(). Decoration only: it never takes a tap, and an error here can never break the page. */
(function () {
'use strict';
  var seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }   // the same picture every time
  function f(n) { return Math.round(n * 10) / 10; }

  /* ── the garland: one swag 240 wide, repeated across the page ── */
  function garland() {
    seed = 11;
    var W = 240, H = 106, s = '';
    var y = function (x) { var t = x / W; return 10 + 44 * 4 * t * (1 - t); };   // a hanging rope: high at the ends, low in the middle
    var needles = function (col, len, n, w) {
      var out = '';
      for (var i = 0; i < n; i++) {
        var x = rnd() * W, cy = y(x) + (rnd() - 0.5) * 10, a = rnd() * Math.PI * 2, l = len * (0.6 + rnd() * 0.6);
        out += 'M' + f(x) + ' ' + f(cy) + 'l' + f(Math.cos(a) * l) + ' ' + f(Math.sin(a) * l);
      }
      return '<path d="' + out + '" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round" fill="none"/>';
    };
    // the rope of pine: dark needles underneath, lighter ones on top, a little snow
    s += '<path d="M0 10 Q120 98 240 10" stroke="#0b3d1f" stroke-width="15" fill="none" stroke-linecap="round"/>';
    s += needles('#0f5130', 9, 260, 2.2) + needles('#16743f', 8, 220, 1.8) + needles('#2a9a55', 6, 140, 1.3) + needles('#e8f5ee', 3, 26, 1.1);
    // little lights along the rope (they twinkle)
    var cols = ['#fde047', '#ef4444', '#38bdf8', '#f472b6', '#a3e635'];
    for (var i = 1; i < 12; i++) {
      var x = i * 20, c = cols[i % cols.length], d = (i * 0.37 % 1.6).toFixed(2);
      s += '<g><circle cx="' + x + '" cy="' + f(y(x) + 3) + '" r="4.5" fill="' + c + '" opacity=".28"><animate attributeName="opacity" values=".1;.45;.1" dur="1.6s" begin="-' + d + 's" repeatCount="indefinite"/></circle>' +
        '<circle cx="' + x + '" cy="' + f(y(x) + 3) + '" r="2.1" fill="' + c + '"><animate attributeName="opacity" values=".55;1;.55" dur="1.6s" begin="-' + d + 's" repeatCount="indefinite"/></circle></g>';
    }
    // pine cones
    [[64, 1], [176, -1]].forEach(function (p) {
      var x = p[0], cy = y(x) + 6;
      s += '<g transform="translate(' + x + ' ' + f(cy) + ') rotate(' + (p[1] * 18) + ')"><ellipse rx="5" ry="8" fill="#6b3f1d"/><path d="M-4 -3h8M-4.5 1h9M-3.5 5h7" stroke="#3f2410" stroke-width="1.2"/></g>';
    });
    // baubles hanging from the lowest part
    [[100, 22, '#dc2626', '#fca5a5'], [120, 34, '#f59e0b', '#fde68a'], [140, 22, '#2563eb', '#93c5fd']].forEach(function (b) {
      var x = b[0], top = y(x) + 4, r = 8;
      s += '<path d="M' + x + ' ' + f(top) + 'v' + (b[1] - r) + '" stroke="#d4af37" stroke-width="1"/>' +
        '<rect x="' + (x - 2.5) + '" y="' + f(top + b[1] - r - 3) + '" width="5" height="4" rx="1" fill="#d4af37"/>' +
        '<circle cx="' + x + '" cy="' + f(top + b[1]) + '" r="' + r + '" fill="' + b[2] + '"/>' +
        '<circle cx="' + (x - 3) + '" cy="' + f(top + b[1] - 3) + '" r="2.4" fill="' + b[3] + '" opacity=".85"/>';
    });
    // a red bow where two swags meet (half at each edge, so the repeat joins into one bow)
    var bow = function (x) {
      return '<g transform="translate(' + x + ' 12)"><path d="M0 0 C-14 -12 -22 2 -10 6 Z" fill="#dc2626" stroke="#991b1b" stroke-width="1"/>' +
        '<path d="M0 0 C14 -12 22 2 10 6 Z" fill="#dc2626" stroke="#991b1b" stroke-width="1"/>' +
        '<path d="M-2 3 L-9 26 L-4 23 L-1 28 Z" fill="#b91c1c"/><path d="M2 3 L9 26 L4 23 L1 28 Z" fill="#b91c1c"/>' +
        '<circle r="4" fill="#ef4444" stroke="#991b1b" stroke-width="1"/></g>';
    };
    s += bow(0) + bow(W);
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '">' + s + '</svg>';
  }

  /* ── the tree with gift boxes: shaded branches, glossy baubles, a string of lights, a glowing star, 3D presents ── */
  function tree() {
    seed = 23;
    var cx = 110, s = '<defs>' +
      '<linearGradient id="xmT" x1="0" x2="1"><stop offset="0" stop-color="#2f9e5b"/><stop offset=".45" stop-color="#1b7a40"/><stop offset="1" stop-color="#0b4a25"/></linearGradient>' +
      '<linearGradient id="xmT2" x1="0" x2="1"><stop offset="0" stop-color="#3fb66c"/><stop offset=".5" stop-color="#22884a"/><stop offset="1" stop-color="#0f5a2e"/></linearGradient>' +
      '<radialGradient id="xmSt" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff9d6"/><stop offset=".35" stop-color="#fde047" stop-opacity=".75"/><stop offset="1" stop-color="#fde047" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="xmGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3a8"/><stop offset=".5" stop-color="#fbbf24"/><stop offset="1" stop-color="#d97706"/></linearGradient>' +
      '<linearGradient id="xmTrunk" x1="0" x2="1"><stop offset="0" stop-color="#8b5a2b"/><stop offset="1" stop-color="#4a2c12"/></linearGradient>' +
      '<radialGradient id="xmSh" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>';
    var balls = [['#ef4444', '#7f1d1d'], ['#3b82f6', '#1e3a8a'], ['#f59e0b', '#92400e'], ['#ec4899', '#831843'], ['#a855f7', '#4c1d95'], ['#e5e7eb', '#6b7280']];
    balls.forEach(function (b, i) { s += '<radialGradient id="xmB' + i + '" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".18" stop-color="' + b[0] + '"/><stop offset="1" stop-color="' + b[1] + '"/></radialGradient>'; });
    s += '</defs>';
    // soft shadow on the floor
    s += '<ellipse cx="' + cx + '" cy="270" rx="104" ry="10" fill="url(#xmSh)"/>';
    // trunk
    s += '<rect x="' + (cx - 11) + '" y="222" width="22" height="30" rx="3" fill="url(#xmTrunk)"/>';
    // five tiers, each a full shape with a scalloped hem, lighter on the left, darker on the right, a dusting of snow on the hem
    var tiers = [[14, 66, 40], [44, 106, 56], [78, 148, 72], [114, 190, 88], [152, 232, 104]];
    tiers.forEach(function (t, i) {
      var top = t[0], bot = t[1], half = t[2], n = 6 + i * 2, hem = '';
      for (var k = n; k >= 0; k--) {
        var x = cx - half + 2 * half * k / n, xm = x + half / n;
        hem += (k === n ? 'L' + f(x) + ' ' + bot : 'Q' + f(xm) + ' ' + f(bot + 9) + ' ' + f(x) + ' ' + bot) + ' ';
      }
      s += '<path d="M' + cx + ' ' + (top - 18) + ' C' + (cx + half * 0.35) + ' ' + f(top + (bot - top) * 0.35) + ' ' + (cx + half * 0.8) + ' ' + f(bot - 14) + ' ' + (cx + half) + ' ' + bot + ' ' + hem +
        'C' + (cx - half * 0.8) + ' ' + f(bot - 14) + ' ' + (cx - half * 0.35) + ' ' + f(top + (bot - top) * 0.35) + ' ' + cx + ' ' + (top - 18) + 'Z" fill="url(#' + (i % 2 ? 'xmT2' : 'xmT') + ')"/>';
      // needle texture: short strokes along the tier
      var nd = '';
      for (var j = 0; j < 26 + i * 8; j++) {
        var yy = top + (bot - top) * (0.25 + rnd() * 0.7), w = half * (yy - top + 18) / (bot - top + 18), xx = cx + (rnd() * 2 - 1) * w * 0.9, a = (rnd() * 0.8 + 0.35) * (xx < cx ? -1 : 1);
        nd += 'M' + f(xx) + ' ' + f(yy) + 'l' + f(Math.sin(a) * 6) + ' ' + f(Math.cos(a) * 5);
      }
      s += '<path d="' + nd + '" stroke="#5cd08a" stroke-width="1.2" stroke-linecap="round" opacity=".35" fill="none"/>';
      s += '<path d="M' + (cx - half + 4) + ' ' + (bot + 1) + ' Q' + cx + ' ' + (bot + 10) + ' ' + (cx + half - 4) + ' ' + (bot + 1) + '" stroke="#f8fafc" stroke-width="3.2" fill="none" stroke-linecap="round" opacity=".7"/>';
    });
    // a string of lights draped round the tree (dark wire, glowing bulbs)
    var swags = [[cx - 30, 56, cx + 30, 46], [cx - 48, 96, cx + 48, 84], [cx - 64, 138, cx + 64, 124], [cx - 80, 180, cx + 80, 166], [cx - 94, 222, cx + 94, 208]];
    var lc = ['#fde047', '#f87171', '#60a5fa', '#f472b6', '#a3e635', '#fff'], li = 0;
    swags.forEach(function (w) {
      var mx = (w[0] + w[2]) / 2, my = Math.max(w[1], w[3]) + 14;
      s += '<path d="M' + w[0] + ' ' + w[1] + ' Q' + mx + ' ' + my + ' ' + w[2] + ' ' + w[3] + '" stroke="#14532d" stroke-width="1" fill="none" opacity=".8"/>';
      for (var q = 1; q < 6; q++) {
        var t = q / 6, x = (1 - t) * (1 - t) * w[0] + 2 * (1 - t) * t * mx + t * t * w[2], y = (1 - t) * (1 - t) * w[1] + 2 * (1 - t) * t * my + t * t * w[3];
        var c = lc[li++ % lc.length], d = (li * 0.37 % 1.8).toFixed(2);
        s += '<circle cx="' + f(x) + '" cy="' + f(y + 2) + '" r="5" fill="' + c + '" opacity=".28"><animate attributeName="opacity" values=".08;.5;.08" dur="1.8s" begin="-' + d + 's" repeatCount="indefinite"/></circle>' +
          '<ellipse cx="' + f(x) + '" cy="' + f(y + 2) + '" rx="1.9" ry="2.6" fill="' + c + '"><animate attributeName="opacity" values=".55;1;.55" dur="1.8s" begin="-' + d + 's" repeatCount="indefinite"/></ellipse>';
      }
    });
    // glossy baubles with little gold caps
    [[cx - 14, 74], [cx + 18, 66], [cx + 2, 104], [cx - 30, 116], [cx + 34, 110], [cx - 8, 150], [cx + 26, 150], [cx - 46, 158], [cx + 54, 160], [cx + 6, 192], [cx - 30, 196], [cx + 42, 196], [cx - 64, 206], [cx + 72, 210], [cx - 12, 232], [cx + 26, 232]].forEach(function (p, i) {
      var r = i % 3 ? 6.5 : 7.5;
      s += '<rect x="' + (p[0] - 2) + '" y="' + (p[1] - r - 3) + '" width="4" height="3.5" rx="1" fill="url(#xmGold)"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + r + '" fill="url(#xmB' + (i % balls.length) + ')"/>';
    });
    // the star with its glow
    s += '<circle cx="' + cx + '" cy="0" r="26" fill="url(#xmSt)"><animate attributeName="r" values="20;28;20" dur="2.6s" repeatCount="indefinite"/></circle>' +
      '<polygon points="110,-17 115.3,-4.3 129,-3.3 118.5,5.5 121.8,19 110,11.7 98.2,19 101.5,5.5 91,-3.3 104.7,-4.3" fill="url(#xmGold)" stroke="#b45309" stroke-width="1.1" stroke-linejoin="round"/>' +
      '<polygon points="110,-10 112.5,-3 110,0 107.5,-3" fill="#fffbe6" opacity=".8"/>';
    // presents: front face, darker side, lighter lid, satin ribbon and a two-loop bow
    var gift = function (x, y, w, h, dpt, c1, c2, c3, rib, rib2) {
      var g = '<g>';
      g += '<path d="M' + (x + w) + ' ' + y + ' l' + dpt + ' ' + (-dpt * 0.6) + ' v' + h + ' l' + (-dpt) + ' ' + (dpt * 0.6) + 'Z" fill="' + c2 + '"/>';            // side
      g += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + c1 + '"/>';                                                                 // front
      g += '<path d="M' + x + ' ' + y + ' l' + dpt + ' ' + (-dpt * 0.6) + ' h' + w + ' l' + (-dpt) + ' ' + (dpt * 0.6) + 'Z" fill="' + c3 + '"/>';                     // lid
      g += '<rect x="' + (x + w / 2 - 3.5) + '" y="' + y + '" width="7" height="' + h + '" fill="' + rib + '"/>';                                                        // ribbon down the front
      g += '<path d="M' + (x + w / 2 - 3.5) + ' ' + y + ' l' + dpt + ' ' + (-dpt * 0.6) + ' h7 l' + (-dpt) + ' ' + (dpt * 0.6) + 'Z" fill="' + rib2 + '"/>';          // ribbon on the lid
      g += '<path d="M' + (x + w) + ' ' + (y + h / 2 - 3) + ' l' + dpt + ' ' + (-dpt * 0.6) + ' v6 l' + (-dpt) + ' ' + (dpt * 0.6) + 'Z" fill="' + rib2 + '"/>';      // ribbon round the side
      var bx = x + w / 2 + dpt / 2, by = y - dpt * 0.3;
      g += '<path d="M' + bx + ' ' + by + ' C' + (bx - 16) + ' ' + (by - 14) + ' ' + (bx - 17) + ' ' + (by + 3) + ' ' + bx + ' ' + by + 'Z" fill="' + rib + '" stroke="' + rib2 + '" stroke-width=".8"/>' +
        '<path d="M' + bx + ' ' + by + ' C' + (bx + 16) + ' ' + (by - 14) + ' ' + (bx + 17) + ' ' + (by + 3) + ' ' + bx + ' ' + by + 'Z" fill="' + rib + '" stroke="' + rib2 + '" stroke-width=".8"/>' +
        '<circle cx="' + bx + '" cy="' + by + '" r="3" fill="' + rib2 + '"/>';
      g += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#fff" opacity=".07"/></g>';
      return g;
    };
    s += gift(10, 226, 44, 36, 10, '#c81e1e', '#8f1414', '#e84a4a', '#fcd34d', '#d4a017');
    s += gift(150, 232, 40, 30, 9, '#15803d', '#0f5a2b', '#22a352', '#f8fafc', '#cbd5e1');
    s += gift(52, 246, 34, 22, 8, '#1d4ed8', '#163a9e', '#3b6ff0', '#f9a8d4', '#db2777');
    s += gift(118, 248, 30, 20, 8, '#d97706', '#a35a05', '#f59e0b', '#dc2626', '#991b1b');
    s += gift(186, 252, 22, 16, 6, '#7c3aed', '#5b21b6', '#9461f5', '#fde047', '#ca8a04');
    return '<svg xmlns="http://www.w3.org/2000/svg" width="220" height="292" viewBox="0 -30 220 304">' + s + '</svg>';
  }

  /* ════════════════════════════════════════════════ */
  /* ═══ ADD ONLY BELOW — I DID NOT TOUCH ABOVE ═══ */
  /* ════════════════════════════════════════════════ */

  /* ── ADD ONLY: one poinsettia christmas flower ── */
  function xmFlower(x, y, size, c1, c2) {
    var g = '<g transform="translate(' + x + ' ' + y + ') scale(' + size + ')">';
    for (var i = 0; i < 8; i++) {
      g += '<path d="M0 0 C-6 -14 6 -14 0 0" transform="rotate(' + (i * 45) + ')" fill="' + c1 + '" opacity=".95"/>';
    }
    for (var j = 0; j < 5; j++) {
      g += '<path d="M0 0 C-4 -9 4 -9 0 0" transform="rotate(' + (j * 72 + 20) + ') scale(.65)" fill="' + c2 + '"/>';
    }
    g += '<circle r="3.5" fill="#FFD700" stroke="#B8860B" stroke-width=".6"/><circle cx="-1" cy="-1" r="1" fill="#fff" opacity=".8"/></g>';
    return g;
  }

  /* ── ADD ONLY: dropping flowers + 50 snow dots — SLOW VERSION ── */
  function fallingFlowers() {
    seed = 99;
    var s = '';
    var cols = [['#dc2626','#ef4444'], ['#ec4899','#f472b6'], ['#a855f7','#c084fc'], ['#f59e0b','#fbbf24'], ['#e11d48','#fb7185']];
    // 30 DROPPING FLOWERS — SLOW
    for (var i = 0; i < 30; i++) {
      var x = Math.floor(rnd() * 1000), y = Math.floor(rnd() * 600), size = (0.7 + rnd() * 1.1).toFixed(2), dur = (16 + rnd() * 9).toFixed(1), delay = (-rnd() * 10).toFixed(1), sway = Math.floor(20 + rnd() * 40);
      var c = cols[i % cols.length];
      s += '<g><animateTransform attributeName="transform" type="translate" from="0 -40" to="' + sway + ' 700" dur="' + dur + 's" begin="' + delay + 's" repeatCount="indefinite"/>' +
        '<animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="' + (dur * 2).toFixed(1) + 's" begin="' + delay + 's" repeatCount="indefinite" additive="sum"/>' + xmFlower(x, y, size, c[0], c[1]) + '</g>';
    }
    // 50 SNOW DOTS — SLOW
    for (var k = 0; k < 50; k++) {
      var sx = Math.floor(rnd() * 1000), sy = Math.floor(rnd() * 600), sr = (2 + rnd() * 3).toFixed(1), sd = (14 + rnd() * 8).toFixed(1), sdelay = (-rnd() * 8).toFixed(1);
      s += '<circle cx="' + sx + '" cy="' + sy + '" r="' + sr + '" fill="#fff" opacity=".9"><animate attributeName="cy" values="' + sy + ';700" dur="' + sd + 's" begin="' + sdelay + 's" repeatCount="indefinite"/></circle>';
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 1000 600" preserveAspectRatio="none" style="position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999;overflow:hidden">' + s + '</svg>';
  }

  /* ═══ ADD ONLY END ═══ */

  var css = function (svg) { return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")'; };
  var cache = null;
  window.XmasDeco = {
    on: function () {
      try {
        if (!cache) cache = { g: css(garland()), t: css(tree()) };
        var r = document.documentElement.style;
        r.setProperty('--xm-garland', cache.g); r.setProperty('--xm-tree', cache.t);
        document.documentElement.classList.add('xmas-deco');
        // ADD ONLY: show dropping flowers
        var old = document.getElementById('xm-falling'); if (old) old.remove();
        var div = document.createElement('div'); div.id = 'xm-falling'; div.innerHTML = fallingFlowers(); document.body.appendChild(div);
        var sky = document.getElementById('xm-sky-fx'); if (!sky) { sky = document.createElement('div'); sky.id = 'xm-sky-fx'; sky.setAttribute('aria-hidden', 'true'); sky.innerHTML = '<i class="xm-bolt"></i><i class="xm-bolt second"></i>'; document.body.appendChild(sky); }
      } catch (e) {}
    },
    off: function () {
      try { var r = document.documentElement.style; r.removeProperty('--xm-garland'); r.removeProperty('--xm-tree'); document.documentElement.classList.remove('xmas-deco');
        // ADD ONLY: hide dropping flowers
        var old2 = document.getElementById('xm-falling'); if (old2) old2.remove(); var sky = document.getElementById('xm-sky-fx'); if (sky) sky.remove();
      } catch (e) {}
    },
    _svg: { garland: garland, tree: tree }
  };
})();