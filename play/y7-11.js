/* Quick test and Spot the mistake · Year 7 · Unit 7.11 Polygons */
(function () {
  const { play, maybe, fmt: F } = RS;
  const n = F.n, D = (v) => n(v) + '°';
  const FILL = [226, 235, 250], FILL2 = [236, 228, 248];
  const rad = (a) => (a * Math.PI) / 180, clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const sum = (l) => l.reduce((s, v) => s + v, 0);
  const and = (l) => (l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1]);
  const PLAIN = { 3: 'triangle', 4: 'quadrilateral', 5: 'pentagon', 6: 'hexagon', 7: 'heptagon', 8: 'octagon', 9: 'nonagon', 10: 'decagon', 12: 'dodecagon' };
  const reg = (k) => (k === 3 ? 'equilateral triangle' : k === 4 ? 'square' : PLAIN[k] ? 'regular ' + PLAIN[k] : `regular polygon with ${k} sides`);
  const aReg = (k) => (k === 3 ? 'an ' : 'a ') + reg(k);
  const aPlain = (k) => (k === 8 ? 'an ' : 'a ') + PLAIN[k];
  const ext = (k) => 360 / k, intr = (k) => 180 - 360 / k;

  /* ---------- drawing helpers (mm, y down; angles in degrees, 0 = east, anticlockwise), as in content/y7-11.js ---------- */
  const dir = (P, Q) => (Math.atan2(-(Q[1] - P[1]), Q[0] - P[0]) * 180) / Math.PI;
  const at = (P, a, r) => [P[0] + r * Math.cos(rad(a)), P[1] - r * Math.sin(rad(a))];
  const lab = (d, s, x, y, o = {}) => d.text(s, x, y, Object.assign({ size: 8.5 }, o));
  /** mark the angle at V from direction a0, sweeping anticlockwise by sw */
  function mark(d, V, a0, sw, text, o = {}) {
    if (o.square) d.rightAngle(V[0], V[1], a0, a0 + 90, 2.8); else d.arc(V[0], V[1], o.r || 3, a0, a0 + sw);
    if (text) { const p = at(V, a0 + sw / 2, o.dist || clamp(4.2 / Math.sin(rad(Math.min(sw, 150) / 2)), text.length > 3 ? 7.6 : text.length > 1 ? 6.8 : 6.2, 12)); lab(d, text, p[0], p[1]); }
  }
  function markAngle(d, V, P, Q, text, o = {}) {
    let a = dir(V, P); const b = dir(V, Q); let sw = (((b - a) % 360) + 360) % 360; if (sw > 180) { a = b; sw = 360 - sw; }
    mark(d, V, a, sw, text, o);
  }
  /** small line across a side, to show equal sides (past the middle, away from the label at P) */
  const tick = (d, P, Q) => { const M = [P[0] + (Q[0] - P[0]) * 0.62, P[1] + (Q[1] - P[1]) * 0.62], a = dir(P, Q) + 90, s = at(M, a, 1.4), e = at(M, a, -1.4); d.line(s[0], s[1], e[0], e[1], { w: 0.4 }); };
  /** fit points (maths units, y up) into a w × h box */
  const fit = (all, w, h, pad = 3) => {
    const xs = all.map((p) => p[0]), ys = all.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const s = Math.min((w - 2 * pad) / (x1 - x0 || 1), (h - 2 * pad) / (y1 - y0 || 1)), ox = (w - (x1 - x0) * s) / 2, oy = (h - (y1 - y0) * s) / 2;
    return (p) => [ox + (p[0] - x0) * s, oy + (y1 - p[1]) * s];
  };
  const turn = (pts, a) => pts.map(([x, y]) => [x * Math.cos(rad(a)) - y * Math.sin(rad(a)), x * Math.sin(rad(a)) + y * Math.cos(rad(a))]);
  /** regular polygon with a flat bottom edge: corner 0 is bottom left, then anticlockwise */
  const regPts = (k) => Array.from({ length: k }, (_, i) => { const a = rad(270 - 180 / k + (i * 360) / k); return [Math.cos(a), Math.sin(a)]; });
  /** a polygon with exactly these interior angles, or null */
  function polyFrom(r, angs) {
    const k = angs.length, h = [0]; for (let i = 1; i < k; i++) h.push(h[i - 1] + 180 - angs[i]);
    const u = h.map((a) => [Math.cos(rad(a)), Math.sin(rad(a))]);
    for (let t = 0; t < 80; t++) {
      const L = Array.from({ length: k - 2 }, () => r.int(80, 125) / 100), sx = -sum(L.map((l, i) => l * u[i][0])), sy = -sum(L.map((l, i) => l * u[i][1])), [p, q] = [u[k - 2], u[k - 1]], det = p[0] * q[1] - q[0] * p[1];
      if (Math.abs(det) < 0.05) return null;
      const a = (sx * q[1] - q[0] * sy) / det, b = (p[0] * sy - sx * p[1]) / det; if (a < 0.65 || b < 0.65 || a > 1.7 || b > 1.7) continue;
      const P = [[0, 0]]; [...L, a].forEach((l, i) => P.push([P[i][0] + l * u[i][0], P[i][1] + l * u[i][1]])); return P;
    }
    return null;
  }
  /** polygon with its angles labelled: angs true sizes, labels (null = right-angle mark) */
  const polyPic = (r, angs, labels) => {
    const P0 = polyFrom(r, angs); if (!P0) return null; const P1 = turn(P0, r.int(0, 11) * 30), w = 62, h = 46, T = fit(P1, w, h, 2), P = P1.map(T), k = P.length;
    return { w, h, alt: `${PLAIN[k][0].toUpperCase() + PLAIN[k].slice(1)} with angles ${and(labels.map((l) => (l === null ? 'a right angle' : l)))}.`, draw: (d) => { d.poly(P, { fill: FILL }); P.forEach((V, i) => markAngle(d, V, P[(i + k - 1) % k], P[(i + 1) % k], labels[i], { square: labels[i] === null })); } };
  };
  const SPAN = (th) => ({ UR: [0, th], UL: [th, 180 - th], LL: [180, th], LR: [180 + th, 180 - th] });
  const OPP = { UR: 'LL', LL: 'UR', UL: 'LR', LR: 'UL' };
  const val = (q, th) => (q === 'UL' || q === 'LR' ? 180 - th : th);
  /** two parallel lines cut by a line at th degrees. labels: { 'T-UR': text, ... } */
  const parallel = (th, labels, alt, small) => {
    const w = small ? 40 : 66, h = small ? 34 : 40; return { w, h, alt, draw: (d) => {
      const y1 = small ? 10 : 12, y2 = h - y1, dx = (y2 - y1) / Math.tan(rad(th)), T = [w / 2 + dx / 2, y1], B = [w / 2 - dx / 2, y2], e = (y1 - 1.5) / Math.sin(rad(th)), P = at(B, 180 + th, e), Q = at(T, th, e);
      for (const y of [y1, y2]) { d.line(1, y, w - 1, y); d.line(3.5, y - 1.3, 5, y); d.line(3.5, y + 1.3, 5, y); }
      d.line(P[0], P[1], Q[0], Q[1]); const S = SPAN(th);
      for (const [key, t] of Object.entries(labels)) { const [p, q] = key.split('-'); mark(d, p === 'T' ? T : B, S[q][0], S[q][1], t, { r: 2.8 }); }
    } };
  };
  const crossing = (th, labels, alt) => ({ w: 56, h: 36, alt, draw: (d) => { const V = [28, 18], e = 16 / Math.sin(rad(th)), P = at(V, th, e), Q = at(V, 180 + th, e), S = SPAN(th); d.line(2, 18, 54, 18); d.line(P[0], P[1], Q[0], Q[1]); for (const [q, t] of Object.entries(labels)) mark(d, V, S[q][0], S[q][1], t, { r: 2.8 }); } });
  /** rays from a point; angs in order anticlockwise from start */
  const rays = (start, angs, labels, alt, half) => ({ w: 56, h: half ? 26 : 44, alt, draw: (d) => { const V = [28, half ? 23 : 22]; let a = start; angs.forEach((sw, i) => { const P = at(V, a, half ? 21 : 20); d.line(V[0], V[1], P[0], P[1]); mark(d, V, a, sw, labels[i], { r: 2.8, dist: clamp(4.4 / Math.sin(rad(Math.min(sw, 150) / 2)), 7, 13) }); a += sw; }); if (half) d.line(5, 23, 51, 23); } });
  /** isosceles triangle, equal sides marked, with the top angle t */
  const isoPic = (t, labels, rot, alt) => {
    const P1 = turn([[-Math.sin(rad(t / 2)), 0], [Math.sin(rad(t / 2)), 0], [0, Math.cos(rad(t / 2))]], rot), T = fit(P1, 60, 42, 2), P = P1.map(T);
    return { w: 60, h: 42, alt, draw: (d) => { d.poly(P, { fill: FILL }); tick(d, P[0], P[2]); tick(d, P[1], P[2]); P.forEach((V, i) => { if (labels[i]) markAngle(d, V, P[(i + 1) % 3], P[(i + 2) % 3], labels[i]); }); } };
  };

  /* ---------- 7.11.01 Properties of triangles and quadrilaterals ---------- */
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  const two = 'Only its opposite sides have to be equal.';
  const PROPS = [
    ['four equal sides', ['square', 'rhombus'], { rectangle: two, parallelogram: two, kite: 'A kite has two pairs of equal sides, and the two pairs can be different lengths.' }],
    ['four right angles', ['square', 'rectangle'], { rhombus: 'A rhombus has four equal sides, but its angles do not have to be 90°.', parallelogram: 'Its opposite angles are equal, but they do not have to be 90°.', kite: 'A kite does not have to have any right angles.' }],
    ['exactly one pair of parallel sides', ['trapezium'], { parallelogram: 'A parallelogram has two pairs of parallel sides.', rhombus: 'A rhombus has two pairs of parallel sides.', kite: 'A kite does not have to have any parallel sides.', rectangle: 'A rectangle has two pairs of parallel sides.' }],
    ['diagonals that are equal in length', ['square', 'rectangle'], { rhombus: 'In a rhombus, one diagonal is usually longer than the other.', parallelogram: 'In a parallelogram, one diagonal is usually longer than the other.', kite: 'In a kite, one diagonal is usually longer than the other.' }],
    ['diagonals that cross at right angles', ['square', 'rhombus', 'kite'], { rectangle: 'This only happens when the rectangle is a square.', parallelogram: 'This only happens when all four sides are equal.' }],
    ['two pairs of parallel sides', ['parallelogram', 'rhombus', 'rectangle', 'square'], { kite: 'A kite does not have to have any parallel sides.', trapezium: 'A trapezium has only one pair of parallel sides.' }],
  ];
  const SHAPE = {
    square: [[0, 0], [1, 0], [1, 1], [0, 1]], rectangle: [[0, 0], [1.7, 0], [1.7, 1], [0, 1]], rhombus: [[0, -0.6], [1, 0], [0, 0.6], [-1, 0]], kite: [[0, -1.1], [0.65, 0.2], [0, 0.65], [-0.65, 0.2]], parallelogram: [[0, 0], [1.6, 0], [2.1, 0.9], [0.5, 0.9]],
    'isosceles trapezium': [[0, 0], [1.8, 0], [1.35, 0.9], [0.45, 0.9]], 'equilateral triangle': regPts(3), 'isosceles triangle': [[-0.5, 0], [0.5, 0], [0, 1.25]], 'regular pentagon': regPts(5), 'regular hexagon': regPts(6),
  };
  const SYM = {
    square: [4, ['missed-diagonals', 2, 'The two diagonals are lines of symmetry as well.'], ['found-only-one', 1, 'There is more than one line of symmetry. Try folding in other directions.'], '2 lines go through the middles of the sides and 2 go through the corners.'],
    rectangle: [2, ['counted-diagonals', 4, 'The diagonals of a rectangle are not lines of symmetry. If you fold along one, the halves do not match.'], ['found-only-one', 1, 'There is one line across and one line down.'], 'The lines go through the middles of opposite sides.'],
    rhombus: [2, ['counted-side-lines', 4, 'The lines through the middles of the sides do not work. The halves do not match.'], ['like-a-parallelogram', 0, 'A rhombus has four equal sides, so it folds along its diagonals.'], 'The two diagonals are the lines of symmetry.'],
    kite: [1, ['counted-both-diagonals', 2, 'Only one diagonal works. If you fold along the other one, the halves do not match.'], ['said-none', 0, 'A kite does fold in half, along the line through the corners where the equal sides meet.'], 'The line goes through the corners where the equal sides meet.'],
    parallelogram: [0, ['counted-diagonals', 2, 'If you fold along a diagonal, the halves do not match.'], ['found-only-one', 1, 'No fold makes the two halves match.'], 'Folding along any line does not make the halves match.'],
    'isosceles trapezium': [1, ['counted-two', 2, 'Only one fold works. The two parallel sides have different lengths, so folding one onto the other does not match.'], ['said-none', 0, 'The two sloping sides are equal, so one fold does work.'], 'The line goes through the middles of the two parallel sides.'],
    'equilateral triangle': [3, ['found-only-one', 1, 'All three sides are equal, so there is a line from every corner.'], ['counted-twice', 6, 'Each line has been counted twice.'], 'There is one line from each corner to the middle of the opposite side.'],
    'isosceles triangle': [1, ['counted-equal-sides', 2, 'It has 2 equal sides, but only one line of symmetry.'], ['like-equilateral', 3, 'That is an equilateral triangle. Here only two sides are equal.'], 'The line goes between the two equal sides.'],
    'regular pentagon': [5, ['found-only-one', 1, 'The shape is regular, so there is a line from every corner.'], ['counted-twice', 10, 'Each line has been counted twice.'], 'A regular polygon has the same number of lines of symmetry as sides.'],
    'regular hexagon': [6, ['corners-only', 3, 'There are 3 lines through the corners and 3 more through the middles of the sides.'], ['counted-twice', 12, 'Each line has been counted twice.'], 'A regular polygon has the same number of lines of symmetry as sides.'],
  };
  const INC = [['square', 'rectangle', 'A square has four right angles and its opposite sides are equal.'], ['square', 'rhombus', 'A square has four equal sides.'], ['rhombus', 'parallelogram', 'The opposite sides of a rhombus are equal and parallel.'], ['rectangle', 'parallelogram', 'The opposite sides of a rectangle are equal and parallel.'], ['square', 'parallelogram', 'The opposite sides of a square are equal and parallel.'], ['equilateral triangle', 'isosceles triangle', 'An isosceles triangle has at least two equal sides, and an equilateral triangle has three.']];
  const an = (s) => (/^[aeiou]/.test(s) ? 'an ' : 'a ') + s;
  const REV = { rectangle: 'A rectangle does not need four equal sides.', rhombus: 'A rhombus does not need right angles.', 'isosceles triangle': 'An isosceles triangle does not need three equal sides.' };
  play('7.11.01', {
    quick: {
      'always-has': (r) => {
        const [p, yes, no] = r.pick(PROPS), a = r.pick(yes), [u, v] = r.shuffle(Object.keys(no));
        return { q: `Which of these shapes **always** has ${p}?`, a: cap(a), x: [['chose-' + u, cap(u), no[u]], ['chose-' + v, cap(v), no[v]]], why: `Every ${a} has ${p}. The other two shapes do not always have this.` };
      },
      'special-types': (r) => {
        const [i, j] = r.shuffle(INC), rev = i[1] === 'parallelogram' ? `A parallelogram does not need ${i[0] === 'rhombus' ? 'four equal sides' : 'right angles'}.` : REV[i[1]];
        return { q: 'Which statement is true?', a: `Every ${i[0]} is also ${an(i[1])}`,
          x: [['wrong-way-round', `Every ${i[1]} is also ${an(i[0])}`, `This is the wrong way round. ${rev}`], ['thinks-names-never-overlap', `${cap(an(j[0]))} is never ${an(j[1])}`, `A shape can have more than one name. ${j[2]}`]],
          why: i[2] };
      },
      'lines-of-symmetry': (r) => {
        const s = r.pick(Object.keys(SYM)), [a, w1, w2, why] = SYM[s], P1 = turn(SHAPE[s], r.int(0, 11) * 30), P = P1.map(fit(P1, 44, 34, 2));
        return { q: `How many lines of symmetry does ${an(s)} have?`, a: String(a), diagram: { w: 44, h: 34, alt: cap(an(s)) + '.', draw: (d) => d.poly(P, { fill: FILL }) }, x: [w1, w2].map(([t, v, note]) => [t, String(v), note]), why };
      },
      'base-angles': (r) => {
        const A = 2 * r.int(16, 48); if (A === 60) return null;
        return { q: 'The two marked sides are equal. Not drawn accurately.\nWhat is the size of angle x?', a: D((180 - A) / 2), diagram: isoPic(r.int(52, 68), ['x', '', D(A)], r.int(0, 3) * 90, `Isosceles triangle. The angle between the equal sides is ${D(A)}. One of the other angles is x.`),
          x: [['forgot-to-halve', D(180 - A), `This is the two missing angles together. Share it equally between them.`], ['wrong-equal-angles', D(A), `The equal angles are at the ends of the third side. The ${D(A)} angle is between the equal sides.`]],
          why: `The two base angles are equal: (180° − ${D(A)}) ÷ 2 = ${D((180 - A) / 2)}.` };
      },
      'top-angle': (r) => {
        const B = r.int(21, 36) * 2; if (B === 60) return null;
        return { q: 'The two marked sides are equal. Not drawn accurately.\nWhat is the size of angle x?', a: D(180 - 2 * B), diagram: isoPic(r.int(52, 68), [D(B), '', 'x'], r.int(0, 3) * 90, `Isosceles triangle. One of the angles at the end of the third side is ${D(B)}. The angle between the equal sides is x.`),
          x: [['treated-as-top-angle', D((180 - B) / 2), `This shares the rest equally, but ${D(B)} is one of the two equal angles.`], ['used-one-base-angle', D(180 - B), `Only one ${D(B)} was taken away. There are two equal angles of ${D(B)}.`]],
          why: `The other base angle is ${D(B)} too, so x = 180° − ${D(B)} − ${D(B)} = ${D(180 - 2 * B)}.` };
      },
      'type-from-angles': (r) => {
        const t = r.pick(['isosceles', 'right-angled', 'scalene']); let p, q;
        if (t === 'isosceles') { q = r.int(35, 80); p = 180 - 2 * q; if (Math.abs(q - 60) < 4 || Math.abs(q - 45) < 2 || p === 90) return null; } else if (t === 'right-angled') { p = r.int(20, 70); q = 90 - p; if (Math.abs(p - 45) < 3) return null; } else { p = r.int(35, 80); q = r.int(35, 80); }
        const s = 180 - p - q; if (t === 'scalene' && (new Set([p, q, s]).size < 3 || Math.min(Math.abs(p - q), Math.abs(p - s), Math.abs(q - s)) < 4 || [p, q, s].includes(90))) return null;
        const note = { isosceles: `The third angle is ${D(s)}, so no two angles are equal.`, scalene: `Find the third angle: it is ${D(s)}. Two angles are equal, so two sides are equal.`, 'right-angled': `Find the third angle: it is ${D(s)}. None of the angles is 90°.`, equilateral: 'All three angles must be 60° in an equilateral triangle.' };
        const w = { isosceles: ['scalene', 'right-angled'], 'right-angled': ['isosceles', 'equilateral'], scalene: ['isosceles', 'right-angled'] }[t];
        return { q: `Two angles in a triangle are ${D(p)} and ${D(q)}.\nWhat type of triangle is it?`, a: cap(t), x: w.map((x) => ['chose-' + x, cap(x), note[x]]),
          why: `The third angle is 180° − ${D(p)} − ${D(q)} = ${D(s)}. ${t === 'isosceles' ? 'Two angles are equal.' : t === 'scalene' ? 'All the angles are different, and none is 90°.' : 'That is a right angle.'}` };
      },
    },
    spot: {
      'forgot-to-halve': (r) => {
        const A = 2 * r.int(16, 48); if (A === 60) return null;
        return { q: 'The two marked sides are equal. Find angle x.', diagram: isoPic(A, ['x', '', D(A)], r.int(0, 3) * 90, `Isosceles triangle. The angle between the equal sides is ${D(A)}. One of the other angles is x.`), lines: [maybe(r, 'Angles in a triangle add up to 180°'), `180° − ${D(A)} = ${D(180 - A)}`, [`So angle x is ${D(180 - A)}`]], got: D(180 - A), a: D((180 - A) / 2),
          why: `${D(180 - A)} is the size of the two base angles together. They are equal, so halve it.`, fix: [`x = ${D(180 - A)} ÷ 2 = ${D((180 - A) / 2)}`] };
      },
      'wrong-equal-angles': (r) => {
        const B = r.int(21, 36) * 2; if (B === 60) return null; const g = (180 - B) / 2;
        return { q: 'The two marked sides are equal. Find angle x.', diagram: isoPic(180 - 2 * B, [D(B), '', 'x'], r.int(0, 3) * 90, `Isosceles triangle. One of the angles at the end of the third side is ${D(B)}. The angle between the equal sides is x.`), lines: [`180° − ${D(B)} = ${D(180 - B)}`, ['The two missing angles are equal'], `x = ${D(180 - B)} ÷ 2`, `x = ${D(g)}`], got: D(g), a: D(180 - 2 * B),
          why: `The equal angles are at the ends of the third side. One of them is ${D(B)}, so the other is ${D(B)} too.`, fix: [`The two equal angles are ${D(B)} and ${D(B)}`, `x = 180° − ${D(B)} − ${D(B)} = ${D(180 - 2 * B)}`] };
      },
      'triangle-is-360': (r) => {
        const A = 2 * r.int(16, 48); if (A === 60) return null;
        return { q: `An isosceles triangle has an angle of ${D(A)} between its two equal sides. Find the size of each base angle.`, lines: [['Angles in a triangle add up to 360°'], `360° − ${D(A)} = ${D(360 - A)}`, maybe(r, 'The two base angles are equal'), `${D(360 - A)} ÷ 2 = ${D((360 - A) / 2)}`], got: D((360 - A) / 2), a: D((180 - A) / 2),
          why: 'Angles in a triangle add up to 180°. It is a quadrilateral that has 360°.', fix: [`180° − ${D(A)} = ${D(180 - A)}`, `${D(180 - A)} ÷ 2 = ${D((180 - A) / 2)}`] };
      },
      'wrong-type': (r) => {
        const q = r.int(35, 80), p = 180 - 2 * q; if (q === 60 || p === 90 || q === 45) return null;
        return { q: `Two angles in a triangle are ${D(p)} and ${D(q)}. What type of triangle is it?`, lines: [`${D(p)} + ${D(q)} = ${D(p + q)}`, `Third angle: 180° − ${D(p + q)} = ${D(q)}`, ['No two angles are equal'], 'So the triangle is scalene'], got: 'scalene', a: 'isosceles',
          why: `The angles are ${D(p)}, ${D(q)} and ${D(q)}. Two of them are equal.`, fix: [`Two angles are ${D(q)}, so two sides are equal`, 'So the triangle is isosceles'] };
      },
      'counted-diagonals': (r) => {
        const s = r.pick(['rectangle', 'parallelogram']), k = s === 'rectangle' ? 2 : 0, P1 = turn(SHAPE[s], r.int(0, 11) * 30), P = P1.map(fit(P1, 44, 34, 2));
        return { q: `How many lines of symmetry does ${an(s)} have?`, diagram: { w: 44, h: 34, alt: cap(an(s)) + '.', draw: (d) => d.poly(P, { fill: FILL }) }, lines: [k ? 'The lines through the middles of opposite sides work, so that is 2' : 'The lines through the middles of the sides do not work', ['The 2 diagonals are lines of symmetry'], `${k} + 2 = ${k + 2}, so there are ${k + 2} lines`], got: String(k + 2), a: String(k),
          why: `If you fold ${an(s)} along a diagonal, the two halves do not match.`, fix: ['The diagonals are not lines of symmetry', k ? 'There are 2 lines of symmetry' : 'There are 0 lines of symmetry'] };
      },
    },
  });

  /* ---------- 7.11.02 Angle facts and parallel lines ---------- */
  const FACT = { corresponding: 'corresponding angles are equal', alternate: 'alternate angles are equal', 'co-interior': 'co-interior angles add up to 180°' };
  /** positions of the two angles of each kind: [top angle, bottom angle] */
  const PAIRS2 = { corresponding: [['UR', 'UR'], ['UL', 'UL'], ['LL', 'LL'], ['LR', 'LR']], alternate: [['LL', 'UR'], ['LR', 'UL']], 'co-interior': [['LL', 'UL'], ['LR', 'UR']] };
  const between = (p, q, L, alt) => ({ w: 70, h: 40, alt, draw: (d) => {
    const y1 = 8, y2 = 33, h = y2 - y1, bw = h / Math.tan(rad(p)), cw = h / Math.tan(rad(q)), A = [35 + (bw - cw) / 2, y1], B = [A[0] - bw, y2], C = [A[0] + cw, y2];
    for (const y of [y1, y2]) { d.line(1, y, 69, y); d.line(3.5, y - 1.3, 5, y); d.line(3.5, y + 1.3, 5, y); }
    d.poly([A, B, C], { fill: FILL });
    markAngle(d, A, [1, y1], B, L.p, { r: 2.8 }); markAngle(d, A, [69, y1], C, L.q, { r: 2.8 }); if (L.x) markAngle(d, A, B, C, L.x, { r: 2.8 }); if (L.b) markAngle(d, B, A, C, L.b, { r: 2.8 }); if (L.c) markAngle(d, C, A, B, L.c, { r: 2.8 });
  } });
  const PQ = (r) => { const p = r.int(48, 70), q = r.int(48, 70); return p === q || Math.abs(180 - 2 * p - q) < 3 || Math.abs(180 - p - 2 * q) < 3 ? null : [p, q]; };
  const quad = (r, right) => {
    const a = r.int(65, 125), b = r.int(65, 125), c = right ? 90 : r.int(65, 125), x = 360 - a - b - c; if (x < 60 || x > 125 || x === 90 || a === 90 || b === 90 || (!right && c === 90)) return null;
    const o = r.shuffle([[a, D(a)], [b, D(b)], [c, right ? null : D(c)], [x, 'x']]), diagram = polyPic(r, o.map((v) => v[0]), o.map((v) => v[1])); return diagram && { a, b, c, x, diagram, opp: o[(o.findIndex((v) => v[1] === 'x') + 2) % 4][0] };
  };
  play('7.11.02', {
    quick: {
      'straight-line': (r) => {
        const p = r.int(32, 75), q = r.int(32, 75), x = 180 - p - q; if (x < 35 || p === q) return null; const o = r.shuffle([[p, D(p)], [q, D(q)], [x, 'x']]);
        const d1 = r.int(54, 66), d2 = r.int(54, 66), W = { u: ['used-360', D(360 - p - q), 'Angles around a point add up to 360°. Angles on a straight line add up to 180°.'], l: ['left-one-out', D(180 - Math.max(p, q)), `Only ${D(Math.max(p, q))} was taken away. Take away ${D(Math.min(p, q))} as well.`], f: ['forgot-to-subtract', D(p + q), `This is ${D(p)} + ${D(q)}. Take it away from 180°.`], s: ['subtraction-slip', D(x - 10), `Check the subtraction: 180° − ${D(p + q)} = ${D(x)}, not ${D(x - 10)}.`] };
        return { q: 'The three angles are on a straight line. Not drawn accurately.\nWhat is the size of angle x?', a: D(x), diagram: rays(0, [d1, d2, 180 - d1 - d2], o.map((v) => v[1]), `Three angles on a straight line: ${D(p)}, ${D(q)} and x.`, 1),
          x: r.pick([['u', 'l'], ['f', 'l'], ['s', 'f'], ['s', 'l'], ['s', 'u']]).map((k) => W[k]),
          why: `Angles on a straight line add up to 180°: 180° − ${D(p)} − ${D(q)} = ${D(x)}.` };
      },
      'around-a-point': (r) => {
        const p = r.int(80, 145), q = r.int(80, 145), x = 360 - p - q; if (x < 70 || x > 165 || p === q || [p, q, x].includes(90)) return null; const o = r.shuffle([[p, D(p)], [q, D(q)], [x, 'x']]);
        const d1 = r.int(108, 132), d2 = r.int(108, 132), W = { f: ['forgot-to-subtract', D(p + q), `This is ${D(p)} + ${D(q)}. Take it away from 360°.`], l: ['left-one-out', D(360 - Math.max(p, q)), `Only ${D(Math.max(p, q))} was taken away. Take away ${D(Math.min(p, q))} as well.`], s: ['subtraction-slip', D(x - 10), `Check the subtraction: 360° − ${D(p + q)} = ${D(x)}, not ${D(x - 10)}.`] };
        return { q: 'What is the size of angle x? Not drawn accurately.', a: D(x), diagram: rays(r.int(0, 11) * 30, [d1, d2, 360 - d1 - d2], o.map((v) => v[1]), `Three angles around a point: ${D(p)}, ${D(q)} and x.`),
          x: r.pick([['f', 'l'], ['f', 'l'], ['s', 'f'], ['s', 'l']]).map((k) => W[k]),
          why: `Angles around a point add up to 360°: 360° − ${D(p)} − ${D(q)} = ${D(x)}.` };
      },
      'crossing-lines': (r) => {
        const th = r.int(40, 72), g0 = r.pick(['UR', 'UL', 'LL', 'LR']), g = val(g0, th), adj = r.chance(0.4), q = adj ? r.pick(['UR', 'UL', 'LL', 'LR'].filter((k) => k !== g0 && k !== OPP[g0])) : OPP[g0];
        const V = 'vertically opposite angles are equal', S = 'angles on a straight line add up to 180°';
        return { q: 'Two straight lines cross.\nWhat is angle x, and why?', diagram: crossing(th, { [g0]: D(g), [q]: 'x' }, `Two straight lines cross. One angle is ${D(g)}. Angle x is ${adj ? 'next to' : 'opposite'} it.`), a: adj ? `${D(180 - g)}, because ${S}` : `${D(g)}, because ${V}`,
          x: adj ? [['mixed-up-opposite', `${D(g)}, because ${V}`, `Angle x is next to the ${D(g)} angle, not opposite it.`], ['right-size-wrong-reason', `${D(180 - g)}, because vertically opposite angles add up to 180°`, `The size is right, but the reason is wrong. Vertically opposite angles are equal, and x is next to the ${D(g)} angle, not opposite it.`]] : [['mixed-up-opposite', `${D(180 - g)}, because ${S}`, `Angle x is opposite the ${D(g)} angle. They are not on the same straight line together.`], ['right-size-wrong-reason', `${D(g)}, because alternate angles are equal`, 'The size is right, but the reason is wrong. Alternate angles need parallel lines. These angles are vertically opposite.']],
          why: adj ? `Angle x and the ${D(g)} angle make a straight line: 180° − ${D(g)} = ${D(180 - g)}.` : 'The two angles are opposite each other where the lines cross, so they are equal.' };
      },
      'quadrilateral': (r) => {
        const Q = quad(r, true); if (!Q) return null; const { a, b, x, opp } = Q;
        return { q: 'What is the size of angle x?', a: D(x), diagram: Q.diagram,
          x: [['missed-right-angle', D(x + 90), 'The small square shows a right angle. Take away 90° as well.'], ['copied-opposite-angle', D(opp), `This copies the angle opposite x. Opposite angles are only equal in special shapes, like a parallelogram. Use the total of 360°.`]],
          why: `${D(a)} + ${D(b)} + 90° = ${D(a + b + 90)}. Then 360° − ${D(a + b + 90)} = ${D(x)}.` };
      },
      'parallel-lines': (r) => {
        const th = r.int(45, 72), t = r.pick(Object.keys(FACT)), [u, l] = r.pick(PAIRS2[t]), sw = r.chance(0.5), g = val(sw ? l : u, th), x = val(sw ? u : l, th), other = t === 'corresponding' ? 'alternate' : 'corresponding';
        const w = t === 'co-interior' ? [['co-interior-equal', `${D(g)}, because co-interior angles are equal`, 'Co-interior angles are not equal here. They add up to 180°.'], ['right-size-wrong-reason', `${D(x)}, because alternate angles add up to 180°`, 'The size is right, but the reason is wrong. These two angles are on the same side of the sloping line, so they are co-interior. Alternate angles are equal.']]
          : [['wrong-fact', `${D(180 - g)}, because ${t} angles add up to 180°`, `${cap(t)} angles are equal. It is co-interior angles that add up to 180°.`], ['wrong-pair-name', `${D(g)}, because ${FACT[other]}`, t === 'corresponding' ? 'The size is right, but the name is wrong. These angles are in matching positions, so they are corresponding.' : 'The size is right, but the name is wrong. These angles are between the parallel lines, on opposite sides of the sloping line.']];
        return { q: 'The arrows show parallel lines.\nWhat is angle x, and why?', a: `${D(x)}, because ${FACT[t]}`, x: w, diagram: parallel(th, { ['T-' + u]: sw ? 'x' : D(g), ['B-' + l]: sw ? D(g) : 'x' }, `Two parallel lines cut by a sloping line. One angle is ${D(g)} and another is x.`),
          why: t === 'corresponding' ? 'The two angles are in matching positions at each parallel line.' : t === 'alternate' ? 'The two angles are between the parallel lines, on opposite sides of the sloping line.' : `The two angles are between the parallel lines, on the same side of the sloping line: 180° − ${D(g)} = ${D(x)}.` };
      },
      'name-the-pair': (r) => {
        const t = r.pick(Object.keys(FACT)), th = r.int(52, 70), ks = [t, ...Object.keys(FACT).filter((k) => k !== t)], say = { corresponding: 'in matching positions', alternate: 'between the parallel lines, on opposite sides of the sloping line', 'co-interior': 'between the parallel lines, on the same side of the sloping line' };
        const pic = (k) => { const [u, l] = r.pick(PAIRS2[k]); return parallel(th, { ['T-' + u]: 'a', ['B-' + l]: 'b' }, `angles a and b, ${say[k]}`, 1); };
        return { q: `In which diagram are a and b **${t}** angles?`, a: say[t], pics: ks.map(pic), x: ks.slice(1).map((k) => ['chose-' + k, say[k], `These are ${k} angles. They are ${say[k]}.`]),
          why: `${cap(t)} angles are ${say[t]}.` };
      },
      'triangle-between-parallels': (r) => {
        const P = PQ(r); if (!P) return null; const [p, q] = P, left = r.chance(0.5), a = left ? p : q, b = left ? q : p, m = 180 - p - q; if (m === a) return null;
        return { q: 'The arrows show parallel lines.\nWhat is the size of angle x?', a: D(a), diagram: between(p, q, { p: D(p), q: D(q), [left ? 'b' : 'c']: 'x' }, `A triangle between two parallel lines. The angles at the top corner, outside the triangle, are ${D(p)} on the left and ${D(q)} on the right. Angle x is inside the triangle at the bottom ${left ? 'left' : 'right'}.`),
          x: [['wrong-alternate-angle', D(b), `The ${D(b)} angle is next to the other sloping side. It is not alternate to x.`], ['found-top-angle', D(m), 'This is the angle inside the triangle at the top.']],
          why: `Follow the side of the triangle that makes x. The angle at its other end is ${D(a)}, and alternate angles are equal.` };
      },
    },
    spot: {
      'co-interior-equal': (r) => {
        const th = r.int(45, 72), [u, l] = r.pick(PAIRS2['co-interior']), g = val(u, th);
        return { q: 'The arrows show parallel lines. Find angle x.', diagram: parallel(th, { ['T-' + u]: D(g), ['B-' + l]: 'x' }, `Two parallel lines cut by a sloping line. One angle is ${D(g)}. Angle x is on the same side of the sloping line, between the parallel lines.`), lines: [maybe(r, `Angle x and ${D(g)} are co-interior angles`), ['Co-interior angles are equal'], `So x = ${D(g)}`], got: D(g), a: D(180 - g),
          why: 'Co-interior angles add up to 180°. Here one is acute and the other is obtuse.', fix: ['Co-interior angles add up to 180°', `x = 180° − ${D(g)} = ${D(180 - g)}`] };
      },
      'straight-line-is-360': (r) => {
        const p = r.int(32, 75), q = r.int(32, 75), x = 180 - p - q; if (x < 35 || p === q) return null; const o = r.shuffle([[p, D(p)], [q, D(q)], [x, 'x']]);
        return { q: 'The three angles are on a straight line. Find angle x.', diagram: rays(0, o.map((v) => v[0]), o.map((v) => v[1]), `Three angles on a straight line: ${D(p)}, ${D(q)} and x.`, 1), lines: [`${D(p)} + ${D(q)} = ${D(p + q)}`, ['Angles on a straight line add up to 360°'], `x = 360° − ${D(p + q)} = ${D(360 - p - q)}`], got: D(360 - p - q), a: D(x),
          why: 'Angles on a straight line add up to 180°. It is angles around a point that add up to 360°.', fix: ['Angles on a straight line add up to 180°', `x = 180° − ${D(p + q)} = ${D(x)}`] };
      },
      'wrong-pair-name': (r) => {
        const th = r.int(45, 72), [u, l] = r.pick(PAIRS2.alternate), g = val(u, th);
        return { q: 'The arrows show parallel lines. Find angle x.', diagram: parallel(th, { ['T-' + u]: D(g), ['B-' + l]: 'x' }, `Two parallel lines cut by a sloping line. One angle is ${D(g)}. Angle x is on the opposite side of the sloping line, between the parallel lines.`), lines: [[`Angle x and ${D(g)} are co-interior angles`], maybe(r, 'Co-interior angles add up to 180°'), `x = 180° − ${D(g)}`, `x = ${D(180 - g)}`], got: D(180 - g), a: D(g),
          why: 'The angles are on opposite sides of the sloping line, so they are alternate angles.', fix: ['They are alternate angles, and alternate angles are equal', `So x = ${D(g)}`] };
      },
      'missed-right-angle': (r) => {
        const Q = quad(r, true); if (!Q) return null; const { a, b, x } = Q;
        return { q: 'Find angle x.', diagram: Q.diagram, lines: [maybe(r, 'Angles in a quadrilateral add up to 360°'), [`The angles we know add up to ${D(a)} + ${D(b)} = ${D(a + b)}`], `x = 360° − ${D(a + b)} = ${D(x + 90)}`], got: D(x + 90), a: D(x),
          why: 'The small square shows a right angle. That is another angle we know: 90°.', fix: [`${D(a)} + ${D(b)} + 90° = ${D(a + b + 90)}`, `x = 360° − ${D(a + b + 90)} = ${D(x)}`] };
      },
      'wrong-alternate-angle': (r) => {
        const P = PQ(r); if (!P) return null; const [p, q] = P, left = r.chance(0.5), a = left ? p : q, b = left ? q : p;
        return { q: 'The arrows show parallel lines. Find angle x.', diagram: between(p, q, { p: D(p), q: D(q), [left ? 'b' : 'c']: 'x' }, `A triangle between two parallel lines. The angles at the top corner, outside the triangle, are ${D(p)} on the left and ${D(q)} on the right. Angle x is inside the triangle at the bottom ${left ? 'left' : 'right'}.`), lines: [maybe(r, 'Alternate angles are equal'), [`Angle x is alternate to the ${D(b)} angle`], `So x = ${D(b)}`], got: D(b), a: D(a),
          why: `Alternate angles are at the two ends of the same line. The ${D(a)} angle is at the other end of the line that makes x.`, fix: [`Angle x is alternate to the ${D(a)} angle`, `So x = ${D(a)}`] };
      },
      'next-to-not-opposite': (r) => {
        const th = r.int(40, 72), g0 = r.pick(['UR', 'UL', 'LL', 'LR']), g = val(g0, th), q = r.pick(['UR', 'UL', 'LL', 'LR'].filter((k) => k !== g0 && k !== OPP[g0]));
        return { q: 'Two straight lines cross. Find angle x.', diagram: crossing(th, { [g0]: D(g), [q]: 'x' }, `Two straight lines cross. One angle is ${D(g)}. Angle x is next to it.`), lines: [maybe(r, 'Vertically opposite angles are equal'), [`Angle x is vertically opposite the ${D(g)} angle`], `So x = ${D(g)}`], got: D(g), a: D(180 - g),
          why: `Angle x is next to the ${D(g)} angle, not opposite it. Together they make a straight line.`, fix: ['Angles on a straight line add up to 180°', `x = 180° − ${D(g)} = ${D(180 - g)}`] };
      },
    },
  });

  /* ---------- 7.11.03 Exterior angles of regular polygons ---------- */
  const EXTN = [5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36];
  /** regular polygon with one side extended. kind: 'ext', 'int' or 'reflex' marked e */
  const extPic = (k, kind, text, small) => {
    const w = small ? 40 : 58, h = small ? 34 : 42, R = regPts(k), T = fit([...R, [R[1][0] + 0.75, R[1][1]], [0, R[1][1] - (small ? 0.95 : 0.2)]], w, h, 2), P = R.map(T), V = P[1], E = [V[0] + (V[0] - P[0][0]) * 0.75, V[1]];
    return { w, h, alt: `${cap(reg(k))} with one side made longer`, draw: (d) => { d.poly(P, { fill: FILL }); d.line(V[0], V[1], E[0], E[1], { dash: true }); if (kind === 'ext') mark(d, V, 0, ext(k), text, { dist: small ? (k > 8 ? 8 : 6.6) : 7 }); else if (kind === 'int') mark(d, V, ext(k), intr(k), text, { dist: 6 }); else mark(d, V, 180, 180 + ext(k), text, { r: 2.6, dist: 5.4 }); } };
  };
  /** exterior angles of an irregular polygon: k values adding to 360 */
  const extList = (r, k) => { const l = Array.from({ length: k - 1 }, () => r.int(Math.round(360 / k) - 20, Math.round(360 / k) + 22)), x = 360 - sum(l); return x < 30 || x > 110 || x === 360 / k || new Set(l).size < l.length ? null : { l, x }; };
  play('7.11.03', {
    quick: {
      'size-of-exterior': (r) => {
        const k = r.pick(EXTN);
        return { q: `What is the size of each exterior angle of a ${reg(k)}?`, a: D(ext(k)), diagram: k < 11 ? extPic(k, 'ext', 'e') : undefined,
          x: [['used-180', D(180 / k), 'This divides 180°. The exterior angles add up to 360°.'], ['found-interior', D(intr(k)), 'This is the interior angle, which is inside the polygon.']],
          why: `${k < 13 && PLAIN[k] ? `${cap(aPlain(k))} has ${k} sides: ` : ''}360° ÷ ${k} = ${D(ext(k))}.` };
      },
      'number-of-sides': (r) => {
        const e = r.pick([45, 36, 30, 20, 18, 15, 12, 10, 60]);
        return { q: `Each exterior angle of a regular polygon is ${D(e)}.\nHow many sides does it have?`, a: String(360 / e),
          x: [['used-180', String(180 / e), 'This divides 180°. The exterior angles add up to 360°.'], r.chance(0.5) ? ['added-2', String(360 / e + 2), `There is no need to add 2. 360 ÷ ${e} is already the number of sides.`] : ['subtracted-2', String(360 / e - 2), `There is no need to take away 2. 360 ÷ ${e} is already the number of sides.`]],
          why: `The exterior angles add up to 360°, so n = 360° ÷ ${D(e)} = ${360 / e}.` };
      },
      'which-is-exterior': (r) => {
        const k = r.pick([5, 6, 7, 8, 9, 10, 4]);
        return { q: `Which diagram shows an **exterior** angle of the ${reg(k)} marked e?`, a: 'angle between a side and the next side made longer', pics: ['ext', 'reflex', 'int'].map((t, i) => Object.assign(extPic(k, t, 'e', 1), { alt: ['angle between a side and the next side made longer', 'angle all the way round the outside of the corner', 'angle inside the polygon at the corner'][i] })),
          x: [['all-round-the-outside', 'angle all the way round the outside of the corner', 'This angle goes all the way round the outside. An exterior angle stops at the side that was made longer.'], ['chose-interior', 'angle inside the polygon at the corner', 'This is an interior angle. It is inside the polygon.']],
          why: 'An exterior angle is between one side and the next side made longer.' };
      },
      'sum-of-exteriors': (r) => {
        const k = r.int(5, 12), nm = PLAIN[k] ? aPlain(k) : 'a polygon with 11 sides', sh = r.chance(0.5);
        return { q: `What do the exterior angles of ${nm} add up to?`, a: '360°',
          x: [['found-interior-sum', D((k - 2) * 180), 'This is the total of the interior angles.'], sh ? ['used-180', '180°', 'It is the angles in a triangle that add up to 180°.'] : ['multiplied-by-sides', D(k * 180), 'There is no need to multiply. The total is the same for every polygon.']],
          why: 'If you walk all the way round a polygon, you turn through one full turn. So the exterior angles of any polygon add up to 360°.' };
      },
      'missing-exterior': (r) => {
        const k = r.pick([4, 5, 5, 6]), E = extList(r, k); if (!E) return null; const s = sum(E.l), T = (k - 2) * 180;
        return { q: `The exterior angles of ${aPlain(k)} are ${and([...E.l.map(D), 'x'])}.\nWhat is the size of angle x?`, a: D(E.x),
          x: [['treated-as-regular', D(360 / k), `This is 360° ÷ ${k}, which only works when all the angles are equal.`], k > 4 ? ['used-interior-sum', D(T - s), `${D(T)} is the total of the interior angles. Exterior angles add up to 360°.`] : ['used-interior-exterior', D(180 - E.x), 'This is the interior angle next to x.']],
          why: `The angles we know add up to ${D(s)}, so x = 360° − ${D(s)} = ${D(E.x)}.` };
      },
      'possible-angle': (r) => {
        const e = r.pick([72, 60, 45, 40, 36, 30, 24, 20, 18]), b = r.pick([25, 35, 50, 55, 70, 65, 80, 85]), c = r.pick([135, 140, 144, 150, 160]);
        return { q: 'Which of these could be the exterior angle of a **regular** polygon?', a: D(e),
          x: [['not-a-factor-of-360', D(b), `360 ÷ ${b} is not a whole number, and a polygon must have a whole number of sides.`], ['chose-interior', D(c), `This could be an interior angle. Exterior angles of regular polygons are 120° or less.`]],
          why: `360° ÷ ${D(e)} = ${360 / e}, so it is a regular polygon with ${360 / e} sides.` };
      },
    },
    spot: {
      'used-180': (r) => {
        const k = r.pick([5, 6, 9, 10, 12, 15, 18, 20, 30, 36]);
        return { q: `Find the size of each exterior angle of a ${reg(k)}.`, lines: [maybe(r, PLAIN[k] ? `${cap(aPlain(k))} has ${k} sides` : `There are ${k} equal exterior angles`), ['The exterior angles add up to 180°'], `180° ÷ ${k} = ${D(180 / k)}`], got: D(180 / k), a: D(ext(k)),
          why: 'The exterior angles of any polygon add up to 360°, one full turn.', fix: ['The exterior angles add up to 360°', `360° ÷ ${k} = ${D(ext(k))}`] };
      },
      'used-interior-sum': (r) => {
        const k = r.pick([5, 6, 8, 9, 10, 12, 15, 18, 20]), T = (k - 2) * 180;
        return { q: `Find the size of each exterior angle of a ${reg(k)}.`, lines: [PLAIN[k] ? maybe(r, `${cap(aPlain(k))} has ${k} sides`) : null, `(${k} − 2) × 180° = ${D(T)}`, [`The exterior angles add up to ${D(T)}`], `${D(T)} ÷ ${k} = ${D(intr(k))}`], got: D(intr(k)), a: D(ext(k)),
          why: `${D(T)} is the total of the interior angles. The exterior angles add up to 360°.`, fix: ['The exterior angles add up to 360°', `360° ÷ ${k} = ${D(ext(k))}`] };
      },
      'treated-as-regular': (r) => {
        const k = r.pick([4, 5, 6]), E = extList(r, k); if (!E) return null; const s = sum(E.l);
        return { q: `The exterior angles of ${aPlain(k)} are ${and([...E.l.map(D), 'x'])}. Find angle x.`, lines: [maybe(r, 'The exterior angles add up to 360°'), [`All ${k} angles are equal, so x = 360° ÷ ${k}`], `x = ${D(360 / k)}`], got: D(360 / k), a: D(E.x),
          why: 'The angles in the question are different, so the polygon is not regular. You cannot just divide.', fix: [`${E.l.map(D).join(' + ')} = ${D(s)}`, `x = 360° − ${D(s)} = ${D(E.x)}`] };
      },
      'added-2': (r) => {
        const e = r.pick([72, 60, 45, 40, 36, 30, 24, 20, 18, 15, 12, 10]), k = 360 / e;
        return { q: `Each exterior angle of a regular polygon is ${D(e)}. How many sides does it have?`, lines: [maybe(r, 'The exterior angles add up to 360°'), `360° ÷ ${D(e)} = ${k}`, [`The number of sides is 2 more than ${k}`], `The polygon has ${k + 2} sides`], got: String(k + 2), a: String(k),
          why: `You add 2 when you are counting triangles inside a polygon. Here ${k} is already the number of sides.`, fix: [`360° ÷ ${D(e)} = ${k}`, `The polygon has ${k} sides`] };
      },
      'missing-exterior': (r) => {
        const E = extList(r, 5); if (!E) return null; const s = sum(E.l); if (540 - s > 250) return null;
        return { q: `The exterior angles of a pentagon are ${and([...E.l.map(D), 'x'])}. Find angle x.`, lines: [...r.shuffle([`${E.l.map(D).join(' + ')} = ${D(s)}`, [`The exterior angles of a pentagon add up to 540°`]]), `x = 540° − ${D(s)} = ${D(540 - s)}`], got: D(540 - s), a: D(E.x),
          why: '540° is the total of the interior angles of a pentagon. Exterior angles always add up to 360°.', fix: ['The exterior angles add up to 360°', `x = 360° − ${D(s)} = ${D(E.x)}`] };
      },
    },
  });

  /* ---------- 7.11.04 The angle at the centre of a regular polygon ---------- */
  const centrePic = (k, aLab, bLab, alt) => {
    const w = 52, h = 46, T = fit(regPts(k), w, h, 2), P = regPts(k).map(T), O = T([0, 0]);
    return { w, h, alt: alt || `${cap(reg(k))} with lines from the centre to each corner. ${aLab ? `The angle at the centre of one triangle is ${aLab}. ` : ''}${bLab ? `An angle at the edge of the same triangle is ${bLab}.` : ''}`, draw: (d) => {
      d.poly(P, { fill: FILL }); P.forEach((p, i) => { if (i > 1) d.line(O[0], O[1], p[0], p[1], { w: 0.2, dash: true, color: [150, 160, 175] }); }); d.poly([O, P[0], P[1]], { fill: FILL2 }); d.circle(O[0], O[1], 0.6, { fill: [20, 24, 33] });
      if (aLab) markAngle(d, O, P[0], P[1], aLab, { r: 2.8, dist: aLab.length > 1 ? clamp(4 / Math.tan(rad(180 / k)), 6.5, 12.5) : clamp(3 / Math.sin(rad(180 / k)), 5.5, 9.5) }); if (bLab) markAngle(d, P[0], P[1], O, bLab, { r: 2.6, dist: bLab.length > 1 ? 9 : 5.4 });
    } };
  };
  /** question for one base angle, with the picture when it is clear enough */
  const centreAsk = (k) => (k < 11 ? { q: `The diagram shows a ${reg(k)}. Find the base angle b.`, diagram: centrePic(k, 'a', 'b') } : { q: `The centre of a ${reg(k)} is joined to every corner to make triangles. Find the size of each base angle.` });
  play('7.11.04', {
    quick: {
      'size-of-centre-angle': (r) => {
        const k = r.pick([5, 6, 8, 9, 10, 12, 15, 18, 20]);
        return { q: `The centre of a ${reg(k)} is joined to every corner.\nWhat is the size of each angle at the centre?`, a: D(ext(k)), diagram: k < 11 ? centrePic(k, 'a') : undefined,
          x: [['used-180', D(180 / k), 'This divides 180°. The angles go all the way round a point, so they add up to 360°.'], ['found-interior', D(intr(k)), 'This is the interior angle of the polygon, at a corner.']],
          why: `There are ${k} equal angles around the centre: 360° ÷ ${k} = ${D(ext(k))}.` };
      },
      'number-of-sides': (r) => {
        const c = r.pick([60, 45, 36, 30, 20, 18, 15, 12, 10]);
        return { q: `The angle at the centre of a regular polygon is ${D(c)}.\nHow many sides does the polygon have?`, a: String(360 / c),
          x: [['used-180', String(180 / c), 'This divides 180°. The angles around the centre add up to 360°.'], ['subtracted-2', String(360 / c - 2), 'There is no need to take away 2. There is one triangle for every side.']],
          why: `360° ÷ ${D(c)} = ${360 / c} equal triangles, one for each side.` };
      },
      'base-angle': (r) => {
        const k = r.pick([5, 8, 9, 10, 12, 15, 18, 20]), c = ext(k), show = k < 11;
        return { q: `${show ? `The diagram shows a ${reg(k)} with its centre joined to every corner.` : `The centre of a ${reg(k)} is joined to two corners that are next to each other. This makes a triangle.`}\nThe angle at the centre is ${D(c)}. What is the size of ${show ? 'angle b' : 'each of its other angles'}?`, a: D((180 - c) / 2), diagram: show ? centrePic(k, D(c), 'b') : undefined,
          x: [['forgot-to-halve', D(180 - c), 'This is the two base angles together. They are equal, so halve it.'], ['thinks-equilateral', '60°', `The triangle is isosceles, not equilateral. Its angle at the centre is ${D(c)}, not 60°.`]],
          why: `The triangle is isosceles, so its base angles are equal: (180° − ${D(c)}) ÷ 2 = ${D((180 - c) / 2)}.` };
      },
      'type-of-triangle': (r) => {
        const k = r.pick([5, 8, 9, 10, 12, 15, 20, 6, 6]), six = k === 6;
        return { q: `The centre of a ${reg(k)} is joined to every corner.\nWhat type of triangles does this make?`, a: six ? 'Equilateral' : 'Isosceles', diagram: k < 13 ? centrePic(k) : undefined,
          x: six ? [['chose-scalene', 'Scalene', 'The centre is the same distance from every corner, so at least two sides are equal.'], ['chose-right-angled', 'Right-angled', 'The angle at the centre is 360° ÷ 6 = 60°, not 90°.']] : [['chose-equilateral', 'Equilateral', `The angle at the centre is ${D(ext(k))}, not 60°. This only happens in a hexagon.`], ['chose-right-angled', 'Right-angled', `The angle at the centre is ${D(ext(k))}, and the base angles are ${D((180 - ext(k)) / 2)}. None of them is 90°.`]],
          why: six ? 'The angle at the centre is 60° and the base angles are (180° − 60°) ÷ 2 = 60°, so all three angles are 60°.' : 'The centre is the same distance from every corner, so two sides of each triangle are equal.' };
      },
      'interior-from-base-angle': (r) => {
        const k = r.pick([5, 8, 9, 10, 12, 15, 18, 20, 24]), b = intr(k) / 2;
        return { q: `The centre of a regular polygon is joined to every corner. The base angles of each triangle are ${D(b)}.\nWhat is the size of each interior angle of the polygon?`, a: D(2 * b), diagram: k < 11 ? centrePic(k, '', D(b)) : undefined,
          x: [['used-one-base-angle', D(b), 'This is only half of the interior angle. Two triangles meet at each corner.'], ['found-centre-angle', D(180 - 2 * b), 'This is the angle at the centre.']],
          why: `Two base angles are side by side at each corner: 2 × ${D(b)} = ${D(2 * b)}.` };
      },
      'same-as-exterior': (r) => {
        const e = ext(r.pick([5, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36]));
        return { q: `Each exterior angle of a regular polygon is ${D(e)}.\nWhat is the size of each angle at the centre?`, a: D(e),
          x: [['found-interior', D(180 - e), 'This is the interior angle.'], ['halved', D(e / 2), 'There is no need to halve. Both angles are 360° ÷ the number of sides.']],
          why: `The exterior angle and the angle at the centre are both 360° ÷ n, so they are equal.` };
      },
    },
    spot: {
      'used-180': (r) => {
        const k = r.pick([5, 6, 9, 10, 12, 15, 18, 20, 30, 36]);
        return { q: `Find the angle at the centre of a ${reg(k)}.`, lines: [maybe(r, `There are ${k} equal angles at the centre`), ['The angles at the centre add up to 180°'], `180° ÷ ${k} = ${D(180 / k)}`], got: D(180 / k), a: D(ext(k)),
          why: 'The angles go all the way round the centre. Angles around a point add up to 360°.', fix: ['The angles at the centre add up to 360°', `360° ÷ ${k} = ${D(ext(k))}`] };
      },
      'forgot-to-halve': (r) => {
        const k = r.pick([5, 8, 9, 10, 12, 15, 18, 20, 24]), c = ext(k);
        return { ...centreAsk(k), lines: [`Angle at the centre = 360° ÷ ${k} = ${D(c)}`, maybe(r, 'Angles in a triangle add up to 180°'), [`Base angle = 180° − ${D(c)}`], `Base angle = ${D(180 - c)}`], got: D(180 - c), a: D((180 - c) / 2),
          why: `${D(180 - c)} is the two base angles together. The triangle is isosceles, so halve it.`, fix: [`180° − ${D(c)} = ${D(180 - c)}`, `Base angle = ${D(180 - c)} ÷ 2 = ${D((180 - c) / 2)}`] };
      },
      'thinks-equilateral': (r) => {
        const k = r.pick([5, 8, 9, 10, 12, 15, 18, 20, 24]), c = ext(k), m = r.chance(0.5);
        return { ...centreAsk(k), lines: [m ? 'The centre is the same distance from every corner' : null, ['Each triangle is equilateral'], 'So each base angle is 60°'], got: '60°', a: D((180 - c) / 2),
          why: `Only two sides have to be equal, so the triangle is isosceles. Its angle at the centre is 360° ÷ ${k} = ${D(c)}, not 60°.`, fix: [`Angle at the centre = 360° ÷ ${k} = ${D(c)}`, `Base angle = (180° − ${D(c)}) ÷ 2 = ${D((180 - c) / 2)}`] };
      },
      'one-base-angle': (r) => {
        const k = r.pick([5, 8, 9, 10, 12, 15, 18, 20]), c = ext(k), b = (180 - c) / 2;
        return { q: `The centre of a ${reg(k)} is joined to every corner. Use the triangles to find its interior angle.`, lines: [`Angle at the centre = 360° ÷ ${k} = ${D(c)}`, `Base angles = (180° − ${D(c)}) ÷ 2 = ${D(b)}`, [`The interior angle is one base angle, so it is ${D(b)}`]], got: D(b), a: D(2 * b),
          why: 'Two triangles meet at each corner, so the interior angle is two base angles.', fix: [`Interior angle = 2 × ${D(b)} = ${D(2 * b)}`] };
      },
      'sides-from-180': (r) => {
        const c = r.pick([60, 45, 36, 30, 20, 18, 15, 12, 10]), k = 360 / c;
        return { q: `The angle at the centre of a regular polygon is ${D(c)}. How many sides does it have?`, lines: [[`Number of sides = 180° ÷ ${D(c)}`], maybe(r, `180 ÷ ${c} = ${k / 2}`), `It has ${k / 2} sides`], got: String(k / 2), a: String(k),
          why: 'The angles at the centre make a full turn, which is 360°.', fix: [`Number of sides = 360° ÷ ${D(c)}`, `It has ${k} sides`] };
      },
    },
  });

  /* ---------- 7.11.05 Interior angles of regular polygons ---------- */
  const abcPic = (k) => { const T = fit(regPts(k), 50, 44, 4), P = regPts(k).map(T); return { w: 50, h: 46, alt: `${cap(reg(k))}. A, B and C are three corners next to each other. The line AC makes triangle ABC, and x is the angle at A.`, draw: (d) => { d.poly(P, { fill: FILL }); d.line(P[0][0], P[0][1], P[2][0], P[2][1]); d.arc(P[0][0], P[0][1], 5.5, dir(P[0], P[1]), dir(P[0], P[2])); const p = at(P[0], (180 - intr(k)) / 4, 10); lab(d, 'x', p[0], p[1]); lab(d, 'A', P[0][0] - 1.8, P[0][1] + 2.2); lab(d, 'B', P[1][0] + 1.8, P[1][1] + 2.2); lab(d, 'C', P[2][0] + 2.6, P[2][1]); } }; };
  play('7.11.05', {
    quick: {
      'size-of-interior': (r) => {
        const k = r.pick([5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36]);
        return { q: `What is the size of each interior angle of a ${reg(k)}?`, a: D(intr(k)),
          x: [['found-exterior', D(ext(k)), 'This is the exterior angle. Take it away from 180°.'], ['used-180', D(180 - 180 / k), `This uses 180° ÷ ${k} for the exterior angle. It should be 360° ÷ ${k}.`]],
          why: `Exterior = 360° ÷ ${k} = ${D(ext(k))}. Interior = 180° − ${D(ext(k))} = ${D(intr(k))}.` };
      },
      'which-calculation': (r) => {
        const k = r.int(5, 40);
        return { q: `Which calculation gives each interior angle of a ${reg(k)}?`, a: `180° − 360° ÷ ${k}`,
          x: [['swapped-180-and-360', `360° − 180° ÷ ${k}`, 'The 180° and 360° are the wrong way round.'], ['used-180', `180° − 180° ÷ ${k}`, 'The exterior angles add up to 360°, so divide 360° by the number of sides.']],
          why: `The exterior angle is 360° ÷ ${k}. The interior and exterior angles add up to 180°.` };
      },
      'number-of-sides': (r) => {
        const k = r.pick([8, 10, 12, 18, 20, 24, 30, 36]), e = ext(k);
        return { q: `Each interior angle of a regular polygon is ${D(intr(k))}.\nHow many sides does it have?`, a: String(k),
          x: [['used-180', String(k / 2), `This is 180 ÷ ${e}. The exterior angles add up to 360°.`], ['stopped-at-exterior', String(e), `${D(e)} is the exterior angle. Now divide 360° by it.`]],
          why: `Exterior = 180° − ${D(intr(k))} = ${D(e)}. Then 360° ÷ ${D(e)} = ${k}.` };
      },
      'exterior-from-interior': (r) => {
        const i = r.int(95, 170);
        return { q: `One interior angle of a polygon is ${D(i)}.\nWhat is the size of the exterior angle at the same corner?`, a: D(180 - i),
          x: [['used-360', D(360 - i), 'This is the angle all the way round the outside. The exterior angle stops at the side that was made longer.'], ['thinks-equal', D(i), 'The interior and exterior angles are side by side on a straight line. They are not equal here.']],
          why: `The interior and exterior angles make a straight line: 180° − ${D(i)} = ${D(180 - i)}.` };
      },
      'triangle-in-polygon': (r) => {
        const k = r.pick([5, 6, 8, 9, 10, 12, 15, 18, 20]), i = intr(k), pic = k < 10;
        return { q: `A, B and C are three corners of a ${reg(k)}, next to each other. Each interior angle is ${D(i)}.\nWhat is the size of ${pic ? 'angle x' : 'the angle at A'} in triangle ABC?`, a: D((180 - i) / 2), diagram: pic ? abcPic(k) : undefined,
          x: [['forgot-to-halve', D(180 - i), 'This is the two base angles together. They are equal, so halve it.'], ['halved-interior', D(i / 2), `This is half of ${D(i)}. The line AC does not cut the interior angle in half.`]],
          why: `AB = BC, so triangle ABC is isosceles: (180° − ${D(i)}) ÷ 2 = ${D((180 - i) / 2)}.` };
      },
      'possible-interior': (r) => {
        const k = r.pick([5, 6, 8, 9, 10, 12, 15, 18, 20]), e = ext(k), b = r.pick([100, 110, 115, 125, 130, 145, 155]), c = r.pick([185, 190, 200, 210, 216, 240]);
        return { q: 'Which of these could be the interior angle of a **regular** polygon?', a: D(180 - e),
          x: [['not-a-factor-of-360', D(b), `The exterior angle would be ${D(180 - b)}, and 360 ÷ ${180 - b} is not a whole number.`], ['more-than-180', D(c), 'Interior angles of regular polygons are always less than 180°.']],
          why: `The exterior angle is 180° − ${D(180 - e)} = ${D(e)}, and 360° ÷ ${D(e)} = ${k} sides.` };
      },
    },
    spot: {
      'stopped-at-exterior': (r) => {
        const k = r.pick([5, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36]);
        return { q: `Find the size of each interior angle of a ${reg(k)}.`, lines: [maybe(r, PLAIN[k] ? `${cap(aPlain(k))} has ${k} sides` : 'The exterior angles add up to 360°'), `360° ÷ ${k} = ${D(ext(k))}`, [`So each interior angle is ${D(ext(k))}`]], got: D(ext(k)), a: D(intr(k)),
          why: `${D(ext(k))} is the exterior angle. Take it away from 180° to find the interior angle.`, fix: [`180° − ${D(ext(k))} = ${D(intr(k))}`, `Each interior angle is ${D(intr(k))}`] };
      },
      'adds-to-360': (r) => {
        const k = r.pick([5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36]), e = ext(k);
        return { q: `Find the size of each interior angle of a ${reg(k)}.`, lines: [`Exterior angle = 360° ÷ ${k} = ${D(e)}`, ['Interior and exterior angles add up to 360°'], `360° − ${D(e)} = ${D(360 - e)}`, maybe(r, `Interior angle = ${D(360 - e)}`)], got: D(360 - e), a: D(180 - e),
          why: 'The interior and exterior angles are on a straight line, so they add up to 180°.', fix: ['Interior and exterior angles add up to 180°', `180° − ${D(e)} = ${D(180 - e)}`] };
      },
      'exterior-from-180': (r) => {
        const k = r.pick([5, 6, 9, 10, 12, 15, 18, 20, 30, 36]), e = 180 / k;
        return { q: `Find the size of each interior angle of a ${reg(k)}.`, lines: [[`Exterior angle = 180° ÷ ${k}`], maybe(r, `180 ÷ ${k} = ${e}`), `Interior angle = 180° − ${D(e)} = ${D(180 - e)}`], got: D(180 - e), a: D(intr(k)),
          why: 'The exterior angles add up to 360°, so divide 360° by the number of sides.', fix: [`Exterior angle = 360° ÷ ${k} = ${D(ext(k))}`, `Interior angle = 180° − ${D(ext(k))} = ${D(intr(k))}`] };
      },
      'sides-from-180': (r) => {
        const k = r.pick([8, 10, 12, 18, 20, 24, 30, 36]), e = ext(k);
        return { q: `Each interior angle of a regular polygon is ${D(180 - e)}. How many sides does it have?`, lines: [`Exterior angle = 180° − ${D(180 - e)} = ${D(e)}`, ['The exterior angles add up to 180°'], `180° ÷ ${D(e)} = ${k / 2}`, maybe(r, `The polygon has ${k / 2} sides`)], got: String(k / 2), a: String(k),
          why: 'The exterior angles of any polygon add up to 360°.', fix: ['The exterior angles add up to 360°', `360° ÷ ${D(e)} = ${k} sides`] };
      },
      'forgot-to-halve': (r) => {
        const k = r.pick([5, 6, 8, 9, 10, 12, 15, 18, 20]), i = intr(k), e = 180 - i, pic = k < 10, x = pic ? 'x' : 'angle A';
        return { q: pic ? `ABC is a triangle inside a ${reg(k)}. Find angle x.` : `A, B and C are three corners of a ${reg(k)}, next to each other. Find angle A in triangle ABC.`, diagram: pic ? abcPic(k) : undefined, lines: [`Angle ABC = ${D(i)}`, maybe(r, 'AB = BC, so the triangle is isosceles'), `180° − ${D(i)} = ${D(e)}`, [`So ${x} = ${D(e)}`]], got: D(e), a: D(e / 2),
          why: `${D(e)} is the angles at A and C together. They are equal, so halve it.`, fix: [`${cap(x) === 'X' ? 'x' : 'Angle A'} = ${D(e)} ÷ 2 = ${D(e / 2)}`] };
      },
    },
  });

  /* ---------- 7.11.06 Interior angle sum of a polygon ---------- */
  const pname = (k) => (PLAIN[k] ? aPlain(k) : `a polygon with ${k} sides`);
  /** irregular polygon with a right angle marked and x: { as (known, without the right angle), x, diagram } */
  const withRight = (r) => {
    const k = r.pick([5, 5, 6]), T = (k - 2) * 180, m = T / k, as = Array.from({ length: k - 2 }, () => r.int(m - 8, Math.min(148, m + 34))), x = T - 90 - sum(as); if (x < 68 || x > 145 || x === 90 || x === m || new Set(as).size < as.length || as.includes(90)) return null;
    const o = r.shuffle([...as.map((v) => [v, D(v)]), [90, null], [x, 'x']]), diagram = polyPic(r, o.map((v) => v[0]), o.map((v) => v[1])); return diagram && { k, T, as, x, diagram };
  };
  /** irregular polygon with two equal angles x */
  const withPair = (r) => {
    const k = r.pick([4, 5, 5, 6]), T = (k - 2) * 180, m = T / k, as = Array.from({ length: k - 2 }, () => r.int(m - 25, Math.min(145, m + 25))), R = T - sum(as), x = R / 2; if (R % 2 || x < 62 || x > 145 || x === m || Math.abs(x - m) < 4 || new Set(as).size < as.length || as.includes(x) || as.includes(90) || x === 90) return null;
    const o = r.shuffle([...as.map((v) => [v, D(v)]), [x, 'x'], [x, 'x']]), diagram = polyPic(r, o.map((v) => v[0]), o.map((v) => v[1])); return diagram && { k, T, as, x, diagram };
  };
  play('7.11.06', {
    quick: {
      'find-the-sum': (r) => {
        const k = r.int(5, 12), T = (k - 2) * 180, w = r.chance(0.5) ? ['one-triangle-too-many', D((k - 1) * 180), `This uses ${k - 1} triangles. There are ${k} − 2 = ${k - 2} triangles.`] : ['exterior-sum', '360°', 'This is the total of the exterior angles.'];
        return { q: `What do the interior angles of ${pname(k)} add up to?`, a: D(T),
          x: [['used-n-triangles', D(k * 180), `This is ${k} × 180°. The polygon splits into ${k - 2} triangles, not ${k}.`], w],
          why: `${cap(pname(k))} splits into ${k} − 2 = ${k - 2} triangles: ${k - 2} × 180° = ${D(T)}.` };
      },
      'how-many-triangles': (r) => {
        const k = r.int(5, 12);
        return { q: `You draw lines from **one** corner of ${pname(k)} to all the other corners.\nHow many triangles does this make?`, a: String(k - 2),
          x: [['one-for-each-side', String(k), `There is not a triangle for every side. The two sides that meet at your corner do not get their own triangles.`], ['counted-the-lines', String(k - 3), `${k - 3} is the number of new lines. ${k - 3} lines cut the shape into ${k - 2} pieces.`]],
          why: `A polygon with n sides splits into n − 2 triangles: ${k} − 2 = ${k - 2}.` };
      },
      'missing-angle': (r) => {
        const S = withRight(r); if (!S) return null; const { k, T, as, x } = S;
        return { q: `What is the size of angle x in this ${PLAIN[k]}?`, a: D(x), diagram: S.diagram,
          x: [['missed-right-angle', D(x + 90), 'The small square shows a right angle. Take away 90° as well.'], ['treated-as-regular', D(T / k), `This is ${D(T)} ÷ ${k}, which only works when all the angles are equal.`]],
          why: `The total is (${k} − 2) × 180° = ${D(T)}. The angles we know add up to ${D(T - x)}, so x = ${D(T)} − ${D(T - x)} = ${D(x)}.` };
      },
      'two-equal-angles': (r) => {
        const S = withPair(r); if (!S) return null; const { k, T, as, x } = S;
        return { q: `The two angles marked x are equal.\nWhat is the size of each angle x?`, a: D(x), diagram: S.diagram,
          x: [['forgot-to-halve', D(2 * x), 'This is the two angles together. They are equal, so halve it.'], ['treated-as-regular', D(T / k), `This is ${D(T)} ÷ ${k}, which only works when all the angles are equal.`]],
          why: `The total is ${D(T)}. ${D(T)} − ${D(sum(as))} = ${D(2 * x)}, and ${D(2 * x)} ÷ 2 = ${D(x)}.` };
      },
      'sides-from-sum': (r) => {
        const k = r.int(5, 16), S = (k - 2) * 180;
        return { q: `The interior angles of a polygon add up to ${D(S)}.\nHow many sides does it have?`, a: String(k),
          x: [['forgot-to-add-2', String(k - 2), `${S} ÷ 180 = ${k - 2} is the number of triangles. The polygon has 2 more sides than that.`], ['subtracted-2', String(k - 4), `2 was taken away from the number of triangles. Add 2 instead.`]],
          why: `${S} ÷ 180 = ${k - 2} triangles. n − 2 = ${k - 2}, so n = ${k}.` };
      },
      'one-more-side': (r) => {
        const k = r.pick([4, 5, 6, 8, 9, 10, 12]), S = (k - 2) * 180, m = r.pick([1, 1, 2]);
        return { q: `The interior angles of a polygon with ${k} sides add up to ${D(S)}.\nWhat do the interior angles of a polygon with ${k + m} sides add up to?`, a: D(S + 180 * m),
          x: [['shared-by-sides', D((S / k) * (k + m)), `This is ${D(S)} ÷ ${k} × ${k + m}. The total does not grow like that.`], ['added-360', D(S + 360 * m), `Each extra side adds one more triangle, which is 180°, not 360°.`]],
          why: `Each extra side makes one more triangle: ${D(S)} + ${m === 1 ? '180°' : '2 × 180°'} = ${D(S + 180 * m)}.` };
      },
    },
    spot: {
      'used-n-triangles': (r) => {
        const k = r.int(5, 15);
        return { q: `Work out the sum of the interior angles of ${pname(k)}.`, lines: [PLAIN[k] ? maybe(r, `${cap(aPlain(k))} has ${k} sides`) : null, [`It splits into ${k} triangles`], `${k} × 180° = ${D(k * 180)}`, maybe(r, `The sum is ${D(k * 180)}`)], got: D(k * 180), a: D((k - 2) * 180),
          why: `From one corner, a polygon with ${k} sides splits into ${k} − 2 triangles, not ${k}.`, fix: [`${k} − 2 = ${k - 2} triangles`, `${k - 2} × 180° = ${D((k - 2) * 180)}`] };
      },
      'forgot-to-add-2': (r) => {
        const k = r.int(5, 16), S = (k - 2) * 180;
        return { q: `The interior angles of a polygon add up to ${D(S)}. How many sides does it have?`, lines: [maybe(r, 'Each triangle has 180°'), `${S} ÷ 180 = ${k - 2}`, maybe(r, `So it splits into ${k - 2} triangles`), [`The polygon has ${k - 2} sides`]], got: String(k - 2), a: String(k),
          why: `${k - 2} is the number of triangles. The number of sides is 2 more.`, fix: [`n − 2 = ${k - 2}`, `n = ${k}, so the polygon has ${k} sides`] };
      },
      'counted-the-lines': (r) => {
        const k = r.int(5, 12);
        return { q: `Work out the sum of the interior angles of ${pname(k)}.`, lines: [`From one corner, you can draw ${k - 3} lines to other corners`, [`So there are ${k - 3} triangles`], `${k - 3} × 180° = ${D((k - 3) * 180)}`, maybe(r, `The sum is ${D((k - 3) * 180)}`)], got: D((k - 3) * 180), a: D((k - 2) * 180),
          why: `${k - 3} lines cut the polygon into ${k - 2} triangles, one more than the number of lines.`, fix: [`${k} − 2 = ${k - 2} triangles`, `${k - 2} × 180° = ${D((k - 2) * 180)}`] };
      },
      'treated-as-regular': (r) => {
        const S = withPair(r); if (!S || S.k === 4) return null; const { k, T, as, x } = S;
        return { q: 'The two angles marked x are equal. Find the size of each angle x.', diagram: S.diagram, lines: [maybe(r, `(${k} − 2) × 180° = ${D(T)}`), [`All ${k} angles are equal, so x = ${D(T)} ÷ ${k}`], `x = ${D(T / k)}`], got: D(T / k), a: D(x),
          why: `The diagram shows angles of ${and(as.map(D))}, so the angles are not all equal.`, fix: [`${as.map(D).join(' + ')} = ${D(sum(as))}`, `${D(T)} − ${D(sum(as))} = ${D(2 * x)}`, `x = ${D(2 * x)} ÷ 2 = ${D(x)}`] };
      },
      'missed-right-angle': (r) => {
        const S = withRight(r); if (!S) return null; const { k, T, as, x } = S, known = `The angles we know add up to ${as.map(D).join(' + ')} = ${D(sum(as))}`;
        return { q: `Find angle x in this ${PLAIN[k]}.`, diagram: S.diagram, lines: [...(r.chance(0.5) ? [`Total = (${k} − 2) × 180° = ${D(T)}`, [known]] : [[known], `Total = (${k} − 2) × 180° = ${D(T)}`]), `x = ${D(T)} − ${D(sum(as))} = ${D(x + 90)}`], got: D(x + 90), a: D(x),
          why: 'The small square shows a right angle. That is another angle we know: 90°.', fix: [`${as.map(D).join(' + ')} + 90° = ${D(T - x)}`, `x = ${D(T)} − ${D(T - x)} = ${D(x)}`] };
      },
    },
  });

  /* ---------- 7.11.07 Angles in combined polygons ---------- */
  const PAIRS = [[6, 4], [5, 4], [8, 4], [6, 6], [5, 5], [3, 4], [8, 8], [10, 5], [12, 4], [5, 3], [9, 6], [10, 4], [12, 6], [6, 5], [8, 5], [8, 6], [9, 4], [10, 6]];
  const both = (a, b) => (a === b ? `two ${reg(a)}s` : `${aReg(a)} and ${aReg(b)}`);
  /** two regular polygons sharing an edge, with the gap marked. o: gap, inner (labels), join (triangle across the gap) */
  const shared = (k1, k2, o = {}) => {
    const build = (k, sg) => { const p = [[0, 0], [0, 1]]; let h = 90; for (let i = 2; i < k; i++) { h += (sg * 360) / k; const q = p[p.length - 1]; p.push([q[0] + Math.cos(rad(h)), q[1] + Math.sin(rad(h))]); } return p; };
    const A = build(k1, 1), B = build(k2, -1), w = o.join ? 76 : 64, h = o.join ? 48 : 44, T = fit([...A, ...B, [0, -0.35]], w, h, 2), P = A.map(T), Q = B.map(T), V = P[0], g0 = 90 + intr(k1), gap = 360 - intr(k1) - intr(k2);
    return { w, h, alt: `${cap(both(k1, k2))} share an edge.${o.inner ? ` Their interior angles are ${D(intr(k1))} and ${D(intr(k2))}.` : ''} ${o.join ? `The gap between them is ${D(gap)}. A line joins the ends of the gap to make a triangle, and x is one of its base angles.` : 'Angle a is the gap between them.'}`, draw: (d) => {
      d.poly(P, { fill: FILL }); d.poly(Q, { fill: FILL2 });
      const U = P[k1 - 1], W = Q[k2 - 1];
      if (o.join) { d.line(U[0], U[1], W[0], W[1]); mark(d, V, g0, gap, '', { r: 2.6 }); markAngle(d, U, V, W, 'x', { r: 5, dist: 9 }); } else mark(d, V, g0, gap, o.gap || 'a', { r: 2.8, dist: 5.6 });
      if (o.inner) { mark(d, V, 90, intr(k1), D(intr(k1)), { r: 2.6, dist: k1 === 3 ? 8 : 6.8, square: k1 === 4 }); mark(d, V, 90 - intr(k2), intr(k2), D(intr(k2)), { r: 2.6, dist: k2 === 3 ? 8 : 6.8, square: k2 === 4 }); }
    } };
  };
  const JOIN = [[6, 5], [8, 4], [10, 5], [9, 6], [8, 6], [10, 6], [8, 5], [10, 4], [9, 9], [10, 10], [10, 8]]; // gaps up to 135°, so the triangle is not too thin
  const FITS = [3, 4, 6], NOFIT = [5, 8, 9, 10, 12];
  const work = (k) => `180° − 360° ÷ ${k} = ${D(intr(k))}`;
  play('7.11.07', {
    quick: {
      'gap-angles-shown': (r) => {
        const [a, b] = r.pick(PAIRS), p = intr(a), q = intr(b), m = Math.max(p, q);
        return { q: 'Two regular polygons share an edge. Their interior angles are shown.\nWhat is the size of angle a?', a: D(360 - p - q), diagram: shared(a, b, { inner: true }),
          x: [['forgot-to-subtract', D(p + q), `This is ${D(p)} + ${D(q)}. Take it away from 360°.`], ['left-one-out', D(360 - m), `Only ${D(m)} was taken away. Take away the other interior angle as well.`]],
          why: `Angles around a point add up to 360°: 360° − ${D(p)} − ${D(q)} = ${D(360 - p - q)}.` };
      },
      'gap-angles-not-shown': (r) => {
        const [a, b] = r.pick(PAIRS), p = intr(a), q = intr(b), mix = a !== 4 ? 360 - ext(a) - q : 360 - p - ext(b), k = a !== 4 ? a : b;
        return { q: `The diagram shows ${both(a, b)}.\nWhat is the size of angle a?`, a: D(360 - p - q), diagram: shared(a, b),
          x: [['used-exterior-angle', D(mix), `The exterior angle of the ${reg(k)}, ${D(ext(k))}, was used. The angle inside the shape is the interior angle.`], ['forgot-to-subtract', D(p + q), `This is the two interior angles added together. Take them away from 360°.`]],
          why: `The interior angles are ${D(p)} and ${D(q)}. 360° − ${D(p)} − ${D(q)} = ${D(360 - p - q)}.` };
      },
      'polygon-that-fits': (r) => {
        const k = r.pick([5, 6, 8, 10, 12, 15, 18, 20, 24]), g = intr(k), e = ext(k); if (e === k) return null;
        return { q: `Shapes meet at a point and leave a gap of ${D(g)}. One more regular polygon fills the gap exactly.\nHow many sides does this polygon have?`, a: String(k),
          x: [k % 2 ? ['subtracted-2', String(k - 2), `There is no need to take away 2. 360° ÷ ${D(e)} is already the number of sides.`] : ['used-180', String(k / 2), `This is 180 ÷ ${e}. The exterior angles add up to 360°.`], ['stopped-at-exterior', String(e), `${D(e)} is the exterior angle, not the number of sides.`]],
          why: `The interior angle is ${D(g)}, so the exterior angle is 180° − ${D(g)} = ${D(e)}. Then 360° ÷ ${D(e)} = ${k}.` };
      },
      'fits-round-a-point': (r) => {
        const a = r.pick(FITS), [u, v] = r.shuffle(NOFIT), nm = (k) => cap(reg(k)) + 's', note = (k) => { const c = Math.floor(360 / intr(k)); return `Each interior angle is ${D(intr(k))}. ${c} of them make ${D(c * intr(k))}, which leaves a gap that is too small for another one.`; };
        return { q: 'Which shapes fit together exactly around a point, with no gaps?', a: nm(a), x: [['chose-' + PLAIN[u], nm(u), note(u)], ['chose-' + PLAIN[v], nm(v), note(v)]],
          why: `Each interior angle is ${D(intr(a))}, and 360° ÷ ${D(intr(a))} = ${360 / intr(a)}, a whole number.` };
      },
      'triangle-in-the-gap': (r) => {
        const [a, b] = r.pick(JOIN), g = 360 - intr(a) - intr(b);
        return { q: `The diagram shows ${both(a, b)}. The angle in the gap is ${D(g)}. A line is drawn across the gap to make a triangle.\nWhat is the size of angle x?`, a: D((180 - g) / 2), diagram: shared(a, b, { join: true }),
          x: [['forgot-to-halve', D(180 - g), 'This is the two base angles together. They are equal, so halve it.'], ['halved-the-gap', D(g / 2), `This is half of ${D(g)}. Take ${D(g)} away from 180° first.`]],
          why: `All the edges are the same length, so the triangle is isosceles: (180° − ${D(g)}) ÷ 2 = ${D((180 - g) / 2)}.` };
      },
    },
    spot: {
      'forgot-to-subtract': (r) => {
        const [a, b] = r.pick(PAIRS), p = intr(a), q = intr(b);
        return { q: `The diagram shows ${both(a, b)}. Find angle a.`, diagram: shared(a, b), lines: [a === b ? `Each interior angle is ${D(p)}` : `Interior angles: ${D(p)} and ${D(q)}`, [`Angle a = ${D(p)} + ${D(q)}`], `So a = ${D(p + q)}`], got: D(p + q), a: D(360 - p - q),
          why: `${D(p + q)} is the space filled by the two shapes. Angle a is the gap that is left.`, fix: ['Angles around a point add up to 360°', `a = 360° − ${D(p)} − ${D(q)} = ${D(360 - p - q)}`] };
      },
      'exterior-as-interior': (r) => {
        const [a, b] = r.pick(PAIRS.filter(([x, y]) => x !== y)), s = a === 4 ? [b, a] : [a, b], [k, m] = s, g = 360 - ext(k) - intr(m); if (g === 360 - intr(k) - intr(m)) return null;
        const l = r.shuffle([[`Interior angle of the ${reg(k)} = 360° ÷ ${k} = ${D(ext(k))}`], `Interior angle of the ${reg(m)} = ${D(intr(m))}`]);
        return { q: `The diagram shows ${both(a, b)}. Find angle a.`, diagram: shared(a, b), lines: [...l, `a = 360° − ${D(ext(k))} − ${D(intr(m))}`, `a = ${D(g)}`], got: D(g), a: D(360 - intr(k) - intr(m)),
          why: `360° ÷ ${k} gives the exterior angle of the ${reg(k)}. Take it away from 180° to get the interior angle.`, fix: [`Interior angle of the ${reg(k)} = 180° − ${D(ext(k))} = ${D(intr(k))}`, `a = 360° − ${D(intr(k))} − ${D(intr(m))} = ${D(360 - intr(k) - intr(m))}`] };
      },
      'left-one-out': (r) => {
        const [a, b] = r.pick(PAIRS), p = intr(a), q = intr(b), m = Math.max(p, q);
        return { q: 'Two regular polygons share an edge. Their interior angles are shown. Find angle a.', diagram: shared(a, b, { inner: true }), lines: [maybe(r, 'Angles around a point add up to 360°'), [`Angle a and the ${D(m)} angle add up to 360°`], `a = 360° − ${D(m)} = ${D(360 - m)}`], got: D(360 - m), a: D(360 - p - q),
          why: `Three angles meet at the point. The other shape has an angle of ${D(p + q - m)} there too.`, fix: [`a = 360° − ${D(p)} − ${D(q)}`, `a = ${D(360 - p - q)}`] };
      },
      'sides-from-180': (r) => {
        const k = r.pick([6, 8, 10, 12, 18, 20, 24, 30]), g = intr(k), e = ext(k);
        return { q: `Shapes meet at a point and leave a gap of ${D(g)}. One more regular polygon fills the gap exactly. How many sides does it have?`, lines: [`The interior angle is ${D(g)}`, `Exterior angle = 180° − ${D(g)} = ${D(e)}`, [`Number of sides = 180° ÷ ${D(e)}`], `180 ÷ ${e} = ${k / 2} sides`], got: String(k / 2), a: String(k),
          why: 'The exterior angles of a polygon add up to 360°, not 180°.', fix: [`Number of sides = 360° ÷ ${D(e)}`, `360 ÷ ${e} = ${k} sides`] };
      },
      'forgot-to-halve': (r) => {
        const [a, b] = r.pick(JOIN), g = 360 - intr(a) - intr(b);
        return { q: `The diagram shows ${both(a, b)}. The angle in the gap is ${D(g)}. A line is drawn across the gap to make a triangle. Find angle x.`, diagram: shared(a, b, { join: true }), lines: [maybe(r, 'Angles in a triangle add up to 180°'), `180° − ${D(g)} = ${D(180 - g)}`, [`So x = ${D(180 - g)}`]], got: D(180 - g), a: D((180 - g) / 2),
          why: `${D(180 - g)} is the two base angles together. The triangle is isosceles, so they are equal.`, fix: ['The triangle is isosceles, so the base angles are equal', `x = ${D(180 - g)} ÷ 2 = ${D((180 - g) / 2)}`] };
      },
    },
  });
})();
