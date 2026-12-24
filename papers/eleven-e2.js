/* Unstuck. Copyright (c) 2026 Mr Dholakia. All rights reserved. See LICENSE. */
/* Practice papers, 11+ main paper: slots E06 to E10. */
(function () {
  const RS = window.RS, F = RS.fmt, M = F.MINUS, GAP = '_______';
  const HEAD = [235, 240, 245], NB = '\u00a0';

  /** 5 digits and more get a space: 40 735 */
  const N = (v) => F.n(v, { sep: Math.abs(v) >= 10000 });
  /** v tenths (dp 1) or hundredths (dp 2) as a decimal with no spare zeros */
  const D = (v, dp) => N(+(v / 10 ** dp).toFixed(dp));
  const pounds = (p) => (p % 100 ? F.money(p / 100) : '£' + p / 100), price = (p) => (p < 100 ? p + 'p' : pounds(p));
  /** repeats make() until ok(value) is true */
  const until = (make, ok) => { for (let i = 0; i < 20000; i++) { const v = make(); if (ok(v)) return v; } throw new Error('no version found'); };
  const range = (lo, hi) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  const factors = (n) => range(1, n).filter((k) => n % k === 0), isPrime = (n) => n > 1 && factors(n).length === 2;
  const box = (d, x, y, w, h, o = {}) => d.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], Object.assign({ w: 0.3 }, o));

  /* ---------- E06 calculating with decimals (4) ---------- */
  RS.paperQ('E06', 'three-decimal-sums', (r) => {
    const add = r.chance(0.5);
    const [a, b] = add ? until(() => [r.int(23, 88), r.int(135, 489)], ([p, q]) => p % 10 && q % 10 && Math.floor(q / 10) % 10 && (p % 10) + (Math.floor(q / 10) % 10) > 9 && (p * 10 + q) % 10) : until(() => [10 * r.int(6, 9), r.int(135, 489)], ([, q]) => q % 10 && Math.floor(q / 10) % 10);
    const ans = add ? a * 10 + b : a * 10 - b, first = [ans, b, 10 * a]; // no number is used twice, so no part gives another away
    const [q, k] = until(() => [r.int(112, 298), r.int(3, 8)], ([p, s]) => p % 10 && Math.floor(p / 10) % 10 && (p * s) % 10 && (Math.floor(p / 100) * s !== Math.floor((p * s) / 100)) && !first.includes(p) && !first.includes(p * s));
    const [e, f] = until(() => [r.int(23, 68), r.int(12, 19)], ([p, s]) => p % 10 > 1 && (p * s) % 10 && ![...first, q, q * k].includes(p * s));
    const t = 10 * e, u = (f % 10) * e;
    return { q: 'Work out', cols: 2, parts: [
      { t: ['5.06.05', '6.03.02'], q: add ? `${D(a, 1)} + ${D(b, 2)}` : `${D(a, 1)} ${M} ${D(b, 2)}`, marks: 1, space: 22, a: D(ans, 2), w: [['B1', add ? `${(a / 10).toFixed(2)} + ${D(b, 2)}` : `${(a / 10).toFixed(2)} ${M} ${D(b, 2)}`]] },
      { t: ['6.03.04', '5.10.08'], q: `${D(q * k, 2)} ÷ ${k}`, marks: 1, space: 22, a: D(q, 2), note: `Check: ${D(q, 2)} × ${k} = ${D(q * k, 2)}.` },
      { t: ['6.03.03', '5.10.07'], full: true, q: `${D(e, 1)} × ${D(f, 1)}`, marks: 2, space: 28, a: D(e * f, 2), w: [['M1', `${e} × ${f}: ${t} + ${u} = ${e * f}`], ['A1', `Two decimal places in the question, so ${D(e * f, 2)}`]], note: 'For M1, allow one slip in the multiplying.' },
    ] };
  });

  RS.paperQ('E06', 'halfway-numbers', (r) => {
    const n = r.pick([4, 5]), s = r.pick([20, 30, 40, 5]), A = 10 * until(() => r.int(12, 68), (v) => v % 10), at = r.pick(n === 4 ? [1, 3] : [1, 2, 3, 4]), P = A + at * s;
    const line = { w: 116, h: 21, draw(d) {
      const X = (i) => 8 + (i * 100) / n, y = 13; d.line(3, y, 113, y, { w: 0.45 });
      for (let i = 0; i <= n; i++) d.line(X(i), y - 2, X(i), y + 2, { w: 0.45 });
      d.text(D(A, 2), X(0), y + 5.5, { size: 10 }); d.text(D(A + n * s, 2), X(n), y + 5.5, { size: 10 });
      const x = X(at); d.text('P', x, 2.5, { size: 10, bold: true }); d.line(x, 5.5, x, y - 2.6, { w: 0.4 }); d.line(x, y - 2.6, x - 1.2, y - 4.6, { w: 0.4 }); d.line(x, y - 2.6, x + 1.2, y - 4.6, { w: 0.4 });
    } };
    const [p, q] = until(() => { const v = r.int(21, 78); return [v, v + 2 * r.int(3, 9) + 1]; }, ([x, y]) => x % 10 && y % 10 && new Set([P, A, A + n * s, 5 * (x + y), 10 * x, 10 * y]).size === 6), mid = 5 * (p + q);
    const [m, l] = until(() => [r.int(31, 88), 10 * r.int(20, 80) + 5], ([x, y]) => x % 10 && 10 * x - y > 40 && 10 * x - y < 130 && new Set([P, mid, 10 * p, 10 * q, 20 * x - y, 10 * x, y]).size === 7), other = 20 * m - l;
    return { parts: [
      { t: ['5.06.08', '6.01.05'], q: 'The marks on this number line are equally spaced. What number does the arrow P point to?', marks: 1, space: 0, diagram: line, a: D(P, 2), w: [['B1', `${n} equal steps make ${D(n * s, 2)}, so each step is ${D(s, 2)}`]] },
      { t: ['5.06.06'], q: `What number is halfway between ${D(p, 1)} and ${D(q, 1)}?`, marks: 1, space: 18, a: D(mid, 2), w: [['B1', `${D(p, 1)} + ${D(q, 1)} = ${D(p + q, 1)}, then ÷ 2`]] },
      { t: ['5.06.06'], q: `${D(m, 1)} is halfway between ${D(l, 2)} and a larger number. Work out the larger number.`, marks: 2, space: 24, a: D(other, 2), w: [['M1', `${D(m, 1)} ${M} ${D(l, 2)} = ${D(10 * m - l, 2)}`], ['A1', `${D(m, 1)} + ${D(10 * m - l, 2)} = ${D(other, 2)}`]] },
    ] };
  });

  RS.paperQ('E06', 'plank-shelves', (r) => {
    const v = until(() => { const L = r.int(4, 7), k = r.int(3, 6), each = r.int(36, 94), c2 = r.int(6, 14); return { L, k, each, c2, c1: L * 100 - k * each - 10 * c2 }; }, (o) => o.c1 > 110 && o.c1 < 240 && o.c1 % 10 && o.each % 10 && o.c2 !== 10 && (o.c1 + 10 * o.c2) % 100);
    const cut = v.c1 + 10 * v.c2, rest = v.k * v.each, [a, b] = until(() => [r.int(2, 9), r.int(2, 9)], ([x, y]) => (x * y) % 10 && x !== y), name = r.name();
    const wrong = a * b < 10 ? `0.${a * b}` : D(a * b, 1), right = (a * b / 100).toFixed(2);
    return { q: `A plank of wood is ${v.L} m long. Two pieces are cut off. One piece is ${D(v.c1, 2)} m long and the other is ${D(v.c2, 1)} m long.`, parts: [
      { t: ['5.06.05', '6.03.02'], q: 'Work out the total length of the two pieces.', marks: 1, space: 18, unit: 'm', a: `${D(cut, 2)} m`, w: [['B1', `${D(v.c1, 2)} + ${(v.c2 / 10).toFixed(2)}`]] },
      { t: ['5.06.06'], needs: [0], q: `The rest of the plank is cut into ${v.k} shelves of equal length. How long is each shelf?`, marks: 2, space: 24, unit: 'm', a: `${D(v.each, 2)} m`, w: [['M1', `${v.L} ${M} ${D(cut, 2)} = ${D(rest, 2)}`], ['A1', `${D(rest, 2)} ÷ ${v.k} = ${D(v.each, 2)}`]], note: 'For M1, follow through from their answer to part (a).' },
      { t: ['6.03.03', '5.10.07'], own: true, q: `${name} says, “${a} × ${b} = ${a * b}, so 0.${a} × 0.${b} = ${wrong}.”\nExplain why ${name} is wrong.`, marks: 1, space: 14, line: false, a: `Tenths times tenths gives hundredths, so the answer is ${right}.`, note: `Give the mark for the correct answer ${right}, or for saying that the answer must be smaller than 0.${Math.min(a, b)}.` },
    ] };
  });

  /* ---------- E07 factors, multiples and primes (4) ---------- */
  RS.paperQ('E07', 'factor-list-hcf-lcm', (r) => {
    const n = r.pick([24, 30, 40, 42, 54, 56, 66, 70]), fs = factors(n), hide = r.pick([[3, 5], [2, 4], [2, 3], [3, 6]]);
    const m = until(() => r.int(12, 90), (v) => { const g = F.gcd(v, n); return g >= 6 && g < v && g < n && v !== n; }), g = F.gcd(n, m);
    const [x, y] = until(() => [r.int(4, 15), r.int(6, 20)], ([p, q]) => { const l = F.lcm(p, q); return p < q && q % p && F.gcd(p, q) > 1 && l <= 90 && l !== n && l !== m && l !== g; }), l = F.lcm(x, y), up = (k) => range(1, l / k).map((i) => i * k).join(', ');
    return { parts: [
      { t: ['5.02.10', '5.08.05'], q: `This list shows all the factors of ${n} in order. Fill in the two missing factors.\n${fs.map((v, i) => (hide.includes(i) ? '_____' : v)).join(',   ')}`, marks: 1, space: 0, line: false, a: hide.map((i) => fs[i]).join(' and '), w: [['B1', hide.map((i) => `${fs[7 - i]} × ${fs[i]} = ${n}`).join(' and ')]] },
      { t: ['5.08.06'], q: `Find the highest common factor (HCF) of ${n} and ${m}.`, marks: 1, space: 16, a: String(g), w: [['B1', `${n} = ${g} × ${n / g} and ${m} = ${g} × ${m / g}`]] },
      { t: ['5.08.06'], q: `Find the lowest common multiple (LCM) of ${x} and ${y}.`, marks: 2, space: 24, a: String(l), w: [['M1', `Multiples of ${y}: ${up(y)}`], ['A1', `${l} is the first one that is also a multiple of ${x}`]], note: `Give M1 for a list of at least three multiples of ${x} or of ${y}, or for any common multiple of both.` },
    ] };
  });

  RS.paperQ('E07', 'primes-and-clues', (r) => {
    const T = r.pick([20, 30, 40, 50, 60, 80]), pr = range(T, T + 10).filter(isPrime), name = r.name();
    const [claim, ans, note] = r.pick([
      ['All prime numbers are odd.', '2 is a prime number and it is even.', 'The number 2 must be given.'],
      ['When you add two different prime numbers, the answer is always even.', '2 + 3 = 5, and 5 is odd.', 'Accept 2 added to any other prime number.'],
      ['When you multiply two different prime numbers, the answer is always odd.', '2 × 3 = 6, and 6 is even.', 'Accept 2 multiplied by any other prime number.'],
    ]);
    const two = range(10, 99), sum = (v) => Math.floor(v / 10) + (v % 10), sq = (v) => Number.isInteger(Math.sqrt(v));
    // one number only fits the clues; a clue about size is added when two would fit without it
    const kind = r.pick(['more', 'less', 'less', 'digits']), c = until(() => {
      const k = r.int(kind === 'digits' ? 6 : 5, 9), t = r.int(6, 13), L = 10 * r.int(3, 8), test = { more: (v) => sq(v - 1), less: (v) => sq(v + 1), digits: (v) => sum(v) === t }[kind], all = two.filter((v) => v % k === 0 && test(v)), under = r.chance(0.5);
      return { k, kind, s: t, all, L, size: all.length > 1 ? `I am ${under ? 'less' : 'more'} than ${L}.\n` : '', hits: all.length > 1 ? all.filter((v) => (under ? v < L : v > L)) : all };
    }, (o) => o.hits.length === 1 && !o.all.includes(o.L) && !(o.kind === 'digits' && (o.k === 9 || o.size)));
    const x = c.hits[0], mult = two.filter((v) => v % c.k === 0), text = { more: 'I am one more than a square number.', less: 'I am one less than a square number.', digits: `My two digits add up to ${c.s}.` }[c.kind];
    const why = c.kind === 'digits' ? `${Math.floor(x / 10)} + ${x % 10} = ${c.s}` : c.kind === 'more' ? `${x} = ${x - 1} + 1, and ${x - 1} = ${Math.sqrt(x - 1)} × ${Math.sqrt(x - 1)}` : `${x} = ${x + 1} ${M} 1, and ${x + 1} = ${Math.sqrt(x + 1)} × ${Math.sqrt(x + 1)}`;
    return { parts: [
      { t: ['5.08.02'], q: `Write down all the prime numbers between ${T} and ${T + 10}.`, marks: 1, space: 0, a: pr.join(', '), note: 'All must be given, with no extra numbers.' },
      { t: ['5.08.02'], q: `${name} says, “${claim}”\nGive an example to show that ${name} is wrong.`, marks: 1, space: 12, line: false, a: ans, note },
      { t: c.kind === 'digits' ? ['5.02.09', '5.08.05'] : ['5.08.01', '5.11.03'], q: `I am a two-digit number.\nI am a multiple of ${c.k}.\n${text}\n${c.size}What number am I?`, marks: 2, space: 24, a: String(x), w: [['M1', `Multiples of ${c.k}: ${mult.join(', ')}`], ['A1', why + (c.size ? `. The clue about size rules out ${c.all.filter((v) => v !== x).join(' and ')}` : '')]], note: c.kind === 'digits' ? `Give M1 for at least four two-digit multiples of ${c.k}, or for at least three two-digit numbers with digits that add up to ${c.s}.` : `Give M1 for at least four two-digit multiples of ${c.k}, or for at least three numbers that are one ${c.kind} than a square number.` },
    ] };
  });

  RS.paperQ('E07', 'jumping-frogs', (r) => {
    const [x, y] = r.pick([[4, 6], [6, 8], [6, 9], [8, 12], [4, 10], [6, 10], [9, 12], [10, 15], [8, 10]]), L = F.lcm(x, y), top = r.pick([100, 130, 150].filter((v) => v % L && Math.floor(v / L) !== L));
    const good = x * until(() => r.int(5, 13), (k) => (k * x) % L), list = until(() => r.shuffle([good, ...range(0, 2).map(() => r.int(good - 14, good + 14))]), (v) => new Set(v).size === 4 && v.filter((k) => k % x === 0).length === 1 && Math.min(...v) > 10 && v.every((k) => k % 2 === good % 2 || x % 2));
    const both = range(1, Math.floor(top / L)).map((k) => k * L);
    const dia = { w: 100, h: 33, draw(d) {
      const s = 78 / y, X = (v) => 10 + v * s, Y = 16; d.line(4, Y, 96, Y, { w: 0.45 }); for (const v of [0, x, y]) d.line(X(v), Y - 1.5, X(v), Y + 1.5, { w: 0.45 });
      const hop = (v, up, name) => { const h = 9, p = range(0, 30).map((i) => [X((v * i) / 30), Y - up * (2 + h * Math.sin((Math.PI * i) / 30))]); d.poly(p, { open: true, w: 0.4 }); d.text(name, X(v / 2), Y - up * (up > 0 ? 6 : 14), { size: 9, bold: true });
        const [ex, ey] = p[30], t = Math.atan2(ey - p[28][1], ex - p[28][0]); for (const w of [0.45, -0.45]) d.line(ex, ey, ex - 2.6 * Math.cos(t + w), ey - 2.6 * Math.sin(t + w), { w: 0.4 }); };
      hop(x, 1, 'Frog A'); hop(y, -1, 'Frog B');
      d.text('0', X(0) - 3.5, Y + 4, { size: 9.5 }); d.text(String(x), X(x), Y + 4, { size: 9.5 }); d.text(String(y), X(y) + 3.5, Y + 4, { size: 9.5 });
    } };
    return { q: `Two toy frogs jump along a number line. They both start at 0. Frog A jumps ${x} each time. Frog B jumps ${y} each time. The picture shows the first jump of each frog.`, diagram: dia, parts: [
      { t: ['5.02.09', '5.08.05'], q: `Which one of these numbers does Frog A land on?   ${list.join(',   ')}`, marks: 1, space: 0, a: String(good), w: [['B1', `${good} = ${x} × ${good / x}`]] },
      { t: ['5.08.06'], q: 'What is the first number after 0 that both frogs land on?', marks: 2, space: 22, a: String(L), w: [['M1', `Frog B lands on ${range(1, Math.max(3, L / y)).map((k) => k * y).join(', ')} …`], ['A1', `${L} is the first of these that is in the ${x} times table`]], note: `Give M1 for at least three multiples of ${x} or of ${y}.` },
      { t: ['5.08.06'], needs: [1], q: `How many numbers from 1 to ${top} do both frogs land on?`, marks: 1, space: 0, a: String(both.length), w: [['B1', `The multiples of ${L}: ${both.join(', ')}`]], note: 'Follow through from their answer to part (b).' },
    ] };
  });

  /* ---------- E08 using a given fact (3) ---------- */
  const fact = (r, ok = () => true) => until(() => [r.int(23, 78), r.int(23, 78)], ([a, b]) => a !== b && Math.abs(a - b) > 3 && (a * b) % 10 && a % 11 && b % 11 && ok(a, b));

  RS.paperQ('E08', 'move-the-digits', (r) => {
    const [a, b] = fact(r), P = a * b, flip = r.chance(0.5), small = r.chance(0.5), k = r.pick([10, 100]);
    const last = r.pick([[`${P} ÷ ${D(b, 1)}`, 10 * a, `${P} ÷ ${b} = ${a}. The number divided by is 10 times smaller, so the answer is 10 times larger`], [`${D(P, 1)} ÷ ${a}`, b / 10, `${P} ÷ ${a} = ${b}. The number being divided is 10 times smaller, so the answer is 10 times smaller`]]);
    return { q: `You are told that ${a} × ${b} = ${P}. Use this fact to write down the answers.`, cols: 2, parts: [
      { t: ['5.06.09', '5.01.04'], q: flip ? `${a * k} × ${b}` : `${a} × ${b * k}`, marks: 1, space: 0, a: N(P * k), w: [['B1', `${P} × ${k}`]] },
      { t: ['5.10.07', '6.03.03'], q: small ? `${D(a, 1)} × ${D(b, 1)}` : flip ? `${a} × ${D(b, 2)}` : `${D(a, 2)} × ${b}`, marks: 1, space: 0, a: D(P, 2), w: [['B1', `${P} ÷ 100`]] },
      { t: ['5.06.09', '5.10.08'], q: last[0], marks: 1, space: 0, a: N(F.round(last[1], 2)), w: [['B1', last[2]]] },
    ] };
  });

  RS.paperQ('E08', 'double-and-one-more', (r) => {
    const [a, b] = fact(r, (p, q) => p % 2 === 0 && q % 2 === 0 && q < 50 && p < 60), P = a * b;
    const opts = r.shuffle([[`${a / 2} × ${2 * b}`, 1], [`${a + 1} × ${b - 1}`, 0], [`${2 * a} × ${2 * b}`, 0], [`${a / 2} × ${b / 2}`, 0]]), L = 'ABCD', k = opts.findIndex((o) => o[1]);
    return { q: `You are told that ${a} × ${b} = ${P}. Use this fact to answer these questions.`, parts: [
      { t: ['5.02.06'], q: `Work out ${a} × ${2 * b}`, marks: 1, space: 0, a: N(2 * P), w: [['B1', `${2 * b} is double ${b}, so ${P} × 2`]] },
      { t: ['5.02.06'], q: `Work out ${a} × ${b + 1}`, marks: 1, space: 0, a: N(P + a), w: [['B1', `One more lot of ${a}: ${P} + ${a}`]] },
      { t: ['5.02.06'], q: `Which of these has the same answer as ${a} × ${b}? Write the letter.\n${opts.map((o, i) => `**${L[i]}**  ${o[0]}`.replace(/ /g, NB)).join('          ')}`, marks: 1, space: 0, a: L[k], w: [['B1', `One number is halved and the other is doubled, so ${a / 2} × ${2 * b} = ${P}`]] },
    ] };
  });

  RS.paperQ('E08', 'beads-in-jars', (r) => {
    const [k, m] = fact(r, (p, q) => p % 2 === 0 && p < 50 && p > q - 50), T = k * m;
    return { q: `${N(T)} beads are shared equally between ${k} jars. There are ${m} beads in each jar. Use this fact to answer these questions.`, parts: [
      { t: ['5.01.04', '5.06.09'], q: `How many beads would be in each jar if ${N(10 * T)} beads were shared equally between ${k} jars?`, marks: 1, space: 0, a: N(10 * m), w: [['B1', `10 times as many beads, so ${m} × 10`]] },
      { t: ['5.02.06'], q: `How many beads would be needed to put ${m + 1} beads in each of the ${k} jars?`, marks: 1, space: 0, a: N(T + k), w: [['B1', `One more bead for each jar: ${T} + ${k}`]] },
      { t: ['5.02.06'], q: `How many beads would be in each jar if ${N(T)} beads were shared equally between ${k / 2} jars?`, marks: 1, space: 0, a: N(2 * m), w: [['B1', `Half as many jars, so twice as many beads in each: ${m} × 2`]] },
    ] };
  });

  /* ---------- E09 sequences (3) ---------- */
  RS.paperQ('E09', 'next-and-missing', (r) => {
    const kind = r.pick(['up', 'down', 'dec']), s = kind === 'dec' ? r.int(3, 9) : r.int(4, 9), start = kind === 'down' ? (r.chance(0.2) ? 3 : 5) * s + r.int(1, s - 1) : until(() => r.int(2, 15), (v) => v % s), a = range(0, 5).map((i) => start + (kind === 'down' ? -1 : 1) * i * s), A = (v) => (kind === 'dec' ? D(v, 1) : F.n(v));
    const g = r.int(1, 4), b0 = r.int(2, 9), f = r.int(2, 5), h = r.pick([3, 5, 7, 9]);
    const [b, bw] = r.pick([
      [range(0, 5).map((i) => b0 + i * g + (i * (i - 1)) / 2), `The steps are +${range(g, g + 3).join(', +')}, so the next step is +${g + 4}`],
      [range(0, 4).map((i) => f * 2 ** i), 'Each term is double the one before'],
      [range(0, 4).map((i) => h * 2 ** (5 - i)), 'Each term is half the one before'],
      [range(0, 4).map((i) => Math.min(f, 4) * 3 ** i), 'Each term is 3 times the one before'],
    ]);
    const n = 3, d = until(() => r.int(4, 9), (v) => v !== s), c0 = r.int(3, 19), c = range(0, n).map((i) => c0 + i * d);
    return { parts: [
      { t: ['5.08.04'], q: `Write down the next two terms.   ${a.slice(0, 4).map(A).join(',   ')},   …`, marks: 1, space: 0, a: `${A(a[4])} and ${A(a[5])}`, w: [['B1', `${kind === 'down' ? 'Take away' : 'Add'} ${A(s)} each time`]], note: 'Both terms must be correct.' },
      { t: ['5.08.04'], q: `Write down the next term.   ${b.slice(0, -1).join(',   ')},   …`, marks: 1, space: 0, a: String(b[b.length - 1]), w: [['B1', bw]] },
      { t: ['5.08.03', '6.08.03'], q: `This sequence goes up by the same amount each time. Fill in the missing terms.\n${c.map((v, i) => (i && i < n ? GAP : v)).join(',   ')}`, marks: 1, space: 0, line: false, a: c.slice(1, n).join(', '), w: [['B1', `${c[n]} ${M} ${c0} = ${n * d}, and ${n * d} ÷ ${n} = ${d}, so add ${d} each time`]], note: 'All the missing terms must be correct.' },
    ] };
  });

  RS.paperQ('E09', 'follow-the-rule', (r) => {
    const v = until(() => { const k = r.pick([2, 2, 3]), c = r.int(1, 6) * r.sign(), s = r.int(3, 9), f = r.int(4, 12); return { k, c, s, f }; }, (o) => o.s !== o.f && o.s * o.k + o.c > o.s + 1 && o.f * o.k + o.c > o.f + 1 && o.f * o.k + o.c !== o.s && o.f !== o.s * o.k + o.c && ((o.s * o.k + o.c) * o.k + o.c) < 100);
    const next = (x) => x * v.k + v.c, s2 = next(v.s), s3 = next(s2), f2 = next(v.f), f3 = next(f2), op = v.c > 0 ? `add ${v.c}` : `subtract ${-v.c}`, un = v.c > 0 ? M : '+', C = Math.abs(v.c);
    return { q: `Here is a rule for making a sequence.\n**To get the next term, multiply by ${v.k} and then ${op}.**`, parts: [
      { t: ['5.08.04'], q: `The first term of a sequence is ${v.s}. Use the rule to work out the second and third terms.`, marks: 1, space: 0, lines: ['Second term', 'Third term'], a: `Second term: ${s2},  third term: ${s3}`, w: [['B1', `${v.s} × ${v.k} ${F.signed(v.c)} = ${s2} and ${s2} × ${v.k} ${F.signed(v.c)} = ${s3}`]], note: 'Both terms must be correct.' },
      { t: ['6.04.03'], q: `Another sequence uses the same rule. Its **third** term is ${f3}. Work out its first term.`, marks: 2, space: 26, a: String(v.f), w: [['M1', `Work backwards. Second term: (${f3} ${un} ${C}) ÷ ${v.k} = ${f2}`], ['A1', `First term: (${f2} ${un} ${C}) ÷ ${v.k} = ${v.f}`]], note: 'Give M1 for a correct try with any first term, taken as far as the third term.' },
    ] };
  });

  RS.paperQ('E09', 'stick-patterns', (r) => {
    const S = { triangle: { first: 3, add: 2 }, square: { first: 4, add: 3 }, house: { first: 5, add: 4 }, hexagon: { first: 6, add: 5 } }, kind = r.pick(Object.keys(S)), { first, add } = S[kind];
    const n = until(() => r.int(11, 24), (v) => v % 10), total = first + add * (n - 1), many = (k) => first + add * (k - 1), c3 = Math.sqrt(3) / 2;
    /** the sticks of a row of k shapes: pairs of points, y up, and its width */
    const row = (k) => {
      const out = [], put = (a, b, c, e) => out.push([[a, b], [c, e]]);
      if (kind === 'triangle') { const u = 12, h = u * c3, P = (i) => [(i * u) / 2, i % 2 ? h : 0]; for (let i = 0; i <= k; i++) put(...P(i), ...P(i + 1)); for (let i = 0; i < k; i++) put(...P(i), ...P(i + 2)); return { out, w: ((k + 1) * u) / 2 }; }
      if (kind === 'square') { const u = 10; for (let i = 0; i <= k; i++) put(i * u, 0, i * u, u); for (let i = 0; i < k; i++) { put(i * u, 0, i * u + u, 0); put(i * u, u, i * u + u, u); } return { out, w: k * u }; }
      if (kind === 'house') { const u = 10; for (let i = 0; i <= k; i++) put(i * u, 0, i * u, u); for (let i = 0; i < k; i++) { put(i * u, 0, i * u + u, 0); put(i * u, u, i * u + u / 2, u + u * c3); put(i * u + u / 2, u + u * c3, i * u + u, u); } return { out, w: k * u }; }
      const u = 7, w = 2 * u * c3; for (let i = 0; i <= k; i++) put(i * w, u / 2, i * w, 1.5 * u); for (let i = 0; i < k; i++) for (const [e, m] of [[u / 2, 0], [1.5 * u, 2 * u]]) { put(i * w, e, i * w + w / 2, m); put(i * w + w / 2, m, i * w + w, e); } return { out, w: k * w };
    };
    const R = [1, 2, 3].map(row), H = { triangle: 10.4, square: 10, house: 18.7, hexagon: 14 }[kind], gap = 20, x0 = 5, W = R.reduce((t, q) => t + q.w, 0) + 2 * gap + 2 * x0;
    const dia = { w: W, h: H + 9, draw(d) { let x = x0; R.forEach((q, i) => {
      for (const [[a, b], [c, e]] of q.out) { const l = Math.hypot(c - a, e - b), ux = ((c - a) / l) * 0.8, uy = ((e - b) / l) * 0.8; d.line(x + a + ux, 1 + H - b - uy, x + c - ux, 1 + H - e + uy, { w: 0.8 }); }
      d.text(`Pattern ${i + 1}`, x + q.w / 2, H + 6, { size: 9 }); x += q.w + gap;
    }); } };
    return { q: `These patterns are made from sticks. Each new pattern has one more ${kind}.`, diagram: dia, parts: [
      { t: ['5.08.04', '5.08.03'], q: 'How many sticks are in Pattern 4?', marks: 1, space: 0, a: String(many(4)), w: [['B1', `${many(1)}, ${many(2)}, ${many(3)} goes up by ${add} each time`]] },
      { t: ['5.08.03', '6.08.03'], q: `One of the patterns has ${total} sticks. What is its pattern number?`, marks: 2, space: 26, a: `Pattern ${n}`, w: [['M1', `Start with 1 stick, then add ${add} for each ${kind}: ${total} ${M} 1 = ${total - 1}`], ['A1', `${total - 1} ÷ ${add} = ${n}`]], note: `Give M1 for (${total} ${M} ${first}) ÷ ${add} = ${n - 1}, or for a correct list of at least 4 more patterns.` },
    ] };
  });

  /* ---------- E10 money problems (4) ---------- */
  RS.paperQ('E10', 'cafe-menu', (r) => {
    const p = until(() => ({ sand: 5 * r.int(57, 79), soup: 5 * r.int(39, 55), cake: 5 * r.int(17, 29), juice: 5 * r.int(23, 34) }), (o) => { const t = 2 * o.sand + o.soup, c = 1000 - t; return Object.values(o).every((v) => v % 100 && v % 50) && c > 25 && c < 300 && c % 100 && o.cake !== o.juice && 500 % o.cake > 20 && (o.soup + o.juice) % 100 && (o.soup + o.juice) !== c; });
    const items = [['Sandwich', p.sand], ['Bowl of soup', p.soup], ['Slice of cake', p.cake], ['Glass of juice', p.juice]], name = r.name(), t = 2 * p.sand + p.soup, k = Math.floor(500 / p.cake);
    const menu = { w: 62, h: 32, draw(d) { items.forEach(([a, v], i) => { box(d, 0, i * 8, 40, 8, { fill: HEAD }); box(d, 40, i * 8, 22, 8); d.text(a, 2.5, i * 8 + 4, { size: 9.5, align: 'left' }); d.text(F.money(v / 100), 51, i * 8 + 4, { size: 9.5 }); }); } };
    return { q: 'Here are the prices in a café.', diagram: menu, side: true, parts: [
      { t: ['5.06.06'], q: 'What is the total cost of a bowl of soup and a glass of juice?', marks: 1, space: 0, a: F.money((p.soup + p.juice) / 100), w: [['B1', `${F.money(p.soup / 100)} + ${F.money(p.juice / 100)}`]] },
      { t: ['5.06.06', '5.02.04'], q: `${name} buys two sandwiches and a bowl of soup, and pays with a £10 note. How much change should ${name} get?`, marks: 2, space: 24, a: price(1000 - t), w: [['M1', `2 × ${F.money(p.sand / 100)} + ${F.money(p.soup / 100)} = ${F.money(t / 100)}`], ['A1', `£10 ${M} ${F.money(t / 100)} = ${price(1000 - t)}`]], note: 'Give M1 for taking their total from £10, if at most one adding slip was made.' },
      { t: ['5.02.08', '5.06.06'], q: 'What is the greatest number of slices of cake you can buy with £5?', marks: 1, space: 0, a: String(k), w: [['B1', `${k} slices cost ${pounds(k * p.cake)}, but ${k + 1} cost ${pounds((k + 1) * p.cake)}`]] },
    ] };
  });

  RS.paperQ('E10', 'better-value-packs', (r) => {
    const item = r.pick(['pens', 'badges', 'batteries', 'cereal bars']), one = { pens: 'pen', badges: 'badge', batteries: 'battery', 'cereal bars': 'cereal bar' }[item], [n, m] = r.pick([[4, 6], [3, 4], [4, 10], [6, 10], [3, 5], [5, 8]]), L = F.lcm(n, m);
    const [u, v] = until(() => [r.int(32, 68), r.int(32, 68)], ([p, q]) => Math.abs(p - q) > 1 && Math.abs(p - q) < 7 && p % 10 && q % 10 && p * n > 100 && (p * n) % 100 && (q * m) % 100 && p * n < q * m), big = v < u, save = Math.abs(u - v) * L, name = r.name();
    const dia = { w: 92, h: 20, draw(d) { [[`Small pack`, n, u * n], ['Large pack', m, v * m]].forEach(([t, k, c], i) => { const x = i * 50; box(d, x, 0.5, 42, 19, { fill: HEAD, w: 0.4 }); d.text(t, x + 21, 4.5, { size: 9.5, bold: true }); d.text(`${k} ${item}`, x + 21, 10, { size: 9.5 }); d.text(pounds(c), x + 21, 15.5, { size: 10.5, bold: true }); }); } };
    const good = big ? 'Large' : 'Small';
    return { q: `A shop sells ${item} in two sizes of pack.`, diagram: dia, parts: [
      { t: ['5.10.08', '6.03.04'], q: `Work out the cost of one ${one} in the small pack.`, marks: 1, space: 0, a: `${u}p`, w: [['B1', `${pounds(u * n)} ÷ ${n}`]], note: `Accept £0.${u}.` },
      { t: ['5.06.06', '7.14.06'], needs: [0], q: 'Which pack is better value? Show how you know.', marks: 2, space: 24, line: false, a: `${good} pack`, w: [['M1', `Large pack: ${pounds(v * m)} ÷ ${m} = ${v}p for each ${one}`], ['A1', `${good} pack, because ${Math.min(u, v)}p is less than ${Math.max(u, v)}p`]], note: `Follow through from part (a). Give M1 A1 for comparing the cost of the same number of ${item}, such as ${L}: ${pounds(u * L)} in small packs and ${pounds(v * L)} in large packs. No marks for the pack without a reason.` },
      { t: ['5.06.06', '5.02.04'], needs: [0, 1], q: `${name} needs ${L} ${item}. Work out the difference in cost between buying only small packs and buying only large packs.`, marks: 1, space: 18, a: price(save), w: [['B1', `${Math.abs(u - v)}p difference for each ${one}: ${Math.abs(u - v)} × ${L}`]], note: `Or ${pounds(Math.max(u, v) * L)} ${M} ${pounds(Math.min(u, v) * L)}. Follow through from their costs in parts (a) and (b).` },
    ] };
  });

  RS.paperQ('E10', 'coin-jar', (r) => {
    const COINS = [200, 100, 50, 20, 10, 5, 2, 1], name = r.name(), [p, q] = r.pick([[20, 5], [50, 10], [20, 10], [10, 5], [50, 20], [50, 5]]), n = r.int(7, 18), T = n * (p + q);
    const c = r.pick([50, 20, 5]), k = until(() => (c === 5 ? r.int(23, 57) : r.int(12, 29)), (v) => (v * c) % 100 && v !== n);
    const best = (v) => { const out = []; let left = v; for (const x of COINS) while (left >= x) { out.push(x); left -= x; } return out; };
    // the fewest coins, checked over every way: small[v] is the least number of coins that make v
    const small = [0]; for (let v = 1; v <= 499; v++) small[v] = 1 + Math.min(...COINS.filter((x) => x <= v).map((x) => small[v - x]));
    const A = until(() => r.int(121, 489), (v) => { const b = best(v); return v % 10 && b.length === small[v] && b.length >= 5 && b.length <= 7 && v !== T && v !== k * c; }), list = best(A);
    const dia = { w: 128, h: 15, draw(d) { COINS.slice().reverse().forEach((x, i) => { d.circle(8 + i * 16, 7.5, 6.2, { fill: HEAD, w: 0.4 }); d.text(price(x), 8 + i * 16, 7.5, { size: 9.5, bold: true }); }); } };
    return { q: 'You can use these coins. You can use each coin as many times as you like.', diagram: dia, parts: [
      { t: ['5.02.04'], own: true, q: `A jar has ${k} coins in it. They are all ${c}p coins. How much money is in the jar? Give your answer in pounds.`, marks: 1, space: 0, a: F.money((k * c) / 100), w: [['B1', `${k} × ${c} = ${N(k * c)} pence`]] },
      { t: ['5.02.04'], solo: true, q: `What is the smallest number of coins that makes exactly ${F.money(A / 100)}?`, marks: 1, space: 16, a: `${list.length} coins`, w: [['B1', list.map(price).join(' + ')]] },
      { t: ['5.02.04'], own: true, q: `${name} has some ${p}p coins and the same number of ${q}p coins. Altogether they are worth ${pounds(T)}. How many ${p}p coins does ${name} have?`, marks: 2, space: 24, a: String(n), w: [['M1', `One of each coin makes ${p}p + ${q}p = ${p + q}p`], ['A1', `${T} ÷ ${p + q} = ${n}`]], note: `Give M1 for a correct total for any equal numbers of ${p}p and ${q}p coins.` },
    ] };
  });
})();
