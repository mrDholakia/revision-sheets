/* Year 5 · Unit 5.13 Angles */
(function () {
  const { topic, fmt: F } = RS;
  const n = F.n, D = (v) => n(v) + '°';
  const FILL = [226, 235, 250];
  const lab = (d, s, x, y, o = {}) => d.text(s, x, y, Object.assign({ size: 8 }, o));
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const rad = (a) => (a * Math.PI) / 180;
  const deg = (a) => (a * 180) / Math.PI;
  const r1 = (v) => F.n(v, { dp: 1 });

  /* ---------- drawing helpers (screen mm, y down; angles in degrees, 0 = east, anticlockwise) ---------- */
  const dir = (P, Q) => deg(Math.atan2(-(Q[1] - P[1]), Q[0] - P[0]));
  const at = (P, a, r) => [P[0] + r * Math.cos(rad(a)), P[1] - r * Math.sin(rad(a))];
  /** Mark the angle at V from direction a0 sweeping anticlockwise by sw degrees, with a label. */
  /* o.wide: a label like 100° needs more room from the arms */
  function mark(d, V, a0, sw, text, o = {}) {
    if (Math.abs(sw - 90) < 0.01 && o.square) d.rightAngle(V[0], V[1], a0, a0 + 90, 2.2);
    else d.arc(V[0], V[1], o.r || 3, a0, a0 + sw);
    if (text) { const dist = o.dist || (o.wide ? clamp(4.6 / Math.sin(rad(Math.min(sw, 150) / 2)), 6.2, 11) : clamp(3.6 / Math.sin(rad(Math.min(sw, 150) / 2)), 5.5, 11)); const p = at(V, a0 + sw / 2, dist); lab(d, text, p[0], p[1], { size: o.size || 7.5 }); }
  }
  /** Mark the smaller angle PVQ. */
  function markAngle(d, V, P, Q, text, o = {}) {
    let a = dir(V, P), b = dir(V, Q), sw = ((b - a) % 360 + 360) % 360;
    if (sw > 180) { [a, b] = [b, a]; sw = 360 - sw; }
    mark(d, V, a, sw, text, o);
  }
  /** Fit groups of points (maths units, y up) into a w × h box. */
  function fit(groups, w, h, pad = 3) {
    const all = [].concat(...groups);
    const x0 = Math.min(...all.map((p) => p[0])), x1 = Math.max(...all.map((p) => p[0])), y0 = Math.min(...all.map((p) => p[1])), y1 = Math.max(...all.map((p) => p[1]));
    const s = Math.min((w - 2 * pad) / (x1 - x0 || 1), (h - 2 * pad) / (y1 - y0 || 1));
    const ox = (w - (x1 - x0) * s) / 2, oy = (h - (y1 - y0) * s) / 2;
    return (p) => [ox + (p[0] - x0) * s, oy + (y1 - p[1]) * s];
  }
  /** triangle with angle A at (0,0), B at (1,0): returns [A, B, C] in maths units */
  const triPts = (A, B) => { const C = 180 - A - B, b = Math.sin(rad(B)) / Math.sin(rad(C)); return [[0, 0], [1, 0], [b * Math.cos(rad(A)), b * Math.sin(rad(A))]]; };
  /** convex quadrilateral with interior angles As (anticlockwise), maths units, or null */
  function quadPts(As, L1) {
    const h = [0, 180 - As[1]]; h.push(h[1] + 180 - As[2]); h.push(h[2] + 180 - As[3]);
    const u = h.map((a) => [Math.cos(rad(a)), Math.sin(rad(a))]);
    // L0 u0 + L1 u1 + L2 u2 + L3 u3 = 0, with L0 = 1
    const rx = -(u[0][0] + L1 * u[1][0]), ry = -(u[0][1] + L1 * u[1][1]);
    const det = u[2][0] * u[3][1] - u[3][0] * u[2][1];
    if (Math.abs(det) < 1e-6) return null;
    const L2 = (rx * u[3][1] - u[3][0] * ry) / det, L3 = (u[2][0] * ry - rx * u[2][1]) / det;
    if (L2 < 0.45 || L3 < 0.45 || L2 > 2 || L3 > 2) return null;
    const P = [[0, 0]]; [1, L1, L2].forEach((L, i) => { const p = P[P.length - 1]; P.push([p[0] + L * u[i][0], p[1] + L * u[i][1]]); });
    return P;
  }
  /** polygon (screen) with angle labels at each vertex */
  function polyAngles(d, S, labels) {
    d.poly(S, { fill: FILL });
    S.forEach((V, i) => { if (labels[i]) markAngle(d, V, S[(i + S.length - 1) % S.length], S[(i + 1) % S.length], labels[i], { r: 2.6, wide: labels[i].length > 3 }); });
  }
  /** centre of the label that markAngle puts on the angle PVQ */
  function angPos(V, P, Q) {
    let a = dir(V, P), b = dir(V, Q), sw = ((b - a) % 360 + 360) % 360;
    if (sw > 180) { [a, b] = [b, a]; sw = 360 - sw; }
    return at(V, a + sw / 2, clamp(3.6 / Math.sin(rad(Math.min(sw, 150) / 2)), 5.5, 11));
  }
  /** would any two angle labels (about 6 mm × 3 mm) run into each other? */
  const clash = (pts) => pts.some((p, i) => pts.some((q, j) => j > i && Math.abs(p[0] - q[0]) < 6.5 && Math.abs(p[1] - q[1]) < 3.2));
  /** a single angle of size A at V, first arm in direction a0 */
  function oneAngle(d, V, a0, A, L, text, o = {}) {
    const P = at(V, a0, L), Q = at(V, a0 + A, L);
    d.line(V[0], V[1], P[0], P[1]); d.line(V[0], V[1], Q[0], Q[1]);
    mark(d, V, a0, A, text, Object.assign({ r: 3, square: true }, o));
    return [P, Q];
  }

  /* ---------- 5.13.01 compass ---------- */
  const PTS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const FULL = { N: 'north', NE: 'north-east', E: 'east', SE: 'south-east', S: 'south', SW: 'south-west', W: 'west', NW: 'north-west' };
  const turnTo = (i, deg45, cw) => (i + (cw ? 1 : -1) * deg45 + 800) % 8;
  const steps = (i, k, cw) => { const out = []; for (let s = 1; s <= k; s++) out.push(FULL[PTS[turnTo(i, s, cw)]]); return out.join(' → '); };
  const TURN = { 2: 'a quarter turn', 4: 'a half turn', 6: 'a three-quarter turn' };
  const stp = (k) => k + (k === 1 ? ' step' : ' steps');
  function compass(d, cx, cy, R) {
    d.circle(cx, cy, 0.8, { fill: [20, 24, 33] });
    PTS.forEach((p, i) => {
      const a = 90 - 45 * i, main = i % 2 === 0, L = main ? R : R * 0.62;
      const e = at([cx, cy], a, L);
      d.line(cx, cy, e[0], e[1], { w: main ? 0.45 : 0.3 });
      const t = at([cx, cy], a, L + (main ? 2.8 : 3.4));
      lab(d, main ? '**' + p + '**' : p, t[0], t[1], { size: main ? 8 : 6.5 });
    });
  }

  topic('5.13.01', {
    title: 'Compass points and turns',
    notes: [
      'Clockwise order: **N, NE, E, SE, S, SW, W, NW** (Never Eat Shredded Wheat).',
      '**Clockwise** is the way clock hands turn. **Anticlockwise** is the other way.',
      'Neighbouring points of the 8 are **45°** apart. N to E is 90°.',
      '{1|4} turn = 90°,  {1|2} turn = 180°,  {3|4} turn = 270°,  full turn = 360°',
    ],
    example: { q: 'You are facing west. You turn 135° clockwise. Which direction are you facing now?', steps: ['Each step between the 8 points is 45°: 135° ÷ 45° = 3 steps.', 'Clockwise from west: NW (1), N (2), NE (3).'], a: 'North-east' },
    tips: ['Clockwise from south goes to south-west, then west, **not** south-east.', 'Count the 45° steps on the compass with your finger.'],
    support: (r) => {
      const i = r.int(0, 7), k = r.pick([2, 4, 6]), cw = r.chance(0.5);
      const j = r.int(0, 3) * 2, k2 = r.pick([2, 4]), cw2 = !cw;
      const a1 = turnTo(i, k, cw), a2 = turnTo(j, k2, cw2);
      return { q: 'Use the compass to help you.', calc: false,
        parts: [
          { q: 'You face ' + FULL[PTS[i]] + ' and make ' + TURN[k] + ' ' + (cw ? 'clockwise' : 'anticlockwise') + '. Which way do you face now?', a: FULL[PTS[a1]][0].toUpperCase() + FULL[PTS[a1]].slice(1), w: [TURN[k] + ' = ' + 45 * k + '° = ' + k + ' steps of 45°', steps(i, k, cw)] },
          { q: 'You face ' + FULL[PTS[j]] + ' and turn ' + 45 * k2 + '° ' + (cw2 ? 'clockwise' : 'anticlockwise') + '. Which way do you face now?', a: FULL[PTS[a2]][0].toUpperCase() + FULL[PTS[a2]].slice(1), w: [45 * k2 + '° ÷ 45° = ' + k2 + ' steps', steps(j, k2, cw2)] },
        ],
        diagram: { w: 36, h: 36, draw: (d) => compass(d, 18, 18, 12) } };
    },
    core: (r) => {
      const i = r.int(0, 7), k = r.pick([1, 3, 5, 7]), cw = r.chance(0.5), a1 = turnTo(i, k, cw);
      let s, e; do { s = r.int(0, 7); e = r.int(0, 7); } while ((e - s + 8) % 8 === 0 || (e - s + 8) % 8 === 4);
      const c = (e - s + 8) % 8, small = c <= 4 ? c : 8 - c, sdir = c <= 4 ? 'clockwise' : 'anticlockwise';
      return { calc: false, parts: [
        { q: 'You face ' + FULL[PTS[i]] + ' and turn ' + 45 * k + '° ' + (cw ? 'clockwise' : 'anticlockwise') + '. Which way do you face now?', a: FULL[PTS[a1]][0].toUpperCase() + FULL[PTS[a1]].slice(1), w: [45 * k + '° ÷ 45° = ' + stp(k), steps(i, k, cw)] },
        { q: 'You face ' + FULL[PTS[s]] + ' and want to face ' + FULL[PTS[e]] + '. What is the smallest turn, and in which direction?', a: 45 * small + '° ' + sdir, w: ['Clockwise: ' + stp(c) + ' = ' + 45 * c + '°', 'Anticlockwise: ' + stp(8 - c) + ' = ' + 45 * (8 - c) + '°', 'The smaller one is ' + 45 * small + '° ' + sdir] },
      ] };
    },
    extend: (r) => {
      const i = r.int(0, 7), a = r.int(1, 6), b = r.not(1, 6, [a]), mid = turnTo(i, a, true), fin = turnTo(mid, b, false);
      const net = a - b, big = Math.abs(net) > 4, sm = big ? 8 - Math.abs(net) : Math.abs(net);
      const way = (cw) => (cw ? 'clockwise' : 'anticlockwise');
      // the smallest single turn: more than 180° one way is less than 180° the other way
      const single = net === 0 ? 'no turn (it faces the same way)' : sm === 4 ? '180° (clockwise or anticlockwise)' : 45 * sm + '° ' + way(big ? net < 0 : net > 0);
      const overall = net === 0 ? 45 * a + '° − ' + 45 * b + '° = 0°' : 45 * Math.max(a, b) + '° − ' + 45 * Math.min(a, b) + '° = ' + 45 * Math.abs(net) + '° ' + way(net > 0);
      let s, e; do { s = r.int(0, 7); e = r.int(0, 7); } while (s === e);
      const c = (e - s + 8) % 8;
      return { calc: false, parts: [
        { q: 'A robot faces ' + FULL[PTS[i]] + '. It turns ' + 45 * a + '° clockwise, then ' + 45 * b + '° anticlockwise. Which way does it face now? What is the smallest single turn that would do the same job?', a: FULL[PTS[fin]][0].toUpperCase() + FULL[PTS[fin]].slice(1) + '; ' + single,
          w: ['After the first turn: ' + FULL[PTS[mid]], 'After the second turn: ' + FULL[PTS[fin]], 'Overall: ' + overall].concat(big ? ['The other way round is smaller: 360° − ' + 45 * Math.abs(net) + '° = ' + 45 * sm + '° ' + way(net < 0)] : []) },
        { q: 'How many degrees is it from ' + FULL[PTS[s]] + ' to ' + FULL[PTS[e]] + ' turning clockwise? How many degrees turning anticlockwise?', a: 45 * c + '° clockwise; ' + 45 * (8 - c) + '° anticlockwise', w: ['Clockwise: ' + stp(c) + ' × 45° = ' + 45 * c + '°', 'The two turns make a full turn: 360° − ' + 45 * c + '° = ' + 45 * (8 - c) + '°'] },
      ] };
    },
  });

  /* ---------- 5.13.02 types of angle ---------- */
  const type = (a) => (a < 90 ? 'acute' : a === 90 ? 'right angle' : a < 180 ? 'obtuse' : a === 180 ? 'straight line' : 'reflex');
  const why = (a) => (a < 90 ? 'less than 90°' : a === 90 ? 'exactly 90°' : a < 180 ? 'between 90° and 180°' : 'between 180° and 360°');
  topic('5.13.02', {
    title: 'Types of angle and estimating',
    notes: [
      'An angle measures an amount of **turn**, in degrees (°).',
      '**Acute**: less than 90°.  **Right angle**: exactly 90°.',
      '**Obtuse**: between 90° and 180°.  **Reflex**: between 180° and 360°.',
      'A straight line is 180°. A full turn is 360°.',
      'The length of the lines makes **no** difference to the size of the angle.',
    ],
    example: { q: 'Put in order, smallest first, and name each type: 95°, 270°, 30°, 179°', steps: ['30° is less than 90°: acute', '95° and 179° are between 90° and 180°: obtuse', '270° is more than 180°: reflex'], a: '30° (acute), 95°, 179° (obtuse), 270° (reflex)' },
    tips: ['Long lines do **not** make a bigger angle: only the turn counts.', 'Compare with a right angle (the corner of a page) to estimate.'],
    support: (r) => {
      const A = r.shuffle([r.int(3, 8) * 10, r.int(10, 17) * 10, r.int(20, 33) * 10]);
      const a0 = A.map(() => r.int(0, 3) * 30 - 15);
      return { q: 'Write whether each angle is acute, obtuse or reflex. Then estimate the size of each angle.', calc: false, a: A.map((v, i) => 'abc'[i] + ': ' + type(v) + ', about ' + D(v)).join(';  ') + '  (accept estimates within 15°)',
        w: A.map((v, i) => 'abc'[i] + ' is ' + (v < 90 ? 'smaller than a right angle' : v < 180 ? 'bigger than a right angle but less than a straight line' : 'bigger than a straight line') + ': ' + type(v)),
        diagram: { w: 60, h: 25, draw: (d) => A.forEach((v, i) => { oneAngle(d, [10 + 20 * i, 10.5], a0[i], v, 8.5, '', { r: 3.4 }); lab(d, '**' + 'abc'[i] + '**', 10 + 20 * i, 23); }) } };
    },
    core: (r) => {
      let vals, tries = 0; do { vals = r.shuffle([r.int(5, 85), r.int(95, 175), r.int(185, 355), r.pick([90, r.int(5, 85), r.int(95, 175)])]); } while (new Set(vals).size < 4 && ++tries < 100);
      if (new Set(vals).size < 4) vals = r.shuffle([40, 90, 135, 250]);
      const sorted = vals.slice().sort((a, b) => a - b);
      const h = r.pick([1, 2, 3, 4, 5, 7, 8, 9, 10, 11]), big = 30 * h, small = Math.min(big, 360 - big);
      return { calc: false, parts: [
        { q: 'Put these angles in order, smallest first, and name each type: ' + vals.map(D).join(',  '), a: sorted.map((v) => D(v) + ' (' + type(v) + ')').join(', '), w: sorted.map((v) => D(v) + ' is ' + why(v)) },
        { q: 'What is the smaller angle between the hands of a clock at ' + h + ' o\'clock? What type of angle is it?', a: D(small) + ', ' + type(small), w: ['Each hour is 360° ÷ 12 = 30°', (h === 1 || h === 11 ? '1 hour' : (h <= 6 ? h : 12 - h) + ' hours') + ' apart: ' + (h <= 6 ? h : 12 - h) + ' × 30° = ' + D(small), D(small) + ' is ' + why(small)] },
      ] };
    },
    extend: (r) => {
      const h = r.pick([1, 2, 3, 4, 5, 7, 8, 9, 10, 11]), sm = 30 * Math.min(h, 12 - h), nm = r.name();
      const y = r.int(10, 80), dy = r.int(5, 30);
      let nm2; do { nm2 = r.name(); } while (nm2 === nm);
      return { calc: false, parts: [
        { q: 'Find the reflex angle between the hands of a clock at ' + h + ' o\'clock.', a: D(360 - sm), w: ['Smaller angle: ' + Math.min(h, 12 - h) + ' × 30° = ' + D(sm), 'Reflex angle: 360° − ' + D(sm) + ' = ' + D(360 - sm)] },
        { q: nm + ' draws an angle of ' + D(y) + ' with lines 10 cm long. ' + nm2 + ' draws an angle of ' + D(y + dy) + ' with lines 3 cm long. ' + nm + ' says the angle with longer lines is bigger. Is that right?', a: 'No. ' + nm2 + '\'s angle (' + D(y + dy) + ') is bigger: the length of the lines does not change the size of an angle.', w: ['Only the amount of turn counts: ' + D(y + dy) + ' > ' + D(y)] },
      ] };
    },
  });

  /* ---------- 5.13.03 measuring and naming ---------- */
  topic('5.13.03', {
    title: 'Measuring and naming angles',
    notes: [
      'Put the protractor\'s **centre cross on the vertex**. Line up the zero line with one arm.',
      'Read the scale that starts at **0** on that arm. **Estimate first**: acute or obtuse?',
      '**∠ABC** (angle ABC) is the angle at **B** (the middle letter), between BA and BC.',
      'The inner and outer readings add up to 180°. Reflex angle = 360° − the smaller angle.',
    ],
    example: { q: 'Measure ∠ABC. BC lies on 0 of the outer scale. BA passes 40 on the outer scale and 140 on the inner scale.', steps: ['∠ABC is the angle at B: put the centre cross on B.', 'Estimate: it is smaller than a right angle, so acute.', 'BC is on 0 of the outer scale, so read the outer scale: 40.'], a: '∠ABC = 40°' },
    tips: ['Reading the wrong scale gives 180° minus the right answer. Check with your estimate.', 'The middle letter is **always** the vertex.'],
    support: (r) => {
      let x; do { x = r.int(2, 17) * 10 + r.pick([0, 5]); } while (x === 90);
      const outer = r.chance(0.5);
      const [L1, L2, L3] = r.shuffle(['P', 'Q', 'R', 'X', 'Y', 'Z']).slice(0, 3);
      const kind = x < 90 ? 'acute' : 'obtuse';
      const o = outer ? x : 180 - x, inn = 180 - o;
      return { calc: false, parts: [
        { q: 'You measure ∠ABC. BC lies on 0 of the ' + (outer ? 'outer' : 'inner') + ' scale. BA passes ' + o + ' on the outer scale and ' + inn + ' on the inner scale. The angle looks ' + kind + '. What is ∠ABC?', a: D(x), w: ['BC is on 0 of the ' + (outer ? 'outer' : 'inner') + ' scale, so read the ' + (outer ? 'outer' : 'inner') + ' scale: ' + x, 'Check: ' + D(x) + ' is ' + kind + ' ✓'] },
        { q: 'In triangle ' + L1 + L2 + L3 + ', which letter is the vertex of ∠' + L2 + L3 + L1 + '?', a: L3, w: ['The middle letter is the vertex.'] },
      ] };
    },
    core: (r) => {
      let A, B; do { A = r.int(7, 18) * 5; B = r.int(7, 18) * 5; } while (180 - A - B < 35 || Math.abs(A - B) < 10);
      const C = 180 - A - B, names = r.shuffle(['A', 'B', 'C', 'P', 'Q', 'R']).slice(0, 3);
      const T = triPts(A, B), Sf = fit([T], 58, 38, 4), S = T.map(Sf);
      return { q: 'Use a protractor. Measure the angles of this triangle as accurately as you can.', calc: false,
        parts: [
          { q: 'Measure ∠' + names[2] + names[0] + names[1] + '.', a: D(A) + ' (accept ' + (A - 2) + '° to ' + (A + 2) + '°)', w: ['The vertex is ' + names[0] + ' (the middle letter).', 'Centre on ' + names[0] + ', zero line along ' + names[0] + names[1] + ', read the scale starting at 0.'] },
          { q: 'Measure the angle at ' + names[1] + ' and write its name using three letters.', a: '∠' + names[0] + names[1] + names[2] + ' (or ∠' + names[2] + names[1] + names[0] + ') = ' + D(B) + ' (± 2°)', w: ['The vertex letter goes in the middle.', 'Check: ' + A + '° + ' + B + '° + ' + C + '° = 180°'] },
        ],
        diagram: { w: 58, h: 38, draw: (d) => {
          d.poly(S, { fill: FILL });
          const c = [(S[0][0] + S[1][0] + S[2][0]) / 3, (S[0][1] + S[1][1] + S[2][1]) / 3];
          S.forEach((p, i) => { const dx = p[0] - c[0], dy = p[1] - c[1], L = Math.hypot(dx, dy); lab(d, names[i], p[0] + (dx / L) * 2.6, p[1] + (dy / L) * 2.6); });
        } } };
    },
    extend: (r) => {
      const s = r.int(20, 32) * 5, R = 360 - s, a0 = r.pick([0, 180]) + r.int(-2, 2) * 5;
      const o = r.pick([30, 40, 50, 60, 70, 80, 100, 110, 120, 130, 140, 150]), x = r.chance(0.5) ? o : 180 - o, kind = x < 90 ? 'acute' : 'obtuse';
      return { q: 'Use a protractor.', calc: false,
        parts: [
          { q: 'Measure the reflex angle marked r.', a: D(R) + ' (accept ' + (R - 2) + '° to ' + (R + 2) + '°)', w: ['Measure the smaller angle: ' + D(s), 'Reflex angle = 360° − ' + D(s) + ' = ' + D(R)] },
          { q: 'A protractor on an ' + kind + ' angle shows ' + o + ' on one scale and ' + (180 - o) + ' on the other. What is the angle? Explain.', a: D(x) + ': the angle is ' + kind + ', so it must be ' + (x < 90 ? 'less' : 'more') + ' than 90°', w: [o + ' + ' + (180 - o) + ' = 180, so one reading is acute and one is obtuse.', 'Pick the one that matches the estimate.'] },
        ],
        diagram: { w: 62, h: 38, draw: (d) => {
          // arms 24 mm long (long enough to read a protractor), with the drawing centred in the box
          const P0 = at([0, 0], a0, 24), Q0 = at([0, 0], a0 + s, 24), xs = [0, P0[0], Q0[0]], ys = [0, P0[1], Q0[1]];
          const V = [31 - (Math.min(...xs) + Math.max(...xs)) / 2, 19 - (Math.min(...ys) + Math.max(...ys)) / 2];
          const P = at(V, a0, 24), Q = at(V, a0 + s, 24);
          d.line(V[0], V[1], P[0], P[1]); d.line(V[0], V[1], Q[0], Q[1]);
          mark(d, V, a0 + s, R, 'r', { r: 3.2, dist: 6 });
        } } };
    },
  });

  /** does a triangle (points in cm, first side along the bottom) fit the blank drawing box? */
  const fitsBox = (pts) => { const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]); return Math.max(...xs) - Math.min(...xs) <= 5.6 && Math.max(...ys) - Math.min(...ys) <= 4.3; };

  /* ---------- 5.13.04 drawing angles ---------- */
  topic('5.13.04', {
    title: 'Drawing angles accurately',
    notes: [
      'Draw a **base line** with a ruler and mark the **vertex** at one end.',
      'Put the protractor\'s centre on the vertex, zero line along the base line.',
      'Count up from **0**, mark a small dash at the angle, then join the vertex to the dash.',
      'For a **reflex** angle, draw 360° − the angle, then mark the outside angle with an arc.',
    ],
    example: { q: 'Explain how to draw an angle of 250°.', steps: ['A protractor only goes to 180°: 360° − 250° = 110°', 'Draw a base line, centre on the vertex, dash at 110°.', 'Join the vertex to the dash. Mark the **outside** angle (250°) with an arc.'], a: 'Draw 110°, then mark the outside angle: 110° + 250° = 360°' },
    tips: ['Decide first whether the angle should look acute or obtuse.', 'Always count up from the 0 on your base line, and leave your dash on the page.', 'Accurate means within **2°** (and lengths within 2 mm).'],
    support: (r) => {
      const a = r.int(3, 17) * 5, b = r.int(20, 34) * 5;
      return { q: 'Draw each angle in the working space with a ruler and protractor.', calc: false, parts: [
        { q: 'Draw an angle of ' + D(a) + '. Should it look smaller or bigger than a right angle?', a: 'Smaller: ' + D(a) + ' is acute. (Check your drawing with a protractor: ' + D(a) + ' ± 2°.)', w: ['Base line, centre on the vertex, count up from 0 to ' + a + ', dash, join.'] },
        { q: 'Draw an angle of ' + D(b) + '. Should it look smaller or bigger than a right angle?', a: 'Bigger: ' + D(b) + ' is obtuse. (Check your drawing: ' + D(b) + ' ± 2°.)', w: ['Count up from 0 past 90 to ' + b + ', dash, join.'] },
      ] };
    },
    core: (r) => {
      const R = r.int(37, 70) * 5, x = r.int(20, 34) * 5, nm = r.name();
      return { calc: false, parts: [
        { q: 'You need to draw a reflex angle of ' + D(R) + '. Which angle do you draw with the protractor? Draw it and mark the reflex angle.', a: D(360 - R) + ', then mark the outside angle (' + D(R) + ') with an arc', w: ['A protractor only goes to 180°.', '360° − ' + D(R) + ' = ' + D(360 - R)] },
        { q: nm + ' tried to draw ' + D(x) + ', but the angle looks smaller than a right angle. What mistake was made, and what angle was drawn?', a: 'Read the wrong scale: drew ' + D(180 - x) + ' instead', w: [D(x) + ' is obtuse, so it should be bigger than a right angle.', 'The other scale gives 180° − ' + D(x) + ' = ' + D(180 - x)] },
      ] };
    },
    extend: (r) => {
      let a, c, B, tries = 0; do { a = r.int(3, 6); c = r.int(3, 6); B = r.int(6, 24) * 5; } while (!fitsBox([[0, 0], [a, 0], [c * Math.cos(rad(B)), c * Math.sin(rad(B))]]) && ++tries < 200);
      if (tries >= 200) { a = 5; c = 4; B = 60; }
      const AC = Math.sqrt(a * a + c * c - 2 * a * c * Math.cos(rad(B)));
      const R = r.int(41, 66) * 5;
      return { calc: false, parts: [
        { q: 'Draw a line BA ' + a + ' cm long. At B, draw an angle ABC of ' + D(B) + ' with BC ' + c + ' cm long. Join A to C and measure AC.', a: 'AC ≈ ' + r1(AC) + ' cm (accept ± 0.2 cm)', w: ['Draw BA, centre the protractor on B, dash at ' + B + ', draw BC ' + c + ' cm along it, join AC.'] },
        { q: 'Draw a reflex angle of ' + D(R) + '. What should the other angle at the vertex measure?', a: D(360 - R), w: ['Draw 360° − ' + D(R) + ' = ' + D(360 - R) + ' with the protractor, then mark the outside angle.', 'Check: ' + D(R) + ' + ' + D(360 - R) + ' = 360°'] },
      ] };
    },
  });

  /* ---------- 5.13.05 constructing triangles ---------- */
  const sides = (c, A, B) => { const C = 180 - A - B; return { a: (c * Math.sin(rad(A))) / Math.sin(rad(C)), b: (c * Math.sin(rad(B))) / Math.sin(rad(C)), C }; };
  topic('5.13.05', {
    title: 'Constructing triangles',
    notes: [
      '**Sketch first**, with the measurements labelled. Then draw the base with a ruler.',
      '**Two sides and the included angle**: draw a side, measure the angle, measure the second side along it, join up.',
      '**One side and two angles**: draw the side, measure an angle at each end, extend the lines until they meet.',
      'Leave your construction lines. Check: the angles add up to **180°**.',
    ],
    example: { q: 'Construct triangle ABC with AB = 6 cm, angle A = 40° and angle B = 65°. What should angle C measure?', steps: ['Sketch, then draw AB exactly 6 cm long.', 'Measure 40° at A and 65° at B. Draw long lines until they cross at C.', 'Check: C = 180° − 40° − 65° = 75°'], a: 'Angle C should measure 75°' },
    tips: ['The **included** angle must be between the two sides you are given.', 'Draw the lines from each end long enough to cross.', 'Accurate means within **2 mm** and **2°**.'],
    support: (r) => {
      let A, B, c, t, tries = 0;
      do { A = r.int(6, 14) * 5; B = r.int(6, 14) * 5; c = r.int(3, 6); t = sides(c, A, B); } while ((A === B || !fitsBox([[0, 0], [c, 0], [t.b * Math.cos(rad(A)), t.b * Math.sin(rad(A))]])) && ++tries < 200);
      if (tries >= 200) { A = 40; B = 60; c = 5; t = sides(c, A, B); }
      return { q: 'Construct triangle ABC with AB = ' + c + ' cm, angle A = ' + D(A) + ' and angle B = ' + D(B) + '.', calc: false, parts: [
        { q: 'What should angle C measure?', a: D(t.C), w: ['180° − ' + D(A) + ' − ' + D(B) + ' = ' + D(t.C)] },
        { q: 'Measure AC on your drawing.', a: 'AC ≈ ' + r1(t.b) + ' cm (accept ± 0.2 cm)', w: ['Draw AB = ' + c + ' cm, measure ' + D(A) + ' at A and ' + D(B) + ' at B, extend until the lines meet at C.'] },
      ] };
    },
    core: (r) => {
      let p, q, A, tries = 0; do { p = r.int(3, 6); q = r.int(3, 6); A = r.int(8, 22) * 5; } while (!fitsBox([[0, 0], [p, 0], [q * Math.cos(rad(A)), q * Math.sin(rad(A))]]) && ++tries < 200);
      if (tries >= 200) { p = 5; q = 4; A = 60; }
      const BC = Math.sqrt(p * p + q * q - 2 * p * q * Math.cos(rad(A)));
      const cosB = (p * p + BC * BC - q * q) / (2 * p * BC), B = deg(Math.acos(cosB));
      return { q: 'Construct triangle ABC with AB = ' + p + ' cm, AC = ' + q + ' cm and angle BAC = ' + D(A) + '.', calc: false, parts: [
        { q: 'Measure BC on your drawing.', a: 'BC ≈ ' + r1(BC) + ' cm (accept ± 0.2 cm)', w: ['Draw AB = ' + p + ' cm. At A measure ' + D(A) + '.', 'Measure AC = ' + q + ' cm along the new line. Join B to C.'] },
        { q: 'Measure angle ABC.', a: '≈ ' + D(Math.round(B)) + ' (accept ± 2°)', w: ['Centre the protractor on B, zero line along BA.'] },
      ] };
    },
    extend: (r) => {
      let x, y; do { x = r.int(16, 22) * 5; y = r.int(14, 20) * 5; } while (x + y <= 180);
      let A, B, c, t, tries = 0;
      do { A = r.int(6, 16) * 5; B = r.int(6, 16) * 5; c = r.int(3, 6); t = sides(c, A, B); } while ((A === B || t.C >= Math.max(A, B) || t.C < 25 || !fitsBox([[0, 0], [c, 0], [t.b * Math.cos(rad(A)), t.b * Math.sin(rad(A))]])) && ++tries < 300);
      if (tries >= 300) { A = 50; B = 70; c = 5; t = sides(c, A, B); }
      const opts = [{ n: 'QR', v: t.a, ang: A, at: 'P' }, { n: 'PR', v: t.b, ang: B, at: 'Q' }, { n: 'PQ', v: c, ang: t.C, at: 'R' }].sort((u, v) => v.v - u.v);
      const L = opts[0];
      return { calc: false, parts: [
        { q: 'Can you construct a triangle with a base of 7 cm and angles of ' + D(x) + ' and ' + D(y) + ' at each end? Explain.', a: 'No: ' + D(x) + ' + ' + D(y) + ' = ' + D(x + y) + ', which is more than 180°, so the lines never meet.', w: ['The angles of a triangle add up to 180°.'] },
        { q: 'Construct triangle PQR with PQ = ' + c + ' cm, angle P = ' + D(A) + ' and angle Q = ' + D(B) + '. Measure QR and PR. Which side is the longest?', a: 'QR ≈ ' + r1(t.a) + ' cm, PR ≈ ' + r1(t.b) + ' cm (accept ± 0.2 cm); the longest is ' + L.n, w: ['Draw PQ = ' + c + ' cm, measure ' + D(A) + ' at P and ' + D(B) + ' at Q, extend until the lines meet at R.', 'Measure QR and PR, and compare them with PQ = ' + c + ' cm: ' + L.n + ' is the longest.', 'Check: angle R = 180° − ' + D(A) + ' − ' + D(B) + ' = ' + D(t.C)] },
      ] };
    },
  });

  /* ---------- 5.13.06 line, triangle, quadrilateral ---------- */
  function quadAngles(r) {
    for (let t = 0; t < 2000; t++) {
      const As = [r.int(12, 28) * 5, r.int(12, 28) * 5, r.int(12, 28) * 5];
      As.push(360 - As[0] - As[1] - As[2]);
      if (As[3] < 60 || As[3] > 140) continue;
      const P = quadPts(As, 0.7 + 0.6 * r.next());
      if (!P) continue;
      const S = P.map(fit([P], 46, 36, 6)); // as drawn: the four angle labels must not collide
      if (clash(S.map((V, i) => angPos(V, S[(i + 3) % 4], S[(i + 1) % 4])))) continue;
      return { As, P };
    }
  }
  topic('5.13.06', {
    title: 'Angles on a line, in triangles and quadrilaterals',
    notes: [
      'Angles on a **straight line** add up to **180°**.',
      'Angles in a **triangle** add up to **180°**.',
      'Angles in a **quadrilateral** add up to **360°**.',
      'Write the rule, put in the numbers, then solve it line by line. Give a reason.',
    ],
    example: { q: 'A quadrilateral has angles of 65°, 110°, 90° and a. Find a.', steps: ['65 + 110 + 90 + a = 360', '265 + a = 360', 'Take 265 from both sides: a = 95', 'Check: 65 + 110 + 90 + 95 = 360 ✓'], a: 'a = 95° (angles in a quadrilateral add up to 360°)' },
    tips: ['Triangles add up to 180°; quadrilaterals add up to 360°. Do not mix them up.', 'Diagrams marked "not drawn accurately" must be **calculated**, not measured.'],
    support: (r) => {
      const x = r.int(25, 155), p = r.int(30, 80), q = r.int(30, 150 - p);
      return { q: 'Not drawn accurately.', calc: false, parts: [
        { q: 'Find the angle marked a.', a: 'a = ' + D(180 - x), w: ['Angles on a straight line add up to 180°', '180 − ' + x + ' = ' + (180 - x)] },
        { q: 'A triangle has angles of ' + D(p) + ' and ' + D(q) + '. Find the third angle.', a: D(180 - p - q), w: ['Angles in a triangle add up to 180°', '180 − ' + p + ' − ' + q + ' = ' + (180 - p - q)] },
      ],
      diagram: { w: 50, h: 22, draw: (d) => {
        const V = [25, 17]; d.line(3, 17, 47, 17); const E = at(V, x, 15); d.line(V[0], V[1], E[0], E[1]);
        mark(d, V, 0, x, D(x), { r: 3 }); mark(d, V, x, 180 - x, 'a', { r: 4 });
      } } };
    },
    core: (r) => {
      const Q = quadAngles(r), miss = r.int(0, 3), lab4 = Q.As.map((v, i) => (i === miss ? 'a' : D(v)));
      const known = Q.As.filter((_, i) => i !== miss), ks = known.reduce((s, v) => s + v, 0);
      const top = 2 * r.int(10, 55), base = (180 - top) / 2;
      return { q: 'Not drawn accurately.', calc: false, parts: [
        { q: 'Find the angle marked a in the quadrilateral.', a: 'a = ' + D(Q.As[miss]), w: ['Angles in a quadrilateral add up to 360°', known.join(' + ') + ' + a = 360', ks + ' + a = 360', 'Take ' + ks + ' from both sides: a = ' + Q.As[miss]] },
        { q: 'An isosceles triangle has a top angle of ' + D(top) + '. The other two angles are equal. Find them.', a: D(base) + ' each', w: ['180 − ' + top + ' = ' + (180 - top), (180 - top) + ' ÷ 2 = ' + base] },
      ],
      diagram: { w: 46, h: 36, draw: (d) => { const T = fit([Q.P], 46, 36, 6); polyAngles(d, Q.P.map(T), lab4); } } };
    },
    extend: (r) => {
      // as drawn: the labels at A, b, c and the outside angle must not collide
      const crowded = (A, B) => { const T = triPts(A, B), Tf = fit([T, [[1.45, 0]]], 50, 32, 5), S = T.map(Tf), X = Tf([1.45, 0]); return clash([angPos(S[0], S[1], S[2]), angPos(S[1], S[2], S[0]), angPos(S[2], S[0], S[1]), angPos(S[1], X, S[2])]); };
      let A, B, tries = 0; do { A = r.int(35, 85); B = r.int(40, 100); } while ((A + B > 150 || crowded(A, B)) && ++tries < 300);
      if (tries >= 300) { A = 50; B = 60; }
      const e = 180 - B, C = 180 - A - B;
      const k = r.int(25, 60), m = r.int(80, 120), y = (360 - k - m) / 2;
      const ok = Number.isInteger(y);
      const m2 = ok ? m : m + 1, y2 = (360 - k - m2) / 2;
      return { q: 'Not drawn accurately.', calc: false, parts: [
        { q: 'In the triangle, the side at B is extended to make a straight line. Find angle b, then angle c.', a: 'b = ' + D(B) + ', c = ' + D(C), w: ['Angles on a straight line: b = 180 − ' + e + ' = ' + B, 'Angles in a triangle: c = 180 − ' + A + ' − ' + B + ' = ' + C] },
        { q: 'A quadrilateral has angles of ' + D(k) + ' and ' + D(m2) + '. The other two angles are equal. Find them.', a: D(y2) + ' each', w: ['Angles in a quadrilateral add up to 360°', '360 − ' + k + ' − ' + m2 + ' = ' + (360 - k - m2), (360 - k - m2) + ' ÷ 2 = ' + y2] },
      ],
      diagram: { w: 50, h: 32, draw: (d) => {
        const T = triPts(A, B), ext = [1.45, 0], Tf = fit([T, [ext]], 50, 32, 5), S = T.map(Tf), X = Tf(ext);
        d.poly(S, { fill: FILL }); d.line(S[1][0], S[1][1], X[0], X[1]);
        markAngle(d, S[0], S[1], S[2], D(A), { r: 2.6 });
        markAngle(d, S[1], S[2], S[0], 'b', { r: 2.6 });
        markAngle(d, S[2], S[0], S[1], 'c', { r: 2.6 });
        markAngle(d, S[1], X, S[2], D(e), { r: 2.2 });
        lab(d, 'A', S[0][0] - 2, S[0][1] + 1.5); lab(d, 'B', S[1][0], S[1][1] + 2.6); lab(d, 'C', S[2][0], S[2][1] - 2.4);
      } } };
    },
  });

  /* ---------- 5.13.07 point, vertically opposite ---------- */
  function rays(d, V, dirs, labels, L) {
    dirs.forEach((a) => { const E = at(V, a, L); d.line(V[0], V[1], E[0], E[1]); });
    d.circle(V[0], V[1], 0.6, { fill: [20, 24, 33] });
    dirs.forEach((a, i) => { const b = i + 1 < dirs.length ? dirs[i + 1] : dirs[0] + 360; mark(d, V, a, b - a, labels[i], { r: 2.8 + (i % 2) * 0.6, dist: 8 }); });
  }
  topic('5.13.07', {
    title: 'Angles at a point and vertically opposite angles',
    notes: [
      'Angles **around a point** add up to **360°**.',
      'When two straight lines cross, **vertically opposite** angles are **equal**.',
      'Angles next to each other on a straight line add up to **180°**.',
      'Give a **reason** for each angle you find.',
    ],
    example: { q: 'Two straight lines cross. One of the four angles is 58°. Find the other three.', steps: ['Opposite 58° is 58°: vertically opposite angles are equal.', 'Next to it: 180° − 58° = 122° (straight line).', 'Opposite 122° is 122°.', 'Check: 58 + 122 + 58 + 122 = 360 ✓'], a: '58°, 122° and 122°' },
    tips: ['Angles at a point are **not** all equal: only vertically opposite angles are always equal.', 'Check your answers add up to 360° all the way round.'],
    support: (r) => {
      const x = r.int(25, 80);
      return { q: 'Two straight lines cross. Not drawn accurately.', calc: false, parts: [
        { q: 'Find the angle marked a. Give a reason.', a: 'a = ' + D(x) + ' (vertically opposite angles are equal)', w: ['a is opposite ' + D(x) + '.'] },
        { q: 'Find the angle marked b. Give a reason.', a: 'b = ' + D(180 - x) + ' (angles on a straight line add up to 180°)', w: ['180 − ' + x + ' = ' + (180 - x)] },
      ],
      diagram: { w: 46, h: 32, draw: (d) => {
        const V = [23, 16]; d.line(3, 16, 43, 16); const Lx = Math.min(14 / Math.sin(rad(x)), 20 / Math.cos(rad(x))), P1 = at(V, x, Lx), P2 = at(V, 180 + x, Lx);
        d.line(P1[0], P1[1], P2[0], P2[1]);
        mark(d, V, 0, x, D(x), { r: 2.8 }); mark(d, V, 180, x, 'a', { r: 2.8 }); mark(d, V, x, 180 - x, 'b', { r: 2.8 });
      } } };
    },
    core: (r) => {
      const p = r.int(60, 150), q = r.int(60, 150), x = 360 - p - q;
      const e = r.not(50, 100, [90]), m = 360 - 3 * e; // not 90°, or all four angles would be equal
      const a0 = r.int(0, 60);
      return { q: 'Not drawn accurately.', calc: false, parts: [
        { q: 'Find the angle marked x.', a: 'x = ' + D(x) + ' (angles at a point add up to 360°)', w: [p + ' + ' + q + ' + x = 360', (p + q) + ' + x = 360, so x = 360 − ' + (p + q) + ' = ' + x] },
        { q: 'Four angles meet at a point. One is ' + D(m) + ' and the other three are equal. Find each of the equal angles.', a: D(e) + ' each', w: ['360 − ' + m + ' = ' + (360 - m), (360 - m) + ' ÷ 3 = ' + e] },
      ],
      diagram: { w: 46, h: 36, draw: (d) => rays(d, [23, 18], [a0, a0 + p, a0 + p + q], [D(p), D(q), 'x'], 16) } };
    },
    extend: (r) => {
      const t = r.int(60, 85), p = r.int(20, t - 20), xx = t - p, y = 180 - t;
      const kk = r.int(30, 150);
      return { q: 'Not drawn accurately.', calc: false, parts: [
        { q: 'Two straight lines cross, and another line splits one of the angles. Find x and y. Give reasons.', a: 'x = ' + D(xx) + ' (vertically opposite angles are equal, so x + ' + D(p) + ' = ' + D(t) + '); y = ' + D(y) + ' (angles on a straight line add up to 180°)', w: ['Vertically opposite the ' + D(t) + ' angle is ' + D(t) + ', so x = ' + t + ' − ' + p + ' = ' + xx, 'y is on a straight line with ' + D(t) + ': y = 180 − ' + t + ' = ' + y] },
        { q: 'Three angles meet at a point. One is a right angle and one is ' + D(kk) + '. Find the third angle.', a: D(360 - 90 - kk), w: ['360 − 90 − ' + kk + ' = ' + (360 - 90 - kk)] },
      ],
      diagram: { w: 46, h: 34, draw: (d) => {
        const V = [23, 17]; d.line(3, 17, 43, 17); const L = Math.min(15 / Math.sin(rad(t)), 20 / Math.cos(rad(t)));
        const P1 = at(V, t, L), P2 = at(V, 180 + t, L); d.line(P1[0], P1[1], P2[0], P2[1]);
        const R = at(V, p, 16); d.line(V[0], V[1], R[0], R[1]);
        mark(d, V, 0, p, D(p), { r: 3.4, dist: 9 }); mark(d, V, p, xx, 'x', { r: 2.6, dist: 7 });
        mark(d, V, t, y, 'y', { r: 2.8 }); mark(d, V, 180, t, D(t), { r: 2.8, wide: true });
      } } };
    },
  });
})();
