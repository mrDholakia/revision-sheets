/* Quick test and Spot the mistake · Year 7 · Unit 7.01 Fraction Calculations with Mixed Numbers */
(function () {
  const { play, maybe, fmt: F } = RS;
  const gcd = F.gcd, lcm = F.lcm, mx = F.mixed;
  const raw = (a, b) => '{' + a + '|' + b + '}';
  /** proper fraction [p, q] in simplest form */
  const prop = (r, qs) => { const q = r.pick(qs); let p; do { p = r.int(1, q - 1); } while (gcd(p, q) !== 1); return [p, q]; };
  /** mixed number { w, p, q, N, s, imp }: 3{2|5} = {17|5} */
  const mk = (w, p, q) => ({ w, p, q, N: w * q + p, s: w + raw(p, q), imp: raw(w * q + p, q), bad: w * p + q }); // bad: whole × numerator + denominator
  const mixed = (r, lo, hi, qs) => { const [p, q] = prop(r, qs); return mk(r.int(lo, hi), p, q); };
  const simplest = '\nGive your answer in its simplest form.';
  const over = (n, d) => (d === 1 ? String(n) : raw(n, d));
  const via = (n, d) => { const m = mx(n, d); return over(n, d) === m ? m : raw(n, d) + ' = ' + m; }; // {10|12} = {5|6}
  /** {a|b} × {c|d} worked out by cancelling first, as in the notes */
  const mul = (a, b, c, d) => {
    const g = gcd(a, d), h = gcd(c, b), A = a / g, D = d / g, C = c / h, B = b / h;
    return `${raw(a, b)} × ${raw(c, d)}${g * h > 1 && C * D > 1 && A * B > 1 ? ` = ${raw(A, B)} × ${raw(C, D)}` : ''} = ${via(A * C, B * D)}`;
  };
  const wholes = (n, d) => Math.floor(n / d);

  /* ---------- 7.01.01 Fractions, decimals and percentages ---------- */
  const EASY = [[1, 5], [3, 20], [7, 20], [9, 20], [1, 4], [3, 4], [2, 5], [3, 5], [4, 5], [1, 8], [3, 8], [5, 8], [7, 8]];
  const HUND = [[7, 20], [9, 20], [11, 20], [13, 20], [17, 20], [3, 20], [6, 25], [7, 25], [8, 25], [9, 25], [11, 25], [12, 25], [13, 25], [16, 25], [18, 25]];
  play('7.01.01', {
    quick: {
      'fraction-to-decimal': (r) => {
        const [p, q] = r.pick(EASY), v = p / q;
        return { q: `Write ${raw(p, q)} as a decimal.`, a: F.n(v),
          x: [['digits-after-point', `0.${p}${q}`, 'The numerator and denominator are not the digits of the decimal.'], ['divided-wrong-way', F.n(F.round(q / p, 2)), `This is ${q} ÷ ${p}. A fraction smaller than 1 must give a decimal smaller than 1.`]],
          why: `Divide the numerator by the denominator: ${p} ÷ ${q} = ${F.n(v)}.` };
      },
      'fraction-to-percentage': (r) => {
        const [p, q] = r.pick(HUND), k = 100 / q;
        return { q: `Write ${raw(p, q)} as a percentage.`, a: `${p * k}%`,
          x: [['numerator-as-percentage', `${p}%`, `${p}% means ${raw(p, 100)}, but this fraction is out of ${q}.`], r.chance(0.45) ? ['gave-the-decimal', `${F.n(p / q)}%`, `${F.n(p / q)} is the decimal. Multiply it by 100 to get the percentage.`] : ['added-to-make-100', `${p + 100 - q}%`, `The denominator goes from ${q} to 100 by multiplying, not by adding.`]],
          why: `${q} × ${k} = 100, so ${raw(p, q)} = ${raw(p * k, 100)} = ${p * k}%.` };
      },
      'percentage-to-fraction': (r) => {
        const v = r.pick([15, 24, 28, 32, 35, 36, 45, 48, 52, 64, 65, 72, 85]), g = gcd(v, 100), t = Math.floor(v / 10), u = v % 10;
        return { q: `Write ${v}% as a fraction in its simplest form.`, a: raw(v / g, 100 / g),
          x: [['digits-as-fraction', F.frac(Math.min(t, u), Math.max(t, u)), `The digits ${t} and ${u} do not make the fraction. Per cent means out of 100.`], ['percent-as-denominator', raw(1, v), `${raw(1, v)} means 1 ÷ ${v}. Per cent means out of 100.`]],
          why: `${v}% = ${raw(v, 100)}. Divide both numbers by ${g}: ${raw(v / g, 100 / g)}.` };
      },
      'decimal-to-percentage': (r) => {
        const n = r.int(11, 95); if (n % 10 === 0) return null; // 0.045
        return { q: `Write ${F.n(n / 1000)} as a percentage.`, a: `${F.n(n / 10)}%`,
          x: [r.chance(0.45) ? ['only-added-the-sign', `${F.n(n / 1000)}%`, 'This only adds a % sign. Multiply by 100 to get a percentage.'] : ['ignored-zero', `${n}%`, `${n}% is 0.${n}. The zero after the point has been missed.`], ['multiplied-by-10', `${F.n(n / 100)}%`, 'This multiplies by 10. Multiply by 100 to get a percentage.']],
          why: `Multiply by 100%: ${F.n(n / 1000)} × 100% = ${F.n(n / 10)}%.` };
      },
      'percentage-to-decimal': (r) => {
        const d = r.int(1, 9), e = r.pick([0, 0, 5]), v = d + e / 10; // 4% or 4.5%
        return { q: `Write ${F.n(v)}% as a decimal.`, a: F.n(v / 100),
          x: [['divided-by-10', F.n(v / 10), `${F.n(v / 10)} is ${F.n(v * 10)}%. Divide by 100, not by 10.`], r.chance(0.45) ? ['only-removed-the-sign', F.n(v), `${F.n(v)} is ${F.n(v * 100)}%. Divide by 100 to change a percentage to a decimal.`] : ['divided-by-1000', F.n(v / 1000), 'There is one zero too many. Divide by 100, not by 1000.']],
          why: `Per cent means out of 100: ${F.n(v)} ÷ 100 = ${F.n(v / 100)}.` };
      },
      'recurring': (r) => {
        const [p, q, d] = r.pick([[1, 3, 3], [2, 3, 6], [1, 9, 1], [2, 9, 2], [4, 9, 4], [5, 9, 5], [7, 9, 7], [8, 9, 8]]);
        return { q: `Which decimal is equal to ${raw(p, q)}?`, a: `0.{.${d}}`, form: true,
          x: [['stopped-after-one-digit', `0.${d}`, `0.${d} is exactly ${mx(d, 10)}. The ${d} must carry on for ever.`], ['stopped-after-three-digits', `0.${d}${d}${d}`, `This is close, but it stops. The ${d} must carry on for ever.`]],
          why: `${p} ÷ ${q} = 0.${d}${d}${d}… The ${d} repeats for ever, so it has a dot over it.` };
      },
      'largest': (r) => {
        const [p, q] = r.pick([[1, 4], [3, 4], [2, 5], [3, 5], [4, 5], [7, 20], [9, 20], [13, 20], [9, 25], [12, 25]]), f = (100 * p) / q;
        const d = r.int(2, 9), c = r.int(20, 95), all = [['decimal', `0.${d}`, d * 10], ['percentage', `${c}%`, c], ['fraction', raw(p, q), f]].sort((x, y) => y[2] - x[2]);
        if (all[0][2] - all[2][2] > 22 || all[0][2] - all[1][2] < 2 || all[1][2] - all[2][2] < 2) return null;
        const say = (x) => (x[0] === 'percentage' ? x[1] : `${x[1]} = ${x[2]}%`);
        return { q: 'Which of these is the largest?', a: all[0][1],
          x: [1, 2].map((i) => ['chose-' + all[i][0], all[i][1], all[i][0] === 'percentage' ? `Change the others to percentages to compare them with ${c}%.` : `${all[i][1]} is ${all[i][2]}%, which is not the largest.`]),
          why: `Change them all to percentages: ${all.map(say).join(', ')}.` };
      },
    },
    spot: {
      'times-10': (r) => {
        const [p, q] = r.pick(EASY), v = p / q;
        return { q: `Write ${raw(p, q)} as a percentage.`, lines: [maybe(r, `${raw(p, q)} means ${p} ÷ ${q}`), `${p} ÷ ${q} = ${F.n(v)}`, [`${F.n(v)} = ${F.n(v * 10)}%`], `So ${raw(p, q)} = ${F.n(v * 10)}%`], got: `${F.n(v * 10)}%`, a: `${F.n(v * 100)}%`,
          why: 'The decimal was multiplied by 10. To get a percentage, multiply by 100.', fix: [`${F.n(v)} × 100% = ${F.n(v * 100)}%`, `So ${raw(p, q)} = ${F.n(v * 100)}%`] };
      },
      'wrong-place-value': (r) => {
        const d = r.pick([15, 24, 25, 32, 35, 36, 45, 48, 55, 64, 65, 72, 75, 84, 85]);
        return { q: `Write 0.${d} as a fraction in its simplest form.`, lines: [[`0.${d} = ${raw(d, 10)}`], `${raw(d, 10)} = ${mx(d, 10)}`, maybe(r, `So 0.${d} = ${mx(d, 10)}`)], got: mx(d, 10), a: mx(d, 100),
          why: `0.${d} has two decimal places, so it is ${d} hundredths, not ${d} tenths. The answer must be less than 1.`, fix: [`0.${d} = ${raw(d, 100)}`, `${raw(d, 100)} = ${mx(d, 100)}`] };
      },
      'lost-recurring': (r) => {
        const [p, q, d] = r.pick([[1, 3, 3], [2, 3, 6], [2, 9, 2], [4, 9, 4], [5, 9, 5], [7, 9, 7], [8, 9, 8]]);
        return { q: `Write ${raw(p, q)} as a decimal.`, lines: [`${raw(p, q)} means ${p} ÷ ${q}`, `${p} ÷ ${q} = 0.${d}${d}${d}…`, maybe(r, `The ${d} repeats for ever`), [`So ${raw(p, q)} = 0.${d}`]], got: `0.${d}`, a: `0.{.${d}}`,
          why: `0.${d} stops after one digit, so it is a different number. A dot shows that the ${d} repeats.`, fix: [`${p} ÷ ${q} = 0.${d}${d}${d}…`, `${raw(p, q)} = 0.{.${d}}`] };
      },
      'small-percentage': (r) => {
        const d = r.int(2, 9), n = r.pick([200, 300, 400, 500, 600]);
        return { q: `Work out ${d}% of ${n}.`, lines: [maybe(r, 'Change the percentage to a decimal first'), [`${d}% = 0.${d}`], `0.${d} × ${n} = ${(d * n) / 10}`, `Answer: ${(d * n) / 10}`], got: String((d * n) / 10), a: String((d * n) / 100),
          why: `0.${d} is ${d}0%. For ${d}%, divide ${d} by 100.`, fix: [`${d}% = 0.0${d}`, `0.0${d} × ${n} = ${(d * n) / 100}`] };
      },
      'one-wrong-conversion': (r) => {
        const d = r.int(2, 9), [p, q] = r.pick([[1, 4], [2, 5], [3, 5], [3, 4], [7, 20], [9, 20]]), f = (100 * p) / q, c = r.int(12, 95); if (new Set([d * 10, f, c]).size < 3 || Math.min(f, c) <= d) return null;
        const list = (dv) => [[dv, `0.${d}`], [f, raw(p, q)], [c, `${c}%`]].sort((x, y) => x[0] - y[0]).map((x) => x[1]).join(',  ');
        const conv = r.shuffle([[`0.${d} = ${d}%`], `${raw(p, q)} = ${f}%`]);
        return { q: `Write in order, smallest first:   0.${d},   ${raw(p, q)},   ${c}%`, lines: [...conv, `Order: ${list(d)}`], got: list(d), a: list(d * 10), form: true,
          why: `0.${d} is ${d} tenths, which is ${d}0%, not ${d}%.`, fix: [`0.${d} = ${d}0%`, `Order: ${list(d * 10)}`] };
      },
    },
  });

  /* ---------- 7.01.02 Adding and subtracting fractions ---------- */
  const twoFr = (r, qs) => { const [a, b] = prop(r, qs), [c, d] = prop(r, qs), L = lcm(b, d); return b === d || L > 30 ? null : { a, b, c, d, L, A: (a * L) / b, C: (c * L) / d }; };
  play('7.01.02', {
    quick: {
      'add': (r) => {
        const t = twoFr(r, [2, 3, 4, 5, 6, 8]); if (!t) return null; const { a, b, c, d, L, A, C } = t;
        return { q: `Work out ${raw(a, b)} + ${raw(c, d)}.${simplest}`, a: mx(A + C, L),
          x: [['added-denominators', mx(a + c, b + d), 'This adds the tops and adds the bottoms. The denominators must be made the same first.'], ['kept-old-numerators', mx(a + c, L), `The denominators were changed to ${L}, but the numerators were not changed to match.`]],
          why: `${raw(a, b)} + ${raw(c, d)} = ${raw(A, L)} + ${raw(C, L)} = ${via(A + C, L)}.` };
      },
      'subtract': (r) => {
        const t = twoFr(r, [2, 3, 4, 5, 6, 8, 10]); if (!t) return null; const { a, b, c, d, L, A, C } = t; if (A <= C || a <= c || b - d < 2) return null;
        return { q: `Work out ${raw(a, b)} − ${raw(c, d)}.${simplest}`, a: mx(A - C, L),
          x: [['subtracted-denominators', mx(a - c, b - d), 'This subtracts the tops and subtracts the bottoms. The denominators must be made the same first.'], ['kept-old-numerators', mx(a - c, L), `The denominators were changed to ${L}, but the numerators were not changed to match.`]],
          why: `${raw(a, b)} − ${raw(c, d)} = ${raw(A, L)} − ${raw(C, L)} = ${via(A - C, L)}.` };
      },
      'lowest-common-denominator': (r) => {
        const [b, d] = r.shuffle(r.pick([[4, 6], [6, 8], [6, 9], [8, 12], [10, 15], [4, 10], [6, 10], [9, 12]])), [a] = prop(r, [b]), [c] = prop(r, [d]);
        return { q: `What is the **lowest** common denominator for ${raw(a, b)} and ${raw(c, d)}?`, a: String(lcm(b, d)),
          x: [['multiplied-denominators', String(b * d), `${b * d} is a common denominator, but it is not the lowest one.`], ['added-denominators', String(b + d), `This adds the denominators. You need a multiple of both ${b} and ${d}.`]],
          why: `${lcm(b, d)} is the lowest number in both the ${b} and the ${d} times tables.` };
      },
      'equivalent': (r) => {
        const [a, b] = prop(r, [3, 4, 5, 6, 8]), k = r.int(2, 6);
        return { q: `Find the missing number.\n${raw(a, b)} = ${raw('☐', b * k)}`, a: String(a * k),
          x: [['added-same-amount', String(a + b * k - b), `The denominator was multiplied by ${k}, not added to.`], ['copied-numerator', String(a), 'Changing only the denominator changes the size of the fraction.']],
          why: `${b} × ${k} = ${b * k}, so multiply the numerator by ${k} too: ${a} × ${k} = ${a * k}.` };
      },
      'same-denominator': (r) => {
        const b = r.pick([5, 7, 9, 11, 13]), a = r.int(1, b - 2), c = r.int(1, b - 1 - a); if (a === c || (a + c) % 2 === 0 || gcd(a * c, b) > 1 || gcd(a + c, b) > 1 || gcd(a, b) > 1 || gcd(c, b) > 1) return null;
        return { q: `Work out ${raw(a, b)} + ${raw(c, b)}.`, a: raw(a + c, b),
          x: [['added-denominators', raw(a + c, 2 * b), 'The denominator tells you the size of the parts. It does not change when you add.'], ['multiplied-numerators', raw(a * c, b), `This multiplies the numerators. Add them: ${a} + ${c}.`]],
          why: `The denominators are the same, so add only the numerators: ${a} + ${c} = ${a + c}.` };
      },
      'estimate-first': (r) => {
        const b = r.pick([7, 8, 9, 10]), d = r.pick([11, 12, 13, 15]);
        if (r.chance(0.5)) return { q: `Without working it out exactly, which number is closest to ${raw(1, b)} + ${raw(d - 1, d)}?`, a: '1',
          x: [['added-tops-and-bottoms', raw(1, 2), `Adding tops and bottoms gives ${raw(d, b + d)}, which is about ${raw(1, 2)}. But ${raw(d - 1, d)} is already nearly 1.`], ['rounded-both-up', '2', `${raw(1, b)} is a small fraction, much closer to 0 than to 1.`]],
          why: `${raw(1, b)} is small and ${raw(d - 1, d)} is just under 1, so the total is about 1.` };
        return { q: `Without working it out exactly, which number is closest to ${raw(b - 1, b)} + ${raw(d - 1, d)}?`, a: '2',
          x: [['added-tops-and-bottoms', '1', `This is what you get from adding tops and bottoms: ${raw(b + d - 2, b + d)}. But each fraction is already nearly 1.`], ['added-numerators', String(b + d - 2), 'This adds the numerators. Each fraction is less than 1, so the total must be less than 2.']],
          why: `${raw(b - 1, b)} and ${raw(d - 1, d)} are both just under 1, so the total is just under 2.` };
      },
    },
    spot: {
      'numerators-not-changed': (r) => {
        const t = twoFr(r, [3, 4, 5, 6, 8]); if (!t) return null; const { a, b, c, d, L, A, C } = t;
        return { q: `Work out ${raw(a, b)} + ${raw(c, d)}.`, lines: [maybe(r, `The LCM of ${b} and ${d} is ${L}`), [`${raw(a, b)} + ${raw(c, d)} = ${raw(a, L)} + ${raw(c, L)}`], `= ${via(a + c, L)}`], got: mx(a + c, L), a: mx(A + C, L),
          why: 'Only the denominators were changed. Whatever you multiply the denominator by, multiply the numerator by the same number.', fix: [`${raw(a, b)} + ${raw(c, d)} = ${raw(A, L)} + ${raw(C, L)}`, `= ${via(A + C, L)}`] };
      },
      'added-denominators-at-end': (r) => {
        const t = twoFr(r, [3, 4, 5, 6, 8]); if (!t) return null; const { a, b, c, d, L, A, C } = t;
        return { q: `Work out ${raw(a, b)} + ${raw(c, d)}.`, lines: [maybe(r, `The LCM of ${b} and ${d} is ${L}`), `${raw(a, b)} = ${raw(A, L)} and ${raw(c, d)} = ${raw(C, L)}`, [`${raw(A, L)} + ${raw(C, L)} = ${raw(A + C, 2 * L)}`]], got: raw(A + C, 2 * L), a: mx(A + C, L),
          why: `The denominators were added. The parts are all the same size, so the denominator stays as ${L}.`, fix: [`${raw(A, L)} + ${raw(C, L)} = ${via(A + C, L)}`] };
      },
      'one-numerator-wrong': (r) => {
        const t = twoFr(r, [3, 4, 5, 6, 8]); if (!t) return null; const { a, b, c, d, L, A, C } = t, bad = (c * L) / b; if (A <= C || A <= bad || bad === C) return null;
        const lines = r.shuffle([`${raw(a, b)} = ${raw(A, L)}`, [`${raw(c, d)} = ${raw(bad, L)}`]]);
        return { q: `Work out ${raw(a, b)} − ${raw(c, d)}.`, lines: [...lines, `${raw(A, L)} − ${raw(bad, L)} = ${via(A - bad, L)}`], got: mx(A - bad, L), a: mx(A - C, L),
          why: `${d} × ${L / d} = ${L}, so multiply the numerator ${c} by ${L / d}, not by ${L / b}.`, fix: [`${raw(c, d)} = ${raw(C, L)}`, `${raw(A, L)} − ${raw(C, L)} = ${via(A - C, L)}`] };
      },
      'added-to-both': (r) => {
        const t = twoFr(r, [2, 3, 4, 5, 6, 8]); if (!t) return null; const { a, b, c, d, L, A, C } = t; if (b === L || d !== L) return null;
        const bad = a + L - b; if (bad === A) return null;
        const lines = r.shuffle([`${raw(c, d)} already has denominator ${L}`, [`${raw(a, b)} = ${raw(bad, L)}`]]);
        return { q: `Work out ${raw(a, b)} + ${raw(c, d)}.`, lines: [...lines, `${raw(bad, L)} + ${raw(c, L)} = ${via(bad + c, L)}`], got: mx(bad + c, L), a: mx(A + C, L),
          why: `${L - b} was added to the top and the bottom. To keep the fraction equal, multiply both by ${L / b}.`, fix: [`${raw(a, b)} = ${raw(A, L)}`, `${raw(A, L)} + ${raw(C, L)} = ${via(A + C, L)}`] };
      },
      'simplified-one-number': (r) => {
        const t = twoFr(r, [3, 4, 5, 6, 10, 12]); if (!t) return null; const { a, b, c, d, L, A, C } = t, s = A + C, g = gcd(s, L); if (g < 2 || s >= L || s / g === 1) return null;
        return { q: `Work out ${raw(a, b)} + ${raw(c, d)} in its simplest form.`, lines: [maybe(r, `Use ${L} as the common denominator`), `${raw(a, b)} + ${raw(c, d)} = ${raw(A, L)} + ${raw(C, L)}`, `= ${raw(s, L)}`, [`${raw(s, L)} = ${raw(s / g, L)}`]], got: raw(s / g, L), a: mx(s, L),
          why: `Only the numerator was divided by ${g}. Divide the denominator by ${g} as well.`, fix: [`${raw(s, L)} = ${mx(s, L)}`] };
      },
    },
  });

  /* ---------- 7.01.03 Multiplying and dividing fractions ---------- */
  const SM = [2, 3, 4, 5, 7];
  play('7.01.03', {
    quick: {
      'multiply': (r) => {
        const [a, b] = prop(r, SM), [c, d] = prop(r, SM); if (b === d) return null;
        return { q: `Work out ${raw(a, b)} × ${raw(c, d)}.${simplest}`, a: mx(a * c, b * d),
          x: [['cross-multiplied', mx(a * d, b * c), 'This multiplies diagonally, which is dividing. To multiply, go straight across.'], ['added-tops-and-bottoms', mx(a + c, b + d), 'This adds the tops and adds the bottoms instead of multiplying.']],
          why: `${mul(a, b, c, d)}.` };
      },
      'divide': (r) => {
        const [a, b] = prop(r, SM), [c, d] = prop(r, SM);
        return { q: `Work out ${raw(a, b)} ÷ ${raw(c, d)}.${simplest}`, a: mx(a * d, b * c),
          x: [['did-not-flip', mx(a * c, b * d), 'This changes ÷ to × but forgets to flip the second fraction.'], ['flipped-first', mx(b * c, a * d), 'The first fraction was flipped. Flip only the second one.']],
          why: `Keep, change, flip: ${mul(a, b, d, c)}.` };
      },
      'fraction-of': (r) => {
        const [p, q] = r.pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6]]), n = p * q * r.int(1, q < 5 ? 4 : 2);
        return { q: `Work out ${raw(p, q)} of ${n}.`, a: String((n / q) * p),
          x: [['unit-fraction-only', String(n / q), `This is only ${raw(1, q)} of ${n}. There are ${p} parts to find.`], ['multiplied-and-divided-wrong-way', String((n / p) * q), 'This divides by the numerator and multiplies by the denominator: the wrong way round.']],
          why: `${n} ÷ ${q} = ${n / q}, then ${n / q} × ${p} = ${(n / q) * p}.` };
      },
      'reciprocal': (r) => {
        const m = mixed(r, 1, 3, [2, 3, 4, 5]);
        return { q: `What is the reciprocal of ${m.s}?`, a: raw(m.q, m.N),
          x: [['flipped-fraction-part-only', m.p === 1 ? String(m.w + m.q) : m.w + raw(m.q, m.p), 'Only the fraction part was flipped. Change the mixed number to an improper fraction first.'], ['did-not-flip', m.imp, `${m.imp} is the same number as ${m.s}. It still needs flipping.`]],
          why: `${m.s} = ${m.imp}. Flip it to get ${raw(m.q, m.N)}.` };
      },
      'divide-by-whole': (r) => {
        const [p, q] = prop(r, [3, 4, 5, 7, 8]), k = r.int(2, 5); if (gcd(p, k) > 1 || gcd(q, k) > 1) return null;
        return { q: `Work out ${raw(p, q)} ÷ ${k}.`, a: raw(p, q * k),
          x: [['multiplied-numerator', mx(p * k, q), `This is ${raw(p, q)} × ${k}. Sharing between ${k} must give a smaller answer.`], ['flipped-first', mx(q * k, p), 'The first fraction was flipped and multiplied. Keep the first fraction and flip the second number.']],
          why: `${k} = ${raw(k, 1)}, so ${raw(p, q)} × ${raw(1, k)} = ${raw(p, q * k)}.` };
      },
      'size-of-answer': (r) => {
        const [p, q] = r.pick([[2, 3], [3, 4], [2, 5], [4, 5], [5, 6]]), n = p * q * r.int(1, 2);
        return { q: `Which of these gives an answer **bigger** than ${n}?`, a: `${n} ÷ ${raw(p, q)}`,
          x: [['multiplying-makes-bigger', `${n} × ${raw(p, q)}`, `Multiplying by a fraction smaller than 1 gives part of ${n}, so the answer is smaller.`], ['reciprocal-confusion', `${n} ÷ ${raw(q, p)}`, `${raw(q, p)} is more than 1, so dividing by it gives a smaller answer.`]],
          why: `${n} ÷ ${raw(p, q)} = ${n} × ${raw(q, p)} = ${(n * q) / p}. Dividing by a number smaller than 1 gives a bigger answer.` };
      },
    },
    spot: {
      'flipped-first': (r) => {
        const [a, b] = prop(r, SM), [c, d] = prop(r, SM);
        return { q: `Work out ${raw(a, b)} ÷ ${raw(c, d)}.`, lines: [maybe(r, 'Change ÷ to × and flip'), [`${raw(a, b)} ÷ ${raw(c, d)} = ${raw(b, a)} × ${raw(c, d)}`], `= ${via(b * c, a * d)}`], got: mx(b * c, a * d), a: mx(a * d, b * c),
          why: 'The first fraction was flipped. Keep the first fraction and flip the second one.', fix: [`${raw(a, b)} ÷ ${raw(c, d)} = ${mul(a, b, d, c)}`] };
      },
      'did-not-flip': (r) => {
        const [a, b] = prop(r, SM), [c, d] = prop(r, SM);
        return { q: `Work out ${raw(a, b)} ÷ ${raw(c, d)}.`, lines: [[`${raw(a, b)} ÷ ${raw(c, d)} = ${raw(a, b)} × ${raw(c, d)}`], maybe(r, `${a} × ${c} = ${a * c} and ${b} × ${d} = ${b * d}`), `Answer: ${via(a * c, b * d)}`], got: mx(a * c, b * d), a: mx(a * d, b * c),
          why: 'The ÷ was changed to ×, but the second fraction was not flipped.', fix: [`${raw(a, b)} ÷ ${raw(c, d)} = ${mul(a, b, d, c)}`] };
      },
      'swapped-numerator-and-denominator': (r) => {
        const [p, q] = r.pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6]]), n = p * q * r.int(1, 3);
        return { q: `Work out ${raw(p, q)} of ${n}.`, lines: [maybe(r, '“Of” means multiply'), [`Divide by ${p}, then multiply by ${q}`], `${n} ÷ ${p} = ${n / p}`, `${n / p} × ${q} = ${(n / p) * q}`], got: String((n / p) * q), a: String((n / q) * p),
          why: `The numbers are the wrong way round. ${raw(p, q)} of ${n} must be less than ${n}. Divide by the denominator first.`, fix: [`${n} ÷ ${q} = ${n / q}`, `${n / q} × ${p} = ${(n / q) * p}`] };
      },
      'cancelled-two-numerators': (r) => {
        const [a, b] = prop(r, [3, 5, 7, 9]), [c, d] = prop(r, [3, 5, 7, 9]), g = gcd(a, c); if (g < 2 || b === d) return null;
        return { q: `Work out ${raw(a, b)} × ${raw(c, d)}.`, lines: [maybe(r, 'Look for numbers to cancel'), [`${raw(a, b)} × ${raw(c, d)} = ${raw(a / g, b)} × ${raw(c / g, d)}`], `= ${via((a / g) * (c / g), b * d)}`], got: mx((a / g) * (c / g), b * d), a: mx(a * c, b * d),
          why: `${a} and ${c} are both numerators. You can only cancel a numerator with a denominator.`, fix: [mul(a, b, c, d)] };
      },
      'kept-the-denominator': (r) => {
        const b = r.pick([5, 7, 9, 11]), a = r.int(2, b - 1), c = r.int(2, b - 1); if (gcd(a, b) > 1 || gcd(c, b) > 1 || a === c) return null;
        return { q: `Work out ${raw(a, b)} × ${raw(c, b)}.`, lines: [`Numerators: ${a} × ${c} = ${a * c}`, [`Both denominators are ${b}, so keep ${b}`], maybe(r, `That gives ${raw(a * c, b)}`), `Answer: ${mx(a * c, b)}`], got: mx(a * c, b), a: mx(a * c, b * b),
          why: `You keep the denominator when you add. When you multiply, the denominators are multiplied too: ${b} × ${b} = ${b * b}.`, fix: [`${raw(a, b)} × ${raw(c, b)} = ${raw(a * c, b * b)}`] };
      },
    },
  });

  /* ---------- 7.01.04 Mixed numbers and improper fractions ---------- */
  play('7.01.04', {
    quick: {
      'to-improper': (r) => {
        const m = mixed(r, 2, 6, [3, 4, 5, 6, 7, 8]); if (m.p === 1) return null;
        return { q: `Write ${m.s} as an improper fraction.`, a: m.imp, form: true,
          x: [['multiplied-by-numerator', raw(m.bad, m.q), `This works out ${m.w} × ${m.p} + ${m.q}. Multiply the whole number by the denominator.`], ['multiplied-everything', raw(m.w * m.q * m.p, m.q), `This works out ${m.w} × ${m.q} × ${m.p}. The numerator should be added.`]],
          why: `${m.w} × ${m.q} + ${m.p} = ${m.N}, so ${m.s} = ${m.imp}.` };
      },
      'to-mixed': (r) => {
        const q = r.int(4, 9), w = r.int(2, 8), p = r.int(1, q - 1); if (gcd(p, q) > 1 || p >= w || gcd(p, w) > 1 || gcd(w, q) > 1 || w >= q) return null;
        const N = w * q + p;
        return { q: `Write ${raw(N, q)} as a mixed number.`, a: w + raw(p, q),
          x: [['remainder-over-whole', w + raw(p, w), `The denominator does not change. The parts are still ${q}ths.`], ['whole-and-remainder-swapped', p + raw(w, q), 'The whole number and the remainder are the wrong way round.']],
          why: `${N} ÷ ${q} = ${w} remainder ${p}, so there are ${w} wholes and ${raw(p, q)} left.` };
      },
      'how-many-parts': (r) => {
        const m = mixed(r, 2, 7, [4, 5, 6, 8]), word = { 4: 'quarters', 5: 'fifths', 6: 'sixths', 8: 'eighths' }[m.q];
        return { q: `How many ${word} are there altogether in ${m.s}?`, a: String(m.N),
          x: [['forgot-fraction-part', String(m.w * m.q), `This counts the ${word} in ${m.w} wholes, but misses the extra ${raw(m.p, m.q)}.`], ['added-whole-number', String(m.w + m.q + m.p), `This adds all three numbers. Each whole is ${m.q} ${word}, so multiply ${m.w} by ${m.q}.`]],
          why: `${m.w} × ${m.q} = ${m.w * m.q}, and ${m.w * m.q} + ${m.p} = ${m.N}.` };
      },
      'whole-to-fraction': (r) => {
        const q = r.int(4, 9), w = r.int(2, 6); if (q === w) return null;
        return { q: `Find the missing number.\n${w} = ${raw('☐', q)}`, a: String(w * q),
          x: [['copied-whole-number', String(w), `${raw(w, q)} is only ${w} parts. One whole needs ${q} parts.`], ['added', String(w + q), `This adds ${w} and ${q}. Each whole is ${q} parts, so multiply.`]],
          why: `Each whole is ${raw(q, q)}, so ${w} wholes = ${raw(w * q, q)}.` };
      },
      'biggest': (r) => {
        const w = r.int(2, 5), [p, q] = r.pick([[3, 4], [4, 5], [5, 6]]), [c, d] = r.pick([[1, 3], [2, 5], [1, 2]]), e = r.pick([7, 8, 9]), f = r.int(1, 2), big = w * e + f; if (big <= w * q + p || gcd(f, e) > 1) return null;
        return { q: 'Which of these is the biggest?', a: raw(w * q + p, q),
          x: [['mixed-looks-bigger', w + raw(c, d), `Change them all to mixed numbers. ${raw(w * q + p, q)} is ${w}${raw(p, q)}, and ${raw(p, q)} is more than ${raw(c, d)}.`], ['biggest-numerator', raw(big, e), `A big numerator does not always mean a big fraction. ${raw(big, e)} is only ${w}${raw(f, e)}.`]],
          why: `As mixed numbers: ${w}${raw(p, q)}, ${w}${raw(c, d)} and ${w}${raw(f, e)}. ${raw(p, q)} is the biggest fraction part.` };
      },
    },
    spot: {
      'multiplied-by-numerator': (r) => {
        const m = mixed(r, 2, 7, [3, 4, 5, 7, 8]); if (m.p === 1) return null;
        return { q: `Write ${m.s} as an improper fraction.`, lines: [maybe(r, `The denominator stays as ${m.q}`), [`${m.s} = ${raw(`${m.w} × ${m.p} + ${m.q}`, m.q)}`], `= ${raw(m.bad, m.q)}`], got: raw(m.bad, m.q), a: m.imp,
          why: 'The whole number was multiplied by the numerator. Multiply it by the denominator, then add the numerator.', fix: [`${m.s} = ${raw(`${m.w} × ${m.q} + ${m.p}`, m.q)}`, `= ${m.imp}`] };
      },
      'multiplied-not-added': (r) => {
        const m = mixed(r, 2, 6, [3, 4, 5, 7, 8]); if (m.p === 1) return null; const t = m.w * m.q;
        return { q: `Write ${m.s} as an improper fraction.`, lines: [maybe(r, `Each whole is ${raw(m.q, m.q)}`), `${m.w} wholes = ${raw(t, m.q)}`, [`${m.s} = ${raw(`${t} × ${m.p}`, m.q)}`], `= ${raw(t * m.p, m.q)}`], got: raw(t * m.p, m.q), a: m.imp,
          why: `The numerator should be added, not multiplied. There are ${m.p} extra parts.`, fix: [`${m.s} = ${raw(`${t} + ${m.p}`, m.q)}`, `= ${m.imp}`] };
      },
      'remainder-over-whole': (r) => {
        const q = r.int(5, 9), w = r.int(3, 8), p = r.int(1, w - 1); if (p >= q || q === w || gcd(p, q) > 1) return null; const N = w * q + p;
        return { q: `Write ${raw(N, q)} as a mixed number.`, lines: [`${N} ÷ ${q} = ${w} remainder ${p}`, maybe(r, `The whole number is ${w}`), [`${raw(N, q)} = ${w}${raw(p, w)}`]], got: w + raw(p, w), a: w + raw(p, q),
          why: `The denominator was changed to ${w}. It must stay as ${q}, because the parts are still the same size.`, fix: [`${N} ÷ ${q} = ${w} remainder ${p}`, `${raw(N, q)} = ${w}${raw(p, q)}`] };
      },
      'whole-and-remainder-swapped': (r) => {
        const q = r.int(5, 9), w = r.int(2, q - 1), p = r.int(1, q - 1); if (p === w || gcd(p, q) > 1) return null; const N = w * q + p;
        return { q: `Write ${raw(N, q)} as a mixed number.`, lines: [maybe(r, `Divide ${N} by ${q}`), `${N} ÷ ${q} = ${w} remainder ${p}`, [`The whole number is ${p} and the numerator is ${w}`], `${raw(N, q)} = ${p}${raw(w, q)}`], got: p + raw(w, q), a: w + raw(p, q),
          why: `${N} ÷ ${q} = ${w} remainder ${p}. So ${w} is the whole number, and the remainder ${p} is the numerator.`, fix: [`The whole number is ${w} and the numerator is ${p}`, `${raw(N, q)} = ${w}${raw(p, q)}`] };
      },
      'wrong-comparison': (r) => {
        const w = r.int(2, 4), [p, q] = r.pick([[3, 4], [4, 5], [2, 3]]), v = w + 1, [c, d] = r.pick([[1, 5], [1, 6], [1, 8]]), A = w * q + p, B = v * d + c; if (A >= B) return null;
        const conv = r.shuffle([`${raw(A, q)} = ${w}${raw(p, q)}`, [`${raw(B, d)} = ${c}${raw(v, d)}`]]);
        return { q: `Which is bigger, ${raw(A, q)} or ${raw(B, d)}?`, lines: [...conv, `Bigger: ${raw(A, q)}`], got: raw(A, q), a: raw(B, d),
          why: `${B} ÷ ${d} = ${v} remainder ${c}, so ${v} is the whole number and ${c} is the numerator.`, fix: [`${raw(B, d)} = ${v}${raw(c, d)}`, `Bigger: ${raw(B, d)}`] };
      },
    },
  });

  /* ---------- 7.01.05 Adding and subtracting mixed numbers ---------- */
  const M5 = [2, 3, 4, 5, 6];
  const twoMix = (r, lo, hi, lo2, hi2) => { const m = mixed(r, lo, hi, M5), k = mixed(r, lo2, hi2, M5), L = lcm(m.q, k.q); return m.q === k.q || L > 20 ? null : { m, k, L, A: (m.N * L) / m.q, C: (k.N * L) / k.q, a: (m.p * L) / m.q, c: (k.p * L) / k.q }; };
  play('7.01.05', {
    quick: {
      'add': (r) => {
        const t = twoMix(r, 1, 4, 1, 4); if (!t || t.a + t.c >= t.L) return null; const { m, k, L, A, C } = t, w = m.w + k.w;
        return { q: `Work out ${m.s} + ${k.s}.${simplest}`, a: mx(A + C, L),
          x: [['added-denominators', mx(w * (m.q + k.q) + m.p + k.p, m.q + k.q), 'The fraction parts were added top and bottom. They need a common denominator.'], ['kept-old-numerators', mx(w * L + m.p + k.p, L), `The denominators were changed to ${L}, but the numerators were not changed to match.`]],
          why: `${m.imp} + ${k.imp} = ${raw(A, L)} + ${raw(C, L)} = ${via(A + C, L)}.` };
      },
      'subtract': (r) => {
        const t = twoMix(r, 4, 7, 1, 3); if (!t || t.a >= t.c || t.m.w - t.k.w < 2) return null; const { m, k, L, A, C, a, c } = t, w = m.w - k.w;
        return { q: `Work out ${m.s} − ${k.s}.${simplest}`, a: mx(A - C, L),
          x: [['smaller-from-bigger', mx(w * L + c - a, L), `The fraction parts were subtracted the wrong way round. ${raw(m.p, m.q)} is smaller than ${raw(k.p, k.q)}.`], ['exchanged-then-reversed', mx((w - 1) * L + c - a, L), `The whole number is right, but the fraction parts were subtracted the wrong way round.`]],
          why: `${m.imp} − ${k.imp} = ${raw(A, L)} − ${raw(C, L)} = ${via(A - C, L)}.` };
      },
      'from-whole': (r) => {
        const k = mixed(r, 1, 4, [3, 4, 5, 6, 8]), w = k.w + r.int(2, 4), d = w - k.w;
        return { q: `Work out ${w} − ${k.s}.`, a: mx(w * k.q - k.N, k.q),
          x: [['forgot-exchange', d + raw(k.q - k.p, k.q), `The ${raw(k.q - k.p, k.q)} is right, but one whole was used to make it, so the whole number is 1 less.`], ['copied-fraction-part', (d - 1) + raw(k.p, k.q), `The ${raw(k.p, k.q)} was copied. It should be taken away from a whole.`]],
          why: `${w} = ${raw(w * k.q, k.q)}, so ${raw(w * k.q, k.q)} − ${k.imp} = ${via(w * k.q - k.N, k.q)}.` };
      },
      'carry': (r) => {
        const q = r.pick([5, 7, 9]), p = r.int(2, q - 1), c = r.int(2, q - 1), w = r.int(1, 5), v = r.int(1, 4), s = p + c; if (s <= q || gcd(p, q) > 1 || gcd(c, q) > 1 || gcd(s, q) > 1) return null;
        const A = w * q + p, C = v * q + c;
        return { q: `Work out ${w}${raw(p, q)} + ${v}${raw(c, q)}.`, a: mx(A + C, q),
          x: [['forgot-to-carry', mx(A + C - q, q), `${raw(s, q)} is more than 1 whole. The extra whole was not added on.`], ['carried-but-kept-numerator', (w + v + 1) + raw(s, q), `The extra whole was added on, but it was not taken away from ${raw(s, q)}.`]],
          why: `${raw(A, q)} + ${raw(C, q)} = ${via(A + C, q)}.` };
      },
      'first-step': (r) => {
        const m = mixed(r, 2, 4, [3, 4, 5]), k = mixed(r, 2, 4, [3, 4, 5]); if (m.q === k.q || m.p === 1 || k.p === 1) return null;
        return { q: `Which calculation is the same as ${m.s} + ${k.s}?`, a: `${m.imp} + ${k.imp}`,
          x: [['forgot-numerator', `${raw(m.w * m.q, m.q)} + ${raw(k.w * k.q, k.q)}`, 'These are only the whole numbers. The numerators have not been added on.'], ['multiplied-by-numerator', `${raw(m.bad, m.q)} + ${raw(k.bad, k.q)}`, 'The whole numbers were multiplied by the numerators. Multiply by the denominators.']],
          why: `${m.w} × ${m.q} + ${m.p} = ${m.N} and ${k.w} × ${k.q} + ${k.p} = ${k.N}.` };
      },
      'missing-number': (r) => {
        const q = r.pick([3, 5, 7]), k = mixed(r, 1, 3, [q]), m = mixed(r, 4, 7, [q]); if (m.p <= k.p || m.p + k.p >= q) return null; const A = m.N, C = k.N;
        return { q: `Find the missing number.\n☐ − ${k.s} = ${m.s}`, a: mx(A + C, q),
          x: [['subtracted-instead', mx(A - C, q), `Check it: this is smaller than ${m.s}, but the missing number must be bigger.`], ['added-denominators', mx((m.w + k.w) * 2 * q + m.p + k.p, 2 * q), `Adding is right, but the denominators were added too. The parts are still ${q === 3 ? 'thirds' : q + 'ths'}.`]],
          why: `Undo the subtraction by adding: ${m.imp} + ${k.imp} = ${via(A + C, q)}.` };
      },
    },
    spot: {
      'numerators-not-changed': (r) => {
        const t = twoMix(r, 3, 5, 1, 2); if (!t || t.m.N <= t.k.N) return null; const { m, k, L, A, C } = t;
        return { q: `Work out ${m.s} − ${k.s}.`, lines: [`${m.s} = ${m.imp} and ${k.s} = ${k.imp}`, maybe(r, `The LCM of ${m.q} and ${k.q} is ${L}`), [`${m.imp} − ${k.imp} = ${raw(m.N, L)} − ${raw(k.N, L)}`], `= ${via(m.N - k.N, L)}`], got: mx(m.N - k.N, L), a: mx(A - C, L),
          why: `The denominators were changed to ${L}, but the numerators were not multiplied to match.`, fix: [`${m.imp} − ${k.imp} = ${raw(A, L)} − ${raw(C, L)}`, `= ${via(A - C, L)}`] };
      },
      'smaller-from-bigger': (r) => {
        const q = r.pick([4, 5, 6, 8]), m = mixed(r, 4, 7, [q]), k = mixed(r, 1, 2, [q]); if (m.p >= k.p) return null; const w = m.w - k.w;
        const lines = r.shuffle([`Wholes: ${m.w} − ${k.w} = ${w}`, [`Fractions: ${raw(m.p, q)} − ${raw(k.p, q)} = ${via(k.p - m.p, q)}`]]);
        return { q: `Work out ${m.s} − ${k.s}.`, lines: [...lines, `Answer: ${mx(w * q + k.p - m.p, q)}`], got: mx(w * q + k.p - m.p, q), a: mx(m.N - k.N, q),
          why: `This worked out ${raw(k.p, q)} − ${raw(m.p, q)} instead. You cannot take ${raw(k.p, q)} from ${raw(m.p, q)}, so use improper fractions.`, fix: [`${m.s} − ${k.s} = ${m.imp} − ${k.imp}`, `= ${via(m.N - k.N, q)}`] };
      },
      'wrong-improper': (r) => {
        const q = r.pick([3, 4, 5, 7]), m = mixed(r, 2, 4, [q]), k = mixed(r, 1, 3, [q]); if (m.p === 1 || m.s === k.s) return null;
        const conv = r.shuffle([[`${m.s} = ${raw(m.bad, q)}`], `${k.s} = ${k.imp}`]);
        return { q: `Work out ${m.s} + ${k.s}.`, lines: [...conv, `${raw(m.bad, q)} + ${k.imp} = ${via(m.bad + k.N, q)}`], got: mx(m.bad + k.N, q), a: mx(m.N + k.N, q),
          why: `The whole number was multiplied by the numerator. It should be ${m.w} × ${q} + ${m.p} = ${m.N}.`, fix: [`${m.s} = ${m.imp}`, `${m.imp} + ${k.imp} = ${via(m.N + k.N, q)}`] };
      },
      'added-denominators': (r) => {
        const t = twoMix(r, 1, 3, 1, 3); if (!t) return null; const { m, k, L, A, C } = t;
        return { q: `Work out ${m.s} + ${k.s}.`, lines: [`${m.s} = ${m.imp} and ${k.s} = ${k.imp}`, maybe(r, `The LCM of ${m.q} and ${k.q} is ${L}`), `${m.imp} + ${k.imp} = ${raw(A, L)} + ${raw(C, L)}`, [`= ${raw(A + C, 2 * L)}`], `= ${mx(A + C, 2 * L)}`], got: mx(A + C, 2 * L), a: mx(A + C, L),
          why: `The denominators were added. The parts are all the same size, so the denominator stays as ${L}.`, fix: [`${raw(A, L)} + ${raw(C, L)} = ${via(A + C, L)}`] };
      },
      'whole-minus-mixed': (r) => {
        const k = mixed(r, 1, 4, [3, 4, 5, 6, 8]), w = k.w + r.int(2, 4), d = w - k.w; if (k.p * 2 === k.q) return null;
        return { q: `Work out ${w} − ${k.s}.`, lines: [maybe(r, `${w} is a whole number`), `${w} − ${k.w} = ${d}`, [`So ${w} − ${k.s} = ${d}${raw(k.p, k.q)}`]], got: d + raw(k.p, k.q), a: mx(w * k.q - k.N, k.q),
          why: `The ${raw(k.p, k.q)} was put back on the end. It should be taken away as well, so the answer is less than ${d}.`, fix: [`${w} − ${k.s} = ${raw(w * k.q, k.q)} − ${k.imp}`, `= ${via(w * k.q - k.N, k.q)}`] };
      },
    },
  });

  /* ---------- 7.01.06 Multiplying and dividing mixed numbers ---------- */
  /** two mixed numbers whose product (or quotient) in simplest form has a small denominator */
  const friendly = (r, op) => {
    const m = mixed(r, 1, 4, [2, 3, 4, 5]), k = mixed(r, 1, 3, [2, 3, 4, 5]), n = op === '×' ? m.N * k.N : m.N * k.q, d = op === '×' ? m.q * k.q : m.q * k.N, g = gcd(n, d);
    return d / g > 12 || n / g > 60 || m.s === k.s ? null : { m, k, n, d };
  };
  play('7.01.06', {
    quick: {
      'multiply': (r) => {
        const t = friendly(r, '×'); if (!t || t.m.p === 1) return null; const { m, k, n, d } = t;
        return { q: `Work out ${m.s} × ${k.s}.${simplest}`, a: mx(n, d),
          x: [['multiplied-parts-separately', mx(m.w * k.w * d + m.p * k.p, d), 'The whole numbers and the fractions were multiplied separately. That misses out parts of the multiplication.'], ['wrong-improper', mx(m.bad * k.N, d), `${m.s} was changed to ${raw(m.bad, m.q)}. It should be ${m.w} × ${m.q} + ${m.p}, which gives ${m.imp}.`]],
          why: `${mul(m.N, m.q, k.N, k.q)}.` };
      },
      'divide': (r) => {
        const t = friendly(r, '÷'); if (!t) return null; const { m, k, n, d } = t;
        return { q: `Work out ${m.s} ÷ ${k.s}.${simplest}`, a: mx(n, d),
          x: [['did-not-flip', mx(m.N * k.N, m.q * k.q), 'This multiplies the two numbers. The second fraction was not flipped.'], ['flipped-first', mx(d, n), 'The first fraction was flipped. Flip only the second one.']],
          why: `${m.imp} ÷ ${k.imp} = ${mul(m.N, m.q, k.q, k.N)}.` };
      },
      'times-whole': (r) => {
        const m = mixed(r, 2, 4, [3, 4, 5, 7]), k = r.int(2, 5);
        return { q: `Work out ${m.s} × ${k}.${simplest}`, a: mx(m.N * k, m.q),
          x: [['only-whole-part', mx(m.w * k * m.q + m.p, m.q), `Only the ${m.w} was multiplied by ${k}. The ${raw(m.p, m.q)} needs multiplying too.`], ['only-fraction-part', mx(m.w * m.q + m.p * k, m.q), `Only the ${raw(m.p, m.q)} was multiplied by ${k}. The ${m.w} needs multiplying too.`]],
          why: `${mul(m.N, m.q, k, 1)}.` };
      },
      'next-step': (r) => {
        const m = mixed(r, 1, 4, [2, 3, 4, 5]), k = mixed(r, 1, 3, [2, 3, 4, 5]); if (m.s === k.s) return null;
        return { q: `Which calculation gives the answer to ${m.s} ÷ ${k.s}?`, a: `${m.imp} × ${raw(k.q, k.N)}`,
          x: [['flipped-first', `${raw(m.q, m.N)} × ${k.imp}`, 'The first fraction was flipped. Keep it as it is.'], ['did-not-flip', `${m.imp} × ${k.imp}`, 'The ÷ was changed to ×, but the second fraction was not flipped.']],
          why: `${m.s} = ${m.imp} and ${k.s} = ${k.imp}. Keep the first, change ÷ to ×, and flip the second.` };
      },
      'whole-as-fraction': (r) => {
        const w = r.int(2, 9), m = mixed(r, 1, 3, [2, 3, 4, 5]);
        return { q: `Which calculation is the same as ${m.s} × ${w}?`, a: `${m.imp} × ${raw(w, 1)}`,
          x: [['same-top-and-bottom', `${m.imp} × ${raw(w, w)}`, `${raw(w, w)} is 1, so this would not change the number.`], ['one-over', `${m.imp} × ${raw(1, w)}`, `${raw(1, w)} is less than 1. This would divide by ${w}.`]],
          why: `${w} = ${raw(w, 1)}, because ${w} ÷ 1 = ${w}.` };
      },
      'best-estimate': (r) => {
        const a = r.int(2, 5), b = r.int(2, 4), m = a + r.pick([raw(6, 7), raw(7, 8), raw(8, 9), raw(9, 10)]), k = b + r.pick([raw(1, 7), raw(1, 8), raw(1, 9), raw(1, 10)]);
        return { q: `Which is the best estimate for ${m} × ${k}?`, a: String((a + 1) * b),
          x: [['ignored-fraction-parts', String(a * b), `${m} is much closer to ${a + 1} than to ${a}.`], ['rounded-both-up', String((a + 1) * (b + 1)), `${k} is only just over ${b}, so it rounds to ${b}.`]],
          why: `${m} is about ${a + 1} and ${k} is about ${b}, so the answer is about ${a + 1} × ${b} = ${(a + 1) * b}.` };
      },
    },
    spot: {
      'did-not-flip': (r) => {
        const t = friendly(r, '÷'); if (!t) return null; const { m, k, n, d } = t;
        return { q: `Work out ${m.s} ÷ ${k.s}.`, lines: [maybe(r, 'Change to improper fractions first'), `${m.s} = ${m.imp} and ${k.s} = ${k.imp}`, [`${m.imp} ÷ ${k.imp} = ${m.imp} × ${k.imp}`], `= ${via(m.N * k.N, m.q * k.q)}`], got: mx(m.N * k.N, m.q * k.q), a: mx(n, d),
          why: 'The ÷ was changed to ×, but the second fraction was not flipped.', fix: [`${m.imp} ÷ ${k.imp} = ${mul(m.N, m.q, k.q, k.N)}`] };
      },
      'wrong-improper': (r) => {
        const t = friendly(r, '×'); if (!t || t.m.p === 1) return null; const { m, k, n, d } = t;
        const conv = r.shuffle([[`${m.s} = ${raw(m.bad, m.q)}`], `${k.s} = ${k.imp}`]);
        return { q: `Work out ${m.s} × ${k.s}.`, lines: [...conv, `${raw(m.bad, m.q)} × ${k.imp} = ${via(m.bad * k.N, d)}`], got: mx(m.bad * k.N, d), a: mx(n, d),
          why: `The whole number was multiplied by the numerator. It should be ${m.w} × ${m.q} + ${m.p} = ${m.N}.`, fix: [`${m.s} = ${m.imp}`, mul(m.N, m.q, k.N, k.q)] };
      },
      'wrong-mixed': (r) => {
        const m = mixed(r, 1, 3, [2, 3, 5]), k = mixed(r, 1, 3, [2, 3, 5]), n = m.N * k.N, d = m.q * k.q, w = wholes(n, d), p = n % d;
        if (gcd(n, d) > 1 || p < 1 || p > 9 || p === w || w < 2 || w >= d || gcd(w, d) > 1 || m.s === k.s) return null;
        return { q: `Work out ${m.s} × ${k.s}.`, lines: [`${m.imp} × ${k.imp} = ${raw(n, d)}`, maybe(r, `${n} ÷ ${d} = ${w} remainder ${p}`), [`${raw(n, d)} = ${p}${raw(w, d)}`]], got: p + raw(w, d), a: mx(n, d),
          why: 'The whole number and the remainder were swapped. The remainder is the new numerator.', fix: [`${n} ÷ ${d} = ${w} remainder ${p}`, `${raw(n, d)} = ${mx(n, d)}`] };
      },
      'multiplied-parts-separately': (r) => {
        const t = friendly(r, '×'); if (!t) return null; const { m, k, n, d } = t;
        return { q: `Work out ${m.s} × ${k.s}.`, lines: [[`${m.s} × ${k.s} = ${m.w} × ${k.w} + ${raw(m.p, m.q)} × ${raw(k.p, k.q)}`], maybe(r, `= ${m.w * k.w} + ${mx(m.p * k.p, d)}`), `= ${mx(m.w * k.w * d + m.p * k.p, d)}`], got: mx(m.w * k.w * d + m.p * k.p, d), a: mx(n, d),
          why: 'The wholes and the fractions were multiplied separately, which misses out two parts. Use improper fractions.', fix: [`${m.s} × ${k.s} = ${m.imp} × ${k.imp}`, `= ${via(n, d)}`] };
      },
      'whole-written-wrongly': (r) => {
        const m = mixed(r, 2, 4, [2, 3, 4, 5]), w = r.int(2, 5), conv = r.shuffle([`${m.s} = ${m.imp}`, [`${w} = ${raw(1, w)}`]]);
        return { q: `Work out ${m.s} × ${w}.`, lines: [...conv, `${m.imp} × ${raw(1, w)} = ${via(m.N, m.q * w)}`], got: mx(m.N, m.q * w), a: mx(m.N * w, m.q),
          why: `${w} was written as ${raw(1, w)}, which is less than 1. ${w} = ${raw(w, 1)}.`, fix: [`${w} = ${raw(w, 1)}`, mul(m.N, m.q, w, 1)] };
      },
    },
  });

  /* ---------- 7.01.07 Multi-step calculations ---------- */
  /** three improper numerators over the same denominator, none of them whole */
  const three = (r, q, a, b, c) => { const n = [a, b, c].map(([lo, hi]) => r.int(lo * q + 1, hi * q + q - 1)); return n.some((x) => gcd(x, q) > 1) ? null : n; };
  play('7.01.07', {
    quick: {
      'order-of-operations': (r) => {
        const q = r.pick([2, 3, 4, 5]), t = r.int(2, 4), n = three(r, q, [1, 4], [1, 2], [1, 1]); if (!n) return null; const [A, B] = n, k = mk(wholes(B, q), B % q, q);
        return { q: `Work out ${mx(A, q)} + ${mx(B, q)} × ${t}.`, a: mx(A + B * t, q),
          x: [r.chance(0.45) ? ['forgot-to-multiply', mx(A + B, q), `This only adds. The ${mx(B, q)} needs multiplying by ${t} first.`] : ['left-to-right', mx((A + B) * t, q), 'This adds first. Multiplication comes before addition.'], ['only-whole-part', mx(A + k.w * t * q + k.p, q), `Only the ${k.w} was multiplied by ${t}. The ${raw(k.p, q)} needs multiplying too.`]],
          why: `Multiply first: ${raw(B, q)} × ${t} = ${raw(B * t, q)}. Then ${raw(A, q)} + ${raw(B * t, q)} = ${via(A + B * t, q)}.` };
      },
      'what-comes-first': (r) => {
        const a = mixed(r, 7, 9, [3, 4]).s, b = mixed(r, 1, 3, [2, 5]).s, c = mixed(r, 1, 2, [3, 6]).s, t = r.int(2, 3), br = r.chance(0.5);
        const [ex, right, w1, w2] = br ? [`${t} × (${b} + ${c}) − ${raw(1, 2)}`, `${b} + ${c}`, `${t} × ${b}`, `${c} − ${raw(1, 2)}`] : [`${a} − ${b} × ${t} + ${c}`, `${b} × ${t}`, `${a} − ${b}`, `${t} + ${c}`];
        return { q: `Which part do you work out first?\n${ex}`, a: right,
          x: [['left-to-right', w1, br ? 'This starts from the left. Brackets come before multiplication.' : 'This starts from the left. Multiplication comes before subtraction.'], ['add-or-subtract-first', w2, br ? 'This cuts the brackets in half. Work out everything inside them first.' : 'Multiplication comes before addition.']],
          why: br ? 'BIDMAS: work out the brackets first.' : 'BIDMAS: multiplication comes before addition and subtraction.' };
      },
      'subtract-then-add': (r) => {
        const q = r.pick([5, 7, 9]), n = three(r, q, [5, 7], [1, 2], [1, 1]); if (!n) return null; const [A, B, C] = n;
        return { q: `Work out ${mx(A, q)} − ${mx(B, q)} + ${mx(C, q)}.`, a: mx(A - B + C, q),
          x: [['added-first', mx(A - B - C, q), `This takes away both numbers. The ${mx(C, q)} should be added.`], ['added-all', mx(A + B - C, q), 'The + and − signs were swapped over.']],
          why: `Work from left to right: ${raw(A, q)} − ${raw(B, q)} + ${raw(C, q)} = ${via(A - B + C, q)}.` };
      },
      'three-denominators': (r) => {
        const [a, b, c] = r.pick([[2, 3, 4], [2, 4, 5], [2, 5, 6], [3, 4, 6], [4, 6, 8], [2, 6, 8], [3, 5, 6], [2, 6, 9], [3, 4, 8], [2, 3, 8]]), L = lcm(lcm(a, b), c); if (L === c || L === a * b * c) return null;
        const o = r.shuffle([a, b, c]);
        return { q: `What is the **lowest** common denominator for ${raw(1, o[0])}, ${raw(1, o[1])} and ${raw(1, o[2])}?`, a: String(L),
          x: [r.chance(0.45) ? ['added-the-denominators', String(a + b + c), `This adds the denominators. You need a number that ${a}, ${b} and ${c} all divide into.`] : ['multiplied-all', String(a * b * c), `${a * b * c} works, but it is not the lowest.`], ['used-two-only', String(lcm(a, b) === L ? lcm(b, c) === L ? lcm(a, c) : lcm(b, c) : lcm(a, b)), 'This works for two of the denominators, but not for all three.']],
          why: `${L} is the lowest number that ${a}, ${b} and ${c} all divide into.` };
      },
      'expand-the-bracket': (r) => {
        const q = r.pick([3, 4, 5]), n = three(r, q, [1, 2], [1, 2], [1, 1]), t = r.int(2, 4); if (!n || (n[0] + n[1]) % q === 0) return null; const [A, B] = n;
        return { q: `Work out ${t} × (${mx(A, q)} + ${mx(B, q)}).`, a: mx(t * (A + B), q),
          x: [['ignored-brackets', mx(t * A + B, q), `Only ${mx(A, q)} was multiplied by ${t}. The brackets mean both numbers are multiplied.`], ['forgot-to-multiply', mx(A + B, q), `This is only the brackets. It still needs multiplying by ${t}.`]],
          why: `Brackets first: ${raw(A, q)} + ${raw(B, q)} = ${raw(A + B, q)}. Then ${raw(A + B, q)} × ${t} = ${via(t * (A + B), q)}.` };
      },
    },
    spot: {
      'left-to-right': (r) => {
        const q = r.pick([3, 4, 5]), t = r.int(2, 4), n = three(r, q, [1, 3], [1, 1], [1, 1]); if (!n) return null; const [A, B] = n;
        return { q: `Work out ${mx(A, q)} + ${mx(B, q)} × ${t}.`, lines: [maybe(r, `${mx(A, q)} = ${raw(A, q)} and ${mx(B, q)} = ${raw(B, q)}`), [`${raw(A, q)} + ${raw(B, q)} × ${t} = ${raw(A + B, q)} × ${t}`], `= ${via((A + B) * t, q)}`], got: mx((A + B) * t, q), a: mx(A + B * t, q),
          why: 'The addition was done first. BIDMAS: multiplication comes before addition.', fix: [`${raw(A, q)} + ${raw(B, q)} × ${t} = ${raw(A, q)} + ${raw(B * t, q)}`, `= ${via(A + B * t, q)}`] };
      },
      'one-not-converted': (r) => {
        const [b, d] = r.pick([[3, 6], [2, 4], [4, 8], [2, 6], [5, 10]]), f = d / b, m = mixed(r, 2, 4, [b]), k = mixed(r, 1, 3, [d]), [p] = prop(r, [b]), s = m.N * f + k.N;
        return { q: `Work out ${m.s} + ${k.s} − ${raw(p, b)}.`, lines: [`Improper: ${m.imp} + ${k.imp} − ${raw(p, b)}`, maybe(r, `Use ${d} as the common denominator`), [`= ${raw(m.N * f, d)} + ${raw(k.N, d)} − ${raw(p, d)}`], `= ${via(s - p, d)}`], got: mx(s - p, d), a: mx(s - p * f, d),
          why: `${raw(p, b)} was changed to ${raw(p, d)}. Its numerator should be multiplied by ${f} too.`, fix: [`= ${raw(m.N * f, d)} + ${raw(k.N, d)} − ${raw(p * f, d)}`, `= ${via(s - p * f, d)}`] };
      },
      'ignored-brackets': (r) => {
        const q = r.pick([3, 4, 5]), t = r.int(2, 4), n = three(r, q, [1, 2], [1, 2], [1, 1]); if (!n) return null; const [A, B] = n;
        return { q: `Work out ${t} × (${mx(A, q)} + ${mx(B, q)}).`, lines: [[`${t} × (${mx(A, q)} + ${mx(B, q)}) = ${t} × ${mx(A, q)} + ${mx(B, q)}`], `= ${raw(t * A, q)} + ${raw(B, q)}`, `= ${via(t * A + B, q)}`], got: mx(t * A + B, q), a: mx(t * (A + B), q),
          why: `The brackets were dropped, so only ${mx(A, q)} was multiplied. Work out the brackets first.`, fix: [`${raw(A, q)} + ${raw(B, q)} = ${raw(A + B, q)}`, `${t} × ${raw(A + B, q)} = ${via(t * (A + B), q)}`] };
      },
      'added-before-subtracting': (r) => {
        const q = r.pick([5, 7, 9]), n = three(r, q, [6, 8], [1, 2], [1, 2]); if (!n) return null; const [A, B, C] = n;
        return { q: `Work out ${mx(A, q)} − ${mx(B, q)} + ${mx(C, q)}.`, lines: [maybe(r, `Improper: ${raw(A, q)} − ${raw(B, q)} + ${raw(C, q)}`), [`${raw(A, q)} − ${raw(B, q)} + ${raw(C, q)} = ${raw(A, q)} − ${raw(B + C, q)}`], `= ${via(A - B - C, q)}`], got: mx(A - B - C, q), a: mx(A - B + C, q),
          why: 'The last two numbers were added first. + and − are worked out from left to right.', fix: [`${raw(A, q)} − ${raw(B, q)} + ${raw(C, q)} = ${raw(A - B, q)} + ${raw(C, q)}`, `= ${via(A - B + C, q)}`] };
      },
      'forgot-to-flip': (r) => {
        const q = r.pick([3, 4, 5]), n = three(r, q, [1, 2], [1, 2], [1, 1]), t = r.int(2, 4); if (!n || (n[0] + n[1]) % q === 0 || n[0] === n[1]) return null; const [A, B] = n, s = A + B;
        return { q: `Work out (${mx(A, q)} + ${mx(B, q)}) ÷ ${t}.`, lines: [maybe(r, 'Brackets first'), `${raw(A, q)} + ${raw(B, q)} = ${raw(s, q)}`, [`${raw(s, q)} ÷ ${t} = ${raw(s, q)} × ${raw(t, 1)}`], `= ${via(s * t, q)}`], got: mx(s * t, q), a: mx(s, q * t),
          why: `The ÷ was changed to ×, but ${raw(t, 1)} was not flipped to ${raw(1, t)}.`, fix: [`${raw(s, q)} ÷ ${t} = ${mul(s, q, 1, t)}`] };
      },
    },
  });

  /* ---------- 7.01.08 Fraction word problems ---------- */
  const cup = (t) => t + (t === '1' || t.startsWith('{') ? ' cup' : ' cups'); // {2|3} cup, 1 cup, 1{1|2} cups
  const CUT = [[3, 4], [2, 3], [3, 5], [4, 5]];
  play('7.01.08', {
    quick: {
      'how-many-fit': (r) => {
        const m = mixed(r, 1, 4, [2, 4]), c = r.pick([[1, 4], [1, 8], [3, 8], [1, 5]]), f = raw(...c);
        return { q: `A jug holds ${m.s} litres. A cup holds ${f} litre.\nWhich calculation gives the number of cups the jug can fill?`, a: `${m.s} ÷ ${f}`,
          x: [['multiplied', `${m.s} × ${f}`, `This finds ${f} of a jug.`], ['divided-wrong-way', `${f} ÷ ${m.s}`, 'This is the wrong way round. It asks how many jugs fit into a cup.']],
          why: '“How many fit into” means divide the big amount by the small one.' };
      },
      'part-of-a-part': (r) => {
        const [a, b] = r.pick([[3, 4], [2, 3], [5, 6], [3, 5]]), [c, d] = r.pick([[1, 2], [1, 3], [1, 4]]);
        return { q: `A recipe needs ${raw(a, b)} of a cup of sugar. ${r.name()} makes ${raw(c, d)} of the recipe.\nWhich calculation gives the amount of sugar needed?`, a: `${raw(a, b)} × ${raw(c, d)}`,
          x: [['divided', `${raw(a, b)} ÷ ${raw(c, d)}`, 'Dividing by a fraction less than 1 gives more sugar, not less.'], ['subtracted', `${raw(a, b)} − ${raw(c, d)}`, `This takes away ${raw(c, d)} of a cup, not a fraction of the recipe.`]],
          why: '“A fraction of” an amount means multiply.' };
      },
      'how-much-left': (r) => {
        const [p, q] = r.pick([[2, 5], [3, 5], [3, 4], [2, 3], [3, 8], [5, 8]]), n = q * r.int(3, 9), u = n / q;
        return { q: `${r.name()} has £${n} and spends ${raw(p, q)} of it. How much is left?`, a: `£${n - u * p}`,
          x: [['found-amount-spent', `£${u * p}`, 'This is the amount spent. The question asks how much is left.'], ['one-part-only', `£${u}`, `This is only ${raw(1, q)} of £${n}.`]],
          why: `${raw(1, q)} is £${u}. ${raw(q - p, q)} is left, which is ${q - p} × £${u} = £${n - u * p}.` };
      },
      'whole-pieces': (r) => {
        const l = r.int(4, 11), [p, q] = r.pick(CUT), n = (l * q) / p; if (Number.isInteger(n)) return null;
        return { q: `A ribbon is ${l} m long. How many whole pieces of length ${raw(p, q)} m can be cut from it?`, a: String(Math.floor(n)),
          x: [['rounded-up', String(Math.ceil(n)), `There is not enough ribbon left for piece number ${Math.ceil(n)}.`], ['multiplied', String(Math.floor((l * p) / q)), `This multiplies ${l} by ${raw(p, q)}. “How many can be cut” means divide.`]],
          why: `${l} ÷ ${raw(p, q)} = ${raw(l * q, p)} = ${mx(l * q, p)}, so ${Math.floor(n)} whole pieces with some left over.` };
      },
      'fraction-of-the-rest': (r) => {
        const b = r.int(3, 6), d = r.int(2, 5); if (b === d) return null;
        return { q: `${r.name()} spends ${raw(1, b)} of some money on food, then ${raw(1, d)} of **what is left** on a book.\nWhat fraction of the money is left now?`, a: mx((b - 1) * (d - 1), b * d),
          x: [['took-both-from-whole', mx(b * d - d - b, b * d), `This takes ${raw(1, d)} of all the money. The book cost ${raw(1, d)} of what was left.`], ['added-fractions-spent', mx(b + d, b * d), 'This adds the fractions spent. The question asks what is left.']],
          why: `After the food, ${raw(b - 1, b)} is left. Then ${raw(d - 1, d)} of that is left: ${mul(d - 1, d, b - 1, b)}.` };
      },
      'scale-a-recipe': (r) => {
        const n = r.pick([2, 3, 4]), extra = r.int(1, 3), k = n + extra, u = r.pick([[1, 2], [1, 4], [3, 4], [1, 3], [2, 3]]), M = u[0] * n, cups = mx(M, u[1]); if (!/\{/.test(cups) || k === 2 * n) return null;
        return { q: `A recipe for ${n} people uses ${cup(cups)} of flour. How much flour is needed for ${k} people?`, a: cup(mx(u[0] * k, u[1])),
          x: [['added-extra-people', cup(mx(M + extra * u[1], u[1])), `This adds 1 cup for each extra person. Each person needs ${raw(...u)} of a cup.`], ['multiplied-by-people', cup(mx(M * k, u[1])), `${cup(cups)} is for ${n} people, not for one person.`]],
          why: `One person needs ${cups} ÷ ${n} = ${raw(...u)} of a cup. ${k} people need ${k} × ${raw(...u)} = ${cup(mx(u[0] * k, u[1]))}.` };
      },
    },
    spot: {
      'answered-wrong-question': (r) => {
        const [p, q] = r.pick([[2, 5], [3, 5], [3, 4], [2, 3], [3, 8], [5, 8]]), n = q * r.int(3, 9), u = n / q;
        return { q: `A shop has ${n} hats and sells ${raw(p, q)} of them. How many hats are left?`, lines: [`${raw(1, q)} of ${n} = ${n} ÷ ${q} = ${u}`, `${raw(p, q)} of ${n} = ${p} × ${u} = ${u * p}`, maybe(r, `So ${u * p} hats were sold`), [`Answer: ${u * p} hats are left`]], got: String(u * p), a: String(n - u * p),
          why: `${u * p} is the number of hats sold. Take it away from ${n} to find how many are left.`, fix: [`Sold: ${u * p} hats`, `Left: ${n} − ${u * p} = ${n - u * p} hats`] };
      },
      'fraction-of-wrong-amount': (r) => {
        const b = r.pick([3, 4, 5, 6]), d = r.pick([2, 3, 4]), n = b * d * r.int(1, 3), food = n / b, wrong = n / d, left = n - food; if (left % d || b === d || n < 12 || left - wrong <= 0) return null;
        return { q: `${raw(1, b)} of £${n} is spent on food. Then ${raw(1, d)} of **the rest** is spent on a game. How much money is left?`, lines: [`Food: ${raw(1, b)} of £${n} is £${food}`, maybe(r, `That leaves £${left}`), [`Game: ${raw(1, d)} of £${n} is £${wrong}, so it cost £${wrong}`], `Left: £${n} − £${food} − £${wrong} = £${left - wrong}`], got: `£${left - wrong}`, a: `£${left - left / d}`,
          why: `The game cost ${raw(1, d)} of the rest, and the rest was £${left}, not £${n}.`, fix: [`After food: £${n} − £${food} = £${left}`, `Game: £${left} ÷ ${d} = £${left / d}`, `Left: £${left} − £${left / d} = £${left - left / d}`] };
      },
      'multiplied-not-divided': (r) => {
        const l = r.int(4, 11), [p, q] = r.pick(CUT), n = (l * p) / q, t = (l * q) / p; if (Number.isInteger(n) || Number.isInteger(t)) return null;
        return { q: `A plank is ${l} m long. How many whole pieces of length ${raw(p, q)} m can be cut from it?`, lines: [[`Number of pieces = ${l} × ${raw(p, q)}`], `${l} × ${raw(p, q)} = ${via(l * p, q)}`, `So ${Math.floor(n)} whole pieces can be cut`], got: String(Math.floor(n)), a: String(Math.floor(t)),
          why: '“How many pieces can be cut” means divide by the length of one piece.', fix: [`${l} ÷ ${raw(p, q)} = ${l} × ${raw(q, p)}`, `= ${via(l * q, p)}`, `${Math.floor(t)} whole pieces can be cut`] };
      },
      'rounded-up': (r) => {
        const l = r.int(4, 11), [p, q] = r.pick(CUT), t = (l * q) / p; if (Number.isInteger(t)) return null;
        return { q: `A plank is ${l} m long. How many whole pieces of length ${raw(p, q)} m can be cut from it?`, lines: [maybe(r, `Work out ${l} ÷ ${raw(p, q)}`), `${l} ÷ ${raw(p, q)} = ${l} × ${raw(q, p)}`, `= ${via(l * q, p)}`, [`So ${Math.ceil(t)} whole pieces can be cut`]], got: String(Math.ceil(t)), a: String(Math.floor(t)),
          why: `There is only enough wood for ${Math.floor(t)} whole pieces. The last bit is shorter than ${raw(p, q)} m.`, fix: [`${via(l * q, p)}`, `${Math.floor(t)} whole pieces can be cut`] };
      },
      'added-extra-people': (r) => {
        const n = r.pick([2, 3, 4]), extra = r.int(1, 3), k = n + extra, u = r.pick([[1, 2], [1, 4], [3, 4], [1, 3], [2, 3]]), M = u[0] * n, cups = mx(M, u[1]); if (!/\{/.test(cups)) return null;
        const g = mx(M + extra * u[1], u[1]), a = mx(u[0] * k, u[1]);
        return { q: `A recipe for ${n} people uses ${cup(cups)} of flour. How much flour is needed for ${k} people?`, lines: [`${k} people is ${extra} more than ${n}`, [`${extra} more ${extra === 1 ? 'person needs 1 more cup' : `people need ${extra} more cups`}`], maybe(r, `${cups} + ${extra} = ${g}`), `Answer: ${cup(g)}`], got: g, a,
          why: `One person does not need a whole cup. Each person needs ${cups} ÷ ${n} = ${raw(...u)} of a cup.`, fix: [`One person: ${cups} ÷ ${n} = ${raw(...u)} cup`, `${k} people: ${k} × ${raw(...u)} = ${cup(a)}`] };
      },
    },
  });
})();
