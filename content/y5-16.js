/* Year 5 · Unit 5.16 Introduction to Ratio and Proportion */
(function () {
  const { topic, fmt: F } = RS;
  const gcd = F.gcd;

  const rat = (...a) => a.join(' : ');
  const simp = (...a) => { const g = a.reduce((x, y) => gcd(x, y)); return a.map((x) => x / g); };
  /** two different whole numbers with no common factor */
  const coprime = (r, lo, hi) => { let a, b; do { a = r.int(lo, hi); b = r.int(lo, hi); } while (a === b || gcd(a, b) !== 1); return [a, b]; };

  topic('5.16.01', {
    title: 'What is a ratio',
    notes: [
      'A **ratio** compares one part with another part. Use a colon: 3 red for every 2 blue is **3 : 2**.',
      'The **order matters**: red : blue is not the same as blue : red.',
      'Add the parts to find the **total**: 3 : 2 has 3 + 2 = 5 parts.',
      'As a **fraction** of the whole: red is {3|5} and blue is {2|5}.',
    ],
    example: { q: 'A bag has 4 red sweets and 6 green sweets. Write the ratio of red to green. What fraction of the sweets are red?', steps: ['Red to green is 4 : 6, which is the same as 2 : 3', 'Total: 4 + 6 = 10 sweets', 'Red as a fraction: {4|10} = {2|5}'], a: '4 : 6 (or 2 : 3);  {2|5} are red' },
    tips: ['In 3 : 2 the first part is {3|5} of the whole, not {3|2}. Divide by the **total** number of parts.', 'Keep the order the same as the question.'],
    support: (r) => {
      const [a, b] = coprime(r, 2, 9), [c1, c2] = r.pick([['red', 'blue'], ['strawberry', 'lemon'], ['white', 'black']]), thing = r.pick(['counters', 'sweets', 'beads']);
      return { calc: false, q: 'A bag has ' + a + ' ' + c1 + ' ' + thing + ' and ' + b + ' ' + c2 + ' ' + thing + '.', parts: [
        { q: 'Write the ratio of ' + c1 + ' to ' + c2 + '.', a: rat(a, b) },
        { q: 'Write the ratio of ' + c2 + ' to ' + c1 + '.', a: rat(b, a) },
        { q: 'What fraction of the ' + thing + ' are ' + c1 + '?', a: F.frac(a, a + b), w: ['Total: ' + a + ' + ' + b + ' = ' + (a + b)] },
      ] };
    },
    core: (r) => {
      const [p, q] = coprime(r, 2, 9), [g1, g2] = r.pick([['boys', 'girls'], ['cats', 'dogs'], ['adults', 'children']]);
      let a, b; do { b = r.pick([5, 7, 8, 9, 10, 11, 12]); a = r.int(1, b - 1); } while (gcd(a, b) !== 1);
      const club = r.pick(['club', 'choir', 'team']);
      return { calc: false, parts: [
        { q: 'The ratio of ' + g1 + ' to ' + g2 + ' at a show is ' + rat(p, q) + '. What fraction are ' + g2 + '?', a: F.frac(q, p + q), w: ['Total parts: ' + p + ' + ' + q + ' = ' + (p + q), g2[0].toUpperCase() + g2.slice(1) + ': ' + q + ' out of ' + (p + q)] },
        { q: 'In a ' + club + ', ' + F.frac(a, b) + ' of the members are boys and the rest are girls. Write the ratio of boys to girls.', a: rat(a, b - a), w: ['Boys: ' + a + ' out of ' + b + ' equal parts', 'Girls: ' + b + ' − ' + a + ' = ' + (b - a) + ' out of ' + b + ' parts'] },
      ] };
    },
    extend: (r) => {
      const [k1, k2] = r.pick([[1, 2], [2, 1], [2, 3], [3, 2], [1, 3], [3, 1], [1, 4], [4, 2], [2, 4], [3, 3]].filter(([x, y]) => x + y <= 6));
      const unit = k1 + k2, reps = Math.floor(12 / unit) >= 2 ? 2 : 1, beads = [];
      for (let i = 0; i < reps; i++) { for (let j = 0; j < k1; j++) beads.push(1); for (let j = 0; j < k2; j++) beads.push(0); }
      const N = unit * r.int(5, 12), [s1, s2] = simp(k1, k2);
      return { calc: false, q: 'A necklace uses this pattern of black and white beads over and over again.', diagram: { w: 60, h: 10, draw: (d) => {
        const x0 = 30 - (beads.length - 1) * 2.3; d.line(x0 - 3.5, 5, x0 + (beads.length - 1) * 4.6 + 3.5, 5, { w: 0.2 });
        beads.forEach((bk, i) => d.circle(x0 + i * 4.6, 5, 1.9, bk ? { fill: [40, 40, 40] } : { fill: [255, 255, 255] }));
      } }, parts: [
        { q: 'Write the ratio of black beads to white beads. What fraction of the beads are white?', a: rat(k1, k2) + (s1 !== k1 ? ' = ' + rat(s1, s2) : '') + ';  ' + F.frac(k2, unit) + ' are white', w: ['Each repeat has ' + k1 + ' black and ' + k2 + ' white: ' + k2 + ' out of every ' + unit + ' beads are white'] },
        { q: 'The necklace has ' + N + ' beads. How many are black?', a: String(N / unit * k1), w: [N + ' ÷ ' + unit + ' = ' + N / unit + ' repeats', N / unit + ' × ' + k1 + ' = ' + N / unit * k1] },
      ] };
    },
  });

  topic('5.16.02', {
    title: 'Simplifying ratios',
    notes: [
      'Simplify a ratio like a fraction: **divide every part by the same number** (with three parts, all three).',
      'Dividing by the **HCF** gets to the simplest form in one step.',
      'It is in **simplest form** when the parts have no common factor except 1.',
      'If the units are different, change them to the **same unit** first: £1 = 100p, 1 kg = 1000 g.',
    ],
    example: { q: 'Simplify the ratio 24 : 36.', steps: ['Both are even, so ÷ 2: 12 : 18', 'Both are in the 6 times table, so ÷ 6: 2 : 3', '2 and 3 have no common factor except 1'], a: '2 : 3  (÷ 12, the HCF, does it in one step)' },
    tips: ['Always **divide** both parts by the same number. Never subtract the same amount from each part.', 'Check: 2 : 3 is right if 2 × 12 = 24 and 3 × 12 = 36.'],
    support: (r) => {
      const [a, b] = coprime(r, 1, 5), k = r.int(2, 5);
      let c, d, m; do { [c, d] = coprime(r, 1, 7); m = r.int(2, 6); } while (m === k && c === a);
      return { calc: false, q: 'Simplify these ratios.', parts: [
        { q: rat(a * k, b * k), a: rat(a, b), w: ['Divide both by ' + k] },
        { q: rat(c * m, d * m), a: rat(c, d), w: ['Divide both by ' + m] },
      ] };
    },
    core: (r) => {
      const [a, b] = coprime(r, 2, 9), h = r.int(6, 12);
      const [sm, bg, f, ctx] = r.pick([['p', '£', 100, 'money'], ['cm', 'm', 100, 'length'], ['g', 'kg', 1000, 'mass']]);
      let x, B, X; do { B = r.int(1, 5); x = r.pick(f === 100 ? [10, 20, 25, 30, 40, 50, 60, 75, 80] : [100, 200, 250, 300, 400, 500, 600, 750, 800]); X = B * f; } while (x === X);
      const [p, q] = simp(x, X), bigS = bg === '£' ? '£' + B : B + ' ' + bg, smS = x + (sm === 'p' ? 'p' : ' ' + sm);
      return { calc: false, parts: [
        { q: 'Simplify ' + rat(a * h, b * h) + '.', a: rat(a, b), w: ['HCF of ' + a * h + ' and ' + b * h + ' is ' + h, a * h + ' ÷ ' + h + ' = ' + a + ',  ' + b * h + ' ÷ ' + h + ' = ' + b] },
        { q: 'Simplify the ratio ' + smS + ' : ' + bigS + '.', a: rat(p, q), w: [bigS + ' = ' + X + (sm === 'p' ? 'p' : ' ' + sm) + ', so ' + rat(x, X), 'Divide both by ' + gcd(x, X)] },
      ] };
    },
    extend: (r) => {
      let a, b, c; do { a = r.int(1, 6); b = r.int(1, 6); c = r.int(1, 7); } while (gcd(gcd(a, b), c) !== 1 || (a === b && b === c));
      const h = r.int(2, 9);
      const [p, q] = coprime(r, 1, 6), k1 = r.int(2, 6); let k2; do { k2 = r.int(2, 6); } while (k2 === k1);
      const same = r.chance(0.5), P2 = same ? p * k2 : p * k2 + r.pick([1, -1]), Q2 = q * k2;
      const [s2a, s2b] = simp(P2, Q2), nm = r.name();
      return { calc: false, parts: [
        { q: 'Simplify ' + rat(a * h, b * h, c * h) + '.', a: rat(a, b, c), w: ['All three are in the ' + h + ' times table: divide each by ' + h] },
        { q: nm + ' says ' + rat(p * k1, q * k1) + ' and ' + rat(P2, Q2) + ' are equivalent ratios. Is ' + nm + ' right? Explain.', a: same ? 'Yes: both simplify to ' + rat(p, q) : 'No: ' + rat(p * k1, q * k1) + ' = ' + rat(p, q) + ' but ' + rat(P2, Q2) + (gcd(P2, Q2) > 1 ? ' = ' + rat(s2a, s2b) : ' does not simplify to ' + rat(p, q)), w: ['Divide both parts by ' + k1 + ': ' + rat(p * k1, q * k1) + ' = ' + rat(p, q), gcd(P2, Q2) > 1 ? 'Divide both parts by ' + gcd(P2, Q2) + ': ' + rat(P2, Q2) + ' = ' + rat(s2a, s2b) : rat(P2, Q2) + ' cannot be simplified'] },
      ] };
    },
  });

  topic('5.16.03', {
    title: 'Solving ratio problems',
    notes: [
      'To **share** in a ratio: add the parts to find the **total number of parts**.',
      '**One part** = amount ÷ total number of parts.',
      '**Each share** = number of parts × one part. Check the shares add up to the total.',
      '**Recipes**: find the amount for **one** person, then multiply.',
    ],
    example: { q: 'Share £45 between Ali and Beth in the ratio 4 : 5.', steps: ['Total parts: 4 + 5 = 9', 'One part: £45 ÷ 9 = £5', 'Ali: 4 × £5 = £20.  Beth: 5 × £5 = £25'], a: 'Ali £20, Beth £25  (check: 20 + 25 = 45)' },
    tips: ['Divide by the **total** number of parts, not by just one of the numbers in the ratio.', 'Told **one share**? Find one part from that share. Told the **difference**? It matches the difference in parts (3 : 8 gives 5 parts).'],
    support: (r) => {
      const k = r.int(2, 4), u = r.int(3, 10), N = (1 + k) * u, thing = r.pick(['sweets', 'stickers', 'marbles']);
      const p = r.pick([2, 4]), m = r.pick([2, 3]), q = p * m, g = r.pick(p === 4 ? [100, 200, 300, 400] : [50, 100, 150, 200, 250]); // g ÷ p is a whole number
      return { calc: false, parts: [
        { q: 'Share ' + N + ' ' + thing + ' in the ratio ' + rat(1, k) + '.', a: u + ' and ' + k * u, w: [(1 + k) + ' parts: ' + N + ' ÷ ' + (1 + k) + ' = ' + u, k + ' × ' + u + ' = ' + k * u] },
        { q: 'A recipe for ' + p + ' people uses ' + g + ' g of flour. How much flour is needed for ' + q + ' people?', a: g * m + ' g', w: ['For 1 person: ' + g + ' ÷ ' + p + ' = ' + g / p + ' g', 'For ' + q + ': ' + g / p + ' × ' + q + ' = ' + g * m + ' g'] },
      ] };
    },
    core: (r) => {
      const [a, b] = coprime(r, 2, 7), u = r.int(3, 12), T = (a + b) * u, n1 = r.name(); let B; do { B = r.name(); } while (B === n1);
      const [c, d] = coprime(r, 2, 7), v = r.int(2, 9), [x1, x2] = r.pick([['cats', 'dogs'], ['red cars', 'blue cars'], ['ducks', 'geese']]);
      return { calc: false, parts: [
        { q: 'Share £' + T + ' between ' + n1 + ' and ' + B + ' in the ratio ' + rat(a, b) + '.', a: n1 + ' £' + a * u + ',  ' + B + ' £' + b * u, w: ['Total parts: ' + a + ' + ' + b + ' = ' + (a + b), 'One part: £' + T + ' ÷ ' + (a + b) + ' = £' + u, a + ' × £' + u + ' = £' + a * u + ',  ' + b + ' × £' + u + ' = £' + b * u] },
        { q: 'The ratio of ' + x1 + ' to ' + x2 + ' is ' + rat(c, d) + '. There are ' + d * v + ' ' + x2 + '. How many ' + x1 + ' are there?', a: String(c * v), w: [d + ' parts = ' + d * v + ', so one part = ' + v, c + ' × ' + v + ' = ' + c * v] },
      ] };
    },
    extend: (r) => {
      let a, b; do { [a, b] = coprime(r, 1, 8); } while (b <= a);
      const u = r.int(3, 12), Dff = (b - a) * u, n1 = r.name(); let n2; do { n2 = r.name(); } while (n2 === n1);
      const p = r.pick([4, 5, 6, 8]); let q; do { q = r.int(3, 12); } while (q % p === 0 || p % q === 0);
      const f = r.pick([20, 25, 30, 40, 50]), m = r.pick([30, 40, 50, 60, 75]);
      return { calc: false, parts: [
        { q: n1 + ' and ' + n2 + ' share some sweets in the ratio ' + rat(a, b) + '. ' + n2 + ' gets ' + Dff + ' more sweets than ' + n1 + '. How many sweets are there altogether?', a: String((a + b) * u), w: [n2 + ' has ' + b + ' − ' + a + ' = ' + (b - a) + ' more part' + (b - a === 1 ? '' : 's'), b - a === 1 ? 'That one part = ' + Dff : (b - a) + ' parts = ' + Dff + ', so one part = ' + u, (a + b) + ' parts = ' + (a + b) + ' × ' + u + ' = ' + (a + b) * u] },
        { q: 'A recipe for ' + p + ' people uses ' + f * p + ' g of flour and ' + m * p + ' ml of milk. How much of each is needed for ' + q + ' people?', a: f * q + ' g of flour and ' + m * q + ' ml of milk', w: ['For 1 person: ' + f * p + ' ÷ ' + p + ' = ' + f + ' g,  ' + m * p + ' ÷ ' + p + ' = ' + m + ' ml', 'For ' + q + ': ' + f + ' × ' + q + ' = ' + f * q + ' g,  ' + m + ' × ' + q + ' = ' + m * q + ' ml'] },
      ] };
    },
  });
})();
