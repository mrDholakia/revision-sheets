/* Year 6 · Unit 6.03 Decimals */
(function () {
  const { topic, fmt: F } = RS;
  const n = F.n;

  /* All decimals are made from whole numbers so the answers are exact.
     fd(v, dp): the whole number v ÷ 10^dp written with exactly dp decimal places (keeps end zeros).
     dn(v, dp): the same value with end zeros removed. */
  const fd = (v, dp) => n(v / 10 ** dp, { dp });
  const dn = (v, dp) => n(v / 10 ** dp);
  /** whole number in [lo, hi] whose last digit is not 0 */
  const nz10 = (r, lo, hi) => { let v; do { v = r.int(lo, hi); } while (v % 10 === 0); return v; };
  /** round the whole number M (meaning M ÷ 10^k) to j decimal places */
  const rnd = (M, k, j) => {
    const res = Math.round(M / 10 ** (k - j)), nx = Math.floor(M / 10 ** (k - j - 1)) % 10;
    return { s: fd(res, j), nx, why: 'The next digit is ' + nx + (nx >= 5 ? ': 5 or more, so round up.' : ': 4 or less, so round down.') };
  };

  topic('6.03.01', {
    title: 'Adding and subtracting decimals (same decimal places)',
    notes: [
      'Write the numbers in columns with the **decimal points lined up**.',
      'Put the decimal point in the answer **straight below** the others.',
      'Add or subtract from the right, just like whole numbers. Carry or exchange when you need to.',
      '**Estimate first** by rounding, then compare: 12.46 + 7.38 is about 12 + 7 = 19.',
    ],
    example: { q: 'Work out 12.46 + 7.38', steps: ['Estimate: 12 + 7 = 19', 'Write the numbers in columns with the decimal points lined up', 'Hundredths: 6 + 8 = 14, write 4, carry 1.  Tenths: 4 + 3 + 1 = 8', 'Units: 2 + 7 = 9.  Tens: 1.  19.84 is close to 19 ✓'], a: '19.84' },
    tips: ['Put the decimal point in the answer first, straight below the other points.', 'Check a subtraction by adding: 14.08 − 6.35 = 7.73, and 7.73 + 6.35 = 14.08 ✓'],
    support: (r) => {
      const A = r.int(111, 599), B = r.int(111, 399), C = nz10(r, 52, 98), D = nz10(r, 11, C - 11);
      return { calc: false, q: 'Work out', parts: [
        { q: fd(A, 2) + ' + ' + fd(B, 2), a: fd(A + B, 2), w: ['Line up the points and add from the right.'] },
        { q: fd(C, 1) + ' − ' + fd(D, 1), a: fd(C - D, 1), w: ['Line up the points and subtract from the right.'] },
      ] };
    },
    core: (r) => {
      const A = r.int(1056, 4899), B = r.int(1056, 4899);
      let C, D; do { C = r.int(3000, 8999); D = r.int(1001, C - 500); } while (C % 10 >= D % 10);
      const nm = r.name(), x = nz10(r, 120, 480), y = nz10(r, 120, 480);
      return { calc: false, parts: [
        { q: 'Work out ' + fd(A, 2) + ' + ' + fd(B, 2), a: fd(A + B, 2), w: ['Line up the decimal points', fd(A, 2) + ' + ' + fd(B, 2) + ' = ' + fd(A + B, 2)] },
        { q: 'Work out ' + fd(C, 2) + ' − ' + fd(D, 2), a: fd(C - D, 2), w: ['Line up the decimal points and exchange where needed', 'Check: ' + fd(C - D, 2) + ' + ' + fd(D, 2) + ' = ' + fd(C, 2)] },
        { q: nm + ' runs ' + fd(x, 2) + ' km on Monday and ' + fd(y, 2) + ' km on Tuesday. How far is that altogether?', a: fd(x + y, 2) + ' km', w: [fd(x, 2) + ' + ' + fd(y, 2) + ' = ' + fd(x + y, 2)] },
      ] };
    },
    extend: (r) => {
      const nm = r.name(), p1 = nz10(r, 250, 899), p2 = nz10(r, 250, 899), note = r.pick([20, 50]) * 100;
      const pay = note;
      const T = nz10(r, 211, 879);
      return { calc: false, parts: [
        { q: nm + ' buys a book for £' + fd(p1, 2) + ' and a game for £' + fd(p2, 2) + '. ' + nm + ' pays with a £' + pay / 100 + ' note. How much change should ' + nm + ' get?', a: '£' + fd(pay - p1 - p2, 2), w: ['Total: ' + fd(p1, 2) + ' + ' + fd(p2, 2) + ' = £' + fd(p1 + p2, 2), 'Change: ' + fd(pay, 2) + ' − ' + fd(p1 + p2, 2) + ' = £' + fd(pay - p1 - p2, 2)] },
        { q: 'Find the missing number:   ' + fd(T, 2) + ' + ☐ = 10.00', a: fd(1000 - T, 2), w: ['10.00 − ' + fd(T, 2) + ' = ' + fd(1000 - T, 2), 'Check: ' + fd(T, 2) + ' + ' + fd(1000 - T, 2) + ' = 10.00 ✓'] },
      ] };
    },
  });

  topic('6.03.02', {
    title: 'Adding and subtracting decimals (different decimal places)',
    notes: [
      '**Estimate first**, then **line up the decimal points**, not the last digits.',
      'Fill any gaps with **zeros** so both numbers have the same number of decimal places: 7 − 2.35 is 7.00 − 2.35.',
      'A whole number has a hidden decimal point at the end: 7 = 7.00.',
      'Then add or subtract in columns as usual.',
    ],
    example: { q: 'Work out 23.6 − 8.75', steps: ['Estimate: 24 − 9 = 15', 'Write 23.6 as 23.60 and line up the decimal points', 'Exchange where needed: 10 − 5 = 5, 15 − 7 = 8, 12 − 8 = 4, 1 − 0 = 1', '14.85 is close to the estimate of 15 ✓'], a: '14.85' },
    tips: ['Line up the points: 4.7 + 12.85 = 17.55, not 13.32.', 'Writing in the zeros stops you losing a column.'],
    support: (r) => {
      const A = nz10(r, 21, 89), B = nz10(r, 1011, 1999), C = nz10(r, 51, 98), D = nz10(r, 101, C * 10 - 120);
      return { calc: false, q: 'Work out', parts: [
        { q: fd(A, 1) + ' + ' + fd(B, 2), a: fd(A * 10 + B, 2), w: ['Write ' + fd(A, 1) + ' as ' + fd(A * 10, 2), fd(A * 10, 2) + ' + ' + fd(B, 2) + ' = ' + fd(A * 10 + B, 2)] },
        { q: fd(C, 1) + ' − ' + fd(D, 2), a: fd(C * 10 - D, 2), w: ['Write ' + fd(C, 1) + ' as ' + fd(C * 10, 2), fd(C * 10, 2) + ' − ' + fd(D, 2) + ' = ' + fd(C * 10 - D, 2)] },
      ] };
    },
    core: (r) => {
      const W = r.int(5, 15), A = nz10(r, 101, W * 100 - 150);
      const B = nz10(r, 1101, 6999), C = nz10(r, 11, 89);
      const E = nz10(r, 51, 99), G = nz10(r, 1001, E * 100 - 1200);
      // two parts, so each has room for the written column method
      const add = { q: fd(B, 3) + ' + ' + fd(C, 1), a: fd(B + C * 100, 3), w: ['Write ' + fd(C, 1) + ' as ' + fd(C * 100, 3), fd(B, 3) + ' + ' + fd(C * 100, 3) + ' = ' + fd(B + C * 100, 3)] };
      const sub = { q: fd(E, 1) + ' − ' + fd(G, 3), a: fd(E * 100 - G, 3), w: ['Write ' + fd(E, 1) + ' as ' + fd(E * 100, 3), fd(E * 100, 3) + ' − ' + fd(G, 3) + ' = ' + fd(E * 100 - G, 3)] };
      return { calc: false, q: 'Work out. Use the written column method.', parts: [
        { q: W + ' − ' + fd(A, 2), a: fd(W * 100 - A, 2), w: ['Write ' + W + ' as ' + W + '.00', W + '.00 − ' + fd(A, 2) + ' = ' + fd(W * 100 - A, 2)] },
        r.chance(0.5) ? add : sub,
      ] };
    },
    extend: (r) => {
      const L = r.int(10, 20), c1 = nz10(r, 21, 49), c2 = nz10(r, 201, 499), left = L * 100 - c1 * 10 - c2;
      const nm = r.name(), A = nz10(r, 21, 89), B = nz10(r, 1011, 1999), wrong = A + B;
      return { calc: false, parts: [
        { q: 'A rope is ' + L + ' m long. ' + nm + ' cuts off ' + fd(c1, 1) + ' m and then ' + fd(c2, 2) + ' m. How much rope is left?', a: fd(left, 2) + ' m', w: [L + '.00 − ' + fd(c1 * 10, 2) + ' = ' + fd(L * 100 - c1 * 10, 2), fd(L * 100 - c1 * 10, 2) + ' − ' + fd(c2, 2) + ' = ' + fd(left, 2)] },
        { q: r.name() + ' says ' + fd(A, 1) + ' + ' + fd(B, 2) + ' = ' + fd(wrong, 2) + '. Explain the mistake and find the correct answer.', a: fd(A * 10 + B, 2) + '. The last digits were lined up instead of the decimal points', w: [fd(A, 1) + ' was added as if it were ' + fd(A, 2), 'Write ' + fd(A, 1) + ' as ' + fd(A * 10, 2) + ': ' + fd(A * 10, 2) + ' + ' + fd(B, 2) + ' = ' + fd(A * 10 + B, 2)] },
      ] };
    },
  });

  topic('6.03.03', {
    title: 'Multiplying decimals by decimals',
    notes: [
      '**Estimate** first.',
      'Ignore the decimal points and **multiply as whole numbers** (use the **lattice method** for bigger numbers).',
      'd.p. in answer = d.p. in first number + d.p. in second number.',
      'Count **before** tidying: 0.5 × 0.6: 5 × 6 = 30, 2 d.p. → 0.30 = 0.3.',
    ],
    example: { q: 'Work out 3.4 × 2.6', steps: ['Estimate: 3 × 3 = 9', 'Lattice method for 34 × 26: add along the diagonals to get 884', 'Decimal places in the question: 1 + 1 = 2, so 2 d.p.: 8.84', '8.84 is close to the estimate of 9 ✓'], a: '8.84' },
    tips: ['Count the decimal places in **both** numbers: 0.07 × 0.3 has 2 + 1 = 3 d.p., so it is 0.021, not 0.21.', '0.6 × 0.7: 6 × 7 = 42 and there are 2 d.p., so 0.42, not 4.2.'],
    support: (r) => {
      const a = r.int(2, 9), k = r.int(3, 9), p = r.int(2, 9), q = r.int(2, 9);
      return { calc: false, q: 'Work out', parts: [
        { q: '0.' + a + ' × ' + k, a: dn(a * k, 1), w: [a + ' × ' + k + ' = ' + a * k + ',  1 d.p. in the question → ' + fd(a * k, 1)] },
        { q: '0.' + p + ' × 0.' + q, a: dn(p * q, 2), w: [p + ' × ' + q + ' = ' + p * q + ',  2 d.p. in the question → ' + fd(p * q, 2)] },
      ] };
    },
    core: (r) => {
      const A = nz10(r, 12, 89), c = r.int(2, 9), B = nz10(r, 12, 49), D = nz10(r, 12, 39);
      const t = (v) => (fd(v, 2) === dn(v, 2) ? fd(v, 2) : fd(v, 2) + ' = ' + dn(v, 2));
      return { calc: false, q: 'Work out', parts: [
        { q: fd(A, 1) + ' × 0.' + c, a: dn(A * c, 2), w: [A + ' × ' + c + ' = ' + A * c, '2 d.p. in the question → ' + t(A * c)] },
        { q: fd(B, 1) + ' × ' + fd(D, 1), a: dn(B * D, 2), w: [B + ' × ' + D + ' = ' + B * D, '2 d.p. in the question → ' + t(B * D)] },
      ] };
    },
    extend: (r) => {
      const L = nz10(r, 21, 69), W = nz10(r, 12, 39), P = r.int(11, 49), w = nz10(r, 12, 39);
      const t = (v) => (fd(v, 2) === dn(v, 2) ? fd(v, 2) : fd(v, 2) + ' = ' + dn(v, 2));
      const z = r.int(2, 9), y = r.int(2, 9);
      // two parts, so the second has room for the lattice method
      const rect = { q: 'A rectangle is ' + fd(L, 1) + ' m long and ' + fd(W, 1) + ' m wide. Work out its area.', a: dn(L * W, 2) + ' m^2', w: ['Area = length × width = ' + fd(L, 1) + ' × ' + fd(W, 1), L + ' × ' + W + ' = ' + L * W + ',  2 d.p. → ' + t(L * W)] };
      const nm = r.name();
      const apples = { q: 'Apples cost £' + fd(P * 10, 2) + ' per kg. ' + nm + ' buys ' + fd(w, 1) + ' kg. How much does that cost?', a: '£' + fd(P * w, 2), w: [fd(P, 1) + ' × ' + fd(w, 1) + ':  ' + P + ' × ' + w + ' = ' + P * w, '2 d.p. → £' + fd(P * w, 2)] };
      return { calc: false, parts: [
        { q: 'Work out 0.0' + z + ' × 0.' + y, a: dn(z * y, 3), w: [z + ' × ' + y + ' = ' + z * y + ',  2 + 1 = 3 d.p. in the question → ' + fd(z * y, 3)] },
        r.chance(0.5) ? rect : apples,
      ] };
    },
  });

  topic('6.03.04', {
    title: 'Dividing decimals by a whole number',
    notes: [
      'Estimate first. Use **short division** (or long division for a 2-digit divisor). Put the decimal point in the answer **straight above** the point in the question.',
      'Carry remainders to the next digit, just like whole numbers.',
      'If there is still a remainder, **add zeros** after the last digit and keep going.',
      'Check by multiplying: answer × divisor = the number you divided.',
    ],
    example: { q: 'Work out 31.5 ÷ 4', steps: ['Estimate: 32 ÷ 4 = 8', '4 into 31 = 7 r 3; put the point above the point; 4 into 35 = 8 r 3', 'Add zeros: 4 into 30 = 7 r 2, then 4 into 20 = 5', 'Check: 7.875 × 4 = 31.5 ✓'], a: '7.875' },
    tips: ['Never leave a remainder in a decimal answer: 5.1 ÷ 4 is 1.275, not 1.2 r 3.', 'Write extra zeros on the end: 9.3 = 9.30 = 9.300. That does not change its value.'],
    support: (r) => {
      let q1, d1, t1 = 0; do { q1 = nz10(r, 11, 49); d1 = r.int(2, 5); } while ((q1 * d1) % 10 === 0 && ++t1 < 200);
      const q2 = nz10(r, 101, 399), d2 = r.int(2, 4);
      return { calc: false, q: 'Work out', parts: [
        { q: dn(q1 * d1, 1) + ' ÷ ' + d1, a: dn(q1, 1), w: ['Short division with the point lined up', 'Check: ' + dn(q1, 1) + ' × ' + d1 + ' = ' + dn(q1 * d1, 1)] },
        { q: fd(q2 * d2, 2) + ' ÷ ' + d2, a: dn(q2, 2), w: ['Short division with the point lined up', 'Check: ' + dn(q2, 2) + ' × ' + d2 + ' = ' + fd(q2 * d2, 2)] },
      ] };
    },
    core: (r) => {
      const d = r.pick([4, 8]);
      let X; do { X = r.int(50, 399); } while (X % d === 0 || (X * 100) % d !== 0 || X % 10 === 0);
      const ans = X / 10 / d, k = r.int(3, 7), each = r.int(150, 1999);
      return { calc: false, parts: [
        { q: 'Work out ' + fd(X, 1) + ' ÷ ' + d, a: n(ans), w: ['Write ' + fd(X, 1) + ' as ' + fd(X * 100, 3) + ' so you can keep dividing', fd(X * 100, 3) + ' ÷ ' + d + ' = ' + n(ans)] },
        { q: k + ' friends share a bill of £' + fd(each * k, 2) + ' equally. How much does each pay?', a: '£' + fd(each, 2), w: [fd(each * k, 2) + ' ÷ ' + k + ' = ' + fd(each, 2), 'Check: ' + fd(each, 2) + ' × ' + k + ' = ' + fd(each * k, 2)] },
      ] };
    },
    extend: (r) => {
      let L; do { L = r.int(12, 49); } while (L % 2 !== 0 || L % 8 === 0);
      const piece = L * 10 / 8; // cm
      const d = r.int(3, 9), q = nz10(r, 22, 98), nm = r.name();
      let claim; do { claim = q + r.pick([-1, 0, 1]); } while (claim % 10 === 0);
      const right = claim === q;
      let D, qq, t2 = 0; do { D = r.int(11, 15); qq = nz10(r, 21, 69); } while ((qq * D) % 10 === 0 && ++t2 < 200);
      // long division needs a whole question's space; otherwise two shorter parts
      if (r.chance(0.5)) return { calc: false, q: 'Use long division to work out ' + dn(qq * D, 1) + ' ÷ ' + D + '. Then check your answer by multiplying.', a: dn(qq, 1), w: ['Estimate: ' + Math.round(qq / 10) * D + ' ÷ ' + D + ' = ' + Math.round(qq / 10), 'Long division with the point lined up: ' + dn(qq * D, 1) + ' ÷ ' + D + ' = ' + dn(qq, 1), 'Check: ' + dn(qq, 1) + ' × ' + D + ' = ' + dn(qq * D, 1)] };
      return { calc: false, parts: [
        { q: 'A plank ' + fd(L, 1) + ' m long is cut into 8 equal pieces. How long is each piece? Give your answer in metres and in centimetres.', a: n(piece / 100) + ' m = ' + n(piece) + ' cm', w: [fd(L, 1) + ' ÷ 8: write ' + fd(L, 1) + ' as ' + fd(L * 100, 3), fd(L * 100, 3) + ' ÷ 8 = ' + n(piece / 100) + ' m', n(piece / 100) + ' × 100 = ' + n(piece) + ' cm'] },
        { q: nm + ' says ' + dn(q * d, 1) + ' ÷ ' + d + ' = ' + fd(claim, 1) + '. Use multiplication to check. Is ' + nm + ' right?', a: right ? 'Yes: ' + fd(claim, 1) + ' × ' + d + ' = ' + dn(q * d, 1) : 'No: ' + fd(claim, 1) + ' × ' + d + ' = ' + dn(claim * d, 1) + '. The answer is ' + fd(q, 1), w: [fd(claim, 1) + ' × ' + d + ' = ' + dn(claim * d, 1), right ? 'This matches, so the division is right.' : dn(q * d, 1) + ' ÷ ' + d + ' = ' + fd(q, 1)] },
      ] };
    },
  });

  topic('6.03.05', {
    title: 'Rounding answers to a degree of accuracy',
    notes: [
      'Find the digit you are rounding to, then look **only at the next digit**: 5 or more rounds up, 4 or less stays the same.',
      'Decimal places are counted after the point. **Significant figures** are counted from the first non-zero digit.',
      'Money is rounded to the **nearest penny**: 2 decimal places.',
      'In real life, think about the question: you **round up** for coaches or boxes needed, and **round down** for full boxes or how many you can afford.',
    ],
    example: { q: '115 pupils go on a trip. Each coach has 52 seats. How many coaches are needed?', steps: ['115 ÷ 52 = 2.21…, which would normally round to 2', 'But 2 coaches seat only 2 × 52 = 104, leaving 11 pupils behind', 'So round **up**: a 3rd coach is needed'], a: '3 coaches' },
    tips: ['Decimal places and significant figures are different: 0.507 to 1 d.p. is 0.5, but to 2 s.f. it is 0.51.', '2.2 coaches is not a sensible answer. Always answer in context.', 'Smallest that rounds to 6.5 (1 d.p.) is 6.45; largest with 2 d.p. is 6.54 (6.55 rounds up).'],
    support: (r) => {
      const A = nz10(r, 101, 999), B = nz10(r, 1001, 9999);
      const C3 = nz10(r, 1001, 9899), RA = rnd(A, 2, 1), RB = rnd(B, 3, 2), RC = rnd(C3, 3, 1);
      return { calc: false, q: 'Round', parts: [
        { q: fd(A, 2) + ' to 1 decimal place', a: RA.s, w: [RA.why] },
        { q: fd(B, 3) + ' to 2 decimal places', a: RB.s, w: [RB.why] },
        { q: fd(C3, 3) + ' to 2 significant figures', a: RC.s, w: ['The 1st s.f. is the ' + String(C3)[0] + ', so keep ' + String(C3)[0] + ' and the next digit ' + String(C3)[1] + '.', RC.why] },
      ] };
    },
    core: (r) => {
      let T; do { T = r.int(10, 50); } while (T % 3 === 0);
      const third = n(Math.floor((T * 1000) / 3) / 1000, { dp: 3 }) + '…', each = Math.round((T * 100) / 3);
      const S = r.pick([30, 40, 50]); let P; do { P = r.int(110, 380); } while (P % S === 0);
      const nm = r.name();
      return { calc: false, parts: [
        { q: nm + ' shares £' + T + ' equally between 3 people. How much does each get, to the nearest penny?', a: '£' + fd(each, 2), w: [T + ' ÷ 3 = ' + third, 'Nearest penny is 2 d.p.: the next digit is ' + third.charAt(third.length - 2) + ', so £' + fd(each, 2)] },
        { q: P + ' people go to a concert by coach. Each coach holds ' + S + ' people. How many coaches are needed?', a: Math.ceil(P / S) + ' coaches', w: [P + ' ÷ ' + S + ' = ' + Math.floor(P / S) + ' remainder ' + (P % S), 'The ' + (P % S) + ' people left still need a coach, so round **up**'] },
      ] };
    },
    extend: (r) => {
      const box = r.pick([6, 12]); let E; do { E = r.int(80, 250); } while (E % box === 0);
      const V = r.int(21, 98) * 10; // hundredths, a 1 d.p. value
      return { calc: false, parts: [
        { q: 'A farm has ' + E + ' eggs. They are packed into boxes of ' + box + '. How many boxes can be filled? How many eggs are left over?', a: Math.floor(E / box) + ' full boxes, ' + (E % box) + ' eggs left', w: [E + ' ÷ ' + box + ' = ' + Math.floor(E / box) + ' remainder ' + (E % box), 'Only full boxes count, so round **down**'] },
        { q: 'A number with 2 decimal places rounds to ' + fd(V, 2).slice(0, -1) + ' (1 d.p.).\nWhat is the smallest it could be? What is the largest?', a: 'Smallest ' + fd(V - 5, 2) + ',  largest ' + fd(V + 4, 2), w: [fd(V - 5, 2) + ' rounds up to ' + fd(V, 2).slice(0, -1), fd(V + 4, 2) + ' rounds down to ' + fd(V, 2).slice(0, -1) + ' (but ' + fd(V + 5, 2) + ' would round up)'] },
      ] };
    },
  });

  topic('6.03.06', {
    title: 'Fractions as divisions and decimals',
    notes: [
      'A fraction is a division: {3|8} means 3 ÷ 8.',
      'If the denominator goes into 10, 100 or 1000, use an **equivalent fraction**: {7|20} = {35|100} = 0.35.',
      'Otherwise **divide the numerator by the denominator** with short division, adding zeros.',
      'Some decimals go on for ever: {1|3} = 0.333… This is a **recurring decimal**.',
    ],
    example: { q: 'Write {5|8} as a decimal.', steps: ['8 goes into 1000: 8 × 125 = 1000', '× 125 top and bottom: {5|8} = {625|1000}', 'Or divide: 5.000 ÷ 8: 50 ÷ 8 = 6 r 2, 20 ÷ 8 = 2 r 4, 40 ÷ 8 = 5'], a: '0.625' },
    tips: ['Divide the **top by the bottom**: {3|8} is 3 ÷ 8, not 8 ÷ 3.', 'Learn the key ones: {1|4} = 0.25, {3|4} = 0.75, {1|5} = 0.2, {1|8} = 0.125.'],
    support: (r) => {
      const list = [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [3, 10], [7, 10], [9, 10], [17, 100], [9, 100]];
      const pk = r.shuffle(list).slice(0, 3);
      const L = ['(a) ', '(b) ', '(c) '], LB = L.map((x) => '**' + x.trim() + '** ');
      return { calc: false, q: 'Write each fraction as a decimal.\n' + pk.map(([a, d], i) => LB[i] + '{' + a + '|' + d + '}').join('          '), a: pk.map(([a, d], i) => L[i] + n(a / d)).join('   '), w: pk.map(([a, d], i) => L[i] + a + ' ÷ ' + d + ' = ' + n(a / d)) };
    },
    core: (r) => {
      const k = r.pick([1, 3, 5, 7]), m = r.pick([3, 7, 8, 9, 11, 12]), j = r.pick([5, 7, 9, 11, 13, 15]);
      return { calc: false, q: 'Write each fraction as a decimal.\n**(a)** {' + k + '|8}          **(b)** {' + m + '|25}          **(c)** {' + j + '|4}', a: '(a) ' + n(k / 8) + '   (b) ' + n(m / 25) + '   (c) ' + n(j / 4), w: [
        '(a) × 125 top and bottom: {' + k * 125 + '|1000} = ' + n(k / 8),
        '(b) × 4 top and bottom: {' + m * 4 + '|100} = ' + n(m / 25),
        '(c) ' + j + ' ÷ 4 = ' + Math.floor(j / 4) + ' r ' + (j % 4) + ', and {' + (j % 4) + '|4} = ' + n((j % 4) / 4) + ', so ' + n(j / 4),
      ] };
    },
    extend: (r) => {
      const k = r.pick([1, 3, 5, 7]), m = r.int(1, 4), j = r.pick([1, 3]);
      const vals = [k / 8, m / 5, j / 4];
      let dd; do { dd = r.int(11, 94); } while (vals.some((v) => Math.abs(v * 100 - dd) < 2));
      const items = [['{' + k + '|8}', k / 8], ['{' + m + '|5}', m / 5], ['{' + j + '|4}', j / 4], [fd(dd, 2), dd / 100]];
      const shown = r.shuffle(items), sorted = items.slice().sort((x, y) => x[1] - y[1]);
      const q9 = r.pick([1, 2, 4, 5, 7, 8]);
      return { calc: false, parts: [
        { q: 'Write these in order, smallest first:\n' + shown.map((x) => x[0]).join(',     '), a: sorted.map((x) => x[0]).join(',  '), w: ['As decimals: ' + items.map((x) => x[0] + ' = ' + n(x[1])).join(',  ')] },
        { q: 'Use division to write {' + q9 + '|9} as a decimal. What do you notice?', a: '0.' + String(q9).repeat(3) + '…  The ' + q9 + ' repeats for ever (a recurring decimal)', w: [q9 + '.000 ÷ 9: each step is ' + q9 * 10 + ' ÷ 9 = ' + q9 + ' r ' + q9, 'The same remainder keeps coming back'] },
      ] };
    },
  });
})();
