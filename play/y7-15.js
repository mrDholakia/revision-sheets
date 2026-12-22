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
          x: [['minutes-as-decimal', `${n(h + m / 100)} hours`, `${n(m / 100)} hours is not ${m} minutes. Divide the minutes by 60.`], ['wrong-place', `${h}.0${j} hours`, `${m} ÷ 60 = 0.${j}, not 0.0${j}.`]],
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
      'pay': (r) => {
        const rate = r.int(3, 7) * 4, h = r.int(1, 4), m = r.pick([15, 30, 45]), T = 60 * h + m;
        return { calc: true, q: `A gardener is paid £${rate} for each hour.\nHow much is the pay for ${hm(T)}?`, a: F.money((rate * T) / 60),
          x: [['minutes-as-decimal', F.money(rate * dot(T)), `This is ${rate} × ${n(dot(T))}. But ${hm(T)} is ${hrs(T)} hours.`], ['minutes-as-pence', F.money(rate * h + m / 100), `This pays for ${h === 1 ? '1 hour' : h + ' hours'} and then adds ${m}p. Each minute is not worth 1p.`]],
          why: `${hm(T)} = ${hrs(T)} hours, and ${rate} × ${hrs(T)} = ${n((rate * T) / 60)}.` };
      },
    },
    spot: {
      'minutes-as-decimal': (r) => {
        const rate = r.int(3, 7) * 4, h = r.int(1, 4), m = r.pick([15, 30, 45, 12, 24, 36]), T = 60 * h + m;
        return { calc: true, q: `A gardener is paid £${rate} for each hour. How much is the pay for ${hm(T)}?`, lines: [maybe(r, 'Change the time to hours'), [`${hm(T)} = ${n(dot(T))} hours`], `${rate} × ${n(dot(T))} = ${N(rate * dot(T))}`, `Pay: ${F.money(rate * dot(T))}`], got: F.money(rate * dot(T)), a: F.money((rate * T) / 60),
          why: `${m} minutes is not ${n(m / 100)} of an hour. Divide ${m} by 60.`, fix: [`${m} ÷ 60 = ${hrs(m)}, so ${hm(T)} = ${hrs(T)} hours`, `${rate} × ${hrs(T)} = ${N((rate * T) / 60)}`, `Pay: ${F.money((rate * T) / 60)}`] };
      },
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
    },
  });

  /* ---------- 7.15.02 Converting units of speed ---------- */
  const MS = [4.5, 5.4, 7.2, 9, 10.8, 12.6, 13.5, 14.4, 16.2, 18, 21.6, 22.5, 25.2, 27]; // ÷ 3.6 stops
  play('7.15.02', {
    quick: {
      'km-h-to-m-s': (r) => {
        const v = r.int(3, 35), k = 3.6 * v; if (!dp(k / 60, 3)) return null;
        return { calc: true, q: `Change ${N(k)} km/h into m/s.`, a: `${v} m/s`,
          x: [['multiplied-instead', `${N(k * 3.6)} m/s`, 'This multiplies by 3.6. The same speed must be a smaller number in m/s.'], ['only-divided-by-60', `${N(k / 60)} m/s`, `This is ${N(k)} ÷ 60. Change km to m as well, and 1 hour is 3600 seconds.`]],
          why: `${N(k)} km is ${big(3600 * v)} m, and 1 hour is 3600 s. ${big(3600 * v)} ÷ 3600 = ${v}.` };
      },
      'm-s-to-km-h': (r) => {
        const whole = r.chance(0.5), v = whole ? r.int(3, 30) : r.pick(MS);
        return { calc: true, q: `Change ${n(v)} m/s into km/h.`, a: `${N(v * 3.6)} km/h`,
          x: [whole ? ['metres-in-a-minute', `${v * 60} km/h`, `This is ${v} × 60, the number of **metres** in 1 **minute**. Find the kilometres in 1 hour.`] : ['divided-instead', `${N(v / 3.6)} km/h`, 'This divides by 3.6. The same speed must be a bigger number in km/h.'], ['used-60-seconds', `${N((v * 60) / 1000)} km/h`, 'This finds the distance in 60 seconds, which is 1 minute. An hour is 3600 seconds.']],
          why: `In 1 hour it goes ${n(v)} × 3600 = ${big(F.round(v * 3600, 2))} m. That is ${N(v * 3.6)} km.` };
      },
      'mph-to-km-h': (r) => {
        const m = r.int(1, 9) * 10, far = r.chance(0.5); // tens, so that m ÷ 8 × 5 stops within 2 decimal places
        return { calc: true, q: `5 miles is about 8 km.\nUse this to change ${m} miles per hour into km/h.`, a: `${(m / 5) * 8} km/h`,
          x: [['wrong-way-round', `${N((m / 8) * 5)} km/h`, 'This divides by 8 and multiplies by 5. A mile is longer than a kilometre, so the number of km must be bigger.'], far ? ['did-not-divide', `${m * 8} km/h`, `This is ${m} × 8. Every **5** miles is 8 km, so divide by 5 first.`] : ['added-3', `${m + 3} km/h`, `This adds 3, because 8 is 3 more than 5. Multiply instead: there are ${m / 5} lots of 5 miles.`]],
          why: `${m} ÷ 5 = ${m / 5}, and ${m / 5} × 8 = ${(m / 5) * 8}.` };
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
      'as-a-ratio': (r) => {
        const k = r.int(2, 25) * 9 / (r.chance(0.5) ? 1 : 2) * 2;
        return { calc: true, q: `A speed is ${n(k)} km : 1 h.\nWhich ratio is the same speed in metres and seconds?`, a: `${big(k * 1000)} m : 3600 s`,
          x: [['hour-as-60-seconds', `${big(k * 1000)} m : 60 s`, 'There are 60 **minutes** in an hour. Each minute has 60 seconds, so 60 × 60 = 3600.'], ['km-as-100-metres', `${big(k * 100)} m : 3600 s`, 'There are 1000 metres in a kilometre, not 100.']],
          why: `${n(k)} km = ${big(k * 1000)} m and 1 h = 60 × 60 = 3600 s.` };
      },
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
        const v = r.int(2, 14) * 5, k = 3.6 * v; if (k > 200) return null;
        const conv = r.shuffle([[`${n(k)} km = ${big(k * 100)} m`], '1 hour is 3600 seconds']);
        return { calc: true, q: `Change ${n(k)} km/h into m/s.`, lines: [...conv, `${big(k * 100)} ÷ 3600 = ${N(v / 10)}`, `Answer: ${N(v / 10)} m/s`], got: `${N(v / 10)} m/s`, a: `${v} m/s`,
          why: '1 km is 1000 m, not 100 m.', fix: [`${n(k)} km is ${big(k * 1000)} m`, `${big(k * 1000)} ÷ 3600 = ${v}`, `Answer: ${v} m/s`] };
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
        const m = r.int(2, 9) * 8;
        return { calc: true, q: `5 miles is about 8 km. Change ${m} miles per hour into km/h.`, lines: [maybe(r, `The speed is ${m} miles in 1 hour`), ['8 miles is about 5 km'], `${m} ÷ 8 = ${m / 8}`, `${m / 8} × 5 = ${(m / 8) * 5}`, `Answer: ${(m / 8) * 5} km/h`], got: `${(m / 8) * 5} km/h`, a: `${N((m / 5) * 8)} km/h`,
          why: 'The 5 and the 8 are swapped. 5 miles is about 8 km, because a mile is longer than a kilometre.', fix: [`${m} ÷ 5 = ${N(m / 5)}`, `${N(m / 5)} × 8 = ${N((m / 5) * 8)}`, `Answer: ${N((m / 5) * 8)} km/h`] };
      },
    },
  });

  /* ---------- 7.15.03 Finding distance ---------- */
  /** a start and end time where taking hours and minutes away separately goes wrong: { st, en, T, bad } in minutes */
  const crossing = (r) => {
    const T = r.pick([75, 90, 105, 45, 135, 150]), st = r.int(7, 12) * 60 + r.int(4, 11) * 5, en = st + T, dh = Math.floor(en / 60) - Math.floor(st / 60), dm = (en % 60) - (st % 60);
    return dm >= 0 ? null : { st, en, T, bad: dh * 60 - dm };
  };
  const RIDE = [['cyclist', 3, 8, 4], ['horse rider', 3, 5, 4], ['runner', 3, 4, 4]];
  play('7.15.03', {
    quick: {
      'hours-and-minutes': (r) => {
        const s = r.int(10, 30) * 4, T = 60 * r.int(1, 3) + r.pick([15, 30, 45, 12, 24, 36, 48]);
        return { calc: true, q: `A train travels at ${s} km/h for ${hm(T)}.\nHow far does it travel?`, a: `${N((s * T) / 60)} km`,
          x: [['minutes-as-decimal', `${N(s * dot(T))} km`, `This is ${s} × ${n(dot(T))}. But ${hm(T)} is ${hrs(T)} hours.`], ['ignored-minutes', `${s * Math.floor(T / 60)} km`, `This is the distance in ${hm(60 * Math.floor(T / 60))}. The ${T % 60} minutes are missing.`]],
          why: `${hm(T)} = ${hrs(T)} h. D = S × T = ${s} × ${hrs(T)} = ${N((s * T) / 60)}.` };
      },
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
      'start-and-finish-times': (r) => {
        const c = crossing(r), s = r.int(4, 10) * 20; if (!c || c.T % 60 === 0 || c.T < 60) return null;
        return { calc: true, q: `A train travels at ${s} km/h. It leaves at ${clock(c.st)} and arrives at ${clock(c.en)}.\nHow far does it travel?`, a: `${N((s * c.T) / 60)} km`,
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
      'minutes-as-decimal': (r) => {
        const s = r.int(5, 25) * 4, T = 60 * r.int(1, 3) + r.pick([15, 30, 45]);
        return { calc: true, q: `A car travels at ${s} km/h for ${hm(T)}. How far does it go?`, lines: [maybe(r, 'D = S × T'), [`${hm(T)} = ${n(dot(T))} h`], `D = ${s} × ${n(dot(T))} = ${N(s * dot(T))}`, `Answer: ${N(s * dot(T))} km`], got: `${N(s * dot(T))} km`, a: `${N((s * T) / 60)} km`,
          why: `${T % 60} minutes is ${T % 60} ÷ 60 = ${hrs(T % 60)} of an hour, not ${n((T % 60) / 100)}.`, fix: [`${hm(T)} = ${hrs(T)} h`, `D = ${s} × ${hrs(T)} = ${N((s * T) / 60)}`, `Answer: ${N((s * T) / 60)} km`] };
      },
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
      'wrong-time-difference': (r) => {
        const c = crossing(r), s = r.int(3, 6) * 20; if (!c || c.T < 60) return null;
        return { calc: true, q: `A bus travels at ${s} km/h. It leaves at ${clock(c.st)} and arrives at ${clock(c.en)}. How far does it travel?`, lines: [maybe(r, 'D = S × T'), [`From ${clock(c.st)} to ${clock(c.en)} is ${hm(c.bad)}`], `${hm(c.bad)} = ${hrs(c.bad)} h`, `D = ${s} × ${hrs(c.bad)} = ${N((s * c.bad) / 60)} km`], got: `${N((s * c.bad) / 60)} km`, a: `${N((s * c.T) / 60)} km`,
          why: 'The hours and the minutes were taken away separately, and the minutes the wrong way round. Count on from the start time.', fix: [`From ${clock(c.st)} to ${clock(c.en)} is ${hm(c.T)}, which is ${hrs(c.T)} h`, `D = ${s} × ${hrs(c.T)} = ${N((s * c.T) / 60)} km`] };
      },
      'minutes-over-100': (r) => {
        const m = r.pick([10, 20, 40, 50]), s = r.int(3, 16) * 3, D = (s * m) / 60; if (!dp(D, 1) || s < 9) return null;
        return { q: `A cyclist rides at ${s} km/h for ${m} minutes. How far is that?`, lines: ['D = S × T', [`${m} minutes = ${raw(m, 100)} of an hour`], maybe(r, `${raw(m, 100)} = ${n(m / 100)}`), `D = ${s} × ${n(m / 100)} = ${N((s * m) / 100)} km`], got: `${N((s * m) / 100)} km`, a: `${N(D)} km`,
          why: 'An hour has 60 minutes, so the denominator should be 60.', fix: [`${m} minutes is ${raw(m, 60)} = ${F.frac(m, 60)} of an hour`, `D = ${s} × ${F.frac(m, 60)} = ${N(D)} km`] };
      },
    },
  });

  /* ---------- 7.15.04 Finding time ---------- */
  /** 2.3 h read as 2 h 30 min (tenths up to 0.5) */
  const tenth = (r) => { const h = r.int(1, 4), j = r.int(1, 5); return { h, j, T: 60 * h + 6 * j, bad: 60 * h + 10 * j }; };
  play('7.15.04', {
    quick: {
      'hours-and-minutes': (r) => {
        const t = tenth(r), s = r.int(3, 12) * 10, D = (s * t.T) / 60;
        return { calc: true, q: `A car travels ${n(D)} km at ${s} km/h.\nHow long does it take?`, a: hm(t.T),
          x: [['decimal-as-minutes', hm(t.bad), `${hrs(t.T)} hours is not ${hm(t.bad)}. Multiply 0.${t.j} by 60 to get the minutes.`], ['tenths-as-minutes', `${t.h} h ${t.j} min`, `The 0.${t.j} is part of an hour, not ${mins(t.j)}.`]],
          why: `T = ${n(D)} ÷ ${s} = ${hrs(t.T)} h. Then 0.${t.j} × 60 = ${6 * t.j} minutes.` };
      },
      'whole-hours': (r) => {
        const s = r.int(3, 12) * 10, t = r.pick([2, 4, 5]);
        return { q: `A coach travels ${s * t} km at ${s} km/h.\nHow long does it take?`, a: `${t} hours`,
          x: [['wrong-unit', `${t} minutes`, `The speed is in km per **hour**, so the time is in hours. It cannot go ${s * t} km in ${t} minutes.`], ['divided-wrong-way', `${n(1 / t)} hours`, `This is ${s} ÷ ${s * t}. Divide the distance by the speed.`]],
          why: `${s * t} = ${s} × T, so T = ${s * t} ÷ ${s} = ${t}.` };
      },
      'under-an-hour': (r) => {
        const m = r.pick([12, 15, 18, 24, 36, 45, 48]), s = r.int(2, 6) * 20, D = (s * m) / 60, dec = m % 6 ? (m * 100) / 60 : (m / 6) * 10; if (!dp(D, 1)) return null;
        return { calc: true, q: `A van travels ${n(D)} km at ${s} km/h.\nHow long does it take?`, a: hm(m),
          x: [['decimal-as-minutes', hm(dec), `${hrs(m)} hours is not ${dec} minutes. Multiply ${hrs(m)} by 60.`], ['divided-wrong-way', hm(3600 / m), `This is ${s} ÷ ${n(D)}. In 1 hour it goes ${s} km, so ${n(D)} km must take less than 1 hour.`]],
          why: `T = ${n(D)} ÷ ${s} = ${hrs(m)} h, and ${hrs(m)} × 60 = ${m}.` };
      },
      'arrival-time': (r) => {
        const t = tenth(r), s = r.int(4, 9) * 10, D = (s * t.T) / 60, st = r.int(7, 12) * 60 + r.pick([0, 10, 15, 20, 30, 40, 45, 50]);
        return { calc: true, q: `A train leaves at ${clock(st)} and travels ${n(D)} km at ${s} km/h.\nWhen does it arrive?`, a: clock(st + t.T),
          x: [['decimal-as-minutes', clock(st + t.bad), `This adds ${hm(t.bad)}. But ${hrs(t.T)} hours is ${hm(t.T)}.`], ['tenths-as-minutes', clock(st + 60 * t.h + t.j), `This adds ${t.h} h ${t.j} min. The 0.${t.j} is part of an hour, not ${mins(t.j)}.`]],
          why: `T = ${n(D)} ÷ ${s} = ${hrs(t.T)} h = ${hm(t.T)}. Add this to ${clock(st)}.` };
      },
      'seconds': (r) => {
        const v = r.pick([2, 4, 5, 8]), t = r.int(3, 20) * 10, d = v * t; if (d < 100 || d % 100) return null;
        return { q: `How long does it take to cycle ${d} m at ${v} m/s?`, a: `${t} seconds`,
          x: [['multiplied', `${big(d * v)} seconds`, `This multiplies. The cyclist goes ${v} m each second, so divide ${d} by ${v}.`], ['wrong-unit', `${t} minutes`, 'The speed is in metres per **second**, so the time is in seconds.']],
          why: `${d} = ${v} × T, so T = ${d} ÷ ${v} = ${t}.` };
      },
      'latest-time-to-leave': (r) => {
        const t = tenth(r), s = r.int(4, 9) * 10, D = (s * t.T) / 60, arr = r.int(13, 18) * 60 + r.pick([0, 15, 30, 45]), nm = r.name();
        return { calc: true, q: `${nm} must arrive by ${clock(arr)}. The journey is ${n(D)} km at ${s} km/h.\nWhat is the **latest** time to leave?`, a: clock(arr - t.T),
          x: [['decimal-as-minutes', clock(arr - t.bad), `This takes away ${hm(t.bad)}. But ${hrs(t.T)} hours is ${hm(t.T)}.`], ['added-the-time', clock(arr + t.T), `This adds the journey time. ${nm} must leave **before** ${clock(arr)}.`]],
          why: `T = ${n(D)} ÷ ${s} = ${hrs(t.T)} h = ${hm(t.T)}. Take this away from ${clock(arr)}.` };
      },
    },
    spot: {
      'decimal-as-minutes': (r) => {
        const t = tenth(r), s = r.int(3, 12) * 10, D = (s * t.T) / 60;
        return { calc: true, q: `How long does it take to travel ${n(D)} km at ${s} km/h? Give your answer in hours and minutes.`, lines: [maybe(r, `${n(D)} = ${s} × T`), `T = ${n(D)} ÷ ${s} = ${hrs(t.T)} hours`, [`${hrs(t.T)} hours = ${hm(t.bad)}`]], got: hm(t.bad), a: hm(t.T),
          why: `0.${t.j} of an hour is not ${t.j}0 minutes. An hour has 60 minutes, not 100.`, fix: [`0.${t.j} × 60 = ${6 * t.j} minutes`, `${hrs(t.T)} hours is ${hm(t.T)}`] };
      },
      'divided-wrong-way': (r) => {
        const s = r.int(3, 12) * 10, t = r.pick([2, 4, 5]), D = s * t;
        return { q: `How long does it take to travel ${D} km at ${s} km/h?`, lines: [maybe(r, 'D = S × T'), maybe(r, `${D} = ${s} × T`), [`T = ${s} ÷ ${D}`], `T = ${n(1 / t)}`, `Answer: ${n(1 / t)} hours`], got: `${n(1 / t)} hours`, a: `${t} hours`,
          why: `The numbers are the wrong way round. Divide the distance by the speed.`, fix: [`T = ${D} ÷ ${s} = ${t}`, `Answer: ${t} hours`] };
      },
      'forgot-to-carry-the-hour': (r) => {
        const h = r.int(1, 3), m = r.pick([30, 45]), T = 60 * h + m, s = r.int(2, 6) * 20, D = (s * T) / 60, st = r.int(7, 12) * 60 + r.pick([35, 40, 45, 50, 55]), en = st + T; if (en % 60 === 0 || (st % 60) + m < 60) return null;
        return { calc: true, q: `A coach leaves at ${clock(st)} and travels ${n(D)} km at ${s} km/h. When does it arrive?`, lines: [`T = ${n(D)} ÷ ${s} = ${hrs(T)} h`, maybe(r, `${hrs(T)} h = ${hm(T)}`), [`${clock(st)} + ${hm(T)} = ${clock(en - 60)}`], `It arrives at ${clock(en - 60)}`], got: clock(en - 60), a: clock(en),
          why: `${st % 60} + ${m} = ${(st % 60) + m} minutes, which is 1 hour and ${en % 60} minutes. The extra hour was not added.`, fix: [`${clock(st)} + ${h} h is ${clock(st + 60 * h)}`, `${m} more minutes is ${clock(en)}`] };
      },
      'seconds-as-decimal': (r) => {
        const v = r.pick([4, 5, 6, 8]), m = r.int(1, 2), t = m === 1 ? r.pick([110, 120, 130, 140, 150, 160]) : r.pick([210, 220, 230, 240, 250, 260]), d = v * t; if (t % 60 === t - 100 * m) return null; // 120 s read as 1 min 20 s
        const show = (x) => { const a = Math.floor(x / 60), b = x % 60; return a + ' min' + (b ? ' ' + b + ' s' : ''); };
        return { q: `How long does it take to cycle ${d} m at ${v} m/s? Give your answer in minutes and seconds.`, lines: [maybe(r, `${d} = ${v} × T`), `T = ${d} ÷ ${v} = ${t} seconds`, [`${t} seconds = ${m} min ${t - 100 * m} s`]], got: `${m} min ${t - 100 * m} s`, a: show(t),
          why: `This uses 100 seconds for each minute. A minute has 60 seconds.`, fix: [`${Math.floor(t / 60)} × 60 = ${60 * Math.floor(t / 60)} seconds${t % 60 ? `, and there are ${t % 60} seconds left` : ''}`, `Answer: ${show(t)}`] };
      },
      'subtracted-minutes-wrong-way': (r) => {
        const h = r.int(1, 3), m = r.pick([15, 30, 45]), T = 60 * h + m, s = r.int(2, 6) * 20, D = (s * T) / 60, arr = r.int(13, 18) * 60 + r.pick([0, 5, 10, 20, 25]), am = arr % 60, bad = arr - am - 60 * h + (m - am); if (am >= m || am === 0 || (m - am) === 60 - (m - am)) return null;
        return { calc: true, q: `A van must arrive by ${clock(arr)}. The journey is ${n(D)} km at ${s} km/h. What is the latest time to leave?`, lines: [`T = ${n(D)} ÷ ${s} = ${hrs(T)} h`, maybe(r, `${hrs(T)} h = ${hm(T)}`), [`${clock(arr)} − ${hm(T)} = ${clock(bad)}`], maybe(r, `So it must leave by ${clock(bad)}`)], got: clock(bad), a: clock(arr - T),
          why: `This worked out ${m} − ${am} for the minutes. You must take ${m} minutes away from ${clock(arr - 60 * h)}, which goes back past the hour.`, fix: [`${clock(arr)} − ${h} h is ${clock(arr - 60 * h)}`, `${m} minutes earlier is ${clock(arr - T)}`] };
      },
    },
  });

  /* ---------- 7.15.05 Finding speed ---------- */
  /** journey time in minutes and distances for which the usual wrong readings also stop */
  const LONG = [[80, [48, 96, 72, 120]], [160, [96, 192, 144, 240]], [200, [160, 240, 320]], [100, [70, 140, 105]], [140, [154, 77]], [150, [69, 138, 207]]];
  const WHO = (s) => (s <= 45 ? 'boat' : 'car');
  play('7.15.05', {
    quick: {
      'part-of-an-hour': (r) => {
        const m = r.pick([12, 15, 24, 30, 36, 45, 48]), s = r.int(4, 24) * 5, D = (s * m) / 60, w = D / (m / 100); if (!Number.isInteger(D) || !dp(D / m, 2) || !dp(w, 1)) return null;
        return { calc: true, q: `A ${WHO(s)} travels ${D} km in ${m} minutes.\nFind its speed in km/h.`, a: `${s} km/h`,
          x: [['minutes-as-decimal', `${N(w)} km/h`, `This uses ${n(m / 100)} hours. But ${m} minutes is ${hrs(m)} hours.`], ['minutes-not-changed', `${N(D / m)} km/h`, `This is ${D} ÷ ${m}, which gives km per **minute**. Change the minutes to hours.`]],
          why: `${m} min = ${hrs(m)} h, so S = ${D} ÷ ${hrs(m)} = ${s}.` };
      },
      'metres-and-seconds': (r) => {
        const v = r.pick([2, 4, 5, 8]), t = r.int(2, 12) * 10, d = v * t; if (d % 20 || d > 500) return null;
        return { q: `A cyclist covers ${d} m in ${t} seconds.\nFind the speed in m/s.`, a: `${v} m/s`,
          x: [['divided-wrong-way', `${n(1 / v)} m/s`, `This is ${t} ÷ ${d}. Divide the distance by the time.`], ['subtracted', `${d - t} m/s`, `This takes ${t} away from ${d}. Divide to find the distance in 1 second.`]],
          why: `${d} = S × ${t}, so S = ${d} ÷ ${t} = ${v}.` };
      },
      'thirds-of-an-hour': (r) => {
        const [m, bad] = r.pick([[20, 5], [40, 2.5]]), D = (m === 20 ? 3 : 6) * r.int(1, 10), s = (D * 60) / m; if (s < 12 || s > 60) return null; // D is a multiple of 3, so the wrong answers are whole numbers too
        return { q: `A ${s <= 30 ? 'cyclist' : 'bus'} travels ${D} km in ${m} minutes.\nFind the speed in km/h.`, a: `${s} km/h`,
          x: [['minutes-as-decimal', `${N(D * bad)} km/h`, `This uses 0.${m / 10} hours. But ${m} minutes is ${F.frac(m, 60)} of an hour.`], ['multiplied-by-time', `${F.mixed(D * m, 60)} km/h`, `This multiplies ${D} by ${F.frac(m, 60)}. Divide the distance by the time.`]],
          why: m === 20 ? `20 min × 3 is 1 hour, so multiply the distance by 3: ${D} × 3 = ${s}.` : `40 min is ${raw(2, 3)} h, and ${D} ÷ ${raw(2, 3)} = ${D} × ${raw(3, 2)} = ${s}.` };
      },
      'hours-and-minutes': (r) => {
        const [T, Ds] = r.pick(LONG), D = r.pick(Ds), a = (D * 60) / T, w = D / dot(T); if (!dp(a, 1) || !dp(w, 1) || !dp(D / T, 2)) return null; // every wrong answer is a whole number or a short decimal
        return { calc: true, q: `A lorry travels ${D} km in ${hm(T)}.\nFind its average speed in km/h.`, a: `${N(a)} km/h`,
          x: [['minutes-as-decimal', `${N(w)} km/h`, `This uses ${n(dot(T))} hours. But ${T % 60} minutes is ${F.frac(T % 60, 60)} of an hour.`], ['used-minutes', `${N(D / T)} km/h`, `This is ${D} ÷ ${T}, which gives km per **minute**.`]],
          why: `${hm(T)} = ${F.mixed(T, 60)} h, so S = ${D} ÷ ${F.mixed(T, 60)} = ${N(a)}.` };
      },
      'start-and-finish-times': (r) => {
        const c = crossing(r), s = r.int(6, 24) * 5; if (!c || c.T < 60) return null; const D = (s * c.T) / 60, w = (D * 60) / c.bad, mul = (D * c.T) / 60; if (!Number.isInteger(D) || !dp(w, 1) || !dp(mul, 1)) return null;
        return { calc: true, q: `A coach leaves at ${clock(c.st)} and arrives at ${clock(c.en)}. It travels ${D} km.\nFind its average speed.`, a: `${s} km/h`,
          x: [['wrong-time-difference', `${N(w)} km/h`, `This uses ${hm(c.bad)}. From ${clock(c.st)} to ${clock(c.en)} is ${hm(c.T)}: count on to the next hour.`], ['multiplied-by-time', `${N(mul)} km/h`, `This multiplies the distance by the time. Divide ${D} by ${hrs(c.T)}.`]],
          why: `The time is ${hm(c.T)}, which is ${hrs(c.T)} h. S = ${D} ÷ ${hrs(c.T)} = ${s}.` };
      },
      'which-calculation': (r) => {
        const m = r.pick([5, 10, 20, 25, 35, 40, 50, 55]), D = r.int(2, 40); if (D > m || D < m / 4) return null;
        return { q: `A bus travels ${D} km in ${m} minutes.\nWhich calculation gives its speed in km/h?`, a: `${D} ÷ ${F.frac(m, 60)}`,
          x: [['minutes-as-decimal', `${D} ÷ ${n(m / 100)}`, `${n(m / 100)} hours is not ${m} minutes. An hour has 60 minutes.`], ['multiplied-by-time', `${D} × ${F.frac(m, 60)}`, `${F.frac(m, 60)} hour is right, but speed is distance **divided** by time.`]],
          why: `${m} min is ${raw(m, 60)} of an hour. Speed is distance ÷ time.` };
      },
    },
    spot: {
      'minutes-as-decimal': (r) => {
        const m = r.pick([12, 15, 24, 30, 36, 45, 48]), s = r.int(4, 24) * 5, D = (s * m) / 60, w = D / (m / 100); if (!Number.isInteger(D) || !dp(w, 1)) return null;
        return { calc: true, q: `A ${WHO(s)} travels ${D} km in ${m} minutes. Find its speed in km/h.`, lines: [maybe(r, 'Change the minutes to hours'), [`${m} min = ${n(m / 100)} h`], `S = ${D} ÷ ${n(m / 100)} = ${N(w)}`, `Answer: ${N(w)} km/h`], got: `${N(w)} km/h`, a: `${s} km/h`,
          why: `There are 60 minutes in an hour, not 100. Divide ${m} by 60.`, fix: [`${m} min = ${hrs(m)} h`, `S = ${D} ÷ ${hrs(m)} = ${s}`, `Answer: ${s} km/h`] };
      },
      'multiplied': (r) => {
        const s = r.int(4, 14) * 5, t = r.int(2, 5), D = s * t;
        return { q: `A car travels ${D} km in ${t} hours. Find its speed.`, lines: ['D = S × T', `${D} = S × ${t}`, [`S = ${D} × ${t}`], maybe(r, `S = ${D * t}`), `Answer: ${D * t} km/h`], got: `${D * t} km/h`, a: `${s} km/h`,
          why: `To find S, divide both sides by ${t}. Do not multiply again.`, fix: [`S = ${D} ÷ ${t} = ${s}`, `Answer: ${s} km/h`] };
      },
      'minutes-not-changed': (r) => {
        const m = r.pick([12, 15, 20, 30]), s = r.int(3, 20) * 4, D = (s * m) / 60; if (!dp(D, 1) || !dp(D / m, 2)) return null;
        return { calc: true, q: `A ${WHO(s)} travels ${n(D)} km in ${m} minutes. Find its speed in km/h.`, lines: [maybe(r, 'S = D ÷ T'), `${n(D)} ÷ ${m} = ${N(D / m)}`, [`The speed is ${N(D / m)} km/h`]], got: `${N(D / m)} km/h`, a: `${s} km/h`,
          why: `This is the number of km in 1 **minute**. For km/h, the time must be in hours.`, fix: [`${m} min is ${F.frac(m, 60)} h`, `${n(D)} ÷ ${F.frac(m, 60)} = ${s}`, `The speed is ${s} km/h`] };
      },
      'divided-by-fraction-wrongly': (r) => {
        const [m, p, q] = r.pick([[20, 1, 3], [15, 1, 4], [10, 1, 6], [12, 1, 5]]), D = q * r.int(1, 5); if (D * q < 12 || D * q > 110) return null; const f = raw(p, q);
        return { q: `A ${WHO(D * q)} travels ${D} km in ${m} minutes. Find its speed in km/h.`, lines: [`${m} min is ${f} of an hour`, maybe(r, `S = ${D} ÷ ${f}`), [`${D} ÷ ${f} = ${D / q}`], `Answer: ${D / q} km/h`], got: `${D / q} km/h`, a: `${D * q} km/h`,
          why: `This divides by ${q}. Dividing by ${f} is the same as multiplying by ${q}.`, fix: [`${D} ÷ ${f} = ${D} × ${q} = ${D * q}`, `Answer: ${D * q} km/h`] };
      },
      'wrong-time-difference': (r) => {
        const c = crossing(r), s = r.int(6, 24) * 5; if (!c || c.T < 60) return null; const D = (s * c.T) / 60, w = (D * 60) / c.bad; if (!Number.isInteger(D) || !dp(w, 1)) return null;
        return { calc: true, q: `A coach leaves at ${clock(c.st)} and arrives at ${clock(c.en)}. It travels ${D} km. Find its average speed.`, lines: [[`From ${clock(c.st)} to ${clock(c.en)} is ${hm(c.bad)}`], maybe(r, `${hm(c.bad)} = ${hrs(c.bad)} h`), `S = ${D} ÷ ${hrs(c.bad)} = ${N(w)}`, `Answer: ${N(w)} km/h`], got: `${N(w)} km/h`, a: `${s} km/h`,
          why: 'The hours and the minutes were taken away separately, and the minutes the wrong way round. Count on from the start time.', fix: [`From ${clock(c.st)} to ${clock(c.en)} is ${hm(c.T)}, which is ${hrs(c.T)} h`, `S = ${D} ÷ ${hrs(c.T)} = ${s}`, `Answer: ${s} km/h`] };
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
  play('7.15.06', {
    quick: {
      'two-parts': (r) => {
        const j = r.pick(DR); if (j.T === 2) return null;
        return { calc: true, q: `${goes(j)}\nFind the average speed for the whole journey.`, a: `${n(j.a)} km/h`,
          x: [['mean-of-speeds', `${n(j.mean)} km/h`, `This is the mean of ${j.s1} and ${j.s2}. The two parts take different times, so this does not work.`], ['divided-by-parts', `${n(j.D / 2)} km/h`, `This is the total distance ÷ 2, because there are 2 parts. Divide by the total time.`]],
          why: `Total distance = ${n(j.D)} km and total time = ${n(j.T)} h. ${n(j.D)} ÷ ${n(j.T)} = ${n(j.a)}.` };
      },
      'given-speeds': (r) => {
        const j = r.pick(DR); if (!dp(j.D / j.t1, 0) || j.D / j.t1 > 260) return null;
        return { calc: true, q: `A car travels ${n(j.d1)} km at ${j.s1} km/h, then ${n(j.d2)} km at ${j.s2} km/h.\nFind the average speed for the whole journey.`, a: `${n(j.a)} km/h`,
          x: [['mean-of-speeds', `${n(j.mean)} km/h`, `This is (${j.s1} + ${j.s2}) ÷ 2. The two parts take different times, so find the total time.`], ['one-time-only', `${n(j.D / j.t1)} km/h`, `This divides the total distance by the first time only. Add on the ${n(j.t2)} h for the second part.`]],
          why: `The times are ${n(j.t1)} h and ${n(j.t2)} h. ${n(j.D)} ÷ ${n(j.T)} = ${n(j.a)}.` };
      },
      'with-a-stop': (r) => {
        const j = r.pick(DS), w = j.D / (j.T - 0.5);
        return { calc: true, q: `A driver travels ${n(j.d1)} km in ${hours(j.t1)}, stops for 30 minutes, then travels ${n(j.d2)} km in ${hours(j.t2)}.\nFind the average speed for the whole journey.`, a: `${n(j.a)} km/h`,
          x: [['left-out-stop', `${N(w)} km/h`, 'The 30 minutes for the stop was left out. The total time includes stops.'], ['mean-of-speeds', `${n(j.mean)} km/h`, `This is the mean of ${j.s1} and ${j.s2}. Use total distance ÷ total time.`]],
          why: `Total time = ${n(j.t1)} + 0.5 + ${n(j.t2)} = ${n(j.T)} h. Then ${n(j.D)} ÷ ${n(j.T)} = ${n(j.a)}.` };
      },
      'there-and-back': (r) => {
        const j = r.pick(BACK), nm = r.name();
        return { calc: true, q: `${nm} ${j.who} ${j.d} km at ${j.s1} km/h, then comes back the same way at ${j.s2} km/h.\nFind the average speed for the whole journey.`, a: `${N((2 * j.d) / j.T)} km/h`,
          x: [['mean-of-speeds', `${n((j.s1 + j.s2) / 2)} km/h`, `This is the mean of the speeds. ${nm} spends more time at the slower speed.`], ['one-way-distance', `${N(j.d / j.T)} km/h`, `This uses only ${j.d} km. There and back is ${2 * j.d} km.`]],
          why: `The times are ${n(j.t1)} h and ${n(j.t2)} h. ${2 * j.d} ÷ ${n(j.T)} = ${N((2 * j.d) / j.T)}.` };
      },
      'times-in-minutes': (r) => {
        const j = r.pick(MIX), nm = r.name();
        return { calc: true, q: `${nm} walks ${n(j.d1)} km in ${j.m1} minutes, then runs ${n(j.d2)} km in ${j.m2} minutes.\nFind the average speed for the whole journey in km/h.`, a: `${N((j.D * 60) / j.T)} km/h`,
          x: [['minutes-as-decimal', `${N((j.D * 100) / j.T)} km/h`, `This uses ${n(j.T / 100)} hours. But ${j.T} minutes is ${hrs(j.T)} hours.`], ['mean-of-speeds', `${n((j.s1 + j.s2) / 2)} km/h`, `This is the mean of ${j.s1} and ${j.s2}. Use total distance ÷ total time.`]],
          why: `${n(j.D)} km in ${j.T} minutes, which is ${hrs(j.T)} h. ${n(j.D)} ÷ ${hrs(j.T)} = ${N((j.D * 60) / j.T)}.` };
      },
      'which-calculation': (r) => {
        const j = r.pick(DR);
        return { q: `${goes(j)}\nWhich calculation gives the average speed for the whole journey?`, a: `(${n(j.d1)} + ${n(j.d2)}) ÷ (${n(j.t1)} + ${n(j.t2)})`,
          x: [['mean-of-speeds', `(${j.s1} + ${j.s2}) ÷ 2`, `${j.s1} and ${j.s2} are the two speeds. The mean of the speeds does not work, because the times are different.`], ['added-speeds', `${n(j.d1)} ÷ ${n(j.t1)} + ${n(j.d2)} ÷ ${n(j.t2)}`, 'This adds the two speeds together. The car was never that fast.']],
          why: 'Average speed is the total distance ÷ the total time.' };
      },
    },
    spot: {
      'mean-of-speeds': (r) => {
        const j = r.pick(DR);
        return { calc: true, q: `${goes(j)} Find the average speed for the whole journey.`, lines: [`Part 1: ${n(j.d1)} ÷ ${n(j.t1)} = ${j.s1} km/h`, `Part 2: ${n(j.d2)} ÷ ${n(j.t2)} = ${j.s2} km/h`, [`Average speed = (${j.s1} + ${j.s2}) ÷ 2`], maybe(r, `${j.s1 + j.s2} ÷ 2 = ${n(j.mean)}`), `Answer: ${n(j.mean)} km/h`], got: `${n(j.mean)} km/h`, a: `${n(j.a)} km/h`,
          why: 'The two parts take different times, so the mean of the speeds does not work. Use total distance ÷ total time.', fix: [`Total distance = ${n(j.d1)} + ${n(j.d2)} = ${n(j.D)}`, `Total time = ${n(j.t1)} + ${n(j.t2)} = ${n(j.T)}`, `${n(j.D)} ÷ ${n(j.T)} = ${n(j.a)} km/h`] };
      },
      'left-out-stop': (r) => {
        const j = r.pick(DS), t = j.T - 0.5, w = j.D / t;
        return { calc: true, q: `A driver travels ${n(j.d1)} km in ${hours(j.t1)}, stops for 30 minutes, then travels ${n(j.d2)} km in ${hours(j.t2)}. Find the average speed for the whole journey.`, lines: [maybe(r, `Total distance = ${n(j.d1)} + ${n(j.d2)} = ${n(j.D)} km`), [`Total time = ${n(j.t1)} + ${n(j.t2)} = ${n(t)} h`], `${n(j.D)} ÷ ${n(t)} = ${N(w)}`, `Answer: ${N(w)} km/h`], got: `${N(w)} km/h`, a: `${n(j.a)} km/h`,
          why: 'The stop was left out. The total time includes the 30 minutes when the driver stopped.', fix: [`Total time = ${n(j.t1)} + 0.5 + ${n(j.t2)} = ${n(j.T)} h`, `${n(j.D)} ÷ ${n(j.T)} = ${n(j.a)}`, `Answer: ${n(j.a)} km/h`] };
      },
      'one-way-distance': (r) => {
        const j = r.pick(BACK), nm = r.name(), a = (2 * j.d) / j.T, w = j.d / j.T;
        return { calc: true, q: `${nm} ${j.who} ${j.d} km at ${j.s1} km/h, then comes back the same way at ${j.s2} km/h. Find the average speed for the whole journey.`, lines: [`There: ${j.d} ÷ ${j.s1} = ${n(j.t1)} h.  Back: ${j.d} ÷ ${j.s2} = ${n(j.t2)} h`, maybe(r, `Total time = ${n(j.t1)} + ${n(j.t2)} = ${n(j.T)} h`), [`Total distance = ${j.d} km`], `${j.d} ÷ ${n(j.T)} = ${N(w)}`, `Answer: ${N(w)} km/h`], got: `${N(w)} km/h`, a: `${N(a)} km/h`,
          why: `This is the distance one way only. There **and** back is 2 × ${j.d} = ${2 * j.d} km.`, fix: [`Total distance = 2 × ${j.d} = ${2 * j.d} km`, `${2 * j.d} ÷ ${n(j.T)} = ${N(a)}`, `Answer: ${N(a)} km/h`] };
      },
      'minutes-as-decimal': (r) => {
        const j = r.pick(MIX), nm = r.name(), w = (j.D * 100) / j.T, a = (j.D * 60) / j.T;
        return { calc: true, q: `${nm} walks ${n(j.d1)} km in ${j.m1} minutes, then runs ${n(j.d2)} km in ${j.m2} minutes. Find the average speed for the whole journey in km/h.`, lines: [`Total distance = ${n(j.d1)} + ${n(j.d2)} = ${n(j.D)} km`, maybe(r, `Total time = ${j.m1} + ${j.m2} = ${j.T} minutes`), [`${j.T} minutes = ${n(j.T / 100)} h`], `${n(j.D)} ÷ ${n(j.T / 100)} = ${N(w)} km/h`], got: `${N(w)} km/h`, a: `${N(a)} km/h`,
          why: `There are 60 minutes in an hour, not 100. Divide ${j.T} by 60.`, fix: [`${j.T} minutes = ${hrs(j.T)} h`, `${n(j.D)} ÷ ${hrs(j.T)} = ${N(a)} km/h`] };
      },
      'time-divided-wrong-way': (r) => {
        const j = r.pick(DR), w1 = j.s1 / j.d1; if (j.t1 === 1 || !dp(w1, 2)) return null; const T = w1 + j.t2, a = j.D / T; if (!dp(a, 1)) return null;
        const L = r.shuffle([[`Part 1: T = ${j.s1} ÷ ${n(j.d1)} = ${N(w1)} h`], `Part 2: T = ${n(j.d2)} ÷ ${j.s2} = ${n(j.t2)} h`]);
        return { calc: true, q: `A car travels ${n(j.d1)} km at ${j.s1} km/h, then ${n(j.d2)} km at ${j.s2} km/h. Find the average speed for the whole journey.`, lines: [...L, `Total: ${n(j.D)} km in ${N(T)} h`, `${n(j.D)} ÷ ${N(T)} = ${N(a)} km/h`], got: `${N(a)} km/h`, a: `${n(j.a)} km/h`,
          why: `This divides the speed by the distance. Time is distance ÷ speed: ${n(j.d1)} ÷ ${j.s1}.`, fix: [`Part 1: T = ${n(j.d1)} ÷ ${j.s1} = ${n(j.t1)} h`, `Total time = ${n(j.t1)} + ${n(j.t2)} = ${n(j.T)} h`, `${n(j.D)} ÷ ${n(j.T)} = ${n(j.a)} km/h`] };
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
