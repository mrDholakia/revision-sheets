/* Quick test and Spot the mistake · Year 7 · Unit 7.04 Averages, Scatter Graphs and Conversion Graphs */
(function () {
  const { play, maybe, fmt: F } = RS;
  const n = F.n;
  const sum = (a) => a.reduce((s, v) => s + v, 0);
  const sorted = (a) => a.slice().sort((p, q) => p - q);
  const list = (a) => a.map(n).join(', ');
  const plus = (a) => a.map(F.b).join(' + ');
  const median = (a) => { const s = sorted(a), k = s.length; return k % 2 ? s[(k - 1) / 2] : (s[k / 2 - 1] + s[k / 2]) / 2; };
  const max = (a) => Math.max(...a), min = (a) => Math.min(...a), range = (a) => max(a) - min(a);
  const ints = (r, k, lo, hi) => Array.from({ length: k }, () => r.int(lo, hi));
  const isInt = Number.isInteger;
  const distinct = (...v) => new Set(v).size === v.length;
  /** two different names */
  const two = (r) => { const a = r.name(); let b; do { b = r.name(); } while (b === a); return [a, b]; };
  const WORD = { 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight' };

  /* ---------- 7.04.01 Mean, median, mode and range ---------- */
  /* calculator on: lists of decimals, held as whole numbers of tenths (or hundredths) so that every sum is exact */
  const fix = (a, b, dp) => n(Math.round((a * 10 ** dp) / b) / 10 ** dp, { dp }); // a ÷ b rounded, always dp places
  /** a ÷ b as the display shows it: cut off with dots if it does not stop */
  const cut = (a, b) => ((a * 1000) % b === 0 ? n(a / b) : n(Math.floor((a * 1000) / b) / 1000, { dp: 3 }) + '…');
  const cutS = (a, b) => cut(a, b).replace(/(\d)$/, '$1.'); // at the end of a sentence
  /** needs rounding to 1 d.p., and is not close to a halfway value */
  const awkward = (a, b) => (a * 10) % b !== 0 && Math.abs(((a * 10) / b) % 1 - 0.5) > 0.03;
  const second = (a, b) => Math.floor((a * 100) / b) % 10; // the 2nd decimal place
  const wrongWay = (a, b) => n((second(a, b) >= 5 ? Math.floor((a * 10) / b) : Math.ceil((a * 10) / b)) / 10, { dp: 1 });
  const wayNote = (a, b) => `The 2nd decimal place is ${second(a, b)}, so round ${second(a, b) >= 5 ? 'up' : 'down'}.`;
  /** two of the real mistakes: choose first whether the right answer is the smallest, middle or biggest. pool = [tag, text, feedback]; top: no mistake gives much more, so never the smallest */
  const choose = (r, a, pool, o = {}) => {
    const v = (t) => +t.replace('−', '-').replace(/ .*/, ''), A = v(a), p = r.shuffle(pool.filter((x) => v(x[1]) !== A)), lo = p.filter((x) => v(x[1]) < A), hi = p.filter((x) => v(x[1]) > A);
    const t = o.top ? (r.chance(0.35) ? 1 : 2) : r.int(0, 2), c = t === 0 ? hi.slice(0, 2) : t === 2 ? lo.slice(0, 2) : [...lo.slice(0, 1), ...hi.slice(0, 1)];
    return c.length < 2 || v(c[0][1]) === v(c[1][1]) || Math.abs(v(c[0][1]) + v(c[1][1]) - 2 * A) < 1e-6 ? null : c;
  };
  const LISTS = [
    { q: (w) => `${w} pupils run 100 m. Their times, in seconds, are:`, th: 'times', one: 'time', u: 'seconds', lo: 142, hi: 198 },
    { q: (w) => `${w} leaves are measured. Their lengths, in cm, are:`, th: 'lengths', one: 'length', u: 'cm', lo: 43, hi: 98 },
    { q: (w) => `${w} pupils do the long jump. Their distances, in metres, are:`, th: 'distances', one: 'distance', u: 'm', lo: 21, hi: 42 },
    { q: (w) => `${w} parcels are weighed. Their masses, in kg, are:`, th: 'masses', one: 'mass', u: 'kg', lo: 12, hi: 87 },
  ];
  const Cap = (s) => s[0].toUpperCase() + s.slice(1);
  const ten = (v) => n(v / 10), tens = (a) => a.map(ten).join(', '), plus10 = (a) => a.map(ten).join(' + ');
  /** k values in tenths, none a whole number; rep: one value is there twice (t.v) */
  const decimals = (r, k, rep) => {
    const c = r.pick(LISTS), s = new Set(); while (s.size < k - (rep ? 1 : 0)) { const v = r.int(c.lo, c.hi); if (v % 10) s.add(v); }
    const u = [...s], v = rep ? r.pick(u) : null, d = r.shuffle(rep ? [...u, v] : u); return { c, d, v, k, T: sum(d), D: 10 * k, q: `${c.q(Cap(WORD[k]))}\n${tens(d)}\n` };
  };
  /** rainfall in tenths of a millimetre on seven days, z of them dry */
  const rainfall = (r, z) => { const d = [...Array(z).fill(0), ...ints(r, 7 - z, 3, 94)]; if (d.some((v) => v && v % 10 === 0) || new Set(d).size !== 8 - z) return null; const e = r.shuffle(d); return { d: e, T: sum(e), q: `The rainfall, in mm, on seven days is:\n${tens(e)}\n` }; };
  /** six masses in hundredths of a kg, some with 1 and some with 2 decimal places, that go wrong if 3.38 is read as more than 3.6 */
  const hun = (v) => n(v / 100), huns = (a) => a.map(hun).join(', ');
  const asRead = (v) => { const [w, p] = hun(v).split('.'); return +w * 1000 + +p; }; // the digits after the point read as a whole number
  const misread = (a) => a.slice().sort((p, q) => asRead(p) - asRead(q));
  const mixed = (r, lo, hi) => {
    const s = new Set(); while (s.size < 3) { const v = 10 * r.int(lo * 10 + 1, hi * 10 - 1); if (v % 100) s.add(v); } while (s.size < 6) { const v = r.int(lo * 100 + 1, hi * 100 - 1); if (v % 10) s.add(v); }
    if (new Set([...s].map(asRead)).size < 6) return null; // 3.7 and 3.07 would tie
    const d = r.shuffle([...s]); return { d, s: sorted(d), m: misread(d), q: `Six bags are weighed. Their masses, in kg, are:\n${huns(d)}\n` };
  };
  const places = (t) => (/\.(\d+)/.exec(t) || ['', ''])[1].length;

  play('7.04.01', {
    quick: {
      'mean-with-zero': (r) => {
        const [k, tot] = r.pick([[4, 12], [4, 24], [4, 36], [5, 20], [5, 40], [6, 30]]), o = ints(r, k - 2, 1, 12), last = tot - sum(o); if (last < 1 || last > 14) return null;
        const d = r.shuffle([0, last, ...o]), T = tot, m = T / k, md = median(d); if (!isInt(m) || !isInt(T / (k - 1)) || !isInt(md) || !distinct(m, T / (k - 1), md)) return null;
        return { q: `A team plays ${WORD[k]} matches and scores these goals:\n${list(d)}\nWhat is the **mean**?`, a: n(m),
          x: [['ignored-zero', n(T / (k - 1)), `This divides by ${k - 1}. The match with 0 goals still counts, so divide by ${k}.`], ['found-median', n(md), `${md} is the median, the middle value when the goals are in order.`]],
          why: `The total is ${T} and there are ${k} matches: ${T} ÷ ${k} = ${m}.` };
      },
      'median-odd': (r) => {
        const k = r.pick([5, 7]), d = ints(r, k, 2, 19), md = median(d), mid = d[(k - 1) / 2], m = sum(d) / k; if (!isInt(m) || !distinct(md, mid, m)) return null;
        return { q: `Here are ${WORD[k]} numbers:\n${list(d)}\nWhat is the **median**?`, a: n(md),
          x: [['not-in-order', n(mid), `${mid} is in the middle of the list, but the numbers are not in order.`], ['found-mean', n(m), `${m} is the mean: ${sum(d)} ÷ ${k}.`]],
          why: `In order: ${list(sorted(d))}. The middle number is ${md}.` };
      },
      'median-even': (r) => {
        const d = ints(r, 6, 2, 19), s = sorted(d), md = median(d), w = (d[2] + d[3]) / 2, one = r.pick([s[2], s[3]]); if (s[3] - s[2] < 2 || !distinct(md, w, one)) return null;
        return { q: `Here are six numbers:\n${list(d)}\nWhat is the **median**?`, a: n(md),
          x: [['chose-one-middle-value', n(one), `There are two middle values, ${s[2]} and ${s[3]}. The median is halfway between them.`], ['not-in-order', n(w), `This is halfway between ${d[2]} and ${d[3]}, but the numbers are not in order.`]],
          why: `In order: ${list(s)}. Halfway between ${s[2]} and ${s[3]} is ${n(md)}.` };
      },
      'mode': (r) => {
        const m = r.int(4, 14), o = r.shuffle([2, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 16, 17, 18].filter((v) => v !== m)).slice(0, 4), d = r.shuffle([m, m, m, ...o]), md = median(d); if (max(d) === m && md === m) return null;
        return { q: `Here are seven numbers:\n${list(d)}\nWhat is the **mode**?`, a: n(m),
          x: [['how-many-times', '3', `${m} appears 3 times. The mode is the number itself, not how many times it appears.`], md !== m ? ['found-median', n(md), `${md} is the median, the middle number when they are in order. The mode is the most common number.`] : ['largest-value', n(max(d)), `${max(d)} is the largest number. The mode is the most common number.`]],
          why: `${m} appears most often (3 times), so the mode is ${m}.` };
      },
      'range': (r) => {
        const d = ints(r, 6, 3, 25), R = range(d), w = d[5] - d[0]; if (w < 2 || !distinct(R, w, max(d))) return null;
        return { q: `Here are six numbers:\n${list(d)}\nWhat is the **range**?`, a: n(R),
          x: [['last-minus-first', n(w), `This is ${d[5]} − ${d[0]}, the last number minus the first. Use the largest and the smallest.`], ['largest-value', n(max(d)), 'This is only the largest number. Subtract the smallest number from it.']],
          why: `Largest − smallest = ${max(d)} − ${min(d)} = ${R}.` };
      },
      'range-with-negatives': (r) => {
        const lo = -r.int(3, 8), hi = r.int(2, 11), near = -r.int(1, 2), d = r.shuffle([lo, hi, near, ...ints(r, 2, 0, hi - 1)]), a = hi - lo, w1 = hi + lo, w2 = hi - near; if (w1 < 1 || near === lo || !distinct(a, w1, w2)) return null;
        return { q: `These are the temperatures (°C) on five days:\n${list(d)}\nWhat is the **range**?`, a: `${a} °C`,
          x: [['ignored-minus-sign', `${w1} °C`, `This is ${hi} − ${-lo}. The lowest temperature is ${n(lo)}, not ${-lo}.`], ['chose-wrong-smallest', `${w2} °C`, `${n(near)} is not the lowest temperature. ${n(lo)} is lower than ${n(near)}.`]],
          why: `Largest − smallest = ${hi} − (${n(lo)}) = ${a}.` };
      },
      'which-measure': (r) => {
        const mo = r.int(2, 14), d = r.shuffle([mo, mo, ...ints(r, 3, 1, 19)]), m = sum(d) / 5, md = median(d); if (!isInt(m) || !distinct(m, md, mo) || new Set(d).size !== 4) return null;
        const all = r.shuffle([['mean', m], ['median', md], ['mode', mo]]), [t, u, v] = all;
        return { q: `Here are five numbers:\n${list(d)}\nWhich of these is equal to **${t[1]}**?`, a: `The ${t[0]}`,
          x: [u, v].map(([w, x]) => ['mixed-up-' + w, `The ${w}`, `The ${w} is ${x}. ${{ mean: 'It is the total divided by how many numbers there are.', median: 'It is the middle number when they are in order.', mode: 'It is the number that appears most often.' }[w]}`]),
          why: `In order: ${list(sorted(d))}. The mean is ${sum(d)} ÷ 5 = ${m}, the median is ${md} and the mode is ${mo}.` };
      },
    },
    spot: {
      'median-not-in-order': (r) => {
        const k = r.pick([5, 7]), h = (k + 1) / 2, d = ints(r, k, 2, 19), md = median(d), mid = d[h - 1]; if (md === mid) return null;
        return { q: `Find the median of ${list(d)}.`, lines: [maybe(r, `There are ${k} numbers`), [`The median is the ${F.ord(h)} number in this list`], `The ${F.ord(h)} number is ${mid}`, `Median = ${mid}`], got: n(mid), a: n(md),
          why: 'The numbers were not put in order first.', fix: [`In order: ${list(sorted(d))}`, `The middle number is ${md}`] };
      },
      'one-middle-value': (r) => {
        const d = ints(r, 6, 2, 19), s = sorted(d), md = median(d), one = r.pick([2, 3]); if (s[3] - s[2] < 2) return null;
        return { q: `Find the median of ${list(d)}.`, lines: [`In order: ${list(s)}`, maybe(r, 'There are 6 numbers'), [`The median is the ${F.ord(one + 1)} number, ${s[one]}`]], got: n(s[one]), a: n(md),
          why: `With 6 numbers there are two middle values, ${s[2]} and ${s[3]}. The median is halfway between them.`, fix: [`In order: ${list(s)}`, `Halfway between ${s[2]} and ${s[3]} is ${n(md)}`] };
      },
      'zero-not-counted': (r) => {
        const k = r.pick([4, 5, 6]), d = r.shuffle([0, ...ints(r, k - 1, 1, 12)]), T = sum(d); if (!isInt(T / k) || !isInt(T / (k - 1)) || !T) return null;
        const lines = r.shuffle([`Total = ${T}`, [`Do not count the 0, so there are ${k - 1} numbers`]]);
        return { q: `Find the mean of ${list(d)}.`, lines: [...lines, `Mean = ${T} ÷ ${k - 1} = ${T / (k - 1)}`], got: n(T / (k - 1)), a: n(T / k),
          why: `0 is one of the numbers, so it must be counted. There are ${k} numbers.`, fix: [`Total = ${T} and there are ${k} numbers`, `Mean = ${T} ÷ ${k} = ${T / k}`] };
      },
      'wrong-smallest': (r) => {
        const lo = -r.int(3, 9), near = -r.int(1, 2), hi = r.int(3, 9), d = r.shuffle([lo, near, hi, ...ints(r, 2, 0, hi - 1)]);
        const lines = r.shuffle([[`The smallest number is ${n(near)}`], `The largest number is ${hi}`]);
        return { q: `Find the range of ${list(d)}.`, lines: [...lines, `Range = ${hi} − (${n(near)}) = ${hi - near}`], got: n(hi - near), a: n(hi - lo),
          why: `${n(lo)} is smaller than ${n(near)}, because it is further below zero.`, fix: [`The smallest number is ${n(lo)}`, `Range = ${hi} − (${n(lo)}) = ${hi - lo}`] };
      },
      'left-out-a-repeat': (r) => {
        const v = r.shuffle([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]).slice(0, 5), t = r.pick(v), d = r.shuffle([...v, t]), s = sorted(d), sh = sorted(v), md = median(d), w = median(v); if (md === w) return null;
        return { q: `Find the median of ${list(d)}.`, lines: [maybe(r, 'Put the numbers in order first'), [`In order: ${list(sh)}`], `The middle number is ${w}`, maybe(r, `Median = ${w}`)], got: n(w), a: n(md),
          why: `There are two ${t}s in the list, but only one was written down.`, fix: [`In order: ${list(s)}`, s[2] === s[3] ? `Both middle numbers are ${md}, so the median is ${md}` : `Halfway between ${s[2]} and ${s[3]} is ${n(md)}`] };
      },
      'mode-how-many-times': (r) => {
        const m = r.int(5, 15), k = r.pick([2, 3, 4]), o = r.shuffle([1, 6, 7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 18].filter((v) => v !== m)).slice(0, 4), d = r.shuffle([...Array(k).fill(m), ...o]);
        return { q: `Find the mode of ${list(d)}.`, lines: [`${m} appears ${k} times`, maybe(r, 'Every other number appears once'), [`So the mode is ${k}`]], got: n(k), a: n(m),
          why: `${k} is how many times ${m} appears. The mode is the number itself.`, fix: [`${m} appears most often`, `The mode is ${m}`] };
      },
    },
    calc: {
      quick: {
        'mean-decimals-1dp': (r) => {
          const t = decimals(r, r.pick([6, 7, 8]), true), { c, d, v, k, T, D } = t, s = sorted(d), U = ' ' + c.u; if (!awkward(T, D)) return null; const a = fix(T, D, 1) + U, md = median(d);
          const x = [['left-out-a-repeat', fix(T - v, D, 1) + U, `${ten(v)} is in the list twice. This adds it only once.`], ['divided-by-wrong-count', fix(T, D - 10, 1) + U, `This divides by ${k - 1}. There are two ${c.th} of ${ten(v)}, so there are ${k} ${c.th}.`]];
          if (md % 1 === 0 && md % 10) x.push(['found-median', ten(md) + U, `${ten(md)} is the median, the middle value when the ${c.th} are in order.`]);
          if (second(T, D) > 2) x.push(['rounded-the-wrong-way', wrongWay(T, D) + U, `The display shows ${cutS(T, D)} ${wayNote(T, D)}`]);
          const w = choose(r, a, x.filter((y) => parseFloat(y[1]) >= s[0] / 10 && parseFloat(y[1]) <= s[k - 1] / 10)); if (!w) return null;
          return { q: `${t.q}Work out the **mean**, to 1 decimal place.`, calc: true, a, x: w, why: `The total is ${ten(T)} and there are ${k} ${c.th}. ${ten(T)} ÷ ${k} = ${cutS(T, D)} This is ${fix(T, D, 1)} to 1 decimal place.` };
        },
        'mean-with-dry-days': (r) => {
          const t = rainfall(r, 2); if (!t || !awkward(t.T, 70)) return null; const { d, T } = t, a = fix(T, 70, 1) + ' mm', md = median(d);
          const x = [['ignored-zeros', fix(T, 50, 1) + ' mm', 'This divides by 5. The two days with 0 mm still count, so divide by 7.'], ['counted-one-zero', fix(T, 60, 1) + ' mm', 'This divides by 6. Both days with 0 mm count, so divide by 7.'], ['found-median', ten(md) + ' mm', `${ten(md)} is the median, the middle value when the numbers are in order.`]];
          if (second(T, 70) > 2) x.push(['rounded-the-wrong-way', wrongWay(T, 70) + ' mm', `The display shows ${cutS(T, 70)} ${wayNote(T, 70)}`]);
          const w = choose(r, a, x); if (!w) return null;
          return { q: `${t.q}Work out the **mean**, to 1 decimal place.`, calc: true, a, x: w, why: `The total is ${ten(T)} and there are 7 days. ${ten(T)} ÷ 7 = ${cutS(T, 70)} This is ${fix(T, 70, 1)} to 1 decimal place.` };
        },
        'median-even-decimals': (r) => {
          const t = decimals(r, r.pick([6, 8])), { c, d, k, T, D } = t, s = sorted(d), h = k / 2, p = s[h - 1], q = s[h], U = ' ' + c.u, md = median(d), mid = (d[h - 1] + d[h]) / 2; if (q - p < 2 || q - p > 12 || md % 10 === 0) return null; // a whole-number median would be the only whole number
          const a = ten(md) + U, one = r.pick([p, q]), both = `There are two middle values, ${ten(p)} and ${ten(q)}. The median is halfway between them.`;
          const w = choose(r, a, [['chose-one-middle-value', ten(one) + U, both], ['not-in-order', ten(mid) + U, `This is halfway between ${ten(d[h - 1])} and ${ten(d[h])}, but the ${c.th} are not in order.`], ['found-mean', fix(T, D, 1) + U, `This is the mean, ${ten(T)} ÷ ${k}, to 1 decimal place.`]]);
          if (!w || Math.max(...w.map((y) => places(y[1]))) < places(a) || w.some((y) => !places(y[1]))) return null;
          return { q: `${t.q}What is the **median**?`, calc: true, a, x: w, why: `In order: ${tens(s)}. Halfway between ${ten(p)} and ${ten(q)} is (${ten(p)} + ${ten(q)}) ÷ 2 = ${ten(md)}.` };
        },
        'range-mixed-decimals': (r) => {
          const lo = r.pick([1, 2, 3, 4]), t = mixed(r, lo, lo + r.pick([1, 1, 2])); if (!t) return null; const { d, s, m } = t, R = s[5] - s[0], a = hun(R) + ' kg'; if (R < 40) return null;
          const x = [['largest-value', hun(s[5]) + ' kg', 'This is only the largest mass. Subtract the smallest mass from it.']];
          if (m[5] !== s[5]) x.push(['compared-decimals-by-length', hun(m[5] - s[0]) + ' kg', `${hun(m[5])} is not the largest mass. ${hun(s[5])} is more, because it has more tenths.`]);
          if (m[0] !== s[0]) x.push(['compared-decimals-by-length-small', hun(s[5] - m[0]) + ' kg', `${hun(m[0])} is not the smallest mass. ${hun(s[0])} is less, because it has fewer tenths.`]);
          if (d[5] - d[0] > 20) x.push(['last-minus-first', hun(d[5] - d[0]) + ' kg', `This is ${hun(d[5])} − ${hun(d[0])}, the last mass minus the first. Use the largest and the smallest.`]);
          const w = choose(r, a, x, { top: true }); if (!w || Math.max(...w.map((y) => places(y[1]))) < places(a) || [a, ...w.map((y) => y[1])].some((y) => !places(y))) return null;
          return { q: `${t.q}What is the **range**?`, calc: true, a, x: w, why: `Largest − smallest = ${hun(s[5])} − ${hun(s[0])} = ${hun(R)}.` };
        },
        'keys-for-the-mean-of-a-list': (r) => {
          const t = decimals(r, 5, true), { c, d, v } = t, p = plus10(d), once = d.filter((y, i) => d.indexOf(y) === i);
          return { q: `${t.q}Which keys give the **mean**?`, a: `(${p}) ÷ 5`,
            x: [['no-brackets', `${p} ÷ 5`, `Without brackets the calculator divides only ${ten(d[4])} by 5.`], r.chance(0.5) ? ['divided-by-wrong-count', `(${p}) ÷ 4`, `There are two ${c.th} of ${ten(v)} and both count. Divide by 5.`] : ['left-out-a-repeat', `(${plus10(once)}) ÷ 5`, `${ten(v)} is in the list twice, so add it twice.`]],
            why: `Add all 5 ${c.th} first, so they need brackets. Then divide by 5.` };
        },
        'what-went-wrong-with-the-mean': (r) => {
          const t = decimals(r, 5, true), { c, d, v, T, D } = t, nm = r.name(), L = d[4], md = median(d); if (!awkward(T, D)) return null;
          const M = r.shuffle([
            ['thought-no-brackets', `divided only the last ${c.one}, ${ten(L)}, by 5`, fix((T - L) * 5 + L, D, 1), 'Typing the sum without brackets'],
            ['thought-wrong-count', `added all the ${c.th}, then divided by 4`, fix(T, 40, 1), `${ten(T)} ÷ 4`],
            ['thought-median', `found the middle ${c.one} when they are in order`, ten(md), 'Finding the median'],
            ['thought-left-out-a-repeat', `added ${ten(v)} only once, then divided by 5`, fix(T - v, D, 1), `${ten(T - v)} ÷ 5`]]).slice(0, 3);
          if (new Set([...M.map((m) => m[2]), fix(T, D, 1)]).size < 4) return null; const [g, ...o] = M, gives = (m) => `${m[3]} gives ${m[2]}${m[0] === 'thought-median' ? '' : ' to 1 decimal place'}`;
          return { q: `${t.q}${nm} tries to work out the **mean** and gets ${g[2]}, to 1 decimal place. This is wrong.\nWhat did ${nm} do?`, calc: true, a: g[1], x: o.map((m) => [m[0], m[1], `${gives(m)}, not ${g[2]}.`]),
            why: `${gives(g)}. The mean is ${ten(T)} ÷ 5, which is ${fix(T, D, 1)} to 1 decimal place.` };
        },
        'mode': true,
      },
      spot: {
        'no-brackets-list': (r) => {
          const t = decimals(r, r.pick([5, 6])), { c, d, k, T, D } = t, L = d[k - 1], B = (T - L) * k + L; if (!awkward(T, D) || !awkward(B, D)) return null; const p = plus10(d), top = max(d);
          return { q: `${t.q}Work out the mean, to 1 decimal place.`, calc: true, lines: [maybe(r, `There are ${k} ${c.th}`), [`The keys for the mean are ${p} ÷ ${k}`], `The display shows ${cut(B, D)}`, `Mean = ${fix(B, D, 1)} ${c.u}`], got: `${fix(B, D, 1)} ${c.u}`, a: `${fix(T, D, 1)} ${c.u}`,
            why: `Without brackets, only ${ten(L)} is divided by ${k}. The mean cannot be more than ${ten(top)}, the largest value.`, fix: [`The keys are (${p}) ÷ ${k}`, `The display shows ${cut(T, D)}`, `Mean = ${fix(T, D, 1)} ${c.u}`] };
        },
        'left-out-a-repeat-in-the-total': (r) => {
          const t = decimals(r, r.pick([6, 7]), true), { c, d, v, k, T, D } = t, o = d.filter((y, i) => d.indexOf(y) === i), B = T - v; if (!awkward(T, D) || !awkward(B, D) || B / k < min(d) || fix(T, D, 1) === fix(B, D, 1)) return null;
          return { q: `${t.q}Work out the mean, to 1 decimal place.`, calc: true, lines: [maybe(r, `There are ${k} ${c.th}`), [`Total = ${plus10(o)} = ${ten(B)}`], `${ten(B)} ÷ ${k} = ${cut(B, D)}`, `Mean = ${fix(B, D, 1)} ${c.u}`], got: `${fix(B, D, 1)} ${c.u}`, a: `${fix(T, D, 1)} ${c.u}`,
            why: `${ten(v)} is in the list twice, but it was added only once.`, fix: [`Total = ${plus10(d)} = ${ten(T)}`, `${ten(T)} ÷ ${k} = ${cut(T, D)}`, `Mean = ${fix(T, D, 1)} ${c.u}`] };
        },
        'dry-days-not-counted': (r) => {
          const z = r.pick([1, 2]), t = rainfall(r, z), m = 7 - z; if (!t || !awkward(t.T, 70) || !awkward(t.T, 10 * m)) return null; const { d, T } = t, a = fix(T, 70, 1), b = fix(T, 10 * m, 1); if (a === b) return null;
          return { q: `${t.q}Work out the mean, to 1 decimal place.`, calc: true, lines: [...r.shuffle([`Total = ${ten(T)}`, [`Dry days do not count, so there are ${m} days`]]), `${ten(T)} ÷ ${m} = ${cut(T, 10 * m)}`, `Mean = ${b} mm`], got: `${b} mm`, a: `${a} mm`,
            why: `0 mm is one of the results, so ${z === 1 ? 'the dry day must be counted' : 'both dry days must be counted'}. There are 7 days.`, fix: [`Total = ${ten(T)} and there are 7 days`, `${ten(T)} ÷ 7 = ${cut(T, 70)}`, `Mean = ${a} mm`] };
        },
        'rounded-the-data-first': (r) => {
          const t = decimals(r, r.pick([6, 7])), { c, d, k, T, D } = t, w = d.map((v) => Math.round(v / 10)), W = sum(w); if (!awkward(T, D) || !awkward(W, k)) return null; const a = fix(T, D, 1), b = fix(W, k, 1); if (a === b) return null;
          return { q: `${t.q}Work out the mean, to 1 decimal place.`, calc: true, lines: [maybe(r, `There are ${k} ${c.th}`), [`Total = ${plus(w)} = ${W}`], `${W} ÷ ${k} = ${cut(W, k)}`, `Mean = ${b} ${c.u}`], got: `${b} ${c.u}`, a: `${a} ${c.u}`,
            why: `The ${c.th} were rounded before they were added. Use the exact ${c.th} and round only the final answer.`, fix: [`Total = ${plus10(d)} = ${ten(T)}`, `${ten(T)} ÷ ${k} = ${cut(T, D)}`, `Mean = ${a} ${c.u}`] };
        },
        'rounded-the-list-mean-wrongly': (r) => {
          const t = decimals(r, r.pick([6, 7, 8])), { c, d, k, T, D } = t; if (!awkward(T, D) || second(T, D) < 3 || (T * 1000) % D === 0) return null; const b = wrongWay(T, D), a = fix(T, D, 1);
          return { q: `${t.q}Work out the mean, to 1 decimal place.`, calc: true, lines: [`Total = ${ten(T)}`, maybe(r, `There are ${k} ${c.th}`), `${ten(T)} ÷ ${k} = ${cut(T, D)}`, [`Mean = ${b} ${c.u}, to 1 decimal place`]], got: `${b} ${c.u}`, a: `${a} ${c.u}`,
            why: wayNote(T, D), fix: [`${ten(T)} ÷ ${k} = ${cut(T, D)}`, `Mean = ${a} ${c.u}, to 1 decimal place`] };
        },
        'ordered-decimals-by-length': (r) => {
          const lo = r.pick([1, 2, 3, 4, 5]), t = mixed(r, lo, lo + 1); if (!t) return null; const { s, m } = t, G = s[2] + s[3], B = m[2] + m[3]; if (G === B || m[5] === s[5]) return null; const half = (v) => n(v / 200);
          return { q: `${t.q}Find the median.`, calc: true, lines: [maybe(r, 'There are 6 masses, so there are two middle values'), [`In order: ${huns(m)}`], `(${hun(m[2])} + ${hun(m[3])}) ÷ 2 = ${half(B)}`, `Median = ${half(B)} kg`], got: `${half(B)} kg`, a: `${half(G)} kg`,
            why: `The masses are not in order. Compare the tenths first: ${hun(m[5])} is less than ${hun(s[5])}.`, fix: [`In order: ${huns(s)}`, `(${hun(s[2])} + ${hun(s[3])}) ÷ 2 = ${half(G)}`, `Median = ${half(G)} kg`] };
        },
        'lost-the-minus-sign': (r) => {
          const lo = r.int(11, 79), hi = r.int(lo + 8, 118), o = ints(r, 4, -lo + 1, hi - 1); if ([lo, hi, ...o].some((v) => v % 10 === 0) || new Set([-lo, hi, ...o]).size < 6) return null; const d = r.shuffle([-lo, hi, ...o]);
          return { q: `The temperatures, in °C, on six days are:\n${tens(d)}\nWork out the range.`, calc: true, lines: [...r.shuffle([`Highest temperature: ${ten(hi)} °C`, `Lowest temperature: ${ten(-lo)} °C`]), [`The keys for the range are ${ten(hi)} − ${ten(lo)}`], `Range = ${ten(hi - lo)} °C`], got: `${ten(hi - lo)} °C`, a: `${ten(hi + lo)} °C`,
            why: `The lowest temperature is ${ten(-lo)}, not ${ten(lo)}. The minus sign was left out.`, fix: [`The keys are ${ten(hi)} − (${ten(-lo)})`, `Range = ${ten(hi + lo)} °C`] };
        },
      },
    },
  });

  /* ---------- 7.04.02 Using the mean to find a value ---------- */
  play('7.04.02', {
    quick: {
      'what-the-mean-tells-you': (r) => {
        const k = r.int(4, 8), m = r.int(5, 15); if (k === m) return null;
        return { q: `The mean of ${WORD[k]} numbers is ${m}.\nWhich of these **must** be true?`, a: `The numbers add up to ${k * m}`,
          x: [['mean-is-in-the-list', `One of the numbers is ${m}`, `The mean does not have to be in the list. The mean of ${m - 1} and ${m + 1} is ${m}.`], ['mixed-up-with-median', `The middle number is ${m}`, 'The middle number is the median, not the mean.']],
          why: `Total = mean × number of values = ${m} × ${k} = ${k * m}.` };
      },
      'missing-value': (r) => {
        const m = r.int(6, 12), d = ints(r, 4, 2, 15), a = 5 * m - sum(d), w = 4 * m - sum(d); if (w < 1 || a > 25 || !distinct(a, w, m)) return null;
        return { q: `The mean of five numbers is ${m}. Four of the numbers are ${list(d)}.\nWhat is the fifth number?`, a: n(a),
          x: [['used-four-numbers', n(w), `This uses 4 × ${m} for the total. The mean is for five numbers, so use 5 × ${m}.`], ['gave-the-mean', n(m), `${m} is the mean. The missing number does not have to be the same as the mean.`]],
          why: `The total is 5 × ${m} = ${5 * m}. The four known numbers add up to ${sum(d)}, so the fifth is ${5 * m} − ${sum(d)} = ${a}.` };
      },
      'new-mean': (r) => {
        const k = r.pick([3, 4, 4, 5]), m = r.int(6, 20), s = r.int(4, 40), a = (k * m + s) / (k + 1), w1 = (m + s) / 2, w2 = (k * m + s) / k; if (![a, w1, w2].every(isInt) || !distinct(a, w1, w2, m)) return null;
        return { q: `The mean of ${WORD[k]} test scores is ${m}. A new score of ${s} is added.\nWhat is the mean now?`, a: n(a),
          x: [['averaged-the-mean', n(w1), `This is halfway between ${m} and ${s}. But ${m} is the mean of ${WORD[k]} scores, so use totals.`], ['old-number-of-values', n(w2), `The new total was divided by ${k}. There are ${k + 1} scores now.`]],
          why: `Old total: ${k} × ${m} = ${k * m}. New total: ${k * m} + ${s} = ${k * m + s}. New mean: ${k * m + s} ÷ ${k + 1} = ${a}.` };
      },
      'value-added': (r) => {
        const k = r.int(3, 6), m = r.int(4, 12), d = r.int(1, 3), M = m + d, a = (k + 1) * M - k * m, w1 = k * d, w2 = (k + 1) * M - m; if (!distinct(a, w1, w2, M)) return null;
        return { q: `The mean of ${WORD[k]} numbers is ${m}. One more number is added and the mean becomes ${M}.\nWhat number was added?`, a: n(a),
          x: r.shuffle([['same-number-of-values', n(w1), `This uses ${k} numbers for both totals. After one is added there are ${k + 1}.`], ['subtracted-the-mean', n(w2), `This subtracts the old mean, ${m}, from the new total. Subtract the old **total**.`], ['gave-the-new-mean', n(M), `${M} is the new mean. To pull the mean up from ${m} to ${M}, the new number must be bigger than ${M}.`]]).slice(0, 2),
          why: `New total: ${k + 1} × ${M} = ${(k + 1) * M}. Old total: ${k} × ${m} = ${k * m}. The number added is ${(k + 1) * M} − ${k * m} = ${a}.` };
      },
      'value-removed': (r) => {
        const k = r.int(5, 8), m = r.int(12, 24), up = r.chance(0.5), d = r.int(1, 3) * (up ? -1 : 1), M = m - d, a = k * m - (k - 1) * M; if (a > 50 || a < 3 || !distinct(a, k * d, m)) return null;
        return { q: `The mean age of ${WORD[k]} people is ${m}. One person leaves and the mean age of the rest is ${M}.\nHow old is the person who left?`, a: n(a),
          x: [up ? ['wrong-direction', n(2 * m - a), `The mean went **up**, so the person who left was younger than ${m}, not older.`] : ['same-number-of-values', n(k * d), `This uses ${k} people for both totals. After one leaves there are only ${k - 1}.`], ['gave-the-mean', n(m), `If a person aged ${m} left, the mean would stay at ${m}.`]],
          why: `Total before: ${k} × ${m} = ${k * m}. Total after: ${k - 1} × ${M} = ${(k - 1) * M}. The difference is ${a}.` };
      },
      'mean-stays-the-same': (r) => {
        const k = r.int(3, 6), m = r.int(4, 15);
        return { q: `The mean of ${WORD[k]} numbers is ${m}. One more number is added and the mean is **still** ${m}.\nWhat number was added?`, a: n(m),
          x: r.shuffle([['added-nothing', '0', 'Adding 0 keeps the total the same, but there is one more number, so the mean goes down.'], ['gave-the-total', n(k * m), `${k * m} is the total of the first ${WORD[k]} numbers. Adding it would make the mean much bigger.`], ['gave-the-new-total', n((k + 1) * m), `${(k + 1) * m} is the new total of all ${k + 1} numbers. It is not the number that was added.`]]).slice(0, 2),
          why: `The total goes from ${k} × ${m} = ${k * m} to ${k + 1} × ${m} = ${(k + 1) * m}. That is ${m} more.` };
      },
    },
    spot: {
      'total-of-known-values': (r) => {
        const m = r.int(6, 12), d = ints(r, 4, 2, 15), a = 5 * m - sum(d), w = 4 * m - sum(d); if (w < 1 || a > 25) return null;
        const lines = r.shuffle([[`Total of the five numbers = 4 × ${m} = ${4 * m}`], `${plus(d)} = ${sum(d)}`]);
        return { q: `The mean of five numbers is ${m}. Four of them are ${list(d)}. Find the fifth number.`, lines: [...lines, `Fifth number = ${4 * m} − ${sum(d)} = ${w}`], got: n(w), a: n(a),
          why: `The mean is for all five numbers, so the total is 5 × ${m}, not 4 × ${m}.`, fix: [`Total = 5 × ${m} = ${5 * m}`, `Fifth number = ${5 * m} − ${sum(d)} = ${a}`] };
      },
      'averaged-the-mean': (r) => {
        const k = r.pick([3, 4, 5]), m = r.int(6, 20), s = r.int(4, 40), a = (k * m + s) / (k + 1), w = (m + s) / 2; if (![a, w].every(isInt) || a === w || m === s) return null;
        return { q: `The mean of ${WORD[k]} test scores is ${m}. A new score of ${s} is added. Find the new mean.`, lines: [maybe(r, `The old mean is ${m}`), [`New mean = (${m} + ${s}) ÷ 2`], `= ${m + s} ÷ 2`, `= ${w}`], got: n(w), a: n(a),
          why: `${m} is the mean of ${WORD[k]} scores, not just one score. Work with totals.`, fix: [`Old total = ${k} × ${m} = ${k * m}`, `New total = ${k * m} + ${s} = ${k * m + s}`, `New mean = ${k * m + s} ÷ ${k + 1} = ${a}`] };
      },
      'old-number-of-values': (r) => {
        const k = r.pick([3, 4, 5]), m = r.int(6, 20), s = r.int(4, 40), a = (k * m + s) / (k + 1), w = (k * m + s) / k; if (![a, w].every(isInt) || a === m) return null;
        return { q: `The mean of ${WORD[k]} test scores is ${m}. A new score of ${s} is added. Find the new mean.`, lines: [maybe(r, `Old total = ${k} × ${m} = ${k * m}`), `New total = ${k * m} + ${s} = ${k * m + s}`, [`New mean = ${k * m + s} ÷ ${k} = ${w}`]], got: n(w), a: n(a),
          why: `There are ${k + 1} scores now, so divide by ${k + 1}, not by ${k}.`, fix: [`New mean = ${k * m + s} ÷ ${k + 1} = ${a}`] };
      },
      'same-number-of-values': (r) => {
        const k = r.int(5, 8), m = r.int(12, 16), d = r.int(1, 3), M = m - d, a = k * m - (k - 1) * M; if (a > 45) return null;
        return { q: `The mean age of ${WORD[k]} people is ${m}. One person leaves and the mean age of the rest is ${M}. How old is the person who left?`, lines: [maybe(r, 'Total = mean × number of people'), `Total before = ${k} × ${m} = ${k * m}`, [`Total after = ${k} × ${M} = ${k * M}`], maybe(r, `${k * m} − ${k * M} = ${k * d}`), `The person was ${k * d}`], got: n(k * d), a: n(a),
          why: `One person has left, so there are only ${k - 1} people in the second total.`, fix: [`Total after = ${k - 1} × ${M} = ${(k - 1) * M}`, `${k * m} − ${(k - 1) * M} = ${a}`] };
      },
      'subtracted-means': (r) => {
        const k = r.int(3, 6), m = r.int(4, 12), d = r.int(2, 4), M = m + d, a = (k + 1) * M - k * m;
        return { q: `The mean of ${WORD[k]} numbers is ${m}. One more number is added and the mean becomes ${M}. What number was added?`, lines: [maybe(r, `The mean goes up from ${m} to ${M}`), [`The number added is ${M} − ${m}`], maybe(r, `${M} − ${m} = ${d}`), `Answer: ${d}`], got: n(d), a: n(a),
          why: 'You cannot subtract means to find a number. Subtract the totals.', fix: [`New total = ${k + 1} × ${M} = ${(k + 1) * M}`, `Old total = ${k} × ${m} = ${k * m}`, `${(k + 1) * M} − ${k * m} = ${a}`] };
      },
    },
  });

  /* ---------- 7.04.03 Comparing two sets of data ---------- */
  const OUTLIER = [['Five salaries at a small company, in thousands of pounds, are', 17, 26, 70, 95], ['The times taken to walk to school by five pupils, in minutes, are', 8, 16, 45, 70], ['The prices of five bikes, in pounds, are', 80, 99, 300, 450]];
  /** five values with one much bigger, a whole-number mean, not in order: { text, d, out, m, md } */
  const withOutlier = (r) => {
    const [text, lo, hi, oLo, oHi] = r.pick(OUTLIER), out = r.int(oLo, oHi), d = r.shuffle([out, ...r.shuffle(Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)).slice(0, 4)]), m = sum(d) / 5, md = median(d);
    return isInt(m) && d[2] !== md && d[4] !== out ? { text, d, out, m, md } : null;
  };
  const WORDS = [['favourite colours', ['red', 'blue', 'green', 'yellow', 'purple']], ['favourite fruits', ['apple', 'banana', 'grape', 'mango', 'pear']], ['favourite sports', ['football', 'tennis', 'netball', 'cricket', 'hockey']], ['pets', ['dog', 'cat', 'rabbit', 'hamster', 'fish']]];
  play('7.04.03', {
    quick: {
      'who-is-consistent': (r) => {
        const [A, B] = two(r), [m1, m2, r1, r2] = [r.int(10, 20), r.int(10, 20), r.int(3, 15), r.int(3, 15)]; if (m1 === m2 || Math.abs(r1 - r2) < 2) return null;
        const con = r1 < r2 ? A : B, hi = m1 > m2 ? A : B;
        return { q: `In some spelling tests, ${A} had a mean score of ${m1} and a range of ${r1}. ${B} had a mean of ${m2} and a range of ${r2}.\nWho was more consistent?`, a: `${con}, because the range is smaller`,
          x: [['bigger-range', `${con === A ? B : A}, because the range is bigger`, 'A bigger range means the scores are more spread out, so they are **less** consistent.'], ['used-the-mean', `${hi}, because the mean is higher`, 'The mean tells you who scored more on average. The range tells you who was more consistent.']],
          why: `Consistent means the scores are close together. ${Math.min(r1, r2)} is less than ${Math.max(r1, r2)}, so ${con} was more consistent.` };
      },
      'lower-can-be-better': (r) => {
        const [A, B] = two(r), m1 = r.int(141, 175) / 10, m2 = m1 + r.int(3, 12) / 10, r1 = r.int(4, 25) / 10, r2 = r.int(4, 25) / 10; if (Math.abs(r1 - r2) < 0.3 || isInt(m1) || isInt(F.round(m2, 1))) return null; // A is faster
        const sw = r.chance(0.5), P = sw ? [B, m2, r2] : [A, m1, r1], Q = sw ? [A, m1, r1] : [B, m2, r2], con = r1 < r2 ? A : B;
        return { q: `Two pupils ran 100 metres several times.\n${P[0]}:  mean ${P[1].toFixed(1)} seconds, range ${P[2].toFixed(1)} seconds\n${Q[0]}:  mean ${Q[1].toFixed(1)} seconds, range ${Q[2].toFixed(1)} seconds\nWho was faster on average?`, a: `${A}, because the mean is lower`,
          x: [['higher-is-better', `${B}, because the mean is higher`, 'These are times. A higher mean time means slower, not faster.'], ['used-the-range', `${con}, because the range is smaller`, 'A smaller range means more consistent. It does not mean faster.']],
          why: `A shorter time is faster, and ${m1.toFixed(1)} is less than ${m2.toFixed(1)}. So ${A} was faster on average.` };
      },
      'different-numbers-of-matches': (r) => {
        const [A, B] = two(r), k = r.pick([3, 4]), j = k + r.int(1, 2), ma = r.int(4, 8), mb = ma - r.int(1, 2), a = ints(r, k - 1, 2, 9), b = ints(r, j - 1, 0, 9); a.push(k * ma - sum(a)); b.push(j * mb - sum(b)); if (min(a) < 1 || max(a) > 12 || min(b) < 0 || max(b) > 12 || sum(b) <= sum(a) || max(b) <= max(a)) return null;
        const rows = r.shuffle([`${A}:  ${list(a)}`, `${B}:  ${list(b)}`]);
        return { q: `These are the goals two netball players scored in each match.\n${rows.join('\n')}\nWho scored more goals **per match**, on average?`, a: `${A}, with a mean of ${ma}`,
          x: [['compared-totals', `${B}, with a total of ${sum(b)}`, `${B} played more matches, so the totals are not a fair comparison. Use the means.`], ['compared-best-match', `${B}, with a best match of ${max(b)}`, 'This looks at only one match. The mean uses every match.']],
          why: `${A}: ${sum(a)} ÷ ${k} = ${ma}. ${B}: ${sum(b)} ÷ ${j} = ${mb}. ${ma} is more than ${mb}.` };
      },
      'what-the-ranges-show': (r) => {
        const [P, Q] = r.shuffle(['P', 'Q']), r1 = r.int(4, 10), r2 = r1 + r.int(4, 12), first = r.chance(0.5) ? [P, r1, Q, r2] : [Q, r2, P, r1];
        return { q: `Two classes take the same test.\nThe range for Class ${first[0]} is ${first[1]} marks. The range for Class ${first[2]} is ${first[3]} marks.\nWhat do the ranges tell you?`, a: `Class ${P}’s marks were closer together`,
          x: [['range-as-average', `Class ${P}’s marks were lower on average`, 'The range does not tell you how high or low the marks were. You need an average for that.'], ['bigger-range-is-better', `Class ${Q} did better in the test`, 'A bigger range does not mean better. It means the marks were more spread out.']],
          why: `The range shows the spread. ${r1} is less than ${r2}, so Class ${P}’s marks were less spread out.` };
      },
      'why-the-mean-is-bigger': (r) => {
        const o = withOutlier(r); if (!o) return null;
        return { q: `${o.text}\n${list(o.d)}\nThe mean is ${o.m} and the median is ${o.md}. Why is the mean so much bigger than the median?`, a: `${o.out} is much bigger than the other values`,
          x: [['order-changes-mean', 'The values are not in order', 'The order matters when you find the median. It does not change the mean.'], ['mean-always-bigger', 'The mean is always bigger than the median', 'It is not always bigger. The mean of 1, 9 and 11 is 7, but the median is 9.']],
          why: `${o.out} is an outlier. It makes the total much bigger, so it pulls the mean up. It does not change the median much.` };
      },
      'which-average': (r) => {
        if (r.chance(0.6)) {
          const o = withOutlier(r); if (!o) return null;
          return { q: `${o.text}\n${list(o.d)}\nWhich average is the best one to use?`, a: 'The median',
            x: [['mean-with-outlier', 'The mean', `The outlier, ${o.out}, pulls the mean up to ${o.m}. That is bigger than four of the five values.`], ['mode-with-no-repeats', 'The mode', 'No value appears more than once, so there is no mode.']],
            why: `${o.out} is an outlier, so use the median. The median is ${o.md}.` };
        }
        const [what, w] = r.pick(WORDS), [p, q, s] = r.shuffle(w), d = r.shuffle([p, p, p, q, q, s]);
        return { q: `The ${what} of six pupils are\n${d.join(', ')}\nWhich average can you use?`, a: 'The mode',
          x: [['mean-of-words', 'The mean', 'You cannot add up words, so there is no mean.'], ['median-of-words', 'The median', 'Words like these have no order from small to large, so there is no middle value.']],
          why: `The data is in words, so use the mode: the most common one is ${p}.` };
      },
    },
    spot: {
      'bigger-range-consistent': (r) => {
        const mk = () => { const lo = r.int(3, 12), hi = lo + r.int(3, 15); return [lo, hi, hi - lo]; }, p = mk(), q = mk(); if (Math.abs(p[2] - q[2]) < 3) return null;
        const [w, a] = p[2] > q[2] ? ['P', 'Q'] : ['Q', 'P'], big = Math.max(p[2], q[2]), small = Math.min(p[2], q[2]);
        return { q: `In a test, Class P’s marks go from ${p[0]} to ${p[1]}. Class Q’s marks go from ${q[0]} to ${q[1]}. Which class was more consistent?`, lines: [`Range for Class P = ${p[1]} − ${p[0]} = ${p[2]}`, `Range for Class Q = ${q[1]} − ${q[0]} = ${q[2]}`, [`The bigger range, ${big}, is more consistent`], `Answer: Class ${w}`], got: `Class ${w}`, a: `Class ${a}`,
          why: 'A bigger range means the marks are more spread out. That is less consistent.', fix: [`The smaller range, ${small}, is more consistent`, `Answer: Class ${a}`] };
      },
      'compared-totals': (r) => {
        const [A, B] = two(r), k = r.int(3, 5), j = k + r.int(2, 4), ma = r.int(4, 9), mb = r.int(2, ma - 1), T = k * ma, U = j * mb; if (U <= T) return null;
        return { q: `${A} scored ${T} goals in ${k} matches. ${B} scored ${U} goals in ${j} matches. Who scored more goals per match on average?`, lines: [maybe(r, 'Compare the two players'), [`To compare them fairly, compare the totals`], `${U} is more than ${T}`, `Answer: ${B}`], got: B, a: A,
          why: `The players did not play the same number of matches. Find the mean for each player.`, fix: [`${A}: ${T} ÷ ${k} = ${ma}`, `${B}: ${U} ÷ ${j} = ${mb}`, `Answer: ${A}`] };
      },
      'higher-time-is-faster': (r) => {
        const [A, B] = two(r), k = r.pick([3, 4]), ma = r.int(12, 18), mb = ma + r.int(1, 4);
        const rows = r.shuffle([`${A}: ${k * ma} ÷ ${k} = ${ma} seconds`, `${B}: ${k * mb} ÷ ${k} = ${mb} seconds`]);
        return { q: `${A} ran ${k} races in a total of ${k * ma} seconds. ${B} ran ${k} races of the same length in a total of ${k * mb} seconds. Who was faster on average?`, lines: [...rows, [`The higher mean, ${mb}, is faster`], maybe(r, `${mb} is more than ${ma}`), `Answer: ${B}`], got: B, a: A,
          why: 'These are times. A lower mean time is faster.', fix: [`The lower mean, ${ma}, is faster`, `Answer: ${A}`] };
      },
      'missed-the-outlier': (r) => {
        const o = withOutlier(r); if (!o) return null;
        return { q: `${o.text} ${list(o.d)}. Work out the most suitable average.`, lines: [['There is no outlier, so use the mean'], `Total = ${sum(o.d)}`, `Mean = ${sum(o.d)} ÷ 5 = ${o.m}`], got: n(o.m), a: n(o.md),
          why: `${o.out} is an outlier: it is much bigger than the rest. It pulls the mean up, so use the median.`, fix: [`In order: ${list(sorted(o.d))}`, `Median = ${o.md}`] };
      },
      'last-minus-first': (r) => {
        const [A, B] = two(r), a = ints(r, 5, 1, 18), b = ints(r, 5, 4, 14), w = a[4] - a[0], ra = range(a), rb = range(b); if (w < 1 || w >= rb || ra <= rb) return null;
        const rows = r.shuffle([[`${A}’s range = ${a[4]} − ${a[0]} = ${w}`], `${B}’s range = ${max(b)} − ${min(b)} = ${rb}`]);
        return { q: `These are two players’ points in five games.\n${A}:  ${list(a)}\n${B}:  ${list(b)}\nWho was more consistent?`, lines: [...rows, `${w} is less than ${rb}`, `Answer: ${A}`], got: A, a: B,
          why: `This uses the first and last numbers. The range is the largest minus the smallest.`, fix: [`${A}’s range = ${max(a)} − ${min(a)} = ${ra}`, `${rb} is less than ${ra}`, `Answer: ${B}`] };
      },
    },
  });

  /* ---------- 7.04.04 Finding numbers from averages ---------- */
  play('7.04.04', {
    quick: {
      'two-numbers': (r) => {
        const m = r.int(6, 20), d = 2 * r.int(1, 5), h = d / 2; if (m - d < 1) return null;
        return { q: `Two numbers have a mean of ${m} and a range of ${d}.\nWhat are the two numbers?`, a: `${m - h} and ${m + h}`,
          x: [['mean-as-smallest', `${m} and ${m + d}`, `The range is ${d}, but the mean is ${m + h}. The mean must be halfway between the numbers.`], ['range-on-both-sides', `${m - d} and ${m + d}`, `The mean is ${m}, but these numbers are ${2 * d} apart, not ${d}.`]],
          why: `The total is 2 × ${m} = ${2 * m} and the numbers are ${d} apart: ${m - h} + ${m + h} = ${2 * m} and ${m + h} − ${m - h} = ${d}.` };
      },
      'mode-and-mean': (r) => {
        const a = r.int(2, 9), m = a + r.int(1, 4), c = 3 * m - 2 * a;
        return { q: `Three numbers have a mode of ${a} and a mean of ${m}.\nWhat are the three numbers?`, a: `${a}, ${a} and ${c}`,
          x: r.shuffle([['used-mean-as-number', `${a}, ${a} and ${m}`, `These add up to ${2 * a + m}, but the total must be 3 × ${m} = ${3 * m}.`], ['subtracted-mode-once', `${a}, ${a} and ${3 * m - a}`, `This is ${3 * m} − ${a}. The mode is there twice, so subtract both.`], ...(m - a > 1 ? [['total-for-two-numbers', `${a}, ${a} and ${2 * m - a}`, `This uses 2 × ${m} for the total. There are three numbers, so the total is 3 × ${m} = ${3 * m}.`]] : [])]).slice(0, 2),
          why: `The mode appears twice: ${a}, ${a}, ☐. The total is 3 × ${m} = ${3 * m}, so the last number is ${3 * m} − ${2 * a} = ${c}.` };
      },
      'three-conditions': (r) => {
        const a = r.int(2, 9), b = a + r.int(2, 6), c = b + r.int(2, 8), T = a + b + c, s = r.sign(), t = r.sign(); if (T % 3) return null;
        return { q: `Three whole numbers have a mean of ${T / 3}, a median of ${b} and a range of ${c - a}.\nWhat are the numbers?`, a: `${a}, ${b} and ${c}`,
          x: [['did-not-check-range', `${a + s}, ${b} and ${c - s}`, `The mean and the median are right, but the range is ${c - a - 2 * s}, not ${c - a}.`], ['did-not-check-mean', `${a + t}, ${b} and ${c + t}`, `The median and the range are right, but the total is ${T + 2 * t}. It should be 3 × ${T / 3} = ${T}.`]],
          why: `Total: 3 × ${T / 3} = ${T}. Median: ${b} is in the middle. Range: ${c} − ${a} = ${c - a}. All three are right.` };
      },
      'median-of-four': (r) => {
        const p = r.int(1, 7), q = p + r.int(2, 5), md = q + r.int(1, 4), a = 2 * md - q, w = 2 * md - p, t = w + r.int(0, 5), v = (q + t) / 2;
        const opts = [['median-as-number', n(md), `With four numbers the median is halfway between the two middle ones. ${md} is not halfway between ${q} and ${md}.`], ['paired-with-smallest', n(w), `${md} is halfway between ${p} and ${w}, but ${p} is not one of the two middle numbers.`]];
        if (isInt(v) && distinct(v, a, md, w)) opts.push(['halfway-between-its-neighbours', n(v), `${v} is halfway between ${q} and ${t}. But the median is halfway between the two **middle** numbers, ${q} and ☐.`]);
        return { q: `These four numbers are in order:\n${p},  ${q},  ☐,  ${t}\nThe median is ${md}. What is the missing number?`, a: n(a),
          x: r.shuffle(opts).slice(0, 2),
          why: `The two middle numbers are ${q} and ☐. ${md} is ${md - q} more than ${q}, so ☐ is ${md - q} more than ${md}. That is ${a}.` };
      },
      'largest-from-the-range': (r) => {
        const a = r.int(2, 9), b = a + r.int(0, 3), c = b + r.int(1, 3), d = c + r.int(1, 3), R = d - a + r.int(1, 6); if (R <= d) return null;
        return { q: `These five numbers are in order:\n${list([a, b, c, d])},  ☐\nThe range is ${R}. What is the missing number?`, a: n(a + R),
          x: r.shuffle([['range-as-largest', n(R), `The range is not the largest number. ${R} − ${a} = ${R - a}, not ${R}.`], ['added-to-the-number-before', n(d + R), `This adds the range to ${d}. Add it to the smallest number, ${a}.`], ['added-to-the-middle-number', n(c + R), `This adds the range to the middle number, ${c}. Add it to the smallest number, ${a}.`]]).slice(0, 2),
          why: `Range = largest − smallest, so largest = ${a} + ${R} = ${a + R}.` };
      },
      'must-be-in-the-set': (r) => {
        const v = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]).slice(0, 3), d = [...v, v[0]], m = sum(d) / 4, md = median(d), s = r.shuffle([`a mean of ${m}`, `a median of ${md}`, `a mode of ${v[0]}`]); if (!isInt(m) || !isInt(md) || m === md || d.includes(m) || d.includes(md)) return null;
        return { q: `A set of four numbers has ${s[0]}, ${s[1]} and ${s[2]}.\nWhich number **must** be in the set?`, a: n(v[0]),
          x: [['mean-must-be-in-set', n(m), `${m} is the mean. The mean does not have to be one of the numbers.`], ['median-must-be-in-set', n(md), `${md} is the median. With four numbers it can fall between the two middle ones.`]],
          why: `The mode is the number that appears most often, so it must be in the set. The set could be ${list(sorted(d))}.` };
      },
    },
    spot: {
      'mean-as-third-number': (r) => {
        const a = r.int(2, 9), m = a + r.int(1, 4), c = 3 * m - 2 * a;
        return { q: `Three numbers have a mode of ${a} and a mean of ${m}. Find the three numbers.`, lines: [`The mode appears twice: ${a}, ${a}, ☐`, [`The third number is the mean, ${m}`], `Answer: ${a}, ${a} and ${m}`], got: `${a}, ${a} and ${m}`, a: `${a}, ${a} and ${c}`,
          why: `The mean gives the total, not one of the numbers. ${a}, ${a} and ${m} do not have a mean of ${m}.`, fix: [`Total = 3 × ${m} = ${3 * m}`, `Third number = ${3 * m} − ${2 * a} = ${c}`, `Answer: ${a}, ${a} and ${c}`] };
      },
      'range-as-largest': (r) => {
        const a = r.int(2, 8), b = a + r.int(1, 6), c = b + r.int(1, 9), T = a + b + c, R = c - a, w = T - b - R; if (T % 3 || R < b || w > b || w < 1) return null;
        return { q: `Three whole numbers have a mean of ${T / 3}, a median of ${b} and a range of ${R}. Find them.`, lines: [`Total = 3 × ${T / 3} = ${T}`, maybe(r, `The middle number is ${b}`), [`The range is ${R}, so the largest number is ${R}`], `Smallest = ${T} − ${b} − ${R} = ${w}`, `Answer: ${w}, ${b} and ${R}`], got: `${w}, ${b} and ${R}`, a: `${a}, ${b} and ${c}`,
          why: `The range is largest − smallest. It is not the largest number.`, fix: [`Smallest + largest = ${T} − ${b} = ${T - b}`, `They are ${R} apart, so they are ${a} and ${c}`, `Answer: ${a}, ${b} and ${c}`] };
      },
      'subtracted-mode-once': (r) => {
        const a = r.int(2, 9), m = a + r.int(1, 4), c = 3 * m - 2 * a;
        return { q: `Three numbers have a mode of ${a} and a mean of ${m}. Find the three numbers.`, lines: [maybe(r, `The numbers are ${a}, ${a} and ☐`), `Total = 3 × ${m} = ${3 * m}`, [`☐ = ${3 * m} − ${a} = ${3 * m - a}`], `Answer: ${a}, ${a} and ${3 * m - a}`], got: `${a}, ${a} and ${3 * m - a}`, a: `${a}, ${a} and ${c}`,
          why: `${a} is there twice, so subtract it twice.`, fix: [`☐ = ${3 * m} − ${a} − ${a} = ${c}`, `Answer: ${a}, ${a} and ${c}`] };
      },
      'median-of-four': (r) => {
        const p = r.int(1, 7), q = p + r.int(1, 5), md = q + r.int(1, 4), a = 2 * md - q, t = a + r.int(1, 6);
        return { q: `These four numbers are in order:  ${p},  ${q},  ☐,  ${t}.  The median is ${md}. Find the missing number.`, lines: [[`The median, ${md}, must be one of the four numbers`], maybe(r, `${md} fits between ${q} and ${t}`), `So the missing number is ${md}`], got: n(md), a: n(a),
          why: 'With four numbers, the median is halfway between the two middle ones. It does not have to be in the list.', fix: [`${md} is halfway between ${q} and ☐`, `${md} − ${q} = ${md - q}, so ☐ = ${md} + ${md - q} = ${a}`] };
      },
      'range-on-both-sides': (r) => {
        const m = r.int(8, 20), d = 2 * r.int(1, 3), h = d / 2;
        return { q: `Two numbers have a mean of ${m} and a range of ${d}. Find the two numbers.`, lines: [[`One number is ${d} below ${m} and the other is ${d} above ${m}`], `${m} − ${d} = ${m - d}`, `${m} + ${d} = ${m + d}`, `Answer: ${m - d} and ${m + d}`], got: `${m - d} and ${m + d}`, a: `${m - h} and ${m + h}`,
          why: `Those numbers are ${2 * d} apart. The range is the whole gap between them, so go half of ${d} each way.`, fix: [`Half of ${d} is ${h}`, `${m} − ${h} = ${m - h} and ${m} + ${h} = ${m + h}`, `Answer: ${m - h} and ${m + h}`] };
      },
    },
  });

  /* ---------- graph helpers (as in content/y7-04.js, with larger text for the screen) ---------- */
  const FAINT = [205, 210, 218];
  /** o: { x, y, w, h (mm box of the plot area), x0, x1, y0, y1, gx, gy (grid steps), lx, ly (label steps), xl, yl (axis titles) } */
  function axes(d, o) {
    const X = (v) => o.x + ((v - o.x0) / (o.x1 - o.x0)) * o.w, Y = (v) => o.y + o.h - ((v - o.y0) / (o.y1 - o.y0)) * o.h, e = 1e-6, fs = o.fs || 8;
    for (let i = 0; o.x0 + i * o.gx <= o.x1 + e; i++) { const v = o.x0 + i * o.gx; d.line(X(v), o.y, X(v), o.y + o.h, { color: FAINT, w: 0.2 }); }
    for (let i = 0; o.y0 + i * o.gy <= o.y1 + e; i++) { const v = o.y0 + i * o.gy; d.line(o.x, Y(v), o.x + o.w, Y(v), { color: FAINT, w: 0.2 }); }
    d.line(o.x, Y(0), o.x + o.w, Y(0), { w: 0.45 }); d.line(X(0), o.y, X(0), o.y + o.h, { w: 0.45 });
    for (let i = 0; o.x0 + i * o.lx <= o.x1 + e; i++) { const v = F.round(o.x0 + i * o.lx, 6); d.line(X(v), Y(0), X(v), Y(0) + 0.9, { w: 0.35 }); d.text(n(v), X(v), Y(0) + 3, { size: fs }); }
    for (let i = 1; o.y0 + i * o.ly <= o.y1 + e; i++) { const v = F.round(o.y0 + i * o.ly, 6); d.line(X(0) - 0.9, Y(v), X(0), Y(v), { w: 0.35 }); d.text(n(v), X(0) - 1.6, Y(v), { size: fs, align: 'right' }); }
    if (o.xl) d.text(o.xl, o.x + o.w / 2, Y(0) + 7.2, { size: fs });
    if (o.yl) d.text(o.yl, 0, o.y - 4, { size: fs, align: 'left' });
    return { X, Y };
  }
  const cross = (d, x, y, s = 1.1) => { d.line(x - s, y - s, x + s, y + s, { w: 0.45 }); d.line(x - s, y + s, x + s, y - s, { w: 0.45 }); };
  const BOX = { x: 9, y: 7, w: 66, h: 42 }, MINI = { x: 6, y: 1.5, w: 34, h: 28, fs: 7.5 };
  const SC = { x0: 0, x1: 10, y0: 0, y1: 50, gx: 1, gy: 5, lx: 2, ly: 10 };
  /** scatter graph with crosses at pts; more(d, g) draws anything extra */
  const scatter = (pts, xl, yl, alt, more) => ({ w: 77, h: 58, alt, draw: (d) => { const g = axes(d, Object.assign({}, BOX, SC, { xl, yl })); for (const p of pts) cross(d, g.X(p[0]), g.Y(p[1])); if (more) more(d, g); } });
  /** small graph for a picture answer */
  const mini = (pts, alt, more, sc = SC) => ({ w: 42, h: 35, alt, draw: (d) => { const g = axes(d, Object.assign({}, MINI, sc)); for (const p of pts) cross(d, g.X(p[0]), g.Y(p[1]), 0.9); if (more) more(d, g); } });
  const pt = (p) => `(${n(p[0])}, ${n(p[1])})`;
  const corr = (pts) => {
    const k = pts.length, mx = sum(pts.map((p) => p[0])) / k, my = sum(pts.map((p) => p[1])) / k, S = (f) => sum(pts.map(f)), sxy = S((p) => (p[0] - mx) * (p[1] - my)), sxx = S((p) => (p[0] - mx) ** 2), syy = S((p) => (p[1] - my) ** 2);
    return syy ? sxy / Math.sqrt(sxx * syy) : 0;
  };
  /** k points on the 0–10 by 0–50 grid with a clear trend, or no trend at all */
  const trend = (r, type, k, noise = 5) => {
    for (let t = 0; t < 400; t++) {
      const xs = sorted(r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, k)), pts = xs.map((x) => [x, Math.max(2, Math.min(48, Math.round(type === 'none' ? r.int(5, 46) : (type === 'positive' ? 8 + 3.6 * x : 44 - 3.6 * x) + r.int(-noise, noise))))]), c = Math.abs(corr(pts));
      if (type === 'none' ? c < 0.15 && range(pts.map((p) => p[1])) > 25 && Math.abs(corr(pts.slice(0, Math.ceil(k / 2)))) < 0.6 && Math.abs(corr(pts.slice(Math.floor(k / 2)))) < 0.6 : noise > 9 ? c > 0.5 && c < 0.72 : c > 0.92) return pts;
    }
    return null;
  };
  const tag = (d, g, p, s) => d.text(s, g.X(p[0]) + 2.6, g.Y(p[1]) - 2.4, { size: 9, bold: true });

  /* ---------- 7.04.05 Plotting a scatter graph ---------- */
  const REV = ['Hours of revision', 'Test score'], REVALT = 'Scatter graph. Hours of revision go across from 0 to 10. Test scores go up from 0 to 50.';
  play('7.04.05', {
    quick: {
      'read-a-point': (r) => {
        const pts = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4).map((x) => [x, 5 * r.int(1, 9)]), A = pts[0]; if (A[1] / 5 === A[0] || A[1] === A[0] || pts.slice(1).some((p) => Math.abs(p[0] - A[0]) < 2 && Math.abs(p[1] - A[1]) < 10)) return null;
        return { q: 'What are the coordinates of point A?', diagram: scatter(pts, ...REV, REVALT + ' There are four crosses. One is labelled A.', (d, g) => tag(d, g, A, 'A')), a: pt(A),
          x: [['swapped-coordinates', pt([A[1], A[0]]), 'These are the wrong way round. Go across first, then up.'], ['counted-squares', pt([A[0], A[1] / 5]), `A is ${A[1] / 5} small ${A[1] === 5 ? 'square' : 'squares'} up, but each small square up is worth 5.`]],
          why: `Go across to ${A[0]}, then up to ${A[1]}.` };
      },
      'what-is-one-square-worth': (r) => {
        const s = r.pick([2, 4, 5]), L = r.pick([10, 20, 30, 40, 50, 60, 100, 200]); if (L % s || L / s === s || L / s === 1) return null;
        const o = { x: 13, y: 7, w: 50, h: 42, x0: 0, x1: 10, y0: 0, y1: 3 * L, gx: 1, gy: L / s, lx: 2, ly: L, xl: 'Hours', yl: 'Score' };
        return { q: 'Look at the scale going **up**. What is one small square worth?', diagram: { w: 66, h: 58, alt: `Empty graph. The numbers going up are ${L}, ${2 * L} and ${3 * L}. There are ${s} small squares between one number and the next.`, draw: (d) => axes(d, o) }, a: n(L / s),
          x: [['always-one', '1', `If each square were worth 1, the first number up would be ${s}, not ${L}.`], ['number-of-squares', n(s), `There are ${s} squares from 0 to ${L}. Divide ${L} by ${s} to find what each one is worth.`]],
          why: `There are ${s} small squares from 0 to ${L}, so each one is worth ${L} ÷ ${s} = ${L / s}.` };
      },
      'which-graph-shows-the-point': (r) => {
        const x = r.int(1, 9), y = 2 * r.int(1, 5); if (Math.abs(x - y) < 2) return null;
        const sc = { x0: 0, x1: 10, y0: 0, y1: 20, gx: 1, gy: 2, lx: 2, ly: 10 }, P = [[x, y], [y, x], [x, 2 * y]];
        return { q: `Which graph shows the point (${x}, ${y})?`, a: `A cross at ${pt(P[0])}`,
          x: [['swapped-coordinates', `A cross at ${pt(P[1])}`, `This is ${y} across and ${x} up. Go across first, then up.`], ['counted-squares', `A cross at ${pt(P[2])}`, `This is ${y} small squares up. Each small square up is worth 2, so the cross is at ${2 * y}.`]],
          pics: P.map((p) => mini([p], `Graph with one cross, ${p[0]} across and ${p[1]} up`, null, sc)),
          why: `Go across to ${x}, then up to ${y}. One small square up is worth 2.` };
      },
      'how-to-plot': (r) => {
        const x = r.int(2, 9), y = 5 * r.int(2, 9), who = r.name();
        return { q: `${who} revised for ${x} hours and scored ${y}. How do you plot this on the graph?`, diagram: scatter([], ...REV, REVALT + ' No crosses have been drawn yet.'), a: `Across to ${x}, then up to ${y}`,
          x: [['swapped-axes', `Up to ${x}, then across to ${y}`, 'Hours go across on this graph and scores go up.'], ['counted-squares', `Across to ${x}, then up ${y} small squares`, `Each small square up is worth 5, so ${y} is only ${y / 5} squares up.`]],
          why: `The hours are on the axis going across and the scores are on the axis going up, so the cross goes at ${pt([x, y])}.` };
      },
      'count-the-crosses': (r) => {
        const pts = trend(r, 'positive', 8); if (!pts) return null; const up = r.chance(0.5), i = r.int(2, 5), L = up ? 5 * Math.round(pts[i][1] / 5) : pts[i][0], k = up ? 1 : 0; if (up) pts[i][1] = L;
        const more = pts.filter((p) => p[k] > L).length, less = pts.filter((p) => p[k] < L).length; if (more + less !== 7 || more === less || more + 1 === less || (up && (L % 10 || pts.some((p) => p[1] !== L && Math.abs(p[1] - L) < 3)))) return null;
        return { q: up ? `Each cross is one pupil. How many pupils scored **more than** ${L}?` : `Each cross is one pupil. How many pupils revised for **more than** ${L} hours?`, diagram: scatter(pts, ...REV, REVALT + ' There are eight crosses.'), a: n(more),
          x: [['counted-the-one-on-the-line', n(more + 1), `One cross is exactly on ${L}. That is not more than ${L}.`], ['counted-the-wrong-side', n(less), up ? `This counts the pupils who scored less than ${L}.` : `This counts the pupils who revised for less than ${L} hours.`]],
          why: up ? `Find ${L} on the score axis and count the crosses above that line. There are ${more}.` : `Find ${L} on the hours axis and count the crosses to the right of that line. There are ${more}.` };
      },
      'which-is-a-scatter-graph': (r) => {
        const pts = trend(r, r.pick(['positive', 'negative']), 6); if (!pts) return null;
        return { q: 'Which graph is a correctly drawn scatter graph?', a: 'Crosses that are not joined',
          x: [['joined-the-crosses', 'Crosses joined up in order', 'Do not join the crosses. Each one shows a separate pair of values.'], ['drew-lines-down', 'Lines from the crosses to the axis', 'This looks like a bar-line chart. A scatter graph only needs a cross for each pair of values.']],
          pics: [mini(pts, 'Six crosses, not joined'), mini(pts, 'Six crosses, joined from left to right with straight lines', (d, g) => d.poly(pts.map((p) => [g.X(p[0]), g.Y(p[1])]), { open: true, w: 0.4 })), mini(pts, 'Six crosses, each with a straight line down to the axis', (d, g) => pts.forEach((p) => d.line(g.X(p[0]), g.Y(p[1]), g.X(p[0]), g.Y(0), { w: 0.4 })))],
          why: 'Plot each pair of values with a small cross and leave the crosses separate.' };
      },
    },
    spot: {
      'swapped-coordinates': (r) => {
        const pts = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4).map((x) => [x, 5 * r.int(2, 9)]), A = pts[0]; if (pts.slice(1).some((p) => Math.abs(p[0] - A[0]) < 2 && Math.abs(p[1] - A[1]) < 10)) return null;
        return { q: 'Write down the coordinates of point A.', diagram: scatter(pts, ...REV, REVALT + ' There are four crosses. One is labelled A.', (d, g) => tag(d, g, A, 'A')), lines: [`A is above ${A[0]} on the hours axis`, maybe(r, 'One small square up is worth 5'), `A is level with ${A[1]} on the score axis`, [`So A is ${pt([A[1], A[0]])}`]], got: pt([A[1], A[0]]), a: pt(A),
          why: 'The coordinates are the wrong way round. The number across comes first.', fix: [`Across ${A[0]}, up ${A[1]}`, `A is ${pt(A)}`] };
      },
      'one-square-is-one': (r) => {
        const pts = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4).map((x) => [x, 5 * r.int(1, 9)]), A = pts[0], L = Math.floor(A[1] / 10) * 10; if (A[1] % 10 === 0 || L === 0 || pts.slice(1).some((p) => Math.abs(p[0] - A[0]) < 2 && Math.abs(p[1] - A[1]) < 10)) return null;
        return { q: 'What score did pupil A get?', diagram: scatter(pts, ...REV, REVALT + ' There are four crosses. One is labelled A.', (d, g) => tag(d, g, A, 'A')), lines: r.chance(0.5) ? [[`One small square up is worth 1`], `A is one small square above ${L}`, `So the score is ${L + 1}`] : [`A is one small square above ${L}`, [`One small square up is worth 1`], `So the score is ${L + 1}`], got: n(L + 1), a: n(A[1]),
          why: 'There are 2 small squares for every 10 marks, so one small square is worth 5.', fix: ['One small square = 10 ÷ 2 = 5', `${L} + 5 = ${A[1]}`] };
      },
      'counted-the-one-on-the-line': (r) => {
        const pts = trend(r, 'positive', 8); if (!pts) return null; const i = r.int(2, 5), L = 10 * Math.round(pts[i][1] / 10); pts[i][1] = L;
        const more = pts.filter((p) => p[1] > L).length; if (more < 2 || pts.some((p, j) => j !== i && Math.abs(p[1] - L) < 3)) return null;
        return { q: `Each cross is one pupil. How many pupils scored more than ${L}?`, diagram: scatter(pts, ...REV, REVALT + ' There are eight crosses.'), lines: [`${more} crosses are above the ${L} line`, maybe(r, `One cross is on the ${L} line`), [`The cross on the line is more than ${L}, so count it too`], `Answer: ${more + 1}`], got: n(more + 1), a: n(more),
          why: `The cross on the line is exactly ${L}. That is not more than ${L}.`, fix: ['Count only the crosses above the line', `Answer: ${more}`] };
      },
      'read-along-the-row': (r) => {
        const x = sorted(r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4)), y = x.map((v) => 5 + 4 * v + r.int(-3, 3)), i = 0;
        const rows = [['Hours', ...x], ['Score', ...y]];
        return { q: 'The table shows the hours of revision and the scores of four pupils. What point do you plot for the first pupil?', diagram: { w: 74, h: 18, alt: `Table. Hours: ${list(x)}. Score: ${list(y)}.`, draw: (d) => { for (const v of [0, 9, 18]) d.line(0, v, 74, v); for (const v of [0, 22, 35, 48, 61, 74]) d.line(v, 0, v, 18); rows.forEach((w, a) => w.forEach((t, b) => d.text(String(t), b ? 15.5 + 13 * b : 11, 4.5 + 9 * a, { size: 9, bold: !b }))); } },
          lines: [maybe(r, 'Hours go across and scores go up'), [`The first pupil’s two values are ${x[0]} and ${x[1]}`], `So plot ${pt([x[0], x[1]])}`], got: pt([x[0], x[1]]), a: pt([x[0], y[0]]),
          why: `${x[0]} and ${x[1]} are the hours of two different pupils. Read **down** the column to find one pupil’s values.`, fix: [`First pupil: ${x[0]} ${x[0] === 1 ? 'hour' : 'hours'} and a score of ${y[0]}`, `Plot ${pt([x[0], y[0]])}`] };
      },
    },
  });

  /* ---------- 7.04.06 Describing correlation ---------- */
  const TYPES = ['positive', 'negative', 'none'], NAME = { positive: 'Positive correlation', negative: 'Negative correlation', none: 'No correlation' };
  const MEANS = { positive: 'Positive correlation means that as one value goes up, the other goes up too.', negative: 'Negative correlation means that as one value goes up, the other goes down.', none: 'No correlation means there is no pattern at all.' };
  const LOOKS = { positive: 'The points go up from left to right.', negative: 'The points go down from left to right.', none: 'The points are scattered with no pattern.' };
  /** [axis across, axis up, more of the first, second is higher, second is lower, short names] */
  const CTX = {
    positive: [['Hours of revision', 'Test score', 'The more hours of revision', 'the higher the test score', 'the lower the test score', 'hours of revision and test score'], ['Hours of sunshine', 'Ice creams sold', 'The more hours of sunshine', 'the more ice creams are sold', 'the fewer ice creams are sold', 'sunshine and ice creams sold'], ['Weeks of training', 'Press-ups', 'The more weeks of training', 'the more press-ups people do', 'the fewer press-ups people do', 'training and press-ups'], ['Length of taxi ride (miles)', 'Fare (£)', 'The longer the taxi ride', 'the higher the fare', 'the lower the fare', 'the length of a taxi ride and the fare']],
    negative: [['Age of car (years)', 'Value (£1000s)', 'The older the car', 'the higher its value', 'the lower its value', 'the age of a car and its value'], ['Hours of sunshine', 'Umbrellas sold', 'The more hours of sunshine', 'the more umbrellas are sold', 'the fewer umbrellas are sold', 'sunshine and umbrellas sold'], ['Number of workers', 'Time taken (hours)', 'The more workers there are', 'the longer the job takes', 'the less time the job takes', 'the number of workers and the time taken'], ['Rain (mm)', 'People on the beach', 'The more rain there is', 'the more people are on the beach', 'the fewer people are on the beach', 'rain and people on the beach']],
    none: [['House number', 'Test score', 'The higher the house number', 'the higher the test score', 'the lower the test score', 'house number and test score'], ['Shoe size', 'Test score', 'The bigger the shoe size', 'the higher the test score', 'the lower the test score', 'shoe size and test score'], ['Hours of sunshine', 'Library books borrowed', 'The more hours of sunshine', 'the more library books are borrowed', 'the fewer library books are borrowed', 'sunshine and library books borrowed'], ['Number of cousins', 'Test score', 'The more cousins a pupil has', 'the higher the test score', 'the lower the test score', 'number of cousins and test score']],
  };
  const say = (c) => ({ positive: `${c[2]}, ${c[3]}`, negative: `${c[2]}, ${c[4]}`, none: `There is no link between ${c[5]}` });
  const graphAlt = (c, k) => `Scatter graph with ${k} crosses. ${c[0]} goes across from 0 to 10. ${c[1]} goes up from 0 to 50.`;
  const EXPECT = [
    ['the height of a person and their shoe size', 'positive', 'Taller people usually have bigger feet.'], ['the outside temperature and the number of ice creams sold', 'positive', 'On hotter days, more ice creams are sold.'], ['the age of a young tree and its height', 'positive', 'Trees grow taller as they get older.'], ['the distance of a taxi ride and the fare', 'positive', 'Longer rides usually cost more.'], ['the weight of a letter and the cost of posting it', 'positive', 'Heavier letters usually cost more to post.'],
    ['the outside temperature and the number of coats sold', 'negative', 'On hotter days, fewer coats are sold.'], ['the age of a car and its value', 'negative', 'Older cars are usually worth less.'], ['the speed of a car and the time a journey takes', 'negative', 'Going faster makes the journey shorter.'], ['the outside temperature and the cost of heating a house', 'negative', 'In warmer weather, less heating is needed.'], ['the number of people sharing a pizza and the size of each slice', 'negative', 'With more people, each slice is smaller.'],
    ['a pupil’s house number and their test score', 'none', 'Your house number does not affect your test score.'], ['an adult’s shoe size and their maths mark', 'none', 'The size of your feet does not affect your maths.'], ['the day of the month you were born and your height', 'none', 'The day you were born does not affect your height.'], ['the number of windows in a house and the height of its owner', 'none', 'The windows have nothing to do with how tall the owner is.'], ['the number of letters in a person’s name and their age', 'none', 'The length of a name has nothing to do with age.'],
  ];
  /** [link, type, right statement, claim that one causes the other, opposite statement, why] */
  const CAUSE = [
    ['the number of ice creams sold and the number of people swimming', 'positive', 'When more ice creams are sold, more people swim', 'Eating ice cream makes people swim', 'When more ice creams are sold, fewer people swim', 'Hot weather could make both go up.'],
    ['pupils’ shoe sizes and their reading scores in a primary school', 'positive', 'Pupils with bigger feet tend to read better', 'Bigger feet make you a better reader', 'Pupils with bigger feet tend to read less well', 'Older pupils have bigger feet and have had more practice at reading.'],
    ['the number of umbrellas sold and the number of car accidents each week', 'positive', 'When more umbrellas are sold, there are more accidents', 'Umbrellas cause the accidents', 'When more umbrellas are sold, there are fewer accidents', 'Wet weather could make both go up.'],
    ['the time pupils spend on their phones and their test scores', 'negative', 'Pupils who use their phones more tend to get lower scores', 'Using a phone makes your test score go down', 'Pupils who use their phones more tend to get higher scores', 'Something else, such as less sleep, could affect the scores.'],
    ['the number of fire engines at a fire and the amount of damage', 'positive', 'Fires with more fire engines tend to have more damage', 'Fire engines cause the damage', 'Fires with more fire engines tend to have less damage', 'Bigger fires need more engines and do more damage.'],
    ['the number of sunglasses sold and the number of coats sold each week', 'negative', 'When more sunglasses are sold, fewer coats are sold', 'Buying sunglasses stops people buying coats', 'When more sunglasses are sold, more coats are sold', 'Warm, sunny weather changes both.'],
    ['the number of parks and the number of schools in different towns', 'positive', 'Towns with more parks tend to have more schools', 'Making a park makes a town build a school', 'Towns with more parks tend to have fewer schools', 'Bigger towns need more of both.'],
    ['the number of gloves sold and the number of colds caught each month', 'positive', 'When more gloves are sold, more people catch colds', 'Wearing gloves gives you a cold', 'When more gloves are sold, fewer people catch colds', 'Winter could make both go up.'],
  ];
  play('7.04.06', {
    quick: {
      'name-the-correlation': (r) => {
        const type = r.pick(TYPES), c = r.pick(CTX[type]), pts = trend(r, type, 9); if (!pts) return null;
        return { q: 'What type of correlation does this graph show?', diagram: scatter(pts, c[0], c[1], graphAlt(c, 9)), a: NAME[type],
          x: TYPES.filter((t) => t !== type).map((t) => [`chose-${t}`, NAME[t], `${MEANS[t]} Look at the points again.`]),
          why: `${LOOKS[type]} That is ${NAME[type][0].toLowerCase()}${NAME[type].slice(1)}.` };
      },
      'which-graph': (r) => {
        const type = r.pick(TYPES), o = r.shuffle(TYPES.filter((t) => t !== type)), all = [type, ...o], P = all.map((t) => trend(r, t, 9)); if (P.some((p) => !p)) return null;
        const pic = { positive: 'Points going up from left to right', negative: 'Points going down from left to right', none: 'Points with no pattern' };
        return { q: `Which graph shows **${type === 'none' ? 'no' : type} correlation**?`, a: pic[type],
          x: o.map((t) => [`chose-${t}`, pic[t], `This is ${NAME[t].toLowerCase()}. ${LOOKS[t]}`]), pics: P.map((p, i) => mini(p, pic[all[i]])),
          why: `${MEANS[type]} ${LOOKS[type]}` };
      },
      'what-would-you-expect': (r) => {
        const [what, type, why] = r.pick(EXPECT);
        return { q: `What type of correlation would you expect between ${what}?`, a: NAME[type],
          x: TYPES.filter((t) => t !== type).map((t) => [`expected-${t}`, NAME[t], MEANS[t]]),
          why: `${why} ${MEANS[type]}` };
      },
      'what-the-graph-shows': (r) => {
        const type = r.pick(TYPES), c = r.pick(CTX[type]), pts = trend(r, type, 9), s = say(c); if (!pts) return null;
        return { q: 'What does the graph show?', diagram: scatter(pts, c[0], c[1], graphAlt(c, 9)), a: s[type],
          x: TYPES.filter((t) => t !== type).map((t) => [`read-as-${t}`, s[t], { positive: 'For this, the points would go up from left to right.', negative: 'For this, the points would go down from left to right.', none: 'For this, the points would be scattered with no pattern.' }[t]]),
          why: `${LOOKS[type]} That is ${NAME[type].toLowerCase()}.` };
      },
      'strong-or-weak': (r) => {
        const type = r.pick(['positive', 'negative']), other = type === 'positive' ? 'negative' : 'positive', strong = r.chance(0.5), pts = trend(r, type, 9, strong ? 2 : 15); if (!pts) return null;
        const s = strong ? 'Strong' : 'Weak', t = strong ? 'Weak' : 'Strong';
        return { q: 'Which words describe the correlation?', diagram: scatter(pts, 'x', 'y', 'Scatter graph with nine crosses. x goes across from 0 to 10. y goes up from 0 to 50.'), a: `${s} ${type}`,
          x: [['mixed-up-strength', `${t} ${type}`, strong ? 'The points lie close to a straight line, so the correlation is strong.' : 'The points are spread out, so the correlation is weak.'], ['mixed-up-direction', `${s} ${other}`, `${LOOKS[type]} That is ${type}, not ${other}.`]],
          why: `${LOOKS[type]} ${strong ? 'They lie close to a straight line, so it is strong.' : 'They are spread out but still show a trend, so it is weak.'}` };
      },
      'does-it-cause': (r) => {
        const [link, type, a, c, o, why] = r.pick(CAUSE), swap = r.chance(0.5);
        return { q: swap ? `There is ${type} correlation between ${link}.\nWhich sentence is right?` : `A scatter graph shows ${type} correlation between ${link}.\nWhat does this tell you?`, a,
          x: [['correlation-is-cause', c, `Correlation does not prove that one thing causes the other. ${why}`], ['wrong-direction', o, `This would be ${type === 'positive' ? 'negative' : 'positive'} correlation.`]],
          why: MEANS[type] };
      },
    },
    spot: {
      'mixed-up-names': (r) => {
        const type = r.pick(['positive', 'negative']), other = type === 'positive' ? 'negative' : 'positive', c = r.pick(CTX[type]), pts = trend(r, type, 9); if (!pts) return null;
        const dir = type === 'positive' ? 'up' : 'down';
        return { q: 'What type of correlation does the graph show?', diagram: scatter(pts, c[0], c[1], graphAlt(c, 9)), lines: [maybe(r, 'Look at the points from left to right'), `The points go ${dir} from left to right`, [`Points going ${dir} means ${other}`], `Answer: ${NAME[other]}`], got: NAME[other], a: NAME[type],
          why: `The names are mixed up. ${MEANS[type]}`, fix: [`Points going ${dir} from left to right means ${type}`, `Answer: ${NAME[type]}`] };
      },
      'wrong-meaning': (r) => {
        const type = r.pick(['positive', 'negative']), other = type === 'positive' ? 'negative' : 'positive', c = r.pick(CTX[type]), pts = trend(r, type, 9), s = say(c); if (!pts) return null;
        return { q: 'Describe the correlation and say what it shows.', diagram: scatter(pts, c[0], c[1], graphAlt(c, 9)), lines: [`The points go ${type === 'positive' ? 'up' : 'down'} from left to right`, maybe(r, `This is ${type} correlation`), [`${s[other]}`]], got: s[other], a: s[type],
          why: `${MEANS[type]} The sentence says the opposite.`, fix: [`${NAME[type]}`, s[type]] };
      },
      'says-it-causes': (r) => {
        const [link, type, a, c] = r.pick(CAUSE);
        return { q: `A scatter graph shows ${type} correlation between ${link}. What does this tell you?`, lines: r.chance(0.5) ? [['Correlation means that one thing makes the other happen'], `So this is true: ${c}`] : [`The correlation is ${type}`, ['So one thing must cause the other'], c], got: c, a,
          why: 'Correlation does not prove that one thing causes the other. Something else could change both.', fix: ['Say only what happens together', a] };
      },
      'forced-a-trend': (r) => {
        const c = r.pick(CTX.none), pts = trend(r, 'none', 9); if (!pts) return null; const lo = pts.find((p, i) => pts.slice(i + 1).some((q) => q[1] > p[1] + 8)), t = r.pick(['up', 'down']), w = t === 'up' ? 'positive' : 'negative'; if (!lo) return null;
        return { q: 'What type of correlation does the graph show?', diagram: scatter(pts, c[0], c[1], graphAlt(c, 9)), lines: [maybe(r, 'Look at the points from left to right'), [`There is a pattern: the points go ${t}`], `Points going ${t} means ${w}`, `Answer: ${NAME[w]}`], got: NAME[w], a: NAME.none,
          why: `The points do not follow a trend. Some go up and some go down.`, fix: ['The points are scattered with no pattern', `Answer: ${NAME.none}`] };
      },
      'read-from-right-to-left': (r) => {
        const type = r.pick(['positive', 'negative']), other = type === 'positive' ? 'negative' : 'positive', c = r.pick(CTX[type]), pts = trend(r, type, 9); if (!pts) return null;
        const dir = type === 'positive' ? 'down' : 'up', right = dir === 'up' ? 'down' : 'up';
        return { q: 'What type of correlation does the graph show?', diagram: scatter(pts, c[0], c[1], graphAlt(c, 9)), lines: [[`From left to right, the points go ${dir}`], `That means ${other} correlation`, maybe(r, `Points going ${dir} means ${other}`), `Answer: ${NAME[other]}`], got: NAME[other], a: NAME[type],
          why: `The points go ${right} from left to right. Always read the graph from left to right.`, fix: [`From left to right, the points go ${right}`, `Answer: ${NAME[type]}`] };
      },
    },
  });

  /* ---------- 7.04.07 Drawing a line of best fit ---------- */
  /** draw y = m x + c across the graph, kept inside 0 to 10 and 0 to 50 */
  const rule = (d, g, m, c) => {
    let x0 = 0, x1 = 10; if (m) { const a = -c / m, b = (50 - c) / m; x0 = Math.max(0, Math.min(a, b)); x1 = Math.min(10, Math.max(a, b)); }
    d.line(g.X(x0), g.Y(m * x0 + c), g.X(x1), g.Y(m * x1 + c), { w: 0.55 });
  };
  /** line of best fit through the mean point: [gradient, height at 0] */
  const fit = (pts) => { const k = pts.length, mx = sum(pts.map((p) => p[0])) / k, my = sum(pts.map((p) => p[1])) / k, m = sum(pts.map((p) => (p[0] - mx) * (p[1] - my))) / sum(pts.map((p) => (p[0] - mx) ** 2)); return [m, my - m * mx]; };
  const sides = (pts, m, c) => { const e = pts.map((p) => p[1] - m * p[0] - c); return [e.filter((v) => v > 0.3).length, e.filter((v) => v < -0.3).length]; };
  const PRAC = ['Hours of practice', 'Score'], PRACALT = (k) => `Scatter graph with ${k} crosses. Hours of practice go across from 0 to 10. Scores go up from 0 to 50.`;
  const XYALT = (k) => `Scatter graph with ${k} crosses. x goes across from 0 to 10. y goes up from 0 to 50.`;
  /** five points with a trend and a whole-number mean point */
  const five = (r, k = 5) => {
    const xs = sorted(r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, k)), pts = xs.map((x) => [x, Math.round(10 + 3.5 * x + r.int(-4, 4))]), mx = sum(xs) / k; if (!isInt(mx)) return null;
    while (sum(pts.map((p) => p[1])) % k) r.pick(pts)[1]++; const my = sum(pts.map((p) => p[1])) / k;
    return max(pts.map((p) => p[1])) < 49 ? { pts, k, mx, my, xs, ys: pts.map((p) => p[1]) } : null;
  };
  play('7.04.07', {
    quick: {
      'which-line-is-best': (r) => {
        const type = r.pick(['positive', 'negative']), pts = trend(r, type, 8, 3); if (!pts) return null;
        const s = type === 'positive' ? 1 : -1, first = r.chance(0.5), e = first ? pts[0] : pts[7]; e[1] += (first ? s : -s) * r.int(12, 14); if (e[1] < 3 || e[1] > 47) return null; // one end is off the trend
        const [m, c] = fit(pts), J = (pts[7][1] - pts[0][1]) / (pts[7][0] - pts[0][0]), K = pts[0][1] - J * pts[0][0], [u, v] = sides(pts, m, c), [p, q] = sides(pts.slice(1, 7), J, K); if (Math.abs(u - v) > 2 || Math.min(p, q) > 0 || Math.abs(m / J) < 1.3 || J * m < 0) return null;
        const top = max(pts.map((t) => t[1] - m * t[0])), low = type === 'positive' && c > 7 ? ['through-zero', 'A line that starts at (0, 0)', 'A line of best fit does not have to go through (0, 0). It must follow the crosses.', pts[7][1] / pts[7][0], 0] : ['above-the-crosses', 'A line along the top of the crosses', 'The other crosses are all below this line. There should be about as many above it as below it.', m, top];
        return { q: 'Which is the best line of best fit?', a: 'A line through the middle of the crosses',
          x: [['joined-first-and-last', 'A line joining the first and last crosses', 'This uses only two of the crosses. All the others are on one side of the line.'], low.slice(0, 3)],
          pics: [mini(pts, 'Eight crosses and a line through the middle of them', (d, g) => rule(d, g, m, c)), mini(pts, 'Eight crosses and a line from the first cross to the last cross', (d, g) => d.line(g.X(pts[0][0]), g.Y(pts[0][1]), g.X(pts[7][0]), g.Y(pts[7][1]), { w: 0.55 })), mini(pts, `Eight crosses. ${low[1]}`, (d, g) => rule(d, g, low[3], low[4]))],
          why: 'The best line follows the trend, with about as many crosses above it as below it.' };
      },
      'find-the-mean-point': (r) => {
        const t = five(r, r.pick([4, 5])); if (!t) return null; const { pts, k, mx, my, xs, ys } = t, h = [(xs[0] + xs[k - 1]) / 2, (ys[0] + ys[k - 1]) / 2]; if (Math.abs(h[1] - my) < 1 && Math.abs(h[0] - mx) < 1 || !h.every(isInt)) return null;
        return { q: `Find the mean point of\n${pts.map(pt).join(', ')}`, a: pt([mx, my]),
          x: [['swapped-coordinates', pt([my, mx]), 'These are the wrong way round. The mean of the x values comes first.'], ['halfway-between-the-ends', pt(h), `This is halfway between the first and last points. The mean uses all ${WORD[k]} points.`]],
          why: `Mean of x: ${sum(xs)} ÷ ${k} = ${mx}. Mean of y: ${sum(ys)} ÷ ${k} = ${my}.` };
      },
      'where-must-the-line-go': (r) => {
        const t = five(r); if (!t) return null; const { pts, mx, my } = t;
        return { q: 'You want to draw an accurate line of best fit. Which point should it go through?', diagram: scatter(pts, ...PRAC, PRACALT(5)), a: `${pt([mx, my])}, the mean point`,
          x: [['through-zero', '(0, 0), the corner', 'A line of best fit does not have to go through (0, 0).'], r.chance(0.5) ? ['through-the-first-cross', `${pt(pts[0])}, the first cross`, 'The line does not have to go through the first cross. It should follow the trend of all the crosses.'] : ['through-the-last-cross', `${pt(pts[4])}, the last cross`, 'The line does not have to go through the last cross. It should follow the trend of all the crosses.']],
          why: `Mean of the hours: ${sum(t.xs)} ÷ 5 = ${mx}. Mean of the scores: ${sum(t.ys)} ÷ 5 = ${my}. Draw the line through ${pt([mx, my])} and along the trend.` };
      },
      'should-you-draw-one': (r) => {
        const none = r.chance(0.5), type = none ? 'none' : r.pick(['positive', 'negative']), pts = trend(r, type, 8); if (!pts) return null;
        return { q: 'Should you draw a line of best fit on this graph?', diagram: scatter(pts, 'x', 'y', 'Scatter graph with eight crosses. x goes across from 0 to 10. y goes up from 0 to 50.'), a: none ? 'No, there is no correlation' : 'Yes, one straight line along the trend',
          x: none ? [['flat-line-for-no-correlation', 'Yes, a flat line across the middle', 'There is no trend here for a line to show.'], ['joined-first-and-last', 'Yes, from the first cross to the last', 'There is no trend, and a line of best fit never just joins two crosses.']]
            : [['joined-the-crosses', 'Yes, a line joining all the crosses in order', 'Do not join the crosses. A line of best fit is one straight line.'], ['must-be-exactly-on-the-line', 'No, the crosses are not exactly in a line', 'The crosses do not have to be exactly on the line. They only need to follow a trend.']],
          why: none ? 'The crosses are scattered with no pattern. Only draw a line of best fit when there is correlation.' : `There is ${type} correlation, so draw one ruled line that follows the trend.` };
      },
      'move-the-line': (r) => {
        const pts = trend(r, r.pick(['positive', 'negative']), 8, 4); if (!pts) return null; const up = r.chance(0.5), [m, c] = fit(pts), s = up ? 9 : -9, [u, v] = sides(pts, m, c + s); if (Math.min(u, v) > 0) return null;
        const w = up ? 'below' : 'above';
        return { q: 'How can this line of best fit be improved?', diagram: scatter(pts, 'x', 'y', XYALT(8) + ' A straight line is drawn.', (d, g) => rule(d, g, m, c + s)), a: up ? 'Move it down' : 'Move it up',
          x: [['moved-the-wrong-way', up ? 'Move it up' : 'Move it down', `All the crosses are ${w} the line, so this would take it further away.`], ['slope-is-enough', 'Leave it where it is', `The slope is right, but all the crosses are ${w} the line.`]],
          why: `There should be about as many crosses above the line as below it. Here they are all ${w} it.` };
      },
      'change-the-slope': (r) => {
        const type = r.pick(['positive', 'negative']), pts = trend(r, type, 9, 4); if (!pts) return null; const flat = r.chance(0.5), [m, c] = fit(pts), mx = 5, my = m * 5 + c, M = flat ? m * 0.3 : m * 2.2;
        return { q: 'This line goes through the mean point. How can it be improved?', diagram: scatter(pts, 'x', 'y', XYALT(9) + ' A straight line is drawn through the middle.', (d, g) => rule(d, g, M, my - M * mx)), a: flat ? 'Make it steeper' : 'Make it less steep',
          x: [['turned-the-wrong-way', flat ? 'Make it less steep' : 'Make it steeper', `The line is already too ${flat ? 'flat' : 'steep'}.`], ['mean-point-is-enough', 'Leave it as it is', 'Going through the mean point is not enough. The line must follow the trend too.']],
          why: `The crosses ${type === 'positive' ? 'go up' : 'go down'} ${flat ? 'more' : 'less'} steeply than the line. Turn the line about the mean point until it follows them.` };
      },
    },
    spot: {
      'used-the-middle-values': (r) => {
        const t = five(r); if (!t) return null; const { pts, mx, my, xs, ys } = t, mid = xs[2]; if (mid === mx) return null;
        const lines = r.shuffle([[`The middle x value is ${mid}, so mean x = ${mid}`], `Mean y = ${sum(ys)} ÷ 5 = ${my}`]);
        return { q: `Find the mean point of ${pts.map(pt).join(', ')}.`, lines: [...lines, `Mean point = ${pt([mid, my])}`], got: pt([mid, my]), a: pt([mx, my]),
          why: 'The middle value is the median. For the mean, add the x values and divide by 5.', fix: [`Mean x = ${sum(xs)} ÷ 5 = ${mx}`, `Mean point = ${pt([mx, my])}`] };
      },
      'swapped-mean-point': (r) => {
        const t = five(r, r.pick([4, 5])); if (!t) return null; const { pts, k, mx, my, xs, ys } = t;
        return { q: `Find the mean point of ${pts.map(pt).join(', ')}.`, lines: [`Mean x = ${sum(xs)} ÷ ${k} = ${mx}`, `Mean y = ${sum(ys)} ÷ ${k} = ${my}`, [`The mean point is ${pt([my, mx])}`]], got: pt([my, mx]), a: pt([mx, my]),
          why: 'The coordinates are the wrong way round. The mean of x comes first.', fix: [`The mean point is ${pt([mx, my])}`] };
      },
      'joined-first-and-last': (r) => {
        const t = five(r); if (!t) return null; const { pts, mx, my } = t, A = pts[0], B = pts[4]; if (Math.abs(A[1] + ((B[1] - A[1]) * (mx - A[0])) / (B[0] - A[0]) - my) < 1.5) return null;
        return { q: `The mean point of these crosses is ${pt([mx, my])}. How do you draw the line of best fit?`, diagram: scatter(pts, ...PRAC, PRACALT(5)), lines: [[`A line of best fit joins the first and last crosses`], maybe(r, `They are at ${pt(A)} and ${pt(B)}`), `Rule a line from ${pt(A)} to ${pt(B)}`], got: `from ${pt(A)} to ${pt(B)}`, a: `through ${pt([mx, my])}`,
          why: 'This uses only two of the crosses. The line should follow all of them and go through the mean point.', fix: ['Use all the crosses to find the trend', `Rule a line through ${pt([mx, my])} along the trend`] };
      },
      'must-start-at-zero': (r) => {
        const t = five(r); if (!t) return null; const { pts, mx, my } = t, [m, c] = fit(pts); if (c < 7) return null;
        return { q: `The mean point of these crosses is ${pt([mx, my])}. How do you draw the line of best fit?`, diagram: scatter(pts, ...PRAC, PRACALT(5)), lines: [`The line goes through the mean point, ${pt([mx, my])}`, maybe(r, 'There is positive correlation'), ['The line must also start at (0, 0)'], `Rule a line from (0, 0) through ${pt([mx, my])}`], got: `from (0, 0) through ${pt([mx, my])}`, a: `along the trend through ${pt([mx, my])}`,
          why: 'A line of best fit does not have to go through (0, 0). It must follow the crosses.', fix: ['Look at the trend of the crosses', `Rule a line along the trend through ${pt([mx, my])}`] };
      },
    },
  });

  /* ---------- 7.04.08 Making predictions from a line of best fit ---------- */
  const LBF = [{ m: 2.5, c: 10 }, { m: 2.5, c: 15 }, { m: 2.5, c: 20 }, { m: 5, c: 0 }, { m: -2.5, c: 40 }, { m: -2.5, c: 45 }, { m: -5, c: 50 }];
  /** a line of best fit with crosses balanced on each side (as in content/y7-04.js) */
  function lbf(r) {
    const L = r.pick(LBF), f = (x) => L.c + L.m * x, up = L.m > 0;
    const bal = (s) => { const e = s.map((p) => p[1] - f(p[0])), a = e.filter((v) => v > 0).length, b = e.filter((v) => v < 0).length; return Math.abs(a - b) <= 1 && Math.abs(sum(e)) <= 3; };
    let pts = null;
    for (let t = 0; t < 300 && !pts; t++) { const s = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 8).map((x) => [x, Math.max(1, Math.min(49, Math.round(f(x) + r.int(-4, 4))))]); if (bal(s) && bal(s.filter((p) => p[0] <= 5)) && bal(s.filter((p) => p[0] >= 5))) pts = s; }
    if (!pts) return null;
    const ctx = up ? { ax: ['Hours of revision', 'Test score'], y: (v) => `${n(v)} marks`, x: (v) => `${v} hours`, X: 'hours', Y: 'score', ask: (x) => `the score of a pupil who revised for ${x} hours` }
      : { ax: ['Age of car (years)', 'Value (£1000s)'], y: (v) => '£' + n(v * 1000, { sep: v >= 10 }), x: (v) => `${v} years`, X: 'age', Y: 'value', ask: (x) => `the value of ${x === 8 ? 'an' : 'a'} ${x}-year-old car` };
    const sx = pts.map((p) => p[0]), diagram = scatter(pts, ctx.ax[0], ctx.ax[1], `Scatter graph with eight crosses and a line of best fit. ${ctx.ax[0]} goes across from 0 to 10. ${ctx.ax[1]} goes up from 0 to 50.`, (d, g) => rule(d, g, L.m, L.c));
    return { L, f, up, pts, ctx, diagram, lo: min(sx), hi: max(sx), at: (x) => (pts.find((p) => p[0] === x) || [])[1] };
  }
  play('7.04.08', {
    quick: {
      'read-from-the-line': (r) => {
        const t = lbf(r); if (!t) return null; const { f, ctx, diagram, at } = t, x = r.int(2, 8), v = f(x), w = at(x); if (v % 10 !== 5 || w == null || Math.abs(w - v) < 3 || w === v - 4) return null;
        return { q: `Use the line of best fit to estimate ${ctx.ask(x)}.`, diagram, a: `About ${ctx.y(v)}`,
          x: [['used-the-cross', `About ${ctx.y(w)}`, `This is the cross above ${x}. Use the line of best fit, not one of the crosses.`], ['square-worth-one', `About ${ctx.y(v - 4)}`, `The line is one small square above ${v - 5}, but one small square is worth 5, not 1.`]],
          why: `Go up from ${x} to the line, then across to the other axis: ${v}${ctx.Y === 'value' ? `, which means ${ctx.y(v)}` : ''}.` };
      },
      'how-to-use-the-line': (r) => {
        const t = lbf(r); if (!t) return null; const { f, ctx, diagram, up } = t, x = r.pick([2, 4, 6, 8]), v = f(x);
        if (r.chance(0.5)) return { q: `How do you estimate ${ctx.ask(x)}?`, diagram, a: `Go up from ${x} to the line, then across`,
          x: [['used-the-cross', `Go up from ${x} to the nearest cross, then across`, 'One cross is only one result. The line shows the trend of all of them.'], ['started-on-the-wrong-axis', `Go across from ${x} to the line, then down`, `${x} is ${up ? 'a number of hours' : 'an age'}, so start on the axis that goes across.`]],
          why: `Start at ${x} on the ${ctx.X} axis, go up to the line, then across to read the ${ctx.Y}.` };
        return { q: up ? `How do you estimate the hours of revision for a score of ${v}?` : `How do you estimate the age of a car worth ${ctx.y(v)}?`, diagram, a: `Go across from ${v} to the line, then down`,
          x: [['used-the-cross', `Go across from ${v} to the nearest cross, then down`, 'One cross is only one result. The line shows the trend of all of them.'], ['started-on-the-wrong-axis', `Go up from ${v} to the line, then across`, `${v} is ${up ? 'a score' : 'a value in thousands of pounds'}, so start on the axis that goes up.`]],
          why: `Start at ${v} on the ${ctx.Y} axis, go across to the line, then down to read the ${ctx.X}.` };
      },
      'why-is-it-unreliable': (r) => {
        const t = lbf(r), far = r.pick([20, 25, 30]); if (!t || t.L.c === 0 || t.L.c === 50) return null; const { ctx, diagram, lo, hi, up } = t;
        return { q: `Why is it unreliable to use this line for ${up ? `${far} hours of revision` : `a car that is ${far} years old`}?`, diagram, a: `${far} ${up ? 'hours' : 'years'} is far outside the data`,
          x: [['line-must-pass-through-crosses', 'The crosses are not all on the line', 'That is normal. A line of best fit only follows the trend.'], ['line-must-start-at-zero', 'The line does not start at (0, 0)', 'A line of best fit does not have to go through (0, 0).']],
          why: `The data goes from ${lo} to ${hi} ${up ? 'hours' : 'years'}. The trend may not carry on as far as ${far}.` };
      },
      'does-it-follow-the-trend': (r) => {
        const t = lbf(r); if (!t) return null; const { f, up, ctx, diagram, at, L } = t, x = r.int(2, 8), v = f(x); if (!isInt(v)) return null;
        const who = (y) => (up ? `Another pupil revised for ${x} hours and scored ${y}.` : `Another car is ${x} years old and is worth ${ctx.y(y)}.`);
        if (r.chance(0.5)) {
          const y = v + 20 <= 48 ? v + 20 : v - 20; if (y < 3) return null;
          return { q: `${who(y)}\nDoes this follow the trend?`, diagram, a: `No, the line gives about ${ctx.y(v)}`,
            x: [['must-be-one-of-the-crosses', 'No, there is no cross at that point', `A new result does not have to match one of the crosses. The real reason is that it is a long way from the line.`], r.chance(0.5) ? ['anything-on-the-graph-fits', `Yes, ${ctx.y(y)} is on the scale`, `It fits on the scale, but it is a long way from the line.`] : ['only-checked-one-axis', `Yes, ${ctx.x(x)} is inside the data`, `${x} is inside the data, but the ${ctx.Y} is a long way from the line.`]],
            why: `At ${ctx.x(x)} the line gives about ${ctx.y(v)}. ${ctx.y(y)[0].toUpperCase() + ctx.y(y).slice(1)} is a long way from that, so it is an outlier.` };
        }
        const y = v + r.pick([-3, -2, 2, 3]); if (y === at(x) || y > 49 || y < 1) return null;
        return { q: `${who(y)}\nDoes this follow the trend?`, diagram, a: `Yes, it is close to the line`,
          x: [['must-be-exactly-on-the-line', 'No, it is not exactly on the line', `The line gives about ${ctx.y(v)}. Points only need to be close to the line.`], ['must-be-one-of-the-crosses', 'No, there is no cross at that point', 'A new result can follow the trend without matching one of the crosses.']],
          why: `At ${ctx.x(x)} the line gives about ${ctx.y(v)}, and ${ctx.y(y)} is close to that.` };
      },
      'change-for-each-extra-one': (r) => {
        const t = lbf(r); if (!t || t.L.c === 0) return null; const { L, f, up, ctx, diagram } = t, m = Math.abs(L.m), w = f(2) / 2; if (w === 2 * m) return null;
        const per = up ? 'hour' : 'year';
        return { q: up ? 'Use the line. About how many marks does the score go up for each extra hour?' : 'Use the line. About how much value does a car lose each year?', diagram, a: `About ${ctx.y(m)}`,
          x: r.shuffle([['change-for-two', `About ${ctx.y(2 * m)}`, `This is the change for 2 ${per}s. The numbers on the ${ctx.X} axis go up in 2s.`], ['read-one-value-and-divided', `About ${ctx.y(w)}`, `This divides the ${ctx.Y} at 2 ${per}s by 2. You need the **change** between two points on the line.`], ['counted-squares', `About ${ctx.y(m / 5)}`, `This counts small squares going up. One small square up is worth 5${up ? '' : ' thousand pounds'}, not 1.`]]).slice(0, 2),
          why: `At 2 ${per}s the line is at ${f(2)}. At 6 ${per}s it is at ${f(6)}. That is a change of ${Math.abs(f(6) - f(2))} in 4 ${per}s: ${Math.abs(f(6) - f(2))} ÷ 4 = ${m}${up ? '' : ` thousand pounds`}.` };
      },
    },
    spot: {
      'used-the-cross': (r) => {
        const t = lbf(r); if (!t) return null; const { f, ctx, diagram, at } = t, x = r.int(2, 8), v = f(x), w = at(x); if (!isInt(v) || w == null || Math.abs(w - v) < 3) return null;
        return { q: `Use the line of best fit to estimate ${ctx.ask(x)}.`, diagram, lines: [maybe(r, `Start at ${x} on the ${ctx.X} axis`), [`The cross at ${x} gives the best estimate`], `The cross is level with ${w}`, `Estimate: ${ctx.y(w)}`], got: ctx.y(w), a: ctx.y(v),
          why: 'One cross is only one result. Go up to the line of best fit, because it shows the trend.', fix: [`Go up from ${x} to the line, which is level with ${v}`, `Estimate: ${ctx.y(v)}`] };
      },
      'square-worth-one': (r) => {
        const t = lbf(r); if (!t) return null; const { f, ctx, diagram } = t, x = r.int(2, 8), v = f(x); if (v % 10 !== 5 || v < 15) return null;
        return { q: `Use the line of best fit to estimate ${ctx.ask(x)}.`, diagram, lines: [maybe(r, `Go up from ${x} to the line, then across`), `The line is one small square above ${v - 5}`, [`One small square is worth 1, so read ${v - 4}`], `Estimate: ${ctx.y(v - 4)}`], got: ctx.y(v - 4), a: ctx.y(v),
          why: 'There are 2 small squares for every 10, so one small square is worth 5.', fix: [`${v - 5} + 5 = ${v}`, `Estimate: ${ctx.y(v)}`] };
      },
      'far-outside-the-data': (r) => {
        const t = lbf(r), far = r.pick([20, 25, 30]); if (!t || t.L.c === 0) return null; const { diagram, lo, hi, up } = t, u = up ? 'hours' : 'years';
        return { q: `Is the line of best fit reliable for ${up ? `${far} hours of revision` : `a car that is ${far} years old`}?`, diagram, lines: [`The data goes from ${lo} to ${hi} ${u}`, maybe(r, `${far} ${u} is more than ${hi} ${u}`), [`The trend must carry on in the same way up to ${far} ${u}`], 'Answer: Yes, it is reliable'], got: 'Yes', a: 'No',
          why: `${far} ${u} is far outside the data. The trend may not carry on that far.`, fix: [`${far} ${u} is far outside ${lo} to ${hi} ${u}`, 'Answer: No, it is not reliable'] };
      },
      'must-be-exactly-on-the-line': (r) => {
        const t = lbf(r); if (!t) return null; const { f, up, ctx, diagram, at } = t, x = r.int(2, 8), v = f(x), y = v + r.pick([-3, -2, 2, 3]); if (!isInt(v) || y > 49 || y < 1 || y === at(x)) return null;
        return { q: `${up ? `Another pupil revised for ${x} hours and scored ${y}.` : `Another car is ${x} years old and is worth ${ctx.y(y)}.`} Does this follow the trend?`, diagram, lines: r.chance(0.6) ? [['To follow the trend, a point must be exactly on the line'], `At ${ctx.x(x)} the line gives ${ctx.y(v)}, not ${ctx.y(y)}`, 'Answer: No'] : [`At ${ctx.x(x)} the line gives ${ctx.y(v)}`, [`${ctx.y(y)} is a long way from the line`], 'Answer: No'], got: 'No', a: 'Yes',
          why: `Points only need to be close to the line. ${y} is close to ${v}.`, fix: [`At ${ctx.x(x)} the line gives about ${ctx.y(v)}`, `${ctx.y(y)} is close to that`, 'Answer: Yes'] };
      },
    },
  });

  /* ---------- 7.04.09 Drawing a conversion graph ---------- */
  /** pa units of A = pb units of B; the graph goes up to s lots of each */
  const money = (sign, name, city, pa, pb, lx, ly, yl) => ({ A: (v) => '£' + n(v), B: (v) => sign + n(v), eq: '=', An: 'pounds', Bn: name, city, xl: 'Pounds (£)', yl, pa, pb, s: 10, gx: pa, gy: pb, lx, ly, money: true });
  const CONV = [
    { A: (v) => n(v) + ' miles', B: (v) => n(v) + ' km', eq: '≈', An: 'miles', Bn: 'kilometres', xl: 'Miles', yl: 'Kilometres', pa: 5, pb: 8, s: 5, gx: 1, gy: 4, lx: 5, ly: 8 },
    { A: (v) => n(v) + ' inches', B: (v) => n(v) + ' cm', eq: '≈', An: 'inches', Bn: 'centimetres', xl: 'Inches', yl: 'Centimetres', pa: 2, pb: 5, s: 10, gx: 2, gy: 5, lx: 4, ly: 10 },
    money('$', 'dollars', 'New York', 4, 5, 8, 10, 'Dollars ($)'), money('€', 'euros', 'Paris', 5, 6, 10, 12, 'Euros (€)'), money('A$', 'Australian dollars', 'Sydney', 5, 10, 10, 20, 'Australian dollars (A$)'), money('C$', 'Canadian dollars', 'Toronto', 3, 5, 6, 10, 'Canadian dollars (C$)'),
  ];
  const fact = (c, k = 1) => `${c.A(k * c.pa)} ${c.eq} ${c.B(k * c.pb)}`;
  const convSc = (c) => ({ x0: 0, x1: c.s * c.pa, y0: 0, y1: c.s * c.pb, gx: c.gx, gy: c.gy, lx: c.lx, ly: c.ly });
  const cap = (t) => t[0].toUpperCase() + t.slice(1);
  const across = (c) => `${cap(c.An)} go across and ${c.Bn} go up.`;
  /** [what, unit, fixed charge, charge for each one] */
  const FEES = [['A plumber charges a call-out fee of', 'hour', [20, 30, 40], [10, 15, 20, 25]], ['A taxi ride costs a fixed charge of', 'mile', [3, 4, 5], [2]], ['Hiring a bike costs a fixed charge of', 'hour', [5, 6, 8, 10], [2, 3, 4]]];
  const feeQ = (r) => { const [what, unit, fs, rs] = r.pick(FEES), f = r.pick(fs), p = r.pick(rs); return { what: `${what} £${f}, plus £${p} for each ${unit}.`, unit, f, p }; };
  play('7.04.09', {
    quick: {
      'table-value': (r) => {
        const c = r.pick(CONV), k = r.int(3, Math.min(c.s, 8)), v = k * c.pa;
        return { q: `${fact(c)}\nYou make a table for a conversion graph. What is ${c.A(v)} in ${c.Bn}?`, a: c.B(k * c.pb),
          x: [['added-the-same-amount', c.B(c.pb + v - c.pa), `This adds ${v - c.pa} to both numbers. ${v} is ${k} lots of ${c.pa}, so multiply.`], r.chance(0.5) ? ['one-lot-short', c.B((k - 1) * c.pb), `This is only ${k - 1} lots of ${c.pb}. ${v} is ${k} lots of ${c.pa}.`] : ['multiplied-by-the-second-number', c.B(v * c.pb), `This multiplies ${v} by ${c.pb}. But ${c.B(c.pb)} is worth ${c.A(c.pa)}, so first find how many lots of ${c.pa} there are.`]],
          why: `${v} ÷ ${c.pa} = ${k}, and ${k} × ${c.pb} = ${k * c.pb}.` };
      },
      'which-point-to-plot': (r) => {
        const c = r.pick(CONV), k = r.int(2, Math.min(c.s, 8)), v = k * c.pa;
        return { q: `${fact(c)}\n${across(c)} Which point is on the conversion graph?`, a: pt([v, k * c.pb]),
          x: [['swapped-coordinates', pt([k * c.pb, v]), `This says ${c.A(k * c.pb)} ${c.eq} ${c.B(v)}. ${cap(c.An)} go across, so they come first.`], ['added-the-same-amount', pt([v, c.pb + v - c.pa]), `This adds ${v - c.pa} to both numbers. Multiply both by ${k} instead.`]],
          why: `Multiply both numbers by ${k}: ${c.A(v)} ${c.eq} ${c.B(k * c.pb)}, so plot ${pt([v, k * c.pb])}.` };
      },
      'which-graph': (r) => {
        const c = r.pick(CONV), X = c.s * c.pa, Y = c.s * c.pb, y0 = c.pb * (c.s === 5 ? r.int(1, 2) : r.int(2, 4)), pic = (a, b, alt) => mini([], alt, (d, g) => d.line(g.X(0), g.Y(a), g.X(X), g.Y(b), { w: 0.55 }), convSc(c)), j = r.int(2, 5);
        return { q: `${fact(c)}\n${across(c)} Which is the correct conversion graph?`, a: `Line through (0, 0) and ${pt([X, Y])}`,
          x: [['converted-the-wrong-way', `Line through (0, 0) and ${pt([X, F.round((X * c.pa) / c.pb, 1)])}`, `On this line the number of ${c.Bn} is smaller than the number of ${c.An}. ${c.A(j * c.pa)} should give ${c.B(j * c.pb)}, which is bigger.`], ['does-not-start-at-zero', `Line from (0, ${y0}) to ${pt([X, Y])}`, `This line says that ${c.A(0)} ${c.eq} ${c.B(y0)}. Zero ${c.An} must be zero ${c.Bn}.`]],
          pics: [pic(0, Y, `Straight line from (0, 0) to ${pt([X, Y])}`), pic(0, (X * c.pa) / c.pb, `Straight line from (0, 0) to ${pt([X, F.round((X * c.pa) / c.pb, 1)])}`), pic(y0, Y, `Straight line from (0, ${y0}) to ${pt([X, Y])}`)],
          why: `The line starts at (0, 0) and goes through ${pt([c.pa, c.pb])}, ${pt([2 * c.pa, 2 * c.pb])} and so on.` };
      },
      'find-the-wrong-value': (r) => {
        const c = r.pick(CONV), k0 = r.int(3, 5), add = c.pb + (k0 - 1) * c.pa, bad = add > (k0 - 1) * c.pb ? add : k0 * c.pb + r.pick([-2, -1, 1, 2]), ks = [0, 1, 2, 3, 4, 5], o = r.shuffle([1, 2, 3, 4, 5].filter((k) => k !== k0 && k !== 1)).slice(0, 2), val = (k) => (k === k0 ? bad : k * c.pb); if (ks.some((k) => k !== k0 && k * c.pb === bad)) return null;
        const rows = [[cap(c.An), ...ks.map((k) => k * c.pa)], [cap(c.Bn), ...ks.map(val)]], w0 = 36;
        return { q: `${fact(c)}\nThe points from this table do not make a straight line. Which value is wrong?`, diagram: { w: w0 + 54, h: 18, alt: `Table. ${cap(c.An)}: ${ks.map((k) => k * c.pa).join(', ')}. ${cap(c.Bn)}: ${ks.map(val).join(', ')}.`, draw: (d) => { for (const v of [0, 9, 18]) d.line(0, v, w0 + 54, v); d.line(0, 0, 0, 18); for (let i = 0; i < 7; i++) d.line(w0 + 9 * i, 0, w0 + 9 * i, 18); rows.forEach((t, i) => t.forEach((s, j) => d.text(String(s), j ? w0 + 9 * j - 4.5 : w0 / 2, 4.5 + 9 * i, { size: 9, bold: !j }))); } },
          a: n(bad), x: o.map((k) => ['checked-the-wrong-value', n(k * c.pb), `This one is right: ${k * c.pa} is ${k} lots of ${c.pa}, and ${k} × ${c.pb} = ${k * c.pb}.`]),
          why: `${k0 * c.pa} is ${k0} lots of ${c.pa}, so the value should be ${k0} × ${c.pb} = ${k0 * c.pb}, not ${bad}.` };
      },
      'where-does-it-start': (r) => {
        const { what, unit, f, p } = feeQ(r);
        return { q: `${what}\nYou draw a graph with ${unit}s across and cost up. Where does the line start?`, a: `At (0, ${f})`,
          x: r.shuffle([['must-start-at-zero', 'At (0, 0)', `Even for 0 ${unit}s you pay £${f}, so the line does not start at (0, 0).`], ['started-at-one', `At (0, ${f + p})`, `£${f + p} is the cost for 1 ${unit}, not for 0 ${unit}s.`], ['swapped-coordinates', `At (${f}, 0)`, `This means ${f} ${unit}s and a cost of £0. The ${unit}s go across, so they come first: 0 ${unit}s, £${f}.`]]).slice(0, 2),
          why: `For 0 ${unit}s the cost is just £${f}, so the line starts at (0, ${f}).` };
      },
      'cost-with-a-fixed-charge': (r) => {
        const { what, unit, f, p } = feeQ(r), h = r.int(2, 6); if (!distinct(f + p * h, (f + p) * h, p * h, f + p, f)) return null;
        return { q: `${what}\nWhat is the cost for ${h} ${unit}s?`, a: `£${f + p * h}`,
          x: r.shuffle([['multiplied-the-fixed-charge', `£${(f + p) * h}`, `This counts the £${f} again for every ${unit}. You only pay it once.`], ['forgot-the-fixed-charge', `£${p * h}`, `This is only ${h} × £${p}. The £${f} has been left out.`], ['cost-for-one', `£${f + p}`, `This is the cost for 1 ${unit}. For ${h} ${unit}s you pay ${h} × £${p}, then add the £${f}.`]]).slice(0, 2),
          why: `${h} × £${p} = £${p * h}, then £${p * h} + £${f} = £${f + p * h}.` };
      },
    },
    spot: {
      'added-the-same-amount': (r) => {
        const c = r.pick(CONV), k = r.int(2, 5), v = k * c.pa, e = v - c.pa, w = c.pb + e;
        return { q: `${fact(c)}. Change ${c.A(v)} into ${c.Bn} for a conversion graph.`, lines: [maybe(r, `${v} − ${c.pa} = ${e}`), [`${v} is ${e} more than ${c.pa}, so the number of ${c.Bn} is ${e} more than ${c.pb}`], maybe(r, `${c.pb} + ${e} = ${w}`), `${c.A(v)} ${c.eq} ${c.B(w)}`], got: c.B(w), a: c.B(k * c.pb),
          why: `You cannot add the same amount to both. ${v} is ${k} lots of ${c.pa}, so multiply.`, fix: [`${v} ÷ ${c.pa} = ${k}`, `${k} × ${c.pb} = ${k * c.pb}`, `${c.A(v)} ${c.eq} ${c.B(k * c.pb)}`] };
      },
      'added-the-multiplier': (r) => {
        const c = r.pick(CONV), k = r.int(3, 7), v = k * c.pa, w = c.pb + k;
        return { q: `${fact(c)}. Change ${c.A(v)} into ${c.Bn} for a conversion graph.`, lines: [maybe(r, `${v} ÷ ${c.pa} = ${k}`), `${v} is ${k} times as big as ${c.pa}`, [`So ${c.A(v)} ${c.eq} ${c.pb} + ${k} ${c.Bn}`], `${c.A(v)} ${c.eq} ${c.B(w)}`], got: c.B(w), a: c.B(k * c.pb),
          why: `${v} is ${k} **times** as big, so multiply ${c.pb} by ${k}. Do not add ${k}.`, fix: [`${k} × ${c.pb} = ${k * c.pb}`, `${c.A(v)} ${c.eq} ${c.B(k * c.pb)}`] };
      },
      'starts-at-zero': (r) => {
        const { what, unit, f, p } = feeQ(r), h = r.pick([4, 5, 6]), T = f + p * h;
        const lines = r.shuffle([[`0 ${unit}s cost £0`], `${h} ${unit}s cost £${f} + ${h} × £${p} = £${T}`]);
        return { q: `${what} Draw a graph with ${unit}s across and cost up, for 0 to ${h} ${unit}s.`, lines: [...lines, `Rule a line from (0, 0) to (${h}, ${T})`], got: `(0, 0) to (${h}, ${T})`, a: `(0, ${f}) to (${h}, ${T})`,
          why: `You pay the £${f} even for 0 ${unit}s, so the line does not start at (0, 0).`, fix: [`0 ${unit}s cost £${f}`, `Rule a line from (0, ${f}) to (${h}, ${T})`] };
      },
      'multiplied-the-fixed-charge': (r) => {
        const { what, unit, f, p } = feeQ(r), h = r.int(2, 6);
        return { q: `${what} Find the cost for ${h} ${unit}s.`, lines: [`1 ${unit} costs £${f} + £${p} = £${f + p}`, [`${h} ${unit}s cost ${h} times as much as 1 ${unit}`], maybe(r, `${h} × £${f + p} = £${h * (f + p)}`), `Cost = £${h * (f + p)}`], got: `£${h * (f + p)}`, a: `£${f + h * p}`,
          why: `This counts the £${f} again for every ${unit}. You only pay it once.`, fix: [`${h} × £${p} = £${h * p}`, `Cost = £${f} + £${h * p} = £${f + h * p}`] };
      },
      'swapped-coordinates': (r) => {
        const c = r.pick(CONV), k = r.int(2, Math.min(c.s, 8)), v = k * c.pa, w = k * c.pb;
        return { q: `${fact(c)}. ${across(c)} Work out ${c.A(v)} in ${c.Bn} and plot the point.`, lines: [`${c.A(v)} is ${k} × ${c.A(c.pa)}`, `So ${c.A(v)} ${c.eq} ${c.B(w)}`, [`The point to plot is ${pt([w, v])}`]], got: pt([w, v]), a: pt([v, w]),
          why: `The coordinates are the wrong way round. ${cap(c.An)} go across, so they come first.`, fix: [`${c.A(v)} is across and ${c.B(w)} is up`, `Plot ${pt([v, w])}`] };
      },
    },
  });

  /* ---------- 7.04.10 Reading a conversion graph ---------- */
  const convGraph = (c) => ({ w: 77, h: 58, alt: `Conversion graph. A straight line from (0, 0) to ${pt([c.s * c.pa, c.s * c.pb])}. ${c.xl} goes across and ${c.yl} goes up.`, draw: (d) => { const g = axes(d, Object.assign({}, BOX, convSc(c), { xl: c.xl, yl: c.yl })); d.line(g.X(0), g.Y(0), g.X(c.s * c.pa), g.Y(c.s * c.pb), { w: 0.55 }); } });
  const BIG = CONV.slice(1); // one small square across = pa, one small square up = pb, numbers on every second line
  /** readings where using the wrong axis also gives a whole number on the graph: { c, toB, v, a, w } */
  const WRONG = [];
  for (const c of CONV) for (let k = 1; k <= c.s; k++) {
    const v = k * c.pa, w = (v * c.pa) / c.pb; if (isInt(w) && v <= c.s * c.pb && w >= 2) WRONG.push({ c, toB: true, v, a: k * c.pb, w });
    const u = k * c.pb, z = (u * c.pb) / c.pa; if (isInt(z) && u <= c.s * c.pa) WRONG.push({ c, toB: false, v: u, a: k * c.pa, w: z });
  }
  play('7.04.10', {
    quick: {
      'between-the-numbers': (r) => {
        const c = r.pick(BIG), k = r.pick([3, 5, 7, 9]), back = r.chance(0.5), [p, fmt] = back ? [c.pa, c.A] : [c.pb, c.B], v = back ? c.B(k * c.pb) : c.A(k * c.pa), near = r.chance(0.5) ? k + 1 : k - 1; if (p < 3) return null;
        return { q: `Use the graph to change ${v} into ${back ? c.An : c.Bn}.`, diagram: convGraph(c), a: fmt(k * p),
          x: [['square-worth-one', fmt((k - 1) * p + 1), `The answer is one small square past ${(k - 1) * p}, but one small square is worth ${p}, not 1.`], ['read-the-nearest-number', fmt(near * p), `This is a number written on the axis. The answer is halfway between ${(k - 1) * p} and ${(k + 1) * p}.`]],
          why: `Go ${back ? `across from ${k * c.pb} to the line, then down` : `up from ${k * c.pa} to the line, then across`}. The answer is halfway between ${(k - 1) * p} and ${(k + 1) * p}, which is ${k * p}.` };
      },
      'which-axis': (r) => {
        const { c, toB, v, a, w } = r.pick(WRONG), [from, to] = toB ? [c.A, c.B] : [c.B, c.A], step = toB ? c.gy : c.gx, o = a + r.sign() * step; if (o <= 0 || o === w || o > c.s * (toB ? c.pb : c.pa)) return null;
        const [fn, tn] = toB ? [c.An, c.Bn] : [c.Bn, c.An];
        return { q: `Use the graph to change ${from(v)} into ${tn}.`, diagram: convGraph(c), a: to(a),
          x: [['started-on-the-wrong-axis', to(w), `This starts from ${v} on the ${tn} axis. ${from(v)} is on the ${fn} axis, which goes ${toB ? 'across' : 'up'}.`], ['one-square-out', to(o), `This is one small square too ${toB ? (o > a ? 'high' : 'low') : (o > a ? 'far to the right' : 'far to the left')}. Follow the line on the grid with a ruler.`]],
          why: toB ? `Go up from ${v} on the ${fn} axis to the line, then across to ${a}.` : `Go across from ${v} on the ${fn} axis to the line, then down to ${a}.` };
      },
      'off-the-graph': (r) => {
        const c = r.pick(CONV), k = r.int(2, c.s), back = r.chance(0.4), [p, q, from, to] = back ? [c.pb, c.pa, c.B, c.A] : [c.pa, c.pb, c.A, c.B], N = (v) => v.replace(/\d{5,}/, (t) => F.n(+t, { sep: true }));
        return { q: `Use the graph to change ${N(from(10 * k * p))} into ${back ? c.An : c.Bn}.`, diagram: convGraph(c), a: N(to(10 * k * q)),
          x: [['forgot-to-multiply', to(k * q), `This is what ${from(k * p)} is worth. ${from(10 * k * p)} is 10 times as much.`], ['same-difference', N(to(10 * k * p + k * (q - p))), `This ${q > p ? 'adds' : 'takes away'} the difference between ${k * p} and ${k * q}. The difference grows too, so multiply by 10 instead.`]],
          why: `${from(10 * k * p)} is off the graph. ${from(k * p)} ${c.eq} ${to(k * q)}, so multiply by 10: ${to(10 * k * q)}.` };
      },
      'compare-prices': (r) => {
        const c = r.pick(BIG.filter((x) => x.money)), kP = r.int(3, 10), kQ = r.int(3, 10), P = kP * c.pa, Q = kQ * c.pb, Qp = kQ * c.pa, d = Math.abs(P - Qp), e = Math.abs(kP - kQ) * c.pb; if (kP === kQ || P >= Q || d === Q - P || e === Q - P || (Qp > P && r.chance(0.6))) return null;
        const item = r.pick(['A game', 'A T-shirt', 'A book', 'A football']), where = Qp < P ? c.city : 'London';
        return { q: `${item} costs £${P} in London and ${c.B(Q)} in ${c.city}. Use the graph to find where it is cheaper, and by how much.`, diagram: convGraph(c), a: `${where}, by £${d}`,
          x: [['did-not-convert', `London, by £${Q - P}`, `This compares ${P} with ${Q}, but one is in pounds and the other is in ${c.Bn}. Change them to the same units first.`], ['difference-in-the-wrong-units', `${where}, by £${e}`, `The difference is ${c.B(e)}, not £${e}.`]],
          why: `From the graph, ${c.B(Q)} = £${Qp}. The difference between £${P} and £${Qp} is £${d}.` };
      },
      'sensible-answer': (r) => {
        const { c, toB, v, w } = r.pick(WRONG), [from, to] = toB ? [c.A, c.B] : [c.B, c.A], [fn, tn] = toB ? [c.An, c.Bn] : [c.Bn, c.An], who = r.name(), big = toB ? 'bigger' : 'smaller', small = toB ? 'smaller' : 'bigger';
        return { q: `${who} uses this graph to change ${from(v)} into ${tn} and gets ${to(w)}.\nWhat is wrong with this answer?`, diagram: convGraph(c), a: `The answer should be ${big} than ${v}`,
          x: [['checked-the-wrong-way', `The answer should be ${toB ? 'even smaller than' : 'even bigger than'} ${w}`, `This goes further the wrong way. Look at ${c.An} and ${c.Bn} on the graph: the number of ${tn} is always ${big} than the number of ${fn}.`], ['only-looked-at-the-number', 'Nothing is wrong with it', `The number of ${tn} must be ${big} than the number of ${fn}, but ${w} is ${small} than ${v}.`]],
          why: `${fact(c)}, so the number of ${tn} is always ${big} than the number of ${fn}. ${who} started on the wrong axis.` };
      },
    },
    spot: {
      'square-worth-one': (r) => {
        const c = r.pick(BIG), k = r.pick([3, 5, 7, 9]), v = k * c.pa, L = (k - 1) * c.pb;
        return { q: `Use the graph to change ${c.A(v)} into ${c.Bn}.`, diagram: convGraph(c), lines: [`Go up from ${v} to the line, then across`, maybe(r, `That is one small square above ${L}`), [`One small square up is worth 1`], `${c.A(v)} ${c.eq} ${c.B(L + 1)}`], got: c.B(L + 1), a: c.B(k * c.pb),
          why: `There are 2 small squares from ${L} to ${L + 2 * c.pb}, so one small square is worth ${c.pb}.`, fix: [`${L} + ${c.pb} = ${k * c.pb}`, `${c.A(v)} ${c.eq} ${c.B(k * c.pb)}`] };
      },
      'wrong-axis': (r) => {
        const { c, toB, v, a, w } = r.pick(WRONG), [from, to] = toB ? [c.A, c.B] : [c.B, c.A], [fn, tn] = toB ? [c.An, c.Bn] : [c.Bn, c.An];
        return { q: `Use the graph to change ${from(v)} into ${tn}.`, diagram: convGraph(c), lines: [[`${cap(fn)} are on the axis going ${toB ? 'up' : 'across'}`], toB ? `Go across from ${v} to the line, then down` : `Go up from ${v} to the line, then across`, maybe(r, `The other axis shows ${w}`), `${from(v)} ${c.eq} ${to(w)}`], got: to(w), a: to(a),
          why: `The axis going ${toB ? 'up' : 'across'} shows ${tn}, not ${fn}. ${cap(fn)} are on the axis going ${toB ? 'across' : 'up'}.`, fix: [`Find ${v} on the axis going ${toB ? 'across' : 'up'}`, toB ? 'Go up to the line, then across' : 'Go across to the line, then down', `${from(v)} ${c.eq} ${to(a)}`] };
      },
      'same-difference': (r) => {
        const c = r.pick(CONV), k = r.int(2, c.s), v = k * c.pa, w = k * c.pb, D = w - v;
        return { q: `Use the graph to change ${c.A(10 * v)} into ${c.Bn}.`, diagram: convGraph(c), lines: [maybe(r, `${10 * v} is off the graph, so use ${v}`), `From the graph, ${c.A(v)} ${c.eq} ${c.B(w)}`, [`The number of ${c.Bn} is always ${D} more`], `${c.A(10 * v)} ${c.eq} ${c.B(10 * v + D)}`], got: c.B(10 * v + D), a: c.B(10 * w),
          why: `The difference is ${D} at ${v}, but it gets bigger as you go along the line. Multiply by 10 instead.`, fix: [`${10 * v} = 10 × ${v}`, `10 × ${w} = ${10 * w}`, `${c.A(10 * v)} ${c.eq} ${c.B(10 * w)}`] };
      },
      'added-ten': (r) => {
        const c = r.pick(CONV), k = r.int(2, c.s), v = k * c.pa, w = k * c.pb;
        return { q: `Use the graph to change ${c.A(10 * v)} into ${c.Bn}.`, diagram: convGraph(c), lines: [`From the graph, ${c.A(v)} ${c.eq} ${c.B(w)}`, maybe(r, `${10 * v} is 10 times as big as ${v}`), [`So the answer is 10 more than ${w}`], `${c.A(10 * v)} ${c.eq} ${c.B(w + 10)}`], got: c.B(w + 10), a: c.B(10 * w),
          why: `${10 * v} is 10 **times** ${v}, so multiply by 10. Do not add 10.`, fix: [`10 × ${w} = ${10 * w}`, `${c.A(10 * v)} ${c.eq} ${c.B(10 * w)}`] };
      },
      'did-not-convert': (r) => {
        const c = r.pick(BIG.filter((x) => x.money)), kP = r.int(3, 10), kQ = r.int(2, 9), P = kP * c.pa, Q = kQ * c.pb, Qp = kQ * c.pa; if (kQ >= kP || P >= Q) return null;
        const item = r.pick(['A game', 'A T-shirt', 'A book', 'A football']);
        return { q: `${item} costs £${P} in London and ${c.B(Q)} in ${c.city}. Use the graph to find where it is cheaper.`, diagram: convGraph(c), lines: [maybe(r, `London: £${P},  ${c.city}: ${c.B(Q)}`), [`${c.B(Q)} is more money than £${P}`], `So it costs more in ${c.city}`, 'Cheaper in London'], got: 'London', a: c.city,
          why: `This compares ${P} with ${Q}, but the units are different. Change ${c.B(Q)} into pounds first.`, fix: [`From the graph, ${c.B(Q)} = £${Qp}`, `£${Qp} is less than £${P}`, `Cheaper in ${c.city}`] };
      },
    },
  });
})();
