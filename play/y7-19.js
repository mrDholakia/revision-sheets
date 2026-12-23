/* Quick test and Spot the mistake · Year 7 · Unit 7.19 Percentages
   Calculators: 7.19.02 to 7.19.09 have the calculator switch. Off: friendly numbers, done on paper. On (calc): multipliers and awkward amounts. */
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

  /* ---------- helpers for the calculator-on games ---------- */
  const PENNY = '\nGive your answer to the nearest penny.', ONE = '\nGive your answer to 1 decimal place.';
  const r2 = (v) => Math.round(v * 100 + 1e-7) / 100, one = (v) => `${(Math.round(v * 10 + 1e-7) / 10).toFixed(1)}%`;
  /** pounds to the nearest penny */
  const C = (v) => P(r2(v));
  /** what the calculator shows: all of a short decimal, otherwise three decimal places and … */
  const show = (v) => (Math.abs(v * 1e6 - Math.round(v * 1e6)) < 1e-5 ? t(v) : `${(Math.floor(v * 1000 + 1e-9) / 1000).toFixed(3)}…`);
  /** true when a value needs rounding to d decimal places, is not exactly halfway and does not become whole pounds */
  const messy = (v, d) => { const k = v * 10 ** d, int = (z) => Math.abs(z - Math.round(z)) < 1e-6; return !int(k) && !int(2 * k) && (d !== 2 || !int(Math.round(k) / 100)) && !/3333|6666|6667/.test(String(F.round(v, 6))); };
  /** a price such as £82.62 that does not end in 0 */
  const cash = (r, lo, hi) => (r.int(lo * 10, hi * 10 - 1) * 10 + r.int(1, 9)) / 100;
  /** two wrong answers, one close and one further away, with the right answer the smallest, the middle and the biggest about equally often */
  const mix = (r, a, near, far) => {
    const v = num(a), ok = (L) => r.shuffle(L.filter((o) => o && num(o[1]) !== v)), N = ok(near), Z = ok(far), lo = (o) => num(o[1]) < v, hi = (o) => num(o[1]) > v;
    const pair = (f, g) => { const x = N.find(f), y = Z.find(g); return x && y && num(x[1]) !== num(y[1]) ? [x, y] : null; };
    for (const w of r.shuffle(['smallest', 'middle', 'biggest'])) { const p = w === 'smallest' ? pair(hi, hi) : w === 'biggest' ? pair(lo, lo) : r.chance(0.5) ? pair(lo, hi) || pair(hi, lo) : pair(hi, lo) || pair(lo, hi); if (p) return p; }
    return spread(r, a, [...N, ...Z]);
  };
  /** true when there are not two wrong answers, or the right one stands out because of its pence */
  const poor = (a, x) => x.length < 2 || odd(a, x);
  /** the two ways of rounding a percentage too soon: 0.657… used as 0.66 or as 0.7 */
  const soon = (d) => [2, 1].map((k) => { const m = F.round(d, k); return m === 0 || (k === 1 && d < 0.1) ? null : ['rounded-too-soon', one(m * 100), `This rounds ${show(d)} to ${t(m)} too soon. Keep the full number and round only at the end.`]; });
  /** a percentage rounded wrongly at the end: 65.78… cut off to 65.7%, or 65.72… rounded up to 65.8% */
  const wrongly = (v) => { const a = one(v), cut = `${(Math.floor(v * 10 + 1e-7) / 10).toFixed(1)}%`, up = `${((Math.floor(v * 10 + 1e-7) + 1) / 10).toFixed(1)}%`; return cut !== a ? ['rounded-wrongly', cut, `This cuts off the digits after the first decimal place. ${show(v)} is nearer to ${a}.`] : ['rounded-wrongly', up, `This rounds up, but ${show(v)} is nearer to ${a}.`]; };
  /** two close wrong answers for a percentage to 1 decimal place: one rounded too soon, one rounded wrongly at the end */
  const close = (r, d) => [r.pick(soon(d).filter(Boolean)), wrongly(d * 100)];
  /** true for most answers that do not end in .0%: such answers are then right about 1 time in 5, so that 34.0% is not always a wrong answer */
  const dull = (r, a) => !a.endsWith('.0%') && r.chance(0.7);
  /** true when the right answer is exactly half way between the two wrong ones */
  const mid = (a, x) => Math.abs(num(x[0][1]) + num(x[1][1]) - 2 * num(a)) < 1e-9;
  /** true when the right answer is the only one with a decimal point */
  const lone = (a, x) => a.includes('.') && x.every((o) => !o[1].includes('.'));
  /** £43.5 read wrongly as £43.05 */
  const slipP = (v) => `£${Math.floor(v)}.0${Math.round((v - Math.floor(v)) * 10)}`;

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
    calc: {
      quick: {
        'with-a-calculator': (r) => {
          const p = r.pick([13, 17, 19, 23, 27, 29, 33, 37, 41, 43, 47, 53, 57, 63, 67, 73, 77, 83]), A = r.int(120, 960), v = (p * A) / 100; if (A % 10 === 0) return null;
          return { calc: true, q: `What is ${p}% of £${A}?`, a: P(v), x: spread(r, P(v), [['found-what-is-left', P(A - v), `This is ${100 - p}%, what is left when you take away ${p}%.`], ['divided-by-the-percentage', P(Math.round((A * 100) / p) / 100), `This is ${A} ÷ ${p}. Multiply ${A} by ${t(p / 100)} instead.`], ['added-it-on', P(A + v), `This is £${A} **plus** ${p}%. Find only ${p}%.`], ['decimal-point-slip', P(Math.round(v * 10) / 100), `This is 0.0${p} × ${A}. Write ${p}% as ${t(p / 100)}.`]]), why: `${t(p / 100)} × ${A} = ${t(v)}, which is ${P(v)}.` };
        },
        'percentage-to-the-nearest-penny': (r) => {
          const p = r.pick([7.5, 12.5, 17.5, 22.5, 32.5, 37.5]), A = cash(r, 15, 99), v = (A * p) / 100; if (!messy(v, 2)) return null; const a = C(v), lo = Math.floor(p), up = lo + 1;
          const x = mix(r, a, [['rounded-the-percentage', C((A * lo) / 100), `This is ${lo}% of £${A.toFixed(2)}. Use all of ${p}%: multiply by ${t(p / 100)}.`], ['rounded-the-percentage', C((A * up) / 100), `This is ${up}% of £${A.toFixed(2)}. Use all of ${p}%: multiply by ${t(p / 100)}.`]],
            [['decimal-point-slip', C((A * p) / 10), `This multiplies by ${t(p / 10)}. ${p}% is ${p} ÷ 100 = ${t(p / 100)}.`], ['decimal-point-slip', C((A * p) / 1000), `This multiplies by ${t(p / 1000)}. ${p}% is ${p} ÷ 100 = ${t(p / 100)}.`], ['divided-by-the-percentage', C(A / p), `This is ${t(A)} ÷ ${p}. Multiply by ${t(p / 100)} instead.`], ['added-it-on', C(A + v), `This is £${A.toFixed(2)} **plus** ${p}%. Find only ${p}%.`]]); if (poor(a, x)) return null;
          return { calc: true, q: `What is ${p}% of £${A.toFixed(2)}?${PENNY}`, a, x, why: `${t(p / 100)} × ${t(A)} = ${show(v)}, which is ${a} to the nearest penny.` };
        },
        'percentage-of-a-percentage-calc': (r) => {
          const p = r.pick([32, 36, 42, 45, 48, 54, 56, 64, 68]), k = r.pick([12, 15, 16, 24, 25, 35, 45]), N = r.int(8, 38) * 50, g = (p * N) / 100, w = (k * g) / 100, all = (k * N) / 100; if (!whole(g) || !whole(w) || !whole(all)) return null;
          const [one1, two1, yes, no, grp] = r.pick([['are in the choir', 'of the choir sing solos', 'How many pupils sing solos?', 'How many of the choir do **not** sing solos?', 'the choir'], ['are in the sports club', 'of the sports club play tennis', 'How many of the sports club play tennis?', 'How many of the sports club do **not** play tennis?', 'the sports club'], ['learn an instrument', 'of these learners play the piano', 'How many of the learners play the piano?', 'How many of the learners do **not** play the piano?', 'the learners']]);
          const not = r.chance(0.5), v = not ? g - w : w, a = String(v);
          const x = spread(r, a, not ? [['answered-for-the-wrong-group', String(w), `This is the other part of ${grp}. Subtract it from ${g}.`], ['stopped-too-soon', String(g), `This is everyone in ${grp}. Now find ${100 - k}% of ${g}.`], g - all > 0 ? ['percentage-of-the-wrong-whole', String(g - all), `This takes away ${k}% of all ${N} pupils. The ${k}% is of ${grp}, which is ${g} pupils.`] : null, ['used-everyone', String(N - all), `This is ${100 - k}% of all ${N} pupils. Find ${100 - k}% of ${g}.`]]
            : [['percentage-of-the-wrong-whole', String(all), `This is ${k}% of all ${N} pupils. The ${k}% is of ${grp}, which is ${g} pupils.`], ['stopped-too-soon', String(g), `This is everyone in ${grp}. Now find ${k}% of ${g}.`], ['used-the-other-pupils', String(all - w), `This is ${k}% of the other ${N - g} pupils. Find ${k}% of ${g}.`]]); if (x.length < 2) return null;
          return { calc: true, q: `A school has ${N} pupils. ${p}% ${one1}. ${k}% ${two1}.\n${not ? no : yes}`, a, x, why: `${t(p / 100)} × ${N} = ${g}, and ${t(k / 100)} × ${g} = ${w}.${not ? ` Then ${g} − ${w} = ${v}.` : ''}` };
        },
        'how-many-do-not-calc': (r) => {
          const p = r.pick([34, 37, 38, 42, 43, 46, 47, 53, 54, 56, 58, 62, 64, 68]), N = r.int(12, 95) * 50, v = (p * N) / 100, a = N - v, [pl, yes, no] = r.pick([['at a match', 'are children', 'are not children'], ['at a concert', 'come by train', 'do not come by train'], ['in a village', 'own a bike', 'do not own a bike'], ['at a museum', 'buy a guide book', 'do not buy a guide book']]); if (!whole(v)) return null;
          const x = spread(r, String(a), [['found-the-wrong-group', String(v), `These are the people who ${yes}. Subtract from ${N}.`], ['found-the-wrong-group', String(v), `This is ${p}% of ${N}. Find ${100 - p}%.`], ['subtracted-the-percentage', String(N - p), `This is ${N} − ${p}. Find ${p}% of ${N} first.`], whole(v / 10) ? ['decimal-point-slip', String(N - v / 10), `This uses ${t(p / 1000)} for ${p}%. ${p}% is ${t(p / 100)}.`] : null, ['answer-as-a-percentage', String(100 - p), `This is the percentage who ${no}. Find ${100 - p}% of ${N}.`]].filter((o, i) => i !== (p % 2)));
          return { calc: true, q: `There are ${N} people ${pl}. ${p}% of them ${yes}.\nHow many ${no}?`, a: String(a), x, why: `100% − ${p}% = ${100 - p}%, and ${t((100 - p) / 100)} × ${N} = ${a}.` };
        },
        'biggest-amount-calc': (r) => {
          const T = r.int(70, 260), O = Array.from({ length: 3 }, () => { const p = r.int(12, 78), A = Math.round((T * r.int(90, 110)) / p); return { p, A, v: (p * A) / 100 }; }).sort((x, y) => y.v - x.v), txt = (o) => `${o.p}% of £${o.A}`;
          if (new Set(O.map((o) => o.p)).size < 3 || O.some((o) => o.A % 10 === 0 || o.p % 10 === 0) || O[0].v - O[1].v < 1 || O[1].v - O[2].v < 0.5) return null; const mp = Math.max(...O.map((o) => o.p)), mA = Math.max(...O.map((o) => o.A));
          const tag = (o) => (o.p === mp ? ['chose-the-biggest-percentage', 'It has the biggest percentage, but it is a percentage of a smaller amount.'] : o.A === mA ? ['chose-the-biggest-amount', 'It has the biggest amount, but the percentage is smaller.'] : ['did-not-work-them-out', 'Work out all three before you choose.']);
          return { calc: true, q: 'Which of these is worth the most?', a: txt(O[0]), x: [O[1], O[2]].map((o) => [tag(o)[0], txt(o), `This is ${P(o.v)}. ${tag(o)[1]}`]), why: `${t(O[0].p / 100)} × ${O[0].A} = ${t(O[0].v)}, which is ${P(O[0].v)}. The others are ${P(O[1].v)} and ${P(O[2].v)}.` };
        },
        'which-calculation': true,
      },
      spot: {
        'decimal-point-slip-calc': (r) => {
          const small = r.chance(0.4), p = small ? r.pick([3.5, 4.5, 6.5, 7.5, 8.5]) : r.pick([12.5, 17.5, 22.5, 32.5]), A = cash(r, 15, 99), v = (A * p) / 100, b = v * 10; if (!messy(v, 2) || !messy(b, 2)) return null;
          return { calc: true, q: `Find ${p}% of £${A.toFixed(2)}, to the nearest penny.`, lines: [maybe(r, '"Of" means multiply'), [`${p}% = ${t(p / 10)}`], `${t(p / 10)} × ${t(A)} = ${show(b)}`, `Answer: ${C(b)}`], got: C(b), a: C(v),
            why: `${t(p / 10)} is ${t(p * 10)}%. Divide ${p} by 100, not by 10.`, fix: [`${p}% = ${t(p / 100)}`, `${t(p / 100)} × ${t(A)} = ${show(v)}`, `Answer: ${C(v)}`] };
        },
        'cut-off-not-rounded-calc': (r) => {
          const p = r.pick([7.5, 12.5, 17.5, 22.5, 32.5]), A = cash(r, 15, 99), v = (A * p) / 100, cut = Math.floor(v * 100 + 1e-7) / 100; if (!messy(v, 2) || r2(v) === cut) return null;
          return { calc: true, q: `Find ${p}% of £${A.toFixed(2)}, to the nearest penny.`, lines: [`${p}% = ${t(p / 100)}`, `${t(p / 100)} × ${t(A)} = ${show(v)}`, [`To the nearest penny, ${show(v)} is £${cut.toFixed(2)}`], `Answer: £${cut.toFixed(2)}`], got: `£${cut.toFixed(2)}`, a: `£${r2(v).toFixed(2)}`,
            why: `The third decimal place is ${Math.floor(v * 1000 + 1e-6) % 10}, so round up.`, fix: [`To the nearest penny, ${show(v)} is £${r2(v).toFixed(2)}`, `Answer: £${r2(v).toFixed(2)}`] };
        },
        'display-read-as-pence-calc': (r) => {
          const p = r.pick([15, 35, 45, 55, 65, 85]), A = r.int(12, 180) * 2, v = (A * p) / 100; if (A % 10 === 0 || whole(v)) return null;
          return { calc: true, q: `Find ${p}% of £${A}.`, lines: [maybe(r, `${p}% = ${t(p / 100)}`), `${t(p / 100)} × ${A} = ${t(v)}`, [`${t(v)} on the display means ${slipP(v)}`], `Answer: ${slipP(v)}`], got: slipP(v), a: P(v),
            why: `The ${Math.round((v % 1) * 10)} after the point means ${Math.round((v % 1) * 10)} tenths of a pound, which is ${Math.round((v % 1) * 100)}p.`, fix: [`${t(v)} on the display means ${P(v)}`, `Answer: ${P(v)}`] };
        },
        'divided-by-the-percentage-calc': (r) => {
          const p = r.pick([13, 17, 23, 27, 29, 34, 37, 43, 47, 53]), A = r.int(120, 960), v = (p * A) / 100, b = A / p; if (A % 10 === 0 || !messy(b, 2)) return null;
          return { calc: true, q: `Find ${p}% of £${A}.`, lines: [[`To find ${p}%, divide by ${p}`], `${A} ÷ ${p} = ${show(b)}`, `Answer: ${C(b)}`], got: C(b), a: P(v),
            why: `${p}% means ${p} out of every 100. Multiply by the decimal, ${t(p / 100)}.`, fix: [`To find ${p}%, multiply by ${t(p / 100)}`, `${t(p / 100)} × ${A} = ${t(v)}`, `Answer: ${P(v)}`] };
        },
        'percentage-of-the-wrong-whole-calc': (r) => {
          const p = r.pick([32, 36, 42, 45, 48, 54, 56, 64, 68]), k = r.pick([12, 15, 16, 24, 25, 35, 45]), N = r.int(8, 38) * 50, g = (p * N) / 100, w = (k * g) / 100, b = (k * N) / 100; if (!whole(g) || !whole(w) || !whole(b)) return null;
          return { calc: true, q: `A school has ${N} pupils. ${p}% are in the choir. ${k}% of the choir sing solos. How many sing solos?`, lines: [maybe(r, `${p}% = ${t(p / 100)}`), `Choir: ${t(p / 100)} × ${N} = ${g}`, [`Solos: ${k}% of ${N} = ${b}`], `Answer: ${b}`], got: String(b), a: String(w),
            why: `The ${k}% is of the choir, not of the whole school.`, fix: [`Solos: ${t(k / 100)} × ${g} = ${w}`, `Answer: ${w}`] };
        },
      },
    },
  });

  /* ---------- 7.19.03 One number as a percentage of another ---------- */
  play('7.19.03', {
    quick: {
      'score-as-a-percentage': (r) => {
        const b = r.pick([20, 25, 40, 50]), a = r.int(Math.ceil(b * 0.2), b - 2), p = (100 * a) / b; if (!whole(p * 2) || a * 2 === b || p === a || p === b) return null;
        const x = spread(r, pc(p), [['used-the-top', pc(a), `This is ${a} out of 100. Here it is ${a} out of ${b}.`], ['used-what-is-left', pc(100 - p), `This is the other ${b - a} out of ${b}.`], ['added-not-multiplied', pc(100 - b + a), `This adds ${100 - b} to both numbers. Multiply both by ${t(100 / b)} instead.`]]); if (lone(pc(p), x)) return null;
        return { q: `Write ${a} out of ${b} as a percentage.`, a: pc(p), x,
          why: `{${a}|${b}} = {${t(p)}|100} = ${pc(p)}.` };
      },
      'change-the-units': (r) => {
        const k = r.pick([2, 4, 5]), money = r.chance(0.5), sm = money ? r.int(1, 19) * 5 : r.int(1, 19) * 50, whole2 = k * (money ? 100 : 1000), p = (100 * sm) / whole2, u = money ? 'p' : ' g', big = money ? `£${k}` : `${k} kg`, one = money ? 100 : 1000; if (!whole(p * 10) || p === k) return null;
        return { q: `Write ${sm}${u} as a percentage of ${big}.`, a: pc(p),
          x: spread(r, pc(p), [['used-only-one', pc((100 * sm) / one), `This is a percentage of ${money ? '£1' : '1 kg'}. ${big} is ${whole2}${u}.`], ['used-what-is-left', pc(100 - p), `This is the rest of the ${big}, not the ${sm}${u}.`], ['units-slip', pc(p / 10), `This is ten times too small. There are ${one}${u} in ${money ? '£1' : '1 kg'}, so ${big} is ${whole2}${u}.`]]),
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
        const x = spread(r, pc(p), [['found-the-other-group', pc(100 - p), `This is the percentage of ${B}.`], ['used-the-number', pc(g), `There are ${g} ${A}, but out of ${T}, not out of 100.`], g < b && whole((1000 * g) / b) ? ['left-out-the-total', pc((100 * g) / b), `This divides by the number of ${B}. Divide by the total, ${T}.`] : null]); if (lone(pc(p), x)) return null;
        return { q: `There are ${g} ${A} and ${b} ${B} in ${place}.\nWhat percentage are ${A}?`, a: pc(p), x,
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
    calc: {
      quick: {
        'score-to-one-decimal-place-calc': (r) => {
          const b = r.int(31, 95), a0 = r.int(Math.ceil(b * 0.15), b - 4), d = a0 / b, v = d * 100; if (!messy(v, 1) || Math.abs(v - 50) < 4) return null; const a = one(v);
          if (dull(r, a)) return null;
          const x = mix(r, a, close(r, d), [['used-what-is-left', one(100 - v), `This is the other ${b - a0} out of ${b}.`], ['found-a-percentage-of', one((a0 * b) / 100), `This is ${a0} × ${b} ÷ 100. Divide ${a0} by ${b}, then multiply by 100.`], ['forgot-the-times-100', one(d), `${show(d)} is a decimal, not a percentage. Multiply it by 100.`]]); if (x.length < 2) return null;
          return { calc: true, q: `Write ${a0} out of ${b} as a percentage.${ONE}`, a, x, why: `${a0} ÷ ${b} = ${show(d)}, and × 100 gives ${show(v)}, which is ${a} to 1 decimal place.` };
        },
        'percentage-not-in-the-group-calc': (r) => {
          const n = r.int(23, 34), g = r.int(8, n - 8), b = n - g, d = b / n, v = d * 100, [set, A, B] = r.pick([['A class has', 'girls', 'boys'], ['A choir has', 'adults', 'children'], ['A team has', 'beginners', 'not beginners']]), who = A === 'beginners' ? 'members' : A === 'girls' ? 'pupils' : 'singers'; if (g === b || !messy(v, 1)) return null; const a = one(v);
          if (dull(r, a)) return null;
          const x = mix(r, a, close(r, d), [['found-the-other-group', one(100 - v), `This is the percentage who are ${A}. The question asks for the rest.`], b < g ? ['left-out-the-total', one((100 * b) / g), `This is ${b} ÷ ${g}. Divide by the total, ${n}.`] : ['left-out-the-total', one((100 * g) / b), `This is ${g} ÷ ${b}. Find ${b} as a percentage of the total, ${n}.`], ['subtracted-the-number', one(100 - g), `This is 100 − ${g}. There are ${g} ${A} out of ${n}, not out of 100.`]]); if (x.length < 2) return null;
          return { calc: true, q: `${set} ${n} ${who}. ${g} are ${A}.\nWhat percentage are ${B}?${ONE}`, a, x, why: `${n} − ${g} = ${b}. Then ${b} ÷ ${n} = ${show(d)}, which is ${a} to 1 decimal place.` };
        },
        'change-the-units-calc': (r) => {
          const m = r.pick(['g', 'cm', 'p']), f = m === 'g' ? 1000 : 100, W = m === 'g' ? r.int(12, 48) / 10 : m === 'cm' ? r.int(13, 58) / 10 : r.int(26, 118) / 20, T = Math.round(W * f), sm = m === 'g' ? r.int(8, 90) * 5 : r.int(17, 95), d = sm / T, v = d * 100; if (whole(W) || v < 5 || v > 45 || !messy(v, 1)) return null;
          const U = m === 'g' ? 'kg' : 'm', big = m === 'p' ? P(W) : `${t(W)} ${U}`, s1 = m === 'p' ? `${sm}p` : `${sm} ${m}`, Tt = m === 'p' ? `${T}p` : `${T} ${m}`, unit = m === 'p' ? '£1' : `1 ${U}`, a = one(v);
          if (dull(r, a)) return null;
          const x = mix(r, a, [...close(r, d), ['used-only-one', one((sm / f) * 100), `This is a percentage of ${unit}. ${big} is ${Tt}.`]], [['units-slip', one(v * 10 > 100 ? v / 10 : v * 10), `${v * 10 > 100 ? 'This is ten times too small' : 'This is ten times too big'}. ${big} is ${Tt}.`], ['units-slip', one(v / 10), `This is ten times too small. ${big} is ${Tt}.`], ['used-what-is-left', one(100 - v), `This is the rest of the ${big}, not the ${s1}.`]]); if (x.length < 2) return null;
          return { calc: true, q: `Write ${s1} as a percentage of ${big}.${ONE}`, a, x, why: `${big} is ${Tt}, and ${sm} ÷ ${T} = ${show(d)}, which is ${a} to 1 decimal place.` };
        },
        'find-the-whole-first-calc': (r) => {
          const g = r.int(11, 78), b = r.int(11, 78), T = g + b, d = g / T, v = d * 100, [A, B, pl] = r.pick([['girls', 'boys', 'at a summer camp'], ['adults', 'children', 'on a train'], ['red pens', 'blue pens', 'in a box'], ['cats', 'dogs', 'at a rescue centre']]); if (Math.abs(g - b) < 4 || !messy(v, 1)) return null; const a = one(v);
          if (dull(r, a)) return null;
          const x = mix(r, a, [...close(r, d), g < b ? ['left-out-the-total', one((100 * g) / b), `This is ${g} ÷ ${b}. Divide by the total, ${T}.`] : null], [['found-the-other-group', one(100 - v), `This is the percentage of ${B}.`], ['used-the-number', one(g), `There are ${g} ${A}, but out of ${T}, not out of 100.`]]); if (x.length < 2) return null;
          return { calc: true, q: `There are ${g} ${A} and ${b} ${B} ${pl}.\nWhat percentage are ${A}?${ONE}`, a, x, why: `The total is ${g} + ${b} = ${T}. Then ${g} ÷ ${T} = ${show(d)}, which is ${a} to 1 decimal place.` };
        },
        'best-score-calc': (r) => {
          const m = r.int(62, 88), S = Array.from({ length: 3 }, () => { const b = r.int(28, 85), a = Math.round((b * (m + r.int(-6, 6))) / 100); return { a, b, p: (100 * a) / b }; }).sort((x, y) => y.p - x.p), [w, u, v] = S;
          if (new Set(S.map((s) => s.b)).size < 3 || w.p - u.p < 0.6 || u.p - v.p < 0.3 || S.some((s) => !messy(s.p, 1))) return null; const mm = Math.max(...S.map((s) => s.a)), ll = Math.min(...S.map((s) => s.b - s.a));
          const tag = (s) => (s.a === mm && w.a !== mm ? ['chose-most-marks', 'It has the most marks, but the test had more marks too.'] : s.b - s.a === ll && w.b - w.a !== ll ? ['chose-fewest-lost', 'It has the fewest marks lost, but the test was shorter.'] : ['did-not-compare', 'Change every score to a percentage.']); if (tag(u)[0] === tag(v)[0]) return null;
          return { calc: true, q: 'Which is the best score?', a: `${w.a} out of ${w.b}`, x: [u, v].map((s) => [tag(s)[0], `${s.a} out of ${s.b}`, `This is ${one(s.p)}. ${tag(s)[1]}`]), why: `${w.a} ÷ ${w.b} = ${show(w.p / 100)}, which is ${one(w.p)}. The others are ${one(u.p)} and ${one(v.p)}.` };
        },
        'which-calculation': true,
      },
      spot: {
        'divided-the-wrong-way-calc': (r) => {
          const b = r.int(31, 95), a = r.int(Math.ceil(b * 0.3), b - 5), d = a / b, w = b / a; if (!messy(d * 100, 1) || !messy(w * 100, 1)) return null;
          return { calc: true, q: `Write ${a} out of ${b} as a percentage, to 1 decimal place.`, lines: [[`The fraction is {${b}|${a}}`], `${b} ÷ ${a} = ${show(w)}`, `Answer: ${one(w * 100)}`], got: one(w * 100), a: one(d * 100),
            why: `${b} is the whole, so divide by ${b}. The answer must be less than 100%.`, fix: [`The fraction is {${a}|${b}}`, `${a} ÷ ${b} = ${show(d)}`, `Answer: ${one(d * 100)}`] };
        },
        'rounded-too-soon-calc': (r) => {
          const b = r.int(31, 95), a = r.int(Math.ceil(b * 0.2), b - 4), d = a / b, m = F.round(d, 2); if (!messy(d * 100, 1) || one(m * 100) === one(d * 100)) return null;
          return { calc: true, q: `Write ${a} out of ${b} as a percentage, to 1 decimal place.`, lines: [maybe(r, `The fraction is {${a}|${b}}`), [`${a} ÷ ${b} = ${t(m)}`], `${t(m)} × 100 = ${t(m * 100)}`, `Answer: ${one(m * 100)}`], got: one(m * 100), a: one(d * 100),
            why: `The display shows ${show(d)}, so this was rounded too soon. Round only at the end.`, fix: [`${a} ÷ ${b} = ${show(d)}`, `${show(d)} × 100 = ${show(d * 100)}`, `Answer: ${one(d * 100)}`] };
        },
        'units-slip-calc': (r) => {
          const kg = r.chance(0.5), u = kg ? 'g' : 'm', U = kg ? 'kg' : 'km', W = r.int(12, 48) / 10, bad = Math.round(W * 100), T = bad * 10, s = r.int(4, 19) * 5, b = (100 * s) / bad, v = b / 10; if (whole(W) || s >= bad * 0.9 || !messy(b, 1) || !messy(v, 1)) return null;
          return { calc: true, q: `Write ${s} ${u} as a percentage of ${t(W)} ${U}, to 1 decimal place.`, lines: [maybe(r, 'Both amounts must be in the same units'), [`${t(W)} ${U} = ${bad} ${u}`], `${s} ÷ ${bad} = ${show(s / bad)}`, `Answer: ${one(b)}`], got: one(b), a: one(v),
            why: `There are 1000 ${u} in 1 ${U}, not 100.`, fix: [`${t(W)} ${U} = ${T} ${u}`, `${s} ÷ ${T} = ${show(s / T)}`, `Answer: ${one(v)}`] };
        },
        'left-out-the-total-calc': (r) => {
          const b = r.int(23, 78), g = r.int(11, b - 5), T = g + b, w = g / b, d = g / T, [A, B, pl] = r.pick([['girls', 'boys', 'at a summer camp'], ['adults', 'children', 'on a train'], ['red pens', 'blue pens', 'in a box'], ['cats', 'dogs', 'at a rescue centre']]); if (!messy(w * 100, 1) || !messy(d * 100, 1)) return null;
          return { calc: true, q: `There are ${g} ${A} and ${b} ${B} ${pl}. What percentage are ${A}? Give your answer to 1 decimal place.`, lines: [maybe(r, `There are ${g} ${A}`), [`The fraction that are ${A} is {${g}|${b}}`], `${g} ÷ ${b} = ${show(w)}`, `Answer: ${one(w * 100)}`], got: one(w * 100), a: one(d * 100),
            why: `The bottom number must be the total, not just the number of ${B}.`, fix: [`Total: ${g} + ${b} = ${T}, so the fraction is {${g}|${T}}`, `${g} ÷ ${T} = ${show(d)}`, `Answer: ${one(d * 100)}`] };
        },
        'forgot-the-times-100-calc': (r) => {
          const b = r.int(31, 95), a = r.int(Math.ceil(b * 0.2), b - 4), d = a / b; if (!messy(d * 100, 1) || whole(d * 1000)) return null;
          return { calc: true, q: `Write ${a} out of ${b} as a percentage, to 1 decimal place.`, lines: [`The fraction is {${a}|${b}}`, `${a} ÷ ${b} = ${show(d)}`, [`As a percentage, ${show(d)} is ${one(d)}`], `Answer: ${one(d)}`], got: one(d), a: one(d * 100),
            why: `${show(d)} is a decimal. Multiply it by 100 to change it to a percentage.`, fix: [`${show(d)} × 100 = ${show(d * 100)}`, `Answer: ${one(d * 100)}`] };
        },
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
        const x = r.pick([10, 20, 25, 50]), y = r.pick([10, 20, 50]), A = r.int(2, 10) * 40, u = (A * (100 + x)) / 100, v = (u * (100 - y)) / 100; if (!pence(u, v) || v === A) return null; const it = item(r, A), xs = two(r, [['combined-the-percentages', P((A * (100 + x - y)) / 100), `The ${y}% is of the new price, ${P(u)}, not of £${A}.`], ['stopped-too-soon', P(u), `This is the price after it goes up. Now take off ${y}%.`], ['missed-the-first-change', P((A * (100 - y)) / 100), `This takes ${y}% off £${A}. The price went up to ${P(u)} first.`]]); if (odd(P(v), xs) || mid(P(v), xs)) return null;
        return { q: `A ${it} costs £${A}. The price goes up by ${x}%. Then the new price goes down by ${y}%.\nWhat is the price now?`, a: P(v),
          x: xs,
          why: `Up ${x}%: ${P(u)}. Then ${y}% of ${P(u)} is ${P(u - v)}, which leaves ${P(v)}.` };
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
    calc: {
      quick: {
        'with-a-calculator': (r) => {
          const s = r.sign(), p = r.pick([3, 7, 12, 13, 17, 18, 23, 27, 32, 36]), A = r.int(41, 390), v = (A * (100 + s * p)) / 100; if (A % 10 === 0) return null;
          return { calc: true, q: `${s > 0 ? 'Increase' : 'Decrease'} £${A} by ${p}%.`, a: P(v),
            x: spread(r, P(v), [['found-the-change-only', P((A * p) / 100), `This is ${p}% of £${A}. Multiply by ${M(s * p)} instead.`], ['treated-percent-as-pounds', P(A + s * p), `${p}% is not £${p}. Multiply by ${M(s * p)}.`], ['wrong-direction', P((A * (100 - s * p)) / 100), `This multiplies by ${M(-s * p)}, which is ${s > 0 ? 'a decrease' : 'an increase'}.`]]),
            why: `100% ${s > 0 ? '+' : '−'} ${p}% = ${100 + s * p}%, so ${A} × ${M(s * p)} = ${t(v)}, which is ${P(v)}.` };
        },
        'change-to-the-nearest-penny-calc': (r) => {
          const s = r.sign(), p = r.pick([2.5, 3.5, 4.5, 6.5, 7.5, 8.5, 12.5, 17.5]), A = cash(r, 21, 190), m = 1 + (s * p) / 100, v = A * m, w = s > 0 ? 'Increase' : 'Decrease'; if (!messy(v, 2)) return null; const a = C(v), lo = Math.floor(p), rnd = (k) => ['rounded-the-percentage', C(A * (1 + (s * k) / 100)), `This uses ${k}%. Use all of ${p}%: multiply by ${M(s * p)}.`];
          const x = mix(r, a, [rnd(lo), rnd(lo + 1)], [p < 10 ? ['decimal-point-slip', C(A * (1 + (s * p) / 10)), `This multiplies by ${M(s * p * 10)}, which is a change of ${t(p * 10)}%. The multiplier for ${p}% is ${M(s * p)}.`] : null, ['wrong-direction', C(A * (1 - (s * p) / 100)), `This multiplies by ${M(-s * p)}, which is ${s > 0 ? 'a decrease' : 'an increase'}.`], ['found-the-change-only', C((A * p) / 100), `This is ${p}% of the amount. Multiply by ${M(s * p)} instead.`], A > p + 5 ? ['treated-percent-as-pounds', C(A + s * p), `This ${s > 0 ? 'adds' : 'takes off'} ${P(p)}, not ${p}%. Multiply by ${M(s * p)}.`] : null]); if (poor(a, x)) return null;
          return { calc: true, q: `${w} £${A.toFixed(2)} by ${p}%.${PENNY}`, a, x, why: `100% ${s > 0 ? '+' : '−'} ${p}% = ${t(100 + s * p)}%. Then ${t(A)} × ${M(s * p)} = ${show(v)}, which is ${a} to the nearest penny.` };
        },
        'percentage-change-calc': (r) => {
          const s = r.sign(), O = r.int(130, 980), N = O + s * r.int(Math.ceil(O * 0.05), Math.floor(O * 0.45)), c = Math.abs(N - O), d = c / O, v = d * 100, w = s > 0 ? 'increase' : 'decrease', y = r.pick(['The number of members of a club', 'The number of trees in a wood', 'The number of pupils in a school', 'The number of cars in a car park']); if (O % 10 === 0 || !messy(v, 1)) return null; const a = one(v); if (dull(r, a)) return null;
          const x = mix(r, a, [['divided-by-the-new-amount', one((100 * c) / N), `This is ${c} ÷ ${N}. Divide by the original amount, ${O}.`], ...close(r, d)], [['new-as-a-percentage', one((100 * N) / O), `This is ${N} as a percentage of ${O}. The change is the difference from 100%.`], ['forgot-the-times-100', one(d), `${show(d)} is a decimal, not a percentage. Multiply it by 100.`]]); if (x.length < 2) return null;
          return { calc: true, q: `${y} changes from ${O} to ${N}.\nWhat is the percentage ${w}? Give your answer to 1 decimal place.`, a, x, why: `The change is ${c}. Then ${c} ÷ ${O} = ${show(d)}, which is ${a} to 1 decimal place.` };
        },
        'up-then-down-calc': (r) => {
          const s = r.sign(), x1 = r.pick([8, 12, 15, 18, 22, 24, 35]), y = r.pick([8, 12, 15, 18, 22, 24, 35]), A = r.int(41, 480), u = (A * (100 + s * x1)) / 100, v = (u * (100 - s * y)) / 100, it = item(r, A); if (A % 10 === 0 || !messy(v, 2)) return null; const a = C(v), W = s > 0 ? ['goes up', 'goes down'] : ['goes down', 'goes up'];
          const x = spread(r, a, [['combined-the-percentages', C((A * (100 + s * (x1 - y))) / 100), `The ${y}% is of the new price, ${P(u)}, not of £${A}.`], ['stopped-too-soon', C(u), `This is the price after the first change. Now multiply by ${M(-s * y)}.`], ['missed-the-first-change', C((A * (100 - s * y)) / 100), `This changes £${A} by ${y}%. The price changed to ${P(u)} first.`]]); if (poor(a, x)) return null;
          return { calc: true, q: `A ${it} costs £${A}. The price ${W[0]} by ${x1}%. Then the new price ${W[1]} by ${y}%.\nWhat is the price now, to the nearest penny?`, a, x, why: `${A} × ${M(s * x1)} = ${t(u)}, and ${t(u)} × ${M(-s * y)} = ${show(v)}. This is ${a} to the nearest penny.` };
        },
        'choose-the-multiplier': true,
      },
      spot: {
        'decimal-point-slip-calc': (r) => {
          const s = r.sign(), p = r.pick([2, 3, 4, 6, 7, 8, 2.5, 3.5, 4.5, 6.5]), A = r.int(41, 390), b = (A * (100 + s * p * 10)) / 100, v = (A * (100 + s * p)) / 100; if (A % 10 === 0 || !whole(v * 100)) return null;
          return { calc: true, q: `${s > 0 ? 'Increase' : 'Decrease'} £${A} by ${p}%.`, lines: [[`The multiplier is ${M(s * p * 10)}`], `${A} × ${M(s * p * 10)} = ${t(b)}`, `Answer: ${P(b)}`], got: P(b), a: P(v),
            why: `${M(s * p * 10)} is a change of ${t(p * 10)}%. For ${p}%, ${s > 0 ? 'add' : 'subtract'} ${t(p / 100)}.`, fix: [`100% ${s > 0 ? '+' : '−'} ${p}% = ${t(100 + s * p)}%, so the multiplier is ${M(s * p)}`, `${A} × ${M(s * p)} = ${t(v)}`, `Answer: ${P(v)}`] };
        },
        'multiplied-by-the-percentage-calc': (r) => {
          const p = r.pick([12, 13, 17, 18, 23, 27, 32, 36, 38]), A = r.int(41, 390), b = (A * p) / 100, v = A - b; if (A % 10 === 0) return null;
          return { calc: true, q: `Decrease £${A} by ${p}%.`, lines: [`${p}% = ${t(p / 100)}`, [`The multiplier for this decrease is ${t(p / 100)}`], `${A} × ${t(p / 100)} = ${t(b)}`, `Answer: ${P(b)}`], got: P(b), a: P(v),
            why: `This finds ${p}% of £${A}. After the decrease, ${100 - p}% is left.`, fix: [`100% − ${p}% = ${100 - p}%, so the multiplier is ${M(-p)}`, `${A} × ${M(-p)} = ${t(v)}`, `Answer: ${P(v)}`] };
        },
        'divided-by-the-new-amount-calc': (r) => {
          const s = r.sign(), O = r.int(130, 980), N = Math.round(O * (1 + (s * r.int(8, 45)) / 100)), c = Math.abs(N - O); if (O % 10 === 0 || !messy((100 * c) / O, 1) || !messy((100 * c) / N, 1) || one((100 * c) / O) === one((100 * c) / N)) return null;
          return { calc: true, q: `The number of members of a club changes from ${O} to ${N}. Find the percentage ${s > 0 ? 'increase' : 'decrease'}, to 1 decimal place.`, lines: [maybe(r, `Original number: ${O}`), `The change is ${c}`, [`The fraction to use is {${c}|${N}}`], `${c} ÷ ${N} = ${show(c / N)}`, `Answer: ${one((100 * c) / N)}`], got: one((100 * c) / N), a: one((100 * c) / O),
            why: `Compare the change with the original number, ${O}, not with the new number.`, fix: [`The fraction to use is {${c}|${O}}`, `${c} ÷ ${O} = ${show(c / O)}`, `Answer: ${one((100 * c) / O)}`] };
        },
        'combined-the-percentages-calc': (r) => {
          const x = r.pick([12, 15, 18, 22, 24, 35]), y = r.pick([8, 12, 15, 18, 22, 24, 35]), k = x - y, A = r.int(41, 480), u = (A * (100 + x)) / 100, v = (u * (100 - y)) / 100, b = (A * (100 + k)) / 100, it = item(r, A); if (A % 10 === 0 || !messy(v, 2)) return null;
          return { calc: true, q: `A ${it} costs £${A}. The price goes up by ${x}%. Then the new price goes down by ${y}%. Find the final price, to the nearest penny.`, lines: k === 0 ? [[`Up ${x}% then down ${y}% is no change`], `Final price: ${P(b)}`] : [[`Up ${x}% then down ${y}% is the same as ${k > 0 ? 'up' : 'down'} ${Math.abs(k)}%`], `${A} × ${M(k)} = ${t(b)}`, `Final price: ${P(b)}`], got: P(b), a: C(v),
            why: `The ${y}% is of the new price, not of £${A}. Use one multiplier, then the other.`, fix: [`${A} × ${M(x)} = ${t(u)}`, `${t(u)} × ${M(-y)} = ${show(v)}`, `Final price: ${C(v)}`] };
        },
        'rounded-too-soon-calc': (r) => {
          const s = r.sign(), O = r.int(130, 980), N = Math.round(O * (1 + (s * r.int(5, 45)) / 100)), c = Math.abs(N - O), d = c / O, m = F.round(d, 2); if (O % 10 === 0 || !messy(d * 100, 1) || one(m * 100) === one(d * 100)) return null;
          return { calc: true, q: `The number of trees in a wood changes from ${O} to ${N}. Find the percentage ${s > 0 ? 'increase' : 'decrease'}, to 1 decimal place.`, lines: [`The change is ${c}`, maybe(r, `The fraction to use is {${c}|${O}}`), [`${c} ÷ ${O} = ${t(m)}`], `${t(m)} × 100 = ${t(m * 100)}`, `Answer: ${one(m * 100)}`], got: one(m * 100), a: one(d * 100),
            why: `The display shows ${show(d)}, so this was rounded too soon. Round only at the end.`, fix: [`${c} ÷ ${O} = ${show(d)}`, `${show(d)} × 100 = ${show(d * 100)}`, `Answer: ${one(d * 100)}`] };
        },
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
    calc: {
      quick: {
        'price-with-vat-calc': (r) => {
          const A = r.int(320, 9000) / 20, it = item(r, A), v = A * 1.2, a = P(v); if (whole(A * 2)) return null;
          const x = mix(r, a, [['divided-by-20', C(A * 1.05), `This adds ${t(A)} ÷ 20, which is only 5%. For 20%, multiply by 1.2.`], ['used-a-quarter', C(A * 1.25), 'This adds {1|4}, which is 25%. For 20%, multiply by 1.2.'], ['treated-percent-as-pounds', P(A + 20), 'This adds £20, not 20%. Multiply by 1.2.']], [['gave-the-vat-only', C(A / 5), `This is the VAT only. Add it to ${P(A)}.`], ['took-it-off', C(A * 0.8), 'This takes 20% off. VAT is added on.'], ['decimal-point-slip', C(A * 1.02), 'This multiplies by 1.02, which adds only 2%. For 20%, multiply by 1.2.'], ['typed-the-wrong-multiplier', C(A * 2), 'This doubles the price, which adds 100%. For 20%, multiply by 1.2.']]); if (poor(a, x)) return null;
          return { calc: true, q: `A ${it} costs ${P(A)} plus VAT at 20%.\nWhat is the total price?`, a, x, why: `100% + 20% = 120%, so ${t(A)} × 1.2 = ${t(v)}, which is ${a}.` };
        },
        'home-energy-bill-calc': (r) => {
          const A = cash(r, 45, 290), v = A * 1.05; if (!messy(v, 2)) return null; const a = C(v);
          const x = mix(r, a, [['used-20-percent', C(A * 1.2), 'This adds 20%. VAT on this bill is 5%, so multiply by 1.05.'], A > 110 || A < 90 ? ['treated-percent-as-pounds', C(A + 5), `This adds £5, not 5%. Multiply by 1.05.`] : null, ['took-it-off', C(A * 0.95), 'This takes 5% off. VAT is added on.']], [['decimal-point-slip', C(A * 1.5), 'This multiplies by 1.5, which adds 50%. For 5%, multiply by 1.05.'], ['gave-the-vat-only', C(A * 0.05), `This is the VAT only. Add it to ${P(A)}.`]]); if (poor(a, x)) return null;
          return { calc: true, q: `VAT on home energy is 5%. A bill is ${P(A)} before VAT.\nWhat is the bill including VAT?${PENNY}`, a, x, why: `100% + 5% = 105%, so ${t(A)} × 1.05 = ${show(v)}, which is ${a} to the nearest penny.` };
        },
        'vat-already-included-calc': (r) => {
          const B = r.int(320, 9000) / 20, V = B * 1.2, it = item(r, V), v = B / 5, a = P(v); if (whole(B * 2)) return null;
          const x = spread(r, a, [['twenty-percent-of-the-total', C(V / 5), `This is 20% of ${P(V)}. The 20% is of the price before VAT.`], ['gave-the-price-before', P(B), `This is the price before VAT. The VAT is ${P(V)} − ${P(B)}.`], ['divided-by-20', C(V / 20), `This is ${t(V)} ÷ 20. The VAT is {1|6} of the price including VAT.`], ['found-10-percent', C(V / 10), `This is 10% of ${P(V)}. The VAT is {1|6} of the price including VAT.`]]); if (poor(a, x)) return null;
          return { calc: true, q: `A ${it} costs ${P(V)} **including** VAT at 20%.\nHow much of this is VAT?`, a, x, why: `The VAT is {1|6} of the price including VAT: ${t(V)} ÷ 6 = ${t(v)}, which is ${a}.` };
        },
        'price-before-vat-calc': (r) => {
          const B = r.int(320, 9000) / 20, V = B * 1.2, it = item(r, V), a = P(B); if (whole(B * 2)) return null;
          const x = mix(r, a, [['took-20-percent-off', C(V * 0.8), `This multiplies by 0.8. But the 20% was of the price before VAT. Divide by 1.2.`], V > 40 ? ['treated-percent-as-pounds', P(V - 20), `This takes off £20, not the VAT. Divide by 1.2.`] : null], [['gave-the-vat-only', P(B / 5), `This is the VAT. Take it from ${P(V)}.`], ['multiplied-not-divided', C(V * 1.2), 'This multiplies by 1.2, which adds VAT again. Divide by 1.2 to go back.'], ['divided-by-the-wrong-number', C(V / 0.8), `This divides by 0.8, so the answer is more than ${P(V)}. Divide by 1.2.`]]); if (poor(a, x)) return null;
          return { calc: true, q: `A ${it} costs ${P(V)} **including** VAT at 20%.\nWhat was the price before VAT was added?`, a, x, why: `${P(V)} is 120% of the price before VAT, so ${t(V)} ÷ 1.2 = ${t(B)}, which is ${a}.` };
        },
        'cheaper-shop-calc': (r) => {
          const B = r.int(900, 9000) / 20, V = B * 1.2, S = Math.round(V) + r.sign() * r.int(3, 18) - r.pick([0, 0.01, 0.5]), it = item(r, B), d = Math.abs(V - S), first = V < S, w = first ? 'Shop A' : 'Shop B', o = first ? 'Shop B' : 'Shop A'; if (whole(B * 2) || S <= B || d < 1 || Math.abs(S - B - d) < 1 || whole(d) || whole(S - B)) return null;
          return { calc: true, q: `The same ${it} is in two shops.\nShop A: ${P(B)} plus VAT at 20%\nShop B: ${P(S)} including VAT\nWhich shop is cheaper, and by how much?`, a: `${w}, by ${P(d)}`,
            x: [['forgot-the-vat', `Shop A, by ${P(S - B)}`, `This compares ${P(B)} with ${P(S)}. Multiply ${P(B)} by 1.2 first.`], ['chose-the-dearer-shop', `${o}, by ${P(d)}`, `With VAT, Shop A costs ${P(V)}. That is ${first ? 'less' : 'more'} than ${P(S)}.`]], why: `Shop A: ${t(B)} × 1.2 = ${t(V)}, which is ${P(V)}. Shop B costs ${P(S)}.` };
        },
        'several-items-calc': (r) => {
          const k = r.int(6, 28), A = r.int(260, 1300) / 20, T = k * A, v = T * 1.2, a = P(v), it = r.pick(['chairs', 'lamps', 'bags']); if (whole(A * 2) || v >= 2500) return null;
          const x = mix(r, a, [['vat-on-only-one', P(T + A / 5), `This adds the VAT on only one of the ${it}. VAT is paid on all ${k}.`], ['forgot-the-vat', P(T), `This is ${k} × ${P(A)}. Now multiply by 1.2 to add the VAT.`], ['used-a-quarter', C(T * 1.25), 'This adds {1|4}, which is 25%. For 20%, multiply by 1.2.']], [['gave-the-vat-only', P(T / 5), `This is the VAT only. Add it to ${P(T)}.`], ['treated-percent-as-pounds', P(k * (A + 20)), `This adds £20 to each price, not 20%. Multiply by 1.2.`]]); if (poor(a, x)) return null;
          return { calc: true, q: `${k} ${it} cost ${P(A)} each plus VAT at 20%.\nWhat is the total cost?`, a, x, why: `${k} × ${t(A)} = ${t(T)}, and ${t(T)} × 1.2 = ${t(v)}, which is ${a}.` };
        },
      },
      spot: {
        'took-20-percent-off-calc': (r) => {
          const B = r.int(320, 9000) / 20, V = B * 1.2, it = item(r, V), b = V * 0.8; if (whole(B * 2)) return null;
          return { calc: true, q: `A ${it} costs ${P(V)} including VAT at 20%. Find the price before VAT.`, lines: [maybe(r, 'The price before VAT is less than this'), [`The price before VAT is 80% of ${P(V)}`], `${t(V)} × 0.8 = ${t(b)}`, `Answer: ${C(b)}`], got: C(b), a: P(B),
            why: `The 20% is of the price before VAT. So ${P(V)} is 120% of that price.`, fix: [`${P(V)} is 120% of the price before VAT`, `${t(V)} ÷ 1.2 = ${t(B)}`, `Answer: ${P(B)}`] };
        },
        'home-energy-multiplier-calc': (r) => {
          const A = cash(r, 45, 290), v = A * 1.05, b = A * 1.5; if (!messy(v, 2) || !messy(b, 1)) return null;
          return { calc: true, q: `VAT on home energy is 5%. A bill is ${P(A)} before VAT. Find the bill including VAT, to the nearest penny.`, lines: [['To add 5%, multiply by 1.5'], `${t(A)} × 1.5 = ${t(b)}`, `Answer: ${C(b)}`], got: C(b), a: C(v),
            why: '1.5 is 150%, which adds 50%. 5% is 0.05.', fix: ['To add 5%, multiply by 1.05', `${t(A)} × 1.05 = ${show(v)}`, `Answer: ${C(v)}`] };
        },
        'vat-on-only-one-calc': (r) => {
          const k = r.int(6, 28), A = r.int(260, 1300) / 20, T = k * A, v = T * 1.2, w = A / 5, it = r.pick(['chairs', 'lamps', 'bags']); if (whole(A * 2) || v >= 2500) return null;
          return { calc: true, q: `${k} ${it} cost ${P(A)} each plus VAT at 20%. Find the total cost.`, lines: [`${k} × ${P(A)} = ${P(T)}`, [`VAT on ${k} ${it} is ${P(A)} × 0.2 = ${P(w)}`], `${P(T)} + ${P(w)} = ${P(T + w)}`, `Total: ${P(T + w)}`], got: P(T + w), a: P(v),
            why: `This is the VAT on one of the ${it}. VAT is paid on all ${k}.`, fix: [`VAT on ${k} ${it} is ${P(T)} × 0.2 = ${P(T / 5)}`, `${P(T)} + ${P(T / 5)} = ${P(v)}`, `Total: ${P(v)}`] };
        },
        'display-read-as-pence-calc': (r) => {
          const A = r.int(60, 800) / 4, v = A * 1.2, it = item(r, A); if (whole(A) || !whole(v * 10) || whole(v)) return null;
          return { calc: true, q: `A ${it} costs ${P(A)} plus VAT at 20%. Find the total price.`, lines: [maybe(r, 'To add 20%, multiply by 1.2'), `${t(A)} × 1.2 = ${t(v)}`, [`${t(v)} on the display means ${slipP(v)}`], `Total: ${slipP(v)}`], got: slipP(v), a: P(v),
            why: `The ${Math.round((v % 1) * 10)} after the point means ${Math.round((v % 1) * 10)} tenths of a pound, which is ${Math.round((v % 1) * 100)}p.`, fix: [`${t(v)} on the display means ${P(v)}`, `Total: ${P(v)}`] };
        },
        'gave-the-vat-only-calc': (r) => {
          const A = r.int(900, 5800) / 20, v = A * 1.05, w = A * 0.05; if (!messy(v, 2) || !messy(w, 2) || r2(A + r2(w)) !== r2(v)) return null;
          return { calc: true, q: `VAT on home energy is 5%. A bill is ${P(A)} before VAT. How much must be paid, to the nearest penny?`, lines: ['5% = 0.05', `${t(A)} × 0.05 = ${show(w)}`, [`The bill including VAT is ${C(w)}`], `Amount to pay: ${C(w)}`], got: C(w), a: C(v),
            why: `${C(w)} is only the VAT. It is added to the bill.`, fix: [`${P(A)} + ${C(w)} = ${C(v)}`, `Amount to pay: ${C(v)}`] };
        },
      },
    },
  });

  /* ---------- 7.19.06 Simple interest ---------- */
  const save = (r) => { const A = r.int(2, 20) * 100, i = r.int(2, 6), y = r.int(2, 6), one = (A * i) / 100; return { A, i, y, one, I: one * y, q: `£${A} is saved at ${i}% simple interest per year` }; };
  /** the same with rates such as 3.5% */
  const saveC = (r, top = 6) => { const A = r.int(13, 90) * 50, i = r.pick([1.5, 2.5, 3.5, 4.5]), y = r.int(2, top), one = (A * i) / 100; return { A, i, y, one, I: one * y, q: `£${A} is saved at ${i}% simple interest per year` }; };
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
    calc: {
      quick: {
        'interest-for-some-years-calc': (r) => {
          const { A, i, y, one: yr, I, q } = saveC(r), a = P(I), lo = Math.floor(i);
          const x = mix(r, a, [['rounded-the-rate', P((A * lo * y) / 100), `This uses ${lo}%. Use all of ${i}%: multiply by ${t(i / 100)}.`], ['rounded-the-rate', P((A * (lo + 1) * y) / 100), `This uses ${lo + 1}%. Use all of ${i}%: multiply by ${t(i / 100)}.`], ['one-year-too-many', P(I + yr), `This is the interest for ${y + 1} years.`]], [['one-year-only', P(yr), `This is the interest for one year. Multiply it by ${y}.`], I < 1000 ? ['decimal-point-slip', P(I * 10), `This uses ${t(i / 10)} for ${i}%. Divide by 100: ${i}% is ${t(i / 100)}.`] : null, ['gave-the-total', P(A + I), `This includes the £${A} that was saved. The question asks for the interest only.`]]); if (poor(a, x)) return null;
          return { calc: true, q: `${q} for ${y} years.\nHow much interest is paid altogether?`, a, x, why: `One year: ${t(i / 100)} × ${A} = ${t(yr)}. Then ${y} × ${t(yr)} = ${t(I)}, which is ${a}.` };
        },
        'total-amount-calc': (r) => {
          const { A, i, y, one: yr, I, q } = saveC(r), a = P(A + I);
          const x = mix(r, a, [['used-compound-interest', C(A * (1 + i / 100) ** y), `This pays interest on the interest. Simple interest is the same every year: ${P(yr)}.`], ['one-year-too-many', P(A + I + yr), `This has ${y + 1} years of interest. There are only ${y}.`], ['one-year-only', P(A + yr), `This is the amount after one year. There are ${y} years of interest.`]], [['interest-only', P(I), `This is the interest only. Add the £${A} that was saved.`], (A + yr) * y < 10000 ? ['multiplied-the-total', P((A + yr) * y), `This multiplies the £${A} by ${y} as well. Multiply only the interest by ${y}.`] : null]); if (poor(a, x)) return null;
          return { calc: true, q: `${q}.\nHow much is there altogether after ${y} years?`, a, x, why: `One year: ${t(i / 100)} × ${A} = ${t(yr)}. Then ${y} × ${t(yr)} = ${t(I)}, and £${A} + ${P(I)} = ${a}.` };
        },
        'find-the-rate-calc': (r) => {
          const { A, i, y, one: yr, I } = saveC(r), a = `${i}%`, m = I / (y + 1) / A * 100;
          const x = mix(r, a, [whole(m * 100) ? ['one-year-too-many', `${t(m)}%`, `This divides by ${y + 1}. The money is saved for ${y} years.`] : null, y > 2 ? ['halved-it', `${t((i * y) / 2)}%`, `This divides by 2. The money is saved for ${y} years, so divide by ${y}.`] : null], [['forgot-the-years', `${t(i * y)}%`, `This is the interest for all ${y} years. Divide by ${y} to find one year.`], yr < 100 ? ['used-the-pounds', `${t(yr)}%`, `${P(yr)} is the interest for one year. Write it as a percentage of £${A}.`] : null, ['decimal-point-slip', `${t(i / 10)}%`, `This is ten times too small. ${t(yr)} ÷ ${A} = ${t(i / 100)}, and ${t(i / 100)} is ${i}%.`]]); if (x.length < 2 || lone(a, x)) return null;
          return { calc: true, q: `£${A} earns ${P(I)} simple interest in ${y} years.\nWhat is the rate of interest per year?`, a, x, why: `${t(I)} ÷ ${y} = ${t(yr)} each year. Then ${t(yr)} ÷ ${A} = ${t(i / 100)}, which is ${i}%.` };
        },
        'find-the-years-calc': (r) => {
          const { A, i, y, one: yr, I, q } = saveC(r, 9); if (y < 3) return null;
          const x = spread(r, `${y} years`, [['forgot-the-rate', `${t(y * i)} years`, `This divides by 1% of £${A}. The interest each year is ${i}%, which is ${P(yr)}.`], ['one-year-too-many', `${y + 1} years`, `After ${y + 1} years the interest is ${P(I + yr)}.`], ['one-year-too-few', `${y - 1} years`, `After ${y - 1} years the interest is only ${P(I - yr)}.`], ['two-years-too-few', `${y - 2} ${y === 3 ? 'year' : 'years'}`, `After ${y - 2} ${y === 3 ? 'year' : 'years'} the interest is only ${P(I - 2 * yr)}.`]]); if (!whole(y * i) && x.some((o) => o[0] === 'forgot-the-rate')) return null;
          return { calc: true, q: `${q}.\nAfter how many years is the total interest ${P(I)}?`, a: `${y} years`, x, why: `One year: ${t(i / 100)} × ${A} = ${t(yr)}. Then ${t(I)} ÷ ${t(yr)} = ${y}.` };
        },
        'compare-two-accounts-calc': (r) => {
          const A = r.int(13, 90) * 50, [i, j] = r.shuffle([1.5, 2, 2.5, 3, 3.5, 4, 4.5]), y = r.int(2, 6), z = r.int(2, 6), I = (A * i * y) / 100, J = (A * j * z) / 100, d = Math.abs(I - J), e = Math.abs(A * (i - j)) / 100, w = I > J ? 'Account A' : 'Account B', o = I > J ? 'Account B' : 'Account A', h = i > j ? 'Account A' : 'Account B'; if (y === z || !d || Math.abs(d - e) < 0.01 || (h === w && r.chance(0.6)) || hasP(P(d)) !== hasP(P(e))) return null;
          return { calc: true, q: `£${A} is saved at simple interest.\nAccount A: ${i}% per year for ${y} years\nAccount B: ${j}% per year for ${z} years\nWhich pays more interest, and by how much?`, a: `${w}, by ${P(d)}`,
            x: [['forgot-the-years', `${h}, by ${P(e)}`, `This compares one year only. Multiply by ${y} years and by ${z} years.`], ['chose-the-other-account', `${o}, by ${P(d)}`, `Account A pays ${P(I)} and Account B pays ${P(J)}.`]], why: `Account A: ${t(i / 100)} × ${A} × ${y} = ${t(I)}. Account B: ${t(j / 100)} × ${A} × ${z} = ${t(J)}. The difference is ${P(d)}.` };
        },
      },
      spot: {
        'rate-as-tenths-calc': (r) => {
          const { A, i, y, one: yr, I, q } = saveC(r); if (I >= 1000) return null;
          return { calc: true, q: `${q}. Find the total interest after ${y} years.`, lines: [[`${i}% = ${t(i / 10)}`], `One year: ${t(i / 10)} × ${A} = ${t(yr * 10)}`, `${y} years: ${y} × ${P(yr * 10)} = ${P(I * 10)}`], got: P(I * 10), a: P(I),
            why: `${t(i / 10)} is ${t(i * 10)}%. Divide ${i} by 100, not by 10.`, fix: [`${i}% = ${t(i / 100)}`, `One year: ${t(i / 100)} × ${A} = ${t(yr)}`, `${y} years: ${y} × ${P(yr)} = ${P(I)}`] };
        },
        'interest-on-interest-calc': (r) => {
          const { A, i, one: yr, q } = saveC(r), S = A + yr, sec = (S * i) / 100; if (!messy(sec, 2)) return null;
          return { calc: true, q: `${q}. Find the total interest after 2 years.`, lines: [maybe(r, `${i}% = ${t(i / 100)}`), `Year 1: ${i}% of £${A} is ${P(yr)}`, [`Year 2: the interest is ${i}% of ${P(S)}, which is ${C(sec)}`], `Total interest: ${P(yr)} + ${C(sec)} = ${P(yr + r2(sec))}`], got: P(yr + r2(sec)), a: P(2 * yr),
            why: `Simple interest is paid on the original £${A} only, so it is the same every year.`, fix: [`Year 2: ${i}% of £${A} is ${P(yr)}`, `Total interest: ${P(yr)} + ${P(yr)} = ${P(2 * yr)}`] };
        },
        'forgot-the-years-calc': (r) => {
          const { A, i, y, one: yr, I, q } = saveC(r);
          return { calc: true, q: `${q}. Find the total amount after ${y} years.`, lines: [maybe(r, `${i}% = ${t(i / 100)}`), `${t(i / 100)} × ${A} = ${t(yr)}`, [`The interest for ${y} years is ${P(yr)}`], `£${A} + ${P(yr)} = ${P(A + yr)}`], got: P(A + yr), a: P(A + I),
            why: `${P(yr)} is the interest for one year. It is paid every year.`, fix: [`The interest for ${y} years is ${y} × ${P(yr)} = ${P(I)}`, `£${A} + ${P(I)} = ${P(A + I)}`] };
        },
        'multiplied-the-total-calc': (r) => {
          const { A, i, y, one: yr, I, q } = saveC(r), S = A + yr; if (S * y >= 10000) return null;
          return { calc: true, q: `${q}. Find the total amount after ${y} years.`, lines: [`${t(i / 100)} × ${A} = ${t(yr)}`, `After 1 year there is £${A} + ${P(yr)} = ${P(S)}`, [`After ${y} years there is ${y} × ${P(S)}`], `Answer: ${P(S * y)}`], got: P(S * y), a: P(A + I),
            why: `This multiplies the £${A} as well as the interest. Only the interest is paid again each year.`, fix: [`The interest for ${y} years is ${y} × ${P(yr)} = ${P(I)}`, `Answer: £${A} + ${P(I)} = ${P(A + I)}`] };
        },
        'rate-for-all-the-years-calc': (r) => {
          const { A, i, y, one: yr, I } = saveC(r);
          return { calc: true, q: `£${A} earns ${P(I)} simple interest in ${y} years. Find the rate of interest per year.`, lines: r.chance(0.5) ? [[`The interest for one year is ${P(I)}`], `${t(I)} ÷ ${A} = ${t(I / A)}`, `Rate: ${t(i * y)}%`] : [`${t(I)} ÷ ${A} = ${t(I / A)}`, [`The rate per year is ${t(I / A)} × 100 = ${t(i * y)}%`], `Answer: ${t(i * y)}%`], got: `${t(i * y)}%`, a: `${i}%`,
            why: `${P(I)} is the interest for all ${y} years. Divide by ${y} first.`, fix: [`The interest for one year is ${t(I)} ÷ ${y} = ${t(yr)}`, `${t(yr)} ÷ ${A} = ${t(i / 100)}`, `Rate: ${i}%`] };
        },
      },
    },
  });

  /* ---------- 7.19.07 Profit and loss ---------- */
  /** a cost price and a percentage profit (s = 1) or loss (s = −1) in whole pounds */
  const deal = (r, s) => { for (;;) { const c = r.pick([20, 25, 40, 50, 60, 80, 120, 150, 160, 200, 240, 250, 300, 400]), p = r.pick([5, 10, 15, 20, 25, 30, 40, 50, 60]), d = (c * p) / 100; if (whole(d) && d !== p && p !== c && p !== c + s * d) return { c, p, d, s: c + s * d, it: item(r, c) }; } };
  /** the same with awkward prices: v is the exact percentage profit or loss, which has to be rounded */
  const dealC = (r, s) => { for (;;) { const c = r.int(23, 240), d = Math.round((c * r.int(12, 90)) / 100) / 2, v = (100 * d) / c; if (c % 10 && d >= 2 && messy(v, 1)) return { c, d, s: c + s * d, v, it: item(r, c) }; } };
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
    calc: {
      quick: {
        'percentage-profit-or-loss-calc': (r) => {
          const g = r.sign(), D = dealC(r, g), w = g > 0 ? 'profit' : 'loss', a = one(D.v); if (dull(r, a)) return null;
          const x = mix(r, a, [['divided-by-the-selling-price', one((100 * D.d) / D.s), `This is ${t(D.d)} ÷ ${t(D.s)}. Divide by the cost price, £${D.c}.`], ...close(r, D.d / D.c)], [D.d < 95 ? ['used-the-pounds', one(D.d), `${P(D.d)} is the ${w} in pounds. Write it as a percentage of £${D.c}.`] : null, ['selling-as-a-percentage', one((100 * D.s) / D.c), `This is ${P(D.s)} as a percentage of £${D.c}. The ${w} is the difference from 100%.`], ['forgot-the-times-100', one(D.d / D.c), `${show(D.d / D.c)} is a decimal, not a percentage. Multiply it by 100.`]]); if (x.length < 2) return null;
          return { calc: true, q: `A shop buys a ${D.it} for £${D.c} and sells it for ${P(D.s)}.\nWhat is the percentage ${w}?${ONE}`, a, x, why: `The ${w} is ${P(D.d)}. Then ${t(D.d)} ÷ ${D.c} = ${show(D.d / D.c)}, which is ${a} to 1 decimal place.` };
        },
        'set-the-selling-price-calc': (r) => {
          const p = r.pick([12, 18, 23, 28, 35, 45, 62]), c = cash(r, 8, 170), it = item(r, c), v = c * (1 + p / 100); if (!messy(v, 2)) return null; const a = C(v);
          const x = spread(r, a, [['treated-percent-as-pounds', C(c + p), `This adds £${p}, not ${p}%. Multiply by ${M(p)}.`], ['found-the-profit-only', C((c * p) / 100), `This is the profit only. Multiply by ${M(p)} to add it on.`], ['took-it-off', C(c * (1 - p / 100)), `This takes ${p}% off, which makes a loss.`]]); if (poor(a, x)) return null;
          return { calc: true, q: `A ${it} costs a shop ${P(c)}. The shop wants to make ${an(p)} ${p}% profit.\nWhat should the selling price be?${PENNY}`, a, x, why: `100% + ${p}% = ${100 + p}%, so ${t(c)} × ${M(p)} = ${show(v)}, which is ${a} to the nearest penny.` };
        },
        'profit-on-many-calc': (r) => {
          const k = r.int(23, 64), e = r.int(30, 170) / 20, c = Math.round(k * e * r.int(45, 80)) / 100, T = k * e, v = T - c, a = P(v), wh = r.pick(['T-shirts', 'plants', 'toys', 'mugs']), each = r2(c / k); if (whole(e * 2) || whole(v) || whole((c / k) * 100)) return null;
          const x = (r.chance(0.6) ? mix : (R, z, N, Z) => spread(R, z, Z))(r, a, [['rounded-too-soon', C(k * (e - each)), `This rounds the cost of one to ${P(each)} first. Use the whole cost, ${P(c)}.`]], [['forgot-the-cost', P(T), `This is the money taken: ${k} × ${P(e)}. Take away the cost, ${P(c)}.`], ['added-the-cost', P(T + c), 'This adds the cost to the money taken. Take it away.'], ['profit-on-one', C(e - c / k), `This is the profit on one. There are ${k} of them.`], ['gave-the-cost', P(c), 'This is what the trader paid. Take it from the money taken.']]); if (poor(a, x)) return null;
          return { calc: true, q: `A trader buys ${k} ${wh} for ${P(c)} altogether. All of them are sold for ${P(e)} each.\nWhat is the profit?`, a, x, why: `${k} × ${t(e)} = ${t(T)}, and ${P(T)} − ${P(c)} = ${a}.` };
        },
        'some-sold-cheaper-calc': (r) => {
          const k = r.int(20, 40), n = r.int(Math.ceil(k * 0.6), k - 4), e = r.int(7, 17) / 2, f = r.pick([1, 1.5, 2]), T = n * e + (k - n) * f, c = Math.round((T * r.int(55, 85)) / 100), d = T - c, v = (100 * d) / c, q0 = n * e - c, wh = r.pick(['T-shirts', 'plants', 'toys', 'mugs']); if (q0 <= 0 || v > 90 || !messy(v, 1)) return null; const a = one(v); if (dull(r, a)) return null;
          const x = mix(r, a, [['divided-by-the-money-taken', one((100 * d) / T), `This divides by the money taken, ${P(T)}. Divide by the cost, £${c}.`], ['forgot-the-rest', one((100 * q0) / c), `This leaves out the other ${k - n} ${wh}, which were sold for ${P(f)} each.`], ...close(r, d / c)], [['one-price-for-all', one((100 * (k * e - c)) / c), `This sells all ${k} at ${P(e)}. Only ${n} were sold at that price.`], ['takings-as-a-percentage', one((100 * T) / c), `This is the money taken as a percentage of the cost. Subtract the cost first.`], ['used-the-pounds', one(d), `The profit is ${P(d)}. Write it as a percentage of £${c}.`]]); if (x.length < 2) return null;
          return { calc: true, q: `A trader buys ${k} ${wh} for £${c} altogether. ${n} are sold for ${P(e)} each and the rest for ${P(f)} each.\nWhat is the percentage profit?${ONE}`, a, x, why: `Money taken: ${n} × ${t(e)} + ${k - n} × ${t(f)} = ${t(T)}. The profit is ${P(d)}, and ${t(d)} ÷ ${c} = ${show(d / c)}, which is ${a}.` };
        },
        'greatest-percentage-profit-calc': (r) => {
          const m = r.int(18, 45), O = r.shuffle(['Lamp', 'Bag', 'Chair', 'Coat']).slice(0, 3).map((nm) => { const c = r.int(23, 145), s = Math.round(c * (1 + (m + r.int(-9, 9)) / 100)); return { nm, c, s, d: s - c, p: (100 * (s - c)) / c }; }), S = O.slice().sort((x, y) => y.p - x.p), md = Math.max(...O.map((o) => o.d)), ms = Math.max(...O.map((o) => o.s));
          if (S[0].p - S[1].p < 1.5 || S[1].p - S[2].p < 0.5 || O.filter((o) => o.d === md).length > 1 || S.some((o) => !messy(o.p, 1)) || (S[0].d === md && r.chance(0.7))) return null;
          const tag = (o) => (o.d === md ? ['chose-the-most-pounds', `It makes the most pounds, £${o.d}, but it also cost more.`] : o.s === ms ? ['chose-the-highest-price', 'It has the highest selling price, but not the biggest percentage profit.'] : ['did-not-compare', `Divide each profit by the cost price.`]);
          return { calc: true, q: `Which item makes the biggest **percentage** profit?\n${O.map((o) => `${o.nm}: bought for £${o.c}, sold for £${o.s}`).join('\n')}`, a: S[0].nm, x: [S[1], S[2]].map((o) => [tag(o)[0], o.nm, `This makes ${one(o.p)}. ${tag(o)[1]}`]), why: `${S[0].nm}: ${S[0].d} ÷ ${S[0].c} = ${show(S[0].d / S[0].c)}, which is ${one(S[0].p)}. The others make ${one(S[1].p)} and ${one(S[2].p)}.` };
        },
      },
      spot: {
        'divided-by-the-selling-price-calc': (r) => {
          const g = r.sign(), D = dealC(r, g), w = g > 0 ? 'profit' : 'loss', b = (100 * D.d) / D.s; if (!messy(b, 1) || one(b) === one(D.v)) return null;
          return { calc: true, q: `A shop buys a ${D.it} for £${D.c} and sells it for ${P(D.s)}. Find the percentage ${w}, to 1 decimal place.`, lines: [`The ${w} is ${P(D.d)}`, maybe(r, `Percentage ${w} = ${w} ÷ cost price × 100`), [`The cost price is ${P(D.s)}, so divide by ${t(D.s)}`], `${t(D.d)} ÷ ${t(D.s)} = ${show(D.d / D.s)}`, `Answer: ${one(b)}`], got: one(b), a: one(D.v),
            why: `${P(D.s)} is the selling price. The shop paid £${D.c}.`, fix: [`The cost price is £${D.c}, so divide by ${D.c}`, `${t(D.d)} ÷ ${D.c} = ${show(D.d / D.c)}`, `Answer: ${one(D.v)}`] };
        },
        'pounds-as-a-percentage-calc': (r) => {
          const g = r.sign(), D = dealC(r, g), w = g > 0 ? 'profit' : 'loss'; if (D.d >= 90 || (D.c > 90 && D.c < 110)) return null;
          return { calc: true, q: `A shop buys a ${D.it} for £${D.c} and sells it for ${P(D.s)}. Find the percentage ${w}, to 1 decimal place.`, lines: [`The ${w} is ${P(D.d)}`, [`A ${w} of ${P(D.d)} is the same as ${one(D.d)}`], `Answer: ${one(D.d)}`], got: one(D.d), a: one(D.v),
            why: `This would be true only if the cost price were £100. It was £${D.c}.`, fix: [`${t(D.d)} ÷ ${D.c} = ${show(D.d / D.c)}`, `Answer: ${one(D.v)}`] };
        },
        'one-price-for-all-calc': (r) => {
          const k = r.int(20, 40), n = r.int(Math.ceil(k * 0.6), k - 4), e = r.int(7, 17) / 2, f = r.pick([1, 1.5, 2]), T = n * e + (k - n) * f, c = Math.round((T * r.int(55, 85)) / 100), wh = r.pick(['T-shirts', 'plants', 'toys', 'mugs']);
          return { calc: true, q: `A trader buys ${k} ${wh} for £${c} altogether. ${n} are sold for ${P(e)} each and the rest for ${P(f)} each. Find the profit.`, lines: [[`The trader sells ${k} ${wh} for ${P(e)} each`], `${k} × ${P(e)} = ${P(k * e)}`, `Profit: ${P(k * e)} − £${c} = ${P(k * e - c)}`], got: P(k * e - c), a: P(T - c),
            why: `Only ${n} were sold for ${P(e)}. The other ${k - n} were sold for ${P(f)} each.`, fix: [`${n} × ${P(e)} = ${P(n * e)} and ${k - n} × ${P(f)} = ${P((k - n) * f)}`, `Money taken: ${P(n * e)} + ${P((k - n) * f)} = ${P(T)}`, `Profit: ${P(T)} − £${c} = ${P(T - c)}`] };
        },
        'gave-the-profit-calc': (r) => {
          const p = r.pick([12, 18, 23, 28, 35, 45, 62]), c = cash(r, 8, 170), it = item(r, c), v = c * (1 + p / 100), b = (c * p) / 100; if (!messy(v, 2) || !messy(b, 2)) return null;
          return { calc: true, q: `A ${it} costs a shop ${P(c)}. The shop wants ${an(p)} ${p}% profit. Find the selling price, to the nearest penny.`, lines: [maybe(r, `${p}% = ${t(p / 100)}`), `${t(c)} × ${t(p / 100)} = ${show(b)}`, [`${C(b)} is the selling price`], `Answer: ${C(b)}`], got: C(b), a: C(v),
            why: `${C(b)} is only the profit. The selling price is ${100 + p}% of the cost price.`, fix: [`100% + ${p}% = ${100 + p}%, so the multiplier is ${M(p)}`, `${t(c)} × ${M(p)} = ${show(v)}`, `Answer: ${C(v)}`] };
        },
        'rounded-too-soon-calc': (r) => {
          const g = r.sign(), D = dealC(r, g), w = g > 0 ? 'profit' : 'loss', d = D.d / D.c, m = F.round(d, 2); if (one(m * 100) === one(D.v)) return null;
          return { calc: true, q: `A shop buys a ${D.it} for £${D.c} and sells it for ${P(D.s)}. Find the percentage ${w}, to 1 decimal place.`, lines: [`The ${w} is ${P(D.d)}`, maybe(r, `Cost price: £${D.c}`), [`${t(D.d)} ÷ ${D.c} = ${t(m)}`], `Answer: ${one(m * 100)}`], got: one(m * 100), a: one(D.v),
            why: `The display shows ${show(d)}, so this was rounded too soon. Round only at the end.`, fix: [`${t(D.d)} ÷ ${D.c} = ${show(d)}`, `${show(d)} × 100 = ${show(D.v)}`, `Answer: ${one(D.v)}`] };
        },
      },
    },
  });

  /* ---------- 7.19.08 Discounts and sale prices ---------- */
  play('7.19.08', {
    quick: {
      'sale-price': (r) => {
        const p = r.pick([5, 10, 15, 20, 25, 30, 40]), A = price(r, 20, 400, 20), d = (A * p) / 100, it = item(r, A), a = P(A - d); if (d === p) return null;
        const x = spread(r, a, [['found-the-discount', P(d), `This is the discount. Take it away from £${A}.`], A > p ? ['treated-percent-as-pounds', P(A - p), `This takes off £${p}. Find ${p}% of £${A} and take that off.`] : null, ['added-it-on', P(A + d), 'This adds the discount. A sale price is lower.'], A > 100 && d !== 100 - p ? ['gave-the-percentage-left', P(100 - p), `This is 100 − ${p}. The sale price is ${100 - p}% of £${A}, not £${100 - p}.`] : null]); if (odd(a, x) || mid(a, x)) return null;
        return { q: `A ${it} costs £${A}. There is ${p}% off in a sale.\nWhat is the sale price?`, a, x,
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
          x: spread(r, `${p}%`, [d < 100 ? ['used-the-pounds', `${d}%`, `£${d} is taken off. Write it as a percentage of £${O}.`] : null, ['found-what-is-left', `${100 - p}%`, `£${S} is ${100 - p}% of £${O}. The question asks what is taken off.`], useBad ? ['divided-by-the-sale-price', pc(bad), `This divides by £${S}. Divide by the original price, £${O}.`] : null, ['decimal-point-slip', pc(p / 10), `This is ten times too small. ${d} ÷ ${O} = ${t(p / 100)}, and ${t(p / 100)} is ${p}%.`]]),
          why: `£${O} − £${S} = £${d}, and {${d}|${O}} = {${p}|100} = ${p}%.` };
      },
      'further-discount': (r) => {
        const x = r.pick([10, 20, 25, 30, 50]), y = r.pick([10, 20, 50]), A = r.int(1, 10) * 40, u = (A * (100 - x)) / 100, v = (u * (100 - y)) / 100; if (!pence(v)) return null; const it = item(r, A), xs = spread(r, P(v), [['gave-the-discount', P(A - v), `This is how much is taken off altogether. Take it away from £${A}.`], x + y < 100 ? ['added-the-discounts', P((A * (100 - x - y)) / 100), `This takes ${x + y}% off £${A}. The second discount is ${y}% of the sale price, ${P(u)}.`] : null, ['stopped-too-soon', P(u), `This is the price after the first discount. Take ${y}% off this.`], ['missed-the-first-discount', P((A * (100 - y)) / 100), `This takes only ${y}% off £${A}. Take ${x}% off first.`]]); if (odd(P(v), xs) || mid(P(v), xs)) return null;
        return { q: `${An(A)} £${A} ${it} has ${x}% off. Then there is a further ${y}% off the sale price.\nWhat is the final price?`, a: P(v), x: xs,
          why: `After ${x}% off: ${P(u)}. Then ${y}% of ${P(u)} is ${P(u - v)}, which leaves ${P(v)}.` };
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
    calc: {
      quick: {
        'with-a-calculator': (r) => {
          const p = r.pick([12, 13, 17, 18, 22, 28, 32, 35, 45]), A = r.int(41, 390), it = item(r, A), v = (A * (100 - p)) / 100; if (A % 5 === 0) return null;
          return { calc: true, q: `A ${it} costs £${A}. There is ${p}% off in a sale.\nWhat is the sale price?`, a: P(v),
            x: spread(r, P(v), [['found-the-discount', P((A * p) / 100), `This is the discount, ${t(p / 100)} × ${A}. Multiply by ${M(-p)} instead.`], A >= 2 * p ? ['treated-percent-as-pounds', P(A - p), `This takes off £${p}, not ${p}%. Multiply by ${M(-p)}.`] : null, ['added-it-on', P((A * (100 + p)) / 100), `This multiplies by ${M(p)}, so the price goes up.`]]),
            why: `100% − ${p}% = ${100 - p}%, so ${A} × ${M(-p)} = ${t(v)}, which is ${P(v)}.` };
        },
        'sale-price-to-the-nearest-penny-calc': (r) => {
          const p = r.pick([12, 15, 18, 22, 35, 45, 7.5, 12.5, 17.5]), A = r.int(18, 190) + r.pick([0.99, 0.49, 0.95]), it = item(r, A), v = A * (1 - p / 100); if (!messy(v, 2)) return null; const a = C(v);
          const x = spread(r, a, [['found-the-discount', C((A * p) / 100), `This is the discount, ${t(p / 100)} × ${t(A)}. Multiply by ${M(-p)} instead.`], A > p + 5 ? ['treated-percent-as-pounds', C(A - p), `This takes off ${P(p)}, not ${p}%. Multiply by ${M(-p)}.`] : null, ['added-it-on', C(A * (1 + p / 100)), `This multiplies by ${M(p)}, so the price goes up.`], p < 10 ? ['decimal-point-slip', C(A * (1 - p / 10)), `This multiplies by ${M(-p * 10)}, which is ${t(p * 10)}% off. ${p}% is ${t(p / 100)}.`] : null]); if (poor(a, x)) return null;
          return { calc: true, q: `A ${it} costs ${P(A)}. There is ${p}% off in a sale.\nWhat is the sale price?${PENNY}`, a, x, why: `100% − ${p}% = ${t(100 - p)}%, so ${t(A)} × ${M(-p)} = ${show(v)}, which is ${a} to the nearest penny.` };
        },
        'further-discount-calc': (r) => {
          const x1 = r.pick([12, 15, 18, 25, 30, 35]), y = r.pick([5, 10, 12, 15, 20]), A = r.int(41, 480), u = (A * (100 - x1)) / 100, v = (u * (100 - y)) / 100, it = item(r, A); if (A % 10 === 0 || !messy(v, 2)) return null; const a = C(v);
          const x = spread(r, a, [['added-the-discounts', C((A * (100 - x1 - y)) / 100), `This takes ${x1 + y}% off £${A}. The second discount is ${y}% of the sale price, ${P(u)}.`], ['gave-the-discount', C(A - v), `This is how much is taken off altogether. Take it from £${A}.`], ['stopped-too-soon', C(u), `This is the price after the first discount. Now multiply by ${M(-y)}.`], ['missed-the-first-discount', C((A * (100 - y)) / 100), `This takes only ${y}% off £${A}. Take ${x1}% off first.`]]); if (poor(a, x)) return null;
          return { calc: true, q: `${An(A)} £${A} ${it} has ${x1}% off. Then there is a further ${y}% off the sale price.\nWhat is the final price, to the nearest penny?`, a, x, why: `${A} × ${M(-x1)} = ${t(u)}, and ${t(u)} × ${M(-y)} = ${show(v)}. This is ${a} to the nearest penny.` };
        },
        'percentage-off-calc': (r) => {
          const D = dealC(r, -1), a = one(D.v); if (dull(r, a)) return null;
          const x = mix(r, a, [['divided-by-the-sale-price', one((100 * D.d) / D.s), `This is ${t(D.d)} ÷ ${t(D.s)}. Divide by the original price, £${D.c}.`], ...close(r, D.d / D.c)], [['found-what-is-left', one(100 - D.v), `This is ${P(D.s)} as a percentage of £${D.c}. The question asks what is taken off.`], D.d < 95 ? ['used-the-pounds', one(D.d), `${P(D.d)} is taken off. Write it as a percentage of £${D.c}.`] : null, ['forgot-the-times-100', one(D.d / D.c), `${show(D.d / D.c)} is a decimal, not a percentage. Multiply it by 100.`]]); if (x.length < 2) return null;
          return { calc: true, q: `The price of a ${D.it} is cut from £${D.c} to ${P(D.s)}.\nWhat percentage is taken off?${ONE}`, a, x, why: `£${D.c} − ${P(D.s)} = ${P(D.d)}. Then ${t(D.d)} ÷ ${D.c} = ${show(D.d / D.c)}, which is ${a} to 1 decimal place.` };
        },
        'cheaper-shop-calc': (r) => {
          const p = r.pick([15, 18, 22, 24, 26, 32, 35]), A = r.int(125, 580), dA = (A * p) / 100, f = Math.round(dA) + r.sign() * r.int(3, 25), it = item(r, A), d = Math.abs(dA - f), w = dA > f ? 'Shop A' : 'Shop B', o = dA > f ? 'Shop B' : 'Shop A', e = Math.abs(f - p), h = p > f ? 'Shop A' : 'Shop B'; if (A % 10 === 0 || f < 10 || e < 2 || d < 1 || d === e) return null;
          return { calc: true, q: `The same £${A} ${it} is in two sales.\nShop A: ${p}% off\nShop B: £${f} off\nWhich shop is cheaper, and by how much?`, a: `${w}, by ${P(d)}`,
            x: [['treated-percent-as-pounds', `${h}, by ${P(e)}`, `${p}% off is not £${p} off. Find ${p}% of £${A}.`], ['chose-the-dearer-shop', `${o}, by ${P(d)}`, `Shop A takes off ${P(dA)}. Shop B takes off £${f}.`]], why: `Shop A: ${A} × ${M(-p)} = ${t(A - dA)}, which is ${P(A - dA)}. Shop B: £${A} − £${f} = £${A - f}.` };
        },
        'choose-the-multiplier': true,
      },
      spot: {
        'wrong-multiplier-calc': (r) => {
          const p = r.pick([12, 15, 18, 22, 28, 32, 35, 45]), A = r.int(41, 390), it = item(r, A), b = (A * p) / 100; if (A % 10 === 0) return null;
          return { calc: true, q: `A ${it} costs £${A}. There is ${p}% off in a sale. Find the sale price.`, lines: [maybe(r, `The price before the sale is £${A}`), [`${p}% of the price is left to pay`], `${A} × ${t(p / 100)} = ${t(b)}`, `Sale price: ${P(b)}`], got: P(b), a: P(A - b),
            why: `${p}% is taken off, so ${100 - p}% is left to pay.`, fix: [`${100 - p}% of the price is left to pay`, `${A} × ${M(-p)} = ${t(A - b)}`, `Sale price: ${P(A - b)}`] };
        },
        'added-the-discounts-calc': (r) => {
          const x = r.pick([12, 15, 18, 25, 30, 35]), y = r.pick([5, 10, 12, 15, 20]), A = r.int(41, 480), u = (A * (100 - x)) / 100, v = (u * (100 - y)) / 100, b = (A * (100 - x - y)) / 100, it = item(r, A); if (A % 10 === 0 || !messy(v, 2)) return null;
          return { calc: true, q: `${An(A)} £${A} ${it} has ${x}% off. Then there is a further ${y}% off the sale price. Find the final price, to the nearest penny.`, lines: [[`The total discount is ${x + y}% of £${A}`], `${A} × ${M(-x - y)} = ${t(b)}`, `Final price: ${P(b)}`], got: P(b), a: C(v),
            why: `The second discount is ${y}% of the sale price, not ${y}% of £${A}.`, fix: [`After ${x}% off: ${A} × ${M(-x)} = ${t(u)}`, `After ${y}% off: ${t(u)} × ${M(-y)} = ${show(v)}`, `Final price: ${C(v)}`] };
        },
        'display-read-as-pence-calc': (r) => {
          const p = r.pick([15, 35, 45, 55, 65]), A = r.int(21, 190) * 2, v = (A * (100 - p)) / 100, it = item(r, A); if (A % 10 === 0 || whole(v)) return null;
          return { calc: true, q: `A ${it} costs £${A}. There is ${p}% off in a sale. Find the sale price.`, lines: [maybe(r, `100% − ${p}% = ${100 - p}%`), `${A} × ${M(-p)} = ${t(v)}`, [`${t(v)} on the display means ${slipP(v)}`], `Sale price: ${slipP(v)}`], got: slipP(v), a: P(v),
            why: `The ${Math.round((v % 1) * 10)} after the point means ${Math.round((v % 1) * 10)} tenths of a pound, which is ${Math.round((v % 1) * 100)}p.`, fix: [`${t(v)} on the display means ${P(v)}`, `Sale price: ${P(v)}`] };
        },
        'divided-by-the-sale-price-calc': (r) => {
          const D = dealC(r, -1), b = (100 * D.d) / D.s; if (!messy(b, 1) || one(b) === one(D.v)) return null;
          return { calc: true, q: `The price of a ${D.it} is cut from £${D.c} to ${P(D.s)}. Find the percentage taken off, to 1 decimal place.`, lines: [`£${D.c} − ${P(D.s)} = ${P(D.d)}`, maybe(r, `The discount is ${P(D.d)}`), [`The original price is ${P(D.s)}, so divide by ${t(D.s)}`], `${t(D.d)} ÷ ${t(D.s)} = ${show(D.d / D.s)}`, `Answer: ${one(b)}`], got: one(b), a: one(D.v),
            why: `${P(D.s)} is the sale price. The original price is £${D.c}.`, fix: [`The original price is £${D.c}, so divide by ${D.c}`, `${t(D.d)} ÷ ${D.c} = ${show(D.d / D.c)}`, `Answer: ${one(D.v)}`] };
        },
        'decimal-point-slip-calc': (r) => {
          const p = r.pick([2.5, 3.5, 4.5, 6.5, 7.5, 8.5, 5, 6, 8]), A = cash(r, 21, 190), it = item(r, A), v = A * (1 - p / 100), b = A * (1 - p / 10); if (!messy(v, 2) || !messy(b, 2)) return null;
          return { calc: true, q: `A ${it} costs ${P(A)}. There is ${p}% off in a sale. Find the sale price, to the nearest penny.`, lines: [[`${p}% = ${t(p / 10)}`], `1 − ${t(p / 10)} = ${M(-p * 10)}`, `${t(A)} × ${M(-p * 10)} = ${show(b)}`, `Sale price: ${C(b)}`], got: C(b), a: C(v),
            why: `${t(p / 10)} is ${t(p * 10)}%. Divide ${p} by 100, not by 10.`, fix: [`${p}% = ${t(p / 100)}`, `1 − ${t(p / 100)} = ${M(-p)}`, `${t(A)} × ${M(-p)} = ${show(v)}`, `Sale price: ${C(v)}`] };
        },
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
        return { q: `After ${p}% off, a ${it} costs £${S}. Find the original price.`, lines: [maybe(r, 'The original price was more than this'), [`The amount taken off was £${p}`], `£${S} + £${p} = £${S + p}`, `Original price: £${S + p}`], got: `£${S + p}`, a: `£${O}`,
          why: `${p}% off is not £${p} off. £${S} is ${100 - p}% of the original price.`, fix: [k === 1 ? `50% is left, so the other 50% is £${S} too` : `${100 - p}% is £${S}, so ${p}% is £${S} ÷ ${k} = £${S / k}`, `The amount taken off was £${S / k}`, `Original price: £${O}`] };
      },
      'used-the-percentage-off': (r) => {
        const p = r.pick([20, 25, 40]), O = price(r, 40, 400, 20), S = (O * (100 - p)) / 100, it = item(r, O), h = p === 40 ? 20 : p, k = (100 - p) / h, bad = (S * 100) / p, m = p / h; if (!pence(bad)) return null;
        return { q: `After ${p}% off, a ${it} costs £${S}. Find the original price.`, lines: [[`£${S} is ${p}% of the original price`], m > 1 ? `20% is £${S} ÷ 2 = £${S / 2}` : null, `100% is ${100 / h} × £${S / m} = ${P(bad)}`], got: P(bad), a: P(O),
          why: `${p}% was taken off, so £${S} is what is left.`, fix: [`£${S} is ${100 - p}% of the original price`, `${h}% is £${S} ÷ ${k} = £${S / k}`, `100% is ${100 / h} × £${S / k} = £${O}`] };
      },
    },
    calc: {
      quick: {
        'with-a-calculator': (r) => {
          const s = r.pick([-1, -1, 1]), p = r.pick([12, 16, 24, 28, 32, 36]), O = r.pick([1, 2, 3]) / 4 + r.int(50, 400), S = (O * (100 + s * p)) / 100, it = item(r, O);
          return { calc: true, q: `After ${s < 0 ? `${p}% off` : `${an(p)} ${p}% increase`}, a ${it} costs ${P(S)}.\nWhat was the original price?`, a: P(O),
            x: spread(r, P(O), [['percentage-of-the-new-price', P(Math.round(S * (100 - s * p)) / 100), `This multiplies by ${M(-s * p)}. The ${p}% was of the original price, not of ${P(S)}.`], ['treated-percent-as-pounds', P(S - s * p), `This ${s < 0 ? 'adds' : 'takes off'} £${p}, not ${p}%.`], ['multiplied-not-divided', P(Math.round(S * (100 + s * p)) / 100), `This multiplies by ${M(s * p)}. Divide by it to go back.`], ['divided-by-the-percentage', P(Math.round((S * 10000) / p) / 100), `This divides by ${t(p / 100)}. ${P(S)} is ${100 + s * p}% of the original price, so divide by ${M(s * p)}.`]]),
            why: `${P(S)} is ${100 + s * p}% of the original price, and ${t(S)} ÷ ${M(s * p)} = ${t(O)}, which is ${P(O)}.` };
        },
        'original-to-the-nearest-penny-calc': (r) => {
          const s = r.pick([-1, -1, 1]), p = r.pick([12, 15, 18, 35, 45, 7.5, 12.5, 17.5]), S = cash(r, 24, 190), m = 1 + (s * p) / 100, v = S / m, it = item(r, S); if (!messy(v, 2)) return null; const a = C(v);
          const x = mix(r, a, [['percentage-of-the-new-price', C(S * (1 - (s * p) / 100)), `This multiplies by ${M(-s * p)}. The ${p}% was of the original price, not of ${P(S)}.`], S - s * p > 5 ? ['treated-percent-as-pounds', C(S - s * p), `This ${s < 0 ? 'adds' : 'takes off'} ${P(p)}, not ${p}%. Divide by ${M(s * p)}.`] : null], [['multiplied-not-divided', C(S * m), `This multiplies by ${M(s * p)}. Divide by it to go back.`], ['divided-by-the-percentage', C((S * 100) / p), `This divides by ${t(p / 100)}. ${P(S)} is ${t(100 + s * p)}% of the original price, so divide by ${M(s * p)}.`]]); if (poor(a, x)) return null;
          return { calc: true, q: `After ${s < 0 ? `${p}% off` : `${an(p)} ${p}% increase`}, a ${it} costs ${P(S)}.\nWhat was the original price?${PENNY}`, a, x, why: `${P(S)} is ${t(100 + s * p)}% of the original price, and ${t(S)} ÷ ${M(s * p)} = ${show(v)}, which is ${a} to the nearest penny.` };
        },
        'before-vat-calc': (r) => {
          const p = r.pick([5, 20]), B = r.int(900, 5800) / 20, V = B * (1 + p / 100), what = p === 5 ? 'An energy bill' : `A ${item(r, V)}`, a = P(B), m = M(p); if (whole(B * 2) || !whole(V * 100)) return null;
          const x = mix(r, a, [['percentage-of-the-new-price', C(V * (1 - p / 100)), `This takes ${p}% off ${P(V)}. But the ${p}% was of the price before VAT. Divide by ${m}.`], ['treated-percent-as-pounds', P(V - p), `This takes off £${p}, not the VAT. Divide by ${m}.`]], [['multiplied-not-divided', C(V * (1 + p / 100)), `This multiplies by ${m}, which adds VAT again. Divide by ${m} to go back.`], ['gave-the-vat-only', C(V - B), `This is the VAT. Take it from ${P(V)}.`], p === 5 ? ['decimal-point-slip', C(V / 1.5), 'This divides by 1.5, which is 150%. 105% is 1.05.'] : ['divided-by-the-wrong-number', C(V / 0.8), 'This divides by 0.8, which is 80%. With VAT the price is 120%, so divide by 1.2.']]); if (poor(a, x)) return null;
          return { calc: true, q: `${what} costs ${P(V)} **including** VAT at ${p}%.\nWhat was the price before VAT was added?`, a, x, why: `${P(V)} is ${100 + p}% of the price before VAT, so ${t(V)} ÷ ${m} = ${t(B)}, which is ${a}.` };
        },
        'how-much-was-saved-calc': (r) => {
          const p = r.pick([12, 15, 18, 22, 35, 45]), O = r.int(41, 390), S = (O * (100 - p)) / 100, d = O - S, a = P(d), it = item(r, O); if (O % 10 === 0) return null;
          const x = spread(r, a, [['percentage-of-the-sale-price', C((S * p) / 100), `This is ${p}% of ${P(S)}. But the ${p}% was of the original price, £${O}.`], ['gave-the-original', P(O), `This is the original price. The question asks how much is saved.`], ['treated-percent-as-pounds', P(p), `${p}% off is not £${p} off. Find the original price first.`], ['gave-the-sale-price-again', C(S * (1 - p / 100)), `This takes ${p}% off again. The original price was more than ${P(S)}.`]]); if (poor(a, x)) return null;
          return { calc: true, q: `After ${p}% off, a ${it} costs ${P(S)}.\nHow much money is saved compared with the original price?`, a, x, why: `The original price was ${t(S)} ÷ ${M(-p)} = ${O}. Then £${O} − ${P(S)} = ${a}.` };
        },
        'before-the-change-calc': (r) => {
          const s = r.sign(), [p, st] = r.pick([[5, 400], [15, 400], [35, 400], [8, 625], [12, 625], [16, 625], [24, 625], [4, 625], [30, 100], [40, 25]]), O = st * r.int(Math.ceil(400 / st), Math.floor(3800 / st)), N = (O * (100 + s * p)) / 100, near = (N * (100 - s * p)) / 100, tw = (N * (100 + s * p)) / 100, y = r.pick(['the number of people in a village', 'the number of trees in a wood', 'the number of members of a club', 'the number of books in a library']);
          const x = mix(r, String(O), [['percentage-of-the-new-amount', String(near), `This multiplies by ${M(-s * p)}. The ${p}% was of the number before, not of ${N}.`], ['treated-percent-as-a-number', String(N - s * p), `This ${s < 0 ? 'adds' : 'takes away'} ${p}, not ${p}%. Divide by ${M(s * p)}.`]], [['multiplied-not-divided', String(tw), `This multiplies by ${M(s * p)}. Divide by it to go back.`], whole((N * 100) / p) ? ['divided-by-the-percentage', String((N * 100) / p), `This divides by ${t(p / 100)}. ${N} is ${100 + s * p}% of the number before.`] : null]); if (x.length < 2 || [near, tw].some((v) => !whole(v)) || x.some((o) => num(o[1]) >= 10000)) return null;
          return { calc: true, q: `After ${s < 0 ? `${an(p)} ${p}% decrease` : `${an(p)} ${p}% increase`}, ${y} is ${N}.\nWhat was the number before?`, a: String(O), x, why: `${N} is ${100 + s * p}% of the number before, and ${N} ÷ ${M(s * p)} = ${O}.` };
        },
        'which-calculation': true,
      },
      spot: {
        'added-it-back-on-calc': (r) => {
          const p = r.pick([12, 15, 18, 22, 35, 45]), O = r.int(41, 390), S = (O * (100 - p)) / 100, b = S * (1 + p / 100), it = item(r, O); if (O % 10 === 0 || !messy(b, 2)) return null;
          return { calc: true, q: `After ${p}% off, a ${it} costs ${P(S)}. Find the original price.`, lines: [maybe(r, 'The original price was more than this'), [`The original price is ${100 + p}% of ${P(S)}`], `${t(S)} × ${M(p)} = ${show(b)}`, `Answer: ${C(b)}`], got: C(b), a: P(O),
            why: `The ${p}% was of the original price, not of ${P(S)}.`, fix: [`${P(S)} is ${100 - p}% of the original price`, `${t(S)} ÷ ${M(-p)} = ${O}`, `Answer: ${P(O)}`] };
        },
        'divided-by-the-percentage-calc': (r) => {
          const p = r.pick([12, 15, 18, 22, 35, 45]), O = r.int(41, 390), S = (O * (100 - p)) / 100, b = (S * 100) / p, it = item(r, O); if (O % 10 === 0 || !messy(b, 2)) return null;
          return { calc: true, q: `After ${p}% off, a ${it} costs ${P(S)}. Find the original price.`, lines: [[`${P(S)} is ${p}% of the original price`], `${t(S)} ÷ ${t(p / 100)} = ${show(b)}`, `Answer: ${C(b)}`], got: C(b), a: P(O),
            why: `${p}% was taken off, so ${P(S)} is what is left.`, fix: [`${P(S)} is ${100 - p}% of the original price`, `${t(S)} ÷ ${M(-p)} = ${O}`, `Answer: ${P(O)}`] };
        },
        'took-the-vat-off-calc': (r) => {
          const p = r.pick([5, 20]), B = r.int(900, 5800) / 20, V = B * (1 + p / 100), b = V * (1 - p / 100), what = p === 5 ? 'An energy bill' : `A ${item(r, V)}`; if (whole(B * 2) || !whole(V * 100) || !messy(b, 2)) return null;
          return { calc: true, q: `${what} costs ${P(V)} including VAT at ${p}%. Find the price before VAT, to the nearest penny.`, lines: [`100% − ${p}% = ${100 - p}%`, [`The price before VAT is ${100 - p}% of ${P(V)}`], `${t(V)} × ${M(-p)} = ${show(b)}`, `Answer: ${C(b)}`], got: C(b), a: P(B),
            why: `The ${p}% is of the price before VAT. So ${P(V)} is ${100 + p}% of that price.`, fix: [`${P(V)} is ${100 + p}% of the price before VAT`, `${t(V)} ÷ ${M(p)} = ${t(B)}`, `Answer: ${P(B)}`] };
        },
        'decimal-point-slip-calc': (r) => {
          const p = r.pick([2, 3, 4, 6, 7, 8]), O = r.int(41, 390), S = (O * (100 + p)) / 100, b = S / (1 + p / 10), it = item(r, O); if (O % 10 === 0 || !messy(b, 2)) return null;
          return { calc: true, q: `After ${an(p)} ${p}% increase, a ${it} costs ${P(S)}. Find the price before the increase.`, lines: [maybe(r, `100% + ${p}% = ${100 + p}%`), [`${100 + p}% = ${M(p * 10)}`], `${t(S)} ÷ ${M(p * 10)} = ${show(b)}`, `Answer: ${C(b)}`], got: C(b), a: P(O),
            why: `${M(p * 10)} is ${100 + p * 10}%. Divide ${100 + p} by 100.`, fix: [`${100 + p}% = ${M(p)}`, `${t(S)} ÷ ${M(p)} = ${O}`, `Answer: ${P(O)}`] };
        },
        'rounded-too-soon-calc': (r) => {
          const p = r.pick([12, 15, 18, 22, 35, 45]), O = r.int(41, 390), S = (O * (100 - p)) / 100, h = O / 100, m = F.round(h, 1), it = item(r, O); if (O % 10 === 0) return null;
          return { calc: true, q: `After ${p}% off, a ${it} costs ${P(S)}. Find the original price.`, lines: [`${100 - p}% of the original price is ${P(S)}`, maybe(r, 'Find 1%, then multiply by 100'), [`1% is ${t(S)} ÷ ${100 - p} = ${t(m)}`], `100% is 100 × ${t(m)} = ${t(m * 100)}`, `Answer: ${P(m * 100)}`], got: P(m * 100), a: P(O),
            why: `The display shows ${t(h)}, so this was rounded too soon. Keep all the digits.`, fix: [`1% is ${t(S)} ÷ ${100 - p} = ${t(h)}`, `100% is 100 × ${t(h)} = ${O}`, `Answer: ${P(O)}`] };
        },
      },
    },
  });
})();
