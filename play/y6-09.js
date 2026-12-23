/* Quick test and Spot the mistake · Year 6 · Unit 6.09 Angle Rules and Angles in Parallel Lines */
(function () {
  const { play, maybe, fmt: F } = RS;
  const D = (v) => F.n(v) + '°', FILL = [226, 235, 250], INK = [20, 24, 33];
  const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'J', 'K', 'L', 'M', 'P', 'Q', 'R', 'S', 'T']; // no X, Y, Z: the angles are called x, y and z
  const rad = (a) => (a * Math.PI) / 180, clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lab = (d, s, x, y, o = {}) => d.text(s, x, y, Object.assign({ size: 8 }, o));
  const NAC = 'Not drawn accurately.';
  const let3 = (r, k = 3) => r.shuffle(LETTERS).slice(0, k);
  /** a few degrees to draw an angle wrongly by, so that "Not drawn accurately" is true */
  const skew = (r) => r.pick([-7, -5, 5, 7]);

  /* ---------- drawing helpers, as on the sheets (angles in degrees, 0 = east, anticlockwise) ---------- */
  const dir = (P, Q) => (Math.atan2(-(Q[1] - P[1]), Q[0] - P[0]) * 180) / Math.PI;
  const at = (P, a, r) => [P[0] + r * Math.cos(rad(a)), P[1] - r * Math.sin(rad(a))];
  function mark(d, V, a0, sw, text, o = {}) {
    if (o.square) d.rightAngle(V[0], V[1], a0, a0 + 90, 2.6); else d.arc(V[0], V[1], o.r || 3, a0, a0 + sw);
    if (text) { const p = at(V, a0 + sw / 2, o.dist || clamp(3.8 / Math.sin(rad(Math.min(sw, 150) / 2)), 5.8, 11)); lab(d, text, p[0], p[1]); }
  }
  function markAngle(d, V, P, Q, text, o = {}) {
    let a = dir(V, P), sw = (((dir(V, Q) - a) % 360) + 360) % 360;
    if (sw > 180) { a = dir(V, Q); sw = 360 - sw; }
    mark(d, V, a, sw, text, o);
  }
  function fit(pts, w, h, pad = 5) {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const s = Math.min((w - 2 * pad) / (x1 - x0 || 1), (h - 2 * pad) / (y1 - y0 || 1)), ox = (w - (x1 - x0) * s) / 2, oy = (h - (y1 - y0) * s) / 2;
    return (p) => [ox + (p[0] - x0) * s, oy + (y1 - p[1]) * s];
  }
  function shape(d, P, L = []) {
    d.poly(P, { fill: FILL });
    const cx = P.reduce((a, p) => a + p[0], 0) / P.length, cy = P.reduce((a, p) => a + p[1], 0) / P.length;
    P.forEach((p, i) => { if (!L[i]) return; const dx = p[0] - cx, dy = p[1] - cy, k = Math.hypot(dx, dy) || 1; lab(d, '**' + L[i] + '**', p[0] + (3 * dx) / k, p[1] + (3 * dy) / k); });
  }
  function tick(d, P, Q, k = 1) {
    const m = [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2], L = Math.hypot(Q[0] - P[0], Q[1] - P[1]), u = [(Q[0] - P[0]) / L, (Q[1] - P[1]) / L];
    for (let i = 0; i < k; i++) { const o = (i - (k - 1) / 2) * 1.3, c = [m[0] + u[0] * o, m[1] + u[1] * o]; d.line(c[0] + u[1] * 1.5, c[1] - u[0] * 1.5, c[0] - u[1] * 1.5, c[1] + u[0] * 1.5, { w: 0.4 }); }
  }
  const arrow = (d, x, y) => { d.line(x - 1.6, y - 1.3, x, y, { w: 0.35 }); d.line(x - 1.6, y + 1.3, x, y, { w: 0.35 }); };
  const SPAN = { UR: (t) => [0, t], UL: (t) => [t, 180 - t], LL: (t) => [180, t], LR: (t) => [180 + t, 180 - t] };
  const WHERE = { UR: 'above the line, on the right', UL: 'above the line, on the left', LL: 'below the line, on the left', LR: 'below the line, on the right' };
  const FLIP = { UR: 'UL', UL: 'UR', LL: 'LR', LR: 'LL' };
  /** Two straight lines crossing; labels by region; o.split = [region, first part, text, text] adds a line inside a region. */
  const crossing = (th, labels, o = {}) => ({ w: 56, h: 38, alt: 'Two straight lines crossing. Going round the crossing point: ' + Object.entries(labels).map(([q, t]) => `${t} ${WHERE[q]}`).join(', ') + (o.split ? `. Another line splits the angle ${WHERE[o.split[0]]} into ${o.split[2]} and ${o.split[3]}` : ''), draw: (d) => {
    const V = [28, 19], e = 16.5 / Math.sin(rad(th)), P = at(V, th, e), Q = at(V, 180 + th, e);
    d.line(3, 19, 53, 19); d.line(P[0], P[1], Q[0], Q[1]);
    for (const [q, t] of Object.entries(labels)) mark(d, V, ...SPAN[q](th), t);
    if (o.split) { const [q, s, t1, t2] = o.split, [a0, sw] = SPAN[q](th), E = at(V, a0 + s, 17); d.line(V[0], V[1], E[0], E[1]); mark(d, V, a0, s, t1, { r: 3 }); mark(d, V, a0 + s, sw - s, t2, { r: 4 }); }
  } });
  /** Lines from a point; angles drawn in proportion and labelled in order. */
  const rays = (angs, labels, start) => ({ w: 50, h: 40, alt: `${angs.length} lines from a point. The angles between them, in order, are ${labels.join(', ')}`, draw: (d) => {
    const V = [25, 20]; let a = start;
    angs.forEach((g, i) => { const P = at(V, a, 18); d.line(V[0], V[1], P[0], P[1]); mark(d, V, a, g, labels[i], { r: i % 2 ? 4 : 2.8, dist: g < 60 ? 10 : 8 }); a += g; });
    d.circle(V[0], V[1], 0.5, { fill: INK });
  } });
  /** Lines above a straight line; labels from right to left. */
  const onLine = (angs, labels, o = {}) => ({ w: 56, h: 32, alt: o.alt || `Angles side by side on a straight line. From right to left they are ${labels.map((t) => t || 'a right angle, marked with a square').join(', ')}`, draw: (d) => {
    const V = [28, 27], R = 21; let a = 0; d.line(3, 27, 53, 27);
    angs.forEach((g, i) => { if (a > 0) { const P = at(V, a, R); d.line(V[0], V[1], P[0], P[1]); if (o.ends) { const Q = at(V, a, R + 2.6); lab(d, '**' + o.ends[i - 1] + '**', Q[0], Q[1]); } } mark(d, V, a, g, labels[i], { r: i % 2 ? 4 : 3, dist: g < 50 ? 11 : 8, square: labels[i] === '' && !o.ends }); a += g; });
    if (o.base) { lab(d, '**' + o.base[0] + '**', 4, 30.3); lab(d, '**' + o.base[1] + '**', 28, 30.3); lab(d, '**' + o.base[2] + '**', 52, 30.3); }
  } });

  /* ---------- 6.09.01 ---------- */
  const OPP = { UR: 'LL', LL: 'UR', UL: 'LR', LR: 'UL' }, NEXT = { UR: ['UL', 'LR'], LL: ['UL', 'LR'], UL: ['UR', 'LL'], LR: ['UR', 'LL'] };
  const val = (q, th) => (q === 'UR' || q === 'LL' ? th : 180 - th);
  play('6.09.01', {
    quick: {
      'on-a-line': (r) => {
        const p = r.int(20, 70), q = r.int(20, 70), x = 180 - p - q, o = r.shuffle([[p, D(p)], [q, D(q)], [x, 'x']]); if (p === q || p + q === 90) return null; // x is acute or obtuse, so it is not always the smallest answer
        return { q: `Find angle x. ${NAC}`, a: D(x), diagram: onLine(o.map((v) => clamp(v[0], 45, 75) * (180 / o.reduce((s, u) => s + clamp(u[0], 45, 75), 0))), o.map((v) => v[1])),
          x: [['did-not-subtract', D(p + q), `This is ${D(p)} + ${D(q)}. Now take it away from 180°.`], ['subtracted-one-only', D(180 - p), `This only takes away ${D(p)}. Take away ${D(q)} as well.`]],
          why: `Angles on a straight line add up to 180°. 180° − ${D(p)} − ${D(q)} = ${D(x)}.` };
      },
      'around-a-point': (r) => {
        const a = r.int(70, 150), b = r.int(70, 150), s = a + b, x = 360 - s, m = Math.min(a, b), d = skew(r); if (x < 60 || x > 170 || a === b) return null;
        const sum = ['did-not-subtract', D(s), `This is ${D(a)} + ${D(b)}. Now take it away from 360°.`], u180 = ['used-180', D(s - 180), `This is ${D(s)} − 180°. Angles around a point add up to 360°, so work out 360° − ${D(s)}.`], line = ['used-line-rule', D(180 - m), `This is 180° − ${D(m)}. ${D(m)} and x are not on a straight line. Use all the angles around the point.`];
        return { q: `Find angle x. ${NAC}`, a: D(x), diagram: rays([a + d, b + d, x - 2 * d], [D(a), D(b), 'x'], r.int(0, 80)),
          x: s - 180 >= 25 && r.chance(0.35) ? [u180, line] : [sum, s - 180 >= 25 && r.chance(0.5) ? u180 : line],
          why: `Angles around a point add up to 360°. ${D(a)} + ${D(b)} = ${D(a + b)}, and 360° − ${D(a + b)} = ${D(x)}.` };
      },
      'crossing-with-reason': (r) => {
        const th = r.int(45, 75), q = r.pick(['UR', 'UL', 'LL', 'LR']), g = val(q, th), opp = r.chance(0.5), z = opp ? OPP[q] : r.pick(NEXT[q]);
        const R1 = 'vertically opposite angles are equal', R2 = 'angles on a straight line add up to 180°';
        return { q: `Two straight lines cross. ${NAC}\nFind angle x and choose the reason.`, a: opp ? `${D(g)}, ${R1}` : `${D(180 - g)}, ${R2}`, diagram: crossing(th + skew(r), { [q]: D(g), [z]: 'x' }),
          x: opp ? [['wrong-rule', `${D(180 - g)}, ${R2}`, `x is not next to the ${D(g)} angle on a line. It is opposite.`], ['wrong-reason', `${D(g)}, ${R2}`, `The size is right, but this reason would give ${D(180 - g)}.`]]
            : [['wrong-rule', `${D(g)}, ${R1}`, `x is next to the ${D(g)} angle, not opposite it.`], ['wrong-reason', `${D(180 - g)}, ${R1}`, `The size is right, but x and ${D(g)} are not opposite each other.`]],
          why: opp ? `x is opposite the ${D(g)} angle where the lines cross, so they are equal.` : `x and ${D(g)} are next to each other on a straight line. 180° − ${D(g)} = ${D(180 - g)}.` };
      },
      'square-on-a-line': (r) => {
        const p = r.not(20, 70, [45]), x = 90 - p, o = r.shuffle([['', 90], [D(p), 45], ['x', 45]]);
        return { q: `Find angle x. ${NAC}`, a: D(x), diagram: onLine(o.map((v) => v[1]), o.map((v) => v[0])),
          x: [['missed-right-angle', D(180 - p), 'The small square is a right angle, 90°. Take that away as well.'], r.chance(0.5) ? ['thought-equal', D(p), `x and ${D(p)} do not have to be equal. All three angles add up to 180°.`] : ['did-not-subtract', D(90 + p), `This is 90° + ${D(p)}. Now take it away from 180°.`]],
          why: `The small square means 90°. 180° − 90° − ${D(p)} = ${D(x)}.` };
      },
      'two-equal-angles': (r) => {
        const x = r.int(45, 95), g = r.int(60, 140), h = 360 - 2 * x - g; if (h < 60 || h > 140 || g === h || g % 2 || Math.abs(x + g - 180) < 15) return null;
        return { q: `The two angles marked x are equal. ${NAC}\nFind x.`, a: D(x), diagram: rays(((d) => [x + d, g - d, x + d, h - d])(skew(r)), ['x', D(g), 'x', D(h)], r.int(0, 60)),
          x: [['did-not-halve', D(2 * x), 'This is both x angles together. Divide by 2.'], r.chance(0.5) ? ['subtracted-one-only', D((360 - g) / 2), `The ${D(h)} angle was not taken away.`] : ['used-line-rule', D(180 - g), `This is 180° − ${D(g)}. x and ${D(g)} are not on a straight line. Use all the angles around the point.`]],
          why: `Angles around a point add up to 360°. 360° − ${D(g)} − ${D(h)} = ${D(2 * x)}. Then ${D(2 * x)} ÷ 2 = ${D(x)}.` };
      },
      'split-opposite-angle': (r) => {
        const g = r.int(100, 140), p = r.int(30, 65), x = g - p, q = r.pick(['UL', 'LR']); if (x === p || x < 35 || 180 - g === x) return null;
        const sw = 120, s = 55, f = r.chance(0.5);
        return { q: `Two straight lines cross. Another line splits one of the angles. ${NAC}\nFind angle x.`, a: D(x), diagram: crossing(180 - sw, { [q]: D(g) }, { split: [OPP[q], f ? s : sw - s, f ? D(p) : 'x', f ? 'x' : D(p)] }),
          x: [['ignored-the-split', D(g), `${D(p)} and x **together** are opposite the ${D(g)} angle.`], ['used-line-rule', D(180 - g), `This is the angle next to ${D(g)} on a straight line. x is not that angle.`]],
          why: `Vertically opposite angles are equal, so ${D(p)} + x = ${D(g)}. x = ${D(g)} − ${D(p)} = ${D(x)}.` };
      },
    },
    spot: {
      'point-uses-180': (r) => {
        const a = r.int(45, 85), b = r.int(45, 85), x = 360 - a - b; if (a === b) return null;
        return { q: `Find angle x. ${NAC}`, diagram: rays(((d) => [a + d, b + d, x - 2 * d])(skew(r)), [D(a), D(b), 'x'], r.int(10, 60)), lines: [...r.shuffle([`${D(a)} + ${D(b)} = ${D(a + b)}`, ['Angles around a point add up to 180°']]), `x = 180° − ${D(a + b)} = ${D(180 - a - b)}`], got: D(180 - a - b), a: D(x),
          why: 'Angles on a **straight line** add up to 180°. A full turn around a point is 360°.', fix: ['Angles around a point add up to 360°', `x = 360° − ${D(a + b)} = ${D(x)}`] };
      },
      'opposite-add-to-180': (r) => {
        const th = r.int(45, 75), q = r.pick(['UR', 'UL', 'LL', 'LR']), g = val(q, th);
        return { q: `Two straight lines cross. ${NAC}\nFind angle x.`, diagram: crossing(th + skew(r), { [q]: D(g), [OPP[q]]: 'x' }), lines: [maybe(r, `x is opposite the ${D(g)} angle`), ['Vertically opposite angles add up to 180°'], `x = 180° − ${D(g)} = ${D(180 - g)}`], got: D(180 - g), a: D(g),
          why: 'Vertically opposite angles are **equal**. It is angles on a straight line that add up to 180°.', fix: ['Vertically opposite angles are equal', `x = ${D(g)}`] };
      },
      'missed-an-angle': (r) => {
        const a = [r.int(60, 110), r.int(60, 110), r.int(60, 110)], x = 360 - a[0] - a[1] - a[2], g = 360 - a[0] - a[1], d = skew(r); if (x < 45 || x > 120 || g > 175 || new Set(a).size < 3) return null; // the pupil's answer is not a reflex angle
        return { q: `Find angle x. ${NAC}`, diagram: rays([a[0] + d, a[1] - d, x + d, a[2] - d], [D(a[0]), D(a[1]), 'x', D(a[2])], r.int(0, 60)), lines: ['Angles around a point add up to 360°', [`The other angles add up to ${D(a[0] + a[1])}`], `x = 360° − ${D(a[0] + a[1])} = ${D(g)}`], got: D(g), a: D(x),
          why: `This only adds ${D(a[0])} and ${D(a[1])}. The ${D(a[2])} angle was left out.`, fix: [`${D(a[0])} + ${D(a[1])} + ${D(a[2])} = ${D(360 - x)}`, `x = 360° − ${D(360 - x)} = ${D(x)}`] };
      },
      'did-not-halve': (r) => {
        const x = r.int(45, 85), g = r.int(60, 150), h = 360 - 2 * x - g; if (h < 60 || h > 150 || Math.abs(x + g - 180) < 15) return null;
        return { q: `The two angles marked x are equal. ${NAC}\nFind x.`, diagram: rays(((d) => [x + d, g - d, x + d, h - d])(skew(r)), ['x', D(g), 'x', D(h)], r.int(0, 60)), lines: [`${D(g)} + ${D(h)} = ${D(g + h)}`, `360° − ${D(g + h)} = ${D(2 * x)}`, [`x = ${D(2 * x)}`]], got: D(2 * x), a: D(x),
          why: `${D(2 * x)} is both x angles together. Divide by 2 to find one.`, fix: [`2x = ${D(2 * x)}`, `x = ${D(2 * x)} ÷ 2 = ${D(x)}`] };
      },
      'next-angles-equal': (r) => {
        const th = r.int(45, 75), q = r.pick(['UR', 'UL', 'LL', 'LR']), g = val(q, th), z = r.pick(NEXT[q]);
        return { q: `Two straight lines cross. ${NAC}\nFind angle x.`, diagram: crossing(th + skew(r), { [q]: D(g), [z]: 'x' }), lines: [[`x is vertically opposite the ${D(g)} angle`], maybe(r, 'Vertically opposite angles are equal'), `x = ${D(g)}`], got: D(g), a: D(180 - g),
          why: `x is **next to** the ${D(g)} angle on a straight line, not opposite it.`, fix: ['Angles on a straight line add up to 180°', `x = 180° − ${D(g)} = ${D(180 - g)}`] };
      },
    },
  });

  /* ---------- 6.09.02 ---------- */
  const TRIS = [[[0, 0], [6, 0], [2.2, 3.8]], [[0, 0.4], [6.2, 0], [4.4, 3.9]], [[0, 3.4], [6, 3.8], [2.6, 0]]];
  const QUADS = [[[0, 0], [6.4, 0], [5.6, 4], [0.8, 3.6]], [[0.4, 0], [6.4, 0.4], [5.2, 4], [0, 3.4]]];
  const others = (k) => [0, 1, 2].filter((m) => m !== k);
  /** triangle with vertex letters L; marks = { vertex: text } */
  const lettered = (r, L, marks) => { const p = r.pick(TRIS); return { w: 54, h: 38, alt: `Triangle with vertices ${L.join(', ')}. ` + Object.entries(marks).map(([k, t]) => `Angle ${t} is marked at ${L[k]}`).join('. '), draw: (d) => { const P = p.map(fit(p, 54, 38)); shape(d, P, L); for (const [k, t] of Object.entries(marks)) { const [i, j] = others(+k); markAngle(d, P[k], P[i], P[j], t, { r: 3.5 }); } } }; };
  /** quadrilateral L with the line from L[0] to L[2]; x is the part of the angle at L[0] next to L[1] (first) or L[3] */
  const splitCorner = (r, L, first) => { const p = r.pick(QUADS), [a, b, c, e] = L; return { w: 58, h: 40, alt: `Quadrilateral ${L.join('')} with a line from ${a} to ${c}. Angle x is at ${a}, between the line to ${first ? b : e} and the line to ${c}`, draw: (d) => { const P = p.map(fit(p, 58, 40)); shape(d, P, L); d.line(P[0][0], P[0][1], P[2][0], P[2][1]); markAngle(d, P[0], P[first ? 1 : 3], P[2], 'x', { r: 5, dist: 9.5 }); } }; };
  play('6.09.02', {
    quick: {
      'name-the-angle': (r) => {
        const L = let3(r), k = r.int(0, 2), v = L[k], [p, q] = r.shuffle(others(k).map((i) => L[i]));
        return { q: 'Which is the name of angle x?', a: `∠${p + v + q}`, diagram: lettered(r, L, { [k]: 'x' }),
          x: [['vertex-first', `∠${v + p + q}`, `The middle letter is ${p}, so this is the angle at ${p}.`], ['vertex-last', `∠${p + q + v}`, `The middle letter is ${q}, so this is the angle at ${q}.`]],
          why: `The angle is at ${v}, so ${v} goes in the middle: ∠${p + v + q}.` };
      },
      'find-the-angle': (r) => {
        const L = let3(r), M = r.shuffle(['x', 'y', 'z']), k = r.int(0, 2), [i, j] = r.shuffle(others(k)), nm = L[i] + L[k] + L[j];
        return { q: `Which angle is ∠${nm}?`, a: M[k], diagram: lettered(r, L, { 0: M[0], 1: M[1], 2: M[2] }),
          x: [['used-first-letter', M[i], `This angle is at ${L[i]}. Look at the middle letter, not the first.`], ['used-last-letter', M[j], `This angle is at ${L[j]}. Look at the middle letter, not the last.`]],
          why: `The middle letter is ${L[k]}, so ∠${nm} is the angle at ${L[k]}.` };
      },
      'same-angle': (r) => {
        const [a, b, c] = let3(r);
        return { q: `Which is another name for ∠${a + b + c}?`, a: `∠${c + b + a}`, x: [['moved-the-vertex', `∠${b + c + a}`, `The middle letter is ${c}, so this angle is at ${c}.`], ['moved-the-vertex-2', `∠${c + a + b}`, `The middle letter is ${a}, so this angle is at ${a}.`]],
          why: `The middle letter must stay the same, because the angle is at ${b}. The other two letters can swap.` };
      },
      'part-of-an-angle': (r) => {
        const L = let3(r, 4), [a, b, c, e] = L, first = r.chance(0.5), t = first ? b : e;
        return { q: 'Which is the name of angle x?', a: `∠${t + a + c}`, diagram: splitCorner(r, L, first),
          x: [['whole-angle', `∠${b + a + e}`, `This is the whole angle at ${a}. x is only one part of it.`], ['other-part', `∠${(first ? e : b) + a + c}`, `This is the other part of the angle at ${a}.`]],
          why: `x is at ${a}, between ${a + t} and ${a + c}. So it is ∠${t + a + c}.` };
      },
      'read-and-work-out': (r) => {
        const [A, B, C, Q, E] = let3(r, 5), p = r.int(35, 75), q = r.int(30, 70), z = 180 - p - q; if (z < 30 || p === q || z === q) return null;
        const dg = onLine([z, q, p].map((v) => clamp(v, 45, 75) * (180 / [z, q, p].reduce((s, u) => s + clamp(u, 45, 75), 0))), ['', D(q), D(p)], { ends: [E, Q], base: [A, B, C], alt: `${A}, ${B} and ${C} are on a straight line. ${Q} and ${E} are joined to ${B}. Angle ${A + B + Q} is ${D(p)} and angle ${Q + B + E} is ${D(q)}` });
        return { q: `${A + B + C} is a straight line. ${NAC}\nWork out ∠${Q + B + C}.`, a: D(q + z), diagram: dg,
          x: [r.chance(0.5) ? ['found-smaller-angle', D(z), `This is ∠${E + B + C}. ∠${Q + B + C} starts at the line ${B + Q}.`] : ['read-wrong-angle', D(q), `This is ∠${Q + B + E}. ∠${Q + B + C} goes all the way to ${B + C}.`],
            ['subtracted-the-wrong-angle', D(180 - q), `This is 180° − ${D(q)}. The angle next to ∠${Q + B + C} on the straight line is ∠${A + B + Q}, which is ${D(p)}.`]],
          why: `∠${A + B + Q} and ∠${Q + B + C} make a straight line. 180° − ${D(p)} = ${D(q + z)}.` };
      },
      'the-two-arms': (r) => {
        const [a, b, c] = let3(r);
        return { q: `Which two lines make ∠${a + b + c}?`, a: `${b + a} and ${b + c}`, x: [['meet-at-first-letter', `${a + b} and ${a + c}`, `These lines meet at ${a}. The angle is at the middle letter, ${b}.`], ['meet-at-last-letter', `${c + a} and ${c + b}`, `These lines meet at ${c}. The angle is at the middle letter, ${b}.`]],
          why: `The angle is at ${b}, so both lines start at ${b}.` };
      },
    },
    spot: {
      'used-first-letter': (r) => {
        const [a, b, c] = let3(r), g = r.int(40, 80), h = r.int(40, 80), z = 180 - g - h; if (z < 30 || new Set([g, h, z]).size < 3) return null;
        return { q: `In triangle ${a + b + c}, ∠${a + b + c} = ${D(g)} and ∠${b + c + a} = ${D(h)}.\nFind the angle at ${a}.`, lines: [[`∠${a + b + c} is the angle at ${a}`], `So the angle at ${a} is ${D(g)}`], got: D(g), a: D(z),
          why: `The middle letter tells you where the angle is. ∠${a + b + c} is at ${b}.`, fix: [`The angle at ${b} is ${D(g)} and the angle at ${c} is ${D(h)}`, `Angle at ${a} = 180° − ${D(g)} − ${D(h)} = ${D(z)}`] };
      },
      'wrong-arms': (r) => {
        const [A, B, C, Q, E] = let3(r, 5), p = r.int(35, 75), q = r.int(30, 70), z = 180 - p - q; if (z < 30 || p === q) return null;
        const dg = onLine([z, q, p].map((v) => clamp(v, 45, 75) * (180 / [z, q, p].reduce((s, u) => s + clamp(u, 45, 75), 0))), ['', D(q), D(p)], { ends: [E, Q], base: [A, B, C], alt: `${A}, ${B} and ${C} are on a straight line. ${Q} and ${E} are joined to ${B}. Angle ${A + B + Q} is ${D(p)} and angle ${Q + B + E} is ${D(q)}` });
        return { q: `${A + B + C} is a straight line. ${NAC}\nWork out ∠${Q + B + C}.`, diagram: dg, lines: [maybe(r, `∠${Q + B + C} is at ${B}`), [`∠${Q + B + C} is between the lines ${B + E} and ${B + C}`], `180° − ${D(p)} − ${D(q)} = ${D(z)}`], got: D(z), a: D(q + z),
          why: `The letters ${Q}, ${B}, ${C} mean the angle between ${B + Q} and ${B + C}.`, fix: [`∠${Q + B + C} is between the lines ${B + Q} and ${B + C}`, `180° − ${D(p)} = ${D(q + z)}`] };
      },
      'vertex-not-in-middle': (r) => {
        const L = let3(r), k = r.int(0, 2), v = L[k], [p, q] = r.shuffle(others(k).map((i) => L[i])), g = r.chance(0.5) ? v + p + q : p + q + v;
        return { q: 'Name angle x using three letters.', diagram: lettered(r, L, { [k]: 'x' }), lines: [`The angle is at ${v}`, maybe(r, `Its lines go to ${p} and ${q}`), [`So x is ∠${g}`]], got: `∠${g}`, a: `∠${p + v + q}`,
          why: `The vertex must be the **middle** letter. ∠${g} is the angle at ${g[1]}.`, fix: [`${v} goes in the middle`, `So x is ∠${p + v + q}`] };
      },
      'named-the-whole-angle': (r) => {
        const L = let3(r, 4), [a, b, c, e] = L, first = r.chance(0.5), t = first ? b : e;
        return { q: 'Name angle x using three letters.', diagram: splitCorner(r, L, first), lines: [maybe(r, `The angle is at ${a}`), [`x is between the lines ${a + b} and ${a + e}`], `So x is ∠${b + a + e}`], got: `∠${b + a + e}`, a: `∠${t + a + c}`,
          why: `∠${b + a + e} is the whole angle at ${a}. x is only the part of it between ${a + t} and ${a + c}.`, fix: [`x is between the lines ${a + t} and ${a + c}`, `So x is ∠${t + a + c}`] };
      },
    },
  });

  /* ---------- 6.09.03: parallel lines ---------- */
  /** labels: { 'T-UR': text }; o.split = [first part in degrees, text, text] splits B-UL; o.flip mirrors the picture */
  function parallel(th, labels, o = {}) {
    const w = o.w || 64, h = o.h || 42, mg = o.m || 10, f = !!o.flip, X = (x) => (f ? w - x : x), A = (a, sw) => (f ? 180 - a - sw : a);
    const say = Object.entries(labels).map(([k, t]) => `${t} is at the ${k[0] === 'T' ? 'top' : 'bottom'} line, ${WHERE[f ? FLIP[k.slice(2)] : k.slice(2)]}`).join('. ');
    return { w, h, alt: `Two parallel lines crossed by another line. ${say}${o.split ? `. The angle at the bottom line, ${WHERE[f ? 'UR' : 'UL']}, is split into ${o.split[1]} and ${o.split[2]}` : ''}`, draw: (d) => {
      const y1 = mg, y2 = h - mg, dx = (y2 - y1) / Math.tan(rad(th)), T = [X(w / 2 + dx / 2), y1], B = [X(w / 2 - dx / 2), y2], e = (mg - 1.5) / Math.sin(rad(th));
      d.line(2, y1, w - 2, y1); d.line(2, y2, w - 2, y2); arrow(d, 8, y1); arrow(d, 8, y2);
      const P = at(B, A(180 + th, 0), e), Q = at(T, A(th, 0), e); d.line(P[0], P[1], Q[0], Q[1]);
      for (const [k, t] of Object.entries(labels)) { const [a, sw] = SPAN[k.slice(2)](th); mark(d, k[0] === 'T' ? T : B, A(a, sw), sw, t, { r: 2.8 }); }
      if (o.split) { const [s, t1, t2] = o.split, sw = 180 - th, E = at(B, A(th + s, 0), 15); d.line(B[0], B[1], E[0], E[1]); mark(d, B, A(th, s), s, t1, { r: 3 }); mark(d, B, A(th + s, sw - s), sw - s, t2, { r: 4 }); }
    } };
  }
  const REL = {
    alternate: { n: 'alternate', from: ['LL', 'LR'], to: { LL: 'UR', LR: 'UL' }, eq: true, reason: 'alternate angles are equal', where: 'inside the parallel lines, on opposite sides of the crossing line' },
    cointerior: { n: 'co-interior', from: ['LL', 'LR'], to: { LL: 'UL', LR: 'UR' }, eq: false, reason: 'co-interior angles add up to 180°', where: 'inside the parallel lines, on the same side of the crossing line' },
    corresponding: { n: 'corresponding', from: ['UR', 'UL', 'LL', 'LR'], to: { UR: 'UR', UL: 'UL', LL: 'LL', LR: 'LR' }, eq: true, reason: 'corresponding angles are equal', where: 'in the same position at each crossing' },
  };
  const relOf = (g, b) => Object.values(REL).find((R) => R.from.includes(g) && R.to[g] === b);
  const PL = `The lines with arrows are parallel. ${NAC}`;
  function setup(r, key) { const R = REL[key], th = r.int(45, 75), g = r.pick(R.from), t = R.to[g], G = val(g, th); return { R, th, g, t, G, x: R.eq ? G : 180 - G, dr: clamp(th + r.pick([-7, 7]), 52, 66), flip: r.chance(0.5) }; }
  function parQuick(key, more = {}) {
    const R = REL[key];
    return Object.assign({
      'which-letter': (r) => {
        const S = setup(r, key), qs = ['UL', 'UR', 'LL', 'LR'], L = {}; r.shuffle(['p', 'q', 'r', 's']).forEach((l, i) => { L[qs[i]] = l; });
        const wrong = r.shuffle(qs.filter((q) => q !== S.t)).sort((a, b) => !!relOf(S.g, b) - !!relOf(S.g, a)).slice(0, 2);
        const note = (q) => { const W = relOf(S.g, q); return W ? `This angle is ${W.n} to ${D(S.G)}: ${W.where}.` : `This angle is ${q[0] === 'L' ? 'outside' : 'inside'} the parallel lines. ${R.n[0].toUpperCase() + R.n.slice(1)} angles are ${R.where}.`; };
        const lb = { ['T-' + S.g]: D(S.G) }; qs.forEach((q) => { lb['B-' + q] = L[q]; });
        return { q: `The lines with arrows are parallel.\nWhich angle is **${R.n}** to the ${D(S.G)} angle?`, a: L[S.t], diagram: parallel(S.dr, lb, { flip: S.flip }),
          x: wrong.map((q, i) => ['picked-' + (relOf(S.g, q) || { n: 'no-rule' }).n + (i ? '-2' : ''), L[q], note(q)]), why: `${R.n[0].toUpperCase() + R.n.slice(1)} angles are ${R.where}. That is ${L[S.t]}.` };
      },
      'size-and-reason': (r) => {
        const S = setup(r, key), o = D(180 - S.x);
        const x = { alternate: [['wrong-name', `${D(S.x)}, corresponding angles are equal`, 'The size is right, but these angles are not in the same position at each crossing.'], ['thought-co-interior', `${o}, co-interior angles add up to 180°`, 'These angles are on opposite sides of the crossing line, so they are not co-interior.']],
          cointerior: [['wrong-reason', `${D(S.x)}, angles on a straight line add up to 180°`, 'The size is right, but these angles are at two different crossings, not side by side on a line.'], r.chance(0.5) ? ['thought-equal', `${o}, co-interior angles are equal`, 'Co-interior angles add up to 180°. They are not equal, unless both are 90°.'] : ['wrong-name', `${o}, alternate angles are equal`, 'These angles are on the same side of the crossing line, so they are not alternate.']],
          corresponding: [['wrong-name', `${D(S.x)}, alternate angles are equal`, 'The size is right, but these angles are on the same side of the crossing line. Alternate angles are on opposite sides.'], ['thought-co-interior', `${o}, co-interior angles add up to 180°`, 'Co-interior angles are both inside the parallel lines. These angles are in the same position at each crossing.']] }[key];
        return { q: `${PL}\nFind angle x and choose the reason.`, a: `${D(S.x)}, ${R.reason}`, diagram: parallel(S.dr, { ['T-' + S.g]: D(S.G), ['B-' + S.t]: 'x' }, { flip: S.flip }), x,
          why: `The two angles are ${R.where}. So they are ${R.n} angles${R.eq ? ' and they are equal' : `: 180° − ${D(S.G)} = ${D(S.x)}`}.` };
      },
      'which-diagram': (r) => {
        const th = r.int(52, 66), f = r.chance(0.5), ks = [key, ...Object.keys(REL).filter((k) => k !== key)], P = (k) => { const W = REL[k], g = r.pick(W.from); return Object.assign(parallel(th, { ['T-' + g]: 'a', ['B-' + W.to[g]]: 'b' }, { w: 44, h: 36, m: 9.5, flip: f }), {}); };
        return { q: `The lines with arrows are parallel.\nIn which diagram are a and b **${R.n}** angles?`, a: `a and b ${R.where}`, pics: ks.map(P), x: ks.slice(1).map((k) => ['picked-' + k, `a and b ${REL[k].where}`, `Here a and b are ${REL[k].n} angles: ${REL[k].where}.`]),
          why: `${R.n[0].toUpperCase() + R.n.slice(1)} angles are ${R.where}.` };
      },
      'split-angle': (r) => {
        const big = r.int(105, 135), p = r.int(30, 60), x = big - p, G = R.eq ? big : 180 - big, g = { alternate: 'LR', cointerior: 'LL', corresponding: 'UL' }[key], w2 = R.eq ? 180 - big : p + G; if (new Set([x, big, w2, p]).size < 4) return null;
        const f = r.chance(0.5), sp = f ? [58, D(p), 'x'] : [62, 'x', D(p)];
        return { q: `${PL}\nFind angle x.`, a: D(x), diagram: parallel(60, { ['T-' + g]: D(G) }, { split: sp, flip: r.chance(0.5) }),
          x: [['ignored-the-split', D(big), `This is ${D(p)} and x together. Take away ${D(p)}.`], R.eq ? ['subtracted-from-180', D(w2), `This is 180° − ${D(G)}. ${R.reason[0].toUpperCase() + R.reason.slice(1)}, so do not use 180° here.`] : ['did-not-subtract', D(w2), `This is ${D(G)} + ${D(p)}. Now take it away from 180°.`]],
          why: R.eq ? `${R.reason[0].toUpperCase() + R.reason.slice(1)}, so ${D(p)} + x = ${D(G)}. x = ${D(G)} − ${D(p)} = ${D(x)}.` : `Co-interior angles add up to 180°, so ${D(p)} + x = 180° − ${D(G)} = ${D(big)}. x = ${D(big)} − ${D(p)} = ${D(x)}.` };
      },
      'are-they-parallel': (r) => {
        const g = r.not(50, 85, [90]), h = 180 - g, ok = r.chance(0.5), second = R.eq === ok ? g : h, E = 'they are equal', N = 'they add up to 180°';
        const a = ok ? `Yes, because ${R.eq ? E : N}` : `No, because ${R.eq ? 'they are not equal' : 'they do not add up to 180°'}`;
        const w = ok ? `No, because ${R.eq ? 'they do not add up to 180°' : 'they are not equal'}` : `Yes, because ${R.eq ? N : E}`;
        return { q: `A line crosses two other lines. Two ${R.n} angles are ${D(g)} and ${D(second)}.\nAre the two lines parallel?`, a, x: [['wrong-rule', w, `On parallel lines, ${R.reason}.`], ['cannot-tell', 'You cannot tell from the angles', `You can tell. On parallel lines, ${R.reason}.`]],
          why: `On parallel lines, ${R.reason}. ${R.eq ? `${D(g)} and ${D(second)} are ${ok ? '' : 'not '}equal` : `${D(g)} + ${D(second)} = ${D(g + second)}`}, so the lines are ${ok ? '' : 'not '}parallel.` };
      },
    }, more);
  }
  function parSpot(key, more = {}, drop = []) {
    const R = REL[key], Cap = R.n[0].toUpperCase() + R.n.slice(1);
    const K = Object.assign({
      'wrong-rule': (r) => {
        const S = setup(r, key), g = 180 - S.x;
        return { q: `${PL}\nFind angle x.`, diagram: parallel(S.dr, { ['T-' + S.g]: D(S.G), ['B-' + S.t]: 'x' }, { flip: S.flip }), lines: [maybe(r, `${D(S.G)} and x are ${R.n} angles`), [R.eq ? `${Cap} angles add up to 180°` : 'Co-interior angles are equal'], R.eq ? `x = 180° − ${D(S.G)} = ${D(g)}` : `x = ${D(g)}`], got: D(g), a: D(S.x),
          why: R.eq ? `${Cap} angles are **equal**. It is co-interior angles that add up to 180°.` : 'Co-interior angles **add up to 180°**. One is acute and one is obtuse, unless both are 90°.', fix: [`${R.reason[0].toUpperCase() + R.reason.slice(1)}`, R.eq ? `x = ${D(S.x)}` : `x = 180° − ${D(S.G)} = ${D(S.x)}`] };
      },
      'wrong-name': (r) => {
        const S = setup(r, key), W = REL[key === 'alternate' ? 'corresponding' : 'alternate'], g = W.eq ? S.G : 180 - S.G;
        const got = `${D(g)} (${W.reason})`, a = `${D(S.x)} (${R.reason})`;
        return { q: `${PL}\nFind angle x. Give a reason.`, diagram: parallel(S.dr, { ['T-' + S.g]: D(S.G), ['B-' + S.t]: 'x' }, { flip: S.flip }), lines: [[`${D(S.G)} and x are ${W.n} angles`], maybe(r, W.reason[0].toUpperCase() + W.reason.slice(1)), `x = ${got}`], got, a,
          why: `The two angles are ${R.where}, so they are ${R.n} angles.${R.eq ? ' The size is right, but the reason is wrong.' : ''}`, fix: [`${D(S.G)} and x are ${R.n} angles`, `x = ${a}`] };
      },
      'next-angle-equal': (r) => {
        const S = setup(r, key), y = r.pick(NEXT[S.t]);
        return { q: `${PL}\nFind angle y.`, diagram: parallel(S.dr, { ['T-' + S.g]: D(S.G), ['B-' + S.t]: 'x', ['B-' + y]: 'y' }, { flip: S.flip }), lines: [`x = ${D(S.x)} (${R.reason})`, ['x and y are vertically opposite, so they are equal'], `y = ${D(S.x)}`], got: D(S.x), a: D(180 - S.x),
          why: 'x and y are next to each other on a straight line, so they add up to 180°.', fix: ['x and y are on a straight line', `y = 180° − ${D(S.x)} = ${D(180 - S.x)}`] };
      },
      'ignored-the-split': (r) => {
        const big = r.int(105, 135), p = r.int(30, 60), x = big - p, G = R.eq ? big : 180 - big, g = { alternate: 'LR', cointerior: 'LL', corresponding: 'UL' }[key]; if (x === p) return null;
        return { q: `${PL}\nFind angle x.`, diagram: parallel(60, { ['T-' + g]: D(G) }, { split: r.chance(0.5) ? [58, D(p), 'x'] : [62, 'x', D(p)], flip: r.chance(0.5) }), lines: [R.reason[0].toUpperCase() + R.reason.slice(1), R.eq ? `The angle ${R.n} to ${D(G)} is ${D(big)}` : `180° − ${D(G)} = ${D(big)}`, [`x = ${D(big)}`]], got: D(big), a: D(x),
          why: `${D(big)} is ${D(p)} and x together. Take away ${D(p)}.`, fix: [`${D(p)} + x = ${D(big)}`, `x = ${D(big)} − ${D(p)} = ${D(x)}`] };
      },
    }, more);
    drop.forEach((k) => delete K[k]);
    return K;
  }
  /** trapezium ABCD with AB parallel to DC; labels for the angles at A, B, C, D */
  const trapezium = (L, t) => ({ w: 62, h: 38, alt: `Trapezium ${L.join('')} with ${L[0] + L[1]} parallel to ${L[3] + L[2]}. ` + t.map((s, i) => (s ? `Angle ${s} is at ${L[i]}. ` : '')).join(''), draw: (d) => {
    const E = [6, 31], C = [56, 31], hh = 22, A = [E[0] + hh / Math.tan(rad(66)), 9], B = [C[0] - hh / Math.tan(rad(62)), 9], P = [A, B, C, E];
    shape(d, P, L); arrow(d, 31, 9); arrow(d, 31, 31);
    t.forEach((s, i) => s && markAngle(d, P[i], P[(i + 3) % 4], P[(i + 1) % 4], s, { r: 3 }));
  } });
  play('6.09.03a', { quick: parQuick('alternate'), spot: parSpot('alternate') });
  play('6.09.03b', {
    quick: parQuick('cointerior', {
      'trapezium': (r) => {
        const L = ['A', 'B', 'C', 'D'], c = r.int(50, 85), e = r.int(50, 85), left = r.chance(0.5), g = left ? e : c, o = left ? c : e; if (c === e) return null;
        return { q: `AB is parallel to DC. ${NAC}\nFind angle x.`, a: D(180 - g), diagram: trapezium(L, [left ? 'x' : '', left ? '' : 'x', D(c), D(e)]),
          x: [['thought-equal', D(g), `Co-interior angles are not equal here. They add up to 180°.`], ['wrong-pair', D(180 - o), `This uses the ${D(o)} angle. Use the angle on the same side as x, at the other parallel line.`]],
          why: `x and ${D(g)} are co-interior angles between AB and DC. 180° − ${D(g)} = ${D(180 - g)}.` };
      },
    }),
    spot: parSpot('cointerior', {
      'wrong-pair': (r) => {
        const L = ['A', 'B', 'C', 'D'], c = r.int(50, 85), e = r.int(50, 85); if (Math.abs(c - e) < 3) return null;
        return { q: `AB is parallel to DC. ${NAC}\nFind angle x.`, diagram: trapezium(L, ['x', '', D(c), D(e)]), lines: ['Co-interior angles add up to 180°', [`x and the ${D(c)} angle are co-interior`], `x = 180° − ${D(c)} = ${D(180 - c)}`], got: D(180 - c), a: D(180 - e),
          why: `Co-interior angles are on the same side. x is at A, so it goes with the angle at D, ${D(e)}.`, fix: [`x and the ${D(e)} angle are co-interior`, `x = 180° − ${D(e)} = ${D(180 - e)}`] };
      },
    }),
  });
  play('6.09.03c', { quick: parQuick('corresponding'), spot: parSpot('corresponding') });

  /* ---------- 6.09.04 ---------- */
  /** isosceles triangle standing on its base; t = [top, left, right, outside angle]; letters optional */
  const iso = (t, o = {}) => ({ w: o.ext ? 60 : 46, h: 38, alt: 'Isosceles triangle with the two sloping sides marked equal. ' + [['at the top', t[0]], ['at the bottom left', t[1]], ['at the bottom right', t[2]], ['outside the triangle on the right, where the bottom side is extended', t[3]]].filter((v) => v[1]).map((v) => `Angle ${v[1]} is ${v[0]}`).join('. '), draw: (d) => {
    const A = [23, 5], B = [7, 32], C = [39, 32]; shape(d, [A, B, C]); tick(d, A, B); tick(d, A, C);
    if (o.ext) { d.line(39, 32, 58, 32); mark(d, C, 0, dir(C, A), t[3], { r: 3.4, dist: 7.5 }); }
    if (t[0]) markAngle(d, A, B, C, t[0], { r: 3 }); if (t[1]) markAngle(d, B, A, C, t[1], { r: 3 }); if (t[2]) markAngle(d, C, A, B, t[2], { r: 3 });
  } });
  /** any triangle with the base extended; labels a (left), b (top), x (outside right) */
  const exterior = (a, b, x, inner) => ({ w: 62, h: 38, alt: `Triangle with the bottom side extended to the right. The angle at the bottom left is ${a}, the angle at the top is ${b} and the angle outside, on the right, is ${x}${inner ? `. The angle inside at the bottom right is ${inner}` : ''}`, draw: (d) => {
    const A = [6, 32], B = [20, 6], C = [38, 32]; shape(d, [A, B, C]); d.line(38, 32, 60, 32);
    markAngle(d, A, B, C, a, { r: 3 }); markAngle(d, B, A, C, b, { r: 3 }); mark(d, C, 0, dir(C, B), x, { r: 3.4, dist: 7.5 }); if (inner) markAngle(d, C, A, B, inner, { r: 3 });
  } });
  const TT = {
    equilateral: ['All its angles are 60°', 'All its sides are equal'], isosceles: ['It has at least 2 equal angles', 'It has at least 2 equal sides'], scalene: ['It has no equal angles', 'It has no equal sides'], 'right-angled': ['Two angles add up to 90°', 'One of its angles is 90°'],
  };
  const TF = {
    equilateral: [['One of its angles is 90°', 'All the angles in an equilateral triangle are 60°.'], ['It has exactly 2 equal sides', 'All three sides of an equilateral triangle are equal.']],
    isosceles: [['All its sides are equal', 'Only equilateral triangles have three equal sides. An isosceles triangle can have just two.'], ['One of its angles is 90°', 'Some isosceles triangles have a right angle, but not all of them.'], ['All its angles are less than 90°', 'Angles of 120°, 30° and 30° make an isosceles triangle with an obtuse angle.']],
    scalene: [['One of its angles is more than 90°', 'Angles of 50°, 60° and 70° make a scalene triangle with no obtuse angle.'], ['One of its angles is 90°', 'Some scalene triangles have a right angle, but not all of them.'], ['It has 2 equal sides', 'Scalene means no sides are equal.']],
    'right-angled': [['It has no equal sides', 'Angles of 90°, 45° and 45° make a right-angled triangle with two equal sides.'], ['It has 2 equal angles', 'Angles of 90°, 30° and 60° make a right-angled triangle with no equal angles.'], ['Its two smaller angles are both 45°', 'They can be 30° and 60°. They only have to add up to 90°.']],
  };
  play('6.09.04', {
    quick: {
      'third-angle': (r) => {
        const a = r.int(25, 95), b = r.int(25, 85), x = 180 - a - b; if (x < 20 || a === b || a + b === 90 || a === 90) return null;
        return { q: `A triangle has angles of ${D(a)}, ${D(b)} and x.\nFind x.`, a: D(x), x: [['did-not-subtract', D(a + b), `This is ${D(a)} + ${D(b)}. Now take it away from 180°.`], Math.min(a, b) < x ? ['thought-equal', D(Math.min(a, b)), `Nothing says that x is equal to ${D(Math.min(a, b))}. Use the angle sum, 180°.`] : ['subtracted-one-only', D(180 - Math.max(a, b)), `This only takes away ${D(Math.max(a, b))}. Take away ${D(Math.min(a, b))} as well.`]],
          why: `The angles in a triangle add up to 180°. 180° − ${D(a)} − ${D(b)} = ${D(x)}.` };
      },
      'top-angle-given': (r) => {
        const t = 2 * (r.chance(0.5) ? r.int(12, 28) : r.not(32, 65, [45])), b = (180 - t) / 2;
        return { q: `The dashes show equal sides. ${NAC}\nFind angle x.`, a: D(b), diagram: iso(r.chance(0.5) ? [D(t), 'x', ''] : [D(t), '', 'x']), x: [['did-not-halve', D(180 - t), 'This is both bottom angles together. Divide by 2.'], ['wrong-pair-equal', D(t), 'The equal angles are the two at the bottom, not the top one.']],
          why: `The two bottom angles are equal. 180° − ${D(t)} = ${D(180 - t)}, and ${D(180 - t)} ÷ 2 = ${D(b)}.` };
      },
      'exterior-angle': (r) => {
        const a = r.int(35, 75), b = r.int(35, 80), s = a + b; if (a === b || Math.abs(s - 90) < 3) return null;
        return { q: `One side of the triangle is extended. ${NAC}\nFind angle x.`, a: D(s), diagram: exterior(D(a), D(b), 'x'), x: [['found-inside-angle', D(180 - s), `This is the third angle **inside** the triangle. x is outside, next to it.`], ['used-one-angle', D(180 - a), `This is 180° − ${D(a)}. x and ${D(a)} are not next to each other on a line.`]],
          why: `An exterior angle equals the sum of the two opposite interior angles: ${D(a)} + ${D(b)} = ${D(s)}.` };
      },
      'isosceles-exterior': (r) => {
        const e = r.chance(0.65) ? r.int(122, 145) : r.int(100, 118), b = 180 - e, t = 180 - 2 * b; if (t === b || t === e) return null;
        return { q: `The dashes show equal sides. One side is extended. ${NAC}\nFind angle x.`, a: D(t), diagram: iso(['x', '', '', D(e)], { ext: true }), x: [['stopped-at-base-angle', D(b), `This is the angle inside the triangle next to ${D(e)}. x is the angle at the top.`], ['did-not-subtract', D(2 * b), `This is the two bottom angles together. Now take it away from 180°.`]],
          why: `The bottom angles are both 180° − ${D(e)} = ${D(b)}. So x = 180° − ${D(b)} − ${D(b)} = ${D(t)}.` };
      },
      'always-true': (r) => {
        const k = r.pick(Object.keys(TT)), [p, q] = r.shuffle(TF[k]);
        return { q: `Which is **always** true for ${/^[aeiou]/.test(k) ? 'an' : 'a'} ${k} triangle?`, a: r.pick(TT[k]), x: [['sometimes-true', p[0], p[1]], ['sometimes-true-2', q[0], q[1]]],
          why: { equilateral: 'Equilateral means 3 equal sides and 3 equal angles of 60°.', isosceles: 'Isosceles means at least 2 equal sides, and the angles opposite them are equal.', scalene: 'Scalene means no equal sides and no equal angles.', 'right-angled': 'One angle is 90°, so the other two add up to 180° − 90° = 90°.' }[k] };
      },
      'equal-sides-named': (r) => {
        const [A, B, C] = let3(r), b = r.not(35, 80, [45, 60]), t = 180 - 2 * b;
        return { q: `In triangle ${A + B + C}, ${A + B} = ${A + C}. The angle at ${B} is ${D(b)}.\nWhat is the angle at ${A}?`, a: D(t), x: [['wrong-pair-equal', D(b), `${A + B} and ${A + C} are equal, so the equal angles are at ${B} and ${C}.`], ['subtracted-once', D(180 - b), `This only takes away the angle at ${B}. The angle at ${C} is ${D(b)} too.`]],
          why: `The equal angles are at ${B} and ${C}: both ${D(b)}. 180° − ${D(b)} − ${D(b)} = ${D(t)}.` };
      },
    },
    spot: {
      'exterior-in-the-sum': (r) => {
        const a = r.int(35, 75), b = r.int(35, 80), s = a + b; if (s === 90) return null;
        return { q: `One side of the triangle is extended. ${NAC}\nFind angle x.`, diagram: exterior(D(a), D(b), 'x'), lines: [[`${D(a)}, ${D(b)} and x add up to 180°`], `${D(a)} + ${D(b)} = ${D(s)}`, `x = 180° − ${D(s)} = ${D(180 - s)}`], got: D(180 - s), a: D(s),
          why: 'x is outside the triangle. The three angles **inside** the triangle add up to 180°.', fix: ['The exterior angle is the sum of the two opposite interior angles', `x = ${D(a)} + ${D(b)} = ${D(s)}`] };
      },
      'wrong-equal-angles': (r) => {
        const [A, B, C] = let3(r), b = r.not(35, 80, [45, 60]), t = 180 - 2 * b;
        return { q: `In triangle ${A + B + C}, ${A + B} = ${A + C}. The angle at ${B} is ${D(b)}.\nFind the angle at ${A}.`, lines: [maybe(r, 'Two sides are equal, so two angles are equal'), [`The equal angles are at ${A} and ${B}`], `The angle at ${A} is ${D(b)}`], got: D(b), a: D(t),
          why: `The equal sides meet at ${A}, so the equal angles are at the other two corners, ${B} and ${C}.`, fix: [`The equal angles are at ${B} and ${C}: both ${D(b)}`, `Angle at ${A} = 180° − ${D(b)} − ${D(b)} = ${D(t)}`] };
      },
      'subtracted-once': (r) => {
        const e = r.int(105, 140), b = 180 - e, t = 180 - 2 * b;
        return { q: `The dashes show equal sides. One side is extended. ${NAC}\nFind angle x.`, diagram: iso(['x', '', '', D(e)], { ext: true }), lines: [`180° − ${D(e)} = ${D(b)}`, maybe(r, `Both bottom angles are ${D(b)}`), [`x + ${D(b)} = 180°`], `x = ${D(e)}`], got: D(e), a: D(t),
          why: `There are two bottom angles of ${D(b)}. Both must be taken away from 180°.`, fix: [`x + ${D(b)} + ${D(b)} = 180°`, `x = 180° − ${D(2 * b)} = ${D(t)}`] };
      },
      'did-not-halve': (r) => {
        const t = 2 * r.int(48, 70), z = 180 - t; // an obtuse top angle, so the pupil's bottom angles are not obtuse
        return { q: `The dashes show equal sides. ${NAC}\nFind angle x.`, diagram: iso([D(t), 'x', '']), lines: [maybe(r, 'The two bottom angles are equal'), `180° − ${D(t)} = ${D(z)}`, [`Each bottom angle is ${D(z)}`], maybe(r, `x = ${D(z)}`)], got: D(z), a: D(z / 2),
          why: `${D(z)} is the two bottom angles together, so share it between them.`, fix: [`${D(z)} ÷ 2 = ${D(z / 2)}`, `x = ${D(z / 2)}`] };
      },
      'right-angle-left-out': (r) => {
        const p = r.int(20, 70), w = r.chance(0.5);
        return { q: `A right-angled triangle has an angle of ${D(p)}.\nFind the other angle.`, lines: [w ? 'The angles in a triangle add up to 180°' : null, [`${D(p)} + the other angle = 180°`], `Other angle = 180° − ${D(p)} = ${D(180 - p)}`], got: D(180 - p), a: D(90 - p),
          why: 'The right angle was left out. It uses 90° of the 180°.', fix: [`90° + ${D(p)} + the other angle = 180°`, `Other angle = 180° − ${D(90 + p)} = ${D(90 - p)}`] };
      },
    },
  });

  /* ---------- 6.09.05 ---------- */
  const para = (t) => ({ w: 62, h: 34, alt: 'Parallelogram. Going round from the bottom left, the angles are ' + t.map((v) => v || 'not marked').join(', '), draw: (d) => {
    const A = [7, 28], B = [45, 28], C = [55, 6], E = [17, 6], P = [A, B, C, E]; shape(d, P);
    arrow(d, 27, 28); arrow(d, 37, 6); t.forEach((s, i) => s && markAngle(d, P[i], P[(i + 3) % 4], P[(i + 1) % 4], s, { r: 3, dist: i % 2 ? 6.5 : 8.5 }))
  } });
  const kite = (t) => ({ w: 44, h: 46, alt: `Kite. The top angle is ${t[0]}, the bottom angle is ${t[2]}, the left angle is ${t[3] || 'not marked'} and the right angle is ${t[1] || 'not marked'}`, draw: (d) => {
    const P = [[22, 4], [37, 18], [22, 42], [7, 18]]; shape(d, P); tick(d, P[3], P[0]); tick(d, P[0], P[1]); tick(d, P[1], P[2], 2); tick(d, P[2], P[3], 2);
    t.forEach((s, i) => s && markAngle(d, P[i], P[(i + 3) % 4], P[(i + 1) % 4], s, { r: 3, dist: i === 2 ? 9 : 7 }));
  } });
  const QN = [
    ['4 equal sides and no right angles', 'Rhombus', [['thought-equal-sides-is-square', 'Square', 'A square has 4 equal sides, but it also has 4 right angles.'], ['mixed-up-kite', 'Kite', 'The sides of a kite are not all equal, unless it is a rhombus.']]],
    ['4 right angles, but not all its sides are equal', 'Rectangle', [['thought-right-angles-is-square', 'Square', 'A square has 4 right angles, but all 4 of its sides are equal.'], ['mixed-up-parallelogram', 'Rhombus', 'A rhombus has 4 equal sides. This shape does not.']]],
    ['exactly 1 pair of parallel sides', 'Trapezium', [['mixed-up-parallelogram', 'Parallelogram', 'A parallelogram has 2 pairs of parallel sides.'], ['mixed-up-kite', 'Kite', 'A kite has no parallel sides, unless it is a rhombus.']]],
    ['2 pairs of parallel sides, no right angles, and sides that are not all equal', 'Parallelogram', [['mixed-up-trapezium', 'Trapezium', 'A trapezium has only 1 pair of parallel sides.'], ['mixed-up-rhombus', 'Rhombus', 'A rhombus has 2 pairs of parallel sides, but all its sides are equal.']]],
    ['2 pairs of equal sides next to each other, but not all sides equal', 'Kite', [['mixed-up-parallelogram', 'Parallelogram', 'In a parallelogram the equal sides are opposite each other.'], ['mixed-up-rhombus', 'Rhombus', 'All 4 sides of a rhombus are equal.']]],
    ['4 equal sides and 4 right angles', 'Square', [['stopped-at-rhombus', 'Rhombus', 'A rhombus has 4 equal sides, but this shape has 4 right angles too. Square is the best name.'], ['stopped-at-rectangle', 'Rectangle', 'A rectangle has 4 right angles, but this shape has 4 equal sides too. Square is the best name.']]],
  ];
  const ALW = [['square', 'rectangle', 'a square has 4 right angles and its opposite sides are equal'], ['square', 'rhombus', 'a square has 4 equal sides'], ['rhombus', 'parallelogram', 'the opposite sides of a rhombus are parallel'], ['rectangle', 'parallelogram', 'the opposite sides of a rectangle are parallel']];
  const NOT = [['rectangle', 'square', 'A rectangle can have sides that are not all equal.'], ['rhombus', 'square', 'A rhombus can have no right angles.'], ['parallelogram', 'rhombus', 'A parallelogram can have sides that are not all equal.'], ['parallelogram', 'rectangle', 'A parallelogram can have no right angles.'], ['trapezium', 'parallelogram', 'A trapezium has only 1 pair of parallel sides.']];
  /* [shape, wider family, what only the shape must have, [a wrong answer that starts with a number too], [other wrong answers]] */
  const EXTRA = [
    ['square', 'rectangle', '4 equal sides', [['4 right angles', 'Every rectangle has 4 right angles.']], [['Equal opposite sides', 'Every rectangle has equal opposite sides.'], ['2 pairs of parallel sides', 'Every rectangle has 2 pairs of parallel sides.']]],
    ['square', 'rhombus', '4 right angles', [['4 equal sides', 'Every rhombus has 4 equal sides.']], [['Equal opposite angles', 'Every rhombus has equal opposite angles.'], ['2 pairs of parallel sides', 'Every rhombus has 2 pairs of parallel sides.']]],
    ['rectangle', 'parallelogram', '4 right angles', [['4 equal sides', 'A rectangle does not need 4 equal sides. Only a square does.']], [['Equal opposite sides', 'Every parallelogram has equal opposite sides.'], ['2 pairs of parallel sides', 'Every parallelogram has 2 pairs of parallel sides.']]],
    ['rhombus', 'parallelogram', '4 equal sides', [['4 right angles', 'A rhombus does not need 4 right angles. Only a square does.']], [['Equal opposite angles', 'Every parallelogram has equal opposite angles.'], ['2 pairs of parallel sides', 'Every parallelogram has 2 pairs of parallel sides.']]],
    ['square', 'kite', '2 pairs of parallel sides', [], [['2 pairs of equal sides', 'Every kite has 2 pairs of equal sides.'], ['A line of symmetry', 'Every kite has a line of symmetry.']]],
    ['rhombus', 'kite', '2 pairs of parallel sides', [], [['2 pairs of equal sides', 'Every kite has 2 pairs of equal sides.'], ['A line of symmetry', 'Every kite has a line of symmetry.']]],
  ];
  const Cp = (s) => s[0].toUpperCase() + s.slice(1);
  play('6.09.05', {
    quick: {
      'parallelogram-angles': (r) => {
        const p = r.not(50, 80, [60]), o = 180 - p, S = (a) => `x = ${D(a[0])}, y = ${D(a[1])}, z = ${D(a[2])}`;
        return { q: `This is a parallelogram. ${NAC}\nFind the three missing angles.`, a: S([o, p, o]), diagram: para([D(p), 'x', 'y', 'z']), x: [['next-angles-equal', S([p, o, o]), `x is next to the ${D(p)} angle, so together they add up to 180°. It is **opposite** angles that are equal.`], ['opposite-not-equal', S([o, o, p]), `y is opposite the ${D(p)} angle, so it is also ${D(p)}.`]],
          why: `y is opposite ${D(p)}, so y = ${D(p)}. x = 180° − ${D(p)} = ${D(o)}, and z is opposite x.` };
      },
      'fourth-angle': (r) => {
        const a = r.int(60, 130), b = r.int(60, 130), c = r.int(60, 130), x = 360 - a - b - c; if (x < 45 || x > 140 || new Set([x, b, 180 - c, 180 - a]).size < 4 || a + c === 180 || Math.abs(x - b) < 4) return null;
        return { q: `The angles of a quadrilateral, in order, are ${D(a)}, ${D(b)}, ${D(c)} and x.\nFind x.`, a: D(x), x: [['opposite-equal', D(b), 'Opposite angles are equal in a parallelogram, but not in every quadrilateral.'], ['next-adds-to-180', D(180 - c), `x and ${D(c)} do not have to add up to 180°. All **four** angles add up to 360°.`]],
          why: `${D(a)} + ${D(b)} + ${D(c)} = ${D(360 - x)}. 360° − ${D(360 - x)} = ${D(x)}.` };
      },
      'name-from-properties': (r) => {
        const [p, a, x] = r.pick(QN), w = r.pick(['A quadrilateral has', 'My shape is a quadrilateral. It has']);
        return { q: `${w} ${p}.\nWhat is the best name for it?`, a, x, why: { Rhombus: 'A rhombus has 4 equal sides. It does not need right angles.', Rectangle: '4 right angles makes a rectangle. It is a square only if all 4 sides are equal.', Trapezium: 'A trapezium has exactly 1 pair of parallel sides.', Parallelogram: 'Both pairs of opposite sides are parallel, so it is a parallelogram.', Kite: 'A kite has 2 pairs of equal sides next to each other.', Square: '4 equal sides **and** 4 right angles makes a square.' }[a] };
      },
      'always-true': (r) => {
        const a = r.pick(ALW), [p, q] = r.shuffle(NOT).slice(0, 2), S = (v) => `Every ${v[0]} is a ${v[1]}`;
        return { q: 'Which statement is true?', a: S(a), x: [['wrong-way-round', S(p), p[2]], ['wrong-way-round-2', S(q), q[2]]], why: `${S(a)}, because ${a[2]}.` };
      },
      'kite-angles': (r) => {
        const x = r.int(80, 125), b = 2 * r.int(20, 40), t = 360 - 2 * x - b; if (t < b + 10 || t > 130 || t === x || (360 - b) / 2 === x) return null;
        return { q: `This is a kite. ${NAC}\nFind angle x.`, a: D(x), diagram: kite([D(t), 'x', D(b), 'x']), x: [['subtracted-one-only', D((360 - b) / 2), `This takes away only ${D(b)}. Take away ${D(t)} as well.`], ['wrong-pair-equal', D(t), `The two side angles marked x are equal to each other. They are not equal to the top angle.`]],
          why: `The angles add up to 360°. 360° − ${D(t)} − ${D(b)} = ${D(2 * x)}. The two x angles are equal, so x = ${D(2 * x)} ÷ 2 = ${D(x)}.` };
      },
      'extra-property': (r) => {
        const [s, g, a, P, Q] = r.pick(EXTRA), [p, q] = [...P, ...r.shuffle(Q)];
        return { q: `Every ${s} has this, but some ${g === 'rhombus' ? 'rhombuses' : g + 's'} do not.\nWhat is it?`, a, x: [['shared-property', p[0], p[1]], ['shared-property-2', q[0], q[1]]], why: `Every ${s} has ${a}. ${Cp(/^[aeiou]/.test(g) ? 'an' : 'a')} ${g} does not need to.` };
      },
    },
    spot: {
      'opposite-add-to-180': (r) => {
        const p = r.int(50, 80), o = 180 - p;
        return { q: `This is a parallelogram. ${NAC}\nFind angle x.`, diagram: para([D(p), '', 'x', '']), lines: [maybe(r, `x is opposite the ${D(p)} angle`), ['Opposite angles in a parallelogram add up to 180°'], `x = 180° − ${D(p)} = ${D(o)}`], got: D(o), a: D(p),
          why: 'Opposite angles in a parallelogram are **equal**. It is angles next to each other that add up to 180°.', fix: ['Opposite angles in a parallelogram are equal', `x = ${D(p)}`] };
      },
      'right-angles-means-square': (r) => {
        const a = r.int(3, 12), b = r.not(3, 12, [a]);
        return { q: `A quadrilateral has 4 right angles. Its sides are ${a} cm, ${b} cm, ${a} cm and ${b} cm.\nWhat is its name?`, lines: ['It has 4 right angles', maybe(r, 'Its opposite sides are equal'), ['Every shape with 4 right angles is a square'], 'Answer: square'], got: 'square', a: 'rectangle',
          why: `A square also needs 4 equal sides. ${a} cm and ${b} cm are not equal.`, fix: ['4 right angles, but the sides are not all equal', 'Answer: rectangle'] };
      },
      'did-not-halve': (r) => {
        const x = r.int(70, 85), b = r.int(60, 90), t = 360 - 2 * x - b; if (t < b + 5 || t > 130) return null;
        return { q: `This is a kite. ${NAC}\nFind angle x.`, diagram: kite([D(t), 'x', D(b), 'x']), lines: [`${D(t)} + ${D(b)} = ${D(t + b)}`, `360° − ${D(t + b)} = ${D(2 * x)}`, [`x = ${D(2 * x)}`]], got: D(2 * x), a: D(x),
          why: `${D(2 * x)} is both x angles together. Divide by 2.`, fix: [`2x = ${D(2 * x)}`, `x = ${D(2 * x)} ÷ 2 = ${D(x)}`] };
      },
      'top-equals-bottom': (r) => {
        const s = r.int(95, 120), t = r.int(75, 110), b = 360 - 2 * s - t; if (b < 30 || b > t - 10 || t === s) return null;
        return { q: `This is a kite. ${NAC}\nFind angle x.`, diagram: kite([D(t), D(s), 'x', '']), lines: [[`The top and bottom angles of a kite are equal`], maybe(r, `x is opposite the ${D(t)} angle`), `x = ${D(t)}`], got: D(t), a: D(b),
          why: `Only one pair of angles in a kite must be equal: the two side angles, where the unequal sides meet.`, fix: [`The two side angles are equal: both ${D(s)}`, `x = 360° − ${D(t)} − ${D(s)} − ${D(s)} = ${D(b)}`] };
      },
      'next-angles-equal': (r) => {
        const p = r.int(50, 80);
        return { q: `This is a parallelogram. ${NAC}\nFind angle x.`, diagram: para([D(p), 'x', '', '']), lines: [[`x is next to the ${D(p)} angle, so they are equal`], `x = ${D(p)}`], got: D(p), a: D(180 - p),
          why: 'In a parallelogram, opposite angles are equal. Angles next to each other add up to 180°.', fix: [`x + ${D(p)} = 180°`, `x = 180° − ${D(p)} = ${D(180 - p)}`] };
      },
    },
  });

  /* ---------- 6.09.06 ---------- */
  const PN = { 5: 'pentagon', 6: 'hexagon', 7: 'heptagon', 8: 'octagon', 9: 'nonagon', 10: 'decagon' }, sum = (k) => (k - 2) * 180, an = (s) => (/^[aeiou]/.test(s) ? 'an ' : 'a ') + s;
  const poly = (k, o = {}) => ({ w: 44, h: 42, alt: `Polygon with ${k} sides${o.fan ? ', split by lines from one corner to the other corners' : ''}`, draw: (d) => { const P = Array.from({ length: k }, (_, i) => at([22, 21], 90 + (360 / k) * i, 18)); d.poly(P, { fill: FILL }); if (o.fan) for (let i = 2; i < k - 1; i++) d.line(P[0][0], P[0][1], P[i][0], P[i][1]); } });
  const REG = [['Square', 'All 4 sides are equal and all 4 angles are 90°.'], ['Equilateral triangle', 'All 3 sides are equal and all 3 angles are 60°.']];
  const IRR = [['Rhombus', 'Its sides are all equal, but its angles are not all equal.'], ['Rectangle', 'Its angles are all equal, but its sides are not all equal.'], ['Kite', 'Its sides are not all equal.'], ['Parallelogram', 'Its sides and angles are not all equal.'], ['Right-angled triangle', 'Its angles are not all equal.']];
  /** pentagon with two small angles s and s2, two big ones and x: none is 108°, and all are less than 180° */
  const pent = (r) => { for (;;) { const x = r.int(62, 116), s = r.int(44, 60), s2 = r.int(62, 74), T = 540 - x - s - s2, a = r.int(110, 170), b = T - a; if (b >= 110 && b <= 170 && a !== b && ![a, b].includes(108) && Math.abs(x - 108) > 2 && x + s <= 170) return { s, s2, x, as: r.shuffle([s, s2, a, b]) }; } };
  play('6.09.06', {
    quick: {
      'angle-sum': (r) => {
        const k = r.pick([5, 6, 7, 8, 9, 10]), w = r.chance(0.5);
        return { q: w ? `What do the angles inside ${an(PN[k])} add up to?` : `A polygon has ${k} sides. What do the angles inside it add up to?`, a: D(sum(k)), x: [['forgot-minus-two', D(k * 180), `This is ${k} × 180°. A polygon with ${k} sides splits into ${k - 2} triangles, not ${k}.`], r.chance(0.7) ? ['subtracted-one', D((k - 1) * 180), `This is ${k - 1} × 180°. Take 2 from the number of sides, not 1.`] : ['subtracted-three', D((k - 3) * 180), `This is ${k - 3} × 180°. That counts the lines you draw, not the triangles.`]],
          why: `${w ? Cp(an(PN[k])) + ` has ${k} sides. ` : ''}(${k} − 2) × 180° = ${k - 2} × 180° = ${D(sum(k))}.` };
      },
      'how-many-triangles': (r) => {
        const k = r.int(5, 12);
        return { q: `A polygon has ${k} sides. You split it into triangles by drawing lines from one corner to the others.\nHow many triangles do you make?`, a: String(k - 2), x: [['same-as-sides', String(k), `Two of the sides touch the corner you start from, so you get 2 fewer triangles than sides.`], r.chance(0.6) ? ['subtracted-one', String(k - 1), `Two sides touch the corner you start from, not one. Take away 2, not 1.`] : ['counted-lines', String(k - 3), `This is how many lines you draw. The lines make one more triangle than that.`]],
          why: `A polygon with n sides makes n − 2 triangles. ${k} − 2 = ${k - 2}.` };
      },
      'regular-interior': (r) => {
        const k = r.pick([5, 6, 8, 9, 10]), w = r.chance(0.5);
        return { q: `What is the size of each interior angle of a regular ${w ? PN[k] : `polygon with ${k} sides`}?`, a: D(sum(k) / k), x: r.shuffle([['found-exterior', D(360 / k), `This is 360° ÷ ${k}, the **exterior** angle.`], ['divided-by-triangles', '180°', `This is ${D(sum(k))} ÷ ${k - 2}. Divide by the number of angles, ${k}.`], ['one-triangle-too-many', D(((k - 1) * 180) / k), `This uses ${k - 1} × 180° = ${D((k - 1) * 180)}. A polygon with ${k} sides splits into ${k - 2} triangles, so its angles add up to ${D(sum(k))}.`]].filter((o) => !o[1].includes('.'))).slice(0, 2),
          why: `Angle sum = (${k} − 2) × 180° = ${D(sum(k))}. ${D(sum(k))} ÷ ${k} = ${D(sum(k) / k)}.` };
      },
      'missing-angle': (r) => {
        const { s, s2, x, as } = pent(r), reg = x > 108 || x + s2 > 172 || r.chance(0.25), t = reg && x + s2 <= 172 && r.chance(0.5) ? s2 : s;
        return { q: `A pentagon has angles of ${as.map(D).join(', ')} and x.\nFind x.`, a: D(x), x: [reg ? ['assumed-regular', '108°', 'This is 540° ÷ 5. That works only when all the angles are equal.'] : ['missed-an-angle-2', D(x + s2), `The ${D(s2)} angle was not taken away.`], ['missed-an-angle', D(x + t), `The ${D(t)} angle was not taken away.`]],
          why: `The angles in a pentagon add up to 3 × 180° = 540°. ${as.map(D).join(' + ')} = ${D(540 - x)}, and 540° − ${D(540 - x)} = ${D(x)}.` };
      },
      'sides-from-exterior': (r) => {
        const k = r.pick([6, 8, 10, 12, 18, 20]), e = 360 / k, w = r.pick(['Each exterior angle of a regular polygon is', 'A regular polygon has exterior angles of']);
        return { q: `${w} ${D(e)}.\nHow many sides does it have?`, a: String(k), x: [['used-180', String(k / 2), `This is 180° ÷ ${D(e)}. The exterior angles add up to 360°.`], r.chance(0.5) ? ['subtracted-two', String(k - 2), `360° ÷ ${D(e)} = ${k} is already the number of sides. Do not subtract 2.`] : ['added-two', String(k + 2), `360° ÷ ${D(e)} = ${k} is already the number of sides. Do not add 2.`]],
          why: `Exterior angle = 360° ÷ n, so n = 360° ÷ ${D(e)} = ${k}.` };
      },
      'which-is-regular': (r) => {
        const a = r.pick(REG), [p, q] = r.shuffle(IRR).slice(0, 2);
        return { q: 'Which shape is a **regular** polygon?', a: a[0], x: [['not-regular', p[0], p[1]], ['not-regular-2', q[0], q[1]]], why: `Regular means all the sides are equal **and** all the angles are equal. ${a[1]}` };
      },
    },
    spot: {
      'too-many-triangles': (r) => {
        const k = r.pick([5, 6, 7, 8, 9, 10]), nm = r.chance(0.5);
        return { q: `Find the sum of the angles inside ${nm ? an(PN[k]) : `a polygon with ${k} sides`}.`, diagram: poly(k), lines: [nm ? `${Cp(an(PN[k]))} has ${k} sides` : null, [`It splits into ${k} triangles`], `${k} × 180° = ${D(k * 180)}`], got: D(k * 180), a: D(sum(k)),
          why: `Drawing lines from one corner makes ${k} − 2 = ${k - 2} triangles.`, fix: [`It splits into ${k - 2} triangles`, `${k - 2} × 180° = ${D(sum(k))}`] };
      },
      'exterior-for-interior': (r) => {
        const k = r.pick([5, 6, 8, 9, 10]), w = r.chance(0.5), nm = w ? `regular ${PN[k]}` : `regular polygon with ${k} sides`;
        return { q: `Find the size of each interior angle of a ${nm}.`, diagram: w ? undefined : poly(k), lines: [maybe(r, `It has ${k} equal angles`), ['The interior angles add up to 360°'], `360° ÷ ${k} = ${D(360 / k)}`], got: D(360 / k), a: D(sum(k) / k),
          why: `The **exterior** angles add up to 360°. The interior angles of this polygon add up to (${k} − 2) × 180°.`, fix: [`(${k} − 2) × 180° = ${D(sum(k))}`, `${D(sum(k))} ÷ ${k} = ${D(sum(k) / k)}`] };
      },
      'assumed-regular': (r) => {
        const { x, as } = pent(r);
        return { q: `A pentagon has angles of ${as.map(D).join(', ')} and x.\nFind x.`, lines: ['Angle sum of a pentagon = 3 × 180° = 540°', ['All 5 angles are equal'], `x = 540° ÷ 5 = 108°`], got: '108°', a: D(x),
          why: 'The angles in the question are different, so this pentagon is not regular.', fix: [`${as.map(D).join(' + ')} = ${D(540 - x)}`, `x = 540° − ${D(540 - x)} = ${D(x)}`] };
      },
      'exterior-uses-180': (r) => {
        const k = r.pick([6, 8, 10, 12, 18, 20]), e = 360 / k, w = r.pick(['Each exterior angle of a regular polygon is', 'A regular polygon has exterior angles of']);
        return { q: `${w} ${D(e)}.\nHow many sides does it have?`, lines: [['The exterior angles add up to 180°'], `180° ÷ ${D(e)} = ${k / 2}`, maybe(r, `It has ${k / 2} sides`)], got: String(k / 2), a: String(k),
          why: 'The exterior angles of any polygon add up to a full turn, 360°.', fix: ['The exterior angles add up to 360°', `360° ÷ ${D(e)} = ${k}`] };
      },
      'forgot-to-divide': (r) => {
        const k = r.pick([5, 6, 8, 9, 10]);
        return { q: `Find the size of each interior angle of a regular ${r.chance(0.5) ? PN[k] : `polygon with ${k} sides`}.`, lines: [`(${k} − 2) × 180° = ${D(sum(k))}`, maybe(r, `It splits into ${k - 2} triangles`), [`Each angle = ${D(sum(k))} ÷ ${k - 2}`], `= 180°`], got: '180°', a: D(sum(k) / k),
          why: `${k - 2} is the number of triangles. There are ${k} angles, so divide by ${k}.`, fix: [`Each angle = ${D(sum(k))} ÷ ${k}`, `= ${D(sum(k) / k)}`] };
      },
    },
  });
})();
