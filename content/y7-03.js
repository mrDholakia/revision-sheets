/* Year 7 · Unit 7.03 Algebra Review and Indices */
(function () {
  const { topic, fmt: F } = RS;
  const n = F.n, b = F.b, M = F.MINUS, ex = F.expr;

  topic('7.03.01', {
    title: 'Directed numbers',
    notes: [
      'Adding a negative is the same as subtracting: 5 + (−3) = 5 − 3 = 2.',
      'Subtracting a negative is the same as adding: 4 − (−6) = 4 + 6 = 10.',
      '× or ÷: **same signs give +**, **different signs give −**.',
      'On a number line, adding a **positive** number moves right and subtracting a **positive** number moves left.',
    ],
    example: { q: 'Work out (a)\u00a0−8\u00a0+\u00a03   (b)\u00a0−4\u00a0×\u00a0−7   (c)\u00a020\u00a0÷\u00a0−5', steps: ['(a) Start at −8, move 3 right: −5', '(b) Same signs → positive: 4 × 7 = 28', '(c) Different signs → negative: 20\u00a0÷\u00a05\u00a0=\u00a04'], a: '(a) −5   (b) 28   (c) −4' },
    tips: ['−3 − 5 is −8, not −2: you are moving further below zero.', 'Count the negative signs when multiplying several numbers: an even number of them gives +.'],
    support: (r) => {
      const a = -r.int(3, 12), c = r.int(2, 9), d = -r.int(2, 9), e = r.int(2, 8), f = r.int(e + 2, 15);
      return { parts: [
        { q: 'Work out ' + n(a) + ' + ' + c, a: n(a + c), w: ['Start at ' + n(a) + ' and move ' + c + ' to the right.'] },
        { q: 'Work out ' + n(d) + ' − ' + e, a: n(d - e), w: ['Start at ' + n(d) + ' and move ' + e + ' to the left.'] },
        { q: 'Work out ' + e + ' − ' + f, a: n(e - f), w: ['Going past zero: ' + e + ' − ' + e + ' = 0, then ' + (f - e) + ' more below zero.'] },
      ] };
    },
    core: (r) => {
      const a = -r.int(3, 9), c = -r.int(3, 9), q = r.int(2, 9), dv = -r.int(2, 6), s = r.int(2, 9), t = -r.int(2, 12);
      return { parts: [
        { q: 'Work out ' + n(a) + ' × ' + n(c), a: n(a * c), w: ['Same signs → positive.'] },
        { q: 'Work out ' + n(q * -dv) + ' ÷ ' + n(dv), a: n(-q), w: ['Different signs → negative: ' + q * -dv + ' ÷ ' + -dv + ' = ' + q + ', so ' + n(-q)] },
        { q: 'Work out ' + s + ' − (' + n(t) + ')', a: n(s - t), w: ['Subtracting a negative is adding: ' + s + ' + ' + -t + '.'] },
      ] };
    },
    extend: (r) => {
      const a = -r.int(2, 5), m = -r.int(2, 6), k = r.int(2, 5);
      const v1 = a * a - k * m;
      const p = -r.int(3, 8), ans = r.int(2, 9) * r.sign();
      return { parts: [
        { q: 'Work out (' + n(a) + ')^2 − ' + k + ' × ' + n(m), a: n(v1), w: ['(' + n(a) + ')^2 = ' + n(a * a), k + ' × ' + n(m) + ' = ' + n(k * m), n(a * a) + ' − ' + b(k * m) + ' = ' + n(v1)] },
        { q: 'Find the missing number:   ☐ × ' + b(p) + ' = ' + n(ans * p), a: n(ans), w: [n(ans * p) + ' ÷ ' + b(p) + ' = ' + n(ans)] },
      ] };
    },
  });

  topic('7.03.02', {
    title: 'Multiplying and dividing terms',
    notes: [
      'Multiply the **numbers**, then multiply the **letters**: 3a × 4b = 12ab.',
      'The same letter multiplied by itself gives a power: x × x = x^2.',
      'To divide, write it as a **fraction**, then cancel the numbers and the letters: 12x^2 ÷ 3x = {12x^2|3x} = 4x.',
      'Write letters in alphabetical order with the number first: 2ab not b2a.',
    ],
    example: { q: 'Simplify (a) 5p × 3pq   (b) 18a^2b ÷ 6a', steps: ['(a) 5 × 3 = 15,  p × p × q = p^2q', '(b) Write as a fraction: {18a^2b|6a}', '18 ÷ 6 = 3,  a^2 ÷ a = a,  b stays'], a: '(a) 15p^2q   (b) 3ab' },
    tips: ['x × x is x^2, not 2x. 2x means x + x.', 'Check a division by multiplying back: 3ab × 6a = 18a^2b.'],
    support: (r) => {
      const [p, q] = r.shuffle(['a', 'b', 'c', 'm', 'n', 'p']).slice(0, 2).sort();
      const c1 = r.int(2, 6), c2 = r.int(2, 6), k = r.int(3, 9), l = r.pick(['x', 'y', 't']);
      return { parts: [
        { q: 'Simplify ' + c1 + p + ' × ' + c2 + q, a: c1 * c2 + p + q, w: [c1 + ' × ' + c2 + ' = ' + c1 * c2] },
        { q: 'Simplify ' + k + l + ' × 2', a: 2 * k + l },
      ] };
    },
    core: (r) => {
      const c1 = r.int(2, 6), c2 = r.int(2, 6), d = r.int(2, 6), qn = r.int(2, 7);
      return { parts: [
        { q: 'Simplify ' + c1 + 'x × ' + c2 + 'x', a: c1 * c2 + 'x^2', w: [c1 + ' × ' + c2 + ' = ' + c1 * c2 + ',  x × x = x^2'] },
        { q: 'Simplify ' + d * qn + 'xy ÷ ' + d + 'x', a: qn === 1 ? 'y' : qn + 'y', w: ['Write as a fraction: {' + d * qn + 'xy|' + d + 'x}', d * qn + ' ÷ ' + d + ' = ' + qn + ',  x cancels'] },
      ] };
    },
    extend: (r) => {
      const c1 = r.int(2, 5), c2 = r.int(2, 6), p1 = r.int(2, 3), q1 = r.int(2, 4);
      const d = r.int(2, 6), qn = r.int(2, 6), e1 = r.int(5, 8), e2 = r.int(2, e1 - 1);
      return { parts: [
        { q: 'Simplify ' + c1 + 'a^' + p1 + 'b × ' + c2 + 'ab^' + q1, a: c1 * c2 + 'a^' + (p1 + 1) + 'b^' + (q1 + 1), w: [c1 + ' × ' + c2 + ' = ' + c1 * c2, 'a^' + p1 + ' × a = a^' + (p1 + 1) + ',  b × b^' + q1 + ' = b^' + (q1 + 1)] },
        { q: 'Simplify ' + d * qn + 'x^' + e1 + ' ÷ ' + d + 'x^' + e2, a: qn + F.pow('x', e1 - e2), w: ['Write as a fraction: {' + d * qn + 'x^' + e1 + '|' + d + 'x^' + e2 + '}', d * qn + ' ÷ ' + d + ' = ' + qn + ',  x^' + e1 + ' ÷ x^' + e2 + ' = ' + F.pow('x', e1 - e2)] },
      ] };
    },
  });

  topic('7.03.03', {
    title: 'Substituting negative numbers',
    notes: [
      'Substitute means replace the letter with its value.',
      'Put negative values **in brackets** when you substitute: if a = −3, 4a = 4 × (−3).',
      'Use BIDMAS: powers before ×, × before + and −.',
      '(−3)^2 = 9 because −3 × −3 is positive.',
    ],
    example: { q: 'Find 2a^2 − 3b when a = −2 and b = 5', steps: ['2 × (−2)^2 − 3 × 5', '= 2 × 4 − 15', '= 8 − 15'], a: '−7' },
    tips: ['−x^2 with x = 3 means −(3^2) = −9, but (−3)^2 = 9.', 'Write every step with brackets. Most marks are lost on signs.'],
    support: (r) => {
      const a = -r.int(2, 9), k = r.int(2, 6), c = r.int(3, 12);
      return { q: 'a = ' + n(a) + '. Work out the value of\n(a) ' + k + 'a     (b) a + ' + c, parts: null, a: '(a) ' + n(k * a) + '   (b) ' + n(a + c), w: [k + ' × (' + n(a) + ') = ' + n(k * a), n(a) + ' + ' + c + ' = ' + n(a + c)] };
    },
    core: (r) => {
      const a = r.int(2, 5), bb = -r.int(2, 5), k = r.int(2, 4), m = r.int(2, 5);
      const v1 = k * a * a - m * bb, v2 = a * bb - bb * bb;
      return { q: 'a = ' + a + ' and b = ' + n(bb) + '. Work out the value of', parts: [
        { q: k + 'a^2 − ' + m + 'b', a: n(v1), w: [k + ' × ' + a + '^2 − ' + m + ' × (' + n(bb) + ')', '= ' + k * a * a + ' − ' + b(m * bb) + ' = ' + n(v1)] },
        { q: 'ab − b^2', a: n(v2), w: [a + ' × (' + n(bb) + ') − (' + n(bb) + ')^2', '= ' + n(a * bb) + ' − ' + bb * bb + ' = ' + n(v2)] },
      ] };
    },
    extend: (r) => {
      const x = -r.int(2, 5), p = r.int(2, 4), q = r.int(2, 7), c = r.int(1, 9);
      const v1 = p * x * x - q * x + c;
      const y = r.int(2, 6), v2 = (x - y) * (x - y);
      const k = r.int(10, 30);
      const v3 = k - 2 * x * x;
      return { q: 'x = ' + n(x) + ' and y = ' + y + '. Work out the value of', parts: [
        { q: p + 'x^2 − ' + q + 'x + ' + c, a: n(v1), w: [p + ' × (' + n(x) + ')^2 − ' + q + ' × (' + n(x) + ') + ' + c, '= ' + p * x * x + ' + ' + -q * x + ' + ' + c + ' = ' + n(v1)] },
        { q: '(x − y)^2', a: n(v2), w: ['(' + n(x) + ' − ' + y + ')^2 = (' + n(x - y) + ')^2 = ' + v2] },
        { q: k + ' − 2x^2', a: n(v3), w: ['x^2 = ' + x * x + ', so ' + k + ' − 2 × ' + x * x + ' = ' + n(v3)] },
      ] };
    },
  });

  topic('7.03.04', {
    title: 'Collecting like terms',
    notes: [
      'Like terms have **exactly the same letters and powers**: 3x and −5x, or 2x^2 and x^2.',
      'The sign belongs to the term **after** it. Circle each term with its sign.',
      'x and x^2 are **not** like terms. xy and yx are like terms.',
      'Write the answer with the highest power first, then numbers last.',
    ],
    example: { q: 'Simplify 5a + 3b − 2a + 4 − 7b', steps: ['a terms: 5a − 2a = 3a', 'b terms: 3b − 7b = −4b', 'numbers: + 4'], a: '3a − 4b + 4' },
    tips: ['3x + 2y cannot be simplified. Leave it alone.', 'x on its own means 1x: 4x − x = 3x, not 4.'],
    support: (r) => {
      const a1 = r.int(3, 9), a2 = r.int(1, a1 - 1), b1 = r.int(1, 6), b2 = r.int(1, 5);
      return { q: 'Simplify ' + a1 + 'x + ' + F.term(b1, 'y') + ' − ' + F.term(a2, 'x') + ' + ' + F.term(b2, 'y'), a: ex([[a1 - a2, 'x'], [b1 + b2, 'y']]), w: ['x terms: ' + a1 + 'x − ' + F.term(a2, 'x') + ' = ' + F.term(a1 - a2, 'x'), 'y terms: ' + F.term(b1, 'y') + ' + ' + F.term(b2, 'y') + ' = ' + F.term(b1 + b2, 'y')] };
    },
    core: (r) => {
      const a1 = r.int(2, 5), a2 = r.int(a1 + 1, 9), b1 = r.int(2, 8), b2 = r.int(1, 6), c1 = r.int(2, 9), c2 = r.int(1, 9);
      const A = a1 - a2, B = b1 - b2, C = c1 - c2;
      return { q: 'Simplify ' + a1 + 'a + ' + b1 + 'b − ' + a2 + 'a + ' + c1 + ' − ' + F.term(b2, 'b') + ' − ' + c2, a: ex([[A, 'a'], [B, 'b'], [C, '']]), w: ['a: ' + a1 + 'a − ' + a2 + 'a = ' + F.term(A, 'a'), 'b: ' + b1 + 'b − ' + F.term(b2, 'b') + ' = ' + (B === 0 ? '0, so the b terms cancel' : F.term(B, 'b')), 'numbers: ' + c1 + ' − ' + c2 + ' = ' + n(C)] };
    },
    extend: (r) => {
      const p = r.int(3, 6), q = r.int(1, 2), s = r.int(2, 7), t = r.int(s + 1, 11), u = r.int(2, 6), v = r.int(1, 5);
      return { q: 'Simplify fully\n' + p + 'x^2 + ' + s + 'x − ' + F.term(q, 'x^2') + ' − ' + t + 'x + ' + u + 'xy − ' + F.term(v, 'yx'), a: ex([[p - q, 'x^2'], [s - t, 'x'], [u - v, 'xy']]), w: ['x^2: ' + p + 'x^2 − ' + F.term(q, 'x^2') + ' = ' + F.term(p - q, 'x^2'), 'x: ' + s + 'x − ' + t + 'x = ' + F.term(s - t, 'x'), 'xy and yx are like terms: ' + u + 'xy − ' + F.term(v, 'xy') + ' = ' + F.term(u - v, 'xy')] };
    },
  });

  topic('7.03.05', {
    title: 'Expanding single brackets',
    notes: [
      'Expand means multiply **every** term inside the bracket by the term outside.',
      'a(b + c) = ab + ac',
      'A negative outside changes **every** sign inside: −2(x − 3) = −2x + 6.',
      'To expand and simplify: expand each bracket, then collect like terms.',
    ],
    example: { q: 'Expand and simplify 3(2x\u00a0+\u00a05)\u00a0−\u00a02(x\u00a0−\u00a04)', steps: ['3(2x + 5) = 6x + 15', '−2(x − 4) = −2x + 8', '6x + 15 − 2x + 8'], a: '4x + 23' },
    tips: ['−4(p − 3) = −4p + 12, not −4p − 12.', 'Draw arrows from the outside term to each term inside so none are missed.'],
    support: (r) => {
      const k = r.int(2, 9), a = r.int(2, 5), c = r.int(1, 9), k2 = r.int(2, 9), c2 = r.int(1, 9);
      return { parts: [
        { q: 'Expand ' + k + '(' + a + 'x − ' + c + ')', a: ex([[k * a, 'x'], [-k * c, '']]), w: [k + ' × ' + a + 'x = ' + k * a + 'x,  ' + k + ' × ' + M + c + ' = ' + n(-k * c)] },
        { q: 'Expand ' + k2 + '(y + ' + c2 + ')', a: ex([[k2, 'y'], [k2 * c2, '']]) },
      ] };
    },
    core: (r) => {
      const k = -r.int(2, 6), a = r.int(2, 5), c = r.int(1, 9);
      const p = r.int(2, 5), q = r.int(1, 6), s = r.int(2, 5), t = r.int(1, 6);
      return { parts: [
        { q: 'Expand ' + n(k) + '(' + a + 'x − ' + c + ')', a: ex([[k * a, 'x'], [-k * c, '']]), w: [n(k) + ' × ' + a + 'x = ' + n(k * a) + 'x', n(k) + ' × ' + M + c + ' = +' + -k * c] },
        { q: 'Expand and simplify ' + p + '(x + ' + q + ') + ' + s + '(x − ' + t + ')', a: ex([[p + s, 'x'], [p * q - s * t, '']]), w: [ex([[p, 'x'], [p * q, '']]) + ' + ' + ex([[s, 'x'], [-s * t, '']]), 'Collect: ' + (p + s) + 'x and ' + p * q + ' − ' + s * t + ' = ' + n(p * q - s * t)] },
      ] };
    },
    extend: (r) => {
      const a = r.int(2, 5), c = r.int(2, 7), p = r.int(2, 5), q = r.int(1, 6), s = r.not(2, 4, [2 * p]), t = r.int(1, 7);
      const k = r.int(3, 12), m = r.int(2, 5), d = r.int(1, 6);
      return { parts: [
        { q: 'Expand x(' + a + 'x − ' + c + ')', a: ex([[a, 'x^2'], [-c, 'x']]), w: ['x × ' + a + 'x = ' + a + 'x^2,  x × ' + M + c + ' = ' + M + c + 'x'] },
        { q: 'Expand and simplify ' + p + '(2x + ' + q + ') − ' + s + '(x − ' + t + ')', a: ex([[2 * p - s, 'x'], [p * q + s * t, '']]), w: [ex([[2 * p, 'x'], [p * q, '']]) + ' ' + M + ' ' + s + 'x + ' + s * t, '= ' + ex([[2 * p - s, 'x'], [p * q + s * t, '']])] },
        { q: 'Expand and simplify ' + k + ' − ' + m + '(x − ' + d + ')', a: ex([[-m, 'x'], [k + m * d, '']]), w: [k + ' − ' + m + 'x + ' + m * d, '= ' + ex([[-m, 'x'], [k + m * d, '']])] },
      ] };
    },
  });

  topic('7.03.06', {
    title: 'Factorising into a bracket',
    notes: [
      'Factorising is the **reverse of expanding**: it puts an expression into a bracket.',
      'Find the **highest common factor (HCF)** of the numbers and of the letters.',
      'Write the HCF outside the bracket, then divide each term by it to fill the bracket.',
      'Always **expand to check** your answer.',
    ],
    example: { q: 'Factorise fully 12x^2 − 8x', steps: ['HCF of 12 and 8 is 4, both terms have x', 'HCF = 4x', '12x^2 ÷ 4x = 3x,   8x ÷ 4x = 2', 'Check: 4x(3x − 2) = 12x^2 − 8x ✓'], a: '4x(3x − 2)' },
    tips: ['"Fully" means use the **highest** common factor: 2(4x + 8) is not finished. 8(x + 2) is.', 'If a whole term is the HCF, leave a 1 in its place: 3x + 3 = 3(x + 1).'],
    support: (r) => {
      const h = r.pick([2, 3, 4, 5]), a = r.not(2, 7, [h, 2 * h, 4, 6]), c = r.not(1, 7, [h, a]);
      const h2 = r.pick([2, 3, 5]), c2 = r.not(2, 7, [h2]);
      const hcf = (x, y) => F.gcd(x, y);
      const A = h * a, C = h * c, g = hcf(A, C);
      const G2 = h2 * c2;
      return { parts: [
        { q: 'Factorise fully ' + A + 'x + ' + C, a: g + '(' + ex([[A / g, 'x'], [C / g, '']]) + ')', w: ['HCF of ' + A + ' and ' + C + ' is ' + g] },
        { q: 'Factorise ' + h2 + 'a − ' + G2, a: h2 + '(a − ' + c2 + ')', w: ['HCF of ' + h2 + ' and ' + G2 + ' is ' + h2] },
      ] };
    },
    core: (r) => {
      const h = r.pick([2, 3, 4, 5]); let a, c; do { a = r.int(2, 5); c = r.int(1, 5); } while (F.gcd(a, c) !== 1);
      const h2 = r.pick([2, 3, 5]); let p, q; do { p = r.int(2, 5); q = r.int(2, 5); } while (F.gcd(p, q) !== 1);
      return { parts: [
        { q: 'Factorise fully ' + h * a + 'x^2 − ' + h * c + 'x', a: h + 'x(' + ex([[a, 'x'], [-c, '']]) + ')', w: ['HCF of the numbers is ' + h + ', both terms contain x', 'HCF = ' + h + 'x'] },
        { q: 'Factorise fully ' + h2 * p + 'ab + ' + h2 * q + 'b', a: h2 + 'b(' + p + 'a + ' + q + ')', w: ['HCF = ' + h2 + 'b'] },
      ] };
    },
    extend: (r) => {
      const h = r.pick([2, 3, 4, 6]); let a, c; do { a = r.int(2, 5); c = r.int(2, 5); } while (F.gcd(a, c) !== 1);
      const k = r.pick([4, 6, 8, 9]), m = r.pick([2, 3]);
      return { parts: [
        { q: 'Factorise fully ' + h * a + 'a^2b − ' + h * c + 'ab^2', a: h + 'ab(' + a + 'a − ' + c + 'b)', w: ['Numbers: HCF ' + h + ';  letters: both have a and b', 'HCF = ' + h + 'ab'] },
        { q: 'Factorise fully ' + k * m + 'x^3 + ' + k + 'x^2', a: k + 'x^2(' + m + 'x + 1)', w: ['HCF = ' + k + 'x^2', k + 'x^2 ÷ ' + k + 'x^2 = 1, so a 1 is left in the bracket'] },
      ] };
    },
  });

  topic('7.03.07', {
    title: 'Solving one-step and two-step equations',
    notes: [
      'Solving means finding the value of the letter that makes the equation true.',
      'Do the **same to both sides** using inverse operations.',
      'For two steps, undo **+ or − first**, then × or ÷.',
      'Check by substituting your answer back into the equation.',
    ],
    example: { q: 'Solve 4x − 7 = 21', steps: ['+ 7 to both sides: 4x = 28', '÷ 4 both sides: x = 7', 'Check: 4 × 7 − 7 = 21 ✓'], a: 'x = 7' },
    tips: ['Line up the = signs and write one step per line.', 'An answer can be negative or a fraction. That is fine.'],
    support: (r) => {
      const x1 = r.int(3, 15), a = r.int(3, 12), x2 = r.int(2, 9), k = r.int(2, 9), x3 = r.int(2, 9), d = r.int(2, 6);
      return { parts: [
        { q: 'Solve x + ' + a + ' = ' + (x1 + a), a: 'x = ' + x1, w: ['− ' + a + ' both sides'] },
        { q: 'Solve ' + k + 'x = ' + k * x2, a: 'x = ' + x2, w: ['÷ ' + k + ' both sides'] },
        { q: 'Solve {x|' + d + '} = ' + x3, a: 'x = ' + d * x3, w: ['× ' + d + ' both sides'] },
      ] };
    },
    core: (r) => {
      const x1 = r.int(2, 9), a = r.int(2, 7), c = r.int(1, 12), x2 = r.int(2, 9), k = r.int(3, 9), m = r.int(1, 9), d = r.int(2, 5), x3 = d * r.int(2, 6), s = r.int(1, x3 / d - 1);
      return { parts: [
        { q: 'Solve ' + a + 'x + ' + c + ' = ' + (a * x1 + c), a: 'x = ' + x1, w: ['− ' + c + ':  ' + a + 'x = ' + a * x1, '÷ ' + a + ':  x = ' + x1] },
        { q: 'Solve ' + k + 'x − ' + m + ' = ' + n(k * x2 - m), a: 'x = ' + x2, w: ['+ ' + m + ':  ' + k + 'x = ' + k * x2, '÷ ' + k + ':  x = ' + x2] },
        { q: 'Solve {x|' + d + '} − ' + s + ' = ' + (x3 / d - s), a: 'x = ' + x3, w: ['+ ' + s + ':  {x|' + d + '} = ' + x3 / d, '× ' + d + ':  x = ' + x3] },
      ] };
    },
    extend: (r) => {
      const x1 = -r.int(2, 6), c = r.int(5, 15), a = r.int(2, 5);
      // d is coprime with m, so some x in any d consecutive values makes m·x + 1 a multiple of d
      const m = r.int(2, 4), d = r.pick({ 2: [3, 5], 3: [2, 4, 5], 4: [3, 5] }[m]);
      let x2 = r.int(2, 6); while ((m * x2 + 1) % d !== 0) x2++;
      const rhs = (m * x2 + 1) / d;
      return { parts: [
        { q: 'Solve ' + c + ' − ' + a + 'x = ' + (c - a * x1), a: 'x = ' + n(x1), w: ['− ' + c + ':  ' + M + a + 'x = ' + n(-a * x1), '÷ ' + n(-a) + ':  x = ' + n(x1)] },
        { q: 'Solve {' + m + 'x + 1|' + d + '} = ' + rhs, a: 'x = ' + x2, w: ['× ' + d + ':  ' + m + 'x + 1 = ' + d * rhs, '− 1:  ' + m + 'x = ' + (d * rhs - 1), '÷ ' + m + ':  x = ' + x2] },
      ] };
    },
  });

  topic('7.03.08', {
    title: 'Equations with brackets and unknowns on both sides',
    notes: [
      '**Expand** any brackets first.',
      'Get the letters on **one side**: subtract the smaller letter term from both sides.',
      'Then solve the two-step equation that is left.',
      'With fractions, multiply every term by the denominator (or the LCM of the denominators).',
    ],
    example: { q: 'Solve 5(x − 3) = 2x + 9', steps: ['Expand: 5x − 15 = 2x + 9', '− 2x:  3x − 15 = 9', '+ 15:  3x = 24', '÷ 3:  x = 8', 'Check: 5 × 5 = 25 and 16 + 9 = 25 ✓'], a: 'x = 8' },
    tips: ['Move the **smaller** letter term so that your x term stays positive.', 'Multiply out −3(x − 2) as −3x + 6. Watch the signs.'],
    support: (r) => {
      const x = r.int(2, 9), k = r.int(2, 6), a = r.int(1, 8);
      const x2 = r.int(2, 9), p = r.int(4, 8), q = r.int(1, p - 2);
      const c = r.int(1, Math.min(9, (p - q) * x2 - 1));
      const rhs = p * x2 - q * x2 - c;
      return { parts: [
        { q: 'Solve ' + k + '(x + ' + a + ') = ' + k * (x + a), a: 'x = ' + x, w: ['Expand: ' + k + 'x + ' + k * a + ' = ' + k * (x + a), '− ' + k * a + ':  ' + k + 'x = ' + k * x, '÷ ' + k + ':  x = ' + x] },
        { q: 'Solve ' + p + 'x − ' + c + ' = ' + F.term(q, 'x') + ' + ' + rhs, a: 'x = ' + x2, w: ['− ' + F.term(q, 'x') + ':  ' + F.term(p - q, 'x') + ' − ' + c + ' = ' + rhs, '+ ' + c + ':  ' + F.term(p - q, 'x') + ' = ' + (rhs + c), '÷ ' + (p - q) + ':  x = ' + x2] },
      ] };
    },
    core: (r) => {
      let x = r.int(2, 9); const p = r.int(3, 6), a = r.int(1, 5), q = r.int(1, p - 2);
      if (p * (x - a) - q * x === 0) x++;   // never "+ 0" on the right
      const c = p * (x - a) - q * x;
      return { q: 'Solve ' + p + '(x − ' + a + ') = ' + F.term(q, 'x') + ' ' + F.signed(c), a: 'x = ' + x, w: ['Expand: ' + p + 'x − ' + p * a + ' = ' + F.term(q, 'x') + ' ' + F.signed(c), '− ' + F.term(q, 'x') + ':  ' + F.term(p - q, 'x') + ' − ' + p * a + ' = ' + n(c), '+ ' + p * a + ':  ' + F.term(p - q, 'x') + ' = ' + (c + p * a), '÷ ' + (p - q) + ':  x = ' + x] };
    },
    extend: (r) => {
      if (r.chance(0.5)) {
        // (x + a)/3 = (x − c)/2  →  2x + 2a = 3x − 3c  →  x = 2a + 3c (always a whole number)
        const a = r.int(1, 8), c = r.int(1, 6);
        const xx = 2 * a + 3 * c;
        return { q: 'Solve {x + ' + a + '|3} = {x − ' + c + '|2}', a: 'x = ' + xx, w: ['× 6:  2(x + ' + a + ') = 3(x − ' + c + ')', '2x + ' + 2 * a + ' = 3x − ' + 3 * c, '+ ' + 3 * c + ', − 2x:  ' + (2 * a + 3 * c) + ' = x'] };
      }
      let x = r.int(2, 8); const p = r.int(3, 5), a = r.int(1, 4), q = r.int(2, p - 1), c = r.int(1, 6);
      // p(2x − a) = q(x + c) + k; k and qc + k must not be 0 (each is 0 for at most one x, so this ends within 2 steps)
      while (p * (2 * x - a) - q * (x + c) === 0 || p * (2 * x - a) - q * x === 0) x++;
      const k = p * (2 * x - a) - q * (x + c);
      return { q: 'Solve ' + p + '(2x − ' + a + ') = ' + q + '(x + ' + c + ') ' + F.signed(k), a: 'x = ' + x, w: ['Expand: ' + 2 * p + 'x − ' + p * a + ' = ' + q + 'x + ' + q * c + ' ' + F.signed(k), 'Simplify right side: ' + q + 'x ' + F.signed(q * c + k), '− ' + q + 'x:  ' + (2 * p - q) + 'x − ' + p * a + ' = ' + n(q * c + k), '+ ' + p * a + ':  ' + (2 * p - q) + 'x = ' + (q * c + k + p * a), '÷ ' + (2 * p - q) + ':  x = ' + x] };
    },
  });

  topic('7.03.09', {
    title: 'Forming and solving equations',
    notes: [
      'Choose a letter for the unknown and say what it stands for.',
      'Turn the words into an equation. Use facts you know (angles in a triangle = 180°, perimeter = sum of sides).',
      'Solve the equation, then **answer the question that was asked**.',
    ],
    example: { q: 'I think of a number, multiply it by 4 and subtract 5. The answer is 31. Find my number.', steps: ['Let the number be n', '4n − 5 = 31', '4n = 36', 'n = 9'], a: 'My number is 9' },
    tips: ['Write "Let x = ..." first. Examiners want to see the equation.', 'Check the answer makes sense: lengths and ages cannot be negative.'],
    support: (r) => {
      const x = r.int(3, 15), m = r.int(2, 6), a = r.int(2, 12);
      return { q: 'I think of a number. I multiply it by ' + m + ' and add ' + a + '. The answer is ' + (m * x + a) + '.\nWrite an equation and solve it to find my number.', a: x, w: ['Let the number be n:  ' + m + 'n + ' + a + ' = ' + (m * x + a), m + 'n = ' + m * x, 'n = ' + x] };
    },
    core: (r) => {
      if (r.chance(0.5)) {
        let k, x; do { k = r.int(4, 40); x = (180 - k) / 4; } while (x !== Math.floor(x) || x < 15);
        return { q: 'The angles of a triangle are x, 2x and x + ' + k + ' degrees.\nWrite an equation and solve it to find x.', a: 'x = ' + x, w: ['Angles in a triangle add to 180°', 'x + 2x + x + ' + k + ' = 180', '4x + ' + k + ' = 180', '4x = ' + (180 - k), 'x = ' + x] };
      }
      const w = r.int(3, 9), ext = r.int(2, 6), l = w + ext, P = 2 * (w + l);
      return { q: 'A rectangle is w cm wide. Its length is ' + ext + ' cm more than its width. Its perimeter is ' + P + ' cm.\nWrite an equation and solve it to find the width.', a: 'w = ' + w + ' cm', w: ['w + (w + ' + ext + ') + w + (w + ' + ext + ') = ' + P, '4w + ' + 2 * ext + ' = ' + P, '4w = ' + (P - 2 * ext), 'w = ' + w] };
    },
    extend: (r) => {
      if (r.chance(0.5)) {
        const n0 = r.int(5, 30), sum = 3 * n0 + 3;
        return { q: 'Three consecutive numbers add up to ' + sum + '. Form and solve an equation to find the three numbers.', a: n0 + ', ' + (n0 + 1) + ', ' + (n0 + 2), w: ['Let the numbers be n, n + 1, n + 2', '3n + 3 = ' + sum, '3n = ' + (sum - 3), 'n = ' + n0] };
      }
      const nm = r.name(); let nm2; do { nm2 = r.name(); } while (nm2 === nm);
      const a = r.int(4, 10), k = r.pick([2, 3, 4]), yrs = r.int(2, 8);
      const total = a + yrs + k * a + yrs;
      return { q: nm + ' is ' + k + ' times as old as ' + nm2 + '. In ' + yrs + ' years, their ages will add up to ' + total + '. How old is ' + nm + ' now?', a: k * a + ' years old', w: ['Let ' + nm2 + "'s age be x, so " + nm + ' is ' + k + 'x', '(x + ' + yrs + ') + (' + k + 'x + ' + yrs + ') = ' + total, (k + 1) + 'x + ' + 2 * yrs + ' = ' + total, 'x = ' + a + ', so ' + nm + ' is ' + k + ' × ' + a + ' = ' + k * a] };
    },
  });

  topic('7.03.10', {
    title: 'Multiplying powers',
    notes: [
      'a^3 means a × a × a. The small number is the **index** (power).',
      'When you multiply powers of the **same base**, **add** the indices: a^m × a^n = a^{m+n}.',
      'A letter on its own has index 1: x = x^1.',
      'With numbers in front, multiply the numbers and add the indices: 3a^2 × 4a^5 = 12a^7.',
    ],
    example: { q: 'Simplify 2x^3 × 5x^4', steps: ['Numbers: 2 × 5 = 10', 'Powers: x^3 × x^4 = x^{3+4} = x^7'], a: '10x^7' },
    tips: ['a^3 × a^4 = a^7, not a^{12}. Add, do not multiply.', 'You can only add indices when the bases are the same: a^2 × b^3 stays as a^2b^3.'],
    support: (r) => {
      const m = r.int(2, 6), k = r.int(2, 6), base = r.pick([2, 3, 5, 7]), p = r.int(2, 5), q = r.int(2, 6);
      return { parts: [
        { q: 'Simplify a^' + m + ' × a^' + k, a: 'a^{' + (m + k) + '}', w: [m + ' + ' + k + ' = ' + (m + k)] },
        { q: 'Write ' + base + '^' + p + ' × ' + base + '^' + q + ' as a single power of ' + base, a: base + '^{' + (p + q) + '}' },
      ] };
    },
    core: (r) => {
      const c1 = r.int(2, 5), c2 = r.int(2, 6), m = r.int(2, 5), k = r.int(2, 6), p = r.int(2, 5), q = r.int(2, 5);
      return { parts: [
        { q: 'Simplify ' + c1 + 'a^' + m + ' × ' + c2 + 'a^' + k, a: c1 * c2 + 'a^{' + (m + k) + '}', w: [c1 + ' × ' + c2 + ' = ' + c1 * c2 + ',  ' + m + ' + ' + k + ' = ' + (m + k)] },
        { q: 'Simplify x^' + p + ' × x × x^' + q, a: 'x^{' + (p + q + 1) + '}', w: ['x = x^1, so ' + p + ' + 1 + ' + q + ' = ' + (p + q + 1)] },
      ] };
    },
    extend: (r) => {
      const k = r.int(2, 6), tot = r.int(k + 3, 12), c1 = r.int(2, 5), c2 = r.int(2, 5), a1 = r.int(2, 4), b1 = r.int(2, 5);
      return { parts: [
        { q: 'Find the missing power:  a^☐ × a^' + k + ' = a^{' + tot + '}', a: n(tot - k), w: [tot + ' − ' + k + ' = ' + (tot - k)] },
        { q: 'Simplify ' + c1 + 'x^' + a1 + 'y × ' + c2 + 'x^2y^' + b1, a: c1 * c2 + 'x^' + (a1 + 2) + 'y^' + (b1 + 1), w: [c1 + ' × ' + c2 + ' = ' + c1 * c2, 'x: ' + a1 + ' + 2 = ' + (a1 + 2) + ',  y: 1 + ' + b1 + ' = ' + (b1 + 1)] },
      ] };
    },
  });

  topic('7.03.11', {
    title: 'Dividing powers',
    notes: [
      'When you divide powers of the **same base**, **subtract** the indices: a^m ÷ a^n = a^{m−n}.',
      'With numbers in front, divide the numbers and subtract the indices: 12x^7 ÷ 3x^2 = 4x^5.',
      'Anything to the power 0 is 1: a^4 ÷ a^4 = a^0 = 1.',
      'A fraction line means divide: {a^9|a^3} = a^6.',
    ],
    example: { q: 'Simplify {a^5 × a^4|a^3}', steps: ['Top: a^5 × a^4 = a^9 (add)', 'Divide: a^9 ÷ a^3 = a^6 (subtract)'], a: 'a^6' },
    tips: ['a^6 ÷ a^2 = a^4, not a^3. Subtract, do not divide the indices.', 'Do the top of a fraction first, then divide.'],
    support: (r) => {
      const m = r.int(6, 12), k = r.int(2, m - 2), base = r.pick([3, 5, 7, 10]), p = r.int(6, 10), q = r.int(2, p - 2);
      return { parts: [
        { q: 'Simplify a^' + m + ' ÷ a^' + k, a: 'a^{' + (m - k) + '}', w: [m + ' − ' + k + ' = ' + (m - k)] },
        { q: 'Write ' + base + '^{' + p + '} ÷ ' + base + '^' + q + ' as a single power of ' + base, a: base + '^{' + (p - q) + '}' },
      ] };
    },
    core: (r) => {
      const d = r.int(2, 6), qn = r.int(2, 6), m = r.int(5, 9), k = r.int(2, m - 2), p = r.int(3, 6), q = r.int(2, 5), s = r.int(2, p + q - 2);
      return { parts: [
        { q: 'Simplify ' + d * qn + 'x^' + m + ' ÷ ' + d + 'x^' + k, a: qn + 'x^{' + (m - k) + '}', w: [d * qn + ' ÷ ' + d + ' = ' + qn + ',  ' + m + ' − ' + k + ' = ' + (m - k)] },
        { q: 'Simplify {a^' + p + ' × a^' + q + '|a^' + s + '}', a: F.pow('a', p + q - s), w: ['Top: a^{' + (p + q) + '}', (p + q) + ' − ' + s + ' = ' + (p + q - s)] },
      ] };
    },
    extend: (r) => {
      const c = r.int(2, 5), qn = r.int(2, 6), p = r.int(6, 9), p2 = r.int(2, 4), q = r.int(3, 5), tot = r.int(8, 12), res = r.int(2, 5);
      const k = r.int(3, 7);
      return { parts: [
        { q: 'Simplify {' + c * qn + 'p^' + p + 'q^' + q + '|' + c + 'p^' + p2 + 'q}', a: qn + 'p^' + (p - p2) + 'q^' + (q - 1), w: [c * qn + ' ÷ ' + c + ' = ' + qn, 'p: ' + p + ' − ' + p2 + ' = ' + (p - p2) + ',  q: ' + q + ' − 1 = ' + (q - 1)] },
        { q: 'Find the missing power:  x^{' + tot + '} ÷ x^☐ = x^' + res, a: n(tot - res) },
        { q: 'Work out ' + k + '^5 ÷ ' + k + '^5 and explain your answer.', a: '1, because ' + k + '^5 ÷ ' + k + '^5 = ' + k + '^0 = 1 (anything divided by itself is 1)' },
      ] };
    },
  });

  topic('7.03.12', {
    title: 'Powers of powers (indices with brackets)',
    notes: [
      'A power of a power: **multiply** the indices: (a^m)^n = a^{mn}.',
      '(a^2)^3 = a^2 × a^2 × a^2 = a^6.',
      'Every part inside the bracket is raised to the power: (2a^3)^2 = 2^2 × a^6 = 4a^6.',
      'Use all three laws together: multiply → add, divide → subtract, brackets → multiply.',
    ],
    example: { q: 'Work out (2^3)^2 × 2^4. Give your answer as a power of 2.', steps: ['(2^3)^2 = 2^6 (multiply 3 × 2)', '2^6 × 2^4 = 2^{10} (add)'], a: '2^{10} = 1024' },
    tips: ['(3x^2)^2 = 9x^4, not 3x^4. Square the number too.', '(a^3)^4 = a^{12}, but a^3 × a^4 = a^7. Read the question carefully.'],
    support: (r) => {
      const m = r.int(2, 5), k = r.int(2, 4), p = r.int(2, 4), q = r.int(2, 5);
      return { parts: [
        { q: 'Simplify (a^' + m + ')^' + k, a: 'a^{' + m * k + '}', w: [m + ' × ' + k + ' = ' + m * k] },
        { q: 'Simplify (x^' + p + ')^' + q, a: 'x^{' + p * q + '}' },
      ] };
    },
    core: (r) => {
      const m = r.pick([2, 3]), k = 2, e = r.int(1, 3), c = r.int(2, 5), p = r.int(2, 4);
      const tot = m * k + e;
      return { parts: [
        { q: 'Work out (2^' + m + ')^' + k + ' × 2^' + e + '. Give your answer as a power of 2 and as an ordinary number.', a: '2^{' + tot + '} = ' + 2 ** tot, w: ['(2^' + m + ')^' + k + ' = 2^' + m * k, '2^' + m * k + ' × 2^' + e + ' = 2^{' + tot + '}'] },
        { q: 'Simplify (' + c + 'a^' + p + ')^2', a: c * c + 'a^' + 2 * p, w: [c + '^2 = ' + c * c + ',  (a^' + p + ')^2 = a^' + 2 * p] },
      ] };
    },
    extend: (r) => {
      const c = r.int(2, 3), p = r.int(2, 4), k = r.int(3, 4), m = r.int(2, 4), e = r.int(2, m * k - 1);
      return { parts: [
        { q: 'Simplify (' + c + 'x^' + p + 'y)^3', a: c ** 3 + 'x^' + 3 * p + 'y^3', w: [c + '^3 = ' + c ** 3, '(x^' + p + ')^3 = x^' + 3 * p + ',  y^3'] },
        { q: 'Simplify {(a^' + m + ')^' + k + '|a^' + e + '}', a: F.pow('a', m * k - e), w: ['(a^' + m + ')^' + k + ' = a^{' + m * k + '}', m * k + ' − ' + e + ' = ' + (m * k - e)] },
      ] };
    },
  });
})();
