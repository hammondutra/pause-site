(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function grid(W, H) {
    var g = [];
    for (var y = 0; y < H; y++) g.push(new Array(W).fill(null));
    return g;
  }
  function paint(ctx, g) {
    for (var y = 0; y < g.length; y++) for (var x = 0; x < g[y].length; x++) {
      if (g[y][x]) { ctx.fillStyle = g[y][x]; ctx.fillRect(x, y, 1, 1); }
    }
  }
  function tools(g) {
    var H = g.length, W = g[0].length;
    var set = function (x, y, c) { if (x >= 0 && x < W && y >= 0 && y < H) g[y][x] = c; };
    var rect = function (x, y, w, h, c) { for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) set(x + i, y + j, c); };
    var sprite = function (ox, oy, rows, pal) { rows.forEach(function (row, j) { row.split('').forEach(function (ch, i) { if (pal[ch]) set(ox + i, oy + j, pal[ch]); }); }); };
    return { set: set, rect: rect, sprite: sprite };
  }

  /* ---- hero street ---- */
  function streetGrid() {
    var W = 160, H = 64;
    var g = grid(W, H);
    var set = (x, y, c) => { if (x >= 0 && x < W && y >= 0 && y < H) g[y][x] = c; };
    var rect = (x, y, w, h, c) => { for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) set(x + i, y + j, c); };
    var sky = ['#f6e3c4', '#f5dbba', '#f3d0ad', '#f1c4a0', '#eeb894'];
    for (var y = 0; y < 44; y++) {
      var b = Math.min(4, Math.floor(y / 9));
      for (var x = 0; x < W; x++) {
        var dither = (y % 9 === 8) && ((x + y) % 2 === 0) && b < 4;
        set(x, y, dither ? sky[b + 1] : sky[b]);
      }
    }
    for (var y = 0; y < 44; y++) for (var x = 0; x < W; x++) {
      var d = Math.hypot(x - 122, y - 24);
      if (d < 7) set(x, y, '#f7a66b'); else if (d < 8 && (x + y) % 2) set(x, y, '#f4b582');
    }
    for (var x = 0; x < W; x++) {
      var far = Math.round(34 + 3 * Math.sin(x / 11) + 2 * Math.sin(x / 5 + 1));
      for (var y = far; y < 46; y++) set(x, y, '#cfa9a2');
      var near = Math.round(40 + 2 * Math.sin(x / 7 + 2));
      for (var y = near; y < 48; y++) set(x, y, '#b08f8a');
    }
    rect(0, 48, W, 9, '#d8c6a5');
    for (var x = 0; x < W; x += 6) rect(x, 48, 1, 9, '#cdb995');
    rect(0, 57, W, 1, '#a99b86');
    rect(0, 58, W, 12, '#6f6763');
    for (var x = 0; x < W; x += 10) rect(x, 62, 5, 1, '#e3c46b');
    // sakura tree
    rect(31, 30, 3, 20, '#5a3e36'); rect(28, 33, 3, 1, '#5a3e36'); rect(34, 31, 4, 1, '#5a3e36');
    var blobs = [[32, 24, 10], [22, 28, 7], [42, 27, 8], [28, 18, 7], [38, 19, 6], [17, 33, 4], [47, 33, 4]];
    for (var y = 8; y < 42; y++) for (var x = 8; x < 58; x++) {
      for (var [cx, cy, r] of blobs) {
        var d = Math.hypot(x - cx, (y - cy) * 1.15);
        if (d < r) {
          var n = (x * 7 + y * 13) % 11;
          set(x, y, d > r - 1.5 && y > cy ? '#e099ad' : n === 0 ? '#fbdce3' : n < 3 ? '#e8a8ba' : '#f2b8c6');
          break;
        }
      }
    }
    for (var [x, y] of [[20, 50], [44, 52], [55, 49], [12, 53], [38, 55]]) set(x, y, '#f2b8c6');
    // bench and two people resting
    rect(38, 50, 16, 1, '#7a5440'); rect(38, 47, 16, 1, '#8a6450'); rect(39, 51, 1, 3, '#5a3e36'); rect(52, 51, 1, 3, '#5a3e36');
    var sprite = (ox, oy, rows, pal) => rows.forEach((row, j) => [...row].forEach((ch, i) => { if (pal[ch]) set(ox + i, oy + j, pal[ch]); }));
    var sitter = ['.hh.', '.ff.', 'bbbb', 'bbbb', '.ll.', '.l.l'];
    sprite(41, 44, sitter, { h: '#2f2622', f: '#f0c9a8', b: '#4f6d7a', l: '#3b2f2f' });
    sprite(47, 44, sitter, { h: '#6b3f2e', f: '#e9bb98', b: '#c8473d', l: '#3b2f2f' });
    set(46, 46, '#f6e3c4'); set(45, 47, '#e3c46b');
    // cafe table with someone working
    rect(100, 47, 10, 1, '#7a5440'); rect(104, 48, 1, 6, '#5a3e36');
    rect(101, 45, 4, 2, '#9aa3ad'); rect(101, 46, 5, 1, '#c9ced4'); set(108, 46, '#f3efe4');
    rect(111, 49, 4, 1, '#7a5440'); rect(114, 44, 1, 10, '#7a5440'); rect(111, 50, 1, 4, '#7a5440');
    sprite(110, 43, ['.hh.', '.ff.', 'bbbb', 'bbbb', 'bbl.', '.l..', '.l..'], { h: '#2f2622', f: '#e9bb98', b: '#6b8f9a', l: '#3b2f2f' });
    // someone walking a dog
    sprite(72, 46, ['.hh.', '.ff.', 'cccc', 'cccc', '.cc.', '.l.l', '.l.l'], { h: '#6b3f2e', f: '#f0c9a8', c: '#a86f4c', l: '#3b2f2f' });
    sprite(78, 50, ['....d', 'dddd.', 'd..d.'], { d: '#8a6450' });
    set(76, 49, '#5a3e36'); set(77, 50, '#5a3e36');
    // lamp post
    rect(130, 30, 1, 26, '#5c5a58'); rect(128, 28, 5, 2, '#5c5a58'); rect(129, 30, 3, 1, '#f7d58a');
    return g;
  }
  var street = document.getElementById('street');
  if (street) {
    var sctx = street.getContext('2d');
    var base = document.createElement('canvas'); base.width = 160; base.height = 64;
    paint(base.getContext('2d'), streetGrid());
    var petals = [[30, 22, 9, 0], [40, 18, 11, 2], [24, 30, 10, 4.5], [46, 26, 12, 1.2], [34, 14, 13, 6], [52, 20, 10, 3.3], [28, 26, 14, 7.5], [60, 24, 12, 5]];
    var drawStreet = function (t) {
      sctx.drawImage(base, 0, 0);
      if (!reduce) {
        sctx.fillStyle = '#f6c3cf';
        petals.forEach(function (p) {
          var k = ((t / 1000 + p[3]) % p[2]) / p[2];
          var x = Math.round(p[0] * 1.6 - k * 30 + Math.sin(k * 12) * 2);
          var y = Math.round(p[1] * 0.64 + k * 44);
          if (y < 56) sctx.fillRect(x, y, 1, 1);
        });
        requestAnimationFrame(drawStreet);
      }
    };
    requestAnimationFrame(drawStreet);
  }

  /* ---- leak diagram ---- */
  var leak = document.getElementById('leakmap');
  var state = 'before';
  var A = '#4f6d7a', B = '#c8743f', GATE = '#6b8f5a';
  function leakGrid() {
    var g = grid(120, 40), t = tools(g), rect = t.rect, set = t.set, sprite = t.sprite;
    rect(0, 0, 120, 30, '#f6e3c4'); rect(0, 30, 120, 10, '#e9d7b8');
    // user + office (company A)
    for (var j = 0; j < 5; j++) rect(10 - j, 8 + j, 8 + j * 2, 1, A);
    rect(6, 13, 16, 15, '#eadcc3'); rect(9, 16, 3, 3, '#9fb4bd'); rect(16, 16, 3, 3, '#9fb4bd'); rect(12, 21, 4, 7, '#6b4a3a');
    sprite(26, 20, ['.hh.', '.ff.', 'bbbb', 'bbbb', '.bb.', '.l.l', '.l.l'], { h: '#2f2622', f: '#f0c9a8', b: A, l: '#3b2f2f' });
    // API server
    rect(52, 10, 16, 20, '#3b2f2f'); rect(54, 12, 12, 3, '#5e4f4a'); rect(54, 17, 12, 3, '#5e4f4a'); rect(54, 22, 12, 3, '#5e4f4a');
    set(64, 13, '#8fd0a6'); set(64, 18, '#8fd0a6'); set(64, 23, '#e8c98f'); rect(50, 29, 20, 1, '#5e4f4a');
    if (state === 'after') { rect(70, 9, 2, 22, GATE); rect(69, 8, 4, 1, GATE); }
    // database
    rect(88, 6, 24, 24, '#e6dccb'); rect(88, 6, 24, 1, '#c9b79a'); rect(88, 29, 24, 1, '#c9b79a');
    var rows = [[9, A], [13, A], [17, A], [21, B], [25, B]];
    rows.forEach(function (r) { rect(90, r[0], 20, 3, r[1]); });
    return g;
  }
  var lbase = document.createElement('canvas'); lbase.width = 120; lbase.height = 40;
  function rebuild() { var c = lbase.getContext('2d'); c.clearRect(0, 0, 120, 40); paint(c, leakGrid()); }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function path(points, k) {
    var segs = points.length - 1, f = Math.min(segs - 1e-6, k * segs), i = Math.floor(f), u = f - i;
    return [Math.round(lerp(points[i][0], points[i + 1][0], u)), Math.round(lerp(points[i][1], points[i + 1][1], u))];
  }
  if (leak) {
    var lctx = leak.getContext('2d');
    rebuild();
    var drawLeak = function (t) {
      lctx.drawImage(lbase, 0, 0);
      var k = reduce ? 0.45 : (t / 4200) % 1;
      var p, color;
      if (state === 'before') {
        p = k < 0.5 ? path([[31, 23], [52, 20], [68, 20], [89, 22]], k * 2) : path([[89, 22], [68, 20], [52, 20], [31, 23]], (k - 0.5) * 2);
        color = k < 0.5 ? '#3b2f2f' : B;
      } else {
        p = k < 0.5 ? path([[31, 23], [52, 20], [68, 20]], k * 2) : path([[68, 20], [52, 20], [31, 23]], (k - 0.5) * 2);
        color = k < 0.5 ? '#3b2f2f' : '#b8ab98';
      }
      lctx.fillStyle = color; lctx.fillRect(p[0], p[1], 2, 2);
      if (!reduce) requestAnimationFrame(drawLeak);
    };
    requestAnimationFrame(drawLeak);
    var caption = document.getElementById('leak-caption');
    var text = {
      before: "The API looks up invoice #42 by id only. It belongs to company B, and company A receives it.",
      after: "The fix adds a tenant check to the lookup. A request for company B's invoice now returns nothing."
    };
    var tabs = document.querySelectorAll('.toggle button');
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        state = tab.getAttribute('data-state');
        rebuild();
        caption.textContent = text[state];
        tabs.forEach(function (x) { x.setAttribute('aria-selected', String(x === tab)); });
        if (reduce) requestAnimationFrame(drawLeak);
      });
    });
  }

  /* ---- step icons ---- */
  var icons = {
    find: ['................', '.....kkkk.......', '....k....k......', '...k......k.....', '...k......k.....', '...k......k.....', '...k......k.....', '....k....k......', '.....kkkkkk.....', '..........kk....', '...........kk...', '............kk..', '.............kk.', '..............k.', '................', '................'],
    show: ['................', '..kkkkkkkkkkkk..', '..k..........k..', '..k.aa....bb.k..', '..k.aa....bb.k..', '..k..........k..', '..k...rrrr...k..', '..k..r....r..k..', '..k..........k..', '..kkkkkkkkkkkk..', '......kkkk......', '....kkkkkkkk....', '................', '................', '................', '................'],
    fix: ['................', '...kkkkkkkk.....', '...k......kk....', '...k.gggg..kk...', '...k.........k..', '...k.gggggg..k..', '...k.........k..', '...k.gggg....k..', '...k.........k..', '...k....ggg..k..', '...k...g.....k..', '...k..g......k..', '...kkkkkkkkkkk..', '................', '................', '................'],
    approve: ['................', '......hhhh......', '.....hffffh.....', '.....ffffff.....', '......ffff......', '.....bbbbbb.....', '....bbbbbbbb....', '....bbbbbbbb....', '....bb.bb.bb....', '..kkkkkkkkkkkk..', '..k..........k..', '..k.ccccccc..k..', '..k..........k..', '..kkkkkkkkkkkk..', '................', '................']
  };
  var pal = { k: '#3b2f2f', a: A, b: '#4f6d7a', r: B, g: GATE, h: '#2f2622', f: '#f0c9a8', c: '#a8553f' };
  document.querySelectorAll('canvas.icon').forEach(function (cv) {
    var g = grid(16, 16), t = tools(g);
    var map = icons[cv.getAttribute('data-icon')];
    if (map) t.sprite(0, 0, map, pal);
    paint(cv.getContext('2d'), g);
  });
})();
