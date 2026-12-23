/* Quick test and Spot the mistake · Year 6 · Unit 6.07 Construction */
(function () {
  const { play, maybe, fmt: F } = RS;
  const RAD = Math.PI / 180, FILL = [226, 235, 250], D = (v) => F.n(v) + '°', cm = (v) => F.n(v) + ' cm';
  const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'J', 'K', 'L', 'M', 'P', 'Q', 'R', 'S', 'T', 'X', 'Y', 'Z'];
  const lab = (d, s, x, y, o = {}) => d.text(s, x, y, Object.assign({ size: 8 }, o));
  const dir = (P, Q) => Math.atan2(-(Q[1] - P[1]), Q[0] - P[0]) / RAD;

  /* ---------- drawing helpers (as on the sheets) ---------- */
  /** Fit points given y up into a w × h box. */
  function fit(pts, w, h, pad = 5) {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const s = Math.min((w - 2 * pad) / (x1 - x0 || 1), (h - 2 * pad) / (y1 - y0 || 1)), ox = (w - (x1 - x0) * s) / 2, oy = (h - (y1 - y0) * s) / 2;
    return (p) => [ox + (p[0] - x0) * s, oy + (y1 - p[1]) * s];
  }
  function shape(d, P, letters) {
    d.poly(P, { fill: FILL });
    const cx = P.reduce((a, p) => a + p[0], 0) / P.length, cy = P.reduce((a, p) => a + p[1], 0) / P.length;
    P.forEach((p, i) => { if (!letters[i]) return; const dx = p[0] - cx, dy = p[1] - cy, L = Math.hypot(dx, dy) || 1; lab(d, '**' + letters[i] + '**', p[0] + (3 * dx) / L, p[1] + (3 * dy) / L); });
  }
  function markAngle(d, V, P, Q, text, o = {}) {
    let a = dir(V, P), b = dir(V, Q), sw = (((b - a) % 360) + 360) % 360;
    if (sw > 180) { [a, b] = [b, a]; sw = 360 - sw; }
    if (o.square) d.rightAngle(V[0], V[1], a, a + 90, 2.5); else d.arc(V[0], V[1], o.r || 3.5, a, a + sw);
    if (text) { const m = (a + sw / 2) * RAD, k = o.dist || 7.5; lab(d, text, V[0] + k * Math.cos(m), V[1] - k * Math.sin(m)); }
  }
  /** Triangle drawn with angles ang = [left, right, top]. Side i is opposite vertex i.
   *  eq: sides with a dash; sq: vertex with a right-angle mark; ang text in lab: { vertex: text }; len: { side: text }; letters. */
  function tri(T, w = 48, h = 36) {
    const { ang, eq = [], lab: L = {}, len = {}, letters = [] } = T, b = Math.sin(ang[1] * RAD) / Math.sin(ang[2] * RAD);
    const raw = [[0, 0], [1, 0], [b * Math.cos(ang[0] * RAD), b * Math.sin(ang[0] * RAD)]];
    return { w, h, alt: T.alt, draw: (d) => {
      const P = raw.map(fit(raw, w, h, Object.keys(len).length ? 7 : 5)), cx = (P[0][0] + P[1][0] + P[2][0]) / 3, cy = (P[0][1] + P[1][1] + P[2][1]) / 3;
      shape(d, P, letters);
      [0, 1, 2].forEach((i) => {
        const U = P[(i + 1) % 3], V = P[(i + 2) % 3], m = [(U[0] + V[0]) / 2, (U[1] + V[1]) / 2];
        if (eq.includes(i)) { const k = Math.hypot(V[0] - U[0], V[1] - U[1]), ux = (V[0] - U[0]) / k, uy = (V[1] - U[1]) / k; d.line(m[0] - uy * 1.5, m[1] + ux * 1.5, m[0] + uy * 1.5, m[1] - ux * 1.5, { w: 0.5 }); }
        if (len[i]) { const k = Math.hypot(V[0] - U[0], V[1] - U[1]); let nx = (V[1] - U[1]) / k, ny = -(V[0] - U[0]) / k; if (nx * (m[0] - cx) + ny * (m[1] - cy) < 0) { nx = -nx; ny = -ny; } const q = 2 + 3.6 * Math.abs(nx) + 0.8 * Math.abs(ny); lab(d, len[i], m[0] + nx * q, m[1] + ny * q, { size: 7.5 }); }
        if (T.sq === i) markAngle(d, P[i], U, V, '', { square: true });
        else if (L[i]) markAngle(d, P[i], U, V, L[i], { r: 3.2, dist: Math.max(ang[i] > 90 ? 5.8 : 7, Math.min(11, 2.9 / Math.sin((ang[i] / 2) * RAD) + 2)) });
      });
    } };
  }

  /* ---------- 6.07.01 ---------- */
  const TRIS = [[[0, 0], [6, 0], [2.2, 3.8]], [[0, 0.4], [6.2, 0], [4.6, 3.9]], [[0, 0], [5.4, 0.8], [1.4, 3.9]], [[0, 3.4], [6, 3.8], [2.6, 0]]];
  const QUADS = [[[0, 0], [6.4, 0], [5.4, 3.8], [1, 3.4]], [[0, 0.6], [5.6, 0], [6.4, 3.6], [1.6, 3.8]], [[0, 1.8], [3.2, 0], [6.4, 2], [3, 4]]];
  const plain = (r, L) => { const p = r.pick(TRIS); return { w: 52, h: 36, alt: `Triangle with vertices ${L.join(', ')}`, draw: (d) => shape(d, p.map(fit(p, 52, 36)), L) }; };
  /** quadrilateral with the diagonal from L[0] to L[2]; tone: shade only triangle 0 1 2 */
  const split = (r, L, tone) => { const p = r.pick(QUADS); return { w: 58, h: 38, alt: `Quadrilateral with vertices ${L.join(', ')} in order round the edge, and a line from ${L[0]} to ${L[2]}${tone ? `. The triangle on the side of ${L[1]} is shaded` : ''}`, draw: (d) => {
    const P = p.map(fit(p, 58, 38)); if (tone) { d.poly([P[0], P[1], P[2]], { fill: [185, 208, 245] }); } else d.poly(P, { fill: FILL });
    const cx = P.reduce((a, q) => a + q[0], 0) / 4, cy = P.reduce((a, q) => a + q[1], 0) / 4;
    d.poly(P, {}); d.line(P[0][0], P[0][1], P[2][0], P[2][1]);
    P.forEach((q, i) => { const dx = q[0] - cx, dy = q[1] - cy, k = Math.hypot(dx, dy); lab(d, '**' + L[i] + '**', q[0] + (3 * dx) / k, q[1] + (3 * dy) / k); });
  } }; };
  /** A at the top joined to every point on a base line */
  const fan = (A, base) => ({ w: 62, h: 36, alt: `Points ${base.join(', ')} on a straight line, each joined to ${A} above the line`, draw: (d) => {
    const xs = base.length === 4 ? [4, 19, 36, 57] : [4, 16, 29, 43, 57], T = [24, 5]; d.poly([T, [xs[0], 29], [57, 29]], { fill: FILL });
    xs.slice(1, -1).forEach((x) => d.line(T[0], T[1], x, 29)); lab(d, '**' + A + '**', T[0], 2.2); base.forEach((b, i) => lab(d, '**' + b + '**', xs[i], 32.8));
  } });
  const three = (r, k = 3) => r.shuffle(LETTERS).slice(0, k);
  play('6.07.01', {
    quick: {
      'opposite-side': (r) => {
        const L = three(r), [p, q, s] = r.shuffle(L);
        return { q: `Which side is opposite vertex ${p}?`, a: q + s, diagram: plain(r, L),
          x: [['side-touches-vertex', p + q, `${p + q} touches ${p}. The opposite side does not touch ${p}.`], ['side-touches-vertex-2', p + s, `${p + s} starts at ${p}. The opposite side does not touch ${p}.`]],
          why: `The side opposite ${p} is the one that does not touch ${p}. It joins ${q} and ${s}.` };
      },
      'sides-that-meet': (r) => {
        const L = three(r), [p, q, s] = r.shuffle(L);
        return { q: `Which two sides meet at vertex ${p}?`, a: `${q + p} and ${p + s}`, diagram: plain(r, L),
          x: [['included-opposite-side', `${p + q} and ${q + s}`, `These sides meet at ${q}. ${q + s} does not touch ${p}.`], ['included-opposite-side-2', `${q + s} and ${s + p}`, `These sides meet at ${s}. ${q + s} does not touch ${p}.`]],
          why: `Both sides must have ${p} in their name, because they touch ${p}.` };
      },
      'name-quadrilateral': (r) => {
        const L = three(r, 4), k = r.int(0, 3), t = [0, 1, 2, 3].map((i) => L[(k + i) % 4]), u = r.chance(0.5) ? t : [t[0], t[3], t[2], t[1]], p = r.pick(QUADS);
        return { q: 'Which is a correct name for this quadrilateral?', a: u.join(''), diagram: { w: 56, h: 38, alt: `Quadrilateral with vertices ${L.join(', ')} in order round the edge`, draw: (d) => shape(d, p.map(fit(p, 56, 38)), L) },
          x: [['jumped-across', u[0] + u[2] + u[1] + u[3], `Going from ${u[0]} to ${u[2]} jumps across the middle.`], ['jumped-across-2', u[0] + u[1] + u[3] + u[2], `Going from ${u[1]} to ${u[3]} jumps across the middle.`]],
          why: `Walk round the edge in order: ${u.join(', ')}. You can start at any vertex and go either way.` };
      },
      'name-shaded-triangle': (r) => {
        const L = three(r, 4), [a, b, c, e] = L;
        return { q: 'Which is the shaded triangle?', a: `Triangle ${a + b + c}`, diagram: split(r, L, true),
          x: [['other-triangle', `Triangle ${a + c + e}`, 'This is the triangle that is not shaded.'], ['wrong-vertex', `Triangle ${a + b + e}`, `${e} is not a corner of the shaded triangle. Check each corner.`]],
          why: `The shaded triangle has corners at ${a}, ${b} and ${c}.` };
      },
      'shared-side': (r) => {
        const L = three(r, 4), [a, b, c, e] = L;
        return { q: `Triangles ${a + b + c} and ${a + c + e} share one side. Which side?`, a: a + c, diagram: split(r, L),
          x: [['in-one-triangle-only', b + c, `${b + c} is a side of triangle ${a + b + c} only.`], ['in-one-triangle-only-2', a + e, `${a + e} is a side of triangle ${a + c + e} only.`]],
          why: `${a + c} is the line across the middle. ${a} and ${c} are in both triangle names.` };
      },
      'count-triangles': (r) => {
        const n = r.pick([3, 3, 4]), [A, ...B] = three(r, n + 2), t = (n * (n + 1)) / 2;
        return { q: 'How many triangles are there in the diagram altogether?', a: String(t), diagram: fan(A, B),
          x: [r.chance(0.5) ? ['small-triangles-only', String(n), 'This counts only the small triangles. Small triangles join to make bigger ones.'] : ['small-and-whole', String(n + 1), 'This counts the small triangles and the whole shape. Look for middle-sized ones too.'],
            r.chance(0.5) ? ['counted-one-twice', String(t + 1), `One triangle has been counted twice. Count in order: small ones, then ones made from two${n === 4 ? ', then from three' : ''}, then the whole shape.`] : ['forgot-whole-shape', String(t - 1), 'The whole shape is a triangle too. Count it as well.']],
          why: n === 3 ? `There are 3 small triangles, 2 made from two small ones, and 1 whole: 3 + 2 + 1 = 6.` : `4 small ones, 3 made from two, 2 made from three, and 1 whole: 4 + 3 + 2 + 1 = 10.` };
      },
    },
  });

  /* ---------- 6.07.02 ---------- */
  const byAng = (t) => { const m = Math.max(...t); return m === 90 ? 'Right-angled' : m > 90 ? 'Obtuse-angled' : 'Acute-angled'; };
  const bySide = (t) => (new Set(t).size === 1 ? 'equilateral' : new Set(t).size === 2 ? 'isosceles' : 'scalene');
  const orient = (r, t, b) => r.pick([[b, b, t], [t, b, b], [b, t, b]]);
  const NAC = ' Not drawn accurately.';
  const POSS = [
    ['A right-angled isosceles triangle', 'The angles can be 90°, 45° and 45°.'], ['An obtuse-angled isosceles triangle', 'The angles can be 120°, 30° and 30°.'],
    ['A right-angled scalene triangle', 'The angles can be 90°, 30° and 60°.'], ['An acute-angled isosceles triangle', 'The angles can be 40°, 70° and 70°.'], ['An obtuse-angled scalene triangle', 'The angles can be 110°, 40° and 30°.'],
  ];
  const IMPOSS = [
    ['A right-angled equilateral triangle', 'Every angle in an equilateral triangle is 60°, so none of them is 90°.'], ['An obtuse-angled equilateral triangle', 'Every angle in an equilateral triangle is 60°, so none of them is more than 90°.'],
  ];
  /* the same question with every option in the form "A triangle with ..." */
  const IMPOSS2 = [
    ['A triangle with two right angles', '90° + 90° = 180°, so nothing is left for the third angle.'], ['A triangle with two obtuse angles', 'Two angles over 90° add up to more than 180°.'],
    ['A triangle with a right angle and an obtuse angle', '90° and an angle over 90° add up to more than 180°.'],
  ];
  const POSS2 = [
    ['A triangle with two acute angles', 'The angles can be 50°, 40° and 90°. Every triangle has at least two acute angles.'], ['A triangle with three acute angles', 'The angles can be 50°, 60° and 70°.'],
    ['A triangle with three equal angles', 'The angles can be 60°, 60° and 60°.'], ['A triangle with a right angle and two equal angles', 'The angles can be 90°, 45° and 45°.'], ['A triangle with an obtuse angle and two equal angles', 'The angles can be 120°, 30° and 30°.'],
  ];
  play('6.07.02', {
    quick: {
      'two-names': (r) => {
        const k = r.int(0, 3); let t;
        if (k === 0) { const b = r.not(50, 80, [60]); t = [b, 180 - 2 * b, b]; } else if (k === 1) { const b = r.int(20, 40); t = [b, 180 - 2 * b, b]; } else if (k === 2) t = [45, 90, 45]; else { const a = r.int(25, 45), b = r.int(20, 44); t = [a, b, 180 - a - b]; if (a === b || t[2] <= 95) return null; }
        // the first two angles are given; the third decides the name
        const [g, h, x] = k < 3 ? (r.chance(0.5) && k !== 0 ? [t[0], t[2], t[1]] : [t[0], t[1], t[2]]) : t, A = byAng(t), S = bySide(t), iso = S === 'isosceles', seen = Math.max(g, h) < 90;
        const w1 = iso && g !== h ? [`${A} and scalene`, 'did-not-find-third-angle', `Find the third angle: ${D(x)}. Now two angles are equal, so two sides are equal.`] : iso ? [`${A} and equilateral`, 'two-equal-means-equilateral', 'Only two angles are equal. Equilateral means all three angles are 60°.'] : [`${A} and isosceles`, 'thought-sides-equal', `The angles are ${D(g)}, ${D(h)} and ${D(x)}. No two are equal, so no two sides are equal.`];
        const w2 = A === 'Acute-angled' ? [`Obtuse-angled and ${S}`, 'mixed-up-acute-obtuse', 'Obtuse means one angle is more than 90°. Here all three are less than 90°.'] : [`Acute-angled and ${S}`, 'looked-at-small-angles', `Acute-angled means **all** the angles are less than 90°. ${D(Math.max(...t))} is not.`];
        return { q: `A triangle has angles of ${D(g)} and ${D(h)}.\nWhat type of triangle is it?`, a: `${A} and ${S}`, x: [[w1[1], w1[0], w1[2]], [w2[1], w2[0], w2[2]]],
          why: `The third angle is 180° − ${D(g)} − ${D(h)} = ${D(x)}. ${A === 'Acute-angled' ? 'All the angles are less than 90°' : A === 'Right-angled' ? 'One angle is 90°' : 'One angle is more than 90°'}, and ${iso ? 'two angles are equal' : 'no angles are equal'}.` };
      },
      'read-the-marks': (r) => {
        if (r.chance(0.5)) { // two dashes and the angle between them: obtuse-angled or acute-angled
          const t = r.pick([100, 110, 120, 130, 40, 50, 70, 80]), b = (180 - t) / 2, ang = orient(r, t, b), k = ang.indexOf(t), big = t > 90, A = big ? 'Obtuse-angled' : 'Acute-angled';
          return { q: 'What type of triangle is this?\nSides marked with a dash are equal.', a: `${A} and isosceles`,
            diagram: tri({ ang, eq: [0, 1, 2].filter((i) => i !== k), lab: { [k]: D(t) }, alt: `Triangle with a dash on each of two sides. The angle between these sides is ${D(t)}` }),
            x: [['missed-the-dashes', `${A} and scalene`, 'Two sides have a dash, so two sides are equal.'], big ? ['looked-at-small-angles', 'Acute-angled and isosceles', `${D(t)} is more than 90°, so the triangle is obtuse-angled.`] : ['two-dashes-means-equilateral', 'Acute-angled and equilateral', 'Only two sides have a dash. Equilateral means all three sides are equal.']],
            why: `Two sides have a dash, so it is isosceles. The other two angles are (180° − ${D(t)}) ÷ 2 = ${D(b)} each. ${big ? `${D(t)} is more than 90°, so it is obtuse-angled.` : 'All the angles are less than 90°, so it is acute-angled.'}` };
        }
        const iso = r.chance(0.6), ang = iso ? r.pick([[90, 45, 45], [45, 90, 45], [45, 45, 90]]) : r.pick([[90, 35, 55], [55, 90, 35], [90, 58, 32], [32, 90, 58]]), sq = ang.indexOf(90), eq = iso ? [0, 1, 2].filter((i) => i !== sq) : [], sh = [0, 1, 2].filter((i) => i !== sq);
        return { q: iso ? 'What type of triangle is this?\nSides marked with a dash are equal.' : 'What type of triangle is this?', a: `Right-angled and ${iso ? 'isosceles' : 'scalene'}`,
          diagram: tri({ ang, sq, eq, lab: iso ? {} : { [sh[0]]: D(ang[sh[0]]) }, alt: iso ? 'Triangle with a small square in one corner and a dash on each of the two sides that meet there' : `Triangle with a small square in one corner and an angle of ${D(ang[sh[0]])}` }),
          x: [iso ? ['two-dashes-means-equilateral', 'Right-angled and equilateral', 'Only two sides have a dash. Equilateral means all three sides are equal.'] : ['assumed-isosceles', 'Right-angled and isosceles', `The other angles are ${D(ang[sh[0]])} and ${D(ang[sh[1]])}. They are not equal, so no sides are equal.`], ['missed-the-square', `Acute-angled and ${iso ? 'isosceles' : 'scalene'}`, 'The small square shows a right angle. Acute-angled means all the angles are less than 90°.']],
          why: `The small square shows a right angle. ${iso ? 'Two sides have a dash, so two sides are equal: isosceles.' : `The third angle is 180° − 90° − ${D(ang[sh[0]])} = ${D(ang[sh[1]])}. All the angles are different, so it is scalene.`}` };
      },
      'base-angle': (r) => {
        const t = 2 * r.int(10, 70), b = (180 - t) / 2; if (t === 60 || t === 90 || Math.abs(t - 50) < 8) return null; // drawn with 50°, so not accurate
        const ang = orient(r, 50, 65), k = ang.indexOf(50), o = [0, 1, 2].filter((i) => i !== k), e = r.pick(o);
        return { q: `Sides marked with a dash are equal.${NAC}\nFind angle x.`, a: D(b), diagram: tri({ ang, eq: o, lab: { [k]: D(t), [e]: 'x' }, alt: `Isosceles triangle. The angle between the two equal sides is ${D(t)}. One of the other angles is x` }),
          x: [['did-not-halve', D(180 - t), `This is the two equal angles together. Divide it by 2.`], ['wrong-pair-equal', D(t), `The ${D(t)} angle is between the equal sides. The other two angles are the equal ones.`]],
          why: `The two angles opposite the equal sides are equal. (180° − ${D(t)}) ÷ 2 = ${D(b)}.` };
      },
      'top-angle': (r) => {
        const b = r.not(20, 80, [45, 60]), t = 180 - 2 * b, h = (180 - b) / 2; if (Math.abs(b - 65) < 4) return null; // drawn with 65°, so not accurate
        const ang = orient(r, 50, 65), k = ang.indexOf(50), o = [0, 1, 2].filter((i) => i !== k), e = r.pick(o), odd = b % 2;
        return { q: `Sides marked with a dash are equal.${NAC}\nFind angle x.`, a: D(t), diagram: tri({ ang, eq: o, lab: { [k]: 'x', [e]: D(b) }, alt: `Isosceles triangle. The angle between the two equal sides is x. One of the other angles is ${D(b)}` }),
          x: [['subtracted-once', D(180 - b), `There are two angles of ${D(b)}. Take away both of them.`], odd ? ['wrong-pair-equal', D(b), `x is between the equal sides. The other two angles are the equal ones.`] : ['halved', D(h), `Halving works when you know the angle between the equal sides. Here you know one of the two equal angles.`]],
          why: `The other angle is also ${D(b)}. So x = 180° − ${D(b)} − ${D(b)} = ${D(t)}.` };
      },
      'right-angled-third': (r) => {
        const p = r.not(12, 78, [45]), w = r.chance(0.5);
        return { q: `One angle of a right-angled triangle is ${D(p)}.\nWhat is the third angle?`, a: D(90 - p),
          x: [['forgot-right-angle', D(180 - p), 'The right angle is 90°. Take that away as well.'], w ? ['added', D(90 + p), `This is 90° + ${D(p)}. Now take it away from 180°.`] : ['thought-equal', D(p), 'The other two angles are equal only if the triangle is isosceles.']],
          why: `180° − 90° − ${D(p)} = ${D(90 - p)}.` };
      },
      'impossible': (r) => {
        const named = r.chance(0.5), [a, w] = r.pick(named ? IMPOSS : IMPOSS2), [p, q] = r.shuffle(named ? POSS : POSS2).slice(0, 2);
        return { q: 'Which triangle is **impossible**?', a, x: [['thought-impossible', p[0], `This is possible. ${p[1]}`], ['thought-impossible-2', q[0], `This is possible. ${q[1]}`]], why: w };
      },
    },
    spot: {
      'did-not-halve': (r) => {
        const t = 2 * r.int(12, 65), z = 180 - t; if (t === 60 || t === 90 || Math.abs(t - 50) < 8) return null;
        const ang = orient(r, 50, 65), k = ang.indexOf(50), o = [0, 1, 2].filter((i) => i !== k);
        return { q: `Sides marked with a dash are equal.${NAC}\nFind angle x.`, diagram: tri({ ang, eq: o, lab: { [k]: D(t), [o[0]]: 'x' }, alt: `Isosceles triangle. The angle between the equal sides is ${D(t)}. One of the other angles is x` }),
          lines: [maybe(r, 'The angles add up to 180°'), `180° − ${D(t)} = ${D(z)}`, [`x = ${D(z)}`]], got: D(z), a: D(z / 2),
          why: `${D(z)} is both of the equal angles together. Divide by 2 to find one of them.`, fix: [`180° − ${D(t)} = ${D(z)}`, `x = ${D(z)} ÷ 2 = ${D(z / 2)}`] };
      },
      'forgot-right-angle': (r) => {
        const p = r.int(20, 80);
        return { q: `A right-angled triangle has an angle of ${D(p)}.\nFind the third angle.`, lines: [[`${D(p)} and the third angle add up to 180°`], `180° − ${D(p)} = ${D(180 - p)}`, maybe(r, `Third angle = ${D(180 - p)}`)], got: D(180 - p), a: D(90 - p),
          why: `All **three** angles add up to 180°, and one of them is 90°.`, fix: ['The three angles add up to 180°, and one is 90°', `180° − 90° − ${D(p)} = ${D(90 - p)}`] };
      },
      'two-small-angles': (r) => {
        const a = r.int(20, 44), b = r.int(20, 44), x = 180 - a - b; if (a === b || x < 96) return null;
        return { q: `A triangle has angles of ${D(a)} and ${D(b)}.\nWhat type of triangle is it?`, lines: [...r.shuffle([[`${D(a)} and ${D(b)} are both acute, so it is acute-angled`], `No two angles are equal, so it is scalene`]), 'Answer: acute-angled and scalene'], got: 'acute-angled and scalene', a: 'obtuse-angled and scalene',
          why: `The third angle was not found. It is ${D(x)}, and that is more than 90°.`, fix: [`180° − ${D(a)} − ${D(b)} = ${D(x)}`, 'One angle is more than 90°', 'Answer: obtuse-angled and scalene'] };
      },
      'wrong-pair-equal': (r) => {
        const b = r.not(30, 75, [45, 60, 62, 63, 64, 65, 66, 67, 68]), t = 180 - 2 * b, ang = orient(r, 50, 65), k = ang.indexOf(50), o = [0, 1, 2].filter((i) => i !== k);
        return { q: `Sides marked with a dash are equal.${NAC}\nFind angle x.`, diagram: tri({ ang, eq: o, lab: { [k]: 'x', [o[1]]: D(b) }, alt: `Isosceles triangle. The angle between the equal sides is x. One of the other angles is ${D(b)}` }),
          lines: ['Two sides are equal, so two angles are equal', [`x is equal to the ${D(b)} angle`], `x = ${D(b)}`], got: D(b), a: D(t),
          why: `x is between the equal sides. The other two angles are the equal ones, so they are both ${D(b)}.`, fix: [`The other two angles are both ${D(b)}`, `x = 180° − ${D(b)} − ${D(b)} = ${D(t)}`] };
      },
      'missed-equal-angles': (r) => {
        const b = r.not(25, 80, [60]), t = 180 - 2 * b, T = byAng([b, b, t]).toLowerCase(), big = t > 90 ? `${D(t)} is more than 90°, so it is obtuse-angled` : t === 90 ? 'One angle is 90°, so it is right-angled' : 'All the angles are less than 90°, so it is acute-angled';
        return { q: `A triangle has angles of ${D(b)} and ${D(t)}.\nWhat type of triangle is it?`, lines: [`180° − ${D(b)} − ${D(t)} = ${D(b)}`, big, ['No two sides are equal, so it is scalene'], `Answer: ${T} and scalene`], got: `${T} and scalene`, a: `${T} and isosceles`,
          why: `Two of the angles are ${D(b)}. Equal angles mean equal sides.`, fix: [`The angles are ${D(b)}, ${D(b)} and ${D(t)}`, 'Two angles are equal, so two sides are equal', `Answer: ${T} and isosceles`] };
      },
    },
  });

  /* ---------- 6.07.03 ---------- */
  /** a protractor with both scales on a line from the centre; the angle is t from the right (or from the left) */
  function protractor(t, left) {
    const w = 90, h = 50, cx = 45, cy = 45, R = 36;
    const at = (a, k) => [cx + k * Math.cos(a * RAD), cy - k * Math.sin(a * RAD)], real = left ? 180 - t : t;
    return { w, h, alt: `Protractor on a line, with a second line drawn from its centre. The base line goes to the ${left ? 'left' : 'right'}. The second line crosses the scales at ${t} and ${180 - t}`, draw: (d) => {
      d.arc(cx, cy, R, 0, 180); d.line(cx - R, cy, cx + R, cy, { w: 0.25 });
      for (let a = 0; a <= 180; a += 2) { const P = at(a, R), Q = at(a, R - (a % 10 ? 1.2 : 2.2)); d.line(P[0], P[1], Q[0], Q[1], { w: 0.15 }); }
      for (let a = 10; a <= 170; a += 10) { const o = at(a, R + 3.6), i = at(a, R - 5.4); d.text(String(180 - a), o[0], o[1], { size: 7.5 }); d.text(String(a), i[0], i[1], { size: 7.5 }); }
      const E = at(real, R), B = left ? [cx - R - 6, cy] : [cx + R + 6, cy];
      d.line(cx, cy, E[0], E[1], { w: 0.6 }); d.line(cx, cy, B[0], B[1], { w: 0.6 });
      lab(d, '**A**', cx, cy + 3.5); d.circle(cx, cy, 0.6, { fill: [20, 24, 33] });
    } };
  }
  const SK = { ang: [55, 50, 75], letters: ['A', 'B', 'C'] };
  const sketch = (o, w = 50, h = 38) => tri(Object.assign({}, SK, o), w, h);
  const sasNums = (r) => { const c = r.int(6, 9), b = r.int(3, c - 1), A = 5 * r.not(6, 14, [12]); return { c, b, A }; };
  /** SAS numbers where C could also be marked b cm from B, so that slip gives a real drawing */
  const sasFromB = (r) => { for (;;) { const N = sasNums(r); if (N.b > N.c * Math.sin(N.A * RAD) + 0.3) return N; } };
  const asaNums = (r) => { const c = r.int(5, 9), A = 5 * r.int(6, 14), B = 5 * r.int(6, 14); return A === B ? asaNums(r) : { c, A, B }; };
  const sasText = ({ c, b, A }) => `AB = ${c} cm, angle A = ${A}° and AC = ${b} cm`;
  const asaText = ({ c, A, B }) => `AB = ${c} cm, angle A = ${A}° and angle B = ${B}°`;
  play('6.07.03', {
    quick: {
      'sas-asa-sss': (r) => {
        const k = r.int(0, 1), t = k ? asaText(asaNums(r)) : sasText(sasNums(r)), a = k ? 'ASA' : 'SAS';
        return { q: `You know that ${t}.\nWhat type of triangle construction is this?`, a,
          x: [k ? ['mixed-up-sas-asa', 'SAS', 'S means side and A means angle. SAS needs two sides, but here you know only one side.'] : ['mixed-up-sas-asa', 'ASA', 'S means side and A means angle. ASA needs two angles, but here you know only one angle.'], ['sss', 'SSS', 'SSS needs all three sides and no angles.']],
          why: k ? 'You know two angles and the side between them: angle, side, angle.' : 'You know two sides and the angle between them: side, angle, side.' };
      },
      'next-step': (r) => {
        const N = sasNums(r);
        return { q: `You are constructing triangle ABC with ${sasText(N)}.\nYou have drawn AB. What do you do next?`, a: `Measure ${N.A}° at A`,
          x: [['angle-at-wrong-end', `Measure ${N.A}° at B`, 'The angle is at A, so the protractor goes on A.'], ['side-before-angle', `Measure ${N.b} cm from A`, `You do not know which way AC goes yet. Measure the ${N.A}° angle first, then measure ${N.b} cm along the new line.`]],
          why: `Put the centre of the protractor on A and 0° along AB. Mark ${N.A}°, then draw the line.` };
      },
      'read-protractor': (r) => {
        const e = r.pick([4, 6]), left = r.chance(0.5), t = r.pick([30, 40, 50, 60, 110, 120, 130, 140]) + e;
        const w2 = Math.ceil(t / 10) * 10 + (Math.ceil(t / 10) * 10 - t); // counted the small marks the wrong way from the next ten
        return { q: 'What is the size of angle A?', a: D(t), diagram: protractor(t, left),
          x: [['wrong-scale', D(180 - t), `This is the other scale. Use the scale that starts at 0° on the line. The angle is ${t < 90 ? 'smaller' : 'bigger'} than a right angle.`], ['counted-back', D(w2), `The line is between ${Math.floor(t / 10) * 10} and ${Math.ceil(t / 10) * 10}, not past ${Math.ceil(t / 10) * 10}.`]],
          why: `Start at 0° on the line and follow that scale round. It passes ${Math.floor(t / 10) * 10} and goes ${e} more: ${D(t)}. Each small mark is 2°.` };
      },
      'choose-the-sketch': (r) => {
        const N = sasNums(r), al = (s) => `Sketch: ${s}`;
        return { q: `Which sketch shows ${sasText(N)}?`, a: `${N.A}° at A, ${N.b} cm on AC`,
          x: [['angle-at-wrong-end', `${N.A}° at B, ${N.b} cm on AC`, `This angle is at B. It must be at A.`], ['wrong-side', `${N.A}° at A, ${N.b} cm on BC`, `Here BC is ${N.b} cm. AC is the side joining A and C.`]],
          pics: [sketch({ len: { 2: cm(N.c), 1: cm(N.b) }, lab: { 0: D(N.A) }, alt: al('angle at A, side AC labelled') }, 46, 38), sketch({ len: { 2: cm(N.c), 1: cm(N.b) }, lab: { 1: D(N.A) }, alt: al('angle at B, side AC labelled') }, 46, 38), sketch({ len: { 2: cm(N.c), 0: cm(N.b) }, lab: { 0: D(N.A) }, alt: al('angle at A, side BC labelled') }, 46, 38)],
          why: `The angle is at A, and ${N.b} cm goes on the side joining A and C.` };
      },
      'where-is-c': (r) => {
        if (r.chance(0.5)) {
          const N = sasFromB(r);
          return { q: `You are constructing triangle ABC with ${sasText(N)}.\nYou have drawn AB and a line at ${N.A}° from A. Where is C?`, a: `On the new line, ${N.b} cm from A`,
            x: [['measured-from-b', `On the new line, ${N.b} cm from B`, `${N.b} cm is the length of AC, so measure from A.`], ['used-ab-again', `On the new line, ${N.c} cm from A`, `${N.c} cm is the length of AB. AC is ${N.b} cm.`]],
            why: `AC = ${N.b} cm, so measure ${N.b} cm from A along the new line.` };
        }
        const N = asaNums(r);
        return { q: `You are constructing triangle ABC with ${asaText(N)}.\nYou have drawn AB and both angles. Where is C?`, a: 'Where the two new lines cross',
          x: [['used-ab-again', `On the line from A, ${N.c} cm from A`, `${N.c} cm is the length of AB. You do not know the length of AC.`], ['above-the-middle', 'Above the middle of AB', 'That is only true when angles A and B are equal.']],
          why: 'C is on the line from A and on the line from B, so it is where they cross.' };
      },
      'work-out-angle-c': (r) => {
        const N = asaNums(r), s = N.A + N.B, C = 180 - s; if (s === 90) return null;
        return { q: `Triangle ABC has ${asaText(N)}.\nYou want to check your drawing. What should angle C be?`, a: D(C),
          x: [['did-not-subtract', D(s), `This is ${D(N.A)} + ${D(N.B)}. Now take it away from 180°.`], ['subtracted-one-angle', D(180 - Math.max(N.A, N.B)), `Take away both angles, ${D(N.A)} and ${D(N.B)}.`]],
          why: `The angles in a triangle add up to 180°. 180° − ${D(N.A)} − ${D(N.B)} = ${D(C)}.` };
      },
    },
    spot: {
      'angle-at-wrong-end': (r) => {
        const N = sasNums(r);
        return { q: `Construct triangle ABC with ${sasText(N)}.`, lines: [`Draw AB ${N.c} cm long`, maybe(r, 'Label the ends A and B'), [`The ${N.A}° angle is at B, so the protractor goes on B`], `Finished triangle: angle B is ${N.A}°`], got: `angle B is ${N.A}°`, a: `angle A is ${N.A}°`,
          why: `The ${N.A}° angle is angle A, so the protractor goes on A.`, fix: [`Put the protractor on A and mark ${N.A}°`, `Finished triangle: angle A is ${N.A}°`] };
      },
      'wrong-scale': (r) => {
        const e = r.pick([4, 6]), left = r.chance(0.5), t = r.pick([30, 40, 50, 60, 110, 120, 130, 140]) + e;
        return { q: 'What is the size of angle A?', diagram: protractor(t, left), lines: [`The line crosses the scales at ${Math.min(t, 180 - t)} and ${Math.max(t, 180 - t)}`, maybe(r, `The angle is ${t < 90 ? 'smaller' : 'bigger'} than a right angle`), [`Angle A = ${D(180 - t)}`]], got: D(180 - t), a: D(t),
          why: `This is the wrong scale. The angle is ${t < 90 ? 'smaller' : 'bigger'} than a right angle, so it must be ${t < 90 ? 'less' : 'more'} than 90°.`, fix: ['Use the scale that starts at 0° on the line', `Angle A = ${D(t)}`] };
      },
      'measured-from-b': (r) => {
        const N = sasFromB(r);
        return { q: `Construct triangle ABC with ${sasText(N)}.`, lines: [`Draw AB ${N.c} cm long`, `Draw a line at ${N.A}° from A`, [`AC = ${N.b} cm, so C is ${N.b} cm from B`], `Finished triangle: BC is ${N.b} cm`], got: `BC is ${N.b} cm`, a: `AC is ${N.b} cm`,
          why: `${N.b} cm is the length of AC, so measure from A, not from B.`, fix: [`Mark C on the new line, ${N.b} cm from A`, `Finished triangle: AC is ${N.b} cm`] };
      },
      'third-angle-added': (r) => {
        const N = asaNums(r), s = N.A + N.B, C = 180 - s; if (s === 90) return null;
        return { q: `Triangle ABC has ${asaText(N)}.\nWork out angle C.`, lines: [['Angle A + angle B = angle C'], `${D(N.A)} + ${D(N.B)} = ${D(s)}`, maybe(r, `Angle C = ${D(s)}`)], got: D(s), a: D(C),
          why: 'All three angles add up to 180°. So add angles A and B, then take the total away from 180°.', fix: ['Angle A + angle B + angle C = 180°', `Angle C = 180° − ${D(s)} = ${D(C)}`] };
      },
      'measured-wrong-base': (r) => {
        const N = asaNums(r);
        return { q: `Construct triangle ABC with ${asaText(N)}.`, lines: [maybe(r, 'This is ASA: two angles and the side between them'), [`The ${N.c} cm side is AC`], `Draw AC ${N.c} cm long`, `Draw ${N.A}° at A`, `Finished triangle: AC is ${N.c} cm`], got: `AC is ${N.c} cm`, a: `AB is ${N.c} cm`,
          why: `The ${N.c} cm side is AB. It joins A and B, so draw that side first.`, fix: [`Draw AB ${N.c} cm long`, `Draw ${N.A}° at A and ${N.B}° at B`, `Finished triangle: AB is ${N.c} cm`] };
      },
    },
  });

  /* ---------- 6.07.04 ---------- */
  const okTri = (r) => { for (;;) { const c = r.int(6, 9), b = r.int(3, c - 1), a = r.int(3, c - 1); if (a !== b && a + b > c + 1) return { a, b, c }; } };
  const sssText = ({ a, b, c }) => `AB = ${c} cm, AC = ${b} cm and BC = ${a} cm`;
  /** base AB with an arc from each end; points p, q, r marked: the crossing, and one point on each arc only */
  function arcs(t, names) {
    const { a, b, c } = t, x = (b * b + c * c - a * a) / (2 * c), h = Math.sqrt(b * b - x * x), s = 6, ox = 9, ta = Math.atan2(h, x) / RAD, tb = Math.atan2(h, c - x) / RAD;
    const top = Math.max(h, ...[[b, ta], [a, tb]].map(([l, g]) => l * Math.sin(Math.min(90, g + 14) * RAD))) * s, oy = Math.max(top + 3, h * s + 7), A = [ox, oy], B = [ox + c * s, oy];
    const P = [A[0] + x * s, A[1] - h * s], Q = [A[0] + b * s * Math.cos(Math.max(9, ta - 24) * RAD), A[1] - b * s * Math.sin(Math.max(9, ta - 24) * RAD)], R = [B[0] - a * s * Math.cos(Math.max(9, tb - 24) * RAD), B[1] - a * s * Math.sin(Math.max(9, tb - 24) * RAD)];
    const dot = (d, q, n, dx, dy) => { d.circle(q[0], q[1], 0.7, { fill: [20, 24, 33] }); lab(d, '**' + n + '**', q[0] + dx, q[1] + dy); };
    return { w: c * s + 18, h: oy + 4, alt: `Line AB with an arc drawn from A and an arc drawn from B. Point ${names[0]} is where the arcs cross, ${names[1]} is on the arc from A, ${names[2]} is on the arc from B`, draw: (d) => {
      d.line(A[0], A[1], B[0], B[1], { w: 0.5 }); lab(d, '**A**', A[0] - 3, A[1] + 1); lab(d, '**B**', B[0] + 3, B[1] + 1);
      d.arc(A[0], A[1], b * s, Math.max(2, ta - 34), ta + 14); d.arc(B[0], B[1], a * s, 180 - tb - 14, 180 - Math.max(2, tb - 34));
      const mid = ((tb - ta) / 2) * RAD; dot(d, P, names[0], 4.6 * Math.sin(mid), -4.6 * Math.cos(mid)); dot(d, Q, names[1], 3.4, -0.5); dot(d, R, names[2], -3.4, -0.5);
    } };
  }
  play('6.07.04', {
    quick: {
      'compass-width': (r) => {
        const t = okTri(r), atA = r.chance(0.5), a = atA ? t.b : t.a, w = atA ? t.a : t.b;
        return { q: `You are constructing triangle ABC with ${sssText(t)}.\nYou have drawn AB. You put the compass point on ${atA ? 'A' : 'B'}. How wide do you open the compasses?`, a: cm(a),
          x: [['swapped-sides', cm(w), `${cm(w)} is the length of ${atA ? 'BC' : 'AC'}. That arc is drawn from ${atA ? 'B' : 'A'}.`], ['used-base', cm(t.c), `${cm(t.c)} is the length of AB, and you have already drawn it.`]],
          why: `The arc from ${atA ? 'A' : 'B'} shows points that are the right distance from ${atA ? 'A' : 'B'}. ${atA ? 'AC' : 'BC'} is ${cm(a)}.` };
      },
      'which-point-is-c': (r) => {
        const t = okTri(r), n = r.shuffle(['p', 'q', 'r']);
        return { q: `Triangle ABC has ${sssText(t)}.\nWhich point is C?`, a: n[0], diagram: arcs(t, n),
          x: [['one-arc-only', n[1], `${n[1]} is on the arc from A only, so it is not ${cm(t.a)} from B.`], ['one-arc-only-2', n[2], `${n[2]} is on the arc from B only, so it is not ${cm(t.b)} from A.`]],
          why: `C must be ${cm(t.b)} from A **and** ${cm(t.a)} from B. That is where the arcs cross.` };
      },
      'cannot-make-triangle': (r) => {
        const p = r.int(3, 6), q = r.not(3, 6, [p]), big = p + q + r.int(0, 2), t = okTri(r), e = r.int(4, 7), g = r.int(e + 1, 2 * e - 1), S = (l) => r.shuffle(l).join(' cm, ') + ' cm';
        return { q: 'Which lengths **cannot** make a triangle?', a: S([p, q, big]),
          x: [['all-different-is-fine', S([t.a, t.b, t.c]), `This works. The two shorter sides, ${Math.min(t.a, t.b)} cm and ${Math.max(t.a, t.b)} cm, add up to more than ${t.c} cm.`], ['two-equal-is-fine', S([e, e, g]), `This works. ${e} + ${e} = ${2 * e}, which is more than ${g}. Two sides can be equal.`]],
          why: `${p} + ${q} = ${p + q}, which is not more than ${big}. The arcs do not cross to make a triangle.` };
      },
      'third-side': (r) => {
        const p = r.int(3, 6), q = r.int(p + 2, 9), s = p + q, d = q - p, k = r.int(0, 2);
        const hi = ['too-long', (v) => `The two shorter sides are ${p} cm and ${q} cm. ${p} + ${q} = ${s}, which is not more than ${v}.`], lo = ['too-short', (v) => `The two shorter sides are ${v} cm and ${p} cm. ${v} + ${p} = ${v + p}, which is not more than ${q}.`];
        const a = k === 0 ? r.int(d + 1, s - 1) : k === 1 ? s - r.int(1, 2) : d + r.int(1, 2), w = k === 0 ? [[lo, d], [hi, s]] : k === 1 ? [[hi, s], [hi, s + r.int(1, 2)]] : [[lo, d], [lo, d - 1]]; if (w.some(([, v]) => v < 1)) return null;
        const sh = [p, q, a].sort((x, y) => x - y);
        return { q: `Two sides of a triangle are ${p} cm and ${q} cm.\nWhich length could the third side be?`, a: cm(a), x: w.map(([m, v], i) => [m[0] + (i ? '-2' : ''), cm(v), m[1](v)]),
          why: `The two shorter sides must add up to more than the longest side. ${sh[0]} + ${sh[1]} = ${sh[0] + sh[1]}, and that is more than ${sh[2]}.` };
      },
      'choose-the-sketch': (r) => {
        const t = okTri(r), S = (o, al) => tri({ ang: [58, 54, 68], letters: ['A', 'B', 'C'], len: o, alt: 'Sketch: ' + al }, 46, 38);
        return { q: `Which sketch shows ${sssText(t)}?`, a: `${cm(t.b)} on the left, ${cm(t.a)} on the right`,
          x: [['swapped-sides', `${cm(t.a)} on the left, ${cm(t.b)} on the right`, `Here AC is ${cm(t.a)}. AC is the side joining A and C, and it must be ${cm(t.b)}.`], ['wrong-base', `${cm(t.b)} on the base`, `Here AB is ${cm(t.b)}. AB must be ${cm(t.c)}.`]],
          pics: [S({ 2: cm(t.c), 1: cm(t.b), 0: cm(t.a) }, `AB ${cm(t.c)}, AC ${cm(t.b)}, BC ${cm(t.a)}`), S({ 2: cm(t.c), 1: cm(t.a), 0: cm(t.b) }, `AB ${cm(t.c)}, AC ${cm(t.a)}, BC ${cm(t.b)}`), S({ 2: cm(t.b), 1: cm(t.c), 0: cm(t.a) }, `AB ${cm(t.b)}, AC ${cm(t.c)}, BC ${cm(t.a)}`)],
          why: `Each side is named by its two ends. AC joins A and C, so it is ${cm(t.b)}. BC joins B and C, so it is ${cm(t.a)}.` };
      },
      'arcs-never-meet': (r) => {
        const p = r.int(2, 4), q = r.not(2, 5, [p]), c = p + q + r.int(1, 3);
        return { q: `AB = ${c} cm. You draw an arc of ${p} cm from A and an arc of ${q} cm from B.\nThe arcs do not meet. Why?`, a: `${p} + ${q} is less than ${c}`,
          x: [['thinks-arcs-too-short', 'The arcs need to be longer', `Even full circles would not meet. The two sides are too short to reach each other.`], ['tested-wrong-sides', `${c} + ${p} is more than ${q}`, 'This is true, but it does not help. Add the two **shorter** sides.']],
          why: `The two shorter sides must add up to more than the longest side. ${p} + ${q} = ${p + q}, which is less than ${c}.` };
      },
    },
    spot: {
      'swapped-arcs': (r) => {
        const t = okTri(r);
        return { q: `Construct triangle ABC with ${sssText(t)}.`, lines: [`Draw AB ${t.c} cm long`, [`The arc from A is ${t.a} cm, the length of BC`], maybe(r, 'Draw the other arc from B'), `Finished triangle: AC is ${t.a} cm`], got: `AC is ${t.a} cm`, a: `AC is ${t.b} cm`,
          why: `The arc from A is for side AC, and AC is ${t.b} cm.`, fix: [`Arc from A: ${t.b} cm. Arc from B: ${t.a} cm`, `Finished triangle: AC is ${t.b} cm`] };
      },
      'wrong-sides-tested': (r) => {
        const p = r.int(2, 4), q = r.int(p + 1, 6), big = p + q + r.int(1, 3);
        return { q: `Can sides of ${p} cm, ${q} cm and ${big} cm make a triangle?`, lines: [['It does not matter which two sides you add'], `${big} + ${p} = ${big + p}, which is more than ${q}`, 'Answer: yes, they can'], got: 'yes, they can', a: 'no, they cannot',
          why: 'You must test the two **shorter** sides. They must add up to more than the longest side.', fix: [`The two shorter sides: ${p} + ${q} = ${p + q}`, `${p + q} is less than ${big}`, 'Answer: no, they cannot'] };
      },
      'flat-triangle': (r) => {
        const p = r.int(2, 6), q = r.int(p, 7), big = p + q;
        return { q: `Can sides of ${p} cm, ${q} cm and ${big} cm make a triangle?`, lines: [maybe(r, `The longest side is ${big} cm`), `${p} + ${q} = ${big}`, ['A total equal to the longest side is enough'], 'Answer: yes, they can'], got: 'yes, they can', a: 'no, they cannot',
          why: `The two shorter sides only just reach along the ${big} cm side, so the triangle would be flat. They must add up to **more** than ${big} cm.`, fix: [`${p} + ${q} = ${big}, which is not more than ${big}`, 'Answer: no, they cannot'] };
      },
      'one-arc-only': (r) => {
        const t = okTri(r), n = r.shuffle(['p', 'q', 'r']);
        return { q: `Triangle ABC has ${sssText(t)}.\nWhich point is C?`, diagram: arcs(t, n), lines: [`C is ${t.b} cm from A`, maybe(r, `The arc from A is ${t.b} cm from A`), [`Every point on the arc from A can be C`], `Answer: C is ${n[1]}`], got: `C is ${n[1]}`, a: `C is ${n[0]}`,
          why: `C must also be ${t.a} cm from B, so it must be on both arcs.`, fix: [`C is ${t.b} cm from A and ${t.a} cm from B`, 'It is where the arcs cross', `Answer: C is ${n[0]}`] };
      },
    },
  });
})();
