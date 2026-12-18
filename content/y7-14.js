/* Year 7 · Unit 7.14 Ratio and Proportion */
(function () {
  const { topic, fmt: F } = RS;
  const n = F.n, gcd = F.gcd, lcm = F.lcm;

  /* ---------- helpers ---------- */
  const rat = (...xs) => xs.map((x) => n(x)).join(' : ');
  /** coprime pair p : q with p ≠ q, each in [lo, hi] */
  const cop = (r, lo, hi) => { let p, q; do { p = r.int(lo, hi); q = r.int(lo, hi); } while (p === q || gcd(p, q) !== 1); return [p, q]; };
  /** simplify-by-HCF working */
  const simpW = (xs) => {
    const g = xs.reduce((a, b) => gcd(a, b));
    return { a: rat(...xs.map((x) => x / g)), w: ['HCF of ' + xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1] + ' is ' + g, 'Divide every part by ' + g + ': ' + rat(...xs.map((x) => x / g))] };
  };
  const names = (r, k) => { const out = []; while (out.length < k) { const m = r.name(); if (!out.includes(m)) out.push(m); } return out; };
  const money = (v) => (Number.isInteger(v) ? '£' + v : F.money(v));
  /** pence → "45p" or "£1.05" */
  const pm = (p) => (p < 100 ? p + 'p' : F.money(p / 100));
  /** "1 part", "3 parts" */
  const pts = (k) => k + (k === 1 ? ' part' : ' parts');
  /** unit changes: small unit, big unit, factor, sizes of the big amount */
  const UNITS = [
    { s: ' cm', b: ' m', f: 100, big: [1, 1.2, 1.5, 2, 2.4, 3, 3.6] },
    { s: ' g', b: ' kg', f: 1000, big: [1, 1.2, 1.5, 2, 2.5, 3] },
    { s: ' ml', b: ' litres', f: 1000, big: [1.2, 1.5, 2, 2.5, 3] },
    { s: 'p', b: '£', f: 100, big: [1, 2, 3, 4, 5] },
    { s: ' minutes', b: ' hours', f: 60, big: [1.5, 2, 3, 4] },
  ];
  const bigS = (u, v) => (u.b === '£' ? '£' + n(v) : n(v) + (v === 1 && u.b === ' litres' ? ' litre' : v === 1 && u.b === ' hours' ? ' hour' : u.b));
  /** "A small : B big" with different units, plus the simplified answer */
  const unitRatio = (r) => {
    for (;;) {
      const u = r.pick(UNITS), B = r.pick(u.big), Bs = Math.round(B * u.f);
      const gs = []; for (let g = 5; g <= Bs; g += 5) if (Bs % g === 0 && Bs / g >= 2 && Bs / g <= 12) gs.push(g);
      if (!gs.length) continue;
      const g = r.pick(gs), q = Bs / g; let m; do { m = r.int(1, q - 1); } while (gcd(m, q) !== 1);
      const A = g * m;
      return { q: A + u.s + ' : ' + bigS(u, B), a: m + ' : ' + q, w: ['Same units: ' + bigS(u, B) + ' = ' + Bs + u.s, A + ' : ' + Bs, 'HCF is ' + g + ': ' + m + ' : ' + q] };
    }
  };

  topic('7.14.01', {
    title: 'Simplifying ratios',
    notes: [
      'A ratio compares the sizes of parts: 3 : 5.',
      'To simplify, **divide every part by the HCF**.',
      'Change to the **same units** first, then simplify. Leave the units out of the answer.',
      'With decimals, multiply every part by 10 (or 100) first.',
    ],
    example: { q: 'Write 45 cm : 1.2 m in its simplest form.', steps: ['Same units: 1.2 m = 120 cm, so 45 : 120', 'The HCF of 45 and 120 is 15', '45 ÷ 15 = 3 and 120 ÷ 15 = 8'], a: '3 : 8' },
    tips: ['Keep dividing until no common factor is left: 12 : 18 → 6 : 9 is not finished.', '50p : £2 is 50 : 200 = 1 : 4, not 50 : 2.'],
    support: (r) => {
      const [p, q] = cop(r, 1, 9), k = r.int(2, 9), [s, t] = cop(r, 1, 7), k2 = r.pick([3, 4, 5, 6, 10]);
      const A = simpW([p * k, q * k]), B = simpW([s * k2, t * k2]);
      return { calc: false, q: 'Write each ratio in its simplest form.', parts: [
        { q: rat(p * k, q * k), a: A.a, w: A.w.slice(0, 1) },
        { q: rat(s * k2, t * k2), a: B.a, w: B.w.slice(0, 1) },
      ] };
    },
    core: (r) => {
      const [p, q] = cop(r, 2, 9), k = r.int(3, 12);
      let a, b, c; do { a = r.int(1, 6); b = r.int(1, 7); c = r.int(2, 9); } while (gcd(gcd(a, b), c) !== 1 || new Set([a, b, c]).size < 3);
      const k3 = r.int(2, 8), U = unitRatio(r), A = simpW([p * k, q * k]), B = simpW([a * k3, b * k3, c * k3]);
      return { calc: false, q: 'Write each ratio in its simplest form.', parts: [
        { q: rat(p * k, q * k), a: A.a, w: A.w.slice(0, 1) },
        { q: rat(a * k3, b * k3, c * k3), a: B.a, w: B.w },
        { q: U.q, a: U.a, w: U.w },
      ] };
    },
    extend: (r) => {
      let U, V; do { U = unitRatio(r); V = unitRatio(r); } while (U.q === V.q);
      let p, q, k; do { [p, q] = cop(r, 1, 9); k = r.int(2, 9); } while (p * k > 99 || q * k > 99);
      return { calc: false, q: 'Write each ratio in its simplest form.', parts: [
        { q: rat(p * k / 10, q * k / 10), a: rat(p, q), w: ['× 10: ' + rat(p * k, q * k), '÷ ' + k + ': ' + rat(p, q)] },
        { q: U.q, a: U.a, w: U.w },
        { q: V.q, a: V.a, w: V.w },
      ] };
    },
  });

  /* a terminating 1 : n */
  const oneN = (r, as) => { let a, b; do { a = r.pick(as); b = r.int(3, 60); } while (b === a || b % a === 0 || b / a > 15); return [a, b]; };

  topic('7.14.02', {
    title: 'Ratios in the form 1 : n',
    notes: [
      '1 : n: **divide both parts by the first part**.',
      'n : 1: divide both parts by the **second** part.',
      'n can be a decimal: 8 : 20 = 1 : 2.5.',
      'Unit ratios make ratios easy to compare, for example map scales.',
    ],
    example: { q: 'Write 25 : 60 in the form 1 : n.', steps: ['Divide both parts by the first part, 25', '25 ÷ 25 = 1 and 60 ÷ 25 = 2.4'], a: '1 : 2.4' },
    tips: ['Divide by the part that must become 1.', 'Use the same units before you divide: 2 cm : 5 km = 2 : 500 000.'],
    support: (r) => {
      const a = r.int(2, 9), k = r.int(2, 9), [c, d] = oneN(r, [2, 4, 5]);
      return { calc: false, q: 'Write each ratio in the form 1 : n.', parts: [
        { q: rat(a, a * k), a: '1 : ' + k, w: [a * k + ' ÷ ' + a + ' = ' + k] },
        { q: rat(c, d), a: '1 : ' + n(d / c), w: [d + ' ÷ ' + c + ' = ' + n(d / c)] },
      ] };
    },
    core: (r) => {
      const [a, b] = oneN(r, [4, 5, 8, 10, 20, 25]);
      let x, y; do { y = r.pick([2, 4, 5, 8, 10, 20]); x = r.int(3, 30); } while (x % y === 0 || x === y);
      const cm = r.pick([1, 2, 4, 5]), km = r.int(1, 10), N = km * 100000 / cm;
      return { calc: false, parts: [
        { q: 'Write ' + rat(a, b) + ' in the form 1 : n.', a: '1 : ' + n(b / a), w: ['Divide both parts by ' + a + ': ' + b + ' ÷ ' + a + ' = ' + n(b / a)] },
        { q: 'Write ' + rat(x, y) + ' in the form n : 1.', a: n(x / y) + ' : 1', w: ['Divide both parts by ' + y + ': ' + x + ' ÷ ' + y + ' = ' + n(x / y)] },
        { q: 'On a map, ' + cm + ' cm stands for ' + km + ' km. Write the map scale in the form 1 : n.', a: '1 : ' + n(N, { sep: true }), w: [km + ' km = ' + n(km * 100000, { sep: true }) + ' cm', cm + ' : ' + n(km * 100000, { sep: true }) + ',  ÷ ' + cm + ' to make the first part 1'] },
      ] };
    },
    extend: (r) => {
      let b1, g1, b2, g2; do { b1 = r.pick([4, 5, 8, 10, 20]); b2 = r.pick([4, 5, 8, 10, 20]); g1 = r.int(b1 + 1, 2 * b1 + 6); g2 = r.int(b2 + 1, 2 * b2 + 6); } while (b1 === b2 || g1 / b1 === g2 / b2 || g1 % b1 === 0 || g2 % b2 === 0);
      const [c1, c2] = r.shuffle(['Club A', 'Club B']);
      const more = g1 / b1 > g2 / b2 ? c1 : c2;
      const u = r.pick([[' cm', ' m', 100, [1, 2, 3, 4]], [' g', ' kg', 1000, [1, 2, 3]]]), B = r.pick(u[3]);
      let A; do { A = r.pick([4, 5, 8, 20, 25, 40, 50, 80]); } while (A >= B * u[2]);
      return { calc: false, parts: [
        { q: c1 + ' has ' + b1 + ' boys and ' + g1 + ' girls. ' + c2 + ' has ' + b2 + ' boys and ' + g2 + ' girls. Write each ratio of boys : girls in the form 1 : n, and say which club has more girls for each boy.', a: c1 + ' 1 : ' + n(g1 / b1) + ',  ' + c2 + ' 1 : ' + n(g2 / b2) + '. ' + more + ' has more girls for each boy.', w: [c1 + ': ' + g1 + ' ÷ ' + b1 + ' = ' + n(g1 / b1), c2 + ': ' + g2 + ' ÷ ' + b2 + ' = ' + n(g2 / b2)] },
        { q: 'Write ' + A + u[0] + ' : ' + B + u[1] + ' in the form 1 : n.', a: '1 : ' + n(B * u[2] / A), w: ['Same units: ' + A + ' : ' + B * u[2], B * u[2] + ' ÷ ' + A + ' = ' + n(B * u[2] / A)] },
      ] };
    },
  });

  topic('7.14.03', {
    title: 'Sharing in a ratio',
    notes: [
      'Add the numbers in the ratio to find the **total parts**.',
      '**One part = total ÷ total parts.**',
      'Multiply one part by each number in the ratio. A labelled **ratio table** keeps track.',
      'Check: the shares must add up to the total.',
    ],
    example: { q: 'Share £150 between Ali, Ben and Cara in the ratio 2 : 3 : 5.', steps: ['Total parts: 2 + 3 + 5 = 10', 'One part = £150 ÷ 10 = £15', 'Ali 2 × £15 = £30, Ben 3 × £15 = £45, Cara 5 × £15 = £75', 'Check: £30 + £45 + £75 = £150 ✓'], a: 'Ali £30, Ben £45, Cara £75' },
    tips: ['Divide by the **total parts**, not by one of the numbers in the ratio.', 'Write the names on your answer so it is clear who gets what.'],
    support: (r) => {
      const [p, q] = cop(r, 1, 7), u = r.int(2, 15), T = (p + q) * u, [A, B] = names(r, 2);
      return { calc: false, q: A + ' and ' + B + ' share £' + T + ' in the ratio ' + rat(p, q) + '. How much does each get?', a: A + ' £' + p * u + ', ' + B + ' £' + q * u, w: ['Total parts: ' + p + ' + ' + q + ' = ' + (p + q), 'One part = £' + T + ' ÷ ' + (p + q) + ' = £' + u, A + ' ' + p + ' × £' + u + ' = £' + p * u + ',  ' + B + ' ' + q + ' × £' + u + ' = £' + q * u] };
    },
    core: (r) => {
      const [p, q] = cop(r, 2, 9), u = r.pick([10, 20, 25, 30, 40, 50]), T = (p + q) * u;
      let a, b, c; do { a = r.int(1, 5); b = r.int(1, 6); c = r.int(2, 7); } while (new Set([a, b, c]).size < 3 || gcd(gcd(a, b), c) !== 1);
      const s = a + b + c, v = r.int(3, 12), T2 = s * v;
      return { calc: false, parts: [
        { q: 'Share ' + T + ' g in the ratio ' + rat(p, q) + '.', a: p * u + ' g and ' + q * u + ' g', w: [(p + q) + ' parts, one part = ' + T + ' ÷ ' + (p + q) + ' = ' + u + ' g', p + ' × ' + u + ' = ' + p * u + ',  ' + q + ' × ' + u + ' = ' + q * u] },
        { q: 'Share ' + T2 + ' sweets in the ratio ' + rat(a, b, c) + '.', a: a * v + ', ' + b * v + ' and ' + c * v + ' sweets', w: ['Total parts: ' + a + ' + ' + b + ' + ' + c + ' = ' + s, 'One part = ' + T2 + ' ÷ ' + s + ' = ' + v, a * v + ', ' + b * v + ', ' + c * v + '  (check: total ' + T2 + ')'] },
      ] };
    },
    extend: (r) => {
      const [A, B, C] = names(r, 3);
      if (r.chance(0.5)) {
        const k1 = r.int(2, 3), k2 = r.int(k1 + 1, 5), s = 1 + k1 + k2, u = r.int(3, 20), T = s * u;
        const word = (k) => (k === 2 ? 'twice' : k === 3 ? 'three times' : k === 4 ? 'four times' : 'five times');
        return { calc: false, q: A + ', ' + B + ' and ' + C + ' share £' + T + '. ' + B + ' gets ' + word(k1) + ' as much as ' + A + '. ' + C + ' gets ' + word(k2) + ' as much as ' + A + '.\nHow much does each person get?', a: A + ' £' + u + ', ' + B + ' £' + k1 * u + ', ' + C + ' £' + k2 * u, w: ['Ratio ' + A + ' : ' + B + ' : ' + C + ' = ' + rat(1, k1, k2), 'Total parts: ' + s + ', one part = £' + T + ' ÷ ' + s + ' = £' + u, A + ' £' + u + ', ' + B + ' £' + k1 * u + ', ' + C + ' £' + k2 * u] };
      }
      let a, b, c; do { a = r.int(1, 6); b = r.int(2, 7); c = r.int(2, 9); } while (new Set([a, b, c]).size < 3 || gcd(gcd(a, b), c) !== 1);
      const s = a + b + c, u = r.pick([1.5, 2.5, 4, 5, 6, 8, 12]), T = s * u, hi = Math.max(a, b, c), lo = Math.min(a, b, c);
      return { calc: false, q: 'Prize money of ' + money(T) + ' is shared between ' + A + ', ' + B + ' and ' + C + ' in the ratio ' + rat(a, b, c) + '. How much more does the largest share get than the smallest?', a: money((hi - lo) * u), w: ['Total parts ' + s + ', one part = ' + money(T) + ' ÷ ' + s + ' = ' + money(u), 'Difference = ' + hi + ' − ' + lo + ' = ' + (hi - lo) + ' parts', (hi - lo) + ' × ' + money(u) + ' = ' + money((hi - lo) * u)] };
    },
  });

  topic('7.14.04', {
    title: 'Ratio problems',
    notes: [
      'First decide what you know: **one part**, the **total** or the **difference**.',
      'One share known: value ÷ its number of parts. Total known: total ÷ total parts.',
      'Difference known: difference ÷ **difference in parts**.',
      'Find one part, scale up, then **read the question again**: what does it ask for?',
    ],
    example: { q: 'Girls to boys in a club is 5 : 2. There are 18 more girls than boys. How many boys are there?', steps: ['The difference is 5 − 2 = 3 parts, which is 18', 'One part = 18 ÷ 3 = 6', 'Boys are 2 parts = 2 × 6 = 12'], a: '12 boys' },
    tips: ['Underline what the question asks for: one share, the difference or the total.', 'A bar model shows the parts clearly.', 'To join a : b and b : c, make the b parts the same (use the LCM).'],
    support: (r) => {
      const [p, q] = cop(r, 2, 9), u = r.int(2, 9), [a, b] = r.pick([['cats', 'dogs'], ['adults', 'children'], ['cars', 'vans']]);
      const [s, t] = cop(r, 2, 9), v = r.int(2, 8), [c, d] = r.pick([['red', 'blue'], ['green', 'yellow'], ['white', 'black']]);
      return { calc: false, parts: [
        { q: 'The ratio of ' + a + ' to ' + b + ' is ' + rat(p, q) + '. There are ' + p * u + ' ' + a + '. How many ' + b + ' are there?', a: q * u + ' ' + b, w: ['One part = ' + p * u + ' ÷ ' + p + ' = ' + u, q + ' × ' + u + ' = ' + q * u] },
        { q: 'A bag has ' + c + ' and ' + d + ' counters in the ratio ' + rat(s, t) + '. There are ' + (s + t) * v + ' counters. How many are ' + d + '?', a: t * v, w: ['Total parts ' + (s + t) + ', one part = ' + (s + t) * v + ' ÷ ' + (s + t) + ' = ' + v, t + ' × ' + v + ' = ' + t * v] },
      ] };
    },
    core: (r) => {
      let p, q; do { [p, q] = cop(r, 1, 9); } while (p <= q);
      const u = r.int(2, 9), [x, y] = r.pick([['girls', 'boys'], ['adults', 'children'], ['blue pens', 'black pens']]);
      let s, t; do { [s, t] = cop(r, 1, 9); } while (t <= s);
      const v = r.int(3, 12);
      return { calc: false, parts: [
        { q: 'The ratio of ' + x + ' to ' + y + ' is ' + rat(p, q) + '. There are ' + (p - q) * u + ' more ' + x + ' than ' + y + '. How many ' + y + ' are there?', a: q * u + ' ' + y, w: ['Difference: ' + p + ' − ' + q + ' = ' + pts(p - q), p - q === 1 ? '1 part is worth ' + u : pts(p - q) + ' are worth ' + (p - q) * u + ', so 1 part is worth ' + (p - q) * u + ' ÷ ' + (p - q) + ' = ' + u, q + ' × ' + u + ' = ' + q * u] },
        { q: 'Two numbers are in the ratio ' + rat(s, t) + '. Their difference is ' + (t - s) * v + '. What is their total?', a: String((s + t) * v), w: [t - s === 1 ? 'Difference: 1 part, so 1 part is worth ' + v : 'Difference: ' + pts(t - s) + ', worth ' + (t - s) * v + ', so 1 part is worth ' + (t - s) * v + ' ÷ ' + (t - s) + ' = ' + v, 'Total = ' + (s + t) + ' × ' + v + ' = ' + (s + t) * v] },
      ] };
    },
    extend: (r) => {
      let p, q, s, t; do { [p, q] = cop(r, 1, 7); [s, t] = cop(r, 1, 7); } while (q === s);
      const L = lcm(q, s), g = gcd(gcd(p * L / q, L), t * L / s), A = p * L / q / g, B = L / g, C = t * L / s / g;
      let a, b; do { [a, b] = cop(r, 1, 9); } while (a >= b);
      const u = r.int(2, 8), k = (b - a) * u;
      return { calc: false, parts: [
        { q: 'a : b = ' + rat(p, q) + ' and b : c = ' + rat(s, t) + '. Find a : b : c in its simplest form.', a: rat(A, B, C), w: ['Make the b parts the same: LCM of ' + q + ' and ' + s + ' is ' + L, 'a : b = ' + rat(p * L / q, L) + ',  b : c = ' + rat(L, t * L / s), 'a : b : c = ' + rat(p * L / q, L, t * L / s) + (g > 1 ? ' = ' + rat(A, B, C) : '')] },
        { q: 'A bag has red and blue counters in the ratio ' + rat(a, b) + '. When ' + k + ' more red counters are added, the ratio becomes 1 : 1. How many blue counters are there?', a: b * u + ' blue counters', w: ['Red must go from ' + pts(a) + ' to ' + pts(b) + ', so ' + pts(b - a) + (b - a === 1 ? ' is worth ' : ' are worth ') + k, b - a === 1 ? '1 part is worth ' + u : '1 part is worth ' + k + ' ÷ ' + (b - a) + ' = ' + u, 'Blue = ' + b + ' × ' + u + ' = ' + b * u] },
      ] };
    },
  });

  const RATES = [[1.15, 20], [1.2, 5], [1.25, 4], [1.1, 10]];

  topic('7.14.05', {
    title: 'Direct proportion',
    notes: [
      'In **direct proportion**, both amounts change by the same multiplier: double one and the other doubles.',
      '**Unitary method**: find the value of **one**, then multiply.',
      'Use it for recipes, costs and currency conversions.',
    ],
    example: { q: '4 notebooks cost £5.20. How much do 7 notebooks cost?', steps: ['1 notebook costs £5.20 ÷ 4 = £1.30', '7 notebooks cost 7 × £1.30 = £9.10'], a: '£9.10' },
    tips: ['Multiply or divide, never add: going from 4 people to 7 does not mean adding 3 of everything.', 'To change back to pounds, divide by the rate. For the greatest number you can make, round down.'],
    support: (r) => {
      const k = r.int(3, 6), m = r.not(2, 12, [k]), u = r.int(4, 30) * 5, item = r.pick(['pens', 'rulers', 'cakes', 'pencils']);
      const [rate, step] = r.pick(RATES), P = step * r.int(2, 10);
      return { calc: false, parts: [
        { q: k + ' ' + item + ' cost ' + F.money(k * u / 100) + '. How much do ' + m + ' ' + item + ' cost?', a: F.money(m * u / 100), w: ['1 costs ' + F.money(k * u / 100) + ' ÷ ' + k + ' = ' + F.money(u / 100), m + ' × ' + F.money(u / 100) + ' = ' + F.money(m * u / 100)] },
        { q: '£1 = ' + n(rate) + ' euros. How many euros is £' + P + '?', a: n(F.round(P * rate, 2)) + ' euros', w: [P + ' × ' + n(rate) + ' = ' + n(F.round(P * rate, 2))] },
      ] };
    },
    core: (r) => {
      let p0, p1, e0; do { p0 = r.pick([2, 4, 6, 8]); p1 = r.pick([3, 5, 6, 10, 12]); e0 = r.int(1, 6); } while (p0 === p1 || (e0 * p1) % p0 !== 0);
      const f = r.pick([25, 30, 40, 50, 60, 75]), mk = r.pick([20, 25, 30, 50]);
      return { calc: false, q: 'A recipe for ' + p0 + ' people uses ' + f * p0 + ' g flour, ' + mk * p0 + ' ml milk and ' + e0 + ' egg' + (e0 > 1 ? 's' : '') + '. Find how much of each is needed for ' + p1 + ' people.', parts: [
        { q: 'Flour and milk', a: f * p1 + ' g flour and ' + mk * p1 + ' ml milk', w: ['Flour for 1 person: ' + f * p0 + ' ÷ ' + p0 + ' = ' + f + ' g, × ' + p1 + ' = ' + f * p1 + ' g', 'Milk for 1 person: ' + mk * p0 + ' ÷ ' + p0 + ' = ' + mk + ' ml, × ' + p1 + ' = ' + mk * p1 + ' ml'] },
        { q: 'Eggs', a: e0 * p1 / p0 + ' eggs', w: [e0 + ' ÷ ' + p0 + ' × ' + p1 + ' = ' + e0 * p1 / p0] },
      ] };
    },
    extend: (r) => {
      const [rate, step] = r.pick(RATES), P = step * r.int(3, 12), E = F.round(P * rate, 2);
      const p0 = r.pick([4, 6, 8]), f = r.pick([40, 60, 75, 80, 90, 120]), H = r.pick([1, 1.2, 1.5, 2, 2.5]), Hg = H * 1000;
      const most = Math.floor(Hg / f);
      return { calc: false, parts: [
        { q: '£1 = ' + n(rate) + ' euros. Change ' + n(E) + ' euros into pounds.', a: '£' + P, w: ['Divide by the rate: ' + n(E) + ' ÷ ' + n(rate) + ' = ' + P] },
        { q: 'A recipe for ' + p0 + ' people uses ' + f * p0 + ' g of flour. ' + r.name() + ' has ' + n(H) + ' kg of flour. What is the greatest number of people the recipe can be made for?', a: most + ' people', w: ['1 person: ' + f * p0 + ' ÷ ' + p0 + ' = ' + f + ' g', n(H) + ' kg = ' + Hg + ' g', Hg + ' ÷ ' + f + ' = ' + ((Hg * 100) % f ? n(Math.floor((Hg * 100) / f) / 100) + '…' : n(Hg / f)) + (Hg % f ? ', so ' + most + ' people' : '')] },
      ] };
    },
  });

  topic('7.14.06', {
    title: 'Best buys',
    notes: [
      'To find the **best buy**, compare the price of the **same amount**.',
      'Work out a **unit price**: price ÷ amount (for example, the price per 100 g).',
      'Change to the same units first: kg to g, litres to ml.',
      'The lower price for the same amount is **better value**.',
    ],
    example: { q: 'Rice: 400 g for £2.60 or 1 kg for £6.20. Which is better value?', steps: ['400 g: £2.60 ÷ 4 = 65p per 100 g', '1 kg = 1000 g: £6.20 ÷ 10 = 62p per 100 g', '62p is less than 65p'], a: 'The 1 kg bag is better value' },
    tips: ['Compare the price of the same amount, not the total prices.', 'Show both unit prices: a correct choice with no working gets no marks.'],
    support: (r) => {
      const item = r.pick(['apples', 'pears', 'bread rolls', 'cans of drink']);
      let k1, k2, u1, u2; do { k1 = r.int(2, 6); k2 = r.int(3, 10); u1 = r.int(15, 90); u2 = u1 + r.nz(-10, 10); } while (k1 === k2 || Math.abs(u1 - u2) < 2);
      const best = u1 < u2 ? k1 + ' for ' + F.money(k1 * u1 / 100) : k2 + ' for ' + F.money(k2 * u2 / 100);
      return { calc: false, q: 'Which is better value: ' + k1 + ' ' + item + ' for ' + F.money(k1 * u1 / 100) + ' or ' + k2 + ' ' + item + ' for ' + F.money(k2 * u2 / 100) + '?', a: best + ' (' + Math.min(u1, u2) + 'p each)', w: [F.money(k1 * u1 / 100) + ' ÷ ' + k1 + ' = ' + u1 + 'p each', F.money(k2 * u2 / 100) + ' ÷ ' + k2 + ' = ' + u2 + 'p each'] };
    },
    core: (r) => {
      const item = r.pick(['cereal', 'pasta', 'rice', 'coffee', 'biscuits']);
      // not the worked example's packs (400 g for £2.60, 1 kg for £6.20)
      let s1, s2, v1, v2, t = 0; do { s1 = r.pick([2, 3, 4, 5]); s2 = r.pick([5, 6, 6.5, 7.5, 8, 10]); v1 = r.int(20, 90); v2 = v1 + r.nz(-12, 12); } while ((s1 === s2 || Math.abs(v1 - v2) < 2 || !Number.isInteger(s1 * v1) || !Number.isInteger(s2 * v2) || (s1 === 4 && v1 === 65) || (s2 === 10 && v2 === 62)) && ++t < 500);
      if (t >= 500) { s1 = 5; s2 = 8; v1 = 48; v2 = 45; }
      const p1 = s1 * v1, p2 = s2 * v2, g1 = s1 * 100, g2 = s2 * 100;
      const l1 = g1 + ' g', l2 = g2 >= 1000 ? n(g2 / 1000) + ' kg' : g2 + ' g', win = v1 < v2 ? l1 : l2;
      return { calc: false, q: 'A ' + l1 + ' pack of ' + item + ' costs ' + F.money(p1 / 100) + (/^8/.test(l2) ? '. An ' : '. A ') + l2 + ' pack costs ' + F.money(p2 / 100) + '. Which is better value? Show your working.', a: 'The ' + win + ' pack (' + pm(Math.min(v1, v2)) + ' per 100 g against ' + pm(Math.max(v1, v2)) + ')', w: [l1 + ': ' + F.money(p1 / 100) + ' ÷ ' + s1 + ' = ' + pm(v1) + ' per 100 g', (g2 >= 1000 ? l2 + ' = ' + g2 + ' g: ' : l2 + ': ') + F.money(p2 / 100) + ' ÷ ' + n(s2) + ' = ' + pm(v2) + ' per 100 g', 'The ' + win + ' pack costs less per 100 g'] };
    },
    extend: (r) => {
      const item = r.pick(['orange juice', 'milk', 'squash', 'apple juice']);
      const sizes = r.shuffle([250, 500, 750, 1000, 1500, 2000]).slice(0, 3);
      let vs; do { vs = [r.int(6, 20) * 2, r.int(6, 20) * 2, r.int(6, 20) * 2]; } while (new Set(vs).size < 3);
      const lab = (s) => (s >= 1000 ? n(s / 1000) + (s === 1000 ? ' litre' : ' litres') : s + ' ml');
      const sz = (s) => (s >= 1000 ? n(s / 1000) + '-litre' : s + ' ml');
      const opts = sizes.map((s, i) => ({ s, v: vs[i], p: s / 100 * vs[i] }));
      const best = opts.reduce((a, b) => (b.v < a.v ? b : a)), worst = opts.reduce((a, b) => (b.v > a.v ? b : a));
      return { calc: false, q: item[0].toUpperCase() + item.slice(1) + ' is sold in three sizes: ' + opts.map((o) => lab(o.s) + ' for ' + F.money(o.p / 100)).join(',  ') + '.', parts: [
        { q: 'Which size is the best value? Show your working.', a: 'The ' + sz(best.s) + ' size (' + pm(best.v) + ' per 100 ml)', w: opts.map((o) => lab(o.s) + ': ' + F.money(o.p / 100) + ' ÷ ' + n(o.s / 100) + ' = ' + pm(o.v) + ' per 100 ml') },
        { q: 'What would the ' + sz(worst.s) + ' size have to cost to be the same value as the best buy?', a: F.money(worst.s / 100 * best.v / 100), w: [n(worst.s / 100) + ' × ' + pm(best.v) + ' = ' + F.money(worst.s / 100 * best.v / 100)] },
      ] };
    },
  });
})();
