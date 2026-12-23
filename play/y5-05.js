/* Quick test and Spot the mistake · Year 5 · Unit 5.05 Reflection, Translation, Rotation and Coordinates */
(function () {
  const { play, maybe, fmt: F } = RS;
  const FILL = [205, 220, 245], FILL2 = [250, 215, 190], SHADE = [150, 180, 225], INK = [20, 24, 33];
  const rad = (a) => (a * Math.PI) / 180;
  const co = (p) => `(${p[0]}, ${p[1]})`;
  const list = (pts) => pts.map(co).join(', ');
  const sq = (k) => k + (k === 1 ? ' square' : ' squares');
  const move = (dx, dy) => [dx ? `${sq(Math.abs(dx))} ${dx > 0 ? 'right' : 'left'}` : '', dy ? `${sq(Math.abs(dy))} ${dy > 0 ? 'up' : 'down'}` : ''].filter(Boolean).join(' and ');
  const add = (p, q) => [p[0] + q[0], p[1] + q[1]];
  const an = (s) => (/^([aeiou]|[LS] )/.test(s) ? 'an ' : 'a ') + s;
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  const box = (pts) => [Math.min(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[0])), Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[1]))];
  const inside = (pts, x1 = 10, y1 = 8) => pts.every(([x, y]) => x >= 0 && x <= x1 && y >= 0 && y <= y1);
  const setKey = (pts) => pts.map(String).sort().join(' ');
  /** two of the wrong answers, different from the right one and from each other; null if there are not enough */
  const two = (r, a, all) => { const out = []; for (const c of r.shuffle(all.filter(Boolean))) if (c[1] !== a && !out.some((o) => o[1] === c[1])) out.push(c); return out.length < 2 ? null : out.slice(0, 2); };
  const ask = (r, Q, all) => { const x = two(r, Q.a, all); return x && Object.assign(Q, { x }); };

  /* ---------- shapes with their symmetry ---------- */
  const reg = (k) => Array.from({ length: k }, (_, i) => { const a = rad(270 - 180 / k + (i * 360) / k); return [Math.cos(a), Math.sin(a)]; });
  const TWICE = ['counted-lines-twice', 'Each line goes right across the shape. Count it once, not once at each end.'];
  const START = ['counted-the-start', 'The start position was counted as an extra fit. The full turn back to the start counts once.'];
  const ZERO = [0, 'order-zero', 'Every shape fits after a full turn, so the order is never 0.'];
  const DIAG = 'The two halves are the same size and shape, but they do not match when you fold along a diagonal.';
  /* lines and order: the right numbers. ml and mo: wrong numbers that pupils give, each with its reason */
  const SYM = [
    { name: 'square', pts: [[-1, -1], [1, -1], [1, 1], [-1, 1]], lines: 4, order: 4, lw: 'vertical, horizontal and 2 diagonals', ow: 'it fits after every quarter turn',
      ml: [[2, 'missed-diagonals', 'This misses the two diagonal lines. A square also folds in half from corner to corner.'], [8, ...TWICE]], mo: [[2, 'half-turns-only', 'It also fits after a quarter turn and a three-quarter turn.'], [5, ...START], [1, 'full-turn-only', 'It also fits after a quarter turn, so it fits more than once.']] },
    { name: 'rectangle', pts: [[-1.5, -0.8], [1.5, -0.8], [1.5, 0.8], [-1.5, 0.8]], lines: 2, order: 2, lw: 'vertical and horizontal, but not the diagonals', ow: 'it fits after a half turn and a full turn',
      ml: [[4, 'counted-diagonals', 'The diagonals are not lines of symmetry. ' + DIAG], [1, 'found-only-one', 'There is another line. Check vertical lines and horizontal lines.']], mo: [[4, 'counted-quarter-turns', 'After a quarter turn, the long sides are where the short sides were. It does not fit.'], [3, ...START], [1, 'full-turn-only', 'It also fits after a half turn.']] },
    { name: 'equilateral triangle', pts: reg(3), lines: 3, order: 3, lw: 'one from each corner to the middle of the opposite side', ow: 'it fits after {1|3} turn, {2|3} turn and a full turn',
      ml: [[1, 'found-only-one', 'There is a line from every corner, not only from one corner.'], [6, ...TWICE]], mo: [[4, ...START], [1, 'full-turn-only', 'It also fits after {1|3} turn and {2|3} turn.'], [2, 'missed-the-full-turn', 'It fits after {1|3} turn and {2|3} turn, but the full turn counts too.']] },
    { name: 'isosceles triangle', pts: [[-0.8, -1], [0.8, -1], [0, 1.3]], lines: 1, order: 1, lw: 'the line between the two equal sides', ow: 'it only fits after a full turn',
      ml: [[3, 'counted-sides', 'Only two of the sides are equal, so lines from the other two corners do not work.'], [2, 'counted-equal-sides', 'There are 2 equal sides, but only one fold makes them match.']], mo: [ZERO, [3, 'counted-sides', 'The three sides are not all equal, so it only fits after a full turn.'], [2, 'counted-equal-sides', 'It has 2 equal sides, but after a half turn it points the other way.']] },
    { name: 'right-angled triangle', pts: [[-1, -1], [1, -1], [-1, 0.2]], lines: 0, order: 1, lw: 'no fold makes the halves match', ow: 'it only fits after a full turn',
      ml: [[1, 'counted-any-cut', 'You can cut it into two parts, but no fold makes the two parts match. Its three sides are all different.'], [3, 'counted-sides', 'It has 3 sides, but they are all different, so no fold makes the halves match.']], mo: [ZERO, [3, 'counted-sides', 'It has 3 sides, but they are all different. It only fits after a full turn.']] },
    { name: 'kite', pts: [[0, 1.2], [0.8, 0.5], [0, -1.3], [-0.8, 0.5]], lines: 1, order: 1, lw: 'the line through the two corners where equal sides meet', ow: 'it only fits after a full turn',
      ml: [[2, 'counted-diagonals', 'Only one of the diagonals works. Fold along the other one and the halves do not match.'], [4, 'counted-sides', 'It has 4 sides, but the number of sides only tells you the lines for a regular shape.']], mo: [ZERO, [2, 'counted-half-turn', 'After a half turn the kite points the other way, so it does not fit.'], [4, 'counted-sides', 'The 4 sides are not all equal. A quarter turn does not fit.']] },
    { name: 'rhombus', pts: [[0, 1.3], [0.8, 0], [0, -1.3], [-0.8, 0]], lines: 2, order: 2, lw: 'the two diagonals', ow: 'it fits after a half turn and a full turn',
      ml: [[4, 'counted-sides', 'It has 4 equal sides, but only the two diagonals are lines of symmetry. Its angles are not all equal.'], [1, 'found-only-one', 'There is another line. Check both diagonals.']], mo: [[4, 'counted-sides', 'All 4 sides are equal, but the angles are not. A quarter turn does not fit.'], [3, ...START], [1, 'full-turn-only', 'It also fits after a half turn.']] },
    { name: 'parallelogram', pts: [[-1.4, -0.7], [0.7, -0.7], [1.4, 0.7], [-0.7, 0.7]], lines: 0, order: 2, lw: 'no fold makes the halves match', ow: 'it fits after a half turn and a full turn',
      ml: [[2, 'counted-diagonals', DIAG], [4, 'counted-sides', 'It has 4 sides, but that does not mean it has 4 lines. No fold makes the halves match.']], mo: [[1, 'full-turn-only', 'It has no lines of symmetry, but it does fit after a half turn.'], [4, 'counted-sides', 'It has 4 sides, but a quarter turn does not fit.'], [3, ...START]] },
    { name: 'isosceles trapezium', pts: [[-1.3, -0.7], [1.3, -0.7], [0.7, 0.7], [-0.7, 0.7]], lines: 1, order: 1, lw: 'the line through the middles of the two parallel sides', ow: 'it only fits after a full turn',
      ml: [[2, 'counted-both-ways', 'Only one of these lines works. The two parallel sides have different lengths, so they do not match when you fold one onto the other.'], [4, 'counted-sides', 'It has 4 sides, but they are not all equal. Only one fold works.']], mo: [ZERO, [2, 'counted-half-turn', 'After a half turn, the short parallel side is where the long one was. It does not fit.']] },
    { name: 'regular pentagon', pts: reg(5), lines: 5, order: 5, lw: 'one through each corner', ow: 'it fits 5 times in a full turn',
      ml: [[1, 'found-only-one', 'There is a line through every corner, not only through one corner.'], [10, ...TWICE]], mo: [[6, ...START], [1, 'full-turn-only', 'All the sides and angles are equal, so it also fits after {1|5} of a turn.'], [4, 'missed-the-full-turn', 'The full turn counts as a fit too.']] },
    { name: 'regular hexagon', pts: reg(6), lines: 6, order: 6, lw: '3 through opposite corners and 3 through opposite sides', ow: 'it fits 6 times in a full turn',
      ml: [[3, 'found-only-half', 'There are 3 lines through opposite corners and 3 more through the middles of opposite sides.'], [12, ...TWICE], [2, 'vertical-and-horizontal-only', 'Check the slanted lines too, not only the vertical and horizontal ones.']], mo: [[3, 'missed-some-turns', 'It fits after every 60°, not after every 120°.'], [7, ...START]] },
    { name: 'plus shape', pts: [[-1, -3], [1, -3], [1, -1], [3, -1], [3, 1], [1, 1], [1, 3], [-1, 3], [-1, 1], [-3, 1], [-3, -1], [-1, -1]], lines: 4, order: 4, lw: 'vertical, horizontal and 2 diagonals', ow: 'it fits after every quarter turn',
      ml: [[2, 'missed-diagonals', 'This misses the two diagonal lines. The shape also folds in half along the diagonals.'], [8, ...TWICE]], mo: [[2, 'half-turns-only', 'It also fits after a quarter turn and a three-quarter turn.'], [5, ...START]] },
    { name: 'L shape', pts: [[0, 0], [2, 0], [2, 1], [1, 1], [1, 2], [0, 2]], lines: 1, order: 1, lw: 'the diagonal through the corner of the L', ow: 'it only fits after a full turn',
      ml: [[0, 'missed-diagonals', 'Check the diagonal lines too. The two arms of the L are equal, so one fold makes them match.'], [2, 'counted-each-arm', 'The L has 2 equal arms, but only one fold makes them match.']], mo: [ZERO, [2, 'counted-equal-arms', 'The two arms match when you fold, not when you turn the shape.']] },
    { name: 'S shape', pts: [[-1.5, -1], [0.5, -1], [0.5, 0], [1.5, 0], [1.5, 1], [-0.5, 1], [-0.5, 0], [-1.5, 0]], lines: 0, order: 2, lw: 'no fold makes the halves match', ow: 'it fits after a half turn and a full turn',
      ml: [[1, 'counted-any-cut', 'You can cut it into two equal parts, but the parts do not match when you fold.'], [2, 'turn-not-fold', 'It looks the same after a half turn, but turning is not folding. No fold makes the halves match.']], mo: [[1, 'full-turn-only', 'It has no lines of symmetry, but it does fit after a half turn.'], [4, 'counted-quarter-turns', 'After a quarter turn the shape is upright, not flat. It does not fit.'], [3, ...START]] },
  ];
  const byName = (s) => SYM.find((x) => x.name === s);
  /** a quarter turn, t times */
  const turned = (pts, t) => { for (let i = 0; i < t; i++) pts = pts.map(([x, y]) => [-y, x]); return pts; };
  /** the shape scaled to fit w × h in the middle of a W × H picture; more(d, map) draws extra parts */
  function shapePic(pts, W, H, w, h, alt, more) {
    const [x0, x1, y0, y1] = box(pts), s = Math.min(w / (x1 - x0), h / (y1 - y0)), map = ([x, y]) => [W / 2 + (x - (x0 + x1) / 2) * s, H / 2 - (y - (y0 + y1) / 2) * s];
    return { w: W, h: H, alt, draw: (d) => { d.poly(pts.map(map), { fill: FILL, w: 0.45 }); if (more) more(d, map); } };
  }
  const drawn = (s, t) => shapePic(turned(s.pts, t), 44, 32, 34, 28, `A shape: ${s.name}`);
  const linesText = (k) => k + (k === 1 ? ' line' : ' lines') + ' of symmetry';
  const linesWhy = (s) => `${cap(an(s.name))} has ${linesText(s.lines)}: ${s.lw}.`;
  const orderWhy = (s) => `The order is ${s.order}: ${s.ow}.`;
  /** shapes whose common wrong number is v */
  const fooled = (key, v) => SYM.map((s) => ({ s, m: s[key].find((m) => m[0] === v) })).filter((o) => o.m);
  /** three shape pictures: the right one has number v, the others are often thought to have it */
  function whichShape(r, key, wrongKey, v, why, says) {
    const R = r.pick(SYM.filter((s) => s[key] === v)), W = r.shuffle(fooled(wrongKey, v)).slice(0, 2); if (W.length < 2) return null;
    const pic = (s) => shapePic(turned(s.pts, r.int(0, 3)), 38, 32, 28, 26, cap(s.name));
    return { a: R.name, form: true, x: W.map(({ s, m }) => [m[1], s.name, `${says(s)} ${m[2]}`]), pics: [pic(R), ...W.map(({ s }) => pic(s))], why: why(R) };
  }

  /* ---------- 5.05.01 Counting lines of symmetry ---------- */
  const PN = { 5: 'pentagon', 6: 'hexagon', 7: 'heptagon', 8: 'octagon', 9: 'nonagon', 10: 'decagon' };
  const RN = { 3: 'Equilateral triangle', 4: 'Square', 5: 'Regular pentagon', 6: 'Regular hexagon', 7: 'Regular heptagon', 8: 'Regular octagon', 9: 'Regular nonagon', 10: 'Regular decagon' };
  const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const P5 = reg(5), P6 = reg(6), V = (n, i) => byName(n).pts[i];
  const M = (n, i, j) => mid(V(n, i), V(n, j));
  /* right lines and tempting wrong lines, each as two end points */
  const FOLDS = [
    { s: 'rectangle', ok: [[[0, -0.8], [0, 0.8]], [[-1.5, 0], [1.5, 0]]], bad: [['counted-diagonals', [[-1.5, -0.8], [1.5, 0.8]], 'This is a diagonal. ' + DIAG], ['equal-size-only', [[-0.75, -0.8], [0.75, 0.8]], 'The two parts are the same size, but they do not match when you fold along this line.']] },
    { s: 'isosceles triangle', ok: [[[0, -1], [0, 1.3]]], bad: [['corner-to-side', [[-0.8, -1], [0.4, 0.15]], 'This line starts at the wrong corner. The two parts do not match when you fold.'], ['cuts-across', [[-0.4, 0.15], [0.4, 0.15]], 'This cuts off a small triangle. The two parts are not the same.']] },
    { s: 'kite', ok: [[[0, 1.2], [0, -1.3]]], bad: [['wrong-diagonal', [[-0.8, 0.5], [0.8, 0.5]], 'This diagonal makes a small triangle and a bigger one, so they do not match.'], ['middle-of-sides', [[0.4, 0.85], [-0.4, -0.4]], 'This line joins the middles of two sides. The two parts do not match when you fold.']] },
    { s: 'rhombus', ok: [[[0, 1.3], [0, -1.3]], [[-0.8, 0], [0.8, 0]]], bad: [['middle-of-sides', [[0.4, 0.65], [-0.4, -0.65]], 'The two parts are the same size, but they do not match when you fold along this line.'], ['corner-to-side', [[0, 1.3], [0.4, -0.65]], 'This line does not go to the opposite corner. The two parts are different.']] },
    { s: 'isosceles trapezium', ok: [[[0, -0.7], [0, 0.7]]], bad: [['counted-diagonals', [[-1.3, -0.7], [0.7, 0.7]], 'This is a diagonal. It makes two different triangles.'], ['cuts-across', [[-1, 0], [1, 0]], 'One part is wider than the other, so they do not match when you fold.']] },
    { s: 'square', ok: [[[-1, -1], [1, 1]], [[0, -1], [0, 1]]], bad: [['corner-to-side', [[-1, 1], [0, -1]], 'This line goes from a corner to the middle of a side. The two parts are different.'], ['equal-size-only', [[-0.5, -1], [0.5, 1]], 'The two parts are the same size, but they do not match when you fold along this line.']] },
    { s: 'regular pentagon', ok: [[P5[3], mid(P5[0], P5[1])], [P5[2], mid(P5[4], P5[0])]], bad: [['corner-to-corner', [P5[0], P5[2]], 'This line goes from corner to corner. In a pentagon that makes two different parts.'], ['middle-of-sides', [mid(P5[4], P5[0]), mid(P5[1], P5[2])], 'This line joins the middles of two sides. The two parts are different.']] },
    { s: 'regular hexagon', ok: [[P6[0], P6[3]], [mid(P6[0], P6[1]), mid(P6[3], P6[4])]], bad: [['wrong-corner', [P6[0], P6[2]], 'These two corners are not opposite each other, so the two parts are different.'], ['corner-to-side', [P6[0], mid(P6[3], P6[4])], 'This line goes from a corner to the middle of a side. In a hexagon the two parts do not match.']] },
  ];
  /** rectangle or parallelogram to scale with its sides labelled; t = angle at the bottom left */
  const sidesPic = (l, w, t, name) => {
    const k = Math.min(5, 48 / (l + w * Math.cos(rad(t)))), A = [[0, 0], [l, 0], [l + w * Math.cos(rad(t)), w * Math.sin(rad(t))], [w * Math.cos(rad(t)), w * Math.sin(rad(t))]].map(([x, y]) => [4 + x * k, 4 + (w * Math.sin(rad(t)) - y) * k]);
    return { w: A[2][0] + 14, h: A[0][1] + 7, alt: `A ${name} with sides ${l} cm and ${w} cm`, draw: (d) => { d.poly(A, { fill: FILL, w: 0.45 }); d.text(l + ' cm', (A[0][0] + A[1][0]) / 2, A[0][1] + 3.4, { size: 8 }); d.text(w + ' cm', (A[1][0] + A[2][0]) / 2 + 2, (A[1][1] + A[2][1]) / 2, { size: 8, align: 'left' }); } };
  };
  play('5.05.01', {
    quick: {
      'count-the-lines': (r) => {
        const s = r.pick(SYM.filter((x) => !/regular/.test(x.name)));
        return ask(r, { q: 'How many lines of symmetry does this shape have?', diagram: drawn(s, r.int(0, 3)), a: String(s.lines), why: linesWhy(s) }, s.ml.map(([v, t, f]) => [t, String(v), f]));
      },
      'regular-polygon': (r) => {
        const k = r.pick([5, 6, 7, 8, 9, 10]), other = { 5: 6, 6: 8, 7: 6, 8: 6, 9: 10, 10: 9 }[k], alt = { 5: 4, 6: 5, 7: 8, 8: 7, 9: 8, 10: 12 }[k], w = r.pick([other, alt]);
        return ask(r, { q: `How many lines of symmetry does a regular ${PN[k]} have?`, a: String(k), why: `${cap(an(PN[k]))} has ${k} sides. A regular polygon has as many lines of symmetry as it has sides.` },
          [['wrong-number-of-sides', String(w), `A shape with ${w} lines would need ${w} sides. ${cap(an(PN[k]))} does not have ${w} sides.`], ['counted-lines-twice', String(2 * k), TWICE[1]],
            k % 2 ? ['found-only-one', '1', 'There is a line through every corner, not only one line.'] : ['found-only-half', String(k / 2), `There are ${k / 2} lines through opposite corners, but there are ${k / 2} more through the middles of opposite sides.`]]);
      },
      'which-letter': (r) => {
        const a = r.pick(['C', 'D', 'E', 'A', 'M', 'T', 'U', 'V', 'W', 'Y']), t = r.pick(['N', 'S', 'Z']), u = r.pick(['F', 'J', 'L', 'P', 'R']);
        return { q: 'Which of these capital letters has a line of symmetry?', a,
          x: [['turn-not-fold', t, `${t} looks the same after a half turn, but no fold makes its two halves match.`], ['did-not-check-the-fold', u, `Fold ${u} down the middle or across the middle. The halves do not match.`]],
          why: `${a} folds in half ${'CDE'.includes(a) ? 'across the middle (a horizontal line)' : 'down the middle (a vertical line)'}, and the halves match.` };
      },
      'which-fold': (r) => {
        const f = r.pick(FOLDS), t = r.int(0, 3), pts = turned(byName(f.s).pts, t);
        const pic = (l) => shapePic(pts, 40, 34, 28, 24, `${cap(f.s)} with a dashed line`, (d, map) => { const [p, q] = turned(l, t).map(map), L = Math.hypot(q[0] - p[0], q[1] - p[1]), e = [(q[0] - p[0]) / L * 3, (q[1] - p[1]) / L * 3]; d.line(p[0] - e[0], p[1] - e[1], q[0] + e[0], q[1] + e[1], { dash: true, w: 0.6 }); });
        const ok = r.pick(f.ok);
        return { q: 'In which picture is the dashed line a line of symmetry?', a: 'line where the two halves match', form: true, x: f.bad.map(([tag, , note], i) => [tag, ['line A that does not work', 'line B that does not work'][i], note]), pics: [pic(ok), ...f.bad.map((b) => pic(b[1]))],
          why: 'Fold along the line. The two halves must sit exactly on top of each other.' };
      },
      'name-the-polygon': (r) => {
        const k = r.pick([3, 4, 5, 6, 8, 10]), near = { 3: 4, 4: 5, 5: 6, 6: 5, 8: 6, 10: 9 }[k], near2 = { 3: 5, 4: 3, 5: 7, 6: 8, 8: 9, 10: 8 }[k], w = r.pick([near, near2]), far = k <= 5 ? 2 * k : k === 6 ? 3 : k / 2;
        return { q: `A regular polygon has ${k} lines of symmetry. What is it?`, a: RN[k],
          x: [['wrong-number-of-sides', RN[w], `This has ${w} equal sides, so it has ${w} lines of symmetry.`], [far > k ? 'counted-two-corners-for-each-line' : 'counted-two-lines-for-each-side', RN[far], `This has ${far} equal sides, so it has ${far} lines of symmetry, not ${k}.`]],
          why: `A regular polygon has the same number of sides as lines of symmetry, so it has ${k} sides.` };
      },
      'which-shape': (r) => {
        const v = r.pick([1, 1, 2, 2, 3, 4]), Q = whichShape(r, 'lines', 'ml', v, linesWhy, (s) => `This has ${linesText(s.lines)}.`);
        return Q && Object.assign(Q, { q: `Which shape has exactly ${linesText(v)}?` });
      },
    },
    spot: {
      'counted-diagonals': (r) => {
        const w = r.int(3, 6), l = w + r.int(2, 5), L = r.shuffle(['The vertical line works: 1', 'The horizontal line works: 1', ['The diagonals work: 2']]);
        return { q: `How many lines of symmetry does this rectangle have?`, diagram: sidesPic(l, w, 90, 'rectangle'), lines: [...L, `Total: ${L.map((t) => (Array.isArray(t) ? 2 : 1)).join(' + ')} = 4`], got: '4', a: '2',
          why: 'Fold a rectangle along a diagonal and the two triangles do not sit on top of each other.', fix: ['The diagonals do not work: 0', 'Total: 1 + 1 = 2'] };
      },
      'missed-diagonals': (r) => {
        const s = r.int(3, 12), plus = r.chance(0.3), k = byName(plus ? 'plus shape' : 'square');
        return { q: plus ? `How many lines of symmetry does this plus shape have? Each side is ${s} cm long.` : `How many lines of symmetry does a square with sides of ${s} cm have?`, diagram: shapePic(k.pts, 44, 30, 26, 26, cap(k.name)), lines: [...r.shuffle(['The vertical line works: 1', 'The horizontal line works: 1', ['The diagonals do not work: 0']]), 'Total: 1 + 1 = 2'], got: '2', a: '4',
          why: 'Fold the shape along a diagonal. The two halves match, so the 2 diagonals count too.', fix: ['The diagonals work: 2', 'Total: 1 + 1 + 2 = 4'] };
      },
      'counted-twice': (r) => {
        const k = r.pick([4, 5, 6, 7, 8, 9, 10]), h = k / 2, side = r.chance(0.5), name = k === 4 ? 'square' : `regular ${PN[k]}`;
        if (k % 2) return { q: `How many lines of symmetry does a ${name} have?`, lines: [`Lines through the ${k} corners: ${k}`, [`Lines through the middles of the ${k} sides: ${k} more`], `Total: ${k} + ${k} = ${2 * k}`], got: String(2 * k), a: String(k),
          why: 'Each line goes through one corner and the middle of the opposite side. These are the same lines, counted twice.', fix: ['Each line joins a corner to the middle of the opposite side', `Total: ${k} lines of symmetry`] };
        const L = [[`Lines through opposite corners: `, side], [`Lines through the middles of opposite sides: `, !side]].map(([t, bad]) => (bad ? [t + k] : t + h));
        return { q: `How many lines of symmetry does a ${name} have?`, lines: [...r.shuffle(L), `Total: ${h} + ${k} = ${h + k}`], got: String(h + k), a: String(k),
          why: `There are ${k} ${side ? 'corners' : 'sides'}, but each line goes through 2 of them. So there are only ${h} of these lines.`, fix: [`${h} lines through opposite corners and ${h} through opposite sides`, `Total: ${h} + ${h} = ${k}`] };
      },
      'doubled-the-sides': (r) => {
        const k = r.int(3, 10), s = r.int(2, 9);
        return { q: `A regular polygon has ${k} lines of symmetry. Each side is ${s} cm long. Work out its perimeter.`, lines: [maybe(r, 'All its sides are equal'), [`Each line meets 2 sides, so it has ${2 * k} sides`], `Perimeter = ${2 * k} × ${s} = ${2 * k * s} cm`], got: `${2 * k * s} cm`, a: `${k * s} cm`,
          why: `A regular polygon has the same number of sides as lines of symmetry. This one has ${k} sides.`, fix: [`${k} lines of symmetry, so ${k} sides`, `Perimeter = ${k} × ${s} = ${k * s} cm`] };
      },
      'letters': (r) => {
        const V1 = ['A', 'M', 'T', 'U', 'V', 'W', 'Y'], H1 = ['C', 'D', 'E'], miss = r.chance(0.5), v = r.pick(V1), h = r.pick(H1), z = r.pick(['N', 'S', 'Z']), n = r.pick(['F', 'J', 'L', 'P', 'R']);
        const ls = r.shuffle(miss ? [`${v} folds in half down the middle`, [`${h} has no fold that works`], `${n} has no fold that works`] : [`${v} folds in half down the middle`, `${h} folds in half across the middle`, [`${z} folds in half across the middle`]]);
        const join = (a) => a.sort().join(' and '), all = (a) => { const b = a.sort(); return b.length > 2 ? `${b[0]}, ${b[1]} and ${b[2]}` : join(b); }, letters = r.shuffle(miss ? [v, h, n] : [v, h, z]), got = miss ? v : all([v, h, z]), a = all([v, h]);
        return { q: `Which of these letters have a line of symmetry?\n${letters.join('     ')}`, lines: [...ls, `Answer: ${got}`], got, a,
          why: miss ? `${h} does have a line of symmetry. It is horizontal, across the middle.` : `${z} looks the same after a half turn, but its halves do not match when you fold it.`, fix: [miss ? `${h} folds in half across the middle` : `${z} has no fold that works`, `Answer: ${a}`] };
      },
      'equal-halves': (r) => {
        const w = r.int(3, 6), l = w + r.int(2, 5), t = r.pick([50, 55, 60, 65]);
        return { q: 'How many lines of symmetry does this parallelogram have?', diagram: sidesPic(l, w, t, 'parallelogram'), lines: [maybe(r, 'It has 2 diagonals'), 'A diagonal cuts it into 2 equal triangles', ['So the triangles match when you fold'], 'It has 2 lines of symmetry'], got: '2 lines', a: '0 lines',
          why: 'The triangles are the same size, but one is turned round. They do not sit on top of each other when you fold.', fix: ['No fold makes the halves match', 'It has 0 lines of symmetry'] };
      },
    },
  });

  /* ---------- coordinate grid, first quadrant ---------- */
  const S = 4.4, X1 = 10, Y1 = 8;
  const X = (x) => 5 + x * S, Y = (y) => 4 + (Y1 - y) * S;
  /** a grid picture; more(d) draws on it */
  const plane = (alt, more) => ({ w: 5 + X1 * S + 5, h: 4 + Y1 * S + 5, alt, draw: (d) => {
    d.grid(X(0), Y(Y1), X1 * S, Y1 * S, S, { color: [190, 197, 208] });
    d.line(X(0), Y(0), X(0), Y(Y1), { w: 0.45 }); d.line(X(0), Y(0), X(X1), Y(0), { w: 0.45 });
    for (let x = 1; x <= X1; x++) d.text(String(x), X(x), Y(0) + 2.6, { size: 7.5 });
    for (let y = 1; y <= Y1; y++) d.text(String(y), X(0) - 1.2, Y(y), { size: 7.5, align: 'right' });
    d.text('0', X(0) - 1.2, Y(0) + 2.4, { size: 7.5, align: 'right' }); d.text('x', X(X1) + 2.6, Y(0), { size: 8 }); d.text('y', X(0), Y(Y1) - 2.6, { size: 8 });
    more(d);
  } });
  const dot = (d, p, s, up = true, right = true) => { d.circle(X(p[0]), Y(p[1]), 0.75, { fill: INK }); if (s) d.text(`**${s}**`, X(p[0]) + (right ? 2.2 : -2.2), Y(p[1]) - (up ? 2 : -2), { size: 7.5 }); };
  const mirror = (d, m) => (m.t === 'x' ? d.line(X(m.v), Y(0), X(m.v), Y(Y1), { dash: true, w: 0.7 }) : d.line(X(0), Y(m.v), X(X1), Y(m.v), { dash: true, w: 0.7 }));
  const refl = (p, m) => (m.t === 'x' ? [2 * m.v - p[0], p[1]] : [p[0], 2 * m.v - p[1]]);
  const lineName = (m) => (m.t === 'x' ? `a vertical mirror line through ${m.v} on the x-axis` : `a horizontal mirror line through ${m.v} on the y-axis`);
  const anyLine = (r) => (r.chance(0.5) ? { t: 'x', v: r.int(3, 7) } : { t: 'y', v: r.int(3, 5) });
  /** a point off the mirror line whose reflection is on the grid; all the facts needed about it */
  function pointFor(r, m, min = 1) {
    const p = [r.int(1, 9), r.int(1, 7)], q = refl(p, m), i = m.t === 'x' ? 0 : 1, k = Math.abs(p[i] - m.v); if (k < min || !inside([q])) return null;
    const near = p[i] < m.v, side = i ? (near ? 'below' : 'above') : near ? 'left of' : 'right of', to = i ? (near ? 'above' : 'below') : near ? 'right of' : 'left of', step = near ? 1 : -1;
    const at = (v) => (i ? [p[0], v] : [v, p[1]]);
    return { p, q, i, k, side, to, step, at, c: 'xy'[i], other: 'yx'[i], sum: `${m.v} ${near ? '+' : '−'} ${k} = ${q[i]}` };
  }
  const reflWhy = (o, m) => `${co(o.p)} is ${sq(o.k)} ${o.side} the line, so its image is ${sq(o.k)} ${o.to} the line: ${o.sum}. The ${o.other}-coordinate stays the same.`;
  const mirrorPic = (o, m, s = 'P') => plane(`A grid with a point ${s} at ${co(o.p)} and ${lineName(m)}`, (d) => { mirror(d, m); dot(d, o.p, s, !(m.t === 'y' && m.v - o.p[1] === 1), !(m.t === 'x' && m.v - o.p[0] === 1)); });

  /* ---------- 5.05.02 Mirror lines and completing shapes ---------- */
  /** squares on a grid with a mirror line in the middle; cells are [distance from the line, place along it, side −1 or 1] */
  const pattern = (vert, half, along, cells, u, alt) => {
    const W = (vert ? 2 * half : along) * u, H = (vert ? along : 2 * half) * u;
    return { w: W + 4, h: H + 4, alt, draw: (d) => {
      cells.forEach(([k, a, s]) => { const c = s < 0 ? half - k : half + k - 1, [cx, cy] = vert ? [c, a] : [a, c], x = 2 + cx * u, y = 2 + cy * u; d.poly([[x, y], [x + u, y], [x + u, y + u], [x, y + u]], { fill: SHADE, color: SHADE, w: 0.1 }); });
      d.grid(2, 2, W, H, u, { color: [150, 158, 170] });
      if (vert) d.line(2 + half * u, 0.4, 2 + half * u, H + 3.6, { dash: true, w: 0.8 }); else d.line(0.4, 2 + half * u, W + 3.6, 2 + half * u, { dash: true, w: 0.8 });
    } };
  };
  play('5.05.02', {
    quick: {
      'reflect-a-point': (r) => {
        const m = anyLine(r), o = pointFor(r, m); if (!o) return null; const { p, q, i, k, at, step } = o, w = [];
        const put = (tag, pt, note) => { if (inside([pt]) && String(pt) !== String(p)) w.push([tag, co(pt), note]); };
        put('counted-the-line', at(q[i] + step), `This is one square too far. ${co(p)} is ${sq(k)} from the line, so go ${sq(k)} past it.`);
        if (k > 1) put('counted-the-line', at(q[i] - step), `This is one square too close. ${co(p)} is ${sq(k)} from the line, so go ${sq(k)} past it.`);
        put('changed-wrong-coordinate', refl(p, { t: m.t === 'x' ? 'y' : 'x', v: m.v }), `The mirror line is ${i ? 'horizontal' : 'vertical'}, so ${o.other} stays the same and ${o.c} changes.`);
        put('swapped-coordinates', [q[1], q[0]], 'The two numbers are the wrong way round. Write how far along first, then how far up.');
        put('added-the-line-number', at(p[i] + m.v), `This adds the number on the mirror line. Count the squares from P to the line, then the same number past it.`);
        return ask(r, { q: 'P is reflected in the dashed mirror line. Where is its image?', diagram: mirrorPic(o, m), a: co(q), why: reflWhy(o, m) }, w);
      },
      'complete-the-pattern': (r) => {
        const vert = r.chance(0.6), half = vert ? 4 : 3, along = vert ? 5 : 7, cells = []; for (let t = 0; cells.length < 4 && t < 60; t++) { const c = [r.int(1, half), r.int(0, along - 1)]; if (!cells.some((q) => String(q) === String(c))) cells.push(c); }
        const L = cells.map(([k, a]) => [k, a, -1]), sides = [cells, cells.map(([k, a]) => [half + 1 - k, a]), cells.map(([k, a]) => [k, along - 1 - a])], u = vert ? 4.6 : 5.2;
        const far = (a, b) => a.filter((c) => !b.some((q) => String(q) === String(c))).length; if (far(sides[0], sides[1]) < 2 || far(sides[0], sides[2]) < 2 || far(sides[1], sides[2]) < 2) return null;
        const place = vert ? ['left', 'right'] : ['top', 'bottom'];
        return { q: `The ${place[0]} half of each pattern was shaded first. In which picture is the dashed line a mirror line?`, a: 'both sides match when folded', form: true,
          x: [['copied-not-reflected', `the ${place[0]} half copied across`, `The ${place[0]} half was copied, not reflected. A square next to the line must have its image next to the line.`], ['turned-round', `the ${place[0]} half turned round`, `The ${place[0]} half was turned round. Each image must be straight across the line from its square.`]],
          pics: sides.map((R) => pattern(vert, half, along, L.concat(R.map(([k, a]) => [k, a, 1])), u, 'Pattern of shaded squares with a dashed mirror line')), why: 'Each square has an image straight across the line, the same distance from it.' };
      },
      'more-to-shade': (r) => {
        const m = r.int(1, 3), u = r.int(1, 4), v = r.int(0, 3), vert = r.chance(0.6), half = vert ? 4 : 3, along = vert ? 5 : 8, spots = []; if (u === v) return null;
        while (spots.length < m + u + v) { const c = [r.int(1, half), r.int(0, along - 1)]; if (!spots.some((q) => String(q) === String(c))) spots.push(c); }
        const flip = r.sign(), cells = spots.flatMap(([k, a], j) => (j < m ? [[k, a, -1], [k, a, 1]] : [[k, a, j < m + u ? flip : -flip]])), a = u + v;
        return ask(r, { q: 'The dashed line must be a line of symmetry. How many more squares must be shaded?', diagram: pattern(vert, half, along, cells, 5, 'A grid with some shaded squares on both sides of a dashed mirror line'), a: String(a),
          why: `${a === 1 ? '1 shaded square does' : `${a} shaded squares do`} not have an image on the other side yet, so ${a === 1 ? '1 more is' : `${a} more are`} needed.` },
        [['only-made-numbers-equal', String(Math.abs(u - v)), 'This gives the same number of squares on each side, but they would not match. Each square needs its own image.'], v ? ['checked-one-side', String(Math.max(u, v)), 'This only checks the squares on one side. Look for squares without an image on both sides.'] : null,
          ['copied-every-square', String(2 * m + a), 'Some squares already have an image on the other side. Only count the ones that do not.']]);
      },
      'how-far-apart': (r) => {
        const k = r.int(2, 9), back = r.chance(0.5), c = r.pick(['A', 'B', 'P', 'Q']);
        if (back) return { q: `Point ${c} is reflected in a mirror line. ${c} and its image are ${2 * k} squares apart. How far is ${c} from the mirror line?`, a: sq(k), x: [['same-as-the-gap', sq(2 * k), `This is the distance between ${c} and its image. The mirror line is halfway between them.`], r.chance(0.5) && k > 2 ? ['halved-then-took-1', sq(k - 1), `Then ${c} and its image would be ${2 * k - 2} squares apart. Halve ${2 * k}.`] : ['doubled', sq(4 * k), `This doubles ${2 * k}. The line is halfway, so halve it.`]], why: `The mirror line is halfway: ${2 * k} ÷ 2 = ${k}.` };
        return { q: `Point ${c} is ${k} squares from a mirror line. It is reflected in the line. How far apart are ${c} and its image?`, a: sq(2 * k), x: [['stopped-at-the-line', sq(k), `This is only the distance from ${c} to the line. The image is ${k} squares past the line.`], ['counted-the-line', sq(2 * k + 1), 'The mirror line is not a square. Do not count it.']], why: `${k} squares to the line, then ${k} more squares: ${k} + ${k} = ${2 * k}.` };
      },
      'find-the-line': (r) => {
        const vert = r.chance(0.5), max = vert ? 10 : 8, a0 = r.int(0, 6), g = r.int(1, 4), b0 = a0 + 2 * g, o = r.int(1, vert ? 7 : 9), v = a0 + g; if (b0 > max || a0 === 0) return null; const [s, t] = r.shuffle([a0, b0]), P = vert ? [s, o] : [o, s], Q = vert ? [t, o] : [o, t], ax = vert ? 'x-axis' : 'y-axis';
        return ask(r, { q: `P is reflected in a mirror line. Its image is Q. The line is ${vert ? 'vertical' : 'horizontal'}. Which number on the ${ax} does it go through?`, diagram: plane(`A grid with points P at ${co(P)} and Q at ${co(Q)}`, (d) => { dot(d, P, 'P'); dot(d, Q, 'Q'); }), a: String(v),
          why: `The line is halfway between P and Q. The gap is ${2 * g}, half of it is ${g}, and ${a0} + ${g} = ${v}.` },
        [['gave-half-the-gap', String(g), `${g} is half of the gap. Count ${g} from P or Q to find the line, not from 0.`], ['gave-the-gap', String(2 * g), `${2 * g} is how far apart P and Q are. The line is halfway between them.`], g > 1 ? ['not-halfway', String(v + 1), `This is not halfway. It is ${sq(g + 1)} from one point but only ${sq(g - 1)} from the other.`] : null]);
      },
    },
    spot: {
      'added-the-line-number': (r) => {
        const m = anyLine(r), o = pointFor(r, m); if (!o || o.step < 0) return null; const w = o.at(o.p[o.i] + m.v); if (!inside([w]) || o.k === m.v) return null;
        return { q: `Reflect P in the dashed mirror line.`, diagram: mirrorPic(o, m), lines: [`P is at ${co(o.p)}`, maybe(r, `The ${o.other}-coordinate stays the same`), [`The line is at ${m.v}, so P moves ${m.v} squares`], `${o.p[o.i]} + ${m.v} = ${w[o.i]}`, `The image is ${co(w)}`], got: co(w), a: co(o.q),
          why: `${m.v} is where the line is. It is not how far P moves. Count the squares from P to the line.`, fix: [`P is ${sq(o.k)} ${o.side} the line`, `${o.sum}, so the image is ${co(o.q)}`] };
      },
      'wrong-coordinate': (r) => {
        const m = anyLine(r), o = pointFor(r, m); if (!o) return null; const w = o.p.slice(); w[1 - o.i] += o.k; if (!inside([w])) return null;
        return { q: 'Reflect P in the dashed mirror line.', diagram: mirrorPic(o, m), lines: r.shuffle([`P is ${sq(o.k)} from the line`, [`The ${o.c}-coordinate stays the same`]]).concat(`${o.other} = ${o.p[1 - o.i]} + ${o.k} = ${w[1 - o.i]}`, `The image is ${co(w)}`), got: co(w), a: co(o.q),
          why: `The mirror line is ${o.i ? 'horizontal, so the point moves up or down' : 'vertical, so the point moves left or right'}. The ${o.c}-coordinate changes.`, fix: [`The ${o.other}-coordinate stays the same`, `${o.c} = ${o.sum}, so the image is ${co(o.q)}`] };
      },
      'counted-one-too-many': (r) => {
        const m = anyLine(r), o = pointFor(r, m); if (!o) return null; const w = o.at(o.q[o.i] + o.step); if (!inside([w])) return null;
        return { q: 'Reflect P in the dashed mirror line.', diagram: mirrorPic(o, m), lines: [maybe(r, `The ${o.other}-coordinate stays the same`), [`P is ${o.k + 1} squares from the line`], `${m.v} ${o.step > 0 ? '+' : '−'} ${o.k + 1} = ${w[o.i]}`, `The image is ${co(w)}`], got: co(w), a: co(o.q),
          why: `From ${o.p[o.i]} to ${m.v} is ${sq(o.k)}. Count the squares you move, not the grid lines.`, fix: [`P is ${sq(o.k)} from the line`, `${o.sum}, so the image is ${co(o.q)}`] };
      },
      'counted-from-the-point': (r) => {
        const m = anyLine(r), o = pointFor(r, m, 2); if (!o) return null; const w = o.at(m.v);
        return { q: `Reflect P in the dashed mirror line.`, diagram: mirrorPic(o, m), lines: [`P is ${sq(o.k)} from the line`, maybe(r, `The ${o.other}-coordinate stays the same`), [`The image is ${sq(o.k)} from P`], `${o.p[o.i]} ${o.step > 0 ? '+' : '−'} ${o.k} = ${m.v}`, `The image is ${co(w)}`], got: co(w), a: co(o.q),
          why: `${co(w)} is on the mirror line. The image must be ${sq(o.k)} past the line, on the other side.`, fix: [`The image is ${sq(o.k)} from the line, on the other side`, `${o.sum}, so the image is ${co(o.q)}`] };
      },
      'half-the-gap': (r) => {
        const vert = r.chance(0.5), a0 = r.int(1, 6), g = r.int(1, 4), b0 = a0 + 2 * g, o = r.int(1, 7), v = a0 + g; if (b0 > (vert ? 10 : 8)) return null; const P = vert ? [a0, o] : [o, a0], Q = vert ? [b0, o] : [o, b0], ax = vert ? 'x-axis' : 'y-axis';
        return { q: `P ${co(P)} is reflected onto Q ${co(Q)}. Where is the mirror line?`, diagram: plane(`A grid with points P at ${co(P)} and Q at ${co(Q)}`, (d) => { dot(d, P, 'P'); dot(d, Q, 'Q'); }), lines: [maybe(r, `The line is ${vert ? 'vertical' : 'horizontal'}`), `The gap is ${b0} − ${a0} = ${2 * g}`, `Half of ${2 * g} is ${g}`, [`The line goes through ${g} on the ${ax}`]], got: `through ${g} `, a: `through ${v} `,
          why: `The line is ${sq(g)} from P, not ${sq(g)} from 0.`, fix: [`${a0} + ${g} = ${v}`, `The line goes through ${v} on the ${ax}`] };
      },
      'point-on-the-line': (r) => {
        const m = r.chance(0.6) ? { t: 'x', v: r.int(2, 5) } : { t: 'y', v: r.int(2, 4) }, i = m.t === 'x' ? 0 : 1, z = r.int(1, 7), p = i ? [z, m.v] : [m.v, z], w = i ? [z, 2 * m.v] : [2 * m.v, z];
        return { q: `Reflect P in the dashed mirror line.`, diagram: plane(`A grid with a point P at ${co(p)} and ${lineName(m)}`, (d) => { mirror(d, m); dot(d, p, 'P'); }), lines: [maybe(r, `P is at ${co(p)}`), [`P is ${m.v} squares from the line`], `${m.v} + ${m.v} = ${2 * m.v}`, `The image is ${co(w)}`], got: co(w), a: co(p),
          why: 'P is on the mirror line, so it is 0 squares from it. It does not move.', fix: ['P is on the line, so it stays where it is', `The image is ${co(p)}`] };
      },
    },
  });

  /* ---------- 5.05.03 Rotational symmetry ---------- */
  const TURNS = [30, 36, 40, 45, 60, 72, 90, 120, 180];
  /** half the time, only the wrong numbers that are too big (if there are two), so the right one is not always in the middle */
  const high = (r, all, v) => { const b = all.filter((m) => m[0] > v); return b.length > 1 && r.chance(0.6) ? b : all; };
  play('5.05.03', {
    quick: {
      'order-of-a-shape': (r) => {
        const s = r.pick(SYM);
        return ask(r, { q: 'What is the order of rotational symmetry of this shape?', diagram: drawn(s, r.int(0, 3)), a: String(s.order), why: orderWhy(s) }, high(r, s.mo, s.order).map(([v, t, f]) => [t, String(v), f]));
      },
      'turn-to-order': (r) => {
        const t = r.pick(TURNS), k = 360 / t;
        return ask(r, { q: `The smallest turn that makes a shape look exactly the same is ${t}°. What is its order of rotational symmetry?`, a: String(k), why: `Order = 360° ÷ smallest turn. 360 ÷ ${t} = ${k}.` },
          [180 % t === 0 ? ['used-half-turn', String(180 / t), `This is 180 ÷ ${t}. A full turn is 360°, not 180°.`] : null, r.chance(0.4) || 180 % t || k < 3 ? ['counted-the-start', String(k + 1), START[1]] : null, k > 2 ? ['missed-the-full-turn', String(k - 1), `It fits ${k - 1} times before the full turn, but the full turn counts too.`] : null]);
      },
      'order-to-turn': (r) => {
        const k = r.pick([2, 3, 4, 5, 6, 9, 10]), t = 360 / k, who = r.chance(0.5) && k > 4 ? `A regular ${PN[k]} is turned about its centre. What is the smallest turn that makes it look exactly the same?` : `A shape has rotational symmetry of order ${k}. What is the smallest turn that makes it look exactly the same?`;
        return ask(r, { q: who, a: `${t}°`, why: `Angle of each turn = 360° ÷ order. 360 ÷ ${k} = ${t}.` },
          [['used-half-turn', `${180 / k}°`, `This is 180 ÷ ${k}. A full turn is 360°, so divide 360 by ${k}.`], 360 % (k + 1) === 0 ? ['counted-the-start', `${360 / (k + 1)}°`, `This divides 360 by ${k + 1}. The start position is not an extra fit.`] : null, k > 2 && 360 % (k - 1) === 0 ? ['missed-the-full-turn', `${360 / (k - 1)}°`, `This divides 360 by ${k - 1}. The full turn counts as a fit too, so divide by ${k}.`] : null]);
      },
      'lines-and-order': (r) => {
        const s = r.pick(SYM.filter((x) => !/regular|plus/.test(x.name))), T = (l, o) => `${l} ${l === 1 ? 'line' : 'lines'}, order ${o}`, [wl, tl, fl] = r.pick(s.ml), [wo, to, fo] = r.pick(s.mo), both = r.chance(0.5);
        return ask(r, { q: 'How many lines of symmetry does this shape have, and what is its order of rotational symmetry?', diagram: drawn(s, 0), a: T(s.lines, s.order), why: `Lines: ${s.lw}. Order: ${s.ow}.` },
          [[tl, T(wl, s.order), `The order is right, but the lines are not. ${fl}`], [to, T(both ? wl : s.lines, wo), both ? `Neither number is right. ${fo}` : `The lines are right, but the order is not. ${fo}`]]);
      },
      'which-shape': (r) => {
        const v = r.pick([1, 2, 2, 3, 4]), Q = whichShape(r, 'order', 'mo', v, orderWhy, (s) => `This has order ${s.order}.`);
        return Q && Object.assign(Q, { q: `Which shape has rotational symmetry of order ${v}?`.replace('has rotational symmetry of order 1', 'has order of rotational symmetry 1') });
      },
      'which-letter': (r) => {
        const a = r.pick(['N', 'S', 'Z', 'H']), v = r.pick(['A', 'M', 'T', 'U', 'V', 'W', 'Y']), h = r.pick(['C', 'D', 'E']), up = { M: 'It looks like a W', W: 'It looks like an M' }[v] || 'It is upside down';
        return { q: 'Which of these capital letters looks exactly the same after a half turn?', a,
          x: [['fold-not-turn', v, `${v} has a line of symmetry, but that is folding, not turning. ${up} after a half turn.`], ['fold-not-turn', h, `${h} has a line of symmetry, but that is folding, not turning. It faces the other way after a half turn.`]],
          why: `Turn ${a} upside down and it still looks like ${a}. It has rotational symmetry of order 2.` };
      },
    },
    spot: {
      'counted-the-start': (r) => {
        const s = r.pick(SYM.filter((x) => x.order > 1)), k = s.order, t = 360 / k;
        return { q: 'Write the order of rotational symmetry of this shape.', diagram: drawn(s, r.int(0, 3)), lines: [`It fits after every ${t}° turn`, maybe(r, `360 ÷ ${t} = ${k}`), ['The start position is one more fit'], `Order = ${k} + 1 = ${k + 1}`], got: String(k + 1), a: String(k),
          why: 'The full turn brings the shape back to the start. That is already counted.', fix: [`360 ÷ ${t} = ${k}`, `Order = ${k}`] };
      },
      'quarter-turns': (r) => {
        const s = r.pick(['rectangle', 'rhombus', 'parallelogram', 'S shape'].map(byName));
        return { q: 'Write the order of rotational symmetry of this shape.', diagram: drawn(s, r.int(0, 3)), lines: [maybe(r, 'A full turn is 360°'), [r.pick(['It fits after every 90° turn', 'It looks the same after a quarter turn'])], 'Order = 360 ÷ 90 = 4'], got: '4', a: '2',
          why: 'Turn it by 90° and it does not fit. The first fit is after a half turn, 180°.', fix: ['It fits after every 180° turn', 'Order = 360 ÷ 180 = 2'] };
      },
      'used-half-turn': (r) => {
        const t = r.pick([10, 12, 18, 20, 30, 36, 45, 60, 90]), k = 180 / t;
        return { q: `The smallest turn that makes a shape look exactly the same is ${t}°. What is its order of rotational symmetry?`, lines: [maybe(r, 'Order = full turn ÷ smallest turn'), ['A full turn is 180°'], `180 ÷ ${t} = ${k}`, `Order = ${k}`], got: String(k), a: String(2 * k),
          why: '180° is only a half turn. A full turn is 360°.', fix: ['A full turn is 360°', `Order = 360 ÷ ${t} = ${2 * k}`] };
      },
      'lines-give-the-order': (r) => {
        const s = r.pick([['parallelogram', 1], ['S shape', 1], ['N'], ['S'], ['Z']]), t = r.int(0, 3), nm = s[0].length > 1 ? 'this shape' : `the letter ${s[0]}`;
        return { q: `Write the order of rotational symmetry of ${nm}.`, ...(s[1] ? { diagram: drawn(byName(s[0]), t) } : {}), lines: ['No fold makes the halves match', maybe(r, 'It has 0 lines of symmetry'), ['So it only fits after a full turn'], 'Order = 1'], got: '1', a: '2',
          why: 'Folding and turning are different. This shape has no lines of symmetry, but it does fit after a half turn.', fix: ['It fits after a half turn and a full turn', 'Order = 2'] };
      },
      'order-1-is-none': (r) => {
        const s = r.pick(['kite', 'isosceles triangle', 'isosceles trapezium', 'right-angled triangle', 'L shape'].map(byName));
        return { q: 'Does this shape have rotational symmetry?', diagram: drawn(s, r.int(0, 3)), lines: ['It fits after a full turn', maybe(r, 'It does not fit after a half turn'), 'It fits 1 time, so it is order 1', ['Order 1 means it has rotational symmetry'], 'Answer: yes'], got: 'yes', a: 'no',
          why: 'Every shape fits after a full turn. Order 1 means there is no rotational symmetry.', fix: ['Order 1 means no rotational symmetry', 'Answer: no'] };
      },
    },
  });

  /* ---------- 5.05.04 Plotting coordinates ---------- */
  const onePoint = (p, s = 'A') => plane(`A grid with a point ${s}`, (d) => dot(d, p, s));
  const upAlong = (p) => `${p[0]} along and ${p[1]} up`;
  /** a square with its bottom side given, or null if it does not fit on the grid */
  const squareOn = (r) => { const s = r.int(2, 6), a = r.int(1, 8 - s), b = r.int(1, 8 - s); return { s, a, b, left: r.chance(0.5) }; };
  /** two points level with each other or one above the other */
  const pair = (r) => { const h = r.chance(0.5), a = r.int(1, 6), g = r.int(1, 4), z = r.int(1, h ? 8 : 9), at = (v) => (h ? [v, z] : [z, v]); return a + 2 * g > (h ? 10 : 8) ? null : { h, a, g, z, at, c: h ? 'x' : 'y', o: h ? 'y' : 'x' }; };
  play('5.05.04', {
    quick: {
      'read-a-point': (r) => {
        const p = [r.int(0, 9), r.int(0, 7)], s = r.pick(['A', 'B', 'P', 'K']), axis = !p[0] || !p[1]; if (p[0] === p[1] || (axis && r.chance(0.3))) return null;
        return ask(r, { q: `What are the coordinates of ${s}?`, diagram: onePoint(p, s), a: co(p), why: `Start at (0, 0). ${s} is ${upAlong(p)}, so it is ${co(p)}.` },
          [['swapped-coordinates', co([p[1], p[0]]), `This is ${p[1]} along and ${p[0]} up. Go along the x-axis first, then up.`], ['counted-from-1', co([p[0] + 1, p[1] + 1]), 'This starts counting at 1. The corner of the grid is (0, 0), so start at 0.'], ['counted-from-1', co(r.chance(0.5) ? [p[0] + 1, p[1]] : [p[0], p[1] + 1]), `One of the numbers is 1 too big. ${s} is ${upAlong(p)}.`]]);
      },
      'which-letter': (r) => {
        const p = [r.int(2, 8), r.int(2, 7)], b = [p[1], p[0]], c = [p[0] - 1, p[1] - 1]; if (!inside([b]) || Math.abs(p[0] - p[1]) < 2) return null; const L = r.shuffle(['P', 'Q', 'R']);
        return { q: `Which point is at ${co(p)}?`, diagram: plane('A grid with three points, P, Q and R', (d) => [p, b, c].forEach((q, i) => dot(d, q, L[i], i < 2, i < 2))), a: L[0],
          x: [['swapped-coordinates', L[1], `${L[1]} is ${upAlong(b)}, so it is ${co(b)}. Go along first, then up.`], ['counted-from-1', L[2], `${L[2]} is ${upAlong(c)}. Start counting at 0, not at 1.`]], why: `Go ${upAlong(p)} from (0, 0). That is point ${L[0]}.` };
      },
      'on-an-axis': (r) => {
        const k = r.int(2, 9), x = r.chance(0.5), P = x ? [k, 0] : [0, k], third = r.chance(0.5);
        return { q: `Which point is on the ${x ? 'x' : 'y'}-axis?`, a: co(P),
          x: [['mixed-up-the-axes', co([P[1], P[0]]), `This is on the ${x ? 'y' : 'x'}-axis. It is ${x ? `0 along and ${k} up` : `${k} along and 0 up`}.`], third ? ['axis-starts-at-1', co(x ? [k, 1] : [1, k]), `This is 1 square ${x ? 'above the x-axis' : 'to the right of the y-axis'}. On the ${x ? 'x' : 'y'}-axis, ${x ? 'y' : 'x'} = 0.`] : ['same-number-twice', co([k, k]), `This is ${upAlong([k, k])}, so it is not on an axis.`]],
          why: `Points on the ${x ? 'x' : 'y'}-axis have ${x ? 'y' : 'x'} = 0.` };
      },
      'fourth-corner': (r) => {
        const x1 = r.int(1, 4), x2 = x1 + r.int(2, 5), y1 = r.int(1, 3), y2 = y1 + r.int(2, 5), C = [[x1, y1], [x1, y2], [x2, y2], [x2, y1]], k = r.int(1, 3), a = C[k], given = r.shuffle(C.filter((_, i) => i !== k)), wx = k > 1 ? [x2 - x1, a[1]] : null, wy = k < 3 ? [a[0], y2 - y1] : null, has = (p) => C.some((c) => String(c) === String(p)); if (y2 > 8) return null;
        const len = [wx, wy].filter((p) => p && !has(p))[0], cont = [a[0] === x1 ? 2 * x2 - x1 : a[0], a[1] === y1 ? 2 * y2 - y1 : a[1]]; if (!len || has([a[1], a[0]])) return null;
        return ask(r, { q: `Three corners of a rectangle are at ${co(given[0])}, ${co(given[1])} and ${co(given[2])}. Its sides are vertical and horizontal. Where is the fourth corner?`, a: co(a), why: `The x-coordinates are ${x1} and ${x2}. The y-coordinates are ${y1} and ${y2}. The pair not used yet is ${co(a)}.` },
          [['swapped-coordinates', co([a[1], a[0]]), 'The two numbers are the wrong way round. Write x first, then y.'], ['used-a-length', co(len), `This uses the length of a side as a coordinate. The corner must line up with two of the other corners.`], k !== 2 && inside([cont]) ? ['wrong-side', co(cont), 'This is on the wrong side of the other corners, so the shape is not a rectangle.'] : null]);
      },
      'halfway': (r) => {
        const o = pair(r); if (!o || o.a === o.g || o.a === 2 * o.g) return null; const { a, g, z, at } = o, m = a + g;
        return ask(r, { q: `P is at ${co(at(a))} and Q is at ${co(at(a + 2 * g))}. Which point is exactly halfway between P and Q?`, a: co(at(m)), why: `${o.o} stays as ${z}. The gap is ${2 * g}, half of it is ${g}, and ${a} + ${g} = ${m}.` },
          [['gave-half-the-gap', co(at(g)), `${g} is half of the gap. Add it to ${a}.`], ['gave-the-gap', co(at(2 * g)), `${2 * g} is the whole gap between P and Q. Halve it, then add it to ${a}.`], ['swapped-coordinates', co(at(m).reverse()), 'The two numbers are the wrong way round. Write x first, then y.'], g > 1 ? ['not-halfway', co(at(m + 1)), `This is closer to Q than to P.`] : null]);
      },
      'corner-of-a-square': (r) => {
        const { s, a, b, left } = squareOn(r), x = left ? a : a + s, A = [x, b + s];
        return ask(r, { q: `A square has its bottom corners at ${co([a, b])} and ${co([a + s, b])}. Where is its top ${left ? 'left' : 'right'} corner?`, a: co(A), why: `The sides are ${a + s} − ${a} = ${s} squares long. Go ${s} up from ${co([x, b])}: ${b} + ${s} = ${b + s}.` },
          [s > b ? ['used-the-length', co([x, s]), `The side is ${s} squares long, but the bottom is at ${b}. Go up ${s} from there.`] : null, ['counted-one-too-many', co([x, b + s + 1]), `From ${a} to ${a + s} is ${s} squares, not ${s + 1}.`], b + s === a + s || b + s === a ? null : ['swapped-coordinates', co([b + s, x]), 'The two numbers are the wrong way round. Write x first, then y.'], ['copied-the-x', co([x, a + s]), `This uses ${a + s} from the x-coordinates. Work out how far up the corner is.`]]);
      },
    },
    spot: {
      'up-first': (r) => {
        const p = [r.int(1, 9), r.int(1, 7)]; if (p[0] === p[1]) return null; const w = [p[1], p[0]];
        return { q: 'Write the coordinates of A.', diagram: onePoint(p), lines: [`A is ${upAlong(p)}`, ['The first number is how far up'], maybe(r, `First ${p[1]}, then ${p[0]}`), `A is at ${co(w)}`], got: co(w), a: co(p),
          why: 'The first number is how far along. The second number is how far up.', fix: ['The first number is how far along', `A is at ${co(p)}`] };
      },
      'point-on-an-axis': (r) => {
        const k = r.int(1, 8), onY = r.chance(0.5), p = onY ? [0, k] : [k, 0], w = [p[1], p[0]], n = onY ? 'y' : 'x', o = onY ? 'x' : 'y';
        return { q: 'Write the coordinates of A.', diagram: onePoint(p), lines: [`A is on the ${n}-axis`, maybe(r, `It is ${k} ${onY ? 'up' : 'along'}`), [`On the ${n}-axis, ${n} = 0`], `A is at ${co(w)}`], got: co(w), a: co(p),
          why: `On the ${n}-axis, ${o} = 0. The point is ${upAlong(p)}.`, fix: [`On the ${n}-axis, ${o} = 0`, `A is at ${co(p)}`] };
      },
      'counted-from-1': (r) => {
        const p = [r.int(1, 8), r.int(1, 7)], k = r.int(0, 1), w = p.slice(); w[k]++; const L = [`It is ${w[0]} along`, `It is ${w[1]} up`]; L[k] = [L[k]];
        return { q: 'Write the coordinates of A.', diagram: onePoint(p), lines: [maybe(r, 'Go along first, then up'), ...L, `A is at ${co(w)}`], got: co(w), a: co(p),
          why: `A is ${p[k]} ${k ? 'up' : 'along'}. The axis is 0, so do not count it as 1.`, fix: [`It is ${p[0]} along and ${p[1]} up`, `A is at ${co(p)}`] };
      },
      'length-as-coordinate': (r) => {
        const { s, a, b, left } = squareOn(r), x = left ? a : a + s; if (s <= b) return null;
        return { q: `The bottom corners of a square are ${co([a, b])} and ${co([a + s, b])}. Find its top ${left ? 'left' : 'right'} corner.`, lines: [`Side = ${a + s} − ${a} = ${s} squares`, maybe(r, `The x-coordinate is ${x}`), [`The top of the square is at y = ${s}`], `The corner is ${co([x, s])}`], got: co([x, s]), a: co([x, b + s]),
          why: `The bottom of the square is at y = ${b}, not at 0. Go up ${s} from there.`, fix: [`${b} + ${s} = ${b + s}`, `The corner is ${co([x, b + s])}`] };
      },
      'halfway': (r) => {
        const o = pair(r); if (!o || o.a === o.g) return null; const { a, g, z, at } = o;
        return { q: `Find the point halfway between ${co(at(a))} and ${co(at(a + 2 * g))}.`, lines: [maybe(r, `The ${o.o}-coordinate stays as ${z}`), `The gap is ${a + 2 * g} − ${a} = ${2 * g}`, `Half of ${2 * g} is ${g}`, [`So ${o.c} = ${g}`], `The point is ${co(at(g))}`], got: co(at(g)), a: co(at(a + g)),
          why: `${g} is half of the gap. Count ${g} from ${co(at(a))}, not from 0.`, fix: [`${o.c} = ${a} + ${g} = ${a + g}`, `The point is ${co(at(a + g))}`] };
      },
      'side-too-long': (r) => {
        const { s, a, b, left } = squareOn(r), x = left ? a : a + s;
        return { q: `The bottom corners of a square are ${co([a, b])} and ${co([a + s, b])}. Find its top ${left ? 'left' : 'right'} corner.`, lines: [[`From ${a} to ${a + s} is ${s + 1} squares`], maybe(r, `The x-coordinate is ${x}`), `${b} + ${s + 1} = ${b + s + 1}`, `The corner is ${co([x, b + s + 1])}`], got: co([x, b + s + 1]), a: co([x, b + s]),
          why: `This counts the grid lines, not the squares between them. ${a + s} − ${a} = ${s}.`, fix: [`From ${a} to ${a + s} is ${s} squares`, `${b} + ${s} = ${b + s}, so the corner is ${co([x, b + s])}`] };
      },
    },
  });

  /* ---------- 5.05.05 Translating shapes on a grid ---------- */
  /* corners, then the place for the letter */
  const SHAPES = [[[0, 0], [2, 0], [0, 3], [0.62, 0.95]], [[0, 0], [2, 0], [2, 3], [1.38, 0.95]], [[0, 0], [3, 0], [3, 1], [0, 1], [1.5, 0.5]], [[0, 0], [2, 0], [2, 1], [1, 1], [1, 3], [0, 3], [0.5, 0.6]], [[0, 0], [3, 0], [0, 2], [0.95, 0.62]], [[0, 0], [2, 0], [1, 3], [1, 0.95]]];
  /** a shape { c: corners, l: letter place }, turned and flipped at random, bottom left at (0, 0) */
  function shape(r, only) { let s = turned(r.pick(only || SHAPES), r.int(0, 3)); if (r.chance(0.5)) s = s.map(([x, y]) => [-x, y]); const [a, , b] = box(s.slice(0, -1)); return s.map(([x, y]) => [x - a, y - b]); }
  const shift = (s, v) => s.map((p) => add(p, v));
  const ink = (d, s, name, fill) => { d.poly(s.slice(0, -1).map(([x, y]) => [X(x), Y(y)]), { fill: fill || FILL, w: 0.5 }); if (name) { const c = s[s.length - 1]; d.text(`**${name}**`, X(c[0]), Y(c[1]), { size: 7.5 }); } };
  /** shape A moved to B on the grid without overlapping; sx, sy = moves that may be zero */
  function slide(r, straight) {
    const s = shape(r), [, w, , h] = box(s.slice(0, -1)); let dx = r.nz(-6, 6), dy = r.nz(-5, 5); if (straight) { if (r.chance(0.5)) dy = 0; else dx = 0; }
    const A = shift(s, [r.int(0, X1 - w), r.int(0, Y1 - h)]), B = shift(A, [dx, dy]); if (!inside(B) || (Math.abs(dx) < w + 1 && Math.abs(dy) < h + 1)) return null;
    return { A, B, dx, dy, w, h, diagram: plane('A grid with shape A and its image, shape B', (d) => { ink(d, A, 'A'); ink(d, B, 'B', FILL2); }) };
  }
  /** a small picture on squared paper without numbers */
  const squares = (cols, rows, u, alt, more) => ({ w: cols * u + 2, h: rows * u + 2, alt, draw: (d) => { d.grid(1, 1, cols * u, rows * u, u, { color: [175, 183, 196] }); more(d, ([x, y]) => [1 + x * u, 1 + (rows - y) * u]); } });
  const ODD = [SHAPES[0], SHAPES[1], SHAPES[3], SHAPES[4]]; // look different after a flip or a half turn
  const flipX = (s) => { const [a, b] = box(s.slice(0, -1)); return s.map(([x, y]) => [a + b - x, y]); }, flipY = (s) => { const [, , a, b] = box(s.slice(0, -1)); return s.map(([x, y]) => [x, a + b - y]); };
  const change = (v, k) => `${v} ${k > 0 ? '+' : '−'} ${Math.abs(k)} = ${v + k}`;
  play('5.05.05', {
    quick: {
      'move-a-point': (r) => {
        const p = [r.int(2, 8), r.int(2, 7)], dx = r.nz(-5, 5), dy = r.nz(-5, 5), a = add(p, [dx, dy]), W = (v) => (v[0] >= 0 && v[1] >= 0 ? co(v) : co(a)); if (a[0] < 0 || a[1] < 0) return null;
        return ask(r, { q: `The point ${co(p)} is translated ${move(dx, dy)}. Where is it now?`, a: co(a), why: `x: ${change(p[0], dx)}. y: ${change(p[1], dy)}.` },
          [Math.abs(dx) !== Math.abs(dy) ? ['mixed-up-x-and-y', W(add(p, [dy, dx])), 'Left and right change the x-coordinate. Up and down change the y-coordinate.'] : null, ['wrong-direction', W(add(p, [dx, -dy])), `The point moves ${dy > 0 ? 'up, so add to' : 'down, so subtract from'} the y-coordinate.`], ['wrong-direction', W(add(p, [-dx, dy])), `The point moves ${dx > 0 ? 'right, so add to' : 'left, so subtract from'} the x-coordinate.`]]);
      },
      'describe-the-move': (r) => {
        const o = slide(r); if (!o) return null; const { dx, dy, w, h } = o, gx = Math.abs(dx) - w, gy = Math.abs(dy) - h, sg = Math.sign, a = move(dx, dy);
        return ask(r, { q: 'Which translation moves shape A to shape B?', diagram: o.diagram, a, why: `Pick one corner of A, ${co(o.A[0])}, and find the same corner of B, ${co(o.B[0])}. It has moved ${a}.` },
          [['moved-b-to-a', move(-dx, -dy), 'This moves B to A. Start at A and count to B.'], gx > 0 || gy > 0 ? ['counted-the-gap', move(gx > 0 ? sg(dx) * gx : dx, gy > 0 ? sg(dy) * gy : dy), 'This counts the gap between the shapes. Count how far one corner moves.'] : null, Math.abs(dx) !== Math.abs(dy) ? ['mixed-up-x-and-y', move(sg(dx) * Math.abs(dy), sg(dy) * Math.abs(dx)), 'The numbers are the wrong way round. Count left or right first, then up or down.'] : null]);
      },
      'same-move': (r) => {
        const P = [r.int(1, 6), r.int(1, 6)], dx = r.nz(-4, 5), dy = r.nz(-4, 4), Q = add(P, [r.int(1, 3), r.int(-2, 3)]), p2 = add(P, [dx, dy]), q2 = add(Q, [dx, dy]); if ([P, Q, p2, q2].flat().some((v) => v < 0) || String(Q) === String(p2)) return null; const back = add(Q, [-dx, -dy]);
        return ask(r, { q: `A shape is translated. Its corner ${co(P)} moves to ${co(p2)}. Where does its corner ${co(Q)} move to?`, a: co(q2), why: `The translation is ${move(dx, dy)}. Every corner moves the same way, so ${co(Q)} moves to ${co(q2)}.` },
          [back.every((v) => v >= 0) ? ['moved-the-wrong-way', co(back), `This moves ${move(-dx, -dy)}. Look at how ${co(P)} moves.`] : null, ['only-changed-x', co([q2[0], Q[1]]), 'Only the x-coordinate has changed. The y-coordinate must change too.'], ['only-changed-y', co([Q[0], q2[1]]), 'Only the y-coordinate has changed. The x-coordinate must change too.']]);
      },
      'which-picture': (r) => {
        const s = shape(r, ODD), [, w, , h] = box(s.slice(0, -1)), cols = 9, rows = 5, dx = r.int(w + 1, cols - w), A = shift(s, [r.int(0, cols - w - dx), r.int(0, rows - h)]), ys = r.int(0, rows - h) - box(A.slice(0, -1))[2], B = shift(A, [dx, ys]);
        const [L, R] = r.chance(0.5) ? ['A', 'B'] : ['B', 'A'], pic = (T) => squares(cols, rows, 4.4, 'Two shapes, A and B, on a grid', (d, at) => [[A, L], [T, R]].forEach(([Z, nm]) => { d.poly(Z.slice(0, -1).map(at), { fill: nm === 'A' ? FILL : FILL2, w: 0.5 }); const c = at(Z[Z.length - 1]); d.text(`**${nm}**`, c[0], c[1], { size: 7.5 }); }));
        return { q: 'Which picture shows a translation of shape A onto shape B?', a: 'B is the same way round as A', form: true,
          x: [['reflected', 'B is flipped', 'Shape A has been flipped over. That is a reflection. A translation only slides the shape.'], ['turned', 'B is turned round', 'Shape A has been turned. A translation only slides the shape.']], pics: [pic(B), pic(flipX(B)), pic(flipX(flipY(B)))], why: 'A translation slides a shape. It does not turn or flip.' };
      },
      'two-moves': (r) => {
        const a = r.int(1, 6), c = r.int(1, 7), b = r.int(1, 5), up = r.chance(0.5), left = r.chance(0.5) ? -1 : 1; if (a === c) return null; const net = left * (a - c), T = (x) => move(x, up ? b : -b), dir = (s) => (s > 0 ? 'right' : 'left'); // first a one way, later c back
        return ask(r, { q: `A shape moves ${move(left * a, up ? b : -b)}. Then it moves ${sq(c)} ${dir(-left)}.\nWhich single translation does the same job?`, a: T(net), why: `${Math.max(a, c)} − ${Math.min(a, c)} = ${Math.abs(net)}, and it moves further ${dir(net)}. So it is ${T(net)}.` },
          [['added-opposite-moves', T(-left * (a + c)), `Left and right are opposite moves, so subtract them. Do not add ${a} and ${c}.`], ['wrong-direction', T(-net), `It moves ${a} ${dir(left)} and ${c} ${dir(-left)}, so it ends up further ${dir(net)}.`], ['used-last-move-only', T(-left * c), `This leaves out the first move, ${a} ${dir(left)}.`]]);
      },
      'undo-the-move': (r) => {
        const dx = r.nz(-7, 7), dy = r.nz(-7, 7); if (Math.abs(dx) === Math.abs(dy)) return null;
        return ask(r, { q: `Shape A is translated ${move(dx, dy)} to make shape B. Which translation moves B back to A?`, a: move(-dx, -dy), why: `Do the opposite of each move: ${dx > 0 ? 'right becomes left' : 'left becomes right'}, and ${dy > 0 ? 'up becomes down' : 'down becomes up'}.` },
          [['changed-one-direction', move(-dx, dy), `Only ${dx > 0 ? 'right' : 'left'} was changed. ${dy > 0 ? 'Up' : 'Down'} must change as well.`], ['changed-one-direction', move(dx, -dy), `Only ${dy > 0 ? 'up' : 'down'} was changed. ${dx > 0 ? 'Right' : 'Left'} must change as well.`], ['swapped-the-numbers', move(-Math.sign(dx) * Math.abs(dy), -Math.sign(dy) * Math.abs(dx)), 'The directions are right, but the two numbers have been swapped.']]);
      },
    },
    spot: {
      'wrong-direction': (r) => {
        const p = [r.int(3, 8), r.int(3, 7)], dx = r.nz(-3, 5), dy = r.nz(-3, 5), i = r.int(0, 1), D = [dx, dy], W = D.slice(); W[i] = -W[i]; const a = add(p, D), w = add(p, W); if (w.some((v) => v < 0)) return null;
        const name = (k) => (k ? (dy > 0 ? 'Up' : 'Down') : dx > 0 ? 'Right' : 'Left'), say = (k, up) => `${name(k)} ${Math.abs(D[k])}: ${'xy'[k]} gets ${up ? 'bigger' : 'smaller'}`;
        const L = i ? [`x: ${change(p[0], dx)}`, [say(1, dy < 0)], `y: ${change(p[1], W[1])}`] : [[say(0, dx < 0)], `x: ${change(p[0], W[0])}`, `y: ${change(p[1], dy)}`];
        return { q: `Translate the point ${co(p)} ${move(dx, dy)}.`, lines: [...L, `The new point is ${co(w)}`], got: co(w), a: co(a),
          why: `${['Right means add to x. Left means subtract from x.', 'Up means add to y. Down means subtract from y.'][i]}`, fix: [`x: ${change(p[0], dx)} and y: ${change(p[1], dy)}`, `The new point is ${co(a)}`] };
      },
      'mixed-up-x-and-y': (r) => {
        const p = [r.int(1, 6), r.int(1, 6)], dx = r.nz(-3, 5), dy = r.nz(-3, 5), a = add(p, [dx, dy]), w = add(p, [dy, dx]); if (Math.abs(dx) === Math.abs(dy) || [...a, ...w].some((v) => v < 0)) return null;
        return { q: `Translate the point ${co(p)} ${move(dx, dy)}.`, lines: [[r.pick([`${dx > 0 ? 'Right' : 'Left'} changes the y-coordinate`, 'Left and right change the y-coordinate'])], `y: ${change(p[1], dx)}`, `x: ${change(p[0], dy)}`, `The new point is ${co(w)}`], got: co(w), a: co(a),
          why: 'Left and right change the x-coordinate. Up and down change the y-coordinate.', fix: [`x: ${change(p[0], dx)} and y: ${change(p[1], dy)}`, `The new point is ${co(a)}`] };
      },
      'counted-the-gap': (r) => {
        const o = slide(r, true); if (!o) return null; const { dx, dy } = o, g = dx ? Math.abs(dx) - o.w : Math.abs(dy) - o.h, w = move(Math.sign(dx) * g, Math.sign(dy) * g), a = move(dx, dy); if (g < 1) return null;
        return { q: 'Describe the translation that moves shape A to shape B.', diagram: o.diagram, lines: [maybe(r, `B is ${dx ? (dx > 0 ? 'to the right of' : 'to the left of') : dy > 0 ? 'above' : 'below'} A`), `The gap between A and B is ${sq(g)}`, [`So each corner moves ${sq(g)}`], `The translation is ${w}`], got: w, a,
          why: 'The gap is not how far the shape moves. Count how far one corner moves.', fix: [`${co(o.A[0])} moves to ${co(o.B[0])}`, `The translation is ${a}`] };
      },
      'one-corner-wrong': (r) => {
        const p = [r.int(1, 5), r.int(1, 5)], w = r.int(2, 3), h = r.int(2, 3), T = [p, add(p, [w, 0]), add(p, [0, h])], dx = r.nz(-3, 4), dy = r.nz(-3, 4), I = T.map((c) => add(c, [dx, dy])), k = r.int(0, 2), i = r.int(0, 1), B = I.map((c) => c.slice()); if (I.flat().some((v) => v < 0)) return null; B[k][i] = T[k][i];
        return { q: `A triangle has corners ${list(T)}. Translate it ${move(dx, dy)}.`, lines: [...T.map((c, j) => (j === k ? [`${co(c)} → ${co(B[j])}`] : `${co(c)} → ${co(B[j])}`)), `New corners: ${list(B)}`], got: list(B), a: list(I),
          why: `The ${'xy'[i]}-coordinate of ${co(T[k])} did not change. Every corner must move the same way.`, fix: [`${co(T[k])} → ${co(I[k])}`, `New corners: ${list(I)}`] };
      },
      'wrong-corner': (r) => {
        const o = slide(r); if (!o) return null; const { A, B, dx, dy } = o, j = r.int(1, A.length - 2), w = [B[j][0] - A[0][0], B[j][1] - A[0][1]], a = move(dx, dy); if (!w[0] || !w[1]) return null; const g = move(...w);
        return { q: 'Describe the translation that moves shape A to shape B.', diagram: o.diagram, lines: [`One corner of A is ${co(A[0])}`, [`The same corner of B is ${co(B[j])}`], maybe(r, `x: ${A[0][0]} → ${B[j][0]},  y: ${A[0][1]} → ${B[j][1]}`), `The translation is ${g}`], got: g, a,
          why: `${co(B[j])} is a different corner of the shape. The corner that matches ${co(A[0])} is ${co(B[0])}.`, fix: [`${co(A[0])} moves to ${co(B[0])}`, `The translation is ${a}`] };
      },
      'added-opposite-moves': (r) => {
        const a = r.int(1, 5), c = a + r.int(1, 5), b = r.int(1, 5), up = r.chance(0.5), ud = up ? 'up' : 'down', T = (x) => move(x, up ? b : -b), s = r.sign(), D = (v) => (v > 0 ? 'right' : 'left');
        return { q: `A shape moves ${T(-s * a)}, then ${sq(c)} ${D(s)}. Write this as one translation.`, lines: r.shuffle([`Up and down: ${sq(b)} ${ud}`, [`Left and right: ${a} + ${c} = ${sq(a + c)} ${D(s)}`]]).concat(`Altogether: ${T(s * (a + c))}`), got: T(s * (a + c)), a: T(s * (c - a)), form: true,
          why: `The shape goes ${D(-s)} and then back ${D(s)}. These are opposite moves, so subtract.`, fix: [`Left and right: ${c} − ${a} = ${c - a}`, `Altogether: ${T(s * (c - a))}`] };
      },
    },
  });

  /* ---------- 5.05.06 Reflecting shapes in mirror lines ---------- */
  /** a shape on one side of a mirror line, with its image; gap = squares between the shape and the line */
  function flip(r, only, minGap = 0) {
    const m = anyLine(r), s = shape(r, only), [, w, , h] = box(s.slice(0, -1)), A = shift(s, [r.int(0, X1 - w), r.int(0, Y1 - h)]), B = A.map((p) => refl(p, m)), i = m.t === 'x' ? 0 : 1, C = A.slice(0, -1), ds = C.map((p) => p[i] - m.v), k = Math.min(...ds.map(Math.abs));
    if (!inside(B) || !(ds.every((v) => v <= 0) || ds.every((v) => v >= 0)) || k < minGap) return null;
    return { m, A, B, C, D: B.slice(0, -1), i, k, size: i ? h : w, dir: ds.some((v) => v < 0) ? 1 : -1 };
  }
  const TRI = [SHAPES[0], SHAPES[1], SHAPES[4], SHAPES[5]];
  const steps = (o, p) => Math.abs(p[o.i] - o.m.v);
  const along = (o, k) => (o.i ? [0, k] : [k, 0]);
  const flipPic = (o) => plane(`A grid with shape A and ${lineName(o.m)}`, (d) => { mirror(d, o.m); ink(d, o.A, 'A'); });
  play('5.05.06', {
    quick: {
      'which-picture': (r) => {
        const s = shape(r, ODD), [, w, , h] = box(s.slice(0, -1)), vert = r.chance(0.6), half = vert ? 5 : 4, other = vert ? 5 : 8, g = r.int(1, half - (vert ? w : h)), z = r.int(0, other - (vert ? h : w)), flipA = vert ? flipX : flipY; if (half - (vert ? w : h) < 1) return null;
        const A = shift(s, vert ? [half - g - w, z] : [z, half - g - h]), slid = shift(A, vert ? [2 * g + w, 0] : [0, 2 * g + h]), R = flipA(slid), T = (vert ? flipY : flipX)(R), far = shift(R, vert ? [g > 1 ? -1 : 1, 0] : [0, g > 1 ? -1 : 1]); if (!inside(far.slice(0, -1), vert ? 10 : 8, vert ? 5 : 8)) return null;
        const pic = (B) => squares(vert ? 10 : 8, vert ? 5 : 8, vert ? 4 : 3.8, 'A shape, a dashed mirror line and an image', (d, at) => { d.poly(A.slice(0, -1).map(at), { fill: FILL, w: 0.5 }); d.poly(B.slice(0, -1).map(at), { fill: FILL2, w: 0.5 }); const [p, q] = (vert ? [[half, 0], [half, 5]] : [[0, half], [8, half]]).map(at); d.line(p[0], p[1], q[0], q[1], { dash: true, w: 0.7 }); });
        const bad = r.shuffle([['turned', 'image turned round', 'The image has been turned as well. Each corner must be straight across the line from its image.', T], ['wrong-distance', 'image at a different distance', 'The image is not the same distance from the line as the shape.', far]])[0];
        return { q: `The blue shape is reflected in the dashed line. Which picture is right?`, a: 'image is flipped and the same distance away', form: true, x: [['slid-not-reflected', 'image slid across', 'The shape was slid across the line, not flipped. The corner nearest the line must stay nearest.'], bad.slice(0, 3)], pics: [pic(R), pic(slid), pic(bad[3])],
          why: 'The image is flipped, and each corner is the same distance from the line on the other side.' };
      },
      'new-corners': (r) => {
        const o = flip(r, TRI, 1); if (!o) return null; const { m, C, D, i } = o, slid = C.map((p) => add(p, along(o, o.dir * (2 * o.k + o.size)))), oth = { t: i ? 'x' : 'y', v: m.v }, wrong = C.map((p) => refl(p, oth)), off = D.map((p) => add(p, along(o, o.dir)));
        return ask(r, { q: `A triangle has corners ${list(C)}. It is reflected in ${lineName(m)}. Which are the new corners?`, a: list(D), form: true, why: `${co(C[0])} is ${sq(steps(o, C[0]))} from the line, so it moves to ${co(D[0])}. The ${'yx'[i]}-coordinates do not change.` },
          [setKey(slid) !== setKey(D) ? ['slid-not-reflected', list(slid), 'Every corner has moved the same number of squares. That is a translation, not a reflection.'] : null, inside(wrong) ? ['changed-wrong-coordinate', list(wrong), `The mirror line is ${i ? 'horizontal, so x' : 'vertical, so y'} stays the same.`] : null, inside(off) ? ['counted-the-line', list(off), 'Every corner is one square too far from the line. Count the squares, not the grid lines.'] : null]);
      },
      'could-be-the-image': (r) => {
        const p = [r.int(1, 9), r.int(1, 9)], vert = r.chance(0.5), k = r.pick([1, 2, 3, 4, 5, 6, 7, 8, 9].filter((v) => v !== p[1 - +vert] && v !== p[+vert] && (v - p[1 - +vert]) % 2 === 0)), j = r.not(1, 9, [...p, k]); if (p[0] === p[1]) return null; const a = vert ? [k, p[1]] : [p[0], k], w = vert ? [p[0], k] : [k, p[1]];
        return ask(r, { q: `The point ${co(p)} is reflected in a ${vert ? 'vertical' : 'horizontal'} mirror line. Which point could be its image?`, a: co(a), why: `A ${vert ? 'vertical' : 'horizontal'} mirror line moves points ${vert ? 'left or right, so only x' : 'up or down, so only y'} changes.` },
          [['changed-wrong-coordinate', co(w), `This moves the point ${vert ? 'up or down' : 'left or right'}. That happens with a ${vert ? 'horizontal' : 'vertical'} mirror line.`], ['swapped-coordinates', co([p[1], p[0]]), `Reflecting in a ${vert ? 'vertical' : 'horizontal'} line does not swap the two numbers. The ${vert ? 'y' : 'x'}-coordinate stays the same.`], ['changed-both', co(vert ? [k, j] : [j, k]), `Both numbers have changed. The ${vert ? 'y' : 'x'}-coordinate must stay the same.`]].slice(0, r.chance(0.5) ? 2 : 3));
      },
      'size-of-the-image': (r) => {
        const g = r.int(2, 6), [what, v, u] = r.pick([['perimeter', r.int(9, 24), 'cm'], ['area', r.int(8, 24), 'cm^2'], ['longest side', r.int(7, 15), 'cm']]), nm = r.pick(['triangle', 'rectangle', 'kite', 'trapezium']), odd = v % 2;
        return ask(r, { q: `${cap(an(nm))} is reflected in a mirror line that is ${g} cm away. The ${what} of the ${nm} is ${v} ${u}. What is the ${what} of its image?`, a: `${v} ${u}`, why: 'The image is congruent to the shape: the same size and the same shape. Only its position changes.' },
          [['doubled', `${2 * v} ${u}`, 'This is double. The image is the same size as the shape.'], u === 'cm' ? ['added-the-distance', `${v + g} ${u}`, `This adds the ${g} cm to the line. The distance to the line does not change the size.`] : null, odd ? null : ['halved', `${v / 2} ${u}`, 'This is half. The image is the same size as the shape.'], u === 'cm' ? ['subtracted-the-distance', `${v - g} ${u}`, `This takes away the ${g} cm to the line. The distance to the line does not change the size.`] : null]);
      },
      'edge-to-edge': (r) => {
        const w = r.int(1, 3), g = r.int(1, 5 - w), h = r.int(1, 3), gap = r.chance(0.45), y = r.int(0, 4 - h), all = 2 * (g + w);
        const diagram = squares(12, 4, 4.8, `A rectangle ${w} wide, ${sq(g)} to the left of a dashed mirror line`, (d, at) => { d.poly([[6 - g - w, y], [6 - g, y], [6 - g, y + h], [6 - g - w, y + h]].map(at), { fill: FILL, w: 0.5 }); if (w > 1 || h > 1) { const c = at([6 - g - w / 2, y + h / 2]); d.text('**A**', c[0], c[1], { size: 7.5 }); } const [p, q] = [[6, 0], [6, 4]].map(at); d.line(p[0], p[1], q[0], q[1], { dash: true, w: 0.7 }); }); if (w === 1 && h === 1) return null;
        const opts = { gap: 2 * g, line: g, outer: all, noImage: 2 * g + w, oneSide: g + w };
        return gap ? ask(r, { q: 'Rectangle A is reflected in the dashed line. How big is the gap between A and its image?', diagram, a: sq(opts.gap), why: `A is ${sq(g)} from the line, and its image is ${sq(g)} from the line on the other side: ${g} + ${g} = ${2 * g}.` }, [['stopped-at-the-line', sq(g), 'This is only the gap between A and the line.'], ['included-the-shape', sq(opts.noImage), `This includes the width of A. Count only the squares between A and its image.`], ['slid-not-reflected', sq(opts.oneSide), 'This includes the width of A. Count from the right edge of A to the line, then the same past the line.']].slice(0, r.chance(0.5) ? 2 : 3))
          : ask(r, { q: 'Rectangle A is reflected in the dashed line. How far is it from the left edge of A to the right edge of its image?', diagram, a: sq(all), why: `The left edge of A is ${sq(g + w)} from the line. The right edge of the image is also ${sq(g + w)} from the line: ${g + w} + ${g + w} = ${all}.` }, [['forgot-image-width', sq(opts.noImage), `This stops at the left edge of the image. The image is ${sq(w)} wide too.`], ['stopped-at-the-line', sq(opts.oneSide), 'This stops at the mirror line. Go on to the far edge of the image.'], ['counted-the-line', sq(all + 1), 'The mirror line is not a square. Do not count it.']]);
      },
      'matching-corner': (r) => {
        const o = flip(r, TRI, 1); if (!o) return null; const { C, D, m, i } = o, k = r.int(0, 2), L = r.shuffle(['Q', 'R', 'S']), c = [0, 1].map((j) => D.reduce((s, p) => s + p[j], 0) / 3), cA = [0, 1].map((j) => C.reduce((s, p) => s + p[j], 0) / 3), P = C[k], ls = [0, 1, 2].filter((j) => j !== k); if (o.k < 1) return null;
        const tag = (d, p, z, s) => { const v = [X(p[0]) - X(z[0]), Y(p[1]) - Y(z[1])], n = Math.hypot(...v); d.circle(X(p[0]), Y(p[1]), 0.7, { fill: INK }); d.text(`**${s}**`, X(p[0]) + (v[0] / n) * 2.8, Y(p[1]) + (v[1] / n) * 2.8, { size: 7.5 }); }; if ([...C, ...D].some((p) => p[0] < 1 || p[1] < 1)) return null;
        const note = (j) => (D[j][1 - i] === P[1 - i] ? `${L[j]} is ${sq(steps(o, D[j]))} from the line, but P is ${sq(steps(o, P))} from it.` : `${L[j]} is not straight across the line from P.`), same = (j) => D[j][1 - i] === P[1 - i];
        return { q: 'The triangle with corner P is reflected in the dashed line. Which corner is the image of P?', diagram: plane(`Two triangles, one on each side of ${lineName(m)}. One corner is marked P and the other triangle has corners Q, R and S`, (d) => { mirror(d, m); ink(d, o.A); ink(d, o.B, null, FILL2); tag(d, P, cA, 'P'); D.forEach((p, j) => tag(d, p, c, L[j])); }), a: L[k],
          x: ls.map((j) => [same(j) ? 'wrong-distance' : 'not-straight-across', L[j], note(j)]), why: `Go straight across the line from P. P is ${sq(steps(o, P))} from the line, and so is ${L[k]}.` };
      },
    },
    spot: {
      'slid-one-corner': (r) => {
        const o = flip(r, TRI, 1); if (!o) return null; const { C, D, m, i } = o, k = r.int(1, 2), mv = D[0][i] - C[0][i], w = add(C[k], along(o, mv)); if (String(w) === String(D[k]) || !inside([w])) return null; const B = D.map((p, j) => (j === k ? w : p));
        return { q: `Reflect the triangle ${list(C)} in ${lineName(m)}.`, diagram: flipPic(o), lines: [...C.map((p, j) => (j === k ? [`${co(p)} → ${co(w)}`] : `${co(p)} → ${co(D[j])}`)), `New corners: ${list(B)}`], got: list(B), a: list(D),
          why: `${co(C[k])} was moved ${Math.abs(mv)} squares, like the first corner. It is ${sq(steps(o, C[k]))} from the line, so its image is ${sq(steps(o, C[k]))} from the line on the other side.`, fix: [`${co(C[k])} → ${co(D[k])}`, `New corners: ${list(D)}`] };
      },
      'wrong-coordinate-stays': (r) => {
        const o = flip(r, TRI, 0); if (!o) return null; const { C, D, m, i } = o, W = C.map((p) => refl(p, { t: i ? 'x' : 'y', v: m.v })); if (!inside(W) || setKey(W) === setKey(D) || String(W[0]) === String(C[0])) return null;
        return { q: `Reflect the triangle ${list(C)} in ${lineName(m)}.`, diagram: flipPic(o), lines: [maybe(r, `The mirror line is ${i ? 'horizontal' : 'vertical'}`), [`The ${'xy'[i]}-coordinates stay the same`], `${co(C[0])} → ${co(W[0])}`, `New corners: ${list(W)}`], got: list(W), a: list(D),
          why: `The line is ${i ? 'horizontal, so corners move up or down. The y' : 'vertical, so corners move left or right. The x'}-coordinates change.`, fix: [`The ${'yx'[i]}-coordinates stay the same`, `New corners: ${list(D)}`] };
      },
      'corner-on-the-line': (r) => {
        const o = flip(r, TRI, 0); if (!o || o.k) return null; const { C, D, m, i } = o, on = C.map((p, j) => j).filter((j) => C[j][i] === m.v); if (on.length !== 1) return null; const k = on[0], w = add(C[k], along(o, o.dir)); if (!inside([w])) return null; const B = D.map((p, j) => (j === k ? w : p));
        return { q: `Reflect the triangle ${list(C)} in ${lineName(m)}.`, diagram: flipPic(o), lines: [...C.map((p, j) => (j === k ? [`${co(p)} → ${co(w)}`] : `${co(p)} → ${co(D[j])}`)), `New corners: ${list(B)}`], got: list(B), a: list(D),
          why: `${co(C[k])} is on the mirror line, so it does not move.`, fix: [`${co(C[k])} stays at ${co(C[k])}`, `New corners: ${list(D)}`] };
      },
      'changed-both': (r) => {
        const m = anyLine(r), o = pointFor(r, m); if (!o) return null; const j = 1 - o.i, gap = m.v - o.p[j], w = o.q.slice(); w[j] = m.v + gap; if (!gap || !inside([w])) return null;
        return { q: `One corner of a shape is P ${co(o.p)}. The shape is reflected in ${lineName(m)}. Where does P go?`, diagram: mirrorPic(o, m, 'P'), lines: r.shuffle([`${o.c} = ${o.sum}`, [`${o.other} changes too: ${m.v} ${gap > 0 ? '+' : '−'} ${Math.abs(gap)} = ${w[j]}`]]).concat(`The new corner is ${co(w)}`), got: co(w), a: co(o.q),
          why: `The mirror line is ${o.i ? 'horizontal, so only y' : 'vertical, so only x'} changes.`, fix: [`${o.c} = ${o.sum}, and ${o.other} stays as ${o.p[j]}`, `The new corner is ${co(o.q)}`] };
      },
      'size-changes': (r) => {
        const w = r.int(2, 5), l = w + r.int(1, 5), area = r.chance(0.5), v = area ? l * w : 2 * (l + w), u = area ? 'cm^2' : 'cm', g = r.int(2, 6);
        return { q: `A rectangle is ${l} cm long and ${w} cm wide. It is reflected in a mirror line ${g} cm away. Work out the ${area ? 'area' : 'perimeter'} of the image.`, lines: [area ? `Area of the rectangle = ${l} × ${w} = ${v} cm^2` : `Perimeter of the rectangle = ${v} cm`, [r.pick(['The image is twice as big', `So the image has double the ${area ? 'area' : 'perimeter'}`])], `2 × ${v} = ${2 * v}`, `Answer: ${2 * v} ${u}`], got: `${2 * v} ${u}`, a: `${v} ${u}`,
          why: 'A reflection flips a shape. It does not change its size. The image is congruent to the shape.', fix: ['The image is the same size as the rectangle', `Answer: ${v} ${u}`] };
      },
    },
  });
})();
