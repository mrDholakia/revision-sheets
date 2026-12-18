/* Year 7 · Unit 7.09 Prime Factorisation */
(function () {
  const { topic, fmt: F } = RS;
  const gcd = F.gcd, lcm = F.lcm;

  /* ---------- prime factor helpers ---------- */
  const factors = (v) => { const out = []; for (let p = 2; v > 1; p++) while (v % p === 0) { out.push(p); v /= p; } return out; };
  const prod = (list) => list.join(' × ');
  const expsOf = (v) => { const m = {}; for (const p of factors(v)) m[p] = (m[p] || 0) + 1; return m; };
  const idxM = (m) => Object.keys(m).map(Number).sort((a, b) => a - b).filter((p) => m[p] > 0).map((p) => F.pow(String(p), m[p])).join(' × ');
  const idx = (v) => idxM(expsOf(v));
  const valM = (m) => Object.keys(m).reduce((t, p) => t * Number(p) ** m[p], 1);
  /** a number in [lo, hi] made from at least k prime factors */
  const gen = (r, lo, hi, k, bag = [2, 2, 2, 3, 3, 5, 5, 7, 11]) => {
    for (;;) {
      let v = 1, c = 0;
      while (v < lo) { v *= r.pick(bag); c++; }
      if (v <= hi && c >= k && new Set(factors(v)).size >= 2) return v;
    }
  };
  /** factor-tree working: split off the smallest prime each time */
  const treeW = (v) => {
    const steps = []; let x = v;
    while (factors(x).length > 1) { const p = factors(x)[0]; steps.push(x + ' = ' + p + ' × ' + x / p); x /= p; }
    const lines = []; for (let i = 0; i < steps.length; i += 2) lines.push(steps.slice(i, i + 2).join(',   '));
    return lines;
  };
  /** Venn sort of two numbers' prime factors */
  const venn = (a, b) => {
    const fa = factors(a), fb = factors(b).slice(), both = [], onlyA = [];
    for (const p of fa) { const i = fb.indexOf(p); if (i >= 0) { both.push(p); fb.splice(i, 1); } else onlyA.push(p); }
    return { fa, fb: factors(b), both, onlyA, onlyB: fb };
  };
  const vennW = (a, b, V) => [a + ' = ' + prod(V.fa) + ',   ' + b + ' = ' + prod(V.fb), 'Overlap: ' + (prod(V.both) || 'none') + ';   only ' + a + ': ' + (V.onlyA.join(', ') || 'none') + ';   only ' + b + ': ' + (V.onlyB.join(', ') || 'none')];
  /** Venn diagram working for two numbers in index form (exponent maps): the shared primes go in the overlap */
  const vennIdx = (P, Q) => {
    const both = {}, oP = {}, oQ = {}; for (const p of [2, 3, 5, 7]) { both[p] = Math.min(P[p], Q[p]); oP[p] = P[p] - both[p]; oQ[p] = Q[p] - both[p]; }
    const s = (m) => idxM(m) || 'none';
    return ['Overlap (shared by P and Q): ' + s(both) + ';   only P: ' + s(oP) + ';   only Q: ' + s(oQ)];
  };
  /** a pair of numbers with a common factor of at least 2, neither a factor of the other */
  const pair = (r, lo, hi) => {
    for (;;) {
      const c = r.pick([2, 3, 4, 5, 6, 6, 8, 12]), ea = r.pick([2, 3, 4, 5, 7, 9]), eb = r.pick([2, 3, 4, 5, 7, 9]);
      const a = c * ea, b = c * eb;
      // never 24 and 36: that pair is the worked example in 7.09.03 and 7.09.04
      if (ea !== eb && gcd(ea, eb) === 1 && a >= lo && b >= lo && a <= hi && b <= hi && a * b !== 864) return a < b ? [a, b] : [b, a];
    }
  };
  /** draw a Venn diagram: two labelled circles with prime factors listed in each region */
  const drawVenn = (d, la, lb, A, B, C, w = 60) => {
    const cy = 19, rr = 13, x1 = w / 2 - 8, x2 = w / 2 + 8;
    d.circle(x1, cy, rr); d.circle(x2, cy, rr);
    d.text(la, x1 - 7, 3, { size: 9, align: 'center', bold: true }); d.text(lb, x2 + 7, 3, { size: 9, align: 'center', bold: true });
    const col = (list, x) => list.forEach((p, i) => d.text(String(p), x, cy + (i - (list.length - 1) / 2) * 4, { size: 9, align: 'center' }));
    col(A, x1 - 7); col(B, w / 2); col(C, x2 + 7);
  };

  topic('7.09.01', {
    title: 'Prime factor trees',
    notes: [
      'A **prime** has exactly two factors, 1 and itself. **1 is not prime.**',
      'In a factor (cherry) tree, split into **any factor pair**. Keep splitting until every branch ends in a prime.',
      'Write the answer as a **product of primes**, smallest first: 180 = 2 × 2 × 3 × 3 × 5.',
    ],
    example: {
      q: 'Use a factor tree to write 180 as a product of prime factors.',
      steps: ['180 = 18 × 10', '18 = 2 × 9 and 10 = 2 × 5', '9 = 3 × 3. Ring the primes and multiply them in order'],
      a: '180 = 2 × 2 × 3 × 3 × 5',
      diagram: { h: 26, draw: (d) => {
        const node = (s, x, y, ring) => { d.text(s, x, y, { size: 9, align: 'center' }); if (ring) d.circle(x, y, 2.4); };
        const ln = (x1, y1, x2, y2) => d.line(x1, y1 + 2, x2, y2 - 2.4);
        node('180', 30, 2.5); node('18', 18, 9.5); node('10', 42, 9.5);
        node('2', 11, 16.5, 1); node('9', 25, 16.5); node('2', 37, 16.5, 1); node('5', 48, 16.5, 1);
        node('3', 20, 23.5, 1); node('3', 30, 23.5, 1);
        ln(30, 2.5, 18, 9.5); ln(30, 2.5, 42, 9.5); ln(18, 9.5, 11, 16.5); ln(18, 9.5, 25, 16.5); ln(42, 9.5, 37, 16.5); ln(42, 9.5, 48, 16.5); ln(25, 16.5, 20, 23.5); ln(25, 16.5, 30, 23.5);
      } },
    },
    tips: ['Keep splitting until **every** branch ends in a prime (9 = 3 × 3). Check by multiplying back.'],
    support: (r) => {
      const a = gen(r, 20, 99, 3); let b = gen(r, 30, 150, 3);
      for (let t = 0; t < 50 && b === a; t++) b = gen(r, 30, 150, 3);
      if (b === a) b = a === 60 ? 84 : 60;
      return { calc: false, q: 'Write each number as a product of its prime factors.', parts: [
        { q: String(a), a: prod(factors(a)), w: treeW(a) },
        { q: String(b), a: prod(factors(b)), w: treeW(b) },
      ] };
    },
    core: (r) => {
      let v = gen(r, 100, 500, 4);
      for (let t = 0; t < 50 && v === 180; t++) v = gen(r, 100, 500, 4); // 180 is the worked example
      if (v === 180) v = 168;
      return { calc: false, q: 'Use a factor tree to write ' + v + ' as a product of its prime factors.', a: v + ' = ' + prod(factors(v)), w: treeW(v) };
    },
    extend: (r) => {
      const v = gen(r, 500, 2000, 5);
      const c = r.pick([4, 6, 9, 10, 15]); let p, q; do { p = r.pick([2, 3, 5, 7]); q = r.pick([2, 3, 5, 7, 11]); } while (p > q);
      const N = p * q * c, nm = r.name();
      return { calc: false, parts: [
        { q: 'Write ' + v + ' as a product of its prime factors.', a: prod(factors(v)), w: treeW(v) },
        { q: nm + ' says ' + N + ' = ' + p + ' × ' + q + ' × ' + c + ' as a product of prime factors. Explain the mistake and write the correct answer.', a: c + ' is not prime (' + c + ' = ' + prod(factors(c)) + '), so ' + N + ' = ' + prod(factors(N)), w: ['Keep splitting until every branch is prime'] },
      ] };
    },
  });

  /** every value Support part (b) of 7.09.02 can ask for */
  const SUP_VALS = new Set(); for (const a of [4, 8]) for (const b of [3, 9]) for (const c of [1, 5, 7]) SUP_VALS.add(a * b * c);

  topic('7.09.02', {
    title: 'Prime factors in index form',
    notes: [
      '**Index form** writes repeated prime factors as powers: 2 × 2 × 2 = 2^3.',
      'Write the primes in order, **smallest first**.',
      'A prime that appears once has no power written: 360 = 2^3 × 3^2 × 5.',
    ],
    example: { q: 'Write 360 as a product of prime factors in index form.', steps: ['Factor tree: 360 = 2 × 2 × 2 × 3 × 3 × 5', 'Three 2s and two 3s: 2^3 × 3^2 × 5'], a: '360 = 2^3 × 3^2 × 5' },
    tips: ['2^3 means 2 × 2 × 2 = 8, not 2 × 3 = 6.', 'Do not write 1 as a factor: 1 is not prime.'],
    support: (r) => {
      // a must have a repeated prime, or there is nothing to put in index form
      let a = gen(r, 40, 400, 4);
      for (let t = 0; t < 100 && Math.max(...Object.values(expsOf(a))) < 2; t++) a = gen(r, 40, 400, 4);
      if (Math.max(...Object.values(expsOf(a))) < 2) a = 180;
      const m = { 2: r.int(2, 3), 3: r.int(1, 2), 5: r.int(0, 1), 7: 0 }; if (!m[5]) m[7] = r.int(0, 1);
      const ks = Object.keys(m).filter((p) => m[p] > 0), pw = ks.filter((p) => m[p] > 1).map((p) => F.pow(p, m[p]) + ' = ' + Number(p) ** m[p]).join(',  ');
      return { calc: false, parts: [
        { q: 'Write ' + prod(factors(a)) + ' in index form.', a: idx(a), w: ['Count each prime: ' + idx(a)] },
        { q: 'Work out the value of ' + idxM(m), a: String(valM(m)), w: [pw, ks.map((p) => Number(p) ** m[p]).join(' × ') + ' = ' + valM(m)] },
      ] };
    },
    core: (r) => {
      let v = gen(r, 100, 600, 5);
      for (let t = 0; t < 50 && SUP_VALS.has(v); t++) v = gen(r, 100, 600, 5); // not a value Support part (b) can give away
      if (SUP_VALS.has(v)) v = 160;
      const m = { 2: r.int(1, 3), 3: r.int(1, 2), 5: 0, 7: 0 }; m[r.pick([5, 7])] = 1;
      return { calc: false, parts: [
        { q: 'Write ' + v + ' as a product of its prime factors. Give your answer in index form.', a: v + ' = ' + idx(v), w: [v + ' = ' + prod(factors(v))].concat(['= ' + idx(v)]) },
        { q: 'n = ' + idxM(m) + '. Find n.', a: 'n = ' + valM(m), w: [Object.keys(m).filter((p) => m[p] > 0).map((p) => Number(p) ** m[p]).join(' × ') + ' = ' + valM(m)] },
      ] };
    },
    extend: (r) => {
      const v = gen(r, 600, 3000, 6), k = r.pick([2, 3, 5]), m = expsOf(v), m2 = Object.assign({}, m); m2[k] = (m2[k] || 0) + 1;
      const e = r.int(2, 5), o = r.pick([3, 5, 7]), tot = 2 ** e * o * r.pick([1, 3 === o ? 5 : 3]);
      const rest = tot / 2 ** e;
      return { calc: false, parts: [
        { q: 'Write ' + v + ' in index form.', a: idx(v), w: [prod(factors(v))] },
        { q: 'Use your answer to write ' + v * k + ' in index form.', a: idxM(m2), w: [v * k + ' = ' + v + ' × ' + k, (m[k] ? 'Add 1 to the index of ' + k : 'Put in one more prime factor, ' + k) + ': ' + idxM(m2)] },
        { q: 'Find x:   2^x × ' + prod(factors(rest)) + ' = ' + tot, a: 'x = ' + e, w: [tot + ' ÷ ' + rest + ' = ' + 2 ** e, '2^' + e + ' = ' + 2 ** e + ', so x = ' + e] },
      ] };
    },
  });

  const VENN_EX = { h: 32, draw: (d) => drawVenn(d, '24', '36', [2], [2, 2, 3], [3], 60) };

  topic('7.09.03', {
    title: 'Lowest common multiple (LCM)',
    notes: [
      'The **LCM** is the smallest number in **both** times tables.',
      'Write both numbers as products of primes. Put **shared** primes in the overlap of a Venn diagram, the rest in each circle.',
      '**LCM = multiply every number in the Venn diagram.**',
      'Use the LCM for events that happen together and for common denominators.',
    ],
    example: { q: 'Find the LCM of 24 and 36.', steps: ['24 = 2 × 2 × 2 × 3,   36 = 2 × 2 × 3 × 3', 'Shared 2, 2, 3 go in the overlap', 'LCM = 2 × 2 × 2 × 3 × 3'], a: 'LCM = 72', diagram: VENN_EX },
    tips: ['Write a shared prime **once**, in the overlap. The LCM is not 24 × 36 = 864.', 'Check: the LCM must divide by both numbers (72 ÷ 24 = 3, 72 ÷ 36 = 2).'],
    support: (r) => {
      // small pair: listing multiples is fine; larger pair: the school's Venn diagram method
      const [a, b] = pair(r, 4, 15); let c, d; do { [c, d] = pair(r, 16, 40); } while (c === a && d === b);
      const L1 = lcm(a, b), L2 = lcm(c, d), V2 = venn(c, d);
      return { calc: false, q: 'Find the LCM of', parts: [
        { q: a + ' and ' + b, a: String(L1), w: ['Multiples of ' + b + ': ' + Array.from({ length: L1 / b }, (_, i) => b * (i + 1)).join(', '), L1 + ' is also in the ' + a + ' times table'] },
        { q: c + ' and ' + d, a: String(L2), w: vennW(c, d, V2).concat(['LCM = ' + prod(V2.onlyA.concat(V2.both, V2.onlyB)) + ' = ' + L2]) },
      ] };
    },
    core: (r) => {
      const [a, b] = pair(r, 20, 120), V = venn(a, b), L = lcm(a, b);
      return { calc: false, q: 'Use a Venn diagram to find the LCM of ' + a + ' and ' + b + '.', diagram: { w: 60, h: 34, draw: (d) => drawVenn(d, String(a), String(b), [], [], []) }, parts: [
        { q: 'Write ' + a + ' and ' + b + ' as products of prime factors.', a: a + ' = ' + prod(V.fa) + ',  ' + b + ' = ' + prod(V.fb) },
        { q: 'Put the prime factors in the Venn diagram and find the LCM.', a: 'LCM = ' + L, w: vennW(a, b, V).slice(1).concat(['LCM = ' + prod(V.onlyA.concat(V.both, V.onlyB)) + ' = ' + L]) },
      ] };
    },
    extend: (r) => {
      let a, b; do { [a, b] = pair(r, 6, 40); } while (lcm(a, b) > 150);
      const L = lcm(a, b), h0 = r.int(8, 9), tm = h0 * 60 + L, time = Math.floor(tm / 60) + ':' + String(tm % 60).padStart(2, '0');
      const P = { 2: r.int(1, 4), 3: r.int(1, 3), 5: r.int(0, 1), 7: 0 }, Q = { 2: r.int(1, 4), 3: r.int(0, 2), 5: 0, 7: r.int(0, 1) };
      if (P[5] + Q[7] === 0) Q[7] = 1;
      const Lm = {}; for (const p of [2, 3, 5, 7]) Lm[p] = Math.max(P[p], Q[p]);
      return { calc: false, parts: [
        { q: 'One bus leaves every ' + a + ' minutes and another every ' + b + ' minutes. They both leave at ' + h0 + ':00. When do they next leave at the same time?', a: time, w: vennW(a, b, venn(a, b)).concat(['LCM = ' + L + ' minutes after ' + h0 + ':00']) },
        { q: 'P = ' + idxM(P) + ' and Q = ' + idxM(Q) + '. Find the LCM of P and Q. Leave it in index form.', a: idxM(Lm), w: vennIdx(P, Q).concat(['LCM = multiply everything in the Venn diagram = ' + idxM(Lm)]) },
      ] };
    },
  });

  topic('7.09.04', {
    title: 'Highest common factor (HCF)',
    notes: [
      'The **HCF** is the largest number that divides into **both** numbers.',
      'Write both numbers as products of primes and sort them into a Venn diagram.',
      '**HCF = multiply the numbers in the overlap.**',
      'Use the HCF to simplify fractions and to find the biggest equal pieces.',
    ],
    example: { q: 'Find the HCF of 24 and 36.', steps: ['24 = 2 × 2 × 2 × 3,   36 = 2 × 2 × 3 × 3', 'Shared 2, 2, 3 go in the overlap', 'HCF = 2 × 2 × 3'], a: 'HCF = 12', diagram: VENN_EX },
    tips: ['The HCF is the **product** of the overlap, not its largest number: 2 × 2 × 3 = 12, not 3.', 'Check: the HCF must divide into both numbers.'],
    support: (r) => {
      const [a, b] = pair(r, 8, 40); let c, d; do { [c, d] = pair(r, 10, 60); } while (c === a && d === b);
      const fl = (x) => { const f = []; for (let i = 1; i <= x; i++) if (x % i === 0) f.push(i); return f.join(', '); };
      return { calc: false, q: 'Find the HCF of', parts: [
        { q: a + ' and ' + b, a: String(gcd(a, b)), w: ['Factors of ' + a + ': ' + fl(a), 'Factors of ' + b + ': ' + fl(b)] },
        { q: c + ' and ' + d, a: String(gcd(c, d)), w: vennW(c, d, venn(c, d)).concat(['HCF = ' + prod(venn(c, d).both) + ' = ' + gcd(c, d)]) },
      ] };
    },
    core: (r) => {
      const [a, b] = pair(r, 24, 150), V = venn(a, b), H = gcd(a, b);
      return { calc: false, q: 'Use a Venn diagram to find the HCF of ' + a + ' and ' + b + '.', diagram: { w: 60, h: 34, draw: (d) => drawVenn(d, String(a), String(b), [], [], []) }, parts: [
        { q: 'Write ' + a + ' and ' + b + ' as products of prime factors.', a: a + ' = ' + prod(V.fa) + ',  ' + b + ' = ' + prod(V.fb) },
        { q: 'Put the prime factors in the Venn diagram and find the HCF.', a: 'HCF = ' + H, w: vennW(a, b, V).slice(1).concat(['HCF = ' + prod(V.both) + ' = ' + H]) },
      ] };
    },
    extend: (r) => {
      const [a, b] = pair(r, 30, 150), H = gcd(a, b), V = venn(a, b);
      let h, m, k; do { h = r.int(2, 8); m = r.int(2, 9); k = r.int(2, 9); } while (m === k || gcd(m, k) !== 1);
      const x = h * m, y = h * k, L = h * m * k;
      if (r.chance(0.5)) {
        return { calc: false, parts: [
          { q: 'Two ribbons are ' + a + ' cm and ' + b + ' cm long. Both are cut into pieces that are all the same length, with nothing left over. What is the longest the pieces can be?', a: H + ' cm', w: vennW(a, b, V).concat(['HCF = ' + prod(V.both) + ' = ' + H]) },
          { q: 'Two numbers have an HCF of ' + h + ' and an LCM of ' + L + '. One of the numbers is ' + x + '. Find the other number.', a: String(y), w: ['Venn diagram: the overlap multiplies to the HCF, ' + h + '. LCM = ' + x + ' × (the part only in the other number)', 'So that part = ' + L + ' ÷ ' + x + ' = ' + k, 'Other number = overlap × its own part = ' + h + ' × ' + k + ' = ' + y] },
        ] };
      }
      const P = { 2: r.int(1, 4), 3: r.int(1, 3), 5: r.int(0, 2), 7: 0 }, Q = { 2: r.int(1, 4), 3: r.int(1, 2), 5: r.int(0, 1), 7: r.int(0, 1) };
      const Hm = {}; for (const p of [2, 3, 5, 7]) Hm[p] = Math.min(P[p], Q[p]);
      const V10 = venn(a * 10, b * 10);
      return { calc: false, parts: [
        { q: 'A floor is ' + a * 10 + ' cm by ' + b * 10 + ' cm. Find the largest square tile that covers it with no cutting.', a: H * 10 + ' cm by ' + H * 10 + ' cm', w: vennW(a * 10, b * 10, V10).concat(['HCF = ' + prod(V10.both) + ' = ' + H * 10 + ', so the tile side is ' + H * 10 + ' cm']) },
        { q: 'P = ' + idxM(P) + ' and Q = ' + idxM(Q) + '. Find the HCF of P and Q. Leave it in index form.', a: idxM(Hm), w: vennIdx(P, Q).concat(['HCF = multiply the overlap = ' + idxM(Hm)]) },
      ] };
    },
  });

  /** a square root s built from small primes */
  const rootGen = (r, lo, hi) => { for (;;) { const s = gen(r, lo, hi, 2, [2, 2, 3, 3, 5, 7]); if (s >= lo) return s; } };

  topic('7.09.05', {
    title: 'Squares and roots from prime factors',
    notes: [
      'A number is a **square number** when every index in its prime factorisation is **even**.',
      'To find a **square root**, halve each index: √(2^4 × 3^2) = 2^2 × 3 = 12.',
      'To **make a square**, multiply (or divide) by the primes that have **odd** indices.',
    ],
    example: { q: 'Use prime factors to find √1764.', steps: ['1764 = 2^2 × 3^2 × 7^2', 'Halve each index: 2 × 3 × 7'], a: '√1764 = 42' },
    tips: ['To find a square root, halve the **indices**, not the number.', 'For "smallest number to multiply by", only use primes with odd indices.'],
    support: (r) => {
      const s = rootGen(r, 12, 60), N = s * s, m = expsOf(s), half = idxM(m);
      const t = rootGen(r, 6, 20), sq = r.chance(0.5), mt = expsOf(t * t);
      const odd = r.pick(Object.keys(mt)); if (!sq) mt[odd] += 1;
      return { calc: false, parts: [
        { q: N + ' = ' + idx(N) + '. Use this to find √' + N + '.', a: String(s), w: ['Halve each index: ' + half, '= ' + s] },
        { q: 'Is ' + idxM(mt) + ' a square number? Explain how you know.', a: sq ? 'Yes: every index is even' : 'No: the index of ' + odd + ' is odd', w: [] },
      ] };
    },
    core: (r) => {
      const s = rootGen(r, 12, 60), N = s * s;
      let t, k, M; do { t = r.int(2, 12); k = r.pick([2, 3, 5, 7]); M = t * t * k; } while (M > 1000 || M < 40 || t % k === 0);
      const odd = Object.entries(expsOf(M)).filter(([, e]) => e % 2).map(([p]) => p);
      return { calc: false, parts: [
        { q: 'Use prime factors to find √' + N + '.', a: String(s), w: [N + ' = ' + idx(N), 'Halve each index: ' + idx(s) + ' = ' + s] },
        { q: 'Find the smallest whole number you can multiply ' + M + ' by to make a square number.', a: String(k), w: [M + ' = ' + idx(M), 'Prime with an odd index: ' + odd.join(', ') + ', so × ' + k, M + ' × ' + k + ' = ' + M * k + ' = ' + t * k + '^2'] },
      ] };
    },
    extend: (r) => {
      let t, k, M; do { t = r.int(3, 15); k = r.pick([2, 3, 5, 6, 7, 10, 14, 15]); M = t * t * k; } while (M > 2000 || M < 150 || gcd(t, k) !== 1);
      let u, j, Q; do { u = r.int(2, 10); j = r.pick([6, 10, 15, 14, 21]); Q = u * u * j; } while (Q > 1500 || Q < 100 || gcd(u, j) !== 1);
      return { calc: false, parts: [
        { q: 'What is the smallest whole number you can divide ' + M + ' by to make a square number?', a: String(k), w: [M + ' = ' + idx(M), (factors(k).length > 1 ? 'Primes with odd indices: ' : 'Prime with an odd index: ') + factors(k).join(' and ') + ', so ÷ ' + k, M + ' ÷ ' + k + ' = ' + t * t + ' = ' + t + '^2'] },
        { q: 'What is the smallest whole number you can multiply ' + Q + ' by to make a square number? Find the square root of the square number you make.', a: j + ';  √' + Q * j + ' = ' + u * j, w: [Q + ' = ' + idx(Q), 'Primes with odd indices: ' + factors(j).join(' and ') + ', so × ' + j, Q + ' × ' + j + ' = ' + Q * j + ' = ' + idx(Q * j), 'Halve the indices: ' + idx(u * j) + ' = ' + u * j] },
      ] };
    },
  });
})();
