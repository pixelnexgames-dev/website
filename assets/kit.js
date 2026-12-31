/* Scroll position and 3D helpers. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = k => { k = clamp(k); return k * k * (3 - 2 * k); };
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // t runs 0, 1, 2 ... as each section passes the middle of the screen
  const secs = $$('main > section');
  let t = 0;
  function target() {
    const mid = scrollY + innerHeight / 2;
    const c = secs.map((s, i) => { const y = s.offsetTop; return i === 0 ? innerHeight / 2 : i === secs.length - 1 ? Math.min(y + s.offsetHeight / 2, document.documentElement.scrollHeight - innerHeight / 2) : y + s.offsetHeight / 2; });
    if (mid <= c[0]) return 0;
    for (let i = 1; i < c.length; i++) if (mid < c[i]) return i - 1 + (mid - c[i - 1]) / (c[i] - c[i - 1]);
    return c.length - 1;
  }

  /* Values at each section, eased in between so the camera rests while people read. */
  function at(t, keys) {
    const i = clamp(Math.floor(t), 0, keys.length - 1), j = Math.min(i + 1, keys.length - 1), k = ease((t - i - .12) / .76);
    const a = keys[i], b = keys[j];
    return Array.isArray(a) ? a.map((v, n) => lerp(v, b[n], k)) : lerp(a, b, k);
  }

  function stage(draw, opt = {}) {
    let r;
    try { r = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: true, alpha: true, powerPreference: 'high-performance' }); }
    catch (e) { document.body.classList.add('no3d'); return null; }
    r.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 700 ? 1.5 : 1.75));
    if (opt.shadow) { r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; }
    const size = { w: 1, h: 1, tall: false };
    const fit = () => { size.w = innerWidth; size.h = innerHeight; size.tall = size.w / size.h < .9; r.setSize(size.w, size.h, false); PNX.onfit && PNX.onfit(size); };
    addEventListener('resize', fit);
    setTimeout(() => {
      fit(); t = target(); let last = performance.now(), time = 0;
      const step = now => {
        requestAnimationFrame(step);
        const dt = Math.min(.05, (now - last) / 1000); last = now;
        if (!calm) time += dt;
        const g = target(); t = calm ? g : lerp(t, g, 1 - Math.exp(-dt * 7));
        draw(t, time, dt, size);
      };
      requestAnimationFrame(step);
    });
    return r;
  }
  /* Moves the picture beside the text: right or left on a computer, up on a phone. */
  function shift(cam, size, side, k = .2) {
    if (size.tall) cam.setViewOffset(size.w, size.h, 0, size.h * .2, size.w, size.h);
    else cam.setViewOffset(size.w, size.h, -side * size.w * k, 0, size.w, size.h);
  }
  const rnd = s => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  window.PNX = { $, $$, clamp, lerp, ease, at, stage, shift, rnd, calm, secs };
})();
