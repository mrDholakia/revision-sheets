/* Unstuck. Copyright (c) 2026 Mr Dholakia. All rights reserved. See LICENSE. */
/* Practice papers, 13+ scholarship Paper 2: slots B07 to B10. */
(function () {
  const RS = window.RS, F = RS.fmt, { SHADE } = RS.PK, M = F.MINUS;
  const GREEN = [20, 110, 60], RT3 = Math.sqrt(3);
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i), sum = (l) => l.reduce((a, b) => a + b, 0);
  const until = (make) => { for (let i = 0; i < 20000; i++) { const v = make(); if (v) return v; } throw new Error('no version found'); };
  /** every fact is worked out a second way: a full search or real coordinates */
  const must = (ok, what) => { if (!ok) throw new Error('check failed: ' + what); };
  const near = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
  const names = (r, n) => { const s = new Set(); while (s.size < n) s.add(r.name()); return [...s]; };
  const WORD = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  const list = (l) => (l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1]);
  const pairsOf = (N) => range(1, Math.floor(Math.sqrt(N))).filter((i) => N % i === 0).map((i) => [i, N / i]);
  const prime = (n) => n > 1 && pairsOf(n).length === 1;
  const perms = (l) => (l.length < 2 ? [l] : l.flatMap((x, i) => perms([...l.slice(0, i), ...l.slice(i + 1)]).map((p) => [x, ...p])));
  const fact = (n) => (n < 2 ? 1 : n * fact(n - 1)), big = (n) => F.n(n, { sep: n >= 10000 });
  const arcPts = (x, y, R, a0, a1, n = 60) => range(0, n).map((i) => { const t = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [x + R * Math.cos(t), y + R * Math.sin(t)]; });
  /** length and area of a closed outline */
  const measure = (P) => { let l = 0, a = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; l += Math.hypot(q[0] - p[0], q[1] - p[1]); a += p[0] * q[1] - q[0] * p[1]; }); return { length: l, area: Math.abs(a / 2) }; };

  /* ---------- B07 Circles and exact lengths ---------- */
  /** a tight band round circles of radius 1. C: the corners of the shape made by the outside centres, anticlockwise, y up */
  const band = (C, n) => { const turn = [], pts = C.flatMap((p, i) => {
    const A = C[(i + C.length - 1) % C.length], B = C[(i + 1) % C.length], out = (u, v) => Math.atan2(-(v[0] - u[0]), v[1] - u[1]) * 180 / Math.PI;
    const a = out(A, p), t = (((out(p, B) - a) % 360) + 360) % 360; turn.push(t); return arcPts(...p, 1, a, a + t, n);
  }); return { pts, turn }; };

  RS.paperQ('B07', 'band-round-pipes', (r) => {
    const h = RT3, k = r.int(1, 4), R = r.int(2, 9), m = k + 2;
    const all = [null, [[0, 0], [2, 0], [1, h]], [[0, 0], [2, 0], [3, h], [1, h]], [[0, 0], [2, 0], [4, 0], [3, h], [1, h]], [[0, 0], [2, 0], [4, 0], [3, h], [1, h], [2, 2 * h]]][k];
    const C = [null, all, all, [[0, 0], [4, 0], [3, h], [1, h]], [[0, 0], [4, 0], [2, 2 * h]]][k], b = band(C, 400), two = [[0, 0], [2, 0]], b2 = band(two, 400);
    const shape = ['', 'an equilateral triangle', 'a rhombus', 'a trapezium', 'a large equilateral triangle'][k], n = C.length;
    const len2 = measure(b2.pts).length, z = measure(b.pts);
    must(near(len2, 4 + 2 * Math.PI, 1e-4) && near(z.length, 2 * m + 2 * Math.PI, 1e-4) && near(z.area, k * RT3 + 2 * m + Math.PI, 1e-4) && near(sum(b.turn), 360), 'band');
    for (const p of all) must(all.some((q) => near(Math.hypot(p[0] - q[0], p[1] - q[1]), 2)) && all.every((q) => p === q || Math.hypot(p[0] - q[0], p[1] - q[1]) > 2 - 1e-9), 'pipes touch');
    const s = 7, top = Math.max(...C.map((p) => p[1])), H = (top + 2) * s, draw = (d, cs, corners, x0, green) => {
      const X = (p) => [x0 + (p[0] + 1) * s, H - (p[1] + 1) * s + 1];
      for (const c of cs) { d.circle(...X(c), s, { fill: SHADE, w: 0.25 }); d.circle(...X(c), 0.35, { fill: [30, 38, 50], w: 0.1 }); }
      d.poly(band(corners, 40).pts.map(X), { w: 0.75 });
      if (green) corners.forEach((p, i) => { const q = corners[(i + 1) % corners.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[1] - p[1]) / l, -(q[0] - p[0]) / l]; for (const e of [p, q]) d.line(...X(e), ...X([e[0] + u[0], e[1] + u[1]]), { color: GREEN, w: 0.3 }); d.line(...X(p), ...X(q), { color: GREEN, w: 0.3 }); });
    };
    const wide = (Math.max(...C.map((p) => p[0])) + 2) * s, dia = { w: 28 + 26 + wide + 2, h: H + 8, draw(d) { draw(d, two, two, 1); draw(d, all, C, 55); d.text('Band 1', 15, H + 5, { size: 9 }); d.text('Band 2', 55 + wide / 2, H + 5, { size: 9 }); } };
    const tri = k * R * R, rect = 2 * m * R * R, sq = R * R, area = `${F.term(tri, '√3')} + ${rect} + ${F.term(sq, 'π')}`;
    return { q: `Pipes of radius ${R} cm are held together by tight bands. The picture shows the ends of the pipes. Pipes next to each other touch.\nBand 1 goes round 2 pipes. Band 2 goes round ${all.length} pipes.`, diagram: dia, parts: [
      { t: ['6.11.06'], solo: true, s: ['S.12.01', 'S.12.03'], q: 'Work out the exact length of Band 1.', marks: 2, unit: 'cm', space: 24, a: `(${4 * R} + ${2 * R}π) cm`, w: [['M1', `Each straight piece is as long as the distance between the centres: 2 × ${R} = ${2 * R} cm`], ['A1', `2 straight pieces and 2 semicircles: 2 × ${2 * R} + 2 × π × ${R} = ${4 * R} + ${2 * R}π`]] },
      { t: ['7.11.02', '7.11.06'], solo: true, s: ['S.12.07', 'S.16.06'], q: 'The band is curved where it lies on a pipe. Explain why the curved pieces of Band 2, put together, make exactly one full circle.', marks: 2, space: 38, line: false,
        a: `The angles of the curved pieces add up to 360°`, w: [['M1', `Join the centres of the corner pipes to make ${shape}. At each corner the radii to the ends of the curved piece are at right angles to the band, so the angle of the curved piece is 360° ${M} 90° ${M} 90° ${M} (angle of the shape) = 180° ${M} (angle of the shape)`],
          ['A1', `For ${n} corners the total is ${n} × 180° ${M} ${(n - 2) * 180}° = 360°. All the pipes have the same radius, so this is one full circle`]],
        note: `The angles of the curved pieces are ${list(b.turn.map((t) => Math.round(t) + '°'))}. Finding these with reasons and adding them earns both marks. Also accept: the band only changes direction on the curved pieces, it turns through 360° in one trip round, and it turns by the same angle as the curved piece has at its centre. “It goes all the way round” alone earns no marks.`,
        ad: { w: wide + 2, h: H + 2, draw(d) { draw(d, all, C, 1, true); } } },
      { t: ['7.07.03'], needs: [1], solo: true, s: ['S.12.01'], q: 'Work out the exact length of Band 2.', marks: 1, unit: 'cm', space: 14, a: `(${2 * m * R} + ${2 * R}π) cm`, w: [['B1', `Altogether the straight pieces are as long as the sides of ${shape} joining the centres. That is ${m} gaps of ${2 * R} cm: ${m} × ${2 * R} = ${2 * m * R} cm. The curved pieces add up to 2 × π × ${R} = ${2 * R}π cm`]] },
      { t: ['7.07.03'], needs: [1], solo: true, s: ['S.11.04', 'S.12.02'], q: `Work out the exact area of the whole region inside Band 2, including the ends of the pipes. ${k === 1 ? 'Hint: join the centres.' : 'Hint: join the centres to make equilateral triangles.'}`, marks: 3, unit: 'cm^2', space: 46, a: `(${area}) cm^2`, w: [
        ['M1', `Equilateral triangle with sides of ${2 * R} cm: height = √(${2 * R}^2 ${M} ${R}^2) = √${3 * R * R} = ${R}√3, so area = {1|2} × ${2 * R} × ${R}√3 = ${F.term(R * R, '√3')}${k > 1 ? `. The centres make ${k} of these: ${F.term(tri, '√3')}` : ''}`],
        ['M1', `Rectangles of width ${R} cm along the sides of the shape, with total length ${2 * m * R} cm: ${2 * m * R} × ${R} = ${rect}`], ['A1', `The parts of circles at the corners make one full circle: π × ${R}^2 = ${sq}π. Total = ${area}`]], note: 'Accept the three terms in any order.' },
    ] };
  });

  RS.paperQ('B07', 'goat-and-shed', (r) => {
    const v = until(() => { const a = 2 * r.int(2, 6), x = r.int(a + 1, 15), L1 = 2 * r.int(1, a / 2 - 1), L2 = 2 * r.int(a / 2 + 1, 8); return x !== L2 && x - a !== L1 && { a, x, L1, L2, b: Math.max(x, L2) + r.int(1, 3) }; });
    const { a, x, L1, L2, b } = v, p = a / 2, area = (L) => (L <= a ? 0.75 * L * L : 0.75 * L * L + 0.25 * (L - a) ** 2), K = area(x), K2 = area(L2), C = x * (x - p);
    must(Number.isInteger(K) && K === x * x - p * x + p * p && range(1, b - 1).filter((n) => area(n) === K).join() === String(x) && L1 < a && L2 > a && L2 < b && C === K - p * p && x > p, 'goat');
    const s = Math.min(44 / b, 24 / a), pic = (d, x0, y0, s) => { // A is the bottom left corner of the shed
      d.poly([[x0, y0], [x0 + b * s, y0], [x0 + b * s, y0 - a * s], [x0, y0 - a * s]], { fill: SHADE, w: 0.5 });
      d.text('Shed', x0 + b * s / 2, y0 - a * s / 2, { size: 9 }); };
    const dia = { w: b * s + 44, h: a * s + 19, draw(d) {
      const x0 = 34, y0 = a * s + 6; pic(d, x0, y0, s);
      d.text('A', x0 + 2.4, y0 + 3, { size: 9, bold: true }); d.text('B', x0, y0 - a * s - 3, { size: 9, bold: true }); d.text('D', x0 + b * s + 3, y0 + 2, { size: 9, bold: true });
      d.text(`${a} m`, x0 - 2, y0 - a * s / 2, { size: 9, align: 'right' }); d.text(`${b} m`, x0 + b * s / 2, y0 + 3.4, { size: 9 });
      d.poly([[x0, y0], [x0 - 5, y0 + 4], [x0 - 11, y0 + 3.5], [x0 - 16, y0 + 8]], { open: true, w: 0.35 }); d.circle(x0 - 16, y0 + 8, 0.9, { fill: [30, 38, 50] }); d.text('goat', x0 - 18.5, y0 + 8, { size: 9, align: 'right' });
    } };
    const z = Math.min(1.9, 25 / L2), adia = { w: (L2 + b) * z + 8, h: (2 * L2) * z + 6, draw(d) {
      const x0 = L2 * z + 2, y0 = L2 * z + 2; // A
      d.poly([[x0, y0], ...arcPts(x0, y0, L2 * z, 0, 270)], { color: GREEN, w: 0.4 }); d.poly([[x0, y0 - a * z], ...arcPts(x0, y0 - a * z, (L2 - a) * z, 270, 360)], { color: GREEN, w: 0.4 });
      pic(d, x0, y0, z); d.text('A', x0 - 2, y0 + 2.4, { size: 9 }); d.text('B', x0 - 2.6, y0 - a * z, { size: 9 });
    } };
    const f = (n) => F.term(n, 'π'), mid = F.expr([[1, 'x^2'], [-p, 'x'], [p * p, '']]);
    return { q: `A goat is tied by a rope to the corner A of a rectangular shed. The shed is ${a} m by ${b} m. There is flat grass all round it. The goat cannot go into the shed, but the rope can bend round the corners.`, diagram: dia, parts: [
      { t: ['7.07.02'], solo: true, s: ['S.12.04', 'S.12.01'], q: `The rope is ${L1} m long. Work out the exact area of grass that the goat can reach.`, marks: 2, unit: 'm^2', space: 24, a: `${f(area(L1))} m^2`, w: [['M1', `The shed takes up 90° at A, so the goat can reach {3|4} of a circle: {3|4} × π × ${L1}^2`], ['A1', `= ${f(area(L1))}`]] },
      { t: ['7.07.02', '7.07.03'], solo: true, s: ['S.12.04', 'S.12.01'], q: `The rope is changed for one that is ${L2} m long. Work out the exact area of grass that the goat can reach now.`, marks: 2, unit: 'm^2', space: 32, a: `${f(K2)} m^2`, w: [['M1', `{3|4} of a circle of radius ${L2} m, and then the rope bends round B with ${L2} ${M} ${a} = ${L2 - a} m left, which gives {1|4} of a circle of radius ${L2 - a} m`], ['A1', `{3|4} × π × ${L2}^2 + {1|4} × π × ${L2 - a}^2 = ${f(0.75 * L2 * L2)} + ${f(0.25 * (L2 - a) ** 2)} = ${f(K2)}`]] },
      { t: ['8.07.03'], needs: [1], solo: true, s: ['S.12.04', 'S.01.01'], q: `The rope is now x m long, where x is more than ${a} but less than ${b}. Show that the area of grass the goat can reach is π(${mid}) m^2.`, marks: 2, space: 34, line: false, a: `Area = π(${mid})`, w: [['M1', `Area = {3|4}πx^2 + {1|4}π(x ${M} ${a})^2`], ['A1', `= {3|4}πx^2 + {1|4}π(x^2 ${M} ${2 * a}x + ${a * a}) = π(${mid})`]], note: 'The second line must be seen for the A mark, because the answer is given. The picture shows the region.', ad: adia },
      { t: ['8.07.02'], needs: [2], solo: true, s: ['S.03.01', 'S.03.03'], q: `The goat can reach exactly ${K}π m^2 of grass, and x is still between ${a} and ${b}. Work out the length of the rope.`, marks: 2, unit: 'm', space: 34, a: `${x} m`, w: [['M1', `${mid} = ${K}, so ${F.expr([[1, 'x^2'], [-p, 'x'], [-C, '']])} = 0`], ['A1', `(x ${M} ${x})(x + ${x - p}) = 0, so x = ${x} or x = ${M}${x - p}. x is a length, so x = ${x}`]], note: `The A mark needs only ${x} m, not the negative value.` },
    ] };
  });

  RS.paperQ('B07', 'discs-on-a-shelf', (r) => {
    const [T, k] = r.pick([[[3, 6], 1], [[3, 6], 2], [[3, 6], 3], [[3, 6], 5], [[6, 12], 1], [[10, 15], 1]]), [p, q] = r.chance(0.5) ? T : T.slice().reverse(), g = p * q / (p + q), R = k * p * p, S = k * q * q, t = k * g * g, unit = 'mm', findEnd = r.chance(0.5);
    const [A, B] = r.pick([[4, 1], [9, 4], [16, 9], [8, 2], [18, 8], [12, 3], [27, 12], [20, 5], [45, 20], [25, 9], [36, 16], [32, 18], [40, 10], [50, 18]]), D = 2 * Math.sqrt(A * B);
    must(Number.isInteger(g) && near(D, Math.round(D)) && near(Math.hypot(D, A - B), A + B), 'two discs');
    const xs = 2 * k * p * g, xq = 2 * k * p * q; must(near(Math.hypot(xs, R - t), R + t) && near(Math.hypot(xq - xs, S - t), S + t) && near(Math.hypot(xq, R - S), R + S), 'three discs');
    must((findEnd ? range(1, 1000).filter((z) => near(Math.sqrt(R * t) + Math.sqrt(z * t), Math.sqrt(R * z))).join() === String(S) : range(1, 1000).filter((z) => near(Math.sqrt(R * z) + Math.sqrt(S * z), Math.sqrt(R * S))).join() === String(t)), 'one radius');
    const row = (C, size, extra) => { const lo = Math.min(...C.map((c) => c[0] - c[1])), hi = Math.max(...C.map((c) => c[0] + c[1])), k = size / Math.max(...C.map((c) => 2 * c[1])), w = (hi - lo) * k + 12, y = size + 2, X = (x) => 6 + (x - lo) * k; return { w, h: size + 9, draw(d) {
      for (const [x, z, name] of C) { d.circle(X(x), y - z * k, z * k, { fill: SHADE, w: 0.4 }); d.text(name, X(x), y + 4, { size: 9 }); d.line(X(x), y, X(x), y + 1.4, { w: 0.3 }); }
      d.line(0, y, w, y, { w: 0.6 }); if (extra) extra(d, X, (v) => y - v * k); } }; };
    const dia = row([[0, A, 'P'], [D, B, 'Q']], 30, (d, X, Y) => { for (const [x, z] of [[0, A], [D, B]]) d.circle(X(x), Y(z), 0.45, { fill: [30, 38, 50], w: 0.1 }); });
    const help = row([[0, A, 'P'], [D, B, 'Q']], 30, (d, X, Y) => { const o = { color: GREEN, w: 0.35 }; d.line(X(0), Y(A), X(D), Y(B), o); d.line(X(0), Y(A), X(0), Y(0), o); d.line(X(D), Y(B), X(D), Y(0), o); d.line(X(0), Y(B), X(D), Y(B), Object.assign({ dash: true }, o)); d.rightAngle(X(0), Y(B), 0, 90, 1.8); });
    const three = row([[0, R, 'P'], [xs, t, 'S'], [xq, S, 'Q']], 32);
    const rt = (v) => (k > 1 ? `√(${k}${v})` : `√${v}`); // √(18x) = 3√(2x)
    const last = findEnd ? { q: `Two discs touch each other and stand on the shelf at P and Q. The disc at P has radius ${R} ${unit}. A small disc of radius ${t} ${unit} just fits in the gap between them. It touches both discs, and it touches the shelf at S. Use part (b) three times to work out the radius of the disc at Q.`, a: `${S} ${unit}`, w: [['M1', `Let the radius be x. PS + SQ = PQ, so 2√(${R} × ${t}) + 2√(${t}x) = 2√(${R}x)`], ['M1', `${k * p * g} + ${F.term(g, rt('x'))} = ${p}${rt('x')}, so ${k * p * g} = ${F.term(p - g, rt('x'))}`], ['A1', `${p - g === 1 ? '' : `${rt('x')} = ${k * q}, so `}${k > 1 ? `${k}x = ${k * q}^2 = ${k * k * q * q} and x = ${S}` : `x = ${q}^2 = ${S}`}`]] }
      : { q: `Two discs of radius ${R} ${unit} and ${S} ${unit} touch each other and stand on the shelf at P and Q. A small disc just fits in the gap between them. It touches both discs, and it touches the shelf at S. Use part (b) three times to work out the radius of the small disc.`, a: `${t} ${unit}`, w: [['M1', `Let the radius be t. PS + SQ = PQ, so 2√(${R}t) + 2√(${S}t) = 2√(${R} × ${S})`], ['M1', `${p}${rt('t')} + ${q}${rt('t')} = ${k * p * q}, so ${p + q}${rt('t')} = ${k * p * q}`], ['A1', `${rt('t')} = ${k * p * q} ÷ ${p + q} = ${k * g}, so ${k > 1 ? `${k}t = ${k * g}^2 = ${k * k * g * g} and t = ${t}` : `t = ${g}^2 = ${t}`}`]] };
    return { q: 'Round discs stand upright on a flat shelf. Each disc touches the one next to it.', parts: [
      { diagram: dia, t: ['8.03.04'], solo: true, s: ['S.12.03', 'S.12.07'], q: `Two discs have radius ${A} mm and ${B} mm. They touch the shelf at P and Q. Work out the length of PQ. Hint: join the centres and make a right-angled triangle.`, marks: 3, unit, space: 36, a: `${D} mm`, w: [['M1', `The line joining the centres goes through the point where the discs touch, so it is ${A} + ${B} = ${A + B} mm long`], ['M1', `One centre is ${A} ${M} ${B} = ${A - B} mm higher than the other, so PQ^2 = ${A + B}^2 ${M} ${A - B}^2`], ['A1', `= ${(A + B) ** 2} ${M} ${(A - B) ** 2} = ${D * D}, so PQ = ${D} mm`]] },
      { t: ['8.03.04', '8.07.03'], needs: [0], solo: true, s: ['S.12.03', 'S.11.01'], q: 'Two touching discs have radius R and r, where R is greater than r. They touch the shelf at P and Q. Prove that PQ = 2√(Rr).', marks: 2, space: 34, line: false, a: 'PQ^2 = 4Rr, so PQ = 2√(Rr)', w: [['M1', `The centres are R + r apart, because the line joining them goes through the point where the discs touch. One centre is R ${M} r higher than the other. By Pythagoras, PQ^2 = (R + r)^2 ${M} (R ${M} r)^2`], ['A1', `= (R^2 + 2Rr + r^2) ${M} (R^2 ${M} 2Rr + r^2) = 4Rr, so PQ = √(4Rr) = 2√(Rr)`]], note: 'The right-angled triangle must be described or drawn for the M mark. Checking the formula with numbers earns no marks. The difference of two squares, 2R × 2r = 4Rr, is just as good.', ad: help },
      Object.assign({ diagram: three, t: ['8.03.04'], needs: [1], solo: true, s: ['S.12.03', 'S.16.06'], marks: 3, unit, space: 42 }, last),
    ] };
  });

  /* ---------- B08 Whole-number solutions ---------- */
  RS.paperQ('B08', 'boxes-of-tiles', (r) => {
    const [a, b] = r.pick([[3, 5], [3, 7], [3, 8], [4, 5], [4, 7], [4, 9], [5, 6], [5, 7], [5, 8], [3, 10], [3, 11], [4, 11]]), ways = (N) => range(0, Math.floor(N / b)).filter((y) => (N - b * y) % a === 0).map((y) => [(N - b * y) / a, y]);
    const N = until(() => { const N = r.int(3 * a * b - 20, 3 * a * b + 25), w = ways(N); return N % 10 && w.length === 3 && w.every(([x, y]) => x && y) && N; }), W = ways(N), G = a * b - a - b;
    let brute = []; for (let x = 0; x <= N; x++) for (let y = 0; y <= N; y++) if (a * x + b * y === N) brute.push(x + ',' + y);
    must(brute.sort().join(';') === W.map((w) => w.join()).sort().join(';') && !ways(G).length && range(G + 1, 400).every((n) => ways(n).length), 'tiles');
    const [name, two] = names(r, 2), [p, q] = r.pick([[6, 9], [6, 15], [9, 12], [9, 15], [10, 15], [14, 21], [12, 21], [15, 20], [6, 21], [10, 25]]), g = F.gcd(p, q), T = until(() => { const T = r.int(80, 220); return T % g && (g !== 3 || T % 9) && T; });
    const show = (n) => { const [x, y] = ways(n)[0]; return `${n} = ${[x && `${x} × ${a}`, y && `${y} × ${b}`].filter(Boolean).join(' + ')}`; }, runs = range(G + 1, G + a), first = W[0][1];
    return { q: `A shop sells tiles in small boxes of ${a} and large boxes of ${b}. Boxes cannot be opened. You may buy just one size of box, or a mixture.`, parts: [
      { t: ['6.08.04'], solo: true, s: ['S.05.05'], q: `${name} buys exactly ${N} tiles. Find **all** the ways this can be done. Show how you know there are no more.`, marks: 3, space: 52, line: false, a: W.map(([x, y]) => `${x} small and ${y} large`).join('; '), w: [
        ['M1', `${a}x + ${b}y = ${N}, so ${N} ${M} ${b}y must be a multiple of ${a}. Try y = 0, 1, 2, ... in order. The first that works is y = ${first}: ${N} ${M} ${b * first} = ${N - b * first} = ${a} × ${W[0][0]}`],
        ['A1', `${W.map(([x, y]) => `x = ${x}, y = ${y}`).join(';  ')}`], ['B1', `y can only go up in steps of ${a}, because ${a} and ${b} have no common factor. The next value, y = ${W[2][1] + a}, needs ${b * (W[2][1] + a)} tiles, which is more than ${N}`]], note: `The A mark needs all three ways and no wrong ones. The B mark is for a clear reason: either the steps of ${a}, or a full list of y from 0 to ${Math.floor(N / b)} with each one checked. Also accept the same argument with small boxes, where x goes up in steps of ${b}.` },
      { t: ['5.02.09'], solo: true, s: ['S.05.05', 'S.16.03'], q: `${two} goes to another shop, where the boxes hold ${p} tiles or ${q} tiles. Explain why ${two} cannot buy exactly ${T} tiles there.`, marks: 1, space: 18, line: false, a: `Every total is a multiple of ${g}, but ${T} is not`, w: [['B1', `${p} and ${q} are both multiples of ${g}, so any total is a multiple of ${g}. ${T} is not a multiple of ${g}`]] },
      { pre: `Now go back to the first shop, with boxes of ${a} and ${b}.`, t: ['5.02.09'], solo: true, s: ['S.05.05', 'S.16.03'], q: `Show that it is impossible to buy exactly ${G} tiles.`, marks: 1, space: 22, line: false, a: `No number of large boxes leaves a multiple of ${a}`, w: [['B1', `${range(0, Math.floor(G / b)).map((y) => (y ? `${G} ${M} ${b * y} = ${G - b * y}` : String(G))).join(', ')}. ${Math.floor(G / b) ? 'None of these is' : 'This is not'} a multiple of ${a}`]], note: 'Every possible number of large boxes, including 0, must be covered.' },
      { t: ['5.02.09'], needs: [2], solo: true, s: ['S.05.05', 'S.16.03'], q: `Show that ${list(runs)} can each be made. Then explain why **every** whole number of tiles greater than ${G} can be bought.`, marks: 3, space: 44, line: false, a: `The ${WORD[a]} totals can be made, and adding small boxes gives every larger total`, w: [
        ['M1', `At least two of: ${runs.map(show).join(',  ')}`], ['A1', `All ${WORD[a]} shown`], ['A1', `These are ${WORD[a]} numbers in a row. Adding a small box adds ${a}, so it gives the next ${WORD[a]} numbers in a row, and so on for ever. No number is missed`]], note: 'Trying a few larger numbers is not enough for the last mark. It needs the idea of adding boxes again and again.' },
    ] };
  });

  RS.paperQ('B08', 'area-and-perimeter', (r) => {
    const v = until(() => { const p = r.int(1, 3), n = 2 * p, c = r.int(2, 20), K = n * n + c, P = pairsOf(K), e = r.int(1, 13), Q = n * n + e; return P.length > 1 && P.length < 5 && prime(Q) && { p, n, c, K, P, e, Q }; });
    const { p, n, c, K, P, e, Q } = v, sides = P.map(([i, j]) => [i + n, j + n]), find = (c) => { const o = []; for (let x = 1; x <= 60; x++) for (let y = x; y <= 3000; y++) if (x * y === n * (x + y) + c) o.push(x + ',' + y); return o.join(';'); };
    must(find(c) === sides.map((s) => s.join()).join(';') && find(e) === `${n + 1},${n + Q}`, 'rectangles');
    const says = (c) => `${c} more than ${p === 1 ? '' : p === 2 ? 'twice ' : 'three times '}the number of centimetres in its perimeter`;
    return { q: `A rectangle is x cm by y cm, where x and y are positive whole numbers. (A square is a special rectangle.)\nThe number of square centimetres in its area is ${says(c)}.`, parts: [
      { t: ['7.12.03'], solo: true, s: ['S.01.01'], q: `Expand (x ${M} ${n})(y ${M} ${n}).`, marks: 1, a: `xy ${M} ${n}x ${M} ${n}y + ${n * n}`, w: [['B1', `xy ${M} ${n}x ${M} ${n}y + ${n * n}`]] },
      { t: ['8.07.03'], needs: [0], solo: true, s: ['S.05.05', 'S.16.06'], q: `Show that (x ${M} ${n})(y ${M} ${n}) = ${K}.`, marks: 2, space: 36, line: false, a: `(x ${M} ${n})(y ${M} ${n}) = ${c} + ${n * n} = ${K}`, w: [['M1', `The perimeter is 2x + 2y, so xy = ${p === 1 ? '2x + 2y' : `${p}(2x + 2y)`} + ${c}, and xy ${M} ${n}x ${M} ${n}y = ${c}`], ['A1', `Add ${n * n} to both sides: xy ${M} ${n}x ${M} ${n}y + ${n * n} = ${K}, so (x ${M} ${n})(y ${M} ${n}) = ${K}`]] },
      { t: ['5.02.10'], needs: [1], solo: true, s: ['S.05.05'], q: 'Find the sides of **all** the possible rectangles. Explain why there are no others.', marks: 3, space: 52, line: false, a: sides.map(([x, y]) => `${x} cm by ${y} cm`).join('; '), w: [
        ['M1', `The brackets are whole numbers that multiply to ${K}: ${P.map(([i, j]) => `${i} × ${j}`).join(', ')}`], ['A1', `Add ${n} to each: ${sides.map(([x, y]) => `${x} by ${y}`).join(', ')}`],
        ['B1', `The brackets cannot both be negative. x and y are at least 1, so each bracket is at least ${M}${n - 1}, and the product would be at most ${(n - 1) ** 2}, not ${K}`]], note: 'The A mark needs every rectangle and no wrong ones. The same rectangle the other way round is not a new one. The B mark is for dealing with negative brackets.' },
      { t: ['5.08.02'], needs: [1, 2], solo: true, s: ['S.05.05', 'S.16.06'], q: `For a different rectangle with whole-number sides, the number of square centimetres in its area is ${says(e)}. Show that there is only one possible rectangle, and find its sides.`, marks: 2, space: 40, line: false, a: `${n + 1} cm by ${n + Q} cm`, w: [['M1', `In the same way, (x ${M} ${n})(y ${M} ${n}) = ${e} + ${n * n} = ${Q}`], ['A1', `${Q} is prime, so the only factor pair is 1 × ${Q}. As in part (c), the brackets cannot both be negative. The only rectangle is ${n + 1} cm by ${n + Q} cm`]], note: `The A mark needs the reason that ${Q} is prime, or that its only factors are 1 and ${Q}. The sentence about negative brackets is not needed for the mark here.` },
    ] };
  });

  RS.paperQ('B08', 'two-squares-apart', (r) => {
    const P = r.pick([11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47]), N = r.pick([24, 32, 40, 48, 56, 60, 72, 80, 84, 88, 104, 112, 120, 132, 140].filter((n) => [2, 3].includes(pairsOf(n).filter(([i, j]) => i % 2 === j % 2).length))), Q = 4 * r.int(8, 60) + 2;
    const solve = (T) => { const o = []; for (let x = 1; x <= T; x++) for (let y = 1; y < x; y++) if (x * x - y * y === T) o.push(x + ',' + y); return o; };
    const all = pairsOf(N), good = all.filter(([i, j]) => i % 2 === j % 2), bad = all.filter(([i, j]) => i % 2 !== j % 2), S = good.map(([i, j]) => [(i + j) / 2, (j - i) / 2]);
    must(solve(P).join(';') === `${(P + 1) / 2},${(P - 1) / 2}` && solve(N).sort().join(';') === S.map((s) => s.join()).sort().join(';') && !solve(Q).length, 'two squares');
    const pr = ([x, y]) => `x = ${x}, y = ${y}`;
    return { q: 'In this question x and y are positive whole numbers, and x is greater than y.', parts: [
      { t: ['5.08.02'], solo: true, s: ['S.01.03', 'S.05.05'], q: `x^2 ${M} y^2 = ${P}. Factorise the left side. Use this to find x and y, and explain why there is only one answer.`, marks: 2, space: 40, line: false, a: pr([(P + 1) / 2, (P - 1) / 2]), w: [['M1', `(x + y)(x ${M} y) = ${P}, and ${P} is prime, so its only factor pair is ${P} × 1`], ['A1', `x + y is the larger, so x + y = ${P} and x ${M} y = 1. Adding, 2x = ${P + 1}, so x = ${(P + 1) / 2} and y = ${(P - 1) / 2}`]], note: 'The values without a reason why they are the only ones earn 1 mark.' },
      { t: ['8.07.04'], solo: true, s: ['S.16.01'], q: `Explain why the numbers x + y and x ${M} y must be both even or both odd.`, marks: 2, space: 34, line: false, a: `They differ by 2y, which is even`, w: [['M1', `(x + y) ${M} (x ${M} y) = 2y`], ['A1', `2y is even, and two whole numbers that differ by an even number are both even or both odd`]], note: 'Also accept all the cases: x and y both even or both odd gives an even sum and difference; one of each gives an odd sum and difference. Examples with numbers earn no marks.' },
      { t: ['5.02.10', '8.04.01'], needs: [0, 1], solo: true, s: ['S.05.05', 'S.16.06'], q: `Find **all** the pairs of values of x and y for which x^2 ${M} y^2 = ${N}.`, marks: 2, space: 46, line: false, a: S.map(pr).join('; '), w: [['M1', `(x + y)(x ${M} y) = ${N}. The factors must be both even or both odd: ${good.map(([i, j]) => `${j} × ${i}`).join(', ')}${bad.length ? ` (not ${bad.map(([i, j]) => `${j} × ${i}`).join(', ')})` : ''}`], ['A1', S.map(([x, y], i) => `x + y = ${good[i][1]}, x ${M} y = ${good[i][0]}: x = ${x}, y = ${y}`).join('\n')]], note: 'The A mark needs every pair and no wrong ones.' },
      { t: ['8.07.04'], needs: [1], solo: true, s: ['S.16.03', 'S.05.05'], q: `Prove that x^2 ${M} y^2 can never be equal to ${Q}.`, marks: 2, space: 40, line: false, a: `${Q} is not odd and not a multiple of 4, so it is impossible`, w: [['M1', `If x + y and x ${M} y are both odd, then x^2 ${M} y^2 is odd × odd, which is odd. ${Q} is even`], ['A1', `If they are both even, then x^2 ${M} y^2 is a multiple of 2 × 2 = 4. ${Q} = 4 × ${(Q - 2) / 4} + 2 is not a multiple of 4. By part (b) there are no other cases, so it is impossible`]], note: `Both cases are needed for 2 marks. Also accept a full list of the factor pairs of ${Q} (${pairsOf(Q).map(([i, j]) => `${i} × ${j}`).join(', ')}), each shown to have one odd and one even number.` },
    ] };
  });

  /* ---------- B09 Rates, work and clocks ---------- */
  const TEAM = []; for (let x = 3; x <= 30; x++) for (let y = x + 1; y <= 60; y++) if ((x * y) % (x + y) === 0) TEAM.push([x, y, (x * y) / (x + y)]);
  RS.paperQ('B09', 'filling-pools', (r) => {
    const v = until(() => { const [a, b, T] = r.pick(TEAM), d = r.int(T + 1, 40), U = (T * d) / (d - T), [x, y, Z] = r.pick(TEAM); return b <= 30 && y <= 36 && Number.isInteger(U) && U <= 36 && d !== a && d !== b && U !== a && U !== b && U !== d && x !== a && Z !== T && ![T, U].includes(x) && ![T, U].includes(y) && y - x !== Z && { a, b, T, d, U, x, y, Z, k: y - x }; });
    const { a, b, T, d, U, x, y, Z, k } = v, [n1, n2] = names(r, 2), h = (n) => `${n} hours`, quad = F.expr([[1, 'x^2'], [k - 2 * Z, 'x'], [-k * Z, '']]), o = (k * Z) / x;
    must(near(1 / a + 1 / b, 1 / T) && near(1 / a + 1 / b - 1 / d, 1 / U) && range(1, 400).filter((n) => n * n + (k - 2 * Z) * n - k * Z === 0).join() === String(x) && near(1 / x + 1 / (x + k), 1 / Z) && x - o === 2 * Z - k, 'pools');
    return { q: `${n1} fills a pool with two hoses. Hose A would fill it in ${h(a)} on its own. Hose B would fill it in ${h(b)} on its own. The drain at the bottom would empty the full pool in ${h(d)}, with both hoses off.`, parts: [
      { t: ['7.01.08'], solo: true, s: ['S.08.03'], q: 'The pool is empty and the drain is closed. Both hoses are turned on. How long do they take to fill the pool?', marks: 2, unit: 'hours', space: 30, a: h(T), w: [['M1', `In 1 hour they fill {1|${a}} + {1|${b}} = {1|${T}} of the pool`], ['A1', `So they take ${h(T)}`]] },
      { t: ['7.01.08'], needs: [0], solo: true, s: ['S.08.03'], q: 'Next time the drain is left open by mistake. Both hoses are turned on when the pool is empty. How long does the pool take to fill?', marks: 2, unit: 'hours', space: 30, a: h(U), w: [['M1', `In 1 hour the pool gains {1|${T}} ${M} {1|${d}} = {1|${U}} of its water`], ['A1', `So it takes ${h(U)}`]], note: 'Follow through from part (a).' },
      { pre: `${n2} has a different pool, with a fast hose and a slow hose. On its own, the slow hose takes ${h(k)} longer to fill the pool than the fast hose does. Together they fill it in ${h(Z)}. The fast hose would take x hours on its own.`.replace('takes 1 hours', 'takes 1 hour'), t: ['8.07.03'], solo: true, s: ['S.02.05', 'S.08.03'], q: `Show that ${quad} = 0.`, marks: 2, space: 42, line: false, a: `${quad} = 0`, w: [['M1', `In 1 hour: {1|x} + {1|x + ${k}} = {1|${Z}}`], ['A1', `× ${Z}x(x + ${k}):  ${Z}(x + ${k}) + ${Z}x = x(x + ${k})\n${2 * Z}x + ${k * Z} = x^2 + ${F.term(k, 'x')}, so ${quad} = 0`]], note: 'The equation without fractions must be seen for the A mark, because the answer is given.' },
      { t: ['8.07.02'], needs: [2], solo: true, s: ['S.03.01', 'S.03.03'], q: 'Work out how long **each** hose would take on its own.', marks: 2, space: 28, lines: ['Fast hose', 'Slow hose'], a: `Fast hose ${h(x)}, slow hose ${h(y)}`, w: [['M1', `(x ${M} ${x})(x + ${o}) = 0, so x = ${x} or x = ${M}${o}. A time cannot be negative, so x = ${x}`], ['A1', `The fast hose takes ${h(x)} and the slow hose takes ${x} + ${k} = ${h(y)}`]] },
    ] };
  });

  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const PAIRS = []; for (let g = 2; g <= 10; g++) for (let l = 2; l <= 15; l++) if (g % l && l % g && !(720 % g) && !(720 % l) && !(720 % (g + l)) && !(30 % F.gcd(g, l))) PAIRS.push([g, l]);
  RS.paperQ('B09', 'fast-and-slow-clocks', (r) => {
    const [g, l] = r.pick(PAIRS), day = r.int(0, 6), v = until(() => { const H = r.int(3, 9), e = H * (60 + g); return e < 720 && e % 60 && { H, e }; }), { H, e } = v, shown = `${Math.floor(e / 60)}:${String(e % 60).padStart(2, '0')}`;
    const B = 720 / (g + l), A = F.lcm(720 / g, 720 / l), dd = A / 24;
    const fits = (f) => { for (let t = 1; t <= 720 * 60; t++) if (f(t)) return t / 60; }; // real minutes since noon; an error of e minutes hides when it is a multiple of 720
    must(near(fits((t) => ((g + l) * t) % (720 * 60) === 0), B) && near(fits((t) => (g * t) % (720 * 60) === 0 && (l * t) % (720 * 60) === 0), A) && Number.isInteger(dd), 'clocks');
    const at = (12 + B) % 24, time = at === 0 ? '12 midnight' : at === 12 ? '12 noon' : at < 12 ? `${at} am` : `${at - 12} pm`, on = DAYS[(day + Math.floor((12 + B) / 24)) % 7], days = Math.floor(B / 24), left = B % 24;
    return { q: `Two old clocks have ordinary 12-hour faces. The fast clock gains ${g} minutes every hour. The slow clock loses ${l} minutes every hour. Both clocks are set to the right time at 12 noon on a ${DAYS[day]}, and nobody changes them after that.`, parts: [
      { t: ['7.15.01'], solo: true, s: ['S.09.03'], q: `Later that ${DAYS[day]}, before midnight, the fast clock shows ${shown}. What is the real time?`, marks: 2, space: 30, a: `${H} pm`, w: [['M1', `The fast clock moves ${60 + g} minutes in every real hour. It has moved ${e} minutes since noon`], ['A1', `${e} ÷ ${60 + g} = ${H} hours, so the real time is ${H} pm`]], note: `Taking ${g} minutes off for each hour that the fast clock shows is a mistake: it earns no marks.` },
      { t: ['7.14.05'], solo: true, s: ['S.09.03', 'S.09.02'], q: 'After how many hours do the two clocks next show the same time as each other? Explain your method.', marks: 2, unit: 'hours', space: 38, a: `${B} hours`, w: [['M1', `Every hour the clocks move ${g} + ${l} = ${g + l} minutes further apart. They show the same time again when they are 12 hours = 720 minutes apart`], ['A1', `720 ÷ ${g + l} = ${B} hours`]] },
      { t: ['5.03.02'], needs: [1], solo: true, s: ['S.05.04'], q: 'On which day, and at what real time, does this happen?', marks: 1, space: 18, a: `${on}, ${time}`, w: [['B1', `${B} hours = ${days} ${days === 1 ? 'day' : 'days'}${left ? ` and ${left} hours` : ''} after noon on ${DAYS[day]}`]], note: 'Follow through from part (b). Both the day and the time are needed.' },
      { t: ['7.09.03'], needs: [1], solo: true, s: ['S.09.03', 'S.05.02'], q: 'After how many **days** do both clocks next show the right time at the same moment?', marks: 3, unit: 'days', space: 48, a: `${dd} days`, w: [['M1', `The fast clock is right again when it has gained 720 minutes: 720 ÷ ${g} = ${720 / g} hours. The slow clock is right again when it has lost 720 minutes: 720 ÷ ${l} = ${720 / l} hours`], ['M1', `Both are right after the lowest common multiple of ${720 / g} and ${720 / l}, which is ${A} hours`], ['A1', `${A} ÷ 24 = ${dd} days`]] },
    ] };
  });

  const TRACK = []; for (let u = 5; u <= 9; u++) for (let v = 3; v <= u - 2; v++) if (F.gcd(u, v) === 1) for (let L = 200; L <= 600; L += 10) if (L % (u + v) === 0 && L % (u - v) === 0) TRACK.push([u, v, L]);
  RS.paperQ('B09', 'track-and-clock-hands', (r) => {
    const [u, v] = r.pick([...new Set(TRACK.map((t) => t[0] + ',' + t[1]))]).split(',').map(Number), L = r.pick(TRACK.filter((t) => t[0] === u && t[1] === v))[2], [A, B] = names(r, 2), k = u - v, T = L / k, meet = L / (u + v);
    const spots = new Set(range(1, 200).map((i) => (v * T * i) % L)); must(spots.size === k && near(u * T - v * T, L), 'overtaking');
    const opp = r.chance(0.5), h = opp ? r.pick([1, 2, 3, 4, 7, 8, 9, 10, 11]) : r.int(2, 10), start = 30 * h, need = opp ? (h < 6 ? start + 180 : start - 180) : start, num = need * 2;
    const gap = (m) => (((6 * m - start - m / 2 - (opp ? 180 : 0)) % 360) + 360) % 360; must(range(0, 60 * 11).filter((i) => { const z = gap(i / 11); return z < 1e-7 || z > 360 - 1e-7; })[0] === num && num < 660, 'hands');
    const laps = F.mixed(v, k), extra = F.frac(v % k, k), places = range(1, k).map((i) => (v * i) % k), pl = places.map((c) => (c ? F.frac(c, k) : 'S')), after = `${F.mixed(num, 11)} minutes`;
    return { q: `${A} and ${B} cycle round a circular track that is ${L} m long. ${A} goes at a steady ${u} m/s and ${B} goes at a steady ${v} m/s. They always start together at the point S.`, parts: [
      { t: ['7.15.04'], solo: true, s: ['S.09.02'], q: 'First they set off in opposite directions. After how many seconds do they first meet?', marks: 1, unit: 'seconds', space: 16, a: `${meet} seconds`, w: [['B1', `Together they cover ${u + v} m every second, so ${L} ÷ ${u + v} = ${meet}`]] },
      { t: ['7.15.04'], solo: true, s: ['S.09.02'], q: `Next they set off from S in the same direction. After how many seconds does ${A} first overtake ${B}?`, marks: 2, unit: 'seconds', space: 28, a: `${T} seconds`, w: [['M1', `${A} must go one whole lap more than ${B}, and gains ${u} ${M} ${v} = ${k} m every second`], ['A1', `${L} ÷ ${k} = ${T}`]] },
      { t: ['7.15.03'], needs: [1], solo: true, s: ['S.09.02', 'S.05.04'], q: `They keep going in the same direction for a very long time. ${A} overtakes ${B} again and again. At how many **different** points of the track does this happen? Explain your answer.`, marks: 3, space: 50, a: `${k} points`, w: [
        ['M1', `${A} overtakes every ${T} seconds. In this time ${B} goes ${v} × ${T} = ${v * T} m`], ['M1', `${v * T} ÷ ${L} = ${laps} laps, so each point is ${extra} of a lap further round than the one before`], ['A1', `${k === 2 ? 'The points are' : 'As fractions of a lap from S, the points are'} ${k === 2 ? 'half a lap from S, then S' : list(pl)}. Then they repeat, so there are ${k} points`]], note: `Accept a list of distances round the track from S: ${list(places.map((c) => (c * L) / k + ' m'))}. The answer ${k} without any reason earns 1 mark.` },
      { t: ['7.11.02'], needs: [1], solo: true, s: ['S.09.03', 'S.16.06'], q: `The hands of a clock also go round a circle at different steady speeds. It is ${h} o’clock. After how many minutes do the two hands first ${opp ? 'point in exactly opposite directions' : 'point in exactly the same direction'}? Give an exact answer.`, marks: 2, unit: 'minutes', space: 36, a: after, w: [['M1', `The minute hand turns 6° a minute and the hour hand turns {1|2}° a minute. At ${h} o’clock the hour hand is ${start}° past 12, so after x minutes 6x = ${start} + {x|2}${opp ? (h < 6 ? ' + 180' : ` ${M} 180`) : ''}`], ['A1', `5.5x = ${need}, so x = ${num} ÷ 11 = ${F.mixed(num, 11)}`]], note: `Accept {${num}|11}.` },
    ] };
  });

  /* ---------- B10 Counting and chance ---------- */
  const TOGETHER = {}; const together = (n) => (TOGETHER[n] = TOGETHER[n] || perms(range(1, n)).filter((p) => Math.abs(p.indexOf(1) - p.indexOf(2)) === 1).length);
  RS.paperQ('B10', 'next-to-each-other', (r) => {
    const n = r.int(4, 7), N = until(() => { const N = r.int(9, 40); return N % 5 !== 1 && N; }), [A, B] = names(r, 2), kind = r.int(0, 2), all = fact(n), pair = 2 * fact(n - 1); must(together(n) === pair && all - pair === fact(n) * (n - 2) / n, 'rows');
    must(range(3, 200).filter((m) => near((m - 2) / m, (N - 2) / N, 1e-12)).join() === String(N), 'one n');
    const C = [{ q: `${n} singers, including ${A} and ${B}, stand in a row on a stage.`, how: 'can they stand', x: A, y: B, things: 'singers' },
      { q: `${n} different books are put in a row on a shelf. One is an atlas and one is a dictionary.`, how: 'can the books be arranged', x: 'the atlas', y: 'the dictionary', things: 'books' },
      { q: `${n} flags, all of different colours, are hung in a row on a string. One flag is red and one is blue.`, how: 'can the flags be arranged', x: 'the red flag', y: 'the blue flag', things: 'flags' }][kind], both = `${C.x} and ${C.y}`, down = (m) => range(1, m).reverse().join(' × ');
    return { q: C.q, parts: [
      { t: ['5.02.05'], solo: true, s: ['S.15.02'], q: `In how many different orders ${C.how}?`, marks: 1, space: 14, a: big(all), w: [['B1', `${down(n)} = ${big(all)}`]] },
      { t: ['5.02.05'], solo: true, s: ['S.15.02'], q: `In how many of these orders are ${both} next to each other?`, marks: 2, space: 32, a: big(pair), w: [['M1', `Treat ${both} as one block. There are then ${n - 1} things to put in order: ${down(n - 1)} = ${big(fact(n - 1))} ways`], ['A1', `The block can be either way round: 2 × ${big(fact(n - 1))} = ${big(pair)}`]] },
      { t: ['7.06.02'], needs: [0, 1], solo: true, s: ['S.15.02'], q: `The order is chosen at random. What is the probability that ${both} are **not** next to each other?`, marks: 2, space: 28, a: F.frac(n - 2, n), w: [['M1', `P(next to each other) = {${pair}|${all}} = ${F.frac(2, n)}`], ['A1', `1 ${M} ${F.frac(2, n)} = ${F.frac(n - 2, n)}`]], note: 'Follow through from parts (a) and (b), if the probability is between 0 and 1.' },
      { pre: `Now there are n ${C.things} in the row, still including ${both}. The order is chosen at random.`, t: ['8.07.03'], needs: [1, 2], solo: true, s: ['S.15.02', 'S.16.04'], q: `Prove that the probability that ${both} are next to each other is {2|n}.`, marks: 2, space: 40, line: false, a: 'Probability = {2|n}', w: [['M1', `There are n! = n × (n ${M} 1) × ... × 2 × 1 orders. With ${both} as one block there are n ${M} 1 things, so 2 × (n ${M} 1)! orders have them next to each other`], ['A1', `n! = n × (n ${M} 1)!, so the probability is 2 × (n ${M} 1)! ÷ [n × (n ${M} 1)!] = {2|n}`]], note: `Another full proof: there are n(n ${M} 1) ways to choose the places for ${both} in order. In 2(n ${M} 1) of them the places are next to each other, and 2(n ${M} 1) ÷ [n(n ${M} 1)] = {2|n}. Trying values of n earns no marks.` },
      { t: ['7.12.06'], needs: [3], solo: true, s: ['S.16.06'], q: `The probability that ${both} are **not** next to each other is ${F.frac(N - 2, N)}. Find n.`, marks: 1, space: 16, a: `n = ${N}`, w: [['B1', `{2|n} = 1 ${M} ${F.frac(N - 2, N)} = ${F.frac(2, N)}${N % 2 ? '' : ` = {2|${N}}`}, so n = ${N}`]] },
    ] };
  });

  RS.paperQ('B10', 'fair-counter-game', (r) => {
    const tri = (k) => (k * (k + 1)) / 2, [A, B] = names(r, 2), [c1, c2] = r.shuffle(['red', 'blue', 'green', 'yellow', 'white', 'black']).slice(0, 2);
    const v = until(() => { const x = r.int(2, 7), y = r.int(2, 7); return x !== y && (x - y) ** 2 !== x + y && { x, y }; }), { x, y } = v, t = x + y, two = r.chance(0.5), k = r.int(3, 9), n = k * k, R = tri(k), S = tri(k - 1), j = r.int(2, 6), G = tri(j), lo = tri(j - 1), hi = tri(j + 1);
    const diff = (a, b) => { const bag = [...Array(a).fill(0), ...Array(b).fill(1)]; let d = 0, m = 0; bag.forEach((p, i) => bag.forEach((q, l) => { if (i !== l) { m++; if (p !== q) d++; } })); return [d, m]; }, fair = (a, b) => 2 * 2 * a * b === (a + b) * (a + b - 1);
    const [dd, mm] = diff(x, y); must(dd === 2 * x * y && mm === t * (t - 1), 'counters');
    if (two) must(range(1, 400).filter((b) => fair(G, b)).join() === [lo, hi].join() && diff(G, lo)[0] * 2 === diff(G, lo)[1], 'fair 1'); else must(range(1, n - 1).filter((a) => fair(a, n - a)).join() === [S, R].join(), 'fair 2');
    const odd = until(() => { const o = r.int(12, 90); return !Number.isInteger(Math.sqrt(o)) && Math.abs(o - n) > 2 && o; }); must(!range(1, odd - 1).some((a) => fair(a, odd - a)), 'not fair');
    const last = two ? [
      { t: ['8.07.02'], needs: [1], solo: true, s: ['S.03.01', 'S.16.06'], q: `A bag has ${G} ${c1} counters, and the game is fair. Find the **two** possible numbers of ${c2} counters.`, marks: 2, space: 46, lines: ['First number', 'Second number'], a: `${lo} or ${hi}`, w: [['M1', `(${G} ${M} b)^2 = ${G} + b, so ${G * G} ${M} ${2 * G}b + b^2 = ${G} + b, and b^2 ${M} ${2 * G + 1}b + ${G * G - G} = 0`], ['A1', `(b ${M} ${lo})(b ${M} ${hi}) = 0, so b = ${lo} or b = ${hi}`]], note: 'Trying values of b in the formula can earn both marks. One correct value earns 1 mark.' }]
      : [{ t: ['8.04.03'], needs: [1], solo: true, s: ['S.03.02', 'S.16.06'], q: `A bag has ${n} counters altogether, with more ${c1} than ${c2}. The game is fair. How many counters of each colour are there?`, marks: 2, space: 40, lines: [c1[0].toUpperCase() + c1.slice(1), c2[0].toUpperCase() + c2.slice(1)], a: `${R} ${c1} and ${S} ${c2}`, w: [['M1', `(a ${M} b)^2 = ${n} and a is greater than b, so a ${M} b = ${k}. Also a + b = ${n}`], ['A1', `Adding, 2a = ${n + k}, so a = ${R} and b = ${S}`]] }];
    return { q: `A bag contains only ${c1} and ${c2} counters. Two counters are taken out at random, one after the other, and not put back. ${A} wins if they are the same colour. ${B} wins if they are different colours.`, parts: [
      { t: ['7.06.05'], solo: true, s: ['S.15.04'], q: `The bag has ${x} ${c1} counters and ${y} ${c2} counters. Work out the probability that ${B} wins.`, marks: 2, space: 34, a: F.frac(dd, mm), w: [['M1', `Add the chances of ${c1} then ${c2}, and of ${c2} then ${c1}: {${x}|${t}} × {${y}|${t - 1}} + {${y}|${t}} × {${x}|${t - 1}}`], ['A1', `= {${dd}|${mm}}${F.gcd(dd, mm) > 1 ? ` = ${F.frac(dd, mm)}` : ''}`]] },
      { pre: `The game is **fair** if ${A} and ${B} are equally likely to win.`, t: ['8.07.03'], needs: [0], solo: true, s: ['S.15.04', 'S.16.04'], q: `The bag has a ${c1} counters and b ${c2} counters. Prove that, if the game is fair, then (a ${M} b)^2 = a + b.`, marks: 3, space: 54, line: false, a: `a^2 ${M} 2ab + b^2 = a + b, so (a ${M} b)^2 = a + b`, w: [
        ['M1', `Let the total be n = a + b. P(different) = 2ab ÷ [n(n ${M} 1)] and P(same) = [a(a ${M} 1) + b(b ${M} 1)] ÷ [n(n ${M} 1)]`], ['M1', `These are equal, so a(a ${M} 1) + b(b ${M} 1) = 2ab`], ['A1', `a^2 ${M} a + b^2 ${M} b = 2ab, so a^2 ${M} 2ab + b^2 = a + b, and (a ${M} b)^2 = a + b`]], note: `Also accept P(different) = {1|2}: 4ab = (a + b)(a + b ${M} 1), so (a + b)^2 ${M} 4ab = a + b, which gives (a ${M} b)^2 = a + b.` },
      ...last,
      { t: ['5.11.03'], needs: [1], solo: true, s: ['S.16.03'], q: `Explain why the game can never be fair with ${odd} counters in the bag.`, marks: 1, space: 20, line: false, a: `${odd} is not a square number`, w: [['B1', `The total a + b equals (a ${M} b)^2, so it must be a square number. ${odd} is not a square number`]] },
    ] };
  });

  RS.paperQ('B10', 'adding-every-number', (r) => {
    const SETS = {}; for (let a = 1; a < 10; a++) for (let b = a + 1; b < 10; b++) for (let c = b + 1; c < 10; c++) (SETS[a + b + c] = SETS[a + b + c] || []).push([a, b, c]);
    const v = until(() => { const D = r.shuffle(range(1, 9)).slice(0, 4).sort((a, b) => a - b), X = D[r.int(1, 2)], all = perms(D).map((p) => +p.join('')), ok = all.filter((n) => n % 2 === 0 && n > X * 1000), ev = D.filter((d) => d % 2 === 0); return ev.length > 0 && ev.length < 4 && ok.length >= 4 && ok.length <= 14 && new Set(D.filter((d) => d >= X).map((d) => ok.filter((n) => Math.floor(n / 1000) === d).length)).size > 1 && { D, X, all, ok }; });
    const { D, X, all, ok } = v, s = sum(D), total = 6666 * s, q = r.pick([8, 9, 10, 20, 21, 22]), S = SETS[q], firsts = D.filter((d) => d >= X), n = (d) => ok.filter((m) => Math.floor(m / 1000) === d).length, ev = D.filter((d) => d % 2 === 0);
    must(all.length === 24 && new Set(all).size === 24 && sum(all) === total && S.every((c) => sum(perms(c).map((p) => +p.join(''))) === 222 * q), 'digits');
    const line = (d) => { const e = ev.filter((k) => k !== d); return `First digit ${d}: ${e.length ? `the last digit can be ${e.join(' or ')}, and the middle two can go in 2 orders: ${e.length} × 2 = ${n(d)}` : 'no even digit is left for the end, so 0'}`; }; firsts.forEach((d) => must(n(d) === ev.filter((k) => k !== d).length * 2, 'evens'));
    return { q: `Each of the digits ${list(D)} is used once to make a four-digit number. For example, ${D[1]}${D[3]}${D[0]}${D[2]}.`, parts: [
      { t: ['5.02.05'], solo: true, s: ['S.15.02'], q: 'How many different numbers can be made?', marks: 1, space: 14, a: '24', w: [['B1', '4 × 3 × 2 × 1 = 24']] },
      { t: ['5.02.05'], solo: true, s: ['S.15.01', 'S.15.02'], q: `How many of these numbers are even **and** greater than ${X}000?`, marks: 2, space: 40, a: String(ok.length), w: [['M1', firsts.map(line).join('\n')], ['A1', `Total ${firsts.map(n).join(' + ')} = ${ok.length}`]], note: `The numbers are ${ok.sort((a, b) => a - b).join(', ')}. A full list earns both marks.` },
      { t: ['5.01.06'], needs: [0], solo: true, s: ['S.16.04', 'S.15.02'], q: `All the different numbers are added together. Work out the total, without adding them one by one. Hint: how many times is ${D[0]} the units digit?`, marks: 3, space: 48, a: big(total), w: [['M1', `If ${D[0]} is the units digit, the other three can go in 3 × 2 × 1 = 6 orders. So each digit is in the units column 6 times, and in every other column 6 times`], ['M1', `Each column adds up to 6 × (${D.join(' + ')}) = 6 × ${s} = ${6 * s}`], ['A1', `Total = ${6 * s} × (1000 + 100 + 10 + 1) = ${6 * s} × 1111 = ${big(total)}`]], note: `Also accept: the mean of the digits is ${s} ÷ 4, so the mean of the numbers is ${s} ÷ 4 × 1111, and 24 of these make ${big(total)}.` },
      { t: ['5.01.06'], needs: [2], solo: true, s: ['S.16.06', 'S.05.05'], q: `Now three different digits, none of them 0, are used to make all the possible three-digit numbers, using each digit once in every number. These numbers add up to ${222 * q}. Find **all** the possible sets of three digits.`, marks: 2, space: 44, line: false, a: S.map((c) => list(c)).join('; '), w: [['M1', `Each digit is in each column 2 times, so the total is 222 × (sum of the digits). ${222 * q} ÷ 222 = ${q}, so the digits add up to ${q}`], ['A1', `The sets are ${S.map((c) => c.join(', ')).join(';  ')}`]], note: 'The A mark needs every set and no wrong ones. The order of the digits in a set does not matter.' },
    ] };
  });
})();
