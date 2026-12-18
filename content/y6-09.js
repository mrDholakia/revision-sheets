/* Year 6 · Unit 6.09 Angle Rules and Angles in Parallel Lines */
(function () {
  const { topic, fmt: F } = RS;
  const n = F.n, D = (v) => n(v) + '°';
  const FILL = [226, 235, 250];
  const lab = (d, s, x, y, o = {}) => d.text(s, x, y, Object.assign({ size: 8 }, o));
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const rad = (a) => (a * Math.PI) / 180;
  const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'J', 'K', 'L', 'M', 'P', 'Q', 'R', 'S', 'T', 'X', 'Y', 'Z'];

  /* ---------- drawing helpers (screen mm, y down; angles in degrees, 0 = east, anticlockwise) ---------- */
  const dir = (P, Q) => (Math.atan2(-(Q[1] - P[1]), Q[0] - P[0]) * 180) / Math.PI;
  const at = (P, a, r) => [P[0] + r * Math.cos(rad(a)), P[1] - r * Math.sin(rad(a))];
  /** Mark the angle at V from direction a0 sweeping anticlockwise by sw degrees, with a label. */
  function mark(d, V, a0, sw, text, o = {}) {
    if (Math.abs(sw - 90) < 0.01 && o.square) d.rightAngle(V[0], V[1], a0, a0 + 90, 2.2);
    else d.arc(V[0], V[1], o.r || 3, a0, a0 + sw);
    if (text) { const dist = o.dist || clamp(3.6 / Math.sin(rad(Math.min(sw, 150) / 2)), 5.5, 11); const p = at(V, a0 + sw / 2, dist); lab(d, text, p[0], p[1], { size: o.size || 7.5 }); }
  }
  /** Mark the smaller angle PVQ. */
  function markAngle(d, V, P, Q, text, o = {}) {
    let a = dir(V, P), b = dir(V, Q), sw = (((b - a) % 360) + 360) % 360;
    if (sw > 180) { [a, b] = [b, a]; sw = 360 - sw; }
    mark(d, V, a, sw, text, o);
  }
  /** Fit points (maths coords, y up) into a w × h box. */
  function fit(pts, w, h, pad = 3) {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const s = Math.min((w - 2 * pad) / (x1 - x0 || 1), (h - 2 * pad) / (y1 - y0 || 1));
    const ox = (w - (x1 - x0) * s) / 2, oy = (h - (y1 - y0) * s) / 2;
    return (p) => [ox + (p[0] - x0) * s, oy + (y1 - p[1]) * s];
  }
  /** Polygon with vertex letters outside. */
  function shape(d, P, letters) {
    d.poly(P, { fill: FILL });
    const cx = P.reduce((a, p) => a + p[0], 0) / P.length, cy = P.reduce((a, p) => a + p[1], 0) / P.length;
    P.forEach((p, i) => { if (!letters[i]) return; const dx = p[0] - cx, dy = p[1] - cy, L = Math.hypot(dx, dy) || 1; lab(d, '**' + letters[i] + '**', p[0] + (3 * dx) / L, p[1] + (3 * dy) / L); });
  }
  /** Small tick mark across the middle of side PQ (k ticks). */
  function tick(d, P, Q, k = 1) {
    const m = [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2], L = Math.hypot(Q[0] - P[0], Q[1] - P[1]), u = [(Q[0] - P[0]) / L, (Q[1] - P[1]) / L], v = [-u[1], u[0]];
    for (let i = 0; i < k; i++) { const o = (i - (k - 1) / 2) * 1.2, c = [m[0] + u[0] * o, m[1] + u[1] * o]; d.line(c[0] - v[0] * 1.4, c[1] - v[1] * 1.4, c[0] + v[0] * 1.4, c[1] + v[1] * 1.4, { w: 0.3 }); }
  }
  /** Arrow head(s) on a horizontal line at (x, y) to show it is parallel. */
  const arrow = (d, x, y, k = 1) => { for (let i = 0; i < k; i++) { const xx = x + i * 1.6; d.line(xx - 1.5, y - 1.2, xx, y, { w: 0.3 }); d.line(xx - 1.5, y + 1.2, xx, y, { w: 0.3 }); } };
  /** Two lines cut by a transversal at acute drawing angle th. Labels: { 'T-UR': text, 'B-LL': text, ... }. */
  function parallel(d, w, h, th, labels, o = {}) {
    const mg = o.m || 9, y1 = mg, y2 = h - mg, mid = w / 2, dx = (y2 - y1) / Math.tan(rad(th)); // o.m: space above and below the parallel lines
    const T = [mid + dx / 2, y1], B = [mid - dx / 2, y2];
    d.line(2, y1, w - 2, y1); d.line(2, y2, w - 2, y2);
    if (o.arrows !== false) { arrow(d, 9.5, y1); arrow(d, 9.5, y2); }
    const e = (mg - 2) / Math.sin(rad(th));
    const P1 = at(B, 180 + th, e), P2 = at(T, th, e);
    d.line(P1[0], P1[1], P2[0], P2[1]);
    const span = { UR: [0, th], UL: [th, 180 - th], LL: [180, th], LR: [180 + th, 180 - th] };
    for (const [key, text] of Object.entries(labels)) {
      const [pt, q] = key.split('-'), V = pt === 'T' ? T : B, [a0, sw] = span[q];
      mark(d, V, a0, sw, text, { r: 2.6 });
    }
  }
  /** Two straight lines crossing. */
  function crossing(d, w, h, th, labels) {
    const V = [w / 2, h / 2];
    d.line(3, V[1], w - 3, V[1]);
    const e = (h / 2 - 2) / Math.sin(rad(th)), P1 = at(V, th, e), P2 = at(V, 180 + th, e);
    d.line(P1[0], P1[1], P2[0], P2[1]);
    const span = { UR: [0, th], UL: [th, 180 - th], LL: [180, th], LR: [180 + th, 180 - th] };
    for (const [q, text] of Object.entries(labels)) mark(d, V, span[q][0], span[q][1], text, { r: 2.8 });
  }
  /** Rays from a point; angles (degrees, adding to 360) drawn in proportion, labelled in order. */
  function rays(d, w, h, angs, labels, start) {
    const V = [w / 2, h / 2], R = Math.min(w, h) / 2 - 1.5;
    let a = start;
    angs.forEach((g, i) => { const P = at(V, a, R); d.line(V[0], V[1], P[0], P[1]); mark(d, V, a, g, labels[i], { r: i % 2 ? 3.8 : 2.6, dist: g < 60 ? 9 : 7.5 }); a += g; });
    d.circle(V[0], V[1], 0.5, { fill: [20, 24, 33] });
  }
  /** Rays above a straight line; angles add to 180, labelled left to right. */
  function onLine(d, w, h, angs, labels) {
    const V = [w / 2, h - 5], R = Math.min(w / 2, h) - 6;
    d.line(2, V[1], w - 2, V[1]);
    let a = 0;
    angs.forEach((g, i) => { if (a > 0) { const P = at(V, a, R); d.line(V[0], V[1], P[0], P[1]); } mark(d, V, a, g, labels[i], { r: 3, dist: g < 50 ? 10 : 7.5 }); a += g; });
  }

  /* ---------- values for the parallel-lines diagrams ---------- */
  const QV = { UR: 0, LL: 0, UL: 1, LR: 1 }; // 0: the acute angle th, 1: 180 − th
  const val = (q, th) => (QV[q] ? 180 - th : th);
  const OPP = { UR: 'LL', LL: 'UR', UL: 'LR', LR: 'UL' };
  const REL = {
    alternate: { name: 'alternate', reason: 'alternate angles are equal', from: ['LL', 'LR'], to: (q) => ({ LL: 'UR', LR: 'UL' }[q]) },
    cointerior: { name: 'co-interior', reason: 'co-interior angles add up to 180°', from: ['LL', 'LR'], to: (q) => ({ LL: 'UL', LR: 'UR' }[q]) },
    corresponding: { name: 'corresponding', reason: 'corresponding angles are equal', from: ['UR', 'UL', 'LL', 'LR'], to: (q) => q },
  };
  /** reason for an angle at the same point as a known angle */
  const samePoint = (q1, q2) => (OPP[q1] === q2 ? 'vertically opposite angles are equal' : 'angles on a straight line add up to 180°');
  /** one-step reason linking the top angle at gq to the bottom angle at bq, or '' if there is none */
  const direct = (gq, bq) => (['corresponding', 'alternate', 'cointerior'].map((k) => REL[k]).find((R) => R.from.includes(gq) && R.to(gq) === bq) || {}).reason || '';

  /** Support: identify which lettered angle at the bottom crossing is related to the given one. */
  function relSupport(r, key) {
    const R = REL[key], th = r.int(40, 75), gq = r.pick(R.from), tq = R.to(gq), g = val(gq, th);
    const lets = r.shuffle(['p', 'q', 'r', 's']), qs = ['UL', 'UR', 'LL', 'LR'], at4 = {};
    qs.forEach((q, i) => { at4[q] = lets[i]; });
    const labels = { ['T-' + gq]: D(g) }; qs.forEach((q) => { labels['B-' + q] = at4[q]; });
    const ans = key === 'cointerior' ? 180 - g : g;
    return {
      q: 'The diagram shows two parallel lines. Not drawn accurately.', calc: false,
      diagram: { w: 60, h: 38, draw: (d) => parallel(d, 60, 38, clamp(th, 50, 68), labels) },
      parts: [
        { q: 'Which angle, p, q, r or s, is ' + R.name + ' to the ' + D(g) + ' angle?', a: at4[tq], w: [key === 'alternate' ? 'Alternate angles are inside the parallel lines, on opposite sides of the crossing line (Z shape).' : key === 'cointerior' ? 'Co-interior angles are inside the parallel lines, on the same side of the crossing line (C shape).' : 'Corresponding angles are in the same position at each crossing (F shape).'] },
        { q: 'Work out the size of the angle you chose in (a). Give a reason.', a: at4[tq] + ' = ' + D(ans) + ' (' + R.reason + ')', w: key === 'cointerior' ? ['180° − ' + D(g) + ' = ' + D(ans)] : [] },
      ],
    };
  }
  /** Core: find x (related angle) and y (same point as x). */
  function relCore(r, key) {
    const R = REL[key], th = r.int(40, 75), gq = r.pick(R.from), xq = R.to(gq);
    const yq = r.pick(['UR', 'UL', 'LL', 'LR'].filter((q) => q !== xq));
    const g = val(gq, th), x = key === 'cointerior' ? 180 - g : g, y = OPP[xq] === yq ? x : 180 - x;
    const yr = samePoint(xq, yq), yd = direct(gq, yq);
    return {
      q: 'The diagram shows two parallel lines. Not drawn accurately.', calc: false,
      diagram: { w: 60, h: 36, draw: (d) => parallel(d, 60, 36, clamp(th, 48, 70), { ['T-' + gq]: D(g), ['B-' + xq]: 'x', ['B-' + yq]: 'y' }) },
      parts: [
        { q: 'Find angle x. Give a reason.', a: 'x = ' + D(x) + ' (' + R.reason + ')', w: key === 'cointerior' ? ['180° − ' + D(g) + ' = ' + D(x)] : ['x is ' + R.name + ' to the ' + D(g) + ' angle.'] },
        { q: 'Find angle y. Give a reason.', a: 'y = ' + D(y) + ' (' + yr + (yd ? '; or ' + yd + ', using the ' + D(g) + ' angle' : '') + ')', w: yr[0] === 'a' ? ['180° − ' + D(x) + ' = ' + D(y)] : [] },
      ],
    };
  }

  /* ======================================================================= */
  topic('6.09.01', {
    title: 'Angles at a point, on a line and vertically opposite',
    notes: [
      'Angles on a **straight line** add up to **180°**.',
      'Angles **around a point** add up to **360°**.',
      'When two straight lines cross, the **vertically opposite** angles are equal (an X shape).',
      'To find a missing angle, add the angles you know and take the total away from 180° or 360°.',
    ],
    example: {
      q: 'Find angle x.',
      diagram: { h: 24, draw: (d) => rays(d, 40, 24, [120, 95, 145], ['120°', '95°', 'x'], 70) },
      steps: ['Angles around a point add up to 360°.', '120° + 95° = 215°', 'x = 360° − 215° = 145°'],
      a: 'x = 145°',
    },
    tips: ['Check which rule you need: a straight line (180°) or a full turn (360°).', 'Diagrams are often not drawn accurately, so calculate. Do not measure.'],
    support: (r) => {
      const th = r.int(40, 75), q0 = r.pick(['UR', 'UL', 'LL', 'LR']); // the range the diagram draws to size
      const adj = r.pick({ UR: ['UL', 'LR'], LL: ['UL', 'LR'], UL: ['UR', 'LL'], LR: ['UR', 'LL'] }[q0]);
      const g = val(q0, th);
      return {
        q: 'Two straight lines cross. Not drawn accurately.', calc: false,
        diagram: { w: 50, h: 34, draw: (d) => crossing(d, 50, 34, clamp(th, 40, 75), { [q0]: D(g), [OPP[q0]]: 'x', [adj]: 'y' }) },
        parts: [
          { q: 'Find angle x. Give a reason.', a: 'x = ' + D(g) + ' (vertically opposite angles are equal)' },
          { q: 'Find angle y. Give a reason.', a: 'y = ' + D(180 - g) + ' (angles on a straight line add up to 180°)', w: ['180° − ' + D(g) + ' = ' + D(180 - g)] },
        ],
      };
    },
    core: (r) => {
      let a; do { a = [r.int(50, 120), r.int(50, 120), r.int(50, 120)]; } while (360 - a[0] - a[1] - a[2] < 45 || 360 - a[0] - a[1] - a[2] > 130);
      const x = 360 - a[0] - a[1] - a[2];
      let p, q; do { p = r.int(30, 80); q = r.int(30, 80); } while (180 - p - q < 25);
      const y = 180 - p - q;
      return { calc: false,
        diagram: { w: 44, h: 36, draw: (d) => rays(d, 44, 36, [a[0], a[1], x, a[2]], [D(a[0]), D(a[1]), 'x', D(a[2])], r.int(0, 60)) },
        q: 'Not drawn accurately.',
        parts: [
          { q: 'Find angle x in the diagram. Give a reason.', a: 'x = ' + D(x) + ' (angles around a point add up to 360°)', w: [a.map(D).join(' + ') + ' = ' + D(360 - x), '360° − ' + D(360 - x) + ' = ' + D(x)] },
          { q: 'Three angles on a straight line are ' + D(p) + ', ' + D(q) + ' and y. Find y.', a: 'y = ' + D(y), w: [D(p) + ' + ' + D(q) + ' = ' + D(p + q), '180° − ' + D(p + q) + ' = ' + D(y)] },
        ],
      };
    },
    extend: (r) => {
      // x + g1 is kept at least 20° away from 180°, so the rays are visibly bent and do not look like two straight crossing lines
      let x, g1, g2; do { x = r.int(40, 100); g1 = r.int(45, 130); g2 = 360 - 2 * x - g1; } while (g2 < 45 || g2 > 150 || g1 === x || g2 === x || Math.abs(x + g1 - 180) < 20);
      const k = r.pick([2, 3, 4, 5, 8]), s = 180 / (k + 1);
      return { calc: false,
        diagram: { w: 44, h: 36, draw: (d) => rays(d, 44, 36, [x, g1, x, g2], ['x', D(g1), 'x', D(g2)], r.int(0, 60)) },
        q: 'Not drawn accurately.',
        parts: [
          { q: 'The two angles marked x are equal. Work out x.', a: 'x = ' + D(x), w: ['Angles around a point add up to 360°.', '360° − ' + D(g1) + ' − ' + D(g2) + ' = ' + D(2 * x), D(2 * x) + ' ÷ 2 = ' + D(x)] },
          { q: 'Two straight lines cross. One angle is ' + k + ' times the size of the angle next to it. Find all four angles.', a: D(s) + ', ' + D(k * s) + ', ' + D(s) + ', ' + D(k * s), w: ['Angles next to each other are on a straight line: 1 part + ' + k + ' parts = 180°', '180° ÷ ' + (k + 1) + ' = ' + D(s) + ', and ' + k + ' × ' + D(s) + ' = ' + D(k * s), 'Vertically opposite angles are equal, so the angles are ' + D(s) + ', ' + D(k * s) + ', ' + D(s) + ', ' + D(k * s)] },
        ],
      };
    },
  });

  /* ======================================================================= */
  const TRI = [[0, 0], [6, 0], [2.2, 3.6]];
  const QUAD = [[0, 0], [6.4, 0], [5.6, 3.8], [0.8, 3.4]];
  topic('6.09.02', {
    title: 'Labelling angles',
    notes: [
      'Points (vertices) are labelled with **capital letters**.',
      'Name an angle with **three letters**. The **middle letter is the vertex**, where the angle is.',
      '∠ABC is the angle at B, between the arms BA and BC. ∠CBA is the same angle.',
      'Draw an arc at the vertex to show which angle you mean. Small letters such as x and y stand for unknown angles.',
    ],
    example: {
      q: 'Name angle x using three letters.',
      diagram: { h: 22, draw: (d) => { const T = fit(TRI, 50, 22, 4), P = TRI.map(T); shape(d, P, ['P', 'Q', 'R']); markAngle(d, P[1], P[0], P[2], 'x', { r: 3.5, dist: 7.5 }); } },
      steps: ['The angle is at Q, so Q goes in the middle.', 'Its arms go to P and to R.'],
      a: '∠PQR (or ∠RQP)',
    },
    tips: ['The vertex is **always** the middle letter: angle PQR is at Q, not at P.', 'Use three letters when more than one angle meets at a point, so it is clear which one you mean.'],
    support: (r) => {
      const L = r.shuffle(LETTERS).slice(0, 3), [i, j] = r.shuffle([0, 1, 2]).slice(0, 2);
      const nm = (k) => { const o = [0, 1, 2].filter((m) => m !== k); return [L[o[0]] + L[k] + L[o[1]], L[o[1]] + L[k] + L[o[0]]]; };
      const [a1, a2] = nm(i), [b1, b2] = nm(j);
      return {
        q: 'Look at the triangle.', calc: false,
        diagram: { w: 50, h: 34, draw: (d) => { const T = fit(TRI, 50, 34, 5), P = TRI.map(T); shape(d, P, L); const o = (k) => [0, 1, 2].filter((m) => m !== k); markAngle(d, P[i], P[o(i)[0]], P[o(i)[1]], 'x', { r: 3.5, dist: 7.5 }); markAngle(d, P[j], P[o(j)[0]], P[o(j)[1]], 'y', { r: 3.5, dist: 7.5 }); } },
        parts: [
          { q: 'Name angle x using three letters.', a: '∠' + a1 + ' (or ∠' + a2 + ')', w: ['The vertex ' + L[i] + ' goes in the middle.'] },
          { q: 'Name angle y using three letters.', a: '∠' + b1 + ' (or ∠' + b2 + ')', w: ['The vertex ' + L[j] + ' goes in the middle.'] },
        ],
      };
    },
    core: (r) => {
      const [A, B, C, Dd] = r.shuffle(LETTERS).slice(0, 4);
      let p, q; do { p = r.int(30, 70); q = r.int(55, 110); } while (180 - p - q < 25);
      return {
        q: 'The diagram shows a quadrilateral ' + A + B + C + Dd + ' with the diagonal ' + A + C + '. Not drawn accurately.', calc: false,
        diagram: { w: 54, h: 36, draw: (d) => { const T = fit(QUAD, 54, 36, 5), P = QUAD.map(T); shape(d, P, [A, B, C, Dd]); d.line(P[0][0], P[0][1], P[2][0], P[2][1]); markAngle(d, P[0], P[1], P[2], 'x', { r: 5, dist: 9 }); } },
        parts: [
          { q: 'Name angle x using three letters.', a: '∠' + B + A + C + ' (or ∠' + C + A + B + ')', w: ['The angle is at ' + A + ', between ' + A + B + ' and ' + A + C + '.', 'Just "angle ' + A + '" is not clear: there are two angles at ' + A + '.'] },
          { q: 'x = ' + D(p) + ' and ∠' + A + B + C + ' = ' + D(q) + '. Work out ∠' + A + C + B + '.', a: '∠' + A + C + B + ' = ' + D(180 - p - q), w: ['∠' + B + A + C + ', ∠' + A + B + C + ' and ∠' + A + C + B + ' are the angles of triangle ' + A + B + C + '.', '180° − ' + D(p) + ' − ' + D(q) + ' = ' + D(180 - p - q)] },
        ],
      };
    },
    extend: (r) => {
      const [A, B, C, Dd, E] = r.shuffle(LETTERS).slice(0, 5);
      let p, q; do { p = r.int(35, 80); q = r.int(30, 70); } while (180 - p - q < 30);
      const z = 180 - p - q;
      return {
        q: A + ', ' + B + ' and ' + C + ' lie on a straight line. Not drawn accurately.', calc: false,
        diagram: { w: 56, h: 30, draw: (d) => {
          const V = [28, 25], R = 21;
          d.line(3, V[1], 53, V[1]);
          const pd = at(V, 180 - p, R), pe = at(V, z, R);
          d.line(V[0], V[1], pd[0], pd[1]); d.line(V[0], V[1], pe[0], pe[1]);
          lab(d, '**' + A + '**', 3, 28); lab(d, '**' + C + '**', 53, 28); lab(d, '**' + B + '**', V[0], 28.5);
          const ld = at(V, 180 - p, R + 2.5), le = at(V, z, R + 2.5);
          lab(d, '**' + Dd + '**', ld[0], ld[1]); lab(d, '**' + E + '**', le[0], le[1]);
        } },
        parts: [
          { q: '∠' + A + B + Dd + ' = ' + D(p) + ' and ∠' + Dd + B + E + ' = ' + D(q) + '. Work out ∠' + E + B + C + '.', a: '∠' + E + B + C + ' = ' + D(z), w: ['Angles on a straight line add up to 180°.', '180° − ' + D(p) + ' − ' + D(q) + ' = ' + D(z)] },
          { q: 'Explain why "angle ' + B + '" is not a good name for an angle in this diagram.', a: 'Several angles meet at ' + B + ' (e.g. ∠' + A + B + Dd + ', ∠' + Dd + B + E + ', ∠' + E + B + C + ', ∠' + A + B + E + '), so you need three letters to say which one.' },
        ],
      };
    },
  });

  /* ======================================================================= */
  const PAR_NOTES = 'A **transversal** is a line that crosses two parallel lines. Arrows on lines show they are parallel.';
  topic('6.09.03a', {
    title: 'Alternate angles',
    notes: [
      PAR_NOTES,
      '**Alternate angles** are **inside** the parallel lines, on **opposite sides** of the transversal.',
      'They make a **Z shape** (sometimes back to front).',
      'Alternate angles are **equal**. Reason: "alternate angles are equal".',
    ],
    example: {
      q: 'Find angle x. Give a reason.',
      diagram: { h: 28, draw: (d) => parallel(d, 64, 28, 58, { 'T-LL': '65°', 'B-UR': 'x' }) },
      steps: ['The 65° angle and x are inside the parallel lines, on opposite sides of the transversal: a Z shape.', 'So they are alternate angles, which are equal.'],
      a: 'x = 65° (alternate angles are equal)',
    },
    tips: ['Write the reason in words: "alternate angles are equal", not "Z angles".', 'Alternate angles are both **inside** the parallel lines.'],
    support: (r) => relSupport(r, 'alternate'),
    core: (r) => relCore(r, 'alternate'),
    extend: (r) => {
      const th = r.int(40, 75), gq = r.pick(['UR', 'UL']), yq = r.pick(['LL', 'LR']), xq = { LL: 'UR', LR: 'UL' }[yq];
      const g = val(gq, th), y = val(yq, th);
      return {
        q: 'The diagram shows two parallel lines. Not drawn accurately.', calc: false,
        diagram: { w: 60, h: 36, draw: (d) => parallel(d, 60, 36, clamp(th, 48, 70), { ['T-' + gq]: D(g), ['T-' + yq]: 'y', ['B-' + xq]: 'x' }) },
        parts: [
          { q: 'Find angle y. Give a reason.', a: 'y = ' + D(y) + ' (' + samePoint(gq, yq) + ')', w: OPP[gq] === yq ? [] : ['180° − ' + D(g) + ' = ' + D(y)] },
          { q: 'Find angle x. Give a reason.', a: 'x = ' + D(y) + ' (alternate angles are equal)', w: ['x and y are inside the parallel lines, on opposite sides of the transversal.'] },
        ],
      };
    },
  });

  topic('6.09.03b', {
    title: 'Co-interior (allied) angles',
    notes: [
      PAR_NOTES,
      '**Co-interior** angles (also called **allied** or interior angles) are **inside** the parallel lines, on the **same side** of the transversal.',
      'They make a **C or U shape**.',
      'Co-interior angles **add up to 180°**. They are not equal, unless both are 90°.',
    ],
    example: {
      q: 'Find angle x. Give a reason.',
      diagram: { h: 28, draw: (d) => parallel(d, 64, 28, 58, { 'T-LL': '65°', 'B-UL': 'x' }, { m: 6 }) }, // lines further apart, so the two labels do not overlap
      steps: ['The 65° angle and x are inside the parallel lines, on the same side: a C shape.', 'Co-interior angles add up to 180°.', 'x = 180° − 65° = 115°'],
      a: 'x = 115° (co-interior angles add up to 180°)',
    },
    tips: ['Co-interior angles are **not** equal: one is acute and one is obtuse (unless both are 90°).', 'Check your answer: the two angles should add up to 180°.'],
    support: (r) => relSupport(r, 'cointerior'),
    core: (r) => relCore(r, 'cointerior'),
    extend: (r) => {
      let dA, cA; do { dA = r.int(55, 80); cA = r.int(55, 80); } while (dA === cA);
      const [P, Q, Rr, S] = ['A', 'B', 'C', 'D'];
      return {
        q: 'ABCD is a trapezium. AB is parallel to DC. Not drawn accurately.', calc: false,
        diagram: { w: 58, h: 32, draw: (d) => {
          const Dp = [5, 27], Cp = [53, 27], hh = 19, a = clamp(dA, 58, 78), c = clamp(cA, 58, 78);
          const Ap = [Dp[0] + hh / Math.tan(rad(a)), Dp[1] - hh], Bp = [Cp[0] - hh / Math.tan(rad(c)), Cp[1] - hh];
          d.poly([Ap, Bp, Cp, Dp], { fill: FILL });
          arrow(d, (Ap[0] + Bp[0]) / 2 + 1, Ap[1]); arrow(d, 30, Dp[1]);
          markAngle(d, Dp, Cp, Ap, D(dA), { r: 3, dist: 8 }); markAngle(d, Cp, Dp, Bp, D(cA), { r: 3, dist: 8 });
          markAngle(d, Ap, Dp, Bp, 'x', { r: 3, dist: 6.5 }); markAngle(d, Bp, Ap, Cp, 'y', { r: 3, dist: 6.5 });
          lab(d, '**' + P + '**', Ap[0] - 2, Ap[1] - 2.5); lab(d, '**' + Q + '**', Bp[0] + 2, Bp[1] - 2.5); lab(d, '**' + Rr + '**', Cp[0] + 2.5, Cp[1] + 1.5); lab(d, '**' + S + '**', Dp[0] - 2.5, Dp[1] + 1.5);
        } },
        parts: [
          { q: 'Work out angles x and y. Give a reason.', a: 'x = ' + D(180 - dA) + ', y = ' + D(180 - cA) + ' (co-interior angles add up to 180°)', w: ['x and the ' + D(dA) + ' angle are between the parallel lines, on the same side of AD.', 'x = 180° − ' + D(dA) + ' = ' + D(180 - dA), 'y = 180° − ' + D(cA) + ' = ' + D(180 - cA)] },
          { q: 'Show that the four angles of the trapezium add up to 360°.', a: D(180 - dA) + ' + ' + D(180 - cA) + ' + ' + D(cA) + ' + ' + D(dA) + ' = 360°', w: ['Each pair of co-interior angles adds up to 180°, and 180° + 180° = 360°.'] },
        ],
      };
    },
  });

  topic('6.09.03c', {
    title: 'Corresponding angles',
    notes: [
      PAR_NOTES,
      '**Corresponding angles** are in the **same position** at each place where the transversal crosses.',
      'They make an **F shape** (it can be back to front or upside down).',
      'Corresponding angles are **equal**. Reason: "corresponding angles are equal".',
    ],
    example: {
      q: 'Find angle x. Give a reason.',
      diagram: { h: 28, draw: (d) => parallel(d, 64, 28, 58, { 'T-UR': '65°', 'B-UR': 'x' }) },
      steps: ['Both angles are above their line, on the right of the transversal: the same position.', 'So they are corresponding angles, which are equal.'],
      a: 'x = 65° (corresponding angles are equal)',
    },
    tips: ['Corresponding angles are on the **same side** of the transversal. Alternate angles are on **opposite** sides.', 'Only use these rules when the lines are parallel (look for the arrows).'],
    support: (r) => relSupport(r, 'corresponding'),
    core: (r) => relCore(r, 'corresponding'),
    extend: (r) => {
      const th = r.int(40, 75), gq = r.pick(['UR', 'UL', 'LL', 'LR']);
      const xq = r.pick(['UR', 'UL', 'LL', 'LR'].filter((q) => q !== gq && q !== OPP[gq]));
      const g = val(gq, th), x = 180 - g;
      const p = r.int(55, 80), same = r.chance(0.5), q = same ? p : p + r.pick([-3, -2, 2, 3, 4]);
      return {
        q: 'The diagram shows two parallel lines. Not drawn accurately.', calc: false,
        diagram: { w: 56, h: 34, draw: (d) => parallel(d, 56, 34, clamp(th, 48, 70), { ['T-' + gq]: D(g), ['B-' + xq]: 'x' }) },
        parts: [
          { q: 'Find angle x. Give reasons.', a: 'x = ' + D(x) + ' (corresponding angles are equal, then angles on a straight line add up to 180°' + (direct(gq, xq) ? '; or ' + direct(gq, xq) : '') + ')', w: ['The angle corresponding to ' + D(g) + ' at the bottom crossing is also ' + D(g) + ' (corresponding angles are equal).', 'x is on a straight line with it: 180° − ' + D(g) + ' = ' + D(x) + ' (angles on a straight line add up to 180°)'] },
          { q: 'Two other lines are cut by a transversal. Corresponding angles are ' + D(p) + ' and ' + D(q) + '. Are these lines parallel? Explain.', a: same ? 'Yes: the corresponding angles are equal, so the lines are parallel.' : 'No: corresponding angles on parallel lines are equal, but ' + D(p) + ' ≠ ' + D(q) + '.' },
        ],
      };
    },
  });

  /* ======================================================================= */
  /** isosceles triangle (apex at top), equal sides ticked; labels for apex, left base, right base; o.ext extends the base to the right */
  function isoTri(d, w, h, apex, labels, o = {}) {
    const base = 180 - apex, b = base / 2, hh = h - 8, half = Math.min(hh / Math.tan(rad(clamp(b, 25, 72))), (w - (o.ext ? 16 : 6)) / 2);
    const cx = o.ext ? half + 3 : w / 2, bd = b > 58 ? 5.5 : 7.5; // base angle labels closer in on a tall, narrow triangle
    const A = [cx, h - 4 - Math.min(hh, half * Math.tan(rad(clamp(b, 25, 72))))], B = [cx - half, h - 4], C = [cx + half, h - 4];
    d.poly([A, B, C], { fill: FILL }); tick(d, A, B); tick(d, A, C);
    if (o.ext) d.line(C[0], C[1], w - 1, C[1]);
    if (labels[0]) markAngle(d, A, B, C, labels[0], { r: 3, dist: apex < 50 ? 9.5 : 7 }); // a small top angle: label lower, where there is room
    if (labels[1]) markAngle(d, B, A, C, labels[1], { r: 3, dist: bd });
    if (labels[2]) markAngle(d, C, B, A, labels[2], { r: 3, dist: bd });
    if (o.ext) markAngle(d, C, A, [w - 1, C[1]], labels[3], { r: 3, dist: 7 });
    if (o.letters) { lab(d, '**' + o.letters[0] + '**', A[0], A[1] - 2.5); lab(d, '**' + o.letters[1] + '**', B[0] - 2, B[1] + 2); lab(d, '**' + o.letters[2] + '**', C[0], C[1] + 2.8); if (o.ext) lab(d, '**' + o.letters[3] + '**', w - 2, C[1] + 2.8); }
  }
  topic('6.09.04', {
    title: 'Properties of triangles',
    notes: [
      'The angles in a triangle add up to **180°**.',
      '**Equilateral**: 3 equal sides and 3 equal angles of 60°.',
      '**Isosceles**: at least 2 equal sides (marked with dashes) and 2 equal angles at the bottom of those sides.',
      '**Scalene**: no equal sides and no equal angles. **Right-angled**: one angle is 90°.',
      'An **exterior angle** (a side extended) equals the sum of the two opposite interior angles.',
    ],
    example: {
      q: 'An isosceles triangle has a top angle of 40°. Find the other two angles.',
      diagram: { h: 32, draw: (d) => isoTri(d, 44, 32, 40, ['40°', 'a', 'b']) },
      steps: ['The two base angles are equal.', '180° − 40° = 140°', '140° ÷ 2 = 70°'],
      a: 'a = b = 70°',
    },
    tips: ['In an isosceles triangle the equal angles are at the ends of the side that is **not** marked.', 'Check: do your three angles add up to 180°?'],
    support: (r) => {
      let a, b; do { a = r.int(30, 90); b = r.int(25, 85); } while (180 - a - b < 20 || a === b);
      const c = r.int(20, 70);
      return { q: 'Work out the missing angle in each triangle.', calc: false, parts: [
        { q: 'A triangle has angles of ' + D(a) + ', ' + D(b) + ' and x.', a: 'x = ' + D(180 - a - b), w: ['180° − ' + D(a) + ' − ' + D(b) + ' = ' + D(180 - a - b)] },
        { q: 'A right-angled triangle has one angle of ' + D(c) + '. What is the third angle?', a: D(90 - c), w: ['The right angle is 90°.', '180° − 90° − ' + D(c) + ' = ' + D(90 - c)] },
      ] };
    },
    core: (r) => {
      const topGiven = r.chance(0.5);
      const apex = topGiven ? 2 * r.not(18, 50, [30]) : 0, bA = topGiven ? (180 - apex) / 2 : r.not(35, 72, [60]); // base angles up to 72°, so they can be drawn to size
      const ap = topGiven ? apex : 180 - 2 * bA;
      const labels = topGiven ? [D(apex), 'x', 'y'] : ['x', D(bA), 'y'];
      const [t, tn] = r.pick([[[90, 45, 45], 'right-angled isosceles'], [[60, 60, 60], 'equilateral'], [[90, 30, 60], 'right-angled scalene'], [[110, 35, 35], 'obtuse-angled isosceles'], [[50, 60, 70], 'acute-angled scalene'], [[120, 40, 20], 'obtuse-angled scalene'], [[40, 70, 70], 'acute-angled isosceles']]);
      return { q: 'Not drawn accurately.', calc: false,
        diagram: { w: 40, h: 32, draw: (d) => isoTri(d, 40, 32, ap, labels) },
        parts: [
          { q: 'The triangle in the diagram is isosceles. Find angles x and y.', a: topGiven ? 'x = y = ' + D(bA) : 'x = ' + D(ap) + ', y = ' + D(bA),
            w: topGiven ? ['The base angles are equal.', '(180° − ' + D(apex) + ') ÷ 2 = ' + D(bA)] : ['y = ' + D(bA) + ' (the base angles are equal)', 'x = 180° − ' + D(bA) + ' − ' + D(bA) + ' = ' + D(ap)] },
          { q: 'A triangle has angles of ' + D(t[0]) + ' and ' + D(t[1]) + '. Find the third angle and name the type of triangle.', a: D(t[2]) + ', ' + tn + ' triangle', w: ['180° − ' + D(t[0]) + ' − ' + D(t[1]) + ' = ' + D(t[2])] },
        ],
      };
    },
    extend: (r) => {
      const e = 2 * r.int(54, 70), bA = 180 - e, ap = 180 - 2 * bA;
      const [A, B, C, Dd] = r.shuffle(LETTERS).slice(0, 4);
      return { q: 'Triangle ' + A + B + C + ' is isosceles with ' + A + B + ' = ' + A + C + '. The side ' + B + C + ' is extended to ' + Dd + '. Not drawn accurately.', calc: false,
        diagram: { w: 54, h: 34, draw: (d) => isoTri(d, 54, 34, ap, ['', '', '', D(e)], { ext: true, letters: [A, B, C, Dd] }) },
        parts: [
          { q: 'Work out ∠' + A + C + B + '. Give a reason.', a: D(bA) + ' (angles on a straight line add up to 180°)', w: ['180° − ' + D(e) + ' = ' + D(bA)] },
          { q: 'Work out ∠' + B + A + C + '. Give reasons.', a: D(ap), w: ['∠' + A + B + C + ' = ' + D(bA) + ' (base angles of an isosceles triangle are equal)', '180° − ' + D(bA) + ' − ' + D(bA) + ' = ' + D(ap) + ' (angles in a triangle add up to 180°)', 'Check: the exterior angle ' + D(e) + ' = ' + D(ap) + ' + ' + D(bA) + ', the two opposite interior angles'] },
        ],
      };
    },
  });

  /* ======================================================================= */
  const DESCR = [
    ['4 equal sides and 4 right angles', 'square'],
    ['4 right angles, and opposite sides equal but not all 4 sides equal', 'rectangle'],
    ['4 equal sides but no right angles', 'rhombus'],
    ['2 pairs of parallel sides, opposite sides equal, no right angles, and not all sides equal', 'parallelogram'],
    ['exactly 1 pair of parallel sides', 'trapezium'],
    ['2 pairs of equal sides next to each other, and 1 line of symmetry', 'kite'],
  ];
  const QTF = [
    ['Every square is a rectangle.', 'True: a square has 4 right angles and opposite sides equal.'],
    ['Every rectangle is a square.', 'False: a rectangle does not need 4 equal sides.'],
    ['Every rhombus is a parallelogram.', 'True: its opposite sides are equal and parallel.'],
    ['A trapezium can have a right angle.', 'True: a right-angled trapezium has two right angles.'],
    ['A kite has two pairs of parallel sides.', 'False: a kite has no parallel sides (unless it is a rhombus).'],
    ['A parallelogram always has a line of symmetry.', 'False: a parallelogram that is not a rectangle or rhombus has no lines of symmetry.'],
    ['The angles in a rhombus add up to 360°.', 'True: the angles in every quadrilateral add up to 360°.'],
  ];
  function paraDiagram(d, w, h, p, labels) {
    const hh = h - 10, sh = hh / Math.tan(rad(clamp(p, 50, 75))), L = w - 10 - sh;
    const A = [5, h - 5], B = [5 + L, h - 5], C = [5 + L + sh, 5], Dd = [5 + sh, 5];
    d.poly([A, B, C, Dd], { fill: FILL });
    arrow(d, 5 + L / 2, A[1]); arrow(d, 5 + sh + L / 2, 5);
    markAngle(d, A, B, Dd, labels[0], { r: 3, dist: 8.5 }); markAngle(d, B, C, A, labels[1], { r: 3, dist: 6 });
    markAngle(d, C, Dd, B, labels[2], { r: 3, dist: 8.5 }); markAngle(d, Dd, A, C, labels[3], { r: 3, dist: 6 });
  }
  topic('6.09.05', {
    title: 'Properties of quadrilaterals',
    notes: [
      'The angles in any quadrilateral add up to **360°**.',
      '**Square**: 4 equal sides, 4 right angles. **Rectangle**: 4 right angles, opposite sides equal.',
      '**Parallelogram**: opposite sides equal and parallel; opposite angles equal. **Rhombus**: a parallelogram with 4 equal sides.',
      '**Trapezium**: exactly 1 pair of parallel sides. **Kite**: 2 pairs of equal sides next to each other.',
    ],
    example: {
      q: 'A parallelogram has one angle of 70°. Find the other three angles.',
      diagram: { h: 26, draw: (d) => paraDiagram(d, 56, 26, 70, ['70°', 'a', 'b', 'c']) },
      steps: ['Opposite angles are equal: b = 70°', 'Angles next to each other add up to 180°: a = 180° − 70° = 110°', 'c is opposite a, so c = 110°'],
      a: 'a = 110°, b = 70°, c = 110°',
    },
    tips: ['Four right angles does not make a square: all four sides must be equal too, otherwise it is a rectangle.', 'Check: the four angles must add up to 360°.'],
    support: (r) => {
      const items = r.shuffle(DESCR).slice(0, 2);
      return { q: 'Name the quadrilateral that has…', calc: false, parts: items.map(([q, a]) => ({ q: q + '.', a })) };
    },
    core: (r) => {
      let a; do { a = [r.int(60, 130), r.int(60, 130), r.int(60, 130)]; } while (360 - a[0] - a[1] - a[2] < 40 || 360 - a[0] - a[1] - a[2] > 150);
      const x = 360 - a[0] - a[1] - a[2], p = r.not(50, 80, [60]);
      return { calc: false,
        diagram: { w: 50, h: 30, draw: (d) => paraDiagram(d, 50, 30, p, [D(p), 'x', 'y', 'z']) },
        parts: [
          { q: 'A quadrilateral has angles of ' + a.map(D).join(', ') + ' and w. Work out w.', a: 'w = ' + D(x), w: [a.map(D).join(' + ') + ' = ' + D(360 - x), '360° − ' + D(360 - x) + ' = ' + D(x)] },
          { q: 'The diagram shows a parallelogram (not drawn accurately). Find angles x, y and z.', a: 'x = ' + D(180 - p) + ', y = ' + D(p) + ', z = ' + D(180 - p), w: ['y is opposite ' + D(p) + ', so y = ' + D(p), 'x = 180° − ' + D(p) + ' = ' + D(180 - p) + ' (co-interior angles)', 'z is opposite x, so z = ' + D(180 - p)] },
        ],
      };
    },
    extend: (r) => {
      let t, x, b; do { t = r.int(50, 100); x = r.int(70, 125); b = 360 - t - 2 * x; } while (b < 50 || b > 110 || Math.abs(b - t) < 10);
      if (b > t) [t, b] = [b, t]; // the smaller angle at the bottom, the usual kite shape
      const [st, ex] = r.pick(QTF);
      return { calc: false,
        diagram: { w: 40, h: 36, draw: (d) => {
          // drawn to size: half-width k, top and bottom vertices at k ÷ tan(half the angle) from the cross line
          const ht = 1 / Math.tan(rad(t / 2)), hb = 1 / Math.tan(rad(b / 2)), k = Math.min(30 / (ht + hb), 16);
          const top = 3 + (30 - k * (ht + hb)) / 2, wy = top + k * ht, Tp = [20, top], Bp = [20, wy + k * hb], Lp = [20 - k, wy], Rp = [20 + k, wy];
          d.poly([Tp, Rp, Bp, Lp], { fill: FILL }); tick(d, Tp, Lp); tick(d, Tp, Rp); tick(d, Bp, Lp, 2); tick(d, Bp, Rp, 2);
          markAngle(d, Tp, Lp, Rp, D(t), { r: 3 }); markAngle(d, Bp, Lp, Rp, D(b), { r: 3 });
          markAngle(d, Lp, Tp, Bp, 'x', { r: 3, dist: 5 }); markAngle(d, Rp, Tp, Bp, 'x', { r: 3, dist: 5 });
        } },
        q: 'Not drawn accurately.',
        parts: [
          { q: 'The diagram shows a kite. The two angles marked x are equal. Work out x.', a: 'x = ' + D(x), w: ['Angles in a quadrilateral add up to 360°.', '360° − ' + D(t) + ' − ' + D(b) + ' = ' + D(2 * x), D(2 * x) + ' ÷ 2 = ' + D(x)] },
          { q: 'True or false? "' + st + '" Explain your answer.', a: ex },
        ],
      };
    },
  });

  /* ======================================================================= */
  const PN = { 3: 'triangle', 4: 'quadrilateral', 5: 'pentagon', 6: 'hexagon', 7: 'heptagon', 8: 'octagon', 9: 'nonagon', 10: 'decagon', 12: 'dodecagon' };
  const sum = (k) => (k - 2) * 180;
  topic('6.09.06', {
    title: 'Angles in polygons',
    notes: [
      'Split a polygon into triangles from one vertex. A shape with n sides makes **n − 2** triangles.',
      'Angle sum of a polygon = **(n − 2) × 180°**. Triangle 180°, quadrilateral 360°, pentagon 540°.',
      'A **regular** polygon has all sides equal and all angles equal: each angle = angle sum ÷ n.',
      'Exterior angle of a regular polygon = 360° ÷ n. Interior + exterior = 180°.',
    ],
    example: {
      q: 'A regular octagon has 8 sides. Find the size of each interior angle.',
      steps: ['Angle sum = (8 − 2) × 180° = 6 × 180° = 1080°', 'All 8 angles are equal: 1080° ÷ 8 = 135°'],
      a: '135°',
    },
    tips: ['Use n − 2 triangles, not n.', 'Only a triangle\'s angles add up to 180°. Check the number of sides first.'],
    support: (r) => {
      const [a, b] = r.shuffle([5, 6, 7, 8, 9, 10]);
      return { q: 'Work out the sum of the interior angles of each polygon.', calc: false, parts: [a, b].map((k) => ({ q: (/^[aeiou]/.test(PN[k]) ? 'An ' : 'A ') + PN[k] + ' (' + k + ' sides)', a: D(sum(k)), w: ['(' + k + ' − 2) × 180° = ' + (k - 2) + ' × 180° = ' + D(sum(k))] })) };
    },
    core: (r) => {
      const k = r.pick([5, 6, 9, 10, 12]);
      let as, x; do { as = [r.int(90, 130), r.int(90, 130), r.int(90, 130), r.int(90, 130)]; x = 540 - as.reduce((p, q) => p + q, 0); } while (x < 70 || x > 150);
      return { calc: false, parts: [
        { q: 'Work out the size of each interior angle of a regular ' + PN[k] + '.', a: D(sum(k) / k), w: ['Angle sum = (' + k + ' − 2) × 180° = ' + D(sum(k)), D(sum(k)) + ' ÷ ' + k + ' = ' + D(sum(k) / k)] },
        { q: 'A pentagon has angles of ' + as.map(D).join(', ') + ' and x. Work out x.', a: 'x = ' + D(x), w: ['Angle sum of a pentagon = 3 × 180° = 540°', as.map(D).join(' + ') + ' = ' + D(540 - x), '540° − ' + D(540 - x) + ' = ' + D(x)] },
      ] };
    },
    extend: (r) => {
      const [k1, k2] = r.shuffle([5, 6, 8, 9, 10, 12, 18, 20]).slice(0, 2), e1 = 360 / k1, i2 = 180 - 360 / k2;
      return { calc: false, parts: [
        { q: 'Each exterior angle of a regular polygon is ' + D(e1) + '. How many sides does it have? What is each interior angle?', a: k1 + ' sides; interior angle ' + D(180 - e1), w: ['n = 360° ÷ ' + D(e1) + ' = ' + k1, 'Interior = 180° − ' + D(e1) + ' = ' + D(180 - e1)] },
        { q: 'Each interior angle of a regular polygon is ' + D(i2) + '. How many sides does it have?', a: String(k2), w: ['Exterior angle = 180° − ' + D(i2) + ' = ' + D(180 - i2), 'n = 360° ÷ ' + D(180 - i2) + ' = ' + k2] },
      ] };
    },
  });
})();
