/* Quick test and Spot the mistake · Year 7 · Unit 7.15 Time, Distance and Speed */
(function () {
  const { play, maybe, fmt: F } = RS;
  const n = F.n;
  const big = (v) => n(v, { sep: v >= 10000 });
  const raw = (a, b) => '{' + a + '|' + b + '}';
  const dp = (v, k) => Math.abs(v * 10 ** k - Math.round(v * 10 ** k)) < 1e-7; // stops within k decimal places
  const N = (v) => n(F.round(v, 4));

  /* ---------- helpers ---------- */
  /** minutes → "2 h 30 min" */
  const hm = (min) => { const h = Math.floor(min / 60), m = min % 60; return (h ? h + ' h' : '') + (h && m ? ' ' : '') + (m || !h ? m + ' min' : ''); };
  /** minutes → hours as a decimal: 2.6 */
  const hrs = (min) => N(min / 60);
  /** the usual mistake: 2 h 36 min read as 2.36 */
  const dot = (min) => Math.floor(min / 60) + (min % 60) / 100;
  /** minutes said both ways, once only when they are the same: "30 min, which is 0.5 h" or "1 h" */
  const both = (min) => (min % 60 ? `${hm(min)}, which is ${hrs(min)} h` : `${min / 60} h`);
  const clock = (min) => { min = ((min % 1440) + 1440) % 1440; return Math.floor(min / 60) + ':' + String(min % 60).padStart(2, '0'); };
  const mins = (v) => n(v) + (v === 1 ? ' minute' : ' minutes');
  const hours = (v) => n(v) + (v === 1 ? ' hour' : ' hours');

  /* ---------- helpers for the calculator game ---------- */
  /** what the calculator shows: 2.4, or 2.616… when it does not stop within 3 decimal places */
  const disp = (v) => (dp(v, 3) ? N(v) : (Math.floor(v * 1000 + 1e-7) / 1000).toFixed(3) + '…');
  /** to 1 decimal place */
  const one = (v) => n(F.round(v, 1));
  /** every value has a true digit after the point to 1 d.p. (no 13.0) and is not close to halfway; the first one, the answer, really needs rounding */
  const ok1 = (...vs) => !dp(vs[0], 1) && vs.every((v) => F.round(v, 1) % 1 !== 0 && Math.abs(((v * 10) % 1) - 0.5) > 0.02);
  const apart = (a, b, g) => Math.abs(a - b) >= g;
  const DP1 = 'Give your answer to 1 decimal place.';
  /** two of the listed mistakes; if fewer than two fit the numbers, the options come out equal and the question is rolled again */
  const two = (r, list) => { const l = list.filter(Boolean); return l.length < 2 ? [['', '', ''], ['', '', '']] : r.shuffle(l).slice(0, 2); };
  /** two mistakes from [tag, text, feedback, value]: half the time both on the same side of the answer a, so the answer is not always the middle one */
  const sided = (r, a, list) => {
    const l = list.filter(Boolean), lo = l.filter((x) => x[3] < a), hi = l.filter((x) => x[3] > a), same = [lo, hi].filter((g) => g.length > 1), mixed = lo.length && hi.length;
    if (!same.length && !mixed) return [['', '', ''], ['', '', '']];
    return (same.length && (!mixed || r.chance(0.5)) ? r.shuffle(r.pick(same)).slice(0, 2) : [r.pick(lo), r.pick(hi)]).map((x) => x.slice(0, 3));
  };
  /** dividing by 1.5 or 2.5 on paper: "180 ÷ 2.5 = 72 (double both: 360 ÷ 5)" */
  const div = (D, T) => `${n(D)} ÷ ${n(T)} = ${N(D / T)}` + (dp(T, 0) ? '' : ` (double both: ${n(2 * D)} ÷ ${n(2 * T)})`);
  /** a time in quarter hours, for finding a speed by scaling: "2 h 15 min is 9 quarter hours. 189 ÷ 9 = 21 km in each quarter hour, and 21 × 4 = 84." */
  const scale = (T, D, say = hm(T)) => { const [k, per, w] = T % 30 ? [T / 15, 4, 'quarter'] : [T / 30, 2, 'half']; if (k === 1) return `${say} is half an hour, so double the distance: ${n(D)} × 2 = ${N(2 * D)}.`; return `${say} is ${k} ${w} hours. ${n(D)} ÷ ${k} = ${N(D / k)} km in each ${w} hour, and ${N(D / k)} × ${per} = ${N((D * 60) / T)}.`; };
  const cash = (v) => F.money(F.round(v, 2));
  /** seconds → "3 min 54 s" */
  const ms = (x) => { const a = Math.floor(x / 60), b = x % 60; return a + ' min' + (b ? ' ' + b + ' s' : ''); };

  /* ---------- 7.15.01 Minutes as fractions and decimals of an hour ---------- */
  play('7.15.01', {
    quick: {
      'minutes-to-fraction': (r) => {
        const m = r.pick([5, 10, 12, 15, 20, 24, 25, 35, 36, 40, 45, 48, 50, 55]);
        return { q: `Write ${m} minutes as a fraction of an hour, in its simplest form.`, a: `${F.frac(m, 60)} hour`,
          x: [['out-of-100', `${F.frac(m, 100)} hour`, `This is ${raw(m, 100)} in its simplest form. An hour is 60 minutes, not 100.`], ['minutes-as-denominator', `${raw(1, m)} hour`, `The ${m} should be on the top: ${m} minutes out of 60.`]],
          why: `There are 60 minutes in an hour. ${raw(m, 60)} = ${F.frac(m, 60)}.` };
      },
      'minutes-to-decimal': (r) => {
        const m = r.pick([6, 12, 18, 24, 36, 42, 48, 54, 15, 45, 9, 27]);
        return { q: `Write ${m} minutes as a decimal of an hour.`, a: `${hrs(m)} h`,
          x: [['minutes-as-decimal', `${n(m / 100)} h`, `This is ${m} ÷ 100. An hour is 60 minutes, so divide by 60.`], ['divided-by-10', `${n(m / 10)} h`, `This is ${m} ÷ 10. Divide by 60 to change minutes to hours.`]],
          why: `Divide by 60: ${m} ÷ 60 = ${hrs(m)}.` };
      },
      'decimal-to-minutes': (r) => {
        const d = r.int(1, 9), e = r.pick([0, 0, 5]), v = d * 10 + e, a = (v * 60) / 100; // 0.4 h or 0.45 h
        return { q: `Write ${n(v / 100)} hours in minutes.`, a: `${n(a)} min`,
          x: [['decimal-as-minutes', `${v} min`, `The digits after the point are not minutes. An hour has 60 minutes, not 100.`], e ? ['multiplied-by-10', `${n(v / 10)} min`, `This is ${n(v / 100)} × 10. An hour has 60 minutes, so multiply by 60.`] : ['tenths-as-minutes', `${d} min`, `The ${d} means ${d === 1 ? '1 tenth' : d + ' tenths'} of an hour, not ${mins(d)}.`]],
          why: `Multiply by 60: ${n(v / 100)} × 60 = ${n(a)}.` };
      },
      'hours-and-minutes-to-decimal': (r) => {
        const h = r.int(1, 5), j = r.pick([1, 2, 3, 4, 6, 7, 8, 9]), m = j * 6;
        return { q: `Write ${h} h ${m} min as a decimal number of hours.`, a: `${h}.${j} hours`,
          x: [['minutes-as-decimal', `${n(h + m / 100)} hours`, `${n(m / 100)} hours is not ${m} minutes. Divide the minutes by 60.`], j === 1 || (j < 5 && r.chance(0.6)) ? ['divided-by-10', `${n(h + m / 10)} hours`, `This adds ${m} ÷ 10. There are 60 minutes in an hour, so divide by 60.`]
            : ['minutes-as-decimal-rounded', `${n(h + Math.round(m / 10) / 10)} hours`, `This uses 0.${String(m).padStart(2, '0')} rounded to 1 decimal place. Divide the minutes by 60.`]],
          why: `${m} ÷ 60 = 0.${j}, and ${h} + 0.${j} = ${h}.${j}.` };
      },
      'decimal-to-hours-and-minutes': (r) => {
        const h = r.int(1, 5), j = r.pick([1, 2, 3, 4, 6, 7, 8, 9]), m = j * 6; if (j > 5) { // 0.7 read as 70 minutes is 1 h 10 min
          return { q: `A journey takes ${h}.${j} hours. Write this in hours and minutes.`, a: `${h} h ${m} min`,
            x: [['tenths-as-minutes', `${h} h ${j} min`, `The 0.${j} is part of an hour, not ${mins(j)}.`], ['decimal-as-minutes', `${hm(h * 60 + j * 10)}`, `This uses ${j}0 minutes for 0.${j} of an hour. An hour has 60 minutes, not 100.`]],
            why: `Multiply the decimal part by 60: 0.${j} × 60 = ${m}.` };
        }
        return { q: `A journey takes ${h}.${j} hours. Write this in hours and minutes.`, a: `${h} h ${m} min`,
          x: [['tenths-as-minutes', `${h} h ${j} min`, `The 0.${j} is part of an hour, not ${mins(j)}.`], ['decimal-as-minutes', `${h} h ${j}0 min`, `0.${j} of an hour is not ${j}0 minutes. An hour has 60 minutes, not 100.`]],
          why: `Multiply the decimal part by 60: 0.${j} × 60 = ${m}.` };
      },
      'longest-time': (r) => {
        const h = r.int(1, 3), d = r.int(3, 9), A = 60 * h + 6 * d, B = 60 * h + r.int(2, 11) * 5, C = 60 * h + r.int(3, 12) * 5;
        const all = [['decimal', `${h}.${d} hours`, A], ['hours-and-minutes', hm(B), B], ['minutes', `${C} minutes`, C]].sort((x, y) => y[2] - x[2]); if (all[0][2] - all[1][2] < 2 || all[1][2] - all[2][2] < 2 || all[0][2] - all[2][2] > 35) return null;
        if (all[0][0] === 'decimal' && r.chance(0.7)) return null; // the decimal looks longer than it is, so it is usually a wrong answer
        const say = (x) => (x[0] === 'minutes' ? x[1] : `${x[1]} is ${x[2]} minutes`);
        return { q: 'Which is the longest time?', a: all[0][1],
          x: [1, 2].map((i) => ['chose-' + all[i][0], all[i][1], all[i][0] === 'decimal' ? `0.${d} of an hour is ${6 * d} minutes, not ${d}0 minutes.` : all[i][0] === 'minutes' ? `Change the other times to minutes to compare them with ${C} minutes.` : `This is ${B} minutes, which is not the longest.`]),
          why: `Change them all to minutes: ${all.map(say).join(', ')}.` };
      },
      'pay-on-paper': (r) => {
        const rate = r.int(3, 6) * 4, h = r.int(1, 4), m = r.pick([15, 30, 45]), T = 60 * h + m;
        return { q: `A gardener is paid £${rate} for each hour.\nHow much is the pay for ${hm(T)}?`, a: F.money((rate * T) / 60),
          x: sided(r, (rate * T) / 60, [['minutes-as-decimal', F.money(rate * dot(T)), `This is ${rate} × ${n(dot(T))}. But ${hm(T)} is ${hrs(T)} hours.`, rate * dot(T)], ['minutes-as-pence', F.money(rate * h + m / 100), `This pays for ${hours(h)} and then adds ${m}p. Each minute is not worth 1p.`, rate * h + m / 100],
            ['extra-whole-hour', F.money(rate * (h + 1)), `This pays for ${h + 1} whole hours. The ${m} minutes are only ${F.frac(m, 60)} of an hour.`, rate * (h + 1)]]),
          why: `${hm(T)} = ${hrs(T)} hours, and ${rate} × ${hrs(T)} = ${n((rate * T) / 60)}.` };
      },
    },
    spot: {
      'decimal-as-minutes': (r) => {
        const h = r.int(1, 6), j = r.int(1, 5), m = 6 * j;
        return { q: `Write ${h}.${j} hours in hours and minutes.`, lines: [`${h}.${j} hours is ${h === 1 ? '1 hour' : h + ' hours'} and 0.${j} of an hour`, [`0.${j} of an hour = ${j}0 minutes`], maybe(r, `Put them together`), `Answer: ${h} h ${j}0 min`], got: `${h} h ${j}0 min`, a: `${h} h ${m} min`,
          why: `An hour has 60 minutes, not 100. Multiply 0.${j} by 60.`, fix: [`0.${j} × 60 = ${m} minutes`, `Answer: ${h} h ${m} min`] };
      },
      'out-of-100': (r) => {
        const m = r.pick([10, 12, 15, 20, 24, 35, 36, 40, 45, 48, 50, 55]);
        return { q: `Write ${m} minutes as a fraction of an hour, in its simplest form.`, lines: [[`${m} minutes = ${raw(m, 100)} of an hour`], maybe(r, `Divide the top and bottom by ${F.gcd(m, 100)}`), `${raw(m, 100)} = ${F.frac(m, 100)}`, `Answer: ${F.frac(m, 100)} hour`], got: F.frac(m, 100), a: F.frac(m, 60),
          why: 'An hour is 60 minutes, so the denominator should be 60, not 100.', fix: [`${m} minutes is ${raw(m, 60)} of an hour`, `${raw(m, 60)} = ${F.frac(m, 60)}`] };
      },
      'recurring-cut-short': (r) => {
        const h = r.int(1, 7), t = r.int(1, 2), m = 20 * t, f = raw(t, 3), d = t === 1 ? 3 : 6;
        return { q: `Write ${h} h ${m} min as an exact number of hours.`, lines: [`${m} minutes is ${raw(m, 60)} of an hour`, `${raw(m, 60)} = ${f}`, [`${f} = 0.${d}`], maybe(r, `Add the ${h === 1 ? 'whole hour' : 'whole hours'}`), `Answer: ${h}.${d} hours`], got: `${h}.${d} hours`, a: `${h}${f} hours`,
          why: `${f} is 0.${d}${d}${d}…, and the ${d} goes on for ever. 0.${d} is not exact, so use the fraction.`, fix: [`${m} minutes is ${f} of an hour`, `Answer: ${h}${f} hours`] };
      },
      'total-over-60-minutes': (r) => {
        const h1 = r.int(1, 3), h2 = r.int(1, 3), m1 = r.pick([25, 35, 40, 45, 50, 55]), m2 = r.pick([25, 35, 40, 45, 50, 55]), M = m1 + m2, H = h1 + h2; if (M <= 60 || M >= 100 || (M - 60) % 3) return null; const T = 60 * H + M;
        return { q: `Work out ${hm(60 * h1 + m1)} + ${hm(60 * h2 + m2)}. Give your answer in hours, as a decimal.`, lines: [`Hours: ${h1} + ${h2} = ${H}`, `Minutes: ${m1} + ${m2} = ${M}`, maybe(r, `That is ${H} h and ${M} min`), [`${H} h and ${M} min = ${H}.${M} hours`]].map((l) => (Array.isArray(l) ? [l[0].replace(/(\.\d)0 hours/, '$1 hours')] : l)), got: `${n(H + M / 100)} hours`, a: `${hrs(T)} hours`,
          why: `${M} minutes is more than 1 hour. It is 1 h ${M - 60} min.`, fix: [`${H} h and ${M} min is ${hm(T)}`, `${M - 60} ÷ 60 = ${hrs(M - 60)}`, `Answer: ${hrs(T)} hours`] };
      },
      'pay-minutes-as-decimal': (r) => {
        const rate = r.int(3, 6) * 4, h = r.int(1, 4), m = r.pick([15, 30, 45]), T = 60 * h + m;
        return { q: `A gardener is paid £${rate} for each hour. How much is the pay for ${hm(T)}?`, lines: [maybe(r, 'Change the time to hours'), [`${hm(T)} = ${n(dot(T))} hours`], `${rate} × ${n(dot(T))} = ${N(rate * dot(T))}`, `Pay: ${F.money(rate * dot(T))}`], got: F.money(rate * dot(T)), a: F.money((rate * T) / 60),
          why: `${m} minutes is not ${n(m / 100)} of an hour. It is ${F.frac(m, 60)} of an hour.`, fix: [`${m} minutes = ${F.frac(m, 60)} hour, so ${hm(T)} = ${hrs(T)} hours`, `${rate} × ${hrs(T)} = ${N((rate * T) / 60)}`, `Pay: ${F.money((rate * T) / 60)}`] };
      },
    },
    calc: {
      quick: {
        'pay': (r) => {
          const rate = r.int(57, 90) / 5, h = r.int(1, 4), m = r.int(7, 53), T = 60 * h + m, v = (rate * T) / 60, t = F.round(T / 60, 1); if (m % 5 === 0 || Math.abs(((v * 100) % 1) - 0.5) < 0.05) return null;
          return { calc: true, q: `A gardener is paid ${F.money(rate)} for each hour.\nHow much is the pay for ${hm(T)}, to the nearest penny?`, a: cash(v),
            x: sided(r, v, [['minutes-as-decimal', cash(rate * dot(T)), `This is ${F.money(rate)} × ${n(dot(T))}. But ${hm(T)} is ${disp(T / 60)} hours.`, rate * dot(T)], ['minutes-as-pence', cash(rate * h + m / 100), `This pays for ${hours(h)} and then adds ${m}p. Each minute is not worth 1p.`, rate * h + m / 100],
              m % 6 && rate * t > v + 0.2 && ['rounded-too-soon', cash(rate * t), `This rounds the time to ${n(t)} hours first. Use the whole display, and round only at the end.`, rate * t],
              m > 30 && ['divided-wrong-way', cash(rate * (h + 60 / m)), `This uses 60 ÷ ${m} for the minutes. ${m} minutes is less than 1 hour, so work out ${m} ÷ 60.`, rate * (h + 60 / m)]]),
            why: `${m} ÷ 60 = ${disp(m / 60)}, so the time is ${disp(T / 60)} hours. Multiply this by ${F.money(rate)}, and round only at the end.` };
        },
        'time-to-2-decimal-places': (r) => {
          const h = r.int(1, 5), m = r.int(7, 59), t = h + m / 60; if (m % 3 === 0 || m % 10 === 0) return null; // the decimal does not stop
          const cut = Math.floor((m / 60) * 100 + 1e-7) / 100, up = F.round(m / 60, 2) > cut; if (m < 31 && !up) return null; // needs two mistakes to choose from
          return { calc: true, q: `Write ${h} h ${m} min as a decimal number of hours, to 2 decimal places.`, a: `${(F.round(t, 2)).toFixed(2)} hours`,
            x: two(r, [['minutes-as-decimal', `${(h + m / 100).toFixed(2)} hours`, `${n(m / 100)} hours is not ${m} minutes. Work out ${m} ÷ 60.`], m > 30 && ['divided-wrong-way', `${(h + F.round(60 / m, 2)).toFixed(2)} hours`, `This adds 60 ÷ ${m}. ${m} minutes is less than 1 hour, so work out ${m} ÷ 60.`],
              up && ['cut-off', `${(h + cut).toFixed(2)} hours`, `The calculator shows ${disp(t)}. The next digit is 6, so round up.`]]),
            why: `${m} ÷ 60 = ${disp(m / 60)}. Add the ${hours(h)}: ${disp(t)}, which rounds to ${F.round(t, 2).toFixed(2)}.` };
        },
        'read-the-display': (r) => {
          const h = r.int(1, 4), m = r.int(7, 35); if (m % 3 === 0 || m % 10 === 0) return null;
          const t = h + m / 60, two2 = Math.floor((m / 60) * 100 + 1e-7), soon = F.round(t, 1), d = Math.floor(m / 6);
          return { calc: true, q: `A time in hours is ${disp(t)} on a calculator.\nWrite this in hours and minutes, to the nearest minute.`, a: `${h} h ${m} min`,
            x: two(r, [['decimal-as-minutes', `${h} h ${two2} min`, `The digits after the point are not minutes. Multiply the decimal part by 60.`], ['tenths-as-minutes', `${h} h ${d} min`, `The ${d} after the point means ${d === 1 ? '1 tenth' : d + ' tenths'} of an hour, not ${mins(d)}.`],
              ['rounded-too-soon', hm(Math.round(soon * 60)), `This rounds the time to ${n(soon)} hours first. Use the whole display, and round only at the end.`]]),
            why: `Take away the ${hours(h)}, then multiply by 60: ${disp(m / 60)} × 60 is ${m} minutes.` };
        },
        'total-of-mixed-times': (r) => {
          const h = r.int(1, 3), k = 2 * r.int(0, 9) + 1, t1 = 60 * h + 3 * k, t2 = 3 * r.int(7, 19), T = t1 + t2, H = Math.floor(T / 60), part = F.round((T % 60) / 0.6, 0); if (3 * k + t2 <= 60 || part >= 60) return null;
          return { calc: true, q: `${r.name()} practises for ${hrs(t1)} hours on Monday and ${t2} minutes on Tuesday.\nFind the total time in hours and minutes.`, a: hm(T),
            x: sided(r, T, [['decimal-as-minutes', hm(60 * h + 5 * k + t2), `This uses ${h} h ${5 * k} min for Monday. But ${hrs(t1)} hours is ${hm(t1)}.`, 60 * h + 5 * k + t2], ['total-decimal-as-minutes', hm(60 * H + part), `The total is ${hrs(T)} hours. The digits after the point are not minutes.`, 60 * H + part], ['lost-the-hour', hm(T - 60), `${3 * k} + ${t2} = ${3 * k + t2} minutes, which is more than 1 hour. The extra hour was not added.`, T - 60]]),
            why: `${hrs(t1)} hours is ${hm(t1)}. Add ${t2} minutes to get ${hm(T)}.` };
        },
        'seconds-to-hours': (r) => {
          const m = 3 * r.int(3, 19), s = 60 * m; if (m === 30) return null;
          return { calc: true, q: `Write ${s} seconds in hours, as a decimal.`, a: `${hrs(m)} h`,
            x: [['minutes-as-decimal', `${n(m / 100)} h`, `${s} seconds is ${m} minutes, but ${m} minutes is not ${n(m / 100)} of an hour. Divide by 60 again.`], r.pick([['only-divided-by-60', `${m} h`, `This is ${s} ÷ 60, which is the number of **minutes**. Divide by 60 again.`], ['hour-as-360-seconds', `${n(m / 6)} h`, `This is ${s} ÷ 360. But 60 × 60 is 3600, not 360.`]])],
            why: `1 hour is 60 × 60 = 3600 seconds, and ${s} ÷ 3600 = ${hrs(m)}.` };
        },
        'which-keys': (r) => {
          const h = r.int(2, 6), m = r.int(11, 58); if (m % 10 === 0) return null;
          return { q: `Which calculation changes ${h} h ${m} min into hours?`, a: `${h} + ${m} ÷ 60`,
            x: two(r, [['minutes-as-decimal', `${h} + ${m} ÷ 100`, 'An hour has 60 minutes, not 100.'], ['divided-the-hours-too', `(${h} + ${m}) ÷ 60`, `This divides the ${h} by 60 too. The ${h} is already in hours.`], ['divided-wrong-way', `${h} + 60 ÷ ${m}`, `${m} minutes is ${raw(m, 60)} of an hour, so work out ${m} ÷ 60.`]]),
            why: `Only the minutes need changing: ${m} ÷ 60. Then add the ${h} hours.` };
        },
      },
      spot: {
        'minutes-as-decimal': (r) => {
          const rate = r.int(23, 36) / 2, h = r.int(1, 4), m = r.pick([6, 12, 18, 24, 36, 42, 48, 54]), T = 60 * h + m, w = rate * dot(T), v = (rate * T) / 60; if (!dp(w, 2)) return null;
          return { calc: true, q: `A gardener is paid ${F.money(rate)} for each hour. How much is the pay for ${hm(T)}?`, lines: [maybe(r, 'Change the time to hours'), [`${hm(T)} = ${n(dot(T))} hours`], `${F.money(rate)} × ${n(dot(T))} = ${cash(w)}`, `Pay: ${cash(w)}`], got: cash(w), a: cash(v),
            why: `${m} minutes is not ${n(m / 100)} of an hour. Divide ${m} by 60.`, fix: [`${m} ÷ 60 = ${hrs(m)}, so ${hm(T)} = ${hrs(T)} hours`, `${F.money(rate)} × ${hrs(T)} = ${cash(v)}`, `Pay: ${cash(v)}`] };
        },
        'display-as-minutes': (r) => {
          const h = r.int(1, 3), m = r.int(7, 35), M = 60 * h + m, bad = Math.floor((m / 60) * 100 + 1e-7); if (m % 3 === 0 || m % 10 === 0) return null;
          return { calc: true, q: `A film lasts ${M} minutes. Write this in hours and minutes.`, lines: [`${M} ÷ 60 = ${disp(M / 60)}`, maybe(r, `The whole number of hours is ${h}`), [`${disp(M / 60)} hours = ${h} h ${bad} min`]], got: `${h} h ${bad} min`, a: `${h} h ${m} min`,
            why: `The digits after the point are part of an hour, not minutes. Multiply the decimal part by 60.`, fix: [`${disp(m / 60)} × 60 is ${m} minutes`, `Answer: ${h} h ${m} min`] };
        },
        'rounded-too-soon': (r) => {
          const rate = r.int(57, 90) / 5, h = r.int(1, 4), m = r.int(7, 53), T = 60 * h + m, t = F.round(T / 60, 1), v = (rate * T) / 60, w = rate * t; if (m % 3 === 0 || !dp(w, 2) || t % 1 === 0 || Math.abs(((v * 100) % 1) - 0.5) < 0.05) return null;
          return { calc: true, q: `A gardener is paid ${F.money(rate)} for each hour. How much is the pay for ${hm(T)}, to the nearest penny?`, lines: [maybe(r, `${m} ÷ 60 = ${disp(m / 60)}`), [`${hm(T)} = ${n(t)} hours`], `${F.money(rate)} × ${n(t)} = ${cash(w)}`, `Pay: ${cash(w)}`], got: cash(w), a: cash(v),
            why: `The time was rounded too soon. ${n(t)} hours is ${hm(Math.round(t * 60))}, not ${hm(T)}. Keep the whole display and round only at the end.`, fix: [`${hm(T)} = ${disp(T / 60)} hours`, `${F.money(rate)} × ${disp(T / 60)} rounds to ${cash(v)}`] };
        },
        'seconds-minutes-as-decimal': (r) => {
          const m = 3 * r.int(4, 19), s = 60 * m; if (m === 30) return null;
          return { calc: true, q: `Write ${s} seconds in hours, as a decimal.`, lines: [maybe(r, 'First find the minutes'), `${s} ÷ 60 = ${m}, so it is ${m} minutes`, [`${m} minutes = ${n(m / 100)} hours`]], got: `${n(m / 100)} hours`, a: `${hrs(m)} hours`,
            why: `This is ${m} ÷ 100. An hour has 60 minutes, so divide by 60 again.`, fix: [`${m} ÷ 60 = ${hrs(m)}`, `Answer: ${hrs(m)} hours`] };
        },
        'cut-off-not-rounded': (r) => {
          const h = r.int(1, 6), m = 3 * r.int(2, 19) + 1, cut = Math.floor((m / 60) * 100 + 1e-7) / 100, t = F.round(h + m / 60, 2); if (m % 10 === 0) return null; // the third digit is always 6
          return { calc: true, q: `Write ${h} h ${m} min in hours, to 2 decimal places.`, lines: [`${m} ÷ 60 = ${disp(m / 60)}`, [`${disp(m / 60)} is ${cut.toFixed(2)} to 2 decimal places`], maybe(r, `Add the ${h === 1 ? 'whole hour' : 'whole hours'}`), `${h} + ${cut.toFixed(2)} = ${(h + cut).toFixed(2)} hours`], got: `${(h + cut).toFixed(2)} hours`, a: `${t.toFixed(2)} hours`,
            why: 'The extra digits were cut off. The third digit after the point is 6, so round up.', fix: [`${disp(m / 60)} rounds up to ${(cut + 0.01).toFixed(2)}`, `Answer: ${t.toFixed(2)} hours`] };
        },
        'total-decimal-misread': (r) => {
          const h = r.int(1, 3), k = 2 * r.int(0, 5) + 1, t1 = 60 * h + 3 * k, t2 = 3 * r.int(7, 19), T = t1 + t2, b1 = 60 * h + 5 * k, B = b1 + t2;
          return { calc: true, q: `${r.name()} practises for ${hrs(t1)} hours on Monday and ${t2} minutes on Tuesday. Find the total time in hours and minutes.`, lines: [[`${hrs(t1)} hours = ${hm(b1)}`], maybe(r, `Add ${t2} minutes`), `${hm(b1)} + ${t2} min = ${hm(B)}`], got: hm(B), a: hm(T),
            why: `The digits after the point are not minutes. Multiply ${hrs(3 * k)} by 60.`, fix: [`${hrs(3 * k)} × 60 = ${3 * k}, so ${hrs(t1)} hours = ${hm(t1)}`, `${hm(t1)} + ${t2} min = ${hm(T)}`] };
        },
      },
    },
  });

  /* ---------- 7.15.02 Converting units of speed ---------- */
  const MS = [4.5, 5.4, 7.2, 9, 10.8, 12.6, 13.5, 14.4, 16.2, 18, 21.6, 22.5, 25.2, 27]; // ÷ 3.6 stops
  play('7.15.02', {
    quick: {
      'km-h-to-m-s-in-steps': (r) => {
        const k = 9 * r.int(1, 16), v = k / 3.6, M = k * 1000;
        return { q: `Change ${k} km/h into m/s.`, a: `${N(v)} m/s`,
          x: sided(r, v, [['hour-as-60-seconds', `${big(M / 60)} m/s`, `This is ${big(M)} ÷ 60, the number of metres in 1 **minute**. Divide by 60 again to find 1 second.`, M / 60], ['only-divided-by-60', `${N(k / 60)} m/s`, `This is ${k} ÷ 60. Change km to m as well, and 1 hour is 3600 seconds.`, k / 60], ['km-as-100-metres', `${N(v / 10)} m/s`, 'This uses 100 metres for each kilometre. There are 1000.', v / 10]]),
          why: `${k} km : 1 h is ${big(M)} m : 3600 s. To divide by 3600, divide by 60 and then by 60 again: ${big(M)} ÷ 60 = ${big(M / 60)}, and ${big(M / 60)} ÷ 60 = ${N(v)}.` };
      },
      'm-s-to-km-h-in-steps': (r) => {
        const v = r.pick([2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 35, 40]), k = v * 3.6;
        return { q: `Change ${v} m/s into km/h.`, a: `${N(k)} km/h`,
          x: sided(r, k, [['metres-in-a-minute', `${big(v * 60)} km/h`, `This is ${v} × 60, the number of **metres** in 1 **minute**. Find the kilometres in 1 hour.`, v * 60], ['used-60-seconds', `${N((v * 60) / 1000)} km/h`, 'This finds the distance in 60 seconds, which is 1 minute. An hour is 3600 seconds.', (v * 60) / 1000], ['m-to-km', `${big(F.round(k * 10, 0))} km/h`, 'This divides the metres by 100. There are 1000 metres in a kilometre.', k * 10]]),
          why: `1 hour is 3600 s. To multiply by 3600, multiply by 60 and then by 60 again: ${v} × 60 = ${big(v * 60)}, and ${big(v * 60)} × 60 = ${big(v * 3600)}. Then ${big(v * 3600)} m is ${N(k)} km.` };
      },
      'mph-to-km-h-by-hand': (r) => {
        const m = r.int(2, 15) * 5;
        return { q: `5 miles is about 8 km.\nUse this to change ${m} miles per hour into km/h.`, a: `${(m / 5) * 8} km/h`,
          x: sided(r, (m / 5) * 8, [dp((m / 8) * 5, 1) && ['wrong-way-round', `${N((m / 8) * 5)} km/h`, 'This divides by 8 and multiplies by 5. A mile is longer than a kilometre, so the number of km must be bigger.', (m / 8) * 5], ['did-not-divide', `${m * 8} km/h`, `This is ${m} × 8. Every **5** miles is 8 km, so divide by 5 first.`, m * 8], ['added-3', `${m + 3} km/h`, `This adds 3, because 8 is 3 more than 5. Multiply instead: there are ${m / 5} lots of 5 miles.`, m + 3], ['only-divided-by-5', `${m / 5} km/h`, `This is ${m} ÷ 5, the number of lots of 5 miles. Each lot is 8 km, so multiply by 8.`, m / 5]]),
          why: `${m} ÷ 5 = ${m / 5}, and ${m / 5} × 8 = ${(m / 5) * 8}.` };
      },
      'km-h-to-mph-by-hand': (r) => {
        const j = r.int(2, 15), k = 8 * j;
        return { q: `8 km is about 5 miles.\nUse this to change ${k} km/h into miles per hour.`, a: `${5 * j} mph`,
          x: sided(r, 5 * j, [['wrong-way-round', `${N((k / 5) * 8)} mph`, 'This divides by 5 and multiplies by 8. A mile is longer than a kilometre, so the number of miles must be smaller.', (k / 5) * 8], ['only-divided-by-8', `${j} mph`, `This is ${k} ÷ 8, the number of lots of 8 km. Each lot is 5 miles, so multiply by 5.`, j], ['took-away-3', `${k - 3} mph`, `This takes away 3, because 5 is 3 less than 8. There are ${j} lots of 8 km, and each lot is 5 miles.`, k - 3]]),
          why: `${k} ÷ 8 = ${j}, and ${j} × 5 = ${5 * j}.` };
      },
      'km-h-to-m-min-by-hand': (r) => {
        const k = 3 * r.int(2, 20), M = k * 1000;
        return { q: `Change ${k} km/h into metres per **minute**.`, a: `${big(M / 60)} m/min`,
          x: sided(r, M / 60, [['km-as-100-metres', `${(k * 100) / 60} m/min`, 'This uses 100 metres for each kilometre. There are 1000.', (k * 100) / 60], ['only-changed-distance', `${big(M)} m/min`, 'This is the number of metres in a whole hour. Divide by 60 to find 1 minute.', M], ['multiplied-by-60', `${big(k * 60)} m/min`, `This is ${k} × 60. Change ${k} km to metres, then **divide** by 60.`, k * 60]]),
          why: `${k} km is ${big(M)} m, and 1 hour is 60 minutes. ${big(M)} ÷ 60 = ${big(M / 60)}.` };
      },
      'as-a-ratio': (r) => {
        const k = r.int(12, 98), M = k * 1000;
        return { q: `A speed is ${k} km : 1 h.\nWhich ratio is the same speed in metres and seconds?`, a: `${big(M)} m : 3600 s`,
          x: two(r, [['hour-as-60-seconds', `${big(M)} m : 60 s`, 'There are 60 **minutes** in an hour. Each minute has 60 seconds, so 60 × 60 = 3600.'], ['km-as-100-metres', `${big(k * 100)} m : 3600 s`, 'There are 1000 metres in a kilometre, not 100.'], ['hour-as-360-seconds', `${big(M)} m : 360 s`, '60 × 60 is 3600, not 360.']]),
          why: `${k} km = ${big(M)} m and 1 h = 60 × 60 = 3600 s.` };
      },
      'cyclist': (r) => {
        const v = r.pick([4, 5, 6, 8, 10]), t = r.int(2, 9) * 10, d = v * t;
        return { q: `A cyclist covers ${d} m in ${t} seconds.\nWork out the speed in **km/h**.`, a: `${N(v * 3.6)} km/h`,
          x: sided(r, v * 3.6, [['left-in-m-s', `${v} km/h`, `This is ${d} ÷ ${t}, so it is the speed in m/s. It still needs changing.`, v], ['metres-in-a-minute', `${v * 60} km/h`, `This is ${v} × 60, the number of metres in 1 minute. Find the kilometres in 1 hour.`, v * 60], ['m-to-km', `${v * 36} km/h`, `In 1 hour the cyclist goes ${big(v * 3600)} m. This divides by 100, but 1 km is 1000 m.`, v * 36]]),
          why: `${d} ÷ ${t} = ${v} m/s. In 1 minute: ${v} × 60 = ${v * 60} m. In 1 hour: ${v * 60} × 60 = ${big(v * 3600)} m, which is ${N(v * 3.6)} km.` };
      },
    },
    spot: {
      'hour-as-60-seconds-by-hand': (r) => {
        const k = 9 * r.int(2, 14), M = k * 1000, v = k / 3.6;
        const conv = r.shuffle([`${k} km is ${big(M)} m`, ['1 hour = 60 seconds']]);
        return { q: `Change ${k} km/h into m/s.`, lines: [...conv, `${big(M)} ÷ 60 = ${big(M / 60)}`, `Answer: ${big(M / 60)} m/s`], got: `${big(M / 60)} m/s`, a: `${N(v)} m/s`,
          why: '60 seconds is only 1 minute. An hour is 60 × 60 = 3600 seconds.', fix: ['1 hour = 3600 s, so divide by 60 twice', `In 1 minute: ${big(M)} ÷ 60 = ${big(M / 60)} m`, `In 1 second: ${big(M / 60)} ÷ 60 = ${N(v)} m`, `Answer: ${N(v)} m/s`] };
      },
      'km-as-100-metres-by-hand': (r) => {
        const k = 9 * r.int(2, 14), m = k * 100, v = k / 3.6;
        return { q: `Change ${k} km/h into m/s.`, lines: [[`${k} km = ${big(m)} m`], `In 1 minute: ${big(m)} ÷ 60 = ${m / 60} m`, `In 1 second: ${m / 60} ÷ 60 = ${N(v / 10)} m`, `Answer: ${N(v / 10)} m/s`], got: `${N(v / 10)} m/s`, a: `${N(v)} m/s`,
          why: '1 km is 1000 m, not 100 m.', fix: [`${k} km : 1 h is ${big(m * 10)} m : 3600 s`, `${big(m * 10)} ÷ 60 = ${big(m / 6)}, and ${big(m / 6)} ÷ 60 = ${N(v)}`, `Answer: ${N(v)} m/s`] };
      },
      'one-minute-as-one-second': (r) => {
        const k = 9 * r.int(2, 14), M = k * 1000, v = k / 3.6;
        return { q: `Change ${k} km/h into m/s.`, lines: [`${k} km is ${big(M)} m`, maybe(r, '1 hour is 60 minutes'), `${big(M)} ÷ 60 = ${big(M / 60)}`, [`It goes ${big(M / 60)} m in 1 second`], `Answer: ${big(M / 60)} m/s`], got: `${big(M / 60)} m/s`, a: `${N(v)} m/s`,
          why: `${big(M / 60)} m is the distance in 1 **minute**. 1 hour is 3600 seconds, so divide by 60 again to find 1 second.`, fix: [`In 1 second: ${big(M / 60)} ÷ 60 = ${N(v)} m`, `Answer: ${N(v)} m/s`] };
      },
      'm-to-km-by-hand': (r) => {
        const v = r.pick([2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30]), D = v * 3600;
        return { q: `Change ${v} m/s into km/h.`, lines: [`In 1 minute: ${v} × 60 = ${big(v * 60)} m`, `In 1 hour: ${big(v * 60)} × 60 = ${big(D)} m`, [`${big(D)} m = ${big(D / 100)} km`], `Answer: ${big(D / 100)} km/h`], got: `${big(D / 100)} km/h`, a: `${N(D / 1000)} km/h`,
          why: 'The metres were divided by 100. There are 1000 metres in a kilometre, so divide by 1000.', fix: [`${big(D)} ÷ 1000 = ${N(D / 1000)}`, `Answer: ${N(D / 1000)} km/h`] };
      },
      'miles-and-km-swapped': (r) => {
        const j = r.int(2, 14), m = 5 * j; // the pupil counts lots of 5 km
        return { q: `5 miles is about 8 km. Change ${8 * j} km/h into miles per hour.`, lines: [maybe(r, `The speed is ${8 * j} km in 1 hour`), ['5 km is about 8 miles'], `${8 * j} ÷ 5 = ${N((8 * j) / 5)}`, `${N((8 * j) / 5)} × 8 = ${N((64 * j) / 5)}`, `Answer: ${N((64 * j) / 5)} mph`], got: `${N((64 * j) / 5)} mph`, a: `${m} mph`,
          why: 'The 5 and the 8 are swapped. 8 km is about 5 miles, because a mile is longer than a kilometre.', fix: [`${8 * j} ÷ 8 = ${j}`, `${j} × 5 = ${m}`, `Answer: ${m} mph`] };
      },
      'miles-added-3': (r) => {
        const m = 5 * r.int(2, 15);
        return { q: `5 miles is about 8 km. Change ${m} miles per hour into km/h.`, lines: ['8 − 5 = 3', maybe(r, `The speed is ${m} miles in 1 hour`), [`${m} miles is about ${m} + 3 km`], `${m} + 3 = ${m + 3}`, `Answer: ${m + 3} km/h`], got: `${m + 3} km/h`, a: `${(m / 5) * 8} km/h`,
          why: `You add 3 only for the first 5 miles. There are ${m / 5} lots of 5 miles, and each one is 8 km.`, fix: [`${m} ÷ 5 = ${m / 5}`, `${m / 5} × 8 = ${(m / 5) * 8}`, `Answer: ${(m / 5) * 8} km/h`] };
      },
    },
    calc: {
      quick: {
        'km-h-to-m-s': (r) => {
          const k = r.int(23, 128), v = k / 3.6; if (!ok1(v, k * 3.6, k / 60)) return null;
          return { calc: true, q: `Change ${k} km/h into m/s. ${DP1}`, a: `${one(v)} m/s`,
            x: [['multiplied-instead', `${one(k * 3.6)} m/s`, 'This multiplies by 3.6. The same speed must be a smaller number in m/s.'], ['only-divided-by-60', `${one(k / 60)} m/s`, `This is ${k} ÷ 60. Change km to m as well, and 1 hour is 3600 seconds.`]],
            why: `${k} km is ${big(1000 * k)} m, and 1 hour is 3600 s. ${big(1000 * k)} ÷ 3600 = ${disp(v)}, which rounds to ${one(v)}.` };
        },
        'm-s-to-km-h': (r) => {
          const whole = r.chance(0.5), v = whole ? r.int(3, 30) : r.pick(MS);
          return { calc: true, q: `Change ${n(v)} m/s into km/h.`, a: `${N(v * 3.6)} km/h`,
            x: [whole ? ['metres-in-a-minute', `${v * 60} km/h`, `This is ${v} × 60, the number of **metres** in 1 **minute**. Find the kilometres in 1 hour.`] : ['divided-instead', `${N(v / 3.6)} km/h`, 'This divides by 3.6. The same speed must be a bigger number in km/h.'], ['used-60-seconds', `${N((v * 60) / 1000)} km/h`, 'This finds the distance in 60 seconds, which is 1 minute. An hour is 3600 seconds.']],
            why: `In 1 hour it goes ${n(v)} × 3600 = ${big(F.round(v * 3600, 2))} m. That is ${N(v * 3.6)} km.` };
        },
        'mph-to-km-h': (r) => {
          const m = 2 * r.int(11, 48), far = r.chance(0.5); if (m % 5 === 0 || m % 8 === 0) return null; // 22 to 96 mph; the wrong way round gives a decimal too
          return { calc: true, q: `5 miles is about 8 km.\nUse this to change ${m} miles per hour into km/h.`, a: `${N((m / 5) * 8)} km/h`,
            x: [['wrong-way-round', `${N((m / 8) * 5)} km/h`, 'This divides by 8 and multiplies by 5. A mile is longer than a kilometre, so the number of km must be bigger.'], far ? ['did-not-divide', `${m * 8} km/h`, `This is ${m} × 8. Every **5** miles is 8 km, so divide by 5 first.`] : ['added-3', `${m + 3} km/h`, `This adds 3, because 8 is 3 more than 5. Multiply instead: divide ${m} by 5, then multiply by 8.`]],
            why: `${m} ÷ 5 = ${N(m / 5)}, and ${N(m / 5)} × 8 = ${N((m / 5) * 8)}.` };
        },
        'km-h-to-m-min': (r) => {
          const j = r.int(1, 15), k = 3.6 * j;
          return { calc: true, q: `Change ${N(k)} km/h into metres per **minute**.`, a: `${j * 60} m/min`,
            x: [['changed-to-seconds', `${j} m/min`, 'This is the number of metres in 1 **second**. Divide by 60, not 3600.'], ['only-changed-distance', `${big(j * 3600)} m/min`, 'This is the number of metres in a whole hour. Divide by 60 to find 1 minute.']],
            why: `${N(k)} km is ${big(j * 3600)} m, and 1 hour is 60 minutes. ${big(j * 3600)} ÷ 60 = ${j * 60}.` };
        },
        'fastest': (r) => {
          const a = r.int(4, 30), c = r.int(2, 11) * 10, d = r.int(3, 18) * 100, all = [['m/s', `${a} m/s`, 3.6 * a], ['km/h', `${c} km/h`, c], ['m/min', `${d} m/min`, d * 0.06]].sort((x, y) => y[2] - x[2]);
          if (all[0][2] - all[1][2] < 3 || all[1][2] - all[2][2] < 2 || all[2][2] < 0.4 * all[0][2]) return null;
          return { calc: true, q: 'Which speed is the fastest?', a: all[0][1],
            x: [1, 2].map((i) => ['chose-' + all[i][0], all[i][1], all[i][0] === 'km/h' ? `Change the other speeds to km/h to compare them with ${c} km/h.` : `This is only ${N(F.round(all[i][2], 1))} km/h.`]),
            why: `In km/h: ${all.map((x) => (x[0] === 'km/h' ? x[1] : `${x[1]} is ${N(F.round(x[2], 1))} km/h`)).join(', ')}.` };
        },
        'as-a-ratio': true, // no sum to do, so the same question in both games
        'runner': (r) => {
          const v = r.pick([4, 5, 6.25, 8]), d = r.pick([100, 200, 400, 800]), t = d / v, up = r.chance(0.5); if (v === 8 && d > 400) return null; // believable running speeds
          return { calc: true, q: `A runner covers ${d} m in ${n(t)} seconds.\nWork out the speed in **km/h**.`, a: `${N(v * 3.6)} km/h`,
            x: [['left-in-m-s', `${n(v)} km/h`, `This is ${d} ÷ ${n(t)}, so it is the speed in m/s. It still needs changing.`], up ? ['metres-in-a-minute', `${N(v * 60)} km/h`, `This is ${n(v)} × 60, the number of metres in 1 minute. Multiply by 3.6 to change m/s to km/h.`] : ['divided-wrong-way', `${N((t / d) * 3.6)} km/h`, `This uses ${n(t)} ÷ ${d}. Speed is distance ÷ time.`]],
            why: `${d} ÷ ${n(t)} = ${n(v)} m/s. Then ${n(v)} × 3.6 = ${N(v * 3.6)}.` };
        },
      },
      spot: {
        'hour-as-60-seconds': (r) => {
          const k = 3 * r.int(4, 40), j = k / 3.6; if (!dp(j, 2)) return null;
          const conv = r.shuffle([`${k} km is ${big(k * 1000)} m`, ['1 hour = 60 seconds']]);
          return { calc: true, q: `Change ${k} km/h into m/s.`, lines: [...conv, `${big(k * 1000)} ÷ 60 = ${big((k * 1000) / 60)}`, `Answer: ${big((k * 1000) / 60)} m/s`], got: `${big((k * 1000) / 60)} m/s`, a: `${N(j)} m/s`,
            why: '60 seconds is only 1 minute. An hour is 60 × 60 = 3600 seconds.', fix: ['1 hour is 3600 seconds', `${big(k * 1000)} ÷ 3600 = ${N(j)}`, `Answer: ${N(j)} m/s`] };
        },
        'km-as-100-metres': (r) => {
          const v = r.int(4, 55), k = F.round(3.6 * v, 1);
          const conv = r.shuffle([[`${n(k)} km = ${big(v * 360)} m`], '1 hour is 3600 seconds']);
          return { calc: true, q: `Change ${n(k)} km/h into m/s.`, lines: [...conv, `${big(v * 360)} ÷ 3600 = ${N(v / 10)}`, `Answer: ${N(v / 10)} m/s`], got: `${N(v / 10)} m/s`, a: `${v} m/s`,
            why: '1 km is 1000 m, not 100 m.', fix: [`${n(k)} km is ${big(v * 3600)} m`, `${big(v * 3600)} ÷ 3600 = ${v}`, `Answer: ${v} m/s`] };
        },
        'divided-by-3.6': (r) => {
          const v = r.pick(MS);
          return { calc: true, q: `Change ${n(v)} m/s into km/h.`, lines: [maybe(r, 'Use 3.6 to change the units'), [`To change m/s to km/h, divide by 3.6`], `${n(v)} ÷ 3.6 = ${N(v / 3.6)}`, `Answer: ${N(v / 3.6)} km/h`], got: `${N(v / 3.6)} km/h`, a: `${N(v * 3.6)} km/h`,
            why: 'Dividing by 3.6 changes km/h to m/s. To go from m/s to km/h, multiply by 3.6.', fix: [`${n(v)} × 3.6 = ${N(v * 3.6)}`, `Answer: ${N(v * 3.6)} km/h`] };
        },
        'm-to-km': (r) => {
          const v = r.int(3, 30), D = v * 3600;
          return { calc: true, q: `Change ${v} m/s into km/h.`, lines: [maybe(r, '1 hour is 3600 seconds'), `In 1 hour it goes ${v} × 3600 = ${big(D)} m`, [`${big(D)} m = ${N(D / 100)} km`], maybe(r, `So it goes ${N(D / 100)} km in 1 hour`), `Answer: ${N(D / 100)} km/h`], got: `${N(D / 100)} km/h`, a: `${N(D / 1000)} km/h`,
            why: 'The metres were divided by 100. There are 1000 metres in a kilometre, so divide by 1000.', fix: [`${big(D)} ÷ 1000 = ${N(D / 1000)}`, `Answer: ${N(D / 1000)} km/h`] };
        },
        'miles-wrong-way': (r) => {
          const m = 4 * r.int(4, 24); if (m % 5 === 0) return null;
          return { calc: true, q: `5 miles is about 8 km. Change ${m} miles per hour into km/h.`, lines: [maybe(r, `The speed is ${m} miles in 1 hour`), ['8 miles is about 5 km'], `${m} ÷ 8 = ${m / 8}`, `${m / 8} × 5 = ${(m / 8) * 5}`, `Answer: ${(m / 8) * 5} km/h`], got: `${(m / 8) * 5} km/h`, a: `${N((m / 5) * 8)} km/h`,
            why: 'The 5 and the 8 are swapped. 5 miles is about 8 km, because a mile is longer than a kilometre.', fix: [`${m} ÷ 5 = ${N(m / 5)}`, `${N(m / 5)} × 8 = ${N((m / 5) * 8)}`, `Answer: ${N((m / 5) * 8)} km/h`] };
        },
        'missing-brackets': (r) => {
          const k = r.int(23, 118), v = k / 3.6; if (!ok1(v)) return null;
          return { calc: true, q: `Change ${k} km/h into m/s. ${DP1}`, lines: [`${k} km is ${big(k * 1000)} m`, '1 hour is 60 × 60 seconds', [`Speed in m/s = ${big(k * 1000)} ÷ 60 × 60`], `The calculator shows ${big(k * 1000)}`, `Answer: ${big(k * 1000)} m/s`], got: `${big(k * 1000)} m/s`, a: `${one(v)} m/s`,
            why: `This divides by 60 and then multiplies by 60, so nothing changes. Put brackets around 60 × 60, or divide by 3600.`, fix: [`${big(k * 1000)} ÷ (60 × 60) = ${disp(v)}`, `Answer: ${one(v)} m/s`] };
        },
      },
    },
  });

  /* ---------- 7.15.03 Finding distance ---------- */
  /** a start and end time where taking hours and minutes away separately goes wrong: { st, en, T, bad } in minutes */
  const crossing = (r, times = [75, 90, 105, 45, 135, 150]) => {
    const T = r.pick(times), st = r.int(7, 12) * 60 + r.int(4, 11) * 5, en = st + T, dh = Math.floor(en / 60) - Math.floor(st / 60), dm = (en % 60) - (st % 60);
    return dm >= 0 ? null : { st, en, T, bad: dh * 60 - dm };
  };
  const RIDE = [['cyclist', 3, 8, 4], ['horse rider', 3, 5, 4], ['runner', 3, 4, 4]];
  play('7.15.03', {
    quick: {
      'whole-hours': (r) => {
        const s = r.int(3, 12) * 10, t = r.int(2, 5); if ((s % t) || s / t < 2) return null;
        return { q: `A car travels at ${s} km/h for ${t} hours.\nHow far does it go?`, a: `${s * t} km`,
          x: [['divided', `${s / t} km`, `This divides the speed by the time. The car goes ${s} km in **every** hour.`], ['added', `${s + t} km`, 'This adds the speed and the time. Multiply them.']],
          why: `D = S × T = ${s} × ${t} = ${s * t}.` };
      },
      'part-of-an-hour': (r) => {
        const [who, lo, hi, k] = r.pick(RIDE), m = r.pick([10, 15, 20, 30, 40, 45]), s = r.int(lo, hi) * k; if ((s * m) % 60 || (s * m) % 10) return null;
        return { q: `A ${who} travels at ${s} km/h for ${m} minutes.\nHow far is that?`, a: `${(s * m) / 60} km`,
          x: [['minutes-not-changed', `${s * m} km`, `This is ${s} × ${m}. The speed is for 1 **hour**, so change ${m} minutes to hours first.`], ['minutes-as-decimal', `${N((s * m) / 100)} km`, `This uses ${n(m / 100)} hours. But ${m} minutes is ${raw(m, 60)} of an hour.`]],
          why: `${m} min is ${F.frac(m, 60)} of an hour. D = ${s} × ${F.frac(m, 60)} = ${(s * m) / 60}.` };
      },
      'metres-per-second': (r) => {
        const v = r.int(2, 9), m = r.int(2, 6);
        return { q: `A cyclist rides at ${v} m/s for ${m} minutes.\nHow far is that in metres?`, a: `${v * m * 60} m`,
          x: [['minutes-not-changed', `${v * m} m`, `This is the distance in ${m} **seconds**. The speed is in metres per second, so change the minutes to seconds.`], ['one-minute-only', `${v * 60} m`, `This is the distance in 1 minute. The ride lasts ${m} minutes.`]],
          why: `${m} min is ${m * 60} s. D = S × T = ${v} × ${m * 60} = ${v * m * 60}.` };
      },
      'halves-and-quarters': (r) => {
        const s = r.int(2, 6) * 20, T = 60 * r.int(1, 3) + r.pick([15, 30, 45]), h = Math.floor(T / 60);
        return { q: `A train travels at ${s} km/h for ${hm(T)}.\nHow far does it travel?`, a: `${(s * T) / 60} km`,
          x: two(r, [['minutes-as-decimal', `${N(s * dot(T))} km`, `This is ${s} × ${n(dot(T))}. But ${hm(T)} is ${hrs(T)} hours.`], ['ignored-minutes', `${s * h} km`, `This is the distance in ${hours(h)}. The ${T % 60} minutes are missing.`], ['minutes-as-km', `${s * h + (T % 60)} km`, `This adds ${T % 60} km for the ${T % 60} minutes. In ${T % 60} minutes the train goes ${F.frac(T % 60, 60)} of ${s} km.`]]),
          why: `${hm(T)} = ${hrs(T)} h. D = S × T = ${s} × ${hrs(T)} = ${(s * T) / 60}.` };
      },
      'leaves-and-arrives': (r) => {
        const c = crossing(r), s = r.int(2, 5) * 20; if (!c || c.T < 60) return null;
        return { q: `A coach travels at ${s} km/h. It leaves at ${clock(c.st)} and arrives at ${clock(c.en)}.\nHow far does it travel?`, a: `${N((s * c.T) / 60)} km`,
          x: [['wrong-time-difference', `${N((s * c.bad) / 60)} km`, `This uses ${hm(c.bad)}. From ${clock(c.st)} to ${clock(c.en)} is ${hm(c.T)}: count on to the next hour.`], ['minutes-as-decimal', `${N(s * dot(c.T))} km`, `This uses ${n(dot(c.T))} hours. But ${hm(c.T)} is ${hrs(c.T)} hours.`]],
          why: `The time is ${hm(c.T)}, which is ${hrs(c.T)} h. D = ${s} × ${hrs(c.T)} = ${N((s * c.T) / 60)}.` };
      },
      'which-calculation': (r) => {
        const s = r.int(5, 32) * 3, h = r.int(1, 3), m = r.pick([10, 20, 40, 50]);
        return { q: `A bus travels at ${s} km/h for ${h} h ${m} min.\nWhich calculation gives the distance in km?`, a: `${s} × ${h}${F.frac(m, 60)}`,
          x: [['minutes-as-decimal', `${s} × ${n(h + m / 100)}`, `${m} minutes is ${raw(m, 60)} of an hour, not ${n(m / 100)} of an hour.`], ['used-minutes', `${s} × ${60 * h + m}`, `${60 * h + m} is the time in minutes. The speed is in km per **hour**.`]],
          why: `D = S × T with the time in hours. ${m} min is ${F.frac(m, 60)} h, so the time is ${h}${F.frac(m, 60)} h.` };
      },
    },
    spot: {
      'minutes-not-changed': (r) => {
        const s = r.int(3, 9) * 4, m = r.pick([15, 30, 45]), D = (s * m) / 60;
        return { q: `A cyclist rides at ${s} km/h for ${m} minutes. How far is that?`, lines: ['D = S × T', maybe(r, `S = ${s} km/h`), [`T = ${m} hours`], `D = ${s} × ${m} = ${s * m}`, `Answer: ${s * m} km`], got: `${s * m} km`, a: `${D} km`,
          why: `The time is ${m} **minutes**. Change it to hours, because the speed is in km per hour.`, fix: [`T = ${m} ÷ 60 = ${hrs(m)} h`, `D = ${s} × ${hrs(m)} = ${D}`, `Answer: ${D} km`] };
      },
      'divided': (r) => {
        const s = r.int(3, 12) * 10, t = r.int(2, 5); if (s % t || s / t < 2) return null;
        return { q: `A coach travels at ${s} km/h for ${t} hours. How far does it go?`, lines: [maybe(r, `S = ${s} and T = ${t}`), ['D = S ÷ T'], `D = ${s} ÷ ${t} = ${s / t}`, `Answer: ${s / t} km`], got: `${s / t} km`, a: `${s * t} km`,
          why: `Distance is speed × time. The coach goes ${s} km in every hour, so ${t} hours must give more than ${s} km.`, fix: ['D = S × T', `D = ${s} × ${t} = ${s * t}`, `Answer: ${s * t} km`] };
      },
      'minutes-over-100': (r) => {
        const m = r.pick([10, 20, 40, 50]), s = r.int(3, 16) * 3, D = (s * m) / 60; if (!dp(D, 1) || s < 9) return null;
        return { q: `A cyclist rides at ${s} km/h for ${m} minutes. How far is that?`, lines: ['D = S × T', [`${m} minutes = ${raw(m, 100)} of an hour`], maybe(r, `${raw(m, 100)} = ${n(m / 100)}`), `D = ${s} × ${n(m / 100)} = ${N((s * m) / 100)} km`], got: `${N((s * m) / 100)} km`, a: `${N(D)} km`,
          why: 'An hour has 60 minutes, so the denominator should be 60.', fix: [`${m} minutes is ${raw(m, 60)} = ${F.frac(m, 60)} of an hour`, `D = ${s} × ${F.frac(m, 60)} = ${N(D)} km`] };
      },
      'quarter-hours-as-decimal': (r) => {
        const s = r.int(2, 6) * 20, T = 60 * r.int(1, 3) + r.pick([15, 30, 45]);
        return { q: `A car travels at ${s} km/h for ${hm(T)}. How far does it go?`, lines: [[`${hm(T)} = ${n(dot(T))} h`], maybe(r, 'D = S × T'), `D = ${s} × ${n(dot(T))} = ${N(s * dot(T))}`, `Answer: ${N(s * dot(T))} km`], got: `${N(s * dot(T))} km`, a: `${N((s * T) / 60)} km`,
          why: `${T % 60} minutes is ${F.frac(T % 60, 60)} of an hour, which is ${hrs(T % 60)}, not ${n((T % 60) / 100)}.`, fix: [`${hm(T)} = ${hrs(T)} h`, `D = ${s} × ${hrs(T)} = ${N((s * T) / 60)}`, `Answer: ${N((s * T) / 60)} km`] };
      },
      'clock-times-taken-away': (r) => {
        const c = crossing(r), s = r.int(2, 5) * 20; if (!c || c.T < 60) return null;
        return { q: `A coach travels at ${s} km/h. It leaves at ${clock(c.st)} and arrives at ${clock(c.en)}. How far does it travel?`, lines: [maybe(r, 'D = S × T'), [`From ${clock(c.st)} to ${clock(c.en)} is ${hm(c.bad)}`], `${hm(c.bad)} = ${hrs(c.bad)} h`, `D = ${s} × ${hrs(c.bad)} = ${N((s * c.bad) / 60)} km`], got: `${N((s * c.bad) / 60)} km`, a: `${N((s * c.T) / 60)} km`,
          why: 'The hours and the minutes were taken away separately, and the minutes the wrong way round. Count on from the start time.', fix: [`From ${clock(c.st)} to ${clock(c.en)} is ${hm(c.T)}, which is ${hrs(c.T)} h`, `D = ${s} × ${hrs(c.T)} = ${N((s * c.T) / 60)} km`] };
      },
    },
    calc: {
      quick: {
        'hours-and-minutes': (r) => {
          const s = r.int(41, 118), T = 60 * r.int(1, 3) + r.pick([12, 24, 36, 48, 18, 42]); if (s % 10 === 0) return null;
          return { calc: true, q: `A train travels at ${s} km/h for ${hm(T)}.\nHow far does it travel?`, a: `${N((s * T) / 60)} km`,
            x: [['minutes-as-decimal', `${N(s * dot(T))} km`, `This is ${s} × ${n(dot(T))}. But ${hm(T)} is ${hrs(T)} hours.`], r.pick([['ignored-minutes', `${s * Math.floor(T / 60)} km`, `This is the distance in ${hours(Math.floor(T / 60))}. The ${T % 60} minutes are missing.`], ['minutes-as-km', `${s * Math.floor(T / 60) + (T % 60)} km`, `This adds ${T % 60} km for the ${T % 60} minutes. Change the minutes to hours, then multiply.`]])], // always one decimal wrong answer, so the right one is not the only decimal
            why: `${hm(T)} = ${hrs(T)} h. D = S × T = ${s} × ${hrs(T)} = ${N((s * T) / 60)}.` };
        },
        'distance-to-1-dp': (r) => {
          const s = r.int(41, 118), T = 60 * r.int(1, 3) + r.int(7, 56), t = F.round(T / 60, 1), D = (s * T) / 60, w = s * dot(T), e = s * t; if (T % 3 === 0 || t % 1 === 0 || !ok1(D, w, e) || !apart(D, e, 0.3) || !apart(w, e, 0.3)) return null;
          return { calc: true, q: `A car travels at ${s} km/h for ${hm(T)}.\nHow far does it go? ${DP1}`, a: `${one(D)} km`,
            x: [['minutes-as-decimal', `${one(w)} km`, `This is ${s} × ${n(dot(T))}. But ${hm(T)} is ${disp(T / 60)} hours.`], ['rounded-too-soon', `${one(e)} km`, `This rounds the time to ${n(t)} hours first. Use the whole display, and round only at the end.`]],
            why: `${hm(T)} = ${disp(T / 60)} h. D = ${s} × ${disp(T / 60)} = ${disp(D)}, which rounds to ${one(D)}.` };
        },
        'minutes-only': (r) => {
          const s = r.int(121, 248) / 10, m = r.int(7, 56), D = (s * m) / 60, w = (s * m) / 100, e = (s * 60) / m, t = F.round(m / 60, 1); if (m % 5 === 0 || !ok1(D, w) || !apart(D, w, 0.3) || (m >= 20 && !ok1(e))) return null;
          return { calc: true, q: `A cyclist rides at ${n(s)} km/h for ${m} minutes.\nHow far is that? ${DP1}`, a: `${one(D)} km`,
            x: two(r, [['minutes-as-decimal', `${one(w)} km`, `This uses ${n(m / 100)} hours. But ${m} minutes is ${raw(m, 60)} of an hour.`], ok1(s * t) && apart(s * t, D, 0.2) && ['rounded-too-soon', `${one(s * t)} km`, `This rounds the time to ${n(t)} hours first. Use the whole display, and round only at the end.`], m >= 20 && ['divided-wrong-way', `${one(e)} km`, `This multiplies by 60 ÷ ${m}. ${m} minutes is less than 1 hour, so the distance must be less than ${n(s)} km.`]]),
            why: `${m} ÷ 60 = ${disp(m / 60)} h. D = ${n(s)} × ${disp(m / 60)} = ${disp(D)}, which rounds to ${one(D)}.` };
        },
        'start-and-finish-times': (r) => {
          const c = crossing(r, [72, 84, 96, 108, 114, 126, 138, 144, 156, 162]), s = r.int(7, 19) * 10; if (!c) return null;
          return { calc: true, q: `A train travels at ${s} km/h. It leaves at ${clock(c.st)} and arrives at ${clock(c.en)}.\nHow far does it travel?`, a: `${N((s * c.T) / 60)} km`,
            x: two(r, [['wrong-time-difference', `${N((s * c.bad) / 60)} km`, `This uses ${hm(c.bad)}. From ${clock(c.st)} to ${clock(c.en)} is ${hm(c.T)}: count on to the next hour.`], ['minutes-as-decimal', `${N(s * dot(c.T))} km`, `This uses ${n(dot(c.T))} hours. But ${hm(c.T)} is ${hrs(c.T)} hours.`], ['ignored-minutes', `${s * Math.floor(c.T / 60)} km`, `The journey takes ${hm(c.T)}. This is the distance in ${hours(Math.floor(c.T / 60))} only.`]]),
            why: `The time is ${hm(c.T)}, which is ${hrs(c.T)} h. D = ${s} × ${hrs(c.T)} = ${N((s * c.T) / 60)}.` };
        },
        'snail': (r) => {
          const v = r.int(11, 19), m = r.int(6, 28), D = (v * m * 60) / 1000; if (m % 10 === 0) return null;
          return { calc: true, q: `A snail moves at ${n(v / 1000)} m/s.\nHow far does it move in ${m} minutes? Give your answer in metres.`, a: `${N(D)} m`,
            x: [['minutes-not-changed', `${N((v * m) / 1000)} m`, `This is ${n(v / 1000)} × ${m}, the distance in ${m} **seconds**. The speed is in metres per second, so change the minutes to seconds.`], r.pick([['minute-as-100-seconds', `${N((v * m) / 10)} m`, `This uses ${m * 100} seconds. A minute is 60 seconds, not 100.`], ['one-hour', `${N(v * 3.6)} m`, `This multiplies by 3600, so it is the distance in 1 **hour**. The snail moves for ${m} minutes.`]])], // so the right answer does not always have the most decimal places
            why: `${m} × 60 = ${m * 60} s. D = S × T = ${n(v / 1000)} × ${m * 60} = ${N(D)}.` };
        },
        'which-keys': (r) => {
          const s = r.int(41, 118), h = r.int(1, 3), m = r.int(7, 56); if (m % 10 === 0) return null;
          return { q: `A train travels at ${s} km/h for ${h} h ${m} min.\nWhich calculation gives the distance in km?`, a: `${s} × (${h} + ${m} ÷ 60)`,
            x: two(r, [['missing-brackets', `${s} × ${h} + ${m} ÷ 60`, `This multiplies only the ${hours(h)} by ${s}. Put brackets around the whole time.`], ['minutes-as-decimal', `${s} × (${h} + ${m} ÷ 100)`, 'An hour has 60 minutes, not 100.'], ['divided-by-time', `${s} ÷ (${h} + ${m} ÷ 60)`, 'The time is right, but distance is speed **×** time.']]),
            why: `The time is ${h} + ${m} ÷ 60 hours. Multiply all of it by ${s}, so it needs brackets.` };
        },
      },
      spot: {
        'minutes-as-decimal': (r) => {
          const s = r.int(41, 118), T = 60 * r.int(1, 3) + r.pick([12, 18, 24, 36, 42, 48]); if (s % 10 === 0) return null;
          return { calc: true, q: `A car travels at ${s} km/h for ${hm(T)}. How far does it go?`, lines: [maybe(r, 'D = S × T'), [`${hm(T)} = ${n(dot(T))} h`], `D = ${s} × ${n(dot(T))} = ${N(s * dot(T))}`, `Answer: ${N(s * dot(T))} km`], got: `${N(s * dot(T))} km`, a: `${N((s * T) / 60)} km`,
            why: `${T % 60} minutes is ${T % 60} ÷ 60 = ${hrs(T % 60)} of an hour, not ${n((T % 60) / 100)}.`, fix: [`${hm(T)} = ${hrs(T)} h`, `D = ${s} × ${hrs(T)} = ${N((s * T) / 60)}`, `Answer: ${N((s * T) / 60)} km`] };
        },
        'wrong-time-difference': (r) => {
          const c = crossing(r, [72, 84, 96, 108, 114, 126, 138, 144, 156, 162]), s = r.int(41, 78); if (!c || s % 10 === 0) return null;
          return { calc: true, q: `A bus travels at ${s} km/h. It leaves at ${clock(c.st)} and arrives at ${clock(c.en)}. How far does it travel?`, lines: [maybe(r, 'D = S × T'), [`From ${clock(c.st)} to ${clock(c.en)} is ${hm(c.bad)}`], `${hm(c.bad)} = ${hrs(c.bad)} h`, `D = ${s} × ${hrs(c.bad)} = ${N((s * c.bad) / 60)} km`], got: `${N((s * c.bad) / 60)} km`, a: `${N((s * c.T) / 60)} km`,
            why: 'The hours and the minutes were taken away separately, and the minutes the wrong way round. Count on from the start time.', fix: [`From ${clock(c.st)} to ${clock(c.en)} is ${hm(c.T)}, which is ${hrs(c.T)} h`, `D = ${s} × ${hrs(c.T)} = ${N((s * c.T) / 60)} km`] };
        },
        'missing-brackets': (r) => {
          const s = r.int(41, 118), h = r.int(1, 3), m = r.int(7, 56), D = (s * (60 * h + m)) / 60, w = s * h + m / 60; if (m % 10 === 0 || !ok1(D, w)) return null;
          return { calc: true, q: `A train travels at ${s} km/h for ${h} h ${m} min. How far does it travel? ${DP1}`, lines: [maybe(r, 'D = S × T'), `T = ${h} + ${m} ÷ 60`, [`D = ${s} × ${h} + ${m} ÷ 60`], `The calculator shows ${disp(w)}`, `Answer: ${one(w)} km`], got: `${one(w)} km`, a: `${one(D)} km`,
            why: `Only the ${hours(h)} ${h === 1 ? 'was' : 'were'} multiplied by ${s}. The whole time needs brackets.`, fix: [`D = ${s} × (${h} + ${m} ÷ 60) = ${disp(D)}`, `Answer: ${one(D)} km`] };
        },
        'rounded-too-soon': (r) => {
          const s = r.int(41, 118), T = 60 * r.int(1, 3) + r.int(7, 56), t = F.round(T / 60, 1), D = (s * T) / 60, w = s * t; if (T % 3 === 0 || t % 1 === 0 || !ok1(D, w) || !apart(D, w, 0.3)) return null;
          return { calc: true, q: `A car travels at ${s} km/h for ${hm(T)}. How far does it go? ${DP1}`, lines: [`${T % 60} ÷ 60 = ${disp((T % 60) / 60)}`, maybe(r, 'D = S × T'), [`${hm(T)} = ${n(t)} h`], `D = ${s} × ${n(t)} = ${N(w)}`, `Answer: ${N(w)} km`], got: `${N(w)} km`, a: `${one(D)} km`,
            why: `The time was rounded too soon. ${n(t)} h is ${hm(Math.round(t * 60))}, not ${hm(T)}. Keep the whole display and round only at the end.`, fix: [`D = ${s} × ${disp(T / 60)} = ${disp(D)}`, `Answer: ${one(D)} km`] };
        },
        'time-divided-wrong-way': (r) => {
          const s = r.int(121, 248) / 10, m = r.int(11, 52), D = (s * m) / 60, w = (s * 60) / m; if (m % 10 === 0 || !ok1(D, w)) return null;
          return { calc: true, q: `A cyclist rides at ${n(s)} km/h for ${m} minutes. How far is that? ${DP1}`, lines: [maybe(r, 'Change the minutes to hours'), [`${m} minutes = 60 ÷ ${m} hours`], `60 ÷ ${m} = ${disp(60 / m)}`, `D = ${n(s)} × ${disp(60 / m)} = ${disp(w)}`, `Answer: ${one(w)} km`], got: `${one(w)} km`, a: `${one(D)} km`,
            why: `${m} minutes is less than 1 hour, so 60 ÷ ${m} is the wrong way round. Work out ${m} ÷ 60.`, fix: [`${m} ÷ 60 = ${disp(m / 60)} h`, `D = ${n(s)} × ${disp(m / 60)} = ${disp(D)}`, `Answer: ${one(D)} km`] };
        },
      },
    },
  });

  /* ---------- 7.15.04 Finding time ---------- */
  /** 2.3 h read as 2 h 30 min (tenths up to 0.5) */
  const tenth = (r) => { const h = r.int(1, 4), j = r.int(1, 5); return { h, j, T: 60 * h + 6 * j, bad: 60 * h + 10 * j }; };
  play('7.15.04', {
    quick: {
      'whole-hours': (r) => {
        const s = r.int(3, 12) * 10, t = r.pick([2, 4, 5]);
        return { q: `A coach travels ${s * t} km at ${s} km/h.\nHow long does it take?`, a: `${t} hours`,
          x: [['wrong-unit', `${t} minutes`, `The speed is in km per **hour**, so the time is in hours. It cannot go ${s * t} km in ${t} minutes.`], ['divided-wrong-way', `${n(1 / t)} hours`, `This is ${s} ÷ ${s * t}. Divide the distance by the speed.`]],
          why: `${s * t} = ${s} × T, so T = ${s * t} ÷ ${s} = ${t}.` };
      },
      'seconds': (r) => {
        const v = r.pick([2, 4, 5, 8]), t = r.int(3, 20) * 10, d = v * t; if (d < 100 || d % 100) return null;
        return { q: `How long does it take to cycle ${d} m at ${v} m/s?`, a: `${t} seconds`,
          x: [['multiplied', `${big(d * v)} seconds`, `This multiplies. The cyclist goes ${v} m each second, so divide ${d} by ${v}.`], ['wrong-unit', `${t} minutes`, 'The speed is in metres per **second**, so the time is in seconds.']],
          why: `${d} = ${v} × T, so T = ${d} ÷ ${v} = ${t}.` };
      },
      'halves-quarters-and-tenths': (r) => {
        const h = r.int(1, 3), m = r.pick([15, 30, 45, 6, 12, 18, 24]), T = 60 * h + m, s = r.pick([20, 30, 40, 50, 80, 100]), D = (s * T) / 60, rem = (s * m) / 60; if (!dp(D, 0) || (m === 45 && rem >= 60)) return null;
        const bad = m === 45 ? null : 60 * h + (m * 100) / 60; // 2.25 h read as 2 h 25 min
        return { q: `A ${s <= 30 ? 'boat' : 'car'} travels ${D} km at ${s} km/h.\nHow long does it take?`, a: hm(T),
          x: two(r, [bad && ['decimal-as-minutes', hm(bad), `${hrs(T)} hours is not ${hm(bad)}. An hour has 60 minutes, so ${hrs(m)} of an hour is ${m} minutes.`], rem < 60 && ['remainder-as-minutes', `${h} h ${rem} min`, `${D} ÷ ${s} is ${h} remainder ${rem}, but the remainder is ${rem} **km**, not minutes.`], ['ignored-the-rest', hours(h), `In ${hours(h)} it goes only ${s * h} km. There are still ${rem} km to go.`]]),
          why: `T = ${D} ÷ ${s} = ${hrs(T)} h. Then ${hrs(m)} × 60 = ${m} minutes.` };
      },
      'fraction-of-an-hour': (r) => {
        const m = r.pick([10, 12, 15, 20, 30, 40]), s = r.pick([30, 40, 60, 80, 90, 100]), D = (s * m) / 60, [, p, q] = /(\d+)\|(\d+)/.exec(F.frac(m, 60)), dec = { 12: 20, 15: 25, 30: 50, 20: 30 }[m]; if (!dp(D, 0) || (m === 40 && s === 60)) return null; // dec: 0.25 h read as 25 minutes
        return { q: `A van travels ${D} km at ${s} km/h.\nHow long does it take?`, a: hm(m),
          x: two(r, [['divided-wrong-way', hm(3600 / m), `This is ${s} ÷ ${D}. In 1 hour it goes ${s} km, so ${D} km must take less than 1 hour.`], dec && ['decimal-as-minutes', `${dec} min`, `This reads ${m === 20 ? '0.333…' : hrs(m)} hours as ${dec} minutes. An hour has 60 minutes, so find ${raw(p, q)} of 60.`], m !== D && ['distance-as-minutes', `${D} min`, `This would be right only at 60 km/h, which is 1 km each minute. Here the speed is ${s} km/h.`]]),
          why: `T = ${D} ÷ ${s} = ${raw(p, q)} of an hour, and ${raw(p, q)} of 60 minutes is ${m} minutes.` };
      },
      'when-does-it-arrive': (r) => {
        const h = r.int(1, 2), m = r.pick([15, 30, 45]), T = 60 * h + m, s = r.pick([40, 60, 80, 100]), D = (s * T) / 60, st = r.int(7, 12) * 60 + r.pick([0, 10, 15, 20, 30, 40, 45, 50]), bad = 60 * h + (m * 5) / 3;
        return { q: `A coach leaves at ${clock(st)} and travels ${D} km at ${s} km/h.\nWhen does it arrive?`, a: clock(st + T),
          x: two(r, [['decimal-as-minutes', clock(st + bad), `This adds ${h} h and ${(m * 5) / 3} min. But ${hrs(T)} hours is ${hm(T)}.`], (st % 60) + m >= 60 ? ['lost-the-hour', clock(st + T - 60), `${st % 60} + ${m} = ${(st % 60) + m} minutes, which is 1 hour or more. The extra hour was not added.`] : ['whole-hours-only', clock(st + 60 * h), `This adds only ${hours(h)}. The journey takes ${hm(T)}.`], ['took-away', clock(st - T), 'This takes the journey time away. The coach arrives **after** it leaves, so add.']]),
          why: `T = ${D} ÷ ${s} = ${hrs(T)} h = ${hm(T)}. Add this to ${clock(st)}.` };
      },
      'when-to-leave': (r) => {
        const h = r.int(1, 2), m = r.pick([15, 30, 45]), T = 60 * h + m, s = r.pick([40, 60, 80, 100]), D = (s * T) / 60, arr = r.int(13, 18) * 60 + r.pick([0, 15, 30, 45]), bad = 60 * h + (m * 5) / 3, nm = r.name();
        return { q: `${nm} must arrive by ${clock(arr)}. The journey is ${D} km at ${s} km/h.\nWhat is the **latest** time to leave?`, a: clock(arr - T),
          x: two(r, [['decimal-as-minutes', clock(arr - bad), `This takes away ${h} h and ${(m * 5) / 3} min. But ${hrs(T)} hours is ${hm(T)}.`], ['added-the-time', clock(arr + T), `This adds the journey time. ${nm} must leave **before** ${clock(arr)}.`], ['whole-hours-only', clock(arr - 60 * h), `This takes away only ${hours(h)}. The journey takes ${hm(T)}.`]]),
          why: `T = ${D} ÷ ${s} = ${hrs(T)} h = ${hm(T)}. Take this away from ${clock(arr)}.` };
      },
    },
    spot: {
      'divided-wrong-way': (r) => {
        const s = r.int(3, 12) * 10, t = r.pick([2, 4, 5]), D = s * t;
        return { q: `How long does it take to travel ${D} km at ${s} km/h?`, lines: [maybe(r, 'D = S × T'), maybe(r, `${D} = ${s} × T`), [`T = ${s} ÷ ${D}`], `T = ${n(1 / t)}`, `Answer: ${n(1 / t)} hours`], got: `${n(1 / t)} hours`, a: `${t} hours`,
          why: `The numbers are the wrong way round. Divide the distance by the speed.`, fix: [`T = ${D} ÷ ${s} = ${t}`, `Answer: ${t} hours`] };
      },
      'seconds-as-decimal': (r) => {
        const v = r.pick([4, 5, 6, 8]), m = r.int(1, 2), t = m === 1 ? r.pick([110, 120, 130, 140, 150, 160]) : r.pick([210, 220, 230, 240, 250, 260]), d = v * t; if (t % 60 === t - 100 * m) return null; // 120 s read as 1 min 20 s
        const show = (x) => { const a = Math.floor(x / 60), b = x % 60; return a + ' min' + (b ? ' ' + b + ' s' : ''); };
        return { q: `How long does it take to cycle ${d} m at ${v} m/s? Give your answer in minutes and seconds.`, lines: [maybe(r, `${d} = ${v} × T`), `T = ${d} ÷ ${v} = ${t} seconds`, [`${t} seconds = ${m} min ${t - 100 * m} s`]], got: `${m} min ${t - 100 * m} s`, a: show(t),
          why: `This uses 100 seconds for each minute. A minute has 60 seconds.`, fix: [`${Math.floor(t / 60)} × 60 = ${60 * Math.floor(t / 60)} seconds${t % 60 ? `, and there are ${t % 60} seconds left` : ''}`, `Answer: ${show(t)}`] };
      },
      'remainder-as-minutes': (r) => {
        const h = r.int(1, 4), m = r.pick([15, 30, 45, 6, 12, 18, 24]), T = 60 * h + m, s = r.pick([20, 30, 40, 50, 80]), D = (s * T) / 60, rem = (s * m) / 60; if (!dp(D, 0) || rem >= 60) return null;
        return { q: `How long does it take to travel ${D} km at ${s} km/h? Give your answer in hours and minutes.`, lines: [maybe(r, `${D} = ${s} × T`), `${D} ÷ ${s} is ${h} remainder ${rem}`, [`So T = ${h} h ${rem} min`]], got: `${h} h ${rem} min`, a: hm(T),
          why: `The remainder is ${rem} km, not ${mins(rem)}. At ${s} km/h, ${rem} km is ${raw(rem, s)} of an hour.`, fix: [`${raw(rem, s)} of 60 minutes is ${m} minutes`, `T = ${hm(T)}`] };
      },
      'half-and-quarter-misread': (r) => {
        const h = r.int(1, 4), m = r.pick([15, 30]), T = 60 * h + m, s = r.int(2, 6) * 20, D = (s * T) / 60, b = (m * 5) / 3;
        return { q: `A train travels ${D} km at ${s} km/h. How long does it take? Give your answer in hours and minutes.`, lines: [`T = ${D} ÷ ${s} = ${hrs(T)} hours`, [`${hrs(m)} of an hour = ${b} minutes`], maybe(r, `Add the ${h === 1 ? 'whole hour' : 'whole hours'}`), `Answer: ${h} h ${b} min`], got: `${h} h ${b} min`, a: hm(T),
          why: `An hour has 60 minutes, not 100. ${hrs(m)} of an hour is ${F.frac(m, 60)} of 60 minutes.`, fix: [`${hrs(m)} × 60 = ${m} minutes`, `Answer: ${hm(T)}`] };
      },
      'extra-hour-not-added': (r) => {
        const h = r.int(1, 3), m = r.pick([30, 45]), T = 60 * h + m, s = r.int(2, 5) * 20, D = (s * T) / 60, st = r.int(7, 12) * 60 + r.pick([35, 40, 45, 50, 55]), en = st + T; if (en % 60 === 0) return null;
        return { q: `A coach leaves at ${clock(st)} and travels ${D} km at ${s} km/h. When does it arrive?`, lines: [`T = ${D} ÷ ${s} = ${hrs(T)} h`, maybe(r, `${hrs(T)} h = ${hm(T)}`), [`${clock(st)} + ${hm(T)} = ${clock(en - 60)}`], `It arrives at ${clock(en - 60)}`], got: clock(en - 60), a: clock(en),
          why: `${st % 60} + ${m} = ${(st % 60) + m} minutes, which is 1 hour and ${mins(en % 60)}. The extra hour was not added.`, fix: [`${clock(st)} + ${h} h is ${clock(st + 60 * h)}`, `${m} more minutes is ${clock(en)}`] };
      },
      'leaving-time-wrong': (r) => {
        const h = r.int(1, 3), m = r.pick([15, 30, 45]), T = 60 * h + m, s = r.int(2, 5) * 20, D = (s * T) / 60, arr = r.int(13, 18) * 60 + r.pick([5, 10, 20, 25]), am = arr % 60, bad = arr - am - 60 * h + (m - am); if (am >= m || (m - am) === 30) return null;
        return { q: `A van must arrive by ${clock(arr)}. The journey is ${D} km at ${s} km/h. What is the latest time to leave?`, lines: [`T = ${D} ÷ ${s} = ${hrs(T)} h`, maybe(r, `${hrs(T)} h = ${hm(T)}`), [`${clock(arr)} − ${hm(T)} = ${clock(bad)}`], maybe(r, `So it must leave by ${clock(bad)}`)], got: clock(bad), a: clock(arr - T),
          why: `This worked out ${m} − ${am} for the minutes. You must take ${m} minutes away from ${clock(arr - 60 * h)}, which goes back past the hour.`, fix: [`${clock(arr)} − ${h} h is ${clock(arr - 60 * h)}`, `${m} minutes earlier is ${clock(arr - T)}`] };
      },
    },
    calc: {
      quick: {
        'hours-and-minutes': (r) => {
          const t = tenth(r), s = r.int(37, 118), D = (s * t.T) / 60; if (s % 10 === 0) return null;
          return { calc: true, q: `A car travels ${N(D)} km at ${s} km/h.\nHow long does it take?`, a: hm(t.T),
            x: [['decimal-as-minutes', hm(t.bad), `${hrs(t.T)} hours is not ${hm(t.bad)}. Multiply 0.${t.j} by 60 to get the minutes.`], ['tenths-as-minutes', `${t.h} h ${t.j} min`, `The 0.${t.j} is part of an hour, not ${mins(t.j)}.`]],
            why: `T = ${N(D)} ÷ ${s} = ${hrs(t.T)} h. Then 0.${t.j} × 60 = ${6 * t.j} minutes.` };
        },
        'nearest-minute': (r) => {
          const s = r.int(37, 98), D = r.int(50, 290), v = D / s, h = Math.floor(v), f = v - h, m = Math.round(f * 60), b = Math.floor(f * 100), t = F.round(v, 1), e = Math.round(t * 60);
          if (h < 1 || h > 4 || b < 10 || b > 59 || Math.abs((f * 60) % 1 - 0.5) < 0.05 || dp(v, 2) || e === 60 * h + m || e === 60 * h + b) return null;
          return { calc: true, q: `A car travels ${D} km at ${s} km/h.\nHow long does it take, to the nearest minute?`, a: hm(60 * h + m),
            x: [['decimal-as-minutes', `${h} h ${b} min`, `The calculator shows ${disp(v)} hours. The digits after the point are not minutes.`], ['rounded-too-soon', hm(e), `This rounds ${disp(v)} to ${n(t)} hours first. Use the whole display, and round only at the end.`]],
            why: `T = ${D} ÷ ${s} = ${disp(v)} h. Take away the ${hours(h)}, then ${disp(f)} × 60 rounds to ${m} minutes.` };
        },
        'under-an-hour': (r) => {
          const m = r.pick([12, 15, 18, 24, 36, 45, 48]), s = r.int(33, 96), D = (s * m) / 60, dec = m % 6 ? (m * 100) / 60 : (m / 6) * 10; if (s % 10 === 0 || !dp(D, 1)) return null;
          return { calc: true, q: `A van travels ${N(D)} km at ${s} km/h.\nHow long does it take?`, a: hm(m),
            x: [['decimal-as-minutes', `${dec} min`, `${hrs(m)} hours is not ${dec} minutes. Multiply ${hrs(m)} by 60.`], ['divided-wrong-way', hm(3600 / m), `This is ${s} ÷ ${N(D)}. In 1 hour it goes ${s} km, so ${N(D)} km must take less than 1 hour.`]],
            why: `T = ${N(D)} ÷ ${s} = ${hrs(m)} h, and ${hrs(m)} × 60 = ${m}.` };
        },
        'arrival-time': (r) => {
          const t = tenth(r), s = r.int(37, 94), D = (s * t.T) / 60, st = r.int(7, 12) * 60 + r.pick([0, 10, 15, 20, 30, 40, 45, 50]); if (s % 10 === 0) return null;
          return { calc: true, q: `A train leaves at ${clock(st)} and travels ${N(D)} km at ${s} km/h.\nWhen does it arrive?`, a: clock(st + t.T),
            x: [['decimal-as-minutes', clock(st + t.bad), `This adds ${hm(t.bad)}. But ${hrs(t.T)} hours is ${hm(t.T)}.`], ['tenths-as-minutes', clock(st + 60 * t.h + t.j), `This adds ${t.h} h ${t.j} min. The 0.${t.j} is part of an hour, not ${mins(t.j)}.`]],
            why: `T = ${N(D)} ÷ ${s} = ${hrs(t.T)} h = ${hm(t.T)}. Add this to ${clock(st)}.` };
        },
        'latest-time-to-leave': (r) => {
          const t = tenth(r), s = r.int(37, 94), D = (s * t.T) / 60, arr = r.int(13, 18) * 60 + r.pick([0, 15, 30, 45]), nm = r.name(); if (s % 10 === 0) return null;
          return { calc: true, q: `${nm} must arrive by ${clock(arr)}. The journey is ${N(D)} km at ${s} km/h.\nWhat is the **latest** time to leave?`, a: clock(arr - t.T),
            x: [['decimal-as-minutes', clock(arr - t.bad), `This takes away ${hm(t.bad)}. But ${hrs(t.T)} hours is ${hm(t.T)}.`], ['added-the-time', clock(arr + t.T), `This adds the journey time. ${nm} must leave **before** ${clock(arr)}.`]],
            why: `T = ${N(D)} ÷ ${s} = ${hrs(t.T)} h = ${hm(t.T)}. Take this away from ${clock(arr)}.` };
        },
        'minutes-and-seconds': (r) => {
          const d = r.pick([800, 1000, 1500, 2000, 3000]), v = r.int(38, 62) / 10, t = d / v, S = Math.round(t), a = Math.floor(S / 60), f = Math.floor((t / 60 - a) * 10); if (v % 1 === 0 || Math.abs((t % 1) - 0.5) < 0.05 || S % 60 === 0 || S % 100 > 59 || S % 100 === 0 || f < 1 || f === S % 60 || dp(t, 1)) return null;
          return { calc: true, q: `A runner covers ${d} m at ${n(v)} m/s.\nHow long does it take, to the nearest second?`, a: ms(S),
            x: [['minute-as-100-seconds', `${Math.floor(S / 100)} min ${S % 100} s`, `This reads ${S} seconds as ${Math.floor(S / 100)} min ${S % 100} s. A minute has 60 seconds, not 100.`], ['tenths-as-seconds', `${a} min ${f} s`, `${disp(t / 60)} minutes is not ${a} min ${f} s. The 0.${f} is part of a minute.`]],
            why: `T = ${d} ÷ ${n(v)} = ${disp(t)}, which rounds to ${S} seconds. ${a} × 60 = ${a * 60}, and ${S} − ${a * 60} = ${S % 60}.` };
        },
        'which-keys': (r) => {
          const h = r.int(1, 4), k = r.int(11, 98); if (k % 10 === 0) return null;
          return { q: `A calculator shows a time of ${h}.${k} hours.\nWhich calculation gives the number of minutes after the ${hours(h)}?`, a: `0.${k} × 60`,
            x: two(r, [['multiplied-by-100', `0.${k} × 100`, 'An hour has 60 minutes, not 100.'], ['divided-by-60', `0.${k} ÷ 60`, `Dividing by 60 changes minutes to hours. Here you need hours to minutes.`], ['used-all-the-hours', `${h}.${k} × 60`, `This gives **all** the time in minutes, with the ${hours(h)} too.`]]),
            why: `The part after the ${hours(h)} is 0.${k} of an hour. There are 60 minutes in an hour, so multiply by 60.` };
        },
      },
      spot: {
        'decimal-as-minutes': (r) => {
          const t = tenth(r), s = r.int(37, 118), D = (s * t.T) / 60; if (s % 10 === 0) return null;
          return { calc: true, q: `How long does it take to travel ${N(D)} km at ${s} km/h? Give your answer in hours and minutes.`, lines: [maybe(r, `${N(D)} = ${s} × T`), `T = ${N(D)} ÷ ${s} = ${hrs(t.T)} hours`, [`${hrs(t.T)} hours = ${hm(t.bad)}`]], got: hm(t.bad), a: hm(t.T),
            why: `0.${t.j} of an hour is not ${t.j}0 minutes. An hour has 60 minutes, not 100.`, fix: [`0.${t.j} × 60 = ${6 * t.j} minutes`, `${hrs(t.T)} hours is ${hm(t.T)}`] };
        },
        'forgot-to-carry-the-hour': (r) => {
          const h = r.int(1, 3), m = r.pick([24, 36, 42, 48, 54]), T = 60 * h + m, s = r.int(37, 94), D = (s * T) / 60, st = r.int(7, 12) * 60 + r.pick([35, 40, 45, 50, 55]), en = st + T; if (s % 10 === 0 || en % 60 === 0 || (st % 60) + m < 60) return null;
          return { calc: true, q: `A coach leaves at ${clock(st)} and travels ${N(D)} km at ${s} km/h. When does it arrive?`, lines: [`T = ${N(D)} ÷ ${s} = ${hrs(T)} h`, maybe(r, `${hrs(T)} h = ${hm(T)}`), [`${clock(st)} + ${hm(T)} = ${clock(en - 60)}`], `It arrives at ${clock(en - 60)}`], got: clock(en - 60), a: clock(en),
            why: `${st % 60} + ${m} = ${(st % 60) + m} minutes, which is 1 hour and ${mins(en % 60)}. The extra hour was not added.`, fix: [`${clock(st)} + ${h} h is ${clock(st + 60 * h)}`, `${m} more minutes is ${clock(en)}`] };
        },
        'subtracted-minutes-wrong-way': (r) => {
          const h = r.int(1, 3), m = r.pick([12, 24, 36, 42, 48]), T = 60 * h + m, s = r.int(37, 94), D = (s * T) / 60, arr = r.int(13, 18) * 60 + r.pick([5, 10, 20, 25]), am = arr % 60, bad = arr - am - 60 * h + (m - am); if (s % 10 === 0 || am >= m || (m - am) === 30) return null;
          return { calc: true, q: `A van must arrive by ${clock(arr)}. The journey is ${N(D)} km at ${s} km/h. What is the latest time to leave?`, lines: [`T = ${N(D)} ÷ ${s} = ${hrs(T)} h`, maybe(r, `${hrs(T)} h = ${hm(T)}`), [`${clock(arr)} − ${hm(T)} = ${clock(bad)}`], maybe(r, `So it must leave by ${clock(bad)}`)], got: clock(bad), a: clock(arr - T),
            why: `This worked out ${m} − ${am} for the minutes. You must take ${m} minutes away from ${clock(arr - 60 * h)}, which goes back past the hour.`, fix: [`${clock(arr)} − ${h} h is ${clock(arr - 60 * h)}`, `${m} minutes earlier is ${clock(arr - T)}`] };
        },
        'rounded-too-soon': (r) => {
          const s = r.int(37, 98), D = r.int(50, 290), v = D / s, h = Math.floor(v), f = v - h, m = Math.round(f * 60), t = F.round(v, 1), e = Math.round(t * 60);
          if (h < 1 || h > 4 || m < 1 || m > 59 || t % 1 === 0 || Math.abs((f * 60) % 1 - 0.5) < 0.05 || dp(v, 2) || e === 60 * h + m) return null;
          return { calc: true, q: `A car travels ${D} km at ${s} km/h. How long does it take, to the nearest minute?`, lines: [maybe(r, `${D} = ${s} × T`), `${D} ÷ ${s} = ${disp(v)}`, [`T = ${n(t)} hours`], `${n(F.round(t - Math.floor(t), 1))} × 60 = ${e % 60}`, `Answer: ${hm(e)}`], got: hm(e), a: hm(60 * h + m),
            why: `The calculator shows ${disp(v)}, not ${n(t)}. The time was rounded too soon. Keep the whole display and round only at the end.`, fix: [`T = ${D} ÷ ${s} = ${disp(v)} h`, `${disp(f)} × 60 rounds to ${m} minutes`, `Answer: ${hm(60 * h + m)}`] };
        },
        'keyed-wrong-way': (r) => {
          const s = r.int(43, 96), D = r.int(60, 280), v = D / s, w = s / D, M = Math.round(v * 60), W = Math.round(w * 60); if (v < 1.2 || v > 4 || M % 60 === 0 || Math.abs((v * 60) % 1 - 0.5) < 0.05 || Math.abs((w * 60) % 1 - 0.5) < 0.05 || dp(w, 3) || dp(v, 3)) return null;
          return { calc: true, q: `How long does it take to travel ${D} km at ${s} km/h? Give your answer to the nearest minute.`, lines: [maybe(r, `S = ${s} and D = ${D}`), [`T = ${s} ÷ ${D}`], `The calculator shows ${disp(w)} hours`, `${disp(w)} × 60 rounds to ${W}`, `Answer: ${W} min`], got: `${W} min`, a: hm(M),
            why: `The numbers are the wrong way round. In 1 hour it goes ${s} km, so ${D} km must take more than 1 hour.`, fix: [`T = ${D} ÷ ${s} = ${disp(v)} h`, `${disp(v - Math.floor(v))} × 60 rounds to ${M % 60} minutes`, `Answer: ${hm(M)}`] };
        },
      },
    },
  });

  /* ---------- 7.15.05 Finding speed ---------- */
  /** journey time in minutes and distances for which the usual wrong readings also stop */
  const LONG = [[80, [48, 96, 72, 120]], [160, [96, 192, 144, 240]], [200, [160, 240, 320]], [100, [70, 140, 105]], [140, [154, 77]], [150, [69, 138, 207]]];
  const WHO = (s) => (s <= 45 ? 'boat' : 'car');
  play('7.15.05', {
    quick: {
      'metres-and-seconds': (r) => {
        const v = r.pick([2, 4, 5, 8]), t = r.int(2, 12) * 10, d = v * t; if (d % 20 || d > 500) return null;
        return { q: `A cyclist covers ${d} m in ${t} seconds.\nFind the speed in m/s.`, a: `${v} m/s`,
          x: [['divided-wrong-way', `${n(1 / v)} m/s`, `This is ${t} ÷ ${d}. Divide the distance by the time.`], ['subtracted', `${d - t} m/s`, `This takes ${t} away from ${d}. Divide to find the distance in 1 second.`]],
          why: `${d} = S × ${t}, so S = ${d} ÷ ${t} = ${v}.` };
      },
      'thirds-of-an-hour': (r) => {
        const [m, bad] = r.pick([[20, 5], [40, 2.5]]), D = (m === 20 ? 3 : 6) * r.int(1, 10), s = (D * 60) / m; if (s < 12) return null; // D is a multiple of 3, so the wrong answers are whole numbers too
        return { q: `A ${s <= 30 ? 'cyclist' : s <= 60 ? 'bus' : 'car'} travels ${D} km in ${m} minutes.\nFind the speed in km/h.`, a: `${s} km/h`,
          x: sided(r, s, [['minutes-as-decimal', `${N(D * bad)} km/h`, `This uses 0.${m / 10} hours. But ${m} minutes is ${F.frac(m, 60)} of an hour.`, D * bad], ['multiplied-by-time', `${F.mixed(D * m, 60)} km/h`, `This multiplies ${D} by ${F.frac(m, 60)}. Divide the distance by the time.`, (D * m) / 60], ['used-minutes', `${N(D / m)} km/h`, `This is ${D} ÷ ${m}, which gives km per **minute**.`, D / m]]),
          why: m === 20 ? `20 min × 3 is 1 hour, so multiply the distance by 3: ${D} × 3 = ${s}.` : `40 min is ${raw(2, 3)} h, and ${D} ÷ ${raw(2, 3)} = ${D} × ${raw(3, 2)} = ${s}.` };
      },
      'which-calculation': (r) => {
        const m = r.pick([5, 10, 20, 25, 35, 40, 50, 55]), D = r.int(2, 40); if (D > m || D < m / 4) return null;
        return { q: `A bus travels ${D} km in ${m} minutes.\nWhich calculation gives its speed in km/h?`, a: `${D} ÷ ${F.frac(m, 60)}`,
          x: [['minutes-as-decimal', `${D} ÷ ${n(m / 100)}`, `${n(m / 100)} hours is not ${m} minutes. An hour has 60 minutes.`], ['multiplied-by-time', `${D} × ${F.frac(m, 60)}`, `${F.frac(m, 60)} hour is right, but speed is distance **divided** by time.`]],
          why: `${m} min is ${raw(m, 60)} of an hour. Speed is distance ÷ time.` };
      },
      'fractions-of-an-hour': (r) => {
        const [m, k] = r.pick([[30, 2], [15, 4], [12, 5], [6, 10], [10, 6], [5, 12]]), D = r.int(2, 24), s = D * k, w = D / (m / 100); if (s < 20 || s > 120) return null;
        return { q: `A ${WHO(s)} travels ${D} km in ${m} minutes.\nFind its speed in km/h.`, a: `${s} km/h`,
          x: sided(r, s, [dp(w, 1) && ['minutes-as-decimal', `${N(w)} km/h`, `This uses ${n(m / 100)} hours. But ${m} minutes is ${F.frac(m, 60)} of an hour.`, w], ['multiplied-by-minutes', `${D * m} km/h`, `This is ${D} × ${m}. Multiply by the number of ${m}-minute parts in 1 hour, which is ${k}.`, D * m], dp(D / k, 1) && ['divided-by-fraction-wrongly', `${N(D / k)} km/h`, `This is ${D} ÷ ${k}. The speed is ${D} ÷ ${raw(1, k)}, which is ${D} × ${k}.`, D / k]]),
          why: `${m} min × ${k} is 1 hour, so multiply the distance by ${k}: ${D} × ${k} = ${s}.` };
      },
      'halves-and-quarters': (r) => {
        const T = r.pick([90, 150, 210, 75, 135]), s = 4 * r.int(5, 22), D = (s * T) / 60, h = Math.floor(T / 60), w = D / dot(T); if (!dp(D, 0)) return null;
        return { q: `A ${WHO(s)} travels ${D} km in ${hm(T)}.\nFind its average speed in km/h.`, a: `${s} km/h`,
          x: sided(r, s, [dp(w, 1) && ['minutes-as-decimal', `${N(w)} km/h`, `This uses ${n(dot(T))} hours. But ${hm(T)} is ${hrs(T)} hours.`, w], dp(D / h, 1) && ['ignored-minutes', `${N(D / h)} km/h`, `This divides by ${h}. The time is ${hm(T)}, so divide by ${hrs(T)}.`, D / h], dp(D / T, 2) && ['used-minutes', `${N(D / T)} km/h`, `This is ${D} ÷ ${T}, which gives km per **minute**.`, D / T], dp((D * T) / 60, 1) && ['multiplied-by-time', `${N((D * T) / 60)} km/h`, `This multiplies ${D} by ${hrs(T)}. Divide the distance by the time.`, (D * T) / 60]]),
          why: `S = ${D} ÷ ${hrs(T)}. ${scale(T, D)}` };
      },
      'leaves-and-arrives': (r) => {
        const c = crossing(r), s = r.int(3, 10) * 10; if (!c || c.T < 60) return null; const D = (s * c.T) / 60, w = (D * 60) / c.bad, mul = (D * c.T) / 60, e = D / dot(c.T), h = Math.floor(c.T / 60); if (!dp(D, 0) || !dp(w, 1)) return null;
        return { q: `A coach leaves at ${clock(c.st)} and arrives at ${clock(c.en)}. It travels ${D} km.\nFind its average speed.`, a: `${s} km/h`,
          x: sided(r, s, [['wrong-time-difference', `${N(w)} km/h`, `This uses ${hm(c.bad)}. From ${clock(c.st)} to ${clock(c.en)} is ${hm(c.T)}: count on to the next hour.`, w], dp(mul, 1) && ['multiplied-by-time', `${N(mul)} km/h`, `This multiplies the distance by the time. Divide ${D} by ${hrs(c.T)}.`, mul],
            dp(e, 1) && ['minutes-as-decimal', `${N(e)} km/h`, `This uses ${n(dot(c.T))} hours. But ${hm(c.T)} is ${hrs(c.T)} hours.`, e], h > 1 && dp(D / h, 1) && ['ignored-minutes', `${N(D / h)} km/h`, `This divides by ${h}. The time is ${hm(c.T)}, so divide by ${hrs(c.T)}.`, D / h], dp(D / c.T, 1) && ['used-minutes', `${N(D / c.T)} km/h`, `This is ${D} ÷ ${c.T}, which gives km per **minute**.`, D / c.T]]),
          why: `The time is ${hm(c.T)}, so S = ${D} ÷ ${hrs(c.T)}. ${scale(c.T, D)}` };
      },
    },
    spot: {
      'multiplied': (r) => {
        const s = r.int(4, 14) * 5, t = r.int(2, 5), D = s * t;
        return { q: `A car travels ${D} km in ${t} hours. Find its speed.`, lines: ['D = S × T', `${D} = S × ${t}`, [`S = ${D} × ${t}`], maybe(r, `S = ${D * t}`), `Answer: ${D * t} km/h`], got: `${D * t} km/h`, a: `${s} km/h`,
          why: `To find S, divide both sides by ${t}. Do not multiply again.`, fix: [`S = ${D} ÷ ${t} = ${s}`, `Answer: ${s} km/h`] };
      },
      'divided-by-fraction-wrongly': (r) => {
        const [m, p, q] = r.pick([[20, 1, 3], [15, 1, 4], [10, 1, 6], [12, 1, 5]]), D = q * r.int(1, 5); if (D * q < 12 || D * q > 110) return null; const f = raw(p, q);
        return { q: `A ${WHO(D * q)} travels ${D} km in ${m} minutes. Find its speed in km/h.`, lines: [`${m} min is ${f} of an hour`, maybe(r, `S = ${D} ÷ ${f}`), [`${D} ÷ ${f} = ${D / q}`], `Answer: ${D / q} km/h`], got: `${D / q} km/h`, a: `${D * q} km/h`,
          why: `This divides by ${q}. Dividing by ${f} is the same as multiplying by ${q}.`, fix: [`${D} ÷ ${f} = ${D} × ${q} = ${D * q}`, `Answer: ${D * q} km/h`] };
      },
      'easy-minutes-as-decimal': (r) => {
        const [m, k] = r.pick([[30, 2], [15, 4], [12, 5]]), D = r.int(2, 12) * 3, s = D * k, w = D / (m / 100); if (s < 20 || s > 120 || !dp(w, 1)) return null;
        return { q: `A ${WHO(s)} travels ${D} km in ${m} minutes. Find its speed in km/h.`, lines: [maybe(r, 'S = D ÷ T'), [`${m} min = ${n(m / 100)} h`], `S = ${D} ÷ ${n(m / 100)} = ${N(w)}`, `Answer: ${N(w)} km/h`], got: `${N(w)} km/h`, a: `${s} km/h`,
          why: `There are 60 minutes in an hour, not 100. ${m} minutes is ${F.frac(m, 60)} of an hour.`, fix: [`${m} min × ${k} is 1 hour`, `S = ${D} × ${k} = ${s}`, `Answer: ${s} km/h`] };
      },
      'km-per-minute': (r) => {
        const [m, k] = r.pick([[30, 2], [15, 4], [20, 3], [12, 5], [10, 6]]), D = r.int(2, 36), s = D * k; if (s < 20 || s > 120 || !dp(D / m, 1)) return null;
        return { q: `A ${WHO(s)} travels ${D} km in ${m} minutes. Find its speed in km/h.`, lines: [maybe(r, 'S = D ÷ T'), `${D} ÷ ${m} = ${N(D / m)}`, [`The speed is ${N(D / m)} km/h`]], got: `${N(D / m)} km/h`, a: `${s} km/h`,
          why: 'This is the number of km in 1 **minute**. For km/h, the time must be in hours.', fix: [`${m} min × ${k} is 1 hour`, `${D} × ${k} = ${s}`, `The speed is ${s} km/h`] };
      },
      'clock-times-taken-away': (r) => {
        const c = crossing(r), s = r.int(3, 10) * 10; if (!c || c.T < 60) return null; const D = (s * c.T) / 60, w = (D * 60) / c.bad; if (!dp(D, 0) || !dp(w, 1)) return null;
        return { q: `A coach leaves at ${clock(c.st)} and arrives at ${clock(c.en)}. It travels ${D} km. Find its average speed.`, lines: [[`From ${clock(c.st)} to ${clock(c.en)} is ${hm(c.bad)}`], maybe(r, `${hm(c.bad)} = ${hrs(c.bad)} h`), `S = ${D} ÷ ${hrs(c.bad)} = ${N(w)}`, `Answer: ${N(w)} km/h`], got: `${N(w)} km/h`, a: `${s} km/h`,
          why: 'The hours and the minutes were taken away separately, and the minutes the wrong way round. Count on from the start time.', fix: [`From ${clock(c.st)} to ${clock(c.en)} is ${hm(c.T)}, which is ${hrs(c.T)} h`, scale(c.T, D).replace(/\.$/, ''), `Answer: ${s} km/h`] };
      },
    },
    calc: {
      quick: {
        'part-of-an-hour': (r) => {
          const m = r.pick([12, 18, 24, 36, 42, 48, 54]), s = 3 * r.int(7, 39), D = (s * m) / 60; if (s % 5 === 0) return null;
          return { calc: true, q: `A ${WHO(s)} travels ${N(D)} km in ${m} minutes.\nFind its speed in km/h.`, a: `${s} km/h`,
            x: sided(r, s, [['minutes-as-decimal', `${N(D / (m / 100))} km/h`, `This uses ${n(m / 100)} hours. But ${m} minutes is ${hrs(m)} hours.`, D / (m / 100)], ['minutes-not-changed', `${N(D / m)} km/h`, `This is ${N(D)} ÷ ${m}, which gives km per **minute**. Change the minutes to hours.`, D / m], ['multiplied-by-time', `${N((D * m) / 60)} km/h`, `This multiplies ${N(D)} by ${hrs(m)}. Divide the distance by the time.`, (D * m) / 60]]),
            why: `${m} min = ${hrs(m)} h, so S = ${N(D)} ÷ ${hrs(m)} = ${s}.` };
        },
        'hours-and-minutes': (r) => {
          const [T, Ds] = r.pick(LONG), D = r.pick(Ds), a = (D * 60) / T, w = D / dot(T); if (!dp(a, 1) || !dp(w, 1) || !dp(D / T, 2)) return null; // every wrong answer is a whole number or a short decimal
          return { calc: true, q: `A lorry travels ${D} km in ${hm(T)}.\nFind its average speed in km/h.`, a: `${N(a)} km/h`,
            x: sided(r, a, [['minutes-as-decimal', `${N(w)} km/h`, `This uses ${n(dot(T))} hours. But ${T % 60} minutes is ${F.frac(T % 60, 60)} of an hour.`, w], ['used-minutes', `${N(D / T)} km/h`, `This is ${D} ÷ ${T}, which gives km per **minute**.`, D / T], dp(D / Math.floor(T / 60), 1) && ['ignored-minutes', `${N(D / Math.floor(T / 60))} km/h`, `This divides by ${Math.floor(T / 60)}. The time is ${hm(T)}, so divide by ${F.mixed(T, 60)}.`, D / Math.floor(T / 60)]]),
            why: `${hm(T)} = ${F.mixed(T, 60)} h, so S = ${D} ÷ ${F.mixed(T, 60)} = ${N(a)}.` };
        },
        'speed-to-1-dp': (r) => {
          const T = 60 * r.int(1, 3) + r.int(7, 56), D = r.int(60, 290), h = Math.floor(T / 60), t = F.round(T / 60, 1), s = (D * 60) / T, w = D / dot(T), e = D / t; if (T % 3 === 0 || t % 1 === 0 || s < 42 || s > 98 || !ok1(s, w, e) || !apart(s, e, 0.3) || !apart(w, e, 0.3)) return null;
          const k = D / h + (T % 60) / 60;
          return { calc: true, q: `A car travels ${D} km in ${hm(T)}.\nFind its average speed in km/h. ${DP1}`, a: `${one(s)} km/h`,
            x: two(r, [['minutes-as-decimal', `${one(w)} km/h`, `This uses ${n(dot(T))} hours. But ${hm(T)} is ${disp(T / 60)} hours.`], ['rounded-too-soon', `${one(e)} km/h`, `This rounds the time to ${n(t)} hours first. Use the whole display, and round only at the end.`], ok1(k) && apart(k, w, 0.3) && ['missing-brackets', `${one(k)} km/h`, `This is ${D} ÷ ${h} + ${T % 60} ÷ 60 without brackets. Divide ${D} by the **whole** time.`]]),
            why: `${hm(T)} = ${disp(T / 60)} h. S = ${D} ÷ ${disp(T / 60)} = ${disp(s)}, which rounds to ${one(s)}.` };
        },
        'start-and-finish-times': (r) => {
          const c = crossing(r, [72, 84, 96, 108, 114, 126, 138, 144, 156, 162]), D = r.int(60, 260); if (!c) return null; const s = (D * 60) / c.T, w = (D * 60) / c.bad, e = D / dot(c.T), h = Math.floor(c.T / 60), k = D / h + (c.T % 60) / 60; if (s < 42 || s > 100 || !ok1(s, w, e)) return null;
          return { calc: true, q: `A coach leaves at ${clock(c.st)} and arrives at ${clock(c.en)}. It travels ${D} km.\nFind its average speed. ${DP1}`, a: `${one(s)} km/h`,
            x: sided(r, s, [['wrong-time-difference', `${one(w)} km/h`, `This uses ${hm(c.bad)}. From ${clock(c.st)} to ${clock(c.en)} is ${hm(c.T)}: count on to the next hour.`, w], ['minutes-as-decimal', `${one(e)} km/h`, `This uses ${n(dot(c.T))} hours. But ${hm(c.T)} is ${hrs(c.T)} hours.`, e],
              h > 1 && F.round(k, 1) % 1 !== 0 && apart(k, e, 0.3) && ['missing-brackets', `${one(k)} km/h`, `This is ${D} ÷ ${h} + ${c.T % 60} ÷ 60 without brackets. Divide ${D} by the **whole** time.`, k]]),
            why: `The time is ${hm(c.T)}, which is ${hrs(c.T)} h. S = ${D} ÷ ${hrs(c.T)} = ${disp(s)}, which rounds to ${one(s)}.` };
        },
        'runner-in-km-h': (r) => {
          const d = r.pick([100, 200, 400, 800]), v0 = r.int(41, 74) / 10, t = F.round(d / v0, 1), v = d / t, k = v * 3.6, e = Math.round(v) * 3.6; if (t % 1 === 0 || !ok1(v, k, e) || !apart(k, e, 0.4)) return null;
          return { calc: true, q: `A runner covers ${d} m in ${n(t)} seconds.\nFind the speed in **km/h**. ${DP1}`, a: `${one(k)} km/h`,
            x: [['left-in-m-s', `${one(v)} km/h`, `This is ${d} ÷ ${n(t)}, so it is the speed in m/s. Multiply by 3.6 to change it to km/h.`], ['rounded-too-soon', `${one(e)} km/h`, `This rounds the speed to ${Math.round(v)} m/s first. Use the whole display, and round only at the end.`]],
            why: `S = ${d} ÷ ${n(t)} = ${disp(v)} m/s. Then ${disp(v)} × 3.6 = ${disp(k)}, which rounds to ${one(k)}.` };
        },
        'which-keys': (r) => {
          const h = r.int(1, 3), m = r.int(7, 56), D = Math.round((r.int(42, 98) * (60 * h + m)) / 60); if (m % 10 === 0) return null;
          return { q: `A car travels ${D} km in ${h} h ${m} min.\nWhich calculation gives its speed in km/h?`, a: `${D} ÷ (${h} + ${m} ÷ 60)`,
            x: two(r, [['missing-brackets', `${D} ÷ ${h} + ${m} ÷ 60`, `This divides ${D} by ${h} only. Put brackets around the whole time.`], ['minutes-as-decimal', `${D} ÷ (${h} + ${m} ÷ 100)`, 'An hour has 60 minutes, not 100.'], ['multiplied-by-time', `${D} × (${h} + ${m} ÷ 60)`, 'The time is right, but speed is distance **÷** time.']]),
            why: `The time is ${h} + ${m} ÷ 60 hours. Divide ${D} by all of it, so it needs brackets.` };
        },
      },
      spot: {
        'minutes-as-decimal': (r) => {
          const m = r.pick([12, 18, 24, 36, 42, 48, 54]), D = r.int(9, 88), s = (D * 60) / m, w = (D * 100) / m; if (s < 21 || s > 105 || !ok1(s, w)) return null;
          return { calc: true, q: `A ${WHO(s)} travels ${D} km in ${m} minutes. Find its speed in km/h. ${DP1}`, lines: [maybe(r, 'Change the minutes to hours'), [`${m} min = ${n(m / 100)} h`], `S = ${D} ÷ ${n(m / 100)} = ${disp(w)}`, `Answer: ${one(w)} km/h`], got: `${one(w)} km/h`, a: `${one(s)} km/h`,
            why: `There are 60 minutes in an hour, not 100. Divide ${m} by 60.`, fix: [`${m} min = ${hrs(m)} h`, `S = ${D} ÷ ${hrs(m)} = ${disp(s)}`, `Answer: ${one(s)} km/h`] };
        },
        'minutes-not-changed': (r) => {
          const m = r.pick([12, 18, 24, 36, 42, 48]), s = r.int(7, 35) * 3, D = (s * m) / 60; if (s % 10 === 0 || !dp(D, 1)) return null;
          return { calc: true, q: `A ${WHO(s)} travels ${N(D)} km in ${m} minutes. Find its speed in km/h.`, lines: [maybe(r, 'S = D ÷ T'), `${N(D)} ÷ ${m} = ${N(D / m)}`, [`The speed is ${N(D / m)} km/h`]], got: `${N(D / m)} km/h`, a: `${s} km/h`,
            why: `This is the number of km in 1 **minute**. For km/h, the time must be in hours.`, fix: [`${m} min is ${hrs(m)} h`, `${N(D)} ÷ ${hrs(m)} = ${s}`, `The speed is ${s} km/h`] };
        },
        'wrong-time-difference': (r) => {
          const c = crossing(r, [72, 84, 96, 108, 114, 126, 138, 144, 156, 162]), D = r.int(60, 260); if (!c) return null; const s = (D * 60) / c.T, w = (D * 60) / c.bad; if (s < 42 || s > 100 || !ok1(s, w)) return null;
          return { calc: true, q: `A coach leaves at ${clock(c.st)} and arrives at ${clock(c.en)}. It travels ${D} km. Find its average speed. ${DP1}`, lines: [[`From ${clock(c.st)} to ${clock(c.en)} is ${hm(c.bad)}`], maybe(r, `${hm(c.bad)} = ${hrs(c.bad)} h`), `S = ${D} ÷ ${hrs(c.bad)} = ${disp(w)}`, `Answer: ${one(w)} km/h`], got: `${one(w)} km/h`, a: `${one(s)} km/h`,
            why: 'The hours and the minutes were taken away separately, and the minutes the wrong way round. Count on from the start time.', fix: [`From ${clock(c.st)} to ${clock(c.en)} is ${hm(c.T)}, which is ${hrs(c.T)} h`, `S = ${D} ÷ ${hrs(c.T)} = ${disp(s)}`, `Answer: ${one(s)} km/h`] };
        },
        'missing-brackets': (r) => {
          const h = r.int(1, 3), m = r.int(7, 56), T = 60 * h + m, D = r.int(60, 290), s = (D * 60) / T, w = D / h + m / 60; if (m % 10 === 0 || s < 42 || s > 98 || !ok1(s, w)) return null;
          return { calc: true, q: `A car travels ${D} km in ${h} h ${m} min. Find its average speed in km/h. ${DP1}`, lines: [maybe(r, 'S = D ÷ T'), `T = ${h} + ${m} ÷ 60`, [`S = ${D} ÷ ${h} + ${m} ÷ 60`], `The calculator shows ${disp(w)}`, `Answer: ${one(w)} km/h`], got: `${one(w)} km/h`, a: `${one(s)} km/h`,
            why: `The calculator divided ${D} by ${h} only, then added ${m} ÷ 60. The whole time needs brackets.`, fix: [`S = ${D} ÷ (${h} + ${m} ÷ 60) = ${disp(s)}`, `Answer: ${one(s)} km/h`] };
        },
        'rounded-too-soon': (r) => {
          const T = 60 * r.int(1, 3) + r.int(7, 56), D = r.int(60, 290), t = F.round(T / 60, 1), s = (D * 60) / T, w = D / t; if (T % 3 === 0 || t % 1 === 0 || s < 42 || s > 98 || !ok1(s, w) || !apart(s, w, 0.3)) return null;
          return { calc: true, q: `A car travels ${D} km in ${hm(T)}. Find its average speed in km/h. ${DP1}`, lines: [`${T % 60} ÷ 60 = ${disp((T % 60) / 60)}`, maybe(r, 'S = D ÷ T'), [`${hm(T)} = ${n(t)} h`], `S = ${D} ÷ ${n(t)} = ${disp(w)}`, `Answer: ${one(w)} km/h`], got: `${one(w)} km/h`, a: `${one(s)} km/h`,
            why: `The time was rounded too soon. ${n(t)} h is ${hm(Math.round(t * 60))}, not ${hm(T)}. Keep the whole display and round only at the end.`, fix: [`S = ${D} ÷ ${disp(T / 60)} = ${disp(s)}`, `Answer: ${one(s)} km/h`] };
        },
      },
    },
  });

  /* ---------- 7.15.06 Average speed for a whole journey ---------- */
  /** every two-part drive with friendly numbers: t in hours, s in km/h, a = true average, mean = mean of the speeds */
  const drives = (stop) => {
    const out = [], TT = [0.5, 1, 1.5, 2, 3];
    for (const t1 of TT) for (const t2 of TT) for (let s1 = 40; s1 <= 110; s1 += 10) for (let s2 = 40; s2 <= 110; s2 += 10) {
      if (t1 === t2 || s1 === s2) continue;
      const D = s1 * t1 + s2 * t2, T = t1 + t2 + stop, a = D / T, mean = (s1 + s2) / 2;
      if (dp(a, 0) && a !== mean) out.push({ t1, t2, s1, s2, d1: s1 * t1, d2: s2 * t2, D, T, a, mean });
    }
    return out;
  };
  const DR = drives(0), DS = drives(0.5).filter((j) => dp(j.D / (j.T - 0.5), 1) && j.D / (j.T - 0.5) !== j.mean);
  /** there and back: d km each way */
  const BACK = [];
  for (const [who, S] of [['walks', [3, 4, 5, 6]], ['cycles', [10, 12, 15, 20, 24, 30]], ['drives', [30, 40, 50, 60, 80]]]) for (const s1 of S) for (const s2 of S) for (let d = 2; d <= (who === 'drives' ? 120 : who === 'cycles' ? 60 : 12); d++) {
    const t1 = d / s1, t2 = d / s2; if (s1 !== s2 && dp(t1 * 2, 0) && dp(t2 * 2, 0) && t1 + t2 <= 6 && dp((2 * d) / (t1 + t2), 1) && dp(d / (t1 + t2), 1)) BACK.push({ who, d, s1, s2, t1, t2, T: t1 + t2 });
  }
  /** walk then run, in minutes, with a total that is easy to misread (75 min as 0.75 h) */
  const MIX = [];
  for (const m1 of [15, 30, 45, 60]) for (const m2 of [15, 30, 45]) for (const s1 of [4, 5, 6]) for (const s2 of [8, 10, 12]) {
    const T = m1 + m2, D = (s1 * m1 + s2 * m2) / 60; if (T !== 60 && T < 100 && dp(D, 1) && dp((D * 60) / T, 1) && dp((D * 100) / T, 1) && (D * 60) / T !== (s1 + s2) / 2) MIX.push({ m1, m2, s1, s2, d1: (s1 * m1) / 60, d2: (s2 * m2) / 60, T, D });
  }
  const goes = (j) => `A driver travels ${n(j.d1)} km in ${hours(j.t1)}, then ${n(j.d2)} km in ${hours(j.t2)}.`;
  /** drives, stops and return trips with totals that divide easily on paper */
  const easyT = (T) => [1.5, 2, 2.5, 3, 4, 5].includes(T);
  const DRP = DR.filter((j) => easyT(j.T)), DSP = DS.filter((j) => easyT(j.T)), BACKP = BACK.filter((j) => easyT(j.T)), MIXP = MIX.filter((j) => [30, 45, 60, 75, 90].includes(j.T));
  /** a two-part drive with awkward times (in minutes) and distances: v1, v2 and a are not rounded */
  const awkward = (r, stop = 0) => {
    const t1 = r.int(35, 130), t2 = r.int(35, 130), d1 = r.int(25, 180), d2 = r.int(25, 180), v1 = (d1 * 60) / t1, v2 = (d2 * 60) / t2, T = t1 + t2 + stop, D = d1 + d2;
    if ([v1, v2].some((v) => v < 38 || v > 108) || Math.abs(v1 - v2) < 9 || Math.abs(t1 - t2) < 12 || [t1, t2].some((t) => t % 10 === 0)) return null;
    return { t1, t2, d1, d2, v1, v2, T, D, a: (D * 60) / T, mean: (v1 + v2) / 2 };
  };
  /** a two-part drive with speeds given, where the times do not stop */
  const bySpeed = (r) => {
    const s1 = r.int(41, 98), s2 = r.int(41, 98), d1 = r.int(25, 180), d2 = r.int(25, 180), t1 = d1 / s1, t2 = d2 / s2, T = t1 + t2, D = d1 + d2;
    if ((s1 + s2) % 2 === 0 || Math.abs(s1 - s2) < 9 || Math.abs(t1 - t2) < 0.2 || dp(t1, 2) || dp(t2, 2) || t1 < 0.5 || t2 < 0.5 || T > 5) return null;
    return { s1, s2, d1, d2, t1, t2, T, D, a: D / T, mean: (s1 + s2) / 2 };
  };
  /** there and back with awkward numbers */
  const awkwardBack = (r) => {
    const [who, lo, hi, dl, dh] = r.pick([['cycles', 11, 27, 13, 58], ['drives', 41, 88, 47, 180], ['walks', 3, 6, 4, 13]]), s1 = r.int(lo, hi), s2 = r.int(lo, hi), d = r.int(dl, dh), t1 = d / s1, t2 = d / s2, T = t1 + t2;
    if ((s1 + s2) % 2 === 0 || Math.max(s1, s2) < 1.25 * Math.min(s1, s2) || T > 6.5 || dp(t1, 2) || dp(t2, 2)) return null;
    return { who, s1, s2, d, t1, t2, T, a: (2 * d) / T, mean: (s1 + s2) / 2 };
  };
  /** walk then run, times in minutes */
  const awkwardMix = (r) => {
    const m1 = r.int(13, 58), m2 = r.int(13, 47), d1 = r.int(9, 58) / 10, d2 = r.int(21, 88) / 10, v1 = (d1 * 60) / m1, v2 = (d2 * 60) / m2, T = m1 + m2, D = d1 + d2;
    if (v1 < 3.8 || v1 > 6.4 || v2 < 8 || v2 > 13 || T % 10 === 0 || T === 60) return null;
    return { m1, m2, d1, d2, v1, v2, T, D, a: (D * 60) / T, mean: (v1 + v2) / 2 };
  };
  const drove = (j, mid = 'then') => `A driver travels ${j.d1} km in ${hm(j.t1)}, ${mid} ${j.d2} km in ${hm(j.t2)}.`;
  play('7.15.06', {
    quick: {
      'two-parts-by-hand': (r) => {
        const j = r.pick(DRP); if (j.T === 2) return null;
        return { q: `${goes(j)}\nFind the average speed for the whole journey.`, a: `${n(j.a)} km/h`,
          x: [['mean-of-speeds', `${n(j.mean)} km/h`, `This is the mean of ${j.s1} and ${j.s2}. The two parts take different times, so this does not work.`], ['divided-by-parts', `${n(j.D / 2)} km/h`, `This is the total distance ÷ 2, because there are 2 parts. Divide by the total time.`]],
          why: `Total distance = ${n(j.D)} km and total time = ${n(j.T)} h. ${div(j.D, j.T)}.` };
      },
      'given-speeds-by-hand': (r) => {
        const j = r.pick(DRP), w = j.D / j.t1; if (!dp(w, 0) || w > 160) return null;
        return { q: `A car travels ${n(j.d1)} km at ${j.s1} km/h, then ${n(j.d2)} km at ${j.s2} km/h.\nFind the average speed for the whole journey.`, a: `${n(j.a)} km/h`,
          x: [['mean-of-speeds', `${n(j.mean)} km/h`, `This is (${j.s1} + ${j.s2}) ÷ 2. The two parts take different times, so find the total time.`], ['one-time-only', `${n(w)} km/h`, `This divides the total distance by the first time only. Add on the ${n(j.t2)} h for the second part.`]],
          why: `The times are ${n(j.t1)} h and ${n(j.t2)} h. ${div(j.D, j.T)}.` };
      },
      'with-a-stop-by-hand': (r) => {
        const j = r.pick(DSP), w = j.D / (j.T - 0.5);
        return { q: `A driver travels ${n(j.d1)} km in ${hours(j.t1)}, stops for 30 minutes, then travels ${n(j.d2)} km in ${hours(j.t2)}.\nFind the average speed for the whole journey.`, a: `${n(j.a)} km/h`,
          x: [['left-out-stop', `${N(w)} km/h`, 'The 30 minutes for the stop was left out. The total time includes stops.'], ['mean-of-speeds', `${n(j.mean)} km/h`, `This is the mean of ${j.s1} and ${j.s2}. Use total distance ÷ total time.`]],
          why: `Total time = ${n(j.t1)} + 0.5 + ${n(j.t2)} = ${n(j.T)} h. Then ${div(j.D, j.T)}.` };
      },
      'there-and-back-by-hand': (r) => {
        const j = r.pick(BACKP), nm = r.name();
        return { q: `${nm} ${j.who} ${j.d} km at ${j.s1} km/h, then comes back the same way at ${j.s2} km/h.\nFind the average speed for the whole journey.`, a: `${N((2 * j.d) / j.T)} km/h`,
          x: [['mean-of-speeds', `${n((j.s1 + j.s2) / 2)} km/h`, `This is the mean of the speeds. ${nm} spends more time at the slower speed.`], ['one-way-distance', `${N(j.d / j.T)} km/h`, `This uses only ${j.d} km. There and back is ${2 * j.d} km.`]],
          why: `The times are ${n(j.t1)} h and ${n(j.t2)} h. ${div(2 * j.d, j.T)}.` };
      },
      'easy-times-in-minutes': (r) => {
        const j = r.pick(MIXP), nm = r.name();
        return { q: `${nm} walks ${n(j.d1)} km in ${j.m1} minutes, then runs ${n(j.d2)} km in ${j.m2} minutes.\nFind the average speed for the whole journey in km/h.`, a: `${N((j.D * 60) / j.T)} km/h`,
          x: [['minutes-as-decimal', `${N((j.D * 100) / j.T)} km/h`, `This uses ${n(j.T / 100)} hours. But ${j.T} minutes is ${j.T === 60 ? '1 hour' : hrs(j.T) + ' hours'}.`], ['mean-of-speeds', `${n((j.s1 + j.s2) / 2)} km/h`, `This is the mean of ${j.s1} and ${j.s2}. Use total distance ÷ total time.`]],
          why: `${n(j.D)} km in ${j.T} minutes. ${scale(j.T, j.D, j.T + ' minutes')}` };
      },
      'which-calculation': (r) => {
        const j = r.pick(DR);
        return { q: `${goes(j)}\nWhich calculation gives the average speed for the whole journey?`, a: `(${n(j.d1)} + ${n(j.d2)}) ÷ (${n(j.t1)} + ${n(j.t2)})`,
          x: [['mean-of-speeds', `(${j.s1} + ${j.s2}) ÷ 2`, `${j.s1} and ${j.s2} are the two speeds. The mean of the speeds does not work, because the times are different.`], ['added-speeds', `${n(j.d1)} ÷ ${n(j.t1)} + ${n(j.d2)} ÷ ${n(j.t2)}`, 'This adds the two speeds together. The car was never that fast.']],
          why: 'Average speed is the total distance ÷ the total time.' };
      },
    },
    spot: {
      'mean-of-speeds-by-hand': (r) => {
        const j = r.pick(DRP);
        return { q: `${goes(j)} Find the average speed for the whole journey.`, lines: [`Part 1: ${n(j.d1)} ÷ ${n(j.t1)} = ${j.s1} km/h`, `Part 2: ${n(j.d2)} ÷ ${n(j.t2)} = ${j.s2} km/h`, [`Average speed = (${j.s1} + ${j.s2}) ÷ 2`], maybe(r, `${j.s1 + j.s2} ÷ 2 = ${n(j.mean)}`), `Answer: ${n(j.mean)} km/h`], got: `${n(j.mean)} km/h`, a: `${n(j.a)} km/h`,
          why: 'The two parts take different times, so the mean of the speeds does not work. Use total distance ÷ total time.', fix: [`Total distance = ${n(j.d1)} + ${n(j.d2)} = ${n(j.D)}`, `Total time = ${n(j.t1)} + ${n(j.t2)} = ${n(j.T)}`, `${n(j.D)} ÷ ${n(j.T)} = ${n(j.a)} km/h`] };
      },
      'divided-by-parts': (r) => {
        const j = r.pick(DRP); if (j.T === 2) return null;
        return { q: `${goes(j)} Find the average speed for the whole journey.`, lines: [`Total distance = ${n(j.d1)} + ${n(j.d2)} = ${n(j.D)} km`, maybe(r, 'There are 2 parts'), [`Average speed = ${n(j.D)} ÷ 2`], `Answer: ${n(j.D / 2)} km/h`], got: `${n(j.D / 2)} km/h`, a: `${n(j.a)} km/h`,
          why: `This divides by the number of parts. Divide by the total time, which is ${n(j.T)} hours.`, fix: [`Total time = ${n(j.t1)} + ${n(j.t2)} = ${n(j.T)} h`, `${n(j.D)} ÷ ${n(j.T)} = ${n(j.a)} km/h`] };
      },
      'left-out-stop-by-hand': (r) => {
        const j = r.pick(DSP), t = j.T - 0.5, w = j.D / t;
        return { q: `A driver travels ${n(j.d1)} km in ${hours(j.t1)}, stops for 30 minutes, then travels ${n(j.d2)} km in ${hours(j.t2)}. Find the average speed for the whole journey.`, lines: [maybe(r, `Total distance = ${n(j.d1)} + ${n(j.d2)} = ${n(j.D)} km`), [`Total time = ${n(j.t1)} + ${n(j.t2)} = ${n(t)} h`], `${n(j.D)} ÷ ${n(t)} = ${N(w)}`, `Answer: ${N(w)} km/h`], got: `${N(w)} km/h`, a: `${n(j.a)} km/h`,
          why: 'The stop was left out. The total time includes the 30 minutes when the driver stopped.', fix: [`Total time = ${n(j.t1)} + 0.5 + ${n(j.t2)} = ${n(j.T)} h`, `${n(j.D)} ÷ ${n(j.T)} = ${n(j.a)}`, `Answer: ${n(j.a)} km/h`] };
      },
      'one-way-distance-by-hand': (r) => {
        const j = r.pick(BACKP), nm = r.name(), a = (2 * j.d) / j.T, w = j.d / j.T;
        return { q: `${nm} ${j.who} ${j.d} km at ${j.s1} km/h, then comes back the same way at ${j.s2} km/h. Find the average speed for the whole journey.`, lines: [`There: ${j.d} ÷ ${j.s1} = ${n(j.t1)} h.  Back: ${j.d} ÷ ${j.s2} = ${n(j.t2)} h`, maybe(r, `Total time = ${n(j.t1)} + ${n(j.t2)} = ${n(j.T)} h`), [`Total distance = ${j.d} km`], `${j.d} ÷ ${n(j.T)} = ${N(w)}`, `Answer: ${N(w)} km/h`], got: `${N(w)} km/h`, a: `${N(a)} km/h`,
          why: `This is the distance one way only. There **and** back is 2 × ${j.d} = ${2 * j.d} km.`, fix: [`Total distance = 2 × ${j.d} = ${2 * j.d} km`, `${2 * j.d} ÷ ${n(j.T)} = ${N(a)}`, `Answer: ${N(a)} km/h`] };
      },
      'easy-minutes-as-decimal': (r) => {
        const j = r.pick(MIXP), nm = r.name(), w = (j.D * 100) / j.T, a = (j.D * 60) / j.T;
        return { q: `${nm} walks ${n(j.d1)} km in ${j.m1} minutes, then runs ${n(j.d2)} km in ${j.m2} minutes. Find the average speed for the whole journey in km/h.`, lines: [`Total distance = ${n(j.d1)} + ${n(j.d2)} = ${n(j.D)} km`, maybe(r, `Total time = ${j.m1} + ${j.m2} = ${j.T} minutes`), [`${j.T} minutes = ${n(j.T / 100)} h`], `${n(j.D)} ÷ ${n(j.T / 100)} = ${N(w)} km/h`], got: `${N(w)} km/h`, a: `${N(a)} km/h`,
          why: `There are 60 minutes in an hour, not 100. Divide ${j.T} by 60.`, fix: [`${j.T} minutes = ${hrs(j.T)} h`, `${n(j.D)} ÷ ${hrs(j.T)} = ${N(a)} km/h`] };
      },
    },
    calc: {
      quick: {
        'two-parts': (r) => {
          const j = awkward(r), b = j && (j.d1 + j.d2) / (dot(j.t1) + dot(j.t2)); if (!j || !ok1(j.a, j.mean, b) || !apart(j.a, j.mean, 0.4) || !apart(b, j.mean, 0.4)) return null;
          return { calc: true, q: `${drove(j)}\nFind the average speed for the whole journey in km/h. ${DP1}`, a: `${one(j.a)} km/h`,
            x: two(r, [['mean-of-speeds', `${one(j.mean)} km/h`, `This is the mean of the two speeds. The two parts take different times, so this does not work.`], ['minutes-as-decimal', `${one(b)} km/h`, `This uses ${n(dot(j.t1))} + ${n(dot(j.t2))} hours. Divide the minutes by 60 to change them to hours.`], j.D % 2 && j.T !== 120 && ['divided-by-parts', `${n(j.D / 2)} km/h`, `This is the total distance ÷ 2, because there are 2 parts. Divide by the total time.`]]),
            why: `${j.D} km in ${hm(j.T)}, which is ${disp(j.T / 60)} h. ${j.D} ÷ ${disp(j.T / 60)} = ${disp(j.a)}, which rounds to ${one(j.a)}.` };
        },
        'given-speeds': (r) => {
          const j = bySpeed(r); if (!j) return null; const t = F.round(j.t1, 1) + F.round(j.t2, 1), e = j.D / t, w = j.D / j.t1; if (!ok1(j.a, e, w) || !apart(j.a, j.mean, 0.4) || !apart(j.a, e, 0.3) || !apart(e, j.mean, 0.3) || w > 160) return null;
          return { calc: true, q: `A car travels ${j.d1} km at ${j.s1} km/h, then ${j.d2} km at ${j.s2} km/h.\nFind the average speed for the whole journey. ${DP1}`, a: `${one(j.a)} km/h`,
            x: two(r, [['mean-of-speeds', `${n(j.mean)} km/h`, `This is (${j.s1} + ${j.s2}) ÷ 2. The two parts take different times, so find the total time.`], ['one-time-only', `${one(w)} km/h`, `This divides the total distance by the first time only. Add on the time for the second part.`], ['rounded-too-soon', `${one(e)} km/h`, `This rounds the times to ${n(F.round(j.t1, 1))} h and ${n(F.round(j.t2, 1))} h first. Round only at the end.`]]),
            why: `The times are ${disp(j.t1)} h and ${disp(j.t2)} h, which make ${disp(j.T)} h. ${j.D} ÷ ${disp(j.T)} = ${disp(j.a)}, which rounds to ${one(j.a)}.` };
        },
        'with-a-stop': (r) => {
          const stop = r.pick([12, 15, 18, 25, 35]), j = awkward(r, stop), w = j && (j.D * 60) / (j.T - stop); if (!j || !ok1(j.a, j.mean, w) || !apart(w, j.mean, 0.4)) return null;
          return { calc: true, q: `${drove(j, `stops for ${stop} minutes, then travels`)}\nFind the average speed for the whole journey in km/h. ${DP1}`, a: `${one(j.a)} km/h`,
            x: [['left-out-stop', `${one(w)} km/h`, `The ${stop} minutes for the stop were left out. The total time includes stops.`], ['mean-of-speeds', `${one(j.mean)} km/h`, `This is the mean of the two speeds. Use total distance ÷ total time.`]],
            why: `The total time is ${hm(j.T)} with the stop, which is ${disp(j.T / 60)} h. ${j.D} ÷ ${disp(j.T / 60)} = ${disp(j.a)}, which rounds to ${one(j.a)}.` };
        },
        'there-and-back': (r) => {
          const j = awkwardBack(r), nm = r.name(); if (!j || !ok1(j.a, j.a / 2) || !apart(j.a, j.mean, 0.1)) return null;
          return { calc: true, q: `${nm} ${j.who} ${j.d} km at ${j.s1} km/h, then comes back the same way at ${j.s2} km/h.\nFind the average speed for the whole journey. ${DP1}`, a: `${one(j.a)} km/h`,
            x: [['mean-of-speeds', `${n(j.mean)} km/h`, `This is the mean of the speeds. ${nm} spends more time at the slower speed.`], ['one-way-distance', `${one(j.a / 2)} km/h`, `This uses only ${j.d} km. There and back is ${2 * j.d} km.`]],
            why: `The total time is ${disp(j.t1)} + ${disp(j.t2)} = ${disp(j.T)} h. ${2 * j.d} ÷ ${disp(j.T)} = ${disp(j.a)}, which rounds to ${one(j.a)}.` };
        },
        'times-in-minutes': (r) => {
          const j = awkwardMix(r), nm = r.name(); if (!j) return null; const w = (j.D * 100) / j.T; if (!ok1(j.a, j.mean, w) || !apart(j.a, j.mean, 0.2) || !apart(w, j.mean, 0.2)) return null;
          return { calc: true, q: `${nm} walks ${n(j.d1)} km in ${j.m1} minutes, then runs ${n(j.d2)} km in ${j.m2} minutes.\nFind the average speed for the whole journey in km/h. ${DP1}`, a: `${one(j.a)} km/h`,
            x: [['minutes-as-decimal', `${one(w)} km/h`, `This uses ${n(j.T / 100)} hours. But ${j.T} minutes is ${disp(j.T / 60)} hours.`], ['mean-of-speeds', `${one(j.mean)} km/h`, `This is the mean of the walking speed and the running speed. Use total distance ÷ total time.`]],
            why: `${N(j.D)} km in ${j.T} minutes, which is ${disp(j.T / 60)} h. ${N(j.D)} ÷ ${disp(j.T / 60)} = ${disp(j.a)}, which rounds to ${one(j.a)}.` };
        },
        'which-keys': (r) => {
          const u = r.pick([[1.4, 1.75], [2.3, 1.2], [0.8, 1.35], [1.7, 0.6], [1.25, 2.1], [2.6, 0.9]]), [t1, t2] = r.shuffle(u), d1 = Math.round(t1 * r.int(43, 97)), d2 = Math.round(t2 * r.int(43, 97));
          return { q: `A driver travels ${d1} km in ${n(t1)} hours, then ${d2} km in ${n(t2)} hours.\nWhich calculation gives the average speed for the whole journey?`, a: `(${d1} + ${d2}) ÷ (${n(t1)} + ${n(t2)})`,
            x: two(r, [['missing-brackets', `${d1} + ${d2} ÷ ${n(t1)} + ${n(t2)}`, `Without brackets, this divides only ${d2} by only ${n(t1)}.`], ['one-bracket', `(${d1} + ${d2}) ÷ ${n(t1)} + ${n(t2)}`, `This divides by ${n(t1)} only, then adds ${n(t2)}. The total time needs brackets too.`], ['mean-of-speeds', `(${d1} ÷ ${n(t1)} + ${d2} ÷ ${n(t2)}) ÷ 2`, 'This is the mean of the two speeds. The parts take different times, so this does not work.']]),
            why: 'Average speed is the total distance ÷ the total time, and each total needs brackets.' };
        },
      },
      spot: {
        'mean-of-speeds': (r) => {
          const j = awkward(r); if (!j || !ok1(j.a, j.mean) || !apart(j.a, j.mean, 0.4)) return null;
          return { calc: true, q: `${drove(j)} Find the average speed for the whole journey in km/h. ${DP1}`, lines: [`Part 1: ${j.d1} ÷ ${disp(j.t1 / 60)} = ${disp(j.v1)}`, `Part 2: ${j.d2} ÷ ${disp(j.t2 / 60)} = ${disp(j.v2)}`, [`Average speed = (${disp(j.v1)} + ${disp(j.v2)}) ÷ 2`], `Answer: ${one(j.mean)} km/h`], got: `${one(j.mean)} km/h`, a: `${one(j.a)} km/h`,
            why: 'The two parts take different times, so the mean of the speeds does not work. Use total distance ÷ total time.', fix: [`Total distance = ${j.d1} + ${j.d2} = ${j.D} km`, `Total time = ${hm(j.T)} = ${disp(j.T / 60)} h`, `${j.D} ÷ ${disp(j.T / 60)} = ${disp(j.a)}`, `Answer: ${one(j.a)} km/h`] };
        },
        'left-out-stop': (r) => {
          const stop = r.pick([12, 15, 18, 25, 35]), j = awkward(r, stop), t = j && j.T - stop, w = j && (j.D * 60) / t; if (!j || !ok1(j.a, w)) return null;
          return { calc: true, q: `${drove(j, `stops for ${stop} minutes, then travels`)} Find the average speed for the whole journey in km/h. ${DP1}`, lines: [maybe(r, `Total distance = ${j.d1} + ${j.d2} = ${j.D} km`), [`Total time = ${hm(j.t1)} + ${hm(j.t2)} = ${hm(t)}`], `${j.D} ÷ ${disp(t / 60)} = ${disp(w)}`, `Answer: ${one(w)} km/h`], got: `${one(w)} km/h`, a: `${one(j.a)} km/h`,
            why: `The stop was left out. The total time includes the ${stop} minutes when the driver stopped.`, fix: [`Total time = ${hm(t)} + ${stop} min = ${hm(j.T)}`, `${j.D} ÷ ${disp(j.T / 60)} = ${disp(j.a)}`, `Answer: ${one(j.a)} km/h`] };
        },
        'one-way-distance': (r) => {
          const j = awkwardBack(r), nm = r.name(); if (!j || !ok1(j.a, j.a / 2)) return null;
          return { calc: true, q: `${nm} ${j.who} ${j.d} km at ${j.s1} km/h, then comes back the same way at ${j.s2} km/h. Find the average speed for the whole journey. ${DP1}`, lines: [`Total time = ${j.d} ÷ ${j.s1} + ${j.d} ÷ ${j.s2} = ${disp(j.T)} h`, [`Total distance = ${j.d} km`], `${j.d} ÷ ${disp(j.T)} = ${disp(j.a / 2)}`, `Answer: ${one(j.a / 2)} km/h`], got: `${one(j.a / 2)} km/h`, a: `${one(j.a)} km/h`,
            why: `This is the distance one way only. There **and** back is 2 × ${j.d} = ${2 * j.d} km.`, fix: [`Total distance = 2 × ${j.d} = ${2 * j.d} km`, `${2 * j.d} ÷ ${disp(j.T)} = ${disp(j.a)}`, `Answer: ${one(j.a)} km/h`] };
        },
        'minutes-as-decimal': (r) => {
          const j = awkwardMix(r), nm = r.name(); if (!j) return null; const w = (j.D * 100) / j.T; if (!ok1(j.a, w)) return null;
          return { calc: true, q: `${nm} walks ${n(j.d1)} km in ${j.m1} minutes, then runs ${n(j.d2)} km in ${j.m2} minutes. Find the average speed for the whole journey in km/h. ${DP1}`, lines: [maybe(r, `Total distance = ${n(j.d1)} + ${n(j.d2)} = ${N(j.D)} km`), maybe(r, `Total time = ${j.m1} + ${j.m2} = ${j.T} minutes`), [`${j.T} minutes = ${n(j.T / 100)} h`], `${N(j.D)} ÷ ${n(j.T / 100)} = ${disp(w)}`, `Answer: ${one(w)} km/h`], got: `${one(w)} km/h`, a: `${one(j.a)} km/h`,
            why: `There are 60 minutes in an hour, not 100. Divide ${j.T} by 60.`, fix: [`${j.T} minutes = ${disp(j.T / 60)} h`, `${N(j.D)} ÷ ${disp(j.T / 60)} = ${disp(j.a)}`, `Answer: ${one(j.a)} km/h`] };
        },
        'time-divided-wrong-way': (r) => {
          const j = bySpeed(r); if (!j || j.t1 < 1.2) return null; const w1 = j.s1 / j.d1, T = w1 + j.t2, w = j.D / T; if (!ok1(j.a, w) || w > 160) return null;
          const L = r.shuffle([[`Part 1: T = ${j.s1} ÷ ${j.d1} = ${disp(w1)} h`], `Part 2: T = ${j.d2} ÷ ${j.s2} = ${disp(j.t2)} h`]);
          return { calc: true, q: `A car travels ${j.d1} km at ${j.s1} km/h, then ${j.d2} km at ${j.s2} km/h. Find the average speed for the whole journey. ${DP1}`, lines: [...L, `Total: ${j.D} km in ${disp(T)} h`, `${j.D} ÷ ${disp(T)} = ${disp(w)}`, `Answer: ${one(w)} km/h`], got: `${one(w)} km/h`, a: `${one(j.a)} km/h`,
            why: `This divides the speed by the distance. Time is distance ÷ speed: ${j.d1} ÷ ${j.s1}.`, fix: [`Part 1: T = ${j.d1} ÷ ${j.s1} = ${disp(j.t1)} h`, `Total time = ${disp(j.T)} h, and ${j.D} ÷ ${disp(j.T)} = ${disp(j.a)}`, `Answer: ${one(j.a)} km/h`] };
        },
        'missing-brackets': (r) => {
          const t1 = r.pick([1.2, 1.4, 1.6, 1.8, 2.2, 2.4]), t2 = r.pick([0.7, 0.9, 1.3, 1.7]), d1 = r.int(40, 200), d2 = r.int(30, 160), D = d1 + d2, a = D / (t1 + t2), w = D / t1 + t2; if ([d1 / t1, d2 / t2].some((v) => v < 40 || v > 105) || !ok1(a, w)) return null;
          return { calc: true, q: `A driver travels ${d1} km in ${n(t1)} hours, then ${d2} km in ${n(t2)} hours. Find the average speed for the whole journey. ${DP1}`, lines: [maybe(r, `Total distance = ${d1} + ${d2} = ${D} km`), [`Average speed = ${D} ÷ ${n(t1)} + ${n(t2)}`], `The calculator shows ${disp(w)}`, `Answer: ${one(w)} km/h`], got: `${one(w)} km/h`, a: `${one(a)} km/h`,
            why: `The calculator divided ${D} by ${n(t1)} only, then added ${n(t2)}. The total time needs brackets.`, fix: [`${D} ÷ (${n(t1)} + ${n(t2)}) = ${disp(a)}`, `Answer: ${one(a)} km/h`] };
        },
        'rounded-too-soon': (r) => {
          const j = bySpeed(r); if (!j) return null; const t = F.round(j.T, 1), w = j.D / t; if (dp(j.T, 1) || t % 1 === 0 || !ok1(j.a, w) || !apart(j.a, w, 0.3)) return null;
          return { calc: true, q: `A car travels ${j.d1} km at ${j.s1} km/h, then ${j.d2} km at ${j.s2} km/h. Find the average speed for the whole journey. ${DP1}`, lines: [`${j.d1} ÷ ${j.s1} = ${disp(j.t1)}`, `${j.d2} ÷ ${j.s2} = ${disp(j.t2)}`, [`Total time = ${n(t)} h`], `${j.D} ÷ ${n(t)} = ${disp(w)}`, `Answer: ${one(w)} km/h`], got: `${one(w)} km/h`, a: `${one(j.a)} km/h`,
            why: `The total time was rounded too soon. The calculator shows ${disp(j.T)}, not ${n(t)}. Round only at the end.`, fix: [`${j.D} ÷ ${disp(j.T)} = ${disp(j.a)}`, `Answer: ${one(j.a)} km/h`] };
        },
      },
    },
  });

  /* ---------- 7.15.07 Distance-time graphs ---------- */
  /** bike ride in half-hour units: out (a), stop (b), out (c), home (e); every moving part between 10 and 30 km/h */
  const RIDES = [];
  for (const a of [1, 2]) for (const b of [1, 2]) for (const c of [1, 2]) for (const e of [1, 2, 3]) for (const D1 of [5, 10, 15, 20]) for (const g of [5, 10, 15]) {
    const D2 = D1 + g, sp = [(2 * D1) / a, (2 * g) / c, (2 * D2) / e]; if (D2 > 30 || a + b + c + e > 8 || sp.some((v) => v < 10 || v > 30 || !dp(v, 0))) continue;
    RIDES.push({ a, b, c, e, g, D1, D2, sp1: sp[0], sp2: sp[1], sp3: sp[2], U: a + b + c + e, pts: [[0, 0], [a, D1], [a + b, D1], [a + b + c, D2], [a + b + c + e, 0]] });
  }
  const ride = (r, ok) => { const J = r.pick(ok ? RIDES.filter(ok) : RIDES); return Object.assign({ start: r.pick([8, 9, 10, 13]) * 60, nm: r.name() }, J); };
  const at = (J, u) => clock(J.start + u * 30);
  /** the graph; o.max fixes the top of the scale, o.abc puts letters on the corners */
  const graph = (J, o = {}) => ({ w: 72, h: 43, alt: `Distance-time graph with straight lines joining ${J.pts.map(([u, k]) => `(${at(J, u)}, ${k} km)`).join(', ')}`, draw: (d) => {
    const x0 = 8, yB = 36, gw = 60, gh = 28, ux = gw / 8, yMax = o.max || (J.D2 <= 15 ? 15 : J.D2 <= 20 ? 20 : 30), sy = gh / yMax, G = { w: 0.15, color: [200, 200, 200] };
    for (let u = 1; u <= 8; u++) d.line(x0 + u * ux, yB, x0 + u * ux, yB - gh, G);
    for (let k = 5; k <= yMax; k += 5) d.line(x0, yB - k * sy, x0 + gw, yB - k * sy, G);
    d.line(x0, yB, x0 + gw, yB); d.line(x0, yB, x0, yB - gh - 1);
    for (let k = 0; k <= yMax; k += yMax === 30 ? 10 : 5) d.text(String(k), x0 - 1.2, yB - k * sy, { size: 7.5, align: 'right' });
    for (let u = 0; u <= 8; u += 2) d.text(at(J, u), x0 + u * ux, yB + 3, { size: 7.5 });
    d.text('Distance from home (km)', x0 - 6, 1.8, { size: 7.5, align: 'left' });
    d.text('Time', x0 + gw, yB + 6.6, { size: 7.5, align: 'right' });
    d.poly(J.pts.map(([u, k]) => [x0 + u * ux, yB - k * sy]), { open: true, w: 0.6 });
    if (o.abc) J.pts.forEach(([u, k], i) => { const X = x0 + u * ux, Y = yB - k * sy; d.circle(X, Y, 0.6, { fill: [20, 24, 33] }); const [dx, dy] = [[-2.6, -3.4], [-1.6, -2.2], [1.6, 2.6], [0, -2.4], [2.6, -2.2]][i]; d.text('**' + 'ABCDE'[i] + '**', X + dx, Y + dy, { size: 7.5 }); });
  } });
  const intro = (J) => `The graph shows ${J.nm}'s bike ride from home and back.`;
  /** small sketch graph for a picture answer: points as fractions of the box */
  const sketch = (pts, alt) => ({ w: 40, h: 30, alt, draw: (d) => {
    const x0 = 5, yB = 25, W = 32, H = 20; d.line(x0, yB, x0 + W, yB); d.line(x0, yB, x0, yB - H - 1);
    d.text('Distance from home', x0 - 4, 1.4, { size: 7.5, align: 'left' }); d.text('Time', x0 + W, yB + 2.8, { size: 7.5, align: 'right' });
    d.poly(pts.map(([x, y]) => [x0 + x * W, yB - y * H]), { open: true, w: 0.7 });
  } });
  play('7.15.07', {
    quick: {
      'read-distance': (r) => {
        const J = ride(r, (j) => j.D1 % 10 === 5 || j.D2 % 10 === 5), one = J.D1 % 10 === 5, D = one ? J.D1 : J.D2, u = one ? J.a : J.a + J.b + J.c, t = Math.floor(D / 10);
        return { q: `${intro(J)}\nHow far from home was ${J.nm} at ${at(J, u)}?`, diagram: graph(J, { max: 30 }), a: `${D} km`,
          x: [['square-as-1-km', `${10 * t + 1} km`, 'Each square going up is 5 km, not 1 km.'], ['nearest-label', `${10 * t + 10} km`, `The point is halfway between ${10 * t} and ${10 * t + 10}, not on ${10 * t + 10}.`]],
          why: `Go up from ${at(J, u)} to the line, then across to the distance: ${D} km.` };
      },
      'length-of-stop': (r) => {
        const J = ride(r, (j) => (j.b === 1 && j.a === 2) || (j.b === 2 && j.a === 1));
        return { q: `${intro(J)}\nHow long did ${J.nm} stop for?`, diagram: graph(J), a: hm(J.b * 30),
          x: [['square-as-1-hour', hm(J.b * 60), `The flat part is ${J.b === 1 ? '1 square' : '2 squares'} wide, but each square is 30 minutes, not 1 hour.`], ['measured-from-start', hm((J.a + J.b) * 30), `This is the time from leaving home to the end of the stop. Measure only the flat part.`]],
          why: `The flat part goes from ${at(J, J.a)} to ${at(J, J.a + J.b)}, which is ${hm(J.b * 30)}.` };
      },
      'speed': (r) => {
        const home = r.chance(0.5), J = ride(r, home ? (j) => j.e !== 2 : (j) => j.a === 1), D = home ? J.D2 : J.D1, u = home ? J.e : J.a, s = (2 * D) / u;
        return { calc: true, q: `${intro(J)}\nWhat was the speed ${home ? 'on the way **home**' : 'in the **first** part of the ride'}?`, diagram: graph(J), a: `${s} km/h`,
          x: [['used-distance-only', `${D} km/h`, `${D} km is the distance. It took ${hm(u * 30)}, not 1 hour.`], ['multiplied-by-time', `${n((D * u) / 2)} km/h`, `This is ${D} × ${n(u / 2)}. Divide the distance by the time.`]],
          why: `${D} km in ${both(u * 30)}. ${D} ÷ ${n(u / 2)} = ${s}.` };
      },
      'fastest-part': (r) => {
        const J = ride(r, (j) => new Set([j.sp1, j.sp2, j.sp3]).size === 3), P = [['A to B', J.sp1, J.a, J.D1], ['C to D', J.sp2, J.c, J.g], ['D to E', J.sp3, J.e, J.D2]].sort((x, y) => y[1] - x[1]);
        const far = Math.max(P[1][3], P[2][3]), wrong = (p) => [p[3] === far ? 'chose-longest-line' : 'chose-less-steep', p[0], `This part is ${p[3]} km in ${hm(p[2] * 30)}, which is only ${p[1]} km/h. Another part is steeper.`];
        return { q: `${intro(J)}\nIn which part was ${J.nm} going fastest?`, diagram: graph(J, { abc: true }), a: P[0][0], x: [wrong(P[1]), wrong(P[2])],
          why: `The steepest line is the fastest. ${P[0][0]} is ${P[0][3]} km in ${hm(P[0][2] * 30)}, which is ${P[0][1]} km/h.` };
      },
      'flat-line': (r) => {
        const J = ride(r);
        return { q: `${intro(J)}\nWhat was ${J.nm} doing between ${at(J, J.a)} and ${at(J, J.a + J.b)}?`, diagram: graph(J), a: 'Not moving',
          x: [['flat-means-steady-speed', 'Riding at a steady speed', 'At a steady speed the distance keeps changing, so the line slopes. Here the distance stays the same.'], ['graph-as-picture', 'Riding along a flat road', 'The graph is not a picture of the road. It shows the distance from home.']],
          why: `The line is horizontal. The distance from home stays at ${J.D1} km, so ${J.nm} has stopped.` };
      },
      'downward-line': (r) => {
        const J = ride(r);
        return { q: `${intro(J)}\nWhat was ${J.nm} doing after ${at(J, J.a + J.b + J.c)}?`, diagram: graph(J), a: 'Riding back towards home',
          x: [['graph-as-picture', 'Riding down a hill', 'The graph is not a picture of the road. The distance from home is getting smaller.'], ['down-means-slower', 'Riding away but slowing down', 'The line is straight, so the speed stays the same. The distance from home is getting smaller.']],
          why: `The distance from home goes from ${J.D2} km down to 0 km, so ${J.nm} is coming home.` };
      },
      'match-the-story': (r) => {
        const fastHome = r.chance(0.5), A = r.pick([0.4, 0.45, 0.5]), S = r.pick([0.15, 0.2, 0.25]), B = r.pick([0.15, 0.2]), H = r.pick([0.7, 0.8, 0.9]), nm = r.name(), place = r.pick(['the park', 'the shop', 'the library', 'a friend\'s house']);
        const [out, back] = fastHome ? [A, B] : [B, A], right = [[0, 0], [out, H], [out + S, H], [out + S + back, 0]], other = [[0, 0], [back, H], [back + S, H], [back + S + out, 0]], up = [[0, 0], [out, H * 0.55], [out + S, H * 0.55], [out + S + back, Math.min(1, H * 1.1)]];
        const [o, b] = fastHome ? ['walks', 'runs'] : ['runs', 'walks'], P = (pts) => `Line through ${pts.map(([x, y]) => `(${n(F.round(x, 2))}, ${n(F.round(y, 2))})`).join(', ')}`;
        return { calc: false, q: `${nm} ${o} to ${place}, stops there, then ${b} home.\nWhich graph shows this?`, a: `${fastHome ? 'Less' : 'More'} steep out, flat, ${fastHome ? 'more' : 'less'} steep back`,
          x: [['speeds-swapped', `${fastHome ? 'More' : 'Less'} steep out, flat, ${fastHome ? 'less' : 'more'} steep back`, `A steeper line is faster. Here the way ${fastHome ? 'out' : 'home'} is faster, but ${nm} runs on the way ${fastHome ? 'home' : 'out'}.`], ['keeps-going-up', 'Up, flat, then up again', 'The last part goes up, so the distance from home gets bigger. Going home must go down to 0.']],
          pics: [sketch(right, P(right)), sketch(other, P(other)), sketch(up, P(up))],
          why: `Out: the line goes up. Stop: it is flat. Home: it goes down to 0. Running is faster, so that line is steeper.` };
      },
    },
    spot: {
      'multiplied-by-time': (r) => {
        const home = r.chance(0.5), J = ride(r, home ? (j) => j.e !== 2 : (j) => j.a === 1), D = home ? J.D2 : J.D1, u = home ? J.e : J.a, s = (2 * D) / u, w = (D * u) / 2;
        return { calc: true, q: `${intro(J)} Find the speed ${home ? 'on the way home' : 'in the first part'}.`, diagram: graph(J), lines: [`${home ? 'The way home' : 'The first part'} is ${D} km`, `It takes ${both(u * 30)}`, [`S = ${D} × ${n(u / 2)}`], maybe(r, `S = ${n(w)}`), `Speed: ${n(w)} km/h`], got: `${n(w)} km/h`, a: `${s} km/h`,
          why: 'Speed is distance ÷ time, not distance × time.', fix: [`S = ${D} ÷ ${n(u / 2)} = ${s}`, `Speed: ${s} km/h`] };
      },
      'distance-from-home': (r) => {
        const J = ride(r), t = J.c / 2, w = J.D2 / t;
        return { calc: true, q: `${intro(J)} Find the speed between ${at(J, J.a + J.b)} and ${at(J, J.a + J.b + J.c)}.`, diagram: graph(J), lines: [maybe(r, `At ${at(J, J.a + J.b + J.c)} the distance is ${J.D2} km`), [`${J.nm} rides ${J.D2} km in this part`], `The time is ${both(J.c * 30)}`, `S = ${J.D2} ÷ ${n(t)} = ${n(w)} km/h`], got: `${n(w)} km/h`, a: `${J.sp2} km/h`,
          why: `This part starts at ${J.D1} km, not at 0 km. Only ${J.D2} − ${J.D1} = ${J.g} km is ridden in this part.`, fix: [`Distance = ${J.D2} − ${J.D1} = ${J.g} km`, `S = ${J.g} ÷ ${n(t)} = ${J.sp2} km/h`] };
      },
      'speed-of-flat-line': (r) => {
        const J = ride(r), t = J.b / 2, w = J.D1 / t;
        return { q: `${intro(J)} What was the speed between ${at(J, J.a)} and ${at(J, J.a + J.b)}?`, diagram: graph(J), lines: r.shuffle([[`${J.nm} rides ${J.D1} km in this part`], `The time is ${both(J.b * 30)}`]).concat(`S = ${J.D1} ÷ ${n(t)} = ${n(w)} km/h`), got: `${n(w)} km/h`, a: '0 km/h',
          why: `The line is flat, so the distance from home stays at ${J.D1} km. ${J.nm} is not moving.`, fix: ['Distance ridden = 0 km', 'The speed is 0 km/h'] };
      },
      'counted-the-stop': (r) => {
        const J = ride(r, (j) => j.b === j.c), T = (J.b + J.c) / 2, t = J.c / 2, w = J.g / T, from = at(J, J.a), mid = at(J, J.a + J.b), to = at(J, J.a + J.b + J.c);
        return { calc: true, q: `${intro(J)} How fast did ${J.nm} ride in the part **after** the stop, on the way out?`, diagram: graph(J), lines: [`The distance is ${J.D2} − ${J.D1} = ${J.g} km`, [`The time is from ${from} to ${to}`], maybe(r, `That is ${n(T)} h`), `S = ${J.g} ÷ ${n(T)} = ${n(w)} km/h`], got: `${n(w)} km/h`, a: `${J.sp2} km/h`,
          why: `The stop is from ${from} to ${mid}. This part of the ride starts when the stop ends, at ${mid}.`, fix: [`The time is from ${mid} to ${to}, which is ${n(t)} h`, `S = ${J.g} ÷ ${n(t)} = ${J.sp2} km/h`] };
      },
      'one-way-distance': (r) => {
        const J = ride(r, (j) => dp((4 * j.D2) / j.U, 1) && dp((2 * j.D2) / j.U, 1)), T = J.U / 2, a = (2 * J.D2) / T, w = J.D2 / T;
        return { calc: true, q: `${intro(J)} Find the average speed for the whole trip, with the stop included.`, diagram: graph(J), lines: [[`The total distance is ${J.D2} km`], maybe(r, `The trip is from ${at(J, 0)} to ${at(J, J.U)}`), `The total time is ${n(T)} h`, `Average speed = ${J.D2} ÷ ${n(T)} = ${N(w)} km/h`], got: `${N(w)} km/h`, a: `${N(a)} km/h`,
          why: `${J.D2} km is only the way out. ${J.nm} rides ${J.D2} km out **and** ${J.D2} km back.`, fix: [`Total distance = 2 × ${J.D2} = ${2 * J.D2} km`, `Average speed = ${2 * J.D2} ÷ ${n(T)} = ${N(a)} km/h`] };
      },
    },
  });
})();
