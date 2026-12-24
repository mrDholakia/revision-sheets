/* Unstuck. Copyright (c) 2026 Mr Dholakia. All rights reserved. See LICENSE. */
/* Practice papers, 11+ main paper: slots E16 to E20. */
(function () {
  const RS = window.RS, F = RS.fmt, { axes, RED, SHADE } = RS.PK, M = F.MINUS;
  const LINE = [178, 187, 198], PALE = [236, 240, 245], WARM = [246, 236, 220], INK = [30, 38, 50], WHITE = [255, 255, 255];
  /** repeats make() until it gives something */
  const until = (make) => { for (let i = 0; i < 20000; i++) { const v = make(); if (v) return v; } throw new Error('no version found'); };
  const sum = (l) => l.reduce((a, b) => a + b, 0), cap = (s) => s[0].toUpperCase() + s.slice(1), pt = ([x, y]) => `(${F.n(x)}, ${F.n(y)})`;
  const two = (r) => { const a = r.name(); return [a, until(() => { const b = r.name(); return b !== a && b; })]; };
  const rect = (d, x, y, w, h, o = {}) => d.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], Object.assign({ w: 0.45 }, o));
  const dot = (d, x, y, red) => d.circle(x, y, 0.85, { fill: red ? RED : INK, color: red ? RED : INK });
  /** a table with a shaded top row and first column */
  const table = (rows, ws, rh = 7) => ({ w: sum(ws) + 1, h: rows.length * rh + 1, draw(d) {
    rows.forEach((row, i) => { let x = 0.5; row.forEach((t, j) => {
      rect(d, x, 0.5 + i * rh, ws[j], rh, { fill: i && j ? WHITE : PALE, color: LINE, w: 0.3 });
      d.text(t, j ? x + ws[j] / 2 : x + 2.5, 0.5 + (i + 0.5) * rh, { size: 9.5, bold: !i, align: j ? 'center' : 'left' }); x += ws[j];
    }); });
  } });
  /** how far the point p is from the line between a and b */
  const gap = (p, a, b) => { const u = [b[0] - a[0], b[1] - a[1]], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * u[0] + (p[1] - a[1]) * u[1]) / (u[0] ** 2 + u[1] ** 2))); return Math.hypot(p[0] - a[0] - t * u[0], p[1] - a[1] - t * u[1]); };
  /** the middle of a grid square next to each corner, clear of the sides of the shape and of the axis numbers; null if there is none */
  const spots = (pts, ok) => { const out = pts.map((p) => [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b]) => [p[0] + a / 2, p[1] + b / 2]).filter(ok).map((c) => [c, Math.min(...pts.map((q, i) => gap(c, q, pts[(i + 1) % pts.length])))]).sort((a, b) => b[1] - a[1])[0]); return out.every((s) => s && s[1] > 0.55) ? out.map((s) => s[0]) : null; };

  /* ---------- E16 Coordinates and shapes (3) ---------- */
  RS.paperQ('E16', 'tilted-square', (r) => {
    const { P, L, mid } = until(() => {
      const [a, b] = r.pick([[1, 3], [3, 1], [2, 4], [4, 2], [1, 5], [5, 1]]), A = [r.int(1, 9), r.int(1, 9)], s = r.sign();
      const B = [A[0] + a, A[1] + s * b], C = [B[0] - s * b, B[1] + a], D = [A[0] - s * b, A[1] + a], q = [A, B, C, D], k = r.int(0, 3), P = [0, 1, 2, 3].map((i) => q[(i + k) % 4]), mid = [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2];
      if (P.some((p) => p.some((v) => v < 1 || v > 9)) || [P[1], P[3], mid].some((p) => p[0] === p[1])) return null;
      const L = spots(P, (c) => c.every((v) => v > 0 && v < 10)); return L && { P, L, mid };
    });
    const g = (done) => axes({ x: [0, 10], y: [0, 10], s: 5, plot(d, X, Y) {
      const at = ([x, y]) => [X(x), Y(y)];
      d.poly(P.slice(0, 3).map(at), { open: true, w: 0.5 }); if (done) d.poly([P[2], P[3], P[0]].map(at), { open: true, w: 0.5, color: RED });
      P.forEach((p, i) => { if (i < 3 || done) { dot(d, ...at(p), i === 3); d.text('ABCD'[i], ...at(L[i]), { size: 9, bold: true, color: i === 3 ? RED : undefined }); } });
      if (done) dot(d, ...at(mid), true);
    } });
    const [A, B, C, D] = P, mv = (v, a, b) => (v ? `${Math.abs(v)} ${v > 0 ? a : b}` : ''), way = (p, q) => [mv(q[0] - p[0], 'right', 'left'), mv(q[1] - p[1], 'up', 'down')].join(' and ');
    return { q: 'A, B and C are three corners of a square. Two of its sides are drawn on the grid.', side: true, diagram: g(false), parts: [
      { t: ['5.05.04'], q: 'Write down the coordinates of B.', marks: 1, space: 0, a: pt(B), note: 'The numbers must be in this order.' },
      { t: ['5.05.04', '6.09.05'], q: 'Mark the fourth corner, D, on the grid. Write down its coordinates.', marks: 1, space: 0, lines: ['D ='], a: pt(D), ad: g(true), w: [['B1', `From B to A is ${way(B, A)}, so from C to D is ${way(C, D)}`]], note: 'Give the mark for the correct coordinates, even if D is not marked on the grid.' },
      { t: ['5.05.04'], q: 'The two diagonals of the square cross at M. Write down the coordinates of M.', marks: 1, space: 0, a: pt(mid), w: [['B1', `M is halfway between A ${pt(A)} and C ${pt(C)}`]] },
    ] };
  });

  RS.paperQ('E16', 'plot-name-move', (r) => {
    const NAMES = ['kite', 'parallelogram', 'rhombus', 'trapezium'];
    const kind = r.pick(NAMES), v = until(() => {
      const wide = kind === 'rhombus' || kind === 'kite', x = wide ? r.int(-2, 2) : r.int(-4, 3), y = wide ? r.int(-3, 3) : r.int(-4, 3), f = r.sign(), turn = r.chance(0.5); let q;
      if (wide) { const p = r.int(1, 4), up = r.int(1, 4), dn = kind === 'rhombus' ? up : r.int(1, 6); if (p === up || (kind === 'kite' && (up === dn || p * p === up * dn || p === dn))) return null; q = [[x, y + up], [x + p, y], [x, y - dn], [x - p, y]]; }
      else { const b = r.int(3, 6), h = r.int(2, 5), s = r.int(1, 3), top = kind === 'parallelogram' ? b : r.int(2, 5); if (kind === 'parallelogram' ? b * b === s * s + h * h : top === b ) return null; q = [[x, y], [x + b, y], [x + s + top, y + h], [x + s, y + h]]; if (kind === 'trapezium' && (top > b + 2 || s + top - b === s)) return null; }
      q = q.map(([a, b]) => (turn ? [b, f * a] : [f * a, b])); const k = r.int(0, 3), P = [0, 1, 2, 3].map((i) => q[(i + k) % 4]);
      if (P.some((p) => (p[0] === -1 && p[1] < 0) || p.some((c) => c === 0 || Math.abs(c) > 5)) || P[3][0] === P[3][1] || (P[3][0] > 0 && P[3][1] > 0) || new Set(P.map(([a, b]) => (a > 0) + '' + (b > 0))).size < (wide ? 2 : 3)) return null;
      const L = spots(P, ([a, b]) => (Math.abs(a) < 5 || Math.abs(b) > 1) && b > -5 && (b < 5 || Math.abs(a) > 1) && !(a < 0 && a > -1) && !(b < 0 && b > -1) && !(b > 4 && Math.abs(a) < 1)); if (!L) return null;
      const m = [r.nz(-6, 6), r.nz(-6, 6)], N = [P[0][0] + m[0], P[0][1] + m[1]]; if (Math.abs(m[0]) < 2 || Math.abs(m[1]) < 2 || m[0] === m[1] || N.some((c) => c === 0 || Math.abs(c) > 5) || N[0] === N[1] || (N[0] > 0) === (P[0][0] > 0)) return null;
      return { P, L, m, N };
    }), { P, L, m, N } = v;
    const g = (done) => axes({ x: [-5, 5], y: [-5, 5], s: 5, plot(d, X, Y) {
      const at = ([x, y]) => [X(x), Y(y)]; if (done) d.poly(P.map(at), { w: 0.5, color: RED });
      P.forEach((p, i) => { if (i < 3 || done) { dot(d, ...at(p), i === 3); d.text('ABCD'[i], ...at(L[i]), { size: 9, bold: true, color: i === 3 ? RED : undefined }); } });
    } });
    const why = { kite: 'Two pairs of equal sides that are next to each other, and no parallel sides', parallelogram: 'Two pairs of parallel sides, and the four sides are not all equal', rhombus: 'All four sides are equal and there are no right angles', trapezium: 'Only one pair of parallel sides' }[kind];
    return { q: 'A, B and C are three corners of a shape.', side: true, diagram: g(false), parts: [
      { t: ['6.01.01'], q: `Plot the point D at ${pt(P[3])}. Join A to B, B to C, C to D and D to A.`, marks: 1, space: 0, line: false, a: `D at ${pt(P[3])}, joined up`, ad: g(true), note: 'Give the mark if D is in the right place.' },
      { t: ['6.09.05'], needs: [0], q: `Which name fits the shape best?\n${NAMES.map((n) => `**${n}**`).join(',  ')}`, marks: 1, space: 0, a: cap(kind), w: [['B1', why]] },
      { t: ['5.05.05', '6.01.01'], q: `Every corner of the shape is moved ${Math.abs(m[0])} squares ${m[0] > 0 ? 'right' : 'left'} and ${Math.abs(m[1])} squares ${m[1] > 0 ? 'up' : 'down'}. Without drawing, write down the new coordinates of A.`, marks: 1, space: 0, a: pt(N), w: [['B1', `A starts at ${pt(P[0])}.  ${F.n(P[0][0])} ${m[0] > 0 ? '+' : M} ${Math.abs(m[0])} = ${F.n(N[0])} and ${F.n(P[0][1])} ${m[1] > 0 ? '+' : M} ${Math.abs(m[1])} = ${F.n(N[1])}`]] },
    ] };
  });

  RS.paperQ('E16', 'row-of-rectangles', (r) => {
    const { a, b, w, h, n } = until(() => { const a = r.int(1, 7), b = r.int(1, 7), w = 2 * r.int(1, 4), h = 2 * r.int(2, 5), n = r.pick([8, 10, 12, 20]); return a !== b && w !== h && a + w !== b && a + w / 2 !== b + h / 2 && a + w !== b + h && a + n * w !== b + h && { a, b, w, h, n }; });
    const D = { w: 80, h: 44, draw(d) {
      const x0 = 5, y0 = 40, s = h > w ? 14 : 20, x = (i) => x0 + 9 + i * s, low = 30, top = h > w ? 9 : 17;
      d.line(x0, y0, 76, y0, { w: 0.4 }); d.line(x0, y0, x0, 4, { w: 0.4 }); d.text('x', 78, y0, { size: 9 }); d.text('y', x0, 1.8, { size: 9 }); d.text('0', x0 - 2, y0 + 2, { size: 8 });
      for (let i = 0; i < 3; i++) rect(d, x(i), top, s, low - top, { fill: SHADE });
      dot(d, x(0), low); dot(d, x(1), low); dot(d, x(1), top); d.text(`A ${pt([a, b])}`, x(0) + 1, low + 4, { size: 9 }); d.text('B', x(1), low + 4, { size: 9 }); d.text(`C ${pt([a + w, b + h])}`, x(1), top - 4, { size: 9 });
    } };
    return { q: 'These rectangles are identical. Their sides are parallel to the axes. A, B and C are corners of the first rectangle.', side: true, diagram: D, parts: [
      { t: ['5.05.04'], q: 'Write down the coordinates of B.', marks: 1, space: 0, a: pt([a + w, b]), w: [['B1', 'B is directly below C and level with A']] },
      { t: ['5.05.04'], q: 'M is the point halfway between A and C. Write down the coordinates of M.', marks: 1, space: 0, a: pt([a + w / 2, b + h / 2]), w: [['B1', `Halfway between ${a} and ${a + w} is ${a + w / 2}. Halfway between ${b} and ${b + h} is ${b + h / 2}`]] },
      { t: ['5.05.04'], solo: true, q: `The row is continued until there are ${n} rectangles. Work out the coordinates of the top right corner of the last rectangle.`, marks: 1, space: 0, a: pt([a + n * w, b + h]), w: [['B1', `Each rectangle is ${a + w} ${M} ${a} = ${w} wide, so x = ${a} + ${n} × ${w} = ${a + n * w}. The height does not change`]] },
    ] };
  });

  /* ---------- E17 Area and perimeter (5) ---------- */
  RS.paperQ('E17', 'notch', (r) => {
    const { p, n, x, e, H, W } = until(() => { const p = r.int(2, 6), n = r.int(3, 6), x = r.int(2, 6), H = r.int(6, 11), e = r.int(2, H - 3), W = p + n + x; return new Set([p, n, x, e]).size === 4 && W > H && W <= 15 && H !== n && H !== x && H - e !== x && W * H - n * e !== 2 * (W + H + e) && { p, n, x, e, H, W }; });
    const k = Math.min(62 / W, 36 / H), D = { w: W * k + 14, h: H * k + 11, draw(d) {
      const X = (v) => 12.5 + v * k, Y = (v) => 5.5 + v * k;
      d.poly([[X(0), Y(0)], [X(p), Y(0)], [X(p), Y(e)], [X(p + n), Y(e)], [X(p + n), Y(0)], [X(W), Y(0)], [X(W), Y(H)], [X(0), Y(H)]], { fill: SHADE, w: 0.45 });
      d.text(p + ' cm', X(p / 2), 2.6, { size: 9 }); d.text('x', X(W - x / 2), 2.8, { size: 10 }); d.text(H + ' cm', X(0) - 1.5, Y(H / 2), { size: 9, align: 'right' }); d.text(W + ' cm', X(W / 2), Y(H) + 3.4, { size: 9 });
      d.text(n + ' cm', X(p + n / 2), Y(e) + 3, { size: 9 }); d.text(e + ' cm', X(p + n) - 1.2, Y(e / 2), { size: 9, align: 'right' });
    } };
    return { q: 'A rectangle has a smaller rectangle cut out of its top edge. All the corners are right angles.', side: true, diagram: D, parts: [
      { t: ['5.09.05'], q: 'Work out the length marked x.', marks: 1, space: 0, unit: 'cm', a: `x = ${x} cm`, w: [['B1', `${W} ${M} ${p} ${M} ${n}`]] },
      { t: ['5.09.06'], q: 'Work out the area of the shaded shape.', marks: 2, space: 18, unit: 'cm^2', a: `${W * H - n * e} cm^2`, w: [['M1', `${W} × ${H} = ${W * H} and ${n} × ${e} = ${n * e}, or splits the shape into rectangles`], ['A1', `${W * H} ${M} ${n * e} = ${W * H - n * e}`]] },
      { t: ['5.09.06'], needs: [0], q: 'Work out the perimeter of the shaded shape.', marks: 2, space: 18, unit: 'cm', a: `${2 * (W + H + e)} cm`, w: [['M1', `Adds all eight sides: ${W} + ${H} + ${p} + ${e} + ${n} + ${e} + ${x} + ${H}, or 2 × (${W} + ${H}) + 2 × ${e}`], ['A1', `= ${2 * (W + H + e)}`]], note: 'Follow through from their x for M1.' },
    ] };
  });

  RS.paperQ('E17', 'triangle-in-rectangle', (r) => {
    const { W, H, b, f } = until(() => { const W = r.int(9, 16), H = r.int(6, 12), b = r.int(5, W - 2), s = (W + H) / 2; return Number.isInteger(s) && s <= 12 && W - H >= 2 && b !== H && (b * H) % 2 === 0 && b * H / 2 !== s * s && W * H - b * H / 2 !== s * s && b !== s && { W, H, b, f: r.pick([0.3, 0.4, 0.6, 0.7]) }; });
    const tri = b * H / 2, s = (W + H) / 2, k = Math.min(58 / W, 34 / H), right = r.chance(0.5);
    const D = { w: W * k + 14, h: H * k + 11, draw(d) {
      const X = (v) => (right ? 1 + (W - v) * k : 1 + v * k), y1 = 5.5, y2 = y1 + H * k;
      rect(d, 1, y1, W * k, H * k); d.poly([[X(0), y2], [X(b), y2], [X(b * f), y1]], { fill: SHADE, w: 0.45 });
      d.text(W + ' cm', 1 + W * k / 2, 2.6, { size: 9 }); d.text(H + ' cm', 2.5 + W * k, y1 + H * k / 2, { size: 9, align: 'left' });
      const y = y2 + 1.8; d.line(X(0), y, X(b), y, { w: 0.2 }); d.line(X(0), y - 0.8, X(0), y + 0.8, { w: 0.2 }); d.line(X(b), y - 0.8, X(b), y + 0.8, { w: 0.2 }); d.text(b + ' cm', (X(0) + X(b)) / 2, y2 + 4.4, { size: 9 });
    } };
    return { q: 'A shaded triangle is drawn inside a rectangle. The top corner of the triangle is on the top side of the rectangle.', side: true, diagram: D, parts: [
      { t: ['5.09.07'], q: 'Work out the area of the shaded triangle.', marks: 2, space: 18, unit: 'cm^2', a: `${tri} cm^2`, w: [['M1', `${b} × ${H} = ${b * H}, then ÷ 2`], ['A1', `= ${tri}`]], note: 'The height of the triangle is the same as the height of the rectangle.' },
      { t: ['5.09.04', '5.09.06'], needs: [0], q: 'Work out the area of the rectangle that is **not** shaded.', marks: 1, space: 0, unit: 'cm^2', a: `${W * H - tri} cm^2`, w: [['B1', `${W} × ${H} = ${W * H}, then ${W * H} ${M} ${tri}`]], note: 'Follow through from their answer to part (a).' },
      { t: ['5.09.04'], q: 'A square has the same perimeter as the rectangle. Work out the area of the square.', marks: 2, space: 18, unit: 'cm^2', a: `${s * s} cm^2`, w: [['M1', `Perimeter = 2 × (${W} + ${H}) = ${4 * s}, so each side of the square is ${4 * s} ÷ 4 = ${s}`], ['A1', `${s} × ${s} = ${s * s}`]] },
    ] };
  });

  RS.paperQ('E17', 'joined-squares', (r) => {
    const SHAPES = [[[0, 0], [0, 1], [0, 2], [1, 2], [2, 2]], [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]], [[0, 0], [1, 0], [2, 0], [1, 1], [1, 2]], [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2]], [[0, 0], [2, 0], [0, 1], [1, 1], [2, 1]], [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2]], [[0, 0], [1, 0], [2, 0], [1, 1]], [[0, 0], [1, 0], [1, 1], [2, 1]], [[0, 0], [0, 1], [1, 1], [0, 2], [1, 2], [2, 2]], [[0, 0], [1, 0], [2, 0], [3, 0], [1, 1], [2, 1]]];
    const has = (S, x, y) => S.some((c) => c[0] === x && c[1] === y), around = (S) => sum(S.map(([x, y]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => !has(S, x + a, y + b)).length));
    const { S, s, w, l } = until(() => { const flip = r.chance(0.5), S0 = r.pick(SHAPES), big = Math.max(...S0.map((c) => c[0])), S = S0.map(([x, y]) => (flip ? [big - x, y] : [x, y])), s = r.int(3, 8), A = S.length * s * s, w = r.int(4, 12), l = A / w; return Number.isInteger(l) && l > w && l <= 25 && w !== s && l !== s && A <= 250 && 2 * (l + w) !== around(S) * s && { S, s, w, l }; });
    const p = around(S), A = S.length * s * s, cols = Math.max(...S.map((c) => c[0])) + 1, rows = Math.max(...S.map((c) => c[1])) + 1, k = 12;
    return { q: `This shape is made from ${S.length} identical squares. The perimeter of the shape is ${p * s} cm.`, side: true, diagram: { w: cols * k + 2, h: rows * k + 2, draw(d) { S.forEach(([x, y]) => rect(d, 1 + x * k, 1 + y * k, k, k, { fill: SHADE })); } }, parts: [
      { t: ['5.09.05', '5.09.06'], q: 'Work out the length of one side of a small square.', marks: 2, space: 18, unit: 'cm', a: `${s} cm`, w: [['M1', `There are ${p} equal sides around the outside: ${p * s} ÷ ${p}`], ['A1', `= ${s}`]] },
      { t: ['5.09.04', '5.09.06'], needs: [0], q: 'Work out the area of the whole shape.', marks: 1, space: 0, unit: 'cm^2', a: `${A} cm^2`, w: [['B1', `${s} × ${s} = ${s * s}, then ${S.length} × ${s * s}`]], note: 'Follow through from their length in part (a).' },
      { t: ['5.09.05', '5.09.04'], needs: [1], q: `A rectangle has the same area as this shape. It is ${w} cm wide. Work out the perimeter of the rectangle.`, marks: 2, space: 18, unit: 'cm', a: `${2 * (l + w)} cm`, w: [['M1', `Length = ${A} ÷ ${w} = ${l}`], ['A1', `2 × (${l} + ${w}) = ${2 * (l + w)}`]], note: 'Follow through from their area in part (b) for M1.' },
    ] };
  });

  /* ---------- E18 Percentages and fractions of amounts (4) ---------- */
  RS.paperQ('E18', 'quick-and-backwards', (r) => {
    const v = until(() => {
      const [n, d] = r.pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6], [3, 8], [5, 8], [2, 7], [4, 9]]), u = r.int(4, 12), p = r.pick([20, 30, 40, 60, 70, 80]), A = 10 * r.int(4, 15), q = r.pick([15, 35, 45, 55]), five = r.int(2, 9), all = [n * u, p * A / 100, 20 * five, q / 5 * five];
      return A !== 100 && five !== 5 && new Set([...all, d * u, A]).size === 6 && { n, d, u, p, A, q, five };
    }), { n, d, u, p, A, q, five } = v, part = q / 5 * five;
    return { cols: 2, parts: [
      { t: ['5.04.05'], q: `Work out {${n}|${d}} of ${d * u}`, marks: 1, space: 0, a: String(n * u), w: [['B1', `${d * u} ÷ ${d} = ${u}, then ${u} × ${n}`]] },
      { t: ['5.06.12'], q: `Work out ${p}% of £${A}`, marks: 1, space: 0, a: `£${p * A / 100}`, w: [['B1', `10% is £${A / 10}, then × ${p / 10}`]] },
      { t: ['5.06.13', '5.06.12'], full: true, q: `${q}% of a number is ${part}. What is the number?`, marks: 2, space: 20, a: String(20 * five), w: [['M1', `5% of the number is ${part} ÷ ${q / 5} = ${five}`], ['A1', `100% is 20 × ${five} = ${20 * five}`]], note: `Check: ${q}% of ${20 * five} is ${part}.` },
    ] };
  });

  RS.paperQ('E18', 'sale-tags', (r) => {
    const COST = { Tent: [60, 160], Scooter: [40, 160], Guitar: [60, 160], Jacket: [40, 120], Rucksack: [20, 80], Headphones: [20, 150], Lamp: [20, 60] }, [g, h] = r.shuffle(Object.keys(COST)).slice(0, 2), fits = (x, v) => v >= COST[x][0] && v <= COST[x][1];
    const { P, p, Q, q } = until(() => { const P = 20 * r.int(2, 8), p = r.pick([15, 30, 35, 40, 45]), Q = r.pick([20, 25, 40, 50, 60, 80, 120, 150]), q = r.pick([10, 15, 20, 30, 35, 40, 60]), off = Q * q / 100; return Number.isInteger(off) && P !== 100 && fits(g, P) && fits(h, Q) && p !== q && P !== Q && P * (100 - p) !== Q * (100 - q) && off !== q && { P, p, Q, q }; });
    const a = P * p / 100, b = Q * q / 100, ten = P / 10, how = p % 10 ? `10% is £${ten} and 5% is £${ten / 2}, so ${p}% is £${a}` : `10% is £${ten}, so ${p}% is £${a}`, k = F.gcd(b, Q);
    const The = (x) => (x === 'Headphones' ? 'the headphones' : 'the ' + x.toLowerCase());
    return { q: 'The table shows two things in a shop’s sale.', diagram: table([['', 'Normal price', 'Reduction', 'Sale price'], [g, '£' + P, p + '%', '?'], [h, '£' + Q, '?', '£' + (Q - b)]], [32, 30, 30, 30]), parts: [
      { t: ['5.06.12', '5.06.13'], q: `Work out the sale price of ${The(g)}.`, marks: 2, space: 18, a: `£${P - a}`, w: [['M1', `${how}. Or finds ${100 - p}% of £${P}`], ['A1', `£${P} ${M} £${a} = £${P - a}`]] },
      { t: ['5.06.13'], q: `By what percentage has the price of ${The(h)} been reduced?`, marks: 2, space: 18, unit: '%', a: `${q}%`, w: [['M1', `£${Q} ${M} £${Q - b} = £${b}, so the reduction is {${b}|${Q}} of the normal price`], ['A1', `${k > 1 ? `{${b}|${Q}} = {${b / k}|${Q / k}} = ` : `{${b}|${Q}} = `}${q}%`]] },
    ] };
  });

  RS.paperQ('E18', 'the-rest', (r) => {
    const [place, all, A, B, C] = r.pick([['A library van carries', 'books', 'are story books', 'are about animals', 'are about space'], ['A garden centre has', 'plants', 'are roses', 'are ferns', 'are tulips'], ['A sports club has', 'members', 'play tennis', 'play hockey', 'play cricket'], ['A bakery makes', 'rolls', 'are cheese rolls', 'are plain rolls', 'are seeded rolls'], ['A farm has', 'animals', 'are sheep', 'are goats', 'are cows']]);
    const { n, d, p, T, c, g } = until(() => {
      const [n, d] = r.pick([[1, 3], [2, 3], [1, 4], [2, 5], [3, 5], [1, 6], [3, 8], [5, 8], [3, 10]]), p = r.pick([10, 15, 20, 25, 30, 40]), T = 20 * r.int(4, 18), a = T * n / d, b = T * p / 100, c = T - a - b, g = F.gcd(c, T);
      return Number.isInteger(a) && Number.isInteger(b) && c > 0 && T / g <= 20 && T % 11 && T % 13 && T % 17 && new Set([a, b, c]).size === 3 && g > 1 && T !== 100 && 100 * n !== p * d && { n, d, p, T, c, g };
    }), a = T * n / d, b = T * p / 100;
    return { q: `${place} ${T} ${all}. {${n}|${d}} of the ${all} ${A}, ${p}% ${B} and the rest ${C}.`, parts: [
      { t: ['5.04.05'], q: `How many of the ${all} ${A}?`, marks: 1, space: 0, a: String(a), w: [['B1', n > 1 ? `${T} ÷ ${d} = ${T / d}, then ${T / d} × ${n}` : `${T} ÷ ${d}`]] },
      { t: ['5.06.13', '5.06.12'], needs: [0], q: `How many of the ${all} ${C}?`, marks: 2, space: 18, a: String(c), w: [['M1', `${p}% of ${T} = ${b}`], ['A1', `${T} ${M} ${a} ${M} ${b} = ${c}`]], note: 'Follow through from their answer to part (a) for M1.' },
      { t: ['5.04.03'], needs: [1], q: `What fraction of the ${all} ${C}? Give your answer in its simplest form.`, marks: 1, space: 0, a: F.frac(c, T), w: [['B1', `{${c}|${T}} = ${F.frac(c, T)}`]], note: 'Follow through from their answer to part (b).' },
    ] };
  });

  /* ---------- E19 Ratio and proportion (4) ---------- */
  RS.paperQ('E19', 'smoothie-recipe', (r) => {
    const [fruit, cost] = r.pick([['strawberries', 'g'], ['mango', 'g'], ['raspberries', 'g'], ['blueberries', 'g']]), liquid = r.pick(['milk', 'yoghurt', 'apple juice']), who = r.name();
    const { n, f, l, m, k, x } = until(() => { const n = r.pick([4, 5, 6]), f = r.pick([20, 25, 30, 35, 40, 45]), l = r.pick([40, 50, 60, 70, 80, 90]), m = r.not(3, 15, [n, 2 * n, 3 * n]), k = r.int(7, 14), x = 10 * r.int(1, l / 10 - 1), have = l * k + x; return have % 50 === 0 && have <= 1000 && k % n && k !== m && { n, f, l, m, k, x }; });
    const have = l * k + x;
    return { q: `This recipe makes ${n} glasses of smoothie.`, side: true, diagram: table([['Ingredient', 'Amount'], [cap(fruit), `${f * n} ${cost}`], [cap(liquid), `${l * n} ml`], ['Honey', `${n} spoons`]], [32, 26], 6.5), parts: [
      { t: ['5.16.03'], q: `How many grams of ${fruit} are needed for ${m} glasses?`, marks: 2, space: 18, unit: 'g', a: `${f * m} g`, w: [['M1', `One glass needs ${f * n} ÷ ${n} = ${f} g`], ['A1', `${f} × ${m} = ${f * m}`]] },
      { t: ['5.16.03', '5.02.08'], q: `${who} has ${have} ml of ${liquid} and plenty of everything else. What is the largest number of full glasses ${who} can make?`, marks: 2, space: 18, unit: 'glasses', a: `${k} glasses`, w: [['M1', `One glass needs ${l * n} ÷ ${n} = ${l} ml, then ${have} ÷ ${l}`], ['A1', `${k} × ${l} = ${k * l}, which leaves ${x} ml. This is not enough for another glass, so ${k}`]], note: 'Do not give the A1 for an answer that is not a whole number.' },
    ] };
  });

  RS.paperQ('E19', 'wall-tiles', (r) => {
    const { p, q, k, j } = until(() => { const [p, q] = r.pick([[2, 3], [3, 5], [2, 5], [3, 7], [4, 5], [3, 4], [2, 7], [5, 7], [4, 7], [5, 8]]), k = r.int(4, 9), j = r.int(4, 12); return j !== k && (p + q) * j <= 120 && (q - p) * j !== q * k && (p + q) * j !== q * k && (q - p) * j !== (p + q) * k && (q - p) * j >= 6 && { p, q, k, j }; }), [c1, c2] = r.shuffle(['yellow', 'blue', 'white', 'green', 'grey']).slice(0, 2), t = p + q, diff = (q - p) * j;
    return { q: `A wall is covered with ${c1} tiles and ${c2} tiles. The ratio of ${c1} tiles to ${c2} tiles is ${p} : ${q}.`, parts: [
      { t: ['5.16.01'], q: `What fraction of the tiles are ${c1}?`, marks: 1, space: 0, a: `{${p}|${t}}`, w: [['B1', `${p} parts out of ${p} + ${q} = ${t}`]] },
      { t: ['5.16.03'], q: `There are ${t * k} tiles on the wall. How many of them are ${c2}?`, marks: 1, space: 0, a: String(q * k), w: [['B1', `${t * k} ÷ ${t} = ${k}, then ${q} × ${k}`]] },
      { t: ['5.16.03'], q: `Another wall uses the same ratio of ${c1} tiles to ${c2} tiles. It has ${diff} more ${c2} tiles than ${c1} tiles. How many tiles are there on this wall altogether?`, marks: 2, space: 20, a: String(t * j), w: [['M1', q - p > 1 ? `The difference is ${q} ${M} ${p} = ${q - p} parts, so one part is ${diff} ÷ ${q - p} = ${j}` : `The difference is ${q} ${M} ${p} = 1 part, so one part is ${j}`], ['A1', `${t} parts: ${t} × ${j} = ${t * j}`]] },
    ] };
  });

  RS.paperQ('E19', 'two-maps', (r) => {
    const [A, B] = r.shuffle(['a castle', 'a lake', 'a village', 'a lighthouse', 'a farm', 'a harbour']).slice(0, 2), The = (s) => s.replace(/^a /, 'the ');
    const { k, d, h, u, a, b } = until(() => { const k = r.pick([2, 4, 6, 8]), d = r.int(3, 12), h = 2 * r.int(2, 9) + 1, u = r.pick([3, 5, 7]), a = 2 * r.int(2, 5), b = 2 * r.int(3, 9); return (k * h) % 2 === 0 && h !== 2 * d && b > a && b % a && 2 * d !== b && k * d !== k * h / 2 && Math.abs(k * h / 2 - k * d) > 1 && u * b / 2 !== k * d && u !== 2 * k && { k, d, h, u, a, b }; });
    return { parts: [
      { t: ['6.10.03'], own: true, pre: `On a map, 1 cm stands for ${k} km.`, q: `${cap(A)} and ${B} are ${d} cm apart on the map. What is the real distance between them?`, marks: 1, space: 0, unit: 'km', a: `${d * k} km`, w: [['B1', `${d} × ${k}`]] },
      { t: ['6.10.03'], needs: [0], q: `The real distance from ${The(A)} to a station is ${k * h / 2} km. How far apart are they on the same map?`, marks: 1, space: 0, unit: 'cm', a: `${h / 2} cm`, w: [['B1', `${k * h / 2} ÷ ${k}`]] },
      { t: ['6.10.03', '5.16.03'], own: true, q: `On a different map, ${a} cm stands for ${u * a / 2} km. How many kilometres does ${b} cm stand for on this map?`, marks: 2, space: 20, unit: 'km', a: `${u * b / 2} km`, w: [['M1', `2 cm stands for ${u} km, or 1 cm stands for ${F.n(u / 2)} km`], ['A1', `${b / 2} × ${u} = ${u * b / 2}`]] },
    ] };
  });

  /* ---------- E20 Probability (4) ---------- */
  const PROB = ['6.05.04'], EQUAL = 'Accept a fraction that is not simplified, or an equal decimal or percentage. Do not accept “out of” or a ratio.';
  /** a spinner with these words in its sections (null: empty) */
  const spinner = (d, cx, cy, R, v, red) => {
    const at = (a, k) => [cx + k * Math.cos(a * Math.PI / 180), cy - k * Math.sin(a * Math.PI / 180)], n = v.length; d.circle(cx, cy, R, { w: 0.45, fill: PALE });
    v.forEach((x, i) => { d.line(cx, cy, ...at(90 - i * 360 / n, R), { w: 0.4 }); if (x != null) d.text(String(x), ...at(90 - (i + 0.5) * 360 / n, R * 0.74), { size: 10.5, bold: true, color: red ? RED : undefined }); });
    d.circle(cx, cy, 1.2, { fill: INK });
  };

  RS.paperQ('E20', 'fill-the-spinner', (r) => {
    const { n, v, one, big } = until(() => { const n = r.pick([8, 10, 12]), v = Array.from({ length: n }, () => r.int(1, 6)), cnt = (f) => v.filter(f).length; if (v.some((x, i) => x === v[(i + 1) % n]) || new Set(v).size < 4) return null;
      const one = r.pick(v), big = r.int(2, 5), a = cnt((x) => x === one), b = cnt((x) => x > big); return a >= 2 && a <= n / 2 && b >= 2 && b < n - 1 && a !== b && F.gcd(b, n) > 1 && { n, v, one, big }; }), cnt = (f) => v.filter(f).length, c1 = cnt((x) => x === one), c2 = cnt((x) => x > big);
    const { a, k, c } = until(() => { const a = r.int(2, n / 2), k = r.int(2, 4), c = (n - a) / (k + 1); return Number.isInteger(c) && F.gcd(a, n) > 1 && c * k !== a && { a, k, c }; }), L = r.shuffle(['A', 'B', 'C']), times = { 2: 'twice', 3: 'three times', 4: 'four times' }[k];
    const fill = [...Array(a).fill(L[0]), ...Array(c * k).fill(L[1]), ...Array(c).fill(L[2])];
    return { q: `Spinner 1 and Spinner 2 each have ${n} equal sections.`, diagram: { w: 116, h: 44, draw(d) { spinner(d, 26, 19, 18.5, v); spinner(d, 90, 19, 18.5, Array(n).fill(null)); d.text('Spinner 1', 26, 41.5, { size: 9 }); d.text('Spinner 2', 90, 41.5, { size: 9 }); } }, parts: [
      { t: PROB, q: `Spinner 1 is spun once. What is the probability that it lands on ${one}?`, marks: 1, space: 0, a: F.frac(c1, n), w: [['B1', `${c1} of the ${n} sections show ${one}`]], note: EQUAL },
      { t: PROB, q: `Spinner 1 is spun once. What is the probability that it lands on a number greater than ${big}?`, marks: 1, space: 0, a: F.frac(c2, n), w: [['B1', `${c2} of the ${n} sections: {${c2}|${n}} = ${F.frac(c2, n)}`]], note: EQUAL },
      { t: PROB, q: `Write A, B or C in each section of Spinner 2 so that:\n•  the probability of landing on ${L[0]} is ${F.frac(a, n)}\n•  landing on ${L[1]} is ${times} as likely as landing on ${L[2]}\n•  each letter is used at least once.`, marks: 2, space: 0, line: false, a: ['A', 'B', 'C'].map((x) => `${fill.filter((y) => y === x).length} sections with ${x}`).join(', ').replace(/\b1 sections/, '1 section'), ad: { w: 40, h: 39, draw(d) { spinner(d, 20, 19.5, 18.5, fill, true); } }, w: [['B1', `${F.frac(a, n)} of ${n} is ${a}, so ${a} sections with ${L[0]}`], ['B1', `The other ${n - a} sections: ${c * k} with ${L[1]} and ${c} with ${L[2]}`]], note: `The letters can be in any order. For the second mark, follow through if ${L[1]} is on ${times} as many sections as ${L[2]}.` },
    ] };
  });

  RS.paperQ('E20', 'marbles-in-a-bag', (r) => {
    const [c1, c2, c3] = r.shuffle(['red', 'blue', 'green', 'yellow', 'purple']).slice(0, 3), who = r.name();
    const { n, d, u, T, b } = until(() => { const [n, d] = r.pick([[1, 3], [1, 4], [1, 5], [2, 5], [1, 6], [3, 8], [3, 10]]), u = r.int(2, 6), T = d * u, a = n * u, b = r.int(3, T - a - 2), c = T - a - b, add = T - 2 * a; return T >= 12 && T <= 40 && T !== 20 && c >= 2 && F.gcd(c, T) > 1 && new Set([a, b, c, add]).size === 4 && { n, d, u, T, b }; }), a = n * u, c = T - a - b, rest = T - a;
    return { q: `A bag contains ${T} marbles. They are ${c1}, ${c2} or ${c3}. ${who} takes one marble without looking. The probability that it is ${c1} is {${n}|${d}}.`, parts: [
      { t: PROB, q: `How many ${c1} marbles are in the bag?`, marks: 1, space: 0, a: String(a), w: [['B1', `{${n}|${d}} of ${T}`]] },
      { t: PROB, needs: [0], q: `There are ${b} ${c2} marbles. What is the probability that ${who} takes a ${c3} marble?`, marks: 1, space: 0, a: F.frac(c, T), w: [['B1', `${T} ${M} ${a} ${M} ${b} = ${c} ${c3} marbles, so {${c}|${T}} = ${F.frac(c, T)}`]], note: `${EQUAL} Follow through from their answer to part (a).` },
      { t: PROB, needs: [0], q: `${who} puts the marble back. Then some more ${c1} marbles are added to the bag. The probability of taking a ${c1} marble is now {1|2}. How many ${c1} marbles were added?`, marks: 2, space: 20, a: String(rest - a), w: [['M1', `${T} ${M} ${a} = ${rest} marbles are not ${c1}, so there must be ${rest} ${c1} marbles now`], ['A1', `${rest} ${M} ${a} = ${rest - a}`]], note: `Check: ${rest} out of ${2 * rest} is {1|2}. Follow through from their answer to part (a) for M1.` },
    ] };
  });

  RS.paperQ('E20', 'card-game', (r) => {
    const s = r.pick([1, 11, 21, 31]), v = Array.from({ length: 10 }, (_, i) => s + i), prime = (x) => { for (let i = 2; i * i <= x; i++) if (x % i === 0) return false; return x > 1; };
    const E = [['a prime number', prime], ['a square number', (x) => Number.isInteger(Math.sqrt(x))], ...[3, 4, 5, 6, 7].map((k) => ['a multiple of ' + k, (x) => x % k === 0]), ...[2, 3, 4, 7, 8].map((k) => [`a number less than ${s + k}`, (x) => x < s + k]), ...[1, 2, 5, 6, 7].map((k) => [`a number greater than ${s + k}`, (x) => x > s + k]), ['a factor of 24', (x) => 24 % x === 0], ['an odd number', (x) => x % 2 === 1], ['an even number', (x) => x % 2 === 0]].map(([t, f]) => ({ t, on: v.filter(f) }));
    const fair = r.chance(0.5), size = (e) => e.on.length, plain = /less|greater/;
    const pairs = E.flatMap((c) => E.map((d) => [c, d])).filter(([c, d]) => size(c) >= 2 && size(d) >= 2 && !c.on.some((x) => d.on.includes(x)) && !(plain.test(c.t) && plain.test(d.t)) && !(/odd|even/.test(c.t) && /odd|even/.test(d.t))), some = pairs.filter(([c, d]) => (size(c) === size(d)) === fair);
    const [w1, w2] = r.pick(some), [e1, e2] = until(() => { const [a, b] = r.shuffle(E.filter((e) => e.t !== w1.t && e.t !== w2.t)); return size(a) >= 2 && size(a) <= 4 && !plain.test(a.t) && size(b) >= 1 && size(b) !== 5 && size(b) !== size(a) && size(b) < 10 && [a, b]; });
    const [A, B] = two(r), k2 = size(e2), n1 = size(w1), n2 = size(w2), best = n1 > n2 ? A : B, list = (l) => l.join(', ');
    const scale = (done) => ({ w: 108, h: 15, draw(d) { const X = (k) => 4 + 10 * k, y = 9; d.line(X(0), y, X(10), y, { w: 0.45 }); for (let k = 0; k <= 10; k++) d.line(X(k), y - 1.4, X(k), y + 1.4, { w: k % 10 ? 0.3 : 0.5 }); d.text('0', X(0), y + 4, { size: 9 }); d.text('1', X(10), y + 4, { size: 9 }); if (done) { d.line(X(k2), 1, X(k2), y - 2, { w: 0.6, color: RED }); d.poly([[X(k2) - 1.3, y - 4], [X(k2), y - 1.8], [X(k2) + 1.3, y - 4]], { open: true, w: 0.6, color: RED }); } } });
    return { q: 'These ten cards are mixed up and placed face down. One card is picked without looking.', diagram: { w: 118, h: 12, draw(d) { v.forEach((x, i) => { rect(d, 0.5 + i * 12, 0.5, 9, 11, { fill: PALE, w: 0.35 }); d.text(String(x), 5 + i * 12, 6, { size: 10.5, bold: true }); }); } }, parts: [
      { t: PROB, q: `What is the probability of picking ${e1.t}?`, marks: 1, space: 0, a: F.frac(size(e1), 10), w: [['B1', `The cards ${list(e1.on)}: {${size(e1)}|10}${size(e1) % 2 ? '' : ' = ' + F.frac(size(e1), 10)}`]], note: EQUAL },
      { t: ['6.05.02'], q: `Draw an arrow on the scale to show the probability of picking ${e2.t}.`, marks: 1, space: 0, line: false, diagram: scale(false), ad: scale(true), a: `Arrow at {${k2}|10}`, w: [['B1', `${k2} of the 10 cards: ${list(e2.on)}`]] },
      { t: ['6.05.03', '6.05.04'], q: `In a game, ${A} wins if the card is ${w1.t}. ${B} wins if the card is ${w2.t}. Is the game fair to both players? Explain your answer.`, marks: 2, space: 15, line: false, a: fair ? `Yes. They each have ${n1} winning cards out of 10.` : `No. ${A} has ${n1} winning cards and ${B} has ${n2}, so ${best} is more likely to win.`, w: [['B1', `${A} wins with ${list(w1.on)} (${n1} cards). ${B} wins with ${list(w2.on)} (${n2} cards)`], ['B1', fair ? 'Yes, because the chances are equal' : 'No, because the chances are not equal']], note: 'For the second mark, follow through from their numbers of cards.' },
    ] };
  });
})();
