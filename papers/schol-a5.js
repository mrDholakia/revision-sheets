/* Unstuck. Copyright (c) 2026 Mr Dholakia. All rights reserved. See LICENSE. */
/* Practice papers, 13+ scholarship Paper 1: slots A19 to A22. */
(function () {
  const RS = window.RS, F = RS.fmt, { axes, shape, regular, RED, GREEN, SHADE } = RS.PK, M = F.MINUS;
  const LINE = [140, 150, 164], WHITE = [255, 255, 255], INK = [30, 38, 50], MINT = [212, 236, 220], ROSE = [250, 222, 220];
  const sum = (l) => l.reduce((a, b) => a + b, 0), range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i), fact = (n) => (n < 2 ? 1 : n * fact(n - 1));
  /** try random choices until one passes */
  const until = (make) => { for (let i = 0; i < 50000; i++) { const v = make(); if (v) return v; } throw new Error('no version found'); };
  const same = (a, b, what) => { if (Math.abs(a - b) > 1e-9 || Number.isNaN(a - b)) throw new Error(what + ': ' + a + ' and ' + b); return a; };
  const only = (list, what) => { if (list.length !== 1) throw new Error(what + ' has ' + list.length + ' answers'); return list[0]; };
  const distinct = (...l) => new Set(l).size === l.length;
  /** n different names. r.name() also keeps out names used earlier in the same paper */
  const names = (r, n) => { const l = []; while (l.length < n) { const v = r.name(); if (!l.includes(v)) l.push(v); } return l; };
  const pt = ([x, y]) => `(${F.n(x)}, ${F.n(y)})`;
  const WORD = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  /** every order of a list */
  const orders = (l) => (l.length < 2 ? [l] : l.flatMap((x, i) => orders([...l.slice(0, i), ...l.slice(i + 1)]).map((o) => [x, ...o])));
  /** coefficients of a quadratic as text */
  const quad = (a, b, c) => F.expr([[a, 'x^2'], [b, 'x'], [c, '']]);

  /* ---------- A19 Coordinates and transformations (4) ---------- */
  RS.paperQ('A19', 'two-mirrors', (r) => {
    const G = 6, BASE = [[[0, 0], [3, 0], [0, 2]], [[0, 0], [4, 0], [0, 2]], [[0, 0], [4, 0], [0, 3]]];
    const v = until(() => {
      const up = r.chance(0.5), s = r.int(-3, 3), first = ([x, y]) => (up ? [y - s, x + s] : [s - y, s - x]); // y = x + s, or x + y = s
      const flat = r.chance(0.5), k = r.int(-2, 2), second = ([x, y]) => (flat ? [x, 2 * k - y] : [2 * k - x, y]); // y = k, or x = k
      const [fx, fy, sw] = [r.sign(), r.sign(), r.chance(0.5)], ox = r.int(-G, G), oy = r.int(-G, G), T = r.pick(BASE).map(([x, y]) => (sw ? [y, x] : [x, y])).map(([x, y]) => [ox + fx * x, oy + fy * y]);
      const U = T.map(first), V = U.map(second); if (![...T, ...U, ...V].every((p) => p.every((c) => Math.abs(c) < G))) return null;
      const box = (S) => [0, 1].map((i) => [Math.min(...S.map((p) => p[i])), Math.max(...S.map((p) => p[i]))]), apart = (A, B) => { const a = box(A), b = box(B); return [0, 1].some((i) => a[i][0] > b[i][1] || b[i][0] > a[i][1]); };
      if (!apart(T, U) || !apart(U, V) || !apart(T, V)) return null;
      const side = T.map(([x, y]) => (up ? y - x - s : x + y - s)), side2 = U.map(([x, y]) => (flat ? y : x) - k); // no shape touches its mirror
      const side3 = V.map(([x, y]) => (up ? y - x - s : x + y - s)); // V is not on the sloping mirror line in the mark scheme
      if (![side, side2, side3].every((l) => l.every((c) => c > 0) || l.every((c) => c < 0))) return null;
      const on = (S) => { const b = box(S); return b.some(([lo, hi]) => lo <= 0 && hi >= 0); }; if ([T, U, V].some(on)) return null; // the shapes stay clear of the axes and their numbers
      const turn = (cw, [a, b]) => ([x, y]) => (cw ? [a + y - b, b - x + a] : [a - y + b, b + x - a]), found = [];
      for (const cw of [true, false]) for (const a of range(-2 * G, 2 * G)) for (const b of range(-2 * G, 2 * G)) if (T.every((p, i) => turn(cw, [a, b])(p).join() === V[i].join())) found.push({ cw, c: [a, b] });
      const R = only(found, 'rotation'); if (Math.max(...R.c.map(Math.abs)) > 5) return null;
      return { up, s, flat, k, T, U, V, R };
    });
    const { up, s, flat, k, T, U, V, R } = v, m1 = up ? F.expr([[1, 'x'], [s, '']]) : '', L1 = up ? `y = ${m1}` : s ? `x + y = ${F.n(s)}` : `y = ${M}x`, L2 = `${flat ? 'y' : 'x'} = ${F.n(k)}`;
    const noZero = (g) => ({ w: g.w, h: g.h, draw(d) { const e = Object.create(d); e.text = (t, ...o) => { if (t !== '0') d.text(t, ...o); }; g.draw(e); } }); // next to −1 the 0 looks like −10
    const grid = (done) => noZero(axes({ x: [-G, G], y: [-G, G], s: 5, plot(d, X, Y) {
      shape(d, X, Y, T, 'T');
      if (!done) return;
      shape(d, X, Y, U, 'U', { fill: ROSE, color: RED }); shape(d, X, Y, V, 'V', { fill: MINT, color: GREEN });
      const a = up ? Math.max(-G, -G - s) : Math.max(-G, s - G), b = up ? Math.min(G, G - s) : Math.min(G, s + G), f = (x) => (up ? x + s : s - x), o = { dash: true, w: 0.35, color: RED };
      d.line(X(a), Y(f(a)), X(b), Y(f(b)), o); if (flat) d.line(X(-G), Y(k), X(G), Y(k), o); else d.line(X(k), Y(-G), X(k), Y(G), o);
      d.circle(X(R.c[0]), Y(R.c[1]), 0.9, { fill: INK });
    } }));
    const how = R.cw ? 'clockwise' : 'anticlockwise', other = R.cw ? 'anticlockwise' : 'clockwise';
    return { q: 'Triangle T is drawn on the grid.', diagram: grid(false), parts: [
      { t: ['7.13.08'], solo: true, s: ['S.13.04'], q: `Reflect triangle T in the line ${L1}. Label the image U.`, marks: 1, space: 0, a: `U has corners ${U.map(pt).join(', ')}`, ad: grid(true), note: 'All three corners must be right. The red dashed lines are the mirror lines. They need not be drawn. The black dot is the centre for part (c).' },
      { t: ['7.13.08'], needs: [0], q: `Reflect triangle U in the line ${L2}. Label the image V.`, marks: 1, space: 0, line: false, a: `V has corners ${V.map(pt).join(', ')}`, note: 'Follow through from their U.' },
      { t: ['7.13.11', '7.13.12'], needs: [0, 1], q: 'Describe fully the **single** transformation that maps T onto V.', marks: 2, space: 24, line: false, a: `Rotation of 90° ${how} about ${pt(R.c)}`, w: [['B1', `Rotation of 90° ${how}`], ['B1', `Centre ${pt(R.c)}, the point where the two mirror lines cross`]], note: `Accept 270° ${other}. If more than one transformation is given, score 0.` },
    ] };
  });

  RS.paperQ('A19', 'tilted-square', (r) => {
    const v = until(() => {
      const p = r.nz(-6, 6), q = r.nz(-6, 6), ax = r.int(-3, 6), ay = r.int(-3, 6); if (p === q || p === -q) return null;
      const m = (p + q) / (p - q); if (!Number.isInteger(m) || Math.abs(m) < 2) return null;
      const P = [[ax, ay], [ax + p, ay + q], [ax + p - q, ay + q + p], [ax - q, ay + p]], c = ay - m * ax, all = P.flat();
      return Math.min(...all) >= -4 && Math.max(...all) <= 10 && c !== 0 && Math.abs(c) <= 25 && ax !== 0 && P[2][0] !== 0 && P.every((S) => S.every((t, i) => { const m2 = (P[0][i] + P[2][i]) / 2, out = t + (t - m2) / Math.sqrt((p * p + q * q) / 2); return t !== 0 && out * t > 0 && Math.abs(out) >= 0.8; })) && p * p + q * q >= 10 && { p, q, P, m, c, area: p * p + q * q };
    });
    const { p, q, P, m, c } = v, [A, B, C, D] = P, len = (S, T) => (S[0] - T[0]) ** 2 + (S[1] - T[1]) ** 2;
    P.forEach((S, i) => same(len(S, P[(i + 1) % 4]), v.area, 'side')); same(len(A, C), 2 * v.area, 'right angle');
    same(P.reduce((t, S, i) => { const T = P[(i + 1) % 4]; return t + S[0] * T[1] - T[0] * S[1]; }, 0) / 2, v.area, 'area, and anticlockwise'); for (const S of [A, C]) same(m * S[0] + c, S[1], 'line');
    const xs = P.map((S) => S[0]), ys = P.map((S) => S[1]), x0 = Math.min(-1, ...xs) - 1, x1 = Math.max(1, ...xs) + 2, y0 = Math.min(-1, ...ys) - 1, y1 = Math.max(1, ...ys) + 2, k = Math.min(56 / (x1 - x0), 46 / (y1 - y0)), X = (x) => 3 + (x - x0) * k, Y = (y) => 3 + (y1 - y) * k;
    const mid = [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2], w = 7 + (x1 - x0) * k, step = (d, a) => (d < 0 ? `${WORD[-d]} ${a ? 'down' : 'left'}` : `${WORD[d]} ${a ? 'up' : 'right'}`);
    const dia = { w, h: 7 + (y1 - y0) * k, draw(d) {
      d.poly(P.map(([x, y]) => [X(x), Y(y)]), { fill: SHADE, w: 0.45 }); const o = { color: LINE, w: 0.35 };
      d.line(X(x0), Y(0), X(x1), Y(0), o); d.line(X(0), Y(y0), X(0), Y(y1), o); d.text('x', X(x1) + 2, Y(0), { size: 9 }); d.text('y', X(0), Y(y1) - 1.8, { size: 9 });
      P.forEach((S, i) => { const x = X(S[0]), y = Y(S[1]), l = Math.hypot(S[0] - mid[0], S[1] - mid[1]), ux = (S[0] - mid[0]) / l, uy = (S[1] - mid[1]) / l; d.circle(x, y, 0.6, { fill: INK }); d.text('ABCD'[i], x + ux * 4.2, y - uy * 4.2, { size: 9, bold: true }); });
    } };
    const run = C[0] - A[0], rise = C[1] - A[1];
    return { q: `ABCD is a square. A is the point ${pt(A)} and B is the point ${pt(B)}. The letters go round the square **anticlockwise**. The diagram is a sketch.`, side: true, diagram: dia, parts: [
      { t: ['5.05.04'], solo: true, s: ['S.12.06'], q: 'Work out the coordinates of C.', marks: 1, space: 18, a: pt(C), w: [['B1', `A to B is ${step(p, 0)} and ${step(q, 1)}. Turn this 90° anticlockwise: B to C is ${step(-q, 0)} and ${step(p, 1)}`]] },
      { t: ['8.03.01'], solo: true, s: ['S.12.06'], q: 'Work out the area of the square.', marks: 1, space: 18, a: `${v.area}`, unit: 'square units', w: [['B1', `AB^2 = ${Math.abs(p)}^2 + ${Math.abs(q)}^2 = ${v.area}, and the area is AB × AB`]], note: 'There is no need to find the length of AB.' },
      { t: ['8.02.04'], needs: [0], q: 'Find the equation of the straight line that passes through A and C.', marks: 2, space: 30, a: `y = ${F.expr([[m, 'x'], [c, '']])}`, w: [['M1', `Gradient = ${F.n(rise)} ÷ ${F.b(run)} = ${F.n(m)}`], ['A1', `At A: ${F.n(A[1])} = ${F.n(m)} × ${F.b(A[0])} + c, so c = ${F.n(c)}`]], note: 'Follow through from their C for the M1 only. Accept any correct rearrangement.' },
    ] };
  });

  RS.paperQ('A19', 'line-in-a-mirror', (r) => {
    const v = until(() => { const m = r.pick([2, 3, 4, 5, -2, -3]), k = r.nz(-5, 5), c = k * (1 - m), x = r.not(-4, 5, [0, k]), y = m * x + c; return Math.abs(c) <= 12 && Math.abs(y) <= 15 && y !== c && y !== x && c !== k && { m, k, c, x, y }; });
    const { m, k, c, x, y } = v, eq = F.expr([[m, 'x'], [c, '']]), back = F.expr([[m, 'y'], [c, '']]);
    same(only(range(-100, 100).filter((t) => m * t + c === t), 'crossing'), k, 'crossing');
    // image y = (x − c) / m
    const img = (t) => (t - c) / m; for (const [a, b] of [[0, c], [x, y], [k, k]]) same(img(b), a, 'image');
    const top = m > 0 ? F.expr([[1, 'x'], [-c, '']]) : c > 0 ? F.expr([[c, ''], [-1, 'x']]) : F.expr([[-1, 'x'], [c, '']]), a = `y = {${top}|${Math.abs(m)}}`;
    for (const t of [2, 7]) same((m > 0 ? t - c : c - t) / Math.abs(m), img(t), 'printed image');
    return { q: `The straight line L passes through the points ${pt([0, c])} and ${pt([x, y])}.`, parts: [
      { t: ['8.02.04'], q: 'Find the equation of L.', marks: 1, space: 20, a: `y = ${eq}`, w: [['B1', `Gradient = ${F.n(y - c)} ÷ ${F.b(x)} = ${F.n(m)}, and L crosses the y-axis at ${F.n(c)}`]], note: 'Accept any correct rearrangement.' },
      { t: ['8.04.02'], needs: [0], q: 'Find the coordinates of the point where L crosses the line y = x.', marks: 1, space: 20, a: pt([k, k]), w: [['B1', m === 2 ? `${eq} = x, so x = ${F.n(k)}` : `${eq} = x, so ${F.term(m - 1, 'x')} = ${F.n(-c)} and x = ${F.n(k)}`]], note: 'Follow through from their equation in part (a) if it gives one point.' },
      { t: ['7.13.08'], solo: true, needs: [0], s: ['S.13.04'], q: 'L is reflected in the line y = x. Find the equation of the image of L. Give your answer in the form y = ...', marks: 2, space: 34, a, w: [['M1', `A reflection in y = x swaps the coordinates, so the image is x = ${back}`], ['A1', `${F.term(m, 'y')} = ${F.expr([[1, 'x'], [-c, '']])}, so ${a}`]], note: `Accept an equal form, such as y = ${m < 0 ? M : ''}{1|${Math.abs(m)}}x ${-c / m < 0 ? M : '+'} ${F.frac(Math.abs(c), Math.abs(m))}. Another way for M1: reflect two points of L, for example ${pt([0, c])} to ${pt([c, 0])} and ${pt([x, y])} to ${pt([y, x])}. Give 1 mark for x = ${back} on its own. Follow through from their L for the M1.` },
    ] };
  });

  /* ---------- A20 Counting (4) ---------- */
  RS.paperQ('A20', 'group-photo', (r) => {
    const n = r.int(5, 6), who = names(r, n), [x, y, z] = who, all = orders(range(0, n - 1)); same(all.length, fact(n), 'orders'); // 0 is x, 1 is y, 2 is z
    const count = (ok) => all.filter((o) => ok(o.indexOf(0), o.indexOf(1), o.indexOf(2))).length, end = (p) => p === 0 || p === n - 1, f = fact(n - 2), rest = `${range(2, n - 2).reverse().join(' × ')} = ${f}`;
    const near = { q: `In how many of these orders are ${x} and ${y} next to each other?`, n: count((a, b) => Math.abs(a - b) === 1), f: 2 * fact(n - 1), w: `Treat the pair as one person: ${fact(n - 1)} orders. The pair can stand in 2 ways: 2 × ${fact(n - 1)} = ${2 * fact(n - 1)}` };
    const ends = { q: `In how many of these orders are ${x} and ${y} at the two ends of the row?`, n: count((a, b) => end(a) && end(b)), f: 2 * f, w: `${x} and ${y} can take the ends in 2 ways. The other ${WORD[n - 2]} can stand in ${rest} ways: 2 × ${f} = ${2 * f}` };
    const part = r.pick([near, ends]);
    const last = r.pick([
      { q: `In how many of the orders is there exactly **one** person between ${x} and ${y}?`, n: count((a, b) => Math.abs(a - b) === 2), f: 2 * (n - 2) * f, m: `The two places can be chosen in ${n - 2} ways, and ${x} and ${y} can fill them in 2 ways: ${n - 2} × 2 = ${2 * (n - 2)}`, e: `The other ${WORD[n - 2]} can stand in ${rest} ways: ${2 * (n - 2)} × ${f} = ${2 * (n - 2) * f}`, half: `${2 * (n - 2)}` },
      { q: `In how many of the orders is **neither** ${x} **nor** ${y} at an end of the row?`, n: count((a, b) => !end(a) && !end(b)), f: (n - 2) * (n - 3) * f, m: `There are ${n - 2} places that are not at an end. ${x} has ${n - 2} choices, then ${y} has ${n - 3}: ${n - 2} × ${n - 3} = ${(n - 2) * (n - 3)}`, e: `The other ${WORD[n - 2]} can stand in ${rest} ways: ${(n - 2) * (n - 3)} × ${f} = ${(n - 2) * (n - 3) * f}`, half: `${(n - 2) * (n - 3)}` },
      { q: `In how many of the orders are ${x} and ${y} next to each other, with ${z} at one end of the row?`, n: count((a, b, c) => Math.abs(a - b) === 1 && end(c)), f: 4 * f, m: `${z} has 2 ends to choose from. ${x} and ${y} as a pair, and the other ${WORD[n - 3]}, make ${WORD[n - 2]} to arrange: ${rest} ways`, e: `${x} and ${y} can stand in 2 ways: 2 × ${f} × 2 = ${4 * f}`, half: `${2 * f}` },
    ]);
    same(part.n, part.f, 'part b'); same(last.n, last.f, 'part c');
    return { q: `${who.slice(0, -1).join(', ')} and ${who[n - 1]} stand in a row for a photograph.`, parts: [
      { t: ['7.06.04'], solo: true, s: ['S.15.02'], q: `In how many different orders can the ${WORD[n]} friends stand?`, marks: 1, space: 16, a: `${fact(n)}`, w: [['B1', `${range(1, n).reverse().join(' × ')} = ${fact(n)}`]] },
      { t: ['7.06.04'], solo: true, s: ['S.15.02'], q: part.q, marks: 1, space: 20, a: `${part.f}`, w: [['B1', part.w]] },
      { t: ['7.06.04'], solo: true, s: ['S.15.02'], q: last.q, marks: 2, space: 32, a: `${last.f}`, w: [['M1', last.m], ['A1', last.e]], note: `Give M1 for ${last.half} seen, or for a clear and organised list that is not finished.` },
    ] };
  });

  RS.paperQ('A20', 'closed-path', (r) => {
    /** routes from one crossing to another, moving right or up, listed one by one. skip: a path that is closed, [from, to] */
    const list = ([x, y], [a, b], skip) => (x > a || y > b ? [] : x === a && y === b ? [[[x, y]]] : [[x + 1, y], [x, y + 1]].filter((s) => !(skip && skip[0].join() === [x, y].join() && skip[1].join() === s.join())).flatMap((s) => list(s, [a, b], skip).map((t) => [[x, y], ...t])));
    const v = until(() => {
      const W = r.int(4, 5), H = r.int(3, 4), P = [r.int(1, W - 1), r.int(1, H - 1)], right = r.chance(0.5), Q = right ? [P[0] + 1, P[1]] : [P[0], P[1] + 1], E = [W, H]; if (Q[0] > W || Q[1] > H || (P[0] === 1 && P[1] === 1)) return null;
      const ap = list([0, 0], P).length, pb = list(P, E).length, qb = list(Q, E).length, all = list([0, 0], E).length, open = list([0, 0], E, [P, Q]).length; same(open, all - ap * qb, 'closed path');
      return pb >= 3 && qb >= 2 && all <= 126 && distinct(ap, ap * pb, open, ap * qb) && { W, H, P, Q, right, ap, pb, qb, all, open };
    });
    const { W, H, P, Q, ap, pb, qb, all, open } = v, s = 10, X = (x) => 6 + x * s, Y = (y) => 5 + (H - y) * s, dia = { w: W * s + 13, h: H * s + 11, draw(d) {
      for (let x = 0; x <= W; x++) d.line(X(x), Y(0), X(x), Y(H), { w: 0.35, color: LINE }); for (let y = 0; y <= H; y++) d.line(X(0), Y(y), X(W), Y(y), { w: 0.35, color: LINE });
      d.line(X(P[0]), Y(P[1]), X(Q[0]), Y(Q[1]), { w: 0.9 });
      for (const [n, [x, y], dx, dy] of [['A', [0, 0], -3.5, 1.5], ['B', [W, H], 3.5, -1.5], ['P', P, -2.6, -2.8], ['Q', Q, 2.8, 2.9]]) { d.circle(X(x), Y(y), 0.95, { fill: INK }); d.text(n, X(x) + dx, Y(y) + dy, { size: 10, bold: true }); }
    } };
    const ways = `Write the number of routes to each crossing. Each one is the number to its left add the number below it`;
    return { q: 'The lines on this grid are the paths in a garden. A route always goes along the paths, and only to the right or up the page.', side: true, diagram: dia, parts: [
      { t: ['7.06.04'], solo: true, s: ['S.15.03'], q: 'How many different routes are there from A to P?', marks: 1, space: 14, a: `${ap}`, w: [['B1', ways]] },
      { t: ['7.06.04'], solo: true, s: ['S.15.03', 'S.15.02'], needs: [0], q: 'How many different routes from A to B go through P?', marks: 1, space: 18, a: `${ap * pb}`, w: [['B1', `${ap} routes from A to P and ${pb} from P to B: ${ap} × ${pb} = ${ap * pb}`]], note: 'Follow through from their answer to part (a).' },
      { t: ['7.06.04'], solo: true, s: ['S.15.03', 'S.15.02'], needs: [0], q: 'The path from P to Q (the thick line) is now closed. How many different routes are there from A to B that do not use it?', marks: 2, space: 34, a: `${open}`, w: [['M1', `Routes that use the closed path: ${ap} (A to P) × ${qb} (Q to B) = ${ap * qb}`], ['A1', `All routes from A to B: ${all}. So ${all} ${M} ${ap * qb} = ${open}`]], note: `Give M1 for ${ap * qb} or for ${all}. Another way: write the number of routes to each crossing again, with the path from P to Q taken out.` },
    ] };
  });

  RS.paperQ('A20', 'diagonals-and-handshakes', (r) => {
    const NAME = { 7: 'heptagon', 8: 'octagon', 9: 'nonagon', 10: 'decagon' }, pairs = (n, ok) => { let c = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (ok(i, j, n)) c++; return c; }, diag = (n) => pairs(n, (i, j) => j - i > 1 && j - i < n - 1);
    const v = until(() => { const n = r.int(7, 10), couples = r.int(4, 8), N = r.not(11, 20, [n]), shakes = pairs(2 * couples, (i, j) => Math.floor(i / 2) !== Math.floor(j / 2)), a = diag(n), D = diag(N); return distinct(a, shakes, D) && 2 * couples !== n && { n, couples, N, shakes, a, D }; });
    const { n, couples, N, shakes, a, D } = v, p = 2 * couples; same(a, n * (n - 3) / 2, 'diagonals'); same(shakes, p * (p - 2) / 2, 'handshakes'); same(only(range(3, 300).filter((k) => diag2(k) === D), 'sides'), N, 'sides');
    function diag2(k) { return k * (k - 3) / 2; } same(D, diag2(N), 'big polygon');
    const R = 19, dia = { w: 2 * R + 4, h: 2 * R + 4, draw(d) { const c = regular(n, R + 2, R + 2, R, n % 2 ? 90 : 90 + 180 / n); d.poly(c, { fill: [242, 245, 248], w: 0.5 }); for (let i = 2; i < n - 1; i++) d.line(...c[0], ...c[i], { w: 0.3 }); d.circle(...c[0], 0.9, { fill: INK }); } };
    return { q: `A diagonal joins two corners of a polygon that are **not** next to each other. The diagram shows a regular ${NAME[n]} (${n} sides) with all the diagonals from **one** corner.`, side: true, diagram: dia, parts: [
      { t: ['5.09.01'], solo: true, s: ['S.15.03'], q: `How many diagonals does ${n === 8 ? 'an' : 'a'} ${NAME[n]} have altogether?`, marks: 1, space: 18, a: `${a}`, w: [['B1', `${n - 3} from each of the ${n} corners, and each diagonal is counted twice: ${n} × ${n - 3} ÷ 2 = ${a}`]] },
      { t: ['5.02.04'], solo: true, s: ['S.15.03'], q: `${couples} couples (${p} people) meet for dinner. Everyone shakes hands once with everyone else, except their own partner. How many handshakes are there?`, marks: 1, space: 18, a: `${shakes}`, w: [['B1', `Each person shakes ${p - 2} hands, and each handshake is counted twice: ${p} × ${p - 2} ÷ 2 = ${shakes}`]] },
      { t: ['5.09.01'], solo: true, s: ['S.15.03', 'S.03.03'], q: `Another polygon has exactly ${D} diagonals. How many sides does it have?`, marks: 2, space: 34, a: `${N}`, w: [['M1', `With n sides, n(n ${M} 3) ÷ 2 = ${D}, so n(n ${M} 3) = ${2 * D}`], ['A1', `Two numbers with a difference of 3 and a product of ${2 * D}: ${N} × ${N - 3}, so n = ${N}`]], note: `Or solve n^2 ${M} 3n ${M} ${2 * D} = 0: (n ${M} ${N})(n + ${N - 3}) = 0, and n cannot be negative. Give M1 for trying at least two numbers of sides correctly.` },
    ] };
  });

  /* ---------- A21 Probability and groups (5) ---------- */
  RS.paperQ('A21', 'counters-not-put-back', (r) => {
    const v = until(() => {
      const cs = [r.int(2, 5), r.int(2, 5), r.int(2, 4)], n = sum(cs); if (n < 7 || n > 10 || cs[0] === cs[1]) return null; const bag = cs.flatMap((c, i) => Array(c).fill(i)); let two = 0, red = 0, diff = 0, three = 0, blue = 0;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j) { two++; if (!bag[i] && !bag[j]) red++; if (bag[i] !== bag[j]) diff++; for (let k = 0; k < n; k++) if (k !== i && k !== j) { three++; if ([i, j, k].some((t) => bag[t] === 1)) blue++; } }
      const low = (a, b) => b / F.gcd(a, b), no = n - cs[1];
      return low(red, two) <= 45 && low(diff, two) <= 45 && low(blue, three) <= 30 && no >= 3 && distinct(red / two, diff / two, blue / three) && { cs, n, two, red, diff, three, blue, no };
    });
    const { cs, n, two, red, diff, three, blue, no } = v, [R, B, G] = cs, [c1, c2, c3] = r.shuffle(['red', 'blue', 'green', 'white', 'yellow']);
    same(red, R * (R - 1), 'both'); same(two - diff, sum(cs.map((c) => c * (c - 1))), 'same colour'); same(three - blue, no * (no - 1) * (no - 2), 'none');
    const sames = cs.filter((c) => c > 1).map((c) => c * (c - 1));
    return { q: `A bag holds ${R} ${c1}, ${B} ${c2} and ${G} ${c3} counters. Two counters are taken out at random, one after the other. The first counter is **not** put back. Give each answer as a fraction in its simplest form.`, parts: [
      { t: ['7.06.05'], q: `Find the probability that both counters are ${c1}.`, marks: 1, space: 18, a: F.frac(red, two), w: [['B1', `{${R}|${n}} × {${R - 1}|${n - 1}} = ${F.frac(red, two)}`]] },
      { t: ['7.06.05'], q: 'Find the probability that the two counters are different colours.', marks: 2, space: 34, a: F.frac(diff, two), w: [['M1', `P(same colour) = {${sames.join(' + ')}|${two}} = {${two - diff}|${two}}`], ['A1', `1 ${M} {${two - diff}|${two}} = {${diff}|${two}}${F.gcd(diff, two) > 1 ? ` = ${F.frac(diff, two)}` : ''}`]], note: `Or add the six ways to get two different colours: 2 × (${R} × ${B} + ${R} × ${G} + ${B} × ${G}) = ${diff} out of ${two}. Give M1 for a complete method with one slip.` },
      { t: ['7.06.05'], solo: true, s: ['S.15.04'], pre: 'Both counters are put back. Now **three** counters are taken out at random, one after the other. None of them is put back.', q: `Find the probability that at least one of the three is ${c2}.`, marks: 2, space: 34, a: F.frac(blue, three), w: [['M1', `P(no ${c2}) = {${no}|${n}} × {${no - 1}|${n - 1}} × {${no - 2}|${n - 2}} = ${F.frac(three - blue, three)}`], ['A1', `1 ${M} ${F.frac(three - blue, three)} = ${F.frac(blue, three)}`]], note: 'Take off 1 mark, once only in the whole question, for a correct answer that is not in its simplest form.' },
    ] };
  });

  RS.paperQ('A21', 'three-clubs', (r) => {
    const v = until(() => {
      const x = r.int(2, 6), [ab, ac, bc] = [r.int(1, 7), r.int(1, 7), r.int(1, 7)], [a, b, c] = [r.int(3, 14), r.int(3, 14), r.int(3, 14)], none = r.int(2, 6), T = a + b + c + ab + ac + bc + x + none;
      const N = { A: a + ab + ac + x, B: b + ab + bc + x, C: c + ac + bc + x, AB: ab + x, AC: ac + x, BC: bc + x }, k = [a - x, b - x, c - x];
      return k.every((t) => t >= 1) && distinct(N.A, N.B, N.C) && distinct(N.AB, N.AC, N.BC) && T >= 36 && T <= 70 && T / F.gcd(ab + ac + bc, T) <= 40 && x !== none && { x, none, T, N, k, two: ab + ac + bc };
    });
    const { x, none, T, N, k, two } = v, [kA, kB, kC] = k, [p, q, s] = r.shuffle(['chess', 'drama', 'art', 'coding', 'football', 'music']).slice(0, 3), cap = (t) => t[0].toUpperCase() + t.slice(1);
    // every possible number in all three clubs
    same(only(range(0, 70).filter((t) => { const R = [N.A - N.AB - N.AC + t, N.B - N.AB - N.BC + t, N.C - N.AC - N.BC + t, N.AB - t, N.AC - t, N.BC - t, t]; return R.every((z) => z >= 0) && sum(R) + none === T; }), 'clubs'), x, 'clubs');
    const base = N.A + kB + kC + N.BC + none; same(base + x, T, 'total');
    const dia = { w: 58, h: 52, draw(d) { d.circle(22, 20, 14, { w: 0.45 }); d.circle(36, 20, 14, { w: 0.45 }); d.circle(29, 32, 14, { w: 0.45 }); d.text(cap(p), 12, 3.6, { size: 9 }); d.text(cap(q), 46, 3.6, { size: 9 }); d.text(cap(s), 29, 49.3, { size: 9 }); d.text('x', 29, 24, { size: 11 }); } };
    return { q: `There are ${T} pupils in a year group. ${N.A} go to ${p} club, ${N.B} go to ${q} club and ${N.C} go to ${s} club. ${none} pupils go to none of these clubs.\n${N.AB} pupils go to both ${p} and ${q}, ${N.AC} go to both ${p} and ${s}, and ${N.BC} go to both ${q} and ${s}. Each of these numbers includes the x pupils who go to all three clubs.`, side: true, diagram: dia, parts: [
      { t: ['6.06.02'], solo: true, s: ['S.15.05'], q: `Show that the number of pupils who go to ${p} club **only** is ${kA} + x.`, marks: 2, space: 30, line: false, a: `${N.A} ${M} (${N.AB} ${M} x) ${M} (${N.AC} ${M} x) ${M} x = ${kA} + x`, w: [['M1', `${cap(p)} and ${q} but not ${s}: ${N.AB} ${M} x.  ${cap(p)} and ${s} but not ${q}: ${N.AC} ${M} x`], ['A1', `${cap(p)} only: ${N.A} ${M} (${N.AB} ${M} x) ${M} (${N.AC} ${M} x) ${M} x = ${kA} + x`]], note: 'The M1 can be given for both expressions in the right places on the diagram. The last line must show what is taken away.' },
      { t: ['6.06.02'], solo: true, s: ['S.15.05'], q: 'Find the value of x.', marks: 2, space: 34, a: `x = ${x}`, w: [['M1', `${cap(q)} only: ${kB} + x.  ${cap(s)} only: ${kC} + x.  ${cap(q)} and ${s} but not ${p}: ${N.BC} ${M} x`], ['', `${N.A} + (${kB} + x) + (${kC} + x) + (${N.BC} ${M} x) + ${none} = ${T}`], ['A1', `${base} + x = ${T}, so x = ${x}`]], note: `Or ${N.A} + ${N.B} + ${N.C} ${M} ${N.AB} ${M} ${N.AC} ${M} ${N.BC} + x + ${none} = ${T}. Give M1 for either equation. Try and improve is fine if the total is checked.` },
      { t: ['6.06.02', '6.05.04'], solo: true, needs: [1], s: ['S.15.05'], q: 'One pupil is chosen at random from the year group. Find the probability that this pupil goes to exactly **two** of the clubs.', marks: 1, space: 22, a: F.frac(two, T), w: [['B1', `${N.AB - x} + ${N.AC - x} + ${N.BC - x} = ${two} pupils out of ${T}`]], note: 'Follow through from their x if it gives whole numbers of pupils. Accept any equal fraction.' },
    ] };
  });

  RS.paperQ('A21', 'most-and-fewest', (r) => {
    const v = until(() => { const n = r.pick([24, 25, 30, 32, 35, 36, 40, 45, 48, 50, 60]), a = r.int(Math.ceil(n * 0.7), n - 2), b = r.int(Math.ceil(n * 0.65), a - 1), c = r.int(Math.ceil(n * 0.6), a - 1), all = a + b + c - 2 * n; return b !== c && all >= 2 && distinct(b, a + b - n, n - a, all) && { n, a, b, c, all }; });
    const { n, a, b, c, all } = v, both = [], none = [], three = []; // every way to overlap the three groups
    for (let s = 0; s <= Math.min(a, b); s++) { const u = a + b - s; if (u > n) continue; both.push(s); for (let t = 0; t <= Math.min(s, c); t++) for (let o = 0; o <= Math.min(n - u, c - t); o++) if (c - t - o <= u - s) { three.push(t); none.push(n - u - o); } } // t in all three, o in the third group only
    const hi = Math.max(...both), lo = Math.min(...both), clear = Math.max(...none); same(hi, b, 'most'); same(lo, a + b - n, 'fewest'); same(clear, n - a, 'none'); same(Math.min(...three), all, 'all three');
    const [A, B, C] = r.shuffle(['a garage', 'a shed', 'solar panels', 'a chimney', 'a pond', 'a burglar alarm']), gap = [n - a, n - b, n - c];
    return { q: `There are ${n} houses in a village. ${a} of them have ${A} and ${b} have ${B}.`, parts: [
      { t: ['6.06.02'], solo: true, s: ['S.15.05'], q: `What are the greatest possible number and the least possible number of houses that have **both** ${A} and ${B}?`, marks: 2, space: 24, lines: ['Greatest', 'Least'], a: `Greatest ${hi}, least ${lo}`, w: [['B1', `Greatest: all ${b} houses with ${B} could also have ${A}`], ['B1', `Least: ${n - a} houses do not have ${A}, so at most ${n - a} of the ${b} houses with ${B} can be without ${A}: ${b} ${M} ${n - a} = ${lo}`]], note: `Or ${a} + ${b} ${M} ${n} = ${lo} for the least.` },
      { t: ['6.06.02'], solo: true, s: ['S.15.05'], pre: `${c} of the ${n} houses have ${C}.`, q: `What is the greatest possible number of houses that have **none** of the three things?`, marks: 1, space: 20, a: `${clear}`, w: [['B1', `At least ${a} houses have something, so at most ${n} ${M} ${a} = ${clear} have nothing. This happens if the other two groups are inside the group of ${a}`]] },
      { t: ['6.06.02'], solo: true, needs: [1], s: ['S.15.05'], q: `What is the least possible number of houses that have **all three** things?`, marks: 2, space: 34, a: `${all}`, w: [['M1', `Houses without each thing: ${gap.join(', ')}. At most ${gap.join(' + ')} = ${sum(gap)} houses are missing something`], ['A1', `${n} ${M} ${sum(gap)} = ${all}. This happens when no house is missing two things`]], note: `Or use part (a): ${lo} + ${c} ${M} ${n} = ${all}. Give M1 for a complete method with one slip.` },
    ] };
  });

  /* ---------- A22 Forming equations (5) ---------- */
  RS.paperQ('A22', 'product-of-ages', (r) => {
    const v = until(() => { const n = r.int(5, 14), d = r.int(2, 7), k = r.int(2, 5), past = r.chance(0.5), t = past ? -k : k, P = (n + t) * (n + d + t), S = 2 * n + d, mum = r.int(Math.max(n + d + 23, S + 2), n + 40), j = mum - S; return n + t >= 3 && n + d + 2 * t > 0 && d + 2 * t !== 0 && P <= 320 && mum <= 54 && j !== k && j <= 20 && { n, d, k, past, t, P, S, mum, j }; });
    const { n, d, k, past, t, P, S, mum, j } = v, [x, y] = names(r, 2), b = d + 2 * t, con = t * t + d * t, other = -(n + b);
    const roots = range(-200, 200).filter((z) => (z + t) * (z + d + t) === P); if (roots.length !== 2 || !roots.includes(n) || !roots.includes(other) || other >= 0) throw new Error('ages'); for (const z of roots) same(z * z + b * z + con - P, 0, 'ages equation');
    same(only(range(0, 100).filter((i) => mum + i === S + 2 * i), 'mother'), j, 'mother');
    const E = (c) => (c ? `(${F.expr([[1, 'x'], [c, '']])})` : 'x');
    return { q: `${y} is ${d} years older than ${x}. ${past ? `${k} years ago, the product of their ages was ${P}` : `In ${k} years' time, the product of their ages will be ${P}`}.`, parts: [
      { t: ['7.12.07'], solo: true, s: ['S.03.03', 'S.03.01'], q: `Form an equation and solve it to find how old ${x} and ${y} are now. Use x for ${x}'s age now.`, marks: 4, space: 62, lines: [x, y], a: `${x} ${n},  ${y} ${n + d}`, w: [['M1', `${past ? `${k} years ago` : `In ${k} years' time`}: ${d + t ? E(t) + E(d + t) : E(0) + E(t)} = ${P}`], ['M1', `${quad(1, b, con)} = ${P}, so ${quad(1, b, con - P)} = 0`], ['M1', `(x ${M} ${n})(x + ${-other}) = 0, so x = ${n} or x = ${F.n(other)}`], ['A1', `An age cannot be negative, so x = ${n}. ${x} is ${n} and ${y} is ${n} + ${d} = ${n + d}`]], note: `Pupils may use a letter for ${x}'s age ${past ? `${k} years ago` : `in ${k} years' time`} instead: n^2 + ${d}n ${M} ${P} = 0, so n = ${n + t}. Correct ages with no equation score 2 at most.` },
      { t: ['7.12.07'], needs: [0], q: `Their mother is ${mum} now. In how many years will her age be equal to the **sum** of ${x}'s and ${y}'s ages?`, marks: 1, space: 22, a: `${j}`, unit: 'years', w: [['B1', `In t years: ${mum} + t = ${n} + t + ${n + d} + t = ${S} + 2t, so t = ${j}`]], note: 'Follow through from their ages if the answer is a positive whole number.' },
    ] };
  });

  RS.paperQ('A22', 'corner-cut-out', (r) => {
    const v = until(() => { const a = r.int(2, 3), n = r.int(3, a === 2 ? 9 : 6), p = r.int(1, 6), q = r.int(2, 7), B = a * q + p, C = (a - 1) * n * n + B * n; return (a === 2 || (B % 2 && C <= 100)) && C <= 150 && C + p * q <= 180 && (a - 1) * n + p >= 4 && a * n + p > n + q && { a, n, p, q, B, C, A: C + p * q }; });
    const { a, n, p, q, B, C, A } = v, W = a * n + p, H = n + q; same(W * H - n * n, A, 'area'); same((a - 1) * n * n + B * n - C, 0, 'root'); same(only(range(1, 200).filter((z) => (a * z + p) * (z + q) - z * z === A), 'length'), n, 'length');
    const per = 2 * (W + H), L = 2 * n + B, neg = a === 2 ? F.n(-(n + B)) : `${M}{${L}|2}`; same(per, W + H + (W - n) + n + n + (H - n), 'perimeter'); if (a === 3) same(2 * (L / 2) ** 2 - B * (L / 2) - C, 0, 'other root'); else same((n + B) ** 2 - B * (n + B) - C, 0, 'other root');
    const k = Math.min(52 / W, 40 / H), X = (x) => 15 + x * k, Y = (y) => 6 + (H - y) * k, eq = quad(a - 1, B, -C);
    const dia = { w: X(W) + 6, h: Y(0) + 8, draw(d) {
      d.line(X(W - n), Y(H), X(W), Y(H), { dash: true, w: 0.25 }); d.line(X(W), Y(H), X(W), Y(q), { dash: true, w: 0.25 });
      d.poly([[0, 0], [W, 0], [W, q], [W - n, q], [W - n, H], [0, H]].map(([x, y]) => [X(x), Y(y)]), { fill: SHADE, w: 0.45 });
      d.text(`${a}x + ${p}`, X(W / 2), Y(0) + 4.5, { size: 10 }); d.text(`x + ${q}`, X(0) - 2, Y(H / 2), { size: 10, align: 'right' });
      d.text('x', X(W) + 2.8, Y(q + n / 2), { size: 10 }); d.text('x', X(W - n / 2), Y(H) - 2.8, { size: 10 });
    } };
    return { q: `A rectangle is (${a}x + ${p}) cm long and (x + ${q}) cm wide. A square with sides of x cm is cut out of one corner. The shape that is left has an area of ${A} cm^2.`, side: true, diagram: dia, parts: [
      { t: ['7.12.07', '8.07.03'], solo: true, s: ['S.03.03', 'S.01.01'], q: `Show that ${eq} = 0.`, marks: 2, space: 34, line: false, a: `${eq} = 0`, w: [['M1', `(${a}x + ${p})(x + ${q}) ${M} x^2 = ${A}`], ['A1', `${a}x^2 + ${a * q}x + ${p === 1 ? '' : p}x + ${p * q} ${M} x^2 = ${A}, so ${quad(a - 1, B, p * q)} = ${A} and ${eq} = 0`]], note: 'The A1 needs the brackets expanded correctly and the equation set equal to 0. Splitting the shape into two rectangles is also a good method.' },
      { t: ['7.12.07'], solo: true, needs: [0], s: ['S.03.01', a === 2 ? 'S.01.04' : 'S.01.05'], q: 'Solve the equation, and use your answer to find the perimeter of the shape that is left.', marks: 3, space: 52, a: `${per}`, unit: 'cm', w: [['M1', a === 2 ? `(x ${M} ${n})(x + ${n + B}) = 0` : `2x^2 + ${L}x ${M} ${2 * n}x ${M} ${C} = 0, so (x ${M} ${n})(2x + ${L}) = 0`], ['A1', `x = ${n} or x = ${neg}. A length cannot be negative, so x = ${n}`], ['A1', `The perimeter is the same as for the whole rectangle, ${W} cm by ${H} cm: 2 × (${W} + ${H}) = ${per} cm`]], note: 'Cutting a square from a corner does not change the perimeter. Give the last A1 for a correct total of the six sides. The negative solution must be seen and rejected for the first A1.' },
    ] };
  });

  RS.paperQ('A22', 'sharing-the-cost', (r) => {
    const v = until(() => { const x = r.int(6, 18), k = r.int(1, 4), e = r.int(2, 8), C = e * x * (x - k) / k; return k !== e && x - k >= 4 && Number.isInteger(C) && C % x === 0 && C % (x - k) === 0 && C >= 60 && C <= 480 && C / (x - k) <= 45 && { x, k, e, C, N: C * k / e }; });
    const { x, k, e, C, N } = v, roots = range(-300, 300).filter((z) => z && z !== k && Math.abs(C / (z - k) - C / z - e) < 1e-9); same(N, x * (x - k), 'equation'); if (roots.length !== 2 || !roots.includes(x) || !roots.includes(k - x)) throw new Error('sharing');
    const [what, verb] = r.pick([['a boat for the day', 'hire', true], ['a cottage for one night', 'rent', x <= 10 && C >= 150], ['a hall for a party', 'hire', true], ['a minibus', 'hire', x <= 16]].filter((o) => o[2])), pay = C / (x - k), kx = F.term(k, 'x'), gone = k === 1 ? 'one of them drops out' : `${WORD[k]} of them drop out`;
    return { q: `A group of x friends plan to ${verb} ${what}. It costs £${C}, and they will share the cost equally. Then ${gone}. The total cost stays the same, so each of the others has to pay £${e} more than planned.`, parts: [
      { t: ['7.12.07'], solo: true, s: ['S.02.05'], q: 'Write an expression, in terms of x, for the amount in pounds that each person pays in the end.', marks: 1, space: 0, a: `{${C}|x ${M} ${k}}`, note: `Accept {${C}|x} + ${e}, and either form with a £ sign.` },
      { t: ['7.12.07', '8.07.03'], solo: true, s: ['S.02.05', 'S.03.03'], q: `Form an equation and show that it simplifies to x^2 ${M} ${kx} ${M} ${N} = 0.`, marks: 2, space: 42, line: false, a: `x^2 ${M} ${kx} ${M} ${N} = 0`, w: [['M1', `{${C}|x ${M} ${k}} ${M} {${C}|x} = ${e}`], ['', `× x(x ${M} ${k}): ${C}x ${M} ${C}(x ${M} ${k}) = ${e}x(x ${M} ${k})`], ['A1', `${C * k} = ${e}x^2 ${M} ${e * k}x. Divide by ${e}: ${N} = x^2 ${M} ${kx}, so x^2 ${M} ${kx} ${M} ${N} = 0`]], note: 'The A1 needs the line with the fractions cleared, and no slips.' },
      { t: ['7.12.07'], solo: true, needs: [1], s: ['S.03.01', 'S.03.03'], q: 'How much does each person pay in the end?', marks: 2, space: 32, lines: ['Each person pays £'], a: `£${pay}`, w: [['M1', `(x ${M} ${x})(x + ${x - k}) = 0, so x = ${x} or x = ${F.n(k - x)}. A number of people cannot be negative, so x = ${x}`], ['A1', `${x} ${M} ${k} = ${x - k} people pay: £${C} ÷ ${x - k} = £${pay}`]], note: `Check: £${C} ÷ ${x} = £${C / x}, and £${C / x} + £${e} = £${pay}. An answer of £${C / x} (the planned amount) scores 1.` },
    ] };
  });
})();
