/* Year 6 · Unit 6.07 Construction
 * Constructions are drawn in the blank working space. Answers give the steps and the key
 * measurements, worked out exactly here (school accuracy: lengths within 2 mm, angles within 2°). */
(function () {
  const { topic, fmt: F } = RS;
  const n = F.n, D = (v) => n(v) + '°';
  const RAD = Math.PI / 180;
  const FILL = [226, 235, 250];
  const cm = (v) => n(F.round(v, 1)) + ' cm';
  const dg = (v) => Math.round(v) + '°';
  const TOL_L = ' (allow ±2 mm)', TOL_A = ' (allow ±2°)';
  const SPACE = ' Use the working space and leave your arcs showing.';
  const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'J', 'K', 'L', 'M', 'P', 'Q', 'R', 'S', 'T', 'X', 'Y', 'Z'];
  const lab = (d, s, x, y, o = {}) => d.text(s, x, y, Object.assign({ size: 8 }, o));

  /* ---------- drawing helpers ---------- */
  /** Fit points given in cm (x right, y up) into a w × h box; returns a mapper to screen mm. */
  function fit(pts, w, h, pad = 4) {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const s = Math.min((w - 2 * pad) / (x1 - x0 || 1), (h - 2 * pad) / (y1 - y0 || 1));
    const ox = (w - (x1 - x0) * s) / 2, oy = (h - (y1 - y0) * s) / 2;
    return (p) => [ox + (p[0] - x0) * s, oy + (y1 - p[1]) * s];
  }
  /** Polygon with vertex letters placed outside, away from the centre. */
  function shape(d, P, letters, o = {}) {
    d.poly(P, { fill: o.fill || FILL });
    const cx = P.reduce((a, p) => a + p[0], 0) / P.length, cy = P.reduce((a, p) => a + p[1], 0) / P.length;
    P.forEach((p, i) => { if (!letters[i]) return; const dx = p[0] - cx, dy = p[1] - cy, L = Math.hypot(dx, dy) || 1; lab(d, '**' + letters[i] + '**', p[0] + (3 * dx) / L, p[1] + (3 * dy) / L); });
  }
  /** Mark the smaller angle at V between the rays to P and Q, with a label. */
  function markAngle(d, V, P, Q, text, o = {}) {
    const dir = (A, B) => (Math.atan2(-(B[1] - A[1]), B[0] - A[0]) * 180) / Math.PI;
    let a = dir(V, P), b = dir(V, Q), sw = (((b - a) % 360) + 360) % 360;
    if (sw > 180) { [a, b] = [b, a]; sw = 360 - sw; }
    const r = o.r || 3.5;
    if (o.square) d.rightAngle(V[0], V[1], a, a + 90, 2.5); else d.arc(V[0], V[1], r, a, a + sw);
    if (text) { const m = (a + sw / 2) * RAD, dist = o.dist || r + 4; lab(d, text, V[0] + dist * Math.cos(m), V[1] - dist * Math.sin(m), { size: 7.5 }); }
  }
  const mid = (P, Q, dx = 0, dy = 0) => [(P[0] + Q[0]) / 2 + dx, (P[1] + Q[1]) / 2 + dy];

  /* ---------- triangle maths ---------- */
  /** triangle from three sides with AB = c on the base: angles and height of C */
  function sss(a, b, c) {
    const x = (b * b + c * c - a * a) / (2 * c), h = Math.sqrt(Math.max(0, b * b - x * x));
    const A = Math.acos(x / b) / RAD, B = Math.acos((a * a + c * c - b * b) / (2 * a * c)) / RAD;
    return { A, B, C: 180 - A - B, h, x };
  }
  const sameish = (u, v) => Math.abs(u - v) < 0.01;
  function sideName(a, b, c) { const eq = [sameish(a, b), sameish(b, c), sameish(a, c)].filter(Boolean).length; return eq === 3 ? 'equilateral' : eq ? 'isosceles' : 'scalene'; }
  function angleName(angs) { const m = Math.max(...angs); return m === 90 ? 'right-angled' : m > 90 ? 'obtuse-angled' : 'acute-angled'; }

  /* ======================================================================= */
  const TRI_SHAPES = [[[0, 0], [6, 0], [2.2, 3.4]], [[0, 0.4], [6.2, 0], [4.6, 3.6]], [[0, 0], [5.4, 0.8], [1.4, 3.6]], [[0, 3.2], [6, 3.6], [2.6, 0]]];
  const QUAD_SHAPES = [[[0, 0], [6.4, 0], [5.4, 3.6], [1, 3.2]], [[0, 0.6], [5.6, 0], [6.4, 3.4], [1.6, 3.6]], [[0, 1.6], [3.2, 0], [6.4, 1.8], [3, 3.8]]];
  topic('6.07.01', {
    title: 'Naming triangles',
    notes: [
      'Each corner of a shape is a **vertex** (plural: vertices). We label vertices with capital letters.',
      'Name a triangle with its vertex letters in walking order: triangle ABC (or CBA).',
      'A **side** is named with two letters: AB is the side joining A and B.',
      'The side **opposite** a vertex is the one that does not touch it: BC is opposite A.',
      'For a bigger shape, walk round the edge: ABCD, never jumping across the middle.',
    ],
    example: {
      q: 'Look at triangle PQR. Name the side opposite Q and the two sides that meet at Q.',
      diagram: { h: 22, draw: (d) => { const T = fit(TRI_SHAPES[0], 50, 22, 4); shape(d, TRI_SHAPES[0].map(T), ['P', 'R', 'Q']); } },
      steps: ['The side opposite Q does not touch Q: it joins P and R.', 'The sides that touch Q are QP and QR.'],
      a: 'PR is opposite Q; QP and QR meet at Q',
    },
    tips: ['PQR, QRP and RPQ all name the same triangle.', 'For a quadrilateral, ABCD is right but ACBD jumps across the middle.'],
    support: (r) => {
      const [p, q, s] = r.shuffle(LETTERS).slice(0, 3), shp = r.pick(TRI_SHAPES);
      const [v1, v2, v3] = r.shuffle([p, q, s]);
      return {
        q: 'Look at the triangle.', calc: false,
        diagram: { w: 50, h: 34, draw: (d) => { const T = fit(shp, 50, 34, 5); shape(d, shp.map(T), [p, q, s]); } },
        parts: [
          { q: 'Name the triangle using its three vertex letters.', a: 'Triangle ' + p + q + s + ' (any order, e.g. ' + q + s + p + ')' },
          { q: 'Name the side opposite vertex ' + v1 + '.', a: v2 + v3 + ' (or ' + v3 + v2 + ')', w: ['It is the side that does not touch ' + v1 + '.'] },
          { q: 'Name the two sides that meet at vertex ' + v2 + '.', a: v2 + v1 + ' and ' + v2 + v3 },
        ],
      };
    },
    core: (r) => {
      const [a, b, c, e] = r.shuffle(LETTERS).slice(0, 4), shp = r.pick(QUAD_SHAPES);
      return {
        q: 'The diagram shows a quadrilateral with one diagonal drawn.', calc: false,
        diagram: { w: 56, h: 36, draw: (d) => { const T = fit(shp, 56, 36, 5), P = shp.map(T); shape(d, P, [a, b, c, e]); d.line(P[0][0], P[0][1], P[2][0], P[2][1]); } },
        parts: [
          { q: 'Name the quadrilateral.', a: a + b + c + e + ' (walking round the edge, e.g. ' + b + c + e + a + ')', w: ['Go round the edge in order, without jumping across.'] },
          { q: 'The diagonal splits it into two triangles. Name them.', a: 'Triangle ' + a + b + c + ' and triangle ' + a + c + e },
          { q: 'Which side do the two triangles share?', a: a + c + ' (the diagonal)' },
        ],
      };
    },
    extend: (r) => {
      const [A, B, P, Q, C] = r.shuffle(LETTERS).slice(0, 5);
      const pick = r.pick([P, Q]);
      const all = [A + B + P, A + P + Q, A + Q + C, A + B + Q, A + P + C, A + B + C];
      const withSide = all.filter((t) => t.includes(pick));
      return {
        q: B + ', ' + P + ', ' + Q + ' and ' + C + ' lie on a straight line. ' + A + ' is joined to each of them.', calc: false,
        diagram: { w: 58, h: 34, draw: (d) => {
          const pts = [[22, 5], [4, 28], [18, 28], [34, 28], [54, 28]];
          d.poly([pts[0], pts[1], pts[4]], { fill: FILL });
          d.line(pts[0][0], pts[0][1], pts[2][0], pts[2][1]); d.line(pts[0][0], pts[0][1], pts[3][0], pts[3][1]);
          lab(d, '**' + A + '**', 22, 2.2); [B, P, Q, C].forEach((L, i) => lab(d, '**' + L + '**', pts[i + 1][0], 31.5));
        } },
        parts: [
          { q: 'How many triangles are there in the diagram? Name them all.', a: '6 triangles: ' + all.join(', '), w: ['Small triangles: ' + all.slice(0, 3).join(', '), 'Two small ones together: ' + all.slice(3, 5).join(', '), 'The whole shape: ' + all[5]] },
          { q: 'Which of the triangles have ' + A + pick + ' as one of their sides?', a: withSide.join(', '), w: ['Look for triangles using both letters ' + A + ' and ' + pick + '.'] },
        ],
      };
    },
  });

  /* ======================================================================= */
  const TF = [
    ['A triangle can be right-angled and isosceles.', 'True: for example 90°, 45° and 45°.'],
    ['A triangle can be right-angled and equilateral.', 'False: every angle in an equilateral triangle is 60°, so none can be 90°.'],
    ['A triangle can have two obtuse angles.', 'False: two angles over 90° already add up to more than 180°.'],
    ['An obtuse-angled triangle can be isosceles.', 'True: for example 120°, 30° and 30°.'],
    ['Every equilateral triangle is acute-angled.', 'True: every angle is 60°, which is less than 90°.'],
    ['A triangle can have two right angles.', 'False: 90° + 90° = 180°, leaving 0° for the third angle.'],
    ['A scalene triangle can have a right angle.', 'True: for example 90°, 30° and 60°.'],
  ];
  function triAngles(r) {
    const kind = r.int(0, 5);
    if (kind === 0) return [90, 45, 45];
    if (kind === 1) { const a = r.not(25, 65, [45]); return [90, a, 90 - a]; }
    if (kind === 2) { const b = r.not(50, 80, [60]); return [180 - 2 * b, b, b]; }
    if (kind === 3) { const t = 2 * r.int(50, 70); return [t, (180 - t) / 2, (180 - t) / 2]; }
    if (kind === 4) { for (;;) { const a = r.int(40, 85), b = r.int(40, 85), c = 180 - a - b; if (c > 35 && c < 90 && a !== b && b !== c && a !== c) return [a, b, c]; } }
    for (;;) { const a = r.int(95, 130), b = r.int(15, 60), c = 180 - a - b; if (c > 10 && b !== c) return [a, b, c]; }
  }
  const triName = (t) => (t.every((v) => v === 60) ? 'equilateral (and acute-angled)' : angleName(t) + ' ' + sideName(t[0], t[1], t[2]));
  function anglePart(r, t) {
    const s = r.shuffle(t), [g1, g2, x] = s;
    return { q: 'A triangle has angles of ' + D(g1) + ' and ' + D(g2) + '. Work out the third angle. Then name the triangle by its angles **and** by its sides.',
      a: D(x) + '; ' + triName(s),
      w: ['180° − ' + D(g1) + ' − ' + D(g2) + ' = ' + D(x), 'Angles: ' + s.map(D).join(', ') + (Math.max(...s) === 90 ? ' (one is 90°)' : Math.max(...s) > 90 ? ' (one is more than 90°)' : ' (all less than 90°)')] };
  }
  /* ---------- marked triangle diagrams ---------- */
  /** Screen vertices of a triangle with angles ang = [bottom-left, bottom-right, top], fitted into the box (bx, by, bw, bh). */
  function triPts(ang, bx, by, bw, bh, pad = 4) {
    const b = Math.sin(ang[1] * RAD) / Math.sin(ang[2] * RAD);
    const raw = [[0, 0], [1, 0], [b * Math.cos(ang[0] * RAD), b * Math.sin(ang[0] * RAD)]], T = fit(raw, bw, bh, pad);
    return raw.map(T).map((q) => [q[0] + bx, q[1] + by]);
  }
  /** One short dash across the middle of side PQ: the mark for equal sides. */
  function dash(d, P, Q) {
    const L = Math.hypot(Q[0] - P[0], Q[1] - P[1]) || 1, ux = (Q[0] - P[0]) / L, uy = (Q[1] - P[1]) / L, m = mid(P, Q);
    d.line(m[0] - uy * 1.4, m[1] + ux * 1.4, m[0] + uy * 1.4, m[1] - ux * 1.4, { w: 0.45 });
  }
  /** Draw a marked triangle. T = { ang, eq: [vertex numbers whose opposite sides get a dash], sq: vertex with a right-angle mark,
   *  show: [vertex numbers whose angle is printed], len: [labels for the sides opposite each vertex] }. Side i is opposite vertex i. */
  function markedTri(d, T, name, bx, by, bw, bh) {
    const P = triPts(T.ang, bx, by, bw, bh - 5, T.len ? 5.5 : 3.5);
    d.poly(P, { fill: FILL });
    const cx = (P[0][0] + P[1][0] + P[2][0]) / 3, cy = (P[0][1] + P[1][1] + P[2][1]) / 3;
    [0, 1, 2].forEach((i) => {
      const U = P[(i + 1) % 3], V = P[(i + 2) % 3];
      if ((T.eq || []).includes(i)) dash(d, U, V);
      if (T.len) { const m = mid(U, V), dx = m[0] - cx, dy = m[1] - cy, L = Math.hypot(dx, dy) || 1; lab(d, T.len[i], m[0] + (dx / L) * (2.2 + 2.6 * Math.abs(dx / L)), m[1] + (dy / L) * 2.6, { size: 7 }); }
      if (T.sq === i) markAngle(d, P[i], U, V, '', { square: true });
      else if ((T.show || []).includes(i)) markAngle(d, P[i], U, V, D(T.ang[i]), { r: 3, dist: Math.max(T.ang[i] > 90 ? 5.4 : 6.5, Math.min(10.5, 2.6 / Math.sin((T.ang[i] / 2) * RAD) + 2)) });
    });
    lab(d, '**' + name + '**', bx + bw / 2, by + bh - 2, { size: 8.5 });
  }
  const twoTris = (T1, T2) => ({ w: 66, h: 40, draw: (d) => { markedTri(d, T1, 'P', 0, 0, 33, 40); markedTri(d, T2, 'Q', 33, 0, 33, 40); } });
  const angWhy = (t) => 'Angles: ' + t.map(D).join(', ') + (Math.max(...t) === 90 ? ' (one is 90°)' : Math.max(...t) > 90 ? ' (one is more than 90°)' : ' (all less than 90°)');
  /** A marked triangle for Core: the marks and angles given, with the answer and working. */
  function markedCore(r) {
    if (r.chance(0.12)) return { T: { ang: [60, 60, 60], eq: [0, 1, 2] }, nm: 'equilateral (and acute-angled)', a: '60°, 60° and 60°; equilateral (and acute-angled)', w: ['All three sides have a dash, so it is equilateral.', 'Every angle is 180° ÷ 3 = 60°'] };
    // thin triangles leave no room for the labels, so every angle is at least 28° here
    let t = triAngles(r); for (let n = 0; Math.min(...t) < 28 && n < 60; n++) t = triAngles(r);
    if (Math.min(...t) < 28) t = [100, 45, 35];
    const big = Math.max(...t), nm = triName(t), iso = t[1] === t[2];
    // t[0] is the right angle, the obtuse angle or the odd angle of an isosceles triangle
    if (big === 90) {
      const k = r.int(0, 1), ang = k ? [t[1], 90, t[2]] : [90, t[1], t[2]];
      if (iso) return { T: { ang, sq: k, eq: [0, 1, 2].filter((i) => i !== k) }, nm, a: '45° and 45°; ' + nm, w: ['The square mark shows a right angle (90°).', 'The dashes show two equal sides, so the other two angles are equal: (180° − 90°) ÷ 2 = 45°'] };
      const sh = r.pick([0, 1, 2].filter((i) => i !== k && ang[i] >= 30)), x = 90 - ang[sh];
      return { T: { ang, sq: k, show: [sh] }, nm, a: D(x) + '; ' + nm, w: ['The square mark shows a right angle (90°).', '180° − 90° − ' + D(ang[sh]) + ' = ' + D(x), 'All three angles are different, so no sides are equal.'] };
    }
    if (iso) {
      const ang = big > 90 ? r.pick([[t[0], t[1], t[2]], [t[1], t[0], t[2]]]) : r.pick([[t[1], t[2], t[0]], [t[0], t[1], t[2]], [t[1], t[0], t[2]]]), k = ang.indexOf(t[0]), base = [0, 1, 2].filter((i) => i !== k);
      // a small base angle would collide with the dash, so then the odd angle is given instead
      if (t[1] >= 45 && (t[0] < 30 || r.chance(0.5))) { const sh = r.pick(base); return { T: { ang, eq: base, show: [sh] }, nm, a: D(t[1]) + ' and ' + D(t[0]) + '; ' + nm, w: ['The dashes show two equal sides, so it is isosceles. The angles opposite the equal sides are equal: another angle is ' + D(t[1]) + '.', '180° − ' + D(t[1]) + ' − ' + D(t[1]) + ' = ' + D(t[0]), angWhy(t)] }; }
      return { T: { ang, eq: base, show: [k] }, nm, a: D(t[1]) + ' and ' + D(t[1]) + '; ' + nm, w: ['The dashes show two equal sides, so it is isosceles. The two angles opposite the equal sides are equal.', '(180° − ' + D(t[0]) + ') ÷ 2 = ' + D(t[1]), angWhy(t)] };
    }
    // scalene: two angles are given
    const ang = big > 90 ? r.pick([[t[0], t[1], t[2]], [t[1], t[0], t[2]], [t[0], t[2], t[1]], [t[2], t[0], t[1]]]) : r.shuffle(t);   // an obtuse angle sits on the base, so the triangle is not too flat
    // when one angle is small, its two neighbours are close together: then only one of those two is labelled
    const lo = ang.indexOf(Math.min(...ang)), hide = ang[lo] >= 45 ? r.int(0, 2) : r.pick([0, 1, 2].filter((i) => i !== lo)), sh = [0, 1, 2].filter((i) => i !== hide);
    return { T: { ang, show: sh }, nm, a: D(ang[hide]) + '; ' + nm, w: ['180° − ' + D(ang[sh[0]]) + ' − ' + D(ang[sh[1]]) + ' = ' + D(ang[hide]), angWhy(t), 'All three angles are different, so no sides are equal.'] };
  }
  /** A marked triangle for Support: named by its sides only. */
  function markedSupport(r, k) {
    if (k === 0) return { T: { ang: [60, 60, 60], eq: [0, 1, 2] }, a: 'equilateral', w: ['All three sides have a dash, so all three sides are equal.'] };
    if (k === 1) {
      const top = r.pick([30, 40, 50, 70, 80, 100, 110]), b = (180 - top) / 2;
      const ang = r.pick([[b, b, top], [top, b, b], [b, top, b]]), kk = ang.indexOf(top);
      return { T: { ang, eq: [0, 1, 2].filter((i) => i !== kk) }, a: 'isosceles', w: ['Two sides have a dash, so exactly two sides are equal.'] };
    }
    for (let n = 0; ; n++) {
      const [a, b, c] = n < 200 ? [r.int(4, 9), r.int(4, 9), r.int(5, 10)] : [5, 6, 7];
      if (a === b || b === c || a === c || c < a || c < b || c >= a + b - 2 || c * c > a * a + b * b + 12) continue;
      const g = sss(a, b, c);   // the longest side c is the base, so the labels sit clear of each other
      return { T: { ang: [g.A, g.B, g.C], len: [a + ' cm', b + ' cm', c + ' cm'] }, a: 'scalene', w: ['The sides are ' + [a, b, c].join(' cm, ') + ' cm: no two sides are equal.'] };
    }
  }

  topic('6.07.02', {
    title: 'Types of triangle',
    notes: [
      'By sides: **equilateral** (3 equal sides), **isosceles** (at least 2 equal sides), **scalene** (no equal sides).',
      'By angles: **right-angled** (one 90° angle), **acute-angled** (all angles less than 90°), **obtuse-angled** (one angle more than 90°).',
      'An isosceles triangle has 2 equal angles too. Every angle in an equilateral triangle is 60°.',
      'The angles in a triangle add up to **180°**.',
      'On a diagram, sides marked with a small **dash** are equal. A small **square** in a corner shows a right angle.',
    ],
    example: {
      q: 'A triangle has angles of 90° and 45°. Find the third angle and give the triangle two names.',
      steps: ['180° − 90° − 45° = 45°', 'It has a 90° angle, so it is right-angled.', 'Two angles are equal (45°), so it is isosceles.'],
      a: '45°; a right-angled isosceles triangle',
    },
    tips: ['Use **both** names when you can: sides AND angles.', 'Equal angles mean equal sides: two 45° angles make the triangle isosceles.'],
    support: (r) => {
      const make = (k) => {
        if (k === 0) { const s = r.int(3, 9); return [[s, s, s], 'equilateral', 'All three sides are equal.']; }
        if (k === 1) { const s = r.int(4, 9), t = r.not(2, 2 * s - 1, [s]); return [r.shuffle([s, s, t]), 'isosceles', 'Exactly two sides are equal.']; }
        for (;;) { const [a, b, c] = [r.int(3, 9), r.int(3, 9), r.int(3, 9)].sort((u, v) => u - v); if (a !== b && b !== c && a + b > c) return [r.shuffle([a, b, c]), 'scalene', 'No sides are equal.']; }
      };
      const [k1, k2] = r.shuffle([0, 1, 2]);
      if (r.chance(0.5)) {
        // marked diagrams: dashes for equal sides
        const m1 = markedSupport(r, k1), m2 = markedSupport(r, k2);
        return { q: 'Sides marked with a dash are equal. Name each triangle by its sides: equilateral, isosceles or scalene.', calc: false,
          diagram: twoTris(m1.T, m2.T),
          parts: [{ q: 'Triangle P', a: m1.a, w: m1.w }, { q: 'Triangle Q', a: m2.a, w: m2.w }] };
      }
      return { q: 'Name each triangle by its sides: equilateral, isosceles or scalene.', calc: false,
        parts: [k1, k2].map((k) => { const [s, nm, why] = make(k); return { q: 'A triangle with sides ' + s.join(' cm, ') + ' cm', a: nm, w: [why] }; }) };
    },
    core: (r) => {
      if (r.chance(0.5)) {
        // marked diagrams: dashes, right-angle marks and angle labels
        const m1 = markedCore(r); let m2, n = 0; do { m2 = markedCore(r); } while (m2.nm === m1.nm && ++n < 50);
        return { q: 'Sides marked with a dash are equal. Not drawn accurately.\nFind the missing angles in each triangle. Then name the triangle by its angles **and** by its sides.', calc: false,
          diagram: twoTris(m1.T, m2.T),
          parts: [{ q: 'Triangle P', a: m1.a, w: m1.w }, { q: 'Triangle Q', a: m2.a, w: m2.w }] };
      }
      const t1 = triAngles(r); let t2; do { t2 = triAngles(r); } while (triName(t2) === triName(t1));
      return { calc: false, parts: [anglePart(r, t1), anglePart(r, t2)] };
    },
    extend: (r) => {
      const [st, ex] = r.pick(TF), A = r.pick([20, 30, 40, 50, 70, 80]);
      const s1 = [A, A, 180 - 2 * A], s2 = [A, (180 - A) / 2, (180 - A) / 2];
      return { calc: false, parts: [
        { q: 'True or false? "' + st + '" Explain your answer.', a: ex },
        { q: 'An isosceles triangle has one angle of ' + D(A) + '. Find the two possible sets of angles. Name each triangle by its angles.',
          a: s1.map(D).join(', ') + ' (' + angleName(s1) + ')  or  ' + s2.map(D).join(', ') + ' (' + angleName(s2) + ')',
          w: ['If ' + D(A) + ' is one of the two equal angles: 180° − ' + D(A) + ' − ' + D(A) + ' = ' + D(180 - 2 * A), 'If ' + D(A) + ' is the odd angle: (180° − ' + D(A) + ') ÷ 2 = ' + D((180 - A) / 2)] },
      ] };
    },
  });

  /* ======================================================================= */
  /** sketch of triangle ABC (cm coordinates, y up) with side and angle labels */
  function sketch(d, w, h, A, B, C, o) {
    // o.dx: empty strip on the left; o.acOut: the label for AC goes outside the triangle
    const T0 = fit([A, B, C], w - (o.dx || 0), h - 3, o.pad || 5), T = (p) => { const q = T0(p); return [q[0] + (o.dx || 0), q[1]]; }, a = T(A), b = T(B), c = T(C);
    d.poly([a, b, c], { fill: FILL });
    lab(d, '**A**', a[0] - 2.5, a[1] + 1.5); lab(d, '**B**', b[0] + 2.5, b[1] + 1.5); lab(d, '**C**', c[0], c[1] - 2.8);
    if (o.AB) lab(d, o.AB, (a[0] + b[0]) / 2, a[1] + 3, { size: 7.5 });
    if (o.AC && o.acOut) { const L = Math.hypot(c[0] - a[0], c[1] - a[1]), nx = (c[1] - a[1]) / L, ny = -(c[0] - a[0]) / L, k = 1.5 + Math.abs(nx) * 4.3 + Math.abs(ny) * 1.4, m = mid(a, c, nx * k, ny * k); lab(d, o.AC, m[0], m[1], { size: 7.5 }); }
    else if (o.AC) { const m = mid(a, c, 6, 0); lab(d, o.AC, m[0], m[1], { size: 7.5 }); }
    if (o.angA) markAngle(d, a, b, c, o.angA === '90°' ? '' : o.angA, { square: o.angA === '90°', r: 4, dist: 8.5 });
    if (o.angB) markAngle(d, b, a, c, o.angB, { r: 4, dist: 8.5 });
  }
  topic('6.07.03', {
    title: 'Constructing triangles (SAS and ASA)',
    notes: [
      '**SAS**: you know two sides and the angle between them. **ASA**: you know two angles and the side between them.',
      'Draw the given side first with a ruler. Label both ends.',
      'Protractor centre on the vertex, 0° along your line: mark the angle.',
      'SAS: measure the second side along the new line. ASA: draw both angles; the lines cross.',
    ],
    example: {
      q: 'Construct triangle ABC with AB = 8 cm, angle A = 40° and angle B = 65°. What should angle C measure?',
      diagram: { h: 22, draw: (d) => sketch(d, 60, 22, [0, 0], [8, 0], [4.94, 2.56], { AB: '8 cm', angA: '40°', angB: '65°', pad: 4 }) },
      steps: ['Draw AB = 8 cm.', 'Draw 40° at A and 65° at B. The lines cross at C.', 'C = 180° − 40° − 65° = 75°'],
      a: 'Angle C = 75°',
    },
    tips: ['Read the scale that starts at 0° on your line: the other scale turns 50° into 130°.', 'Accurate means within 2 mm and 2°.'],
    support: (r) => {
      const c = r.int(5, 8), b = r.pick([2.5, 3, 3.5]), BC = Math.hypot(b, c);
      return {
        q: 'This is a sketch. Construct triangle ABC accurately with AB = ' + c + ' cm, angle A = 90° and AC = ' + n(b) + ' cm. Then measure BC.' + ' Use the working space.', calc: false,
        diagram: { w: 48, h: 30, draw: (d) => sketch(d, 48, 30, [0, 0], [c, 0], [0, b], { AB: c + ' cm', AC: n(b) + ' cm', angA: '90°' }) },
        a: 'BC ≈ ' + cm(BC) + TOL_L,
        w: ['This is SAS: two sides and the angle between them.', 'Draw AB = ' + c + ' cm. Use a protractor to draw a 90° angle at A.', 'Measure ' + n(b) + ' cm along the new line to mark C. Join B to C.', 'BC ≈ ' + cm(BC)],
      };
    },
    core: (r) => {
      if (r.chance(0.5)) {
        // SAS with an angle that is not 90°: two sides and the angle between them, then measure the third side
        let c, A, b, h, BC, n0 = 0;
        do { c = r.int(6, 9); A = r.pick([30, 35, 40, 45, 50, 55, 60, 65, 70]); b = r.pick([3, 3.5, 4, 4.5, 5]); h = b * Math.sin(A * RAD); BC = Math.sqrt(c * c + b * b - 2 * b * c * Math.cos(A * RAD)); } while ((h > 3.4 || h < 1.8 || BC < 3.5 || Math.abs(BC * 10 - Math.round(BC * 10)) > 0.3) && ++n0 < 500);
        return {
          q: 'This is a sketch. Construct triangle ABC accurately with AB = ' + c + ' cm, angle A = ' + A + '° and AC = ' + n(b) + ' cm. Then measure BC.' + ' Use the working space.', calc: false,
          diagram: { w: 56, h: 26, draw: (d) => sketch(d, 56, 26, [0, 0], [c, 0], [b * Math.cos(A * RAD), h], { AB: c + ' cm', AC: n(b) + ' cm', angA: A + '°', dx: 6, acOut: true }) },
          a: 'BC ≈ ' + cm(BC) + TOL_L,
          w: ['This is SAS: two sides and the angle between them.', 'Draw AB = ' + c + ' cm. Use a protractor to draw ' + A + '° at A.', 'Measure ' + n(b) + ' cm along the new line to mark C. Join B to C.', 'BC ≈ ' + cm(BC)],
        };
      }
      let c, A, B, AC, h;
      do { c = r.int(6, 9); A = r.pick([30, 35, 40, 45, 50, 55, 60]); B = r.pick([30, 35, 40, 45, 50, 55, 60, 65, 70]); AC = (c * Math.sin(B * RAD)) / Math.sin((A + B) * RAD); h = AC * Math.sin(A * RAD); } while (h > 3.4 || h < 1.8 || A === B);
      const C = [AC * Math.cos(A * RAD), h];
      return {
        q: 'This is a sketch. Construct triangle ABC accurately with AB = ' + c + ' cm, angle A = ' + A + '° and angle B = ' + B + '°. Measure AC. Work out what angle C should be.' + ' Use the working space.', calc: false,
        diagram: { w: 50, h: 26, draw: (d) => sketch(d, 50, 26, [0, 0], [c, 0], C, { AB: c + ' cm', angA: A + '°', angB: B + '°' }) },
        a: 'AC ≈ ' + cm(AC) + TOL_L + '; angle C = ' + (180 - A - B) + '°',
        w: ['This is ASA. Draw AB = ' + c + ' cm.', 'Draw ' + A + '° at A and ' + B + '° at B. The lines cross at C.', 'AC ≈ ' + cm(AC), 'Angle C = 180° − ' + A + '° − ' + B + '° = ' + (180 - A - B) + '°'],
      };
    },
    extend: (r) => {
      let c, A, AC, h;
      do { c = r.int(6, 9); A = r.pick([30, 35, 40, 45]); AC = c / 2 / Math.cos(A * RAD); h = AC * Math.sin(A * RAD); } while (h > 3.4 || h < 1.8);
      return {
        q: 'Construct triangle ABC with AB = ' + c + ' cm, angle A = ' + A + '° and angle B = ' + A + '°. Measure AC and BC. What type of triangle is ABC? Explain why. Work out angle C without measuring.' + ' Use the working space.', calc: false,
        a: 'AC = BC ≈ ' + cm(AC) + TOL_L + '; ' + (A === 45 ? 'right-angled isosceles' : 'isosceles') + ', because two angles are equal so two sides are equal' + (A === 45 ? ' and angle C is a right angle' : '') + '; angle C = ' + (180 - 2 * A) + '°',
        w: ['ASA: draw AB = ' + c + ' cm, then ' + A + '° at A and at B. The lines cross at C.', 'AC ≈ ' + cm(AC) + ' and BC ≈ ' + cm(AC) + ': they are equal.', 'Two equal angles and two equal sides: isosceles.', 'Angle C = 180° − ' + A + '° − ' + A + '° = ' + (180 - 2 * A) + '°' + (A === 45 ? ', so it is also right-angled.' : '')],
      };
    },
  });

  /* ======================================================================= */
  function smallTri(r) {
    for (;;) {
      const c = r.int(6, 9), b = r.int(3, c - 1), a = r.int(3, c);
      if (a + b <= c + 1 || a === b || a === c) continue;
      const t = sss(a, b, c);
      if (t.h < 1.8 || t.h > 3.3 || Math.min(t.A, t.B, t.C) < 25) continue;
      return Object.assign({ a, b, c }, t);
    }
  }
  topic('6.07.04', {
    title: 'Constructing triangles (SSS)',
    notes: [
      '**SSS**: you know all three sides. You need a ruler and compasses.',
      'Draw the longest side as the base. Label both ends.',
      'Set the compasses to the second length and draw an arc from one end. Set them to the third length and draw an arc from the other end.',
      'Where the arcs cross is the third vertex. Join it to both ends. Leave your arcs showing.',
    ],
    example: {
      q: 'Construct triangle ABC with AB = 6 cm, AC = 5 cm and BC = 4 cm.',
      diagram: { h: 24, draw: (d) => {
        const T = fit([[0, 0], [6, 0], [3.75, 3.31]], 56, 24, 6), a = T([0, 0]), b = T([6, 0]), c = T([3.75, 3.31]), s = (b[0] - a[0]) / 6;
        d.poly([a, b, c], { fill: FILL });
        const ta = Math.atan2(a[1] - c[1], c[0] - a[0]) / RAD, tb = Math.atan2(b[1] - c[1], c[0] - b[0]) / RAD;
        d.arc(a[0], a[1], 5 * s, ta - 12, ta + 12); d.arc(b[0], b[1], 4 * s, tb - 14, tb + 14);
        lab(d, '**A**', a[0] - 2.5, a[1] + 1); lab(d, '**B**', b[0] + 2.5, b[1] + 1); lab(d, '**C**', c[0] + 4.5, c[1] + 1);
      } },
      steps: ['Draw AB = 6 cm.', 'Compasses at 5 cm: draw an arc from A.', 'Compasses at 4 cm: draw an arc from B.', 'The arcs cross at C. Join AC and BC.'],
      a: 'Triangle ABC with the arcs showing',
    },
    tips: ['Check the compass width against your ruler before every arc, and make the arcs long enough to cross.', 'The two shorter sides must add up to more than the longest side, or the arcs will never meet.'],
    support: (r) => {
      if (r.chance(0.6)) {
        // isosceles: base AB and two equal sides (heights 1.8 to 3.2 cm so it fits the working space)
        const [c, e] = r.pick([[4, 3], [4, 3.5], [5, 3.5], [5, 4], [6, 3.5], [6, 4], [7, 4], [7, 4.5]]), C = (2 * Math.asin(c / 2 / e)) / RAD;
        return {
          q: 'Construct an isosceles triangle ABC with AB = ' + c + ' cm, AC = ' + n(e) + ' cm and BC = ' + n(e) + ' cm. Then measure angle C.' + SPACE, calc: false,
          a: 'Angle C ≈ ' + dg(C) + TOL_A,
          w: ['Draw AB = ' + c + ' cm.', 'Compasses at ' + n(e) + ' cm: draw an arc from A and an arc from B. They cross at C.', 'Join AC and BC.', 'Angle C ≈ ' + dg(C)],
        };
      }
      const s = r.pick([2.5, 3, 3.5, 4]);
      return {
        q: 'Construct an equilateral triangle with sides of ' + n(s) + ' cm. Then measure one of its angles.' + SPACE, calc: false,
        a: 'Each angle ≈ 60°' + TOL_A,
        w: ['Draw a line ' + n(s) + ' cm long.', 'Compasses at ' + n(s) + ' cm: draw an arc from each end. They cross at the third vertex.', 'Join up the triangle.', 'Every angle in an equilateral triangle is 60°.'],
      };
    },
    core: (r) => {
      const t = smallTri(r), big = Math.max(t.A, t.B, t.C), which = big === t.A ? 'A' : big === t.B ? 'B' : 'C';
      return {
        q: 'Construct triangle ABC with AB = ' + t.c + ' cm, AC = ' + t.b + ' cm and BC = ' + t.a + ' cm. Measure angle ' + which + ', the largest angle.' + SPACE, calc: false,
        a: 'Angle ' + which + ' ≈ ' + dg(big) + TOL_A,
        w: ['Draw AB = ' + t.c + ' cm.', 'Compasses at ' + t.b + ' cm: arc from A. Compasses at ' + t.a + ' cm: arc from B.', 'C is where the arcs cross. Join AC and BC.', 'Angle ' + which + ' ≈ ' + dg(big) + ' (the angles are about ' + dg(t.A) + ', ' + dg(t.B) + ' and ' + dg(t.C) + ')'],
      };
    },
    extend: (r) => {
      let c, s, h; do { c = r.int(5, 8); s = r.int(4, 7); h = Math.sqrt(Math.max(0, s * s - (c / 2) ** 2)); } while (h < 1.8 || h > 3.3);
      const A = Math.round(Math.acos(c / 2 / s) / RAD);
      const [p, q] = [r.int(2, 4), r.int(3, 5)], big = p + q + r.int(1, 4);
      return {
        q: '(a) Construct triangle ABC with AB = ' + c + ' cm, AC = ' + s + ' cm and BC = ' + s + ' cm. Measure angles A and B. Use them to work out angle C.\n(b) Explain why sides of ' + p + ' cm, ' + q + ' cm and ' + big + ' cm cannot make a triangle.' + SPACE, calc: false,
        a: '(a) A = B ≈ ' + A + '°' + TOL_A + '; C ≈ ' + (180 - 2 * A) + '°  (b) ' + p + ' + ' + q + ' = ' + (p + q) + ', which is less than ' + big + ', so the arcs never meet',
        w: ['(a) Draw AB = ' + c + ' cm, then arcs of ' + s + ' cm from A and from B.', 'The triangle is isosceles, so angles A and B are equal: about ' + A + '° each.', 'C ≈ 180° − ' + A + '° − ' + A + '° = ' + (180 - 2 * A) + '°', '(b) The two shorter sides must add up to more than the longest side.'],
      };
    },
  });
})();
