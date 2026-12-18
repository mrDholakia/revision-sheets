/* Year 7 · Unit 7.11 Polygons */
(function () {
  const { topic, fmt: F } = RS;
  const n = F.n, D = (v) => n(v) + '°';
  const FILL = [226, 235, 250], FILL2 = [236, 228, 248];
  const lab = (d, s, x, y, o = {}) => d.text(s, x, y, Object.assign({ size: 8 }, o));
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const rad = (a) => (a * Math.PI) / 180;
  const NAME = { 3: 'equilateral triangle', 4: 'square', 5: 'pentagon', 6: 'hexagon', 7: 'heptagon', 8: 'octagon', 9: 'nonagon', 10: 'decagon', 12: 'dodecagon' };
  const poly = (k) => (NAME[k] ? (k > 4 ? 'regular ' : '') + NAME[k] : 'regular polygon with ' + k + ' sides');
  const PLAIN = { 3: 'triangle', 4: 'quadrilateral', 5: 'pentagon', 6: 'hexagon', 7: 'heptagon', 8: 'octagon', 9: 'nonagon', 10: 'decagon', 12: 'dodecagon' };
  const ext = (k) => 360 / k, intr = (k) => 180 - 360 / k;

  /* ---------- drawing helpers (screen mm, y down; angles in degrees, 0 = east, anticlockwise) ---------- */
  const dir = (P, Q) => (Math.atan2(-(Q[1] - P[1]), Q[0] - P[0]) * 180) / Math.PI;
  const at = (P, a, r) => [P[0] + r * Math.cos(rad(a)), P[1] - r * Math.sin(rad(a))];
  /** Mark the angle at V from direction a0 sweeping anticlockwise by sw degrees, with a label. */
  function mark(d, V, a0, sw, text, o = {}) {
    if (Math.abs(sw - 90) < 0.01 && o.square) d.rightAngle(V[0], V[1], a0, a0 + 90, 2.2);
    else d.arc(V[0], V[1], o.r || 3, a0, a0 + sw);
    if (text) { const dist = o.dist || clamp(3.6 / Math.sin(rad(Math.min(sw, 150) / 2)), 5.5, 11); const p = at(V, a0 + sw / 2, dist); lab(d, text, p[0], p[1], { size: o.size || 8 }); }
  }
  /** Mark the smaller angle PVQ. */
  function markAngle(d, V, P, Q, text, o = {}) {
    let a = dir(V, P), b = dir(V, Q), sw = ((b - a) % 360 + 360) % 360;
    if (sw > 180) { [a, b] = [b, a]; sw = 360 - sw; }
    mark(d, V, a, sw, text, o);
  }
  /** Regular n-gon with a flat bottom edge; vertex 0 is bottom-left, then anticlockwise. */
  const regPts = (k, cx, cy, R) => Array.from({ length: k }, (_, i) => { const a = rad(270 - 180 / k + (i * 360) / k); return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; }); // maths coords (y up), for fit()
  /** Fit groups of points (math units) into a w × h box. */
  function fit(groups, w, h, pad = 3) {
    const all = [].concat(...groups);
    const x0 = Math.min(...all.map((p) => p[0])), x1 = Math.max(...all.map((p) => p[0])), y0 = Math.min(...all.map((p) => p[1])), y1 = Math.max(...all.map((p) => p[1]));
    const s = Math.min((w - 2 * pad) / (x1 - x0 || 1), (h - 2 * pad) / (y1 - y0 || 1));
    const ox = (w - (x1 - x0) * s) / 2, oy = (h - (y1 - y0) * s) / 2;
    return (p) => [ox + (p[0] - x0) * s, oy + (y1 - p[1]) * s];
  }
  /** Two regular polygons (k1 on the left, k2 on the right) sharing a vertical edge; returns the gap vertex. */
  function sharedEdge(d, k1, k2, w, h, o = {}) {
    const build = (k, sgn) => { const pts = [[0, 0], [0, 1]]; let hd = 90; for (let i = 2; i < k; i++) { hd += sgn * 360 / k; const p = pts[pts.length - 1]; pts.push([p[0] + Math.cos(rad(hd)), p[1] + Math.sin(rad(hd))]); } return pts; };
    const A = build(k1, 1), B = build(k2, -1), down = [[0, -0.55]];
    const T = fit([A, B, down], w, h, 2);
    const As = A.map(T), Bs = B.map(T), V = As[0];
    d.poly(As, { fill: FILL }); d.poly(Bs, { fill: FILL2 });
    const g0 = 90 + intr(k1), g1 = 450 - intr(k2);
    mark(d, V, g0, g1 - g0, o.gap || 'a', { r: 2.6, dist: 5.2 });
    if (o.inner) { mark(d, V, 90, intr(k1), D(intr(k1)), { r: 2.4, dist: 6.5, size: 7, square: true }); mark(d, V, 90 - intr(k2), intr(k2), D(intr(k2)), { r: 2.4, dist: 6.5, size: 7, square: true }); }
    return V;
  }
  /** Two parallel lines cut by a transversal at acute angle th (drawing angle). Labels: { 'T-UR': text, 'B-LL': text, ... }. */
  function parallel(d, w, h, th, labels, o = {}) {
    const y1 = 9, y2 = h - 9, mid = w / 2, dx = (y2 - y1) / Math.tan(rad(th));
    const T = [mid + dx / 2, y1], B = [mid - dx / 2, y2];
    d.line(2, y1, w - 2, y1); d.line(2, y2, w - 2, y2);
    for (const y of [y1, y2]) { d.line(8, y - 1.2, 9.5, y, { w: 0.3 }); d.line(8, y + 1.2, 9.5, y, { w: 0.3 }); }
    const e = 7 / Math.sin(rad(th));
    const P1 = at(B, 180 + th, e), P2 = at(T, th, e);
    d.line(P1[0], P1[1], P2[0], P2[1]);
    const span = { UR: [0, th], UL: [th, 180 - th], LL: [180, th], LR: [180 + th, 180 - th] };
    for (const [key, text] of Object.entries(labels)) {
      const [pt, q] = key.split('-'), V = pt === 'T' ? T : B, [a0, sw] = span[q];
      mark(d, V, a0, sw, text, { r: 2.6 });
    }
  }
  /** One straight line crossed by another (for vertically opposite / straight-line angles). */
  function crossing(d, w, h, th, labels) {
    const V = [w / 2, h / 2];
    d.line(3, V[1], w - 3, V[1]);
    const e = (h / 2 - 2) / Math.sin(rad(th)), P1 = at(V, th, e), P2 = at(V, 180 + th, e);
    d.line(P1[0], P1[1], P2[0], P2[1]);
    const span = { UR: [0, th], UL: [th, 180 - th], LL: [180, th], LR: [180 + th, 180 - th] };
    for (const [q, text] of Object.entries(labels)) mark(d, V, span[q][0], span[q][1], text, { r: 2.8 });
  }

  /* ---------- 7.11.01 ---------- */
  const DESCR = [
    ['A quadrilateral with exactly one pair of parallel sides', 'trapezium'],
    ['A quadrilateral with four equal sides and no right angles', 'rhombus'],
    ['A triangle with exactly two equal sides', 'isosceles triangle'],
    ['A triangle with no equal sides and no equal angles', 'scalene triangle'],
    ['A triangle with three angles of 60°', 'equilateral triangle'],
    ['A quadrilateral with four right angles and two different side lengths', 'rectangle'],
    ['A quadrilateral with two pairs of equal adjacent sides and one line of symmetry', 'kite'],
    ['A quadrilateral with opposite sides equal and parallel, no right angles and two different side lengths', 'parallelogram'],
    ['A quadrilateral with four equal sides and four right angles', 'square'],
    ['A triangle with one angle of 90°', 'right-angled triangle'],
  ];
  const SYM = [['square', 4], ['rectangle', 2], ['rhombus', 2], ['kite', 1], ['parallelogram', 0], ['equilateral triangle', 3], ['isosceles triangle', 1], ['regular hexagon', 6], ['isosceles trapezium', 1], ['regular pentagon', 5]];
  const TF = [
    ['Every square is a rectangle.', 'True: a square has four right angles and its opposite sides are equal.'],
    ['Every rectangle is a square.', 'False: a rectangle does not need four equal sides.'],
    ['Every rhombus is a parallelogram.', 'True: its opposite sides are equal and parallel.'],
    ['An equilateral triangle is also isosceles.', 'True: it has at least two equal sides.'],
    ['A triangle can have two right angles.', 'False: 90° + 90° = 180°, leaving 0° for the third angle.'],
    ['The diagonals of every rectangle cross at right angles.', 'False: that only happens when the rectangle is a square.'],
    ['A kite has exactly one line of symmetry.', 'True (unless it is a rhombus): the line through the corners where the equal sides meet.'],
    ['A parallelogram has a line of symmetry.', 'False: a parallelogram that is not a rectangle or rhombus has no lines of symmetry.'],
  ];
  topic('7.11.01', {
    title: 'Properties of triangles and quadrilaterals',
    notes: [
      'Equilateral: 3 equal sides, all angles 60°. Isosceles: 2 equal sides and 2 equal angles. Scalene: no equal sides.',
      'Square: 4 equal sides, 4 right angles. Rectangle: opposite sides equal, 4 right angles.',
      'Rhombus: 4 equal sides, diagonals cross at right angles. Parallelogram: opposite sides equal and parallel.',
      'Kite: 2 pairs of equal adjacent sides. Trapezium: exactly one pair of parallel sides.',
      'A square is also a rectangle and a rhombus, because it has all their properties.',
    ],
    example: { q: 'A quadrilateral has four equal sides, no right angles, and diagonals that cut each other in half at right angles. Name it.', steps: ['Four equal sides: a square or a rhombus.', 'No right angles, so it is not a square.'], a: 'a rhombus' },
    tips: ['In an isosceles triangle the two equal angles are at the ends of the third side.', 'If you know one angle of an isosceles triangle, check whether it is the top angle or a base angle.'],
    support: (r) => {
      const items = r.shuffle(DESCR).slice(0, 2);
      return { q: 'Name each shape.', calc: false, parts: items.map(([q, a]) => ({ q, a })) };
    },
    core: (r) => {
      const top = r.chance(0.5), A = top ? 2 * r.int(10, 70) : r.int(25, 80), [shape, sym] = r.pick(SYM);
      const p1 = top
        ? { q: 'An isosceles triangle has a top angle of ' + D(A) + ' between its two equal sides. Work out its other two angles.', a: D((180 - A) / 2) + ' and ' + D((180 - A) / 2), w: ['The base angles are equal', '(180° − ' + D(A) + ') ÷ 2 = ' + D((180 - A) / 2)] }
        : { q: 'An isosceles triangle has two equal base angles of ' + D(A) + '. Work out the third angle.', a: D(180 - 2 * A), w: ['Angles in a triangle add up to 180°', '180° − 2 × ' + D(A) + ' = ' + D(180 - 2 * A)] };
      return { calc: false, parts: [p1, { q: 'How many lines of symmetry does ' + (/^[aeiou]/.test(shape) ? 'an ' : 'a ') + shape + ' have?', a: String(sym), w: sym ? [] : ['Folding along any line does not make the halves match'] }] };
    },
    extend: (r) => {
      let A; do { A = 2 * r.int(10, 44); } while (A === 60);
      const [st, ex] = r.pick(TF);
      return { calc: false, parts: [
        { q: 'An isosceles triangle has one angle of ' + D(A) + '. Find the two possible sets of angles.', a: D(A) + ', ' + D(A) + ', ' + D(180 - 2 * A) + '  or  ' + D(A) + ', ' + D((180 - A) / 2) + ', ' + D((180 - A) / 2), w: ['If ' + D(A) + ' is a base angle: 180° − 2 × ' + D(A) + ' = ' + D(180 - 2 * A), 'If ' + D(A) + ' is the top angle: (180° − ' + D(A) + ') ÷ 2 = ' + D((180 - A) / 2)] },
        { q: 'True or false? "' + st + '" Explain your answer.', a: ex },
      ] };
    },
  });

  /* ---------- 7.11.02 ---------- */
  const QV = { UR: 0, LL: 0, UL: 1, LR: 1 }; // 0: the acute angle th, 1: 180 − th
  const val = (q, th) => (QV[q] ? 180 - th : th);
  topic('7.11.02', {
    title: 'Angle facts and parallel lines',
    notes: [
      'Angles on a straight line add up to 180°. Angles around a point add up to 360°.',
      'Vertically opposite angles are equal.',
      'Angles in a triangle add up to 180°; in a quadrilateral, 360°.',
      'Parallel lines: **alternate** angles are equal, **corresponding** angles are equal, **co-interior** angles add up to 180°.',
    ],
    example: {
      q: 'Find angles x and y. Give reasons.',
      diagram: { h: 30, draw: (d) => parallel(d, 70, 30, 60, { 'T-LL': '65°', 'B-UR': 'x', 'B-UL': 'y' }) },
      steps: ['x = 65° (alternate angles are equal)', 'y = 180° − 65° = 115° (angles on a straight line add up to 180°)'],
      a: 'x = 65°, y = 115°',
    },
    tips: ['Give a reason for every angle with the proper words, e.g. "alternate angles are equal", not "Z angles".', 'Check: is the angle acute or obtuse in the diagram? Does your answer match?'],
    support: (r) => {
      const th = r.int(35, 80), q0 = r.pick(['UR', 'UL', 'LL', 'LR']);
      const opp = { UR: 'LL', LL: 'UR', UL: 'LR', LR: 'UL' }[q0], adj = r.pick({ UR: ['UL', 'LR'], LL: ['UL', 'LR'], UL: ['UR', 'LL'], LR: ['UR', 'LL'] }[q0]);
      const g = val(q0, th);
      return {
        q: 'Two straight lines cross. Not drawn accurately.', calc: false,
        diagram: { w: 50, h: 34, draw: (d) => crossing(d, 50, 34, clamp(th, 40, 75), { [q0]: D(g), [opp]: 'x', [adj]: 'y' }) },
        parts: [
          { q: 'Find angle x. Give a reason.', a: 'x = ' + D(g) + ' (vertically opposite angles are equal)' },
          { q: 'Find angle y. Give a reason.', a: 'y = ' + D(180 - g) + ' (angles on a straight line add up to 180°)', w: ['180° − ' + D(g) + ' = ' + D(180 - g)] },
        ],
      };
    },
    core: (r) => {
      const th = r.int(38, 78), rel = r.pick(['corresponding', 'alternate', 'co-interior']);
      let gq, xq;
      if (rel === 'corresponding') { gq = r.pick(['UR', 'UL', 'LL', 'LR']); xq = gq; }
      else if (rel === 'alternate') { gq = r.pick(['LL', 'LR']); xq = { LL: 'UR', LR: 'UL' }[gq]; }
      else { gq = r.pick(['LL', 'LR']); xq = { LL: 'UL', LR: 'UR' }[gq]; }
      const others = ['UR', 'UL', 'LL', 'LR'].filter((q) => q !== xq), yq = r.pick(others);
      const g = val(gq, th), x = val(xq, th), y = val(yq, th);
      const reason = { corresponding: 'corresponding angles are equal', alternate: 'alternate angles are equal', 'co-interior': 'co-interior angles add up to 180°' }[rel];
      const yr = y === x && ({ UR: 'LL', LL: 'UR', UL: 'LR', LR: 'UL' }[xq] === yq) ? 'vertically opposite angles are equal' : 'angles on a straight line add up to 180°';
      return {
        q: 'The diagram shows two parallel lines. Not drawn accurately.', calc: false,
        diagram: { w: 64, h: 36, draw: (d) => parallel(d, 64, 36, clamp(th, 45, 72), { ['T-' + gq]: D(g), ['B-' + xq]: 'x', ['B-' + yq]: 'y' }) },
        parts: [
          { q: 'Find angle x. Give a reason.', a: 'x = ' + D(x) + ' (' + reason + ')', w: rel === 'co-interior' ? ['180° − ' + D(g) + ' = ' + D(x)] : [] },
          { q: 'Find angle y. Give a reason.', a: 'y = ' + D(y) + ' (' + yr + ')', w: yr[0] === 'a' ? ['180° − ' + D(x) + ' = ' + D(y)] : [] },
        ],
      };
    },
    extend: (r) => {
      const p = r.int(42, 74), q = r.int(42, 74), x = 180 - p - q;
      return {
        q: 'The diagram shows two parallel lines. ABC is a triangle. Not drawn accurately.', calc: false,
        diagram: { w: 66, h: 36, draw: (d) => {
          const y1 = 7, y2 = 31, A = [33, y1];
          const B = [A[0] - (y2 - y1) / Math.tan(rad(p)), y2], C = [A[0] + (y2 - y1) / Math.tan(rad(q)), y2];
          d.line(2, y1, 64, y1); d.line(2, y2, 64, y2);
          for (const y of [y1, y2]) { d.line(6, y - 1.2, 7.5, y, { w: 0.3 }); d.line(6, y + 1.2, 7.5, y, { w: 0.3 }); }
          d.poly([A, B, C], { fill: FILL });
          markAngle(d, A, [2, y1], B, D(p), { r: 2.6 }); markAngle(d, A, [64, y1], C, D(q), { r: 2.6 }); markAngle(d, A, B, C, 'x', { r: 2.6 });
          markAngle(d, B, A, C, 'a', { r: 2.6 });
          lab(d, 'A', A[0], A[1] - 2.6); lab(d, 'B', B[0] - 1.5, B[1] + 2.6); lab(d, 'C', C[0] + 1.5, C[1] + 2.6);
        } },
        parts: [
          { q: 'Find angle a. Give a reason.', a: 'a = ' + D(p) + ' (alternate angles are equal)' },
          { q: 'Find angle x. Give a reason.', a: 'x = ' + D(x) + ' (angles on a straight line add up to 180°)', w: ['180° − ' + D(p) + ' − ' + D(q) + ' = ' + D(x), 'Check with the triangle: angle C = ' + D(q) + ' (alternate), and ' + D(p) + ' + ' + D(q) + ' + ' + D(x) + ' = 180°'] },
        ],
      };
    },
  });

  /* ---------- 7.11.03 ---------- */
  const EXT_N = [5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36];
  function extDiagram(d, k, w, h, label) {
    const T = fit([regPts(k, 0, 0, 1), [[Math.cos(rad(270 + 180 / k)) + 0.75, Math.sin(rad(270 + 180 / k))]]], w, h, 3);
    const P = regPts(k, 0, 0, 1).map(T);
    d.poly(P, { fill: FILL });
    const V = P[1], E = [V[0] + (V[0] - P[0][0]) * 0.8, V[1]];
    d.line(V[0], V[1], E[0], E[1], { dash: true });
    markAngle(d, V, E, P[2], label, { r: 3 });
  }
  topic('7.11.03', {
    title: 'Exterior angles of regular polygons',
    notes: [
      'An **exterior angle** is between one side and the next side extended.',
      'The exterior angles of any polygon add up to 360°.',
      'Regular polygon with n sides: exterior angle = 360° ÷ n.',
      'Number of sides: n = 360° ÷ exterior angle.',
    ],
    example: {
      q: 'Find the size of each exterior angle of a regular pentagon.',
      diagram: { h: 24, draw: (d) => extDiagram(d, 5, 50, 24, 'e') },
      steps: ['The exterior angles add up to 360°.', 'A pentagon has 5 equal exterior angles.', '360° ÷ 5 = 72°'],
      a: '72°',
    },
    tips: ['Divide 360°, not 180°, by the number of sides.', 'Exterior angles of a regular polygon are always 120° or less.'],
    support: (r) => {
      const [a, b] = r.shuffle([5, 6, 8, 9, 10, 12]);
      return { q: 'Work out the size of each exterior angle of a', calc: false, parts: [
        { q: poly(a) + '.', a: D(ext(a)), w: ['360° ÷ ' + a + ' = ' + D(ext(a))] },
        { q: poly(b) + '.', a: D(ext(b)), w: ['360° ÷ ' + b + ' = ' + D(ext(b))] },
      ] };
    },
    core: (r) => {
      const a = r.pick([15, 18, 20, 24, 30, 36]), b = r.pick([40, 30, 24, 20, 18, 15, 12, 10, 8].filter((e) => e !== ext(a)));
      return { calc: false, parts: [
        { q: 'A regular polygon has ' + a + ' sides. Work out the size of each exterior angle.', a: D(ext(a)), w: ['360° ÷ ' + a + ' = ' + D(ext(a))] },
        { q: 'Each exterior angle of a regular polygon is ' + D(b) + '. How many sides does it have?', a: String(360 / b), w: ['n = 360° ÷ ' + D(b) + ' = ' + 360 / b] },
      ] };
    },
    extend: (r) => {
      const k = r.pick(EXT_N.filter((v) => v > 5)), i = intr(k), yes = r.chance(0.3);
      const e = yes ? r.pick([45, 40, 30, 24, 20]) : r.pick([25, 35, 50, 70, 80, 100, 26, 55]);
      return { calc: false, parts: [
        { q: 'Each interior angle of a regular polygon is ' + D(i) + '. How many sides does it have?', a: String(k), w: ['Exterior angle = 180° − ' + D(i) + ' = ' + D(180 - i), 'n = 360° ÷ ' + D(180 - i) + ' = ' + k] },
        { q: 'Can a regular polygon have an exterior angle of ' + D(e) + '? Explain your answer.', a: yes ? 'Yes: 360° ÷ ' + e + '° = ' + 360 / e + ', a whole number of sides.' : 'No: 360° ÷ ' + e + '° = ' + n(F.round(360 / e, 2)) + (Number.isInteger(36000 / e) ? '' : '…') + ', which is not a whole number of sides.' },
      ] };
    },
  });

  /* ---------- 7.11.04 ---------- */
  function centreDiagram(d, k, w, h, aLab, bLab) {
    const T = fit([regPts(k, 0, 0, 1)], w, h, 3), P = regPts(k, 0, 0, 1).map(T), O = T([0, 0]);
    d.poly(P, { fill: FILL });
    P.forEach((p, i) => d.line(O[0], O[1], p[0], p[1], i < 2 ? {} : { w: 0.2, dash: true, color: [150, 160, 175] }));
    d.poly([O, P[0], P[1]], { fill: FILL2 });
    d.circle(O[0], O[1], 0.5, { fill: [20, 24, 33] });
    // keep each label inside its own angle: a near the centre, b near the bottom edge
    if (aLab) markAngle(d, O, P[0], P[1], aLab, { r: 2.6, dist: clamp(2 / Math.sin(rad(180 / k)), 5, 7.5) });
    if (bLab) markAngle(d, P[0], P[1], O, bLab, { r: 2.4, dist: 4.4, size: 7.5 });
  }
  topic('7.11.04', {
    title: 'The angle at the centre of a regular polygon',
    notes: [
      'Join the centre of a regular polygon to each vertex. This makes n identical **isosceles** triangles.',
      'Angle at the centre = 360° ÷ n. It is the same as the exterior angle.',
      'Base angles of each triangle = (180° − centre angle) ÷ 2.',
      'Two base angles side by side make one interior angle.',
    ],
    example: {
      q: 'Find the angle at the centre of a regular pentagon, and the base angles of each triangle.',
      diagram: { h: 32, draw: (d) => centreDiagram(d, 5, 40, 32, 'a', 'b') },
      steps: ['a = 360° ÷ 5 = 72°', 'b = (180° − 72°) ÷ 2 = 54°'],
      a: 'a = 72°, b = 54°',
    },
    tips: ['Divide 360°, not 180°, by the number of sides.', 'The triangles are isosceles because the centre is the same distance from every vertex.'],
    support: (r) => {
      const [a, b] = r.shuffle([5, 6, 8, 9, 10, 12]);
      return { q: 'Work out the angle at the centre of a', calc: false, parts: [
        { q: poly(a) + '.', a: D(ext(a)), w: ['360° ÷ ' + a + ' = ' + D(ext(a))] },
        { q: poly(b) + '.', a: D(ext(b)), w: ['360° ÷ ' + b + ' = ' + D(ext(b))] },
      ] };
    },
    core: (r) => {
      const k = r.pick([5, 6, 8, 9, 10, 12]), c = ext(k), b = (180 - c) / 2;
      return {
        q: 'The diagram shows a ' + poly(k) + ' with centre O. Not drawn accurately.', calc: false,
        diagram: { w: 40, h: 38, draw: (d) => { centreDiagram(d, k, 40, 38, 'a', 'b'); } },
        parts: [
          { q: 'Work out angle a.', a: 'a = ' + D(c), w: ['Angle at the centre = 360° ÷ ' + k + ' = ' + D(c)] },
          { q: 'Work out angle b. Give a reason.', a: 'b = ' + D(b), w: ['The triangle is isosceles, so the base angles are equal', '(180° − ' + D(c) + ') ÷ 2 = ' + D(b)] },
        ],
      };
    },
    extend: (r) => {
      const c = r.pick([72, 60, 45, 40, 36, 30, 24, 20]), k = 360 / c;
      return { calc: false, parts: [
        { q: 'The angle at the centre of a regular polygon is ' + D(c) + '. How many sides does it have?', a: String(k), w: ['n = 360° ÷ ' + D(c) + ' = ' + k] },
        { q: 'Use the isosceles triangles to work out the interior angle of this polygon.', a: D(180 - c), w: ['Base angles = (180° − ' + D(c) + ') ÷ 2 = ' + D((180 - c) / 2), 'Interior angle = 2 × ' + D((180 - c) / 2) + ' = ' + D(180 - c)] },
      ] };
    },
  });

  /* ---------- 7.11.05 ---------- */
  topic('7.11.05', {
    title: 'Interior angles of regular polygons',
    notes: [
      'Interior angle + exterior angle = 180° (they make a straight line).',
      'Regular polygon: interior angle = 180° − exterior angle = 180° − 360° ÷ n.',
      'To find n from the interior angle: exterior = 180° − interior, then n = 360° ÷ exterior.',
    ],
    example: {
      q: 'Find the size of each interior angle of a regular decagon.',
      steps: ['A decagon has 10 sides.', 'Exterior angle = 360° ÷ 10 = 36°', 'Interior angle = 180° − 36° = 144°'],
      a: '144°',
    },
    tips: ['Find the exterior angle first: it is much easier.', 'Check: the interior angle of a regular polygon is less than 180°, and bigger when there are more sides.'],
    support: (r) => {
      const [a, b] = r.shuffle([5, 6, 8, 9, 10, 12]);
      return { q: 'Work out the size of each interior angle of a', calc: false, parts: [
        { q: poly(a) + '.', a: D(intr(a)), w: ['Exterior = 360° ÷ ' + a + ' = ' + D(ext(a)), 'Interior = 180° − ' + D(ext(a)) + ' = ' + D(intr(a))] },
        { q: poly(b) + '.', a: D(intr(b)), w: ['Exterior = 360° ÷ ' + b + ' = ' + D(ext(b)), 'Interior = 180° − ' + D(ext(b)) + ' = ' + D(intr(b))] },
      ] };
    },
    core: (r) => {
      const a = r.pick([15, 18, 20, 24, 30, 36]), b = r.pick([8, 9, 10, 12, 20, 24].filter((v) => v !== a));
      return { calc: false, parts: [
        { q: 'A regular polygon has ' + a + ' sides. Work out the size of each interior angle.', a: D(intr(a)), w: ['Exterior = 360° ÷ ' + a + ' = ' + D(ext(a)), 'Interior = 180° − ' + D(ext(a)) + ' = ' + D(intr(a))] },
        { q: 'Each interior angle of a regular polygon is ' + D(intr(b)) + '. How many sides does it have?', a: String(b), w: ['Exterior = 180° − ' + D(intr(b)) + ' = ' + D(ext(b)), 'n = 360° ÷ ' + D(ext(b)) + ' = ' + b] },
      ] };
    },
    extend: (r) => {
      const k = r.pick([5, 6, 8, 9]), i = intr(k), x = (180 - i) / 2;
      return {
        q: 'ABC… is a ' + poly(k) + '. Not drawn accurately.', calc: false,
        diagram: { w: 42, h: 38, draw: (d) => {
          const T = fit([regPts(k, 0, 0, 1)], 42, 36, 4), P = regPts(k, 0, 0, 1).map(T);
          d.poly(P, { fill: FILL }); d.line(P[0][0], P[0][1], P[2][0], P[2][1]);
          markAngle(d, P[0], P[1], P[2], 'x', { r: 4.5, dist: 9 });
          lab(d, 'A', P[0][0] - 1.5, P[0][1] + 2.2); lab(d, 'B', P[1][0] + 1.5, P[1][1] + 2.2); lab(d, 'C', P[2][0] + 2.2, P[2][1]);
        } },
        parts: [
          { q: 'Work out the interior angle ABC.', a: D(i), w: ['Exterior = 360° ÷ ' + k + ' = ' + D(ext(k)), '180° − ' + D(ext(k)) + ' = ' + D(i)] },
          { q: 'Work out angle x. Give reasons.', a: 'x = ' + D(x), w: ['AB = BC (regular polygon), so triangle ABC is isosceles', '(180° − ' + D(i) + ') ÷ 2 = ' + D(x) + ' (angles in a triangle add up to 180°)'] },
        ],
      };
    },
  });

  /* ---------- 7.11.06 ---------- */
  const SHAPES = {
    5: [[4, 30], [30, 34], [44, 18], [26, 3], [6, 10]],
    6: [[6, 28], [24, 34], [44, 26], [42, 8], [22, 2], [5, 11]],
  };
  function anglePoly(d, k, labels, w, h) {
    const pts = SHAPES[k], T = fit([pts.map((p) => [p[0], -p[1]])], w, h, 2), P = pts.map((p) => T([p[0], -p[1]]));
    d.poly(P, { fill: FILL });
    const cx = P.reduce((a, p) => a + p[0], 0) / k, cy = P.reduce((a, p) => a + p[1], 0) / k;
    P.forEach((p, i) => { const dx = cx - p[0], dy = cy - p[1], L = Math.hypot(dx, dy); lab(d, labels[i], p[0] + 7 * dx / L, p[1] + 7 * dy / L, { size: 7.5 }); });
  }
  topic('7.11.06', {
    title: 'Interior angle sum of a polygon',
    notes: [
      'Split a polygon into triangles from one vertex: n sides make **n − 2** triangles.',
      'Sum of the interior angles = (n − 2) × 180°.',
      'Triangle 180°, quadrilateral 360°, pentagon 540°, hexagon 720°.',
      'To find a missing angle, subtract the angles you know from the total.',
    ],
    example: {
      q: 'Work out the sum of the interior angles of an octagon.',
      steps: ['An octagon has 8 sides.', 'It splits into 8 − 2 = 6 triangles.', '6 × 180° = 1080°'],
      a: '1080°',
    },
    tips: ['Use n − 2 triangles, not n.', 'Check that your missing angle looks sensible in the diagram.'],
    support: (r) => {
      const [a, b] = r.shuffle([5, 6, 7, 8, 9, 10]);
      return { q: 'Work out the sum of the interior angles of a', calc: false, parts: [
        { q: PLAIN[a] + '.', a: D((a - 2) * 180), w: ['(' + a + ' − 2) × 180° = ' + (a - 2) + ' × 180° = ' + D((a - 2) * 180)] },
        { q: PLAIN[b] + '.', a: D((b - 2) * 180), w: ['(' + b + ' − 2) × 180° = ' + (b - 2) + ' × 180° = ' + D((b - 2) * 180)] },
      ] };
    },
    core: (r) => {
      const k = r.pick([5, 6]), T = (k - 2) * 180, avg = T / k;
      let as, x;
      do { as = Array.from({ length: k - 1 }, () => r.int(avg - 25, avg + 30)); x = T - as.reduce((p, q) => p + q, 0); } while (x < avg - 30 || x > 170 || as.includes(x));
      const labels = as.map(D).concat(['x']);
      return {
        q: 'The diagram shows a ' + PLAIN[k] + '. Not drawn accurately. Work out the size of angle x.', calc: false,
        diagram: { w: 54, h: 38, draw: (d) => anglePoly(d, k, labels, 54, 38) },
        a: 'x = ' + D(x), w: ['Angle sum = (' + k + ' − 2) × 180° = ' + D(T), 'Known angles: ' + as.join(' + ') + ' = ' + D(T - x), 'x = ' + D(T) + ' − ' + D(T - x) + ' = ' + D(x)],
      };
    },
    extend: (r) => {
      let k, T, x, terms, last;
      for (;;) {
        k = r.pick([4, 5, 6]); T = (k - 2) * 180; x = r.int(15, 45);
        terms = Array.from({ length: k - 1 }, () => [r.int(1, 3), r.pick([0, 0, 10, 20, -10, 30])]);
        const used = terms.reduce((p, [c, kk]) => p + c * x + kk, 0), rest = T - used, c = r.int(1, 3);
        last = [c, rest - c * x];
        const vals = terms.concat([last]).map(([cc, kk]) => cc * x + kk);
        if (vals.every((v) => v > 20 && v < 178) && Math.abs(last[1]) <= 60) break;
      }
      const all = terms.concat([last]), C = all.reduce((p, [c]) => p + c, 0), K = all.reduce((p, [, kk]) => p + kk, 0);
      const ex = ([c, kk]) => F.expr([[c, 'x'], [kk, '']]);
      const sn = r.int(7, 12), S = (sn - 2) * 180;
      return { calc: false, parts: [
        { q: 'The angles of a ' + PLAIN[k] + ' are ' + all.map(ex).join(', ') + ' (in degrees). Work out x.', a: 'x = ' + x, w: ['Angle sum = ' + D(T), F.expr([[C, 'x'], [K, '']]) + ' = ' + T, C + 'x = ' + (T - K), 'x = ' + x] },
        { q: 'The interior angles of a polygon add up to ' + D(S) + '. How many sides does it have?', a: String(sn), w: [S + ' ÷ 180 = ' + (sn - 2) + ' triangles', 'n − 2 = ' + (sn - 2) + ', so n = ' + sn] },
      ] };
    },
  });

  /* ---------- 7.11.07 ---------- */
  const PAIRS = [[6, 4], [5, 4], [8, 4], [6, 6], [5, 5], [3, 4], [8, 8], [10, 5], [12, 4], [6, 3], [5, 3], [9, 6], [10, 4], [12, 6]];
  const TRIPLES = [[3, 8, 24], [3, 9, 18], [3, 10, 15], [3, 12, 12], [4, 5, 20], [4, 6, 12], [4, 8, 8], [5, 5, 10], [6, 6, 6]];
  const nm = (k) => (k === 3 ? 'an equilateral triangle' : k === 4 ? 'a square' : 'a regular ' + (PLAIN[k] || k + '-sided polygon'));
  topic('7.11.07', {
    title: 'Angles in combined polygons',
    notes: [
      'Where shapes meet at a point, the angles add up to **360°**.',
      'Find each interior angle first: 180° − 360° ÷ n.',
      'Gap angle = 360° − interior − interior (or exterior + exterior).',
      'Write a reason for every step.',
    ],
    example: {
      q: 'A regular hexagon and a square share an edge. Find angle a.',
      diagram: { h: 24, draw: (d) => sharedEdge(d, 6, 4, 50, 24) },
      steps: ['Interior angles: hexagon 180° − 60° = 120°, square 90°', 'a = 360° − 120° − 90° = 150° (angles around a point add up to 360°)'],
      a: 'a = 150°',
    },
    tips: ['Do not mix interior and exterior angles in the same working.', 'Check: the gap angle in the diagram should look the right size.'],
    support: (r) => {
      const [k1, k2] = r.pick(PAIRS), a = 360 - intr(k1) - intr(k2);
      return {
        q: 'Two regular polygons meet at a point. Their interior angles are shown. Not drawn accurately. Find angle a. Give a reason.', calc: false,
        diagram: { w: 56, h: 38, draw: (d) => sharedEdge(d, k1, k2, 56, 38, { inner: true }) },
        a: 'a = ' + D(a) + ' (angles around a point add up to 360°)', w: ['360° − ' + D(intr(k1)) + ' − ' + D(intr(k2)) + ' = ' + D(a)],
      };
    },
    core: (r) => {
      const [k1, k2] = r.pick(PAIRS.filter(([p, q]) => p !== 3 || q !== 4)), a = 360 - intr(k1) - intr(k2);
      return {
        q: 'The diagram shows ' + nm(k1) + ' and ' + nm(k2) + ' sharing an edge. Not drawn accurately.', calc: false,
        diagram: { w: 56, h: 38, draw: (d) => sharedEdge(d, k1, k2, 56, 38) },
        parts: [
          { q: 'Work out the interior angle of each polygon.', a: D(intr(k1)) + ' and ' + D(intr(k2)), w: ['180° − 360° ÷ ' + k1 + ' = ' + D(intr(k1)), '180° − 360° ÷ ' + k2 + ' = ' + D(intr(k2))] },
          { q: 'Work out angle a. Give a reason.', a: 'a = ' + D(a) + ' (angles around a point add up to 360°)', w: ['360° − ' + D(intr(k1)) + ' − ' + D(intr(k2)) + ' = ' + D(a)] },
        ],
      };
    },
    extend: (r) => {
      const t = r.pick(TRIPLES), gi = r.int(0, 2), given = t.filter((_, i) => i !== gi), k3 = t[gi];
      const plural = (k) => (k === 3 ? 'equilateral triangles' : k === 4 ? 'squares' : 'regular ' + PLAIN[k] + 's');
      const cap = (s2) => s2[0].toUpperCase() + s2.slice(1);
      const desc = given[0] === given[1] ? 'Two ' + plural(given[0]) : cap(nm(given[0])) + ', ' + nm(given[1]);
      const gap = 360 - intr(given[0]) - intr(given[1]);
      const pk = r.pick([5, 8, 10, 12]);
      return { calc: false, parts: [
        { q: desc + ' and one other regular polygon fit together exactly around a point. How many sides does the other polygon have?', a: String(k3), w: [D(intr(given[0])) + ' + ' + D(intr(given[1])) + ' = ' + D(intr(given[0]) + intr(given[1])), 'Gap = 360° − ' + D(intr(given[0]) + intr(given[1])) + ' = ' + D(gap) + ' (angles around a point)', 'Interior ' + D(gap) + ', so exterior ' + D(180 - gap) + ', n = 360° ÷ ' + D(180 - gap) + ' = ' + k3] },
        { q: 'Explain why regular ' + PLAIN[pk] + 's cannot fit together around a point on their own.', a: 'Each interior angle is ' + D(intr(pk)) + ' and 360° ÷ ' + D(intr(pk)) + ' = ' + n(F.round(360 / intr(pk), 2)) + (Number.isInteger(36000 / intr(pk)) ? '' : '…') + ', which is not a whole number, so they leave a gap or overlap.' },
      ] };
    },
  });
})();
