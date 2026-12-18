/* Year 5 · Unit 5.04 Fractions 1 */
(function () {
  const { topic, fmt: F } = RS;
  const n = F.n, gcd = F.gcd, lcm = F.lcm;

  /* ---------- helpers ---------- */
  const raw = (a, b) => '{' + a + '|' + b + '}';          // fraction exactly as written
  /** proper fraction p/q in simplest form, q from the list */
  const prop = (r, qs) => { const q = r.pick(qs); let p; do { p = r.int(1, q - 1); } while (gcd(p, q) !== 1); return [p, q]; };
  /** proper fraction in simplest form with numerator 2 or more */
  const prop2 = (r, qs) => { let f; do { f = prop(r, qs); } while (f[0] === 1); return f; };
  const cmp = (x, y) => (x < y ? '<' : '>');
  const lcmAll = (arr) => arr.reduce((a, b) => lcm(a, b), 1);
  /** two short parts written on one line as a single part */
  const both = (x, y, lead) => ({ q: (lead ? lead + '   ' : '') + x.q + (/[.?]$/.test(x.q) ? '      ' : '      and      ') + y.q, a: x.a + ';    ' + y.a, w: (x.w || []).concat(y.w || []) });
  const shade = (d) => d.col.map((v) => Math.round(v + (255 - v) * 0.6));

  /** fraction bar: `parts` equal parts, the first `shaded` filled in */
  const bar = (d, x, y, w, h, parts, shaded) => {
    const pw = w / parts;
    if (shaded > 0) d.poly([[x, y], [x + pw * shaded, y], [x + pw * shaded, y + h], [x, y + h]], { fill: shade(d), w: 0.01 });
    d.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
    for (let i = 1; i < parts; i++) d.line(x + pw * i, y, x + pw * i, y + h, { w: 0.3 });
  };

  /* ===================== 5.04.01 ===================== */
  // base numbers whose factors give "denominators that are multiples of the same number"
  const BASES = [[12, [2, 3, 4, 6, 12]], [24, [3, 4, 6, 8, 12]], [20, [2, 4, 5, 10, 20]], [16, [2, 4, 8, 16]], [18, [2, 3, 6, 9, 18]]];

  topic('5.04.01', {
    title: 'Comparing and ordering fractions',
    notes: [
      'The **denominator** (bottom) is how many equal parts. The **numerator** (top) is how many you have.',
      'Same denominator? The bigger numerator gives the bigger fraction.',
      'A bigger denominator means **smaller pieces**: {1|8} is less than {1|5}.',
      'Different denominators? Change them to equivalent fractions with a **common denominator**, then compare the numerators.',
    ],
    example: { q: 'Order {3|4}, {5|6} and {7|12}, smallest first.', steps: ['4, 6 and 12 all go into 12: use twelfths.', '{3|4} = {9|12},  {5|6} = {10|12},  {7|12} stays {7|12}', 'Order by numerator: {7|12}, {9|12}, {10|12}'], a: '{7|12}, {3|4}, {5|6}' },
    tips: ['Do not say {1|8} > {1|5} because 8 > 5. Eighths are smaller pieces than fifths.', 'Whatever you multiply the bottom by, multiply the top by the same.'],
    support: (r) => {
      const q = r.int(5, 11), a = r.int(1, q - 2); const b = r.int(a + 1, q - 1);
      const [s1, s2] = r.chance(0.5) ? [a, b] : [b, a];
      const u1 = r.int(2, 6); let u2; do { u2 = r.int(3, 10); } while (u2 === u1);
      const Q = r.int(3, 5), A = r.int(1, Q - 1); let B; do { B = r.int(1, 2 * Q - 1); } while (B === 2 * A);
      return { q: 'Write < or > between each pair of fractions.', diagram: { w: 54, h: 22, draw: (d) => {
        bar(d, 2, 2, 50, 6, Q, A); bar(d, 2, 13, 50, 6, 2 * Q, B);
      } }, parts: [
        both({ q: raw(s1, q) + '  ☐  ' + raw(s2, q), a: raw(s1, q) + ' ' + cmp(s1, s2) + ' ' + raw(s2, q), w: ['Same denominator: compare the numerators, ' + s1 + ' and ' + s2 + '.'] },
        { q: raw(1, u1) + '  ☐  ' + raw(1, u2), a: raw(1, u1) + ' ' + (u1 < u2 ? '>' : '<') + ' ' + raw(1, u2), w: ['The bigger denominator gives smaller pieces.'] }),
        { q: 'Use the bars. ' + raw(A, Q) + '  ☐  ' + raw(B, 2 * Q), a: raw(A, Q) + ' ' + cmp(2 * A, B) + ' ' + raw(B, 2 * Q), w: [raw(A, Q) + ' = ' + raw(2 * A, 2 * Q) + ', and ' + 2 * A + (2 * A > B ? ' > ' : ' < ') + B] },
      ] };
    },
    core: (r) => {
      const [, dens] = r.pick(BASES);
      const ds = r.shuffle(dens).slice(0, 4);
      let fr, L;
      do {
        fr = ds.map((q) => prop(r, [q]));
        L = lcmAll(ds);
      } while (new Set(fr.map(([p, q]) => p * L / q)).size < 4);
      const items = fr.map(([p, q]) => ({ s: raw(p, q), v: p * L / q }));
      const sorted = items.slice().sort((x, y) => x.v - y.v);
      // compare pair: b/d against c/(k d)
      const d1 = r.pick([3, 4, 5]), k = r.pick([2, 3]), d2 = d1 * k;
      const [p1] = prop(r, [d1]); let p2; do { p2 = r.int(1, d2 - 1); } while (p2 === p1 * k || gcd(p2, d2) !== 1);
      return { calc: false, parts: [
        { q: 'Write these fractions in order, smallest first:   ' + items.map((x) => x.s).join(',   '), a: sorted.map((x) => x.s).join(',  '), w: ['Use ' + L + 'ths as the common denominator:', items.filter((x) => x.s !== raw(x.v, L)).map((x) => x.s + ' = ' + raw(x.v, L)).join(',  '), 'Order by numerator: ' + sorted.map((x) => raw(x.v, L)).join(', ')] },
        { q: 'Write < or > :   ' + raw(p1, d1) + '  ☐  ' + raw(p2, d2), a: raw(p1, d1) + ' ' + cmp(p1 * k, p2) + ' ' + raw(p2, d2), w: [raw(p1, d1) + ' = ' + raw(p1 * k, d2), p1 * k + (p1 * k > p2 ? ' > ' : ' < ') + p2] },
      ] };
    },
    extend: (r) => {
      // (a) a fraction with denominator L between two fractions
      const L = r.pick([12, 16, 20, 24]);
      const dens = [2, 3, 4, 5, 6, 8, 10, 12].filter((q) => L % q === 0 && q < L);
      let f1, f2, x, y;
      do {
        f1 = prop(r, dens); f2 = prop(r, dens);
        x = f1[0] * L / f1[1]; y = f2[0] * L / f2[1];
        if (x > y) { [f1, f2] = [f2, f1]; [x, y] = [y, x]; }
      } while (y - x < 2 || y - x > 4 || f1[1] === f2[1]);
      const between = []; for (let k = x + 1; k < y; k++) between.push(raw(k, L));
      // (b) bigger numbers but a smaller fraction
      let a, b, c, dd, t = 0;
      do {
        b = r.pick([4, 5, 6, 8, 10, 12]); dd = r.pick([3, 4, 5, 6, 8]);
        a = r.int(2, b - 1); c = r.int(1, dd - 1); t++;
      } while ((t < 300) && !(gcd(a, b) === 1 && gcd(c, dd) === 1 && b > dd && a > c && a * dd < c * b && lcm(b, dd) <= 24));
      if (t >= 300) { a = 5; b = 8; c = 2; dd = 3; }
      const M = lcm(b, dd), nm = r.name();
      return { calc: false, parts: [
        { q: 'Write a fraction with a denominator of ' + L + ' that lies between ' + raw(f1[0], f1[1]) + ' and ' + raw(f2[0], f2[1]) + '.', a: between.length === 1 ? between[0] : 'Any of ' + between.join(', '), w: [raw(f1[0], f1[1]) + ' = ' + raw(x, L) + '  and  ' + raw(f2[0], f2[1]) + ' = ' + raw(y, L), 'Choose a numerator between ' + x + ' and ' + y + '.'] },
        { q: nm + ' says, "' + raw(a, b) + ' is bigger than ' + raw(c, dd) + ' because ' + a + ' is bigger than ' + c + ' and ' + b + ' is bigger than ' + dd + '." Is ' + nm + ' right? Explain.', a: 'No. ' + raw(a * M / b, M) + ' < ' + raw(c * M / dd, M) + ', so ' + raw(c, dd) + ' is bigger.', w: ['Common denominator ' + M + ': ' + [[a, b], [c, dd]].filter(([u, v]) => v !== M).map(([u, v]) => raw(u, v) + ' = ' + raw(u * M / v, M)).join(',  '), a * M / b + ' < ' + c * M / dd] },
      ] };
    },
  });

  /* ===================== 5.04.02 ===================== */
  const TO100 = { 2: [4, 10, 20, 50], 4: [8, 20], 5: [10, 20, 25, 50], 10: [20, 50] };

  topic('5.04.02', {
    title: 'Equivalent fractions',
    notes: [
      '**Equivalent** fractions look different but are worth the same: {1|2} = {2|4} = {5|10} = {50|100}.',
      'To make one, **multiply or divide** the top and bottom by the **same number**.',
      'Tenths to hundredths: multiply the top and bottom by 10, so {7|10} = {70|100}.',
      'On a fraction bar, equivalent fractions cover the same length.',
    ],
    example: { q: 'Find the missing numbers:  {3|5} = {?|10} = {?|100}', diagram: { h: 13, draw: (d) => { bar(d, 0, 0, 60, 5, 5, 3); bar(d, 0, 7, 60, 5, 10, 6); } }, steps: ['Fifths to tenths: the bottom is × 2, so 3 × 2 = 6.', 'Tenths to hundredths: the bottom is × 10, so 6 × 10 = 60.', 'Check: 5 × 20 = 100 and 3 × 20 = 60 ✓'], a: '{3|5} = {6|10} = {60|100}' },
    tips: ['Whatever you do to the denominator, you must do to the numerator too.', 'Adding the same number to the top and bottom does **not** make an equivalent fraction.'],
    support: (r) => {
      const [a, b] = prop(r, [2, 3, 4, 5, 6]), k = r.int(2, 5);
      const [c, d] = prop(r, [2, 3, 4, 5]); let m; do { m = r.int(2, 6); } while (m === k);
      const t = r.int(1, 9);
      return { parts: [
        both({ q: raw(a, b) + ' = ' + raw('?', b * k), a: String(a * k), w: ['The bottom is × ' + k + ', so ' + a + ' × ' + k + ' = ' + a * k] },
        { q: raw(c, d) + ' = ' + raw(c * m, '?'), a: String(d * m), w: ['The top is × ' + m + ', so ' + d + ' × ' + m + ' = ' + d * m] }, 'Find the missing numbers:'),
        { q: 'Write ' + raw(t, 10) + ' as hundredths.', a: raw(t * 10, 100), w: ['× 10 on the top and bottom'] },
      ] };
    },
    core: (r) => {
      const m = r.pick([6, 8, 10, 12]); let s; do { s = r.int(2, m - 2); } while (gcd(s, m) === 1);
      const g = gcd(s, m);
      const b = r.pick([2, 4, 5, 10]); const [a] = prop(r, [b]); const c = r.pick(TO100[b]);
      return { q: 'Look at the fraction bar.', diagram: { w: 56, h: 10, draw: (d) => bar(d, 2, 2, 52, 6, m, s) }, calc: false, parts: [
        { q: 'What fraction of the bar is shaded? Write it with a denominator of ' + m / g + '.', a: raw(s, m) + ' = ' + raw(s / g, m / g), w: [s + ' parts out of ' + m + ' equal parts: ' + raw(s, m), m + ' ÷ ' + g + ' = ' + m / g + ', so ' + s + ' ÷ ' + g + ' = ' + s / g] },
        { q: 'Find the missing numbers:   ' + raw(a, b) + ' = ' + raw('?', c) + ' = ' + raw('?', 100), a: raw(a, b) + ' = ' + raw(a * c / b, c) + ' = ' + raw(a * 100 / b, 100), w: [b + ' × ' + c / b + ' = ' + c + ', so ' + a + ' × ' + c / b + ' = ' + a * c / b, b + ' × ' + 100 / b + ' = 100, so ' + a + ' × ' + 100 / b + ' = ' + a * 100 / b] },
      ] };
    },
    extend: (r) => {
      const [p, q] = prop(r, [3, 4, 5, 7, 8, 9]), k = r.int(3, 8), N = k * (p + q);
      const [a, b] = prop(r, [3, 4, 5, 6]);
      // redraw the multipliers until all five options are different (bounded; some order of 2 to 6 always works)
      let ks, list, tries = 0;
      do {
        ks = r.shuffle([2, 3, 4, 5, 6]).slice(0, 3);
        list = [
          { s: raw(a * ks[0], b * ks[0]), ok: true },
          { s: raw(a * ks[1], b * ks[1]), ok: true },
          { s: raw(a + ks[2], b + ks[2]), ok: false },
          { s: raw(a * ks[2], b * ks[2] + 1), ok: false },
          { s: raw(a * ks[0] + 1, b * ks[0]), ok: false },
        ];
      } while (new Set(list.map((o) => o.s)).size < 5 && ++tries < 60);
      const opts = r.shuffle(list);
      return { calc: false, parts: [
        { q: 'A fraction is equivalent to ' + raw(p, q) + '. Its numerator and denominator add up to ' + N + '. What is the fraction?', a: raw(p * k, q * k), w: ['In ' + raw(p, q) + ', ' + p + ' + ' + q + ' = ' + (p + q), N + ' ÷ ' + (p + q) + ' = ' + k + ', so multiply the top and bottom by ' + k, raw(p * k, q * k) + ':  ' + p * k + ' + ' + q * k + ' = ' + N + ' ✓'] },
        { q: 'Which of these are equivalent to ' + raw(a, b) + '?   ' + opts.map((o) => o.s).join(',   '), a: opts.filter((o) => o.ok).map((o) => o.s).join(' and '), w: ['Equivalent fractions have the top and bottom multiplied by the same number.', raw(a * ks[0], b * ks[0]) + ': × ' + ks[0] + ',   ' + raw(a * ks[1], b * ks[1]) + ': × ' + ks[1]] },
      ] };
    },
  });

  /* ===================== 5.04.03 ===================== */
  const PAIRS = [[4, 6], [6, 8], [4, 10], [3, 4], [6, 9], [8, 12], [6, 10], [9, 12], [4, 5], [10, 15]];
  const TRIPLES = [[2, 3, 4], [3, 4, 6], [2, 5, 10], [3, 4, 8], [4, 6, 8], [2, 3, 8], [4, 5, 10], [3, 6, 8]];

  topic('5.04.03', {
    title: 'Simplifying fractions',
    notes: [
      'To **simplify**, divide the top and bottom by a **common factor**.',
      'Keep going until only 1 divides both. Then it is in its **simplest form**.',
      'Dividing by the **highest common factor** (HCF) does it in one step: {12|18} = {2|3} (÷ 6).',
      'To give fractions the **same denominator**, use the lowest common multiple of the denominators.',
    ],
    example: { q: 'Simplify {84|126} fully.', steps: ['Top and bottom ÷ 2 gives {42|63}, then ÷ 3 gives {14|21}', '÷ 7 gives {2|3}. Only 1 divides 2 and 3, so stop.', 'Quicker: ÷ 42, the HCF, in one step.'], a: '{2|3}' },
    tips: ['After dividing once, check again: {36|48} = {18|24} is not finished. It simplifies to {3|4}.', 'Always give your final answer in its simplest form.'],
    support: (r) => {
      const used = new Set(), out = [];
      while (out.length < 3) {
        const [p, q] = prop(r, [3, 4, 5, 7, 8, 9, 10]), k = r.pick([2, 3, 5]);
        if (used.has(p * k + '/' + q * k)) continue; used.add(p * k + '/' + q * k);
        out.push({ q: raw(p * k, q * k), a: raw(p, q), w: raw(p * k, q * k) + ' = ' + raw(p, q) + ' (÷ ' + k + ' on the top and bottom)' });
      }
      const L = ['(a) ', '(b) ', '(c) '];
      return { q: 'Simplify each fraction.\n' + out.map((o, i) => L[i] + o.q).join('          '), a: out.map((o, i) => L[i] + o.a).join('    '), w: out.map((o, i) => L[i] + o.w) };
    },
    core: (r) => {
      const [p, q] = prop(r, [3, 4, 5, 7, 8, 9]), k = r.pick([6, 8, 9, 12]);
      const [d1, d2] = r.shuffle(r.pick(PAIRS)), L = lcm(d1, d2);
      const [a] = prop(r, [d1]), [c] = prop(r, [d2]);
      return { calc: false, parts: [
        { q: 'Simplify ' + raw(p * k, q * k) + ' fully.', a: raw(p, q), w: ['The HCF of ' + p * k + ' and ' + q * k + ' is ' + k + '.', p * k + ' ÷ ' + k + ' = ' + p + ',   ' + q * k + ' ÷ ' + k + ' = ' + q] },
        { q: 'Write ' + raw(a, d1) + ' and ' + raw(c, d2) + ' with the lowest common denominator.', a: raw(a * L / d1, L) + ' and ' + raw(c * L / d2, L), w: ['The LCM of ' + d1 + ' and ' + d2 + ' is ' + L + '.', raw(a, d1) + ' = ' + raw(a * L / d1, L) + ',   ' + raw(c, d2) + ' = ' + raw(c * L / d2, L)] },
      ] };
    },
    extend: (r) => {
      const [p, q] = prop(r, [3, 4, 5, 7, 9]), k = r.pick([4, 6, 8, 12]), nm = r.name();
      const ds = r.shuffle(r.pick(TRIPLES)), L = lcmAll(ds);
      let fr; do { fr = ds.map((d) => prop(r, [d])); } while (new Set(fr.map(([x, y]) => x * L / y)).size < 3);
      const items = fr.map(([x, y]) => ({ s: raw(x, y), v: x * L / y }));
      const sorted = items.slice().sort((u, v) => u.v - v.v);
      return { calc: false, parts: [
        { q: nm + ' simplifies ' + raw(p * k, q * k) + ' and gets ' + raw(p * k / 2, q * k / 2) + '. ' + nm + ' says this is in its simplest form. Is ' + nm + ' right? Explain.', a: 'No. ' + p * k / 2 + ' and ' + q * k / 2 + ' can both be divided by ' + k / 2 + '. Simplest form is ' + raw(p, q) + '.', w: ['Check again: ' + raw(p * k / 2, q * k / 2) + ' = ' + raw(p, q) + ' (÷ ' + k / 2 + ' on the top and bottom)', 'Or divide ' + raw(p * k, q * k) + ' by the HCF, ' + k + ', in one step.'] },
        { q: 'Write ' + items.map((x) => x.s).join(', ') + ' with the lowest common denominator. Then put them in order, smallest first.', a: items.map((x) => raw(x.v, L)).join(', ') + ';  order: ' + sorted.map((x) => x.s).join(', '), w: ['The LCM of ' + ds.join(', ') + ' is ' + L + '.', items.map((x) => x.s + ' = ' + raw(x.v, L)).join(',  ')] },
      ] };
    },
  });

  /* ===================== 5.04.04 ===================== */
  topic('5.04.04', {
    title: 'Mixed numbers and improper fractions',
    notes: [
      'An **improper fraction** has a top at least as big as the bottom, e.g. {7|4}. It is 1 or more.',
      'A **mixed number** is a whole number and a fraction: 1{3|4}.',
      'Improper → mixed: divide. {13|5}: 13 ÷ 5 = 2 r 3, so {13|5} = 2{3|5}.',
      'Mixed → improper: whole × denominator + numerator. 2{3|5} = {2 × 5 + 3|5} = {13|5}.',
    ],
    example: { q: 'Work out {2|5} + {4|5}. Write the answer as a mixed number.', steps: ['Add the numerators: {2|5} + {4|5} = {6|5}', '6 ÷ 5 = 1 r 1, so {6|5} = 1{1|5}'], a: '1{1|5}' },
    tips: ['The denominator stays the same when you convert. Only the whole number and the numerator change.', 'The remainder becomes the new numerator.'],
    support: (r) => {
      const q = r.int(3, 6), p = r.pick([...Array(q - 1).keys()].map((i) => i + 1).filter((v) => gcd(v, q) === 1)), w = r.int(1, 2); // shaded part already in simplest form
      const q2 = r.pick([2, 3, 4, 5]); let N; do { N = r.int(q2 + 1, 3 * q2 + 2); } while (N % q2 === 0);
      return { q: 'Each bar is one whole.', diagram: { w: 54, h: 3 + (w + 1) * 7, draw: (d) => {
        for (let i = 0; i < w; i++) bar(d, 2, 2 + i * 7, 50, 5, q, q);
        bar(d, 2, 2 + w * 7, 50, 5, q, p);
      } }, parts: [
        { q: 'Write the shaded amount as a mixed number and as an improper fraction.', a: w + raw(p, q) + ' = ' + raw(w * q + p, q), w: [w + ' whole' + (w > 1 ? 's' : '') + ' and ' + raw(p, q), w + ' × ' + q + ' + ' + p + ' = ' + (w * q + p) + ' shaded parts'] },
        { q: 'Write ' + raw(N, q2) + ' as a mixed number.', a: (gcd(N % q2, q2) > 1 ? Math.floor(N / q2) + raw(N % q2, q2) + ' = ' : '') + F.mixed(N, q2), w: [N + ' ÷ ' + q2 + ' = ' + Math.floor(N / q2) + ' r ' + N % q2] },
      ] };
    },
    core: (r) => {
      const q1 = r.pick([4, 6, 7, 8, 9]); let N; do { N = r.int(2 * q1 + 1, 9 * q1); } while (gcd(N % q1, q1) !== 1);
      const [p2, q2] = prop(r, [3, 5, 7, 8, 9]), w2 = r.int(2, 6);
      const q3 = r.pick([5, 7, 8, 9]); let a, b, c; do { a = r.int(1, q3 - 1); b = r.int(1, q3 - 1); c = r.int(1, q3 - 1); } while ((a + b + c) <= q3 || (a + b + c) % q3 === 0 || gcd((a + b + c) % q3, q3) !== 1);
      const S = a + b + c;
      return { calc: false, parts: [
        both({ q: 'Write ' + raw(N, q1) + ' as a mixed number.', a: F.mixed(N, q1), w: [N + ' ÷ ' + q1 + ' = ' + Math.floor(N / q1) + ' r ' + N % q1] },
        { q: 'Write ' + w2 + raw(p2, q2) + ' as an improper fraction.', a: raw(w2 * q2 + p2, q2), w: [w2 + ' × ' + q2 + ' + ' + p2 + ' = ' + (w2 * q2 + p2)] }),
        { q: 'Work out ' + raw(a, q3) + ' + ' + raw(b, q3) + ' + ' + raw(c, q3) + '. Give your answer as a mixed number.', a: F.mixed(S, q3), w: [a + ' + ' + b + ' + ' + c + ' = ' + S + ', so ' + raw(S, q3), S + ' ÷ ' + q3 + ' = ' + Math.floor(S / q3) + ' r ' + S % q3] },
      ] };
    },
    extend: (r) => {
      const q = r.pick([6, 8]); let N; do { N = r.int(2 * q + 1, 5 * q - 1); } while (N % q === 0);
      const whole = Math.floor(N / q), rem = N % q, more = q - rem, nm = r.name();
      const q2 = r.pick([3, 5]);
      let vals; do { vals = r.shuffle([...Array(4 * q2).keys()].map((i) => i + q2 + 1).filter((v) => v % q2 !== 0)).slice(0, 4); } while (vals.length < 4);
      const items = vals.map((v, i) => ({ v, s: i % 2 ? F.mixed(v, q2) : raw(v, q2) }));
      items.forEach((it, i) => { if (i % 2) it.s = Math.floor(it.v / q2) + raw(it.v % q2, q2); });
      const sorted = items.slice().sort((x, y) => x.v - y.v);
      return { calc: false, parts: [
        { q: N + ' slices of ' + (q === 6 ? 'pizza are left; 6 slices make 1 pizza' : 'cake are left; 8 slices make 1 cake') + '. Write this as an improper fraction and a mixed number of ' + (q === 6 ? 'pizzas' : 'cakes') + '. How many more slices make ' + (whole + 1) + ' whole ' + (q === 6 ? 'pizzas' : 'cakes') + '?', a: raw(N, q) + ' = ' + whole + raw(rem, q) + (gcd(rem, q) > 1 ? ' (= ' + F.mixed(N, q) + ')' : '') + ';  ' + more + ' more slice' + (more === 1 ? '' : 's'), w: ['Each slice is ' + raw(1, q) + ', so ' + N + ' slices = ' + raw(N, q), N + ' ÷ ' + q + ' = ' + whole + ' r ' + rem, (whole + 1) + ' × ' + q + ' = ' + (whole + 1) * q + ',  ' + (whole + 1) * q + ' − ' + N + ' = ' + more] },
        { q: 'Put these in order, smallest first:   ' + items.map((x) => x.s).join(',   '), a: sorted.map((x) => x.s).join(',  '), w: ['Change the mixed numbers to improper fractions: ' + items.filter((x, i) => i % 2).map((x) => x.s + ' = ' + raw(x.v, q2)).join(',  ')] },
      ] };
    },
  });

  /* ===================== 5.04.05 ===================== */
  topic('5.04.05', {
    title: 'Fractions of amounts',
    notes: [
      'To find a fraction of an amount: **divide by the denominator**, then **multiply by the numerator**.',
      '{3|4} of 20: 20 ÷ 4 = 5, then 5 × 3 = 15.',
      'For a unit fraction like {1|6}, just divide by the denominator.',
      'To find the whole, work backwards: divide by the numerator, then multiply by the denominator.',
    ],
    example: { q: 'Find {5|8} of 96. Then, if {5|8} of a number is 60, what is the number?', steps: ['96 ÷ 8 = 12, so {1|8} is 12.', '12 × 5 = 60', 'Backwards: {5|8} is 60, so {1|8} is 60 ÷ 5 = 12.', 'The whole is {8|8}: 12 × 8 = 96'], a: '{5|8} of 96 = 60; the number is 96' },
    tips: ['Divide by the denominator (the bottom number), not the numerator.', 'Check: the answer should be smaller than the amount when the fraction is less than 1.'],
    support: (r) => {
      const q1 = r.int(3, 10), k1 = r.int(2, 12);
      const [p2, q2] = prop2(r, [3, 4, 5]), k2 = r.int(2, 10);
      return { parts: [
        { q: 'Find ' + raw(1, q1) + ' of ' + q1 * k1 + '.', a: String(k1), w: [q1 * k1 + ' ÷ ' + q1 + ' = ' + k1] },
        { q: 'Find ' + raw(p2, q2) + ' of ' + q2 * k2 + '.', a: String(p2 * k2), w: [q2 * k2 + ' ÷ ' + q2 + ' = ' + k2, k2 + ' × ' + p2 + ' = ' + p2 * k2] },
      ] };
    },
    core: (r) => {
      const [p1, q1] = prop2(r, [6, 7, 8, 9]), k1 = r.int(6, 15);
      const [p2, q2] = prop(r, [4, 5, 6]), k2 = r.int(5, 15);
      let p3b, q3b; do { [p3b, q3b] = prop(r, [5, 7, 8, 9]); } while (p3b === 1);
      const k3 = r.int(3, 12);
      return { calc: false, parts: [
        both({ q: raw(p1, q1) + ' of ' + q1 * k1, a: String(p1 * k1), w: [q1 * k1 + ' ÷ ' + q1 + ' = ' + k1 + ',  ' + k1 + ' × ' + p1 + ' = ' + p1 * k1] },
          { q: raw(p2, q2) + ' of £' + q2 * k2, a: '£' + p2 * k2, w: [q2 * k2 + ' ÷ ' + q2 + ' = ' + k2 + ',  ' + k2 + ' × ' + p2 + ' = ' + p2 * k2] }, 'Find'),
        { q: raw(p3b, q3b) + ' of a number is ' + p3b * k3 + '. What is the number?', a: String(q3b * k3), w: [p3b * k3 + ' ÷ ' + p3b + ' = ' + k3 + ', so ' + raw(1, q3b) + ' is ' + k3, k3 + ' × ' + q3b + ' = ' + q3b * k3] },
      ] };
    },
    extend: (r) => {
      const [A, B] = r.pick([[4, 3], [5, 4], [3, 5], [4, 5], [6, 4], [3, 8], [5, 10]]);
      const pB = r.chance(0.5) ? ({ 5: 2, 8: 3, 10: 3 }[B] || 1) : 1;
      const T = lcm(A, B) * r.int(2, 6);
      const x = T / A, y = pB * T / B, left = T - x - y;
      const nm = r.name();
      const [p, q] = prop2(r, [3, 4, 5, 6, 8]), k = r.int(4, 9), walk = p * k, all = q * k;
      return { calc: false, parts: [
        { q: nm + ' has £' + T + '. ' + nm + ' spends ' + raw(1, A) + ' of it on a book and ' + raw(pB, B) + ' of it on a game. How much money is left?', a: '£' + left, w: ['Book: £' + T + ' ÷ ' + A + ' = £' + x, 'Game: £' + T + ' ÷ ' + B + ' = £' + T / B + (pB > 1 ? ', × ' + pB + ' = £' + y : ''), 'Left: £' + T + ' − £' + x + ' − £' + y + ' = £' + left] },
        { q: raw(p, q) + ' of the pupils in Year 5 walk to school. ' + walk + ' pupils walk. How many pupils are in Year 5? How many do not walk?', a: all + ' pupils;  ' + (all - walk) + ' do not walk', w: [walk + ' ÷ ' + p + ' = ' + k + ', so ' + raw(1, q) + ' is ' + k, k + ' × ' + q + ' = ' + all, all + ' − ' + walk + ' = ' + (all - walk)] },
      ] };
    },
  });
})();
