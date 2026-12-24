/* Unstuck. Copyright (c) 2026 Mr Dholakia. All rights reserved. See LICENSE. */
/* Core non-calculator, slots N07 to N12. */
(function () {
  const RS = window.RS, F = RS.fmt, M = F.MINUS, { RED, SHADE } = RS.PK, GRID = [196, 203, 212];
  const PR = [2, 3, 5, 7], sum = (a) => a.reduce((s, v) => s + v, 0);
  /** keep making values until they pass the test */
  const until = (make, ok) => { for (let i = 0; i < 20000; i++) { const v = make(); if (v && ok(v)) return v; } throw new Error('no values found'); };
  /** indices of 2, 3, 5, 7 in n */
  const exps = (n) => PR.map((p) => { let e = 0; while (n % p === 0) { n /= p; e++; } return e; });
  const val = (es) => es.reduce((v, e, i) => v * PR[i] ** e, 1);
  const index = (es) => es.map((e, i) => (e ? F.pow(String(PR[i]), e) : '')).filter(Boolean).join(' × ');
  const long = (es) => es.flatMap((e, i) => Array(e).fill(PR[i])).join(' × ');
  const names = (r, k) => r.shuffle(['Amara', 'Ben', 'Chloe', 'Dev', 'Ella', 'Finn', 'Hari', 'Isla', 'Kofi', 'Leah', 'Mei', 'Noah', 'Omar', 'Priya', 'Sofia', 'Zara']).slice(0, k);

  /* ---------- N07 prime factors ---------- */
  const INDEX = ['7.09.02'], HCF = ['7.09.04', '5.08.06'], LCM = ['7.09.03', '5.08.06'];

  RS.paperQ('N07', 'index-hcf-lcm-square', (r) => {
    const { a, b, h, l, k } = until(() => {
      const a = [r.int(1, 3), r.int(1, 2), r.int(0, 1), 0], b = [r.int(1, 3), r.int(0, 2), r.int(0, 1), r.int(0, 1)];
      return { a, b, h: a.map((e, i) => Math.min(e, b[i])), l: a.map((e, i) => Math.max(e, b[i])), k: a.map((e) => e % 2) };
    }, ({ a, b, h, l, k }) => val(a) >= 60 && val(a) <= 360 && sum(a) >= 4 && val(b) <= 300 && val(b) >= 20 && val(h) >= 4 && val(h) < Math.min(val(a), val(b)) && val(l) <= 2600 && val(k) > 1);
    const A = val(a), kl = PR.filter((p, i) => k[i]);
    return { cols: 2, parts: [
      { t: INDEX, q: `Write ${A} as a product of its prime factors. Give your answer in index form.`, marks: 2, full: true, space: 27, a: `${A} = ${index(a)}`, w: [['M1', `A factor tree or repeated division: ${long(a)}`], ['A1', index(a)]] },
      { t: HCF, needs: [0], pre: `The number B is ${index(b)}.`, q: `Find the highest common factor (HCF) of ${A} and B.`, marks: 1, full: true, a: val(h), w: [['B1', `Lowest power of each shared prime: ${index(h)}${index(h) === String(val(h)) ? '' : ' = ' + val(h)}`]], note: `B = ${val(b)}.${index(h) === String(val(h)) ? '' : ` Accept ${index(h)}.`}` },
      { t: LCM, needs: [0, 1], q: `Find the lowest common multiple (LCM) of ${A} and B. You may leave your answer in index form.`, marks: 2, space: 24, a: `${index(l)} (= ${val(l)})`, w: [['M1', 'Uses the highest power of each prime, or lists multiples of both numbers'], ['A1', `${index(l)} = ${val(l)}`]] },
      { t: ['7.09.05'], needs: [0], q: `${A} × k is a square number. Find the smallest possible whole number k.`, marks: 1, space: 24, a: `k = ${val(k)}`, w: [['B1', `${kl.join(' and ')} ${kl.length > 1 ? 'have odd indices' : 'has an odd index'}, so k = ${kl.length > 1 ? kl.join(' × ') + ' = ' : ''}${val(k)}`]] },
    ] };
  });

  RS.paperQ('N07', 'tree-with-gaps', (r) => {
    const N = r.pick([72, 108, 200, 392, 500, 675]), es = exps(N);
    const ps = until(() => r.shuffle(es.flatMap((e, i) => Array(e).fill(PR[i]))), () => true);
    const [p1, p2, p3, p4, p5] = ps, L = p1 * p2, S = p4 * p5, T = p3 * S, cube = es.map((e) => (3 - (e % 3)) % 3), odd = PR.filter((p, i) => es[i] % 2);
    const tree = (full) => ({ w: 66, h: 52, draw(d) {
      const pt = { N: [28, 4], L: [13, 18], T: [43, 18], a: [5, 32], b: [21, 32], c: [34, 32], S: [52, 32], e: [43, 46], f: [61, 46] };
      const nodes = [['N', N], ['L', L], ['T', T, 1], ['a', p1], ['b', p2, 1], ['c', p3], ['S', S, 1], ['e', p4], ['f', p5, 1]];
      for (const [p, q] of ['NL', 'NT', 'La', 'Lb', 'Tc', 'TS', 'Se', 'Sf']) d.line(pt[p][0], pt[p][1] + 4, pt[q][0], pt[q][1] - 4);
      for (const [k, v, gap] of nodes) { const [x, y] = pt[k]; if (gap) d.poly([[x - 5, y - 3.5], [x + 5, y - 3.5], [x + 5, y + 3.5], [x - 5, y + 3.5]], { w: 0.4 }); if (!gap || full) d.text(String(v), x, y, { size: 10, color: gap ? RED : undefined, bold: gap && full }); }
    } });
    return { q: `Here is a factor tree for ${N}. Four numbers are missing.`, diagram: tree(false), side: true, parts: [
      { t: ['7.09.01', '5.08.07'], q: 'Write the missing numbers in the four empty boxes.', marks: 2, space: 0, a: `${T} in the second row, ${p2} and ${S} in the third row, ${p5} in the bottom row`, w: [['B2', 'All four correct (B1 for two or three correct)']], ad: tree(true) },
      { t: INDEX, needs: [0], q: `Write ${N} as a product of its prime factors in index form.`, marks: 1, a: index(es), w: [['B1', `${long(es)} = ${index(es)}`]] },
      { t: ['7.09.05'], needs: [0, 1], q: `How does your answer to part (b) show that ${N} is not a square number?`, marks: 1, space: 14, line: false, a: `The ${odd.length > 1 ? 'indices of ' + odd.join(' and ') + ' are' : 'index of ' + odd[0] + ' is'} odd. In a square number every index is even.`, w: [['B1', 'Says that an index is odd, or that the indices are not all even']], note: 'Accept: the prime factors cannot be split into two equal groups.' },
      { t: ['7.09.05'], needs: [0, 1], q: `${N} × k is a cube number. Find the smallest possible whole number k.`, marks: 2, space: 20, a: `k = ${val(cube)}`, w: [['M1', `Every index must be a multiple of 3, so multiply by ${index(cube)}`], ['A1', `k = ${val(cube)}`]] },
    ] };
  });

  RS.paperQ('N07', 'error-ribbon-lights', (r) => {
    // a wrong "product of primes" that has one composite factor left in it
    const { base, c } = until(() => ({ base: [r.int(1, 3), r.int(0, 2), r.int(0, 1), 0], c: r.pick([4, 6, 9, 10, 15]) }), ({ base, c }) => { const n = val(base) * c; return n >= 60 && n <= 400 && base.filter(Boolean).length === 2 && exps(n).filter(Boolean).length === 3; });
    const es = exps(val(base) * c), N = val(es), ce = exps(c);
    const [n1] = names(r, 1);
    const g = r.pick([12, 14, 15, 16, 18]), [m, n] = r.pick([[3, 4], [4, 5], [3, 5], [2, 5], [5, 6], [2, 7]]);
    const [u, v, G] = until(() => { const G = r.pick([4, 6, 8, 10, 12]), [a, b] = r.pick([[2, 3], [3, 4], [3, 5], [4, 5], [2, 5], [5, 6]]); return [G * a, G * b, G]; }, ([u, v]) => u >= 12 && v <= 50 && u * v / F.gcd(u, v) <= 180);
    const L = F.lcm(u, v), [things, act] = r.pick([['lights on a tower', 'flashes'], ['timers in a kitchen', 'beeps'], ['lamps on a stage', 'flashes']]);
    const list = (x) => Array.from({ length: Math.min(L / x, 6) }, (_, i) => x * (i + 1)).join(', ') + (L / x > 6 ? ', …, ' + L : '');
    return { cols: 2, parts: [
      { t: INDEX, pre: `${n1} is asked to write ${N} as a product of its prime factors. ${n1} writes:\n**${N} = ${index(base)} × ${c}**`, q: `Explain what is wrong with ${n1}’s answer.`, marks: 1, full: true, space: 13, line: false, a: `${c} is not a prime number.`, w: [['B1', `Says that ${c} is not prime, or that ${c} can be split into ${long(ce)}`]] },
      { t: INDEX, needs: [0], q: `Write ${N} correctly as a product of its prime factors in index form.`, marks: 1, full: true, a: index(es), w: [['B1', `${c} = ${long(ce)}, so ${N} = ${index(es)}`]] },
      { t: HCF, q: `One ribbon is ${g * m} cm long. Another is ${g * n} cm long. Both are cut into pieces. All the pieces are the same length and nothing is left over. Find the greatest possible length of a piece.`, marks: 2, space: 27, unit: 'cm', a: `${g} cm`, w: [['M1', `Looks for the HCF: ${g * m} = ${long(exps(g * m))} and ${g * n} = ${long(exps(g * n))}`], ['A1', `HCF = ${g}`]], note: 'Lists of factors are also a correct method.' },
      { t: LCM, q: `Two ${things} start together. One ${act} every ${u} seconds. The other ${act} every ${v} seconds. After how many seconds will they next ${act === 'beeps' ? 'beep' : 'flash'} at the same time?`, marks: 2, space: 27, unit: 'seconds', a: `${L} seconds`, w: [['M1', `Looks for the LCM: ${list(u)} and ${list(v)}`], ['A1', `LCM = ${L}`]] },
    ] };
  });

  /* ---------- N08 estimating ---------- */
  const EST = ['7.02.05', '6.13.06'];
  const D = (whole, dp) => F.n(whole / 10 ** dp, { dp }); // a whole number of tenths or hundredths, as a decimal

  RS.paperQ('N08', 'product-and-quotient', (r) => {
    const t = r.int(3, 9), a = 100 * t + r.not(-19, 19, [-10, 0, 10]), u = r.not(3, 9, [t]), b = 100 * u + r.not(-14, 14, [-10, 0, 10]);
    const { s, v, d } = until(() => ({ s: r.int(2, 9), v: r.int(2, 9), d: r.pick([2, 4, 5]) }), ({ s, v, d }) => s !== v && (s * v * 10) % d === 0);
    const S = 100 * s + r.nz(-9, 9), V = 10 * v + r.nz(-3, 3), W = 10 * d + r.pick([-1, 1]) * r.int(1, d === 2 ? 1 : 3), top = 100 * s * v, ans = top * 10 / d;
    return { q: 'Estimate the answer to each calculation. Show the rounded numbers you use.', cols: 2, parts: [
      { t: EST, q: `${D(a, 1)} × ${D(b, 2)}`, marks: 2, a: 10 * t * u, w: [['M1', `${10 * t} × ${u}`], ['A1', 10 * t * u + '']], note: `Accept other sensible roundings, with the answer that follows.${Math.round(a / 10) === 10 * t ? '' : ` For example, ${Math.round(a / 10)} × ${u} = ${Math.round(a / 10) * u}.`}` },
      { t: EST, q: `{${S} × ${D(V, 1)}|${D(W, 2)}}`, marks: 2, a: ans, w: [['M1', `{${100 * s} × ${v}|0.${d}}`], ['A1', `${top} ÷ 0.${d} = ${top * 10} ÷ ${d} = ${ans}`]], note: `Accept other sensible roundings that are easy to work out, but not 0 or 1 for ${D(W, 2)}.` },
    ] };
  });

  RS.paperQ('N08', 'trip-cost', (r) => {
    const up = r.chance(0.5), sg = up ? -1 : 1, t = r.int(3, 5), n = 10 * t + sg * r.int(1, 3), p = r.not(4, 9, [t]), price = 100 * p + sg * r.pick([5, 10, 15, 20, 25]);
    const c = r.int(3, 8), coach = 100 * c + sg * (10 * r.int(0, 2) + r.int(1, 4)), tot = 10 * t * p + 100 * c, near = Math.round(coach / 10) * 10;
    const [who, what] = r.pick([['pupils', 'a theatre show'], ['pupils', 'a castle'], ['club members', 'a football match'], ['pupils', 'a science museum']]);
    return { q: `A coach takes ${n} ${who} to ${what}. Each ticket costs £${(price / 100).toFixed(2)}. Hiring the coach costs £${coach}.`, parts: [
      { t: EST, q: 'Estimate the total cost of the tickets and the coach. Show the rounded numbers you use.', marks: 3, a: `£${tot}`, w: [['M1', `At least two sensible roundings from ${10 * t}, £${p} and £${100 * c}`], ['M1', `${10 * t} × ${p} + ${100 * c}`], ['A1', `${10 * t * p} + ${100 * c} = £${tot}`]], note: `Accept other sensible roundings, with the answer that follows. For example, ${near === 100 * c ? `£${coach}` : `£${near}`} for the coach gives £${10 * t * p + (near === 100 * c ? coach : near)}.` },
      { t: EST, needs: [0], q: 'Is your estimate more or less than the exact cost? Explain how you know without working out the exact cost.', marks: 1, space: 14, line: false, a: `${up ? 'More' : 'Less'}, because every number was rounded ${up ? 'up' : 'down'}.`, w: [['B1', `${up ? 'More' : 'Less'}, with a reason about rounding ${up ? 'up' : 'down'}`]], note: 'The answer must match the roundings the pupil used in part (a).' },
    ] };
  });

  RS.paperQ('N08', 'check-and-paint', (r) => {
    const [n1] = names(r, 1), u = r.int(3, 9), t = r.not(3, 9, [u]), a = 100 * u + r.not(-14, 14, [-10, 0, 10]), b = 100 * t + 10 * r.pick([-1, 1]) * r.int(0, 1) + r.pick([-3, -2, 2, 3]);
    const exact = a * b, big = r.chance(0.5); // a has 2 decimal places, b has 1
    const wrong = big ? F.n(exact / 100) : F.n(exact / 10000), est = u * 10 * t;
    const { L, h, c } = until(() => ({ L: r.pick([20, 30, 40]), h: r.int(2, 4), c: r.int(4, 9) }), ({ L, h, c }) => (L * h) % c === 0 && L * h / c >= 5 && L * h / c <= 30 && c !== h);
    const l1 = 10 * L + r.not(-12, 12, [-10, 0, 10]), h1 = 10 * h + r.pick([-1, 1]) * r.int(1, 2), c1 = 10 * c + r.pick([-1, 1]) * r.int(1, 3);
    const [job, stuff, place] = r.pick([['painted', 'paint', 'wall'], ['varnished', 'varnish', 'wooden deck'], ['sealed', 'sealant', 'path']]);
    return { parts: [
      { t: EST, pre: `${n1} uses a calculator to work out ${D(a, 2)} × ${D(b, 1)} and writes down **${wrong}**.`, q: `Use an estimate to show that ${n1}’s answer must be wrong.`, marks: 2, space: 22, line: false, a: `The answer should be about ${est}, so ${wrong} is much too ${big ? 'big' : 'small'}.`, w: [['M1', `${u} × ${10 * t}`], ['A1', `= ${est}, which is not close to ${wrong}`]], note: 'Accept other sensible roundings. Give no marks for only working out the exact answer.' },
      { own: true, t: EST, q: `A rectangular ${place} is ${D(l1, 1)} m long and ${D(h1, 1)} m ${place === 'wall' ? 'high' : 'wide'}. It is ${job}. One litre of ${stuff} covers ${D(c1, 1)} m^2. Estimate how many litres of ${stuff} are needed.`, marks: 2, unit: 'litres', a: `About ${L * h / c} litres`, w: [['M1', `${L} × ${h} ÷ ${c}`], ['A1', `${L * h} ÷ ${c} = ${L * h / c}`]], note: 'Accept other sensible roundings, with the answer that follows.' },
    ] };
  });

  /* ---------- N09 substitution ---------- */
  const SUB = ['7.16.03', '7.03.03'], FORM = ['7.12.05', '6.04.05'];

  RS.paperQ('N09', 'positive-and-negative', (r) => {
    const [x, y] = r.pick([['p', 'q'], ['a', 'b'], ['x', 'y'], ['m', 'n']]);
    const { P, Q, k, c, d, e } = until(() => ({ P: r.int(3, 8), Q: -r.int(2, 6), k: r.int(3, 5), c: r.int(2, 4), d: r.int(2, 5), e: r.int(2, 6) }), ({ P, Q, k, c, d, e }) => P !== -Q && P * P + k * Q !== 0 && (P * d) % e === 0 && F.gcd(d, e) === 1 && P !== e && P * d / e + Q !== 0);
    const br = Q + c, kk = r.int(2, 4);
    // (c) square and product, (d) bracket squared or a fraction
    const last = r.chance(0.5) && br !== 0 && Math.abs(br) > 1
      ? { q: `${kk}(${y} + ${c})^2`, a: F.n(kk * br * br), w: [['M1', `${kk} × (${F.n(br)})^2 = ${kk} × ${br * br}`], ['A1', F.n(kk * br * br)]], note: 'Square the bracket before multiplying.' }
      : { q: `{${d}${x}|${e}} ${M} ${y}`, a: F.n(P * d / e - Q), w: [['M1', `{${d * P}|${e}} ${M} ${F.b(Q)} = ${P * d / e} + ${-Q}`], ['A1', F.n(P * d / e - Q)]] };
    return { q: `Work out the value of each expression when ${x} = ${P} and ${y} = ${F.n(Q)}.`, cols: 2, parts: [
      { t: SUB, q: `${x}${y}`, marks: 1, a: F.n(P * Q), w: [['B1', `${P} × ${F.b(Q)} = ${F.n(P * Q)}`]] },
      { t: SUB, q: `${x} ${M} ${y}`, marks: 1, a: F.n(P - Q), w: [['B1', `${P} ${M} ${F.b(Q)} = ${P} + ${-Q} = ${P - Q}`]] },
      { t: SUB, q: `${x}^2 + ${k}${y}`, marks: 2, a: F.n(P * P + k * Q), w: [['M1', `${P * P} + ${k} × ${F.b(Q)}`], ['A1', `${P * P} ${M} ${-k * Q} = ${F.n(P * P + k * Q)}`]] },
      Object.assign({ t: SUB, marks: 2 }, last),
    ] };
  });

  RS.paperQ('N09', 'mountain-and-motion', (r) => {
    const { T0, h1, h2 } = until(() => ({ T0: r.int(12, 24), h1: r.int(1, 2), h2: r.int(4, 7) }), ({ T0, h1, h2 }) => T0 - 6 * h1 > 0 && T0 - 6 * h2 < 0);
    const { u, v, t } = until(() => ({ u: -r.int(2, 9), v: r.int(8, 20), t: r.int(3, 9) }), ({ u, v, t }) => v + u >= 3 && ((v + u) * t) % 2 === 0 && (v + u) !== t);
    return { q: `The formula T = ${T0} ${M} 6h gives the temperature, T °C, at a height of h kilometres on a mountain.`, parts: [
      { t: FORM, q: `Work out T when h = ${h1}.`, marks: 1, a: T0 - 6 * h1, w: [['B1', `${T0} ${M} ${6 * h1} = ${T0 - 6 * h1}`]] },
      { t: FORM, q: `Work out the temperature at a height of ${h2} km.`, marks: 2, space: 18, unit: '°C', a: `${F.n(T0 - 6 * h2)} °C`, w: [['M1', `${T0} ${M} 6 × ${h2} = ${T0} ${M} ${6 * h2}`], ['A1', F.n(T0 - 6 * h2)]] },
      { own: true, t: ['7.12.05', '7.16.03'], pre: 'Here is a different formula:   s = {(u + v)t|2}', q: `Work out s when u = ${F.n(u)}, v = ${v} and t = ${t}.`, marks: 3, space: 25, a: `s = ${(u + v) * t / 2}`, w: [['M1', `s = {(${F.n(u)} + ${v}) × ${t}|2}`], ['M1', `= {${u + v} × ${t}|2}`], ['A1', `${(u + v) * t} ÷ 2 = ${(u + v) * t / 2}`]] },
    ] };
  });

  RS.paperQ('N09', 'four-cards', (r) => {
    const { n, a, b, c, v } = until(() => {
      const n = -r.pick([2, 3, 4, 6]), a = r.int(2, 4), b = r.int(1, 9), c = r.int(1, 9);
      return { n, a, b, c, v: [n * n, c - n, 12 / n, a * (n + b)] };
    }, ({ n, b, v }) => new Set(v).size === 4 && b + n !== 0 && Math.abs(v[3]) <= 30);
    const cards = [['n^2', v[0], `(${F.n(n)}) × (${F.n(n)}) = ${v[0]}`], [`${c} ${M} n`, v[1], `${c} ${M} (${F.n(n)}) = ${c} + ${-n} = ${v[1]}`], ['{12|n}', v[2], `12 ÷ (${F.n(n)}) = ${F.n(v[2])}`], [`${a}(n + ${b})`, v[3], `${a} × (${F.n(n)} + ${b}) = ${a} × ${F.b(n + b)} = ${F.n(v[3])}`]];
    const sh = r.shuffle(cards), order = cards.slice().sort((p, q) => p[1] - q[1]);
    return { q: 'Here are four cards. Each card has an expression on it.', diagram: { w: 124, h: 15, draw(d) { sh.forEach(([t], i) => { const x = 1 + i * 32; d.poly([[x, 1], [x + 26, 1], [x + 26, 14], [x, 14]], { fill: [242, 245, 248], w: 0.4 }); d.text(t, x + 13, 7.5, { size: 11 }); }); } }, parts: [
      { t: SUB, q: `Work out the value of each card when n = ${F.n(n)}.`, marks: 4, space: 36, line: false, a: sh.map(([t, x]) => `${t} = ${F.n(x)}`).join(',   '), w: sh.map(([t, , how]) => ['B1', `${t}:  ${how}`]) },
      { t: SUB, needs: [0], q: `Which card has the lowest value when n = ${F.n(n)}?`, marks: 1, a: order[0][0], w: [['B1', `${F.n(order[0][1])} is the lowest value`]], note: 'Follow through from the pupil’s values in part (a).' },
      { t: ['7.03.01', '7.16.03'], needs: [0], q: 'Explain why n^2 is never negative, whatever number n is.', marks: 1, space: 14, line: false, a: 'A negative number times a negative number is positive, a positive times a positive is positive, and 0 × 0 = 0.', w: [['B1', 'Says that a negative number multiplied by itself gives a positive answer']] },
    ] };
  });

  /* ---------- N10 solving equations ---------- */
  const TWO = ['7.12.06', '7.03.07'], BOTH = ['7.03.08', '7.16.05'];

  RS.paperQ('N10', 'negative-fraction-inequality', (r) => {
    const a = r.int(3, 6), x = -r.int(2, 6), b = r.not(2, 9, [a]) - a * x - a, c1 = a * x + b;
    const d = r.int(3, 6), e = r.int(3, 7), q = r.not(3, 8, [e]), y = d * q - e;
    const { D, c, top } = until(() => ({ D: r.int(2, 5), c: r.int(2, 4), top: r.int(5, 19) }), ({ D, top }) => top % D !== 0 && top > D);
    const f = r.not(1, 7, [top]), A = c + D, rhs = top - f;
    const g = r.int(3, 6), k = r.int(3, 9), z = r.int(2, 8), lt = r.chance(0.5), sg = lt ? '<' : '>';
    const ans = F.mixed(top, D), red = F.gcd(top, D) > 1 ? ` = ${F.frac(top, D)}` : '';
    return { q: 'Solve these equations and this inequality.', cols: 2, parts: [
      { t: TWO, q: `${a}x + ${b} = ${F.n(c1)}`, marks: 2, a: `x = ${F.n(x)}`, w: [['M1', `${a}x = ${F.n(c1 - b)}`], ['A1', `x = ${F.n(x)}`]] },
      { t: TWO, q: `{y + ${e}|${d}} = ${q}`, marks: 2, a: `y = ${y}`, w: [['M1', `y + ${e} = ${d * q}`], ['A1', `y = ${y}`]] },
      { t: BOTH, q: `${A}n ${M} ${f} = ${c}n ${F.signed(rhs)}`, marks: 2, a: `n = ${ans}`, w: [['M1', `${D}n ${M} ${f} = ${F.n(rhs)}, or better`], ['A1', `${D}n = ${top}, so n = {${top}|${D}}${red} = ${ans}`]], note: `Accept {${top}|${D}}${red}${top * 10 % D === 0 || top * 100 % D === 0 ? ` or ${F.n(top / D)}` : ''}.` },
      { t: ['7.16.06'], q: `${g}w ${M} ${k} ${sg} ${F.n(g * z - k)}`, marks: 2, a: `w ${sg} ${z}`, w: [['M1', `${g}w ${sg} ${g * z}`], ['A1', `w ${sg} ${z}`]], note: `Give 1 mark only for w = ${z} or just ${z}.` },
    ] };
  });

  RS.paperQ('N10', 'one-step-to-brackets', (r) => {
    const s = r.int(6, 12), k = r.int(2, s - 1); // k − s = negative
    const w = r.int(3, 8), b = r.int(2, 4), a = b * w + r.int(2, 9);
    const { n, d, m } = until(() => ({ n: r.int(2, 5), d: r.int(3, 7), m: r.int(2, 6) }), ({ n, d, m }) => F.gcd(n, d) === 1 && n < d);
    const { p, q, c, t, e } = until(() => { const p = r.int(4, 7), q = r.int(1, 5), c = r.int(2, p - 2), t = r.int(-4, 7); return { p, q, c, t, e: (p - c) * t - p * q }; }, ({ t, e }) => t !== 0 && Math.abs(t) > 1 && e !== 0 && Math.abs(e) <= 30);
    return { q: 'Solve these equations.', cols: 2, parts: [
      { t: TWO, q: `k ${M} ${s} = ${F.n(k - s)}`, marks: 1, space: 20, a: `k = ${k}`, w: [['B1', `k = ${F.n(k - s)} + ${s} = ${k}`]] },
      { t: TWO, q: `${a} ${M} ${b}w = ${a - b * w}`, marks: 2, a: `w = ${w}`, w: [['M1', `${b}w = ${b * w}`], ['A1', `w = ${w}`]] },
      { t: TWO, q: `{${n}m|${d}} = ${n * m}`, marks: 2, space: 27, a: `m = ${d * m}`, w: [['M1', `${n}m = ${d * n * m}`], ['A1', `m = ${d * m}`]], note: `Dividing by ${n} first is also a correct method.` },
      { t: BOTH, q: `${p}(t ${M} ${q}) = ${c}t ${F.signed(e)}`, marks: 3, space: 27, a: `t = ${F.n(t)}`, w: [['M1', `${p}t ${M} ${p * q} = ${c}t ${F.signed(e)}`], ['M1', `${p - c}t = ${F.n((p - c) * t)}`], ['A1', `t = ${F.n(t)}`]] },
    ] };
  });

  /* ---------- N11 forming and solving ---------- */
  const WORDS = ['7.12.07', '7.03.09'];

  RS.paperQ('N11', 'triangle-angles', (r) => {
    const V = until(() => {
      const x = r.int(18, 40), a = r.int(2, 3), c = r.int(1, 2), p = 5 * r.int(1, 8), q = 180 - (1 + a + c) * x - p;
      return { x, k: a + c + 1, con: p + q, ang: [[x + p, F.expr([[1, 'x'], [p, '']])], [a * x, a + 'x'], [c * x + q, F.expr([[c, 'x'], [q, '']])]] };
    }, ({ ang, con }) => { const s = ang.map((v) => v[0]), z = s.slice().sort((a, b) => b - a); return con !== 0 && ang[2][1].includes(' ') && con % 5 === 0 && Math.abs(180 - s[0] - s[1] - s[2]) === 0 && Math.min(...s) >= 45 && z[0] <= 84 && z[0] - z[1] >= 4; });
    const [A, B, C] = r.shuffle(V.ang), rad = (v) => v * Math.PI / 180, W = 60;
    const base = Math.min(W, 44 * (1 / Math.tan(rad(A[0])) + 1 / Math.tan(rad(B[0])))), h = base / (1 / Math.tan(rad(A[0])) + 1 / Math.tan(rad(B[0])));
    const x0 = 2 + (W - base) / 2, top = [x0 + h / Math.tan(rad(A[0])), 2], big = Math.max(A[0], B[0], C[0]), all = [A, B, C];
    const lhs = all.map(([, t]) => t).join(' + ');
    return { q: 'The diagram shows a triangle. All the angles are in degrees.', side: true, diagram: { w: W + 4, h: h + 5, draw(d) {
      const P = [x0, h + 2], Q = [x0 + base, h + 2]; d.poly([P, Q, top], { w: 0.45 });
      d.arc(...P, 6, 0, A[0]); d.arc(...Q, 6, 180 - B[0], 180); d.arc(...top, 6, 180 + A[0], 360 - B[0]);
      const put = (c, dir, t, k) => d.text(t, c[0] + k * Math.cos(rad(dir)), c[1] - k * Math.sin(rad(dir)), { size: 8.5 });
      put(P, A[0] / 2 - 4, A[1], 14); put(Q, 180 - B[0] / 2 + 4, B[1], 14); put(top, 270 + (A[0] - B[0]) / 2, C[1], 13);
    } }, parts: [
      { t: WORDS, q: 'Use the angles to write an equation in x.', marks: 2, space: 18, line: false, a: `${lhs} = 180`, w: [['M1', 'Adds the three expressions'], ['A1', `= 180, or ${V.k}x ${F.signed(V.con)} = 180`]] },
      { t: WORDS, needs: [0], q: 'Solve your equation. Then work out the size of the largest angle.', marks: 2, space: 25, unit: '°', a: `${big}°`, w: [['M1', `${V.k}x = ${180 - V.con}, so x = ${V.x}`], ['A1', `The angles are ${all.map(([v]) => v + '°').join(', ')}, so the largest is ${big}°`]] },
    ] };
  });

  RS.paperQ('N11', 'shop-items', (r) => {
    const [one, two] = r.pick([['pencil', 'pen'], ['banana', 'mango'], ['cookie', 'muffin'], ['sticker', 'badge']]), [n1] = names(r, 1);
    const { p, d, a, b, T } = until(() => { const p = 5 * r.int(4, 14), d = 5 * r.int(2, 9), a = r.int(2, 5), b = r.int(2, 4); return { p, d, a, b, T: a * p + b * (p + d) }; }, ({ p, d, a, b, T }) => a !== b && T % 10 === 0 && T <= 600 && p !== d);
    const pl = (s) => (s === 'mango' ? 'mangoes' : s + 's');
    return { q: `A ${one} costs p pence. A ${two} costs ${d} pence more than a ${one}. ${n1} buys ${a} ${pl(one)} and ${b} ${pl(two)}. The total cost is £${(T / 100).toFixed(2)}.`, parts: [
      { t: WORDS, q: 'Write an equation in p to show this information.', marks: 2, space: 20, line: false, a: `${a}p + ${b}(p + ${d}) = ${T}`, w: [['B1', `The cost of a ${two} is p + ${d}`], ['B1', `${a}p + ${b}(p + ${d}) = ${T}`]], note: `Accept any correct equation, such as ${a + b}p + ${b * d} = ${T}. The total must be in pence.` },
      { t: WORDS, needs: [0], q: `Solve your equation to find the cost of one ${one}.`, marks: 2, space: 24, unit: 'pence', a: `${p} pence`, w: [['M1', `${a + b}p + ${b * d} = ${T}, so ${a + b}p = ${T - b * d}`], ['A1', `p = ${p}`]] },
    ] };
  });

  RS.paperQ('N11', 'rectangle-sides', (r) => {
    const { x, a, b, c, e, len, h } = until(() => { const x = r.int(3, 9), a = r.int(3, 6), c = r.int(1, a - 2), b = r.nz(-8, 6), len = a * x + b; return { x, a, b, c, e: len - c * x, len, h: r.int(5, 12) }; }, ({ len, h, e, b }) => len >= 14 && len <= 36 && h <= len * 0.6 && h >= len * 0.25 && e > 0 && e !== b);
    const s1 = F.expr([[a, 'x'], [b, '']]), s2 = F.expr([[c, 'x'], [e, '']]), D1 = a - c, flip = r.chance(0.5), hh = Math.max(16, Math.min(26, 46 * h / len));
    return { q: 'The diagram shows a rectangle. All the lengths are in centimetres.', side: true, diagram: { w: 58, h: hh + 13, draw(d) {
      d.poly([[2, 6.5], [48, 6.5], [48, 6.5 + hh], [2, 6.5 + hh]], { fill: [242, 245, 248], w: 0.45 }); d.text(flip ? s2 : s1, 25, 3); d.text(flip ? s1 : s2, 25, hh + 10.5); d.text(String(h), 50.5, 6.5 + hh / 2, { align: 'left' });
    } }, parts: [
      { t: WORDS, q: 'Write an equation in x.', marks: 1, a: `${s1} = ${s2}`, w: [['B1', 'Opposite sides of a rectangle are equal']] },
      { t: WORDS, needs: [0], q: 'Solve your equation to find x.', marks: 2, space: 24, a: `x = ${x}`, w: [['M1', `${D1}x ${F.signed(b)} = ${e}, or ${D1}x = ${e - b}`], ['A1', `x = ${x}`]] },
      { t: WORDS, needs: [0, 1], q: 'Work out the perimeter of the rectangle.', marks: 1, space: 18, unit: 'cm', a: `${2 * (len + h)} cm`, w: [['B1', `Length = ${a} × ${x} ${F.signed(b)} = ${len}, so perimeter = 2 × (${len} + ${h}) = ${2 * (len + h)}`]] },
    ] };
  });

  /* ---------- N12 averages, charts and probability ---------- */
  const RANGE = ['7.04.01', '5.14.04'], MEAN = ['7.04.01', '5.14.03'], MEDIAN = ['7.04.01', '5.14.02'], PIE = ['7.10.01', '5.15.01'], PROB = ['7.06.01', '6.05.04'];
  const step = (g) => (g > 1 ? ' = ' : '');
  /** probability working: 6 out of 8 = 3/4 */
  const prob = (k, n) => `{${k}|${n}}` + step(F.gcd(k, n)) + (F.gcd(k, n) > 1 ? F.frac(k, n) : '');

  RS.paperQ('N12', 'number-cards', (r) => {
    const { v, k, mean, med } = until(() => { const v = Array.from({ length: 8 }, () => r.int(1, 15)), s = v.slice().sort((a, b) => a - b), k = r.int(5, 11); return { v, k, mean: sum(v) / 8, med: (s[3] + s[4]) / 2 }; },
      ({ v, k, mean, med }) => { const s = v.slice().sort((a, b) => a - b), hi = v.filter((x) => x > k).length; return Number.isInteger(mean) && s[4] - s[3] >= 1 && s[4] - s[3] <= 3 && med !== mean && s[7] - s[0] >= 8 && new Set(v).size >= 6 && new Set(v).size < 8 && [2, 4, 6].includes(hi) && String(v) !== String(s); });
    const s = v.slice().sort((a, b) => a - b), hi = v.filter((x) => x > k).length;
    return { q: 'Eight cards have these numbers on them.', diagram: { w: 118, h: 16, draw(d) { v.forEach((n, i) => { const x = 1 + i * 15; d.poly([[x, 1], [x + 11, 1], [x + 11, 15], [x, 15]], { fill: [242, 245, 248], w: 0.4 }); d.text(String(n), x + 5.5, 8, { size: 12, bold: true }); }); } }, cols: 2, parts: [
      { t: RANGE, q: 'Work out the range.', marks: 1, a: s[7] - s[0], w: [['B1', `${s[7]} ${M} ${s[0]} = ${s[7] - s[0]}`]] },
      { t: PROB, q: `One card is picked at random. Find the probability that its number is greater than ${k}. Give a fraction in its simplest form.`, marks: 1, a: F.frac(hi, 8), w: [['B1', prob(hi, 8)]] },
      { t: MEDIAN, q: 'Find the median.', marks: 2, space: 24, a: F.n(med), w: [['M1', `In order: ${s.join(', ')}`], ['A1', `Halfway between ${s[3]} and ${s[4]} is ${F.n(med)}`]] },
      { t: MEAN, q: 'Work out the mean.', marks: 2, space: 24, a: mean, w: [['M1', `Total = ${sum(v)}, then ${sum(v)} ÷ 8`], ['A1', `${mean}`]] },
    ] };
  });

  const PIES = [
    ['how {T} pupils travel to school', { Walk: 'walk', Car: 'come by car', Bus: 'come by bus', Train: 'come by train' }, 'walks,comes by car,comes by bus,comes by train'],
    ['the favourite sports of {T} pupils', { Football: 'chose football', Netball: 'chose netball', Tennis: 'chose tennis', Rugby: 'chose rugby' }],
    ['the favourite fruit of {T} pupils', { Apple: 'chose apple', Banana: 'chose banana', Orange: 'chose orange', Mango: 'chose mango' }],
    ['the instrument that each of {T} pupils plays', { Piano: 'play the piano', Violin: 'play the violin', Drums: 'play the drums', Flute: 'play the flute' }, 'plays the piano,plays the violin,plays the drums,plays the flute'],
  ];
  RS.paperQ('N12', 'pie-chart', (r) => {
    const T = r.pick([36, 40, 60, 72, 90, 120]), per = 360 / T, [what, verbs, singular] = r.pick(PIES), one = singular ? singular.split(',') : null, keys = Object.keys(verbs);
    const f = until(() => { const f = [0, 1, 2].map(() => r.int(Math.ceil(50 / per), Math.floor(150 / per))); f.push(T - sum(f)); return f; }, (f) => f.every((v) => v * per >= 50 && v * per <= 150 && v !== T / 4) && new Set(f).size === 4 && F.gcd(f[0], T) >= T / 12 && F.gcd(f[1] + f[2], T) >= T / 12 && 2 * (f[1] + f[2]) !== T);
    const names4 = r.shuffle(keys), it = r.shuffle([0, 1, 2, 3].map((i) => ({ i, name: names4[i], f: f[i], g: f[i] * per }))), [A, B, C, E] = [0, 1, 2, 3].map((i) => it.find((z) => z.i === i));
    const both = B.f + C.f, does = (z) => (one ? one[keys.indexOf(z.name)] : verbs[z.name]);
    return { q: `The pie chart shows ${what.replace('{T}', T)}.`, side: true, diagram: { w: 69, h: 52, draw(d) {
      const cx = 34.5, cy = 26, R = 19, at = (g, k) => [cx + k * Math.sin(g * Math.PI / 180), cy - k * Math.cos(g * Math.PI / 180)];
      d.circle(cx, cy, R, { w: 0.45, fill: [242, 245, 248] }); let g = 0;
      for (const z of it) { d.line(cx, cy, ...at(g, R), { w: 0.4 }); const m = g + z.g / 2, s = Math.sin(m * Math.PI / 180), c = Math.cos(m * Math.PI / 180); d.text(z === E ? 'x' : z.g + '°', ...at(m, R * 0.6), { size: 8.5 }); const [x, y] = at(m, R + 1.8); d.text(z.name, x, y + (Math.abs(s) < 0.4 ? (c > 0 ? -1.8 : 1.8) : 0), { size: 8.5, align: s >= 0.4 ? 'left' : s <= -0.4 ? 'right' : 'center' }); g += z.g; }
    } }, parts: [
      { t: PIE, q: 'Work out the size of the angle marked x.', marks: 1, unit: '°', a: `${E.g}°`, w: [['B1', `360 ${M} ${A.g} ${M} ${B.g} ${M} ${C.g} = ${E.g}`]] },
      { t: PIE, q: `What fraction of the pupils ${verbs[A.name]}? Give your answer in its simplest form.`, marks: 1, a: F.frac(A.g, 360), w: [['B1', `{${A.g}|360} = ${F.frac(A.g, 360)}`]] },
      { t: PIE, q: `How many pupils ${verbs[B.name]}?`, marks: 2, space: 20, a: B.f, w: [['M1', `360 ÷ ${T} = ${per}° for one pupil, or {${B.g}|360} × ${T}`], ['A1', `${B.g} ÷ ${per} = ${B.f}`]] },
      { t: PROB, q: `One of the pupils is picked at random. Find the probability that this pupil ${does(B)} or ${does(C)}. Give a fraction in its simplest form.`, marks: 2, space: 20, a: F.frac(both, T), w: [['M1', `${B.g}° + ${C.g}° = ${B.g + C.g}°, so {${B.g + C.g}|360}`], ['A1', F.frac(both, T)]], note: `Also correct: {${both}|${T}}, then simplify.` },
    ] };
  });

  RS.paperQ('N12', 'bar-chart-and-spinner', (r) => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], [thing, Thing, where] = r.pick([['books borrowed from', 'Books', 'a school library'], ['sandwiches sold in', 'Sandwiches', 'a café'], ['cakes sold at', 'Cakes', 'a bakery']]);
    const v = until(() => days.map(() => 2 * r.int(2, 10)), (v) => sum(v) % 5 === 0 && new Set(v).size >= 4 && Math.max(...v) - Math.min(...v) >= 8), tot = sum(v), hi = Math.max(...v), lo = Math.min(...v);
    // spinner: 8 or 10 equal sections, the letters A, B and C
    const n = r.pick([8, 10]), { a, b, c } = until(() => { const a = r.int(2, 5), b = r.int(1, 4); return { a, b, c: n - a - b }; }, ({ a, b, c }) => c >= 1 && c <= 5 && new Set([a, b, c]).size === 3 && F.gcd(a, n) > 1);
    const L = until(() => r.shuffle([...'A'.repeat(a), ...'B'.repeat(b), ...'C'.repeat(c)]), () => true), spins = n * r.int(4, 12), want = r.pick(['B', 'C']), w = want === 'B' ? b : c, un = spins / n;
    const chart = { w: 92, h: 48, draw(d) {
      const X = 14, Y = (q) => 40 - q * 1.75; for (let q = 0; q <= 20; q += 2) { d.line(X, Y(q), 90, Y(q), { color: GRID, w: 0.15 }); if (q % 4 === 0) d.text(String(q), X - 1.5, Y(q), { size: 7.5, align: 'right' }); }
      v.forEach((q, i) => { const x = X + 4 + i * 15; d.poly([[x, Y(0)], [x + 10, Y(0)], [x + 10, Y(q)], [x, Y(q)]], { fill: SHADE, w: 0.35 }); d.text(days[i], x + 5, 43, { size: 8 }); });
      d.line(X, Y(0), 90, Y(0), { w: 0.45 }); d.line(X, Y(0), X, Y(20) - 1, { w: 0.45 }); d.text(Thing, 0.5, 1.6, { size: 8, align: 'left' });
    } };
    const spinner = { w: 44, h: 38, draw(d) {
      const cx = 22, cy = 18.5, R = 18, at = (g, k) => [cx + k * Math.sin(g * Math.PI / 180), cy - k * Math.cos(g * Math.PI / 180)], s = 360 / n;
      d.circle(cx, cy, R, { w: 0.45, fill: [242, 245, 248] }); L.forEach((t, i) => { d.line(cx, cy, ...at(i * s, R), { w: 0.35 }); d.text(t, ...at((i + 0.5) * s, R * 0.77), { size: 9.5, bold: true }); });
      const g = s * 1.5; d.line(...at(g + 180, 5), ...at(g, 7), { w: 0.9 }); d.poly([at(g, 9.8), at(g - 14, 6.8), at(g + 14, 6.8)], { fill: [20, 24, 33] }); d.circle(cx, cy, 1.1, { fill: [20, 24, 33] });
    } };
    return { parts: [
      { t: RANGE, pre: `The bar chart shows the number of ${thing} ${where} on five days.`, q: 'Work out the range.', diagram: chart, marks: 1, space: 13, a: hi - lo, w: [['B1', `${hi} ${M} ${lo} = ${hi - lo}`]] },
      { t: MEAN, needs: [0], q: `Work out the mean number of ${thing.split(' ').slice(0, 2).join(' ')} per day.`, marks: 2, space: 20, a: tot / 5, w: [['M1', `(${v.join(' + ')}) ÷ 5 = ${tot} ÷ 5`], ['A1', `${tot / 5}`]] },
      { t: PROB, pre: `This fair spinner has ${n} equal sections.`, q: 'Find the probability that it lands on A. Give a fraction in its simplest form.', diagram: spinner, marks: 1, a: F.frac(a, n), w: [['B1', prob(a, n)]] },
      { t: ['7.06.03', '6.05.05'], needs: [2], q: `The spinner is spun ${spins} times. How many times would you expect it to land on ${want}?`, marks: 2, space: 20, a: w * un, w: [['M1', `{${w}|${n}} × ${spins}`], ['A1', `${spins} ÷ ${n} × ${w} = ${w * un}`]] },
    ] };
  });
})();
