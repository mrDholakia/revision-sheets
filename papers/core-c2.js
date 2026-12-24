/* Unstuck. Copyright (c) 2026 Mr Dholakia. All rights reserved. See LICENSE. */
/* Calculator paper, slots C07 to C12: percentages, averages, probability, polygons, circles, speed. */
(function () {
  const RS = window.RS, F = RS.fmt, { regular, RED, SHADE } = RS.PK, M = F.MINUS;
  const GRID = [206, 212, 220];
  /** money from whole pence: £45 or £40.80 */
  const P = (p) => '£' + (p % 100 ? (p / 100).toFixed(2) : String(p / 100));
  /** a length of time in words, and a clock time, from minutes */
  const HM = (m) => { const h = Math.floor(m / 60), k = m % 60; return [h ? h + (h === 1 ? ' hour' : ' hours') : '', k ? k + ' minutes' : ''].filter(Boolean).join(' '); };
  const clock = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const two = (r) => r.shuffle(['Amara', 'Ben', 'Chloe', 'Dev', 'Ella', 'Finn', 'Hari', 'Isla', 'Maya', 'Noah', 'Priya', 'Zara']).slice(0, 2);
  const sum = (a) => a.reduce((s, v) => s + v, 0);
  /** the first digits of a longer decimal, cut off (not rounded), for lines ending in … */
  const cut = (v, dp) => (Math.floor(v * 10 ** dp + 1e-7) / 10 ** dp).toFixed(dp);
  const rad = (t) => t * Math.PI / 180;
  /** points along a circle from angle a0 to a1 (degrees, 0 = right, counter-clockwise) */
  const arcPts = (cx, cy, R, a0, a1, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const t = rad(a0 + (a1 - a0) * i / n); return [cx + R * Math.cos(t), cy - R * Math.sin(t)]; });
  /** a dimension line with small end marks */
  const dim = (d, x1, y1, x2, y2) => { const v = x1 === x2; d.line(x1, y1, x2, y2, { w: 0.2 }); for (const [x, y] of [[x1, y1], [x2, y2]]) d.line(x - (v ? 1 : 0), y - (v ? 0 : 1), x + (v ? 1 : 0), y + (v ? 0 : 1), { w: 0.2 }); };
  /** a table of rows of text. cw: column widths, rh: row height, head: shade the first row and column; red(i, j): draw this entry in red */
  const table = (rows, cw, rh, o = {}) => ({ w: sum(cw) + 1, h: rows.length * rh + 1, draw(d) {
    let y = 0.5;
    rows.forEach((row, i) => { let x = 0.5; row.forEach((t, j) => {
      d.poly([[x, y], [x + cw[j], y], [x + cw[j], y + rh], [x, y + rh]], { w: 0.25, fill: (o.head && i === 0) || j === 0 ? SHADE : [255, 255, 255] });
      if (t !== '') d.text(String(t), x + cw[j] / 2, y + rh / 2, { size: 9, bold: i === 0 || j === 0, color: o.red && o.red(i, j) ? RED : undefined });
      x += cw[j];
    }); y += rh; });
  } });

  /* ---------------- C07 percentages (7) ---------------- */
  RS.paperQ('C07', 'cycle-shop', (r) => {
    const h = r.int(24, 68), d1 = r.pick([12, 15, 18, 35]);
    const c = 20 * r.int(6, 18), pc = r.pick([15, 25, 30, 35, 40, 45]), s = c * (100 + pc) / 100;
    const v = 5 * r.int(17, 60), d2 = r.pick([10, 15, 25].filter((x) => x !== d1)), low = v * (100 - d2), fin = low * 6 / 5;
    return { q: 'These questions are about a cycle shop.', parts: [
      { t: ['7.19.08'], q: `A helmet normally costs £${h}. In a sale there is ${d1}% off. Work out the sale price.`, marks: 2, a: P(h * (100 - d1)), w: [['M1', `100% ${M} ${d1}% = ${100 - d1}%, so ${h} × ${(100 - d1) / 100}`], ['A1', `= ${P(h * (100 - d1))}`]], note: `Finding ${d1}% (${P(h * d1)}) and taking it away is also a correct method.` },
      { t: ['7.19.07'], q: `The shop buys a bike for £${c} and sells it for £${s}. Work out the percentage profit.`, marks: 2, a: `${pc}%`, w: [['M1', `Profit = ${s} ${M} ${c} = ${s - c}, then {${s - c}|${c}} × 100`], ['A1', `= ${pc}%`]], note: `Dividing by the selling price (£${s}) earns no marks.` },
      { t: ['7.19.05'], q: `The price of a child’s bike is £${v} before VAT. The shop takes ${d2}% off this price, then adds VAT at 20%. How much does a customer pay?`, marks: 3, a: P(fin), w: [['M1', `${v} × ${(100 - d2) / 100} = ${P(low)}`], ['M1', `${P(low)} × 1.2`], ['A1', `= ${P(fin)}`]], note: `Adding ${20 - d2 > 0 ? `${20 - d2}% to` : `the two percentages and taking ${d2 - 20}% off`} the £${v} is a mistake: the 20% is of the lower price.` },
    ] };
  });

  RS.paperQ('C07', 'savings', (r) => {
    const n = r.name();
    let S, k, pc; do { S = r.pick([160, 175, 225, 240, 260, 320, 350, 450]); pc = r.pick([12, 15, 16, 18, 22, 24, 28, 35]); k = S * pc / 100; } while (k % 1);
    const L = 20 * r.int(18, 42), dn = r.pick([15, 25, 35, 40, 45]), now = L * (100 - dn) / 100;
    const A = 100 * r.int(5, 24), rt = r.pick([2.5, 3, 3.5, 4, 4.5]), y = r.int(3, 6), yr = A * rt, tot = A * 100 + yr * y;
    return { parts: [
      { t: ['7.19.03'], q: `${n} has £${S} and spends £${k} on a present. What percentage of the money is spent?`, marks: 2, a: `${pc}%`, w: [['M1', `{${k}|${S}} × 100`], ['A1', `= ${pc}%`]] },
      { t: ['7.19.04'], q: `A laptop cost £${L} when it was new. It is now worth £${now}. Work out the percentage decrease in its value.`, marks: 2, a: `${dn}%`, w: [['M1', `${L} ${M} ${now} = ${L - now}, then {${L - now}|${L}} × 100`], ['A1', `= ${dn}%`]] },
      { t: ['7.19.06'], q: `£${A} is put into a savings account. The account pays ${rt}% simple interest each year. How much is in the account after ${y} years?`, marks: 3, a: P(tot), w: [['M1', `Interest for one year = ${A} × ${F.n(rt / 100)} = ${P(yr)}`], ['M1', `Interest for ${y} years = ${P(yr)} × ${y} = ${P(yr * y)}`], ['A1', `Total = £${A} + ${P(yr * y)} = ${P(tot)}`]], note: `An answer of ${P(yr * y)} (the interest only) earns M1 M1 A0.` },
    ] };
  });

  RS.paperQ('C07', 'sports-club', (r) => {
    const n = r.name(), up = r.pick([5, 15, 35, 45]), m = 20 * r.int(7, 24), now = m * (100 + up) / 100;
    let tot, few, pc; do { tot = r.int(41, 89); few = r.int(9, 32); pc = F.round(100 * few / tot, 1); } while (few / tot > 0.7 || pc % 1 === 0 || Math.abs((1000 * few / tot) % 1 - 0.5) < 0.02);
    const u = r.pick([10, 20, 25, 30]), fee = 4 * r.int(11, 40), hi = fee * (100 + u), end = hi * (100 - u) / 100;
    return { parts: [
      { t: ['7.19.04'], q: `Last year a sports club had ${m} members. This year it has ${up}% more. How many members does it have this year?`, marks: 2, a: `${now} members`, w: [['M1', `100% + ${up}% = ${100 + up}%, so ${m} × ${F.n((100 + up) / 100)}`], ['A1', `= ${now}`]] },
      { t: ['7.19.03'], q: `The club owns ${tot} rackets and ${few} of them need new strings. What percentage of the rackets need new strings? Give your answer to 1 decimal place.`, marks: 2, a: `${pc.toFixed(1)}%`, w: [['M1', `{${few}|${tot}} × 100`], ['A1', `= ${cut(100 * few / tot, 4)}… = ${pc.toFixed(1)}% to 1 decimal place`]] },
      { t: ['7.19.04'], q: `The club’s yearly fee is £${fee}. The club puts the fee up by ${u}%. Later it takes ${u}% off the new fee. ${n} says, “The fee is back to £${fee}.” Is ${n} right? Show working to explain your answer.`, marks: 3, line: false, space: 32, a: `No. The fee is now ${P(end)}, which is less than £${fee}`, w: [['M1', `£${fee} × ${F.n((100 + u) / 100)} = ${P(hi)}`], ['M1', `${P(hi)} × ${F.n((100 - u) / 100)}`], ['A1', `= ${P(end)}, so ${n} is not right`]], note: `The second ${u}% is of a bigger amount, so more is taken off than was put on. “No” without working earns no marks.` },
    ] };
  });

  /* ---------------- C08 averages (6) ---------------- */
  RS.paperQ('C08', 'journey-times', (r) => {
    let v, x, S, s, cnt, mode; do {
      v = Array.from({ length: 7 }, () => r.int(6, 28)); S = sum(v); s = v.slice().sort((a, b) => a - b);
      cnt = v.filter((q, i) => v.indexOf(q) !== i); mode = cnt[0]; x = r.int(30, 45);
    } while (cnt.length !== 1 || S % 7 || (S + x) % 4 || s[3] === mode || S / 7 === s[3] || S / 7 === mode || v.every((q, i) => q === s[i]) || s[6] - s[0] < 10);
    const m2 = (S + x) / 8;
    return { q: `Seven pupils write down how many minutes it takes them to get to school.\n${v.join(',   ')}`, parts: [
      { t: ['7.04.01'], q: 'Write down the mode and the median.', marks: 2, space: 14, lines: ['Mode', 'Median'], a: `Mode ${mode}, median ${s[3]} (minutes)`, w: [['B1', `${mode} is there twice, so the mode is ${mode}`], ['B1', `In order: ${s.join(', ')}. The middle one is ${s[3]}`]] },
      { t: ['7.04.01', '5.14.03'], q: 'Work out the mean.', marks: 2, unit: 'minutes', a: `${S / 7} minutes`, w: [['M1', `Total = ${S}, then ${S} ÷ 7`], ['A1', `= ${S / 7}`]] },
      { t: ['7.04.02'], q: `An eighth pupil takes ${x} minutes. Work out the mean for all eight pupils.`, marks: 2, unit: 'minutes', a: `${F.n(m2)} minutes`, w: [['M1', `New total = ${S} + ${x} = ${S + x}, then ${S + x} ÷ 8`], ['A1', `= ${F.n(m2)}`]] },
    ] };
  });

  RS.paperQ('C08', 'parcels-and-cards', (r) => {
    let k, five, mean, S; do { mean = r.int(24, 58); k = [0, 0, 0, 0].map(() => r.int(12, 85)); five = 5 * mean - sum(k); S = [...k, five].sort((a, b) => a - b); } while (five === mean || five < 12 || five > 90 || new Set(S).size < 5 || S[4] - S[0] < 15 || S.some((t) => t % 10 === 0) || mean % 10 === 0);
    const kg = (t) => (t / 10).toFixed(1);
    // four cards: a, a, x, a + range, with only one possible answer
    let a, x, R, sols; do {
      a = r.int(3, 9); R = r.int(6, 13); x = r.int(a + 1, a + R - 1); sols = [];
      const T = 3 * a + x + R; if (T % 4) continue;
      for (let p = 1; p <= T; p++) for (let q = p; q <= T; q++) for (let s = q; s <= T; s++) { const t = p + R; if (t < s || p + q + s + t !== T) continue; const z = [p, q, s, t], c = (n) => z.filter((e) => e === n).length; if (c(a) > 1 && z.every((e) => e === a || c(e) < c(a))) sols.push(z); }
    } while (sols.length !== 1);
    const T = 3 * a + x + R;
    return { parts: [
      { pre: `Five parcels have a mean mass of ${kg(mean)} kg. Four of the parcels have these masses.\n${k.map((t) => kg(t) + ' kg').join(',   ')}`, t: ['7.04.02', '5.14.06'], q: 'Work out the mass of the fifth parcel.', marks: 2, unit: 'kg', a: `${kg(five)} kg`, w: [['M1', `Total for five parcels = 5 × ${kg(mean)} = ${kg(5 * mean)}`], ['A1', `${kg(5 * mean)} ${M} ${kg(sum(k))} = ${kg(five)}`]] },
      { t: ['7.04.01', '5.14.02'], needs: [0], q: 'Write down the median mass of the five parcels.', marks: 1, space: 0, unit: 'kg', a: `${kg(S[2])} kg`, w: [['B1', `In order: ${S.map(kg).join(', ')}`]], note: 'Follow through from the fifth mass in part (a).' },
      { pre: 'Four cards each have a positive whole number on them.', t: ['7.04.04'], q: `The mode of the four numbers is ${a}, the range is ${R} and the mean is ${T / 4}. Work out the four numbers.`, marks: 3, a: `${a}, ${a}, ${x} and ${a + R}`, w: [['M1', `Total = 4 × ${T / 4} = ${T}`], ['M1', `Mode ${a}, so ${a} is there twice. If ${a} is the smallest, the largest is ${a} + ${R} = ${a + R}`], ['A1', `${T} ${M} ${a} ${M} ${a} ${M} ${a + R} = ${x}, so the numbers are ${a}, ${a}, ${x}, ${a + R}`]], note: `This is the only correct set, in any order. If ${a} is not the smallest number, no whole numbers fit the mode, the range and the total together.` },
    ] };
  });

  RS.paperQ('C08', 'goals-bar-chart', (r) => {
    let f, n, T, top; do { f = [0, 1, 2, 3, 4].map(() => r.int(1, 8)); n = sum(f); T = sum(f.map((k, i) => k * i)); top = Math.max(...f); } while (![20, 25].includes(n) || f.filter((k) => k === top).length > 1 || top < 6 || T % n === 0 || T / n < 1.2 || T / n > 2.8);
    const mode = f.indexOf(top), mean = T / n, next = r.pick([0, 1, 3, 4]), up = next > mean;
    const s = 4.6, bw = 6.5, st = 10, x0 = 12, y0 = 8 + 8 * s;
    const chart = { w: 66, h: y0 + 12, draw(d) {
      for (let v = 0; v <= 8; v++) { d.line(x0, y0 - v * s, x0 + 5 * st + 2, y0 - v * s, { color: GRID, w: 0.15 }); if (v % 2 === 0) d.text(String(v), x0 - 1.4, y0 - v * s, { size: 8, align: 'right' }); }
      f.forEach((k, i) => { const x = x0 + 2.8 + i * st; d.poly([[x, y0], [x + bw, y0], [x + bw, y0 - k * s], [x, y0 - k * s]], { fill: SHADE }); d.text(String(i), x + bw / 2, y0 + 3, { size: 8 }); });
      d.line(x0, y0, x0 + 5 * st + 2, y0, { w: 0.4 }); d.line(x0, y0, x0, 6, { w: 0.4 });
      d.text('Goals in a match', x0 + 2.5 * st + 1, y0 + 8.5, { size: 8.5 });
      d.text('Number of matches', 2, 2, { size: 8.5, align: 'left' });
    } };
    return { q: 'The bar chart shows the number of goals a hockey team scored in each match last season.', diagram: chart, side: true, parts: [
      { t: ['5.03.04'], q: 'How many matches did the team play?', marks: 1, a: `${n} matches`, w: [['B1', `${f.join(' + ')} = ${n}`]], space: 0 },
      { t: ['8.01.02', '5.14.01'], q: 'Write down the mode.', marks: 1, space: 0, unit: 'goals', a: `${mode} goal${mode === 1 ? '' : 's'}`, w: [['B1', `The tallest bar is for ${mode}`]], note: `The answer is not ${top}: that is how many times it happened.` },
      { t: ['8.01.03'], q: 'Work out the mean number of goals per match.', marks: 3, space: 30, unit: 'goals', a: `${F.n(mean)} goals`, w: [['M1', `Total goals = ${f.map((k, i) => `${i} × ${k}`).join(' + ')} = ${T}`], ['M1', `${T} ÷ ${n}`], ['A1', `= ${F.n(mean)}`]], note: 'Follow through from the number of matches in part (a). Dividing by 5 loses the second M1 and the A1.' },
      { t: ['7.04.02'], needs: [2], q: `In the next match the team scores ${next === 0 ? 'no goals' : next === 1 ? '1 goal' : next + ' goals'}. Does the mean go up or down? Give a reason.`, marks: 1, space: 14, line: false, a: `It goes ${up ? 'up' : 'down'}, because ${next} is ${up ? 'more' : 'less'} than the mean of ${F.n(mean)}`, note: `The mark is for “${up ? 'up' : 'down'}” with a correct reason. A new mean of ${T + next} ÷ ${n + 1} is also a correct reason.` },
    ] };
  });

  /* ---------------- C09 probability (5) ---------------- */
  RS.paperQ('C09', 'number-spinner', (r) => {
    const n = r.pick([8, 10]); let c, top, ev; do { c = [1, 2, 3, 4, 5].map(() => r.int(1, 4)); top = Math.max(...c); ev = c[1] + c[3]; } while (sum(c) !== n || c.filter((k) => k === top).length > 1);
    let nums, ok; do { nums = r.shuffle(c.flatMap((k, i) => Array(k).fill(i + 1))); ok = nums.every((v, i) => v !== nums[(i + 1) % n]); } while (!ok && r.chance(0.998));
    const best = c.indexOf(top) + 1, lim = r.pick([2, 3]), more = sum(c.slice(lim)), k = r.pick([1, 2, 3, 4, 5].filter((q) => q !== best && c[q - 1] > 0)), spins = n * r.pick([15, 20, 25, 30, 40]);
    const R = 21, C = 22.5, dia = { w: 45, h: 45, draw(d) {
      d.circle(C, C, R, { w: 0.5 });
      nums.forEach((v, i) => { const t = rad(90 + 360 * i / n), m = rad(90 + 360 * (i + 0.5) / n); d.line(C, C, C + R * Math.cos(t), C - R * Math.sin(t), { w: 0.3 }); d.text(String(v), C + 15.5 * Math.cos(m), C - 15.5 * Math.sin(m), { size: 12 }); });
      const g = rad(90 + 360 / n * 1.5 + 6), q = (l, da) => [C + l * Math.cos(g + da), C - l * Math.sin(g + da)];
      d.line(...q(4, Math.PI), ...q(7, 0), { w: 0.9 }); d.poly([q(9.4, 0), q(6.6, 0.18), q(6.6, -0.18)], { fill: [40, 48, 64], w: 0.2 }); d.circle(C, C, 1.1, { fill: [40, 48, 64] });
    } };
    return { q: `A fair spinner has ${n} equal sections. The diagram shows the number on each section.`, diagram: dia, side: true, parts: [
      { t: ['7.06.01', '6.05.04'], q: 'Which number is the spinner most likely to land on?', marks: 1, space: 0, a: String(best), w: [['B1', `${best} is on ${top} sections, more than any other number`]] },
      { t: ['7.06.01', '6.05.04'], q: 'What is the probability that it lands on an even number?', marks: 1, space: 0, a: F.frac(ev, n), w: [['B1', `{${ev}|${n}}${F.gcd(ev, n) > 1 ? ' = ' + F.frac(ev, n) : ''}`]], note: 'Accept an equal decimal or percentage.' },
      { t: ['7.06.01', '6.05.04'], q: `What is the probability that it lands on a number greater than ${lim}?`, marks: 1, space: 0, a: F.frac(more, n), w: [['B1', `{${more}|${n}}${F.gcd(more, n) > 1 ? ' = ' + F.frac(more, n) : ''}`]], note: `The number ${lim} itself is not counted.` },
      { t: ['7.06.03', '6.05.05'], q: `The spinner is spun ${spins} times. How many times would you expect it to land on ${k}?`, marks: 2, a: `${spins * c[k - 1] / n} times`, w: [['M1', `{${c[k - 1]}|${n}} × ${spins}`], ['A1', `= ${spins * c[k - 1] / n}`]] },
    ] };
  });

  RS.paperQ('C09', 'counters-in-a-bag', (r) => {
    let a, b, g; do { a = r.int(4, 9); b = r.int(3, 9); g = r.int(2, 8); } while (new Set([a, b, g]).size < 3 || a + b + g > 21 || a + b + g < 13);
    const n = a + b + g, [c1, c2, c3] = r.shuffle(['red', 'blue', 'green', 'yellow', 'white', 'black']);
    let p; do { p = [5 * r.int(2, 8), 5 * r.int(2, 8), r.int(11, 29)]; } while (100 - sum(p) < 8 || new Set([...p, 100 - sum(p)]).size < 4 || sum(p) % 10 === 0);
    const D = (v) => (v / 100).toFixed(2), x = 100 - sum(p), hid = r.int(0, 3), vals = p.map(D); vals.splice(hid, 0, 'x');
    const fr = (u, v) => `{${u}|${v}}${F.gcd(u, v) > 1 ? ' = ' + F.frac(u, v) : ''}`;
    return { q: `A bag contains ${a} ${c1} counters, ${b} ${c2} counters and ${g} ${c3} counters. One counter is taken out at random.`, parts: [
      { t: ['7.06.01', '6.05.04'], q: `What is the probability that it is ${c2}?`, marks: 1, space: 0, a: F.frac(b, n), w: [['B1', fr(b, n)]], note: 'Accept an equal decimal or percentage.' },
      { t: ['7.06.01', '6.05.04'], q: `What is the probability that it is **not** ${c1}?`, marks: 1, space: 0, a: F.frac(n - a, n), w: [['B1', `${b} + ${g} = ${n - a}, so ${fr(n - a, n)}`]] },
      { t: ['7.06.01', '6.05.04'], q: `The first counter is ${c1}. It is **not** put back. A second counter is taken out at random. What is the probability that this one is also ${c1}?`, marks: 1, space: 0, a: F.frac(a - 1, n - 1), w: [['B1', `${a - 1} ${c1} counters are left out of ${n - 1}, so ${fr(a - 1, n - 1)}`]] },
      { own: true, pre: 'A machine gives out prizes at random. The table shows the probability of each prize.', diagram: table([['Prize', 'pen', 'badge', 'ball', 'sticker'], ['Probability', ...vals]], [27, 21, 21, 21, 21], 7, { head: true }), t: ['7.06.01', '6.05.04'], q: 'Work out the value of x.', marks: 2, a: `x = ${D(x)}`, w: [['M1', `The probabilities add up to 1, so x = 1 ${M} (${p.map(D).join(' + ')})`], ['A1', `x = 1 ${M} ${D(sum(p))} = ${D(x)}`]] },
    ] };
  });

  RS.paperQ('C09', 'two-spinners', (r) => {
    const [n1, n2] = two(r), A = [1, 2, 3, 4]; let B, tot, lim, e, big, s, ks;
    do { B = r.pick([[1, 2, 3], [2, 3, 4], [1, 3, 5], [1, 2, 5], [2, 3, 6], [1, 4, 5], [2, 5, 6]]); tot = B.map((b) => A.map((a) => a + b)); const all = tot.flat(); lim = r.int(4, 8); e = all.filter((v) => v % 2 === 0).length; big = all.filter((v) => v > lim).length; s = r.pick([...new Set(all)]); ks = all.filter((v) => v === s).length; } while (e === big || big < 3 || big > 9 || ks < 2);
    const seen = [[1, 1], [2, 3]], rows = (full) => [['+', ...A], ...B.map((b, i) => [b, ...A.map((a, j) => (full || seen.some(([p, q]) => p === i + 1 && q === j + 1) ? a + b : ''))])];
    const cw = [13, 13, 13, 13, 13], all = 12, win = e > big;
    return { q: `One fair spinner has the numbers 1, 2, 3 and 4. Another fair spinner has the numbers ${B[0]}, ${B[1]} and ${B[2]}. Both are spun and the two numbers are added to give a score.`, diagram: table(rows(false), cw, 8, { head: true }), parts: [
      { t: ['7.06.04'], q: 'Complete the table to show all the possible scores.', marks: 2, space: 0, a: 'See the table', w: [['B2', 'All ten missing scores correct. Give B1 for at least seven correct']], ad: table(rows(true), cw, 7, { head: true, red: (i, j) => i > 0 && j > 0 && !seen.some(([p, q]) => p === i && q === j) }) },
      { t: ['7.06.04'], needs: [0], q: `What is the probability that the score is ${s}?`, marks: 1, space: 0, a: F.frac(ks, all), w: [['B1', `{${ks}|12}${F.gcd(ks, 12) > 1 ? ' = ' + F.frac(ks, 12) : ''}`]], note: 'Accept an equal decimal or percentage. Follow through from the table.' },
      { t: ['7.06.04'], needs: [0], q: `${n1} wins if the score is even. ${n2} wins if the score is more than ${lim}. Who is more likely to win? Show how you know.`, marks: 2, line: false, a: `${win ? n1 : n2} is more likely to win`, w: [['M1', `Even: {${e}|12}.  More than ${lim}: {${big}|12}`], ['A1', `{${Math.max(e, big)}|12} is bigger than {${Math.min(e, big)}|12}, so ${win ? n1 : n2}`]], note: 'If both happen, both players win. The correct name without a reason earns no marks.' },
    ] };
  });

  /* ---------------- C10 polygons (7) ---------------- */
  const NAME = { 3: 'equilateral triangle', 4: 'square', 5: 'pentagon', 6: 'hexagon', 8: 'octagon', 9: 'nonagon', 10: 'decagon', 12: 'dodecagon' };
  RS.paperQ('C10', 'angles-x-y-z', (r) => {
    const n = r.pick([5, 6, 8, 9, 10, 12]), c = 360 / n, N = r.pick([15, 18, 20, 24, 30, 36, 40]), E = 360 / N;
    const R = 23, half = 180 / n, up = R * (n % 2 ? 1 : Math.cos(rad(half))), cy = 1.5 + up, cx = 25, pts = regular(n, cx, cy, R, -90 - half);
    const dia = { w: 64, h: cy + R * Math.cos(rad(half)) + 3, draw(d) {
      d.poly(pts, { w: 0.5 }); d.circle(cx, cy, 0.5, { fill: [40, 48, 64] }); d.text('O', cx, cy - 3.2, { size: 9 });
      d.line(cx, cy, ...pts[0], { w: 0.3 }); d.line(cx, cy, ...pts[1], { w: 0.3 });
      const rx = Math.min(12, Math.max(6, 2.3 / Math.sin(rad(half)))); d.arc(cx, cy, rx - 2.8 > 5 ? rx - 2.8 : 3.2, -90 - half, -90 + half); d.text('x', cx, cy + rx, { size: 10 });
      const [bx, by] = pts[1]; d.line(bx, by, bx + 17, by, { w: 0.35 }); d.arc(bx, by, 6, 0, c); const ly = Math.max(8.7, 2.4 / Math.sin(rad(half))); d.text('y', bx + ly * Math.cos(rad(half)), by - ly * Math.sin(rad(half)), { size: 10 });
      const k = Math.ceil(n / 2) + 1, [zx, zy] = pts[k], t = Math.atan2(zy - cy, cx - zx) * 180 / Math.PI, I = 90 - half; d.arc(zx, zy, 4, t - I, t + I); d.text('z', zx + 6.6 * Math.cos(rad(t)), zy - 6.6 * Math.sin(rad(t)), { size: 10 });
    } };
    return { q: `The diagram shows a regular ${NAME[n]} with centre O. One side has been extended.`, diagram: dia, side: true, parts: [
      { t: ['7.11.04'], q: 'Work out the size of angle x.', marks: 1, space: 0, unit: '°', a: `x = ${c}°`, w: [['B1', `360 ÷ ${n} = ${c}`]] },
      { t: ['7.11.03'], q: 'Work out the size of angle y.', marks: 1, space: 0, unit: '°', a: `y = ${c}°`, w: [['B1', `Exterior angles add up to 360°: 360 ÷ ${n} = ${c}`]] },
      { t: ['7.11.05'], needs: [1], q: 'Work out the size of angle z.', marks: 2, unit: '°', a: `z = ${180 - c}°`, w: [['M1', `180 ${M} ${c}`], ['A1', `= ${180 - c}`]], note: `{${n - 2} × 180|${n}} is also a correct method.` },
      { own: true, t: ['7.11.05'], q: `Each interior angle of a different regular polygon is ${180 - E}°. How many sides does this polygon have?`, marks: 3, unit: 'sides', a: `${N} sides`, w: [['M1', `Exterior angle = 180 ${M} ${180 - E} = ${E}`], ['M1', `360 ÷ ${E}`], ['A1', `= ${N}`]] },
    ] };
  });

  RS.paperQ('C10', 'two-polygons-joined', (r) => {
    const [n, m] = r.pick([[8, 4], [6, 5], [9, 4], [10, 5], [9, 5], [8, 5], [8, 6], [9, 6], [10, 6], [12, 6], [9, 8], [10, 8]]), I = (k) => 180 - 360 / k, gap = 360 - I(n) - I(m), y = (180 - gap) / 2;
    const an = (k) => 'a regular ' + NAME[k];
    // unit side AB from (0, 0) down to (0, 1); big polygon on the left, small one on the right. walk round each from A
    const walk = (k, side) => { const pts = [[0, 0]]; let t = 90 + side * I(k), x = 0, v = 0; for (let i = 0; i < k - 1; i++) { x += Math.cos(rad(t)); v += Math.sin(rad(t)); pts.push([x, v]); t -= side * 360 / k; } return pts; };
    const U = [walk(n, 1), walk(m, -1)], all = U.flat(), lo = (i) => Math.min(...all.map((p) => p[i])), hi = (i) => Math.max(...all.map((p) => p[i]));
    const s = Math.min(53 / (hi(1) - lo(1)), 88 / (hi(0) - lo(0))), px = 6, G = ([x, v]) => [px + (x - lo(0)) * s, 5 + (v - lo(1)) * s];
    const dia = { w: (hi(0) - lo(0)) * s + 12, h: (hi(1) - lo(1)) * s + 7, draw(d) {
      const [L, S] = U.map((u) => u.map(G)), A = L[0], B = L[n - 1], Pp = L[1], Q = S[1];
      d.poly(L, { fill: [226, 233, 240], w: 0.45 }); d.poly(S, { fill: [246, 240, 228], w: 0.45 }); d.line(...Pp, ...Q, { dash: true });
      const ap = Math.atan2(A[1] - Pp[1], Pp[0] - A[0]) * 180 / Math.PI, aq = Math.atan2(A[1] - Q[1], Q[0] - A[0]) * 180 / Math.PI, mid = (ap + aq) / 2;
      d.arc(...A, 2.4, aq, ap); d.text('x', A[0] + 4.7 * Math.cos(rad(mid)), A[1] - 4.7 * Math.sin(rad(mid)), { size: 9 });
      const pq = Math.atan2(Pp[1] - Q[1], Q[0] - Pp[0]) * 180 / Math.PI, ly = Math.max(7, 2.4 / Math.sin(rad(y / 2))); d.arc(...Pp, ly - 2.6, pq - y, pq); d.text('y', Pp[0] + ly * Math.cos(rad(pq - y / 2)), Pp[1] - ly * Math.sin(rad(pq - y / 2)), { size: 9 });
      d.text('A', A[0] + 2.4, A[1] + 3.4, { size: 9 }); d.text('B', B[0] + 2.4, B[1] - 2.4, { size: 9 }); d.text('P', Pp[0] + (n === 12 ? 0.5 : -1.5), Pp[1] - (n === 12 ? 3.6 : 2.7), { size: 9 }); d.text('Q', Q[0] + 1.5, Q[1] - 2.7, { size: 9 });
    } };
    return { q: `The diagram shows ${an(n)} and ${an(m).replace('a regular square', 'a square')} joined along the side AB. P and Q are corners of the shapes.`, diagram: dia, parts: [
      { t: ['7.11.05'], q: `Show that each interior angle of the regular ${NAME[n]} is ${I(n)}°.`, marks: 2, line: false, a: `180° ${M} ${360 / n}° = ${I(n)}°`, w: [['M1', `Exterior angle = 360 ÷ ${n} = ${360 / n}`], ['A1', `180 ${M} ${360 / n} = ${I(n)}`]], note: `(${n} ${M} 2) × 180 ÷ ${n} is also a correct method. The working must be shown.` },
      { t: ['7.11.07'], q: 'Work out the size of angle x.', needs: [0], marks: 2, unit: '°', a: `x = ${gap}°`, w: [['', m === 4 ? 'Each angle of the square is 90°' : `Interior angle of the ${NAME[m]} = 180 ${M} 360 ÷ ${m} = ${I(m)}°`], ['M1', `Angles at a point add up to 360°: 360 ${M} ${I(n)} ${M} ${I(m)}`], ['A1', `= ${gap}`]] },
      { t: ['7.11.07'], needs: [1], q: 'Work out the size of angle y. Give a reason for your first step.', marks: 3, unit: '°', a: `y = ${F.n(y)}°`, w: [['B1', 'AP = AQ because all the sides are equal, so triangle APQ is isosceles'], ['M1', `(180 ${M} ${gap}) ÷ 2`], ['A1', `= ${F.n(y)}`]], note: 'Follow through from angle x for the M1.' },
    ] };
  });

  RS.paperQ('C10', 'missing-angle-in-polygon', (r) => {
    const n = r.pick([5, 6]), T = (n - 2) * 180, target = 44; let ang, pts, ok = false, w, h, lab; const hide = r.int(0, n - 1);
    do {
      ang = Array.from({ length: n - 1 }, () => r.int(n === 5 ? 82 : 98, n === 5 ? 135 : 142)); ang.push(T - sum(ang));
      if (ang[n - 1] < 80 || ang[n - 1] > 145 || new Set(ang).size < n || ang.some((a) => Math.abs(a - 90) < 3)) continue;
      // corner i has angle ang[i]; side i goes from corner i to corner i + 1. The last two sides close the shape
      const dir = [0]; for (let i = 1; i < n; i++) dir.push(dir[i - 1] + 180 - ang[i]);
      const len = Array.from({ length: n - 2 }, () => r.int(8, 13) / 10), u = dir.map((t) => [Math.cos(rad(t)), -Math.sin(rad(t))]);
      const ex = -sum(len.map((l, i) => l * u[i][0])), ey = -sum(len.map((l, i) => l * u[i][1])), [p, q] = [u[n - 2], u[n - 1]], det = p[0] * q[1] - p[1] * q[0];
      len.push((ex * q[1] - ey * q[0]) / det, (p[0] * ey - p[1] * ex) / det);
      if (len.some((l) => l < 0.75 || l > 1.6)) continue;
      pts = [[0, 0]]; for (let i = 0; i < n - 1; i++) pts.push([pts[i][0] + len[i] * u[i][0], pts[i][1] + len[i] * u[i][1]]);
      const xs = pts.map((v) => v[0]), ys = pts.map((v) => v[1]), k = target / (Math.max(...ys) - Math.min(...ys)); pts = pts.map(([x, v]) => [1 + (x - Math.min(...xs)) * k, 1 + (v - Math.min(...ys)) * k]);
      w = (Math.max(...xs) - Math.min(...xs)) * k + 2; h = target + 2; 
      // where the labels go: inside each corner, and never close to each other
      lab = pts.map((p, i) => { const q = pts[(i + 1) % n], a = Math.atan2(p[1] - q[1], q[0] - p[0]) * 180 / Math.PI, m = rad(a + ang[i] / 2), l = i === hide ? 6 : 5 + 3.4 * Math.abs(Math.cos(m)) + 1.2 * Math.abs(Math.sin(m)); return { a, x: p[0] + l * Math.cos(m), y: p[1] - l * Math.sin(m) }; });
      ok = w < 68 && w > 36 && lab.every((A, i) => lab.every((B, j) => i === j || Math.abs(A.x - B.x) > 9.5 || Math.abs(A.y - B.y) > 5));
    } while (!ok);
    const known = ang.filter((_, i) => i !== hide), K = r.pick([12, 15, 18, 20, 24, 30]), bad = r.pick([110, 125, 130, 145, 148, 152]), ex = 180 - bad, name = r.name();
    const dia = { w, h, draw(d) {
      d.poly(pts, { w: 0.5 });
      pts.forEach((p, i) => { d.arc(...p, 3.2, lab[i].a, lab[i].a + ang[i]); d.text(i === hide ? 'x' : ang[i] + '°', lab[i].x, lab[i].y, { size: 9 }); });
    } };
    return { q: `The diagram shows a ${NAME[n]}. It is not regular.`, diagram: dia, side: true, parts: [
      { t: ['7.11.06'], q: 'Work out the size of angle x.', marks: 3, unit: '°', a: `x = ${ang[hide]}°`, w: [['M1', `Angles in a ${NAME[n]} add up to (${n} ${M} 2) × 180 = ${T}`], ['M1', `${T} ${M} ${sum(known)}`], ['A1', `= ${ang[hide]}`]] },
      { own: true, t: ['7.11.05'], q: `A regular polygon has ${K} sides. Work out the size of each interior angle.`, marks: 2, unit: '°', a: `${180 - 360 / K}°`, w: [['M1', `Exterior angle = 360 ÷ ${K} = ${360 / K}`], ['A1', `180 ${M} ${360 / K} = ${180 - 360 / K}`]], note: `(${K} ${M} 2) × 180 ÷ ${K} is also a correct method.` },
      { own: true, t: ['7.11.05'], full: true, q: `${name} says, “I have drawn a regular polygon and each interior angle is ${bad}°.” Explain why this is not possible.`, marks: 2, line: false, a: `360 ÷ ${ex} is not a whole number, so no regular polygon has this angle`, w: [['M1', `Exterior angle = 180 ${M} ${bad} = ${ex}`], ['A1', `360 ÷ ${ex} = ${Number.isInteger(36000 / ex) ? F.n(360 / ex) : cut(360 / ex, 2) + '…'}, and the number of sides must be whole`]], note: `Also accept: (n ${M} 2) × 180 = ${bad}n gives n = ${Number.isInteger(36000 / ex) ? F.n(360 / ex) : cut(360 / ex, 2) + '…'}, or ${bad}° is between the angles for ${Math.floor(360 / ex)} and ${Math.ceil(360 / ex)} sides.` },
    ] };
  });

  /* ---------------- C11 circles (7) ---------------- */
  RS.paperQ('C11', 'quarter-circle-tiles', (r) => {
    let s, N, arc, q, g, tot; do { s = r.int(9, 24); N = 5 * r.int(5, 16); arc = Math.PI * s / 2; q = Math.PI * s * s / 4; g = s * s - q; tot = g * N; } while (Math.abs(tot % 1 - 0.5) < 0.06 || [arc, q].some((v) => Math.abs(v * 10 % 1 - 0.5) < 0.06));
    const early = Math.round((s * s - +q.toFixed(1)) * N);
    const W = 36, dia = { w: W + 11, h: W + 9, draw(d) {
      const x = 9, y = 1; d.poly([[x, y], [x + W, y], [x + W, y + W], [x, y + W]], { fill: [196, 206, 216], w: 0.45 }); d.poly([[x, y + W], ...arcPts(x, y + W, W, 0, 90)], { fill: [255, 255, 255], w: 0.45 });
      dim(d, x, y + W + 3, x + W, y + W + 3); d.text(`${s} cm`, x + W / 2, y + W + 6, { size: 9 });
    } };
    return { q: 'A square tile has a white quarter circle on it. The rest of the tile is grey. The centre of the circle is at a corner of the tile, and its radius is the same as the side of the tile. Use the π key on your calculator.', diagram: dia, side: true, parts: [
      { t: ['7.07.02'], q: 'Work out the length of the curved edge. Give your answer to 1 decimal place.', marks: 2, unit: 'cm', a: `${arc.toFixed(1)} cm`, w: [['M1', `{1|4} × 2 × π × ${s}`], ['A1', `= ${cut(arc, 3)}… = ${arc.toFixed(1)}`]], note: 'Answers from π = 3.14 or 3.142 earn the method marks only.' },
      { t: ['7.07.02'], q: 'Work out the area of the white quarter circle. Give your answer to 1 decimal place.', marks: 2, unit: 'cm^2', a: `${q.toFixed(1)} cm^2`, w: [['M1', `{1|4} × π × ${s}^2`], ['A1', `= ${cut(q, 3)}… = ${q.toFixed(1)}`]] },
      { t: ['7.07.03'], full: true, q: `${N} of these tiles are used on a wall. Work out the total area that is grey. Give your answer to the nearest whole number.`, marks: 3, unit: 'cm^2', a: `${Math.round(tot)} cm^2`, w: [['M1', `Grey on one tile = ${s}^2 ${M} {1|4} × π × ${s}^2 = ${cut(g, 3)}…`], ['M1', `× ${N}`], ['A1', `= ${cut(tot, 1)}… = ${Math.round(tot)}`]], note: early === Math.round(tot) ? undefined : `Accept ${early}, from the rounded area in part (b).` },
    ] };
  });

  RS.paperQ('C11', 'arched-window', (r) => {
    let w, h, R, semi, A, arc, Pm; // not close to a half, so early rounding does no harm
    do { w = 2 * r.int(30, 56); h = 5 * r.int(16, 28); R = w / 2; semi = Math.PI * R * R / 2; A = w * h + semi; arc = Math.PI * R; Pm = w + 2 * h + arc; } while ([A, Pm].some((v) => Math.abs(v % 1 - 0.5) < 0.06));
    const k = Math.min(50 / (h + R), 44 / w), W = w * k, H = h * k, Q = R * k, dia = { w: W + 19, h: H + Q + 9, draw(d) {
      const x = 1, y = 1 + Q; d.poly([[x, y + H], [x + W, y + H], ...arcPts(x + Q, y, Q, 0, 180)], { fill: [226, 236, 244], w: 0.5 }); d.line(x, y, x + W, y, { dash: true });
      dim(d, x, y + H + 3, x + W, y + H + 3); d.text(`${w} cm`, x + Q, y + H + 6, { size: 9 }); dim(d, x + W + 3, y, x + W + 3, y + H); d.text(`${h} cm`, x + W + 4.5, y + H / 2, { size: 9, align: 'left' });
    } };
    return { q: 'A window is made from a rectangle with a semicircle on top. Use the π key on your calculator.', diagram: dia, side: true, parts: [
      { t: ['6.11.05'], q: 'Write down the radius of the semicircle.', marks: 1, space: 0, unit: 'cm', a: `${R} cm`, w: [['B1', `${w} ÷ 2 = ${R}`]] },
      { t: ['7.07.03'], q: 'Work out the area of the whole window. Give your answer to the nearest whole number.', marks: 3, unit: 'cm^2', a: `${Math.round(A)} cm^2`, w: [['M1', `Semicircle = {1|2} × π × ${R}^2 = ${cut(semi, 2)}…`], ['M1', `Rectangle = ${w} × ${h} = ${w * h}, then add`], ['A1', `${w * h} + ${cut(semi, 2)}… = ${Math.round(A)}`]] },
      { t: ['7.07.03'], q: 'A metal strip goes all the way round the outside edge of the window. Work out the length of the strip. Give your answer to the nearest whole number.', marks: 3, unit: 'cm', a: `${Math.round(Pm)} cm`, w: [['M1', `Curved edge = {1|2} × π × ${w} = ${cut(arc, 2)}…`], ['M1', `Add the straight edges: ${h} + ${w} + ${h} = ${2 * h + w}`], ['A1', `${2 * h + w} + ${cut(arc, 2)}… = ${Math.round(Pm)}`]], note: 'The dashed line is inside the window, so it is not part of the strip. Answers from π = 3.14 or 3.142 earn the method marks only.' },
    ] };
  });

  RS.paperQ('C11', 'track-and-wheel', (r) => {
    const L = 5 * r.int(12, 22), D = r.int(34, 62), P1 = 2 * L + Math.PI * D;
    let d, K, c, t; do { d = r.int(48, 71); K = 50 * r.int(5, 18); c = Math.PI * d; t = 100 * K / c; } while (t % 1 < 0.15 || t % 1 > 0.85 || Math.floor(100 * K / +c.toFixed(1)) !== Math.floor(t) || Math.floor(100 * K / Math.round(c)) !== Math.floor(t));
    const k = 78 / (L + D), l = L * k, R = D * k / 2, dia = { w: 100, h: 2 * R + 9, draw(g) {
      const x = 2 + R, y = 1 + R; g.poly([...arcPts(x, y, R, 90, 270), ...arcPts(x + l, y, R, 270, 450)], { fill: [228, 238, 228], w: 0.6 });
      g.line(x, y - R, x, y + R, { dash: true }); g.line(x + l, y - R, x + l, y + R, { dash: true });
      dim(g, x, y + R + 3, x + l, y + R + 3); g.text(`${L} m`, x + l / 2, y + R + 6, { size: 9 }); dim(g, x + l + R + 3, y - R, x + l + R + 3, y + R); g.text(`${D} m`, x + l + R + 4.5, y, { size: 9, align: 'left' });
    } };
    return { q: 'A cycle track has two straight sides. Each end is a semicircle. Use the π key on your calculator.', diagram: dia, parts: [
      { t: ['7.07.03'], q: 'Work out the distance once round the track. Give your answer to 1 decimal place.', marks: 3, unit: 'm', a: `${P1.toFixed(1)} m`, w: [['M1', `The two ends make a whole circle: π × ${D} = ${cut((Math.PI * D), 2)}…`], ['M1', `Add the two straight sides: 2 × ${L} = ${2 * L}`], ['A1', `${2 * L} + ${cut((Math.PI * D), 2)}… = ${P1.toFixed(1)}`]] },
      { own: 'Use the π key on your calculator.', pre: `A bicycle wheel has a diameter of ${d} cm.`, t: ['6.11.06', '7.07.01'], q: 'How far does the bicycle move when the wheel turns once? Give your answer to 1 decimal place.', marks: 2, unit: 'cm', a: `${c.toFixed(1)} cm`, w: [['M1', `Circumference = π × ${d}`], ['A1', `= ${cut(c, 3)}… = ${c.toFixed(1)}`]], note: 'Answers from π = 3.14 or 3.142 earn the method marks only.' },
      { own: true, t: ['6.11.06', '7.07.01'], needs: [1], q: `The bicycle travels ${K} metres. How many **complete** turns does the wheel make?`, marks: 2, unit: 'turns', a: `${Math.floor(t)} turns`, w: [['M1', `${K} m = ${100 * K} cm, then ${100 * K} ÷ ${cut(c, 2)}…`], ['A1', `= ${cut(t, 2)}…, so ${Math.floor(t)} complete turns`]], note: 'Round down: the last turn is not finished. Follow through from the distance in part (b).' },
    ] };
  });

  /* ---------------- C12 speed, distance and time (7) ---------------- */
  /** hours as a decimal for times that stop, such as 1.4 */
  const H = (m) => F.n(m / 60);
  RS.paperQ('C12', 'train-and-car', (r) => {
    const t1 = r.pick([75, 105, 135, 150, 165, 195]), v1 = 4 * r.int(21, 40), d1 = v1 * t1 / 60;
    const ms = 5 * r.int(2, 11);
    let m, v2; do { m = r.pick([72, 75, 84, 96, 105, 108, 132, 135, 144, 156]); v2 = r.pick([40, 45, 50, 55, 60, 64, 65, 70, 80]); } while ((v2 * m) % 60);
    const d2 = v2 * m / 60, st = 5 * r.int(98, 170), en = st + m;
    return { parts: [
      { t: ['7.15.05'], q: `A train travels ${d1} km in ${HM(t1)}. Work out its average speed.`, marks: 2, unit: 'km/h', a: `${v1} km/h`, w: [['M1', `${HM(t1)} = ${H(t1)} hours, then ${d1} ÷ ${H(t1)}`], ['A1', `= ${v1}`]], note: `Using ${Math.floor(t1 / 60)}.${t1 % 60} hours earns no marks: there are 60 minutes in an hour.` },
      { t: ['7.15.02'], q: `Another train is travelling at ${ms * 3.6} km/h. Change this speed to metres per second.`, marks: 2, unit: 'm/s', a: `${ms} m/s`, w: [['M1', `${ms * 3.6} × 1000 = ${ms * 3600} metres in one hour, then ÷ 3600`], ['A1', `= ${ms}`]], note: 'Dividing by 3.6 is also a correct method.' },
      { t: ['7.15.04'], q: `A car leaves home at ${clock(st)} and travels ${d2} km at an average speed of ${v2} km/h. At what time does the car arrive?`, marks: 3, a: clock(en), w: [['M1', `Time = ${d2} ÷ ${v2} = ${H(m)} hours`], ['M1', `${F.n(F.round(m / 60 - Math.floor(m / 60), 4))} × 60 = ${m % 60}, so ${HM(m)}`], ['A1', `${clock(st)} + ${HM(m)} = ${clock(en)}`]], note: en >= 780 ? `Accept ${Math.floor(en / 60) - 12}:${clock(en).slice(3)} pm.` : undefined },
    ] };
  });

  RS.paperQ('C12', 'coach-with-a-stop', (r) => {
    let t1, v1, d1, t2, v2, d2, s, T, av; do {
      t1 = r.pick([75, 90, 105, 135, 150]); v1 = 4 * r.int(14, 24); d1 = v1 * t1 / 60; t2 = r.pick([30, 45, 60, 75, 90, 105]); v2 = r.int(44, 92); d2 = v2 * t2 / 60; s = r.pick([15, 30, 45]); T = t1 + t2 + s; av = 60 * (d1 + d2) / T;
    } while (d2 % 1 || av % 1 || T % 60 === 0 && T < 180 || Math.abs(v1 - v2) < 8 || av === (v1 + v2) / 2 || t1 === t2);
    let m, v3; do { m = r.pick([72, 78, 84, 96, 102, 108, 114, 126, 132, 138, 144]); v3 = r.pick([40, 45, 50, 55, 60, 65, 70, 80]); } while ((v3 * m) % 60 || v3 === v1);
    const d3 = v3 * m / 60;
    return { parts: [
      { t: ['7.15.04'], q: `A lorry travels ${d3} km at an average speed of ${v3} km/h. How long does this take? Give your answer in hours and minutes.`, marks: 2, a: HM(m), w: [['M1', `${d3} ÷ ${v3} = ${H(m)} hours`], ['A1', `${F.n(F.round(m / 60 - Math.floor(m / 60), 4))} × 60 = ${m % 60}, so ${HM(m)}`]], note: `Reading ${H(m)} hours as ${Math.floor(m / 60)} ${m < 120 ? 'hour' : 'hours'} ${F.n(F.round((m % 60) / 6, 1))} minutes is a common mistake. Give M1 A0 if the division is shown.` },
      { t: ['7.15.03'], q: `A coach travels at an average speed of ${v1} km/h for ${HM(t1)}. How far does it travel?`, marks: 2, unit: 'km', a: `${d1} km`, w: [['M1', `${HM(t1)} = ${H(t1)} hours, then ${v1} × ${H(t1)}`], ['A1', `= ${d1}`]] },
      { t: ['7.15.06'], needs: [1], q: `The coach then stops for ${s} minutes. After the stop it travels another ${d2} km in ${HM(t2)}. Work out the average speed for the coach’s whole journey, including the stop.`, marks: 3, unit: 'km/h', a: `${av} km/h`, w: [['M1', `Total distance = ${d1} + ${d2} = ${d1 + d2} km`], ['M1', `Total time = ${T % 60 ? HM(T) + ' = ' : ''}${H(T)} hours`], ['A1', `${d1 + d2} ÷ ${H(T)} = ${av}`]], note: 'Follow through from the distance in part (b). Finding the mean of two speeds earns no marks.' },
    ] };
  });

  RS.paperQ('C12', 'who-arrives-first', (r) => {
    const [D1, T1] = r.pick([[200, 25], [200, 32], [400, 64], [300, 48], [300, 40], [150, 20], [800, 160], [100, 16], [200, 40], [240, 50], [360, 75], [270, 60], [180, 25]]), v = D1 / T1, kmh = F.round(v * 3.6, 4);
    const [a, b] = two(r); let D, va, vb, ta, tb, g; do { D = r.int(8, 26); va = r.pick([12, 15, 16, 18, 20]); vb = r.pick([24, 25, 30, 32, 36, 40]); ta = 60 * D / va; tb = 60 * D / vb; g = 5 * r.int(3, 8); } while (ta % 1 || tb % 1 || Math.abs(ta - tb - g) < 3 || Math.abs(ta - tb - g) > 14 || ta % 60 === 0);
    const st = 5 * r.int(110, 170), ea = st + ta, eb = st + g + tb, first = ea < eb ? a : b;
    return { parts: [
      { t: ['7.15.05'], q: `An athlete runs ${D1} metres in ${T1} seconds. Work out the athlete’s average speed in metres per second.`, marks: 1, space: 0, unit: 'm/s', a: `${v} m/s`, w: [['B1', `${D1} ÷ ${T1} = ${v}`]] },
      { t: ['7.15.02'], needs: [0], q: 'Change this speed to kilometres per hour.', marks: 2, unit: 'km/h', a: `${kmh} km/h`, w: [['M1', `${v} × 3600 = ${v * 3600} metres in one hour, then ÷ 1000`], ['A1', `= ${kmh}`]], note: 'Multiplying by 3.6 is also a correct method. Follow through from part (a).' },
      { t: ['7.15.04'], q: `${a} and ${b} travel ${D} km along the same road to a beach. ${a} leaves at ${clock(st)} and cycles at an average speed of ${va} km/h. ${b} leaves ${g} minutes later and goes by moped at an average speed of ${vb} km/h. Who arrives first, and by how many minutes?`, marks: 4, a: `${first}, by ${Math.abs(ea - eb)} minutes`, w: [['M1', `${a}: ${D} ÷ ${va} × 60 = ${ta} minutes`], ['M1', `${b}: ${D} ÷ ${vb} × 60 = ${tb} minutes`], ['A1', `${a} arrives at ${clock(ea)} and ${b} at ${clock(eb)}`], ['A1', `${first} is first, by ${Math.abs(ea - eb)} minutes`]], note: `Comparing ${ta} minutes with ${g} + ${tb} = ${g + tb} minutes is as good as finding the arrival times.` },
    ] };
  });
})();
