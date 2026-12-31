/* One pile of cubes builds a new shape for every section. The page lists them in <main data-shapes>. */
{
const { at, stage, shift, rnd, ease, lerp, clamp } = PNX, N = 2600, G = 44;
const load = k => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = A[k]; });
const empty = () => ({ p: new Float32Array(N * 3), c: new Float32Array(N * 3), s: new Float32Array(N) });
const col = new THREE.Color();
function put(o, i, x, y, z, r, g, b, s = 1) { o.p.set([x, y, z], i * 3); col.setRGB(r, g, b, THREE.SRGBColorSpace); o.c.set([col.r, col.g, col.b], i * 3); o.s[i] = s; }
function rest(o, n) { for (let i = n; i < N; i++) { const o2 = rnd(i) > .5; put(o, i, (rnd(i + 11) - .5) * 60, (rnd(i + 3) - .5) * 40, -14 - rnd(i + 5) * 22, o2 ? .16 : .7, o2 ? .55 : .34, o2 ? .7 : .2, .5); } return o; }
/* Reads a picture into cubes; bright parts stand further out. */
function relief(img, keep, deep = 2.2) {
  const cv = Object.assign(document.createElement('canvas'), { width: G, height: G }), c = cv.getContext('2d'); c.drawImage(img, 0, 0, G, G);
  const d = c.getImageData(0, 0, G, G).data, o = empty(), u = 13 / G; let n = 0;
  for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) { const k = (y * G + x) * 4, r = d[k] / 255, g = d[k + 1] / 255, b = d[k + 2] / 255; if (d[k + 3] < 120 || !keep(r, g, b, x, y) || n >= N) continue; put(o, n++, (x - G / 2 + .5) * u, (G / 2 - y - .5) * u, (r + g + b) / 3 * deep - deep / 2, r, g, b); }
  return rest(o, n);
}
/* The logo as cubes, on the same spot as the solid logo so that one turns into the other. */
function logo() {
  const o = empty(), L = LOGO3D.cubes(); let n = 0; L.list.forEach(([x, y, z, c]) => { if (n >= N) return; put(o, n, x, y, z, 0, 0, 0, L.size / .285 * .98); o.c.set([c.r, c.g, c.b], n * 3); n++; }); return rest(o, n);
}
function pad() {
  const cv = Object.assign(document.createElement('canvas'), { width: G, height: G }), c = cv.getContext('2d');
  c.fillStyle = '#eef6ff'; c.beginPath(); c.roundRect(3, 12, 38, 17, 8); c.fill(); c.save(); c.translate(8, 27); c.rotate(.35); c.beginPath(); c.roundRect(-5, -8, 11, 18, 5); c.fill(); c.restore(); c.save(); c.translate(36, 27); c.rotate(-.35); c.beginPath(); c.roundRect(-6, -8, 11, 18, 5); c.fill(); c.restore();
  c.fillStyle = '#1b3358'; c.fillRect(9, 18, 8, 3); c.fillRect(11.5, 15.5, 3, 8); c.fillStyle = '#ff6d1f'; c.fillRect(31, 15, 3, 3); c.fillRect(31, 21, 3, 3); c.fillStyle = '#23c3e8'; c.fillRect(28, 18, 3, 3); c.fillRect(34, 18, 3, 3);
  c.fillStyle = '#8fa9c9'; c.fillRect(20, 17, 4, 2); return cv;
}
function wave() { const o = empty(), w = 48; for (let i = 0; i < N; i++) { const x = i % w, z = Math.floor(i / w), k = x / w; put(o, i, (x - w / 2) * .62, 0, (z - 24) * .62, lerp(.1, 1, k), lerp(.72, .45, k), lerp(.95, .12, k), .92); } return o; }

const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(38, 1, .1, 200);
scene.add(new THREE.HemisphereLight(0xdff2ff, 0x234a7a, 1.5)); const sun = new THREE.DirectionalLight(0xffffff, 2.4); sun.position.set(-5, 9, 12); scene.add(sun);
const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(.285, .285, .285), new THREE.MeshStandardMaterial({ roughness: .45 }), N); mesh.frustumCulled = false;
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), Z = new THREE.Vector3(), C = new THREE.Color(); scene.add(mesh);
const whole = LOGO3D.solid(); scene.add(whole);
Promise.all(['i_ao', 'i_gf', 'i_bs'].map(load)).then(([a, g, b]) => {
  const MAKE = {
    logo: [() => logo(), 1, [.6155, -.7854], 0, 15, 1.1],
    arrow: [() => relief(a, (r, g, b) => (r + g + b) / 3 < .62 || r - b > .25), 1.04, [0, -.35], 0, 38, 1],
    gear: [() => relief(g, (r, g, b, x, y) => { const m = Math.max(r, g, b); return m > .47 && !(b > r && b > g && m < .56); }, 3), 1.04, [.05, .35], 0, 38, 1],
    lion: [() => relief(b, (r, g, b) => !(b > .62 && b > r + .12), 3.4), 1.04, [0, -.3], 0, 38, 1],
    pad: [() => relief(pad(), () => true, 2.4), 1.04, [.35, .4], 0, 38, 1.04],
    wave: [() => wave(), 2.1, [.3, .25], -9, 38, .96],
  };
  const names = PNX.$('main').dataset.shapes.split(' '), list = names.map(n => MAKE[n]), S = list.map(m => m[0]()), U = list.map(m => m[1]), TURN = list.map(m => m[2]), LAST = S.length - 2;
  const SIDE = PNX.secs.map(s => s.classList.contains('right') ? -1 : 1), DROP = list.map(m => m[3]), FOV = list.map(m => m[4]), FAR = tall => list.map((m, i) => names[i] === 'logo' && tall ? 1.42 : m[5]);
  const logoN = LOGO3D.cubes().list.length, i0 = t => t >= 1 || names[0] !== 'logo' ? 1 : ease((t - .05) / .035);
  const r = stage((t, time, dt, size) => {
    const grow = i0(t), i = clamp(Math.floor(t), 0, LAST), k = clamp((t - i - .1) / .8), a = S[i], b = S[i + 1];
    for (let n = 0; n < N; n++) {
      const j = n * 3, d = rnd(n) * .35, e = ease((k - d) / .65), m = Math.sin(e * Math.PI), an = rnd(n + 7) * 6.28 + e * 3;
      V.set(lerp(a.p[j], b.p[j], e) + Math.cos(an) * m * (3 + rnd(n + 1) * 5), lerp(a.p[j + 1], b.p[j + 1], e) + Math.sin(an) * m * (3 + rnd(n + 2) * 4), lerp(a.p[j + 2], b.p[j + 2], e) + m * (rnd(n + 3) * 9 - 2));
      const w = names[i + 1] === 'wave' ? e : 0; if (w) V.y += w * Math.sin(V.x * .5 + time * 1.4) * Math.cos(V.z * .45 + time) * 1.1;
      const s = lerp(a.s[n] * U[i] * (n < logoN && i === 0 ? grow : 1), b.s[n] * U[i + 1], e) * (1 + m * .25); E.set(m * an, m * an * .7, 0); Q.setFromEuler(E); M.compose(V, Q, Z.set(s, s, s)); mesh.setMatrixAt(n, M);
      C.setRGB(lerp(a.c[j], b.c[j], e), lerp(a.c[j + 1], b.c[j + 1], e), lerp(a.c[j + 2], b.c[j + 2], e)); mesh.setColorAt(n, C);
    }
    mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true;
    const [rx, ry] = at(t, TURN); mesh.rotation.set(rx, ry + Math.sin(time * .5) * lerp(.1, .16, clamp(t)), 0); mesh.position.y = at(t, DROP) + Math.sin(time * .9) * .15;
    whole.visible = names[0] === 'logo' && t < .09; whole.rotation.copy(mesh.rotation); whole.position.copy(mesh.position); cam.fov = at(t, FOV); cam.position.set(0, 0, at(t, FAR(size.tall)) * (size.tall ? 10.8 : 8.6) / Math.tan(cam.fov * Math.PI / 360)); cam.aspect = size.w / size.h; shift(cam, size, at(t, SIDE)); r.render(scene, cam);
  });
});
}
