/* Year 6 · Unit 6.12 Graphs in Four Quadrants */
(function () {
  const { topic, fmt: F } = RS;
  const n = F.n, b = F.b, ex = F.expr;
  const FAINT = [205, 210, 218];
  const pt = (x, y) => '(' + n(x) + ', ' + n(y) + ')';
  const eqn = (m, c) => 'y = ' + ex([[m, 'x'], [c, '']]);

  /* ---------- grid helpers ---------- */
  // o: { x, y, w, h (mm), x0, x1, y0, y1 (data), lx, ly (label steps) }
  function axes(d, o) {
    const X = (v) => o.x + ((v - o.x0) / (o.x1 - o.x0)) * o.w;
    const Y = (v) => o.y + o.h - ((v - o.y0) / (o.y1 - o.y0)) * o.h;
    const e = 1e-6, fs = o.fs || 5.5, lx = o.lx || 1, ly = o.ly || 1;
    for (let v = o.x0; v <= o.x1 + e; v += 1) d.line(X(v), o.y, X(v), o.y + o.h, { color: FAINT, w: 0.15 });
    for (let v = o.y0; v <= o.y1 + e; v += 1) d.line(o.x, Y(v), o.x + o.w, Y(v), { color: FAINT, w: 0.15 });
    const ax = Y(0), ay = X(0);
    d.line(o.x, ax, o.x + o.w, ax, { w: 0.4 }); d.line(ay, o.y, ay, o.y + o.h, { w: 0.4 });
    // o.edge: numbers along the bottom and left edges of the grid, so lines drawn on the grid never cross them
    if (o.edge) {
      for (let v = Math.ceil(o.x0 / lx) * lx; v <= o.x1 + e; v += lx) d.text(n(v), X(v), o.y + o.h + 2.3, { size: fs });
      for (let v = Math.ceil(o.y0 / ly) * ly; v <= o.y1 + e; v += ly) d.text(n(v), o.x - 1.2, Y(v), { size: fs, align: 'right' });
    } else {
      for (let v = Math.ceil(o.x0 / lx) * lx; v <= o.x1 + e; v += lx) { if (!v) continue; d.line(X(v), ax, X(v), ax + 0.8, { w: 0.3 }); d.text(n(v), X(v), ax + 2.3, { size: fs }); }
      for (let v = Math.ceil(o.y0 / ly) * ly; v <= o.y1 + e; v += ly) { if (!v) continue; d.line(ay - 0.8, Y(v), ay, Y(v), { w: 0.3 }); d.text(n(v), ay - 1.2, Y(v), { size: fs, align: 'right' }); }
    }
    d.text('x', o.x + o.w + 1.2, ax, { size: 7, align: 'left' });
    d.text('y', ay, o.y - 2, { size: 7 });
    return { X, Y, o };
  }
  const cross = (d, x, y, s = 0.8) => { d.line(x - s, y - s, x + s, y + s, { w: 0.35 }); d.line(x - s, y + s, x + s, y - s, { w: 0.35 }); };
  // −4 to 4 grid, numbered along its edges (5.25 mm squares)
  const G4 = { x: 6, y: 3.5, w: 42, h: 42, x0: -4, x1: 4, y0: -4, y1: 4, edge: true };
  const gridDiagram = (G, extra) => ({ w: G.x + G.w + 4, h: G.y + G.h + (G.edge ? 4 : 1), draw: (d) => { const g = axes(d, G); if (extra) extra(d, g); } });
  const vLine = (d, g, a, lab) => { d.line(g.X(a), g.o.y, g.X(a), g.o.y + g.o.h, { w: 0.5 }); d.text(lab, g.X(a) + 1.5, g.Y(g.o.y1 - 0.5), { size: 7, bold: true }); };
  const hLine = (d, g, c, lab) => { d.line(g.o.x, g.Y(c), g.o.x + g.o.w, g.Y(c), { w: 0.5 }); d.text(lab, g.o.x + 1.5, g.Y(c) - 1.7, { size: 7, bold: true }); };
  // line positions: not 0 (an axis) and not on the edge of the −4 to 4 grid
  const linePos = (r) => r.not(-3, 3, [0]);
  // line y = mx + c clipped to the grid
  function drawLine(d, g, m, c) {
    const { x0, x1, y0, y1 } = g.o;
    let lo = x0, hi = x1;
    if (m !== 0) { const xa = (y0 - c) / m, xb = (y1 - c) / m; lo = Math.max(x0, Math.min(xa, xb)); hi = Math.min(x1, Math.max(xa, xb)); }
    d.line(g.X(lo), g.Y(m * lo + c), g.X(hi), g.Y(m * hi + c), { w: 0.5 });
  }
  /* ruled table of values: rows of cells, first column bold */
  const table = (rows, lw = 8, cw = 7, rh = 5.5, size = 8) => {
    const nc = rows[0].length - 1, W = lw + cw * nc, H = rh * rows.length;
    return {
      w: W + 1, h: H + 1,
      draw: (d) => {
        for (let i = 0; i <= rows.length; i++) d.line(0.5, 0.5 + i * rh, 0.5 + W, 0.5 + i * rh, { w: 0.25 });
        d.line(0.5, 0.5, 0.5, 0.5 + H, { w: 0.25 });
        for (let j = 0; j <= nc; j++) d.line(0.5 + lw + j * cw, 0.5, 0.5 + lw + j * cw, 0.5 + H, { w: 0.25 });
        rows.forEach((row, i) => {
          d.text(String(row[0]), 0.5 + lw / 2, 0.5 + i * rh + rh / 2, { size, bold: true });
          row.slice(1).forEach((c, j) => d.text(String(c), 0.5 + lw + j * cw + cw / 2, 0.5 + i * rh + rh / 2, { size }));
        });
      },
    };
  };
  const range = (a, z) => { const o = []; for (let x = a; x <= z; x++) o.push(x); return o; };

  topic('6.12.01', {
    title: 'Lines parallel to the axes',
    notes: [
      'A **vertical** line has the equation **x = a number**. Every point on it has the same x-coordinate.',
      'A **horizontal** line has the equation **y = a number**. Every point on it has the same y-coordinate.',
      'The x-axis is the line y = 0. The y-axis is the line x = 0.',
      'The lines x = a and y = b cross at the point (a, b).',
    ],
    example: {
      q: 'Draw the line x = 3. Find where it meets the line y = 1.',
      diagram: { h: 35, draw: (d) => { const g = axes(d, { x: 5, y: 3, w: 21, h: 28, x0: -1, x1: 5, y0: -3, y1: 5, fs: 5, edge: true }); d.line(g.X(3), g.o.y, g.X(3), g.o.y + g.o.h, { w: 0.5 }); d.line(g.o.x, g.Y(1), g.o.x + g.o.w, g.Y(1), { w: 0.3, dash: true }); for (const y of [-2, 0, 2, 4]) cross(d, g.X(3), g.Y(y)); d.text('x = 3', g.X(3) + 1.5, g.Y(3), { size: 6.5, align: 'left' }); } },
      steps: ['Points with x = 3: (3, −2), (3, 0), (3, 2), (3, 4)', 'Join them with a ruler: the line is vertical', 'y = 1 is horizontal: they meet at x = 3, y = 1'],
      a: 'x = 3 is vertical; it meets y = 1 at (3, 1)',
    },
    tips: ['x = 3 is a **vertical** line, not a horizontal one: x stays at 3 while y changes.'],
    support: (r) => {
      const a = linePos(r), c = linePos(r), k = r.nz(-5, 5), isY = r.chance(0.5);
      return { q: 'Look at the lines A and B on the grid.', diagram: gridDiagram(G4, (d, g) => { vLine(d, g, a, 'A'); hLine(d, g, c, 'B'); }), calc: false, parts: [
        { q: 'Write down the equation of line A.', a: 'x = ' + n(a), w: ['Line A is vertical. Every point has x = ' + n(a)] },
        { q: 'Write down the equation of line B.', a: 'y = ' + n(c), w: ['Line B is horizontal. Every point has y = ' + n(c)] },
        { q: 'Is the line ' + (isY ? 'y' : 'x') + ' = ' + n(k) + ' horizontal or vertical?', a: isY ? 'Horizontal' : 'Vertical' },
      ] };
    },
    core: (r) => {
      let a, c; do { a = linePos(r); c = linePos(r); } while (a === 3 && c === 1); // (3, 1) is the worked example
      let e; do { e = linePos(r); } while (Math.abs(e - a) < 2);
      let k; do { k = r.nz(-3, 3); } while (k === c);
      return { q: 'Look at lines A, B and C on the grid.', diagram: gridDiagram(G4, (d, g) => { vLine(d, g, a, 'A'); hLine(d, g, c, 'B'); vLine(d, g, e, 'C'); }), calc: false, parts: [
        { q: 'Write down the equations of lines A, B and C.', a: 'A: x = ' + n(a) + ',  B: y = ' + n(c) + ',  C: x = ' + n(e), w: ['Vertical lines are x = ..., horizontal lines are y = ...'] },
        { q: 'Write down the coordinates of the point where A and B cross.', a: pt(a, c), w: ['On A, x = ' + n(a) + '.  On B, y = ' + n(c) + '.'] },
        { q: 'Draw the line y = ' + n(k) + ' on the grid.', a: 'A horizontal line through ' + pt(0, k), w: ['Every point has y = ' + n(k)] },
      ] };
    },
    extend: (r) => {
      const a = -r.int(1, 5), w = r.pick([2, 4, 6, 8]), c = a + w, bb = -r.int(1, 4), h = r.int(2, 7), dd = bb + h;
      return { q: 'The lines x = ' + n(a) + ', x = ' + n(c) + ', y = ' + n(bb) + ' and y = ' + n(dd) + ' make a ' + (w === h ? 'square' : 'rectangle') + '.', calc: false, parts: [
        { q: 'Write down the coordinates of the four corners.', a: [pt(a, bb), pt(c, bb), pt(c, dd), pt(a, dd)].join(', '), w: ['Each corner has one x value and one y value: x = ' + n(a) + ' or ' + n(c) + ', y = ' + n(bb) + ' or ' + n(dd)] },
        { q: 'Work out the area of the shape.', a: w * h + ' square units', w: ['Width = ' + n(c) + ' − ' + b(a) + ' = ' + w, 'Height = ' + n(dd) + ' − ' + b(bb) + ' = ' + h, w + ' × ' + h + ' = ' + w * h + (w === h ? ' (it is a square)' : '')] },
        { q: 'Write the equation of the vertical line that cuts the shape exactly in half.', a: 'x = ' + n(a + w / 2), w: ['Halfway between ' + n(a) + ' and ' + n(c) + ': ' + n(a) + ' + ' + w / 2 + ' = ' + n(a + w / 2)] },
      ] };
    },
  });

  topic('6.12.02', {
    title: 'Plotting y = mx + c',
    notes: [
      'Make a **table of values**: choose x values and work out y for each one.',
      'Plot the points (x, y), then join them with **one ruled line**.',
      'In y = mx + c, m is the **gradient**: y goes up by m each time x goes up by 1. A negative m slopes down.',
      'c is the **y-intercept**: the line crosses the y-axis at (0, c).',
    ],
    example: {
      q: 'Draw the graph of y = 2x − 1 for x from −2 to 2.',
      diagram: table([['x', '−2', '−1', '0', '1', '2'], ['y', '−5', '−3', '−1', '1', '3']], 8, 8),
      steps: ['Table of values, e.g. x = −2:  y = 2 × −2 − 1 = −5', 'Plot (−2, −5), (−1, −3), (0, −1), (1, 1) and (2, 3)', 'Join with a ruler and label the line y = 2x − 1', 'Check: y goes up 2 each time and it crosses the y-axis at (0, −1)'],
      a: 'A straight line crossing the y-axis at (0, −1)',
    },
    tips: ['Take care with negatives: when x = −2, 3x + 1 = −6 + 1 = −5.', 'Do not mix up m and c: y = 2x + 3 has gradient 2 and crosses the y-axis at (0, 3), not the x-axis.'],
    support: (r) => {
      const [m, c] = r.pick([[1, 1], [1, 2], [1, 3], [1, 4], [2, 0], [2, 1]]), xs = range(0, 3), ys = xs.map((x) => m * x + c);
      // ruled table of values with a grid beside it (5.5 mm squares)
      const T = table([['x'].concat(xs), ['y', c, '', '', '']], 8, 7);
      const G = { x: T.w + 10, y: 4, w: 27.5, h: 44, x0: -1, x1: 4, y0: -1, y1: 7, fs: 5 };
      return { q: 'Here is a table of values for ' + eqn(m, c) + '.', diagram: { w: G.x + G.w + 4, h: G.y + G.h + 1, draw: (d) => { T.draw(d); axes(d, G); } }, calc: false, parts: [
        { q: 'Complete the table.', a: 'y: ' + ys.join(', '), w: [m === 1 ? 'Add ' + c + ' to each x value' : 'Double each x value' + (c ? ', then add ' + c : '')] },
        { q: 'Plot the points on the grid and join them with a ruler.', a: 'A straight line through ' + xs.map((x, i) => pt(x, ys[i])).join(', '), w: ['(1, ' + ys[1] + '): 1 across, ' + ys[1] + ' up'] },
      ] };
    },
    core: (r) => {
      // y = 3x + c uses x from −1 to 2, so the grid stays big enough to plot on; never the worked example y = 2x − 1
      let m, c; do { m = r.pick([2, 3, -1, -2]); c = m === 3 ? r.not(-2, 2, [0]) : r.nz(-3, 3); } while (m === 2 && c === -1);
      const xs = m === 3 ? range(-1, 2) : range(-2, 2);
      const ys = xs.map((x) => m * x + c), shown = r.int(0, xs.length - 1);
      // the table of values, with labelled axes beside it that are tall enough for every point
      const T = table([['x'].concat(xs.map(n)), ['y'].concat(ys.map((v, i) => (i === shown ? n(v) : '')))], 8, 7);
      const y0 = Math.min(...ys, -1), y1 = Math.max(...ys, 1), u = Math.min(6, 45 / (y1 - y0));
      const G = { x: T.w + 10, y: 4, w: 6 * u, h: (y1 - y0) * u, x0: -3, x1: 3, y0, y1, fs: 5, ly: u < 4.5 ? 2 : 1 };
      return { q: 'The line has equation ' + eqn(m, c) + '.', diagram: { w: G.x + G.w + 4, h: G.y + G.h + 1, draw: (d) => { T.draw(d); axes(d, G); } }, calc: false, parts: [
        { q: 'Complete the table of values.', a: 'y: ' + ys.map(n).join(', '), w: ['x = ' + n(xs[0]) + ':  y = ' + n(m) + ' × ' + b(xs[0]) + ' ' + F.signed(c) + ' = ' + n(m * xs[0]) + ' ' + F.signed(c) + ' = ' + n(ys[0]), 'y ' + (m > 0 ? 'goes up ' + m : 'goes down ' + -m) + ' each time'] },
        { q: 'Plot the points on the grid and join them with a ruler. Write down where the line crosses the y-axis.', grid: 'dots', a: 'A straight line from ' + pt(xs[0], ys[0]) + ' to ' + pt(xs[xs.length - 1], ys[ys.length - 1]) + '. It crosses the y-axis at ' + pt(0, c), w: ['When x = 0, y = ' + n(c)] },
      ] };
    },
    extend: (r) => {
      const m1 = r.pick([1, 2]), c1 = r.int(1, 4), m2 = r.pick([3, 4]); let c2; do { c2 = r.nz(-3, 3); } while (c2 === c1);
      const p = r.int(4, 9), on = r.chance(0.5), q = m2 * p + c2 + (on ? 0 : r.pick([-2, -1, 1, 2]));
      const nm = r.name();
      return { q: 'Line P is ' + eqn(m1, c1) + '.  Line Q is ' + eqn(m2, c2) + '.', calc: false, parts: [
        { q: 'Which line is steeper? Explain how you know.', a: 'Line Q: y goes up ' + m2 + ' for every 1 across, but on P only ' + m1, w: ['Compare the numbers in front of x: ' + m2 + ' > ' + m1] },
        { q: nm + ' says line Q crosses the y-axis at (' + n(c2) + ', 0). Is ' + nm + ' right? Explain.', a: 'No: it crosses the y-axis at ' + pt(0, c2) + ', where x = 0', w: ['On the y-axis x = 0, so y = ' + m2 + ' × 0 ' + F.signed(c2) + ' = ' + n(c2)] },
        { q: 'Does the point ' + pt(p, q) + ' lie on line Q? Show how you know.', a: (on ? 'Yes' : 'No') + ': when x = ' + p + ', y = ' + n(m2 * p + c2) + (on ? '' : ', not ' + n(q)), w: [m2 + ' × ' + p + ' ' + F.signed(c2) + ' = ' + n(m2 * p + c2)] },
      ] };
    },
  });
})();
