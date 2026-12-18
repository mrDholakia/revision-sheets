/* Year 7 · Unit 7.19 Percentages */
(function () {
  const { topic, fmt: F } = RS;
  const n = F.n;

  /** pence → £: whole pounds shown without pence (£96), otherwise £64.80 */
  const gbp = (p) => { p = Math.round(p); return (p < 0 ? F.MINUS : '') + '£' + (p % 100 === 0 ? String(Math.abs(p) / 100) : (Math.abs(p) / 100).toFixed(2)); };
  /** tidy number (avoids 0.1 + 0.2 noise) */
  const t = (v) => n(F.round(v, 6));
  const pc = (v) => t(v) + '%';
  /** multiplier for a percentage increase (+) or decrease (−) */
  const mult = (p) => t(1 + p / 100);
  const r1 = (v, u = '') => (Math.abs(v * 10 - Math.round(v * 10)) < 1e-9 ? t(v) + u : F.round(v, 1).toFixed(1) + u + ' (1 d.p.)');

  /* ---- 7.19.01 ---- */
  const tfrac = () => [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 8], [3, 8], [5, 8], [7, 8], [3, 20], [7, 20], [9, 20], [11, 20], [13, 20], [17, 20], [3, 25], [7, 25], [12, 25], [3, 40], [7, 40], [9, 40], [3, 50], [7, 50], [11, 50]];
  topic('7.19.01', {
    title: 'Percentages, fractions and decimals',
    notes: [
      'Per cent means **out of 100**: 35% = {35|100}.',
      '% → fraction: write it over 100 and simplify.  % → decimal: **÷ 100**.',
      'Decimal → %: **× 100%**.  Fraction → %: make the denominator 100, or divide and × 100%.',
      'Percentages can be less than 1% or more than 100%: 140% = 1.4.',
    ],
    example: { q: 'Write 0.4% and 140% as decimals and as fractions in their simplest form.', steps: ['0.4% = {0.4|100} = {4|1000} = {1|250} = 0.004', '140% = {140|100} = {7|5} = 1{2|5} = 1.4'], a: '{1|250} = 0.004 and 1{2|5} = 1.4' },
    tips: ['5% = {5|100} = 0.05, **not** 0.5.', 'Simplify fully: 45% = {45|100} = {9|20}.'],
    support: (r) => {
      const p = r.not(11, 99, [20, 30, 40, 50, 60, 70, 80, 90]), q = r.pick([10, 20, 25, 30, 40, 60, 70, 75, 80, 90]), d = r.not(11, 99, [20, 30, 40, 50, 60, 70, 80, 90]);
      return { calc: false, parts: [
        { q: 'Write ' + p + '% as a decimal.', a: t(p / 100), w: [p + ' ÷ 100 = ' + t(p / 100)] },
        { q: 'Write ' + q + '% as a fraction in its simplest form.', a: F.frac(q, 100), w: ['{' + q + '|100} = ' + F.frac(q, 100)] },
        { q: 'Write ' + t(d / 100) + ' as a percentage.', a: d + '%', w: [t(d / 100) + ' × 100 = ' + d] },
      ] };
    },
    core: (r) => {
      const [a, b] = r.pick(tfrac().filter(([x, y]) => y === 8 || y === 40 || y === 20)), dec = a / b;
      const p = r.pick([12, 15, 35, 45, 55, 65, 85, 24, 36, 48, 64, 95]);
      const d = r.int(101, 299) / 100;
      return { calc: false, parts: [
        { q: 'Write {' + a + '|' + b + '} as a decimal and as a percentage.', a: t(dec) + ' = ' + pc(dec * 100), w: [a + ' ÷ ' + b + ' = ' + t(dec), t(dec) + ' × 100% = ' + pc(dec * 100)] },
        { q: 'Write ' + p + '% as a fraction in its simplest form.', a: F.frac(p, 100), w: ['{' + p + '|100} = ' + F.frac(p, 100)] },
        { q: 'Write ' + t(d) + ' as a percentage.', a: pc(d * 100), w: [t(d) + ' × 100% = ' + pc(d * 100)] },
      ] };
    },
    extend: (r) => {
      const s = r.pick([2, 4, 5, 6, 8]), small = s / 10; // 0.s %
      const big = r.pick([105, 110, 120, 125, 130, 140, 150, 160, 175, 180, 220, 250]);
      let vals; do {
        const [a, b] = r.pick(tfrac()); const pp = r.int(5, 95), dd = r.int(5, 95) / 100;
        vals = [{ s: '{' + a + '|' + b + '}', v: a / b }, { s: pp + '%', v: pp / 100 }, { s: t(dd), v: dd }, { s: r.int(1, 9) * 10 + 5 + '%', v: 0 }];
        vals[3].v = parseInt(vals[3].s, 10) / 100;
      } while (new Set(vals.map((x) => x.v)).size < 4);
      const sorted = vals.slice().sort((x, y) => x.v - y.v);
      return { calc: false, parts: [
        { q: 'Write ' + t(small) + '% as a decimal and as a fraction in its simplest form.', a: t(small / 100) + ' = ' + F.frac(s, 1000), w: [t(small) + '% = {' + t(small) + '|100} = {' + s + '|1000} = ' + F.frac(s, 1000), t(small) + ' ÷ 100 = ' + t(small / 100)] },
        { q: 'Write ' + big + '% as a decimal and as a mixed number.', a: t(big / 100) + ' = ' + F.mixed(big, 100), w: ['{' + big + '|100} = ' + F.frac(big, 100) + ' = ' + F.mixed(big, 100), big + ' ÷ 100 = ' + t(big / 100)] },
        { q: 'Write in order, smallest first:   ' + r.shuffle(vals).map((x) => x.s).join(',   '), a: sorted.map((x) => x.s).join(',  '), w: ['As decimals: ' + sorted.map((x) => t(x.v)).join(', ')] },
      ] };
    },
  });

  /* ---- 7.19.02 ---- */
  topic('7.19.02', {
    title: 'Finding a percentage of an amount',
    notes: [
      'Without a calculator, build from **10%** (÷ 10), **5%** (half of 10%) and **1%** (÷ 100).',
      'For example 35% = 10% + 10% + 10% + 5%.',
      'With a calculator, **multiply by the decimal**: 35% of 260 = 0.35 × 260.',
      '"Of" means multiply.',
    ],
    example: { q: 'Find 35% of £260 without a calculator.', steps: ['10% = £26, so 30% = £78', '5% = half of 10% = £13', '35% = £78 + £13'], a: '£91' },
    tips: ['Find 15% as 10% + 5%: fewer steps means fewer slips.', '2.5% is half of 5%: 2.5% of £640 = £16.'],
    support: (r) => {
      const A = r.int(3, 30) * 20, B = r.int(2, 15) * 20;
      return { calc: false, parts: [
        { q: 'Find 10% of ' + A + ' kg.', a: A / 10 + ' kg', w: [A + ' ÷ 10 = ' + A / 10] },
        { q: 'Find 5% of ' + A + ' kg.', a: A / 20 + ' kg', w: ['10% = ' + A / 10 + ', so 5% = ' + A / 20] },
        { q: 'Find 15% of £' + B + '.', a: '£' + (3 * B) / 20, w: ['10% = £' + B / 10 + ',  5% = £' + B / 20, '15% = £' + B / 10 + ' + £' + B / 20 + ' = £' + (3 * B) / 20] },
      ] };
    },
    core: (r) => {
      const p = r.pick([15, 35, 45, 55, 65, 85, 25, 75]), A = r.int(4, 30) * 20, tens = Math.floor(p / 10), fives = p % 10 === 5;
      const B = r.int(2, 12) * 40, C = r.int(2, 9) * 100, q = r.pick([11, 12, 21, 22, 31, 32]);
      return { calc: false, parts: [
        { q: 'Find ' + p + '% of ' + A + '.', a: t((p * A) / 100), w: ['10% = ' + t(A / 10) + ', so ' + tens * 10 + '% = ' + t((tens * A) / 10), fives ? '5% = ' + t(A / 20) + ', so ' + p + '% = ' + t((tens * A) / 10) + ' + ' + t(A / 20) + ' = ' + t((p * A) / 100) : p + '% = ' + t((p * A) / 100)] },
        { q: 'Find 2.5% of £' + B + '.', a: gbp(B * 2.5), w: ['10% = £' + B / 10 + ',  5% = £' + B / 20, '2.5% = half of 5% = ' + gbp(B * 2.5)] },
        { q: 'Find ' + q + '% of ' + C + ' g.', a: (q * C) / 100 + ' g', w: ['10% = ' + C / 10 + ',  1% = ' + C / 100, q + '% = ' + Math.floor(q / 10) + ' × ' + C / 10 + ' + ' + (q % 10) + ' × ' + C / 100 + ' = ' + (q * C) / 100] },
      ] };
    },
    extend: (r) => {
      const pr = r.int(1500, 9999), vat = r.pick([17.5, 12.5, 7.5]), ans = Math.round((pr * vat) / 100);
      let N, p1, p2, g, w; do { p1 = r.pick([35, 40, 45, 55, 60, 65]); p2 = r.pick([10, 20, 25, 30]); N = r.int(4, 16) * 100; g = (N * p1) / 100; w = (g * p2) / 100; } while (!Number.isInteger(g) || !Number.isInteger(w));
      return { calc: true, parts: [
        { q: 'Work out ' + vat + '% of ' + gbp(pr) + '. Give your answer to the nearest penny.', a: gbp(ans), w: [t(vat / 100) + ' × ' + t(pr / 100) + ' = ' + t((pr * vat) / 10000), '= ' + gbp(ans) + ' to the nearest penny'] },
        { q: 'A school has ' + N + ' pupils. ' + p1 + '% of the pupils are in the choir. ' + p2 + '% of the choir sing solos. How many pupils sing solos?', a: String(w), w: [p1 + '% of ' + N + ' = ' + t(p1 / 100) + ' × ' + N + ' = ' + g, p2 + '% of ' + g + ' = ' + t(p2 / 100) + ' × ' + g + ' = ' + w] },
      ] };
    },
  });

  /* ---- 7.19.03 ---- */
  topic('7.19.03', {
    title: 'One number as a percentage of another',
    notes: [
      'Write the first amount as a **fraction** of the second (the whole, or original).',
      'FOM: Original × Multiplier = Final, where O is the whole and F is the first amount.\nSo **M = F ÷ O**, then × 100%.',
      'Put both amounts in the **same units** first.',
      'To compare scores, change each one into a percentage.',
    ],
    example: { q: 'Write 45p as a percentage of £3.60.', steps: ['Same units: £3.60 = 360p', 'M = F ÷ O = {45|360} = {1|8} = 0.125', '0.125 × 100% = 12.5%'], a: '12.5%' },
    tips: ['Divide by the whole: M = F ÷ O, **not** O ÷ F.', '300 g of 2 kg: change 2 kg into 2000 g first.'],
    support: (r) => {
      const b = r.pick([10, 20, 25, 50]), a = r.pick(Array.from({ length: b - 1 }, (_, i) => i + 1).filter((v) => F.gcd(v, b) > 1)), b2 = r.pick([20, 25, 50]), a2 = r.int(1, b2 - 1); // a and b share a factor, so there is something to simplify
      return { calc: false, parts: [
        { q: 'Write ' + a + ' out of ' + b + ' as a fraction in its simplest form.', a: F.frac(a, b), w: ['Divide top and bottom by ' + F.gcd(a, b) + ': {' + a + '|' + b + '} = ' + F.frac(a, b)] },
        { q: 'Write ' + a2 + ' out of ' + b2 + ' as a percentage.', a: pc((a2 * 100) / b2), w: ['{' + a2 + '|' + b2 + '} = {' + (a2 * 100) / b2 + '|100} = ' + pc((a2 * 100) / b2)] },
      ] };
    },
    core: (r) => {
      let a, b; do { b = r.pick([8, 12, 16, 24, 40, 60, 80]); a = r.int(1, b - 1); } while (((a * 1000) / b) % 1);
      const pounds = r.pick([2, 4, 5]), pen = r.int(1, 19) * 5;
      const kg = r.pick([2, 4, 5]), gr = r.int(1, 19) * 50;
      return { calc: false, parts: [
        { q: 'Write ' + a + ' out of ' + b + ' as a percentage.', a: pc((a * 100) / b), w: ['M = {' + a + '|' + b + '}' + (F.gcd(a, b) > 1 ? ' = ' + F.frac(a, b) : '') + ' = ' + t(a / b), t(a / b) + ' × 100% = ' + pc((a * 100) / b)] },
        { q: 'Write ' + pen + 'p as a fraction of £' + pounds + '. Give your answer in its simplest form.', a: F.frac(pen, pounds * 100), w: ['£' + pounds + ' = ' + pounds * 100 + 'p', '{' + pen + '|' + pounds * 100 + '} = ' + F.frac(pen, pounds * 100)] },
        { q: 'Write ' + gr + ' g as a percentage of ' + kg + ' kg.', a: pc((gr * 100) / (kg * 1000)), w: [kg + ' kg = ' + kg * 1000 + ' g', 'M = ' + gr + ' ÷ ' + kg * 1000 + ' = ' + t(gr / (kg * 1000)) + ', × 100% = ' + pc((gr * 100) / (kg * 1000))] },
      ] };
    },
    extend: (r) => {
      let a1, b1, a2, b2, p1, p2; do { b1 = r.int(30, 80); b2 = r.int(30, 80); a1 = r.int(Math.ceil(b1 * 0.6), b1 - 2); a2 = r.int(Math.ceil(b2 * 0.6), b2 - 2); p1 = (a1 * 100) / b1; p2 = (a2 * 100) / b2; } while (b1 === b2 || Math.abs(p1 - p2) < 0.5);
      const [n1, n2] = r.shuffle(['Maths', 'Science', 'French', 'History']).slice(0, 2);
      const cls = r.int(24, 32), girls = r.int(10, cls - 10), boys = cls - girls;
      return { calc: true, parts: [
        { q: r.name() + ' scores ' + a1 + ' out of ' + b1 + ' in ' + n1 + ' and ' + a2 + ' out of ' + b2 + ' in ' + n2 + '. Which is the better result? Show your working.', a: (p1 > p2 ? n1 : n2) + ' (' + F.round(Math.max(p1, p2), 1).toFixed(1) + '% against ' + F.round(Math.min(p1, p2), 1).toFixed(1) + '%)', w: [n1 + ': ' + a1 + ' ÷ ' + b1 + ' × 100% = ' + r1(p1, '%'), n2 + ': ' + a2 + ' ÷ ' + b2 + ' × 100% = ' + r1(p2, '%')] },
        { q: 'A class has ' + cls + ' pupils. ' + girls + ' are girls. What percentage of the class are boys?' + ((boys * 1000) % cls ? ' Give your answer to 1 decimal place.' : ''), a: r1((boys * 100) / cls, '%'), w: ['Boys: ' + cls + ' − ' + girls + ' = ' + boys, boys + ' ÷ ' + cls + ' × 100% = ' + r1((boys * 100) / cls, '%')] },
      ] };
    },
  });

  /* ---- 7.19.04 ---- */
  topic('7.19.04', {
    title: 'Percentage increase and decrease',
    notes: [
      'Increase: find the percentage and **add it on**. Decrease: **take it away**.',
      'Multiplier: increase by 15% → 115% → **× 1.15**.  Decrease by 25% → 75% → **× 0.75**.',
      'Percentage change = {change|original} × 100%.',
      'Fractions work the same way: increase by {2|5} → find {2|5} and add it on.',
    ],
    example: { q: 'Increase £240 by 15%.', steps: ['No calculator: 10% = £24, 5% = £12, so 15% = £36', '£240 + £36 = £276', 'Calculator: 100% + 15% = 115%, so £240 × 1.15 = £276'], a: '£276' },
    tips: ['For percentage change, divide by the **original** amount, not the new one.', 'Decrease by 30% means × 0.7, not × 0.3.'],
    support: (r) => {
      const p = r.pick([10, 20, 5, 15, 25, 50]), A = r.int(2, 20) * 20, q = r.pick([10, 20, 30, 40]), B = r.int(3, 30) * 10;
      return { calc: false, parts: [
        { q: 'Increase ' + A + ' by ' + p + '%.', a: t(A + (A * p) / 100), w: [p + '% of ' + A + ' = ' + t((A * p) / 100), A + ' + ' + t((A * p) / 100) + ' = ' + t(A + (A * p) / 100)] },
        { q: 'Decrease £' + B + ' by ' + q + '%.', a: gbp(B * 100 - B * q), w: [q + '% of £' + B + ' = ' + gbp(B * q), '£' + B + ' − ' + gbp(B * q) + ' = ' + gbp(B * 100 - B * q)] },
      ] };
    },
    core: (r) => {
      const p = r.int(3, 40), A = r.int(20, 300), res = A * (100 + p); // pence
      const den = r.pick([3, 4, 5, 8]), nu = r.int(1, den - 1), nn = F.gcd(nu, den) === 1 ? nu : 1, B = r.int(3, 30) * den;
      let O, c; do { O = r.int(4, 40) * 5; c = r.int(2, 40); } while (((O * c) / 100) % 1);
      const sgn = r.sign(), N = O + (sgn * O * c) / 100;
      return { calc: true, parts: [
        { q: 'Increase £' + A + ' by ' + p + '%.', a: gbp(res), w: ['100% + ' + p + '% = ' + (100 + p) + '% → × ' + mult(p), '£' + A + ' × ' + mult(p) + ' = ' + gbp(res)] },
        { q: 'Decrease ' + B + ' kg by {' + nn + '|' + den + '}.', a: B - (B / den) * nn + ' kg', w: ['{' + nn + '|' + den + '} of ' + B + ' = ' + B + ' ÷ ' + den + (nn > 1 ? ' × ' + nn : '') + ' = ' + (B / den) * nn, B + ' − ' + (B / den) * nn + ' = ' + (B - (B / den) * nn)] },
        { q: 'A price changes from £' + O + ' to £' + t(N) + '. Work out the percentage ' + (sgn > 0 ? 'increase.' : 'decrease.'), a: c + '%', w: ['Change = £' + t(Math.abs(N - O)), '{' + t(Math.abs(N - O)) + '|' + O + '} × 100% = ' + c + '%'] },
      ] };
    },
    extend: (r) => {
      let O, c; do { O = r.int(20, 80) * 50; c = r.int(3, 25); } while (((O * c) / 100) % 1);
      const N = O + (O * c) / 100;
      const x = r.pick([10, 20, 25, 50]), P0 = r.int(4, 40) * 10, P = x === 25 && P0 % 20 ? P0 + 10 : P0; // with 25% the price must be a multiple of £20 to end on a whole number of pence
      const up = P * (1 + x / 100), fin = up * (1 - x / 100);
      return { calc: true, parts: [
        { q: 'The number of people in a town changes from ' + O + ' to ' + N + '. Work out the percentage increase.', a: c + '%', w: ['Increase = ' + N + ' − ' + O + ' = ' + (N - O), '{' + (N - O) + '|' + O + '} × 100% = ' + c + '%'] },
        { q: 'A £' + P + ' bike goes up by ' + x + '%, then the new price goes down by ' + x + '%. ' + r.name() + ' says it is back to £' + P + '. Is this right? Show your working.', a: 'No: it is now ' + gbp(fin * 100), w: ['£' + P + ' × ' + mult(x) + ' = ' + gbp(up * 100), gbp(up * 100) + ' × ' + mult(-x) + ' = ' + gbp(fin * 100), 'The decrease is ' + x + '% of a bigger amount'] },
      ] };
    },
  });

  /* ---- 7.19.05 ---- */
  topic('7.19.05', {
    title: 'Value added tax (VAT)',
    notes: [
      'VAT (value added tax) is added to the price of many goods and services. The UK rate is **20%**.',
      '20% = {1|5}, so the VAT is the price ÷ 5.',
      'Price including VAT = price + VAT, or price **× 1.2**.',
      'If VAT is already included, the VAT is {1|6} of that price.',
    ],
    example: { q: 'A jacket costs £85 plus VAT at 20%. Find the price including VAT.', steps: ['20% = {1|5}, so VAT = £85 ÷ 5 = £17', '£85 + £17 = £102', 'Check: {1|6} of £102 = £17 ✓'], a: '£102' },
    tips: ['The VAT is only part of the answer: add it on for the total price.', 'To find the price before VAT, ÷ 1.2. Do **not** take 20% off.'],
    support: (r) => {
      const A = r.int(4, 80) * 5;
      return { calc: false, q: 'A bike costs £' + A + ' plus VAT at 20%.', parts: [
        { q: 'Work out the VAT.', a: '£' + A / 5, w: ['20% = {1|5}: £' + A + ' ÷ 5 = £' + A / 5] },
        { q: 'Work out the price including VAT.', a: '£' + (A * 6) / 5, w: ['£' + A + ' + £' + A / 5 + ' = £' + (A * 6) / 5] },
      ] };
    },
    core: (r) => {
      const A = r.int(300, 9000) * 5; // pence, so VAT is a whole number of pence
      const B = r.int(5, 60) * 6;
      return { calc: true, parts: [
        { q: 'A phone costs ' + gbp(A) + ' plus VAT at 20%. Work out the price including VAT.', a: gbp(A * 1.2), w: ['VAT = 20% of ' + gbp(A) + ' = ' + gbp(A / 5), gbp(A) + ' + ' + gbp(A / 5) + ' = ' + gbp(A * 1.2) + '   (or ' + gbp(A) + ' × 1.2)'] },
        { q: 'A meal costs £' + B + ' including VAT at 20%. How much of this is VAT?', a: '£' + B / 6, w: ['Price with VAT = 120% of the price, so VAT is {20|120} = {1|6} of it', '£' + B + ' ÷ 6 = £' + B / 6] },
      ] };
    },
    extend: (r) => {
      const P = r.int(40, 200) * 5, P12 = (P * 6) / 5, Q = P12 + r.pick([-1, 1]) * r.int(2, 15), bill = r.int(4000, 30000);
      const cheaper = P12 < Q ? 'Shop A' : 'Shop B';
      return { calc: true, parts: [
        { q: 'Shop A sells a TV for £' + P + ' plus VAT at 20%. Shop B sells it for £' + Q + ' including VAT. Which shop is cheaper, and by how much?', a: cheaper + ', by £' + Math.abs(P12 - Q), w: ['Shop A: £' + P + ' × 1.2 = £' + P12, 'Difference: £' + Math.abs(P12 - Q)] },
        { q: 'VAT on home energy is 5%. A bill is ' + gbp(bill) + ' before VAT. Work out the bill including VAT, to the nearest penny.', a: gbp(Math.round(bill * 1.05)), w: ['× 1.05: ' + t(bill / 100) + ' × 1.05 = ' + t((bill * 1.05) / 100), '= ' + gbp(Math.round(bill * 1.05))] },
      ] };
    },
  });

  /* ---- 7.19.06 ---- */
  topic('7.19.06', {
    title: 'Simple interest',
    notes: [
      'Simple interest is paid on the **original amount only**, so it is the same every year.',
      "One year's interest = the rate % of the amount.",
      "Total interest = one year's interest × number of years.",
      'Total amount = original amount + interest.',
    ],
    example: { q: '£1500 is saved at 4% simple interest per year for 3 years. Find the interest and the total.', steps: ['1% of £1500 = £15, so 4% = £60 each year', 'Interest = 3 × £60 = £180', 'Total = £1500 + £180 = £1680'], a: 'Interest £180; total £1680' },
    tips: ['If asked for the total amount, remember to **add** the interest on.', 'Real banks use **compound** interest: you also earn interest on the interest.'],
    support: (r) => {
      const P = r.int(2, 30) * 100, rate = r.int(2, 6), y = r.int(2, 5);
      return { calc: false, q: '£' + P + ' is saved at ' + rate + '% simple interest per year.', parts: [
        { q: "Work out one year's interest.", a: '£' + (P * rate) / 100, w: ['1% = £' + P / 100 + ', so ' + rate + '% = £' + (P * rate) / 100] },
        { q: 'Work out the interest for ' + y + ' years.', a: '£' + (P * rate * y) / 100, w: [y + ' × £' + (P * rate) / 100 + ' = £' + (P * rate * y) / 100] },
      ] };
    },
    core: (r) => {
      const P = r.int(20, 120) * 50, rate = r.pick([1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5]), y = r.int(2, 6), one = P * rate; // pence
      return { calc: true, q: gbp(P * 100) + ' is invested at ' + rate + '% simple interest per year for ' + y + ' years.', parts: [
        { q: 'Work out the total interest.', a: gbp(one * y), w: [rate + '% of ' + gbp(P * 100) + ' = ' + gbp(one) + ' per year', gbp(one) + ' × ' + y + ' = ' + gbp(one * y)] },
        { q: 'Work out the total amount after ' + y + ' years.', a: gbp(P * 100 + one * y), w: [gbp(P * 100) + ' + ' + gbp(one * y) + ' = ' + gbp(P * 100 + one * y)] },
      ] };
    },
    extend: (r) => {
      const P = r.int(4, 30) * 100, rate = r.int(2, 8), y = r.int(2, 6), I = (P * rate * y) / 100;
      const P2 = r.int(5, 40) * 100, rate2 = r.int(2, 6), one2 = (P2 * rate2) / 100, y2 = r.int(3, 9);
      return { calc: true, parts: [
        { q: '£' + P + ' earns £' + t(I) + ' simple interest in ' + y + ' years. What is the rate of interest?', a: rate + '% per year', w: ['£' + t(I) + ' ÷ ' + y + ' = £' + t(I / y) + ' a year', '{' + t(I / y) + '|' + P + '} × 100% = ' + rate + '%'] },
        { q: '£' + P2 + ' is saved at ' + rate2 + '% simple interest. How many years until the interest reaches £' + t(one2 * y2) + '?', a: y2 + ' years', w: ["One year's interest = " + rate2 + '% of £' + P2 + ' = £' + t(one2), '£' + t(one2 * y2) + ' ÷ £' + t(one2) + ' = ' + y2] },
      ] };
    },
  });

  /* ---- 7.19.07 ---- */
  topic('7.19.07', {
    title: 'Profit and loss',
    notes: [
      'Profit = selling price − cost price. If the answer is negative, it is a **loss**.',
      'Percentage profit (or loss) = {profit|cost price} × 100%.',
      'Always divide by the **cost price**: what the seller paid.',
    ],
    example: { q: 'A shop buys a lamp for £40 and sells it for £52. Find the profit and the percentage profit.', steps: ['Profit = £52 − £40 = £12', 'Percentage profit = {12|40} × 100% = 30%'], a: '£12 profit; 30%' },
    tips: ['Divide by the cost price, **not** the selling price.', 'For a loss, write "a loss of 20%", not "−20%".'],
    support: (r) => {
      const c1 = r.int(5, 60), s1 = c1 + r.int(2, 25), c2 = r.int(20, 90), s2 = c2 - r.int(2, 15);
      return { calc: false, parts: [
        { q: 'A trader buys a lamp for £' + c1 + ' and sells it for £' + s1 + '. Work out the profit.', a: '£' + (s1 - c1) + ' profit', w: ['£' + s1 + ' − £' + c1 + ' = £' + (s1 - c1)] },
        { q: 'A trader buys a chair for £' + c2 + ' and sells it for £' + s2 + '. Work out the loss.', a: '£' + (c2 - s2) + ' loss', w: ['£' + s2 + ' − £' + c2 + ' = ' + F.MINUS + '£' + (c2 - s2) + ', so a loss'] },
      ] };
    },
    core: (r) => {
      let c, p; do { c = r.int(4, 40) * 5; p = r.int(5, 50); } while (((c * p) / 100) % 1);
      let C, q; do { C = r.int(20, 120) * 100; q = r.int(5, 40); } while (((C * q) / 100) % 1);
      const s = c + (c * p) / 100, S = C - (C * q) / 100;
      return { calc: true, parts: [
        { q: 'A shop buys a jacket for £' + c + ' and sells it for £' + t(s) + '. Work out the percentage profit.', a: p + '%', w: ['Profit = £' + t(s) + ' − £' + c + ' = £' + t(s - c), '{' + t(s - c) + '|' + c + '} × 100% = ' + p + '%'] },
        { q: 'A car is bought for £' + C + ' and sold for £' + S + '. Work out the percentage loss.', a: q + '% loss', w: ['Loss = £' + C + ' − £' + S + ' = £' + (C - S), '{' + (C - S) + '|' + C + '} × 100% = ' + q + '%'] },
      ] };
    },
    extend: (r) => {
      const c = r.int(4, 40) * 5, p = r.pick([10, 15, 20, 25, 30, 40]), s = c * (1 + p / 100);
      // a real profit or loss, and never more than 100% of the cost
      let k, cost, sold, sp, rp, takings, profit, tries = 0;
      do {
        k = r.int(20, 40); cost = k * r.int(2, 6) * 50; sold = r.int(Math.ceil(k * 0.6), k - 3); sp = r.int(Math.ceil(cost / k / 100) + 1, Math.ceil(cost / k / 100) + 4) * 100; rp = r.pick([50, 100, 150]);
        takings = sold * sp + (k - sold) * rp; profit = takings - cost;
      } while ((profit === 0 || Math.abs(profit) > cost) && ++tries < 500);
      if (profit === 0 || Math.abs(profit) > cost) { k = 30; cost = 6000; sold = 24; sp = 300; rp = 100; takings = 7800; profit = 1800; }
      const pExact = (Math.abs(profit) * 1000) % cost === 0;
      return { calc: true, parts: [
        { q: 'A bag costs a shop £' + c + '. The shop wants to make a ' + p + '% profit. What should the selling price be?', a: gbp(s * 100), w: [p + '% of £' + c + ' = ' + gbp(c * p), '£' + c + ' + ' + gbp(c * p) + ' = ' + gbp(s * 100)] },
        { q: r.name() + ' buys ' + k + ' T-shirts for ' + gbp(cost) + ' altogether. ' + sold + ' are sold for ' + gbp(sp) + ' each and the rest for ' + gbp(rp) + ' each. Find the percentage ' + (profit >= 0 ? 'profit.' : 'loss.') + (pExact ? '' : ' Give your answer to 1 decimal place.'), a: r1((Math.abs(profit) * 100) / cost, '% ' + (profit >= 0 ? 'profit' : 'loss')), w: ['Takings: ' + sold + ' × ' + gbp(sp) + ' + ' + (k - sold) + ' × ' + gbp(rp) + ' = ' + gbp(takings), (profit >= 0 ? 'Profit' : 'Loss') + ' = ' + gbp(Math.abs(profit)), '{' + t(Math.abs(profit) / 100) + '|' + t(cost / 100) + '} × 100% = ' + r1((Math.abs(profit) * 100) / cost, '%')] },
      ] };
    },
  });

  /* ---- 7.19.08 ---- */
  topic('7.19.08', {
    title: 'Discounts and sale prices',
    notes: [
      'A **discount** is an amount taken off a price.',
      'Sale price = original price − discount.',
      'Multiplier: 25% off → 100% − 25% = 75% → **× 0.75**.',
      'Fractions: {1|3} off → find {1|3} of the price and take it away.',
    ],
    example: { q: 'A coat costs £64. It is reduced by 25% in a sale. Find the sale price.', steps: ['No calculator: 25% = {1|4}, so the discount is £64 ÷ 4 = £16', '£64 − £16 = £48', 'Calculator: £64 × 0.75 = £48'], a: '£48' },
    tips: ['Take away the discount in pounds (£16), not the percentage: £64 − 25 is wrong.', 'Check: the sale price must be less than the original price.'],
    support: (r) => {
      const p = r.pick([10, 20, 25, 50]), P = r.int(3, 30) * (p === 25 ? 4 : 10);
      return { calc: false, q: 'A game costs £' + P + '. In a sale there is ' + p + '% off.', parts: [
        { q: 'Work out the discount.', a: gbp(P * p), w: [p + '% of £' + P + ' = ' + gbp(P * p)] },
        { q: 'Work out the sale price.', a: gbp(P * 100 - P * p), w: ['£' + P + ' − ' + gbp(P * p) + ' = ' + gbp(P * 100 - P * p)] },
      ] };
    },
    core: (r) => {
      const p = r.pick([12, 15, 18, 35, 40, 45, 30, 22]), P = r.int(20, 300), D = P * p; // pence
      const den = r.pick([3, 4, 5]), Q = r.int(4, 40) * den;
      return { calc: true, parts: [
        { q: 'A coat costs £' + P + '. In a sale there is ' + p + '% off. Work out the sale price.', a: gbp(P * 100 - D), w: ['100% − ' + p + '% = ' + (100 - p) + '% → × ' + mult(-p), '£' + P + ' × ' + mult(-p) + ' = ' + gbp(P * 100 - D)] },
        { q: 'A £' + Q + ' watch has {1|' + den + '} off. Work out the sale price.', a: '£' + (Q - Q / den), w: ['{1|' + den + '} of £' + Q + ' = £' + Q / den, '£' + Q + ' − £' + Q / den + ' = £' + (Q - Q / den)] },
      ] };
    },
    extend: (r) => {
      const P = r.int(8, 40) * 10, pA = r.pick([20, 25, 30, 35]), A = P * (100 - pA), off = r.not(Math.round((P * pA) / 100) - 15, Math.round((P * pA) / 100) + 15, [(P * pA) / 100]), B = (P - off) * 100; // never the same price in both shops
      const best = A === B ? 'Both the same' : A < B ? 'Shop A' : 'Shop B';
      const Q = r.int(5, 30) * 10, x = r.pick([10, 20, 25]), y = r.pick([10, 20]), fin = Q * (1 - x / 100) * (1 - y / 100);
      return { calc: true, parts: [
        { q: 'A £' + P + ' bike is sold in two shops. Shop A: ' + pA + '% off. Shop B: £' + off + ' off. Which shop is cheaper?', a: best + (A === B ? '' : ' (A: ' + gbp(A) + ', B: ' + gbp(B) + ')'), w: ['Shop A: £' + P + ' × ' + mult(-pA) + ' = ' + gbp(A), 'Shop B: £' + P + ' − £' + off + ' = ' + gbp(B)] },
        { q: 'A £' + Q + ' jacket has ' + x + '% off. Then there is a further ' + y + '% off the sale price. Is this the same as ' + (x + y) + '% off? Show your working.', a: 'No: ' + gbp(fin * 100) + ', but ' + (x + y) + '% off gives ' + gbp(Q * (100 - x - y)), w: ['£' + Q + ' × ' + mult(-x) + ' = ' + gbp(Q * (100 - x)), gbp(Q * (100 - x)) + ' × ' + mult(-y) + ' = ' + gbp(fin * 100), 'The second discount is of a smaller amount'] },
      ] };
    },
  });

  /* ---- 7.19.09 ---- */
  topic('7.19.09', {
    title: 'Finding the original price',
    notes: [
      'After 10% off, the sale price is **90%** of the original price.',
      'No calculator: from the percentage you know, find 10% (or 1%), then build up to 100%.',
      'Calculator (FOM): Original = Final **÷ Multiplier**.',
      '**Never** take the percentage of the sale price and add it back on.',
    ],
    example: { q: 'After a 10% reduction a jumper costs £54. Find the original price.', steps: ['100% − 10% = 90%, so 90% = £54', '10% = £54 ÷ 9 = £6', '100% = £6 × 10 = £60', 'Check: 10% off £60 = £54 ✓'], a: '£60' },
    tips: ['£54 + 10% of £54 = £59.40 is **wrong**: the 10% was of the original price.', 'Check by working forwards from your answer.'],
    support: (r) => {
      const O1 = r.int(3, 30) * 10, O2 = r.int(3, 20) * 20, p2 = r.pick([20, 25, 50]);
      const S2 = (O2 * (100 - p2)) / 100, keep = 100 - p2;
      return { calc: false, parts: [
        { q: 'After a 10% reduction, a jacket costs £' + (O1 * 9) / 10 + '. Find the original price.', a: '£' + O1, w: ['90% = £' + (O1 * 9) / 10, '10% = £' + (O1 * 9) / 10 + ' ÷ 9 = £' + O1 / 10, '100% = £' + O1] },
        { q: 'In a sale there is ' + p2 + '% off. A lamp now costs £' + S2 + '. Find the original price.', a: '£' + O2, w: [keep + '% = £' + S2, (keep === 50 ? '100% = £' + S2 + ' × 2' : keep === 75 ? '25% = £' + S2 / 3 + ', 100% = £' + S2 / 3 + ' × 4' : '20% = £' + S2 / 4 + ', 100% = £' + S2 / 4 + ' × 5') + ' = £' + O2] },
      ] };
    },
    core: (r) => {
      let O, p; do { O = r.int(10, 60) * 10; p = r.pick([15, 35, 45, 12, 30, 40]); } while (((O * p) / 100) % 1);
      const S = O - (O * p) / 100, q = r.pick([10, 20, 25, 15]), B = r.int(4, 30) * 4, N = B * (1 + q / 100);
      return { calc: true, parts: [
        { q: 'In a sale, a TV is ' + p + '% off. It costs £' + t(S) + ' in the sale. What was the original price?', a: '£' + O, w: ['100% − ' + p + '% = ' + (100 - p) + '% → M = ' + mult(-p), 'Original = £' + t(S) + ' ÷ ' + mult(-p) + ' = £' + O] },
        { q: 'After a ' + q + '% increase, a ticket costs ' + gbp(N * 100) + '. What did it cost before the increase?', a: '£' + B, w: ['100% + ' + q + '% = ' + (100 + q) + '% → M = ' + mult(q), gbp(N * 100) + ' ÷ ' + mult(q) + ' = £' + B] },
      ] };
    },
    extend: (r) => {
      const B = r.int(10, 80) * 5, V = (B * 6) / 5;
      const p = r.pick([15, 20, 25, 40]), O = r.int(4, 30) * 20, S = (O * (100 - p)) / 100, wrong = (S * (100 + p)) / 100, nm = r.name();
      return { calc: true, parts: [
        { q: 'A printer costs £' + t(V) + ' including VAT at 20%. Work out the price before VAT was added.', a: '£' + B, w: ['Price with VAT = 120% → M = 1.2', '£' + t(V) + ' ÷ 1.2 = £' + B] },
        { q: 'After ' + p + '% off, trainers cost £' + t(S) + '. ' + nm + ' says the original price was £' + t(S) + ' + ' + p + '% of £' + t(S) + ' = ' + gbp(wrong * 100) + '. Explain the mistake and find the correct original price.', a: '£' + O + ' (the ' + p + '% is of the original price, not the sale price)', w: ['£' + t(S) + ' is ' + (100 - p) + '% of the original', '£' + t(S) + ' ÷ ' + mult(-p) + ' = £' + O] },
      ] };
    },
  });
})();
