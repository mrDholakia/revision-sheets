/* Quick test and Spot the mistake · Year 8 · Unit 8.05 Constructions */
(function () {
  const { play, maybe, fmt: F } = RS;
  const n = F.n, RAD = Math.PI / 180, INK = [20, 24, 33];
  const cm = (v) => n(v) + ' cm';
  const D = (v) => n(v) + '°';
  const NAMES = [['A', 'B', 'C'], ['P', 'Q', 'R'], ['X', 'Y', 'Z'], ['D', 'E', 'F'], ['L', 'M', 'N']];

  /* ---------- drawing helpers (mm, y down) ---------- */
  /** where the arc of radius r1 from P meets the arc of radius r2 from Q; side 1 = above PQ when P is on the left */
  const meet = (P, r1, Q, r2, side = 1) => {
    const L = Math.hypot(Q[0] - P[0], Q[1] - P[1]), a = (r1 * r1 - r2 * r2 + L * L) / (2 * L), h = Math.sqrt(r1 * r1 - a * a) * side, u = [(Q[0] - P[0]) / L, (Q[1] - P[1]) / L];
    return [P[0] + a * u[0] + h * u[1], P[1] + a * u[1] - h * u[0]];
  };
  const angle = (P, X) => Math.atan2(P[1] - X[1], X[0] - P[0]) / RAD;
  /** a short compass arc with centre P, passing through X */
  const nick = (d, P, X, len = 7) => { const R = Math.hypot(X[0] - P[0], X[1] - P[1]), a = angle(P, X), s = len / 2 / R / RAD; d.arc(P[0], P[1], R, a - s, a + s); };
  const seg = (d, P, Q, o = {}) => d.line(P[0], P[1], Q[0], Q[1], Object.assign({ w: 0.5 }, o));
  const lab = (d, s, P, dx, dy) => d.text(s, P[0] + dx, P[1] + dy, { size: 8 });
  const dot = (d, P) => d.circle(P[0], P[1], 0.5, { fill: INK });
  const mid = (P, Q) => [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2];
  const polar = (P, L, a) => [P[0] + L * Math.cos(a * RAD), P[1] - L * Math.sin(a * RAD)];
  /** move a picture made of points so it fits its box: returns { w, h, f } */
  const frame = (pts, pad = 5) => { const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x = Math.min(...xs) - pad, y = Math.min(...ys) - pad; return { w: Math.max(...xs) - x + pad, h: Math.max(...ys) - y + pad, f: (p) => [p[0] - x, p[1] - y] }; };

  /** three different whole-number sides [AB, AC, BC] that make a sensible triangle */
  const sides = (r, gap = 1) => {
    const c = r.int(5, 9), b = r.int(4, 9), a = r.int(4, 9);
    if (a === b || b === c || a === c || Math.abs(a - b) < gap) return null;
    const s = [a, b, c].sort((x, y) => x - y); return s[0] + s[1] < s[2] + 2 ? null : [c, b, a];
  };

  /* ---------- 8.05.01 Constructing triangles ---------- */
  /** AB along the bottom, arcs crossing at C, drawn at k mm to 1 cm */
  const sssPic = (c, b, a, k, alt) => {
    const A = [0, 0], B = [c * k, 0], C = meet(A, b * k, B, a * k), m = frame([A, B, C], 5);
    return { w: m.w, h: m.h, alt, draw: (d) => { const [P, Q, R] = [A, B, C].map(m.f); seg(d, P, Q); seg(d, P, R); seg(d, Q, R); nick(d, P, R); nick(d, Q, R); lab(d, 'A', P, -2.6, 0.8); lab(d, 'B', Q, 2.6, 0.8); lab(d, 'C', R, 0, -3.4); } };
  };
  /** AB with an arm drawn at A or at B */
  const armPic = (t, atB) => {
    const A0 = [0, 0], B0 = [22, 0], V0 = atB ? B0 : A0, a = atB ? 180 - t : t, m = frame([A0, B0, polar(V0, 17, a)], 5);
    return { w: m.w, h: m.h, alt: 'Side AB with an arm drawn at one end', draw: (d) => {
      const [A, B, V, E] = [A0, B0, V0, polar(V0, 17, a)].map(m.f);
      seg(d, A, B); seg(d, V, E); d.arc(V[0], V[1], 4, atB ? a : 0, atB ? 180 : a);
      lab(d, 'A', A, !atB && t > 90 ? 0 : -2.6, !atB && t > 90 ? 3 : 0.5); lab(d, 'B', B, atB && t > 90 ? 0 : 2.6, atB && t > 90 ? 3 : 0.5);
    } };
  };
  /** triangle ABC drawn accurately, with angle t at A */
  const triAt = (t, c, b) => { const A = [0, 0], B = [c, 0], C = polar(A, b, t), m = frame([A, B, C], 5); return { w: m.w, h: m.h, alt: 'Triangle ABC. Angle A is marked', draw: (d) => { const [P, Q, R] = [A, B, C].map(m.f); d.poly([P, Q, R], { w: 0.5 }); d.arc(P[0], P[1], 5, 0, t); lab(d, 'A', P, t > 90 ? -1.5 : -2.8, t > 90 ? 3 : 0.8); lab(d, 'B', Q, 2.8, 0.8); lab(d, 'C', R, 0, -3); } }; };
  const third = (b, c, A) => Math.sqrt(b * b + c * c - 2 * b * c * Math.cos(A * RAD));

  play('8.05.01', {
    quick: {
      'sss-arc-width': (r) => {
        const s = sides(r); if (!s) return null; const [c, b, a] = s, [A, B, C] = r.pick(NAMES), atA = r.chance(0.5), me = atA ? A : B, ot = atA ? B : A, right = atA ? b : a, wrong = atA ? a : b;
        return { q: `Construct triangle ${A}${B}${C} with ${A}${B} = ${cm(c)}, ${A}${C} = ${cm(b)} and ${B}${C} = ${cm(a)}.\nYou have drawn ${A}${B}. How wide should the compasses be for the arc from ${me}?`, a: cm(right),
          x: [['swapped-the-arcs', cm(wrong), `This is the length of ${ot}${C}, so it is the width for the arc from ${ot}.`], ['used-the-first-side', cm(c), `This is the length of ${A}${B}, which is already drawn. The arc shows how far ${C} is from ${me}.`]],
          why: `The arc from ${me} finds ${C}, so the width is the length of ${me}${C}: ${cm(right)}.` };
      },
      'which-facts': (r) => {
        const [A, B, C] = r.pick(NAMES), c = r.int(5, 9), b = r.int(4, 8), a = r.int(4, 8), t = 5 * r.int(7, 13), u = 5 * r.int(7, 13), k = r.int(0, 2);
        const f = [`${A}${B} = ${cm(c)}, ${A}${C} = ${cm(b)} and ${B}${C} = ${cm(a)}`, `${A}${B} = ${cm(c)}, angle ${A} = ${D(t)} and ${A}${C} = ${cm(b)}`, `angle ${A} = ${D(t)}, ${A}${B} = ${cm(c)} and angle ${B} = ${D(u)}`][k];
        if (k === 0 && (a + b < c + 2 || Math.abs(a - b) > c - 2)) return null;
        const N = ['SSS', 'SAS', 'ASA'], have = ['three sides and no angles', 'two sides and the angle between them', 'two angles and the side between them'], means = ['three sides', 'two sides and the angle between them', 'two angles and the side between them'];
        return { q: `In triangle ${A}${B}${C}, ${f}.\nWhich kind of triangle construction is this?`, a: N[k],
          x: [0, 1, 2].filter((i) => i !== k).map((i) => ['chose-' + N[i].toLowerCase(), N[i], `${N[i]} means ${means[i]}. Here you know ${have[k]}.`]),
          why: `You know ${have[k]}, so it is ${N[k]}. S means side and A means angle.` };
      },
      'sas-next-step': (r) => {
        const [A, B, C] = r.pick(NAMES), c = r.int(6, 9), b = r.int(4, 8), t = 5 * r.int(7, 16), atB = r.chance(0.5), V = atB ? B : A, O = atB ? A : B; if (b === c) return null;
        return { q: `Construct triangle ${A}${B}${C} with ${A}${B} = ${cm(c)}, angle ${V} = ${D(t)} and ${V}${C} = ${cm(b)}.\nYou have drawn ${A}${B}. What should you do next?`, a: `Draw an angle of ${D(t)} at ${V}`,
          x: [['angle-at-wrong-end', `Draw an angle of ${D(t)} at ${O}`, `The angle is at ${V}, not at ${O}.`], ['arc-from-wrong-end', `Draw an arc of ${cm(b)} from ${O}`, `${cm(b)} is the length of ${V}${C}, so it is not measured from ${O}.`]],
          why: `Angle ${V} is between the two sides you know. Draw it with a protractor, then mark ${C} on the arm, ${cm(b)} from ${V}.` };
      },
      'angle-drawing': (r) => {
        const t = r.int(7, 14) * 5, flip = r.chance(0.5), T = flip ? 180 - t : t;
        return { q: `Angle A of triangle ABC is ${D(T)}. Side AB is drawn, and now the angle is added.\nWhich drawing is right? The drawings are to scale.`, a: `${D(T)} at A`,
          x: [['wrong-protractor-scale', `${D(180 - T)} at A`, `This angle is ${D(180 - T)}. The wrong scale on the protractor was used.`], ['angle-at-wrong-end', `${D(T)} at B`, 'The size is right, but the angle has been drawn at B.']], form: true,
          pics: [armPic(T, false), armPic(180 - T, false), armPic(T, true)], why: `${D(T)} is ${T < 90 ? 'less' : 'more'} than 90°, so the angle at A must be ${T < 90 ? 'smaller' : 'bigger'} than a right angle.` };
      },
      'finished-sss': (r) => {
        const s = sides(r, 2); if (!s) return null; const [c, b, a] = s; if (2 * Math.min(a, b) < c + 1) return null; const same = r.pick([a, b]), k = 3.2, alt = 'Triangle ABC with its arcs', T = (x, y) => `AC = ${cm(x)}, BC = ${cm(y)}`;
        return { q: `Triangle ABC has AB = ${cm(c)}, AC = ${cm(b)} and BC = ${cm(a)}.\nWhich drawing is right? The drawings are to scale.`, a: T(b, a), form: true,
          x: [['swapped-the-arcs', T(a, b), `The arcs were drawn from the wrong ends. ${b > a ? 'AC must be longer than BC.' : 'BC must be longer than AC.'}`], ['same-width-arcs', T(same, same), 'Both arcs have the same width, so AC and BC are equal here.']],
          pics: [sssPic(c, b, a, k, alt), sssPic(c, a, b, k, alt), sssPic(c, same, same, k, alt)], why: `C must be ${cm(b)} from A and ${cm(a)} from B, so it is nearer to ${a < b ? 'B' : 'A'}.` };
      },
      'arcs-do-not-cross': (r) => {
        const c = r.int(8, 12), b = r.int(3, 6), a = r.int(2, 5); if (a === b || a + b > c - 2 || c - a - b > 4) return null; const k = 60 / c;
        return { q: `A pupil tries to construct a triangle with sides ${cm(c)}, ${cm(b)} and ${cm(a)}. The arcs do not cross, even when they are made longer.\nWhy not?`, a: `${b} + ${a} is less than ${c}`,
          x: [['arcs-must-be-equal', 'The arcs have different widths', 'The arcs should have different widths, because the sides have different lengths.'], ['wrong-side-first', `The ${cm(c)} side was drawn first`, 'You can start with any side. The arcs will still not cross.']],
          diagram: { w: 74, h: 2 * Math.max(a, b) * k * 0.75 + 6, alt: 'A line with an arc drawn from each end. The arcs do not meet', draw: (d) => { const y = Math.max(a, b) * k * 0.75 + 3, A = [7, y], B = [67, y]; seg(d, A, B); d.arc(A[0], y, b * k, -48, 48); d.arc(B[0], y, a * k, 132, 228); dot(d, A); dot(d, B); } },
          why: `${cm(b)} and ${cm(a)} together make only ${cm(a + b)}. The two sides cannot reach across ${cm(c)}, so there is no triangle.` };
      },
      'third-angle': (r) => {
        const A = 5 * r.int(5, 15), B = 5 * r.int(5, 15), C = 180 - A - B; if (A === B || C === A + B || C < 25 || C === A || C === B) return null; const N = r.pick(NAMES), c = r.int(6, 9);
        return { q: `In triangle ${N.join('')}, ${N[0]}${N[1]} = ${cm(c)}, angle ${N[0]} = ${D(A)} and angle ${N[1]} = ${D(B)}.\nWhat should angle ${N[2]} be when you measure it?`, a: D(C),
          x: [['added-the-angles', D(A + B), `This is angle ${N[0]} + angle ${N[1]}. Take it away from 180°.`], ['left-out-an-angle', D(180 - A), `This is 180° − ${D(A)}. You must take away angle ${N[1]} too.`]],
          why: `Angles in a triangle add up to 180°. 180° − ${D(A)} − ${D(B)} = ${D(C)}.` };
      },
    },
    spot: {
      'swapped-arcs': (r) => {
        const s = sides(r); if (!s) return null; const [c, b, a] = s, [A, B, C] = r.pick(NAMES);
        return { q: `Construct triangle ${A}${B}${C} with ${A}${B} = ${cm(c)}, ${A}${C} = ${cm(b)} and ${B}${C} = ${cm(a)}.`, lines: [maybe(r, `Draw ${A}${B} = ${cm(c)}`), [`${C} is ${cm(a)} from ${A}, so the arc from ${A} is ${cm(a)}`], `The arc from ${B} is ${cm(b)}`, `The finished triangle has ${A}${C} = ${cm(a)}`], got: `${A}${C} = ${cm(a)}`, a: `${A}${C} = ${cm(b)}`,
          why: `The arcs are the wrong way round. ${cm(a)} is the length of ${B}${C}, so that arc starts at ${B}.`, fix: [`Arc from ${A}: ${A}${C} = ${cm(b)}`, `Arc from ${B}: ${B}${C} = ${cm(a)}`] };
      },
      'same-width-arcs': (r) => {
        const s = sides(r); if (!s) return null; const [c, b, a] = s, [A, B, C] = r.pick(NAMES);
        return { q: `Construct triangle ${A}${B}${C} with ${A}${B} = ${cm(c)}, ${A}${C} = ${cm(b)} and ${B}${C} = ${cm(a)}.`, lines: [`Draw ${A}${B} = ${cm(c)}`, `Arc from ${A}: compasses at ${cm(b)}`, [`Arc from ${B}: compasses at ${cm(b)} too`], `The finished triangle has ${B}${C} = ${cm(b)}`], got: `${B}${C} = ${cm(b)}`, a: `${B}${C} = ${cm(a)}`,
          why: `The compasses should change to ${cm(a)} for the arc from ${B}, because ${B}${C} = ${cm(a)}.`, fix: [`Arc from ${A}: compasses at ${cm(b)}`, `Arc from ${B}: compasses at ${cm(a)}, so ${B}${C} = ${cm(a)}`] };
      },
      'wrong-protractor-scale': (r) => {
        const t = r.chance(0.5) ? 5 * r.int(7, 14) : 5 * r.int(22, 28), big = t > 90;
        return { q: 'This triangle is drawn accurately. Measure angle A.', diagram: triAt(t, big ? 32 : 44, big ? 24 : 28),
          lines: [maybe(r, 'Put the centre of the protractor on A'), `AC crosses the protractor at ${Math.min(t, 180 - t)} and ${Math.max(t, 180 - t)}`, [`Angle A is ${big ? 'less' : 'more'} than 90°, so use ${180 - t}`], `Angle A = ${D(180 - t)}`], got: D(180 - t), a: D(t),
          why: `Look at the picture. Angle A is ${big ? 'bigger' : 'smaller'} than a right angle, so the pupil used the wrong scale.`, fix: [`Angle A is ${big ? 'more' : 'less'} than 90°`, `Angle A = ${D(t)}`] };
      },
      'angle-at-wrong-end': (r) => {
        const c = r.int(6, 9), b = r.int(4, 8), t = 5 * r.int(7, 16), a = F.round(third(b, c, t), 1); if (b === c || Math.abs(a - b) < 0.6) return null;
        return { q: `Construct triangle ABC with AB = ${cm(c)}, angle A = ${D(t)} and AC = ${cm(b)}. Then measure BC.`, lines: [maybe(r, `Draw AB = ${cm(c)}`), [`The angle of ${D(t)} goes at B`], `Mark C on the arm, ${cm(b)} from B`, `BC = ${cm(b)}`], got: cm(b), a: cm(a),
          why: `Angle A is at A, not at B. The ${cm(b)} side must also start at A.`, fix: [`Draw ${D(t)} at A and mark C ${cm(b)} from A`, `Join BC and measure it: BC ≈ ${cm(a)}`] };
      },
      'left-out-an-angle': (r) => {
        const A = 5 * r.int(5, 15), B = 5 * r.int(5, 15), C = 180 - A - B; if (A === B || C < 25) return null;
        return { q: `In triangle ABC, angle A = ${D(A)} and angle B = ${D(B)}. Work out angle C.`, lines: ['Angles in a triangle add up to 180°', maybe(r, 'A + B + C = 180°'), [`Angle C = 180° − ${D(A)}`], `Angle C = ${D(180 - A)}`], got: D(180 - A), a: D(C),
          why: `Only angle A was taken away. Take away angle B as well.`, fix: [`${D(A)} + ${D(B)} = ${D(A + B)}`, `Angle C = 180° − ${D(A + B)} = ${D(C)}`] };
      },
    },
  });

  /* ---------- 8.05.02 The perpendicular bisector ---------- */
  /** AB 26 mm long with arcs above (radii u) and below (radii v), and the line through the two crossings */
  const bisPic = (u, v, alt = 'Line AB with arcs above and below, and a line through the crossings', half = 13) => {
    const A = [0, 0], B = [2 * half, 0], T = meet(A, u[0], B, u[1], 1), U = meet(A, v[0], B, v[1], -1), m = frame([A, B, T, U], 5);
    return { w: m.w, h: m.h, alt, draw: (d) => { const [P, Q, S, W] = [A, B, T, U].map(m.f), e = 3 / Math.hypot(W[0] - S[0], W[1] - S[1]), x = (S[0] - W[0]) * e, y = (S[1] - W[1]) * e;
      seg(d, P, Q); [P, Q].forEach((c) => { nick(d, c, S); nick(d, c, W); }); seg(d, [S[0] + x, S[1] + y], [W[0] - x, W[1] - y]); lab(d, 'A', P, -2.6, 0); lab(d, 'B', Q, 2.6, 0); } };
  };
  /** AB, its perpendicular bisector and a point P on it (not to scale) */
  const onBis = (pa, ab) => ({ w: 66, h: 40, alt: 'Line AB with its perpendicular bisector. Point P is on the bisector and is joined to A and B', draw: (d) => {
    const A = [8, 28], B = [58, 28], M = [33, 28], P = [33, 8]; seg(d, A, B); seg(d, [33, 2], [33, 38], { dash: true, w: 0.4 }); d.rightAngle(33, 28, 0, 90, 2.6); seg(d, A, P); seg(d, B, P); dot(d, P);
    lab(d, 'A', A, -3, 0); lab(d, 'B', B, 3, 0); lab(d, 'P', P, 3.2, -1); if (pa) d.text(pa, 15.5, 15.5, { size: 8, align: 'right' }); d.text(ab, 21, 32.5, { size: 8 });
  } });

  play('8.05.02', {
    quick: {
      'where-it-crosses': (r) => {
        const L = r.int(6, 12), w = r.int(Math.floor(L / 2) + 1, L - 1), h = L / 2; if (w - h < 1 || L - w === h) return null; const whole = r.chance(0.5);
        return { q: `AB is ${cm(L)} long. You open the compasses to ${cm(w)} and construct the perpendicular bisector of AB.\nHow far from A does it cross AB?`, a: cm(h),
          x: [['used-compass-width', cm(w), `${cm(w)} is the width of the compasses. The arcs cross above and below AB, not on it.`], whole ? ['used-whole-length', cm(L), `This is the whole length of AB. Bisect means cut in half.`] : ['length-minus-width', cm(L - w), `This is ${L} − ${w}. The compass width does not change where the middle of AB is.`]],
          why: `The perpendicular bisector cuts AB in half: ${L} ÷ 2 = ${n(h)}.` };
      },
      'compass-width': (r) => {
        const L = 2 * r.int(3, 7), h = L / 2, not = r.chance(0.5);
        if (not) { const bad = r.pick([h - 1, h - 0.5]); return { q: `You want to construct the perpendicular bisector of AB. AB is ${cm(L)} long.\nWhich compass width will **not** work?`, a: cm(bad),
          x: [['too-wide', cm(bad % 1 ? h + 1.5 : h + 2), `This is more than half of ${cm(L)}, so the arcs will cross.`], ['only-one-width-works', cm(bad % 1 ? h + 0.5 : h + 1), `This is more than half of ${cm(L)}, so the arcs will cross.`]], why: `Half of ${cm(L)} is ${cm(h)}. Arcs of ${cm(bad)} are too small to cross.` }; }
        return { q: `You want to construct the perpendicular bisector of AB. AB is ${cm(L)} long.\nWhich compass width will work?`, a: cm(h + 1),
          x: [['exactly-half', cm(h), `This is exactly half. The arcs only touch at the middle of AB, so there are no two points to join.`], ['less-than-half', cm(h - 1), 'This is less than half of AB, so the arcs do not meet.']], why: `The width must be more than half of AB. Half of ${cm(L)} is ${cm(h)}, and ${cm(h + 1)} is more.` };
      },
      'same-distance': (r) => {
        const L = 2 * r.int(3, 6), p = L / 2 + r.int(1, 5); if (p === L) return null;
        return { q: `P is on the perpendicular bisector of AB.\nPA = ${cm(p)}. How long is PB? Not drawn accurately.`, diagram: onBis(cm(p), `AB = ${cm(L)}`), a: cm(p),
          x: [['half-of-ab', cm(L / 2), 'This is half of AB. It is the distance from B to the middle of AB, not to P.'], ['same-as-ab', cm(L), 'This is the length of AB. PB does not have to equal AB.']],
          why: 'Every point on the perpendicular bisector is the same distance from A and B, so PB = PA.' };
      },
      'finished-drawing': (r) => {
        const h = r.pick([12, 13, 14]), R = h + r.pick([3, 4, 5]), q = R - 3.5 > h * 0.8 ? R - 3.5 : R - 3, flip = r.chance(0.5), W = flip ? [R + 2, q] : [q, R + 2];
        return { q: 'Which drawing shows the perpendicular bisector of AB?', a: 'cuts AB in half at a right angle', form: true,
          x: [['changed-width-for-b', 'at a right angle but not in the middle', 'This line is not in the middle of AB. The compass width was changed between A and B.'], ['changed-width-below', 'not at a right angle', 'This line is not at right angles to AB. The compass width was changed for one pair of arcs.']],
          pics: [bisPic([R, R], [R, R], undefined, h), bisPic(W, W, undefined, h), bisPic([R, R], flip ? [R + 2, R - 2] : [R - 2, R + 2], undefined, h)], why: 'With the same width for all the arcs, the line cuts AB in half at right angles.' };
      },
      'next-step': (r) => {
        const L = r.int(6, 10), w = Math.floor(L / 2) + r.int(1, 2), [A, B] = r.pick(NAMES), k = 34 / L, h = 17, R = w * k;
        return { q: `${A}${B} is ${cm(L)} long. You want its perpendicular bisector. You have drawn arcs from ${A} with the compasses at ${cm(w)}.\nWhat should you do next?`, a: `Draw arcs of ${cm(w)} from ${B}`,
          x: [['changed-width', `Draw arcs of ${cm(w + 1)} from ${B}`, `The width must stay the same. With ${cm(w + 1)} the line would not be in the middle.`], ['arcs-from-middle', `Draw arcs of ${cm(w)} from the middle of ${A}${B}`, 'You do not know exactly where the middle is yet. The arcs help you to find it.']],
          diagram: { w: 50, h: 2 * R * 0.95 + 4, alt: `Line ${A}${B} with one arc above it and one arc below it, both drawn from ${A}`, draw: (d) => { const y = R * 0.95 + 2, P = [8, y], Q = [42, y], t = Math.acos(h / R) / RAD; seg(d, P, Q); d.arc(8, y, R, t - 16, t + 16); d.arc(8, y, R, -t - 16, -t + 16); lab(d, A, P, -3, 0); lab(d, B, Q, 3, 0); } },
          why: `Use the same width from ${B}. Then the arcs cross at points that are the same distance from ${A} and ${B}.` };
      },
      'where-can-it-be': (r) => {
        const [t, u] = r.pick([['bench', 'lamp posts'], ['tap', 'flower beds'], ['bin', 'gates'], ['swing', 'trees'], ['bus stop', 'houses'], ['picnic table', 'car parks']]), [A, B] = r.pick([['A', 'B'], ['P', 'Q'], ['X', 'Y']]);
        return { q: `A new ${t} must be the same distance from two ${u}, ${A} and ${B}.\nWhere can it go?`, a: `Anywhere on the perpendicular bisector of ${A}${B}`,
          x: [['only-the-midpoint', `Only where the perpendicular bisector crosses ${A}${B}`, `This is the point halfway between ${A} and ${B}. It works, but it is not the only place that works.`], ['one-circle', `Anywhere on a circle with its centre at ${A}`, `These places are the same distance from ${A}, but not from ${B}.`]],
          why: `Every point on the perpendicular bisector is the same distance from ${A} and ${B}.` };
      },
    },
    spot: {
      'less-than-half': (r) => {
        const L = r.int(6, 14), h = L / 2, w = Math.ceil(h) - 1; if (h - w > 1 || w < 2) return null;
        return { q: `AB is ${cm(L)} long. Choose a compass width to construct its perpendicular bisector.`, lines: [`Half of AB = ${L} ÷ 2 = ${n(h)} cm`, ['The width must be less than half of AB'], `Set the compasses to ${cm(w)}`], got: cm(w), a: cm(Math.floor(h) + 1),
          why: 'If the width is less than half of AB, the arcs from A and B do not meet. It must be more than half.', fix: [`The width must be more than ${cm(h)}`, `For example, set the compasses to ${cm(Math.floor(h) + 1)}`] };
      },
      'compass-width-as-distance': (r) => {
        const L = r.int(7, 12), w = r.int(Math.ceil(L / 2) + 1, L - 1);
        return { q: `AB is ${cm(L)} long. Arcs of ${cm(w)} from A and B are used to make the perpendicular bisector of AB. It crosses AB at M. Find BM.`, lines: [maybe(r, 'M is the point where the two lines cross'), [`The arc from A was ${cm(w)}, so AM = ${cm(w)}`], `BM = ${L} − ${w} = ${cm(L - w)}`], got: cm(L - w), a: cm(L / 2),
          why: `The arcs cross above and below AB, not at M. M is halfway along AB.`, fix: ['M is the midpoint of AB', `BM = ${L} ÷ 2 = ${cm(L / 2)}`] };
      },
      'added-to-ab': (r) => {
        const L = r.int(7, 12), p = F.round(L / 2 + r.int(4, 19) / 10, 1); if (p > L - 1.5) return null;
        return { q: `P is on the perpendicular bisector of AB, but not on AB. AB = ${cm(L)} and PA = ${cm(p)}. Find PB.`, diagram: onBis(cm(p), `AB = ${cm(L)}`), lines: [['PA + PB = AB'], `PB = ${L} − ${n(p)}`, `PB = ${cm(F.round(L - p, 1))}`], got: cm(F.round(L - p, 1)), a: cm(p),
          why: 'P is not on the line AB, so PA and PB do not add up to AB. They are equal.', fix: ['P is the same distance from A and B', `PB = PA = ${cm(p)}`] };
      },
      'halved-the-right-angle': (r) => {
        const L = 2 * r.int(3, 7), [A, B] = r.pick(NAMES), ask = r.chance(0.5) ? A : B;
        return { q: `The perpendicular bisector of ${A}${B} crosses ${A}${B} at M. P is another point on the bisector. ${A}${B} = ${cm(L)}. Find ${ask}M and angle PM${ask}.`, lines: ['Bisect means cut in half', `${ask}M = ${L} ÷ 2 = ${cm(L / 2)}`, ['The right angle is cut in half too'], `${ask}M = ${cm(L / 2)} and angle PM${ask} = 45°`], got: '45°', a: '90°',
          why: `The bisector cuts the line ${A}${B} in half, not the right angle. Perpendicular means at 90°.`, fix: [`${ask}M = ${L} ÷ 2 = ${cm(L / 2)}`, `Perpendicular lines meet at 90°, so angle PM${ask} = 90°`] };
      },
    },
  });

  /* ---------- 8.05.03 Perpendicular from a point to a line ---------- */
  /* P is h above AB; F is the foot. [h, AF, PA, FB, PB] with whole-number or half right-angled triangles */
  const FOOT = [[12, 5, 13, 9, 15], [12, 9, 15, 16, 20], [8, 6, 10, 15, 17], [6, 2.5, 6.5, 8, 10], [6, 4.5, 7.5, 8, 10], [6, 2.5, 6.5, 4.5, 7.5], [4, 3, 5, 7.5, 8.5], [24, 10, 26, 18, 30], [24, 7, 25, 18, 30], [12, 3.5, 12.5, 9, 15], [12, 5, 13, 16, 20], [15, 8, 17, 20, 25]];
  const foot = (r) => { const [h, x, s, y, t] = r.pick(FOOT); return r.chance(0.5) ? { h, x, s, y, t } : { h, x: y, s: t, y: x, t: s }; };
  /** triangle PAB to scale with its height PF; labels is a list of the lengths to write: s, t, h, x, y, b */
  const footPic = (g, U, names, show) => {
    const k = Math.min(62 / (g.x + g.y), 34 / g.h), b = (g.x + g.y) * k, H = g.h * k, [P, A, B, Fo] = names, say = (v) => n(v) + ' ' + U;
    return { w: b + 20, h: H + 17, alt: `Triangle ${A}${B}${P} with a line from ${P} meeting ${A}${B} at right angles at ${Fo}`, draw: (d) => {
      const y = H + 6, x0 = 10, a = [x0, y], q = [x0 + b, y], p = [x0 + g.x * k, 6], f = [p[0], y];
      d.poly([a, q, p], { w: 0.5 }); seg(d, p, f, { dash: true, w: 0.4 }); d.rightAngle(f[0], f[1], 0, 90, 2.4);
      lab(d, A, a, -3, 0); lab(d, B, q, 3, 0); lab(d, P, p, 0, -3); lab(d, Fo, f, show.includes('x') && g.x * k < 12 ? 1.8 : show.includes('y') && g.y * k < 12 ? -1.8 : 0, 3.2);
      const L = Math.hypot(g.x * k, H), R = Math.hypot(g.y * k, H);
      if (show.includes('s')) d.text(say(g.s), (a[0] + p[0]) / 2 - (H / L) * 2, (y + 6) / 2 - ((g.x * k) / L) * 2.4, { size: 8, align: 'right' });
      if (show.includes('t')) d.text(say(g.t), (q[0] + p[0]) / 2 + (H / R) * 2, (y + 6) / 2 - ((g.y * k) / R) * 2.4, { size: 8, align: 'left' });
      if (show.includes('h')) { const wide = g.y >= g.x; d.text(say(g.h), f[0] + (wide ? 1.2 : -1.2), y - H * 0.3, { size: 8, align: wide ? 'left' : 'right' }); }
      if (show.includes('x')) d.text(say(g.x), (a[0] + f[0]) / 2, y + 3.6, { size: 8 });
      if (show.includes('y')) d.text(say(g.y), (q[0] + f[0]) / 2, y + 3.6, { size: 8 });
      if (show.includes('b')) { d.line(a[0], y + 6, q[0], y + 6, { w: 0.2 }); [a[0], q[0]].forEach((x) => d.line(x, y + 5, x, y + 7, { w: 0.2 })); d.text(say(g.x + g.y), (a[0] + q[0]) / 2, y + 9.4, { size: 8 }); }
    } };
  };
  /** line AB, point P above it, and the stages of the construction. kind: '' P only, 'arc' first arc, or a finished drawing */
  const dropPic = (kind, px, alt, W = 36) => ({ w: W + 9, h: { '': 20, arc: 23 }[kind] || 31, alt, draw: (d) => {
    const y = 17, A = [5, y], B = [5 + W, y], P = [5 + px, 5], R = 14.6, g = Math.sqrt(R * R - 144), X = [P[0] - g, y], Y = [P[0] + g, y];
    seg(d, A, B); dot(d, P); lab(d, 'P', P, 2.8, -1); lab(d, 'A', A, -2.6, 0); lab(d, 'B', B, 2.6, 0);
    if (!kind) return;
    if (kind !== 'ends') { const t = Math.atan2(12, g) / RAD; d.arc(P[0], P[1], R, -180 + t - 9, -t + 9); }
    if (kind === 'arc') { lab(d, 'X', X, -2.2, 2.8); lab(d, 'Y', Y, 2.2, 2.8); return; }
    if (kind === 'side') { seg(d, P, X); return; }
    const [C, E, q] = kind === 'ends' ? [A, B, W / 2 + 2.6] : [X, Y, 12.5], Z = meet(C, q, E, q, -1); nick(d, C, Z, 6); nick(d, E, Z, 6);
    seg(d, P, Z);
  } });

  play('8.05.03', {
    quick: {
      'first-step': (r) => {
        const px = r.pick([10, 12, 14, 22, 24, 26]), W = r.pick([36, 40]);
        return { q: 'You want to construct the perpendicular from P to the line AB.\nWhat is the first step?', diagram: dropPic('', px, 'Line AB with a point P above it', W), a: 'Draw an arc from P that cuts AB twice',
          x: [['arc-touches-once', 'Draw an arc from P that just touches AB', 'An arc that only touches AB gives one point. You need two points on the line.'], ['arcs-from-ends', 'Draw equal arcs from A and from B', 'This finds the perpendicular bisector of AB. That line does not go through P here.']],
          why: 'The arc from P gives two points on AB that are the same distance from P. The next arcs start from those points.' };
      },
      'next-step': (r) => {
        const px = r.pick([12, 13, 14, 23, 25, 26, 28]), W = r.pick([38, 40]);
        return { q: 'You are constructing the perpendicular from P to AB. The arc from P cuts AB at X and Y.\nWhat should you do next?', diagram: dropPic('arc', px, 'Line AB with point P above it. An arc from P cuts the line at X and Y', W), a: 'Draw equal arcs from X and Y',
          x: [['joined-to-crossing', 'Join P to X with a ruler', 'PX is not at right angles to AB.'], ['arcs-from-ends', 'Draw equal arcs from A and B', 'A and B are not the same distance from P here. Use the points X and Y.']],
          why: 'Equal arcs from X and Y cross below the line. Then join P to that crossing point.' };
      },
      'finished-drawing': (r) => {
        const px = r.pick([10, 11, 12, 13, 23, 24, 25, 26]), alt = 'Line AB with a line drawn from P', W = r.pick([36, 38]); if (Math.abs(px - W / 2) < 5) return null;
        return { q: 'Which drawing shows the perpendicular from P to AB?', a: 'line from P at right angles to AB', form: true,
          x: [['arcs-from-ends', 'line from P to a crossing below the middle of AB', 'The arcs were drawn from A and B, so the line is not at right angles to AB.'], ['joined-to-crossing', 'line from P to where the arc cuts AB', 'P was joined to a point where the first arc cuts AB. That line is not at right angles to AB.']],
          pics: [dropPic('right', px, alt, W), dropPic('ends', px, alt, W), dropPic('side', px, alt, W)], why: 'The perpendicular from P meets AB at 90°.' };
      },
      'distance-to-line': (r) => {
        const g = foot(r), v = r.int(0, 2), near = g.s < g.t ? ['A', 's'] : ['B', 't'], xs = [['nearest-end', n(g[near[1]]) + ' m', `This is P${near[0]}. It is the shorter side, but it does not meet AB at right angles.`], ['part-of-base', n(g.x) + ' m', 'This is AF. It is a part of the line AB.']];
        if (v === 0) xs[1] = ['other-end', n(near[0] === 'A' ? g.t : g.s) + ' m', `This is P${near[0] === 'A' ? 'B' : 'A'}. It does not meet AB at right angles.`];
        if (g.x === g.h || xs[0][1] === xs[1][1]) return null;
        return { q: 'What is the shortest distance from P to the line AB?', diagram: footPic(g, 'm', ['P', 'A', 'B', 'F'], ['s', 't', 'h', 'x']), a: n(g.h) + ' m', x: xs,
          why: `The shortest distance is along the perpendicular, PF: ${n(g.h)} m.` };
      },
      'arc-width': (r) => {
        const h = r.int(3, 8), not = r.chance(0.5);
        if (not) return { q: `P is ${cm(h)} from a long line. You want the perpendicular from P to the line.\nWhich compass width will **not** work for the first arc from P?`, a: cm(h - 1), x: [['only-one-width-works', cm(h + 1), 'This arc cuts the line twice, so it works.'], ['too-wide', cm(h + 3), 'This arc cuts the line twice, so it works.']], why: `The line is ${cm(h)} away, so an arc of ${cm(h - 1)} from P does not reach it.` };
        return { q: `P is ${cm(h)} from a long line. You want the perpendicular from P to the line.\nWhich compass width will work for the first arc from P?`, a: cm(h + 1), x: [['touches-once', cm(h), 'This arc only touches the line at one point. It must cut the line twice.'], ['does-not-reach', cm(h - 1), 'This arc does not reach the line.']], why: `The arc must cut the line twice, so the width must be more than ${cm(h)}.` };
      },
      'area': (r) => {
        const g = foot(r), b = g.x + g.y, a = (b * g.h) / 2, part = r.chance(0.5); if (g.h > 15 || (b * g.s * 5) % 1) return null;
        return { q: 'The perpendicular from C to AB has been constructed and measured.\nWhat is the area of triangle ABC?', diagram: footPic(g, 'cm', ['C', 'A', 'B', 'F'], ['s', 'h', 'b']), a: n(a) + ' cm^2',
          x: [['used-slanted-side', n((b * g.s) / 2) + ' cm^2', `This uses the slanted side, ${cm(g.s)}. The height must be at right angles to AB.`], part ? ['slanted-side-as-base', n((g.s * g.h) / 2) + ' cm^2', `This is {1|2} × ${n(g.s)} × ${g.h}. The base is AB, which is ${cm(b)}, not the slanted side.`] : ['forgot-to-halve', n(b * g.h) + ' cm^2', 'This is base × height. For a triangle, halve it.']],
          why: `Area = {1|2} × base × perpendicular height = {1|2} × ${n(b)} × ${g.h} = ${n(a)} cm^2.` };
      },
    },
    spot: {
      'slanted-height': (r) => {
        const g = foot(r), b = g.x + g.y; if (g.h > 15 || (b * g.s * 5) % 1) return null;
        return { q: 'Work out the area of triangle ABC.', diagram: footPic(g, 'cm', ['C', 'A', 'B', 'F'], ['s', 'h', 'b']), lines: [maybe(r, 'Area = {1|2} × base × height'), maybe(r, `Base = ${cm(b)}`), [`Height = AC = ${cm(g.s)}`], `Area = {1|2} × ${n(b)} × ${n(g.s)} = ${n((b * g.s) / 2)} cm^2`], got: n((b * g.s) / 2) + ' cm^2', a: n((b * g.h) / 2) + ' cm^2',
          why: 'AC is a slanted side. The height is the perpendicular from C to AB.', fix: [`Height = CF = ${cm(g.h)}`, `Area = {1|2} × ${n(b)} × ${g.h} = ${n((b * g.h) / 2)} cm^2`] };
      },
      'nearest-end': (r) => {
        const g = foot(r), [E, v] = g.s < g.t ? ['A', g.s] : ['B', g.t];
        return { q: 'Find the shortest distance from P to the line AB.', diagram: footPic(g, 'm', ['P', 'A', 'B', 'F'], ['s', 't', 'h']), lines: [[`${E} is the closest point on the line to P`], `P${E} = ${n(v)} m`, `The shortest distance is ${n(v)} m`], got: `${n(v)} m`, a: `${n(g.h)} m`,
          why: `F is closer than ${E}. The shortest distance is always along the perpendicular.`, fix: ['PF meets AB at right angles', `The shortest distance is ${n(g.h)} m`] };
      },
      'foot-at-midpoint': (r) => {
        const g = foot(r), b = g.x + g.y; if (b % 1) return null;
        return { q: `The perpendicular from P meets AB at F. AB = ${cm(b)}. Find AF.`, diagram: footPic(g, 'cm', ['P', 'A', 'B', 'F'], ['h', 'y']), lines: [maybe(r, 'The angle at F is 90°'), ['F is halfway along AB'], `AF = ${n(b)} ÷ 2 = ${cm(b / 2)}`], got: cm(b / 2), a: cm(g.x),
          why: `F is not the midpoint of AB. The picture shows FB = ${cm(g.y)}, which is not half of ${cm(b)}.`, fix: ['AF = AB − FB', `AF = ${n(b)} − ${n(g.y)} = ${cm(g.x)}`] };
      },
      'touches-once': (r) => {
        const h = r.int(3, 9);
        return { q: `P is ${cm(h)} from a line. Choose a compass width for the first arc when you construct the perpendicular from P.`, lines: ['The first arc is drawn from P', maybe(r, 'It must cut the line twice'), [`An arc of ${cm(h)} cuts the line twice`], `Set the compasses to ${cm(h)}`], got: cm(h), a: cm(h + 1),
          why: `The line is ${cm(h)} away, so an arc of ${cm(h)} only touches it once. The compasses must be wider.`, fix: [`The width must be more than ${cm(h)}`, `For example, set the compasses to ${cm(h + 1)}`] };
      },
      'forgot-half': (r) => {
        const g = foot(r), b = g.x + g.y; if (g.h > 15 || (b * g.s * 5) % 1) return null;
        return { q: 'Work out the area of triangle ABC.', diagram: footPic(g, 'cm', ['C', 'A', 'B', 'F'], ['s', 'h', 'b']), lines: [maybe(r, `Base AB = ${cm(b)}`), `The height is the perpendicular from C: ${cm(g.h)}`, [`Area of triangle = ${n(b)} × ${g.h}`], `Area = ${n(b * g.h)} cm^2`], got: n(b * g.h) + ' cm^2', a: n((b * g.h) / 2) + ' cm^2',
          why: 'Base × height is the area of a rectangle or a parallelogram. The area of a triangle is half of that.', fix: [`Area = {1|2} × ${n(b)} × ${g.h} = ${n((b * g.h) / 2)} cm^2`] };
      },
    },
  });

  /* ---------- 8.05.04 The angle bisector ---------- */
  /** angle ABC with bisector BD, drawn at a fixed size; low and up label the two halves */
  const halves = (low, up) => ({ w: 58, h: 42, alt: 'Angle ABC. The line BD lies inside the angle and starts at B', draw: (d) => {
    const V = [8, 37], T = 64; seg(d, V, polar(V, 46, 0)); seg(d, V, polar(V, 36, T)); seg(d, V, polar(V, 44, T / 2), { dash: true, w: 0.4 });
    lab(d, 'B', V, -2.8, 1); lab(d, 'C', polar(V, 46, 0), 2.6, 0); lab(d, 'A', polar(V, 36, T), 1, -3); lab(d, 'D', polar(V, 44, T / 2), 2.4, -1.4);
    [[0, low], [T / 2, up]].forEach(([a, w]) => { if (!w) return; d.arc(V[0], V[1], 9, a, a + T / 2); d.text(w, ...polar(V, 15.5, a + T / 4), { size: 8 }); });
  } });
  /** the angle with vertex V. kind: '' angle only, 'arc' first arc, 'right', 'middle' (V to the middle of the line joining the ends) or 'chord' (X joined to Y) */
  const angPic = (kind, t, a, b, rot = 0) => {
    const R = 13, q = 10.5, V = [0, 0], E = polar(V, a, rot), G = polar(V, b, rot + t), X = polar(V, R, rot), Y = polar(V, R, rot + t), H = mid(E, G);
    const Z = [meet(X, q, Y, q, 1), meet(X, q, Y, q, -1)].sort((m, k) => Math.hypot(...k) - Math.hypot(...m))[0], fin = kind === 'right' || kind === 'middle';
    const on = kind === 'middle' ? H : Z, L = Math.hypot(...on), g = kind === 'middle' ? 9 : 3, end = [on[0] * (1 + g / L), on[1] * (1 + g / L)], m = frame([V, E, G, ...(fin ? [end] : [])], 5);
    return { w: m.w, h: m.h, alt: 'Angle with vertex V', draw: (d) => {
      const f = m.f, v = f(V); seg(d, v, f(E)); seg(d, v, f(G)); lab(d, 'V', v, -2.6, 0.8);
      if (kind && kind !== 'middle') d.arc(v[0], v[1], R, rot - 9, rot + t + 9);
      if (kind === 'arc') { d.text('X', ...polar(v, R + 3, rot - 9), { size: 8 }); d.text('Y', ...polar(v, R + 3, rot + t + 11), { size: 8 }); }
      if (kind === 'chord') { const u = [Y[0] - X[0], Y[1] - X[1]], k = 5 / Math.hypot(...u); seg(d, f([X[0] - u[0] * k, X[1] - u[1] * k]), f([Y[0] + u[0] * k, Y[1] + u[1] * k])); }
      if (kind === 'middle') { seg(d, f(E), f(G), { w: 0.25 }); dot(d, f(H)); }
      if (kind === 'right') [X, Y].forEach((c) => nick(d, f(c), f(Z), 6));
      if (fin) seg(d, v, f(end));
    } };
  };
  /** P on the bisector of angle V with perpendiculars PM and PN to the arms */
  const armsPic = (mLab, vLab, armLab) => ({ w: 56, h: 40, alt: 'Angle with vertex V and its bisector. P is on the bisector. PM and PN meet the two arms at right angles', draw: (d) => {
    const V = [7, 20], P = [45, 20], M = polar(V, 38 * Math.cos(30 * RAD), 30), N = polar(V, 38 * Math.cos(30 * RAD), -30);
    seg(d, V, polar(V, 42, 30)); seg(d, V, polar(V, 42, -30)); seg(d, V, [52, 20], { dash: true, w: 0.4 }); seg(d, P, M); seg(d, P, N); d.rightAngle(M[0], M[1], 210, 300, 2.4); d.rightAngle(N[0], N[1], 150, 60, 2.4); dot(d, P);
    lab(d, 'V', V, -2.8, 0); lab(d, 'P', P, 3, 2.6); lab(d, 'M', M, -1.5, -3); lab(d, 'N', N, -1.5, 3.2);
    d.text(mLab, 41.6, 11, { size: 8, align: 'left' }); if (vLab) d.text(vLab, 29, 17.6, { size: 8 }); if (armLab) d.text(armLab, 18, 9.5, { size: 8, align: 'right' });
  } });
  /** triangle ABC with the bisector AD, drawn at a fixed size */
  const triBis = (B) => ({ w: 68, h: 44, alt: 'Triangle ABC. AD bisects angle A and meets BC at D. Angle ADB is marked x', draw: (d) => {
    const P = [8, 38], Q = [62, 38], T = [28, 8], a = Math.atan2(30, 20) / RAD / 2, k = 30 / 34, s = Math.tan(a * RAD), u = (54 * k) / (s + k), Dp = [P[0] + u, P[1] - s * u];
    d.poly([P, Q, T], { w: 0.5 }); seg(d, P, Dp, { w: 0.4 }); d.arc(P[0], P[1], 7, 0, a); d.arc(P[0], P[1], 8, a, 2 * a);
    lab(d, 'A', P, -2.8, 0.8); lab(d, 'B', Q, 2.8, 0.8); lab(d, 'C', T, 0, -3.2); lab(d, 'D', Dp, 2.6, -1.8);
    const b = Math.atan2(30, 34) / RAD; d.arc(Q[0], Q[1], 6, 180 - b, 180); d.text(B, ...polar(Q, 10.5, 180 - b / 2 + 2), { size: 8 }); d.arc(Dp[0], Dp[1], 4, 180 + a, 360 - b); d.text('x', ...polar(Dp, 6.5, (180 + a + 360 - b) / 2), { size: 8 });
  } });

  play('8.05.04', {
    quick: {
      'half-the-angle': (r) => {
        const h = r.int(16, 79), t = 2 * h; if (h === 45 || Math.abs(t - 90) < 4) return null; const obt = t > 100;
        return { q: `Angle ABC = ${D(t)}. BD is the bisector of angle ABC.\nWhat is angle DBC? Not drawn accurately.`, diagram: halves('?'), a: D(h),
          x: [obt ? ['subtracted-from-180', D(180 - t), `This is 180° − ${D(t)}. Bisect means cut in half, so divide by 2.`] : ['did-not-halve', D(t), 'This is the whole of angle ABC. Angle DBC is only half of it.'], r.chance(0.5) || (!obt && t > 88) ? ['right-angle', '90°', `A perpendicular bisector makes 90°. An angle bisector cuts the angle in half.`] : obt ? ['did-not-halve', D(t), 'This is the whole of angle ABC. Angle DBC is only half of it.'] : ['doubled', D(2 * t), `This is 2 × ${t}. Bisect means cut in half, so divide by 2.`]],
          why: `The bisector cuts the angle into two equal parts: ${t} ÷ 2 = ${h}.` };
      },
      'whole-angle': (r) => {
        const h = 2 * r.int(9, 38);
        return { q: `BD is the bisector of angle ABC. Angle ABD = ${D(h)}.\nWhat is angle ABC? Not drawn accurately.`, diagram: halves('', D(h)), a: D(2 * h),
          x: [['halved-again', D(h / 2), `${D(h)} is already half of angle ABC. Double it to find the whole angle.`], ['same-angle', D(h), 'This is only the part ABD. Angle ABC is the whole angle, from BA to BC.']],
          why: `Both halves are ${D(h)}, so angle ABC = 2 × ${h} = ${D(2 * h)}.` };
      },
      'first-step': (r) => {
        const t = 5 * r.int(8, 22), rot = r.pick([0, 0, 10, 20]);
        return { q: 'You want to bisect this angle with compasses.\nWhat is the first step?', diagram: angPic('', t, r.int(24, 34), r.int(22, 30), rot), a: 'Draw an arc from V that crosses both arms',
          x: [['arcs-from-ends', 'Draw equal arcs from the ends of the two arms', 'The arms may have different lengths. Start at V to get two points the same distance from V.'], ['joined-the-ends', 'Join the ends of the arms and mark the middle', 'The middle of that line is not always on the angle bisector.']],
          why: 'The arc from V marks two points, one on each arm, that are the same distance from V.' };
      },
      'next-step': (r) => {
        const t = 5 * r.int(8, 20), rot = r.pick([0, 0, 10, 20]);
        return { q: 'You are bisecting this angle. The arc from V crosses the arms at X and Y.\nWhat should you do next?', diagram: angPic('arc', t, r.int(24, 34), r.int(22, 30), rot), a: 'Draw equal arcs from X and Y',
          x: [['joined-the-crossings', 'Join X and Y with a ruler', 'The line XY goes across the angle. It does not cut the angle in half.'], ['another-arc-from-vertex', 'Draw a wider arc from V', 'Another arc from V does not show the middle of the angle. The next arcs start at X and Y.']],
          why: 'Equal arcs from X and Y cross inside the angle. Join V to that crossing point.' };
      },
      'finished-drawing': (r) => {
        const t = 5 * r.int(9, 15), a = 32, b = r.int(16, 18), rot = r.pick([0, 5, 10]), sw = r.chance(0.5), [u, v] = sw ? [b, a] : [a, b];
        return { q: 'Which drawing shows the angle at V bisected?', a: 'line cuts the angle into two equal parts', form: true,
          x: [['middle-of-the-ends', 'line cuts the angle into two different parts', 'The ends of the arms were joined and the middle was used. The arms have different lengths, so the two angles are not equal.'], ['joined-the-crossings', 'line goes across the angle', 'The two points on the arms were joined. This line does not start at V, so it does not cut the angle in half.']],
          pics: [angPic('right', t, u, v, rot), angPic('middle', t, u, v, rot), angPic('chord', t, u, v, rot)], why: 'The bisector starts at V and makes two equal angles.' };
      },
      'same-distance-from-arms': (r) => {
        const [p, q, s] = r.pick([[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [9, 12, 15], [12, 16, 20], [15, 20, 25], [10, 24, 26]]), sw = r.chance(0.5), m = sw ? q : p, w = sw ? p : q;
        return { q: `P is on the bisector of angle V. PM and PN meet the arms at right angles. PM = ${cm(m)}, VM = ${cm(w)} and VP = ${cm(s)}.\nHow long is PN? Not drawn accurately.`, diagram: armsPic(cm(m), cm(s), cm(w)), a: cm(m),
          x: [['same-as-vp', cm(s), 'This is VP, the distance from P to the vertex.'], ['same-as-vm', cm(w), 'This is VM, a length along the arm. It is equal to VN, not PN.']],
          why: 'Every point on the angle bisector is the same distance from both arms, so PN = PM.' };
      },
      'bisector-in-a-triangle': (r) => {
        const A = 2 * r.int(15, 45), B = 5 * r.int(6, 15), a = 180 - A / 2 - B, w = 180 - A - B; if (w < 20 || Math.abs(a - 90) < 4 || Math.abs(w - 90) < 4 || A === B) return null;
        return { q: `In triangle ABC, angle A = ${D(A)} and angle B = ${D(B)}. AD is the bisector of angle A.\nWhat is angle x? Not drawn accurately.`, diagram: triBis(D(B)), a: D(a),
          x: [['used-whole-angle', D(w), `This uses all of angle A. Triangle ABD has only half of it, ${D(A / 2)}.`], r.chance(0.5) ? ['right-angle', '90°', 'An angle bisector does not have to meet the opposite side at a right angle.'] : ['did-not-subtract', D(A / 2 + B), `This is ${D(A / 2)} + ${D(B)}. Take it away from 180°.`]],
          why: `Angle DAB = ${A} ÷ 2 = ${D(A / 2)}. So x = 180° − ${D(A / 2)} − ${D(B)} = ${D(a)}.` };
      },
    },
    spot: {
      'used-whole-angle': (r) => {
        const A = 2 * r.int(15, 45), B = 5 * r.int(6, 15), a = 180 - A / 2 - B, w = 180 - A - B; if (w < 20 || A === B) return null;
        return { q: `In triangle ABC, angle A = ${D(A)} and angle B = ${D(B)}. AD is the bisector of angle A. Find angle x. Not drawn accurately.`, diagram: triBis(D(B)), lines: ['Use triangle ABD', maybe(r, 'The three angles add up to 180°'), [`Angle DAB = ${D(A)}`], `x = 180° − ${D(A)} − ${D(B)} = ${D(w)}`], got: D(w), a: D(a),
          why: `${D(A)} is the whole of angle A. AD cuts it in half, so angle DAB = ${D(A / 2)}.`, fix: [`Angle DAB = ${A} ÷ 2 = ${D(A / 2)}`, `x = 180° − ${D(A / 2)} − ${D(B)} = ${D(a)}`] };
      },
      'halved-again': (r) => {
        const h = 2 * r.int(9, 38), up = r.chance(0.5), N = up ? 'ABD' : 'DBC';
        return { q: `BD is the bisector of angle ABC. Angle ${N} = ${D(h)}. Find angle ABC. Not drawn accurately.`, diagram: up ? halves('', D(h)) : halves(D(h), ''), lines: [maybe(r, 'Bisect means cut in half'), [`Angle ABC is half of angle ${N}`], `Angle ABC = ${h} ÷ 2 = ${D(h / 2)}`], got: D(h / 2), a: D(2 * h),
          why: `It is the other way round. Angle ${N} is half of angle ABC.`, fix: [`Angle ABC = 2 × angle ${N}`, `Angle ABC = 2 × ${h} = ${D(2 * h)}`] };
      },
      'wrong-protractor-scale': (r) => {
        const t = r.chance(0.6) ? 10 * r.int(11, 15) : 10 * r.int(4, 7), big = t > 90;
        return { q: 'This angle is drawn accurately. Measure it. Then write the size of each angle after it is bisected.', diagram: angPic('', t, 32, 26, 0), lines: [maybe(r, 'Put the centre of the protractor on V'), [`The angle measures ${D(180 - t)}`], `Each angle after bisecting = ${180 - t} ÷ 2 = ${D((180 - t) / 2)}`], got: D((180 - t) / 2), a: D(t / 2),
          why: `The angle is ${big ? 'bigger' : 'smaller'} than a right angle, so it cannot be ${D(180 - t)}. The wrong scale on the protractor was used.`, fix: [`The angle measures ${D(t)}`, `${t} ÷ 2 = ${D(t / 2)}`] };
      },
      'distance-to-vertex': (r) => {
        const [p, q, s] = r.pick([[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [9, 12, 15], [12, 16, 20], [15, 20, 25], [10, 24, 26]]), m = r.pick([p, q]);
        return { q: `P is on the bisector of angle V. PM = ${cm(m)} and VP = ${cm(s)}. Find PN. Not drawn accurately.`, diagram: armsPic(cm(m), cm(s)), lines: [maybe(r, 'VP cuts angle V in half'), ['P is the same distance from N and from V'], `PN = VP`, `PN = ${cm(s)}`], got: cm(s), a: cm(m),
          why: 'A point on the angle bisector is the same distance from the two arms, not from the arm and the vertex.', fix: ['P is the same distance from both arms', `PN = PM = ${cm(m)}`] };
      },
    },
  });

  /* ---------- 8.05.05 Constructing a rhombus ---------- */
  /** AC along the middle; the arcs above have radii u (from A, from C) and the arcs below have radii v */
  const quadPic = (L, u, v) => {
    const A = [0, 0], C = [L, 0], B = meet(A, u[0], C, u[1], 1), E = meet(A, v[0], C, v[1], -1), m = frame([A, B, C, E], 5);
    return { w: m.w, h: m.h, alt: 'Quadrilateral ABCD with diagonal AC and its arcs', draw: (d) => { const [a, b, c, e] = [A, B, C, E].map(m.f); d.poly([a, b, c, e], { w: 0.5 }); seg(d, a, c, { w: 0.3 }); [a, c].forEach((p) => { nick(d, p, b, 6); nick(d, p, e, 6); }); lab(d, 'A', a, -2.6, 0); lab(d, 'C', c, 2.6, 0); lab(d, 'B', b, 0, -3.8); lab(d, 'D', e, 0, 4); } };
  };
  /** rhombus ABCD with both diagonals meeting at M, always drawn the same size */
  const rhomb = (o) => ({ w: 70, h: 46, alt: 'Rhombus ABCD. The diagonals AC and BD cross at M', draw: (d) => {
    const A = [8, 23], C = [62, 23], B = [35, 6], E = [35, 40]; d.poly([A, B, C, E], { w: 0.5 }); seg(d, A, C, { w: 0.35 }); seg(d, B, E, { w: 0.35 });
    lab(d, 'A', A, -3, 0); lab(d, 'C', C, 3, 0); lab(d, 'B', B, 0, -3.2); lab(d, 'D', E, 0, 3.4); d.text('M', 37.4, 25.6, { size: 8 });
    if (o.side) d.text(o.side, 19, 12.5, { size: 8, align: 'right' }); if (o.am) { d.arc(8, 23, 8, 0, 32.2); d.text(o.am, 20.6, 20.2, { size: 8 }); } if (o.bm) { d.arc(35, 6, 5, 212.2, 270); d.text(o.bm, o.bm === 'x' ? 32.2 : 30.4, o.bm === 'x' ? 13.4 : 14, { size: 8 }); }
  } });
  /* side, one diagonal, other diagonal */
  const RH = [[5, 8, 6], [10, 16, 12], [13, 24, 10], [15, 24, 18], [17, 30, 16], [6.5, 12, 5], [7.5, 12, 9], [8.5, 15, 8], [12.5, 24, 7]];
  const rh = (r) => { const [s, p, q] = r.pick(RH); return r.chance(0.5) ? [s, p, q] : [s, q, p]; };

  play('8.05.05', {
    quick: {
      'compass-width': (r) => {
        const L = 2 * r.int(3, 6), s = r.int(L / 2 + 1, L + 3); if (s === L) return null; const [A, C] = r.pick([['A', 'C'], ['P', 'R'], ['W', 'Y']]);
        return { q: `Construct a rhombus with sides ${cm(s)} and one diagonal ${cm(L)}. You have drawn the diagonal ${A}${C}.\nHow wide should the compasses be for the arcs?`, a: cm(s),
          x: [['half-the-diagonal', cm(L / 2), `This is half of the diagonal. Arcs of ${cm(L / 2)} from ${A} and ${C} only touch in the middle.`], ['used-the-diagonal', cm(L), `This is the length of the diagonal ${A}${C}, which is already drawn.`]],
          why: `Each vertex must be one side length from ${A} and from ${C}, so use ${cm(s)}.` };
      },
      'where-arcs-start': (r) => {
        const s = r.int(4, 8), t = 5 * r.int(6, 14), [A, B, C, E] = r.pick([['A', 'B', 'C', 'D'], ['P', 'Q', 'R', 'S'], ['W', 'X', 'Y', 'Z'], ['J', 'K', 'L', 'M']]);
        return { q: `${A}${B}${C}${E} is a rhombus with sides ${cm(s)} and angle ${A} = ${D(t)}. You have drawn ${A}${B} and ${A}${E}.\nHow do you find ${C}?`, a: `Draw arcs of ${cm(s)} from ${B} and ${E}`,
          x: [['arcs-from-first-vertex', `Draw arcs of ${cm(s)} from ${A} and ${B}`, `${A}${C} is a diagonal, not a side, so ${C} does not have to be ${cm(s)} from ${A}.`], ['equal-to-first-angle', `Draw angles of ${D(t)} at ${B} and ${E}`, `Angles ${B} and ${E} are not equal to angle ${A}. They are ${D(180 - t)}.`]],
          why: `${B}${C} and ${E}${C} are both sides, so ${C} is ${cm(s)} from ${B} and ${cm(s)} from ${E}.` };
      },
      'finished-drawing': (r) => {
        const L = r.int(24, 28), s = r.int(17, 21), k = s - r.int(3, 4), g = s + 5, up = r.chance(0.5); if (k < L / 2 + 2.5) return null;
        return { q: 'A pupil draws a diagonal AC, then uses arcs to construct a rhombus.\nWhich drawing is a rhombus?', a: 'four equal sides', form: true,
          x: [['changed-width', 'two short sides and two long sides, making a kite', 'The compass width was changed for one pair of arcs, so AB and AD are not equal. This is a kite.'], ['two-widths', 'opposite sides equal, making a parallelogram', 'Two different widths were used, so AB and BC are not equal. This is a parallelogram.']],
          pics: [quadPic(L, [s, s], [s, s]), up ? quadPic(L, [k, k], [g, g]) : quadPic(L, [g, g], [k, k]), up ? quadPic(L, [k, g], [g, k]) : quadPic(L, [g, k], [k, g])], why: 'A rhombus has four equal sides, so all four arcs need the same width.' };
      },
      'mark-from-middle': (r) => {
        const [, p, q] = rh(r), third = r.chance(0.5); if (q % 2) return null;
        return { q: `Construct a rhombus ABCD with diagonals AC = ${cm(p)} and BD = ${cm(q)}. You have drawn AC and its perpendicular bisector.\nHow far from the middle of AC should you mark B?`, a: cm(q / 2),
          x: [['did-not-halve', cm(q), `This is the whole of BD. The middle of AC is also the middle of BD, so use half.`], third ? ['used-other-diagonal', cm(p / 2), `This is half of AC. B is on the other diagonal, BD.`] : ['halved-twice', cm(q / 4), `This is a quarter of BD. Halve ${q} only once.`]],
          why: `The diagonals of a rhombus bisect each other. ${q} ÷ 2 = ${n(q / 2)}, so B and D are each ${cm(q / 2)} from the middle.` };
      },
      'other-diagonal': (r) => {
        const [s, p, q] = rh(r);
        return { q: `A rhombus ABCD has sides ${cm(s)} and diagonal AC = ${cm(p)}.\nUse Pythagoras to work out BD. Not drawn accurately.`, diagram: rhomb({ side: cm(s) }), a: cm(q),
          x: [['found-half-only', cm(q / 2), 'This is BM, which is only half of BD.'], ['same-as-other', cm(p), 'This is AC. The two diagonals of a rhombus do not have to be equal.']],
          why: `AM = ${n(p / 2)} cm. BM^2 = ${n(s)}^2 − ${n(p / 2)}^2 = ${n(F.round(q * q / 4, 4))}, so BM = ${cm(q / 2)} and BD = ${cm(q)}.`, calc: s % 1 !== 0 || s > 15 };
      },
      'angle-with-diagonals': (r) => {
        const a = r.int(21, 69); if (Math.abs(a - 45) < 3) return null;
        const atB = a > 45, G = atB ? 'MBA' : 'MAB'; /* the given angle goes at the corner that is drawn bigger or smaller, like its size */
        return { q: `ABCD is a rhombus. Angle ${G} = ${D(a)}.\nWhat is angle x? Not drawn accurately.`, diagram: atB ? rhomb({ am: 'x', bm: D(a) }) : rhomb({ am: D(a), bm: 'x' }), a: D(90 - a),
          x: [['same-angle', D(a), `Angles ${G} and x are in the same triangle, but they do not have to be equal.`], ['forgot-right-angle', D(180 - a), `This is 180° − ${D(a)}. You must also take away the 90° at M.`]],
          why: `The diagonals of a rhombus cross at 90°. So x = 180° − 90° − ${D(a)} = ${D(90 - a)}.` };
      },
    },
    spot: {
      'half-the-diagonal': (r) => {
        const L = 2 * r.int(3, 7), s = r.int(L / 2 + 1, L + 3); if (s === L) return null;
        return { q: `A rhombus has sides ${cm(s)} and one diagonal ${cm(L)}. You have drawn the diagonal. How wide should the compasses be?`, lines: [maybe(r, 'Draw arcs from both ends of the diagonal'), ['The arcs must be half as long as the diagonal'], `${L} ÷ 2 = ${L / 2}`, `Set the compasses to ${cm(L / 2)}`], got: cm(L / 2), a: cm(s),
          why: `Arcs of ${cm(L / 2)} only touch in the middle of the diagonal. Use the side length.`, fix: ['Each vertex is one side length from both ends of the diagonal', `Set the compasses to ${cm(s)}`] };
      },
      'forgot-to-double': (r) => {
        const [s, p, q] = rh(r); if (s % 1 || s > 15) return null;
        return { q: `ABCD is a rhombus with sides ${cm(s)} and AC = ${cm(p)}. Work out BD. Not drawn accurately.`, diagram: rhomb({ side: cm(s) }), lines: [`AM = ${p} ÷ 2 = ${p / 2} cm`, `BM^2 = ${s}^2 − ${p / 2}^2 = ${(q * q) / 4}`, maybe(r, `BM = ${cm(q / 2)}`), ['BD = BM'], `BD = ${cm(q / 2)}`], got: cm(q / 2), a: cm(q),
          why: 'BM is only half of the diagonal BD.', fix: ['BD = 2 × BM', `BD = 2 × ${q / 2} = ${cm(q)}`] };
      },
      'did-not-halve': (r) => {
        const [s, p, q] = rh(r); if (s % 1 || s > 15) return null;
        return { q: `ABCD is a rhombus with AC = ${cm(p)} and BD = ${cm(q)}. Work out the length of AB. Not drawn accurately.`, diagram: rhomb({}), lines: [[`AM = ${cm(p)} and BM = ${cm(q)}`], `AB^2 = ${p}^2 + ${q}^2 = ${p * p + q * q}`, `AB = ${cm(2 * s)}`], got: cm(2 * s), a: cm(s), calc: s > 10,
          why: `${cm(p)} and ${cm(q)} are the whole diagonals. M cuts each diagonal in half.`, fix: [`AM = ${p / 2} cm and BM = ${q / 2} cm`, `AB^2 = ${p / 2}^2 + ${q / 2}^2 = ${s * s}`, `AB = ${cm(s)}`] };
      },
      'all-angles-equal': (r) => {
        const t = 5 * r.int(6, 29); if (t === 90) return null; const [A, B, C, E] = r.pick([['A', 'B', 'C', 'D'], ['P', 'Q', 'R', 'S'], ['W', 'X', 'Y', 'Z']]);
        return { q: `${A}${B}${C}${E} is a rhombus. Angle ${A} = ${D(t)}. Find angle ${B}.`, lines: [`${A}${B} = ${B}${C} = ${C}${E} = ${E}${A}`, maybe(r, 'All four sides are equal'), [`The four angles are equal too`], `Angle ${B} = ${D(t)}`], got: D(t), a: D(180 - t),
          why: `A rhombus has equal sides, but only its opposite angles are equal. Angle ${B} is next to angle ${A}.`, fix: [`Co-interior angles add up to 180°`, `Angle ${B} = 180° − ${D(t)} = ${D(180 - t)}`] };
      },
      'diagonal-as-side': (r) => {
        const s = r.int(4, 9), t = 5 * r.int(6, 14); if (t === 60) return null;
        return { q: `ABCD is a rhombus with sides ${cm(s)} and angle A = ${D(t)}. AB and AD are drawn. How do you find C?`, lines: [maybe(r, `Keep the compasses at ${cm(s)}`), [`AC is a side, so AC = ${cm(s)}`], maybe(r, `BC is a side, so BC = ${cm(s)}`), 'Draw the arcs from A and B'], got: 'from A and B', a: 'from B and D',
          why: 'AC joins opposite vertices, so it is a diagonal. The sides that meet at C are BC and DC.', fix: [`BC = ${cm(s)} and DC = ${cm(s)}`, 'Draw the arcs from B and D'] };
      },
    },
  });

  /* ---------- 8.05.06 Constructing a parallelogram ---------- */
  /** AB along the bottom, AD at t degrees, C from arcs of radius q (from B) and w (from D) */
  const paraPic = (a, b, t, q, w, k = 3.2) => {
    const A = [0, 0], B = [a * k, 0], E = polar(A, b * k, t), C = [meet(E, w * k, B, q * k, 1), meet(E, w * k, B, q * k, -1)].sort((x, y) => Math.hypot(...y) - Math.hypot(...x))[0], m = frame([A, B, C, E], 5);
    return { w: m.w, h: m.h, alt: 'Quadrilateral ABCD with arcs at C', draw: (d) => { const [P, Q, R, S] = [A, B, C, E].map(m.f); d.poly([P, Q, R, S], { w: 0.5 }); nick(d, Q, R, 6); nick(d, S, R, 6); lab(d, 'A', P, -1.5, 3.2); lab(d, 'B', Q, 1.5, 3.2); lab(d, 'C', R, 1.8, -3.2); lab(d, 'D', S, -1.8, -3); } };
  };
  /** parallelogram with base, slanted side and height labelled, always the same size */
  const paraSketch = (a, b, h) => ({ w: 72, h: 38, alt: 'Parallelogram ABCD with a dashed line from D that meets AB at right angles', draw: (d) => {
    const A = [10, 29], B = [52, 29], E = [24, 6], C = [66, 6]; d.poly([A, B, C, E], { w: 0.5 }); seg(d, E, [24, 29], { dash: true, w: 0.4 }); d.rightAngle(24, 29, 0, 90, 2.4);
    lab(d, 'A', A, -2.8, 0.6); lab(d, 'B', B, 2.8, 0.8); lab(d, 'C', C, 2.8, -0.6); lab(d, 'D', E, -2.8, -0.6); d.text(a, 31, 33.4, { size: 8 }); d.text(b, 14.8, 16.4, { size: 8, align: 'right' }); d.text(h, 25.6, 18, { size: 8, align: 'left' });
  } });
  const ABCD = [['A', 'B', 'C', 'D'], ['P', 'Q', 'R', 'S'], ['W', 'X', 'Y', 'Z'], ['J', 'K', 'L', 'M']];

  play('8.05.06', {
    quick: {
      'arc-width': (r) => {
        const a = r.int(6, 9), b = r.int(3, 6), t = 5 * r.int(7, 13), [A, B, C, E] = r.pick(ABCD), fromB = r.chance(0.5); if (a - b < 2) return null;
        const me = fromB ? B : E, ok = fromB ? b : a, no = fromB ? a : b, side = fromB ? B + C : E + C, opp = fromB ? A + E : A + B;
        return { q: `Construct parallelogram ${A}${B}${C}${E} with ${A}${B} = ${cm(a)}, ${A}${E} = ${cm(b)} and angle ${A} = ${D(t)}. You have drawn ${A}${B} and ${A}${E}.\nHow wide should the compasses be for the arc from ${me}?`, a: cm(ok),
          x: [['swapped-the-arcs', cm(no), `This is the width for the arc from ${fromB ? E : B}. ${side} is opposite ${opp}.`], ['added-the-sides', cm(a + b), `This adds the two sides. ${side} is one side, not two.`]],
          why: `The arc from ${me} finds ${C}. ${side} is opposite ${opp}, and opposite sides are equal: ${cm(ok)}.` };
      },
      'next-angle': (r) => {
        const t = 5 * r.int(6, 28); if (Math.abs(t - 90) < 6) return null; const [A, B, C, E] = r.pick(ABCD), v = r.pick([B, E]), odd = t < 90;
        return { q: `${A}${B}${C}${E} is a parallelogram. Angle ${A} = ${D(t)}.\nWhat is angle ${v}?`, a: D(180 - t),
          x: [['same-as-next-angle', D(t), `Opposite angles are equal, but ${v} is next to ${A}, not opposite it.`], odd ? ['made-90', D(90 - t), `${D(t)} and ${D(90 - t)} add up to 90°. These two angles must add up to 180°.`] : ['two-angles-together', D(360 - 2 * t), `This is angle ${B} and angle ${E} together. Halve it.`]],
          why: `Co-interior angles add up to 180°. 180° − ${D(t)} = ${D(180 - t)}.` };
      },
      'next-step': (r) => {
        const a = r.int(6, 9), b = r.int(3, 5), t = 5 * r.int(6, 13), [A, B, C, E] = r.pick(ABCD);
        return { q: `Construct parallelogram ${A}${B}${C}${E} with ${A}${B} = ${cm(a)}, ${A}${E} = ${cm(b)} and angle ${A} = ${D(t)}. You have drawn ${A}${B}.\nWhat should you do next?`, a: `Draw an angle of ${D(t)} at ${A}`,
          x: [['angle-at-wrong-end', `Draw an angle of ${D(t)} at ${B}`, `Angle ${B} is ${D(180 - t)}, not ${D(t)}. The angle you know is at ${A}.`], ['arc-from-wrong-end', `Draw an arc of ${cm(b)} from ${B} to find ${E}`, `${E} is ${cm(b)} from ${A}, not from ${B}.`]],
          why: `The angle at ${A} is between ${A}${B} and ${A}${E}. Draw it, then mark ${E} on the arm, ${cm(b)} from ${A}.` };
      },
      'finished-drawing': (r) => {
        const a = r.int(7, 9), b = r.int(4, 5), t = 5 * r.int(10, 14);
        return { q: `Parallelogram ABCD has AB = ${cm(a)}, AD = ${cm(b)} and angle A = ${D(t)}.\nWhich drawing is right? The drawings are to scale.`, a: `parallelogram with angle A = ${D(t)}`, form: true,
          x: [['swapped-the-arcs', 'BC as long as AB, and DC as long as AD', 'The two arcs were swapped, so BC = AB and DC = AD. Opposite sides are not equal.'], ['wrong-protractor-scale', `parallelogram with angle A = ${D(180 - t)}`, `Angle A is ${D(180 - t)} here. The wrong scale on the protractor was used.`]],
          pics: [paraPic(a, b, t, b, a), paraPic(a, b, t, a, b), paraPic(a, b, 180 - t, b, a)], why: `Opposite sides must be equal, and angle A must be ${D(t)}, which is smaller than a right angle.` };
      },
      'compasses-only': (r) => {
        const a = r.int(6, 9), b = r.int(3, 6), d = r.int(4, 9); if (a === b || b === d || a === d || b + d < a + 2 || a + b < d + 2 || a + d < b + 2) return null; const [A, B, C, E] = r.pick(ABCD);
        return { q: `Construct parallelogram ${A}${B}${C}${E} with ${A}${B} = ${cm(a)}, ${A}${E} = ${cm(b)} and diagonal ${B}${E} = ${cm(d)}. You have drawn ${A}${B}.\nWhich arcs find ${E}?`, a: `${cm(b)} from ${A} and ${cm(d)} from ${B}`,
          x: [['swapped-the-arcs', `${cm(d)} from ${A} and ${cm(b)} from ${B}`, `These are the wrong way round. ${cm(d)} is the length of ${B}${E}, so that arc starts at ${B}.`], ['ignored-the-diagonal', `${cm(b)} from ${A} and ${cm(a)} from ${B}`, `${B}${E} is the diagonal. Its length is ${cm(d)}, not ${cm(a)}.`]],
          why: `${A}${E} = ${cm(b)}, so draw ${cm(b)} from ${A}. ${B}${E} = ${cm(d)}, so draw ${cm(d)} from ${B}.` };
      },
      'area': (r) => {
        const a = r.int(6, 12), b = r.int(4, 8), h = b - r.int(1, 2), tri = r.chance(0.5); if (h < 3 || (a * h) % 2) return null;
        return { q: 'The perpendicular from D to AB has been drawn and measured.\nWhat is the area of parallelogram ABCD? Not drawn accurately.', diagram: paraSketch(cm(a), cm(b), cm(h)), a: `${a * h} cm^2`,
          x: [['used-slanted-side', `${a * b} cm^2`, `This uses the slanted side, ${cm(b)}. The height is at right angles to AB.`], tri ? ['halved', `${(a * h) / 2} cm^2`, 'Halving gives the area of a triangle. Do not halve for a parallelogram.'] : ['found-perimeter', `${2 * (a + b)} cm^2`, 'This adds the four sides. That is the perimeter, not the area.']],
          why: `Area = base × perpendicular height = ${a} × ${h} = ${a * h} cm^2.` };
      },
    },
    spot: {
      'swapped-arcs': (r) => {
        const a = r.int(6, 9), b = r.int(3, 5), t = 5 * r.int(7, 13), [A, B, C, E] = r.pick(ABCD);
        return { q: `Construct parallelogram ${A}${B}${C}${E} with ${A}${B} = ${cm(a)}, ${A}${E} = ${cm(b)} and angle ${A} = ${D(t)}.`, lines: [`Draw ${A}${B} = ${cm(a)} and draw ${D(t)} at ${A}`, maybe(r, `Mark ${E} on the arm, ${cm(b)} from ${A}`), [`${B}${C} is equal to ${A}${B}`], `Draw an arc of ${cm(a)} from ${B}, so ${B}${C} = ${cm(a)}`], got: `${B}${C} = ${cm(a)}`, a: `${B}${C} = ${cm(b)}`,
          why: `${A}${B} and ${B}${C} are next to each other. ${B}${C} is equal to the opposite side, ${A}${E}.`, fix: [`${B}${C} is opposite ${A}${E}`, `Draw an arc of ${cm(b)} from ${B}, so ${B}${C} = ${cm(b)}`] };
      },
      'next-angle-equal': (r) => {
        const t = 5 * r.int(6, 29); if (t === 90) return null; const [A, B, C, E] = r.pick(ABCD), v = r.pick([B, E]);
        return { q: `${A}${B}${C}${E} is a parallelogram. Angle ${A} = ${D(t)}. Find angle ${v}.`, lines: [['The angles next to each other are equal'], `Angle ${v} = angle ${A}`, `Angle ${v} = ${D(t)}`], got: D(t), a: D(180 - t),
          why: 'In a parallelogram, opposite angles are equal. Angles next to each other add up to 180°.', fix: [`Angle ${A} + angle ${v} = 180°`, `Angle ${v} = 180° − ${D(t)} = ${D(180 - t)}`] };
      },
      'opposite-angle': (r) => {
        const t = 5 * r.int(6, 29); if (t === 90) return null; const [A, B, C, E] = r.pick(ABCD);
        return { q: `${A}${B}${C}${E} is a parallelogram. Angle ${A} = ${D(t)}. Find angle ${C}.`, lines: [maybe(r, `${A} and ${C} are opposite vertices`), [`Angle ${A} + angle ${C} = 180°`], `Angle ${C} = 180° − ${D(t)}`, `Angle ${C} = ${D(180 - t)}`], got: D(180 - t), a: D(t),
          why: `${A} and ${C} are opposite, so the angles are equal. Only angles next to each other add up to 180° here.`, fix: ['Opposite angles are equal', `Angle ${C} = angle ${A} = ${D(t)}`] };
      },
      'slanted-height': (r) => {
        const a = r.int(6, 12), b = r.int(4, 8), h = b - r.int(1, 2); if (h < 3) return null;
        return { q: 'Work out the area of parallelogram ABCD. Not drawn accurately.', diagram: paraSketch(cm(a), cm(b), cm(h)), lines: [`Base = AB = ${cm(a)}`, maybe(r, 'Area = base × height'), [`Height = AD = ${cm(b)}`], `Area = ${a} × ${b} = ${a * b} cm^2`], got: `${a * b} cm^2`, a: `${a * h} cm^2`,
          why: 'AD is a slanted side. The height is the perpendicular from D to AB.', fix: [`Height = ${cm(h)}`, `Area = ${a} × ${h} = ${a * h} cm^2`] };
      },
      'diagonal-from-wrong-end': (r) => {
        const a = r.int(6, 9), b = r.int(3, 6), d = r.int(4, 9); if (a === b || b === d || a === d || b + d < a + 2 || a + b < d + 2 || a + d < b + 2) return null; const [A, B, C, E] = r.pick(ABCD);
        return { q: `Construct parallelogram ${A}${B}${C}${E} with ${A}${B} = ${cm(a)}, ${A}${E} = ${cm(b)} and diagonal ${B}${E} = ${cm(d)}.`, lines: [maybe(r, `Draw ${A}${B} = ${cm(a)}`), [`The diagonal ${B}${E} starts at ${A}`], `Draw an arc of ${cm(d)} from ${A} and an arc of ${cm(b)} from ${B}`, `The arcs cross at ${E}, so ${A}${E} = ${cm(d)}`], got: `${A}${E} = ${cm(d)}`, a: `${A}${E} = ${cm(b)}`,
          why: `The diagonal ${B}${E} joins ${B} and ${E}, so its arc starts at ${B}.`, fix: [`Draw an arc of ${cm(b)} from ${A} and an arc of ${cm(d)} from ${B}`, `The arcs cross at ${E}, so ${A}${E} = ${cm(b)}`] };
      },
    },
  });
})();
