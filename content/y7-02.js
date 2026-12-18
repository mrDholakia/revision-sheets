/* Year 7 · Unit 7.02 Significant Figures and Decimal Places */
(function () {
  const { fmt: F } = RS;
  /* keep numbers such as 26 500 or 4 000 000 on one line: the spaces between digit groups become non-breaking */
  const keep = (v) => (typeof v === 'string' ? v.replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0') : Array.isArray(v) ? v.map(keep)
    : v && typeof v === 'object' ? Object.assign({}, v, ...['q', 'a', 'w', 'steps', 'parts'].filter((k) => v[k] != null).map((k) => ({ [k]: keep(v[k]) }))) : v);
  const topic = (code, d) => {
    const t = Object.assign({}, d, { notes: keep(d.notes), tips: keep(d.tips), example: keep(d.example) });
    for (const l of ['support', 'core', 'extend']) if (typeof d[l] === 'function') t[l] = (...a) => keep(d[l](...a));
    return RS.topic(code, t);
  };
  const n = F.n;

  /* ---------- number helpers (integer arithmetic so rounding is exact) ---------- */
  /** whole number, with a space every 3 digits from 10 000 up */
  const big = (v) => (Math.abs(v) >= 10000 ? F.n(v, { sep: true }) : String(v));
  /** the number R × 10^E written out in full, keeping any final zeros of a decimal */
  const fmtME = (R, E) => {
    if (E >= 0) return big(R * 10 ** E);
    const s = String(R).padStart(-E + 1, '0');
    return big(+s.slice(0, s.length + E)) + '.' + s.slice(s.length + E);
  };
  /** drop final zeros of a decimal (for numbers given in a question) */
  const norm = (R, E) => { while (E < 0 && R % 10 === 0) { R /= 10; E++; } return [R, E]; };
  const show = (R, E) => fmtME(...norm(R, E));
  const ud = (d) => (d >= 5 ? 'so round up' : 'so round down');
  const PLACE = { 10: 'tens', 100: 'hundreds', 1000: 'thousands', 10000: 'ten thousands', 100000: 'hundred thousands', 1000000: 'millions' };
  const PNAME = { 10: '10', 100: '100', 1000: '1000', 10000: '10 000', 100000: '100 000' };
  const ORD = ['', '1st', '2nd', '3rd', '4th'];

  /** round a whole number v to the nearest p */
  const rp = (v, p) => {
    const d = Math.floor(v / p) % 10, nx = Math.floor(v / (p / 10)) % 10, res = Math.round(v / p) * p;
    return { res, s: big(res), w: ['The ' + PLACE[p] + ' digit is ' + d + '. The next digit is ' + nx + ', ' + ud(nx) + '.', 'Fill with zeros: ' + big(res)] };
  };
  /** round M × 10^-k to j decimal places */
  const rdp = (M, k, j) => {
    const res = Math.round(M / 10 ** (k - j)), nx = Math.floor(M / 10 ** (k - j - 1)) % 10;
    return { s: fmtME(res, -j), w: ['The digit after the ' + ORD[j] + ' decimal place is ' + nx + ', ' + ud(nx) + '.'] };
  };
  /** round M × 10^e to s significant figures */
  const rsf = (M, e, s) => {
    const L = String(M).length, drop = L - s, nx = Math.floor(M / 10 ** (drop - 1)) % 10;
    let R = Math.round(M / 10 ** drop), E = e + drop;
    if (String(R).length > s && E < 0) { R /= 10; E++; }
    return { s: fmtME(R, E), nx, w: ['First s.f. is the ' + String(M)[0] + '. The digit after the ' + ORD[s] + ' s.f. is ' + nx + ', ' + ud(nx) + '.'] };
  };
  /** random integer with exactly L digits whose last digit is not 0 */
  const digits = (r, L) => { let v; do { v = r.int(10 ** (L - 1), 10 ** L - 1); } while (v % 10 === 0); return v; };
  /** count significant figures of a number written as a string */
  const sfCount = (str) => {
    const s = str.replace(/ /g, '');
    if (s.includes('.')) return s.replace('.', '').replace(/^0+/, '').length;
    return s.replace(/^0+/, '').replace(/0+$/, '').length;
  };

  /* number strings for counting significant figures */
  const sfNum = (r, type) => {
    const d = () => r.int(1, 9);
    switch (type) {
      case 'mid': return r.pick([d() + '0' + d(), d() + '' + d() + '0' + d(), d() + '0' + r.int(0, 9) + d(), d() + '00' + d()]);   // 4062
      case 'lead': return '0.0' + r.pick(['', '0']) + r.pick([d() + '' + d(), d() + '0' + d(), d() + '' + d() + d()]);           // 0.0305
      case 'whole': { const a = d(), b = d(), c = d(); return r.pick([a + '0 ' + b + '0' + c, a + '' + b + ' 00' + c, a + '0 0' + b + c, a + '' + b + ' 0' + c + d()]); } // 30 405, 12 003 (no zeros at the end: the school only counts zeros between digits)
      case 'trail': return r.pick([d() + '.' + d() + '0', d() + '.' + r.int(0, 9) + '00', '0.' + d() + d() + '00', d() + d() + '.0']); // 7.10
      default: return '0.0' + d() + '0' + d() + '0';                                                                                 // 0.04080
    }
  };
  const sfWhy = (s) => {
    if (/^0\./.test(s)) return 'Start counting at the first non-zero digit; zeros at the front do not count' + (/0/.test(s.replace(/^0\.0*/, '')) ? ', but zeros after it do' : '');
    if (/\.\d*0$/.test(s)) return 'Zeros at the end of a decimal count';
    if (/0$/.test(s)) return 'Zeros at the end of a whole number are place holders, so they do not count' + (/0[1-9]/.test(s) ? ', but the zero between non-zero digits does' : '');
    return 'Zeros between non-zero digits count';
  };

  /** an "actual" 3 s.f. value that rounds to d × 10^k to 1 s.f.; dir −1 = below, +1 = above, 0 = either */
  const near = (r, d, k, dir = 0) => {
    let del; do { del = dir < 0 ? -r.int(1, 40) : dir > 0 || d === 1 ? r.int(1, 40) : r.int(-40, 40); } while (del % 10 === 0);
    return show(d * 100 + del, k - 2);
  };
  const v1 = (d, k) => fmtME(d, k);   // the 1 s.f. value as text

  topic('7.02.01', {
    title: 'Rounding to powers of 10',
    notes: [
      'Find the column you are rounding to, then look at the **next digit**.',
      '**5 or more**: round up (the digit goes up by 1). **4 or less**: round down (the digit stays the same).',
      'Fill the places after it with **zeros**: they are place holders.',
      'The halfway value rounds up: 2550 to the nearest 100 is 2600.',
    ],
    example: { q: 'Round 4862 to the nearest 100.', steps: ['The hundreds digit is 8', 'The next digit is 6. That is 5 or more, so round up: 8 becomes 9', 'Fill the tens and ones with zeros'], a: '4900' },
    tips: ['Rounding down keeps the digit: 6743 to the nearest 100 is 6700, not 6600.', 'Keep the size of the number: 26 519 to the nearest 100 is 26 500, not 265.'],
    support: (r) => {
      const a = digits(r, 4), b = digits(r, 5), c = digits(r, 5);
      const A = rp(a, 10), B = rp(b, 100), C = rp(c, 1000);
      return { calc: false, q: 'Round', parts: [
        { q: big(a) + ' to the nearest 10', a: A.s, w: A.w.slice(0, 1) },
        { q: big(b) + ' to the nearest 100', a: B.s, w: B.w.slice(0, 1) },
        { q: big(c) + ' to the nearest 1000', a: C.s, w: C.w.slice(0, 1) },
      ] };
    },
    core: (r) => {
      const a = digits(r, 6), b = digits(r, 7), A = rp(a, 1000), B = rp(b, 10000), X = r.int(12, 98) * 100;
      return { calc: false, parts: [
        { q: 'Round ' + big(a) + ' to the nearest 1000.', a: A.s, w: A.w },
        { q: 'Round ' + big(b) + ' to the nearest 10 000.', a: B.s, w: B.w },
        { q: 'Write the smallest and the largest whole numbers that round to ' + big(X) + ' to the nearest 100.', a: big(X - 50) + ' and ' + big(X + 49), w: ['Halfway down to the next 100 below is ' + big(X - 50) + ' (rounds up)', big(X + 50) + ' would round up, so the largest is ' + big(X + 49)] },
      ] };
    },
    extend: (r) => {
      const p = r.pick([100, 1000, 10000]), B = r.int(2, 9) * 10 * p + r.pick([0, 10 * p * r.int(1, 9) * 10]);
      const v = B - r.int(1, p / 2 - 1), R = rp(v, p);
      let w; do { w = digits(r, 4); } while (Math.floor(w / 10) % 10 > 4 || Math.floor(w / 100) % 10 === 0);
      const right = Math.round(w / 100) * 100, wrong = right - 100;
      const C = r.int(12, 60) * 1000;
      return { calc: false, parts: [
        { q: 'Round ' + big(v) + ' to the nearest ' + PNAME[p] + '.', a: R.s, w: [R.w[0], 'The 9 becomes 10, so carry 1 into the next column: ' + R.s] },
        { q: r.name() + ' says ' + big(w) + ' to the nearest 100 is ' + big(wrong) + '. Explain the mistake.', a: 'They took 1 off the hundreds digit. The next digit is ' + Math.floor(w / 10) % 10 + ', so round down: the hundreds digit stays the same, giving ' + big(right) + '.', w: ['Rounding down does not take 1 off the digit'] },
        { q: 'A crowd is ' + big(C) + ', to the nearest 1000. Write the smallest and largest it could be.', a: big(C - 500) + ' and ' + big(C + 499), w: ['Smallest: ' + big(C) + ' − 500 = ' + big(C - 500), 'Largest whole number: ' + big(C + 500) + ' − 1 = ' + big(C + 499)] },
      ] };
    },
  });

  topic('7.02.02', {
    title: 'Rounding to decimal places',
    notes: [
      'Decimal places (d.p.) are counted **after the decimal point**.',
      'To round to 2 d.p., look at the **3rd** decimal digit: 5 or more rounds up.',
      '**Keep final zeros**: 7.4962 to 2 d.p. is 7.50. The zero shows the accuracy.',
      'Rounding up a 9 carries into the next column: 9.96 to 1 d.p. is 10.0.',
    ],
    example: { q: 'Round 7.4962 to 2 decimal places.', steps: ['The 2nd decimal place digit is 9', 'The digit after it is 6: 5 or more, so round up. 7.49 becomes 7.50', 'Keep the final zero so the answer has 2 d.p.'], a: '7.50' },
    tips: ['Write the final zero: 7.50, not 7.5.', 'Always look at the digit in the **original** number. Do not round twice.'],
    support: (r) => {
      const M1 = digits(r, 4), M2 = digits(r, 5), A = rdp(M1, 3, 1), B = rdp(M2, 3, 2);
      return { calc: false, parts: [
        { q: 'Round ' + show(M1, -3) + ' to 1 decimal place.', a: A.s, w: A.w },
        { q: 'Round ' + show(M2, -3) + ' to 2 decimal places.', a: B.s, w: B.w },
      ] };
    },
    core: (r) => {
      const M1 = digits(r, 4), A = rdp(M1, 3, 1);
      let M2, B; do { M2 = r.int(1, 30) * 10000 + r.int(0, 9) * 1000 + 900 + r.int(50, 99); B = rdp(M2, 4, 2); } while (!/0$/.test(B.s));
      const M3 = r.int(1, 9) * 1000 + 900 + r.int(50, 99), C = rdp(M3, 5, 3);
      return { calc: false, q: 'Round', parts: [
        { q: show(M1, -3) + ' to 1 d.p.', a: A.s, w: A.w },
        { q: show(M2, -4) + ' to 2 d.p.', a: B.s, w: B.w.concat(['Keep the final zero: ' + B.s]) },
        { q: show(M3, -5) + ' to 3 d.p.', a: C.s, w: C.w.concat(['Keep the final zero: ' + C.s]) },
      ] };
    },
    extend: (r) => {
      const w9 = r.int(1, 19), M1 = (w9 * 10 + 9) * 100 + r.int(5, 9) * 10 + r.int(1, 9), A = rdp(M1, 3, 1);
      const L = r.int(21, 149), [noun, unit] = r.pick([['length', ' cm'], ['length', ' m'], ['mass', ' kg']]), Ls = n(L / 10, { dp: 1 });
      const a = r.int(1, 9), d = r.int(0, 8), third = r.int(5, 9), M3 = a * 1000 + d * 100 + 40 + third;
      return { calc: false, parts: [
        { q: 'Round ' + show(M1, -3) + ' to 1 decimal place.', a: A.s, w: A.w.concat(['The 9 becomes 10, so carry 1: ' + A.s]) },
        { q: 'A ' + noun + ' is ' + Ls + unit + ', correct to 1 decimal place. Write the smallest and the largest (upper bound) it could be.', a: 'Smallest ' + n((L * 10 - 5) / 100, { dp: 2 }) + unit + ', largest ' + n((L * 10 + 5) / 100, { dp: 2 }) + unit, w: ['Half of 0.1 is 0.05', Ls + ' − 0.05 and ' + Ls + ' + 0.05'] },
        { q: r.name() + ' rounds ' + show(M3, -3) + ' to 1 d.p. like this: ' + show(M3, -3) + ' → ' + a + '.' + d + '5 → ' + a + '.' + (d + 1) + '. Explain the mistake.', a: 'They rounded twice. The digit after the 1st d.p. is 4, so round down: ' + a + '.' + d, w: ['Look at the original number: ' + show(M3, -3)] },
      ] };
    },
  });

  topic('7.02.03', {
    title: 'Counting significant figures',
    notes: [
      'Start counting at the **first non-zero digit**.',
      'Zeros at the **start** of a decimal never count: 0.0072 has 2 s.f.',
      'Zeros **between** non-zero digits always count: 3.05 has 3 s.f.',
      'Zeros at the **end of a decimal** count: 2.50 has 3 s.f.',
    ],
    example: { q: 'How many significant figures does 0.04080 have?', steps: ['Start counting at the first non-zero digit, 4', 'Count 4, 0, 8 and the final 0: zeros after the 4 count'], a: '4 significant figures' },
    tips: ['The zeros in 0.004 are place holders. They are never significant.', '7.10 has 3 s.f., but 7.1 has 2 s.f.: the final zero shows extra accuracy.'],
    support: (r) => {
      const nums = [sfNum(r, 'lead'), sfNum(r, 'trail')];
      nums.splice(r.int(0, 2), 0, sfNum(r, r.chance(0.6) ? 'whole' : 'mid'));
      return { calc: false, q: 'How many significant figures does each number have?', parts: nums.map((s) => ({ q: s, a: String(sfCount(s)), w: [sfWhy(s)] })) };
    },
    core: (r) => {
      const nums = r.shuffle([sfNum(r, 'mid'), sfNum(r, 'lead'), sfNum(r, 'trail'), sfNum(r, 'mix'), sfNum(r, 'whole')]);
      return { calc: false, q: 'How many significant figures does each number have?\n' + nums.map((s, i) => '(' + 'abcde'[i] + ') ' + s).join('      '), a: nums.map((s, i) => '(' + 'abcde'[i] + ') ' + sfCount(s)).join('   '), w: nums.map((s, i) => '(' + 'abcde'[i] + ') ' + sfWhy(s)) };
    },
    extend: (r) => {
      const z = r.int(2, 3), d1 = r.int(1, 9), d2 = r.int(1, 9), d3 = r.int(1, 9);
      const x = '0.' + '0'.repeat(z) + d1 + d2 + d3;
      let list, three; do { list = [sfNum(r, 'mid'), sfNum(r, 'lead'), sfNum(r, 'trail'), sfNum(r, 'mix'), sfNum(r, 'whole')]; three = list.filter((s) => sfCount(s) === 3); } while (three.length < 1 || three.length > 2 || new Set(list).size < 5);
      list = r.shuffle(list);
      const tom = r.pick(['0.00' + d1 + '00', '0.0' + d1 + '0', d1 + '.00']), tc = sfCount(tom);
      if (r.chance(0.4)) {
        // a whole number with zeros between its digits
        const wn = r.pick([d1 + '0 ' + d2 + '0' + d3, d1 + '00' + d2, d1 + '0 0' + d2 + d3, d1 + '' + d2 + ' 00' + d3]), wc = sfCount(wn), nz = wn.replace(/[ 0]/g, '').length;
        return { calc: false, parts: [
          { q: 'What is the 2nd significant figure of ' + x + '?', a: String(d2), w: ['The 1st s.f. is ' + d1 + ' (the first non-zero digit), the 2nd is ' + d2] },
          { q: 'Which of these numbers have exactly 3 significant figures?   ' + list.join(',   '), a: list.filter((s) => sfCount(s) === 3).join(' and '), w: list.map((s) => s + ' has ' + sfCount(s) + ' s.f.') },
          { q: r.name() + ' says ' + wn + ' has ' + nz + ' significant figures. Explain why this is wrong.', a: 'It has ' + wc + ' s.f.: zeros between non-zero digits always count', w: ['Count every digit from ' + d1 + ' to the last digit: ' + wn.replace(/ /g, '').split('').join(', ')] },
        ] };
      }
      return { calc: false, parts: [
        { q: 'What is the 2nd significant figure of ' + x + '?', a: String(d2), w: ['The 1st s.f. is ' + d1 + ' (the first non-zero digit), the 2nd is ' + d2] },
        { q: 'Which of these numbers have exactly 3 significant figures?   ' + list.join(',   '), a: list.filter((s) => sfCount(s) === 3).join(' and '), w: list.map((s) => s + ' has ' + sfCount(s) + ' s.f.') },
        { q: r.name() + ' says ' + tom + ' has 1 significant figure. Explain why this is wrong.', a: 'It has ' + tc + ' s.f.: ' + (tom.endsWith('00') ? 'the zeros after the ' + d1 + ' are at the end of a decimal, so they count' : 'the zero after the ' + d1 + ' is at the end of a decimal, so it counts'), w: [tom.startsWith('0') ? 'The zeros in front of the ' + d1 + ' do not count' : 'Count from the ' + d1] },
      ] };
    },
  });

  topic('7.02.04', {
    title: 'Rounding to significant figures',
    notes: [
      'Count significant figures from the **first non-zero digit**, then look at the **next digit**.',
      '**Large numbers** keep their size with place holder zeros: 52 684 → 53 000 (2 s.f.).',
      '**Small decimals** need no zeros after the last s.f.: 0.0038472 → 0.0038 (2 s.f.).',
      'Sometimes a zero must be written to show the accuracy: 0.0605 → 0.061, 0.04973 → 0.050 (2 s.f.).',
    ],
    example: { q: 'Round 52 684 and 0.0038472 to 2 significant figures.', steps: ['52 684: after 5 2 the next digit is 6, so round up to 53 000', '0.0038472: after 3 8 the next digit is 4, so round down to 0.0038'], a: '53 000 and 0.0038' },
    tips: ['Large numbers keep their size: 52 684 to 2 s.f. is 53 000, not 53.', 'Zeros at the front of a decimal are not counted, but they must still be written.'],
    support: (r) => {
      const a = digits(r, 4), b = digits(r, 5), c = digits(r, 3), z = r.int(1, 2);
      const A = rsf(a, 0, 1), B = rsf(b, 0, 2), C = rsf(c, -(z + 3), 1);
      return { calc: false, q: 'Round', parts: [
        { q: big(a) + ' to 1 significant figure', a: A.s, w: A.w },
        { q: big(b) + ' to 2 significant figures', a: B.s, w: B.w },
        { q: show(c, -(z + 3)) + ' to 1 significant figure', a: C.s, w: C.w },
      ] };
    },
    core: (r) => {
      const a = digits(r, 7), b = digits(r, 4), c = digits(r, 4), d = digits(r, 5);
      const A = rsf(a, 0, 2), B = rsf(b, -6, 1), C = rsf(c, -1, 3), D = rsf(d, -4, 3);
      return { calc: false, q: 'Round\n(a) ' + big(a) + ' to 2 s.f.     (b) ' + show(b, -6) + ' to 1 s.f.     (c) ' + show(c, -1) + ' to 3 s.f.     (d) ' + show(d, -4) + ' to 3 s.f.', a: '(a) ' + A.s + '   (b) ' + B.s + '   (c) ' + C.s + '   (d) ' + D.s, w: ['(a) ' + A.w[0], '(b) ' + B.w[0], '(c) ' + C.w[0], '(d) ' + D.w[0]] };
    },
    extend: (r) => {
      const a = digits(r, 4), A = rsf(a, -7, 2);
      const f = r.int(1, 8), b = (f * 10 + 9) * 1000 + r.int(5, 9) * 100 + r.int(0, 9) * 10 + r.int(1, 9), B = rsf(b, 0, 2);
      const d = r.int(2, 9), k = r.pick([3, 4]), X = d * 10 ** k, h = 5 * 10 ** (k - 1);
      return { calc: false, parts: [
        { q: 'Round ' + show(a, -7) + ' to 2 significant figures.', a: A.s, w: A.w },
        { q: 'Round ' + big(b) + ' to 2 significant figures.', a: B.s, w: B.w.concat([String(f) + '9 rounds up to ' + (f * 10 + 10) + ', then fill with zeros']) },
        { q: 'The number of people at a festival is ' + big(X) + ', correct to 1 s.f. Write the smallest and the largest whole number it could be.', a: big(X - h) + ' and ' + big(X + h - 1), w: ['Halfway values: ' + big(X - h) + ' rounds up to ' + big(X), big(X + h) + ' would round to ' + big(X + 2 * h) + ', so the largest is ' + big(X + h - 1)] },
      ] };
    },
  });

  topic('7.02.05', {
    title: 'Rounding and estimation',
    notes: [
      'To **estimate**, round every number to **1 significant figure** first, then calculate.',
      'Write the rounded calculation down so the method can be seen.',
      'Dividing by 0.5 doubles: 180 ÷ 0.5 = 360. Dividing by 0.2 is the same as × 5.',
      'Use an estimate to **check** a calculator answer is sensible.',
    ],
    example: { q: 'Estimate the value of {61.8 × 3.07|0.48}', steps: ['Round each number to 1 s.f.: {60 × 3|0.5}', '60 × 3 = 180', '180 ÷ 0.5 = 360'], a: 'About 360 (a calculator gives 395.26…)' },
    tips: ['Round to 1 s.f. **first**. Do not work out the exact answer and then round it.', 'When multiplying, if every number is rounded up the estimate is too big. When dividing, rounding up the number you divide by makes the estimate smaller.'],
    support: (r) => {
      const a = r.int(2, 9), b = r.int(2, 9), A = near(r, a, 1), B = near(r, b, 1);
      let c, d, q; do { c = r.int(2, 9); d = r.int(2, 9); q = (c * 100) / (d * 10); } while (!Number.isInteger(q) || q < 2);
      const C = near(r, c, 2), D = near(r, d, 1);
      return { calc: false, q: 'Estimate the answer by rounding each number to 1 significant figure.', parts: [
        { q: A + ' × ' + B, a: big(a * b * 100), w: [a * 10 + ' × ' + b * 10 + ' = ' + big(a * b * 100)] },
        { q: C + ' ÷ ' + D, a: String(q), w: [c * 100 + ' ÷ ' + d * 10 + ' = ' + q] },
      ] };
    },
    core: (r) => {
      if (r.chance(0.5)) {
        let a, ka, b, kb, c, kc, res, tries = 0;
        do {
          a = r.int(2, 9); ka = r.int(1, 2); b = r.int(2, 9); kb = r.int(0, 1); c = r.pick([1, 2, 4, 5]); kc = r.pick([-1, 0, 1]);
          res = (a * 10 ** ka * b * 10 ** kb) / (c * 10 ** kc); tries++;
        } while ((Math.abs(res - Math.round(res)) > 1e-9 || res < 10 || String(Math.round(res)).replace(/0+$/, '').length > 2) && tries < 500);
        if (tries >= 500) { a = 5; ka = 1; b = 6; kb = 0; c = 2; kc = -1; res = 1500; }
        const top = F.round(a * 10 ** ka * b * 10 ** kb, 4), cv = v1(c, kc);
        return { calc: false, q: 'Estimate the value of this calculation by rounding each number to 1 significant figure. Show your rounded numbers.\n{' + near(r, a, ka) + ' × ' + near(r, b, kb) + '|' + near(r, c, kc) + '}', a: big(Math.round(res)), w: ['Rounded: {' + v1(a, ka) + ' × ' + v1(b, kb) + '|' + cv + '}', v1(a, ka) + ' × ' + v1(b, kb) + ' = ' + big(top), big(top) + ' ÷ ' + cv + ' = ' + big(Math.round(res))] };
      }
      const a = r.int(2, 9), b = r.int(2, 9), kb = r.int(1, 2);
      return { calc: false, q: 'Estimate the value of ' + near(r, a, 0) + '^2 × ' + near(r, b, kb) + '. Show your rounded numbers.', a: big(a * a * b * 10 ** kb), w: ['Rounded: ' + a + '^2 × ' + v1(b, kb), a + '^2 = ' + a * a, a * a + ' × ' + v1(b, kb) + ' = ' + big(a * a * b * 10 ** kb)] };
    },
    extend: (r) => {
      const a = r.int(2, 9), b = r.int(2, 9), A = near(r, a, -1), B = near(r, b, 1);
      const trueV = F.round(parseFloat(A) * parseFloat(B), 6), wrong = F.round(trueV * 10, 6), est = F.round(a * b, 2);
      const rows = r.int(2, 4), seats = r.int(3, 6), price = r.int(2, 4);
      const R = rows * 10 - r.int(1, 4), S = seats * 10 - r.int(1, 4), P = price * 10 - r.pick([0.5, 0.25, 0.01]);
      const E = rows * seats * price * 1000;
      return { calc: false, parts: [
        { q: r.name() + ' says ' + A + ' × ' + B + ' = ' + n(wrong) + '. Use estimation to explain why this must be wrong.', a: 'Estimate: 0.' + a + ' × ' + b * 10 + ' = ' + n(est) + ', so the answer should be about ' + n(est) + ', but ' + n(wrong) + ' is about 10 times too big', w: ['Round to 1 s.f.: ' + A + ' ≈ 0.' + a + ',  ' + B + ' ≈ ' + b * 10] },
        { q: 'A hall has ' + R + ' rows of ' + S + ' seats. Tickets cost ' + F.money(P) + '. Estimate the money taken if every seat is sold. Is your estimate bigger or smaller than the true amount? Explain.', a: '£' + big(E) + '. Bigger: every number was rounded up', w: [rows * 10 + ' × ' + seats * 10 + ' × £' + price * 10 + ' = £' + big(E), R + ' → ' + rows * 10 + ',  ' + S + ' → ' + seats * 10 + ',  ' + F.money(P) + ' → £' + price * 10 + ': all rounded up'] },
      ] };
    },
  });
})();
