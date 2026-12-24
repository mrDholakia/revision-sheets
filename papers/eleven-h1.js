/* Unstuck. Copyright (c) 2026 Mr Dholakia. All rights reserved. See LICENSE. */
/* Practice paper questions: 11+ problem solving, slots H01 to H05. Every puzzle is searched in full inside its maker, so it has one answer only. */
(function () {
  const RS = window.RS, F = RS.fmt, M = F.MINUS, SHADE = [235, 240, 245];

  /** repeats make() until it gives a value that is not false */
  const until = (make) => { let v, n = 0; do { v = make(); } while (!v && ++n < 50000); if (!v) throw new Error('no version found'); return v; };
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const money = (pence) => (pence % 100 ? F.money(pence / 100) : '£' + pence / 100);
  const prime = (n) => n > 1 && range(2, Math.floor(Math.sqrt(n))).every((d) => n % d);
  const fr = (x) => `{${x[0]}|${x[1]}}`;
  const or = (list) => (list.length < 2 ? String(list[0]) : list.slice(0, -1).join(', ') + ' or ' + list[list.length - 1]);

  /* ---------- H01 Clever calculating (3) ---------- */
  RS.paperQ('H01', 'pairs-in-a-sum', (r) => {
    const [a, b, e] = until(() => { const v = [r.int(12, 48), r.int(12, 48), r.int(21, 79)]; const all = [v[0], v[1], 100 - v[0], 100 - v[1], v[2]]; return v.every((x) => x % 10 && x % 5) && v[0] % 10 !== v[1] % 10 && (v[0] + v[1]) % 10 && new Set(all).size === 5 && v[2] !== 50 && !all.some((x) => x + v[2] === 100) && v; });
    const v = until(() => { const f = r.int(3, 29), d = r.int(2, 6), n = r.pick([8, 10, 12]), last = f + d * (n - 1), S = f + last; return S % 10 === 0 && S !== 100 && S >= 40 && f % 10 && { f, d, n, last, S }; });
    const { f, d, n, last, S } = v, tot = range(0, n - 1).reduce((s, i) => s + f + d * i, 0);
    return { q: 'There is a quick way to do each of these.', parts: [
      { t: ['5.02.02'], q: `Work out   ${a} + ${b} + ${e} + ${100 - a} + ${100 - b}`, marks: 1, space: 12, a: String(200 + e), w: [['B1', `${a} + ${100 - a} = 100 and ${b} + ${100 - b} = 100, so 200 + ${e}`]] },
      { t: ['5.02.02'], solo: true, q: `The numbers in this sum go up by ${d} each time. Work out the total.\n${f} + ${f + d} + ${f + 2 * d} + ... + ${last - d} + ${last}`, marks: 2, space: 28, a: String(tot), w: [['M1', `Pairs the first and last numbers: ${f} + ${last} = ${S}, ${f + d} + ${last - d} = ${S}, and so on`], ['A1', `There are ${n} numbers, so ${n / 2} pairs: ${n / 2} × ${S} = ${tot}`]], note: `For M1, also accept all ${n} numbers written out correctly with an attempt to add them.` },
    ] };
  });

  RS.paperQ('H01', 'share-the-multiplier', (r) => {
    const A = until(() => { const x = r.int(23, 89); return x % 10 && x; }), p = until(() => { const x = r.int(13, 47); return x % 10 && x !== A && 100 - x !== A && x; });
    const [B, k] = until(() => { const x = r.int(23, 89), y = r.int(23, 77); return x % 10 && y % 10 && y !== 50 && x !== A && x !== y && x + y !== 100 && y !== p && y !== 100 - p && [x, y]; }), D = (t) => (t / 10).toFixed(1);
    return { q: 'There is a quick way to do each of these.', parts: [
      { t: ['5.02.06'], q: `Work out   ${A} × ${p} + ${A} × ${100 - p}`, marks: 1, space: 14, a: String(A * 100), w: [['B1', `${p} lots of ${A} and ${100 - p} lots of ${A} make 100 lots of ${A}`]] },
      { t: ['5.10.07'], q: `Work out   ${D(B)} × ${k} + ${B} × ${D(100 - k)}`, marks: 2, space: 28, a: String(B * 10), w: [['M1', `${D(B)} × ${k} is the same as ${B} × ${D(k)}`], ['A1', `${D(k)} lots of ${B} and ${D(100 - k)} lots of ${B} make 10 lots of ${B} = ${B * 10}`]], note: `Also accept long multiplication: M1 for ${F.n(B * k / 10)} or ${F.n(B * (100 - k) / 10)}, A1 for ${B * 10}.` },
    ] };
  });

  RS.paperQ('H01', 'prices-ending-in-99p', (r) => {
    const thing = r.pick(['mugs', 'notebooks', 'puzzles', 'plants', 'torches']), k = r.int(3, 8), n = r.int(4, 9), who = r.name();
    const { m, K } = until(() => { // m things, each a whole number of pounds less 1p, cost K pounds less m pence
      const m = r.int(7, 19), K = r.int(2 * m, 5 * m), tot = 100 * K - m, ways = range(1, 200).filter((c) => (tot + c) % 100 === 0 && (tot + c) / 100 >= c);
      return m !== n && K <= 70 && ways.length === 1 && ways[0] === m && { m, K };
    });
    return { q: 'In a shop, every price ends in 99p. For example, £2.99 or £10.99.', parts: [
      { t: ['5.06.06', '5.10.07'], q: `Work out the cost of ${n} ${thing} at £${k}.99 each.`, marks: 1, space: 14, a: money(n * (100 * k + 99)), w: [['B1', `${n} × £${k + 1} = £${n * (k + 1)}, then take away ${n}p`]] },
      { t: ['5.06.06'], q: `${who} buys some things in the shop. The total cost is ${money(100 * K - m)}. How many things does ${who} buy?`, marks: 2, space: 28, a: String(m), w: [['M1', `Each price is 1p less than a whole number of pounds. ${money(100 * K - m)} is ${m}p less than £${K}`], ['A1', `So ${who} buys ${m} things`]], note: `${100 + m} things would also end in the same pence, but would cost far too much. Pupils do not need to say this.` },
    ] };
  });

  /* ---------- H02 Digits and place value (4) ---------- */
  const cards = (list) => ({ w: list.length * 15 - 3, h: 17, draw(d) { list.forEach((t, i) => { const x = i * 15; d.poly([[x + 0.3, 0.5], [x + 11.7, 0.5], [x + 11.7, 16.5], [x + 0.3, 16.5]], { fill: SHADE, w: 0.4 }); d.text(String(t), x + 6, 8.5, { size: 15, bold: true }); }); } });

  RS.paperQ('H02', 'closest-pair-of-numbers', (r) => {
    const perms = (l) => (l.length < 2 ? [l] : l.flatMap((x, i) => perms([...l.slice(0, i), ...l.slice(i + 1)]).map((p) => [x, ...p])));
    const v = until(() => {
      const c = r.shuffle(range(1, 9)).slice(0, 4), s = c.slice().sort((x, y) => x - y), nums = perms(c).map((p) => +p.join('')), even = nums.filter((x) => x % 2 === 0), best = Math.max(...even), most = Math.max(...nums);
      const two = perms(c).map((p) => [10 * p[0] + p[1], 10 * p[2] + p[3]]).filter(([x, y]) => x > y).sort((p, q) => p[0] - p[1] - q[0] + q[1]);
      if (!even.length || best === most || two[0][0] - two[0][1] === two[1][0] - two[1][1]) return false;
      const gaps = [], gap = Math.min(...[1, 2, 3].map((i) => s[i] - s[i - 1])); for (let i = 1; i < 4; i++) if (s[i] - s[i - 1] === gap) gaps.push([s[i], s[i - 1]]);
      const tries = gaps.map(([hi, lo]) => { const u = s.filter((x) => x !== hi && x !== lo); return [10 * hi + u[0], 10 * lo + u[1]]; });
      return gaps.length > 1 && tries.some((t) => t.join() === two[0].join()) && ![s.join(''), s.slice().reverse().join(''), String(best)].includes(c.join('')) && { c, best, two: two[0], gaps, tries };
    });
    const { c, best, two, gaps, tries } = v, list = tries.map(([x, y]) => `${x} ${M} ${y} = ${x - y}`);
    return { q: 'Here are four digit cards.', diagram: cards(c), parts: [
      { t: ['5.01.06'], q: 'Use all four cards to make the largest possible **even** number.', marks: 1, space: 0, a: String(best) },
      { t: ['5.01.06'], q: 'Now use all four cards to make two two-digit numbers. The difference between the two numbers must be as small as possible. What are the two numbers?', marks: 3, space: 34, lines: ['Larger number', 'Smaller number'], a: `${two[0]} and ${two[1]}`,
        w: [['M1', `The tens digits must be close together: ${or(gaps.map((g) => `${g[1]} and ${g[0]}`))}`], ['M1', `Small ones digit for the larger number, large for the smaller: ${list[0]}`], ['', `Try the others: ${list.slice(1).join(', ')}`], ['A1', `The smallest difference is ${two[0] - two[1]}, from ${two[0]} and ${two[1]}`]], note: 'Award M1 M1 for any two correct pairs of numbers with their differences compared, if at least one has close tens digits.' },
    ] };
  });

  RS.paperQ('H02', 'letters-in-a-column-sum', (r) => {
    const v = until(() => {
      const [A, B, C] = r.shuffle(range(0, 9)), p = r.int(1, 9), q = r.int(1, 9), tot = 100 * A + 10 * p + B + 100 * B + 10 * A + q, R = Math.floor(tot / 100), s = tot % 10;
      if (!A || !B || tot > 999 || Math.floor(tot / 10) % 10 !== C || [p, q, R, s].some((x) => [A, B, C].includes(x)) || p === q || R - B - 1 < 1 || R - B > 9) return false;
      let ways = 0; for (const a of range(1, 9)) for (const b of range(1, 9)) for (const c of range(0, 9)) if (110 * a + 101 * b + 10 * p + q === 100 * R + 10 * c + s) ways++;
      return ways === 1 && { A, B, C, p, q, R, s };
    });
    const { A, B, C, p, q, R, s } = v, c1 = B + q > 9 ? 1 : 0, col = (a) => `${c1 ? '1 + ' : ''}${p} + ${a} = ${c1 + p + a}`, x = R - B, y = x - 1, bad = A === x ? y : x;
    const why = A === x ? `If A is ${y}, the tens column is ${col(y)}, with nothing to carry, so the hundreds would be ${y + B}. This does not work` : `If A is ${x}, the tens column is ${col(x)}, which carries 1, so the hundreds would be ${x + B + 1}. This does not work`;
    const D = { w: 46, h: 33, draw(d) {
      const X = [16, 26, 36]; ['A', p, 'B'].forEach((t, i) => d.text(String(t), X[i], 5, { size: 14, bold: typeof t === 'string' })); ['B', 'A', q].forEach((t, i) => d.text(String(t), X[i], 14, { size: 14, bold: typeof t === 'string' })); d.text('+', 6, 14, { size: 14 });
      d.line(2, 19.5, 42, 19.5, { w: 0.4 }); [R, 'C', s].forEach((t, i) => d.text(String(t), X[i], 25, { size: 14, bold: typeof t === 'string' })); d.line(2, 30.5, 42, 30.5, { w: 0.4 });
    } };
    return { q: 'In this column addition, A, B and C each stand for a different digit. The same letter is always the same digit.', diagram: D, side: true, parts: [
      { t: ['5.02.01'], q: 'Use the ones column to find B.', marks: 1, space: 0, a: String(B), w: [['B1', c1 ? `${B} + ${q} = ${B + q}, which ends in ${s}` : `${B} + ${q} = ${s}`]] },
      { t: ['5.02.01'], needs: [0], q: 'Find A and C.', marks: 3, space: 36, lines: ['A', 'C'], a: `A = ${A}, C = ${C}`, w: [['M1', `Hundreds column: A + ${B} makes ${R}, or ${R - 1} with 1 carried, so A is ${x} or ${y}`], ['M1', why], ['A1', `A = ${A}: the tens column is ${col(A)}, so C = ${C}`], ['', `Check: ${100 * A + 10 * p + B} + ${100 * B + 10 * A + q} = ${100 * R + 10 * C + s}`]], note: `Both letters are needed for the A1. Trying values for A in the tens column is also a correct method: M1 for one value tested, M1 for a second.` },
    ] };
  });

  RS.paperQ('H02', 'digit-sums', (r) => {
    const ds = (n) => String(n).split('').reduce((a, x) => a + +x, 0), S = r.int(20, 26), eg = r.pick([352, 413, 621, 524, 217]), T = until(() => { const t = r.int(11, 20); return t !== S && t !== ds(eg) && t; });
    const small = range(1, 999).find((n) => ds(n) === S), large = range(100, 999).reverse().find((n) => ds(n) === T && new Set(String(n)).size === 3);
    const v = until(() => {
      const s = r.int(8, 14), all = range(10, 99).filter((n) => ds(n) === s && n % 10 > Math.floor(n / 10)), rev = (n) => 10 * (n % 10) + Math.floor(n / 10), n = r.pick(all.length ? all : [12]), g = rev(n) - n;
      return s !== T && ds(eg) !== s && all.length > 2 && range(10, 99).filter((m) => ds(m) === s && rev(m) - m === g).length === 1 && g > 9 && { s, n, g, all, rev };
    });
    const others = v.all.filter((n) => n !== v.n), show = (n) => `${n} becomes ${v.rev(n)}, which is ${v.rev(n) - n} larger`;
    return { q: `To find the digit sum of a number, add its digits.\nFor example, the digit sum of ${eg} is ${String(eg).split('').join(' + ')} = ${ds(eg)}.`, parts: [
      { t: ['5.01.06'], q: `What is the **smallest** whole number with a digit sum of ${S}?`, marks: 1, space: 10, a: String(small), note: 'Fewer digits make a smaller number. Two digits give 18 at most, so three digits are needed, with 9s at the end.' },
      { t: ['5.01.06'], q: `What is the **largest** three-digit number with a digit sum of ${T} and three different digits?`, marks: 1, space: 10, a: String(large) },
      { t: ['5.01.06'], q: `A two-digit number has a digit sum of ${v.s}. When its two digits swap places, the number becomes ${v.g} larger. What was the number at the start?`, marks: 2, space: 28, a: String(v.n), w: [['M1', `Tries numbers with a digit sum of ${v.s}: ${show(others[0])}`], ['A1', show(v.n)]], note: `The answer ${v.rev(v.n)} (the number after the swap) earns M1 only.` },
    ] };
  });

  /* ---------- H03 Factors, primes and remainders (4) ---------- */
  RS.paperQ('H03', 'groups-with-some-left-over', (r) => {
    const [who, thing] = r.pick([['A teacher', 'pencils'], ['A shopkeeper', 'candles'], ['A coach', 'tennis balls'], ['A baker', 'rolls'], ['A librarian', 'bookmarks']]);
    const v = until(() => {
      const a = r.int(1, 4), n = r.pick([6, 7, 8, 9]), b = r.int(1, n - 1), lo = 10 * r.int(4, 9), hi = lo + 10 * Math.floor(n / 2), ok = range(lo, hi).filter((x) => x % 5 === a && x % n === b);
      return a !== b && 5 - a !== n - b && ok.length === 1 && ok[0] > lo + 3 && ok[0] < hi && { a, n, b, lo, hi, x: ok[0], list: range(lo, hi).filter((x) => x % n === b) };
    });
    const { a, n, b, lo, hi, x, list } = v, eg = list[0] === x ? list[1] : list[0], left = (k) => (k === 1 ? '1 is left over' : `${k} are left over`);
    return { q: `${who} has some ${thing}. When they are put into groups of 5, ${left(a)}.`, parts: [
      { t: ['5.02.08', '5.02.09'], q: `The number of ${thing} can only end in one of two digits. Which two?`, marks: 1, space: 12, a: `${a} and ${a + 5}`, w: [['B1', `Multiples of 5 end in 0 or 5, and there ${a === 1 ? 'is' : 'are'} ${a} more`]], note: 'Both digits are needed.' },
      { t: ['5.02.08'], needs: [0], pre: `When the ${thing} are put into groups of ${n}, ${left(b)}.\nThere are between ${lo} and ${hi} ${thing}.`, q: `How many ${thing} are there?`, marks: 3, space: 34, a: String(x), w: [['M1', `Finds a number that is ${b} more than a multiple of ${n}, such as ${n} × ${(eg - b) / n} + ${b} = ${eg}`], ['M1', `Lists those from ${lo} to ${hi}: ${list.join(', ')}`], ['A1', `Only ${x} ends in ${a} or ${a + 5}`]], note: `Listing the numbers that end in ${a} or ${a + 5} and dividing each by ${n} is also correct: M1 for the list, M1 for testing at least two.` },
    ] };
  });

  RS.paperQ('H03', 'adding-primes', (r) => {
    const P = range(2, 97).filter(prime);
    const v = until(() => {
      const [p, q] = [r.pick(P.slice(2, 12)), r.pick(P.slice(3, 14))], S = 2 + p + q, D = q - p; if (D < 2 || S > 80) return false;
      const all = []; for (const x of P) for (const y of P) for (const z of P) if (x < y && y < z && x + y + z === S) all.push([x, y, z]);
      const ok = all.filter((t) => t[2] - t[1] === D); return all.length > 1 && all.length < 7 && ok.length === 1 && { p, q, S, D, all };
    });
    const T = until(() => { const q = r.pick(P.slice(5, 19)); return q !== v.p && q !== v.q && 2 + q !== v.S - 2 && q; }), other = v.all.find((t) => t[1] !== v.p);
    if (P.filter((x) => prime(T + 2 - x) && x < T + 2 - x).length !== 1) throw new Error('two answers');
    return { q: 'Remember that 1 is not a prime number.', parts: [
      { t: ['5.08.02'], q: `Two prime numbers add up to ${T + 2}. What are they?`, marks: 1, space: 16, a: `2 and ${T}`, w: [['B1', `An odd total needs one even number, and the only even prime is 2`]] },
      { t: ['5.08.02'], q: `Three different prime numbers add up to ${v.S}. The largest is ${v.D} more than the middle one. What are the three numbers?`, marks: 3, space: 40, a: `2, ${v.p} and ${v.q}`, w: [['M1', `Three odd numbers have an odd total, but ${v.S} is even, so one of the primes is 2`], ['M1', `The other two add up to ${v.S - 2}. Tries pairs of primes, such as ${other[1]} + ${other[2]} (difference ${other[2] - other[1]})`], ['A1', `${v.p} + ${v.q} = ${v.S - 2} and ${v.q} ${M} ${v.p} = ${v.D}`]], note: `Another way for the second M1: take ${v.D} from ${v.S - 2} and halve it.` },
    ] };
  });

  RS.paperQ('H03', 'ages-multiplied', (r) => {
    const [who1, who2] = r.pick([['brothers', 'sisters'], ['sisters', 'brothers'], ['friends', 'cousins']]);
    const a = until(() => { const x = r.int(4, 12), y = r.int(x + 2, 15), n = x * y; return n >= 40 && n <= 140 && range(1, 11).filter((k) => n % k === 0 && k * k < n).length > 2 && { x, y, n }; });
    const v = until(() => {
      const [x, y, z] = [r.int(2, 6), r.int(3, 10), r.int(5, 15)], n = x * y * z, all = []; if (!(x < y && y < z) || n < 60 || n > 200 || n === a.n) return false;
      for (let i = 1; i <= n; i++) if (n % i === 0) for (let j = i + 1; i * j <= n; j++) if ((n / i) % j === 0 && n / i / j > j) all.push([i, j, n / i / j]);
      const near = all.filter((t) => t[2] <= 18 && t[0] > 1), sum = x + y + z, tot = all.map((t) => t[0] + t[1] + t[2]);
      return near.length > 2 && near.length < 7 && tot.filter((s) => s === sum).length === 1 && { t: [x, y, z], n, sum, wrong: near.filter((t) => t[0] + t[1] + t[2] !== sum) };
    });
    const line = (t) => `${t.join(' × ')} (total ${t[0] + t[1] + t[2]})`;
    return { q: 'All the ages in this question are whole numbers.', parts: [
      { t: ['5.08.05', '5.02.10'], q: `The ages of two ${who1} multiply to make ${a.n}. One is ${a.y - a.x} years older than the other. How old are they?`, marks: 1, space: 18, a: `${a.x} and ${a.y}`, w: [['B1', `${a.x} × ${a.y} = ${a.n} and ${a.y} ${M} ${a.x} = ${a.y - a.x}`]] },
      { t: ['5.08.05', '5.02.10'], q: `Three ${who2} all have different ages. Their ages multiply to make ${v.n} and add up to ${v.sum}. How old are they?`, marks: 3, space: 40, a: `${v.t[0]}, ${v.t[1]} and ${v.t[2]}`, w: [['M1', `Finds three different numbers that multiply to make ${v.n}, such as ${line(v.wrong[0])}`], ['M1', `Tries another set and checks its total, such as ${line(v.wrong[1])}`], ['A1', line(v.t)]], note: 'A correct answer from any sensible trials earns all 3 marks.' },
    ] };
  });

  /* ---------- H04 Fractions of a whole (4) ---------- */
  RS.paperQ('H04', 'ribbon-and-the-rest', (r) => {
    const FR = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5]], who = r.name(), [use1, use2] = r.shuffle(['a kite', 'a parcel', 'a hat', 'a costume']);
    const v = until(() => {
      const f = r.pick(FR), g = r.pick(FR), nn = (f[1] - f[0]) * (g[1] - g[0]), dd = f[1] * g[1], h = F.gcd(nn, dd), n = nn / h, d = dd / h, L = r.int(2, 15) * n * 3, T = (L / n) * d, mid = (T * (f[1] - f[0])) / f[1];
      return f.join() !== g.join() && ![f.join(), g.join()].includes([n, d].join()) && n > 1 && d <= 20 && T >= 90 && T <= 400 && T % 5 === 0 && T % f[1] === 0 && mid % g[1] === 0 && { f, g, nn, dd, n, d, L, T, mid };
    });
    const { f, g, nn, dd, n, d, L, T, mid } = v, f2 = [f[1] - f[0], f[1]], g2 = [g[1] - g[0], g[1]];
    return { q: `${who} has a piece of ribbon. ${fr(f)} of it is used for ${use1}.\nThen ${fr(g)} **of the rest** is used for ${use2}.`, parts: [
      { t: ['5.10.04'], q: 'What fraction of the whole ribbon is left?', marks: 2, space: 26, a: `{${n}|${d}}`, w: [['M1', `${fr(f2)} is left after the first piece is used. Then ${fr(g2)} of that is left`], ['A1', `${fr(g2)} of ${fr(f2)} = {${nn}|${dd}}${nn === n ? '' : ` = {${n}|${d}}`}`]], note: `A correct drawing of a bar cut into equal parts earns the M1.${nn === n ? '' : ` Accept {${nn}|${dd}} for both marks: the skill tested is finding the fraction, not simplifying.`}` },
      { t: ['5.04.05'], needs: [0], q: `The piece of ribbon left is ${L} cm long. How long was the ribbon at the start?`, marks: 2, space: 26, unit: 'cm', a: `${T} cm`, w: [['M1', `{${n}|${d}} is ${L} cm, so {1|${d}} is ${L} ÷ ${n} = ${L / n} cm`], ['A1', `${L / n} × ${d} = ${T}`]], note: `Working back is also correct: ${mid} cm before the second piece was used (M1), then ${T} cm. Follow through from the fraction in part (a) for the M1.` },
    ] };
  });

  RS.paperQ('H04', 'half-and-some-more', (r) => {
    const who = r.name(), thing = r.pick(['stickers', 'marbles', 'football cards', 'badges', 'shells']), days = r.pick([['Monday', 'Tuesday', 'Wednesday'], ['Friday', 'Saturday', 'Sunday'], ['Wednesday', 'Thursday', 'Friday']]);
    const v = until(() => { const k = r.int(1, 5), L = r.int(2, 9), c = 2 * (L + k), b = 2 * (c + k), a = 2 * (b + k); return k !== L && a <= 120 && range(1, 400).filter((s) => { let x = s; for (let i = 0; i < 3; i++) { if (x % 2) return false; x = x / 2 - k; } return x === L; }).join() === String(a) && { k, L, a, b, c }; });
    const { k, L, a, b, c } = v;
    return { q: `${who} has some ${thing}. On ${days[0]}, ${who} gives away half of them, and then ${k} more. On ${days[1]}, ${who} gives away half of the ${thing} that are left, and then ${k} more. On ${days[2]}, the same thing happens again. Now there are ${L} ${thing} left.`, parts: [
      { t: ['6.04.03'], q: `How many ${thing} were there at the start of ${days[2]}?`, marks: 1, space: 16, a: String(c), w: [['B1', `${L} + ${k} = ${L + k} is half, so 2 × ${L + k}`]] },
      { t: ['6.04.03'], needs: [0], q: `How many ${thing} were there at the start of ${days[0]}?`, marks: 3, space: 34, a: String(a), w: [['M1', `Start of ${days[1]}: ${c} + ${k} = ${c + k}, then 2 × ${c + k} = ${b}`], ['M1', `Start of ${days[0]}: ${b} + ${k} = ${b + k}, then 2 × ${b + k}`], ['A1', `= ${a}`], ['', `Check: ${a}, ${b}, ${c}, ${L}`]], note: `Follow through from part (a) for both M marks. Doubling first and then adding ${k} is a wrong method and earns no M marks.` },
    ] };
  });

  RS.paperQ('H04', 'equal-parts-of-two-groups', (r) => {
    const [place, g1, g2] = r.pick([['chess club', 'juniors', 'seniors'], ['choir', 'children', 'adults'], ['swimming club', 'girls', 'boys'], ['running club', 'beginners', 'experts']]);
    const v = until(() => {
      const f = r.pick([[2, 3], [2, 5], [3, 4], [3, 5], [4, 5]]), g = r.pick([[1, 2], [1, 3], [1, 4], [2, 5], [2, 3], [3, 4]]); if (f[0] % g[0] || f[1] * g[0] === f[0] * g[1]) return false;
      const j = f[1], s = (g[1] * f[0]) / g[0], m = r.int(2, 5), M2 = r.int(3, 8), tot = M2 * (j + s), ways = [];
      for (let x = f[1]; x < tot; x += f[1]) if ((tot - x) % g[1] === 0 && (x * f[0]) / f[1] === ((tot - x) * g[0]) / g[1]) ways.push(x);
      return m !== M2 && j + s <= 13 && tot <= 90 && ways.length === 1 && { f, g, j, s, m, M2, tot, x: ways[0] };
    });
    const { f, g, j, s, m, M2, tot, x } = v, same = [f[0], s], t0 = f[0] * m, J = j * m, S = s * m;
    return { q: `In a ${place}, {${f[0]}|${f[1]}} of the number of ${g1} is equal to {${g[0]}|${g[1]}} of the number of ${g2}.`, parts: [
      { t: ['5.04.05'], q: `One year there are ${J} ${g1}. How many ${g2} are there?`, marks: 1, space: 24, a: String(S), w: [['', `${fr(f)} of ${J} = ${t0}`], ['B1', `${fr(g)} of the ${g2} is ${t0}, so there are ${g[0] > 1 ? `${t0} ÷ ${g[0]} × ${g[1]}` : `${t0} × ${g[1]}`} = ${S}`]] },
      { t: ['5.04.05', '5.16.03'], pre: `The next year, there are ${tot} people in the ${place} altogether. {${f[0]}|${f[1]}} of the number of ${g1} is still equal to {${g[0]}|${g[1]}} of the number of ${g2}.`, q: `How many ${g1} and how many ${g2} are there now?`, marks: 3, space: 34, lines: [g1[0].toUpperCase() + g1.slice(1), g2[0].toUpperCase() + g2.slice(1)], a: `${x} ${g1} and ${tot - x} ${g2}`,
        w: [['M1', `${g[0] === f[0] ? '' : `${fr(g)} = ${fr(same)}. `}${fr(f)} of the ${g1} equals ${fr(same)} of the ${g2}, so {1|${j}} of the ${g1} equals {1|${s}} of the ${g2}`], ['', `The ${g1} are ${j} equal parts and the ${g2} are ${s} parts of the same size`], ['M1', `${j} + ${s} = ${j + s} parts, and ${tot} ÷ ${j + s} = ${M2} in each part`], ['A1', `${j} × ${M2} = ${x} ${g1} and ${s} × ${M2} = ${tot - x} ${g2}`]], note: `Trying numbers is also correct: M1 for one pair that fits the fractions with its total, such as ${j} and ${s} (total ${j + s}), M1 for scaling it or for a second try. Both answers are needed for the A1.` },
    ] };
  });

  /* ---------- H05 Percentages and money (4) ---------- */
  RS.paperQ('H05', 'one-cut-or-two', (r) => {
    const what = r.pick(['A boat trip for a group', 'A coach for a group', 'A hall for a party', 'A bouncy castle for a day', 'A tent for a festival']);
    const win = r.pick(['A', 'B']), v = until(() => {
      const P = 20 * r.int(5, 30), x = 10 * r.int(1, 5), y = r.pick([10, 20, 25, 30, 50]), z = x + y - r.pick([0, 5, 10]), one = (P * (100 - z)) / 100, mid = (P * (100 - x)) / 100, two = (mid * (100 - y)) / 100;
      return z !== x && z !== y && z % 10 === 0 && z <= 70 && [one, mid, two].every(Number.isInteger) && (one < two ? 'A' : 'B') === win && Math.abs(one - two) >= 2 && x !== y && { P, x, y, z, one, mid, two };
    });
    const { P, x, y, z, one, mid, two } = v, best = one < two ? 'A' : 'B', gap = Math.abs(one - two);
    return { q: `${what} usually costs £${P}. Firm A takes ${z}% off this price.`, parts: [
      { t: ['5.06.12'], q: 'How much does Firm A charge?', marks: 1, space: 16, a: `£${one}`, w: [['B1', `${z}% of £${P} = £${P - one}, and £${P} ${M} £${P - one}`]] },
      { t: ['5.06.13'], needs: [0], pre: `Firm B takes ${x}% off the usual price of £${P}, and then takes ${y}% off the new price.`, q: 'Which firm is cheaper, and by how much?', marks: 3, space: 34, lines: ['Cheaper firm', 'Cheaper by'], a: `Firm ${best}, by £${gap}`, w: [['M1', `Firm B: ${x}% of £${P} = £${P - mid}, leaving £${mid}`], ['M1', `${y}% of £${mid} = £${mid - two}, leaving £${two}`], ['A1', `£${Math.max(one, two)} ${M} £${Math.min(one, two)} = £${gap}, so Firm ${best} is cheaper`]], note: `Follow through from part (a). Taking ${x + y}% off for Firm B earns no marks, because the second cut is a percentage of a smaller price.` },
    ] };
  });

  RS.paperQ('H05', 'back-to-the-old-price', (r) => {
    const [i1, i2, i3] = r.shuffle(['jacket', 'rucksack', 'scooter', 'helmet', 'lamp', 'racket']), an = (s) => 'a ' + s;
    const { P, x, Q } = until(() => { const P = r.int(20, 120), x = r.pick([10, 20, 25, 30, 40]), Q = (P * (100 - x)) / 100; return Number.isInteger(Q) && P % 5 === 0 && P !== 100 && { P, x, Q }; });
    const v = until(() => { const a = r.pick([25, 30, 35, 40, 50, 60]), b = r.pick([5, 10, 15, 20, 25, 30]), W = 10 * r.int(3, 16), g = a - b, D = (W * g) / 100; return g >= 5 && ![a, b].includes(x) && [10, 15, 20, 25, 30].includes(g) && [D, (W * a) / 100, (W * b) / 100].every(Number.isInteger) && W !== 100 && W !== P && D !== Q && { a, b, g, D, W }; });
    const step = F.gcd(100, 100 - x), stepG = v.g === 15 ? 5 : v.g === 30 ? 10 : v.g;
    return { q: 'A shop has a sale.', parts: [
      { t: ['5.06.13'], q: `The price of ${an(i1)} is cut by ${x}%. It now costs £${Q}. What was the price before the sale?`, marks: 2, space: 26, a: `£${P}`, w: [['M1', `£${Q} is ${100 - x}% of the old price, so ${step}% is ${100 - x === step ? `£${Q}` : `£${Q} ÷ ${(100 - x) / step} = ${money((Q * 100 * step) / (100 - x))}`}`], ['A1', `${100 / step} × ${money((Q * 100 * step) / (100 - x))} = £${P}`]], note: `Adding ${x}% of £${Q} is wrong and earns no marks.` },
      { t: ['5.06.13'], own: true, q: `Before the sale, a ${i2} and a ${i3} had the same price. The price of the ${i2} is cut by ${v.a}%. The price of the ${i3} is cut by ${v.b}%. Now the ${i3} costs £${v.D} more than the ${i2}. What was the price of each one before the sale?`, marks: 2, space: 30, a: `£${v.W}`, w: [['M1', `The cuts differ by ${v.a}% ${M} ${v.b}% = ${v.g}%, so ${v.g}% of the old price is £${v.D}`], ['A1', stepG === v.g ? `100% is ${100 / v.g} × £${v.D} = £${v.W}` : `${stepG}% is £${v.D} ÷ ${v.g / stepG} = ${money((v.D * 100 * stepG) / v.g)}, so 100% is £${v.W}`]], note: 'Trying a price such as £100 and scaling the difference is also a correct method.' },
    ] };
  });

  RS.paperQ('H05', 'up-and-then-down', (r) => {
    const [t1, t2] = r.shuffle(['painting', 'vase', 'clock', 'violin', 'rare coin']), [up1, u, ans] = r.pick([[true, 25, 20], [true, 100, 50], [false, 20, 25], [false, 50, 100]]), v2 = up1 ? 100 + u : 100 - u;
    const { P, x, y, up, dn } = until(() => { const P = 50 * r.int(2, 16), x = r.pick([10, 20, 30, 40, 50]), y = r.chance(0.6) ? x : r.pick([10, 20, 25, 50]), up = (P * (100 + x)) / 100, dn = (up * (100 - y)) / 100; return Number.isInteger(up) && Number.isInteger(dn) && dn !== P && ![x, y].includes(ans) && ![x, y].includes(u) && P !== 100 && { P, x, y, up, dn }; });
    return { parts: [
      { t: ['5.06.12'], q: `A ${t1} is worth £${P}. In one year its value goes up by ${x}%. What is it worth at the end of the year?`, marks: 1, space: 18, a: `£${up}`, w: [['B1', `${x}% of £${P} = £${up - P}, and £${P} + £${up - P}`]] },
      { t: ['5.06.12'], needs: [0], q: `In the second year, the value of the ${t1} from part (a) goes down by ${y}%. What is it worth at the end of the second year?`, marks: 1, space: 18, a: `£${dn}`, w: [['B1', `${y}% of £${up} = £${up - dn}, and £${up} ${M} £${up - dn}`]], note: 'Follow through from part (a).' },
      { t: ['5.06.13'], own: true, q: `The value of a ${t2} goes ${up1 ? 'up' : 'down'} by ${u}%. By what percentage must the new value go ${up1 ? 'down' : 'up'} to get back to the old value?`, marks: 2, space: 28, unit: '%', a: `${ans}%`, w: [['M1', `Tries an old value of £100: the new value is £${v2}, and it must go ${up1 ? 'down' : 'up'} by £${u}`], ['A1', u === v2 ? `£${u} is all of £${v2} = 100%` : `£${u} out of £${v2} is ${F.frac(u, v2)} = ${ans}%`]], note: `The M1 is for any starting value with the correct new value. The answer ${u}% earns no marks.` },
    ] };
  });
})();
