/* Unstuck. Copyright (c) 2026 Mr Dholakia. All rights reserved. See LICENSE. */
/* Practice papers, Foundation calculator: slots G13 to G18. */
(function () {
  const RS = window.RS, F = RS.fmt, { regular, RED, SHADE } = RS.PK, M = F.MINUS;
  const LINE = [178, 187, 198], INK = [30, 38, 50], WHITE = [255, 255, 255];
  const NAME = { 3: 'triangle', 4: 'square', 5: 'pentagon', 6: 'hexagon', 7: 'heptagon', 8: 'octagon', 9: 'nonagon', 10: 'decagon', 12: '12-sided polygon' };
  const an = (n) => (n === 8 ? 'an ' : 'a ') + NAME[n];
  const rad = (a) => a * Math.PI / 180, sum = (l) => l.reduce((a, b) => a + b, 0), num = (v) => F.n(F.round(v, 4)), pence = (p) => F.money(p / 100);
  const pounds = (p) => (p % 100 ? pence(p) : '£' + p / 100), price = (p) => (p < 100 ? p + 'p' : pence(p));
  const until = (make) => { for (let i = 0; i < 5000; i++) { const v = make(); if (v) return v; } throw new Error('no version found'); };
  /** the start of a long decimal as a calculator shows it, cut off, not rounded */
  const cut = (v, dp = 3) => (Math.floor(v * 10 ** dp) / 10 ** dp).toFixed(dp) + '…';
  /** true if v is well away from a rounding boundary at dp places */
  const clear = (v, dp) => Math.abs(((v * 10 ** dp) % 1) - 0.5) > 0.06;
  const dim = (d, x1, y1, x2, y2) => { d.line(x1, y1, x2, y2, { w: 0.2 }); const v = Math.abs(x1 - x2) < 0.01; for (const [x, y] of [[x1, y1], [x2, y2]]) v ? d.line(x - 1, y, x + 1, y, { w: 0.2 }) : d.line(x, y - 1, x, y + 1, { w: 0.2 }); };
  /** a table. rows of text, ws: column widths. o: { head: first row shaded, side: first column shaded, red: ['1,2'] cells in red } */
  const table = (rows, ws, o = {}) => {
    const rh = o.rh || 7, W = sum(ws);
    return { w: W + 1, h: rows.length * rh + 1, draw(d) {
      rows.forEach((row, i) => { let x = 0.5; row.forEach((t, j) => {
        const y = 0.5 + i * rh, dark = (o.head && i === 0) || (o.side && j === 0), red = (o.red || []).includes(i + ',' + j);
        d.poly([[x, y], [x + ws[j], y], [x + ws[j], y + rh], [x, y + rh]], { fill: dark ? [236, 240, 245] : WHITE, color: LINE, w: 0.3 });
        if (t !== '') { const left = o.left && o.left.includes(j); d.text(String(t), left ? x + 2.5 : x + ws[j] / 2, y + rh / 2, { size: 9, bold: dark && o.head && i === 0, align: left ? 'left' : 'center', color: red ? RED : INK }); }
        x += ws[j];
      }); });
    } };
  };
  /** the label of the angle between directions a0 and a1 (degrees) at (x, y) */
  const angle = (d, x, y, a0, a1, text, dist, r = 4) => { const m = rad((a0 + a1) / 2); d.arc(x, y, r, a0, a1); d.text(text, x + dist * Math.cos(m), y - dist * Math.sin(m), { size: 9 }); };
  const far = (deg, wide = 9) => Math.max(wide, 3.9 / Math.sin(rad(Math.min(deg, 180) / 2)));

  /* ---------- G13 Symmetry and polygons (5) ---------- */
  RS.paperQ('G13', 'four-shapes', (r) => {
    const f = r.sign(), box = (p) => p.map(([x, y]) => [x * f, y]), n = r.pick([5, 6, 8]);
    const poly = { k: 'reg', lines: n, order: n, pts: regular(n, 0, 0, 1, n === 5 ? 90 : n === 6 ? 0 : 22.5) };
    const one = { k: 'one', lines: 1, order: 1, pts: r.pick([[[0, -0.95], [0.7, -0.35], [0, 1], [-0.7, -0.35]], [[-0.5, -0.65], [0.5, -0.65], [1.1, 0.65], [-1.1, 0.65]], box([[-1.1, -0.3], [0.1, -0.3], [0.1, -0.8], [1.1, 0], [0.1, 0.8], [0.1, 0.3], [-1.1, 0.3]]), [[0, -0.95], [0.6, 0.85], [-0.6, 0.85]]]) };
    const two = { k: 'two', lines: 2, order: 2, pts: r.pick([[[-1.1, -0.55], [1.1, -0.55], [1.1, 0.55], [-1.1, 0.55]], [[0, -0.7], [1.15, 0], [0, 0.7], [-1.15, 0]]]) };
    const none = { k: 'none', lines: 0, order: 2, pts: r.pick([box([[-0.5, -0.6], [1.15, -0.6], [0.5, 0.6], [-1.15, 0.6]]), box([[-1, -0.9], [0.35, -0.9], [0.35, 0.3], [1, 0.3], [1, 0.9], [-0.35, 0.9], [-0.35, -0.3], [-1, -0.3]])]) };
    const S = r.shuffle([poly, one, two, none]), L = 'ABCD', at = (s) => L[S.indexOf(s)], ask = [one, two].sort((a, b) => S.indexOf(a) - S.indexOf(b));
    const dia = { w: 150, h: 28, draw(d) { S.forEach((s, i) => { const x = 18 + i * 38; d.poly(s.pts.map(([a, b]) => [x + a * 10, 11 + b * 10]), { fill: SHADE, w: 0.45 }); d.text(L[i], x, 25.5, { size: 9.5, bold: true }); }); } };
    return { q: `Here are four shapes. They are drawn accurately. Shape ${at(poly)} is regular.`, diagram: dia, parts: [
      { t: ['5.09.01'], q: `Write down the name of shape ${at(poly)}.`, marks: 1, space: 0, a: `${n === 8 ? 'Octagon' : n === 6 ? 'Hexagon' : 'Pentagon'}`, note: `It has ${n} sides. The word “regular” is not needed. Ignore spelling if the meaning is clear.` },
      { t: ['5.05.01'], q: 'How many lines of symmetry does each of these shapes have?', marks: 2, space: 0, lines: ask.map((s) => 'Shape ' + at(s)), a: ask.map((s) => `Shape ${at(s)}: ${s.lines}`).join(',  '), w: ask.map((s) => ['B1', `Shape ${at(s)} has ${s.lines}`]) },
      { t: ['5.05.03'], q: `What is the order of rotational symmetry of shape ${at(poly)}?`, marks: 1, space: 0, a: `${n}`, note: `It fits onto itself ${n} times in one full turn.` },
      { t: ['5.05.01', '5.05.03'], q: 'Which shape has **no** lines of symmetry?', marks: 1, space: 0, a: `Shape ${at(none)}`, note: 'It has rotational symmetry of order 2, but no mirror lines.' },
    ] };
  });

  RS.paperQ('G13', 'other-half', (r) => {
    const flat = r.chance(0.4), cols = 5, rows = 8, s = 5.5;
    // half a shape: out from the mirror line and back, in squares: [distance from the line, place along it]
    const half = until(() => {
      const ys = [r.int(0, 1), r.int(2, 3), r.int(4, 5), r.int(7, 8)], x = [r.int(0, 2), r.int(1, 5), r.int(1, 5), r.int(0, 2)];
      if (x[1] === x[2] || Math.max(...x) < 4 || x[0] + x[3] === 0) return null;
      const p = []; if (x[0]) p.push([0, ys[0]]); x.forEach((v, i) => p.push([v, ys[i]])); if (x[3]) p.push([0, ys[3]]);
      const turn = (a, b, c) => (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
      return p.every((_, i) => i < 1 || i > p.length - 2 || turn(p[i - 1], p[i], p[i + 1]) !== 0) && p;
    });
    const W = flat ? rows : 2 * cols, H = flat ? 2 * cols : rows, f = r.sign();
    const g = (done) => ({ w: W * s + (flat ? 6 : 1), h: H * s + (flat ? 1 : 5), draw(d) {
      const y0 = flat ? 0.5 : 2.5, x0 = flat ? 3 : 0.5, P = (sg) => ([a, b]) => (flat ? [x0 + b * s, y0 + (cols + sg * a) * s] : [x0 + (cols + sg * a) * s, y0 + b * s]);
      for (let i = 0; i <= W; i++) d.line(x0 + i * s, y0, x0 + i * s, y0 + H * s, { color: LINE, w: 0.2 });
      for (let j = 0; j <= H; j++) d.line(x0, y0 + j * s, x0 + W * s, y0 + j * s, { color: LINE, w: 0.2 });
      d.poly(half.map(P(f)), { open: true, w: 0.7 }); if (done) d.poly(half.map(P(-f)), { open: true, w: 0.7, color: RED });
      if (flat) d.line(x0 - 2.5, y0 + cols * s, x0 + W * s + 2.5, y0 + cols * s, { dash: true, w: 0.55 }); else d.line(x0 + cols * s, y0 - 2, x0 + cols * s, y0 + H * s + 2, { dash: true, w: 0.55 });
    } });
    const n = r.pick([5, 6, 7, 8, 9, 10]), m = r.pick([5, 6, 8, 9, 10, 12].filter((k) => k !== n));
    return { parts: [
      { own: true, t: ['5.05.02', '5.05.06'], q: 'The dashed line is a line of symmetry. Complete the shape.', marks: 2, space: 0, diagram: g(false), a: 'As drawn', w: [['B2', 'The whole of the other half is correct'], ['', 'Give B1 if at least two corners off the mirror line are in the right place']], note: 'Each corner and its partner are the same distance from the dashed line.', ad: g(true) },
      { own: true, t: ['5.05.01'], q: `How many lines of symmetry does a regular ${NAME[n]} have?`, marks: 1, space: 0, a: `${n}`, note: `A regular shape has as many lines of symmetry as sides. A ${NAME[n]} has ${n} sides.`.replace('A octagon', 'An octagon') },
      { own: true, t: ['7.11.03'], q: `The exterior angles of any polygon add up to 360°. Work out the size of one exterior angle of a regular ${m === 12 ? 'polygon with 12 sides' : NAME[m]}.`, marks: 2, unit: '°', a: `${360 / m}°`, w: [['M1', `360 ÷ ${m}`], ['A1', `= ${360 / m}`]] },
    ] };
  });

  RS.paperQ('G13', 'which-quadrilateral', (r) => {
    const clue = { square: 'I have 4 equal sides and 4 right angles.', rectangle: 'I have 4 right angles, but my 4 sides are not all equal.', rhombus: 'I have 4 equal sides, but I have no right angles.', parallelogram: 'I have two pairs of parallel sides, but no lines of symmetry.', kite: 'I have exactly one line of symmetry and no parallel sides.', trapezium: 'I have only one pair of parallel sides.' };
    const all = r.shuffle(Object.keys(clue)), L = 'ABCDEF', easy = r.pick(['square', 'rectangle', 'rhombus']), hard = r.shuffle(['parallelogram', 'kite', 'trapezium']).slice(0, 2), at = (k) => L[all.indexOf(k)];
    const n = r.pick([5, 6, 8, 10]), side = r.int(2, 9) + r.pick([0.5, 0.2, 0.4]), k = r.pick([5, 6, 8].filter((v) => v !== n)), ok = r.chance(0.5), said = ok ? k : k === 5 ? 1 : k / 2;
    const part = (key) => ({ t: ['6.09.05', '7.11.01'], q: `“${clue[key]}”`, marks: 1, space: 0, a: `${at(key)} (${key})`, note: `Accept the word “${key}”.` });
    return { q: 'Here are the names of six shapes, each with a letter. Read each clue. Write the letter of the shape.', diagram: table([[...L], all], [25, 25, 25, 25, 25, 25], { head: true }), parts: [
      part(easy), part(hard[0]), part(hard[1]),
      { own: true, t: ['7.07.01'], q: `Each side of a regular ${NAME[n]} is ${num(side)} cm long. Work out its perimeter.`, marks: 1, space: 0, unit: 'cm', a: `${n} × ${num(side)} = ${num(n * side)} cm` },
      { own: true, t: ['5.05.01'], q: `True or false? “A regular ${NAME[k]} has exactly ${said} line${said === 1 ? '' : 's'} of symmetry.”`, marks: 1, space: 0, a: ok ? 'True' : 'False', note: `A regular ${NAME[k]} has ${k} lines of symmetry.` },
    ] };
  });

  /* ---------- G14 Angles (6) ---------- */
  RS.paperQ('G14', 'three-letters', (r) => {
    const l = until(() => { const p = r.int(38, 75), q = r.int(38, 75), x = 180 - p - q; return p !== q && x !== p && x !== q && x >= 40 && x !== 90 && { p, q, x }; });
    const o = until(() => { const u = r.int(65, 125), v = r.int(65, 125), y = 270 - u - v; return y >= 60 && y <= 130 && new Set([u, v, y, 90]).size === 4 && { u, v, y }; });
    const top = r.chance(0.5), b = r.not(48, 72, [60]), t = 180 - 2 * b, given = top ? t : b;
    const D1 = { w: 60, h: 42, draw(d) {
      const x = 30, y = 34, e = (a) => [x + 26 * Math.cos(rad(a)), y - 26 * Math.sin(rad(a))]; d.line(3, y, 57, y, { w: 0.45 }); d.line(x, y, ...e(l.q), { w: 0.45 }); d.line(x, y, ...e(l.q + l.x), { w: 0.45 });
      angle(d, x, y, 0, l.q, l.q + '°', far(l.q, 11.5)); angle(d, x, y, l.q, l.q + l.x, 'x', far(l.x, 9)); angle(d, x, y, l.q + l.x, 180, l.p + '°', far(l.p, 11.5));
    } };
    const D2 = { w: 50, h: 42, draw(d) {
      const x = 25, y = 21, as = [0, 90, 90 + o.u, 90 + o.u + o.v]; as.forEach((a) => d.line(x, y, x + 20 * Math.cos(rad(a)), y - 20 * Math.sin(rad(a)), { w: 0.45 }));
      d.rightAngle(x, y, 0, 90, 3.5); angle(d, x, y, 90, 90 + o.u, o.u + '°', 9); angle(d, x, y, 90 + o.u, 90 + o.u + o.v, o.v + '°', 9.5); angle(d, x, y, 90 + o.u + o.v, 360, 'y', 8);
    } };
    const H = 36, hw = H / Math.tan(rad(b)), cx = hw + 2, D3 = { w: 2 * hw + 4, h: H + 4, draw(d) {
      const L = [2, H + 2], R = [2 * hw + 2, H + 2], T = [cx, 2]; d.poly([L, R, T], { w: 0.45 });
      for (const [e, s] of [[L, 1], [R, -1]]) { const mx = (e[0] + T[0]) / 2, my = (e[1] + T[1]) / 2, a = rad(90 - b); d.line(mx - 1.4 * Math.cos(a), my - s * 1.4 * Math.sin(a), mx + 1.4 * Math.cos(a), my + s * 1.4 * Math.sin(a), { w: 0.4 }); }
      if (top) d.text(t + '°', cx, 2 + 5 / Math.tan(rad(t / 2)), { size: 9 }); else angle(d, ...L, 0, b, b + '°', 9.5); d.arc(...T, 4, 270 - t / 2, 270 + t / 2);
      if (top) angle(d, ...L, 0, b, 'z', 7.5); else { d.text('z', cx, 2 + 8.5, { size: 9 }); }
    } };
    return { cols: 2, parts: [
      { own: true, t: ['5.13.06', '6.09.01'], q: 'Work out the size of angle x.', marks: 2, diagram: D1, unit: '°', a: `x = ${l.x}°`, w: [['M1', `Angles on a straight line: 180 ${M} ${l.p} ${M} ${l.q}`], ['A1', `= ${l.x}`]] },
      { own: true, t: ['5.13.07', '6.09.01'], q: 'Work out the size of angle y.', marks: 2, diagram: D2, unit: '°', a: `y = ${o.y}°`, w: [['M1', `Angles at a point: 360 ${M} 90 ${M} ${o.u} ${M} ${o.v}`], ['A1', `= ${o.y}`]] },
      { own: true, t: ['5.13.06', '6.09.04'], q: 'The triangle is isosceles. Work out the size of angle z.', marks: 2, diagram: D3, unit: '°', a: `z = ${top ? b : t}°`, w: top ? [['M1', `180 ${M} ${t} = ${2 * b}, then ÷ 2`], ['A1', `= ${b}`]] : [['M1', `The other bottom angle is also ${b}°: 180 ${M} ${b} ${M} ${b}`], ['A1', `= ${t}`]] },
    ] };
  });

  RS.paperQ('G14', 'measure-and-more', (r) => {
    const blunt = r.chance(0.5), a = blunt ? r.int(105, 152) : r.int(28, 72), len = 57, f = r.chance(0.5);
    const top = len * Math.sin(rad(a)), vx = blunt ? 3 + len * Math.abs(Math.cos(rad(a))) : 3, W = blunt ? vx + len + 2 : len + 5;
    const D = { w: W, h: top + 4, draw(d) { const X = (x) => (f ? W - x : x), y = top + 2; d.line(X(vx), y, X(vx + len), y, { w: 0.4 }); d.line(X(vx), y, X(vx + len * Math.cos(rad(a))), y - len * Math.sin(rad(a)), { w: 0.4 }); f ? d.arc(X(vx), y, 6, 180 - a, 180) : d.arc(X(vx), y, 6, 0, a); } };
    const q = until(() => { const u = r.int(62, 128), v = r.int(62, 128), w = r.int(62, 128), z = 360 - u - v - w; return z >= 50 && z <= 140 && new Set([u, v, w, z]).size === 4 && [u, v, w, z]; });
    const A = r.chance(0.5) ? r.int(52, 74) : r.int(106, 128);
    const P = { w: 74, h: 36, draw(d) {
      const y1 = 9, y2 = 27, c = 1 / Math.tan(rad(A)), xT = 37 + 9 * c, xB = 37 - 9 * c, e = 8;
      for (const y of [y1, y2]) { d.line(3, y, 71, y, { w: 0.45 }); d.line(62, y - 1.4, 64, y, { w: 0.4 }); d.line(62, y + 1.4, 64, y, { w: 0.4 }); }
      d.line(xT + e * c, y1 - e, xB - e * c, y2 + e, { w: 0.45 });
      angle(d, xT, y1, 180, 180 + A, A + '°', A < 90 ? 9 : 7.5, 3.5); angle(d, xB, y2, 0, A, 'x', A < 90 ? 7.5 : 6.5, 3.5); angle(d, xB, y2, A, 180, 'y', A < 90 ? 6.5 : 7.5, 3);
    } };
    return { parts: [
      { own: true, t: ['5.13.03'], q: 'This angle is drawn accurately. Use a protractor to measure it.', marks: 1, space: 0, unit: '°', diagram: D, a: `${a}°`, note: `Accept answers from ${a - 2}° to ${a + 2}°.` },
      { t: ['5.13.02'], needs: [0], q: 'What type of angle is the angle in part (a)? Choose from: acute, right angle, obtuse, reflex.', marks: 1, space: 0, a: blunt ? 'Obtuse' : 'Acute', note: blunt ? 'It is between 90° and 180°.' : 'It is less than 90°.' },
      { own: true, t: ['5.13.06', '6.09.05'], q: `Three of the angles in a quadrilateral are ${q[0]}°, ${q[1]}° and ${q[2]}°. Work out the size of the fourth angle.`, marks: 2, unit: '°', a: `${q[3]}°`, w: [['M1', `360 ${M} ${q[0]} ${M} ${q[1]} ${M} ${q[2]}`], ['A1', `= ${q[3]}`]] },
      { own: true, t: ['7.11.02'], q: 'The two lines with arrows are parallel. Write down the sizes of angles x and y.', marks: 2, space: 0, diagram: P, lines: ['x =', 'y ='], a: `x = ${A}°,  y = ${180 - A}°`, w: [['B1', `x = ${A}, because alternate angles are equal`], ['B1', `y = 180 ${M} ${A} = ${180 - A}, because angles on a straight line add up to 180°`]], note: 'Reasons are not needed. For y, follow through from their x.' },
    ] };
  });

  RS.paperQ('G14', 'crossed-lines', (r) => {
    const kind = r.pick(['base', 'left', 'no', 'no']);
    const { t, s, b } = until(() => { const t = r.int(46, 76), s = kind === 'left' ? t : r.int(46, 76), b = 180 - t - s; return b >= 44 && b <= 78 && (kind === 'base' ? b === s && t !== s : kind === 'left' ? b !== t : new Set([t, s, b]).size === 3 && Math.min(Math.abs(t - s), Math.abs(t - b), Math.abs(s - b)) >= 3) && { t, s, b }; });
    const cot = (v) => 1 / Math.tan(rad(v)), B = Math.min(42, 34 * (cot(s) + cot(b))), H = B / (cot(s) + cot(b)), up = 13, Q = [5, up + 1 + H], R = [5 + B, Q[1]], T = [5 + H * cot(s), up + 1];
    const D = { w: B + 23, h: Q[1] + 5, draw(d) {
      d.line(...Q, T[0] + up * cot(s), 1, { w: 0.45 }); d.line(...R, T[0] - up * cot(b), 1, { w: 0.45 }); d.line(...Q, R[0] + 16, Q[1], { w: 0.45 });
      angle(d, ...T, s, 180 - b, t + '°', far(t, 10.5), 3.5); angle(d, ...T, 180 + s, 360 - b, 'a', 7.5, 3.5); angle(d, ...Q, 0, s, s + '°', far(s, 10)); angle(d, ...R, 180 - b, 180, 'b', 8); angle(d, ...R, 0, 180 - b, 'c', 6.5, 3.2);
      d.text('P', T[0] + 4, T[1], { size: 9 }); d.text('Q', Q[0] - 2, Q[1] + 3, { size: 9 }); d.text('R', R[0], R[1] + 3, { size: 9 });
    } };
    const yes = kind !== 'no', same = kind === 'base' ? ['Q', 'R', s] : ['P', 'Q', t];
    return { q: 'Two straight lines cross at P. The side QR of triangle PQR is made longer.', diagram: D, side: true, parts: [
      { t: ['5.13.07', '6.09.01'], q: 'Write down the size of angle a.', marks: 1, space: 0, unit: '°', a: `a = ${t}°`, note: 'Vertically opposite angles are equal.' },
      { t: ['5.13.06'], needs: [0], q: 'Work out the size of angle b.', marks: 2, unit: '°', a: `b = ${b}°`, w: [['M1', `Angles in a triangle: 180 ${M} ${t} ${M} ${s}`], ['A1', `= ${b}`]], note: 'Follow through from angle a for the M1.' },
      { t: ['5.13.06', '6.09.01'], needs: [1], q: 'Work out the size of angle c.', marks: 1, space: 0, unit: '°', a: `c = 180 ${M} ${b} = ${180 - b}°`, note: 'Follow through from angle b.' },
      { t: ['6.09.04', '7.11.01'], needs: [0, 1], q: 'Is triangle PQR isosceles? Give a reason for your answer.', marks: 2, space: 16, line: false, a: yes ? `Yes: the angles at ${same[0]} and ${same[1]} are both ${same[2]}°` : `No: the angles are ${t}°, ${s}° and ${b}°, so no two are equal`, w: [['B1', `The angles are ${t}°, ${s}° and ${b}°`], ['B1', yes ? 'Yes, because two of the angles are equal' : 'No, because no two angles are equal']], note: 'Follow through from angles a and b.' },
    ] };
  });

  /* ---------- G15 Circles (7) ---------- */
  const PI = 'If 3.14 or 3.142 is used for π, give the A1 only if the final answer is still correct.';
  const circ = (d) => Math.PI * d, disc = (v) => Math.PI * v * v;
  RS.paperQ('G15', 'parts-of-a-circle', (r) => {
    const f = r.sign(), kinds = r.shuffle(['radius', 'diameter', 'chord', 'tangent']).slice(0, 3), L = 'ABC', at = (k) => (kinds.includes(k) ? L[kinds.indexOf(k)] : null);
    const D = { w: 60, h: 48, draw(d) {
      const R = 21, cx = 30, cy = 24, E = (a, k = R) => [cx + f * k * Math.cos(rad(a)), cy - k * Math.sin(rad(a))], put = (k, x, y) => d.text(at(k), x, y, { size: 9.5, bold: true });
      d.circle(cx, cy, R, { w: 0.5 }); d.circle(cx, cy, 0.6, { fill: INK });
      if (at('radius')) { d.line(cx, cy, ...E(70), { w: 0.5 }); const [x, y] = E(70, 12); put('radius', x + f * 3, y); }
      if (at('diameter')) { d.line(...E(165), ...E(345), { w: 0.5 }); const [x, y] = E(165, R + 3.2); put('diameter', x, y); }
      if (at('chord')) { d.line(...E(218), ...E(308), { w: 0.5 }); const [x, y] = E(263, R * Math.cos(rad(45))); put('chord', x, y - 3); }
      if (at('tangent')) { const x = cx + f * R; d.line(x, 3, x, 45, { w: 0.5 }); put('tangent', x + f * 3, 12); }
    } };
    const v = until(() => { const x = r.int(4, 19), c = circ(2 * x); return clear(c, 1) && !/0$/.test(c.toFixed(1)) && { x, c }; }), g = until(() => { const x = r.not(3, 15, [v.x]), c = disc(x); return x * x !== 2 * v.x && clear(c, 1) && !/0$/.test(c.toFixed(1)) && { x, c }; }), e = r.not(5, 24, [v.x, g.x]) * 2 + 1;
    return { q: 'The dot is the centre of the circle.', diagram: D, side: true, parts: [
      { t: ['6.11.04'], q: 'Write down the name of each line, A, B and C. Choose from: radius, diameter, chord, tangent, arc.', marks: 2, space: 0, lines: ['A', 'B', 'C'], a: kinds.map((k, i) => `${L[i]}: ${k}`).join(',  '), w: [['B2', 'All three correct'], ['', 'Give B1 for one or two correct']] },
      { own: true, t: ['6.11.05'], q: `A circle has a diameter of ${e} cm. Write down its radius.`, marks: 1, space: 0, unit: 'cm', a: `${e} ÷ 2 = ${num(e / 2)} cm` },
      { own: true, full: true, t: ['6.11.06', '7.07.01'], q: `A circle has a radius of ${v.x} cm. Work out its circumference. Use the π key. Give your answer to 1 decimal place.`, marks: 2, unit: 'cm', a: `${v.c.toFixed(1)} cm`, w: [['M1', `2 × π × ${v.x}`], ['A1', `= ${cut(v.c)} = ${v.c.toFixed(1)}`]], note: PI },
      { own: true, full: true, t: ['6.11.06', '7.07.01'], q: `A circle has a radius of ${g.x} m. Work out its area. Use the π key. Give your answer to 1 decimal place.`, marks: 2, unit: 'm^2', a: `${g.c.toFixed(1)} m^2`, w: [['M1', `π × ${g.x}^2`], ['A1', `= ${cut(g.c)} = ${g.c.toFixed(1)}`]], note: PI },
    ] };
  });

  RS.paperQ('G15', 'choose-a-formula', (r) => {
    const fs = r.shuffle(['π × d', 'π × r^2', r.pick(['π + d', 'π ÷ d']), '2 × r']), at = (s) => 'ABCD'[fs.indexOf(s)];
    const [one, two] = r.pick([['plate', 'tray'], ['clock face', 'mirror'], ['drum', 'cushion'], ['cake tin', 'pizza']]);
    const v = until(() => { const x = r.int(15, 34), c = circ(x); return clear(c, 1) && { x, c }; }), g = until(() => { const x = 2 * r.int(9, 20), c = disc(x / 2); return x !== v.x && clear(c, 1) && { x, c }; });
    return { q: 'Here are four formulas about circles. The radius is r and the diameter is d.', diagram: table([['A', 'B', 'C', 'D'], fs], [30, 30, 30, 30], { head: true, rh: 7.5 }), parts: [
      { t: ['6.11.06'], q: 'Which formula gives the **circumference** of a circle? Write its letter.', marks: 1, space: 0, a: at('π × d'), note: 'Circumference = π × d.' },
      { t: ['6.11.06'], q: 'Which formula gives the **area** of a circle? Write its letter.', marks: 1, space: 0, a: at('π × r^2'), note: 'Area = π × r^2.' },
      { own: true, t: ['6.11.06', '7.07.01'], q: `A round ${one} has a diameter of ${v.x} cm. Work out its circumference. Use the π key. Give your answer to 1 decimal place.`, marks: 2, unit: 'cm', a: `${v.c.toFixed(1)} cm`, w: [['M1', `π × ${v.x}`], ['A1', `= ${cut(v.c)} = ${v.c.toFixed(1)}`]], note: PI },
      { own: true, t: ['6.11.06', '7.07.01'], q: `A round ${two} has a diameter of ${g.x} cm. Work out its area. Use the π key. Give your answer to 1 decimal place.`, marks: 3, unit: 'cm^2', a: `${g.c.toFixed(1)} cm^2`, w: [['M1', `Radius = ${g.x} ÷ 2 = ${g.x / 2}`], ['M1', `π × ${g.x / 2}^2`], ['A1', `= ${cut(g.c)} = ${g.c.toFixed(1)}`]], note: `Using ${g.x} as the radius earns M0 M1 A0. ` + PI },
    ] };
  });

  RS.paperQ('G15', 'round-pond', (r) => {
    const [thing, edge, unit] = r.pick([['pond', 'fence', 'roll'], ['flower bed', 'edging', 'strip'], ['sandpit', 'rope', 'piece']]);
    const { R, L, c, n, A } = until(() => { const R = r.int(5, thing === 'sandpit' ? 7 : 13) / 2, L = r.pick([2, 3, 4, 5]), c = circ(2 * R), n = Math.ceil(c / L), A = disc(R), k = (c / L) % 1; return n >= 4 && n <= 14 && k > 0.1 && k < 0.9 && clear(c, 1) && clear(A, 1) && !/0$/.test(c.toFixed(1)) && !/0$/.test(A.toFixed(1)) && { R, L, c, n, A }; });
    const cost = 25 * r.int(18, 50), D = { w: 46, h: 46, draw(d) { d.circle(23, 23, 21, { fill: [226, 236, 244], w: 0.5 }); d.circle(23, 23, 0.6, { fill: INK }); d.line(23, 23, 44, 23, { w: 0.4 }); d.text(`${num(R)} m`, 33.5, 20, { size: 9 }); } };
    return { q: `A ${thing} is a circle with a radius of ${num(R)} m. Use the π key on your calculator.`, diagram: D, side: true, parts: [
      { t: ['6.11.05'], q: `Write down the diameter of the ${thing}.`, marks: 1, space: 0, unit: 'm', a: `2 × ${num(R)} = ${num(2 * R)} m` },
      { t: ['6.11.06', '7.07.01'], q: `Work out the circumference of the ${thing}. Give your answer to 1 decimal place.`, marks: 2, unit: 'm', a: `${c.toFixed(1)} m`, w: [['M1', `π × ${num(2 * R)}`], ['A1', `= ${cut(c)} = ${c.toFixed(1)}`]], note: PI + ' Follow through from the diameter in part (a).' },
      { t: ['6.11.06', '7.07.01'], q: `Work out the area of the ${thing}. Give your answer to 1 decimal place.`, marks: 2, unit: 'm^2', a: `${A.toFixed(1)} m^2`, w: [['M1', `π × ${num(R)}^2`], ['A1', `= ${cut(A)} = ${A.toFixed(1)}`]], note: PI },
      { t: ['6.11.07'], needs: [1], q: `${edge[0].toUpperCase() + edge.slice(1)} goes all the way round the ${thing}. It is sold in ${unit}s that are ${L} m long. Each ${unit} costs ${pence(cost)}. Work out the total cost.`, marks: 2, a: pence(n * cost), w: [['M1', `${c.toFixed(1)} ÷ ${L} = ${((v) => (Math.abs(v * 100 - Math.round(v * 100)) < 1e-6 ? num(v) : cut(v, 2)))(+c.toFixed(1) / L)}, so ${n} ${unit}s are needed`], ['A1', `${n} × ${pence(cost)} = ${pence(n * cost)}`]], note: 'The number must be rounded up. Give M1 for the division even if it is not rounded up. Follow through from the circumference in part (b).' },
    ] };
  });

  /* ---------- G16 Probability (4) ---------- */
  RS.paperQ('G16', 'arrows-on-a-scale', (r) => {
    const cs = r.shuffle(['red', 'blue', 'green', 'yellow', 'white', 'black']), c = cs.slice(0, 3), other = cs[3], { k, spots } = until(() => { const a = r.int(1, 7), b = r.int(1, 8 - a), g = 10 - a - b, s = new Set([0, a, 10 - b, b]); if (g < 1 || a === b || s.size < 4) return null; return { k: [a, b, g], spots: [...s] }; });
    const more = r.not(1, 9, spots), pos = [...spots, more].sort((x, y) => x - y), L = 'ABCDE', at = (v) => L[pos.indexOf(v)];
    const D = { w: 120, h: 25, draw(d) { const X = (v) => 10 + v * 10; d.line(X(0), 9, X(10), 9, { w: 0.5 }); for (let i = 0; i <= 10; i++) d.line(X(i), i % 10 ? 7.5 : 6.5, X(i), i % 10 ? 10.5 : 11.5, { w: 0.4 }); d.text('0', X(0), 3.5, { size: 9 }); d.text('1', X(10), 3.5, { size: 9 });
      pos.forEach((v, i) => { const x = X(v); d.line(x, 12.5, x, 19, { w: 0.45 }); d.line(x, 12.5, x - 1.1, 14.5, { w: 0.45 }); d.line(x, 12.5, x + 1.1, 14.5, { w: 0.45 }); d.text(L[i], x, 22, { size: 9.5, bold: true }); }); } };
    const lost = r.pick([0, 1, 2]), p = until(() => { const a = 5 * r.int(2, 11), b = 5 * r.int(2, 11), g = 100 - a - b; return g >= 10 && g <= 60 && a !== b && b !== g && a !== g && (a % 10 || b % 10) && [a, b, g]; }), dp = (v) => num(v / 100);
    const order = ['Win', 'Draw', 'Lose'], val = Object.fromEntries(order.map((o, i) => [o, p[i]])), hid = order[lost], known = order.filter((o) => o !== hid), team = r.name();
    return { q: `A bag has ${k[0]} ${c[0]}, ${k[1]} ${c[1]} and ${k[2]} ${c[2]} counter${k[2] === 1 ? '' : 's'}. One counter is picked without looking. The arrows show probabilities.`, diagram: D, parts: [
      { t: ['7.06.02', '6.05.02'], q: `Which arrow shows the probability that the counter is ${c[0]}?`, marks: 1, space: 0, a: at(k[0]), note: `The probability is {${k[0]}|10}, because there are 10 counters.` },
      { t: ['7.06.02', '6.05.02'], ...(r.chance(0.6) ? { q: `Which arrow shows the probability that the counter is **not** ${c[1]}?`, a: at(10 - k[1]), note: `${10 - k[1]} of the 10 counters are not ${c[1]}.` } : { q: `Which arrow shows the probability that the counter is ${other}?`, a: at(0), note: `There are no ${other} counters, so it is impossible.` }), marks: 1, space: 0 },
      { own: true, t: ['7.06.01', '6.05.04'], q: `${team} plays a game. The table shows the probability of each result. Work out the missing probability.`, marks: 2, diagram: table([['Result', ...order], ['Probability', ...order.map((o) => (o === hid ? '' : dp(val[o])))]], [28, 24, 24, 24], { head: true, side: true }), a: dp(val[hid]), w: [['M1', `The probabilities add up to 1: 1 ${M} ${dp(val[known[0]])} ${M} ${dp(val[known[1]])}`], ['A1', `= ${dp(val[hid])}`]] },
    ] };
  });

  RS.paperQ('G16', 'letter-the-spinner', (r) => {
    const [n, a, b] = r.pick([[8, 4, 2], [8, 2, 3], [8, 2, 2], [8, 3, 3], [8, 4, 1], [10, 5, 2], [10, 4, 4], [10, 3, 5], [10, 2, 4], [10, 3, 3], [12, 6, 4], [12, 4, 3], [12, 3, 3], [12, 4, 4], [12, 6, 2]]), c = n - a - b, L = r.pick([['A', 'B', 'C'], ['P', 'Q', 'R'], ['X', 'Y', 'Z']]), who = r.name(), them = until(() => { const x = r.name(); return x !== who && x; });
    const g = (done) => ({ w: 48, h: 48, draw(d) { const x = 24, y = 24, R = 22.5; d.circle(x, y, R, { w: 0.5 }); for (let i = 0; i < n; i++) { const t = rad(90 + 360 * i / n), m = rad(90 - 360 * (i + 0.5) / n); d.line(x, y, x + R * Math.cos(t), y - R * Math.sin(t), { w: 0.35 }); if (done) d.text(L[i < a ? 0 : i < a + b ? 1 : 2], x + 16.5 * Math.cos(m), y - 16.5 * Math.sin(m), { size: 10, bold: true, color: RED }); } d.circle(x, y, 1, { fill: INK }); } });
    const fair = a === b;
    return { q: `A fair spinner has ${n} equal parts. Each part will have one letter: ${L[0]}, ${L[1]} or ${L[2]}.\nThe probability of ${L[0]} is ${F.frac(a, n)}. The probability of ${L[1]} is ${F.frac(b, n)}. All the other parts are ${L[2]}.`, parts: [
      { t: ['6.05.04', '7.06.01'], q: 'Write a letter in each part of the spinner.', marks: 2, space: 0, diagram: g(false), a: `${a} parts ${L[0]}, ${b} part${b === 1 ? '' : 's'} ${L[1]} and ${c} part${c === 1 ? '' : 's'} ${L[2]}`, w: [['B1', `${F.frac(a, n)} of ${n} = ${a}, so ${a} parts are ${L[0]}`], ['B1', `${F.frac(b, n)} of ${n} = ${b}, so ${b === 1 ? '1 part is' : b + ' parts are'} ${L[1]}, and the rest are ${L[2]}`]], note: 'The letters can be in any order round the spinner.', ad: g(true) },
      { t: ['6.05.04', '7.06.01'], needs: [0], q: `What is the probability that the spinner lands on ${L[2]}?`, marks: 1, space: 0, a: F.frac(c, n), note: `Accept any equal fraction, decimal or percentage. Follow through from their spinner.` },
      { t: ['6.05.03'], q: `${who} wins if the spinner lands on ${L[0]}. ${them} wins if it lands on ${L[1]}. Is this game fair? Explain your answer.`, marks: 1, space: 14, line: false, a: fair ? `Yes: ${L[0]} and ${L[1]} have the same probability` : `No: ${L[a > b ? 0 : 1]} is more likely than ${L[a > b ? 1 : 0]}`, note: fair ? 'The reason must say that the two chances, or numbers of parts, are equal.' : 'The reason must compare the two chances or the numbers of parts.' },
    ] };
  });

  RS.paperQ('G16', 'two-way-table', (r) => {
    const [rowA, rowB, colA, colB, a3, b3, c2] = r.pick([['Year 7', 'Year 8', 'Walk', 'Bus', 'is in Year 7 and walks to school', 'takes the bus', 'how some pupils travel to school'], ['Year 5', 'Year 6', 'Pasta', 'Curry', 'is in Year 5 and chose pasta', 'chose curry', 'what some pupils chose for lunch'], ['Year 7', 'Year 8', 'Chess', 'Drama', 'is in Year 7 and goes to chess', 'goes to drama', 'which club some pupils go to'], ['Year 5', 'Year 6', 'Swimming', 'Tennis', 'is in Year 5 and chose swimming', 'chose tennis', 'which sport some pupils chose']]);
    const v = until(() => { const T = r.pick([30, 40, 50, 60]), a = r.int(6, 24), b = r.int(6, 24), c = r.int(6, 24), d = T - a - b - c; return d >= 6 && d <= 24 && new Set([a, b, c, d]).size === 4 && a + b !== c + d && F.gcd(a, T) > 1 && F.gcd(d, c + d) > 1 && { T, a, b, c, d }; });
    const { T, a, b, c, d } = v, full = [['', colA, colB, 'Total'], [rowA, a, b, a + b], [rowB, c, d, c + d], ['Total', a + c, b + d, T]];
    const gaps = r.pick([['1,2', '2,1'], ['1,2', '3,1'], ['2,3', '2,1'], ['1,2', '2,3']]), show = full.map((row, i) => row.map((x, j) => (gaps.includes(i + ',' + j) ? '' : x))), ws = [24, 24, 24, 24], o = { head: true, side: true };
    const get = (k) => { const [i, j] = k.split(',').map(Number); return full[i][j]; };
    const how = { '1,2': `${rowA}, ${colB}: ${a + b} ${M} ${a} = ${b}`, '2,1': `${rowB}, ${colA}: ${a + c} ${M} ${a} = ${c}`, '3,1': `Total, ${colA}: ${a} + ${c} = ${a + c}`, '2,3': `Total, ${rowB}: ${T} ${M} ${a + b} = ${c + d}` };
    return { q: `The table shows ${c2}.`, parts: [
      { t: ['6.06.03'], q: 'Two numbers are missing. Complete the table.', marks: 2, space: 0, diagram: table(show, ws, o), a: gaps.map(get).join(' and '), w: gaps.map((k) => ['B1', how[k]]), ad: table(full, ws, { ...o, red: gaps }) },
      { t: ['6.05.04', '7.06.01'], needs: [0], q: `One of the ${T} pupils is picked at random. What is the probability that this pupil ${a3}?`, marks: 1, space: 0, a: F.frac(a, T), note: `This is {${a}|${T}} in its simplest form. Accept {${a}|${T}}. Follow through from the table.` },
      { t: ['6.05.04', '7.06.01'], needs: [0], q: `One of the ${rowB} pupils is picked at random. What is the probability that this pupil ${b3}?`, marks: 1, space: 0, a: F.frac(d, c + d), note: `There are ${c + d} pupils in ${rowB}. Accept {${d}|${c + d}}. Follow through from the table.` },
    ] };
  });

  /* ---------- G17 Recipes and proportion (7) ---------- */
  RS.paperQ('G17', 'recipe-table', (r) => {
    const [dish, A, B, C, eggs] = r.pick([['pancakes', 'flour', 'milk', 'butter', 'Eggs'], ['cheese pasta', 'pasta', 'milk', 'cheese', 'Onions'], ['apple crumble', 'flour', 'custard', 'sugar', 'Apples'], ['vegetable curry', 'rice', 'stock', 'peas', 'Carrots']]), who = r.name();
    const n = r.pick([4, 6]), e = r.pick([n / 2, n - 1]), pa = 5 * r.int(6, 13), pb = 10 * r.int(5, 9), pc = r.pick([5, 10, 15, 20, 25].filter((v) => v < pa));
    const m = n === 4 ? r.pick([6, 10]) : r.pick([9, 15]), q = r.pick([5, 7, 9, 10, 11, 14, 15].filter((v) => v !== m && v !== n)), k = r.int(16, 26), extra = 5 * r.int(1, pa / 5 - 1), have = pa * k + extra, up = r.pick([2, 3]);
    const cap = (s) => s[0].toUpperCase() + s.slice(1);
    return { q: `The table shows what you need to make ${dish} for ${n} people.`, diagram: table([[cap(A), cap(B), cap(C), eggs], [`${pa * n} g`, `${pb * n} ml`, `${pc * n} g`, `${e}`]], [32, 32, 32, 32], { head: true }), parts: [
      { t: ['7.14.05'], q: `How many ${eggs.toLowerCase()} do you need for ${up * n} people?`, marks: 1, space: 0, a: `${e} × ${up} = ${e * up}` },
      { t: ['7.14.05'], q: `How much ${B} do you need for ${m} people?`, marks: 2, unit: 'ml', a: `${pb * m} ml`, w: [['M1', `For 1 person: ${pb * n} ÷ ${n} = ${pb} ml`], ['A1', `${pb} × ${m} = ${pb * m}`]], note: 'Other correct methods, such as halves, earn the M1.' },
      { t: ['7.14.05'], q: `How much ${C} do you need for ${q} people?`, marks: 2, unit: 'g', a: `${pc * q} g`, w: [['M1', `For 1 person: ${pc * n} ÷ ${n} = ${pc} g`], ['A1', `${pc} × ${q} = ${pc * q}`]] },
      { t: ['7.14.05'], q: `${who} has ${F.n(have, { sep: have >= 10000 })} g of ${A} and plenty of everything else. What is the greatest number of people ${who} can make ${dish} for?`, marks: 2, unit: 'people', a: `${k} people`, w: [['M1', `For 1 person: ${pa * n} ÷ ${n} = ${pa} g, then ${have} ÷ ${pa}`], ['A1', `= ${num(F.round(have / pa, 4)).length > 6 ? cut(have / pa, 2) : num(have / pa)}, so ${k} people`]], note: 'The answer must be rounded down.' },
    ] };
  });

  RS.paperQ('G17', 'shop-prices', (r) => {
    const [item, one] = r.pick([['pens', 'pen'], ['bread rolls', 'bread roll'], ['badges', 'badge'], ['notebooks', 'notebook'], ['stickers', 'sticker']]);
    const n = r.int(4, 8), u = r.not(7, 24, [20]) * 5, k = r.not(5, 15, [n, 2 * n]), z = r.not(9, 20, [n, k]);
    const [good, gs] = r.pick([['cans of soup', 'can'], ['tins of beans', 'tin'], ['bottles of juice', 'bottle'], ['bars of soap', 'bar']]);
    const v = until(() => { const a = r.int(4, 9), b = r.not(5, 12, [a]), ua = r.int(48, 96), ub = ua + r.sign() * r.int(2, 5); return b > a && { a, b, ua, ub }; }), best = v.ua < v.ub ? 'A' : 'B';
    return { q: `${n} ${item} cost ${pence(n * u)}. Each ${one} costs the same.`, parts: [
      { t: ['7.14.05'], q: `Work out the cost of 1 ${one}.`, marks: 1, space: 0, a: `${pence(n * u)} ÷ ${n} = ${price(u)}`, note: u < 100 ? `Accept ${pence(u)}.` : undefined },
      { t: ['7.14.05'], needs: [0], q: `Work out the cost of ${k} ${item}.`, marks: 2, a: price(k * u), w: [['M1', `${k} × ${pence(u)}`], ['A1', `= ${pence(k * u)}`]], note: 'Follow through from the cost in part (a).' },
      { t: ['7.14.05'], needs: [0], q: `How many ${item} can you buy with ${pounds(z * u)}?`, marks: 1, space: 0, unit: item, a: `${pounds(z * u)} ÷ ${pence(u)} = ${z}`, note: 'Follow through from the cost in part (a), rounded down.' },
      { own: true, t: ['7.14.06'], pre: `Shop A sells ${v.a} ${good} for ${pence(v.a * v.ua)}.\nShop B sells ${v.b} of the same ${good} for ${pence(v.b * v.ub)}.`, q: 'Which shop is better value? You must show your working.', marks: 3, a: `Shop ${best}`, w: [['M1', `Shop A: ${pence(v.a * v.ua)} ÷ ${v.a} = ${v.ua}p for each ${gs}`], ['M1', `Shop B: ${pence(v.b * v.ub)} ÷ ${v.b} = ${v.ub}p for each ${gs}`], ['A1', `Shop ${best}, because each ${gs} costs less`]], note: `Comparing the cost of the same number of ${gs}s is also a correct method. The answer alone earns no marks.` },
    ] };
  });

  RS.paperQ('G17', 'mixing-squash', (r) => {
    const w = r.pick([4, 5, 7, 9]), fruit = r.pick(['Orange', 'Lemon', 'Blackcurrant', 'Apple']), s1 = 10 * r.int(3, 9), s2 = until(() => { const v = 25 * r.int(3, 9); return v !== s1 && v !== s1 * w && v; });
    const J = until(() => { const s3 = 50 * r.int(3, 8); return s3 !== s2 && s3 * (w + 1) <= 3000 && s3; });
    const g = until(() => { const G = r.pick([200, 250, 300]), S = 50 * r.int(6, 15), t = S * (w + 1); return t % G === 0 && t / G <= 40 && S !== J && { G, S, t }; }), n = (v) => F.n(v, { sep: v >= 10000 });
    return { q: `${fruit} squash is mixed with water. For every 1 ml of squash you need ${w} ml of water.`, parts: [
      { t: ['7.14.04', '5.16.03'], q: `How much water do you mix with ${s1} ml of squash?`, marks: 1, space: 0, unit: 'ml', a: `${s1} × ${w} = ${s1 * w} ml` },
      { t: ['7.14.04', '5.16.03'], q: `How much squash do you mix with ${n(s2 * w)} ml of water?`, marks: 1, space: 0, unit: 'ml', a: `${n(s2 * w)} ÷ ${w} = ${s2} ml` },
      { t: ['7.14.03'], q: `A jug holds ${n(J * (w + 1))} ml of the mixed drink. How much of this is squash?`, marks: 2, unit: 'ml', a: `${J} ml`, w: [['M1', `1 part squash and ${w} parts water make ${w + 1} parts: ${n(J * (w + 1))} ÷ ${w + 1}`], ['A1', `= ${J}`]] },
      { t: ['7.14.04'], q: `A full bottle has ${g.S} ml of squash. All of it is mixed with water. How many glasses of ${g.G} ml can you fill with the drink?`, marks: 3, unit: 'glasses', a: `${g.t / g.G} glasses`, w: [['M1', `Water: ${g.S} × ${w} = ${n(g.S * w)} ml`], ['M1', `Total drink: ${g.S} + ${n(g.S * w)} = ${n(g.t)} ml, then ÷ ${g.G}`], ['A1', `= ${g.t / g.G}`]], note: `Forgetting to add the squash gives ${n(g.S * w)} ÷ ${g.G} and earns the first M1 only.` },
    ] };
  });

  /* ---------- G18 Area and perimeter problems (6) ---------- */
  RS.paperQ('G18', 'grass-seed', (r) => {
    const thing = r.pick(['shed', 'patio', 'vegetable patch']), who = r.name();
    const v = until(() => { const W = r.int(12, 20), H = r.int(8, 13), p = r.int(4, 7), q = r.int(2, 5), A = W * H - p * q, c = r.pick([20, 25, 30, 40]), n = Math.ceil(A / c); return p > q && q <= H - 5 && A % c > 1 && A % c < c - 1 && n >= 4 && n <= 9 && { W, H, p, q, A, c, n }; });
    const { W, H, p, q, A, c, n } = v, cost = 25 * r.int(15, 39), k = 52 / W;
    const D = { w: 66, h: H * k + 9, draw(d) {
      const x = 1, y = 1, w = W * k, h = H * k, a = p * k, b = q * k, X = x + w - a, Y = y + h - b; d.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], { fill: [224, 238, 224], w: 0.5 }); d.poly([[X, Y], [X + a, Y], [X + a, Y + b], [X, Y + b]], { fill: WHITE, w: 0.45 });
      dim(d, x, y + h + 2.5, x + w, y + h + 2.5); d.text(`${W} m`, x + w / 2, y + h + 5.8, { size: 9 }); dim(d, x + w + 2.5, y, x + w + 2.5, y + h); d.text(`${H} m`, x + w + 4, y + h / 2, { size: 9, align: 'left' });
      d.text(`${p} m`, X + a / 2, Y - 2.4, { size: 9 }); d.text(`${q} m`, X - 1.2, Y + b / 2, { size: 9, align: 'right' }); d.text('Grass', x + w * 0.28, y + h * 0.32, { size: 9 });
    } };
    return { q: `A garden is a rectangle. In one corner there is a ${thing}, shown in white, which is also a rectangle. The rest of the garden is grass.`, diagram: D, side: true, parts: [
      { t: ['5.09.04', '7.07.01'], q: 'Work out the area of the whole garden.', marks: 1, space: 0, unit: 'm^2', a: `${W} × ${H} = ${W * H} m^2` },
      { t: ['5.09.06', '7.07.03'], needs: [0], q: 'Work out the area of the grass.', marks: 2, unit: 'm^2', a: `${A} m^2`, w: [['M1', `${W * H} ${M} ${p} × ${q} = ${W * H} ${M} ${p * q}`], ['A1', `= ${A}`]], note: 'Follow through from part (a) for the M1.' },
      { t: ['6.11.07'], needs: [1], q: `${who} puts new seed on all the grass. One box of seed covers ${c} m^2 and costs ${pence(cost)}. Work out the total cost of the seed.`, marks: 3, a: pence(n * cost), w: [['M1', `${A} ÷ ${c} = ${num(F.round(A / c, 3))}`.replace(/= (\d+\.\d{3,})$/, () => `= ${cut(A / c, 2)}`)], ['M1', `Round up: ${n} boxes are needed`], ['A1', `${n} × ${pence(cost)} = ${pence(n * cost)}`]], note: 'Whole boxes must be bought. Follow through from the area in part (b).' },
    ] };
  });

  RS.paperQ('G18', 'same-perimeter', (r) => {
    const { a, b } = until(() => { const a = r.int(11, 24), b = r.int(5, 14); return (a + b) % 2 === 0 && a - b >= 6 && a <= 3.2 * b && { a, b }; }), s = (a + b) / 2, P = 2 * (a + b), diff = s * s - a * b, what = r.pick(['card', 'felt', 'paper', 'wood']);
    const k = 52 / (a + s), D = { w: 92, h: s * k + 10, draw(d) {
      const base = s * k + 1, B = (x, w, h, fill) => d.poly([[x, base - h], [x + w, base - h], [x + w, base], [x, base]], { fill, w: 0.45 }); B(1, a * k, b * k, SHADE); B(1 + a * k + 30, s * k, s * k, [246, 236, 220]);
      d.text(`${a} cm`, 1 + a * k / 2, base + 3.2, { size: 9 }); d.text(`${b} cm`, 3 + a * k, base - b * k / 2, { size: 9, align: 'left' }); d.text('Rectangle', 1 + a * k / 2, base + 7.2, { size: 8.5 }); d.text('Square', 31 + a * k + s * k / 2, base + 7.2, { size: 8.5 });
    } };
    return { q: `A rectangle and a square are cut from ${what}. They have the **same perimeter**.`, diagram: D, parts: [
      { t: ['5.09.04', '7.07.01'], q: 'Work out the perimeter of the rectangle.', marks: 1, space: 0, unit: 'cm', a: `2 × (${a} + ${b}) = ${P} cm` },
      { t: ['5.09.05', '6.11.02'], needs: [0], q: 'Work out the length of one side of the square.', marks: 1, space: 0, unit: 'cm', a: `${P} ÷ 4 = ${s} cm`, note: 'Follow through from the perimeter in part (a).' },
      { t: ['6.11.07', '5.09.04'], needs: [1], q: 'Which shape has the larger area, and by how much?', marks: 4, space: 30, lines: ['Larger shape', 'Larger by (cm^2)'], a: `The square, by ${diff} cm^2`, w: [['M1', `Rectangle: ${a} × ${b} = ${a * b} cm^2`], ['M1', `Square: ${s} × ${s} = ${s * s} cm^2`], ['M1', `${s * s} ${M} ${a * b}`], ['A1', `The square is larger, by ${diff} cm^2`]], note: 'Follow through from the side of the square in part (b).' },
    ] };
  });

  RS.paperQ('G18', 'triangle-on-a-flag', (r) => {
    const v = until(() => { const H = 2 * r.int(15, 35), W = 10 * r.int(6, 12), t = 5 * r.int(5, 14), A = H * t / 2, B = r.pick([20, 25, 30, 40, 50, 60]), h = 2 * A / B; return W >= 1.35 * H && W <= 2 * H && t >= 0.4 * W && t <= 0.75 * W && Number.isInteger(h) && B !== H && B !== t && h >= 12 && h !== H && h !== t && h < 90 && { H, W, t, A, B, h }; });
    const { H, W, t, A, B, h } = v, k = Math.min(54 / W, 40 / H), f = r.chance(0.5), who = r.name(), n = (x) => F.n(x);
    const D = { w: W * k + 15, h: H * k + 9, draw(d) {
      const x = f ? 1 : 14, w = W * k, hh = H * k, y = 1, X = (u) => (f ? x + w - u : x + u); d.poly([[x, y], [x + w, y], [x + w, y + hh], [x, y + hh]], { fill: [246, 240, 228], w: 0.5 }); d.poly([[X(0), y], [X(0), y + hh], [X(t * k), y + hh / 2]], { fill: [150, 178, 205], w: 0.45 });
      d.line(X(0), y + hh / 2, X(t * k), y + hh / 2, { dash: true, w: 0.3 }); d.text(`${t} cm`, X(t * k * 0.36), y + hh / 2 - 2.6, { size: 9 });
      dim(d, x, y + hh + 2.5, x + w, y + hh + 2.5); d.text(`${W} cm`, x + w / 2, y + hh + 5.8, { size: 9 }); const e = X(0) + (f ? 2.5 : -2.5); dim(d, e, y, e, y + hh); d.text(`${H} cm`, e + (f ? 1.5 : -1.5), y + hh / 2, { size: 9, align: f ? 'left' : 'right' });
    } };
    return { q: `${who} makes a flag. It is a rectangle with a blue triangle on it.`, diagram: D, side: true, parts: [
      { t: ['5.09.04', '7.07.01'], q: 'Work out the area of the whole flag.', marks: 1, space: 0, unit: 'cm^2', a: `${W} × ${H} = ${n(W * H)} cm^2` },
      { t: ['5.09.07', '7.07.01'], q: 'Work out the area of the blue triangle.', marks: 2, unit: 'cm^2', a: `${n(A)} cm^2`, w: [['M1', `${H} × ${t} ÷ 2`], ['A1', `= ${n(A)}`]] },
      { t: ['5.09.06', '7.07.03'], needs: [0, 1], q: 'Work out the area of the flag that is **not** blue.', marks: 1, space: 0, unit: 'cm^2', a: `${n(W * H)} ${M} ${n(A)} = ${n(W * H - A)} cm^2`, note: 'Follow through from parts (a) and (b).' },
      { t: ['6.11.02'], needs: [1], q: `Another triangle has the same area as the blue triangle. Its base is ${B} cm. Work out its height.`, marks: 2, unit: 'cm', a: `${h} cm`, w: [['M1', `${n(A)} × 2 = ${n(2 * A)}, then ÷ ${B}`], ['A1', `= ${h}`]], note: 'Follow through from the area in part (b).' },
    ] };
  });
})();
