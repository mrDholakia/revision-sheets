/* Year 5 · Unit 5.01 Place Value */
(function () {
  const { topic, fmt: F } = RS;
  const M = F.MINUS;

  /* ---------- helpers ---------- */
  /** whole number with commas, as the school writes them: 4,060,305 and −7 */
  const c = (v) => (v < 0 ? M : '') + String(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  const w2 = (x) => (x < 20 ? ONES[x] : TENS[Math.floor(x / 10)] + (x % 10 ? '-' + ONES[x % 10] : ''));
  const w3 = (x) => { const h = Math.floor(x / 100), t = x % 100; if (!h) return w2(t); return ONES[h] + ' hundred' + (t ? ' and ' + w2(t) : ''); };
  /** number in words, British style: 4,060,305 = four million, sixty thousand, three hundred and five */
  const words = (v) => {
    if (v === 0) return 'zero';
    const m = Math.floor(v / 1e6), th = Math.floor(v / 1000) % 1000, u = v % 1000;
    let s = '';
    if (m) s = w3(m) + ' million';
    if (th) s += (s ? ', ' : '') + w3(th) + ' thousand';
    if (u) s += (s ? (u < 100 ? ' and ' : ', ') : '') + w3(u);
    return s;
  };
  const PV = ['units', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands', 'millions', 'ten millions'];
  const digitAt = (v, p) => Math.floor(v / 10 ** p) % 10;
  /** number with all different digits, nd digits long */
  const distinct = (r, nd) => { let ds; do { ds = r.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, nd); } while (ds[0] === 0); return +ds.join(''); };
  const rnd = (v, p) => Math.round(v / p) * p;
  /** working line for rounding v to the nearest p */
  const roundW = (v, p) => { const k = Math.round(Math.log10(p)), d = digitAt(v, k - 1); return 'The ' + PV[k - 1] + ' digit is ' + d + ', so round ' + (d >= 5 ? 'up' : 'down') + ' to ' + c(rnd(v, p)) + '.'; };
  const PNAME = { 10: 'nearest 10', 100: 'nearest 100', 1000: 'nearest 1000', 10000: 'nearest 10,000', 100000: 'nearest 100,000' };
  const ROM = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  const roman = (v) => { let s = ''; for (const [n, t] of ROM) while (v >= n) { s += t; v -= n; } return s; };
  /** partition v into thousands, hundreds, tens, units with their numerals: '300 = CCC, 40 = XL, 9 = IX' */
  const romParts = (v) => {
    const parts = [];
    for (const p of [1000, 100, 10, 1]) { const x = Math.floor(v / p) % 10 * p; if (x) parts.push(x + ' = ' + roman(x)); }
    return parts.join(',  ');
  };
  const romPartsBack = (v) => {
    const parts = [];
    for (const p of [1000, 100, 10, 1]) { const x = Math.floor(v / p) % 10 * p; if (x) parts.push(roman(x) + ' = ' + x); }
    return parts.join(',  ');
  };

  topic('5.01.01', {
    title: 'Reading and writing big numbers',
    notes: [
      'Columns from the right: units, tens, hundreds, thousands, ten thousands, hundred thousands, millions, ten millions.',
      'Each column is worth **10 times** the column to its right.',
      'Put a comma after every three digits from the right: 4,305,070.',
      'Use **0 as a placeholder** in any empty column.',
      'To compare, line up the digits and start with the **biggest column**.',
    ],
    example: { q: 'Write 4,060,305 in words. What is the value of the digit 6?', steps: ['Split into groups of three: 4 | 060 | 305', 'Read each group: four million, sixty thousand, three hundred and five', 'The 6 is in the ten thousands column'], a: 'four million, sixty thousand, three hundred and five; the 6 is worth 60,000' },
    tips: ['Do not forget placeholder zeros: two million and nine is 2,000,009, not 29.', 'A whole number with more digits is always bigger. If they have the same number of digits, compare column by column from the left.'],
    support: (r) => {
      const N = distinct(r, r.pick([6, 7])), nd = String(N).length;
      let p; do { p = r.int(1, nd - 1); } while (digitAt(N, p) === 0);
      const d = digitAt(N, p), val = d * 10 ** p;
      let W; do { W = r.int(100000, 999999); } while (digitAt(W, 3) === 0 && digitAt(W, 4) === 0);
      const z = r.pick([1, 2, 4]); W -= digitAt(W, z) * 10 ** z; // put a zero in one column
      const A = r.int(200000, 999999), k = r.int(1, 4), dk = digitAt(A, k);
      const B = dk === 9 ? A - r.int(1, 9) * 10 ** k : dk === 0 ? A + r.int(1, 9) * 10 ** k : A + r.pick([-1, 1]) * r.int(1, Math.min(dk, 9 - dk)) * 10 ** k;
      return { parts: [
        { q: 'What is the value of the ' + d + ' in ' + c(N) + '?', a: c(val), w: ['The ' + d + ' is in the ' + PV[p] + ' column, so it is worth ' + c(val) + '.'] },
        { q: 'Write ' + c(W) + ' in words.', a: words(W), w: ['Split: ' + c(Math.floor(W / 1000)) + ' | ' + String(W % 1000).padStart(3, '0')] },
        { q: 'Write < or > between the numbers:   ' + c(A) + '  ☐  ' + c(B), a: c(A) + (A > B ? ' > ' : ' < ') + c(B), w: ['They first differ in the ' + PV[k] + ' column.'] },
      ] };
    },
    core: (r) => {
      const m = r.int(1, 9), th = r.pick([r.int(1, 9) * 10, r.int(1, 9), r.int(1, 9) * 100 + r.int(1, 9), r.int(1, 9) * 100]), u = r.pick([r.int(1, 9), r.int(1, 9) * 10, r.int(1, 9) * 100, r.int(1, 9) * 100 + r.int(1, 9)]);
      const N = m * 1e6 + th * 1000 + u;
      // four numbers made of one millions digit and the digits 0 and d
      const mm = r.int(2, 9), d = r.not(1, 9, [mm]), set = new Set();
      while (set.size < 4) { const dg = [0, 0, 0, 0, 0, 0].map(() => (r.chance(0.5) ? d : 0)); dg[r.int(4, 5)] = d; set.add(mm * 1e6 + dg.reduce((t, x, p) => t + x * 10 ** p, 0)); }
      const items = [...set], sorted = items.slice().sort((x, y) => x - y);
      return { calc: false, parts: [
        { q: 'Write ' + words(N) + ' in figures.', a: c(N), w: ['millions: ' + m + ',  thousands: ' + String(th).padStart(3, '0') + ',  units: ' + String(u).padStart(3, '0'), 'Use zeros as placeholders in the empty columns.'] },
        { q: 'Write these in ascending order (smallest first):\n' + items.map(c).join(';   '), a: sorted.map(c).join(';  '), w: ['All have ' + mm + ' millions, so compare the hundred thousands, then the ten thousands, and so on.'] },
      ] };
    },
    extend: (r) => {
      const k1 = r.pick([4, 5]), step1 = 10 ** k1;
      let A; do { A = r.int(1000000, 8999999); } while (digitAt(A, k1) === 9); A += (9 - digitAt(A, k1)) * step1;
      const k2 = r.pick([3, 4]), step2 = 10 ** k2;
      let B; do { B = r.int(2000000, 9999999); } while (digitAt(B, k2 + 1) === 0); B -= digitAt(B, k2) * step2;
      const ds = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 6).concat([0]);
      // smallest 7-digit even number using each digit once
      let best = Infinity;
      for (const e of ds.filter((x) => x % 2 === 0)) {
        const rest = ds.slice(); rest.splice(rest.indexOf(e), 1); rest.sort((x, y) => x - y);
        if (rest[0] === 0) { const i = rest.findIndex((x) => x > 0); [rest[0], rest[i]] = [rest[i], rest[0]]; }
        best = Math.min(best, +(rest.join('') + e));
      }
      return { calc: false, parts: [
        { q: 'What is ' + c(step1) + ' more than ' + c(A) + '?', a: c(A + step1), w: ['The ' + PV[k1] + ' digit is 9, so adding 1 more makes 10: exchange into the next column.', c(A) + ' + ' + c(step1) + ' = ' + c(A + step1)] },
        { q: 'What is ' + c(step2) + ' less than ' + c(B) + '?', a: c(B - step2), w: ['The ' + PV[k2] + ' digit is 0, so exchange 1 from the ' + PV[k2 + 1] + ' column.', c(B) + ' − ' + c(step2) + ' = ' + c(B - step2)] },
        { q: 'Use each of the digits  ' + r.shuffle(ds).join(',  ') + '  once to make the **smallest even** 7-digit number.', a: c(best), w: ['It cannot start with 0, and the last digit must be even (0, 2, 4, 6 or 8).', 'Put the smallest digits in the biggest columns: ' + c(best)] },
      ] };
    },
  });

  topic('5.01.02', {
    title: 'Rounding big numbers',
    notes: [
      'Find the column you are rounding to.',
      'Look at the **one digit just to its right**.',
      '**5 or more: round up.  4 or less: round down.**',
      'Every column after the rounding column becomes 0.',
    ],
    example: { q: 'Round 3,648,275 to the nearest 10, 1000 and 100,000.', steps: ['Nearest 10: the units digit is 5, so round up: 3,648,280', 'Nearest 1000: the hundreds digit is 2, so round down: 3,648,000', 'Nearest 100,000: the ten thousands digit is 4, so round down: 3,600,000'], a: '3,648,280;  3,648,000;  3,600,000' },
    tips: ['Always round from the **original** number, not from an answer you have already rounded.', 'Watch the 9s: 5,996,700 to the nearest 10,000 is 6,000,000.'],
    support: (r) => {
      const v = r.int(10001, 99999);
      return { parts: [10, 100, 1000].map((p) => ({ q: 'Round ' + c(v) + ' to the ' + PNAME[p] + '.', a: c(rnd(v, p)), w: [roundW(v, p)] })) };
    },
    core: (r) => {
      const v = r.int(1000000, 9999999);
      const m = r.int(1, 8), t = m * 1e6 + 990000 + r.int(5, 9) * 1000 + r.int(0, 999);
      return { calc: false, parts: [
        { q: 'Round ' + c(v) + ' to the nearest 10,000.', a: c(rnd(v, 10000)), w: [roundW(v, 10000)] },
        { q: 'Round ' + c(v) + ' to the nearest 100,000.', a: c(rnd(v, 100000)), w: [roundW(v, 100000)] },
        { q: 'Round ' + c(t) + ' to the nearest 10,000.', a: c(rnd(t, 10000)), w: [roundW(t, 10000), c(Math.floor(t / 10000)) + ' ten thousands rounds up to ' + c(Math.floor(t / 10000) + 1) + ' ten thousands.'] },
      ] };
    },
    extend: (r) => {
      const P = r.pick([1000, 10000, 100000]), X = r.int(2, 9) * P * 10 + r.int(1, 9) * P;
      const lo = X - P / 2, hi = X + P / 2 - 1;
      // a number where rounding twice gives the wrong answer
      const base = r.int(10, 99) * 10000 + r.int(1, 9) * 100000 * 10;
      const v = base + 4000 + r.int(5, 9) * 100 + r.int(0, 99);
      const wrong = rnd(rnd(v, 1000), 10000), right = rnd(v, 10000), nm = r.name();
      return { calc: false, parts: [
        { q: 'A whole number rounds to ' + c(X) + ' to the ' + PNAME[P] + '. What is the smallest and the largest it could be?', a: 'smallest ' + c(lo) + ', largest ' + c(hi), w: ['Smallest: ' + c(X) + ' − ' + c(P / 2) + ' = ' + c(lo), 'Largest: ' + c(X + P / 2) + ' would round up, so ' + c(hi)] },
        { q: nm + ' rounds ' + c(v) + ' to the nearest 1000, then rounds that to the nearest 10,000, getting ' + c(wrong) + '. What should the answer be?', a: c(right), w: ['Round the original number: the thousands digit is 4, so round down.', 'Rounding twice moved it to ' + c(rnd(v, 1000)) + ' first, which then rounded up.'] },
      ] };
    },
  });

  topic('5.01.03', {
    title: 'Negative numbers and zero',
    notes: [
      'Negative numbers are **less than zero**, like −5. We see them in temperatures and lifts.',
      'On a number line, numbers get **smaller as you move left**.',
      '−8 is smaller than −3, even though 8 is bigger than 3.',
      'Difference across zero: jump to 0, then on from 0, and **add the jumps**.',
    ],
    example: { q: 'At 6:00 am it is −7 °C. By 2:00 pm it is 5 °C. How many degrees has it risen?', steps: ['Jump from −7 up to 0: that is 7 degrees', 'Jump from 0 up to 5: that is 5 degrees', 'Add the jumps: 7 + 5 = 12'], a: 'It has risen by 12 °C.' },
    tips: ['Use a number line and count the jumps. Do not just take away the two numbers you can see.', 'Counting back from 3 by 5 goes 2, 1, 0, −1, −2. Count zero as a step.'],
    support: (r) => {
      const set = new Set([0]); while (set.size < 6) set.add(r.int(-20, 12));
      const items = r.shuffle([...set]), sorted = items.slice().sort((x, y) => x - y);
      const a = -r.int(2, 9), k = r.int(-a + 1, -a + 8);
      const b = r.int(2, 8), j = r.int(b + 1, b + 8);
      return { calc: false, parts: [
        { q: 'Order from smallest to largest:   ' + items.map(c).join(',  '), a: sorted.map(c).join(',  ') },
        { q: 'Start at ' + c(a) + ' and count on ' + k + '. Where do you land?', a: c(a + k), w: [-a + ' to get to 0, then ' + (k + a) + ' more.'] },
        { q: 'Start at ' + b + ' and count back ' + j + '. Where do you land?', a: c(b - j), w: [b + ' to get to 0, then ' + (j - b) + ' more below 0.'] },
      ] };
    },
    core: (r) => {
      const a = r.int(3, 12), b = r.int(2, 15), t1 = r.pick(['5:00 am', '6:00 am', '7:00 am']), t2 = r.pick(['1:00 pm', '2:00 pm', '3:00 pm']);
      const f = r.int(12, 24), k = r.int(15, 25);
      const fl = -r.int(2, 4), up = r.int(3, 9);
      return { calc: false, parts: [
        { q: 'At ' + t1 + ' the temperature is ' + c(-a) + ' °C. By ' + t2 + ' it is ' + b + ' °C. By how many degrees has it risen?', a: a + b + ' °C', w: [c(-a) + ' up to 0 is ' + a + ', then 0 up to ' + b + ' is ' + b, a + ' + ' + b + ' = ' + (a + b)] },
        { q: 'A freezer is at ' + c(-f) + ' °C and the kitchen is at ' + k + ' °C. What is the difference in temperature?', a: f + k + ' °C', w: [f + ' up to zero, then ' + k + ' more: ' + f + ' + ' + k + ' = ' + (f + k)] },
        { q: 'A lift goes from floor ' + c(fl) + ' up to floor ' + up + '. How many floors does it go up?', a: String(up - fl), w: [-fl + ' floors up to floor 0, then ' + up + ' more: ' + -fl + ' + ' + up + ' = ' + (up - fl)] },
      ] };
    },
    extend: (r) => {
      const k = r.int(2, 4), hrs = r.int(3, 6), a = r.int(2, hrs * k - 2), b = hrs * k - a, st = r.int(1, 5);
      const s = r.int(3, 7), S = r.int(s + 1, 3 * s), t6 = S - 5 * s;
      return { calc: false, parts: [
        { q: 'At ' + st + ':00 am the temperature is ' + c(-a) + ' °C. It rises by ' + k + ' °C every hour. At what time does it reach ' + b + ' °C?', a: st + hrs + ':00 am', w: ['It must rise ' + a + ' + ' + b + ' = ' + (a + b) + ' degrees.', (a + b) + ' ÷ ' + k + ' = ' + hrs + ' hours after ' + st + ':00 am'] },
        { q: 'A sequence counts back in ' + s + 's:   ' + [S, S - s, S - 2 * s].map(c).join(',  ') + ',  …\nWhat is the 6th number?', a: c(t6), w: ['Keep taking away ' + s + ': ' + [S, S - s, S - 2 * s, S - 3 * s, S - 4 * s, t6].map(c).join(',  ')] },
      ] };
    },
  });

  topic('5.01.04', {
    title: 'Multiplying and dividing by 10, 100, 1000',
    notes: [
      '× 10, × 100, × 1000: the digits move **1, 2 or 3 places left**.',
      '÷ 10, ÷ 100, ÷ 1000: the digits move **1, 2 or 3 places right**.',
      'Zeros fill the empty columns as **placeholders**.',
      'The digits move, not the decimal point. Count the zeros in 10, 100 or 1000.',
    ],
    example: { q: 'A number is × 10, then ÷ 100, then × 1000. The answer is 450,000. What was the number?', steps: ['Work backwards with inverses. Undo × 1000: 450,000 ÷ 1000 = 450', 'Undo ÷ 100: 450 × 100 = 45,000', 'Undo × 10: 45,000 ÷ 10 = 4,500'], a: '4,500' },
    tips: ['Do not drop zeros that belong to the number: 3,050 × 10 = 30,500.', '÷ undoes × and × undoes ÷. Use this for missing number questions.'],
    support: (r) => {
      const a = r.int(12, 99), b = r.int(13, 99), cc = r.int(11, 999) * 10;
      return { calc: false, parts: [
        { q: 'Work out ' + a + ' × 10', a: c(a * 10), w: ['Digits move 1 place left.'] },
        { q: 'Work out ' + b + ' × 100', a: c(b * 100), w: ['Digits move 2 places left.'] },
        { q: 'Work out ' + c(cc) + ' ÷ 10', a: c(cc / 10), w: ['Digits move 1 place right.'] },
      ] };
    },
    core: (r) => {
      const x = r.int(1, 9) * 100 + r.int(1, 9), y = r.int(11, 999) * 1000, z = r.int(12, 999);
      const P = r.pick([10, 100, 1000]);
      return { calc: false, parts: [
        { q: 'Work out ' + c(x) + ' × 100', a: c(x * 100), w: ['Digits move 2 places left. Keep the 0 in ' + x + '.'] },
        { q: 'Work out ' + c(y) + ' ÷ 1000', a: c(y / 1000), w: ['Digits move 3 places right.'] },
        { q: 'Find the missing number:   ☐ × ' + P + ' = ' + c(z * P), a: c(z), w: ['Use the inverse: ' + c(z * P) + ' ÷ ' + P + ' = ' + c(z)] },
      ] };
    },
    extend: (r) => {
      const T = r.pick([[['×', 10], ['÷', 100], ['×', 1000]], [['×', 100], ['÷', 10], ['÷', 100]], [['÷', 10], ['×', 1000], ['÷', 10]]]);
      const s = r.int(11, 99) * 100;
      const vals = [s]; for (const [op, k] of T) vals.push(op === '×' ? vals[vals.length - 1] * k : vals[vals.length - 1] / k);
      const end = vals[3], inv = (op) => (op === '×' ? '÷' : '×');
      const w = [];
      for (let i = 2; i >= 0; i--) w.push('Undo ' + T[i][0] + ' ' + T[i][1] + ': ' + c(vals[i + 1]) + ' ' + inv(T[i][0]) + ' ' + T[i][1] + ' = ' + c(vals[i]));
      const m = r.int(12, 999);
      return { calc: false, parts: [
        { q: 'A number is ' + T.map(([op, k]) => op + ' ' + k).join(', then ') + '. The answer is ' + c(end) + '. What was the number?', a: c(s), w },
        { q: 'Find the missing number:   ☐ × 100 = ' + c(m * 1000) + ' ÷ 10', a: c(m), w: [c(m * 1000) + ' ÷ 10 = ' + c(m * 100), c(m * 100) + ' ÷ 100 = ' + c(m)] },
      ] };
    },
  });

  topic('5.01.05', {
    title: 'Roman numerals',
    notes: [
      'I = 1,  V = 5,  X = 10,  L = 50,  C = 100,  D = 500,  M = 1000',
      'Biggest to smallest: **add**. XVI = 10 + 5 + 1 = 16.',
      'A smaller one **before** a bigger one: **subtract**. IV = 4, IX = 9, XL = 40, XC = 90, CD = 400, CM = 900.',
      'Never write the same symbol more than **three times** in a row.',
      'To write a number, split it into thousands, hundreds, tens and units.',
    ],
    example: { q: 'Write the year 1994 in Roman numerals.', steps: ['Split: 1994 = 1000 + 900 + 90 + 4', '1000 = M,  900 = CM,  90 = XC,  4 = IV', 'Put them together in order: M CM XC IV'], a: 'MCMXCIV' },
    tips: ['4 is IV, not IIII.', '99 is XCIX, not IC. You only take I away from V or X.'],
    support: (r) => {
      const a = r.int(11, 39), b = r.pick([4, 9, 14, 19, 24, 29, 34, 39, 40, 44, 49]), cc = r.int(51, 99);
      return { calc: false, parts: [
        { q: 'What number is ' + roman(a) + '?', a: String(a), w: [romPartsBack(a)] },
        { q: 'Write ' + b + ' in Roman numerals.', a: roman(b), w: [romParts(b)] },
        { q: 'What number is ' + roman(cc) + '?', a: String(cc), w: [romPartsBack(cc)] },
      ] };
    },
    core: (r) => {
      const a = r.int(1, 9) * 100 + r.pick([4, 9]) * 10 + r.int(1, 9);
      let b; do { b = r.int(101, 999); } while (![4, 9].includes(Math.floor(b / 100)) && ![4, 9].includes(Math.floor(b / 10) % 10));
      return { calc: false, parts: [
        { q: 'Write ' + a + ' in Roman numerals.', a: roman(a), w: [romParts(a)] },
        { q: 'What number is ' + roman(b) + '?', a: String(b), w: [romPartsBack(b)] },
      ] };
    },
    extend: (r) => {
      const NOW = 2026; // fixed, so a sheet and its key always agree
      const y = r.int(1066, 1899), y2 = r.int(1900, NOW);
      return { calc: false, parts: [
        { q: 'A stone on a building says ' + roman(y) + '. In what year was it built?', a: String(y), w: [romPartsBack(y)] },
        { q: 'How many years before ' + NOW + ' was that?', a: String(NOW - y), w: [NOW + ' − ' + y + ' = ' + (NOW - y)] },
        { q: 'Write the year ' + y2 + ' in Roman numerals.', a: roman(y2), w: [romParts(y2)] },
      ] };
    },
  });

  topic('5.01.06', {
    title: 'Solving place value problems',
    notes: [
      'Use **RUCSAC**: Read, Understand, Choose, Solve, Answer, Check.',
      'Underline the important numbers and words.',
      'Decide if the answer must be **exact** or **rounded**.',
      'Check your answer makes sense in the story.',
    ],
    example: { q: 'A stadium holds 52,430 people. 48,975 came to the match. How many seats were empty? A newspaper rounds the crowd to the nearest thousand. What does it print?', steps: ['Empty seats: 52,430 − 48,975 = 3,455', 'Round 48,975: the hundreds digit is 9, so round up', 'Check: 48,975 + 3,455 = 52,430'], a: '3,455 empty seats; it prints 49,000' },
    tips: ['Read the question again at the end. Did it ask for a rounded answer?', 'Above and below sea level (or zero): add the two distances.'],
    support: (r) => {
      const P = r.int(100000, 999999), h = r.int(1200, 4800), d = r.int(20, 95);
      return { calc: false, parts: [
        { q: 'A town has ' + c(P) + ' people. Round this to the nearest 10,000 for a headline.', a: c(rnd(P, 10000)), w: [roundW(P, 10000)] },
        { q: 'A hill top is ' + c(h) + ' m above sea level. A cave is ' + d + ' m below sea level. What is the difference in height?', a: c(h + d) + ' m', w: ['Jump across sea level: ' + c(h) + ' + ' + d + ' = ' + c(h + d)] },
      ] };
    },
    core: (r) => {
      const C = r.int(30, 80) * 1000 + r.int(1, 999), A = C - r.int(1200, 6000), nm = r.pick(['A stadium', 'A concert arena', 'A cricket ground']);
      return { calc: false, parts: [
        { q: nm + ' holds ' + c(C) + ' people. On Saturday ' + c(A) + ' people came. How many seats were empty?', a: c(C - A), w: [c(C) + ' − ' + c(A) + ' = ' + c(C - A), 'Check: ' + c(A) + ' + ' + c(C - A) + ' = ' + c(C)] },
        { q: 'A newspaper rounds the crowd to the nearest 1000. What number does it print?', a: c(rnd(A, 1000)), w: [roundW(A, 1000)] },
      ] };
    },
    extend: (r) => {
      const ds = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 6).concat([0]);
      const big = +ds.slice().sort((x, y) => y - x).join('');
      const sm = ds.slice().sort((x, y) => x - y); [sm[0], sm[1]] = [sm[1], sm[0]];
      const small = +sm.join('');
      return { calc: false, q: 'Use each of the digits  ' + r.shuffle(ds).join(',  ') + '  once.', parts: [
        { q: 'Make the largest and the smallest 7-digit numbers.', a: 'largest ' + c(big) + ', smallest ' + c(small), w: ['Largest: biggest digits in the biggest columns.', 'Smallest: it cannot start with 0, so start with the smallest other digit, then put the 0.'] },
        { q: 'Find the difference between them.', a: c(big - small), w: [c(big) + ' − ' + c(small) + ' = ' + c(big - small)] },
      ] };
    },
  });
})();
