/* Year 5 · Unit 5.02 Four Operations */
(function () {
  const { topic, fmt: F } = RS;
  const M = F.MINUS;

  /* ---------- helpers ---------- */
  /** whole number with commas, as the school writes them: 60,030 */
  const c = (v) => (v < 0 ? M : '') + String(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const money = (v) => '£' + (Number.isInteger(v) ? c(v) : c(Math.floor(v)) + '.' + String(Math.round((v - Math.floor(v)) * 100)).padStart(2, '0'));
  const r10 = (v) => Math.round(v / 10) * 10, r100 = (v) => Math.round(v / 100) * 100, r1000 = (v) => Math.round(v / 1000) * 1000;
  /** round to the first digit, as the school does for estimates */
  const r1 = (v) => { const p = 10 ** (String(v).length - 1); return Math.round(v / p) * p; };
  const gcd = F.gcd, lcm = F.lcm;
  const factors = (n) => { const out = []; for (let i = 1; i <= n; i++) if (n % i === 0) out.push(i); return out; };
  const pairs = (n) => { const out = []; for (let i = 1; i * i <= n; i++) if (n % i === 0) out.push(i + ' × ' + n / i); return out; };
  /** bus stop working lines for N ÷ d */
  const busStop = (N, d) => {
    const ds = String(N).split('').map(Number), w = [];
    let rem = 0;
    ds.forEach((dg, i) => {
      const cur = rem * 10 + dg, q = Math.floor(cur / d); rem = cur % d;
      const last = i === ds.length - 1;
      w.push(cur + ' ÷ ' + d + ' = ' + q + (rem ? (last ? ' r ' + rem : ' r ' + rem + ', carry ' + rem) : ''));
    });
    return w;
  };
  const divAns = (N, d) => c(Math.floor(N / d)) + (N % d ? ' r ' + (N % d) : '');
  const hm = (mins) => { const h = Math.floor(mins / 60), m = mins % 60; return (h > 12 ? h - 12 : h) + ':' + String(m).padStart(2, '0') + (h >= 12 ? ' pm' : ' am'); };

  /** lattice grid for top × side (digits strings); draws at (x0, y0) with cell size s */
  const lattice = (d, top, side, x0, y0, s) => {
    const T = String(top).split('').map(Number), S = String(side).split('').map(Number), nc = T.length, nr = S.length;
    for (let i = 0; i <= nc; i++) d.line(x0 + i * s, y0, x0 + i * s, y0 + nr * s);
    for (let j = 0; j <= nr; j++) d.line(x0, y0 + j * s, x0 + nc * s, y0 + j * s);
    const band = new Array(nc + nr).fill(0);
    T.forEach((a, i) => d.text(String(a), x0 + i * s + s / 2, y0 - 2.5, { bold: true }));
    S.forEach((b, j) => d.text(String(b), x0 + nc * s + 3, y0 + j * s + s / 2, { bold: true }));
    for (let j = 0; j < nr; j++) for (let i = 0; i < nc; i++) {
      const x = x0 + i * s, y = y0 + j * s, p = T[i] * S[j];
      d.line(x + s, y, x, y + s, { w: 0.2 });
      d.text(String(Math.floor(p / 10)), x + s * 0.3, y + s * 0.32, { size: 7.5 });
      d.text(String(p % 10), x + s * 0.7, y + s * 0.7, { size: 7.5 });
      const k = (nc - 1 - i) + (nr - 1 - j); // band number from bottom right
      band[k] += p % 10; band[k + 1] += Math.floor(p / 10);
    }
    let carry = 0; const dig = band.map((v) => { v += carry; carry = Math.floor(v / 10); return v % 10; });
    dig.forEach((v, k) => {
      if (k < nc) d.text(String(v), x0 + (nc - 1 - k) * s + s * 0.3, y0 + nr * s + 2.8, { size: 8.5, bold: true });
      else d.text(String(v), x0 - 2.5, y0 + (nr - 1 - (k - nc)) * s + s * 0.7, { size: 8.5, bold: true });
    });
  };

  topic('5.02.01', {
    title: 'Column addition and subtraction',
    notes: [
      'Line up the digits: units under units, tens under tens, and so on.',
      'Always start with the **units** column on the right.',
      'Adding: if a column makes 10 or more, **carry** 1 into the next column.',
      'Subtracting: if the top digit is too small, **exchange** 1 from the column to the left.',
      'Check with the inverse: answer + number taken away = starting number.',
    ],
    example: { q: 'Work out 60,030 − 27,468.', steps: ['Units: 0 − 8 cannot be done. Exchange a ten: 10 − 8 = 2', 'Tens: 2 − 6 cannot be done. Exchange from the 6: the columns become 5, 9, 9 and 12', '12 − 6 = 6,  9 − 4 = 5,  9 − 7 = 2,  5 − 2 = 3', 'Check: 32,562 + 27,468 = 60,030'], a: '32,562' },
    tips: ['If the numbers have different numbers of digits, line them up from the **right**.', 'Keep your columns neat. Most mistakes come from digits in the wrong column.'],
    support: (r) => {
      const a = r.int(1200, 6999), b = r.int(1200, 2999);
      let x, y; do { x = r.int(4000, 9999); y = r.int(1000, x - 500); } while (x % 10 >= y % 10);
      return { calc: false, parts: [
        { q: 'Work out ' + c(a) + ' + ' + c(b), a: c(a + b), w: ['Add from the units, carrying when a column makes 10 or more.'] },
        { q: 'Work out ' + c(x) + ' − ' + c(y), a: c(x - y), w: ['Units: ' + (x % 10) + ' − ' + (y % 10) + ' cannot be done, so exchange a ten.', 'Check: ' + c(x - y) + ' + ' + c(y) + ' = ' + c(x)] },
      ] };
    },
    core: (r) => {
      const a = r.int(15000, 59999), b = r.int(15000, 39999);
      const x = r.int(4, 9) * 10000 + r.int(1, 9) * 10;
      // the units and tens both need an exchange, so the 0s in the hundreds and thousands really do become 9s
      let y; do { y = r.int(11000, x - 5000) + r.int(1, 9); } while (y % 10 === 0 || Math.floor(y / 10) % 10 < (x / 10) % 10);
      return { calc: false, parts: [
        { q: 'Work out ' + c(a) + ' + ' + c(b), a: c(a + b), w: ['Add from the units, carrying into the next column.', 'Check: ' + c(a + b) + ' − ' + c(b) + ' = ' + c(a)] },
        { q: 'Work out ' + c(x) + ' − ' + c(y), a: c(x - y), w: ['Exchange across the zeros: the 0s in the thousands and hundreds become 9s.', 'Check: ' + c(x - y) + ' + ' + c(y) + ' = ' + c(x)] },
      ] };
    },
    extend: (r) => {
      const X = r.int(21000, 48999), Y = r.int(21000, 49999), Z = r.int(12345, 87654);
      return { calc: false, parts: [
        { q: 'A 5-digit number minus ' + c(X) + ' equals ' + c(Y) + '. What is the number?', a: c(X + Y), w: ['Use the inverse: ' + c(Y) + ' + ' + c(X) + ' = ' + c(X + Y)] },
        { q: 'What must be added to ' + c(Z) + ' to make 100,000?', a: c(100000 - Z), w: ['100,000 − ' + c(Z) + ' = ' + c(100000 - Z), 'Check: ' + c(Z) + ' + ' + c(100000 - Z) + ' = 100,000'] },
      ] };
    },
  });

  topic('5.02.02', {
    title: 'Adding and subtracting in your head',
    notes: [
      '**Partition**: split a number into parts and add or take away one part at a time.',
      '12,462 − 2,300 = 12,462 − 2,000 − 300',
      '**Compensation**: use a nearby round number, then adjust.',
      'To add 2,998: add 3,000, then take away 2.',
    ],
    example: { q: 'Work out 6,754 + 2,990 in your head.', steps: ['2,990 is 10 less than 3,000', '6,754 + 3,000 = 9,754', 'You added 10 too many: 9,754 − 10 = 9,744'], a: '9,744' },
    tips: ['With compensation, think: did I add too much or take away too much? Then adjust the right way.', 'Jot down each step if it helps.'],
    support: (r) => {
      const a = r.int(10, 39) * 1000 + r.int(100, 999), t = r.int(1, 8) * 1000 + r.int(1, 9) * 100;
      const b = r.int(15, 60) * 100 + r.pick([0, 500]), u = r.int(3, 8) * 1000 + r.int(1, 9) * 100;
      return { calc: false, parts: [
        { q: 'Work out ' + c(a) + ' − ' + c(t), a: c(a - t), w: [c(a) + ' − ' + c(Math.floor(t / 1000) * 1000) + ' = ' + c(a - Math.floor(t / 1000) * 1000) + ', then − ' + (t % 1000) + ' = ' + c(a - t)] },
        { q: 'Work out ' + c(b) + ' + ' + c(u), a: c(b + u), w: [c(b) + ' + ' + c(Math.floor(u / 1000) * 1000) + ' = ' + c(b + Math.floor(u / 1000) * 1000) + ', then + ' + (u % 1000) + ' = ' + c(b + u)] },
      ] };
    },
    core: (r) => {
      const a = r.int(2000, 9999), k = r.int(2, 7), d = r.pick([1, 2, 3, 10]), add = k * 1000 - d;
      const m = r.int(4, 9) * 10000, j = r.int(11, 29), e = r.pick([1, 2, 3, 4]), sub = j * 1000 - e;
      return { calc: false, parts: [
        { q: 'Work out ' + c(a) + ' + ' + c(add), a: c(a + add), w: [c(a) + ' + ' + c(k * 1000) + ' = ' + c(a + k * 1000), 'Added ' + d + ' too many: ' + c(a + k * 1000) + ' − ' + d + ' = ' + c(a + add)] },
        { q: 'Work out ' + c(m) + ' − ' + c(sub), a: c(m - sub), w: [c(m) + ' − ' + c(j * 1000) + ' = ' + c(m - j * 1000), 'Took away ' + e + ' too many: ' + c(m - j * 1000) + ' + ' + e + ' = ' + c(m - sub)] },
      ] };
    },
    extend: (r) => {
      const a = r.int(20, 80) * 1000 + r.int(100, 999), b = r.int(4, 9) * 1000 - 2, cc = r.int(2, 5) * 1000 - 1;
      const res = a + b - cc;
      const X = r.int(15000, 60000), k = r.int(2, 6), e = r.pick([3, 5, 7]), y = k * 1000 - e;
      return { calc: false, parts: [
        { q: 'Work out ' + c(a) + ' + ' + c(b) + ' − ' + c(cc) + ' in your head.', a: c(res), w: [c(a) + ' + ' + c(b + 2) + ' − 2 = ' + c(a + b), c(a + b) + ' − ' + c(cc + 1) + ' + 1 = ' + c(res)] },
        { q: 'Find the missing number:   ☐ + ' + c(y) + ' = ' + c(X), a: c(X - y), w: ['☐ = ' + c(X) + ' − ' + c(y), c(X) + ' − ' + c(k * 1000) + ' = ' + c(X - k * 1000) + ', then + ' + e + ' = ' + c(X - y)] },
      ] };
    },
  });

  topic('5.02.03', {
    title: 'Estimating to check answers',
    notes: [
      '**Estimate** before you calculate: round each number, often to its first digit.',
      '≈ means "is approximately equal to": 43 × 52 ≈ 40 × 50 = 2,000.',
      'If your answer is far from your estimate, check your working.',
      'Think about accuracy: a crowd can be rounded, but money in a shop must be exact.',
    ],
    example: { q: 'Without working it out exactly, is 289 × 41 closest to 10,000, 12,000 or 14,000?', steps: ['Round: 289 ≈ 300 and 41 ≈ 40', '300 × 40 = 12,000', 'Check: the exact answer 11,849 is close to 12,000'], a: '12,000' },
    tips: ['Make your estimate **before** you calculate, so it is a real check.', 'When you add or multiply, rounding both numbers up makes your estimate bigger than the real answer.'],
    support: (r) => {
      const a = r.int(1100, 8900), b = r.int(1100, 8900), p = r.int(21, 89), q = r.int(21, 89);
      return { calc: false, parts: [
        { q: 'Estimate ' + c(a) + ' + ' + c(b) + ' by rounding each number to the nearest 1000.', a: '≈ ' + c(r1000(a) + r1000(b)), w: [c(a) + ' ≈ ' + c(r1000(a)) + ',  ' + c(b) + ' ≈ ' + c(r1000(b)), c(r1000(a)) + ' + ' + c(r1000(b)) + ' = ' + c(r1000(a) + r1000(b))] },
        { q: 'Estimate ' + p + ' × ' + q + ' by rounding each number to the nearest 10.', a: '≈ ' + c(r10(p) * r10(q)), w: [r10(p) + ' × ' + r10(q) + ' = ' + c(r10(p) * r10(q))] },
      ] };
    },
    core: (r) => {
      let a, b, est, step, ex;
      do { a = r.int(2, 9) * 100 + r.int(-12, 12); b = r.int(2, 9) * 10 + r.nz(-2, 2); est = r100(a) * r10(b); step = est >= 20000 ? 5000 : 2000; ex = a * b; } while (Math.abs(ex - est) >= step / 2 || est - step <= 0);
      const p = r.not(31, 79, [40, 50, 60, 70]), q = r.not(31, 79, [40, 50, 60, 70]), wrong = p * q * 10, nm = r.name();
      return { calc: false, parts: [
        { q: 'Without working it out exactly, is ' + a + ' × ' + b + ' closest to ' + c(est - step) + ', ' + c(est) + ' or ' + c(est + step) + '?', a: c(est), w: [a + ' ≈ ' + r100(a) + ' and ' + b + ' ≈ ' + r10(b), r100(a) + ' × ' + r10(b) + ' = ' + c(est)] },
        { q: nm + ' says ' + p + ' × ' + q + ' = ' + c(wrong) + '. Use an estimate to show this is wrong.', a: 'Estimate ' + c(r10(p) * r10(q)) + ', so ' + c(wrong) + ' is about 10 times too big (it is ' + c(p * q) + ').', w: [r10(p) + ' × ' + r10(q) + ' = ' + c(r10(p) * r10(q))] },
      ] };
    },
    extend: (r) => {
      const k = r.int(2, 4), p = r.int(3, 9), up = r.chance(0.5);
      const n = up ? 10 * k - 1 : 10 * k + 1, price = up ? p - 0.05 : p + 0.1;
      const est = 10 * k * p, budget = up ? est : est - 10, exact = Math.round(n * price * 100) / 100;
      const item = r.pick(['packs of paper', 'boxes of pens', 'tubs of glue', 'sets of dice']);
      return { calc: false, q: 'A teacher buys ' + n + ' ' + item + ' at ' + money(price) + ' each. She has ' + money(budget) + '.', parts: [
        { q: 'Estimate the total cost.', a: '≈ ' + money(est), w: [n + ' ≈ ' + 10 * k + ' and ' + money(price) + ' ≈ ' + money(p), 10 * k + ' × ' + money(p) + ' = ' + money(est)] },
        { q: 'Does she have enough money? Explain using your estimate.', a: up ? 'Yes. Both numbers were rounded up, so the real cost is less than ' + money(est) + '.' : 'No. Both numbers were rounded down, so the real cost is more than ' + money(est) + ', which is already more than ' + money(budget) + '.', w: ['(The exact cost is ' + money(exact) + '.)'] },
      ] };
    },
  });

  topic('5.02.04', {
    title: 'Multi-step word problems',
    notes: [
      'Some problems need **more than one** calculation.',
      'Use **RUCSAC**: Read, Understand, Choose, Solve, Answer, Check.',
      'Underline the key numbers. Decide what to find first.',
      'Total: add the parts. How much is left: subtract from the start.',
    ],
    example: { q: 'Sam has saved £2,450. He buys a laptop for £679 and a phone for £385. How much money does he have left?', steps: ['Total spent: £679 + £385 = £1,064', 'Money left: £2,450 − £1,064 = £1,386', 'Check: £1,386 + £1,064 = £2,450'], a: '£1,386' },
    tips: ['Do not stop after the first calculation. Check you have answered the actual question.', 'Use the inverse to check each step.'],
    support: (r) => {
      const nm = r.name(), S = r.int(8, 25) * 100 + r.pick([0, 50]), a = r.int(150, 499), b = r.int(60, 299);
      const items = r.pick([['a bike', 'a helmet'], ['a tablet', 'a case'], ['a guitar', 'some lessons'], ['a camera', 'a bag']]);
      return { calc: false, q: nm + ' has saved ' + money(S) + '. They buy ' + items[0] + ' for ' + money(a) + ' and ' + items[1] + ' for ' + money(b) + '. How much money is left?', a: money(S - a - b), w: ['Spent: ' + money(a) + ' + ' + money(b) + ' = ' + money(a + b), 'Left: ' + money(S) + ' − ' + money(a + b) + ' = ' + money(S - a - b)] };
    },
    core: (r) => {
      const T = r.int(0, 2);
      if (T === 0) {
        const s = r.int(10000, 19999), g = r.int(1100, 2999), b = r.int(1100, 2999);
        return { calc: false, q: 'A library had ' + c(s) + ' books. It gave away ' + c(g) + ' and bought ' + c(b) + ' new ones. How many books does it have now?', a: c(s - g + b), w: [c(s) + ' − ' + c(g) + ' = ' + c(s - g), c(s - g) + ' + ' + c(b) + ' = ' + c(s - g + b)] };
      }
      if (T === 1) {
        const s = r.int(30000, 49999), e = r.int(8, 14) * 1000 + r.int(1, 999) + s, j = r.int(3000, 6999);
        return { calc: false, q: 'A car\'s mileometer read ' + c(s) + ' at the start of a year and ' + c(e) + ' at the end. It did ' + c(j) + ' miles by the end of June. How many miles did it do after June?', a: c(e - s - j) + ' miles', w: ['Whole year: ' + c(e) + ' − ' + c(s) + ' = ' + c(e - s), 'After June: ' + c(e - s) + ' − ' + c(j) + ' = ' + c(e - s - j)] };
      }
      const t = r.int(25000, 60000), a = r.int(2000, 9999), b = r.int(2000, 9999);
      return { calc: false, q: 'A charity needs £' + c(t) + '. It raised £' + c(a) + ' in May and £' + c(b) + ' in June. How much more does it need?', a: money(t - a - b), w: ['Raised: ' + money(a) + ' + ' + money(b) + ' = ' + money(a + b), 'Still needed: ' + money(t) + ' − ' + money(a + b) + ' = ' + money(t - a - b)] };
    },
    extend: (r) => {
      let t1, t2, t3; do { t1 = r.int(12000, 29999); t2 = r.int(12000, 29999); t3 = r.int(25000, 39999); } while (t1 + t2 <= t3 || t3 <= Math.max(t1, t2));
      const towns = r.shuffle([['Ashby', t1], ['Brockton', t2], ['Carwell', t3]]);
      const v = r.int(2000, 6000);
      return { calc: false, q: 'Three towns have ' + towns.map((x) => c(x[1]) + ' (' + x[0] + ')').join(', ') + ' people.', parts: [
        { q: 'How many more people live in the two smaller towns together than in the largest town?', a: c(t1 + t2 - t3), w: ['Two smaller: ' + c(t1) + ' + ' + c(t2) + ' = ' + c(t1 + t2), c(t1 + t2) + ' − ' + c(t3) + ' = ' + c(t1 + t2 - t3)] },
        { q: 'Then ' + c(v) + ' people leave Carwell. How many live in the three towns now?', a: c(t1 + t2 + t3 - v), w: ['All three: ' + c(t1 + t2) + ' + ' + c(t3) + ' = ' + c(t1 + t2 + t3), c(t1 + t2 + t3) + ' − ' + c(v) + ' = ' + c(t1 + t2 + t3 - v)] },
      ] };
    },
  });

  topic('5.02.05', {
    title: 'Long multiplication',
    notes: [
      'By a one-digit number: use **short multiplication**.',
      'By a two-digit number: use the **lattice method** or **long multiplication**.',
      'Lattice: each box is a times-table fact. Add along the diagonals from the bottom right.',
      '**Estimate first** to check your answer.',
    ],
    example: { q: 'Work out 3,124 × 26.', diagram: { h: 25, draw: (d) => lattice(d, 3124, 26, 8, 5, 7) }, steps: ['Estimate: 3,000 × 30 = 90,000', 'Add the diagonals, then read down the left and along the bottom', 'Long multiplication: 18,744 + 62,480'], a: '81,224' },
    tips: ['Long multiplication: put the **placeholder 0** on the tens row first.', 'Lattice: write 0 above the diagonal if the product is less than 10.'],
    support: (r) => {
      const a = r.int(112, 899), m = r.int(3, 9), b = r.int(1102, 4899), n = r.int(3, 9);
      /* short multiplication, units first, carrying: '6 × 7 = 42, write 2 carry 4' */
      const short = (x, k) => {
        const ds = String(x).split('').map(Number).reverse(), out = [];
        let carry = 0;
        ds.forEach((dg, i) => {
          const v = dg * k + carry, last = i === ds.length - 1;
          out.push(dg + ' × ' + k + (carry ? ' + ' + carry : '') + ' = ' + v + (last ? ', write ' + v : v >= 10 ? ', write ' + (v % 10) + ' carry ' + Math.floor(v / 10) : ', write ' + v));
          carry = Math.floor(v / 10);
        });
        return [out.join('; ')];
      };
      return { calc: false, parts: [
        { q: 'Work out ' + a + ' × ' + m, a: c(a * m), w: short(a, m) },
        { q: 'Work out ' + c(b) + ' × ' + n, a: c(b * n), w: short(b, n) },
      ] };
    },
    core: (r) => {
      const a = r.int(123, 899), t = r.int(1, 8), u = r.int(2, 9), b = t * 10 + u;
      /* lattice diagonal totals, from the bottom right (before carrying) */
      const T = String(a).split('').map(Number), S = [t, u], band = new Array(5).fill(0);
      S.forEach((y, j) => T.forEach((x, i) => { const p = x * y, k = (2 - i) + (1 - j); band[k] += p % 10; band[k + 1] += Math.floor(p / 10); }));
      while (band.length > 1 && band[band.length - 1] === 0) band.pop();
      return { calc: false, q: 'Work out ' + a + ' × ' + b + '. Use the lattice method or long multiplication.', a: c(a * b), w: ['Estimate: ' + r1(a) + ' × ' + r10(b) + ' = ' + c(r1(a) * r10(b)), 'Lattice: the diagonals add to ' + band.join(', ') + ' (from the right); carry to get ' + c(a * b), 'Long multiplication: ' + a + ' × ' + u + ' = ' + c(a * u), a + ' × ' + t * 10 + ' = ' + c(a * t * 10) + ' (placeholder 0)', c(a * u) + ' + ' + c(a * t * 10) + ' = ' + c(a * b)] };
    },
    extend: (r) => {
      /* keep the estimate close: n within 200 of a whole thousand, units digit of b not 4, 5 or 6 */
      let n, t, u, b, g = 0;
      do { n = r.int(1, 3) * 1000 + r.int(-200, 200); t = r.int(2, 8); u = r.pick([1, 2, 3, 7, 8, 9]); b = t * 10 + u; } while ((n < 1050 || Math.abs(r1(n) * r10(b) - n * b) > 0.15 * n * b) && ++g < 100);
      const thing = r.pick([['boxes', 'paper clips'], ['tubs', 'beads'], ['rolls', 'stickers'], ['boxes', 'drawing pins']]);
      const est = r1(n) * r10(b);
      /* one question (not two parts) so the long multiplication gets the full working space and an answer line */
      return { calc: false, q: 'A factory packs ' + b + ' ' + thing[0] + '. Each one holds ' + c(n) + ' ' + thing[1] + '. Estimate first, then work out exactly how many ' + thing[1] + ' there are altogether.', a: c(n * b) + ' (estimate ≈ ' + c(est) + ')', w: ['Estimate: ' + c(n) + ' ≈ ' + c(r1(n)) + ',  ' + b + ' ≈ ' + r10(b) + ', so ' + c(r1(n)) + ' × ' + r10(b) + ' = ' + c(est), c(n) + ' × ' + u + ' = ' + c(n * u), c(n) + ' × ' + t * 10 + ' = ' + c(n * t * 10), c(n * u) + ' + ' + c(n * t * 10) + ' = ' + c(n * b)] };
    },
  });

  topic('5.02.06', {
    title: 'Mental multiplying and dividing',
    notes: [
      'Use facts you know: if 6 × 7 = 42, then 60 × 7 = 420 and 60 × 70 = 4,200.',
      'Division is the inverse: 42 ÷ 6 = 7, so 4,200 ÷ 6 = 700.',
      '**Double and halve**: 25 × 36 = 50 × 18 = 100 × 9 = 900.',
      'Dividing two round numbers: divide both by 10 first. 3,600 ÷ 40 = 360 ÷ 4.',
    ],
    example: { q: 'Use 6 × 7 = 42 to work out 60 × 70 and 4,200 ÷ 6.', steps: ['60 × 70 = 6 × 7 × 10 × 10 = 42 × 100 = 4,200', '4,200 is 42 hundreds. 42 ÷ 6 = 7', 'So 4,200 ÷ 6 = 7 hundreds = 700'], a: '60 × 70 = 4,200 and 4,200 ÷ 6 = 700' },
    tips: ['3,600 ÷ 40 is not 900. Divide both by 10 first: 360 ÷ 4 = 90.', 'Check by using the inverse: 90 × 40 = 3,600.'],
    support: (r) => {
      const a = r.int(3, 9), b = r.int(3, 9), p = r.int(3, 9), q = r.int(3, 9), s = r.int(3, 9), t = r.int(3, 9);
      return { calc: false, parts: [
        { q: 'Work out ' + a * 10 + ' × ' + b, a: String(a * b * 10), w: [a + ' × ' + b + ' = ' + a * b + ', then × 10'] },
        { q: 'Work out ' + c(p * q * 100) + ' ÷ ' + p, a: String(q * 100), w: [p * q + ' ÷ ' + p + ' = ' + q + ', so ' + q + ' hundreds'] },
        { q: 'Work out ' + s + ' × ' + t * 100, a: c(s * t * 100), w: [s + ' × ' + t + ' = ' + s * t + ', then × 100'] },
      ] };
    },
    core: (r) => {
      const a = r.int(3, 9), b = r.not(3, 9, [a]), p = a * b;
      return { calc: false, q: 'Use ' + a + ' × ' + b + ' = ' + p + ' to work out', parts: [
        { q: a * 10 + ' × ' + b * 10, a: c(p * 100), w: [p + ' × 100 = ' + c(p * 100)] },
        { q: c(p * 100) + ' ÷ ' + a, a: String(b * 100), w: [p + ' hundreds ÷ ' + a + ' = ' + b + ' hundreds'] },
        { q: c(p * 100) + ' ÷ ' + b * 10, a: String(a * 10), w: ['Divide both by 10: ' + p * 10 + ' ÷ ' + b + ' = ' + a * 10] },
      ] };
    },
    extend: (r) => {
      const m = r.int(3, 12), n = 4 * m;
      const a = r.int(3, 9), b = r.not(3, 9, [a]), nm = r.name();
      return { calc: false, parts: [
        { q: 'Use double and halve to work out 25 × ' + n + ' in your head.', a: c(25 * n), w: ['25 × ' + n + ' = 50 × ' + n / 2 + ' = 100 × ' + m + ' = ' + c(100 * m)] },
        { q: nm + ' says ' + c(a * b * 100) + ' ÷ ' + b * 10 + ' = ' + a * 100 + '. Explain the mistake and give the correct answer.', a: a * 10 + '. ' + nm + ' only divided by ' + b + ', not by ' + b * 10 + '.', w: ['Divide both by 10: ' + c(a * b * 10) + ' ÷ ' + b + ' = ' + a * 10, 'Check: ' + a * 10 + ' × ' + b * 10 + ' = ' + c(a * b * 100)] },
      ] };
    },
  });

  topic('5.02.07', {
    title: 'Short division with remainders',
    notes: [
      'Use the **bus stop** method: divide one digit at a time, from the left.',
      'Carry any remainder to the next digit.',
      'If a digit is too small, write **0** on top and carry it on.',
      'The remainder is always **smaller** than the number you divide by.',
      'Check: divisor × answer + remainder = the number you divided.',
    ],
    example: { q: 'Work out 1,234 ÷ 4.', steps: ['1 ÷ 4 = 0 r 1, carry 1', '12 ÷ 4 = 3', '3 ÷ 4 = 0 r 3, carry 3', '34 ÷ 4 = 8 r 2'], a: '308 r 2  (check: 4 × 308 + 2 = 1,234)' },
    tips: ['Do not forget the 0 in the answer: 1,234 ÷ 4 is 308 r 2, not 38 r 2.', 'Remainder as a fraction: remainder over the divisor, e.g. 308 r 2 = 308{2|4} = 308{1|2}.'],
    support: (r) => {
      const d = r.int(3, 9), q = r.int(3, 9), rem = r.int(1, d - 1), N = d * q + rem;
      const e = r.int(3, 8), q2 = r.int(21, Math.floor(999 / e)), N2 = e * q2;
      return { calc: false, parts: [
        { q: 'Work out ' + N + ' ÷ ' + d, a: q + ' r ' + rem, w: [d + ' × ' + q + ' = ' + d * q + ', and ' + rem + ' is left over.'] },
        { q: 'Work out ' + N2 + ' ÷ ' + e, a: String(q2), w: busStop(N2, e) },
      ] };
    },
    core: (r) => {
      const d = r.int(3, 9);
      let q; do { q = r.int(Math.ceil(1000 / d), Math.floor(9998 / d)); if (r.chance(0.4)) q -= (Math.floor(q / 10) % 10) * 10; } while (d * q < 1000);
      const rem = r.int(1, d - 1), N = d * q + rem;
      return { calc: false, q: 'Work out ' + c(N) + ' ÷ ' + d + ' using short division.', a: c(q) + ' r ' + rem, w: busStop(N, d).concat(['Check: ' + d + ' × ' + c(q) + ' + ' + rem + ' = ' + c(N)]) };
    },
    extend: (r) => {
      const d = r.pick([4, 6, 8]), q = r.int(Math.ceil(1000 / d), Math.floor(9000 / d));
      let rem; do { rem = r.int(1, d - 1); } while (gcd(rem, d) === 1 && d !== 4);
      const N = d * q + rem;
      const e = r.int(6, 9), q2 = r.int(105, 999), r2 = r.int(1, e - 1);
      return { calc: false, parts: [
        { q: 'Work out ' + c(N) + ' ÷ ' + d + '. Give your answer with a remainder and as a mixed number.', a: c(q) + ' r ' + rem + ' = ' + c(q) + '{' + rem + '|' + d + '}' + (gcd(rem, d) > 1 ? ' = ' + c(q) + F.frac(rem, d) : ''), w: busStop(N, d).concat(['The remainder ' + rem + ' out of ' + d + ' is {' + rem + '|' + d + '}' + (gcd(rem, d) > 1 ? ' = ' + F.frac(rem, d) : '')]) },
        { q: 'Find the missing number:   ☐ ÷ ' + e + ' = ' + q2 + ' r ' + r2, a: c(e * q2 + r2), w: [e + ' × ' + q2 + ' = ' + c(e * q2), c(e * q2) + ' + ' + r2 + ' = ' + c(e * q2 + r2)] },
      ] };
    },
  });

  topic('5.02.08', {
    title: 'Problems with remainders',
    notes: [
      'In a word problem, decide what the remainder **means**.',
      '**Round up** when everything must fit, e.g. coaches or boxes needed.',
      '**Round down** when only full groups count, e.g. full boxes.',
      '**Share the remainder** for money or lengths: £2 ÷ 4 = 50p.',
    ],
    example: { q: '134 pupils go on a trip. Each coach holds 28 pupils. How many coaches are needed?', steps: ['28 × 4 = 112 and 28 × 5 = 140, so 134 ÷ 28 = 4 r 22', '4 full coaches carry 112. 22 pupils are left over', 'They still need a seat, so round up'], a: '5 coaches' },
    tips: ['A remainder is not a decimal: 22 r 2 is not 22.2.', 'Ask yourself: does the answer make sense in the story?'],
    support: (r) => {
      const b = r.pick([4, 6, 8]), N = b * r.int(8, 20) + r.int(1, b - 1);
      const s = r.pick([4, 5]), k = s * r.int(5, 12) + r.int(1, s - 1);
      return { calc: false, parts: [
        { q: 'Eggs are packed in boxes of ' + b + '. How many **full** boxes can be made from ' + N + ' eggs?', a: Math.floor(N / b) + ' full boxes', w: [N + ' ÷ ' + b + ' = ' + Math.floor(N / b) + ' r ' + (N % b), 'Only full boxes count, so round down.'] },
        { q: k + ' children go to a party in cars. Each car takes ' + s + ' children. How many cars are needed?', a: Math.ceil(k / s) + ' cars', w: [k + ' ÷ ' + s + ' = ' + Math.floor(k / s) + ' r ' + (k % s), 'Everyone needs a seat, so round up.'] },
      ] };
    },
    core: (r) => {
      const C = r.pick([24, 28, 32, 35, 42, 45, 52]), k = r.int(3, 7), P = C * k + r.int(1, C - 1);
      const p = r.int(6, 9), L = p * r.int(15, 40) + r.int(1, p - 1);
      return { calc: false, parts: [
        { q: P + ' pupils are going on a trip. Each coach holds ' + C + ' pupils. How many coaches are needed?', a: k + 1 + ' coaches', w: [C + ' × ' + k + ' = ' + C * k + ' and ' + C + ' × ' + (k + 1) + ' = ' + C * (k + 1), P + ' ÷ ' + C + ' = ' + k + ' r ' + (P - C * k) + ', so round up.'] },
        { q: 'A ribbon ' + L + ' cm long is cut into pieces ' + p + ' cm long. How many pieces are there, and how much is left over?', a: Math.floor(L / p) + ' pieces, ' + (L % p) + ' cm left over', w: [L + ' ÷ ' + p + ' = ' + Math.floor(L / p) + ' r ' + (L % p)] },
      ] };
    },
    extend: (r) => {
      const q = r.int(12, 60), rem = r.int(1, 3), B = 4 * q + rem;
      const t = r.pick([6, 8]), G = t * r.int(8, 15) + r.int(1, t - 1), tables = Math.ceil(G / t);
      return { calc: false, parts: [
        { q: 'Four friends share a £' + B + ' bill equally. How much does each pay?', a: money(B / 4), w: [B + ' ÷ 4 = ' + q + ' r ' + rem, '£' + rem + ' ÷ 4 = ' + rem * 25 + 'p, so ' + money(B / 4)] },
        { q: 'Tables seat ' + t + ' people. There are ' + G + ' guests. How many tables are needed, and how many empty seats will there be?', a: tables + ' tables, ' + (tables * t - G) + ' empty seat' + (tables * t - G === 1 ? '' : 's'), w: [G + ' ÷ ' + t + ' = ' + Math.floor(G / t) + ' r ' + (G % t) + ', so round up to ' + tables, tables + ' × ' + t + ' = ' + tables * t + ' seats, ' + tables * t + ' − ' + G + ' = ' + (tables * t - G)] },
      ] };
    },
  });

  topic('5.02.09', {
    title: 'Multiples',
    notes: [
      'A **multiple** of a number is in its times table: 6, 12, 18, 24, …',
      'The list of multiples goes on forever.',
      'A **common multiple** is in both times tables.',
      'The **lowest common multiple (LCM)**: list multiples of each number until they match.',
      'A multiple of 3 has digits that add up to a multiple of 3.',
    ],
    example: { q: 'Find the lowest common multiple of 6 and 8.', steps: ['Multiples of 6: 6, 12, 18, 24, 30, …', 'Multiples of 8: 8, 16, 24, 32, …', 'The first match is 24'], a: 'The LCM is 24.' },
    tips: ['Multiples are in the times table. Factors divide into the number exactly. They are not the same!', 'The LCM is not always the two numbers multiplied: the LCM of 6 and 8 is 24, not 48.'],
    support: (r) => {
      const n = r.int(3, 12), m = r.int(3, 9), yes = r.chance(0.5);
      const X = yes ? m * r.int(4, 12) : m * r.int(4, 11) + r.int(1, m - 1);
      return { calc: false, parts: [
        { q: 'Write the first five multiples of ' + n + '.', a: [1, 2, 3, 4, 5].map((k) => k * n).join(', ') },
        { q: 'Is ' + X + ' a multiple of ' + m + '? Explain.', a: yes ? 'Yes: ' + m + ' × ' + X / m + ' = ' + X : 'No: ' + X + ' ÷ ' + m + ' = ' + Math.floor(X / m) + ' r ' + (X % m), w: [yes ? X + ' is in the ' + m + ' times table.' : X + ' is between ' + m * Math.floor(X / m) + ' and ' + m * Math.ceil(X / m) + '.'] },
      ] };
    },
    core: (r) => {
      const P = r.pick([[3, 4], [2, 5], [4, 6], [3, 5], [2, 7], [4, 5]]), [a, b] = P, L = lcm(a, b);
      const cand = new Set();
      while (cand.size < 2) cand.add(L * r.int(2, Math.floor(110 / L)));
      const pool = []; for (let x = 20; x <= 110; x++) if ((x % a === 0) !== (x % b === 0)) pool.push(x);
      while (cand.size < 4) cand.add(r.pick(pool));
      const items = r.shuffle([...cand]), good = items.filter((x) => x % L === 0).sort((x, y) => x - y);
      const Q = r.pick([[4, 10], [6, 9], [8, 12], [6, 10], [9, 12], [10, 15]]);
      const ml = (n, k) => Array.from({ length: k }, (_, i) => (i + 1) * n).join(', ');
      const L2 = lcm(Q[0], Q[1]);
      return { calc: false, parts: [
        { q: 'Which of these are multiples of both ' + a + ' and ' + b + '?   ' + items.join(',  '), a: good.join(' and '), w: ['Multiples of both are multiples of ' + L + '.'] },
        { q: 'Find the lowest common multiple of ' + Q[0] + ' and ' + Q[1] + '.', a: String(L2), w: ['Multiples of ' + Q[0] + ': ' + ml(Q[0], L2 / Q[0]), 'Multiples of ' + Q[1] + ': ' + ml(Q[1], L2 / Q[1])] },
      ] };
    },
    extend: (r) => {
      const BUS = [4, 5, 6, 8, 9, 10, 12, 15, 18, 20, 25, 30];
      let a, b, L; do { a = r.pick(BUS); b = r.pick(BUS); L = lcm(a, b); } while (a >= b || L > 120 || L <= b || L < 20);
      const h = r.int(7, 9), when = hm(h * 60 + L);
      const Q = r.pick([[6, 8], [4, 6], [6, 9], [4, 10], [3, 8], [8, 12]]), L2 = lcm(Q[0], Q[1]), cm = [];
      for (let x = L2; x < 100; x += L2) cm.push(x);
      return { calc: false, parts: [
        { q: 'One bus leaves every ' + a + ' minutes and another every ' + b + ' minutes. Both leave at ' + h + ':00 am. When do they next leave together?', a: when, w: ['LCM of ' + a + ' and ' + b + ' is ' + L + ' minutes.', L + ' minutes after ' + h + ':00 am is ' + when] },
        { q: 'How many common multiples of ' + Q[0] + ' and ' + Q[1] + ' are there below 100?', a: String(cm.length), w: ['The LCM is ' + L2 + ', so the common multiples are ' + cm.join(', ')] },
      ] };
    },
  });

  topic('5.02.10', {
    title: 'Factors and factor pairs',
    notes: [
      'A **factor** divides exactly into a number.',
      'Factors come in **pairs**: 3 × 6 = 18, so 3 and 6 are factors of 18.',
      'Find them all with a **T**: test 1, 2, 3, … in order. Stop when the pairs repeat.',
      'A **common factor** is shared by two numbers. The biggest is the **HCF** (highest common factor).',
    ],
    example: { q: 'Find all the factors of 96.', steps: ['Pairs: 1 × 96, 2 × 48, 3 × 32, 4 × 24, 6 × 16, 8 × 12', '5, 7, 9, 10 and 11 do not work. 12 is already there, so stop', 'Read down the left, then up the right'], a: '1, 2, 3, 4, 6, 8, 12, 16, 24, 32, 48, 96' },
    tips: ['Work down the T in order from 1. It is easy to miss a pair like 6 × 16.', '1 and the number itself are always factors.'],
    support: (r) => {
      const n = r.pick([12, 16, 18, 20, 24, 28, 30, 32, 40]);
      const m = r.pick([24, 30, 36, 42, 45, 48, 56, 60]), fs = factors(m), yes = r.chance(0.5);
      const k = yes ? r.pick(fs.filter((x) => x > 2 && x < m)) : r.pick([3, 4, 5, 6, 7, 8, 9].filter((x) => m % x !== 0));
      return { calc: false, parts: [
        { q: 'List all the factors of ' + n + '.', a: factors(n).join(', '), w: ['Pairs: ' + pairs(n).join(',  ')] },
        { q: 'Is ' + k + ' a factor of ' + m + '? Explain.', a: yes ? 'Yes: ' + k + ' × ' + m / k + ' = ' + m : 'No: ' + m + ' ÷ ' + k + ' = ' + Math.floor(m / k) + ' r ' + (m % k) },
      ] };
    },
    core: (r) => {
      const N = r.pick([36, 40, 42, 48, 54, 56, 60, 64, 72, 80, 84, 90, 100]);
      const h = r.pick([4, 6, 8, 12]), pq = r.pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5]].filter(([p, q]) => h * q <= 60)), A = h * pq[0], B = h * pq[1];
      const cf = factors(A).filter((x) => B % x === 0);
      return { calc: false, parts: [
        { q: 'Find all the factors of ' + N + '.', a: factors(N).join(', '), w: ['Pairs: ' + pairs(N).join(',  ')] },
        { q: 'Find the common factors of ' + A + ' and ' + B + '. What is the highest common factor?', a: cf.join(', ') + ';  HCF = ' + h, w: ['Factors of ' + A + ': ' + factors(A).join(', '), 'Factors of ' + B + ': ' + factors(B).join(', ')] },
      ] };
    },
    extend: (r) => {
      let lo, counts, best;
      do { lo = r.int(20, 80); counts = []; for (let x = lo; x <= lo + 10; x++) counts.push([x, factors(x).length]); best = Math.max(...counts.map((p) => p[1])); } while (counts.filter((p) => p[1] === best).length !== 1);
      const win = counts.find((p) => p[1] === best)[0];
      let N, m, x, a, b, ok;
      do {
        N = r.pick([36, 48, 60, 72, 84, 90, 96]); m = r.pick([2, 3, 4, 5, 6]);
        const cands = factors(N).filter((f) => f % m === 0 && f > m && f < N);
        if (!cands.length) { ok = false; continue; }
        x = r.pick(cands); a = x - r.int(1, 4); b = x + r.int(1, 4);
        ok = factors(N).filter((f) => f % m === 0 && f >= a && f <= b).length === 1;
      } while (!ok);
      return { calc: false, parts: [
        { q: 'Which number from ' + lo + ' to ' + (lo + 10) + ' has the most factors?', a: win + ' (' + best + ' factors)', w: [win + ': ' + factors(win).join(', '), 'Numbers with a big T have lots of small factors: try the even ones first.'] },
        { q: 'I am a factor of ' + N + '. I am a multiple of ' + m + '. I am between ' + a + ' and ' + b + '. What number am I?', a: String(x), w: ['Factors of ' + N + ': ' + factors(N).join(', '), 'Multiples of ' + m + ' between ' + a + ' and ' + b + ' in that list: ' + x] },
      ] };
    },
  });
})();
