/* Year 8 · Unit 8.06 Bearings and Scale Drawings */
(function () {
  const { topic, fmt: F } = RS;
  const n = F.n;
  const RAD = Math.PI / 180;

  /* ---------- helpers ---------- */
  const norm = (v) => ((v % 360) + 360) % 360;
  /** three-figure bearing: b3(65) = 065° */
  const b3 = (v) => String(Math.round(norm(v)) % 360).padStart(3, '0') + '°';
  const rev = (v) => norm(v + 180);
  const revW = (v) => (v < 180 ? b3(v) + ' + 180° = ' + b3(v + 180) : b3(v) + ' − 180° = ' + b3(v - 180));
  /** bearing of the vector (east, north) */
  const brg = (e, nn) => norm(Math.atan2(e, nn) / RAD);
  const step = (p, b, L) => [p[0] + L * Math.sin(b * RAD), p[1] + L * Math.cos(b * RAD)]; // (east, north)
  /** a length measured on a scale drawing: rounded to the nearest mm, then scaled */
  const meas = (cmv, k) => { const c = F.round(cmv, 1); return { c: n(c) + ' cm', km: n(F.round(c * k, 2)) + ' km', tol: ' (±' + n(F.round(0.1 * k, 2)) + ' km)' }; };
  /** vertical (north–south) and horizontal extent of a path of points in cm */
  const extent = (pts) => { const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]); return [Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)]; };

  /** North line with arrow head and N label at screen point (x, y) */
  function north(d, x, y, len = 10) {
    d.line(x, y, x, y - len, { w: 0.4 });
    d.poly([[x - 1, y - len + 2], [x, y - len], [x + 1, y - len + 2]], { open: true, w: 0.4 });
    d.text('N', x, y - len - 2, { size: 7 });
  }
  const dot = (d, x, y, lab, dx = -2.5, dy = 1.5) => { d.circle(x, y, 0.6, { fill: [20, 24, 33] }); if (lab) d.text('**' + lab + '**', x + dx, y + dy, { size: 7.5 }); };

  /** lay out points given in mm (east, north) into a box w × h with room for north lines; returns screen points or null */
  function fit(pts, w, h, nl = 12) {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys) + nl;
    if (x1 - x0 > w - 10 || y1 - y0 > h - 9) return null;
    const ox = (w - (x1 - x0)) / 2 - x0, oy = h - 4.5 - ((h - 9) - (y1 - y0)) / 2 + y0;
    return pts.map(([e, nn]) => [e + ox, oy - nn]);
  }

  /* ======================================================================= */
  topic('8.06.01', {
    title: 'Scales and scale drawings',
    notes: [
      'A **scale** links lengths on a drawing or map to real lengths: e.g. 1 cm represents 2 km, or 1 : 25 000.',
      'Drawing → real: **multiply** by the scale. Real → drawing: **divide**.',
      'A ratio scale such as 1 : 25 000 means 1 cm on the map is 25 000 cm in real life.',
      '100 cm = 1 m and 1000 m = 1 km, so 100 000 cm = 1 km.',
    ],
    example: { q: 'A map has scale 1 : 25 000. Two farms are 6.4 cm apart on the map. How far apart are they in real life?', steps: ['Real distance = 6.4 × 25 000 = 160 000 cm', '160 000 cm ÷ 100 = 1600 m', '1600 m ÷ 1000 = 1.6 km'], a: '1.6 km' },
    tips: ['With a ratio scale the answer comes out in the **same unit as the map** (cm): convert it to m or km.', 'Check your answer is sensible: real distances are much bigger than map distances.'],
    support: (r) => {
      const k = r.pick([2, 5, 10, 20, 50]), u = r.pick(['m', 'km']), L = r.dec(1.5, 9.5, 1), R2 = k * r.int(2, 8);
      const dh = r.int(2, 3), dw = r.int(dh + 1, 5), thing = u === 'm' ? (k <= 5 ? 'garden' : 'field') : (k <= 5 ? 'forest' : 'desert'); // rectangle to draw: dw cm by dh cm
      return { q: 'A scale drawing uses the scale 1 cm represents ' + k + ' ' + u + '.', calc: false, parts: [
        { q: 'A line on the drawing is ' + n(L) + ' cm long. Find its real length.', a: n(F.round(L * k, 2)) + ' ' + u, w: [n(L) + ' × ' + k + ' = ' + n(F.round(L * k, 2))] },
        { q: 'A ' + thing + ' is a rectangle ' + dw * k + ' ' + u + ' by ' + dh * k + ' ' + u + '. Draw it to scale on the grid.', grid: 'grid', a: 'A rectangle ' + dw + ' cm by ' + dh + ' cm', w: [dw * k + ' ÷ ' + k + ' = ' + dw + ' cm,  ' + dh * k + ' ÷ ' + k + ' = ' + dh + ' cm', 'Draw the rectangle with a ruler (each small square is {1|2} cm)'] },
      ] };
    },
    core: (r) => {
      const S = r.pick([10000, 20000, 25000, 50000]), d = r.dec(2, 12, 1), real = d * S;
      const mapcm = r.int(2, 12), km = F.round((mapcm * S) / 100000, 4);
      const Sx = n(S, { sep: true });
      return { q: 'A map has a scale of 1 : ' + Sx + '.', calc: false, parts: [
        { q: 'Two villages are ' + n(d) + ' cm apart on the map. How far apart are they in real life? Give your answer in km.', a: n(F.round(real / 100000, 4)) + ' km',
          w: [n(d) + ' × ' + Sx + ' = ' + n(F.round(real, 2), { sep: true }) + ' cm', '÷ 100 = ' + n(F.round(real / 100, 2), { sep: true }) + ' m', '÷ 1000 = ' + n(F.round(real / 100000, 4)) + ' km'] },
        { q: 'A road is ' + n(km) + ' km long. How long is it on the map?', a: n(F.round(mapcm, 2)) + ' cm', w: [n(km) + ' km = ' + n(km * 100000, { sep: true }) + ' cm', n(km * 100000, { sep: true }) + ' ÷ ' + Sx + ' = ' + n(F.round(mapcm, 2)) + ' cm'] },
      ] };
    },
    extend: (r) => {
      const k = r.pick([2, 3, 4, 5]), a = r.int(6, 14) / 2, b = r.int(5, 12) / 2, sc = r.pick([50, 100, 200]);
      const ra = (a * sc) / 100, rb = (b * sc) / 100;
      const md = r.int(3, 9), rkm = md * r.pick([0.5, 2, 5]);
      return { calc: false, parts: [
        { q: 'Write the scale "1 cm represents ' + k + ' km" as a ratio 1 : n.', a: '1 : ' + n(k * 100000, { sep: true }), w: [k + ' km = ' + k * 1000 + ' m = ' + n(k * 100000, { sep: true }) + ' cm'] },
        { q: 'A plan of a room has scale 1 : ' + sc + '. On the plan the room is ' + n(a) + ' cm by ' + n(b) + ' cm. Find the real area of the floor in m^2.', a: n(F.round(ra * rb, 4)) + ' m^2', w: ['Real lengths: ' + n(a) + ' × ' + sc + ' = ' + n(a * sc) + ' cm = ' + n(ra) + ' m,  ' + n(b) + ' × ' + sc + ' = ' + n(b * sc) + ' cm = ' + n(rb) + ' m', 'Area = ' + n(ra) + ' × ' + n(rb) + ' = ' + n(F.round(ra * rb, 4)) + ' m^2'] },
        { q: 'On a map, ' + md + ' cm represents ' + n(rkm) + ' km. Write the scale as a ratio 1 : n.', a: '1 : ' + n((rkm * 100000) / md, { sep: true }), w: [n(rkm) + ' km = ' + n(rkm * 100000, { sep: true }) + ' cm', n(rkm * 100000, { sep: true }) + ' ÷ ' + md + ' = ' + n((rkm * 100000) / md, { sep: true })] },
      ] };
    },
  });

  /* ======================================================================= */
  const COMPASS = [['North', 0], ['North-east', 45], ['East', 90], ['South-east', 135], ['South', 180], ['South-west', 225], ['West', 270], ['North-west', 315]];
  topic('8.06.02', {
    title: 'Three-figure bearings',
    notes: [
      'A **bearing** is a direction measured **clockwise from North**.',
      'Bearings are written with **three figures**: 65° is written 065°, and 7° is 007°.',
      'N = 000°, E = 090°, S = 180°, W = 270°.',
      'The bearing of B **from** A is measured at A: draw a North line at A first.',
    ],
    example: { q: 'B is 40° anticlockwise from North, as seen from A. Find the bearing of B from A.', steps: ['Bearings go clockwise from North', 'Clockwise angle = 360° − 40° = 320°'], a: '320°' },
    tips: ['Always three figures: 45° is written 045°.', '"From" tells you where to stand: the bearing of B from A starts at A.'],
    support: (r) => {
      const [c1, c2] = r.shuffle(COMPASS.slice(1)).slice(0, 2), x = r.int(1, 9), y = r.int(11, 99);
      return { q: 'Write each direction as a three-figure bearing.', calc: false, parts: [
        { q: c1[0] + ' and ' + c2[0], a: b3(c1[1]) + ' and ' + b3(c2[1]), w: ['Count clockwise from North in steps of 45°'] },
        { q: x + '° and ' + y + '° clockwise from North', a: b3(x) + ' and ' + b3(y), w: ['Use three figures: add zeros at the front'] },
      ] };
    },
    core: (r) => {
      const t1 = r.int(20, 160), a2 = r.int(20, 160);
      const B = 24, P = [30, 26];
      return { q: 'Find the bearing of (a) B from A and (b) C from A. ' + 'Not drawn accurately.', calc: false, parts: [
        { q: 'B from A', a: b3(t1), w: ['The angle is measured clockwise from North: ' + b3(t1)] },
        { q: 'C from A', a: b3(360 - a2), w: [a2 + '° is anticlockwise from North', '360° − ' + a2 + '° = ' + b3(360 - a2)] },
      ],
      diagram: { w: 60, h: 40, draw: (d) => {
        const [x, y] = P; const s1 = Math.min(t1, 150), s2 = Math.min(a2, 150);
        // draw at a clamped angle so the picture stays in the box; values are labelled
        const Bp = [x + 22 * Math.sin(s1 * RAD), y - 14 * Math.cos(s1 * RAD)], Cp = [x - 22 * Math.sin(s2 * RAD), y - 14 * Math.cos(s2 * RAD)];
        north(d, x, y, 14);
        d.line(x, y, Bp[0], Bp[1], { w: 0.4 }); d.line(x, y, Cp[0], Cp[1], { w: 0.4 });
        // the arms are stretched sideways (22 across, 14 up), so end each arc at the angle the arm is really drawn at
        const drawn = (s) => 90 - Math.atan2(14 * Math.cos(s * RAD), 22 * Math.sin(s * RAD)) / RAD, f1 = drawn(s1), f2 = drawn(s2);
        d.arc(x, y, 5, 90 - f1, 90); d.arc(x, y, 7, 90, 90 + f2);
        d.text(t1 + '°', x + 7 * Math.sin((f1 / 2) * RAD) + 2, y - 7 * Math.cos((f1 / 2) * RAD), { size: 7, align: 'left' });
        d.text(a2 + '°', x - 9 * Math.sin((f2 / 2) * RAD) - 1, y - 9 * Math.cos((f2 / 2) * RAD), { size: 7, align: 'right' });
        dot(d, x, y, 'A', 0, 3); dot(d, Bp[0], Bp[1], 'B', 2.5, 0); dot(d, Cp[0], Cp[1], 'C', -2.5, 0);
      } } };
    },
    extend: (r) => {
      const x = r.int(10, 80), y = r.int(10, 80), b = r.int(200, 340), t = r.pick([90, 120, 135, 150]);
      return { calc: false, parts: [
        { q: 'Q is ' + x + '° east of South from P (measured from the South line towards East). Find the bearing of Q from P.', a: b3(180 - x), w: ['South is 180°; turning back towards East makes the bearing smaller', '180° − ' + x + '° = ' + b3(180 - x)] },
        { q: 'R is ' + y + '° west of North from P. Find the bearing of R from P.', a: b3(360 - y), w: ['360° − ' + y + '° = ' + b3(360 - y)] },
        { q: 'A ship sails on a bearing of ' + b3(b) + ', then turns ' + t + '° clockwise. What is its new bearing?', a: b3(b + t), w: [b + '° + ' + t + '° = ' + (b + t) + '°', (b + t >= 360 ? 'More than 360°, so subtract 360°: ' + (b + t - 360) + '° = ' + b3(b + t) : b3(b + t))] },
      ] };
    },
  });

  /* ======================================================================= */
  /** an accurately drawn A → B (mm), returns screen points; bearing t, length L */
  function accurate(r, w, h) {
    for (;;) {
      const t = r.int(10, 350), L = r.int(22, 34);
      if (t % 90 < 8 || t % 90 > 82) continue;
      const pts = fit([[0, 0], step([0, 0], t, L)], w, h, 13);
      if (pts) return { t, L, A: pts[0], B: pts[1] };
    }
  }
  /** label a point away from the given directions (screen vectors) */
  const away = (d, P, lab, dirs) => {
    let vx = 0, vy = 0; dirs.forEach(([x, y]) => { const l = Math.hypot(x, y) || 1; vx -= x / l; vy -= y / l; });
    const l = Math.hypot(vx, vy) || 1; dot(d, P[0], P[1], lab, (vx / l) * 3, (vy / l) * 3);
  };
  const vec2 = (P, Q) => [Q[0] - P[0], Q[1] - P[1]];
  const drawAB = (d, g) => {
    north(d, g.A[0], g.A[1], 11); d.line(g.A[0], g.A[1], g.B[0], g.B[1], { w: 0.4 });
    away(d, g.A, 'A', [vec2(g.A, g.B), [0, -1]]); away(d, g.B, 'B', [vec2(g.B, g.A)]);
  };
  const ACC = 'The diagram is drawn accurately.';
  topic('8.06.03', {
    title: 'Measuring bearings and distances',
    notes: [
      'Put the centre of the protractor on the point you are measuring **from**, with 0° on the **North line**.',
      'Measure **clockwise**. For bearings over 180°, measure the anticlockwise angle and subtract it from 360°.',
      'Measure the length with a ruler, then use the scale to find the real distance.',
      'Write the bearing with three figures and the distance with units.',
    ],
    example: { q: 'On a map (1 cm to 5 km), B is 4.2 cm from A and the anticlockwise angle from North to AB is 70°. Find the bearing and the real distance.', steps: ['Bearing = 360° − 70° = 290°', 'Distance = 4.2 × 5 = 21 km'], a: '290°, 21 km' },
    tips: ['Use the scale that starts at 0 on the North line: reading the wrong scale gives 180° − the answer.', 'Measure lengths from the centre of each dot.'],
    support: (r) => {
      const g = accurate(r, 60, 40), k = r.pick([2, 5, 10]), m = r.dec(2.5, 9, 1);
      return { q: ACC, calc: false, parts: [
        { q: 'Measure the bearing of B from A.', a: b3(g.t) + ' (allow ±2°)', w: [g.t > 180 ? 'Anticlockwise angle from North ≈ ' + (360 - g.t) + '°, so 360° − ' + (360 - g.t) + '° = ' + b3(g.t) : 'Clockwise from North at A: ' + b3(g.t)] },
        { q: 'On a map with scale 1 cm to ' + k + ' km, a road is ' + n(m) + ' cm long. How long is the real road?', a: n(F.round(m * k, 2)) + ' km', w: [n(m) + ' × ' + k + ' = ' + n(F.round(m * k, 2)) + ' km'] },
      ],
      diagram: { w: 60, h: 40, draw: (d) => drawAB(d, g) } };
    },
    core: (r) => {
      const g = accurate(r, 60, 40), k = r.pick([2, 5, 10, 20]);
      return { q: ACC + ' The scale is 1 cm to ' + k + ' km.\nFind the bearing of B from A and the real distance from A to B.', calc: false,
        a: b3(g.t) + ' (±2°); ' + n(g.L / 10) + ' cm → ' + n(F.round((g.L / 10) * k, 2)) + ' km (±' + n(F.round(0.1 * k, 2)) + ' km)',
        w: ['North line at A, protractor at A: bearing ≈ ' + b3(g.t), 'AB measures ' + n(g.L / 10) + ' cm', n(g.L / 10) + ' × ' + k + ' = ' + n(F.round((g.L / 10) * k, 2)) + ' km'],
        diagram: { w: 60, h: 40, draw: (d) => drawAB(d, g) } };
    },
    extend: (r) => {
      for (;;) {
        const t1 = r.int(20, 160), t2 = r.int(200, 340), L1 = r.int(18, 26), L2 = r.int(16, 24);
        if (Math.abs(norm(t2 - t1) - 180) < 30) continue;
        const P = [[0, 0], step([0, 0], t1, L1)]; P.push(step(P[1], t2, L2));
        const S = fit(P, 64, 40, 12);
        if (!S || Math.hypot(P[2][0], P[2][1]) < 20) continue;
        const k = r.pick([1, 2, 5]), CA = Math.hypot(P[2][0], P[2][1]) / 10, bCA = brg(-P[2][0], -P[2][1]);
        const M = meas(CA, k);
        return { q: ACC + ' Scale 1 cm to ' + k + ' km. A boat sails from A to B, then from B to C. Measure the bearing of B from A and the bearing of C from B. How far is the boat from A at the end?', calc: false,
          a: 'B from A ≈ ' + b3(t1) + ', C from B ≈ ' + b3(t2) + ' (±2°); CA ≈ ' + M.km + M.tol,
          w: ['B from A ≈ ' + b3(t1), 'Draw a new North line at B: C from B ≈ ' + b3(t2), 'CA measures ' + M.c + ' → × ' + k + ' = ' + M.km],
        diagram: { w: 64, h: 40, draw: (d) => {
          const [A, B, C] = S;
          north(d, A[0], A[1], 10); north(d, B[0], B[1], 10);
          d.line(A[0], A[1], B[0], B[1], { w: 0.4 }); d.line(B[0], B[1], C[0], C[1], { w: 0.4 });
          away(d, A, 'A', [vec2(A, B), [0, -1]]); away(d, B, 'B', [vec2(B, A), vec2(B, C), [0, -1]]); away(d, C, 'C', [vec2(C, B)]);
        } } };
      }
    },
  });

  /* ======================================================================= */
  topic('8.06.04', {
    title: 'Plotting points and reverse bearings',
    notes: [
      'To plot a point: draw a **North line**, measure the bearing **clockwise**, then measure the distance **to scale**.',
      'The **reverse bearing** (the bearing back) differs by **180°**.',
      'If the bearing is **less than 180°, add 180°**. If it is **180° or more, subtract 180°**.',
      'North lines at different points are parallel, which is why this works.',
    ],
    example: { q: 'The bearing of B from A is 070°. Find the bearing of A from B.', steps: ['The North lines at A and B are parallel', '070° is less than 180°, so add 180°', '070° + 180° = 250°'], a: '250°' },
    tips: ['Draw a new North line at the second point before measuring its bearing.', 'Check: a reverse bearing is always between 000° and 359°.'],
    support: (r) => {
      const a = r.int(10, 170), b = r.int(190, 350), c = r.pick([r.int(1, 9), r.int(181, 189)]);
      return { q: 'Find the reverse bearing in each case.', calc: false, parts: [
        { q: 'The bearing of Q from P is ' + b3(a) + '. Find the bearing of P from Q.', a: b3(a + 180), w: [revW(a)] },
        { q: 'The bearing of Y from X is ' + b3(b) + '. Find the bearing of X from Y.', a: b3(b - 180), w: [revW(b)] },
        { q: 'The bearing of T from S is ' + b3(c) + '. Find the bearing of S from T.', a: b3(rev(c)), w: [revW(c)] },
      ] };
    },
    core: (r) => {
      let k, dcm, dist, t;
      do { k = r.pick([1, 2, 5, 10]); dcm = r.dec(3, 7, 1); dist = F.round(dcm * k, 1); t = r.int(10, 350); } while (Math.abs(dcm * Math.cos(t * RAD)) > 2.8);
      return { q: 'A ship leaves port A and sails ' + n(dist) + ' km on a bearing of ' + b3(t) + ' to B. Using a scale of 1 cm to ' + k + ' km, plot A and B in the working space. Then find the bearing of A from B.', calc: false,
        a: 'AB = ' + n(dcm) + ' cm on a bearing of ' + b3(t) + '; bearing of A from B = ' + b3(rev(t)),
        w: ['Draw a North line at A; measure ' + b3(t) + ' clockwise', 'Scale: ' + n(dist) + ' ÷ ' + k + ' = ' + n(dcm) + ' cm', 'Reverse bearing: ' + revW(t)] };
    },
    extend: (r) => {
      for (;;) {
        const t1 = r.int(20, 160), t2 = r.int(t1 + 40, t1 + 160), d1 = r.int(4, 9), d2 = r.int(4, 9), k = r.pick([1, 2, 5]);
        const B = step([0, 0], t1, d1), C = step([0, 0], t2, d2);
        const BC = Math.hypot(C[0] - B[0], C[1] - B[1]), bBC = brg(C[0] - B[0], C[1] - B[1]);
        if (BC < 2 || extent([[0, 0], B, C])[1] > 3) continue;
        const M = meas(BC, k);
        return { q: 'From A, B is ' + d1 * k + ' km on a bearing of ' + b3(t1) + ', and C is ' + d2 * k + ' km on a bearing of ' + b3(t2) + '. Use a scale of 1 cm to ' + k + ' km to plot A, B and C. Measure the distance BC and the bearing of C from B. Write down the bearing of A from C.', calc: false,
          a: 'BC ≈ ' + M.km + M.tol + '; C from B ≈ ' + b3(bBC) + ' (±2°); A from C = ' + b3(rev(t2)),
          w: ['AB = ' + d1 + ' cm at ' + b3(t1) + ', AC = ' + d2 + ' cm at ' + b3(t2), 'BC measures ≈ ' + M.c + ' → ' + M.km, 'North line at B, measure to C ≈ ' + b3(bBC), 'A from C: ' + revW(t2)] };
      }
    },
  });

  /* ======================================================================= */
  topic('8.06.05', {
    title: 'Bearing problems with scale drawings',
    notes: [
      '**Sketch** the journey first, labelling every bearing and distance.',
      'Choose a sensible scale, then draw accurately with a **North line at every turning point**.',
      'Measure the answer on your drawing and convert with the scale.',
      'Check with Pythagoras or angle facts when you can.',
    ],
    example: { q: 'A hiker walks 5 km North, then 12 km East. Use 1 cm to 2 km to find her distance and bearing from the start.', steps: ['Draw 2.5 cm North, then a North line and 6 cm East', 'Measure: 6.5 cm = 13 km; bearing about 067°', 'Check: 5^2 + 12^2 = 13^2'], a: '13 km on a bearing of about 067°' },
    tips: ['Draw a new North line at every turning point and label each leg.', 'The question may ask for the bearing **back** to the start: that is the reverse bearing.'],
    support: (r) => {
      const [a, b, c, dv] = r.pick([[3, 4, 5, 1], [4, 3, 5, 2], [6, 8, 10, 2], [8, 6, 10, 4], [5, 12, 13, 2], [9, 12, 15, 3], [6, 4.5, 7.5, 3]]), m = r.pick([1, 2]);
      const k = dv * m, t = brg(b, a);
      return { q: 'A hiker walks ' + n(a * m) + ' km due North, then ' + n(b * m) + ' km due East. Make a scale drawing using 1 cm to ' + n(k) + ' km. Find her distance and bearing from the start.', calc: false,
        a: n(c * m) + ' km on a bearing of ≈ ' + b3(t) + ' (±2°)',
        w: ['Draw ' + n(a / dv) + ' cm North, then ' + n(b / dv) + ' cm East', 'Measure the line back to the start: ' + n(c / dv) + ' cm → ' + n(c * m) + ' km (check: ' + n(a * m) + '^2 + ' + n(b * m) + '^2 = ' + n(c * m) + '^2)', 'Bearing from the start ≈ ' + b3(t)] };
    },
    core: (r) => {
      for (;;) {
        const t1 = r.int(20, 160), t2 = r.pick([r.int(t1 + 50, t1 + 130), r.int(t1 - 130, t1 - 50)]), d1 = r.int(3, 7), d2 = r.int(3, 7), k = r.pick([2, 5, 10]);
        const P = step(step([0, 0], t1, d1), t2, d2), D = Math.hypot(P[0], P[1]), back = brg(-P[0], -P[1]);
        if (D < 2.5 || extent([[0, 0], step([0, 0], t1, d1), P])[1] > 3.2) continue;
        const M = meas(D, k);
        return { q: 'A boat sails ' + d1 * k + ' km on a bearing of ' + b3(t1) + ', then ' + d2 * k + ' km on a bearing of ' + b3(t2) + '. Using a scale of 1 cm to ' + k + ' km, make a scale drawing. Find how far the boat is from its start and the bearing it must sail to get back.', calc: false,
          a: '≈ ' + M.km + M.tol + '; bearing back ≈ ' + b3(back) + ' (±2°)',
          w: ['Leg 1: ' + d1 + ' cm at ' + b3(t1) + '. New North line, leg 2: ' + d2 + ' cm at ' + b3(t2), 'Distance back measures ≈ ' + M.c + ' → ' + M.km, 'Bearing of the start from the end ≈ ' + b3(back) + ' (the reverse of ' + b3(rev(back)) + ')'] };
      }
    },
    extend: (r) => {
      for (;;) {
        const dAB = r.int(5, 9), a = r.int(20, 70), b = r.int(290, 340), k = r.pick([1, 2]);
        // A at (0,0), B at (dAB, 0) due East; L on bearing a from A and bearing b from B
        const u = [Math.sin(a * RAD), Math.cos(a * RAD)], v = [Math.sin(b * RAD), Math.cos(b * RAD)];
        const den = u[0] * v[1] - u[1] * v[0];
        const t = (dAB * v[1]) / den;
        if (!(t > 0)) continue;
        const L = [t * u[0], t * u[1]], LB = Math.hypot(L[0] - dAB, L[1]);
        if (L[1] > 3.2 || L[1] < 1.5) continue;
        const MA = meas(t, k), MB = meas(LB, k);
        return { q: 'Port B is ' + dAB * k + ' km due East of port A. A lighthouse L is on a bearing of ' + b3(a) + ' from A and on a bearing of ' + b3(b) + ' from B. Using a scale of 1 cm to ' + k + ' km, make a scale drawing to find the distance of the lighthouse from A and from B.', calc: false,
          a: 'AL ≈ ' + MA.km + ', BL ≈ ' + MB.km + MA.tol,
          w: ['Draw AB = ' + dAB + ' cm due East', 'North line at A: draw ' + b3(a) + '. North line at B: draw ' + b3(b), 'The lines cross at L', 'AL ≈ ' + MA.c + ' → ' + MA.km + ',  BL ≈ ' + MB.c + ' → ' + MB.km] };
      }
    },
  });
})();
