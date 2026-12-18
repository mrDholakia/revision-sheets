/* Year 5 · Unit 5.06 Decimals */
(function () {
  const { topic, fmt: F } = RS;
  const n = F.n, gcd = F.gcd;

  /* ---------- helpers (numbers are held as whole numbers of thousandths to avoid rounding errors) ---------- */
  const raw = (a, b) => '{' + a + '|' + b + '}';
  const th = (i) => n(i / 1000);                      // thousandths → decimal string, e.g. 2425 → 2.425
  const fx = (i, dp) => (i / 1000).toFixed(dp);       // with a fixed number of decimal places, e.g. 14.600
  const money = (p) => '£' + (p / 100).toFixed(2);    // pence → £
  const simp = (a, b) => { const g = gcd(a, b); return raw(a / g, b / g); };
  const both = (x, y, lead) => ({ q: (lead ? lead + '   ' : '') + x.q + (/[.?]$/.test(x.q) ? '      ' : '      and      ') + y.q, a: x.a + ';    ' + y.a, w: (x.w || []).concat(y.w || []) });
  const PLACE = ['tenths', 'hundredths', 'thousandths'];
  const nz = (r, lo, hi) => r.int(lo, hi);

  /** horizontal decimal scale. Values in thousandths. arrows: [{ at: gap index, name }] */
  const scale = (S, step, gaps, every, arrows, w = 60) => ({ w, h: 24, draw: (d) => {
    const x0 = 4, len = w - 8, y = 14, dx = len / gaps;
    d.line(x0, y, x0 + len, y, { w: 0.4 });
    for (let i = 0; i <= gaps; i++) {
      const major = i % every === 0, x = x0 + i * dx;
      d.line(x, y, x, y + (major ? 3.5 : 2), { w: major ? 0.4 : 0.3 });
      if (major) d.text(th(S + i * step), x, y + 6.5, { size: 7.5 });
    }
    for (const a of arrows) {
      const x = x0 + a.at * dx;
      d.poly([[x, y - 1], [x - 1.4, y - 4], [x + 1.4, y - 4]], { fill: [20, 24, 33] });
      d.line(x, y - 4, x, y - 7.5, { w: 0.4 });
      d.text(a.name, x, y - 10, { size: 8, bold: true });
    }
  } });

  /** hundred square with k squares shaded */
  const hundred = (k) => ({ w: 36, h: 33, draw: (d) => {
    const x0 = 2, y0 = 1, s = 3.1, fill = d.col.map((v) => Math.round(v + (255 - v) * 0.55));
    const rows = Math.floor(k / 10), rem = k % 10;
    if (rows) d.poly([[x0, y0], [x0 + 10 * s, y0], [x0 + 10 * s, y0 + rows * s], [x0, y0 + rows * s]], { fill, w: 0.01 });
    if (rem) d.poly([[x0, y0 + rows * s], [x0 + rem * s, y0 + rows * s], [x0 + rem * s, y0 + (rows + 1) * s], [x0, y0 + (rows + 1) * s]], { fill, w: 0.01 });
    for (let i = 0; i <= 10; i++) { d.line(x0 + i * s, y0, x0 + i * s, y0 + 10 * s, { w: 0.2 }); d.line(x0, y0 + i * s, x0 + 10 * s, y0 + i * s, { w: 0.2 }); }
    d.poly([[x0, y0], [x0 + 10 * s, y0], [x0 + 10 * s, y0 + 10 * s], [x0, y0 + 10 * s]], { w: 0.4 });
  } });

  /* ===================== 5.06.01 ===================== */
  topic('5.06.01', {
    title: 'Tenths, hundredths and thousandths',
    notes: [
      'After the decimal point come **tenths**, then **hundredths**, then **thousandths**.',
      '{1|10} = 0.1     {1|100} = 0.01     {1|1000} = 0.001',
      'Each column is 10 times smaller than the one on its left.',
      '10 thousandths = 1 hundredth.   10 hundredths = 1 tenth.',
    ],
    example: { q: 'Write the value of each digit in 4.372.', steps: ['4 is in the units column: it is worth 4.', '3 is in the tenths column: {3|10} = 0.3', '7 is in the hundredths column: {7|100} = 0.07', '2 is in the thousandths column: {2|1000} = 0.002'], a: '4.372 = 4 + 0.3 + 0.07 + 0.002' },
    tips: ['Use 0 as a placeholder when a column is empty: 3 tenths and 5 thousandths is 0.305, not 0.35.', 'Say the last column out loud: 0.047 is 47 thousandths.'],
    support: (r) => {
      const t = r.int(1, 9);
      const digs = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4), N = digs[0] * 1000 + digs[1] * 100 + digs[2] * 10 + digs[3];
      const pos = r.int(1, 3), dg = digs[pos];
      const a = r.int(2, 9), c = r.int(2, 9);
      return { parts: [
        both({ q: 'Write ' + raw(t, 1000) + ' as a decimal.', a: th(t), w: ['3 decimal places for thousandths: ' + th(t)] },
          { q: 'Write ' + a + ' tenths and ' + c + ' thousandths as a decimal.', a: th(a * 100 + c), w: ['No hundredths, so put a 0 in that column: ' + th(a * 100 + c)] }),
        { q: 'What is the value of the digit ' + dg + ' in ' + th(N) + '?', a: dg + ' ' + (dg === 1 ? PLACE[pos - 1].slice(0, -1) : PLACE[pos - 1]) + ' = ' + th(dg * [100, 10, 1][pos - 1]), w: ['The ' + dg + ' is in the ' + PLACE[pos - 1] + ' column.'] },
      ] };
    },
    core: (r) => {
      const w = r.int(1, 19), a = r.int(1, 9), b = r.int(1, 9), c = r.int(1, 9), N = w * 1000 + a * 100 + b * 10 + c;
      const h = r.int(1, 9);
      const w2 = r.int(1, 9), a2 = r.int(1, 9), c2 = r.int(1, 9);
      return { calc: false, parts: [
        { q: 'Write ' + th(N) + ' as a sum of its parts, like 4.372 = 4 + 0.3 + 0.07 + 0.002', a: th(N) + ' = ' + w + ' + ' + th(a * 100) + ' + ' + th(b * 10) + ' + ' + th(c), w: [a + ' tenth' + (a > 1 ? 's' : '') + ', ' + b + ' hundredth' + (b > 1 ? 's' : '') + ', ' + c + ' thousandth' + (c > 1 ? 's' : '')] },
        both({ q: 'How many thousandths are in ' + th(h * 10) + '?', a: String(h * 10), w: ['1 hundredth = 10 thousandths, so ' + h + ' × 10 = ' + h * 10] },
          { q: 'Write ' + w2 + ' + ' + raw(a2, 10) + ' + ' + raw(c2, 1000) + ' as a decimal.', a: th(w2 * 1000 + a2 * 100 + c2), w: ['No hundredths: ' + th(w2 * 1000 + a2 * 100 + c2)] }),
      ] };
    },
    extend: (r) => {
      const t = r.int(2, 5), h = r.int(11, 19), u = r.int(11, 29), V = t * 100 + h * 10 + u;
      const w = r.int(2, 9), a = r.int(1, 9), b = r.int(1, 9), c = r.int(1, 9), N = w * 1000 + a * 100 + b * 10 + c;
      const miss = r.int(0, 2), parts = [th(a * 100), th(b * 10), th(c)], shown = parts.map((p, i) => (i === miss ? '☐' : p));
      const k = r.int(2, 9);
      return { calc: false, parts: [
        { q: 'Write ' + t + ' tenths, ' + h + ' hundredths and ' + u + ' thousandths as a decimal.', a: th(V), w: [t + ' tenths = ' + th(t * 100) + ',  ' + h + ' hundredths = ' + th(h * 10) + ',  ' + u + ' thousandths = ' + th(u), th(t * 100) + ' + ' + th(h * 10) + ' + ' + th(u) + ' = ' + th(V)] },
        { q: 'Find the missing number:   ' + th(N) + ' = ' + w + ' + ' + shown.join(' + '), a: parts[miss], w: ['The missing part is the ' + PLACE[miss] + ' digit.'] },
        { q: 'How many thousandths are in ' + th(k * 100) + '?', a: String(k * 100), w: ['1 tenth = 100 thousandths, so ' + k + ' × 100 = ' + k * 100] },
      ] };
    },
  });

  /* ===================== 5.06.02 ===================== */
  topic('5.06.02', {
    title: 'Ordering and comparing decimals',
    notes: [
      'Line up the decimal points. Compare the columns **from the left**.',
      'The first column where the digits are different decides which is bigger.',
      'Zeros on the end do not change the value: 0.4 = 0.40 = 0.400.',
      '< means less than.  > means greater than.  **Ascending** means smallest first.',
    ],
    example: { q: 'Order from smallest to largest: 0.4, 0.44, 0.404, 0.044', steps: ['Give each 3 decimal places: 0.400, 0.440, 0.404, 0.044', 'Tenths: 0.044 has 0 tenths, so it is the smallest.', 'The rest have 4 tenths. Hundredths: 0.440 has 4, so it is the largest.', 'Thousandths: 0.400 < 0.404'], a: '0.044, 0.4, 0.404, 0.44' },
    tips: ['A decimal with more digits is not always bigger: 0.7 > 0.65 because 7 tenths beats 6 tenths.', 'Fill gaps with zeros so every number has the same number of decimal places.'],
    support: (r) => {
      const a = r.int(3, 9), b = r.int(1, a - 1), c = r.int(1, 9);
      const w = r.int(1, 9), x = r.int(1, 8), y = r.int(1, 9);
      const w2 = r.int(1, 20); let p, q; do { p = r.int(11, 98); q = r.int(11, 98); } while (q === p || q % 10 === 0 || p % 10 === 0);
      const pr = [[th(a * 100), th(b * 100 + c * 10), a * 100, b * 100 + c * 10], [th(w * 1000 + x * 100 + y), th(w * 1000 + x * 100 + y * 10), w * 1000 + x * 100 + y, w * 1000 + x * 100 + y * 10], [th(w2 * 1000 + p * 10), th(w2 * 1000 + q * 10), p, q]];
      const parts = pr.map(([s1, s2, v1, v2], i) => {
        const [A, B, VA, VB] = r.chance(0.5) ? [s1, s2, v1, v2] : [s2, s1, v2, v1];
        return { q: A + '  ☐  ' + B, a: A + (VA < VB ? ' < ' : ' > ') + B };
      });
      return { q: 'Write < or > in each box.', parts: [both(parts[0], parts[1]), parts[2]] };
    },
    core: (r) => {
      const w = r.int(0, 9), p = r.int(1, 9); let q; do { q = r.int(1, 9); } while (q === p);
      const W = w * 1000;
      const vals = [W + p * 100, W + p * 110, W + p * 101, W + p * 11, W + q * 100 + r.int(0, 9) * 10];
      const uniq = [...new Set(vals)];
      const items = r.shuffle(uniq);
      const sorted = items.slice().sort((x, y) => x - y);
      const w2 = r.int(1, 9), a = r.int(1, 8), b = r.int(1, 9), c = r.int(1, 9);
      const s1 = w2 * 1000 + a * 100 + c, s2 = w2 * 1000 + a * 100 + b * 10;
      return { calc: false, parts: [
        { q: 'Put these in order from smallest to largest:   ' + items.map(th).join(',   '), a: sorted.map(th).join(',  '), w: ['Give each 3 decimal places: ' + items.map((v) => fx(v, 3)).join(', '), 'Compare tenths, then hundredths, then thousandths.'] },
        { q: 'Write < or > :   ' + th(s1) + '  ☐  ' + th(s2), a: th(s1) + ' < ' + th(s2), w: [th(s2) + ' = ' + fx(s2, 3) + ': ' + b + (b === 1 ? ' hundredth' : ' hundredths') + ' beats 0 hundredths'] },
      ] };
    },
    extend: (r) => {
      // missing digit:  w.□c < w.ab
      const w = r.int(1, 9), a = r.int(2, 8), b = r.int(1, 9); let c; do { c = r.int(0, 9); } while (c === b);
      const ok = []; for (let dg = 0; dg <= 9; dg++) if (dg * 10 + c < a * 10 + b) ok.push(dg);
      const w2 = r.int(1, 9), x = r.int(1, 8), y = r.int(1, 8);
      const nm = r.name(), w3 = r.int(2, 9), s = r.int(1, 4), t = r.int(s + 1, 9), u = r.int(1, 9);
      // nm says w3.s(u) > w3.t because su > t
      const big = w3 * 1000 + s * 100 + u * 10, small = w3 * 1000 + t * 100;
      return { calc: false, parts: [
        { q: 'Which digits could go in the box?   ' + w + '.☐' + c + '  <  ' + th(w * 1000 + a * 100 + b * 10), a: ok.join(', '), w: ['Same units. Compare tenths: ☐ must be ' + a + ' or less.', 'If ☐ = ' + a + ', compare hundredths: ' + c + (c < b ? ' < ' : ' > ') + b + (c < b ? ', so ' + a + ' works.' : ', so ' + a + ' does not work.')] },
        { q: 'Write a number with 3 decimal places that lies between ' + th(w2 * 1000 + x * 100 + y * 10) + ' and ' + th(w2 * 1000 + x * 100 + (y + 1) * 10) + '.', a: 'Any of ' + th(w2 * 1000 + x * 100 + y * 10 + 1) + ' to ' + th(w2 * 1000 + x * 100 + y * 10 + 9) + ', e.g. ' + th(w2 * 1000 + x * 100 + y * 10 + 5), w: ['Write them with 3 decimal places: ' + fx(w2 * 1000 + x * 100 + y * 10, 3) + ' and ' + fx(w2 * 1000 + x * 100 + (y + 1) * 10, 3)] },
        { q: nm + ' says ' + th(big) + ' is bigger than ' + th(small) + ' because ' + s + u + ' is bigger than ' + t + '. Is ' + nm + ' right? Explain.', a: 'No. ' + th(small) + ' has ' + t + ' tenths, but ' + th(big) + ' has only ' + s + (s === 1 ? ' tenth' : ' tenths') + ', so ' + th(small) + ' is bigger.', w: [fx(big, 2) + ' and ' + fx(small, 2) + ': compare the tenths, ' + s + ' < ' + t] },
      ] };
    },
  });

  /* ===================== 5.06.03 ===================== */
  topic('5.06.03', {
    title: 'Writing decimals as fractions',
    notes: [
      'Count the decimal places: 1 place → **tenths**, 2 places → **hundredths**, 3 places → **thousandths**.',
      'The digits after the point become the numerator: 0.71 = {71|100}.',
      'Then simplify if you can: divide the top and bottom by the same number.',
      'A whole number part stays in front: 2.3 = 2{3|10}.',
    ],
    example: { q: 'Write 0.48 as a fraction in its simplest form.', steps: ['The 8 is in the hundredths column, so 0.48 = {48|100}.', '48 and 100 can both be divided by 4.', '48 ÷ 4 = 12 and 100 ÷ 4 = 25'], a: '{12|25}' },
    tips: ['Check the number of decimal places before you choose the denominator: 0.023 is {23|1000}, not {23|100}.', 'Always check whether your fraction can be simplified.'],
    support: (r) => {
      const a = r.pick([1, 3, 7, 9]);
      let b; do { b = r.int(11, 99); } while (gcd(b, 10) !== 1);
      let c; do { c = r.int(11, 99); } while (gcd(c, 10) !== 1 || c === b);
      return { q: 'Write each decimal as a fraction.', parts: [
        both({ q: th(a * 100), a: raw(a, 10), w: ['1 decimal place → tenths'] }, { q: th(b * 10), a: raw(b, 100), w: ['2 decimal places → hundredths'] }),
        { q: th(c), a: raw(c, 1000), w: ['3 decimal places → thousandths'] },
      ] };
    },
    core: (r) => {
      let b; do { b = r.int(12, 98); } while (gcd(b, 100) === 1 || b % 10 === 0);
      const a = r.pick([2, 4, 5, 6, 8]);
      const w = r.int(1, 9); let c; do { c = r.int(12, 98); } while (gcd(c, 100) === 1 || c % 10 === 0 || c === b);
      return { q: 'Write each decimal as a fraction in its simplest form.', calc: false, parts: [
        both({ q: th(b * 10), a: simp(b, 100), w: [th(b * 10) + ' = ' + raw(b, 100) + ' = ' + simp(b, 100) + ' (÷ ' + gcd(b, 100) + ')'] },
          { q: th(a * 100), a: simp(a, 10), w: [th(a * 100) + ' = ' + raw(a, 10) + ' = ' + simp(a, 10) + ' (÷ ' + gcd(a, 10) + ')'] }),
        { q: th(w * 1000 + c * 10) + '  (as a mixed number)', a: w + simp(c, 100), w: [th(c * 10) + ' = ' + raw(c, 100) + ' = ' + simp(c, 100) + ' (÷ ' + gcd(c, 100) + ')'] },
      ] };
    },
    extend: (r) => {
      const q = r.pick([8, 8, 40, 200]); let p; do { p = r.int(1, q - 1); } while (gcd(p, q) !== 1 || (p * 1000 / q) % 10 === 0);
      const T = p * 1000 / q, g = 1000 / q;
      let x; do { x = r.int(11, 99); } while (gcd(x, 10) !== 1);
      const nm = r.name();
      return { calc: false, parts: [
        { q: 'Write ' + th(T) + ' as a fraction in its simplest form.', a: raw(p, q), w: [th(T) + ' = ' + raw(T, 1000), 'Divide the top and bottom by ' + g + ': ' + raw(p, q)] },
        { q: nm + ' says 0.0' + x + ' = ' + raw(x, 100) + '. Is ' + nm + ' right? Explain.', a: 'No. 0.0' + x + ' has 3 decimal places, so it is ' + raw(x, 1000) + '.', w: ['The last digit is in the thousandths column.'] },
      ] };
    },
  });

  /* ===================== 5.06.04 ===================== */
  topic('5.06.04', {
    title: 'Rounding decimals',
    notes: [
      'To the **nearest whole number**: look at the **tenths** digit.',
      'To **1 decimal place** (1 d.p.): look at the **hundredths** digit.',
      '5 or more: round up.   4 or less: round down.',
      'Use ≈ to mean "is about": 12.46 ≈ 12.5',
    ],
    example: { q: 'Round 12.46 to the nearest whole number and to 1 decimal place.', steps: ['Nearest whole: the tenths digit is 4, so round down to 12.', '1 d.p.: the hundredths digit is 6, so 4 tenths round up to 5 tenths.', '12.46 ≈ 12.5'], a: '12 (nearest whole);  12.5 (1 d.p.)' },
    tips: ['To round to 1 d.p. look only at the hundredths digit.', 'Keep the zero in answers like 10.0: 9.96 ≈ 10.0 to 1 d.p.'],
    support: (r) => {
      const xs = [], seen = new Set();
      while (xs.length < 3) { const v = r.int(1, 30) * 100 + r.int(1, 9) * 10 + r.int(0, 9); if (!seen.has(v) && v % 10 !== 0) { seen.add(v); xs.push(v * 10); } }
      const y = r.int(1, 20) * 100 + r.int(0, 8) * 10 + r.int(1, 9);
      const rw = (v) => Math.round(v / 1000);
      return { parts: [
        { q: 'Round to the nearest whole number:   ' + xs.map(th).join(',    '), a: xs.map(rw).join(',  '), w: xs.map((v) => th(v) + ': tenths digit ' + Math.floor(v / 100) % 10 + ' → ' + rw(v)) },
        { q: 'Round ' + th(y * 10) + ' to 1 decimal place.', a: n(Math.round(y / 10) / 10, { dp: 1 }), w: ['Hundredths digit is ' + y % 10 + (y % 10 >= 5 ? ', so round up.' : ', so round down.')] },
      ] };
    },
    core: (r) => {
      const v = (r.int(2, 40) * 100 + r.int(0, 9) * 10 + r.int(1, 9)); // hundredths
      const w = r.int(2, 19), c = r.int(5, 9), u = w * 100 + 90 + c;
      const t = Math.floor(v / 10) % 10, h = v % 10;
      return { calc: false, parts: [
        { q: 'Round ' + n(v / 100) + ' to (i) the nearest whole number   (ii) 1 decimal place.', a: '(i) ' + Math.round(v / 100) + '   (ii) ' + n(Math.round(v / 10) / 10, { dp: 1 }), w: ['(i) tenths digit is ' + t + (t >= 5 ? ': round up' : ': round down'), '(ii) hundredths digit is ' + h + (h >= 5 ? ': round up' : ': round down')] },
        { q: 'Round ' + n(u / 100) + ' to 1 decimal place.', a: n(w + 1, { dp: 1 }), w: ['Hundredths digit is ' + c + ', so 9 tenths round up to 10 tenths.', 'That makes the next whole number: ' + n(w + 1, { dp: 1 })] },
      ] };
    },
    extend: (r) => {
      const w = r.int(2, 19), t = r.int(1, 8), nm = r.name(), w2 = r.int(2, 19);
      return { calc: false, parts: [
        { q: 'A number with 2 decimal places rounds to ' + w + '.' + t + ' to 1 decimal place. What is the smallest it could be? What is the largest?', a: 'Smallest ' + w + '.' + (t - 1) + '5;  largest ' + w + '.' + t + '4', w: [w + '.' + (t - 1) + '5 rounds up to ' + w + '.' + t + ',  ' + w + '.' + (t - 1) + '4 would round down.', w + '.' + t + '4 rounds down to ' + w + '.' + t + ',  ' + w + '.' + t + '5 would round up.'] },
        { q: nm + ' rounds ' + w2 + '.45 to the nearest whole number. ' + nm + ' says, "' + w2 + '.45 rounds to ' + w2 + '.5, and ' + w2 + '.5 rounds to ' + (w2 + 1) + '." Is ' + nm + ' right? Explain.', a: 'No. Look only at the tenths digit: 4, so round down to ' + w2 + '.', w: ['Do not round twice. ' + w2 + '.45 is less than ' + w2 + '.5, so it is nearer ' + w2 + '.'] },
      ] };
    },
  });

  /* ===================== 5.06.05 ===================== */
  topic('5.06.05', {
    title: 'Adding and subtracting decimals',
    notes: [
      'Line up the **decimal points** one under the other.',
      'Fill any gaps with zeros: 7 = 7.00 and 14.6 = 14.600.',
      'Add or subtract in columns as normal. Put the point in the answer straight below.',
      'Check with the inverse: if a − b = c, then c + b = a.',
    ],
    example: { q: 'Calculate 14.6 + 2.75 + 0.008', steps: ['Write each with 3 decimal places: 14.600, 2.750, 0.008', 'Thousandths: 8.  Hundredths: 0 + 5 + 0 = 5', 'Tenths: 6 + 7 = 13: write 3, carry 1', 'Units: 4 + 2 + 1 = 7.  Tens: 1'], a: '17.358' },
    tips: ['Do not line up the right-hand digits. Always line up the decimal points.', 'When subtracting from a whole number, write it with zeros first: 7 − 2.48 → 7.00 − 2.48.'],
    support: (r) => {
      const a = r.int(11, 89) * 100, b = r.int(101, 599) * 10;
      const W = r.int(5, 15) * 1000; let s; do { s = r.int(101, (W / 10) - 101) * 10; } while (s % 100 === 0);
      return { calc: false, parts: [
        { q: 'Calculate ' + th(a) + ' + ' + th(b), a: th(a + b), w: [fx(a, 2) + ' + ' + fx(b, 2) + ' = ' + th(a + b)] },
        { q: 'Calculate ' + th(W) + ' − ' + th(s), a: th(W - s), w: [fx(W, 2) + ' − ' + fx(s, 2) + ' = ' + th(W - s)] },
      ] };
    },
    core: (r) => {
      const a = r.int(101, 299) * 100, b = r.int(101, 999) * 10, c = r.int(1, 9);
      const x = r.int(101, 299) * 100; let y; do { y = r.int(1001, x - 1001); } while (y % 10 === 0);
      return { calc: false, parts: [
        { q: 'Calculate ' + th(a) + ' + ' + th(b) + ' + ' + th(c), a: th(a + b + c), w: ['Line up the points: ' + fx(a, 3) + ' + ' + fx(b, 3) + ' + ' + fx(c, 3), '= ' + th(a + b + c)] },
        { q: 'Calculate ' + th(x) + ' − ' + th(y), a: th(x - y), w: [fx(x, 3) + ' − ' + fx(y, 3) + ' = ' + th(x - y), 'Check: ' + th(x - y) + ' + ' + th(y) + ' = ' + th(x)] },
      ] };
    },
    extend: (r) => {
      const W = r.int(5, 20) * 1000; let k; do { k = r.int(1001, W - 1001); } while (k % 10 === 0);
      // subtraction error: a = w1.t (1 d.p.), b = w2.su (2 d.p.), t > s, u > 0
      const w1 = r.int(4, 9), w2 = r.int(1, w1 - 1), t = r.int(2, 9), s2 = r.int(1, t - 1), u = r.int(1, 9);
      const A = w1 * 1000 + t * 100, B = w2 * 1000 + s2 * 100 + u * 10, wrong = (w1 - w2) * 1000 + (t - s2) * 100 + u * 10, nm = r.name();
      return { calc: false, parts: [
        { q: 'Find the missing number:   ☐ + ' + th(k) + ' = ' + th(W), a: th(W - k), w: ['Use the inverse: ' + fx(W, 3) + ' − ' + fx(k, 3) + ' = ' + th(W - k)] },
        { q: nm + ' works out ' + th(A) + ' − ' + th(B) + ' and gets ' + th(wrong) + '. Explain the mistake and find the correct answer.', a: th(A - B) + '. ' + nm + ' did ' + u + ' − 0 instead of 0 − ' + u + ' in the hundredths column.', w: ['Write ' + th(A) + ' as ' + fx(A, 2) + ', then exchange 1 tenth for 10 hundredths.', fx(A, 2) + ' − ' + fx(B, 2) + ' = ' + th(A - B)] },
      ] };
    },
  });

  /* ===================== 5.06.06 ===================== */
  topic('5.06.06', {
    title: 'Solving decimal problems',
    notes: [
      'Decide what to do: **total** usually means add, **difference** or **left** usually means subtract.',
      'Make sure all amounts are in the **same unit** before you calculate.',
      '1 kg = 1000 g,   1 litre = 1000 ml,   1 km = 1000 m,   1 m = 100 cm',
      'Write money with 2 decimal places: £3.50, not £3.5.',
    ],
    example: { q: 'A bag holds 1.25 kg of apples, 0.375 kg of grapes and 0.8 kg of pears. What is the total mass? How much more than 2 kg is this?', steps: ['Line up: 1.250 + 0.375 + 0.800', '1.250 + 0.375 = 1.625, then 1.625 + 0.800 = 2.425', '2.425 − 2 = 0.425'], a: '2.425 kg, which is 0.425 kg more than 2 kg' },
    tips: ['Check that the units match before you calculate.', 'Estimate first: 1.25 + 0.375 + 0.8 is about 1 + 0.5 + 1 = 2.5.'],
    support: (r) => {
      const nm = r.name(), a = r.int(101, 499) * 10, b = r.int(11, 39) * 100;
      const J = r.int(16, 30) * 100, P = r.int(101, (J / 10) - 51) * 10 + r.int(1, 9);
      return { calc: false, parts: [
        { q: nm + ' runs ' + th(a) + ' km and then ' + th(b) + ' km. How far does ' + nm + ' run altogether?', a: th(a + b) + ' km', w: [fx(a, 2) + ' + ' + fx(b, 2) + ' = ' + th(a + b)] },
        { q: 'A jug holds ' + th(J) + ' litres of juice. ' + th(P) + ' litres are poured out. How much is left?', a: th(J - P) + ' litres', w: [fx(J, 3) + ' − ' + fx(P, 3) + ' = ' + th(J - P)] },
      ] };
    },
    core: (r) => {
      let a, b, c, T;
      do { a = r.int(101, 299) * 10; b = r.int(1001, 1999); c = r.int(1, 9) * 100; T = Math.ceil((a + b + c) / 1000) * 1000 + r.int(0, 1) * 1000; } while (T - a - b - c < 100);
      const p1 = r.int(105, 495), p2 = r.int(105, 495), note = p1 + p2 < 1000 ? 1000 : 2000;
      const nm = r.name();
      return { calc: false, parts: [
        { q: 'Three parcels weigh ' + th(a) + ' kg, ' + th(b) + ' kg and ' + th(c) + ' kg. How much more is needed to make ' + T / 1000 + ' kg?', a: th(T - a - b - c) + ' kg', w: ['Total: ' + fx(a, 3) + ' + ' + fx(b, 3) + ' + ' + fx(c, 3) + ' = ' + th(a + b + c), T / 1000 + ' − ' + th(a + b + c) + ' = ' + th(T - a - b - c)] },
        { q: nm + ' buys a book for ' + money(p1) + ' and a pen for ' + money(p2) + '. ' + nm + ' pays with a £' + note / 100 + ' note. How much change does ' + nm + ' get?', a: money(note - p1 - p2), w: ['Total: ' + money(p1) + ' + ' + money(p2) + ' = ' + money(p1 + p2), '£' + (note / 100).toFixed(2) + ' − ' + money(p1 + p2) + ' = ' + money(note - p1 - p2)] },
      ] };
    },
    extend: (r) => {
      let a, g, c, T;
      do { a = r.int(101, 199) * 10; g = r.int(105, 795); c = r.int(1, 9) * 100; T = Math.ceil((a + g + c) / 1000) * 1000; } while (T - a - g - c < 50 || g % 10 === 0);
      const names = r.shuffle(['Amara', 'Ben', 'Chloe', 'Dev', 'Ella', 'Finn']).slice(0, 4);
      let js; do { js = [0, 0, 0, 0].map(() => r.int(250, 420) * 10 + (r.chance(0.5) ? 0 : 5)); } while (new Set(js).size < 4);
      const mx = Math.max(...js), mn = Math.min(...js);
      return { calc: false, parts: [
        { q: 'A recipe uses ' + th(a) + ' kg of flour, ' + g + ' g of sugar and ' + th(c) + ' kg of butter. What is the total mass in kg? How much less than ' + T / 1000 + ' kg is this?', a: th(a + g + c) + ' kg;  ' + th(T - a - g - c) + ' kg less', w: [g + ' g = ' + th(g) + ' kg', fx(a, 3) + ' + ' + fx(g, 3) + ' + ' + fx(c, 3) + ' = ' + th(a + g + c), T / 1000 + ' − ' + th(a + g + c) + ' = ' + th(T - a - g - c)] },
        { q: 'Long jumps:  ' + names.map((nm, i) => nm + ' ' + th(js[i]) + ' m').join(',  ') + '. What is the difference between the longest and shortest jumps?', a: th(mx - mn) + ' m', w: ['Longest ' + th(mx) + ',  shortest ' + th(mn), fx(mx, 3) + ' − ' + fx(mn, 3) + ' = ' + th(mx - mn)] },
      ] };
    },
  });

  /* ===================== 5.06.07 ===================== */
  topic('5.06.07', {
    title: 'Rounding answers sensibly',
    notes: [
      'Work out the full answer first. **Round only at the end.**',
      'Money has 2 decimal places (£3.5 is £3.50). **Nearest penny**: look at the 3rd decimal digit, so £16.666... ≈ £16.67.',
      'Think about the story: you may need to round **up** (cars or buses needed) or **down** (full boxes).',
      '5 or more: round up.   4 or less: round down.',
    ],
    example: { q: 'A 7 m ribbon is cut into 4 equal pieces. How long is each piece, to 1 decimal place?', steps: ['Short division: 7 ÷ 4 = 1.75', '1 d.p.: look at the hundredths digit, 5.', '5 or more, so round up.'], a: '1.8 m' },
    tips: ['23 children, 4 per car: 23 ÷ 4 = 5 r 3, but the 3 left over need a car too, so you need **6** cars.', 'Do not round in the middle of a calculation. Keep the full numbers.'],
    support: (r) => {
      const k = r.pick([2, 4, 5, 10]); let X; do { X = r.int(3, 20); } while (X % k === 0);
      const cap = r.pick([4, 5]); let kids; do { kids = r.int(11, 39); } while (kids % cap === 0);
      const nm = r.name();
      return { calc: false, parts: [
        { q: '£' + X + ' is shared equally between ' + k + ' children. How much does each child get?', a: money(X * 100 / k), w: [X + ' ÷ ' + k + ' = ' + n(X / k), 'Money needs 2 decimal places: ' + money(X * 100 / k)] },
        { q: kids + ' children are going to a party. Each car holds ' + cap + ' children. How many cars are needed? ' + nm + ' says ' + Math.floor(kids / cap) + '. Why is that wrong?', a: Math.ceil(kids / cap) + ' cars. With ' + Math.floor(kids / cap) + ' cars, ' + kids % cap + (kids % cap === 1 ? ' child' : ' children') + ' would be left behind.', w: [kids + ' ÷ ' + cap + ' = ' + Math.floor(kids / cap) + ' r ' + kids % cap, 'The ' + kids % cap + ' left over ' + (kids % cap === 1 ? 'still needs' : 'still need') + ' a car: round up.'] },
      ] };
    },
    core: (r) => {
      let L, k, exact;
      const down = r.chance(0.5);   // about half the time the answer rounds down
      if (!down && r.chance(0.4)) { k = 4; do { L = r.int(5, 30); } while (L % 2 === 0); exact = L * 250; }
      else { k = 10; const h = down ? r.int(1, 4) : r.int(6, 9); L = r.int(10, 39) * 10 + h; exact = L * 10; L = L / 10; }
      const one = Math.round(exact / 100) * 100, hd = (exact / 10) % 10;
      const box = r.pick([4, 5, 10]); let N; do { N = r.int(box * 3 + 1, box * 9); } while (N % box === 0);
      const thing = box === 10 ? ['pencils', 'pack'] : ['cupcakes', 'box'];
      return { calc: false, parts: [
        { q: 'A ' + n(L) + ' m rope is cut into ' + k + ' equal pieces. How long is each piece, to 1 decimal place?', a: n(one / 1000, { dp: 1 }) + ' m', w: [(k === 10 ? 'Digits move 1 place right: ' : 'Short division: ') + n(L) + ' ÷ ' + k + ' = ' + th(exact), 'Hundredths digit is ' + hd + (hd >= 5 ? ', so round up: ' : ', so round down: ') + n(one / 1000, { dp: 1 })] },
        { q: 'There are ' + N + ' ' + thing[0] + '. A ' + thing[1] + ' holds ' + box + '. How many ' + thing[1] + (box === 10 ? 's' : 'es') + ' can be filled? How many are needed for all the ' + thing[0] + '?', a: Math.floor(N / box) + ' full;  ' + Math.ceil(N / box) + ' needed', w: [N + ' ÷ ' + box + ' = ' + Math.floor(N / box) + ' r ' + N % box, 'Full ones: round down.  For all of them: round up.'] },
      ] };
    },
    extend: (r) => {
      const k = r.pick([6, 7, 8]); let N; do { N = r.int(k * 3 + 1, k * 8); } while (N % k === 0);
      const buses = Math.ceil(N / k), empty = buses * k - N;
      let X; do { X = r.int(9, 39); } while (X % 2 === 0);
      const each = Math.round(X * 100 / 8), over = each * 8 - X * 100;
      return { calc: false, parts: [
        { q: N + ' people are going to the airport. Each taxi holds ' + k + ' people. How many taxis are needed? If every taxi but the last is full, how many empty seats are in the last taxi?', a: buses + ' taxis;  ' + empty + ' empty seat' + (empty === 1 ? '' : 's'), w: [N + ' ÷ ' + k + ' = ' + Math.floor(N / k) + ' r ' + N % k, 'The ' + N % k + ' left over ' + (N % k === 1 ? 'needs' : 'need') + ' one more taxi: ' + buses, 'Last taxi: ' + k + ' − ' + N % k + ' = ' + empty + ' empty seat' + (empty === 1 ? '' : 's')] },
        { q: '8 friends share a bill of £' + X + ' equally. Each pays the amount rounded to the nearest penny. How much does each pay? Explain why they pay a little more than £' + X + ' altogether.', a: money(each) + ' each. Each amount was rounded up by half a penny, so they pay ' + over + 'p too much.', w: ['Short division: ' + X + ' ÷ 8 = ' + th(X * 125), '3rd decimal digit is 5, so round up: ' + money(each), '8 × half a penny = 4p extra'] },
      ] };
    },
  });

  /* ===================== 5.06.08 ===================== */
  const CORE_SC = [[1000, 5], [1000, 4], [1000, 2], [100, 10], [500, 5], [200, 4]];
  const EXT_SC = [[200, 5], [100, 4], [10, 10], [500, 4], [1000, 8], [200, 10]];
  const startFor = (r, diff) => (diff >= 1000 ? r.int(0, 6) * 1000 : diff >= 500 ? r.int(0, 8) * 500 : diff >= 100 ? r.int(1, 40) * diff : r.int(100, 900) * 10);
  const twoArrows = (r, N, every) => {
    const free = []; for (let i = 1; i < N; i++) if (i % every !== 0) free.push(i);
    let p, q; do { [p, q] = r.shuffle(free).slice(0, 2); } while (Math.abs(p - q) < 2); return p < q ? [p, q] : [q, p];
  };

  topic('5.06.08', {
    title: 'Reading decimal scales',
    notes: [
      'Find two labelled numbers next to each other and work out the difference.',
      'Count the equal **gaps** (not the marks) between them.',
      'One step = difference ÷ number of gaps. Then count on from a label.',
      'n small marks between two labels make n + 1 gaps.',
    ],
    example: { q: 'What reading does the arrow show?', diagram: { h: 24, draw: (d) => scale(1000, 250, 4, 4, [{ at: 3, name: '' }], 70).draw(d) }, steps: ['Difference between labels: 2 − 1 = 1', '4 equal gaps, so each step is 1 ÷ 4 = 0.25', '3 steps after 1: 1 + 0.75 = 1.75'], a: '1.75' },
    tips: ['Do not assume each small mark is 1 or 0.1. Work out what one step is worth first.', 'Check your answer lies between the two labels.'],
    support: (r) => {
      const S = r.int(0, 8) * 1000, m = r.int(1, 9);
      return { q: 'Look at the scale.', diagram: scale(S, 100, 10, 10, [{ at: m, name: 'A' }]), parts: [
        { q: 'What is each small step worth?', a: '0.1', w: ['1 ÷ 10 gaps = 0.1'] },
        { q: 'What reading does arrow A show?', a: th(S + m * 100), w: [th(S) + ' + ' + m + ' × 0.1 = ' + th(S + m * 100)] },
      ] };
    },
    core: (r) => {
      const [diff, g] = r.pick(CORE_SC), step = diff / g, S = startFor(r, diff), N = 2 * g;
      const [p, q] = twoArrows(r, N, g);
      return { q: 'Look at the scale.', diagram: scale(S, step, N, g, [{ at: p, name: 'A' }, { at: q, name: 'B' }], N >= 16 ? 84 : 60), calc: false, parts: [
        { q: 'What is each small step worth?', a: th(step), w: [th(diff) + ' ÷ ' + g + ' gaps = ' + th(step)] },
        { q: 'What readings do arrows A and B show?', a: 'A = ' + th(S + p * step) + ',  B = ' + th(S + q * step), w: ['A: ' + th(S + Math.floor(p / g) * diff) + ' + ' + p % g + ' × ' + th(step) + ' = ' + th(S + p * step), 'B: ' + th(S + Math.floor(q / g) * diff) + ' + ' + q % g + ' × ' + th(step) + ' = ' + th(S + q * step)] },
      ] };
    },
    extend: (r) => {
      const [diff, g] = r.pick(EXT_SC), step = diff / g, S = startFor(r, diff), N = 2 * g;
      const [p, q] = twoArrows(r, N, g);
      return { q: 'Look at the scale.', diagram: scale(S, step, N, g, [{ at: p, name: 'A' }, { at: q, name: 'B' }], N >= 16 ? 84 : 60), calc: false, parts: [
        { q: 'What readings do arrows A and B show?', a: 'A = ' + th(S + p * step) + ',  B = ' + th(S + q * step), w: ['One step: ' + th(diff) + ' ÷ ' + g + ' = ' + th(step), 'A: ' + th(S + Math.floor(p / g) * diff) + ' + ' + p % g + ' × ' + th(step) + ' = ' + th(S + p * step), 'B: ' + th(S + Math.floor(q / g) * diff) + ' + ' + q % g + ' × ' + th(step) + ' = ' + th(S + q * step)] },
        { q: 'What is the difference between the readings at A and B?', a: th((q - p) * step), w: [(q - p) + ' steps × ' + th(step) + ' = ' + th((q - p) * step)] },
      ] };
    },
  });

  /* ===================== 5.06.09 ===================== */
  // a value as mantissa m × 10^-e (m whole), printed exactly
  const val = (m, e) => n(m / 10 ** e);
  const mv = (m, e, k) => (k >= 0 ? val(m * 10 ** k, e) : val(m, e - k)); // multiply by 10^k

  /** 11 to 99, not a multiple of 10, so that one decimal place really shows (4.7, never 4.0) */
  const notTen = (r) => { let v; do { v = r.int(11, 99); } while (v % 10 === 0); return v; };

  topic('5.06.09', {
    title: 'Multiplying and dividing by 10, 100, 1000',
    notes: [
      '× 10, × 100, × 1000: every digit moves **1, 2 or 3 places to the left**.',
      '÷ 10, ÷ 100, ÷ 1000: every digit moves **1, 2 or 3 places to the right**.',
      'The decimal point stays still. Zeros fill any empty columns up to the point.',
      'Count the zeros in 10, 100 or 1000 to know how many places to move.',
    ],
    example: { q: 'Calculate 3.2 × 100 and 45 ÷ 1000.', steps: ['× 100: digits move 2 places left. 3 units → 3 hundreds, 2 tenths → 2 tens', 'Put a zero in the empty units column: 320', '÷ 1000: digits move 3 places right. 4 tens → 4 hundredths, 5 units → 5 thousandths', 'Put a zero in the tenths column: 0.045'], a: '320 and 0.045' },
    tips: ['Do not just add a zero: 3.2 × 10 is 32, not 3.20.', '× and ÷ undo each other: if ☐ × 1000 = 52, then ☐ = 52 ÷ 1000.'],
    support: (r) => {
      const a = notTen(r), b = r.int(11, 99), c = notTen(r); // a and c must be decimals, not 4.0
      return { q: 'Calculate', parts: [
        both({ q: val(a, 1) + ' × 10', a: val(a, 0), w: ['Digits move 1 place left'] }, { q: b + ' ÷ 100', a: val(b, 2), w: ['Digits move 2 places right'] }),
        { q: val(c, 1) + ' × 100', a: String(c * 10), w: ['Digits move 2 places left; zero in the units column'] },
      ] };
    },
    core: (r) => {
      const a = notTen(r), c = r.int(11, 99), d = r.int(1, 9); let b; do { b = r.int(11, 99); } while (b % 10 === 0);
      return { calc: false, parts: [
        both({ q: val(a, 1) + ' × 100', a: String(a * 10), w: [val(a, 1) + ' × 100: 2 places left, zero in the units: ' + a * 10] }, { q: b + ' ÷ 1000', a: val(b, 3), w: [b + ' ÷ 1000: 3 places right, zero in the tenths: ' + val(b, 3)] }, 'Calculate'),
        both({ q: '☐ × 1000 = ' + c, a: val(c, 3), w: ['Inverse: ' + c + ' ÷ 1000 = ' + val(c, 3)] }, { q: val(d, 1) + ' ÷ 10', a: val(d, 2), w: ['1 place right: ' + val(d, 2)] }, 'Find'),
      ] };
    },
    extend: (r) => {
      const a = notTen(r), kg = r.int(1001, 9999), ml = r.int(11, 999), nm = r.name();
      let x; do { x = r.int(11, 99); } while (x % 10 === 0); // must be a decimal, not 8.0
      return { calc: false, parts: [
        { q: 'Start with ' + val(a, 1) + '. Multiply by 100, then divide by 1000. What is the answer?', a: val(a, 2), w: [val(a, 1) + ' × 100 = ' + a * 10, a * 10 + ' ÷ 1000 = ' + val(a, 2)] },
        { q: 'Write ' + val(kg, 3) + ' kg in grams, and ' + ml + ' ml in litres.', a: kg + ' g;   ' + val(ml, 3) + ' litres', w: ['1 kg = 1000 g: ' + val(kg, 3) + ' × 1000 = ' + kg, '1 litre = 1000 ml: ' + ml + ' ÷ 1000 = ' + val(ml, 3)] },
        { q: nm + ' says ' + val(x, 1) + ' × 10 = ' + val(x, 1) + '0. Is ' + nm + ' right? Explain.', a: 'No. ' + val(x, 1) + '0 is the same as ' + val(x, 1) + '. The digits move 1 place left: ' + val(x, 1) + ' × 10 = ' + x + '.', w: ['A zero on the end of a decimal does not change its value.'] },
      ] };
    },
  });

  /* ===================== 5.06.10 ===================== */
  topic('5.06.10', {
    title: 'Understanding percentages',
    notes: [
      'Per cent means **out of 100**. The symbol is %.',
      '45% = {45|100} = 0.45',
      'Percentage → decimal: ÷ 100.   Decimal → percentage: × 100.',
      'The whole is 100%.',
    ],
    example: { q: '37 squares of a hundred square are shaded. Write this as a percentage, a fraction and a decimal.', steps: ['The whole square has 100 parts. 37 are shaded.', '37 out of 100 is 37%.', 'As a fraction: {37|100}. As a decimal: 0.37'], a: '37% = {37|100} = 0.37' },
    tips: ['Single-digit percentages need a zero in the tenths place: 6% = 0.06, not 0.6.', 'To find what is left, subtract from 100%.'],
    support: (r) => {
      let k; do { k = r.int(11, 89); } while (k % 10 === 0);
      return { q: 'Part of the hundred square is shaded.', diagram: hundred(k), parts: [
        { q: 'What percentage is shaded?', a: k + '%', w: [k + ' out of 100 squares'] },
        both({ q: 'Write it as a fraction.', a: raw(k, 100) }, { q: 'Write it as a decimal.', a: th(k * 10) }),
      ] };
    },
    core: (r) => {
      let p; do { p = r.int(11, 99); } while (p % 10 === 0);
      const s = r.int(1, 9);
      let red, blue; do { red = r.int(10, 45); blue = r.int(10, 45); } while (red === blue);
      const white = 100 - red - blue;
      return { calc: false, parts: [
        both({ q: 'Write ' + p + '% as a fraction and as a decimal.', a: raw(p, 100) + ' and ' + th(p * 10), w: [p + '% = ' + raw(p, 100) + ' = ' + th(p * 10)] }, { q: 'Write ' + th(s * 10) + ' as a percentage.', a: s + '%', w: [th(s * 10) + ' = ' + raw(s, 100) + ' = ' + s + '%'] }),
        { q: 'On a hundred square, ' + red + ' squares are red, ' + blue + ' are blue and the rest are white. What percentage is white? Write it as a decimal too.', a: white + '% = ' + th(white * 10), w: ['100 − ' + red + ' − ' + blue + ' = ' + white, white + ' out of 100 = ' + white + '%'] },
      ] };
    },
    extend: (r) => {
      const s = r.int(2, 9), nm = r.name();
      let a, b, c; do { a = r.int(11, 35); b = r.int(11, 35); c = r.int(5, 25); } while (a % 10 === 0 || b % 10 === 0 || new Set([a, b, c]).size < 3);
      const white = 100 - a - b - c;
      return { calc: false, parts: [
        { q: nm + ' says ' + s + '% = 0.' + s + '. Is ' + nm + ' right? Explain.', a: 'No. ' + s + '% = ' + raw(s, 100) + ' = ' + th(s * 10) + '. 0.' + s + ' is ' + s * 10 + '%.', w: [s + ' ÷ 100 = ' + th(s * 10)] },
        { q: 'A hundred square is coloured. ' + a + '% is red, ' + th(b * 10) + ' is blue, ' + raw(c, 100) + ' is green and the rest is white. What percentage is white?', a: white + '%', w: ['Blue: ' + th(b * 10) + ' = ' + b + '%,   green: ' + raw(c, 100) + ' = ' + c + '%', '100 − ' + a + ' − ' + b + ' − ' + c + ' = ' + white] },
      ] };
    },
  });

  /* ===================== 5.06.11 ===================== */
  const FACTS = [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 10], [3, 10], [7, 10], [9, 10]];
  const pc = (p, q) => p * 100 / q;

  topic('5.06.11', {
    title: 'Fraction, decimal and percentage facts',
    notes: [
      'Learn these: {1|2} = 0.5 = 50%,  {1|4} = 0.25 = 25%,  {3|4} = 0.75 = 75%',
      '{1|5} = 0.2 = 20%,   {1|10} = 0.1 = 10%',
      'Other fractions: make the denominator 100. Multiply the top and bottom by the same number.',
      'Decimal → percentage: × 100.   Percentage → decimal: ÷ 100.',
    ],
    example: { q: 'Write {7|20} as a percentage and as a decimal.', steps: ['To make the denominator 100, multiply 20 by 5.', 'Multiply the top by 5 too: 7 × 5 = 35', '{7|20} = {35|100} = 35%  and  0.35'], a: '35% and 0.35' },
    tips: ['To change a percentage into a decimal you divide by 100: 35% = 0.35.', 'To order a mix, change them all to percentages first.'],
    support: (r) => {
      const fs = r.shuffle(FACTS).slice(0, 3);
      const forms = r.shuffle([0, 1, 2]);
      const parts = fs.map(([p, q], i) => {
        const P = pc(p, q), F3 = [raw(p, q), th(P * 10), P + '%'], g = forms[i];
        const others = [0, 1, 2].filter((j) => j !== g);
        const nm = ['a fraction', 'a decimal', 'a percentage'];
        return { q: 'Write ' + F3[g] + ' as ' + nm[others[0]] + ' and as ' + nm[others[1]] + '.', a: F3.join(' = '), w: [] };
      });
      return { parts: [both(parts[0], parts[1]), parts[2]] };
    },
    core: (r) => {
      const q = r.pick([20, 25, 50, 4, 5]); let p; do { p = r.int(1, q - 1); } while (gcd(p, q) !== 1);
      const m = 100 / q, P = p * m;
      let x; do { x = r.int(12, 98); } while (gcd(x, 100) === 1 || x % 10 === 0);
      return { calc: false, parts: [
        { q: 'Write ' + raw(p, q) + ' as a percentage and as a decimal.', a: P + '% and ' + th(P * 10), w: ['× ' + m + ' on the top and bottom: ' + raw(p, q) + ' = ' + raw(P, 100), '= ' + P + '% = ' + th(P * 10)] },
        { q: 'Write ' + th(x * 10) + ' as a fraction in its simplest form.', a: simp(x, 100), w: [th(x * 10) + ' = ' + raw(x, 100) + ' = ' + simp(x, 100) + ' (÷ ' + gcd(x, 100) + ')'] },
      ] };
    },
    extend: (r) => {
      // three test scores in different forms
      const [A, B, C] = r.shuffle(['Amara', 'Ben', 'Chloe', 'Dev', 'Ella', 'Finn', 'Grace']).slice(0, 3);
      let s1, s2, s3; do { s1 = r.int(11, 19); s2 = r.int(52, 96); s3 = r.int(5, 9); } while (new Set([s1 * 5, s2, s3 * 10]).size < 3 || s2 % 10 === 0);
      const items = [{ nm: A, s: s1 + ' out of 20', v: s1 * 5, w: s1 + ' out of 20 = ' + raw(s1 * 5, 100) + ' = ' + s1 * 5 + '%' }, { nm: B, s: s2 + '%', v: s2, w: B + ': ' + s2 + '%' }, { nm: C, s: th(s3 * 100) + ' of the marks', v: s3 * 10, w: th(s3 * 100) + ' = ' + s3 * 10 + '%' }];
      const best = items.slice().sort((x, y) => y.v - x.v);
      const k = r.pick([15, 35, 45, 55, 65, 85, 12, 24, 36, 48, 64]);
      return { calc: false, parts: [
        { q: 'In a test, ' + items.map((it) => it.nm + ' scored ' + it.s).join(', ') + '. Put them in order, best score first.', a: best.map((it) => it.nm + ' (' + it.v + '%)').join(', '), w: ['Change them all to percentages:', items.map((it) => it.w).join(',   ')] },
        { q: 'Write ' + k + '% as a fraction in its simplest form.', a: simp(k, 100), w: [k + '% = ' + raw(k, 100) + ' = ' + simp(k, 100) + ' (÷ ' + gcd(k, 100) + ')'] },
      ] };
    },
  });

  /* ===================== 5.06.12 ===================== */
  /** working lines for p% of A by building from 10% and 5% (A a multiple of 20) */
  const pctW = (p, A) => {
    const t10 = A / 10, tens = Math.floor(p / 10), five = p % 10 === 5;
    const w = ['10% of ' + A + ' = ' + A + ' ÷ 10 = ' + n(t10)];
    if (tens > 1) w.push(p - (five ? 5 : 0) + '% = ' + tens + ' × ' + n(t10) + ' = ' + n(tens * t10));
    if (five) w.push('5% = half of 10% = ' + n(t10 / 2));
    if (five && tens > 0) w.push(p + '% = ' + n(tens * t10) + ' + ' + n(t10 / 2) + ' = ' + n(p * A / 100));
    return w;
  };

  topic('5.06.12', {
    title: 'Finding a percentage of an amount',
    notes: [
      '10% = ÷ 10      1% = ÷ 100      50% = ÷ 2      25% = ÷ 4',
      '5% is half of 10%.',
      'Build other percentages from these: 35% = 10% + 10% + 10% + 5%.',
      '99% = 100% − 1%.',
    ],
    example: { q: 'Find 35% of 140.', steps: ['10% of 140 = 140 ÷ 10 = 14', '30% = 3 × 14 = 42', '5% = half of 10% = 14 ÷ 2 = 7', '35% = 42 + 7 = 49'], a: '49' },
    tips: ['5% is half of 10%, not double it.', 'Check: 50% should be half the amount, so 35% must be less than half.'],
    support: (r) => {
      const A = r.int(11, 99) * 10, B = r.int(5, 30) * 4;
      return { q: 'Find', parts: [
        both({ q: '10% of ' + A, a: n(A / 10), w: [A + ' ÷ 10 = ' + A / 10] }, { q: '50% of ' + B, a: n(B / 2), w: [B + ' ÷ 2 = ' + B / 2] }),
        { q: '25% of ' + B, a: n(B / 4), w: [B + ' ÷ 4 = ' + B / 4] },
      ] };
    },
    core: (r) => {
      const p = r.pick([15, 35, 45, 65, 85]), A = r.int(3, 20) * 20;
      const q = r.pick([20, 30, 40, 60, 70]), B = r.int(3, 30) * 10;
      return { calc: false, parts: [
        { q: 'Find ' + p + '% of ' + A + '.', a: n(p * A / 100), w: pctW(p, A) },
        { q: 'Find ' + q + '% of £' + B + '.', a: '£' + n(q * B / 100), w: pctW(q, B) },
      ] };
    },
    extend: (r) => {
      let p1, A1, p2, A2; do { p1 = r.pick([15, 35, 45, 65]); A1 = r.int(2, 10) * 20; p2 = r.pick([20, 30, 40, 60]); A2 = r.int(2, 15) * 10; } while (p1 * A1 === p2 * A2);
      const v1 = p1 * A1 / 100, v2 = p2 * A2 / 100;
      const C = r.int(2, 9) * 100;
      return { calc: false, parts: [
        { q: 'Which is bigger:   ' + p1 + '% of ' + A1 + '   or   ' + p2 + '% of ' + A2 + '?   Show your working.', a: (v1 > v2 ? p1 + '% of ' + A1 : p2 + '% of ' + A2) + ' (' + n(v1) + ' and ' + n(v2) + ')', w: [pctW(p1, A1).join(';   '), pctW(p2, A2).join(';   '), n(v1 > v2 ? v1 : v2) + ' is bigger than ' + n(v1 > v2 ? v2 : v1)] },
        { q: 'Find 99% of ' + C + '.', a: n(C * 0.99), w: ['1% of ' + C + ' = ' + C + ' ÷ 100 = ' + C / 100, '99% = 100% − 1% = ' + C + ' − ' + C / 100 + ' = ' + n(C - C / 100)] },
      ] };
    },
  });

  /* ===================== 5.06.13 ===================== */
  topic('5.06.13', {
    title: 'Fraction, decimal and percentage problems',
    notes: [
      'To compare amounts, change them to the **same form** (all percentages is often easiest).',
      'Fraction of an amount: divide by the denominator, multiply by the numerator.',
      'Sale price = original price − amount saved (the **discount**).',
      'Key facts: {1|4} = 25%,  {1|5} = 20%,  {1|10} = 10%',
    ],
    example: { q: 'A bike costs £80. Shop A takes 15% off. Shop B takes {1|5} off. Which is the better deal?', steps: ['Shop A: 10% = £8, 5% = £4, so 15% = £12. £80 − £12 = £68', 'Shop B: {1|5} of £80 = 80 ÷ 5 = £16. £80 − £16 = £64', 'Compare: £64 < £68'], a: 'Shop B is cheaper, by £4' },
    tips: ['After finding the discount, subtract it from the original price to get the sale price.', '"Change" is the money given back: note − amount paid.'],
    support: (r) => {
      const [p, q] = r.pick([[2, 5], [3, 5], [1, 4], [3, 4], [1, 3], [2, 3], [1, 6], [5, 6]]), N = q * r.int(4, 6);
      const out = r.pick([20, 25, 50]), sc = r.int(Math.ceil(out / 2), out - 1), m = 100 / out;
      const nm = r.name();
      return { calc: false, parts: [
        { q: 'In a class of ' + N + ' pupils, ' + raw(p, q) + ' walk to school. How many pupils walk?', a: String(p * N / q), w: [N + ' ÷ ' + q + ' = ' + N / q + ',  ' + N / q + ' × ' + p + ' = ' + p * N / q] },
        { q: nm + ' scored ' + sc + ' out of ' + out + ' in a test. What percentage is this?', a: sc * m + '%', w: [raw(sc, out) + ' = ' + raw(sc * m, 100) + ' (× ' + m + ')'] },
      ] };
    },
    core: (r) => {
      const d = r.pick([10, 20, 25, 50, 5]), P = r.int(2, 9) * 20, save = P * d / 100, sale = P - save;
      // one note up to £50 (the biggest UK note); above that, pay with £50 notes
      const k50 = Math.floor(sale / 50) + 1, note = sale < 50 ? [10, 20, 50].find((x) => x > sale) : 50 * k50, nm = r.name();
      const paid = sale < 50 ? 'a £' + note + ' note' : ['', '', 'two', 'three', 'four'][k50] + ' £50 notes';
      const [p, q] = r.pick([[1, 4], [1, 5], [3, 10], [2, 5], [3, 4]]); const T = q * r.int(3, 12), share = p * T / q;
      return { calc: false, parts: [
        { q: 'A jacket costs £' + P + '. In a sale there is ' + d + '% off. ' + nm + ' pays with ' + paid + '. How much change does ' + nm + ' get?', a: '£' + n(note - sale), w: [d + '% of £' + P + ' = £' + n(save), 'Sale price: £' + P + ' − £' + n(save) + ' = £' + n(sale), (sale < 50 ? '' : k50 + ' × £50 = £' + note + '.  ') + 'Change: £' + note + ' − £' + n(sale) + ' = £' + n(note - sale)] },
        { q: raw(p, q) + ' of ' + T + ' cakes are chocolate. What percentage is this? How many cakes are chocolate?', a: pc(p, q) + '%;  ' + share + ' cakes', w: [raw(p, q) + ' = ' + pc(p, q) + '%', T + ' ÷ ' + q + ' × ' + p + ' = ' + share] },
      ] };
    },
    extend: (r) => {
      let pa, q, P, A, B;
      do { pa = r.pick([10, 15, 20, 25, 30, 35]); q = r.pick([3, 4, 5, 10]); P = r.int(3, 12) * 60; A = P - P * pa / 100; B = P - P / q; } while (A === B);
      const nm = r.name(), [m1, m2] = r.shuffle(['Ella', 'Finn', 'Grace', 'Hari', 'Isla', 'Kai']).slice(0, 2);
      let s1, s2; do { s1 = r.int(11, 24); s2 = r.int(45, 95); } while (s1 * 4 === s2 || s2 % 5 !== 0);
      return { calc: false, parts: [
        { q: 'A bike costs £' + P + '. Shop A takes ' + pa + '% off. Shop B takes ' + raw(1, q) + ' off. Which shop is cheaper, and by how much?', a: 'Shop ' + (A < B ? 'A' : 'B') + ', by £' + n(Math.abs(A - B)) + ' (A £' + n(A) + ', B £' + n(B) + ')', w: ['A: ' + pa + '% of £' + P + ' = £' + n(P * pa / 100) + ', so £' + P + ' − £' + n(P * pa / 100) + ' = £' + n(A), 'B: ' + raw(1, q) + ' of £' + P + ' = £' + n(P / q) + ', so £' + P + ' − £' + n(P / q) + ' = £' + n(B), 'Difference: £' + n(Math.abs(A - B))] },
        { q: m1 + ' scored ' + s1 + ' out of 25 in a test. ' + m2 + ' scored ' + s2 + '% in the same test. Who did better? Show how you know.', a: (s1 * 4 > s2 ? m1 : m2) + ' (' + m1 + ' ' + s1 * 4 + '%, ' + m2 + ' ' + s2 + '%)', w: [raw(s1, 25) + ' = ' + raw(s1 * 4, 100) + ' = ' + s1 * 4 + '% (× 4)', 'Compare ' + s1 * 4 + '% with ' + s2 + '%'] },
      ] };
    },
  });
})();
