/* Year 7 · Unit 7.13 Transformations (including Similarity and Enlargement) */
(function () {
  const { topic, fmt: F } = RS;
  const n = F.n;
  const FILL = [205, 220, 245], FILL2 = [250, 215, 190], FILL3 = [205, 238, 215];

  /* ---------- helpers ---------- */
  const co = (p) => '(' + n(p[0]) + ', ' + n(p[1]) + ')';
  const coList = (pts) => pts.map(co).join(', ');
  /** "3 right, 2 down" */
  const mv = (dx, dy) => {
    const a = [];
    if (dx) a.push(Math.abs(dx) + (dx > 0 ? ' right' : ' left'));
    if (dy) a.push(Math.abs(dy) + (dy > 0 ? ' up' : ' down'));
    return a.join(', ') || 'no move';
  };
  /** column vector: the two numbers stacked in tall brackets, as the notes pack prints it */
  const vec = (a, b) => '{#' + n(a) + '|' + n(b) + '}';
  const add = (p, q) => [p[0] + q[0], p[1] + q[1]];
  const inBox = (pts, x0, x1, y0, y1) => pts.every(([x, y]) => x >= x0 && x <= x1 && y >= y0 && y <= y1);
  const bbox = (pts) => [Math.min(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[0])), Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[1]))];
  const centroid = (pts) => [pts.reduce((a, p) => a + p[0], 0) / pts.length, pts.reduce((a, p) => a + p[1], 0) / pts.length];

  /** small shapes as offsets from (0, 0) */
  const SHAPES = [
    [[0, 0], [2, 0], [0, 1]],
    [[0, 0], [2, 0], [0, 2]],
    [[0, 0], [1, 0], [1, 2]],
    [[0, 0], [2, 0], [2, 1], [0, 1]],
    [[0, 0], [2, 0], [1, 2]],
    [[0, 0], [2, 0], [2, 1], [1, 1], [1, 2], [0, 2]],
  ];
  /** shapes with no line or rotational symmetry: "describe the transformation" then has only one right answer */
  const ASYM = [
    [[0, 0], [2, 0], [0, 1]],
    [[0, 0], [2, 0], [2, 2], [0, 1]],
    [[0, 0], [3, 0], [0, 1]],
    [[0, 0], [3, 0], [3, 1], [1, 1], [1, 2], [0, 2]],
    [[0, 0], [3, 0], [2, 1], [0, 1]],
  ];
  /** random shape: rotate a random number of quarter turns, then shift so its corner is (0, 0) */
  function shape(r, list) {
    let s = r.pick(list || SHAPES);
    const t = r.int(0, 3);
    for (let i = 0; i < t; i++) s = s.map(([x, y]) => [-y, x]);
    if (r.chance(0.5)) s = s.map(([x, y]) => [-x, y]);
    const [mx, , my] = bbox(s);
    return s.map(([x, y]) => [x - mx, y - my]);
  }
  const shift = (s, p) => s.map((q) => add(q, p));

  /** coordinate grid: o = { x0, x1, y0, y1, s, lab } */
  function plane(o) {
    const s = o.s || 4, lab = o.lab || 1, pl = 5, pt = 3;
    const X = (x) => pl + (x - o.x0) * s, Y = (y) => pt + (o.y1 - y) * s;
    const ax = Math.min(Math.max(0, o.x0), o.x1), ay = Math.min(Math.max(0, o.y0), o.y1);
    // axis numbers, with the box each one takes (mm): a shape or dot drawn over one prints it again on a white patch
    const labs = [];
    const addLab = (str, x, y, al) => { const w = [...str].reduce((a, ch) => a + (ch === '−' ? 1.5 : 1.2), 0.2), h = 1.8; labs.push({ str, x, y, al, b: [al === 'right' ? x - w : x - w / 2, y - h / 2, w, h] }); };
    for (let x = o.x0; x <= o.x1; x++) if (x % lab === 0 && x !== ax) addLab(n(x), X(x), Y(ay) + 2.2, 'center');
    for (let y = o.y0; y <= o.y1; y++) if (y % lab === 0 && y !== ay) addLab(n(y), X(ax) - 1, Y(y), 'right');
    addLab('0', X(ax) - 1, Y(ay) + 2.2, 'right');
    const labText = (d, L) => d.text(L.str, L.x, L.y, { size: 5.5, align: L.al });
    const relabel = (d, hit, bare) => labs.forEach((L) => {
      if (!hit(L.b)) return;
      const [bx, by, bw, bh] = L.b;
      if (!bare) d.poly([[bx, by], [bx + bw, by], [bx + bw, by + bh], [bx, by + bh]], { fill: [255, 255, 255], color: [255, 255, 255], w: 0.1 });
      labText(d, L);
    });
    return {
      X, Y, w: pl + (o.x1 - o.x0) * s + 4, h: pt + (o.y1 - o.y0) * s + 5,
      P: (pts) => pts.map(([x, y]) => [X(x), Y(y)]),
      /** would this shape cover an axis number? */
      covers(pts) { const Pm = pts.map(([x, y]) => [X(x), Y(y)]); return labs.some((L) => boxHitsPoly(L.b, Pm)); },
      draw(d) {
        d.grid(X(o.x0), Y(o.y1), (o.x1 - o.x0) * s, (o.y1 - o.y0) * s, s);
        d.line(X(ax), Y(o.y0), X(ax), Y(o.y1), { w: 0.45 });
        d.line(X(o.x0), Y(ay), X(o.x1), Y(ay), { w: 0.45 });
        labs.forEach((L) => labText(d, L));
        d.text('x', X(o.x1) + 1.3, Y(ay), { size: 6.5, align: 'left' });
        d.text('y', X(ax), Y(o.y1) - 1.8, { size: 6.5 });
      },
      shape(d, pts, label, fill) {
        const Pm = this.P(pts);
        d.poly(Pm, { fill: fill || FILL, w: 0.45 });
        relabel(d, (b) => boxHitsPoly(b, Pm));
        if (label) { const [lx, ly, cl] = labelSpot(Pm); d.text('**' + label + '**', lx, ly, { size: cl < 1.9 ? 6 : 7 }); }
      },
      dot(d, p, label) {
        d.circle(X(p[0]), Y(p[1]), 0.7, { fill: [20, 24, 33] });
        relabel(d, ([bx, by, bw, bh]) => Math.hypot(Math.max(bx - X(p[0]), 0, X(p[0]) - bx - bw), Math.max(by - Y(p[1]), 0, Y(p[1]) - by - bh)) < 0.6, true);
        if (label) d.text(label, X(p[0]) + 1.2, Y(p[1]) - 1.8, { size: 6.5, align: 'left' });
      },
    };
  }
  /* geometry in mm for labels */
  const inPoly = ([x, y], P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };
  const segDist = ([x, y], [x1, y1], [x2, y2]) => { const dx = x2 - x1, dy = y2 - y1, t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - x1 - t * dx, y - y1 - t * dy); };
  const edgeDist = (p, P) => Math.min(...P.map((q, i) => segDist(p, q, P[(i + 1) % P.length])));
  /** does the box [x, y, w, h] touch the polygon P (inside it or within 0.35 mm of an edge)? */
  function boxHitsPoly([bx, by, bw, bh], P) {
    for (let i = 0; i <= 4; i++) for (let j = 0; j <= 2; j++) { const q = [bx + (bw * i) / 4, by + (bh * j) / 2]; if (inPoly(q, P) || edgeDist(q, P) < 0.35) return true; }
    return P.some((q) => q[0] >= bx && q[0] <= bx + bw && q[1] >= by && q[1] <= by + bh);
  }
  /** the point inside P furthest from its edges (so a letter does not sit on a thin arm's outline): [x, y, clearance] */
  function labelSpot(P) {
    const [x0, x1, y0, y1] = bbox(P), c = centroid(P);
    let best = [c[0], c[1], -1];
    for (let x = x0; x <= x1; x += 0.25) for (let y = y0; y <= y1; y += 0.25) {
      if (!inPoly([x, y], P)) continue;
      const cl = edgeDist([x, y], P), sc = cl - 0.02 * Math.hypot(x - c[0], y - c[1]);
      if (sc > best[3] || best[3] === undefined) best = [x, y, cl, sc];
    }
    return best;
  }

  /** triangle with side labels (sides 0-1, 1-2, 2-0) and angle labels at the vertices */
  function tri(d, pts, sides, angles, vlabels, fill, marks) {
    d.poly(pts, { fill: fill || FILL, w: 0.4 });
    const c = centroid(pts);
    for (let i = 0; i < 3; i++) {
      const p = pts[i], q = pts[(i + 1) % 3], o = pts[(i + 2) % 3];
      if (sides && sides[i]) {
        const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
        let nx = -(q[1] - p[1]), ny = q[0] - p[0];
        const L = Math.hypot(nx, ny); nx /= L; ny /= L;
        if ((m[0] - c[0]) * nx + (m[1] - c[1]) * ny < 0) { nx = -nx; ny = -ny; }
        // push the label's box (half width x half height) clear of the side, plus a gap
        const hw = String(sides[i]).length * 0.72, off = hw * Math.abs(nx) + 1.3 * Math.abs(ny) + 0.9;
        d.text(sides[i], m[0] + nx * off, m[1] + ny * off, { size: 7 });
      }
      // directions (degrees, counter-clockwise, y up) of the two sides at this corner, and the angle between them
      const dir = (t) => (Math.atan2(-(t[1] - p[1]), t[0] - p[0]) * 180) / Math.PI;
      let a0 = dir(q), a1 = dir(o);
      if (((a1 - a0 + 360) % 360) > 180) [a0, a1] = [a1, a0];
      const span = (a1 - a0 + 360) % 360, mid = ((a0 + span / 2) * Math.PI) / 180;
      if (marks && marks[i]) for (let k = 0; k < marks[i]; k++) d.arc(p[0], p[1], 2.8 + 0.75 * k, a0, a0 + span, { w: 0.3 });
      if (angles && angles[i]) {
        // along the bisector, just far enough out that the label's box clears both sides
        const hw = String(angles[i]).length * 0.7, sh = Math.sin((span * Math.PI) / 360);
        const need = [a0, a1].map((a) => { const t = (a * Math.PI) / 180; return hw * Math.abs(Math.sin(t)) + 1.2 * Math.abs(Math.cos(t)) + 0.5; });
        const r = Math.max(4, Math.max(...need) / sh);
        d.text(angles[i], p[0] + r * Math.cos(mid), p[1] - r * Math.sin(mid), { size: 6.5 });
      }
      if (vlabels && vlabels[i]) {
        const dx = p[0] - c[0], dy = p[1] - c[1], L = Math.hypot(dx, dy);
        d.text(vlabels[i], p[0] + (dx / L) * 2.6, p[1] + (dy / L) * 2.6, { size: 7 });
      }
    }
  }

  /** triangle (y up) with base 0-1 of length 1 and angles A at 0, B at 1 (degrees) */
  const triAngles = (A, B) => {
    const a = (A * Math.PI) / 180, b = (B * Math.PI) / 180, k = Math.sin(b) / Math.sin(a + b);
    return [[0, 0], [1, 0], [k * Math.cos(a), k * Math.sin(a)]];
  };
  /** triangle (y up) with sides 0-1 = s (base), 1-2 = q, 2-0 = p */
  const triSides = (p, q, s) => { const x = (s * s + p * p - q * q) / (2 * s); return [[0, 0], [s, 0], [x, Math.sqrt(Math.max(0, p * p - x * x))]]; };
  /** turn y-up points into mm (y down) at scale k, flipped left-right if asked, with the box's bottom-left (or bottom-right) at (x, y) */
  const place = (pts, k, x, y, flip) => {
    const [x0, x1, y0] = bbox(pts);
    return pts.map(([u, v]) => [flip ? x - (u - x0) * k : x + (u - x0) * k, y - (v - y0) * k]);
  };
  /** rotation of p about c: kind = 'cw' (90° clockwise), 'acw' (90° anticlockwise) or 'half' (180°) */
  const rot = (p, c, kind) => {
    const dx = p[0] - c[0], dy = p[1] - c[1];
    if (kind === 'cw') return [c[0] + dy, c[1] - dx];
    if (kind === 'acw') return [c[0] - dy, c[1] + dx];
    return [c[0] - dx, c[1] - dy];
  };
  const ROTNAME = { cw: '90° clockwise', acw: '90° anticlockwise', half: '180°' }, ROTALT = { cw: ' (or 270° anticlockwise)', acw: ' (or 270° clockwise)', half: '' };

  /** reflect p in mirror m = { t: 'x'|'y'|'yx', v } */
  const refl = (p, m) => (m.t === 'x' ? [2 * m.v - p[0], p[1]] : m.t === 'y' ? [p[0], 2 * m.v - p[1]] : [p[1], p[0]]);
  const mirrorName = (m) => (m.t === 'yx' ? 'the line y = x' : m.v === 0 ? (m.t === 'x' ? 'the y-axis (x = 0)' : 'the x-axis (y = 0)') : 'the line ' + m.t + ' = ' + n(m.v));
  const drawMirror = (G, d, m, o) => {
    if (m.t === 'x') { d.line(G.X(m.v), G.Y(o.y0), G.X(m.v), G.Y(o.y1), { dash: true, w: 0.5 }); }
    else if (m.t === 'y') { d.line(G.X(o.x0), G.Y(m.v), G.X(o.x1), G.Y(m.v), { dash: true, w: 0.5 }); }
    else d.line(G.X(Math.max(o.x0, o.y0)), G.Y(Math.max(o.x0, o.y0)), G.X(Math.min(o.x1, o.y1)), G.Y(Math.min(o.x1, o.y1)), { dash: true, w: 0.5 });
  };

  /** place an object and its image (made by fn) inside the box; returns { A, B } */
  function placePair(r, box, fn, opts = {}) {
    // opts.clear: the plane; the drawn shapes (A, and B too if opts.clearB) keep off its axis numbers (dropped after 2000 tries)
    for (let t = 0; t < 4000; t++) {
      const s = shape(r, opts.shapes);
      const [, sw, , sh] = bbox(s);
      const A = shift(s, [r.int(box.x0 + 1, box.x1 - sw - 1), r.int(box.y0 + 1, box.y1 - sh - 1)]);
      const B = A.map(fn);
      if (!inBox(B, box.x0 + 1, box.x1 - 1, box.y0 + 1, box.y1 - 1)) continue;
      if (opts.ok && !opts.ok(A, B)) continue;
      if (opts.clear && t < 2000 && (opts.clear.covers(A) || (opts.clearB && opts.clear.covers(B)))) continue;
      if (B.every((p, i) => p[0] === A[i][0] && p[1] === A[i][1])) continue;
      return { A, B };
    }
    return null;
  }
  /** do two polygons' bounding boxes overlap (with interior)? */
  const overlap = (P, Q) => { const a = bbox(P), b = bbox(Q); return a[0] < b[1] && b[0] < a[1] && a[2] < b[3] && b[2] < a[3]; };

  /* ======================================================================= */
  topic('7.13.01', {
    title: 'Congruent and similar shapes',
    notes: [
      '**Congruent** shapes are exactly the same shape **and** size.',
      '**Similar** shapes are the same shape but can be a different size: the angles are equal and every side is multiplied by the same **scale factor**.',
      'Shapes can be turned or flipped and still be congruent or similar.',
      'Congruent shapes are similar too (scale factor 1).',
    ],
    example: { q: 'Rectangle A is 2 cm by 3 cm. Rectangle B is 4 cm by 6 cm. Rectangle C is 4 cm by 9 cm. Which is similar to A?', steps: ['A → B: 2 × 2 = 4 and 3 × 2 = 6. Same scale factor (2).', 'A → C: 2 × 2 = 4 but 3 × 3 = 9. Different scale factors.'], a: 'B is similar to A (scale factor 2). C is not.' },
    tips: ['Match up corresponding sides (shortest with shortest, longest with longest), not the way the shapes are facing.', 'Adding the same amount to every side does **not** make a similar shape: you must multiply.'],
    support: (r) => {
      const [a, b] = r.pick([[1, 2], [2, 1], [1, 3], [2, 3]]);
      // right-angled triangles with legs (horizontal, vertical)
      const T = (h, v, flip) => (flip ? [[h, 0], [0, 0], [h, v]] : [[0, 0], [h, 0], [0, v]]);
      const others = r.shuffle([
        { kind: 'cong', pts: r.chance(0.5) ? T(b, a, false) : T(a, b, true) },
        { kind: 'sim', pts: T(2 * a, 2 * b, r.chance(0.5)) },
        { kind: 'no', pts: T(a + 1, b + 1, r.chance(0.5)) },
      ]);
      const labels = ['P', 'Q', 'R'];
      const cong = labels[others.findIndex((o) => o.kind === 'cong')], sim = labels[others.findIndex((o) => o.kind === 'sim')];
      const s = 2.9, X = (x) => 1 + x * s, Y = (y) => 24 - y * s; // 8 rows: the tallest triangle (6) stays inside the grid
      return {
        q: 'Look at the triangles on the grid.', calc: false,
        parts: [
          { q: 'Which triangle is congruent to A?', a: cong, w: ['Same side lengths as A (' + a + ' and ' + b + ' squares), just turned or flipped.'] },
          { q: 'Which triangle is similar to A but not congruent?', a: sim, w: ['Every side is doubled: ' + a + ' → ' + 2 * a + ' and ' + b + ' → ' + 2 * b + '. Scale factor 2.'] },
        ],
        diagram: { w: 60, h: 27, draw: (d) => {
          d.grid(X(0), Y(8), 20 * s, 8 * s, s);
          const all = [{ pts: T(a, b, false), lab: 'A', fill: FILL2 }].concat(others.map((o, i) => ({ pts: o.pts, lab: labels[i] })));
          all.forEach((o, i) => {
            const pts = shift(o.pts, [1 + 5 * i, 1]);
            d.poly(pts.map(([x, y]) => [X(x), Y(y)]), { fill: o.fill || FILL, w: 0.4 });
            d.text('**' + o.lab + '**', X(1 + 5 * i) + 2, Y(0) + 1.7, { size: 7, align: 'left' });
          });
        } },
      };
    },
    core: (r) => {
      const a = r.int(2, 5), b = r.int(a + 1, 7), k = r.int(2, 3), m = r.int(1, 3);
      const rects = r.shuffle([{ s: [k * a, k * b], sim: true }, { s: [a + m, b + m], sim: false }]);
      const nm = ['B', 'C'];
      const simName = nm[rects.findIndex((x) => x.sim)], notName = nm[rects.findIndex((x) => !x.sim)];
      const notR = rects.find((x) => !x.sim).s;
      const p = r.int(2, 4), q = r.int(p + 1, 6), yes = r.chance(0.5), k2 = r.int(2, 4);
      const t2 = yes ? [p * k2, q * k2] : [p * k2, q * k2 + r.pick([-1, 1, 2])];
      return { calc: false, parts: [
        { q: 'Rectangle A is ' + a + ' cm by ' + b + ' cm. Rectangle B is ' + rects[0].s[0] + ' cm by ' + rects[0].s[1] + ' cm. Rectangle C is ' + rects[1].s[0] + ' cm by ' + rects[1].s[1] + ' cm. Which rectangle is similar to A? Explain your answer.',
          a: simName + ': both sides are × ' + k, w: ['A → ' + simName + ': ' + a + ' × ' + k + ' = ' + k * a + ' and ' + b + ' × ' + k + ' = ' + k * b + ' (same scale factor)', 'A → ' + notName + ': ' + a + ' → ' + notR[0] + ' and ' + b + ' → ' + notR[1] + ' (+' + m + ' each, not the same multiplier)'] },
        { q: 'Is a ' + p + ' cm by ' + q + ' cm rectangle similar to a ' + t2[0] + ' cm by ' + t2[1] + ' cm rectangle? Explain.',
          a: yes ? 'Yes: both sides × ' + k2 : 'No: ' + p + ' × ' + k2 + ' = ' + t2[0] + ' but ' + q + ' × ' + k2 + ' = ' + q * k2 + ', not ' + t2[1] + ', so the scale factors are different', w: [p + ' × ' + k2 + ' = ' + t2[0], yes ? q + ' × ' + k2 + ' = ' + t2[1] + ', the same scale factor' : q + ' × ' + k2 + ' = ' + q * k2 + ', not ' + t2[1]] },
      ] };
    },
    extend: (r) => {
      const [a, b, c] = r.pick([[4, 6, 10], [2, 5, 5], [4, 10, 6], [6, 8, 9], [4, 7, 10], [8, 12, 12], [6, 10, 15], [2, 3, 7]]);
      const k = c / a, L = b * k;
      return { calc: false, parts: [
        { q: 'Explain why all squares are similar, but not all rectangles are similar.', a: 'Any two squares have the same angles (90°), and all sides of a square are equal, so every side scales by the same factor. Two rectangles need not: e.g. 1 by 2 and 1 by 3.', w: ['Squares: same angles, and both sides scale by the same amount.', 'Rectangles: e.g. 1 × 2 and 1 × 3 have the same angles but the sides do not scale by the same factor.'] },
        { q: 'Rectangle P is ' + a + ' cm by ' + b + ' cm. Rectangle Q is similar to P. The side of Q that matches the ' + a + ' cm side is ' + c + ' cm. Find the other side of Q.', a: n(L) + ' cm', w: ['Scale factor = ' + c + ' ÷ ' + a + ' = ' + n(k), b + ' × ' + n(k) + ' = ' + n(L) + ' cm'] },
        { q: 'Which transformation can make a shape that is similar but **not** congruent?', a: 'Enlargement (with scale factor not 1)', w: ['Translations, reflections and rotations keep the size the same, so give congruent shapes.'] },
      ] };
    },
  });

  /* ======================================================================= */
  topic('7.13.02', {
    title: 'Angles in similar triangles',
    notes: [
      'Similar triangles have **equal corresponding angles**.',
      'Corresponding angles are in matching positions: match them using the vertex letters or the side lengths.',
      'Angles in a triangle add up to **180°**.',
      'Enlarging a triangle changes the side lengths but **never** the angles.',
    ],
    example: { q: 'Triangles ABC and PQR are similar. A matches P, B matches Q and C matches R. Angle A = 50° and angle B = 70°. Find angle R.', steps: ['Angle C = 180° − 50° − 70° = 60°', 'R matches C, so the angles are equal'], a: 'Angle R = 60°' },
    tips: ['Do not multiply angles by the scale factor: angles stay the same.', 'A triangle may be turned or flipped: use the letters to match the angles, not the position on the page.'],
    support: (r) => {
      const A = r.int(30, 80), B = r.int(30, 140 - A), C = 180 - A - B;
      return { q: 'Triangles ABC and DEF are similar. A matches D, B matches E and C matches F. Angle A = ' + A + '° and angle B = ' + B + '°.', calc: false, parts: [
        { q: 'Write down angles D and E.', a: 'D = ' + A + '°, E = ' + B + '°', w: ['D matches A and E matches B.'] },
        { q: 'Work out angle F.', a: C + '°', w: ['F matches C = 180° − ' + A + '° − ' + B + '° = ' + C + '°'] },
      ] };
    },
    core: (r) => {
      // not too flat (C at most 100°, B at most 105°), so the angle labels fit inside the drawing
      let A, B, t = 0; do { A = r.int(35, 75); B = r.int(35, 145 - A); } while ((A + B < 80 || B > 105) && ++t < 100);
      if (t >= 100) { A = 50; B = 60; }
      const C = 180 - A - B;
      // drawn with the real angles (an obtuse angle looks obtuse); the big one is 1.2 times as big and flipped
      const u = triAngles(A, B), [, W, , H] = bbox(u), k0 = Math.min(21 / W, 20 / H);
      const sm = place(u, k0, 4, 24.5), big = place(u, 1.2 * k0, 56, 34, true);
      return { q: 'Triangles ABC and PQR are similar. A matches P, B matches Q and C matches R. They are not drawn accurately.\nFind the angles marked a and b.', calc: false,
        parts: [
          { q: 'Find a.', a: 'a = ' + C + '°', w: ['a is at R, which matches C.', 'C = 180° − ' + A + '° − ' + B + '° = ' + C + '°'] },
          { q: 'Find b.', a: 'b = ' + A + '°', w: ['b is at P, which matches A, so b = ' + A + '°'] },
        ],
        diagram: { w: 60, h: 38, draw: (d) => {
          tri(d, sm, null, [A + '°', B + '°', ''], ['A', 'B', 'C']);
          tri(d, big, null, ['b', '', 'a'], ['P', 'Q', 'R'], FILL2);
        } } };
    },
    extend: (r) => {
      const A = r.pick([20, 30, 36, 40, 44, 50, 70, 80, 100, 110]), base = (180 - A) / 2;
      let u, v, w3, n0 = 0; do { u = r.int(35, 75); v = r.int(35, 140 - u); w3 = 180 - u - v; } while (v === w3 && ++n0 < 50); // v = w3 would print the same pair of angles twice
      if (v === w3) { u = 50; v = 60; w3 = 70; }
      const same = r.chance(0.5);
      const w2 = same ? w3 : w3 + r.pick([-10, 10, 15].filter((e) => w3 + e !== v)); // w2 = v would make the triangles match
      const nm = r.name();
      return { calc: false, parts: [
        { q: 'Triangle ABC is isosceles with AB = AC and angle A = ' + A + '°. Triangle PQR is similar to ABC, with P matching A. Find angle Q.', a: n(base) + '°', w: ['Base angles of ABC: (180° − ' + A + '°) ÷ 2 = ' + n(base) + '°', 'Q matches B, so Q = ' + n(base) + '°'] },
        { q: nm + ' says a triangle with angles ' + u + '° and ' + v + '° is similar to a triangle with angles ' + u + '° and ' + w2 + '°. Is ' + nm + ' right? Explain.', a: same ? 'Yes: both triangles have angles ' + u + '°, ' + v + '° and ' + w3 + '°' : 'No: the first has angles ' + u + '°, ' + v + '°, ' + w3 + '°; the second has ' + u + '°, ' + w2 + '°, ' + (180 - u - w2) + '°',
          w: ['Third angle of the first: 180° − ' + u + '° − ' + v + '° = ' + w3 + '°', 'Third angle of the second: 180° − ' + u + '° − ' + w2 + '° = ' + (180 - u - w2) + '°', same ? 'All three angles match, so they are similar.' : 'The angles do not all match, so they are not similar.'] },
      ] };
    },
  });

  /* ======================================================================= */
  function simTriSides(r, ks) {
    let p, q, s;
    do { p = r.int(2, 8); q = r.int(p + 1, 10); s = r.int(q + 1, 12); } while (p + q <= s);
    let k = r.pick(ks);
    if (k % 1) { p *= 2; q *= 2; s *= 2; }
    return { p, q, s, k };
  }
  topic('7.13.03', {
    title: 'Lengths in similar triangles',
    notes: [
      'In similar triangles every length is multiplied by the same **scale factor**.',
      '**Scale factor = big side ÷ small side** (use a pair of corresponding sides).',
      'Small to big: **multiply** by the scale factor. Big to small: **divide**.',
      'Match corresponding sides first: they are opposite equal angles.',
    ],
    example: { q: 'Two triangles are similar. The small one has sides 4 cm and 6 cm. The matching sides of the big one are 10 cm and x cm. Find x.', steps: ['Scale factor = big ÷ small = 10 ÷ 4 = 2.5', 'x is in the big triangle: x = 6 × 2.5 = 15'], a: 'x = 15 cm' },
    tips: ['Find the scale factor from a pair of sides you know **both** of.', 'Check: the bigger triangle must have the bigger lengths.'],
    support: (r) => {
      const a = r.int(2, 6), k = r.int(2, 4), b = r.int(a + 1, 9);
      return { q: 'Triangle Q is similar to triangle P. A side of ' + a + ' cm on P matches a side of ' + k * a + ' cm on Q.', calc: false, parts: [
        { q: 'Work out the scale factor.', a: String(k), w: [k * a + ' ÷ ' + a + ' = ' + k] },
        { q: 'Another side of P is ' + b + ' cm. Work out the matching side of Q.', a: k * b + ' cm', w: [b + ' × ' + k + ' = ' + k * b] },
      ] };
    },
    core: (r) => {
      const { p, q, s, k } = simTriSides(r, [2, 3, 1.5, 2.5]);
      // the real shape (a very flat one is made a little taller), both facing the same way; the big one is drawn 1.4 times as big
      const t0 = triSides(p, q, s), u = t0.map(([x, y]) => [x, y * Math.max(1, (0.32 * s) / t0[2][1])]), [, W, , H] = bbox(u), k0 = Math.min(19 / W, 14 / H);
      const sm = place(u, k0, 7, 20), big = place(u, 1.4 * k0, 29.5, 34);
      return { q: 'The two triangles are similar. Equal angles are marked the same. They are not drawn accurately.\nFind the lengths x and y.', calc: false,
        parts: [
          { q: 'Find x.', a: 'x = ' + n(q * k) + ' cm', w: ['Scale factor = ' + n(p * k) + ' ÷ ' + p + ' = ' + n(k), 'x = ' + q + ' × ' + n(k) + ' = ' + n(q * k)] },
          { q: 'Find y.', a: 'y = ' + s + ' cm', w: ['y = ' + n(s * k) + ' ÷ ' + n(k) + ' = ' + s] },
        ],
        diagram: { w: 60, h: 38, draw: (d) => {
          // sides: 0-1 base (s), 1-2 right (q), 2-0 left (p)
          tri(d, sm, ['y', q + ' cm', p + ' cm'], null, null, FILL, [1, 2, 3]);
          tri(d, big, [n(s * k) + ' cm', 'x', n(p * k) + ' cm'], null, null, FILL2, [1, 2, 3]);
        } } };
    },
    extend: (r) => {
      // AD, DE and AE make a real triangle; AB = k × AD with k a whole number, so the scale factor is whole
      const k = r.pick([2, 3]);
      let ad, DE, ae, t = 0;
      do { ad = r.int(2, 6); DE = r.int(3, 8); ae = r.int(3, 8); } while ((DE === ae || ad === ae || ad + DE <= ae + 1 || ad + ae <= DE + 1 || DE + ae <= ad + 1) && ++t < 200);
      if (t >= 200) { ad = 4; DE = 5; ae = 6; }
      const db = (k - 1) * ad, ab = ad + db, BC = DE * k, AC = ae * k;
      return { q: 'In triangle ABC, D is on AB and E is on AC. DE is parallel to BC, so the small triangle ADE and the big triangle ABC are similar.\nAD = ' + ad + ' cm, DB = ' + db + ' cm and DE = ' + DE + ' cm.', calc: false, parts: [
        { q: 'Work out the length of BC.', a: 'BC = ' + BC + ' cm', w: ['AB = AD + DB = ' + ad + ' + ' + db + ' = ' + ab + ' cm', 'Scale factor = big ÷ small = AB ÷ AD = ' + ab + ' ÷ ' + ad + ' = ' + k, 'BC = ' + DE + ' × ' + k + ' = ' + BC + ' cm'] },
        { q: 'AC = ' + AC + ' cm. Work out the length of EC.', a: 'EC = ' + (AC - ae) + ' cm', w: ['AE is in the small triangle: AE = ' + AC + ' ÷ ' + k + ' = ' + ae + ' cm', 'EC = AC − AE = ' + AC + ' − ' + ae + ' = ' + (AC - ae) + ' cm'] },
      ] };
    },
  });

  /* ======================================================================= */
  const EBOX = { x0: 0, x1: 12, y0: 0, y1: 8 };
  /** object A, centre C, scale factor k, image B: all inside the 12 × 8 grid */
  function enlargement(r, k, opts = {}) {
    for (let t = 0; t < 4000; t++) {
      const s = shape(r, opts.shapes || SHAPES.slice(0, 5));
      const [, sw, , sh] = bbox(s);
      if (k * sw > 9 || k * sh > 7) continue;
      const C = [r.int(1, 11), r.int(1, 7)];
      const A = shift(s, [r.int(1, 11 - sw), r.int(1, 7 - sh)]);
      const B = A.map((p) => [C[0] + k * (p[0] - C[0]), C[1] + k * (p[1] - C[1])]);
      if (!inBox(B, 1, 12, 1, 8)) continue;
      const [ax0, ax1, ay0, ay1] = bbox(A);
      const inside = C[0] >= ax0 && C[0] <= ax1 && C[1] >= ay0 && C[1] <= ay1;
      if (inside) continue;
      if (opts.apart && overlap(A, B)) continue;
      return { A, B, C, k };
    }
  }
  const enlargeWork = (E) => E.A.map((p, i) => co(p) + ': ' + mv(p[0] - E.C[0], p[1] - E.C[1]) + ' from the centre; × ' + E.k + ' → ' + co(E.B[i])).slice(0, 3);

  topic('7.13.04', {
    title: 'Enlarging a shape from a centre',
    notes: [
      'An **enlargement** changes the size of a shape. Every length is multiplied by the **scale factor**.',
      'From the **centre of enlargement**, count across and up to each vertex, then multiply both distances by the scale factor.',
      'Plot the new vertices and join them up. The image is similar to the object.',
      'Check: each side of the image should be k times as long.',
    ],
    example: { q: 'Triangle A has vertices (1,\u00a02), (3,\u00a02) and (1,\u00a03). Enlarge it by scale factor 2, centre (0,\u00a01).', steps: ['(1,\u00a02) is 1 right, 1 up from (0,\u00a01). Double: 2 right, 2 up → (2,\u00a03)', '(3,\u00a02): 3 right, 1 up → 6 right, 2 up → (6,\u00a03)', '(1,\u00a03): 1 right, 2 up → 2 right, 4 up → (2,\u00a05)', 'Check: base 2 → 4, so lengths × 2'], a: '(2,\u00a03), (6,\u00a03) and (2,\u00a05)' },
    tips: ['Count from the **centre**, not from the origin, and count across then up, never diagonally.', 'Multiply the distances from the centre, not the coordinates themselves.'],
    support: (r) => {
      const E = enlargement(r, 2, { apart: true });
      const G = plane({ x0: 0, x1: 12, y0: 0, y1: 8, s: 4, lab: 2 });
      return { q: 'Enlarge shape A by scale factor 2, centre ' + co(E.C) + '.\nDraw the image on the grid and write down the coordinates of its vertices.', calc: false,
        a: coList(E.B), w: enlargeWork(E),
        diagram: { w: G.w, h: G.h, draw: (d) => { G.draw(d); G.shape(d, E.A, 'A'); G.dot(d, E.C); } } };
    },
    core: (r) => {
      const k = r.pick([2, 3, 3]);
      const E = enlargement(r, k);
      const G = plane({ x0: 0, x1: 12, y0: 0, y1: 8, s: 4, lab: 2 });
      return { q: 'Enlarge shape A by scale factor ' + k + ', centre ' + co(E.C) + '.\nWrite down the coordinates of the vertices of the image.', calc: false,
        a: coList(E.B), w: enlargeWork(E).concat(['Check: every side of the image is ' + k + ' times as long.']),
        diagram: { w: G.w, h: G.h, draw: (d) => { G.draw(d); G.shape(d, E.A, 'A'); G.dot(d, E.C); } } };
    },
    extend: (r) => {
      const C = [r.int(1, 5), r.int(1, 5)], k = 3;
      const offs = r.pick([[[-1, 1], [1, 1], [-1, 2]], [[1, -1], [2, -1], [1, 1]], [[-2, -1], [-1, -1], [-1, 1]], [[1, 1], [2, 1], [2, -1]]]);
      const A = offs.map((o) => add(C, o)), B = offs.map((o) => [C[0] + k * o[0], C[1] + k * o[1]]);
      const k2 = 2, C2 = [r.int(-3, 3), r.int(-3, 3)], o2 = [r.nz(-4, 4), r.nz(-4, 4)];
      const Q = add(C2, o2), Q2 = [C2[0] + k2 * o2[0], C2[1] + k2 * o2[1]];
      return { calc: false, parts: [
        { q: 'Triangle T has vertices ' + coList(A) + '. Enlarge T by scale factor ' + k + ', centre ' + co(C) + '. Give the coordinates of the image.', a: coList(B), w: A.map((p, i) => co(p) + ': ' + mv(offs[i][0], offs[i][1]) + '; × 3 → ' + mv(3 * offs[i][0], 3 * offs[i][1]) + ' → ' + co(B[i])) },
        { q: 'A point Q is enlarged by scale factor 2, centre ' + co(C2) + '. Its image is ' + co(Q2) + '. Find the coordinates of Q.', a: 'Q = ' + co(Q), w: [co(Q2) + ' is ' + mv(Q2[0] - C2[0], Q2[1] - C2[1]) + ' from the centre', 'Halve: ' + mv(o2[0], o2[1]) + ' → Q = ' + co(Q)] },
      ] };
    },
  });

  /* ======================================================================= */
  topic('7.13.05', {
    title: 'Describing an enlargement',
    notes: [
      'A full description needs three things: the word **enlargement**, the **scale factor** and the **centre of enlargement**.',
      'Scale factor = new length ÷ original length. From big to small it is a fraction, e.g. {1|3}.',
      'To find the centre, draw straight lines through each pair of corresponding vertices and extend them back: they meet at the centre.',
      'Write: Enlargement, scale factor 2, centre (1,\u00a02).',
    ],
    example: { q: 'In an enlargement, (2,\u00a02) maps to (5,\u00a05) and (3,\u00a02) maps to (7,\u00a05). Describe the enlargement.', steps: ['Side 2→3 has length 1; image side 5→7 has length 2: scale factor 2', 'Line through (2,\u00a02) and (5,\u00a05) goes back to (−1,\u00a0−1)', 'Check: (2,\u00a02) is 3 right, 3 up from (−1,\u00a0−1); doubled: 6 right, 6 up → (5,\u00a05) ✓'], a: 'Enlargement, scale factor 2, centre (−1,\u00a0−1)' },
    tips: ['Do not stop at "it got bigger": you need the scale factor and the centre.', 'Check your centre by enlarging one vertex from it.'],
    support: (r) => {
      const E = enlargement(r, 2, { apart: true });
      const G = plane({ x0: 0, x1: 12, y0: 0, y1: 8, s: 4, lab: 2 });
      return { q: 'Shape A is enlarged to give shape B.', calc: false, parts: [
        { q: 'Write down the scale factor.', a: '2', w: ['Each side of B is twice as long as on A.'] },
        { q: 'Find the centre of enlargement.', a: co(E.C), w: ['Join ' + co(E.A[0]) + ' to ' + co(E.B[0]) + ' and extend the line back; do the same for another pair. They meet at ' + co(E.C) + '.'] },
      ],
      diagram: { w: G.w, h: G.h, draw: (d) => { G.draw(d); G.shape(d, E.A, 'A'); G.shape(d, E.B, 'B', FILL2); } } };
    },
    core: (r) => {
      const k = r.pick([2, 3]);
      const E = enlargement(r, k, { apart: true });
      const G = plane({ x0: 0, x1: 12, y0: 0, y1: 8, s: 4, lab: 2 });
      return { q: 'Describe fully the single transformation that maps shape A onto shape B.', calc: false,
        a: 'Enlargement, scale factor ' + k + ', centre ' + co(E.C),
        w: ['Corresponding sides: B is ' + k + ' times as long, so scale factor ' + k, 'Lines through matching vertices meet at ' + co(E.C), 'Check: ' + co(E.A[0]) + ' is ' + mv(E.A[0][0] - E.C[0], E.A[0][1] - E.C[1]) + ' from ' + co(E.C) + '; × ' + k + ' gives ' + co(E.B[0])],
        diagram: { w: G.w, h: G.h, draw: (d) => { G.draw(d); G.shape(d, E.A, 'A'); G.shape(d, E.B, 'B', FILL2); } } };
    },
    extend: (r) => {
      const k = r.pick([2, 3]);
      const E = enlargement(r, k, { apart: true });
      const G = plane({ x0: 0, x1: 12, y0: 0, y1: 8, s: 4, lab: 2 });
      return { calc: false, parts: [
        { q: 'Describe fully the single transformation that maps A onto B.', a: 'Enlargement, scale factor ' + k + ', centre ' + co(E.C), w: ['Scale factor ' + k + ' (B is ' + k + ' times as long)', 'Lines through matching vertices meet at ' + co(E.C)] },
        { q: 'Describe fully the single transformation that maps B onto A.', a: 'Enlargement, scale factor ' + F.frac(1, k) + ', centre ' + co(E.C), w: ['A is smaller: each length is ' + F.frac(1, k) + ' of B', 'The centre stays the same: ' + co(E.C)] },
      ],
      diagram: { w: G.w, h: G.h, draw: (d) => { G.draw(d); G.shape(d, E.A, 'A'); G.shape(d, E.B, 'B', FILL2); } } };
    },
  });

  /* ======================================================================= */
  topic('7.13.06', {
    title: 'Enlargement and area',
    notes: [
      'Enlarge by scale factor k: every **length** (and the perimeter) is multiplied by **k**.',
      'The **area** is multiplied by **k^2**.',
      'Scale factor 3: lengths × 3, area × 9.',
      'Going backwards: area scale factor = new area ÷ old area, then **square root** to get k.',
    ],
    example: { q: 'A shape with area 5 cm^2 is enlarged. The new area is 45 cm^2. Find the scale factor.', steps: ['Area scale factor = 45 ÷ 5 = 9', 'k^2 = 9, so k = √9 = 3'], a: 'Scale factor 3' },
    tips: ['Scale factor 3 makes the area × 9, **not** × 3.', 'Draw the two rectangles and count squares if you are unsure.'],
    support: (r) => {
      const a = r.int(2, 5), b = r.int(a + 1, 7), k = r.int(2, 4);
      return { q: 'A rectangle is ' + a + ' cm by ' + b + ' cm. It is enlarged by scale factor ' + k + '.', calc: false, parts: [
        { q: 'Write down the length and width of the new rectangle.', a: k * a + ' cm by ' + k * b + ' cm', w: [a + ' × ' + k + ' = ' + k * a + ',  ' + b + ' × ' + k + ' = ' + k * b] },
        { q: 'Work out the area of each rectangle.', a: a * b + ' cm^2 and ' + k * k * a * b + ' cm^2', w: [a + ' × ' + b + ' = ' + a * b, k * a + ' × ' + k * b + ' = ' + k * k * a * b] },
        { q: 'How many times bigger is the new area?', a: k * k + ' times (= ' + k + '^2)', w: [k * k * a * b + ' ÷ ' + a * b + ' = ' + k * k] },
      ] };
    },
    core: (r) => {
      const A = r.int(3, 12), k = r.int(2, 5), A2 = r.int(2, 9), k2 = r.int(2, 5), P = r.int(12, 30); // perimeter 12+ so that a shape with this area can exist
      return { calc: false, parts: [
        { q: 'A shape has an area of ' + A + ' cm^2. It is enlarged by scale factor ' + k + '. Work out the area of the new shape.', a: A * k * k + ' cm^2', w: ['Area scale factor = ' + k + '^2 = ' + k * k, A + ' × ' + k * k + ' = ' + A * k * k] },
        { q: 'A shape has an area of ' + A2 + ' cm^2 and perimeter ' + P + ' cm. It is enlarged to give an area of ' + A2 * k2 * k2 + ' cm^2. Find the scale factor and the new perimeter.', a: 'Scale factor ' + k2 + '; perimeter ' + P * k2 + ' cm', w: ['Area scale factor = ' + A2 * k2 * k2 + ' ÷ ' + A2 + ' = ' + k2 * k2, 'k = √' + k2 * k2 + ' = ' + k2, 'Perimeter is a length: ' + P + ' × ' + k2 + ' = ' + P * k2] },
      ] };
    },
    extend: (r) => {
      const A = r.int(2, 8), k = r.int(2, 5), s = r.int(2, 7);
      const a = r.int(2, 4), b = r.int(a + 1, 6), m = r.int(2, 3);
      return { calc: false, parts: [
        { q: 'A shape with area ' + A + ' cm^2 is enlarged. The new shape has area ' + A * k * k + ' cm^2. One side of the first shape is ' + s + ' cm. How long is that side on the new shape?', a: s * k + ' cm', w: ['Area scale factor = ' + A * k * k + ' ÷ ' + A + ' = ' + k * k, 'Length scale factor = √' + k * k + ' = ' + k, s + ' × ' + k + ' = ' + s * k + ' cm'] },
        { q: 'A ' + a + ' cm by ' + b + ' cm rectangle is enlarged by scale factor ' + m + ', then the image is enlarged by scale factor ' + m + ' again. How many times bigger is the final area than the first? Explain.', a: m ** 4 + ' times: the length scale factor is ' + m + ' × ' + m + ' = ' + m * m + ', so the area is × ' + m * m + '^2 = ' + m ** 4, w: ['Overall length scale factor = ' + m + ' × ' + m + ' = ' + m * m, 'Area scale factor = ' + m * m + '^2 = ' + m ** 4, 'Check: ' + a * b + ' cm^2 → ' + a * b * m ** 4 + ' cm^2'] },
      ] };
    },
  });

  /* ======================================================================= */
  const TBOX = { x0: -6, x1: 6, y0: -4, y1: 4 };
  const tPlane = () => plane({ x0: -6, x1: 6, y0: -4, y1: 4, s: 4, lab: 2 });
  topic('7.13.07', {
    title: 'Translations and column vectors',
    notes: [
      'A **translation** slides a shape. It does not turn or change size: the image is congruent.',
      'A **column vector** gives the move: the **top** number is right (+) or left (−), the **bottom** number is up (+) or down (−).',
      '{#4|−3} means 4 right and 3 down.',
      'Move every vertex the same way, then join them up.',
    ],
    example: { q: 'Translate the point (2,\u00a05) by the column vector {#−3|1}. Then find the vector that moves it back.', steps: ['Top −3: 3 left, 2 − 3 = −1', 'Bottom 1: 1 up, 5 + 1 = 6', 'To go back: 3 right, 1 down'], a: '(−1,\u00a06); back: {#3|−1}' },
    tips: ['The top number is always left/right, the bottom number is always up/down.', 'The vector back is the same numbers with the signs swapped.'],
    support: (r) => {
      const v = [r.nz(-5, 5), r.nz(-3, 3)];
      const pr = placePair(r, TBOX, (p) => add(p, v), { clear: tPlane() });
      const G = tPlane();
      const p0 = [r.int(-3, 3), r.int(-3, 3)], v2 = [r.nz(-4, 4), r.nz(-4, 4)];
      return { calc: false, parts: [
        { q: 'Translate shape A by the column vector ' + vec(v[0], v[1]) + '. Give the coordinates of the image.', a: coList(pr.B), w: ['Move each vertex ' + mv(v[0], v[1]) + '.', co(pr.A[0]) + ' → ' + co(pr.B[0])] },
        { q: 'A point moves from ' + co(p0) + ' to ' + co(add(p0, v2)) + '. Write the column vector for this translation.', a: vec(v2[0], v2[1]), w: [mv(v2[0], v2[1])] },
      ],
      diagram: { w: G.w, h: G.h, draw: (d) => { G.draw(d); G.shape(d, pr.A, 'A'); } } };
    },
    core: (r) => {
      const v = [r.nz(-6, 6), r.nz(-4, 4)];
      const pr = placePair(r, TBOX, (p) => add(p, v), { ok: (A, B) => !overlap(A, B), shapes: ASYM, clear: tPlane(), clearB: true });
      const G = tPlane();
      return { calc: false, parts: [
        { q: 'Describe fully the single transformation that maps shape A onto shape B.', a: 'Translation by the column vector ' + vec(v[0], v[1]), w: ['Follow one vertex: ' + co(pr.A[0]) + ' → ' + co(pr.B[0]), mv(v[0], v[1])] },
        { q: 'Write the column vector that maps B onto A.', a: vec(-v[0], -v[1]), w: ['Same move backwards: ' + mv(-v[0], -v[1])] },
      ],
      diagram: { w: G.w, h: G.h, draw: (d) => { G.draw(d); G.shape(d, pr.A, 'A'); G.shape(d, pr.B, 'B', FILL2); } } };
    },
    extend: (r) => {
      const a = r.nz(-6, 6), b = r.nz(-6, 6), c = r.not(-6, 6, [0, -a]), e = r.nz(-6, 6); // c ≠ −a, so the shape always ends up somewhere new
      const P = [r.int(-5, 5), r.int(-5, 5)], u = [r.nz(-7, 7), r.nz(-7, 7)];
      const Pi = add(P, u);
      return { calc: false, parts: [
        { q: 'A shape is translated by ' + vec(a, b) + ', then by ' + vec(c, e) + '. Write the single column vector that does both.', a: vec(a + c, b + e), w: ['Top: ' + n(a) + ' + ' + F.b(c) + ' = ' + n(a + c), 'Bottom: ' + n(b) + ' + ' + F.b(e) + ' = ' + n(b + e)] },
        { q: 'A triangle is translated by ' + vec(u[0], u[1]) + '. One vertex of the image is ' + co(Pi) + '. Find the matching vertex of the original triangle.', a: co(P), w: ['Go backwards: ' + mv(-u[0], -u[1]), n(Pi[0]) + ' − ' + F.b(u[0]) + ' = ' + n(P[0]) + ',  ' + n(Pi[1]) + ' − ' + F.b(u[1]) + ' = ' + n(P[1])] },
      ] };
    },
  });

  /* ======================================================================= */
  const RBOX = { x0: 0, x1: 8, y0: 0, y1: 8 };
  const rPlane = () => plane({ x0: 0, x1: 8, y0: 0, y1: 8, s: 4, lab: 2 });
  const side = (A, m) => { // all points on one side of (or on) the mirror; not crossing it
    const f = (p) => (m.t === 'x' ? p[0] - m.v : m.t === 'y' ? p[1] - m.v : p[1] - p[0]);
    const v = A.map(f);
    return v.every((x) => x >= 0) || v.every((x) => x <= 0);
  };
  const reflWork = (A, B, m) => [
    m.t === 'yx' ? 'In y = x, (a,\u00a0b) → (b,\u00a0a): swap the coordinates.' : 'Count at right angles to ' + mirrorName(m) + ', then the same distance beyond.',
    co(A[0]) + ' → ' + co(B[0]),
  ];
  topic('7.13.08', {
    title: 'Reflections',
    notes: [
      'A **reflection** flips a shape in a **mirror line**. The image is congruent but flipped.',
      'Count from each vertex to the mirror line **at right angles**, then the same distance beyond.',
      '**x = a** is a **vertical** line; **y = b** is a **horizontal** line.',
      '**y = x** goes diagonally through (0,\u00a00), (1,\u00a01), (2,\u00a02) ... Reflecting in it swaps the coordinates: (a,\u00a0b) → (b,\u00a0a).',
    ],
    example: { q: 'Reflect the triangle (1,\u00a01), (3,\u00a01), (1,\u00a02) in the line x = 4.', steps: ['(1,\u00a01) is 3 left of x = 4 → 3 right of it: (7,\u00a01)', '(3,\u00a01) is 1 left → 1 right: (5,\u00a01)', '(1,\u00a02) → (7,\u00a02)'], a: '(7,\u00a01), (5,\u00a01) and (7,\u00a02)' },
    tips: ['Draw the mirror line first: x = 4 is vertical (every point has x-coordinate 4).', 'Points on the mirror line stay where they are.'],
    support: (r) => {
      const m = { t: 'x', v: r.int(3, 5) };
      const pr = placePair(r, RBOX, (p) => refl(p, m), { ok: (A) => side(A, m) });
      const G = rPlane();
      return { q: 'Reflect shape A in the line x = ' + m.v + '.\nDraw the image on the grid and give the coordinates of its vertices.', calc: false, a: coList(pr.B), w: reflWork(pr.A, pr.B, m),
        diagram: { w: G.w, h: G.h, draw: (d) => { G.draw(d); drawMirror(G, d, m, RBOX); d.text('x = ' + m.v, G.X(m.v) + 1, G.Y(8) + 1.5, { size: 6, align: 'left' }); G.shape(d, pr.A, 'A'); } } };
    },
    core: (r) => {
      const m1 = { t: 'y', v: r.int(3, 5) }, m2 = { t: 'yx' };
      const pr = placePair(r, RBOX, (p) => refl(p, m1), { ok: (A) => side(A, m1) && side(A, m2) && inBox(A.map((p) => refl(p, m2)), 0, 8, 0, 8) });
      const B2 = pr.A.map((p) => refl(p, m2));
      const G = rPlane();
      return { q: 'Give the coordinates of the vertices of each image.', calc: false, parts: [
        { q: 'Reflect shape A in the line y = ' + m1.v + '.', a: coList(pr.B), w: reflWork(pr.A, pr.B, m1) },
        { q: 'Reflect shape A in the line y = x.', a: coList(B2), w: reflWork(pr.A, B2, m2) },
      ],
      diagram: { w: G.w, h: G.h, draw: (d) => { G.draw(d); G.shape(d, pr.A, 'A'); } } };
    },
    extend: (r) => {
      const p = [r.int(-5, 5), r.int(-5, 5)], c = r.not(-4, 6, [p[0]]), e = r.not(-4, 6, [p[1]]); // the point is on neither mirror line, so it moves both times
      const q = [r.int(-6, 6), r.int(-6, 6)]; if (q[0] === q[1]) q[1] = -q[1] || 3;
      const L = r.int(-5, 5), qq = [r.not(-6, 6, [L]), r.int(-6, 6)];
      const qi = [2 * L - qq[0], qq[1]];
      return { calc: false, parts: [
        { q: 'Reflect the point ' + co(p) + ' in the line x = ' + n(c) + ', and then (separately) in the line y = ' + n(e) + '.', a: co(refl(p, { t: 'x', v: c })) + ' and ' + co(refl(p, { t: 'y', v: e })), w: ['Horizontal distance to x = ' + n(c) + ': ' + Math.abs(c - p[0]) + ', so x becomes ' + n(2 * c - p[0]), 'Vertical distance to y = ' + n(e) + ': ' + Math.abs(e - p[1]) + ', so y becomes ' + n(2 * e - p[1])] },
        { q: 'Reflect the point ' + co(q) + ' in the line y = x.', a: co([q[1], q[0]]), w: ['Swap the coordinates.'] },
        { q: 'A point ' + co(qq) + ' is reflected in a vertical line. Its image is ' + co(qi) + '. Find the equation of the mirror line.', a: 'x = ' + n(L), w: ['The mirror line is halfway: (' + n(qq[0]) + ' + ' + F.b(qi[0]) + ') ÷ 2 = ' + n(L)] },
      ] };
    },
  });

  /* ======================================================================= */
  /** index of a vertex that is not on the mirror line (it moves), for the working */
  const mov = (pr) => Math.max(0, pr.A.findIndex((p, i) => p[0] !== pr.B[i][0] || p[1] !== pr.B[i][1]));
  topic('7.13.09', {
    title: 'Describing a reflection',
    notes: [
      'To describe a reflection fully, give the word **reflection** and the **equation of the mirror line**.',
      'The mirror line is exactly halfway between each vertex and its image.',
      'Vertical mirror lines are **x = ...**; horizontal mirror lines are **y = ...**',
      'If the coordinates have swapped, (a,\u00a0b) → (b,\u00a0a), the mirror line is **y = x**.',
    ],
    example: { q: 'A has a vertex at (1,\u00a03). Its image after a reflection is (7,\u00a03). The other vertices behave the same way. Describe the transformation.', steps: ['The y-coordinate stays the same, so the mirror line is vertical', 'Halfway between x = 1 and x = 7 is x = 4'], a: 'Reflection in the line x = 4' },
    tips: ['x = 4 is vertical, y = 4 is horizontal. Check by finding two points on your line.', '"Flipped" is not enough: name the transformation and the mirror line.'],
    support: (r) => {
      const m = r.chance(0.5) ? { t: 'x', v: r.int(2, 6) } : { t: 'y', v: r.int(2, 6) };
      const pr = placePair(r, RBOX, (p) => refl(p, m), { ok: (A, B) => side(A, m) && !overlap(A, B), shapes: ASYM });
      const G = rPlane();
      return { q: 'Describe fully the single transformation that maps shape A onto shape B.', calc: false, a: 'Reflection in ' + mirrorName(m),
        w: ['Matching vertices: ' + co(pr.A[mov(pr)]) + ' and ' + co(pr.B[mov(pr)]), 'Halfway between them is ' + mirrorName(m)],
        diagram: { w: G.w, h: G.h, draw: (d) => { G.draw(d); G.shape(d, pr.A, 'A'); G.shape(d, pr.B, 'B', FILL2); } } };
    },
    core: (r) => {
      for (let t = 0; t < 200; t++) {
        const m1 = r.chance(0.5) ? { t: 'x', v: r.int(2, 6) } : { t: 'y', v: r.int(2, 6) }, m2 = { t: 'yx' };
        const pr = placePair(r, RBOX, (p) => refl(p, m1), { ok: (A, B) => side(A, m1) && side(A, m2) && !overlap(A, B) && !A.every((p) => p[0] === p[1]), shapes: ASYM });
        if (!pr) continue;
        const C = pr.A.map((p) => refl(p, m2));
        if (!inBox(C, 0, 8, 0, 8) || overlap(C, pr.A) || overlap(C, pr.B)) continue;
        const G = rPlane();
        return { q: 'Describe fully the single transformation that maps', calc: false, parts: [
          { q: 'shape A onto shape B', a: 'Reflection in ' + mirrorName(m1), w: ['Halfway between ' + co(pr.A[mov(pr)]) + ' and ' + co(pr.B[mov(pr)]) + ' is ' + mirrorName(m1)] },
          { q: 'shape A onto shape C', a: 'Reflection in the line y = x', w: ['The coordinates swap: ' + co(pr.A[0]) + ' → ' + co(C[0])] },
        ],
        diagram: { w: G.w, h: G.h, draw: (d) => { G.draw(d); G.shape(d, pr.A, 'A'); G.shape(d, pr.B, 'B', FILL2); G.shape(d, C, 'C', FILL3); } } };
      }
    },
    extend: (r) => {
      const half = r.chance(0.5), v = r.int(-3, 4) + (half ? 0.5 : 0), vert = r.chance(0.5);
      const m = vert ? { t: 'x', v } : { t: 'y', v };
      let P, dx, dy; do { P = [[r.int(-4, 5), r.int(-4, 5)]]; dx = r.nz(-3, 3); dy = r.nz(-3, 3); P.push(add(P[0], [dx, 0]), add(P[0], [0, dy])); } while (Math.abs(dx) === Math.abs(dy) || !side(P, m) || P.some((p) => (vert ? p[0] === v : p[1] === v)));
      const Q = P.map((p) => refl(p, m));
      let s; do { s = [r.nz(-5, 5), r.int(-5, 5)]; } while (s[0] === s[1]); // 0 has no sign to change
      const nm = r.name();
      return { calc: false, parts: [
        { q: 'Triangle P has vertices ' + coList(P) + '. Triangle Q has vertices ' + coList(Q) + '. Describe fully the transformation that maps P onto Q.', a: 'Reflection in ' + mirrorName(m),
          w: [(vert ? 'The y-coordinates stay the same, so the mirror line is vertical.' : 'The x-coordinates stay the same, so the mirror line is horizontal.'), 'Halfway: (' + n(vert ? P[0][0] : P[0][1]) + ' + ' + F.b(vert ? Q[0][0] : Q[0][1]) + ') ÷ 2 = ' + n(v)] },
        { q: nm + ' says the reflection of ' + co(s) + ' in the line y = x is ' + co([-s[0], s[1]]) + '. Explain the mistake and give the correct image.', a: co([s[1], s[0]]) + ': ' + nm + ' changed the sign of x (a reflection in the y-axis); reflecting in y = x swaps the coordinates', w: [nm + ' changed the sign instead of swapping.', '(a,\u00a0b) → (b,\u00a0a), so ' + co(s) + ' → ' + co([s[1], s[0]])] },
      ] };
    },
  });

  /* ======================================================================= */
  const QBOX = { x0: -4, x1: 4, y0: -4, y1: 4 };
  const qPlane = () => plane({ x0: -4, x1: 4, y0: -4, y1: 4, s: 4, lab: 2 });
  const rotWork = (A, B, c, kind) => A.slice(0, 2).map((p, i) => (p[0] === c[0] && p[1] === c[1]) ? co(p) + ' is the centre, so it does not move' : co(p) + ' is ' + mv(p[0] - c[0], p[1] - c[1]) + ' from the centre → ' + mv(B[i][0] - c[0], B[i][1] - c[1]) + ' → ' + co(B[i]));
  topic('7.13.10', {
    title: 'Rotations',
    notes: [
      'A **rotation** turns a shape about a fixed point, the **centre of rotation**. The image is congruent.',
      'You need the **angle**, the **direction** (clockwise or anticlockwise) and the **centre**.',
      'Use tracing paper: trace the shape, hold the centre with a pencil point and turn.',
      'About (0,\u00a00): 180° sends (a,\u00a0b) → (−a,\u00a0−b); 90° clockwise sends (a,\u00a0b) → (b,\u00a0−a).',
    ],
    example: { q: 'Rotate the point (3,\u00a01) 90° clockwise about (1,\u00a01).', steps: ['(3,\u00a01) is 2 right of the centre', 'A quarter turn clockwise: 2 right becomes 2 down', 'From (1,\u00a01), 2 down → (1,\u00a0−1)'], a: '(1,\u00a0−1)' },
    tips: ['270° clockwise is the same as 90° anticlockwise.', 'Check with tracing paper: each vertex stays the same distance from the centre.'],
    support: (r) => {
      const kind = r.pick(['half', 'cw']), c = [0, 0];
      const pr = placePair(r, QBOX, (p) => rot(p, c, kind), { ok: (A, B) => !overlap(A, B), clear: qPlane() });
      const G = qPlane();
      return { q: 'Rotate shape A ' + ROTNAME[kind] + ' about (0,\u00a00).\nDraw the image and give the coordinates of its vertices.', calc: false, a: coList(pr.B),
        w: [kind === 'half' ? '180° about (0,\u00a00): (a,\u00a0b) → (−a,\u00a0−b)' : '90° clockwise about (0,\u00a00): (a,\u00a0b) → (b,\u00a0−a)', co(pr.A[0]) + ' → ' + co(pr.B[0])],
        diagram: { w: G.w, h: G.h, draw: (d) => { G.draw(d); G.shape(d, pr.A, 'A'); } } };
    },
    core: (r) => {
      const kind = r.pick(['cw', 'acw', 'half']);
      let c, pr; do { c = [r.nz(-2, 2), r.int(-2, 2)]; pr = placePair(r, QBOX, (p) => rot(p, c, kind), { ok: (A, B) => !overlap(A, B), clear: qPlane() }); } while (!pr);
      const G = qPlane();
      return { q: 'Rotate shape A ' + ROTNAME[kind] + ' about ' + co(c) + '.\nGive the coordinates of the vertices of the image.', calc: false, a: coList(pr.B), w: rotWork(pr.A, pr.B, c, kind),
        diagram: { w: G.w, h: G.h, draw: (d) => { G.draw(d); G.shape(d, pr.A, 'A'); G.dot(d, c); } } };
    },
    extend: (r) => {
      const c = [r.int(-3, 3), r.int(-3, 3)];
      const offs = r.pick([[[1, 0], [3, 0], [1, 2]], [[0, 1], [0, 3], [2, 1]], [[1, 1], [3, 1], [3, 2]], [[-1, 1], [-1, 3], [1, 3]]]);
      const A = offs.map((o) => add(c, o)), B = A.map((p) => rot(p, c, 'acw'));
      const Q = [r.nz(-6, 6), r.nz(-6, 6)], Qi = rot(Q, [0, 0], 'cw');
      return { calc: false, parts: [
        { q: 'Triangle T has vertices ' + coList(A) + '. Rotate T 270° clockwise about ' + co(c) + '. Give the coordinates of the image.', a: coList(B), w: ['270° clockwise = 90° anticlockwise'].concat(rotWork(A, B, c, 'acw')) },
        { q: 'A point P is rotated 90° clockwise about (0,\u00a00). Its image is ' + co(Qi) + '. Find the coordinates of P.', a: 'P = ' + co(Q), w: ['Undo it: rotate ' + co(Qi) + ' 90° anticlockwise about (0,\u00a00)', '(a,\u00a0b) → (−b,\u00a0a) gives ' + co(Q)] },
      ] };
    },
  });

  /* ======================================================================= */
  topic('7.13.11', {
    title: 'Describing a rotation',
    notes: [
      'To describe a rotation fully, give the word **rotation**, the **angle**, the **direction** and the **centre**.',
      'For 180° you do not need a direction: both ways give the same image.',
      'Find the centre by trial with tracing paper: it is the only point that does not move.',
      'Write: Rotation 90° clockwise about (1,\u00a02).',
    ],
    example: { q: 'Triangle P has vertices (1,\u00a01), (3,\u00a01), (1,\u00a02). Triangle Q has vertices (−1,\u00a0−1), (−3,\u00a0−1), (−1,\u00a0−2). Describe the transformation.', steps: ['Every (a,\u00a0b) → (−a,\u00a0−b)', 'That is a half turn about the origin'], a: 'Rotation 180° about (0,\u00a00)' },
    tips: ['Look at which way one side has turned to decide clockwise or anticlockwise.', 'The centre is the same distance from each vertex and its image.'],
    support: (r) => {
      const kind = r.pick(['half', 'cw', 'acw']);
      // the centre is given (and marked with a dot when it is not the origin)
      let c = r.chance(0.4) ? [0, 0] : r.pick([[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]);
      let pr = placePair(r, QBOX, (p) => rot(p, c, kind), { ok: (A, B) => !overlap(A, B), shapes: ASYM, clear: qPlane(), clearB: true });
      if (!pr) { c = [0, 0]; pr = placePair(r, QBOX, (p) => rot(p, c, kind), { ok: (A, B) => !overlap(A, B), shapes: ASYM, clear: qPlane(), clearB: true }); }
      const G = qPlane(), org = c[0] === 0 && c[1] === 0;
      return { q: 'Shape A is rotated about ' + co(c) + ' to give shape B. Describe the rotation fully.', calc: false, a: 'Rotation ' + ROTNAME[kind] + ' about ' + co(c) + ROTALT[kind],
        w: ['Follow one vertex: ' + co(pr.A[0]) + ' → ' + co(pr.B[0]), 'It has turned ' + ROTNAME[kind]],
        diagram: { w: G.w, h: G.h, draw: (d) => { G.draw(d); G.shape(d, pr.A, 'A'); G.shape(d, pr.B, 'B', FILL2); if (!org) G.dot(d, c); } } };
    },
    core: (r) => {
      const kind = r.pick(['half', 'cw', 'acw']);
      let c, pr; do { c = [r.nz(-2, 2), r.int(-2, 2)]; pr = placePair(r, QBOX, (p) => rot(p, c, kind), { ok: (A, B) => !overlap(A, B), shapes: ASYM, clear: qPlane(), clearB: true }); } while (!pr);
      const G = qPlane();
      return { q: 'Describe fully the single transformation that maps shape A onto shape B.', calc: false, a: 'Rotation ' + ROTNAME[kind] + ' about ' + co(c) + ROTALT[kind],
        w: ['B is the same size but turned, so it is a rotation: ' + ROTNAME[kind], 'Tracing paper: the point that stays still is ' + co(c), 'Check: ' + co(pr.A[0]) + ' → ' + co(pr.B[0])],
        diagram: { w: G.w, h: G.h, draw: (d) => { G.draw(d); G.shape(d, pr.A, 'A'); G.shape(d, pr.B, 'B', FILL2); } } };
    },
    extend: (r) => {
      const c = [r.int(-3, 4), r.int(-3, 4)];
      const offs = r.pick([[[1, 0], [3, 0], [1, 2]], [[0, 1], [0, 3], [2, 1]], [[1, 1], [3, 1], [3, 2]], [[-1, 1], [-1, 3], [1, 3]], [[2, -1], [4, -1], [2, 1]]]);
      const P = offs.map((o) => add(c, o)), Q = P.map((p) => rot(p, c, 'half'));
      return { calc: false, parts: [
        { q: 'Triangle P has vertices ' + coList(P) + '. Triangle Q has vertices ' + coList(Q) + '. Describe fully the single transformation that maps P onto Q.', a: 'Rotation 180° about ' + co(c),
          w: ['Each vertex and its image are opposite each other through one point', 'Midpoint of ' + co(P[0]) + ' and ' + co(Q[0]) + ': ' + co(c), 'Check another pair: midpoint of ' + co(P[1]) + ' and ' + co(Q[1]) + ' is also ' + co(c)] },
        { q: 'Explain why you do not need to give a direction for a rotation of 180°.', a: 'Half a turn clockwise and half a turn anticlockwise end in the same place.', w: ['180° clockwise = 360° − 180° = 180° anticlockwise'] },
      ] };
    },
  });

  /* ======================================================================= */
  const COMBOS = [
    { t1: 'Reflect A in the x-axis. Label the image B.', f1: (p) => [p[0], -p[1]], t2: 'Reflect B in the y-axis. Label the image C.', f2: (p) => [-p[0], p[1]], ans: 'Rotation 180° about (0,\u00a00)', why: '(a,\u00a0b) → (a,\u00a0−b) → (−a,\u00a0−b): a half turn about (0,\u00a00)' },
    { t1: 'Rotate A 180° about (0,\u00a00). Label the image B.', f1: (p) => [-p[0], -p[1]], t2: 'Reflect B in the x-axis. Label the image C.', f2: (p) => [p[0], -p[1]], ans: 'Reflection in the y-axis (x = 0)', why: '(a,\u00a0b) → (−a,\u00a0−b) → (−a,\u00a0b): only the x-coordinate changes sign' },
    { t1: 'Reflect A in the y-axis. Label the image B.', f1: (p) => [-p[0], p[1]], t2: 'Rotate B 180° about (0,\u00a00). Label the image C.', f2: (p) => [-p[0], -p[1]], ans: 'Reflection in the x-axis (y = 0)', why: '(a,\u00a0b) → (−a,\u00a0b) → (a,\u00a0−b): only the y-coordinate changes sign' },
    { t1: 'Reflect A in the y-axis. Label the image B.', f1: (p) => [-p[0], p[1]], t2: 'Reflect B in the x-axis. Label the image C.', f2: (p) => [p[0], -p[1]], ans: 'Rotation 180° about (0,\u00a00)', why: '(a,\u00a0b) → (−a,\u00a0b) → (−a,\u00a0−b): a half turn about (0,\u00a00)' },
  ];
  function comboQ(r, cb, ok) {
    let pr; do { pr = placePair(r, QBOX, (p) => cb.f2(cb.f1(p)), { ok: (A) => ok(A) && inBox(A.map(cb.f1), -4, 4, -4, 4), shapes: ASYM, clear: qPlane() }); } while (!pr);
    const B = pr.A.map(cb.f1), C = B.map(cb.f2);
    const dist = (P, Q) => Math.abs(P[0] - Q[0]) + Math.abs(P[1] - Q[1]);
    let i = 0; pr.A.forEach((p, j) => { if (Math.min(dist(p, B[j]), dist(B[j], C[j])) > Math.min(dist(pr.A[i], B[i]), dist(B[i], C[i]))) i = j; });
    const G = qPlane();
    return { q: 'Use the grid.', calc: false, parts: [
      { q: cb.t1, a: 'B: ' + coList(B), w: [co(pr.A[i]) + ' → ' + co(B[i])] },
      { q: cb.t2, a: 'C: ' + coList(C), w: [co(B[i]) + ' → ' + co(C[i])] },
      { q: 'Describe fully the single transformation that maps A onto C.', a: cb.ans, w: [cb.why] },
    ],
    diagram: { w: G.w, h: G.h, draw: (d) => { G.draw(d); G.shape(d, pr.A, 'A'); } } };
  }
  topic('7.13.12', {
    title: 'Combined transformations',
    notes: [
      'Carry out the first transformation, then do the second one **on the image**.',
      'Then look for **one** transformation that maps the original straight onto the final image.',
      'Two reflections in **perpendicular** lines = a rotation of 180° about where they cross.',
      'Two reflections in **parallel** lines = a translation (twice the gap between the lines).',
    ],
    example: { q: 'Reflect A (1,\u00a01), (3,\u00a01), (1,\u00a02) in the x-axis to get B, then reflect B in the y-axis to get C. Describe the single transformation from A to C.', steps: ['B: (1,\u00a0−1), (3,\u00a0−1), (1,\u00a0−2)', 'C: (−1,\u00a0−1), (−3,\u00a0−1), (−1,\u00a0−2)', 'Every (a,\u00a0b) has gone to (−a,\u00a0−b)'], a: 'Rotation 180° about (0,\u00a00)' },
    tips: ['When asked for a **single** transformation, give one move, not the two you did.', 'The order can matter: do the first transformation first.'],
    support: (r) => comboQ(r, r.pick(COMBOS), (A) => A.every((p) => p[0] > 0 && p[1] > 0) || A.every((p) => p[0] < 0 && p[1] > 0)),
    core: (r) => {
      const a = r.int(-1, 1), b = r.nz(-1, 1), mx = { t: 'x', v: a }, my = { t: 'y', v: b };
      const xf = r.chance(0.5);
      const cb = {
        t1: 'Reflect A in ' + mirrorName(xf ? mx : my) + '. Label the image B.', f1: (p) => refl(p, xf ? mx : my),
        t2: 'Reflect B in ' + mirrorName(xf ? my : mx) + '. Label the image C.', f2: (p) => refl(p, xf ? my : mx),
        ans: 'Rotation 180° about ' + co([a, b]), why: 'Two reflections in perpendicular lines give a half turn about where the lines cross: ' + co([a, b]),
      };
      return comboQ(r, cb, (A) => side(A, mx) && side(A, my));
    },
    extend: (r) => {
      const a = r.int(-3, 3), b = r.not(-4, 5, [a]), d = r.int(-3, 3), e = r.not(-4, 5, [d]);
      const P = [r.int(-5, 5), r.int(-5, 5)];
      const P1 = [2 * a - P[0], P[1]], P2 = [2 * b - P1[0], P1[1]];
      const shiftX = 2 * (b - a);
      return { calc: false, parts: [
        { q: 'The point ' + co(P) + ' is reflected in x = ' + n(a) + ', then the image is reflected in x = ' + n(b) + '. Find the final point.', a: co(P2), w: ['In x = ' + n(a) + ': ' + co(P) + ' → ' + co(P1), 'In x = ' + n(b) + ': ' + co(P1) + ' → ' + co(P2)] },
        { q: 'Describe fully the single transformation that does both reflections.', a: 'Translation by ' + vec(shiftX, 0), w: ['Parallel mirror lines give a translation', 'Twice the gap: 2 × (' + n(b) + ' − ' + F.b(a) + ') = ' + n(shiftX) + ', so ' + mv(shiftX, 0)] },
        { q: 'A shape is reflected in y = ' + n(d) + ', then in y = ' + n(e) + '. Describe the single transformation.', a: 'Translation by ' + vec(0, 2 * (e - d)), w: ['Twice the gap: 2 × (' + n(e) + ' − ' + F.b(d) + ') = ' + n(2 * (e - d)) + ', so ' + mv(0, 2 * (e - d))] },
      ] };
    },
  });
})();
