/* Year 5 · Unit 5.10 Fractions and Decimals */
(function () {
  const { topic, fmt: F } = RS;
  const n = F.n, gcd = F.gcd, lcm = F.lcm;

  /* ---------- fraction helpers ---------- */
  const raw = (a, b) => '{' + a + '|' + b + '}';           // fraction exactly as written
  const ans = (a, b) => F.mixed(a, b);                     // simplest form, mixed if improper
  const tidy = (a, b) => (gcd(a, b) > 1 || a >= b ? ' = ' + ans(a, b) : '');
  /** proper fraction p/q in simplest form, q from the list */
  const prop = (r, qs) => { const q = r.pick(qs); let p; do { p = r.int(1, q - 1); } while (gcd(p, q) !== 1); return [p, q]; };
  /** mixed number w p/q */
  const mix = (r, wLo, wHi, qs) => { const [p, q] = prop(r, qs); const w = r.int(wLo, wHi); return { w, p, q, N: w * q + p, s: w + raw(p, q) }; };
  const impW = (m) => m.s + ' = ' + raw(m.N, m.q);

  topic('5.10.01', {
    title: 'Adding fractions with the same denominator',
    notes: [
      'Same denominator means **same-sized pieces**.',
      'Add or subtract the **numerators**. Keep the denominator the same.',
      'For mixed numbers, change them to **improper fractions** first: 2{3|5} = {13|5}.',
      'Give the answer in its simplest form, as a mixed number if it is top-heavy.',
    ],
    example: { q: 'Work out 2{3|5} + 1{4|5}.', steps: ['2{3|5} = {13|5} and 1{4|5} = {9|5}', '{13|5} + {9|5} = {22|5}', '{22|5} = 4{2|5}'], a: '4{2|5}' },
    tips: ['Never add the denominators: {1|4} + {1|4} = {2|4}, not {2|8}.', 'Improper fractions work every time, even when you subtract and need to exchange.'],
    support: (r) => {
      const d = r.pick([5, 6, 7, 8, 9, 10, 11, 12]), a = r.int(1, d - 2), b = r.int(1, d - 1 - a);
      const e = r.pick([5, 7, 8, 9, 10, 12]), c = r.int(3, e - 1), f = r.int(1, c - 1);
      return { calc: false, q: 'Work out these. Give each answer in its simplest form.', parts: [
        { q: raw(a, d) + ' + ' + raw(b, d), a: ans(a + b, d), w: [raw(a, d) + ' + ' + raw(b, d) + ' = ' + raw(a + b, d) + tidy(a + b, d)] },
        { q: raw(c, e) + ' − ' + raw(f, e), a: ans(c - f, e), w: [raw(c, e) + ' − ' + raw(f, e) + ' = ' + raw(c - f, e) + tidy(c - f, e)] },
      ] };
    },
    core: (r) => {
      const qs = [3, 4, 5, 6, 7, 8, 9];
      let A, B; do { A = mix(r, 1, 4, qs); B = mix(r, 1, 3, [A.q]); } while (A.p + B.p <= A.q);
      let C, D; do { C = mix(r, 3, 6, qs); D = mix(r, 1, C.w - 2, [C.q]); } while (C.p >= D.p); // whole parts differ by 2 or more, so the answer is a mixed number
      const s = A.N + B.N, t = C.N - D.N;
      return { calc: false, q: 'Work out these. Give each answer as a mixed number in its simplest form.', parts: [
        { q: A.s + ' + ' + B.s, a: ans(s, A.q), w: [impW(A) + ',   ' + impW(B), raw(A.N, A.q) + ' + ' + raw(B.N, B.q) + ' = ' + raw(s, A.q) + ' = ' + ans(s, A.q)] },
        { q: C.s + ' − ' + D.s, a: ans(t, C.q), w: [impW(C) + ',   ' + impW(D), raw(C.N, C.q) + ' − ' + raw(D.N, D.q) + ' = ' + raw(t, C.q) + tidy(t, C.q)] },
      ] };
    },
    extend: (r) => {
      const q = r.pick([4, 5, 8, 10]); let A, B; do { A = mix(r, 1, 3, [q]); B = mix(r, 1, 3, [q]); } while (A.N + B.N >= 6 * q || A.p + B.p <= q);
      const T = Math.ceil((A.N + B.N) / q) + r.int(1, 2), tot = A.N + B.N, left = T * q - tot, nm = r.name();
      return { calc: false, q: nm + ' runs ' + A.s + ' km on Monday and ' + B.s + ' km on Tuesday.', parts: [
        { q: 'How far does ' + nm + ' run altogether?', a: ans(tot, q) + ' km', w: [impW(A) + ',   ' + impW(B), raw(A.N, q) + ' + ' + raw(B.N, q) + ' = ' + raw(tot, q) + ' = ' + ans(tot, q)] },
        { q: nm + ' wants to run ' + T + ' km in total. How much further must ' + nm + ' run?', a: ans(left, q) + ' km', w: [T + ' = ' + raw(T * q, q), raw(T * q, q) + ' − ' + raw(tot, q) + ' = ' + raw(left, q) + tidy(left, q)] },
      ] };
    },
  });

  /** a/b ± c/d over the LCM: working lines and raw result */
  const addW = (a, b, c, d, op) => {
    const L = lcm(b, d), A = a * L / b, C = c * L / d, res = op === '+' ? A + C : A - C;
    return { w: ['LCM of ' + b + ' and ' + d + ' is ' + L, raw(a, b) + ' ' + op + ' ' + raw(c, d) + ' = ' + raw(A, L) + ' ' + op + ' ' + raw(C, L) + ' = ' + raw(res, L) + tidy(res, L)], n: res, d: L };
  };
  const PAIRS = [[2, 3], [2, 5], [3, 4], [3, 5], [4, 5], [2, 7], [3, 7], [4, 6], [6, 8], [4, 10], [6, 9], [5, 6]];

  topic('5.10.02', {
    title: 'Adding fractions with different denominators',
    notes: [
      'Pieces must be the **same size** before you add or subtract.',
      'Find a **common denominator**: the LCM of the denominators.',
      'Make **equivalent fractions**: whatever you do to the bottom, do to the top.',
      'For mixed numbers, change to improper fractions first.',
    ],
    example: { q: 'Work out 2{3|4} + 1{5|8}.', steps: ['2{3|4} = {11|4} = {22|8} and 1{5|8} = {13|8}', '{22|8} + {13|8} = {35|8}', '{35|8} = 4{3|8}'], a: '4{3|8}' },
    tips: ['When you change the denominator, multiply the numerator by the **same** number.', 'Never add the denominators: {1|2} + {1|3} is not {2|5}.'],
    support: (r) => {
      const b = r.pick([2, 3, 4, 5]), k = r.pick([2, 3]), d = b * k;
      const [a] = prop(r, [b]); let c; do { c = r.int(1, d - 1); } while (gcd(c, d) !== 1);
      const [e] = prop(r, [b]); let f; do { f = r.int(1, d - 1); } while (gcd(f, d) !== 1 || f >= e * k);
      const s = addW(a, b, c, d, '+'), t = addW(e, b, f, d, '−');
      return { calc: false, q: 'Work out these. Give each answer in its simplest form.', parts: [
        { q: raw(a, b) + ' + ' + raw(c, d), a: ans(s.n, s.d), w: s.w },
        { q: raw(e, b) + ' − ' + raw(f, d), a: ans(t.n, t.d), w: t.w },
      ] };
    },
    core: (r) => {
      const [b, d] = r.shuffle(r.pick(PAIRS)), [a] = prop(r, [b]), [c] = prop(r, [d]);
      let e, f, x, y; do { [e, f] = r.shuffle(r.pick(PAIRS)); [x] = prop(r, [e]); [y] = prop(r, [f]); } while (x * f <= y * e);
      const s = addW(a, b, c, d, '+'), t = addW(x, e, y, f, '−');
      return { calc: false, q: 'Work out these. Give each answer in its simplest form.', parts: [
        { q: raw(a, b) + ' + ' + raw(c, d), a: ans(s.n, s.d), w: s.w },
        { q: raw(x, e) + ' − ' + raw(y, f), a: ans(t.n, t.d), w: t.w },
      ] };
    },
    extend: (r) => {
      const [b, d] = r.shuffle(r.pick(PAIRS)); const A = mix(r, 1, 3, [b]), B = mix(r, 1, 3, [d]);
      const s = addW(A.N, b, B.N, d, '+');
      let P, Q, W; do { const [e, f] = r.shuffle(r.pick(PAIRS)); P = mix(r, 1, 2, [e]); Q = mix(r, 1, 2, [f]); W = r.int(4, 6); } while (P.N / P.q + Q.N / Q.q >= W - 0.25);
      const L = lcm(P.q, Q.q), Pn = P.N * L / P.q, Qn = Q.N * L / Q.q, left = W * L - Pn - Qn, nm = r.name();
      return { calc: false, parts: [
        { q: 'Work out ' + A.s + ' + ' + B.s + '.', a: ans(s.n, s.d), w: [impW(A) + ',   ' + impW(B)].concat(s.w) },
        { q: nm + ' has a ribbon ' + W + ' m long. ' + nm + ' cuts off ' + P.s + ' m and then ' + Q.s + ' m. How much ribbon is left?', a: ans(left, L) + ' m', w: ['Common denominator ' + L + ':  ' + W + ' = ' + raw(W * L, L) + ',  ' + P.s + ' = ' + raw(Pn, L) + ',  ' + Q.s + ' = ' + raw(Qn, L), raw(W * L, L) + ' − ' + raw(Pn, L) + ' − ' + raw(Qn, L) + ' = ' + raw(left, L) + tidy(left, L)] },
      ] };
    },
  });

  topic('5.10.03', {
    title: 'Multiplying a fraction by a whole number',
    notes: [
      'Multiply the **numerator** by the whole number. Keep the denominator.',
      'n × {a|b} = {n × a|b}.  It is repeated addition: 3\u00a0×\u00a0{2|7} = {2|7} + {2|7} + {2|7}.',
      'Change an improper answer to a **mixed number** and simplify.',
    ],
    example: { q: 'Work out 4 × {2|5}.', steps: ['Multiply the numerator: 4 × 2 = 8. Keep the 5', '4 × {2|5} = {8|5}', '{8|5} = 1{3|5}'], a: '1{3|5}' },
    tips: ['Only multiply the numerator. The denominator stays the same: 4 × {2|5} is not {8|20}.'],
    support: (r) => {
      let k, a, b; do { b = r.pick([5, 7, 8, 9, 10, 11]); a = r.int(1, 3); k = r.int(2, 4); } while (k * a >= b || gcd(a, b) > 1 || gcd(k * a, b) > 1);
      let m, c, d; do { d = r.pick([3, 4, 5, 6]); c = r.int(1, d - 1); m = r.int(2, 5); } while (m * c <= d || gcd(c, d) > 1 || (m * c) % d === 0);
      return { calc: false, parts: [
        { q: 'Work out ' + k + ' × ' + raw(a, b) + '.', a: raw(k * a, b), w: [k + ' × ' + a + ' = ' + k * a + ', keep the ' + b] },
        { q: 'Work out ' + m + ' × ' + raw(c, d) + '. Give your answer as a mixed number.', a: ans(m * c, d), w: [m + ' × ' + raw(c, d) + ' = ' + raw(m * c, d) + ' = ' + ans(m * c, d)] },
      ] };
    },
    core: (r) => {
      let m, c, d; do { d = r.pick([4, 6, 8, 9, 10, 12]); c = r.int(1, d - 1); m = r.int(3, 9); } while (m * c <= d || gcd(c, d) > 1 || gcd(m * c, d) === 1 || (m * c) % d === 0);
      const [p, q] = r.pick([[3, 4], [2, 3], [3, 5], [5, 8], [2, 5], [4, 5], [5, 6]]); let k; do { k = r.int(3, 9); } while (k % q === 0);
      const [one, many, unit] = r.pick([['A glass holds ', ' glasses hold', 'litre'], ['A bag of flour weighs ', ' bags weigh', 'kg'], ['A piece of ribbon is ', ' pieces measure', 'm']]);
      return { calc: false, parts: [
        { q: 'Work out ' + m + ' × ' + raw(c, d) + '. Give your answer as a mixed number in its simplest form.', a: ans(m * c, d), w: [m + ' × ' + raw(c, d) + ' = ' + raw(m * c, d), '= ' + F.mixed(m * c, d)] },
        { q: one + raw(p, q) + ' ' + unit + '. How much do ' + k + many + ' altogether?', a: ans(k * p, q) + ' ' + (unit === 'litre' && k * p > q ? 'litres' : unit), w: [k + ' × ' + raw(p, q) + ' = ' + raw(k * p, q) + tidy(k * p, q)] },
      ] };
    },
    extend: (r) => {
      let k, M; do { k = r.int(3, 6); M = mix(r, 1, 3, [3, 4, 5, 6]); } while ((k * M.p) % M.q === 0);
      const b = r.pick([3, 5, 7]), a = r.int(1, b - 1); let m; do { m = r.int(3, 9); } while ((m * a) % b === 0 || m * a < b);
      const part = k * M.p;
      return { calc: false, parts: [
        { q: 'Work out ' + k + ' × ' + M.s + '.', a: ans(k * M.N, M.q), w: [k + ' × ' + M.w + ' = ' + k * M.w + ',   ' + k + ' × ' + raw(M.p, M.q) + ' = ' + raw(part, M.q) + tidy(part, M.q), k * M.w + ' + ' + ans(part, M.q) + ' = ' + ans(k * M.N, M.q)] },
        { q: 'Find the missing number:   ☐ × ' + raw(a, b) + ' = ' + ans(m * a, b), a: String(m), w: [ans(m * a, b) + ' = ' + raw(m * a, b), '☐ × ' + a + ' = ' + m * a + ', so ☐ = ' + m] },
      ] };
    },
  });

  const mulW = (a, b, c, d) => [raw(a, b) + ' × ' + raw(c, d) + ' = ' + raw(a * c, b * d) + tidy(a * c, b * d)];
  const UF = [2, 3, 4, 5, 6, 7, 8, 9, 10];

  topic('5.10.04', {
    title: 'Multiplying two fractions',
    notes: [
      'Multiply the **numerators** (tops), then multiply the **denominators** (bottoms).',
      '{a|b} × {c|d} = {a × c|b × d}',
      'Then **simplify**: divide top and bottom by their HCF.',
      'No common denominator is needed.',
    ],
    example: { q: 'Work out {3|4} × {2|3} in its simplest form.', steps: ['Tops: 3 × 2 = 6.  Bottoms: 4 × 3 = 12', '{6|12}: the HCF of 6 and 12 is 6', '{6|12} = {1|2}'], a: '{1|2}' },
    tips: ['Do not find a common denominator to multiply. Multiply straight across: top × top, bottom × bottom.', 'Multiplying by a proper fraction makes a number **smaller**.'],
    support: (r) => {
      let a, b; do { a = r.pick(UF); b = r.pick(UF); } while (a === b || a * b > 50);
      let x, y, c, d; do { [x, y] = prop(r, [3, 4, 5, 7]); [c, d] = prop(r, [3, 4, 5, 7]); } while (gcd(x * c, y * d) > 1 || x * c === 1);
      return { calc: false, parts: [
        { q: 'Work out ' + raw(1, a) + ' × ' + raw(1, b) + '.', a: raw(1, a * b), w: ['1 × 1 = 1,  ' + a + ' × ' + b + ' = ' + a * b] },
        { q: 'Work out ' + raw(x, y) + ' × ' + raw(c, d) + '.', a: raw(x * c, y * d), w: ['Tops: ' + x + ' × ' + c + ' = ' + x * c + ',  bottoms: ' + y + ' × ' + d + ' = ' + y * d] },
      ] };
    },
    core: (r) => {
      const one = () => { let a, b, c, d; do { [a, b] = prop(r, [3, 4, 5, 6, 8, 10]); [c, d] = prop(r, [3, 4, 5, 6, 8, 9, 10]); } while (gcd(a * c, b * d) === 1 || b * d > 80); return [a, b, c, d]; };
      const P = one(); let Q; do { Q = one(); } while (Q.join() === P.join());
      return { calc: false, q: 'Work out these. Give each answer in its simplest form.', parts: [P, Q].map(([a, b, c, d]) => ({ q: raw(a, b) + ' × ' + raw(c, d), a: ans(a * c, b * d), w: ['Tops: ' + a + ' × ' + c + ' = ' + a * c + ',  bottoms: ' + b + ' × ' + d + ' = ' + b * d, raw(a * c, b * d) + ' = ' + ans(a * c, b * d) + ' (÷ ' + gcd(a * c, b * d) + ')'] })) };
    },
    extend: (r) => {
      let a, b, c, d, g, need, N; for (;;) {
        [a, b] = prop(r, [2, 3, 4, 5]); [c, d] = prop(r, [2, 3, 4, 5]); g = gcd(a * c, b * d);
        need = lcm(b, b * d / g); const ks = []; for (let N0 = need; N0 <= 32; N0 += need) if (N0 >= 20) ks.push(N0);
        if (ks.length && b * d / g > 2) { N = r.pick(ks); break; }
      }
      const [pet, sub] = r.pick([['have a pet', 'have a dog'], ['walk to school', 'walk with a friend'], ['play a sport', 'play football']]);
      const D = N * a * c / (b * d);
      return { calc: false, q: raw(a, b) + ' of the pupils in a class ' + pet + '. ' + raw(c, d) + ' of these pupils ' + sub + '.', parts: [
        { q: 'What fraction of the class ' + sub + '?', a: ans(a * c, b * d), w: [raw(c, d) + ' of ' + raw(a, b) + ' = ' + raw(c, d) + ' × ' + raw(a, b)].concat(mulW(c, d, a, b)) },
        { q: 'There are ' + N + ' pupils in the class. How many ' + sub + '?', a: String(D), w: [ans(a * c, b * d) + ' of ' + N + ' = ' + N + ' ÷ ' + (b * d / g) + ' × ' + (a * c / g) + ' = ' + D] },
      ] };
    },
  });

  const divNW = (a, b, k) => ['Write ' + k + ' as ' + raw(k, 1), 'Keep, change, flip: ' + raw(a, b) + ' × ' + raw(1, k) + ' = ' + raw(a, b * k) + tidy(a, b * k)];

  topic('5.10.05', {
    title: 'Dividing a fraction by a whole number',
    notes: [
      'Dividing by a whole number bigger than 1 **shares** the fraction, so the answer is **smaller**.',
      'Write the whole number as a fraction: 2\u00a0=\u00a0{2|1}.',
      '**Keep, Change, Flip**: keep the first fraction, change ÷ to ×, flip the second fraction.',
      'Then multiply and simplify.',
    ],
    example: { q: 'Work out {3|5} ÷ 2.', steps: ['Write 2 as {2|1}: {3|5} ÷ {2|1}', 'Keep, change, flip: {3|5} × {1|2}', '3 × 1 = 3,  5 × 2 = 10'], a: '{3|10}' },
    tips: ['If your answer got **bigger**, you multiplied instead of divided.', 'Keep, Change, Flip must be in this order. Some people remember it as KFC!'],
    support: (r) => {
      const a = r.int(2, 6), k = r.int(2, 5);
      let x, y, m; do { [x, y] = prop(r, [3, 4, 5, 7]); m = r.int(2, 4); } while (gcd(x, m) > 1);
      return { calc: false, parts: [
        { q: 'Work out ' + raw(1, a) + ' ÷ ' + k + '.', a: raw(1, a * k), w: divNW(1, a, k) },
        { q: 'Work out ' + raw(x, y) + ' ÷ ' + m + '.', a: raw(x, y * m), w: divNW(x, y, m) },
      ] };
    },
    core: (r) => {
      let x, y, m; do { [x, y] = prop(r, [5, 7, 9, 11]); m = r.int(2, 4); } while (gcd(x, m) === 1);
      const [a, b] = r.pick([[2, 3], [3, 4], [1, 2], [3, 5], [5, 6], [4, 5]]), k = r.int(2, 6), thing = r.pick(['pizza', 'cake', 'pie', 'chocolate bar']);
      return { calc: false, parts: [
        { q: 'Work out ' + raw(x, y) + ' ÷ ' + m + '. Give your answer in its simplest form.', a: ans(x, y * m), w: divNW(x, y, m) },
        { q: raw(a, b) + ' of a ' + thing + ' is shared equally between ' + k + ' people. What fraction of the whole ' + thing + ' does each person get?', a: ans(a, b * k), w: [raw(a, b) + ' ÷ ' + k].concat(divNW(a, b, k).slice(1)) },
      ] };
    },
    extend: (r) => {
      let a, b, k; do { [a, b] = prop(r, [3, 4, 5, 7, 8]); k = r.int(2, 5); } while (gcd(a, k) > 1);
      const [x, y] = prop(r, [3, 4, 5]), m = r.int(2, 6);
      const nm = r.name();
      return { calc: false, parts: [
        { q: 'Find the missing number:   ' + raw(a, b) + ' ÷ ☐ = ' + raw(a, b * k), a: String(k), w: ['Dividing by ☐ multiplies the denominator by ☐', b + ' × ☐ = ' + b * k + ', so ☐ = ' + k] },
        { q: nm + ' says ' + raw(x, y) + ' ÷ ' + m + ' = ' + ans(x * m, y) + '. Explain the mistake and find the correct answer.', a: nm + ' multiplied instead of dividing; the answer must be smaller. ' + raw(x, y) + ' ÷ ' + m + ' = ' + ans(x, y * m), w: divNW(x, y, m) },
      ] };
    },
  });

  const divW = (a, b, c, d) => ['Keep, change, flip: ' + raw(a, b) + ' × ' + raw(d, c), '= ' + raw(a * d, b * c) + tidy(a * d, b * c)];

  topic('5.10.06', {
    title: 'Dividing one fraction by another',
    notes: [
      '**Keep** the first fraction, **change** ÷ to ×, **flip** the second fraction.',
      '{a|b} ÷ {c|d} = {a|b} × {d|c}',
      'Then multiply tops and bottoms, and simplify.',
      'Dividing by a fraction less than 1 gives a **bigger** answer.',
    ],
    example: { q: 'Work out {2|3} ÷ {2|9}.', steps: ['Keep {2|3}, change ÷ to ×, flip {2|9} to {9|2}', '{2|3} × {9|2} = {18|6}', '{18|6} = 3'], a: '3' },
    tips: ['Flip the **second** fraction, not the first, and remember to change ÷ into ×.', 'Check: {2|3} ÷ {2|9} = 3 because 3 lots of {2|9} make {6|9} = {2|3}.'],
    support: (r) => {
      const a = r.pick([2, 3, 4]), k = r.int(2, 4), b = a * k;
      let x, y, c, d; do { [x, y] = prop(r, [2, 3, 5]); [c, d] = prop(r, [3, 4, 5, 7]); } while (y === d || gcd(x * d, y * c) > 1);
      return { calc: false, parts: [
        { q: 'Work out ' + raw(1, a) + ' ÷ ' + raw(1, b) + '.', a: String(k), w: divW(1, a, 1, b) },
        { q: 'Work out ' + raw(x, y) + ' ÷ ' + raw(c, d) + '.', a: ans(x * d, y * c), w: divW(x, y, c, d) },
      ] };
    },
    core: (r) => {
      let a, b, c, d; do { [a, b] = prop(r, [3, 4, 5, 6, 8, 9]); [c, d] = prop(r, [3, 4, 5, 6, 8, 9, 10]); } while (b === d || gcd(a * d, b * c) === 1 || a * d >= b * c);
      let x, y, p, q; do { [x, y] = prop(r, [3, 4, 5, 6, 8]); [p, q] = prop(r, [4, 5, 6, 8, 9, 10]); } while (x * q <= y * p || (x * q) % (y * p) === 0);
      return { calc: false, q: 'Work out these. Give each answer in its simplest form.', parts: [
        { q: raw(a, b) + ' ÷ ' + raw(c, d), a: ans(a * d, b * c), w: divW(a, b, c, d) },
        { q: raw(x, y) + ' ÷ ' + raw(p, q), a: ans(x * q, y * p), w: divW(x, y, p, q) },
      ] };
    },
    extend: (r) => {
      let c, d, k; do { d = r.pick([6, 8, 10, 12]); c = r.int(1, 3); k = r.int(2, 8); } while (gcd(c, d) > 1 || k * c >= d);
      const g = gcd(k * c, d), A = k * c / g, B = d / g;
      let x, y, p, q; do { [x, y] = prop(r, [3, 4, 5]); [p, q] = prop(r, [3, 4, 5, 7]); } while (y === q);
      const nm = r.name();
      return { calc: false, parts: [
        { q: 'A jug holds ' + raw(A, B) + ' of a litre of juice. Each glass holds ' + raw(c, d) + ' of a litre. How many glasses can be filled?', a: String(k), w: [raw(A, B) + ' ÷ ' + raw(c, d)].concat(divW(A, B, c, d)) },
        { q: nm + ' works out ' + raw(x, y) + ' ÷ ' + raw(p, q) + ' by writing ' + raw(y, x) + ' × ' + raw(p, q) + '. Explain the mistake and find the correct answer.', a: nm + ' flipped the first fraction instead of the second. Correct answer: ' + ans(x * q, y * p), w: divW(x, y, p, q) },
      ] };
    },
  });

  /** integer value v with dp decimal places shown as a decimal */
  const D = (v, dp) => n(v / 10 ** dp);
  /** the same with every decimal place shown first: 3.90 = 3.9 */
  const Dw = (v, dp) => { const full = (v / 10 ** dp).toFixed(dp), short = D(v, dp); return full === short ? short : full + ' = ' + short; };
  const est = (v, dp) => Math.max(1, Math.round(v / 10 ** dp));
  /** working for (A with da dp) × (B with db dp) */
  const mulDW = (A, da, B, db) => {
    const P = A * B, t = da + db;
    const full = (P / 10 ** t).toFixed(t), short = D(P, t);
    return ['Estimate: ' + est(A, da) + ' × ' + est(B, db) + ' = ' + est(A, da) * est(B, db), 'Without the points: ' + A + ' × ' + B + ' = ' + P, (da && db ? da + ' + ' + db + ' = ' : '') + t + ' decimal place' + (t > 1 ? 's' : '') + ', so ' + full + (full !== short ? ' = ' + short : '')];
  };

  topic('5.10.07', {
    title: 'Multiplying with decimals',
    notes: [
      '**Estimate** first: round each number to the nearest whole number and multiply.',
      'Ignore the points and multiply as whole numbers (lattice or long multiplication).',
      'Count the **decimal places** in both numbers altogether. The answer has that many.',
      'Check the answer is close to your estimate.',
    ],
    example: { q: 'Work out 4.6 × 2.3.', steps: ['Estimate: 5 × 2 = 10', 'Lattice for 46 × 23 = 1058', '1 + 1 = 2 decimal places, so 10.58'], a: '10.58 (close to 10)' },
    tips: ['Do not guess where the point goes. Count the decimal places, then check with your estimate.', '4.5 × 1.2: 45 × 12 = 540, so 5.40 = 5.4.'],
    support: (r) => {
      const a = r.int(2, 9), k = r.int(3, 9), m = r.int(3, 9); let b; do { b = r.int(11, 49); } while (b % 10 === 0);
      return { calc: false, parts: [
        { q: 'Work out 0.' + a + ' × ' + k + '.', a: D(a * k, 1), w: [a + ' × ' + k + ' = ' + a * k + ', with 1 decimal place: ' + Dw(a * k, 1)] },
        { q: 'Work out ' + D(b, 1) + ' × ' + m + '.', a: D(b * m, 1), w: mulDW(b, 1, m, 0) },
      ] };
    },
    core: (r) => {
      let a, k; do { a = r.int(12, 69); k = r.int(12, 29); } while (a % 10 === 0 || k % 10 === 0);
      let b, c; do { b = r.int(11, 59); c = r.int(11, 39); } while (b % 10 === 0 || c % 10 === 0);
      return { calc: false, parts: [
        { q: 'Work out ' + D(a, 1) + ' × ' + k + '.', a: D(a * k, 1), w: mulDW(a, 1, k, 0) },
        { q: 'Work out ' + D(b, 1) + ' × ' + D(c, 1) + '.', a: D(b * c, 2), w: mulDW(b, 1, c, 1) },
      ] };
    },
    extend: (r) => {
      let w, k; do { w = r.int(12, 49); k = r.int(12, 25); } while (w % 10 === 0 || k % 10 === 0);
      const [thing, unit] = r.pick([['bag of apples', 'kg'], ['plank of wood', 'm'], ['bottle of water', 'litres']]);
      let p, q; do { p = r.int(13, 49); q = r.int(12, 39); } while (p % 10 === 0 || q % 10 === 0);
      const P = p * q, second = r.chance(0.5);
      return { calc: false, parts: [
        { q: 'One ' + thing + ' is ' + D(w, 1) + ' ' + unit + '. What is the total for ' + k + ' of them?', a: D(w * k, 1) + ' ' + unit, w: mulDW(w, 1, k, 0) },
        { q: p + ' × ' + q + ' = ' + P + '. Use this to write down the answers to\n(i)  ' + D(p, 1) + ' × ' + D(q, 1) + '        (ii)  ' + (second ? D(p, 2) + ' × ' + D(q, 1) : D(p, 1) + ' × ' + q), a: '(i) ' + D(P, 2) + '   (ii) ' + D(P, second ? 3 : 1), w: ['(i) 1 + 1 = 2 d.p.: ' + Dw(P, 2), second ? '(ii) 2 + 1 = 3 d.p.: ' + Dw(P, 3) : '(ii) 1 + 0 = 1 d.p.: ' + Dw(P, 1)] },
      ] };
    },
  });

  /** bus-stop steps for dividing (integer hundredths H) by k, padded to 2 dp */
  const busW = (H, k) => {
    const digits = String(H).padStart(3, '0').split('').map(Number), point = digits.length - 2;
    const steps = []; let cur = 0, started = false, done = false;
    digits.forEach((dg, i) => {
      cur = cur * 10 + dg;
      if (!started && cur < k && i < point - 1) return;
      const q = Math.floor(cur / k), rem = cur % k;
      if (done) return;
      if (started || q > 0 || i >= point - 1) { steps.push(k + ' into ' + cur + ' is ' + q + (rem ? ' r ' + rem : '')); started = true; }
      cur = rem;
      if (i >= point - 1 && rem === 0 && digits.slice(i + 1).every((x) => x === 0)) done = true;
    });
    const lines = []; for (let i = 0; i < steps.length; i += 2) lines.push(steps.slice(i, i + 2).join(',   '));
    return lines;
  };
  /** answer (integer hundredths) with exactly 2 d.p. whose product with k has at most 1 d.p. */
  const ansFor = (r, k, lo, hi) => { for (;;) { const A = r.int(lo, hi); if (A % 10 !== 0 && (A * k) % 10 === 0) return A; } };

  topic('5.10.08', {
    title: 'Dividing to decimal places',
    notes: [
      'Short division (bus stop) works with decimals too.',
      'Keep the point in the answer **exactly above** the point in the number.',
      'If there is a remainder at the end, write a **zero** after the last digit and keep dividing: 9 = 9.0 = 9.00.',
      'Check: answer × divisor = the number you started with.',
    ],
    example: { q: 'Work out 23.4 ÷ 4.', steps: ['4 into 23 is 5 r 3. Write 5, then the point', '4 into 34 is 8 r 2', 'Write 23.4 as 23.40: 4 into 20 is 5', 'Check: 5.85 × 4 = 23.4'], a: '5.85' },
    tips: ['Do not stop at a remainder. Add a zero after the point and keep dividing.', 'Never write a remainder in a decimal answer: 9 ÷ 4 = 2.25, not 2 r 1.'],
    support: (r) => {
      const k1 = r.pick([2, 5]); let N1b; do { N1b = r.int(11, 49); } while (N1b % k1 === 0);
      let N2; do { N2 = r.int(5, 39); } while (N2 % 2 === 0);
      return { calc: false, parts: [
        { q: 'Work out ' + N1b + ' ÷ ' + k1 + '.', a: n(N1b / k1), w: busW(N1b * 100, k1) },
        { q: 'Work out ' + N2 + ' ÷ 4.', a: n(N2 / 4), w: busW(N2 * 100, 4) },
      ] };
    },
    core: (r) => {
      const k = r.pick([4, 6, 8]), A = ansFor(r, k, 210, 990), X = A * k / 100;
      const k2 = r.pick([4, 5, 6, 8]), A2 = ansFor(r, k2, 310, 990), X2 = A2 * k2 / 100;
      const ctx = r.pick(['A rope', 'A cable', 'A roll of ribbon', 'sand']), unit = ctx === 'sand' ? 'kg' : 'm';
      return { calc: false, parts: [
        { q: 'Work out ' + n(X) + ' ÷ ' + k + '.', a: D(A, 2), w: busW(A * k, k).concat(['Check: ' + D(A, 2) + ' × ' + k + ' = ' + n(X)]) },
        { q: ctx === 'sand' ? 'A load of sand weighing ' + n(X2) + ' kg is shared equally between ' + k2 + ' buckets. How much sand goes in each bucket?' : ctx + ' ' + n(X2) + ' m long is cut into ' + k2 + ' equal pieces. How long is each piece?', a: D(A2, 2) + ' ' + unit, w: busW(A2 * k2, k2) },
      ] };
    },
    extend: (r) => {
      const k = r.pick([4, 5, 8]), P = ansFor(r, k, 115, 495), C = P * k, m = r.int(2, k - 1), nm = r.name();
      const item = r.pick(['notebooks', 'pens', 'cupcakes', 'tickets']);
      const d = r.pick([4, 6, 8]), A = ansFor(r, d, 105, 395), X = A * d / 100, wq = Math.floor(A / 10), rem = Math.round(X * 10) - wq * d;
      return { calc: false, parts: [
        { q: k + ' ' + item + ' cost ' + F.money(C / 100) + ' altogether. How much do ' + m + ' ' + item + ' cost?', a: F.money(P * m / 100), w: [F.money(C / 100) + ' ÷ ' + k + ' = ' + F.money(P / 100) + ' each'].concat(busW(C, k), [F.money(P / 100) + ' × ' + m + ' = ' + F.money(P * m / 100)]) },
        { q: nm + ' works out ' + n(X) + ' ÷ ' + d + ' and writes ' + (wq / 10).toFixed(1) + ' r ' + rem + '. Finish the division and give the answer as a decimal.', a: D(A, 2), w: ['Write ' + n(X) + ' as ' + n(A * d / 100, { dp: 2 }) + ' and keep going'].concat(busW(A * d, d)) },
      ] };
    },
  });

  /** rounding from integer hundredths */
  const rWhole = (H) => Math.floor((H + 50) / 100);
  const r1dp = (H) => n(Math.floor((H + 5) / 10) / 10, { dp: 1 });
  const H2 = (H) => n(H / 100, { dp: 2 });
  const hundredths = (r, lo, hi) => { for (;;) { const H = r.int(lo, hi); if (H % 10 !== 0) return H; } };

  topic('5.10.09', {
    title: 'Rounding decimals',
    notes: [
      'To the **nearest whole number**: look at the **tenths** digit (1st after the point).',
      'To **1 decimal place**: look at the **hundredths** digit (2nd after the point).',
      '**5 or more, round up. 4 or less, round down.**',
      'In problems, think whether the answer must round **up** or **down**.',
    ],
    example: { q: 'Round 12.96 to the nearest whole number and to 1 decimal place.', steps: ['Nearest whole: tenths digit is 9 (5 or more), so up to 13', '1 d.p.: hundredths digit is 6 (5 or more), so 12.9 goes up to 13.0'], a: '13 and 13.0' },
    tips: ['For 1 d.p. always give one digit after the point, even if it is a zero, like 13.0.', 'A coach problem rounds **up**: you cannot leave pupils behind.'],
    support: (r) => {
      const a = hundredths(r, 105, 2999), b = hundredths(r, 105, 2999), c = hundredths(r, 105, 2999);
      const tenth = (H) => Math.floor(H / 10) % 10, hund = (H) => H % 10;
      return { calc: false, parts: [
        { q: 'Round ' + H2(a) + ' to the nearest whole number.', a: String(rWhole(a)), w: ['Tenths digit is ' + tenth(a) + ', so round ' + (tenth(a) >= 5 ? 'up' : 'down')] },
        { q: 'Round ' + H2(b) + ' to 1 decimal place.', a: r1dp(b), w: ['Hundredths digit is ' + hund(b) + ', so round ' + (hund(b) >= 5 ? 'up' : 'down')] },
        { q: 'Round ' + H2(c) + ' to 1 decimal place.', a: r1dp(c), w: ['Hundredths digit is ' + hund(c) + ', so round ' + (hund(c) >= 5 ? 'up' : 'down')] },
      ] };
    },
    core: (r) => {
      const H = r.int(1, 39) * 100 + r.pick([95, 96, 97, 98, 99, 51, 55, 47, 45]);
      let N, C; do { C = r.pick([28, 32, 36, 45, 48, 52, 53, 57]); N = r.int(100, 400); } while (N % C === 0 || (N / C) % 1 > 0.5);
      const q = F.round(N / C, 2), need = Math.ceil(N / C);
      return { calc: false, parts: [
        { q: 'Round ' + H2(H) + ' (i) to the nearest whole number   (ii) to 1 decimal place.', a: '(i) ' + rWhole(H) + '   (ii) ' + r1dp(H), w: ['Tenths digit is ' + Math.floor(H / 10) % 10 + ';  hundredths digit is ' + H % 10] },
        { q: N + ' pupils go on a trip. Each coach holds ' + C + '. ' + N + ' ÷ ' + C + ' = ' + n(q, { dp: 2 }) + ' to 2 d.p. How many coaches are needed?', a: String(need), w: [(need - 1) + ' coaches hold only ' + (need - 1) * C + ', so round up to ' + need] },
      ] };
    },
    extend: (r) => {
      let T; do { T = r.int(21, 98); } while (T % 10 === 0);
      const lo = T * 10 - 5, hi = T * 10 + 4;
      let N, c; do { c = r.pick([15, 18, 24, 35, 45, 65]); N = r.int(200, 500); } while ((N / c) % 1 < 0.5 || (N / c) % 1 >= 0.95);
      const q = F.round(N / c, 2), nm = r.name();
      return { calc: false, parts: [
        { q: 'A number has 2 decimal places. It rounds to ' + D(T, 1) + ' to 1 decimal place. What is the smallest it could be? What is the largest?', a: 'Smallest ' + H2(lo) + ',  largest ' + H2(hi), w: [H2(lo) + ' rounds up to ' + D(T, 1) + ';  ' + H2(lo - 1) + ' would round to ' + r1dp(lo - 1), H2(hi) + ' rounds down to ' + D(T, 1) + ';  ' + H2(hi + 1) + ' would round to ' + r1dp(hi + 1)] },
        { q: nm + ' has ' + N + ' cm of ribbon. Each bow uses ' + c + ' cm. ' + N + ' ÷ ' + c + ' = ' + n(q, { dp: 2 }) + ' to 2 d.p. ' + nm + ' says "I can make ' + Math.round(N / c) + ' bows." Is this right? Explain.', a: 'No: only ' + Math.floor(N / c) + ' whole bows. Round down here, because ' + Math.round(N / c) + ' bows need ' + Math.round(N / c) * c + ' cm.', w: [Math.floor(N / c) + ' × ' + c + ' = ' + Math.floor(N / c) * c + ' cm, ' + Math.round(N / c) + ' × ' + c + ' = ' + Math.round(N / c) * c + ' cm'] },
      ] };
    },
  });
})();
