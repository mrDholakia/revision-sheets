/* Quick test and Spot the mistake · Year 5 · Unit 5.13 Angles */
(function () {
  const { play, maybe, fmt: F } = RS;
  const D = (v) => F.n(v) + '°', INK = [20, 24, 33], FILL = [226, 235, 250], NDA = 'Not drawn accurately. ';
  const rad = (a) => (a * Math.PI) / 180, deg = (a) => (a * 180) / Math.PI, clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  /* ---------- drawing helpers (mm, y down; angles in degrees, 0 = east, anticlockwise), as in content/y5-13.js ---------- */
  const lab = (d, s, x, y, o = {}) => d.text(s, x, y, Object.assign({ size: 9 }, o));
  const dir = (P, Q) => deg(Math.atan2(-(Q[1] - P[1]), Q[0] - P[0]));
  const at = (P, a, r) => [P[0] + r * Math.cos(rad(a)), P[1] - r * Math.sin(rad(a))];
  const far = (text, sw) => clamp((text.length > 3 ? 5.4 : 4.3) / Math.sin(rad(Math.min(sw, 150) / 2)), 7.5, 15); // how far a label sits from the corner
  function mark(d, V, a0, sw, text, o = {}) {
    if (Math.abs(sw - 90) < 0.01 && o.square) d.rightAngle(V[0], V[1], a0, a0 + 90, 3);
    else d.arc(V[0], V[1], o.r || 4, a0, a0 + sw, { color: d.col, w: 0.45 });
    if (text) { const p = at(V, a0 + sw / 2, o.dist || far(text, sw)); lab(d, text, p[0], p[1]); }
  }
  const turn = (V, P, Q) => { let a = dir(V, P), b = dir(V, Q), sw = ((b - a) % 360 + 360) % 360; if (sw > 180) { a = b; sw = 360 - sw; } return [a, sw]; };
  const markAngle = (d, V, P, Q, text, o) => { const [a, sw] = turn(V, P, Q); mark(d, V, a, sw, text, o); };
  /** fit points (maths units, y up) into a w × h box */
  function fit(all, w, h, pad) {
    const xs = all.map((p) => p[0]), ys = all.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const s = Math.min((w - 2 * pad) / (x1 - x0), (h - 2 * pad) / (y1 - y0)), ox = (w - (x1 - x0) * s) / 2, oy = (h - (y1 - y0) * s) / 2;
    return (p) => [ox + (p[0] - x0) * s, oy + (y1 - p[1]) * s];
  }
  const spin = (P, a) => P.map(([x, y]) => [x * Math.cos(rad(a)) - y * Math.sin(rad(a)), x * Math.sin(rad(a)) + y * Math.cos(rad(a))]);
  /** triangle with angle A at (0,0) and B at (1,0) */
  const triPts = (A, B) => { const b = Math.sin(rad(B)) / Math.sin(rad(180 - A - B)); return [[0, 0], [1, 0], [b * Math.cos(rad(A)), b * Math.sin(rad(A))]]; };
  /** convex quadrilateral with angles As (anticlockwise), or null */
  function quadPts(As, L1) {
    const h = [0, 180 - As[1]]; h.push(h[1] + 180 - As[2]); h.push(h[2] + 180 - As[3]);
    const u = h.map((a) => [Math.cos(rad(a)), Math.sin(rad(a))]), rx = -(u[0][0] + L1 * u[1][0]), ry = -(u[0][1] + L1 * u[1][1]), det = u[2][0] * u[3][1] - u[3][0] * u[2][1];
    if (Math.abs(det) < 1e-6) return null;
    const L2 = (rx * u[3][1] - u[3][0] * ry) / det, L3 = (u[2][0] * ry - rx * u[2][1]) / det; if (L2 < 0.5 || L3 < 0.5 || L2 > 1.8 || L3 > 1.8) return null;
    const P = [[0, 0]]; [1, L1, L2].forEach((L, i) => { const p = P[P.length - 1]; P.push([p[0] + L * u[i][0], p[1] + L * u[i][1]]); });
    return P;
  }
  const outside = (S, i, by = 3.4) => { const c = [0, 1].map((k) => S.reduce((s, p) => s + p[k], 0) / S.length), dx = S[i][0] - c[0], dy = S[i][1] - c[1], L = Math.hypot(dx, dy); return [S[i][0] + (dx / L) * by, S[i][1] + (dy / L) * by]; };
  /** do the angle labels (about 8 mm × 3.5 mm) keep clear of each other? */
  const clear = (S, labels) => { const p = S.map((V, i) => { const [a, sw] = turn(V, S[(i + S.length - 1) % S.length], S[(i + 1) % S.length]); return at(V, a + sw / 2, far(labels[i] || 'a', sw)); }); return !p.some((a, i) => p.some((b, j) => j > i && Math.abs(a[0] - b[0]) < 8.5 && Math.abs(a[1] - b[1]) < 4)); };
  /** polygon with a label at each angle ('sq' = right angle mark) and names outside the corners */
  function polygon(d, S, labels, names) {
    d.poly(S, { fill: FILL, w: 0.45 });
    S.forEach((V, i) => {
      const P = S[(i + S.length - 1) % S.length], Q = S[(i + 1) % S.length];
      if (labels[i] === 'sq') d.rightAngle(V[0], V[1], dir(V, P), dir(V, Q), 3); else if (labels[i] != null) markAngle(d, V, P, Q, labels[i]);
      if (names) { const p = outside(S, i); lab(d, names[i], p[0], p[1]); }
    });
  }
  const said = (labels) => labels.map((l) => (l === 'sq' ? 'a right angle' : l)).join(', ');
  /** a triangle diagram; labels at A, B, C or null, names optional, turned by rot */
  function triangle(A, B, labels, o = {}) {
    const S0 = spin(triPts(A, B), o.rot || 0), w = o.w || 70, h = o.h || 46, S = S0.map(fit(S0, w, h, 5));
    return { S, w, h, alt: o.alt || `A triangle${labels.some(Boolean) ? ` with angles marked ${said(labels.filter(Boolean))}` : ''}${o.names ? `. Its corners are ${o.names.join(', ')}` : ''}.`, draw: (d) => polygon(d, S, labels, o.names) };
  }
  /** one angle of A degrees on its own, arc drawn; o.arcR arc size, o.L arm length */
  function angle(A, a0, o = {}) {
    const L = o.L || 18, w = o.w || 60, h = o.h || 40, E = [[0, 0], at([0, 0], a0, L), at([0, 0], a0 + A, L)], xs = E.map((p) => p[0]), ys = E.map((p) => p[1]);
    const V = [w / 2 - (Math.min(...xs) + Math.max(...xs)) / 2, h / 2 - (Math.min(...ys) + Math.max(...ys)) / 2];
    return { w, h, alt: o.alt || 'Two lines meeting at a point, with the angle between them marked.', draw: (d) => { for (const a of [a0, a0 + A]) { const p = at(V, a, L); d.line(V[0], V[1], p[0], p[1], { w: 0.5 }); } if (o.out) mark(d, V, a0 + A, 360 - A, o.text, { r: 5 }); else mark(d, V, a0, A, o.text, { r: o.arcR || 5 }); } };
  }

  /* ---------- 5.13.01 Compass points and turns ---------- */
  const PTS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'], NAME = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
  const go = (i, k, cw) => (i + (cw ? k : -k) + 16) % 8, way = (cw) => (cw ? 'clockwise' : 'anticlockwise');
  const Cap = (s) => s[0].toUpperCase() + s.slice(1);
  const list = (i, k, cw, from = 1) => Array.from({ length: k }, (_, j) => NAME[go(i, j + from, cw)]).join(', ');
  const steps = (k) => `${k} step${k === 1 ? '' : 's'}`;
  const FRAC = { 2: ['a quarter turn', '{1|4}'], 6: ['a three-quarter turn', '{3|4}'] };
  const COMPASS = { w: 50, h: 50, alt: 'Compass with the 8 points: N at the top, then clockwise NE, E, SE, S, SW, W, NW.', draw: (d) => {
    const c = [25, 25]; d.circle(c[0], c[1], 0.8, { fill: INK });
    PTS.forEach((p, i) => { const m = i % 2 === 0, L = m ? 18 : 13, e = at(c, 90 - 45 * i, L), t = at(c, 90 - 45 * i, L + (m ? 3.5 : 4)); d.line(c[0], c[1], e[0], e[1], { w: m ? 0.5 : 0.35 }); lab(d, p, t[0], t[1], { size: m ? 10 : 8.5, bold: m }); });
  } };
  /** compass with only N marked and an arrow */
  const arrow = (i) => ({ w: 46, h: 46, alt: 'Compass with only N marked, at the top. An arrow points in one of the 8 directions.', draw: (d) => {
    const c = [23, 24]; PTS.forEach((p, j) => { const e = at(c, 90 - 45 * j, 15); d.line(c[0], c[1], e[0], e[1], { w: 0.25, color: [150, 156, 168] }); });
    lab(d, 'N', 23, 5, { size: 10, bold: true }); const a = 90 - 45 * i, e = at(c, a, 16); d.line(c[0], c[1], e[0], e[1], { w: 1, color: d.col });
    d.poly([at(e, a, 3), at(e, a + 125, 2.6), at(e, a - 125, 2.6)], { fill: d.col, color: d.col });
  } });
  play('5.13.01', {
    quick: {
      'part-of-a-turn': (r) => {
        const i = r.int(0, 7), k = r.pick([2, 6]), cw = r.chance(0.5), e = go(i, k, cw);
        return { q: `You face ${NAME[i]}. You make ${FRAC[k][0]} ${way(cw)}.\nWhich way do you face now?`, a: Cap(NAME[e]), diagram: COMPASS,
          x: [['turned-wrong-way', Cap(NAME[go(i, k, !cw)]), `This turns ${way(!cw)}. Clockwise is the way clock hands turn.`], ['counted-the-start', Cap(NAME[go(i, k - 1, cw)]), `This counts ${NAME[i]} as step 1. Start counting at the next point.`]],
          why: `${Cap(FRAC[k][0])} is ${45 * k}°, which is ${k} steps of 45°. ${Cap(way(cw))} from ${NAME[i]}: ${list(i, k, cw)}.` };
      },
      'turn-in-degrees': (r) => {
        const i = r.int(0, 7), k = r.pick([3, 5]), cw = r.chance(0.5), e = go(i, k, cw);
        return { q: `You face ${NAME[i]}. You turn ${45 * k}° ${way(cw)}.\nWhich way do you face now?`, a: Cap(NAME[e]),
          x: [['turned-wrong-way', Cap(NAME[go(i, k, !cw)]), `This turns ${way(!cw)}. Clockwise is the way clock hands turn.`], ['counted-the-start', Cap(NAME[go(i, k - 1, cw)]), `This counts ${NAME[i]} as step 1. Start counting at the next point.`]],
          why: `${45 * k}° ÷ 45° = ${steps(k)}. ${Cap(way(cw))} from ${NAME[i]}: ${list(i, k, cw)}.` };
      },
      'smallest-turn': (r) => {
        const s = r.int(0, 7), k = r.int(1, 3), cw = r.chance(0.5), e = go(s, k, cw);
        return { q: `You face ${NAME[s]}. You want to face ${NAME[e]}.\nWhat is the **smallest** turn you can make?`, a: `${45 * k}° ${way(cw)}`,
          x: [['turned-wrong-way', `${45 * k}° ${way(!cw)}`, `The size is right, but this turn ends facing ${NAME[go(s, k, !cw)]}.`], ['took-the-long-way', `${360 - 45 * k}° ${way(!cw)}`, `This does end facing ${NAME[e]}, but it is not the smallest turn.`]],
          why: `${Cap(way(cw))} it is ${steps(k)} of 45°, which is ${45 * k}°. The other way is ${360 - 45 * k}°.` };
      },
      'degrees-between': (r) => {
        const s = r.int(0, 7), k = r.pick([2, 3, 4, 5]), cw = r.chance(0.5), e = go(s, k, cw);
        return { q: `You turn ${way(cw)} from ${NAME[s]} to ${NAME[e]}.\nHow many degrees do you turn?`, a: D(45 * k), diagram: r.chance(0.5) ? COMPASS : undefined,
          x: [['counted-the-start', D(45 * (k + 1)), `This counts ${NAME[s]} as a step. Count the steps between the points.`], k === 2 ? ['one-step-is-90', '180°', 'This uses 90° for each step. The 8 points are 45° apart.'] : ['went-the-other-way', D(360 - 45 * k), `This is the turn ${way(!cw)}.`]],
          why: `It is ${steps(k)} ${way(cw)}: ${list(s, k, cw)}. ${k} × 45° = ${45 * k}°.` };
      },
      'name-the-direction': (r) => {
        const i = r.pick([1, 3, 5, 7]), [ns, ew] = NAME[i].split('-'), mirror = NAME[r.pick([(8 - i) % 8, (12 - i) % 8])], pic = r.chance(0.4), two = r.shuffle([ns, ew]);
        return Object.assign({ q: pic ? 'Which direction does the arrow show?' : `Which direction is halfway between ${two[0]} and ${two[1]}?`, a: Cap(NAME[i]),
          x: [['wrong-order', Cap(`${ew}-${ns}`), 'The right two words, but in the wrong order. North or south always comes first.'], ['wrong-diagonal', Cap(mirror), `${Cap(mirror)} is between ${mirror.split('-').join(' and ')}.`]],
          why: `It is halfway between ${ns} and ${ew}. North or south comes first, so it is ${NAME[i]}.` }, pic ? { diagram: arrow(i) } : {});
      },
    },
    spot: {
      'turned-wrong-way': (r) => {
        const i = r.int(0, 7), k = r.pick([2, 3, 5]), cw = r.chance(0.5), w = go(i, k, !cw);
        return { q: `You face ${NAME[i]} and turn ${45 * k}° ${way(cw)}. Which way do you face now?`, lines: [`${45 * k}° ÷ 45° = ${steps(k)}`, [`${Cap(way(cw))} from ${NAME[i]}: ${list(i, k, !cw)}`], `Answer: ${NAME[w]}`], got: NAME[w], a: NAME[go(i, k, cw)],
          why: `Those steps go ${way(!cw)}. Clockwise is the way clock hands turn.`, fix: [`${Cap(way(cw))} from ${NAME[i]}: ${list(i, k, cw)}`, `Answer: ${NAME[go(i, k, cw)]}`] };
      },
      'counted-the-start': (r) => {
        const i = r.int(0, 7), k = r.pick([3, 4, 5]), cw = r.chance(0.5), w = go(i, k - 1, cw);
        return { q: `You face ${NAME[i]} and turn ${45 * k}° ${way(cw)}. Which way do you face now?`, lines: [maybe(r, 'Each step is 45°'), `${45 * k}° ÷ 45° = ${steps(k)}`, [`Step 1 is ${NAME[i]}, step 2 is ${NAME[go(i, 1, cw)]}`], `Step ${k} is ${NAME[w]}, so the answer is ${NAME[w]}`], got: NAME[w], a: NAME[go(i, k, cw)],
          why: `${Cap(NAME[i])} is where you start, so it is not a step. Step 1 is the next point.`, fix: [`Step 1 is ${NAME[go(i, 1, cw)]}`, `Step ${k} is ${NAME[go(i, k, cw)]}`] };
      },
      'one-step-is-90': (r) => {
        const i = r.int(0, 7), k = r.pick([2, 4, 6]), cw = r.chance(0.5), h = k / 2, w = go(i, h, cw);
        return { q: `You face ${NAME[i]} and turn ${45 * k}° ${way(cw)}. Which way do you face now?`, lines: [['The 8 compass points are 90° apart'], `${45 * k}° ÷ 90° = ${steps(h)}`, maybe(r, `${Cap(way(cw))} from ${NAME[i]}: ${list(i, h, cw)}`), `Answer: ${NAME[w]}`], got: NAME[w], a: NAME[go(i, k, cw)],
          why: '360° ÷ 8 = 45°, so the 8 points are 45° apart. Only N, E, S and W are 90° apart.', fix: [`${45 * k}° ÷ 45° = ${steps(k)}`, `${Cap(way(cw))} from ${NAME[i]}: ${list(i, k, cw)}`, `Answer: ${NAME[go(i, k, cw)]}`] };
      },
      'not-the-smallest-turn': (r) => {
        const s = r.int(0, 7), k = r.pick([5, 6, 7]), cw = r.chance(0.5), e = go(s, k, cw);
        return { q: `You face ${NAME[s]} and want to face ${NAME[e]}. What is the smallest turn?`, lines: [`${Cap(way(cw))} from ${NAME[s]} to ${NAME[e]} is ${steps(k)}`, maybe(r, 'Each step is 45°'), `${k} × 45° = ${45 * k}°`, [`So the smallest turn is ${45 * k}° ${way(cw)}`]], got: `${45 * k}° ${way(cw)}`, a: `${360 - 45 * k}° ${way(!cw)}`,
          why: `More than 180° is never the smallest turn. Going ${way(!cw)} is shorter.`, fix: [`360° − ${45 * k}° = ${360 - 45 * k}°`, `The smallest turn is ${360 - 45 * k}° ${way(!cw)}`] };
      },
      'quarter-is-one-step': (r) => {
        const i = r.int(0, 7), k = r.pick([2, 6]), cw = r.chance(0.5), h = k / 2, w = go(i, h, cw);
        return { q: `You face ${NAME[i]} and make ${FRAC[k][0]} ${way(cw)}. Which way do you face now?`, diagram: COMPASS, lines: [maybe(r, `Start at ${NAME[i]}`), [`${Cap(FRAC[k][0])} is ${steps(h)} round the compass`], `${Cap(way(cw))} from ${NAME[i]}: ${list(i, h, cw)}`, `Answer: ${NAME[w]}`], got: NAME[w], a: NAME[go(i, k, cw)],
          why: `There are 8 steps in a full turn, so a quarter turn is 2 steps.`, fix: [`${Cap(FRAC[k][0])} is ${steps(k)}`, `${Cap(way(cw))} from ${NAME[i]}: ${list(i, k, cw)}`, `Answer: ${NAME[go(i, k, cw)]}`] };
      },
    },
  });

  /* ---------- 5.13.02 Types of angle and estimating ---------- */
  const type = (a) => (a < 90 ? 'acute' : a < 180 ? 'obtuse' : 'reflex');
  const MEANS = { acute: 'less than 90°', obtuse: 'between 90° and 180°', reflex: 'between 180° and 360°' };
  /** an angle to look at: reflex angles are drawn as the outside of the smaller one */
  const look = (v, a0, o = {}) => (v > 180 ? angle(360 - v, a0, Object.assign({ out: true }, o)) : angle(v, a0, o));
  const clock = (h) => ({ w: 40, h: 40, alt: `Clock face showing ${h} o’clock.`, draw: (d) => {
    const c = [20, 20]; d.circle(20, 20, 18.5, { w: 0.5 }); d.circle(20, 20, 0.8, { fill: INK });
    for (let i = 1; i <= 12; i++) { const a = 90 - 30 * i, p = at(c, a, 18.5), q = at(c, a, 17), t = at(c, a, 14.4); d.line(p[0], p[1], q[0], q[1]); lab(d, String(i), t[0], t[1], { size: 8 }); }
    const m = at(c, 90, 12), s = at(c, 90 - 30 * h, 8); d.line(20, 20, m[0], m[1], { w: 0.7, color: d.col }); d.line(20, 20, s[0], s[1], { w: 1.2, color: d.col });
  } });
  const apart = (h) => Math.min(h, 12 - h), hours = (k) => `${k} hour${k === 1 ? '' : 's'}`;
  play('5.13.02', {
    quick: {
      'name-the-type': (r) => {
        const v = r.pick([r.int(3, 7) * 10, r.int(11, 16) * 10, r.int(20, 32) * 10]), t = type(v), all = ['acute', 'obtuse', 'reflex'].filter((x) => x !== t);
        const note = (x) => (x === 'reflex' ? 'The marked angle is less than a straight line. Reflex angles are more than 180°.' : t === 'reflex' ? (x === type(360 - v) ? `The angle on the other side is ${x}. Look at the side where the arc is.` : `${Cap(x)} angles are ${MEANS[x]}. This angle is more than a straight line.`) : x === 'acute' ? 'Acute angles are smaller than a right angle. This one is bigger.' : 'Obtuse angles are bigger than a right angle. This one is smaller.');
        return { q: 'What type of angle is marked?', a: Cap(t), diagram: look(v, r.int(0, 11) * 30 + 10), x: all.map((x) => [`chose-${x}`, Cap(x), note(x)]),
          why: `${Cap(t)} angles are ${MEANS[t]}. ${t === 'acute' ? 'This one is smaller than a right angle.' : t === 'obtuse' ? 'This one is more than a right angle but less than a straight line.' : 'This one is more than a straight line.'}` };
      },
      'choose-the-size': (r) => {
        const A = r.int(76, 89), O = r.pick([r.int(91, 104), r.int(166, 179)]), R = r.int(181, 200), v = { acute: A, obtuse: O, reflex: R }, t = r.pick(['obtuse', 'obtuse', 'reflex', 'acute']), rest = ['acute', 'obtuse', 'reflex'].filter((x) => x !== t);
        const [n1, n2] = rest.map((x) => [`chose-${x}`, D(v[x]), `${D(v[x])} is ${MEANS[x]}, so it is ${x}.`]);
        return { q: `Which of these is ${t === 'reflex' ? 'a' : 'an'} **${t}** angle?`, a: D(v[t]), x: [n1, n2], why: `${Cap(t)} angles are ${MEANS[t]}.` };
      },
      'estimate': (r) => {
        const v = r.pick([r.int(3, 6) * 10, r.int(12, 15) * 10, r.int(21, 24) * 10, r.int(30, 33) * 10]), t = type(v), s = v > 180 ? 360 - v : v;
        const x = v > 180 ? [['measured-the-other-side', D(360 - v), 'This is the angle on the other side. Look at where the arc is.'], ['wrong-side-of-straight', D(s < 90 ? 180 - s : 180 - s), `The marked angle is more than a straight line, so it is more than 180°.`]]
          : [['wrong-side-of-right-angle', D(180 - v), `The angle is ${v < 90 ? 'smaller' : 'bigger'} than a right angle, so it must be ${v < 90 ? 'less' : 'more'} than 90°.`], ['measured-the-other-side', D(360 - v), 'This is the angle on the other side. Look at where the arc is.']];
        return { q: 'Which is the best estimate for the marked angle?', a: D(v), x, diagram: look(v, r.int(0, 11) * 30 + 10),
          why: v < 90 ? `It is smaller than a right angle, so it is less than 90°. ${D(v)} fits.` : v < 180 ? `It is between a right angle and a straight line, so it is between 90° and 180°. ${D(v)} fits.` : `It is more than a straight line, so it is more than 180°. ${D(v)} fits.` };
      },
      'biggest-angle': (r) => {
        const big = r.pick([70, 80, 100, 110, 120]), long = big - r.pick([35, 40]), arc = big - r.pick([20, 25]), a = () => r.pick([0, 15, 30, 150, 170, 200]);
        const p = (A, L, R) => angle(A, a(), { L, arcR: R, w: 40, h: 34, alt: 'An angle' });
        return { q: 'Which is the **biggest** angle?', a: 'the angle with short lines', form: true,
          x: [['longer-lines-bigger-angle', 'the angle with long lines', 'The lines are longer, but there is less turn between them. The length does not matter.'], ['bigger-arc-bigger-angle', 'the angle with a wide arc', 'The arc is drawn further out, but there is less turn between the lines.']],
          pics: [p(big, 11, 3.5), p(long, 21, 3.5), p(arc, 14, 9)], why: 'Only the amount of turn counts. The length of the lines and the size of the arc make no difference.' };
      },
      'clock-hands': (r) => {
        const h = r.pick([1, 2, 3, 4, 5, 7, 8, 9, 10, 11]), k = apart(h);
        return { q: `What is the smaller angle between the hands at ${h} o’clock?`, a: D(30 * k), diagram: clock(h),
          x: [['used-minutes', D(5 * k), `This uses 5 for each number. That works for minutes, not for degrees.`], ['counted-numbers-not-gaps', D(30 * (k + 1)), `This is one gap too many. Count the gaps between the hands, not the numbers.`]],
          why: `Each hour is 360° ÷ 12 = 30°. The hands are ${hours(k)} apart: ${k} × 30° = ${30 * k}°.` };
      },
    },
    spot: {
      'everything-over-90-is-obtuse': (r) => {
        const v = r.int(37, 69) * 5 + r.int(0, 4);
        return { q: `What type of angle is ${D(v)}?`, lines: [maybe(r, `A right angle is 90°`), `${D(v)} is more than 90°`, ['All angles bigger than 90° are obtuse'], `So ${D(v)} is obtuse`], got: 'obtuse', a: 'reflex',
          why: 'Obtuse angles stop at 180°. Angles between 180° and 360° are reflex.', fix: [`${D(v)} is between 180° and 360°`, `So ${D(v)} is reflex`] };
      },
      'longer-lines-bigger-angle': (r) => {
        const A = r.pick([70, 80, 100, 110, 120]), B = A - r.pick([30, 35, 40]), a0 = r.pick([0, 10, 20]), b0 = r.pick([0, 10, 20]), [pa, pb] = [angle(A, a0, { L: 12, w: 36, h: 38 }), angle(B, b0, { L: 24, w: 48, h: 38 })];
        const move = (d, k) => Object.assign({}, d, { line: (x, y, X, Y, o) => d.line(x + k, y, X + k, Y, o), arc: (x, y, ...m) => d.arc(x + k, y, ...m) });
        return { q: 'Which angle is bigger, p or q?', diagram: { w: 84, h: 46, alt: 'Two angles, p and q. Angle p has short lines and angle q has long lines.', draw: (d) => { pa.draw(d); lab(d, 'p', 18, 42.5, { size: 10, bold: true }); pb.draw(move(d, 36)); lab(d, 'q', 60, 42.5, { size: 10, bold: true }); } },
          lines: [maybe(r, 'Compare the two drawings'), 'Angle q has longer lines than angle p', ['Longer lines make a bigger angle'], 'Answer: angle q'], got: 'angle q', a: 'angle p',
          why: 'The length of the lines makes no difference. Only the amount of turn counts.', fix: ['There is more turn between the lines of p', 'Answer: angle p'] };
      },
      'five-degrees-an-hour': (r) => {
        const h = r.pick([1, 2, 3, 4, 5, 7, 8, 9, 10, 11]), k = apart(h);
        return { q: `What is the smaller angle between the hands at ${h} o’clock?`, diagram: clock(h), lines: [maybe(r, `The hands are ${hours(k)} apart`), ['Each hour on the clock is an angle of 5°'], `${k} × 5° = ${5 * k}°`, `Answer: ${D(5 * k)}`], got: D(5 * k), a: D(30 * k),
          why: 'Each number is 5 minutes, not 5 degrees. A full turn is 360° and there are 12 hours.', fix: ['Each hour is 360° ÷ 12 = 30°', `${k} × 30° = ${30 * k}°`, `Answer: ${D(30 * k)}`] };
      },
      'reflex-from-180': (r) => {
        const h = r.pick([1, 2, 4, 5, 7, 8, 10, 11]), k = apart(h), s = 30 * k;
        return { q: `What is the **reflex** angle between the hands at ${h} o’clock?`, diagram: clock(h), lines: [`The hands are ${hours(k)} apart`, `Smaller angle: ${k} × 30° = ${s}°`, ['The two angles between the hands add up to 180°'], `180° − ${s}° = ${180 - s}°`], got: D(180 - s), a: D(360 - s),
          why: 'The two angles make a full turn, so they add up to 360°. A reflex angle must be more than 180°.', fix: ['The two angles add up to 360°', `360° − ${s}° = ${360 - s}°`] };
      },
      'obtuse-too-big': (r) => {
        const a = r.int(20, 89), o = r.int(95, 175), x = r.int(181, 250), it = r.shuffle([a, o, x]);
        return { q: `Which of these angles are obtuse?   ${it.map(D).join(',   ')}`, lines: [`${D(a)} is less than 90°, so it is not obtuse`, maybe(r, `${D(o)} is more than 90°, so it could be obtuse`), [`${D(o)} and ${D(x)} are both between 90° and 180°`], `Answer: ${D(o)} and ${D(x)}`], got: `${D(o)} and ${D(x)}`, a: `only ${D(o)}`,
          why: `${D(x)} is more than 180°, so it is a reflex angle.`, fix: [`${D(x)} is more than 180°, so it is reflex`, `Answer: only ${D(o)}`] };
      },
    },
  });

  /* ---------- 5.13.03 Measuring and naming angles ---------- */
  /** protractor: outer scale starts on the left, inner scale on the right. Arms at directions a and b. */
  const protractor = (a, b, names, alt) => ({ w: 94, h: 52, alt, draw: (d) => {
    const c = [47, 47], R = 41, tick = (g, r0, r1, w) => { const p = at(c, g, r0), q = at(c, g, r1); d.line(p[0], p[1], q[0], q[1], { w }); };
    d.arc(c[0], c[1], R, 0, 180, { w: 0.4 }); d.line(c[0] - R, c[1], c[0] + R, c[1], { w: 0.25 });
    for (let g = 0; g <= 180; g += 5) tick(g, R, R - (g % 10 ? 1.4 : 2.4), 0.25);
    for (let g = 0; g <= 180; g += 10) { const s = g === 0 ? 3.6 : g === 180 ? 176.4 : g, p = at(c, s, 36.2), q = at(c, s, 29.8); lab(d, String(180 - g), p[0], p[1], { size: 7.5 }); lab(d, String(g), q[0], q[1], { size: 7.5, color: [90, 98, 114] }); }
    for (const [g, nm] of [[a, names[0]], [b, names[2]]]) { const e = at(c, g, 42.5), t = at(c, g, 45.3); d.line(c[0], c[1], e[0], e[1], { w: 0.6, color: d.col }); lab(d, nm, t[0], t[1], { size: 9.5, bold: true }); }
    d.circle(c[0], c[1], 0.8, { fill: d.col, color: d.col }); lab(d, names[1], c[0], c[1] + 3.6, { size: 9.5, bold: true }); mark(d, c, Math.min(a, b), Math.abs(a - b), '', { r: 7 });
  } });
  const XS = [25, 35, 45, 55, 65, 75, 105, 115, 125, 135, 145, 155], SETS = [['A', 'B', 'C'], ['P', 'Q', 'R'], ['X', 'Y', 'Z'], ['D', 'E', 'F'], ['L', 'M', 'N']];
  const PALT = (n) => `A protractor with its centre on ${n[1]}. One arm lies along the zero line and the other arm points up to the scales. The outer scale goes from 0 on the left to 180 on the right. The inner scale goes from 0 on the right to 180 on the left.`;
  /** angle x measured from the right (inner scale) or from the left (outer scale) */
  const measured = (r) => { const x = r.pick(XS), n = r.pick(SETS), inner = r.chance(0.5), free = inner ? x : 180 - x; return { x, n, scale: inner ? 'inner' : 'outer', other: inner ? 'outer' : 'inner', name: `∠${n.join('')}`, pic: protractor(free, inner ? 0 : 180, n, PALT(n)) }; };
  const namedTri = (r, o) => { for (;;) { const A = r.int(8, 17) * 5, B = r.int(8, 17) * 5, C = 180 - A - B; if (C < 40 || new Set([A, B, C]).size < 3) continue; const N = r.shuffle(r.pick(SETS)); return { A: [A, B, C], N, T: triangle(A, B, o(A, B, C), { names: N, rot: r.pick([0, 20, 160, 200, 340]) }) }; } };
  play('5.13.03', {
    quick: {
      'read-the-protractor': (r) => {
        const m = measured(r), up = Math.ceil(m.x / 10) * 10;
        return { q: `What is the size of ${m.name}?`, a: D(m.x), diagram: m.pic,
          x: [['read-the-wrong-scale', D(180 - m.x), `This reads the ${m.other} scale. ${m.n[1]}${m.n[2]} is on 0 of the ${m.scale} scale, so read that one.`], ['counted-the-wrong-way', D(r.chance(0.5) ? up + 5 : up - 15), `The arm is between ${up - 10} and ${up}, so the angle must be between them too.`]],
          why: `${m.n[1]}${m.n[2]} is on 0 of the ${m.scale} scale. Count up from 0 on that scale: halfway between ${up - 10} and ${up} is ${m.x}.` };
      },
      'name-the-angle': (r) => {
        const v = r.int(0, 2), t = namedTri(r, () => [0, 1, 2].map((i) => (i === v ? '' : null))), N = t.N, [p, q] = r.shuffle([0, 1, 2].filter((i) => i !== v));
        return { q: 'What is the name of the marked angle?', a: `∠${N[p]}${N[v]}${N[q]}`, diagram: Object.assign(t.T, { alt: `Triangle with corners ${N.join(', ')}. The angle at ${N[v]} is marked.` }),
          x: [['vertex-first', `∠${N[v]}${N[p]}${N[q]}`, `The middle letter here is ${N[p]}, so this names the angle at ${N[p]}.`], ['vertex-last', `∠${N[p]}${N[q]}${N[v]}`, `The middle letter here is ${N[q]}, so this names the angle at ${N[q]}.`]],
          why: `The angle is at ${N[v]}, so ${N[v]} goes in the middle.` };
      },
      'where-is-the-angle': (r) => {
        const N = r.shuffle(r.pick(SETS)), S = N.slice().sort().join('');
        return { q: `In triangle ${S}, you want to measure ∠${N.join('')}.\nWhere do you put the centre cross of the protractor?`, a: `On ${N[1]}`,
          x: [['used-first-letter', `On ${N[0]}`, `${N[0]} is the first letter. The angle is at the middle letter.`], ['used-last-letter', `On ${N[2]}`, `${N[2]} is the last letter. The angle is at the middle letter.`]],
          why: `The middle letter is the vertex, so ∠${N.join('')} is at ${N[1]}. The centre cross goes on the vertex.` };
      },
      'where-is-the-zero-line': (r) => {
        const t = namedTri(r, () => [null, null, null]), N = r.shuffle(t.N), arm = r.pick([0, 2]);
        const rot = r.pick([25, 35, 145, 155, 205, 215, 325, 335]), tri = triangle(t.A[0], t.A[1], [null, null, null], { names: t.N, rot });
        if ([rot, rot + t.A[0], rot - t.A[1]].some((a) => { const m = ((a % 180) + 180) % 180; return m < 15 || m > 165; })) return null; // no side may be level
        return { q: `You want to measure ∠${N.join('')}. The centre cross is on ${N[1]}.\nWhere can the zero line go?`, a: `Along ${N[1]}${N[arm]}`, diagram: tri,
          x: [['used-the-opposite-side', `Along ${N[0]}${N[2]}`, `${N[0]}${N[2]} is not an arm of this angle. It does not touch ${N[1]}.`], ['kept-it-level', 'Level with the page', 'You may need to turn the protractor. The zero line must lie on an arm of the angle.']],
          why: `The arms of ∠${N.join('')} are ${N[1]}${N[0]} and ${N[1]}${N[2]}. The zero line goes along one of them.` };
      },
      'reflex-angle': (r) => {
        const s = r.pick([r.int(8, 16), r.int(20, 32)]) * 5;
        return { q: `The smaller angle measures ${s}°. What is the size of the **reflex** angle marked r?`, a: D(360 - s), diagram: angle(s, r.pick([0, 20, 160, 200, 300]), { out: true, text: 'r', w: 60, h: 44, alt: 'Two lines meeting at a point. The outside angle is marked r.' }),
          x: [['took-from-180', D(180 - s), 'This takes the angle from 180°. The two angles make a full turn, so use 360°.'], ['added-180', D(180 + s), `This adds 180° and ${s}°. The two angles must add up to 360°.`]],
          why: `The two angles make a full turn: 360° − ${s}° = ${360 - s}°.` };
      },
    },
    spot: {
      'read-the-wrong-scale': (r) => {
        const m = measured(r);
        return { q: `Measure ${m.name}.`, diagram: m.pic, lines: [maybe(r, `The centre cross is on ${m.n[1]}`), `${m.n[1]}${m.n[2]} lies on 0 of the ${m.scale} scale`, [`So the ${m.other} scale is the one to read`], `${m.name} = ${D(180 - m.x)}`], got: D(180 - m.x), a: D(m.x),
          why: `Read the scale that starts at 0 on your arm. That is the ${m.scale} scale.`, fix: [`Read the ${m.scale} scale`, `${m.name} = ${D(m.x)}`] };
      },
      'wrong-vertex': (r) => {
        const t = namedTri(r, (a, b, c) => [D(a), D(b), D(c)]), N = r.shuffle(t.N), v = (l) => t.A[t.N.indexOf(l)], w = r.pick([0, 2]);
        if (!clear(t.T.S, t.A.map(D))) return null;
        return { q: `What is the size of ∠${N.join('')}?`, diagram: t.T, lines: [[`The ${w ? 'last' : 'first'} letter is ${N[w]}, so the angle is at ${N[w]}`], maybe(r, `Look at the corner marked ${N[w]}`), `The angle at ${N[w]} is ${D(v(N[w]))}`, `∠${N.join('')} = ${D(v(N[w]))}`], got: D(v(N[w])), a: D(v(N[1])),
          why: `The middle letter is always the vertex. ∠${N.join('')} is at ${N[1]}.`, fix: [`The middle letter is ${N[1]}`, `∠${N.join('')} = ${D(v(N[1]))}`] };
      },
      'reflex-from-180': (r) => {
        const s = r.int(20, 32) * 5;
        return { q: 'Find the reflex angle marked r.', diagram: angle(s, r.pick([0, 20, 160, 200, 300]), { out: true, text: 'r', w: 60, h: 44, alt: 'Two lines meeting at a point. The outside angle is marked r.' }), lines: [`The smaller angle measures ${s}°`, [`${s}° and r add up to 180°`], maybe(r, `r = 180° − ${s}°`), `r = ${180 - s}°`], got: D(180 - s), a: D(360 - s),
          why: 'The two angles make a full turn, so they add up to 360°. A reflex angle must be more than 180°.', fix: [`${s}° and r add up to 360°`, `r = 360° − ${s}° = ${360 - s}°`] };
      },
      'ignored-the-estimate': (r) => {
        const x = r.pick(XS), k = type(x), o = Math.min(x, 180 - x), nm = r.pick(SETS).join('');
        return { q: `Measure ∠${nm}. The protractor shows ${o} on one scale and ${180 - o} on the other.`, diagram: angle(x, r.pick([0, 0, 180 - x]), { w: 60, h: 34, L: 22, alt: 'The angle to be measured, drawn to scale.' }), lines: [`The angle looks ${x < 90 ? 'smaller' : 'bigger'} than a right angle`, maybe(r, `So it is ${k}`), `The two readings are ${o} and ${180 - o}`, [`So ∠${nm} = ${D(180 - x)}`]], got: D(180 - x), a: D(x),
          why: `${D(180 - x)} is ${type(180 - x)}, but the angle looks ${k}. That is the wrong scale.`, fix: [`The angle is ${k}, so it is ${x < 90 ? 'less' : 'more'} than 90°`, `∠${nm} = ${D(x)}`] };
      },
      'arm-not-on-zero': (r) => {
        const s = r.pick([10, 20, 30]) + 5, x = r.int(3, 9) * 10, e = s + x, n = r.pick(SETS), nm = `∠${n.join('')}`;
        return { q: `The arm ${n[1]}${n[2]} is not on 0. What is the size of ${nm}?`, diagram: protractor(e, s, n, `A protractor with its centre on ${n[1]}. On the inner scale, one arm is at ${s} and the other arm is at ${e}.`), lines: [`On the inner scale, ${n[1]}${n[2]} is at ${s}`, `On the inner scale, ${n[1]}${n[0]} is at ${e}`, [`So ${nm} = ${e}°`]], got: D(e), a: D(x),
          why: `${e}° is the angle from 0, but this angle starts at ${s}.`, fix: [`${e} − ${s} = ${x}`, `So ${nm} = ${x}°`] };
      },
    },
  });

  /* ---------- 5.13.04 Drawing angles accurately ---------- */
  const small = (A, a0, out) => angle(A, a0, { L: 15, w: 40, h: 32, arcR: 4, out, alt: 'An angle with an arc marked' });
  const LINES = [['A', 'B'], ['P', 'Q'], ['X', 'Y'], ['C', 'D'], ['R', 'S']];
  play('5.13.04', {
    quick: {
      'reflex-with-a-protractor': (r) => {
        const R = r.int(38, 66) * 5; if (R === 270) return null;
        return { q: `You want to draw a reflex angle of ${R}°.\nWhich angle do you draw first, so that the **outside** angle is ${R}°?`, a: D(360 - R),
          x: [['took-away-180', D(R - 180), `This is ${R}° − 180°. The two angles must make a full turn of 360°.`], ['drew-the-reflex-angle', D(R), 'A protractor only goes up to 180°.']],
          why: `360° − ${R}° = ${360 - R}°. Draw ${360 - R}°, then mark the outside angle with an arc.` };
      },
      'how-it-should-look': (r) => {
        const x = r.pick([r.int(5, 16) * 5, r.int(20, 34) * 5]), ac = x < 90;
        return { q: `You are going to draw an angle of ${x}°. How should it look?`, a: ac ? 'Smaller than a right angle' : 'Between a right angle and a straight line',
          x: [ac ? ['thought-obtuse', 'Between a right angle and a straight line', `Those angles are between 90° and 180°. ${x}° is less than 90°.`] : ['thought-acute', 'Smaller than a right angle', `Those angles are less than 90°. ${x}° is more than 90°.`], ['thought-reflex', 'Bigger than a straight line', `Those angles are more than 180°. ${x}° is less than 180°.`]],
          why: `${x}° is ${ac ? 'less than 90°, so it is acute' : 'between 90° and 180°, so it is obtuse'}. Decide this first, then check your drawing.` };
      },
      'which-drawing': (r) => {
        const x = r.pick([30, 40, 50, 60, 120, 130, 140, 150]), a0 = () => r.pick([0, 0, 10, 180 - x]);
        return { q: `Which drawing shows an angle of ${x}°?`, a: `an angle of ${x}°`, form: true, pics: [small(x, a0()), small(180 - x, r.pick([0, 10])), small(x, a0(), true)],
          x: [['used-the-wrong-scale', `an angle of ${180 - x}°`, `This is ${180 - x}°, which is what you get from the wrong scale. ${x}° is ${x < 90 ? 'smaller' : 'bigger'} than a right angle.`], ['marked-the-wrong-side', `an angle of ${360 - x}°`, `The arc is on the outside, so the marked angle is ${360 - x}°.`]],
          why: `${x}° is ${type(x)}, so it is ${x < 90 ? 'smaller than a right angle' : 'between a right angle and a straight line'}, and the arc goes inside.` };
      },
      'wrong-scale-drawn': (r) => {
        const x = r.int(20, 34) * 5 + r.pick([0, 2, 4]), nm = r.name(); if (x === 135) return null;
        return { q: `${nm} tried to draw ${x}° but used the wrong scale. What size is the angle that ${nm} drew?`, a: D(180 - x),
          x: [['took-away-90', D(x - 90), `This is ${x}° − 90°. The two scales add up to 180°.`], ['took-from-360', D(360 - x), 'This takes the angle from 360°. The two scales add up to 180°.']],
          why: `The two scales always add up to 180°. 180° − ${x}° = ${180 - x}°. It looks smaller than a right angle, so it cannot be ${x}°.` };
      },
      'where-the-centre-goes': (r) => {
        const L = r.pick(LINES), [v, o] = r.shuffle(L), x = r.int(4, 32) * 5; if (x === 90) return null;
        return { q: `You have drawn the line ${L.join('')}. You want an angle of ${x}° at ${v}.\nWhere do you put the centre of the protractor?`, a: `On ${v}`,
          x: [['used-the-other-end', `On ${o}`, `That draws the angle at ${o}, not at ${v}.`], ['used-the-middle', `Halfway along ${L.join('')}`, `The centre must be on the vertex, and that is ${v}.`]],
          why: `The angle is at ${v}, so ${v} is the vertex. The centre goes on the vertex and the zero line goes along ${L.join('')}.` };
      },
    },
    spot: {
      'used-the-wrong-scale': (r) => {
        const x = r.int(5, 34) * 5, s = r.shuffle(['inner', 'outer']); if (x > 80 && x < 100) return null;
        return { q: `Draw an angle of ${x}° accurately.`, lines: [maybe(r, 'Put the centre of the protractor on the vertex'), `The base line is on 0 of the ${s[0]} scale`, [`So the dash goes at ${x} on the ${s[1]} scale`], `Join up. My drawing measures ${180 - x}°`], got: D(180 - x), a: D(x),
          why: `Count up from the 0 on the base line. That 0 is on the ${s[0]} scale.`, fix: [`The dash goes at ${x} on the ${s[0]} scale`, `Join up. The drawing measures ${x}°`] };
      },
      'reflex-minus-180': (r) => {
        const R = r.int(38, 66) * 5; if (R === 270) return null;
        return { q: `Which angle do you draw inside, so that the outside angle is ${R}°?`, lines: [maybe(r, 'A protractor only goes up to 180°'), [`The inside and outside angles have a difference of 180°`], `${R}° − 180° = ${R - 180}°`, `Draw ${R - 180}° inside`], got: D(R - 180), a: D(360 - R),
          why: 'The inside and outside angles make a full turn, so they add up to 360°.', fix: ['The inside and outside angles add up to 360°', `360° − ${R}° = ${360 - R}°`, `Draw ${360 - R}° inside`] };
      },
      'did-not-check-the-size': (r) => {
        const x = r.pick([r.int(5, 15) * 5, r.int(21, 34) * 5]), w = 180 - x, big = w > 90, say = (b) => (b ? 'bigger' : 'smaller');
        return { q: `Could this be an accurate drawing of ${x}°?`, diagram: angle(w, r.pick([0, 180 - w]), { w: 60, h: 34, L: 22, alt: 'An angle drawn on its own.' }), lines: [maybe(r, 'Compare the drawing with a right angle'), `The angle in the drawing is ${say(big)} than a right angle`, [`${x}° is ${say(big)} than a right angle too`], 'Answer: Yes'], got: 'Yes', a: 'No',
          why: `A right angle is 90°, and ${x}° is ${x < 90 ? 'less' : 'more'} than 90°. This drawing used the wrong scale.`, fix: [`${x}° is ${say(!big)} than a right angle`, 'Answer: No'] };
      },
      'wrong-vertex': (r) => {
        const n = r.pick(SETS), x = r.int(4, 32) * 5, nm = `∠${n.join('')}`; if (x === 90) return null;
        return { q: `You have drawn the line ${n[0]}${n[1]}. You need to draw ${nm} = ${x}°. At which end of the line do you draw it?`, lines: [[`${nm} is the angle at ${n[0]}`], maybe(r, 'The centre of the protractor goes on the vertex'), `So put the centre on ${n[0]}`, `Answer: at ${n[0]}`], got: `at ${n[0]}`, a: `at ${n[1]}`,
          why: `The middle letter is the vertex, and that is ${n[1]}.`, fix: [`${nm} is the angle at ${n[1]}`, `Answer: at ${n[1]}`] };
      },
      'marked-the-inside': (r) => {
        const R = r.int(38, 66) * 5, s = 360 - R;
        return { q: `Draw a reflex angle of ${R}°. Where does the arc go?`, lines: [`360° − ${R}° = ${s}°`, `Draw ${s}° with the protractor`, [`The inside angle is now ${R}°, so the arc goes inside`]], got: 'inside', a: 'outside',
          why: `The inside angle is ${s}°. The reflex angle is the one on the outside.`, fix: [`The outside angle is ${R}°, so the arc goes outside`] };
      },
    },
  });

  /* ---------- 5.13.05 Constructing triangles ---------- */
  const TRI = [['A', 'B', 'C'], ['P', 'Q', 'R'], ['X', 'Y', 'Z'], ['D', 'E', 'F']];
  /** sketch of a triangle with a base length and angle labels at chosen corners */
  const sketch = (N, base, L, alt) => { const S0 = triPts(50, 58), S = S0.map(fit(S0, 42, 34, 5)); return { w: 42, h: 36, alt, draw: (d) => {
    d.poly(S, { w: 0.4 }); N.forEach((n, i) => { const p = [[S[0][0] - 2, S[0][1] + 2.4], [S[1][0] + 2, S[1][1] + 2.4], [S[2][0], S[2][1] - 2.6]][i]; lab(d, n, p[0], p[1], { bold: true }); });
    S.forEach((V, i) => { if (L[i]) markAngle(d, V, S[(i + 2) % 3], S[(i + 1) % 3], L[i], { r: 3.4, dist: i === 2 ? 9 : 8.2 }); });
    lab(d, base, (S[0][0] + S[1][0]) / 2, S[0][1] + 2.8, { size: 8.5 });
  } }; };
  const SAS = (r) => { const N = r.pick(TRI), p = r.int(4, 8), q = r.int(4, 8), A = r.int(7, 24) * 5; return p === q || A === 90 ? null : { N, p, q, A, s1: N[0] + N[1], s2: N[0] + N[2], q0: `Construct triangle ${N.join('')} with ${N[0]}${N[1]} = ${p} cm, ${N[0]}${N[2]} = ${q} cm and angle ${N[0]} = ${A}°.` }; };
  const ASA = (r) => { const N = r.pick(TRI), c = r.int(4, 8), A = r.int(6, 16) * 5, B = r.int(6, 16) * 5; return A === B || A + B > 145 || A === 90 || B === 90 ? null : { N, c, A, B, C: 180 - A - B, b: N[0] + N[1], q0: `Construct triangle ${N.join('')} with ${N[0]}${N[1]} = ${c} cm, angle ${N[0]} = ${A}° and angle ${N[1]} = ${B}°.` }; };
  play('5.13.05', {
    quick: {
      'check-the-third-angle': (r) => {
        const t = ASA(r); if (!t) return null; const { N, A, B, C } = t; if (A + B === 90 || r.chance(0.5) !== A + B < 90) return null; // so that the answer is not usually the smallest
        return { q: `${t.q0}\nWhat should angle ${N[2]} measure on your drawing?`, a: D(C),
          x: [['used-360', D(360 - A - B), 'This uses 360°. The angles in a triangle add up to 180°.'], ['added-the-angles', D(A + B), `This is ${A}° + ${B}°. Take it away from 180°.`]],
          why: `180° − ${A}° − ${B}° = ${C}°.` };
      },
      'included-angle': (r) => {
        const N = r.pick(TRI), [v, p, q] = r.shuffle(N);
        return { q: `You know the lengths of ${[v, p].sort().join('')} and ${[v, q].sort().join('')} in triangle ${N.join('')}.\nWhich is the **included** angle?`, a: `Angle ${v}`,
          x: [['angle-at-end-of-one-side', `Angle ${p}`, `Angle ${p} is between ${[v, p].sort().join('')} and ${[p, q].sort().join('')}. You do not know ${[p, q].sort().join('')}.`], ['angle-at-end-of-other-side', `Angle ${q}`, `Angle ${q} is between ${[v, q].sort().join('')} and ${[p, q].sort().join('')}. You do not know ${[p, q].sort().join('')}.`]],
          why: `The included angle is between the two sides. Both sides have the letter ${v}, so they meet at ${v}.` };
      },
      'which-sketch': (r) => {
        const t = ASA(r); if (!t) return null; const { N, c, A, B, b } = t, k = `${c} cm`, alt = 'Sketch of a triangle with a base length and two angles';
        return { q: `In triangle ${N.join('')}, ${b} = ${c} cm, angle ${N[0]} = ${A}° and angle ${N[1]} = ${B}°.\nWhich sketch has the labels in the right places? (The sketches are not drawn accurately.)`, a: `${A}° at ${N[0]}, ${B}° at ${N[1]}`, form: true,
          x: [['swapped-the-angles', `${B}° at ${N[0]}, ${A}° at ${N[1]}`, `The angles are the wrong way round. Angle ${N[0]} is ${A}°.`], ['angle-at-wrong-corner', `${A}° at ${N[0]}, ${B}° at ${N[2]}`, `The ${B}° is at ${N[2]}. It should be at ${N[1]}, the other end of ${b}.`]],
          pics: [sketch(N, k, [D(A), D(B), null], alt), sketch(N, k, [D(B), D(A), null], alt), sketch(N, k, [D(A), null, D(B)], alt)], why: `${b} is the base. Angle ${N[0]} is at one end and angle ${N[1]} is at the other end.` };
      },
      'next-step': (r) => {
        const t = SAS(r); if (!t) return null; const { N, q, A, s1 } = t;
        return { q: `${t.q0}\nYou have drawn ${s1}. What do you do next?`, a: `Measure ${A}° at ${N[0]}`,
          x: [['angle-at-wrong-end', `Measure ${A}° at ${N[1]}`, `The question says angle ${N[0]} is ${A}°, so measure it at ${N[0]}.`], ['side-from-wrong-end', `Draw ${q} cm from ${N[1]}`, `The ${q} cm side is ${t.s2}, so it starts at ${N[0]}. You need the angle first.`]],
          why: `The two sides meet at ${N[0]}. Measure ${A}° there, then measure ${q} cm along the new line.` };
      },
      'find-the-last-corner': (r) => {
        const t = ASA(r); if (!t) return null; const { N, c, A, B, b } = t;
        return { q: `${t.q0}\nYou have drawn ${b}, and a long line at each angle. Where is ${N[2]}?`, a: 'Where the two long lines cross',
          x: [['copied-the-base-length', `${c} cm along the line from ${N[0]}`, `${c} cm is the length of ${b}. You do not know the length of ${N[0]}${N[2]}.`], ['above-the-middle', `Above the middle of ${b}`, `${N[2]} is only above the middle if the two angles are equal. Here they are ${A}° and ${B}°.`]],
          why: `${N[2]} is on both lines, so it is where they cross. Draw the lines long enough to meet.` };
      },
      'impossible-triangle': (r) => {
        const big = r.int(19, 23) * 5, s = r.int(6, 11) * 5, x = r.int(17, 21) * 5, y = r.int(17, 19) * 5; if (x + y < 185 || x === 90 || y === 90) return null;
        if (big + s > 170 || r.chance(0.3) && big + s < 150) return null; const p = r.pick([60, 65, 70, 75, 80]), L = (a, b) => r.shuffle([a, b]).map(D).join(' and ');
        return { q: 'You draw the base of a triangle, then an angle at each end. Which two angles **cannot** make a triangle?', a: L(x, y),
          x: [['obtuse-not-allowed', L(big, s), `A triangle can have one obtuse angle. ${big}° + ${s}° = ${big + s}°, which leaves ${180 - big - s}°.`], ['right-angle-not-allowed', L(90, p), `A triangle can have a right angle. 90° + ${p}° = ${90 + p}°, which leaves ${90 - p}°.`]],
          why: `${x}° + ${y}° = ${x + y}°. That is more than 180°, so the two lines never meet.` };
      },
    },
    spot: {
      'angle-at-wrong-end': (r) => {
        const t = SAS(r); if (!t) return null; const { N, p, A, s1, s2 } = t;
        return { q: `${t.q0} At which corner do you measure ${A}°?`, lines: [maybe(r, `Draw ${s1} = ${p} cm`), [`${s1} and ${s2} meet at ${N[1]}`], `So the ${A}° angle goes at ${N[1]}`, `Answer: corner ${N[1]}`], got: `corner ${N[1]}`, a: `corner ${N[0]}`,
          why: `Both names have the letter ${N[0]}, so the sides meet at ${N[0]}. The angle goes between the two sides.`, fix: [`${s1} and ${s2} meet at ${N[0]}`, `Answer: corner ${N[0]}`] };
      },
      'angles-add-to-360': (r) => {
        const t = ASA(r); if (!t) return null; const { N, A, B, C } = t, w = 360 - A - B;
        return { q: `${t.q0} What should angle ${N[2]} measure?`, lines: [['Angles in a triangle add up to 360°'], maybe(r, `${A}° + ${B}° = ${A + B}°`), `360° − ${A + B}° = ${w}°`, `Angle ${N[2]} = ${w}°`], got: D(w), a: D(C),
          why: `360° is the total for a quadrilateral. Angles in a triangle add up to 180°.`, fix: [`180° − ${A + B}° = ${C}°`, `Angle ${N[2]} = ${C}°`] };
      },
      'lines-never-meet': (r) => {
        const x = r.int(17, 23) * 5, y = r.int(17, 23) * 5, s = x + y, c = r.int(4, 8); if (s < 185 || x === 90 || y === 90 || x === y) return null;
        return { q: `Can you construct a triangle with a base of ${c} cm and angles of ${x}° and ${y}° at the ends?`, lines: [maybe(r, 'Add the two angles'), `${x}° + ${y}° = ${s}°`, [`${s}° is small enough for two angles of a triangle`], 'Answer: Yes'], got: 'Yes', a: 'No',
          why: `All three angles add up to 180°, so two of them must be less than 180°. These lines never meet.`, fix: [`${s}° is more than 180°, so the lines never meet`, 'Answer: No'] };
      },
      'check-not-close-enough': (r) => {
        const t = ASA(r); if (!t) return null; const { N, A, B, C } = t, e = r.pick([-12, -10, -8, 8, 10, 12]), M = C + e, s = 180 + e;
        return { q: `In your drawing of triangle ${N.join('')}, the angles measure ${A}°, ${B}° and ${M}°. Is the drawing accurate?`, lines: [maybe(r, 'The angles should add up to 180°'), `${A}° + ${B}° + ${M}° = ${s}°`, [`${s}° is close enough to 180°`], 'Answer: Yes, it is accurate'], got: 'Yes, it is accurate', a: 'No, it is not accurate',
          why: `Accurate means that each angle is within 2°. This total is ${Math.abs(e)}° out, so measure again.`, fix: [`${s}° is ${Math.abs(e)}° away from 180°, which is too far`, 'Answer: No, it is not accurate'] };
      },
      'copied-the-base-length': (r) => {
        const t = ASA(r); if (!t) return null; const { N, c, A, B, b } = t;
        return { q: `${t.q0} How do you find ${N[2]}?`, lines: [`Draw ${b} = ${c} cm`, `Draw a line at ${A}° from ${N[0]} and a line at ${B}° from ${N[1]}`, [`${N[0]}${N[2]} is also ${c} cm`], `So ${N[2]} is ${c} cm from ${N[0]}`], got: `${c} cm from ${N[0]}`, a: 'where the two lines cross',
          why: `Only ${b} is ${c} cm. The question does not give the length of ${N[0]}${N[2]}.`, fix: [`${N[2]} is on both lines, so it is where the two lines cross`] };
      },
    },
  });

  /* ---------- 5.13.06 Angles on a line, in triangles and quadrilaterals ---------- */
  /* Diagrams that say "Not drawn accurately" really are a few degrees out (skew), so an angle cannot be measured or picked by eye.
     In Quick test one wrong answer is then a slip of 10° (5° for a halved angle), which no drawing could tell from the right answer. */
  const skew = (r, lo = 4, hi = 7) => r.pick([-1, 1]) * r.int(lo, hi);
  const slip = (r, a, check, by = 10) => { const w = a + r.pick([-by, by]); return ['arithmetic-slip', D(w), `There is a slip in the arithmetic. Check by adding: ${check(w)}`]; };
  /** x = the angle on the label, sx = the angle that is drawn */
  const lineDia = (x, sx = x) => ({ w: 70, h: 30, alt: `A straight line with another line meeting it. The two angles are ${x}° and a.`, draw: (d) => { const V = [35, 25], E = at(V, sx, 23); d.line(3, 25, 67, 25, { w: 0.5 }); d.line(V[0], V[1], E[0], E[1], { w: 0.5 }); mark(d, V, 0, sx, D(x), { r: 4 }); mark(d, V, sx, 180 - sx, 'a', { r: 5 }); } });
  const lean = (r, x) => x + (Math.abs(x - 90) < 15 ? Math.sign(x - 90) : r.pick([-1, 1])) * r.int(4, 7); // never drawn as a right angle
  /** a quadrilateral with three known angles and a: { As, miss, known, dia } */
  function quad(r) {
    for (;;) {
      const As = [r.int(12, 28) * 5, r.int(12, 28) * 5, r.int(12, 28) * 5]; As.push(360 - As[0] - As[1] - As[2]); if (As[3] < 60 || As[3] > 140) continue;
      const miss = r.int(0, 3), j = skew(r), drawn = As.map((v, i) => (i === miss ? v + j : i === (miss + 2) % 4 ? v - j : v));
      const P = quadPts(drawn, 0.7 + 0.6 * r.next()); if (!P) continue;
      const L = As.map((v, i) => (i === miss ? 'a' : D(v))), S = P.map(fit(P, 74, 54, 2)); if (!clear(S, L)) continue;
      return { a: As[miss], known: As.filter((_, i) => i !== miss), dia: { w: 74, h: 54, alt: `A quadrilateral with angles ${L.join(', ')}.`, draw: (d) => polygon(d, S, L) } };
    }
  }
  const tri3 = (r) => { for (;;) { const p = r.int(35, 95), q = r.int(35, 95), c = 180 - p - q; if (c < 30 || p === q || p + q === 90) continue; const j = skew(r), h = Math.round(j / 2), T = triangle(p - h, q - (j - h), [D(p), D(q), 'a'], { rot: r.pick([0, 0, 15, 180, 195]), w: 74, h: 50 }); if (clear(T.S, [D(p), D(q), 'a'])) return { p, q, c, T }; } };
  /** isosceles triangle: t = top angle, b = each equal angle; labels for [left, right, top] */
  const iso = (t, L, alt) => { const b = (180 - t) / 2, S0 = triPts(b, b), S = S0.map(fit(S0, 60, 50, 3)); return { w: 60, h: 50, alt, draw: (d) => { polygon(d, S, L); for (const i of [0, 1]) { const m = [(S[i][0] + S[2][0]) / 2, (S[i][1] + S[2][1]) / 2], a = dir(S[i], S[2]) + 90, p = at(m, a, 1.6), q = at(m, a, -1.6); d.line(p[0], p[1], q[0], q[1], { w: 0.5 }); } } }; };
  /** triangle with one side extended: A known inside, e outside, c wanted */
  function ext(r) {
    for (let k = 0; k < 60; k++) {
      const A = r.int(35, 70), B = r.int(45, 80), e = 180 - B, C = 180 - A - B; if (C < 35 || A + e >= 165) continue;
      const j = skew(r), h = Math.round(j / 2), T = triPts(A - h, B - (j - h)), X0 = [1.6, 0], f = fit([...T, X0], 80, 48, 4), S = T.map(f), X = f(X0), L = [D(A), 'b', 'c']; if (!clear(S, L)) continue;
      return { A, B, e, C, dia: { w: 80, h: 48, alt: `A triangle with angles ${A}°, b and c. The side at b is extended, and the angle outside, next to b, is ${e}°.`, draw: (d) => { d.line(S[1][0], S[1][1], X[0], X[1], { w: 0.45 }); polygon(d, S, L); markAngle(d, S[1], X, S[2], D(e), { r: 3 }); } } };
    }
    return null;
  }
  const SQ = (r) => { const p = r.int(28, 62), rot = r.pick([0, 0, 180, 90]), S0 = spin(triPts(90, p + skew(r)), rot), L = ['sq', D(p), 'a']; if (p === 45) return null; const S = S0.map(fit(S0, 66, 48, 3)); return { p, dia: { w: 66, h: 48, alt: `A triangle with a right angle, an angle of ${p}° and an angle a.`, draw: (d) => polygon(d, S, L) } }; };
  play('5.13.06', {
    quick: {
      'on-a-line': (r) => {
        const x = r.int(35, 145); if (Math.abs(x - 90) < 8) return null;
        return { q: `${NDA}Find the angle marked a.`, a: D(180 - x), diagram: lineDia(x, lean(r, x)),
          x: [r.pick([['used-360', D(360 - x), 'This uses 360°. Angles on a straight line add up to 180°.'], ['thought-equal', D(x), 'The two angles are not equal. Together they make a straight line.']]), slip(r, 180 - x, (w) => `${x} + ${w} = ${x + w}, but it should be 180.`)],
          why: `Angles on a straight line add up to 180°. 180 − ${x} = ${180 - x}.` };
      },
      'in-a-triangle': (r) => {
        const t = tri3(r);
        return { q: `${NDA}Find the angle marked a.`, a: D(t.c), diagram: t.T,
          x: [r.pick([['used-360', D(360 - t.p - t.q), 'This uses 360°. Angles in a triangle add up to 180°.'], ['added-the-angles', D(t.p + t.q), `This is ${t.p} + ${t.q}. Take it away from 180.`]]), slip(r, t.c, (w) => `${t.p} + ${t.q} + ${w} = ${t.p + t.q + w}, but it should be 180.`)],
          why: `Angles in a triangle add up to 180°. ${t.p} + ${t.q} = ${t.p + t.q}, and 180 − ${t.p + t.q} = ${t.c}.` };
      },
      'in-a-quadrilateral': (r) => {
        const { a, known: k, dia } = quad(r), s = k[0] + k[1] + k[2]; if (s - 180 === a) return null;
        return { q: `${NDA}Find the angle marked a.`, a: D(a), diagram: dia,
          x: [r.pick([['used-180', D(s - 180), `This uses 180°. Angles in a quadrilateral add up to 360°.`], ['left-one-out', D(360 - k[0] - k[1]), `This takes away only ${k[0]}° and ${k[1]}°. There are three known angles.`]]), slip(r, a, (w) => `${k.join(' + ')} + ${w} = ${s + w}, but it should be 360.`)],
          why: `Angles in a quadrilateral add up to 360°. ${k.join(' + ')} = ${s}, and 360 − ${s} = ${a}.` };
      },
      'isosceles-from-the-top': (r) => {
        const t = 2 * r.int(16, 50), b = (180 - t) / 2; if (t === 60) return null;
        return { q: `${NDA}The two angles marked a are equal. Find a.`, a: D(b), diagram: iso(t + 2 * skew(r, 3, 5), ['a', 'a', D(t)], `An isosceles triangle. The top angle is ${t}° and the other two angles are both a.`),
          x: [r.pick([['did-not-halve', D(180 - t), `This is both angles together. Share it between the two equal angles.`], ['copied-the-top-angle', D(t), 'The top angle is not one of the equal angles.']]), slip(r, b, (w) => `${t} + ${w} + ${w} = ${t + 2 * w}, but it should be 180.`, 5)],
          why: `180 − ${t} = ${180 - t}, and ${180 - t} ÷ 2 = ${b}.` };
      },
      'isosceles-from-the-side': (r) => {
        const b = r.int(38, 74); if (b === 60 || b === 45) return null; if ((180 - b) % 2) return null;
        return { q: `${NDA}The triangle is isosceles, and the two sides with marks are equal. Find a.`, a: D(180 - 2 * b), diagram: iso(180 - 2 * b + 2 * skew(r, 2, 4), [D(b), '', 'a'], `An isosceles triangle. One of the two equal angles is ${b}° and the top angle is a.`),
          x: [r.pick([['took-away-one-angle', D(180 - b), `This takes away ${b}° only once. The other angle at the bottom is ${b}° too.`], ['halved-the-rest', D((180 - b) / 2), `This shares the rest equally. The two equal angles are the ones at the bottom.`]]), slip(r, 180 - 2 * b, (w) => `${b} + ${b} + ${w} = ${2 * b + w}, but it should be 180.`)],
          why: `Both angles at the bottom are ${b}°. ${b} + ${b} = ${2 * b}, and 180 − ${2 * b} = ${180 - 2 * b}.` };
      },
      'line-then-triangle': (r) => {
        const t = ext(r); if (!t || t.C === t.B) return null; const { A, B, e, C } = t;
        return { q: `${NDA}Find angle b first, then find angle c.\nWhat is angle c?`, a: D(C), diagram: t.dia,
          x: [r.pick([['used-the-outside-angle', D(180 - A - e), `This uses ${e}° as an angle of the triangle, but it is outside. Use b.`], ['stopped-too-soon', D(B), 'This is angle b. Use it to find angle c.']]), slip(r, C, (w) => `b is ${B}°, and ${A} + ${B} + ${w} = ${A + B + w}, but it should be 180.`)],
          why: `Straight line: b = 180 − ${e} = ${B}. Triangle: c = 180 − ${A} − ${B} = ${C}.` };
      },
    },
    spot: {
      'line-as-360': (r) => {
        const x = r.int(35, 145); if (Math.abs(x - 90) < 8) return null;
        return { q: `${NDA}Find the angle marked a.`, diagram: lineDia(x, lean(r, x)), lines: [['Angles on a straight line add up to 360°'], maybe(r, `${x} + a = 360`), `360 − ${x} = ${360 - x}`, `a = ${360 - x}°`], got: D(360 - x), a: D(180 - x),
          why: 'A full turn is 360°. A straight line is only half a turn, which is 180°.', fix: ['Angles on a straight line add up to 180°', `180 − ${x} = ${180 - x}`, `a = ${180 - x}°`] };
      },
      'missed-the-right-angle': (r) => {
        const t = SQ(r); if (!t) return null; const { p } = t;
        return { q: `${NDA}Find the angle marked a.`, diagram: t.dia, lines: [maybe(r, 'Angles in a triangle add up to 180°'), [`The only angle we know is ${p}°`], `180 − ${p} = ${180 - p}`, `a = ${180 - p}°`], got: D(180 - p), a: D(90 - p),
          why: 'The small square shows a right angle, so we know a 90° angle as well.', fix: [`${p} + 90 = ${p + 90}`, `180 − ${p + 90} = ${90 - p}`, `a = ${90 - p}°`] };
      },
      'subtraction-slip': (r) => {
        const { a, known: k, dia } = quad(r), s = k[0] + k[1] + k[2], w = a + 10; if (s % 100 < 65 || s >= 300) return null;
        return { q: `${NDA}Find the angle marked a.`, diagram: dia, lines: ['Angles in a quadrilateral add up to 360°', `${k.join(' + ')} = ${s}`, [`360 − ${s} = ${w}`], maybe(r, `a = ${w}°`)], got: String(w), a: String(a),
          why: `Check by adding: ${s} + ${w} = ${s + w}, which is too big.`, fix: [`360 − ${s} = ${a}`, `Check: ${s} + ${a} = 360`] };
      },
      'did-not-halve': (r) => {
        const t = 2 * r.int(16, 50), b = (180 - t) / 2; if (t === 60) return null;
        return { q: `${NDA}The two angles marked a are equal. Find a.`, diagram: iso(t + 2 * skew(r, 3, 5), ['a', 'a', D(t)], `An isosceles triangle. The top angle is ${t}° and the other two angles are both a.`), lines: ['Angles in a triangle add up to 180°', `180 − ${t} = ${180 - t}`, [`So each angle a is ${180 - t}°`]], got: D(180 - t), a: D(b),
          why: `${180 - t}° is for both angles together. Share it equally between them.`, fix: [`${180 - t} ÷ 2 = ${b}`, `Each angle a is ${b}°`] };
      },
      'used-the-outside-angle': (r) => {
        const t = ext(r); if (!t) return null; const { A, B, e, C } = t, w = 180 - A - e;
        return { q: `${NDA}Find angle c.`, diagram: t.dia, lines: [maybe(r, 'Angles in a triangle add up to 180°'), [`The triangle has angles of ${A}°, ${e}° and c`], `${A} + ${e} = ${A + e}`, `180 − ${A + e} = ${w}, so c = ${w}°`], got: D(w), a: D(C),
          why: `The ${e}° angle is outside the triangle. Use the straight line to find angle b first.`, fix: [`b = 180 − ${e} = ${B}`, `c = 180 − ${A} − ${B} = ${C}`, `c = ${C}°`] };
      },
      'quadrilateral-as-180': (r) => {
        const { a, known: k, dia } = quad(r), s = k[0] + k[1] + k[2];
        return { q: `${NDA}Find the angle marked a.`, diagram: dia, lines: [maybe(r, `${k.join(' + ')} = ${s}`), ['Angles in a quadrilateral add up to 180°'], `The difference between ${s} and 180 is ${s - 180}`, `a = ${s - 180}°`], got: D(s - 180), a: D(a),
          why: '180° is the total for a triangle. A quadrilateral can be cut into two triangles, so its angles add up to 360°.', fix: [`360 − ${s} = ${a}`, `a = ${a}°`] };
      },
    },
  });

  /* ---------- 5.13.07 Angles at a point and vertically opposite angles ---------- */
  /** two crossing lines, the labels going round from the right: [known, b, a, c] */
  const cross = (x, L, rot = 0) => ({ w: 70, h: 46, alt: `Two straight lines cross. Going round the point, the angles are ${L.map((l) => l || 'not marked').join(', ')}.`, draw: (d) => {
    const V = [35, 23]; for (const a of [rot, rot + x]) { const s = Math.min(31 / Math.abs(Math.cos(rad(a)) || 1e-9), 22 / Math.abs(Math.sin(rad(a)) || 1e-9), 30), p = at(V, a, s), q = at(V, a, -s); d.line(p[0], p[1], q[0], q[1], { w: 0.5 }); }
    [[0, x], [x, 180 - x], [180, x], [180 + x, 180 - x]].forEach(([a, sw], i) => { if (L[i]) mark(d, V, rot + a, sw, L[i], { r: 3.6 + (i % 2) * 0.9 }); });
  } });
  /** lines meeting at a point: angles sw with labels L */
  const point = (a0, sw, L) => ({ w: 60, h: 48, alt: `Lines meeting at a point. Going round the point, the angles are ${said(L)}.`, draw: (d) => {
    const V = [30, 24]; let a = a0; d.circle(V[0], V[1], 0.7, { fill: INK });
    sw.forEach((s, i) => { const e = at(V, a, 22); d.line(V[0], V[1], e[0], e[1], { w: 0.5 }); mark(d, V, a, s, L[i] === 'sq' ? '' : L[i], { r: 3.6 + (i % 2) * 0.9, square: L[i] === 'sq', dist: L[i] === 'sq' ? 0 : Math.max(9, far(L[i], s)) }); a += s; });
  } });
  const REASON = { vo: 'Vertically opposite angles are equal', line: 'Angles on a straight line add up to 180°', pt: 'Angles at a point add up to 360°' };
  const cx = (r) => { const x = r.int(38, 78), sx = x + skew(r); return { x, sx, rot: r.pick([0, 0, 8, 172 - sx]) }; }; // sx = the angle that is drawn
  /** the angles drawn round a point when the last one is j degrees out */
  const round3 = (p, q, x, j) => { const h = Math.round(j / 2); return [p - h, q - (j - h), x + j]; };
  const round4 = (r, m, e) => { const j = (m > 150 ? 1 : m < 60 ? -1 : r.pick([-1, 1])) * r.int(4, 5); return [m - 3 * j, e + j, e + j, e + j]; };
  play('5.13.07', {
    quick: {
      'vertically-opposite': (r) => {
        const { x, sx, rot } = cx(r), ob = r.chance(0.5), v = ob ? 180 - x : x;
        return { q: `${NDA}Two straight lines cross. Find the angle marked a.`, a: D(v), diagram: cross(sx, ob ? ['', D(v), '', 'a'] : [D(v), '', 'a', ''], rot),
          x: [['used-straight-line', D(180 - v), `This is the angle next to ${v}°. Angle a is opposite ${v}°.`], ['used-full-turn', D(360 - v), `This is everything except ${v}°. Angle a is only one of the angles.`]],
          why: `a is opposite ${v}°. ${REASON.vo}.` };
      },
      'next-to-it': (r) => {
        const { x, sx, rot } = cx(r), ob = r.chance(0.5), v = ob ? 180 - x : x;
        return { q: `${NDA}Two straight lines cross. Find the angle marked b.`, a: D(180 - v), diagram: cross(sx, ob ? ['b', D(v), '', ''] : [D(v), 'b', '', ''], rot),
          x: [r.pick([['thought-opposite', D(v), `b is next to ${v}°, not opposite it. Only opposite angles are equal.`], ['used-full-turn', D(360 - v), `This uses 360°. The two angles next to each other make a straight line.`]]), slip(r, 180 - v, (w) => `${v} + ${w} = ${v + w}, but it should be 180.`)],
          why: `${REASON.line}. 180 − ${v} = ${180 - v}.` };
      },
      'round-a-point': (r) => {
        const p = r.int(70, 150), q = r.int(70, 150), x = 360 - p - q; if (x < 70 || x > 165 || p === q || x === p + q - 180) return null;
        return { q: `${NDA}Find the angle marked x.`, a: D(x), diagram: point(r.int(0, 11) * 30, round3(p, q, x, skew(r)), [D(p), D(q), 'x']),
          x: [r.pick([['used-180', D(p + q - 180), 'This uses 180°. Angles at a point add up to 360°.'], ['shared-equally', '120°', 'This is 360 ÷ 3. The three angles are not all equal.']]), slip(r, x, (w) => `${p} + ${q} + ${w} = ${p + q + w}, but it should be 360.`)],
          why: `Angles at a point add up to 360°. ${p} + ${q} = ${p + q}, and 360 − ${p + q} = ${x}.` };
      },
      'equal-angles-left': (r) => {
        const e = r.int(65, 105), m = 360 - 3 * e; if (e === 90 || m < 45 || e === m) return null;
        return { q: `${NDA}Four angles meet at a point. One is ${m}° and the other three are equal.\nWhat is the size of each equal angle?`, a: D(e), diagram: point(r.int(0, 11) * 30, round4(r, m, e), [D(m), 'y', 'y', 'y']),
          x: [r.pick([['did-not-share', D(360 - m), 'This is all three equal angles together. Share it between them.'], ['shared-everything', '90°', `This is 360 ÷ 4. Take away the ${m}° first.`]]), slip(r, e, (w) => `${m} + ${w} + ${w} + ${w} = ${m + 3 * w}, but it should be 360.`)],
          why: `360 − ${m} = ${360 - m}, and ${360 - m} ÷ 3 = ${e}.` };
      },
      'choose-the-reason': (r) => {
        const { x, sx, rot } = cx(r), k = r.pick(['vo', 'line', 'pt']), p = r.int(80, 140), q = r.int(80, 140), z = 360 - p - q; if (z < 80 || z > 160 || p === q) return null;
        const rest = ['vo', 'line', 'pt'].filter((t) => t !== k), v = k === 'vo' ? x : k === 'line' ? 180 - x : z;
        const no = { vo: k === 'pt' ? 'No straight lines cross here, so there are no vertically opposite angles.' : `Angle a is next to ${x}°, not opposite it.`, line: k === 'pt' ? 'These angles do not make a straight line. They go all the way round.' : `Angle a and ${x}° are not next to each other on a line.`, pt: `This is true, but you cannot use it here, because you know only one of the angles.` };
        return { q: `${NDA}Angle a is ${v}°. Which reason explains this in **one** step?`, a: REASON[k], diagram: k === 'pt' ? point(r.int(0, 11) * 30, round3(p, q, z, skew(r)), [D(p), D(q), 'a']) : cross(sx, k === 'vo' ? [D(x), '', 'a', ''] : [D(x), 'a', '', ''], rot),
          x: rest.map((t) => [`chose-${{ vo: 'vertically-opposite', line: 'straight-line', pt: 'at-a-point' }[t]}`, REASON[t], no[t]]),
          why: k === 'vo' ? `Angle a is opposite ${x}°, so it is the same size.` : k === 'line' ? `Angle a and ${x}° make a straight line: 180 − ${x} = ${v}.` : `The three angles go all the way round: 360 − ${p} − ${q} = ${z}.` };
      },
    },
    spot: {
      'opposite-add-to-180': (r) => {
        const { x, sx, rot } = cx(r);
        return { q: `${NDA}Two straight lines cross. Find the angle marked a.`, diagram: cross(sx, [D(x), '', 'a', ''], rot), lines: [maybe(r, `Angle a is opposite the ${x}° angle`), ['Vertically opposite angles add up to 180°'], `180 − ${x} = ${180 - x}`, `a = ${180 - x}°`], got: D(180 - x), a: D(x),
          why: 'Vertically opposite angles are equal. Angles next to each other on a line add up to 180°.', fix: ['Vertically opposite angles are equal', `a = ${x}°`] };
      },
      'next-to-is-equal': (r) => {
        const { x, sx, rot } = cx(r);
        return { q: `${NDA}Two straight lines cross. Find the angle marked b.`, diagram: cross(sx, [D(x), 'b', '', ''], rot), lines: [[`Angle b is vertically opposite the ${x}° angle`], maybe(r, 'Vertically opposite angles are equal'), `So b = ${x}°`], got: D(x), a: D(180 - x),
          why: `Angle b is next to ${x}°, not opposite it. Together they make a straight line.`, fix: [`180 − ${x} = ${180 - x}`, `So b = ${180 - x}°`] };
      },
      'thought-all-equal': (r) => {
        const p = r.int(70, 150), q = r.int(70, 150), x = 360 - p - q; if (x < 70 || x > 165 || p === q || x === 120) return null;
        return { q: `${NDA}Find the angle marked x.`, diagram: point(r.int(0, 11) * 30, round3(p, q, x, skew(r)), [D(p), D(q), 'x']), lines: ['Angles at a point add up to 360°', maybe(r, 'There are three angles'), ['The three angles at the point are equal'], '360 ÷ 3 = 120, so x = 120°'], got: '120°', a: D(x),
          why: `The angles are not all equal. The diagram shows ${p}° and ${q}°.`, fix: [`${p} + ${q} = ${p + q}`, `360 − ${p + q} = ${x}, so x = ${x}°`] };
      },
      'did-not-share': (r) => {
        const e = r.int(65, 105), m = 360 - 3 * e; if (e === 90 || m < 45 || e === m) return null;
        return { q: `${NDA}Four angles meet at a point. One is ${m}° and the other three are equal. Find each equal angle.`, diagram: point(r.int(0, 11) * 30, round4(r, m, e), [D(m), 'y', 'y', 'y']), lines: [maybe(r, 'Angles at a point add up to 360°'), `360 − ${m} = ${360 - m}`, [`So each equal angle is ${360 - m}°`]], got: D(360 - m), a: D(e),
          why: `${360 - m}° is for all three angles together. Divide it by 3.`, fix: [`${360 - m} ÷ 3 = ${e}`, `Each equal angle is ${e}°`] };
      },
      'missed-the-right-angle': (r) => {
        const p = r.int(75, 160), x = 270 - p; if (x < 75 || x === p) return null;
        return { q: `${NDA}Find the angle marked x.`, diagram: point(r.int(0, 11) * 30, ((j) => [90, p - j, x + j])(skew(r)), ['sq', D(p), 'x']), lines: [maybe(r, 'Angles at a point add up to 360°'), [`${p} + x = 360`], `360 − ${p} = ${360 - p}`, `x = ${360 - p}°`], got: D(360 - p), a: D(x),
          why: 'The small square shows a right angle. That 90° must be taken away too.', fix: [`90 + ${p} = ${90 + p}`, `360 − ${90 + p} = ${x}`, `x = ${x}°`] };
      },
    },
  });
})();
