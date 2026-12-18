/* Year 7 · Unit 7.10 Pie Charts and Straight Line Graphs */
(function () {
  const { topic, fmt: F } = RS;
  const n = F.n, b = F.b, M = F.MINUS, ex = F.expr;
  const FAINT = [205, 210, 218];
  const pt = (x, y) => '(' + n(x) + ', ' + n(y) + ')';
  // y = mx + c as text
  const eqn = (m, c) => 'y = ' + ex([[m, 'x'], [c, '']]);

  /* ---------- graph helpers ---------- */
  // o: { x, y, w, h (mm), x0, x1, y0, y1 (data), lx, ly (label steps), grid step 1 unless gx/gy, signed: x/y axis names }
  function axes(d, o) {
    const X = (v) => o.x + ((v - o.x0) / (o.x1 - o.x0)) * o.w;
    const Y = (v) => o.y + o.h - ((v - o.y0) / (o.y1 - o.y0)) * o.h;
    const e = 1e-6, fs = o.fs || 6, gx = o.gx || 1, gy = o.gy || 1, lx = o.lx || 1, ly = o.ly || 1;
    for (let v = o.x0; v <= o.x1 + e; v += gx) d.line(X(v), o.y, X(v), o.y + o.h, { color: FAINT, w: 0.15 });
    for (let v = o.y0; v <= o.y1 + e; v += gy) d.line(o.x, Y(v), o.x + o.w, Y(v), { color: FAINT, w: 0.15 });
    const ax = Y(Math.max(o.y0, Math.min(o.y1, 0))), ay = X(Math.max(o.x0, Math.min(o.x1, 0)));
    d.line(o.x, ax, o.x + o.w, ax, { w: 0.4 }); d.line(ay, o.y, ay, o.y + o.h, { w: 0.4 });
    const first = (v0, step) => Math.ceil(v0 / step - e) * step;
    // axis numbers; with back = true each number gets a white backing so a line drawn earlier cannot strike through it
    const labels = (back) => {
      const wid = (s) => ([...s].reduce((t, ch) => t + (ch === M ? 1.8 : 1.35), 0) * fs) / 6 + 0.4;
      const bg = (xl, yc, wd) => { if (back) d.poly([[xl, yc - 1.15], [xl + wd, yc - 1.15], [xl + wd, yc + 1.15], [xl, yc + 1.15]], { fill: [255, 255, 255], color: [255, 255, 255], w: 0.1 }); };
      for (let v = first(o.x0, lx); v <= o.x1 + e; v += lx) { if (Math.abs(v) < e) continue; const s = n(F.round(v, 6)); d.line(X(v), ax, X(v), ax + 0.8, { w: 0.3 }); bg(X(v) - wid(s) / 2, ax + 2.4, wid(s)); d.text(s, X(v), ax + 2.4, { size: fs }); }
      for (let v = first(o.y0, ly); v <= o.y1 + e; v += ly) { if (Math.abs(v) < e) continue; const s = n(F.round(v, 6)); d.line(ay - 0.8, Y(v), ay, Y(v), { w: 0.3 }); bg(ay - 1.1 - wid(s), Y(v), wid(s)); d.text(s, ay - 1.3, Y(v), { size: fs, align: 'right' }); }
      if (o.x0 >= 0 && o.y0 >= 0) d.text('0', ay - 1.3, ax + 2.4, { size: fs, align: 'right' });
    };
    if (!o.labelsLast) labels(false);
    d.text(o.xl || 'x', o.x + o.w + 1.2, ax, { size: 7, align: 'left' });
    d.text(o.yl || 'y', ay, o.y - 2, { size: 7 });
    return { X, Y, o, labels };
  }
  const cross = (d, x, y, s = 0.8) => { d.line(x - s, y - s, x + s, y + s, { w: 0.3 }); d.line(x - s, y + s, x + s, y - s, { w: 0.3 }); };
  // line y = mx + c clipped to the grid
  function drawLine(d, g, m, c, o = {}) {
    const { x0, x1, y0, y1 } = g.o;
    let lo = x0, hi = x1;
    if (m !== 0) { const xa = (y0 - c) / m, xb = (y1 - c) / m; lo = Math.max(x0, Math.min(xa, xb)); hi = Math.min(x1, Math.max(xa, xb)); }
    d.line(g.X(lo), g.Y(m * lo + c), g.X(hi), g.Y(m * hi + c), { w: o.w || 0.5 });
  }
  // square grid that fits the data ranges into about 36 × 32 mm
  function fitGrid(xs, ys, o = {}) {
    const x0 = Math.min(0, ...xs) - 1, x1 = Math.max(0, ...xs) + 1, y0 = Math.min(0, ...ys) - 1, y1 = Math.max(0, ...ys) + 1;
    const ux = Math.min(36 / (x1 - x0), 4.5), uy = Math.min(32 / (y1 - y0), 4.5);
    return Object.assign({ x: 5, y: 4, w: ux * (x1 - x0), h: uy * (y1 - y0), x0, x1, y0, y1, lx: ux < 2.8 ? 2 : 1, ly: uy < 2.8 ? 2 : 1 }, o);
  }
  const gridDiagram = (G, extra) => ({ w: G.x + G.w + 4, h: G.y + G.h + 1, draw: (d) => { const g = axes(d, G); if (extra) extra(d, g); } });

  /* ---------- pie chart helpers ---------- */
  function pie(d, cx, cy, R, items) {
    const P = (deg, rr) => [cx + rr * Math.sin((deg * Math.PI) / 180), cy - rr * Math.cos((deg * Math.PI) / 180)];
    d.circle(cx, cy, R, { w: 0.4 });
    let a = 0;
    for (const it of items) {
      const [px, py] = P(a, R); d.line(cx, cy, px, py, { w: 0.35 });
      const mid = a + it.angle / 2, s = Math.sin((mid * Math.PI) / 180), c = Math.cos((mid * Math.PI) / 180);
      const [lx, ly] = P(mid, R * 0.6); if (it.label) d.text(it.label, lx, ly, { size: 6.5 });
      const [nx, ny] = P(mid, R + 1.4);
      d.text(it.name, nx, ny + (Math.abs(s) < 0.35 ? (c > 0 ? -1.6 : 1.6) : 0), { size: 6.5, align: s > 0.35 ? 'left' : s < -0.35 ? 'right' : 'center' });
      a += it.angle;
    }
  }
  const pieDiagram = (items) => ({ w: 64, h: 40, draw: (d) => pie(d, 32, 20, 15, items) });
  const TOTALS = [24, 30, 36, 40, 45, 60, 72, 90, 120, 180];
  const CTX = [
    { what: 'how {T} pupils travel to school', cats: ['Walk', 'Car', 'Bus', 'Bike', 'Train'], verb: (c) => ({ Walk: 'walk', Car: 'come by car', Bus: 'come by bus', Bike: 'cycle', Train: 'come by train' })[c] },
    { what: 'the favourite sports of {T} pupils', cats: ['Football', 'Netball', 'Hockey', 'Tennis', 'Rugby'], verb: (c) => 'chose ' + c.toLowerCase() },
    { what: 'the favourite fruit of {T} pupils', cats: ['Apple', 'Banana', 'Orange', 'Grape', 'Mango'], verb: (c) => 'chose ' + c.toLowerCase() },
    { what: 'the pets owned by {T} pupils', cats: ['Dog', 'Cat', 'Fish', 'Rabbit', 'Hamster'], verb: (c) => 'have a ' + c.toLowerCase() },
  ];
  // k categories with whole-number angles of at least 45°
  function pieData(r, k) {
    for (let tries = 0; tries < 500; tries++) {
      const T = r.pick(TOTALS), per = 360 / T, minF = Math.ceil(45 / per), f = [];
      let left = T;
      for (let i = 0; i < k - 1; i++) { const hi = Math.min(left - minF * (k - 1 - i), Math.floor(T * 0.45)); if (hi < minF) break; const v = r.int(minF, hi); f.push(v); left -= v; }
      if (f.length !== k - 1 || left < minF || left > T * 0.5) continue;
      f.push(left);
      if (new Set(f).size < k) continue;
      const ctx = r.pick(CTX), names = r.shuffle(ctx.cats).slice(0, k);
      return { T, per, ctx, what: ctx.what.replace('{T}', T), items: f.map((v, i) => ({ name: names[i], f: v, angle: v * per })) };
    }
    const ctx = CTX[0];
    return { T: 36, per: 10, ctx, what: ctx.what.replace('{T}', 36), items: [{ name: 'Walk', f: 15, angle: 150 }, { name: 'Car', f: 12, angle: 120 }, { name: 'Bus', f: 9, angle: 90 }] };
  }

  /** school method for a sector's frequency: angle/360 × total, simplifying the fraction first */
  const freqW = (ang, T, f) => { const s = F.frac(ang, 360); return '{' + ang + '|360} × ' + T + (s === '{' + ang + '|360}' ? '' : ' = ' + s + ' × ' + T) + ' = ' + f; };
  topic('7.10.01', {
    title: 'Reading a pie chart',
    notes: [
      'The whole circle, **360°**, stands for the total frequency.',
      '**Frequency = {angle|360} × total.** Simplify the fraction first.',
      'Fraction of the total = {angle|360}, then simplify.',
      'Check: one person = 360° ÷ total, so frequency = angle ÷ angle for one person.',
    ],
    example: { q: 'A pie chart shows the favourite sports of 72 pupils. Football has an angle of 150°. How many chose football?', steps: ['Football uses {150|360} = {5|12} of the pie chart', '{5|12} × 72 = 30', 'Check: one pupil = 360° ÷ 72 = 5°, and 150° ÷ 5° = 30'], a: '30 pupils' },
    tips: ['A pie chart shows **proportions**. The same angle in two pie charts can stand for different numbers if the totals differ.', 'Check: the frequencies should add up to the total.'],
    support: (r) => {
      const D = pieData(r, 3), [A, B] = r.shuffle(D.items);
      return { q: 'The pie chart shows ' + D.what + '.', diagram: pieDiagram(D.items.map((it) => ({ name: it.name, angle: it.angle, label: it.angle + '°' }))), calc: false, parts: [
        { q: 'How many ' + D.ctx.verb(A.name) + '?', a: n(A.f), w: [freqW(A.angle, D.T, A.f)] },
        { q: 'How many ' + D.ctx.verb(B.name) + '?', a: n(B.f), w: [freqW(B.angle, D.T, B.f)] },
      ] };
    },
    core: (r) => {
      const D = pieData(r, 4), [A, H, C] = r.shuffle(D.items), rest = 360 - H.angle;
      return { q: 'The pie chart shows ' + D.what + '.', diagram: pieDiagram(D.items.map((it) => ({ name: it.name, angle: it.angle, label: it === H ? '?' : it.angle + '°' }))), calc: false, parts: [
        { q: 'How many ' + D.ctx.verb(A.name) + '?', a: n(A.f), w: [freqW(A.angle, D.T, A.f)] },
        { q: 'How many ' + D.ctx.verb(H.name) + '?', a: n(H.f), w: ['Angle = 360° − ' + rest + '° = ' + H.angle + '°', freqW(H.angle, D.T, H.f)] },
        { q: 'What fraction ' + D.ctx.verb(C.name) + '?', a: F.frac(C.angle, 360), w: ['{' + C.angle + '|360} = ' + F.frac(C.angle, 360)] },
      ] };
    },
    extend: (r) => {
      const T = r.pick(TOTALS), per = 360 / T, f = r.int(Math.ceil(20 / per), Math.floor(T / 3)), a = f * per;
      const ang = r.pick([90, 120, 60, 180]), k = 360 / ang, t1 = k * r.int(4, 12); let t2; do { t2 = k * r.int(4, 12); } while (t2 === t1);
      const nm = r.name();
      return { calc: false, parts: [
        { q: 'In a pie chart, ' + f + ' pupils are shown by an angle of ' + n(a) + '°. How many pupils are there altogether?', a: n(T), w: ['One pupil = ' + n(a) + '° ÷ ' + f + ' = ' + n(per) + '°', '360° ÷ ' + n(per) + '° = ' + T] },
        { q: 'School P asked ' + t1 + ' pupils and School Q asked ' + t2 + ' pupils. In both pie charts the angle for football is ' + ang + '°. ' + nm + ' says the same number chose football at each school. Is ' + nm + ' right? Show how you know.', a: 'No: P has {' + ang + '|360} × ' + t1 + ' = ' + t1 / k + ' but Q has ' + t2 / k, w: ['{' + ang + '|360} = ' + F.frac(ang, 360), 'P: ' + t1 + ' ÷ ' + k + ' = ' + t1 / k + ',  Q: ' + t2 + ' ÷ ' + k + ' = ' + t2 / k] },
      ] };
    },
  });

  topic('7.10.02', {
    title: 'Drawing a pie chart',
    notes: [
      'Find the **total** frequency.',
      'Angle for one item = 360° ÷ total.',
      'Angle for each category = frequency × angle for one item.',
      'Check the angles add up to 360°. Draw a radius, then measure each angle from the **last** line.',
    ],
    example: { q: '72 pupils chose a sport: football 30, netball 18, hockey 24. Work out the angles for a pie chart.', steps: ['Each pupil is 360° ÷ 72 = 5°', 'Football 30 × 5° = 150°;  netball 18 × 5° = 90°;  hockey 24 × 5° = 120°', 'Check: 150° + 90° + 120° = 360°'], a: 'Football 150°, netball 90°, hockey 120°' },
    tips: ['Measure each angle from the last line you drew, not from the start.', 'If the angles do not add to 360°, check your working before you draw.'],
    support: (r) => {
      const D = pieData(r, 3);
      return { q: D.T + ' pupils were asked. ' + D.items.map((it) => it.name + ': ' + it.f).join(',  ') + '.', calc: false, parts: [
        { q: 'Work out the angle for one pupil.', a: n(D.per) + '°', w: ['360° ÷ ' + D.T + ' = ' + n(D.per) + '°'] },
        { q: 'Work out the angle for each category.', a: D.items.map((it) => it.name + ' ' + it.angle + '°').join(', '), w: D.items.map((it) => it.f + ' × ' + n(D.per) + '° = ' + it.angle + '°') },
      ] };
    },
    core: (r) => {
      const D = pieData(r, 4);
      return { q: 'Draw a pie chart for ' + D.what.replace('{T}', D.T) + ':\n' + D.items.map((it) => it.name + ' ' + it.f).join(',   '), diagram: { w: 40, h: 38, draw: (d) => { d.circle(20, 19, 17, { w: 0.4 }); d.circle(20, 19, 0.5, { fill: [20, 24, 33] }); d.line(20, 19, 20, 2, { w: 0.4 }); } }, calc: false, parts: [
        { q: 'Work out the angle for each category.', a: D.items.map((it) => it.name + ' ' + it.angle + '°').join(', '), w: ['One pupil = 360° ÷ ' + D.T + ' = ' + n(D.per) + '°'].concat(D.items.map((it) => it.name + ': ' + it.f + ' × ' + n(D.per) + '° = ' + it.angle + '°')) },
        { q: 'Draw the pie chart in the circle.', a: 'Sectors of ' + D.items.map((it) => it.angle + '°').join(', ') + ', each measured from the last line, labelled' },
      ] };
    },
    extend: (r) => {
      const D = pieData(r, 4), [A, B, C, Z] = D.items;
      return { q: 'A pie chart shows ' + D.what.replace(D.T + ' ', '') + '. ' + A.name + ' is ' + A.angle + '° and stands for ' + A.f + ' pupils. ' + B.name + ' is ' + B.angle + '° and ' + C.name + ' is ' + C.angle + '°. The rest of the chart is ' + Z.name + '.', calc: false, parts: [
        { q: 'How many pupils are there altogether?', a: n(D.T), w: ['One pupil = ' + A.angle + '° ÷ ' + A.f + ' = ' + n(D.per) + '°', '360° ÷ ' + n(D.per) + '° = ' + D.T] },
        { q: 'How many ' + D.ctx.verb(Z.name) + '?', a: n(Z.f), w: [Z.name + ': 360° − ' + A.angle + '° − ' + B.angle + '° − ' + C.angle + '° = ' + Z.angle + '°', Z.angle + '° ÷ ' + n(D.per) + '° = ' + Z.f] },
      ] };
    },
  });

  const SG = { x: 5, y: 4, w: 32, h: 32, x0: -4, x1: 4, y0: -4, y1: 4 };
  // the lines are drawn first and the axis numbers last, on a white backing, so every number can still be read
  const signedDiagram = (extra) => ({ w: 42, h: 37, draw: (d) => { const g = axes(d, Object.assign({ labelsLast: true }, SG)); if (extra) extra(d, g); g.labels(true); } });
  // lines avoid x = −1 and y = −1: they would run along the axis numbers and their labels would sit on them.
  // A vertical line's letter goes near the top, or near the bottom when the horizontal line c is up there.
  const VX = [-3, -2, 1, 2, 3];
  const vLine = (d, g, a, lab, c = 0) => { d.line(g.X(a), g.o.y, g.X(a), g.o.y + g.o.h, { w: 0.5 }); d.text(lab, g.X(a) + 1.6, g.Y(c >= 3 ? -3.5 : 3.5), { size: 7, bold: true }); };
  const hLine = (d, g, c, lab) => { d.line(g.o.x, g.Y(c), g.o.x + g.o.w, g.Y(c), { w: 0.5 }); d.text(lab, g.o.x + 1.6, g.Y(c) - 1.8, { size: 7, bold: true }); };

  topic('7.10.03', {
    title: 'Horizontal and vertical lines',
    notes: [
      '**x = a** is a **vertical** line. Every point on it has x-coordinate a.',
      '**y = b** is a **horizontal** line. Every point on it has y-coordinate b.',
      'The x-axis is the line y = 0. The y-axis is the line x = 0.',
      'To find the equation, look at the points on the line: which coordinate stays the same?',
    ],
    example: { q: 'Write the equation of the line through (3, −1), (3, 2) and (3, 5).', steps: ['The x-coordinate is always 3', 'The y-coordinate changes, so the line is vertical'], a: 'x = 3' },
    tips: ['x = 3 is **vertical**, not horizontal: it crosses the x-axis at 3.', 'Lines y = b are parallel to the x-axis.'],
    support: (r) => {
      const a = r.pick(VX), c = r.pick(VX), k = r.nz(-5, 5), isY = r.chance(0.5);
      return { q: 'Look at the lines A and B on the grid.', diagram: signedDiagram((d, g) => { vLine(d, g, a, 'A', c); hLine(d, g, c, 'B'); }), parts: [
        { q: 'Write down the equation of line A.', a: 'x = ' + n(a), w: ['Vertical: every point has x = ' + n(a)] },
        { q: 'Write down the equation of line B.', a: 'y = ' + n(c), w: ['Horizontal: every point has y = ' + n(c)] },
        { q: 'Is the line ' + (isY ? 'y' : 'x') + ' = ' + n(k) + ' horizontal or vertical?', a: isY ? 'Horizontal' : 'Vertical' },
      ] };
    },
    core: (r) => {
      const a = r.pick(VX), c = r.pick(VX); let e; do { e = r.pick(VX); } while (e === a);
      let k; do { k = r.nz(-3, 3); } while (k === c);
      return { q: 'Look at lines A, B and C on the grid.', diagram: signedDiagram((d, g) => { vLine(d, g, a, 'A', c); hLine(d, g, c, 'B'); vLine(d, g, e, 'C', c); }), parts: [
        { q: 'Write down the equations of lines A, B and C.', a: 'A: x = ' + n(a) + ',  B: y = ' + n(c) + ',  C: x = ' + n(e), w: ['Vertical lines are x = ..., horizontal lines are y = ...'] },
        { q: 'Write down the coordinates of the point where A and B cross.', a: pt(a, c), w: ['On A, x = ' + n(a) + ';  on B, y = ' + n(c)] },
        { q: 'Draw the line y = ' + n(k) + ' on the grid.', a: 'A horizontal line through (0, ' + n(k) + ')' },
      ] };
    },
    extend: (r) => {
      const a = -r.int(1, 5), t = r.int(2, 4), c = a + 2 * t, bb = -r.int(1, 4), dd = r.int(1, 5);
      return { q: 'The lines x = ' + n(a) + ', x = ' + n(c) + ', y = ' + n(bb) + ' and y = ' + n(dd) + ' enclose a rectangle.', calc: false, parts: [
        { q: 'Write down the coordinates of the four corners.', a: [pt(a, bb), pt(c, bb), pt(c, dd), pt(a, dd)].join(', '), w: ['Each corner has one x value and one y value'] },
        { q: 'Work out the area of the rectangle.', a: (c - a) * (dd - bb) + ' square units', w: ['Width = ' + n(c) + ' − ' + b(a) + ' = ' + (c - a), 'Height = ' + n(dd) + ' − ' + b(bb) + ' = ' + (dd - bb), (c - a) + ' × ' + (dd - bb) + ' = ' + (c - a) * (dd - bb)] },
        { q: 'Write the equation of the line halfway between x = ' + n(a) + ' and x = ' + n(c) + '.', a: 'x = ' + n(a + t), w: ['Halfway: (' + n(a) + ' + ' + b(c) + ') ÷ 2 = ' + n(a + t)] },
      ] };
    },
  });

  // y = mx + c with all points on a small grid
  function pickLine(r, ms, cs) { return { m: r.pick(ms), c: r.pick(cs) }; }

  topic('7.10.04', {
    title: 'Plotting a straight line from coordinates',
    notes: [
      'Plot (x, y): go **across** first, then **up or down**.',
      'Positive is right and up; negative is left and down.',
      'Join the points with **one ruled line** that goes past the end points.',
      'If one point is out of line, it has been worked out or plotted wrongly.',
    ],
    example: { q: 'Plot (−1, −1), (0, 1), (1, 3) and (2, 5) and join them.', diagram: { h: 31, draw: (d) => { const G = { x: 5, y: 3, w: 20, h: 26, x0: -2, x1: 3, y0: -2, y1: 6.5, gy: 1, ly: 2, lx: 2 }; const g = axes(d, G); for (const p of [[-1, -1], [0, 1], [1, 3], [2, 5]]) cross(d, g.X(p[0]), g.Y(p[1])); drawLine(d, g, 2, 1); d.text('y = 2x + 1', g.X(3) + 2, g.Y(5.5), { size: 6.5, align: 'left' }); } }, steps: ['(1, 3): 1 across, then 3 up', '(−1, −1): 1 left, then 1 down', 'Join with a ruler; y goes up 2 each time ✓'], a: 'A straight line through (0, 1)' },
    tips: ['(1, 3) is not the same as (3, 1).', 'Check the pattern: for each 1 across, y should change by the same amount.'],
    support: (r) => {
      const { m, c } = pickLine(r, [1, 2], [0, 1, 2, 3]), xs = [0, 1, 2, 3], ys = xs.map((x) => m * x + c);
      const G = fitGrid([-1, ...xs, 4], [m * -1 + c, ...ys, 4 * m + c]);
      return { q: 'These points lie on a straight line:  ' + xs.map((x, i) => pt(x, ys[i])).join(', '), diagram: gridDiagram(G), parts: [
        { q: 'Plot the points on the grid and join them with a ruler.', a: 'A straight line through ' + pt(0, c) + ' and ' + pt(3, 3 * m + c) },
        { q: 'Use your line to find y when x = ' + 4 + ' and when x = ' + n(-1) + '.', a: 'x = 4: y = ' + n(4 * m + c) + ';  x = ' + n(-1) + ': y = ' + n(c - m), w: ['y goes up ' + m + ' for each 1 across'] },
      ] };
    },
    core: (r) => {
      const { m, c } = pickLine(r, [1, 2, -1, -2], [-2, -1, 1, 2, 3]), xs = [-2, -1, 0, 1, 2], ys = xs.map((x) => m * x + c);
      const bad = r.int(0, 4), wrong = ys.slice(); wrong[bad] += r.pick([-2, -1, 1, 2]);
      const G = fitGrid(xs, ys.concat(wrong));
      return { q: r.name() + ' says these points all lie on one straight line:\n' + xs.map((x, i) => pt(x, wrong[i])).join(',  '), diagram: gridDiagram(G), parts: [
        { q: 'One point is wrong. Which one? What should it be?', a: pt(xs[bad], wrong[bad]) + ' should be ' + pt(xs[bad], ys[bad]), w: ['y ' + (m > 0 ? 'goes up ' + m : 'goes down ' + -m) + ' each time'] },
        { q: 'Plot the correct points and join them with a ruler.', a: 'A straight line through ' + pt(-2, ys[0]) + ' and ' + pt(2, ys[4]) },
      ] };
    },
    extend: (r) => {
      const { m, c } = pickLine(r, [2, 3, -2, -3], [-3, -1, 1, 2, 4]), x4 = r.int(4, 6), k = r.not(5, 8, [x4]), on = r.chance(0.5);   // k ≠ x4, so the two missing points differ
      const p = r.int(6, 10), q = m * p + c + (on ? 0 : r.pick([-1, 1]));
      return { q: 'A straight line passes through ' + [0, 1, 2].map((x) => pt(x, m * x + c)).join(', ') + '.', calc: false, parts: [
        { q: 'Find the missing values:  ' + '(' + x4 + ', ?)' + '  and  (?, ' + n(m * k + c) + ')', a: pt(x4, m * x4 + c) + ' and ' + pt(k, m * k + c), w: ['y ' + (m > 0 ? 'goes up ' + m : 'goes down ' + -m) + ' for each 1 across, starting from ' + n(c), 'x = ' + x4 + ': ' + n(c) + ' ' + F.signed(m * x4) + ' = ' + n(m * x4 + c), n(m * k + c) + ' is ' + k + ' steps from ' + n(c) + ', so x = ' + k] },
        { q: 'Does ' + pt(p, q) + ' lie on the line? Explain.', a: (on ? 'Yes' : 'No') + ': at x = ' + p + ' the line has y = ' + n(m * p + c), w: [n(c) + ' ' + F.signed(m * p) + ' = ' + n(m * p + c)] },
      ] };
    },
  });

  /** a table of values with x filled in and an empty y row, boxes big enough to write −10 in */
  const tableDiagram = (xs) => ({ w: 10 + 8.5 * xs.length, h: 15, draw: (d) => {
    const c = 8.5, r0 = 1, rh = 6.5, W = c * (xs.length + 1);
    for (let i = 0; i <= 2; i++) d.line(1, r0 + i * rh, 1 + W, r0 + i * rh, { w: 0.3 });
    for (let j = 0; j <= xs.length + 1; j++) d.line(1 + j * c, r0, 1 + j * c, r0 + 2 * rh, { w: j <= 1 ? 0.4 : 0.3 });
    d.text('x', 1 + c / 2, r0 + rh / 2, { size: 8.5, bold: true }); d.text('y', 1 + c / 2, r0 + 1.5 * rh, { size: 8.5, bold: true });
    xs.forEach((x, j) => d.text(n(x), 1 + (j + 1.5) * c, r0 + rh / 2, { size: 8.5 }));
  } });

  topic('7.10.05', {
    title: 'Tables of values for straight lines',
    notes: [
      'Substitute each x value into the equation to find y.',
      'Use brackets for negatives: y = 2 × (−1) + 1 = −1.',
      'The y values change by the same amount each time. Use this to check.',
      'A point lies on the line if its coordinates make the equation true.',
    ],
    example: { q: 'Complete a table of values for y = 2x + 1 from x = −2 to 3.', steps: ['x = −2:  2 × (−2) + 1 = −3', 'x = 0:  2 × 0 + 1 = 1', 'x = 3:  2 × 3 + 1 = 7', 'Pattern: y goes up 2 each time ✓'], a: 'y = −3, −1, 1, 3, 5, 7' },
    tips: ['2 × (−1) − 3 = −5, not −1. Take care with negatives.', 'If the pattern breaks, recheck that value.'],
    support: (r) => {
      const c = r.int(1, 6), m = r.int(2, 4), xs = [0, 1, 2, 3, 4], p = r.int(5, 9);
      return { calc: false, diagram: tableDiagram(xs), parts: [
        { q: 'Complete the table of values for y = x + ' + c + '.', a: xs.map((x) => x + c).join(', '), w: ['Add ' + c + ' to each x'] },
        { q: 'For the line y = ' + m + 'x, find y when x = ' + p + '.', a: 'y = ' + m * p, w: [m + ' × ' + p + ' = ' + m * p] },
      ] };
    },
    core: (r) => {
      const m = r.int(2, 4), c = r.nz(-5, 5), xs = [-2, -1, 0, 1, 2, 3], on = r.chance(0.5), p = r.int(4, 7), q = m * p + c + (on ? 0 : r.pick([-2, -1, 1, 2]));
      return { q: 'The line has equation ' + eqn(m, c) + '.', calc: false, diagram: tableDiagram(xs), parts: [
        { q: 'Complete the table of values.', a: xs.map((x) => n(m * x + c)).join(', '), w: ['x = −2:  ' + m + ' × (−2) ' + F.signed(c) + ' = ' + n(-2 * m + c), 'Then y goes up ' + m + ' each time'] },
        { q: 'Does the point ' + pt(p, q) + ' lie on the line? Show how you know.', a: (on ? 'Yes' : 'No') + ': ' + m + ' × ' + p + ' ' + F.signed(c) + ' = ' + n(m * p + c) + (on ? '' : ', not ' + n(q)), w: ['Substitute x = ' + p] },
      ] };
    },
    extend: (r) => {
      const m = r.int(2, 3), c = r.int(3, 9), xs = [-2, -1, 0, 1, 2, 3], a = r.int(4, 7), Y = c - m * a;
      return { q: 'The line has equation y = ' + c + ' − ' + m + 'x.', calc: false, diagram: tableDiagram(xs), parts: [
        { q: 'Complete the table of values.', a: xs.map((x) => n(c - m * x)).join(', '), w: ['x = −2:  ' + c + ' − ' + m + ' × (−2) = ' + c + ' + ' + 2 * m + ' = ' + (c + 2 * m), 'Then y goes down ' + m + ' each time'] },
        { q: 'The point (a, ' + n(Y) + ') lies on the line. Find a.', a: 'a = ' + a, w: [c + ' − ' + m + 'a = ' + n(Y), m + 'a = ' + c + ' − ' + b(Y) + ' = ' + m * a, 'a = ' + a] },
      ] };
    },
  });

  topic('7.10.06', {
    title: 'Areas enclosed by straight lines',
    notes: [
      'Sketch the lines and find the **corners**, where the lines cross each other or the axes.',
      'The x-axis is y = 0 and the y-axis is x = 0.',
      'Then use the right formula: rectangle l × w, triangle {1|2} × b × h, trapezium {1|2}(a + b) × h.',
    ],
    example: { q: 'Find the area enclosed by y = x + 2, the x-axis and the line x = 4.', steps: ['y = x + 2 meets the x-axis at (−2, 0) and x = 4 at (4, 6)', 'Triangle: base = 4 − (−2) = 6, height = 6', 'Area = {1|2} × 6 × 6 = 18'], a: '18 square units' },
    tips: ['Work out the corners from the equations; do not guess them from the grid.', 'A line y = c − mx crosses the x-axis where y = 0.'],
    support: (r) => {
      const a = r.int(2, 6), c = r.int(2, 5);
      const G = { x: 5, y: 4, w: 31.5, h: 27, x0: 0, x1: 7, y0: 0, y1: 6, lx: 1, ly: 1 };
      return { q: 'The grid shows the lines x = ' + a + ' and y = ' + c + '.', diagram: gridDiagram(G, (d, g) => { d.line(g.X(a), g.o.y, g.X(a), g.o.y + g.o.h, { w: 0.5 }); d.line(g.o.x, g.Y(c), g.o.x + g.o.w, g.Y(c), { w: 0.5 }); }), calc: false, parts: [
        { q: 'Write down the coordinates of the point where the two lines cross.', a: pt(a, c) },
        { q: 'Find the area of the rectangle enclosed by the two lines and the axes.', a: a * c + ' square units', w: ['Width ' + a + ', height ' + c, a + ' × ' + c + ' = ' + a * c] },
      ] };
    },
    core: (r) => {
      const m = r.int(1, 3), k = r.int(2, 6), c = m * k, A = (k * c) / 2;
      return { q: 'The line y = ' + c + ' − ' + F.term(m, 'x') + ' and the two axes enclose a triangle.', calc: false, parts: [
        { q: 'Find where the line crosses the x-axis and the y-axis.', a: 'x-axis ' + pt(k, 0) + ',  y-axis ' + pt(0, c), w: ['x = 0:  y = ' + c, 'y = 0:  ' + c + ' − ' + F.term(m, 'x') + ' = 0, so x = ' + k] },
        { q: 'Work out the area of the triangle.', a: n(A) + ' square units', w: ['{1|2} × ' + k + ' × ' + c + ' = ' + n(A)] },
      ] };
    },
    extend: (r) => {
      const c = r.int(1, 4), k = r.int(2, 5);
      if (r.chance(0.5)) {
        const A = ((c + (k + c)) * k) / 2;
        return { q: 'Work out the area of the shape enclosed by the line y = x + ' + c + ', the line x = ' + k + ' and both axes.\nHint: sketch the lines first.', a: n(A) + ' square units', calc: false, w: ['Corners: (0, 0), (' + k + ', 0), (' + k + ', ' + (k + c) + '), (0, ' + c + ')', 'Trapezium with parallel sides ' + c + ' and ' + (k + c) + ', width ' + k, '{1|2} × (' + c + ' + ' + (k + c) + ') × ' + k + ' = ' + n(A)] };
      }
      // gradient 2, so this is a step on from the worked example (y = x + 2) and can never repeat it
      const c2 = 2 * r.int(1, 3), x0 = -c2 / 2, s = k - x0, H = 2 * k + c2, A = (s * H) / 2;
      return { q: 'Work out the area of the triangle enclosed by the line y = 2x + ' + c2 + ', the line x = ' + k + ' and the x-axis.\nHint: sketch the lines first.', a: n(A) + ' square units', calc: false, w: ['y = 2x + ' + c2 + ' meets the x-axis where 2x + ' + c2 + ' = 0, at (' + n(x0) + ', 0), and x = ' + k + ' at (' + k + ', ' + H + ')', 'Base = ' + k + ' − (' + n(x0) + ') = ' + s + ', height = ' + H, '{1|2} × ' + s + ' × ' + H + ' = ' + n(A)] };
    },
  });
})();
