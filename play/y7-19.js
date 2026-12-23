/* Quick test and Spot the mistake · Year 7 · Unit 7.19 Percentages
   Calculators: every question is made to be done on paper, except the few marked calc (awkward percentages such as 37% or ÷ 0.85). */
(function () {
  const { play, maybe, fmt: F } = RS;
  const t = (v) => F.n(F.round(v, 6)), pc = (v) => `${t(v)}%`, whole = (v) => Math.abs(v - Math.round(v)) < 1e-9;
  const two = (r, list) => r.shuffle(list.filter(Boolean)).slice(0, 2);
  /** pounds as text: whole pounds without pence (£96), otherwise £64.80 */
  const P = (v) => { const p = Math.round(v * 100); return p % 100 === 0 ? `£${F.n(p / 100)}` : `£${(p / 100).toFixed(2)}`; };
  /** "a" or "an" in front of a percentage: an 8%, an 18%, a 20% */
  const an = (v) => (/^(8|11$|18$)/.test(String(v)) ? 'an' : 'a'), An = (v) => (an(v) === 'an' ? 'An' : 'A');
  /** the number in an answer such as £64.80 or 45 kg */
  const num = (s) => parseFloat(String(s).replace(/[^0-9.]/g, ''));
  /** two wrong answers, chosen so that the right answer is the smallest, the middle and the biggest about equally often */
  const spread = (r, a, list) => {
    const L = r.shuffle(list.filter(Boolean)), v = num(a), lo = L.filter((o) => num(o[1]) < v), hi = L.filter((o) => num(o[1]) > v);
    for (const w of r.shuffle(['smallest', 'middle', 'biggest'])) { if (w === 'smallest' && hi.length > 1) return hi.slice(0, 2); if (w === 'biggest' && lo.length > 1) return lo.slice(0, 2); if (w === 'middle' && lo.length && hi.length) return [lo[0], hi[0]]; }
    return L.slice(0, 2);
  };
  /** true when the right answer is the only one with pence, or the only one without */
  const hasP = (s) => /\.\d\d$/.test(s), odd = (a, x) => x.every((o) => hasP(o[1]) !== hasP(a));
  /** true when the price is a whole number of pence */
  const pence = (...a) => a.every((v) => whole(v * 100));
  /** something that could cost that much */
  const ITEMS = [['book', 5, 20], ['game', 10, 60], ['lamp', 15, 90], ['bag', 15, 90], ['jumper', 15, 70], ['chair', 30, 150], ['coat', 40, 220], ['watch', 40, 400], ['bike', 100, 900], ['phone', 100, 900], ['TV', 150, 1200], ['sofa', 250, 2000]];
  const item = (r, v) => r.pick(ITEMS.filter(([, lo, hi]) => v >= lo && v <= hi))[0];
  /** a price in steps, with an item that suits it */
  const price = (r, lo, hi, step) => r.int(Math.ceil(lo / step), Math.floor(hi / step)) * step;

  /* ---------- 7.19.01 Percentages, fractions and decimals ---------- */
  const FR = [[1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [3, 10], [7, 10], [3, 20], [7, 20], [9, 20], [11, 20], [13, 20], [17, 20], [19, 20], [3, 25], [4, 25], [7, 25], [8, 25], [9, 25], [12, 25], [16, 25], [3, 50], [7, 50], [9, 50], [11, 50], [17, 50], [23, 50]];
  play('7.19.01', {
    quick: {
      'percentage-to-decimal': (r) => {
        const p = r.pick([r.int(2, 9), r.int(11, 98), r.int(101, 185)]);
        return { q: `Write ${p}% as a decimal.`, a: t(p / 100), x: two(r, [['just-removed-the-sign', String(p), `${p} is the same as ${F.n(p * 100, { sep: p >= 100 })}%. Divide by 100 to change a percentage to a decimal.`], ['divided-by-10', t(p / 10), `This is ${p} ÷ 10. Per cent means out of 100, so divide by 100.`], ['divided-by-1000', t(p / 1000), `This is ${p} ÷ 1000. Per cent means out of 100, so divide by 100.`]]), why: `${p} ÷ 100 = ${t(p / 100)}.` };
      },
      'decimal-to-percentage': (r) => {
        const p = r.pick([r.int(2, 9), r.int(1, 9) * 10, r.int(11, 98), r.int(11, 19) * 10, r.int(101, 185)]), d = p / 100;
        return { q: `Write ${t(d)} as a percentage.`, a: pc(p), x: two(r, [['times-10', pc(p / 10), `This is ${t(d)} × 10. Multiply by 100.`], ['times-1000', pc(p * 10), `This is ${t(d)} × 1000. Multiply by 100.`], ['just-added-the-sign', pc(d), `${pc(d)} is a different number: it means ${t(d)} out of 100. Multiply by 100.`]]), why: `${t(d)} × 100 = ${p}.` };
      },
      'fraction-to-percentage': (r) => {
        const [a, b] = r.pick(FR), p = (100 * a) / b;
        return { q: `Write {${a}|${b}} as a percentage.`, a: pc(p),
          x: two(r, [['used-the-top', pc(a), `This uses only the top number. {${a}|${b}} means ${a} out of ${b}, not ${a} out of 100.`], a > 1 ? ['one-part-only', pc(100 / b), `This is {1|${b}}. Multiply it by ${a}.`] : null, ['used-what-is-left', pc(100 - p), `This is the rest of the whole, {${b - a}|${b}}.`], p >= 20 ? null : ['used-the-bottom', pc(b), `This uses only the bottom number. Change the fraction so that it is out of 100.`]]),
          why: `Multiply the top and bottom by ${100 / b}: {${a}|${b}} = {${p}|100} = ${p}%.` };
      },
      'percentage-to-fraction': (r) => {
        const [a, b] = r.pick(FR), p = (100 * a) / b;
        return { q: `Write ${p}% as a fraction in its simplest form.`, a: F.frac(a, b),
          x: two(r, [['one-over-it', `{1|${p}}`, `Per cent means out of 100, so ${p}% is {${p}|100}, not {1|${p}}.`], ['used-what-is-left', F.frac(b - a, b), `This is ${100 - p}%, the rest of the whole.`], ['simplified-wrongly', F.frac(a, 2 * b), `This is ${t(p / 2)}%. Divide the top and the bottom by the same number.`]]),
          why: `${p}% = {${p}|100}. Divide the top and bottom by ${100 / b} to get {${a}|${b}}.` };
      },
      'less-than-one-percent': (r) => {
        const s = r.pick([1, 2, 3, 4, 5, 6, 7, 8, 9, 0.5, 1.5, 2.5, 3.5, 4.5, 7.5]) / 10;
        return { q: `Write ${t(s)}% as a decimal.`, a: t(s / 100),
          x: two(r, [['ignored-the-sign', t(s), `This is ${t(s * 100)}%. You still need to divide by 100.`], ['divided-by-10', t(s / 10), `This is ${t(s)} ÷ 10. Divide by 100.`], ['divided-by-1000', t(s / 1000), `This is ${t(s)} ÷ 1000. Divide by 100.`]]), why: `${t(s)} ÷ 100 = ${t(s / 100)}.` };
      },
      'biggest-or-smallest': (r) => {
        const [a, b] = r.pick(FR), f = (100 * a) / b, d = r.int(1, 9) * 10, p = r.int(3, 95), big = r.chance(0.5), all = [[f, `{${a}|${b}}`, `{${a}|${b}} = ${f}%`], [d, t(d / 100), `${t(d / 100)} = ${d}%`], [p, `${p}%`, `This is ${p}%`]];
        const v = all.map((o) => o[0]); if (new Set(v).size < 3) return null; const sorted = all.slice().sort((x, y) => (big ? y[0] - x[0] : x[0] - y[0])); if (Math.abs(sorted[0][0] - sorted[1][0]) > 30) return null;
        return { q: `Which of these is the ${big ? 'biggest' : 'smallest'}?`, a: sorted[0][1], x: [['chose-the-middle-one', sorted[1][1], `${sorted[1][2]}, but another number is ${big ? 'bigger' : 'smaller'}. Change them all to percentages.`], ['chose-the-other-end', sorted[2][1], `${sorted[2][2]}, which is the ${big ? 'smallest' : 'biggest'}. Change them all to percentages.`]],
          why: `As percentages: ${sorted.map((o) => `${o[1]} is ${o[0]}%`).filter((z, i) => !sorted[i][1].endsWith('%')).join(' and ')}. So ${sorted[0][1]} is the ${big ? 'biggest' : 'smallest'}.` };
      },
    },
    spot: {
      'divided-by-10': (r) => {
        const p = r.int(2, 9), f = F.frac(p, 10);
        const fr = r.chance(0.5);
        return { q: fr ? `Write ${p}% as a fraction in its simplest form.` : `Write ${p}% as a decimal.`, lines: fr ? [[`${p}% = {${p}|10}`], `Answer: ${f}`] : [maybe(r, 'Divide to change a percentage to a decimal'), [`${p}% = ${p} ÷ 10`], `Answer: ${t(p / 10)}`], got: fr ? f : t(p / 10), a: fr ? F.frac(p, 100) : t(p / 100),
          why: 'Per cent means out of 100, not out of 10.', fix: fr ? [`${p}% = {${p}|100}`, `Answer: ${F.frac(p, 100)}`] : [`${p}% = ${p} ÷ 100`, `Answer: ${t(p / 100)}`] };
      },
      'changed-the-bottom-only': (r) => {
        const [a, b] = r.pick(FR), m = 100 / b;
        return { q: `Write {${a}|${b}} as a percentage.`, lines: [`${b} × ${m} = 100`, [`{${a}|${b}} = {${a}|100}`], `Answer: ${a}%`], got: `${a}%`, a: `${a * m}%`,
          why: `The bottom was multiplied by ${m}, so the top must be multiplied by ${m} too.`, fix: [`{${a}|${b}} = {${a * m}|100}`, `Answer: ${a * m}%`] };
      },
      'tenths-as-hundredths': (r) => {
        const k = r.int(1, 9), w = r.int(1, 4), d = w + k / 10;
        return { q: `Write ${t(d)} as a percentage.`, lines: r.chance(0.5) ? [`${w} = ${w * 100}%`, [`${t(k / 10)} = ${k}%`], `Total: ${w * 100 + k}%`] : [[`${t(k / 10)} = ${k}%`], `${w} = ${w * 100}%`, `Total: ${w * 100 + k}%`], got: `${w * 100 + k}%`, a: `${w * 100 + k * 10}%`,
          why: `${t(k / 10)} is ${k} tenths, and ${k} tenths = ${k * 10} hundredths.`, fix: [`${t(k / 10)} = ${k * 10}%`, `Total: ${w * 100 + k * 10}%`] };
      },
      'ignored-the-sign': (r) => {
        const s = r.int(1, 9), d = s / 10, dec = r.chance(0.5);
        return dec ? { q: `Write ${t(d)}% as a decimal.`, lines: [`Per cent means out of 100`, [`${t(d)}% is the same as ${t(d)}`], `Answer: ${t(d)}`], got: t(d), a: t(d / 100), why: `${t(d)} is the same as ${s * 10}%. The % sign means you must divide by 100.`, fix: [`${t(d)}% = ${t(d)} ÷ 100`, `Answer: ${t(d / 100)}`] }
          : { q: `Write ${t(d)}% as a fraction in its simplest form.`, lines: [[`${t(d)}% is the same as ${t(d)}`], `${t(d)} = {${s}|10}`, `Answer: ${F.frac(s, 10)}`], got: F.frac(s, 10), a: F.frac(s, 1000), why: `${t(d)} is the same as ${s * 10}%. The % sign means you must divide by 100.`, fix: [`${t(d)}% = {${t(d)}|100} = {${s}|1000}`, `Answer: ${F.frac(s, 1000)}`] };
      },
      'decimal-put-in-order-wrongly': (r) => {
        const k = r.int(2, 9), p = r.int(k + 1, k * 10 - 1), [a, b] = r.pick(FR), f = (100 * a) / b, O = [[t(k / 10), k * 10, k], [`${p}%`, p, p], [`{${a}|${b}}`, f, f]]; if (new Set([k * 10, k, p, f]).size < 4) return null;
        const show = (i) => O.slice().sort((x, y) => x[i] - y[i]).map((o) => o[0]).join(', '), L = [[`${t(k / 10)} = ${k}%`], `{${a}|${b}} = ${f}%`];
        return { q: `Write these in order, smallest first.\n${r.shuffle(O).map((o) => o[0]).join('   ')}`, lines: [...r.shuffle(L), `Order: ${show(2)}`], got: show(2), a: show(1),
          why: `${t(k / 10)} × 100 = ${k * 10}, so ${t(k / 10)} is ${k * 10}%.`, fix: [`${t(k / 10)} = ${k * 10}%`, `Order: ${show(1)}`] };
      },
    },
  });

  /* ---------- 7.19.02 Finding a percentage of an amount ---------- */
  const PLACES = ['walk to school', 'have school lunch', 'play a sport', 'learn an instrument', 'have a pet'];
  play('7.19.02', {
    quick: {
      'build-it-up': (r) => {
        const p = r.pick([15, 35, 45, 55, 65]), A = r.int(3, 25) * 20, v = (p * A) / 100, T10 = Math.floor(p / 10); if (A === 100) return null;
        return { q: `What is ${p}% of ${A} kg?`, a: `${v} kg`,
          x: spread(r, `${v} kg`, [['divided-by-5-for-5-percent', `${((T10 + 2) * A) / 10} kg`, `This uses ${A} ÷ 5 for 5%, but that is 20%. 5% is half of 10%.`], ['five-percent-as-5', `${(T10 * A) / 10 + 5} kg`, `5% of ${A} is not 5. It is half of 10%: ${A / 10} ÷ 2 = ${A / 20}.`], ['forgot-the-5-percent', `${(T10 * A) / 10} kg`, `This is ${T10 * 10}%. Add 5% as well.`], ['ten-percent-again', `${((T10 + 1) * A) / 10} kg`, `This is ${(T10 + 1) * 10}%. 5% is only half of 10%.`]]),
          why: `10% is ${A / 10}${T10 > 1 ? `, so ${T10 * 10}% is ${(T10 * A) / 10}` : ''}. 5% is ${A / 20}. Add them: ${(T10 * A) / 10} + ${A / 20} = ${v}.` };
      },
      'one-percent-first': (r) => {
        const p = r.int(2, 9), A = r.int(2, 9) * 100, v = (p * A) / 100;
        return { q: `What is ${p}% of ${A} g?`, a: `${v} g`,
          x: spread(r, `${v} g`, [['found-10-percent', `${v * 10} g`, `This is ${p * 10}%. To find 1%, divide by 100, not by 10.`], ['one-percent-only', `${A / 100} g`, `This is 1%. Multiply it by ${p}.`], ['divided-by-1000', `${t(v / 10)} g`, `This is ${p} × ${A} ÷ 1000. Divide by 100.`], whole(A / p) && A / p !== v ? ['divided-by-the-percentage', `${A / p} g`, `This is ${A} ÷ ${p}. For ${p}%, find 1% and multiply by ${p}.`] : null]),
          why: `1% is ${A} ÷ 100 = ${A / 100}, so ${p}% is ${p} × ${A / 100} = ${v}.` };
      },
      'two-and-a-half-percent': (r) => {
        const A = r.int(2, 30) * 20, v = A / 40, x = spread(r, P(v), [['stopped-at-5-percent', P(2 * v), 'This is 5%. Halve it again to get 2.5%.'], ['found-25-percent', P(10 * v), 'This is 25%, which is ten times too big.'], ['halved-once-too-often', P(v / 2), 'This is 1.25%. Halve 10% twice, not three times.'], ['found-2-percent', P(A / 50), 'This is 2%. 2.5% is half of 5%.']]); if (!pence(v / 2) || odd(P(v), x)) return null;
        return { q: `What is 2.5% of £${A}?`, a: P(v), x,
          why: `10% is £${A / 10}, 5% is £${A / 20} and 2.5% is half of that, ${P(v)}.` };
      },
      'which-calculation': (r) => {
        const p = r.pick([r.int(2, 9), r.int(2, 9), r.int(11, 95)]), A = r.int(12, 98) * 10 + r.pick([0, 5]);
        return { q: `Which calculation finds ${p}% of ${A}?`, a: `${t(p / 100)} × ${A}`,
          x: two(r, [['divided-by-10', `${t(p / 10)} × ${A}`, `${t(p / 10)} is ${p * 10}%. Write ${p}% as ${p} ÷ 100.`], ['divided-by-the-percentage', `${A} ÷ ${p}`, `This finds one of ${p} equal parts. "Of" means multiply.`], ['added-it-on', `${t(1 + p / 100)} × ${A}`, `This increases ${A} by ${p}%. It does not find ${p}% of it.`]]),
          why: `${p}% = ${t(p / 100)}, and "of" means multiply.` };
      },
      'how-many-do-not': (r) => {
        const p = r.pick([15, 20, 25, 30, 35, 40, 45, 55, 60, 65, 70, 75, 80, 85]), A = r.int(6, 24) * 20, v = (p * A) / 100, w = r.pick(PLACES); if (A - v === p || A - v === 100 - p) return null;
        return { q: `There are ${A} pupils in Year 7. ${p}% of them ${w}.\nHow many do not?`, a: String(A - v),
          x: spread(r, String(A - v), [['found-the-wrong-group', String(v), `These are the pupils who do. Subtract from ${A}.`], ['subtracted-the-percentage', String(A - p), `This is ${A} − ${p}. Find ${p}% of ${A} first.`], ['answer-as-a-percentage', String(100 - p), `This is the percentage who do not. Find ${100 - p}% of ${A}.`]]),
          why: `${p}% of ${A} = ${v}, and ${A} − ${v} = ${A - v}.` };
      },
      'with-a-calculator': (r) => {
        const p = r.pick([13, 17, 19, 23, 27, 29, 33, 37, 41, 43, 47, 53, 57, 63, 67, 73, 77, 83]), A = r.int(120, 960), v = (p * A) / 100; if (A % 10 === 0) return null;
        return { calc: true, q: `What is ${p}% of £${A}?`, a: P(v), x: spread(r, P(v), [['found-what-is-left', P(A - v), `This is ${100 - p}%, what is left when you take away ${p}%.`], ['divided-by-the-percentage', P(Math.round((A * 100) / p) / 100), `This is ${A} ÷ ${p}. Multiply ${A} by ${t(p / 100)} instead.`], ['added-it-on', P(A + v), `This is £${A} **plus** ${p}%. Find only ${p}%.`], ['decimal-point-slip', P(Math.round(v * 10) / 100), `This is 0.0${p} × ${A}. Write ${p}% as ${t(p / 100)}.`]]), why: `${t(p / 100)} × ${A} = ${t(v)}, which is ${P(v)}.` };
      },
    },
    spot: {
      'five-percent-as-5': (r) => {
        const p = r.pick([15, 25, 35, 45]), T10 = (p - 5) / 10, A = r.int(3, 25) * 20; if (A === 100) return null; const big = (T10 * A) / 10;
        return { q: `Find ${p}% of £${A}.`, lines: [`10% is £${A / 10}`, T10 > 1 ? `${T10 * 10}% is £${big}` : null, ['5% is £5'], `${p}% is £${big} + £5 = £${big + 5}`], got: `£${big + 5}`, a: `£${big + A / 20}`,
          why: `5% is half of 10%, so it is half of £${A / 10}.`, fix: [`5% is £${A / 10} ÷ 2 = £${A / 20}`, `${p}% is £${big} + £${A / 20} = £${big + A / 20}`] };
      },
      'divided-by-the-percentage': (r) => {
        const p = r.pick([5, 20, 25]), A = r.int(2, 12) * 100; if ((p * A) / 100 === A / p) return null;
        return { q: `Find ${p}% of ${A} g.`, lines: [[`To find ${p}%, divide by ${p}`], `${A} ÷ ${p} = ${A / p}`, `Answer: ${A / p} g`], got: `${A / p} g`, a: `${(p * A) / 100} g`,
          why: `Dividing by 10 finds 10%, but this does not work for ${p}%. ${p}% = ${F.frac(p, 100)}, so divide by ${100 / p}.`, fix: [`To find ${p}%, divide by ${100 / p}`, `${A} ÷ ${100 / p} = ${(p * A) / 100}`, `Answer: ${(p * A) / 100} g`] };
      },
      'single-digit-decimal': (r) => {
        const p = r.int(2, 9), A = r.int(2, 12) * 50;
        return { q: `Find ${p}% of ${A} ml.`, lines: [maybe(r, '"Of" means multiply'), [`${p}% = ${t(p / 10)}`], `${t(p / 10)} × ${A} = ${(p * A) / 10}`, `Answer: ${(p * A) / 10} ml`], got: `${(p * A) / 10} ml`, a: `${t((p * A) / 100)} ml`,
          why: `${t(p / 10)} is ${p * 10}%. Divide ${p} by 100, not by 10.`, fix: [`${p}% = ${t(p / 100)}`, `${t(p / 100)} × ${A} = ${t((p * A) / 100)}`, `Answer: ${t((p * A) / 100)} ml`] };
      },
      'percentage-of-the-wrong-whole': (r) => {
        const p = r.pick([20, 30, 40, 50, 60]), q = r.pick([10, 20, 25, 50]), N = r.int(2, 10) * 100, g = (p * N) / 100, w = (q * g) / 100, bad = (q * N) / 100; if (!whole(w)) return null;
        return { q: `A school has ${N} pupils. ${p}% are in the choir. ${q}% of the choir sing solos. How many sing solos?`, lines: r.chance(0.5) ? [`Choir: ${p}% of ${N} = ${g}`, [`Solos: ${q}% of ${N} = ${bad}`], `Answer: ${bad}`] : [maybe(r, `${p}% of the pupils are in the choir`), `Choir: ${p}% of ${N} = ${g}`, [`Solos: ${q}% of ${N} = ${bad}`], `Answer: ${bad}`], got: String(bad), a: String(w),
          why: `The ${q}% is of the choir, not of the whole school.`, fix: [`Solos: ${q}% of ${g} = ${w}`, `Answer: ${w}`] };
      },
      'answered-for-the-wrong-group': (r) => {
        const p = r.pick([15, 20, 30, 35, 40, 45, 60, 70]), A = r.int(6, 24) * 20, v = (p * A) / 100, w = r.pick(PLACES);
        return { q: `There are ${A} pupils in Year 7. ${p}% of them ${w}. How many do not?`, lines: [`10% of ${A} = ${A / 10}`, `${p}% of ${A} = ${v}`, [`So ${v} pupils do not`], `Answer: ${v}`], got: `${v}`, a: `${A - v}`,
          why: `${v} is the number of pupils who do. Subtract it from ${A}.`, fix: [`${A} − ${v} = ${A - v}, so ${A - v} pupils do not`, `Answer: ${A - v}`] };
      },
    },
  });

  /* ---------- 7.19.03 One number as a percentage of another ---------- */
  play('7.19.03', {
    quick: {
      'score-as-a-percentage': (r) => {
        const b = r.pick([20, 25, 40, 50]), a = r.int(Math.ceil(b * 0.2), b - 2), p = (100 * a) / b; if (!whole(p * 2) || a * 2 === b || p === a || p === b) return null;
        return { q: `Write ${a} out of ${b} as a percentage.`, a: pc(p),
          x: two(r, [['used-the-top', pc(a), `This is ${a} out of 100. Here it is ${a} out of ${b}.`], ['used-what-is-left', pc(100 - p), `This is the other ${b - a} out of ${b}.`], ['added-not-multiplied', pc(100 - b + a), `This adds ${100 - b} to both numbers. Multiply both by ${t(100 / b)} instead.`]]),
          why: `{${a}|${b}} = {${t(p)}|100} = ${pc(p)}.` };
      },
      'change-the-units': (r) => {
        const k = r.pick([2, 4, 5]), money = r.chance(0.5), sm = money ? r.int(1, 19) * 5 : r.int(1, 19) * 50, whole2 = k * (money ? 100 : 1000), p = (100 * sm) / whole2, u = money ? 'p' : ' g', big = money ? `£${k}` : `${k} kg`, one = money ? 100 : 1000; if (!whole(p * 10) || p === k) return null;
        return { q: `Write ${sm}${u} as a percentage of ${big}.`, a: pc(p),
          x: two(r, [['used-only-one', pc((100 * sm) / one), `This is a percentage of ${money ? '£1' : '1 kg'}. ${big} is ${whole2}${u}.`], ['used-what-is-left', pc(100 - p), `This is the rest of the ${big}, not the ${sm}${u}.`], ['units-slip', pc(p / 10), `This is ten times too small. There are ${one}${u} in ${money ? '£1' : '1 kg'}, so ${big} is ${whole2}${u}.`]]),
          why: `${big} is ${whole2}${u}, and ${sm} ÷ ${whole2} = ${t(p / 100)}, which is ${pc(p)}.` };
      },
      'which-calculation': (r) => {
        const b = r.int(20, 90), a = r.int(6, b - 5);
        return { q: `Which calculation finds ${a} as a percentage of ${b}?`, a: `${a} ÷ ${b} × 100`,
          x: two(r, [['divided-the-wrong-way', `${b} ÷ ${a} × 100`, `${b} is the whole, so divide **by** ${b}.`], ['found-a-percentage-of', `${a} ÷ 100 × ${b}`, `This finds ${a}% of ${b}.`], ['used-the-difference', `${b - a} ÷ ${b} × 100`, `This uses the ${b - a} that is left, not the ${a}.`]]),
          why: `Write ${a} as a fraction of the whole, {${a}|${b}}. Then multiply by 100.` };
      },
      'find-the-whole-first': (r) => {
        const near = r.chance(0.5) ? r.pick([[12, 20], [10, 40], [4, 16], [8, 32], [6, 24], [5, 20], [15, 25], [9, 36], [10, 30], [15, 60], [6, 10], [4, 12], [7, 28], [24, 40], [21, 28]]) : null, T = near ? near[0] + near[1] : r.pick([20, 25, 40, 50]), g = near ? near[0] : r.int(3, T - 3), b = T - g, p = (100 * g) / T, [A, B] = r.pick([['girls', 'boys'], ['adults', 'children'], ['red pens', 'blue pens'], ['cats', 'dogs']]); if (g === b || !whole(p * 2) || p === g || p === b) return null; const place = { girls: 'a club', adults: 'a choir', 'red pens': 'a box', cats: 'a rescue centre' }[A];
        return { q: `There are ${g} ${A} and ${b} ${B} in ${place}.\nWhat percentage are ${A}?`, a: pc(p),
          x: two(r, [['found-the-other-group', pc(100 - p), `This is the percentage of ${B}.`], ['used-the-number', pc(g), `There are ${g} ${A}, but out of ${T}, not out of 100.`], g < b && whole((1000 * g) / b) ? ['left-out-the-total', pc((100 * g) / b), `This divides by the number of ${B}. Divide by the total, ${T}.`] : null]),
          why: `The total is ${g} + ${b} = ${T}, and {${g}|${T}} = {${t(p)}|100} = ${pc(p)}.` };
      },
      'best-score': (r) => {
        const S = r.shuffle([10, 20, 25, 50]).slice(0, 3).map((b) => { const a = r.int(Math.ceil(b * 0.6), b - 1); return { a, b, p: (100 * a) / b }; }); if (new Set(S.map((s) => s.p)).size < 3) return null;
        S.sort((x, y) => y.p - x.p); const [w, u, v] = S, ll = Math.min(...S.map((s) => s.b - s.a)), mm = Math.max(...S.map((s) => s.a)); if (w.p - v.p > 20) return null;
        const tag = (s) => (s.a === mm && w.a !== mm ? ['chose-most-marks', 'It has the most marks, but the test had more marks too.'] : s.b - s.a === ll && w.b - w.a !== ll ? ['chose-fewest-lost', 'It has the fewest marks lost, but the test was shorter.'] : ['did-not-compare', 'Change every score to a percentage.']);
        if (tag(u)[0] === tag(v)[0]) return null;
        return { q: 'Which is the best score?', a: `${w.a} out of ${w.b}`, x: [u, v].map((s) => [tag(s)[0], `${s.a} out of ${s.b}`, `This is ${t(s.p)}%. ${tag(s)[1]}`]), why: `${w.a} out of ${w.b} is ${w.p}%. The others are ${u.p}% and ${v.p}%.` };
      },
    },
    spot: {
      'divided-the-wrong-way': (r) => {
        const [a, b] = r.pick([[4, 5], [8, 20], [16, 40], [20, 25], [20, 50], [5, 20], [10, 25], [40, 50], [10, 40], [25, 50], [5, 8], [25, 40], [16, 20], [20, 80], [12, 30], [24, 60], [30, 75], [40, 64]]), q = b / a;
        return { q: `Write ${a} as a percentage of ${b}.`, lines: [[`The fraction is {${b}|${a}}`], `${b} ÷ ${a} = ${t(q)}`, `${t(q)} × 100 = ${t(q * 100)}`, `Answer: ${pc(q * 100)}`], got: pc(q * 100), a: pc((100 * a) / b),
          why: `${b} is the whole, so it goes on the bottom. ${a} is less than ${b}, so the answer is less than 100%.`, fix: [`The fraction is {${a}|${b}}`, `${a} ÷ ${b} = ${t(a / b)}`, `Answer: ${pc((100 * a) / b)}`] };
      },
      'units-slip': (r) => {
        const kg = r.chance(0.5), k = r.pick([1, 2, 4, 5]), sm = r.pick([10, 20, 40, 50, 60, 80, 100, 120, 150]), W = k * 100, u = kg ? 'g' : 'm', U = kg ? 'kg' : 'km', bad = (100 * sm) / W, ok = bad / 10; if (sm >= W || !whole(bad * 2)) return null;
        return { q: `Write ${sm} ${u} as a percentage of ${k} ${U}.`, lines: [[`${k} ${U} = ${W} ${u}`], `${sm} ÷ ${W} = ${t(sm / W)}`, `Answer: ${pc(bad)}`], got: pc(bad), a: pc(ok),
          why: `There are 1000 ${u} in 1 ${U}, not 100.`, fix: [`${k} ${U} = ${W * 10} ${u}`, `${sm} ÷ ${W * 10} = ${t(sm / W / 10)}`, `Answer: ${pc(ok)}`] };
      },
      'left-out-the-total': (r) => {
        const [g, b] = r.pick([[12, 20], [10, 40], [4, 16], [8, 32], [6, 24], [5, 20], [15, 25], [9, 36], [10, 30], [15, 60], [6, 10], [3, 5], [7, 28], [12, 48], [9, 16], [18, 32], [27, 48]]), T = g + b, bad = (100 * g) / b, ok = (100 * g) / T; if (!whole(bad * 100) || !whole(ok * 2)) return null; const [A, B, pl] = r.pick([['girls', 'boys', 'a club'], ['adults', 'children', 'a choir'], ['red pens', 'blue pens', 'a box'], ['cats', 'dogs', 'a rescue centre']]);
        return { q: `There are ${g} ${A} and ${b} ${B} in ${pl}. What percentage are ${A}?`, lines: [maybe(r, `There are ${g} ${A}`), [`The fraction that are ${A} is {${g}|${b}}`], `${g} ÷ ${b} = ${t(g / b)}`, `Answer: ${pc(bad)}`], got: pc(bad), a: pc(ok),
          why: `The bottom number must be the total, not just the number of ${B}.`, fix: [`Total: ${g} + ${b} = ${T}, so the fraction is {${g}|${T}}`, `${g} ÷ ${T} = ${t(g / T)}`, `Answer: ${pc(ok)}`] };
      },
      'added-not-multiplied': (r) => {
        const b = r.pick([20, 25, 50]), a = r.int(3, b - 3), m = 100 / b, d = 100 - b;
        return { q: `Write ${a} out of ${b} as a percentage.`, lines: [maybe(r, `The fraction is {${a}|${b}}`), `${b} + ${d} = 100`, [`{${a}|${b}} = {${a + d}|100}`], `Answer: ${a + d}%`], got: `${a + d}%`, a: `${a * m}%`,
          why: 'Adding the same number to the top and bottom changes the fraction. Multiply instead.', fix: [`{${a}|${b}} = {${a * m}|100}`, `Answer: ${a * m}%`] };
      },
      'answered-for-the-wrong-group': (r) => {
        const b = r.pick([20, 25, 40, 50]), a = r.int(3, b - 3), p = (100 * a) / b, w = r.pick(PLACES); if (!whole(p * 2) || p === 50) return null;
        return { q: `${a} out of ${b} pupils ${w}. What percentage do not?`, lines: [`${a} ÷ ${b} = ${t(a / b)}`, `${t(a / b)} × 100 = ${t(p)}`, [`So ${pc(p)} do not`], `Answer: ${pc(p)}`], got: `${pc(p)}`, a: `${pc(100 - p)}`,
          why: `${pc(p)} is the percentage who do. The rest do not.`, fix: [`100 − ${t(p)} = ${t(100 - p)}, so ${pc(100 - p)} do not`, `Answer: ${pc(100 - p)}`] };
      },
    },
  });

  /* ---------- 7.19.04 Percentage increase and decrease ---------- */
  const M = (p) => t(1 + p / 100);
  play('7.19.04', {
    quick: {
      'increase-or-decrease': (r) => {
        const s = r.sign(), p = r.pick([5, 10, 15, 20, 30, 40]), A = r.int(2, 20) * 20, d = (p * A) / 100, a = A + s * d; if (A === 100) return null; const w = s > 0 ? 'Increase' : 'Decrease';
        return { q: `${w} ${A} kg by ${p}%.`, a: `${t(a)} kg`,
          x: two(r, [A + s * p > 0 ? ['treated-percent-as-kg', `${A + s * p} kg`, `${p}% is not ${p} kg. Find ${p}% of ${A} first.`] : null, ['found-the-change-only', `${t(d)} kg`, `This is ${p}% of ${A}. Now ${s > 0 ? 'add it to' : 'take it from'} ${A}.`], ['wrong-direction', `${t(A - s * d)} kg`, `This ${s > 0 ? 'takes the' : 'adds the'} ${p}% ${s > 0 ? 'away' : 'on'}. The question says ${w.toLowerCase()}.`]]),
          why: `${p}% of ${A} is ${t(d)}, and ${A} ${s > 0 ? '+' : '−'} ${t(d)} = ${t(a)}.` };
      },
      'choose-the-multiplier': (r) => {
        const s = r.sign(), p = r.pick([2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20, 25, 30, 35, 40, 45, 60, 70]), w = s > 0 ? 'increases' : 'decreases';
        return { q: `Which multiplier ${w} an amount by ${p}%?`, a: M(s * p),
          x: two(r, [['percentage-only', t(p / 100), `This finds ${p}% of the amount. ${s > 0 ? 'Add the 100% you start with.' : `After the decrease, ${100 - p}% is left.`}`], ['wrong-direction', M(-s * p), `This ${s > 0 ? 'decreases' : 'increases'} the amount by ${p}%.`], p < 10 ? ['decimal-point-slip', M(s * p * 10), `This changes the amount by ${p * 10}%. ${p}% is ${t(p / 100)}, not ${t(p / 10)}.`] : null]),
          why: `100% ${s > 0 ? '+' : '−'} ${p}% = ${100 + s * p}%, which is ${M(s * p)}.` };
      },
      'percentage-change': (r) => {
        const s = r.sign(), c = r.pick([5, 10, 15, 20, 25, 30, 40, 50, 60]), O = r.int(2, 30) * 10, d = (c * O) / 100, N = O + s * d; if (!whole(d) || d === c || O === 100 || c === O || c === N) return null; const w = s > 0 ? 'increase' : 'decrease', bad = (100 * d) / N, useBad = whole(bad * 10) && bad < 100, y = r.pick(['The number of members of a club', 'The number of trees in a wood', 'The number of pupils in a year group', 'The number of cars in a car park']); if (O < 40 || (d >= 100 && !useBad)) return null;
        return { q: `${y} changes from ${O} to ${N}.\nWhat is the percentage ${w}?`, a: `${c}%`,
          x: two(r, [d < 100 ? ['used-the-number', `${d}%`, `${d} is the change, but out of ${O}, not out of 100.`] : null, useBad ? ['divided-by-the-new-amount', pc(bad), `This divides by ${N}. Divide by the original amount, ${O}.`] : null, ['new-as-a-percentage', `${100 + s * c}%`, `This is ${N} as a percentage of ${O}. The change is the difference from 100%.`]]),
          why: `The change is ${d}, and {${d}|${O}} = {${c}|100} = ${c}%.` };
      },
      'change-by-a-fraction': (r) => {
        const s = r.sign(), b = r.pick([3, 4, 5, 8]), a = r.pick([2, 3, 4, 5].filter((v) => v < b && F.gcd(v, b) === 1)), u = r.int(2, 12), A = b * u; if (a * 2 === b) return null;
        return { q: `${s > 0 ? 'Increase' : 'Decrease'} ${A} litres by {${a}|${b}}.`, a: `${A + s * a * u} litres`,
          x: two(r, [['found-the-change-only', `${a * u} litres`, `This is {${a}|${b}} of ${A}. Now ${s > 0 ? 'add it to' : 'take it from'} ${A}.`], ['one-part-only', `${A + s * u} litres`, `This changes ${A} by only {1|${b}}. Use {${a}|${b}}.`], ['wrong-direction', `${A - s * a * u} litres`, `This is ${s > 0 ? 'a decrease' : 'an increase'}. The question says ${s > 0 ? 'increase' : 'decrease'}.`]]),
          why: `{${a}|${b}} of ${A} is ${a * u}, and ${A} ${s > 0 ? '+' : '−'} ${a * u} = ${A + s * a * u}.` };
      },
      'up-then-down': (r) => {
        const x = r.pick([10, 20, 25, 50]), y = r.pick([10, 20, 50]), A = r.int(2, 10) * 40, u = (A * (100 + x)) / 100, v = (u * (100 - y)) / 100; if (!pence(u, v) || v === A) return null; const it = item(r, A), xs = two(r, [['combined-the-percentages', P((A * (100 + x - y)) / 100), `The ${y}% is of the new price, ${P(u)}, not of £${A}.`], ['stopped-too-soon', P(u), `This is the price after it goes up. Now take off ${y}%.`], ['missed-the-first-change', P((A * (100 - y)) / 100), `This takes ${y}% off £${A}. The price went up to ${P(u)} first.`]]); if (odd(P(v), xs)) return null;
        return { q: `A ${it} costs £${A}. The price goes up by ${x}%. Then the new price goes down by ${y}%.\nWhat is the price now?`, a: P(v),
          x: xs,
          why: `Up ${x}%: ${P(u)}. Then ${y}% of ${P(u)} is ${P(u - v)}, which leaves ${P(v)}.` };
      },
      'with-a-calculator': (r) => {
        const s = r.sign(), p = r.pick([3, 7, 12, 13, 17, 18, 23, 27, 32, 36]), A = r.int(41, 390), v = (A * (100 + s * p)) / 100; if (A % 10 === 0) return null;
        return { calc: true, q: `${s > 0 ? 'Increase' : 'Decrease'} £${A} by ${p}%.`, a: P(v),
          x: two(r, [['found-the-change-only', P((A * p) / 100), `This is ${p}% of £${A}. Multiply by ${M(s * p)} instead.`], ['treated-percent-as-pounds', P(A + s * p), `${p}% is not £${p}. Multiply by ${M(s * p)}.`], ['wrong-direction', P((A * (100 - s * p)) / 100), `This multiplies by ${M(-s * p)}, which is ${s > 0 ? 'a decrease' : 'an increase'}.`]]),
          why: `100% ${s > 0 ? '+' : '−'} ${p}% = ${100 + s * p}%, so ${A} × ${M(s * p)} = ${t(v)}, which is ${P(v)}.` };
      },
    },
    spot: {
      'multiplied-by-the-percentage': (r) => {
        const p = r.pick([10, 15, 20, 30, 35, 40]), A = r.int(2, 20) * 20;
        return { q: `Decrease ${A} g by ${p}%.`, lines: [maybe(r, `${p}% = ${t(p / 100)}`), [`The multiplier for this decrease is ${t(p / 100)}`], `${A} × ${t(p / 100)} = ${t((A * p) / 100)}`, `Answer: ${t((A * p) / 100)} g`], got: `${t((A * p) / 100)} g`, a: `${t((A * (100 - p)) / 100)} g`,
          why: `This finds ${p}% of ${A}. After the decrease, ${100 - p}% is left.`, fix: [`100% − ${p}% = ${100 - p}%, so the multiplier is ${M(-p)}`, `${A} × ${M(-p)} = ${t((A * (100 - p)) / 100)}`, `Answer: ${t((A * (100 - p)) / 100)} g`] };
      },
      'treated-percent-as-kg': (r) => {
        const s = r.sign(), p = r.pick([5, 10, 15, 20, 30]), A = r.int(2, 20) * 20, d = (p * A) / 100; if (A === 100 || A <= p) return null; const o = s > 0 ? '+' : '−', w = s > 0 ? 'increase' : 'decrease';
        return { q: `${s > 0 ? 'Increase' : 'Decrease'} ${A} kg by ${p}%.`, lines: [[`The ${w} is ${p} kg`], `${A} ${o} ${p} = ${A + s * p}`, `Answer: ${A + s * p} kg`], got: `${A + s * p} kg`, a: `${t(A + s * d)} kg`,
          why: `${p}% means ${p} out of every 100. Find ${p}% of ${A} first.`, fix: [`The ${w} is ${p}% of ${A} = ${t(d)} kg`, `${A} ${o} ${t(d)} = ${t(A + s * d)}`, `Answer: ${t(A + s * d)} kg`] };
      },
      'divided-by-the-new-amount': (r) => {
        const [O, N] = r.pick([[40, 50], [50, 40], [80, 100], [100, 80], [60, 80], [80, 64], [20, 25], [25, 20], [160, 200], [200, 160], [200, 250], [250, 200], [120, 150], [150, 120], [60, 75], [75, 60], [60, 40], [30, 40], [240, 300], [90, 120]]), d = Math.abs(N - O), up = N > O, bad = (100 * d) / N, ok = (100 * d) / O; if (!whole(bad * 2) || !whole(ok * 2)) return null;
        return { q: `A price changes from £${O} to £${N}. Find the percentage ${up ? 'increase' : 'decrease'}.`, lines: [maybe(r, `Original price: £${O}`), `The change is £${d}`, [`The fraction to use is {${d}|${N}}`], `${d} ÷ ${N} = ${t(d / N)}`, `Answer: ${pc(bad)}`], got: pc(bad), a: pc(ok),
          why: `Compare the change with the original price, £${O}, not with the new price.`, fix: [`The fraction to use is {${d}|${O}}`, `${d} ÷ ${O} = ${t(d / O)}`, `Answer: ${pc(ok)}`] };
      },
      'back-to-the-start': (r) => {
        const x = r.pick([10, 20, 50]), A = r.int(2, 10) * 40, up = (A * (100 + x)) / 100, d = (A * x) / 100, v = (up * (100 - x)) / 100; if (!pence(v)) return null; const it = item(r, A);
        return { q: `A ${it} costs £${A}. The price goes up by ${x}%. Then the new price goes down by ${x}%. Find the final price.`, lines: [maybe(r, `${x}% of £${A} = £${t(d)}`), `Price after going up: £${t(up)}`, [`The price then goes down by £${t(d)}`], `Final price: £${A}`], got: `£${A}`, a: P(v),
          why: `The second ${x}% is of £${t(up)}, not of £${A}.`, fix: [`${x}% of £${t(up)} is ${P((up * x) / 100)}, so the price goes down by ${P((up * x) / 100)}`, `Final price: ${P(v)}`] };
      },
      'decimal-point-slip': (r) => {
        const s = r.sign(), p = r.int(2, 9), A = r.int(2, 9) * 100, bad = (A * (100 + s * p * 10)) / 100, ok = (A * (100 + s * p)) / 100;
        return { q: `${s > 0 ? 'Increase' : 'Decrease'} £${A} by ${p}%.`, lines: [maybe(r, 'The amount at the start is 100%, which is 1'), [`${p}% = ${t(p / 10)}`], `1 ${s > 0 ? '+' : '−'} ${t(p / 10)} = ${M(s * p * 10)}`, `${A} × ${M(s * p * 10)} = ${bad}`, `Answer: £${bad}`], got: `£${bad}`, a: `£${ok}`,
          why: `${t(p / 10)} is ${p * 10}%. Divide ${p} by 100, not by 10.`, fix: [`${p}% = ${t(p / 100)}`, `1 ${s > 0 ? '+' : '−'} ${t(p / 100)} = ${M(s * p)}`, `${A} × ${M(s * p)} = ${ok}`, `Answer: £${ok}`] };
      },
    },
  });

  /* ---------- 7.19.05 Value added tax (VAT) ---------- */
  play('7.19.05', {
    quick: {
      'how-much-vat': (r) => {
        const A = price(r, 20, 600, 10), it = item(r, A); if (A === 100) return null;
        return { q: `A ${it} costs £${A} before VAT. VAT is 20%.\nHow much is the VAT?`, a: P(A / 5),
          x: two(r, [['divided-by-20', P(A / 20), `This is £${A} ÷ 20, which is 5%. For 20%, divide by 5.`], ['found-10-percent', P(A / 10), 'This is 10%. Double it to get 20%.'], ['gave-the-total', P((A * 6) / 5), 'This is the price with the VAT added. The question asks for the VAT only.'], ['treated-percent-as-pounds', '£20', `20% is not £20. Find 20% of £${A}.`]]),
          why: `20% = {1|5}, and £${A} ÷ 5 = £${A / 5}.` };
      },
      'price-with-vat': (r) => {
        const A = price(r, 25, 600, 5), it = item(r, A); if (A === 100) return null;
        return { q: `A ${it} costs £${A} plus VAT at 20%.\nWhat is the total price?`, a: P((A * 6) / 5),
          x: two(r, [['treated-percent-as-pounds', P(A + 20), `This adds £20. Find 20% of £${A} and add that.`], ['gave-the-vat-only', P(A / 5), `This is the VAT only. Add it to £${A}.`], ['took-it-off', P((A * 4) / 5), 'This takes 20% off. VAT is added on.'], ['used-a-quarter', P((A * 5) / 4), 'This adds {1|4}, which is 25%. 20% is {1|5}.']]),
          why: `The VAT is £${A} ÷ 5 = £${A / 5}, and £${A} + £${A / 5} = £${(A * 6) / 5}.` };
      },
      'vat-already-included': (r) => {
        const B = price(r, 25, 600, 25), V = (B * 6) / 5, it = item(r, V); if (B === 100) return null;
        return { q: `A ${it} costs £${V} **including** VAT at 20%.\nHow much of this is VAT?`, a: P(V / 6),
          x: two(r, [['twenty-percent-of-the-total', P(V / 5), `This is 20% of £${V}. The 20% is of the price before VAT.`], ['gave-the-price-before', P(B), `This is the price before VAT. The VAT is £${V} − £${B}.`], ['found-10-percent', P(V / 10), `This is 10% of £${V}. The VAT is {1|6} of the price including VAT.`]]),
          why: `£${V} is 120% of the price before VAT, so the VAT is {1|6} of it: £${V} ÷ 6 = £${V / 6}.` };
      },
      'price-before-vat': (r) => {
        const B = price(r, 25, 600, 25), V = (B * 6) / 5, it = item(r, V); if (B === 100) return null;
        return { q: `A ${it} costs £${V} **including** VAT at 20%.\nWhat was the price before VAT was added?`, a: P(B),
          x: two(r, [['took-20-percent-off', P((V * 4) / 5), `This takes 20% off £${V}. But the 20% was of the price before VAT.`], V > 40 && V !== B + 20 ? ['treated-percent-as-pounds', P(V - 20), `This takes off £20. £${V} is 120% of the price before VAT.`] : null, ['gave-the-vat-only', P(V / 6), `This is the VAT. Take it from £${V}.`], ['added-more-vat', P((V * 6) / 5), `This adds VAT again. The price before VAT is less than £${V}.`]]),
          why: `120% is £${V}, so 20% is £${V} ÷ 6 = £${V / 6}. Then £${V} − £${V / 6} = £${B}.` };
      },
      'cheaper-shop': (r) => {
        const B = price(r, 40, 400, 10), V = (B * 6) / 5, A2 = V + r.sign() * r.pick([2, 3, 4, 5, 6, 8, 10, 12]), it = item(r, B), d = Math.abs(V - A2), first = V < A2, w = first ? 'Shop A' : 'Shop B', o = first ? 'Shop B' : 'Shop A'; if (A2 - B <= 0 || A2 - B === d) return null;
        return { q: `The same ${it} is in two shops.\nShop A: £${B} plus VAT at 20%\nShop B: £${A2} including VAT\nWhich shop is cheaper, and by how much?`, a: `${w}, by £${d}`,
          x: [['forgot-the-vat', `Shop A, by £${A2 - B}`, `This compares £${B} with £${A2}. Add VAT to £${B} first.`], ['chose-the-dearer-shop', `${o}, by £${d}`, `With VAT, Shop A costs £${V}. That is ${first ? 'less' : 'more'} than £${A2}.`]],
          why: `Shop A: £${B} + £${B / 5} = £${V}. Shop B costs £${A2}.` };
      },
    },
    spot: {
      'treated-percent-as-pounds': (r) => {
        const A = price(r, 30, 600, 10), it = item(r, A); if (A === 100) return null;
        return { q: `A ${it} costs £${A} plus VAT at 20%. Find the total price.`, lines: [['The VAT is £20'], `£${A} + £20 = £${A + 20}`, `Total: £${A + 20}`], got: `£${A + 20}`, a: `£${(A * 6) / 5}`,
          why: `20% means 20 out of every 100. The VAT is 20% of £${A}.`, fix: [`The VAT is £${A} ÷ 5 = £${A / 5}`, `£${A} + £${A / 5} = £${(A * 6) / 5}`, `Total: £${(A * 6) / 5}`] };
      },
      'divided-by-20': (r) => {
        const A = price(r, 40, 600, 20), it = item(r, A); if (A === 400) return null;
        return { q: `A ${it} costs £${A} plus VAT at 20%. Find the total price.`, lines: [maybe(r, 'The VAT is added to the price'), ['To find 20%, divide by 20'], `£${A} ÷ 20 = £${A / 20}`, `£${A} + £${A / 20} = £${A + A / 20}`], got: `£${A + A / 20}`, a: `£${(A * 6) / 5}`,
          why: '20% is {20|100}, which is {1|5}. So divide by 5.', fix: ['To find 20%, divide by 5', `£${A} ÷ 5 = £${A / 5}`, `£${A} + £${A / 5} = £${(A * 6) / 5}`] };
      },
      'took-20-percent-off': (r) => {
        const B = price(r, 25, 400, 25), V = (B * 6) / 5, it = item(r, V);
        return { q: `A ${it} costs £${V} including VAT at 20%. Find the price before VAT.`, lines: [maybe(r, 'The price before VAT is less than this'), [`The VAT is 20% of £${V}`], `£${V} ÷ 5 = £${V / 5}`, `£${V} − £${V / 5} = £${(V * 4) / 5}`], got: `£${(V * 4) / 5}`, a: `£${B}`,
          why: `The 20% is of the price before VAT. So £${V} is 120% of that price.`, fix: [`The VAT is {1|6} of £${V}`, `£${V} ÷ 6 = £${V / 6}`, `£${V} − £${V / 6} = £${B}`] };
      },
      'vat-on-only-one': (r) => {
        const k = r.int(3, 8), A = price(r, 15, 90, 5), it = r.pick(['chairs', 'lamps', 'bags']), T = k * A;
        return { q: `${k} ${it} cost £${A} each plus VAT at 20%. Find the total cost.`, lines: [`${k} × £${A} = £${T}`, [`VAT on ${k} ${it} is £${A} ÷ 5 = £${A / 5}`], `£${T} + £${A / 5} = £${T + A / 5}`], got: `£${T + A / 5}`, a: `£${(T * 6) / 5}`,
          why: `This is the VAT on one of the ${it}. VAT is paid on all ${k}.`, fix: [`VAT on ${k} ${it} is £${T} ÷ 5 = £${T / 5}`, `£${T} + £${T / 5} = £${(T * 6) / 5}`] };
      },
      'gave-the-vat-only': (r) => {
        const A = price(r, 30, 600, 10), it = item(r, A);
        return { q: `A ${it} costs £${A} plus VAT at 20%. How much does a customer pay?`, lines: ['20% = {1|5}', `£${A} ÷ 5 = £${A / 5}`, [`£${A / 5} is the price including VAT`], `The customer pays £${A / 5}`], got: `£${A / 5}`, a: `£${(A * 6) / 5}`,
          why: `£${A / 5} is only the VAT. It is added to the price.`, fix: [`£${A} + £${A / 5} = £${(A * 6) / 5}`, `The customer pays £${(A * 6) / 5}`] };
      },
    },
  });

  /* ---------- 7.19.06 Simple interest ---------- */
  const save = (r) => { const A = r.int(2, 20) * 100, i = r.int(2, 6), y = r.int(2, 6), one = (A * i) / 100; return { A, i, y, one, I: one * y, q: `£${A} is saved at ${i}% simple interest per year` }; };
  play('7.19.06', {
    quick: {
      'one-year': (r) => {
        const { A, i, one, q } = save(r); if (one === i) return null;
        return { q: `${q}.\nHow much interest is paid in one year?`, a: `£${one}`,
          x: two(r, [['found-10-percent', `£${one * 10}`, `This is ${i * 10}% of £${A}. Divide by 100 to find 1%.`], ['one-percent-only', `£${A / 100}`, `This is 1%. Multiply it by ${i}.`], ['treated-percent-as-pounds', `£${i}`, `${i}% is not £${i}. Find ${i}% of £${A}.`], ['gave-the-total', `£${A + one}`, 'This is the total amount after one year. The question asks for the interest only.']]),
          why: `1% of £${A} is £${A / 100}, so ${i}% is £${one}.` };
      },
      'interest-for-some-years': (r) => {
        const { A, i, y, one, I, q } = save(r);
        return { q: `${q} for ${y} years.\nHow much interest is paid altogether?`, a: `£${I}`,
          x: two(r, [['one-year-only', `£${one}`, `This is the interest for one year. Multiply it by ${y}.`], ['gave-the-total', `£${A + I}`, `This includes the £${A} that was saved. The question asks for the interest only.`], ['forgot-the-rate', `£${(A / 100) * y}`, `This uses 1% each year. The rate is ${i}%.`], ['one-year-too-many', `£${I + one}`, `This is the interest for ${y + 1} years.`]]),
          why: `Each year's interest is £${one}, and ${y} × £${one} = £${I}.` };
      },
      'total-amount': (r) => {
        const { A, i, y, one, I, q } = save(r);
        return { q: `${q}.\nHow much is there altogether after ${y} years?`, a: `£${A + I}`,
          x: two(r, [['interest-only', `£${I}`, `This is the interest only. Add the £${A} that was saved.`], ['one-year-only', `£${A + one}`, `This is the amount after one year. There are ${y} years of interest.`], ['one-year-too-many', `£${A + I + one}`, `This has ${y + 1} years of interest. There are only ${y}.`], i + y === i * y ? null : ['added-rate-and-years', `£${A + ((i + y) * A) / 100}`, `This adds ${i} and ${y} to get ${i + y}%. Multiply: ${y} years of ${i}% is ${i * y}%.`]]),
          why: `Interest is ${y} × £${one} = £${I}, and £${A} + £${I} = £${A + I}.` };
      },
      'find-the-years': (r) => {
        const { i, y, one, I, q } = save(r); if (i === y) return null;
        return { q: `${q}.\nAfter how many years is the total interest £${I}?`, a: `${y} years`,
          x: two(r, [['forgot-the-rate', `${y * i} years`, `This divides by 1%. The interest each year is ${i}%, which is £${one}.`], ['one-year-too-many', `${y + 1} years`, `After ${y + 1} years the interest is £${I + one}.`], y === 2 ? null : ['one-year-too-few', `${y - 1} years`, `After ${y - 1} years the interest is only £${I - one}.`]]),
          why: `Each year's interest is £${one}, and £${I} ÷ £${one} = ${y}.` };
      },
      'find-the-rate': (r) => {
        const { A, i, y, one, I } = save(r); if (i === y) return null;
        return { q: `£${A} earns £${I} simple interest in ${y} years.\nWhat is the rate of interest per year?`, a: `${i}%`,
          x: two(r, [['forgot-the-years', `${i * y}%`, `This is the interest for all ${y} years. Divide by ${y} to find one year.`], one < 100 && one !== i ? ['used-the-pounds', `${one}%`, `£${one} is the interest for one year. Write it as a percentage of £${A}.`] : null, whole((i * y) / 2) && y !== 2 && (i * y) / 2 !== i ? ['halved-it', `${(i * y) / 2}%`, `This divides by 2. The money is saved for ${y} years, so divide by ${y}.`] : null, ['decimal-point-slip', `${t(i / 10)}%`, `This is ten times too small. 1% of £${A} is £${A / 100}.`]]),
          why: `£${I} ÷ ${y} = £${one} each year. 1% of £${A} is £${A / 100}, and £${one} ÷ £${A / 100} = ${i}.` };
      },
    },
    spot: {
      'interest-on-interest': (r) => {
        const A = r.int(1, 10) * 200, i = r.pick([5, 10]), one = (A * i) / 100, S = A + one, sec = (S * i) / 100;
        return { q: `£${A} is saved at ${i}% **simple** interest per year. Find the total interest after 2 years.`, lines: [`Year 1: ${i}% of £${A} is £${one}`, [`Year 2: ${i}% of £${S} is ${P(sec)}`], `Total interest: £${one} + ${P(sec)} = ${P(one + sec)}`], got: P(one + sec), a: P(2 * one),
          why: `Simple interest is paid on the original £${A} only, so it is the same every year.`, fix: [`Year 2: ${i}% of £${A} is £${one}`, `Total interest: £${one} + £${one} = £${2 * one}`] };
      },
      'forgot-the-years': (r) => {
        const { A, i, y, one, I, q } = save(r);
        return { q: `${q}. Find the total amount after ${y} years.`, lines: [`1% of £${A} is £${A / 100}`, `${i}% of £${A} is £${one}`, [`The interest for ${y} years is £${one}`], `£${A} + £${one} = £${A + one}`], got: `£${A + one}`, a: `£${A + I}`,
          why: `£${one} is the interest for one year. It is paid every year.`, fix: [`The interest for ${y} years is ${y} × £${one} = £${I}`, `£${A} + £${I} = £${A + I}`] };
      },
      'rate-as-tenths': (r) => {
        const { A, i, y, one, I, q } = save(r);
        return { q: `${q}. Find the total interest after ${y} years.`, lines: [[`${i}% = ${t(i / 10)}`], `One year: ${t(i / 10)} × ${A} = ${one * 10}`, `${y} years: ${y} × £${one * 10} = £${I * 10}`], got: `£${I * 10}`, a: `£${I}`,
          why: `${t(i / 10)} is ${i * 10}%. Divide ${i} by 100, not by 10.`, fix: [`${i}% = ${t(i / 100)}`, `One year: ${t(i / 100)} × ${A} = ${one}`, `${y} years: ${y} × £${one} = £${I}`] };
      },
      'total-not-interest': (r) => {
        const { A, y, one, I, q } = save(r);
        return { q: `${q}. Find the total amount after ${y} years.`, lines: [`One year's interest is £${one}`, maybe(r, `The money is saved for ${y} years`), `${y} × £${one} = £${I}`, [`£${I} is the total amount`], `Answer: £${I}`], got: `£${I}`, a: `£${A + I}`,
          why: `£${I} is only the interest. The £${A} is still there too.`, fix: [`The total amount is £${A} + £${I} = £${A + I}`, `Answer: £${A + I}`] };
      },
      'treated-percent-as-pounds': (r) => {
        const { A, i, y, one, I, q } = save(r); if (one === i) return null;
        return { q: `${q}. Find the total interest after ${y} years.`, lines: [[`One year's interest is £${i}`], `${y} × £${i} = £${i * y}`, `Total interest: £${i * y}`], got: `£${i * y}`, a: `£${I}`,
          why: `${i}% means £${i} for every £100. There is £${A}.`, fix: [`One year's interest is ${i}% of £${A} = £${one}`, `${y} × £${one} = £${I}`, `Total interest: £${I}`] };
      },
    },
  });

  /* ---------- 7.19.07 Profit and loss ---------- */
  /** a cost price and a percentage profit (s = 1) or loss (s = −1) in whole pounds */
  const deal = (r, s) => { for (;;) { const c = r.pick([20, 25, 40, 50, 60, 80, 120, 150, 160, 200, 240, 250, 300, 400]), p = r.pick([5, 10, 15, 20, 25, 30, 40, 50, 60]), d = (c * p) / 100; if (whole(d) && d !== p && p !== c && p !== c + s * d) return { c, p, d, s: c + s * d, it: item(r, c) }; } };
  play('7.19.07', {
    quick: {
      'percentage-profit-or-loss': (r) => {
        const g = r.sign(), D = deal(r, g), w = g > 0 ? 'profit' : 'loss', bad = (100 * D.d) / D.s, useBad = whole(bad * 10) && bad < 100; if (D.d >= 100 && !useBad) return null;
        return { q: `A shop buys a ${D.it} for £${D.c} and sells it for £${D.s}.\nWhat is the percentage ${w}?`, a: `${D.p}%`,
          x: two(r, [D.d < 100 ? ['used-the-pounds', `${D.d}%`, `£${D.d} is the ${w} in pounds. Write it as a percentage of £${D.c}.`] : null, useBad ? ['divided-by-the-selling-price', pc(bad), `This divides by £${D.s}. Divide by the cost price, £${D.c}.`] : null, ['selling-as-a-percentage', `${100 + g * D.p}%`, `This is £${D.s} as a percentage of £${D.c}. The ${w} is the difference from 100%.`]]),
          why: `The ${w} is £${D.d}, and {${D.d}|${D.c}} = {${D.p}|100} = ${D.p}%.` };
      },
      'profit-or-loss-in-words': (r) => {
        const g = r.sign(), D = deal(r, g), w = (z) => (z > 0 ? 'profit' : 'loss');
        return { q: `A trader pays £${D.c} for a ${D.it} and sells it for £${D.s}.\nWhat has the trader made?`, a: `a ${D.p}% ${w(g)}`,
          x: [['wrong-way-round', `a ${D.p}% ${w(-g)}`, `The selling price is ${g > 0 ? 'more' : 'less'} than the cost price, so it is a ${w(g)}.`], D.d < 100 ? ['used-the-pounds', `${an(D.d)} ${D.d}% ${w(g)}`, `The ${w(g)} is £${D.d}. Write it as a percentage of £${D.c}.`] : ['selling-as-a-percentage', `${an(100 + g * D.p)} ${100 + g * D.p}% ${w(g)}`, `£${D.s} is ${100 + g * D.p}% of £${D.c}. The ${w(g)} is the difference from 100%.`]],
          why: `£${D.s} is £${D.d} ${g > 0 ? 'more' : 'less'} than £${D.c}, and {${D.d}|${D.c}} = ${D.p}%.` };
      },
      'set-the-selling-price': (r) => {
        const D = deal(r, 1);
        return { q: `A ${D.it} costs a shop £${D.c}. The shop wants to make a ${D.p}% profit.\nWhat should the selling price be?`, a: `£${D.s}`,
          x: two(r, [['treated-percent-as-pounds', `£${D.c + D.p}`, `This adds £${D.p}. Find ${D.p}% of £${D.c} and add that.`], ['found-the-profit-only', `£${D.d}`, `This is the profit. Add it to the cost price, £${D.c}.`], ['took-it-off', `£${D.c - D.d}`, `This takes ${D.p}% off, which makes a loss.`]]),
          why: `${D.p}% of £${D.c} is £${D.d}, and £${D.c} + £${D.d} = £${D.s}.` };
      },
      'sell-them-one-by-one': (r) => {
        const k = r.int(8, 30), each = r.int(4, 9), m = r.int(2, each - 2), c = m * k, T = k * each, pr = T - c, wh = r.pick(['T-shirts', 'plants', 'toys', 'mugs']); if (each === 2 * m || pr === 100) return null;
        return { q: `A trader buys ${k} ${wh} for £${c} altogether. All of them are sold for £${each} each.\nWhat is the profit?`, a: `£${pr}`,
          x: two(r, [['forgot-the-cost', `£${T}`, `This is the money taken: ${k} × £${each}. Take away the cost, £${c}.`], ['added-the-cost', `£${T + c}`, `This adds the cost to the money taken. Take it away.`], ['profit-on-one', `£${each - c / k}`, `This is the profit on one. There are ${k} of them.`]]),
          why: `${k} × £${each} = £${T}, and £${T} − £${c} = £${pr}.` };
      },
      'find-the-cost-price': (r) => {
        const c = r.int(12, 90), d = r.int(4, 24), g = r.sign(), s = c + g * d, w = g > 0 ? 'profit' : 'loss'; if (s < 10 || s + g * d < 5) return null;
        return { q: `A trader sells a lamp for £${s} and makes a ${w} of £${d}.\nWhat did the trader pay for it?`, a: `£${c}`,
          x: two(r, [['wrong-direction', `£${s + g * d}`, g > 0 ? `This adds the profit. The trader paid less than £${s}.` : `This takes away the loss. The trader paid more than £${s}.`], ['gave-the-change', `£${d}`, `This is the ${w}, not the price the trader paid.`], ['gave-the-selling-price', `£${s}`, `This is what the trader sold it for. There was a ${w} of £${d}.`]]),
          why: `${g > 0 ? 'Profit' : 'Loss'} means the cost price was £${d} ${g > 0 ? 'less' : 'more'}: £${s} ${g > 0 ? '−' : '+'} £${d} = £${c}.` };
      },
    },
    spot: {
      'divided-by-the-selling-price': (r) => {
        const [c, s] = r.pick([[40, 50], [50, 40], [80, 100], [100, 80], [60, 80], [80, 64], [160, 200], [200, 160], [200, 250], [250, 200], [120, 150], [150, 120], [60, 75], [75, 60], [30, 40], [240, 300], [90, 120], [300, 400]]), d = Math.abs(s - c), w = s > c ? 'profit' : 'loss', bad = (100 * d) / s, ok = (100 * d) / c; if (!whole(bad * 2) || !whole(ok * 2)) return null; const it = item(r, c);
        return { q: `A shop buys a ${it} for £${c} and sells it for £${s}. Find the percentage ${w}.`, lines: [maybe(r, `Cost price: £${c}`), `The ${w} is £${d}`, [`The fraction to use is {${d}|${s}}`], `${d} ÷ ${s} = ${t(d / s)}`, `Answer: ${pc(bad)}`], got: pc(bad), a: pc(ok),
          why: `£${s} is the selling price. Divide by the cost price, £${c}.`, fix: [`The fraction to use is {${d}|${c}}`, `${d} ÷ ${c} = ${t(d / c)}`, `Answer: ${pc(ok)}`] };
      },
      'treated-percent-as-pounds': (r) => {
        const D = deal(r, 1);
        return { q: `A ${D.it} costs a shop £${D.c}. The shop wants a ${D.p}% profit. Find the selling price.`, lines: [maybe(r, 'Selling price = cost price + profit'), [`The profit is £${D.p}`], `£${D.c} + £${D.p} = £${D.c + D.p}`], got: `£${D.c + D.p}`, a: `£${D.s}`,
          why: `${D.p}% is not £${D.p}. It is ${D.p}% of the cost price, £${D.c}.`, fix: [`The profit is ${D.p}% of £${D.c} = £${D.d}`, `£${D.c} + £${D.d} = £${D.s}`] };
      },
      'forgot-the-cost': (r) => {
        const k = r.int(8, 30), each = r.int(3, 9), c = r.int(2, each - 1) * k, T = k * each, wh = r.pick(['T-shirts', 'plants', 'toys', 'mugs']);
        return { q: `A trader buys ${k} ${wh} for £${c} altogether. All of them are sold for £${each} each. Find the profit.`, lines: [maybe(r, `All ${k} ${wh} are sold`), `${k} × £${each} = £${T}`, [`The profit is £${T}`], `Answer: £${T}`], got: `£${T}`, a: `£${T - c}`,
          why: `£${T} is all the money taken. The ${wh} cost £${c} to buy.`, fix: [`The profit is £${T} − £${c} = £${T - c}`, `Answer: £${T - c}`] };
      },
      'profit-not-loss': (r) => {
        const D = deal(r, -1);
        return { q: `A trader buys a ${D.it} for £${D.c} and sells it for £${D.s}. Describe the result as a percentage profit or loss.`, lines: r.chance(0.5) ? [`£${D.c} − £${D.s} = £${D.d}`, `{${D.d}|${D.c}} = ${D.p}%`, [`The trader gained £${D.d}`], `Answer: a ${D.p}% profit`] : [[`The trader gained £${D.d}`], `{${D.d}|${D.c}} = ${D.p}%`, `Answer: a ${D.p}% profit`], got: `a ${D.p}% profit`, a: `a ${D.p}% loss`,
          why: `The trader paid £${D.c} but got back only £${D.s}.`, fix: [`The trader lost £${D.d}`, `Answer: a ${D.p}% loss`] };
      },
      'pounds-as-a-percentage': (r) => {
        const g = r.sign(), D = deal(r, g), w = g > 0 ? 'profit' : 'loss'; if (D.d >= 100 || D.c === 100) return null;
        return { q: `A shop buys a ${D.it} for £${D.c} and sells it for £${D.s}. Find the percentage ${w}.`, lines: [maybe(r, `The cost price is £${D.c}`), `The ${w} is £${D.d}`, [`A ${w} of £${D.d} is the same as ${D.d}%`], `Answer: ${D.d}%`], got: `${D.d}%`, a: `${D.p}%`,
          why: `This would be true only if the cost price were £100. It was £${D.c}.`, fix: [`{${D.d}|${D.c}} = {${D.p}|100}`, `Answer: ${D.p}%`] };
      },
    },
  });

  /* ---------- 7.19.08 Discounts and sale prices ---------- */
  play('7.19.08', {
    quick: {
      'sale-price': (r) => {
        const p = r.pick([5, 10, 15, 20, 25, 30, 40]), A = price(r, 20, 400, 20), d = (A * p) / 100, it = item(r, A); if (d === p) return null;
        return { q: `A ${it} costs £${A}. There is ${p}% off in a sale.\nWhat is the sale price?`, a: P(A - d),
          x: two(r, [['found-the-discount', P(d), `This is the discount. Take it away from £${A}.`], A > p ? ['treated-percent-as-pounds', P(A - p), `This takes off £${p}. Find ${p}% of £${A} and take that off.`] : null, ['added-it-on', P(A + d), 'This adds the discount. A sale price is lower.']]),
          why: `${p}% of £${A} is ${P(d)}, and £${A} − ${P(d)} = ${P(A - d)}.` };
      },
      'fraction-off': (r) => {
        const b = r.pick([3, 4, 5]), a = b === 3 ? r.pick([1, 2]) : r.pick([1, 1, 3].filter((v) => v < b)), u = r.int(4, 40), A = b * u, it = item(r, A);
        return { q: `A ${it} costs £${A}. There is {${a}|${b}} off in a sale.\nWhat is the sale price?`, a: P(A - a * u),
          x: two(r, [['found-the-discount', P(a * u), `This is {${a}|${b}} of £${A}, the discount. Take it away.`], A > b ? ['took-off-the-bottom', P(A - b), `This takes off £${b}. Find {${a}|${b}} of £${A} first.`] : null, ['added-it-on', P(A + a * u), 'This adds the discount. A sale price is lower.']]),
          why: `{${a}|${b}} of £${A} is £${a * u}, and £${A} − £${a * u} = £${A - a * u}.` };
      },
      'choose-the-multiplier': (r) => {
        const p = r.pick([5, 10, 12, 15, 18, 20, 22, 25, 30, 35, 40, 45, 60, 70]), A = r.int(6, 40) * 5; if (A <= p + 5) return null;
        return { q: `${An(A)} £${A} ${item(r, A)} has ${p}% off.\nWhich calculation finds the sale price?`, a: `${A} × ${M(-p)}`,
          x: two(r, [['found-the-discount', `${A} × ${t(p / 100)}`, `This finds the discount. After ${p}% off, ${100 - p}% is left.`], ['added-it-on', `${A} × ${M(p)}`, `This makes the price go up by ${p}%.`], ['treated-percent-as-pounds', `${A} − ${p}`, `This takes off £${p}, not ${p}%.`]]),
          why: `100% − ${p}% = ${100 - p}%, so multiply by ${M(-p)}.` };
      },
      'percentage-off': (r) => {
        const O = r.pick([20, 25, 40, 50, 60, 80, 120, 150, 160, 200, 240, 300, 400]), p = r.pick([5, 10, 15, 20, 25, 30, 40, 60, 70]), d = (O * p) / 100, S = O - d, bad = (100 * d) / S, useBad = whole(bad * 10) && bad < 100; if (!whole(d) || d === p || p === O || p === S || (d >= 100 && !useBad)) return null; const it = item(r, O);
        return { q: `The price of a ${it} is cut from £${O} to £${S}.\nWhat percentage is taken off?`, a: `${p}%`,
          x: two(r, [d < 100 ? ['used-the-pounds', `${d}%`, `£${d} is taken off. Write it as a percentage of £${O}.`] : null, ['found-what-is-left', `${100 - p}%`, `£${S} is ${100 - p}% of £${O}. The question asks what is taken off.`], useBad ? ['divided-by-the-sale-price', pc(bad), `This divides by £${S}. Divide by the original price, £${O}.`] : null]),
          why: `£${O} − £${S} = £${d}, and {${d}|${O}} = {${p}|100} = ${p}%.` };
      },
      'further-discount': (r) => {
        const x = r.pick([10, 20, 25, 30, 50]), y = r.pick([10, 20, 50]), A = r.int(1, 10) * 40, u = (A * (100 - x)) / 100, v = (u * (100 - y)) / 100; if (!pence(v)) return null; const it = item(r, A), xs = two(r, [x + y < 100 ? ['added-the-discounts', P((A * (100 - x - y)) / 100), `This takes ${x + y}% off £${A}. The second discount is ${y}% of the sale price, ${P(u)}.`] : null, ['stopped-too-soon', P(u), `This is the price after the first discount. Take ${y}% off this.`], ['missed-the-first-discount', P((A * (100 - y)) / 100), `This takes only ${y}% off £${A}. Take ${x}% off first.`]]); if (odd(P(v), xs)) return null;
        return { q: `${An(A)} £${A} ${it} has ${x}% off. Then there is a further ${y}% off the sale price.\nWhat is the final price?`, a: P(v), x: xs,
          why: `After ${x}% off: ${P(u)}. Then ${y}% of ${P(u)} is ${P(u - v)}, which leaves ${P(v)}.` };
      },
      'with-a-calculator': (r) => {
        const p = r.pick([12, 13, 17, 18, 22, 28, 32, 35, 45]), A = r.int(41, 390), it = item(r, A), v = (A * (100 - p)) / 100; if (A % 5 === 0) return null;
        return { calc: true, q: `A ${it} costs £${A}. There is ${p}% off in a sale.\nWhat is the sale price?`, a: P(v),
          x: two(r, [['found-the-discount', P((A * p) / 100), `This is the discount, ${t(p / 100)} × ${A}. Multiply by ${M(-p)} instead.`], A >= 2 * p ? ['treated-percent-as-pounds', P(A - p), `This takes off £${p}, not ${p}%. Multiply by ${M(-p)}.`] : null, ['added-it-on', P((A * (100 + p)) / 100), `This multiplies by ${M(p)}, so the price goes up.`]]),
          why: `100% − ${p}% = ${100 - p}%, so ${A} × ${M(-p)} = ${t(v)}, which is ${P(v)}.` };
      },
    },
    spot: {
      'treated-percent-as-pounds': (r) => {
        const p = r.pick([5, 10, 15, 20, 25, 30]), A = price(r, 40, 400, 20), d = (A * p) / 100, it = item(r, A); if (A === 100) return null;
        return { q: `A ${it} costs £${A}. There is ${p}% off in a sale. Find the sale price.`, lines: [[`The discount is £${p}`], `£${A} − £${p} = £${A - p}`, `Sale price: £${A - p}`], got: `£${A - p}`, a: `£${A - d}`,
          why: `${p}% off is not £${p} off. Find ${p}% of £${A}.`, fix: [`The discount is ${p}% of £${A} = £${d}`, `£${A} − £${d} = £${A - d}`, `Sale price: £${A - d}`] };
      },
      'added-the-discounts': (r) => {
        const x = r.pick([10, 20, 30, 40, 50]), y = r.pick([10, 20]), A = r.int(1, 8) * 50, u = (A * (100 - x)) / 100, v = (u * (100 - y)) / 100, bad = (A * (100 - x - y)) / 100; const it = item(r, A);
        return { q: `${An(A)} £${A} ${it} has ${x}% off. Then there is a further ${y}% off the sale price. Find the final price.`, lines: [[`The total discount is ${x + y}% of £${A}`], `${x + y}% of £${A} is ${P(A - bad)}`, `£${A} − ${P(A - bad)} = ${P(bad)}`], got: P(bad), a: P(v),
          why: `The second discount is ${y}% of the sale price, not ${y}% of £${A}.`, fix: [`After ${x}% off, the price is ${P(u)}`, `${y}% of ${P(u)} is ${P(u - v)}`, `${P(u)} − ${P(u - v)} = ${P(v)}`] };
      },
      'gave-the-discount': (r) => {
        const b = r.pick([3, 4, 5]), u = r.int(5, 40), A = b * u, it = item(r, A);
        return { q: `A ${it} costs £${A}. There is {1|${b}} off in a sale. Find the sale price.`, lines: [maybe(r, `To find {1|${b}}, divide by ${b}`), `£${A} ÷ ${b} = £${u}`, [`£${u} is the sale price`], `Answer: £${u}`], got: `£${u}`, a: `£${A - u}`,
          why: `£${u} is the amount taken off, not the amount you pay.`, fix: [`£${A} − £${u} = £${A - u}`, `Answer: £${A - u}`] };
      },
      'wrong-multiplier': (r) => {
        const p = r.pick([10, 15, 20, 25, 30, 35, 40]), A = price(r, 40, 400, 20), it = item(r, A), bad = (A * p) / 100;
        return { q: `A ${it} costs £${A}. There is ${p}% off in a sale. Find the sale price.`, lines: [maybe(r, `The price before the sale is £${A}`), [`${p}% of the price is left to pay`], `${A} × ${t(p / 100)} = ${bad}`, `Sale price: £${bad}`], got: `£${bad}`, a: `£${A - bad}`,
          why: `${p}% is taken off, so ${100 - p}% is left to pay.`, fix: [`${100 - p}% of the price is left to pay`, `${A} × ${M(-p)} = ${A - bad}`, `Sale price: £${A - bad}`] };
      },
      'divided-by-the-sale-price': (r) => {
        const [O, S] = r.pick([[50, 40], [100, 80], [80, 64], [200, 160], [250, 200], [150, 120], [75, 60], [125, 100], [300, 240], [400, 320], [25, 20], [60, 40], [90, 60], [30, 20], [120, 80], [40, 25], [80, 50], [160, 100]]), d = O - S, bad = (100 * d) / S, ok = (100 * d) / O; if (!whole(bad * 2) || !whole(ok * 2)) return null; const it = item(r, O);
        return { q: `The price of a ${it} is cut from £${O} to £${S}. Find the percentage taken off.`, lines: [`£${O} − £${S} = £${d}`, [`£${d} as a fraction of the original price is {${d}|${S}}`], `${d} ÷ ${S} = ${t(d / S)}`, `Answer: ${pc(bad)}`], got: pc(bad), a: pc(ok),
          why: `£${S} is the sale price. The original price is £${O}.`, fix: [`£${d} as a fraction of the original price is {${d}|${O}}`, `${d} ÷ ${O} = ${t(d / O)}`, `Answer: ${pc(ok)}`] };
      },
    },
  });

  /* ---------- 7.19.09 Finding the original price ---------- */
  play('7.19.09', {
    quick: {
      'before-the-sale': (r) => {
        const p = r.pick([10, 20, 25, 30, 40, 50]), O = price(r, 20, 400, 20), S = (O * (100 - p)) / 100, it = item(r, O), h = p === 25 ? 25 : p === 50 ? 50 : p % 20 === 0 ? 20 : 10, k = (100 - p) / h; if (O === p || O === 100) return null; const xs = two(r, [['percentage-of-the-sale-price', P((S * (100 + p)) / 100), `This adds ${p}% of £${S}. But the ${p}% was of the original price.`], S + p === O ? null : ['treated-percent-as-pounds', P(S + p), `This adds £${p}. £${S} is ${100 - p}% of the original price.`], ['took-off-more', P((S * (100 - p)) / 100), `This takes off another ${p}%. The original price was more than £${S}.`], ['divided-by-the-percentage-off', P((S * 100) / p), `This treats £${S} as ${p}% of the original price. It is ${100 - p}%.`]].filter((o) => o && (o[0] !== 'divided-by-the-percentage-off' || (p !== 50 && whole((S * 100) / p) && p >= 25)))); if (odd(P(O), xs)) return null;
        return { q: `After ${p}% off, a ${it} costs £${S}.\nWhat was the original price?`, a: P(O), x: xs,
          why: `${100 - p}% is £${S}${k > 1 ? `, so ${h}% is £${S} ÷ ${k} = ${P(S / k)}` : ''}. Then 100% is ${100 / h} × ${P(S / k)} = £${O}.` };
      },
      'before-the-increase': (r) => {
        const p = r.pick([10, 20, 25, 50]), O = price(r, 20, 400, 20), S = (O * (100 + p)) / 100, it = item(r, O), h = p, k = (100 + p) / h; if (O === p || O === 100) return null; const xs = two(r, [['percentage-of-the-new-price', P((S * (100 - p)) / 100), `This takes off ${p}% of £${S}. But the ${p}% was of the price before.`], S - p === O || S <= p ? null : ['treated-percent-as-pounds', P(S - p), `This takes off £${p}. £${S} is ${100 + p}% of the price before.`], ['added-more', P((S * (100 + p)) / 100), `This adds another ${p}%. It cost less than £${S} before.`]]); if (odd(P(O), xs)) return null;
        return { q: `After a ${p}% increase, a ${it} costs £${S}.\nWhat did it cost before?`, a: P(O), x: xs,
          why: `${100 + p}% is £${S}, so ${h}% is £${S} ÷ ${k} = ${P(S / k)}. Then 100% is ${100 / h} × ${P(S / k)} = £${O}.` };
      },
      'which-calculation': (r) => {
        const s = r.pick([-1, -1, 1]), p = r.pick([5, 12, 15, 20, 30, 35, 40, 45]), O = r.int(3, 20) * 20, S = (O * (100 + s * p)) / 100;
        return { q: `After ${s < 0 ? `${p}% off` : `${an(p)} ${p}% increase`}, a ${item(r, S)} costs ${P(S)}.\nWhich calculation finds the original price?`, a: `${t(S)} ÷ ${M(s * p)}`,
          x: two(r, [['multiplied-not-divided', `${t(S)} × ${M(s * p)}`, `This changes ${P(S)} by ${p}% again. Divide to undo the change.`], ['undid-it-by-adding', `${t(S)} × ${M(-s * p)}`, `This ${s < 0 ? 'adds' : 'takes off'} ${p}% of ${P(S)}. The ${p}% was of the original price.`], ['divided-by-the-percentage', `${t(S)} ÷ ${t(p / 100)}`, `${P(S)} is ${100 + s * p}% of the original price, not ${p}%.`]]),
          why: `${P(S)} is ${100 + s * p}% of the original price. Original × ${M(s * p)} = ${t(S)}, so divide.` };
      },
      'what-percentage-is-it': (r) => {
        const s = r.sign(), p = r.pick([5, 10, 12, 15, 20, 25, 30, 35, 40, 45]), O = r.int(2, 20) * 20, S = (O * (100 + s * p)) / 100; if (O === 100) return null;
        return { q: `A price ${s < 0 ? 'is reduced' : 'goes up'} by ${p}%. It is now ${P(S)}.\nWhat percentage of the original price is ${P(S)}?`, a: `${100 + s * p}%`,
          x: [['used-the-change', `${p}%`, `${p}% is the change. ${P(S)} is what you get ${s < 0 ? 'after it is taken off' : 'when it is added on'}.`], ['wrong-direction', `${100 - s * p}%`, `The price ${s < 0 ? 'went down, so it is now less' : 'went up, so it is now more'} than 100% of the original.`]],
          why: `The original price is 100%, and 100 ${s < 0 ? '−' : '+'} ${p} = ${100 + s * p}.` };
      },
      'find-ten-percent': (r) => {
        const m = r.pick([[10, 9], [30, 7], [40, 6], [20, 8]]), T10 = r.int(2, 30), S = T10 * m[1]; if (S === 100 || T10 === 10 || T10 === m[0]) return null;
        return { q: `After ${m[0]}% off, a ${item(r, S)} costs £${S}.\nHow much is 10% of the **original** price?`, a: P(T10),
          x: two(r, [['ten-percent-of-the-sale-price', P(S / 10), `This is 10% of the sale price. £${S} is ${100 - m[0]}% of the original price, so divide by ${m[1]}.`], ['gave-the-original', P(T10 * 10), 'This is the whole original price. The question asks for 10% of it.'], m[0] === 10 ? null : ['gave-the-discount', P((T10 * m[0]) / 10), `This is ${m[0]}% of the original price.`]]),
          why: `${100 - m[0]}% is £${S}, so 10% is £${S} ÷ ${m[1]} = £${T10}.` };
      },
      'with-a-calculator': (r) => {
        const s = r.pick([-1, -1, 1]), p = r.pick([12, 16, 24, 28, 32, 36]), O = r.pick([1, 2, 3]) / 4 + r.int(50, 400), S = (O * (100 + s * p)) / 100, it = item(r, O);
        return { calc: true, q: `After ${s < 0 ? `${p}% off` : `${an(p)} ${p}% increase`}, a ${it} costs ${P(S)}.\nWhat was the original price?`, a: P(O),
          x: two(r, [['percentage-of-the-new-price', P(Math.round(S * (100 - s * p)) / 100), `This multiplies by ${M(-s * p)}. The ${p}% was of the original price, not of ${P(S)}.`], ['treated-percent-as-pounds', P(S - s * p), `This ${s < 0 ? 'adds' : 'takes off'} £${p}, not ${p}%.`], ['multiplied-not-divided', P(Math.round(S * (100 + s * p)) / 100), `This multiplies by ${M(s * p)}. Divide by it to go back.`]]),
          why: `${P(S)} is ${100 + s * p}% of the original price, and ${t(S)} ÷ ${M(s * p)} = ${t(O)}, which is ${P(O)}.` };
      },
    },
    spot: {
      'added-it-back-on': (r) => {
        const p = r.pick([10, 20, 25, 40, 50]), O = price(r, 40, 400, 20), S = (O * (100 - p)) / 100, d = (S * p) / 100, it = item(r, O), h = p === 40 ? 20 : p, k = (100 - p) / h;
        return { q: `After ${p}% off, a ${it} costs £${S}. Find the original price.`, lines: [maybe(r, 'The original price was more than this'), [`The amount taken off was ${p}% of £${S}`], `${p}% of £${S} is ${P(d)}`, `£${S} + ${P(d)} = ${P(S + d)}`], got: P(S + d), a: P(O),
          why: `The ${p}% was taken off the original price, not off £${S}.`, fix: [`${100 - p}% of the original price is £${S}`, ...(k > 1 ? [`${h}% is £${S} ÷ ${k} = £${S / k}`] : []), `100% is ${100 / h} × £${S / k} = £${O}`] };
      },
      'divided-by-ten': (r) => {
        const m = r.pick([[10, 9], [20, 8], [30, 7], [40, 6]]), T10 = r.int(4, 20), S = T10 * m[1];
        const w = P(S / 10 + S);
        return { q: `After ${m[0]}% off, a ${item(r, S)} costs £${S}. Find the original price.`, lines: [`100% − ${m[0]}% = ${100 - m[0]}%`, `So ${100 - m[0]}% is £${S}`, [`10% is £${S} ÷ 10 = ${P(S / 10)}`], `100% is £${S} + ${m[0] === 10 ? '' : `${m[0] / 10} × `}${P(S / 10)} = ${m[0] === 10 ? w : P(S + (m[0] / 10) * (S / 10))}`], got: m[0] === 10 ? w : P(S + (m[0] / 10) * (S / 10)), a: `£${T10 * 10}`,
          why: `£${S} is ${100 - m[0]}%, which is ${m[1]} lots of 10%. So divide by ${m[1]}.`, fix: [`10% is £${S} ÷ ${m[1]} = £${T10}`, `100% is 10 × £${T10} = £${T10 * 10}`] };
      },
      'took-it-off-again': (r) => {
        const p = r.pick([10, 20, 25, 50]), O = price(r, 40, 400, 20), S = (O * (100 + p)) / 100, d = (S * p) / 100, it = item(r, O), k = (100 + p) / p;
        return { q: `After a ${p}% increase, a ${it} costs £${S}. Find the price before the increase.`, lines: [maybe(r, 'The price before was less than this'), [`The increase was ${p}% of £${S}`], `${p}% of £${S} is ${P(d)}`, `£${S} − ${P(d)} = ${P(S - d)}`], got: P(S - d), a: P(O),
          why: `The ${p}% was of the price before the increase, not of £${S}.`, fix: [`${100 + p}% of the price before is £${S}`, `${p}% is £${S} ÷ ${k} = £${S / k}`, `100% is £${S} − £${S / k} = £${O}`] };
      },
      'treated-percent-as-pounds': (r) => {
        const p = r.pick([10, 20, 25, 50]), O = price(r, 40, 400, 20), S = (O * (100 - p)) / 100, it = item(r, O), k = (100 - p) / p; if (O === 100) return null;
        return { q: `After ${p}% off, a ${it} costs £${S}. Find the original price.`, lines: [[`The amount taken off was £${p}`], `£${S} + £${p} = £${S + p}`, `Original price: £${S + p}`], got: `£${S + p}`, a: `£${O}`,
          why: `${p}% off is not £${p} off. £${S} is ${100 - p}% of the original price.`, fix: [k === 1 ? `50% is left, so the other 50% is £${S} too` : `${100 - p}% is £${S}, so ${p}% is £${S} ÷ ${k} = £${S / k}`, `The amount taken off was £${S / k}`, `Original price: £${O}`] };
      },
      'used-the-percentage-off': (r) => {
        const p = r.pick([20, 25, 40]), O = price(r, 40, 400, 20), S = (O * (100 - p)) / 100, it = item(r, O), h = p === 40 ? 20 : p, k = (100 - p) / h, bad = (S * 100) / p, m = p / h; if (!pence(bad)) return null;
        return { q: `After ${p}% off, a ${it} costs £${S}. Find the original price.`, lines: [[`£${S} is ${p}% of the original price`], m > 1 ? `20% is £${S} ÷ 2 = £${S / 2}` : null, `100% is ${100 / h} × £${S / m} = ${P(bad)}`], got: P(bad), a: P(O),
          why: `${p}% was taken off, so £${S} is what is left.`, fix: [`£${S} is ${100 - p}% of the original price`, `${h}% is £${S} ÷ ${k} = £${S / k}`, `100% is ${100 / h} × £${S / k} = £${O}`] };
      },
    },
  });
})();
