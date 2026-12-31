/* The PixelNex logo in 3D, measured from the original artwork.
   Three letter plates sit on a cube: P on the left, N on the right, P on top. Sizes run from 0 to 1. */
window.LOGO3D = (() => {
  const box = (x, y, w, h) => [[x, y], [x, y + h], [x + w, y + h], [x + w, y]];
  const D = .17;
  const FACES = {
    left: { side: 0x1d5c86, edge: '#45f2ff', grad: [[0, 0, '#2a8ff0'], [1, 1, '#14e6f6']], parts: [
      { p: [[0, 0], [0, .345], [.1, .345], [.1, .47], [0, .47], [0, .66], [.1, .66], [.1, .78], [0, .78], [0, 1], [.24, 1], [.24, .92], [.13, .92], [.13, .83], [.24, .83], [.24, .9], [.345, .9], [.345, 1], [1, 1], [1, .54], [.7625, .54], [.7625, .8], [.24, .8], [.24, 0]] },
      { p: box(.37, .34, .3925, .195) }, { p: box(.7575, 0, .2425, .21) },
      { p: box(-.15, .65, .09, .1), d: .02, loose: 1 }, { p: box(-.15, .345, .13, .115), d: .02, loose: 1 }] },
    right: { side: 0xa63a22, edge: '#ffa033', grad: [[0, 1, '#ff8d14'], [1, 0, '#ff4d10']], parts: [
      { p: [[0, .42], [0, 1], [.24, 1], [.754, .293], [.754, .71], [.9, .71], [.9, .58], [1, .58], [1, 0], [.754, 0], [.24, .713], [.24, .44], [.127, .44], [.127, .42]] },
      { p: [[.754, .79], [.754, 1], [1, 1], [1, .78]], d: .225 }, { p: [[0, 0], [0, .22], [.12, .22], [.12, .34], [.24, .34], [.24, 0]] },
      { p: box(.754, 0, .246, .7), d: .225, back: .004 },
      { p: box(1.06, .72, .13, .12), d: .02, loose: 1 }, { p: box(.99, .585, .11, .1), d: .02, loose: 1 }, { p: box(1.18, .93, .09, .07), d: .02, loose: 1 }] },
    top: { side: 0x1f6791, edge: '#4bf6ff', grad: [[0, 0, '#2c9df2'], [.75, .75, '#12eef8']], parts: [
      { p: [[0, 0], [0, 1], [.44, 1], [.44, .9], [.55, .9], [.55, .78], [.67, .78], [.67, .38], [.455, .38], [.455, .77], [.22, .77], [.22, .22], [1, .22], [1, 0]] },
      { p: box(.9, .46, .14, .14), d: .14 }, { p: box(.45, 1.05, .11, .11), d: .02, loose: 1 }, { p: box(.58, .905, .095, .095), d: .02, loose: 1, dim: '#2f86b8' }, { p: box(.52, 1.3, .07, .07), d: .02, loose: 1, dim: '#2f86b8' }, { p: box(.68, 1.115, .074, .074), d: .02, loose: 1, dim: '#ff8420' }] },
  };
  const GAP = .035, S = 8.2, PX = 1024, LO = -.3, SPAN = 1.7; // plates stand slightly apart, as in the artwork
  const hit = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
  /* from plate position (u across, v up, w outwards) to the cube */
  const place = { left: (u, v, w) => [u, v, 1 + GAP + w], right: (u, v, w) => [1 + GAP + w, v, 1 - u], top: (u, v, w) => [u, 1 + GAP + w, 1 - v] };

  function solid() {
    const T = THREE, g = new T.Group();
    for (const [name, f] of Object.entries(FACES)) {
      const cv = Object.assign(document.createElement('canvas'), { width: PX, height: PX }), c = cv.getContext('2d'), X = u => (u - LO) / SPAN * PX, Y = v => PX - (v - LO) / SPAN * PX;
      const [a, b] = f.grad, gr = c.createLinearGradient(X(a[0]), Y(a[1]), X(b[0]), Y(b[1])); gr.addColorStop(0, a[2]); gr.addColorStop(1, b[2]);
      f.parts.forEach(q => { c.save(); c.beginPath(); q.p.forEach(([u, v], i) => c[i ? 'lineTo' : 'moveTo'](X(u), Y(v))); c.closePath(); c.fillStyle = q.dim || gr; if (q.back) { c.restore(); return; } c.fill(); c.lineWidth = 16; c.strokeStyle = q.dim || f.edge; c.stroke(); c.restore(); });
      const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
      const front = new T.MeshBasicMaterial({ map: tex }), side = new T.MeshBasicMaterial({ vertexColors: true }), dark = new T.MeshBasicMaterial({ color: new T.Color(f.side).multiplyScalar(.72) });
      const plate = new T.Group();
      f.parts.forEach(q => {
        const s = new T.Shape(q.p.map(([x, y]) => new T.Vector2(x, y))), d = q.d || D, geo = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); geo.translate(0, 0, -d - (q.back || 0));
        const uv = geo.attributes.uv, po = geo.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (po.getX(i) - LO) / SPAN, (po.getY(i) - LO) / SPAN);
        // side walls: outer rims and small pixel notches stay in shadow, as in the artwork
        const G = geo.groups[1], cols = new Float32Array(uv.count * 3).fill(1), lit = new T.Color(f.side), shade = new T.Color(0x0f2444);
        for (let i = G.start; i < G.start + G.count; i += 6) {
          let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (let k = i; k < i + 6; k++) { x0 = Math.min(x0, po.getX(k)); x1 = Math.max(x1, po.getX(k)); y0 = Math.min(y0, po.getY(k)); y1 = Math.max(y1, po.getY(k)); }
          const rim = (x0 === x1 && (x0 === 0 || x0 === 1)) || (y0 === y1 && (y0 === 0 || y0 === 1)), small = Math.hypot(x1 - x0, y1 - y0) < .135, w = !q.loose && !(name === 'top' && x0 >= .9) && (rim || small) ? shade : lit;
          for (let k = i; k < i + 6; k++) cols.set([w.r, w.g, w.b], k * 3);
        }
        geo.setAttribute('color', new T.BufferAttribute(cols, 3));
        plate.add(new T.Mesh(geo, [q.back ? dark : front, side]));
      });
      if (name === 'left') plate.position.z = 1 + GAP;
      if (name === 'right') { plate.rotation.y = Math.PI / 2; plate.position.set(1 + GAP, 0, 1); }
      if (name === 'top') { plate.rotation.x = -Math.PI / 2; plate.position.set(0, 1 + GAP, 1); }
      g.add(plate);
    }
    // the orange pillar of the N also shows its top
    const cap = new T.Mesh(new T.PlaneGeometry(.231, .252), new T.MeshBasicMaterial({ color: 0xff8a1c })); cap.rotation.x = -Math.PI / 2; cap.position.set(1 + GAP - .1125, 1.002, .123); g.add(cap);
    g.children.forEach(o => { o.position.x -= .5; o.position.y -= .5; o.position.z -= .5; }); const out = new T.Group(); g.scale.setScalar(S); out.add(g); return out;
  }
  /* The same logo as small cubes: [x, y, z, colour] */
  function cubes(n = 26, layers = 2) {
    const out = [], cell = 1 / n; for (const [name, f] of Object.entries(FACES)) for (let l = 0; l < layers; l++) for (let i = -8; i < n + 9; i++) for (let j = -8; j < n + 9; j++) {
      const u = (i + .5) * cell, v = (j + .5) * cell, q = f.parts.find(q => !q.back && hit(q.p, u, v)); if (!q || (l && q.loose)) continue;
      const [x, y, z] = place[name](u, v, -(l + .5) * cell - .012), k = Math.max(0, Math.min(1, name === 'right' ? (u + 1 - v) / 2 : (u + v) / 2)), A = new THREE.Color(q.dim || f.grad[0][2]).lerp(new THREE.Color(q.dim || f.grad[1][2]), k); if (l) A.multiplyScalar(.5);
      out.push([(x - .5) * S, (y - .5) * S, (z - .5) * S, A]);
    } return { list: out, size: S * cell };
  }
  return { solid, cubes };
})();
