/* Unstuck. Copyright (c) 2026 Mr Dholakia. All rights reserved. See LICENSE. */
/* Practice paper questions: Foundation number, slots F01 to F06. */
(function () {
  const RS = window.RS, F = RS.fmt, { RED } = RS.PK, M = F.MINUS, GAP = '_______';

  /** 5 digits and more get a space: 40 735 */
  const N = (v) => F.n(v, { sep: v >= 10000 });
  const D = (v, dp) => N(+(v / 10 ** dp).toFixed(dp));
  const money = (pence) => (pence % 100 ? F.money(pence / 100) : '£' + pence / 100);
  /** a subtraction in two steps, for the mark scheme: 5422 − 846 is 5422 − 800 = 4622, then 4622 − 46 = 4576 */
  const parts2 = (p, q) => { const h = q - (q % 100); return q % 100 ? [`${p} ${M} ${h} = ${p - h}`, `${p - h} ${M} ${q % 100} = ${p - q}`] : [`${p} ${M} ${q}`, `${p} ${M} ${q} = ${p - q}`]; };
  /** the last step of a short division with answer k */
  const lastDigit = (k, d) => `Last digit: ${(k % 10) * d} ÷ ${d} = ${k % 10}, so ${k}`;
  /** repeats make() until ok(value) is true */
  const until = (make, ok) => { let v, n = 0; do { v = make(); } while (!ok(v) && ++n < 20000); return v; };
  const box = (d, x, y, w, h, o = {}) => d.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], Object.assign({ w: 0.35 }, o));

  /** a table. cols: widths in mm. rows: lists of text; '' leaves a gap; [text] is a red answer. The first row is shaded when head is true, the first column is on the left */
  const table = (cols, rows, head = true, rh = 7.5) => ({ w: cols.reduce((a, b) => a + b, 0), h: rows.length * rh, draw(d) {
    rows.forEach((row, i) => { let x = 0; row.forEach((t, j) => {
      const ans = Array.isArray(t), bold = (head && i === 0) || j === 0;
      box(d, x, i * rh, cols[j], rh, { w: 0.25, fill: bold ? [235, 240, 245] : undefined });
      const s = ans ? t[0] : t; if (s) d.text(s, j ? x + cols[j] / 2 : x + 2.5, (i + 0.5) * rh, { size: 9.5, bold: bold || ans, align: j ? 'center' : 'left', color: ans ? RED : undefined });
      x += cols[j];
    }); });
  } });

  /* ---------- F01 adding and subtracting whole numbers ---------- */
  RS.paperQ('F01', 'column-sums', (r) => {
    const [a, b] = until(() => [r.int(234, 688), r.int(126, 298)], ([p, q]) => (p % 10) + (q % 10) > 9 && p % 10 && q % 10 && p + q < 999);
    const [c, d] = until(() => [r.int(2103, 6842), r.int(265, 978)], ([p, q]) => p % 10 && q % 10 && p % 10 < q % 10 && p % 1000 > 100 && p % 1000 !== q);
    const [e, f, g] = until(() => [r.int(1105, 3890), r.int(214, 896), r.int(27, 88)], ([p, q, s]) => p % 10 && q % 10 && s % 10 && (p % 10) + (q % 10) + (s % 10) > 9);
    return { q: 'Work out', cols: 2, parts: [
      { t: ['5.02.01'], q: `${a} + ${b}`, marks: 1, space: 27, a: N(a + b) },
      { t: ['5.02.01'], q: `${c} ${M} ${d}`, marks: 2, space: 27, a: N(c - d), w: [['M1', `Columns lined up with a correct exchange, or takes away in parts: ${parts2(c, d)[0]}`], ['A1', parts2(c, d)[1]]], note: `For M1, allow one slip. Check: ${c - d} + ${d} = ${c}.` },
      { t: ['5.02.01'], full: true, q: `${e} + ${f} + ${g}`, marks: 2, space: 27, a: N(e + f + g), w: [['M1', `Adds two of the numbers correctly, such as ${e} + ${f} = ${e + f}, or lines up all three in columns`], ['A1', `${e + f} + ${g} = ${e + f + g}`]] },
    ] };
  });

  RS.paperQ('F01', 'gaps-and-wall', (r) => {
    const h = 10 * until(() => r.int(13, 88), (v) => v % 10), big = r.pick([600, 700, 800, 900]), s = until(() => r.int(235, big - 140), (v) => v % 10 && v % 100 > 10);
    const [a, b, c] = until(() => [r.int(34, 78), r.int(45, 89), r.int(36, 97)], (v) => new Set(v).size === 3 && v.every((x) => x % 10) && (v[0] % 10) + (v[1] % 10) > 9 && v[0] + v[1] !== v[1] + v[2] && v[2] !== v[0] + v[1]);
    const l = a + b, m = b + c, top = l + m;
    const wall = (ans) => ({ w: 78, h: 30, draw(d) {
      const put = (x, y, v, known) => { box(d, x, y, 26, 10, { fill: known ? [235, 240, 245] : undefined }); if (known) d.text(String(v), x + 13, y + 5, { size: 10.5 }); else if (ans) d.text(String(v), x + 13, y + 5, { size: 10.5, bold: true, color: RED }); };
      put(26, 0, top, false); put(13, 10, l, false); put(39, 10, m, true); put(0, 20, a, true); put(26, 20, b, true); put(52, 20, c, false);
    } });
    return { parts: [
      { t: ['5.02.02'], q: `Write the missing number.   ${h} + ${GAP} = 1000`, marks: 1, space: 0, line: false, a: String(1000 - h), w: [['B1', `1000 ${M} ${h}`]] },
      { t: ['5.02.02', '5.02.01'], q: `What must be added to ${s} to make ${big}?`, marks: 1, space: 20, a: String(big - s), w: [['B1', `${big} ${M} ${s}`]] },
      { t: ['5.02.01', '5.02.02'], q: 'In this number wall, each brick is the sum of the two bricks below it. Fill in the three missing numbers.', marks: 3, space: 0, diagram: wall(false), ad: wall(true), a: `Middle row ${l}, top ${top}, bottom row ${c}`,
        w: [['B1', `${a} + ${b} = ${l}`], ['B1', `${m} ${M} ${b} = ${c}`], ['B1', `${l} + ${m} = ${top}`]], note: `Follow through for the top brick: their ${l} + ${m}.` },
    ] };
  });

  RS.paperQ('F01', 'visitor-table', (r) => {
    const place = r.pick(['museum', 'zoo', 'castle', 'theme park', 'funfair']);
    const [a1, c1, a2, c2] = until(() => [r.int(215, 489), r.int(156, 398), r.int(325, 689), r.int(267, 588)], (v) => { const [p, q, s, t] = v; return v.every((x) => x % 10) && (p % 10) + (q % 10) > 9 && (s + t) % 10 && s % 10 > (s + t) % 10 && s + t - p - q > 120 && (s + t - p - q) % 10 && new Set(v).size === 4; });
    const t1 = a1 + c1, t2 = a2 + c2;
    return { q: `The table shows how many people went to a ${place} one weekend. Two numbers are missing.`, diagram: table([30, 32, 32], [['', 'Saturday', 'Sunday'], ['Adults', String(a1), String(a2)], ['Children', String(c1), ''], ['Total', '', String(t2)]]), parts: [
      { t: ['5.02.01', '5.03.03'], q: 'Work out the total for Saturday.', marks: 1, space: 20, a: String(t1), w: [['B1', `${a1} + ${c1}`]] },
      { t: ['5.02.01', '5.03.03'], q: 'How many children went on Sunday?', marks: 2, space: 20, a: String(c2), w: [['M1', `${t2} ${M} ${a2}`], ['A1', `${parts2(t2, a2)[0]}, then ${parts2(t2, a2)[1]}`]] },
      { t: ['5.02.01', '5.02.04'], needs: [0], q: 'How many more people went on Sunday than on Saturday?', marks: 2, space: 20, a: String(t2 - t1), w: [['M1', `${t2} ${M} ${t1}`], ['A1', t1 % 100 ? parts2(t2, t1).join(', then ') : parts2(t2, t1)[1]]], note: 'Follow through from their total in part (a).' },
    ] };
  });

  /* ---------- F02 multiplying and dividing whole numbers ---------- */
  RS.paperQ('F02', 'written-methods', (r) => {
    const [a, b] = until(() => [r.int(123, 489), r.int(3, 8)], ([p, q]) => p % 10 > 1 && p % 100 > 10 && (p % 10) * q > 9 && (p * q) % 10);
    const [k, d] = until(() => [r.int(123, 238), r.int(3, 8)], ([p, q]) => p % 10 && p % 100 > 10 && q !== b && Math.floor((p * q) / 100) % q);
    const [e, f] = until(() => [r.int(23, 68), r.int(13, 29)], ([p, q]) => p % 10 > 1 && q % 10 > 1 && p % 11 && q % 11 && p > q);
    return { q: 'Work out', cols: 2, parts: [
      { t: ['5.02.05'], q: `${a} × ${b}`, marks: 2, space: 28, a: N(a * b), w: [['M1', `${100 * Math.floor(a / 100)} × ${b}, ${10 * (Math.floor(a / 10) % 10)} × ${b} and ${a % 10} × ${b}, or a column method`], ['A1', `${100 * Math.floor(a / 100) * b} + ${10 * (Math.floor(a / 10) % 10) * b} + ${(a % 10) * b} = ${a * b}`]], note: 'Allow one slip for M1.' },
      { t: ['5.02.07'], q: `${k * d} ÷ ${d}`, marks: 2, space: 28, a: String(k), w: [['M1', `Short division with the first two digits of the answer correct: ${Math.floor(k / 10)}`], ['A1', lastDigit(k, d)]] },
      { t: ['5.02.05'], full: true, q: `${e} × ${f}`, marks: 2, space: 32, a: N(e * f), w: [['M1', `${e} × ${10 * Math.floor(f / 10)} = ${e * 10 * Math.floor(f / 10)} or ${e} × ${f % 10} = ${e * (f % 10)}`], ['A1', `${e * 10 * Math.floor(f / 10)} + ${e * (f % 10)} = ${N(e * f)}`]] },
    ] };
  });

  RS.paperQ('F02', 'gaps-and-mistake', (r) => {
    const [a, b] = until(() => [r.int(6, 9), r.int(6, 9)], ([p, q]) => p !== q), [c, d] = until(() => [r.int(6, 12), r.int(4, 9)], ([p, q]) => p !== q && p * q !== a * b);
    const name = r.name(), [T, u, k] = until(() => [r.int(3, 8), r.int(3, 9), r.int(4, 8)], ([t, x, y]) => t !== x && x !== y && t !== y), n = 10 * T + u, wrong = 10 * T * k + u;
    const [q, v, rem] = until(() => { const w = r.int(3, 8); return [r.int(13, 29), w, r.int(1, w - 1)]; }, ([x, y]) => x % 10 && x * y > 60 && y !== k), t = q * v + rem;
    return { parts: [
      { t: ['5.02.06'], q: `Write the missing number.   ${a} × ${GAP} = ${a * b}`, marks: 1, space: 0, line: false, a: String(b) },
      { t: ['5.02.06'], q: `Write the missing number.   ${GAP} ÷ ${d} = ${c}`, marks: 1, space: 0, line: false, a: String(c * d), w: [['B1', `${c} × ${d}`]] },
      { t: ['5.02.06', '5.02.05'], pre: `${name} works out ${n} × ${k} like this:\n${10 * T} × ${k} = ${10 * T * k}   and then   ${10 * T * k} + ${u} = ${wrong}`, q: `Explain ${name}’s mistake.`, marks: 1, space: 14, line: false, a: `${name} did not multiply the ${u} by ${k}.`, note: `Accept any answer that says the ${u} must be multiplied too, or that ${u * k} should be added, not ${u}.` },
      { t: ['5.02.06', '5.02.05'], own: true, q: `Work out the correct answer to ${n} × ${k}`, marks: 1, space: 18, a: String(n * k), w: [['B1', `${10 * T * k} + ${u * k}`]] },
      { t: ['5.02.07'], q: `Work out ${t} ÷ ${v}\nGive your answer as a whole number and a remainder.`, marks: 2, space: 20, a: `${q} remainder ${rem}`, w: [['M1', `${v} × ${q} = ${v * q}, or short division with one digit of the answer correct`], ['A1', `${t} ${M} ${v * q} = ${rem}, so ${q} remainder ${rem}`]] },
    ] };
  });

  RS.paperQ('F02', 'school-trip', (r) => {
    const place = r.pick(['a farm', 'a science centre', 'an aquarium', 'a wildlife park']);
    const [c, s] = until(() => [r.int(4, 6), r.int(43, 57)], ([p, q]) => q % 10 && (q % 10) * p > 9);
    const [p, n] = until(() => [r.int(6, 9), r.int(112, 158)], ([, y]) => y % 10 && y < c * s);
    const [k, m] = until(() => [r.pick([6, 8]), r.int(75, 110)], ([x, y]) => y % x && y % 10), q = Math.floor(m / k);
    return { q: `A school plans a trip to ${place}.`, parts: [
      { t: ['5.02.05'], own: true, q: `The school books ${c} coaches. Each coach has ${s} seats. How many seats are there altogether?`, marks: 2, space: 24, a: String(c * s), w: [['M1', `${s} × ${c}`], ['A1', `${s - (s % 10)} × ${c} + ${s % 10} × ${c} = ${(s - (s % 10)) * c} + ${(s % 10) * c} = ${c * s}`]] },
      { t: ['5.02.07'], own: true, q: `One ticket costs £${p}. The school pays £${N(p * n)} for tickets. How many tickets does the school buy?`, marks: 2, space: 24, a: String(n), w: [['M1', `${p * n} ÷ ${p}`], ['A1', lastDigit(n, p)]] },
      { t: ['5.02.08'], own: true, q: `At lunch, ${m} children sit at tables. Each table has ${k} seats. What is the smallest number of tables they need?`, marks: 2, space: 24, a: `${q + 1} tables`, w: [['M1', `${m} ÷ ${k} = ${q} remainder ${m - q * k}`], ['A1', `${q + 1} tables, because the last ${m - q * k === 1 ? 'child needs' : m - q * k + ' children need'} a table too`]] },
    ] };
  });

  /* ---------- F03 multiplying and dividing by 10, 100 and 1000 ---------- */
  const two = (r, ex = []) => until(() => r.int(12, 98), (v) => v % 10 && v % 11 && !ex.includes(v));

  RS.paperQ('F03', 'four-quick', (r) => {
    const a = two(r), b = two(r, [a]), c = two(r, [a, b]), d = two(r, [a, b, c]), T = ['5.06.09', '5.01.04'], k = r.pick([10, 100]);
    return { q: 'Work out', cols: 2, parts: [
      { t: ['5.01.04', '5.06.09'], q: `${a} × 100`, marks: 1, space: 0, a: N(a * 100) },
      { t: ['5.01.04', '5.06.09'], q: `${N(b * 100)} ÷ ${k}`, marks: 1, space: 0, a: N((b * 100) / k) },
      { t: T, q: `${D(c, 1)} × 1000`, marks: 1, space: 0, a: N(c * 100), note: 'Every digit moves three places to the left.' },
      { t: T, q: `${d} ÷ 100`, marks: 1, space: 0, a: D(d, 2), note: 'Every digit moves two places to the right.' },
    ] };
  });

  RS.paperQ('F03', 'missing-numbers', (r) => {
    const a = two(r), b = two(r, [a]), c = two(r, [a, b]), d = two(r, [a, b, c]), [k, m] = r.shuffle([10, 100, 1000]);
    return { q: 'Write the missing number in each gap.', cols: 2, parts: [
      { t: ['5.01.04', '5.06.09'], q: `${a} × ${GAP} = ${N(a * k)}`, marks: 1, space: 0, line: false, a: String(k) },
      { t: ['5.01.04', '5.06.09'], q: `${N(b * m)} ÷ ${GAP} = ${b}`, marks: 1, space: 0, line: false, a: String(m) },
      { t: ['5.06.09', '5.01.04'], q: `${GAP} × 100 = ${10 * c}`, marks: 1, space: 0, line: false, a: D(c, 1), w: [['B1', `${10 * c} ÷ 100`]] },
      { t: ['5.06.09', '5.01.04'], q: `${GAP} ÷ 10 = ${D(d, 1)}`, marks: 1, space: 0, line: false, a: String(d), w: [['B1', `${D(d, 1)} × 10`]] },
    ] };
  });

  RS.paperQ('F03', 'shop-boxes', (r) => {
    const item = r.pick(['nail', 'screw', 'bead', 'button']), g = r.int(12, 48), n = r.int(2, 9), p = until(() => r.int(23, 88), (v) => v % 10), u = until(() => r.int(12, 98), (v) => v % 10), name = r.name(), gg = g % 10 ? g : g + 1;
    return { parts: [
      { t: ['5.01.04', '5.06.09'], q: `A box holds 1000 ${item}s. How many ${item}s are in ${10 * n} boxes?`, marks: 1, space: 0, a: N(10000 * n), w: [['B1', `${10 * n} × 1000`]] },
      { t: ['5.06.09', '5.01.04'], q: `One ${item} has a mass of ${D(gg, 1)} g. What is the mass of 100 ${item}s?`, marks: 1, space: 0, unit: 'g', a: `${gg * 10} g`, w: [['B1', `${D(gg, 1)} × 100`]] },
      { t: ['5.06.09', '5.01.04'], q: `10 identical boxes of ${item}s cost £${p}. How much does one box cost?`, marks: 1, space: 0, a: F.money(p / 10), w: [['B1', `£${p} ÷ 10`]] },
      { t: ['5.06.09', '5.01.04'], q: `${name} says, “To multiply by 10, you just write a 0 on the end. So ${D(u, 1)} × 10 = ${D(u, 1)}0.”\nExplain why ${name} is wrong.`, marks: 1, space: 14, line: false, a: `${D(u, 1)}0 is the same as ${D(u, 1)}. The digits must move one place to the left, so the answer is ${u}.`, note: `Give the mark for the correct answer ${u}, or for saying that ${D(u, 1)}0 is equal to ${D(u, 1)}, or that the digits must move one place.` },
    ] };
  });

  /* ---------- F04 comparing and ordering numbers ---------- */
  RS.paperQ('F04', 'order-and-signs', (r) => {
    const first = r.int(2, 8), ds = [0, ...r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => x !== first)).slice(0, 2), first];
    const list = until(() => Array.from({ length: 5 }, () => +(String(first) + r.shuffle(ds).join(''))), (v) => new Set(v).size === 5 && new Set(v.map((x) => Math.floor(x / 1000))).size <= 3 && v.some((x, i) => i && x < v[i - 1]) && v.some((x, i) => i && x > v[i - 1])), up = list.slice().sort((a, b) => a - b);
    const [a, b] = until(() => [r.int(3, 9), r.int(2, 8)], ([p, q]) => q < p - 1), small = D(10 * b + r.int(6, 9), 2), n1 = r.int(5, 9), n2 = r.int(1, 4), e = r.int(3, 8), f = r.int(5, 9), g = r.pick([-2, 0, 3]);
    const flip = (l, s, h) => (r.chance(0.5) ? [l, s, h] : [h, s === '<' ? '>' : s === '>' ? '<' : '=', l]);
    const rows = [flip(`${e} × ${f}`, g < 0 ? '>' : g ? '<' : '=', String(e * f + g)), flip(small, '<', D(a, 1)), flip(F.n(-n1), '<', F.n(-n2))];
    const T = [['5.02.06'], ['5.06.02'], ['5.01.03']];
    return { q: 'Write <, > or = in each gap.', cols: 3, parts: [
      ...rows.map(([lt, s, rt], i) => ({ t: T[i], q: `${lt}  ____  ${rt}`.replace(/ /g, '\u00a0'), marks: 1, space: 0, line: false, a: `${lt} ${s} ${rt}`, w: i ? undefined : [['B1', `${e} × ${f} = ${e * f}`]] })),
      { t: ['5.01.01'], own: true, full: true, q: `Write these numbers in order. Start with the smallest.\n${list.map(N).join(',    ')}`, marks: 2, space: 16, line: false, a: up.map(N).join(',   '), w: [['M1', 'Four of the five numbers in the right order'], ['A1', 'All five in order']], note: 'Give M1 for a correct list from largest to smallest.' },
    ] };
  });

  RS.paperQ('F04', 'digit-cards', (r) => {
    const perms = (a) => (a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])));
    const pickSet = () => { const c = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4), all = perms(c).map((p) => +p.join('')).sort((a, b) => a - b), T = 1000 * r.int(3, 8), near = all.slice().sort((a, b) => Math.abs(a - T) - Math.abs(b - T)); return { c, all, T, near }; };
    const { c, all, T, near } = until(pickSet, (v) => v.c.some((x) => x % 2 === 0) && v.c.some((x) => x % 2) && Math.abs(v.near[0] - v.T) !== Math.abs(v.near[1] - v.T) && v.near[0] !== v.all[0] && v.near[0] !== v.all[23] && Math.abs(v.near[0] - v.T) < 400);
    const even = all.filter((x) => x % 2 === 0)[0], over = all.filter((x) => x >= T)[0], under = all.filter((x) => x < T).pop();
    const [x, y] = until(() => r.shuffle([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 2), ([p, q]) => p < q), list = [[100 * x + y, 2], [100 * x + 10 * y, 1], [10 * y + x, 2], [100 * y + 10 * x, 1]].map(([v, dp]) => [v, (v / 100).toFixed(dp)]), up = list.slice().sort((a, b) => a[0] - b[0]);
    return { q: 'Here are four digit cards. Use all four cards each time to make a 4-digit number.', diagram: { w: 66, h: 14, draw(d) { c.forEach((v, i) => { box(d, i * 18, 0, 12, 14, { fill: [242, 245, 248] }); d.text(String(v), i * 18 + 6, 7, { size: 14, bold: true }); }); } }, cols: 2, parts: [
      { t: ['5.01.06'], q: 'Make the largest number.', marks: 1, space: 0, a: String(all[23]) },
      { t: ['5.01.06'], q: 'Make the smallest even number.', marks: 1, space: 0, a: String(even), note: 'The last digit must be even.' },
      { t: ['5.01.06'], full: true, q: `Make the number closest to ${T}`, marks: 1, space: 0, a: String(near[0]), w: [['B1', `${under} is ${T - under} away and ${over} is ${over - T} away`]] },
      { t: ['5.06.02'], own: true, full: true, q: `Write these decimals in order. Start with the smallest.\n${until(() => r.shuffle(list), (v) => v.some((q, i) => q !== up[i]) && v.some((q, i) => q !== up[3 - i])).map((v) => v[1]).join(',    ')}`, marks: 2, space: 16, line: false, a: up.map((v) => v[1]).join(',   '), w: [['M1', `Compare with two decimal places: ${up.map((v) => (v[0] / 100).toFixed(2)).join(', ')}`], ['A1', 'All four in order']], note: 'Give M1 if only one number is in the wrong place, or if the order is reversed.' },
    ] };
  });

  RS.paperQ('F04', 'cold-week', (r) => {
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const t = until(() => r.shuffle([-r.int(6, 9), -r.int(3, 5), -r.int(1, 2), r.int(1, 3), r.int(4, 6)]), (v) => { const s = v.slice().sort((a, b) => a - b), o = v.map((x) => s.indexOf(x)); return !o.every((k, i) => k === i || k === 4 - i) && s[1] - s[0] > 2 && !(o[0] === 0 || o[4] === 0); });
    const up = t.slice().sort((a, b) => a - b), day = (v) => days[t.indexOf(v)], hi = up[1], lo = up[0], C = (v) => `${F.n(v)} °C`, warm = up[4];
    const ok = Array.from({ length: hi - lo - 1 }, (_, i) => F.n(hi - 1 - i));
    return { q: 'The table shows the temperature at midnight on five days.', diagram: table([33, 24, 24, 26, 24, 24], [['Day', ...days], ['Temperature', ...t.map(C)]]), parts: [
      { t: ['5.01.03', '5.11.04'], q: 'Which day was the coldest?', marks: 1, space: 0, a: day(lo) },
      { t: ['5.01.03', '5.11.04'], q: 'Write the five temperatures in order. Start with the coldest.', marks: 2, space: 16, line: false, a: up.map(C).join(',   '), w: [['M1', `The three negative temperatures in order: ${up.slice(0, 3).map(F.n).join(', ')}`], ['A1', 'All five in order']], note: 'Accept the numbers without °C.' },
      { t: ['5.01.03', '5.11.04'], q: `How many degrees colder was it on ${day(hi)} than on ${day(warm)}?`, marks: 1, space: 0, unit: '°C', a: `${warm - hi} °C`, w: [['B1', `From ${F.n(hi)} up to 0 is ${-hi}, then ${warm} more`]] },
      { t: ['5.01.03', '5.11.04'], q: `On Saturday it was colder than on ${day(hi)} but warmer than on ${day(lo)}. Write one temperature it could have been.`, marks: 1, space: 0, unit: '°C', a: ok.length === 1 ? `${ok[0]} °C` : `One of ${ok.join(', ')} (in °C)`, note: `Accept any number between ${F.n(lo)} and ${F.n(hi)}, such as ${F.n(lo + 0.5)}, but not ${F.n(lo)} or ${F.n(hi)}.` },
    ] };
  });

  /* ---------- F05 factors, multiples, primes and powers ---------- */
  const isPrime = (n) => n > 1 && Array.from({ length: n - 2 }, (_, i) => i + 2).every((k) => n % k), factors = (n) => Array.from({ length: n }, (_, i) => i + 1).filter((k) => n % k === 0);
  const SQ = [4, 9, 16, 25, 36, 49, 64, 81, 100], CU = [8, 27, 64];

  RS.paperQ('F05', 'pick-from-list', (r) => {
    const make = () => ({ list: r.shuffle([r.pick([8, 27]), r.pick(SQ), r.pick([11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47]), ...Array.from({ length: 5 }, () => r.int(4, 60))]), m: r.int(6, 9), f: r.pick([20, 24, 28, 30, 32, 40, 42]) });
    const tests = ({ m, f }) => [(x) => x % m === 0, (x) => f % x === 0, isPrime, (x) => SQ.includes(x), (x) => CU.includes(x)];
    const v = until(make, (o) => { if (new Set(o.list).size < 8) return false; const got = tests(o).map((t) => o.list.filter(t)); return got.every((g) => g.length === 1) && got[0][0] > o.m && got[1][0] < o.f && new Set(got.map((g) => g[0])).size === 5; });
    const [mu, fa, pr, sq, cu] = tests(v).map((t) => v.list.find(t)), s = Math.round(Math.sqrt(sq)), c = Math.round(Math.cbrt(cu));
    return { q: `Here is a list of numbers.\n${v.list.join('      ')}\nChoose a number from the list that is`, cols: 2, parts: [
      { t: ['5.02.09', '5.08.05'], q: `a multiple of ${v.m}`, marks: 1, space: 0, a: String(mu), w: [['B1', `${v.m} × ${mu / v.m} = ${mu}`]] },
      { t: ['5.02.10', '5.08.05'], q: `a factor of ${v.f}`, marks: 1, space: 0, a: String(fa), w: [['B1', `${fa} × ${v.f / fa} = ${v.f}`]] },
      { t: ['5.08.02'], q: 'a prime number', marks: 1, space: 0, a: String(pr), w: [['B1', `Only 1 and ${pr} divide into ${pr}`]] },
      { t: ['5.11.03', '5.08.01'], q: 'a square number', marks: 1, space: 0, a: String(sq), w: [['B1', `${s} × ${s} = ${sq}`]] },
      { t: ['5.11.03', '5.08.01'], q: 'a cube number', marks: 1, space: 0, a: String(cu), w: [['B1', `${c} × ${c} × ${c} = ${cu}`]] },
    ] };
  });

  RS.paperQ('F05', 'power-factors-hcf', (r) => {
    const [b, e] = r.pick([[2, 3], [3, 3], [4, 3], [5, 3], [10, 3], [7, 2], [8, 2], [9, 2], [6, 2]]);
    const [n, m] = until(() => [r.pick([18, 20, 28, 30, 32, 42, 45, 50]), r.int(12, 60)], ([p, q]) => { const g = F.gcd(p, q); return g >= 4 && g < p && g < q && p !== q; }), g = F.gcd(n, m), fs = factors(n);
    return { parts: [
      { t: ['5.11.03'], q: `Work out ${b}^${e}`, marks: 1, space: 0, a: String(b ** e), w: [['B1', Array(e).fill(b).join(' × ')]] },
      { t: ['5.02.10', '5.08.05'], q: `Write down all the factors of ${n}`, marks: 2, space: 20, line: false, a: fs.join(', '), w: [['M1', `Pairs that multiply to ${n}: ${fs.filter((k) => k * k <= n).map((k) => `${k} × ${n / k}`).join(', ')}`], ['A1', `All ${fs.length} factors and no others`]], note: `Give M1 for at least ${fs.length / 2 + 1} correct factors.` },
      { t: ['5.08.06', '7.09.04'], q: `Find the highest common factor (HCF) of ${n} and ${m}`, marks: 2, space: 24, a: String(g), w: [['M1', `Factors of ${m}: ${factors(m).join(', ')}`], ['A1', `The largest number in both lists is ${g}`]], note: 'Give M1 for any common factor greater than 1, or for a correct method with prime factors.' },
    ] };
  });

  RS.paperQ('F05', 'true-false-lights', (r) => {
    const mk = () => {
      const p = r.pick([17, 19, 23, 29, 31, 37, 41, 43, 47]), c = r.pick([[1, '1 has only one factor'], [9, '3 × 3 = 9'], [15, '3 × 5 = 15'], [21, '3 × 7 = 21'], [27, '3 × 9 = 27'], [33, '3 × 11 = 33'], [35, '5 × 7 = 35'], [39, '3 × 13 = 39'], [49, '7 × 7 = 49']]);
      const a = r.int(4, 9), b = r.int(3, 9), k = r.int(3, 9), kk = r.int(2, 5);
      return [
        r.chance(0.5) ? [`${p} is a prime number.`, true, `Only 1 and ${p} divide into ${p}`] : [`${c[0]} is a prime number.`, false, c[1]],
        r.pick([[`${a} is a factor of ${a * b}.`, true, `${a} × ${b} = ${a * b}`], [`${a} is a multiple of ${a * b}.`, false, `${a} is a factor of ${a * b}`], [`${a * b} is a factor of ${a}.`, false, `${a * b} is a multiple of ${a}`], [`${a * b} is a multiple of ${a}.`, true, `${a} × ${b} = ${a * b}`]]),
        r.pick([[`${k}^2 = ${2 * k}`, false, `${k} × ${k} = ${k * k}`], [`${k}^2 = ${k * k}`, true, `${k} × ${k} = ${k * k}`], [`${kk}^3 = ${3 * kk}`, false, `${kk} × ${kk} × ${kk} = ${kk ** 3}`], [`${kk}^3 = ${kk ** 3}`, true, `${kk} × ${kk} × ${kk} = ${kk ** 3}`]]),
      ];
    };
    const st = until(mk, (v) => new Set(v.map((s) => s[1])).size === 2), [x, y] = r.shuffle(r.pick([[4, 6], [6, 8], [6, 9], [4, 10], [8, 12], [10, 15], [6, 10], [9, 12]])), L = F.lcm(x, y), T = [['5.08.02'], ['5.08.05', '5.02.10'], ['5.11.03']];
    const list = (n) => Array.from({ length: Math.min(6, L / n) }, (_, i) => n * (i + 1)).join(', ');
    return { q: 'Write **true** or **false** for each statement.', parts: [
      ...st.map(([s, ok, why], i) => ({ t: T[i], q: s, marks: 1, space: 0, a: ok ? 'True' : 'False', w: [['B1', why]] })),
      { t: ['5.08.06', '7.09.03'], own: true, q: `A red light flashes every ${x} seconds. A blue light flashes every ${y} seconds. They flash together now. How many seconds will it be until they next flash together?`, marks: 2, space: 24, unit: 'seconds', a: `${L} seconds`, w: [['M1', `Multiples: ${list(x)} and ${list(y)}`], ['A1', `The first number in both lists is ${L}`]], note: `Give M1 for another common multiple, such as ${2 * L}.` },
    ] };
  });

  /* ---------- F06 order of operations ---------- */
  const BID = ['7.05.02', '5.11.01'], BRK = ['7.05.03', '5.11.02'];

  RS.paperQ('F06', 'four-calculations', (r) => {
    const [a, b, c] = until(() => [r.int(3, 12), r.int(3, 9), r.int(3, 9)], (v) => new Set(v).size === 3);
    const [p, q, s] = until(() => [r.int(9, 15), r.int(3, 7), r.int(3, 8)], ([x, y, z]) => x - y > 2 && x - y !== z && y !== z);
    const [e, f, h, k] = until(() => { const w = r.int(2, 6); return [r.int(4, 9), r.int(3, 9), w * r.int(2, 6), w]; }, ([x, y, z, w]) => x !== y && z !== x && z !== y && x * y > z && w !== z), alt = r.chance(0.5);
    const [m, n, t] = until(() => [r.int(2, 5), r.int(3, 6), r.int(4, 19)], ([x, y, z]) => x !== y && z % 10 && z !== y && z !== x);
    return { q: 'Work out', cols: 2, parts: [
      { t: BID, q: `${a} + ${b} × ${c}`, marks: 1, space: 0, a: String(a + b * c), w: [['B1', `Multiply first: ${a} + ${b * c}`]] },
      { t: ['5.11.02', '7.05.02'], q: `(${p} ${M} ${q}) × ${s}`, marks: 1, space: 0, a: String((p - q) * s), w: [['B1', `Brackets first: ${p - q} × ${s}`]] },
      { t: BID, q: `${e} × ${f} ${M} ${h} ÷ ${k}`, marks: 2, space: 22, a: String(e * f - h / k), w: [['M1', `${e} × ${f} = ${e * f} or ${h} ÷ ${k} = ${h / k}`], ['A1', `${e * f} ${M} ${h / k} = ${e * f - h / k}`]] },
      { t: BID, q: alt ? `${m} × ${n}^2 + ${t}` : `${t} + ${m} × ${n}^2`, marks: 2, space: 22, a: String(m * n * n + t), w: [['M1', `${n}^2 = ${n * n}, then ${m} × ${n * n} = ${m * n * n}`], ['A1', alt ? `${m * n * n} + ${t} = ${m * n * n + t}` : `${t} + ${m * n * n} = ${m * n * n + t}`]] },
    ] };
  });

  RS.paperQ('F06', 'mistake-and-brackets', (r) => {
    const name = r.name(), [a, b, c] = until(() => [r.int(3, 9), r.int(2, 8), r.int(3, 9)], (v) => new Set(v).size === 3);
    const bank = r.shuffle([0, 1, 2]).slice(0, 2).map((k) => {
      if (k === 0) { const [x, y, z] = until(() => [r.int(3, 9), r.int(3, 8), r.int(2, 6)], (v) => new Set(v).size === 3); return [`${x} × ${y} + ${z}`, x * (y + z), `${x} × (${y} + ${z})`, `${x} × ${y + z}`]; }
      if (k === 1) { const [x, y, z] = until(() => [r.int(14, 30), r.int(4, 9), r.int(2, 6)], ([i, j, l]) => j !== l && i - j - l > 1); return [`${x} ${M} ${y} + ${z}`, x - y - z, `${x} ${M} (${y} + ${z})`, `${x} ${M} ${y + z}`]; }
      const [x, y, z] = until(() => { const l = r.int(2, 5), j = l * r.int(2, 5); return [l * r.int(2, 6), j, l]; }, ([i, j, l]) => i !== j && l !== i && l !== j); return [`${x} + ${y} ÷ ${z}`, (x + y) / z, `(${x} + ${y}) ÷ ${z}`, `${x + y} ÷ ${z}`];
    });
    const [g, m, n] = until(() => [r.int(25, 50), r.int(3, 7), r.int(3, 9)], ([x, y, z]) => x - y * z > 3 && y !== z && (x - y * z) !== z);
    return { parts: [
      { t: BID, pre: `${name} writes:   ${a} + ${b} × ${c} = ${(a + b) * c}`, q: `Explain the mistake that ${name} has made.`, marks: 1, space: 14, line: false, a: `${name} added first. The multiplication should be done before the addition.`, note: 'Accept any answer that says the multiplying must be done first.' },
      { t: BID, own: true, q: `Work out the correct value of ${a} + ${b} × ${c}`, marks: 1, space: 0, a: String(a + b * c), w: [['B1', `${a} + ${b * c}`]] },
      ...bank.map(([s, v, ans, step]) => ({ t: BRK, own: true, q: `Put one pair of brackets in this calculation to make it correct.\n${s} = ${v}`, marks: 1, space: 0, line: false, a: `${ans} = ${v}`, w: [['B1', `${step} = ${v}`]] })),
      { t: ['7.05.02', '6.04.03'], own: true, q: `Work out the missing number.   ${g} ${M} ${m} × ${GAP} = ${g - m * n}`, marks: 2, space: 22, a: String(n), w: [['M1', `${g} ${M} ${g - m * n} = ${m * n}, so ${m} × the missing number is ${m * n}`], ['A1', `${m * n} ÷ ${m} = ${n}`]] },
    ] };
  });

  RS.paperQ('F06', 'which-calculation', (r) => {
    const name = r.name(), [x, y, z] = until(() => [r.int(2, 9), r.int(2, 6), r.int(3, 9)], (v) => new Set(v).size === 3), [one, two] = r.pick([['pen', 'notebook'], ['badge', 'poster'], ['comic', 'puzzle book']]);
    const [n, p, b] = until(() => [r.int(3, 5), r.int(2, 3), r.int(4, 8)], ([i, j, k]) => i !== j && i * j + k < 19 && i !== k), left = 20 - n * p - b;
    const good = `20 ${M} (${n} × ${p} + ${b})`, opts = r.shuffle([good, `20 ${M} ${n} × ${p} + ${b}`, `(20 ${M} ${n}) × ${p} + ${b}`, `20 ${M} ${n} × (${p} + ${b})`]), L = 'ABCD';
    const [k, t, d] = until(() => [r.int(4, 8), r.int(7, 12), r.int(2, 5)], ([i, j, l]) => i !== j && i !== l);
    return { parts: [
      { t: BID, q: `Work out ${x} + ${y} × ${z}`, marks: 1, space: 0, a: String(x + y * z), w: [['B1', `Multiply first: ${x} + ${y * z}`]] },
      { t: ['5.11.02', '7.05.02'], pre: `${name} buys ${n} ${one}s at £${p} each and one ${two} for £${b}. ${name} pays with a £20 note.`, q: `Which calculation gives the change? Write its letter.\n${opts.map((o, i) => `**${L[i]}**   ${o}`).join('\n')}`, marks: 1, space: 0, a: L[opts.indexOf(good)], w: [['B1', `The whole cost, ${n} × ${p} + ${b}, is taken away from 20`]] },
      { t: ['5.11.02', '7.05.02'], needs: [1], q: 'How much change is there?', marks: 2, space: 20, a: `£${left}`, w: [['M1', `${n} × ${p} + ${b} = ${n * p + b}`], ['A1', `20 ${M} ${n * p + b} = ${left}, so £${left}`]], note: 'Give both marks for the correct change found in any way.' },
      { t: ['5.11.02'], own: true, q: `${k} friends go to the cinema. Each friend buys a ticket for £${t} and a drink for £${d}. Write one calculation, with brackets, for the total cost. Then work out the total cost.`, marks: 2, space: 18, lines: ['Calculation', 'Total cost  £'], a: `${k} × (${t} + ${d}) = £${k * (t + d)}`, w: [['B1', `${k} × (${t} + ${d})`], ['B1', `${k} × ${t + d} = ${k * (t + d)}`]], note: `Accept (${t} + ${d}) × ${k} or (${k} × ${t}) + (${k} × ${d}). Give the second mark for ${k * (t + d)} from any correct method.` },
    ] };
  });
})();
