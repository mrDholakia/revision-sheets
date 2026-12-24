/* Unstuck. Copyright (c) 2026 Mr Dholakia. All rights reserved. See LICENSE. */
/* Practice paper questions: 11+ main paper, slots E01 to E05. */
(function () {
  const RS = window.RS, F = RS.fmt, { RED } = RS.PK, M = F.MINUS, GAP = '_______', INK = [30, 38, 50];

  /** 5 digits and more get spaces: 40 735 */
  const N = (v) => F.n(v, { sep: v >= 10000 });
  const fr = (n, d) => `{${n}|${d}}`, sum = (l) => l.reduce((a, b) => a + b, 0), dec = (h) => String(h / 100);
  /** repeats make() until ok(value) is true */
  const until = (make, ok) => { for (let i = 0; i < 20000; i++) { const v = make(); if (ok(v)) return v; } throw new Error('no version found'); };
  const box = (d, x, y, w, h, o = {}) => d.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], Object.assign({ w: 0.35 }, o));
  /** a fraction in a drawing, centred on (x, y) */
  const drawFrac = (d, x, y, [n, m], o = {}) => { const c = o.color || INK, s = Object.assign({ size: 9.5 }, o); d.text(String(n), x, y - 2.4, s); d.line(x - 2.6, y, x + 2.6, y, { w: 0.3, color: c }); d.text(String(m), x, y + 2.6, s); };
  /** a table, first row shaded. A cell is text, [n, d] for a fraction, '' for a gap, or { red: text or [n, d] } */
  const table = (cols, rows, rh = 11) => ({ w: sum(cols) + 1, h: 8 + (rows.length - 1) * rh + 1, draw(d) {
    let y = 0.5;
    rows.forEach((row, i) => { const h = i ? rh : 8; let x = 0.5; row.forEach((t, j) => {
      box(d, x, y, cols[j], h, { w: 0.25, fill: i ? [255, 255, 255] : [235, 240, 245] });
      const red = t && t.red != null, v = red ? t.red : t, o = red ? { color: RED, bold: true } : { bold: !i };
      if (Array.isArray(v)) drawFrac(d, x + cols[j] / 2, y + h / 2, v, o); else if (v) d.text(v, x + cols[j] / 2, y + h / 2, Object.assign({ size: 9.5 }, o));
      x += cols[j];
    }); y += h; });
  } });

  /* ---------- E01 adding, subtracting, multiplying and dividing (4) ---------- */
  RS.paperQ('E01', 'three-written', (r) => {
    const [a, b] = until(() => [r.int(3, 8) * 1000 + r.int(0, 4), r.int(1235, 2879)], ([p, q]) => p % 10 !== 0 && q % 10 > p % 10 && Math.floor(q / 10) % 10 > 0 && q % 1000 > 100);
    const [k, d] = until(() => [r.int(2, 6) * 100 + r.int(2, 9), r.int(4, 9)], ([p, q]) => (p % 10) * q > 9 && Math.floor(p / 100) !== q);
    const [e, f] = until(() => [r.int(34, 89), r.int(23, 68)], ([p, q]) => p % 10 > 2 && q % 10 > 2 && p % 11 && q % 11 && p > q && a - b !== k && a - b !== p * q), t = 10 * Math.floor(f / 10), u = f % 10;
    const h = b - (b % 1000);
    return { q: 'Work out', cols: 2, parts: [
      { t: ['5.02.01'], q: `${a} ${M} ${b}`, marks: 1, space: 24, a: N(a - b), w: [['B1', `${a} ${M} ${h} = ${a - h}, then ${a - h} ${M} ${b % 1000} = ${a - b}`]] },
      { t: ['5.02.07'], q: `${k * d} ÷ ${d}`, marks: 1, space: 24, a: String(k), w: [['B1', `${100 * Math.floor(k / 100) * d} ÷ ${d} = ${100 * Math.floor(k / 100)} and ${(k % 10) * d} ÷ ${d} = ${k % 10}`]], note: `The 0 in the middle is needed: ${Math.floor(k / 100)}${k % 10} gets no mark.` },
      { t: ['5.02.05'], full: true, q: `${e} × ${f}`, marks: 2, space: 30, a: N(e * f), w: [['M1', `${e} × ${t} = ${e * t} or ${e} × ${u} = ${e * u}`], ['A1', `${e * t} + ${e * u} = ${N(e * f)}`]], note: 'Allow M1 for a full long multiplication with one slip.' },
    ] };
  });

  RS.paperQ('E01', 'missing-digits', (r) => {
    const dig = (v) => [Math.floor(v / 100), Math.floor(v / 10) % 10, v % 10];
    const { a, b, gaps } = until(() => ({ a: r.int(234, 678), b: r.int(156, 589), gaps: [r.int(0, 2), r.int(0, 2), r.int(0, 2)] }), (v) => {
      const s = v.a + v.b, rows = [dig(v.a), dig(v.b), dig(s)];
      return s < 990 && (v.a % 10) + (v.b % 10) > 9 && (v.a % 100) + (v.b % 100) > 99 && rows.every((x) => x.every((y) => y > 0)) && new Set(v.gaps).size > 1 && new Set(v.gaps.map((g, c) => rows[g][c])).size === 3;
    });
    const s = a + b, rows = [dig(a), dig(b), dig(s)], missing = gaps.map((g, c) => rows[g][c]);
    const grid = (done) => ({ w: 42, h: 32, draw(d) {
      rows.forEach((row, i) => row.forEach((v, c) => {
        const x = 12 + c * 10, y = i * 10 + (i === 2 ? 2 : 0), gap = gaps[c] === i;
        if (gap) box(d, x + 1, y + 1, 8, 8); if (!gap || done) d.text(String(v), x + 5, y + 5, { size: 12, bold: gap, color: gap ? RED : undefined });
      }));
      d.text('+', 6, 15, { size: 12 }); d.line(3, 21, 42, 21, { w: 0.45 });
    } });
    const [q, k] = until(() => [r.int(23, 89), r.int(4, 9)], ([x, y]) => x % 10 > 1 && x % 10 !== y && (x % 10) * y > 9);
    const [t, u, m] = until(() => [r.int(2, 8), r.int(2, 9), r.int(3, 9)], ([x, y, z]) => new Set([x, y, z, k]).size === 4 && y * z > 9), prod = (10 * t + u) * m;
    const eq = (done) => ({ w: 52, h: 9, draw(d) { d.text(String(t), 4, 4.5, { size: 11.5 }); box(d, 6.5, 0.5, 8, 8); if (done) d.text(String(u), 10.5, 4.5, { size: 11.5, bold: true, color: RED }); d.text(`×  ${m}  =  ${prod}`, 17.5, 4.5, { size: 11.5, align: 'left' }); } });
    const eq2 = (done) => ({ w: 52, h: 9, draw(d) { box(d, 0.5, 0.5, 14, 8); if (done) d.text(String(q * k), 7.5, 4.5, { size: 11.5, bold: true, color: RED }); d.text(`÷  ${k}  =  ${q}`, 17.5, 4.5, { size: 11.5, align: 'left' }); } });
    const c1 = Math.floor(((a % 10) + (b % 10)) / 10), c2 = Math.floor(((a % 100) + (b % 100)) / 100);
    return { cols: 2, parts: [
      { t: ['5.02.01'], full: true, q: 'Write the three missing digits in this addition.', marks: 2, space: 0, line: false, diagram: grid(false), ad: grid(true), a: `${a} + ${b} = ${s}`,
        w: [['B1', 'Any two of the digits correct'], ['B1', `All three correct: ${missing[0]}, ${missing[1]} and ${missing[2]} (hundreds, tens, ones)`], ['', `Ones: ${rows[0][2]} + ${rows[1][2]} = ${rows[0][2] + rows[1][2]}, carry ${c1}`], ['', `Tens: ${rows[0][1]} + ${rows[1][1]} + ${c1} = ${rows[0][1] + rows[1][1] + c1}, carry ${c2}`], ['', `Hundreds: ${rows[0][0]} + ${rows[1][0]} + ${c2} = ${rows[2][0]}`]] },
      { t: ['5.02.06', '5.02.05'], q: 'Write the missing digit.', marks: 1, space: 0, line: false, diagram: eq(false), ad: eq(true), a: String(u), w: [['B1', `${prod} ÷ ${m} = ${10 * t + u}`]] },
      { t: ['5.02.06', '5.02.05'], q: 'Write the missing number.', marks: 1, space: 0, line: false, diagram: eq2(false), ad: eq2(true), a: String(q * k), w: [['B1', `${q} × ${k}`]] },
    ] };
  });

  RS.paperQ('E01', 'missing-zero', (r) => {
    const name = r.name(), [a, b] = until(() => [r.int(32, 78), r.int(23, 67)], ([p, q]) => p % 10 > 1 && q % 10 > 1 && p % 11 && q % 11 && p !== q && p * (q % 10) > 99 && p * Math.floor(q / 10) < 1000);
    const u = b % 10, t = Math.floor(b / 10), l1 = a * u, l2 = a * t, wrong = l1 + l2, right = a * b;
    const [s, n] = until(() => [r.int(13, 19), r.int(21, 48)], ([p, q]) => q % 10 > 1 && p * q > 299 && p !== a && q !== a && q !== b), tot = s * n, n10 = 10 * Math.floor(n / 10);
    const place = r.pick(['theatre', 'cinema', 'concert hall']);
    const work = { w: 44, h: 39, draw(d) {
      box(d, 0.5, 0.5, 43, 38, { w: 0.25, fill: [248, 249, 250] });
      const put = (v, y) => [...String(v)].reverse().forEach((c, i) => d.text(c, 36 - i * 7, y, { size: 11.5 }));
      put(a, 5.5); put(b, 12); d.text('×', 13, 12, { size: 11.5 }); d.line(8, 15.7, 40, 15.7, { w: 0.35 }); put(l1, 19.8); put(l2, 26.2); d.line(8, 29.8, 40, 29.8, { w: 0.35 }); put(wrong, 34);
    } };
    return { q: `${name} works out ${a} × ${b}. The working is wrong.`, diagram: work, side: true, parts: [
      { t: ['5.02.05'], q: 'Explain the mistake.', marks: 1, space: 13, line: false, a: `The ${t} in ${b} is worth ${10 * t}, so the second line should be ${l2 * 10}, not ${l2}.`, note: 'Accept “a zero is missing from the second line” or “they multiplied by ' + t + ' instead of ' + 10 * t + '”.' },
      { t: ['5.02.05'], own: true, q: `What is the correct answer to ${a} × ${b}?`, marks: 1, space: 15, a: N(right), w: [['B1', `${l1} + ${l2 * 10}`]] },
      { t: ['5.02.07'], own: true, solo: true, q: `A ${place} has ${tot} seats in ${s} equal rows. How many seats are in each row?`, marks: 2, space: 24, a: `${n} seats`, w: [['M1', `${tot} ÷ ${s}, with ${s} × ${n10} = ${s * n10} or a first digit of ${n10 / 10}`], ['A1', `${tot} ${M} ${s * n10} = ${tot - s * n10} and ${tot - s * n10} ÷ ${s} = ${n - n10}, so ${n}`]] },
    ] };
  });

  /* ---------- E02 place value and rounding (3) ---------- */
  const ONES = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'], TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  const small = (v) => (v < 20 ? ONES[v] : TENS[Math.floor(v / 10)] + (v % 10 ? '-' + ONES[v % 10] : '')), words = (v) => (v < 100 ? small(v) : ONES[Math.floor(v / 100)] + ' hundred' + (v % 100 ? ' and ' + small(v % 100) : ''));

  RS.paperQ('E02', 'words-and-digits', (r) => {
    const th = r.int(2, 9) * 100 + r.int(2, 9), rest = until(() => r.int(11, 98), (v) => v % 10), n = th * 1000 + rest;
    const ds = until(() => r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 6), (v) => v[0] < 8), big = +(ds.join('') + '0'), i = r.int(1, 3), place = 10 ** (6 - i), val = ds[i] * place, nm = ['', 'hundred thousands', 'ten thousands', 'thousands'][i];
    const add = r.pick([10, 100]), T = r.pick([19, 29, 39, 49, 59, 69, 79, 89]), m = T * 1000 + (add === 10 ? 990 + r.int(1, 9) : 900 + 10 * r.int(1, 9));
    return { parts: [
      { t: ['5.01.01'], q: `Write this number in digits: ${words(th)} thousand and ${words(rest)}.`, marks: 1, space: 0, a: N(n), note: 'Accept a comma or no space between the digits.' },
      { t: ['5.01.01', '5.01.06'], q: `What is the value of the digit ${ds[i]} in ${N(big)}?`, marks: 1, space: 0, a: N(val), note: `It is in the ${nm} column. Accept “${words(ds[i] * (place / 1000))} thousand”.` },
      { t: ['5.01.06'], q: `What number is ${add} more than ${N(m)}?`, marks: 1, space: 0, a: N(m + add) },
    ] };
  });

  RS.paperQ('E02', 'arrow-and-limits', (r) => {
    const [step, lo] = until(() => { const s = r.pick([200, 500, 1000, 2000]); return [s, s * 10 * r.int(1, 8)]; }, ([s, l]) => l >= 10000 && l <= 80000), k = r.pick([2, 3, 4, 6, 7, 8]), v = lo + k * step;
    const line = { w: 130, h: 21, draw(d) {
      const X = (j) => 15 + j * 10; d.line(X(0), 12, X(10), 12, { w: 0.45 });
      for (let j = 0; j <= 10; j++) d.line(X(j), j % 10 ? 10.3 : 9.3, X(j), j % 10 ? 13.7 : 14.7, { w: 0.35 });
      d.text(N(lo), X(0), 18, { size: 9.5 }); d.text(N(lo + 10 * step), X(10), 18, { size: 9.5 });
      d.line(X(k), 1, X(k), 8.6, { w: 0.6 }); d.poly([[X(k), 9.6], [X(k) - 1.4, 6.8], [X(k) + 1.4, 6.8]], { fill: INK });
    } };
    const R = 100 * until(() => r.int(23, 87), (x) => x % 10);
    return { parts: [
      { t: ['6.01.05'], q: 'What number is the arrow pointing to?', marks: 1, space: 0, diagram: line, a: N(v), w: [['B1', `Each small step is ${N(10 * step)} ÷ 10 = ${step}`]] },
      { t: ['5.01.02'], q: `A whole number is rounded to the nearest 100. The answer is ${R}.\nWrite the smallest and the largest number it could be.`, marks: 2, space: 0, lines: ['Smallest', 'Largest'], a: `Smallest ${R - 50}, largest ${R + 49}`, w: [['B1', `Smallest ${R - 50}`], ['B1', `Largest ${R + 49}, because ${R + 50} rounds up to ${R + 100}`]] },
    ] };
  });

  RS.paperQ('E02', 'round-once', (r) => {
    const name = r.name(), T = r.int(2, 8), [n10, n50, n] = until(() => { const v = T * 1000 + r.int(451, 474); return [Math.round(v / 10) * 10, Math.round(v / 50) * 50, v]; }, ([a, b, v]) => v % 5 && a !== b && a % 100 !== 0);
    const what = r.pick(['people at a hockey match', 'visitors to a museum', 'runners in a race', 'books in a library']);
    const tab = (done) => table([42, 42], [['Nearest 10', 'Nearest 50'], done ? [{ red: String(n10) }, { red: String(n50) }] : ['', '']], 9);
    return { q: `There are ${n} ${what}.`, parts: [
      { t: ['5.01.02'], q: `Round ${n} to the nearest 10 and to the nearest 50. Complete the table.`, marks: 2, space: 0, line: false, diagram: tab(false), ad: tab(true), a: `${n10} and ${n50}`, w: [['B1', `Nearest 10: ${n10}`], ['B1', `Nearest 50: ${n50}, because ${n} is ${n - n50} from ${n50} and ${n50 + 50 - n} from ${n50 + 50}`]] },
      { t: ['5.01.02'], own: true, q: `${name} rounds ${n} to the nearest 100, which gives ${T * 1000 + 500}. Then ${name} rounds ${T * 1000 + 500} and says, “To the nearest 1000, ${n} is ${T * 1000 + 1000}.”\nExplain why ${name} is wrong.`, marks: 1, space: 14, line: false, a: `${n} is less than ${T * 1000 + 500}, so it is closer to ${T * 1000}. To the nearest 1000 it is ${T * 1000}.`, note: `Give the mark for the correct answer ${T * 1000}, or for saying that you must round ${n} itself, not a rounded number.` },
    ] };
  });

  /* ---------- E03 fractions, decimals and percentages (4) ---------- */
  RS.paperQ('E03', 'table-and-odd-one', (r) => {
    const t = r.pick([2, 4, 6, 8]), [n, m] = until(() => { const q = r.pick([4, 20, 25]); return [r.int(1, q - 1), q]; }, ([x, y]) => F.gcd(x, y) === 1 && (100 * x) / y !== t), h = (100 * n) / m;
    const p = until(() => r.pick([5, 15, 35, 45, 55, 65, 85, 8, 12, 24, 32, 36, 48]), (v) => v !== h && v !== t), g = F.gcd(p, 100), low = [p / g, 100 / g];
    const tab = (done) => { const x = (v) => (done ? { red: v } : ''); return table([36, 36, 36], [['Fraction', 'Decimal', 'Percentage'], [[1, 2], '0.5', '50%'], [[n, m], x(dec(h)), x(h + '%')], [x(low), dec(p), p + '%']]); };
    const odd = r.pick([{ v: `${t}%`, all: [`0.${t}`, fr(t / 2, 5), fr(t, 10)] }, { v: `0.0${t}`, all: [`${t}0%`, fr(t / 2, 5), fr(t, 10)] }, { v: fr(1, t), all: [`0.${t}`, `${t}0%`, fr(t, 10)] }]);
    const why = odd.v.endsWith('%') ? `${t}% is ${fr(t, 100)}` : odd.v[0] === '0' ? `0.0${t} is ${t}%` : `${fr(1, t)} is ${t === 6 ? 'about 17' : t === 8 ? '12.5' : 100 / t}%`;
    return { parts: [
      { t: ['5.06.11'], q: 'Complete the table. The first row is done for you. Write the fraction in its simplest form.', marks: 3, space: 0, line: false, diagram: tab(false), ad: tab(true), a: `${fr(n, m)} = ${dec(h)} = ${h}% and ${p}% = ${fr(...low)}`, w: [['B1', `${fr(n, m)} = ${fr(h, 100)} = ${dec(h)}`], ['B1', `${h}%`], ['B1', `${p}% = ${fr(p, 100)} = ${fr(...low)}`]], note: 'Follow through for the percentage from their decimal.' },
      { t: ['5.06.11'], q: `Three of these are equal. Write down the one that is **not** equal to the others.\n\n${r.shuffle([odd.v, ...odd.all]).join('\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0 ')}`, marks: 1, space: 0, a: odd.v, note: `The others are all equal to ${t}0%, but ${why}.` },
    ] };
  });

  RS.paperQ('E03', 'order-the-list', (r) => {
    const pick = () => {
      const a = r.pick([[1, 4], [3, 4], [2, 5], [3, 5], [4, 5]]), m = r.pick([20, 25]), b = [r.int(3, m - 2), m], d = r.int(2, 8), p = r.int(21, 89);
      return [{ s: fr(...a), v: (100 * a[0]) / a[1] }, { s: fr(...b), v: (100 * b[0]) / b[1], b }, { s: `0.${d}`, v: 10 * d }, { s: `${p}%`, v: p }];
    };
    const list = until(pick, (l) => { const v = l.map((x) => x.v).sort((a, b) => a - b); return F.gcd(...l[1].b) === 1 && new Set(v).size === 4 && v[3] - v[0] < 26 && v[1] - v[0] > 2 && v[3] - v[2] > 1 && l[3].v % 5 !== 0; });
    const up = list.slice().sort((a, b) => a.v - b.v), shown = until(() => r.shuffle(list), (l) => l.some((x, i) => i && x.v < l[i - 1].v) && l.some((x, i) => i && x.v > l[i - 1].v)), [n, m] = list[1].b;
    const mid = Math.floor((up[0].v + up[1].v) / 2), gap = '\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0 ';
    return { q: `Here are four numbers.\n\n${shown.map((x) => x.s).join(gap)}`, parts: [
      { t: ['5.06.11'], own: true, q: `Write ${fr(n, m)} as a percentage.`, marks: 1, space: 0, a: `${list[1].v}%`, w: [['B1', `${fr(n, m)} = ${fr(list[1].v, 100)}`]] },
      { t: ['5.06.11', '5.06.13'], q: 'Write the four numbers in order. Start with the smallest.', marks: 2, space: 18, line: false, a: up.map((x) => x.s).join(',   '), w: [['M1', `At least three written in the same form, such as ${up.map((x) => x.v + '%').join(', ')}`], ['A1', 'All four in the right order']], note: 'Accept the percentages or decimals written in the right order. Give M1 for a correct list from largest to smallest.' },
      { t: ['5.06.13', '5.06.02'], needs: [1], q: 'Write down a **decimal** that is between the two smallest numbers in your list.', marks: 1, space: 0, a: `Any decimal between ${dec(up[0].v)} and ${dec(up[1].v)}, such as ${dec(mid)}`, note: 'Follow through from the two smallest numbers in their list.' },
    ] };
  });

  RS.paperQ('E03', 'shaded-squares', (r) => {
    const [cols, rows, k, T] = until(() => { const [c, w] = r.pick([[5, 4], [8, 5], [10, 4]]); return [c, w, r.int(4, 22), r.pick([70, 75, 80, 90])]; }, ([c, w, x, t]) => { const n = c * w, y = (n * t) / 100; return (x * 100) % n === 0 && F.gcd(x, n) > 1 && x < n * 0.6 && Number.isInteger(y) && y - x > 3 && y - x !== x && 100 - (100 * x) / n !== t && x * 2 !== n; });
    const n = cols * rows, need = (n * T) / 100, on = new Set(r.shuffle(Array.from({ length: n }, (_, i) => i)).slice(0, k)), pc = (100 * k) / n, s = cols > 5 ? 6 : 7.5, g = F.gcd(k, n);
    const grid = { w: cols * s + 1, h: rows * s + 1, draw(d) { for (let i = 0; i < n; i++) box(d, 0.5 + (i % cols) * s, 0.5 + Math.floor(i / cols) * s, s, s, { w: 0.3, fill: on.has(i) ? [128, 156, 184] : [255, 255, 255] }); } };
    return { q: `This grid has ${n} equal squares. Some of them are shaded.`, diagram: grid, side: true, parts: [
      { t: ['5.04.03'], q: 'What fraction of the grid is shaded? Give your answer in its simplest form.', marks: 1, space: 0, a: fr(k / g, n / g), w: [['B1', `${fr(k, n)} = ${fr(k / g, n / g)}`]] },
      { t: ['5.06.10', '5.06.11'], q: 'What percentage of the grid is **not** shaded?', marks: 1, space: 0, a: `${100 - pc}%`, w: [['B1', `${fr(n - k, n)} = ${fr(100 - pc, 100)}`]], note: 'If they have miscounted the shaded squares, follow through from their number.' },
      { t: ['5.06.13'], q: `How many **more** squares must be shaded so that ${dec(T)} of the grid is shaded?`, marks: 2, space: 20, a: String(need - k), w: [['M1', `${dec(T)} = ${F.frac(T, 100)} and ${F.frac(T, 100)} of ${n} = ${need}`], ['A1', `${need} ${M} ${k} = ${need - k}`]], note: 'If they have miscounted the shaded squares, follow through from their number.' },
    ] };
  });

  /* ---------- E04 order of operations (3) ---------- */
  RS.paperQ('E04', 'two-to-work-out', (r) => {
    const [a, b, c] = until(() => [r.int(24, 48), r.int(3, 6), r.int(3, 6)], (v) => v[1] !== v[2] && v[0] - v[1] * v[2] > 3 && v[0] % 10);
    const [p, q, k, m] = until(() => [r.int(2, 7), r.int(2, 7), r.int(4, 9), r.int(3, 7)], ([x, y, z, w]) => x !== y && x + y > 5 && x + y < 13 && z !== w && z !== x + y && ((x + y) * z) % x !== 0 && z + w * w !== a - b * c);
    const n = (p + q) * k;
    return { q: 'Work out', cols: 2, parts: [
      { t: ['5.11.01', '6.02.01'], q: `${a} ${M} ${b} × ${c}`, marks: 1, space: 22, a: String(a - b * c), w: [['B1', `${a} ${M} ${b * c}`]], note: `${(a - b) * c} comes from subtracting first and gets no mark.` },
      { t: ['5.11.01', '6.02.01'], q: `${n} ÷ (${p} + ${q}) + ${m}^2`, marks: 2, space: 22, a: String(k + m * m), w: [['M1', `${n} ÷ ${p + q} = ${k} or ${m}^2 = ${m * m}`], ['A1', `${k} + ${m * m} = ${k + m * m}`]] },
    ] };
  });

  /** every answer you can make from nums and ops by putting in one pair of brackets: [from, to, value] */
  const calc = (s) => Function('return ' + s)();
  const brackets = (nums, ops) => { const out = []; for (let i = 0; i < nums.length; i++) for (let j = i + 1; j < nums.length; j++) if (j - i < nums.length - 1) out.push([i, j, calc(nums.map((v, k) => (k ? ops[k - 1] : '') + (k === i ? '(' : '') + v + (k === j ? ')' : '')).join(''))]); return out; };
  const show = (nums, ops, i = -1, j = -1) => nums.map((v, k) => (k ? ` ${{ '*': '×', '/': '÷', '-': M, '+': '+' }[ops[k - 1]]} ` : '') + (k === i ? '(' : '') + v + (k === j ? ')' : '')).join('');

  /** wide gaps, so there is room to write brackets */
  const wide = (s) => s.replace(/ /g, '\u00a0\u00a0\u00a0');

  RS.paperQ('E04', 'put-in-brackets', (r) => {
    const one = until(() => { const nums = [r.int(3, 9), r.int(2, 9), r.int(3, 9)], ops = ['+', '*']; return { nums, ops, v: (nums[0] + nums[1]) * nums[2] }; }, (o) => new Set(o.nums).size === 3 && o.v < 100);
    const two = until(() => { const nums = [r.int(4, 9), r.int(6, 12), r.int(2, 9), r.int(2, 9)], ops = ['*', '-', '+'], [i, j] = r.pick([[1, 2], [2, 3]]); return { nums, ops, i, j, all: brackets(nums, ops) }; }, (o) => {
      o.v = o.all.find((x) => x[0] === o.i && x[1] === o.j)[2];
      return new Set(o.nums).size === 4 && o.nums[1] - o.nums[2] > 1 && o.v > 5 && o.v !== one.v && o.v !== calc(o.nums.map((n, k) => (k ? o.ops[k - 1] : '') + n).join('')) && o.all.filter((x) => x[2] === o.v).length === 1;
    });
    const [a, b, k] = until(() => [r.int(25, 60), r.int(3, 9), r.int(4, 9)], ([x, y, z]) => y !== z && x - y * z > 2 && x - y * z !== y && x % 10), S = show(two.nums, two.ops, two.i, two.j), [w, x, y, z] = two.nums;
    return { parts: [
      { t: ['5.11.02'], q: `Put in one pair of brackets to make this correct.\n\n${wide(`${show(one.nums, one.ops)} = ${one.v}`)}`, marks: 1, space: 0, line: false, a: `${show(one.nums, one.ops, 0, 1)} = ${one.v}`, w: [['B1', `${one.nums[0] + one.nums[1]} × ${one.nums[2]} = ${one.v}`]] },
      { t: ['5.11.02'], q: `Put in one pair of brackets to make this correct.\n\n${wide(`${show(two.nums, two.ops)} = ${two.v}`)}`, marks: 1, space: 0, line: false, a: `${S} = ${two.v}`, w: [['B1', two.i === 1 ? `${w} × ${x - y} + ${z} = ${w * (x - y)} + ${z}` : `${w * x} ${M} ${y + z}`]] },
      { t: ['5.11.01', '6.02.01'], own: true, q: `Write the missing number.   ${a} ${M} ${GAP} × ${k} = ${a - b * k}`, marks: 1, space: 0, line: false, a: String(b), w: [['B1', `${a} ${M} ${a - b * k} = ${b * k} and ${b * k} ÷ ${k} = ${b}`]] },
    ] };
  });

  RS.paperQ('E04', 'ribbon-left', (r) => {
    const name = r.name(), [L, x, a, y, b] = until(() => [r.pick([80, 100]), r.int(2, 5), r.int(6, 12), r.int(2, 5), r.int(6, 12)], ([l, p, q, s, t]) => new Set([p, q, s, t]).size === 4 && q % 10 && t % 10 && l - p * q - s * t > 8 && l - p * q - s * t < 50 && p * q !== s * t);
    const good = `${L} ${M} (${x} × ${a} + ${y} × ${b})`, bad = `${L} ${M} ${x} × ${a} + ${y} × ${b}`, daft = `(${L} ${M} ${x}) × ${a} + ${y} × ${b}`, o = r.shuffle([good, bad, daft]), at = (s) => 'ABC'[o.indexOf(s)], v1 = L - x * a - y * b, v2 = L - x * a + y * b;
    return { q: `${name} has ${L} cm of ribbon. ${name} cuts off ${x} pieces that are ${a} cm long and ${y} pieces that are ${b} cm long.\nHere are three calculations.\n\n${o.map((s, i) => `**${'ABC'[i]}**\u00a0\u00a0 ${s.replace(/ /g, '\u00a0')}`).join('\n')}`, parts: [
      { t: ['5.11.02', '5.11.01'], q: 'Which calculation gives the length of ribbon that is left? Write the letter.', marks: 1, space: 0, a: at(good), note: `The brackets make sure that both sets of pieces are taken away from ${L} cm.` },
      { t: ['5.11.02', '5.11.01'], q: 'How much ribbon is left?', marks: 1, space: 18, unit: 'cm', a: `${v1} cm`, w: [['B1', `${L} ${M} (${x * a} + ${y * b}) = ${L} ${M} ${x * a + y * b}`]] },
      { t: ['5.11.01', '6.02.01'], q: `Work out the value of calculation ${at(bad)}.`, marks: 1, space: 18, a: String(v2), w: [['B1', `${L} ${M} ${x * a} + ${y * b} = ${L - x * a} + ${y * b}`]] },
    ] };
  });

  /* ---------- E05 calculating with fractions (4) ---------- */
  RS.paperQ('E05', 'three-fraction-sums', (r) => {
    const [a, b, k, c] = until(() => { const q = r.int(3, 6), z = r.int(2, 3); return [r.int(1, q - 1), q, z, r.int(1, q * z - 1)]; }, ([p, q, z, s]) => F.gcd(p, q) === 1 && F.gcd(s, q * z) === 1 && p * z + s < q * z && F.gcd(p * z + s, q * z) === 1), D = b * k;
    const [p, q, m] = until(() => { const y = r.int(3, 9); return [r.int(2, y - 1), y, r.int(2, 6)]; }, ([x, y, z]) => F.gcd(x, y) === 1 && F.gcd(x, z) === 1 && y !== b && y * z < 50);
    const [w1, n1, d1, w2, n2, d2] = until(() => { const [d, e] = r.shuffle(r.pick([[2, 3], [3, 4], [3, 5], [4, 5], [2, 5]])); return [r.int(3, 6), r.int(1, d - 1), d, r.int(1, 3), r.int(1, e - 1), e]; }, ([x, n, d, y, s, e]) => F.gcd(n, d) === 1 && F.gcd(s, e) === 1 && n * e < s * d && x - y > 1);
    const E = d1 * d2, t1 = (w1 * d1 + n1) * d2, t2 = (w2 * d2 + n2) * d1;
    return { q: 'Work out', cols: 2, parts: [
      { t: ['5.10.02'], q: `${fr(a, b)} + ${fr(c, D)}`, marks: 1, space: 22, a: fr(a * k + c, D), w: [['B1', `${fr(a * k, D)} + ${fr(c, D)}`]] },
      { t: ['5.10.05'], q: `${fr(p, q)} ÷ ${m}`, marks: 1, space: 22, a: fr(p, q * m), w: [['B1', `${fr(p, q)} × ${fr(1, m)}`]] },
      { t: ['5.10.02'], full: true, q: `${w1}${fr(n1, d1)} ${M} ${w2}${fr(n2, d2)}\nGive your answer as a mixed number.`, marks: 2, space: 28, a: F.mixed(t1 - t2, E), w: [['M1', `${w1}${fr(n1 * d2, E)} ${M} ${w2}${fr(n2 * d1, E)} or ${fr(t1, E)} ${M} ${fr(t2, E)}`], ['A1', `${fr(t1 - t2, E)} = ${F.mixed(t1 - t2, E)}`]] },
    ] };
  });

  RS.paperQ('E05', 'round-the-lake', (r) => {
    const name = r.name(), who = r.pick(['a café', 'a bridge', 'a playground', 'a boathouse']);
    const [w, n1, d1, n2, d2] = until(() => { const [d, e] = r.shuffle(r.pick([[3, 4], [2, 3], [4, 5], [2, 5], [3, 5]])); return [r.int(1, 3), r.int(1, d - 1), d, r.int(1, e - 1), e]; }, ([, n, d, m, e]) => F.gcd(n, d) === 1 && F.gcd(m, e) === 1 && n * e + m * d > d * e);
    const [ln, ld, T] = until(() => { const [x, y] = r.pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5]]); return [x, y, r.int(3, 9)]; }, ([x, y, t]) => t % x === 0 && !(x === n2 && y === d2) && !(x === n1 && y === d1) && (t * y) / x < 16);
    const E = d1 * d2, top = n1 * d2 + n2 * d1, laps = (T * ld) / ln;
    return { parts: [
      { t: ['5.10.02'], q: `${name} walks ${w}${fr(n1, d1)} km to a lake and then ${fr(n2, d2)} km to ${who}. How far does ${name} walk altogether? Give your answer as a mixed number.`, marks: 2, space: 28, unit: 'km', a: `${F.mixed(w * E + top, E)} km`, w: [['M1', `${w}${fr(n1 * d2, E)} + ${fr(n2 * d1, E)}`], ['A1', `${w}${fr(top, E)} = ${F.mixed(w * E + top, E)}`]], note: `Also accept ${fr((w * d1 + n1) * d2, E)} + ${fr(n2 * d1, E)} for M1.` },
      { t: ['5.10.06'], own: true, q: `The path around a different lake is ${fr(ln, ld)} km long. ${name} wants to run exactly ${T} km. How many times must ${name} run around it?`, marks: 2, space: 26, a: `${laps} times`, w: [['M1', `${T} ÷ ${fr(ln, ld)} = ${T} × ${fr(ld, ln)}, or counts up in steps of ${fr(ln, ld)} km`], ['A1', `${T * ld} ÷ ${ln} = ${laps}`]] },
    ] };
  });

  RS.paperQ('E05', 'mistake-and-missing', (r) => {
    const name = r.name(), [n1, d1, n2, d2] = until(() => { const [d, e] = r.shuffle(r.pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6], [2, 7], [3, 7]])); return [r.int(1, d - 1), d, r.int(1, e - 1), e]; }, ([a, b, c, d]) => F.gcd(a, b) === 1 && F.gcd(c, d) === 1 && a * d + c * b < b * d), E = d1 * d2;
    const [a, b, p, q] = until(() => { const y = r.int(3, 8), z = r.int(3, 9); return [r.int(2, y - 1), y, r.int(1, z - 1), z]; }, ([x, y, s, z]) => F.gcd(x, y) === 1 && F.gcd(s, z) === 1 && y !== z && (y * z) / F.gcd(x * s, y * z) <= 30 && s * d1 * d2 !== z * (n1 * d2 + n2 * d1) && !(x === n1 && y === d1) && !(x === n2 && y === d2));
    const g = F.gcd(a * p, b * q), c = (a * p) / g, d = (b * q) / g;
    return { parts: [
      { t: ['5.10.02'], q: `${name} writes   ${fr(n1, d1)} + ${fr(n2, d2)} = ${fr(n1 + n2, d1 + d2)}\nWhat has ${name} done wrong?`, marks: 1, space: 14, line: false, a: `${name} added the tops and added the bottoms. The fractions must be changed to the same denominator first.`, note: 'Accept either sentence, or any words that mean the same.' },
      { t: ['5.10.02'], own: true, q: `Work out the correct answer to ${fr(n1, d1)} + ${fr(n2, d2)}`, marks: 1, space: 20, a: fr(n1 * d2 + n2 * d1, E), w: [['B1', `${fr(n1 * d2, E)} + ${fr(n2 * d1, E)}`]] },
      { t: ['5.10.06'], q: `Work out the missing fraction. Give your answer in its simplest form.\n\n${fr(a, b)} × ${GAP} = ${fr(c, d)}`, marks: 2, space: 24, a: fr(p, q), w: [['M1', `${fr(c, d)} ÷ ${fr(a, b)} = ${fr(c, d)} × ${fr(b, a)}`], ['A1', `${fr(c * b, d * a)}${F.gcd(c * b, d * a) > 1 ? ` = ${fr(p, q)}` : ''}`]], note: g === 1 ? `Also accept working with the tops and the bottoms: ${a} × ${p} = ${c} and ${b} × ${q} = ${d}.` : `Also accept ${fr(c, d)} = ${fr(a * p, b * q)}, then the tops and the bottoms: ${a} × ${p} = ${a * p} and ${b} × ${q} = ${b * q}.` },
    ] };
  });
})();
