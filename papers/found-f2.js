/* Unstuck. Copyright (c) 2026 Mr Dholakia. All rights reserved. See LICENSE. */
/* Foundation non-calculator, slots F07 to F12. */
(function () {
  const RS = window.RS, F = RS.fmt, M = F.MINUS, { RED, SHADE } = RS.PK, HEAD = [242, 245, 248];
  const sum = (a) => a.reduce((s, v) => s + v, 0), S = (v) => F.n(v, { sep: v >= 10000 }), near = (v, k) => Math.round(v / k) * k;
  const pounds = (p) => (p % 100 ? '£' + (p / 100).toFixed(2) : '£' + p / 100);
  /** keep making values until they pass the test */
  const until = (make, ok) => { for (let i = 0; i < 20000; i++) { const v = make(); if (v && ok(v)) return v; } throw new Error('no values found'); };
  /** a table. rows: text in each cell; a cell { v } is a gap, filled in red when full is true. ws: widths in mm */
  const table = (rows, ws, { full = false, head = true, side = false, rh = 8 } = {}) => ({ w: sum(ws) + 2, h: rows.length * rh + 2, draw(d) {
    rows.forEach((row, i) => { let x = 1; row.forEach((c, j) => {
      const y = 1 + i * rh, gap = c !== null && typeof c === 'object';
      d.poly([[x, y], [x + ws[j], y], [x + ws[j], y + rh], [x, y + rh]], { w: 0.3, fill: (head && i === 0) || (side && j === 0) ? HEAD : undefined });
      if (!gap) d.text(String(c), x + ws[j] / 2, y + rh / 2, { size: 9.5, bold: head && i === 0 }); else if (full) d.text(String(c.v), x + ws[j] / 2, y + rh / 2, { size: 9.5, bold: true, color: RED });
      x += ws[j];
    }); });
  } });
  /** cards in a row, with a letter under each one if letters is true */
  const cards = (list, w = 24, letters = false) => ({ w: list.length * (w + 5) - 3, h: letters ? 19 : 14, draw(d) {
    list.forEach((t, i) => { const x = 1 + i * (w + 5); d.poly([[x, 1], [x + w, 1], [x + w, 12], [x, 12]], { fill: HEAD, w: 0.4 }); d.text(String(t), x + w / 2, 6.5, { size: 10.5 }); if (letters) d.text('ABCDEF'[i], x + w / 2, 16, { size: 10, bold: true }); });
  } });

  /* ---------- F07 rounding and estimating ---------- */
  const BIG = ['7.02.01', '5.01.02'], EST = ['7.02.05', '5.02.03'];

  RS.paperQ('F07', 'round-then-check', (r) => {
    const n = until(() => r.int(1200, 8900), (v) => v % 100 > 9 && Math.abs(v % 100 - 50) > 5 && v % 10 && near(v, 100) % 1000);
    const w = r.int(11, 48), t = r.pick([1, 2, 3, 6, 7, 8, 9]), dec = w + t / 10;
    const { a, b, A, B } = until(() => { const A = 10 * r.int(2, 9), B = 10 * r.int(2, 6); return { A, B, a: A + r.pick([-2, -1, 1, 2]), b: B + r.pick([-2, -1, 1, 2]) }; }, ({ A, B, a, b }) => A !== B && a * b % 10 !== 0);
    const who = r.name();
    return { cols: 2, parts: [
      { t: BIG, q: `Round ${S(n)} to the nearest 100.`, marks: 1, a: S(near(n, 100)) },
      { t: ['5.06.04', '7.02.02'], q: `Round ${F.n(dec)} to the nearest whole number.`, marks: 1, a: Math.round(dec) },
      { t: EST, full: true, q: `Estimate the answer to ${a} × ${b}. First round each number to the nearest 10.`, marks: 2, a: S(A * B), w: [['M1', `${A} × ${B}`], ['A1', S(A * B)]] },
      { t: EST, needs: [2], full: true, q: `${who} says that ${a} × ${b} = ${S(a * b * 10)}. Use your estimate to explain why this must be wrong.`, marks: 1, space: 14, line: false, a: `The answer should be about ${S(A * B)}, so ${S(a * b * 10)} is much too big.`, w: [['B1', 'Says that it is much bigger than the estimate']], note: 'Follow through from the pupil’s estimate in part (c), if it is much smaller.' },
    ] };
  });

  RS.paperQ('F07', 'which-card', (r) => {
    const H = 1000 * r.int(3, 8), K = H - 1000 + 100 * r.int(1, 4), odd = (lo, hi) => until(() => r.int(lo, hi), (v) => v % 10 !== 0);
    const x = H - odd(150, 480), y = [K - odd(11, 45), K + odd(11, 45)], z = [H + odd(520, 890), H - 1000 - odd(60, 290)], list = r.shuffle([x, ...y, ...z]), two = list.filter((v) => y.includes(v));
    const T = 10 * r.int(4, 19), N = 10 * r.int(2, 5), n = N + r.pick([-1, 1, -2, 2]), p = r.int(3, 9), price = 100 * p + r.pick([-5, -10, 5, 10]), [what, place] = r.pick([['tickets', 'a show'], ['tickets', 'a zoo'], ['tickets', 'a match'], ['tickets', 'a museum']]);
    return { q: 'Here are five number cards.', diagram: cards(list.map(S)), parts: [
      { t: BIG, q: `Which number is ${S(H)} when it is rounded to the nearest 1000?`, marks: 1, a: S(x) },
      { t: BIG, q: `Which two numbers are ${S(K)} when they are rounded to the nearest 100?`, marks: 1, lines: ['', 'and'], a: `${S(two[0])} and ${S(two[1])}`, w: [['B1', 'Both numbers, and no others']] },
      { t: BIG, own: true, q: `A whole number is rounded to the nearest 10. The answer is ${T}. What is the smallest number it could be?`, marks: 1, a: T - 5 },
      { t: EST, own: true, q: `One ticket for ${place} costs ${pounds(price)}. Estimate the cost of ${n} ${what}. Show the rounded numbers you use.`, marks: 2, a: `£${N * p}`, w: [['M1', `${N} × £${p}`], ['A1', `£${N * p}`]], note: 'Accept other sensible roundings, with the answer that follows.' },
    ] };
  });

  RS.paperQ('F07', 'table-and-shopping', (r) => {
    const mk = (k) => until(() => 1000 * k + r.int(101, 899), (v) => [10, 100, 1000].every((m) => { const q = v % m / m; return q > 0.05 && q < 0.95 && Math.abs(q - 0.5) > 0.05; }) && near(v, 10) !== near(v, 100) && near(v, 100) !== near(v, 1000));
    const k = r.shuffle([2, 3, 4, 5, 6, 7, 8]), rows = [mk(k[0]), mk(k[1])], T = (full) => table([['Number', 'Nearest 10', 'Nearest 100', 'Nearest 1000'], ...rows.map((v) => [S(v), ...[10, 100, 1000].map((m) => ({ v: S(near(v, m)) }))])], [30, 32, 32, 32], { full });
    const up = r.chance(0.5), sg = up ? -1 : 1, whole = until(() => [r.int(3, 9), r.int(10, 14), r.int(3, 9)], (v) => new Set(v).size === 3), cost = whole.map((v) => 100 * v + sg * r.pick([5, 8, 10, 15, 20]));
    const things = r.pick([['book', 'bag', 'folder'], ['ball', 'bat', 'cap'], ['mug', 'lamp', 'plate'], ['scarf', 'jumper', 'hat']]), who = r.name(), tot = sum(whole);
    return { parts: [
      { t: BIG, q: 'Round each number. Complete the table.', marks: 2, space: 0, diagram: T(false), ad: T(true), a: rows.map((v) => `${S(v)}: ${[10, 100, 1000].map((m) => S(near(v, m))).join(', ')}`).join(';  '), w: [['B2', 'All six correct (B1 for four or five correct)']] },
      { t: EST, pre: `A ${things[0]} costs ${pounds(cost[0])}, a ${things[1]} costs ${pounds(cost[1])} and a ${things[2]} costs ${pounds(cost[2])}.`, q: 'Round each price to the nearest pound. Then estimate the total cost.', marks: 2, a: `£${tot}`, w: [['M1', whole.map((v) => '£' + v).join(' + ')], ['A1', `£${tot}`]] },
      { t: EST, needs: [1], q: `${who} has £${tot}. Is this enough to buy all three things? Explain how you know without adding the exact prices.`, marks: 1, space: 14, line: false, a: up ? 'Yes. Every price was rounded up, so the exact total is less.' : 'No. Every price was rounded down, so the exact total is more.', w: [['B1', `${up ? 'Yes' : 'No'}, with a reason about rounding ${up ? 'up' : 'down'}`]] },
    ] };
  });

  /* ---------- F08 averages ---------- */
  const MODE = ['5.14.01', '7.04.01'], MEDIAN = ['5.14.02', '7.04.01'], MEAN = ['5.14.03', '7.04.01'], RANGE = ['5.14.04', '7.04.01'];

  RS.paperQ('F08', 'five-numbers', (r) => {
    const v = until(() => Array.from({ length: 5 }, () => r.int(1, 15)), (v) => { const s = v.slice().sort((a, b) => a - b), m = sum(v) / 5; return Number.isInteger(m) && m !== s[2] && v.find((x, i) => v.indexOf(x) !== i) !== s[2] && new Set(v).size === 4 && String(s) !== String(v) && v[2] !== s[2] && s[4] - s[0] >= 6 && s[4] - s[0] !== m; });
    const s = v.slice().sort((a, b) => a - b), mode = v.find((x, i) => v.indexOf(x) !== i), what = r.pick(['Five friends say how many books they read last term.', 'A shop writes down how many bikes it sells on each of five days.', 'Five pupils count the birds they see in a park.', 'Five pupils count the coins in their pockets.']);
    return { q: `${what} Here are the numbers.\n**${v.join(',   ')}**`, cols: 2, parts: [
      { t: MODE, q: 'Write down the mode.', marks: 1, a: mode },
      { t: RANGE, q: 'Work out the range.', marks: 1, a: s[4] - s[0], w: [['B1', `${s[4]} ${M} ${s[0]} = ${s[4] - s[0]}`]] },
      { t: MEDIAN, q: 'Find the median.', marks: 2, space: 24, a: s[2], w: [['M1', `In order: ${s.join(', ')}`], ['A1', `The middle number is ${s[2]}`]] },
      { t: MEAN, q: 'Work out the mean.', marks: 2, space: 24, a: sum(v) / 5, w: [['M1', `${v.join(' + ')} = ${sum(v)}, then ${sum(v)} ÷ 5`], ['A1', sum(v) / 5 + '']] },
    ] };
  });

  RS.paperQ('F08', 'dot-plot', (r) => {
    const f = until(() => Array.from({ length: 7 }, () => r.int(0, 4)), (f) => { const n = sum(f), mx = Math.max(...f), on = f.map((k, i) => (k ? i : -1)).filter((i) => i >= 0), span = on[on.length - 1] - on[0]; return (n === 7 || n === 9) && on.length >= 4 && span >= 3 && span <= 5 && f.filter((x) => x === mx).length === 1 && f.flatMap((k, i) => Array(k).fill(i))[(n - 1) / 2] !== f.indexOf(mx) && sum(f.map((k, i) => k * i)) % n === 0; });
    const vals = f.flatMap((k, i) => Array(k).fill(i)), n = vals.length, mid = (n + 1) / 2, mode = f.indexOf(Math.max(...f)), tot = sum(vals), used = f.filter((k) => k);
    const [what, one, each, plural] = r.pick([['goals a team scores in each match', 'match', 'Number of goals', 'matches'], ['pets that each pupil in a club has', 'pupil', 'Number of pets', 'pupils'], ['letters that come to a house each day', 'day', 'Number of letters', 'days']]);
    return { q: `The dot plot shows the number of ${what}. Each dot is one ${one}.`, side: true, diagram: { w: 62, h: 42, draw(d) {
      d.line(3, 30, 59, 30, { w: 0.45 }); f.forEach((k, i) => { const x = 7 + i * 8; d.line(x, 30, x, 31.5, { w: 0.4 }); d.text(String(i), x, 34.5, { size: 9 }); for (let j = 0; j < k; j++) d.circle(x, 26 - j * 6, 1.8, { fill: [60, 68, 80], w: 0.2 }); }); d.text(each, 31, 40, { size: 9 });
    } }, parts: [
      { t: ['5.03.04'], solo: true, q: `How many ${plural} are shown?`, marks: 1, a: n, w: [['B1', `Counts the dots: ${used.join(' + ')} = ${n}`]] },
      { t: MODE, q: 'What is the mode?', marks: 1, a: mode, w: [['B1', `${mode} has the most dots`]] },
      { t: RANGE, q: 'Work out the range.', marks: 1, a: vals[n - 1] - vals[0], w: [['B1', `${vals[n - 1]} ${M} ${vals[0]} = ${vals[n - 1] - vals[0]}`]] },
      { t: MEDIAN, q: 'Find the median.', marks: 1, a: vals[mid - 1], w: [['B1', `In order: ${vals.join(', ')}. The ${mid}th number is ${vals[mid - 1]}`]] },
      { t: MEAN, q: 'Work out the mean.', marks: 2, space: 24, a: tot / n, w: [['M1', `Total = ${vals.join(' + ')} = ${tot}, then ${tot} ÷ ${n}`], ['A1', tot / n + '']] },
    ] };
  });

  RS.paperQ('F08', 'two-players', (r) => {
    const rng = (v) => Math.max(...v) - Math.min(...v);
    const { a, b, k } = until(() => ({ a: Array.from({ length: 4 }, () => r.int(2, 14)), b: Array.from({ length: 4 }, () => r.int(2, 14)), k: r.int(1, 3) }), ({ a, b }) => sum(a) % 4 === 0 && sum(b) % 4 === 0 && sum(a) !== sum(b) && Math.abs(rng(a) - rng(b)) >= 2 && Math.min(rng(a), rng(b)) >= 2 && new Set(a).size >= 3 && new Set(b).size >= 3);
    const A = r.name(), B = until(() => r.name(), (v) => v !== A), mb = sum(b) / 4, rest = b.filter((_, i) => i !== k), low = rng(a) < rng(b) ? A : B, game = r.pick(['quiz', 'spelling game', 'word game', 'card game']);
    return { q: `${A} and ${B} play a ${game} four times. The table shows their scores. One of ${B}’s scores is missing.`, diagram: table([['', 'Game 1', 'Game 2', 'Game 3', 'Game 4'], [A, ...a], [B, ...b.map((v, i) => (i === k ? '?' : v))]], [26, 22, 22, 22, 22], { side: true, rh: 7.5 }), cols: 2, parts: [
      { t: MEAN, full: true, q: `Work out ${A}’s mean score.`, marks: 2, a: sum(a) / 4, w: [['M1', `${a.join(' + ')} = ${sum(a)}, then ${sum(a)} ÷ 4`], ['A1', sum(a) / 4 + '']] },
      { t: ['5.14.06', '7.04.02'], full: true, pre: `${B}’s mean score is ${mb}.`, q: `Work out the total of ${B}’s four scores.`, marks: 1, a: 4 * mb, w: [['B1', `4 × ${mb} = ${4 * mb}`]] },
      { t: ['5.14.06', '7.04.02'], needs: [1], full: true, q: `Work out ${B}’s missing score.`, marks: 1, a: b[k], w: [['B1', `${4 * mb} ${M} ${sum(rest)} = ${b[k]}`]], note: 'Follow through from part (b).' },
      { t: RANGE, needs: [1, 2], full: true, q: 'Who has the smaller range? Work out both ranges to show how you know.', marks: 2, a: `${low}`, w: [['M1', `${A}: ${Math.max(...a)} ${M} ${Math.min(...a)} = ${rng(a)}, or ${B}: ${Math.max(...b)} ${M} ${Math.min(...b)} = ${rng(b)}`], ['A1', `${rng(a)} and ${rng(b)}, so ${low}`]], note: 'Follow through from part (c).' },
    ] };
  });

  /* ---------- F09 ratio ---------- */
  const SIMP = ['7.14.01', '5.16.02'], SHARE = ['7.14.03'], PROB = ['7.14.04', '5.16.03'];
  const PAIRS = [[1, 2], [1, 3], [2, 3], [3, 2], [3, 4], [4, 3], [2, 5], [5, 2], [3, 5], [4, 1], [3, 1], [5, 3], [1, 4]];

  RS.paperQ('F09', 'counters', (r) => {
    // one number of the ratio is 1, so part (d) is one step
    const { p, q, k } = until(() => { const [p, q] = r.pick([[1, 2], [2, 1], [1, 3], [3, 1], [1, 4], [4, 1], [1, 5], [5, 1]]); return { p, q, k: r.int(2, 5) }; }, ({ p, q, k }) => (p + q) * k >= 8 && (p + q) * k <= 18), n = (p + q) * k;
    const cs = r.shuffle([...Array(p * k).fill(1), ...Array(q * k).fill(0)]), per = Math.ceil(n / 2), m = r.not(5, 9, [k]);
    const { a, b, u } = until(() => { const [a, b] = r.pick(PAIRS.filter((v) => Math.min(...v) > 1)); return { a, b, u: r.int(3, 9) }; }, ({ a, b, u }) => a + b !== p + q && (a + b) * u <= 60), A = r.name(), B = until(() => r.name(), (v) => v !== A);
    return { q: 'Here are some black counters and some white counters.', diagram: { w: per * 9 + 2, h: 19, draw(d) { cs.forEach((c, i) => d.circle(5 + (i % per) * 9, 5 + Math.floor(i / per) * 9, 3.4, { w: 0.45, fill: c ? [50, 56, 66] : [255, 255, 255] })); } }, cols: 2, parts: [
      { t: ['5.16.01'], q: 'Write down the ratio of black counters to white counters.', marks: 1, a: `${p * k} : ${q * k}`, w: [['B1', `${p * k} black and ${q * k} white`]], note: `Accept an equal ratio, such as ${p} : ${q}.` },
      { t: SIMP, needs: [0], q: 'Write your ratio in its simplest form.', marks: 1, a: `${p} : ${q}`, w: [['B1', `Divide both numbers by ${k}`]] },
      { t: ['5.16.01'], q: 'What fraction of the counters are black?', marks: 1, a: F.frac(p, p + q), w: [['B1', `{${p * k}|${n}} = ${F.frac(p, p + q)}`]], note: `Accept {${p * k}|${n}}.` },
      { t: PROB, needs: [0, 1], q: `A box has black and white counters in the same ratio. It has ${p * m} black counters. How many white counters are there?`, marks: 1, a: q * m, w: [['B1', p === 1 ? `${m} × ${q} = ${q * m}` : `${p * m} ÷ ${p} = ${m}`]] },
      { t: SHARE, own: true, full: true, q: `${A} and ${B} share £${(a + b) * u} in the ratio ${a} : ${b}. How much does each person get?`, marks: 2, space: 24, lines: [`${A}  £`, `${B}  £`], a: `${A} gets £${a * u} and ${B} gets £${b * u}`, w: [['M1', `${a + b} parts, and ${(a + b) * u} ÷ ${a + b} = ${u}`], ['A1', `${a} × £${u} = £${a * u} and ${b} × £${u} = £${b * u}`]] },
    ] };
  });

  RS.paperQ('F09', 'match-and-mix', (r) => {
    const four = until(() => r.shuffle(PAIRS).slice(0, 4), (v) => new Set(v.map(([a, b]) => Math.min(a, b) + ',' + Math.max(a, b))).size >= 3), ks = r.shuffle([2, 3, 4, 5]), left = four.slice(0, 3), right = r.shuffle(four), key = left.map((v) => 'PQRS'[right.indexOf(v)]);
    const tab = table([['', 'Ratio', '', 'Simplest form'], ...[0, 1, 2, 3].map((i) => [i < 3 ? 'ABC'[i] : '', i < 3 ? left[i].map((x) => x * ks[i]).join(' : ') : '', 'PQRS'[i], right[i].join(' : ')])], [10, 32, 10, 32], { rh: 7 });
    const [p, q] = r.pick([[2, 3], [3, 2], [3, 4], [2, 5], [5, 2], [3, 5], [4, 3]]), k = r.int(3, 6), m = r.not(4, 9, [k]), [one, two, mix] = r.pick([['yellow', 'blue', 'green'], ['red', 'yellow', 'orange'], ['red', 'white', 'pink'], ['black', 'white', 'grey']]);
    return { parts: [
      { t: SIMP, q: 'Match each ratio to its simplest form. One simplest form is not used. Write P, Q, R or S for each ratio.', diagram: tab, marks: 2, space: 0, lines: ['A', 'B', 'C'], a: key.map((l, i) => `${'ABC'[i]} is ${l}`).join(',  '), w: [['B2', 'All three correct (B1 for one or two correct)'], ['', left.map((v, i) => `${v.map((x) => x * ks[i]).join(' : ')} = ${v.join(' : ')}`).join(',   ')]] },
      { t: PROB, pre: `To make ${mix} paint, ${one} paint and ${two} paint are mixed in the ratio ${p} : ${q}.`, q: `A painter uses ${p * k} litres of ${one} paint. How many litres of ${two} paint are needed?`, marks: 2, space: 20, unit: 'litres', a: `${q * k} litres`, w: [['M1', `${p * k} ÷ ${p} = ${k}`], ['A1', `${q} × ${k} = ${q * k}`]] },
      { t: SHARE, needs: [1], q: `How many litres of ${one} paint are needed to make ${(p + q) * m} litres of ${mix} paint?`, marks: 2, space: 20, unit: 'litres', a: `${p * m} litres`, w: [['M1', `${p + q} parts, and ${(p + q) * m} ÷ ${p + q} = ${m}`], ['A1', `${p} × ${m} = ${p * m}`]] },
    ] };
  });

  RS.paperQ('F09', 'gaps-trip-sweets', (r) => {
    const [[a, b], [c, d]] = until(() => r.shuffle(PAIRS.filter(([x, y]) => x > 1 && y > 1)).slice(0, 2), ([u, v]) => u[0] + u[1] !== v[0] + v[1]), k1 = r.int(3, 6), k2 = r.not(3, 7, [k1]);
    const n = r.pick([6, 8, 10, 12]), ad = r.int(3, 6), j = r.not(3, 6, [ad, ad - 1]), kids = n * j + r.int(2, n - 2);
    const { p, q, u } = until(() => ({ p: r.int(1, 5), q: r.int(2, 7), u: r.int(3, 8) }), ({ p, q, u }) => q - p >= 2 && F.gcd(p, q) === 1 && (p + q) * u <= 60 && p + q >= 4), A = r.name(), B = until(() => r.name(), (v) => v !== A), it = r.pick(['stickers', 'cards', 'marbles', 'grapes']);
    return { cols: 2, parts: [
      { t: ['5.16.02', '7.14.01'], q: `${a} : ${b} = ${a * k1} : ?\nWrite down the missing number.`, marks: 1, a: b * k1, w: [['B1', `${a} × ${k1} = ${a * k1}, so ${b} × ${k1} = ${b * k1}`]] },
      { t: ['5.16.02', '7.14.01'], q: `? : ${d} = ${c * k2} : ${d * k2}\nWrite down the missing number.`, marks: 1, a: c, w: [['B1', `${d * k2} ÷ ${k2} = ${d}, so ${c * k2} ÷ ${k2} = ${c}`]] },
      { t: PROB, pre: `On a school trip there must be at least 1 adult for every ${n} children.`, q: `${ad} adults go. What is the greatest number of children that can go?`, full: true, marks: 1, a: ad * n, w: [['B1', `${ad} × ${n} = ${ad * n}`]] },
      { t: PROB, needs: [2], full: true, q: `Another day, ${kids} children go. What is the smallest number of adults needed?`, marks: 1, a: j + 1, w: [['B1', `${kids} ÷ ${n} = ${j} remainder ${kids - n * j}, so one more adult is needed: ${j + 1}`]] },
      { t: SHARE, full: true, q: `${A} and ${B} share ${(p + q) * u} ${it} in the ratio ${p} : ${q}. How many more does ${B} get than ${A}?`, marks: 2, space: 24, a: (q - p) * u, w: [['M1', `${(p + q) * u} ÷ ${p + q} = ${u}`], ['A1', `${q * u} ${M} ${p * u} = ${(q - p) * u}`]], note: `Also correct: ${q - p === 1 ? '1 part' : q - p + ' parts'} more, ${q - p} × ${u}.` },
    ] };
  });

  /* ---------- F10 simplifying and substituting ---------- */
  const LIKE = ['7.03.04', '7.12.01'], TIMES = ['7.03.02', '7.12.01'], SUB = ['7.12.05', '6.04.05'];

  RS.paperQ('F10', 'short-expressions', (r) => {
    const [l1, l2] = r.shuffle(['a', 'c', 'k', 'm', 'n', 't']), a = r.int(3, 8), b = r.int(3, 6), c = r.not(2, 5, [a, b, a + b - 1, a + b]), m = r.int(2, 5), n = r.not(2, 6, [m]);
    const x1 = r.int(2, 6), y1 = r.int(2, 5), y2 = r.int(2, 6), { P, Q, k, plus } = until(() => ({ P: r.int(3, 9), Q: r.int(2, 9), k: r.int(3, 6), plus: r.chance(0.4) }), ({ P, Q, k, plus }) => P !== Q && k !== Q && (plus || k * P - Q >= 5));
    return { cols: 2, parts: [
      { t: LIKE, q: `Simplify   ${a}${l1} + ${b}${l1} ${M} ${c}${l1}`, marks: 1, a: F.term(a + b - c, l1) },
      { t: TIMES, q: `Simplify   ${m} × ${n}${l2}`, marks: 1, a: `${m * n}${l2}` },
      { t: LIKE, q: `Simplify   ${x1}x + ${y1}y + x + ${y2}y`, marks: 1, a: `${x1 + 1}x + ${y1 + y2}y`, note: 'x means 1x.' },
      { t: SUB, full: true, q: `Find the value of ${k}p ${plus ? '+' : M} q when p = ${P} and q = ${Q}.`, marks: 2, a: k * P + (plus ? Q : -Q), w: [['M1', `${k} × ${P} ${plus ? '+' : M} ${Q}`], ['A1', `${k * P} ${plus ? '+' : M} ${Q} = ${k * P + (plus ? Q : -Q)}`]], note: `${k}p means ${k} × p, not ${k}${P}.` },
    ] };
  });

  RS.paperQ('F10', 'perimeter-expression', (r) => {
    const { t, s, a, b } = until(() => ({ t: r.int(2, 3), s: r.int(4, 6), a: r.int(2, 5), b: r.int(4, 12) }), ({ t, s, a, b }) => 2 * b > (s - t) * a + 4 && b < t * a + 6 && a !== b), P = (s + t) * a + 2 * b;
    const sh = r.pick([['square', 4], ['regular pentagon', 5], ['regular hexagon', 6], ['regular octagon', 8]]), opt = r.shuffle([`${sh[1]}n`, `n + ${sh[1]}`, `n^${sh[1]}`]);
    return { q: 'The diagram shows a shape with four sides. All the lengths are in centimetres.', side: true, diagram: { w: 60, h: 36, draw(d) {
      d.poly([[8, 29], [52, 29], [41, 7], [19, 7]], { fill: HEAD, w: 0.45 }); d.text(t + 'a', 30, 3.5); d.text(s + 'a', 30, 33); d.text('b', 9.5, 17); d.text('b', 50.5, 17);
    } }, parts: [
      { t: LIKE, q: 'Write an expression for the perimeter. Give your answer in its simplest form.', marks: 2, space: 18, a: `${s + t}a + 2b`, w: [['M1', `${t}a + b + ${s}a + b`], ['A1', `${s + t}a + 2b`]] },
      { t: SUB, needs: [0], q: `Find the perimeter when a = ${a} and b = ${b}.`, marks: 2, space: 18, unit: 'cm', a: `${P} cm`, w: [['M1', `${s + t} × ${a} + 2 × ${b}`], ['A1', `${(s + t) * a} + ${2 * b} = ${P}`]], note: 'Follow through from part (a).' },
      { t: ['6.08.02', '6.04.01'], own: true, q: `Each side of a ${sh[0]} is n cm long. Which expression gives its perimeter in cm? Write A, B or C.`, diagram: cards(opt, 26, true), marks: 1, a: `${'ABC'[opt.indexOf(sh[1] + 'n')]} (${sh[1]}n)`, w: [['B1', `A ${sh[0]} has ${sh[1]} equal sides: ${sh[1]} × n = ${sh[1]}n`]] },
    ] };
  });

  RS.paperQ('F10', 'true-false-hire', (r) => {
    const YES = [['n + n + n = 3n', 'three lots of n'], ['5a × 2 = 10a', '5 × 2 = 10'], ['b + 4b = 5b', '1 + 4 = 5'], ['6c + 2c = 8c', '6 + 2 = 8']], NO = [[`4b ${M} b = 4`, '4b − b = 3b'], ['2a + 3b = 5ab', '2a and 3b are not like terms'], ['n + 5 = 5n', '5n means 5 × n'], ['c × c = 2c', 'c × c = c^2'], [`7k ${M} 7 = k`, '7k and 7 are not like terms']];
    const y = r.int(1, 2), st = r.shuffle([...r.shuffle(YES).slice(0, y).map((v) => [...v, 'True']), ...r.shuffle(NO).slice(0, 3 - y).map((v) => [...v, 'False'])]);
    const { rate, fix, h1, h2 } = until(() => ({ rate: r.int(3, 9), fix: r.int(4, 15), h1: r.int(2, 5), h2: r.int(6, 10) }), ({ rate, fix, h1, h2 }) => rate !== fix && rate * h2 + fix !== 100), T = rate * h2 + fix, thing = r.pick(['bike', 'boat', 'canoe', 'kayak', 'scooter']);
    return { parts: [
      { t: ['7.12.01', '7.03.04'], q: 'Write **True** if the two sides are always equal. Write **False** if they are not.', diagram: table([['A', 'B', 'C'], st.map((v) => v[0])], [40, 40, 40]), marks: 2, space: 0, lines: ['A', 'B', 'C'], a: st.map((v, i) => `${'ABC'[i]} ${v[2]}`).join(',  '), w: [['B2', 'All three correct (B1 for two correct)'], ['', st.map((v, i) => `${'ABC'[i]}: ${v[1]}`).join(';   ')]] },
      { t: SUB, pre: `The cost, £C, to hire a ${thing} for h hours is given by the formula   **C = ${rate}h + ${fix}**`, q: `Work out the cost of hiring the ${thing} for ${h1} hours.`, marks: 1, a: `£${rate * h1 + fix}`, w: [['B1', `${rate} × ${h1} + ${fix} = ${rate * h1 + fix}`]] },
      { t: ['7.12.05', '6.04.03'], needs: [1], q: `A visitor pays £${T}. For how many hours do they hire the ${thing}?`, marks: 2, unit: 'hours', a: `${h2} hours`, w: [['M1', `${T} ${M} ${fix} = ${rate * h2}`], ['A1', `${rate * h2} ÷ ${rate} = ${h2}`]] },
    ] };
  });

  /* ---------- F11 solving equations ---------- */
  const EQ = ['7.03.07', '7.12.06'], BOTH = ['7.03.08', '7.16.05'];

  RS.paperQ('F11', 'one-and-two-steps', (r) => {
    const v = until(() => ({ x: r.int(4, 15), a: r.int(3, 9), y: r.int(3, 9), b: r.int(3, 7), n: r.int(3, 9), c: r.int(3, 5), d: r.int(2, 9), e: r.int(3, 5), q: r.int(4, 7), f: r.int(1, 3), sub: r.chance(0.5) }), (v) => new Set([v.x, v.y, v.n, v.e * v.q]).size === 4 && v.b !== v.c && (v.sub ? v.x > v.a : true));
    const { x, a, y, b, n, c, d, e, q, f, sub } = v, p = e * q;
    return { q: 'Solve these equations.', cols: 2, parts: [
      { t: EQ, q: sub ? `x ${M} ${a} = ${x - a}` : `x + ${a} = ${x + a}`, marks: 1, a: `x = ${x}`, w: [['B1', sub ? `x = ${x - a} + ${a}` : `x = ${x + a} ${M} ${a}`]] },
      { t: EQ, q: `${b}y = ${b * y}`, marks: 1, a: `y = ${y}`, w: [['B1', `y = ${b * y} ÷ ${b}`]] },
      { t: EQ, q: `${c}n + ${d} = ${c * n + d}`, marks: 2, space: 24, a: `n = ${n}`, w: [['M1', `${c}n = ${c * n}`], ['A1', `n = ${n}`]] },
      { t: EQ, q: `{p|${e}} ${M} ${f} = ${q - f}`, marks: 2, space: 24, a: `p = ${p}`, w: [['M1', `{p|${e}} = ${q}`], ['A1', `p = ${q} × ${e} = ${p}`]] },
    ] };
  });

  RS.paperQ('F11', 'machine-and-mystery', (r) => {
    const { k, c, sub, i1, i2 } = until(() => ({ k: r.int(3, 6), c: r.int(2, 9), sub: r.chance(0.5), i1: r.int(2, 6), i2: r.int(5, 12) }), ({ k, c, i1, i2 }) => k !== c && i1 !== i2 && k * i1 - c > 0), sg = sub ? M : '+', out = (i) => k * i + (sub ? -c : c);
    const { a, b, n } = until(() => ({ a: r.int(3, 7), b: r.int(2, 9), n: r.int(3, 9) }), ({ a, b, n }) => a !== b && n !== i2 && a !== k && a * n - b > 0), minus = !sub, R = minus ? a * n - b : a * n + b, s2 = minus ? M : '+', who = r.name();
    const good = `${a}n ${s2} ${b} = ${R}`, opt = r.shuffle([good, `${a}(n ${s2} ${b}) = ${R}`, `${b}n ${s2} ${a} = ${R}`]), L = 'ABC'[opt.indexOf(good)];
    const arrow = (d, x1, x2) => { d.line(x1, 8, x2, 8, { w: 0.5 }); d.poly([[x2, 8], [x2 - 2.5, 6.7], [x2 - 2.5, 9.3]], { fill: [40, 48, 64], w: 0.1 }); };
    return { parts: [
      { t: ['6.04.02'], pre: 'Here is a number machine.', diagram: { w: 124, h: 16, draw(d) { d.text('Input', 7, 8, { size: 10 }); arrow(d, 15, 29); arrow(d, 53, 69); arrow(d, 93, 107); d.text('Output', 116, 8, { size: 10 }); [[30, `× ${k}`], [70, `${sg} ${c}`]].forEach(([x, t]) => { d.poly([[x, 1.5], [x + 22, 1.5], [x + 22, 14.5], [x, 14.5]], { fill: SHADE, w: 0.45 }); d.text(t, x + 11, 8, { size: 11 }); }); } }, q: `The input is ${i1}. Work out the output.`, marks: 1, a: out(i1), w: [['B1', `${i1} × ${k} ${sg} ${c} = ${out(i1)}`]] },
      { t: ['6.04.02', '6.04.03'], needs: [0], q: `The output is ${out(i2)}. Work out the input.`, marks: 2, a: i2, w: [['M1', `${out(i2)} ${sub ? '+' : M} ${c} = ${k * i2}`], ['A1', `${k * i2} ÷ ${k} = ${i2}`]] },
      { t: ['7.03.09', '7.12.07'], pre: `${who} thinks of a number, n. ${who} multiplies it by ${a} and then ${minus ? 'subtracts' : 'adds'} ${b}. The answer is ${R}.`, q: 'Which equation shows this? Write A, B or C.', diagram: cards(opt, 36, true), marks: 1, a: L, w: [['B1', good]] },
      { t: EQ, needs: [2], q: `Find ${who}’s number.`, marks: 2, a: n, w: [['M1', `${a}n = ${a * n}`], ['A1', `n = ${n}`]], note: 'Accept working backwards from the answer without algebra.' },
    ] };
  });

  RS.paperQ('F11', 'balance-scales', (r) => {
    const { b, c, x } = until(() => ({ b: r.int(2, 4), c: r.int(2, 9), x: r.int(3, 9) }), ({ b, c, x }) => x !== c), R = b * x + c;
    const { k, m, t, ok } = until(() => ({ k: r.int(3, 6), m: r.int(2, 9), t: r.int(4, 8), ok: r.chance(0.4) }), ({ k, m, t }) => k * t - m > 5 && k !== b && t !== x), rhs = k * t - m + (ok ? 0 : r.pick([-3, -2, 2, 3]));
    const { p, q, w } = until(() => ({ p: r.int(4, 7), q: r.int(2, 4), w: r.int(2, 8) }), ({ p, q, w }) => p - q >= 2 && w !== x && w !== t);
    return { q: `The scales balance. Each box has a mass of x kg.`, side: true, diagram: { w: 66, h: 34, draw(d) {
      d.line(33, 21, 33, 29, { w: 0.6 }); d.poly([[25, 32], [41, 32], [33, 28]], { fill: SHADE, w: 0.4 }); d.line(17, 21, 52, 21, { w: 0.7 });
      d.line(1, 17, 36, 17, { w: 0.7 }); d.line(17, 17, 17, 21, { w: 0.5 }); d.line(43, 17, 62, 17, { w: 0.7 }); d.line(52, 17, 52, 21, { w: 0.5 });
      const wd = 9 * b + 11, x0 = 18.5 - wd / 2; let i = 0;
      const n = Math.min(b, 2); for (; i < b; i++) { const row = i < n ? 0 : 1, bx = 3 + (i % n) * 9, by = 17 - 7.5 * (row + 1); d.poly([[bx, by], [bx + 8, by], [bx + 8, by + 7.5], [bx, by + 7.5]], { fill: SHADE, w: 0.4 }); d.text('x', bx + 4, by + 3.7, { size: 9.5 }); }
      const wt = (cx, t) => { d.poly([[cx - 6, 17], [cx + 6, 17], [cx + 5, 9.5], [cx - 5, 9.5]], { fill: HEAD, w: 0.4 }); d.text(t, cx, 13.4, { size: 8.5 }); }; wt(28, `${c} kg`); wt(52.5, `${R} kg`);
    } }, parts: [
      { t: ['7.03.09', '7.12.07'], q: 'Write an equation in x for the scales.', marks: 1, a: `${b}x + ${c} = ${R}`, note: `Accept ${Array(b).fill('x').join(' + ')} + ${c} = ${R}, and the two sides swapped.` },
      { t: EQ, needs: [0], q: 'Solve your equation to find x.', marks: 2, space: 20, a: `x = ${x}`, w: [['M1', `${b}x = ${b * x}`], ['A1', `x = ${x}`]] },
      { t: EQ, own: true, q: `Is y = ${t} the solution of ${k}y ${M} ${m} = ${rhs}? Show how you know.`, marks: 1, space: 14, line: false, a: ok ? 'Yes' : 'No', w: [['B1', `${k} × ${t} ${M} ${m} = ${k * t - m}${ok ? '' : `, which is not ${rhs}`}`]], note: 'The working must be shown. Solving the equation is also correct.' },
      { t: BOTH, own: true, q: `Solve   ${p}w = ${q}w + ${(p - q) * w}`, marks: 2, space: 20, a: `w = ${w}`, w: [['M1', `${p - q}w = ${(p - q) * w}`], ['A1', `w = ${w}`]] },
    ] };
  });

  /* ---------- F12 sequences ---------- */
  const NEXT = ['7.18.02', '5.08.04'];

  RS.paperQ('F12', 'next-and-missing', (r) => {
    const five = r.chance(0.4), d = five ? 5 : r.pick([4, 6, 8]), s = five ? r.pick([2, 3, 4, 6, 7]) : 2 * r.int(1, 6) + 1, A = [0, 1, 2, 3].map((i) => s + i * d);
    const far = five ? 10 * r.int(8, 15) : 2 * r.int(45, 70), why = five ? `The terms all end in ${[s % 10, (s + 5) % 10].sort((a, b) => a - b).join(' or ')}, and ${far} ends in 0.` : `The terms are all odd, and ${far} is even.`;
    const e = r.not(3, 7, [d]), b = 5 * e + r.int(1, e - 1), B = [0, 1, 2, 3].map((i) => b - i * e), k = r.pick([2, 2, 3]), g = k === 3 ? 1 : r.pick([3, 5, 6, 7]), C = [0, 1, 2, 3].map((i) => g * k ** i);
    const u = r.not(3, 9, [d, e]), z = r.int(2, 20), D = [0, 1, 2, 3, 4].map((i) => z + i * u);
    const two = (v) => `Write the next two numbers in this sequence.\n**${v.join(',   ')}**`;
    return { parts: [
      { t: NEXT, q: two(A), marks: 1, lines: ['Next', 'then'], a: `${A[3] + d} and ${A[3] + 2 * d}`, w: [['B1', `Add ${d}`]] },
      { t: NEXT, q: two(B), marks: 1, lines: ['Next', 'then'], a: `${F.n(B[3] - e)} and ${F.n(B[3] - 2 * e)}`, w: [['B1', `Subtract ${e}`]] },
      { t: NEXT, q: two(C), marks: 1, lines: ['Next', 'then'], a: `${C[3] * k} and ${C[3] * k * k}`, w: [['B1', `Multiply by ${k}`]] },
      { t: ['5.08.03', '7.18.02'], q: `This sequence goes up by the same amount each time. Find the two missing numbers.\n**${D[0]},   ?,   ${D[2]},   ?,   ${D[4]}**`, marks: 2, space: 18, lines: ['First', 'second'], a: `${D[1]} and ${D[3]}`, w: [['M1', `${D[2]} ${M} ${D[0]} = ${2 * u}, and ${2 * u} ÷ 2 = ${u}`], ['A1', `${D[1]} and ${D[3]}`]] },
      { t: ['7.18.05'], needs: [0], q: `The sequence in part (a) goes on for ever. Is ${far} in it? Explain how you know.`, marks: 1, space: 14, line: false, a: `No. ${why}`, w: [['B1', 'No, with a correct reason']], note: `Accept a list of terms that goes past ${far}: ${s + d * Math.floor((far - s) / d)}, ${s + d * (Math.floor((far - s) / d) + 1)}.` },
    ] };
  });

  RS.paperQ('F12', 'stick-patterns', (r) => {
    const [kind, add] = r.pick([['triangles', 2], ['squares', 3], ['hexagons', 5]]), T = (n) => add * n + 1, N = r.int(12, 20), far = r.pick([8, 9, 10]), thing = r.pick(['matchsticks', 'straws', 'lolly sticks']);
    const draw = (d, x, n) => { const o = { w: 0.7 };
      for (let i = 0; i < n; i++) {
        if (kind === 'squares') d.poly([[x + i * 9, 5], [x + i * 9 + 9, 5], [x + i * 9 + 9, 14], [x + i * 9, 14]], o);
        else if (kind === 'triangles') d.poly(i % 2 ? [[x + i * 5, 5], [x + i * 5 + 10, 5], [x + i * 5 + 5, 14]] : [[x + i * 5, 14], [x + i * 5 + 10, 14], [x + i * 5 + 5, 5]], o);
        else { const c = 4.5, q = x + i * 9; d.poly([[q, 7.2], [q + c, 4.6], [q + 9, 7.2], [q + 9, 12.4], [q + c, 15], [q, 12.4]], o); }
      } };
    const wid = (n) => (kind === 'triangles' ? 5 * n + 5 : 9 * n), tab = (full) => table([['Pattern number', 1, 2, 3, 4, 5], [`Number of ${thing}`, T(1), T(2), T(3), { v: T(4) }, { v: T(5) }]], [48, 16, 16, 16, 16, 16], { full, head: false, side: true });
    return { q: `These patterns are made with ${thing}.`, diagram: { w: 112, h: 23, draw(d) { [1, 2, 3].forEach((n, i) => { const cx = [14, 48, 92][i]; draw(d, cx - wid(n) / 2, n); d.text('Pattern ' + n, cx, 20, { size: 9 }); }); } }, cols: 2, parts: [
      { t: ['7.18.07'], full: true, q: 'Complete the table.', marks: 2, space: 0, diagram: tab(false), ad: tab(true), a: `${T(4)} and ${T(5)}`, w: [['B1', T(4) + ''], ['B1', T(5) + '']], note: `Follow through for pattern 5: pattern 4 add ${add}.` },
      { t: ['7.18.07'], q: `How many more ${thing} are used each time?`, marks: 1, a: add },
      { t: ['7.18.07'], needs: [0, 1], q: `How many ${thing} are in pattern ${far}?`, marks: 1, a: T(far), w: [['B1', `${T(5)} + ${far - 5} × ${add} = ${T(far)}, or ${far} × ${add} + 1`]] },
      { t: ['7.18.07'], needs: [0, 1], full: true, q: `Which pattern uses exactly ${T(N)} ${thing}?`, marks: 2, a: `Pattern ${N}`, w: [['M1', `${T(N)} ${M} 1 = ${add * N}, then ÷ ${add}`], ['A1', N + '']], note: `Counting on in steps of ${add} is also a correct method.` },
    ] };
  });

  RS.paperQ('F12', 'position-rule', (r) => {
    const s = r.int(2, 12), d = r.int(3, 9), down = r.chance(0.5), s0 = down ? s + 3 * d : s, A = [0, 1, 2, 3].map((i) => s0 + (down ? -1 : 1) * i * d);
    const [list, nx, how] = r.pick([[[1, 4, 9, 16, 25], 36, 'These are the square numbers: 6 × 6 = 36'], [[1, 3, 6, 10, 15], 21, 'These are the triangular numbers: add 2, 3, 4, 5, then 6'], [[1, 1, 2, 3, 5, 8], 13, 'Add the last two numbers: 5 + 8 = 13'], [[2, 3, 5, 7, 11], 13, 'These are the prime numbers'], [[4, 9, 16, 25, 36], 49, 'These are the square numbers: 7 × 7 = 49']]);
    const { a, b, sub, N } = until(() => ({ a: r.int(3, 7), b: r.int(1, 6), sub: r.chance(0.4), N: r.int(12, 20) }), ({ a, b, sub }) => a !== d && b !== a && (!sub || b < a)), sg = sub ? M : '+', T = (n) => a * n + (sub ? -b : b);
    const tab = (full) => table([['Position', 1, 2, 3, 10], ['Term', ...[1, 2, 3, 10].map((n) => ({ v: T(n) }))]], [28, 18, 18, 18, 18], { full, head: false, side: true });
    return { parts: [
      { t: NEXT, q: `The first term of a sequence is ${s0}. The rule is “${down ? 'subtract' : 'add'} ${d}”. Write the first four terms.`, marks: 1, a: A.join(', '), w: [['B1', 'All four terms']] },
      { t: ['7.18.01', '5.08.01'], q: `Write the next number in this sequence:   ${list.join(',  ')}`, marks: 1, a: nx, w: [['B1', how]] },
      { t: ['7.18.06'], pre: `To find a term in another sequence, multiply its position by ${a} and then ${sub ? 'subtract' : 'add'} ${b}.`, q: 'Complete the table.', marks: 2, space: 0, diagram: tab(false), ad: tab(true), a: [1, 2, 3, 10].map(T).join(', '), w: [['B2', 'All four correct (B1 for two or three correct)'], ['', `For example, 10 × ${a} ${sg} ${b} = ${T(10)}`]] },
      { t: ['7.18.04'], needs: [2], q: `One term in the sequence in part (c) is ${T(N)}. What is its position?`, marks: 2, a: N, w: [['M1', `${T(N)} ${sub ? '+' : M} ${b} = ${a * N}`], ['A1', `${a * N} ÷ ${a} = ${N}`]] },
    ] };
  });
})();
