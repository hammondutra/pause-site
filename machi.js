(() => {
  'use strict';

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- pixel helpers ---------- */
  const makeGrid = (w, h) => Array.from({ length: h }, () => new Array(w).fill(null));
  const painter = (g) => {
    const H = g.length, W = g[0].length;
    const set = (x, y, c) => { if (x >= 0 && x < W && y >= 0 && y < H) g[y][x] = c; };
    const rect = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c); };
    const sprite = (ox, oy, rows, pal) => rows.forEach((row, j) => [...row].forEach((ch, i) => { if (pal[ch]) set(ox + i, oy + j, pal[ch]); }));
    return { set, rect, sprite, W, H };
  };
  const paint = (ctx, g) => {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    g.forEach((row, y) => row.forEach((c, x) => { if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); } }));
  };
  const toCanvas = (w, h, g) => { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), g); return c; };

  /* Run a draw loop only while the canvas is on screen and the tab is visible. */
  const loop = (canvas, draw) => {
    let raf = 0, onScreen = false;
    const tick = (t) => { draw(t); raf = requestAnimationFrame(tick); };
    const sync = () => {
      const run = onScreen && !document.hidden && !reduce;
      if (run && !raf) raf = requestAnimationFrame(tick);
      if (!run && raf) { cancelAnimationFrame(raf); raf = 0; }
    };
    new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; sync(); }).observe(canvas);
    document.addEventListener('visibilitychange', sync);
    draw(performance.now());
    return { redraw: () => draw(performance.now()) };
  };

  /* ---------- the street, with the visitor's time of day ---------- */
  const PHASES = {
    dawn: { sky: ['#e9d3d6', '#efd6cc', '#f3dbc4', '#f5d8b6', '#f2caa2'], sun: '#f6b27a', halo: '#f3c49a', sunY: 34, far: '#c9a9ae', near: '#a98f94', walk: '#d6c3a6', seam: '#cbb796', curb: '#a69882', road: '#6c6462', line: '#dcc06a', stars: false },
    day: { sky: ['#e8eef0', '#e3ebec', '#dfe7e6', '#dbe3dd', '#d8dfd4'], sun: '#fbe3a6', halo: '#f6e9c8', sunY: 12, far: '#b9c1b7', near: '#9fab9c', walk: '#dccbaa', seam: '#d0bd99', curb: '#ab9d87', road: '#716966', line: '#e3c46b', stars: false },
    dusk: { sky: ['#f6e3c4', '#f5dbba', '#f3d0ad', '#f1c4a0', '#eeb894'], sun: '#f7a66b', halo: '#f4b582', sunY: 24, far: '#cfa9a2', near: '#b08f8a', walk: '#d8c6a5', seam: '#cdb995', curb: '#a99b86', road: '#6f6763', line: '#e3c46b', stars: false },
    night: { sky: ['#232843', '#272c49', '#2c304d', '#323451', '#383855'], sun: '#efe6cf', halo: '#3d3d5a', sunY: 14, far: '#3f4058', near: '#36364c', walk: '#5d5560', seam: '#565059', curb: '#4b4550', road: '#2c2a30', line: '#9a8a55', stars: true }
  };
  const ORDER = ['dawn', 'day', 'dusk', 'night'];
  const phaseFor = (h) => (h >= 5 && h < 8 ? 'dawn' : h >= 8 && h < 17 ? 'day' : h >= 17 && h < 20 ? 'dusk' : 'night');

  const streetGrid = (phase) => {
    const P = PHASES[phase];
    const g = makeGrid(160, 64);
    const { set, rect, sprite, W } = painter(g);
    for (let y = 0; y < 44; y++) {
      const b = Math.min(4, Math.floor(y / 9));
      for (let x = 0; x < W; x++) set(x, y, y % 9 === 8 && (x + y) % 2 === 0 && b < 4 ? P.sky[b + 1] : P.sky[b]);
    }
    if (P.stars) for (let i = 0; i < 40; i++) set((i * 37 + 11) % W, (i * 17 + 3) % 30, i % 5 ? '#8d8fb0' : '#e9e4d2');
    for (let y = 0; y < 44; y++) for (let x = 0; x < W; x++) {
      const d = Math.hypot(x - 122, y - P.sunY);
      if (d < (P.stars ? 5 : 7)) set(x, y, P.sun);
      else if (d < (P.stars ? 6 : 8) && (x + y) % 2) set(x, y, P.halo);
    }
    if (P.stars) for (let y = 0; y < 44; y++) for (let x = 0; x < W; x++) if (Math.hypot(x - 124, y - P.sunY + 1) < 4.2) set(x, y, P.sky[1]);
    for (let x = 0; x < W; x++) {
      const far = Math.round(34 + 3 * Math.sin(x / 11) + 2 * Math.sin(x / 5 + 1));
      for (let y = far; y < 46; y++) set(x, y, P.far);
      const near = Math.round(40 + 2 * Math.sin(x / 7 + 2));
      for (let y = near; y < 48; y++) set(x, y, P.near);
    }
    rect(0, 48, W, 9, P.walk);
    for (let x = 0; x < W; x += 6) rect(x, 48, 1, 9, P.seam);
    rect(0, 57, W, 1, P.curb);
    rect(0, 58, W, 6, P.road);
    for (let x = 0; x < W; x += 10) rect(x, 61, 5, 1, P.line);

    // blossom tree
    const bark = '#5a3e36';
    rect(31, 30, 3, 20, bark); rect(28, 33, 3, 1, bark); rect(34, 31, 4, 1, bark);
    const night = P.stars;
    const pink = night ? ['#b98a9b', '#a87a8c', '#c99aab', '#8f6577'] : ['#f2b8c6', '#e8a8ba', '#fbdce3', '#e099ad'];
    const blobs = [[32, 24, 10], [22, 28, 7], [42, 27, 8], [28, 18, 7], [38, 19, 6], [17, 33, 4], [47, 33, 4]];
    for (let y = 8; y < 42; y++) for (let x = 8; x < 58; x++) {
      for (const [cx, cy, r] of blobs) {
        const d = Math.hypot(x - cx, (y - cy) * 1.15);
        if (d < r) {
          const n = (x * 7 + y * 13) % 11;
          set(x, y, d > r - 1.5 && y > cy ? pink[3] : n === 0 ? pink[2] : n < 3 ? pink[1] : pink[0]);
          break;
        }
      }
    }
    for (const [x, y] of [[20, 50], [44, 52], [55, 49], [12, 53], [38, 55]]) set(x, y, pink[0]);

    // bench and two people resting
    rect(38, 50, 16, 1, '#7a5440'); rect(38, 47, 16, 1, '#8a6450'); rect(39, 51, 1, 3, bark); rect(52, 51, 1, 3, bark);
    const sitter = ['.hh.', '.ff.', 'bbbb', 'bbbb', '.ll.', '.l.l'];
    sprite(41, 44, sitter, { h: '#2f2622', f: '#f0c9a8', b: '#4f6d7a', l: '#3b2f2f' });
    sprite(47, 44, sitter, { h: '#6b3f2e', f: '#e9bb98', b: '#c8473d', l: '#3b2f2f' });
    set(46, 46, '#f6e3c4'); set(45, 47, '#e3c46b');

    // cafe table, someone working
    rect(100, 47, 10, 1, '#7a5440'); rect(104, 48, 1, 6, bark);
    rect(101, 45, 4, 2, '#9aa3ad'); rect(101, 46, 5, 1, night ? '#cfe3f0' : '#c9ced4'); set(108, 46, '#f3efe4');
    rect(111, 49, 4, 1, '#7a5440'); rect(114, 44, 1, 10, '#7a5440'); rect(111, 50, 1, 4, '#7a5440');
    sprite(110, 43, ['.hh.', '.ff.', 'bbbb', 'bbbb', 'bbl.', '.l..', '.l..'], { h: '#2f2622', f: '#e9bb98', b: '#6b8f9a', l: '#3b2f2f' });

    // someone walking a dog
    sprite(72, 46, ['.hh.', '.ff.', 'cccc', 'cccc', '.cc.', '.l.l', '.l.l'], { h: '#6b3f2e', f: '#f0c9a8', c: '#a86f4c', l: '#3b2f2f' });
    sprite(78, 50, ['....d', 'dddd.', 'd..d.'], { d: '#8a6450' });
    set(76, 49, bark); set(77, 50, bark);

    // street lamp, lit at night
    rect(130, 30, 1, 26, '#5c5a58'); rect(128, 28, 5, 2, '#5c5a58'); rect(129, 30, 3, 1, night ? '#ffe7a3' : '#f7d58a');
    if (night) for (let y = 31; y < 57; y++) {
      const half = Math.floor((y - 30) / 3);
      for (let x = 130 - half; x <= 130 + half; x++) if ((x + y) % 2 === 0 && y % 2 === 0 && x !== 130) set(x, y, y > 47 ? '#6e6468' : '#424058');
    }
    return g;
  };

  const street = document.getElementById('street');
  if (street) {
    const ctx = street.getContext('2d');
    let phase = phaseFor(new Date().getHours());
    let base = toCanvas(160, 64, streetGrid(phase));
    const petals = [[30, 22, 9, 0], [40, 18, 11, 2], [24, 30, 10, 4.5], [46, 26, 12, 1.2], [34, 14, 13, 6], [52, 20, 10, 3.3], [28, 26, 14, 7.5], [60, 24, 12, 5]];
    const view = loop(street, (t) => {
      ctx.drawImage(base, 0, 0);
      if (reduce) return;
      ctx.fillStyle = PHASES[phase].stars ? '#c99aab' : '#f6c3cf';
      for (const [px, py, period, offset] of petals) {
        const k = ((t / 1000 + offset) % period) / period;
        const x = Math.round(px * 1.6 - k * 30 + Math.sin(k * 12) * 2);
        const y = Math.round(py * 0.64 + k * 44);
        if (y < 57) ctx.fillRect(x, y, 1, 1);
      }
    });
    const cycle = () => {
      phase = ORDER[(ORDER.indexOf(phase) + 1) % ORDER.length];
      base = toCanvas(160, 64, streetGrid(phase));
      view.redraw();
    };
    street.addEventListener('click', cycle);
    street.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cycle(); } });
  }

  /* ---------- the request flow ---------- */
  const A = '#4f6d7a', B = '#c8743f', OK = '#5f8a4e', INK = '#3b2f2f';
  const NODES = {
    user: ({ rect, set }) => {
      rect(5, 1, 6, 2, '#2f2622'); rect(4, 2, 8, 2, '#2f2622');
      rect(5, 4, 6, 4, '#f0c9a8'); set(6, 5, INK); set(9, 5, INK);
      rect(6, 8, 4, 1, '#e2b592');
      rect(3, 9, 10, 6, A); rect(2, 10, 1, 5, A); rect(13, 10, 1, 5, A);
      rect(7, 9, 2, 2, '#f4ead8');
    },
    api: ({ rect, set }) => {
      rect(2, 1, 12, 14, INK);
      for (const y of [3, 7, 11]) { rect(4, y, 8, 2, '#5e4f4a'); set(10, y, '#8fd0a6'); }
    },
    'api-check': (p) => {
      NODES.api(p);
      const { rect } = p;
      rect(8, 6, 8, 10, '#f4ead8');
      rect(11, 7, 3, 1, OK); rect(10, 8, 1, 3, OK); rect(14, 8, 1, 3, OK);
      rect(9, 10, 7, 5, OK); rect(12, 12, 1, 2, '#f4ead8');
    },
    db: ({ rect }) => {
      rect(3, 1, 10, 1, INK); rect(2, 2, 12, 13, INK); rect(3, 15, 10, 1, INK);
      [[3, A], [6, A], [9, B], [12, B]].forEach(([y, c]) => rect(3, y, 10, 2, c));
    }
  };
  document.querySelectorAll('canvas[data-sprite]').forEach((c) => {
    const g = makeGrid(16, 16);
    NODES[c.dataset.sprite](painter(g));
    paint(c.getContext('2d'), g);
  });

  /* Animate the request only while the diagram is on screen. */
  const flows = document.querySelector('.flows');
  if (flows && !reduce) {
    new IntersectionObserver(([e]) => flows.classList.toggle('run', e.isIntersecting)).observe(flows);
  }

  /* ---------- step icons ---------- */
  const ICONS = {
    find: ['................', '.....kkkk.......', '....k....k......', '...k..ww..k.....', '...k.w....k.....', '...k......k.....', '...k......k.....', '....k....k......', '.....kkkkkk.....', '..........kk....', '...........kk...', '............kk..', '.............kk.', '..............k.', '................', '................'],
    show: ['................', '..kkkkkkkkkkkk..', '..k..........k..', '..k.aa....bb.k..', '..k.aa....bb.k..', '..k..........k..', '..k...rrrr...k..', '..k..r....r..k..', '..k..........k..', '..kkkkkkkkkkkk..', '......kkkk......', '....kkkkkkkk....', '................', '................', '................', '................'],
    fix: ['................', '...kkkkkkkk.....', '...k......kk....', '...k.gggg..kk...', '...k.........k..', '...k.gggggg..k..', '...k.........k..', '...k.gggg....k..', '...k.........k..', '...k....ggg..k..', '...k...g.....k..', '...k..g......k..', '...kkkkkkkkkkk..', '................', '................', '................'],
    approve: ['................', '......hhhh......', '.....hffffh.....', '.....ffffff.....', '......ffff......', '.....bbbbbb.....', '....bbbbbbbb....', '....bbbbbbbb....', '....bb.bb.bb....', '..kkkkkkkkkkkk..', '..k..........k..', '..k.ccccccc..k..', '..k..........k..', '..kkkkkkkkkkkk..', '................', '................']
  };
  const PAL = { k: '#3b2f2f', w: '#f6e3c4', a: A, b: A, r: B, g: OK, h: '#2f2622', f: '#f0c9a8', c: '#a8553f' };
  document.querySelectorAll('canvas.icon').forEach((cv) => {
    const g = makeGrid(16, 16);
    painter(g).sprite(0, 0, ICONS[cv.dataset.icon] || [], PAL);
    paint(cv.getContext('2d'), g);
  });

  /* ---------- header, menu, active section, reveal ---------- */
  const top = document.getElementById('top');
  const btn = document.querySelector('.menu-btn');
  const nav = document.getElementById('nav');
  addEventListener('scroll', () => top.classList.toggle('stuck', scrollY > 8), { passive: true });

  const setMenu = (open) => { btn.setAttribute('aria-expanded', String(open)); nav.classList.toggle('open', open); };
  btn.addEventListener('click', () => setMenu(btn.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); btn.focus(); } });

  const links = [...nav.querySelectorAll('a[href^="#"]')];
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((a) => a.setAttribute('aria-current', String(a.hash === '#' + e.target.id)));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('main section[id]').forEach((s) => spy.observe(s));

  /* Scroll progress in the header. */
  let ticking = false;
  const progress = () => {
    ticking = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    top.style.setProperty('--p', max > 0 ? Math.min(1, scrollY / max).toFixed(4) : 0);
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(progress); } }, { passive: true });
  addEventListener('resize', progress);
  progress();

  /* ---------- the product demo ---------- */
  const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const CASES = [
    {
      pr: 'Pull request #128', title: 'Add invoice download',
      code: ['@app.get("/invoices/{invoice_id}")', 'def download_invoice(invoice_id, user=Depends(current_user)):', null, '    return invoice.to_pdf()'],
      bug: '    invoice = Invoice.get(id=invoice_id)',
      fix: '    invoice = Invoice.get(id=invoice_id, company=user.company)',
      line: 3,
      find: "The invoice is looked up by its number alone. Any logged-in user could download any company's invoice by changing the number in the link.",
      prove: ['GET /invoices/42', "200 · returned Company B's invoice"],
      fixText: "Look the invoice up inside the user's own company. One line changes, and it's checked against the access rules your team set.",
      after: 'Same request now returns 404 · Not found'
    },
    {
      pr: 'Pull request #131', title: 'Add customer search',
      code: ['@app.get("/customers")', 'def search_customers(q, user=Depends(current_user)):', null],
      bug: '    return Customer.filter(name__contains=q)',
      fix: '    return Customer.filter(name__contains=q, company=user.company)',
      line: 3,
      find: "The search runs across every company's customers. Anyone logged in could list another company's clients just by typing a name.",
      prove: ['GET /customers?q=ana', "200 · 3 of 5 results belong to Company B"],
      fixText: "Limit the search to the user's own company. One line changes, and every result is checked against your access rules.",
      after: "Same search now returns only Company A's customers"
    },
    {
      pr: 'Pull request #134', title: 'Let admins delete projects',
      code: ['@app.delete("/projects/{project_id}")', 'def delete_project(project_id, user=Depends(require_admin)):', null, '    return {"deleted": project_id}'],
      bug: '    Project.get(id=project_id).delete()',
      fix: '    Project.get(id=project_id, company=user.company).delete()',
      line: 3,
      find: "Admins can delete projects, but the code never checks whose project it is. An admin at one company could delete another company's work.",
      prove: ['DELETE /projects/7', "200 · Company B's project deleted (sandbox copy)"],
      fixText: "Only find projects inside the admin's own company. One line changes, and it's checked against the access rules your team set.",
      after: "Same request now returns 404 · Company B's project untouched",
      who: 'an admin at Company A', kind: 'Unsafe delete'
    }
  ];

  const demo = document.querySelector('.demo');
  if (demo) {
    const run = demo.querySelector('.demo-run');
    const tabs = [...demo.querySelectorAll('[data-go]')];
    const panes = [...demo.querySelectorAll('[data-pane]')];
    const picks = [...document.querySelectorAll('.picker [data-case]')];
    let timer = 0;
    const render = (k) => {
      const c = CASES[k];
      demo.querySelector('.demo-tag').textContent = c.pr;
      demo.querySelector('.demo-pr strong').textContent = c.title;
      demo.querySelector('.code code').innerHTML = c.code.map((l) => l === null
        ? `<span class="ln l-bug">${esc(c.bug)}</span><span class="ln l-fix">${esc(c.fix)}</span>`
        : `<span class="ln">${esc(l)}</span>`).join('');
      panes[1].innerHTML = `<p class="lead"><span class="dot hot"></span>${esc(c.kind || 'Possible leak')} on line ${c.line}</p><p>${esc(c.find)}</p>`;
      panes[2].innerHTML = `<p class="lead"><span class="dot hot"></span>${c.kind ? 'Problem' : 'Leak'} reproduced</p><ul class="log"><li>Sealed sandbox started with made-up data</li><li>Signed in as ${esc(c.who || 'a user at Company A')}</li><li><code>${esc(c.prove[0])}</code></li><li class="bad">${esc(c.prove[1])}</li></ul>`;
      panes[3].innerHTML = `<p class="lead"><span class="dot warn"></span>Smallest fix written</p><p>${esc(c.fixText)}</p>`;
      panes[4].innerHTML = `<p class="lead"><span class="dot ok"></span>Draft pull request ready</p><ul class="log"><li class="good">${esc(c.after)}</li><li class="good">Your existing tests pass</li><li>Evidence attached to the pull request</li><li>Waiting for your review. Only your team can merge.</li></ul>`;
    };
    const show = (n) => {
      demo.dataset.step = n;
      panes.forEach((p) => p.classList.toggle('on', +p.dataset.pane === n));
      tabs.forEach((t) => {
        const k = +t.dataset.go;
        t.classList.toggle('done', k < n);
        if (k === n) t.setAttribute('aria-current', 'step'); else t.removeAttribute('aria-current');
      });
    };
    const stop = () => { clearTimeout(timer); timer = 0; run.disabled = false; };
    const play = (from) => {
      stop();
      let n = from;
      run.disabled = true;
      run.textContent = 'Running…';
      const next = () => {
        show(n);
        if (n >= 4) { stop(); run.textContent = 'Run again'; return; }
        n += 1;
        timer = setTimeout(next, reduce ? 300 : 2600);
      };
      next();
    };
    run.addEventListener('click', () => {
      const cur = +demo.dataset.step;
      play(cur >= 1 && cur < 4 ? cur + 1 : 1);
    });
    tabs.forEach((t) => t.addEventListener('click', () => {
      stop();
      const n = +t.dataset.go;
      show(n);
      run.textContent = n >= 4 ? 'Run again' : 'Continue';
    }));
    picks.forEach((b) => b.addEventListener('click', () => {
      picks.forEach((x) => x.setAttribute('aria-selected', String(x === b)));
      stop();
      render(+b.dataset.case);
      show(0);
      play(1);
    }));
    show(0);
    // Start on its own the first time the demo is mostly on screen.
    const autoplay = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && demo.dataset.step === '0') { play(1); autoplay.disconnect(); }
    }, { threshold: 0.6 });
    if (!reduce) autoplay.observe(demo);
  }

  const reveal = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); reveal.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -10% 0px' });
  document.querySelectorAll('.reveal').forEach((el) => reveal.observe(el));
})();
