/* Year 7 · Unit 7.06 Probability Diagrams */
(function () {
  const { topic, fmt: F } = RS;
  const n = F.n, fr = F.frac;
  const pct = (a, b) => n(F.round((100 * a) / b, 2)) + '%';
  const dec = (a, b) => n(F.round(a / b, 4));
  const word = (a, b) => (a === 0 ? 'impossible' : a === b ? 'certain' : 2 * a === b ? 'even chance' : 2 * a < b ? 'unlikely' : 5 * a >= 4 * b ? 'very likely' : 'likely');
  const COLS = ['red', 'blue', 'green', 'yellow', 'white', 'black'];
  const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47];

  /* probability scale from 0 to 1 with `div` equal parts; marks = [{ at: 0..1, label }] */
  function scale(d, o) {
    const x0 = o.x0 || 4, x1 = o.x1 || 70, y = o.y || 12, X = (p) => x0 + p * (x1 - x0);
    d.line(x0, y, x1, y, { w: 0.45 });
    for (let i = 0; i <= o.div; i++) d.line(X(i / o.div), y - 1.3, X(i / o.div), y + 1.3, { w: 0.35 });
    d.text('0', x0, y + 3.8, { size: 7.5 }); d.text('1', x1, y + 3.8, { size: 7.5 });
    if (o.half !== false) d.text('{1|2}', X(0.5), y + 5, { size: 7 });
    for (const m of o.marks || []) {
      const x = X(m.at);
      d.line(x, y - 7, x, y - 1.6, { w: 0.35 });
      d.poly([[x - 0.9, y - 3], [x + 0.9, y - 3], [x, y - 1.2]], { fill: [20, 24, 33], w: 0.2 });
      d.text(m.label, x, y - 8.8, { size: 7.5, bold: true });
    }
  }

  /* sample-space grid: rows × cols with headers; cells(i, j) gives text or '' */
  function grid(d, o) {
    const c = o.c || 5, x0 = o.x0 || 0, y0 = o.y0 || 0, R = o.rows.length, C = o.cols.length;
    for (let i = 0; i <= R + 1; i++) d.line(x0, y0 + i * c, x0 + (C + 1) * c, y0 + i * c, { w: i <= 1 ? 0.4 : 0.25 });
    for (let j = 0; j <= C + 1; j++) d.line(x0 + j * c, y0, x0 + j * c, y0 + (R + 1) * c, { w: j <= 1 ? 0.4 : 0.25 });
    d.text(o.corner, x0 + c / 2, y0 + c / 2, { size: 7.5, bold: true });
    o.cols.forEach((v, j) => d.text(String(v), x0 + (j + 1.5) * c, y0 + c / 2, { size: 7.5, bold: true }));
    o.rows.forEach((v, i) => d.text(String(v), x0 + c / 2, y0 + (i + 1.5) * c, { size: 7.5, bold: true }));
    for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) {
      if (o.shade && o.shade(i, j)) d.poly([[x0 + (j + 1) * c, y0 + (i + 1) * c], [x0 + (j + 2) * c, y0 + (i + 1) * c], [x0 + (j + 2) * c, y0 + (i + 2) * c], [x0 + (j + 1) * c, y0 + (i + 2) * c]], { fill: [255, 236, 179], w: 0.25 });
      const t = o.cell ? o.cell(i, j) : '';
      if (t !== '') d.text(String(t), x0 + (j + 1.5) * c, y0 + (i + 1.5) * c, { size: 7 });
    }
  }

  /* tree diagram: p1 = [first R, first B], p2 = [[R then R, R then B], [B then R, B then B]] as markup strings
     o.t2 = how far along the second branches their labels sit (0.5 = middle), o.off2 = label distance from the branch */
  function tree(d, p1, p2, o = {}) {
    const W = o.w || 58, H = o.h || 38, rx = 1, ry = H / 2, ax = W * 0.42, bx = W * 0.9;
    const y1 = [H * 0.25, H * 0.75], y2 = [[H * 0.08, H * 0.42], [H * 0.58, H * 0.92]];
    const lab = ['R', 'B'], t2 = o.t2 || 0.5, off2 = o.off2 || 2.4, off2lo = o.off2lo || off2 + 1;
    for (let i = 0; i < 2; i++) {
      d.line(rx, ry, ax - 2.5, y1[i], { w: 0.35 });
      d.text(lab[i], ax - 0.6, y1[i], { size: 7.5, bold: true });
      d.text(p1[i], (rx + ax) / 2 - 2.5, (ry + y1[i]) / 2 + (i ? 2.6 : -2.6), { size: 6.5 });
      for (let j = 0; j < 2; j++) {
        d.line(ax + 1.5, y1[i], bx - 2, y2[i][j], { w: 0.35 });
        d.text(lab[j], bx, y2[i][j], { size: 7.5, bold: true });
        d.text(p2[i][j], ax + t2 * (bx - ax) - (j ? 1.8 : 1), y1[i] + t2 * (y2[i][j] - y1[i]) + (j ? off2lo : -off2), { size: 6.5 }); // lower label sits further off: its top-right corner is nearest the line
      }
    }
  }

  topic('7.06.01', {
    title: 'Probability with dice',
    notes: [
      'If all outcomes are **equally likely**: P(event) = number of outcomes you want ÷ total number of outcomes.',
      'Write it as a fraction (simplest form), a decimal or a percentage: {1|4} = 0.25 = 25%.',
      'P(not A) = 1 − P(A). The probabilities of all the outcomes add up to 1.',
      'An ordinary dice has 6 equally likely outcomes: 1, 2, 3, 4, 5, 6.',
    ],
    example: { q: 'A bag holds 5 red, 3 green and 2 yellow counters. One is taken at random. Find P(red) and P(not yellow).', steps: ['Total = 5 + 3 + 2 = 10', 'P(red) = {5|10} = {1|2}', 'Not yellow: 5 + 3 = 8, so P = {8|10} = 0.8 = 80%'], a: 'P(red) = {1|2},  P(not yellow) = 80%' },
    tips: ['Never write a probability as a ratio such as 3 : 12.', 'If there are no blue counters, P(blue) = 0.'],
    support: (r) => {
      const k = r.int(1, 6), t = r.int(2, 4), odd = r.chance(0.5);
      return { q: 'An ordinary fair dice is rolled. Find the probability that it shows', calc: false, parts: [
        { q: 'a ' + k, a: '{1|6}', w: ['1 outcome out of 6'] },
        { q: 'an ' + (odd ? 'odd' : 'even') + ' number', a: '{3|6} = {1|2}', w: [(odd ? '1, 3, 5' : '2, 4, 6') + ': 3 outcomes out of 6'] },
        { q: 'a number greater than ' + t, a: fr(6 - t, 6) === '{' + (6 - t) + '|6}' ? fr(6 - t, 6) : '{' + (6 - t) + '|6} = ' + fr(6 - t, 6), w: [[...Array(6 - t).keys()].map((i) => i + t + 1).join(', ') + ': ' + (6 - t) + ' outcomes out of 6'] },
      ] };
    },
    core: (r) => {
      const T = r.pick([10, 20, 25, 50]), [c1, c2, c3] = r.shuffle(COLS).slice(0, 3);
      const a = r.int(2, Math.floor(T / 2)), b = r.int(1, T - a - 1), c = T - a - b;
      return { q: 'A bag has ' + a + ' ' + c1 + ', ' + b + ' ' + c2 + ' and ' + c + ' ' + c3 + ' counters. One is taken at random. Find', calc: false, parts: [
        { q: 'P(' + c1 + ') as a fraction in its simplest form', a: fr(a, T), w: ['Total = ' + T, '{' + a + '|' + T + '} = ' + fr(a, T)] },
        { q: 'P(' + c2 + ') as a decimal', a: dec(b, T), w: ['{' + b + '|' + T + '} = ' + dec(b, T)] },
        { q: 'P(not ' + c3 + ') as a percentage', a: pct(a + b, T), w: ['Not ' + c3 + ': ' + a + ' + ' + b + ' = ' + (a + b), '{' + (a + b) + '|' + T + '} = ' + pct(a + b, T)] },
      ] };
    },
    extend: (r) => {
      const x = r.pick([5, 10, 15]), rest = 100 - 3 * x, A = 5 * r.int(4, rest / 5 - 4), B = rest - A;
      const N = r.pick([20, 25, 50]), np = PRIMES.filter((p) => p <= N).length;
      return { calc: false, parts: [
        { q: 'A spinner lands on A, B, C or D. P(A) = ' + n(A / 100) + ' and P(B) = ' + n(B / 100) + '. P(C) is twice P(D). Find P(D).', a: n(x / 100), w: ['P(C) + P(D) = 1 − ' + n(A / 100) + ' − ' + n(B / 100) + ' = ' + n((3 * x) / 100), 'P(C) = 2 × P(D), so 3 × P(D) = ' + n((3 * x) / 100), 'P(D) = ' + n((3 * x) / 100) + ' ÷ 3 = ' + n(x / 100)] },
        { q: N + ' cards are numbered 1 to ' + N + '. One is picked at random. Find the probability that it is a prime number, as a percentage.', a: pct(np, N), w: ['Primes: ' + PRIMES.filter((p) => p <= N).join(', ') + ' (' + np + ')', '{' + np + '|' + N + '} = ' + pct(np, N)] },
      ] };
    },
  });

  // simple events with known probabilities [text, num, den]
  const dicePool = (r) => {
    const k = r.int(2, 5);
    return [
      ['an ordinary dice shows 7', 0, 1], ['an ordinary dice shows less than 7', 1, 1],
      ['a fair coin lands on heads', 1, 2], ['an ordinary dice shows an even number', 1, 2],
      ['an ordinary dice shows ' + k, 1, 6], ['an ordinary dice shows more than 1', 5, 6],
    ];
  };
  const bagEvent = (r) => { const [a, b] = r.pick([[1, 3], [3, 1], [1, 2], [2, 1], [1, 4], [4, 1], [3, 5], [5, 3]]); return ['picking red from a bag of ' + a + ' red and ' + b + ' blue ' + (b === 1 ? 'ball' : 'balls'), a, a + b]; };

  topic('7.06.02', {
    title: 'The probability scale',
    notes: [
      'Probabilities go from **0** (impossible) to **1** (certain).',
      '{1|2} is an **even chance**. Below {1|2} is **unlikely**; above {1|2} is **likely**; 0.8 or more (but not 1) is **very likely**.',
      'To mark an event on the scale, work out its probability first, then draw an arrow.',
    ],
    example: { q: 'Mark on a scale: A, a 1 to 8 spinner lands on less than 3;  B, a dice shows an even number.', diagram: { h: 16, draw: (d) => scale(d, { div: 4, y: 9, marks: [{ at: 0.25, label: 'A' }, { at: 0.5, label: 'B' }] }) }, steps: ['A: 2 of the 8 numbers are less than 3, so P = {2|8} = {1|4}', 'B: 3 of the 6 numbers are even, so P = {3|6} = {1|2}'], a: 'A at {1|4} (unlikely), B at {1|2} (even chance)' },
    tips: ['Unlikely does not mean impossible: unlikely events can still happen.', 'A probability is never bigger than 1 or less than 0.'],
    support: (r) => {
      const pool = dicePool(r), ev = r.shuffle(pool).slice(0, 2).concat([bagEvent(r)]);
      return { q: 'Describe each event as impossible, unlikely, even chance, likely, very likely or certain.', parts: ev.map(([t, a, b]) => ({ q: t[0].toUpperCase() + t.slice(1), a: word(a, b) + ' (P = ' + fr(a, b) + ')' })) };
    },
    core: (r) => {
      let ev; do { ev = r.shuffle(dicePool(r).filter((e) => e[2] <= 2)).slice(0, 2).concat([bagEvent(r)]); } while (new Set(ev.map((e) => e[1] / e[2])).size < 3);
      const L = ['A', 'B', 'C'];
      return { q: 'Mark each event on the scale with an arrow and its letter.\n' + ev.map((e, i) => L[i] + '   ' + e[0][0].toUpperCase() + e[0].slice(1)).join('\n'), diagram: { w: 60, h: 16, draw: (d) => scale(d, { x0: 3, x1: 57, div: 2, y: 9 }) }, a: ev.map((e, i) => L[i] + ' at ' + fr(e[1], e[2])).join(',  '), w: ev.map((e, i) => L[i] + ': P = ' + fr(e[1], e[2]) + ' (' + word(e[1], e[2]) + ')') };
    },
    extend: (r) => {
      const N = r.pick([4, 5, 8, 10]), k = r.int(1, N - 1), m = r.int(2, 4), T = N * m, red = k * m;
      const [g, b] = r.pick([[70, 10], [40, 20], [10, 30], [55, 15], [25, 25]]);
      return { calc: false, diagram: { w: 60, h: 18, draw: (d) => scale(d, { x0: 3, x1: 57, y: 11, div: N, half: N % 2 === 0, marks: [{ at: k / N, label: 'red' }] }) }, parts: [
        { q: 'The arrow shows the probability of taking a red counter from a bag of ' + T + ' counters. How many red counters are in the bag?', a: red + ' red counters', w: ['The scale is split into ' + N + ' equal parts, so the arrow is at {' + k + '|' + N + '}', '{' + k + '|' + N + '} of ' + T + ' = ' + red] },
        { q: 'A bag has red, blue and green counters only. P(green) = ' + n(g / 100) + ' and P(red) is twice P(blue). Find P(red).', a: n((2 * b) / 100), w: ['P(red) + P(blue) = 1 − ' + n(g / 100) + ' = ' + n((100 - g) / 100), '3 × P(blue) = ' + n((100 - g) / 100) + ', so P(blue) = ' + n(b / 100), 'P(red) = 2 × ' + n(b / 100) + ' = ' + n((2 * b) / 100)] },
      ] };
    },
  });

  topic('7.06.03', {
    title: 'Relative frequency',
    notes: [
      '**Relative frequency** = number of times it happened ÷ number of trials.',
      'It is an **estimate** of the probability. **More trials** usually give a better estimate.',
      '**Expected number** = probability × number of trials.',
      'If results are very different from what you expect, the dice or spinner may be **biased**.',
    ],
    example: { q: 'A drawing pin is dropped 50 times. It lands point up 18 times. Estimate how many times it will land point up in 200 drops.', steps: ['Relative frequency = {18|50} = 0.36', 'Expected = 0.36 × 200 = 72'], a: 'About 72 times' },
    tips: ['Expected numbers are estimates: you will not always get exactly that many.', 'Use the results with the **most trials** for the best estimate.'],
    support: (r) => {
      const n1 = r.pick([20, 25, 50]), u = r.int(3, n1 - 3), N = 6 * r.int(5, 20), face = r.int(1, 6);
      return { calc: false, parts: [
        { q: 'A coin is spun ' + n1 + ' times and lands on heads ' + u + ' times. Find the relative frequency of heads as a decimal.', a: dec(u, n1), w: ['{' + u + '|' + n1 + '} = ' + dec(u, n1)] },
        { q: 'A fair dice is rolled ' + N + ' times. How many times would you expect it to land on ' + face + '?', a: n(N / 6), w: ['P(' + face + ') = {1|6}', '{1|6} × ' + N + ' = ' + N / 6] },
      ] };
    },
    core: (r) => {
      const n1 = r.pick([20, 25, 50]), u = r.int(4, n1 - 4), k = r.pick([2, 4, 10]), M = n1 * k;
      const a = r.name(); let b; do { b = r.name(); } while (b === a);
      const n2 = r.pick([5, 10]), u2 = r.int(1, n2 - 1);
      return { q: a + ' drops a drawing pin ' + n1 + ' times. It lands point up ' + u + ' times.', calc: false, parts: [
        { q: 'Find the relative frequency of it landing point up.', a: fr(u, n1) + ' = ' + dec(u, n1), w: ['{' + u + '|' + n1 + '} = ' + dec(u, n1)] },
        { q: 'Estimate how many times it lands point up in ' + M + ' drops.', a: n(u * k), w: [dec(u, n1) + ' × ' + M + ' = ' + u * k] },
        { q: b + ' drops the same pin ' + n2 + ' times: point up ' + u2 + (u2 === 1 ? ' time' : ' times') + '. Whose estimate is better? Why?', a: a + '’s, because ' + a + ' did more trials (' + n1 + ' > ' + n2 + ')' },
      ] };
    },
    extend: (r) => {
      const N = r.pick([60, 90, 120]), e = N / 6, s = e + r.int(Math.ceil(0.7 * e), e);
      return { q: 'A dice is rolled ' + N + ' times. It lands on 6 a total of ' + s + ' times.', calc: false, parts: [
        { q: 'Find the relative frequency of a 6. Give your answer as a fraction in its simplest form.', a: fr(s, N), w: ['{' + s + '|' + N + '} = ' + fr(s, N)] },
        { q: 'How many 6s would you expect from a fair dice in ' + N + ' rolls?', a: n(e), w: ['{1|6} × ' + N + ' = ' + e] },
        { q: 'Do you think the dice is biased? Give a reason.', a: 'Yes, probably: ' + s + ' sixes is far more than the ' + e + ' expected, and ' + N + ' is a lot of trials (more rolls would make this even more certain)' },
      ] };
    },
  });

  topic('7.06.04', {
    title: 'Sample space diagrams',
    notes: [
      'A **sample space diagram** lists every outcome of two events in a grid (two dice: 6 × 6 = 36 outcomes).',
      'If all cells are **equally likely**: P(event) = number of cells you want ÷ total number of cells.',
      '(1, 2) and (2, 1) are **different** outcomes.',
    ],
    example: { q: 'Two spinners, each numbered 1 to 4, are spun and the scores multiplied. Find P(even product).', diagram: { h: 23, draw: (d) => grid(d, { c: 4.5, x0: 2, corner: '×', rows: [1, 2, 3, 4], cols: [1, 2, 3, 4], cell: (i, j) => (i + 1) * (j + 1), shade: (i, j) => ((i + 1) * (j + 1)) % 2 === 0 }) }, steps: ['4 × 4 grid: 16 outcomes', 'Shade the even products: 12 of them', 'P(even) = {12|16} = {3|4}'], a: '{3|4}' },
    tips: ['Shade or circle the cells you want so you do not miss any.', 'Simplify the fraction at the end.'],
    support: (r) => {
      const k = r.int(3, 5), ev = Math.floor(k / 2), j = r.int(1, k - 1);
      return { q: 'A coin is flipped and a spinner numbered 1 to ' + k + ' is spun.', calc: false, parts: [
        { q: 'List all the possible outcomes, e.g. H1.', a: ['H', 'T'].map((c) => [...Array(k).keys()].map((i) => c + (i + 1)).join(', ')).join(', '), w: ['2 × ' + k + ' = ' + 2 * k + ' outcomes'] },
        { q: 'Find P(heads and an even number).', a: '{' + ev + '|' + 2 * k + '}' + (F.gcd(ev, 2 * k) > 1 ? ' = ' + fr(ev, 2 * k) : ''), w: [[...Array(ev).keys()].map((i) => 'H' + 2 * (i + 1)).join(', ') + ': ' + ev + ' out of ' + 2 * k] },
        { q: 'Find P(tails and a number greater than ' + j + ').', a: '{' + (k - j) + '|' + 2 * k + '}' + (F.gcd(k - j, 2 * k) > 1 ? ' = ' + fr(k - j, 2 * k) : ''), w: [(k - j) + ' out of ' + 2 * k] },
      ] };
    },
    core: (r) => {
      const p = r.int(3, 6), q = r.int(3, 6), all = [];
      for (let i = 1; i <= q; i++) for (let j = 1; j <= p; j++) all.push(i + j);
      const N = p * q, t = r.pick(all), s = r.int(4, p + q - 1);
      const ct = all.filter((v) => v === t).length, cs = all.filter((v) => v > s).length;
      const show = (a, b) => '{' + a + '|' + b + '}' + (F.gcd(a, b) > 1 ? ' = ' + fr(a, b) : '');
      return { q: 'Spinner A is numbered 1 to ' + p + '. Spinner B is numbered 1 to ' + q + '. Both are spun and the scores are added.', diagram: { w: 7 * 5 + 2, h: 36, draw: (d) => grid(d, { c: 5, x0: 1, y0: 0.5, corner: '+', rows: [...Array(q).keys()].map((i) => i + 1), cols: [...Array(p).keys()].map((i) => i + 1), cell: (i, j) => (i === 0 || j === 0 ? i + j + 2 : '') }) }, calc: false, parts: [
        { q: 'Complete the sample space diagram.', a: [...Array(q).keys()].map((i) => 'Row ' + (i + 1) + ': ' + [...Array(p).keys()].map((j) => i + j + 2).join(', ')).join(';  '), w: ['Each cell = row number + column number'] },
        { q: 'Find the probability of\n(i) a total of ' + t + '    (ii) a total greater than ' + s + '.', a: '(i) ' + show(ct, N) + '   (ii) ' + show(cs, N), w: ['(i) Count the ' + t + 's: ' + ct + ' out of ' + N, '(ii) Totals above ' + s + ': ' + cs + ' out of ' + N] },
      ] };
    },
    extend: (r) => {
      const p = r.int(3, 6), q = r.int(3, 6), all = [];
      for (let i = 1; i <= q; i++) for (let j = 1; j <= p; j++) all.push(i * j);
      const N = p * q, evn = all.filter((v) => v % 2 === 0).length, odd = N - evn, k = r.pick([6, 8, 10, 12].filter((v) => v < p * q)), big = all.filter((v) => v > k).length;
      const a = r.name(); let b; do { b = r.name(); } while (b === a);
      const show = (x, y) => '{' + x + '|' + y + '}' + (F.gcd(x, y) > 1 ? ' = ' + fr(x, y) : '');
      return { q: 'Two spinners, numbered 1 to ' + p + ' and 1 to ' + q + ', are spun and the scores are multiplied.', diagram: { w: 7 * 5 + 2, h: 36, draw: (d) => grid(d, { c: 5, x0: 1, y0: 0.5, corner: '×', rows: [...Array(q).keys()].map((i) => i + 1), cols: [...Array(p).keys()].map((i) => i + 1) }) }, calc: false, parts: [
        { q: 'Find P(the product is greater than ' + k + ').', a: show(big, N), w: ['Fill in the grid: ' + N + ' outcomes', 'Products greater than ' + k + ': ' + big] },
        { q: a + ' wins if the product is odd; ' + b + ' wins if it is even. Is the game fair? Explain.', a: 'No: P(even) = ' + show(evn, N) + ' but P(odd) = ' + show(odd, N) + ', so ' + b + ' is more likely to win', w: ['Even products: ' + evn + ',  odd products: ' + odd] },
      ] };
    },
  });

  const bag = (r) => { const R = r.int(2, 6), B = r.int(2, 5); return { R, B, T: R + B }; };
  const f = (a, b) => '{' + a + '|' + b + '}';

  topic('7.06.05', {
    title: 'Tree diagrams',
    notes: [
      'A tree diagram shows two events, one after the other. The branches from each point add up to 1.',
      '**Multiply along** the branches for a pair of outcomes. **Add** the results for different pairs.',
      'Without replacement the second branches change: there is one fewer counter in the bag.',
    ],
    example: { q: 'Bag: 2 red, 1 blue. Take a ball, put it back, take another. Find P(one of each colour).', diagram: { h: 30, draw: (d) => tree(d, [f(2, 3), f(1, 3)], [[f(2, 3), f(1, 3)], [f(2, 3), f(1, 3)]], { w: 52, h: 30, t2: 0.3, off2: 2.9, off2lo: 3.3 }) }, steps: ['P(R, B) = {2|3} × {1|3} = {2|9}', 'P(B, R) = {2|9}, so add: {2|9} + {2|9} = {4|9}'], a: '{4|9}' },
    tips: ['Multiply **along** the branches and add **between** outcomes. Check: the four end results add up to 1.'],
    support: (r) => {
      const R = r.int(2, 4), B = r.int(2, 3), T = R + B; // 4 to 7 counters: never the same bag as Core (8 to 11)
      return { q: 'A bag holds ' + R + ' red (R) and ' + B + ' blue (B) counters. A counter is taken, put back, then a second is taken.', diagram: { w: 58, h: 38, draw: (d) => tree(d, [f(R, T), '☐'], [['☐', '☐'], ['☐', '☐']]) }, calc: false, parts: [
        { q: 'Complete the tree diagram.', a: 'First B: ' + f(B, T) + '; second branches each R ' + f(R, T) + ', B ' + f(B, T), w: ['Put back, so the second pick is the same as the first'] },
        { q: 'Find P(both counters are red).', a: f(R * R, T * T) + (F.gcd(R * R, T * T) > 1 ? ' = ' + fr(R * R, T * T) : ''), w: [f(R, T) + ' × ' + f(R, T) + ' = ' + f(R * R, T * T)] },
      ] };
    },
    core: (r) => {
      const R = r.int(3, 6), B = r.int(Math.max(3, 8 - R), 5), T = R + B, rb = R * B, bb = B * B, TT = T * T;
      return { q: 'A bag holds ' + R + ' red (R) and ' + B + ' blue (B) counters. A counter is taken, put back, then a second is taken.', diagram: { w: 58, h: 38, draw: (d) => tree(d, [f(R, T), f(B, T)], [[f(R, T), f(B, T)], [f(R, T), f(B, T)]]) }, calc: false, parts: [
        { q: 'Find P(both blue).', a: f(bb, TT) + (F.gcd(bb, TT) > 1 ? ' = ' + fr(bb, TT) : ''), w: [f(B, T) + ' × ' + f(B, T) + ' = ' + f(bb, TT)] },
        { q: 'Find P(one of each colour).', a: f(2 * rb, TT) + (F.gcd(2 * rb, TT) > 1 ? ' = ' + fr(2 * rb, TT) : ''), w: ['P(R, B) = ' + f(R, T) + ' × ' + f(B, T) + ' = ' + f(rb, TT), 'P(B, R) = ' + f(B, T) + ' × ' + f(R, T) + ' = ' + f(rb, TT), 'Add: ' + f(2 * rb, TT)] },
      ] };
    },
    extend: (r) => {
      const { R, B, T } = bag(r), U = T - 1, rr = R * (R - 1), TT = T * U;
      return { q: 'A bag holds ' + R + ' red (R) and ' + B + ' blue (B) counters. Two are taken **without** replacement.', diagram: { w: 58, h: 38, draw: (d) => tree(d, [f(R, T), f(B, T)], [['☐', '☐'], ['☐', '☐']]) }, calc: false, parts: [
        { q: 'Complete the second branches.', a: 'After R: R ' + f(R - 1, U) + ', B ' + f(B, U) + ';  after B: R ' + f(R, U) + ', B ' + f(B - 1, U), w: ['One counter has gone, so there are ' + U + ' left'] },
        { q: 'Find (i) P(both red)   (ii) P(at least one blue).', a: '(i) ' + f(rr, TT) + (F.gcd(rr, TT) > 1 ? ' = ' + fr(rr, TT) : '') + '   (ii) ' + f(TT - rr, TT) + (F.gcd(TT - rr, TT) > 1 ? ' = ' + fr(TT - rr, TT) : ''), w: ['(i) ' + f(R, T) + ' × ' + f(R - 1, U) + ' = ' + f(rr, TT), '(ii) The only way to get no blue is R, R:  1 − ' + f(rr, TT) + ' = ' + f(TT - rr, TT)] },
      ] };
    },
  });
})();
