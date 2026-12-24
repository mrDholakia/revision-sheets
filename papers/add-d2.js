/* Unstuck. Copyright (c) 2026 Mr Dholakia. All rights reserved. See LICENSE. */
/* Additional paper, slots D06 to D10: sequences, speed, percentages and ratio, averages with algebra, angles and polygons. */
(function () {
  const RS = window.RS, F = RS.fmt, { regular, SHADE } = RS.PK, M = F.MINUS;
  /** money from whole pence: £45 or £40.80 */
  const P = (p) => '£' + (p % 100 ? (p / 100).toFixed(2) : String(p / 100));
  /** a length of time in words, and the same time in hours as a number or a mixed number, from minutes */
  const HM = (m) => { const h = Math.floor(m / 60), k = m % 60; return [h ? h + (h === 1 ? ' hour' : ' hours') : '', k ? k + (k === 1 ? ' minute' : ' minutes') : ''].filter(Boolean).join(' '); };
  const hrs = (m) => (m * 10 % 6 ? F.mixed(m, 60) : F.n(m / 60));
  const hrsW = (m) => hrs(m) + (Math.round(m) === 60 ? ' hour' : ' hours');
  const sum = (a) => a.reduce((s, v) => s + v, 0), rad = (t) => t * Math.PI / 180;
  const whole = (v) => Math.abs(v - Math.round(v)) < 1e-7, one = (v) => whole(v * 10); // whole, or at most 1 decimal place
  /** the first digits of a longer decimal, cut off (not rounded), for lines ending in … */
  const cut = (v, dp) => (Math.floor(v * 10 ** dp + 1e-7) / 10 ** dp).toFixed(dp);
  /** k different names */
  const names = (r, k) => { const out = []; while (out.length < k) { const n = r.name(); if (!out.includes(n)) out.push(n); } return out; };
  const ord = (n) => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
  /** a table of rows of text. cw: column widths, rh: row height; the first row and column are shaded */
  const table = (rows, cw, rh) => ({ w: sum(cw) + 1, h: rows.length * rh + 1, draw(d) {
    rows.forEach((row, i) => { let x = 0.5; const y = 0.5 + i * rh; row.forEach((t, j) => {
      d.poly([[x, y], [x + cw[j], y], [x + cw[j], y + rh], [x, y + rh]], { w: 0.25, fill: i === 0 || j === 0 ? SHADE : [255, 255, 255] });
      d.text(String(t), x + cw[j] / 2, y + rh / 2, { size: 9, bold: i === 0 || j === 0 }); x += cw[j];
    }); });
  } });

  /* ---------------- D06 sequences and patterns (7) ---------------- */
  RS.paperQ('D06', 'two-sequences-meet', (r) => {
    let d1, d2, s1, n, s2, c1, c2; do { d1 = r.int(4, 9); d2 = r.not(3, 8, [d1]); s1 = r.int(2, 25); n = r.int(11, 24); s2 = s1 + (d1 + d2) * (n - 1); c1 = s1 - d1; c2 = s2 + d2; } while (!c1 || s2 < 90);
    const A = F.expr([[d1, 'n'], [c1, '']]), B = `${c2} ${M} ${d2}n`, v = s1 + d1 * (n - 1);
    return { q: `Here are the first four terms of two sequences.\nSequence A:  ${[0, 1, 2, 3].map((i) => s1 + i * d1).join(',  ')}\nSequence B:  ${[0, 1, 2, 3].map((i) => s2 - i * d2).join(',  ')}`, parts: [
      { t: ['7.18.03'], q: 'Work out the nth term of sequence A.', marks: 2, a: A, w: [['M1', `The terms go up by ${d1}, so ${d1}n`], ['A1', `${s1} ${M} ${d1} = ${F.n(c1)}, so ${A}`]] },
      { t: ['7.18.03'], q: 'Work out the nth term of sequence B.', marks: 2, a: B, w: [['M1', `The terms go down by ${d2}, so ${M}${d2}n`], ['A1', `${s2} + ${d2} = ${c2}, so ${B}`]], note: `Accept ${M}${d2}n + ${c2}.` },
      { t: ['7.18.04'], needs: [0, 1], q: 'One number is in the same position in both sequences. Work out its position and its value.', marks: 3, space: 30, lines: ['Position', 'Value'], a: `The ${ord(n)} term, which is ${v}`, w: [['M1', `${A} = ${B}`], ['M1', `${d1 + d2}n = ${c2 - c1}, so n = ${n}`], ['A1', `${d1} × ${n} ${F.signed(c1)} = ${v}`]], note: 'Follow through for the method marks from the answers to parts (a) and (b). Listing terms until they match can earn full marks.' },
    ] };
  });

  RS.paperQ('D06', 'match-patterns', (r) => {
    const kind = r.pick(['two rows of squares', 'three rows of squares', 'hexagons']), hex = kind === 'hexagons', rows = kind === 'two rows of squares' ? 2 : 3;
    const a = hex ? 5 : 2 * rows + 1, b = hex ? 1 : rows, f = (n) => a * n + b, [n1, n2] = names(r, 2);
    const N = r.int(14, 38), left = r.int(1, a - 1), X = f(N) + left, k = r.int(11, 29), T = f(k) + f(k + 1), s = hex ? 7.2 : rows === 2 ? 10.2 : 8.4, cell = hex ? s * Math.sqrt(3) : s;
    const H = hex ? 2 * s : rows * s, gap = 14, dia = { w: 6 * cell + 2 * gap + 4, h: H + 9, draw(d) {
      const stick = (x1, y1, x2, y2) => { const e = hex ? 0.14 : 0.11, u = [x1 + (x2 - x1) * e, y1 + (y2 - y1) * e], v = [x2 - (x2 - x1) * e, y2 - (y2 - y1) * e]; d.line(...u, ...v, { w: 0.6, color: [150, 110, 60] }); d.circle(...v, 0.5, { fill: [180, 60, 50], color: [180, 60, 50], w: 0.1 }); };
      let x = 2; for (let n = 1; n <= 3; n++) {
        const y = 1;
        if (hex) { const h = cell / 2; for (let i = 0; i < n; i++) { const X0 = x + i * cell; stick(X0, y + s / 2, X0 + h, y); stick(X0 + h, y, X0 + cell, y + s / 2); stick(X0, y + 1.5 * s, X0 + h, y + 2 * s); stick(X0 + cell, y + 1.5 * s, X0 + h, y + 2 * s); } for (let i = 0; i <= n; i++) stick(x + i * cell, y + s / 2, x + i * cell, y + 1.5 * s); }
        else { for (let j = 0; j <= rows; j++) for (let i = 0; i < n; i++) stick(x + i * s, y + j * s, x + (i + 1) * s, y + j * s); for (let i = 0; i <= n; i++) for (let j = 0; j < rows; j++) stick(x + i * s, y + j * s, x + i * s, y + (j + 1) * s); }
        d.text('Pattern ' + n, x + n * cell / 2, H + 5.5, { size: 9 }); x += n * cell + gap;
      }
    } };
    return { q: 'These patterns are made from matches.', diagram: dia, parts: [
      { t: ['7.18.07', '7.18.03'], q: 'Write an expression for the number of matches in Pattern n.', marks: 2, a: `${a}n + ${b}`, w: [['M1', `The patterns use ${f(1)}, ${f(2)} and ${f(3)} matches. The number goes up by ${a}, so ${a}n`], ['A1', `${f(1)} ${M} ${a} = ${b}, so ${a}n + ${b}`]] },
      { t: ['7.18.07', '7.18.04'], needs: [0], q: `${n1} has ${X} matches and makes the largest pattern possible. Which pattern is it, and how many matches are left over?`, marks: 2, space: 24, lines: ['Pattern', 'Matches left over'], a: `Pattern ${N}, with ${left} left over`, w: [['M1', `${X} ${M} ${b} = ${X - b}, then ${X - b} ÷ ${a} = ${one((X - b) / a) ? F.n(F.round((X - b) / a, 1)) : cut((X - b) / a, 2) + '…'}`], ['A1', `Pattern ${N} uses ${a} × ${N} + ${b} = ${f(N)}, and ${X} ${M} ${f(N)} = ${left}`]], note: 'Follow through for the M1 from the expression in part (a).' },
      { t: ['7.18.07', '7.18.04'], needs: [0], q: `${n2} makes two patterns, one straight after the other in the sequence. Together they use exactly ${T} matches. Which two patterns are they?`, marks: 3, space: 32, a: `Patterns ${k} and ${k + 1}`, w: [['M1', `Pattern n + 1 uses ${a}(n + 1) + ${b} = ${a}n + ${a + b}`], ['M1', `${a}n + ${b} + ${a}n + ${a + b} = ${T}, so ${2 * a}n = ${T - a - 2 * b}`], ['A1', `n = ${k}, so Patterns ${k} and ${k + 1}`]], note: `Trying numbers near half of ${T} can earn full marks if both patterns are checked.` },
    ] };
  });

  RS.paperQ('D06', 'square-based-term', (r) => {
    const k = r.pick([1, 2, 3]), c = r.not(1 - k, 15, [0]), N = r.int(12, 19), yes = r.chance(0.5), dl = yes ? 0 : r.pick([-5, -3, -2, 2, 3, 5]), V = k * (N * N + dl) + c, m = r.not(11, 24, [N, N - 1]), D = k * (2 * m + 1), K = k === 1 ? '' : k;
    const T = (v) => `${K}${v}^2 ${F.signed(c)}`, inv = V - c, q = N * N + dl;
    return { q: `The nth term of a sequence is ${T('n')}.`, parts: [
      { t: ['7.18.06'], q: 'Work out the first term and the tenth term.', marks: 2, space: 12, lines: ['First term', 'Tenth term'], a: `${F.n(k + c)} and ${100 * k + c}`, w: [['B1', `${k === 1 ? '' : k + ' × '}1^2 ${F.signed(c)} = ${F.n(k + c)}`], ['B1', `${k === 1 ? '' : k + ' × '}10^2 ${F.signed(c)} = ${100 * k + c}`]], note: k === 1 ? undefined : `Squaring ${k}n instead of n is a mistake: only n is squared.` },
      { t: ['7.18.05'], q: `Is ${V} a term of this sequence? Show working to explain your answer.`, marks: 2, line: false, a: yes ? `Yes, it is the ${ord(N)} term` : 'No, because n would not be a whole number', w: [['M1', `${T('n')} = ${V}, so ${k === 1 ? '' : `${K}n^2 = ${inv} and `}n^2 = ${q}`], ['A1', yes ? `√${q} = ${N}, so ${V} is the ${ord(N)} term` : `√${q} = ${cut(Math.sqrt(q), 2)}…, which is not whole, so ${V} is not a term`]], note: yes ? undefined : `Also accept: the ${ord(Math.floor(Math.sqrt(q)))} term is ${k * Math.floor(Math.sqrt(q)) ** 2 + c} and the ${ord(Math.floor(Math.sqrt(q)) + 1)} term is ${k * (Math.floor(Math.sqrt(q)) + 1) ** 2 + c}, so ${V} is missed.` },
      { t: ['7.18.04'], q: `Two terms are next to each other in the sequence. The difference between them is ${D}. Work out the positions of these two terms.`, marks: 3, space: 35, a: `The ${ord(m)} and ${ord(m + 1)} terms`, w: [['M1', `Term n + 1 ${M} term n = ${K}(n + 1)^2 ${M} ${K}n^2`], ['M1', `= ${k === 1 ? '2n + 1' : `${2 * k}n + ${k}`}, so ${k === 1 ? '2n + 1' : `${2 * k}n + ${k}`} = ${D}`], ['A1', `n = ${m}, so the ${ord(m)} and ${ord(m + 1)} terms`]], note: `Also accept the pattern of differences: ${[1, 2, 3].map((i) => k * (2 * i + 1)).join(', ')}, … has nth term ${k === 1 ? '2n + 1' : `${2 * k}n + ${k}`}.` },
    ] };
  });

  /* ---------------- D07 speed, distance and time (7) ---------------- */
  RS.paperQ('D07', 'there-and-back', (r) => {
    const [who, asks, go, place, D0, D1, lo, hi, top] = r.pick([['A cyclist', 'cyclist', 'rides', 'a lake', 24, 60, 12, 20, 32], ['A coach', 'driver', 'travels', 'a castle', 90, 210, 40, 60, 100]]);
    let D, v1, v2, t1, t2, av, V, w, tt; do {
      D = 3 * r.int(D0 / 3, D1 / 3); v1 = r.int(lo, hi); v2 = r.int(v1 + 2, top); t1 = D / v1 * 60; t2 = D / v2 * 60; av = 2 * D / (t1 + t2) * 60;
      V = r.int(v1 + 1, top); tt = 2 * D / V * 60; w = D / (tt - t1) * 60;
    } while (!whole(t1) || !whole(t2) || (Math.round(t1) % 15 && Math.round(t1) % 10) || Math.round(t1) % 60 === 0 || !one(av) || !whole(tt) || w < v1 || w > top || !whole(w) || w === v2 || av === (v1 + v2) / 2 || V === av || Math.abs(w - V) < 1);
    [t1, t2, tt, w] = [t1, t2, tt, w].map(Math.round); av = F.round(av, 1);
    return { q: `${who} ${go} ${D} km to ${place} at an average speed of ${v1} km/h. The journey back is along the same road, at an average speed of ${v2} km/h.`, parts: [
      { t: ['7.15.04'], q: 'How long does the journey to ' + place.replace(/^a /, 'the ') + ' take? Give your answer in hours and minutes.', marks: 1, a: HM(t1), w: [['B1', `${D} ÷ ${v1} = ${hrsW(t1)}`]], space: 0 },
      { t: ['7.15.06'], needs: [0], q: `Work out the average speed for the whole journey, there and back.`, marks: 3, unit: 'km/h', a: `${F.n(av)} km/h`, w: [['M1', `Time back = ${D} ÷ ${v2} = ${hrsW(t2)}${t2 % 60 ? ` (${HM(t2)})` : ''}`], ['M1', `Total distance ÷ total time = ${2 * D} ÷ ${hrs(t1 + t2)}`], ['A1', `= ${F.n(av)}`]], note: `${F.n((v1 + v2) / 2)} km/h is the mean of the two speeds. It earns no marks, because the two journeys take different times.` },
      { t: ['7.15.06'], needs: [0], q: `Next week the journey there is again at ${v1} km/h. The ${asks} wants the average speed for the whole journey to be ${V} km/h. What must the average speed on the way back be?`, marks: 3, unit: 'km/h', a: `${w} km/h`, w: [['M1', `Total time = ${2 * D} ÷ ${V} = ${hrsW(tt)}`], ['M1', `Time back = ${HM(tt)} ${M} ${HM(t1)} = ${HM(tt - t1)}`], ['A1', `${D} ÷ ${hrs(tt - t1)} = ${w}`]], note: 'Follow through from the time in part (a).' },
    ] };
  });

  RS.paperQ('D07', 'three-stage-race', (r) => {
    let d1, t1, s1, d2, v2, t2, d3, v3, t3, ch, T, av; do {
      d1 = r.pick([600, 750, 900, 1000, 1200, 1500]); s1 = r.pick([0.8, 0.9, 1, 1.1, 1.2, 1.25]); t1 = d1 / s1; d2 = r.pick([18, 20, 24, 27, 30, 36, 40]); v2 = r.int(22, 36); t2 = d2 / v2 * 3600; d3 = r.pick([5, 6, 7.5, 8, 9, 10]); v3 = r.pick([2.5, 3, 3.2, 3.6, 3.75, 4]); t3 = d3 * 1000 / v3; ch = r.int(3, 7);
      T = t1 + t2 + t3 + ch * 60; av = (d1 / 1000 + d2 + d3) / T * 3600;
    } while (![t1, t2, t3].every(whole) || T % 60 > 0.001 || t1 % 60 < 1 || t2 % 60 > 0.001 || Math.abs(av * 10 % 1 - 0.5) < 0.12 || T > 11000 || T % 3600 < 1 || one(av));
    [t1, t2, t3, T] = [t1, t2, t3, T].map(Math.round); const ms = (t) => (t % 60 ? `${Math.floor(t / 60)} minutes ${t % 60} seconds` : `${t / 60} minutes`), n = r.name(), dist = d1 / 1000 + d2 + d3;
    return { q: `${n} takes part in a race with three stages. The table shows information about each stage.`, diagram: table([['Stage', 'Distance', 'Time or average speed'], ['Swim', `${d1} m`, ms(t1)], ['Cycle', `${d2} km`, `${v2} km/h`], ['Run', `${F.n(d3)} km`, `${F.n(v3)} m/s`]], [22, 28, 48], 7), parts: [
      { t: ['7.15.05'], q: `Work out ${n}’s average speed for the swim in metres per second.`, marks: 2, unit: 'm/s', a: `${F.n(s1)} m/s`, w: [['M1', `${ms(t1)} = ${t1} seconds, then ${d1} ÷ ${t1}`], ['A1', `= ${F.n(s1)}`]] },
      { t: ['7.15.04'], q: `Between the stages ${n} spends a total of ${ch} minutes changing clothes and shoes. Work out the total time for the whole race. Give your answer in hours and minutes.`, marks: 3, space: 38, a: HM(T / 60), w: [['M1', `Cycle: ${d2} ÷ ${v2} = ${hrsW(t2 / 60)} = ${t2 / 60} minutes`], ['M1', `Run: ${d3 * 1000} ÷ ${F.n(v3)} = ${t3} seconds${t3 >= 60 ? ' = ' + ms(t3) : ''}`], ['A1', `Add the swim, ${ms(t1)}, and ${ch} minutes: total ${T / 60} minutes = ${HM(T / 60)}`]] },
      { t: ['7.15.06'], needs: [1], q: 'Work out the average speed for the whole race, including the time spent changing. Give your answer in km/h to 1 decimal place.', marks: 2, unit: 'km/h', a: `${av.toFixed(1)} km/h`, w: [['M1', `Total distance = ${F.n(d1 / 1000)} + ${d2} + ${F.n(d3)} = ${F.n(dist)} km, then ${F.n(dist)} ÷ ${hrs(T / 60)}`], ['A1', `= ${cut(av, 3)}… = ${av.toFixed(1)}`]], note: 'Follow through from the total time in part (b).' },
    ] };
  });

  RS.paperQ('D07', 'arrive-on-time', (r) => {
    let D, T, t1, d1, v1, v2, w, u, B, x; do {
      D = 5 * r.int(28, 60); T = 15 * r.int(9, 17); t1 = r.pick([40, 45, 50, 70, 75, 80, 100, 105]); v1 = r.int(36, 64); d1 = v1 * t1 / 60; v2 = (D - d1) / (T - t1) * 60;
      w = 5 * r.int(18, 21); u = 5 * r.int(8, 12); B = 15 * r.int(9, 17); x = (D - u * B / 60) / (w - u) * 60;
    } while (!whole(d1) || !whole(v2) || v2 > 100 || v2 < v1 + 12 || !whole(x) || x < 65 || x > B - 30 || x % 5 > 0.001 || Math.round(x) % 60 === 0 || B === T);
    x = Math.round(x); v2 = Math.round(v2); d1 = Math.round(d1);
    return { q: `A delivery driver has to travel ${D} km and must arrive ${HM(T)} after setting off.`, parts: [
      { t: ['7.15.05'], q: `Because of roadworks, the driver has gone only ${d1} km after ${HM(t1)}. Work out the average speed so far.`, marks: 2, unit: 'km/h', a: `${v1} km/h`, w: [['M1', `${HM(t1)} = ${hrsW(t1)}, then ${d1} ÷ ${hrs(t1)}`], ['A1', `= ${v1}`]] },
      { t: ['7.15.05'], needs: [0], q: 'What average speed is needed for the rest of the journey to arrive exactly on time?', marks: 2, unit: 'km/h', a: `${v2} km/h`, w: [['M1', `${D} ${M} ${d1} = ${D - d1} km left, and ${HM(T)} ${M} ${HM(t1)} = ${HM(T - t1)} left`], ['A1', `${D - d1} ÷ ${hrs(T - t1)} = ${v2}`]] },
      { t: ['7.15.06'], solo: true, q: `The journey back is also ${D} km and takes ${HM(B)}. The driver travels at ${w} km/h on the motorway and at ${u} km/h on the other roads. How long is spent on the motorway? Give your answer in hours and minutes.`, marks: 3, space: 38, a: HM(x), w: [['M1', `Let the motorway take t hours. The other roads take (${hrs(B)} ${M} t) hours`], ['M1', `${w}t + ${u}(${hrs(B)} ${M} t) = ${D}`], ['A1', `${w - u}t = ${F.n(F.round(D - u * B / 60, 4))}, so t = ${hrsW(x)} = ${HM(x)}`]], note: `Another method: all ${HM(B)} at ${u} km/h gives ${F.n(F.round(u * B / 60, 4))} km. The other ${F.n(F.round(D - u * B / 60, 4))} km come from the extra ${w - u} km/h.` },
    ] };
  });

  /* ---------------- D08 percentages and ratio (7) ---------------- */
  RS.paperQ('D08', 'camping-shop', (r) => {
    const p = r.pick([12, 15, 18, 30, 35]), o = r.int(41, 118), [item, big] = r.pick([['tent', 'rucksack'], ['sleeping bag', 'camp stove'], ['pair of boots', 'raincoat']]);
    let a, b, net; do { a = r.pick([10, 15, 20, 25, 30, 35, 40, 60]); b = r.pick([10, 15, 20, 25, 30, 35, 40, 45]); net = (100 + a) * (100 - b) / 100 - 100; } while (!one(net) || Math.abs(net) < 1.5 || a === b || b === p);
    net = F.round(net, 1); const word = net > 0 ? 'increase' : 'decrease';
    let g, N; do { g = r.pick([5, 10, 20, 30, 40, 60]); N = 20 * r.int(12, 90); } while (!whole(N * g / 100) || !whole(N * (100 + g) * (100 + g) / 10000) || g === a);
    const mid = Math.round(N * (100 + g) / 100), now = Math.round(N * (100 + g) ** 2 / 10000);
    return { q: 'These questions are about a camping shop.', parts: [
      { t: ['7.19.09'], own: true, q: `In a sale, all prices are reduced by ${p}%. A ${item} costs ${P(o * (100 - p))} in the sale. What was the price before the sale?`, marks: 2, a: `£${o}`, w: [['M1', `100% ${M} ${p}% = ${100 - p}%, so ${P(o * (100 - p))} ÷ ${F.n((100 - p) / 100)}`], ['A1', `= £${o}`]], note: `Adding ${p}% to the sale price is a mistake: the ${p}% is of the price before the sale.` },
      { t: ['7.19.04'], own: true, q: `The price of a ${big} goes up by ${a}%. Later this new price goes down by ${b}%. Work out the overall percentage change in the price. Say whether it is an increase or a decrease.`, marks: 3, a: `${F.n(Math.abs(net))}% ${word}`, w: [['M1', `Multipliers ${F.n((100 + a) / 100)} and ${F.n((100 - b) / 100)}`], ['M1', `${F.n((100 + a) / 100)} × ${F.n((100 - b) / 100)} = ${F.n(F.round((100 + net) / 100, 4))}`], ['A1', `${F.n(F.round(100 + net, 2))}% of the first price, so a ${F.n(Math.abs(net))}% ${word}`.replace('a 8% ', 'an 8% ').replace('a 11% ', 'an 11% ').replace('a 18% ', 'an 18% ')]], note: 'Choosing a starting price such as £100 is also a correct method.' },
      { t: ['7.19.09'], own: true, q: `The shop has a website. The number of customers on the website has gone up by ${g}% each year. This year there are ${F.n(now)} customers. How many were there two years ago?`, marks: 2, unit: 'customers', a: `${N} customers`, w: [['M1', `${now} ÷ ${F.n((100 + g) / 100)} = ${mid}, then ${mid} ÷ ${F.n((100 + g) / 100)}`], ['A1', `= ${N}`]], note: `${now} ÷ ${F.n((100 + g) / 100)}^2 is the same method.` },
    ] };
  });

  RS.paperQ('D08', 'swimming-club', (r) => {
    let a, b, k, p, q, u, v, J, S, tot, g, pc, J2, S2; do {
      a = r.int(2, 7); b = r.int(a + 1, 9); k = r.int(8, 40); J = a * k; S = b * k; tot = J + S; p = 5 * r.int(5, 15); q = 5 * r.int(5, 15); g = (J * p + S * q) / 100; pc = 100 * g / tot;
      u = r.pick([10, 15, 20, 25, 30, 40, 50, 60]); v = r.pick([5, 10, 15, 20, 25, 30]); J2 = J * (100 + u) / 100; S2 = S * (100 - v) / 100;
    } while (F.gcd(a, b) > 1 || tot > 320 || p === q || ![J * p / 100, S * q / 100, J2, S2].every(whole) || !one(pc) || b - a === 1 || J2 === S2 || [J2, S2].some((z) => z / F.gcd(Math.round(J2), Math.round(S2)) > 25));
    [J2, S2, g] = [J2, S2, g].map(Math.round); pc = F.round(pc, 1); const h = F.gcd(J2, S2);
    return { q: `In a swimming club, the ratio of juniors to seniors is ${a} : ${b}. There are ${S - J} more seniors than juniors.`, parts: [
      { t: ['7.14.04'], q: 'How many members does the club have altogether?', marks: 2, unit: 'members', a: `${tot} members`, w: [['M1', `${b} ${M} ${a} = ${b - a} parts, so one part = ${S - J} ÷ ${b - a} = ${k}`], ['A1', `${a + b} × ${k} = ${tot}`]] },
      { t: ['7.19.03'], needs: [0], q: `${p}% of the juniors and ${q}% of the seniors can dive. What percentage of all the members can dive?`, marks: 3, unit: '%', a: `${F.n(pc)}%`, w: [['M1', `Juniors: ${F.n(p / 100)} × ${J} = ${J * p / 100}.  Seniors: ${F.n(q / 100)} × ${S} = ${S * q / 100}`], ['M1', `{${J * p / 100} + ${S * q / 100}|${tot}} × 100`], ['A1', `= ${F.n(pc)}%`]], note: `${F.n((p + q) / 2)}%, the mean of the two percentages, earns no marks. The groups are not the same size.` },
      { t: ['7.14.04'], needs: [0], q: `Next year the number of juniors will go up by ${u}% and the number of seniors will go down by ${v}%. Work out the new ratio of juniors to seniors in its simplest form.`, marks: 2, a: `${J2 / h} : ${S2 / h}`, w: [['M1', `Juniors: ${J} × ${F.n((100 + u) / 100)} = ${J2}.  Seniors: ${S} × ${F.n((100 - v) / 100)} = ${S2}`], ['A1', `${J2} : ${S2} = ${J2 / h} : ${S2 / h}`]], note: `Working with the ratio, ${a} × ${F.n((100 + u) / 100)} : ${b} × ${F.n((100 - v) / 100)}, is also a correct method.` },
    ] };
  });

  RS.paperQ('D08', 'savings-and-stickers', (r) => {
    const [A, B, C, E] = names(r, 4); let p, a, b, k, y; do { p = r.pick([15, 30, 35, 40, 45, 60, 65]); a = r.int(2, 9); b = r.int(2, 9); k = r.int(8, 30); y = b * k * (100 - p); } while (F.gcd(a, b) > 1 || a === b || b * k < 40 || b * k % 10 === 0);
    let c, d, m, g, h, x, z; do { c = r.int(3, 9); d = r.int(1, c - 1); m = r.int(4, 14); g = r.int(3, 18); x = c * m - g; z = d * m + g; h = F.gcd(x, z); } while (F.gcd(c, d) > 1 || x < 1 || Math.max(x, z) / h > 7 || x === z || (c * z / h - d * x / h) === 0 || c * m > 90);
    const X = x / h, Z = z / h, coef = Z * c - X * d, rhs = g * (X + Z); // Z(cn − g) = X(dn + g)
    const side = (q, t) => (q === 1 ? t.replace(/[()]/g, '') : q + t);
    return { parts: [
      { t: ['7.19.09'], own: true, q: `${A} has some savings. ${A} spends ${p}% of the savings on a coat and has ${P(y)} left. How much did ${A} have before buying the coat?`, marks: 2, a: `£${b * k}`, w: [['M1', `100% ${M} ${p}% = ${100 - p}%, so ${P(y)} ÷ ${F.n((100 - p) / 100)}`], ['A1', `= £${b * k}`]] },
      { t: ['7.14.04'], needs: [0], own: true, q: `Before ${A} bought the coat, the ratio of ${B}’s savings to ${A}’s savings was ${a} : ${b}. How much did the two of them have altogether?`, marks: 2, a: `£${(a + b) * k}`, w: [['M1', `One part = £${b * k} ÷ ${b} = £${k}`], ['A1', `${a + b} × £${k} = £${(a + b) * k}`]], note: 'Follow through from the answer to part (a).' },
      { t: ['7.14.04'], own: true, q: `${C} and ${E} have stickers in the ratio ${c} : ${d}. ${C} gives ${g} stickers to ${E}. The ratio of ${C}’s stickers to ${E}’s stickers is now ${X} : ${Z}. How many stickers did ${C} have at the start?`, marks: 3, space: 38, unit: 'stickers', a: `${c * m} stickers`, w: [['M1', `At the start they have ${c}n and ${d === 1 ? '' : d}n. Now they have ${c}n ${M} ${g} and ${d === 1 ? '' : d}n + ${g}`], ['M1', `${side(Z, `(${c}n ${M} ${g})`)} = ${side(X, `(${d === 1 ? '' : d}n + ${g})`)}, so ${F.term(coef, 'n')} = ${rhs}${coef === 1 ? '' : ` and n = ${m}`}`], ['A1', `${c} × ${m} = ${c * m}`]], note: `Check: ${c * m} and ${d * m} become ${x} and ${z}. A correct answer from trying numbers that fit both ratios earns full marks.` },
    ] };
  });

  /* ---------------- D09 averages and algebra (6) ---------------- */
  RS.paperQ('D09', 'five-cards', (r) => {
    let x, p, q, c, v, S, sv, e; do { x = r.int(4, 12); p = r.int(2, 9); q = r.int(1, 7); c = r.int(5, 30); v = [x, x + p, 2 * x, 3 * x - q, c]; S = sum(v); sv = v.slice().sort((a, b) => a - b); e = r.int(1, 3); } while (S % 5 || new Set(v).size < 5 || p === q || c === p || S / 5 === sv[2] || p - q + c < 1);
    const m = S / 5, ex = ['x', `x + ${p}`, '2x', `3x ${M} ${q}`, String(c)], ix = r.shuffle([0, 1, 2, 3, 4]), six = 6 * (m + e) - S, k = p - q + c;
    const dia = { w: 5 * 25 - 3, h: 15, draw(d) { ix.forEach((i, j) => { const X = j * 25 + 0.5; d.poly([[X, 0.5], [X + 21, 0.5], [X + 21, 14], [X, 14]], { fill: [246, 240, 228], w: 0.4 }); d.text(ex[i], X + 10.5, 7.3, { size: 12 }); }); } };
    return { q: `Five cards have these numbers on them. The mean of the five numbers is ${m}.`, diagram: dia, parts: [
      { t: ['7.04.02'], q: 'Work out the value of x.', marks: 3, a: `x = ${x}`, w: [['M1', `Total = 5 × ${m} = ${S}`], ['M1', `7x + ${k} = ${S}`], ['A1', `7x = ${S - k}, so x = ${x}`]] },
      { t: ['7.04.01'], needs: [0], q: 'Work out the median of the five numbers.', marks: 1, space: 0, a: String(sv[2]), w: [['B1', `In order: ${sv.join(', ')}`]], note: 'Follow through from the value of x in part (a).' },
      { t: ['7.04.02'], q: `A sixth card is put with these five cards. The mean goes up by ${e}. What number is on the sixth card?`, marks: 2, a: String(six), w: [['M1', `New total = 6 × ${m + e} = ${6 * (m + e)}`], ['A1', `${6 * (m + e)} ${M} ${S} = ${six}`]] },
    ] };
  });

  RS.paperQ('D09', 'combined-means', (r) => {
    const K = r.pick([{ lo: 48, hi: 76, U: '', a: 'mark', A: (n, m) => `${n} pupils in Class A have a mean mark of ${m}`, B: (n, m) => `${n} pupils in Class B have a mean mark of ${m}`, top: 'Two classes take the same test.', all: 'Work out the mean mark for all the pupils in the two classes.', more: (c, d) => `Some pupils from Class C take the test too. Their mean mark is ${c}. The mean mark for all the pupils is now ${d}. How many pupils from Class C take the test?`, u: 'pupils' },
      { lo: 12, hi: 34, U: ' kg', a: 'mass', A: (n, m) => `${n} small boxes have a mean mass of ${m} kg`, B: (n, m) => `${n} large boxes have a mean mass of ${m} kg`, top: 'A van is loaded with boxes.', all: 'Work out the mean mass of all these boxes.', more: (c, d) => `Some more boxes are put in the van. The mean mass of these extra boxes is ${c} kg. The mean mass of all the boxes in the van is now ${d} kg. How many extra boxes are there?`, u: 'boxes' }]);
    let n1, n2, m1, m2, S, N, mn, c, d, n; do { n1 = r.int(12, 28); n2 = r.not(12, 28, [n1]); m1 = r.int(K.lo, K.hi); m2 = r.int(m1 + 3, m1 + 14); N = n1 + n2; S = n1 * m1 + n2 * m2; mn = S / N; c = r.int(K.lo - 6, K.hi + 14); d = r.int(m1, m2); n = (S - d * N) / (d - c); } while (!one(mn) || d === c || !whole(n) || n < 6 || n > 24 || mn === (m1 + m2) / 2 || n === n1 || n === n2);
    mn = F.round(mn, 1); const L = `${F.term(Math.abs(d - c), 'n')} = ${Math.abs(S - d * N)}`;
    return { q: `${K.top}\n${K.A(n1, m1)}.\n${K.B(n2, m2)}.`, parts: [
      { t: ['7.04.02'], q: K.all, marks: 3, space: 30, unit: K.U.trim() || undefined, a: F.n(mn) + K.U, w: [['M1', `Totals: ${n1} × ${m1} = ${n1 * m1} and ${n2} × ${m2} = ${n2 * m2}`], ['M1', `(${n1 * m1} + ${n2 * m2}) ÷ ${N} = ${S} ÷ ${N}`], ['A1', `= ${F.n(mn)}`]], note: `${F.n((m1 + m2) / 2)}, the mean of ${m1} and ${m2}, earns no marks. The groups are not the same size.` },
      { t: ['7.04.02'], needs: [0], q: K.more(c, d), marks: 3, space: 38, unit: K.u, a: `${n} ${K.u}`, w: [['M1', `With n extra ${K.u}, the total is ${S} + ${c}n, and it is also ${d}(${N} + n)`], ['M1', `${S} + ${c}n = ${d * N} + ${d}n, so ${L}`], ['A1', `n = ${n}`]], note: 'Follow through from the total in part (a) for the method marks.' },
    ] };
  });

  RS.paperQ('D09', 'find-the-numbers', (r) => {
    let m, k, R, mn, p, v; do { m = r.int(3, 14); k = r.int(m + 2, m + 9); R = r.int(k - m + 3, k - m + 14); p = r.int(k + 1, m + R - 1); v = [m, m, k, p, m + R]; mn = sum(v) / 5; } while (!whole(mn) || p === k || mn === k);
    let a, b, e, x, s; do { a = r.int(1, 7); b = r.int(a + 1, 14); e = r.int(1, 4); s = a + b; x = (s + 4 * e) / 2; } while (s % 2 || x + b === 3 * x);
    const w = [x, x + a, x + b, 3 * x];
    return { parts: [
      { t: ['7.04.04'], own: true, q: `Five positive whole numbers have a mode of ${m}, a median of ${k}, a range of ${R} and a mean of ${mn}. Work out the five numbers.`, marks: 3, space: 35, a: v.join(', '), w: [['M1', `The middle number is ${k}, so the two smaller numbers are both ${m}`], ['M1', `Largest = ${m} + ${R} = ${m + R}, and total = 5 × ${mn} = ${5 * mn}`], ['A1', `${5 * mn} ${M} ${m} ${M} ${m} ${M} ${k} ${M} ${m + R} = ${p}, so ${v.join(', ')}`]], note: 'This is the only correct set. The numbers can be written in any order.' },
      { t: ['7.04.04'], own: true, q: `Here are four numbers in order of size.\nx,   x + ${a},   x + ${b},   3x\nThe mean of the numbers is ${e} more than the median. Work out the value of x.`, marks: 3, space: 40, a: `x = ${F.n(x)}`, w: [['M1', `Mean = {6x + ${s}|4} and median = {2x + ${s}|2}`], ['M1', `{6x + ${s}|4} = {2x + ${s}|2} + ${e}, so 6x + ${s} = 4x + ${2 * s} + ${4 * e}`], ['A1', `2x = ${2 * x}, so x = ${F.n(x)}`]], note: `Check: the numbers are ${w.join(', ')}. The mean is ${F.n(sum(w) / 4)} and the median is ${F.n(x + s / 2)}.` },
    ] };
  });

  /* ---------------- D10 angles and polygons (8) ---------------- */
  RS.paperQ('D10', 'triangle-between-parallels', (r) => {
    // t = angle PQR, f = angle PRQ; the triangle has QPR equal to one of them
    let base, t, f, x, a, c, b, d; const top = r.chance(0.5);
    do { base = r.not(50, 70, [60]); [t, f] = top ? [base, 180 - 2 * base] : [180 - 2 * base, base]; x = r.int(8, 24); a = r.int(3, 6); c = r.int(1, a - 1); b = t - a * x; d = t - c * x; } while (!b || !d || Math.abs(b) > 40 || d < -30 || d > 50);
    const e1 = F.expr([[a, 'x'], [b, '']]), e2 = F.expr([[c, 'x'], [d, '']]), pq = 180 - t - f;
    const hh = 32, l = hh / Math.tan(rad(t)), q = hh / Math.tan(rad(f)), x0 = 6, y1 = 5, y2 = y1 + hh, px = x0 + Math.max(l + 12, 30), w = px + Math.max(q + 18, 26) + 6;
    const dia = { w, h: y2 + 6, draw(g) {
      const wd = 18, off = Math.max(6 / Math.tan(rad(t)) + 1.8, 4.6) + wd / 2, qx = px - l, rx = px + q;
      g.line(x0, y1, w - 6, y1, { w: 0.45 }); g.line(x0, y2, w - 6, y2, { w: 0.45 }); g.line(px, y1, qx, y2, { w: 0.45 }); g.line(px, y1, rx, y2, { w: 0.45 });
      for (const y of [y1, y2]) { const X = y === y1 ? px + 14 : Math.min(qx, 1e9) - 6; g.line(X - 1.5, y - 1.5, X, y); g.line(X - 1.5, y + 1.5, X, y); }
      g.arc(px, y1, 4, 180, 180 + t); g.arc(qx, y2, 4, 0, t); g.arc(rx, y2, 4, 0, 180 - f);
      g.text(`(${e1})°`, px - off, y1 + 4.2, { size: 9 }); g.text(`(${e2})°`, qx + off, y2 - 4.2, { size: 9 }); g.text(`${180 - f}°`, rx + 8.6, y2 - 4, { size: 9 });
      g.text('A', x0 - 3, y1, { size: 10 }); g.text('B', w - 3, y1, { size: 10 }); g.text('C', x0 - 3, y2, { size: 10 }); g.text('D', w - 3, y2, { size: 10 }); g.text('P', px, y1 - 3, { size: 10 }); g.text('Q', qx, y2 + 3.4, { size: 10 }); g.text('R', rx, y2 + 3.4, { size: 10 });
    } };
    return { q: 'AB and CD are parallel lines. P is a point on AB. Q and R are points on CD.', diagram: dia, parts: [
      { t: ['7.11.02'], q: 'Work out the value of x. Give a reason for your first step.', marks: 3, space: 32, a: `x = ${x}`, w: [['B1', 'Alternate angles are equal'], ['M1', `${e1} = ${e2}`], ['A1', `${F.term(a - c, 'x')} = ${d - b}${a - c === 1 ? '' : `, so x = ${x}`}`]], note: 'The B1 needs the word “alternate”.' },
      { t: ['7.11.02'], needs: [0], q: 'Work out the size of angle PQR.', marks: 1, space: 0, unit: '°', a: `${t}°`, w: [['B1', `${c === 1 ? '' : c + ' × '}${x} ${F.signed(d)} = ${t}`]] , note: 'Follow through from the value of x in part (a).' },
      { t: ['7.11.02'], needs: [0, 1], q: 'Show that triangle PQR is isosceles. Give a reason for each step.', marks: 4, space: 42, line: false, a: `Angle QPR = angle ${top ? 'PQR' : 'PRQ'} = ${base}°, so two angles are equal`, w: [['M1', `Angle PRQ = 180° ${M} ${180 - f}° = ${f}° (angles on a straight line)`], ['M1', `Angle QPR = 180° ${M} ${t}° ${M} ${f}° = ${pq}° (angles in a triangle)`], ['A1', `Angle QPR = angle ${top ? 'PQR' : 'PRQ'} = ${base}°, so triangle PQR is isosceles`], ['B1', 'Both reasons given in words']], note: 'Using the exterior angle of the triangle is also a correct method. The A1 needs a final sentence.' },
    ] };
  });

  const NAME = { 5: 'pentagon', 6: 'hexagon', 8: 'octagon', 9: 'nonagon', 10: 'decagon', 12: 'dodecagon' };
  // the last part: how the two angles are compared, and the number of sides
  const LAST = [...[15, 16, 18, 20, 24, 30, 36, 40, 45, 60, 72].map((z) => ['gap', z]), ...[16, 18, 20, 24, 30, 36, 40, 60, 72].map((z) => ['times', z]), ...[15, 25, 45].map((z) => ['ratio', z])];
  RS.paperQ('D10', 'shape-inside-polygon', (r) => {
    const [n, m] = r.pick([[5, 3], [8, 3], [9, 3], [10, 3], [12, 3], [6, 4], [8, 4], [9, 4], [10, 4]]), I = 180 - 360 / n, J = m === 3 ? 60 : 90, cbf = I - J, bcf = (180 - cbf) / 2, ans = I - bcf;
    const R = 25, half = 180 / n, up = R * (n % 2 ? 1 : Math.cos(rad(half))), cx = 30, cy = 5 + up, p = regular(n, cx, cy, R, -90 - half), [A, B, C, D] = p, s = B[0] - A[0];
    const inner = m === 3 ? [A, B, [cx, A[1] - s * Math.sqrt(3) / 2]] : [A, B, [B[0], B[1] - s], [A[0], A[1] - s]], Fp = inner[2], ang = (u, v) => Math.atan2(u[1] - v[1], v[0] - u[0]) * 180 / Math.PI;
    const dia = { w: 60, h: A[1] + 5.5, draw(d) {
      d.poly(p, { w: 0.5 }); d.poly(inner, { fill: SHADE, w: 0.45 }); d.line(...C, ...Fp, { w: 0.4 });
      const a0 = ang(C, D), mid = a0 + ans / 2, rr = ans < 40 || n === 5 ? 8.5 : 5.8; d.arc(...C, rr - 2.6, a0, a0 + ans); d.text('x', C[0] + rr * Math.cos(rad(mid)), C[1] - rr * Math.sin(rad(mid)), { size: 10 });
      [['A', A], ['B', B], ['C', C], ['D', D]].forEach(([t, q]) => { const e = Math.hypot(q[0] - cx, q[1] - cy); d.text(t, q[0] + (q[0] - cx) / e * 3.2, q[1] + (q[1] - cy) / e * 3.2, { size: 10 }); });
      if (m === 3) d.text('F', Fp[0] - (n === 5 ? 1 : 0), Fp[1] - 3, { size: 10 }); else { d.text('F', Fp[0] - 2.6, Fp[1] + 3, { size: 10 }); d.text('G', inner[3][0] + 2.6, inner[3][1] + 3, { size: 10 }); }
    } };
    const inn = m === 3 ? 'an equilateral triangle ABF' : 'a square ABFG', [kind, K] = r.pick(LAST.filter(([t, z]) => t !== 'gap' || 180 - 720 / z !== I)), E = 360 / K, k = K / 2 - 1, gap = 180 - 2 * E;
    const last = { gap: [`each interior angle is ${F.n(gap)}° bigger than each exterior angle`, `Let the exterior angle be e. Then e + e + ${F.n(gap)} = 180`, `e = (180 ${M} ${F.n(gap)}) ÷ 2 = ${F.n(E)}`],
      times: [`each interior angle is ${k} times as big as each exterior angle`, `Let the exterior angle be e. Then e + ${k}e = 180`, `e = 180 ÷ ${k + 1} = ${F.n(E)}`],
      ratio: [`the ratio of each interior angle to each exterior angle is ${K - 2} : 2`, `The two angles add up to 180°, and ${K - 2} + 2 = ${K} parts`, `Exterior angle = 180 ÷ ${K} × 2 = ${F.n(E)}`] }[kind];
    return { q: `The diagram shows a regular ${NAME[n]} with ${inn} inside it. A, B, C and D are corners of the ${NAME[n]}, in order.`, diagram: dia, side: true, parts: [
      { t: ['7.11.05'], q: `Show that each interior angle of the regular ${NAME[n]} is ${I}°.`, marks: 2, line: false, a: `180° ${M} ${360 / n}° = ${I}°`, w: [['M1', `Exterior angle = 360 ÷ ${n} = ${360 / n}`], ['A1', `180 ${M} ${360 / n} = ${I}`]], note: `(${n} ${M} 2) × 180 ÷ ${n} is also a correct method. The working must be shown.` },
      { t: ['7.11.07'], needs: [0], q: 'Work out the size of angle x.', marks: 3, space: 35, unit: '°', a: `x = ${F.n(ans)}°`, w: [['M1', `Angle CBF = ${I} ${M} ${J} = ${cbf}`], ['M1', `BC = BF, so angle BCF = (180 ${M} ${cbf}) ÷ 2 = ${F.n(bcf)}`], ['A1', `x = ${I} ${M} ${F.n(bcf)} = ${F.n(ans)}`]], note: 'All the sides are the same length as AB, so triangle BCF is isosceles.' },
      { t: ['7.11.05'], own: true, q: `In a different regular polygon, ${last[0]}. How many sides does this polygon have?`, marks: 3, space: 35, unit: 'sides', a: `${K} sides`, w: [['M1', last[1]], ['M1', last[2]], ['A1', `360 ÷ ${F.n(E)} = ${K}`]] },
    ] };
  });

  RS.paperQ('D10', 'pentagon-with-x', (r) => {
    // pentagon A, B, C, D, E clockwise with AB and ED across the page and A + E = 180
    let g, x, ex, pts, lab, W, H, ok = false; const hide = r.pick([1, 3]);
    do {
      const t = r.int(66, 114), b = r.int(105, 145), dd = r.int(105, 145); g = [t, b, 360 - b - dd, dd, 180 - t];
      if (Math.abs(t - 90) < 6 || g[2] < 84 || g[2] > 130 || new Set(g).size < 5) continue;
      x = r.int(14, 38); const co = g.map((v) => Math.max(1, Math.min(5, Math.round(v / x) - r.int(0, 1)))); ex = g.map((v, i) => (i === hide ? null : [co[i], v - co[i] * x]));
      if (ex.some((e) => e && (Math.abs(e[1]) > 45 || (e[1] && Math.abs(e[1]) < 2))) || ex.filter((e) => e && e[1] === 0).length > 1 || sum(ex.map((e) => (e ? e[0] : 0))) < 5) continue;
      const u2 = rad(180 - b), u3 = rad(360 - b - g[2]), Ex = Math.cos(rad(t)), Ey = Math.sin(rad(t)), l1 = r.int(11, 14) / 10, l2 = r.int(6, 9) / 10, l3 = (Ey - l2 * Math.sin(u2)) / Math.sin(u3); if (l3 < 0.4 || l3 > 1.1) continue;
      const Cq = [l1 + l2 * Math.cos(u2), l2 * Math.sin(u2)]; pts = [[0, 0], [l1, 0], Cq, [Cq[0] + l3 * Math.cos(u3), Ey], [Ex, Ey]]; if (pts[3][0] - Ex < 0.95) continue;
      const xs = pts.map((v) => v[0]), k = Math.min(62 / (Math.max(...xs) - Math.min(...xs)), 41 / Ey); pts = pts.map(([p, q]) => [5 + (p - Math.min(...xs)) * k, 5 + q * k]); W = (Math.max(...xs) - Math.min(...xs)) * k + 10; H = Ey * k + 10;
      lab = pts.map((p, i) => { const q = pts[(i + 1) % 5], a = Math.atan2(p[1] - q[1], q[0] - p[0]) * 180 / Math.PI, m = rad(a - g[i] / 2), hw = 0.86 * (ex[i] ? F.expr([[ex[i][0], 'x'], [ex[i][1], '']]) : g[i] + '°').length;
        if (i === 2) return { a, m, x: p[0] + 5.2 * Math.cos(m) - hw, y: p[1] - 5.2 * Math.sin(m) };
        // the other four corners have one side across the page: keep clear of that side and of the sloping one
        const c = 1 / Math.tan(rad(g[i])); return { a, m, x: p[0] + (i === 0 || i === 4 ? 1 : -1) * (Math.max(3.2 * c, 7 * c, 0) + 2.4 + hw), y: p[1] + (i < 2 ? 5.2 : -5.2) }; });
      ok = W < 72 && H > 38 && lab.every((A, i) => lab.every((B, j) => i === j || Math.abs(A.x - B.x) > 16 || Math.abs(A.y - B.y) > 5.5));
    } while (!ok);
    const E = ex.map((e) => (e ? F.expr([[e[0], 'x'], [e[1], '']]) : null)), cs = sum(ex.map((e) => (e ? e[0] : 0))), ks = 540 - cs * x, val = (i) => `${ex[i][0] === 1 ? '' : ex[i][0] + ' × '}${x}${ex[i][1] ? ' ' + F.signed(ex[i][1]) : ''} = ${g[i]}`;
    const dia = { w: W, h: H, draw(d) {
      d.poly(pts, { fill: [246, 248, 250], w: 0.5 });
      pts.forEach((p, i) => { d.arc(...p, 3.2, lab[i].a - g[i], lab[i].a); d.text(E[i] || g[i] + '°', lab[i].x, lab[i].y, { size: 8.5 }); d.text('ABCDE'[i], p[0] - 3.2 * Math.cos(lab[i].m), p[1] + 3.2 * Math.sin(lab[i].m), { size: 10 }); });
    } };
    // isosceles triangle with two angles ax + b and cx + d: three whole-number values of x
    let a, b, c, e, v; do {
      a = r.int(2, 5); c = r.int(1, a - 1); b = 5 * r.int(-4, 8); e = 5 * r.int(-4, 12); v = [(e - b) / (a - c), (180 - 2 * b - e) / (2 * a + c), (180 - b - 2 * e) / (a + 2 * c)];
    } while (!b || !e || !v.every((q) => whole(q) && q > 4 && a * q + b > 9 && c * q + e > 9 && (a + c) * q + b + e < 171) || new Set(v).size < 3);
    const p1 = F.expr([[a, 'x'], [b, '']]), p2 = F.expr([[c, 'x'], [e, '']]);
    return { q: 'The diagram shows a pentagon ABCDE. All the angles are in degrees.', diagram: dia, side: true, parts: [
      { t: ['7.11.06'], q: 'Work out the value of x.', marks: 3, space: 32, a: `x = ${x}`, w: [['M1', `Angles in a pentagon add up to 3 × 180 = 540`], ['M1', `${cs}x ${F.signed(ks)} = 540`], ['A1', `${cs}x = ${cs * x}, so x = ${x}`]] },
      { t: ['7.11.02'], needs: [0], q: 'Show that AB is parallel to ED.', marks: 2, line: false, a: `Angles A and E add up to 180°, so AB is parallel to ED`, w: [['M1', `Angle A: ${val(0)}.  Angle E: ${val(4)}`], ['A1', `${g[0]} + ${g[4]} = 180. Co-interior angles add up to 180°, so AB is parallel to ED`]], note: 'Accept “allied” or “interior angles add up to 180°”. Follow through for the M1 only.' },
      { t: ['7.11.01'], own: true, full: true, q: `Two of the angles in an isosceles triangle are (${p1})° and (${p2})°.\nFind the **three** possible values of x.`, marks: 3, space: 38, line: false, a: `x = ${v[0]}, x = ${v[1]} or x = ${v[2]}`, w: [['B1', `These two angles are equal: ${p1} = ${p2}, so x = ${v[0]}`], ['B1', `The third angle is also (${p1})°: 2(${p1}) + ${p2} = 180, so x = ${v[1]}`], ['B1', `The third angle is also (${p2})°: ${p1} + 2(${p2}) = 180, so x = ${v[2]}`]], note: `The angles are ${v.map((q) => [a * q + b, c * q + e, 180 - (a + c) * q - b - e].map((z) => z + '°').join(', ')).join('; or ')}.` },
    ] };
  });
})();
