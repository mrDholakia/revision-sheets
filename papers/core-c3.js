/* Unstuck. Copyright (c) 2026 Mr Dholakia. All rights reserved. See LICENSE. */
/* Practice papers, calculator: slots C13 to C18. */
(function () {
  const RS = window.RS, F = RS.fmt, { axes, shape, regular, iso, isoDots, RED, SHADE } = RS.PK, M = F.MINUS;
  const LINE = [178, 187, 198], INK = [30, 38, 50];
  const names = (r, n) => r.shuffle(['Amara', 'Ben', 'Chloe', 'Dev', 'Ella', 'Finn', 'Grace', 'Hari', 'Isla', 'Jai', 'Kai', 'Leah', 'Maya', 'Noah', 'Priya', 'Sam', 'Zara']).slice(0, n);
  const pence = (p) => F.money(p / 100), big = (v) => F.n(v, { sep: v >= 10000 });
  /** ax + b with spaces and a real minus */
  const lin = (a, b, v = 'x') => F.expr([[a, v], [b, '']]);
  const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
  /** the start of a ÷ b as a calculator shows it, cut off (not rounded) after the places in ten: 100 = 2 places */
  const cut = (a, b, ten) => F.n(Math.floor(a * ten / b) / ten) + ((a * ten) % b ? '...' : '');
  /** try random choices until one passes */
  const until = (make) => { for (let i = 0; i < 5000; i++) { const v = make(); if (v) return v; } throw new Error('no version found'); };
  /** plain squared grid, W by H squares of s mm. plot(d, X, Y) in squares, y up */
  const squares = (W, H, s, plot) => ({ w: W * s + 1, h: H * s + 1, draw(d) {
    for (let i = 0; i <= W; i++) d.line(0.5 + i * s, 0.5, 0.5 + i * s, 0.5 + H * s, { color: LINE, w: 0.2 });
    for (let j = 0; j <= H; j++) d.line(0.5, 0.5 + j * s, 0.5 + W * s, 0.5 + j * s, { color: LINE, w: 0.2 });
    if (plot) plot(d, (x) => 0.5 + x * s, (y) => 0.5 + (H - y) * s);
  } });

  /* ---------- C13 Forming and solving an equation ---------- */
  RS.paperQ('C13', 'three-share', (r) => {
    const [A, B, C] = names(r, 3), what = r.pick(['stickers', 'marbles', 'football cards', 'shells', 'badges']);
    const n = r.int(7, 24), b = r.int(3, 12), k = r.pick([2, 3]), tot = n * (2 + k) + b * (1 + k), t = ['7.12.07', '7.03.09'];
    return { q: `${A}, ${B} and ${C} collect ${what}. ${A} has n ${what}.\n${B} has ${b} more than ${A}. ${C} has ${k === 2 ? 'twice' : 'three times'} as many as ${B}.`, parts: [
      { t, q: `Write an expression, in terms of n, for the number of ${what} that ${C} has.`, marks: 1, a: `${k}(n + ${b})`, note: `Accept ${lin(k, k * b, 'n')}.` },
      { t, needs: [0], q: `Altogether they have ${tot} ${what}. Use this to write an equation in n.`, marks: 1, a: `n + (n + ${b}) + ${k}(n + ${b}) = ${tot}`, note: `Accept any correct equation, such as ${lin(2 + k, b * (1 + k), 'n')} = ${tot}. Follow through from part (a).` },
      { t: ['7.12.06', '7.03.08'], needs: [0, 1], q: `Solve your equation. How many ${what} does ${C} have?`, marks: 2, unit: what, a: `${k * (n + b)} ${what}`, w: [['M1', `${lin(2 + k, b * (1 + k), 'n')} = ${tot}, so ${2 + k}n = ${tot - b * (1 + k)} and n = ${n}`], ['A1', `${k} × (${n} + ${b}) = ${k * (n + b)}`]] },
    ] };
  });

  RS.paperQ('C13', 'same-number', (r) => {
    const [A, B] = names(r, 2);
    const v = until(() => { const n = r.int(5, 18), c = r.int(2, 5), a = c + r.int(2, 4), d = r.int(2, 9), b = (a - c) * n - c * d; return b >= 2 && b <= 25 && { n, a, b, c, d }; });
    const { n, a, b, c, d } = v, eq = `${lin(a, -b, 'n')} = ${c}(n + ${d})`;
    return { q: `${A} and ${B} both think of the same number, n.\n${A} multiplies the number by ${a} and then subtracts ${b}.\n${B} adds ${d} to the number and then multiplies the result by ${c}.\nThey both get the same answer.`, parts: [
      { t: ['7.12.07', '7.03.09'], q: 'Write an equation in n to show this.', marks: 2, space: 16, a: eq, w: [['B1', `${lin(a, -b, 'n')} or ${c}(n + ${d})`], ['B1', eq]], note: `Accept ${lin(c, c * d, 'n')} for the right-hand side.` },
      { t: ['7.12.06', '7.03.08'], needs: [0], q: 'Solve your equation to find the number.', marks: 2, a: `n = ${n}`, w: [['M1', `${lin(a, -b, 'n')} = ${lin(c, c * d, 'n')}, so ${a - c}n = ${c * d + b}`], ['A1', `n = ${c * d + b} ÷ ${a - c} = ${n}`]], note: 'Finding the number by trial and improvement earns both marks if it is shown to work.' },
    ] };
  });

  RS.paperQ('C13', 'triangle-angles', (r) => {
    const { x, a, b, c } = until(() => { const x = r.int(28, 42), a = r.pick([2, 3]), b = r.pick([1, -1]) * r.int(3, 20), c = 180 - (a + 2) * x - b, top = a * x + b, left = x + c; return c >= 5 && top >= 82 && left >= 44 && left <= 68 && b + c !== 0 && { x, a, b, c }; });
    const top = a * x + b, left = x + c, big = Math.max(top, left), rad = Math.PI / 180, W = 62, cot = (v) => 1 / Math.tan(v * rad), H = W / (cot(left) + cot(x));
    const ax = 1 + H * cot(left), s = b + c, eq = `${lin(a + 2, s)} = 180`;
    const dia = { w: W + 2, h: H + 3, draw(d) {
      const L = [1, H + 1.5], R = [1 + W, H + 1.5], T = [ax, 1.5];
      d.poly([L, R, T], { fill: [242, 245, 248], w: 0.45 });
      d.text(`(${lin(a, b)})°`, T[0] + 0.4 * H * (cot(x) - cot(left)) / 2, T[1] + 0.4 * H + 1, { size: 9 });
      d.text(`(${lin(1, c)})°`, L[0] + 6.5, L[1] - 3.2, { size: 9, align: 'left' });
      d.text('x°', R[0] - 11, R[1] - 3.2, { size: 9 });
    } };
    return { q: 'The diagram shows the three angles of a triangle.', diagram: dia, side: true, parts: [
      { t: ['7.12.07', '7.03.09'], q: 'Write an equation in x, and simplify it.', marks: 1, space: 14, a: eq, note: `Accept the equation before it is simplified: ${lin(a, b)} + ${lin(1, c)} + x = 180.` },
      { t: ['7.12.06', '7.03.07'], needs: [0], q: 'Solve your equation to find the value of x.', marks: 2, a: `x = ${x}`, w: [['M1', `${a + 2}x = 180 ${s > 0 ? M : '+'} ${Math.abs(s)} = ${(a + 2) * x}`], ['A1', `x = ${(a + 2) * x} ÷ ${a + 2} = ${x}`]] },
      { t: ['7.12.05'], needs: [1], q: 'Work out the size of the largest angle.', marks: 1, unit: '°', a: `${a} × ${x} ${b > 0 ? '+' : M} ${Math.abs(b)} = ${big}°`, note: `The angles are ${x}°, ${left}° and ${top}°.` },
    ] };
  });

  /* ---------- C14 Enlargement and symmetry ---------- */
  RS.paperQ('C14', 'enlarge-from-centre', (r) => {
    const W = 18, H = 12, v = until(() => {
      const k = r.pick([2, 3]), w = r.int(2, 4), h = r.int(2, 3), cu = r.int(1, w - 1), cv = r.int(1, h - 1), dx = r.int(0, 4), dy = r.int(0, 2);
      return k * (dx + w) <= W - 2 && k * (dy + h) <= H - 2 && (k * dx > dx + w || k * dy > dy + h) && dx + dy > 1 && w * h - cu * cv >= 3 && { k, w, h, cu, cv, dx, dy };
    });
    const { k, w, h, cu, cv, dx, dy } = v, area = w * h - cu * cv, per = 2 * (w + h), m = r.not(4, 9, [k]), turn = r.int(0, 3), fx = r.chance(0.5), fy = r.chance(0.5);
    let base = [[0, 0], [w, 0], [w, h - cv], [w - cu, h - cv], [w - cu, h], [0, h]];
    if (turn & 1) base = base.map(([x, y]) => [w - x, y]); if (turn & 2) base = base.map(([x, y]) => [x, h - y]);
    const pos = ([x, y]) => [fx ? W - 1 - x : 1 + x, fy ? H - 1 - y : 1 + y];
    const A = base.map(([x, y]) => pos([x + dx, y + dy])), B = base.map(([x, y]) => pos([k * (x + dx), k * (y + dy)])), P = pos([0, 0]);
    // the letter goes in the middle of a whole square of the shape, next to the corner opposite the cut
    const letter = (d, X, Y, n, t, color) => { let p = [n * 0.5, n * 0.5]; if (turn & 1) p[0] = n * w - p[0]; if (turn & 2) p[1] = n * h - p[1]; p = pos([p[0] + n * dx, p[1] + n * dy]); d.text(t, X(p[0]), Y(p[1]), { size: 9, bold: true, color }); };
    const draw = (d, X, Y, done) => {
      shape(d, X, Y, A, '');
      if (done) { shape(d, X, Y, B, '', { color: RED }); const slope = (j) => Math.atan2(Math.abs(B[j][1] - P[1]), Math.abs(B[j][0] - P[0])), rays = [0, 1, 2, 3, 4, 5].sort((i, j) => slope(i) - slope(j)); for (const j of [rays[0], rays[5]]) d.line(X(P[0]), Y(P[1]), X(B[j][0]), Y(B[j][1]), { dash: true, w: 0.2, color: RED }); letter(d, X, Y, k, 'B', RED); }
      letter(d, X, Y, 1, 'A');
      const [px, py] = [X(P[0]), Y(P[1])]; d.line(px - 1.4, py - 1.4, px + 1.4, py + 1.4, { w: 0.5 }); d.line(px - 1.4, py + 1.4, px + 1.4, py - 1.4, { w: 0.5 }); d.text('P', px + (fx ? 2.6 : -2.6), py + (fy ? -2.4 : 2.4), { size: 9, bold: true });
    };
    return { q: 'Shape A and the point P are drawn on a grid. Each square stands for 1 cm by 1 cm.', diagram: squares(W, H, 5, (d, X, Y) => draw(d, X, Y)), parts: [
      { t: ['7.13.04'], q: `Enlarge shape A by scale factor ${k}, with centre P. Label the new shape B.`, marks: 2, space: 0, a: 'Shape B, as drawn', w: [['M1', `Every side of A made ${k === 2 ? 'twice' : '3 times'} as long`], ['A1', 'Every corner in the right place']], note: `Each corner of B is ${k === 2 ? 'twice' : '3 times'} as far from P as the matching corner of A. The dashed lines show this.`, ad: squares(W, H, 5, (d, X, Y) => draw(d, X, Y, true)) },
      { t: ['7.13.04', '6.10.05'], needs: [0], q: 'Work out the perimeter of shape B.', marks: 1, unit: 'cm', a: `${k} × ${per} = ${k * per} cm` },
      { t: ['7.13.06'], needs: [0], q: 'The area of B is how many times the area of A?', marks: 1, unit: 'times', a: `${k}^2 = ${k * k} times`, note: `The areas are ${area} cm^2 and ${area * k * k} cm^2.` },
      { t: ['7.13.06'], q: `Shape C is an enlargement of shape A with scale factor ${m}. Work out the area of shape C.`, marks: 2, unit: 'cm^2', a: `${area * m * m} cm^2`, w: [['M1', `Area of A = ${area} cm^2, and the area is multiplied by ${m}^2 = ${m * m}`], ['A1', `${area} × ${m * m} = ${area * m * m} cm^2`]] },
    ] };
  });

  RS.paperQ('C14', 'describe-enlargement', (r) => {
    const W = 15, H = 10, v = until(() => {
      const k = r.pick([2, 3]), a = r.int(2, 3), b = r.not(2, 4, [a]), cx = r.int(1, 3), cy = r.int(1, 2), dx = r.int(0, 4), dy = r.int(0, 3);
      return cx + k * (dx + a) <= W && cy + k * (dy + b) <= H && (k * dx > dx + a || k * dy > dy + b) && { k, a, b, cx, cy, dx, dy };
    });
    const { k, a, b, cx, cy, dx, dy } = v, fx = r.chance(0.5), fy = r.chance(0.5), T = r.pick([[[0, 0], [a, 0], [0, b]], [[0, 0], [a, 0], [a, b]], [[0, 0], [0, b], [a, b]], [[a, 0], [0, b], [a, b]]]);
    const pos = (x, y) => [fx ? W - x : x, fy ? H - y : y], C = pos(cx, cy), A = T.map(([x, y]) => pos(cx + dx + x, cy + dy + y)), B = T.map(([x, y]) => pos(cx + k * (dx + x), cy + k * (dy + y)));
    const g = (done) => axes({ x: [0, W], y: [0, H], s: 5.4, plot: (d, X, Y) => {
      shape(d, X, Y, A, 'A'); shape(d, X, Y, B, 'B');
      if (done) { A.forEach((p, i) => d.line(X(C[0]), Y(C[1]), X(B[i][0]), Y(B[i][1]), { color: RED, w: 0.25, dash: true })); d.circle(X(C[0]), Y(C[1]), 0.8, { fill: RED, color: RED }); }
    } });
    const area = a * b / 2, small = Math.min(a, b), m = r.not(4, 9, [k]);
    return { q: 'Triangles A and B are drawn on the grid. Each square stands for 1 cm by 1 cm.', diagram: g(false), parts: [
      { t: ['7.13.05'], q: 'Describe fully the single transformation that maps triangle A onto triangle B.', marks: 3, space: 18, line: false, a: `Enlargement, scale factor ${k}, centre (${C[0]}, ${C[1]})`, w: [['B1', 'Enlargement'], ['B1', `Scale factor ${k}`], ['B1', `Centre (${C[0]}, ${C[1]})`]], note: 'Give no marks if more than one transformation is described. Lines through matching corners meet at the centre.', ad: g(true) },
      { t: ['5.09.07', '7.07.01'], q: 'Work out the area of triangle A.', marks: 1, unit: 'cm^2', a: `${a} × ${b} ÷ 2 = ${area} cm^2` },
      { t: ['7.13.06'], needs: [1], q: `Triangle C is also an enlargement of triangle A. The shortest side of triangle C is ${small * m} cm long. Work out the area of triangle C.`, marks: 2, unit: 'cm^2', a: `${area * m * m} cm^2`, w: [['M1', `The scale factor is ${small * m} ÷ ${small} = ${m}`], ['A1', `${area} × ${m}^2 = ${area * m * m} cm^2`]] },
    ] };
  });

  RS.paperQ('C14', 'symmetry-and-shading', (r) => {
    // [name, lines of symmetry, order, corners inside a circle of radius 1, y down]
    const f = r.sign(), box = (p) => p.map(([x, y]) => [x * f, y]);
    const reg = (n) => regular(n, 0, 0, 1, 90);
    const many = r.pick([['equilateral triangle', 3, 3, reg(3).map(([x, y]) => [x, y + 0.2])], ['regular pentagon', 5, 5, reg(5)], ['regular hexagon', 6, 6, regular(6, 0, 0, 1, 0)], ['regular octagon', 8, 8, regular(8, 0, 0, 1, 22.5)], ['cross', 4, 4, [[-0.35, -1], [0.35, -1], [0.35, -0.35], [1, -0.35], [1, 0.35], [0.35, 0.35], [0.35, 1], [-0.35, 1], [-0.35, 0.35], [-1, 0.35], [-1, -0.35], [-0.35, -0.35]]], ['square', 4, 4, [[-0.8, -0.8], [0.8, -0.8], [0.8, 0.8], [-0.8, 0.8]]]]);
    const two = r.pick([['rectangle', 2, 2, [[-1.1, -0.55], [1.1, -0.55], [1.1, 0.55], [-1.1, 0.55]]], ['rhombus', 2, 2, [[0, -0.7], [1.15, 0], [0, 0.7], [-1.15, 0]]]]);
    const turnOnly = r.pick([['parallelogram', 0, 2, box([[-0.5, -0.6], [1.15, -0.6], [0.5, 0.6], [-1.15, 0.6]])], ['Z shape', 0, 2, box([[-1, -0.9], [0.35, -0.9], [0.35, 0.3], [1, 0.3], [1, 0.9], [-0.35, 0.9], [-0.35, -0.3], [-1, -0.3]])]]);
    const one = r.pick([['isosceles trapezium', 1, 1, [[-0.5, -0.65], [0.5, -0.65], [1.1, 0.65], [-1.1, 0.65]]], ['kite', 1, 1, [[0, -0.95], [0.7, -0.35], [0, 1], [-0.7, -0.35]]], ['arrow', 1, 1, box([[-1.1, -0.3], [0.1, -0.3], [0.1, -0.8], [1.1, 0], [0.1, 0.8], [0.1, 0.3], [-1.1, 0.3]])]]);
    const S = r.shuffle([turnOnly, ...r.shuffle([many, two, one]).slice(0, 2)]), L3 = ['A', 'B', 'C'];
    const dia = { w: 140, h: 27, draw(d) { S.forEach((s, i) => { const x = 20 + i * 50; d.poly(s[3].map(([a, b]) => [x + a * 9.5, 10.5 + b * 9.5]), { fill: SHADE, w: 0.45 }); if (s[0] === 'equilateral triangle') s[3].forEach(([a, b], j) => { const [e, g] = s[3][(j + 1) % 3], mx = x + (a + e) * 4.75, my = 10.5 + (b + g) * 4.75, l = Math.hypot(e - a, g - b), u = (g - b) / l * 1.2, v = (a - e) / l * 1.2; d.line(mx - u, my - v, mx + u, my + v, { w: 0.4 }); }); d.text(L3[i], x, 24.5, { size: 9.5, bold: true }); }); } };
    // a 5 by 5 pattern with some partners missing
    const cells = []; for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) if (y < 2 || (y === 2 && x < 2)) cells.push([x, y]);
    const { on, miss } = until(() => {
      const c = r.shuffle(cells).slice(0, 5), on = [], miss = [];
      c.forEach(([x, y], i) => { const a = r.chance(0.5) ? [x, y] : [4 - x, 4 - y], b = [4 - a[0], 4 - a[1]]; on.push(a); (i < 3 ? miss : on).push(b); });
      const key = (l) => l.map(String).sort().join(';'), full = [...on, ...miss], q = full.map(([x, y]) => [4 - y, x]);
      const flips = [([x, y]) => [4 - x, y], ([x, y]) => [x, 4 - y], ([x, y]) => [y, x], ([x, y]) => [4 - y, 4 - x]];
      return key(q) !== key(full) && flips.every((g) => key(full.map(g)) !== key(full)) && { on, miss };
    });
    const pat = (done) => squares(5, 5, 7, (d, X, Y) => {
      const sq = ([x, y], fill, color) => d.poly([[X(x), Y(y)], [X(x + 1), Y(y)], [X(x + 1), Y(y + 1)], [X(x), Y(y + 1)]], { fill, color, w: 0.3 });
      on.forEach((c) => sq(c, [150, 168, 186])); if (done) miss.forEach((c) => sq(c, [240, 190, 190], RED));
    });
    const list = (k) => S.map((s, i) => `${L3[i]}: ${s[k]}`).join(',  ');
    return { q: 'Here are three shapes. They are drawn accurately.', diagram: dia, parts: [
      { t: ['5.05.01'], q: 'How many lines of symmetry does each shape have?', marks: 2, space: 0, lines: L3, a: list(1), w: [['B2', 'All three correct'], ['', 'Give B1 for two correct']] },
      { t: ['5.05.03'], q: 'What is the order of rotational symmetry of each shape?', marks: 2, space: 0, lines: L3, a: list(2), w: [['B2', 'All three correct'], ['', 'Give B1 for two correct']], note: 'Order 1 means the shape has no rotational symmetry. Accept “none” for order 1.' },
      { own: true, t: ['5.05.03'], q: 'Shade exactly 3 more squares so that the whole pattern has rotational symmetry of order 2.', marks: 2, space: 0, diagram: pat(false), a: 'The three squares shown in red', w: [['B2', 'All three squares correct and no others'], ['', 'Give B1 for two correct squares']], note: 'Turn the pattern by half a turn about its centre. Each shaded square must land on a shaded square.', ad: pat(true) },
    ] };
  });

  /* ---------- C15 Cuboids ---------- */
  RS.paperQ('C15', 'cuboid-facts', (r) => {
    const v = until(() => {
      const a = r.int(6, 12), b = r.int(2, 5) + 0.5, c = r.int(3, 8), V = a * b * c, p = r.int(4, 12), q = r.int(3, 9), h = V / (p * q);
      return Math.abs(h * 10 - Math.round(h * 10)) < 1e-9 && h >= 2 && h <= 15 && p > q && ![a, b, c].includes(+h.toFixed(1)) && ![a, c].includes(p) && ![a, c].includes(q) && { a, b, c, V, p, q, h: F.round(h, 1) };
    });
    const { a, b, c, V, p, q, h } = v, n = (x) => F.n(F.round(x, 2)), s = Math.min(5, 42 / ((a + b) * 0.866), 36 / (c + (a + b) / 2)), SA = 2 * (a * b + a * c + b * c);
    return { q: 'The diagram shows a cuboid.', diagram: iso(a, b, c, s, [`${a} cm`, `${b} cm`, `${c} cm`]), side: true, parts: [
      { t: ['7.07.07', '5.09.09'], q: 'Work out the volume of the cuboid.', marks: 2, unit: 'cm^3', a: `${n(V)} cm^3`, w: [['M1', `${a} × ${b} × ${c}`], ['A1', `${n(V)} cm^3`]] },
      { t: ['7.07.08'], q: 'Work out the total surface area of the cuboid.', marks: 3, unit: 'cm^2', a: `${n(SA)} cm^2`, w: [['M1', `Areas of the three different faces: ${a} × ${b} = ${n(a * b)}, ${a} × ${c} = ${n(a * c)}, ${b} × ${c} = ${n(b * c)}`], ['M1', `2 × (${n(a * b)} + ${n(a * c)} + ${n(b * c)})`], ['A1', `${n(SA)} cm^2`]] },
      { t: ['7.07.07', '5.09.09'], needs: [0], q: `Another cuboid has the same volume. Its base is ${p} cm long and ${q} cm wide. Work out its height.`, marks: 2, unit: 'cm', a: `${n(h)} cm`, w: [['M1', `${n(V)} ÷ (${p} × ${q}) = ${n(V)} ÷ ${p * q}`], ['A1', `${n(h)} cm`]] },
    ] };
  });

  RS.paperQ('C15', 'net-of-a-box', (r) => {
    const { a, b, c } = until(() => { const a = r.int(3, 6), b = r.int(1, 3), c = r.int(2, 4); return new Set([a, b, c]).size === 3 && 2 * a + 2 * b <= 17 && c + 2 * b <= 10 && { a, b, c }; });
    const W = 20, H = 14, x0 = Math.floor((W - 2 * a - 2 * b) / 2) + b, y0 = Math.floor((H - 2 * c - 2 * b) / 2) + b, e = r.pick([2.5, 3.5, 4.5, 5.5, 6.5, 7, 8, 9, 11, 12]);
    const rect = (d, X, Y, x, y, w, h, o) => d.poly([[X(x), Y(y)], [X(x + w), Y(y)], [X(x + w), Y(y + h)], [X(x), Y(y + h)]], o);
    const g = (done) => squares(W, H, 5, (d, X, Y) => {
      if (done) for (const q of [[x0 - b, y0, b, c], [x0 + a, y0, b, c], [x0 + a + b, y0, a, c], [x0, y0 + c, a, b], [x0, y0 - b, a, b]]) rect(d, X, Y, ...q, { color: RED, w: 0.5 });
      rect(d, X, Y, x0, y0, a, c, { fill: SHADE, w: 0.55 });
    });
    const SA = 2 * (a * b + a * c + b * c), thing = r.pick(['A closed gift box', 'A closed cardboard box', 'A wooden block', 'A closed metal tin']);
    return { q: `${thing} is a cuboid. It is ${a} cm long, ${b} cm wide and ${c} cm high.`, parts: [
      { t: ['7.08.01', '5.07.02'], q: 'Draw a net of the cuboid on the grid. Each square stands for 1 cm by 1 cm. One face has been drawn for you.', marks: 3, space: 0, diagram: g(false), a: 'One correct net is shown', w: [['B1', 'Six rectangles joined together'], ['B1', `All faces the right size: two each of ${a} by ${c}, ${b} by ${c} and ${a} by ${b}`], ['B1', 'The net folds up to make the cuboid']], note: 'There are other correct nets.', ad: g(true) },
      { t: ['7.07.08'], q: 'Work out the total surface area of the cuboid.', marks: 2, unit: 'cm^2', a: `${SA} cm^2`, w: [['M1', `2 × (${a} × ${b} + ${a} × ${c} + ${b} × ${c}) = 2 × (${a * b} + ${a * c} + ${b * c})`], ['A1', `${SA} cm^2`]], note: 'Counting the squares on the net is also a correct method.' },
      { own: true, t: ['7.07.08'], q: `A cube has a total surface area of ${F.n(6 * e * e)} cm^2. Work out the length of one edge of the cube.`, marks: 2, unit: 'cm', a: `${e} cm`, w: [['M1', `Area of one face: ${F.n(6 * e * e)} ÷ 6 = ${F.n(e * e)} cm^2`], ['A1', `√${F.n(e * e)} = ${e} cm`]] },
    ] };
  });

  RS.paperQ('C15', 'packing-a-crate', (r) => {
    const { a, b, c } = until(() => { const a = r.int(3, 5), b = r.int(2, 4), c = r.int(2, 4); return new Set([a, b, c]).size === 3 && a > b && { a, b, c }; });
    const { n1, n2 } = until(() => { const n1 = r.int(4, 8), n2 = r.not(3, 7, [n1]); return a * n1 > b * n2 && { n1, n2 }; }), n3 = r.int(3, 6), N = n1 * n2 * n3, v = a * b * c, k = 5 * r.int(2, Math.floor(N / 10)) + r.int(1, 4);
    const [thing, one] = r.pick([['soap', 'bar of soap'], ['raisins', 'box of raisins'], ['tea', 'box of tea'], ['chalk', 'box of chalk']]), who = r.name();
    const paper = (done) => isoDots(112, 52, (d, P) => {
      if (done) { const o = { color: RED, w: 0.5 }; d.poly([P(0, 0, 0), P(a, 0, 0), P(a, 0, c), P(0, 0, c)], o); d.poly([P(0, 0, 0), P(0, b, 0), P(0, b, c), P(0, 0, c)], o); d.poly([P(0, 0, c), P(a, 0, c), P(a, b, c), P(0, b, c)], o); }
      d.line(...P(0, 0, 0), ...P(0, 0, c), { w: 0.7 });
    });
    const item = one.startsWith('bar') ? 'bar' : 'box', items = item === 'bar' ? 'bars' : 'boxes';
    return { q: `One ${one} is a cuboid. It is ${a} cm long, ${b} cm wide and ${c} cm high.`, parts: [
      { t: ['7.08.02'], q: `Draw the ${item} on the isometric paper. The dots are 1 cm apart. The front edge has been drawn for you.`, marks: 2, space: 0, diagram: paper(false), a: 'As drawn', w: [['B1', `One more edge of ${a} cm or ${b} cm drawn the right length along the dots`], ['B1', 'All nine edges that can be seen are correct']], note: 'The long side may go to the left instead of the right. Ignore dashed lines for hidden edges.', ad: paper(true) },
      { t: ['7.08.04'], q: `The ${items} are packed into a crate ${a * n1} cm long, ${b * n2} cm wide and ${c * n3} cm high. Work out how many ${items} fill the crate exactly.`, marks: 3, unit: items, a: `${N} ${items}`, w: [['M1', `${a * n1} ÷ ${a} = ${n1} along the length`], ['M1', `${b * n2} ÷ ${b} = ${n2} across, and ${c * n3} ÷ ${c} = ${n3} up`], ['A1', `${n1} × ${n2} × ${n3} = ${N}`]], note: `Or divide the volumes: ${a * n1 * b * n2 * c * n3} ÷ ${v} = ${N}. Give M1 for each volume.` },
      { t: ['7.07.07', '5.09.09'], needs: [1], q: `${who} takes ${k} ${items} out of the full crate. Work out the volume of the space this leaves.`, marks: 2, unit: 'cm^3', a: `${k * v} cm^3`, w: [['M1', `Volume of one ${item}: ${a} × ${b} × ${c} = ${v} cm^3`], ['A1', `${k} × ${v} = ${k * v} cm^3`]] },
    ] };
  });

  /* ---------- C16 Reading graphs ---------- */
  RS.paperQ('C16', 'bike-ride-graph', (r) => {
    const v = until(() => {
      const t1 = r.pick([20, 30, 40]), v1 = r.pick([12, 15, 18, 21, 24]), d1 = v1 * t1 / 60, t2 = r.pick([10, 20, 30]), t3 = r.pick([10, 20, 30]), d2 = r.int(2, 5), v2 = d2 / t3 * 60, t4 = r.pick([10, 20]), D = d1 + d2, v3 = r.pick([12, 14, 15, 16, 18, 20, 21, 22, 24]), t5 = D / v3 * 60;
      return Number.isInteger(d1) && Number.isInteger(t5) && t5 % 10 === 0 && v2 >= 8 && v2 <= 20 && v2 !== v1 && v3 !== v1 && D <= 13 && D >= 6 && t1 + t2 + t3 + t4 + t5 <= 120 && { t1, v1, d1, t2, t3, d2, t4, D, v3, t5 };
    });
    const { t1, v1, d1, t2, t3, t4, D, v3, t5 } = v, who = r.name(), [stop, end] = r.pick([['a shop', 'the beach'], ['a café', 'the lake'], ['a viewpoint', 'a farm'], ['the library', 'the sports centre']]), the = stop.replace(/^a /, 'the '), there = end.replace(/^a /, 'the '), s3 = t1 + t2, s4 = s3 + t3, s5 = s4 + t4, back = s5 + t5;
    const pts = [[0, 0], [t1, d1], [s3, d1], [s4, D], [s5, D]], top = D + 1;
    const g = (done) => axes({ x: [0, 120], y: [0, top], s: 1.12, sy: Math.min(6, 54 / top), step: 10, ystep: 1, xl: 'Time since leaving home (minutes)', yl: 'Distance from home (km)', plot: (d, X, Y) => {
      if (done) { d.line(X(0), Y(d1), X(t1), Y(d1), { color: RED, w: 0.35, dash: true }); d.line(X(t1), Y(d1), X(t1), Y(0), { color: RED, w: 0.35, dash: true }); }
      for (let i = 1; i < pts.length; i++) d.line(X(pts[i - 1][0]), Y(pts[i - 1][1]), X(pts[i][0]), Y(pts[i][1]), { w: 0.7 });
      if (done) d.line(X(s5), Y(D), X(back), Y(0), { color: RED, w: 0.7 });
    } });
    return { q: `${who} cycles from home to ${end}, stopping at ${stop} on the way. The graph shows the journey until ${who} leaves ${there}.`, diagram: g(false), parts: [
      { t: ['7.15.07'], q: `How far is ${the} from ${who}’s home?`, marks: 1, unit: 'km', a: `${d1} km`, note: 'No tolerance: the point is on the grid lines.' },
      { t: ['7.15.07'], q: `For how many minutes did ${who} stop at ${the}?`, marks: 1, unit: 'minutes', a: `${s3} ${M} ${t1} = ${t2} minutes` },
      { t: ['7.15.05', '7.15.07'], q: `Work out ${who}’s speed, in km/h, on the way from home to ${the}.`, marks: 2, unit: 'km/h', a: `${v1} km/h`, w: [['M1', `${d1} km in ${t1} minutes, which is {${t1}|60} hour`], ['A1', `${d1} ÷ ${t1} × 60 = ${v1} km/h`]] },
      { t: ['7.15.07', '7.15.04'], q: `${who} then cycles straight home at a steady ${v3} km/h. Complete the graph.`, marks: 2, space: 14, a: `Straight line from (${s5}, ${D}) to (${back}, 0)`, w: [['M1', `Time for the journey home = ${D} ÷ ${v3} × 60 = ${t5} minutes`], ['A1', `Straight line that reaches 0 km at ${s5} + ${t5} = ${back} minutes`]], note: 'Allow 1 minute either way for the end of the line. The dashed lines show the reading for parts (a) and (c).', ad: g(true) },
    ] };
  });

  RS.paperQ('C16', 'cooling-drink', (r) => {
    const A = r.pick([10, 15]), h = r.pick([4, 6, 8, 10, 12, 20]), st = h / 2, T = (t) => A + 80 * 2 ** (-t / h), who = r.name(), drink = r.pick(['tea', 'soup', 'hot chocolate', 'coffee']);
    const g = (done) => axes({ x: [0, 5 * h], y: [0, 100], s: 11.5 / st, sy: 0.5, step: st, ystep: 10, xl: 'Time (minutes)', yl: 'Temperature (°C)', plot: (d, X, Y) => {
      for (let v = 5; v < 100; v += 10) d.line(X(0), Y(v), X(5 * h), Y(v), { color: [214, 219, 226], w: 0.12 });
      if (done) [1, 2, 3].forEach((k) => { d.line(X(0), Y(T(k * h)), X(k * h), Y(T(k * h)), { color: RED, w: 0.35, dash: true }); d.line(X(k * h), Y(T(k * h)), X(k * h), Y(0), { color: RED, w: 0.35, dash: true }); });
      const p = []; for (let i = 0; i <= 100; i++) p.push([X(5 * h * i / 100), Y(T(5 * h * i / 100))]); d.poly(p, { open: true, w: 0.6 });
    } });
    return { q: `${who} makes a mug of ${drink} and leaves it to cool. The graph shows its temperature.`, diagram: g(false), parts: [
      { t: ['5.12.01', '6.01.04'], q: `What is the temperature of the ${drink} at the start?`, marks: 1, unit: '°C', a: `${A + 80}°C`, note: 'Allow 1°C either way in every reading of temperature.' },
      { t: ['5.12.01', '6.01.04'], q: `What is its temperature after ${3 * h} minutes?`, marks: 1, unit: '°C', a: `${A + 10}°C` },
      { t: ['5.12.02', '5.12.01'], q: `${who} likes ${drink} when it is between ${A + 20}°C and ${A + 40}°C. For how many minutes is the ${drink} between these temperatures?`, marks: 2, space: 18, unit: 'minutes', a: `${h} minutes`, w: [['M1', `Reads ${h} minutes at ${A + 40}°C and ${2 * h} minutes at ${A + 20}°C`], ['A1', `${2 * h} ${M} ${h} = ${h} minutes`]], note: `Allow ${st >= 5 ? 1 : 'half a'} minute either way in each reading of time.` },
      { t: ['5.12.01', '6.01.04'], q: `By how many degrees does the temperature fall in the first ${h} minutes?`, marks: 1, unit: '°C', a: `${A + 80} ${M} ${A + 40} = 40°C`, note: 'Follow through from readings that are within the tolerance.' },
      { t: ['5.12.02'], q: `Does the ${drink} cool at the same rate all the time? Explain how the graph shows this.`, marks: 1, space: 14, line: false, a: 'No. It cools quickly at first and then more slowly, because the graph gets less steep.', note: 'For the mark, the answer must say “no” (or that cooling slows down) and mention the steepness, the curve, or temperature falls read from the graph. The dashed lines show the readings for parts (b) and (c).', ad: g(true) },
    ] };
  });

  RS.paperQ('C16', 'scatter-and-outlier', (r) => {
    const c = r.pick([
      { m: 1, who: 'how long some pupils practised juggling, and how many catches they then made', x: [0, 1], y: [0, 10], xl: 'Practice (hours)', yl: 'Number of catches', xs: (v) => `${plural(v, 'hour')} of practice`, ys: (v) => `${v} catches`, ask: (v) => `a pupil who practised for ${v} hours`, unit: 'catches', far: 50 },
      { m: 1, who: 'the midday temperature on some days, and how many ice creams a kiosk sold', x: [10, 2], y: [0, 20], xl: 'Temperature (°C)', yl: 'Ice creams sold', xs: (v) => `${v}°C`, ys: (v) => `${v} ice creams`, ask: (v) => `a day when the temperature is ${v}°C`, unit: 'ice creams', far: 45 },
      { m: -1, who: 'the midday temperature on some days, and how many hot drinks a café sold', x: [0, 2], y: [0, 10], xl: 'Temperature (°C)', yl: 'Hot drinks sold', xs: (v) => `${v}°C`, ys: (v) => `${v} hot drinks`, ask: (v) => `a day when the temperature is ${v}°C`, unit: 'hot drinks', far: 40 },
      { m: -1, who: 'the ages of some cars of the same model, and what they are worth', x: [0, 1], y: [0, 2], xl: 'Age (years)', yl: 'Value (thousands of pounds)', xs: (v) => `${plural(v, 'year')} old`, ys: (v) => `£${v * 1000 >= 10000 ? F.n(v * 1000, { sep: true }) : v * 1000}`, ask: (v) => `a car that is ${v} years old`, unit: '', far: 30 },
    ]);
    // worked out in squares: the line goes through (0, k), going up or down 1 square for every 2 across
    const k = c.m > 0 ? r.int(2, 3) : r.int(7, 8), at = (x) => k + c.m * x / 2;
    const { P, O } = until(() => {
      const P = Array.from({ length: 10 }, (_, i) => [i + 0.5 + 0.25 * r.int(-1, 1), 0.25 * r.int(-3, 3)]), sx = P.reduce((s, p) => s + p[0], 0) / 10, me = P.reduce((s, p) => s + p[1], 0) / 10;
      const sl = P.reduce((s, p) => s + (p[0] - sx) * p[1], 0) / P.reduce((s, p) => s + (p[0] - sx) ** 2, 0), O = [r.int(2, 8), r.int(1, 9)], gap = Math.abs(O[1] - at(O[0]));
      const Q = P.map(([x, e]) => [x, at(x) + e]);
      return Math.abs(me) < 0.06 && Math.abs(sl) < 0.02 && P.filter((p) => Math.abs(p[1]) > 0.4).length >= 5 && gap >= 3 && gap <= 4.5 && Q.every((q) => q[1] > 0.3 && q[1] < 9.8 && Math.hypot(q[0] - O[0], q[1] - O[1]) > 1.5) && { P: Q, O };
    });
    const ux = (v) => c.x[0] + v * c.x[1], uy = (v) => c.y[0] + v * c.y[1], e = r.pick([4, 6].filter((v) => v !== O[0]).concat(O[0] === 2 ? [] : [2])), ans = at(e);
    const g = (done) => axes({ x: [ux(0), ux(10)], y: [uy(0), uy(10)], s: 11.5 / c.x[1], sy: 5.2 / c.y[1], step: c.x[1], ystep: c.y[1], xl: c.xl, yl: c.yl, plot: (d, X, Y) => {
      const cross = ([x, y], o) => { const a = X(ux(x)), b = Y(uy(y)); d.line(a - 1, b - 1, a + 1, b + 1, o); d.line(a - 1, b + 1, a + 1, b - 1, o); };
      if (done) { d.line(X(ux(0)), Y(uy(at(0))), X(ux(10)), Y(uy(at(10))), { color: RED, w: 0.5 }); d.line(X(ux(e)), Y(uy(0)), X(ux(e)), Y(uy(ans)), { color: RED, w: 0.35, dash: true }); d.line(X(ux(e)), Y(uy(ans)), X(ux(0)), Y(uy(ans)), { color: RED, w: 0.35, dash: true }); d.circle(X(ux(O[0])), Y(uy(O[1])), 2.2, { color: RED, w: 0.35 }); }
      [...P, O].forEach((p) => cross(p, { w: 0.5 }));
    } });
    const money = c.unit === '', half = c.y[1] / 2, lo = uy(ans) - half, hi = uy(ans) + half;
    return { q: `The scatter graph shows ${c.who}.`, diagram: g(false), parts: [
      { t: ['7.04.06'], q: 'What type of correlation does the graph show?', marks: 1, a: c.m > 0 ? 'Positive correlation' : 'Negative correlation' },
      { t: ['7.04.06', '5.12.01'], q: 'One point does not fit the pattern. Write down the two numbers it shows.', marks: 1, space: 0, lines: [c.xl, c.yl.replace('Value (thousands of pounds)', 'Value (£)')], a: `${c.xs(ux(O[0]))} and ${c.ys(uy(O[1]))}`, note: `The point is ringed in part (c). Both values are needed for the mark.${money ? ` Accept ${uy(O[1])} thousand, or ${uy(O[1])} read from the scale in thousands.` : ''}` },
      { t: ['7.04.07'], q: 'Draw a line of best fit on the graph.', marks: 1, space: 0, a: 'As drawn', note: `Accept a straight ruled line that follows the trend with about half the points on each side, ignoring the point that does not fit. At ${c.xs(ux(1))} and at ${c.xs(ux(9))} it should be within one square of the line shown. The dashed lines show the reading for part (d).`, ad: g(true) },
      { t: ['7.04.08'], needs: [2], q: `Use your line to estimate ${money ? 'the value of' : 'the number of ' + c.unit + ' for'} ${c.ask(ux(e))}.${money ? ' Give your answer in pounds.' : ''}`, marks: 2, space: 14, unit: c.unit || undefined, a: `About ${c.ys(uy(ans))}`, w: [['M1', `Reads up from ${c.xs(ux(e))} to the line, then across`], ['A1', `${c.ys(uy(ans))}, or the correct reading from the pupil’s own line`]], note: `Allow ${money ? `£${lo * 1000} to £${hi * 1000}`.replace(/£(\d\d)(\d{3})/g, '£$1 $2') : `${lo} to ${hi}`} if the line is not clear, or half a square either way from the pupil’s own line.` },
      { t: ['7.04.08'], q: `Why should you not use the line for ${c.ask(c.far)}?`, marks: 1, space: 14, line: false, a: `${c.xs(c.far)} is far outside the data, so the pattern may not carry on.`, note: 'For the mark, the answer must say that the value is outside the range of the data, or that the pattern may not carry on that far.' },
    ] };
  });

  /* ---------- C17 Money and number problems ---------- */
  RS.paperQ('C17', 'member-or-not', (r) => {
    const [place, act] = r.pick([['A swimming pool', 'swim'], ['A climbing centre', 'visit'], ['A trampoline park', 'session'], ['An ice rink', 'visit']]), who = r.name();
    const { m, p, q, n } = until(() => { const m = 100 * r.int(12, 36), p = 5 * r.int(25, 60), q = p + 5 * r.int(35, 80), e = m / (q - p), n = r.int(5, 16); return !Number.isInteger(e) && e > 6 && e < 16 && Math.abs(n - e) > 1.5 && n < 17 && { m, p, q, n }; });
    const A = m + n * p, B = n * q, need = Math.ceil(m / (q - p)), s = act + 's';
    return { q: `${place} has two ways to pay.\n**Member:** pay ${pence(m)} a month, and then ${pence(p)} for each ${act}.\n**Non-member:** pay ${pence(q)} for each ${act}, with no monthly charge.`, parts: [
      { t: ['5.06.06', '7.14.06'], q: `${who} plans ${n} ${s} next month. Which way is cheaper, and by how much?`, marks: 2, space: 22, line: false, a: `${A < B ? 'Member' : 'Non-member'}, cheaper by ${pence(Math.abs(A - B))}`, w: [['M1', `Member: ${pence(m)} + ${n} × ${pence(p)} = ${pence(A)}, and non-member: ${n} × ${pence(q)} = ${pence(B)}`], ['A1', `${A < B ? 'Member' : 'Non-member'}: ${pence(Math.max(A, B))} ${M} ${pence(Math.min(A, B))} = ${pence(Math.abs(A - B))}`]] },
      { t: ['5.06.06', '7.14.06'], q: `What is the smallest number of ${s} in a month that makes being a member cheaper?`, marks: 2, unit: s, a: `${need} ${s}`, w: [['M1', `A member saves ${pence(q)} ${M} ${pence(p)} = ${pence(q - p)} on each ${act}, so work out ${pence(m)} ÷ ${pence(q - p)} = ${cut(m, q - p, 100)}`], ['A1', `${need} ${s}`]], note: `Check: ${need - 1} ${s} cost ${pence(m + (need - 1) * p)} or ${pence((need - 1) * q)}, and ${need} cost ${pence(m + need * p)} or ${pence(need * q)}. Trying both numbers is a correct method.` },
    ] };
  });

  RS.paperQ('C17', 'dripping-tap', (r) => {
    const D = r.int(3, 19), h = r.int(2, 22), m = r.int(3, 57), N = ((D * 24 + h) * 60 + m) * 60, who = r.name(), room = r.pick(['a kitchen', 'a bathroom', 'a garage', 'a classroom']);
    const { s, v, d } = until(() => { const s = r.pick([2, 3, 4, 5, 6, 8]), v = r.pick([0.2, 0.25, 0.3, 0.4, 0.5]), d = r.pick([7, 10, 14, 28, 30, 31]), L = 86.4 * d * v / s * 100; return Math.abs(L - Math.round(L)) < 1e-7 && { s, v, d }; });
    const drips = 86400 / s * d, L = F.round(drips * v / 1000, 2);
    return { q: `A tap in ${room} is dripping.`, parts: [
      { t: ['5.02.04'], q: `${who} works out that the tap has been dripping for ${F.n(N, { sep: true })} seconds. Write this time in days, hours and minutes.`, marks: 2, space: 22, lines: ['Days', 'Hours', 'Minutes'], a: `${D} days, ${h} hours and ${plural(m, 'minute')}`, w: [['M1', `${F.n(N, { sep: true })} ÷ 60 = ${big(N / 60)} minutes, and one day is 24 × 60 = 1440 minutes`], ['A1', `${big(N / 60)} = ${D} × 1440 + ${h} × 60 + ${m}, so ${D} days, ${h} hours and ${m} minutes`]], note: `The M1 is for a correct division by 60 or 86 400. A calculator gives ${cut(N, 86400, 1000)} days, which is ${D} whole days.` },
      { t: ['5.09.02'], q: `The tap drips once every ${s} seconds. Each drip is ${v} ml of water. Work out how many litres of water drip from the tap in ${d} days.`, marks: 2, unit: 'litres', a: `${F.n(L)} litres`, w: [['M1', `Number of drips: ${d} × 24 × 60 × 60 ÷ ${s} = ${big(drips)}`], ['A1', `${big(drips)} × ${v} = ${big(F.round(drips * v, 2))} ml, which is ${F.n(L)} litres`]], note: 'If the answer is left in millilitres, give 1 mark only.' },
    ] };
  });

  RS.paperQ('C17', 'swapping-coins', (r) => {
    const [who, other] = names(r, 2), [X, Y, Z] = r.pick([['gold', 'silver', 'bronze'], ['ruby', 'emerald', 'pearl'], ['dragon', 'wizard', 'goblin'], ['red', 'blue', 'green']]);
    const w = until(() => {
      const a = r.int(2, 4), b = r.int(a + 1, 9), c = r.int(2, 5), d = r.int(c + 1, 9); if (F.gcd(a, b) > 1 || F.gcd(c, d) > 1 || b === c || (a === c && b === d)) return 0;
      const i = r.pick([2, 3, 4, 5, 6, 8, 10]), j = r.pick([4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20]); // i swaps of X, j swaps of Y
      return (b * i) % c === 0 && (c * j) % b === 0 && a * i !== a * c * j / b && a * c * j / b >= 4 && b * i / c > 1 && { a, b, c, d, i, j };
    });
    const { a, b, c, d, i, j } = w, g1 = a * i, s1 = b * i, z1 = s1 / c * d, z2 = d * j, s2 = c * j, g2 = s2 / b * a, t = ['7.14.05', '7.14.04'];
    return { q: `In a board game, players can swap coins with the bank.\n${a} ${X} coins are worth the same as ${b} ${Y} coins.\n${c} ${Y} coins are worth the same as ${d} ${Z} coins.`, parts: [
      { t, q: `${who} swaps ${g1} ${X} coins for ${Z} coins. How many ${Z} coins does ${who} get?`, marks: 2, unit: 'coins', a: `${z1} ${Z} coins`, w: [['M1', `${g1} ÷ ${a} × ${b} = ${s1} ${Y} coins`], ['A1', `${s1} ÷ ${c} × ${d} = ${z1} ${Z} coins`]] },
      { t, q: `${other} swaps ${z2} ${Z} coins for ${X} coins. How many ${X} coins does ${other} get?`, marks: 2, unit: 'coins', a: `${g2} ${X} coins`, w: [['M1', `${z2} ÷ ${d} × ${c} = ${s2} ${Y} coins`], ['A1', `${s2} ÷ ${b} × ${a} = ${g2} ${X} coins`]] },
    ] };
  });

  /* ---------- C18 Reasoning puzzles ---------- */
  /** a table of cells cw by ch, with extra mm on the left. cell(i, j) => { t, fill, color, sym }, row i, column j */
  const table = (rows, cols, cw, ch, cell, extra = 0) => ({ w: cols * cw + extra + 1, h: rows * ch + 1, draw(d) {
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { const c = cell(i, j); if (!c) continue; const x = 0.5 + j * cw + extra, y = 0.5 + i * ch; if (!c.open) d.poly([[x, y], [x + cw, y], [x + cw, y + ch], [x, y + ch]], { fill: c.fill, w: 0.35 }); if (c.sym) c.sym(d, x + cw / 2, y + ch / 2); if (c.t != null) d.text(String(c.t), x + cw / 2, y + ch / 2, { size: 10, bold: c.bold, color: c.color }); }
  } });

  RS.paperQ('C18', 'multiplication-grid', (r) => {
    // One row has a prime heading and two products whose other headings share no factor, so the highest common factor gives the heading.
    const pr = r.pick([3, 5, 7, 11]), v = until(() => { const R = [pr, ...r.shuffle([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]).filter((x) => x !== pr).slice(0, 2)], C = r.shuffle([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]).slice(0, 3); return F.gcd(C[0], C[1]) === 1 && !C.includes(pr) && { R, C }; });
    const ro = r.shuffle([0, 1, 2]), co = r.shuffle([0, 1, 2]), R = ro.map((i) => v.R[i]), C = co.map((i) => v.C[i]), link = r.int(0, 1), last = r.int(0, 2);
    const known = (i, j) => { const a = ro[i], b = co[j]; return (a === 0 && b < 2) || (a === 1 && (b === link || b === 2)) || (a === 2 && b === last); };
    const p = (a, b) => v.R[a] * v.C[b], HEAD = [226, 233, 240];
    const g = (done) => table(4, 4, 14, 10, (i, j) => (i === 0 && j === 0 ? { t: '×', fill: HEAD, bold: true } : i === 0 ? { t: done ? C[j - 1] : null, fill: HEAD, color: RED } : j === 0 ? { t: done ? R[i - 1] : null, fill: HEAD, color: RED } : known(i - 1, j - 1) ? { t: p(ro[i - 1], co[j - 1]) } : { t: done ? p(ro[i - 1], co[j - 1]) : null, color: RED }));
    const sum = v.R.reduce((s, x) => s + x, 0) * v.C.reduce((s, x) => s + x, 0);
    return { q: 'This is a multiplication grid. The six headings, in the shaded squares, are missing. Each heading is a whole number from 2 to 12.', diagram: g(false), side: true, parts: [
      { t: ['5.08.05', '5.02.10'], q: 'Complete the grid. Use this space for working.', marks: 4, space: 30, a: `Headings across: ${C.join(', ')}. Headings down: ${R.join(', ')}.`, w: [['M1', `${p(0, 0)} and ${p(0, 1)} are in the same row. The only number from 2 to 12 that divides both is ${pr}, so this is the heading of the row`], ['M1', `The headings above them are ${p(0, 0)} ÷ ${pr} = ${v.C[0]} and ${p(0, 1)} ÷ ${pr} = ${v.C[1]}`], ['A1', 'All six headings correct'], ['A1', 'All nine products correct']], note: 'This is the only answer.', ad: g(true) },
      { t: ['7.05.10'], needs: [0], q: 'Work out the total of the nine numbers in the white squares.', marks: 1, a: String(sum), note: `Quick check: ${v.R.reduce((s, x) => s + x, 0)} × ${v.C.reduce((s, x) => s + x, 0)} = ${sum}. Follow through from the pupil’s grid.` },
    ] };
  });

  RS.paperQ('C18', 'shape-values', (r) => {
    const SY = {
      circle: (d, x, y) => d.circle(x, y, 2.9, { fill: SHADE }),
      square: (d, x, y) => d.poly([[x - 2.7, y - 2.7], [x + 2.7, y - 2.7], [x + 2.7, y + 2.7], [x - 2.7, y + 2.7]], { fill: [250, 224, 180] }),
      triangle: (d, x, y) => d.poly([[x, y - 3], [x + 3.3, y + 2.6], [x - 3.3, y + 2.6]], { fill: [205, 228, 205] }),
    };
    const [A, B, C] = r.shuffle(['circle', 'square', 'triangle']);
    const dif = r.int(2, 9), b = r.int(3, 14), a = b + dif, c = r.not(4, 20, [a, b]), val = { [A]: a, [B]: b, [C]: c };
    const X = [A, A, B], Y = [A, B, B], Z = r.pick([[C, C, A], [C, C, B]]), rows = r.shuffle([['X', X], ['Y', Y], ['Z', Z]]).map(([n, s]) => [n, r.shuffle(s)]);
    const tot = (s) => s.reduce((t, n) => t + val[n], 0), at = (n) => rows.findIndex((q) => q[0] === n) + 1, col = r.int(0, 2), colSum = rows.reduce((t, q) => t + val[q[1][col]], 0), z = Z[2];
    const g = table(4, 5, 11, 10, (i, j) => (i === 3 ? (j === col + 1 ? { open: true, t: '?', bold: true } : null) : j === 0 ? { open: true, sym: (d, x, y) => d.text(`Row ${i + 1}`, x + 3.5, y, { size: 10, align: 'right' }) } : j === 4 ? { open: true, t: tot(rows[i][1]), bold: true } : { sym: SY[rows[i][1][j - 1]] }), 2);
    const cap = (s) => s[0].toUpperCase() + s.slice(1);
    return { q: 'Each shape stands for a whole number. The same shape always stands for the same number. The number at the end of each row is the total of that row.', diagram: g, side: true, parts: [
      { t: ['6.08.04'], q: `Look at rows ${Math.min(at('X'), at('Y'))} and ${Math.max(at('X'), at('Y'))}. How much more is a ${A} worth than a ${B}?`, marks: 1, a: `${tot(X)} ${M} ${tot(Y)} = ${dif}`, note: `Row ${at('X')} has one more ${A} and one fewer ${B} than row ${at('Y')}. Everything else is the same.` },
      { t: ['6.08.04'], needs: [0], q: 'Work out the value of each shape.', marks: 3, space: 30, lines: [cap(A), cap(B), cap(C)], a: `${A} = ${a}, ${B} = ${b}, ${C} = ${c}`, w: [['M1', `Change the ${B} in row ${at('X')} into a ${A}: 3 ${A}s = ${tot(X)} + ${dif} = ${3 * a}`], ['A1', `${cap(A)} = ${3 * a} ÷ 3 = ${a}, and ${B} = ${a} ${M} ${dif} = ${b}`], ['A1', `Row ${at('Z')}: 2 ${C}s = ${tot(Z)} ${M} ${val[z]} = ${2 * c}, so ${C} = ${c}`]], note: 'This is the only answer. Give full marks for values found by trying numbers.' },
      { t: ['6.08.04'], needs: [1], q: 'Work out the column total marked with a question mark.', marks: 1, a: `${rows.map((q) => val[q[1][col]]).join(' + ')} = ${colSum}` },
    ] };
  });

  RS.paperQ('C18', 'painted-block', (r) => {
    const a = r.int(4, 7), b = r.int(3, 5), c = r.not(3, 5, [a === 4 && b === 4 ? 4 : 0]), s = 4.6, cx = Math.cos(Math.PI / 6), colour = r.pick(['red', 'blue', 'green', 'yellow']);
    const w = (a + b) * cx * s + 3, h = (c + (a + b) / 2) * s + 3, P = (x, y, z) => [1.5 + (x + b - y) * cx * s, h - 1.5 - ((x + y) / 2 + z) * s];
    const dia = { w, h, draw(d) {
      d.poly([P(0, 0, 0), P(a, 0, 0), P(a, 0, c), P(0, 0, c)], { fill: [226, 233, 240] }); d.poly([P(0, 0, 0), P(0, b, 0), P(0, b, c), P(0, 0, c)], { fill: [206, 216, 226] }); d.poly([P(0, 0, c), P(a, 0, c), P(a, b, c), P(0, b, c)], { fill: [242, 245, 248] });
      const l = (p, q) => d.line(...p, ...q, { w: 0.2 });
      for (let i = 1; i < a; i++) { l(P(i, 0, 0), P(i, 0, c)); l(P(i, 0, c), P(i, b, c)); }
      for (let i = 1; i < b; i++) { l(P(0, i, 0), P(0, i, c)); l(P(0, i, c), P(a, i, c)); }
      for (let i = 1; i < c; i++) { l(P(0, 0, i), P(a, 0, i)); l(P(0, 0, i), P(0, b, i)); }
    } };
    const e = [a - 2, b - 2, c - 2], in3 = e[0] * e[1] * e[2], two = 4 * (e[0] + e[1] + e[2]);
    return { q: `Small white cubes are glued together to make a solid block. The block is ${a}\u00a0cubes long, ${b}\u00a0cubes wide and ${c}\u00a0cubes high. The whole outside of the block, including the bottom, is painted ${colour}. Then the block is taken apart.`, diagram: dia, side: true, parts: [
      { t: ['5.09.08', '7.07.07'], q: 'How many small cubes are there altogether?', marks: 1, a: `${a} × ${b} × ${c} = ${a * b * c}` },
      { t: ['5.07.01'], q: `How many small cubes have exactly three ${colour} faces?`, marks: 1, a: '8', note: 'These are the corners of the block.' },
      { t: ['5.07.01'], q: `How many small cubes have exactly two ${colour} faces?`, marks: 2, a: String(two), w: [['M1', `These are along the edges, but not at the corners: ${e[0]}, ${e[1]} or ${e[2]} cubes on each edge`], ['A1', `4 × (${e.join(' + ')}) = ${two}`]], note: 'Each length of edge appears 4 times. Give M1 for a correct count along one edge.' },
      { t: ['5.09.08', '7.07.07'], q: `How many small cubes have no ${colour} paint on them?`, marks: 1, a: `${e.join(' × ')} = ${in3}`, note: `Taking one layer off every side leaves a hidden block of ${e.join(' by ')}.` },
    ] };
  });
})();
