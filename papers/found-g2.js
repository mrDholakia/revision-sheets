/* Unstuck. Copyright (c) 2026 Mr Dholakia. All rights reserved. See LICENSE. */
/* Foundation calculator paper, slots G07 to G12: ratio, algebra, equations, tables, straight-line graphs, sequences. */
(function () {
  const RS = window.RS, F = RS.fmt, { axes, RED, SHADE } = RS.PK, M = F.MINUS;
  const INK = [40, 48, 64];
  const sum = (a) => a.reduce((s, v) => s + v, 0);
  /** money from whole pence, always with pence: £4.50 */
  const P = (p) => '£' + (p / 100).toFixed(2);
  /** a clock time from minutes after midnight */
  const clock = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const two = (r) => { const a = r.name(); let b; do b = r.name(); while (b === a); return [a, b]; };
  /** a table of rows of text. cw: column widths, rh: row height, head: shade the first row, side: shade the first column; red(i, j): draw this entry in red */
  const table = (rows, cw, rh, o = {}) => ({ w: sum(cw) + 1, h: rows.length * rh + 1, draw(d) {
    let y = 0.5;
    rows.forEach((row, i) => { let x = 0.5; row.forEach((t, j) => {
      const dark = (o.head && i === 0) || (o.side !== false && j === 0);
      d.poly([[x, y], [x + cw[j], y], [x + cw[j], y + rh], [x, y + rh]], { w: 0.25, fill: dark ? SHADE : [255, 255, 255] });
      if (t !== '') d.text(String(t), x + cw[j] / 2, y + rh / 2, { size: 9.5, bold: dark, color: o.red && o.red(i, j) ? RED : undefined });
      x += cw[j];
    }); y += rh; });
  } });

  /* ---------------- G07 ratio (6) ---------------- */
  RS.paperQ('G07', 'bead-string', (r) => {
    const [b, w] = r.pick([[3, 2], [2, 3], [1, 3], [3, 1], [4, 3], [3, 4], [5, 2], [2, 5], [5, 3], [3, 5], [4, 1], [1, 4]]), k = b + w > 6 ? 2 : r.int(2, 3), n = (b + w) * k;
    const m = r.int(5, 9), t = r.not(10, 16, [m]), s = 7;
    const beads = { w: n * s + 10, h: 9, draw(d) {
      d.line(0, 4.5, n * s + 10, 4.5, { w: 0.4 });
      for (let i = 0; i < n; i++) d.circle(5 + s * (i + 0.5), 4.5, 3, { fill: i % (b + w) < b ? INK : [255, 255, 255], w: 0.4 });
    } };
    return { q: 'Here are some black beads and white beads on a string.', diagram: beads, parts: [
      { t: ['7.14.01', '5.16.02'], q: 'Write the ratio of black beads to white beads. Give your answer in its simplest form.', marks: 2, space: 16, a: `${b} : ${w}`, w: [['B1', `${b * k} : ${w * k}`], ['B1', `Divide both by ${k}: ${b} : ${w}`]], note: `${w} : ${b} (the wrong way round) earns 1 mark.` },
      { t: ['7.14.04', '5.16.03'], needs: [0], q: `A longer string has the same ratio of black beads to white beads. It has ${b * m} black beads. How many white beads does it have?`, marks: 2, unit: 'white beads', a: `${w * m} white beads`, w: [['M1', b === 1 ? `${b * m} × ${w}` : `${b * m} ÷ ${b} = ${m}`], ['A1', b === 1 ? `= ${w * m}` : w === 1 ? `1 part is ${m}, so ${m} white beads` : `${m} × ${w} = ${w * m}`]], note: 'Follow through from the ratio in part (a).' },
      { t: ['7.14.03', '5.16.03'], needs: [0], q: `Another string has ${(b + w) * t} beads in total, in the same ratio. How many of them are black?`, marks: 2, unit: 'black beads', a: `${b * t} black beads`, w: [['M1', `${b} + ${w} = ${b + w} parts, so ${(b + w) * t} ÷ ${b + w} = ${t}`], ['A1', b === 1 ? `1 part is black, so ${t} black beads` : `${t} × ${b} = ${b * t}`]], note: 'Follow through from the ratio in part (a).' },
    ] };
  });

  RS.paperQ('G07', 'equal-ratios', function eq(r) {
    const [a, b] = r.pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [1, 3], [1, 4]]), [k1, k2] = r.shuffle([3, 4, 5, 6, 7]), k3 = r.int(2, 8), c = r.int(3, 9);
    const good = [[a * k1, b * k1], [a * k2, b * k2]], bad = [[b * k3, a * k3], [a + c, b + c], [a * k1, b * k1 + r.pick([-1, 1])]];
    if (bad.some(([x, y]) => x * b === y * a)) return eq(r);
    const list = r.shuffle([...good, ...bad]); if (new Set(list.map(String)).size < 5) return eq(r);
    const L = list.map((z, i) => (good.includes(z) ? 'ABCDE'[i] : '')).filter(Boolean);
    const [c1, c2] = r.pick([[5, 8], [3, 7], [4, 9], [7, 2], [8, 3], [6, 5]]), k4 = r.int(6, 12);
    const [e1, e2] = r.pick([[3, 2], [4, 3], [5, 2], [5, 4], [2, 7]]), k5 = r.pick([6, 8, 9, 12]);
    const [n1, n2] = two(r), [p, q] = r.pick([[2, 3], [3, 1], [1, 4], [3, 5], [5, 2], [1, 3], [3, 2], [4, 5]].filter((z) => String(z) !== String([a, b]))), one = 50 * r.pick([9, 11, 13, 15, 17, 19, 21, 23, 25]), T = one * (p + q);
    return { parts: [
      { t: ['7.14.01', '5.16.02'], q: `Two of these ratios are equal to ${a} : ${b}. Write down their letters.`, diagram: table([['A', 'B', 'C', 'D', 'E'], list.map(([x, y]) => `${x} : ${y}`)], [26, 26, 26, 26, 26], 7, { head: true, side: false }), marks: 2, space: 0, lines: ['First letter', 'Second letter'], a: L.join(' and '), w: [['B1', `${a * k1} : ${b * k1} (multiply both numbers by ${k1})`], ['B1', `${a * k2} : ${b * k2} (multiply both numbers by ${k2})`]], note: 'The letters can be in either order. Take off 1 mark for each extra wrong letter.' },
      { t: ['7.14.01', '5.16.02'], q: `Fill in the missing number.   ${c1} : ${c2} = ${c1 * k4} : ____`, marks: 1, space: 0, line: false, a: String(c2 * k4), w: [['B1', `${c1} × ${k4} = ${c1 * k4}, so ${c2} × ${k4} = ${c2 * k4}`]] },
      { t: ['7.14.01', '5.16.02'], q: `Write ${e1 * k5} : ${e2 * k5} in its simplest form.`, marks: 1, space: 0, a: `${e1} : ${e2}`, w: [['B1', `Divide both numbers by ${k5}`]] },
      { t: ['7.14.03', '5.16.03'], q: `${n1} and ${n2} share ${P(T)} in the ratio ${p} : ${q}. How much does each of them get?`, marks: 2, space: 20, lines: [n1, n2], a: `${n1} gets ${P(one * p)} and ${n2} gets ${P(one * q)}`, w: [['M1', `${p} + ${q} = ${p + q} parts, so one part is ${P(T)} ÷ ${p + q} = ${P(one)}`], ['A1', `${p} × ${P(one)} = ${P(one * p)} and ${q} × ${P(one)} = ${P(one * q)}`]], note: 'Both amounts the wrong way round earns M1 A0.' },
    ] };
  });

  RS.paperQ('G07', 'mixing-paint', (r) => {
    const n = r.name(), [c1, c2, mix] = r.pick([['blue', 'yellow', 'green'], ['red', 'yellow', 'orange'], ['red', 'white', 'pink'], ['blue', 'red', 'purple'], ['black', 'white', 'grey']]);
    const [a, b] = r.pick([[2, 5], [2, 3], [3, 4], [3, 5], [4, 5], [2, 7], [3, 7]]), [k1, k2] = r.shuffle([2, 3, 4, 5]), t = r.not(3, 8, [k1, k2]);
    const m = r.int(6, 9), same = r.chance(0.4), y = same ? b * m : b * m + r.pick([-2, -1, 1, 2]), C = c1[0].toUpperCase() + c1.slice(1), D = c2[0].toUpperCase() + c2.slice(1);
    const g = (full) => table([[`${C} (litres)`, a, a * k1, full ? a * k2 : ''], [`${D} (litres)`, b, full ? b * k1 : '', b * k2]], [36, 22, 22, 22], 8, { red: (i, j) => (i === 0 && j === 3) || (i === 1 && j === 2) });
    return { q: `${n} makes ${mix} paint. The ratio of ${c1} paint to ${c2} paint is ${a} : ${b}.`, parts: [
      { t: ['7.14.04', '5.16.03'], q: 'Complete the table.', diagram: g(false), marks: 2, space: 0, line: false, a: `${D} ${b * k1}, ${c1} ${a * k2}`, w: [['B1', `${a} × ${k1} = ${a * k1}, so ${c2} is ${b} × ${k1} = ${b * k1}`], ['B1', `${b} × ${k2} = ${b * k2}, so ${c1} is ${a} × ${k2} = ${a * k2}`]], ad: g(true) },
      { t: ['7.14.03', '5.16.03'], q: `${n} wants to make ${(a + b) * t} litres of ${mix} paint. How many litres of ${c1} paint are needed?`, marks: 2, unit: 'litres', a: `${a * t} litres`, w: [['M1', `${a} + ${b} = ${a + b} parts, so ${(a + b) * t} ÷ ${a + b} = ${t}`], ['A1', `${t} × ${a} = ${a * t}`]], note: `An answer of ${b * t} litres (the ${c2} paint) earns M1 A0.` },
      { t: ['7.14.04', '5.16.03'], q: `Another mix has ${a * m} litres of ${c1} paint and ${y} litres of ${c2} paint. Is this in the same ratio, ${a} : ${b}? Show how you know.`, marks: 2, space: 22, line: false, a: same ? `Yes, because ${a} × ${m} = ${a * m} and ${b} × ${m} = ${y}` : `No, because ${a} × ${m} = ${a * m} but ${b} × ${m} = ${b * m}, not ${y}`, w: [['M1', `${a * m} ÷ ${a} = ${m}`], ['A1', `${b} × ${m} = ${b * m}, so ${same ? 'yes' : 'no'}`]], note: `Comparing ${a * m} ÷ ${y} with ${a} ÷ ${b} is also a correct method. “${same ? 'Yes' : 'No'}” without working earns no marks.` },
    ] };
  });

  /* ---------------- G08 simplifying, expanding and substituting (6) ---------------- */
  RS.paperQ('G08', 'five-short-parts', (r) => {
    let v; do v = r.shuffle(['a', 'm', 'x', 'k', 'n', 'c']); while (v[1] === 'x'); // x next to × is hard to read
    const [v1, v2, v3, v4] = v, a = r.int(5, 9), b = r.int(2, a - 2), c = r.not(2, 6, [b]);
    const d = r.int(3, 7), e = r.not(2, 8, [d]), f = r.int(2, 6), g = r.not(3, 9, [f]);
    const p1 = r.int(3, 6), p2 = r.int(2, 5), q1 = r.int(4, 8), q2 = r.int(1, q1 - 2);
    const h = r.int(3, 8), t = r.int(2, 6) + 0.5, u = r.pick([1.5, 2.5, 3.5, 4.5, 6.5]);
    return { cols: 2, parts: [
      { t: ['7.03.04', '7.12.01'], q: `Simplify ${a}${v1} ${M} ${b}${v1} + ${c}${v1}`, marks: 1, space: 0, a: `${a - b + c}${v1}`, w: [['B1', `${a} ${M} ${b} + ${c} = ${a - b + c}`]] },
      { t: ['7.03.02', '7.12.01'], q: `Simplify ${d}${v2} × ${e}`, marks: 1, space: 0, a: `${d * e}${v2}`, w: [['B1', `${d} × ${e} = ${d * e}`]] },
      { t: ['7.03.05', '7.16.04'], q: `Expand ${f}(${v3} + ${g})`, marks: 1, space: 0, a: `${f}${v3} + ${f * g}`, w: [['B1', `${f} × ${v3} and ${f} × ${g}`]], note: `${f}${v3} + ${g} earns no mark: both terms must be multiplied by ${f}.` },
      { t: ['7.12.05', '6.04.05'], q: `${v4} = ${t}. Work out ${h}${v4} + ${u}`, marks: 1, space: 0, a: F.n(h * t + u), w: [['B1', `${h} × ${t} + ${u} = ${F.n(h * t + u)}`]] },
      { t: ['7.03.04', '7.12.01'], full: true, q: `Simplify ${p1}p + ${q1}q + ${p2}p ${M} ${F.term(q2, 'q')}`, marks: 2, space: 18, a: `${p1 + p2}p + ${q1 - q2}q`, w: [['B1', `${p1}p + ${p2}p = ${p1 + p2}p`], ['B1', `${q1}q ${M} ${F.term(q2, 'q')} = ${q1 - q2}q`]], note: `If the pupil goes on to join the terms, for example ${p1 + p2 + q1 - q2}pq, take off 1 mark.` },
    ] };
  });

  RS.paperQ('G08', 'true-or-false', (r) => {
    const a = r.int(3, 6), b = r.int(2, 5), c = r.int(4, 8), e = r.not(2, 7, [a]), k = r.int(3, 5), y = r.int(2, 4), z = r.int(3, 6);
    const yes = r.pick([[['n + n + n = 3n', 'n + n + n is 3 lots of n'], [`${c}d ${M} d = ${c - 1}d`, `${c} ${M} 1 = ${c - 1}`]], [['c × c = c²', 'c × c is c squared'], [`${k} × ${b}k = ${k * b}k`, `${k} × ${b} = ${k * b}`]], [[`${k} × ${b}k = ${k * b}k`, `${k} × ${b} = ${k * b}`], ['n + n + n = 3n', 'n + n + n is 3 lots of n']], [['c × c = c²', 'c × c is c squared'], [`${c}d ${M} d = ${c - 1}d`, `${c} ${M} 1 = ${c - 1}`]]]).slice(0, r.int(1, 2)).map((s) => [...s, true]);
    const no = r.shuffle([['a × a = 2a', 'a × a = a²'], [`${c}b ${M} b = ${c}`, `${c}b ${M} b = ${c - 1}b`], [`${a}(x + ${e}) = ${a}x + ${e}`, `${a}(x + ${e}) = ${a}x + ${a * e}`], [`${a}x + ${e} = ${a + e}x`, `${a}x and ${e} are not like terms`], [`${y}y + ${z}y = ${y + z}y²`, `${y}y + ${z}y = ${y + z}y`]].filter((s) => !(s[0].startsWith('a ×') && yes[0][0].startsWith('c ×')) && !(s[0].includes('b ' + M) && yes.some((z) => z[0].includes('d ' + M))))).slice(0, 4 - yes.length).map((s) => [...s, false]);
    const all = r.shuffle([...yes, ...no]), N = 4, g1 = (full) => table([['A', 'B', 'C', 'D'], all.map((z) => z[0]), all.map((z) => (full ? String(z[2]) : ''))], [38, 38, 38, 38], 7.5, { head: true, side: false, red: (i) => i === 2 });
    const g = r.int(2, 5), h = r.int(2, 6), j = r.int(2, 7);
    const [what, unit] = r.pick([['a hall', 'hours'], ['a minibus', 'hours'], ['a van', 'days'], ['a bouncy castle', 'hours']]), rate = r.int(9, 28), fix = 5 * r.int(3, 12), t = unit === 'days' ? r.int(4, 9) : r.int(2, 6) + 0.5, C = rate * t + fix;
    return { parts: [
      { t: ['7.12.01', '7.16.01'], q: 'Are the two sides always equal? Write **true** or **false** in the box under each one.', diagram: g1(false), ad: g1(true), marks: 2, space: 0, line: false, a: all.map((s, i) => 'ABCD'[i] + ' ' + s[2]).join(', '), w: [['B2', `All ${N} correct. Give B1 for ${N - 1} correct`], ...all.map((s, i) => ['', `${'ABCD'[i]}: ${s[1]}`])] },
      { t: ['7.12.03', '7.16.04'], q: `Expand and simplify ${g}(y + ${h}) + ${j}y`, marks: 2, a: `${g + j}y + ${g * h}`, w: [['M1', `${g}y + ${g * h} + ${j}y`], ['A1', `${g + j}y + ${g * h}`]] },
      { t: ['7.12.05', '6.04.05'], q: `The formula C = ${rate}n + ${fix} gives the cost, £C, of hiring ${what} for n ${unit}. Work out C when n = ${F.n(t)}.`, marks: 2, a: `C = ${F.n(C)}`, w: [['M1', `C = ${rate} × ${F.n(t)} + ${fix}`], ['A1', `C = ${F.n(C)}`]], note: C % 1 ? `Accept ${P(C * 100)}.` : undefined },
    ] };
  });

  RS.paperQ('G08', 'match-and-perimeter', (r) => {
    let a, b; do { a = r.int(2, 6); b = r.int(2, 7); } while (a === b || a + b === a * b);
    const right = [[`${a + b}y`, 1], [`${a * b}y`, 2], [`${a}y + ${a * b}`, 3], [`${a}y + ${b}`, 0], [`${a + b}y²`, 0]], left = r.shuffle([[`${a}y + ${b}y`, 1, 'add the like terms'], [`${a}y × ${b}`, 2, `${a} × ${b} = ${a * b}`], [`${a}(y + ${b})`, 3, `multiply both y and ${b} by ${a}`]]);
    const mix = r.shuffle(right), let_ = (id) => 'ABCDE'[mix.findIndex((z) => z[1] === id)];
    let p, q, c, n; do { p = r.int(2, 5); q = r.int(2, 5); c = r.int(3, 9); n = r.int(3, 9) + 0.5; } while (p <= q || (p - q) * n > n + c - 2 || n + c > q * n - 1); // n + c is the shortest side
    const S = p + q + 1, tri = { w: 72, h: 32, draw(d) {
      d.poly([[12, 26], [60, 26], [42, 4]], { fill: [238, 242, 246], w: 0.45 });
      d.text(`${q}n`, 24.5, 12.5, { size: 10, align: 'right' }); d.text(`n + ${c}`, 54, 13, { size: 10, align: 'left' }); d.text(`${p}n`, 36, 29.5, { size: 10 });
    } };
    const list = { w: 121, h: 5 * 7 + 1, draw(d) { table(left.map((s, i) => [String(i + 1), s[0]]), [10, 38], 7).draw(d); const o = table(mix.map((s, i) => ['ABCDE'[i], s[0]]), [10, 38], 7), off = (k) => k + 70; o.draw({ poly: (z, y) => d.poly(z.map(([u, v]) => [off(u), v]), y), text: (s, x, y, z) => d.text(s, off(x), y, z) }); } };
    return { parts: [
      { t: ['7.12.01', '7.16.01'], q: 'Each expression 1, 2 and 3 is equal to one of the expressions A to E. Write the correct letter for each one.', diagram: list, marks: 3, space: 0, lines: ['1', '2', '3'], a: left.map((s, i) => `${i + 1} is ${let_(s[1])}`).join(', '), w: left.map((s) => ['B1', `${s[0]} = ${right.find((z) => z[1] === s[1])[0]} (${s[2]})`]) },
      { pre: 'The diagram shows a triangle. The lengths are in centimetres.', t: ['7.03.04', '7.12.01'], q: 'Write an expression for the perimeter of the triangle. Simplify your answer.', diagram: tri, marks: 1, space: 0, unit: 'cm', a: `${S}n + ${c}`, w: [['B1', `${p}n + ${q}n + n + ${c} = ${S}n + ${c}`]] },
      { t: ['7.12.05', '6.04.05'], needs: [1], q: `Work out the perimeter when n = ${n}.`, marks: 2, unit: 'cm', a: `${F.n(S * n + c)} cm`, w: [['M1', `${S} × ${n} + ${c}`], ['A1', `= ${F.n(S * n + c)}`]], note: `Follow through from part (b). Finding the three sides (${F.n(p * n)}, ${F.n(q * n)} and ${F.n(n + c)}) and adding them is also a correct method.` },
    ] };
  });

  /* ---------------- G09 solving equations (6) ---------------- */
  RS.paperQ('G09', 'four-equations', function four(r) {
    const a = r.int(14, 38), x1 = r.int(12, 45), k2 = r.pick([4, 6, 8]), x2 = r.int(3, 12) + 0.5, d2 = r.int(6, 9), y2 = r.int(12, 24), div = r.chance(0.5);
    const k3 = r.int(4, 9), x3 = r.int(4, 14), c3 = r.int(5, 25), k4 = r.int(3, 6), x4 = r.int(3, 12), c4 = r.int(2, 9);
    if (k3 * x3 - c3 < 5 || new Set([x1, x3, x4]).size < 3 || c4 === x4) return four(r);
    return { q: 'Solve these equations.', cols: 2, parts: [
      { t: ['7.03.07', '7.12.06'], q: `x + ${a} = ${x1 + a}`, marks: 1, space: 0, a: `x = ${x1}`, w: [['B1', `x = ${x1 + a} ${M} ${a}`]] },
      div ? { t: ['7.03.07', '7.12.06'], q: `{y|${d2}} = ${y2}`, marks: 1, space: 0, a: `y = ${y2 * d2}`, w: [['B1', `y = ${y2} × ${d2}`]] } : { t: ['7.03.07', '7.12.06'], q: `${k2}y = ${k2 * x2}`, marks: 1, space: 0, a: `y = ${x2}`, w: [['B1', `y = ${k2 * x2} ÷ ${k2}`]] },
      { t: ['7.03.07', '7.12.06'], q: `${k3}p ${M} ${c3} = ${k3 * x3 - c3}`, marks: 2, a: `p = ${x3}`, w: [['M1', `${k3}p = ${k3 * x3 - c3} + ${c3} = ${k3 * x3}`], ['A1', `p = ${k3 * x3} ÷ ${k3} = ${x3}`]] },
      { t: ['7.03.08', '7.16.05'], q: `${k4}(n + ${c4}) = ${k4 * (x4 + c4)}`, marks: 2, a: `n = ${x4}`, w: [['M1', `n + ${c4} = ${k4 * (x4 + c4)} ÷ ${k4} = ${x4 + c4}`], ['A1', `n = ${x4 + c4} ${M} ${c4} = ${x4}`]], note: `Expanding the bracket first (${k4}n + ${k4 * c4} = ${k4 * (x4 + c4)}) is also a correct method.` },
    ] };
  });

  RS.paperQ('G09', 'find-the-mistake', (r) => {
    const [n1, n2] = two(r), first = r.chance(0.5); let a, b, x; do { a = r.int(3, 8); b = r.int(4, 16); x = r.int(5, 14); } while (first ? (2 * b) % a : a * x - a === x);
    const T = a * x + b, bad = first ? [`${a}x = ${T + b}`, `x = ${(T + b) / a}`] : [`${a}x = ${a * x}`, `x = ${a * x - a}`];
    const up = r.chance(0.5); let k, c, y, S; do { k = r.not(3, 9, [a]); c = r.not(5, 19, [b]); y = r.not(6, 16, [x]); S = k * y + (up ? c : -c); } while (S < 10);
    const box = { w: 60, h: 24, draw(d) { d.poly([[0.5, 0.5], [59.5, 0.5], [59.5, 23.5], [0.5, 23.5]], { fill: [250, 248, 242], w: 0.3 }); [`${a}x + ${b} = ${T}`, ...bad].forEach((t, i) => { d.text('Line ' + (i + 1), 4, 5 + i * 7, { size: 8.5, align: 'left' }); d.text(t, 24, 5 + i * 7, { size: 11, align: 'left' }); }); } };
    return { q: `${n1} tries to solve the equation ${a}x + ${b} = ${T}. There is a mistake in the working.`, diagram: box, parts: [
      { t: ['7.03.07', '7.12.06'], q: `What mistake did ${n1} make?`, marks: 1, space: 14, line: false, a: first ? `In line 2, ${n1} added ${b}. ${n1} should subtract ${b} from both sides` : `In line 3, ${n1} subtracted ${a}. ${n1} should divide both sides by ${a}`, note: first ? `Accept “line 2 should be ${a}x = ${a * x}”.` : `Accept “line 3 should be ${a * x} ÷ ${a}”.` },
      { t: ['7.03.07', '7.12.06'], own: true, q: `Solve ${a}x + ${b} = ${T}`, marks: 2, a: `x = ${x}`, w: [['M1', `${a}x = ${T} ${M} ${b} = ${a * x}`], ['A1', `x = ${a * x} ÷ ${a} = ${x}`]] },
      { own: true, t: ['7.03.09', '7.12.07'], q: `${n2} thinks of a number, n. ${n2} multiplies it by ${k} and then ${up ? 'adds' : 'subtracts'} ${c}. The answer is ${S}. Write an equation and solve it to find n.`, marks: 3, a: `n = ${y}`, w: [['B1', `${k}n ${up ? '+' : M} ${c} = ${S}`], ['M1', `${k}n = ${S} ${up ? M : '+'} ${c} = ${k * y}`], ['A1', `n = ${k * y} ÷ ${k} = ${y}`]], note: 'The correct number with no equation earns 2 marks.' },
    ] };
  });

  RS.paperQ('G09', 'balance-scales', (r) => {
    const a = r.int(2, 4), b = r.int(2, a === 4 ? 3 : 5), x = r.int(3, 12), T = a * x + b;
    let c, e, f, g, y; do { e = r.int(2, 5); c = e + r.int(2, 4); y = r.not(3, 9, [x]); f = r.int(2, 12); g = (c - e) * y + f; } while (f === b || c === a);
    const dia = { w: 128, h: 36, draw(d) {
      d.line(30, 23, 98, 23, { w: 0.8 }); d.poly([[64, 23], [58, 34], [70, 34]], { fill: SHADE, w: 0.4 });
      for (const m of [30, 98]) { d.line(m, 23, m, 17.5, { w: 0.6 }); d.line(m - 29, 17, m + 29, 17, { w: 1 }); }
      const L = a * 9 + b * 5.4, x0 = 30 - L / 2;
      for (let i = 0; i < a; i++) { const u = x0 + i * 9; d.poly([[u + 1, 16.4], [u + 8, 16.4], [u + 8.2, 9], [u + 5.5, 6.6], [u + 6.4, 4.6], [u + 2.6, 4.6], [u + 3.5, 6.6], [u + 0.8, 9]], { fill: [242, 232, 212], w: 0.4 }); d.text('x', u + 4.5, 11.8, { size: 11 }); }
      for (let i = 0; i < b; i++) { const u = x0 + a * 9 + i * 5.4; d.poly([[u + 0.6, 11.6], [u + 5, 11.6], [u + 5, 16.4], [u + 0.6, 16.4]], { fill: SHADE, w: 0.35 }); d.text('1', u + 2.8, 14.1, { size: 8.5 }); }
      d.poly([[86, 6.4], [110, 6.4], [110, 16.4], [86, 16.4]], { fill: SHADE, w: 0.4 }); d.text(String(T), 98, 11.5, { size: 11 });
    } };
    return { q: 'The scales balance. Each bag has a mass of x kg. The masses of the blocks are also in kilograms.', diagram: dia, parts: [
      { t: ['7.03.09', '7.12.07'], q: 'Use the picture to write an equation with x in it.', marks: 1, space: 0, a: `${a}x + ${b} = ${T}`, note: 'Accept any equal form that is not solved yet.', w: [['B1', `${a} bags and ${b} blocks of 1 kg balance ${T} kg`]] },
      { t: ['7.03.07', '7.12.06'], needs: [0], q: 'Solve your equation to find the mass of one bag.', marks: 2, unit: 'kg', a: `x = ${x}, so one bag is ${x} kg`, w: [['M1', `${a}x = ${T} ${M} ${b} = ${a * x}`], ['A1', `x = ${a * x} ÷ ${a} = ${x}`]], note: 'Follow through from part (a) for the M1.' },
      { own: true, t: ['7.03.08', '7.16.05'], q: `Solve ${c}y + ${f} = ${e}y + ${g}`, marks: 3, a: `y = ${y}`, w: [['M1', `Take ${e}y from both sides: ${c - e}y + ${f} = ${g}`], ['M1', `${c - e}y = ${g} ${M} ${f} = ${g - f}`], ['A1', `y = ${g - f} ÷ ${c - e} = ${y}`]] },
    ] };
  });

  /* ---------------- G10 timetables, price lists and tables (6) ---------------- */
  RS.paperQ('G10', 'bus-timetable', (r) => {
    const n = r.name(), stops = ['Station', ...r.shuffle(['Library', 'Hospital', 'Museum', 'Market', 'Park']).slice(0, 2), 'School'];
    const legs = [r.int(7, 14), r.int(8, 16), r.int(9, 18)], off = [0, legs[0], legs[0] + legs[1], sum(legs)], J = off[3], s0 = r.int(7, 13) * 60 + r.int(2, 28);
    const st = [s0]; for (let i = 0; i < 3; i++) st.push(st[i] + r.int(22, 41)); const next = st[3] + r.int(22, 41);
    const i1 = r.int(0, 3), k1 = r.int(1, 2), i2 = r.int(1, 2), by = st[i2] + J + r.int(3, 15), i3 = r.not(1, 3, [i2]), wait = r.int(6, 17), k3 = 3 - k1, late = r.pick([4, 5, 6, 7, 8, 9, 11, 12]);
    const rows = stops.map((s, k) => [s, ...st.map((t) => clock(t + off[k]))]);
    return { q: 'Here is part of a bus timetable.', diagram: table(rows, [34, 22, 22, 22, 22], 7), parts: [
      { t: ['5.03.03', '6.01.03'], q: `A bus leaves the ${stops[0]} at ${clock(st[i1])}. What time does it get to the ${stops[k1]}?`, marks: 1, space: 0, a: clock(st[i1] + off[k1]) },
      { t: ['5.03.03', '5.03.02'], q: `How many minutes does a bus take to go from the ${stops[0]} to the ${stops[3]}?`, marks: 1, space: 0, unit: 'minutes', a: `${J} minutes`, w: [['B1', `${clock(st[0])} to ${clock(st[0] + J)}`]] },
      { t: ['5.03.03', '6.01.03'], q: `${n} must be at the ${stops[3]} by ${clock(by)}. What is the latest bus ${n} can catch from the ${stops[0]}?`, marks: 1, space: 0, a: `The ${clock(st[i2])} bus`, w: [['B1', `It gets to the ${stops[3]} at ${clock(st[i2] + J)}. The next one gets there at ${clock(st[i2 + 1] + J)}, which is too late`]] },
      { t: ['5.03.03', '5.03.02'], q: `${n} gets to the bus stop at the ${stops[k3]} at ${clock(st[i3] + off[k3] - wait)}. How long is the wait for the next bus?`, marks: 1, space: 0, unit: 'minutes', a: `${wait} minutes`, w: [['B1', `${clock(st[i3] + off[k3] - wait)} to ${clock(st[i3] + off[k3])}`]] },
      { t: ['5.03.02'], needs: [1], q: `Another bus leaves the ${stops[0]} at ${clock(next)}. Traffic makes its journey ${late} minutes longer than usual. What time does it get to the ${stops[3]}?`, marks: 2, a: clock(next + J + late), w: [['M1', `Journey time = ${J} + ${late} = ${J + late} minutes`], ['A1', `${clock(next)} + ${J + late} minutes = ${clock(next + J + late)}`]], note: 'Follow through from the journey time in part (b).' },
    ] };
  });

  RS.paperQ('G10', 'cafe-prices', (r) => {
    const n = r.name(), five = (lo, hi) => 5 * r.int(lo / 5, hi / 5);
    let pr; do pr = [five(285, 395), five(210, 280), five(135, 205), five(95, 130), five(80, 125)]; while (new Set(pr).size < 5 || pr.filter((p) => p % 100 === 0).length > 1);
    const name = ['Sandwich', 'Soup', 'Cake', 'Juice', 'Apple pot'], pl = ['sandwiches', 'soups', 'cakes', 'juices', 'apple pots'];
    let i1; do i1 = r.int(2, 4); while (pr[i1] % 100 === 0);
    const k1 = r.int(3, 6), i2 = r.pick([2, 3, 4].filter((i) => i !== i1)), pay = 2000;
    let a, b, cost; do { a = r.int(2, 3); b = r.int(2, 4); cost = a * pr[0] + b * pr[i2]; } while (cost > pay - 100);
    const main = r.int(0, 1), set = [main, 2, 3], full = sum(set.map((i) => pr[i])), save = five(45, 120), deal = full - save;
    const dia = table([['Item', 'Price'], ...name.map((t, i) => [t, P(pr[i])])], [30, 22], 7, { head: true });
    return { q: 'Here is the price list at a café.', diagram: dia, side: true, parts: [
      { t: ['5.06.06', '5.10.07'], q: `Work out the cost of ${k1} ${pl[i1]}.`, marks: 1, space: 0, a: P(k1 * pr[i1]), w: [['B1', `${k1} × ${P(pr[i1])}`]] },
      { t: ['5.06.06'], q: `${n} buys ${a} sandwiches and ${b} ${pl[i2]}. ${n} pays with a £20 note. How much change should ${n} get?`, marks: 3, space: 30, a: P(pay - cost), w: [['M1', `${a} × ${P(pr[0])} + ${b} × ${P(pr[i2])}`], ['M1', `£20 ${M} ${P(cost)}`], ['A1', `= ${P(pay - cost)}`]] },
      { t: ['5.06.06'], q: `A meal deal costs ${P(deal)}. You get one ${name[main].toLowerCase()}, one cake and one juice. How much do you save by buying the meal deal?`, marks: 2, a: P(save), w: [['M1', `${set.map((i) => P(pr[i])).join(' + ')} = ${P(full)}`], ['A1', `${P(full)} ${M} ${P(deal)} = ${P(save)}`]], note: save < 100 ? `Accept ${save}p.` : undefined },
    ] };
  });

  RS.paperQ('G10', 'activity-day', (r) => {
    const acts = r.shuffle(['Climbing', 'Sailing', 'Cycling', 'Archery', 'Swimming']).slice(0, 3), [y1, y2] = r.pick([['Year 5', 'Year 6'], ['Year 6', 'Year 7'], ['Year 7', 'Year 8']]);
    let A, B, g; do { A = [0, 0, 0].map(() => r.int(8, 29)); B = [0, 0, 0].map(() => r.int(8, 29)); g = F.gcd(sum(A), sum(A) + sum(B)); } while (new Set([...A, ...B]).size < 6 || ![4, 5, 6, 8, 9, 10, 12, 15, 16, 18, 20].includes(g) || sum(A) === sum(B));
    const tot = A.map((v, i) => v + B[i]), G = sum(tot), hide = new Set(['1,3', '2,1', '2,4', '3,2', '3,3']);
    const all = [['', ...acts, 'Total'], [y1, ...A, sum(A)], [y2, ...B, sum(B)], ['Total', ...tot, G]], key = (i, j) => hide.has(i + ',' + j);
    const g1 = (full) => table(all.map((row, i) => row.map((v, j) => (!full && key(i, j) ? '' : v))), [24, 25, 25, 25, 25], 7.5, { head: true, red: key });
    const pc = 5 * r.not(75, 165, [80, 100, 120, 140, 160]), cost = pc * tot[1], fr = F.frac(sum(A), G);
    return { q: `Pupils in ${y1} and ${y2} each choose one activity. The table shows some of the numbers of pupils.`, diagram: g1(false), parts: [
      { t: ['6.06.03'], q: 'Complete the table.', marks: 3, space: 0, line: false, a: 'See the table', w: [['B3', 'All 5 numbers correct. Give B2 for 3 or 4 correct, or B1 for 1 or 2 correct'], ['', `${y1} ${acts[2].toLowerCase()}: ${sum(A)} ${M} ${A[0]} ${M} ${A[1]} = ${A[2]}`], ['', `${y2} ${acts[0].toLowerCase()}: ${tot[0]} ${M} ${A[0]} = ${B[0]}`], ['', `Totals: ${acts[1].toLowerCase()} ${tot[1]}, ${acts[2].toLowerCase()} ${tot[2]}, ${y2} ${sum(B)}`]], ad: g1(true) },
      { t: ['6.06.03', '5.04.03'], q: `What fraction of all the pupils are in ${y1}? Give your answer in its simplest form.`, marks: 1, space: 0, a: fr, w: [['B1', `{${sum(A)}|${G}} = ${fr}`]] },
      { t: ['5.06.06', '6.01.03'], needs: [0], q: `${acts[1]} costs ${P(pc)} for each pupil. Work out the total cost for all the pupils who chose ${acts[1].toLowerCase()}.`, marks: 2, a: P(cost), w: [['M1', `${tot[1]} × ${P(pc)}`], ['A1', `= ${P(cost)}`]], note: 'Follow through from the table in part (a).' },
    ] };
  });

  /* ---------------- G11 straight-line graphs (6) ---------------- */
  const co = (x, y) => `(${F.n(x)}, ${F.n(y)})`;
  RS.paperQ('G11', 'plot-and-cross', (r) => {
    const [m, c] = r.pick([[1, 2], [1, 3], [1, -1], [1, -2], [2, 1], [2, -1], [2, -2], [2, -3], [2, 2], [3, -2], [3, -1], [-1, 4], [-1, 5], [-1, 6], [-1, 3]]), f = (x) => m * x + c;
    const xs = [-1, 0, 1, 2, 3], [show, xc] = r.pick([[0, 3], [1, 4], [0, 2], [1, 3]].flatMap((w) => [1, 2, 3].filter((x) => !w.includes(x + 1) && ![0, x].includes(f(x))).map((x) => [w, x]))), top = 9, bot = -5;
    const eq = m === -1 ? `y = ${c} ${M} x` : `y = ${F.expr([[m, 'x'], [c, '']])}`, k = f(xc); // the crossing point is not one of the numbers already in the table
    const tb = (full) => table([['x', ...xs.map((x) => F.n(x))], ['y', ...xs.map((x, i) => (full || show.includes(i) ? F.n(f(x)) : ''))]], [16, 18, 18, 18, 18, 18], 8, { red: (i, j) => i === 1 && j > 0 && !show.includes(j - 1) });
    const ends = [[-2, f(-2)], [5, f(5)]].map(([x, y]) => (y > top ? [(top - c) / m, top] : y < bot ? [(bot - c) / m, bot] : [x, y]));
    const g = (n) => axes({ x: [-2, 5], y: [bot, top], s: 8, sy: 4.8, plot: (d, X, Y) => {
      if (n) { d.line(X(ends[0][0]), Y(ends[0][1]), X(ends[1][0]), Y(ends[1][1]), { color: RED, w: 0.5 }); xs.forEach((x) => d.circle(X(x), Y(f(x)), 0.7, { fill: RED, color: RED, w: 0.1 })); }
      if (n > 1) { d.line(X(-2), Y(k), X(5), Y(k), { color: RED, w: 0.5 }); d.circle(X(xc), Y(k), 1.4, { color: RED, w: 0.4 }); }
    } });
    const miss = xs.filter((_, i) => !show.includes(i));
    return { parts: [
      { t: ['7.10.05'], q: `Complete the table of values for ${eq}.`, diagram: tb(false), marks: 2, space: 0, line: false, a: 'y = ' + miss.map((x) => F.n(f(x))).join(', '), w: [['B2', 'All three correct. Give B1 for two correct'], ...miss.map((x) => ['', `x = ${F.n(x)}: y = ${m === -1 ? `${c} ${M} ${F.b(x)}` : `${m === 1 ? '' : m + ' × '}${F.b(x)} ${F.signed(c)}`} = ${F.n(f(x))}`])], ad: tb(true) },
      { t: ['7.10.05', '6.12.02'], needs: [0], q: `Draw the graph of ${eq} on the grid.`, diagram: g(0), marks: 2, space: 0, line: false, a: `A straight line through ${co(0, c)} and ${co(3, f(3))}`, w: [['B1', 'At least four points from the table in the right places'], ['B1', 'One straight ruled line through the points']], note: 'Follow through from the table for the first mark.', ad: g(1) },
      { t: ['7.10.03'], needs: [0, 1], q: `Draw the line y = ${F.n(k)} on the same grid. Write down the coordinates of the point where the two lines cross.`, marks: 2, space: 0, lines: ['Point'], a: co(xc, k), w: [['B1', `A horizontal line through ${F.n(k)} on the y-axis`], ['B1', `The lines cross at ${co(xc, k)}`]], note: 'Follow through from the graph in part (b).', ad: g(2) },
    ] };
  });

  RS.paperQ('G11', 'lines-on-a-grid', (r) => {
    let p, q, c, v, over; do {
      p = r.nz(-4, 4); q = r.nz(-4, 4); c = r.nz(-3, 3); v = r.nz(-4, 4); over = r.chance(0.5);
    } while (Math.abs(p) < 2 || Math.abs(q) < 2 || p === q || v === (over ? q : p) || Math.abs(v) < 2 || q === p + c || (c > 0 ? Math.abs(p - (5 - c)) < 2 : Math.abs(q - (5 + c)) < 2));
    const eR = `y = x ${F.signed(c)}`, opts = r.shuffle([eR, `x + y = ${F.n(c)}`, `y = ${F.term(c, 'x')}`]), new_ = over ? `y = ${F.n(v)}` : `x = ${F.n(v)}`;
    const big = r.int(12, 40), on = r.chance(0.4), by = big + c + (on ? 0 : r.pick([-1, 1, 2]) * (c === 1 ? 2 : 1)), tr = [-5, 5].map((x) => { const y = x + c; return y > 5 ? [5 - c, 5] : y < -5 ? [-5 - c, -5] : [x, y]; });
    const g = (full) => axes({ x: [-5, 5], y: [-5, 5], s: 5.6, plot: (d, X, Y) => {
      const ln = (a, b, o) => d.line(X(a[0]), Y(a[1]), X(b[0]), Y(b[1]), Object.assign({ w: 0.6 }, o));
      ln([p, -5], [p, 5]); ln([-5, q], [5, q]); ln(...tr);
      const tag = (t, x, y, al) => { const w = 1.3 * t.length + 0.5, x0 = al ? x - w : x - w / 2; d.poly([[x0 - 0.1, y - 1.25], [x0 + w + 0.1, y - 1.25], [x0 + w + 0.1, y + 1.15], [x0 - 0.1, y + 1.15]], { fill: [255, 255, 255], color: [255, 255, 255], w: 0.05 }); d.text(t, x, y, { size: 6.5, align: al, color: [60, 68, 80] }); };
      for (const v of new Set([p, -c])) tag(F.n(v), X(v), Y(0) + 2.4); for (const v of new Set([q, c])) tag(F.n(v), X(0) - 1.2, Y(v) + 0.2, 'right');
      d.text('P', X(p), Y(5) - 2.6, { size: 10, bold: true }); d.text('Q', X(5) + 3.4, Y(q), { size: 10, bold: true });
      if (c > 0) d.text('R', X(5 - c) + 0.6, Y(5) - 2.6, { size: 10, bold: true }); else d.text('R', X(5) + 3.4, Y(5 + c) - 0.6, { size: 10, bold: true });
      if (full) { over ? ln([-5, v], [5, v], { color: RED }) : ln([v, -5], [v, 5], { color: RED }); }
    } });
    return { q: 'The grid shows three straight lines, P, Q and R.', diagram: g(false), side: true, parts: [
      { t: ['7.10.03', '6.12.01'], q: 'Write down the equations of line P and line Q.', marks: 2, space: 0, lines: ['P', 'Q'], a: `P is x = ${F.n(p)}, Q is y = ${F.n(q)}`, w: [['B1', `Every point on P has x-coordinate ${F.n(p)}, so x = ${F.n(p)}`], ['B1', `Every point on Q has y-coordinate ${F.n(q)}, so y = ${F.n(q)}`]], note: 'If the two equations are the wrong way round, give 1 mark.' },
      { t: ['7.10.03', '5.05.04'], q: 'Write down the coordinates of the point where lines P and Q cross.', marks: 1, space: 0, a: co(p, q) },
      { t: ['7.10.03', '6.12.01'], q: `On the grid, draw the line ${new_}`, marks: 1, space: 0, line: false, a: `A ${over ? 'horizontal' : 'vertical'} line through ${F.n(v)} on the ${over ? 'y' : 'x'}-axis`, ad: g(true) },
      { t: ['7.10.05'], q: 'Which of these is the equation of line R? Write its letter.', diagram: table([['A', 'B', 'C'], opts], [27, 27, 27], 7, { head: true, side: false }), marks: 1, space: 0, a: `${'ABC'[opts.indexOf(eR)]}, ${eR}`, w: [['B1', `For every point on R, the y-coordinate is ${Math.abs(c)} ${c > 0 ? 'more' : 'less'} than the x-coordinate`]] },
      { t: ['7.10.05'], needs: [3], q: `Is the point ${co(big, by)} on line R? Give a reason.`, marks: 1, space: 14, line: false, a: `${on ? 'Yes' : 'No'}. When x = ${big}, y = ${big} ${F.signed(c)} = ${big + c}${on ? '' : `, not ${by}`}`, note: `“${on ? 'Yes' : 'No'}” without a correct reason earns no mark. Follow through from the equation in part (d).` },
    ] };
  });

  RS.paperQ('G11', 'hire-cost-graph', (r) => {
    const n = r.name(), [what, thing] = r.pick([['a boat', 'boat'], ['a bike', 'bike'], ['a paddleboard', 'paddleboard'], ['a tennis court', 'court']]), a = r.pick([2, 4, 5]), gl = a === 5 ? 5 : 2, b = gl * r.int(1, a === 2 ? 7 : 4), f = (x) => a * x + b;
    const xs = [0, 2, 4, 6], top = f(6) + gl, [x1, x2] = r.shuffle([1, 3, 5]);
    const tb = (full) => table([['Time, x hours', ...xs], ['Cost, £y', ...xs.map((x, i) => (full || i === 1 ? f(x) : ''))]], [36, 20, 20, 20, 20], 8, { red: (i, j) => i === 1 && j > 0 && j !== 2 });
    const g = (full) => axes({ x: [0, 6], y: [0, top], s: 13, sy: 58 / top, step: 1, ystep: gl, xl: 'Time, x (hours)', yl: 'Cost, y (£)', plot: (d, X, Y) => { if (!full) return; d.line(X(0), Y(b), X(6), Y(f(6)), { color: RED, w: 0.5 }); xs.forEach((x) => d.circle(X(x), Y(f(x)), 0.7, { fill: RED, color: RED, w: 0.1 })); } });
    return { q: `The formula y = ${a}x + ${b} gives the cost, £y, of hiring ${what} for x hours.`, parts: [
      { t: ['7.10.05'], q: 'Complete the table.', diagram: tb(false), marks: 2, space: 0, line: false, a: `Costs £${f(0)}, £${f(4)} and £${f(6)}`, w: [['B2', 'All three correct. Give B1 for two correct'], ...[0, 4, 6].map((x) => ['', `${a} × ${x} + ${b} = ${f(x)}`])], ad: tb(true) },
      { t: ['7.10.05', '6.12.02'], needs: [0], q: `Draw the graph of y = ${a}x + ${b} on the grid.`, diagram: g(false), marks: 2, space: 0, line: false, a: `A straight line from (0, ${b}) to (6, ${f(6)})`, w: [['B1', 'All four points from the table in the right places'], ['B1', 'One straight ruled line through the points']], note: 'Follow through from the table for the first mark.', ad: g(true) },
      { t: ['5.12.02', '6.01.04'], needs: [1], q: `Use your graph to find the cost of hiring the ${thing} for ${x1} hour${x1 === 1 ? '' : 's'}.`, marks: 1, space: 0, a: `£${f(x1)}`, note: `Accept answers from £${f(x1) - 1} to £${f(x1) + 1}, or a correct reading from the pupil’s own line. Using the formula is also correct.` },
      { t: ['5.12.02', '6.01.04'], needs: [1], q: `${n} pays £${f(x2)}. How many hours is this for?`, marks: 1, space: 0, unit: 'hours', a: `${x2} hour${x2 === 1 ? '' : 's'}`, w: [['B1', `Go across from £${f(x2)} to the line, then down to ${x2}`]], note: 'Follow through from the pupil’s own line.' },
    ] };
  });

  /* ---------------- G12 sequences (5) ---------------- */
  RS.paperQ('G12', 'next-gap-rule', (r) => {
    const a = r.int(3, 14), d = r.int(4, 9), s = r.int(50, 70), e = r.not(6, 12, [d]), gap = r.int(1, 2), k = r.pick([2, 3, 4, 5]), down = r.chance(0.5), u = r.int(2, 5), g4 = [0, 1, 2, 3].map((i) => u * k ** (down ? 3 - i : i));
    const p = r.not(3, 9, [d]), q = r.int(1, 9), N = 10 * r.int(3, 10), down1 = [0, 1, 2, 3, 4].map((i) => (i === gap ? '____' : F.n(s - i * e)));
    return { parts: [
      { t: ['7.18.02', '5.08.04'], q: `Write the next two numbers in this sequence.\n${[0, 1, 2, 3].map((i) => a + i * d).join(',   ')}`, marks: 1, space: 0, lines: ['Next', 'then'], a: `${a + 4 * d} and ${a + 5 * d}`, w: [['B1', `Add ${d} each time`]] },
      { t: ['7.18.02', '5.08.04'], q: `The numbers in this sequence go down by the same amount each time. Fill in the missing number.\n${down1.join(',   ')}`, marks: 1, space: 0, line: false, a: F.n(s - gap * e), w: [['B1', `Subtract ${e} each time`]] },
      { t: ['7.18.02', '5.08.03'], q: `Write down the rule to get from one number to the next in this sequence.\n${g4.join(',   ')}`, marks: 1, space: 0, a: `${down ? 'Divide' : 'Multiply'} by ${k}`, note: `Accept “${down ? '÷' : '×'} ${k}”${k === 2 ? (down ? ' or “halve”' : ' or “double”') : ''}. A rule that only fits the first two numbers earns no mark.` },
      { t: ['7.18.06', '7.18.04'], q: `The nth term of a sequence is ${p}n + ${q}. Work out the 1st term and the ${F.ord(N)} term.`, marks: 2, space: 16, lines: ['1st term', `${F.ord(N)} term`], a: `1st term ${p + q}, ${F.ord(N)} term ${p * N + q}`, w: [['B1', `${p} × 1 + ${q} = ${p + q}`], ['B1', `${p} × ${N} + ${q} = ${p * N + q}`]] },
    ] };
  });

  RS.paperQ('G12', 'match-patterns', (r) => {
    const kind = r.int(0, 3), k = kind + 2, f = (n) => k * n + 1, what = ['triangles', 'squares', 'pentagons', 'hexagons'][kind], most = r.int(11, 16), rest = r.int(1, k - 1), N = f(most) + rest;
    const S = [10, 10, 7, 6][kind], hh = S * Math.sin(Math.PI / 3), wd = (n) => (kind === 0 ? (n + 1) * S / 2 : kind === 2 ? (1.618 + 1.309 * (n - 1)) * S : kind === 3 ? n * 2 * hh : n * S), hgt = [hh, S, 2.127 * S, 2 * S][kind];
    const segs = (n) => { const o = [];
      if (kind === 0) { const pt = (i) => [i * S / 2, i % 2 ? 0 : hh]; for (let i = 0; i <= n; i++) o.push([pt(i), pt(i + 1)]); for (let i = 0; i < n; i++) o.push([pt(i), pt(i + 2)]); }
      else if (kind === 3) { o.push([[0, S / 2], [0, 1.5 * S]]); for (let i = 0; i < n; i++) { const x = 2 * hh * i; o.push([[x, S / 2], [x + hh, 0]], [[x + hh, 0], [x + 2 * hh, S / 2]], [[x + 2 * hh, S / 2], [x + 2 * hh, 1.5 * S]], [[x + 2 * hh, 1.5 * S], [x + hh, 2 * S]], [[x + hh, 2 * S], [x, 1.5 * S]]); } }
      else if (kind === 2) for (let i = 0; i < n; i++) { // regular pentagons, every other one upside down, so that they share a side
        const p = [[0, 0.951], [0.309, 0], [1.309, 0], [1.618, 0.951], [0.809, 1.539]].map(([x, y]) => [(x + 1.309 * i) * S, (1.539 - (i % 2 ? 0.951 - y : y)) * S]);
        for (let e = i ? 1 : 0; e < 5; e++) o.push([p[e], p[(e + 1) % 5]]);
      } else { o.push([[0, 0], [0, S]]); for (let i = 0; i < n; i++) { const x = i * S; o.push([[x, 0], [x + S, 0]], [[x, S], [x + S, S]], [[x + S, 0], [x + S, S]]); } }
      return o; };
    const gapX = 14, W = wd(1) + wd(2) + wd(3) + 2 * gapX + 8, dia = { w: W, h: hgt + 10, draw(d) {
      let x = 4; for (const n of [1, 2, 3]) {
        for (const [[x1, y1], [x2, y2]] of segs(n)) { const at = (t) => [x + x1 + (x2 - x1) * t, 2 + y1 + (y2 - y1) * t]; d.line(...at(0.1), ...at(0.9), { w: 0.7, color: [150, 112, 60] }); d.circle(...at(0.87), 0.65, { fill: RED, color: RED, w: 0.1 }); }
        d.text('Pattern ' + n, x + wd(n) / 2, hgt + 7, { size: 9 }); x += wd(n) + gapX;
      }
    } };
    const tb = (full) => table([['Pattern', 1, 2, 3, 4, 5], ['Matches', ...[1, 2, 3, 4, 5].map((n) => (full || n < 3 ? f(n) : ''))]], [26, 16, 16, 16, 16, 16], 7.5, { red: (i, j) => i === 1 && j > 2 });
    return { q: `These patterns of ${what} are made from matches.`, diagram: dia, parts: [
      { t: ['7.18.07'], q: 'Complete the table.', diagram: tb(false), marks: 2, space: 0, line: false, a: `${f(3)}, ${f(4)}, ${f(5)}`, w: [['B2', 'All three correct. Give B1 for two correct'], ['', `Add ${k} matches each time`]], ad: tb(true) },
      { t: ['7.18.07'], q: 'How many matches are needed for pattern 10?', marks: 1, space: 0, unit: 'matches', a: `${f(10)} matches`, w: [['B1', `${k} × 10 + 1 = ${f(10)}`]], note: `Adding ${k} each time from pattern 5 is also a correct method.` },
      { t: ['7.18.07'], q: `Dev has ${N} matches. What is the number of the biggest pattern Dev can make?`.replace(/Dev/g, r.name()), marks: 2, a: `Pattern ${most}`, w: [['M1', `(${N} ${M} 1) ÷ ${k} = ${(N - 1) % k ? `${most} remainder ${rest}` : most}`], ['A1', `So pattern ${most}, with ${rest} match${rest === 1 ? '' : 'es'} left over`]], note: `Carrying on the sequence as far as ${f(most)} is also a correct method. Pattern ${most + 1} needs ${f(most + 1)} matches.` },
    ] };
  });

  RS.paperQ('G12', 'special-numbers', function sp(r) {
    const o = r.int(0, 2), fib = [1, 1, 2, 3, 5, 8, 13, 21, 34], run = (f) => [1, 2, 3, 4, 5, 6].map((i) => f(i + o));
    const all = { 'Square numbers': [run((n) => n * n), (s) => `The next square number is ${Math.sqrt(s[5])} × ${Math.sqrt(s[5])}`], 'Triangular numbers': [run((n) => n * (n + 1) / 2), (s) => `Add 1 more each time: ${s[4]} + ${s[5] - s[4]}`], 'Cube numbers': [run((n) => n ** 3), () => ''],
      Fibonacci: [[1, 2, 3, 4, 5, 6].map((i) => fib[i + o]), (s) => `Add the last two numbers: ${s[3]} + ${s[4]}`], 'Powers of 2': [run((n) => 2 ** (n + 0)), (s) => `Double each time: ${s[4]} × 2`] };
    const names = r.shuffle(['Square numbers', 'Triangular numbers', 'Cube numbers']).slice(0, 2), next = r.pick(['Powers of 2', ...['Square numbers', 'Triangular numbers'].filter((n) => !names.includes(n))]);
    const fourth = r.pick(Object.keys(all).filter((n) => !names.includes(n) && n !== next)), order = r.shuffle([...names, next, fourth]), L = (n) => 'ABCD'[order.indexOf(n)], sn = all[next][0];
    const d = r.int(4, 9), a = r.int(2, 12), i = r.int(12, 19), yes = r.chance(0.4), T = a + d * i + (yes ? 0 : r.int(1, d - 1)); if (a === d) return sp(r);
    const q = Math.floor((T - a) / d);
    return { q: 'Here are four sequences.', diagram: table(order.map((n) => [L(n), all[n][0].slice(0, 5).join(',   ')]), [12, 62], 7), parts: [
      { t: ['7.18.01', '5.08.01'], q: 'Write the letter of the sequence that shows:', marks: 2, space: 0, lines: names.map((n) => n.toLowerCase()), a: names.map((n) => `${n.toLowerCase()} ${L(n)}`).join(', '), w: names.map((n) => ['B1', { 'Square numbers': 'Square numbers: such as 4 × 4 = 16', 'Triangular numbers': 'Triangular numbers: 1, 1 + 2, 1 + 2 + 3 and so on', 'Cube numbers': 'Cube numbers: such as 3 × 3 × 3 = 27' }[n]]) },
      { t: ['7.18.01', '5.08.01'], q: `Write down the next number in sequence ${L(next)}.`, marks: 1, space: 0, a: String(sn[5]), w: [['B1', all[next][1](sn)]] },
      { own: true, t: ['7.18.05'], q: `This sequence goes up by the same amount each time.\n${[0, 1, 2, 3].map((j) => a + j * d).join(',   ')},   …\nIs ${T} in the sequence? Show how you know.`, marks: 2, space: 24, line: false, a: yes ? `Yes, because ${T} ${M} ${a} = ${T - a}, which is a multiple of ${d}` : `No, because ${T} ${M} ${a} = ${T - a}, which is not a multiple of ${d}`, w: [['M1', `(${T} ${M} ${a}) ÷ ${d} = ${yes ? i : `${q} remainder ${T - a - d * q}`}`], ['A1', yes ? `A whole number, so yes: it is the ${F.ord(i + 1)} term` : `Not a whole number, so no. The sequence goes ${a + d * q}, ${a + d * (q + 1)}`]], note: `Carrying on the sequence past ${T}, or solving ${F.expr([[d, 'n'], [a - d, '']])} = ${T}, is also a correct method. “${yes ? 'Yes' : 'No'}” without working earns no marks.` },
    ] };
  });
})();
