/* Year 5 · Unit 5.07 Shapes and Nets */
(function () {
  const { topic, fmt: F } = RS;
  const FILL = [226, 235, 250], NETF = [238, 242, 250], DARK = [150, 160, 175];
  const TOP = [238, 242, 250], FRONT = [196, 212, 236], RIGHT = [150, 172, 208];
  const lab = (d, s, x, y, o = {}) => d.text(s, x, y, Object.assign({ size: 8 }, o));
  const rad = (a) => (a * Math.PI) / 180;
  const C30 = Math.cos(Math.PI / 6);

  /* ---------- solids ---------- */
  const PNAME = { 3: 'triangular', 4: 'square', 5: 'pentagonal', 6: 'hexagonal', 7: 'heptagonal', 8: 'octagonal', 9: 'nonagonal', 10: 'decagonal' };
  const GON = { 3: 'triangle', 4: 'square', 5: 'pentagon', 6: 'hexagon', 7: 'heptagon', 8: 'octagon', 9: 'nonagon', 10: 'decagon' };
  const prismData = (k) => ({ kind: 'prism', k, name: k === 4 ? 'cuboid' : PNAME[k] + ' prism', F: k + 2, E: 3 * k, V: 2 * k });
  const pyrData = (k) => ({ kind: 'pyramid', k, name: k === 3 ? 'triangular-based pyramid' : PNAME[k] + '-based pyramid', F: k + 1, E: 2 * k, V: k + 1 });
  const fev = (s) => s.F + ' faces, ' + s.E + ' edges, ' + s.V + ' vertices';
  const describe = (s) => (s.kind === 'prism'
    ? (s.k === 4 ? 'All 6 faces are rectangles.' : 'Two faces are ' + GON[s.k] + 's and the rest are rectangles.')
    : 'One face is a ' + GON[s.k] + ' and the rest are triangles that meet at a point.');
  const countWork = (s) => (s.kind === 'prism'
    ? ['Faces: 2 ends + ' + s.k + ' rectangles = ' + s.F, 'Edges: ' + s.k + ' on each end + ' + s.k + ' joining them = ' + s.E, 'Vertices: ' + s.k + ' on each end = ' + s.V]
    : ['Faces: 1 base + ' + s.k + ' triangles = ' + s.F, 'Edges: ' + s.k + ' round the base + ' + s.k + ' up to the top = ' + s.E, 'Vertices: ' + s.k + ' on the base + 1 on top = ' + s.V]);

  /** Oblique prism from a convex front face (screen mm, y down), back face offset by off = [dx, dy]. */
  function prism(d, pts, off, fill) {
    const n = pts.length;
    const cx = pts.reduce((a, p) => a + p[0], 0) / n, cy = pts.reduce((a, p) => a + p[1], 0) / n;
    const back = pts.map((p) => [p[0] + off[0], p[1] + off[1]]);
    const vis = pts.map((p, i) => {
      const q = pts[(i + 1) % n];
      let nx = q[1] - p[1], ny = -(q[0] - p[0]);
      if (nx * ((p[0] + q[0]) / 2 - cx) + ny * ((p[1] + q[1]) / 2 - cy) < 0) { nx = -nx; ny = -ny; }
      return nx * off[0] + ny * off[1] > 0.001;
    });
    if (fill) d.poly(pts, { fill, color: fill });
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, pv = (i - 1 + n) % n;
      if (!vis[i]) d.line(back[i][0], back[i][1], back[j][0], back[j][1], { dash: true, w: 0.25, color: DARK });
      if (!vis[i] && !vis[pv]) d.line(pts[i][0], pts[i][1], back[i][0], back[i][1], { dash: true, w: 0.25, color: DARK });
    }
    d.poly(pts);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, pv = (i - 1 + n) % n;
      if (vis[i]) d.line(back[i][0], back[i][1], back[j][0], back[j][1]);
      if (vis[i] || vis[pv]) d.line(pts[i][0], pts[i][1], back[i][0], back[i][1]);
    }
  }
  /** regular k-gon front face, flat bottom, centred at (cx, cy), radius R (screen coords) */
  const face = (k, cx, cy, R) => Array.from({ length: k }, (_, i) => { const a = rad(270 - 180 / k + (i * 360) / k); return [cx + R * Math.cos(a), cy - R * Math.sin(a)]; });
  /** pyramid: k-gon base seen from slightly above, apex above the centre */
  function pyramid(d, k, cx, cy, R, H) {
    const t0 = r0(k);
    const B = Array.from({ length: k }, (_, i) => { const a = rad(t0 + (i * 360) / k); return [cx + R * Math.cos(a), cy + 0.38 * R * Math.sin(a), Math.sin(a)]; });
    const A = [cx, cy - H];
    const front = B.map((p, i) => { const q = B[(i + 1) % k]; return (p[2] + q[2]) / 2 > 0.01; });
    const visV = B.map((_, i) => front[i] || front[(i - 1 + k) % k]);
    d.poly([A].concat(B.filter((_, i) => visV[i]).sort((p, q) => p[0] - q[0]).map((p) => [p[0], p[1]])), { fill: FILL, color: FILL });
    B.forEach((p, i) => { const q = B[(i + 1) % k]; d.line(p[0], p[1], q[0], q[1], front[i] ? {} : { dash: true, w: 0.25, color: DARK }); });
    B.forEach((p, i) => d.line(A[0], A[1], p[0], p[1], visV[i] ? {} : { dash: true, w: 0.25, color: DARK }));
  }
  const r0 = (k) => (k === 4 ? 30 : 90 + 180 / k);
  function drawSolid(d, s, cx, cy) {
    if (s.kind === 'prism') {
      if (s.k === 4) { prism(d, [[cx - 14, cy - 6], [cx + 6, cy - 6], [cx + 6, cy + 8], [cx - 14, cy + 8]], [9, -6], FILL); return; }
      prism(d, face(s.k, cx - 5, cy + 2, 9), [12, -7], FILL);
    } else pyramid(d, s.k, cx, cy + 9, 13, 22);
  }

  /** Cuboid l × w × h drawn isometrically, labels with units. */
  function isoBox(d, l, w, h, bx, by, bw, bh) {
    const s = Math.min((bw - 14) / ((l + w) * C30), (bh - 6) / ((l + w) / 2 + h), 5);
    const ox = bx + 7 + (bw - 14 - (l + w) * C30 * s) / 2 + w * C30 * s, oy = by + 1 + h * s;
    const P = (X, Y, Z) => [ox + (X - Y) * C30 * s, oy + (X + Y) * 0.5 * s - Z * s];
    d.poly([P(0, 0, h), P(l, 0, h), P(l, w, h), P(0, w, h)], { fill: TOP });
    d.poly([P(0, w, 0), P(l, w, 0), P(l, w, h), P(0, w, h)], { fill: FRONT });
    d.poly([P(l, 0, 0), P(l, w, 0), P(l, w, h), P(l, 0, h)], { fill: RIGHT });
    const a = P(l / 2, w, 0), b = P(l, w / 2, 0), c = P(0, w, h / 2);
    lab(d, l + ' cm', a[0], a[1] + 3.5);
    lab(d, w + ' cm', b[0] + 2, b[1] + 3, { align: 'left' });
    lab(d, h + ' cm', c[0] - 1.5, c[1], { align: 'right' });
  }
  /** Net of an l × w × h cuboid: strip of 4 side faces (height h) with top and bottom on the first one. */
  function netDraw(d, l, w, h, x, y, k) {
    const rect = (x0, y0, ww, hh) => d.poly([[x0, y0], [x0 + ww, y0], [x0 + ww, y0 + hh], [x0, y0 + hh]], { fill: NETF, w: 0.3 });
    let cx = x; const sy = y + w * k;
    [l, w, l, w].forEach((ww) => { rect(cx, sy, ww * k, h * k); cx += ww * k; });
    rect(x, y, l * k, w * k); rect(x, sy + h * k, l * k, w * k);
    lab(d, l + ' cm', x + l * k / 2, y - 2.2); lab(d, w + ' cm', x + l * k + 1, y + w * k / 2, { align: 'left' });
    lab(d, h + ' cm', x + (2 * l + 2 * w) * k + 1, sy + h * k / 2, { align: 'left' });
  }

  /* ---------- cube nets: roll a cube over the squares ---------- */
  const OPP = [1, 0, 3, 2, 5, 4];
  function roll(st, dir) {
    const [b, t, n, s, e, w] = st; // bottom, top, north, south, east, west
    if (dir === 'E') return [e, w, n, s, t, b];
    if (dir === 'W') return [w, e, n, s, b, t];
    if (dir === 'N') return [n, s, t, b, e, w];
    return [s, n, b, t, e, w];
  }
  /** face index (0–5) landing on each cell, by rolling a cube from cell 0 */
  function faces(cells) {
    const key = (c) => c[0] + ',' + c[1], idx = new Map(cells.map((c, i) => [key(c), i]));
    const out = Array(cells.length).fill(null), st = Array(cells.length);
    out[0] = 0; st[0] = [0, 1, 2, 3, 4, 5];
    const q = [0];
    while (q.length) {
      const i = q.shift(), [x, y] = cells[i];
      for (const [dx, dy, dir] of [[1, 0, 'E'], [-1, 0, 'W'], [0, -1, 'N'], [0, 1, 'S']]) {
        const j = idx.get(key([x + dx, y + dy]));
        if (j == null || out[j] != null) continue;
        st[j] = roll(st[i], dir); out[j] = st[j][0]; q.push(j);
      }
    }
    return out;
  }
  const has2x2 = (cells) => { const s = new Set(cells.map((c) => c.join(','))); return cells.some(([x, y]) => s.has(x + 1 + ',' + y) && s.has(x + ',' + (y + 1)) && s.has(x + 1 + ',' + (y + 1))); };
  const isNet = (cells) => !has2x2(cells) && new Set(faces(cells)).size === 6;
  /** random 6-square shape; want = true (cube net) / false (not a net) */
  function hexo(r, want, maxC = 5, maxR = 4) {
    for (let t = 0; t < 5000; t++) {
      const cells = [[0, 0]];
      while (cells.length < 6) {
        const [x, y] = r.pick(cells), [dx, dy] = r.pick([[1, 0], [-1, 0], [0, 1], [0, -1]]);
        if (!cells.some((c) => c[0] === x + dx && c[1] === y + dy)) cells.push([x + dx, y + dy]);
      }
      const mx = Math.min(...cells.map((c) => c[0])), my = Math.min(...cells.map((c) => c[1]));
      const norm = cells.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
      const C = Math.max(...norm.map((c) => c[0])) + 1, R = Math.max(...norm.map((c) => c[1])) + 1;
      if (C > maxC || R > maxR) continue;
      if (want === false && has2x2(norm) && t < 3000 && r.chance(0.7)) continue;
      if (isNet(norm) === want) return { cells: norm, C, R };
    }
  }
  /** the same key for two hexominoes that are rotations or reflections of each other */
  function shapeKey(cells) {
    const keys = [];
    for (let k = 0; k < 8; k++) {
      const t = cells.map(([x, y]) => { let [u, v] = k & 4 ? [y, x] : [x, y]; if (k & 1) u = -u; if (k & 2) v = -v; return [u, v]; });
      const mx = Math.min(...t.map((c) => c[0])), my = Math.min(...t.map((c) => c[1]));
      keys.push(t.map(([x, y]) => (x - mx) + ',' + (y - my)).sort().join(' '));
    }
    return keys.sort()[0];
  }
  function drawCells(d, H, x, y, u, labels) {
    H.cells.forEach(([cx, cy], i) => {
      d.poly([[x + cx * u, y + cy * u], [x + (cx + 1) * u, y + cy * u], [x + (cx + 1) * u, y + (cy + 1) * u], [x + cx * u, y + (cy + 1) * u]], { fill: NETF, w: 0.35 });
      if (labels && labels[i]) lab(d, labels[i], x + (cx + 0.5) * u, y + (cy + 0.5) * u, { size: 7.5 });
    });
  }
  /** reason a 6-square shape is not a cube net */
  function whyNot(H, names) {
    if (has2x2(H.cells)) return 'It has a 2 by 2 block of squares. Four faces would meet at one corner, but only 3 faces of a cube meet at a corner.';
    const f = faces(H.cells);
    const pr = [];
    for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) if (f[i] === f[j]) pr.push(names[i] + ' and ' + names[j]);
    if (pr.length === 1) return 'When it is folded, squares ' + pr[0] + ' land on the same face (they overlap), so one face is left open.';
    return 'When it is folded, two squares land on the same face (' + pr[0] + '; ' + pr.slice(1).join(', ') + ' also overlap), so one face is left open. Accept any of these pairs.';
  }

  /* ---------- 2D shapes: pts in a unit box (y down); ticks = equal-side marks on each side; ra = corners with a right-angle mark ---------- */
  const reg = (k) => Array.from({ length: k }, (_, i) => { const a = rad(270 - 180 / k + (i * 360) / k); return [0.5 + 0.5 * Math.cos(a), 0.5 - 0.5 * Math.sin(a)]; });
  const FLAT = [
    { name: 'equilateral triangle', why: '3 equal sides', pts: [[0, 0.93], [1, 0.93], [0.5, 0.064]], ticks: [1, 1, 1] },
    { name: 'isosceles triangle', why: '3 sides, and 2 of them are equal', pts: [[0.2, 1], [0.8, 1], [0.5, 0]], ticks: [0, 1, 1] },
    { name: 'right-angled triangle', why: '3 sides and one right angle', pts: [[0.05, 0.9], [1, 0.9], [0.05, 0.2]], ra: [0] },
    { name: 'square', why: '4 equal sides and 4 right angles', pts: [[0.1, 0.1], [0.9, 0.1], [0.9, 0.9], [0.1, 0.9]], ticks: [1, 1, 1, 1], ra: [0, 1, 2, 3] },
    { name: 'rectangle', why: '4 right angles, and opposite sides are equal', pts: [[0, 0.22], [1, 0.22], [1, 0.78], [0, 0.78]], ticks: [1, 2, 1, 2], ra: [0, 1, 2, 3] },
    { name: 'parallelogram', why: 'opposite sides are equal and parallel, with no right angles', pts: [[0.25, 0.25], [1, 0.25], [0.75, 0.75], [0, 0.75]], ticks: [1, 2, 1, 2] },
    { name: 'rhombus', why: '4 equal sides and no right angles', pts: [[0.5, 0], [0.84, 0.5], [0.5, 1], [0.16, 0.5]], ticks: [1, 1, 1, 1] },
    { name: 'trapezium', why: '4 sides with just one pair of parallel sides', pts: [[0.12, 0.22], [0.62, 0.22], [1, 0.78], [0, 0.78]] },
    { name: 'kite', why: '2 pairs of equal sides that are next to each other', pts: [[0.5, 0], [0.84, 0.34], [0.5, 1], [0.16, 0.34]], ticks: [1, 2, 2, 1] },
    { name: 'pentagon', why: '5 sides', pts: reg(5), ticks: [1, 1, 1, 1, 1] },
    { name: 'hexagon', why: '6 sides', pts: reg(6), ticks: [1, 1, 1, 1, 1, 1] },
    { name: 'heptagon', why: '7 sides', pts: reg(7) },
    { name: 'octagon', why: '8 sides', pts: reg(8) },
  ];
  /** draw a FLAT shape in an S mm box with its top-left corner at (x, y) */
  function drawFlat(d, sh, x, y, S) {
    const P = sh.pts.map(([px, py]) => [x + px * S, y + py * S]), k = P.length;
    d.poly(P, { fill: FILL, w: 0.4 });
    P.forEach((p, i) => {
      const q = P[(i + 1) % k], o = P[(i - 1 + k) % k], L = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / L, uy = (q[1] - p[1]) / L;
      const t = sh.ticks ? sh.ticks[i] : 0, mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
      for (let j = 0; j < t; j++) { const off = (j - (t - 1) / 2) * 0.9; d.line(mx + ux * off - uy * 0.9, my + uy * off + ux * 0.9, mx + ux * off + uy * 0.9, my + uy * off - ux * 0.9, { w: 0.3 }); }
      if (sh.ra && sh.ra.includes(i)) {
        const M = Math.hypot(o[0] - p[0], o[1] - p[1]), vx = (o[0] - p[0]) / M, vy = (o[1] - p[1]) / M, s = 1.7;
        d.poly([[p[0] + ux * s, p[1] + uy * s], [p[0] + (ux + vx) * s, p[1] + (uy + vy) * s], [p[0] + vx * s, p[1] + vy * s]], { open: true, w: 0.25 });
      }
    });
  }
  /* a 2D shape described by its properties */
  const RIDDLE = [
    { d: '4 equal sides and 4 right angles', a: 'square', w: 'A rhombus also has 4 equal sides, but it has no right angles.' },
    { d: '4 right angles. Its opposite sides are equal, but its 4 sides are not all equal', a: 'rectangle', w: 'A square has 4 right angles too, but all its sides are equal.' },
    { d: '4 equal sides but no right angles', a: 'rhombus', w: 'A square also has 4 equal sides, but it has right angles.' },
    { d: '4 sides and no right angles. Its opposite sides are equal and parallel, but its 4 sides are not all equal', a: 'parallelogram', w: 'With 4 equal sides it would be a rhombus.' },
    { d: '4 sides and just one pair of parallel sides', a: 'trapezium', w: 'A parallelogram has two pairs of parallel sides.' },
    { d: '4 sides and no parallel sides. It has two pairs of equal sides, and the equal sides are next to each other', a: 'kite', w: 'In a parallelogram the equal sides are opposite each other.' },
    { d: '3 equal sides and 3 equal angles', a: 'equilateral triangle', w: 'Equilateral means equal sides.' },
    { d: '3 sides. Just two of the sides are equal', a: 'isosceles triangle', w: 'Isosceles means at least 2 equal sides. With all 3 equal we call it equilateral.' },
    { d: '3 sides, and all the sides are different lengths', a: 'scalene triangle', w: 'Two equal sides would make it isosceles.' },
    { d: '5 equal sides and 5 equal angles', a: 'regular pentagon', w: '5 sides: a pentagon. Equal sides and angles: regular.' },
    { d: '6 equal sides and 6 equal angles', a: 'regular hexagon', w: '6 sides: a hexagon. Equal sides and angles: regular.' },
    { d: '8 equal sides and 8 equal angles', a: 'regular octagon', w: '8 sides: an octagon. Equal sides and angles: regular.' },
    { d: '7 straight sides', a: 'heptagon', w: 'Pentagon 5, hexagon 6, heptagon 7, octagon 8.' },
  ];

  /* ---------- corners of a cube net: which corners of the squares land on the same corner of the cube ---------- */
  /** for each corner point "x,y" of the net: a key for the cube corner it folds onto (the 3 faces that meet there) */
  function netCorners(cells) {
    const key = (c) => c[0] + ',' + c[1], idx = new Map(cells.map((c, i) => [key(c), i]));
    const st = Array(cells.length).fill(null); st[0] = [0, 1, 2, 3, 4, 5];
    const q = [0];
    while (q.length) {
      const i = q.shift(), [x, y] = cells[i];
      for (const [dx, dy, dir] of [[1, 0, 'E'], [-1, 0, 'W'], [0, -1, 'N'], [0, 1, 'S']]) {
        const j = idx.get(key([x + dx, y + dy]));
        if (j == null || st[j]) continue;
        st[j] = roll(st[i], dir); q.push(j);
      }
    }
    const at = new Map();
    cells.forEach(([x, y], i) => {
      const [b, , n, s, e, w] = st[i];
      [[x, y, n, w], [x + 1, y, n, e], [x, y + 1, s, w], [x + 1, y + 1, s, e]].forEach(([px, py, f1, f2]) => at.set(px + ',' + py, [b, f1, f2].sort().join('')));
    });
    return at;
  }
  /** inside corners (L-shaped bends) of a net: [O, P, Q] where the edges O–P and O–Q fold together, so P and Q meet */
  function bends(cells) {
    const has = new Set(cells.map((c) => c.join(','))), seen = new Set(), out = [];
    cells.forEach(([cx, cy]) => [[cx, cy], [cx + 1, cy], [cx, cy + 1], [cx + 1, cy + 1]].forEach(([x, y]) => {
      if (seen.has(x + ',' + y)) return; seen.add(x + ',' + y);
      const empty = [[-1, -1], [1, -1], [-1, 1], [1, 1]].filter(([sx, sy]) => !has.has((x + (sx < 0 ? -1 : 0)) + ',' + (y + (sy < 0 ? -1 : 0))));
      if (empty.length === 1) out.push([[x, y], [x + empty[0][0], y], [x, y + empty[0][1]]]);
    }));
    return out;
  }
  /** dot and letter at a corner point of a net, pushed out into the empty space beside it */
  function cornerLabel(d, cells, p, s, x0, y0, u) {
    const has = new Set(cells.map((c) => c.join(',')));
    let vx = 0, vy = 0;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => { if (!has.has((p[0] + (sx < 0 ? -1 : 0)) + ',' + (p[1] + (sy < 0 ? -1 : 0)))) { vx += sx; vy += sy; } });
    const L = Math.hypot(vx, vy) || 1, X = x0 + p[0] * u, Y = y0 + p[1] * u;
    d.circle(X, Y, 0.6, { fill: [20, 24, 33] });
    lab(d, '**' + s + '**', X + (vx / L) * 2.6, Y + (vy / L) * 2.6, { size: 7 });
  }

  /* ======================================================================= */
  topic('5.07.01', {
    title: 'Properties of 2D and 3D shapes',
    notes: [
      '**2D** shapes are flat, with sides and vertices. Rhombus: 4 equal sides. Parallelogram: 2 pairs of parallel sides. Trapezium: 1 pair of parallel sides. Kite: 2 pairs of equal sides next to each other.',
      '**3D** shapes are solid. A **face** is a flat or curved surface, an **edge** is where two faces meet and a **vertex** is a corner point.',
      'A **prism** has the same cross-section all the way through. A **pyramid** has a base and triangles meeting at a point.',
      '**Euler\'s rule:** faces + vertices − edges = 2',
      'Cube and cuboid: 6 faces, 12 edges, 8 vertices.',
    ],
    example: { q: 'A 3D shape has 5 faces, 9 edges and 6 vertices. Two faces are triangles and the rest are rectangles. Name it.', steps: ['2 faces are triangles, so 5 − 2 = 3 faces are rectangles.', 'Two matching triangle ends joined by rectangles make a prism.', 'Check with Euler: 5 + 6 − 9 = 2 ✓'], a: 'A triangular prism' },
    tips: ['An edge is a **line**; a vertex is a **point**. Do not mix them up.', 'Mark each edge as you count it so you do not count it twice. Remember the hidden ones.'],
    support: (r) => {
      const s = r.pick([prismData(3), prismData(4), prismData(5), prismData(6), pyrData(3), pyrData(4), pyrData(5)]);
      const fl = r.pick(FLAT.filter((x) => !/heptagon|octagon/.test(x.name))); // the school's 5.07 notes name polygons only up to the hexagon
      return { q: 'A is a 3D shape. B is a 2D shape. Marks on the sides of B show equal sides.', calc: false,
        parts: [
          { q: 'Name shape A and shape B.', a: 'A: ' + s.name + '.  B: ' + fl.name, w: ['A: ' + describe(s), 'B has ' + fl.why + '.'] },
          { q: 'How many faces, edges and vertices does shape A have?', a: fev(s), w: countWork(s) },
        ],
        diagram: { w: 62, h: 38, draw: (d) => { drawSolid(d, s, 19, 16); lab(d, '**A**', 19, 35.5); drawFlat(d, fl, 42, 7, 18); lab(d, '**B**', 51, 35.5); } } };
    },
    core: (r) => {
      const all = [3, 4, 5, 6].map(prismData).concat([3, 4, 5, 6].map(pyrData));
      let [s, t] = r.shuffle(all); if (s.kind === 'prism' && s.k === 3) [s, t] = [t, s]; // the triangular prism is the worked example
      const flat = r.chance(0.5), R2 = r.pick(RIDDLE.filter((x) => !/heptagon|octagon/.test(x.a)));
      return { calc: false, parts: [
        flat ? { q: 'A 2D shape has ' + R2.d + '. Name the shape.', a: R2.a, w: [R2.w] }
          : { q: 'A 3D shape has ' + fev(s) + '. ' + describe(s) + ' Name the shape.', a: s.name, w: [s.kind === 'prism' ? 'Two matching ends joined by rectangles: a prism.' : 'Triangles meeting at a point: a pyramid.', 'Check with Euler: ' + s.F + ' + ' + s.V + ' − ' + s.E + ' = 2 ✓'] },
        { q: 'A ' + t.name + ' has ' + t.F + ' faces and ' + t.V + ' vertices. Use Euler\'s rule to work out how many edges it has.', a: t.E + ' edges', w: ['faces + vertices − edges = 2', t.F + ' + ' + t.V + ' = ' + (t.F + t.V), (t.F + t.V) + ' − edges = 2, so edges = ' + (t.F + t.V) + ' − 2 = ' + t.E] },
      ] };
    },
    extend: (r) => {
      const k = r.int(7, 10), s = prismData(k), m = r.int(3, 6), p = pyrData(m); // bases up to a hexagon: the names pupils have met
      return { calc: false, parts: [
        { q: 'A prism has two ends that are ' + GON[k] + 's (' + k + ' sides). How many faces, edges and vertices does it have? Check your answer with Euler\'s rule.', a: fev(s), w: countWork(s).concat(['Check: ' + s.F + ' + ' + s.V + ' − ' + s.E + ' = 2 ✓']) },
        { q: 'A pyramid has ' + p.E + ' edges. How many sides does its base have? Name the pyramid and say how many faces it has.', a: m + ' sides; ' + p.name + ' with ' + p.F + ' faces', w: ['Half the edges are round the base and half go up to the top.', p.E + ' ÷ 2 = ' + m + ' sides, so the base is ' + (m === 8 ? 'an ' : 'a ') + GON[m] + '.', 'Faces: 1 base + ' + m + ' triangles = ' + p.F] },
      ] };
    },
  });

  /* ======================================================================= */
  topic('5.07.02', {
    title: 'Making a net of a cuboid',
    notes: [
      'A **net** is a flat shape that folds up to make a 3D shape.',
      'A cuboid has **6** rectangular faces in **3 matching pairs**: top and bottom, front and back, the two ends.',
      'An l × w × h cuboid has two l × w, two l × h and two w × h faces.',
      'To **draw** a net: draw the four side faces in a row, then put the top and the bottom above and below one of them.',
      'Total area of the net = 2 × (l × w + l × h + w × h). This is the **surface area**.',
    ],
    example: { q: 'A cuboid measures 4 cm by 3 cm by 1 cm. Which rectangles are in its net? What is the total area of the net?', steps: ['Pairs of faces: 4 × 3, 4 × 1 and 3 × 1 (cm)', 'Areas: 12 cm^2, 4 cm^2 and 3 cm^2, two of each', 'Total = 2 × (12 + 4 + 3) = 2 × 19 = 38 cm^2'], a: 'Two each of 4 × 3, 4 × 1, 3 × 1; total 38 cm^2' },
    tips: ['Count the faces: a cuboid net needs exactly 6, and matching faces must be the same size.', 'Area is in cm^2. Do not forget to double: there are **two** of each face.'],
    support: (r) => {
      let l, w, h;
      do { l = r.int(3, 8); w = r.int(2, 6); h = r.int(1, 5); } while (l === w || w === h || l === h);
      const fs = [[l, w], [l, h], [w, h]], big = Math.max(l * w, l * h, w * h);
      return { q: 'Here is a cuboid. Not drawn accurately.', calc: false,
        parts: [
          { q: 'List the rectangles you need to make its net.', a: 'Two each of ' + fs.map(([a, b]) => a + ' cm × ' + b + ' cm').join(', '), w: ['6 faces in 3 matching pairs.'] },
          { q: 'What is the area of the biggest face?', a: big + ' cm^2', w: fs.map(([a, b]) => a + ' × ' + b + ' = ' + a * b).concat(['Biggest: ' + big + ' cm^2']) },
        ],
        diagram: { w: 56, h: 34, draw: (d) => isoBox(d, l, w, h, 0, 1, 56, 32) } };
    },
    core: (r) => {
      if (r.chance(0.6)) {
        // drawing the net on 5 mm squared paper: every size fits a panel 13 squares wide and 8 tall
        const [l, w, h] = r.pick([[3, 2, 1], [4, 2, 1], [3, 1, 2], [4, 1, 2], [5, 1, 2], [4, 1, 3], [5, 1, 3], [2, 1, 3], [4, 2, 3], [3, 2, 4]]);
        const A = l * w, B = l * h, C = w * h, S = 2 * (A + B + C);
        return { q: 'A cuboid is ' + l + ' cm long, ' + w + ' cm wide and ' + h + ' cm tall.', calc: false,
          parts: [
            { q: 'Draw a net of the cuboid on the grid. Use one square for each centimetre.', grid: 'grid',
              a: 'Six rectangles joined edge to edge: two ' + l + ' by ' + w + ', two ' + l + ' by ' + h + ' and two ' + w + ' by ' + h + ' (in squares). One correct net: a row of four rectangles, each ' + h + (h === 1 ? ' square' : ' squares') + ' tall and ' + [l, w, l, w].join(', ') + ' squares wide, with a ' + l + ' by ' + w + ' rectangle above and below the first one.',
              w: ['Check: 6 faces in 3 matching pairs, and edges that join are the same length.', 'Other nets are right too, if they fold up with no faces overlapping.'] },
            { q: 'Work out the total area of the net.', a: S + ' cm^2', w: [l + ' × ' + w + ' = ' + A + ',  ' + l + ' × ' + h + ' = ' + B + ',  ' + w + ' × ' + h + ' = ' + C, '2 × (' + A + ' + ' + B + ' + ' + C + ') = 2 × ' + (A + B + C) + ' = ' + S + ' cm^2'] },
          ] };
      }
      let l, w, h;
      do { l = r.int(3, 9); w = r.int(2, 5); h = r.int(2, 6); } while (l === w || w === h || l === h);
      const A = l * w, B = l * h, C = w * h, S = 2 * (A + B + C);
      const k = Math.min(52 / (2 * l + 2 * w), 30 / (h + 2 * w));
      return { q: 'This net folds to make a cuboid. Not drawn accurately.', calc: false,
        parts: [
          { q: 'Write down the length, width and height of the cuboid.', a: l + ' cm × ' + w + ' cm × ' + h + ' cm', w: ['Read the three different lengths on the net.'] },
          { q: 'Work out the total area of the net.', a: S + ' cm^2', w: [l + ' × ' + w + ' = ' + A + ',  ' + l + ' × ' + h + ' = ' + B + ',  ' + w + ' × ' + h + ' = ' + C, '2 × (' + A + ' + ' + B + ' + ' + C + ') = 2 × ' + (A + B + C) + ' = ' + S + ' cm^2'] },
        ],
        diagram: { w: 60, h: (h + 2 * w) * k + 5, draw: (d) => netDraw(d, l, w, h, 1, 4, k) } };
    },
    extend: (r) => {
      const s = r.int(2, 9), l = r.int(4, 10), w = r.int(2, 6), h = r.int(2, 7);
      const S = 2 * (l * w + l * h + w * h);
      return { calc: false, parts: [
        { q: 'The net of a cube has a total area of ' + 6 * s * s + ' cm^2. How long is each edge of the cube?', a: s + ' cm', w: ['A cube has 6 equal square faces.', 'Area of one face = ' + 6 * s * s + ' ÷ 6 = ' + s * s + ' cm^2', s + ' × ' + s + ' = ' + s * s + ', so each edge is ' + s + ' cm'] },
        { q: 'A cuboid is ' + l + ' cm long and ' + w + ' cm wide. The total area of its net is ' + S + ' cm^2. How tall is it?', a: h + ' cm', w: ['Half the net: ' + S + ' ÷ 2 = ' + S / 2 + ' cm^2 (one of each face)', 'Take away the ' + l + ' × ' + w + ' face: ' + S / 2 + ' − ' + l * w + ' = ' + (S / 2 - l * w), 'The other two faces are ' + l + ' × h and ' + w + ' × h, so (' + l + ' + ' + w + ') × h = ' + (S / 2 - l * w), 'h = ' + (S / 2 - l * w) + ' ÷ ' + (l + w) + ' = ' + h + ' cm'] },
      ] };
    },
  });

  /* ======================================================================= */
  topic('5.07.03', {
    title: 'Which nets fold into solids',
    notes: [
      'Not every set of 6 squares folds into a cube (only 11 shapes do). Imagine folding one face at a time.',
      'Check that **no two faces land in the same place** and no face is left open.',
      'In a row of squares, two squares with **one square between them** become **opposite** faces.',
      'Opposite faces never touch in the net. On a normal dice, opposite faces add up to **7**.',
      'At an **inside corner** (an L-shaped bend) the two edges fold together, so the corners at their ends **meet**.',
    ],
    example: { q: 'A dice net has a row of four squares: 1, 2, 6 and 5. Square 3 is above square 2 and square 4 is below it. Which number is opposite 2?', steps: ['In the row, squares with one square between them are opposite: 1 and 6, 2 and 5.', '3 and 4 fold to the top and bottom, so they are opposite.', 'Check: 1 + 6 = 7, 2 + 5 = 7, 3 + 4 = 7 ✓'], a: '5 is opposite 2' },
    tips: ['A 2 by 2 block of squares can never be part of a cube net.', 'A net can look right but still fail: check each face lands in a new place.'],
    support: (r) => {
      const want = r.shuffle([true, false, r.chance(0.5)]);
      const S = [], seen = [];
      want.forEach((wv) => { let H, g = 0; do { H = hexo(r, wv); } while (seen.includes(shapeKey(H.cells)) && ++g < 50); S.push(H); seen.push(shapeKey(H.cells)); }); // three different shapes
      const u = 3.5;
      const yes = 'ABC'.split('').filter((_, i) => want[i]);
      return { q: 'Which of these shapes are nets of a cube?', calc: false, a: yes.join(' and '),
        w: S.map((H, i) => 'ABC'[i] + ': ' + (want[i] ? 'folds into a cube' : 'does not fold: ' + (has2x2(H.cells) ? 'it has a 2 by 2 block of squares' : 'two squares land on the same face'))),
        diagram: { w: 60, h: 4 * u + 7, draw: (d) => S.forEach((H, i) => { const x = 20 * i + 10 - (H.C * u) / 2; drawCells(d, H, x, 1 + (4 - H.R) * u / 2, u); lab(d, '**' + 'ABC'[i] + '**', 20 * i + 10, 4 * u + 5); }) } };
    },
    core: (r) => {
      const H = hexo(r, true), f = faces(H.cells), names = r.shuffle(['A', 'B', 'C', 'D', 'E', 'F']);
      const opp = (i) => names[f.indexOf(OPP[f[i]])];
      const why = (i) => {
        const k = f.indexOf(OPP[f[i]]), [a, b] = [H.cells[i], H.cells[k]];
        const line = (a[0] === b[0] && Math.abs(a[1] - b[1]) === 2) || (a[1] === b[1] && Math.abs(a[0] - b[0]) === 2);
        return line ? [names[i] + ' and ' + opp(i) + ' are in a line with one square between them, so they are opposite.']
          : ['Fold the faces next to ' + names[i] + ' up around it. The face that is left over lands opposite ' + names[i] + ': ' + opp(i) + '.'];
      };
      const i = r.int(0, 5);
      // corners that meet: P and one of Q, R, S, T are the two ends of an inside corner of the net
      const at = netCorners(H.cells), [, P, Qm] = r.pick(bends(H.cells)), kP = at.get(P.join(','));
      const others = r.shuffle([...at.keys()].filter((k) => at.get(k) !== kP)).slice(0, 3).map((k) => k.split(',').map(Number));
      const cand = r.shuffle([Qm].concat(others)), L = ['Q', 'R', 'S', 'T'], ans = L[cand.indexOf(Qm)];
      const u = 7;
      return { q: 'This net folds to make a cube. Its faces are A to F. Five corners are marked P to T.', calc: false,
        parts: [
          { q: 'Which face is opposite face ' + names[i] + '?', a: opp(i), w: why(i) },
          { q: 'Which of the corners Q, R, S and T meets corner P when the net is folded?', a: ans, w: ['P and ' + ans + ' are at the two ends of an inside corner (an L-shaped bend) of the net.', 'The two edges at the bend fold together to make one edge of the cube, so P and ' + ans + ' meet.'] },
        ],
        diagram: { w: Math.max(36, H.C * u + 11), h: H.R * u + 10, draw: (d) => { drawCells(d, H, 5.5, 5, u, names); cornerLabel(d, H.cells, P, 'P', 5.5, 5, u); cand.forEach((c, k) => cornerLabel(d, H.cells, c, L[k], 5.5, 5, u)); } } };
    },
    extend: (r) => {
      const H = hexo(r, true, 5, 4), f = faces(H.cells);
      // dice numbers: pairs adding to 7 on opposite faces
      const pairs = r.shuffle([[1, 6], [2, 5], [3, 4]]).map((p) => r.shuffle(p));
      const num = (face) => pairs[Math.floor(face / 2)][face % 2];
      const shown = [];
      [0, 2, 4].forEach((fp) => { const i = f.indexOf(r.chance(0.5) ? fp : fp + 1); shown.push(i); });
      const hidden = [0, 1, 2, 3, 4, 5].filter((i) => !shown.includes(i));
      const L = ['p', 'q', 'r'];
      const labels = Array(6).fill('');
      shown.forEach((i) => { labels[i] = String(num(f[i])); });
      hidden.forEach((i, k) => { labels[i] = L[k]; });
      const N = hexo(r, false, 5, 4), nnames = ['A', 'B', 'C', 'D', 'E', 'F'];
      const u = 5;
      return { q: 'Shape X is the net of a dice. Opposite faces of a dice add up to 7.', calc: false,
        parts: [
          { q: 'Work out the numbers that go on the faces p, q and r.', a: hidden.map((i, k) => L[k] + ' = ' + num(f[i])).join(',  '), w: hidden.map((i, k) => L[k] + ' is opposite ' + num(OPP[f[i]]) + ', so ' + L[k] + ' = 7 − ' + num(OPP[f[i]]) + ' = ' + num(f[i])) },
          { q: 'Explain why shape Y is **not** the net of a cube. (The squares are lettered to help you.)', a: whyNot(N, nnames) },
        ],
        diagram: { w: 60, h: 4 * u + 7, draw: (d) => {
          drawCells(d, H, 15 - (H.C * u) / 2, 1 + (4 - H.R) * u / 2, u, labels); lab(d, '**X**', 15, 4 * u + 5);
          drawCells(d, N, 45 - (N.C * u) / 2, 1 + (4 - N.R) * u / 2, u, nnames); lab(d, '**Y**', 45, 4 * u + 5);
        } } };
    },
  });
})();
