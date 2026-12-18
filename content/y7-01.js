/* Year 7 · Unit 7.01 Fraction Calculations with Mixed Numbers */
(function () {
  const { topic, fmt: F } = RS;
  const n = F.n, gcd = F.gcd, lcm = F.lcm;

  /* ---------- fraction helpers ---------- */
  const raw = (a, b) => '{' + a + '|' + b + '}';          // fraction exactly as written (not simplified)
  const rw = (a, b) => (b === 1 ? String(a) : raw(a, b)); // as raw, but a whole number when the denominator is 1
  const ans = (a, b) => F.mixed(a, b);                    // simplest form; mixed number if improper
  const red = (a, b) => { const g = gcd(a, b); return [a / g, b / g]; };
  const needsTidy = (a, b) => gcd(a, b) > 1 || a >= b;
  const tidy = (a, b) => (needsTidy(a, b) ? ' = ' + ans(a, b) : '');
  /** proper fraction p/q in simplest form, q from the list */
  const prop = (r, qs) => { const q = r.pick(qs); let p; do { p = r.int(1, q - 1); } while (gcd(p, q) !== 1); return [p, q]; };
  /** mixed number w p/q: { w, p, q, N (improper numerator), s (markup), imp (improper markup) } */
  const mixed = (r, wLo, wHi, qs) => { const [p, q] = prop(r, qs); const w = r.int(wLo, wHi); return { w, p, q, N: w * q + p, s: w + raw(p, q), imp: raw(w * q + p, q) }; };
  const val = (m) => m.N / m.q;

  /** a/b ± c/d with a common denominator: working lines plus the raw result over the LCM */
  const addW = (a, b, c, d, op) => {
    const L = lcm(b, d), A = a * L / b, C = c * L / d, res = op === '+' ? A + C : A - C;
    const w = b === d ? [raw(a, b) + ' ' + op + ' ' + raw(c, d) + ' = ' + raw(res, L) + tidy(res, L)]
      : ['LCM of ' + b + ' and ' + d + ' is ' + L, raw(a, b) + ' ' + op + ' ' + raw(c, d) + ' = ' + raw(A, L) + ' ' + op + ' ' + raw(C, L), '= ' + raw(res, L) + tidy(res, L)];
    return { w, n: res, d: L };
  };
  /** a/b × c/d: cancel first, then multiply */
  const mulW = (a, b, c, d) => {
    const g1 = gcd(a, d), g2 = gcd(c, b);
    const a1 = a / g1, d1 = d / g1, c1 = c / g2, b1 = b / g2;
    const w = [];
    if (g1 * g2 > 1) w.push('Cancel: ' + raw(a1, b1) + ' × ' + raw(c1, d1));
    w.push('= ' + (b1 * d1 === 1 ? String(a1 * c1) : raw(a1 * c1, b1 * d1) + tidy(a1 * c1, b1 * d1)));
    return { w, n: a1 * c1, d: b1 * d1 };
  };
  /** a/b ÷ c/d by keep, change, flip */
  const divW = (a, b, c, d) => { const m = mulW(a, b, d, c); return { w: ['Keep, change, flip: ' + rw(a, b) + ' × ' + raw(d, c)].concat(m.w), n: m.n, d: m.d }; };

  /* recurring decimals pupils should know */
  const REC = [[1, 3, '0.333…', '0.{.3}'], [2, 3, '0.666…', '0.{.6}'], [1, 6, '0.1666…', '0.1{.6}'], [5, 6, '0.8333…', '0.8{.3}'], [1, 9, '0.111…', '0.{.1}'], [2, 9, '0.222…', '0.{.2}'], [4, 9, '0.444…', '0.{.4}'], [5, 9, '0.555…', '0.{.5}'], [7, 9, '0.777…', '0.{.7}'], [8, 9, '0.888…', '0.{.8}']];

  topic('7.01.01', {
    title: 'Fractions, decimals and percentages',
    notes: [
      'Fraction → decimal: **divide the numerator by the denominator** (short division).',
      'Decimal → percentage: **× 100%**. Percentage → decimal: ÷ 100.',
      'Decimal → fraction: use place value, then simplify: 0.45 = {45|100} = {9|20}.',
      'A **terminating** decimal ends ({3|8} = 0.375). A **recurring** decimal repeats forever: a dot shows the digit that repeats, {2|3} = 0.666… = 0.{.6}.',
    ],
    example: { q: 'Write {5|8} as a decimal and as a percentage.', steps: ['Divide: 5 ÷ 8 = 0.625 (short division of 5.000 by 8)', 'Multiply by 100%: 0.625 × 100% = 62.5%'], a: '{5|8} = 0.625 = 62.5%' },
    tips: ['0.3 is {3|10}, not {1|3}: the first digit after the point counts tenths.', 'To order fractions, decimals and percentages, change them all to the same form first.'],
    support: (r) => {
      const [p1, q1] = prop(r, [4, 5, 20, 25, 50]), h = p1 * 100 / q1;
      const [p2, q2] = prop(r, [2, 4, 5, 10, 20, 25]), pct = p2 * 100 / q2;
      const k = r.chance(0.3) ? r.int(1, 9) : r.int(11, 99);
      const dec = n(h / 100), place = h % 10 === 0 ? raw(h / 10, 10) : raw(h, 100);
      return { parts: [
        { q: 'Write ' + dec + ' as a fraction in its simplest form.', a: raw(p1, q1), w: [dec + ' = ' + place + ' = ' + raw(p1, q1)] },
        { q: 'Write ' + raw(p2, q2) + ' as a percentage.', a: pct + '%', w: [p2 + ' ÷ ' + q2 + ' = ' + n(pct / 100), n(pct / 100) + ' × 100% = ' + pct + '%'] },
        { q: 'Write ' + k + '% as a decimal.', a: n(k / 100), w: [k + ' ÷ 100 = ' + n(k / 100)] },
      ] };
    },
    core: (r) => {
      const p = r.pick([1, 3, 5, 7]), dec = n(p * 125 / 1000), pc = n(p * 12.5);
      const [ra, rb, rs, rd] = r.pick(REC);
      // ordering: a fraction (denominator 4, 5, 20 or 25), a decimal and a percentage, all different
      const cands = []; for (let h = 15; h <= 90; h++) if (h % 5 === 0 || h % 4 === 0) cands.push(h);
      const fv = r.pick(cands); let dv, pv;
      do { dv = fv + r.nz(-9, 9); pv = fv + r.nz(-9, 9); } while (dv === pv || dv % 10 === 0);
      const items = r.shuffle([{ v: fv, s: F.frac(fv, 100), w: F.frac(fv, 100) + ' = ' + fv + '%' }, { v: dv, s: n(dv / 100), w: n(dv / 100) + ' = ' + dv + '%' }, { v: pv, s: pv + '%' }]);
      const order = items.slice().sort((x, y) => x.v - y.v).map((x) => x.s).join(',  ');
      return { calc: false, parts: [
        r.chance(0.5) ? { q: 'Write ' + raw(p, 8) + ' as a decimal and as a percentage.', a: dec + ' = ' + pc + '%', w: ['Short division: ' + p + ' ÷ 8 = ' + dec, dec + ' × 100% = ' + pc + '%'] }
          : { q: 'Write ' + raw(ra, rb) + ' as a decimal.', a: rs + ' = ' + rd, w: ['Short division: ' + ra + ' ÷ ' + rb + ' = ' + rs, 'The ' + rd.slice(-2, -1) + ' repeats forever: write a dot over it, ' + rd] },
        { q: 'Write these in order, smallest first:   ' + items.map((x) => x.s).join(',   '), a: order, w: ['Change them all to percentages:'].concat(items.filter((x) => x.w).map((x) => x.w)) },
      ] };
    },
    extend: (r) => {
      const d = r.pick([8, 40]); let p; do { p = r.int(1, d - 1); } while (gcd(p, d) !== 1);
      const th = p * 1000 / d, dec = n(th / 1000);
      const picks = r.shuffle(REC.slice());
      const [a1, b1, s1] = picks[0], [a2, b2, s2] = picks[1];
      const fl = Math.floor(a1 * 100 / b1), D = fl + r.int(0, 1), decBig = D > fl;
      const pc = F.round(a2 * 100 / b2, 1);
      return { calc: false, parts: [
        { q: 'Write ' + dec + ' as a fraction in its simplest form.', a: raw(p, d), w: [dec + ' = ' + raw(th, 1000), 'HCF of ' + th + ' and 1000 is ' + gcd(th, 1000) + ', so ' + raw(p, d)] },
        { q: 'Which is larger, ' + raw(a1, b1) + ' or ' + n(D / 100) + '? Show how you know.', a: (decBig ? n(D / 100) : raw(a1, b1)) + ' is larger', w: [raw(a1, b1) + ' = ' + a1 + ' ÷ ' + b1 + ' = ' + s1, decBig ? s1 + ' < ' + n(D / 100) : s1 + ' > ' + n(D / 100) + ' (the extra digits make it bigger)'] },
      ] };
    },
  });

  topic('7.01.02', {
    title: 'Adding and subtracting fractions',
    notes: [
      'You can only add or subtract fractions when the **denominators are the same**.',
      'Use the **LCM** of the denominators as the common denominator, and write equivalent fractions.',
      'Add or subtract the **numerators only**: the denominator stays the same.',
      'Simplify at the end, and change an improper answer into a mixed number.',
    ],
    example: { q: 'Work out {5|6} − {3|8}', steps: ['The LCM of 6 and 8 is 24', '{5|6} = {20|24} and {3|8} = {9|24}', '{20|24} − {9|24} = {11|24}, which cannot be simplified'], a: '{11|24}' },
    tips: ['Never add the denominators: {1|2} + {1|3} = {5|6}, not {2|5}.', 'Whatever you multiply the denominator by, multiply the numerator by the same.'],
    support: (r) => {
      const d1 = r.pick([2, 3, 4, 5]), d2 = d1 * r.pick([2, 3]);
      const [a] = prop(r, [d1]); let c; do { c = r.int(1, d2 - 1); } while (gcd(c, d2) !== 1);
      const e1 = r.pick([3, 4, 5]), e2 = e1 * 2; let x, y;
      do { [x] = prop(r, [e2]); [y] = prop(r, [e1]); } while (x / e2 <= y / e1);
      const s1 = addW(a, d1, c, d2, '+'), s2 = addW(x, e2, y, e1, '−');
      return { calc: false, parts: [
        { q: 'Work out ' + raw(a, d1) + ' + ' + raw(c, d2), a: ans(s1.n, s1.d), w: s1.w },
        { q: 'Work out ' + raw(x, e2) + ' − ' + raw(y, e1), a: ans(s2.n, s2.d), w: s2.w },
      ] };
    },
    core: (r) => {
      const pair = () => { let b, d; do { b = r.int(3, 10); d = r.int(3, 12); } while (b === d || d % b === 0 || b % d === 0 || lcm(b, d) > 40); return [b, d]; };
      const [b1, d1] = pair(); const [a] = prop(r, [b1]), [c] = prop(r, [d1]);
      const [b2, d2] = pair(); let x, y; do { [x] = prop(r, [b2]); [y] = prop(r, [d2]); } while (x / b2 <= y / d2);
      const s1 = addW(a, b1, c, d1, '+'), s2 = addW(x, b2, y, d2, '−');
      return { calc: false, q: 'Work out. Give each answer in its simplest form.', parts: [
        { q: raw(a, b1) + ' + ' + raw(c, d1), a: ans(s1.n, s1.d), w: s1.w },
        { q: raw(x, b2) + ' − ' + raw(y, d2), a: ans(s2.n, s2.d), w: s2.w },
      ] };
    },
    extend: (r) => {
      let b, d, f, a, c, e, L, res;
      do {
        [b, d, f] = r.shuffle([2, 3, 4, 5, 6, 8, 10, 12]).slice(0, 3); [a] = prop(r, [b]); [c] = prop(r, [d]); [e] = prop(r, [f]);
        L = lcm(lcm(b, d), f); res = a * L / b + c * L / d - e * L / f;
      } while (res <= 0 || L > 60);
      const nm = r.name(); let p, q, s, t;
      do { [p, q] = prop(r, [3, 4, 5, 6]); [s, t] = prop(r, [3, 4, 5, 6, 8, 10]); } while (q === t || p / q + s / t >= 0.9);
      const sum = addW(p, q, s, t, '+'), [sn, sd] = red(sum.n, sum.d);
      return { calc: false, parts: [
        { q: 'Work out ' + raw(a, b) + ' + ' + raw(c, d) + ' − ' + raw(e, f), a: ans(res, L), w: ['LCM of ' + b + ', ' + d + ' and ' + f + ' is ' + L, raw(a * L / b, L) + ' + ' + raw(c * L / d, L) + ' − ' + raw(e * L / f, L), '= ' + raw(res, L) + tidy(res, L)] },
        { q: nm + ' spends ' + raw(p, q) + ' of some birthday money on books and ' + raw(s, t) + ' on food. What fraction of the money is left?', a: ans(sd - sn, sd), w: [raw(p, q) + ' + ' + raw(s, t) + ' = ' + ans(sum.n, sum.d), '1 − ' + raw(sn, sd) + ' = ' + raw(sd, sd) + ' − ' + raw(sn, sd) + ' = ' + raw(sd - sn, sd) + tidy(sd - sn, sd)] },
      ] };
    },
  });

  topic('7.01.03', {
    title: 'Multiplying and dividing fractions',
    notes: [
      'Multiply: **cancel first**, then multiply the numerators and multiply the denominators.',
      '"Of" means ×: {2|3} of 12 = {2|3} × 12 = 8.',
      'Divide: **keep, change, flip**: keep the first fraction, change ÷ to ×, flip the second.',
      'The flipped fraction is called the **reciprocal**: the reciprocal of {2|3} is {3|2}.',
    ],
    example: { q: 'Work out {3|4} ÷ {9|10}', steps: ['Keep, change, flip: {3|4} × {10|9}', 'Cancel 3 and 9 (÷ 3), and 4 and 10 (÷ 2): {1|2} × {5|3}', 'Multiply: {5|6}'], a: '{5|6}' },
    tips: ['When dividing, flip only the **second** fraction, never the first.', 'Cancelling first keeps the numbers small, so there is less to simplify at the end.'],
    support: (r) => {
      const [a, b] = prop(r, [2, 3, 4, 5, 7]), [c, d] = prop(r, [3, 5, 7, 8, 9]);
      const m = mulW(a, b, c, d);
      const [p, q] = prop(r, [3, 4, 5, 6, 8, 12]), u = r.int(3, 12), amt = q * u, unit = r.pick([' kg', ' m', ' g', ' cm']);
      return { calc: false, parts: [
        { q: 'Work out ' + raw(a, b) + ' × ' + raw(c, d), a: ans(m.n, m.d), w: m.w },
        { q: 'Find ' + raw(p, q) + ' of ' + amt + unit, a: p * u + unit, w: [amt + ' ÷ ' + q + ' = ' + u, u + ' × ' + p + ' = ' + p * u + unit] },
      ] };
    },
    core: (r) => {
      let a, b, c, d; do { [a, b] = prop(r, [3, 4, 5, 6, 8, 9, 10]); [c, d] = prop(r, [3, 4, 5, 6, 7, 8, 9, 10, 12, 15]); } while (gcd(a, d) * gcd(c, b) === 1);
      let x, y, s, t; do { [x, y] = prop(r, [2, 3, 4, 5, 6, 8]); [s, t] = prop(r, [3, 4, 5, 6, 8, 9, 10]); } while (y === t);
      const m = mulW(a, b, c, d), dv = divW(x, y, s, t);
      return { calc: false, q: 'Work out. Give each answer in its simplest form.', parts: [
        { q: raw(a, b) + ' × ' + raw(c, d), a: ans(m.n, m.d), w: m.w },
        { q: raw(x, y) + ' ÷ ' + raw(s, t), a: ans(dv.n, dv.d), w: dv.w },
      ] };
    },
    extend: (r) => {
      const [a, b] = prop(r, [3, 4, 5, 6]), [c, d] = prop(r, [5, 7, 8, 9, 10]), [e, f] = prop(r, [2, 3, 4, 5]);
      const [rn, rd] = red(a * c * f, b * d * e);
      let p, q, s, t, cn, cd;
      do { [p, q] = prop(r, [3, 4, 5, 6, 7]); [s, t] = prop(r, [2, 3, 4, 5, 8]); [cn, cd] = red(p * s, q * t); } while (q === t);
      return { calc: false, parts: [
        { q: 'Work out ' + raw(a, b) + ' × ' + raw(c, d) + ' ÷ ' + raw(e, f), a: ans(rn, rd), w: ['Flip the last fraction: ' + raw(a, b) + ' × ' + raw(c, d) + ' × ' + raw(f, e), '= ' + raw(a * c * f, b * d * e) + tidy(a * c * f, b * d * e)] },
        { q: 'Find the missing fraction:   ' + raw(s, t) + ' × ☐ = ' + raw(cn, cd), a: raw(p, q), w: ['☐ = ' + raw(cn, cd) + ' ÷ ' + raw(s, t) + ' = ' + raw(cn, cd) + ' × ' + raw(t, s), '= ' + raw(cn * t, cd * s) + tidy(cn * t, cd * s)] },
      ] };
    },
  });

  topic('7.01.04', {
    title: 'Mixed numbers and improper fractions',
    notes: [
      'A **mixed number** has a whole number part and a fraction part: 3{2|5}.',
      'An **improper fraction** has a numerator at least as big as its denominator, e.g. {17|5}.',
      'Mixed → improper: **whole × denominator + numerator**: 3{2|5} = {3 × 5 + 2|5} = {17|5}.',
      'Improper → mixed: **divide**. 17 ÷ 5 = 3 r 2, so {17|5} = 3{2|5}.',
    ],
    example: { q: 'Write 4{3|8} as an improper fraction.', steps: ['Each whole is 8 eighths, so 4\u00a0wholes\u00a0=\u00a0{32|8}', 'Add the 3 eighths: {32|8} + {3|8} = {35|8}'], a: '{35|8}' },
    tips: ['Multiply the whole number by the **denominator**, not by the numerator.', 'The remainder becomes the new numerator. The denominator does not change.'],
    support: (r) => {
      const m = mixed(r, 2, 6, [3, 4, 5, 7, 8]);
      let N, q; do { q = r.pick([3, 4, 5, 6, 7, 8]); N = r.int(q + 1, 5 * q); } while (gcd(N, q) !== 1);
      return { calc: false, parts: [
        { q: 'Write ' + m.s + ' as an improper fraction.', a: m.imp, w: [m.w + ' × ' + m.q + ' + ' + m.p + ' = ' + m.N] },
        { q: 'Write ' + raw(N, q) + ' as a mixed number.', a: ans(N, q), w: [N + ' ÷ ' + q + ' = ' + Math.floor(N / q) + ' r ' + N % q] },
      ] };
    },
    core: (r) => {
      const m = mixed(r, 3, 9, [6, 7, 8, 9, 11, 12]);
      const m2 = mixed(r, 2, 5, [3, 4, 5]), k = r.int(2, 3), N2 = m2.N * k, q2 = m2.q * k, rem = N2 % q2;
      let A, B; do { A = mixed(r, 2, 2, [3, 4, 5, 6]); B = mixed(r, 2, 2, [3, 4, 5, 8]); } while (A.q === B.q || val(A) === val(B));
      const L = lcm(A.q, B.q), bigger = val(A) > val(B) ? raw(A.N, A.q) : B.s;
      return { calc: false, parts: [
        { q: 'Write ' + raw(N2, q2) + ' as a mixed number in its simplest form.', a: m2.s, w: [N2 + ' ÷ ' + q2 + ' = ' + m2.w + ' r ' + rem + ', so ' + m2.w + raw(rem, q2), 'Simplify: ' + m2.s] },
        { q: 'Which is bigger, ' + raw(A.N, A.q) + ' or ' + B.s + '?', a: bigger, w: [raw(A.N, A.q) + ' = ' + A.s, 'Compare the fractions: ' + raw(A.p, A.q) + ' = ' + raw(A.p * L / A.q, L) + ',  ' + raw(B.p, B.q) + ' = ' + raw(B.p * L / B.q, L)] },
      ] };
    },
    extend: (r) => {
      const m = mixed(r, 3, 8, [5, 6, 7, 8, 9]), m2 = mixed(r, 4, 9, [4, 5, 7, 9]);
      const W = r.int(2, 5), qs = r.shuffle([2, 3, 4, 6, 8, 12]).slice(0, 3);
      const fr = qs.map((q) => { const [p] = prop(r, [q]); return { p, q, N: W * q + p, v: W + p / q }; });
      const showMixed = r.int(0, 2);
      const shown = fr.map((x, i) => (i === showMixed ? W + raw(x.p, x.q) : raw(x.N, x.q)));
      const order = fr.map((x, i) => ({ v: x.v, s: shown[i] })).sort((x, y) => x.v - y.v).map((x) => x.s).join(',  ');
      const L = lcm(lcm(qs[0], qs[1]), qs[2]);
      return { calc: false, parts: [
        { q: 'Find the missing number:   ' + m.w + '{☐|' + m.q + '} = ' + m.imp, a: String(m.p), w: [m.w + ' × ' + m.q + ' = ' + m.w * m.q, m.N + ' − ' + m.w * m.q + ' = ' + m.p] },
        { q: 'Write in order, smallest first:   ' + shown.join(',   '), a: order, w: ['As mixed numbers: ' + fr.map((x) => W + raw(x.p, x.q)).join(',  '), 'Over ' + L + ': ' + fr.map((x) => raw(x.p * L / x.q, L)).join(',  ')] },
      ] };
    },
  });

  topic('7.01.05', {
    title: 'Adding and subtracting mixed numbers',
    notes: [
      'Change each mixed number into an **improper fraction** first.',
      'Find a **common denominator** (the LCM), then add or subtract the numerators.',
      'Change the answer back into a **mixed number** and simplify.',
    ],
    example: { q: 'Work out 4{1|6} − 1{3|4}', steps: ['Improper: 4{1|6} = {25|6} and 1{3|4} = {7|4}', 'LCM of 6 and 4 is 12: {50|12} − {21|12}', '= {29|12} = 2{5|12}'], a: '2{5|12}' },
    tips: ['Improper fractions avoid mistakes when the second fraction part is bigger than the first.', 'Never add the denominators. Find a common denominator.'],
    support: (r) => {
      const q = r.pick([3, 4, 5, 7, 8]), A = mixed(r, 1, 4, [q]), B = mixed(r, 1, 3, [q]);
      const q2 = r.pick([2, 3, 4]), C = mixed(r, 1, 4, [q2]), D = mixed(r, 1, 3, [q2 * 2]);
      const s1 = addW(A.N, q, B.N, q, '+'), s2 = addW(C.N, C.q, D.N, D.q, '+');
      return { calc: false, q: 'Work out. Give each answer in its simplest form, as a mixed number where possible.', parts: [
        { q: A.s + ' + ' + B.s, a: ans(s1.n, s1.d), w: ['Improper: ' + A.imp + ' + ' + B.imp].concat(s1.w) },
        { q: C.s + ' + ' + D.s, a: ans(s2.n, s2.d), w: ['Improper: ' + C.imp + ' + ' + D.imp].concat(s2.w.slice(1)) },
      ] };
    },
    core: (r) => {
      const qs = [2, 3, 4, 5, 6, 8];
      let A, B; do { A = mixed(r, 1, 4, qs); B = mixed(r, 1, 3, qs); } while (A.q === B.q || lcm(A.q, B.q) > 24);
      let C, D; do { C = mixed(r, 3, 6, qs); D = mixed(r, 1, 2, qs); } while (C.q === D.q || lcm(C.q, D.q) > 24 || D.p / D.q <= C.p / C.q);
      const s1 = addW(A.N, A.q, B.N, B.q, '+'), s2 = addW(C.N, C.q, D.N, D.q, '−');
      return { calc: false, q: 'Work out. Give each answer in its simplest form, as a mixed number where possible.', parts: [
        { q: A.s + ' + ' + B.s, a: ans(s1.n, s1.d), w: ['Improper: ' + A.imp + ' + ' + B.imp].concat(s1.w.slice(1)) },
        { q: C.s + ' − ' + D.s, a: ans(s2.n, s2.d), w: ['Improper: ' + C.imp + ' − ' + D.imp].concat(s2.w.slice(1)) },
      ] };
    },
    extend: (r) => {
      const qs = [2, 3, 4, 5, 6, 8];
      let A, T; do { A = mixed(r, 1, 4, qs); T = mixed(r, 5, 8, qs); } while (A.q === T.q || lcm(A.q, T.q) > 24);
      const s = addW(T.N, T.q, A.N, A.q, '−');
      let P, Q; do { P = mixed(r, 4, 7, [2, 3, 4, 5, 8]); Q = mixed(r, 1, 3, [2, 3, 4, 5, 8]); } while (P.q === Q.q);
      const sum = addW(P.N, P.q, Q.N, Q.q, '+'), [sn, sd] = red(sum.n, sum.d);
      return { calc: false, parts: [
        { q: 'Find the missing number:   ' + A.s + ' + ☐ = ' + T.s, a: ans(s.n, s.d), w: ['☐ = ' + T.s + ' − ' + A.s + ' = ' + T.imp + ' − ' + A.imp].concat(s.w.slice(1)) },
        { q: 'A rectangle is ' + P.s + ' cm long and ' + Q.s + ' cm wide. Work out its perimeter.', a: ans(2 * sn, sd) + ' cm', w: ['Length + width = ' + P.imp + ' + ' + Q.imp + ' = ' + ans(sn, sd), 'Perimeter = 2 × ' + raw(sn, sd) + ' = ' + raw(2 * sn, sd) + tidy(2 * sn, sd) + ' cm'] },
      ] };
    },
  });

  topic('7.01.06', {
    title: 'Multiplying and dividing mixed numbers',
    notes: [
      'Change every mixed number into an **improper fraction** first.',
      'Multiply: **cancel**, then multiply the numerators and the denominators.',
      'Divide: **keep, change, flip**, then multiply.',
      'Change the answer back into a mixed number.',
    ],
    example: { q: 'Work out 3{1|3} ÷ 1{1|4}', steps: ['Improper: {10|3} ÷ {5|4}', 'Keep, change, flip: {10|3} × {4|5}', 'Cancel the 5s: {2|3} × {4|1} = {8|3}'], a: '2{2|3}' },
    tips: ['Multiplying the whole numbers and the fractions separately is **wrong**: it misses out parts of the multiplication.', 'Write a whole number as a fraction over 1: 3 = {3|1}.'],
    support: (r) => {
      const A = mixed(r, 1, 4, [2, 3, 4, 5, 6]), k = r.int(2, 5);
      const B = mixed(r, 1, 3, [2, 3, 4, 5]), [p, q] = prop(r, [2, 3, 4, 5, 6, 7]);
      const m1 = mulW(A.N, A.q, k, 1), m2 = mulW(B.N, B.q, p, q);
      return { calc: false, q: 'Work out. Give each answer in its simplest form, as a mixed number where possible.', parts: [
        { q: A.s + ' × ' + k, a: ans(m1.n, m1.d), w: ['Improper: ' + A.imp + ' × ' + raw(k, 1)].concat(m1.w) },
        { q: B.s + ' × ' + raw(p, q), a: ans(m2.n, m2.d), w: ['Improper: ' + B.imp + ' × ' + raw(p, q)].concat(m2.w) },
      ] };
    },
    core: (r) => {
      const qs = [2, 3, 4, 5, 6];
      const A = mixed(r, 1, 3, qs), B = mixed(r, 1, 2, qs);
      let C, D; do { C = mixed(r, 2, 4, qs); D = mixed(r, 1, 2, qs); } while (C.q === D.q && C.p === D.p);
      const m = mulW(A.N, A.q, B.N, B.q), dv = divW(C.N, C.q, D.N, D.q);
      return { calc: false, q: 'Work out. Give each answer in its simplest form.', parts: [
        { q: A.s + ' × ' + B.s, a: ans(m.n, m.d), w: ['Improper: ' + A.imp + ' × ' + B.imp].concat(m.w) },
        { q: C.s + ' ÷ ' + D.s, a: ans(dv.n, dv.d), w: ['Improper: ' + C.imp + ' ÷ ' + D.imp].concat(dv.w) },
      ] };
    },
    extend: (r) => {
      const X = mixed(r, 1, 3, [2, 3, 4, 5]), A = mixed(r, 1, 2, [2, 3, 4, 5, 6]);
      const [pn, pd] = red(X.N * A.N, X.q * A.q);
      const dv = divW(pn, pd, A.N, A.q);
      let g, c, jn, jd; do { g = prop(r, [3, 4, 5, 8]); c = r.int(4, 12); [jn, jd] = red(c * g[0], g[1]); } while (jd === 1 || jn < 2 * jd);
      return { calc: false, parts: [
        { q: 'Find the missing mixed number:   ' + A.s + ' × ☐ = ' + ans(pn, pd), a: X.s, w: ['☐ = ' + ans(pn, pd) + ' ÷ ' + A.s + ' = ' + raw(pn, pd) + ' ÷ ' + A.imp].concat(dv.w) },
        { q: 'A barrel holds ' + ans(jn, jd) + ' litres of juice. How many bottles holding ' + raw(g[0], g[1]) + ' litre each can be filled from it?', a: c + ' bottles', w: [ans(jn, jd) + ' ÷ ' + raw(g[0], g[1]) + ' = ' + raw(jn, jd) + ' × ' + raw(g[1], g[0]), '= ' + raw(jn * g[1], jd * g[0]) + ' = ' + c] },
      ] };
    },
  });

  topic('7.01.07', {
    title: 'Multi-step calculations with mixed numbers',
    notes: [
      'Follow **BIDMAS**: brackets first, then × and ÷, then + and −.',
      'Change **every** mixed number into an improper fraction.',
      'With three fractions, use one common denominator for all of them.',
      'Write one step on each line, with the operation written in.',
    ],
    example: { q: 'Work out 2{1|4} × (1{1|2} + {2|3})', steps: ['Brackets first: {3|2} + {2|3} = {9|6} + {4|6} = {13|6}', 'Multiply: {9|4} × {13|6} = {3|4} × {13|2} = {39|8}', 'Change to a mixed number: {39|8} = 4{7|8}'], a: '4{7|8}' },
    tips: ['Do × or ÷ before + or −, unless brackets tell you otherwise.', 'Check the size of your answer with rough whole numbers.'],
    support: (r) => {
      let A, B, C, L, res;
      do {
        L = r.pick([4, 6, 8]); const ds = [2, 3, 4, 6, 8].filter((x) => L % x === 0);
        A = mixed(r, 2, 4, ds); B = mixed(r, 1, 3, ds); C = mixed(r, 0, 0, ds); C.s = C.imp;   // C is a proper fraction
        res = A.N * L / A.q + B.N * L / B.q - C.N * L / C.q;
      } while (res <= 0 || (A.q === B.q && B.q === C.q));
      const conv = (m) => raw(m.N * L / m.q, L);
      return { calc: false, q: 'Work out ' + A.s + ' + ' + B.s + ' − ' + C.s + '. Give your answer in its simplest form, as a mixed number where possible.', a: ans(res, L), w: ['Improper: ' + A.imp + ' + ' + B.imp + ' − ' + C.imp, 'Over ' + L + ': ' + conv(A) + ' + ' + conv(B) + ' − ' + conv(C), '= ' + raw(res, L) + tidy(res, L)] };
    },
    core: (r) => {
      if (r.chance(0.5)) {
        let A, B, C, L, res;
        do {
          A = mixed(r, 1, 3, [2, 3, 4, 6]); B = mixed(r, 1, 3, [2, 3, 4, 6]); C = mixed(r, 1, 2, [2, 3, 4, 6]);
          L = lcm(lcm(A.q, B.q), C.q); res = A.N * L / A.q + B.N * L / B.q - C.N * L / C.q;
        } while (res <= 0 || L < 6 || L > 12);
        const conv = (m) => raw(m.N * L / m.q, L);
        return { calc: false, q: 'Work out ' + A.s + ' + ' + B.s + ' − ' + C.s + '. Give your answer in its simplest form, as a mixed number where possible.', a: ans(res, L), w: ['Improper: ' + A.imp + ' + ' + B.imp + ' − ' + C.imp, 'LCM is ' + L + ': ' + conv(A) + ' + ' + conv(B) + ' − ' + conv(C), '= ' + raw(res, L) + tidy(res, L)] };
      }
      const A = mixed(r, 1, 2, [2, 3, 4, 5]), B = mixed(r, 1, 2, [2, 3, 4, 5]), [p, q] = prop(r, [3, 4, 5, 7]);
      const m = mulW(B.N, B.q, p, q), [mn, md] = red(m.n, m.d), s = addW(A.N, A.q, mn, md, '+');
      return { calc: false, q: 'Work out ' + A.s + ' + ' + B.s + ' × ' + raw(p, q) + '. Give your answer in its simplest form, as a mixed number where possible.', a: ans(s.n, s.d), w: ['Multiply first: ' + B.imp + ' × ' + raw(p, q) + ' ' + m.w[m.w.length - 1], 'Then add: ' + A.imp + ' + ' + rw(mn, md)].concat(s.w.slice(-1)) };
    },
    extend: (r) => {
      if (r.chance(0.5)) {
        const A = mixed(r, 1, 3, [2, 3, 4, 5]); let B, C; do { B = mixed(r, 1, 2, [2, 3, 4]); C = mixed(r, 0, 1, [3, 4, 5, 6]); } while (B.q === C.q);
        const s = addW(B.N, B.q, C.N, C.q, '+'), [sn, sd] = red(s.n, s.d), m = mulW(A.N, A.q, sn, sd);
        const Cs = C.w ? C.s : raw(C.p, C.q);
        return { calc: false, q: 'Work out ' + A.s + ' × (' + B.s + ' + ' + Cs + '). Give your answer in its simplest form, as a mixed number where possible.', a: ans(m.n, m.d), w: ['Brackets first: ' + B.imp + ' + ' + C.imp + ' = ' + rw(sn, sd), 'Multiply: ' + A.imp + ' × ' + rw(sn, sd)].concat(m.w) };
      }
      let A, B, W, an, ad, dv;
      do {
        A = mixed(r, 2, 4, [2, 3, 4]); B = mixed(r, 1, 3, [2, 3, 4, 5]); W = mixed(r, 1, 2, [3, 4, 5, 8]);
        [an, ad] = red(A.N * B.N, A.q * B.q); dv = divW(an, ad, W.N, W.q);
      } while (red(dv.n, dv.d)[1] > 12);
      return { calc: false, q: 'A rectangle measures ' + A.s + ' cm by ' + B.s + ' cm. A second rectangle has the same area and is ' + W.s + ' cm wide. How long is the second rectangle?', a: ans(dv.n, dv.d) + ' cm', w: ['Area = ' + A.imp + ' × ' + B.imp + ' = ' + rw(an, ad) + ' cm^2', 'Length = ' + rw(an, ad) + ' ÷ ' + W.imp].concat(dv.w) };
    },
  });

  topic('7.01.08', {
    title: 'Fraction word problems',
    notes: [
      'Decide the operation first. A **bar model** helps.',
      'Parts of an amount → **multiply** by the fraction. Sharing or "how many fit" → **divide**.',
      'Totals and differences → **add** or **subtract**.',
      'Finish with an answer **in context**, with units.',
    ],
    example: { q: 'A recipe for 6 people uses 2{1|4} cups of flour. How much flour is needed for 10 people?', steps: ['One person: 2{1|4} ÷ 6 = {9|4} × {1|6} = {3|8} cup', 'Ten people: 10 × {3|8} = {30|8} = 3{3|4}'], a: '3{3|4} cups of flour' },
    tips: ['Check what the question asks: "how many whole pieces" means ignore any part left over.', 'Make sure your answer makes sense: more people need more flour.'],
    support: (r) => {
      const [p, q] = prop(r, [3, 4, 5, 6, 8]), tot = q * r.int(4, 12);
      const nm = r.name(); let A, B; do { A = mixed(r, 1, 3, [2, 3, 4, 5]); B = mixed(r, 1, 2, [2, 3, 4, 5, 6]); } while (A.q === B.q);
      const s = addW(A.N, A.q, B.N, B.q, '+');
      return { calc: false, parts: [
        { q: raw(p, q) + ' of the ' + tot + ' pupils in a year group walk to school. How many pupils walk?', a: p * tot / q + ' pupils', w: [tot + ' ÷ ' + q + ' = ' + tot / q, tot / q + ' × ' + p + ' = ' + p * tot / q] },
        { q: nm + ' walks ' + A.s + ' km, then ' + B.s + ' km. How far is that altogether?', a: ans(s.n, s.d) + ' km', w: [A.imp + ' + ' + B.imp].concat(s.w.slice(1)) },
      ] };
    },
    core: (r) => {
      const t = r.int(0, 2);
      if (t === 0) {
        const A = mixed(r, 1, 2, [2, 3, 4]), B = mixed(r, 2, 4, [2, 3, 4, 5]), m = mulW(A.N, A.q, B.N, B.q);
        return { calc: false, q: 'A train travels ' + A.s + ' km every minute. How far does it travel in ' + B.s + ' minutes?', a: ans(m.n, m.d) + ' km', w: ['Multiply: ' + A.imp + ' × ' + B.imp].concat(m.w) };
      }
      if (t === 1) {
        let L, P, c; do { L = mixed(r, 4, 9, [2, 3, 4, 5, 8]); P = r.chance(0.5) ? mixed(r, 1, 1, [2, 3, 4, 8]) : (() => { const [a, b] = prop(r, [2, 3, 4, 5, 8]); return { N: a, q: b, s: raw(a, b), imp: raw(a, b) }; })(); c = (L.N * P.q) / (L.q * P.N); } while (Number.isInteger(c) || c < 3 || c > 15);
        const dv = divW(L.N, L.q, P.N, P.q);
        return { calc: false, q: 'A ribbon is ' + L.s + ' m long. How many pieces ' + P.s + ' m long can be cut from it?', a: Math.floor(c) + ' pieces', w: ['Divide: ' + L.imp + ' ÷ ' + P.imp].concat(dv.w, ['So ' + Math.floor(c) + ' whole pieces']) };
      }
      const p0 = r.pick([4, 6, 8]), p1 = r.pick([3, 5, 10, 12].filter((x) => x !== p0)), C = mixed(r, 1, 3, [2, 3, 4]);
      const [un, ud] = red(C.N, C.q * p0);
      return { calc: false, q: 'A recipe for ' + p0 + ' people uses ' + C.s + ' cups of sugar. How much sugar is needed for ' + p1 + ' people?', a: ans(un * p1, ud) + (un * p1 <= ud ? ' cup' : ' cups'), w: ['One person: ' + C.imp + ' ÷ ' + p0 + ' = ' + raw(un, ud) + ' cup', p1 + ' people: ' + p1 + ' × ' + raw(un, ud) + ' = ' + raw(un * p1, ud) + tidy(un * p1, ud)] };
    },
    extend: (r) => {
      const nm = r.name();
      let a, b, c, d; do { [a, b] = prop(r, [3, 4, 5]); [c, d] = prop(r, [3, 4, 5, 6]); } while (b === d || a / b + c / d >= 0.85);
      if (r.chance(0.5)) {
        const L = lcm(b, d), T = L * r.int(1, Math.max(1, Math.floor(240 / L))), left = T - T * a / b - T * c / d;
        const fl = addW(a, b, c, d, '+'), [fn, fd] = red(fl.n, fl.d);
        return { calc: false, q: nm + ' spends ' + raw(a, b) + ' of some savings on a game and ' + raw(c, d) + ' of the savings on clothes. There is £' + left + ' left. How much money did ' + nm + ' start with?', a: '£' + T, w: ['Spent: ' + raw(a, b) + ' + ' + raw(c, d) + ' = ' + ans(fn, fd), 'Left: ' + raw(fd - fn, fd) + ' of the money = £' + left, raw(1, fd) + ' = £' + left + ' ÷ ' + (fd - fn) + ' = £' + T / fd, 'Start: ' + fd + ' × £' + T / fd + ' = £' + T] };
      }
      const T = b * d * r.int(1, Math.max(1, Math.floor(300 / (b * d)))), x = T * a / b, rest = T - x, y = rest * c / d;
      return { calc: false, q: nm + ' has £' + T + ' and spends ' + raw(a, b) + ' of it on a coat, then ' + raw(c, d) + ' of what is left on shoes. How much money is left now?', a: '£' + (rest - y), w: ['Coat: ' + raw(a, b) + ' of £' + T + ' = £' + x + ', leaving £' + rest, 'Shoes: ' + raw(c, d) + ' of £' + rest + ' = £' + y, '£' + rest + ' − £' + y + ' = £' + (rest - y)] };
    },
  });
})();
