/* Unstuck. Copyright (c) 2026 Mr Dholakia. All rights reserved. See LICENSE. */
/* Core paper, non-calculator: N13 to N18. */
(function () {
  const RS = window.RS, F = RS.fmt, M = F.MINUS, { axes, shape, iso, RED, SHADE } = RS.PK;
  const rad = (t) => t * Math.PI / 180, dir = (p, t, l) => [p[0] + l * Math.cos(rad(t)), p[1] - l * Math.sin(rad(t))];
  const money = (p) => '£' + (p / 100).toFixed(2);

  /* ---------- N13 angles ---------- */
  /** an arc from direction a0 to a1 (degrees, counter-clockwise) at p, with its label on the middle line */
  const ang = (d, p, a0, a1, text, R = 5) => {
    const half = (a1 - a0) / 2; d.arc(p[0], p[1], R, a0, a1);
    const q = dir(p, a0 + half, Math.max(R + (text.length > 1 ? 4 : 2.8), (text.length > 1 ? 4 : 2.2) / Math.sin(rad(half)) + 0.8)); d.text(text, q[0], q[1], { size: 9 });
  };
  /** two arrow heads or equal-length ticks half way along a line */
  const arrow = (d, x, y) => d.poly([[x - 1.6, y - 1.3], [x, y], [x - 1.6, y + 1.3]], { open: true });
  const tick = (d, p, q) => { const x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2, l = Math.hypot(q[0] - p[0], q[1] - p[1]), u = -(q[1] - p[1]) / l * 1.5, v = (q[0] - p[0]) / l * 1.5; d.line(x - u, y - v, x + u, y + v, { w: 0.4 }); };
  const name = (d, t, p, t0, l = 3.4) => { const q = dir(p, t0, l); d.text(t, q[0], q[1], { size: 9, bold: true }); };

  RS.paperQ('N13', 'parallel-then-isosceles', (r) => {
    let a, b, y; do { a = r.int(48, 68); b = r.int(42, 66); y = 180 - a - b; } while (y % 2 || y < 56 || y > 80 || a === y || a === b || b === y);
    const z = y / 2, h = 30, P = [12 + h / Math.tan(rad(a)), 6], Q = [12, 6 + h], R = [P[0] + h / Math.tan(rad(y)), 6 + h], S = [R[0] + h / Math.sin(rad(y)), 6 + h], w = S[0] + 14;
    return { q: 'AB is parallel to CD. Q, R and S are points on the line CD. PR = RS.', diagram: { w, h: 43, draw(d) {
      d.line(3, 6, w - 5, 6); d.line(3, 6 + h, w - 5, 6 + h); arrow(d, w - 16, 6); arrow(d, w - 9, 6 + h);
      d.line(...P, ...Q); d.line(...P, ...R); d.line(...P, ...S); tick(d, P, R); tick(d, R, S);
      ang(d, P, 180, 180 + a, a + '°'); ang(d, P, 180 + a, 180 + a + b, b + '°', 6); ang(d, Q, 0, a, 'x'); ang(d, R, 180 - y, 180, 'y'); ang(d, S, 180 - z, 180, 'z', 8);
      name(d, 'A', [3, 6], 180, 2.4); name(d, 'B', [w - 5, 6], 0, 2.8); name(d, 'C', [3, 6 + h], 180, 2.4); name(d, 'D', [w - 5, 6 + h], 0, 2.8); name(d, 'P', P, 90); name(d, 'Q', Q, 270); name(d, 'R', R, 270); name(d, 'S', S, 270);
    } }, parts: [
      { t: ['7.11.02', '6.09.03a'], q: 'Write down the size of angle x. Give a reason for your answer.', marks: 2, space: 16, line: false, a: `x = ${a}°, because alternate angles are equal`, w: [['B1', `x = ${a}°`], ['B1', 'Alternate angles are equal']], note: 'Do not accept “Z angles” as the reason.' },
      { t: ['5.13.06', '7.11.02'], needs: [0], q: 'Work out the size of angle y.', marks: 2, unit: '°', a: `y = ${y}°`, w: [['M1', `180 ${M} ${a} ${M} ${b} (angles in a triangle add up to 180°)`], ['A1', `y = ${y}°`]], note: 'Angles on the straight line AB, then alternate angles, is also a correct method.' },
      { t: ['7.11.01', '6.09.04'], needs: [1], q: 'Work out the size of angle z.', marks: 2, unit: '°', a: `z = ${z}°`, w: [['M1', `Angle PRS = 180° ${M} ${y}° = ${180 - y}° (angles on a straight line)`], ['A1', `z = (180° ${M} ${180 - y}°) ÷ 2 = ${z}° (equal angles in an isosceles triangle)`]] },
    ] };
  });

  RS.paperQ('N13', 'crossing-lines', (r) => {
    const p = r.not(54, 66, [60]), par = r.chance(0.35), q = par ? p : p + r.sign() * r.int(5, 9), e = 180 - 2 * p, b = 2 * p - q, L = 27, g = 90 - p;
    const E = [36, 27], A = dir(E, 180 - g, L), C = dir(E, 180 + g, L), k = 24 / Math.max(Math.sin(rad(b)), Math.sin(rad(q))), D = dir(E, g, k * Math.sin(rad(b))), B = dir(E, -g, k * Math.sin(rad(q)));
    return { q: 'The straight lines AB and CD cross at E. EA = EC.', side: true, diagram: { w: 68, h: 54, draw(d) {
      d.line(...A, ...B); d.line(...C, ...D); d.line(...A, ...C); d.line(...D, ...B); tick(d, E, A); tick(d, E, C);
      ang(d, A, 270, 270 + p, p + '°'); const ed = Math.atan2(-(B[1] - D[1]), B[0] - D[0]) * 180 / Math.PI; ang(d, D, 180 + g, 360 + ed, q + '°');
      name(d, 'A', A, 135); name(d, 'C', C, 225); name(d, 'D', D, 45); name(d, 'B', B, 315); name(d, 'E', E, 90, 4.4);
    } }, parts: [
      { t: ['7.11.01', '6.09.04'], q: 'Work out the size of angle AEC.', marks: 2, unit: '°', a: `${e}°`, w: [['M1', `Angle ACE = ${p}° (isosceles triangle)`], ['A1', `Angle AEC = 180° ${M} 2 × ${p}° = ${e}°`]] },
      { t: ['5.13.07', '7.11.02'], needs: [0], q: 'Work out the size of angle EBD. Give a reason for each step.', marks: 3, space: 34, unit: '°', a: `${b}°`, w: [['M1', `Angle BED = ${e}° (vertically opposite angles are equal)`], ['M1', `180 ${M} ${e} ${M} ${q} (angles in a triangle add up to 180°)`], ['A1', `Angle EBD = ${b}°`]], note: 'Take off one mark if no correct reason is given.' },
      { t: ['7.11.02', '6.09.03a'], needs: [1], q: 'Is AC parallel to DB? Explain how you know.', marks: 1, space: 15, line: false, a: par ? `Yes. Angles EAC and EBD are both ${p}°, and they are equal alternate angles.` : `No. Angle EAC is ${p}° but angle EBD is ${b}°, so the alternate angles are not equal.`, note: 'The answer must compare a pair of alternate angles.' },
    ] };
  });

  RS.paperQ('N13', 'rectangle-equilateral', (r) => {
    const k = r.int(27, 39), f = r.not(48, 72, [60]), s = 30, W = s / Math.tan(rad(k)), D = [6, 7], C = [6 + W, 7], A = [6, 7 + s], B = [C[0], 7 + s], E = dir(C, -30, s), Fp = [C[0] + s * Math.sin(rad(150 - f)) / Math.sin(rad(f)), 7], c = 90 - k, e = 150 - f;
    return { q: 'ABCD is a rectangle. BCE is an equilateral triangle. DCF is a straight line.', diagram: { w: Math.max(Fp[0], E[0]) + 8, h: 44, draw(d) {
      d.poly([A, B, C, D]); d.line(...A, ...C); d.line(...B, ...E); d.line(...C, ...E); d.line(...C, ...Fp); d.line(...Fp, ...E);
      d.rightAngle(...B, 90, 180); d.rightAngle(...D, 0, 270);
      ang(d, A, 0, k, k + '°', 7); ang(d, Fp, 180, 180 + f, f + '°');
      name(d, 'A', A, 225); name(d, 'B', B, 280); name(d, 'C', C, 90); name(d, 'D', D, 135); name(d, 'E', E, 300); name(d, 'F', Fp, 45);
    } }, parts: [
      { t: ['5.13.06'], q: 'Work out the size of angle ACB.', marks: 2, unit: '°', a: `${c}°`, w: [['M1', 'Angle ABC = 90° (corner of a rectangle)'], ['A1', `180° ${M} 90° ${M} ${k}° = ${c}° (angles in a triangle)`]] },
      { t: ['7.11.01', '6.09.04'], needs: [0], q: 'Work out the size of angle ACE.', marks: 2, unit: '°', a: `${c + 60}°`, w: [['M1', 'Angle BCE = 60° (equilateral triangle)'], ['A1', `${c}° + 60° = ${c + 60}°`]] },
      { t: ['5.13.06', '7.11.02'], q: 'Work out the size of angle CEF.', marks: 2, unit: '°', a: `${e}°`, w: [['M1', `Angle ECF = 180° ${M} 90° ${M} 60° = 30° (angles on a straight line)`], ['A1', `180° ${M} 30° ${M} ${f}° = ${e}° (angles in a triangle)`]] },
    ] };
  });

  /* ---------- N14 transformations ---------- */
  const rot = (P, k, [cx, cy]) => P.map(([x, y]) => { let u = x - cx, v = y - cy; for (let i = 0; i < k; i++) [u, v] = [-v, u]; return [cx + u, cy + v]; });
  const flip = (P, ax, m) => P.map(([x, y]) => (ax === 'x' ? [2 * m - x, y] : [x, 2 * m - y])), move = (P, [a, b]) => P.map(([x, y]) => [x + a, y + b]);
  const box = (P) => [Math.min(...P.map((p) => p[0])), Math.max(...P.map((p) => p[0])), Math.min(...P.map((p) => p[1])), Math.max(...P.map((p) => p[1]))];
  /** on the grid, clear of the numbers on the axes, and at least one square apart */
  const tidy = (list) => { const b = list.map(box); return b.every(([a, c, e, f]) => a >= -6 && c <= 6 && e >= -6 && f <= 6 && (a >= 0 || c <= -1) && (e >= 0 || f <= -1)) && b.every((p, i) => b.every((q, j) => j <= i || p[1] < q[0] || q[1] < p[0] || p[3] < q[2] || q[3] < p[2])); };
  const at = (P) => P.map(([x, y]) => `(${F.n(x)}, ${F.n(y)})`).join(', ');
  const grid14 = (s, plot) => axes({ x: [-6, 6], y: [-6, 6], s, plot });
  /** a mirror line, dashed */
  const mirror = (d, X, Y, ax, m) => (ax === 'x' ? d.line(X(m), Y(-6), X(m), Y(6), { dash: true, color: RED, w: 0.5 }) : d.line(X(-6), Y(m), X(6), Y(m), { dash: true, color: RED, w: 0.5 }));
  const vec = (v) => `{#${F.n(v[0])}|${F.n(v[1])}}`, ways = (v) => `${Math.abs(v[0])} ${v[0] < 0 ? 'left' : 'right'} and ${Math.abs(v[1])} ${v[1] < 0 ? 'down' : 'up'}`;

  RS.paperQ('N14', 'translate-mirror-line-rotation', (r) => {
    let A, B, C, D, v, ax, m, k;
    do {
      const x = r.int(-6, 4), y = r.int(-6, 4), w = r.int(2, 3), h = r.not(2, 4, [w]);
      A = rot([[0, 0], [w, 0], [w - 1, h], [0, h]], r.int(0, 3), [0, 0]).map(([p, q]) => [p + x, q + y]);
      v = [r.nz(-8, 8), r.nz(-8, 8)]; ax = r.pick(['x', 'y']); m = r.pick([-2, -1, 1, 2]); k = r.pick([1, 3]);
      B = move(A, v); C = flip(A, ax, m); D = rot(A, k, [0, 0]);
    } while (!tidy([A, B, C, D]));
    const q1 = (d, X, Y) => { shape(d, X, Y, A, 'A'); shape(d, X, Y, D, 'D'); };
    return { q: 'Shape A and shape D are drawn on the grid.', diagram: grid14(6, q1), parts: [
      { t: ['7.13.07'], q: `Translate shape A by the vector ${vec(v)}. Label the new shape B.`, marks: 2, space: 0, a: `B has corners ${at(B)}`, w: [['M1', `Moves A ${ways(v)}, with one slip`], ['A1', 'All four corners in the right place']], ad: grid14(5, (d, X, Y) => { q1(d, X, Y); shape(d, X, Y, B, 'B', { color: RED }); }) },
      { t: ['7.13.08'], q: `Reflect shape A in the line ${ax} = ${F.n(m)}. Label the new shape C.`, marks: 2, space: 0, a: `C has corners ${at(C)}`, w: [['M1', `The line ${ax} = ${F.n(m)} drawn, or a reflection in the wrong ${ax === 'x' ? 'vertical' : 'horizontal'} line`], ['A1', 'All four corners in the right place']], ad: grid14(5, (d, X, Y) => { q1(d, X, Y); mirror(d, X, Y, ax, m); shape(d, X, Y, C, 'C', { color: RED }); }) },
      { t: ['7.13.11'], q: 'Describe fully the single transformation that maps shape A onto shape D.', marks: 3, space: 18, line: false, a: `Rotation of 90° ${k === 1 ? 'anticlockwise' : 'clockwise'} about (0, 0)`, w: [['B1', 'Rotation'], ['B1', `90° ${k === 1 ? 'anticlockwise' : 'clockwise'} (or 270° ${k === 1 ? 'clockwise' : 'anticlockwise'})`], ['B1', 'About (0, 0), or “the origin”']], note: 'Give no marks if more than one transformation is described.' },
    ] };
  });

  RS.paperQ('N14', 'mirror-line-rotate-about-point', (r) => {
    let P, Q, R, S, v, ax, m, k, c;
    do {
      const x = r.int(-6, 5), y = r.int(-6, 5), w = r.int(2, 4), h = r.not(2, 4, [w]), t = r.int(0, 3);
      P = rot([[0, 0], [w, 0], [0, h]], t, [0, 0]).map(([p, q]) => [p + x, q + y]);
      v = [r.nz(-8, 8), r.nz(-8, 8)]; ax = r.pick(['x', 'y']); m = r.pick([-2, -1, 1, 2]); k = r.pick([1, 3]); c = [r.int(-3, 3), r.int(-3, 3)];
      Q = flip(P, ax, m); R = rot(P, k, c); S = move(Q, v);
    } while (!c[0] || !c[1] || !tidy([P, Q, R, S]) || [P, Q, R, S].some((T) => { const b = box(T); return c[0] >= b[0] - 1 && c[0] <= b[1] + 1 && c[1] >= b[2] - 1 && c[1] <= b[3] + 1; }));
    const turn = k === 1 ? 'anticlockwise' : 'clockwise';
    const q1 = (d, X, Y) => { shape(d, X, Y, P, 'P'); shape(d, X, Y, Q, 'Q'); const x = X(c[0]), y = Y(c[1]); d.line(x - 1.2, y - 1.2, x + 1.2, y + 1.2, { w: 0.5 }); d.line(x - 1.2, y + 1.2, x + 1.2, y - 1.2, { w: 0.5 }); d.text('C', x + (c[0] < 0 ? -2.6 : 2.6), y + 2.4, { size: 9, bold: true }); };
    return { q: `Triangles P and Q are drawn on the grid. C is the point ${at([c])}.`, diagram: grid14(6, q1), parts: [
      { t: ['7.13.09'], q: 'Describe fully the single transformation that maps triangle P onto triangle Q.', marks: 2, space: 14, line: false, a: `Reflection in the line ${ax} = ${F.n(m)}`, w: [['B1', 'Reflection'], ['B1', `In the line ${ax} = ${F.n(m)}`]], note: 'Give no marks if more than one transformation is described.' },
      { t: ['7.13.07'], q: `Translate triangle Q by the vector ${vec(v)}. Label the new triangle S.`, marks: 2, space: 0, a: `S has corners ${at(S)}`, w: [['M1', `Moves Q ${ways(v)}, with one slip`], ['A1', 'All three corners in the right place']], ad: grid14(5, (d, X, Y) => { q1(d, X, Y); shape(d, X, Y, S, 'S', { color: RED }); }) },
      { t: ['7.13.10'], q: `Rotate triangle P by 90° ${turn} about the point C. Label the new triangle R.`, marks: 3, space: 0, a: `R has corners ${at(R)}`, w: [['M1', 'Triangle P turned through 90° in either direction'], ['M1', `Turned ${turn}, but about the wrong point`], ['A1', 'All three corners in the right place']], ad: grid14(5, (d, X, Y) => { q1(d, X, Y); shape(d, X, Y, R, 'R', { color: RED }); }) },
    ] };
  });

  /* ---------- N15 straight-line graphs ---------- */
  /** a table with x in the top row; null leaves a gap */
  const table = (xs, ys) => { const c = 13; return { w: c * (xs.length + 1), h: 16, draw(d) { [xs, ys].forEach((row, j) => { d.poly([[0, 8 * j], [c, 8 * j], [c, 8 * j + 8], [0, 8 * j + 8]], { fill: SHADE }); d.text('xy'[j], c / 2, 8 * j + 4, { size: 10, bold: true }); row.forEach((v, i) => { const x = c * (i + 1); d.poly([[x, 8 * j], [x + c, 8 * j], [x + c, 8 * j + 8], [x, 8 * j + 8]]); if (v != null) d.text(F.n(v), x + c / 2, 8 * j + 4, { size: 10 }); }); }); } }; };
  /** y = mx + c between two values of x, cut off at the edge of the grid */
  const graph = (d, X, Y, m, c, x0, x1, lo, hi) => { const ys = [(lo - c) / m, (hi - c) / m].sort((p, q) => p - q), a = Math.max(x0, ys[0]), b = Math.min(x1, ys[1]); d.line(X(a), Y(m * a + c), X(b), Y(m * b + c), { color: RED, w: 0.6 }); };
  const dot = (d, x, y) => d.circle(x, y, 0.9, { fill: RED, color: RED });

  RS.paperQ('N15', 'table-draw-meet', (r) => {
    const m = r.pick([2, -2, 3]), c = r.nz(-3, 3), xs = m === 3 ? [-1, 0, 1, 2, 3] : [-2, -1, 0, 1, 2, 3], ys = xs.map((x) => m * x + c), show = r.pick([[0, 2], [1, 3], [0, xs.length - 1]]);
    const lo = Math.min(...ys) - 1, hi = Math.max(...ys) + 1, s = Math.min(6, 70 / (hi - lo)), eq = 'y = ' + F.expr([[m, 'x'], [c, '']]);
    const px = r.pick(xs.filter((x, i) => m * x + c !== 0 && !show.includes(i))), k = m * px + c, x0 = xs[0] - 1, g = (plot, t = s) => axes({ x: [x0, 4], y: [lo, hi], s: Math.max(t, 6), sy: t, plot });
    const L1 = (d, X, Y) => { graph(d, X, Y, m, c, xs[0], 3, lo, hi); xs.forEach((x, i) => dot(d, X(x), Y(ys[i]))); };
    return { parts: [
      { t: ['7.10.05'], q: `Complete the table of values for ${eq}.`, marks: 2, space: 0, diagram: table(xs, ys.map((y, i) => (show.includes(i) ? y : null))), a: `y values in order: ${ys.map((y) => F.n(y)).join(', ')}`, w: [['B2', 'All the missing values are correct'], ['', 'Give B1 if at least two of them are correct']] },
      { t: ['7.10.04', '6.12.02'], needs: [0], q: `Draw the graph of ${eq} for values of x from ${F.n(xs[0])} to 3.`, marks: 1, space: 0, line: false, diagram: g(), a: `A ruled straight line from (${F.n(xs[0])}, ${F.n(ys[0])}) to (3, ${F.n(ys[ys.length - 1])})`, ad: g(L1, Math.min(s, 5)) },
      { t: ['7.10.03', '6.12.01'], needs: [1], q: `On the same grid, draw the line y = ${F.n(k)}. Write down the coordinates of the point where the two lines meet.`, marks: 2, space: 0, lines: ['Coordinates'], a: `(${F.n(px)}, ${F.n(k)})`, w: [['B1', `Horizontal line through ${F.n(k)} on the y-axis`], ['B1', `The lines meet at (${F.n(px)}, ${F.n(k)})`]], ad: g((d, X, Y) => { L1(d, X, Y); d.line(X(x0), Y(k), X(4), Y(k), { color: [20, 110, 60], w: 0.6 }); }, Math.min(s, 5)) },
    ] };
  });

  RS.paperQ('N15', 'triangle-between-lines', (r) => {
    let m, x0, n, a; do { m = r.pick([1, 2, -1, -2]); x0 = r.pick([-2, -1, 1]); n = r.int(2, 4); a = x0 + n; } while (!a || (Math.abs(m) === 1 && n % 2) || Math.abs(m * n) < 3);
    const c = -m * x0, H = Math.abs(m * n), eq = 'y = ' + F.expr([[m, 'x'], [c, '']]), up = m > 0, lo = up ? -3 : -H - 1, hi = up ? H + 1 : 3, s = Math.min(6, 70 / (hi - lo)), pts = [x0 - 1, x0, a].map((x) => [x, m * x + c]);
    const g = (plot, t = s) => axes({ x: [-4, 6], y: [lo, hi], s: Math.max(t, 5), sy: t, plot }), V = (d, X, Y) => d.line(X(a), Y(lo), X(a), Y(hi), { color: [20, 110, 60], w: 0.6 }), G = (d, X, Y) => { graph(d, X, Y, m, c, x0 - 1, a, lo, hi); pts.forEach(([x, y]) => dot(d, X(x), Y(y))); };
    return { q: 'You will draw two lines on this grid.', diagram: g(), parts: [
      { t: ['7.10.03', '6.12.01'], q: `Draw and label the line x = ${F.n(a)}.`, marks: 1, space: 0, line: false, a: `A vertical line through ${F.n(a)} on the x-axis`, ad: g(V, Math.min(s, 5)) },
      { t: ['7.10.04', '6.12.02'], q: `Draw the line ${eq} for values of x from ${F.n(x0 - 1)} to ${F.n(a)}.`, marks: 2, space: 20, line: false, a: `A ruled line through ${at(pts)}`, w: [['M1', 'At least two correct points worked out or plotted'], ['A1', `A ruled line from ${at([pts[0]])} to ${at([pts[2]])}`]], ad: g(G, Math.min(s, 5)) },
      { t: ['7.10.06'], needs: [0, 1], q: 'The two lines and the x-axis enclose a triangle. Work out its area.', marks: 2, lines: ['Area in square units'], a: `${n * H / 2} square units`, w: [['M1', `Base ${n}, height ${H}: {1|2} × ${n} × ${H}`], ['A1', `Area = ${n * H / 2} square units`]], ad: g((d, X, Y) => { d.poly([[X(x0), Y(0)], [X(a), Y(0)], [X(a), Y(m * n)]], { fill: SHADE }); V(d, X, Y); G(d, X, Y); }, Math.min(s, 5)) },
    ] };
  });

  RS.paperQ('N15', 'x-plus-y', (r) => {
    const k = r.int(2, 6), ax = r.pick(['x', 'y']), a = r.not(Math.max(-2, k - 6), Math.min(6, k + 2), [0, k]), P = ax === 'x' ? [a, k - a] : [k - a, a], big = r.int(20, 40), on = r.chance(0.5), other = k - big + (on ? 0 : r.pick([-2, 2, -10])), sum = big + other;
    // the number that line L would hide is printed again on top of it
    const again = (d, x, y) => { d.poly([[x - 1.5, y - 1.3], [x + 1.5, y - 1.3], [x + 1.5, y + 1.3], [x - 1.5, y + 1.3]], { fill: [255, 255, 255], color: [255, 255, 255], w: 0.1 }); d.text(F.n(a), x, y, { size: 6.5, color: [60, 68, 80] }); };
    const line = (d, X, Y) => { if (ax === 'x') { d.line(X(a), Y(-3), X(a), Y(7), { w: 0.6 }); d.text('L', X(a) + (a < 0 ? -2.4 : 2.4), Y(6.5), { bold: true }); again(d, X(a), Y(0) + 2.4); } else { d.line(X(-3), Y(a), X(7), Y(a), { w: 0.6 }); d.text('L', X(6.5), Y(a) + (a < 0 ? 2.8 : -2.6), { bold: true }); again(d, X(0) - 2.2, Y(a) + 0.2); } };
    const g = (plot, s = 6) => axes({ x: [-3, 7], y: [-3, 7], s, plot }), L = (d, X, Y) => { line(d, X, Y); graph(d, X, Y, -1, k, -3, 7, -3, 7); };
    return { q: 'Line L is drawn on the grid.', diagram: g(line), parts: [
      { t: ['7.10.03', '6.12.01'], q: 'Write down the equation of line L.', marks: 1, space: 0, a: `${ax} = ${F.n(a)}` },
      { t: ['7.10.04'], q: `On the grid, draw the line x + y = ${k}.`, marks: 2, space: 0, a: `A ruled line through (0, ${k}) and (${k}, 0)`, w: [['M1', `Two correct points, for example (0, ${k}) and (${k}, 0)`], ['A1', 'A ruled line through the correct points']], ad: g(L, 5) },
      { t: ['7.10.04'], needs: [1], q: `Write down the coordinates of the point where line L crosses the line x + y = ${k}.`, marks: 1, space: 0, a: at([P]) },
      { own: true, t: ['7.10.05'], q: `Does the point (${big}, ${F.n(other)}) lie on the line x + y = ${k}? Show how you know.`, marks: 1, space: 13, line: false, a: `${on ? 'Yes' : 'No'}, because ${big} ${M} ${-other} = ${F.n(sum)}${on ? '' : `, not ${k}`}`, note: 'The two coordinates must be added.' },
    ] };
  });

  /* ---------- N16 area, perimeter and volume ---------- */
  RS.paperQ('N16', 'house-sign', (r) => {
    const [b, t, l] = r.pick([[4, 3, 5], [6, 8, 10], [8, 6, 10], [12, 5, 13], [12, 9, 15]]), w = 2 * b, h = r.not(Math.max(4, Math.round(w * 0.45)), Math.round(w * 0.45) + 6, [t, l, w]);
    const s = Math.min(42 / w, 40 / (h + t)), W = w * s, x = 13, y = 4, T = y + t * s, Bm = T + h * s, u = r.pick(['cm', 'm']), area = w * h + b * t, per = w + 2 * h + 2 * l;
    const what = u === 'cm' ? 'a card sign' : 'the end wall of a barn', sh = u === 'cm' ? 'sign' : 'wall';
    return { q: `The diagram shows ${what}. It is a rectangle with an isosceles triangle on top.`, side: true, diagram: { w: W + 27, h: Bm + 7, draw(d) {
      d.poly([[x, T], [x + W / 2, y], [x + W, T], [x + W, Bm], [x, Bm]], { fill: SHADE, w: 0.45 }); d.line(x, T, x + W, T, { dash: true }); d.line(x + W / 2, y, x + W / 2, T, { dash: true });
      d.rightAngle(x + W / 2, T, 90, 180, 2.2); d.rightAngle(x, Bm, 90, 0, 2.2); d.rightAngle(x + W, Bm, 90, 180, 2.2);
      d.text(`${t} ${u}`, x + W / 2 + 1.2, T - Math.min(5, t * s * 0.32), { size: b * s < 14 ? 7.5 : 8.5, align: 'left' }); d.text(`${w} ${u}`, x + W / 2, Bm + 3.6); d.text(`${h} ${u}`, x + W + 1.8, (T + Bm) / 2, { align: 'left' });
      d.text(`${l} ${u}`, x + W * 0.25 - 1.8, (T + y) / 2 - 2.4, { align: 'right' }); d.text(`${l} ${u}`, x + W * 0.75 + 1.8, (T + y) / 2 - 2.4, { align: 'left' });
    } }, parts: [
      { t: ['7.07.01', '5.09.06'], q: `Work out the perimeter of the ${sh}.`, marks: 2, unit: u, a: `${per} ${u}`, w: [['M1', `${w} + ${h} + ${h} + ${l} + ${l}`], ['A1', `Perimeter = ${per} ${u}`]], note: 'The dashed lines are not part of the perimeter.' },
      { t: ['7.07.03', '5.09.06'], q: `Work out the area of the ${sh}.`, marks: 3, space: 30, unit: u + '^2', a: `${area} ${u}^2`, w: [['M1', `Rectangle: ${w} × ${h} = ${w * h}`], ['M1', `Triangle: {1|2} × ${w} × ${t} = ${b * t}`], ['A1', `Area = ${w * h} + ${b * t} = ${area} ${u}^2`]] },
      ...(u === 'cm' ? [{ t: ['7.07.03', '6.11.07'], needs: [1], q: `The sign is cut from a rectangle of card ${w} cm wide and ${h + t} cm high. What area of card is left over?`, marks: 1, space: 0, unit: 'cm^2', a: `${b * t} cm^2 (${w} × ${h + t} ${M} ${area})`, note: 'A quick method: the two corners left over have the same area as the triangle.' }]
        : [{ t: ['7.07.03', '6.11.07'], needs: [1], q: `The wall has a door with an area of ${b % 5 + 4} m^2. The rest of the wall is painted. What area is painted?`, marks: 1, space: 0, unit: 'm^2', a: `${area - (b % 5 + 4)} m^2` }]),
    ] };
  });

  RS.paperQ('N16', 'tank-litres', (r) => {
    let a, b, c, dep; do { a = r.pick([40, 50, 60]); b = r.pick([20, 25, 30, 40]); c = r.pick([30, 40, 50]); dep = r.pick([10, 12, 15, 20, 24, 25, 30, 35]); } while (a * b * dep % 1000 || a * b * c % 1000 || dep >= c || b >= a || c === a || b === c || (b === 25 && a !== 40));
    const big = (v) => F.n(v, { sep: v > 9999 }), V = a * b * c, Li = a * b * dep / 1000;
    return { q: 'A fish tank is a cuboid. Its measurements are shown.', side: true, diagram: iso(a / 10, b / 10, c / 10, 4, [a + ' cm', b + ' cm', c + ' cm']), parts: [
      { t: ['5.09.09', '7.07.07'], q: 'Work out the volume of the tank.', marks: 2, unit: 'cm^3', a: `${big(V)} cm^3`, w: [['M1', `${a} × ${b} × ${c}`], ['A1', `Volume = ${big(V)} cm^3`]] },
      { t: ['7.07.05'], needs: [0], q: 'How many litres of water does the tank hold when it is full? 1 litre = 1000 cm^3', marks: 1, space: 0, unit: 'litres', a: `${V / 1000} litres` },
      { t: ['7.07.06'], q: `The tank is empty. ${r.name()} pours in ${Li} litres of water. How deep is the water?`, marks: 3, space: 32, unit: 'cm', a: `${dep} cm`, w: [['M1', `${Li} litres = ${big(Li * 1000)} cm^3`], ['M1', `Area of the base = ${a} × ${b} = ${big(a * b)} cm^2, so depth = ${big(Li * 1000)} ÷ ${big(a * b)}`], ['A1', `Depth = ${dep} cm`]], note: 'Each 1 cm of depth holds ' + a * b / 1000 + ' litres. Dividing by this is also a correct method.' },
    ] };
  });

  RS.paperQ('N16', 'equal-areas', (r) => {
    let hp, off, sl, b, h, m, p, q; do { [hp, off, sl] = r.pick([[8, 6, 10], [12, 5, 13], [4, 3, 5], [12, 9, 15]]); b = r.int(off + 2, 20); h = r.int(4, 12); m = b * hp / h; const g = r.int(2, 5); p = m + g; q = m - g; } while (m % 1 || b === sl || m < 7 || m > 18 || q < 4 || h === hp || h > m || p === b || b * hp > 200 || (b - off / 2) * Math.min(50 / (b + off), 30 / hp, 4) < 16);
    const A = b * hp, s = Math.min(50 / (b + off), 30 / hp, 4), t = Math.min(50 / p, 30 / h, 4), H = Math.max(hp * s, h * t), y = 9 + H, x = 14, x2 = 90, sh = (p - q) * 0.6;
    return { q: 'The parallelogram and the trapezium have the same area.', diagram: { w: x2 + p * t + 8, h: y + 7, draw(d) {
      const T = y - hp * s, U = y - h * t;
      d.poly([[x, y], [x + b * s, y], [x + (b + off) * s, T], [x + off * s, T]], { fill: SHADE, w: 0.45 }); d.line(x + off * s, T, x + off * s, y, { dash: true }); d.rightAngle(x + off * s, y, 90, 0, 2.2);
      d.text(`${hp} cm`, x + off * s + 1.4, (y + T) / 2, { align: 'left' }); d.text(`${b} cm`, x + b * s / 2, y + 3.6); d.text(`${sl} cm`, x + off * s / 2 - 1.8, (y + T) / 2 - 1.5, { align: 'right' });
      const e = x2 + sh * t; d.poly([[x2, y], [x2 + p * t, y], [e + q * t, U], [e, U]], { fill: SHADE, w: 0.45 }); d.line(e, U, e, y, { dash: true }); d.rightAngle(e, y, 90, 0, 2.2);
      d.text('h cm', e + 1.4, (y + U) / 2, { align: 'left' }); d.text(`${p} cm`, x2 + p * t / 2, y + 3.6); d.text(`${q} cm`, e + q * t / 2, U - 3);
    } }, parts: [
      { t: ['5.09.07', '7.07.01'], q: 'Work out the area of the parallelogram.', marks: 2, unit: 'cm^2', a: `${A} cm^2`, w: [['M1', `Base × height = ${b} × ${hp}`], ['A1', `Area = ${A} cm^2`]] },
      { t: ['7.07.01'], q: 'Work out the perimeter of the parallelogram.', marks: 1, space: 0, unit: 'cm', a: `${2 * (b + sl)} cm` },
      { t: ['6.11.01', '7.07.01'], needs: [0], q: 'Work out h, the height of the trapezium.', marks: 3, space: 32, a: `h = ${h}`, w: [['M1', `Area of trapezium = {1|2} × (${p} + ${q}) × h`], ['M1', `${m} × h = ${A}`], ['A1', `h = ${A} ÷ ${m} = ${h}`]] },
    ] };
  });

  /* ---------- N17 sequences and patterns ---------- */
  /** patterns 1 to 3 in a row. size(n): [w, h] in mm; one(d, n, x, y) draws pattern n with its bottom left corner at x, y */
  const three = (size, one) => { const sz = [1, 2, 3].map(size), col = sz.map(([w]) => Math.max(w, 20)), H = Math.max(...sz.map((z) => z[1])), gap = 12; return { w: col.reduce((a, b) => a + b, 0) + 2 * gap, h: H + 8, draw(d) { let x = 0; for (let n = 1; n <= 3; n++) { one(d, n, x + (col[n - 1] - sz[n - 1][0]) / 2, H + 1); d.text('Pattern ' + n, x + col[n - 1] / 2, H + 5.6, { size: 8.5 }); x += col[n - 1] + gap; } } }; };
  const stick = (d, p, q) => { const f = (t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], a = f(0.09), b = f(0.91); d.line(...a, ...b, { w: 0.9, color: [150, 110, 60] }); };
  const STICKS = [
    { m: 2, c: 1, size: (n) => [4.5 * (n + 1), 8], one(d, n, x, y) { const P = (i) => [x + 4.5 * i, i % 2 ? y - 7.8 : y]; for (let i = 0; i <= n; i++) stick(d, P(i), P(i + 1)); for (let i = 0; i < n; i++) stick(d, P(i), P(i + 2)); } },
    { m: 3, c: 1, size: (n) => [8 * n, 8], one(d, n, x, y) { for (let i = 0; i <= n; i++) { stick(d, [x + 8 * i, y], [x + 8 * i, y - 8]); if (i < n) for (const v of [0, 8]) stick(d, [x + 8 * i, y - v], [x + 8 * i + 8, y - v]); } } },
    { m: 5, c: 1, size: (n) => [11.3 * n, 13], one(d, n, x, y) { const w = 11.26, s = 6.5; for (let i = 0; i < n; i++) { const u = x + w * i, P = [[u, y - s / 2], [u + w / 2, y], [u + w, y - s / 2], [u + w, y - 1.5 * s], [u + w / 2, y - 2 * s], [u, y - 1.5 * s]]; for (let j = 0; j < 6; j++) if (j < 5 || !i) stick(d, P[j], P[(j + 1) % 6]); } } },
    { m: 5, c: 2, size: (n) => [7 * n, 14], one(d, n, x, y) { for (let i = 0; i <= n; i++) for (const v of [0, 7]) stick(d, [x + 7 * i, y - v], [x + 7 * i, y - v - 7]); for (let i = 0; i < n; i++) for (const v of [0, 7, 14]) stick(d, [x + 7 * i, y - v], [x + 7 * i + 7, y - v]); } },
  ];

  RS.paperQ('N17', 'stick-patterns', (r) => {
    const S = r.pick(STICKS), { m, c } = S, k = r.int(4, 6), big = r.int(12, 30), yes = r.chance(0.4), N = m * big + c + (yes ? 0 : r.int(1, m - 1)), rem = (N - c) % m;
    return { q: 'These patterns are made from sticks.', diagram: three(S.size, S.one), parts: [
      { t: ['7.18.07', '6.08.03'], q: `How many sticks are there in Pattern ${k}?`, marks: 1, space: 0, a: `${m * k + c}` },
      { t: ['7.18.03', '7.18.07'], q: 'Write a rule, in terms of n, for the number of sticks in Pattern n.', marks: 2, a: `${m}n + ${c}`, w: [['M1', `${m} more sticks each time, so the rule starts ${m}n`], ['A1', `${m}n + ${c}`]] },
      { t: ['7.18.05'], needs: [1], q: `Is there a pattern with exactly ${N} sticks? Explain how you know.`, marks: 1, space: 15, line: false, a: yes ? `Yes. ${N} ${M} ${c} = ${N - c} and ${N - c} ÷ ${m} = ${big}, so it is Pattern ${big}.` : `No. ${N} ${M} ${c} = ${N - c}, which is not a multiple of ${m}.`, note: yes ? `The mark is for showing that n = ${big} works.` : `Also accept: Pattern ${big} has ${m * big + c} sticks and Pattern ${big + 1} has ${m * big + m + c}, so ${N} is missed out.` },
    ] };
  });

  RS.paperQ('N17', 'tile-border', (r) => {
    const g = r.int(1, 3), s = r.int(0, 1), c = 2 * g + 4 + 2 * s, W = (n) => 2 * n + c, far = r.pick([20, 25, 30, 40, 50]), best = r.int(12, 34), have = W(best) + 1, who = r.name(), t = 4.6;
    const size = (n) => [t * (n + s + 2), t * (g + 2)];
    const one = (d, n, x, y) => { for (let i = 0; i < n + s + 2; i++) for (let j = 0; j < g + 2; j++) { const mid = i && j && i < n + s + 1 && j < g + 1, a = x + t * i, b = y - t * j; d.poly([[a, b], [a + t, b], [a + t, b - t], [a, b - t]], { fill: mid ? [120, 135, 155] : [255, 255, 255], w: 0.3 }); } };
    return { q: 'Each pattern is a block of grey tiles with a border of white tiles.', diagram: three(size, one), parts: [
      { t: ['7.18.07', '6.08.03'], q: 'How many white tiles are there in Pattern 4?', marks: 1, space: 0, a: `${W(4)}` },
      { t: ['7.18.04', '7.18.07'], q: `How many white tiles are there in Pattern ${far}?`, marks: 1, space: 13, a: `${W(far)}`, note: `The number of white tiles is 2 × the pattern number + ${c}.` },
      { t: ['7.18.05', '7.18.07'], q: `${who} has ${have} white tiles and plenty of grey tiles. What is the largest pattern number that ${who} can make?`, marks: 2, a: `Pattern ${best}`, w: [['M1', `${have} ${M} ${c} = ${have - c}, then ${have - c} ÷ 2 = ${F.n((have - c) / 2)}`], ['A1', `Pattern ${best} (it uses ${W(best)} white tiles, with 1 left over)`]], note: 'Listing the numbers of white tiles up to this pattern is also a correct method.' },
    ] };
  });

  RS.paperQ('N17', 'rows-of-dots', (r) => {
    const k = r.int(1, 4), D = (n) => n * (n + k), far = r.pick([10, 11, 12, 20]), m = r.int(6, 9), yes = r.chance(0.5), N = yes ? D(m) : r.int(D(m) + 2, D(m + 1) - 2), s = 4.2;
    const one = (d, n, x, y) => { for (let i = 0; i < n + k; i++) for (let j = 0; j < n; j++) d.circle(x + s * (i + 0.5), y - s * (j + 0.5), 1.25, { fill: [27, 90, 112], color: [27, 90, 112] }); };
    return { q: 'These patterns are made from dots.', diagram: three((n) => [s * (n + k), s * n], one), parts: [
      { t: ['7.18.07'], q: 'How many dots are there in Pattern 4?', marks: 1, space: 0, a: `${D(4)}` },
      { t: ['7.18.07'], q: `How many dots are there in Pattern ${far}?`, marks: 1, space: 13, a: `${D(far)}`, note: `Pattern ${far} has ${far} rows with ${far + k} dots in each row.` },
      { t: ['7.18.05', '7.18.07'], q: `Is there a pattern with exactly ${N} dots? Show how you know.`, marks: 2, space: 20, line: false, a: yes ? `Yes. Pattern ${m} has ${m} × ${m + k} = ${N} dots.` : `No. Pattern ${m} has ${D(m)} dots and Pattern ${m + 1} has ${D(m + 1)}, so ${N} is missed out.`, w: yes ? [['M1', `Works out the dots in a pattern near this size, for example ${m - 1} × ${m - 1 + k} = ${D(m - 1)}`], ['A1', `Yes: Pattern ${m} has ${m} × ${m + k} = ${N} dots`]] : [['M1', `Pattern ${m} has ${m} × ${m + k} = ${D(m)} dots, or Pattern ${m + 1} has ${m + 1} × ${m + 1 + k} = ${D(m + 1)} dots`], ['A1', `${N} is between ${D(m)} and ${D(m + 1)}, so there is no such pattern`]] },
    ] };
  });

  /* ---------- N18 reasoning puzzles ---------- */
  RS.paperQ('N18', 'best-mix-of-packs', (r) => {
    const mixes = (P, test) => { const o = []; for (let x = 0; x <= 20; x++) for (let y = 0; y <= 8; y++) for (let z = 0; z <= 8; z++) { const n = x + P.a * y + P.b * z, c = x * P.p + y * P.pa + z * P.pb; if (test(n, c)) o.push({ x, y, z, n, c }); } return o; };
    let P, N, A, B, cash, ok = false;
    while (!ok) {
      const p = r.int(12, 18) * 5, a = r.pick([3, 4]), b = r.pick([5, 6, 7]); P = { p, a, b, pa: a * p - r.int(2, 8) * 5, pb: b * p - r.int(8, 22) * 5 };
      if (!(P.pb / b < P.pa / a - 2) || P.pb <= P.pa + 40) continue;
      N = r.int(8, 14); cash = r.int(8, 12) * 100;
      const all = mixes(P, (n, c) => n >= N && n <= N + 8 && c <= N * p), low = Math.min(...all.map((m) => m.c)); A = all.filter((m) => m.c === low);
      const fit = mixes(P, (n, c) => c <= cash && c > cash - 2 * p), top = Math.max(...fit.map((m) => m.n)); B = fit.filter((m) => m.n === top);
      ok = A.length === 1 && A[0].n === N && B.length === 1 && [A[0], B[0]].every((m) => m.y && m.z) && Math.floor(cash / P.pb) * P.b !== top && B[0].n !== N && B[0].n <= 20;
    }
    A = A[0]; B = B[0];
    const it = r.pick([['Muffins', 'muffin', 'muffins'], ['Doughnuts', 'doughnut', 'doughnuts'], ['Samosas', 'samosa', 'samosas'], ['Bread rolls', 'bread roll', 'bread rolls']]), n1 = r.name(); let n2; do { n2 = r.name(); } while (n2 === n1);
    const list = (m) => [[m.z, `pack${m.z > 1 ? 's' : ''} of ${P.b}`], [m.y, `pack${m.y > 1 ? 's' : ''} of ${P.a}`], [m.x, m.x > 1 ? 'singles' : 'single']].filter((e) => e[0]).map((e) => e.join(' ')).join(' + ');
    const tot = (m) => [[m.z, P.pb], [m.y, P.pa], [m.x, P.p]].filter((e) => e[0]).map(([c, v]) => money(c * v)).join(' + '), left = cash - B.c;
    return { q: `${it[0]} are sold singly and in packs. You can buy as many of each as you like.`, diagram: { w: 132, h: 15, draw(d) { [[`1 ${it[1]}`, P.p], [`Pack of ${P.a}`, P.pa], [`Pack of ${P.b}`, P.pb]].forEach(([t, v], i) => { const x = 45 * i; d.poly([[x, 0], [x + 41, 0], [x + 41, 14], [x, 14]], { fill: [242, 245, 248] }); d.text(t, x + 20.5, 4.4, { size: 9 }); d.text(money(v), x + 20.5, 9.8, { size: 11, bold: true }); }); } }, parts: [
      { t: ['7.14.06', '5.02.04'], q: `${n1} wants exactly ${N} ${it[2]}. What is the lowest price ${n1} can pay?`, marks: 2, space: 28, a: money(A.c), w: [['M1', `A mix that makes ${N} using both sizes of pack, for example ${list(A)}`], ['A1', `${tot(A)} = ${money(A.c)}`]] },
      { t: ['7.14.06', '5.02.04'], q: `${n2} has ${money(cash)}. What is the greatest number of ${it[2]} ${n2} can buy? Show how.`, marks: 3, space: 40, a: `${B.n} ${it[2]} (${list(B)})`, w: [['M1', 'Works out the cost of a mix that uses packs and is within the money'], ['M1', 'Compares with at least one other mix, or shows that one more cannot be bought'], ['A1', `${list(B)}: ${tot(B)} = ${money(B.c)}`]], note: (left ? `There is ${left < 100 ? left + 'p' : money(left)} left over.` : 'This uses all the money.') + ` No mix of ${B.n + 1} or more costs ${money(cash)} or less.` },
    ] };
  });

  RS.paperQ('N18', 'balancing-scales', (r) => {
    const n = r.int(2, 3), m = r.int(1, 2), b = r.int(5, 14) * 5, Y = r.not(2, 9, [b / 5]) * 5, c = b + Y, X = n * c + m * b, e = r.int(2, 3), cone = e * c - b, w = 72;
    const cube = (d, x, y) => { d.poly([[x - 3.2, y], [x + 3.2, y], [x + 3.2, y - 6.4], [x - 3.2, y - 6.4]], { fill: [150, 180, 205] }); }, ball = (d, x, y) => d.circle(x, y - 3, 3, { fill: [240, 190, 120] });
    const wt = (v) => (d, x, y) => { d.poly([[x - 7, y], [x + 7, y], [x + 5.6, y - 7.4], [x - 5.6, y - 7.4]], { fill: [225, 228, 232] }); d.text(v + ' g', x, y - 3.6, { size: 8 }); };
    const scale = (d, x, L, R) => { const y = 14, side = (cx, S) => { d.line(cx - 16.5, y, cx + 16.5, y, { w: 0.8 }); d.line(cx, y, cx, y + 5, { w: 0.5 }); const W = S.map((f) => (f === cube || f === ball ? 6.4 : 14)), tot = W.reduce((p, q) => p + q, 0); let u = cx - tot / 2; S.forEach((f, i) => { f(d, u + W[i] / 2, y - 0.4); u += W[i]; }); }; side(x + 17, L); side(x + 55, R); d.line(x + 17, y + 5, x + 55, y + 5, { w: 0.8 }); d.poly([[x + 36, y + 5], [x + 41, y + 13], [x + 31, y + 13]], { fill: [200, 206, 214] }); };
    const all = (k, f) => Array(k).fill(f), balls = m > 1 ? `${m} balls` : '1 ball', k = n + m;
    return { q: 'All the cubes have the same mass. All the balls have the same mass. Both scales balance.', diagram: { w: 2 * w + 14, h: 34, draw(d) { scale(d, 0, [...all(n, cube), ...all(m, ball)], [wt(X)]); scale(d, w + 14, [cube], [ball, wt(Y)]); d.text('Scale 1', 36, 30.5, { size: 8.5 }); d.text('Scale 2', w + 50, 30.5, { size: 8.5 }); } }, parts: [
      { t: ['6.08.04', '6.04.04'], q: 'Work out the mass of one ball.', marks: 3, space: 36, unit: 'g', a: `${b} g`, w: [['M1', `Each cube is 1 ball and ${Y} g, so ${n} cubes and ${balls} is ${k} balls and ${n * Y} g`], ['M1', `${k} balls = ${X} ${M} ${n * Y} = ${X - n * Y} g`], ['A1', `1 ball = ${X - n * Y} ÷ ${k} = ${b} g`]], note: 'Trying values is a correct method if both scales are checked.' },
      { t: ['6.08.04', '6.04.04'], needs: [0], q: 'Work out the mass of one cube.', marks: 1, space: 0, unit: 'g', a: `${c} g` },
      { t: ['6.08.04', '6.04.04'], needs: [0, 1], q: `A cone and a ball together balance ${e} cubes. Work out the mass of the cone.`, marks: 1, space: 13, unit: 'g', a: `${cone} g`, note: `${e} × ${c} ${M} ${b} = ${cone}` },
    ] };
  });

  RS.paperQ('N18', 'league-points', (r) => {
    const T = r.int(4, 6), G = T - 1, S = T * G / 2, game = r.pick(['hockey', 'netball', 'football', 'rugby', 'chess']), who = r.pick(['The Hawks', 'The Foxes', 'The Otters', 'The Comets']);
    const rec = []; for (let w = 0; w <= G; w++) for (let d = 0; w + d <= G; d++) rec.push([w, d, G - w - d]);
    const [W, D, L] = r.pick(rec.filter(([w, d]) => w && d && rec.filter(([x, y]) => 3 * x + y === 3 * w + d).length === 1)), pts = 3 * W + D, draws = r.int(Math.max(D, 2), Math.min(S - W - L, S - 2)), tot = 3 * S - draws, s = (n, t) => `${n} ${t}${n === 1 ? '' : 's'}`;
    return { q: `${['Four', 'Five', 'Six'][T - 4]} teams are in a ${game} league. Each team plays every other team once. A team gets 3 points for a win, 1 point for a draw and 0 points for a loss.`, parts: [
      { t: ['5.02.04'], q: 'How many matches are played altogether?', marks: 1, space: 20, a: `${S}`, note: `${Array.from({ length: G }, (_, i) => G - i).join(' + ')} = ${S}, or ${T} × ${G} ÷ 2 = ${S}` },
      { t: ['6.08.04'], q: `${who} play all their matches and get ${pts} points. How many matches do they win, draw and lose?`, marks: 2, space: 24, lines: ['Win', 'Draw', 'Lose'], a: `Win ${W}, draw ${D}, lose ${L}`, w: [['M1', `Wins and draws that make ${pts} points: ${W} × 3 + ${D} × 1`], ['A1', `${s(W, 'win')}, ${s(D, 'draw')} and ${L === 1 ? '1 loss' : L + ' losses'}, which is ${G} matches`]] },
      { t: ['5.02.04', '6.08.04'], needs: [0], q: `At the end, the points of all ${T} teams add up to ${tot}. How many matches were draws?`, marks: 2, space: 28, a: `${draws}`, w: [['M1', `A match with a winner adds 3 points and a draw adds 2`], ['', `With no draws the total is ${S} × 3 = ${3 * S}`], ['A1', `${3 * S} ${M} ${tot} = ${draws}, so ${draws} matches were draws`]], note: `Check: ${draws} × 2 + ${S - draws} × 3 = ${tot}` },
    ] };
  });
})();
