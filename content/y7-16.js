/* Year 7 · Unit 7.16 Algebra Review */
(function () {
  const { topic, fmt: F } = RS;
  const n = F.n, b = F.b, M = F.MINUS, ex = F.expr, term = F.term, sg = F.signed;
  const INK = [20, 24, 33], WHITE = [255, 255, 255];
  /** monomial: mono(3, [['a', 2], ['b', 1]]) = 3a^{2}b */
  const mono = (c, vars) => {
    const s = vars.filter((v) => v[1] !== 0).map(([l, p]) => F.pow(l, p)).join('');
    if (!s) return n(c);
    return (c === 1 ? '' : c === -1 ? M : n(c)) + s;
  };
  const FLIP = { '<': '>', '>': '<', '≤': '≥', '≥': '≤' };
  const OPS = ['<', '>', '≤', '≥'];
  const circleWord = (op) => (op === '<' || op === '>' ? 'open' : 'filled');
  const dirWord = (op) => (op === '>' || op === '≥' ? 'right' : 'left');

  /** Number line from lo to hi, w mm wide. mark: { v, op } for x op v, or { a, aOp, b, bOp } for a aOp x bOp b. */
  /** the drawing api moved down by dy mm (for a second number line in one diagram) */
  const down = (d, dy) => ({ line: (x1, y1, x2, y2, o) => d.line(x1, y1 + dy, x2, y2 + dy, o), text: (t, x, y, o) => d.text(t, x, y + dy, o), circle: (x, y, rr, o) => d.circle(x, y + dy, rr, o), poly: (p, o) => d.poly(p.map(([x, y]) => [x, y + dy]), o) });
  function numberLine(d, w, lo, hi, mark) {
    const x0 = 4, x1 = w - 4, y = 9, cy = 4, step = (x1 - x0) / (hi - lo);
    const X = (v) => x0 + (v - lo) * step;
    d.line(x0 - 3, y, x1 + 3, y);
    for (let v = lo; v <= hi; v++) { d.line(X(v), y - 1.2, X(v), y + 1.2); d.text(n(v), X(v), y + 4, { size: 7 }); }
    if (!mark) return;
    const dot = (v, closed) => { d.line(X(v), cy, X(v), y, { w: 0.2, dash: true }); d.circle(X(v), cy, 1.1, { fill: closed ? INK : WHITE, w: 0.4 }); };
    if (mark.op) {
      const right = mark.op === '>' || mark.op === '≥';
      const end = right ? x1 + 2 : x0 - 2;
      d.line(X(mark.v) + (right ? 1.1 : -1.1), cy, end, cy, { w: 0.6 });
      const s = right ? 1 : -1;
      d.poly([[end + s * 1.8, cy], [end, cy - 1.2], [end, cy + 1.2]], { fill: INK });
      dot(mark.v, mark.op === '≥' || mark.op === '≤');
    } else {
      d.line(X(mark.a) + 1.1, cy, X(mark.b) - 1.1, cy, { w: 0.6 });
      dot(mark.a, mark.aOp === '≤');
      dot(mark.b, mark.bOp === '≤');
    }
  }

  topic('7.16.01', {
    title: 'Simplifying algebraic expressions',
    notes: [
      'Like terms have exactly the same letters with the same powers, written in **any order**.',
      'a^2b and 3ba^2 are like terms (both are a × a × b).',
      'a^2b and ab^2 are **not** like terms: the powers belong to different letters.',
      'Add or subtract the coefficients of like terms. Terms with no like partner stay as they are.',
    ],
    example: { q: 'Simplify 5x^2y − 3xy^2 + 2yx^2 − xy', steps: ['yx^2 is the same as x^2y:  5x^2y + 2x^2y = 7x^2y', '−3xy^2 and −xy have no like terms'], a: '7x^2y − 3xy^2 − xy' },
    tips: ['Rewrite each term with its letters in alphabetical order first: 3ba^2 = 3a^2b.', 'x^2y + xy^2 cannot be simplified: they are different terms.'],
    support: (r) => {
      const c1 = r.int(4, 9), c2 = r.int(1, c1 - 1), c3 = r.int(2, 8);
      const d1 = r.int(5, 9), d4 = r.int(1, d1 - 1), d2 = r.int(1, 6), d5 = r.not(1, 8, [d2]), d3 = r.int(2, 7);
      return { parts: [
        { q: 'Simplify ' + c1 + 'xy − ' + term(c2, 'yx') + ' + ' + c3 + 'x', a: ex([[c1 - c2, 'xy'], [c3, 'x']]), w: ['yx = xy:  ' + c1 + 'xy − ' + term(c2, 'xy') + ' = ' + term(c1 - c2, 'xy')] },
        { q: 'Simplify ' + d1 + 'p − ' + term(d2, 'q') + ' + ' + d3 + 'pq − ' + term(d4, 'p') + ' + ' + term(d5, 'q'), a: ex([[d1 - d4, 'p'], [d5 - d2, 'q'], [d3, 'pq']]), w: ['p: ' + d1 + 'p − ' + term(d4, 'p') + ' = ' + term(d1 - d4, 'p'), 'q: ' + M + term(d2, 'q') + ' + ' + term(d5, 'q') + ' = ' + term(d5 - d2, 'q'), 'pq stays: ' + d3 + 'pq'] },
      ] };
    },
    core: (r) => {
      const c1 = r.int(1, 6), c3 = r.not(1, 7, [c1]), c2 = r.int(1, 6);
      const e1 = r.int(3, 8), e3 = r.not(1, 6, [e1]), e2 = r.int(2, 6), e4 = r.int(1, 5);
      return { parts: [
        { q: 'Simplify ' + term(c1, 'x^2y') + ' + ' + term(c2, 'xy^2') + ' − ' + term(c3, 'x^2y'), a: ex([[c1 - c3, 'x^2y'], [c2, 'xy^2']]), w: ['x^2y terms: ' + term(c1, 'x^2y') + ' − ' + term(c3, 'x^2y') + ' = ' + term(c1 - c3, 'x^2y'), term(c2, 'xy^2') + ' is not a like term, so it stays'] },
        { q: 'Simplify ' + e1 + 'a^2b + ' + term(e2, 'ab^2') + ' − ' + term(e3, 'ba^2') + ' + ' + term(e4, 'b^2a'), a: ex([[e1 - e3, 'a^2b'], [e2 + e4, 'ab^2']]), w: ['ba^2 = a^2b:  ' + e1 + 'a^2b − ' + term(e3, 'a^2b') + ' = ' + term(e1 - e3, 'a^2b'), 'b^2a = ab^2:  ' + term(e2, 'ab^2') + ' + ' + term(e4, 'ab^2') + ' = ' + term(e2 + e4, 'ab^2')] },
      ] };
    },
    extend: (r) => {
      const c1 = r.int(2, 7), c2 = r.not(1, 9, [c1]), c3 = r.int(2, 6);
      const m1 = r.int(2, 6), m2 = r.int(1, 5), k1 = r.int(2, 6), k2 = r.not(1, 8, [k1]), j = r.int(1, 4);
      return { parts: [
        { q: 'Find the missing expression:  ' + c1 + 'a^2b + ☐ = ' + term(c2, 'a^2b') + ' − ' + c3 + 'ab^2', a: ex([[c2 - c1, 'a^2b'], [-c3, 'ab^2']]), w: ['a^2b: ' + c2 + ' − ' + c1 + ' = ' + n(c2 - c1) + ', so ' + term(c2 - c1, 'a^2b'), 'There is no ab^2 on the left, so ☐ must include ' + M + c3 + 'ab^2'] },
        { q: 'Simplify ' + m1 + 'm^2n − ' + k1 + 'mn + ' + term(m2, 'nm^2') + ' − ' + term(j, 'mn^2') + ' + ' + term(k2, 'nm'), a: ex([[m1 + m2, 'm^2n'], [k2 - k1, 'mn'], [-j, 'mn^2']]), w: ['m^2n: ' + m1 + ' + ' + m2 + ' = ' + (m1 + m2), 'mn: ' + M + k1 + ' + ' + k2 + ' = ' + n(k2 - k1), 'mn^2 has no like terms'] },
      ] };
    },
  });

  topic('7.16.02', {
    title: 'The laws of indices',
    notes: [
      'Same base only: a^m × a^n = a^{m+n} and a^m ÷ a^n = a^{m−n}.',
      'Power of a power: **multiply** the indices: (a^m)^n = a^{mn}.',
      'A number in front is raised to the power too: (2x^3)^2 = 2^2 × x^6 = 4x^6.',
      'The rules only work for the **same base**: 2^3 × 3^2 cannot be written as one power.',
    ],
    example: { q: 'Simplify (3a^2b)^2 × 2ab ÷ 6a^3b^2', steps: ['(3a^2b)^2 = 9a^4b^2', '9a^4b^2 × 2ab = 18a^5b^3', '÷ 6a^3b^2:  18 ÷ 6 = 3,  a^{5 − 3} = a^2,  b^{3 − 2} = b'], a: '3a^2b' },
    tips: ['(2x^3)^2 is 4x^6, not 2x^6: square the 2 as well.', '(a^3)^4 = a^{12} (multiply) but a^3 × a^4 = a^7 (add).'],
    support: (r) => {
      const m = r.int(2, 6), k = r.int(2, 5), c = r.int(2, 5), p = r.int(2, 5);
      return { parts: [
        { q: 'Simplify (a^' + m + ')^' + k, a: 'a^{' + m * k + '}', w: [m + ' × ' + k + ' = ' + m * k] },
        { q: 'Simplify (' + c + 'x^' + p + ')^2', a: c * c + 'x^{' + 2 * p + '}', w: [c + '^2 = ' + c * c, '(x^' + p + ')^2 = x^{' + 2 * p + '}'] },
      ] };
    },
    core: (r) => {
      const c1 = r.int(2, 5), c2 = r.int(2, 3), a = r.int(1, 4), bb = r.int(2, 4);
      const c = r.int(2, 3), k = r.int(2, 6), e = r.int(1, 2), p = r.int(2 * e + 1, 9), q = r.int(3, 7);
      return { parts: [
        { q: 'Simplify ' + mono(c1, [['p', a]]) + ' × (' + mono(c2, [['p', bb]]) + ')^2', a: mono(c1 * c2 * c2, [['p', a + 2 * bb]]), w: ['(' + mono(c2, [['p', bb]]) + ')^2 = ' + mono(c2 * c2, [['p', 2 * bb]]), c1 + ' × ' + c2 * c2 + ' = ' + c1 * c2 * c2 + ',  p: ' + a + ' + ' + 2 * bb + ' = ' + (a + 2 * bb)] },
        { q: 'Simplify ' + mono(c * c * k, [['m', p], ['n', q]]) + ' ÷ (' + mono(c, [['m', e], ['n', 1]]) + ')^2', a: mono(k, [['m', p - 2 * e], ['n', q - 2]]), w: ['(' + mono(c, [['m', e], ['n', 1]]) + ')^2 = ' + mono(c * c, [['m', 2 * e], ['n', 2]]), c * c * k + ' ÷ ' + c * c + ' = ' + k + ',  m: ' + p + ' − ' + 2 * e + ' = ' + (p - 2 * e) + ',  n: ' + q + ' − 2 = ' + (q - 2)] },
      ] };
    },
    extend: (r) => {
      const k = r.int(2, 4), nn = r.int(2, 6), m = r.int(2, 7), T = k * nn + m;
      const a = r.int(2, 7), bb = r.int(2, 5);
      const c = r.int(2, 3), p = r.int(2, 3), s = r.int(2, 4), P = c * c * s;
      const divs = []; for (let i = 2; i < P; i++) if (P % i === 0) divs.push(i);
      const t = r.pick(divs), e = r.int(1, 2 * p);
      return { parts: [
        { q: 'Find n:  (x^n)^' + k + ' × x^' + m + ' = x^{' + T + '}', a: 'n = ' + nn, w: [k + 'n + ' + m + ' = ' + T, k + 'n = ' + (T - m) + ', so n = ' + nn] },
        { q: 'Write 2^' + a + ' × 4^' + bb + ' as a single power of 2.', a: '2^{' + (a + 2 * bb) + '}', w: ['4 = 2^2, so 4^' + bb + ' = (2^2)^' + bb + ' = 2^{' + 2 * bb + '}', '2^' + a + ' × 2^{' + 2 * bb + '} = 2^{' + (a + 2 * bb) + '}'] },
        { q: 'Simplify (' + mono(c, [['x', p], ['y', 1]]) + ')^2 × ' + mono(s, [['x', 1], ['y', 1]]) + ' ÷ ' + mono(t, [['x', e], ['y', 2]]), a: mono(P / t, [['x', 2 * p + 1 - e], ['y', 1]]), w: ['(' + mono(c, [['x', p], ['y', 1]]) + ')^2 = ' + mono(c * c, [['x', 2 * p], ['y', 2]]), '× ' + mono(s, [['x', 1], ['y', 1]]) + ' = ' + mono(P, [['x', 2 * p + 1], ['y', 3]]), '÷ ' + mono(t, [['x', e], ['y', 2]]) + ' = ' + mono(P / t, [['x', 2 * p + 1 - e], ['y', 1]])] },
      ] };
    },
  });

  topic('7.16.03', {
    title: 'Substituting positive and negative values',
    notes: [
      'Replace every letter with its value **in brackets**, positive or negative.',
      'Then follow BIDMAS: powers before × and ÷, then + and −.',
      'dc^2 means d × c^2: square c first, then multiply by d. It is **not** (dc)^2.',
      '(p − q)^2: work out the bracket first, then square the answer.',
    ],
    example: { q: 'a = bc + dc^2. Find a when b = 5, c = −2 and d = −3.', steps: ['bc = (5) × (−2) = −10', 'dc^2 = (−3) × (−2)^2 = (−3) × 4 = −12', 'a = −10 + (−12)'], a: 'a = −22' },
    tips: ['3x^2 with x = −4 is 3 × 16 = 48, not (−12)^2 = 144.', 'A negative number squared is positive; a negative number cubed is negative.'],
    support: (r) => {
      const a = -r.int(1, 5), bb = -r.int(1, 6), k = r.int(2, 5), m = r.int(2, 4);
      const p = -r.int(1, 5), q = r.int(1, 6);
      const v1 = k * a * a - m * bb;
      return { parts: [
        { q: 'Find ' + k + 'a^2 − ' + m + 'b when a = ' + n(a) + ' and b = ' + n(bb) + '.', a: n(v1), w: [k + ' × (' + n(a) + ')^2 − ' + m + ' × (' + n(bb) + ')', '= ' + k + ' × ' + a * a + ' + ' + -m * bb + ' = ' + n(v1)] },
        { q: 'Find (p − q)^2 when p = ' + n(p) + ' and q = ' + q + '.', a: String((p - q) * (p - q)), w: ['((' + n(p) + ') − (' + q + '))^2 = (' + n(p - q) + ')^2 = ' + (p - q) * (p - q)] },
      ] };
    },
    core: (r) => {
      const bb = r.int(2, 6), c = r.sign() * r.int(2, 4), d = -r.int(1, 4);
      const a = bb * c + d * c * c;
      const rr = r.pick([2, 3, 4, 5]), k = r.nz(-6, 6), q = -r.int(1, 9), p = k * rr + q;
      return { parts: [
        { q: 'a = bc + dc^2. Find a when b = ' + bb + ', c = ' + n(c) + ' and d = ' + n(d) + '.', a: 'a = ' + n(a), w: ['bc = (' + bb + ') × (' + n(c) + ') = ' + n(bb * c), 'dc^2 = (' + n(d) + ') × (' + n(c) + ')^2 = (' + n(d) + ') × ' + c * c + ' = ' + n(d * c * c), 'a = ' + n(bb * c) + ' + ' + b(d * c * c) + ' = ' + n(a)] },
        { q: 'Find {p − q|r} when p = ' + n(p) + ', q = ' + n(q) + ' and r = ' + rr + '.', a: n(k), w: ['p − q = (' + n(p) + ') − (' + n(q) + ') = ' + n(p - q), n(p - q) + ' ÷ ' + rr + ' = ' + n(k)] },
      ] };
    },
    extend: (r) => {
      const nm = r.name(), k = r.int(2, 5), x = -r.int(2, 6);
      const xx = -r.int(1, 4), y = r.sign() * r.int(2, 5), v = 2 * xx * y * y - xx * xx * xx;
      return { parts: [
        { q: nm + ' says that when x = ' + n(x) + ', the value of ' + k + 'x^2 is ' + (k * x) * (k * x) + '.\nExplain the mistake and find the correct value.', a: k * x * x + ' (' + nm + ' worked out (' + k + 'x)^2 instead of ' + k + ' × x^2)', w: [nm + ' did (' + k + ' × ' + b(x) + ')^2 = (' + n(k * x) + ')^2 = ' + k * k * x * x, 'Square first: ' + k + ' × (' + n(x) + ')^2 = ' + k + ' × ' + x * x + ' = ' + k * x * x] },
        { q: 'Find 2xy^2 − x^3 when x = ' + n(xx) + ' and y = ' + n(y) + '.', a: n(v), w: ['2 × (' + n(xx) + ') × (' + n(y) + ')^2 − (' + n(xx) + ')^3', '= 2 × (' + n(xx) + ') × ' + y * y + ' − ' + b(xx * xx * xx), '= ' + n(2 * xx * y * y) + ' + ' + -xx * xx * xx + ' = ' + n(v)] },
      ] };
    },
  });

  topic('7.16.04', {
    title: 'Expanding and factorising',
    notes: [
      '**Expanding** removes brackets: multiply every term inside by the term outside, e.g. 3x(2x − 5) = 6x^2 − 15x.',
      '**Factorising** puts the brackets back: take out the highest common factor (HCF) of every term.',
      'They are inverse processes, so check a factorisation by expanding it again.',
      'After expanding two brackets, collect like terms. Watch the signs: −4(x − 1) = −4x + 4.',
    ],
    example: { q: 'Expand and simplify 2x(3x + 4) − 5(x − 2)', steps: ['2x(3x + 4) = 6x^2 + 8x', '−5(x − 2) = −5x + 10', 'Collect: 6x^2 + 8x − 5x + 10'], a: '6x^2 + 3x + 10' },
    tips: ['x × x = x^2, so 3x(2x − 5) starts 6x^2, not 6x.', '"Fully" means take out the **highest** common factor: 6x^2 + 9x = 3x(2x + 3), not 3(2x^2 + 3x).'],
    support: (r) => {
      const k = r.int(2, 5), a = r.int(2, 5), c = r.int(1, 8);
      const h = r.pick([2, 3, 4, 5, 6]); let p, q; do { p = r.int(2, 7); q = r.int(1, 9); } while (F.gcd(p, q) !== 1);
      return { parts: [
        { q: 'Expand ' + k + 'x(' + a + 'x − ' + c + ')', a: ex([[k * a, 'x^2'], [-k * c, 'x']]), w: [k + 'x × ' + a + 'x = ' + k * a + 'x^2', k + 'x × ' + M + c + ' = ' + M + k * c + 'x'] },
        { q: 'Factorise fully ' + h * p + 'x − ' + h * q, a: h + '(' + p + 'x − ' + q + ')', w: ['HCF of ' + h * p + ' and ' + h * q + ' is ' + h] },
      ] };
    },
    core: (r) => {
      const a = r.int(2, 4), bb = r.int(1, 4), c = r.int(1, 6), d = r.int(2, 6), e = r.int(1, 5);
      const h = r.pick([3, 4, 5, 6, 7]); let p, q; do { p = r.int(1, 5); q = r.int(1, 5); } while (F.gcd(p, q) !== 1 || (p === 1 && q === 1));
      return { parts: [
        { q: 'Expand and simplify ' + a + 'x(' + term(bb, 'x') + ' − ' + c + ') − ' + d + '(x − ' + e + ')', a: ex([[a * bb, 'x^2'], [-(a * c + d), 'x'], [d * e, '']]), w: [a + 'x(' + term(bb, 'x') + ' − ' + c + ') = ' + ex([[a * bb, 'x^2'], [-a * c, 'x']]), M + d + '(x − ' + e + ') = ' + M + d + 'x + ' + d * e, 'Collect the x terms: ' + M + a * c + 'x − ' + d + 'x = ' + M + (a * c + d) + 'x'] },
        { q: 'Factorise fully ' + mono(h * p, [['p', 2], ['q', 1]]) + ' − ' + mono(h * q, [['p', 1], ['q', 2]]), a: h + 'pq(' + term(p, 'p') + ' − ' + term(q, 'q') + ')', w: ['HCF of ' + h * p + ' and ' + h * q + ' is ' + h + '; both terms contain p and q', 'HCF = ' + h + 'pq'] },
      ] };
    },
    extend: (r) => {
      let k, a, b1, m, c, d1, A, B, g;
      do { k = r.int(2, 5); a = r.int(1, 4); b1 = r.int(1, 7); m = r.int(2, 5); c = r.int(1, 4); d1 = r.int(1, 8); A = k * a + m * c; B = k * b1 - m * d1; g = F.gcd(A, B); } while (B === 0 || g < 2);
      const h = r.pick([2, 3, 4, 6]); let p, q; do { p = r.int(2, 5); q = r.int(1, 5); } while (F.gcd(p, q) !== 1);
      return { parts: [
        { q: 'Expand and simplify ' + k + '(' + term(a, 'x') + ' + ' + b1 + ') + ' + m + '(' + term(c, 'x') + ' − ' + d1 + '), then factorise your answer fully.', a: ex([[A, 'x'], [B, '']]) + ' = ' + g + '(' + ex([[A / g, 'x'], [B / g, '']]) + ')', w: [ex([[k * a, 'x'], [k * b1, '']]) + ' + ' + ex([[m * c, 'x'], [-m * d1, '']]), '= ' + ex([[A, 'x'], [B, '']]), 'HCF of ' + A + ' and ' + Math.abs(B) + ' is ' + g] },
        { q: 'Factorise fully ' + h * p + 'x^3 + ' + h * q + 'x^2', a: h + 'x^2(' + p + 'x + ' + q + ')', w: ['HCF of ' + h * p + ' and ' + h * q + ' is ' + h + '; the highest power of x in both terms is x^2', 'Check: ' + h + 'x^2 × ' + p + 'x = ' + h * p + 'x^3 ✓'] },
      ] };
    },
  });

  topic('7.16.05', {
    title: 'Solving linear equations',
    notes: [
      'Order: **expand** brackets → **collect** like terms on each side → **solve** with inverse operations.',
      'Get the letters on the side with the larger coefficient by subtracting the smaller letter term from both sides.',
      'Lay out one step per line with the operation written under both sides.',
      '**Check** by substituting your answer into the original equation.',
    ],
    example: { q: 'Solve 3(2x + 1) − 2(x − 4) = 23', steps: ['Expand: 6x + 3 − 2x + 8 = 23', 'Collect: 4x + 11 = 23', '− 11:  4x = 12', '÷ 4:  x = 3', 'Check: 3 × 7 − 2 × (−1) = 21 + 2 = 23 ✓'], a: 'x = 3' },
    tips: ['−3(x + 4) is −3x − 12: multiply both terms by −3.', 'Answers can be negative or fractions: x = −2 or x = {5|2} are fine.', 'With fractions, multiply every term by the LCM of the denominators first.'],
    support: (r) => {
      const x1 = r.int(2, 12), a = r.int(2, 9), bb = r.int(1, 15);
      let x2, a2, c2, b2, d2; do { x2 = r.int(2, 9); a2 = r.int(4, 9); c2 = r.int(1, a2 - 2); b2 = r.int(1, 9); d2 = (a2 - c2) * x2 - b2; } while (d2 < 1);
      return { parts: [
        { q: 'Solve ' + a + 'x + ' + bb + ' = ' + (a * x1 + bb), a: 'x = ' + x1, w: ['− ' + bb + ':  ' + a + 'x = ' + a * x1, '÷ ' + a + ':  x = ' + x1] },
        { q: 'Solve ' + a2 + 'x − ' + b2 + ' = ' + term(c2, 'x') + ' + ' + d2, a: 'x = ' + x2, w: ['− ' + term(c2, 'x') + ':  ' + term(a2 - c2, 'x') + ' − ' + b2 + ' = ' + d2, '+ ' + b2 + ':  ' + term(a2 - c2, 'x') + ' = ' + (d2 + b2), ...(a2 - c2 > 1 ? ['÷ ' + (a2 - c2) + ':  x = ' + x2] : [])] },
      ] };
    },
    core: (r) => {
      let x, p, q, rr, s, t;
      do { x = r.int(1, 9); p = r.int(2, 5); q = r.int(2, 4); rr = r.int(1, 6); s = r.int(2, 6); t = p * (q * x + rr) / s - x; } while (t !== Math.floor(t) || t < 1 || p * q <= s);
      const pq = p * q;
      let x2, p2, q2, a2, b2, R;
      do { x2 = r.int(3, 15); p2 = r.int(3, 7); q2 = r.int(1, p2 - 1); a2 = r.int(1, 5); b2 = r.int(1, 5); R = (p2 - q2) * x2 - p2 * a2 - q2 * b2; } while (R === 0);
      return { parts: [
        { q: 'Solve ' + p + '(' + q + 'x + ' + rr + ') = ' + s + '(x + ' + t + ')', a: 'x = ' + x, w: ['Expand: ' + pq + 'x + ' + p * rr + ' = ' + s + 'x + ' + s * t, '− ' + s + 'x:  ' + term(pq - s, 'x') + ' + ' + p * rr + ' = ' + s * t, '− ' + p * rr + ':  ' + term(pq - s, 'x') + ' = ' + (s * t - p * rr), ...(pq - s > 1 ? ['÷ ' + (pq - s) + ':  x = ' + x] : [])] },
        { q: 'Solve ' + p2 + '(x − ' + a2 + ') − ' + (q2 === 1 ? '' : q2) + '(x + ' + b2 + ') = ' + n(R), a: 'x = ' + x2, w: ['Expand: ' + p2 + 'x − ' + p2 * a2 + ' − ' + term(q2, 'x') + ' − ' + q2 * b2 + ' = ' + n(R), 'Collect: ' + term(p2 - q2, 'x') + ' − ' + (p2 * a2 + q2 * b2) + ' = ' + n(R), '+ ' + (p2 * a2 + q2 * b2) + ':  ' + term(p2 - q2, 'x') + ' = ' + (R + p2 * a2 + q2 * b2), ...(p2 - q2 > 1 ? ['÷ ' + (p2 - q2) + ':  x = ' + x2] : [])] },
      ] };
    },
    extend: (r) => {
      let x, p, a, q, c, R;
      do { x = -r.int(1, 6); p = r.int(2, 5); a = r.int(1, 9); q = r.int(1, 2 * p - 1); c = r.int(1, 6); R = p * (2 * x + a) - q * (x - c); } while (R === 0);
      const co = 2 * p - q, k0 = p * a + q * c;
      const [d1, d2] = r.pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 6], [2, 6]]), L = F.lcm(d1, d2), xx = L * r.int(1, 4), tot = xx / d1 + xx / d2;
      return { parts: [
        { q: 'Solve ' + p + '(2x + ' + a + ') − ' + (q === 1 ? '' : q) + '(x − ' + c + ') = ' + n(R), a: 'x = ' + n(x), w: ['Expand: ' + 2 * p + 'x + ' + p * a + ' − ' + term(q, 'x') + ' + ' + q * c + ' = ' + n(R), 'Collect: ' + term(co, 'x') + ' + ' + k0 + ' = ' + n(R), '− ' + k0 + ':  ' + term(co, 'x') + ' = ' + n(R - k0), ...(co > 1 ? ['÷ ' + co + ':  x = ' + n(x)] : [])] },
        { q: 'Solve {x|' + d1 + '} + {x|' + d2 + '} = ' + tot, a: 'x = ' + xx, w: ['× ' + L + ' (the LCM of ' + d1 + ' and ' + d2 + '):  ' + term(L / d1, 'x') + ' + ' + term(L / d2, 'x') + ' = ' + L * tot, (L / d1 + L / d2) + 'x = ' + L * tot, 'x = ' + xx] },
      ] };
    },
  });

  topic('7.16.06', {
    title: 'Solving linear inequalities',
    notes: [
      '< less than,  > greater than,  ≤ less than or equal to,  ≥ greater than or equal to.',
      'Solve an inequality like an equation: do the same to both sides.',
      'If you multiply or divide both sides by a **negative** number, **reverse** the sign: −2x > 6 gives x < −3.',
      'Number line: **open** circle for < or > (not included), **filled** circle for ≤ or ≥ (included).',
    ],
    example: { q: 'Solve 5x + 2 > 2x + 14 and show the solution on a number line.', steps: ['− 2x:  3x + 2 > 14', '− 2:  3x > 12', '÷ 3:  x > 4', 'Open circle at 4, arrow to the right'], a: 'x > 4', diagram: { h: 14, draw: (d) => numberLine(d, 70, -1, 8, { v: 4, op: '>' }) } },
    tips: ['Keep the letters on the side with the larger coefficient, so you never divide by a negative.', 'Integers include 0 and negative numbers: −2 < n ≤ 1 gives −1, 0, 1.'],
    support: (r) => {
      const k = r.int(2, 9), a = r.int(2, 6), bb = r.int(1, 9), op = r.pick(OPS);
      const v = r.int(-3, 3), op2 = r.pick(OPS);
      return {
        parts: [
          { q: 'Write down the inequality shown on the number line.', a: 'x ' + op2 + ' ' + n(v), w: [(circleWord(op2) === 'open' ? 'Open circle: ' + n(v) + ' is not included' : 'Filled circle: ' + n(v) + ' is included') + '; the arrow points ' + dirWord(op2)] },
          { q: 'Solve ' + a + 'x + ' + bb + ' ' + op + ' ' + (a * k + bb), a: 'x ' + op + ' ' + k, w: ['− ' + bb + ':  ' + a + 'x ' + op + ' ' + a * k, '÷ ' + a + ':  x ' + op + ' ' + k] },
        ],
        diagram: { w: 60, h: 14, draw: (d) => numberLine(d, 60, -5, 5, { v, op: op2 }) },
      };
    },
    core: (r) => {
      let k, a, c, bb, d; do { k = r.int(-3, 8); a = r.int(4, 9); c = r.int(1, a - 2); bb = r.int(1, 9); d = (a - c) * k - bb; } while (d === 0);
      const op = r.pick(OPS);
      const lo = r.int(-4, 1), hi = r.int(lo + 2, 4), lop = r.pick(['<', '≤']), hop = r.pick(['<', '≤']);
      const ints = []; for (let i = lo; i <= hi; i++) if ((i > lo || lop === '≤') && (i < hi || hop === '≤')) ints.push(n(i));
      return {
        parts: [
          { q: 'Write down the inequality shown on the number line, then list the integers that satisfy it.', a: n(lo) + ' ' + lop + ' x ' + hop + ' ' + n(hi) + ';  integers: ' + ints.join(', '), w: [n(lo) + ' is ' + (lop === '≤' ? 'included (filled circle)' : 'not included (open circle)') + ', ' + n(hi) + ' is ' + (hop === '≤' ? 'included (filled circle)' : 'not included (open circle)')] },
          { q: 'Solve ' + a + 'x − ' + bb + ' ' + op + ' ' + term(c, 'x') + ' ' + sg(d) + '. Show your solution on the number line.', a: 'x ' + op + ' ' + n(k) + ' (' + circleWord(op) + ' circle at ' + n(k) + ', arrow to the ' + dirWord(op) + ')', w: ['− ' + term(c, 'x') + ':  ' + term(a - c, 'x') + ' − ' + bb + ' ' + op + ' ' + n(d), '+ ' + bb + ':  ' + term(a - c, 'x') + ' ' + op + ' ' + n(d + bb), ...(a - c > 1 ? ['÷ ' + (a - c) + ':  x ' + op + ' ' + n(k)] : [])] },
        ],
        // a blank number line for (b), lower down so it sits beside part (b); its range holds k with room for the arrow
        diagram: { w: 60, h: 44, draw: (dd) => { numberLine(dd, 60, -5, 5, { a: lo, aOp: lop, b: hi, bOp: hop }); dd.text('(b)', 1, 31, { size: 8, bold: true, align: 'left' }); numberLine(down(dd, 28), 60, k <= 2 ? -5 : 0, k <= 2 ? 5 : 10); } },
      };
    },
    extend: (r) => {
      const a = r.int(2, 5), k = r.int(-5, 5), c = r.int(1, 12), d = c - a * k, op = r.pick(OPS);
      const A = r.int(2, 3), B = r.nz(-4, 5), n1 = r.int(-3, 1), n2 = r.int(n1 + 1, 4);
      const L = A * (n1 - 1) + B + r.int(0, A - 1), U = A * n2 + B + r.int(0, A - 1);
      const ints = []; for (let i = n1; i <= n2; i++) ints.push(n(i));
      const f = (v) => F.frac(v, A);
      const xc = k + (FLIP[op] === '>' || FLIP[op] === '≥' ? 1 : -1);
      return { parts: [
        { q: 'Solve ' + c + ' − ' + a + 'x ' + op + ' ' + n(d), a: 'x ' + FLIP[op] + ' ' + n(k), w: ['− ' + c + ':  ' + M + a + 'x ' + op + ' ' + n(d - c), '÷ (' + M + a + ') and reverse the sign:  x ' + FLIP[op] + ' ' + n(k), 'Check with x = ' + n(xc) + ':  ' + c + ' − ' + a + ' × ' + b(xc) + ' = ' + n(c - a * xc) + ', and ' + n(c - a * xc) + ' ' + op + ' ' + n(d) + ' ✓'] },
        { q: 'Find all the integers n such that ' + n(L) + ' < ' + A + 'n ' + sg(B) + ' ≤ ' + n(U), a: ints.join(', '), w: [(B >= 0 ? '− ' + B : '+ ' + -B) + ':  ' + n(L - B) + ' < ' + A + 'n ≤ ' + n(U - B), '÷ ' + A + ':  ' + f(L - B) + ' < n ≤ ' + f(U - B)] },
      ] };
    },
  });
})();
