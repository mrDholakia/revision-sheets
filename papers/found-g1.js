/* Unstuck. Copyright (c) 2026 Mr Dholakia. All rights reserved. See LICENSE. */
/* Foundation calculator paper, slots G01 to G06. */
(function () {
  const RS = window.RS, F = RS.fmt, { SHADE, RED } = RS.PK, M = F.MINUS;
  const CALC = ['6.13.01'], DP = ['7.02.02', '6.13.03', '5.06.04'], P10 = ['7.02.01', '5.01.02'], INV = ['6.04.03'], FDP = ['7.01.01', '7.19.01', '5.06.11'], TREE = ['7.09.01', '5.08.07'], PCT = ['7.19.02', '5.06.12'], UPDOWN = ['7.19.04'];
  const GAP = '________', HEAD = [236, 240, 244], AB = 'ABCDEF', FT = 'Follow through from their earlier answer.';
  const R1 = (v) => F.round(v, 1), R2 = (v) => F.round(v, 2), S = (v) => F.n(v, { sep: v >= 10000 });
  /** a number with one decimal place that is not whole */
  const d1 = (r, lo, hi) => { let v; do { v = r.int(lo * 10, hi * 10); } while (v % 10 === 0); return v / 10; };
  /** a table. cw: column widths, rh: row height, head: 'row', 'col' or 'both' shades the first row or column; red(i, j): this entry in red */
  const table = (rows, cw, rh, o = {}) => ({ w: cw.reduce((a, b) => a + b, 0) + 1, h: rows.length * rh + 1, draw(d) {
    rows.forEach((row, i) => { let x = 0.5; row.forEach((t, j) => {
      const h = (i === 0 && o.head !== 'col') || (j === 0 && o.head !== 'row'), y = 0.5 + i * rh;
      d.poly([[x, y], [x + cw[j], y], [x + cw[j], y + rh], [x, y + rh]], { w: 0.25, ...(h ? { fill: HEAD } : {}) });
      if (t !== '') d.text(String(t), x + cw[j] / 2, y + rh / 2, { size: 9.5, bold: h, color: o.red && o.red(i, j) ? RED : undefined });
      x += cw[j];
    }); });
  } });
  /** lettered cards in a row */
  const cards = (list, cw = 24) => ({ w: list.length * (cw + 4), h: 17, draw(d) {
    list.forEach((t, i) => { const x = i * (cw + 4) + 2; d.text(AB[i], x + cw / 2, 2, { size: 9, bold: true }); d.poly([[x, 5], [x + cw, 5], [x + cw, 16], [x, 16]], { fill: [248, 249, 250], w: 0.35 }); d.text(t, x + cw / 2, 10.5, { size: 10.5 }); });
  } });
  const both = (p) => (p[1] === undefined ? p[0] : p.join(' × '));
  /** prime factors with powers: [2, 2, 3] gives 2^2 × 3 */
  const index = (ps) => both([...new Set(ps)].sort((a, b) => a - b).map((p) => F.pow(String(p), ps.filter((x) => x === p).length)));
  const times = (ps) => both(ps.slice().sort((a, b) => a - b).map(String));
  const primes = (n) => { const out = []; for (let p = 2; n > 1; p++) while (n % p === 0) { out.push(p); n /= p; } return out; };

  /* ---------- G01 using a calculator ---------- */
  RS.paperQ('G01', 'key-practice', (r) => {
    const a = d1(r, 3, 12), n = r.not(23, 68, [30, 40, 50, 60]), p = d1(r, 11, 40), q = d1(r, 2, 9), k = r.int(6, 9);
    let b, c, v, e; do { v = d1(r, 3, 15); e = r.int(4, 9); b = d1(r, 6, 30); c = R1(v * e - b); } while (c < 5 || Number.isInteger(c));
    return { q: 'Work out these calculations.', cols: 2, parts: [
      { t: CALC, q: `${a}^2`, marks: 1, space: 0, a: F.n(R2(a * a)) },
      { t: CALC, q: `√${n * n}`, marks: 1, space: 0, a: String(n) },
      { t: CALC, q: `${p} + ${q} × ${k}`, marks: 1, space: 0, a: F.n(R1(p + q * k)) },
      { t: CALC, q: `{${b} + ${c}|${e}}`, marks: 1, space: 0, a: F.n(v), w: [['B1', `${R1(b + c)} ÷ ${e} = ${v}`]] },
    ] };
  });

  RS.paperQ('G01', 'display-digits', (r) => {
    let n, k, v; const ok = () => { const t = (v * 10) % 1, l = (v * 1e4) % 1; return v > 2 && v < 10 && n % k && (t < 0.45 || t > 0.55) && Math.round(v * 10) % 10 && l > 0.02 && l < 0.98; };
    do { n = r.int(20, 95); k = r.pick([7, 11, 13, 17]); v = n / k; } while (!ok());
    let a, b, c, d, u; do { u = d1(r, 3, 12); d = r.int(3, 8); c = d + r.pick([4, 5, 6, 8]); b = d1(r, 5, 20); a = R1(u * (c - d) + b); } while (a > 99 || Number.isInteger(a));
    const five = (Math.floor(v * 1e4) / 1e4).toFixed(4);
    return { q: 'Use your calculator for this question.', parts: [
      { t: CALC, own: true, q: `Work out  ${n} ÷ ${k}  as a decimal.  Write down the first five digits.`, marks: 1, space: 0, a: five, note: 'Allow more digits, or the fifth digit rounded.' },
      { t: DP, own: true, needs: [0], q: 'Round your answer to part (a) to 1 decimal place.', marks: 1, space: 0, a: v.toFixed(1), note: FT },
      { t: CALC, own: true, q: `Work out  {${a} ${M} ${b}|${c} ${M} ${d}}`, marks: 2, a: F.n(u), w: [['M1', `${R1(a - b)} ÷ ${c - d}`], ['A1', F.n(u)]] },
    ] };
  });

  RS.paperQ('G01', 'which-keys', (r) => {
    let a, b, c, v; do { v = d1(r, 3, 14); c = r.int(4, 9); a = d1(r, 8, 40); b = R1(v * c - a); } while (b < 6 || Number.isInteger(b));
    const opt = r.shuffle([[`${a} + ${b} ÷ ${c}`, 0], [`(${a} + ${b}) ÷ ${c}`, 1], [`${a} ÷ ${c} + ${b}`, 0]]), right = 'ABC'[opt.findIndex((o) => o[1])];
    let x, n, y, z, V; do { x = d1(r, 2, 4); n = r.int(120, 990); y = d1(r, 2, 6); z = d1(r, 3, 8); V = [x ** 3, Math.sqrt(n), y * z]; } while (Number.isInteger(V[1]) || V.some((p, i) => V.some((q, j) => i < j && Math.abs(p - q) < 1.2)) || y === z);
    const T = [`${x}^3`, `√${n}`, `${y} × ${z}`], val = [F.n(F.round(V[0], 3)), V[1].toFixed(2), F.n(R2(V[2]))], ord = [0, 1, 2].sort((i, j) => V[i] - V[j]);
    return { q: `Here is a calculation:   {${a} + ${b}|${c}}`, parts: [
      { t: ['6.13.01', '7.05.02'], pre: opt.map((o, i) => `**${AB[i]}**   ${o[0]}`).join('\n'), q: 'Which keys give the right answer? Write A, B or C.', marks: 1, space: 0, a: right },
      { t: CALC, q: 'Work out the answer to the calculation.', marks: 1, space: 0, a: F.n(v), w: [['B1', `${R1(a + b)} ÷ ${c} = ${v}`]] },
      { t: CALC, own: true, q: `Write these in order, smallest first.\n${T.join(',     ')}`, marks: 2, lines: ['Order'], a: ord.map((i) => T[i]).join(',  '), w: [['M1', T.map((t, i) => `${t} = ${val[i]}`).join(',  ')], ['A1', 'All three in the right order']], note: 'Give M1 for two correct values. The square root is rounded to 2 decimal places here.' },
    ] };
  });

  /* ---------- G02 missing numbers ---------- */
  RS.paperQ('G02', 'five-gaps', (r) => {
    const a = d1(r, 12, 40), b = d1(r, 11, 60), c = r.int(120, 480), x = r.int(130, 490), k = r.int(6, 19), y = r.not(12, 45, [k]), e = r.int(6, 18), f = r.not(13, 38, [e]), s = r.not(17, 39, [20, 30, y, f]);
    const g = (q, v, how, full) => ({ t: INV, q, marks: 1, space: 0, line: false, a: F.n(v), w: [['B1', `${how} = ${F.n(v)}`]], ...(full ? { full: true } : {}) });
    return { q: 'Write the missing number in each gap.', cols: 2, parts: [
      g(`${a} + ${GAP} = ${R1(a + b)}`, b, `${R1(a + b)} ${M} ${a}`), g(`${GAP} ${M} ${c} = ${x}`, x + c, `${x} + ${c}`),
      g(`${k} × ${GAP} = ${k * y}`, y, `${k * y} ÷ ${k}`), g(`${GAP} ÷ ${e} = ${f}`, e * f, `${f} × ${e}`),
      Object.assign(g(`${GAP} × ${GAP} = ${s * s}`, s, `√${s * s}`, true), { own: 'Write the missing number.', pre: 'The **same** number goes in both gaps here.' }),
    ] };
  });

  const machine = (cells) => ({ w: 142, h: 15, draw(d) { // input, step, step, output
    cells.forEach((t, i) => { const x = 1 + i * 38, end = i === 0 || i === 3; if (end) d.text(i ? 'Output' : 'Input', x + 13, 2, { size: 8 }); d.poly([[x, 5], [x + 26, 5], [x + 26, 14], [x, 14]], { w: 0.35, ...(end ? {} : { fill: SHADE }) }); if (t !== '') d.text(t, x + 13, 9.5, { size: 10.5, bold: !end });
      if (i < 3) { d.line(x + 27.5, 9.5, x + 36, 9.5); d.poly([[x + 36.5, 9.5], [x + 34, 8.4], [x + 34, 10.6]], { fill: [40, 48, 64], w: 0.2 }); } });
  } });
  RS.paperQ('G02', 'number-machine', (r) => {
    let k, c, i1; do { k = r.int(6, 15); c = r.int(14, 48); i1 = r.int(8, 25); } while (i1 * k - c < 10);
    const i2 = r.not(16, 45, [i1]), m = r.not(6, 15, [k]), e = r.not(12, 60, [c]), i3 = r.not(12, 35, [i1, i2]), o2 = i2 * k - c, o3 = i3 * m + e;
    return { q: 'Here is a number machine.', diagram: machine(['', `× ${k}`, `${M} ${c}`, '']), parts: [
      { t: ['6.04.02'], q: `The input is ${i1}. What is the output?`, marks: 1, space: 0, a: String(i1 * k - c), w: [['B1', `${i1} × ${k} ${M} ${c} = ${i1 * k - c}`]] },
      { t: INV, q: `The output is ${o2}. What is the input?`, marks: 2, a: String(i2), w: [['M1', `${o2} + ${c} = ${o2 + c}`], ['A1', `${o2 + c} ÷ ${k} = ${i2}`]] },
      { t: INV, own: true, pre: 'Here is a different machine.', diagram: machine([String(i3), '× ?', `+ ${e}`, String(o3)]), q: 'What number should replace the question mark?', marks: 2, a: String(m), w: [['M1', `${o3} ${M} ${e} = ${o3 - e}`], ['A1', `${o3 - e} ÷ ${i3} = ${m}`]] },
    ] };
  });

  RS.paperQ('G02', 'number-wall', (r) => {
    const p = d1(r, 5, 25), q = d1(r, 5, 25), z = d1(r, 5, 25), A = R1(p + q), B = R1(q + z), T = R1(A + B), k = r.int(4, 14), n = r.int(16, 45), c = r.int(13, 60);
    const wall = { w: 67, h: 31, draw(d) {
      [[T], ['A', 'B'], [p, q, 'C']].forEach((row, i) => row.forEach((t, j) => { const x = 0.5 + (2 - i) * 11 + j * 22, y = 0.5 + i * 10, L = typeof t === 'string'; d.poly([[x, y], [x + 22, y], [x + 22, y + 10], [x, y + 10]], { w: 0.35, fill: L ? [255, 255, 255] : SHADE }); d.text(L ? t : F.n(t), x + 11, y + 5, { size: 10.5, bold: L }); }));
    } };
    return { q: 'In this wall, each brick is the **sum** of the two bricks just below it.', diagram: wall, side: true, parts: [
      { t: ['5.06.05', '6.03.01'], q: 'Work out A.', marks: 1, space: 0, a: F.n(A), w: [['B1', `${p} + ${q} = ${A}`]] },
      { t: INV, needs: [0], q: 'Work out B.', marks: 1, space: 0, a: F.n(B), w: [['B1', `${T} ${M} ${A} = ${B}`]], note: FT },
      { t: INV, needs: [1], q: 'Work out C.', marks: 1, space: 0, a: F.n(z), w: [['B1', `${B} ${M} ${q} = ${z}`]], note: FT },
      { t: INV, own: true, q: `I think of a number. I multiply it by ${k}. Then I add ${c}. The answer is ${n * k + c}. What is my number?`, marks: 2, a: String(n), w: [['M1', `${n * k + c} ${M} ${c} = ${n * k}`], ['A1', `${n * k} ÷ ${k} = ${n}`]] },
    ] };
  });

  /* ---------- G03 rounding, ordering and number lines ---------- */
  RS.paperQ('G03', 'arrow-and-order', (r) => {
    const s = r.int(2, 18), a = r.pick([2, 3, 4, 6, 7, 8]); let b; do { b = r.int(1, 8); } while (Math.abs(b + 0.5 - a) < 1.6); const A = R1(s + a / 10), B = R2(s + b / 10 + 0.05);
    const line = (extra) => ({ w: 112, h: 18, draw(d) {
      const X = (t) => 6 + t * 10; d.line(3, 11, 109, 11, { w: 0.4 }); for (let i = 0; i <= 10; i++) { const h = i % 10 ? 1.4 : 2.2; d.line(X(i), 11 - h, X(i), 11 + h, { w: 0.35 }); }
      d.text(String(s), X(0), 16, { size: 9.5 }); d.text(String(s + 1), X(10), 16, { size: 9.5 });
      const arrow = (t, l, col) => { d.line(X(t), 4.5, X(t), 9, { color: col }); d.poly([[X(t), 10.6], [X(t) - 1.1, 8.2], [X(t) + 1.1, 8.2]], { fill: col, color: col, w: 0.2 }); d.text(l, X(t), 2, { size: 9.5, bold: true, color: col }); };
      arrow(a, 'A', [40, 48, 64]); if (extra) arrow(b + 0.5, 'B', RED);
    } });
    const [n, k, L] = r.pick([[3, 8, [0.38, 0.4, 0.37, 0.308]], [5, 8, [0.63, 0.6, 0.65, 0.58]], [7, 8, [0.9, 0.87, 0.88, 0.78]], [5, 16, [0.3, 0.32, 0.31, 0.516]], [9, 16, [0.6, 0.57, 0.56, 0.506]], [11, 20, [0.5, 0.6, 0.56, 0.54]], [9, 25, [0.4, 0.35, 0.37, 0.3]], [17, 40, [0.4, 0.43, 0.42, 0.5]]]);
    const ds = r.shuffle(L).slice(0, 3).map((v) => [String(v), v]), all = r.shuffle([[`{${n}|${k}}`, n / k], ...ds]), ord = all.slice().sort((x, y) => x[1] - y[1]);
    let v; do { v = r.int(20100, 98900); } while (v % 10 === 0 || v % 100 === 50 || Math.round(v / 100) % 10 === 0 || v % 100 < 10); // 4 decimal places
    return { q: 'Here is a number line.', diagram: line(false), parts: [
      { t: ['5.06.08', '6.01.05'], q: 'What number is arrow A pointing to?', marks: 1, space: 0, a: F.n(A) },
      { t: ['5.06.08', '6.01.05'], q: `Draw an arrow on the number line to show ${B}. Label it B.`, marks: 1, space: 0, line: false, a: 'See the number line', ad: line(true), note: `B is halfway between ${R1(s + b / 10)} and ${R1(s + (b + 1) / 10)}. Allow 1 mm either side.` },
      { t: ['7.01.01', '5.06.02'], own: true, q: `Write these numbers in order, smallest first.\n${all.map((x) => x[0]).join(',     ')}`, marks: 2, lines: ['Order'], a: ord.map((x) => x[0]).join(',  '), w: [['M1', `{${n}|${k}} = ${n / k}`], ['A1', 'All four in the right order']] },
      { t: DP, own: true, q: `Round ${(v / 1e4).toFixed(4)} to 2 decimal places.`, marks: 1, space: 0, a: (Math.round(v / 100) / 100).toFixed(2) },
    ] };
  });

  RS.paperQ('G03', 'one-number-three-ways', (r) => {
    let n; do { n = r.int(2100, 9800) * 100 + r.int(11, 98); } while (n % 10 === 0 || n % 10 === 5 || n % 100 === 50 || Math.round(n / 10) % 10 === 0 || (n / 100) % 100 < 3 || Math.abs((n / 100) % 100 - 50) < 2 || Math.round(n / 1e4) % 10 === 0);
    const N = (n / 100).toFixed(2), t = r.not(21, 89, [30, 40, 50, 60, 70, 80]), D = (v) => (v / 100).toFixed(2);
    const good = [t * 10 - r.int(2, 5), t * 10 + r.int(1, 4)], bad = [t * 10 - r.int(6, 9), t * 10 + r.int(5, 6), t * 10 + r.int(7, 9)];
    return { q: `Round  ${N}  to`, cols: 3, parts: [
      { t: P10, q: 'the nearest 100', marks: 1, space: 0, a: String(Math.round(n / 1e4) * 100) },
      { t: ['7.02.01', '5.06.04'], q: 'the nearest whole number', marks: 1, space: 0, a: String(Math.round(n / 100)) },
      { t: DP, q: '1 decimal place.', marks: 1, space: 0, a: (Math.round(n / 10) / 10).toFixed(1) },
      { t: DP, own: true, full: true, q: `**Two** of these numbers round to ${(t / 10).toFixed(1)} to 1 decimal place. Which two?\n${r.shuffle([...good, ...bad]).map(D).join(',     ')}`, marks: 2, space: 0, lines: ['First', 'Second'], a: `${D(good[0])} and ${D(good[1])}`, w: [['B1', D(good[0])], ['B1', D(good[1])]], note: 'Either order. Take off 1 mark for each extra number written.' },
    ] };
  });

  RS.paperQ('G03', 'match-crowds', (r) => {
    const K = r.pick([12, 13, 16, 17, 18, 21, 22, 23]), a = r.not(1, 9, [5]), b = r.not(1, 9, [a]), n1 = K * 1000 + a * 100 + b * 10, n2 = K * 1000 + a * 10 + b, n3 = (K - 1) * 1000 + 900 + r.int(11, 89);
    const list = r.shuffle([n1, n2, n3]), days = ['Friday', 'Saturday', 'Sunday'], ord = list.slice().sort((x, y) => x - y);
    const h = r.int(12, 48) * 100 + r.int(2, 4) * 1000, yes = h + r.pick([-1, 1]) * r.int(12, 47), opt = r.shuffle([yes, h - r.int(53, 88), h + r.int(52, 90), h + 100 + r.int(2, 30)]);
    const name = r.name(), up = r.chance(0.5), kk = r.int(5, 8), x = kk * 1000 + (up ? r.int(6, 9) : r.int(1, 4)) * 100 + r.int(11, 89), wrong = (up ? kk : kk + 1) * 1000, right = (up ? kk + 1 : kk) * 1000, hd = Math.floor(x / 100) % 10;
    return { q: 'The table shows how many people watched three matches.', diagram: table([['Day', ...days], ['People', ...list.map(S)]], [22, 28, 28, 28], 8), parts: [
      { t: ['5.01.01'], q: 'Write the three numbers of people in order, smallest first.', marks: 1, lines: ['Order'], a: ord.map(S).join(',   '), space: 0 },
      { t: P10, q: `Round the number of people on ${days[list.indexOf(n1)]} to the nearest 1000.`, marks: 1, space: 0, a: S(Math.round(n1 / 1000) * 1000) },
      { t: P10, q: `Round the number of people on ${days[list.indexOf(n3)]} to the nearest 10 000.`, marks: 1, space: 0, a: S(Math.round(n3 / 10000) * 10000) },
      { t: P10, own: true, q: `The crowd at another match was ${S(h)}, to the nearest 100. Which of these could be the exact number?\n${opt.map(S).join(',     ')}`, marks: 1, space: 0, a: S(yes) },
      { t: P10, own: true, q: `${name} says, “${S(x)} rounded to the nearest 1000 is ${S(wrong)}.” Explain why ${name} is wrong.`, marks: 1, space: 13, line: false, a: `The hundreds digit is ${hd}, so it rounds ${up ? 'up' : 'down'} to ${S(right)}`, note: `Also allow: ${S(x)} is closer to ${S(right)} than to ${S(wrong)}.` },
    ] };
  });

  /* ---------- G04 factors and prime factors ---------- */
  RS.paperQ('G04', 'finish-the-tree', (r) => {
    let p, q, s, t, N; do { p = r.pick([2, 3]); q = r.pick([3, 5, 7, 11]); s = r.pick([2, 3, 5]); t = r.pick([5, 7, 11, 13, 17]); N = p * q * s * t; } while (p === q || s === t || q === t || p * q === s * t || N < 150 || N > 999);
    const L = p * q, Q = s * t, ps = [p, q, s, t];
    const tree = (done) => ({ w: 100, h: 42, draw(d) {
      const J = [[50, 4], [27, 19], [73, 19], [15, 35], [39, 35], [61, 35], [85, 35]], T = [N, L, Q, p, q, s, t], hide = [0, 0, 1, 0, 1, 0, 1];
      for (const [i, j] of [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]]) d.line(J[i][0], J[i][1] + 4, J[j][0], J[j][1] - (j > 2 ? 4.5 : 4));
      J.forEach(([x, y], i) => { if (i > 2) d.circle(x, y, 4.5, { fill: [255, 255, 255] }); else d.poly([[x - 7, y - 4], [x + 7, y - 4], [x + 7, y + 4], [x - 7, y + 4]], { fill: [255, 255, 255], w: hide[i] ? 0.35 : 0.2 }); if (!hide[i] || done) d.text(String(T[i]), x, y, { size: 10.5, color: hide[i] ? RED : undefined }); });
    } });
    const N10 = N * 10, all = [...ps, 2, 5];
    return { q: `Here is a factor tree for ${N}. The circles are for prime numbers.`, diagram: tree(false), parts: [
      { t: TREE, q: 'Write the three missing numbers in the tree.', marks: 2, space: 0, line: false, a: `${Q}, ${q} and ${t}`, w: [['B2', `${N} ÷ ${L} = ${Q},   ${L} ÷ ${p} = ${q},   ${Q} ÷ ${s} = ${t}`]], note: 'Give B1 for two correct numbers.', ad: tree(true) },
      { t: TREE, needs: [0], q: `Write ${N} as a product of its prime factors.`, marks: 1, space: 0, a: times(ps), note: `${new Set(ps).size < 4 ? `Also allow ${index(ps)}. ` : ''}Follow through from their tree if all the factors are prime.` },
      { t: TREE, needs: [1], q: `Now write ${S(N10)} as a product of its prime factors.`, marks: 1, space: 0, a: times(all), w: [['B1', `${S(N10)} = ${N} × 10,  so multiply by 2 × 5 as well`]], note: `Also allow ${index(all)}, with the factors in any order. Follow through: their part (b) with 2 × 5 as well.` },
    ] };
  });

  RS.paperQ('G04', 'factor-partners', (r) => {
    const N = r.pick([84, 90, 96, 108, 120, 126, 132, 140, 150, 156, 168, 180, 198, 210]), fs = []; for (let i = 2; i * i < N; i++) if (N % i === 0) fs.push(i);
    const four = r.shuffle(fs).slice(0, 4).sort((a, b) => a - b), t = (done) => table([['Factor', ...four], ['Partner', ...four.map((f) => (done ? N / f : ''))]], [24, 18, 18, 18, 18], 8, { red: (i, j) => done && i === 1 && j > 0 });
    const [gs, g] = r.pick([['2^2 × 3', 12], ['2 × 3^2', 18], ['2^3 × 3', 24], ['2^2 × 5', 20], ['3^2 × 5', 45], ['2^2 × 7', 28]]), m = r.pick([11, 13, 17, 19, 23]);
    const pr = r.pick([53, 59, 61, 67, 71, 73, 79, 83]), no = r.shuffle([51, 57, 63, 69, 77, 81, 87, 91]).slice(0, 3), opt = r.shuffle([pr, ...no]);
    return { q: 'Use your calculator to help you.', parts: [
      { t: ['5.02.10', '5.08.05'], own: true, q: `Each factor in the table has a partner. The two multiply to make ${N}. Fill in the partners.`, diagram: t(false), marks: 2, space: 0, line: false, a: four.map((f) => N / f).join(',  '), w: [['B2', four.map((f) => `${N} ÷ ${f} = ${N / f}`).join(',   ')]], note: 'Give B1 for two or three correct.', ad: t(true) },
      { t: ['7.09.02'], own: true, q: `Write the missing prime number:   ${gs} × ${GAP} = ${g * m}`, marks: 1, space: 0, line: false, a: String(m), w: [['B1', `${gs} = ${g},   ${g * m} ÷ ${g} = ${m}`]] },
      { t: ['5.08.02'], own: true, q: `Which of these numbers is prime?   ${opt.join(',   ')}`, marks: 1, space: 0, a: String(pr), note: no.map((n) => `${n} = ${primes(n)[0]} × ${n / primes(n)[0]}`).join(',  ') },
    ] };
  });

  RS.paperQ('G04', 'choose-the-product', (r) => {
    const [N, comp, low, bad] = r.pick([[60, [4, 15], '2 × 3 × 5', 4], [84, [4, 21], '2 × 3 × 7', 4], [90, [9, 10], '2 × 3 × 5', 9], [126, [9, 14], '2 × 3 × 7', 9], [132, [4, 33], '2 × 3 × 11', 4], [140, [4, 35], '2 × 5 × 7', 4], [150, [6, 25], '2 × 3 × 5', 6], [156, [12, 13], '2 × 3 × 13', 12]]);
    const ps = primes(N), opt = r.shuffle([[index(ps), 1], [comp.join(' × '), 2], [low, 0]]), right = AB[opt.findIndex((o) => o[1] === 1)], no = AB[opt.findIndex((o) => o[1] === 2)];
    const N2 = r.pick([72, 100, 108, 120, 180, 200, 220, 252, 260, 280, 300, 360].filter((v) => v !== N)), p2 = primes(N2), steps = []; { let v = N2; for (const p of p2.slice(0, -1)) { steps.push(`${v} ÷ ${p} = ${v / p}`); v /= p; } }
    return { q: `Here are three calculations.\n${opt.map((o, i) => `**${AB[i]}**   ${o[0]}`).join('\n')}`, parts: [
      { t: ['7.09.02'], q: `Which one shows ${N} as a product of prime factors? Write A, B or C.`, marks: 1, space: 0, a: right, w: [['B1', `${index(ps)} = ${N},  and all the factors are prime`]] },
      { t: ['7.09.02', '7.09.01'], q: `The answer to ${no} is ${N}, but ${no} is **not** a product of prime factors. Why not?`, marks: 1, space: 13, line: false, a: `${bad} is not a prime number`, note: `Also allow: ${comp[0] === bad ? comp[1] : comp[0]}${primes(comp[0] === bad ? comp[1] : comp[0]).length > 1 ? ' is not prime' : ' is prime but ' + bad + ' is not'}.` },
      { t: TREE, own: true, q: `Write ${N2} as a product of its prime factors.`, marks: 2, space: 28, lines: [`${N2} =`], a: times(p2), w: [['M1', steps.slice(0, 2).join(',   ')], ...(steps.length > 2 ? [['', steps.slice(2).join(',   ')]] : []), ['A1', `${times(p2)}  (or ${index(p2)})`]], note: 'Give M1 for a factor tree or repeated division with at least two correct steps.' },
    ] };
  });

  /* ---------- G05 fractions, decimals and percentages ---------- */
  RS.paperQ('G05', 'finish-the-table', (r) => {
    const pool = [[1, 4], [3, 4], [2, 5], [3, 5], [4, 5], [3, 10], [7, 10], [9, 10], [7, 20], [9, 20], [13, 20], [3, 25], [8, 25], [11, 25]], rows = r.shuffle(pool).slice(0, 3), give = r.shuffle([0, 1, 2]);
    const t = (done) => table([['Fraction', 'Decimal', 'Percentage'], ...rows.map(([a, b], i) => [`{${a}|${b}}`, String(R2(a / b)), `${Math.round((100 * a) / b)}%`].map((x, j) => (done || give[i] === j ? x : '')))], [34, 34, 34], 10, { head: 'row', red: (i, j) => done && i > 0 && give[i - 1] !== j });
    const [n, k] = r.pick([[3, 8], [5, 8], [7, 8], [7, 16], [9, 16], [11, 16], [13, 40], [27, 40]]), v = n / k, up = r.chance(0.5), D = R2((up ? Math.ceil(v * 100) + r.int(1, 2) : Math.floor(v * 100) - r.int(1, 2)) / 100), [a, b] = r.pick([[9, 40], [11, 40], [17, 40], [3, 40], [21, 40], [33, 40], [1, 8], [3, 80], [7, 80]].filter((x) => x[0] / x[1] !== v));
    return { parts: [
      { t: FDP, own: true, q: 'Complete the table. Write each fraction in its simplest form.', diagram: t(false), marks: 3, space: 0, line: false, a: 'See the table', w: [['B3', 'All six numbers correct. Give B2 for four or five, or B1 for two or three']], ad: t(true) },
      { t: FDP, own: true, q: `Which is larger,  {${n}|${k}}  or  ${D}?  Show how you know.`, marks: 2, a: up ? String(D) : `{${n}|${k}}`, w: [['M1', `{${n}|${k}} = ${v}`], ['A1', `${v} is ${up ? 'less' : 'more'} than ${D}, so ${up ? D : `{${n}|${k}}`} is larger`]] },
      { t: ['7.19.01', '7.01.01'], own: true, q: `Write {${a}|${b}} as a percentage.`, marks: 1, space: 0, a: `${F.n((100 * a) / b)}%`, w: [['B1', `${a} ÷ ${b} × 100 = ${F.n((100 * a) / b)}`]] },
    ] };
  });

  RS.paperQ('G05', 'shaded-grid', (r) => {
    const [cols, rows, list] = r.pick([[5, 5, [5, 10]], [5, 4, [4, 6, 8]], [8, 5, [4, 6, 10, 14, 16]], [10, 5, [5, 10, 14, 15, 18, 20]]]), T = cols * rows, s = r.pick(list), P = (100 * s) / T, goal = r.pick([0.6, 0.8]), need = Math.round(goal * T), c = T === 50 ? 5.5 : T === 40 ? 6 : 7;
    const g = { w: cols * c + 1, h: rows * c + 1, draw(d) { for (let i = 0; i < T; i++) { const x = 0.5 + Math.floor(i / rows) * c, y = 0.5 + (i % rows) * c; d.poly([[x, y], [x + c, y], [x + c, y + c], [x, y + c]], { w: 0.25, fill: i < s ? [150, 170, 190] : [255, 255, 255] }); } } };
    return { q: 'Some of the squares in this grid are shaded.', diagram: g, side: true, parts: [
      { t: ['5.04.03', '7.01.01'], q: 'What fraction of the grid is shaded? Give your answer in its simplest form.', marks: 2, a: F.frac(s, T), w: [['M1', `{${s}|${T}}`], ['A1', F.frac(s, T)]] },
      { t: FDP, q: 'What percentage of the grid is shaded?', marks: 1, space: 0, a: `${P}%`, w: [['B1', `${s} ÷ ${T} × 100 = ${P}`]] },
      { t: FDP, q: 'How much of the grid is **not** shaded? Give your answer as a decimal.', marks: 1, space: 0, a: F.n(R2(1 - s / T)), w: [['B1', `${T - s} ÷ ${T} = ${R2(1 - s / T)}`]] },
      { t: ['5.06.13'], q: `How many **more** squares must be shaded so that ${goal * 100}% of the grid is shaded?`, marks: 2, a: String(need - s), w: [['M1', `${goal * 100}% of ${T} = ${need}`], ['A1', `${need} ${M} ${s} = ${need - s}`]] },
    ] };
  });

  RS.paperQ('G05', 'five-cards', (r) => {
    const [a, b] = r.pick([[7, 20], [9, 20], [11, 20], [13, 20], [9, 25], [11, 25], [14, 25], [16, 25], [2, 5], [3, 5]]), v = Math.round((100 * a) / b);
    const top = Math.floor(v / 10) * 10 + 10 + r.pick([0, 10]), low = r.pick([15, 16, 24, 28, 32].filter((x) => x < v - 3)), list = r.shuffle([[`{${a}|${b}}`, v], [`${v}%`, v], [String(top / 100), top], [`${low}%`, low], [`0.0${String(v).replace(/0$/, '')}`, v / 10]]);
    const same = list.map((x, i) => (x[1] === v ? AB[i] : '')).filter(Boolean), big = AB[list.findIndex((x) => x[1] === top)];
    let m1, m2, p1, p2; do { m1 = r.pick([20, 25, 40, 50]); m2 = r.pick([20, 25, 40, 50]); p1 = r.int(11, 18) * 5; p2 = r.int(11, 18) * 5; } while (m1 === m2 || (p1 * m1) % 100 || (p2 * m2) % 100 || p1 === p2 || Math.abs(p1 - p2) > 15 || (p1 > p2) === (p1 * m1 > p2 * m2));
    const s1 = (p1 * m1) / 100, s2 = (p2 * m2) / 100, name = r.name(), [x, y] = r.pick([['maths', 'science'], ['French', 'history'], ['art', 'music'], ['geography', 'maths']]), best = p1 > p2 ? x : y;
    return { q: 'Here are five cards.', diagram: cards(list.map((c) => c[0])), parts: [
      { t: FDP, q: 'Which two cards show the same amount? Write the two letters.', marks: 1, space: 0, a: same.join(' and '), w: [['B1', `{${a}|${b}} = ${v}%`]] },
      { t: FDP, q: 'Which card shows the largest number? Write the letter.', marks: 1, space: 0, a: big, w: [['B1', `${top / 100} = ${top}%`]] },
      { t: ['7.19.01', '7.01.01'], own: true, q: `Write ${low}% as a fraction in its simplest form.`, marks: 1, space: 0, a: F.frac(low, 100), w: [['B1', `{${low}|100} = ${F.frac(low, 100)}`]] },
      { t: ['7.19.03'], own: true, q: `${name} scores ${s1} out of ${m1} in ${x} and ${s2} out of ${m2} in ${y}. In which test did ${name} do better? Use percentages to show how you know.`, marks: 3, a: best[0].toUpperCase() + best.slice(1), w: [['M1', `${x[0].toUpperCase() + x.slice(1)}: ${s1} ÷ ${m1} × 100 = ${p1}%`], ['M1', `${y[0].toUpperCase() + y.slice(1)}: ${s2} ÷ ${m2} × 100 = ${p2}%`], ['A1', `${Math.max(p1, p2)}% is more than ${Math.min(p1, p2)}%, so ${best}`]] },
    ] };
  });

  /* ---------- G06 percentages of amounts ---------- */
  RS.paperQ('G06', 'four-amounts', function four(r) {
    const p = r.pick([35, 45, 55, 65, 85]), X = r.int(4, 24) * 20, q = r.pick([12, 14, 16, 18, 24, 32]), Y = r.not(3, 19, [10]) * 50, up = r.pick([15, 35, 45]), A = r.int(7, 24) * 20, dn = r.pick([12, 18, 22, 36, 38]), B = r.int(3, 16) * 50;
    if (new Set([X, Y, A, B]).size < 4) return four(r);
    const u = (A * up) / 100, d = (B * dn) / 100;
    return { cols: 2, parts: [
      { t: PCT, own: true, q: `Work out ${p}% of £${X}.`, marks: 1, space: 0, a: `£${(X * p) / 100}`, w: [['B1', `£${X} × ${p / 100} = £${(X * p) / 100}`]] },
      { t: PCT, own: true, q: `Work out ${q}% of ${Y} kg.`, marks: 1, space: 0, unit: 'kg', a: `${(Y * q) / 100} kg`, w: [['B1', `${Y} × ${q / 100} = ${(Y * q) / 100}`]] },
      { t: UPDOWN, own: true, q: `Increase ${A} by ${up}%.`, marks: 2, space: 24, a: String(A + u), w: [['M1', `${up}% of ${A} = ${u}`], ['A1', `${A} + ${u} = ${A + u}`]], note: `Also allow ${A} × ${1 + up / 100}.` },
      { t: UPDOWN, own: true, q: `Decrease ${B} by ${dn}%.`, marks: 2, space: 24, a: String(B - d), w: [['M1', `${dn}% of ${B} = ${d}`], ['A1', `${B} ${M} ${d} = ${B - d}`]], note: `Also allow ${B} × ${R2(1 - dn / 100)}.` },
    ] };
  });

  RS.paperQ('G06', 'two-sales', (r) => {
    let P, d, Q, e, a, b; do { P = r.int(3, 9) * 20; d = r.pick([15, 25, 35]); Q = P + r.pick([20, 40]); e = d + r.pick([5, 10, 15, 20]); a = (P * d) / 100; b = (Q * e) / 100; } while (Math.abs(P - a - Q + b) < 2 || P - a === Q - b);
    const thing = r.pick(['coat', 'tent', 'skateboard', 'guitar', 'desk']), s1 = P - a, s2 = Q - b, first = s1 < s2;
    return { q: `A ${thing} costs £${P} in Shop A. In a sale, Shop A takes ${d}% off the price.`, parts: [
      { t: PCT, q: `How much money is taken off the price?`, marks: 1, space: 0, a: `£${a}`, w: [['B1', `£${P} × ${d / 100} = £${a}`]] },
      { t: ['7.19.08'], needs: [0], q: 'What is the sale price in Shop A?', marks: 1, space: 0, a: `£${s1}`, w: [['B1', `£${P} ${M} £${a} = £${s1}`]], note: FT },
      { t: ['7.19.08'], needs: [1], pre: `The same ${thing} costs £${Q} in Shop B. In a sale, Shop B takes ${e}% off the price.`, q: `Which shop is cheaper in the sale, and by how much?`, marks: 4, space: 34, line: false, a: `Shop ${first ? 'A' : 'B'}, by £${Math.abs(s1 - s2)}`, w: [['M1', `${e}% of £${Q} = £${b}`], ['A1', `Shop B: £${Q} ${M} £${b} = £${s2}`], ['M1', `Compare: £${Math.max(s1, s2)} ${M} £${Math.min(s1, s2)}`], ['A1', `Shop ${first ? 'A' : 'B'} is cheaper by £${Math.abs(s1 - s2)}`]], note: 'Follow through from their sale price in Shop A.' },
    ] };
  });

  RS.paperQ('G06', 'getting-to-school', (r) => {
    let T, w, b, W, q, k; do { T = r.int(6, 24) * 20; w = r.pick([35, 40, 45, 55]); b = r.pick([15, 20, 25, 30]); W = (T * w) / 100; q = r.pick([15, 20, 25, 30, 35, 40, 60, 75]); k = (W * q) / 100; } while (100 - w - b === w || !Number.isInteger(k) || k < 8);
    const c = 100 - w - b;
    return { q: `A school has ${T} pupils. ${w}% of the pupils walk to school and ${b}% come by bus. All the others come by car.`, parts: [
      { t: PCT, q: 'How many pupils walk to school?', marks: 1, space: 0, a: String(W), w: [['B1', `${T} × ${w / 100} = ${W}`]] },
      { t: ['5.06.10'], q: 'What percentage of the pupils come by car?', marks: 1, space: 0, a: `${c}%`, w: [['B1', `100 ${M} ${w} ${M} ${b} = ${c}`]] },
      { t: PCT, needs: [1], q: 'How many pupils come by car?', marks: 2, a: String((T * c) / 100), w: [['M1', `${c}% of ${T}  or  ${c / 100} × ${T}`], ['A1', String((T * c) / 100)]], note: `${FT} Also allow ${T} minus the pupils who walk or come by bus.` },
      { t: ['7.19.03'], needs: [0], q: `${k} of the pupils who walk go with a friend. What percentage of the pupils who walk go with a friend?`, marks: 2, a: `${q}%`, w: [['M1', `{${k}|${W}} × 100`], ['A1', `${q}%`]], note: 'Follow through from their part (a) for the M mark.' },
    ] };
  });
})();
