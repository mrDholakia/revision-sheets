/* Year 6 · Unit 6.01 Coordinates and Line Graphs */
(function () {
  const { topic, fmt: F } = RS;
  const n = F.n, b = F.b;
  const N = (v) => n(F.round(v, 4));
  const FAINT = [205, 210, 218];
  const pt = (x, y) => '(' + n(x) + ', ' + n(y) + ')';
  const range = (a, z) => { const o = []; for (let x = a; x <= z; x++) o.push(x); return o; };
  const tm = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');

  /* ---------- four-quadrant grid ---------- */
  function axes(d, o) {
    const X = (v) => o.x + ((v - o.x0) / (o.x1 - o.x0)) * o.w;
    const Y = (v) => o.y + o.h - ((v - o.y0) / (o.y1 - o.y0)) * o.h;
    const e = 1e-6, fs = o.fs || 5.5;
    for (let v = o.x0; v <= o.x1 + e; v += 1) d.line(X(v), o.y, X(v), o.y + o.h, { color: FAINT, w: 0.15 });
    for (let v = o.y0; v <= o.y1 + e; v += 1) d.line(o.x, Y(v), o.x + o.w, Y(v), { color: FAINT, w: 0.15 });
    const ax = Y(0), ay = X(0);
    d.line(o.x, ax, o.x + o.w, ax, { w: 0.4 }); d.line(ay, o.y, ay, o.y + o.h, { w: 0.4 });
    for (let v = o.x0; v <= o.x1 + e; v += 1) { if (!v) continue; d.line(X(v), ax, X(v), ax + 0.8, { w: 0.3 }); d.text(n(v), X(v) - (v < 0 ? 0.6 : 0), ax + 2.3, { size: fs }); }
    for (let v = o.y0; v <= o.y1 + e; v += 1) { if (!v) continue; d.line(ay - 0.8, Y(v), ay, Y(v), { w: 0.3 }); d.text(n(v), ay - 1.2, Y(v) + (v === -1 ? 0.6 : 0), { size: fs, align: 'right' }); }
    d.text('x', o.x + o.w + 1.2, ax, { size: 7, align: 'left' });
    d.text('y', ay, o.y - 2, { size: 7 });
    return { X, Y, o };
  }
  const G5 = { x: 5, y: 4, w: 44, h: 44, x0: -5, x1: 5, y0: -5, y1: 5, fs: 6 };
  const dot = (d, g, p, lab) => { d.circle(g.X(p[0]), g.Y(p[1]), 0.6, { fill: [30, 30, 30] }); d.text(lab, g.X(p[0]) + 1.5, g.Y(p[1]) - 1.5, { size: 7, bold: true, align: 'left' }); };
  const gridDiagram = (G, extra) => ({ w: G.x + G.w + 4, h: G.y + G.h + 1, draw: (d) => { const g = axes(d, G); if (extra) extra(d, g); } });
  const quad = (x, y) => (x > 0 ? (y > 0 ? '1st' : '4th') : (y > 0 ? '2nd' : '3rd'));
  // a point with no zero coordinate, in a chosen quadrant
  const inQuad = (r, q, lim = 5, lo = 1) => { const sx = q === 1 || q === 4 ? 1 : -1, sy = q === 1 || q === 2 ? 1 : -1; return [sx * r.int(lo, lim), sy * r.int(lo, lim)]; };

  /* ---------- ruled table: rows of cells, widths per column ---------- */
  const table = (rows, widths, o = {}) => {
    const rh = o.rh || 5.5, size = o.size || 7.5, W = widths.reduce((a, v) => a + v, 0), H = rh * rows.length;
    return {
      w: W + 1, h: H + 1,
      draw: (d) => {
        for (let i = 0; i <= rows.length; i++) d.line(0.5, 0.5 + i * rh, 0.5 + W, 0.5 + i * rh, { w: 0.25 });
        let x = 0.5; d.line(x, 0.5, x, 0.5 + H, { w: 0.25 });
        widths.forEach((cw) => { x += cw; d.line(x, 0.5, x, 0.5 + H, { w: 0.25 }); });
        rows.forEach((row, i) => {
          let cx = 0.5;
          row.forEach((c, j) => { d.text(String(c), cx + widths[j] / 2, 0.5 + i * rh + rh / 2, { size, bold: i === 0 || j === 0 }); cx += widths[j]; });
        });
      },
    };
  };

  /* ---------- line graph: o = { xt: tick labels, y1, gy (grid step), ly (label step), ys (values or null), xl, yl } ---------- */
  function chart(d, o) {
    const left = 9, top = 4, PW = (o.w || 58) - left - 3, PH = (o.h || 38) - top - 9;
    const k = o.xt.length - 1, X = (i) => left + (i / k) * PW, Y = (v) => top + PH - (v / o.y1) * PH, e = 1e-6;
    for (let i = 0; i <= k; i++) d.line(X(i), top, X(i), top + PH, { color: FAINT, w: 0.15 });
    for (let v = 0; v <= o.y1 + e; v += o.gy) d.line(left, Y(v), left + PW, Y(v), { color: FAINT, w: 0.15 });
    d.line(left, top + PH, left + PW, top + PH, { w: 0.4 }); d.line(left, top, left, top + PH, { w: 0.4 });
    o.xt.forEach((s, i) => d.text(s, X(i), top + PH + 2.4, { size: 5 }));
    for (let v = 0; v <= o.y1 + e; v += o.ly) d.text(N(v), left - 1.2, Y(v), { size: 5, align: 'right' });
    d.text(o.xl, left + PW / 2, top + PH + 6.2, { size: 5.5 });
    d.text(o.yl, 1, top - 2.6, { size: 5.5, align: 'left' });
    if (o.ys) {
      for (let i = 0; i < k; i++) d.line(X(i), Y(o.ys[i]), X(i + 1), Y(o.ys[i + 1]), { w: 0.45 });
      o.ys.forEach((v, i) => { const s = 0.7; d.line(X(i) - s, Y(v) - s, X(i) + s, Y(v) + s, { w: 0.3 }); d.line(X(i) - s, Y(v) + s, X(i) + s, Y(v) - s, { w: 0.3 }); });
    }
  }
  const chartDiagram = (o) => ({ w: o.w || 58, h: o.h || 38, draw: (d) => chart(d, o) });
  const HOURS = (h0, k) => range(h0, h0 + k - 1).map((h) => h + ':00');
  // temperatures that rise to a peak then fall, all multiples of 2, with one biggest rise
  function temps(r, k) {
    for (;;) {
      const peak = r.int(2, k - 2), ys = [r.int(3, 6) * 2];
      for (let i = 1; i < k; i++) ys.push(ys[i - 1] + (i <= peak ? r.int(1, 3) * 2 : -r.int(0, 2) * 2));
      const rises = ys.slice(1).map((v, i) => v - ys[i]), mx = Math.max(...rises);
      if (Math.max(...ys) <= 28 && rises.filter((v) => v === mx).length === 1 && new Set(ys).size >= k - 1 && ys.indexOf(Math.max(...ys)) === ys.lastIndexOf(Math.max(...ys))) return { ys, rises, mx, big: rises.indexOf(mx) };
    }
  }

  topic('6.01.01', {
    title: 'Coordinates in four quadrants',
    notes: [
      'Write coordinates as **(x, y)**: go **across** first, then **up or down**.',
      'Negative x is **left** of the origin (0, 0). Negative y is **below** it.',
      'The axes make four quadrants: 1st (+, +), 2nd (−, +), 3rd (−, −), 4th (+, −).',
      'Length of a side along a grid line = larger − smaller: from x = −2 to x = 4 is 6.',
    ],
    example: {
      q: 'Three vertices of a square are (−3, 2), (1, 2) and (1, −2). Find the fourth vertex and the length of each side.',
      steps: ['(−3, 2) and (1, 2) are level, so each side is 1 − (−3) = 4 units', '(1, −2) is 4 units below (1, 2), which fits', 'The missing vertex is 4 units below (−3, 2): (−3, 2 − 4)'],
      a: '(−3, −2), in the 3rd quadrant;  each side is 4 units',
    },
    tips: ['Keep the order (x, y) and the minus signs: (−1, 4) is 1 left and 4 up, but (4, −1) is 4 right and 1 down.', 'Count from the **origin**, not from the last point you plotted.', 'Midpoint of a level line: add the two x values and ÷ 2, e.g. (−2 + 4) ÷ 2 = 1. y stays the same.'],
    support: (r) => {
      const qs = r.shuffle([1, 2, 3, 4]), A = inQuad(r, qs[0], 4, 2), B = inQuad(r, qs[1], 4, 2), C = inQuad(r, qs[2], 4, 2), P = inQuad(r, qs[3], 5);
      return { q: 'Look at the points A, B and C on the grid.', diagram: gridDiagram(G5, (d, g) => { dot(d, g, A, 'A'); dot(d, g, B, 'B'); dot(d, g, C, 'C'); }), calc: false, parts: [
        { q: 'Write down the coordinates of A and B.', a: 'A ' + pt(...A) + ',  B ' + pt(...B), w: ['Across first, then up or down'] },
        { q: 'Which quadrant is C in?', a: 'The ' + quad(...C) + ' quadrant: C is ' + pt(...C), w: ['x is ' + (C[0] > 0 ? 'positive' : 'negative') + ', y is ' + (C[1] > 0 ? 'positive' : 'negative')] },
        { q: 'Plot the point D ' + pt(...P) + ' on the grid.', a: 'D is ' + Math.abs(P[0]) + (P[0] > 0 ? ' right' : ' left') + ' and ' + Math.abs(P[1]) + (P[1] > 0 ? ' up' : ' down') + ' from the origin' },
      ] };
    },
    core: (r) => {
      const a = -r.int(1, 5), c = r.int(1, 5), bb = r.int(1, 5), dd = -r.int(1, 5), flip = r.chance(0.5);
      const xs = flip ? [c, a] : [a, c], ys = r.chance(0.5) ? [bb, dd] : [dd, bb];
      const P1 = [xs[0], ys[0]], P2 = [xs[1], ys[0]], P3 = [xs[1], ys[1]], P4 = [xs[0], ys[1]];
      return { q: 'Three vertices of a rectangle are at ' + pt(...P1) + ', ' + pt(...P2) + ' and ' + pt(...P3) + '.', calc: false, parts: [
        { q: 'Find the coordinates of the fourth vertex.', a: pt(...P4), w: ['It has the same x as ' + pt(...P1) + ' and the same y as ' + pt(...P3)] },
        { q: 'Which quadrant is the fourth vertex in?', a: 'The ' + quad(...P4) + ' quadrant' },
        { q: 'Work out the area of the rectangle.', a: (c - a) * (bb - dd) + ' square units', w: ['Across: ' + c + ' − ' + b(a) + ' = ' + (c - a), 'Up: ' + bb + ' − ' + b(dd) + ' = ' + (bb - dd), (c - a) + ' × ' + (bb - dd) + ' = ' + (c - a) * (bb - dd)] },
      ] };
    },
    extend: (r) => {
      const ax = -r.int(2, 5), s = r.pick([4, 6, 8]), up = r.chance(0.5), ay = up ? -r.int(1, 4) : r.int(1, 4);
      const A = [ax, ay], B = [ax + s, ay], C = [ax + s, ay + (up ? s : -s)], D = [ax, ay + (up ? s : -s)];
      return { q: 'A = ' + pt(...A) + ' and B = ' + pt(...B) + ' are two corners of a square ABCD. C and D are ' + (up ? 'above' : 'below') + ' the line AB.', calc: false, parts: [
        { q: 'Find the coordinates of C and D.', a: 'C ' + pt(...C) + ',  D ' + pt(...D), w: ['Side AB = ' + n(B[0]) + ' − ' + b(A[0]) + ' = ' + s, 'Go ' + s + (up ? ' up' : ' down') + ' from B and from A: y = ' + n(ay) + (up ? ' + ' : ' − ') + s + ' = ' + n(C[1])] },
        { q: 'M is the midpoint of AB. Find the coordinates of M.', a: pt(ax + s / 2, ay), w: ['Halfway across: (' + n(ax) + ' + ' + b(ax + s) + ') ÷ 2 = ' + n(ax + s / 2) + ';  y stays ' + n(ay)] },
      ] };
    },
  });

  topic('6.01.02', {
    title: 'Constructing a line graph',
    notes: [
      'Put **time** along the horizontal axis.',
      'Choose a scale with **equal steps**: range ÷ number of squares, rounded up to 1, 2, 5, 10, 20, 50 ...',
      'Plot each point with a small cross, then join the crosses with straight lines, using a ruler.',
    ],
    example: {
      q: 'A plant measured weekly (weeks 0–4) is 2, 5, 9, 12, 14 cm tall. Draw a line graph.',
      diagram: { h: 30, draw: (d) => chart(d, { xt: ['0', '1', '2', '3', '4'], y1: 16, gy: 1, ly: 2, ys: [2, 5, 9, 12, 14], xl: 'Week', yl: 'Height (cm)', w: 56, h: 30 }) },
      steps: ['Weeks go across; height goes up to 16 cm', 'Plot crosses at (0, 2), (1, 5), (2, 9) ...', 'Join with a ruler, label the axes, add a title'],
      a: 'Lines rising from 2 cm to 14 cm',
    },
    tips: ['Every step on an axis must be the same size: 0, 10, 20, 30, not 0, 10, 20, 40.', 'To estimate between two points, read from the line halfway between them.'],
    support: (r) => {
      const T = temps(r, 5), xt = HOURS(r.int(8, 10), 5);
      return { q: 'The table shows the temperature in a garden.\nTime:   ' + xt.join('   ') + '\nTemp (°C):   ' + T.ys.join('      '), diagram: chartDiagram({ xt, y1: 30, gy: 2, ly: 10, ys: null, xl: 'Time', yl: 'Temperature (°C)' }), calc: false, parts: [
        { q: 'Plot the points on the axes and join them with a ruler.', a: 'Crosses at ' + xt.map((t, i) => t + ' → ' + T.ys[i]).join(', '), w: ['Each small square going up is 2 °C'] },
        { q: 'At what time was it warmest?', a: xt[T.ys.indexOf(Math.max(...T.ys))], w: ['The highest point is ' + Math.max(...T.ys) + ' °C'] },
      ] };
    },
    core: (r) => {
      const k = 6, wk = range(0, k - 1), ys = [r.int(1, 3) * 2];
      for (let i = 1; i < k; i++) ys.push(ys[i - 1] + r.int(1, 4) * 2);
      const i = r.int(1, k - 2), mid = (ys[i] + ys[i + 1]) / 2, nm = r.name();
      return { q: nm + ' measured a sunflower every week.\nWeek:   ' + wk.join('     ') + '\nHeight (cm):   ' + ys.join('    '), calc: false, parts: [
        { q: 'Draw a line graph to show this. Choose a sensible scale for the height.', a: 'Weeks 0–' + (k - 1) + ' across; height up to at least ' + Math.ceil(ys[k - 1] / 10) * 10 + ' cm in 5s or 10s; points joined with a ruler', w: ['Biggest height is ' + ys[k - 1] + ' cm', 'Label the axes and add a title'] },
        { q: 'Use your graph to estimate the height after ' + i + '{1|2} weeks.', a: 'About ' + N(mid) + ' cm', w: ['Halfway between ' + ys[i] + ' cm and ' + ys[i + 1] + ' cm', '(' + ys[i] + ' + ' + ys[i + 1] + ') ÷ 2 = ' + N(mid)] },
      ] };
    },
    extend: (r) => {
      const T = temps(r, 6), xt = HOURS(r.int(8, 10), 6), nm = r.name();
      const top = Math.ceil((Math.max(...T.ys) + 1) / 5) * 5, bad = r.pick([[0, 5, 10, 20, 25, 30], [0, 2, 4, 8, 16, 32], [0, 5, 10, 15, 25, 30]].filter((s) => s[5] >= Math.max(...T.ys)));
      return { q: 'The table shows the temperature in a classroom.\nTime:   ' + xt.join('   ') + '\nTemp (°C):   ' + T.ys.join('      '), calc: false, parts: [
        { q: nm + ' labels the temperature axis ' + bad.join(', ') + '. Explain what is wrong.', a: 'The gaps are not equal (' + bad.slice(1).map((v, i) => v - bad[i]).join(', ') + '). Use equal steps, e.g. 0, 5, 10, ..., ' + top, w: ['Each step on a scale must be the same size'] },
        { q: 'Between which two times did the temperature rise the most? By how much?', a: xt[T.big] + ' and ' + xt[T.big + 1] + ', by ' + T.mx + ' °C', w: ['Rises: ' + T.rises.map((v) => (v < 0 ? F.MINUS + -v : v)).join(', '), 'Biggest: ' + T.ys[T.big + 1] + ' − ' + T.ys[T.big] + ' = ' + T.mx] },
      ] };
    },
  });

  // bus timetable: stops, gaps between stops (min), first departure and gap between buses
  const STOPS = [['School', 'Library', 'Park', 'Station'], ['Market', 'Church', 'Bridge', 'Harbour'], ['Airport', 'Hotel', 'Museum', 'Zoo']];
  function timetable(r) {
    const stops = r.pick(STOPS), gaps = [r.int(2, 5) * 5 - r.pick([0, 3]), r.int(2, 4) * 5 + r.pick([0, 2]), r.int(2, 5) * 5 + r.pick([0, 4])];
    const start = 8 * 60 + r.int(0, 5) * 5, every = r.pick([25, 30, 35, 40]);
    const buses = [0, 1, 2].map((k) => { const t = [start + k * every]; gaps.forEach((g) => t.push(t[t.length - 1] + g)); return t; });
    const rows = [['', 'Bus 1', 'Bus 2', 'Bus 3']].concat(stops.map((s, i) => [s].concat(buses.map((bt) => tm(bt[i])))));
    return { stops, gaps, buses, diagram: table(rows, [16, 13, 13, 13]) };
  }

  topic('6.01.03', {
    title: 'Reading tables',
    notes: [
      'Read the **headings** first: what does each row and each column show?',
      'Find the right row and the right column. The answer is where they **meet**.',
      'Journey time: count on from the start time, **through the hour**, to the end time.',
      'Use totals to find missing values: total − the values you know.',
    ],
    example: {
      q: 'A bus leaves at 14:35 and arrives at 15:12. How long is the journey?',
      steps: ['14:35 to 15:00 is 25 minutes', '15:00 to 15:12 is 12 minutes', '25 + 12 = 37'],
      a: '37 minutes',
    },
    tips: ['Do not subtract times like ordinary numbers: 15:12 − 14:35 is **not** 77 minutes. Count on to the hour.', 'Follow the row and column with a finger, and do not read a heading as a data value.'],
    support: (r) => {
      const names = r.shuffle(['Amara', 'Ben', 'Chloe', 'Dev', 'Ella', 'Finn']).slice(0, 3), months = ['Jan', 'Feb', 'Mar'];
      let v; do { v = names.map(() => months.map(() => r.int(2, 12))); } while (new Set(v.map((row) => row[1])).size < 3);
      const p = r.int(0, 2), mo = r.int(0, 2), q = r.int(0, 2), best = v.map((row) => row[1]).indexOf(Math.max(...v.map((row) => row[1])));
      const rows = [['', ...months]].concat(names.map((nm, i) => [nm, ...v[i]]));
      return { q: 'The table shows how many books three children read.', diagram: table(rows, [14, 11, 11, 11]), calc: false, parts: [
        { q: 'How many books did ' + names[p] + ' read in ' + months[mo] + '?', a: String(v[p][mo]), w: ['Row ' + names[p] + ', column ' + months[mo]] },
        { q: 'How many books did ' + names[q] + ' read altogether?', a: String(v[q][0] + v[q][1] + v[q][2]), w: [v[q].join(' + ') + ' = ' + (v[q][0] + v[q][1] + v[q][2])] },
        { q: 'Who read the most books in Feb?', a: names[best], w: ['Feb column: ' + v.map((row) => row[1]).join(', ')] },
      ] };
    },
    core: (r) => {
      const T = timetable(r), k = r.int(0, 2), s = r.int(1, 3), j = r.int(0, 2), from = r.int(0, 1), to = r.int(from + 2, 3);
      const len = T.buses[j][to] - T.buses[j][from];
      return { q: 'Here is part of a bus timetable.', diagram: T.diagram, calc: false, parts: [
        { q: 'What time does Bus ' + (k + 1) + ' get to the ' + T.stops[s] + '?', a: tm(T.buses[k][s]), w: ['Row ' + T.stops[s] + ', column Bus ' + (k + 1)] },
        { q: 'How long does Bus ' + (j + 1) + ' take to go from the ' + T.stops[from] + ' to the ' + T.stops[to] + '?', a: len + ' minutes', w: ['From ' + tm(T.buses[j][from]) + ' to ' + tm(T.buses[j][to]), 'Count on: ' + len + ' minutes'] },
      ] };
    },
    extend: (r) => {
      if (r.chance(0.4)) {
        const bo = r.int(10, 18), gi = r.int(10, 18), bp = r.int(3, bo - 3), gp = r.int(3, gi - 3), T = bo + gi;
        return { q: 'There are ' + T + ' children in a class and ' + gi + ' of them are girls. ' + gp + ' girls and ' + bp + ' boys have a pet.', calc: false, parts: [
          { q: 'Draw a two-way table with rows Boys, Girls and columns Pet, No pet, Total. Complete it.', a: 'Boys: ' + bp + ', ' + (bo - bp) + ', ' + bo + ';  Girls: ' + gp + ', ' + (gi - gp) + ', ' + gi + ';  Total: ' + (bp + gp) + ', ' + (T - bp - gp) + ', ' + T, w: ['Boys: ' + T + ' − ' + gi + ' = ' + bo, 'Boys, no pet: ' + bo + ' − ' + bp + ' = ' + (bo - bp), 'Girls, no pet: ' + gi + ' − ' + gp + ' = ' + (gi - gp)] },
          { q: 'How many children do not have a pet?', a: String(T - bp - gp), w: [(bo - bp) + ' + ' + (gi - gp) + ' = ' + (T - bp - gp)] },
        ] };
      }
      const T = timetable(r), nm = r.name(), nm2 = r.pick(['Kai', 'Leah', 'Noah', 'Isla'].filter((v) => v !== nm)), j = r.int(0, 1), need = T.buses[j][3] + r.int(1, Math.min(20, T.buses[j + 1][3] - T.buses[j][3] - 1));
      const arrive = T.buses[0][1] + r.int(1, T.buses[1][1] - T.buses[0][1] - 1), wait = T.buses[1][1] - arrive;
      return { q: 'Here is part of a bus timetable.', diagram: T.diagram, calc: false, parts: [
        { q: nm + ' must be at the ' + T.stops[3] + ' by ' + tm(need) + '. Which is the latest bus from the ' + T.stops[0] + ' that ' + nm + ' can catch?', a: 'Bus ' + (j + 1) + ', leaving at ' + tm(T.buses[j][0]), w: ['Bus ' + (j + 1) + ' arrives at ' + tm(T.buses[j][3]) + ' (in time)', 'Bus ' + (j + 2) + ' arrives at ' + tm(T.buses[j + 1][3]) + ' (too late)'] },
        { q: nm2 + ' gets to the ' + T.stops[1] + ' at ' + tm(arrive) + '. How long must ' + nm2 + ' wait for the next bus?', a: wait + ' minutes', w: ['Bus 1 has gone at ' + tm(T.buses[0][1]), 'Bus 2 comes at ' + tm(T.buses[1][1]) + ':  ' + tm(arrive) + ' to ' + tm(T.buses[1][1]) + ' is ' + wait + ' minutes'] },
      ] };
    },
  });

  // a cycle ride: distances (km) at each hour, one flat stop, one clearly fastest hour
  function ride(r) {
    for (;;) {
      const stop = r.int(1, 3), legs = [];
      for (let i = 0; i < 5; i++) legs.push(i === stop ? 0 : r.int(1, 3) * 5);
      const mx = Math.max(...legs);
      if (legs.filter((v) => v === mx).length !== 1) continue;
      const ys = [0]; legs.forEach((v) => ys.push(ys[ys.length - 1] + v));
      if (ys[5] > 45) continue;
      return { legs, ys, stop, fast: legs.indexOf(mx), mx };
    }
  }

  topic('6.01.04', {
    title: 'Interpreting line graphs',
    notes: [
      'To read a value: go **up** from the horizontal axis to the line, then **across** to the vertical axis.',
      'First describe the **trend**: increasing, decreasing or constant. A **steep** line shows a fast change. A **flat** line shows no change.',
      'Reading between points is **interpolation**. Going beyond the data is **extrapolation**: only an estimate.',
      'Rate of change = change ÷ time taken.',
    ],
    example: {
      q: 'Describe this cycle ride.',
      diagram: { h: 30, draw: (d) => chart(d, { xt: ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30'], y1: 30, gy: 5, ly: 10, ys: [0, 7.5, 15, 15, 22.5, 30], xl: 'Time', yl: 'Distance (km)', w: 58, h: 30 }) },
      steps: ['09:00 to 10:00: 15 km in 1 hour, so 15 km per hour', '10:00 to 10:30: flat, so stopped for 30 minutes', '10:30 to 11:30: 15 km more, just as steep'],
      a: '15 km, a 30-minute stop, then 15 km: 30 km in all',
    },
    tips: ['A steep line means a **fast** change, not a large value. A line sloping **down** is decreasing.'],
    support: (r) => {
      const T = temps(r, 6), xt = HOURS(r.int(8, 10), 6), i = r.int(0, 5), mxI = T.ys.indexOf(Math.max(...T.ys));
      return { q: 'The line graph shows the temperature in a garden.', diagram: chartDiagram({ xt, y1: 30, gy: 2, ly: 10, ys: T.ys, xl: 'Time', yl: 'Temperature (°C)' }), calc: false, parts: [
        { q: 'What was the temperature at ' + xt[i] + '?', a: T.ys[i] + ' °C', w: ['Each small square is 2 °C'] },
        { q: 'What was the highest temperature? At what time?', a: Math.max(...T.ys) + ' °C at ' + xt[mxI] },
      ] };
    },
    core: (r) => {
      const T = temps(r, 6), xt = HOURS(r.int(8, 10), 6), lo = Math.min(...T.ys), hi = Math.max(...T.ys);
      return { q: 'The line graph shows the temperature in a garden.', diagram: chartDiagram({ xt, y1: 30, gy: 2, ly: 10, ys: T.ys, xl: 'Time', yl: 'Temperature (°C)' }), calc: false, parts: [
        { q: 'Between which two times did the temperature rise the most?', a: xt[T.big] + ' and ' + xt[T.big + 1], w: ['The steepest part going up: ' + T.ys[T.big] + ' °C to ' + T.ys[T.big + 1] + ' °C'] },
        { q: 'Work out the difference between the highest and lowest temperatures.', a: (hi - lo) + ' °C', w: [hi + ' − ' + lo + ' = ' + (hi - lo)] },
      ] };
    },
    extend: (r) => {
      const R = ride(r), xt = HOURS(r.int(9, 10), 6), nm = r.name(), top = Math.ceil((R.ys[5] + 1) / 10) * 10;
      return { q: 'The graph shows ' + nm + '\'s bike ride.', diagram: chartDiagram({ xt, y1: top, gy: 5, ly: 10, ys: R.ys, xl: 'Time', yl: 'Distance (km)' }), calc: false, parts: [
        { q: 'When did ' + nm + ' stop for a rest? How do you know?', a: xt[R.stop] + ' and ' + xt[R.stop + 1] + ': the line is flat', w: ['Flat line: the distance does not change'] },
        { q: 'In which hour was ' + nm + ' fastest? How far did ' + nm + ' go then?', a: xt[R.fast] + ' to ' + xt[R.fast + 1] + ', ' + R.mx + ' km (' + R.mx + ' km per hour)', w: ['Steepest part of the line', R.ys[R.fast + 1] + ' − ' + R.ys[R.fast] + ' = ' + R.mx + ' km in 1 hour'] },
      ] };
    },
  });

  /* ---------- unlabelled scales: number line with ticks, some labels and arrows ---------- */
  // o: { k intervals, labels: {i: text}, arrows: {i: letter} }
  function scale(d, o, W = 60) {
    const x0 = 4, x1 = W - 4, y = 11, X = (i) => x0 + (i / o.k) * (x1 - x0);
    d.line(x0, y, x1, y, { w: 0.4 });
    for (let i = 0; i <= o.k; i++) d.line(X(i), y - (o.labels[i] != null ? 2.2 : 1.4), X(i), y, { w: 0.3 });
    for (const i in o.labels) d.text(o.labels[i], X(+i), y + 3, { size: 7 });
    for (const i in o.arrows) { const x = X(+i); d.line(x, y - 6, x, y - 2.4, { w: 0.3 }); d.poly([[x - 0.9, y - 3.6], [x + 0.9, y - 3.6], [x, y - 2.3]], { fill: [30, 30, 30] }); d.text(o.arrows[i], x, y - 8, { size: 7.5, bold: true }); }
  }
  const scaleDiagram = (o) => ({ w: 60, h: 16, draw: (d) => scale(d, o) });
  const STEPS = [2, 5, 10, 20, 25, 50, 0.1, 0.2, 0.5];

  topic('6.01.05', {
    title: 'Reading unlabelled scales',
    notes: [
      'Find the **difference** between two labelled numbers.',
      'Count the **intervals** (gaps) between them, not the marks.',
      'Value of one interval = difference ÷ number of intervals.',
      'Count on in steps from a labelled number to the arrow.',
    ],
    example: {
      q: 'A scale goes from 200 to 300 with 4 unlabelled marks between. What is the value at the arrow?',
      diagram: { h: 16, draw: (d) => scale(d, { k: 5, labels: { 0: '200', 5: '300' }, arrows: { 3: '' } }) },
      steps: ['Difference: 300 − 200 = 100', '4 marks make 5 intervals: 100 ÷ 5 = 20', '3rd mark: 200 + 3 × 20 = 260'],
      a: '260',
    },
    tips: ['Do not assume each division is worth 1. Always work it out.', '4 unlabelled marks between two labels make **5** intervals.'],
    support: (r) => {
      const step = r.pick([2, 5, 10, 20]), k = r.pick([4, 5, 10].filter((v) => v * step <= 200)), top = step * k, A = r.int(1, k - 1);
      return { q: 'Look at the scale.', diagram: scaleDiagram({ k, labels: { 0: '0', [k]: String(top) }, arrows: { [A]: 'A' } }), calc: false, parts: [
        { q: 'What is each interval worth?', a: String(step), w: [top + ' ÷ ' + k + ' = ' + step] },
        { q: 'What number is arrow A pointing to?', a: String(step * A), w: [A + ' steps of ' + step + ' = ' + step * A] },
      ] };
    },
    core: (r) => {
      const step = r.pick(STEPS), k = r.pick([4, 5, 10]), s0 = step < 1 ? r.int(1, 5) : r.chance(0.25) ? -r.int(1, k) * step : r.int(1, 6) * step * k, top = s0 + step * k;
      let A = r.int(1, k - 1), B; do { B = r.int(1, k - 1); } while (B === A);
      const va = s0 + A * step, vb = s0 + B * step;
      return { q: 'Look at the scale.', diagram: scaleDiagram({ k, labels: { 0: N(s0), [k]: N(top) }, arrows: { [A]: 'A', [B]: 'B' } }), calc: false, parts: [
        { q: 'What number is arrow A pointing to?', a: N(va), w: [N(top) + ' − ' + (s0 < 0 ? '(' + N(s0) + ')' : N(s0)) + ' = ' + N(top - s0), N(top - s0) + ' ÷ ' + k + ' = ' + N(step) + ' per interval', N(s0) + ' + ' + A + ' × ' + N(step) + ' = ' + N(va)] },
        { q: 'What number is arrow B pointing to?', a: N(vb), w: [N(s0) + ' + ' + B + ' × ' + N(step) + ' = ' + N(vb)] },
      ] };
    },
    extend: (r) => {
      const step = r.pick([2, 5, 10, 25, 0.5, 0.2]), k = 10, s0 = step < 1 ? r.int(1, 4) : r.int(0, 4) * step * 5;
      const i1 = r.int(1, 3), i2 = i1 + r.int(3, 5), A = r.pick([0, 1, 9, 10].filter((v) => v < i1 || v > i2)), v1 = s0 + i1 * step, v2 = s0 + i2 * step, va = s0 + A * step;
      const nm = r.name();
      return { q: 'Only two marks on this scale are labelled.', diagram: scaleDiagram({ k, labels: { [i1]: N(v1), [i2]: N(v2) }, arrows: { [A]: 'A' } }), calc: false, parts: [
        { q: 'What number is arrow A pointing to?', a: N(va), w: [N(v2) + ' − ' + N(v1) + ' = ' + N(v2 - v1) + ' over ' + (i2 - i1) + ' intervals', N(v2 - v1) + ' ÷ ' + (i2 - i1) + ' = ' + N(step) + ' per interval', A < i1 ? N(v1) + ' − ' + (i1 - A) + ' × ' + N(step) + ' = ' + N(va) : N(v2) + ' + ' + (A - i2) + ' × ' + N(step) + ' = ' + N(va)] },
        { q: nm + ' says each interval is worth 1. Explain why ' + nm + ' is wrong.', a: 'There are ' + (i2 - i1) + ' intervals between ' + N(v1) + ' and ' + N(v2) + ', so each one is ' + N(step) + ', not 1', w: [N(v2 - v1) + ' ÷ ' + (i2 - i1) + ' = ' + N(step)] },
      ] };
    },
  });
})();
