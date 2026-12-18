/* Year 6 · Unit 6.13 Calculator Work and Significant Figures */
(function () {
  const { topic, fmt: F } = RS;
  const n = F.n;

  /* ---------- number helpers (whole-number arithmetic so rounding is exact) ---------- */
  /** whole number with commas from 1,000 up (as in the school's Year 6 notes) */
  const big = (v) => (Math.abs(v) >= 1000 && Number.isInteger(v) ? F.n(v, { sep: true }).replace(/ /g, ',') : String(v));
  /** v ÷ 10^dp with exactly dp decimal places / with end zeros removed */
  const fd = (v, dp) => n(v / 10 ** dp, { dp });
  const dn = (v, dp) => n(v / 10 ** dp);
  /** the number R × 10^E written out in full, keeping any final zeros of a decimal */
  const fmtME = (R, E) => {
    if (E >= 0) return big(R * 10 ** E);
    const s = String(R).padStart(-E + 1, '0');
    return big(+s.slice(0, s.length + E)) + '.' + s.slice(s.length + E);
  };
  /** drop final zeros of a decimal (for numbers given in a question) */
  const norm = (R, E) => { while (E < 0 && R % 10 === 0) { R /= 10; E++; } return [R, E]; };
  const show = (R, E) => fmtME(...norm(R, E));
  const ud = (d) => (d >= 5 ? '5 or more, so round up' : '4 or less, so round down');
  const ORD = ['', '1st', '2nd', '3rd', '4th'];
  /** whole number in [lo, hi] whose last digit is not 0 */
  const nz10 = (r, lo, hi) => { let v; do { v = r.int(lo, hi); } while (v % 10 === 0); return v; };
  /** round M ÷ 10^k to j decimal places */
  const rdp = (M, k, j) => {
    const res = Math.round(M / 10 ** (k - j)), nx = Math.floor(M / 10 ** (k - j - 1)) % 10;
    return { s: fd(res, j), w: ['The digit after the ' + (j === 0 ? 'decimal point' : ORD[j] + ' decimal place') + ' is ' + nx + ': ' + ud(nx) + '.'] };
  };
  /** round M × 10^e to s significant figures */
  const rsf = (M, e, s) => {
    const L = String(M).length, drop = L - s, nx = Math.floor(M / 10 ** (drop - 1)) % 10;
    let R = Math.round(M / 10 ** drop), E = e + drop;
    if (String(R).length > s && E < 0) { R /= 10; E++; }
    return { s: fmtME(R, E), w: ['The 1st s.f. is the ' + String(M)[0] + '. The digit after the ' + ORD[s] + ' s.f. is ' + nx + ': ' + ud(nx) + '.'] };
  };
  /** a 3 s.f. number that rounds to d × 10^k at 1 s.f. (never on a halfway value) */
  const near = (r, d, k) => {
    let del; do { del = d === 1 ? r.int(1, 40) : r.int(-40, 40); } while (del % 10 === 0);
    return { s: show(d * 100 + del, k - 2), M: d * 100 + del, e: k - 2 };
  };
  const v1 = (d, k) => fmtME(d, k);

  topic('6.13.01', {
    title: 'Using a calculator',
    notes: [
      'Use a calculator for awkward numbers, but do easy ones like 25 × 4 in your head. **C** clears everything; **CE** clears only the last number.',
      'Use the **bracket keys** (or press = before you divide) so the calculator does the steps in the right order.',
      'Read the display carefully: 4.5 in money means **£4.50**; 2.25 hours is **2 hours 15 minutes**.',
      'A minus sign on the display means a **negative** answer: 6.4 − 9.1 = −2.7.',
    ],
    example: { q: 'Asha buys 7 books at £4.65 each and pays with a £50 note. Use a calculator to find her change.', steps: ['Estimate: 7 × £5 = £35, so change is about £15', 'Type 7 × 4.65 = and the display shows 32.55: £32.55', 'Type 50 − 32.55 = and the display shows 17.45', '£17.45 is close to £15, so it is reasonable'], a: 'Her change is £17.45.' },
    tips: ['A wrong key press still gives an answer. Check it with an estimate.', 'Time: 0.5 h = 30 min, 0.25 h = 15 min, 0.75 h = 45 min. 2.3 hours is **not** 2 h 30 min.'],
    support: (r) => {
      const A = r.int(120, 899), B = r.int(12, 89), P = r.int(2, 9) * 10 + r.int(1, 9), x = nz10(r, 21, 79), y = nz10(r, x + 11, 99);
      return { calc: true, parts: [
        { q: 'Work out ' + A + ' × ' + B, a: big(A * B) },
        { q: 'A calculator shows ' + dn(P, 1) + ' for a cost in pounds. Write this as money.', a: '£' + fd(P * 10, 2), w: [dn(P, 1) + ' means ' + dn(P, 1) + ' pounds, which is £' + fd(P * 10, 2)] },
        { q: 'Work out ' + dn(x, 1) + ' − ' + dn(y, 1), a: dn(x - y, 1), w: ['The answer is below zero, so it is negative.'] },
      ] };
    },
    core: (r) => {
      const c = r.int(12, 25), q = r.int(20, 60), top = c * q, a = r.int(Math.round(top * 0.3), Math.round(top * 0.7)), bb = top - a;
      let T; do { T = r.int(5, 16) * 15; } while (T % 60 === 0); const h = Math.floor(T / 60), m = T % 60;
      return { calc: true, parts: [
        { q: 'Work out {' + a + ' + ' + bb + '|' + c + '}', a: String(q), w: ['Type ( ' + a + ' + ' + bb + ' ) ÷ ' + c + ' =', a + ' + ' + bb + ' = ' + top + ',  ' + top + ' ÷ ' + c + ' = ' + q] },
        { q: 'A film lasts ' + T + ' minutes. ' + r.name() + ' works out ' + T + ' ÷ 60 on a calculator. What does the display show? Write the time in hours and minutes.', a: n(T / 60) + ';  ' + (h ? h + ' hour' + (h > 1 ? 's ' : ' ') : '') + (m ? m + ' minutes' : '').trim(), w: [T + ' ÷ 60 = ' + n(T / 60), (h ? h + ' whole hour' + (h > 1 ? 's' : '') + ', ' : '') + n(T / 60 - h) + ' of an hour = ' + n(T / 60 - h) + ' × 60 = ' + m + ' minutes'] },
      ] };
    },
    extend: (r) => {
      const c = r.int(3, 9), q = r.int(12, 40), top = c * q, j = r.int(Math.round(q * 0.3), Math.round(q * 0.6)), bb = c * j, a = top - bb;
      const wrong = a + j, nm = r.name();
      let P; do { P = r.int(3001, 9999); } while (P % 4 === 0);
      return { calc: true, parts: [
        { q: nm + ' wants to work out {' + a + ' + ' + bb + '|' + c + '}. ' + nm + ' types ' + a + ' + ' + bb + ' ÷ ' + c + ' = and gets ' + n(F.round(wrong, 4)) + (Number.isInteger(wrong) ? '' : '…') + '. Explain the mistake and find the correct answer.', a: q + '. The calculator divided only ' + bb + ' by ' + c + '; brackets are needed round ' + a + ' + ' + bb, w: ['The calculator uses BIDMAS: ÷ before +', 'Type ( ' + a + ' + ' + bb + ' ) ÷ ' + c + ' = ' + q] },
        { q: '4 friends share a bill of £' + fd(P, 2) + ' equally. What does the calculator show? How much does each pay?', a: n(P / 400) + ';  £' + fd(Math.round(P / 4), 2) + ' each (to the nearest penny)', w: [fd(P, 2) + ' ÷ 4 = ' + n(P / 400), 'Money has 2 d.p.: round to the nearest penny'] },
      ] };
    },
  });

  topic('6.13.02', {
    title: 'Place value in decimals',
    notes: [
      'After the decimal point come **tenths**, **hundredths** and **thousandths**.',
      'In 2.047: the 0 is 0 tenths, the 4 is 4 hundredths (0.04), the 7 is 7 thousandths (0.007).',
      '**Zap to Zero**: subtract the value of one non-zero digit at a time.',
      '0.1 = {1|10},  0.01 = {1|100},  0.001 = {1|1000}.',
      'To compare decimals, line up the points and compare digits from the **left**.',
    ],
    example: { q: 'Zap 5.308 to zero, one digit at a time. Write down the value you subtract each time.', steps: ['The 5 is in the units column: 5.308 − 5 = 0.308', 'The 3 is in the tenths column: 0.308 − 0.3 = 0.008', 'The 0 in the hundredths has no value, so skip it', 'The 8 is in the thousandths column: 0.008 − 0.008 = 0'], a: 'Subtract 5, then 0.3, then 0.008' },
    tips: ['More decimal places does not mean bigger: 0.5 is bigger than 0.487, because 5 tenths is more than 4 tenths.', 'Writing in end zeros helps you compare: 0.3 = 0.300.'],
    support: (r) => {
      const ds = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4), X = ds[0] * 1000 + ds[1] * 100 + ds[2] * 10 + ds[3];
      const pos = r.int(1, 3), dig = ds[pos], NAME = ['', 'tenths', 'hundredths', 'thousandths'];
      const o = r.int(1, 9), t = r.int(1, 9), h = r.int(1, 9);
      return { calc: false, parts: [
        { q: 'What is the value of the digit ' + dig + ' in ' + fd(X, 3) + '?', a: dig + ' ' + NAME[pos] + ' = ' + dn(dig * 10 ** (3 - pos), 3), w: ['The ' + dig + ' is in the ' + NAME[pos] + ' column'] },
        r.chance(0.5) ? { q: 'Write as a decimal: ' + o + ' units, ' + t + ' tenths and ' + h + ' hundredths.', a: o + '.' + t + h }
          : { q: 'Write as a decimal: ' + o + ' units, ' + t + ' tenths and ' + h + ' thousandths.', a: o + '.' + t + '0' + h, w: ['A zero is needed in the hundredths column'] },
      ] };
    },
    core: (r) => {
      const w = r.int(0, 9), t = r.int(1, 8), A = w * 1000 + t * 100, B = A - r.int(1, 9) * 10, C = A + r.int(1, 9), D = A + r.int(1, 9) * 10;
      const items = r.shuffle([A, B, C, D]), sorted = [A, B, C, D].sort((x, y) => x - y);
      const ds = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4), X = ds[0] * 1000 + ds[1] * 100 + ds[2] * 10 + ds[3];
      return { calc: false, parts: [
        { q: 'Write in order, smallest first:   ' + items.map((v) => dn(v, 3)).join(',   '), a: sorted.map((v) => dn(v, 3)).join(', '), w: ['With end zeros: ' + items.map((v) => fd(v, 3)).join(', ')] },
        { q: 'Fill in the gap:   ' + fd(X, 3) + ' = ' + ds[0] + ' + ' + dn(ds[1] * 100, 3) + ' + ☐ + ' + dn(ds[3], 3), a: dn(ds[2] * 10, 3), w: ['The ' + ds[2] + ' is in the hundredths column: ' + dn(ds[2] * 10, 3)] },
      ] };
    },
    extend: (r) => {
      const w = r.int(1, 9), t = r.int(0, 8), u = r.int(1, 9), V = w * 1000 + t * 100 + 90 + u;
      const P = r.int(2, 9) * 10 + r.int(1, 9), W = r.int(1, 9) * 10 + r.int(1, 9);
      return { calc: false, parts: [
        { q: 'What is 0.01 more than ' + fd(V, 3) + '?', a: dn(V + 10, 3), w: ['Add 1 to the hundredths: 9 + 1 = 10, so exchange into the tenths'] },
        { q: 'What is 0.001 less than ' + dn(W, 1) + '?', a: dn(W * 100 - 1, 3), w: [dn(W, 1) + ' = ' + fd(W * 100, 3), fd(W * 100, 3) + ' − 0.001 = ' + fd(W * 100 - 1, 3)] },
        { q: 'Write a number with 3 decimal places between ' + fd(P, 2) + ' and ' + fd(P + 1, 2) + '.', a: 'Any of ' + fd(P * 10 + 1, 3) + ' to ' + fd(P * 10 + 9, 3) + ', e.g. ' + fd(P * 10 + 5, 3), w: [fd(P, 2) + ' = ' + fd(P * 10, 3) + ' and ' + fd(P + 1, 2) + ' = ' + fd(P * 10 + 10, 3)] },
      ] };
    },
  });

  topic('6.13.03', {
    title: 'Rounding to decimal places',
    notes: [
      'Count the decimal places you need, then look **only at the next digit** (the **decider digit**).',
      '**5 or more**: round up. **4 or less**: leave the digit as it is.',
      'Then remove all the digits after the place you rounded to.',
      '**Keep end zeros** that show the accuracy: 5.97 to 1 d.p. is 6.0, not 6.',
    ],
    example: { q: 'Round 12.4867 to (a) 1 d.p.  (b) 2 d.p.  (c) 3 d.p.', steps: ['(a) Keep 12.4; the next digit is 8, so round up to 12.5', '(b) Keep 12.48; the next digit is 6, so round up to 12.49', '(c) Keep 12.486; the next digit is 7, so round up to 12.487'], a: '(a) 12.5   (b) 12.49   (c) 12.487' },
    tips: ['Look only at the digit straight after: 3.649 to 1 d.p. is 3.6, because the hundredths digit is 4.', 'When a 9 rounds up, it becomes 10: carry 1 to the left (7.96 → 8.0).'],
    support: (r) => {
      const A = nz10(r, 101, 999), B = nz10(r, 1001, 9999), C = nz10(r, 1001, 9999);
      const RA = rdp(A, 2, 1), RB = rdp(B, 3, 2), RC = rdp(C, 3, 1);
      return { calc: false, q: 'Round', parts: [
        { q: fd(A, 2) + ' to 1 decimal place', a: RA.s, w: RA.w },
        { q: fd(B, 3) + ' to 2 decimal places', a: RB.s, w: RB.w },
        { q: fd(C, 3) + ' to 1 decimal place', a: RC.s, w: RC.w },
      ] };
    },
    core: (r) => {
      const A = nz10(r, 10001, 99999), w = r.int(1, 9), B = w * 100 + 90 + r.int(5, 9), C = r.int(1, 9) * 10000 + r.int(0, 4) * 100 + r.int(5, 9) * 10 + r.int(1, 9), D = nz10(r, 10001, 99999);
      const RA = rdp(A, 3, 2), RB = rdp(B, 2, 1), RC = rdp(C, 4, 2), RD = rdp(D, 3, 0);
      return { calc: false, q: 'Round\n(a) ' + fd(A, 3) + ' to 2 d.p.     (b) ' + fd(B, 2) + ' to 1 d.p.     (c) ' + fd(C, 4) + ' to 2 d.p.     (d) ' + fd(D, 3) + ' to the nearest whole number', a: '(a) ' + RA.s + '   (b) ' + RB.s + '   (c) ' + RC.s + '   (d) ' + RD.s, w: ['(a) ' + RA.w[0], '(b) ' + RB.w[0] + ' The 9 becomes 10, so carry 1. Keep the zero.', '(c) ' + RC.w[0], '(d) ' + RD.w[0]] };
    },
    extend: (r) => {
      const V = r.int(101, 999) * 10; // thousandths, a 2 d.p. value
      const w = r.int(2, 9), u = r.int(5, 9), X = w * 100 + 90 + u, nm = r.name();
      const two = fd(V, 3).slice(0, -1);
      return { calc: false, parts: [
        { q: 'A number with 3 decimal places rounds to ' + two + ' (2 d.p.). What is the smallest it could be? What is the largest?', a: 'Smallest ' + fd(V - 5, 3) + ',  largest ' + fd(V + 4, 3), w: [fd(V - 5, 3) + ' rounds up to ' + two, fd(V + 4, 3) + ' rounds down to ' + two + ', but ' + fd(V + 5, 3) + ' would round up'] },
        { q: nm + ' says ' + fd(X, 2) + ' rounded to 1 d.p. is ' + w + '.10. Explain the mistake and give the correct answer.', a: (w + 1) + '.0. The 9 tenths become 10 tenths, which is 1 whole: carry 1 into the ones', w: ['The next digit is ' + u + ', so round the 9 tenths up', '9 tenths + 1 tenth = 10 tenths = 1 one', w + ' + 1 = ' + (w + 1) + ', and keep one decimal place: ' + (w + 1) + '.0'] },
      ] };
    },
  });

  topic('6.13.04', {
    title: 'Estimating with rounded decimals',
    notes: [
      'To **estimate**, round each number to the **nearest whole number** (or 1 d.p.), then do the easy calculation.',
      'Use ≈ to mean "is approximately equal to".',
      'Compare the estimate with the calculator answer. If they are very different, something has gone wrong.',
      'Do not round too much: 0.48 to the nearest whole number is 0, so use 0.5 (1 d.p.).',
    ],
    example: { q: 'Estimate 7.8 × 4.1 ÷ 1.9. Is a calculator answer of 16.83 sensible?', steps: ['Round to the nearest whole number: 8, 4 and 2', '8 × 4 ÷ 2 = 32 ÷ 2 = 16', '16.83 is close to 16'], a: '≈ 16, so 16.83 is sensible' },
    tips: ['Round first, then calculate. Do not work out the exact answer and round it.', 'If both numbers were rounded up, the estimate is **bigger** than the exact answer.'],
    support: (r) => {
      const t = () => r.pick([1, 2, 3, 4, 6, 7, 8, 9]);
      const a = r.int(2, 9), b = r.int(2, 9), A = a * 10 + t() - (r.chance(0.5) ? 0 : 10), B = b * 10 + t() - (r.chance(0.5) ? 0 : 10);
      const ra = Math.round(A / 10), rb = Math.round(B / 10);
      const c = r.int(6, 19), d = r.int(2, 9), e = r.int(1, c - 2), C = c * 100 + r.pick([-1, 1]) * r.int(1, 40), D = d * 100 + r.pick([-1, 1]) * r.int(1, 40), E = e * 100 + r.int(1, 40);
      return { calc: false, q: 'Estimate by rounding each number to the nearest whole number.', parts: [
        { q: dn(A, 1) + ' × ' + dn(B, 1), a: '≈ ' + ra * rb, w: [dn(A, 1) + ' ≈ ' + ra + ',  ' + dn(B, 1) + ' ≈ ' + rb, ra + ' × ' + rb + ' = ' + ra * rb] },
        { q: fd(C, 2) + ' + ' + fd(D, 2) + ' − ' + fd(E, 2), a: '≈ ' + (c + d - e), w: [fd(C, 2) + ' ≈ ' + c + ',  ' + fd(D, 2) + ' ≈ ' + d + ',  ' + fd(E, 2) + ' ≈ ' + e, c + ' + ' + d + ' − ' + e + ' = ' + (c + d - e)] },
      ] };
    },
    core: (r) => {
      const t = () => r.pick([1, 2, 3, 4, 6, 7, 8, 9]);
      const a = r.int(3, 9), b = r.int(2, 9), A = a * 10 + t() - (r.chance(0.5) ? 0 : 10), B = b * 10 + t() - (r.chance(0.5) ? 0 : 10);
      const ra = Math.round(A / 10), rb = Math.round(B / 10), exact = (A * B) / 100;
      const kind = r.pick([0, 1, 2]), shown = [exact, exact * 10, exact / 10][kind];
      const k = r.int(3, 9), p = r.int(2, 9) * 100 + r.pick([-1, 1]) * r.int(1, 45), rp = Math.round(p / 100);
      return { calc: false, parts: [
        { q: 'Estimate ' + dn(A, 1) + ' × ' + dn(B, 1) + '. A calculator gives ' + n(F.round(shown, 4)) + '. Is this sensible?', a: '≈ ' + ra * rb + '. ' + (kind === 0 ? 'Yes, it is close to the estimate' : 'No, it is about ' + (kind === 1 ? '10 times too big' : '10 times too small') + ' (it should be ' + n(F.round(exact, 4)) + ')'), w: [ra + ' × ' + rb + ' = ' + ra * rb, 'Compare ' + n(F.round(shown, 4)) + ' with ' + ra * rb] },
        { q: r.name() + ' buys ' + k + ' books at £' + fd(p, 2) + ' each. Estimate the total cost.', a: '≈ £' + k * rp, w: ['£' + fd(p, 2) + ' ≈ £' + rp, k + ' × ' + rp + ' = ' + k * rp] },
      ] };
    },
    extend: (r) => {
      const a = r.int(2, 9), b = r.int(2, 6), c = r.int(1, 5);
      const p1 = a * 100 - r.int(1, 20), p2 = b * 100 - r.int(1, 30), p3 = c * 100 + r.int(1, 40);
      const est = a + b + c, exact = p1 + p2 + p3, budget = est;
      const s0 = r.int(6, 9), W = 2 * r.int(6, 24), Wd = W * 10 + r.pick([-1, 1]) * r.int(1, 4);
      const nm = r.name();
      return { calc: false, parts: [
        { q: nm + ' has £' + budget + '. ' + nm + ' wants to buy items costing £' + fd(p1, 2) + ', £' + fd(p2, 2) + ' and £' + fd(p3, 2) + '. Estimate the total. Then work out the exact total. Does ' + nm + ' have enough money?', a: '≈ £' + est + '; exact £' + fd(exact, 2) + '. ' + (exact <= budget * 100 ? 'Yes, enough' : 'No, £' + fd(exact - budget * 100, 2) + ' short'), w: ['Estimate: ' + a + ' + ' + b + ' + ' + c + ' = ' + est, 'Exact: ' + fd(p1, 2) + ' + ' + fd(p2, 2) + ' + ' + fd(p3, 2) + ' = ' + fd(exact, 2)] },
        { q: 'Estimate 0.4' + s0 + ' × ' + dn(Wd, 1) + '. Why is rounding 0.4' + s0 + ' to the nearest whole number a bad idea?', a: '≈ ' + W / 2 + '. Rounding to 0 would give 0 × ' + W + ' = 0, which is no use', w: ['0.4' + s0 + ' ≈ 0.5 (1 d.p.),  ' + dn(Wd, 1) + ' ≈ ' + W, '0.5 × ' + W + ' = ' + W / 2] },
      ] };
    },
  });

  topic('6.13.05', {
    title: 'Rounding to significant figures',
    notes: [
      'Count significant figures (s.f.) from the **first non-zero digit**.',
      'Look at the **next digit**: 5 or more, round up.',
      'For big numbers, **fill with zeros** to keep the size: 6,738 to 2 s.f. is 6,700.',
      'Zeros at the front of a decimal never count: the first s.f. of 0.0382 is the 3.',
    ],
    example: { q: 'Round 0.07093 to 1, 2 and 3 significant figures.', steps: ['The zeros before the 7 are leading zeros, so the 1st s.f. is 7', '1 s.f.: the next digit is 0, so it stays 0.07', '2 s.f.: keep 7 and 0; the next digit is 9, so round up: 0.071', '3 s.f.: keep 7, 0, 9; the next digit is 3: 0.0709'], a: '0.07,  0.071,  0.0709' },
    tips: ['Keep big numbers the right size: 72,946 to 2 s.f. is 73,000, not 73.', '0.0382 to 1 s.f. is 0.04, but to 1 d.p. it is 0.0.'],
    support: (r) => {
      const a = nz10(r, 1001, 9999), bb = nz10(r, 101, 999), c = nz10(r, 11, 99);
      const A = rsf(a, 0, 1), B = rsf(bb, 0, 2), C = rsf(c, -3, 1);
      return { calc: false, q: 'Round', parts: [
        { q: big(a) + ' to 1 significant figure', a: A.s, w: A.w },
        { q: bb + ' to 2 significant figures', a: B.s, w: B.w },
        { q: show(c, -3) + ' to 1 significant figure', a: C.s, w: C.w },
      ] };
    },
    core: (r) => {
      const a = nz10(r, 10001, 99999), bb = nz10(r, 101, 999), c = r.int(1, 9) * 1000 + r.int(0, 4) * 10 + r.int(1, 9), f = r.int(1, 8), d = f * 1000 + 900 + r.int(5, 9) * 10 + r.int(1, 9);
      const A = rsf(a, 0, 2), B = rsf(bb, -5, 2), C = rsf(c, -3, 2), D = rsf(d, 0, 2);
      return { calc: false, q: 'Round to the number of significant figures shown.\n(a) ' + big(a) + ' (2 s.f.)     (b) ' + show(bb, -5) + ' (2 s.f.)     (c) ' + show(c, -3) + ' (2 s.f.)     (d) ' + big(d) + ' (2 s.f.)', a: '(a) ' + A.s + '   (b) ' + B.s + '   (c) ' + C.s + '   (d) ' + D.s, w: ['(a) ' + A.w[0] + ' Fill with zeros.', '(b) ' + B.w[0], '(c) ' + C.w[0] + ' Keep the 0: it is the 2nd s.f.', '(d) ' + D.w[0] + ' ' + f + '9 rounds up to ' + (f + 1) + '0, then fill with zeros.'] };
    },
    extend: (r) => {
      const c = nz10(r, 11, 99), C1 = rsf(c, -4, 1), C2 = rdp(c, 4, 1);
      const d = r.int(2, 9), k = r.int(2, 3), unit = 10 ** k;
      return { calc: false, parts: [
        { q: 'Round ' + show(c, -4) + ' to (i) 1 significant figure   (ii) 1 decimal place.', a: '(i) ' + C1.s + '   (ii) ' + C2.s, w: ['(i) ' + C1.w[0], '(ii) The digit after the 1st decimal place is 0: round down, so ' + C2.s] },
        { q: 'A whole number rounds to ' + big(d * unit) + ' to 1 significant figure. What is the smallest it could be? What is the largest?', a: 'Smallest ' + big(d * unit - unit / 2) + ',  largest ' + big(d * unit + unit / 2 - 1), w: [big(d * unit - unit / 2) + ' rounds up to ' + big(d * unit), big(d * unit + unit / 2 - 1) + ' rounds down to ' + big(d * unit) + ', but ' + big(d * unit + unit / 2) + ' would round up to ' + big((d + 1) * unit)] },
      ] };
    },
  });

  topic('6.13.06', {
    title: 'Estimating with significant figures',
    notes: [
      'To estimate, round **every number to 1 significant figure**, then do the easy calculation.',
      'Write the rounded calculation down so your method can be seen.',
      'Use the estimate to **check** a calculator answer: a wrong key press still gives an answer.',
      'Dividing by a decimal less than 1 makes it bigger: 400 ÷ 0.5 = 800. If 1 s.f. changes a number a lot (1.46 to 1), use 2 s.f.',
    ],
    example: { q: 'Estimate 412 × 0.78 ÷ 19.6. Is a calculator answer of 16.4 sensible?', steps: ['Round to 1 s.f.: 412 ≈ 400, 0.78 ≈ 0.8, 19.6 ≈ 20', '400 × 0.8 = 320', '320 ÷ 20 = 16.  16.4 is close to 16'], a: '≈ 16, so 16.4 is sensible' },
    tips: ['Round **before** you calculate. Rounding the exact answer afterwards cannot catch a mistake.', '783 to 1 s.f. is 800, not 8. Keep the size of the number.'],
    support: (r) => {
      const a = r.int(2, 9), b = r.int(2, 9), A = near(r, a, 2), B = near(r, b, 1);
      let c, d, q; do { c = r.int(2, 9); d = r.int(2, 9); q = (c * 100) / d; } while (!Number.isInteger(q) || q < 2);
      const C = near(r, c, 2), D = near(r, d, 0);
      return { calc: false, q: 'Estimate by rounding each number to 1 significant figure.', parts: [
        { q: A.s + ' × ' + B.s, a: '≈ ' + big(a * b * 1000), w: [A.s + ' ≈ ' + a * 100 + ',  ' + B.s + ' ≈ ' + b * 10, a * 100 + ' × ' + b * 10 + ' = ' + big(a * b * 1000)] },
        { q: C.s + ' ÷ ' + D.s, a: '≈ ' + q, w: [C.s + ' ≈ ' + c * 100 + ',  ' + D.s + ' ≈ ' + d, c * 100 + ' ÷ ' + d + ' = ' + q] },
      ] };
    },
    core: (r) => {
      const a = r.int(2, 9), ka = r.int(0, 2), b = r.int(2, 9), kb = r.int(-1, 1);
      const A = near(r, a, ka), B = near(r, b, kb);
      const exM = A.M * B.M, exE = A.e + B.e, kind = r.pick([0, 1, 2]), shE = exE + [0, 1, -1][kind];
      const est = F.round(a * 10 ** ka * b * 10 ** kb, 4);
      return { calc: false, q: 'Estimate ' + A.s + ' × ' + B.s + ' by rounding each number to 1 significant figure. A calculator gives ' + show(exM, shE) + '. Is this sensible?', a: '≈ ' + big(est) + '. ' + (kind === 0 ? 'Yes, it is close to the estimate' : 'No, it is about ' + (kind === 1 ? '10 times too big' : '10 times too small') + ' (it should be ' + show(exM, exE) + ')'), w: ['Round: ' + A.s + ' ≈ ' + v1(a, ka) + ',  ' + B.s + ' ≈ ' + v1(b, kb), v1(a, ka) + ' × ' + v1(b, kb) + ' = ' + big(est), 'Compare ' + show(exM, shE) + ' with ' + big(est)] };
    },
    extend: (r) => {
      let a, ka, b, c, res, tries = 0;
      do { a = r.int(2, 9); ka = r.int(1, 2); b = r.int(2, 9); c = r.pick([2, 3, 4, 5]); res = (a * 10 ** ka * b) / c; tries++; } while ((!Number.isInteger(res) || String(res).replace(/0+$/, '').length > 2) && tries < 500);
      if (tries >= 500) { a = 6; ka = 1; b = 4; c = 3; res = 80; }
      const dir = r.pick([-1, 1]), N = r.int(3, 9), P = r.int(3, 9);
      const items = N * 10 - dir * r.int(1, 4), price = P * 100 - dir * r.int(5, 45);
      return { calc: false, parts: [
        { q: 'Estimate {' + near(r, a, ka).s + ' × ' + near(r, b, 0).s + '|' + near(r, c, 0).s + '}', a: '≈ ' + big(res), w: ['Round: {' + v1(a, ka) + ' × ' + b + '|' + c + '}', v1(a, ka) + ' × ' + b + ' = ' + big(a * 10 ** ka * b) + ',  ÷ ' + c + ' = ' + big(res)] },
        { q: 'A school buys ' + items + ' books at £' + fd(price, 2) + ' each. Estimate the total cost. Is the real cost more or less than your estimate? Explain.', a: '≈ £' + N * 10 * P + '. ' + (dir > 0 ? 'Less: both numbers were rounded up' : 'More: both numbers were rounded down'), w: [items + ' ≈ ' + N * 10 + ',  £' + fd(price, 2) + ' ≈ £' + P, N * 10 + ' × ' + P + ' = ' + N * 10 * P] },
      ] };
    },
  });
})();
