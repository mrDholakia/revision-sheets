/* Unstuck. Copyright (c) 2026 Mr Dholakia. All rights reserved. See LICENSE. */
/* Foundation paper, non-calculator: F13 to F18. */
(function () {
  const RS = window.RS, F = RS.fmt, M = F.MINUS, { axes, iso, RED, GREEN, SHADE } = RS.PK, PALE = [242, 245, 248], AX = [60, 68, 80], GRID = [196, 203, 212];
  const rad = (t) => t * Math.PI / 180, dir = (p, t, l) => [p[0] + l * Math.cos(rad(t)), p[1] - l * Math.sin(rad(t))];
  const money = (p) => '£' + (p / 100).toFixed(2), sum = (a) => a.reduce((s, v) => s + v, 0);
  /** keep making values until they pass the test */
  const until = (make, ok) => { for (let i = 0; i < 20000; i++) { const v = make(); if (ok(v)) return v; } throw new Error('no values found'); };
  const rect = (d, x, y, w, h, o = {}) => d.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], o);

  /* ---------- F13 probability ---------- */
  const PROB = ['6.05.04', '7.06.01'], SCALE = ['7.06.02', '6.05.02'], WORDS = ['6.05.01'];
  /** 6 out of 8 = 3/4 */
  const prob = (k, n) => `{${k}|${n}}` + (F.gcd(k, n) > 1 ? ' = ' + F.frac(k, n) : '');
  const EQUAL = 'Accept any equal fraction, decimal or percentage. Do not accept a ratio or “out of”.';

  RS.paperQ('F13', 'bag-add-counters', (r) => {
    const [c1, c2, c3] = r.shuffle(['red', 'blue', 'green', 'yellow', 'black', 'white']), thing = r.pick(['counters', 'beads', 'marbles']), one = thing.slice(0, -1);
    const [a, b, c] = until(() => [r.int(4, 7), r.int(3, 6), r.int(2, 4)], ([a, b, c]) => a > b && b > c && a + b + c <= 14), n = a + b + c, add = a + b - c;
    return { q: `A bag holds ${a} ${c1} ${thing}, ${b} ${c2} ${thing} and ${c} ${c3} ${thing}. One ${one} is picked at random.`, parts: [
      { t: WORDS, q: 'Which colour is least likely to be picked?', marks: 1, a: c3[0].toUpperCase() + c3.slice(1), w: [['B1', `There are fewest ${c3} ${thing}`]] },
      { t: PROB, q: `Write down the probability that the ${one} is ${c1}.`, marks: 1, a: prob(a, n), w: [['B1', `${a} ${c1} out of ${a} + ${b} + ${c} = ${n} ${thing}`]], note: EQUAL },
      { t: PROB, q: `Write down the probability that the ${one} is **not** ${c2}.`, marks: 1, a: prob(n - b, n), w: [['B1', `${n} ${M} ${b} = ${n - b} ${thing} are not ${c2}`]], note: EQUAL },
      { t: PROB, q: `Some more ${c3} ${thing} are put in the bag. Now the probability of picking ${c3} is {1|2}. How many ${c3} ${thing} were put in?`, marks: 2, a: add, w: [['M1', `Half are ${c3}, so there are ${a} + ${b} = ${a + b} ${c3} ${thing} now`], ['A1', `${a + b} ${M} ${c} = ${add}`]] },
    ] };
  });

  RS.paperQ('F13', 'spinner-words', (r) => {
    const { n, v } = until(() => { const n = r.pick([6, 8, 10]); return { n, v: Array.from({ length: n }, () => r.int(1, 5)) }; }, ({ n, v }) => {
      const k = [1, 2, 3, 4, 5].map((x) => v.filter((y) => y === x).length), ev = k[1] + k[3];
      return new Set(v).size >= 3 && new Set(v).size <= 4 && k.filter((x) => x === 1).length >= 1 && Math.max(...k) >= 2 && Math.max(...k) <= n / 2 && ev > 0 && ev < n && v.every((x, i) => x !== v[(i + 1) % n]);
    });
    const count = (f) => v.filter(f).length, set = [...new Set(v)].sort((a, b) => a - b), top = r.pick(set.filter((x) => count((y) => y === x) >= 2 && count((y) => y === x) * set.length !== n)), nt = count((y) => y === top), odd = r.chance(0.5), no = count((y) => (y % 2 === 1) === odd), once = set.find((x) => count((y) => y === x) === 1);
    const sure = r.chance(0.5), A = sure ? 'a number less than 6' : `a number more than ${r.int(5, 9)}`, B = `the number ${once}`, who = r.name();
    return { q: `A fair spinner has ${n} equal sections. The arrow is spun once.`, side: true, diagram: { w: 50, h: 48, draw(d) {
      const cx = 25, cy = 24, R = 21; d.circle(cx, cy, R, { w: 0.45, fill: PALE });
      v.forEach((x, i) => { d.line(cx, cy, ...dir([cx, cy], 90 - i * 360 / n, R)); const p = dir([cx, cy], 90 - (i + 0.5) * 360 / n, 15.5); d.text(String(x), p[0], p[1], { size: 11, bold: true }); });
      const t = dir([cx, cy], 90 - 180 / n, 10.5), q = dir([cx, cy], 270 - 180 / n, 5); d.line(...q, ...t, { w: 0.9 }); d.poly([t, dir(t, 245 - 180 / n, 3), dir(t, 295 - 180 / n, 3)], { fill: [30, 36, 46] }); d.circle(cx, cy, 1.2, { fill: [30, 36, 46] });
    } }, parts: [
      { t: PROB, q: `Write down the probability of spinning a ${top}.`, marks: 1, a: prob(nt, n), w: [['B1', `${nt} of the ${n} sections show ${top}`]], note: EQUAL },
      { t: PROB, q: `Write down the probability of spinning an ${odd ? 'odd' : 'even'} number.`, marks: 1, a: prob(no, n), w: [['B1', `${no} of the ${n} sections are ${odd ? 'odd' : 'even'}`]], note: EQUAL },
      { t: WORDS, q: `Choose one word to describe the chance of each event.\n**impossible**,  **unlikely**,  **likely**,  **certain**\nEvent 1: spinning ${A}\nEvent 2: spinning ${B}`, marks: 2, space: 0, lines: ['Event 1', 'Event 2'], a: `Event 1: ${sure ? 'certain' : 'impossible'}.  Event 2: unlikely.`, w: [['B1', `Event 1: ${sure ? 'certain (every section is less than 6)' : 'impossible (no section is that big)'}`], ['B1', `Event 2: unlikely (only 1 section out of ${n})`]] },
      { t: ['6.05.03', '7.06.01'], q: `${who} says, “There are ${set.length} different numbers, so the probability of each one is {1|${set.length}}.” Explain why ${who} is wrong.`, marks: 1, space: 14, line: false, a: `Some numbers are on more sections than others. For example, there ${nt === 1 ? 'is' : 'are'} ${nt} sections with ${top} but only 1 with ${once}.`, w: [['B1', 'Says that the numbers do not all have the same number of sections']] },
    ] };
  });

  RS.paperQ('F13', 'dice-scale-arrows', (r) => {
    const low = r.int(2, 5);
    const E = { 0: r.pick(['a 7', 'a 0', 'a number greater than 6']), 1: `a ${low}`, 2: r.pick(['a number less than 3', 'a number greater than 4', 'a 1 or a 6']), 3: r.pick(['an even number', 'an odd number', 'a number less than 4']), 4: r.pick(['a number greater than 2', 'a number less than 5']), 5: r.pick(['a number greater than 1', 'a number less than 6']), 6: r.pick(['a number less than 7', 'a number greater than 0']) };
    const ends = r.pick([0, 6]), mid = r.pick([1, 3]), third = r.pick([2, 4, 5]), pos = until(() => r.shuffle([0, 1, 2, 3, 4, 5, 6]).slice(0, 5), (p) => [ends, mid, third].every((x) => p.includes(x))).sort((a, b) => a - b), L = (k) => 'ABCDE'[pos.indexOf(k)];
    const rolls = r.pick([30, 60, 120]), num = r.int(1, 6), late = r.not(1, 9, [5]), ev = r.pick(['a bus is late', 'it rains tomorrow', 'a train is full', 'a team wins its next match']), not = { 'a bus is late': 'the bus is **not** late', 'it rains tomorrow': 'it does **not** rain tomorrow', 'a train is full': 'the train is **not** full', 'a team wins its next match': 'the team does **not** win its next match' }[ev];
    const how = { 0: 'impossible, so 0', 6: 'certain, so 1' }, item = (k) => ({ t: SCALE, q: `Rolling ${E[k]}.`, marks: 1, a: L(k), w: [['B1', how[k] ? 'This is ' + how[k] : 'Probability ' + prob(k, 6)]] });
    return { q: 'A fair six-sided dice is rolled once. The arrows on the scale show some probabilities. Write the letter of the arrow for each event in parts (a), (b) and (c).', diagram: { w: 134, h: 25, draw(d) {
      const X = (k) => 7 + k * 20; d.line(X(0), 15, X(6), 15, { w: 0.5 }); for (let k = 0; k <= 6; k++) d.line(X(k), 13.4, X(k), 16.6, { w: k % 3 ? 0.3 : 0.5 });
      d.text('0', X(0), 20.5); d.text('{1|2}', X(3), 21.4); d.text('1', X(6), 20.5);
      pos.forEach((k, i) => { d.line(X(k), 6, X(k), 12.4, { w: 0.45 }); d.poly([[X(k) - 1.2, 10.2], [X(k), 12.6], [X(k) + 1.2, 10.2]], { open: true, w: 0.45 }); d.text('ABCDE'[i], X(k), 3, { bold: true, size: 10 }); });
    } }, parts: [
      ...r.shuffle([ends, mid, third]).map(item),
      { own: true, t: ['6.05.05', '7.06.03'], q: `A fair six-sided dice is rolled ${rolls} times. About how many times would you expect to roll a ${num}?`, marks: 1, a: `About ${rolls / 6}`, w: [['B1', `${rolls} ÷ 6 = ${rolls / 6}`]] },
      { own: true, t: ['7.06.02', '7.06.01'], q: `The probability that ${ev} is ${F.n(late / 10)}. Write down the probability that ${not}.`, marks: 1, a: F.n((10 - late) / 10), w: [['B1', `1 ${M} ${F.n(late / 10)} = ${F.n((10 - late) / 10)}`]] },
    ] };
  });

  /* ---------- F14 straight-line graphs ---------- */
  const TABLE = ['7.10.05'], PLOT = ['7.10.04', '6.12.02'], FLAT = ['7.10.03', '6.12.01'];
  /** a table with x in the top row; null leaves a gap */
  const table = (xs, ys) => { const c = 13; return { w: c * (xs.length + 1), h: 16, draw(d) { [xs, ys].forEach((row, j) => { rect(d, 0, 8 * j, c, 8, { fill: SHADE }); d.text('xy'[j], c / 2, 8 * j + 4, { size: 10, bold: true }); row.forEach((v, i) => { const x = c * (i + 1); rect(d, x, 8 * j, c, 8); if (v != null) d.text(F.n(v), x + c / 2, 8 * j + 4, { size: 10 }); }); }); } }; };
  const dot = (d, x, y) => d.circle(x, y, 0.9, { fill: RED, color: RED });
  /** a number on an axis printed again on top of a line that would hide it */
  const again = (d, v, x, y) => { rect(d, x - 1.7, y - 1.3, 3.4, 2.6, { fill: [255, 255, 255], color: [255, 255, 255], w: 0.1 }); d.text(F.n(v), x, y, { size: 6.5, color: AX }); };

  RS.paperQ('F14', 'table-draw-cross', (r) => {
    const kind = r.pick(['up', 'up', 'steep', 'down']), c = kind === 'up' ? r.int(1, 4) : kind === 'steep' ? r.int(1, 2) : r.int(6, 9), m = kind === 'steep' ? 2 : kind === 'up' ? 1 : -1;
    const xs = kind === 'steep' ? [0, 1, 2, 3, 4] : [0, 1, 2, 3, 4, 5], ys = xs.map((x) => m * x + c), eq = m === -1 ? `y = ${c} ${M} x` : `y = ${m === 2 ? '2x' : 'x'} + ${c}`, n = xs.length;
    const show = r.pick([[0, 2], [1, 3], [0, 3]]), e = r.pick(xs.filter((x) => !show.includes(x))), px = r.pick(xs.filter((x) => x > 0 && x < n - 1)), k = m * px + c;
    const g = (plot, s = 5.6) => axes({ x: [0, 6], y: [0, 10], s: 9, sy: s, plot }), G = (d, X, Y) => { d.line(X(0), Y(ys[0]), X(xs[n - 1]), Y(ys[n - 1]), { color: RED, w: 0.6 }); xs.forEach((x, i) => dot(d, X(x), Y(ys[i]))); };
    const work = (x) => (m === -1 ? `${c} ${M} ${x}` : m === 2 ? `2 × ${x} + ${c}` : `${x} + ${c}`);
    return { parts: [
      { t: TABLE, q: `Complete the table of values for ${eq}.`, marks: 2, space: 0, diagram: table(xs, ys.map((y, i) => (show.includes(i) ? y : null))), a: `y values in order: ${ys.join(', ')}`, w: [['B2', 'All the missing values are correct'], ['', `For example, when x = ${e}, y = ${work(e)} = ${m * e + c}`], ['', 'Give B1 if at least two of them are correct']] },
      { t: PLOT, needs: [0], q: `Plot the points from your table. Join them to draw the graph of ${eq}.`, marks: 2, space: 0, line: false, diagram: g(), a: `A ruled straight line from (0, ${ys[0]}) to (${xs[n - 1]}, ${ys[n - 1]})`, w: [['B1', 'At least four points plotted correctly (follow through from the table)'], ['B1', 'A ruled straight line through all the points']], ad: g(G, 5) },
      { t: FLAT, needs: [1], q: `On the same grid, draw the line y = ${k}.`, marks: 1, space: 0, line: false, a: `A horizontal line through ${k} on the y-axis`, ad: g((d, X, Y) => { G(d, X, Y); d.line(X(0), Y(k), X(6), Y(k), { color: GREEN, w: 0.6 }); }, 5) },
      { t: ['7.10.04'], needs: [1, 2], q: 'Write down the coordinates of the point where your two lines cross.', marks: 1, a: `(${px}, ${k})`, w: [['B1', 'Read from the graph (follow through from the pupil’s lines)']] },
    ] };
  });

  RS.paperQ('F14', 'four-lines-rectangle', (r) => {
    const { a, b, c, e } = until(() => ({ a: r.nz(-3, 3), b: r.nz(-3, 3), c: r.nz(-4, 4), e: r.nz(-4, 4) }), ({ a, b, c, e }) => a !== b && c !== e && a !== e && c !== b && Math.abs(c - a) >= 3 && Math.abs(e - b) >= 2 && Math.abs(c - a) !== Math.abs(e - b)), W = Math.abs(c - a), H = Math.abs(e - b);
    const base = (d, X, Y) => {
      d.line(X(a), Y(-5), X(a), Y(5), { w: 0.6 }); d.line(X(-5), Y(b), X(5), Y(b), { w: 0.6 }); again(d, a, X(a), Y(0) + 2.4); again(d, b, X(0) - 2.4, Y(b) + 0.2);
      d.text('P', X(a) + (a < 0 ? -2.6 : 2.6), Y(4.5), { bold: true, size: 10 }); d.text('Q', X(4.5), Y(b) + (b < 0 ? 2.8 : -2.8), { bold: true, size: 10 });
    };
    const g = (plot, s) => axes({ x: [-5, 5], y: [-5, 5], s, plot }), mine = (d, X, Y) => { base(d, X, Y); d.line(X(c), Y(-5), X(c), Y(5), { color: RED, w: 0.6 }); d.line(X(-5), Y(e), X(5), Y(e), { color: RED, w: 0.6 }); };
    return { q: 'Lines P and Q are drawn on the grid.', side: true, diagram: g(base, 7), parts: [
      { t: FLAT, q: 'Write down the equation of line P.', marks: 1, a: `x = ${F.n(a)}`, w: [['B1', `Every point on P has x-coordinate ${F.n(a)}`]] },
      { t: FLAT, q: 'Write down the equation of line Q.', marks: 1, a: `y = ${F.n(b)}`, w: [['B1', `Every point on Q has y-coordinate ${F.n(b)}`]] },
      { t: FLAT, q: `On the grid, draw the line x = ${F.n(c)} and the line y = ${F.n(e)}.`, marks: 2, space: 0, line: false, a: `A vertical line through ${F.n(c)} on the x-axis and a horizontal line through ${F.n(e)} on the y-axis`, w: [['B1', `x = ${F.n(c)} is correct`], ['B1', `y = ${F.n(e)} is correct`]], note: 'Give 1 mark if the two lines are the wrong way round.', ad: g(mine, 6) },
      { t: ['7.10.06'], needs: [2], q: 'The four lines make a rectangle. Work out its area in square units.', marks: 2, a: `${W * H} square units`, w: [['M1', `The sides are ${W} and ${H} units long`], ['A1', `${W} × ${H} = ${W * H}`]] },
    ] };
  });

  RS.paperQ('F14', 'read-choose-check', (r) => {
    const [m, c] = r.pick([[1, 1], [1, 2], [1, 3], [1, 4], [2, 0], [2, 1], [2, 2]]), eq = (m, c) => 'y = ' + F.expr([[m, 'x'], [c, '']]), xe = Math.min(6, (10 - c) / m), f = (x) => m * x + c;
    const wrong = m === 1 ? [`x + y = ${c}`, `y = ${c}`, eq(c === 1 ? 2 : c, 0)] : c === 0 ? ['y = x + 2', 'x = 2', 'x + y = 2'] : [c === 2 ? 'y = x + 2' : 'y = x + 1', `y = ${c}`, c === 2 ? 'y = 2x' : 'y = x + 2'];
    const opts = r.shuffle([eq(m, c), ...wrong]), ltr = 'ABCD'[opts.indexOf(eq(m, c))], [p, q, v] = r.shuffle([1, 2, 3, 4].filter((x) => f(x) <= 9)).slice(0, 3), big = r.pick([10, 20]), on = r.chance(0.5), Yb = f(big) + (on ? 0 : r.pick([-1, 1, 10]));
    const g = (plot, s = 5.6) => axes({ x: [0, 6], y: [0, 10], s: 9, sy: s, plot }), line = (d, X, Y) => { d.line(X(0), Y(c), X(xe), Y(f(xe)), { w: 0.6 }); d.text('L', X(xe - 0.28), Y(Math.floor(f(xe - 0.5)) - 0.5), { bold: true, size: 10 }); };
    return { q: 'Line L is drawn on the grid.', side: true, diagram: g(line), parts: [
      { t: ['7.10.04'], q: `Line L goes through the point (${p}, k). Write down the value of k.`, marks: 1, a: `k = ${f(p)}`, w: [['B1', `Go up from ${p} on the x-axis to the line`]] },
      { t: ['7.10.04'], q: `Line L goes through the point (n, ${f(q)}). Write down the value of n.`, marks: 1, a: `n = ${q}`, w: [['B1', `Go across from ${f(q)} on the y-axis to the line`]] },
      { t: ['6.12.02'], q: `Which is the equation of line L? Write the letter.`, marks: 1, space: 0, diagram: { w: 76, h: 17, draw(d) { opts.forEach((o, i) => { const x = 1 + 38 * (i % 2), y = 0.5 + 8.5 * Math.floor(i / 2); rect(d, x, y, 36, 7.5, { fill: PALE, w: 0.3 }); d.text('ABCD'[i], x + 4, y + 3.8, { bold: true, size: 10 }); d.text(o, x + 20, y + 3.8, { size: 10 }); }); } }, a: `${ltr}  (${eq(m, c)})`, w: [['B1', `When x = 0, y = ${c} and when x = 1, y = ${m + c}`]] },
      { t: ['6.12.02'], q: `Line L is made longer. Does it go through the point (${big}, ${Yb})? Show how you know.`, marks: 1, space: 15, line: false, needs: [2], a: `${on ? 'Yes' : 'No'}. When x = ${big}, y = ${m === 2 ? `2 × ${big}` : big}${c ? ` + ${c}` : ''} = ${f(big)}${on ? '' : `, not ${Yb}`}.`, w: [['B1', `${on ? 'Yes' : 'No'}, with y = ${f(big)} worked out`]] },
      { t: FLAT, q: `On the grid, draw the line x = ${v}. Write down the coordinates of the point where it crosses line L.`, marks: 2, space: 0, lines: ['Coordinates'], a: `(${v}, ${f(v)})`, w: [['B1', `A vertical line through ${v} on the x-axis`], ['B1', `The lines cross at (${v}, ${f(v)})`]], ad: g((d, X, Y) => { line(d, X, Y); d.line(X(v), Y(0), X(v), Y(10), { color: RED, w: 0.6 }); dot(d, X(v), Y(f(v))); }, 5) },
    ] };
  });

  /* ---------- F15 angles ---------- */
  const ONLINE = ['5.13.06', '6.09.01'], POINT = ['5.13.07', '6.09.01'], TRI = ['5.13.06'], ISO = ['6.09.04', '7.11.01'];
  /** an arc from direction a0 to a1 (degrees, counter-clockwise) at p, with its label on the middle line */
  const ang = (d, p, a0, a1, text, R = 5) => {
    const half = (a1 - a0) / 2; d.arc(p[0], p[1], R, a0, a1); if (!text) return;
    const q = dir(p, a0 + half, Math.max(R + (text.length > 1 ? 4.2 : 2.8), half < 90 ? (text.length > 1 ? 4 : 2.2) / Math.sin(rad(half)) + 0.8 : 0)); d.text(text, q[0], q[1], { size: 9 });
  };
  const tick = (d, p, q) => { const x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2, l = Math.hypot(q[0] - p[0], q[1] - p[1]), u = -(q[1] - p[1]) / l * 1.5, v = (q[0] - p[0]) / l * 1.5; d.line(x - u, y - v, x + u, y + v, { w: 0.4 }); };
  const name = (d, t, p, t0, l = 3.4) => { const q = dir(p, t0, l); d.text(t, q[0], q[1], { size: 9, bold: true }); };
  /** a triangle on a level base with angles A (left) and B (right) */
  const triangle = (A, B, maxW, maxH) => { const ca = 1 / Math.tan(rad(A)), cb = 1 / Math.tan(rad(B)), h = Math.min(maxH, maxW / (ca + cb)); return { h, w: h * (ca + cb), top: h * ca }; };

  RS.paperQ('F15', 'measure-then-find', (r) => {
    const obt = r.chance(0.5), v = until(() => (obt ? r.int(107, 148) : r.int(33, 73)), (x) => x % 10 && x % 5), k = r.not(38, 142, [v, 180 - v, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95]), [p, q] = until(() => [r.int(65, 125), r.int(60, 125)], ([p, q]) => p !== q && p !== 90 && q !== 90 && 270 - p - q >= 55 && 270 - p - q <= 125 && Math.abs(180 - p - q) >= 6);
    const [A, B] = until(() => [r.int(42, 74), r.int(38, 74)], ([A, B]) => A !== B && 180 - A - B >= 44 && 180 - A - B <= 90 && ![A, B].includes(180 - A - B)), y = 270 - p - q, z = 180 - A - B;
    return { cols: 2, parts: [
      { t: ['5.13.03', '5.13.02'], q: 'This angle is drawn accurately. Measure angle ABC. Then write what type of angle it is.', marks: 2, space: 0, lines: ['Size', 'Type'], diagram: (() => { const x = obt ? 6 - 36 * Math.cos(rad(v)) : 6, h = 36 * Math.sin(rad(v)), P = [x, h + 5]; return { w: x + 42, h: h + 11, draw(d) { const T = dir(P, v, 36); d.line(...P, ...T, { w: 0.45 }); d.line(...P, x + 36, P[1], { w: 0.45 }); d.arc(...P, 6, 0, v); name(d, 'A', T, v, 3); name(d, 'B', P, 250); name(d, 'C', [x + 36, P[1]], 0, 3); } }; })(),
        a: `${v}°, ${obt ? 'obtuse' : 'acute'}`, w: [['B1', `${v}° (accept ${v - 2}° to ${v + 2}°)`], ['B1', obt ? 'Obtuse (between 90° and 180°)' : 'Acute (less than 90°)']] },
      { t: ONLINE, q: 'The diagram shows a straight line. Work out the size of angle x.', marks: 1, space: 0, unit: '°', diagram: { w: 64, h: 31, draw(d) { const P = [32, 27]; d.line(2, 27, 62, 27, { w: 0.45 }); d.line(...P, ...dir(P, 180 - k, 25), { w: 0.45 }); ang(d, P, 180 - k, 180, k + '°'); ang(d, P, 0, 180 - k, 'x', 6.5); } }, a: `x = ${180 - k}°`, w: [['B1', `180 ${M} ${k} = ${180 - k}`]] },
      { t: POINT, q: 'Work out the size of angle y.', marks: 2, space: 24, unit: '°', diagram: { w: 60, h: 46, draw(d) { const P = [30, 23], L = 21; let t = 0; for (const [g, s] of [[90, ''], [p, p + '°'], [y, 'y'], [q, q + '°']]) { d.line(...P, ...dir(P, t, L), { w: 0.45 }); if (g === 90 && !s) d.rightAngle(...P, 0, 90, 3.5); else ang(d, P, t, t + g, s, s === 'y' ? 6 : 5); t += g; } } }, a: `y = ${y}°`, w: [['M1', `360 ${M} 90 ${M} ${p} ${M} ${q}`], ['A1', `y = ${y}°`]] },
      { t: TRI, q: 'Work out the size of angle z.', marks: 2, space: 24, unit: '°', diagram: { w: 60, h: 46, draw(d) { const s = triangle(A, B, 54, 36), x = 30 - s.w / 2, P = [x, 41], Q = [x + s.w, 41], T = [x + s.top, 41 - s.h]; d.poly([P, Q, T], { w: 0.45 }); ang(d, P, 0, A, A + '°'); ang(d, Q, 180 - B, 180, B + '°'); ang(d, T, 180 + A, 360 - B, 'z'); } }, a: `z = ${z}°`, w: [['M1', `180 ${M} ${A} ${M} ${B}`], ['A1', `z = ${z}°`]] },
    ] };
  });

  RS.paperQ('F15', 'isosceles-on-a-line', (r) => {
    const b = r.not(50, 74, [60]), a = 180 - 2 * b, k = 3 * until(() => r.int(12, 28), (x) => x !== 15 && 60 - x !== a && 60 - x !== b && 3 * x !== b && 3 * x !== a), y = (180 - k) / 3, last = r.chance(0.5);
    const half = Math.min(38 / Math.tan(rad(b)), 21.5), base = 9 + half * Math.tan(rad(b)), B = [8, base], C = [8 + 2 * half, base], A = [8 + half, 9], D = [C[0] + 18, base];
    return { q: 'ABC is a triangle. AB = AC. BCD is a straight line.', side: true, diagram: { w: Math.max(D[0] + 6, 60), h: base + 6, draw(d) {
      d.poly([A, B, C], { w: 0.45 }); d.line(...C, ...D, { w: 0.45 }); tick(d, A, B); tick(d, A, C); ang(d, B, 0, b, b + '°'); name(d, 'A', A, 90); name(d, 'B', B, 225); name(d, 'C', C, 270); name(d, 'D', D, 0, 3);
    } }, parts: [
      { t: ISO, q: 'Write down the name of this type of triangle.', marks: 1, a: 'Isosceles', w: [['B1', 'Two sides are equal']], note: 'Spelling does not matter if the word is clear.' },
      { t: ISO, q: 'Write down the size of angle ACB.', marks: 1, unit: '°', a: `${b}°`, w: [['B1', 'The two base angles of an isosceles triangle are equal']] },
      { t: TRI, needs: [1], q: 'Work out the size of angle BAC.', marks: 2, unit: '°', a: `${a}°`, w: [['M1', `180 ${M} ${b} ${M} ${b}`], ['A1', `${a}°`]] },
      { t: ONLINE, needs: [1], q: 'Work out the size of angle ACD.', marks: 1, unit: '°', a: `${180 - b}°`, w: [['B1', `180 ${M} ${b} = ${180 - b} (angles on a straight line)`]] },
      { own: true, t: ONLINE, q: 'Four angles are on a straight line. Three of them are the same size, y. Work out the size of y.', marks: 2, space: 24, unit: '°', diagram: { w: 64, h: 33, draw(d) { const P = [32, 29]; d.line(2, 29, 62, 29, { w: 0.45 }); let t = 0; for (let i = 0; i < 4; i++) { const known = i === (last ? 0 : 3), s = known ? k : y; ang(d, P, t, t + s, known ? k + '°' : 'y', 9); t += s; if (t < 179) d.line(...P, ...dir(P, t, 26), { w: 0.45 }); } } }, a: `y = ${y}°`, w: [['M1', `180 ${M} ${k} = ${180 - k}`], ['A1', `${180 - k} ÷ 3 = ${y}`]] },
    ] };
  });

  RS.paperQ('F15', 'cross-and-impossible', (r) => {
    const g = until(() => r.int(38, 142), (x) => x < 72 || x > 108), top = 2 * r.not(18, 40, [30]), y = (180 - top) / 2, who = r.name(), o1 = r.int(92, 118), o2 = r.not(92, 118, [o1]);
    const { a, b, c } = until(() => ({ a: r.int(70, 88), b: r.int(95, 118), c: r.int(68, 86) }), ({ a, b, c }) => a !== c && a + c >= 156 && new Set([a, b, c, 360 - a - b - c]).size === 4 && 360 - a - b - c >= 98 && 360 - a - b - c !== b && 360 - a - b - c <= 125), x = 360 - a - b - c, up = r.chance(0.5), kn = up ? g : 180 - g;
    return { cols: 2, parts: [
      { t: POINT, q: 'Two straight lines cross. Write down the sizes of angles p and q.', marks: 2, space: 0, lines: ['p', 'q'], diagram: { w: 62, h: 44, draw(d) {
        const P = [31, 22], t = g > 90 ? 180 - (180 - g) / 2 : g / 2, u = t - g; // the lines point along t and u, g degrees apart
        d.line(...dir(P, t, 28), ...dir(P, t + 180, 28), { w: 0.45 }); d.line(...dir(P, u, 28), ...dir(P, u + 180, 28), { w: 0.45 });
        const put = (a0, sz, s, R) => ang(d, P, a0, a0 + sz, s, R); if (up) { put(u, g, g + '°', 5); put(u + 180, g, 'p', 5); put(t, 180 - g, 'q', 6.5); } else { put(t, 180 - g, 180 - g + '°', 5); put(t + 180, 180 - g, 'p', 5); put(u, g, 'q', 6.5); }
      } }, a: `p = ${kn}°, q = ${180 - kn}°`, w: [['B1', `p = ${kn}° (vertically opposite angles are equal)`], ['B1', `q = 180° ${M} ${kn}° = ${180 - kn}° (angles on a straight line)`]] },
      { t: ISO, q: 'The two angles marked y are equal. Work out the size of y.', marks: 2, space: 24, unit: '°', diagram: { w: 60, h: 44, draw(d) { const s = triangle(y, y, 52, 36), l = 30 - s.w / 2, P = [l, 41], Q = [l + s.w, 41], T = [30, 41 - s.h]; d.poly([P, Q, T], { w: 0.45 }); ang(d, P, 0, y, 'y'); ang(d, Q, 180 - y, 180, 'y'); ang(d, T, 180 + y, 360 - y, top + '°', 5); } }, a: `y = ${y}°`, w: [['M1', `180 ${M} ${top} = ${180 - top}`], ['A1', `${180 - top} ÷ 2 = ${y}`]] },
      { t: ONLINE.slice(0, 1), q: 'Work out the size of angle x.', marks: 2, space: 24, unit: '°', diagram: { w: 66, h: 40, draw(d) {
        // corners P, Q, R, S with angles a, b, x, c; PQ is level and PS is as long as it can be with room for every label
        const P = [12, 36], Q = [50, 36], dq = 180 - b, ds = a + 180 + c, u = dir([0, 0], ds, 1), v = dir([0, 0], dq, 1), den = u[0] * v[1] - u[1] * v[0];
        const fit = Array.from({ length: 25 }, (_, i) => { const S = dir(P, a, 14 + i), k = ((Q[0] - S[0]) * v[1] - (Q[1] - S[1]) * v[0]) / den; return { S, R: [S[0] + k * u[0], S[1] + k * u[1]] }; }).filter(({ S, R }) => Math.min(S[1], R[1]) >= 3);
        const { S, R } = fit[fit.length - 1];
        d.poly([P, Q, R, S], { w: 0.45 }); ang(d, P, 0, a, a + '°'); ang(d, Q, dq, 180, b + '°', 4.5); ang(d, S, a + 180, ds, c + '°'); ang(d, R, ds - 180, dq + 180, 'x', 4.5);
      } }, a: `x = ${x}°`, w: [['M1', `360 ${M} ${a} ${M} ${b} ${M} ${c}`], ['A1', `x = ${x}°`]] },
      { t: ['5.13.06', '6.09.04'], q: `${who} says, “I can draw a triangle with angles of ${o1}° and ${o2}°.” Explain why ${who} is wrong.`, marks: 1, space: 34, line: false, a: `${o1}° + ${o2}° = ${o1 + o2}°. This is more than 180°, but all three angles of a triangle add up to 180°.`, w: [['B1', 'Says that the two angles already add up to more than 180°']], note: 'Accept: a triangle cannot have two obtuse angles.' },
    ] };
  });

  /* ---------- F16 area, missing sides and nets ---------- */
  const RECT = ['5.09.04', '7.07.01'], MISS = ['5.09.05', '6.11.02'], COMP = ['5.09.06', '7.07.03'];
  const cells = (d, list, x, y, s, o) => list.forEach(([c, r]) => rect(d, x + c * s, y + r * s, s, s, o));
  const GOOD = [[[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]], [[0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [0, 2]], [[0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [3, 2]], [[2, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]], [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [3, 2]], [[0, 0], [1, 0], [2, 0], [2, 1], [3, 1], [4, 1]]];
  const BAD = [[[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]], [[0, 0], [2, 0], [0, 1], [1, 1], [2, 1], [3, 1]], [[1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [3, 1]], [[0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [4, 1]], [[1, 0], [1, 1], [2, 1], [1, 2], [2, 2], [0, 1]]];

  RS.paperQ('F16', 'l-shape-and-cube-net', (r) => {
    const { W, H, t, u } = until(() => ({ W: r.int(9, 14), H: r.int(7, 11), t: r.int(3, 9), u: r.int(3, 7) }), ({ W, H, t, u }) => W - t >= 4 && H - u >= 3 && W > H && W - t !== H - u && t !== u && new Set([W, H, t, u]).size === 4), x = W - t, y = H - u, s = Math.min(46 / W, 38 / H), un = r.pick(['cm', 'm']);
    const nets = r.shuffle([[r.pick(GOOD), 1], ...r.shuffle(BAD).slice(0, 2).map((n) => [n, 0])]), ok = 'ABC'[nets.findIndex((n) => n[1])];
    return { q: `The diagram shows an L-shape. All the lengths are in ${un === 'cm' ? 'centimetres' : 'metres'}. All the corners are right angles.`, side: true, diagram: { w: 60, h: H * s + 12, draw(d) {
      const X = (v) => 6 + v * s, Y = (v) => 6 + (H - v) * s; d.poly([[X(0), Y(0)], [X(W), Y(0)], [X(W), Y(u)], [X(t), Y(u)], [X(t), Y(H)], [X(0), Y(H)]], { fill: PALE, w: 0.45 });
      d.text(String(W), X(W / 2), Y(0) + 3); d.text(String(H), X(0) - 3, Y(H / 2)); d.text(String(t), X(t / 2), Y(H) - 3); d.text(String(u), X(W) + 2.8, Y(u / 2)); d.text('x', X(t + x / 2), Y(u) - 2.6); d.text('y', X(t) + 2.6, Y(u + y / 2));
    } }, parts: [
      { t: MISS, q: 'Work out the missing lengths x and y.', marks: 2, space: 0, lines: ['x', 'y'], a: `x = ${x}, y = ${y}`, w: [['B1', `x = ${W} ${M} ${t} = ${x}`], ['B1', `y = ${H} ${M} ${u} = ${y}`]] },
      { t: COMP, needs: [0], q: 'Work out the perimeter of the L-shape.', marks: 2, space: 20, unit: un, a: `${2 * (W + H)} ${un}`, w: [['M1', `${W} + ${u} + ${x} + ${y} + ${t} + ${H}`], ['A1', `${2 * (W + H)} ${un}`]], note: 'Follow through from part (a).' },
      { t: COMP, needs: [0], q: 'Work out the area of the L-shape.', marks: 2, space: 26, unit: un + '^2', a: `${t * H + x * u} ${un}^2`, w: [['M1', `${t} × ${H} = ${t * H} and ${x} × ${u} = ${x * u}`], ['A1', `${t * H} + ${x * u} = ${t * H + x * u}`]], note: `The other way to split it is also correct: ${W} × ${u} + ${t} × ${y}. Follow through from part (a).` },
      { own: true, t: ['5.07.03'], q: 'Which one of these is the net of a cube? Write the letter.', marks: 1, space: 0, diagram: { w: 98, h: 18, draw(d) { nets.forEach(([n], i) => { d.text('ABC'[i], 2 + i * 34, 7, { bold: true, size: 10 }); cells(d, n, 6 + i * 34, 0.5, 4.6, { fill: PALE }); }); } }, a: ok, w: [['B1', `Net ${ok} folds up with no gaps and no overlaps`]] },
    ] };
  });

  RS.paperQ('F16', 'cuboid-net-grid', (r) => {
    const [a, b, c] = until(() => [r.int(4, 7), r.int(3, 4), r.int(1, 2)], ([a, b]) => a > b), area = 2 * (a * b + b * c + a * c);
    const [p, q] = until(() => [r.int(3, 9), r.int(5, 12)], ([p, q]) => q > p && ![2 * (p + q), p * q].includes(area) && p * q !== a * b), cols = a + 2 * c + 2, rows = 2 * b + 2 * c + 2, s = 5;
    const [y1, y2, y3, y4] = [1, 1 + c, 1 + c + b, 1 + 2 * c + b], x0 = 1 + c;
    const face = (d, x, y, w, h, red) => rect(d, x * s + 0.5, y * s + 0.5, w * s, h * s, red ? { w: 0.6, color: RED } : { fill: SHADE, w: 0.5 });
    const grid = (done) => ({ w: cols * s + 1, h: rows * s + 1, draw(d) {
      face(d, x0, y2, a, b); face(d, x0, y1, a, c); face(d, x0 - c, y2, c, b);
      for (let i = 0; i <= cols; i++) d.line(i * s + 0.5, 0.5, i * s + 0.5, rows * s + 0.5, { color: GRID, w: 0.15 }); for (let j = 0; j <= rows; j++) d.line(0.5, j * s + 0.5, cols * s + 0.5, j * s + 0.5, { color: GRID, w: 0.15 });
      for (const f of [[x0, y2, a, b], [x0, y1, a, c], [x0 - c, y2, c, b]]) rect(d, f[0] * s + 0.5, f[1] * s + 0.5, f[2] * s, f[3] * s, { w: 0.5 });
      if (done) { face(d, x0 + a, y2, c, b, 1); face(d, x0, y3, a, c, 1); face(d, x0, y4, a, b, 1); }
    } });
    return { q: `A closed box is a cuboid. It is ${a} cm long, ${b} cm wide and ${c} cm high.`, side: true, diagram: iso(a, b, c, 4, [a + ' cm', b + ' cm', c + ' cm']), parts: [
      { t: RECT, q: 'Work out the area of the top of the box.', marks: 1, unit: 'cm^2', a: `${a * b} cm^2`, w: [['B1', `${a} × ${b} = ${a * b}`]] },
      { t: ['7.08.01', '5.07.02'], q: 'Three faces of the net of the box are drawn. The side of each grid square stands for 1 cm. Draw the other three faces to complete the net.', marks: 2, space: 0, line: false, diagram: grid(false), a: `Three more faces: ${a} by ${b}, ${a} by ${c} and ${c} by ${b}`, w: [['B2', 'All three faces the right size and joined so that the net folds up'], ['', 'Give B1 if two of the three faces are correct']], note: 'The drawing shows one correct answer. Other nets are possible.', ad: grid(true) },
      { t: ['7.07.08', '5.09.06'], q: 'Work out the total area of all six faces.', marks: 2, space: 24, unit: 'cm^2', a: `${area} cm^2`, needs: [0], w: [['M1', `${a * b} + ${a * c} + ${b * c} = ${area / 2}, or the areas of all six faces`], ['A1', `2 × ${area / 2} = ${area}`]] },
      { own: true, t: MISS, q: `A different rectangle has an area of ${p * q} cm^2. It is ${p} cm wide. Work out its perimeter.`, marks: 2, space: 24, unit: 'cm', a: `${2 * (p + q)} cm`, w: [['M1', `Length = ${p * q} ÷ ${p} = ${q}`], ['A1', `${p} + ${q} + ${p} + ${q} = ${2 * (p + q)}`]] },
    ] };
  });

  /** simple nets, each in a box about 36 by 30 */
  const SOLID = {
    'square-based pyramid': { why: '1 square and 4 triangles', draw(d) { const x = 13, y = 10, s = 10, h = 9; rect(d, x, y, s, s, { fill: PALE }); d.poly([[x, y], [x + s / 2, y - h], [x + s, y]], { fill: PALE }); d.poly([[x + s, y], [x + s + h, y + s / 2], [x + s, y + s]], { fill: PALE }); d.poly([[x, y + s], [x + s / 2, y + s + h], [x + s, y + s]], { fill: PALE }); d.poly([[x, y], [x - h, y + s / 2], [x, y + s]], { fill: PALE }); } },
    'triangular prism': { why: '3 rectangles and 2 triangles', draw(d) { for (let i = 0; i < 3; i++) rect(d, 3 + i * 10, 9, 10, 12, { fill: PALE }); d.poly([[13, 9], [18, 0.4], [23, 9]], { fill: PALE }); d.poly([[13, 21], [18, 29.6], [23, 21]], { fill: PALE }); } },
    cuboid: { why: '6 rectangles', draw(d) { for (const [x, w] of [[2, 10], [12, 6], [18, 10], [28, 6]]) rect(d, x, 9, w, 12, { fill: PALE }); rect(d, 2, 3, 10, 6, { fill: PALE }); rect(d, 2, 21, 10, 6, { fill: PALE }); } },
  };
  RS.paperQ('F16', 'garden-triangle-solid', (r) => {
    const { L, W, s } = until(() => ({ L: r.int(9, 15), W: r.int(6, 10), s: r.int(2, 5) }), ({ L, W, s }) => L >= W + 2 && s <= W - 4), k = Math.min(52 / L, 34 / W);
    const [b, h] = until(() => [r.int(6, 12), r.int(4, 9)], ([b, h]) => b % 2 + h % 2 < 2 && b > h && b * h / 2 !== W * L - s * s), sol = r.pick(Object.keys(SOLID)), mid = r.pick([0.35, 0.65]);
    return { q: 'The diagram shows a rectangular garden. There is a square pond in the garden. The rest of the garden is grass.', side: true, diagram: { w: 68, h: W * k + 10, draw(d) {
      const x = 2, y = 2; rect(d, x, y, L * k, W * k, { fill: [232, 242, 230], w: 0.45 }); const px = x + (L - s) * k * 0.7, py = y + (W - s) * k * 0.45; rect(d, px, py, s * k, s * k, { fill: [205, 224, 240], w: 0.4 }); if (s * k > 11) d.text('pond', px + s * k / 2, py + s * k / 2, { size: 8 }); else d.text('pond', px - 1.2, py + s * k / 2, { size: 8, align: 'right' });
      d.text(L + ' m', x + L * k / 2, y + W * k + 3.4); d.text(W + ' m', x + L * k + 1.8, y + W * k / 2, { align: 'left' });
    } }, parts: [
      { t: RECT, q: 'A fence goes all the way round the garden. Work out the length of the fence.', marks: 1, unit: 'm', a: `${2 * (L + W)} m`, w: [['B1', `${L} + ${W} + ${L} + ${W} = ${2 * (L + W)}`]] },
      { t: ['6.11.02'], q: `The area of the square pond is ${s * s} m^2. Write down the length of one side of the pond.`, marks: 1, unit: 'm', a: `${s} m`, w: [['B1', `${s} × ${s} = ${s * s}`]] },
      { t: COMP, needs: [1], q: 'Work out the area of the grass.', marks: 2, space: 22, unit: 'm^2', a: `${L * W - s * s} m^2`, w: [['M1', `${L} × ${W} = ${L * W}`], ['A1', `${L * W} ${M} ${s * s} = ${L * W - s * s}`]] },
      { own: true, t: ['5.09.07', '7.07.01'], q: 'Work out the area of this triangle.', marks: 2, space: 20, unit: 'cm^2', diagram: { w: 62, h: h * Math.min(4.6, 48 / b, 30 / h) + 9, draw(d) { const c = Math.min(4.6, 48 / b, 30 / h), x = 30 - b * c / 2, y = h * c + 2, t = x + b * c * mid; d.poly([[x, y], [x + b * c, y], [t, 2]], { fill: PALE, w: 0.45 }); d.line(t, 2, t, y, { dash: true, w: 0.3 }); d.rightAngle(t, y, mid < 0.5 ? 0 : 90, mid < 0.5 ? 90 : 180, 2.2); d.text(b + ' cm', x + b * c / 2, y + 3.6); d.text(h + ' cm', t + (mid < 0.5 ? 1.4 : -1.4), 2 + h * c * 0.62, { align: mid < 0.5 ? 'left' : 'right' }); } }, a: `${b * h / 2} cm^2`, w: [['M1', `${b} × ${h} = ${b * h}`], ['A1', `${b * h} ÷ 2 = ${b * h / 2}`]] },
      { own: true, t: ['5.07.03', '5.07.01'], q: 'This is a net. Write down the name of the solid it makes.', marks: 1, space: 0, diagram: { w: 36, h: 30, draw: SOLID[sol].draw }, a: sol[0].toUpperCase() + sol.slice(1), w: [['B1', `The net has ${SOLID[sol].why}`]], note: sol === 'square-based pyramid' ? 'Accept “pyramid”.' : sol === 'cuboid' ? 'Do not accept “cube”.' : 'Do not accept “triangle” or “prism” alone.' },
    ] };
  });

  /* ---------- F17 units and measuring ---------- */
  const UNIT = ['5.09.02'], READ = ['5.06.08', '6.01.05'];

  RS.paperQ('F17', 'jug-and-glasses', (r) => {
    const drink = r.pick(['water', 'orange juice', 'milk', 'squash', 'apple juice']);
    const { lev, n, g } = until(() => ({ lev: 50 * r.int(11, 19), n: r.int(2, 4), g: 10 * r.int(9, 24) }), ({ lev, n, g }) => lev % 200 && n * g < lev - 60 && n * g % 100);
    const [thing, unit] = r.pick([['the distance between two cities', 'kilometres'], ['the mass of a large dog', 'kilograms'], ['the water in a full bath', 'litres'], ['the mass of a strawberry', 'grams'], ['the medicine on a teaspoon', 'millilitres'], ['the width of an exercise book', 'centimetres']]), left = lev - n * g;
    return { q: `The jug has some ${drink} in it.`, side: true, diagram: { w: 54, h: 58, draw(d) {
      const x = 8, w = 32, y0 = 55, Y = (v) => y0 - v * 0.05; d.poly([[x + 0.2, Y(lev)], [x + w - 0.2, Y(lev)], [x + w - 0.2, y0], [x + 0.2, y0]], { fill: [205, 224, 240], color: [90, 130, 165], w: 0.35 });
      d.poly([[x - 3, 1.5], [x, 4], [x, y0], [x + w, y0], [x + w, 1.5]], { open: true, w: 0.6 }); d.arc(x + w, 27, 10, -90, 90, { w: 0.6 }); d.arc(x + w, 27, 7.5, -90, 90, { w: 0.4 });
      for (let v = 50; v <= 1000; v += 50) { const big = v % 200 === 0; d.line(x, Y(v), x + (big ? 7 : v % 100 ? 3 : 4.5), Y(v), { w: big ? 0.45 : 0.3 }); if (big) d.text(String(v), x + 8.2, Y(v), { size: 8, align: 'left' }); } d.text('ml', x + 24, Y(1000), { size: 8 });
    } }, parts: [
      { t: READ, q: `How much ${drink} is in the jug?`, marks: 1, unit: 'ml', a: `${lev} ml`, w: [['B1', 'Each small step on the scale is 50 ml']] },
      { t: UNIT, needs: [0], q: 'Write your answer to part (a) in litres.', marks: 1, unit: 'litres', a: `${F.n(lev / 1000)} litres`, w: [['B1', `${lev} ÷ 1000 = ${F.n(lev / 1000)}`]], note: 'Follow through from part (a).' },
      { t: ['5.02.04'], needs: [0], q: `${n} glasses are filled from the jug. Each glass holds ${g} ml. How much ${drink} is left in the jug?`, marks: 2, unit: 'ml', a: `${left} ml`, w: [['M1', `${n} × ${g} = ${n * g}`], ['A1', `${lev} ${M} ${n * g} = ${left}`]], note: 'Follow through from part (a).' },
      { own: true, solo: true, t: UNIT, q: `Choose the best unit to measure ${thing}.\n**millilitres**,  **litres**,  **grams**,  **kilograms**,  **centimetres**,  **kilometres**`, marks: 1, a: unit[0].toUpperCase() + unit.slice(1), w: [['B1', 'The correct unit chosen']] },
    ] };
  });

  RS.paperQ('F17', 'change-and-order', (r) => {
    const a = r.pick([[`${F.n(r.not(13, 78, [20, 30, 40, 50, 60, 70]) / 10)}`, 'kg', 'grams', 'g', 1000], [`${F.n(r.not(13, 78, [20, 30, 40, 50, 60, 70]) / 10)}`, 'litres', 'millilitres', 'ml', 1000]]);
    const b = r.pick([[r.not(23, 97, [30, 40, 50, 60, 70, 80, 90]), 'mm', 'centimetres', 'cm', 10], [r.not(115, 980, [200, 300, 400, 500, 600, 700, 800, 900]), 'cm', 'metres', 'm', 100]]);
    const other = a[1] === 'kg' ? [r.pick([3, 5, 6, 7, 8, 9]) * 50, 'ml', 'litres', 'litres', 1000] : [r.pick([3, 5, 6, 7, 8, 9]) * 50, 'g', 'kilograms', 'kg', 1000];
    // four lengths, kept in millimetres
    const mm = until(() => { const m = 100 * r.int(12, 28); return [m, m + 10 * r.nz(-15, 15), m + 10 * r.nz(-20, 20) + 5 * r.int(0, 1), m + 10 * r.nz(-25, 25)]; }, (v) => new Set(v).size === 4 && v[1] % 100 && v[3] % 100 && v.every((x) => x > 1000) && [...v].sort((p, q) => p - q).every((x, i, s) => !i || x - s[i - 1] >= 10));
    const text = [F.n(mm[0] / 1000) + ' m', mm[1] / 10 + ' cm', mm[2] + ' mm', (mm[3] / 1000).toFixed(2) + ' m'], items = mm.map((v, i) => [v, text[i]]), sh = r.shuffle(items), so = items.slice().sort((p, q) => p[0] - q[0]), what = r.pick(['ribbons', 'ropes', 'planks', 'poles']);
    if (sh.every((x, i) => x === so[i])) sh.reverse();
    const [A, B, C] = [a, b, other], big = F.n(+a[0] * 1000);
    return { parts: [
      { t: UNIT, q: `Change ${A[0]} ${A[1]} into ${A[2]}.`, marks: 1, unit: A[3], a: `${big} ${A[3]}`, w: [['B1', `${A[0]} × 1000 = ${big}`]] },
      { t: UNIT, q: `Change ${B[0]} ${B[1]} into ${B[2]}.`, marks: 1, unit: B[3], a: `${F.n(B[0] / B[4])} ${B[3]}`, w: [['B1', `${B[0]} ÷ ${B[4]} = ${F.n(B[0] / B[4])}`]] },
      { t: UNIT, q: `Change ${C[0]} ${C[1]} into ${C[2]}.`, marks: 1, unit: C[3], a: `${F.n(C[0] / 1000)} ${C[3]}`, w: [['B1', `${C[0]} ÷ 1000 = ${F.n(C[0] / 1000)}`]] },
      { t: UNIT, pre: `These are the lengths of four ${what}.\n${sh.map((x) => `**${x[1]}**`).join('            ')}`, q: 'Write the lengths in order. Start with the shortest.', marks: 2, space: 26, line: false, a: so.map((x) => x[1]).join(',   '), w: [['M1', `Changes to the same unit: ${sh.map((x) => F.n(x[0] / 10) + ' cm').join(', ')}`], ['A1', 'All four in the correct order']], note: 'Any one unit may be used. Accept the changed lengths in order.' },
    ] };
  });

  RS.paperQ('F17', 'ruler-and-shelf', (r) => {
    const s = r.int(1, 3), len = until(() => r.int(62, 98), (v) => v % 10), e = s * 10 + len, obj = r.pick(['pencil', 'crayon', 'paintbrush']);
    const { th, N, cm } = until(() => { const th = r.pick([20, 30, 40, 50, 60]), N = r.int(15, 45), cm = th * N / 10; return { th, N, cm }; }, ({ cm, N }) => cm >= 90 && cm <= 180 && cm % 10 === 0 && cm !== 100), [thing, place] = r.pick([['books', 'shelf'], ['folders', 'shelf'], ['tins', 'cupboard shelf'], ['boxes', 'shelf']]), one = thing === 'boxes' ? 'box' : thing.slice(0, -1);
    return { q: `The picture shows a ${obj} next to a ruler. The numbers on the ruler are centimetres.`, diagram: { w: 138, h: 27, draw(d) {
      const X = (v) => 4 + v * 10; rect(d, 1, 11, 136, 15, { fill: [250, 246, 232], w: 0.4 });
      for (let k = 0; k <= 130; k++) d.line(X(k / 10), 11, X(k / 10), 11 + (k % 10 === 0 ? 5.5 : k % 5 === 0 ? 4 : 2.5), { w: k % 10 === 0 ? 0.35 : 0.18 }); for (let k = 0; k <= 13; k++) d.text(String(k), X(k), 19.4, { size: 8.5 });
      const a = X(s), b = X(e / 10); if (obj === 'paintbrush') { rect(d, a, 5, b - a - 14, 3, { fill: [226, 205, 170] }); rect(d, b - 14, 4.4, 5, 4.2, { fill: [200, 206, 214] }); d.poly([[b - 9, 4], [b - 3, 4], [b, 6.5], [b - 3, 9], [b - 9, 9]], { fill: [120, 90, 70] }); } else { rect(d, a, 4, b - a - 8, 5, { fill: obj === 'crayon' ? [235, 180, 170] : [245, 215, 120] }); d.poly([[b - 8, 4], [b, 6.5], [b - 8, 9]], { fill: obj === 'crayon' ? [220, 140, 130] : [240, 225, 200] }); }
      for (const x of [a, b]) d.line(x, 2, x, 11, { dash: true, w: 0.25 });
    } }, parts: [
      { t: READ, q: `Work out the length of the ${obj}.`, marks: 2, space: 18, unit: 'cm', a: `${F.n(len / 10)} cm`, w: [['M1', `Reads ${F.n(e / 10)} and ${s} from the ruler`], ['A1', `${F.n(e / 10)} ${M} ${s} = ${F.n(len / 10)}`]], note: `Give 1 mark for an answer of ${F.n(e / 10)}.` },
      { t: UNIT, needs: [0], q: 'Write your answer to part (a) in millimetres.', marks: 1, unit: 'mm', a: `${len} mm`, w: [['B1', `${F.n(len / 10)} × 10 = ${len}`]], note: 'Follow through from part (a).' },
      { own: true, t: UNIT, q: `A ${place} is ${F.n(cm / 100)} m long. Each ${one} is ${th} mm wide. How many ${thing} fit side by side on the shelf?`, marks: 2, a: `${N} ${thing}`, w: [['M1', `${F.n(cm / 100)} m = ${cm * 10} mm (or ${th} mm = ${th / 10} cm and ${F.n(cm / 100)} m = ${cm} cm)`], ['A1', `${cm * 10} ÷ ${th} = ${N}`]] },
    ] };
  });

  /* ---------- F18 money and work problems ---------- */
  const CASH = ['5.06.06', '5.02.04'];
  const MENUS = [['Café', ['Tea', 'Sandwich', 'Soup', 'Cookie'], ['cup of tea', 'sandwich', 'bowl of soup', 'cookie'], ['cups of tea', 'sandwiches', 'bowls of soup', 'cookies']], ['Farm shop', ['Eggs (box)', 'Cheese', 'Bread', 'Apple'], ['box of eggs', 'piece of cheese', 'loaf of bread', 'apple'], ['boxes of eggs', 'pieces of cheese', 'loaves of bread', 'apples']], ['School fair', ['Face paint', 'Pizza slice', 'Cake box', 'Sticker'], ['turn at face painting', 'slice of pizza', 'box of cakes', 'sticker'], ['turns at face painting', 'slices of pizza', 'boxes of cakes', 'stickers']]];

  RS.paperQ('F18', 'price-list-change', (r) => {
    const [title, short, one, many] = r.pick(MENUS), n1 = r.name(), n2 = until(() => r.name(), (x) => x !== n1), notes = (c) => [300, 400, 500].filter((v) => v % c >= 10 && Math.floor(v / c) <= 7);
    const { p, i, j, k, tot, note } = until(() => { const p = [5 * r.int(23, 37), 5 * r.int(48, 78), 5 * r.int(41, 71), 5 * r.int(7, 17)], [i, j] = r.shuffle([0, 1, 2]), k = r.int(2, 3), tot = k * p[i] + p[j]; return { p, i, j, k, tot, note: tot < 1000 ? 1000 : 2000 }; }, ({ p, tot, note }) => new Set(p).size === 4 && notes(p[3]).length > 0 && tot > 500 && note === 1000 && note - tot >= 25 && tot % 100);
    const c = p[3], have = r.pick(notes(c)), n = Math.floor(have / c);
    return { q: `Here is the price list at a ${title === 'Café' ? 'café' : title.toLowerCase()}.`, side: true, diagram: { w: 60, h: 38, draw(d) { rect(d, 1, 0.5, 58, 37, { w: 0.4 }); rect(d, 1, 0.5, 58, 8, { fill: SHADE, w: 0.4 }); d.text(title, 30, 4.5, { bold: true, size: 10 }); short.forEach((t, m) => { d.text(t, 5, 12.5 + m * 7, { align: 'left', size: 9.5 }); d.text(money(p[m]), 55, 12.5 + m * 7, { align: 'right', size: 9.5 }); }); } }, parts: [
      { t: CASH, q: `${n1} buys ${k} ${many[i]} and 1 ${one[j]}. Work out the total cost.`, marks: 2, a: money(tot), w: [['M1', `${k} × ${money(p[i])} = ${money(k * p[i])}`], ['A1', `${money(k * p[i])} + ${money(p[j])} = ${money(tot)}`]] },
      { t: CASH, needs: [0], q: `${n1} pays with a £${note / 100} note. How much change does ${n1} get?`, marks: 1, a: money(note - tot), w: [['B1', `£${note / 100}.00 ${M} ${money(tot)} = ${money(note - tot)}`]], note: 'Follow through from part (a).' },
      { t: ['5.02.08', '5.02.04'], q: `${n2} has £${have / 100}. What is the greatest number of ${many[3]} that ${n2} can buy?`, marks: 2, a: `${n} ${many[3]}`, w: [['M1', `${have} ÷ ${c}, or adds up lots of ${c}p`], ['A1', `${n} × ${c}p = ${money(n * c)}, and one more would cost ${money((n + 1) * c)}, so ${n}`]] },
    ] };
  });

  RS.paperQ('F18', 'saturday-job', (r) => {
    const [job, day, want] = [r.pick(['in a bakery', 'at a garden centre', 'in a bike shop', 'at a riding school', 'in a library']), r.pick(['Saturday', 'Sunday']), r.pick(['bike', 'tablet', 'guitar', 'camera', 'coat'])], who = r.name();
    const { st, h2, rate, cost, has, need, n, pay } = until(() => { const st = r.pick([18, 19, 20, 21]), h2 = r.int(7, 12), rate = r.pick([8, 10, 12]), pay = rate * h2 / 2, cost = 10 * r.int(14, 32), has = 5 * r.int(5, 14), need = cost - has; return { st, h2, rate, pay, cost, has, need, n: Math.ceil(need / pay) }; }, ({ st, h2, need, pay, n }) => st + h2 > 25 && need % pay && n >= 3 && n <= 6 && n * pay - need >= 4);
    const clock = (v) => { const h = Math.floor(v / 2), m = v % 2 ? '30' : '00'; return `${h > 12 ? h - 12 : h}:${m} ${h >= 12 ? 'pm' : 'am'}`; }, hrs = h2 % 2 ? `${(h2 - 1) / 2}{1|2}` : String(h2 / 2);
    return { q: `${who} works ${job} every ${day}, from ${clock(st)} to ${clock(st + h2)}. The pay is £${rate} an hour.`, parts: [
      { solo: true, t: ['5.03.02'], q: `How many hours does ${who} work each ${day}?`, marks: 1, unit: 'hours', a: `${hrs} hours`, w: [['B1', `${clock(st)} to 12:00 is ${F.n((24 - st) / 2)} hours, then ${F.n((st + h2 - 24) / 2)} more`]] },
      { t: ['5.02.04'], needs: [0], q: `Work out how much ${who} earns each ${day}.`, marks: 1, a: `£${pay}`, w: [['B1', `${hrs} × £${rate} = £${pay}`]], note: 'Follow through from part (a).' },
      { t: ['5.02.08', '5.02.04'], needs: [1], q: `${who} wants to buy a ${want} that costs £${cost}. ${who} already has £${has} and saves all the pay. How many ${day}s must ${who} work?`, marks: 3, space: 34, a: `${n} ${day}s`, w: [['M1', `£${cost} ${M} £${has} = £${need} still to save`], ['M1', `£${need} ÷ £${pay}, or adds up lots of £${pay}: ${n - 1} × £${pay} = £${(n - 1) * pay} is not enough`], ['A1', `${n} × £${pay} = £${n * pay}, so ${n} ${day}s`]], note: 'Follow through from part (b). The last answer must be rounded up.' },
    ] };
  });

  RS.paperQ('F18', 'sharing-a-job', (r) => {
    const [who, one, task] = r.pick([['painters', 'painter', 'paint a hall'], ['gardeners', 'gardener', 'plant a garden'], ['cleaners', 'cleaner', 'clean a school'], ['builders', 'builder', 'build a wall'], ['decorators', 'decorator', 'decorate a house']]);
    const { p, h, q, rate } = until(() => ({ p: r.int(2, 6), h: r.int(3, 10), q: r.int(2, 8), rate: r.pick([10, 11, 12, 15, 20]) }), ({ p, h, q }) => p !== q && (p * h) % q === 0 && p * h >= 12 && p * h <= 40 && p * h / q >= 2 && p * h / q !== h && p !== h && q !== h);
    return { q: `${p} ${who} take ${h} hours to ${task}. All the ${who} work at the same speed.`, parts: [
      { solo: true, t: ['5.02.04'], q: `How long would 1 ${one} take to do the same job?`, marks: 1, unit: 'hours', a: `${p * h} hours`, w: [['B1', `${p} × ${h} = ${p * h}`]] },
      { solo: true, t: ['5.02.04'], needs: [0], q: `How long would ${q} ${who} take to do the same job?`, marks: 2, unit: 'hours', a: `${p * h / q} hours`, w: [['M1', `${p * h} ÷ ${q}`], ['A1', `${p * h / q} hours`]], note: 'Follow through from part (a).' },
      { own: true, t: ['5.02.04'], q: `Each ${one} is paid £${rate} an hour. Work out the total cost of ${p} ${who} working for ${h} hours.`, marks: 2, a: `£${p * h * rate}`, w: [['M1', `One ${one}: ${h} × £${rate} = £${h * rate}`], ['A1', `${p} × £${h * rate} = £${p * h * rate}`]], note: `${p} × ${h} × £${rate} in any order is a correct method.` },
    ] };
  });
})();
