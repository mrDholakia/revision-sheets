/* Quick test and Spot the mistake · Year 7 · Unit 7.14 Ratio and Proportion
   Calculators: 7.14.02, 7.14.05 and 7.14.06 have the calculator switch. Off: friendly numbers, done on paper. On (calc): awkward numbers and rounding. */
(function () {
  const { play, maybe, fmt: F } = RS;
  const n = F.n, gcd = F.gcd, lcm = F.lcm;
  const big = (v) => n(v, { sep: v >= 10000 });

  /* ---------- helpers ---------- */
  const rat = (...xs) => xs.map(big).join(' : ');
  const hcf = (...xs) => xs.reduce((a, b) => gcd(a, b));
  const low = (...xs) => { const g = hcf(...xs); return rat(...xs.map((x) => x / g)); };
  /** coprime pair p : q with p ≠ q, each in [lo, hi] */
  const cop = (r, lo, hi) => { let p, q; do { p = r.int(lo, hi); q = r.int(lo, hi); } while (p === q || gcd(p, q) !== 1); return [p, q]; };
  const two = (r) => { const a = r.name(); let b; do { b = r.name(); } while (b === a); return [a, b]; };
  const pts = (k) => k + (k === 1 ? ' part' : ' parts');
  const areW = (k) => (k === 1 ? ' is worth ' : ' are worth ');
  const M = (v) => (Number.isInteger(v) ? '£' + v : F.money(v));
  /** pence → "45p" or "£1.05" */
  const pm = (p) => (p < 100 ? n(p) + 'p' : F.money(p / 100));
  const isInt = Number.isInteger;

  /* ---------- helpers for the calculator-on games ---------- */
  const TWO = '\nGive n to 2 decimal places.', PENNY = '\nGive your answer to the nearest penny.';
  const rd = (v, d) => Math.round(v * 10 ** d + 1e-7) / 10 ** d, fx = (v, d) => rd(v, d).toFixed(d);
  /** 1 : 6.43 */
  const oneTo = (v) => `1 : ${fx(v, 2)}`, d1p = (v) => `${fx(v, 1)}p`, gbp = (v) => F.money(rd(v, 2));
  /** what the calculator shows: all of a short decimal, otherwise three decimal places (more for tiny numbers) and … */
  const show = (v) => { if (Math.abs(v * 1e5 - Math.round(v * 1e5)) < 1e-6) return n(rd(v, 5)); const d = v < 0.01 ? 5 : v < 0.1 ? 4 : 3; return (Math.floor(v * 10 ** d + 1e-9) / 10 ** d).toFixed(d) + '…'; };
  /** true when a value needs rounding to d decimal places and is not close to half way */
  const messy = (v, d) => { const k = v * 10 ** d, f = k - Math.floor(k); return f > 0.03 && f < 0.97 && Math.abs(f - 0.5) > 0.03; };
  /** a value rounded wrongly at the end: 6.857… cut off to 6.85, or 6.428… rounded up to 6.43 when it is 6.42… */
  const wrongly = (v, d, f) => { const cut = Math.floor(v * 10 ** d) / 10 ** d, up = rd(v, d) > v; return ['rounded-wrongly', up ? cut : cut + 1 / 10 ** d, up ? `This cuts off the digits at the end. ${show(v)} is nearer to ${f(v)}.` : `This rounds up, but ${show(v)} is nearer to ${f(v)}.`]; };
  /** two wrong answers from a list of [tag, value, feedback]. First choose if the right answer is the smallest, the middle or the biggest.
      Never two far-off values (more than lim times too big or too small), two equal ones, two from the same mistake, or two with the right answer half way between.
      Never a wrongly rounded answer with one that is exactly 1 more: the right answer would share a part with both. f writes a value to d decimal places. */
  const choose = (r, v, d, f, list, lim = 3) => {
    const L = r.shuffle(list.filter((o) => o && o[1] > 0 && rd(o[1], d) > 0 && f(o[1]) !== f(v))), far = (o) => o[1] > lim * v || o[1] < v / lim, pairs = [];
    L.forEach((a, i) => L.slice(i + 1).forEach((b) => { if (f(a[1]) !== f(b[1]) && a[0] !== b[0] && [a[0], b[0]].sort().join() !== 'rounded-wrongly,used-the-total' && !(far(a) && far(b)) && Math.abs(rd(a[1], d) + rd(b[1], d) - 2 * rd(v, d)) > 1e-9) pairs.push([a, b]); }));
    for (const w of r.shuffle([0, 1, 2])) { const p = pairs.find((x) => x.filter((o) => o[1] < v).length === w); if (p) return p.map(([t, x, note]) => [t, f(x), note]); }
    return null;
  };
  /** a shop price in pence close to x, ending in 5 or 9 */
  const tag = (r, x) => Math.round(x / 10) * 10 + r.pick([-1, -5, 5]);

  /* ---------- 7.14.01 Simplifying ratios ---------- */
  /** small unit, big unit, true factor, the factor pupils often use instead */
  const UNITS = [{ s: 'cm', b: 'm', f: 100, wf: 10 }, { s: 'g', b: 'kg', f: 1000, wf: 100 }, { s: 'ml', b: 'litres', f: 1000, wf: 100 }, { s: 'minutes', b: 'hours', f: 60, wf: 100 }];
  const FACT = { m: '1 m is 100 cm', kg: '1 kg is 1000 g', litres: '1 litre is 1000 ml', hours: '1 hour is 60 minutes' };
  const twoUnits = (r) => {
    const u = r.pick(UNITS), B = r.int(2, 5), Bs = B * u.f, A = r.int(1, 19) * (u.f === 60 ? 5 : u.f / 20);
    if (A >= Bs || Bs / gcd(A, Bs) > 12 || low(A, Bs) === low(A, B * u.wf) || A === B * u.wf) return null;
    return { u, B, Bs, A, q: `${A} ${u.s} : ${B} ${u.b}` };
  };
  const THINGS = [['red', 'blue', 'counters'], ['green', 'yellow', 'beads'], ['black', 'white', 'buttons'], ['blue', 'black', 'pens']];
  const small = (k) => { for (let d = k - 1; d > 1; d--) if (k % d === 0) return d; return 0; }; // biggest factor below k
  play('7.14.01', {
    quick: {
      'two-parts': (r) => {
        const [p, q] = cop(r, 2, 9), k = r.pick([4, 6, 8, 9, 10, 12]), d = small(k);
        return { q: `Write ${rat(p * k, q * k)} in its simplest form.`, a: rat(p, q),
          x: [['not-finished', rat(p * k / d, q * k / d), `This is equal, but it is not finished. Both parts still divide by ${k / d}.`], ['parts-swapped', rat(q, p), 'The parts are in the wrong order. Keep the order of the question.']],
          why: `The HCF of ${p * k} and ${q * k} is ${k}. Divide both parts by ${k}: ${rat(p, q)}.` };
      },
      'three-parts': (r) => {
        const a = r.int(1, 5), b = r.int(2, 7), c = r.int(2, 9), k = r.pick([4, 6, 8, 9, 10]), d = small(k); if (new Set([a, b, c]).size < 3 || gcd(a, b) !== 1) return null;
        return { q: `Write ${rat(a * k, b * k, c * k)} in its simplest form.`, a: rat(a, b, c),
          x: [['not-finished', rat(a * k / d, b * k / d, c * k / d), `This is equal, but it is not finished. All three parts still divide by ${k / d}.`], ['third-part-not-divided', rat(a, b, c * k), `Only the first two parts were divided by ${k}. Divide every part.`]],
          why: `The HCF of all three parts is ${k}. Divide every part by ${k}: ${rat(a, b, c)}.` };
      },
      'different-units': (r) => {
        const t = twoUnits(r); if (!t) return null; const { u, A, B, Bs } = t;
        return { q: `Write ${t.q} in its simplest form.`, a: low(A, Bs),
          x: [['units-not-changed', low(A, B), `This uses ${rat(A, B)}, but the units are different. Change ${u.b} to ${u.s} first.`], ['wrong-conversion', low(A, B * u.wf), `The units were changed with ${u.wf}, but ${FACT[u.b]}.`]],
          why: `${B} ${u.b} is ${Bs} ${u.s}, so the ratio is ${rat(A, Bs)}. Divide both parts by ${gcd(A, Bs)}: ${low(A, Bs)}.` };
      },
      'decimals': (r) => {
        const w = r.int(2, 9), t = r.int(2, 48); if (t % 10 === 0) return null; const A = t, B = w * 10, g = gcd(A, B); // t tenths : w
        if (g < 4 || low(t, w) === low(A, B) || !small(g)) return null; const d = small(g);
        return { q: `Write ${n(t / 10)} : ${w} in its simplest form.`, a: low(A, B),
          x: [['one-part-multiplied', low(t, w), `Only the decimal was multiplied by 10. Multiply the ${w} by 10 as well.`], ['not-finished', rat(A / d, B / d), `This is equal, but it is not finished. Both parts still divide by ${g / d}.`]],
          why: `Multiply both parts by 10: ${rat(A, B)}. Then divide both parts by ${g}: ${low(A, B)}.` };
      },
      'already-simplest': (r) => {
        const [p, q] = r.pick([[8, 15], [9, 16], [9, 20], [14, 15], [10, 21], [8, 21], [9, 14], [16, 21], [15, 22], [9, 25]]);
        const [s, t] = r.pick([[9, 15], [15, 21], [9, 21], [15, 25], [21, 27], [15, 35], [21, 35], [25, 35]]), [u, v] = r.pick([[14, 21], [9, 12], [15, 18], [10, 15], [8, 14], [12, 21], [20, 25], [14, 35]]);
        return { q: 'Which ratio is already in its simplest form?', a: rat(p, q),
          x: [['only-tried-halving', rat(s, t), `You cannot halve both parts, but they both divide by ${gcd(s, t)}.`], ['missed-common-factor', rat(u, v), `Both parts divide by ${gcd(u, v)}.`]],
          why: `No number except 1 divides into both ${p} and ${q}.` };
      },
      'order-matters': (r) => {
        const [p, q] = cop(r, 1, 7), k = r.int(2, 9), [a, b, c] = r.pick(THINGS); if (gcd(p + q, p) !== 1) return null;
        return { q: `A box has ${p * k} ${a} ${c} and ${q * k} ${b} ${c}.\nWrite the ratio of **${b} to ${a}** in its simplest form.`, a: rat(q, p),
          x: [['wrong-order', rat(p, q), `This is the ratio of ${a} to ${b}. The question asks for ${b} first.`], ['compared-with-total', rat(q, p + q), `This compares ${b} with **all** the ${c}. Compare ${b} with ${a}.`]],
          why: `${b[0].toUpperCase() + b.slice(1)} comes first: ${rat(q * k, p * k)}. Divide both parts by ${k}: ${rat(q, p)}.` };
      },
    },
    spot: {
      'units-not-changed': (r) => {
        const t = twoUnits(r); if (!t) return null; const { u, A, B, Bs } = t, g = gcd(A, B); if (g < 2) return null;
        return { q: `Write ${t.q} in its simplest form.`, lines: [maybe(r, 'Write it without the units'), [`${t.q} = ${rat(A, B)}`], `${A} ÷ ${g} = ${A / g} and ${B} ÷ ${g} = ${B / g}`, `Answer: ${low(A, B)}`], got: low(A, B), a: low(A, Bs),
          why: `The units are different. Change ${u.b} to ${u.s} before you write the ratio.`, fix: [`${B} ${u.b} is ${Bs} ${u.s}, so the ratio is ${rat(A, Bs)}`, `Divide both parts by ${gcd(A, Bs)}: ${low(A, Bs)}`] };
      },
      'wrong-conversion': (r) => {
        const t = twoUnits(r); if (!t) return null; const { u, A, B, Bs } = t, W = B * u.wf, g = gcd(A, W); if (g < 2) return null;
        return { q: `Write ${t.q} in its simplest form.`, lines: [maybe(r, 'Make the units the same first'), [`${B} ${u.b} = ${W} ${u.s}`], `So the ratio is ${rat(A, W)}`, `Divide by ${g}: ${low(A, W)}`], got: low(A, W), a: low(A, Bs),
          why: `${FACT[u.b]}, so ${B} ${u.b} is ${Bs} ${u.s}.`, fix: [`${B} ${u.b} is ${Bs} ${u.s}, so the ratio is ${rat(A, Bs)}`, `Divide by ${gcd(A, Bs)}: ${low(A, Bs)}`] };
      },
      'stopped-too-soon': (r) => {
        const [p, q] = cop(r, 1, 9), e = r.pick([2, 3]), d = r.pick([2, 3, 4, 5]), k = d * e, P = p * e, Q = q * e;
        return { q: `Write ${rat(p * k, q * k)} in its simplest form.`, lines: [`${p * k} ÷ ${d} = ${P} and ${q * k} ÷ ${d} = ${Q}`, maybe(r, `So the ratio is now ${rat(P, Q)}`), [`No number except 1 divides into both ${P} and ${Q}`], `Answer: ${rat(P, Q)}`], got: rat(P, Q), a: rat(p, q),
          why: `${P} and ${Q} both divide by ${e}, so the ratio is not finished.`, fix: [`${P} ÷ ${e} = ${p} and ${Q} ÷ ${e} = ${q}`, `Answer: ${rat(p, q)}`] };
      },
      'third-part-left': (r) => {
        const [p, q] = cop(r, 1, 7), g = r.pick([4, 6, 8, 9, 10]), c = r.int(4, 40), h = gcd(g, c); if (h < 2 || h === g) return null;
        const t = [p * g, q * g, c];
        return { q: `Write ${rat(...t)} in its simplest form.`, lines: [maybe(r, `The HCF of ${t[0]} and ${t[1]} is ${g}`), `${t[0]} ÷ ${g} = ${p} and ${t[1]} ÷ ${g} = ${q}`, [`So ${rat(...t)} = ${rat(p, q, c)}`]], got: rat(p, q, c), a: low(...t),
          why: `The ${c} was not divided. Use a number that divides into **all three** parts.`, fix: [`The HCF of ${t[0]}, ${t[1]} and ${c} is ${h}`, `Divide every part by ${h}: ${low(...t)}`] };
      },
      'one-part-multiplied': (r) => {
        const w = r.int(2, 9), t = r.int(2, 48); if (t % 10 === 0) return null; const g = gcd(t, w * 10), h = gcd(t, w); if (h < 2) return null;
        return { q: `Write ${n(t / 10)} : ${w} in its simplest form.`, lines: [maybe(r, 'Multiply by 10 to remove the decimal'), [`${n(t / 10)} : ${w} = ${rat(t, w)}`], `Divide both parts by ${h}`, `Answer: ${low(t, w)}`], got: low(t, w), a: low(t, w * 10),
          why: `Only ${n(t / 10)} was multiplied by 10. The ${w} must be multiplied by 10 too.`, fix: [`Multiply both parts by 10: ${rat(t, w * 10)}`, `Divide both parts by ${g}: ${low(t, w * 10)}`] };
      },
      'wrong-order': (r) => {
        const [p, q] = cop(r, 1, 7), k = r.int(2, 9), [a, b, c] = r.pick(THINGS);
        return { q: `A box has ${p * k} ${a} ${c} and ${q * k} ${b} ${c}. Write the ratio of ${b} to ${a} in its simplest form.`, lines: [maybe(r, `The HCF of ${p * k} and ${q * k} is ${k}`), [`The ratio of ${b} to ${a} is ${rat(p * k, q * k)}`], `Divide both parts by ${k}`, `Answer: ${rat(p, q)}`], got: rat(p, q), a: rat(q, p),
          why: `The numbers are in the wrong order. ${b[0].toUpperCase() + b.slice(1)} is named first, so its number goes first.`, fix: [`The ratio of ${b} to ${a} is ${rat(q * k, p * k)}`, `Divide both parts by ${k}: ${rat(q, p)}`] };
      },
    },
  });

  /* ---------- 7.14.02 Ratios in the form 1 : n ---------- */
  /** a : b where b ÷ a is a decimal, and a ÷ b also stops */
  const PAIRS = [[2, 5], [4, 10], [5, 8], [4, 25], [8, 20], [10, 25], [8, 50], [16, 40], [20, 32], [20, 50], [10, 16], [20, 25], [4, 5], [8, 10], [25, 40], [16, 20], [8, 25], [40, 50]];
  const D = (a, b) => n(F.round(a / b, 6));
  /** a map: cm on the map (1 decimal place), km in real life, scale 1 : N */
  const mapOf = (r) => { const N = r.pick([20000, 25000, 30000, 40000, 50000, 60000, 75000, 80000, 125000, 150000, 250000]), c = r.int(21, 98) / 10, km = F.round((c * N) / 100000, 6); return isInt(c) || !isInt(F.round(km * 100, 4)) || isInt(km) ? null : { N, c, km }; };
  const hm = (h, m) => `${h} ${h === 1 ? 'hour' : 'hours'} ${m} minutes`;
  play('7.14.02', {
    quick: {
      'one-to-n': (r) => {
        const [a, b] = r.pick(PAIRS);
        return { q: `Write ${rat(a, b)} in the form 1 : n.`, a: `1 : ${D(b, a)}`,
          x: [['subtracted', `1 : ${b - a + 1}`, `This takes ${a - 1} away from both parts. Divide both parts instead.`], ['divided-wrong-way', `1 : ${D(a, b)}`, `This is ${a} ÷ ${b}. The second part should be ${b} ÷ ${a}.`]],
          why: `Divide both parts by ${a}. ${a} ÷ ${a} = 1 and ${b} ÷ ${a} = ${D(b, a)}.` };
      },
      'n-to-one': (r) => {
        const [y, x] = r.pick(PAIRS);
        return { q: `Write ${rat(x, y)} in the form **n : 1**.`, a: `${D(x, y)} : 1`,
          x: [['divided-wrong-way', `${D(y, x)} : 1`, `This is ${y} ÷ ${x}. The first part should be ${x} ÷ ${y}.`], ['subtracted', `${x - y + 1} : 1`, `This takes ${y - 1} away from both parts. Divide both parts instead.`]],
          why: `The second part must be 1, so divide both parts by ${y}. ${x} ÷ ${y} = ${D(x, y)}.` };
      },
      'different-units': (r) => {
        const [s, b, f, wf] = r.pick([['cm', 'm', 100, 10], ['cm', 'm', 100, 1000], ['g', 'kg', 1000, 100]]), A = r.pick([4, 5, 8, 10, 20, 25, 40, 50]), B = r.int(2, 6); if (f === 1000 && A < 20) return null;
        const v = (B * f) / A;
        return { q: `Write ${A} ${s} : ${B} ${b} in the form 1 : n.`, a: `1 : ${n(v)}`,
          x: [['units-not-changed', `1 : ${D(B, A)}`, `This is ${B} ÷ ${A}. Change ${B} ${b} to ${s} first.`], ['wrong-conversion', `1 : ${D(B * wf, A)}`, `The units were changed with ${wf}, but 1 ${b} is ${f} ${s}.`]],
          why: `${B} ${b} is ${B * f} ${s}, and ${B * f} ÷ ${A} = ${n(v)}.` };
      },
      'map-scale': (r) => {
        const cm = r.pick([2, 4, 5]), km = r.int(1, 12); if (gcd(cm, km) > 1 && km % cm === 0) return null; const N = (km * 100000) / cm;
        return { q: `On a map, ${cm} cm stands for ${km} km.\nWrite the scale in the form 1 : n.`, a: `1 : ${big(N)}`,
          x: [['changed-km-to-m', `1 : ${big(N / 100)}`, `${km} km is ${big(km * 1000)} **metres**. Change to centimetres, to match the ${cm} cm.`], ['did-not-divide', `1 : ${big(km * 100000)}`, `This is for ${cm} cm. Divide by ${cm} to find what 1 cm stands for.`]],
          why: `${km} km = ${big(km * 100000)} cm. Then ${big(km * 100000)} ÷ ${cm} = ${big(N)}.` };
      },
      'read-map-scale': (r) => {
        const N = r.pick([20000, 25000, 30000, 40000, 50000, 60000, 80000, 200000, 250000, 300000, 400000, 500000]);
        const wd = r.pick([10000, 1000000]);
        return { q: `A map has the scale 1 : ${big(N)}.\nWhat does 1 cm on the map stand for in real life?`, a: `${D(N, 100000)} km`,
          x: [['divided-by-1000', `${D(N, 1000)} km`, `There are 1000 metres in a kilometre, but ${big(N)} is in centimetres.`], ['wrong-cm-in-km', `${D(N, wd)} km`, `There are 100 cm in 1 m and 1000 m in 1 km. That is 100 000 cm in 1 km, not ${big(wd)}.`]],
          why: `1 cm stands for ${big(N)} cm. That is ${big(N / 100)} m, which is ${D(N, 100000)} km.` };
      },
      'compare': (r) => {
        const [b1, b2] = r.shuffle([4, 5, 8, 10, 20]).slice(0, 2).sort((x, y) => x - y), d = r.int(1, 12), [c1, c2] = r.shuffle(['Club A', 'Club B']); if (d % b1 === 0 && d % b2 === 0) return null;
        const say = { [c1]: `${c1} has ${b1} boys and ${b1 + d} girls.`, [c2]: `${c2} has ${b2} boys and ${b2 + d} girls.` };
        return { q: `${say['Club A']}\n${say['Club B']}\nWhich club has more girls **for each boy**?`, a: c1,
          x: [['most-girls', c2, `${c2} has more girls, but it has more boys too. Write both ratios in the form 1 : n.`], ['same-difference', 'They are the same', `Both clubs have ${d} more ${d === 1 ? 'girl than boys' : 'girls than boys'}, but a ratio compares by dividing, not subtracting.`]],
          why: `${c1}: ${b1 + d} ÷ ${b1} = ${D(b1 + d, b1)}, so 1 : ${D(b1 + d, b1)}. ${c2}: ${b2 + d} ÷ ${b2} = ${D(b2 + d, b2)}, so 1 : ${D(b2 + d, b2)}.` };
      },
      'which-step': (r) => {
        const [a, b] = r.pick([[4, 10], [4, 6], [8, 20], [10, 25], [16, 40], [20, 32], [20, 50], [10, 16], [8, 10], [6, 9], [8, 12], [10, 12], [6, 15], [20, 25]]), g = gcd(a, b);
        return { q: `What should you do to write ${rat(a, b)} in the form 1 : n?`, a: `Divide both parts by ${a}`,
          x: [['subtracted', `Take ${a - 1} from both parts`, 'The first part would be 1, but taking away changes the ratio.'], ['used-hcf', `Divide both parts by ${g}`, `This gives ${rat(a / g, b / g)}. It is simpler, but the first part is not 1.`]],
          why: `${a} ÷ ${a} = 1, so dividing by ${a} makes the first part 1.` };
      },
    },
    spot: {
      'subtracted': (r) => {
        const [a, b] = r.pick(PAIRS);
        return { q: `Write ${rat(a, b)} in the form 1 : n.`, lines: [maybe(r, 'The first part must be 1'), `${a} − ${a - 1} = 1`, `${b} − ${a - 1} = ${b - a + 1}`, [`So ${rat(a, b)} = 1 : ${b - a + 1}`]], got: `1 : ${b - a + 1}`, a: `1 : ${D(b, a)}`,
          why: 'Taking the same number from both parts changes the ratio. Divide both parts by the same number.', fix: [`${a} ÷ ${a} = 1 and ${b} ÷ ${a} = ${D(b, a)}`, `Answer: 1 : ${D(b, a)}`] };
      },
      'divided-wrong-way': (r) => {
        const [a, b] = r.pick(PAIRS);
        return { q: `Write ${rat(a, b)} in the form 1 : n.`, lines: [`Divide both parts by ${a}`, maybe(r, `${a} ÷ ${a} = 1`), [`${b} ÷ ${a} = ${D(a, b)}`], `Answer: 1 : ${D(a, b)}`], got: `1 : ${D(a, b)}`, a: `1 : ${D(b, a)}`,
          why: `${D(a, b)} is ${a} ÷ ${b}. ${b} is bigger than ${a}, so ${b} ÷ ${a} must be more than 1.`, fix: [`${b} ÷ ${a} = ${D(b, a)}`, `Answer: 1 : ${D(b, a)}`] };
      },
      'one-part-divided': (r) => {
        const [a, b] = r.pick(PAIRS), m = r.pick([1, 2, 3]); // m keeps the numbers varied
        return { q: `Write ${rat(a * m, b * m)} in the form 1 : n.`, lines: [`${a * m} ÷ ${a * m} = 1`, [`So ${rat(a * m, b * m)} = 1 : ${b * m}`], maybe(r, `n = ${b * m}`), `Answer: 1 : ${b * m}`], got: `1 : ${b * m}`, a: `1 : ${D(b, a)}`,
          why: `Only the first part was divided by ${a * m}. The second part must be divided by ${a * m} too.`, fix: [`${b * m} ÷ ${a * m} = ${D(b, a)}`, `Answer: 1 : ${D(b, a)}`] };
      },
      'km-to-cm': (r) => {
        const cm = r.pick([2, 4, 5]), km = r.int(1, 12); if (km % cm === 0) return null; const N = (km * 100000) / cm;
        return { q: `On a map, ${cm} cm stands for ${km} km. Write the scale in the form 1 : n.`, lines: [maybe(r, 'Change km to cm first'), [`${km} km = ${big(km * 1000)} cm`], `${big(km * 1000)} ÷ ${cm} = ${big(N / 100)}`, `Scale: 1 : ${big(N / 100)}`], got: `1 : ${big(N / 100)}`, a: `1 : ${big(N)}`,
          why: `${km} km is ${big(km * 1000)} metres. Multiply by 100 again to get centimetres.`, fix: [`${km} km = ${big(km * 100000)} cm`, `${big(km * 100000)} ÷ ${cm} = ${big(N)}`, `Scale: 1 : ${big(N)}`] };
      },
      'units-not-changed': (r) => {
        const A = r.pick([4, 5, 8, 10, 20, 25, 40, 50]), B = r.int(2, 9), N = (B * 100) / A;
        return { q: `Write ${A} cm : ${B} m in the form 1 : n.`, lines: [maybe(r, `Divide both parts by ${A}`), [`${A} cm : ${B} m = ${rat(A, B)}`], `${B} ÷ ${A} = ${D(B, A)}`, `Answer: 1 : ${D(B, A)}`], got: `1 : ${D(B, A)}`, a: `1 : ${n(N)}`,
          why: `The units are different. ${B} m is ${B * 100} cm, so the ratio is ${rat(A, B * 100)}.`, fix: [`${A} cm : ${B} m is the same as ${rat(A, B * 100)}`, `${B * 100} ÷ ${A} = ${n(N)}`, `Answer: 1 : ${n(N)}`] };
      },
      'wrong-part-is-one': (r) => {
        const [y, x] = r.pick(PAIRS);
        return { q: `Write ${rat(x, y)} in the form n : 1.`, lines: [maybe(r, 'The second part must be 1'), [`Divide both parts by ${x}`], `${y} ÷ ${x} = ${D(y, x)}`, `Answer: ${D(y, x)} : 1`], got: `${D(y, x)} : 1`, a: `${D(x, y)} : 1`,
          why: `The ${y} must become 1, so divide both parts by ${y}, not by ${x}.`, fix: [`${y} ÷ ${y} = 1 and ${x} ÷ ${y} = ${D(x, y)}`, `Answer: ${D(x, y)} : 1`] };
      },
    },
    calc: {
      quick: {
        'one-to-n-calc': (r) => {
          const [a, b] = r.shuffle([r.int(6, 38), r.int(11, 95)]), v = b / a; if (v < 0.25 || Math.abs(v - 1) < 0.1 || !messy(v, 2)) return null;
          const x = choose(r, v, 2, oneTo, [['divided-wrong-way', a / b, `This is ${a} ÷ ${b}. The second part should be ${b} ÷ ${a}.`], ['used-the-total', (a + b) / a, `This is ${a + b} ÷ ${a}. Divide the second part, ${b}, not the total.`], wrongly(v, 2, (z) => fx(z, 2))]); if (!x) return null;
          return { calc: true, q: `Write ${rat(a, b)} in the form 1 : n.${TWO}`, a: oneTo(v), x, why: `Divide both parts by ${a}. ${b} ÷ ${a} = ${show(v)}, which is ${fx(v, 2)} to 2 decimal places.` };
        },
        'n-to-one-calc': (r) => {
          const x0 = r.int(12, 98) / 10, y = r.int(12, 98) / 10, v = x0 / y, f = (z) => `${fx(z, 2)} : 1`; if (isInt(x0) || isInt(y) || v < 0.25 || v > 6 || Math.abs(v - 1) < 0.1 || !messy(v, 2)) return null;
          const x = choose(r, v, 2, f, [['divided-wrong-way', y / x0, `This is ${y} ÷ ${x0}. The first part should be ${x0} ÷ ${y}.`], ['used-the-total', (x0 + y) / y, `This is ${n(F.round(x0 + y, 1))} ÷ ${y}. Divide the first part, ${x0}, not the total.`], wrongly(v, 2, (z) => fx(z, 2))]); if (!x) return null;
          return { calc: true, q: `Write ${x0} : ${y} in the form **n : 1**.${TWO}`, a: f(v), x, why: `The second part must be 1, so divide both parts by ${y}. ${x0} ÷ ${y} = ${show(v)}, which is ${fx(v, 2)} to 2 decimal places.` };
        },
        'different-units-calc': (r) => {
          const [s, b, f, wf] = r.pick([['cm', 'm', 100, [10, 1000]], ['g', 'kg', 1000, [100]], ['ml', 'litres', 1000, [100]]]), A = f === 100 ? r.int(12, 95) : r.int(13, 95) * 10, B = r.int(12, 68) / 10, T = Math.round(B * f), v = T / A; if (isInt(B) || v < 1.3 || !messy(v, 2)) return null;
          const x = choose(r, v, 2, oneTo, [f === 100 ? ['units-not-changed', B / A, `This is ${B} ÷ ${A}. Change ${B} ${b} to ${s} first.`] : null, ...wf.map((w) => ['wrong-conversion', (B * w) / A, `The units were changed with ${w}, but 1 ${b === 'litres' ? 'litre' : b} is ${f} ${s}.`]), ['divided-wrong-way', A / T, `This is ${A} ÷ ${T}. The second part should be ${T} ÷ ${A}.`], ['used-the-total', (A + T) / A, `This is ${A + T} ÷ ${A}. Divide the second part, ${T}, not the total.`], wrongly(v, 2, (z) => fx(z, 2))]); if (!x) return null;
          return { calc: true, q: `Write ${A} ${s} : ${B} ${b} in the form 1 : n.${TWO}`, a: oneTo(v), x, why: `${B} ${b} is ${T} ${s}. Then ${T} ÷ ${A} = ${show(v)}, which is ${fx(v, 2)} to 2 decimal places.` };
        },
        'minutes-and-hours-calc': (r) => {
          const A = r.int(12, 55), h = r.int(1, 3), m = r.int(11, 55), T = 60 * h + m, v = T / A, dec = h + m / 100; if (m === 30 || m === 20 || m === 40 || !messy(v, 2)) return null;
          const x = choose(r, v, 2, oneTo, [['used-100-minutes', (100 * h + m) / A, `This uses ${100 * h + m} minutes. There are 60 minutes in 1 hour, not 100.`], ['typed-minutes-as-decimal', (dec * 60) / A, `This uses ${n(dec)} hours, but ${hm(h, m)} is not ${n(dec)} hours. It is ${T} minutes.`], ['divided-wrong-way', A / T, `This is ${A} ÷ ${T}. The second part should be ${T} ÷ ${A}.`], wrongly(v, 2, (z) => fx(z, 2))]); if (!x) return null;
          return { calc: true, q: `Write ${A} minutes : ${hm(h, m)} in the form 1 : n.${TWO}`, a: oneTo(v), x, why: `${hm(h, m)} is ${60 * h} + ${m} = ${T} minutes. Then ${T} ÷ ${A} = ${show(v)}, which is ${fx(v, 2)} to 2 decimal places.` };
        },
        'map-scale-calc': (r) => {
          const t = mapOf(r); if (!t) return null; const { N, c, km } = t, L = Math.round(km * 100000), f = (z) => `1 : ${big(Math.round(z))}`;
          const x = choose(r, N, 0, f, [['changed-km-to-m', N / 100, `${n(km)} km is ${big(L / 100)} **metres**. Change to centimetres, to match the ${c} cm.`], ['wrong-cm-in-km', N / 10, `This uses 10 000 cm in 1 km. There are 100 cm in 1 m and 1000 m in 1 km, so 1 km is 100 000 cm.`], ['wrong-cm-in-km', N * 10, `This uses ${big(1000000)} cm in 1 km. There are 100 cm in 1 m and 1000 m in 1 km, so 1 km is 100 000 cm.`], ['did-not-divide', L, `This is for ${c} cm. Divide by ${c} to find what 1 cm stands for.`]], 11); if (!x) return null;
          return { calc: true, q: `On a map, ${c} cm stands for ${n(km)} km.\nWrite the scale in the form 1 : n.`, a: f(N), x, why: `${n(km)} km = ${big(L)} cm. Then ${big(L)} ÷ ${c} = ${big(N)}.` };
        },
        'map-distance-calc': (r) => {
          const t = mapOf(r); if (!t) return null; const { N, c, km } = t, L = Math.round(km * 100000), f = (z) => `${n(F.round(z, 6))} km`;
          const x = choose(r, km, 6, f, [['divided-by-1000', km * 100, `This divides by 1000, but ${big(L)} is in centimetres. There are 100 000 cm in 1 km.`], ['wrong-cm-in-km', km * 10, 'This uses 10 000 cm in 1 km. There are 100 000 cm in 1 km.'], ['wrong-cm-in-km', km / 10, `This uses ${big(1000000)} cm in 1 km. There are 100 000 cm in 1 km.`], ['distance-for-1-cm', N / 100000, `This is what 1 cm stands for. Multiply it by ${c}.`]], 11); if (!x) return null;
          return { calc: true, q: `A map has the scale 1 : ${big(N)}.\nTwo villages are ${c} cm apart on the map.\nHow far apart are they in real life?`, a: f(km), x, why: `${c} × ${big(N)} = ${big(L)} cm. There are 100 000 cm in 1 km, so this is ${n(km)} km.` };
        },
        'compare-calc': (r) => {
          const most = r.chance(0.5), J = ['A', 'B', 'C'].map((k) => { const s = r.int(5, 18) * 5, w = Math.round((s * r.dec(5.5, 8, 2)) / 10) * 10; return { k: `Jug ${k}`, s, w, v: w / s }; }), O = J.slice().sort((p, q) => (most ? q.v - p.v : p.v - q.v)), [b] = O;
          if (new Set(J.map((j) => j.s)).size < 3 || new Set(J.map((j) => j.w)).size < 3 || Math.abs(O[1].v - b.v) < 0.08 || J.some((j) => !messy(j.v, 2))) return null;
          const top = (key, up) => J.reduce((p, q) => ((up ? q[key] > p[key] : q[key] < p[key]) ? q : p));
          const why = (j) => (j === top('w', most) ? [most ? 'most-water' : 'least-water', `It has the ${most ? 'most' : 'least'} water, but it has a different amount of squash too.`] : j === top('s', !most) ? [most ? 'least-squash' : 'most-squash', `It has the ${most ? 'least' : 'most'} squash, but it has a different amount of water too.`] : ['wrong-ratio', 'Work out water ÷ squash for every jug.']);
          return { calc: true, q: `${J.map((j) => `${j.k}: ${j.s} ml squash and ${j.w} ml water`).join('\n')}\nWhich jug has the **${most ? 'most' : 'least'} water for each ml of squash**?`, a: b.k, x: O.slice(1).map((j) => { const [t, note] = why(j); return [t, j.k, `${note} Its ratio of squash to water is ${oneTo(j.v)}.`]; }),
            why: `Divide water by squash. The ratios to 2 decimal places are ${J.map((j) => `${oneTo(j.v)} for ${j.k}`).join(', ')}. The ${most ? 'biggest' : 'smallest'} n is ${fx(b.v, 2)}.` };
        },
      },
      spot: {
        'divided-wrong-way-calc': (r) => {
          const a = r.int(6, 38), b = r.int(11, 95), v = b / a, w = a / b; if (Math.max(v, w) < 1.3 || Math.min(v, w) < 0.1 || !messy(v, 2) || !messy(w, 2)) return null;
          return { calc: true, q: `Write ${rat(a, b)} in the form 1 : n. Give n to 2 decimal places.`, lines: [maybe(r, 'The first part must be 1'), [`n = ${a} ÷ ${b}`], `n = ${show(w)}`, `Answer: ${oneTo(w)}`], got: oneTo(w), a: oneTo(v),
            why: `To make the first part 1, divide both parts by ${a}. So n is ${b} ÷ ${a}.`, fix: [`n = ${b} ÷ ${a} = ${show(v)}`, `Answer: ${oneTo(v)}`] };
        },
        'rounded-wrongly-calc': (r) => {
          const a = r.int(6, 38), b = r.int(11, 95), v = b / a, cut = Math.floor(v * 100) / 100; if (v < 0.25 || !messy(v, 2) || rd(v, 2) < v) return null;
          return { calc: true, q: `Write ${rat(a, b)} in the form 1 : n. Give n to 2 decimal places.`, lines: [`Divide both parts by ${a}`, maybe(r, `${a} ÷ ${a} = 1`), `${b} ÷ ${a} = ${show(v)}`, [`Answer: ${oneTo(cut)}`]], got: oneTo(cut), a: oneTo(v),
            why: `The third decimal place is ${Math.floor(v * 1000 + 1e-9) % 10}, so round up. Do not just cut off the digits.`, fix: [`${b} ÷ ${a} = ${show(v)}`, `Answer: ${oneTo(v)}`] };
        },
        'typed-minutes-as-decimal-calc': (r) => {
          const A = r.int(12, 55), h = r.int(1, 3), m = r.int(11, 55), T = 60 * h + m, v = T / A, dec = h + m / 100, B = F.round(dec * 60, 2); if (m === 30 || m % 10 === 0 || !messy(v, 2) || !messy(B / A, 2)) return null;
          return { calc: true, q: `Write ${A} minutes : ${hm(h, m)} in the form 1 : n. Give n to 2 decimal places.`, lines: [maybe(r, 'Change both parts to minutes'), [`${hm(h, m)} = ${n(dec)} hours`], `${n(dec)} × 60 = ${n(B)} minutes`, `${n(B)} ÷ ${A} = ${show(B / A)}`, `Answer: ${oneTo(B / A)}`], got: oneTo(B / A), a: oneTo(v),
            why: `There are 60 minutes in 1 hour, not 100, so ${m} minutes is not ${n(m / 100)} hours.`, fix: [`${hm(h, m)} = ${60 * h} + ${m} = ${T} minutes`, `${T} ÷ ${A} = ${show(v)}`, `Answer: ${oneTo(v)}`] };
        },
        'm-to-cm-calc': (r) => {
          const t = mapOf(r); if (!t) return null; const { N, c, km } = t, L = Math.round(km * 100000);
          return { calc: true, q: `On a map, ${c} cm stands for ${n(km)} km. Write the scale in the form 1 : n.`, lines: [`${n(km)} km = ${big(L / 100)} m`, [`${big(L / 100)} m = ${big(L / 10)} cm`], `${big(L / 10)} ÷ ${c} = ${big(N / 10)}`, `Scale: 1 : ${big(N / 10)}`], got: `1 : ${big(N / 10)}`, a: `1 : ${big(N)}`,
            why: '1 m is 100 cm, so multiply by 100, not by 10.', fix: [`${big(L / 100)} m = ${big(L)} cm`, `${big(L)} ÷ ${c} = ${big(N)}`, `Scale: 1 : ${big(N)}`] };
        },
        'cm-to-km-calc': (r) => {
          const t = mapOf(r); if (!t) return null; const { N, c, km } = t, L = Math.round(km * 100000), bad = n(L / 1000);
          return { calc: true, q: `A map has the scale 1 : ${big(N)}. Two villages are ${c} cm apart on the map. How far apart are they in real life, in km?`, lines: [maybe(r, `1 cm stands for ${big(N)} cm`), `${c} × ${big(N)} = ${big(L)} cm`, [`${big(L)} cm = ${bad} km`], `Answer: ${bad} km`], got: `${bad} km`, a: `${n(km)} km`,
            why: `There are 1000 m in 1 km, but ${big(L)} is in centimetres. There are 100 000 cm in 1 km.`, fix: [`${big(L)} cm = ${big(L / 100)} m`, `${big(L / 100)} m = ${n(km)} km`, `Answer: ${n(km)} km`] };
        },
        'rounded-too-soon-calc': (r) => {
          const J = ['A', 'B'].map((k) => { const s = r.int(5, 18) * 5, w = Math.round((s * r.dec(5, 9, 2)) / 10) * 10; return { k: `Jug ${k}`, s, w, v: w / s }; }), [A, B] = J, R = Math.round(A.v); if (A.s === B.s || Math.round(B.v) !== R || Math.abs(A.v - B.v) < 0.12 || !messy(A.v, 2) || !messy(B.v, 2)) return null; const b = A.v > B.v ? A : B;
          return { calc: true, q: `${J.map((j) => `${j.k}: ${j.s} ml squash and ${j.w} ml water.`).join('\n')}\nWhich jug has more water for each ml of squash?`, lines: [...J.map((j) => `${j.k}: ${j.w} ÷ ${j.s} = ${show(j.v)}`), [`Both ratios are equal to 1 : ${R}`], 'Answer: they are the same'], got: 'the same', a: b.k,
            why: `${show(A.v)} and ${show(B.v)} are different. Rounding to a whole number hides the difference.`, fix: [`${J.map((j) => `${j.k} is ${oneTo(j.v)}`).join(' and ')}`, `${show(b.v)} is bigger, so the answer is ${b.k}`] };
        },
      },
    },
  });

  /* ---------- 7.14.03 Sharing in a ratio ---------- */
  const three = (r) => { const a = r.int(1, 5), b = r.int(1, 6), c = r.int(2, 7); return new Set([a, b, c]).size < 3 || hcf(a, b, c) > 1 ? null : [a, b, c]; };
  const times = { 2: 'twice', 3: 'three times', 4: 'four times', 5: 'five times' };
  play('7.14.03', {
    quick: {
      'two-shares': (r) => {
        const [p, q] = cop(r, 1, 7), u = r.int(1, 5) * q, T = (p + q) * u, [A, B] = two(r); if (q < 2 || u > 20 || T / q === p * u) return null;
        return { q: `${A} and ${B} share £${T} in the ratio ${rat(p, q)}.\nHow much does ${B} get?`, a: `£${q * u}`,
          x: [['wrong-person', `£${p * u}`, `This is ${A}'s share. ${B} is named second, so ${B} gets ${pts(q)}.`], ['divided-by-own-number', `£${T / q}`, `This is £${T} ÷ ${q}. Divide by the total number of parts first.`]],
          why: `There are ${p + q} parts, so one part = £${T} ÷ ${p + q} = £${u}. ${B} gets ${q} × £${u} = £${q * u}.` };
      },
      'one-part': (r) => {
        const [p, q] = cop(r, 1, 7), u = r.int(2, 30), T = (p + q) * u, m = Math.max(p, q), mult = r.chance(0.5); if (p + q < 4 || T % m || m < 3 || (mult ? T % (p * q) || p * q <= p + q : T % 2)) return null;
        return { q: `£${T} is shared between two people in the ratio ${rat(p, q)}.\nHow much is **one part** worth?`, a: `£${u}`,
          x: [mult ? ['multiplied-the-parts', `£${T / (p * q)}`, `This divides by ${p} × ${q}. Add the parts to find the total, do not multiply them.`] : ['divided-by-people', `£${T / 2}`, 'This shares the money equally between 2 people. Count the parts, not the people.'], ['divided-by-one-number', `£${T / m}`, `This divides by ${m}. Add the numbers in the ratio to find the total parts.`]],
          why: `Total parts: ${p} + ${q} = ${p + q}. One part = £${T} ÷ ${p + q} = £${u}.` };
      },
      'three-shares': (r) => {
        const t = three(r); if (!t) return null; const s = t[0] + t[1] + t[2], v = r.int(2, 12), T = s * v, m = Math.max(...t); if (T % 3 || s < 6) return null;
        return { q: `${T} sweets are shared in the ratio ${rat(...t)}.\nHow many sweets are in the **largest** share?`, a: String(m * v),
          x: [['shared-equally', String(T / 3), `This is ${T} ÷ 3, which shares them equally. Divide by the total parts.`], ['stopped-at-one-part', String(v), `This is one part. The largest share has ${m} parts.`]],
          why: `Total parts: ${t.join(' + ')} = ${s}. One part = ${T} ÷ ${s} = ${v}, and ${m} × ${v} = ${m * v}.` };
      },
      'how-much-more': (r) => {
        const [p, q] = cop(r, 1, 9), u = r.int(2, 12), T = (p + q) * u, hi = Math.max(p, q), lo = Math.min(p, q), [A, B] = two(r), who = p > q ? [A, B] : [B, A]; if (hi - lo < 2) return null;
        return { q: `${A} and ${B} share £${T} in the ratio ${rat(p, q)}.\nHow much **more** does ${who[0]} get than ${who[1]}?`, a: `£${(hi - lo) * u}`,
          x: [['gave-larger-share', `£${hi * u}`, `This is all of ${who[0]}'s money. The question asks for the difference.`], ['parts-not-pounds', `£${hi - lo}`, `The difference is ${hi - lo} **parts**, but one part is not worth £1.`]],
          why: `One part = £${T} ÷ ${p + q} = £${u}. The difference is ${hi - lo} parts: ${hi - lo} × £${u} = £${(hi - lo) * u}.` };
      },
      'fraction-of-total': (r) => {
        const [p, q] = cop(r, 2, 9), [A, B] = two(r); if (p > q) return null;
        return { q: `${A} and ${B} share some money in the ratio ${rat(p, q)}.\nWhat fraction of the money does ${A} get?`, a: `{${p}|${p + q}}`,
          x: [['part-over-part', `{${p}|${q}}`, `This compares ${A} with ${B}. The whole amount is ${p + q} parts, not ${q}.`], ['wrong-person', `{${q}|${p + q}}`, `This is ${B}'s fraction. ${A} is named first.`]],
          why: `There are ${p} + ${q} = ${p + q} parts altogether, and ${A} gets ${p} of them.` };
      },
      'times-as-much': (r) => {
        const k = r.int(2, 5), T = k * (k + 1) * r.int(1, k < 4 ? 8 : 4), [A, B] = two(r);
        const one = T / (k + 1);
        if (r.chance(0.5)) return { q: `${A} and ${B} share £${T}.\n${B} gets ${times[k]} as much as ${A}. How much does ${B} get?`, a: `£${one * k}`,
          x: [['divided-by-multiplier', `£${T / k}`, `This is £${T} ÷ ${k}. There are ${k + 1} parts, and ${B} gets ${k} of them.`], ['wrong-person', `£${one}`, `This is ${A}'s share. The question asks for ${B}'s.`]],
          why: `The ratio ${A} : ${B} is 1 : ${k}, so there are ${k + 1} parts. One part = £${T} ÷ ${k + 1} = £${one}, and ${k} × £${one} = £${one * k}.` };
        return { q: `${A} and ${B} share £${T}.\n${B} gets ${times[k]} as much as ${A}. How much does ${A} get?`, a: `£${T / (k + 1)}`,
          x: [['divided-by-multiplier', `£${T / k}`, `This is £${T} ÷ ${k}. It forgets ${A}'s own part.`], ['wrong-person', `£${(T / (k + 1)) * k}`, `This is ${B}'s share. The question asks for ${A}'s.`]],
          why: `The ratio ${A} : ${B} is 1 : ${k}, so there are ${k + 1} parts. £${T} ÷ ${k + 1} = £${T / (k + 1)}.` };
      },
    },
    spot: {
      'divided-by-one-number': (r) => {
        const [p, q] = cop(r, 1, 7), u = r.int(1, 5) * q, T = (p + q) * u, w = T / q; if (q < 3 || u > 20) return null;
        return { q: `Share £${T} in the ratio ${rat(p, q)}.`, lines: [maybe(r, `The ratio is ${rat(p, q)}`), [`One part = £${T} ÷ ${q} = £${w}`], `${p} × £${w} = £${p * w}`, `${q} × £${w} = £${T}`, `Answer: £${p * w} and £${T}`], got: `£${p * w} and £${T}`, a: `£${p * u} and £${q * u}`,
          why: `The total was divided by ${q}. There are ${p} + ${q} = ${p + q} parts, so divide by ${p + q}.`, fix: [`One part = £${T} ÷ ${p + q} = £${u}`, `${p} × £${u} = £${p * u} and ${q} × £${u} = £${q * u}`, `Answer: £${p * u} and £${q * u}`] };
      },
      'multiplied-the-parts': (r) => {
        const [p, q] = cop(r, 2, 5), T = lcm(p + q, p * q) * r.int(1, 2), u = T / (p + q), w = T / (p * q); if (T > 200) return null;
        return { q: `Share ${T} g in the ratio ${rat(p, q)}.`, lines: [[`Total parts: ${p} × ${q} = ${p * q}`], `One part = ${T} ÷ ${p * q} = ${w}`, `${p} × ${w} = ${p * w} and ${q} × ${w} = ${q * w}`, `Answer: ${p * w} g and ${q * w} g`], got: `${p * w} g and ${q * w} g`, a: `${p * u} g and ${q * u} g`,
          why: `The parts were multiplied. Add them to find the total: ${p} + ${q} = ${p + q}.`, fix: [`Total parts: ${p} + ${q} = ${p + q}`, `One part = ${T} ÷ ${p + q} = ${u}`, `Answer: ${p * u} g and ${q * u} g`] };
      },
      'names-swapped': (r) => {
        const [p, q] = cop(r, 1, 7), u = r.int(3, 15), T = (p + q) * u, [A, B] = two(r);
        return { q: `${A} and ${B} share £${T} in the ratio ${rat(p, q)}. How much does ${A} get?`, lines: [`Total parts: ${p} + ${q} = ${p + q}`, `One part = £${T} ÷ ${p + q} = £${u}`, [`${A} gets ${pts(q)}`], maybe(r, `${q} × £${u} = £${q * u}`), `So ${A} gets £${q * u}`], got: `£${q * u}`, a: `£${p * u}`,
          why: `The names and the numbers go in the same order. ${A} is first, so ${A} gets ${pts(p)}.`, fix: [`${A} gets ${pts(p)}`, `${p} × £${u} = £${p * u}`] };
      },
      'counted-people': (r) => {
        const t = three(r); if (!t) return null; const s = t[0] + t[1] + t[2], v = r.int(2, 6), T = s * v, m = Math.max(...t); if (T % 3 || s < 6 || T > 90) return null; const w = T / 3;
        return { q: `Three friends share ${T} stickers in the ratio ${rat(...t)}. How many are in the largest share?`, lines: [[`There are 3 people, so there are 3 parts`], `One part = ${T} ÷ 3 = ${w}`, `Largest share: ${m} × ${w} = ${m * w}`], got: String(m * w), a: String(m * v),
          why: `This counts the people, not the parts. The total is ${t.join(' + ')} = ${s} parts.`, fix: [`Total parts: ${t.join(' + ')} = ${s}`, `One part = ${T} ÷ ${s} = ${v}`, `Largest share: ${m} × ${v} = ${m * v}`] };
      },
      'forgot-own-part': (r) => {
        const k = r.int(2, 5), T = k * (k + 1) * r.int(1, k < 4 ? 8 : 4), [A, B] = two(r);
        return { q: `${A} and ${B} share £${T}. ${B} gets ${times[k]} as much as ${A}. How much does ${A} get?`, lines: [maybe(r, `${A} gets 1 part`), maybe(r, `${B} gets ${k} parts`), [`There are ${k} parts altogether`], `£${T} ÷ ${k} = £${T / k}`, `So ${A} gets £${T / k}`], got: `£${T / k}`, a: `£${T / (k + 1)}`,
          why: `${A}'s own part was left out. ${A} has 1 part and ${B} has ${k}, so there are ${k + 1} parts.`, fix: [`Total parts: 1 + ${k} = ${k + 1}`, `£${T} ÷ ${k + 1} = £${T / (k + 1)}`] };
      },
    },
  });

  /* ---------- 7.14.04 Ratio problems ---------- */
  const PAIR = [['cats', 'dogs'], ['adults', 'children'], ['cars', 'vans'], ['girls', 'boys']];
  play('7.14.04', {
    quick: {
      'other-share': (r) => {
        const [p, q] = cop(r, 2, 9), u = r.int(3, 9), [a, b] = r.pick(PAIR); if ((p + q) * u === q * u) return null;
        return { q: `The ratio of ${a} to ${b} is ${rat(p, q)}. There are ${p * u} ${a}.\nHow many ${b} are there?`, a: String(q * u),
          x: [['added-the-difference', String(p * u + q - p), `${p * u} is ${p} × ${u}, so multiply ${q} by ${u} too. This ${q > p ? 'adds' : 'takes away'} ${Math.abs(q - p)} instead.`], r.chance(0.5) ? ['gave-the-total', String((p + q) * u), `This is the ${a} and the ${b} together.`] : ['stopped-at-one-part', String(u), `This is one part. The ${b} are ${q} parts.`]],
          why: `${p} parts are ${p * u}, so one part = ${p * u} ÷ ${p} = ${u}. Then ${q} × ${u} = ${q * u}.` };
      },
      'find-the-total': (r) => {
        const [p, q] = cop(r, 2, 7), u = r.int(2, 9), [a, b] = r.pick([['red', 'blue'], ['green', 'yellow'], ['white', 'black']]);
        return { q: `A bag has only ${a} and ${b} counters, in the ratio ${rat(p, q)}. There are ${p * u} ${a} counters.\nHow many counters are there **altogether**?`, a: String((p + q) * u),
          x: [['gave-other-share', String(q * u), `This is only the ${b} counters. The question asks for all of them.`], r.chance(0.5) ? ['share-as-one-part', String(p * u * (p + q)), `${p * u} was used as one part, but it is worth ${p} parts.`] : ['gave-total-parts', String(p + q), `This is the number of parts. Each part is worth ${u} counters.`]],
          why: `One part = ${p * u} ÷ ${p} = ${u}. There are ${p + q} parts altogether: ${p + q} × ${u} = ${(p + q) * u}.` };
      },
      'difference-known': (r) => {
        const [p, q] = cop(r, 1, 9); if (p <= q || p - q < 2) return null; const step = (p + q) / gcd(p + q, p - q), u = step * r.int(1, 3); if (u > 15) return null; const G = (p - q) * u, [a, b] = r.pick([['girls', 'boys'], ['adults', 'children'], ['hens', 'ducks'], ['blue pens', 'black pens']]);
        const big = r.chance(0.5), [w, o, m, k] = big ? [a, b, p, q] : [b, a, q, p]; // ask for the bigger group half the time, so the answer is not always the middle number
        return { q: `The ratio of ${a} to ${b} is ${rat(p, q)}. There are ${G} **more** ${a} than ${b}.\nHow many ${w} are there?`, a: String(m * u),
          x: [['difference-as-total', String((G / (p + q)) * m), `${G} was shared into ${p + q} parts, as if it were the total. It is the difference.`], ['gave-other-share', String(k * u), `This is the number of ${o}. The question asks for ${w}.`]],
          why: `The difference is ${p} − ${q} = ${p - q} parts, so one part = ${G} ÷ ${p - q} = ${u}. Then ${m} × ${u} = ${m * u}.` };
      },
      'difference-to-total': (r) => {
        const [s, t] = cop(r, 1, 9); if (t - s < 2) return null; const v = r.int(2, 9), G = (t - s) * v;
        return { q: `Two numbers are in the ratio ${rat(s, t)}. Their difference is ${G}.\nWhat is their **total**?`, a: String((s + t) * v),
          x: [['gave-larger-number', String(t * v), 'This is only the larger number. Add the two numbers to find the total.'], r.chance(0.55) ? ['difference-as-one-part', String((s + t) * G), `${G} was used as one part, but it is worth ${t - s} parts.`] : ['difference-as-total', String(G), `${G} is the difference between the numbers. It is worth ${t - s} parts, and the total is ${s + t} parts.`]],
          why: `The difference is ${t - s} parts, so one part = ${G} ÷ ${t - s} = ${v}. The total is ${s + t} × ${v} = ${(s + t) * v}.` };
      },
      'join-two-ratios': (r) => {
        const [p, q] = cop(r, 1, 7), [s, t] = cop(r, 1, 7), L = lcm(q, s); if (q === s || q < 2 || s < 2 || L > 24) return null;
        return { q: `a : b = ${rat(p, q)} and b : c = ${rat(s, t)}.\nFind a : b : c in its simplest form.`, a: low((p * L) / q, L, (t * L) / s),
          x: [['ignored-second-b', rat(p, q, t), `This uses b = ${q} from the first ratio, but b is ${s} in the second ratio. Make them the same first.`], ['added-the-b-parts', rat(p, q + s, t), 'The two b parts were added. Make them equal instead.']],
          why: `The LCM of ${q} and ${s} is ${L}. Make both b parts ${L}: ${rat((p * L) / q, L)} and ${rat(L, (t * L) / s)}.` };
      },
      'what-is-it-worth': (r) => {
        const [p, q] = cop(r, 1, 9); if (p - q < 2) return null; const u = r.int(2, 9), [a, b] = r.pick(PAIR), way = r.pick(['more', 'all', 'one']);
        const G = { more: p - q, all: p + q, one: p }[way] * u, start = `The ratio of ${a} to ${b} is ${rat(p, q)}. There are `;
        const all = ['total-parts', `${p + q} parts`, `${p + q} parts is all the ${a} **and** ${b} together.`], one = ['larger-share', `${p} parts`, `${p} parts is only the ${a}.`], more = ['difference-in-parts', `${p - q} parts`, `${p - q} parts is how many **more** ${a} there are than ${b}.`];
        if (way === 'more') return { q: `${start}${G} **more** ${a} than ${b}.\nHow many parts are worth ${G}?`, a: `${p - q} parts`, x: [all, one], why: `“More than” means the difference: ${p} − ${q} = ${p - q} parts.` };
        if (way === 'all') return { q: `${start}${G} ${a} and ${b} **altogether**.\nHow many parts are worth ${G}?`, a: `${p + q} parts`, x: [one, more], why: `“Altogether” means the total: ${p} + ${q} = ${p + q} parts.` };
        return { q: `${start}${G} **${a}**.\nHow many parts are worth ${G}?`, a: `${p} parts`, x: [all, more], why: `${a[0].toUpperCase() + a.slice(1)} come first in the ratio, so they are ${p} parts.` };
      },
    },
    spot: {
      'added-instead': (r) => {
        const [p, q] = cop(r, 2, 9), u = r.int(3, 9), [a, b] = r.pick(PAIR); if (p > q) return null; const e = p * u - p;
        return { q: `The ratio of ${a} to ${b} is ${rat(p, q)}. There are ${p * u} ${a}. How many ${b} are there?`, lines: [`${p} + ${e} = ${p * u}`, [`So add ${e} to the other part too`], maybe(r, `${q} + ${e} = ${q + e}`), `There are ${q + e} ${b}`], got: String(q + e), a: String(q * u),
          why: `Ratios work by multiplying, not adding. ${p} × ${u} = ${p * u}, so multiply ${q} by ${u} too.`, fix: [`One part = ${p * u} ÷ ${p} = ${u}`, `${q} × ${u} = ${q * u}`] };
      },
      'difference-as-total': (r) => {
        const [p, q] = cop(r, 1, 9); if (p <= q || p - q < 2) return null; const step = (p + q) / gcd(p + q, p - q), u = step * r.int(1, 3); if (u > 15) return null; const G = (p - q) * u, w = G / (p + q), [a, b] = r.pick([['girls', 'boys'], ['adults', 'children'], ['hens', 'ducks']]);
        return { q: `The ratio of ${a} to ${b} is ${rat(p, q)}. There are ${G} more ${a} than ${b}. How many ${b} are there?`, lines: [maybe(r, `${p} + ${q} = ${p + q}`), [`${p + q} parts are worth ${G}`], `One part = ${G} ÷ ${p + q} = ${w}`, `${b[0].toUpperCase() + b.slice(1)}: ${q} × ${w} = ${q * w}`], got: String(q * w), a: String(q * u),
          why: `${G} is the difference, not the total. It is worth ${p} − ${q} = ${p - q} parts.`, fix: [`${p - q} parts are worth ${G}`, `One part = ${G} ÷ ${p - q} = ${u}`, `${q} × ${u} = ${q * u}`] };
      },
      'share-as-total': (r) => {
        const [p, q] = cop(r, 1, 7), Q = q * (p + q) * r.int(1, 2), u = Q / q, w = Q / (p + q); if (q < 2 || Q > 90) return null; const [a, b] = r.pick(PAIR);
        return { q: `The ratio of ${a} to ${b} is ${rat(p, q)}. There are ${Q} ${b}. How many ${a} are there?`, lines: [`Total parts: ${p} + ${q} = ${p + q}`, [`One part = ${Q} ÷ ${p + q} = ${w}`], maybe(r, `The ${a} are ${pts(p)}`), `${p} × ${w} = ${p * w}`, `There are ${p * w} ${a}`], got: `${p * w} ${a}`, a: `${p * u} ${a}`,
          why: `${Q} is only the ${b}, not the total. The ${b} are ${q} parts, so divide by ${q}.`, fix: [`One part = ${Q} ÷ ${q} = ${u}`, `${p} × ${u} = ${p * u}`, `There are ${p * u} ${a}`] };
      },
      'wrong-group': (r) => {
        const [p, q] = cop(r, 1, 9); if (p - q < 2) return null; const u = r.int(2, 9), G = (p - q) * u, [a, b] = r.pick([['girls', 'boys'], ['adults', 'children'], ['hens', 'ducks']]);
        return { q: `The ratio of ${a} to ${b} is ${rat(p, q)}. There are ${G} more ${a} than ${b}. How many ${b} are there?`, lines: [`Difference: ${p} − ${q} = ${p - q} parts`, maybe(r, `${p - q} parts are worth ${G}`), `One part = ${G} ÷ ${p - q} = ${u}`, [`There are ${p} × ${u} = ${p * u} ${b}`]], got: `${p * u} ${b}`, a: `${q * u} ${b}`,
          why: `${p} parts is the ${a}. In the ratio, the ${b} are ${pts(q)}.`, fix: [`${q} × ${u} = ${q * u}`, `There are ${q * u} ${b}`] };
      },
      'only-b-changed': (r) => {
        const [p, q] = cop(r, 1, 7), [s, t] = cop(r, 1, 7), L = lcm(q, s); if (q === s || L === q || L === s || L > 24) return null; const A = (p * L) / q, C = (t * L) / s; if (hcf(A, L, C) > 1 || hcf(p, L, C) > 1) return null;
        const conv = r.shuffle([[`a : b = ${rat(p, q)} = ${rat(p, L)}`], `b : c is ${rat(s, t)}, or ${rat(L, C)}`]);
        return { q: `a : b = ${rat(p, q)} and b : c = ${rat(s, t)}. Find a : b : c.`, lines: [maybe(r, `The LCM of ${q} and ${s} is ${L}`), ...conv, `a : b : c = ${rat(p, L, C)}`], got: rat(p, L, C), a: rat(A, L, C),
          why: `The ${q} was multiplied by ${L / q}, but the ${p} was not. Multiply both parts.`, fix: [`a : b is ${rat(p, q)}, or ${rat(A, L)}`, `a : b : c is ${rat(A, L, C)}`] };
      },
    },
  });

  /* ---------- 7.14.05 Direct proportion ---------- */
  /** eggs e0 for p0 people, wanted for p1 (not double) */
  const EGGS = [[4, 2, 6], [4, 2, 10], [6, 4, 9], [6, 2, 9], [6, 3, 8], [6, 3, 10], [6, 4, 15], [8, 4, 10], [8, 4, 12], [8, 6, 12], [8, 2, 12], [4, 3, 12], [10, 4, 15], [10, 6, 15], [4, 6, 10], [6, 4, 3], [8, 6, 4], [12, 8, 9]];
  const rateOf = (r) => { const [rate, step] = r.pick([[1.25, 20], [1.2, 30]]); return [rate, step * r.int(1, 8)]; };
  const ITEM = ['pens', 'rulers', 'cakes', 'pencils', 'notebooks'];
  /** things sold one at a time, and foods sold by weight with their price in pence per gram */
  const THINGS2 = ['tickets', 'plants', 'mugs', 'candles'], WEIGHED = [['cheese', 0.6, 1.4], ['ham', 0.9, 1.9], ['sweets', 0.6, 1.4], ['dried fruit', 0.6, 1.6]];
  /** g0 grams cost p pence; how much for g1 grams? u = pence for 1 g, R = u rounded to a whole penny */
  const weighed = (r) => { const [w, lo, hi] = r.pick(WEIGHED), g0 = r.int(13, 48) * 10, g1 = r.int(130, 720), p = tag(r, g0 * r.dec(lo, hi, 3)), u = p / g0, R = Math.round(u); return g0 % 100 === 0 || Math.abs(g1 - g0) < 40 || Math.abs(u - R) < 0.08 || R < 1 || !messy(u * g1, 0) ? null : { w, g0, g1, p, u, R, v: (u * g1) / 100 }; };
  const RECIPE = [['flour', 'g', 45, 90], ['rice', 'g', 60, 90], ['pasta', 'g', 75, 110], ['milk', 'ml', 60, 140]];
  /** a recipe for p0 people that uses T, wanted for p1 people */
  const recipeOf = (r) => { const [w, un, lo, hi] = r.pick(RECIPE), p0 = r.pick([4, 6, 7, 8, 9, 12]), p1 = r.not(3, 23, [p0]), T = Math.round((p0 * r.int(lo, hi)) / 5) * 5, u = T / p0; return Math.abs(p1 - p0) < 2 || p1 % p0 === 0 || p0 % p1 === 0 || isInt(u) || !messy(u * p1, 0) ? null : { w, un, p0, p1, T, u, v: u * p1 }; };
  const nearest = (un) => `to the nearest ${un === 'g' ? 'gram' : 'ml'}`;
  const FX = (r) => r.pick([['euros', r.pick([1.13, 1.14, 1.16, 1.17, 1.18, 1.19])], ['US dollars', r.pick([1.24, 1.26, 1.27, 1.28, 1.32, 1.34])]]);
  /** flour: T grams for p0 people, H grams in the cupboard */
  const cupboard = (r) => { const p0 = r.pick([4, 6, 8, 9, 12]), T = Math.round((p0 * r.int(35, 95)) / 5) * 5, H = r.pick([1.2, 1.25, 1.4, 1.5, 1.6, 1.75, 1.8, 2.2, 2.4, 2.5]) * 1000, u = T / p0, q = H / u; return isInt(u) || !messy(u, 3) && !isInt(u * 1000) || q % 1 < 0.2 || q % 1 > 0.95 ? null : { p0, T, H, u, q, most: Math.floor(q) }; };
  play('7.14.05', {
    quick: {
      'cost': (r) => {
        const k = r.int(3, 6), m = r.int(k + 1, 10), u = r.int(6, 30) * 5, item = r.pick(ITEM);
        if (m * u === k * u + 100 * (m - k)) return null;
        return { q: `${k} ${item} cost ${F.money((k * u) / 100)}.\nHow much do ${m} ${item} cost?`, a: F.money((m * u) / 100),
          x: [['added-the-difference', F.money((k * u) / 100 + m - k), `This adds £${m - k} for ${m - k} more. Each one does not cost £1.`], ['did-not-find-one', F.money((m * k * u) / 100), `This is ${m} times the price of all ${k}. Find the cost of one first.`]],
          why: `1 costs ${F.money((k * u) / 100)} ÷ ${k} = ${F.money(u / 100)}. Then ${m} × ${F.money(u / 100)} = ${F.money((m * u) / 100)}.` };
      },
      'eggs': (r) => {
        const [p0, e0, p1] = r.pick(EGGS), add = e0 + p1 - p0, a = (e0 * p1) / p0; if (add < 1 || add === a || p1 < p0) return null; if (2 * e0 === a || 2 * e0 === add) return null;
        const w = r.pick(['eggs', 'onions', 'lemons', 'apples']);
        return { q: `A recipe for ${p0} people uses ${e0} ${w}.\nHow many ${w} are needed for ${p1} people?`, a: String(a),
          x: [['added-the-difference', String(add), `This adds ${p1 - p0} because there are ${p1 - p0} more people. Multiply or divide instead.`], ['doubled', String(2 * e0), `Doubling the ${w} is right for ${2 * p0} people, not ${p1}.`]],
          why: `${e0} ÷ ${p0} × ${p1} = ${a}. The ${w} and the people are multiplied by the same number.` };
      },
      'recipe': (r) => {
        const p0 = r.pick([2, 4, 6, 8]), p1 = r.pick([3, 5, 6, 10, 12]), f = r.pick([20, 25, 30, 40, 50, 60, 75]), what = r.pick([['flour', 'g'], ['milk', 'ml'], ['rice', 'g'], ['pasta', 'g']]); if (p0 === p1 || (f * p0) % p1 || p1 === 1) return null;
        return { q: `A recipe for ${p0} people uses ${f * p0} ${what[1]} of ${what[0]}.\nHow much ${what[0]} is needed for ${p1} people?`, a: `${f * p1} ${what[1]}`,
          x: [['stopped-at-one', `${f} ${what[1]}`, `This is enough for only 1 person. Multiply it by ${p1}.`], ['divided-by-new-number', `${(f * p0) / p1} ${what[1]}`, `This is ${f * p0} ÷ ${p1}. The recipe is for ${p0} people, so divide by ${p0} first.`]],
          why: `1 person needs ${f * p0} ÷ ${p0} = ${f} ${what[1]}. Then ${f} × ${p1} = ${f * p1}.` };
      },
      'pounds-to-euros': (r) => {
        const [rate, P] = rateOf(r);
        return { q: `£1 = ${rate} euros.\nHow many euros do you get for £${P}?`, a: `${n(F.round(P * rate, 2))} euros`,
          x: [['divided-by-rate', `${n(F.round(P / rate, 2))} euros`, 'This divides by the rate. Each pound is worth more than 1 euro, so you get more euros than pounds.'], ['added-rate', `${n(F.round(P + rate, 2))} euros`, 'This adds the rate once. Multiply, because every pound changes.']],
          why: `Every pound gives ${rate} euros, so ${P} × ${rate} = ${n(F.round(P * rate, 2))}.` };
      },
      'euros-to-pounds': (r) => {
        const [rate, E] = rateOf(r);
        return { q: `£1 = ${rate} euros.\nChange ${E} euros into pounds.`, a: M(F.round(E / rate, 2)),
          x: [['multiplied-by-rate', M(F.round(E * rate, 2)), 'This multiplies by the rate. That changes pounds into euros.'], ['subtracted-rate', M(F.round(E - rate, 2)), 'This takes the rate away once. Divide to change every euro.']],
          why: `Divide by the rate to change back to pounds: ${E} ÷ ${rate} = ${n(F.round(E / rate, 2))}.` };
      },
      'greatest-number': (r) => {
        const p0 = r.pick([4, 5, 6, 8]), f = r.pick([30, 40, 50, 60, 70, 80, 90]), H = r.pick([300, 400, 500, 600, 700, 800, 1000]), most = Math.floor(H / f), rec = Math.floor(H / (f * p0)); if (H % f === 0 || f * p0 > H || rec === most || rec < 2) return null;
        const nm = r.name();
        return { q: `A recipe for ${p0} people uses ${f * p0} g of flour. ${nm} has ${H} g of flour.\nWhat is the **greatest** number of people the recipe can be made for?`, a: String(most),
          x: [['rounded-up', String(most + 1), `${most + 1} people need ${(most + 1) * f} g, which is more than ${H} g. Round down.`], ['counted-recipes', String(rec), `This is how many times the whole recipe fits. Each recipe feeds ${p0} people, and there is flour left over.`]],
          why: `1 person needs ${f * p0} ÷ ${p0} = ${f} g. ${most} people need ${most * f} g, and there is not enough left for one more.` };
      },
      'which-calculation': (r) => {
        const k = r.int(3, 9), m = r.not(3, 12, [k]), item = r.pick(ITEM), P = r.int(2, 6); if (m <= k || P === k || P === m) return null;
        return { q: `${k} ${item} cost £${P}.\nWhich calculation gives the cost of ${m} ${item} in pounds?`, a: `${P} ÷ ${k} × ${m}`,
          x: [['numbers-swapped', `${P} ÷ ${m} × ${k}`, `This divides by ${m}. To find the cost of one, divide by ${k}.`], ['added-the-difference', `${P} + ${m - k}`, `This adds £1 for each extra one, but one does not cost £1.`]],
          why: `Find the cost of one first: ${P} ÷ ${k}. Then multiply by ${m}.` };
      },
    },
    spot: {
      'added-the-difference': (r) => {
        const [p0, e0, p1] = r.pick(EGGS), d = p1 - p0, a = (e0 * p1) / p0; if (d < 1 || e0 + d === a) return null; const w = r.pick(['eggs', 'onions', 'lemons', 'apples']);
        return { q: `A recipe for ${p0} people uses ${e0} ${w}. How many ${w} are needed for ${p1} people?`, lines: [maybe(r, `The recipe is for ${p0} people`), `${p1} − ${p0} = ${d} more people`, [`${d} more people need ${d} more ${w}`], `${e0} + ${d} = ${e0 + d} ${w}`], got: `${e0 + d} ${w}`, a: `${a} ${w}`,
          why: `This gives each extra person 1 whole ${w.slice(0, -1)}. The amounts change by multiplying, not adding.`, fix: [`${p1} ÷ ${p0} = ${n(F.round(p1 / p0, 3))}`, `${e0} × ${n(F.round(p1 / p0, 3))} = ${a}`, `${a} ${w}`].slice(isInt((p1 / p0) * 100) ? 0 : 3).concat(isInt((p1 / p0) * 100) ? [] : [`${e0} ÷ ${p0} × ${p1} = ${a}`, `${a} ${w}`]) };
      },
      'divided-wrong-way': (r) => {
        const P = r.pick([2, 4, 5, 8]), k = r.pick([4, 5, 8, 10]), m = r.int(3, 12), item = r.pick(ITEM); if (P >= k || m === k || (100 * P) % k) return null; const bad = k / P, one = P / k;
        return { q: `${k} ${item} cost £${P}. How much do ${m} ${item} cost?`, lines: [maybe(r, 'Find the cost of one first'), [`1 costs ${k} ÷ ${P} = ${F.money(bad)}`], `${m} × ${F.money(bad)} = ${F.money(m * bad)}`, `Answer: ${F.money(m * bad)}`], got: F.money(m * bad), a: F.money(m * one),
          why: `The numbers are the wrong way round. ${k} ${item} cost only £${P}, so one costs less than £1.`, fix: [`1 costs £${P} ÷ ${k} = ${F.money(one)}`, `${m} × ${F.money(one)} = ${F.money(m * one)}`] };
      },
      'divided-by-new-number': (r) => {
        const p0 = r.pick([2, 4, 6, 8]), p1 = r.pick([3, 5, 6, 10, 12]), f = r.pick([20, 25, 30, 40, 50, 60, 75]); if (p1 <= p0 || (f * p0) % p1) return null; const T = f * p0, w = T / p1;
        return { q: `A recipe for ${p0} people uses ${T} g of flour. How much flour is needed for ${p1} people?`, lines: [maybe(r, 'Find the flour for 1 person first'), [`1 person needs ${T} ÷ ${p1} = ${w} g`], `${w} × ${p0} = ${w * p0}`, `Answer: ${w * p0} g`], got: `${w * p0} g`, a: `${f * p1} g`,
          why: `${T} g is for ${p0} people, so divide by ${p0}. Also, more people need more flour, not less.`, fix: [`1 person needs ${T} ÷ ${p0} = ${f} g`, `${f} × ${p1} = ${f * p1}`, `Answer: ${f * p1} g`] };
      },
      'multiplied-by-rate': (r) => {
        const [rate, E] = rateOf(r), up = F.round(E * rate, 2), a = F.round(E / rate, 2);
        return { q: `£1 = ${rate} euros. Change ${E} euros into pounds.`, lines: [`Each pound is worth ${rate} euros`, [`To change euros to pounds, multiply by ${rate}`], maybe(r, `${E} × ${rate} = ${n(up)}`), `Answer: ${M(up)}`], got: M(up), a: M(a),
          why: `Multiplying changes pounds into euros. To go back to pounds, divide by ${rate}.`, fix: [`${E} ÷ ${rate} = ${n(a)}`, `Answer: ${M(a)}`] };
      },
      'rounded-up': (r) => {
        const p0 = r.pick([4, 5, 6, 8]), f = r.pick([30, 40, 60, 70, 80, 90]), H = r.pick([300, 400, 500, 600, 700, 800, 1000]), most = Math.floor(H / f); if (H % f === 0 || f * p0 > H) return null;
        const v = Math.floor((H * 100) / f) / 100, nm = r.name(); if (H / f - most < 0.5) return null;
        return { q: `A recipe for ${p0} people uses ${f * p0} g of flour. ${nm} has ${H} g. What is the greatest number of people it can be made for?`, lines: [`1 person needs ${f * p0} ÷ ${p0} = ${f} g`, maybe(r, `Find how many lots of ${f} g are in ${H} g`), `${H} ÷ ${f} = ${n(v)}${(H * 100) % f ? '…' : ''}`, [`So there is enough flour for ${most + 1} people`]], got: `${most + 1} people`, a: `${most} people`,
          why: `${most + 1} people need ${most + 1} × ${f} = ${(most + 1) * f} g, but there is only ${H} g. Round down here.`, fix: [`${most} × ${f} = ${most * f}, which is less than ${H}`, `So there is enough for ${most} people`] };
      },
    },
    calc: {
      quick: {
        'cost-calc': (r) => {
          const k = r.int(3, 14), m = r.not(3, 16, [k]), u = r.int(215, 985), T = (k * u) / 100, v = (m * u) / 100, d = Math.abs(m - k), it = r.pick(THINGS2); if (d < 2 || (m * u) % 100 === 0 || u % 100 === 0) return null;
          const x = choose(r, v, 2, gbp, [['numbers-swapped', (T / m) * k, `This is ${gbp(T)} ÷ ${m} × ${k}. The ${gbp(T)} is for ${k}, so divide by ${k} first.`], ['added-the-difference', m > k ? T + d : T - d, `This ${m > k ? 'adds' : 'takes off'} £${d} for ${d} ${m > k ? 'more' : 'fewer'}, but each one does not cost £1.`], m > k ? ['added-both-amounts', T + v, `This is the cost of ${k + m}. The ${m} already include the first ${k}.`] : ['stopped-at-one', u / 100, `This is the cost of only 1. Multiply it by ${m}.`],
            (m * u) % 10 === 0 ? ['read-the-display-wrong', Math.floor(v) + (v - Math.floor(v)) / 10, `The display shows ${n(v)}. That means ${gbp(v)}, because the 1st decimal place is tens of pence.`] : null]); if (!x) return null;
          return { calc: true, q: `${k} ${it} cost ${gbp(T)}.\nHow much do ${m} ${it} cost?`, a: gbp(v), x, why: `1 costs ${gbp(T)} ÷ ${k} = ${gbp(u / 100)}. Then ${m} × ${gbp(u / 100)} = ${gbp(v)}.` };
        },
        'cost-by-weight-calc': (r) => {
          const t = weighed(r); if (!t) return null; const { w, g0, g1, p, u, R, v } = t, P = gbp(p / 100), d = Math.abs(g1 - g0), up = g1 > g0;
          const x = choose(r, v, 2, gbp, [['rounded-too-soon', (R * g1) / 100, `This rounds the price of 1 g to £0.0${R}. The display shows ${show(u / 100)}, so keep the full number and round only at the end.`], ['numbers-swapped', ((p / g1) * g0) / 100, `This is ${P} ÷ ${g1} × ${g0}. The ${P} is for ${g0} g, so divide by ${g0} first.`], ['added-the-difference', (p + g1 - g0) / 100, `This ${up ? 'adds' : 'takes off'} ${pm(d)} for ${d} g ${up ? 'more' : 'less'}, but 1 g does not cost 1p.`]]); if (!x) return null;
          return { calc: true, q: `${g0} g of ${w} costs ${P}.\nHow much does ${g1} g cost?${PENNY}`, a: gbp(v), x, why: `1 g costs ${P} ÷ ${g0} = £${show(u / 100)} and the full number × ${g1} = ${show(v)}, which is ${gbp(v)} to the nearest penny.` };
        },
        'recipe-calc': (r) => {
          const t = recipeOf(r); if (!t) return null; const { w, un, p0, p1, T, u, v } = t, up = p1 > p0, d = Math.abs(p1 - p0), c = Math.ceil(p1 / p0), f = (z) => `${big(rd(z, 0))} ${un}`;
          const x = choose(r, v, 0, f, [['rounded-too-soon', Math.round(u) * p1, `This rounds the amount for 1 person to ${Math.round(u)} ${un}. The display shows ${show(u)}, so round only at the end.`], ['numbers-swapped', (T / p1) * p0, `This is ${T} ÷ ${p1} × ${p0}. The recipe is for ${p0} people, so divide by ${p0} first.`], ['added-the-difference', up ? T + d : T - d, `This ${up ? 'adds' : 'takes off'} ${d} ${un} for ${d} ${up ? 'more' : 'fewer'} people. Multiply or divide instead.`], up ? ['whole-recipes', c * T, `This makes the recipe ${c} times. That is enough for ${c * p0} people, not ${p1}.`] : null]); if (!x) return null;
          return { calc: true, q: `A recipe for ${p0} people uses ${T} ${un} of ${w}.\nHow much ${w} is needed for ${p1} people?\nGive your answer ${nearest(un)}.`, a: f(v), x, why: `${T} ÷ ${p0} × ${p1} = ${show(v)}, which is ${f(v)} ${nearest(un)}.` };
        },
        'pounds-to-euros-calc': (r) => {
          const [cur, rate] = FX(r), P = r.int(1200, 28900) / 100, v = P * rate, R = rd(rate, 1), f = (z) => `${fx(z, 2)} ${cur}`; if (isInt(P * 10) || !messy(v, 2)) return null;
          const x = choose(r, v, 2, f, [['divided-by-rate', P / rate, `This divides by the rate. Each pound is worth more than 1 ${cur === 'euros' ? 'euro' : 'US dollar'}, so multiply.`], ['rounded-the-rate', P * R, `This rounds the rate to ${R}. Use all of ${rate}.`], ['added-rate', P + rate, 'This adds the rate once. Multiply, because every pound changes.'], wrongly(v, 2, (z) => fx(z, 2))]); if (!x) return null;
          return { calc: true, q: `£1 = ${rate} ${cur}.\nChange ${gbp(P)} into ${cur}.\nGive your answer to 2 decimal places.`, a: f(v), x, why: `Every pound gives ${rate} ${cur}. ${fx(P, 2)} × ${rate} = ${show(v)}, which is ${fx(v, 2)} to 2 decimal places.` };
        },
        'euros-to-pounds-calc': (r) => {
          const [cur, rate] = FX(r), E = r.int(23, 480), v = E / rate, R = rd(rate, 1); if (!messy(v, 2)) return null;
          const x = choose(r, v, 2, gbp, [['multiplied-by-rate', E * rate, `This multiplies by the rate. That changes pounds into ${cur}.`], ['rounded-the-rate', E / R, `This rounds the rate to ${R}. Use all of ${rate}.`], ['subtracted-rate', E - rate, 'This takes the rate away once. Divide to change the whole amount.'], wrongly(v, 2, gbp)]); if (!x) return null;
          return { calc: true, q: `£1 = ${rate} ${cur}.\nChange ${E} ${cur} into pounds.${PENNY}`, a: gbp(v), x, why: `Divide by the rate to change back to pounds: ${E} ÷ ${rate} = ${show(v)}, which is ${gbp(v)} to the nearest penny.` };
        },
        'greatest-number-calc': (r) => {
          const t = cupboard(r); if (!t) return null; const { p0, T, H, u, q, most } = t, k = Math.floor(H / T), nm = r.name(), f = (z) => `${z} people`; if (k < 2) return null;
          const x = choose(r, most, 0, f, [['rounded-up', most + 1, `${H} ÷ ${show(u)} is ${show(q)}, so there is not enough for ${most + 1} people. Round down.`], ['whole-recipes', k * p0, `This makes the whole recipe ${k} times. There is enough flour left for more people.`], ['counted-recipes', k, `This is how many times the whole recipe fits. Each recipe feeds ${p0} people.`], ['rounded-up-recipes', (k + 1) * p0, `This makes the whole recipe ${k + 1} times. That needs ${big((k + 1) * T)} g, which is more than ${H} g.`]]); if (!x) return null;
          return { calc: true, q: `A recipe for ${p0} people uses ${T} g of flour. ${nm} has ${n(H / 1000)} kg of flour.\nWhat is the **greatest** number of people the recipe can be made for?`, a: f(most), x, why: `1 person needs ${T} ÷ ${p0} = ${show(u)} g. ${n(H / 1000)} kg is ${H} g, and ${H} ÷ ${show(u)} = ${show(q)}, so round down to ${most}.` };
        },
        'which-calculation': true,
      },
      spot: {
        'multiplied-by-rate-calc': (r) => {
          const [cur, rate] = FX(r), E = r.int(23, 480), v = E / rate, b = E * rate; if (!messy(v, 2) || isInt(F.round(b * 10, 4))) return null;
          return { calc: true, q: `£1 = ${rate} ${cur}. Change ${E} ${cur} into pounds, to the nearest penny.`, lines: [maybe(r, `Each pound is worth ${rate} ${cur}`), [`Number of pounds = ${E} × ${rate}`], `${E} × ${rate} = ${n(F.round(b, 2))}`, `Answer: ${gbp(b)}`], got: gbp(b), a: gbp(v),
            why: `Multiplying changes pounds into ${cur}. To go back to pounds, divide by ${rate}.`, fix: [`${E} ÷ ${rate} = ${show(v)}`, `Answer: ${gbp(v)}`] };
        },
        'rounded-too-soon-calc': (r) => {
          const t = weighed(r); if (!t) return null; const { w, g0, g1, p, u, R, v } = t, P = gbp(p / 100), b = gbp((R * g1) / 100);
          return { calc: true, q: `${g0} g of ${w} costs ${P}. How much does ${g1} g cost, to the nearest penny?`, lines: [maybe(r, 'Find the cost of 1 g first'), [`1 g costs ${P} ÷ ${g0} = £0.0${R}`], `${g1} × £0.0${R} = ${b}`, `Answer: ${b}`], got: b, a: gbp(v),
            why: `The display shows ${show(u / 100)}, so this was rounded too soon. Keep the full number and round only at the end.`, fix: [`1 g costs ${P} ÷ ${g0} = £${show(u / 100)}`, `${P} ÷ ${g0} × ${g1} = ${show(v)}`, `Answer: ${gbp(v)}`] };
        },
        'read-the-display-wrong-calc': (r) => {
          const k = r.int(3, 14), m = r.not(3, 16, [k]), u = r.int(215, 985), c = m * u, v = c / 100, it = r.pick(THINGS2); if (c % 10 || c % 100 === 0 || u % 10 === 0) return null; const b = `£${Math.floor(v)}.0${(c / 10) % 10}`;
          return { calc: true, q: `${k} ${it} cost ${gbp((k * u) / 100)}. How much do ${m} ${it} cost?`, lines: [`1 costs ${gbp((k * u) / 100)} ÷ ${k} = ${gbp(u / 100)}`, maybe(r, `Multiply by ${m} to find the cost of ${m}`), `${m} × ${n(u / 100)} = ${n(v)}`, [`Answer: ${b}`]], got: b, a: gbp(v),
            why: `The 1st decimal place is tens of pence. ${n(v)} means ${Math.floor(v)} pounds and ${((c / 10) % 10) * 10} pence.`, fix: [`${m} × ${n(u / 100)} = ${n(v)}`, `Answer: ${gbp(v)}`] };
        },
        'divided-by-new-number-calc': (r) => {
          const t = recipeOf(r); if (!t) return null; const { w, un, p0, p1, T, v } = t, b = (T / p1) * p0; if (!messy(b, 0) || !messy(T / p1, 2)) return null;
          return { calc: true, q: `A recipe for ${p0} people uses ${T} ${un} of ${w}. How much ${w} is needed for ${p1} people, ${nearest(un)}?`, lines: [[`1 person needs ${T} ÷ ${p1} = ${show(T / p1)} ${un}`], `${show(T / p1)} × ${p0} = ${show(b)}`, `Answer: ${big(rd(b, 0))} ${un}`], got: `${big(rd(b, 0))} ${un}`, a: `${big(rd(v, 0))} ${un}`,
            why: `${T} ${un} is for ${p0} people, so divide by ${p0}. Also, ${p1 > p0 ? 'more people need more' : 'fewer people need less'} ${w}.`, fix: [`1 person needs ${T} ÷ ${p0} = ${show(T / p0)} ${un}`, `${T} ÷ ${p0} × ${p1} = ${show(v)}`, `Answer: ${big(rd(v, 0))} ${un}`] };
        },
        'rounded-up-calc': (r) => {
          const t = cupboard(r); if (!t || t.q - t.most < 0.5) return null; const { p0, T, H, u, q, most } = t, nm = r.name();
          return { calc: true, q: `A recipe for ${p0} people uses ${T} g of flour. ${nm} has ${n(H / 1000)} kg of flour. What is the greatest number of people it can be made for?`, lines: [`1 person needs ${T} ÷ ${p0} = ${show(u)} g`, maybe(r, `${n(H / 1000)} kg = ${H} g`), `${H} ÷ ${show(u)} = ${show(q)}`, [`So there is enough flour for ${most + 1} people`]], got: `${most + 1} people`, a: `${most} people`,
            why: `There is not enough flour for ${most + 1} whole portions. Round down here.`, fix: [`${H} ÷ ${show(u)} = ${show(q)}`, `So there is enough flour for ${most} people`] };
        },
      },
    },
  });

  /* ---------- 7.14.06 Best buys ---------- */
  /** three packs { s: size, v: pence per unit, p: pence }: which is best, and what a pupil who picks another one did */
  const packs = (r, sizes, lo, hi, step) => {
    const S = sizes.slice().sort((a, b) => a - b), v = S.map(() => r.int(lo, hi) * step), o = S.map((s, i) => ({ s, v: v[i], p: s * v[i] })); if (new Set(v).size < 3 || o.some((x) => !isInt(x.p))) return null;
    if (Math.max(...v) > 1.45 * Math.min(...v) || o[0].p >= o[1].p || o[1].p >= o[2].p) return null; // a bigger pack always costs more
    return { o, best: o.reduce((a, b) => (b.v < a.v ? b : a)) };
  };
  const wrongPacks = (t, name, unit) => t.o.filter((x) => x !== t.best).map((x) => (x === t.o[2] ? ['biggest-pack', name(x), `The biggest pack is not always the best value. This one costs ${pm(x.v)} ${unit}.`]
    : x === t.o[0] ? ['lowest-price', name(x), `It costs the least money, but you get less. This one costs ${pm(x.v)} ${unit}.`] : ['wrong-unit-price', name(x), `This one costs ${pm(x.v)} ${unit}, which is not the lowest. Check the price ${unit === 'each' ? 'of one' : unit} for every pack.`]));
  const wt = (s) => (s >= 10 ? n(s / 10) + ' kg' : s * 100 + ' g'); // s in hundreds of grams
  const FOOD = ['cereal', 'pasta', 'rice', 'flour'];
  /** foods and things with a sensible price in pence, per 100 g or each */
  const SHOP = [['pasta', 15, 32], ['rice', 18, 40], ['cereal', 32, 75], ['biscuits', 40, 95], ['cheese', 80, 135], ['coffee', 120, 240]], BULK = [['pasta', 15, 32], ['rice', 18, 40], ['flour', 10, 22], ['cereal', 32, 60], ['cat food', 25, 60]];
  const EACH = [['batteries', 45, 95, [4, 6, 8, 9, 12, 16]], ['tea bags', 2.5, 6, [40, 60, 80, 120, 160, 240]], ['pencils', 18, 45, [6, 8, 9, 12, 15, 24]], ['washing tablets', 17, 35, [12, 18, 26, 34, 45, 60]]];
  const gr = (g) => (g >= 1000 ? `${n(g / 1000)} kg` : `${g} g`), lots = (g) => n(g / 100);
  /** packs with sizes S and a price near lo to hi pence for each unit of per. v = the true unit price. null if a bigger pack costs less, if two unit prices are too close,
      or if the best is not clearly the best: at least 4% lower, and still lower when a pupil rounds unit prices of 10p or more to the nearest penny */
  const shelf = (r, S, lo, hi, per) => {
    const base = r.dec(lo, hi, 2), o = S.map((s) => { const p = tag(r, (s / per) * base * r.dec(0.88, 1.12, 3)); return { s, p, v: (p * per) / s }; }), V = o.map((x) => x.v).sort((a, b) => a - b);
    if (o.some((x, i) => x.p < 60 || !messy(x.v, 1) || (i && x.p <= o[i - 1].p + 20)) || V.some((v, i) => i && (v / V[i - 1] < 1.015 || rd(v, 1) - rd(V[i - 1], 1) < 0.15)) || V[V.length - 1] > 1.3 * V[0] || V[1] < 1.04 * V[0] || (V[0] >= 10 && Math.round(V[1]) === Math.round(V[0]))) return null;
    return { o, best: o.find((x) => x.v === V[0]) };
  };
  const others = (t, name, unit) => t.o.filter((x) => x !== t.best).map((x) => (x === t.o[2] ? ['biggest-pack', name(x), `The biggest pack is not always the best value. This one costs ${d1p(x.v)} ${unit}.`]
    : x === t.o[0] ? ['lowest-price', name(x), `It costs the least money, but you get less. This one costs ${d1p(x.v)} ${unit}.`] : ['wrong-unit-price', name(x), `This one costs ${d1p(x.v)} ${unit}, which is not the lowest. Work out the price ${unit === 'each' ? 'of one' : unit} for every pack.`]));
  const odd100 = (r, lo, hi) => { let g; do { g = r.int(lo, hi) * 10; } while (g % 100 === 0); return g; };
  /** two packs of the same food, small and big */
  const twoPacks = (r, kg) => { const [w, lo, hi] = r.pick(kg ? BULK : SHOP), S = [odd100(r, 17, 48), kg ? r.pick([1050, 1150, 1200, 1250, 1350, 1400, 1600, 1750, 1800, 2250, 2400]) : odd100(r, 52, 95)], t = shelf(r, S, lo, hi, 100); return t && { w, A: t.o[0], B: t.o[1], best: t.best, bad: t.o.find((x) => x !== t.best) }; };
  const per100 = (x) => `${gr(x.s)}: ${x.p} ÷ ${lots(x.s)} = ${show(x.v)}`; // price in pence ÷ lots of 100 g
  const CARE = [['shampoo', 55, 130, [250, 300, 350, 400]], ['hand soap', 40, 90, [225, 240, 250, 350]], ['orange juice', 18, 40, [330, 750, 850, 900]]];
  const FREE = [[2, 3], [2, 3], [3, 4]];
  play('7.14.06', {
    quick: {
      'packs-of-items': (r) => {
        const t = packs(r, r.shuffle([3, 4, 5, 6, 8, 10]).slice(0, 3), 20, 60, 1), item = r.pick(['bread rolls', 'pens', 'pears', 'cans of drink']); if (!t) return null; const name = (x) => `${x.s} for ${F.money(x.p / 100)}`;
        return { q: `A shop sells ${item} in three packs.\nWhich pack is the best value?`, a: name(t.best), x: wrongPacks(t, name, 'each'),
          why: `Price of one: ${t.o.map((x) => `${F.money(x.p / 100)} ÷ ${x.s} = ${pm(x.v)}`).join(', ')}. The lowest is best.` };
      },
      'packs-by-weight': (r) => {
        const t = packs(r, [r.pick([2, 3, 4]), r.pick([5, 6, 8]), r.pick([10, 15, 20])], 10, 30, 2), item = r.pick(FOOD); if (!t) return null; const name = (x) => `${wt(x.s)} for ${F.money(x.p / 100)}`;
        return { q: `A shop sells three packs of ${item}.\nWhich pack is the best value?`, a: name(t.best), x: wrongPacks(t, name, 'per 100 g'),
          why: `Price per 100 g: ${t.o.map((x) => `${wt(x.s)} is ${F.money(x.p / 100)} ÷ ${x.s} = ${pm(x.v)}`).join(', ')}. The lowest is best.` };
      },
      'price-per-100g': (r) => {
        const s = r.pick([3, 4, 5, 6, 8]), v = r.int(11, 30) * 2, p = s * v, item = r.pick(FOOD);
        return { q: `${s * 100} g of ${item} costs ${F.money(p / 100)}.\nWhat is the price per 100 g?`, a: pm(v),
          x: [['divided-by-100', pm(p / 100), `This divides by 100, so it is not the price of 100 g. There are ${s} lots of 100 g in ${s * 100} g.`], ['divided-by-10', pm(p / 10), `This divides by 10. There are only ${s} lots of 100 g in ${s * 100} g.`]],
          why: `${s * 100} g is ${s} lots of 100 g, so ${F.money(p / 100)} ÷ ${s} = ${pm(v)}.` };
      },
      'kilograms': (r) => {
        const s = r.pick([12, 15, 20, 25, 30]), v = r.int(4, 12) * 5, p = s * v, item = r.pick(FOOD); if (p % 10) return null;
        return { q: `${n(s / 10)} kg of ${item} costs ${F.money(p / 100)}.\nWhat is the price per 100 g?`, a: pm(v),
          x: [['price-per-kg', pm(v * 10), `This is the price of 1 kg. There are 10 lots of 100 g in 1 kg.`], ['wrong-conversion', pm(v / 10), `This divides by ${s * 10}. ${n(s / 10)} kg is ${s * 100} g, which is ${s} lots of 100 g.`]],
          why: `${n(s / 10)} kg is ${s * 100} g, which is ${s} lots of 100 g. ${F.money(p / 100)} ÷ ${s} = ${pm(v)}.` };
      },
      'which-comparison': (r) => {
        const k1 = r.int(3, 6), k2 = r.int(7, 12), u1 = r.int(20, 60), u2 = u1 + r.nz(-8, 8), P1 = F.money((k1 * u1) / 100), P2 = F.money((k2 * u2) / 100), item = r.pick(['bread rolls', 'pens', 'pears', 'cans of drink']);
        return { q: `${k1} ${item} cost ${P1}. ${k2} ${item} cost ${P2}.\nWhich calculations help you find the better value?`, a: `${P1} ÷ ${k1} and ${P2} ÷ ${k2}`,
          x: [['compared-totals', `${P2} − ${P1}`, 'This compares the total prices, but the packs have different amounts in them.'], ['multiplied', `${P1} × ${k1} and ${P2} × ${k2}`, 'Multiplying does not give the price of one. Divide the price by the number in the pack.']],
          why: `Dividing gives the price of one in each pack: ${pm(u1)} and ${pm(u2)}. Then you can compare fairly.` };
      },
      'same-value': (r) => {
        const k1 = r.int(3, 6), k2 = r.int(k1 + 2, 12), u = r.int(4, 12) * 5, item = r.pick(['bread rolls', 'pens', 'pears', 'cans of drink']), p = k1 * u; if (k2 % k1 === 0 || k2 * u === p + (k2 - k1) * 100) return null;
        return { q: `${k1} ${item} cost ${F.money(p / 100)}.\nWhat must ${k2} ${item} cost to be the **same value**?`, a: F.money((k2 * u) / 100),
          x: [['added-the-difference', F.money(p / 100 + k2 - k1), `This adds £${k2 - k1} for ${k2 - k1} more, but each one does not cost £1.`], ['doubled', F.money((2 * p) / 100), `Doubling the price is right for ${2 * k1}, not ${k2}.`]],
          why: `One costs ${F.money(p / 100)} ÷ ${k1} = ${pm(u)}. Then ${k2} × ${pm(u)} = ${F.money((k2 * u) / 100)}.` };
      },
      'offer': (r) => {
        const b = r.pick([2, 2, 3]), u = r.int(1, 12) * (b === 2 ? 6 : 12), item = r.pick(['pen', 'yoghurt', 'cookie', 'badge']); if (u < 24 || u > 96) return null;
        return { q: `${item[0].toUpperCase() + item.slice(1)}s cost ${u}p each.\nOffer: buy ${b}, get 1 free.\nWith the offer, how much does each ${item} cost?`, a: pm((u * b) / (b + 1)),
          x: [['ignored-free-one', pm(u), `You pay for ${b} but you get ${b + 1}, so each one costs less than ${u}p.`], ['divided-by-paid', pm(u / b), `This is ${u}p ÷ ${b}. You pay for ${b}, so find the price of ${b} first, then share it by ${b + 1}.`]],
          why: `You pay ${b} × ${u}p, which is ${pm(b * u)}. You get ${b + 1}, and ${b * u} ÷ ${b + 1} = ${(u * b) / (b + 1)}.` };
      },
    },
    spot: {
      'compared-totals': (r) => {
        const k1 = r.int(2, 5), k2 = r.int(6, 10), u2 = r.int(20, 60), u1 = u2 + r.int(2, 10), item = r.pick(['pears', 'bread rolls', 'pens']), P1 = F.money((k1 * u1) / 100), P2 = F.money((k2 * u2) / 100);
        return { q: `Which is better value: ${k1} ${item} for ${P1} or ${k2} ${item} for ${P2}?`, lines: [maybe(r, `${k1} ${item} cost ${P1}`), `${P1} is less than ${P2}`, [`So the pack of ${k1} is better value`]], got: `pack of ${k1}`, a: `pack of ${k2}`,
          why: 'Only the total prices were compared. The packs have different amounts, so find the price of one.', fix: [`${P1} ÷ ${k1} = ${F.money(u1 / 100)} and ${P2} ÷ ${k2} = ${F.money(u2 / 100)}`, `The pack of ${k2} is better value`] };
      },
      'chose-higher': (r) => {
        const s1 = r.pick([2, 3, 4]), s2 = r.pick([5, 6, 8]), v1 = r.int(20, 60), v2 = v1 + r.nz(-9, 9), item = r.pick(FOOD); if (Math.abs(v1 - v2) < 2 || (v1 * s1) >= (v2 * s2)) return null; const hi = v1 > v2 ? s1 : s2, lo = v1 > v2 ? s2 : s1;
        return { q: `Which is better value: ${s1 * 100} g of ${item} for ${F.money((s1 * v1) / 100)} or ${s2 * 100} g for ${F.money((s2 * v2) / 100)}?`, lines: [`${s1 * 100} g: ${F.money((s1 * v1) / 100)} ÷ ${s1} = ${pm(v1)} per 100 g`, `${s2 * 100} g: ${F.money((s2 * v2) / 100)} ÷ ${s2} = ${pm(v2)} per 100 g`, [`The higher price per 100 g is better value`], `Answer: the ${hi * 100} g pack`], got: `${hi * 100} g pack`, a: `${lo * 100} g pack`,
          why: 'A lower price for the same amount is better value, because you pay less.', fix: [`${Math.min(v1, v2)}p is less than ${Math.max(v1, v2)}p`, `The ${lo * 100} g pack is better value`] };
      },
      'kg-to-g': (r) => {
        const S = r.pick([12, 15, 20, 25]), s = r.pick([3, 4, 5]), V = r.int(4, 12) * 5, v = V + r.int(2, 8), P = S * V, item = r.pick(FOOD);
        const L = r.shuffle(['a', 'b']).map((k) => (k === 'a' ? `${s * 100} g: ${F.money((s * v) / 100)} ÷ ${s} = ${pm(v)} per 100 g` : 0));
        return { q: `Which is better value: ${s * 100} g of ${item} for ${F.money((s * v) / 100)} or ${n(S / 10)} kg for ${F.money(P / 100)}?`, lines: [L[0] || null, [`${n(S / 10)} kg = ${S * 10} g`], `${S * 10} g: ${F.money(P / 100)} ÷ ${n(S / 10)} = ${F.money(V / 10)} per 100 g`, L[1] || null, `Better value: the ${s * 100} g pack`], got: `${s * 100} g pack`, a: `${n(S / 10)} kg pack`,
          why: `1 kg is 1000 g, so ${n(S / 10)} kg is ${S * 100} g.`, fix: [`${S * 100} g: ${F.money(P / 100)} ÷ ${S} = ${pm(V)} per 100 g`, `Better value: the ${n(S / 10)} kg pack`] };
      },
      'divided-wrong-way': (r) => {
        const P = r.pick([2, 4, 5]), k = r.pick([5, 8, 10, 16, 20]), one = (100 * P) / k, bad = k / P; if (P >= k || !isInt(one) || one > 80) return null; const j = r.int(3, 6), v = one + r.int(2, 9); if (j >= k) return null; const item = r.pick(['pens', 'bread rolls', 'badges']);
        const L = r.shuffle([`Pack of ${j}: ${F.money((j * v) / 100)} ÷ ${j} = ${pm(v)} each`, [`Pack of ${k}: ${k} ÷ ${P} = ${F.money(bad)} each`]]);
        return { q: `Which is better value: ${j} ${item} for ${F.money((j * v) / 100)} or ${k} ${item} for £${P}?`, lines: [...L, `Better value: the pack of ${j}`], got: `pack of ${j}`, a: `pack of ${k}`,
          why: `The price of one is price ÷ number, not number ÷ price. ${k} ${item} cost only £${P} altogether.`, fix: [`Pack of ${k}: £${P} ÷ ${k} = ${pm(one)} each`, `Better value: the pack of ${k}`] };
      },
      'ignored-free-one': (r) => {
        const u = r.int(5, 15) * 6, o = (2 * u) / 3, v = o + r.int(1, u - o - 1), item = r.pick(['pens', 'yoghurts', 'cookies', 'badges']);
        return { q: `Shop A: ${item} are ${u}p each. Buy 2, get 1 free.\nShop B: ${item} are ${v}p each.\nWhich shop is better value for 3 ${item}?`, lines: r.shuffle([[`Shop A: 3 × ${u}p = ${pm(3 * u)}`], `Shop B: 3 × ${v}p = ${pm(3 * v)}`]).concat(`Shop B is better value`), got: 'Shop B', a: 'Shop A',
          why: `One is free in Shop A, so you pay for only 2.`, fix: [`Shop A: 2 × ${u}p = ${pm(2 * u)}`, `Shop A is better value`] };
      },
    },
    calc: {
      quick: {
        'price-per-100g-calc': (r) => {
          const [w, lo, hi] = r.pick(SHOP), g = odd100(r, 17, 85), p = tag(r, (g / 100) * r.dec(lo, hi, 1)), v = (100 * p) / g, k = Math.round(g / 100), P = gbp(p / 100); if (p < 100 || !messy(v, 1)) return null;
          const x = choose(r, v, 1, d1p, [['rounded-the-amount', p / k, `This divides by ${k}, but ${g} g is ${lots(g)} lots of 100 g. Divide by ${lots(g)}.`], ['divided-wrong-way', g / (p / 100), `This is ${g} ÷ ${fx(p / 100, 2)}, which is amount ÷ price. Find price ÷ amount.`], ['pounds-as-pence', v / 100, `${P} ÷ ${lots(g)} = ${show(v / 100)} is in **pounds**. Multiply by 100 to change it to pence.`], wrongly(v, 1, d1p)]); if (!x) return null;
          return { calc: true, q: `${g} g of ${w} costs ${P}.\nWhat is the price per 100 g?\nGive your answer in pence, to 1 decimal place.`, a: d1p(v), x, why: `${g} g is ${lots(g)} lots of 100 g. ${p}p ÷ ${lots(g)} = ${show(v)}, which is ${d1p(v)} to 1 decimal place.` };
        },
        'kilograms-calc': (r) => {
          const [w, lo, hi] = r.pick(BULK), g = r.int(11, 28) * 100 + 50, p = tag(r, (g / 100) * r.dec(lo, hi, 1)), v = (100 * p) / g, k = Math.floor(g / 100), P = gbp(p / 100), kg = n(g / 1000); if (!messy(v, 1)) return null;
          const lot = (j) => ['rounded-the-amount', p / j, `This divides by ${j}, but ${kg} kg is ${lots(g)} lots of 100 g. Divide by ${lots(g)}.`];
          const x = choose(r, v, 1, d1p, [lot(k), lot(k + 1), ['price-per-kg', v * 10, `This divides by ${kg}, so it is the price of 1 kg. There are 10 lots of 100 g in 1 kg.`], ['pounds-as-pence', v / 100, `${P} ÷ ${lots(g)} = ${show(v / 100)} is in **pounds**. Multiply by 100 to change it to pence.`], wrongly(v, 1, d1p)]); if (!x) return null;
          return { calc: true, q: `${kg} kg of ${w} costs ${P}.\nWhat is the price per 100 g?\nGive your answer in pence, to 1 decimal place.`, a: d1p(v), x, why: `${kg} kg is ${g} g, which is ${lots(g)} lots of 100 g. ${p}p ÷ ${lots(g)} = ${show(v)}, which is ${d1p(v)} to 1 decimal place.` };
        },
        'packs-of-items-calc': (r) => {
          const [w, lo, hi, S] = r.pick(EACH), t = shelf(r, r.shuffle(S).slice(0, 3).sort((a, b) => a - b), lo, hi, 1), want = r.int(0, 2); if (!t || t.best !== t.o[want]) return null; const name = (x) => `${x.s} for ${pm(x.p)}`;
          return { calc: true, q: `A shop sells ${w} in three packs.\nWhich pack is the best value?`, a: name(t.best), x: others(t, name, 'each'), why: `The price of one, to 1 decimal place, is ${t.o.map((x) => `${d1p(x.v)} in the pack of ${x.s}`).join(', ')}. The lowest is best.` };
        },
        'packs-by-weight-calc': (r) => {
          const [w, lo, hi] = r.pick(BULK), S = [odd100(r, 25, 48), odd100(r, 52, 95), r.pick([1050, 1150, 1200, 1250, 1350, 1400, 1600, 1750, 1800, 2250, 2400])], t = shelf(r, S, lo, hi, 100), want = r.int(0, 2); if (!t || t.best !== t.o[want]) return null; const name = (x) => `${gr(x.s)} for ${pm(x.p)}`;
          return { calc: true, q: `A shop sells three packs of ${w}.\nWhich pack is the best value?`, a: name(t.best), x: others(t, name, 'per 100 g'), why: `The price per 100 g, to 1 decimal place, is ${t.o.map((x) => `${d1p(x.v)} in the ${gr(x.s)} pack`).join(', ')}. The lowest is best.` };
        },
        'offer-calc': (r) => {
          const [w, lo, hi, S] = r.pick(CARE), ml = r.pick(S), [b, c] = r.pick(FREE), p = tag(r, (ml / 100) * r.dec(lo, hi, 1)), v = (100 * b * p) / (c * ml), P = gbp(p / 100); if (p < 100 || !messy(v, 1)) return null;
          const x = choose(r, v, 1, d1p, [['ignored-the-offer', (100 * p) / ml, `This is the price per 100 ml without the offer. You pay for ${b} but you get ${c}.`], ['paid-for-one', (100 * p) / (c * ml), `This uses the price of 1 bottle, but you pay for ${b}.`], wrongly(v, 1, d1p)]); if (!x) return null;
          return { calc: true, q: `${String(ml)[0] === '8' ? 'An' : 'A'} ${ml} ml bottle of ${w} costs ${P}.\nOffer: ${c} bottles for the price of ${b}.\nWith the offer, what is the price per 100 ml?\nGive your answer in pence, to 1 decimal place.`, a: d1p(v), x, why: `You pay ${b} × ${P} = ${gbp((b * p) / 100)} and you get ${c} × ${ml} = ${c * ml} ml. ${b * p}p ÷ ${lots(c * ml)} = ${show(v)}, which is ${d1p(v)} to 1 decimal place.` };
        },
        'same-value-calc': (r) => {
          const [w, lo, hi] = r.pick(SHOP), g0 = odd100(r, 17, 60), g1 = odd100(r, 17, 95), p = tag(r, (g0 / 100) * r.dec(lo, hi, 1)), u = (100 * p) / g0, v = (p * g1) / g0 / 100, U = Math.round(u), P = gbp(p / 100), d = Math.abs(g1 - g0); if (p < 100 || d < 50 || !messy(v, 2)) return null;
          const x = choose(r, v, 2, gbp, [['rounded-too-soon', (U * g1) / 10000, `This rounds the price per 100 g to ${pm(U)}. The display shows ${show(u)} pence. Round only at the end.`], ['numbers-swapped', ((p / g1) * g0) / 100, `This is ${P} ÷ ${g1} × ${g0}. The ${P} is for ${g0} g, so divide by ${g0} first.`], ['added-the-difference', (p + g1 - g0) / 100, `This ${g1 > g0 ? 'adds' : 'takes off'} ${pm(d)} for ${d} g ${g1 > g0 ? 'more' : 'less'}, but 1 g does not cost 1p.`]]); if (!x) return null;
          return { calc: true, q: `${g0} g of ${w} costs ${P}.\nWhat must ${g1} g cost to be the **same value**?${PENNY}`, a: gbp(v), x, why: `${P} ÷ ${g0} × ${g1} = ${show(v)}, which is ${gbp(v)} to the nearest penny.` };
        },
        'which-comparison': true,
      },
      spot: {
        'divided-wrong-way-calc': (r) => {
          const t = twoPacks(r, false); if (!t) return null; const { w, A, B, best, bad } = t, q = (x) => (100 * x.s) / x.p; if (fx(q(A), 1) === fx(q(B), 1)) return null;
          return { calc: true, q: `Which is better value: ${gr(A.s)} of ${w} for ${pm(A.p)} or ${gr(B.s)} for ${pm(B.p)}?`, lines: [maybe(r, 'The lower price for 1 g is better value'), ['Price for 1 g = amount ÷ price'], ...[A, B].map((x) => `${gr(x.s)}: ${x.s} ÷ ${fx(x.p / 100, 2)} = ${show(q(x))}`), `Lower number: the ${gr(bad.s)} pack`], got: `${gr(bad.s)} pack`, a: `${gr(best.s)} pack`,
            why: 'The price for 1 g is price ÷ amount. Amount ÷ price tells you how many grams you get for £1.', fix: [...[A, B].map((x) => `${per100(x)}, so ${d1p(x.v)} per 100 g`), `Better value: the ${gr(best.s)} pack`] };
        },
        'chose-higher-calc': (r) => {
          const t = twoPacks(r, r.chance(0.5)); if (!t) return null; const { w, A, B, best, bad } = t;
          return { calc: true, q: `Which is better value: ${gr(A.s)} of ${w} for ${pm(A.p)} or ${gr(B.s)} for ${pm(B.p)}?`, lines: [maybe(r, 'Find the price per 100 g in pence'), ...[A, B].map((x) => per100(x)), [`Better value: the ${gr(bad.s)} pack`]], got: `${gr(bad.s)} pack`, a: `${gr(best.s)} pack`,
            why: `The ${gr(bad.s)} pack has the higher price per 100 g. A lower price for the same amount is better value.`, fix: [`${d1p(best.v)} per 100 g is less than ${d1p(bad.v)} per 100 g`, `Better value: the ${gr(best.s)} pack`] };
        },
        'kg-to-g-calc': (r) => {
          const t = twoPacks(r, true); if (!t || t.best !== t.B || Math.abs(t.A.s - t.B.s / 10) < 30) return null; const { w, A, B } = t, s = B.s / 10, first = r.chance(0.5), L = `${per100(A)}p per 100 g`;
          return { calc: true, q: `Which is better value: ${gr(A.s)} of ${w} for ${pm(A.p)} or ${gr(B.s)} for ${pm(B.p)}?`, lines: [first ? L : null, [`${gr(B.s)} = ${n(s)} g`], `${n(s)} g: ${B.p} ÷ ${n(s / 100)} = ${show(10 * B.v)}p per 100 g`, first ? null : L, `Better value: the ${gr(A.s)} pack`], got: `${gr(A.s)} pack`, a: `${gr(B.s)} pack`,
            why: `1 kg is 1000 g, so ${gr(B.s)} is ${B.s} g.`, fix: [`${per100(A)}, so ${d1p(A.v)} per 100 g`, `${B.s} g: ${B.p} ÷ ${lots(B.s)} = ${show(B.v)}, so ${d1p(B.v)} per 100 g`, `Better value: the ${gr(B.s)} pack`] };
        },
        'pounds-as-pence-calc': (r) => {
          const t = twoPacks(r, true); if (!t || t.best !== t.A || t.A.p > 99 || t.B.p < 100) return null; const { w, A, B } = t;
          return { calc: true, q: `Which is better value: ${gr(A.s)} of ${w} for ${A.p}p or ${gr(B.s)} for ${pm(B.p)}?`, lines: [`${gr(A.s)}: ${A.p} ÷ ${lots(A.s)} = ${show(A.v)}p per 100 g`, maybe(r, `${gr(B.s)} is ${lots(B.s)} lots of 100 g`), [`${gr(B.s)}: ${fx(B.p / 100, 2)} ÷ ${lots(B.s)} = ${show(B.v / 100)}p per 100 g`], `Better value: the ${gr(B.s)} pack`], got: `${gr(B.s)} pack`, a: `${gr(A.s)} pack`,
            why: `${gbp(B.p / 100)} was typed in pounds, so ${show(B.v / 100)} is in pounds, not pence.`, fix: [`${gr(B.s)}: ${B.p} ÷ ${lots(B.s)} = ${show(B.v)}, so ${d1p(B.v)} per 100 g`, `${d1p(A.v)} is less than ${d1p(B.v)}`, `Better value: the ${gr(A.s)} pack`] };
        },
        'ignored-the-offer-calc': (r) => {
          const [w, lo, hi, S] = r.pick(CARE), ml = r.pick(S), [b, c] = r.pick(FREE), p = tag(r, (ml / 100) * r.dec(lo, hi, 1)), v = (100 * b * p) / (c * ml), full = (100 * p) / ml, M2 = r.pick([400, 500, 600, 750, 950, 1200].filter((z) => z > ml)), p2 = tag(r, (M2 / 100) * v * r.dec(1.04, 1.25, 2)), v2 = (100 * p2) / M2; if (p < 100 || p2 < p + 30 || v2 < v * 1.04 || v2 > full * 0.95 || !messy(v, 1) || !messy(v2, 1) || !messy(full, 1)) return null; const T = c * ml;
          return { calc: true, q: `Shop A: ${ml} ml of ${w} for ${gbp(p / 100)}. Offer: ${c} bottles for the price of ${b}.\nShop B: ${M2} ml for ${gbp(p2 / 100)}.\nWhich shop is better value if you buy ${c} bottles in Shop A?`, lines: [[`Shop A: you pay ${c} × ${gbp(p / 100)} = ${gbp((c * p) / 100)}`], `Shop A: ${c * p} ÷ ${lots(T)} = ${show(full)}p per 100 ml`, `Shop B: ${p2} ÷ ${lots(M2)} = ${show(v2)}p per 100 ml`, 'Better value: Shop B'], got: 'Shop B', a: 'Shop A',
            why: `With the offer you get ${c} bottles but you pay for only ${b}.`, fix: [`Shop A: you pay ${b} × ${gbp(p / 100)} = ${gbp((b * p) / 100)}`, `Shop A: ${b * p} ÷ ${lots(T)} = ${show(v)}, so ${d1p(v)} per 100 ml`, `${d1p(v)} is less than ${d1p(v2)}, so Shop A is better value`] };
        },
        'rounded-too-soon-calc': (r) => {
          const [w, lo, hi] = r.pick(SHOP), S = [odd100(r, 17, 48), odd100(r, 52, 95)], base = r.dec(lo, hi, 2), [A, B] = S.map((s) => { const p = tag(r, (s / 100) * base); return { s, p, v: (100 * p) / s }; }), R = Math.round(A.v); if (A.p < 100 || Math.round(B.v) !== R || Math.abs(rd(A.v, 1) - rd(B.v, 1)) < 0.45 || !messy(A.v, 1) || !messy(B.v, 1)) return null; const best = A.v < B.v ? A : B;
          return { calc: true, q: `Which is better value: ${gr(A.s)} of ${w} for ${pm(A.p)} or ${gr(B.s)} for ${pm(B.p)}?`, lines: [...[A, B].map((x) => per100(x)), [`Both are ${R}p, so the price per 100 g is the same`], 'Answer: they are the same value'], got: 'the same value', a: `${gr(best.s)} pack`,
            why: `${show(A.v)} and ${show(B.v)} are different. Rounding to the nearest penny hides the difference.`, fix: [`${d1p(best.v)} per 100 g is less than ${d1p(best === A ? B.v : A.v)} per 100 g`, `Better value: the ${gr(best.s)} pack`] };
        },
      },
    },
  });
})();
