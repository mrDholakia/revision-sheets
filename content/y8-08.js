/* Year 8 · Unit 8.08 Curved and Reciprocal Graphs */
(function () {
  const { topic, fmt: F } = RS;
  const n = F.n, ex = F.expr;

  /* A ruled table for a diagram: rows of cell strings, first column bold. */
  const under = (t) => Object.assign(t, { under: true });
  const table = (rows, lw = 18, cw = 7, rh = 5.5, size = 8) => {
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
  const range = (a, b) => { const o = []; for (let x = a; x <= b; x++) o.push(x); return o; };
  /** choose k of the indices to leave blank (never the first) */
  const blanks = (r, len, k) => r.shuffle(range(1, len - 1)).slice(0, k);
  const PAPER = '';
  const pts = (xs, ys) => xs.map((x, i) => '(' + n(x) + ', ' + n(ys[i]) + ')').join(', ');

  /* ---------- curve on a grid (for reading solutions) ---------- */
  function curveGraph(f, x0, x1, y0, y1, extra = []) {
    const ux = 8, uy = 3.5, left = 6, top = 2;
    const X = (x) => left + (x - x0) * ux, Y = (y) => top + (y1 - y) * uy;
    const FAINT = [205, 210, 218];
    return {
      w: left + (x1 - x0) * ux + 4, h: top + (y1 - y0) * uy + 6,
      draw: (d) => {
        for (let x = x0; x <= x1 + 1e-9; x += 0.5) d.line(X(x), Y(y0), X(x), Y(y1), { w: Number.isInteger(x) ? 0.15 : 0.08, color: FAINT });
        for (let y = y0; y <= y1; y++) d.line(X(x0), Y(y), X(x1), Y(y), { w: 0.15, color: FAINT });
        d.line(X(x0), Y(0), X(x1), Y(0), { w: 0.3 }); d.line(X(0), Y(y0), X(0), Y(y1), { w: 0.3 });
        for (let x = x0; x <= x1; x++) if (x !== 0) d.text(n(x), X(x), Y(0) + 2.2, { size: 6 });
        for (let y = y0; y <= y1; y++) if (y !== 0 && y % 2 === 0) d.text(n(y), X(0) - 1, Y(y), { size: 6, align: 'right' });
        d.text('0', X(0) - 1, Y(0) + 2.2, { size: 6, align: 'right' });
        d.text('x', X(x1) + 2, Y(0), { size: 7 }); d.text('y', X(0) + 1, Y(y1) + 0.5, { size: 7, align: 'left' });
        // curve, split where it leaves the box
        let seg = [];
        const flush = () => { if (seg.length > 1) d.poly(seg, { open: true, w: 0.5 }); seg = []; };
        for (let i = 0; i <= 120; i++) {
          const x = x0 + (x1 - x0) * i / 120, y = f(x);
          if (y >= y0 - 1e-9 && y <= y1 + 1e-9) seg.push([X(x), Y(y)]); else flush();
        }
        flush();
        extra.forEach(([ya]) => d.line(X(x0), Y(ya), X(x1), Y(ya), { w: 0.4, dash: true }));
      },
    };
  }

  topic('8.08.01', {
    title: 'Plotting harder quadratics',
    notes: [
      'Make a table of values. Work out each part in its **own row**: inside the bracket, then square, then the rest.',
      'Plot every point, then join them with a **smooth curve**, not a ruler.',
      '+x^2 gives a **U shape** with a minimum point. −x^2 gives an **∩ shape** with a maximum point.',
      'The curve is **symmetrical** about a vertical line through its turning point (the vertex).',
    ],
    example: {
      q: 'Draw y = 7 − (x + 1)^2 for x from −4 to 2.',
      diagram: table([['x', '−4', '−3', '−2', '−1', '0', '1', '2'], ['y', '−2', '3', '6', '7', '6', '3', '−2']], 12, 8),
      steps: ['e.g. x = 1:  7 − (1 + 1)^2 = 7 − 4 = 3', 'Plot (−4, −2), (−3, 3), ... , (2, −2) and join with a smooth curve', 'Check: symmetrical about x = −1'],
      a: '∩-shaped curve, maximum point (−1, 7)',
    },
    tips: ['Work inside the bracket **before** squaring: (−3 + 1)^2 = (−2)^2 = 4.', 'A negative squared is positive, but 7 − (x + 1)^2 can still be negative.'],
    support: (r) => {
      const c = r.int(1, 6) * r.sign(), xs = range(-3, 3), sq = xs.map((x) => x * x), ys = sq.map((s) => s + c);
      const bl = blanks(r, 7, 4);
      return {
        q: 'Here is a table of values for y = x^2 ' + F.signed(c) + '.',
        diagram: under(table([['x'].concat(xs.map(n)), ['x^2'].concat(sq.map((v, i) => (bl.includes(i) ? '' : n(v)))), ['y'].concat(ys.map((v, i) => (bl.includes(i) ? '' : n(v))))])),
        parts: [
          { q: 'Complete the table.', a: 'y: ' + ys.map(n).join(', '), w: ['x^2: ' + sq.join(', ')] },
          { q: 'Plot the graph on the grid and write down the minimum point.' + PAPER, a: 'U-shaped curve through ' + pts(xs, ys) + ';  minimum (0, ' + n(c) + ')' },
        ],
      };
    },
    core: (r) => {
      const a = r.int(1, 3) * r.sign(), k = r.int(5, 12), down = r.chance(0.6);
      const v = -a, xs = range(v - 3, v + 3), inner = xs.map((x) => x + a), sq = inner.map((t) => t * t);
      const ys = sq.map((s) => (down ? k - s : s - k));
      const eq = down ? 'y = ' + k + ' − ' + '(' + ex([[1, 'x'], [a, '']]) + ')^2' : 'y = (' + ex([[1, 'x'], [a, '']]) + ')^2 − ' + k;
      const bl = blanks(r, 7, 4);
      return {
        q: 'Here is a table of values for ' + eq + '.',
        diagram: under(table([['x'].concat(xs.map(n)), [ex([[1, 'x'], [a, '']])].concat(inner.map(n)), ['(' + ex([[1, 'x'], [a, '']]) + ')^2'].concat(sq.map((s, i) => (bl.includes(i) ? '' : n(s)))), ['y'].concat(ys.map((y, i) => (bl.includes(i) ? '' : n(y))))], 18, 7, 5)),
        parts: [
          { q: 'Complete the table.', a: 'y: ' + ys.map(n).join(', '), w: ['e.g. x = ' + n(xs[0]) + ':  (' + n(inner[0]) + ')^2 = ' + sq[0] + ',  y = ' + n(ys[0])] },
          { q: 'Draw the graph and write down the ' + (down ? 'maximum' : 'minimum') + ' point and the line of symmetry.' + PAPER, a: (down ? '∩' : 'U') + '-shaped curve;  ' + (down ? 'maximum' : 'minimum') + ' point (' + n(v) + ', ' + n(down ? k : -k) + '),  line of symmetry x = ' + n(v) },
        ],
      };
    },
    extend: (r) => {
      const a = r.int(-2, 2), c = r.int(5, 8); // √c is between 2 and 3, so the crossing is inside the table (x up to a + 3)
      const xs = range(a - 3, a + 3), ys = xs.map((x) => c - (x - a) * (x - a));
      const eq = 'y = ' + c + ' − ' + (a === 0 ? 'x^2' : '(' + ex([[1, 'x'], [-a, '']]) + ')^2');
      const root = a + Math.sqrt(c), lo = Math.floor(root);
      return {
        parts: [
          { q: 'Make a table of values for ' + eq + ', for x = ' + n(a - 3) + ' to ' + n(a + 3) + '. Draw the graph.', a: 'y: ' + ys.map(n).join(', ') + ';  ∩-shaped curve', w: ['e.g. x = ' + n(a + 3) + ':  ' + c + ' − 3^2 = ' + n(c - 9)] },
          { q: 'Write down the maximum point and the line of symmetry.', a: 'Maximum (' + n(a) + ', ' + c + '),  line of symmetry x = ' + n(a) },
          { q: 'Between which two whole numbers is the right-hand x-axis crossing? Explain.', a: 'Between ' + n(lo) + ' and ' + n(lo + 1) + ': y changes sign from ' + n(c - (lo - a) ** 2) + ' to ' + n(c - (lo + 1 - a) ** 2), w: ['x = ' + n(lo) + ': y = ' + n(c - (lo - a) ** 2), 'x = ' + n(lo + 1) + ': y = ' + n(c - (lo + 1 - a) ** 2)] },
        ],
      };
    },
  });

  /* x-values (divisors of k) for y = k/x tables */
  const RECIP = { 4: [0.5, 1, 2, 4], 6: [1, 2, 3, 6], 8: [1, 2, 4, 8], 10: [1, 2, 5, 10], 12: [2, 3, 4, 6] };

  topic('8.08.02', {
    title: 'Reciprocal graphs',
    notes: [
      'A reciprocal graph has equation y = {k|x} (y = k ÷ x). For every point, **x × y = k**.',
      'There is **no point at x = 0**, because you cannot divide by 0.',
      'The graph has **two separate branches**. For y = {6|x} they are in the top-right and bottom-left.',
      'The curves get closer and closer to the axes but **never touch** them.',
    ],
    example: {
      q: 'Draw y = {6|x} for x from −6 to 6.',
      diagram: table([['x', '−6', '−3', '−2', '−1', '1', '2', '3', '6'], ['y', '−1', '−2', '−3', '−6', '6', '3', '2', '1']], 10, 7.5),
      steps: ['e.g. x = −2:  6 ÷ (−2) = −3', 'Plot each point; leave out x = 0', 'Draw two separate smooth curves'],
      a: 'Two curves, top-right and bottom-left',
    },
    tips: ['Do **not** join the two branches across x = 0.', 'Check each point: x × y should always equal k.'],
    support: (r) => {
      const k = r.pick([6, 8, 10, 12]), xs = { 6: [0.5, 1, 2, 3, 6], 8: [0.5, 1, 2, 4, 8], 10: [0.5, 1, 2, 5, 10], 12: [1, 2, 3, 4, 6, 12] }[k];
      const ys = xs.map((x) => k / x), bl = blanks(r, xs.length, Math.min(3, xs.length - 1));
      return {
        q: 'Here is a table of values for y = {' + k + '|x}.',
        diagram: under(table([['x'].concat(xs), ['y'].concat(ys.map((y, i) => (bl.includes(i) ? '' : y)))], 10, 7)),
        parts: [
          { q: 'Complete the table. Plot the points and join them with a smooth curve.' + PAPER, a: 'y: ' + ys.join(', ') + ';  smooth curve through ' + pts(xs, ys), w: xs.filter((_, i) => bl.includes(i)).map((x) => k + ' ÷ ' + x + ' = ' + k / x) },
          { q: 'Why is x = 0 not in the table?', a: 'You cannot divide by 0, so there is no y value when x = 0.' },
        ],
      };
    },
    core: (r) => {
      const k = r.pick([4, 6, 8, 10, 12]), pos = RECIP[k], xs = pos.slice().reverse().map((x) => -x).concat(pos);
      const ys = xs.map((x) => k / x), bl = blanks(r, 8, 4);
      return {
        q: 'Here is a table of values for y = {' + k + '|x}.',
        diagram: under(table([['x'].concat(xs.map(n)), ['y'].concat(ys.map((y, i) => (bl.includes(i) ? '' : n(y))))], 8, 7.5)),
        parts: [
          { q: 'Complete the table.', a: 'y: ' + ys.map(n).join(', '), w: ['e.g. ' + k + ' ÷ ' + F.b(xs[bl[0]]) + ' = ' + n(ys[bl[0]])] },
          { q: 'Draw the graph for x from ' + n(xs[0]) + ' to ' + xs[7] + '. Which quadrants is it in?' + PAPER, a: 'Two separate curves (not joined across x = 0), in the top-right and bottom-left quadrants' },
        ],
      };
    },
    extend: (r) => {
      const k = r.pick([12, 18, 20, 24, 30, 36]), divs = range(2, k - 1).filter((d) => k % d === 0 && d * d !== k);
      const p = r.pick(divs); let d2; do { d2 = r.pick(divs); } while (d2 === p);
      const m = k / d2, sm = r.pick([2, 4]);
      return { calc: false, parts: [
        { q: 'The point (' + p + ', ' + k / p + ') lies on the graph of y = {k|x}. Find k.', a: 'k = ' + k, w: ['x × y = k:  ' + p + ' × ' + k / p + ' = ' + k] },
        { q: 'The points (a, ' + n(-d2) + ') and (0.' + (sm === 2 ? '5' : '25') + ', b) are also on this graph. Find a and b.', a: 'a = ' + n(-m) + ',  b = ' + k * sm, w: ['a × (' + n(-d2) + ') = ' + k + ',  so a = ' + k + ' ÷ (' + n(-d2) + ') = ' + n(-m), 'b = ' + k + ' ÷ 0.' + (sm === 2 ? '5' : '25') + ' = ' + k + ' × ' + sm + ' = ' + k * sm] },
      ] };
    },
  });

  /* y = (x − p)^2 + q written expanded: x^2 − 2px + (p^2 + q) */
  const quad = (p, q) => ex([[1, 'x^2'], [-2 * p, 'x'], [p * p + q, '']]);
  const roots = (p, q, k) => [p - Math.sqrt(k - q), p + Math.sqrt(k - q)];
  const est = (v) => n(F.round(v, 1));

  topic('8.08.03', {
    title: 'Solving equations with graphs',
    notes: [
      'To solve f(x) = k, draw the graph of y = f(x) and the **horizontal line y = k**.',
      'The solutions are the **x-values** where the line crosses the curve.',
      'A U-shaped curve can give **two**, **one** or **no** solutions.',
      'Read to 1 decimal place. These answers are **approximate**, so check by substituting.',
    ],
    example: {
      q: 'Use the graph of y = x^2 − 2x to solve x^2 − 2x = 3.',
      steps: ['Table: x = −2, −1, 0, 1, 2, 3, 4 gives y = 8, 3, 0, −1, 0, 3, 8', 'Draw the curve and the line y = 3', 'They cross at x = −1 and x = 3', 'Check: 3^2 − 2 × 3 = 9 − 6 = 3 ✓'],
      a: 'x = −1 or x = 3',
    },
    tips: ['Read the **x-values** where the graphs cross, not the y-value, and give every solution.', 'If the line misses the curve completely, there is no solution.'],
    support: (r) => {
      const p = r.int(-1, 2), q = r.int(-4, -1), d = r.pick([1, 4]), k = q + d, f = (x) => (x - p) ** 2 + q;
      const [r1, r2] = roots(p, q, k);
      return {
        q: 'The graph shows y = ' + quad(p, q) + '.',
        diagram: curveGraph(f, p - 3, p + 3, q, q + 9),
        parts: [
          { q: 'Write down the coordinates of the minimum point.', a: '(' + n(p) + ', ' + n(q) + ')' },
          { q: (k === 0 ? 'Use the x-axis (the line y = 0)' : 'Draw the line y = ' + n(k) + ' and use it') + ' to solve ' + quad(p, q) + ' = ' + n(k) + '.', a: 'x = ' + n(r1) + ' or x = ' + n(r2), w: ['The line y = ' + n(k) + (k === 0 ? ' (the x-axis)' : '') + ' crosses the curve at x = ' + n(r1) + ' and x = ' + n(r2), 'Check x = ' + n(r2) + ':  ' + [r2 * r2, -2 * p * r2, p * p + q].filter((t, i) => i === 0 || t !== 0).map((t, i) => (i === 0 ? n(t) : F.signed(t))).join(' ') + ' = ' + n(k) + ' ✓'] },
        ],
      };
    },
    core: (r) => {
      const p = r.int(-1, 2), q = r.int(-4, -1), d = r.pick([2, 3, 5, 6, 7, 8]), k = q + d, f = (x) => (x - p) ** 2 + q;
      const [r1, r2] = roots(p, q, k);
      return {
        q: 'The graph shows y = ' + quad(p, q) + '.\nDraw a suitable line and use it to solve ' + quad(p, q) + ' = ' + n(k) + '. Give your answers to 1 decimal place.',
        diagram: curveGraph(f, p - 3, p + 3, q, q + 9),
        a: 'x ≈ ' + est(r1) + ' or x ≈ ' + est(r2) + '  (accept ±0.1)',
        w: ['Draw the horizontal line y = ' + n(k), 'Read the x-values where it crosses the curve', 'Calculator values: ' + n(Math.trunc(r1 * 1000) / 1000, { dp: 3 }) + '… and ' + n(Math.trunc(r2 * 1000) / 1000, { dp: 3 }) + '…'],
      };
    },
    extend: (r) => {
      const p = r.int(-1, 2), q = r.int(-4, -1), d = r.pick([2, 3, 5, 6, 7]), k = q + d, f = (x) => (x - p) ** 2 + q;
      const [r1, r2] = roots(p, q, k), low = q - r.int(1, 3);
      return {
        q: 'The graph shows y = ' + quad(p, q) + '.',
        diagram: curveGraph(f, p - 3, p + 3, q, q + 9),
        parts: [
          { q: 'Solve ' + quad(p, q) + ' = ' + n(k) + '. Give your answers to 1 d.p.', a: 'x ≈ ' + est(r1) + ' or x ≈ ' + est(r2) + '  (accept ±0.1)', w: ['Draw y = ' + n(k) + ' and read where it crosses the curve'] },
          { q: 'Explain why ' + quad(p, q) + ' = ' + n(low) + ' has no solutions. For which value of c does ' + quad(p, q) + ' = c have exactly one solution?', a: 'The lowest point of the curve is y = ' + n(q) + ', so the line y = ' + n(low) + ' never meets it.  c = ' + n(q) + ': the line y = ' + n(q) + ' just touches the minimum point (' + n(p) + ', ' + n(q) + ').' },
        ],
      };
    },
  });
})();
