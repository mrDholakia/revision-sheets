/* Unstuck. Copyright (c) 2026 Mr Dholakia. All rights reserved. See LICENSE. */
/* Practice papers, 11+ main paper: slots E11 to E15. */
(function () {
  const RS = window.RS, F = RS.fmt, { RED, SHADE } = RS.PK, M = F.MINUS;
  const LINE = [178, 187, 198], INK = [30, 38, 50], HEAD = [236, 240, 245], WHITE = [255, 255, 255];
  const rad = (a) => a * Math.PI / 180, sum = (l) => l.reduce((a, b) => a + b, 0), num = (v) => F.n(F.round(v, 4));
  /** repeats make() until it gives something */
  const until = (make) => { for (let i = 0; i < 20000; i++) { const v = make(); if (v) return v; } throw new Error('no version found'); };
  const two = (v) => String(v).padStart(2, '0'), many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  /** minutes after midnight as a 24-hour time, and as a 12-hour time */
  const clock = (m) => two(Math.floor(m / 60) % 24) + ':' + two(m % 60);
  const clock12 = (m) => { const h = Math.floor(m / 60) % 24; return `${h % 12 || 12}:${two(m % 60)} ${h < 12 ? 'am' : 'pm'}`; };
  /** a length of time in words: 1 hour 25 minutes */
  const long = (m) => [Math.floor(m / 60) && many(Math.floor(m / 60), 'hour'), m % 60 && many(m % 60, 'minute')].filter(Boolean).join(' ');
  /** a table. ws: column widths. The first row is shaded and bold; left: columns with words on the left */
  const table = (rows, ws, left = [0], rh = 7) => ({ w: sum(ws) + 1, h: rows.length * rh + 1, draw(d) {
    rows.forEach((row, i) => { let x = 0.5; row.forEach((t, j) => {
      const y = 0.5 + i * rh, l = left.includes(j);
      d.poly([[x, y], [x + ws[j], y], [x + ws[j], y + rh], [x, y + rh]], { fill: i === 0 ? HEAD : WHITE, color: LINE, w: 0.3 });
      if (t !== '') d.text(String(t), l ? x + 2.5 : x + ws[j] / 2, y + rh / 2, { size: 9, bold: i === 0, align: l ? 'left' : 'center' });
      x += ws[j];
    }); });
  } });
  /** an arc from a0 to a1 (degrees) at (x, y), with its label dist from the corner */
  const angle = (d, x, y, a0, a1, text, dist, r = 4) => { const m = rad((a0 + a1) / 2); d.arc(x, y, r, a0, a1); d.text(text, x + dist * Math.cos(m), y - dist * Math.sin(m), { size: 9 }); };
  /** how far from the corner a label fits between the two lines */
  const far = (deg, near = 9) => Math.max(near, 4 / Math.sin(rad(Math.min(deg, 180) / 2)));
  /** n small marks across the middle of a side, to show equal sides */
  const ticks = (d, p, q, n = 1) => {
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / L, (q[1] - p[1]) / L];
    for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * 1.3, x = (p[0] + q[0]) / 2 + u[0] * o, y = (p[1] + q[1]) / 2 + u[1] * o; d.line(x - u[1] * 1.4, y + u[0] * 1.4, x + u[1] * 1.4, y - u[0] * 1.4, { w: 0.4 }); }
  };

  /* ---------- E11 Time and timetables (4) ---------- */
  RS.paperQ('E11', 'coach-timetable', (r) => {
    const P = r.pick([['Ashcombe', 'Birley', 'Carrow', 'Denfield'], ['Elmsford', 'Foxley', 'Garton', 'Hillbrook'], ['Marlby', 'Netherton', 'Oakwell', 'Penfold']]), who = r.name();
    const v = until(() => {
      const five = (a, b) => 5 * r.int(a, b), s = [five(3, 7), five(3, 8), five(3, 8)], t1 = 480 + five(3, 14), t2 = t1 + five(9, 16), t3 = t2 + five(9, 16), f = [s[0] - 5, five(8, 15)];
      const all = sum(s), end = t3 + f[0] + f[1], get = t2 + s[0] + five(3, 7), wait = t3 + f[0] - get, total = end - get;
      // the first and last times must be in different hours, and no answer may be a whole number of hours
      if (t1 % 60 === 0 || all < 65 || all > 110 || (t1 % 60) + all < 65 || wait < 10 || wait > 35 || total < 65 || total > 110 || total === all || f[1] >= s[1] + s[2] || (get % 60) + total < 65 || (t2 + all) % 60 === 0) return null;
      return { s, t1, t2, t3, f, all, end, get, total };
    });
    const col = (t, gap) => [t, t + v.s[0], t + v.s[0] + v.s[1], t + v.all].map((m, i) => (gap && i === 3 ? '' : clock(m)));
    const A = col(v.t1), B = col(v.t2, true), C = [clock(v.t3), clock(v.t3 + v.f[0]), 'does not stop', clock(v.end)];
    const hour = (Math.floor((v.t1) / 60) + 1) * 60;
    return { q: 'Here is part of a coach timetable. One time is missing.', diagram: table([['', 'Coach 1', 'Coach 2', 'Coach 3'], ...P.map((p, i) => [p, A[i], B[i], C[i]])], [34, 28, 28, 28]), parts: [
      { t: ['5.03.03'], q: `How long does Coach 1 take to go from ${P[0]} to ${P[3]}? Give your answer in hours and minutes.`, marks: 1, space: 0, a: long(v.all), note: `${A[0]} to ${clock(hour)} is ${many(hour - v.t1, 'minute')}, then ${long(v.t1 + v.all - hour)} more.` },
      { t: ['5.03.03'], needs: [0], q: `Coach 2 takes the same time as Coach 1 for the whole journey. What time does Coach 2 get to ${P[3]}?`, marks: 1, space: 0, a: clock(v.t2 + v.all), note: `${B[0]} + ${long(v.all)}. Follow through from part (a).` },
      { t: ['5.03.03'], q: `${who} gets to the coach stop in ${P[1]} at ${clock(v.get)} and takes the next coach to ${P[3]}. How long is it from ${clock(v.get)} until ${who} arrives in ${P[3]}? Give your answer in hours and minutes.`, marks: 2, a: long(v.total), w: [['M1', `The next coach is Coach 3 (${C[1]}). It gets to ${P[3]} at ${C[3]}`], ['A1', `${clock(v.get)} to ${C[3]} = ${long(v.total)}`]], note: `Accept ${v.total} minutes. The wait at the stop is part of the time.` },
    ] };
  });

  RS.paperQ('E11', 'night-ferry', (r) => {
    const v = until(() => {
      const go = 20 * 60 + 5 * r.int(2, 34), end = 5 * 60 + 5 * r.int(3, 35), before = r.pick([70, 75, 80, 90, 100]), all = 1440 - go + end;
      return go % 60 && end % 60 && (1440 - go) % 60 && ((1440 - go) % 60) + (end % 60) > 60 && all % 60 && (go - before) % 60 && go % 60 < before - 60 && go % 60 !== end % 60 && { go, end, before, all };
    });
    const late = 1440 - v.go, by = v.go - v.before;
    return { q: `A night ferry leaves at ${clock(v.go)}. It arrives at ${clock(v.end)} the next morning.`, parts: [
      { t: ['5.03.01'], q: `Write ${clock(v.go)} as a 12-hour clock time. Use am or pm.`, marks: 1, space: 0, a: clock12(v.go), note: 'The answer must have pm.' },
      { t: ['5.03.02'], q: `Cars must be at the port at least ${long(v.before)} before the ferry leaves. What is the latest time a car can get to the port?`, marks: 1, space: 0, a: `${clock(by)} (or ${clock12(by)})`, note: v.before > 60 ? `1 hour before is ${clock(v.go - 60)}. Then take off ${v.before - 60} more minutes.` : undefined },
      { t: ['5.03.02'], q: 'How long does the ferry journey take? Give your answer in hours and minutes.', marks: 2, a: long(v.all), w: [['M1', `${clock(v.go)} to midnight is ${long(late)}, or midnight to ${clock(v.end)} is ${long(v.end)}`], ['A1', `${long(late)} + ${long(v.end)} = ${long(v.all)}`]] },
    ] };
  });

  RS.paperQ('E11', 'work-back-from-ready', (r) => {
    const [words, past] = r.pick([['Quarter to', -15], ['Quarter past', 15], ['Half past', 30], ['Ten to', -10], ['Twenty past', 20], ['Twenty-five to', -25], ['Five to', -5], ['Ten past', 10]]), hr = r.int(4, 10), eve = hr > 5, said = (12 + hr) * 60 + past;
    const names = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'], [f, extra] = r.pick([['{1|4}', 15], ['{3|4}', 45], ['{1|2}', 30]]), whole = r.int(2, 4);
    const [thing, one, mid, last] = r.pick([['pie', 'make', 'bake', 'cool'], ['loaf of bread', 'mix', 'bake', 'cool'], ['stew', 'prepare', 'cook', 'rest'], ['cake', 'mix', 'bake', 'decorate']]), who = r.name();
    const v = until(() => { const a = 5 * r.int(3, 9), b = 60 + 5 * r.int(2, 10), c = 5 * r.int(3, 8), end = 15 * r.int(50, 76), t = a + b + c; return a !== c && t % 60 && end % 60 < t % 60 && (end - t) % 60 && end - t >= 540 && { a, b, c, end, t }; });
    return { parts: [
      { own: true, t: ['5.03.01'], q: `${words} ${names[hr - 1]} in the ${eve ? 'evening' : 'afternoon'}. Write this as a 24-hour clock time.`, marks: 1, space: 0, a: clock(said) },
      { own: true, t: ['5.03.02'], q: `How many minutes are there in ${whole}${f} hours?`, marks: 1, space: 0, unit: 'minutes', a: `${whole * 60 + extra} minutes`, note: `${whole} × 60 + ${extra}`, solo: true },
      { own: true, t: ['5.03.02'], q: `${who} wants a ${thing} to be ready at ${clock(v.end)}. It takes ${long(v.a)} to ${one}, ${long(v.b)} to ${mid} and ${long(v.c)} to ${last}. What is the latest time ${who} can start?`, marks: 2, a: clock(v.end - v.t), w: [['M1', `${v.a} + ${v.b} + ${v.c} = ${v.t} minutes, which is ${long(v.t)}`], ['A1', `${long(v.t)} before ${clock(v.end)} is ${clock(v.end - v.t)}`]], note: `Counting back one step at a time also earns M1: ${clock(v.end - v.c)}, ${clock(v.end - v.c - v.b)}, ${clock(v.end - v.t)}. Accept ${clock12(v.end - v.t)}.`, solo: true },
    ] };
  });

  /* ---------- E12 Reading charts and graphs (4) ---------- */
  RS.paperQ('E12', 'book-pictogram', (r) => {
    const k = r.pick([2, 3, 5]), days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], [thing, place] = r.pick([['books', 'lent by a school library'], ['ice creams', 'sold by a van'], ['parcels', 'taken to a post office'], ['hot drinks', 'sold by a café']]);
    // the rows in quarters of a square
    const v = until(() => { const q = Array.from({ length: 5 }, () => r.int(5, 18)), i = r.int(0, 3), rest = [0, 1, 2, 3].filter((x) => x !== i), [hi, lo] = r.shuffle(rest); return q[i] % 2 && q[4] % 4 && q[hi] - q[lo] >= 3 && q[hi] - q[lo] !== q[i] && q[hi] - q[lo] !== q[4] && q[4] !== q[i] && q.filter((x) => x % 4 === 0).length < 3 && new Set(q).size === 5 && { q, i, hi, lo }; });
    const n = v.q.map((x) => x * k), four = sum(n.slice(0, 4)), S = 7;
    const part = (d, x, y, q, color) => { const o = { fill: color ? [250, 226, 226] : SHADE, color: color || INK, w: 0.35 }, h = S / 2, pt = [[0, 0], [h, 0], [S, 0], [S, h], [h, h], [0, h], [h, S], [S, S], [0, S]].map(([a, b]) => [x + a, y + b]); // 1 quarter: top left; 2: left half; 3: all but one quarter; 4: the whole square
      d.poly({ 1: [0, 1, 4, 5], 2: [0, 1, 6, 8], 3: [0, 1, 4, 3, 7, 8], 4: [0, 2, 7, 8] }[q].map((i) => pt[i]), o); };
    const chart = (done) => ({ w: 104, h: 5 * 9.5 + 10, draw(d) {
      days.forEach((t, i) => { const y = 0.5 + i * 9.5; d.poly([[0.5, y], [30, y], [30, y + 9.5], [0.5, y + 9.5]], { fill: HEAD, color: LINE, w: 0.3 }); d.poly([[30, y], [103, y], [103, y + 9.5], [30, y + 9.5]], { fill: WHITE, color: LINE, w: 0.3 }); d.text(t, 3, y + 4.75, { size: 9, align: 'left' });
        if (i < 4 || done) for (let q = v.q[i], x = 33; q > 0; q -= 4, x += 9.5) part(d, x, y + 1.25, Math.min(q, 4), i === 4 ? RED : null); });
      part(d, 33, 50, 4); d.text(`stands for ${4 * k} ${thing}`, 43, 53.5, { size: 9, align: 'left' }); d.text('Key:', 22, 53.5, { size: 9, bold: true, align: 'left' });
    } });
    const w4 = Math.floor(v.q[4] / 4), left = v.q[4] % 4, shape = `${many(w4, 'whole square')} and ${['', 'one quarter', 'one half', 'three quarters'][left]} of a square`;
    return { q: `The pictogram shows the number of ${thing} ${place} one week. Friday is not finished.`, diagram: chart(false), parts: [
      { t: ['5.03.04'], solo: true, q: `How many ${thing} does the pictogram show for ${days[v.i]}?`, marks: 1, space: 0, a: String(n[v.i]), note: `One quarter of a square stands for ${k}.` },
      { t: ['5.03.04'], solo: true, q: `How many more ${thing} does it show for ${days[v.hi]} than for ${days[v.lo]}?`, marks: 1, space: 0, a: String(n[v.hi] - n[v.lo]), note: `${n[v.hi]} ${M} ${n[v.lo]}` },
      { t: ['5.03.04'], solo: true, q: `The total for all five days was ${four + n[4]}. Complete the row for Friday on the pictogram.`, marks: 2, space: 20, a: `${n[4]} ${thing}: ${shape}`, w: [['M1', `${four + n[4]} ${M} ${n[0]} ${M} ${n[1]} ${M} ${n[2]} ${M} ${n[3]} = ${n[4]}`], ['A1', `Draws ${shape}`]], note: 'The parts of a square may be drawn in any position. Follow through from their number for Friday, if the drawing matches it.', ad: chart(true) },
    ] };
  });

  RS.paperQ('E12', 'rain-barrel-graph', (r) => {
    const h0 = r.int(7, 10), T = 40, v = until(() => {
      const y = Array.from({ length: 7 }, () => 5 * r.int(2, 12)), cross = []; let a, i;
      for (i = 0; i < 6; i++) { const p = y[i], q = y[i + 1]; if (p === q) { if (p === T) return null; continue; } if ((p - T) * (q - T) < 0) { if (p + q !== 2 * T) return null; cross.push(i + 0.5); } }
      for (i = 0; i < 7; i++) if (y[i] === T) { if (i === 0 || i === 6 || (y[i - 1] - T) * (y[i + 1] - T) >= 0) return null; cross.push(i); }
      if (cross.length !== 2 || y[0] >= T || y[6] >= T || Math.max(...y) < 50) return null; cross.sort((p, q) => p - q);
      const len = cross[1] - cross[0]; if (len < 1.5 || len > 4.5) return null;
      const fall = y.slice(1).map((q, j) => y[j] - q), most = Math.max(...fall); if (most < 15 || fall.filter((f) => f === most).length > 1 || fall.filter((f) => f > 0).length < 2 || [...fall].sort((p, q) => q - p)[1] > most - 10 || fall.filter((f) => !f).length > 1) return null;
      a = r.pick([1, 2, 3, 4, 5].filter((j) => y[j] % 10 === 5)); if (a === undefined) return null;
      return { y, cross, len, at: fall.indexOf(most), a };
    });
    const time = (t) => clock((h0 + t) * 60), W = 96, sx = 16, sy = 4 / 5, x0 = 15, y0 = 53;
    const g = { w: W + 26, h: 66, draw(d) {
      const X = (t) => x0 + t * sx, Y = (q) => y0 - q * sy;
      for (let i = 0; i <= 12; i++) d.line(X(i / 2), Y(0), X(i / 2), Y(60), { color: i % 2 ? [214, 220, 227] : LINE, w: i % 2 ? 0.15 : 0.25 });
      for (let q = 0; q <= 60; q += 5) d.line(X(0), Y(q), X(6), Y(q), { color: q % 20 ? [214, 220, 227] : LINE, w: q % 20 ? 0.15 : 0.3 });
      d.line(X(0), Y(0), X(6), Y(0), { w: 0.4 }); d.line(X(0), Y(0), X(0), Y(60), { w: 0.4 });
      for (let i = 0; i <= 6; i++) d.text(time(i), X(i), Y(0) + 3, { size: 8 });
      for (let q = 0; q <= 60; q += 20) d.text(String(q), X(0) - 1.8, Y(q), { size: 8, align: 'right' });
      d.text('Depth (cm)', 1, 1.8, { size: 8.5, align: 'left' }); d.text('Time', X(3), Y(0) + 8.5, { size: 8.5 });
      v.y.forEach((q, i) => { if (i) d.line(X(i - 1), Y(v.y[i - 1]), X(i), Y(q), { w: 0.6 }); }); v.y.forEach((q, i) => d.circle(X(i), Y(q), 0.8, { fill: INK }));
    } };
    return { q: 'The graph shows the depth of the water in a rain barrel one day.', diagram: g, parts: [
      { t: ['5.12.01', '6.01.04'], q: `How deep was the water at ${time(v.a)}?`, marks: 1, space: 0, unit: 'cm', a: `${v.y[v.a]} cm`, note: 'One small square up is 5 cm.' },
      { t: ['5.12.01', '6.01.04'], q: 'In which hour did the depth fall fastest?', marks: 1, space: 0, lines: ['From', 'to'], a: `From ${time(v.at)} to ${time(v.at + 1)}`, note: `This is where the line goes down most steeply. The depth fell from ${v.y[v.at]} cm to ${v.y[v.at + 1]} cm.` },
      { t: ['5.12.01', '6.01.04'], q: `For how long was the water **more than** ${T} cm deep?`, marks: 2, a: long(v.len * 60), w: [['M1', `The depth is ${T} cm at ${time(v.cross[0])} and at ${time(v.cross[1])}`], ['A1', `${time(v.cross[0])} to ${time(v.cross[1])} = ${long(v.len * 60)}`]], note: `Give M1 if one of the two times is right.${v.len % 1 ? ` Accept ${Math.floor(v.len)}{1|2} hours.` : ''}` },
    ] };
  });

  RS.paperQ('E12', 'club-pie-chart', (r) => {
    const [topic, names] = r.pick([['favourite club', ['Chess', 'Drama', 'Football', 'Art']], ['favourite pet', ['Dog', 'Cat', 'Rabbit', 'Fish']], ['favourite fruit', ['Apple', 'Mango', 'Grapes', 'Pear']], ['favourite season', ['Spring', 'Summer', 'Autumn', 'Winter']]]);
    const values = () => until(() => { const b = r.pick([40, 45, 60, 72, 120]), c = 5 * r.int(9, 28), x = 270 - b - c, N = (360 / b) * r.int(5, 24); return x >= 45 && x !== 180 && c !== 180 && new Set([90, b, c, x]).size === 4 && Math.abs(c - x) > 4 && N >= 40 && N <= 200 && [b, c, x, 90].every((a) => (N * a) % 360 === 0) && { b, c, x, N }; });
    // the place of each label: the best distance from the centre, with every corner of the words inside the slice and clear of its edges
    const room = (a, s, t, f) => { const x = 27 * f * Math.cos(rad(a - s / 2)), y = 27 * f * Math.sin(rad(a - s / 2)), wd = t.length * 1.05 + 0.3; return Math.min(...[[-wd, 3.8], [wd, 3.8], [-wd, 0.4], [wd, 0.4], [-4, -3.8], [4, -3.8]].map(([p, q]) => { const X = x + p, Y = y + q, R = Math.hypot(X, Y), g = (((a - Math.atan2(Y, X) * 180 / Math.PI) % 360) + 360) % 360, e = Math.min(g, s - g); return Math.min(27 - R, e <= 0 ? -1 : e < 90 ? R * Math.sin(rad(e)) : R); })); };
    const place = (l, st) => { let a = st; return l.map(([t, s]) => { const f = [0.55, 0.58, 0.61, 0.64, 0.67, 0.7, 0.73].map((k) => [room(a, s, t, k), k]).sort((p, q) => q[0] - p[0])[0]; a -= s; return f; }); };
    const { L, v, list, start, spots } = until(() => { const L = r.shuffle(names), v = values(), list = r.shuffle([[L[0], 90], [L[1], v.b], [L[2], v.c], [L[3], v.x]]), start = r.pick([90, 0, 45, 180]), spots = place(list, start); return spots.every((z) => z[0] > 0.7) && { L, v, list, start, spots }; }), nb = v.N * v.b / 360, k = 360 / v.b;
    const D = { w: 58, h: 56, draw(d) {
      const cx = 29, cy = 28, R = 27; d.circle(cx, cy, R, { w: 0.5 }); let a = start;
      list.forEach(([t, s], i) => { const e = a - s, m = rad(a - s / 2), f = spots[i][1], x = cx + R * f * Math.cos(m), y = cy - R * f * Math.sin(m); d.line(cx, cy, cx + R * Math.cos(rad(a)), cy - R * Math.sin(rad(a)), { w: 0.45 });
        if (s === 90) { d.rightAngle(cx, cy, e, a, 3.5); d.text(t, x, y, { size: 9 }); } else { d.text(t, x, y - 2.1, { size: 9 }); d.text(t === L[3] ? 'x' : s + '°', x, y + 2.1, { size: 9 }); }
        a = e; });
    } };
    return { q: `Some children were asked about their ${topic}. The pie chart shows the results.`, diagram: D, side: true, parts: [
      { t: ['5.15.01'], q: `What fraction of the children chose ${L[0].toLowerCase()}?`, marks: 1, space: 0, a: '{1|4}', note: 'The angle is a right angle: 90° out of 360°. Accept equal fractions.' },
      { t: ['5.15.01', '5.13.07'], q: `Work out the size of angle x.`, marks: 1, space: 0, unit: '°', a: `${v.x}°`, note: `360 ${M} 90 ${M} ${v.b} ${M} ${v.c}` },
      { t: ['5.15.01'], q: `${nb} children chose ${L[1].toLowerCase()}. How many children were asked altogether?`, marks: 2, a: String(v.N), w: [['M1', `360 ÷ ${v.b} = ${k}, so ${L[1].toLowerCase()} is {1|${k}} of the children`], ['A1', `${nb} × ${k} = ${v.N}`]] },
    ] };
  });

  /* ---------- E13 Negative numbers (3) ---------- */
  RS.paperQ('E13', 'thermometer', (r) => {
    const who = r.pick(['a mountain village', 'a farm', 'a ski lodge', 'a research hut']);
    const v = until(() => { const a = -2 * r.int(2, 9), up = r.int(9, 25), b = a + up, noon = r.int(4, 11), mid = -r.int(3, 12), h = (noon + mid) / 2; return a % 10 && b >= 2 && b <= 14 && b !== noon && Number.isInteger(h) && h !== 0 && h !== b && h !== a && mid !== a && { a, up, b, noon, mid, h }; });
    const D = { w: 140, h: 23, draw(d) {
      const X = (t) => 70 + t * 3, y = 10; d.poly([[8, y - 2.5], [132, y - 2.5], [132, y + 2.5], [8, y + 2.5]], { w: 0.45, fill: WHITE }); d.poly([[8, y - 1.2], [X(v.a), y - 1.2], [X(v.a), y + 1.2], [8, y + 1.2]], { fill: [205, 60, 60], color: [205, 60, 60], w: 0.1 }); d.circle(6, y, 4.2, { fill: [205, 60, 60], w: 0.45 });
      for (let t = -20; t <= 20; t += 2) d.line(X(t), y + 2.5, X(t), y + (t % 10 ? 4.7 : 6.2), { w: t % 10 ? 0.25 : 0.4 }); for (let t = -20; t <= 20; t += 10) d.text(F.n(t), X(t), y + 9.2, { size: 9 }); d.text('°C', 137, y, { size: 9 });
    } };
    return { q: `The thermometer shows the temperature at ${who} at 6 am.`, diagram: D, parts: [
      { t: ['5.11.04', '6.01.05'], q: 'What was the temperature at 6 am?', marks: 1, space: 0, unit: '°C', a: `${F.n(v.a)} °C`, note: 'One small step on the scale is 2 °C.' },
      { t: ['5.11.04', '6.02.02'], needs: [0], q: `By midday the temperature had gone up by ${v.up} degrees. What was it at midday?`, marks: 1, space: 0, unit: '°C', a: `${v.b} °C`, note: `${F.n(v.a)} + ${v.up}. Follow through from part (a).` },
      { own: true, t: ['5.11.04'], q: `In a town the temperature was ${v.noon} °C at midday and ${F.n(v.mid)} °C at midnight. It fell steadily all that time. What was the temperature at 6 pm?`, marks: 1, space: 0, unit: '°C', a: `${F.n(v.h)} °C`, note: `6 pm is halfway. It fell ${v.noon - v.mid} degrees altogether, so ${(v.noon - v.mid) / 2} degrees by 6 pm.` },
    ] };
  });

  RS.paperQ('E13', 'above-and-below-the-sea', (r) => {
    const v = until(() => { const bird = r.pick([10, 15, 20]), diver = -5 * r.int(2, 5), wreck = -5 * r.int(5, 8), rate = r.pick([2, 3, 4]), stop = r.int(1, 6), t = (-diver - stop) / rate, s = r.int(31, 58), up = r.int(12, 26), down = r.int(14, 35), z = -s + up - down; return diver - wreck >= 10 && Number.isInteger(t) && t >= 3 && t <= 8 && up !== down && s !== up && z >= -80 && z !== -s && bird - wreck !== -z && { bird, diver, wreck, rate, stop, t, s, up, down, z }; });
    const D = { w: 60, h: 60, draw(d) {
      const Y = (m) => 20 - m * 0.88, x = 14; d.poly([[x, Y(0)], [59, Y(0)], [59, Y(-44)], [x, Y(-44)]], { fill: [226, 236, 244], color: [226, 236, 244], w: 0.1 }); d.line(x, Y(21), x, Y(-44), { w: 0.45 }); d.line(x, Y(0), 59, Y(0), { w: 0.4, color: [70, 120, 165] });
      for (let m = -40; m <= 20; m += 5) { d.line(x - (m % 10 ? 1.3 : 2), Y(m), x, Y(m), { w: 0.35 }); if (m % 10 === 0) d.text(F.n(m), x - 3, Y(m), { size: 8.5, align: 'right' }); }
      for (const [t, m] of [['bird', v.bird], ['diver', v.diver], ['wreck', v.wreck]]) { d.line(x, Y(m), 32, Y(m), { dash: true, w: 0.25 }); d.circle(33, Y(m), 1, { fill: INK }); d.text(t, 36, Y(m), { size: 9, align: 'left' }); }
      d.text('sea level', 58, Y(0) - 2.4, { size: 8, align: 'right', color: [50, 95, 140] });
    } };
    return { q: 'The scale shows heights above and below sea level, in metres.', diagram: D, side: true, parts: [
      { t: ['6.02.02', '5.01.03'], q: 'How far is the bird above the wreck?', marks: 1, space: 0, unit: 'm', a: `${v.bird - v.wreck} m`, note: `From ${F.n(v.wreck)} up to 0 is ${-v.wreck}, then ${v.bird} more.` },
      { own: true, t: ['6.02.02'], q: `A submarine is at ${F.n(-v.s)} m. It goes up ${v.up} m and then down ${v.down} m. Where is it now?`, marks: 1, space: 0, unit: 'm', a: `${F.n(v.z)} m`, note: `${F.n(-v.s)} + ${v.up} ${M} ${v.down}. Accept ${-v.z} m below sea level.` },
      { t: ['6.02.02', '5.01.03'], q: `The diver swims up ${v.rate} m every minute. After how many minutes is the diver ${v.stop} m below sea level?`, marks: 1, space: 0, unit: 'minutes', a: `${v.t} minutes`, note: `From ${F.n(v.diver)} to ${F.n(-v.stop)} is ${-v.diver - v.stop} m, and ${-v.diver - v.stop} ÷ ${v.rate} = ${v.t}.` },
    ] };
  });

  RS.paperQ('E13', 'bank-account', (r) => {
    const who = r.name(), other = r.name(), pounds = (p) => (p < 0 ? M : '') + '£' + Math.abs(p), out = r.pick(['Pays for shoes', 'Pays phone bill', 'Pays for a coat', 'Pays for tickets']), into = r.pick(['Is paid for a job', 'Sells an old bike', 'Is paid back by a friend']);
    const v = until(() => { const a = r.int(12, 38), o = r.int(27, 75), b = a - o, i = r.int(35, 90), c = b + i; return b <= -8 && b >= -45 && c >= 6 && c % 10 && b % 10 && i !== o && c !== a && -b !== a && -b !== c && i !== a && { a, o, b, i, c }; });
    const p = r.int(2, 6), q = p + r.int(3, 6);
    return { q: `The table shows the money in ${who}’s bank account. A negative balance means that money is owed to the bank.`, diagram: table([['Day', 'What happens', 'Money in', 'Money out', 'Balance'], ['Monday', 'Start', '', '', pounds(v.a)], ['Tuesday', out, '', pounds(v.o), 'A'], ['Wednesday', into, 'B', '', pounds(v.c)]], [26, 44, 24, 24, 24], [0, 1]), parts: [
      { t: ['6.02.02'], q: 'Work out the balance A.', marks: 1, space: 0, a: `${pounds(v.b)}`, note: `${v.a} ${M} ${v.o}. The minus sign is needed. Accept “owes £${-v.b}”.` },
      { t: ['6.02.02'], needs: [0], q: 'Work out the amount B that is paid in.', marks: 1, space: 0, a: `£${v.i}`, note: `From ${pounds(v.b)} up to £0 is £${-v.b}, then £${v.c} more. Follow through from a negative answer to part (a).` },
      { own: true, t: ['5.01.03'], q: `${other} says, “${F.n(-q)} is greater than ${F.n(-p)}, because ${q} is greater than ${p}.” Explain why ${other} is wrong.`, marks: 1, space: 14, line: false, a: `${F.n(-q)} is further below zero (further left on a number line), so it is smaller than ${F.n(-p)}`, note: 'Any clear reason earns the mark, such as “it is colder” or “it is further from zero on the negative side”. Just saying that it is smaller, with no reason, does not.' },
    ] };
  });

  /* ---------- E14 Units and scales (4) ---------- */
  RS.paperQ('E14', 'change-units-and-order', (r) => {
    const [big, small, thing] = r.pick([['kg', 'g', 'A bag has a mass of'], ['litres', 'ml', 'A bucket holds'], ['km', 'm', 'A path is']]), a = r.not(11, 78, [20, 30, 40, 50, 60, 70]), cm = 5 * r.int(23, 77) + r.int(1, 4), tail = big === 'km' ? ' long' : '';
    const v = until(() => { const k = r.int(3, 8) * 100, m = 10 * r.int(k / 10 - 6, k / 10 + 6), c = 5 * r.int(k / 5 - 12, k / 5 + 12), mm = 10 * r.int(k / 10 - 6, k / 10 + 6); return m % 100 && mm % 100 && c % 10 && new Set([k, m, c, mm]).size === 4 && Math.abs(m - mm) !== 0 && cm !== c && { k, m, c, mm }; });
    const cards = r.shuffle([[`0.00${v.k / 100} km`, v.k], [`${num(v.m / 100)} m`, v.m], [`${v.c} cm`, v.c], [`${v.mm * 10} mm`, v.mm]]), order = [...cards].sort((p, q) => p[1] - q[1]), at = (c) => 'ABCD'[cards.indexOf(c)];
    const show = (l) => l.map(at).join(', ');
    return { cols: 2, parts: [
      { own: true, t: ['5.09.02'], q: `${thing} ${num(a / 10)} ${big}${tail}. Write this in ${small === 'g' ? 'grams' : small === 'ml' ? 'millilitres' : 'metres'}.`, marks: 1, space: 0, unit: small, a: `${a * 100} ${small}`, note: `1 ${big.replace('litres', 'litre')} = 1000 ${small}` },
      { own: true, t: ['5.09.02'], q: `A rope is ${cm} cm long. Write this in metres.`, marks: 1, space: 0, unit: 'm', a: `${num(cm / 100)} m`, note: '100 cm = 1 m' },
      { own: true, full: true, t: ['5.09.02'], q: 'Write the letters of these four lengths in order. Start with the shortest.', marks: 2, diagram: table([['A', 'B', 'C', 'D'], cards.map((c) => c[0])], [30, 30, 30, 30], []), a: show(order), w: [['M1', `Changes them to the same unit: ${cards.map((c, i) => `${'ABCD'[i]} = ${c[1]} cm`).join(', ')}`], ['A1', `So the order is ${show(order)}`]], note: 'Give M1 if at least two lengths in different units are changed to the same unit correctly.' },
    ] };
  });

  RS.paperQ('E14', 'kitchen-dial', (r) => {
    const [one, more] = r.pick([['pear', 'pears'], ['orange', 'oranges'], ['potato', 'potatoes'], ['onion', 'onions']]), box = r.pick(['bowl', 'basket', 'dish']);
    const v = until(() => { const R = 100 * r.int(3, 9) + 50, n = r.int(3, 6), p = 5 * r.int(16, 36), b = R - n * p; return b >= 110 && b <= 290 && b % 100 && b !== p && { R, n, p, b }; });
    const D = { w: 56, h: 56, draw(d) {
      const c = 28, R = 26, P = (g, k) => [c + k * Math.sin(rad(g * 0.36)), c - k * Math.cos(rad(g * 0.36))]; d.circle(c, c, R, { w: 0.5, fill: WHITE });
      for (let g = 0; g < 1000; g += 50) d.line(...P(g, g % 100 ? R - 2.2 : R - 3.8), ...P(g, R), { w: g % 100 ? 0.3 : 0.45 }); for (let g = 0; g < 1000; g += 200) d.text(String(g), ...P(g, R - 8.2), { size: 9 });
      d.text('grams', c, v.R > 250 && v.R < 750 ? c - 7.5 : c + 7.5, { size: 8 }); const t = P(v.R, R - 2.6), q = (s) => { const a = rad(v.R * 0.36 + s * 90); return [c + 0.9 * Math.sin(a), c - 0.9 * Math.cos(a)]; }; d.poly([q(1), t, q(-1)], { fill: RED, color: RED, w: 0.2 }); d.circle(c, c, 1.6, { fill: INK });
    } };
    return { q: `A ${box} with ${v.n} ${more} in it is put on some kitchen scales.`, diagram: D, side: true, parts: [
      { t: ['6.01.05', '5.06.08'], q: 'What mass do the scales show?', marks: 1, space: 0, unit: 'g', a: `${v.R} g`, note: 'The short marks are halfway between the hundreds. One step is 50 g.' },
      { t: ['5.09.02'], needs: [0], q: 'Write your answer to part (a) in kilograms.', marks: 1, space: 0, unit: 'kg', a: `${num(v.R / 1000)} kg`, note: `${v.R} ÷ 1000. Follow through from part (a).` },
      { t: ['5.02.04'], needs: [0], q: `The empty ${box} has a mass of ${v.b} g. All the ${more} have the same mass. Work out the mass of one ${one}.`, marks: 2, unit: 'g', a: `${v.p} g`, w: [['M1', `${v.R} ${M} ${v.b} = ${v.R - v.b}`], ['A1', `${v.R - v.b} ÷ ${v.n} = ${v.p}`]], note: 'Follow through from part (a) for the M1.' },
    ] };
  });

  RS.paperQ('E14', 'miles-inches-pounds', (r) => {
    const [x, y] = until(() => { const a = [r.name(), r.name()]; return a[0] !== a[1] && a; }), inch = 2 * r.int(3, 12), k = r.pick([3, 4, 6, 7, 8, 9].filter((x) => 2 * x !== inch)), thing = r.pick(['picture', 'poster', 'tray', 'mirror']);
    const v = until(() => { const e = r.int(3, 6), kg = 5 * e, mine = kg + r.sign() * r.int(2, 4); return mine <= 32 && { e, lb: 11 * e, kg, mine }; }), heavy = v.kg > v.mine ? y : x;
    return { q: 'Use these facts to answer the questions.', diagram: table([['Length', 'Distance', 'Mass'], ['1 inch is about 2.5 cm', '5 miles is about 8 km', '10 kg is about 22 pounds']], [48, 48, 48], []), parts: [
      { t: ['5.09.03'], q: `A ${thing} is ${inch} inches wide. About how many centimetres is this?`, marks: 1, space: 0, unit: 'cm', a: `${num(inch * 2.5)} cm`, note: `${inch} × 2.5` },
      { t: ['5.09.03'], q: `A cycle route is ${8 * k} km long. About how many miles is this?`, marks: 1, space: 0, unit: 'miles', a: `${5 * k} miles`, note: `${8 * k} ÷ 8 = ${k}, then ${k} × 5 = ${5 * k}` },
      { t: ['5.09.03'], q: `${x}’s suitcase has a mass of ${v.mine} kg. ${y}’s suitcase has a mass of ${v.lb} pounds. Whose suitcase is heavier, and by about how many kilograms?`, marks: 2, space: 24, a: `${heavy}’s, by about ${Math.abs(v.kg - v.mine)} kg`, w: [['M1', v.e % 2 ? `11 pounds is about 5 kg, so ${v.lb} pounds is about ${v.e} × 5 = ${v.kg} kg` : `${v.lb} pounds is ${v.e / 2} × 22 pounds, so it is about ${v.e / 2} × 10 = ${v.kg} kg`], ['A1', `${Math.max(v.kg, v.mine)} ${M} ${Math.min(v.kg, v.mine)} = ${Math.abs(v.kg - v.mine)} kg, so ${heavy}’s is heavier`]], line: false },
    ] };
  });

  /* ---------- E15 Angles (5) ---------- */
  RS.paperQ('E15', 'line-triangle-quadrilateral', (r) => {
    const l = until(() => { const p = r.int(38, 78), q = r.int(38, 78), x = 180 - p - q; return x >= 40 && x !== 90 && new Set([p, q, x]).size === 3 && { p, q, x }; });
    const b = until(() => { const b = r.int(48, 72), t = 180 - 2 * b; return b !== 60 && t !== l.x && { b, t, e: 180 - b }; }), f = r.chance(0.5);
    const k = until(() => { const p = r.int(68, 88), q = r.int(98, 118), y = 270 - p - q; return y !== q && y !== p && y !== 90 && y !== l.x && y !== b.t && y >= 68 && y <= 104 && { p, q, y }; });
    const D1 = { w: 62, h: 34, draw(d) {
      const x = 31, y = 30, e = (a) => [x + 27 * Math.cos(rad(a)), y - 27 * Math.sin(rad(a))]; d.line(2, y, 60, y, { w: 0.45 }); d.line(x, y, ...e(l.q), { w: 0.45 }); d.line(x, y, ...e(l.q + l.x), { w: 0.45 });
      angle(d, x, y, 0, l.q, l.q + '°', far(l.q, 11.5)); angle(d, x, y, l.q, l.q + l.x, 'x', far(l.x, 9), 5); angle(d, x, y, l.q + l.x, 180, l.p + '°', far(l.p, 11.5));
    } };
    const H = 30, hw = H / Math.tan(rad(b.b)), W2 = 2 * hw + 24, D2 = { w: W2, h: 34, draw(d) {
      const X = (x) => (f ? W2 - x : x), L = [X(2), 32], R = [X(2 + 2 * hw), 32], T = [X(2 + hw), 2]; d.poly([L, R, T], { w: 0.45 }); d.line(...R, X(2 * hw + 20), 32, { w: 0.45 }); ticks(d, L, T); ticks(d, R, T);
      f ? angle(d, ...R, b.b, 180, b.e + '°', 8) : angle(d, ...R, 0, 180 - b.b, b.e + '°', 8); d.arc(...T, 4.5, 270 - b.t / 2, 270 + b.t / 2); d.text('y', T[0], T[1] + far(b.t, 8), { size: 9 });
    } };
    // a quadrilateral with a right angle at the bottom left, then p, q and y going round
    const D3 = until(() => { const A = [2, 38], B = [50, 38], u = 180 - k.p, h = 28, C = [B[0] + (h / Math.sin(rad(u))) * Math.cos(rad(u)), 38 - h], slope = u + 180 - k.q, D = [2, C[1] - (C[0] - 2) * Math.tan(rad(180 - slope)) * 1]; return { A, B, C, D, slope }; });
    const top = Math.min(D3.C[1], D3.D[1]) - 2, Q = Object.fromEntries('ABCD'.split('').map((n) => [n, [D3[n][0], D3[n][1] - top]]));
    const Q3 = { w: Math.max(Q.B[0], Q.C[0]) + 2, h: Q.A[1] + 2, draw(d) { d.poly([Q.A, Q.B, Q.C, Q.D], { w: 0.45 }); d.rightAngle(...Q.A, 0, 90, 3.5); angle(d, ...Q.B, 180 - k.p, 180, k.p + '°', 9); angle(d, ...Q.C, D3.slope, D3.slope + k.q, k.q + '°', 8.5); angle(d, ...Q.D, 270, 270 + k.y, 'z', 7.5); } };
    return { q: 'The diagrams are not drawn accurately.', cols: 2, parts: [
      { own: true, t: ['5.13.06', '6.09.01'], q: 'Work out the size of angle x.', marks: 1, space: 0, diagram: D1, unit: '°', a: `x = ${l.x}°`, note: `Angles on a straight line: 180 ${M} ${l.p} ${M} ${l.q}` },
      { own: true, t: ['5.13.06', '6.09.04'], q: 'The two marked sides are equal. Work out the size of angle y.', marks: 2, diagram: D2, unit: '°', a: `y = ${b.t}°`, w: [['M1', `Bottom angles of the triangle: 180 ${M} ${b.e} = ${b.b}`], ['A1', `180 ${M} ${b.b} ${M} ${b.b} = ${b.t}`]] },
      { own: true, full: true, t: ['5.13.06', '6.09.05'], q: 'Work out the size of angle z.', marks: 2, diagram: Q3, unit: '°', a: `z = ${k.y}°`, w: [['M1', `Angles in a quadrilateral: 360 ${M} 90 ${M} ${k.p} ${M} ${k.q}`], ['A1', `= ${k.y}`]] },
    ] };
  });

  /** a clock face at h hours m minutes */
  const face = (h, m) => ({ w: 44, h: 43, draw(d) {
    const c = 22, y = 21.5, R = 20.5, P = (a, k) => [c + k * Math.sin(rad(a)), y - k * Math.cos(rad(a))]; d.circle(c, y, R, { w: 0.5, fill: WHITE });
    for (let i = 0; i < 60; i++) d.line(...P(6 * i, i % 5 ? R - 1 : R - 2), ...P(6 * i, R), { w: i % 5 ? 0.2 : 0.4 }); for (let i = 1; i <= 12; i++) d.text(String(i), ...P(30 * i, R - 4.6), { size: 8.5 });
    d.line(c, y, ...P(30 * h + m / 2, 8.5), { w: 1 }); d.line(c, y, ...P(6 * m, 12.6), { w: 0.6 }); d.circle(c, y, 0.9, { fill: INK });
  } });
  RS.paperQ('E15', 'clock-hands', (r) => {
    const h = r.pick([1, 2, 4, 5, 7, 8, 10, 11]), a = Math.min(30 * h, 360 - 30 * h), g = r.pick([1, 2, 3, 4, 7, 8, 9, 10, 11, 12].filter((x) => x !== h && x !== h - 1)), turn = r.pick([10, 15, 20, 25, 35, 40].filter((m) => 6 * m !== a)), hp = 30 * (g % 12) + 15, ans = Math.abs(180 - hp);
    const next = g % 12 + 1, whole = (ans - 15) / 30, near = hp < 180 ? next : g;
    return { cols: 2, parts: [
      { own: true, t: ['5.13.07'], q: `Work out the smaller angle between the hands at ${h} o’clock.`, marks: 1, space: 0, unit: '°', diagram: face(h, 0), a: `${a}°`, note: `The space between two numbers next to each other is 360° ÷ 12 = 30°. ${a / 30} × 30 = ${a}.` },
      { own: true, t: ['5.13.07', '5.13.01'], q: `Through what angle does the minute hand turn in ${turn} minutes?`, marks: 1, space: 0, unit: '°', a: `${6 * turn}°`, note: `The minute hand turns 360° in 60 minutes, so 30° in 5 minutes. ${turn / 5} × 30 = ${6 * turn}.` },
      { own: true, full: true, t: ['5.13.07'], q: `This clock shows half past ${['', 'one', 'two', 'three', 'four', '', '', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'][g]}. Work out the smaller angle between the hands.`, marks: 3, unit: '°', diagram: face(g % 12, 30), a: `${ans}°`, w: [['M1', '360 ÷ 12 = 30, so there are 30° from one number to the next'], ['M1', `The hour hand is halfway between ${g} and ${next}. It is 30 ÷ 2 = 15° from ${near}`], ['A1', `From ${near} to 6 is ${whole} × 30 = ${30 * whole}, and ${30 * whole} + 15 = ${ans}`]], note: `An answer of ${hp < 180 ? 180 - 30 * (g % 12) : 30 * g - 180}°, with the hour hand pointing exactly at ${g}, earns M1 M0 A0.` },
    ] };
  });

  RS.paperQ('E15', 'two-triangles-joined', (r) => {
    const c = until(() => { const v = 2 * r.int(31, 49); return v !== 90 && v; }), b = (180 - c) / 2, f = r.chance(0.5), S = 34, wl = S * Math.sin(rad(60)), wr = S / 2 / Math.tan(rad(c / 2)), W = wl + wr + 12, X = (x) => (f ? W - x : x);
    const D = { w: W, h: S + 10, draw(d) {
      const y = S / 2 + 5, A = [X(6), y], B = [X(6 + wl), 5], C = [X(6 + wl + wr), y], E = [X(6 + wl), S + 5];
      d.poly([A, B, C, E], { w: 0.5 }); d.line(...B, ...E, { w: 0.45 }); for (const s of [[A, B], [A, E], [B, E]]) ticks(d, ...s, 1); for (const s of [[B, C], [E, C]]) ticks(d, ...s, 2);
      f ? angle(d, ...C, -c / 2, c / 2, c + '°', far(c, 7.5)) : angle(d, ...C, 180 - c / 2, 180 + c / 2, c + '°', far(c, 7.5));
      d.text('A', A[0] + (f ? 3 : -3), y, { size: 9.5 }); d.text('C', C[0] + (f ? -3 : 3), y, { size: 9.5 }); d.text('B', B[0], 1.8, { size: 9.5 }); d.text('D', E[0], S + 8.4, { size: 9.5 });
    } };
    return { q: 'Triangle ABD is equilateral. Triangle BCD is isosceles, with BC = CD. The diagram is not drawn accurately.', diagram: D, side: true, parts: [
      { t: ['6.09.04', '5.13.06'], q: 'Write down the size of angle ABD.', marks: 1, space: 0, unit: '°', a: '60°', note: 'All three angles of an equilateral triangle are 60°.' },
      { t: ['5.13.06', '6.09.04'], q: 'Work out the size of angle CBD.', marks: 2, unit: '°', a: `${b}°`, w: [['M1', `180 ${M} ${c} = ${180 - c}`], ['A1', `${180 - c} ÷ 2 = ${b}`]] },
      { t: ['5.13.06', '6.09.01'], needs: [0, 1], q: 'Work out the size of angle ABC.', marks: 1, space: 0, unit: '°', a: `${60 + b}°`, note: `60 + ${b}. Follow through from parts (a) and (b).` },
      { t: ['6.09.05'], q: 'What is the special name for quadrilateral ABCD?', marks: 1, space: 0, a: 'Kite', note: 'It has two pairs of equal sides that are next to each other.' },
    ] };
  });
})();
