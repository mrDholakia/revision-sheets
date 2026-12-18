/* Year 5 · Unit 5.12 Line Graphs */
(function () {
  const { topic, fmt: F } = RS;
  const n = F.n;
  const FAINT = [205, 210, 218];
  const pad = (v) => String(v).padStart(2, '0');

  /* ---------- graph helpers ---------- */
  // o: { x, y, w, h (mm box), x0, x1, y0, y1, gx, gy (grid steps), lx, ly (label steps), xf (x label text), xl, yl }
  function axes(d, o) {
    const X = (v) => o.x + ((v - o.x0) / (o.x1 - o.x0)) * o.w;
    const Y = (v) => o.y + o.h - ((v - o.y0) / (o.y1 - o.y0)) * o.h;
    const e = 1e-6, fs = o.fs || 6.3, xf = o.xf || n; // 6.3 pt: big enough for Year 5 to read off the scales
    for (let i = 0; o.x0 + i * o.gx <= o.x1 + e; i++) { const v = o.x0 + i * o.gx; d.line(X(v), o.y, X(v), o.y + o.h, { color: FAINT, w: 0.15 }); }
    for (let i = 0; o.y0 + i * o.gy <= o.y1 + e; i++) { const v = o.y0 + i * o.gy; d.line(o.x, Y(v), o.x + o.w, Y(v), { color: FAINT, w: 0.15 }); }
    const ax = Y(o.y0), ay = X(o.x0);
    d.line(o.x, ax, o.x + o.w, ax, { w: 0.4 }); d.line(ay, o.y, ay, o.y + o.h, { w: 0.4 });
    for (let i = 0; o.x0 + i * o.lx <= o.x1 + e; i++) { const v = F.round(o.x0 + i * o.lx, 6); d.line(X(v), ax, X(v), ax + 0.8, { w: 0.3 }); d.text(xf(v), X(v), ax + 2.4, { size: fs }); }
    for (let i = 0; o.y0 + i * o.ly <= o.y1 + e; i++) { const v = F.round(o.y0 + i * o.ly, 6); d.line(ay - 0.8, Y(v), ay, Y(v), { w: 0.3 }); if (!o.noY) d.text(n(v), ay - 1.3, Y(v), { size: fs, align: 'right' }); } // noY: tick marks only, the pupil numbers the axis
    if (o.xl) d.text(o.xl, o.x + o.w / 2, ax + 5.6, { size: fs });
    if (o.yl) d.text(o.yl, 0.5, o.y - 2.6, { size: fs, align: 'left' });
    return { X, Y };
  }
  const dot = (d, x, y) => d.circle(x, y, 0.55, { fill: [20, 24, 33] });
  // join points [[x, y], ...] with straight lines; dots at the readings if dots
  function path(d, g, pts, dots) {
    for (let i = 1; i < pts.length; i++) d.line(g.X(pts[i - 1][0]), g.Y(pts[i - 1][1]), g.X(pts[i][0]), g.Y(pts[i][1]), { w: 0.5 });
    if (dots) for (const p of pts) dot(d, g.X(p[0]), g.Y(p[1]));
  }
  const QB = { x: 9, y: 4.5, w: 48, h: 27 };          // question box: diagram 60 × 39
  const graph = (o, pts, dots, extra) => ({ w: 60, h: 39, draw: (d) => { const g = axes(d, Object.assign({}, QB, o)); if (pts) path(d, g, pts, dots); if (extra) extra(d, g); } });

  /* temperature through a day: readings every 2 hours from 8 am to 4 pm (even °C), rising then falling */
  /* 12-hour times, as in the school's lesson: 8 am, noon, 2 pm */
  const hr = (h) => (h === 12 ? 'noon' : (h > 12 ? h - 12 : h) + (h < 12 ? ' am' : ' pm'));
  function temps(r) {
    for (;;) {
      const peak = r.int(2, 3), v = [r.int(2, 5) * 2];
      for (let i = 1; i < 5; i++) v.push(i <= peak ? v[i - 1] + r.int(1, 4) * 2 : v[i - 1] - r.int(1, 4) * 2);
      const rises = v.slice(1, peak + 1).map((x, i) => x - v[i]);
      if (Math.max(...v) <= 30 && Math.min(...v) >= 2 && new Set(rises).size === rises.length) return { hours: [8, 10, 12, 14, 16], v, peak };
    }
  }
  const TG = { x0: 8, x1: 16, y0: 0, y1: 30, gx: 1, gy: 2, lx: 2, ly: 10, xf: hr, xl: 'Time', yl: 'Temperature (°C)' };
  const tempGraph = (T) => graph(TG, T.hours.map((h, i) => [h, T.v[i]]), true);
  /* plant height each week (even cm), always rising */
  function plant(r) { let v; do { v = [r.int(1, 3) * 2]; for (let i = 1; i < 6; i++) v.push(v[i - 1] + r.int(1, 3) * 2); } while (v[5] > 30); return v; } // the axis stops at 30 cm
  const PG = { x0: 0, x1: 5, y0: 0, y1: 30, gx: 1, gy: 2, lx: 1, ly: 10, xl: 'Week', yl: 'Height (cm)' };

  topic('5.12.01', {
    title: 'Reading line graphs',
    notes: [
      'A line graph shows how something **changes over time**. The points are joined with straight lines.',
      'Check the **scale** first. One square = gap between two labels ÷ number of squares.',
      'To read a value, go from one axis **to the line**, then across to the other axis.',
      'Change = later value − earlier value. Values between points are only **estimates**.',
    ],
    example: { q: 'A garden is 6 °C at 8 am, 10 °C at 10 am, 15 °C at noon, 17 °C at 2 pm and 12 °C at 4 pm. When was the biggest rise? Estimate the temperature at 11 am.', steps: ['Rises: 10 − 6 = 4,  15 − 10 = 5,  17 − 15 = 2', 'The biggest rise is 10 am to noon', '11 am is halfway, so halfway between 10 °C and 15 °C'], a: '10 am to noon;  about 12.5 °C' },
    tips: ['Check which axis you are reading from and what each square is worth.', 'Use a ruler to go up to the line and across, so you read the right value.'],
    support: (r) => {
      if (r.chance(0.5)) {
        const T = temps(r), i = r.int(0, 4);
        return { q: 'The graph shows the temperature in a garden.', diagram: tempGraph(T), calc: false, parts: [
          { q: 'What was the temperature at ' + hr(T.hours[i]) + '?', a: T.v[i] + ' °C', w: ['Up from ' + hr(T.hours[i]) + ' to the line, then across. One square is 2 °C'] },
          { q: 'At what time was it warmest?', a: hr(T.hours[T.peak]), w: ['The highest point is ' + T.v[T.peak] + ' °C'] },
        ] };
      }
      const v = plant(r), i = r.int(1, 5);
      return { q: 'The graph shows the height of a plant.', diagram: graph(PG, v.map((h, k) => [k, h]), true), calc: false, parts: [
        { q: 'How tall was the plant in week ' + i + '?', a: v[i] + ' cm', w: ['Up from week ' + i + ' to the line, then across. One square is 2 cm'] },
        { q: 'How much did it grow from week 0 to week 5?', a: v[5] - v[0] + ' cm', w: [v[5] + ' − ' + v[0] + ' = ' + (v[5] - v[0])] },
      ] };
    },
    core: (r) => {
      const T = temps(r), k = r.int(0, 3);
      // the two readings must differ, so that there is a rise or a fall to find
      let i, j, tries = 0; do { i = r.int(0, 2); j = r.int(i + 1, 4); } while (T.v[i] === T.v[j] && ++tries < 50);
      if (T.v[i] === T.v[j]) { i = 0; j = 1; }
      const mid = (T.v[k] + T.v[k + 1]) / 2, ch = T.v[j] - T.v[i];
      return { q: 'The graph shows the temperature in a garden.', diagram: tempGraph(T), calc: false, parts: [
        { q: 'What is one small square worth on the temperature axis?', a: '2 °C', w: ['10 ÷ 5 squares = 2'] },
        { q: 'How much did the temperature ' + (ch >= 0 ? 'rise' : 'fall') + ' from ' + hr(T.hours[i]) + ' to ' + hr(T.hours[j]) + '?', a: Math.abs(ch) + ' °C', w: [T.v[i] + ' °C and ' + T.v[j] + ' °C', Math.max(T.v[i], T.v[j]) + ' − ' + Math.min(T.v[i], T.v[j]) + ' = ' + Math.abs(ch)] },
        { q: 'Estimate the temperature at ' + hr(T.hours[k] + 1) + '.', a: 'About ' + n(mid) + ' °C', w: [hr(T.hours[k] + 1) + ' is halfway between ' + hr(T.hours[k]) + ' and ' + hr(T.hours[k + 1]), 'Halfway between ' + T.v[k] + ' and ' + T.v[k + 1] + ' is ' + n(mid)] },
      ] };
    },
    extend: (r) => {
      const T = temps(r), rises = T.v.slice(1, T.peak + 1).map((x, i) => x - T.v[i]), b = rises.indexOf(Math.max(...rises)), nm = r.name();
      return { q: 'The graph shows the temperature in a garden.', diagram: tempGraph(T), calc: false, parts: [
        { q: 'Between which two readings did the temperature rise the most?', a: hr(T.hours[b]) + ' and ' + hr(T.hours[b + 1]) + ' (' + rises[b] + ' °C)', w: ['Rises: ' + rises.map((x, i) => hr(T.hours[i]) + '–' + hr(T.hours[i + 1]) + ': ' + x).join(',  ')] },
        { q: nm + ' says the graph shows it was ' + T.v[4] + ' °C at 6 pm. Is ' + nm + ' right? Explain.', a: 'No: the graph stops at 4 pm, so we cannot tell what happened after that' },
      ] };
    },
  });

  /* journey: out d km in t1 min, stop s min, back home in t3 min (x 0–60 min, y 0–10 km) */
  function journey(r) {
    for (;;) {
      const d = r.int(3, 9), t1 = r.pick([10, 15, 20, 25]), s = r.pick([5, 10, 15]), t3 = r.pick([10, 15, 20, 25]);
      if (t1 !== t3 && t1 + s + t3 <= 60) return { d, t1, s, t3, pts: [[0, 0], [t1, d], [t1 + s, d], [t1 + s + t3, 0]] };
    }
  }
  const JG = { x0: 0, x1: 60, y0: 0, y1: 10, gx: 5, gy: 1, lx: 10, ly: 2, xl: 'Time (minutes)', yl: 'Distance from home (km)' };

  topic('5.12.02', {
    title: 'Real-life graphs',
    notes: [
      'Real-life graphs show things like a journey or a bath filling.',
      'Going up means increasing, **flat** means no change, going down means decreasing.',
      'The **steeper** the line, the **faster** the change.',
      'Check where the line starts. Not every graph starts at (0, 0).',
    ],
    example: { q: 'Sam rides 6 km from home in 20 min, stays there until 30 min and is home at 45 min. How long did he stop? Was he faster going or coming back?', steps: ['The flat part is 20 to 30 min: 30 − 20 = 10 min', 'Going: 6 km in 20 min. Back: 6 km in 45 − 30 = 15 min', 'Less time for the same distance is faster (steeper line)'], a: 'He stopped for 10 minutes; faster coming back' },
    tips: ['A flat line on a distance–time graph means **stopped**, not "going slowly".', 'Read the scale on both axes. Each square may be worth 5 minutes or 2 km.'],
    support: (r) => {
      const J = journey(r), nm = r.name();
      return { q: 'The graph shows ' + nm + '’s bike ride.', diagram: graph(JG, J.pts), calc: false, parts: [
        { q: 'How far from home did ' + nm + ' go?', a: J.d + ' km', w: ['The highest point is at ' + J.d + ' km'] },
        { q: 'For how long did ' + nm + ' stop?', a: J.s + ' minutes', w: ['Flat from ' + J.t1 + ' to ' + (J.t1 + J.s) + ' min: ' + (J.t1 + J.s) + ' − ' + J.t1 + ' = ' + J.s] },
        { q: 'At what time did ' + nm + ' get home?', a: 'After ' + (J.t1 + J.s + J.t3) + ' minutes', w: ['The line is back at 0 km'] },
      ] };
    },
    core: (r) => {
      const J = journey(r), nm = r.name(), back = J.t3 < J.t1;
      return { q: 'The graph shows ' + nm + '’s bike ride.', diagram: graph(JG, J.pts), calc: false, parts: [
        { q: 'For how long did ' + nm + ' stop?', a: J.s + ' minutes', w: ['Flat from ' + J.t1 + ' to ' + (J.t1 + J.s) + ' min'] },
        { q: 'How long did the ride home take?', a: J.t3 + ' minutes', w: [(J.t1 + J.s + J.t3) + ' − ' + (J.t1 + J.s) + ' = ' + J.t3] },
        { q: 'Was ' + nm + ' faster going or coming back? Explain.', a: (back ? 'Coming back' : 'Going') + ': same ' + J.d + ' km in less time, so the line is steeper', w: ['Going: ' + J.d + ' km in ' + J.t1 + ' min.  Back: ' + J.d + ' km in ' + J.t3 + ' min'] },
      ] };
    },
    extend: (r) => {
      // bath: fills to D1 by t1, tap off, someone gets in at t2 (jump to D2), gets out at t3, drains to 0 by t4
      let D1, D2, t1, t2, t3, t4;
      do { D1 = r.int(10, 14) * 2; D2 = D1 + r.int(3, 5) * 2; t1 = r.int(2, 6) * 2; t2 = t1 + r.int(1, 3) * 2; t3 = t2 + r.int(5, 8) * 2; t4 = t3 + r.int(2, 6) * 2; } while (t4 > 40 || t4 - t3 === t1);
      const pts = [[0, 0], [t1, D1], [t2, D1], [t2, D2], [t3, D2], [t3, D1], [t4, 0]], fastEmpty = t4 - t3 < t1;
      return { q: 'The graph shows the depth of water in a bath.', diagram: graph({ x0: 0, x1: 40, y0: 0, y1: 40, gx: 2, gy: 2, lx: 10, ly: 10, xl: 'Time (minutes)', yl: 'Depth (cm)' }, pts), calc: false, parts: [
        { q: 'What happened at ' + t2 + ' minutes? How do you know?', a: 'Someone got into the bath: the depth jumped up from ' + D1 + ' cm to ' + D2 + ' cm' },
        { q: 'For how long was the person in the bath?', a: t3 - t2 + ' minutes', w: ['In at ' + t2 + ' min, out at ' + t3 + ' min (the depth drops)', t3 + ' − ' + t2 + ' = ' + (t3 - t2)] },
        { q: 'Did the bath fill or empty faster? Explain.', a: (fastEmpty ? 'Empty' : 'Fill') + ': ' + D1 + ' cm in ' + (fastEmpty ? t4 - t3 : t1) + ' min, so that line is steeper', w: ['Filling: ' + D1 + ' cm in ' + t1 + ' min', 'Emptying: ' + D1 + ' cm in ' + (t4 - t3) + ' min'] },
      ] };
    },
  });

  /* ---------- conversion graphs: pa units of A = pb units of B; graph runs to s·pa by s·pb ---------- */
  // eq: '≈' where the conversion is only approximate (miles and km, inches and cm)
  const CONV = [
    { A: (v) => v + ' miles', B: (v) => v + ' km', eq: '≈', xl: 'Miles', yl: 'Kilometres', pa: 5, pb: 8, s: 10, lx: 10, ly: 16, a: 'miles', b: 'kilometres' },
    { A: (v) => '£' + v, B: (v) => '€' + v, xl: 'Pounds (£)', yl: 'Euros (€)', pa: 5, pb: 6, s: 10, lx: 10, ly: 12, a: 'pounds', b: 'euros', money: true },
    { A: (v) => '£' + v, B: (v) => '$' + v, xl: 'Pounds (£)', yl: 'Dollars ($)', pa: 4, pb: 5, s: 10, lx: 8, ly: 10, a: 'pounds', b: 'dollars', money: true },
    { A: (v) => v + ' inches', B: (v) => v + ' cm', eq: '≈', xl: 'Inches', yl: 'Centimetres', pa: 2, pb: 5, s: 10, lx: 4, ly: 10, a: 'inches', b: 'centimetres' },
  ];
  const eq = (c) => ' ' + (c.eq || '=') + ' ';
  /** a table of values written as pairs (5 miles ≈ 8 km), each pair kept on one line: text columns cannot line up */
  const tab = (c, prs) => prs.map(([x, y]) => (c.A(x) + eq(c) + c.B(y)).replace(/ /g, '\u00a0')).join(',   ');
  const convAxes = (c) => ({ x0: 0, x1: c.s * c.pa, y0: 0, y1: c.s * c.pb, gx: c.pa, gy: c.pb, lx: c.lx, ly: c.ly, xl: c.xl, yl: c.yl });
  const convGraph = (c, withLine) => graph(convAxes(c), withLine ? [[0, 0], [c.s * c.pa, c.s * c.pb]] : null);

  // worked example: the £ and € graph with the two readings shown as dashed lines
  const EX_CONV = { h: 33, draw: (d) => {
    const g = axes(d, Object.assign({ x: 9, y: 4.5, w: 42, h: 21 }, convAxes(CONV[1])));
    path(d, g, [[0, 0], [50, 60]]);
    const dash = { dash: true, w: 0.3 };
    d.line(g.X(40), g.Y(0), g.X(40), g.Y(48), dash); d.line(g.X(40), g.Y(48), g.X(0), g.Y(48), dash);
    d.line(g.X(0), g.Y(30), g.X(25), g.Y(30), dash); d.line(g.X(25), g.Y(30), g.X(25), g.Y(0), dash);
  } };

  topic('5.12.03', {
    title: 'Reading conversion graphs',
    notes: [
      'A conversion graph is a **straight line** that changes one unit into another.',
      'Go from your value on one axis **to the line**, then across (or down) to the other axis.',
      'Draw dashed lines with a ruler to show your reading.',
      'If a value is off the graph and the line starts at (0, 0), convert a smaller amount and multiply: 200 miles = 4 × 50 miles.',
    ],
    example: { q: 'The graph shows £50 = €60. Convert £40 into euros and €30 into pounds.', steps: ['Up from £40 to the line, then across: €48', 'Across from €30 to the line, then down: £25'], a: '£40 = €48,  €30 = £25', diagram: EX_CONV },
    tips: ['Check the scale on **both** axes. They are often different.', 'Check your answer makes sense: 1 mile is longer than 1 km, so there are more km than miles.'],
    support: (r) => {
      const c = r.pick(CONV), [k1, k2] = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 2);
      return { q: 'The graph converts between ' + c.a + ' and ' + c.b + '.', diagram: convGraph(c, true), calc: false, parts: [
        { q: 'Change ' + c.A(k1 * c.pa) + ' into ' + c.b + '.', a: c.B(k1 * c.pb), w: ['Up from ' + k1 * c.pa + ' to the line, then across'] },
        { q: 'Change ' + c.B(k2 * c.pb) + ' into ' + c.a + '.', a: c.A(k2 * c.pa), w: ['Across from ' + k2 * c.pb + ' to the line, then down'] },
      ] };
    },
    core: (r) => {
      const c = r.pick(CONV), [k1, k2] = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 2), m = r.pick([2, 3, 4]), k3 = c.s;
      return { q: 'The graph converts between ' + c.a + ' and ' + c.b + '.', diagram: convGraph(c, true), calc: false, parts: [
        { q: 'Change ' + c.A(k1 * c.pa) + ' into ' + c.b + '.', a: c.B(k1 * c.pb), w: ['Up from ' + k1 * c.pa + ' to the line, then across'] },
        { q: 'Change ' + c.B(k2 * c.pb) + ' into ' + c.a + '.', a: c.A(k2 * c.pa), w: ['Across from ' + k2 * c.pb + ' to the line, then down'] },
        { q: 'Use the graph to change ' + c.A(m * k3 * c.pa) + ' into ' + c.b + '.', a: c.B(m * k3 * c.pb), w: [c.A(m * k3 * c.pa) + ' = ' + m + ' × ' + c.A(k3 * c.pa), c.A(k3 * c.pa) + eq(c) + c.B(k3 * c.pb) + ', so ' + m + ' × ' + k3 * c.pb + ' = ' + m * k3 * c.pb] },
      ] };
    },
    extend: (r) => {
      if (r.chance(0.5)) {
        const c = CONV[0], k = r.int(2, 8), miles = k * 5, km = k * 8 + r.pick([-4, 4, -8, 8]), nm = r.name(), nm2 = r.name(), big = r.pick([2, 3, 5, 6]);
        const longer = km > k * 8;
        return { q: 'The graph converts between miles and kilometres.', diagram: convGraph(c, true), calc: false, parts: [
          { q: nm + ' cycles ' + miles + ' miles. ' + (nm2 === nm ? 'A friend' : nm2) + ' cycles ' + km + ' km. Who cycles further? Show how you know.', a: (longer ? (nm2 === nm ? 'The friend' : nm2) : nm) + ': ' + miles + ' miles ≈ ' + k * 8 + ' km', w: ['Up from ' + miles + ' miles to the line, then across: ' + k * 8 + ' km', k * 8 + ' km ' + (longer ? '<' : '>') + ' ' + km + ' km'] },
          { q: 'Change ' + big * 50 + ' miles into kilometres.', a: 'About ' + big * 80 + ' km', w: [big * 50 + ' miles = ' + big + ' × 50 miles', '50 miles ≈ 80 km, so ' + big + ' × 80 = ' + big * 80 + ' km'] },
        ] };
      }
      const c = r.pick(CONV.filter((x) => x.money)), kP = r.int(3, 9); let kQ; do { kQ = r.int(3, 9); } while (kQ === kP);
      const P = kP * c.pa, Q = kQ * c.pb, Qp = kQ * c.pa, city = c.B(1)[0] === '€' ? 'Paris' : 'New York';
      return { q: 'The graph converts between ' + c.a + ' and ' + c.b + '.', diagram: convGraph(c, true), calc: false, parts: [
        { q: 'A toy costs £' + P + ' in London and ' + c.B(Q) + ' in ' + city + '. Where is it cheaper? By how much, in pounds?', a: (Qp < P ? city : 'London') + ', by £' + Math.abs(P - Qp), w: ['Across from ' + c.B(Q) + ' to the line, then down: £' + Qp, '£' + Math.max(P, Qp) + ' − £' + Math.min(P, Qp) + ' = £' + Math.abs(P - Qp)] },
        { q: 'Change £' + 10 * c.pa * 10 + ' into ' + c.b + '.', a: c.B(10 * c.pb * 10), w: ['£' + 100 * c.pa + ' = 10 × £' + 10 * c.pa, '£' + 10 * c.pa + ' = ' + c.B(10 * c.pb) + ', so 10 × ' + 10 * c.pb + ' = ' + 100 * c.pb] },
      ] };
    },
  });

  topic('5.12.04', {
    title: 'Drawing conversion graphs',
    notes: [
      'Make a **table** of at least three pairs of values. 0 matches 0 unless there is a fixed charge.',
      'Check the **scale** on each axis before you plot: work out what one square is worth. It is not always 1, 2, 5 or 10.',
      'To **choose** a scale: biggest value ÷ number of squares, then round **up** to a friendly step such as 5, 10, 20 or 50.',
      'Plot the points and join them with **one ruled straight line**.',
      'A **fixed charge** means the line starts above (0, 0): cost = fixed charge + cost per unit × units.',
    ],
    example: { q: 'A plumber charges £30 call-out plus £20 per hour. Draw a graph for 0 to 6 hours. Find the cost of 3 hours.', steps: ['Table: hours 0, 2, 4, 6  →  cost £30, £70, £110, £150', 'Plot (0, 30), (2, 70), (4, 110), (6, 150) and join with a ruler', 'Up from 3 hours to the line, then across'], a: '3 hours cost £90' },
    tips: ['If a point is not on the line, check your table. Do not bend the line.', 'Label each axis and give the graph a title.'],
    support: (r) => {
      const c = r.pick(CONV), ks = [2, 4, 6, 10];
      return { q: c.A(c.pa) + eq(c) + c.B(c.pb) + '.', diagram: convGraph(c, false), calc: false, parts: [
        { q: 'Complete the table of values.\n' + tab(c, [[0, 0]].concat(ks.map((k) => [k * c.pa, '☐']))), a: ks.map((k) => k * c.pb).join(', '), w: ks.map((k) => k + ' × ' + c.pb + ' = ' + k * c.pb) },
        { q: 'Draw the conversion graph on the grid.', a: 'A straight line from (0, 0) to (' + c.s * c.pa + ', ' + c.s * c.pb + ')', w: ['Plot the points from the table and join them with a ruler'] },
      ] };
    },
    core: (r) => {
      const c = r.pick(CONV), k0 = r.pick([2, 5]), ks = [k0, 2 * k0, 10].filter((v, i, a) => a.indexOf(v) === i), kr = r.pick([3, 7, 9]);
      return { q: c.A(k0 * c.pa) + eq(c) + c.B(k0 * c.pb) + '.', diagram: convGraph(c, false), calc: false, parts: [
        { q: 'Complete the table of values, then draw the graph.\n' + tab(c, [[0, 0]].concat(ks.filter((k) => k !== k0).map((k) => [k * c.pa, '☐']))), a: ks.filter((k) => k !== k0).map((k) => k * c.pb).join(', ') + '. A straight line through (0, 0) and (' + 10 * c.pa + ', ' + 10 * c.pb + ')', w: ks.filter((k) => k !== k0).map((k) => c.A(k * c.pa) + ': ' + k / k0 + ' × ' + k0 * c.pb + ' = ' + k * c.pb) },
        { q: 'Use your graph to change ' + c.B(kr * c.pb) + ' into ' + c.a + '.', a: c.A(kr * c.pa), w: ['Across from ' + kr * c.pb + ' to the line, then down'] },
      ] };
    },
    extend: (r) => {
      const ctx = r.pick([{ who: 'A plumber', fee: 'call-out', per: 'hour', u: 'Hours' }, { who: 'An electrician', fee: 'call-out', per: 'hour', u: 'Hours' }, { who: 'A bike shop', fee: 'booking', per: 'hour of hire', u: 'Hours' }]);
      // the cost axis is 8 squares tall with no numbers: the pupil chooses the scale (£10 a square if every cost fits, otherwise £20)
      const fee = r.pick([10, 20, 30, 40]), rate = r.pick([10, 20]), top = fee + 6 * rate, step = top <= 80 ? 10 : 20, Y = 8 * step, h = r.pick([3, 5]), T = fee + rate * h;
      return { q: ctx.who + ' charges £' + fee + ' ' + ctx.fee + ' plus £' + rate + ' per ' + ctx.per + '.', diagram: graph({ x0: 0, x1: 6, y0: 0, y1: Y, gx: 0.5, gy: step, lx: 1, ly: step, noY: true, xl: ctx.u, yl: 'Cost (£)' }), calc: false, parts: [
        { q: 'Make a table of the cost of 0, 2, 4 and 6 hours. Choose a scale for the cost axis, number it and draw the graph.',
          a: 'Costs (£): ' + [0, 2, 4, 6].map((x) => fee + rate * x).join(', ') + '. Scale: one square = £' + step + ', numbered 0, ' + step + ', ' + 2 * step + ' … ' + Y + '. A straight line from (0, ' + fee + ') to (6, ' + top + ')',
          w: ['0 hours: just the £' + fee + ' fee', '2 hours: ' + fee + ' + 2 × ' + rate + ' = ' + (fee + 2 * rate),
            'Scale: the biggest cost is £' + top + ' and the axis is 8 squares tall. ' + (step === 10 ? '8 × £10 = £80, so £10 a square fits.' : '8 × £10 = £80 is too small, so use £20 a square (up to £160).'),
            'Any scale with equal steps that fits £' + top + ' is right, but a bigger step makes a smaller graph.'] },
        { q: 'How many hours cost £' + T + '? Why is (0, 0) not on the line?', a: h + ' hours. The £' + fee + ' fee is paid even for 0 hours', w: ['Across from £' + T + ' to the line, then down: ' + h + ' hours', 'Check: ' + fee + ' + ' + h + ' × ' + rate + ' = ' + T] },
      ] };
    },
  });
})();
