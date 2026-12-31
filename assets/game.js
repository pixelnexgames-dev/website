/* Two games people can play on the Play page: real Arrow Out levels and a short Blast Safari demo. */
(() => {
  const css = (el, n) => getComputedStyle(el).getPropertyValue(n).trim();
  const PALETTE = ['#ff4d5a', '#ffb020', '#2fbf5b', '#2f8cff', '#a64dff', '#ff5fb8'];

  function arrow(cv, ui) {
    const c = cv.getContext('2d'); let L, list, hearts, bump, hint, no = 0, W, H, cell, ox, oy, raf = 0, bursts = [];
    const start = n => {
      no = n; L = LEVELS[n]; hearts = 3; bump = null; hint = -1; bursts = [];
      list = L.A.map((a, i) => {
        const cells = [];
        for (let q = 0; q < a.length; q++) { if (!q) { cells.push(a[0]); continue; } const [x0, y0] = a[q - 1], [x1, y1] = a[q], m = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let s = 1; s <= m; s++) cells.push([x0 + Math.round((x1 - x0) * s / m), y0 + Math.round((y1 - y0) * s / m)]); }
        return { i, cells, d: [cells[0][0] - cells[1][0], cells[0][1] - cells[1][1]], go: 0, out: false };
      });
      say(); draw();
    };
    const grid = () => { const g = new Map(); list.forEach(a => { if (!a.go) a.cells.forEach(p => g.set(p.join(), a)); }); return g; };
    const block = a => { const g = grid(); let [x, y] = a.cells[0], n = 0; for (;;) { x += a.d[0]; y += a.d[1]; if (x < 0 || y < 0 || x >= L.W || y >= L.H) return null; const b = g.get(x + ',' + y); if (b) return { b, n }; n++; } };
    const left = () => list.filter(a => !a.go).length;
    const say = (m = '') => ui({ hearts, info: `${left()} arrows left`, msg: m, over: hearts <= 0, won: !left() });
    function tap(a) {
      if (!a || a.go || hearts <= 0) return; hint = -1; const b = block(a);
      if (b) { hearts--; bump = { a, n: b.n, t: performance.now() }; say(hearts ? 'Something is in the way. Free that one first.' : 'Out of hearts. Try this level again.'); }
      else { a.go = performance.now(); a.col = PALETTE[a.i % 6]; say(left() ? '' : 'Level complete.'); }
      run();
    }
    const X = p => [ox + p[0] * cell, oy - p[1] * cell];
    function size() { const r = cv.getBoundingClientRect(), k = Math.min(2, devicePixelRatio); W = r.width; H = r.height; cv.width = W * k; cv.height = H * k; c.setTransform(k, 0, 0, k, 0, 0); cell = Math.min((W - 40) / (L.W - 1 + .8), (H - 40) / (L.H - 1 + .8)); ox = W / 2 - (L.W - 1) * cell / 2; oy = H / 2 + (L.H - 1) * cell / 2; }
    function draw() {
      size(); const now = performance.now(), ink = css(cv, '--g-ink'), dot = css(cv, '--g-dot'); let busy = false;
      c.clearRect(0, 0, W, H); c.fillStyle = dot;
      list.forEach(a => { if (a.go) a.cells.forEach(p => { const [x, y] = X(p); c.beginPath(); c.arc(x, y, Math.max(1.2, cell * .09), 0, 7); c.fill(); }); });
      for (const a of list) {
        if (a.out) continue; let off = 0, col = ink;
        if (a.go) { const e = (now - a.go) / 1000; off = (e * 9 + e * e * 34) * (L.W / 14 + .3); col = a.col; if (off > a.cells.length + Math.max(L.W, L.H) + 2) { a.out = true; continue; } busy = true; }
        if (bump && bump.a === a) { const e = (now - bump.t) / 420; if (e < 1) { off = Math.sin(e * Math.PI) * (bump.n + .35); col = '#e8303a'; busy = true; } else bump = null; }
        if (hint === a.i) col = '#17a34a';
        const n = a.cells.length, head = a.cells[0], pt = s => { if (s <= 0) return [head[0] - a.d[0] * s, head[1] - a.d[1] * s]; const i = Math.min(n - 2, Math.floor(s)), k = Math.min(1, s - i); return [a.cells[i][0] + (a.cells[i + 1][0] - a.cells[i][0]) * k, a.cells[i][1] + (a.cells[i + 1][1] - a.cells[i][1]) * k]; };
        const s0 = -off, s1 = n - 1 - off, pts = [pt(s0)]; for (let q = Math.ceil(s0 + 1e-4); q < s1; q++) pts.push(pt(q)); pts.push(pt(s1));
        c.strokeStyle = c.fillStyle = col; c.lineWidth = cell * .27; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...X(p))); c.stroke();
        const [hx, hy] = X(pts[0]); c.save(); c.translate(hx, hy); c.rotate(Math.atan2(-a.d[1], a.d[0])); c.beginPath(); c.moveTo(cell * .45, 0); c.lineTo(-cell * .2, -cell * .38); c.lineTo(-cell * .2, cell * .38); c.closePath(); c.lineWidth = cell * .1; c.fill(); c.stroke(); c.restore();
      }
      return busy;
    }
    const run = () => { cancelAnimationFrame(raf); const f = () => { if (draw()) raf = requestAnimationFrame(f); }; f(); };
    cv.onclick = e => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left - ox) / cell, y = (oy - (e.clientY - r.top)) / cell; let best = null, d = 1.1; list.forEach(a => { if (!a.go) a.cells.forEach(p => { const q = Math.hypot(p[0] - x, p[1] - y); if (q < d) { d = q; best = a; } }); }); tap(best); };
    return { levels: LEVELS.map(l => 'Level ' + l.n), start, resize: draw, restart: () => start(no), hint() { const a = list.find(a => !a.go && !block(a)); if (a) { if (hint === a.i) tap(a); else { hint = a.i; say('The green arrow is free. Press Hint again to send it.'); draw(); } } } };
  }

  function blast(cv, ui) {
    const c = cv.getContext('2d'), COL = ['#f5414f', '#2f7bff', '#ffc21f', '#2fbf4b', '#a94dff']; let W, H, cols, q, slots, shots = [], no = 0, raf = 0, nextShot = 0, state = '', box = [];
    const PIC = [
      ['22222222', '21122112', '21122112', '22222222', '20222202', '22000022', '22222222'],
      ['33311333', '33111133', '31122113', '11222211', '31122113', '33111133', '33311333'],
      ['04400440', '44444444', '43444434', '44444444', '14444441', '11444411', '11144111', '11111111'],
    ];
    function start(n) {
      no = n; state = ''; shots = []; const p = PIC[n]; cols = [...Array(8)].map((_, x) => p.map(r => +r[x]).reverse()); slots = [null, null, null, null];
      const s = cols.map(a => [...a]), seq = []; // one order that clears the board, so it can always be won
      while (s.some(a => a.length)) { const f = [0, 0, 0, 0, 0]; s.forEach(a => a.length && f[a[0]]++); const k = f.indexOf(Math.max(...f)); let m = 0, hit = true; while (hit && m < 14) { hit = false; for (const a of s) if (a[0] === k && m < 14) { a.shift(); m++; hit = true; } } seq.push({ k, n: m }); }
      q = [[], [], []]; seq.forEach((v, i) => q[i % 3].push(v)); say(); run();
    }
    const left = () => cols.reduce((a, b) => a + b.length, 0);
    const say = (m = '') => ui({ info: `${left()} blocks left`, msg: m, over: state === 'lost', won: state === 'won' });
    const can = s => cols.findIndex(a => a[0] === s.k);
    function send(i) { if (state || !q[i].length) return; const e = slots.indexOf(null); if (e < 0) return; slots[e] = { ...q[i].shift() }; say(); run(); }
    function size() { const r = cv.getBoundingClientRect(), k = Math.min(2, devicePixelRatio); W = r.width; H = r.height; cv.width = W * k; cv.height = H * k; c.setTransform(k, 0, 0, k, 0, 0); }
    const block = (x, y, s, k, txt) => { c.fillStyle = COL[k]; c.beginPath(); c.roundRect(x + 1, y + 1, s - 2, s - 2, s * .2); c.fill(); c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.roundRect(x + 1, y + s * .78, s - 2, s * .22 - 1, [0, 0, s * .2, s * .2]); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.roundRect(x + s * .16, y + s * .12, s * .5, s * .14, s * .07); c.fill(); if (txt) { c.font = `800 ${s * .44}px system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = s * .09; c.lineJoin = 'round'; c.strokeStyle = 'rgba(20,10,40,.75)'; c.strokeText(txt, x + s / 2, y + s * .52); c.fillStyle = '#fff'; c.fillText(txt, x + s / 2, y + s * .52); } };
    function draw(now) {
      size(); const s = Math.min(W / 10, H / 15.2), x0 = W / 2 - 4 * s, base = s * 8.7, sy = s * 9.7, b = s * 1.35; c.clearRect(0, 0, W, H);
      cols.forEach((a, x) => a.forEach((k, y) => block(x0 + x * s, base - (y + 1) * s, s, k)));
      slots.forEach((v, i) => { const x = W / 2 + (i - 2) * b * 1.12 + b * .06; c.strokeStyle = css(cv, '--g-ink'); c.lineWidth = 2; c.globalAlpha = .35; c.beginPath(); c.roundRect(x, sy, b, b, b * .2); c.stroke(); c.globalAlpha = 1; if (v) block(x, sy, b, v.k, String(v.n)); });
      box = []; q.forEach((a, i) => a.slice(0, 2).forEach((v, j) => { const x = W / 2 + (i - 1.5) * b * 1.25 + b * .12, y = sy + b * 1.45 + j * b * 1.1; c.globalAlpha = j ? .45 : 1; block(x, y, b, v.k, String(v.n)); c.globalAlpha = 1; if (!j) box.push([x, y, b, i]); }));
      shots = shots.filter(o => now - o.t < 170); shots.forEach(o => { const k = (now - o.t) / 170, ax = W / 2 + (o.s - 2) * b * 1.12 + b * .56, bx = x0 + (o.x + .5) * s, by = base - s / 2; c.fillStyle = COL[o.k]; c.beginPath(); c.arc(ax + (bx - ax) * k, sy + (by - sy) * k, s * .2, 0, 7); c.fill(); });
    }
    function run() { cancelAnimationFrame(raf); const f = now => {
      if (now > nextShot && !state) { for (let i = 0; i < 4; i++) { const v = slots[i]; if (!v) continue; const x = can(v); if (x < 0) continue; cols[x].shift(); shots.push({ s: i, x, k: v.k, t: now }); if (!--v.n) slots[i] = null; nextShot = now + 45; say(); break; }
        if (!left()) { state = 'won'; say('Board cleared.'); } else if (slots.every(Boolean) && slots.every(v => can(v) < 0)) { state = 'lost'; say('All four slots are stuck. Try this level again.'); } }
      draw(now); if (shots.length || (!state && slots.some(v => v && can(v) >= 0))) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); }
    cv.onclick = e => { const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, h = box.find(b => x > b[0] && x < b[0] + b[2] && y > b[1] && y < b[1] + b[2]); if (h) send(h[3]); };
    return { levels: ['Demo 1', 'Demo 2', 'Demo 3'], start, resize: () => draw(performance.now()), restart: () => start(no), hint() { let b = -1; q.forEach((a, i) => { if (a.length && can(a[0]) >= 0 && b < 0) b = i; }); if (b >= 0) send(b); } };
  }

  PNX.games = root => {
    root.innerHTML = `<div class="tabs" role="group" aria-label="Choose a game"><button id="g-arrow"><img alt="" src="${A.i_ao}">Arrow Out Puzzle</button><button id="g-blast"><img alt="" src="${A.i_bs}">Blast Safari</button></div>
    <p class="how" id="g-how"></p><div class="lv" id="g-lv" role="group" aria-label="Choose a level"></div>
    <div class="board"><canvas id="g-cv" role="img" aria-label="Game board"></canvas><div class="end" id="g-end" hidden><strong></strong><button></button></div></div>
    <div class="bar"><span id="g-hearts"></span><span id="g-info"></span><button id="g-hint">Hint</button><button id="g-again">Restart</button></div><p class="msg" id="g-msg" aria-live="polite"></p>`;
    const id = n => root.querySelector('#g-' + n); let game, cur = 0, cv = id('cv');
    const ui = s => {
      id('hearts').textContent = s.hearts === undefined ? '' : 'Hearts ' + '♥'.repeat(s.hearts) + '♡'.repeat(3 - s.hearts); id('info').textContent = s.info; id('msg').textContent = s.msg;
      const end = id('end'), show = s.won || s.over; clearTimeout(ui.t); end.hidden = true;
      if (show) ui.t = setTimeout(() => { end.hidden = false; end.querySelector('strong').textContent = s.won ? 'Level complete' : 'Try again'; const b = end.querySelector('button'), more = s.won && cur < game.levels.length - 1; b.textContent = more ? 'Next level' : 'Play again'; b.onclick = () => level(more ? cur + 1 : cur); }, s.won ? 900 : 600);
    };
    const level = i => { cur = i; root.querySelectorAll('.lv button').forEach((b, n) => b.setAttribute('aria-pressed', n === i)); game.start(i); };
    const pick = n => {
      const nc = cv.cloneNode(); cv.replaceWith(nc); cv = nc; clearTimeout(ui.t);
      game = (n === 'arrow' ? arrow : blast)(cv, ui); id('arrow').setAttribute('aria-pressed', n === 'arrow'); id('blast').setAttribute('aria-pressed', n !== 'arrow');
      id('how').textContent = n === 'arrow' ? 'Tap an arrow to send it off the board. If its path is blocked, you lose a heart.' : 'Tap a numbered block to load it. It clears blocks of its own colour from the bottom row.';
      id('lv').innerHTML = game.levels.map((l, i) => `<button data-i="${i}">${l}</button>`).join(''); id('lv').onclick = e => { if (e.target.dataset.i) level(+e.target.dataset.i); }; level(0);
    };
    id('arrow').onclick = () => pick('arrow'); id('blast').onclick = () => pick('blast'); id('hint').onclick = () => game.hint(); id('again').onclick = () => game.restart();
    addEventListener('resize', () => game.resize()); pick(location.hash === '#blast-safari' ? 'blast' : 'arrow');
  };
  const st = document.getElementById('stage'); if (st) PNX.games(st);
})();
