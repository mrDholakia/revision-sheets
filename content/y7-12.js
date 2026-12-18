/* Year 7 · Unit 7.12 Algebra Review and Inequalities */
(function () {
  const { topic, fmt: F } = RS;
  const n = F.n, b = F.b, M = F.MINUS, ex = F.expr, term = F.term, sg = F.signed;
  /** monomial: mono(3, [['a', 2], ['b', 1]]) = 3a^{2}b */
  const mono = (c, vars) => {
    const s = vars.filter((v) => v[1] !== 0).map(([l, p]) => F.pow(l, p)).join('');
    if (!s) return n(c);
    return (c === 1 ? '' : c === -1 ? M : n(c)) + s;
  };

  topic('7.12.01', {
    title: 'Simplifying expressions',
    notes: [
      'A **term** is a number, a letter or a product such as 5ab. The number in front of the letters is the **coefficient**.',
      'Like terms have the same letters with the same powers: 4x^2 and −x^2 are like terms, but x^2 and x are not.',
      'ab and ba are like terms (3 × 2 = 2 × 3). Write the letters in alphabetical order.',
      'Keep each sign with the term after it, then add or subtract the coefficients.',
      'Order the answer: higher powers first, numbers last, e.g. x^2 + xy + 2x + 3.',
    ],
    example: { q: 'Simplify 6xy + 4x^2 − 2yx − x^2 + 3x', steps: ['x^2 terms: 4x^2 − x^2 = 3x^2', 'xy terms: 6xy − 2yx = 4xy (yx is the same as xy)', '3x has no like terms, so it stays as it is'], a: '3x^2 + 4xy + 3x' },
    tips: ['In 7ab − 3a^2 the a^2 term is −3a^2: the minus sign goes with it.', 'A letter on its own has coefficient 1: 5p − p = 4p, not 5.'],
    support: (r) => {
      const a1 = r.int(4, 9), a2 = r.int(1, a1 - 1), b1 = r.int(1, 7), b2 = r.int(1, 6);
      const p1 = r.int(4, 9), p2 = r.int(1, p1 - 1), q1 = r.int(1, 6), q2 = r.int(1, 5);
      return { parts: [
        { q: 'Simplify ' + a1 + 'a + ' + term(b1, 'b') + ' − ' + term(a2, 'a') + ' + ' + term(b2, 'b'), a: ex([[a1 - a2, 'a'], [b1 + b2, 'b']]), w: ['a terms: ' + a1 + 'a − ' + term(a2, 'a') + ' = ' + term(a1 - a2, 'a'), 'b terms: ' + term(b1, 'b') + ' + ' + term(b2, 'b') + ' = ' + term(b1 + b2, 'b')] },
        { q: 'Simplify ' + p1 + 'pq + ' + term(q1, 'p') + ' − ' + term(p2, 'pq') + ' + ' + term(q2, 'p'), a: ex([[p1 - p2, 'pq'], [q1 + q2, 'p']]), w: ['pq terms: ' + p1 + 'pq − ' + term(p2, 'pq') + ' = ' + term(p1 - p2, 'pq'), 'p terms: ' + term(q1, 'p') + ' + ' + term(q2, 'p') + ' = ' + term(q1 + q2, 'p')] },
      ] };
    },
    core: (r) => {
      const c1 = r.int(3, 7), c4 = r.not(1, 6, [c1]), c2 = r.int(2, 8), c5 = r.not(1, 9, [c2]), c3 = r.int(1, 9);
      const d1 = r.int(2, 7), d2 = r.int(1, 5), d3 = r.int(1, 6), d4 = r.not(1, 6, [d3]);
      return { parts: [
        { q: 'Simplify ' + c1 + 'x^2 − ' + c2 + 'x + ' + c3 + ' − ' + term(c4, 'x^2') + ' + ' + term(c5, 'x'), a: ex([[c1 - c4, 'x^2'], [c5 - c2, 'x'], [c3, '']]), w: ['x^2 terms: ' + c1 + 'x^2 − ' + term(c4, 'x^2') + ' = ' + term(c1 - c4, 'x^2'), 'x terms: ' + M + c2 + 'x + ' + term(c5, 'x') + ' = ' + term(c5 - c2, 'x'), 'The number ' + c3 + ' stays'] },
        { q: 'Simplify ' + d1 + 'ab − ' + term(d3, 'a^2') + ' + ' + term(d2, 'ba') + ' + ' + term(d4, 'a^2'), a: ex([[d4 - d3, 'a^2'], [d1 + d2, 'ab']]), w: ['ba is the same as ab: ' + d1 + 'ab + ' + term(d2, 'ab') + ' = ' + (d1 + d2) + 'ab', 'a^2 terms: ' + M + term(d3, 'a^2') + ' + ' + term(d4, 'a^2') + ' = ' + term(d4 - d3, 'a^2')] },
      ] };
    },
    extend: (r) => {
      const p = r.int(4, 8), q = r.int(1, p - 1), s = r.int(2, 6), u = r.int(1, 5), t = r.int(2, 9), w0 = r.int(3, 9), v = r.not(1, 9, [w0]);
      // redraw until the three sides really make a triangle when x = k
      let a1, b1, a2, b2, a3, b3, k, ok = false;
      for (let tries = 0; tries < 300 && !ok; tries++) {
        a1 = r.int(2, 5); b1 = r.int(1, 9); a2 = r.int(2, 6); b2 = r.int(1, 3); a3 = r.int(1, 4); b3 = r.int(1, 8); k = r.int(2, 6);
        const sd = [a1 * k + b1, a2 * k - b2, a3 * k + b3].sort((x, y) => x - y);
        ok = sd[0] + sd[1] > sd[2];
      }
      if (!ok) { a1 = 3; b1 = 2; a2 = 3; b2 = 1; a3 = 2; b3 = 4; k = 4; }
      const A = a1 + a2 + a3, B = b1 - b2 + b3, P = A * k + B;
      return { parts: [
        { q: 'Simplify ' + p + 'x^2 + ' + s + 'xy − ' + t + 'x − ' + term(q, 'x^2') + ' + ' + term(u, 'yx') + ' + ' + w0 + ' − ' + v, a: ex([[p - q, 'x^2'], [s + u, 'xy'], [-t, 'x'], [w0 - v, '']]), w: ['x^2: ' + p + 'x^2 − ' + term(q, 'x^2') + ' = ' + term(p - q, 'x^2'), 'xy and yx are like terms: ' + s + 'xy + ' + term(u, 'xy') + ' = ' + (s + u) + 'xy', 'numbers: ' + w0 + ' − ' + v + ' = ' + n(w0 - v)] },
        { q: 'A triangle has sides ' + ex([[a1, 'x'], [b1, '']]) + ', ' + ex([[a2, 'x'], [-b2, '']]) + ' and ' + ex([[a3, 'x'], [b3, '']]) + ' cm.\nWrite a simplified expression for its perimeter, then find the perimeter when x = ' + k + '.', a: ex([[A, 'x'], [B, '']]) + ' cm;  ' + P + ' cm', w: ['x terms: ' + a1 + 'x + ' + a2 + 'x + ' + term(a3, 'x') + ' = ' + A + 'x', 'numbers: ' + b1 + ' − ' + b2 + ' + ' + b3 + ' = ' + n(B), 'x = ' + k + ':  ' + A + ' × ' + k + (B ? ' ' + sg(B) : '') + ' = ' + P] },
      ] };
    },
  });

  topic('7.12.02', {
    title: 'Using the laws of indices',
    notes: [
      'Multiplying terms: **multiply** the coefficients and **add** the indices of each letter.',
      'Dividing terms: **divide** the coefficients and **subtract** the indices of each letter.',
      'Deal with one letter at a time. A letter with no index has index 1: b = b^1.',
      'A division can be written as a fraction: 12x^5 ÷ 3x^2 = {12x^5|3x^2} = 4x^3.',
    ],
    example: { q: 'Simplify 5a^2b × 4ab^3 ÷ 10a^2b^2', steps: ['Multiply: 5 × 4 = 20,  a^2 × a = a^3,  b × b^3 = b^4, so 20a^3b^4', 'Divide by 10a^2b^2:  20 ÷ 10 = 2,  a^{3 − 2} = a,  b^{4 − 2} = b^2'], a: '2ab^2' },
    tips: ['2a^3 × 5a^4 = 10a^7: multiply the 2 and 5 but **add** the indices 3 and 4.', 'Check the letters separately: in 6p^2q ÷ 2pq the q terms cancel completely, leaving 3p.'],
    support: (r) => {
      const c1 = r.int(2, 6), c2 = r.int(2, 5), p = r.int(2, 4), q = r.int(2, 4);
      const d = r.int(2, 5), k = r.int(2, 6), m = r.int(5, 9), j = r.int(2, m - 1);
      return { parts: [
        { q: 'Simplify ' + mono(c1, [['a', p], ['b', 1]]) + ' × ' + mono(c2, [['a', 1], ['b', q]]), a: mono(c1 * c2, [['a', p + 1], ['b', q + 1]]), w: [c1 + ' × ' + c2 + ' = ' + c1 * c2, 'a: ' + p + ' + 1 = ' + (p + 1) + ',  b: 1 + ' + q + ' = ' + (q + 1)] },
        { q: 'Simplify ' + mono(d * k, [['x', m]]) + ' ÷ ' + mono(d, [['x', j]]), a: mono(k, [['x', m - j]]), w: [d * k + ' ÷ ' + d + ' = ' + k, 'x: ' + m + ' − ' + j + ' = ' + (m - j)] },
      ] };
    },
    core: (r) => {
      const c1 = r.int(2, 4), c2 = r.int(2, 4), c3 = r.int(2, 3), p = r.int(2, 3), q = r.int(2, 4);
      const d = r.int(2, 6), k = r.int(2, 5), e = r.int(1, 3), xp = r.int(e + 1, 7), yq = r.int(2, 6);
      return { parts: [
        { q: 'Simplify ' + mono(c1, [['a', 1]]) + ' × ' + mono(c2, [['a', p], ['b', 1]]) + ' × ' + mono(c3, [['b', q]]), a: mono(c1 * c2 * c3, [['a', p + 1], ['b', q + 1]]), w: [c1 + ' × ' + c2 + ' × ' + c3 + ' = ' + c1 * c2 * c3, 'a: 1 + ' + p + ' = ' + (p + 1) + ',  b: 1 + ' + q + ' = ' + (q + 1)] },
        { q: 'Simplify {' + mono(d * k, [['x', xp], ['y', yq]]) + '|' + mono(d, [['x', e], ['y', 1]]) + '}', a: mono(k, [['x', xp - e], ['y', yq - 1]]), w: [d * k + ' ÷ ' + d + ' = ' + k, 'x: ' + xp + ' − ' + e + ' = ' + (xp - e) + ',  y: ' + yq + ' − 1 = ' + (yq - 1)] },
      ] };
    },
    extend: (r) => {
      const c1 = r.int(2, 6), c2 = r.int(2, 6), P = c1 * c2;
      const divs = []; for (let i = 2; i <= P / 2; i++) if (P % i === 0) divs.push(i);
      const c3 = r.pick(divs), k = P / c3;
      const a = r.int(2, 4), bq = r.int(2, 4), e = r.int(1, a), f = r.int(1, bq);
      const s1 = r.int(2, 5), s = r.int(1, 3), t = r.int(1, 3), kk = r.int(2, 4), pa = r.int(2, 4);
      return { parts: [
        { q: 'Simplify ' + mono(c1, [['x', a], ['y', 1]]) + ' × ' + mono(c2, [['x', 1], ['y', bq]]) + ' ÷ ' + mono(c3, [['x', e], ['y', f]]), a: mono(k, [['x', a + 1 - e], ['y', bq + 1 - f]]), w: ['Multiply: ' + mono(P, [['x', a + 1], ['y', bq + 1]]), 'Divide: ' + P + ' ÷ ' + c3 + ' = ' + k + ',  x: ' + (a + 1) + ' − ' + e + ' = ' + (a + 1 - e) + ',  y: ' + (bq + 1) + ' − ' + f + ' = ' + (bq + 1 - f)] },
        { q: 'Find the missing term:  ' + mono(s1, [['a', pa], ['b', 1]]) + ' × ☐ = ' + mono(s1 * kk, [['a', pa + s], ['b', 1 + t]]), a: mono(kk, [['a', s], ['b', t]]), w: ['Divide: ' + s1 * kk + ' ÷ ' + s1 + ' = ' + kk, 'a: ' + (pa + s) + ' − ' + pa + ' = ' + s + ',  b: ' + (1 + t) + ' − 1 = ' + t] },
      ] };
    },
  });

  topic('7.12.03', {
    title: 'Expanding and simplifying brackets',
    notes: [
      'Multiply **every** term inside a bracket by the term in front of it.',
      'Pay close attention to signs: − × − = + and − × + = −.',
      'A negative in front changes the sign of every term inside: −5(x − 2) = −5x + 10.',
      'After expanding, collect the x terms and the number terms.',
    ],
    example: { q: 'Expand and simplify 4(2x\u00a0−\u00a03)\u00a0−\u00a03(x\u00a0−\u00a05)', steps: ['4(2x − 3) = 8x − 12', '−3(x − 5) = −3x + 15', 'x terms: 8x − 3x = 5x;  numbers: −12 + 15 = 3'], a: '5x + 3' },
    tips: ['−3(x − 5) is −3x + 15, not −3x − 15: the minus in front belongs to the 3.', 'Check by substituting x = 1 into the question and your answer: both should give the same value.'],
    support: (r) => {
      const k = r.int(2, 5), a = r.int(2, 4), c = r.int(1, 7), m = r.int(2, 6), dd = r.int(1, 6);
      const k2 = r.int(2, 7), c2 = r.int(1, 9);
      return { parts: [
        { q: 'Expand and simplify ' + k + '(' + a + 'x + ' + c + ') + ' + m + '(x + ' + dd + ')', a: ex([[k * a + m, 'x'], [k * c + m * dd, '']]), w: [k * a + 'x + ' + k * c + ' + ' + m + 'x + ' + m * dd, '= ' + ex([[k * a + m, 'x'], [k * c + m * dd, '']])] },
        { q: 'Expand ' + M + k2 + '(x − ' + c2 + ')', a: ex([[-k2, 'x'], [k2 * c2, '']]), w: [M + k2 + ' × x = ' + M + k2 + 'x', M + k2 + ' × ' + M + c2 + ' = +' + k2 * c2] },
      ] };
    },
    core: (r) => {
      let p, a, q, s, bb, t;
      do { p = r.int(2, 6); a = r.int(1, 4); q = r.int(1, 7); s = r.int(2, 5); bb = r.int(1, 3); t = r.int(1, 6); } while (p * a === s * bb);
      let p2, a2, q2, s2, t2;
      do { p2 = r.int(2, 5); a2 = r.int(2, 4); q2 = r.int(1, 6); s2 = r.int(2, 6); t2 = r.int(1, 5); } while (p2 * a2 === s2);
      return { parts: [
        { q: 'Expand and simplify ' + p + '(' + term(a, 'x') + ' + ' + q + ') − ' + s + '(' + term(bb, 'x') + ' − ' + t + ')', a: ex([[p * a - s * bb, 'x'], [p * q + s * t, '']]), w: [p + '(' + term(a, 'x') + ' + ' + q + ') = ' + ex([[p * a, 'x'], [p * q, '']]), M + s + '(' + term(bb, 'x') + ' − ' + t + ') = ' + ex([[-s * bb, 'x'], [s * t, '']]), 'Collect: ' + ex([[p * a - s * bb, 'x'], [p * q + s * t, '']])] },
        { q: 'Expand and simplify ' + p2 + '(' + a2 + 'x − ' + q2 + ') − ' + s2 + '(x + ' + t2 + ')', a: ex([[p2 * a2 - s2, 'x'], [-(p2 * q2 + s2 * t2), '']]), w: [p2 + '(' + a2 + 'x − ' + q2 + ') = ' + ex([[p2 * a2, 'x'], [-p2 * q2, '']]), M + s2 + '(x + ' + t2 + ') = ' + ex([[-s2, 'x'], [-s2 * t2, '']]), 'Collect: ' + ex([[p2 * a2 - s2, 'x'], [-(p2 * q2 + s2 * t2), '']])] },
      ] };
    },
    extend: (r) => {
      const a = r.int(3, 6), bb = r.int(2, a - 1), k = r.int(2, 7), c = r.int(1, 5), R = a * k + bb * c;
      let p, q; do { p = r.int(2, 5); q = r.int(2, 5); } while (p === q);
      const cc = r.int(1, 6), dd = r.int(1, 6);
      return { parts: [
        { q: 'Find k:  ' + a + '(x + k) − ' + bb + '(x − ' + c + ') = ' + ex([[a - bb, 'x'], [R, '']]), a: 'k = ' + k, w: ['Expand: ' + a + 'x + ' + a + 'k − ' + term(bb, 'x') + ' + ' + bb * c, 'x terms give ' + term(a - bb, 'x') + ', so the numbers must match: ' + a + 'k + ' + bb * c + ' = ' + R, a + 'k = ' + (R - bb * c) + ', so k = ' + k] },
        { q: 'Show that ' + p + '(' + q + 'x + ' + cc + ') − ' + q + '(' + p + 'x − ' + dd + ') simplifies to a number, and find that number.', a: (p * cc + q * dd) + ' (' + p * q + 'x − ' + p * q + 'x = 0, so the x terms cancel)', w: [p * q + 'x + ' + p * cc + ' − ' + p * q + 'x + ' + q * dd, 'The x terms cancel: ' + p * q + 'x − ' + p * q + 'x = 0', p * cc + ' + ' + q * dd + ' = ' + (p * cc + q * dd)] },
      ] };
    },
  });

  topic('7.12.04', {
    title: 'Factorising fully',
    notes: [
      'Factorising puts an expression back into brackets. It is the reverse of expanding.',
      'Find the HCF of the coefficients **and** the highest power of each letter that is in **every** term.',
      'Write the HCF outside the bracket. Divide each term by it to find what goes inside.',
      '**Fully** means no common factor is left inside the bracket. Expand to check.',
    ],
    example: { q: 'Factorise fully 12p^2q + 18pq^2', steps: ['HCF of 12 and 18 is 6', 'Both terms contain p and q, so the HCF is 6pq', '12p^2q\u00a0÷\u00a06pq\u00a0=\u00a02p,   18pq^2\u00a0÷\u00a06pq\u00a0=\u00a03q', 'Check: 6pq(2p\u00a0+\u00a03q) = 12p^2q\u00a0+\u00a018pq^2 ✓'], a: '6pq(2p + 3q)' },
    tips: ['2x(3x − 6) is **not** fully factorised: 3x and 6 still share a factor 3. The answer is 6x(x\u00a0−\u00a02).', 'If a whole term is taken out, leave 1 behind: 5x^2 + x = x(5x + 1).'],
    support: (r) => {
      let c, d; do { c = r.int(2, 7); d = r.int(2, 9); } while (F.gcd(c, d) !== 1);
      const h = r.pick([2, 3, 4, 5]); let a, e; do { a = r.int(1, 4); e = r.int(1, 5); } while (F.gcd(a, e) !== 1 || (a === 1 && e === 1));
      return { parts: [
        { q: 'Factorise ' + c + 'x^2 + ' + d + 'x', a: 'x(' + c + 'x + ' + d + ')', w: ['Both terms contain x; ' + c + ' and ' + d + ' have no common factor', 'HCF = x'] },
        { q: 'Factorise fully ' + h * a + 'x^2 − ' + h * e + 'x', a: h + 'x(' + term(a, 'x') + ' − ' + e + ')', w: ['HCF of ' + h * a + ' and ' + h * e + ' is ' + h + '; both terms contain x', 'HCF = ' + h + 'x'] },
      ] };
    },
    core: (r) => {
      const h = r.pick([2, 3, 4, 5, 6]); let a, c; do { a = r.int(1, 5); c = r.int(1, 5); } while (F.gcd(a, c) !== 1 || (a === 1 && c === 1));
      const k = r.pick([2, 3, 4, 5, 7]), m = r.int(2, 5);
      return { parts: [
        { q: 'Factorise fully ' + mono(h * a, [['a', 2], ['b', 1]]) + ' − ' + mono(h * c, [['a', 1], ['b', 2]]), a: h + 'ab(' + term(a, 'a') + ' − ' + term(c, 'b') + ')', w: ['Numbers: HCF of ' + h * a + ' and ' + h * c + ' is ' + h, 'Letters: both terms contain a and b, so the HCF is ' + h + 'ab', mono(h * a, [['a', 2], ['b', 1]]) + ' ÷ ' + h + 'ab = ' + term(a, 'a') + ',   ' + mono(h * c, [['a', 1], ['b', 2]]) + ' ÷ ' + h + 'ab = ' + term(c, 'b')] },
        { q: 'Factorise fully ' + k * m + 'x^3 − ' + k + 'x^2', a: k + 'x^2(' + m + 'x − 1)', w: ['HCF = ' + k + 'x^2', k * m + 'x^3 ÷ ' + k + 'x^2 = ' + m + 'x,   ' + k + 'x^2 ÷ ' + k + 'x^2 = 1'] },
      ] };
    },
    extend: (r) => {
      const h = r.pick([2, 3, 4, 5]); let a, bb, c; do { a = r.int(1, 4); bb = r.int(1, 6); c = r.int(1, 7); } while (F.gcd(F.gcd(a, bb), c) !== 1 || Number.isInteger(Math.sqrt(bb * bb + 4 * a * c))); // the bracket must not factorise any further
      const [hh, g] = r.pick([[6, 2], [6, 3], [8, 2], [8, 4], [9, 3], [10, 2], [10, 5], [12, 4], [12, 6]]), mm = hh / g;
      let a2, c2; do { a2 = r.int(1, 5); c2 = r.int(1, 5); } while (F.gcd(a2, c2) !== 1);
      const nm = r.name();
      return { parts: [
        { q: 'Factorise fully ' + h * a + 'x^3 + ' + h * bb + 'x^2 − ' + h * c + 'x', a: h + 'x(' + ex([[a, 'x^2'], [bb, 'x'], [-c, '']]) + ')', w: ['HCF of ' + h * a + ', ' + h * bb + ' and ' + h * c + ' is ' + h + '; every term contains x', 'HCF = ' + h + 'x; divide each term by ' + h + 'x'] },
        { q: nm + ' says that ' + hh * a2 + 'x^2 − ' + hh * c2 + 'x factorises fully to ' + g + 'x(' + mm * a2 + 'x − ' + mm * c2 + ').\nExplain why ' + nm + ' is wrong, and factorise it fully.', a: mm * a2 + 'x and ' + mm * c2 + ' still have a common factor of ' + mm + ', so it is not fully factorised. Fully: ' + hh + 'x(' + term(a2, 'x') + ' − ' + c2 + ')', w: [mm * a2 + 'x and ' + mm * c2 + ' still have a common factor of ' + mm + ', so it is not fully factorised', 'The HCF is ' + hh + 'x, not ' + g + 'x'] },
      ] };
    },
  });

  topic('7.12.05', {
    title: 'Substituting into expressions and formulae',
    notes: [
      'Substitute means replace each letter with its value. Put **every** value in brackets, not just negatives.',
      'Then follow BIDMAS: brackets, indices (powers), then × and ÷, then + and −.',
      'Square the bracket before multiplying: 2p^2 with p = −3 is 2 × (−3)^2 = 2 × 9 = 18.',
      'A formula such as v = u + at links quantities. Write each step on a new line.',
    ],
    example: { q: 'Find 3m^2\u00a0−\u00a02n when m\u00a0=\u00a0−2 and n\u00a0=\u00a0−5', steps: ['3 × (−2)^2 − 2 × (−5)', '= 3 × 4 + 10', '= 12 + 10'], a: '22' },
    tips: ['2(−3)^2 is 2 × 9 = 18, not (−6)^2 = 36. Powers come before ×.', 'Subtracting a negative is adding: 12 − (−10) = 12 + 10.'],
    support: (r) => {
      const u = r.int(2, 12), a = -r.int(2, 5), t = r.int(2, 6), x = -r.int(1, 5), k = r.int(2, 6);
      return { parts: [
        { q: 'v = u + at. Find v when u = ' + u + ', a = ' + n(a) + ' and t = ' + t + '.', a: 'v = ' + n(u + a * t), w: ['v = (' + u + ') + (' + n(a) + ') × (' + t + ')', '= ' + u + ' + ' + b(a * t) + ' = ' + n(u + a * t)] },
        { q: 'Find x^2 − ' + k + 'x when x = ' + n(x) + '.', a: n(x * x - k * x), w: ['(' + n(x) + ')^2 − ' + k + ' × (' + n(x) + ')', '= ' + x * x + ' + ' + -k * x + ' = ' + (x * x - k * x)] },
      ] };
    },
    core: (r) => {
      const a = r.int(2, 6), bb = -r.int(a + 1, 9), k = r.int(1, 6), C = -5 * k, Fv = 32 - 9 * k;
      const s = (a + bb) * (a + bb) - a * bb;
      return { parts: [
        { q: 'Find (a + b)^2 − ab when a = ' + a + ' and b = ' + n(bb) + '.', a: String(s), w: ['(' + a + ' + (' + n(bb) + '))^2 − (' + a + ') × (' + n(bb) + ')', '= (' + n(a + bb) + ')^2 − (' + n(a * bb) + ')', '= ' + (a + bb) * (a + bb) + ' + ' + -a * bb + ' = ' + s] },
        { q: 'The formula F = {9C|5} + 32 changes a temperature in °C to °F. Find F when C = ' + n(C) + '.', a: 'F = ' + n(Fv), w: ['F = {9 × (' + n(C) + ')|5} + 32', '= {' + n(9 * C) + '|5} + 32 = ' + n(-9 * k) + ' + 32 = ' + n(Fv)] },
      ] };
    },
    extend: (r) => {
      const q = r.int(2, 7), rr = -r.int(1, 5), s = r.int(2, 8), p = q * q + 2 * rr * s;
      const u = r.nz(-6, 15), t = r.int(2, 6), a = r.nz(-5, 6), v = u + a * t;
      return { parts: [
        { q: 'p = q^2 + 2rs. Find p when q = ' + q + ', r = ' + n(rr) + ' and s = ' + s + '.', a: 'p = ' + n(p), w: ['p = (' + q + ')^2 + 2 × (' + n(rr) + ') × (' + s + ')', '= ' + q * q + ' + ' + b(2 * rr * s) + ' = ' + n(p)] },
        { q: 'v = u + at. Find a when v = ' + n(v) + ', u = ' + n(u) + ' and t = ' + t + '.', a: 'a = ' + n(a), w: [n(v) + ' = ' + n(u) + ' + ' + t + 'a', (u >= 0 ? '− ' + u : '+ ' + -u) + ':  ' + n(v - u) + ' = ' + t + 'a', '÷ ' + t + ':  a = ' + n(a)] },
      ] };
    },
  });

  topic('7.12.06', {
    title: 'Solving linear equations',
    notes: [
      'Work in this order: **clear fractions** → **expand** brackets → **collect** the letters on one side → **solve**.',
      'Do the same to both sides at every step. Write the operation you are doing at the side.',
      'To clear a fraction, multiply **every** term on both sides by the denominator.',
      'Check by substituting your answer into **both** sides of the original equation.',
    ],
    example: { q: 'Solve {2x + 3|5} = x − 3', steps: ['× 5:  2x + 3 = 5(x − 3) = 5x − 15', '− 2x:  3 = 3x − 15', '+ 15:  18 = 3x', '÷ 3:  x = 6', 'Check: 15 ÷ 5 = 3 and 6 − 3 = 3 ✓'], a: 'x = 6' },
    tips: ['When you multiply by the denominator, put brackets round the other side: 5(x − 3), not 5x − 3.', 'It is fine for x to end up on the right: 18 = 3x means x = 6.'],
    support: (r) => {
      const x1 = r.int(2, 9), a = r.int(2, 8), c = r.int(1, 12), x2 = r.int(1, 8), k = r.int(2, 6), d = r.int(1, 7);
      return { parts: [
        { q: 'Solve ' + a + 'x − ' + c + ' = ' + n(a * x1 - c), a: 'x = ' + x1, w: ['+ ' + c + ':  ' + a + 'x = ' + a * x1, '÷ ' + a + ':  x = ' + x1] },
        { q: 'Solve ' + k + '(x + ' + d + ') = ' + k * (x2 + d), a: 'x = ' + x2, w: ['Expand: ' + k + 'x + ' + k * d + ' = ' + k * (x2 + d), '− ' + k * d + ':  ' + k + 'x = ' + k * x2, '÷ ' + k + ':  x = ' + x2] },
      ] };
    },
    core: (r) => {
      let x, a, c, bb, d;
      do { x = r.int(2, 9); a = r.int(4, 9); c = r.int(1, a - 2); bb = r.int(1, 12); d = (a - c) * x - bb; } while (d === 0);
      let x2, p, q, rr, s, t;
      do { x2 = r.int(2, 9); p = r.int(2, 5); q = r.int(2, 4); rr = r.int(1, 6); s = r.int(2, 6); t = p * (q * x2 - rr) / s - x2; } while (t !== Math.floor(t) || t < 1 || p * q === s);
      return { parts: [
        { q: 'Solve ' + a + 'x − ' + bb + ' = ' + term(c, 'x') + ' ' + sg(d), a: 'x = ' + x, w: ['− ' + term(c, 'x') + ':  ' + term(a - c, 'x') + ' − ' + bb + ' = ' + n(d), '+ ' + bb + ':  ' + term(a - c, 'x') + ' = ' + (d + bb), (a - c > 1 ? '÷ ' + (a - c) + ':  ' : '') + 'x = ' + x] },
        { q: 'Solve ' + p + '(' + q + 'x − ' + rr + ') = ' + s + '(x + ' + t + ')', a: 'x = ' + x2, w: ['Expand: ' + p * q + 'x − ' + p * rr + ' = ' + s + 'x + ' + s * t, (p * q > s ? '− ' + s + 'x:  ' + term(p * q - s, 'x') + ' − ' + p * rr + ' = ' + s * t : '− ' + p * q + 'x:  ' + M + p * rr + ' = ' + term(s - p * q, 'x') + ' + ' + s * t), (p * q > s ? '+ ' + p * rr + ':  ' + term(p * q - s, 'x') + ' = ' + (s * t + p * rr) : '− ' + s * t + ':  ' + n(-p * rr - s * t) + ' = ' + term(s - p * q, 'x')), ...(Math.abs(p * q - s) > 1 ? ['÷ ' + Math.abs(p * q - s) + ':  x = ' + x2] : [])] },
      ] };
    },
    extend: (r) => {
      let k, a, x, c, bb;
      do { k = r.int(3, 5); a = r.int(2, k - 1); x = r.int(3, 12); c = r.int(1, x - 1); bb = a * x - k * (x - c); } while (bb < 1);
      const ka = k - a;
      const p = r.int(3, 7), q = r.int(2, p - 1), x2 = r.int(2, 9), aa = r.int(1, 6), cc = r.int(1, 6), R = (p - q) * x2 + p * aa + q * cc;
      return { parts: [
        { q: 'Solve {' + a + 'x − ' + bb + '|' + k + '} = x − ' + c, a: 'x = ' + x, w: ['× ' + k + ':  ' + a + 'x − ' + bb + ' = ' + k + 'x − ' + k * c, '− ' + a + 'x:  ' + M + bb + ' = ' + term(ka, 'x') + ' − ' + k * c, '+ ' + k * c + ':  ' + (k * c - bb) + ' = ' + term(ka, 'x'), ...(ka > 1 ? ['÷ ' + ka + ':  x = ' + x] : []), 'Check: ' + (a * x - bb) + ' ÷ ' + k + ' = ' + (x - c) + ' and ' + x + ' − ' + c + ' = ' + (x - c) + ' ✓'] },
        { q: 'Solve ' + p + '(x + ' + aa + ') − ' + q + '(x − ' + cc + ') = ' + R, a: 'x = ' + x2, w: ['Expand: ' + p + 'x + ' + p * aa + ' − ' + term(q, 'x') + ' + ' + q * cc + ' = ' + R, 'Collect: ' + term(p - q, 'x') + ' + ' + (p * aa + q * cc) + ' = ' + R, '− ' + (p * aa + q * cc) + ':  ' + term(p - q, 'x') + ' = ' + (R - p * aa - q * cc), ...(p - q > 1 ? ['÷ ' + (p - q) + ':  x = ' + x2] : [])] },
      ] };
    },
  });

  topic('7.12.07', {
    title: 'Forming and solving equations from words',
    notes: [
      'Choose a letter for the unknown, then write the other amounts using it: 5 more than n is n + 5, twice n is 2n.',
      'Consecutive numbers: n, n + 1, n + 2. Consecutive **even** or **odd** numbers: n, n + 2, n + 4.',
      'Form an equation from the facts, solve it, then **answer the question in words**.',
      'If two amounts are the same, put one expression on each side of the = sign.',
    ],
    example: { q: 'I think of a number n. I multiply it by 5 and subtract 4. I get the same answer as when I add 12 to n. Find n.', steps: ['5n − 4 = n + 12', '− n:  4n − 4 = 12', '+ 4:  4n = 16', '÷ 4:  n = 4', 'Check: 20 − 4 = 16 and 4 + 12 = 16 ✓'], a: 'n = 4' },
    tips: ['Answer what was asked: if it asks for three numbers, give all three, not just n.', 'Write what your letter stands for, e.g. "Let Max have m sweets".'],
    support: (r) => {
      const [it1, it2] = r.pick([['a pen', 'a notebook'], ['a drink', 'a sandwich'], ['a ruler', 'a calculator'], ['a ticket', 'a programme']]);
      const p = r.int(2, 9), k = r.int(1, 6), T = 2 * p + k;
      return { q: it1.charAt(0).toUpperCase() + it1.slice(1) + ' costs £p and ' + it2 + ' costs £' + k + ' more. Together they cost £' + T + '.', parts: [
        { q: 'Write an expression for the cost of ' + it2 + '.', a: '£(p + ' + k + ')', w: [it2.charAt(0).toUpperCase() + it2.slice(1) + ' costs £' + k + ' more than £p'] },
        { q: 'Form an equation and solve it to find p.', a: 'p = ' + p, w: ['p + (p + ' + k + ') = ' + T, '2p + ' + k + ' = ' + T, '2p = ' + (T - k), 'p = ' + p] },
      ] };
    },
    core: (r) => {
      if (r.chance(0.5)) {
        const odd = r.chance(0.5);
        let n0 = r.int(11, 60); if (odd !== (n0 % 2 === 1)) n0++;
        const S = 3 * n0 + 6;
        return { q: 'Three consecutive ' + (odd ? 'odd' : 'even') + ' numbers add up to ' + S + '.\nForm an equation and solve it to find the three numbers.', a: n0 + ', ' + (n0 + 2) + ' and ' + (n0 + 4), w: ['Let the numbers be n, n + 2 and n + 4', 'n + (n + 2) + (n + 4) = ' + S, '3n + 6 = ' + S, '3n = ' + (S - 6), 'n = ' + n0] };
      }
      // mum must be at least 20 when the older brother was born
      const nm = r.name(); let x, a, k, tries = 0;
      do { x = r.int(9, 14); a = r.int(2, 5); k = r.int(3, 4); } while (k * x - (x + a) < 20 && ++tries < 200);
      if (k * x - (x + a) < 20) { x = 12; a = 3; k = 4; }
      const T = x + (x + a) + k * x;
      return { q: nm + ' is x years old. ' + nm + "'s brother is " + a + ' years older than ' + nm + '. Their mum is ' + k + ' times as old as ' + nm + '. Their ages add up to ' + T + '.', parts: [
        { q: 'Write expressions for the brother\'s age and the mum\'s age.', a: 'Brother: x + ' + a + '; mum: ' + k + 'x', w: [a + ' years older: x + ' + a, k + ' times as old: ' + k + 'x'] },
        { q: 'Form an equation and solve it to find ' + nm + "'s age.", a: x + ' years old', w: ['x + (x + ' + a + ') + ' + k + 'x = ' + T, (k + 2) + 'x + ' + a + ' = ' + T, (k + 2) + 'x = ' + (T - a), 'x = ' + x] },
      ] };
    },
    extend: (r) => {
      const v = r.int(1, 3);
      if (v === 1) {
        let x, p, q; do { x = r.int(33, 40); p = r.int(5, 40); q = 10 * x + p - 360; } while (q < 2 || 4 * x - q < 10);
        const big = Math.max(x, 2 * x, 3 * x + p, 4 * x - q);
        return { q: 'The angles of a quadrilateral are x, 2x, 3x + ' + p + ' and 4x − ' + q + ' degrees.\nForm and solve an equation to find x, then find the size of the largest angle.', a: 'x = ' + x + '; largest angle = ' + big + '°', w: ['Angles in a quadrilateral add up to 360°', 'x + 2x + 3x + ' + p + ' + 4x − ' + q + ' = 360', ...(p !== q ? ['10x ' + sg(p - q) + ' = 360'] : []), '10x = ' + 10 * x + ', so x = ' + x, 'Angles: ' + x + '°, ' + 2 * x + '°, ' + (3 * x + p) + '°, ' + (4 * x - q) + '°'] };
      }
      if (v === 2) {
        const nm = r.name(); let nm2; do { nm2 = r.name(); } while (nm2 === nm);
        let k, m; do { k = r.int(2, 4); m = r.int(4, 20); } while (((k - 1) * m) % 2 !== 0);
        const g = (k - 1) * m / 2;
        return { q: nm + ' has ' + (k === 2 ? 'twice' : k === 3 ? 'three times' : 'four times') + ' as many sweets as ' + nm2 + '. ' + nm + ' gives ' + nm2 + ' ' + g + ' sweets, and now they have the same number.\nHow many sweets did ' + nm2 + ' have at the start?', a: m + ' sweets', w: ['Let ' + nm2 + ' have m sweets, so ' + nm + ' has ' + k + 'm', k + 'm − ' + g + ' = m + ' + g, '− m:  ' + term(k - 1, 'm') + ' − ' + g + ' = ' + g, '+ ' + g + ':  ' + term(k - 1, 'm') + ' = ' + 2 * g, 'm = ' + m] };
      }
      const x = r.int(3, 12), a = r.int(1, 7), P = 2 * (2 * x + a + x);
      return { q: 'A rectangle is (2x + ' + a + ') cm long and x cm wide. Its perimeter is ' + P + ' cm.\nForm and solve an equation to find x, then find the length of the rectangle.', a: 'x = ' + x + '; length = ' + (2 * x + a) + ' cm', w: ['2(2x + ' + a + ') + 2x = ' + P, '4x + ' + 2 * a + ' + 2x = ' + P, '6x = ' + (P - 2 * a), 'x = ' + x + ', length = 2 × ' + x + ' + ' + a + ' = ' + (2 * x + a)] };
    },
  });
})();
