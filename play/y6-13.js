/* Quick test and Spot the mistake · Year 6 · Unit 6.13 Calculator Work and Significant Figures */
(function () {
  const { play, maybe, fmt: F } = RS;
  const n = F.n;
  /* number helpers as on the sheets: whole-number arithmetic so rounding is exact, commas from 1,000 up */
  const big = (v) => (Math.abs(v) >= 1000 && Number.isInteger(v) ? F.n(v, { sep: true }).replace(/ /g, ',') : n(F.round(v, 6)));
  const fd = (v, dp) => n(v / 10 ** dp, { dp });
  const dn = (v, dp) => n(F.round(v / 10 ** dp, 6));
  const pound = (p) => '£' + fd(p, 2);
  /** R × 10^E written in full, keeping final zeros of a decimal */
  const full = (R, E) => { if (E >= 0) return big(R * 10 ** E); const s = String(R).padStart(-E + 1, '0'); return big(+s.slice(0, s.length + E)) + '.' + s.slice(s.length + E); };
  const show = (R, E) => { while (E < 0 && R % 10 === 0) { R /= 10; E++; } return full(R, E); };
  const nz10 = (r, lo, hi) => { let v; do { v = r.int(lo, hi); } while (v % 10 === 0); return v; };
  /** M ÷ 10^k to j d.p.: rounded, always down, always up, and the decider digit */
  const rdp = (M, k, j) => { const p = 10 ** (k - j), lo = Math.floor(M / p); return { s: fd(Math.round(M / p), j), lo: fd(lo, j), hi: fd(lo + 1, j), nx: Math.floor(M / (p / 10)) % 10 }; };
  /** M × 10^e to s significant figures (final zeros that count are kept) */
  const sfOf = (R, E, s) => { if (String(R).length > s && E < 0) { R /= 10; E++; } return full(R, E); };
  const rsf = (M, e, s) => { const drop = String(M).length - s, p = 10 ** drop, lo = Math.floor(M / p); return { s: sfOf(Math.round(M / p), e + drop, s), lo: sfOf(lo, e + drop, s), hi: sfOf(lo + 1, e + drop, s), nx: Math.floor(M / (p / 10)) % 10, R: Math.round(M / p) }; };
  /** a 3 s.f. number that rounds to d × 10^k; dir −1: just under, 1: just over */
  const near = (r, d, k, dir) => { let v; do { v = d === 1 ? r.int(1, 40) : r.int(-40, 40); } while (v % 10 === 0 || (dir && v * dir < 0)); return { s: show(d * 100 + v, k - 2), M: d * 100 + v, e: k - 2, up: v < 0 }; };
  const v1 = (d, k) => show(d, k);
  const ud = (d) => (d >= 5 ? `${d} is 5 or more, so round up.` : `${d} is 4 or less, so do not round up.`);
  const two = (r, a, list) => { const o = [], seen = [a]; for (const c of r.shuffle(list)) if (!seen.includes(c[1]) && o.length < 2) { o.push(c); seen.push(c[1]); } return o.length === 2 ? o : null; };
  const pl = (k, w) => `${k} ${k === 1 ? w.slice(0, -1) : w}`;
  const COL = ['units', 'tenths', 'hundredths', 'thousandths'];
  const digits = (r, k) => r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, k);
  const dps = (j) => `${j} decimal place${j === 1 ? '' : 's'}`;
  const sfs = (s) => `${s} significant figure${s === 1 ? '' : 's'}`;
  const hrs = (h) => `${h} hour${h === 1 ? '' : 's'}`;
  const mins = (m) => `${m} minute${m === 1 ? '' : 's'}`;

  /* ---------- 6.13.01 Using a calculator ---------- */
  /** T pence shared by k people, where the display never ends: what it shows */
  const share = (r) => { const k = r.pick([3, 6, 7, 9]), T = r.int(20, 95) * 50; if (!(T % k)) return null; const s = (T / 100 / k).toFixed(9).slice(0, -5) + '…', nx = Math.floor((T * 10) / k) % 10, lo = Math.floor(T / k); return { k, T, s, nx, lo, a: nx >= 5 ? lo + 1 : lo }; };
  /* calculator on */
  /** T pence ÷ k in pounds as the display starts: cut off, never rounded */
  const shown = (T, k) => { const v = Math.floor((T * 100) / k); return fd(v, 4) + '…'; };
  /** two costs in pence shared by k people; the display never ends */
  const twoCosts = (r) => { const k = r.pick([3, 6, 7, 9]), A = r.int(2400, 7900), B = r.int(620, 2300), T = A + B; if (A % 10 === 0 || B % 10 === 0 || T % 10 === 0 || !(T % 3) || !(T % k) || 2 * (T % k) === k) return null; const lo = Math.floor(T / k), nx = Math.floor((T * 10) / k) % 10; return { k, A, B, T, lo, nx, good: nx >= 5 ? lo + 1 : lo }; };
  /** k things at p pence each, paid for with £N */
  const shopping = (r) => { const k = r.int(3, 9), p = r.int(125, 985), N = r.pick([20, 50]); return p % 10 === 0 || k * p > N * 100 - 100 || k * p < N * 30 || k * 100 + p > N * 100 - 100 ? null : { k, p, N, it: r.pick(['books', 'mugs', 'plants', 'sandwiches']), nm: r.name() }; };
  play('6.13.01', {
    quick: {
      'money-on-the-display': (r) => {
        const p = r.int(2, 48), t = r.int(1, 9), a = `£${p}.${t}0`;
        return { q: `A calculator shows ${p}.${t} for a cost in pounds.\nHow should you write the cost?`, form: true, a, x: two(r, a, [['one-digit-of-pence', `£${p}.${t}`, 'Money needs two digits after the point.'], ['put-the-zero-first', `£${p}.0${t}`, `This is only ${t === 1 ? '1 penny' : `${t} pence`}. ${pl(t, 'tenths')} of a pound is ${t}0p.`], ['moved-the-point', `£${p}${t}.00`, `This is about 10 times too big. The display shows ${p} pounds and a bit.`]]), why: `${p}.${t} pounds is ${p} pounds and ${t}0 pence.` };
      },
      'decimal-hours': (r) => {
        const h = r.int(1, 8), t = r.int(1, 5), a = `${hrs(h)} ${mins(t * 6)}`;
        return { q: `A calculator shows ${h}.${t} for a time in hours.\nWhat is this time?`, a, x: [['read-the-decimal-as-minutes', `${hrs(h)} ${mins(t * 10)}`, `There are 60 minutes in an hour, not 100. 0.${t} × 60 = ${t * 6}.`], ['used-the-digit-as-minutes', `${hrs(h)} ${mins(t)}`, `0.${t} is part of an hour, not a number of minutes. 0.${t} × 60 = ${t * 6}.`]], why: `0.${t} of an hour is 0.${t} × 60 = ${t * 6} minutes.` };
      },
      'quarter-hours-to-a-decimal': (r) => {
        const h = r.int(1, 9), m = r.pick([15, 30, 45]), q = m / 15, d = { 15: '25', 30: '5', 45: '75' }[m], a = `${h}.${d} hours`;
        /* the main mistake is always offered, so the right answer is never the only one with 2 decimal places */
        const x = [['minutes-as-the-decimal', `${h}.${m} hours`, `There are 60 minutes in an hour, not 100. ${m} minutes is ${['a quarter', 'half', 'three quarters'][q - 1]} of an hour.`], r.pick([...(m === 30 ? [] : [['quarters-as-tenths', `${h}.${q} hours`, `${h}.${q} means ${pl(q, 'tenths')} of an hour, not ${pl(q, 'quarters')}.`]]), ...(m === 45 ? [] : [['divided-the-wrong-way', `${h}.${60 / m} hours`, `This works out 60 ÷ ${m} = ${60 / m}. Think of ${m} minutes as part of an hour.`]]), ['moved-the-point', `${n(F.round(10 * h + q * 2.5, 4))} hours`, `This is 10 times too big. The time is between ${h} and ${hrs(h + 1)}.`]])];
        return { q: `Write ${hrs(h)} ${m} minutes in hours, as a decimal.`, a, x, why: `${m} minutes is ${['a quarter', 'half', 'three quarters'][q - 1]} of an hour, which is 0.${d}. So the time is ${a}.` };
      },
      'bracket-keys': (r) => {
        const c = r.int(3, 9), a = r.int(12, 89), b = r.int(12, 89), under = r.chance(0.5), op = r.pick(['+', '−']); if (a <= b + 9 || a % 10 === 0 || b % 10 === 0) return null;
        const top = `(${a} ${op} ${b}) ÷ ${c}`, bot = `${c} ÷ (${a} ${op} ${b})`;
        return { q: `Which keys work out {${under ? `${c}|${a} ${op} ${b}` : `${a} ${op} ${b}|${c}`}}?`, a: under ? bot : top,
          x: [['no-brackets', under ? `${c} ÷ ${a} ${op} ${b}` : `${a} ${op} ${b} ÷ ${c}`, `Without brackets the calculator does the ÷ first. It ${under ? `divides by ${a} only` : `divides only ${b} by ${c}`}.`], ['divided-the-wrong-way', under ? top : bot, `The number on the bottom of the fraction comes after the ÷ sign.`]],
          why: `The whole ${under ? 'bottom' : 'top'} is ${a} ${op} ${b}, so it needs brackets.` };
      },
      'nearest-penny': (r) => {
        const s = share(r); if (!s) return null; const a = pound(s.a), other = s.a === s.lo ? s.lo + 1 : s.lo;
        const x = two(r, a, [['rounded-the-wrong-way', pound(other), `The 3rd decimal place is ${s.nx}. ${ud(s.nx)}`], ['rounded-to-ten-pence', pound(Math.round(s.T / s.k / 10) * 10), 'This is to the nearest 10p. Keep two decimal places.'], ['rounded-to-a-pound', pound(Math.round(s.T / s.k / 100) * 100), 'This is to the nearest pound. Keep two decimal places.']]); if (!x) return null;
        return { q: `${s.k} friends share a bill of ${pound(s.T)} equally. A calculator shows ${s.s}\nWhat is each share, to the nearest penny?`, a, x, why: `Money has two decimal places. The 3rd decimal place is ${s.nx}. ${ud(s.nx)}` };
      },
      'keys-for-change': (r) => {
        const k = r.int(3, 9), p = r.int(21, 69) * 5, N = r.pick([20, 50]); if (k * p > N * 100 - 100 || p % 100 === 0) return null; const c = fd(p, 2), it = r.pick(['books', 'mugs', 'plants', 'sandwiches']), nm = r.name();
        return { q: `${nm} buys ${k} ${it} at £${c} each and pays with £${N}.\nWhich keys give the change?`, a: `${N} − ${k} × ${c}`, x: two(r, '', [['subtracted-first', `(${N} − ${k}) × ${c}`, `This takes away ${k}, not the cost of the ${it}.`], ['wrong-order', `${k} × ${c} − ${N}`, 'This gives a negative answer. Start with the money paid.'], ['only-one-item', `${N} − ${c}`, `This takes away the cost of 1, not ${k}.`]]), why: `The cost is ${k} × ${c}. Take it away from ${N}. The calculator does the × first.` };
      },
    },
    spot: {
      'point-three-is-thirty': (r) => {
        const h = r.int(1, 8), t = r.int(1, 4), g = `${hrs(h)} ${t * 10} minutes`, a = `${hrs(h)} ${t * 6} minutes`;
        return { q: `A calculator shows ${h}.${t} for a time in hours. Write the time in hours and minutes.`, lines: [maybe(r, `${h}.${t} hours = ${hrs(h)} and 0.${t} of an hour`), maybe(r, '1 hour = 60 minutes'), [`0.${t} of an hour = ${t * 10} minutes`], `The time is ${g}`], got: g, a, why: `There are 60 minutes in an hour, not 100.`, fix: [`0.${t} of an hour = 0.${t} × 60 = ${t * 6} minutes`, `The time is ${a}`] };
      },
      'no-brackets': (r) => {
        const c = r.int(3, 9), q = r.int(12, 40), j = r.int(4, q - 5), b = c * j, a = c * q - b;
        return { q: `Work out {${a} + ${b}|${c}} on a calculator.`, lines: [maybe(r, 'The line in a fraction means divide'), [`The keys are ${a} + ${b} ÷ ${c}`], maybe(r, `${b} ÷ ${c} = ${j}`), `The calculator shows ${a + j}`], got: String(a + j), a: String(q), why: `The calculator does ÷ before +, so it divided only ${b} by ${c}.`, fix: [`The keys are (${a} + ${b}) ÷ ${c}`, `The calculator shows ${q}`] };
      },
      'misread-the-money': (r) => {
        const k = r.pick([2, 3, 4, 6, 7]), p = r.int(21, 95) * 5, T = k * p; if (T % 10 || !(T % 100)) return null; const P = Math.floor(T / 100), t = (T % 100) / 10;
        return { q: `${k} tickets cost ${pound(p)} each. Find the total cost.`, lines: [`${k} × ${fd(p, 2)} = ${P}.${t}`, maybe(r, 'The answer is in pounds'), [`${P}.${t} pounds is ${P} pounds and ${t}p`], `The total is £${P}.0${t}`], got: `£${P}.0${t}`, a: `£${P}.${t}0`, why: `The ${t} is ${pl(t, 'tenths')} of a pound, which is ${t}0p.`, fix: [`${P}.${t} pounds is ${P} pounds and ${t}0p`, `The total is £${P}.${t}0`] };
      },
      'lost-the-negative-sign': (r) => {
        const x = nz10(r, 11, 69), y = nz10(r, x + 11, 99), d = dn(y - x, 1); if ((y - x) % 10 === 0 || y - x === x) return null;
        return { q: `The temperature is ${dn(x, 1)}°C. It falls by ${dn(y, 1)}°C. Find the new temperature.`, lines: [maybe(r, 'Falls means subtract'), maybe(r, `${dn(y, 1)} is more than ${dn(x, 1)}`), [`${dn(x, 1)} − ${dn(y, 1)} = ${d}`], `The new temperature is ${d}°C`], got: `is ${d}°C`, a: `is −${d}°C`, why: 'The minus sign on the display was missed. The answer is below zero.', fix: [`${dn(x, 1)} − ${dn(y, 1)} = −${d}`, `The new temperature is −${d}°C`] };
      },
      'wrong-penny': (r) => {
        const s = share(r); if (!s) return null; const up = s.nx >= 5, bad = up ? s.lo : s.lo + 1;
        return { q: `${s.k} friends share ${pound(s.T)} equally. How much does each pay, to the nearest penny?`, lines: [`${dn(s.T, 2)} ÷ ${s.k} shows ${s.s}`, maybe(r, 'Money has 2 decimal places'), maybe(r, `The 3rd decimal place is ${s.nx}`), [`${s.nx} means ${up ? 'the pence stay the same' : 'the pence round up'}`], `Each pays ${pound(bad)}`], got: pound(bad), a: pound(s.a), why: `The 3rd decimal place is ${s.nx}. ${ud(s.nx)}`, fix: [`${s.nx} means ${up ? 'the pence round up' : 'the pence stay the same'}`, `Each pays ${pound(s.a)}`] };
      },
    },
    calc: {
      quick: {
        'minutes-to-a-decimal': (r) => {
          const h = r.int(1, 8), m = r.pick([21, 27, 33, 39, 51, 57]), a = n(F.round(h + m / 60, 4)); // answers with 2 decimal places, like the wrong ones
          return { q: `Write ${hrs(h)} ${m} minutes in hours, as a decimal.`, calc: true, a: `${a} hours`, x: two(r, `${a} hours`, [['minutes-as-the-decimal', `${h}.${m} hours`, `There are 60 minutes in an hour, not 100. Work out ${m} ÷ 60.`], ['divided-all-the-minutes-by-100', `${n(F.round((60 * h + m) / 100, 4))} hours`, `This changes the time to ${60 * h + m} minutes, then divides by 100. There are 60 minutes in an hour, so divide by 60.`], ['moved-the-point', `${n(F.round(10 * h + m / 6, 4))} hours`, `This is 10 times too big. The time is between ${h} and ${hrs(h + 1)}.`]]), why: `${m} ÷ 60 = ${n(F.round(m / 60, 4))}, so the time is ${a} hours.` };
        },
        'work-out-a-fraction': (r) => {
          if (r.chance(0.5)) {
            const c = r.int(6, 18), i = r.int(12, 39), j = r.int(12, 39); if (i === j) return null; const a = c * i, b = c * j;
            return { q: `Use a calculator to work out {${a} + ${b}|${c}}.`, calc: true, a: String(i + j), x: [['no-brackets', String(a + j), `The calculator divided only ${b} by ${c}. Put brackets round ${a} + ${b}.`], ['divided-one-number', String(i + b), `Only ${a} was divided by ${c}. Divide the whole top.`]], why: `(${a} + ${b}) ÷ ${c} = ${a + b} ÷ ${c} = ${i + j}.` };
          }
          const a = r.int(14, 36), b = r.int(5, a - 5), d = a - b, k = r.int(2, 6), T = a * d * k, good = a * k, none = d * k - b; if (none < 1 || T > 6000 || none === good) return null;
          return { q: `Use a calculator to work out {${big(T)}|${a} − ${b}}.`, calc: true, a: big(good), x: two(r, big(good), [['no-brackets', big(none), `The calculator divided by ${a}, then took away ${b}. Put brackets round ${a} − ${b}.`], ['divided-by-one-number', big(d * k), `This divides by ${a} only. The bottom is ${a} − ${b}.`]]), why: `${big(T)} ÷ (${a} − ${b}) = ${big(T)} ÷ ${d} = ${big(good)}.` };
        },
        'awkward-decimal-hours': (r) => {
          const h = r.int(1, 8), t = r.pick([15, 35, 45, 55]), g = (m) => `${hrs(h)} ${mins(m)}`, a = g((t * 3) / 5), f = Math.floor(t / 10);
          /* never both rounding mistakes together: the answer would be halfway between them */
          const x = [['read-the-decimal-as-minutes', g(t), `There are 60 minutes in an hour, not 100. Work out 0.${t} × 60.`], r.pick([['used-one-decimal-place', g(f * 6), `This is 0.${f} × 60. Use all of the decimal: 0.${t} × 60.`], ['rounded-too-soon', g((f + 1) * 6), `This rounds 0.${t} to 0.${f + 1} first. Use all of the decimal: 0.${t} × 60.`]])];
          return { q: `A calculator shows ${h}.${t} for a time in hours.\nWhat is this time in hours and minutes?`, calc: true, a, x, why: `There are ${h} whole hours. 0.${t} of an hour is 0.${t} × 60 = ${(t * 3) / 5} minutes.`.replace('are 1 whole hours', 'is 1 whole hour') };
        },
        'share-two-costs': (r) => {
          const v = twoCosts(r); if (!v) return null; const { k, A, B, T, lo, nx, good } = v, a = pound(good), other = good === lo ? lo + 1 : lo;
          const x = two(r, a, [...(nx > 2 ? [['rounded-the-wrong-way', pound(other), `The 3rd decimal place is ${nx}. ${ud(nx)}`]] : []), ['no-brackets', pound(Math.round(A + B / k)), `The calculator divided only ${fd(B, 2)} by ${k}. Add the two costs first.`], ['shared-one-cost', pound(Math.round(A / k)), `This shares only the cost of the food. Add the drinks first.`]]); if (!x) return null;
          return { q: `Food costs ${pound(A)} and drinks cost ${pound(B)}.\n${k} friends share the total cost equally. How much does each friend pay, to the nearest penny?`, calc: true, a, x, why: `(${fd(A, 2)} + ${fd(B, 2)}) ÷ ${k} = ${shown(T, k)} The 3rd decimal place is ${nx}. ${ud(nx)}` };
        },
        'work-out-the-change': (r) => {
          const v = shopping(r), under = r.chance(0.6); if (!v || (v.k * v.p < v.N * 50) !== under) return null; const { k, p, N, it, nm } = v, C = k * p, a = pound(100 * N - C);
          const x = [['gave-the-cost', pound(C), `This is the cost of the ${it}. Take it away from £${N} to find the change.`], r.pick([['only-one-item', pound(100 * N - p), `This takes away the cost of 1, not ${k}.`], ['added-instead', pound(100 * N - k * 100 - p), `This takes away ${k} and then ${fd(p, 2)}. Multiply ${k} by ${fd(p, 2)} first.`]])];
          return { q: `${nm} buys ${k} ${it} at ${pound(p)} each and pays with £${N}.\nHow much change does ${nm} get?`, calc: true, a, x, why: `${k} × ${fd(p, 2)} = ${dn(C, 2)} and ${N} − ${dn(C, 2)} = ${dn(100 * N - C, 2)}. ${C % 10 ? 'The change' : 'As money this'} is ${a}.` };
        },
        'bracket-keys': true,
        'money-on-the-display': true,
      },
      spot: {
        'minutes-from-the-decimal': (r) => {
          const h = r.int(1, 5), t = r.pick([15, 35, 45, 55]), m = (t * 3) / 5, M = 60 * h + m, g = `${hrs(h)} ${t} minutes`, a = `${hrs(h)} ${m} minutes`, w = r.pick(['walk', 'film', 'train journey', 'football match']); if ((w === 'football match' && M > 130) || (w === 'film' && M > 200)) return null;
          return { q: `A ${w} lasts ${M} minutes. Write this in hours and minutes.`, calc: true, lines: [`${M} ÷ 60 = ${h}.${t}`, maybe(r, `This is ${hrs(h)} and 0.${t} of an hour`), [`0.${t} of an hour = ${t} minutes`], `The ${w} lasts ${g}`], got: g, a, why: 'There are 60 minutes in an hour, not 100. Multiply the decimal part by 60.', fix: [`0.${t} of an hour = 0.${t} × 60 = ${m} minutes`, `The ${w} lasts ${a}`] };
        },
        'no-brackets-underneath': (r) => {
          const a = r.int(14, 36), b = r.int(5, a - 5), d = a - b, k = r.int(2, 6), T = a * d * k, none = d * k - b; if (none < 1 || T > 6000 || none === a * k) return null;
          return { q: `Work out {${big(T)}|${a} − ${b}} on a calculator.`, calc: true, lines: [maybe(r, 'The line in a fraction means divide'), [`The keys are ${big(T)} ÷ ${a} − ${b}`], maybe(r, `${big(T)} ÷ ${a} = ${d * k}`), `The calculator shows ${none}`], got: String(none), a: String(a * k), why: `The calculator does ÷ before −, so it divided by ${a} only. The whole bottom is ${a} − ${b}.`, fix: [`The keys are ${big(T)} ÷ (${a} − ${b})`, `The calculator shows ${a * k}`] };
        },
        'cut-off-the-pence': (r) => {
          const v = twoCosts(r); if (!v || v.nx < 5) return null; const { k, A, B, T, lo, nx, good } = v;
          return { q: `Food costs ${pound(A)} and drinks cost ${pound(B)}.\n${k} friends share the total cost equally. How much does each friend pay, to the nearest penny?`, calc: true, lines: [`${fd(A, 2)} + ${fd(B, 2)} = ${dn(T, 2)}`, maybe(r, `Share between ${k} friends`), `${dn(T, 2)} ÷ ${k} = ${shown(T, k)}`, [`To the nearest penny, each pays ${pound(lo)}`]], got: pound(lo), a: pound(good), why: `The extra digits were cut off. The 3rd decimal place is ${nx}. ${ud(nx)}`, fix: [`To the nearest penny, each pays ${pound(good)}`] };
        },
        'time-typed-as-a-decimal': (r) => {
          const h = r.int(1, 5), m = r.pick([21, 27, 33, 39, 51, 57]), k = r.int(6, 18), bad = (100 * h + m) * k, good = ((60 * h + m) * k * 5) / 3, t = n(F.round(h + m / 60, 4)), w = r.pick(['a boat', 'a tennis court', 'a hall']);
          return { q: `It costs £${k} an hour to hire ${w}. Find the cost of hiring it for ${hrs(h)} ${m} minutes.`, calc: true, lines: [maybe(r, 'Cost = time in hours × cost for 1 hour'), [`${hrs(h)} ${m} minutes = ${h}.${m} hours`], `${h}.${m} × ${k} = ${dn(bad, 2)}`, `The cost is ${pound(bad)}`], got: pound(bad), a: pound(good), why: `There are 60 minutes in an hour, not 100. Divide the minutes by 60.`, fix: [`${m} ÷ 60 = ${dn(Math.round((m * 100) / 60), 2)}, so the time is ${t} hours`, `${t} × ${k} = ${dn(good, 2)}`, `The cost is ${pound(good)}`] };
        },
        'misread-the-money': true,
      },
    },
  });

  /* ---------- 6.13.02 Place value in decimals ---------- */
  play('6.13.02', {
    quick: {
      'value-of-a-digit': (r) => {
        const ds = digits(r, 4), X = +ds.join(''), pos = r.int(1, 3), d = ds[pos], val = (p) => dn(d * 10 ** (3 - p), 3);
        return { q: `What is the value of the ${d} in ${fd(X, 3)}?`, a: val(pos), x: two(r, '', [0, 1, 2, 3].filter((p) => p !== pos).map((p) => ['wrong-column', val(p), `This is ${pl(d, COL[p])}. The ${d} is in the ${COL[pos]} column.`])), why: `The ${d} is in the ${COL[pos]} column: ${pl(d, COL[pos])} = ${val(pos)}.` };
      },
      'zero-in-a-gap': (r) => {
        const [o, t, h] = digits(r, 3), gapH = r.chance(0.5), A = `${o}.${t}0${h}`, B = `${o}.0${t}${h}`, a = gapH ? A : B;
        return { q: `Write as a decimal: ${pl(o, 'units')}, ${pl(t, gapH ? 'tenths' : 'hundredths')} and ${pl(h, 'thousandths')}.`, a, x: [['left-out-the-zero', `${o}.${t}${h}`, `Here the ${h} is in the hundredths column. It should be ${pl(h, 'thousandths')}.`], ['zero-in-the-wrong-place', gapH ? B : A, `Here the ${t} is in the ${gapH ? 'hundredths' : 'tenths'} column. It should be ${pl(t, gapH ? 'tenths' : 'hundredths')}.`]], why: `There are no ${gapH ? 'hundredths' : 'tenths'}, so put a 0 in that column: ${a}.` };
      },
      'largest-or-smallest': (r) => {
        const w = r.int(0, 9), t = r.int(2, 8), A = w * 1000 + t * 100, B = w * 1000 + r.int(t - 1, t) * 100 + r.int(1, 9) * 10, C = w * 1000 + r.int(t - 1, t) * 100 + r.int(0, 9) * 10 + r.int(1, 9), vs = [A, B, C], hi = r.chance(0.5);
        const best = hi ? Math.max(...vs) : Math.min(...vs), len = (v) => (v % 100 === 0 ? 1 : v % 10 === 0 ? 2 : 3);
        return { q: `Which number is the ${hi ? 'largest' : 'smallest'}?`, a: dn(best, 3), x: vs.filter((v) => v !== best).map((v) => [len(v) > len(best) ? 'more-digits' : len(v) < len(best) ? 'fewer-digits' : 'compared-the-wrong-digit', dn(v, 3), `This is ${fd(v, 3)} and ${dn(best, 3)} is ${fd(best, 3)}. Compare the digits from the left.`]), why: `With 3 decimal places: ${vs.map((v) => fd(v, 3)).join(', ')}. The ${hi ? 'largest' : 'smallest'} is ${dn(best, 3)}.` };
      },
      'one-more-with-a-carry': (r) => {
        const w = r.int(1, 8), t = r.int(1, 8), u = r.int(1, 9), hund = r.chance(0.5), V = hund ? w * 1000 + t * 100 + 90 + u : w * 100 + 90 + u, dp = hund ? 3 : 2, col = hund ? 'hundredths' : 'tenths';
        const a = dn(V + 10, dp);
        return { q: `What is ${hund ? '0.01' : '0.1'} more than ${fd(V, dp)}?`, a, x: two(r, a, [['wrote-ten-in-one-column', hund ? `${w}.${t}10${u}` : `${w}.10${u}`, `A column can hold only one digit. 10 ${col} make 1 ${hund ? 'tenth' : 'unit'}.`], ['did-not-carry', hund ? `${w}.${t}0${u}` : `${w}.0${u}`, `10 ${col} make 1 ${hund ? 'tenth' : 'unit'}. Add it to the next column on the left.`], ['wrong-column', dn(hund ? V + 100 : V + 1, dp), `This adds ${hund ? '0.1' : '0.01'}. Add 1 in the ${col} column.`]]), why: `9 ${col} + 1 ${col.slice(0, -1)} = 10 ${col}, which is 1 ${hund ? 'tenth' : 'unit'}.` };
      },
      'one-thousandth-less': (r) => {
        const V = nz10(r, 111, 989), a = dn(V * 10 - 1, 3), u = V % 10;
        return { q: `What is 0.001 less than ${fd(V, 2)}?`, a, x: two(r, a, [['took-off-a-hundredth', dn(V - 1, 2), 'This is 0.01 less. A thousandth is smaller than that.'], ['did-not-exchange', dn(V * 10 + 9, 3), `This is more than ${fd(V, 2)}. The ${u} must go down by 1 when you exchange.`], ['took-off-a-tenth', dn(V - 10, 2), 'This is 0.1 less. A thousandth is much smaller than that.']]), why: `${fd(V, 2)} = ${fd(V * 10, 3)}. Then ${fd(V * 10, 3)} − 0.001 = ${a}.` };
      },
      'fraction-to-decimal': (r) => {
        const k = r.pick([2, 3]), N = r.chance(0.5) ? r.int(1, 9) : nz10(r, 11, 99), a = dn(N, k), P = 10 ** k;
        const x = two(r, a, [['too-few-places', dn(N, k - 1), `This is {${N}|${P / 10}}. For ${COL[k]} the last digit is in place ${k} after the point.`], ['too-many-places', dn(N, k + 1), `This is {${N}|${big(P * 10)}}. Its last digit is too far right.`], ['joined-the-numbers', `${N}.${P}`, `This is more than ${N}. The fraction is less than 1.`]]);
        return { q: `Write {${N}|${big(P)}} as a decimal.`, a, x, why: `{${N}|${big(P)}} is ${pl(N, COL[k])}, so the last digit goes in the ${COL[k]} column.` };
      },
      'number-between': (r) => {
        const w = r.int(1, 9), t = r.int(2, 7), u = r.int(1, 9), far = r.chance(0.5), a = far ? `${w}.${t}0${u}` : `${w}.${t}${u}`;
        return { q: `Which number is between ${w}.${t} and ${w}.${t + 1}?`, a, x: two(r, a, [['too-big', `${w}.${t + 1}${u}`, `This is more than ${w}.${t + 1}.`], ['zero-in-the-wrong-place', `${w}.0${t}${u}`, `This has no tenths, so it is less than ${w}.${t}.`], ['too-small', `${w}.${t - 1}${u}`, `This has ${pl(t - 1, 'tenths')}, so it is less than ${w}.${t}.`]]), why: `${w}.${t} is ${w}.${t}00 and ${w}.${t + 1} is ${w}.${t + 1}00. ${a} is between them.` };
      },
    },
    spot: {
      'longer-is-larger': (r) => {
        const w = r.int(0, 9), t = r.int(2, 9), A = `${w}.${t}`, u = r.int(1, 9), v = r.int(0, 9), B = v ? `${w}.${t - 1}${u}${v}` : `${w}.${t - 1}${u}`, f = r.chance(0.5);
        return { q: `Which is larger, ${f ? A : B} or ${f ? B : A}?`, lines: [maybe(r, `Both numbers have ${pl(w, 'units')}`), maybe(r, `${B} has more decimal places than ${A}`), ['More decimal places means a larger number'], `The larger number is ${B}`], got: `is ${B}`, a: `is ${A}`, why: `Compare the tenths first. ${pl(t, 'tenths')} is more than ${pl(t - 1, 'tenths')}.`, fix: [`${pl(t, 'tenths')} is more than ${pl(t - 1, 'tenths')}`, `The larger number is ${A}`] };
      },
      'left-out-the-zero': (r) => {
        const [o, t, h] = digits(r, 3), tens = r.chance(0.5), f = tens ? 'tenths' : 'hundredths', A = tens ? `${o}.${t}0${h}` : `${o}.0${t}${h}`, st = tens ? `${o}.${t}` : `${o}.0${t}`;
        if (!tens) return { q: `Write as a decimal: ${pl(o, 'units')}, ${pl(t, 'hundredths')} and ${pl(h, 'thousandths')}.`, lines: [maybe(r, `Write ${o} before the point`), [`${pl(o, 'units')} and ${pl(t, f)} = ${o}.${t}`], maybe(r, `Then write the ${h} at the end`), `The number is ${o}.${t}${h}`], got: `${o}.${t}${h}`, a: A, why: 'There are no tenths, so the tenths column needs a 0.', fix: [`${pl(o, 'units')} and ${pl(t, f)} = ${st}`, `The number is ${A}`] };
        return { q: `Write as a decimal: ${pl(o, 'units')}, ${pl(t, 'tenths')} and ${pl(h, 'thousandths')}.`, lines: [`${pl(o, 'units')} and ${pl(t, f)} = ${st}`, [`${st} and ${pl(h, 'thousandths')} = ${o}.${t}${h}`], maybe(r, `So the last digit is ${h}`), `The number is ${o}.${t}${h}`], got: `${o}.${t}${h}`, a: A, why: 'There are no hundredths, so the hundredths column needs a 0.', fix: [`${st} and ${pl(h, 'thousandths')} = ${A}`, `The number is ${A}`] };
      },
      'wrong-column-name': (r) => {
        const ds = digits(r, 4), X = fd(+ds.join(''), 3), p = r.int(1, 3), w = r.pick([1, 2, 3].filter((v) => v !== p)), d = ds[p], O = ['', '1st', '2nd', '3rd'];
        return { q: `What is the value of the ${d} in ${X}?`, lines: [maybe(r, `The ${d} is in the ${O[p]} place after the point`), [`The ${O[p]} place after the point is ${COL[w]}`], maybe(r, `So there ${d === 1 ? 'is' : 'are'} ${pl(d, COL[w])}`), `The value is ${dn(d * 10 ** (3 - w), 3)}`], got: dn(d * 10 ** (3 - w), 3), a: dn(d * 10 ** (3 - p), 3), why: 'After the point the columns are tenths, hundredths, then thousandths.', fix: [`The ${O[p]} place after the point is ${COL[p]}`, `The value is ${dn(d * 10 ** (3 - p), 3)}`] };
      },
      'did-not-carry': (r) => {
        const w = r.int(1, 9), t = r.int(1, 8), u = r.int(1, 9), V = w * 1000 + t * 100 + 90 + u, g = `${w}.${t}0${u}`, a = fd(V + 10, 3);
        return { q: `What is 0.01 more than ${fd(V, 3)}?`, lines: [maybe(r, '0.01 is 1 hundredth'), '9 hundredths + 1 hundredth = 10 hundredths', maybe(r, 'So the hundredths digit becomes 0'), [`The tenths digit stays as ${t}`], `The answer is ${g}`], got: g, a, why: `10 hundredths make 1 tenth, so the tenths go up from ${t} to ${t + 1}.`, fix: [`The tenths digit becomes ${t + 1}`, `The answer is ${a}`] };
      },
      'counted-zeros': (r) => {
        const N = r.int(1, 9), k = r.int(1, 3), P = 10 ** k, z = `${k} zero${k === 1 ? '' : 's'}`, g = '0.' + '0'.repeat(k) + N, a = dn(N, k);
        return { q: `Write {${N}|${big(P)}} as a decimal.`, lines: [maybe(r, `${big(P)} has ${z}`), maybe(r, `${N} is less than ${big(P)}, so the answer is less than 1`), [`So the decimal has ${z} after the point, before the ${N}`], `{${N}|${big(P)}} = ${g}`], got: g, a, why: `The ${N} belongs in the ${COL[k]} column. That is place ${k} after the point.`, fix: [`${pl(N, COL[k])}: the ${N} goes in place ${k} after the point`, `{${N}|${big(P)}} = ${a}`] };
      },
    },
  });

  /* ---------- 6.13.03 Rounding to decimal places ---------- */
  play('6.13.03', {
    quick: {
      'up-or-down': (r) => {
        const k = r.pick([3, 4]), j = r.int(1, k - 1), M = nz10(r, 10 ** k, 10 ** (k + 1) - 1), R = rdp(M, k, j); if (R.s.endsWith('0') || R.lo.endsWith('0')) return null;
        const o = R.s === R.lo ? R.hi : R.lo, x = two(r, R.s, [['rounded-the-wrong-way', o, `The next digit is ${R.nx}. ${ud(R.nx)}`], ['wrong-number-of-places', rdp(M, k, j + 1 < k ? j + 1 : j - 1).s, `This does not have ${dps(j)}.`], ['wrong-number-of-places', rdp(M, k, j - 1).s, `This does not have ${dps(j)}.`]]);
        return x && { q: `Round ${fd(M, k)} to ${dps(j)}.`, a: R.s, x, why: `Keep ${dps(j)}. The next digit is ${R.nx}. ${ud(R.nx)}` };
      },
      'decider-is-a-four': (r) => {
        const j = r.pick([1, 2]), H = j === 1 ? r.int(11, 98) : r.int(101, 989), t = r.int(5, 9), M = H * 100 + 40 + t, k = j + 2; if (H % 10 === 9 || H % 10 === 0) return null;
        return { q: `Round ${fd(M, k)} to ${dps(j)}.`, a: fd(H, j), x: [['rounded-twice', fd(H + 1, j), `Look only at the digit after the ${j === 1 ? '1st' : '2nd'} decimal place. It is 4, so do not round up.`], ['one-place-too-many', fd(H * 10 + 5, j + 1), `This has ${dps(j + 1)}. Keep only ${j}.`]], why: `The decider digit is 4, so do not round up. The ${t} after it does not matter.` };
      },
      'nine-rounds-up': (r) => {
        const w = r.int(1, 19), u = r.int(5, 9), a = `${w + 1}.0`;
        return { q: `Round ${w}.9${u} to 1 decimal place.`, form: true, a, x: two(r, a, [['wrote-ten-tenths', `${w}.10`, `10 tenths make 1 unit, so the ${w} becomes ${w + 1}.`], ['did-not-carry', `${w}.0`, `${w}.9${u} is close to ${w + 1}, not to ${w}. Add the extra 1 to the units.`], ['did-not-round-up', `${w}.9`, `The next digit is ${u}. ${ud(u)}`], ['left-out-the-zero', `${w + 1}`, `1 decimal place is needed, so keep the zero.`]]), why: `The 9 tenths go up to 10 tenths, which is 1 unit. Keep the zero to show 1 decimal place.` };
      },
      'keep-the-end-zero': (r) => {
        const w = r.int(1, 9), t = r.int(1, 8), up = r.chance(0.5), u = up ? r.int(5, 9) : r.int(1, 4), M = up ? (w * 10 + t) * 100 + 90 + u : (w * 10 + t) * 100 + u, R = rdp(M, 3, 2);
        return { q: `Round ${fd(M, 3)} to 2 decimal places.`, form: true, a: R.s, x: [['left-out-the-zero', R.s.slice(0, -1), 'This has only 1 decimal place. Keep the zero to show 2.'], ['rounded-the-wrong-way', up ? R.lo : R.hi, `The next digit is ${u}. ${ud(u)}`]], why: `The next digit is ${u}. ${ud(u)} Keep the zero to show 2 decimal places.` };
      },
      'zero-in-the-middle': (r) => {
        const w = r.int(1, 9), h = r.int(1, 8), M = w * 10000 + h * 100 + nz10(r, 11, 99), R = rdp(M, 4, 2), o = R.s === R.lo ? R.hi : R.lo;
        return { q: `Round ${fd(M, 4)} to 2 decimal places.`, a: R.s, x: two(r, R.s, [['lost-the-zero', R.s.replace('.0', '.'), 'The 0 tenths must stay. It keeps the other digits in the right columns.'], ['rounded-the-wrong-way', o, `The next digit is ${R.nx}. ${ud(R.nx)}`], ['did-not-count-the-zero', rdp(M, 4, 3).s, 'This has 3 decimal places. The 0 after the point counts as one of them.']]), why: `Keep ${R.lo}, then look at the next digit. ${ud(R.nx)}` };
      },
      'nearest-whole-number': (r) => {
        const M = nz10(r, 11001, 98999), R = rdp(M, 3, 0), ten = String(Math.round(M / 10000) * 10);
        return { q: `Round ${fd(M, 3)} to the nearest whole number.`, a: R.s, x: two(r, R.s, [['rounded-the-wrong-way', R.s === R.lo ? R.hi : R.lo, `The first digit after the point is ${R.nx}. ${ud(R.nx)}`], ['rounded-to-ten', ten, 'This is the nearest 10, not the nearest whole number.'], ['kept-a-decimal', rdp(M, 3, 1).s, 'This has 1 decimal place. A whole number has none.']]), why: `The first digit after the point is ${R.nx}. ${ud(R.nx)}` };
      },
      'smallest-and-largest': (r) => {
        const V = nz10(r, 111, 989), A = V * 10, lo = r.chance(0.5), t = fd(V, 2), a = fd(lo ? A - 5 : A + 4, 3);
        const x = lo ? [['started-at-the-number', fd(A, 3), `Some smaller numbers also round up to ${t}, such as ${fd(A - 3, 3)}.`], ['missed-the-five', fd(A - 4, 3), `${fd(A - 5, 3)} is smaller, and it also rounds up to ${t}.`], ['too-small', fd(A - 9, 3), `This rounds down to ${fd(V - 1, 2)}.`]]
          : [['went-up-to-the-five', fd(A + 5, 3), `This rounds up to ${fd(V + 1, 2)}. The last digit must be 4 or less.`], ['went-up-to-nine', fd(A + 9, 3), `This rounds up to ${fd(V + 1, 2)}.`], ['stopped-too-early', fd(A + 3, 3), `${fd(A + 4, 3)} is larger, and it also rounds to ${t}.`]];
        return { q: `A number with 3 decimal places rounds to ${t}.\nWhat is the ${lo ? 'smallest' : 'largest'} it could be?`, a, x: two(r, a, x), why: lo ? `${a} rounds up to ${t}, but ${fd(A - 6, 3)} rounds down to ${fd(V - 1, 2)}.` : `${a} rounds down to ${t}, but ${fd(A + 5, 3)} rounds up to ${fd(V + 1, 2)}.` };
      },
    },
    spot: {
      'rounded-twice': (r) => {
        const H = r.int(11, 98), t = r.int(5, 9), M = H * 100 + 40 + t; if (H % 10 === 9 || H % 10 === 0) return null;
        return { q: `Round ${fd(M, 3)} to 1 decimal place.`, lines: [`${fd(M, 3)} to 2 decimal places is ${fd(H * 10 + 5, 2)}`, maybe(r, `${fd(H * 10 + 5, 2)} to 1 decimal place is ${fd(H + 1, 1)}`), [`So ${fd(M, 3)} is closer to ${fd(H + 1, 1)} than to ${fd(H, 1)}`], `The answer is ${fd(H + 1, 1)}`], got: `is ${fd(H + 1, 1)}`, a: `is ${fd(H, 1)}`, why: 'Round only once. The decider digit is the 4, so do not round up.', fix: ['The decider digit is 4, so do not round up', `The answer is ${fd(H, 1)}`] };
      },
      'nine-did-not-carry': (r) => {
        const w = r.int(1, 19), u = r.int(5, 9), g = `${w}.10`, a = `${w + 1}.0`;
        return { q: `Round ${w}.9${u} to 1 decimal place.`, lines: [maybe(r, `The decider digit is ${u}`), 'The 9 tenths round up to 10 tenths', [`${pl(w, 'units')} and 10 tenths = ${g}`], maybe(r, `${w}.9${u} has been rounded up`), `The answer is ${g}`], got: g, a, why: `10 tenths make 1 unit, so the ${w} becomes ${w + 1}.`, fix: [`${pl(w, 'units')} and 10 tenths = ${a}`, `The answer is ${a}`] };
      },
      'wrong-decider': (r) => {
        const j = r.pick([1, 2]), M = nz10(r, 10001, 99999), k = 4, R = rdp(M, k, j), last = M % 10; if ((last >= 5) === (R.nx >= 5) || last === R.nx) return null; const g = last >= 5 ? R.hi : R.lo; if (g.endsWith('0') || R.s.endsWith('0')) return null;
        return { q: `Round ${fd(M, k)} to ${dps(j)}.`, lines: [maybe(r, `The digits to keep are ${R.lo}`), [`The decider digit is the ${last}`], ud(last).replace('.', ''), `The answer is ${g}`], got: `is ${g}`, a: `is ${R.s}`, why: `The decider is the next digit after the ${j === 1 ? '1st' : '2nd'} decimal place, not the last digit.`, fix: [`The decider digit is the ${R.nx}`, ud(R.nx).replace('.', ''), `The answer is ${R.s}`] };
      },
      'lost-the-zero': (r) => {
        const w = r.int(1, 9), h = r.int(1, 8), M = w * 10000 + h * 100 + nz10(r, 11, 99), R = rdp(M, 4, 2), g = R.s.replace('.0', '.');
        return { q: `Round ${fd(M, 4)} to 2 decimal places.`, lines: [maybe(r, `The digits to keep are ${R.lo}`), `The decider digit is ${R.nx}`, ud(R.nx).replace('.', ''), [`The answer is ${g}`]], got: g, a: R.s, why: 'The 0 in the tenths column was left out. It has to stay.', fix: ['Keep the 0 in the tenths column', `The answer is ${R.s}`] };
      },
      'took-one-off': (r) => {
        const j = r.pick([1, 2]), k = j + 1, H = nz10(r, j === 1 ? 12 : 112, j === 1 ? 98 : 989), u = r.int(1, 4), d = H % 10; if (d < 2) return null;
        return { q: `Round ${fd(H * 10 + u, k)} to ${dps(j)}.`, lines: [maybe(r, `The digits to keep are ${fd(H, j)}`), maybe(r, `The decider digit is ${u}`), [`${u} is 4 or less, so the ${d} becomes ${d - 1}`], `The answer is ${fd(H - 1, j)}`], got: `is ${fd(H - 1, j)}`, a: `is ${fd(H, j)}`, why: `Rounding down does not change the digit. The ${d} stays the same.`, fix: [`${u} is 4 or less, so the ${d} stays the same`, `The answer is ${fd(H, j)}`] };
      },
    },
  });

  /* ---------- 6.13.04 Estimating with rounded decimals ---------- */
  /** a 1 d.p. number near the whole number w; dir −1 just under, 1 just over */
  const by = (r, w, dir) => { const v = w * 10 + dir * r.int(1, 4); return { v, s: dn(v, 1), w, up: dir < 0 }; };
  play('6.13.04', {
    quick: {
      'estimate-a-product': (r) => {
        const A = by(r, r.int(3, 9), r.sign()), B = by(r, r.int(3, 9), r.sign()), fl = (o) => Math.floor(o.v / 10), e = A.w * B.w, a = `About ${e}`;
        const x = two(r, a, [['always-rounded-down', `About ${fl(A) * fl(B)}`, `This uses ${fl(A)} × ${fl(B)}. Round each number to the nearest whole number.`], ['always-rounded-up', `About ${(fl(A) + 1) * (fl(B) + 1)}`, `This uses ${fl(A) + 1} × ${fl(B) + 1}. Round each number to the nearest whole number.`], ['added', `About ${A.w + B.w}`, `This adds ${A.w} and ${B.w}. The question is a multiplication.`]]);
        return x && { q: `Estimate ${A.s} × ${B.s} by rounding to whole numbers.`, a, x, why: `${A.s} ≈ ${A.w} and ${B.s} ≈ ${B.w}. ${A.w} × ${B.w} = ${e}.` };
      },
      'choose-the-sensible-answer': (r) => {
        const A = by(r, r.int(2, 9), r.sign()), B = by(r, r.int(2, 9), r.sign()), M = A.v * B.v, a = dn(M, 2), est = A.w * B.w;
        return { q: `Use an estimate to choose the correct answer.\n${A.s} × ${B.s}`, a, x: two(r, a, [['ten-times-too-big', dn(M, 1), `The estimate is ${A.w} × ${B.w} = ${est}. This is about 10 times too big.`], ['ten-times-too-small', dn(M, 3), `The estimate is ${A.w} × ${B.w} = ${est}. This is about 10 times too small.`], r.chance(0.5) ? ['a-hundred-times-too-big', big(M), `The estimate is ${A.w} × ${B.w} = ${est}. This is about 100 times too big.`] : ['a-hundred-times-too-small', dn(M, 4), `The estimate is ${A.w} × ${B.w} = ${est}. This is about 100 times too small.`]]), why: `${A.w} × ${B.w} = ${est}, and ${a} is close to ${est}.` };
      },
      'bigger-or-smaller-estimate': (r) => {
        const more = r.chance(0.5), P = (d1, d2) => { const A = by(r, r.int(3, 9), d1), B = by(r, r.int(3, 9), d2); return `${A.s} × ${B.s} ≈ ${A.w} × ${B.w}`; }, d = more ? -1 : 1, m = r.sign();
        return { q: `Which estimate must be ${more ? 'bigger' : 'smaller'} than the exact answer?`, a: P(d, d), x: [['both-the-other-way', P(-d, -d), `Both numbers were rounded ${more ? 'down' : 'up'}, so this estimate is ${more ? 'smaller' : 'bigger'}.`], ['one-up-one-down', P(m, -m), 'One number was rounded up and one down, so you cannot be sure.']], why: `Both numbers were rounded ${more ? 'up' : 'down'}, so the estimate is ${more ? 'bigger' : 'smaller'}.` };
      },
      'number-close-to-a-half': (r) => {
        const s = r.pick([46, 47, 48, 49, 51, 52, 53, 54]), W = 2 * r.int(4, 24), W1 = by(r, W, r.sign()), div = r.chance(0.6), a = `About ${div ? W * 2 : W / 2}`;
        const x = two(r, a, [['rounded-to-one', `About ${W}`, `This uses 1 for 0.${s}. That is about twice as big as it should be.`], div ? ['halved-instead', `About ${W / 2}`, `There are 2 halves in every 1, so dividing by 0.5 makes the number bigger.`] : s < 50 && r.chance(0.7) ? ['rounded-to-zero', 'About 0', `This uses 0 for 0.${s}. That is not close enough to be useful.`] : ['doubled-instead', `About ${W * 2}`, 'Multiplying by 0.5 halves the number.']]);
        return { q: `Which is the best estimate for ${div ? `${W1.s} ÷ 0.${s}` : `0.${s} × ${W1.s}`}?`, a, x, why: `Round 0.${s} to 0.5, not to a whole number. ${div ? `${W} ÷ 0.5 = ${W * 2}` : `0.5 × ${W} = ${W / 2}`}.` };
      },
      'estimate-a-cost': (r) => {
        const k = r.int(3, 9), P = r.int(3, 12), v = P * 100 + r.sign() * r.int(3, 45), lo = Math.floor(v / 100), e = k * P, a = `About £${e}`, it = r.pick(['books', 'plants', 'tickets', 'paint sets']), nm = r.name();
        return { q: `${nm} buys ${k} ${it} at ${pound(v)} each.\nEstimate the total cost using the nearest pound.`, a, x: two(r, a, [['rounded-the-wrong-way', `About £${k * (P === lo ? lo + 1 : lo)}`, `${pound(v)} is closer to £${P} than to £${P === lo ? lo + 1 : lo}.`], ['found-one-only', `About £${P}`, `This is about the cost of 1. ${nm} buys ${k}.`], ['added', `About £${k + P}`, `This adds ${k} and ${P}. Multiply to find the cost of ${k}.`]]), why: `${pound(v)} ≈ £${P}. ${k} × £${P} = £${e}.` };
      },
      'multiply-and-divide': (r) => {
        const a = r.int(3, 9), b = r.int(2, 9), c = r.int(2, 6), e = (a * b) / c; if (!Number.isInteger(e) || a === c || b === c || e < 2) return null; const A = by(r, a, r.sign()), B = by(r, b, r.sign()), C = by(r, c, r.sign());
        const lo = ((a - 1) * b) / c, sw = (a * c) / b, x = two(r, `About ${e}`, [['missed-the-division', `About ${a * b}`, `This is only ${a} × ${b}. You still need to divide by ${c}.`], ['added', `About ${a + b - c}`, `This adds and subtracts. The question multiplies and divides.`], ...(A.up && Number.isInteger(lo) ? [['rounded-down', `About ${lo}`, `${A.s} is closer to ${a} than to ${a - 1}.`]] : []), ...(Number.isInteger(sw) ? [['mixed-up-the-signs', `About ${sw}`, `This is ${a} × ${c} ÷ ${b}. Multiply by ${b} and divide by ${c}.`]] : [])]);
        return x && { q: `Estimate ${A.s} × ${B.s} ÷ ${C.s} by rounding to whole numbers.`, a: `About ${e}`, x, why: `${a} × ${b} ÷ ${c} = ${a * b} ÷ ${c} = ${e}.` };
      },
    },
    spot: {
      'cut-off-the-decimal': (r) => {
        const A = by(r, r.int(3, 9), -1), B = by(r, r.int(2, 9), 1), f = r.chance(0.5), g = (A.w - 1) * B.w, L = [[`${A.s} ≈ ${A.w - 1}`], `${B.s} ≈ ${B.w}`];
        return { q: `Estimate ${f ? A.s : B.s} × ${f ? B.s : A.s} by rounding to whole numbers.`, lines: [...(f ? L : [L[1], L[0]]), `${f ? A.w - 1 : B.w} × ${f ? B.w : A.w - 1} = ${g}`, `The estimate is ${g}`], got: `is ${g}`, a: `is ${A.w * B.w}`, why: `${A.s} is closer to ${A.w} than to ${A.w - 1}.`, fix: [`${A.s} ≈ ${A.w}`, `${f ? A.w : B.w} × ${f ? B.w : A.w} = ${A.w * B.w}`, `The estimate is ${A.w * B.w}`] };
      },
      'always-rounded-up': (r) => {
        const A = by(r, r.int(2, 8), 1), B = by(r, r.int(3, 9), -1), f = r.chance(0.5), g = A.w + 1 + B.w, L = [[`${A.s} ≈ ${A.w + 1}`], `${B.s} ≈ ${B.w}`];
        return { q: `Estimate ${f ? A.s : B.s} + ${f ? B.s : A.s} by rounding to whole numbers.`, lines: [...(f ? L : [L[1], L[0]]), `${f ? A.w + 1 : B.w} + ${f ? B.w : A.w + 1} = ${g}`, maybe(r, `The estimate is ${g}`)], got: String(g), a: String(g - 1), why: `${A.s} is closer to ${A.w} than to ${A.w + 1}.`, fix: [`${A.s} ≈ ${A.w}`, `${f ? A.w : B.w} + ${f ? B.w : A.w} = ${g - 1}`] };
      },
      'dividing-by-a-half': (r) => {
        const s = r.pick([46, 47, 48, 49, 51, 52, 53, 54]), W = 2 * r.int(4, 24), X = by(r, W, r.sign());
        return { q: `Estimate ${X.s} ÷ 0.${s}.`, lines: [maybe(r, `${X.s} ≈ ${W}`), `0.${s} ≈ 0.5`, maybe(r, `Now work out ${W} ÷ 0.5`), [`${W} ÷ 0.5 = ${W / 2}`], maybe(r, `The estimate is ${W / 2}`)], got: String(W / 2), a: String(W * 2), why: `There are 2 halves in every 1. Dividing by 0.5 is the same as × 2.`, fix: [`${W} ÷ 0.5 = ${W * 2}`, `The estimate is ${W * 2}`] };
      },
      'wrong-check': (r) => {
        const A = by(r, r.int(3, 9), r.sign()), B = by(r, r.int(3, 9), r.sign()), hi = r.chance(0.5), M = A.v * B.v, d = dn(M, hi ? 1 : 3), e = A.w * B.w;
        return { q: `A calculator shows ${d} for ${A.s} × ${B.s}. Is this sensible?`, lines: [maybe(r, `${A.s} ≈ ${A.w} and ${B.s} ≈ ${B.w}`), `${A.w} × ${B.w} = ${e}`, [`${d} is close to ${e}`], 'Yes, it is sensible'], got: 'Yes, it is sensible', a: 'No, it is not sensible', why: `${d} is about 10 times too ${hi ? 'big' : 'small'}.`, fix: [`${d} is about 10 times ${hi ? 'bigger' : 'smaller'} than ${e}`, 'No, it is not sensible'] };
      },
      'wrong-direction': (r) => {
        const up = r.chance(0.5), A = by(r, r.int(3, 9), up ? -1 : 1), B = by(r, r.int(3, 9), up ? -1 : 1), g = up ? 'smaller' : 'bigger', a = up ? 'bigger' : 'smaller'; if (A.w === B.w) return null;
        return { q: `${A.w} × ${B.w} is an estimate for ${A.s} × ${B.s}. Is the estimate bigger or smaller than the exact answer?`, lines: [maybe(r, `${A.s} ≈ ${A.w}`), maybe(r, `${B.s} ≈ ${B.w}`), [`${A.w} and ${B.w} are both ${g} than the exact numbers`], `The estimate is ${g} than the exact answer`], got: `is ${g}`, a: `is ${a}`, why: `${A.w} is ${a} than ${A.s}, and ${B.w} is ${a} than ${B.s}.`, fix: [`${A.w} and ${B.w} are both ${a} than the exact numbers`, `The estimate is ${a} than the exact answer`] };
      },
    },
  });

  /* ---------- 6.13.05 Rounding to significant figures ---------- */
  play('6.13.05', {
    quick: {
      'big-number': (r) => {
        const L = r.pick([4, 5]), M = nz10(r, 10 ** (L - 1), 10 ** L - 1), s = r.pick([1, 2]), R = rsf(M, 0, s), dg = String(M); if (dg.slice(0, 3).includes('0') || R.R % 10 === 0) return null;
        return { q: `Round ${big(M)} to ${sfs(s)}.`, a: R.s, x: two(r, R.s, [['left-out-the-zeros', String(R.R), `This is much too small. Fill with zeros to keep the size of the number.`], ['rounded-the-wrong-way', R.s === R.lo ? R.hi : R.lo, `The next digit is ${R.nx}. ${ud(R.nx)}`], ['one-figure-too-many', rsf(M, 0, s + 1).s, `This is rounded to ${sfs(s + 1)}.`]]), why: `The next digit is ${R.nx}. ${ud(R.nx)} Then fill with zeros.` };
      },
      'zeros-at-the-front': (r) => {
        const M = nz10(r, 111, 989), z = r.pick([1, 2]), e = -3 - z, s = r.pick([1, 2]), R = rsf(M, e, s); if (String(M).includes('0') || R.R % 10 === 0) return null;
        const o = R.s === R.lo ? R.hi : R.lo, dp = rdp(M, 3 + z, s).s;
        return { q: `Round ${show(M, e)} to ${sfs(s)}.`, a: R.s, x: two(r, R.s, [['counted-the-front-zeros', dp, `This is ${dps(s)}. Start counting at the ${String(M)[0]}, not at the zeros.`], ['rounded-the-wrong-way', o, `The next digit is ${R.nx}. ${ud(R.nx)}`], ['moved-the-digits', sfOf(R.R, e + 3 - s + 1, s), 'This is about 10 times too big. Keep the zeros at the front.']]), why: `The first significant figure is the ${String(M)[0]}. The next digit after the ones you keep is ${R.nx}. ${ud(R.nx)}` };
      },
      'zero-in-the-middle': (r) => {
        const w = r.int(1, 9), h = r.int(1, 9), t = r.int(1, 9), M = w * 1000 + h * 10 + t, R = rsf(M, -3, 2);
        return { q: `Round ${show(M, -3)} to 2 significant figures.`, form: true, a: R.s, x: two(r, R.s, [['used-decimal-places', rdp(M, 3, 2).s, `This is 2 decimal places. The ${w} and the 0 are the first 2 significant figures.`], ['one-figure-only', String(w), 'This shows only 1 significant figure. The 0 after the point is the 2nd one.'], ['rounded-the-wrong-way', R.s === R.lo ? R.hi : R.lo, `The next digit is ${R.nx}. ${ud(R.nx)}`]]), why: `The 0 between other digits counts. Keep ${w}.0, then look at the ${h}. ${ud(h)}` };
      },
      'nine-rounds-up': (r) => {
        const f = r.int(1, 8), M = f * 1000 + 900 + r.int(5, 9) * 10 + r.int(1, 9), big1 = r.chance(0.6), e = big1 ? 0 : -3, a = big1 ? big((f + 1) * 1000) : `${f + 1}.0`;
        return { q: `Round ${show(M, e)} to 2 significant figures.`, form: true, a, x: two(r, a, big1 ? [['did-not-round-up', big(f * 1000 + 900), `The next digit is ${Math.floor(M / 10) % 10}, which is 5 or more, so round up.`], ['left-out-the-zeros', String((f + 1) * 10), 'This is much too small. Fill with zeros to keep the size.'], ['did-not-carry', big(f * 1000), `${big(M)} is close to ${big((f + 1) * 1000)}. Add the extra 1 to the ${f}.`]] : [['did-not-round-up', `${f}.9`, `The next digit is ${Math.floor(M / 10) % 10}, which is 5 or more, so round up.`], ['left-out-the-zero', String(f + 1), 'This shows only 1 significant figure. Keep the zero.'], ['did-not-carry', `${f}.0`, `${show(M, e)} is close to ${f + 1}. Add the extra 1 to the ${f}.`]]), why: `The next digit is ${Math.floor(M / 10) % 10}, so round up. ${f}9 becomes ${f + 1}0, so the answer is ${a}.` };
      },
      'which-digit-decides': (r) => {
        const ds = digits(r, 4), M = +ds.join(''), e = r.pick([0, 0, -2, -5, -6]), s = r.pick([1, 2, 2]);
        const x = two(r, `The ${ds[s]}`, [['chose-the-last-digit-kept', `The ${ds[s - 1]}`, `You keep the ${ds[s - 1]}. The digit after it decides.`], ['one-digit-too-far', `The ${ds[s + 1]}`, `This is one digit too far to the right.`], ...(s === 1 ? [['chose-the-last-digit', `The ${ds[3]}`, 'Look only at the digit just after the ones you keep.']] : [['counted-from-the-wrong-place', `The ${ds[0]}`, `The ${ds[0]} is the 1st significant figure.`]])]);
        return { q: `You want to round ${show(M, e)} to ${sfs(s)}.\nWhich digit tells you whether to round up?`, a: `The ${ds[s]}`, x, why: `The digit${s === 1 ? '' : 's'} to keep ${s === 1 ? 'is' : 'are'} ${s === 1 ? ds[0] : `${ds[0]} and ${ds[1]}`}. The next digit is ${ds[s]}.` };
      },
      'decimal-places-or-figures': (r) => {
        const M = nz10(r, 111, 949), R = rsf(M, -4, 1), D = rdp(M, 4, 1), dp = r.chance(0.5); if (Math.floor(M / 100) === 9) return null; const o = D.s === D.lo ? D.hi : D.lo, a = dp ? D.s : R.s;
        return { q: `Round ${show(M, -4)} to 1 ${dp ? 'decimal place' : 'significant figure'}.`, a, x: two(r, a, dp ? [['used-significant-figures', R.s, 'This is 1 significant figure. For 1 decimal place, keep 1 digit after the point.'], ['rounded-the-wrong-way', o, `The next digit is ${D.nx}. ${ud(D.nx)}`]] : [['used-decimal-places', D.s, `This is 1 decimal place. The first significant figure is the ${String(M)[0]}.`], ['rounded-the-wrong-way', R.s === R.lo ? R.hi : R.lo, `The next digit is ${R.nx}. ${ud(R.nx)}`]]), why: dp ? `Keep 1 digit after the point. The next digit is ${D.nx}. ${ud(D.nx)}` : `The first significant figure is the ${String(M)[0]}. The next digit is ${R.nx}. ${ud(R.nx)}` };
      },
      'smallest-and-largest': (r) => {
        const d = r.int(2, 9), U = 10 ** r.int(1, 3), T = d * U, lo = r.chance(0.5), a = big(lo ? T - U / 2 : T + U / 2 - 1);
        const x = two(r, a, lo ? [['missed-the-halfway-number', big(T - U / 2 + 1), `${big(T - U / 2)} is smaller, and it also rounds up to ${big(T)}.`], ['started-at-the-number', big(T), `Some smaller numbers also round up to ${big(T)}, such as ${big(T - 1)}.`], ['went-too-far', big(T - U + 1), `This rounds down to ${big(T - U)}.`]] : [['included-the-halfway-number', big(T + U / 2), `This rounds up to ${big(T + U)}.`], ['went-too-far', big(T + U - 1), `This rounds up to ${big(T + U)}.`], ['stopped-too-early', big(T), `Some larger numbers also round to ${big(T)}, such as ${big(T + 1)}.`]]);
        return x && { q: `A whole number rounds to ${big(T)} to 1 significant figure.\nWhat is the ${lo ? 'smallest' : 'largest'} it could be?`, a, x, why: lo ? `${a} is halfway, so it rounds up to ${big(T)}. ${big(T - U / 2 - 1)} rounds down.` : `${a} rounds down to ${big(T)}. ${big(T + U / 2)} is halfway, so it rounds up.` };
      },
    },
    spot: {
      'left-out-the-zeros': (r) => {
        const L = r.pick([4, 5]), M = nz10(r, 10 ** (L - 1), 10 ** L - 1), R = rsf(M, 0, 2), g = String(R.R), dg = String(M); if (dg.slice(0, 3).includes('0') || R.R % 10 === 0) return null;
        return { q: `Round ${big(M)} to 2 significant figures.`, lines: [maybe(r, `The first 2 significant figures are ${dg[0]} and ${dg[1]}`), `The next digit is ${R.nx}`, maybe(r, ud(R.nx).replace('.', '')), [`${big(M)} ≈ ${g}`]], got: `≈ ${g}`, a: `≈ ${R.s}`, why: `${g} is much too small. The other digits must be replaced by zeros.`, fix: ['Fill with zeros to keep the size', `${big(M)} ≈ ${R.s}`] };
      },
      'counted-a-front-zero': (r) => {
        const M = nz10(r, 111, 989), R = rsf(M, -4, 2), W = rsf(M, -4, 1), dg = String(M); if (dg.includes('0') || R.R % 10 === 0 || W.s.endsWith('10')) return null; if (W.R > 9) return null;
        return { q: `Round ${show(M, -4)} to 2 significant figures.`, lines: [[`The first 2 significant figures are 0 and ${dg[0]}`], `The next digit is ${dg[1]}`, maybe(r, ud(+dg[1]).replace('.', '')), `The answer is ${W.s}`], got: `is ${W.s}`, a: `is ${R.s}`, why: `Zeros at the front do not count. The first significant figure is the ${dg[0]}.`, fix: [`The first 2 significant figures are ${dg[0]} and ${dg[1]}`, `The next digit is ${dg[2]}`, `The answer is ${R.s}`] };
      },
      'used-decimal-places': (r) => {
        const M = nz10(r, 111, 949), R = rsf(M, -4, 1), D = rdp(M, 4, 1); if (Math.floor(M / 100) === 9) return null;
        return { q: `Round ${show(M, -4)} to 1 significant figure.`, lines: [['1 significant figure means 1 digit after the point'], maybe(r, `The next digit is ${D.nx}`), ud(D.nx).replace('.', ''), `The answer is ${D.s}`], got: `is ${D.s}`, a: `is ${R.s}`, why: `This is 1 decimal place. The first significant figure is the ${String(M)[0]}.`, fix: [`The first significant figure is the ${String(M)[0]}`, `The next digit is ${R.nx}`, `The answer is ${R.s}`] };
      },
      'nine-did-not-carry': (r) => {
        const f = r.int(1, 8), t = r.int(5, 9), M = f * 1000 + 900 + t * 10 + r.int(1, 9), g = big(f * 1000), a = big((f + 1) * 1000);
        return { q: `Round ${big(M)} to 2 significant figures.`, lines: [maybe(r, `The first 2 significant figures are ${f} and 9`), `The next digit is ${t}, so round the 9 up`, maybe(r, 'The 9 becomes 10, so write 0'), [`The ${f} stays the same`], `The answer is ${g}`], got: `is ${g}`, a: `is ${a}`, why: `When the 9 becomes 10, 1 is carried. The ${f} becomes ${f + 1}.`, fix: [`The ${f} becomes ${f + 1}`, `The answer is ${a}`] };
      },
      'skipped-the-middle-zero': (r) => {
        const w = r.int(1, 9), h = r.int(1, 8), t = r.int(1, 9), M = w * 1000 + h * 10 + t, R = rsf(M, -3, 2), g = rdp(M, 3, 2).s;
        return { q: `Round ${show(M, -3)} to 2 significant figures.`, lines: [maybe(r, `The first significant figure is the ${w}`), [`The second significant figure is the ${h}`], `The next digit is ${t}`, maybe(r, ud(t).replace('.', '')), `The answer is ${g}`], got: `is ${g}`, a: `is ${R.s}`, why: `A zero between other digits counts. The second significant figure is the 0.`, fix: ['The second significant figure is the 0', `The next digit is ${h}`, `The answer is ${R.s}`] };
      },
    },
  });

  /* ---------- 6.13.06 Estimating with significant figures ---------- */
  const about = (v) => `About ${big(F.round(v, 6))}`;
  /** a × 10^ka ÷ (d ÷ 10), with a whole-number answer */
  const byTenths = (r) => { const a = r.int(2, 9), ka = r.pick([1, 2]), d = r.pick([2, 3, 4, 5, 6, 8]), N = a * 10 ** ka, q = (N * 10) / d; return Number.isInteger(q) && a !== d ? { A: near(r, a, ka), D: near(r, d, -1), N, d, q } : null; };
  play('6.13.06', {
    quick: {
      'estimate-a-product': (r) => {
        const a = r.int(2, 9), b = r.int(2, 9), ka = r.pick([1, 2]), kb = r.pick([1, 1, 2]), A = near(r, a, ka), B = near(r, b, kb), e = a * b * 10 ** (ka + kb), x = `${big(a * 10 ** ka)} × ${big(b * 10 ** kb)}`;
        return { q: `Estimate ${A.s} × ${B.s} by rounding to 1 significant figure.`, a: about(e), x: two(r, about(e), [['one-zero-too-few', about(e / 10), `This is 10 times too small. Count the zeros in ${x}.`], ['one-zero-too-many', about(e * 10), `This is 10 times too big. Count the zeros in ${x}.`], ['lost-the-size', about(a * b), `This is ${a} × ${b}. Use ${x}.`]]), why: `${x} = ${big(e)}.` };
      },
      'divide-by-less-than-one': (r) => {
        const o = byTenths(r); if (!o) return null; const a = about(o.q);
        return { q: `Estimate ${o.A.s} ÷ ${o.D.s} by rounding to 1 significant figure.`, a, x: two(r, a, [['multiplied-instead', about((o.N * o.d) / 10), `This is ${big(o.N)} × 0.${o.d}. Dividing by a number less than 1 makes it bigger.`], ['ignored-the-decimal-point', about(o.q / 10), `This is ${big(o.N)} ÷ ${o.d}. The divisor is 0.${o.d}, so the answer is 10 times bigger.`], ['ten-times-too-big', about(o.q * 10), `This is ${big(o.N)} ÷ 0.0${o.d}. The divisor is 0.${o.d}.`]]), why: `${big(o.N)} ÷ 0.${o.d} is the same as ${big(o.N * 10)} ÷ ${o.d} = ${big(o.q)}.` };
      },
      'choose-the-sensible-answer': (r) => {
        const a = r.int(2, 9), b = r.int(2, 9), ka = r.int(0, 2), kb = r.int(-1, 1), A = near(r, a, ka), B = near(r, b, kb), M = A.M * B.M, E = A.e + B.e, est = `${v1(a, ka)} × ${v1(b, kb)} = ${show(a * b, ka + kb)}`, g = show(M, E); if (ka + kb < 0) return null;
        return { q: `Use an estimate to choose the correct answer.\n${A.s} × ${B.s}`, a: g, x: two(r, g, [['ten-times-too-big', show(M, E + 1), `The estimate is ${est}. This is about 10 times too big.`], ['ten-times-too-small', show(M, E - 1), `The estimate is ${est}. This is about 10 times too small.`], r.chance(0.5) ? ['a-hundred-times-too-big', show(M, E + 2), `The estimate is ${est}. This is about 100 times too big.`] : ['a-hundred-times-too-small', show(M, E - 2), `The estimate is ${est}. This is about 100 times too small.`]]), why: `The estimate is ${est}. ${g} is close to this.` };
      },
      'estimate-a-fraction': (r) => {
        const a = r.int(2, 9), ka = r.int(1, 2), b = r.int(2, 9), c = r.int(2, 8), N = a * 10 ** ka, e = (N * b) / c; if (!Number.isInteger(e) || b === c || String(e).replace(/0+$/, '').length > 2) return null;
        const A = near(r, a, ka), B = near(r, b, 0), C = near(r, c, 0), g = about(e), alt = (N * c) / b;
        const x = two(r, g, [['missed-the-division', about(N * b), `This is only the top, ${big(N)} × ${b}. Then divide by ${c}.`], ['one-zero-too-few', about(e / 10), `This is 10 times too small. ${A.s} rounds to ${big(N)}.`], ...(Number.isInteger(alt) ? [['swapped-two-numbers', about(alt), `This multiplies by ${c} and divides by ${b}. The ${c} is on the bottom.`]] : []), ['ten-times-too-big', about(e * 10), `This is 10 times too big. ${A.s} rounds to ${big(N)}.`]]);
        return { q: `Estimate {${A.s} × ${B.s}|${C.s}} by rounding to 1 significant figure.`, a: g, x, why: `{${big(N)} × ${b}|${c}} = {${big(N * b)}|${c}} = ${big(e)}.` };
      },
      'choose-the-calculation': (r) => {
        const a = r.int(2, 8), ka = r.pick([1, 2, 3]), b = r.int(2, 8), kb = r.pick([-1, -2]), A = near(r, a, ka), B = near(r, b, kb), g = `${v1(a, ka)} × ${v1(b, kb)}`;
        const wa = A.up ? a - 1 : a + 1; if (!wa) return null;
        return { q: `Which calculation should you use to estimate ${A.s} × ${B.s}?`, a: g, x: two(r, g, [['lost-the-zeros', `${a} × ${v1(b, kb)}`, `${A.s} to 1 significant figure is ${v1(a, ka)}, not ${a}.`], ['moved-the-decimal-point', `${v1(a, ka)} × ${v1(b, kb + 1)}`, `${B.s} to 1 significant figure is ${v1(b, kb)}. Keep the zeros at the front.`], ['rounded-the-wrong-way', `${v1(wa, ka)} × ${v1(b, kb)}`, `${A.s} is closer to ${v1(a, ka)} than to ${v1(wa, ka)}.`]]), why: `${A.s} ≈ ${v1(a, ka)} and ${B.s} ≈ ${v1(b, kb)}.` };
      },
    },
    spot: {
      'lost-the-size': (r) => {
        const a = r.int(2, 9), b = r.int(2, 9), A = near(r, a, 2), B = near(r, b, 1), f = r.chance(0.5), L = [[`${A.s} ≈ ${a}`], `${B.s} ≈ ${b * 10}`], g = a * b * 10, e = g * 100;
        return { q: `Estimate ${f ? A.s : B.s} × ${f ? B.s : A.s} by rounding to 1 significant figure.`, lines: [...(f ? L : [L[1], L[0]]), f ? `${a} × ${b * 10} = ${g}` : `${b * 10} × ${a} = ${g}`, maybe(r, `The estimate is ${g}`)], got: String(g), a: big(e), why: `${A.s} is hundreds, so it rounds to ${a * 100}. Keep the size of the number.`, fix: [`${A.s} ≈ ${a * 100}`, f ? `${a * 100} × ${b * 10} = ${big(e)}` : `${b * 10} × ${a * 100} = ${big(e)}`] };
      },
      'divided-by-a-decimal': (r) => {
        const o = byTenths(r); if (!o) return null; const g = big((o.N * o.d) / 10);
        return { q: `Estimate ${o.A.s} ÷ ${o.D.s} by rounding to 1 significant figure.`, lines: [maybe(r, `${o.A.s} ≈ ${big(o.N)}`), `${o.D.s} ≈ 0.${o.d}`, [`${big(o.N)} ÷ 0.${o.d} = ${g}`], maybe(r, `The estimate is ${g}`)], got: g, a: big(o.q), why: `Dividing by a number less than 1 makes the answer bigger, not smaller.`, fix: [`${big(o.N)} ÷ 0.${o.d} = ${big(o.N * 10)} ÷ ${o.d} = ${big(o.q)}`, `The estimate is ${big(o.q)}`] };
      },
      'moved-the-decimal-point': (r) => {
        const a = r.int(2, 9), b = r.int(2, 9), A = near(r, a, 2), B = near(r, b, -2), f = r.chance(0.5), g = a * b * 10, L = [`${A.s} ≈ ${a * 100}`, [`${B.s} ≈ 0.${b}`]], P = (y) => (f ? `${a * 100} × ${y}` : `${y} × ${a * 100}`);
        return { q: `Estimate ${f ? A.s : B.s} × ${f ? B.s : A.s} by rounding to 1 significant figure.`, lines: [...(f ? L : [L[1], L[0]]), `${P('0.' + b)} = ${g}`, maybe(r, `The estimate is ${g}`)], got: String(g), a: String(a * b), why: `${B.s} has 0 tenths. It rounds to 0.0${b}, not 0.${b}.`, fix: [`${B.s} ≈ 0.0${b}`, `${P('0.0' + b)} = ${a * b}`] };
      },
      'lost-a-zero': (r) => {
        const a = r.int(2, 9), b = r.int(2, 9), A = near(r, a, 2), B = near(r, b, 1), g = big(a * b * 100), e = big(a * b * 1000);
        return { q: `Estimate ${A.s} × ${B.s} by rounding to 1 significant figure.`, lines: [`${A.s} ≈ ${a * 100}`, maybe(r, `${B.s} ≈ ${b * 10}`), maybe(r, `${a} × ${b} = ${a * b}`), [`${a * 100} × ${b * 10} = ${g}`], maybe(r, `The estimate is ${g}`)], got: g, a: e, why: `${a} × ${b} = ${a * b}, then × 100 and × 10. That is × 1,000, not × 100.`, fix: [`${a * 100} × ${b * 10} = ${a * b} × 1,000 = ${e}`, `The estimate is ${e}`] };
      },
      'always-rounded-down': (r) => {
        const a = r.int(3, 9), b = r.int(2, 9), k = r.pick([1, 2]), A = near(r, a, k, -1), B = near(r, b, 0, 1), f = r.chance(0.5), U = 10 ** k, g = (a - 1) * U * b, e = a * U * b, L = [[`${A.s} ≈ ${(a - 1) * U}`], `${B.s} ≈ ${b}`], P = (y) => (f ? `${y} × ${b}` : `${b} × ${y}`);
        return { q: `Estimate ${f ? A.s : B.s} × ${f ? B.s : A.s} by rounding to 1 significant figure.`, lines: [...(f ? L : [L[1], L[0]]), `${P((a - 1) * U)} = ${big(g)}`, maybe(r, `The estimate is ${big(g)}`)], got: big(g), a: big(e), why: `${A.s} is closer to ${a * U} than to ${(a - 1) * U}.`, fix: [`${A.s} ≈ ${a * U}`, `${P(a * U)} = ${big(e)}`] };
      },
    },
  });
})();
