/* Year 7 · Unit 7.17 Curved Graphs */
(function () {
  const { topic, fmt: F } = RS;
  const n = F.n, b = F.b, M = F.MINUS, ex = F.expr, term = F.term, sg = F.signed;
  const FAINT = [205, 210, 218];
  const XS = [-3, -2, -1, 0, 1, 2, 3];
  const list = (arr) => arr.map(n).join(', ');
  const pt = (x, y) => '(' + n(x) + ', ' + n(y) + ')';

  /** Table: rows = [[label, cell, cell, ...], ...]; '' cells are left blank. */
  function table(d, x0, y0, rows, cw, ch, lw) {
    const nc = rows[0].length - 1, W = lw + nc * cw, H = rows.length * ch;
    for (let i = 0; i <= rows.length; i++) d.line(x0, y0 + i * ch, x0 + W, y0 + i * ch, { w: 0.25 });
    d.line(x0, y0, x0, y0 + H, { w: 0.25 });
    for (let j = 0; j <= nc; j++) d.line(x0 + lw + j * cw, y0, x0 + lw + j * cw, y0 + H, { w: 0.25 });
    rows.forEach((row, i) => row.forEach((c, j) => {
      if (c === '') return;
      d.text(String(c), j === 0 ? x0 + lw / 2 : x0 + lw + (j - 0.5) * cw, y0 + (i + 0.5) * ch, { size: 7.5, bold: j === 0 });
    }));
  }
  const tableW = (nc, cw, lw) => lw + nc * cw;

  /** Axes with a light unit grid. o = { x0, y0, w, h, xmin, xmax, ymin, ymax, yStep }. Returns { X, Y }. */
  function axes(d, o) {
    const sx = o.w / (o.xmax - o.xmin), sy = o.h / (o.ymax - o.ymin);
    const X = (x) => o.x0 + (x - o.xmin) * sx, Y = (y) => o.y0 + (o.ymax - y) * sy;
    for (let x = o.xmin; x <= o.xmax; x++) d.line(X(x), Y(o.ymax), X(x), Y(o.ymin), { color: FAINT, w: 0.15 });
    for (let y = o.ymin; y <= o.ymax; y++) d.line(X(o.xmin), Y(y), X(o.xmax), Y(y), { color: FAINT, w: 0.15 });
    d.line(X(o.xmin), Y(0), X(o.xmax), Y(0), { w: 0.35 });
    d.line(X(0), Y(o.ymin), X(0), Y(o.ymax), { w: 0.35 });
    for (let x = o.xmin; x <= o.xmax; x++) if (x !== 0) d.text(n(x), X(x), Y(0) + (o.lab || 2), { size: 5.5 });
    const ys = o.yStep || 1;
    for (let y = Math.ceil(o.ymin / ys) * ys; y <= o.ymax; y += ys) if (y !== 0) d.text(n(y), X(0) - 0.8, Y(y), { size: 5.5, align: 'right' });
    d.text('x', X(o.xmax) + 2, Y(0), { size: 7 });
    d.text('y', X(0), Y(o.ymax) - 2, { size: 7 });
    return { X, Y };
  }
  /** Plot y = f(x) for x in [x1, x2], leaving out parts outside [ymin, ymax]. */
  function plot(d, A, f, x1, x2, ymin, ymax, w = 0.5) {
    let seg = [];
    const flush = () => { if (seg.length > 1) d.poly(seg, { open: true, w }); seg = []; };
    for (let i = 0; i <= 200; i++) {
      const x = x1 + (x2 - x1) * i / 200, y = f(x);
      if (y < ymin - 1e-9 || y > ymax + 1e-9) { flush(); continue; }
      seg.push([A.X(x), A.Y(y)]);
    }
    flush();
  }
  const cross = (d, x, y) => { d.line(x - 0.9, y - 0.9, x + 0.9, y + 0.9, { w: 0.3 }); d.line(x - 0.9, y + 0.9, x + 0.9, y - 0.9, { w: 0.3 }); };
  const quad = (a, bb, c) => ex([[a, 'x^2'], [bb, 'x'], [c, '']]);
  /** how many units of y the graph needs, counting the x-axis (y = 0) */
  const span = (ys) => Math.max(0, ...ys) - Math.min(0, ...ys);
  /** nc blank table cells */
  const blanks = (nc) => Array(nc).fill('');
  /** axes box for a question diagram: y-range covers ys and 0, with a unit of room above and below */
  const yr = (ys) => ({ ymin: Math.min(0, ...ys) - 1, ymax: Math.max(0, ...ys) + 1 });

  topic('7.17.01', {
    title: 'Tables of values for curves',
    notes: [
      'A **quadratic** has an x^2 term, e.g. y = 2x^2 − 1. Its graph is a curve, not a straight line.',
      'Complete the table with **one row for each term**, then add down each column to get y.',
      'Put negative x-values in brackets: (−3)^2 = 9. A negative number squared is positive.',
      '2x^2 means 2 × x^2: square first, then multiply.',
      'The table for y = ax^2 + c is symmetrical: x and −x give the same y.',
    ],
    example: {
      q: 'Complete a table of values for y = 2x^2 − 5 for x from −3 to 3.',
      diagram: { h: 19, draw: (d) => table(d, 0, 0, [['x', ...XS.map(n)], ['2x^2', 18, 8, 2, 0, 2, 8, 18], [M + ' 5', ...XS.map(() => M + '5')], ['y', 13, 3, n(-3), n(-5), n(-3), 3, 13]], 8.4, 4.6, 13) },
      steps: ['Square first, then double: x = −3 gives 2 × 9 = 18', 'Add down each column: 18 + (−5) = 13', 'x = 3 also gives 13: the table is symmetrical'],
      a: 'y = 13, 3, −3, −5, −3, 3, 13',
    },
    tips: ['When x = −2, 2x^2 = 2 × 4 = 8, not (−4)^2 = 16.', 'For y = ax^2 + c, use symmetry to check: from −3 to 3, the y-values read the same from both ends.'],
    support: (r) => {
      const v = r.int(1, 3);
      let lab, f, wk;
      if (v === 1) { const k = r.int(2, 3); lab = k + 'x^2'; f = (x) => k * x * x; wk = (x) => k + ' × (' + n(x) + ')^2 = ' + k + ' × ' + x * x + ' = ' + k * x * x; }
      else { const c = r.nz(-5, 5); lab = ex([[1, 'x^2'], [c, '']]); f = (x) => x * x + c; wk = (x) => '(' + n(x) + ')^2 ' + sg(c) + ' = ' + x * x + ' ' + sg(c) + ' = ' + n(x * x + c); }
      const ys = XS.map(f);
      const shown = XS.map((x, i) => (x === 0 || x === 3 ? n(ys[i]) : ''));
      return {
        q: 'Complete the table of values for y = ' + lab + '.',
        diagram: { w: 64, h: 10, draw: (d) => table(d, 0, 0, [['x', ...XS.map(n)], ['y', ...shown]], 7.2, 4.8, 13.5) },
        a: 'y = ' + list(ys),
        w: [-3, -2, -1].map((x) => 'x = ' + n(x) + ':  ' + wk(x)).concat(['x = 1 and x = 2 give the same y as x = −1 and x = −2 (symmetry)']),
      };
    },
    core: (r) => {
      const bb = r.nz(-3, 3), c = r.nz(-5, 5), shift = r.pick([-1, 0]);
      const xs = XS.map((x) => x + shift), ys = xs.map((x) => x * x + bb * x + c);
      const bl = (bb > 0 ? '+ ' : M + ' ') + term(Math.abs(bb), 'x'), cl = (c > 0 ? '+ ' : M + ' ') + Math.abs(c);
      return {
        q: 'Complete the table of values for y = ' + quad(1, bb, c) + ' for x from ' + n(xs[0]) + ' to ' + n(xs[6]) + '. Use one row for each term.',
        diagram: { w: 66, h: 24, draw: (d) => table(d, 0, 0, [['x', ...xs.map(n)], ['x^2', '', '', '', '', '', '', ''], [bl, '', '', '', '', '', '', ''], [cl, '', '', '', '', '', '', ''], ['y', '', '', '', '', '', '', '']], 7.4, 4.7, 14) },
        a: 'y = ' + list(ys),
        w: ['x^2 row: ' + list(xs.map((x) => x * x)), bl + ' row: ' + list(xs.map((x) => bb * x)), 'e.g. x = ' + n(xs[0]) + ':  ' + xs[0] * xs[0] + ' + ' + b(bb * xs[0]) + ' + ' + b(c) + ' = ' + n(ys[0])],
      };
    },
    extend: (r) => {
      const k = r.int(2, 4), p = r.int(2, 5), good = r.chance(0.5);
      const P1 = pt(-p, k * p * p), P2 = pt(p, -k * p * p);
      const m = r.int(2, 5), px = r.sign() * r.int(2, 4);
      const a = r.int(2, 5), c = r.nz(-9, 9), qx = r.sign() * r.int(2, 3), Y = a * qx * qx + c;
      return { parts: [
        { q: 'Which of the points ' + (good ? P1 + ' and ' + P2 : P2 + ' and ' + P1) + ' lies on the curve y = ' + k + 'x^2? Explain how you know.', a: P1 + ', because ' + k + ' × (' + n(-p) + ')^2 = ' + k * p * p, w: ['x = ' + n(-p) + ':  ' + k + ' × (' + n(-p) + ')^2 = ' + k + ' × ' + p * p + ' = ' + k * p * p, 'x = ' + p + ' also gives ' + k * p * p + ', not ' + n(-k * p * p) + ': y = ' + k + 'x^2 is never negative'] },
        { q: 'The curve y = mx^2 passes through the point ' + pt(px, m * px * px) + '. Find m.', a: 'm = ' + m, w: [m * px * px + ' = m × (' + n(px) + ')^2 = ' + px * px + 'm', 'm = ' + m * px * px + ' ÷ ' + px * px + ' = ' + m] },
        { q: 'The curve y = ' + a + 'x^2 + c passes through the point ' + pt(qx, Y) + '. Find c.', a: 'c = ' + n(c), w: ['x = ' + n(qx) + ':  ' + a + ' × ' + F.b(qx) + '^2 + c = ' + n(Y), a * qx * qx + ' + c = ' + n(Y), 'c = ' + n(Y) + ' − ' + a * qx * qx + ' = ' + n(c)] },
      ] };
    },
  });

  topic('7.17.02', {
    title: 'Drawing quadratic curves',
    notes: [
      'Make a table of values, plot each point with a small cross, then join them with **one smooth curve**, drawn freehand.',
      'y = x^2 + c is a **U shape** (parabola), symmetrical about the y-axis, with its lowest point at (0, c).',
      'y = c − x^2 is an upside-down U with its highest point at (0, c).',
    ],
    example: {
      q: 'Draw the graph of y = x^2 − 1 for x from −3 to 3.',
      diagram: { h: 27, draw: (d) => { const A = axes(d, { x0: 4, y0: 2, w: 36, h: 23, xmin: -3, xmax: 3, ymin: -2, ymax: 8, yStep: 2, lab: 2.8 }); plot(d, A, (x) => x * x - 1, -3, 3, -2, 8); XS.forEach((x) => cross(d, A.X(x), A.Y(x * x - 1))); d.text('x: −3, −2, −1, 0, 1, 2, 3', 46, 8, { size: 6.5, align: 'left' }); d.text('y: 8, 3, 0, −1, 0, 3, 8', 46, 13, { size: 6.5, align: 'left' }); } },
      steps: ['Table: x = −3 gives 9 − 1 = 8, and so on', 'Plot the 7 points; join with one smooth curve', 'Check: symmetrical, minimum point (0, −1)'],
      a: 'A U-shaped curve with minimum point (0, −1)',
    },
    tips: ['Do not join the points with straight lines or draw a flat bottom: the curve is rounded at the bottom.', 'If one point is out of line, check that value in your table again.'],
    support: (r) => {
      const c = r.nz(-5, 5), ys = XS.map((x) => x * x + c);
      const o = Object.assign({ x0: 4, y0: 13, w: 56, h: 36, xmin: -3, xmax: 3, yStep: 2 }, yr(ys));
      return {
        q: 'For the graph of y = ' + ex([[1, 'x^2'], [c, '']]) + ':',
        grid: 'dots',
        parts: [
          { q: 'Complete the table of values.', a: 'y = ' + list(ys), w: ['x = −3:  (−3)^2 ' + sg(c) + ' = 9 ' + sg(c) + ' = ' + n(ys[0])] },
          { q: 'Plot the points and draw a smooth curve.', a: 'A smooth U-shaped curve through all 7 points', w: ['Plot ' + pt(-3, ys[0]) + ', ' + pt(-2, ys[1]) + ', ... , ' + pt(3, ys[6])] },
          { q: 'Write down the coordinates of the minimum point.', a: pt(0, c), w: ['The lowest point is where x = 0: y = ' + n(c)] },
        ],
        diagram: { w: 66, h: 50, draw: (d) => { table(d, 0, 0, [['x', ...XS.map(n)], ['y', ...blanks(7)]], 7.4, 4.6, 9); axes(d, o); } },
      };
    },
    core: (r) => {
      // x from −2 to 2, so the y-values (and 0) span at most 14 units and fit the printed axes
      const k = r.int(2, 3), c = k === 2 ? r.nz(-6, 6) : r.nz(-8, 2), xs = [-2, -1, 0, 1, 2], ys = xs.map((x) => k * x * x + c);
      const p = r.int(1, 2), V = k * p * p + c;
      const o = Object.assign({ x0: 4, y0: 13, w: 56, h: 36, xmin: -3, xmax: 3, yStep: 2 }, yr(ys));
      return {
        q: 'For the graph of y = ' + ex([[k, 'x^2'], [c, '']]) + ':',
        grid: 'dots',
        parts: [
          { q: 'Complete the table of values.', a: 'y = ' + list(ys), w: ['x = −2:  ' + k + ' × 4 ' + sg(c) + ' = ' + n(ys[0])] },
          { q: 'Plot the points and draw a smooth curve.', a: 'A smooth U-shaped curve with minimum point ' + pt(0, c), w: ['Symmetrical about x = 0, with minimum point ' + pt(0, c)] },
          { q: 'Find both values of x where y = ' + n(V) + '.', a: 'x = ' + n(-p) + ' and x = ' + p, w: ['y = ' + n(V) + ' in the table when x = ' + n(-p) + ' and x = ' + p] },
        ],
        diagram: { w: 66, h: 50, draw: (d) => { table(d, 0, 0, [['x', ...xs.map(n)], ['y', ...blanks(5)]], 10, 4.6, 9); axes(d, o); } },
      };
    },
    extend: (r) => {
      const k = r.int(1, 4), c = r.int(2, 9), ys = XS.map((x) => c - x * x);
      return { parts: [
        { q: 'Where does the curve y = x^2 − ' + k * k + ' cross the x-axis? Explain how you know.', a: 'At ' + pt(-k, 0) + ' and ' + pt(k, 0) + ': on the x-axis y = 0, so x^2 = ' + k * k + ', giving x = ' + k + ' or x = ' + n(-k), w: ['On the x-axis y = 0, so x^2 − ' + k * k + ' = 0', 'x^2 = ' + k * k + ', so x = ' + k + ' or x = ' + n(-k) + ' (a negative squared is also positive)'] },
        { q: 'Complete a table of values for y = ' + c + ' − x^2 for x from −3 to 3. Describe the shape of the curve and give the coordinates of its highest point.', a: 'y = ' + list(ys) + '; an upside-down U shape with highest point ' + pt(0, c), w: ['x = −3:  ' + c + ' − (−3)^2 = ' + c + ' − 9 = ' + n(c - 9), 'The largest y-value is ' + c + ', when x = 0'] },
      ] };
    },
  });

  /** Pick a curve y = x^2 + bx + c and line y = mx + q meeting at x = r1, r2 (integers in [−3, 3]). */
  function meet(r, bChoices, cLo, cHi, maxSpan) {
    let r1, r2, bb, c, m, q, k = 0;
    const fits = () => !maxSpan || span(XS.map((x) => x * x + bb * x + c).concat(XS.map((x) => m * x + q))) <= maxSpan;
    do {
      r1 = r.int(-3, 2); r2 = r.int(r1 + 1, 3); bb = r.pick(bChoices); c = r.int(cLo, cHi);
      m = bb + r1 + r2; q = c - r1 * r2;
    } while (((m === 0 && q === 0) || Math.abs(m) > 4 || !fits()) && ++k < 2000);
    if (k >= 2000) { r1 = -1; r2 = 2; bb = bChoices[0]; c = Math.max(cLo, Math.min(cHi, -1)); m = bb + 1; q = c + 2; } // never reached in testing
    const f = (x) => x * x + bb * x + c, g = (x) => m * x + q;
    return { r1, r2, bb, c, m, q, f, g, P1: pt(r1, f(r1)), P2: pt(r2, f(r2)), curve: 'y = ' + quad(1, bb, c), line: 'y = ' + ex([[m, 'x'], [q, '']]) };
  }

  topic('7.17.03', {
    title: 'Where a line and a curve meet',
    notes: [
      'Draw the curve (freehand) and the straight line (with a ruler) on the **same axes**.',
      'The **points of intersection** are where they cross. There are often two: give both coordinates.',
      'At a crossing point both equations give the same y, so the x-values solve **curve = line**, e.g. x^2 − 1 = x + 1.',
    ],
    example: {
      q: 'Draw y = x^2 − 3 and y = x − 1 for x from −2 to 3. Find where they cross.',
      diagram: { h: 27, draw: (d) => { const A = axes(d, { x0: 4, y0: 2, w: 30, h: 23, xmin: -2, xmax: 3, ymin: -4, ymax: 6, yStep: 2 }); plot(d, A, (x) => x * x - 3, -2, 3, -4, 6); plot(d, A, (x) => x - 1, -2, 3, -4, 6, 0.4); d.circle(A.X(-1), A.Y(-2), 1, {}); d.circle(A.X(2), A.Y(1), 1, {}); d.text('x: −2, −1, 0, 1, 2, 3', 41, 5, { size: 6.5, align: 'left' }); d.text('Curve y: 1, −2, −3, −2, 1, 6', 41, 10, { size: 6.5, align: 'left' }); d.text('Line y: −3, −2, −1, 0, 1, 2', 41, 15, { size: 6.5, align: 'left' }); } },
      steps: ['Make a table for each graph; plot both', 'Read the crossing points', 'Check (2, 1): 2^2 − 3 = 1 and 2 − 1 = 1 ✓'],
      a: '(−1, −2) and (2, 1)',
    },
    tips: ['Give **both** coordinates of **both** points, e.g. (−1, −2), not just x = −1.', 'Check each point by substituting it into both equations.'],
    support: (r) => {
      const G = meet(r, [0], -4, 0);
      const o = { x0: 5, y0: 3, w: 50, h: 35, xmin: -3, xmax: 3, ymin: G.c - 1, ymax: G.c + 10, yStep: 2 };
      return {
        q: 'The diagram shows the graphs of ' + G.curve + ' and ' + G.line + '.',
        parts: [
          { q: 'Write down the coordinates of the two points where the graphs cross.', a: G.P1 + ' and ' + G.P2, w: ['Check ' + G.P2 + ':  (' + n(G.r2) + ')^2' + (G.c !== 0 ? ' ' + sg(G.c) : '') + ' = ' + n(G.f(G.r2)) + ', and the line also gives ' + n(G.g(G.r2)) + ' ✓'] },
          { q: 'Write down the two solutions of ' + quad(1, G.bb, G.c) + ' = ' + ex([[G.m, 'x'], [G.q, '']]) + '.', a: 'x = ' + n(G.r1) + ' or x = ' + n(G.r2), w: ['The solutions are the x-values of the crossing points'] },
        ],
        diagram: { w: 60, h: 40, draw: (d) => { const A = axes(d, o); plot(d, A, G.f, -3, 3, o.ymin, o.ymax); plot(d, A, G.g, -3, 3, o.ymin, o.ymax, 0.4); } },
      };
    },
    core: (r) => {
      const G = meet(r, [0], -4, 3, 12);
      const o = Object.assign({ x0: 4, y0: 17, w: 56, h: 33, xmin: -3, xmax: 3, yStep: 2 }, yr(XS.map(G.f).concat(XS.map(G.g))));
      const cl = quad(1, G.bb, G.c), ll = ex([[G.m, 'x'], [G.q, '']]);
      return {
        q: 'Here are two equations:  ' + G.curve + '  and  ' + G.line + '.',
        grid: 'dots',
        parts: [
          { q: 'Complete the table of values.', a: 'Curve: y = ' + list(XS.map(G.f)) + ';  line: y = ' + list(XS.map(G.g)), w: ['e.g. x = ' + n(G.r2) + ':  curve ' + n(G.f(G.r2)) + ', line ' + n(G.g(G.r2))] },
          { q: 'Draw both graphs on the axes.', a: 'A U-shaped curve and a straight line', w: ['Join the curve points with a smooth curve and the line points with a ruler'] },
          { q: 'Write down the coordinates of both crossing points.', a: G.P1 + ' and ' + G.P2, w: ['The y-values are equal at x = ' + n(G.r1) + ' and x = ' + n(G.r2)] },
        ],
        diagram: { w: 66, h: 50, draw: (d) => { table(d, 0, 0, [['x', ...XS.map(n)], ['y = ' + cl, ...blanks(7)], ['y = ' + ll, ...blanks(7)]], 6.4, 4.6, 21); axes(d, o); } },
      };
    },
    extend: (r) => {
      const G = meet(r, [-2, -1, 1, 2], -3, 3, 16);
      const A2 = G.bb - G.m, C2 = G.c - G.q, eq = ex([[1, 'x^2'], [A2, 'x'], [C2, '']]) + ' = 0';
      const o = Object.assign({ x0: 4, y0: 4, w: 56, h: 44, xmin: -3, xmax: 3, yStep: 2 }, yr(XS.map(G.f).concat(XS.map(G.g))));
      return {
        q: 'Here are two equations:  ' + G.curve + '  and  ' + G.line + '.',
        grid: 'dots',
        parts: [
          { q: 'Draw both graphs on the axes for x from −3 to 3. Find the coordinates of the two points where they cross.', a: G.P1 + ' and ' + G.P2, w: ['Curve: y = ' + list(XS.map(G.f)), 'Line: y = ' + list(XS.map(G.g)), 'Equal y-values at x = ' + n(G.r1) + ' and x = ' + n(G.r2)] },
          { q: 'Use your answer to solve ' + eq + '. Explain how you know.', a: 'x = ' + n(G.r1) + ' or x = ' + n(G.r2) + ': where the graphs cross, ' + quad(1, G.bb, G.c) + ' = ' + ex([[G.m, 'x'], [G.q, '']]) + ', which rearranges to ' + eq, w: ['Where they cross, ' + quad(1, G.bb, G.c) + ' = ' + ex([[G.m, 'x'], [G.q, '']]) + '; rearranging gives ' + eq, 'Check x = ' + n(G.r2) + ':  ' + n(G.r2 * G.r2) + (A2 * G.r2 !== 0 ? ' ' + sg(A2 * G.r2) : '') + (C2 !== 0 ? ' ' + sg(C2) : '') + ' = 0 ✓'] },
        ],
        diagram: { w: 66, h: 50, draw: (d) => { axes(d, o); } },
      };
    },
  });
})();
