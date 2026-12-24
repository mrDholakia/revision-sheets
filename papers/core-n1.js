/* Unstuck. Copyright (c) 2026 Mr Dholakia. All rights reserved. See LICENSE. */
/* Practice paper questions: number, slots N01 to N06. */
(function () {
  const RS = window.RS, F = RS.fmt, { RED } = RS.PK, M = F.MINUS;

  /** a decimal from a whole number of tenths, hundredths...: D(437, 2) = 4.37 */
  const D = (v, dp) => F.n(v / 10 ** dp);
  const money = (pence) => (pence % 100 ? F.money(pence / 100) : '£' + pence / 100);
  /** repeats make() until ok(value) is true */
  const until = (make, ok) => { let v, n = 0; do { v = make(); } while (!ok(v) && ++n < 5000); return v; };
  /** a fraction as written, not simplified */
  const raw = (n, d) => `{${n}|${d}}`;
  /** a / b in lowest terms, shown first unsimplified when that is different */
  const finish = (n, d) => { const m = F.mixed(n, d); return raw(n, d) === m ? m : `${raw(n, d)} = ${m}`; };
  /** a proper fraction in lowest terms with a bottom number from the list */
  const proper = (r, dens) => until(() => { const d = r.pick(dens); return [r.int(1, d - 1), d]; }, ([n, d]) => F.gcd(n, d) === 1);
  const mix = (w, [n, d]) => [w * d + n, d];

  /** a number line. ticks small gaps from lo in steps of st; a label every k ticks; arrows: [[letter, value, colour]] */
  const numberLine = ({ lo, st, ticks, k, dp = 1, arrows = [], gap = 6 }) => {
    const x0 = 8, w = ticks * gap + 16, X = (v) => x0 + ((v - lo) / st) * gap, y = 13;
    return { w, h: 21, draw(d) {
      d.line(x0 - 4, y, x0 + ticks * gap + 4, y, { w: 0.4 });
      for (let i = 0; i <= ticks; i++) {
        const big = i % k === 0, x = x0 + i * gap; d.line(x, y - (big ? 2.4 : 1.5), x, y + (big ? 2.4 : 1.5), { w: big ? 0.4 : 0.25 });
        if (big) d.text(F.n(+(lo + i * st).toFixed(dp)), x, y + 5, { size: 9 });
      }
      for (const [name, v, color] of arrows) {
        const x = X(v); d.line(x, 5, x, y - 3.2, { color, w: 0.4 }); d.poly([[x, y - 2.6], [x - 1, y - 4.6], [x + 1, y - 4.6]], { fill: color || [40, 48, 64], color, w: 0.1 }); d.text(name, x, 2.5, { size: 9.5, bold: true, color });
      }
    } };
  };

  /* ---------- N01 place value, ordering and number lines ---------- */
  RS.paperQ('N01', 'digit-order-arrows', (r) => {
    const digs = r.shuffle([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 5), at = r.int(2, 4), names = ['', '', 'tenths', 'hundredths', 'thousandths'];
    const num = `${digs[0]}${digs[1]}.${digs[2]}${digs[3]}${digs[4]}`, p = at - 1;
    const w = r.int(0, 6), [x, y] = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 2);
    const ns = [100 * x, 100 * x + 10 * y, 100 * x + y, 100 * y, 10 * y + x].map((v) => 1000 * w + v), up = ns.slice().sort((a, b) => a - b);
    const lo = r.int(2, 38), k = r.pick([5, 10]), st = 0.1 / k, u = 100 / k / 10, a = r.int(1, k - 2), b = r.int(k + 1, 2 * k - 1);
    const A = lo * 10 + a * u, B = lo * 10 + b * u;
    return { parts: [
      { t: ['6.13.02', '5.06.01'], q: `Write down the value of the digit ${digs[at]} in ${num}`, marks: 1, space: 0, a: `${digs[at]} ${names[at]} (or ${D(digs[at], p)} or {${digs[at]}|${10 ** p}})` },
      { t: ['5.06.02'], q: `Write these numbers in order. Start with the smallest.\n${r.shuffle(ns).map((v) => D(v, 3)).join(',   ')}`, marks: 2, a: up.map((v) => D(v, 3)).join(',  '), line: false, w: [['M1', `Compare with three decimal places: ${up.map((v) => (v / 1000).toFixed(3)).join(', ')}`], ['A1', 'All five in order']], note: 'Give M1 if only one number is in the wrong place, or if the order is reversed.' },
      { t: ['5.06.08', '6.01.05'], q: 'Write down the numbers that arrows A and B point to.', marks: 2, space: 0, lines: ['A =', 'B ='], diagram: numberLine({ lo: lo / 10, st, ticks: 2 * k, k, gap: k === 5 ? 11 : 6, arrows: [['A', A / 100], ['B', B / 100]] }), a: `A = ${D(A, 2)}, B = ${D(B, 2)}`, w: [['B1', `One small gap is 0.1 ÷ ${k} = ${D(u, 2)}, so A = ${D(A, 2)}`], ['B1', `B = ${D(B, 2)}`]] },
    ] };
  });

  RS.paperQ('N01', 'expand-compare', (r) => {
    const [T, U, a, b] = r.shuffle([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4), zero = r.pick([1, 2]);
    // zero is the decimal place that holds a 0
    const p1 = zero === 1 ? 2 : 1, num = zero === 1 ? `${T}${U}.0${a}${b}` : `${T}${U}.${a}0${b}`, full = [String(10 * T), String(U), D(a, p1), D(b, 3)];
    const hide = r.pick([[1, 3], [0, 3], [1, 2], [2, 3]]), box = (d, x, y, w = 13) => d.poly([[x - w / 2, y - 4], [x + w / 2, y - 4], [x + w / 2, y + 4], [x - w / 2, y + 4]], { w: 0.35 });
    const x = r.int(3, 9), y1 = r.int(1, 8), eq = r.pick([[3, 4, '0.75'], [2, 5, '0.4'], [4, 5, '0.8'], [1, 4, '25%'], [3, 5, '60%'], [7, 10, '70%'], [1, 5, '20%'], [3, 20, '0.15']]);
    const n1 = r.int(3, 8), n2 = r.int(1, 2), pc = r.int(2, 9), t = r.pick([1, 2]);
    const rows = r.shuffle([
      r.chance(0.5) ? [D(x, 1), '>', D(10 * (x - 1) + y1, 2)] : [D(10 * (x - 1) + y1, 2), '<', D(x, 1)],
      [raw(eq[0], eq[1]), '=', eq[2]],
      t === 1 ? [F.n(-n1), '<', F.n(-n2)] : [`${pc}%`, '<', D(pc, 1)],
    ]);
    return { parts: [
      { t: ['6.13.02', '5.06.01'], q: `Fill in the two missing numbers.`, marks: 2, space: 0, diagram: { w: 122, h: 11, draw(d) {
        d.text(num, 9, 5.5, { size: 10.5 }); d.text('=', 21, 5.5, { size: 10.5 });
        full.forEach((v, i) => { const cx = 33 + i * 26; if (hide.includes(i)) box(d, cx, 5.5, 17); else d.text(v, cx, 5.5, { size: 10.5 }); if (i < 3) d.text('+', cx + 13, 5.5, { size: 10.5 }); });
      } }, a: `${num} = ${full.join(' + ')}, so the missing numbers are ${full[hide[0]]} and ${full[hide[1]]}`, w: [['B1', full[hide[0]]], ['B1', full[hide[1]]]], note: 'Accept equivalent fractions, such as {3|100} for 0.03.' },
      { t: ['7.01.01', '5.06.02'], q: 'Write <, > or = in each box to make a correct statement.', marks: 3, space: 0, diagram: { w: 150, h: 13, draw(d) {
        rows.forEach(([l, , rr], i) => { const cx = 25 + i * 50; box(d, cx, 6.5, 9); d.text(l, cx - 7, 6.5, { size: 10.5, align: 'right' }); d.text(rr, cx + 7, 6.5, { size: 10.5, align: 'left' }); });
      } }, a: rows.map((q) => q.join(' ')).join(',   '), w: rows.map((q) => ['B1', q.join(' ')]) },
    ] };
  });

  RS.paperQ('N01', 'halfway-mix-mark', (r) => {
    const lo = 10 * r.int(12, 89), g = r.int(2, 4);
    const [n, d] = r.pick([[2, 5], [3, 4], [3, 5], [7, 10], [3, 20], [7, 20], [9, 20], [1, 4], [4, 5], [3, 10]]), f = (100 * n) / d, s = r.sign(), k1 = r.int(1, 4), k2 = r.int(1, 4), s2 = r.sign();
    const list = [[f, `{${n}|${d}}`, `${F.n(f / 100)}`], [f + s * k1, `${f + s * k1}%`], [f - s * k2, D(f - s * k2, 2)], [f + s2 * 0.5, D(10 * f + 5 * s2, 3)]], up = list.slice().sort((a, b) => a[0] - b[0]);
    const a = -r.int(2, 9), bn = r.int(1, 4), cn = r.pick([[1, 2], [1, 5], [2, 5], [3, 5], [4, 5]]), c = 10 + (10 * cn[0]) / cn[1];
    const items = r.shuffle([[D(a, 1), a], [`{${bn}|5}`, 2 * bn], [`1{${cn[0]}|${cn[1]}}`, c]]).map((q, i) => ['ABC'[i], ...q]);
    const line = (arrows) => numberLine({ lo: -1, st: 0.1, ticks: 30, k: 10, dp: 0, gap: 4.6, arrows });
    return { parts: [
      { t: ['5.06.02'], q: `Write down the number that is halfway between ${D(lo, 2)} and ${D(lo + 2 * g, 2)}`, marks: 1, space: 0, a: D(lo + g, 2) },
      { t: ['7.01.01', '5.06.11'], q: `Write these in order. Start with the smallest.\n${r.shuffle(list).map((q) => q[1]).join(',   ')}`, marks: 2, line: false, a: up.map((q) => q[1]).join(',  '), w: [['M1', `Write them all as decimals: ${up.map((q) => D(Math.round(q[0] * 10), 3)).join(', ')}`], ['A1', 'All four in order']], note: 'Give M1 if at least two are changed correctly to the same form.' },
      { t: ['5.06.08', '5.06.11'], q: `Draw and label an arrow to show the position of each number.\n${items.map(([l, t]) => `**${l}** = ${t}`).join(',      ')}`, marks: 2, space: 0, diagram: line([]), ad: line(items.map(([l, , v]) => [l, v / 10, RED])), a: items.map(([l, , v]) => `${l} at ${D(v, 1)}`).join(',  '), w: [['B1', 'Two arrows in the right place'], ['B1', 'All three arrows in the right place']] },
    ] };
  });

  /* ---------- N02 written calculations with decimals ---------- */
  RS.paperQ('N02', 'column-long-short', (r) => {
    const a = until(() => [r.int(101, 199), r.int(214, 889)], ([p, q]) => p % 10 && q % 10 && q % 100 > (p % 10) * 10);
    const [p, q] = until(() => [r.int(23, 68), r.int(23, 69)], ([x, y]) => x % 10 && y % 10 && (x * y) % 10 && x !== y);
    const d = r.int(3, 9), ans = until(() => r.int(112, 189), (v) => v % 10 && (v * d) % 10);
    return { q: 'Work out', cols: 2, parts: [
      { t: ['7.05.11', '6.03.02'], q: `${D(a[0], 1)} ${M} ${D(a[1], 2)}`, marks: 2, space: 30, a: D(10 * a[0] - a[1], 2), w: [['M1', `Line up the decimal points: ${(a[0] / 10).toFixed(2)} ${M} ${D(a[1], 2)}`], ['A1', D(10 * a[0] - a[1], 2)]] },
      { t: ['7.05.09', '6.03.03'], q: `${D(p, 1)} × ${D(q, 2)}`, marks: 2, space: 30, a: D(p * q, 3), w: [['M1', `${p} × ${q} = ${p * q}`], ['A1', `Three decimal places: ${D(p * q, 3)}`]] },
      { t: ['7.05.09'], full: true, q: `${D(ans * d, 2)} ÷ ${D(d, 1)}`, marks: 2, space: 25, a: D(ans, 1), w: [['M1', `Multiply both by 10: ${D(ans * d, 1)} ÷ ${d}`], ['A1', D(ans, 1)]] },
    ] };
  });

  RS.paperQ('N02', 'whole-and-negative', (r) => {
    const w = 10 * r.int(2, 6), s = until(() => r.int(312, 989), (v) => v % 10);
    const b = r.int(3, 9), c = until(() => r.int(23, 98), (v) => v % 10 && (v * b) % 10);
    const d = r.pick([11, 12, 12]), ans = until(() => r.int(32, 98), (v) => v % 10 && (v * d) % 10);
    return { q: 'Work out', cols: 2, parts: [
      { t: ['7.05.11', '6.03.02'], q: `${w} ${M} ${D(s, 2)}`, marks: 2, space: 28, a: D(100 * w - s, 2), w: [['M1', `${w}.00 ${M} ${D(s, 2)}`], ['A1', D(100 * w - s, 2)]] },
      { t: ['7.05.01', '7.05.09'], q: `${M}${D(c, 1)} × ${D(b, 1)}`, marks: 2, space: 28, a: D(-c * b, 2), w: [['M1', `${c} × ${b} = ${c * b}`], ['A1', `Two decimal places, and negative × positive is negative: ${D(-c * b, 2)}`]] },
      { t: ['7.05.01', '7.05.09'], full: true, q: `${M}${D(ans * d, 2)} ÷ (${M}${D(d, 1)})`, marks: 2, space: 25, a: D(ans, 1), w: [['M1', `${D(ans * d, 1)} ÷ ${d}`], ['A1', `Negative ÷ negative is positive: ${D(ans, 1)}`]] },
    ] };
  });

  RS.paperQ('N02', 'school-fair', (r) => {
    const a = r.int(65, 98), b = until(() => r.int(215, 489), (v) => v % 10 && v % 100 > (a % 10) * 10);
    const kp = until(() => 50 * r.int(13, 25), (v) => v % 100), k = r.int(3, 8), each = until(() => r.int(115, 385), (v) => v % 10), n = r.int(6, 9), name = r.name();
    return { q: `${name} is getting things ready for a school fair.`, parts: [
      { t: ['7.05.11', '6.03.02'], q: `${name} has ${D(a, 1)} m of bunting and cuts off ${D(b, 2)} m for a stall. How much bunting is left?`, marks: 2, unit: 'm', space: 24, a: `${D(10 * a - b, 2)} m`, w: [['M1', `${(a / 10).toFixed(2)} ${M} ${D(b, 2)}`], ['A1', `${D(10 * a - b, 2)} m`]] },
      { t: ['7.05.09', '6.03.03'], q: `Fudge costs ${money(kp)} for 1 kg. How much does ${D(k, 1)} kg of fudge cost?`, marks: 2, space: 24, a: F.money((kp * k) / 1000), w: [['M1', `${D(kp / 10, 1)} × ${D(k, 1)}`], ['A1', F.money((kp * k) / 1000)]] },
      { t: ['7.05.09', '6.03.04'], q: `${n} identical prizes cost ${money(each * n)} altogether. How much does one prize cost?`, marks: 2, space: 24, a: F.money(each / 100), w: [['M1', `${money(each * n)} ÷ ${n}`], ['A1', F.money(each / 100)]] },
    ] };
  });

  /* ---------- N03 using a given fact ---------- */
  const factPair = (r, even) => until(() => [r.int(23, 48), r.int(14, 38)], ([p, q]) => p % 10 && q % 10 && q % 10 !== 9 && p % 10 !== 9 && Math.abs(p - q) > 2 && (p * q) % 10 && (!even || q % 2 === 0));

  RS.paperQ('N03', 'product-fact', (r) => {
    const [p, q] = factPair(r), N = p * q, up = r.chance(0.5);
    return { q: `You are told that ${p} × ${q} = ${N}\nUse this fact to work out`, cols: 2, parts: [
      { t: ['7.05.09', '5.06.09'], q: `${D(p, 1)} × ${q}`, marks: 1, space: 0, a: D(N, 1), w: [['B1', `One number is 10 times smaller: ${N} ÷ 10`]] },
      { t: ['7.05.09', '5.06.09'], q: up ? `${p * 100} × ${D(q, 1)}` : `${D(p, 1)} × ${D(q, 1)}`, marks: 1, space: 0, a: up ? F.n(N * 10) : D(N, 2), w: [['B1', up ? `Multiply by 100, then divide by 10: ${N} × 10` : `Both numbers are 10 times smaller: ${N} ÷ 100`]] },
      { t: ['7.05.09'], q: `${N} ÷ ${D(q, 1)}`, marks: 1, space: 0, a: F.n(p * 10), w: [['B1', `${N} ÷ ${q} = ${p}, and the divisor is 10 times smaller: ${p} × 10`]] },
      { t: ['5.02.06'], q: `${p} × ${q + 1}`, marks: 1, space: 0, a: F.n(N + p), w: [['B1', `One more ${p}: ${N} + ${p}`]] },
    ] };
  });

  RS.paperQ('N03', 'division-fact', (r) => {
    const [p, q] = factPair(r, true), N = p * q;
    return { q: `You are told that ${N} ÷ ${q} = ${p}\nUse this fact to answer these questions.`, cols: 2, parts: [
      { t: ['7.05.09', '5.06.09'], q: `Work out ${D(N, 2)} ÷ ${q}`, marks: 1, space: 0, a: D(p, 2), w: [['B1', `${p} ÷ 100`]] },
      { t: ['5.02.06'], q: `Work out ${N} ÷ ${q / 2}`, marks: 1, space: 0, a: F.n(2 * p), w: [['B1', `Half the divisor gives double the answer: ${p} × 2`]] },
      { t: ['5.02.06'], q: `Work out ${p} × ${q + 1}`, marks: 1, space: 0, a: F.n(N + p), w: [['B1', `${p} × ${q} = ${N}, then one more ${p}: ${N} + ${p}`]] },
      { t: ['7.05.09', '6.04.03'], q: `${q} × n = ${D(N, 1)}\nWhat is the value of n?`, marks: 1, space: 0, a: `n = ${D(p, 1)}`, w: [['B1', `${q} × ${p} = ${N}, so n is ${p} ÷ 10`]] },
    ] };
  });

  RS.paperQ('N03', 'ticket-costs', (r) => {
    const [p, q] = until(() => factPair(r), ([u]) => u % 10 !== 1), N = p * q, [thing, small] = r.pick([['theatre tickets', 'ice creams'], ['museum tickets', 'guide books'], ['concert tickets', 'programmes'], ['zoo tickets', 'hot drinks']]);
    return { q: `${p} ${thing} at £${q} each cost £${N} altogether.\nUse this fact to answer these questions. You do not need to do any long multiplication.`, parts: [
      { t: ['5.02.06'], q: `How much do ${2 * p} tickets cost at £${q} each?`, marks: 1, space: 0, a: `£${2 * N}`, w: [['B1', `Twice as many tickets: 2 × £${N}`]] },
      { t: ['5.02.06'], q: `How much do ${p - 1} tickets cost at £${q} each?`, marks: 1, space: 0, a: `£${N - q}`, w: [['B1', `One ticket fewer: £${N} ${M} £${q}`]] },
      { t: ['7.05.09', '5.06.09'], q: `How much do ${p} ${small} cost at ${F.money(q / 10)} each?`, marks: 1, space: 0, a: F.money(N / 10), w: [['B1', `The price is 10 times smaller: £${N} ÷ 10`]] },
      { t: ['7.05.09', '5.06.09'], q: `How many ${small} at ${F.money(q / 10)} each can you buy with £${N}?`, marks: 1, space: 0, a: F.n(10 * p), w: [['B1', `£${N} buys ${p} things at £${q}, so it buys 10 times as many at ${F.money(q / 10)}`]] },
    ] };
  });

  /* ---------- N04 order of operations ---------- */
  RS.paperQ('N04', 'three-steps', (r) => {
    const b = r.int(3, 6), c = r.int(4, 7), a = b * c + r.int(4, 15);
    const [s, dv] = r.pick([[6, 4], [6, 9], [6, 3], [8, 4], [8, 2], [9, 3], [10, 4], [10, 5], [12, 4], [12, 9]]), s1 = until(() => r.int(2, s - 2), (v) => v !== s - v);
    const p = r.int(3, 6), [k, m] = until(() => [r.int(3, 6), r.int(3, 9)], ([x, y]) => x * y > p * p && x !== p);
    return { q: 'Work out', cols: 2, parts: [
      { t: ['7.05.02', '5.11.01'], full: true, q: `${a} ${M} ${b} × ${c}`, marks: 1, space: 0, a: F.n(a - b * c), w: [['B1', `${a} ${M} ${b * c}`]] },
      { t: ['7.05.02', '6.02.01'], q: `(${s1} + ${s - s1})^2 ÷ ${dv}`, marks: 2, a: F.n((s * s) / dv), w: [['M1', `${s}^2 = ${s * s}`], ['A1', `${s * s} ÷ ${dv} = ${(s * s) / dv}`]] },
      { t: ['7.05.02', '6.02.01'], q: `(${M}${p})^2 ${M} ${k} × ${m}`, marks: 2, a: F.n(p * p - k * m), w: [['M1', `${p * p} ${M} ${k * m}`], ['A1', F.n(p * p - k * m)]], note: `(${M}${p})^2 is positive.` },
    ] };
  });

  RS.paperQ('N04', 'insert-brackets', (r) => {
    const c0 = r.int(3, 5), b0 = r.int(2, 4), a0 = r.int(3, 12);
    const a1 = r.int(2, 6), b1 = r.not(2, 7, [a1]), c1 = r.int(3, 6), d1 = r.int(1, c1 - 1);
    const [c2, d2] = r.pick([[4, 2], [6, 3], [6, 4], [8, 4], [5, 3]]), b2 = F.lcm(c2, c2 - d2) * r.int(2, 3), a2 = r.int(3, 9);
    const a3 = r.int(1, 4), b3 = r.not(2, 5, [a3]), c3 = r.int(2, 4);
    const rows = [[`${a1} + ${b1} × ${c1} ${M} ${d1}`, (a1 + b1) * c1 - d1, `(${a1} + ${b1}) × ${c1} ${M} ${d1}`], [`${a2} + ${b2} ÷ ${c2} ${M} ${d2}`, a2 + b2 / (c2 - d2), `${a2} + ${b2} ÷ (${c2} ${M} ${d2})`], [`${a3} + ${b3}^2 × ${c3}`, (a3 + b3 * b3) * c3, `(${a3} + ${b3}^2) × ${c3}`]];
    return { parts: [
      { t: ['7.05.02', '5.11.01'], q: `Work out ${a0} + ${b0} × ${c0}^2`, marks: 2, a: F.n(a0 + b0 * c0 * c0), w: [['M1', `${a0} + ${b0} × ${c0 * c0}`], ['A1', `${a0} + ${b0 * c0 * c0} = ${a0 + b0 * c0 * c0}`]] },
      { t: ['7.05.03', '5.11.02'], q: 'Put one pair of brackets in each calculation to make it correct.', marks: 3, space: 0, diagram: { w: 90, h: 31, draw(d) {
        rows.forEach(([t, v], i) => { const y = 5 + i * 10.5; d.text(t.replace(/ /g, '   '), 48, y, { size: 12, align: 'right' }); d.text(`=   ${v}`, 52, y, { size: 12, align: 'left' }); });
      } }, a: rows.map((q) => `${q[2]} = ${q[1]}`).join(',   '), w: rows.map((q) => ['B1', `${q[2]} = ${q[1]}`]) },
    ] };
  });

  RS.paperQ('N04', 'find-the-mistake', (r) => {
    const name = r.name();
    // no other single mistake may give the same wrong answer
    const [c, k, m, d] = until(() => { const y = r.int(2, 5); return [r.int(2, 5), y, y + r.int(3, 6), r.int(2, 9)]; }, ([u, v, w, z]) => u * w - v - z !== w - v + z && u * w - (u * v) / (u + z) !== w - v + z);
    const a = c * m, b = c * k, wrong = m - k + d, right = a - k + d;
    const x = r.int(3, 6), y = r.int(3, 8), z = until(() => r.int(4, 30), (v) => v !== x * y);
    const [p, q] = until(() => [r.int(2, 6), r.int(2, 5)], ([u, v]) => u !== v && u * v * v !== (u + v) ** 2), P = p * q * q, Q = (p + q) ** 2, big = P > Q ? `${p} × ${q}^2` : `(${p} + ${q})^2`;
    return { parts: [
      { t: ['7.05.02', '5.11.01'], pre: `${name} worked out ${a} ${M} ${b} ÷ ${c} + ${d} and got the answer ${wrong}. This is wrong.`, q: `Explain the mistake that ${name} made.`, marks: 1, space: 14, line: false, a: `${name} worked from left to right and did ${a} ${M} ${b} first. The division should be done first.`, note: 'Give the mark for any answer that says the division must be done before the subtraction.' },
      { t: ['7.05.02', '5.11.01'], q: `Work out the correct answer to ${a} ${M} ${b} ÷ ${c} + ${d}`, marks: 1, space: 0, a: F.n(right), w: [['B1', `${a} ${M} ${k} + ${d}`]] },
      { t: ['7.05.02', '7.03.01'], q: `Work out ${x} × (${M}${y}) + ${z}`, marks: 1, space: 0, a: F.n(z - x * y), w: [['B1', `${F.n(-x * y)} + ${z}`]] },
      { t: ['7.05.02', '6.02.01'], q: `Which is greater, ${p} × ${q}^2 or (${p} + ${q})^2? How much greater is it?`, marks: 2, a: `${big} is greater by ${Math.abs(P - Q)}`, line: false, w: [['M1', `${p} × ${q * q} = ${P} or ${p + q}^2 = ${Q}`], ['A1', `${Math.max(P, Q)} ${M} ${Math.min(P, Q)} = ${Math.abs(P - Q)}, so ${big} is greater by ${Math.abs(P - Q)}`]] },
    ] };
  });

  /* ---------- N05 fractions and percentages of amounts ---------- */
  const pctSteps = (p, amt, u = '') => { const t = Math.floor(p / 10), pieces = []; if (t) pieces.push(`${t * 10}% = ${u}${F.n((amt * t) / 10)}`); if (p % 10) pieces.push(`5% = ${u}${F.n(amt / 20)}`); return pieces.join(' and '); };

  RS.paperQ('N05', 'amounts-and-compare', (r) => {
    const [n, d] = until(() => { const e = r.int(6, 9); return [r.int(3, e - 1), e]; }, ([x, y]) => F.gcd(x, y) === 1), k = r.int(4, 12);
    const p = r.pick([15, 35, 45, 65]), A = 20 * r.int(4, 18);
    const [fn, fd, fa, q, B] = until(() => { const [x, y] = r.pick([[2, 5], [3, 5], [3, 4], [2, 3], [5, 6]]); return [x, y, y * r.int(8, 24), r.pick([15, 30, 40, 60, 70]), 20 * r.int(3, 9)]; }, ([x, y, z, w, b]) => { const g = Math.abs((z / y) * x - (w * b) / 100); return g >= 1 && g <= 6 && z !== b; });
    const V = (fa / fd) * fn, W = (q * B) / 100, win = V > W ? `{${fn}|${fd}} of ${fa}` : `${q}% of ${B}`;
    return { cols: 2, parts: [
      { t: ['5.04.05'], q: `Work out {${n}|${d}} of ${d * k}`, marks: 2, a: F.n(n * k), w: [['M1', `${d * k} ÷ ${d} = ${k}`], ['A1', `${k} × ${n} = ${n * k}`]] },
      { t: ['7.19.02', '5.06.12'], q: `Work out ${p}% of ${A}`, marks: 2, a: F.n((p * A) / 100), w: [['M1', pctSteps(p, A)], ['A1', F.n((p * A) / 100)]] },
      { t: ['5.06.13'], full: true, q: `Which is greater, {${fn}|${fd}} of ${fa} or ${q}% of ${B}? Show how you know.`, marks: 2, line: false, a: win, w: [['M1', `{${fn}|${fd}} of ${fa} = ${V} or ${q}% of ${B} = ${W}`], ['A1', `${V} and ${W}, so ${win} is greater`]], note: 'Do not give the A mark without both values.' },
    ] };
  });

  RS.paperQ('N05', 'two-shops', (r) => {
    const item = r.pick(['bike helmet', 'winter coat', 'tennis racket', 'pair of trainers', 'sleeping bag', 'skateboard']);
    const [n, d, k, p, B] = until(() => { const [x, y] = r.pick([[1, 3], [1, 4], [2, 5], [1, 5], [1, 6], [3, 10]]); return [x, y, r.int(6, 24), r.pick([15, 35, 45]), 20 * r.int(3, 6)]; },
      ([x, y, z, w, b]) => { const A = y * z, g = Math.abs(z * (y - x) - (b * (100 - w)) / 100); return A >= 48 && A <= 130 && A !== b && Math.abs(A - b) <= 25 && g >= 1 && g <= 9; });
    const A = d * k, SA = k * (d - n), off = (p * B) / 100, SB = B - off;
    return { q: `Two shops sell the same ${item}. Both shops have a sale.\n**Shop A:** normal price £${A}, now {${n}|${d}} off\n**Shop B:** normal price £${B}, now ${p}% off`, parts: [
      { t: ['5.04.05', '7.19.08'], q: 'Work out the sale price in Shop A.', marks: 2, a: `£${SA}`, w: [['M1', `£${A} ÷ ${d} = £${k}${n > 1 ? `, then £${k} × ${n} = £${k * n}` : ''}`], ['A1', `£${A} ${M} £${k * n} = £${SA}`]] },
      { t: ['7.19.08', '7.19.04'], q: 'Work out the sale price in Shop B.', marks: 3, a: `£${SB}`, w: [['M1', pctSteps(p, B, '£')], ['A1', `${p}% = £${off}`], ['B1', `£${B} ${M} £${off} = £${SB}`]], note: `Finding ${100 - p}% of £${B} is also a correct method. Give the B mark for taking their discount off £${B}.` },
      { t: ['5.06.13'], needs: [0, 1], q: 'Which shop is cheaper, and by how much?', marks: 1, space: 0, a: `Shop ${SA < SB ? 'A' : 'B'}, by £${Math.abs(SA - SB)}`, note: 'Follow through from their answers to the parts above.' },
    ] };
  });

  RS.paperQ('N05', 'find-the-whole', (r) => {
    const d = r.int(4, 9), k = r.int(6, 12), p = r.pick([3, 4, 6, 7, 8]), t = r.int(4, 9);
    const [club, kind] = r.pick([['swimming club', 'under 12'], ['chess club', 'in Year 7'], ['running club', 'over 40'], ['choir', 'new this year']]);
    const [fr, f, q] = r.pick([['{1|4}', 25, 30], ['{1|5}', 20, 45], ['{1|4}', 25, 40], ['{1|5}', 20, 15], ['{1|2}', 50, 15], ['{1|4}', 25, 10], ['{1|5}', 20, 35]]), L = 100 - f - q, u = r.int(2, 6), name = r.name(), g = f === 50 ? 'a present' : r.pick(['a book', 'a game', 'a present']);
    return { parts: [
      { t: ['5.04.05'], q: `{1|${d}} of a number is ${k}. What is the number?`, marks: 1, space: 0, a: F.n(d * k), w: [['B1', `${k} × ${d}`]] },
      { t: ['5.06.13'], q: `${10 * p}% of the members of a ${club} are ${kind}. There are ${p * t} members who are ${kind}. How many members does the ${club} have altogether?`, marks: 2, a: F.n(10 * t), w: [['M1', `10% is ${p * t} ÷ ${p} = ${t}`], ['A1', `100% is ${t} × 10 = ${10 * t}`]] },
      { t: ['5.06.13'], q: `${name} is given some birthday money. ${name} spends ${fr} of the money on ${g} and ${q}% of the money on food, and has £${(L / 5) * u} left. How much money was ${name} given?`, marks: 3, a: `£${20 * u}`, w: [['B1', `${fr} = ${f}%, so ${100 - L}% is spent and ${L}% is left`], ['M1', `5% is £${(L / 5) * u} ÷ ${L / 5} = £${u}`], ['A1', `100% is £${u} × 20 = £${20 * u}`]] },
    ] };
  });

  /* ---------- N06 calculating with fractions ---------- */
  const SIMPLEST = 'Work out these calculations. Give each answer in its simplest form, as a mixed number if possible.';
  const EQUIV = 'If correct answers are not simplified, take off only one mark in the whole question.';
  /** two fractions with different bottoms, common bottom at most 24 */
  const pairOf = (r, dens, ok = () => true) => until(() => [proper(r, dens), proper(r, dens)], ([a, b]) => a[1] !== b[1] && F.lcm(a[1], b[1]) <= 24 && ok(a, b));
  /** working for a + b or a - b on improper or proper fractions */
  const addWork = (a, b, sg) => { const L = F.lcm(a[1], b[1]), x = (a[0] * L) / a[1], y = (b[0] * L) / b[1]; return { n: x + sg * y, d: L, a: F.mixed(x + sg * y, L), w: [['M1', `${raw(x, L)} ${sg < 0 ? M : '+'} ${raw(y, L)}`], ['A1', finish(x + sg * y, L)]] }; };
  const whole = (n, d) => n % d === 0;

  RS.paperQ('N06', 'four-operations', (r) => {
    const [a, b] = pairOf(r, [3, 4, 5, 6, 8, 9, 10], (x, y) => { const n = x[0] * y[0], d = x[1] * y[1]; return F.gcd(n, d) > 1 && d / F.gcd(n, d) <= 20 && x[0] > 1 && y[0] > 1; });
    const [c, d] = pairOf(r, [3, 4, 5, 6, 8, 12], (x, y) => { const s = x[0] / x[1] + y[0] / y[1]; return s > 1.01; });
    const [e, f] = pairOf(r, [3, 4, 5, 6, 8, 9, 10], (x, y) => { const n = x[0] * y[1], q = x[1] * y[0], g = F.gcd(n, q); return y[0] > 1 && x[0] > 1 && g > 1 && n < q && q / g <= 20; });
    const [g, h] = pairOf(r, [2, 3, 4, 5, 6, 8], (x, y) => x[0] / x[1] < y[0] / y[1]), w2 = r.int(1, 2), w1 = w2 + r.int(2, 3), G = mix(w1, g), H = mix(w2, h);
    const s = addWork(c, d, 1), t = addWork(G, H, -1), n = a[0] * b[0], q = a[1] * b[1];
    return { q: SIMPLEST, cols: 2, parts: [
      { t: ['7.01.03', '5.10.04'], q: `${raw(...a)} × ${raw(...b)}`, marks: 1, space: 20, a: F.mixed(n, q), w: [['B1', finish(n, q)]] },
      { t: ['7.01.02', '5.10.02'], q: `${raw(...c)} + ${raw(...d)}`, marks: 2, a: s.a, w: s.w, note: EQUIV },
      { t: ['7.01.03', '5.10.06'], q: `${raw(...e)} ÷ ${raw(...f)}`, marks: 2, space: 24, a: F.mixed(e[0] * f[1], e[1] * f[0]), w: [['M1', `${raw(...e)} × ${raw(f[1], f[0])}`], ['A1', finish(e[0] * f[1], e[1] * f[0])]] },
      { t: ['7.01.05'], q: `${w1}${raw(...g)} ${M} ${w2}${raw(...h)}`, marks: 2, space: 24, a: t.a, w: [['M1', `${raw(...G)} ${M} ${raw(...H)} = ${t.w[0][1]}`], t.w[1]], note: 'Accept a method that keeps the whole numbers separate.' },
    ] };
  });

  RS.paperQ('N06', 'mixed-numbers-ribbon', (r) => {
    const name = r.name(), what = r.pick(['ribbon', 'rope', 'wire', 'string']);
    const [a, b] = pairOf(r, [2, 3, 4, 5, 6], (x, y) => x[0] / x[1] + y[0] / y[1] > 1.01), wa = r.int(1, 3), wb = r.int(1, 3), A = mix(wa, a), B = mix(wb, b), s = addWork(A, B, 1);
    const [wc, c, wd, d] = until(() => [r.int(1, 2), proper(r, [2, 3, 4, 5]), r.int(1, 3), proper(r, [2, 3, 4, 5, 6])], ([p, x, q, y]) => { const [m] = mix(p, x), [n] = mix(q, y), g = F.gcd(m * n, x[1] * y[1]); return x[1] !== y[1] && g > 1 && (x[1] * y[1]) / g <= 12 && m !== n; }), C = mix(wc, c), E = mix(wd, d), n1 = C[0] * E[0], q1 = C[1] * E[1];
    // each piece is x metres; the ribbon is the pieces and the part cut off
    const [x, n, cut, L] = until(() => { const u = proper(r, [3, 4, 5, 6, 8]), k = r.int(3, 7), v = mix(1, proper(r, [2, 3, 4, 5, 6])), m = F.lcm(u[1], v[1]), t = (k * u[0] * m) / u[1] + (v[0] * m) / v[1], g = F.gcd(t, m); return [u, k, v, [t / g, m / g]]; }, ([u, k, v, l]) => l[1] > 1 && l[1] <= 8 && l[1] !== v[1] && !whole(k * u[0], u[1]) && F.lcm(l[1], v[1]) <= 24 && l[0] / l[1] < 7);
    const rest = addWork(L, cut, -1), R0 = F.gcd(rest.n, rest.d), left = [rest.n / R0, rest.d / R0];
    return { q: 'Give each answer in its simplest form, as a mixed number if possible.', cols: 2, parts: [
      { t: ['7.01.05'], q: `Work out ${wa}${raw(...a)} + ${wb}${raw(...b)}`, marks: 2, space: 24, a: s.a, w: [['M1', `${raw(...A)} + ${raw(...B)} = ${s.w[0][1]}`], s.w[1]], note: 'Accept a method that keeps the whole numbers separate. ' + EQUIV },
      { t: ['7.01.06'], q: `Work out ${wc}${raw(...c)} × ${wd}${raw(...d)}`, marks: 2, space: 24, a: F.mixed(n1, q1), w: [['M1', `${raw(...C)} × ${raw(...E)}`], ['A1', finish(n1, q1)]] },
      { t: ['7.01.08', '7.01.07'], full: true, q: `${name} has ${F.mixed(...L)} m of ${what}. ${name} cuts off ${F.mixed(...cut)} m, then cuts the rest into ${n} equal pieces. How long is each piece?`, marks: 3, unit: 'm', space: 34, a: `{${x[0]}|${x[1]}} m`, w: [['M1', `${raw(...L)} ${M} ${raw(...cut)} = ${rest.w[0][1]}`], ['', `= ${finish(rest.n, rest.d)} m left`], ['M1', `${raw(...left)} ÷ ${n} = ${raw(...left)} × {1|${n}}`], ['A1', `{${x[0]}|${x[1]}} m`]] },
    ] };
  });

  RS.paperQ('N06', 'subtract-divide-travel', (r) => {
    const [a, b] = pairOf(r, [3, 4, 5, 6, 8, 9, 12], (x, y) => x[0] / x[1] - y[0] / y[1] > 0.04), s = addWork(a, b, -1);
    const e = until(() => proper(r, [4, 5, 7, 8, 9]), (v) => v[0] > 1), k = until(() => r.int(2, 5), (v) => F.gcd(v, e[0]) === 1);
    const [wc, c, wd, d] = until(() => [r.int(2, 4), proper(r, [2, 3, 4, 5]), 1, proper(r, [2, 3, 4, 5, 6, 8])], ([p, x, q, y]) => { const [m] = mix(p, x), [n] = mix(q, y), g = F.gcd(m * y[1], x[1] * n); return x[1] !== y[1] && !whole(m * y[1], x[1] * n) && (x[1] * n) / g <= 9 && g > 1; }), C = mix(wc, c), E = mix(wd, d), n1 = C[0] * E[1], q1 = C[1] * E[0];
    const [f, g] = until(() => [r.pick([[1, 3], [2, 5], [3, 8], [2, 7], [1, 4], [3, 10], [4, 9]]), r.pick([[1, 4], [2, 3], [1, 3], [3, 5], [2, 5], [3, 4], [1, 2]])], ([x, y]) => x[1] !== y[1]), lf = [f[1] - f[0], f[1]], lg = [g[1] - g[0], g[1]];
    const [m1, m2, m3] = r.pick([['walk', 'come by bus', 'come by car'], ['cycle', 'come by train', 'walk'], ['come by car', 'walk', 'come by bus']]);
    return { q: SIMPLEST.replace('Work out these calculations. ', ''), cols: 2, parts: [
      { t: ['7.01.03', '5.10.05'], q: `Work out ${raw(...e)} ÷ ${k}`, marks: 1, space: 20, a: raw(e[0], e[1] * k), w: [['B1', `${raw(...e)} × {1|${k}}`]] },
      { t: ['7.01.02', '5.10.02'], q: `Work out ${raw(...a)} ${M} ${raw(...b)}`, marks: 2, a: s.a, w: s.w, note: EQUIV },
      { t: ['7.01.06'], full: true, q: `Work out ${wc}${raw(...c)} ÷ ${wd}${raw(...d)}`, marks: 2, space: 22, a: F.mixed(n1, q1), w: [['M1', `${raw(...C)} ÷ ${raw(...E)} = ${raw(...C)} × ${raw(E[1], E[0])}`], ['A1', finish(n1, q1)]] },
      { t: ['7.01.08'], full: true, q: `At one school, ${raw(...f)} of the pupils ${m1}. Of the other pupils, ${raw(...g)} ${m2} and the rest ${m3}. What fraction of all the pupils ${m3}?`, marks: 2, space: 24, a: F.mixed(lf[0] * lg[0], lf[1] * lg[1]), w: [['M1', `${raw(...lf)} of the pupils do not ${m1}, and ${raw(...lg)} of these ${m3}`], ['A1', `${raw(...lf)} × ${raw(...lg)} = ${finish(lf[0] * lg[0], lf[1] * lg[1])}`]] },
    ] };
  });
})();
