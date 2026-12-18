/* Year 8 · Unit 8.02 y = mx + c */
(function () {
  const { topic, fmt: F } = RS;
  const n = F.n, b = F.b, M = F.MINUS, ex = F.expr, term = F.term, sg = F.signed;
  const FAINT = [205, 210, 218];
  const pt = (x, y) => '(' + n(x) + ', ' + n(y) + ')';
  const yeq = (m, c) => 'y = ' + ex([[m, 'x'], [c, '']]);
  const list = (arr) => arr.map((v) => n(v)).join(', ');

  /** a label on a white patch, so a line drawn underneath never strikes through it */
  const tag = (d, s, x, y, o = {}) => {
    const size = o.size || 5.5, w = String(s).length * size * 0.21 + 0.6, h = size * 0.36 + 0.3;
    const x0 = o.align === 'right' ? x - w + 0.3 : x - w / 2;
    d.poly([[x0, y - h / 2], [x0 + w, y - h / 2], [x0 + w, y + h / 2], [x0, y + h / 2]], { fill: [255, 255, 255], color: [255, 255, 255], w: 0.01 });
    d.text(s, x, y, Object.assign({ size }, o));
  };
  /** Axes with a light unit grid. Returns { X, Y, labels }. With o.defer the axis numbers are not drawn
   *  until labels() is called, so they can go on top of a line (on white patches). */
  function axes(d, o) {
    const sx = o.w / (o.xmax - o.xmin), sy = o.h / (o.ymax - o.ymin);
    const X = (x) => o.x0 + (x - o.xmin) * sx, Y = (y) => o.y0 + (o.ymax - y) * sy;
    for (let x = o.xmin; x <= o.xmax; x++) d.line(X(x), Y(o.ymax), X(x), Y(o.ymin), { color: FAINT, w: 0.15 });
    for (let y = o.ymin; y <= o.ymax; y++) d.line(X(o.xmin), Y(y), X(o.xmax), Y(y), { color: FAINT, w: 0.15 });
    d.line(X(o.xmin), Y(0), X(o.xmax), Y(0), { w: 0.35 });
    d.line(X(0), Y(o.ymin), X(0), Y(o.ymax), { w: 0.35 });
    const xs = o.xStep || 1, ys = o.yStep || 1, put = o.defer ? tag : (dd, s2, x, y, oo) => dd.text(s2, x, y, Object.assign({ size: 5.5 }, oo));
    const labels = () => {
      for (let x = Math.ceil(o.xmin / xs) * xs; x <= o.xmax; x += xs) if (x !== 0) put(d, n(x), X(x), Y(0) + 2);
      for (let y = Math.ceil(o.ymin / ys) * ys; y <= o.ymax; y += ys) if (y !== 0) put(d, n(y), X(0) - 0.8, Y(y), { align: 'right' });
      d.text('x', X(o.xmax) + 2, Y(0), { size: 7 });
      d.text('y', X(0), Y(o.ymax) - 2, { size: 7 });
    };
    if (!o.defer) labels();
    return { X, Y, labels };
  }
  /** Printed axes for pupils to draw a line on: a w × 50 mm diagram beside the parts, with numbered axes
   *  covering x from xmin to xmax and y from ymin to ymax (0 always included). */
  function plotDiagram(o) {
    const W = o.w || 66, H = 50;
    const xmin = Math.min(0, o.xmin), xmax = Math.max(0, o.xmax), ymin = Math.min(0, o.ymin), ymax = Math.max(0, o.ymax);
    const gx = 6, gy = 3.5, gw = W - gx - 4, gh = H - gy - (ymin === 0 ? 4 : 1);
    const ys = gh / (ymax - ymin) < 3.6 ? 2 : 1;
    return { w: W, h: H, draw: (d) => axes(d, { x0: gx, y0: gy, w: gw, h: gh, xmin, xmax, ymin, ymax, yStep: ys }) };
  }
  /** Draw the part of y = mx + c inside the axes box. */
  function drawLine(d, A, o, m, c) {
    const pts = [];
    for (let i = 0; i <= 400; i++) { const x = o.xmin + (o.xmax - o.xmin) * i / 400, y = m * x + c; if (y >= o.ymin - 1e-9 && y <= o.ymax + 1e-9) pts.push([A.X(x), A.Y(y)]); }
    if (pts.length > 1) d.line(pts[0][0], pts[0][1], pts[pts.length - 1][0], pts[pts.length - 1][1], { w: 0.5 });
  }
  const dot = (d, x, y) => d.circle(x, y, 0.8, { fill: [20, 24, 33] });
  /** A line through two lattice points that both fit on a −4..4 grid. */
  function latticeLine(r, ms) {
    let m, c, x1, x2;
    do { m = r.pick(ms); c = r.int(-3, 3); x1 = r.int(-3, 2); x2 = r.int(x1 + 1, 3); } while ([x1, x2].some((x) => Math.abs(m * x + c) > 4) || x2 - x1 < 2);
    return { m, c, x1, x2, y1: m * x1 + c, y2: m * x2 + c };
  }
  const gridDiagram = (L) => ({ w: 44, h: 40, draw: (d) => {
    const o = { x0: 3, y0: 3, w: 36, h: 34, xmin: -4, xmax: 4, ymin: -4, ymax: 4, xStep: 2, yStep: 2 };
    const A = axes(d, Object.assign({ defer: true }, o)); drawLine(d, A, o, L.m, L.c); dot(d, A.X(L.x1), A.Y(L.y1)); dot(d, A.X(L.x2), A.Y(L.y2)); A.labels();
  } });

  topic('8.02.01', {
    title: 'Rearranging into y = mx + c',
    notes: [
      'Any straight line that is not vertical can be written as **y = mx + c**, where m and c are numbers.',
      'To rearrange, make **y the subject**: get y on its own using inverse operations on both sides.',
      'First move the x term and the number to the other side, then divide by the number in front of y.',
      'Divide **every** term by that number, e.g. 3y = 12 − 6x gives y = 4 − 2x, so y = −2x + 4.',
    ],
    example: { q: 'Rearrange 6x + 3y = 12 into the form y = mx + c.', steps: ['− 6x:  3y = 12 − 6x', '÷ 3:  y = 4 − 2x', 'Write the x term first'], a: 'y = −2x + 4' },
    tips: ['Divide every term by the number in front of y, not just one of them.', 'Keep each sign with its term: 12 − 6x becomes −2x + 4.', '**Parallel** lines have the same gradient (the same m).'],
    support: (r) => {
      const p = r.int(2, 9), q = r.nz(-9, 12), p2 = r.int(2, 9), q2 = r.nz(-9, 12);
      return { q: 'Rearrange into the form y = mx + c.', parts: [
        { q: ex([[p, 'x'], [1, 'y']]) + ' = ' + n(q), a: yeq(-p, q), w: ['− ' + p + 'x both sides:  y = ' + n(q) + ' − ' + p + 'x'] },
        { q: ex([[1, 'y'], [-p2, 'x']]) + ' = ' + n(q2), a: yeq(p2, q2), w: ['+ ' + p2 + 'x both sides:  y = ' + n(q2) + ' + ' + p2 + 'x'] },
      ] };
    },
    core: (r) => {
      const k = r.int(2, 5), m = r.nz(-4, 4), c = r.nz(-6, 6);
      const k2 = r.not(2, 5, [k]), m2 = r.nz(-4, 5), c2 = r.nz(-5, 6);
      return { q: 'Rearrange into the form y = mx + c.', parts: [
        { q: ex([[-k * m, 'x'], [k, 'y']]) + ' = ' + n(k * c), a: yeq(m, c), w: [(m < 0 ? '− ' + term(-k * m, 'x') : '+ ' + term(k * m, 'x')) + ':  ' + k + 'y = ' + ex([[k * m, 'x'], [k * c, '']]), '÷ ' + k + ':  ' + yeq(m, c)] },
        { q: ex([[k2, 'y'], [-k2 * c2, '']]) + ' = ' + ex([[k2 * m2, 'x']]), a: yeq(m2, c2), w: [(c2 > 0 ? '+ ' + k2 * c2 : '− ' + -k2 * c2) + ':  ' + k2 + 'y = ' + ex([[k2 * m2, 'x'], [k2 * c2, '']]), '÷ ' + k2 + ':  ' + yeq(m2, c2)] },
      ] };
    },
    extend: (r) => {
      let a, bb; do { bb = r.int(2, 5); a = r.int(1, 7); } while (F.gcd(a, bb) !== 1);
      const C = r.nz(-4, 5), c = bb * C;
      const fr = M + '{' + a + '|' + bb + '}x';
      const Mg = r.nz(-3, 4), k = r.int(2, 4), C1 = r.nz(-5, 5), C2 = r.not(-5, 5, [C1, 0]);
      let p; do { p = r.int(-4, 4); } while (-p === Mg || p === 0);
      const q = r.nz(-6, 6);
      const lines = r.shuffle([
        { eq: ex([[1, 'y'], [-Mg, 'x']]) + ' = ' + n(C1), y: yeq(Mg, C1), par: true },
        { eq: ex([[k, 'y'], [-k * Mg, 'x']]) + ' = ' + n(k * C2), y: yeq(Mg, C2), par: true },
        { eq: ex([[p, 'x'], [1, 'y']]) + ' = ' + n(q), y: yeq(-p, q), par: false },
      ]);
      const L = ['A', 'B', 'C'];
      return { parts: [
        { q: 'Rearrange ' + term(a, 'x') + ' + ' + bb + 'y = ' + n(c) + ' into the form y = mx + c.', a: 'y = ' + fr + ' ' + sg(C), w: ['− ' + term(a, 'x') + ':  ' + bb + 'y = ' + n(c) + ' − ' + term(a, 'x'), '÷ ' + bb + ':  y = ' + n(C) + ' − {' + a + '|' + bb + '}x'] },
        { q: 'Which two of these lines are parallel? Show how you decide.\nA:  ' + lines[0].eq + '     B:  ' + lines[1].eq + '     C:  ' + lines[2].eq, a: L.filter((_, i) => lines[i].par).join(' and ') + ' (both have gradient ' + n(Mg) + ')', w: lines.map((l, i) => L[i] + ':  ' + l.y), },
      ] };
    },
  });

  topic('8.02.02', {
    title: 'Drawing a line from its equation',
    notes: [
      'In y = mx + c, the **gradient** m tells you how far the line goes up (or down) for every 1 across.',
      'The line crosses the y-axis at **(0, c)**: this is the **y-intercept**.',
      'Make a table of values (at least 3 points), plot the points and join them with a **ruler**.',
      'A positive gradient slopes up from left to right; a negative gradient slopes down.',
    ],
    example: {
      q: 'Draw the line y = 2x − 1 for x from −1 to 3.',
      diagram: { h: 27, draw: (d) => { const o = { x0: 4, y0: 2, w: 28, h: 23, xmin: -1, xmax: 3, ymin: -3, ymax: 5, yStep: 2 }; const A = axes(d, o); drawLine(d, A, o, 2, -1); [-1, 0, 1, 2, 3].forEach((x) => dot(d, A.X(x), A.Y(2 * x - 1))); d.text('x: −1, 0, 1, 2, 3', 40, 8, { size: 6.5, align: 'left' }); d.text('y: −3, −1, 1, 3, 5', 40, 13, { size: 6.5, align: 'left' }); } },
      steps: ['Table: x = 2 gives y = 2 × 2 − 1 = 3', 'Plot the points and join with a ruler', 'Check: crosses the y-axis at (0, −1); up 2 for each 1 across'],
      a: 'A straight line through (0, −1) with gradient 2',
    },
    tips: ['Plot the intercept on the **y-axis**, not the x-axis.', 'If your points are not in a straight line, check the table: one value is wrong.'],
    support: (r) => {
      const m = r.nz(-5, 6), c = r.nz(-7, 9), m2 = r.int(1, 2), c2 = r.int(1, 3), ys = [0, 1, 2].map((x) => m2 * x + c2);
      return { parts: [
        { q: 'Write down the gradient and the y-intercept of ' + yeq(m, c).replace(/ /g, '\u00a0') + '.', a: 'Gradient ' + n(m) + '; y-intercept ' + pt(0, c), w: ['Compare with y = mx + c: m = ' + n(m) + ', c = ' + n(c)] },
        { q: 'Complete a table of values for ' + yeq(m2, c2) + ' for x = 0, 1 and 2. Draw the line on the grid.', a: 'y = ' + list(ys) + '; a straight line through ' + [0, 1, 2].map((x) => pt(x, ys[x])).join(', '), w: ['e.g. x = 2:  ' + (m2 === 1 ? '2' : m2 + ' × 2') + ' + ' + c2 + ' = ' + ys[2], 'Plot the 3 points and join them with a ruler. The line crosses the y-axis at ' + pt(0, c2)] },
      ], diagram: plotDiagram({ xmin: -1, xmax: 3, ymin: c2 - m2, ymax: 3 * m2 + c2 }) };
    },
    core: (r) => {
      // gradient ±3 uses x from −1 to 2, so y (and 0) always fits in 10 units on the printed axes; never the worked example y = 2x − 1
      let m, c, k = 0;
      do { m = r.nz(-3, 3); c = r.nz(-4, 4); } while (m === 2 && c === -1 && ++k < 50);
      const xs = Math.abs(m) === 3 ? [-1, 0, 1, 2] : [-2, -1, 0, 1, 2, 3], ys = xs.map((x) => m * x + c), x0 = xs[0], x1 = xs[xs.length - 1];
      return { grid: 'dots',
        diagram: plotDiagram({ w: 60, xmin: x0, xmax: x1, ymin: Math.min(...ys), ymax: Math.max(...ys) }),
        parts: [
          { q: 'Complete a table of values for ' + yeq(m, c) + ' for x from ' + n(x0) + ' to ' + n(x1) + '.', a: 'y = ' + list(ys), w: ['e.g. x = ' + n(x0) + ':  ' + n(m) + ' × ' + b(x0) + ' ' + sg(c) + ' = ' + n(m * x0 + c)] },
          { q: 'Draw the line on the grid.', a: 'A straight line through ' + pt(x0, ys[0]) + ' and ' + pt(x1, ys[ys.length - 1]), w: ['Plot the points from the table and join them with a ruler, ' + (m > 0 ? 'sloping up' : 'sloping down')] },
          { q: 'Where does the line cross the y-axis?', a: pt(0, c), w: ['x = 0 gives y = ' + n(c)] },
        ] };
    },
    extend: (r) => {
      const k = r.int(2, 4), m = r.nz(-3, 3), c = r.nz(-4, 4), xs = [-2, -1, 0, 1, 2];
      const px = r.int(-4, 5), on = r.chance(0.5), py = m * px + c + (on ? 0 : r.nz(-2, 2));
      const ys = xs.map((x) => m * x + c); // y (and 0) spans at most 12 units, so it fits the printed axes
      return { grid: 'dots',
        diagram: plotDiagram({ w: 60, xmin: -2, xmax: 2, ymin: Math.min(...ys), ymax: Math.max(...ys) }),
        parts: [
          { q: 'Rearrange ' + ex([[k, 'y'], [-k * m, 'x']]) + ' = ' + n(k * c) + ' into the form y\u00a0=\u00a0mx\u00a0+\u00a0c.', a: yeq(m, c), w: [(m > 0 ? '+ ' + term(k * m, 'x') : '− ' + term(-k * m, 'x')) + ', then ÷ ' + k + ':  ' + yeq(m, c)] },
          { q: 'Draw the line on the grid for x from −2 to 2.', a: 'y = ' + list(ys) + '; a straight line through ' + pt(-2, ys[0]) + ' and ' + pt(2, ys[4]), w: ['e.g. x = −2:  ' + n(m) + ' × (−2) ' + sg(c) + ' = ' + n(ys[0])] },
          { q: 'Does the point ' + pt(px, py) + ' lie on the line? Explain.', a: (on ? 'Yes' : 'No') + ': when x = ' + n(px) + ', y = ' + n(m * px + c), w: [n(m) + ' × ' + b(px) + ' ' + sg(c) + ' = ' + n(m * px + c) + (on ? ', which matches the point' : ', not ' + n(py))] },
        ] };
    },
  });

  topic('8.02.03', {
    title: 'Finding the gradient of a line',
    notes: [
      'Gradient = {change in y|change in x}: how far up (or down) for every 1 across.',
      'Choose two points. Subtract the y-values and the x-values **in the same order**.',
      'A line sloping down from left to right has a **negative** gradient.',
      'Subtracting a negative is adding: 3 − (−1) = 4. Dividing: same signs +, different signs −.',
    ],
    example: { q: 'Find the gradient of the line through (−2, 7) and (2, −5).', steps: ['Change in y: −5 − 7 = −12', 'Change in x: 2 − (−2) = 4', 'Gradient = {−12|4} = −3', 'Check: the line slopes down, so m is negative ✓'], a: '−3' },
    tips: ['Put the change in **y** on top, not the change in x.', 'Use the same point first in both subtractions: second point minus first point.'],
    support: (r) => {
      const m = r.int(1, 4), x1 = r.int(0, 3), dx = r.int(1, 4), y1 = r.int(0, 6);
      const L = latticeLine(r, [-3, -2, -1, 1, 2, 3]);
      return {
        parts: [
          { q: 'Find the gradient of the line through ' + pt(x1, y1) + ' and ' + pt(x1 + dx, y1 + m * dx) + '.', a: String(m), w: ['Change in y: ' + (y1 + m * dx) + ' − ' + y1 + ' = ' + m * dx, 'Change in x: ' + (x1 + dx) + ' − ' + x1 + ' = ' + dx, 'Gradient = ' + m * dx + ' ÷ ' + dx + ' = ' + m] },
          { q: 'Find the gradient of the line in the diagram. It passes through the two marked points.', a: n(L.m), w: ['From ' + pt(L.x1, L.y1) + ' to ' + pt(L.x2, L.y2) + ':  ' + (L.m > 0 ? 'up ' : 'down ') + Math.abs(L.y2 - L.y1) + ', across ' + (L.x2 - L.x1), 'Gradient = ' + F.frac(L.y2 - L.y1, L.x2 - L.x1, false) + ' = ' + n(L.m)] },
        ],
        diagram: gridDiagram(L),
      };
    },
    core: (r) => {
      const m = -r.int(1, 4), x1 = -r.int(1, 4), dx = r.int(2, 5), y1 = r.int(-2, 8), x2 = x1 + dx, y2 = y1 + m * dx;
      let p, q; do { p = r.int(1, 4); q = r.int(2, 5); } while (F.gcd(p, q) !== 1 || p >= q);
      const k = r.int(1, 2), a1 = r.int(-3, 3), b1 = r.int(-3, 5), a2 = a1 + k * q, b2 = b1 + k * p;
      return { parts: [
        { q: 'Find the gradient of the line through ' + pt(x1, y1) + ' and ' + pt(x2, y2) + '.', a: n(m), w: ['Change in y: ' + n(y2) + ' − ' + b(y1) + ' = ' + n(y2 - y1), 'Change in x: ' + n(x2) + ' − ' + b(x1) + ' = ' + dx, 'Gradient = {' + n(y2 - y1) + '|' + dx + '} = ' + n(m)] },
        { q: 'Find the gradient of the line through ' + pt(a1, b1) + ' and ' + pt(a2, b2) + '.', a: F.frac(p, q), w: ['Change in y: ' + n(b2) + ' − ' + b(b1) + ' = ' + k * p, 'Change in x: ' + n(a2) + ' − ' + b(a1) + ' = ' + k * q, 'Gradient = ' + F.frac(k * p, k * q, false) + (k > 1 ? ' = ' + F.frac(p, q) : '')] },
      ] };
    },
    extend: (r) => {
      const m = r.nz(-4, 4), x1 = r.int(-3, 2), dx = r.int(2, 4), k = r.int(-5, 6), Y2 = k + m * dx;
      const g = r.nz(-3, 3), c = r.int(-4, 4), xs = r.shuffle([-2, 0, 1, 3, 4]).slice(0, 3).sort((u, v) => u - v);
      const ok = r.chance(0.5), ys = xs.map((x) => g * x + c); if (!ok) ys[2] += r.nz(-2, 2);
      const g1 = F.frac(ys[1] - ys[0], xs[1] - xs[0]), g2 = F.frac(ys[2] - ys[1], xs[2] - xs[1]);
      return { parts: [
        { q: 'The line through ' + pt(x1, 'k') + ' and ' + pt(x1 + dx, Y2) + ' has gradient ' + n(m) + '. Find k.', a: 'k = ' + n(k), w: ['Change in x = ' + dx + ', so change in y = ' + n(m) + ' × ' + dx + ' = ' + n(m * dx), 'k = ' + n(Y2) + ' − ' + b(m * dx) + ' = ' + n(k)] },
        { q: 'Do the points ' + xs.map((x, i) => pt(x, ys[i])).join(', ') + ' lie on one straight line? Explain.', a: ok ? 'Yes: the gradients between them are both ' + g1 : 'No: the gradients are ' + g1 + ' and ' + g2 + ', which are different', w: ['Gradient of the first two points: ' + g1, 'Gradient of the last two points: ' + g2] },
      ] };
    },
  });

  topic('8.02.04', {
    title: 'Finding the equation of a line',
    notes: [
      'Find the gradient m from two points: m\u00a0=\u00a0{change in y|change in x}.',
      'Substitute x and y from **one** point into y = mx + c and solve to find c.',
      'Put m and c back into y = mx + c.',
      'Parallel lines have the **same gradient**.',
    ],
    example: { q: 'Find the equation of the line through (1,\u00a07) and (4,\u00a01).', steps: ['m = {1 − 7|4 − 1} = {−6|3} = −2', 'Use (1, 7):  7 = −2 × 1 + c', '7 = −2 + c, so c = 9', 'Check (4, 1):  −2 × 4 + 9 = 1 ✓'], a: 'y = −2x + 9' },
    tips: ['Substitute the x and y from the **same** point.', 'Check your equation with the other point.'],
    support: (r) => {
      const m = r.nz(-5, 6), c = r.nz(-8, 9), m2 = r.int(2, 5), p = r.int(1, 4), c2 = r.nz(-6, 8), q = m2 * p + c2;
      return { parts: [
        { q: 'A line has gradient ' + n(m) + ' and crosses the y-axis at ' + pt(0, c) + '. Write down its equation.', a: yeq(m, c), w: ['m = ' + n(m) + ',  c = ' + n(c)] },
        { q: 'A line has gradient ' + m2 + ' and passes through ' + pt(p, q) + '. Find its equation.', a: yeq(m2, c2), w: [n(q) + ' = ' + m2 + ' × ' + p + ' + c', n(q) + ' = ' + m2 * p + ' + c, so c = ' + n(c2)] },
      ] };
    },
    core: (r) => {
      const m = r.nz(-4, 4), c = r.nz(-7, 7), x1 = r.int(-3, 2), x2 = r.int(x1 + 2, 5), y1 = m * x1 + c, y2 = m * x2 + c;
      return { q: 'Find the equation of the line through ' + pt(x1, y1) + ' and ' + pt(x2, y2) + '.', a: yeq(m, c), w: ['m = {' + n(y2) + ' − ' + b(y1) + '|' + n(x2) + ' − ' + b(x1) + '} = {' + n(y2 - y1) + '|' + (x2 - x1) + '} = ' + n(m), 'Use ' + pt(x1, y1) + ':  ' + n(y1) + ' = ' + n(m) + ' × ' + b(x1) + ' + c', n(y1) + ' = ' + n(m * x1) + ' + c, so c = ' + n(c), 'Check ' + pt(x2, y2) + ':  ' + n(m) + ' × ' + b(x2) + ' ' + sg(c) + ' = ' + n(y2) + ' ✓'] };
    },
    extend: (r) => {
      const L = latticeLine(r, [-2, -1, 1, 2]);
      const m = r.nz(-3, 4), c1 = r.nz(-5, 5), p = r.nz(-3, 4), c2 = r.not(-6, 6, [c1]), q = m * p + c2;
      return {
        parts: [
          { q: 'Find the equation of the line in the diagram. It passes through the two marked points.', a: yeq(L.m, L.c), w: ['Gradient: ' + F.frac(L.y2 - L.y1, L.x2 - L.x1, false) + ' = ' + n(L.m), 'It crosses the y-axis at ' + pt(0, L.c) + ', so c = ' + n(L.c)] },
          { q: 'Find the equation of the line parallel to ' + yeq(m, c1) + ' that passes through ' + pt(p, q) + '.', a: yeq(m, c2), w: ['Parallel, so m = ' + n(m), n(q) + ' = ' + n(m) + ' × ' + b(p) + ' + c,  so c = ' + n(q) + ' − ' + b(m * p) + ' = ' + n(c2)] },
        ],
        diagram: gridDiagram(L),
      };
    },
  });

  /* ---------- graph types ---------- */
  // eq(r) gives { e: the equation, f: its function, X, Y: how far the sketch goes each way, so the key features show }
  const TYPES = {
    linear: { name: 'Linear', shape: 'a straight line', eq: (r) => {
      const [m, c, e] = r.pick([() => { const m = r.nz(-4, 5), c = r.nz(-6, 6); return [m, c, yeq(m, c)]; }, () => { const c = r.int(2, 9); return [-1, c, 'y = ' + c + ' − x']; }, () => { const m = r.int(2, 6); return [m, 0, 'y = ' + m + 'x']; }])();
      return { e, f: (x) => m * x + c, X: Math.max(4, 1.5 * Math.abs(c / m)), Y: Math.max(1.8 * Math.abs(c), 2.5 * Math.abs(m)), look: 'a straight line going ' + (m > 0 ? 'up' : 'down') + ' from left to right' };
    } },
    quadratic: { name: 'Quadratic', shape: 'a U shape (or upside-down U)', eq: (r) => {
      const [a, c, e] = r.pick([() => { const c = r.nz(-6, 6); return [1, c, 'y = ' + ex([[1, 'x^2'], [c, '']])]; }, () => { const a = r.int(2, 5); return [a, 0, 'y = ' + a + 'x^2']; }, () => { const c = r.int(1, 9); return [-1, c, 'y = ' + c + ' − x^2']; }])();
      return { e, f: (x) => a * x * x + c, X: Math.max(4, 1.5 * Math.sqrt(Math.abs(c))), Y: Math.max(1.8 * Math.abs(c), 6 * Math.abs(a)), look: a > 0 ? 'a U shape' : 'an upside-down U shape' };
    } },
    cubic: { name: 'Cubic', shape: 'an S shape', eq: (r) => {
      const [k, c, e] = r.pick([() => [1, 0, 'y = x^3'], () => { const c = r.nz(-5, 5); return [1, c, 'y = ' + ex([[1, 'x^3'], [c, '']])]; }, () => { const k = r.int(2, 4); return [k, 0, 'y = ' + k + 'x^3']; }])();
      return { e, f: (x) => k * x * x * x + c, X: 2.8, Y: Math.max(2 * Math.abs(c), 8 * k), look: 'an S shape' };
    } },
    reciprocal: { name: 'Reciprocal', shape: 'two separate curves', eq: (r) => { const k = r.int(1, 9), L = 3.5 * Math.sqrt(k); return { e: 'y = {' + k + '|x}', f: (x) => k / x, X: L, Y: L, look: 'two separate curves' }; } },
  };
  function sketch(d, x0, y0, s, g) {
    d.line(x0, y0 + s / 2, x0 + s, y0 + s / 2, { w: 0.25 });
    d.line(x0 + s / 2, y0, x0 + s / 2, y0 + s, { w: 0.25 });
    const kx = s / 2 / g.X, ky = s / 2 / g.Y;
    let seg = [];
    const flush = () => { if (seg.length > 1) d.poly(seg, { open: true, w: 0.5 }); seg = []; };
    for (let i = 0; i <= 400; i++) {
      const x = g.X * (i / 200 - 1), y = g.f(x);
      if (!isFinite(y) || Math.abs(y) > 0.97 * g.Y) { flush(); continue; }
      seg.push([x0 + s / 2 + x * kx, y0 + s / 2 - y * ky]);
    }
    flush();
  }

  topic('8.02.05', {
    title: 'Recognising types of graph',
    notes: [
      '**Linear** (x, no powers), e.g. y = 2x + 1: a straight line.',
      '**Quadratic** (highest power x^2), e.g. y = x^2 − 4: a U shape; y = −x^2 is an upside-down U.',
      '**Cubic** (highest power x^3), e.g. y = x^3: an S shape.',
      '**Reciprocal** (x on the bottom of a fraction), e.g. y = {1|x}: two separate curves that never touch the axes.',
    ],
    example: { q: 'Name the type of graph for (a) y = 5 − 2x  (b) y = x^3 + 1  (c) y = 3x^2', steps: ['(a) x with no power: linear (straight line)', '(b) highest power x^3: cubic (S shape)', '(c) highest power x^2: quadratic (U shape)'], a: '(a) linear  (b) cubic  (c) quadratic' },
    tips: ['y = x^2 is a curve, not a straight line: do not confuse x^2 with 2x.', 'Rearrange or expand first: y = x(x + 2) = x^2 + 2x is quadratic.'],
    support: (r) => {
      const keys = r.shuffle(Object.keys(TYPES)).slice(0, 3);
      const why = { linear: 'x has no power', quadratic: 'the highest power is x^2', cubic: 'the highest power is x^3', reciprocal: 'x is on the bottom of a fraction' };
      const g = keys.map((k) => TYPES[k].eq(r)), L = ['(a)', '(b)', '(c)'];
      return { q: 'Name the type of each graph and describe its shape.\n' + g.map((x, i) => L[i] + '  ' + x.e).join('        '), a: keys.map((k, i) => L[i] + ' ' + TYPES[k].name.toLowerCase() + ': ' + g[i].look).join(';   '), w: keys.map((k, i) => L[i] + ' ' + TYPES[k].name + ' (' + why[k] + '): ' + g[i].look) };
    },
    core: (r) => {
      const keys = Object.keys(TYPES), order = r.shuffle(keys), eqOrder = r.shuffle(keys);
      const letters = ['A', 'B', 'C', 'D'];
      const eqs = eqOrder.map((k) => Object.assign({ k }, TYPES[k].eq(r)));
      return {
        q: 'Match each equation to its graph A, B, C or D. The sketches are not to scale.\n' + eqs.map((x) => x.e).join('        '),
        a: eqs.map((x) => x.e + ': ' + letters[order.indexOf(x.k)]).join(';  '),
        w: eqs.map((x) => x.e + ' is ' + TYPES[x.k].name.toLowerCase() + ', so ' + x.look),
        diagram: { w: 68, h: 22, draw: (d) => order.forEach((k, i) => { sketch(d, 1 + i * 17, 1, 15, eqs.find((x) => x.k === k)); d.text(letters[i], 1 + i * 17 + 7.5, 19.5, { size: 8, bold: true }); }) },
      };
    },
    extend: (r) => {
      const k = r.int(1, 6);
      const bank = [
        { e: 'y = x(x + ' + k + ')', a: 'Quadratic (y = x^2 + ' + term(k, 'x') + '); passes through (0, 0)', w: 'Expand: x^2 + ' + term(k, 'x') + '. When x = 0, y = 0' },
        { e: 'x + y = ' + (k + 2), a: 'Linear (y = ' + (k + 2) + ' − x); does not pass through (0, 0)', w: 'Rearrange: y = ' + (k + 2) + ' − x. When x = 0, y = ' + (k + 2) },
        { e: 'y = ' + (k + 1), a: 'Linear (a horizontal line); does not pass through (0, 0)', w: 'y is always ' + (k + 1) },
        { e: 'y = x^3 + ' + term(k, 'x^2'), a: 'Cubic; passes through (0, 0)', w: 'Highest power x^3. When x = 0, y = 0' },
        { e: 'y = {' + (k + 1) + '|x}', a: 'Reciprocal; does not pass through (0, 0)', w: 'x = 0 is not allowed (you cannot divide by 0), so it never meets the axes' },
        { e: 'y = ' + (k + 3) + ' − x^3', a: 'Cubic; does not pass through (0, 0)', w: 'When x = 0, y = ' + (k + 3) },
        { e: 'y = ' + (k + 1) + 'x − x^2', a: 'Quadratic (upside-down U); passes through (0, 0)', w: 'The x^2 term is negative. When x = 0, y = 0' },
      ];
      const need = r.pick(bank.slice(0, 2)); // x(x + k) needs expanding, x + y = … needs rearranging: always include one
      const pick = r.shuffle([need].concat(r.shuffle(bank.filter((x) => x !== need)).slice(0, 2))), L = ['(a)', '(b)', '(c)'];
      return { q: 'Name the type of each graph and say whether it passes through (0, 0). Some need expanding or rearranging first.\n' + pick.map((x, i) => L[i] + '  ' + x.e).join('        '), a: pick.map((x, i) => L[i] + ' ' + x.a).join('\n'), w: pick.map((x, i) => L[i] + ' ' + x.w) };
    },
  });
})();
