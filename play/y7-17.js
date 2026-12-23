/* Quick test and Spot the mistake · Year 7 · Unit 7.17 Curved Graphs */
(function () {
  const { play, maybe, fmt: F } = RS;
  const n = F.n, b = F.b, ex = F.expr, T = F.term, sg = F.signed;
  const FAINT = [205, 210, 218], INK = [20, 24, 33];
  const XS = [-3, -2, -1, 0, 1, 2, 3];
  const pt = (x, y) => `(${n(x)}, ${n(y)})`;
  const two = (r, list) => r.shuffle(list).slice(0, 2);
  /** kx^2 + c as text */
  const Q = (k, c) => ex([[k, 'x^2'], [c, '']]);
  /** k × (−3)^2 with the number in brackets when it is negative */
  const sq = (x) => `${b(x)}^2`;

  /* ---------- drawing helpers ---------- */
  /** a ruled table: rows of cells, the first column bold */
  const table = (rows, lw = 13, cw = 8, rh = 7) => {
    const nc = rows[0].length - 1, W = lw + cw * nc, H = rh * rows.length;
    return { w: W + 1, h: H + 1, alt: 'A table of values. ' + rows.map((row) => `${String(row[0]).replace(/\^2/g, ' squared')}: ${row.slice(1).join(', ')}`).join('. '), draw: (d) => {
      for (let i = 0; i <= rows.length; i++) d.line(0.5, 0.5 + i * rh, 0.5 + W, 0.5 + i * rh, { w: 0.25 });
      d.line(0.5, 0.5, 0.5, 0.5 + H, { w: 0.25 });
      for (let j = 0; j <= nc; j++) d.line(0.5 + lw + j * cw, 0.5, 0.5 + lw + j * cw, 0.5 + H, { w: 0.25 });
      rows.forEach((row, i) => { d.text(String(row[0]), 0.5 + lw / 2, 0.5 + i * rh + rh / 2, { size: 8, bold: true }); row.slice(1).forEach((c, j) => d.text(String(c), 0.5 + lw + j * cw + cw / 2, 0.5 + i * rh + rh / 2, { size: 8, bold: c === '?' })); });
    } };
  };
  /** a graph on a numbered grid, with the numbers along the bottom and left edges so that no curve runs through them.
      fs: functions drawn from x = f1 to x = f2; crosses: plotted points */
  const plot = (o) => {
    const { x0 = -3, x1 = 3, y0, y1, ux = 7, uy = 4, ys = 2, alt } = o, left = 8, top = 6;
    const X = (x) => left + (x - x0) * ux, Y = (y) => top + (y1 - y) * uy;
    return { w: left + (x1 - x0) * ux + 5, h: top + (y1 - y0) * uy + 7, alt, draw: (d) => {
      for (let x = x0; x <= x1; x++) d.line(X(x), Y(y0), X(x), Y(y1), { w: 0.15, color: FAINT });
      for (let y = y0; y <= y1; y++) d.line(X(x0), Y(y), X(x1), Y(y), { w: 0.15, color: FAINT });
      d.line(X(x0), Y(0), X(x1), Y(0), { w: 0.35 }); d.line(X(0), Y(y0), X(0), Y(y1), { w: 0.35 });
      for (let x = x0; x <= x1; x++) d.text(n(x), X(x), Y(y0) + 3.6, { size: 8 });
      for (let y = Math.ceil(y0 / ys) * ys; y <= y1; y += ys) d.text(n(y), X(x0) - 1.4, Y(y), { size: 8, align: 'right' });
      d.text('x', X(x1) + 2.6, Y(0), { size: 8 }); d.text('y', X(0), Y(y1) - 3, { size: 8 });
      (o.fs || []).forEach((f) => {
        let part = []; const flush = () => { if (part.length > 1) d.poly(part, { open: true, w: 0.5 }); part = []; };
        for (let i = 0; i <= 240; i++) { const x = x0 + ((x1 - x0) * i) / 240, y = f(x); if (y >= y0 - 1e-9 && y <= y1 + 1e-9) part.push([X(x), Y(y)]); else flush(); }
        flush();
      });
      (o.crosses || []).forEach(([x, y]) => { const u = X(x), v = Y(y); d.line(u - 1.1, v - 1.1, u + 1.1, v + 1.1, { w: 0.45, color: INK }); d.line(u - 1.1, v + 1.1, u + 1.1, v - 1.1, { w: 0.45, color: INK }); });
    } };
  };

  /* ---------- 7.17.01 Tables of values for curves ---------- */
  /** the rows of the table for y = x^2 + ax + c, one row for each term */
  const rowsFor = (xs, a, c) => [['x', ...xs.map(n)], ['x^2', ...xs.map((x) => n(x * x))], [`${a > 0 ? '+' : '−'} ${T(Math.abs(a), 'x')}`, ...xs.map((x) => n(a * x))], [sg(c), ...xs.map(() => n(c))], ['y', ...xs.map((x) => n(x * x + a * x + c))]];
  /** hide every cell of a row (from column 1) except the one marked with ? */
  const only = (row, j) => row.map((c, i) => (i === 0 ? c : i === j ? '?' : ''));
  play('7.17.01', {
    quick: {
      'square-term': (r) => {
        const k = r.int(2, 5), c = r.nz(-6, 6), x = -r.int(1, 3) , j = x + 4; if (x === -1 && k < 3) return null;
        return { q: `This is part of a table for y = ${Q(k, c)}.\nWhat number goes in place of the **?**`, diagram: table([['x', ...XS.map(n)], only([`${k}x^2`, ...XS], j)]), a: n(k * x * x),
          x: two(r, [['negative-square', n(-k * x * x), `(${n(x)})^2 is positive: (${n(x)}) × (${n(x)}) = ${x * x}.`], ['squared-the-number-too', n((k * x) ** 2), `This is (${k}x)^2. Square x first, then multiply by ${k}.`], ['did-not-square', n(k * x), `This is ${k} × (${n(x)}). The ${n(x)} must be squared first.`]]),
          why: `${k} × (${n(x)})^2 = ${k} × ${x * x} = ${k * x * x}.` };
      },
      'x-term': (r) => {
        const a = r.pick([-4, -3, -2, 2, 3, 4]), c = r.nz(-5, 5), x = -r.int(1, 3), R = rowsFor(XS, a, c), t = `${a > 0 ? '+' : '−'} ${Math.abs(a)}x`;
        return { q: `This is part of a table for y = ${ex([[1, 'x^2'], [a, 'x'], [c, '']])}.\nWhat number goes in place of the **?**`, diagram: table([R[0], R[1], only(R[2], x + 4)]), a: n(a * x),
          x: two(r, [['wrong-sign', n(-a * x), a > 0 ? `${a} × (${n(x)}) is negative, because a positive times a negative is negative.` : `The row is ${t}, so work out (${n(a)}) × (${n(x)}). A negative times a negative is positive.`], ['added-not-multiplied', n(a + x), `This adds ${n(a)} and ${n(x)}. ${Math.abs(a)}x means ${Math.abs(a)} **times** x.`], ['wrote-the-number', n(a), `This is only the number in front of x. Multiply it by ${n(x)}.`]]),
          why: `${b(a)} × (${n(x)}) = ${n(a * x)}.` };
      },
      'add-down-the-column': (r) => {
        const a = r.pick([-3, -2, 2, 3]), c = r.nz(-5, 5), x = r.pick([-3, -2, -1]), R = rowsFor(XS, a, c), y = x * x + a * x + c, S = x * x;
        return { q: `This table is for y = ${ex([[1, 'x^2'], [a, 'x'], [c, '']])}.\nWhat is the missing value of y?`, diagram: table([R[0], R[1], R[2], R[3], only(R[4], x + 4)]), a: n(y),
          x: two(r, [['forgot-the-last-row', n(S + a * x), `This adds only the first two rows. The ${n(c)} must be included too.`], ['lost-a-sign', n(S - a * x + c), `The number in the ${T(Math.abs(a), 'x')} row is ${n(a * x)}. Look at its sign.`], ['added-the-x-row', n(x + S + a * x + c), `This adds the x row as well. Start from the x^2 row.`]]),
          why: `Add down the column: ${S} + ${b(a * x)} + ${b(c)} = ${n(y)}.` };
      },
      'use-symmetry': (r) => {
        // the answer is in the table, and so is one wrong answer, so it cannot be picked just by looking for a number that is there
        const k = r.int(1, 3), c = r.nz(-9, 9), p = r.int(1, 3), Y = (x) => k * x * x + c, y = Y(p), s = k * p * p, nb = r.pick([p - 1, p + 1].filter((z) => z <= 3)); if (y === 0) return null;
        return { q: `This is part of a table for y = ${Q(k, c)}.\nWhat number goes in place of the **?**`, diagram: table([['x', ...XS.map(n)], ['y', ...XS.map((x) => (x >= 0 ? n(Y(x)) : x === -p ? '?' : ''))]], 9), a: n(y),
          x: [['read-the-wrong-column', n(Y(nb)), `This is the y-value for x = ${nb}. The table is symmetrical, so x = ${n(-p)} goes with x = ${p}.`], r.chance(0.5) ? ['changed-the-sign', n(-y), `Changing the sign of x does not change x^2, so y is the same as for x = ${p}.`] : ['negative-square', n(-s + c), `(${n(-p)})^2 is ${p * p}, which is positive. The y-values go up again on the left.`]],
          why: `(${n(-p)})^2 = ${p * p} and ${p}^2 = ${p * p}. So x = ${n(-p)} gives the same y as x = ${p}.` };
      },
      'find-the-wrong-value': (r) => {
        const c = r.nz(-6, 5), p = r.int(1, 3), bad = r.sign() * p, ys = XS.map((x) => (x === bad ? (r.chance(0.5) && c !== p * p ? -p * p + c : p * p + c + r.pick([1, 2, -2])) : x * x + c)), o = r.pick([1, 2, 3].filter((v) => v !== p)) * r.sign();
        if (ys[bad + 3] === p * p + c) return null;
        return { q: `One y-value in this table for y = ${Q(1, c)} is wrong.\nWhich one?`, diagram: table([['x', ...XS.map(n)], ['y', ...ys.map(n)]], 9), a: `at x = ${n(bad)}`,
          x: [['chose-the-mirror', `at x = ${n(-bad)}`, `${sq(-bad)} ${sg(c)} = ${n(p * p + c)}, so this value is right. Look at the other side of the table.`], r.chance(0.5) ? ['chose-the-middle', 'at x = 0', `0^2 ${sg(c)} = ${n(c)}, so this value is right.`] : ['chose-a-right-value', `at x = ${n(o)}`, `${sq(o)} ${sg(c)} = ${n(o * o + c)}, so this value is right.`]],
          why: `${sq(bad)} ${sg(c)} = ${n(p * p + c)}, not ${n(ys[bad + 3])}. The table should be symmetrical.` };
      },
      'point-on-the-curve': (r) => {
        const k = r.int(2, 5), p = r.int(2, 4), y = k * p * p, x = r.chance(0.6) ? -p : p;
        return { q: `Which point lies on the curve y = ${k}x^2?`, a: pt(x, y),
          x: two(r, [['negative-square', pt(-p, -y), `(${n(-p)})^2 is positive, so y must be positive.`], ['squared-the-number-too', pt(x, (k * p) ** 2), `This is (${k}x)^2. Square x first, then multiply by ${k}.`], ['doubled-not-squared', pt(x, 2 * k * p), `This uses ${p} × 2. But x^2 means x × x, which is ${p * p}.`]]),
          why: `When x = ${n(x)}, y = ${k} × ${sq(x)} = ${k} × ${p * p} = ${y}.` };
      },
    },
    spot: {
      'negative-square': (r) => {
        const k = r.int(2, 4), c = r.nz(-6, 9), x = -r.int(2, 4), S = x * x, g = -k * S + c;
        return { q: `Find y when x = ${n(x)} for the curve y = ${Q(k, c)}.`, lines: [maybe(r, `Square x first, then multiply by ${k}`), [`(${n(x)})^2 = −${S}`], `${k} × (−${S}) = ${n(-k * S)}`, `y = ${n(-k * S)} ${sg(c)} = ${n(g)}`], got: n(g), a: n(k * S + c),
          why: `(${n(x)}) × (${n(x)}) is positive, because a negative times a negative is positive.`, fix: [`(${n(x)})^2 = ${S}`, `${k} × ${S} = ${k * S}`, `y = ${k * S} ${sg(c)} = ${n(k * S + c)}`] };
      },
      'squared-the-number-too': (r) => {
        const k = r.int(2, 4), c = r.nz(-6, 9), x = -r.int(1, 3), W = (k * x) ** 2;
        return { q: `Find y when x = ${n(x)} for the curve y = ${Q(k, c)}.`, lines: [maybe(r, `Put x = ${n(x)} into the equation`), [`${k}x^2 = (${n(k * x)})^2`], `(${n(k * x)})^2 = ${W}`, `y = ${W} ${sg(c)} = ${n(W + c)}`], got: n(W + c), a: n(k * x * x + c),
          why: `Only x is squared, not the ${k}. Square first, then multiply by ${k}.`, fix: [`${k}x^2 = ${k} × (${n(x)})^2 = ${k} × ${x * x} = ${k * x * x}`, `y = ${k * x * x} ${sg(c)} = ${n(k * x * x + c)}`] };
      },
      'sign-of-the-x-term': (r) => {
        const a = r.pick([-5, -4, -3, -2]), c = r.nz(-6, 6), x = -r.int(1, 4), S = x * x, A = a * x;
        return { q: `Find y when x = ${n(x)} for the curve y = ${ex([[1, 'x^2'], [a, 'x'], [c, '']])}.`, lines: [...r.shuffle([`x^2 = (${n(x)})^2 = ${S}`, [`${n(a)}x = (${n(a)}) × (${n(x)}) = −${A}`]]), `y = ${S} + (−${A}) + ${b(c)} = ${n(S - A + c)}`], got: n(S - A + c), a: n(S + A + c),
          why: 'A negative times a negative is positive.', fix: [`(${n(a)}) × (${n(x)}) = ${A}`, `y = ${S} + ${A} + ${b(c)} = ${n(S + A + c)}`] };
      },
      'adding-a-negative': (r) => {
        const a = r.int(3, 6), x = -r.int(1, 3), c = r.int(1, 9), S = x * x, A = -a * x, d = S - A; if (d >= 0) return null;
        return { q: `Find y when x = ${n(x)} for the curve y = x^2 + ${a}x + ${c}.`, lines: [`x^2 = (${n(x)})^2 = ${S}`, `${a}x = ${a} × (${n(x)}) = −${A}`, [`${S} + (−${A}) = ${-d}`], `y = ${-d} + ${c} = ${-d + c}`], got: String(-d + c), a: n(d + c),
          why: `${A} is bigger than ${S}, so ${S} + (−${A}) is negative.`, fix: [`${S} + (−${A}) = ${n(d)}`, `y = ${n(d)} + ${c} = ${n(d + c)}`] };
      },
      'symmetry-that-is-not-there': (r) => {
        const a = r.pick([-4, -3, -2, 2, 3, 4]), c = r.nz(-6, 6), p = r.int(1, 3), y = p * p + a * p + c, z = p * p - a * p + c;
        return { q: `For the curve y = ${ex([[1, 'x^2'], [a, 'x'], [c, '']])}, find y when x = ${n(-p)}.`, lines: [`When x = ${p}, y = ${p * p} ${sg(a * p)} ${sg(c)} = ${n(y)}`, [`x = ${n(-p)} gives the same y as x = ${p}`], `So y = ${n(y)}`], got: `y = ${n(y)}`, a: `y = ${n(z)}`,
          why: `This only works when there is no x term. Here ${a < 0 ? '−' : ''}${T(Math.abs(a), 'x')} changes when x changes sign.`, fix: [`(${n(-p)})^2 = ${p * p} and ${b(a)} × (${n(-p)}) = ${n(-a * p)}`, `${p * p} ${sg(-a * p)} ${sg(c)} = ${n(z)}`, `So y = ${n(z)}`] };
      },
    },
  });

  /* ---------- 7.17.02 Drawing quadratic curves ---------- */
  /** down: y = c − kx^2, else y = kx^2 + c */
  const EQ = (down, c) => (down ? `${n(c)} − x^2` : Q(1, c));
  const card = (f, alt) => plot({ y0: -10, y1: 10, ux: 6, uy: 2.1, ys: 2, fs: [f], alt });
  play('7.17.02', {
    quick: {
      'lowest-point': (r) => {
        const down = r.chance(0.35), k = r.int(1, 4), c = down ? r.int(2, 9) : r.nz(-9, 9); if (k === c || k === -c) return null;
        return { q: `What are the coordinates of the ${down ? 'highest' : 'lowest'} point of the curve y = ${down ? EQ(true, c) : Q(k, c)}?`, a: pt(0, c),
          x: two(r, [['coordinates-swapped', pt(c, 0), `The x-coordinate comes first. The point is where x = 0, so it is on the y-axis.`], ['wrong-sign', pt(0, -c), `Put x = 0 into the equation: y = ${n(c)}, not ${n(-c)}.`], down || k === 1 ? ['used-x-equals-1', pt(1, down ? c - 1 : 1 + c), `This is the point where x = 1. The ${down ? 'highest' : 'lowest'} point is where x = 0.`] : ['used-the-number-in-front', pt(k, c), `The ${k} makes the curve steeper. It does not move the lowest point sideways.`]]),
          why: `When x = 0, y = ${n(c)}. For every other x, y is ${down ? 'less' : 'more'} than ${n(c)}.` };
      },
      'choose-the-graph': (r) => {
        const down = r.chance(0.35), c = r.int(1, 4) * (down ? 1 : r.sign()), f = (x) => (down ? c - x * x : x * x + c), g1 = (x) => (down ? -c - x * x : x * x - c), g2 = (x) => (down ? x * x + c : c - x * x);
        const say = (dn, z) => `${dn ? 'upside-down U' : 'U'} shape through ${pt(0, z)}`;
        return { q: `Which graph shows y = ${EQ(down, c)}?`, a: say(down, c), pics: [card(f, say(down, c)), card(g1, say(down, -c)), card(g2, say(!down, c))],
          x: [['wrong-place', say(down, -c), `The shape is right, but this curve goes through ${pt(0, -c)}. When x = 0, y must be ${n(c)}.`], ['wrong-way-up', say(!down, c), down ? 'Here x^2 is taken away, so the curve is an upside-down U.' : 'The x^2 term is positive, so the curve is a U shape.']],
          why: `When x = 0, y = ${n(c)}. The x^2 term is ${down ? 'negative, so the curve is an upside-down U' : 'positive, so the curve is a U shape'}.` };
      },
      'name-the-graph': (r) => {
        const down = r.chance(0.5), k = r.pick([1, 1, 2]), c = down ? r.int(2, 6) : r.pick([-6, -5, -4, -3, -2, 1, 2]), f = (x) => (down ? c - k * x * x : k * x * x + c), hi = down ? c + 2 : c + 9, lo = down ? c - 9 : c - 2, up = `y = ${Q(k, c)}`, dn = `y = ${n(c)} − ${T(k, 'x^2')}`;
        return { q: 'What is the equation of this curve?', diagram: plot({ y0: Math.min(lo, -1), y1: Math.max(hi, 1), uy: 3.6, fs: [f], alt: `${down ? 'An upside-down U-shaped' : 'A U-shaped'} curve on a grid. It crosses the y-axis at ${pt(0, c)} and goes through ${pt(1, f(1))}` }), a: down ? dn : up,
          x: two(r, [['wrong-way-up', down ? up : dn, down ? 'This would be a U shape. The curve in the picture is an upside-down U.' : 'This would be an upside-down U. The curve in the picture is a U shape.'], ['wrong-sign', down ? `y = ${n(-c)} − ${T(k, 'x^2')}` : `y = ${Q(k, -c)}`, `When x = 0, this gives y = ${n(-c)}. The curve crosses the y-axis at ${n(c)}.`], ['wrong-number-in-front', down ? `y = ${n(c)} − ${T(3 - k, 'x^2')}` : `y = ${Q(3 - k, c)}`, `Check with x = 1. This gives y = ${n(down ? c - 3 + k : 3 - k + c)}, but the curve goes through ${pt(1, f(1))}.`]]),
          why: `The curve is ${down ? 'an upside-down U' : 'a U shape'} and crosses the y-axis at ${n(c)}. Check: when x = 1, y = ${n(f(1))}.` };
      },
      'point-out-of-line': (r) => {
        const c = r.pick([-4, -3, -2, -1, 1, 2]), p = r.int(1, 3), bad = p * r.sign(), v = p * p + c, w = v + r.pick(p === 3 ? [-3, -4] : [3, 4, -3]), o = r.pick([1, 2, 3].filter((z) => z !== p)) * r.sign(); if (w < c - 1) return null;
        return { q: `The points for y = ${Q(1, c)} are plotted. One point is in the wrong place.\nWhich one?`, diagram: plot({ x0: -4, x1: 4, ux: 6, y0: Math.min(c - 1, -1), y1: Math.max(c + 10, 1), uy: 3.8, crosses: XS.map((x) => [x, x === bad ? w : x * x + c]), alt: `Seven crosses on a grid at ${XS.map((x) => pt(x, x === bad ? w : x * x + c)).join(', ')}` }), a: `at x = ${n(bad)}`,
          x: [['chose-the-mirror', `at x = ${n(-bad)}`, `${sq(-bad)} ${sg(c)} = ${n(v)}, so this point is right. Look at the other side of the y-axis.`], r.chance(0.5) ? ['chose-the-lowest', 'at x = 0', `0^2 ${sg(c)} = ${n(c)}, so this point is right.`] : ['chose-a-right-point', `at x = ${n(o)}`, `${sq(o)} ${sg(c)} = ${n(o * o + c)}, so this point is right.`]],
          why: `${sq(bad)} ${sg(c)} = ${n(v)}, so the point should be at ${pt(bad, v)}, not ${pt(bad, w)}.` };
      },
      'both-x-values': (r) => {
        const k = r.int(1, 3), p = r.int(2, 5), c = r.nz(-9, 9), V = k * p * p + c, h = (k * p * p) / 2, both = (z) => `x = ${n(-z)} and x = ${n(z)}`; if (V === 0) return null;
        return { q: `For the curve y = ${Q(k, c)}, which values of x give y = ${n(V)}?`, a: both(p),
          x: two(r, [['forgot-the-negative', `x = ${p} only`, `(${n(-p)})^2 is ${p * p} too, so x = ${n(-p)} gives the same y.`], ['did-not-square-root', both(p * p), `${p * p} is x^2. Find the numbers that make ${p * p} when squared.`], ...(h % 1 || h === p || h === p * p ? [] : [['halved-not-square-rooted', both(h), `This halves ${k * p * p}. ${k > 1 ? `Divide by ${k} first, then find` : 'Find'} the square root instead.`]])]),
          why: `${T(k, 'x^2')} = ${k * p * p}${k > 1 ? `, so x^2 = ${p * p}` : ''}. Both ${p}^2 and (${n(-p)})^2 are ${p * p}.` };
      },
      'take-away-the-square': (r) => {
        const c = r.int(2, 15), x = -r.int(2, 4), S = x * x; if (c === S) return null;
        return { q: `What is y when x = ${n(x)} for the curve y = ${c} − x^2?`, a: n(c - S),
          x: two(r, [['added-the-square', n(c + S), `(${n(x)})^2 is ${S}, and it is taken away: ${c} − ${S}.`], ['squared-the-answer', n((c - x) ** 2), `This works out ${c} − (${n(x)}) and then squares it. Square x first.`], ['took-in-the-wrong-order', n(S - c), `This is ${S} − ${c}. Work out ${c} − ${S}.`]]),
          why: `Square first: (${n(x)})^2 = ${S}. Then ${c} − ${S} = ${n(c - S)}.` };
      },
    },
    spot: {
      'added-the-square': (r) => {
        const c = r.int(1, 9), x = -r.int(2, 5), S = x * x;
        return { q: `Find y when x = ${n(x)} for the curve y = ${c} − x^2.`, lines: [`y = ${c} − (${n(x)})^2`, maybe(r, `(${n(x)})^2 = ${S}`), [`${c} − (${n(x)})^2 = ${c} + ${S}`], `y = ${c + S}`], got: `y = ${c + S}`, a: `y = ${n(c - S)}`,
          why: `(${n(x)})^2 is ${S}, which is positive. So take ${S} away.`, fix: [`${c} − (${n(x)})^2 = ${c} − ${S}`, `y = ${n(c - S)}`] };
      },
      'coordinates-swapped': (r) => {
        const k = r.int(1, 4), c = r.nz(-9, 9);
        return { q: `Find the coordinates of the lowest point of y = ${Q(k, c)}.`, lines: [maybe(r, 'The curve is a U shape'), 'The lowest point is where x = 0', `When x = 0, y = ${n(c)}`, [`So the lowest point is ${pt(c, 0)}`]], got: pt(c, 0), a: pt(0, c),
          why: 'The coordinates are the wrong way round. The x-coordinate comes first.', fix: [`x = 0 and y = ${n(c)}`, `The lowest point is ${pt(0, c)}`] };
      },
      'only-one-value': (r) => {
        const k = r.int(1, 3), p = r.int(2, 6), c = r.nz(-9, 9), V = k * p * p + c;
        return { q: `Find all the values of x where y = ${n(V)} on the curve y = ${Q(k, c)}.`, lines: [`${T(k, 'x^2')} = ${k * p * p}`, k > 1 ? `x^2 = ${p * p}` : null, [`${p} is the only number with a square of ${p * p}`], `x = ${p}`], got: `x = ${p}`, a: `x = ${n(-p)} or x = ${p}`, form: true,
          why: `A negative number squared is positive, so (${n(-p)})^2 is ${p * p} too.`, fix: [`${p}^2 = ${p * p} and (${n(-p)})^2 = ${p * p}`, `x = ${n(-p)} or x = ${p}`] };
      },
      'same-operation-not-inverse': (r) => {
        const k = r.int(1, 3), p = r.int(1, 6), q = r.int(1, 6), c = (k * (q * q - p * p)) / 2; if (p === q || c % 1 || Math.abs(c) > 12) return null; const V = k * p * p + c, W = V + c;
        if (V === 0) return null; const ans = (z) => `x = ${n(-z)} or x = ${z}`;
        return { q: `Find both values of x where y = ${n(V)} on the curve y = ${Q(k, c)}.`, lines: [`${Q(k, c)} = ${n(V)}`, [`${T(k, 'x^2')} = ${n(V)} ${sg(c)}`], `${T(k, 'x^2')} = ${W}`, k > 1 ? `x^2 = ${q * q}` : null, ans(q)], got: ans(q), a: ans(p),
          why: `To undo ${c > 0 ? '+' : '−'}${Math.abs(c)}, ${c > 0 ? `take ${c} from` : `add ${-c} to`} both sides.`, fix: [`${T(k, 'x^2')} = ${n(V)} ${sg(-c)} = ${k * p * p}`, ...(k > 1 ? [`x^2 = ${p * p}`] : []), ans(p)] };
      },
      'wrong-way-up': (r) => {
        const c = r.int(2, 12), k = r.int(1, 3);
        return { q: `The curve y = ${c} − ${T(k, 'x^2')} has a highest or a lowest point. Which is it, and where?`, lines: [...r.shuffle([['The curve is a U shape'], `When x = 0, y = ${c}`]), `So ${pt(0, c)} is the lowest point`], got: `${pt(0, c)} is the lowest point`, a: `${pt(0, c)} is the highest point`,
          why: `The x^2 term is taken away from ${c}, so y gets smaller on both sides of x = 0.`, fix: ['The curve is an upside-down U shape', `So ${pt(0, c)} is the highest point`] };
      },
    },
  });

  /* ---------- 7.17.03 Where a line and a curve meet ---------- */
  /** curve y = x^2 + c and line y = mx + q that meet at x = r1 and x = r2 (whole numbers from −3 to 3, at least 2 apart so that the two crossings are easy to see) */
  const meet = (r, lo = -4, hi = 1) => { for (;;) { const r1 = r.int(-3, 1), r2 = r.int(r1 + 2, 3), c = r.int(lo, hi), m = r1 + r2, q = c - r1 * r2; if (Math.abs(m) > 3 || (m === 0 && q === 0)) continue; const f = (x) => x * x + c, g = (x) => m * x + q; return { r1, r2, c, m, q, f, g, y1: f(r1), y2: f(r2), C: Q(1, c), L: ex([[m, 'x'], [q, '']]) }; } };
  const graph = (G) => plot({ x0: -4, x1: 4, ux: 6, y0: Math.min(G.c - 1, -1), y1: G.c + 11, uy: 3.8, fs: [G.f, G.g], alt: `The curve y = ${G.C.replace('^2', ' squared')} and the line y = ${G.L} on a grid` });
  const pts = (a, c, d, e) => `${pt(a, c)} and ${pt(d, e)}`;
  const xs2 = (a, c) => `x = ${n(a)} or x = ${n(c)}`;
  play('7.17.03', {
    quick: {
      'read-the-points': (r) => {
        const G = meet(r); if (G.r1 === G.y1 && G.r2 === G.y2) return null; if (G.r1 === G.y2 && G.r2 === G.y1) return null;
        const root = Math.sqrt(-G.c), ok = Number.isInteger(root) && root > 0 && !(G.r1 === -root && G.r2 === root);
        return { q: `The graph shows y = ${G.C} and y = ${G.L}.\nWhere do they cross?`, diagram: graph(G), a: pts(G.r1, G.y1, G.r2, G.y2),
          x: [['coordinates-swapped', pts(G.y1, G.r1, G.y2, G.r2), 'The coordinates are the wrong way round. The x-coordinate comes first.'], ok ? ['used-the-x-axis', pts(-root, 0, root, 0), 'This is where the curve crosses the x-axis. Look where the curve and the line cross.'] : ['mixed-the-points', pts(G.r1, G.y2, G.r2, G.y1), 'The y-coordinates belong to the other points. Read x and y for one point at a time.']],
          why: `For each point, read the x-value first and then the y-value: ${pts(G.r1, G.y1, G.r2, G.y2)}.` };
      },
      'solve-with-the-graph': (r) => {
        const G = meet(r), root = Math.sqrt(-G.c), ok = Number.isInteger(root) && root > 0, same = (a, c) => (a === G.r1 && c === G.r2) || (a === G.r2 && c === G.r1), W = [G.y1 === G.y2 || same(G.y1, G.y2) ? null : ['gave-the-y-values', xs2(G.y1, G.y2), 'These are the y-values of the crossing points. The solutions are the x-values.'], !ok || same(-root, root) ? null : ['used-the-x-axis', xs2(-root, root), `This solves ${G.C} = 0. Look where the curve meets the line.`], G.r1 === -G.r2 ? null : ['wrong-signs', xs2(-G.r2, -G.r1), 'The signs are the wrong way round. Numbers to the left of 0 are negative.']].filter(Boolean); if (W.length < 2) return null;
        return { q: `Use the graph to solve ${G.C} = ${G.L}.`, diagram: graph(G), a: xs2(G.r1, G.r2),
          x: two(r, W),
          why: `The graphs cross at ${pts(G.r1, G.y1, G.r2, G.y2)}. The solutions are the x-values.` };
      },
      'read-the-tables': (r) => {
        const G = meet(r, -5, 3); if ((G.r1 === G.y1 && G.r2 === G.y2) || (G.r1 === G.y2 && G.r2 === G.y1)) return null;
        return { q: `The table is for a curve and a line:\ny = ${G.C}   and   y = ${G.L}.\nWhere do the graphs cross?`, diagram: table([['x', ...XS.map(n)], ['curve y', ...XS.map((x) => n(G.f(x)))], ['line y', ...XS.map((x) => n(G.g(x)))]], 15), a: pts(G.r1, G.y1, G.r2, G.y2),
          x: [['coordinates-swapped', pts(G.y1, G.r1, G.y2, G.r2), 'The coordinates are the wrong way round. The x-coordinate comes first.'], ['paired-the-x-values', pts(G.r1, G.r2, G.y1, G.y2), `Each point needs one x-value and its own y-value. ${n(G.r1)} and ${n(G.r2)} are both x-values.`]],
          why: `The two y-values are equal when x = ${n(G.r1)} and when x = ${n(G.r2)}.` };
      },
      'point-on-both': (r) => {
        const G = meet(r, -6, 6), x = r.pick([G.r1, G.r2]), u = r.pick(XS.filter((z) => z !== G.r1 && z !== G.r2)), v = r.pick(XS.filter((z) => z !== G.r1 && z !== G.r2 && z !== u));
        if (x === 0) return null;
        return { q: `Which point is on **both** graphs?\ny = ${G.C}   and   y = ${G.L}`, a: pt(x, G.f(x)),
          x: [['only-on-the-curve', pt(u, G.f(u)), `This is on the curve only. When x = ${n(u)}, the line gives y = ${n(G.g(u))}.`], ['only-on-the-line', pt(v, G.g(v)), `This is on the line only. When x = ${n(v)}, the curve gives y = ${n(G.f(v))}.`]],
          why: `When x = ${n(x)}, the curve gives y = ${n(G.f(x))} and the line gives y = ${n(G.g(x))} too.` };
      },
      'find-the-y-value': (r) => {
        const G = meet(r, -6, 6), x = G.r1, S = x * x; if (x >= 0 || G.m === 0 || G.c === 0) return null;
        return { q: `The graphs of y = ${G.C} and y = ${G.L} cross where x = ${n(x)}.\nWhat is the y-value there?`, a: `y = ${n(G.y1)}`,
          x: two(r, [['negative-square', `y = ${n(-S + G.c)}`, `(${n(x)})^2 is positive: it is ${S}, not ${n(-S)}.`], ['wrong-sign-of-the-number', `y = ${n(S - G.c)}`, `The curve is y = ${G.C}, so ${G.c > 0 ? `add ${G.c}` : `take away ${-G.c}`}.`], ['wrong-sign-in-the-line', `y = ${n(-G.m * x + G.q)}`, `In the line, ${b(G.m)} × (${n(x)}) is ${n(G.m * x)}, not ${n(-G.m * x)}.`], ['doubled-not-squared', `y = ${n(2 * x + G.c)}`, `This uses ${n(x)} × 2. But x^2 means x × x, which is ${S}.`]]),
          why: `Put x = ${n(x)} into the curve: ${S} ${sg(G.c)} = ${n(G.y1)}. The line gives ${n(G.y1)} too.` };
      },
      'which-equation': (r) => {
        const G = meet(r, -6, 6); if (G.m === 0 || G.c === 0 || G.q === 0 || G.c === G.q) return null;
        return { q: `You draw the graphs of y = ${G.C} and y = ${G.L}.\nWhich equation do the crossing points solve?`, a: `${G.C} = ${G.L}`,
          x: two(r, [['left-out-the-numbers', `x^2 = ${T(G.m, 'x')}`, `The numbers ${n(G.c)} and ${n(G.q)} are part of the equations too. Use all of each one.`], ['used-the-x-axis', `${G.C} = 0`, `This is for the x-axis, which is the line y = 0. Here the line is y = ${G.L}.`], ['changed-the-signs', `${G.C} = ${ex([[-G.m, 'x'], [-G.q, '']])}`, `The signs of the line have been changed. The line is y = ${G.L}, so write it as it is.`], ['added-the-two', `${ex([[1, 'x^2'], [G.c, ''], [G.m, 'x'], [G.q, '']])} = 0`, 'At a crossing point the two y-values are **equal**. Put = between the two expressions. Do not add them.']]),
          why: `Where the graphs cross, both have the same y-value. So ${G.C} = ${G.L}.` };
      },
    },
    spot: {
      'only-one-crossing': (r) => {
        const G = meet(r), s = r.chance(0.7), x = s ? G.r2 : G.r1, y = G.f(x);
        return { q: `The graph shows y = ${G.C} and y = ${G.L}. Write down where they cross.`, diagram: graph(G), lines: [maybe(r, 'Look for the points on both graphs'), `They cross at ${pt(x, y)}`, ['They do not cross anywhere else'], `Answer: ${pt(x, y)} only`], got: `${pt(x, y)} only`, a: pts(G.r1, G.y1, G.r2, G.y2),
          why: `The line crosses the curve twice. There is another point on the ${s ? 'left' : 'right'}.`, fix: [`They also cross at ${s ? pt(G.r1, G.y1) : pt(G.r2, G.y2)}`, `Answer: ${pts(G.r1, G.y1, G.r2, G.y2)}`] };
      },
      'coordinates-swapped': (r) => {
        const G = meet(r), k = r.int(0, 1), P = [[G.r1, G.y1], [G.r2, G.y2]], [x, y] = P[k], [u, v] = P[1 - k]; if (x === y || (x === v && y === u)) return null; const A = k ? [[u, v], [y, x]] : [[y, x], [u, v]];
        const L1 = `One crossing: ${pt(u, v)}`, L2 = [`One crossing: ${pt(y, x)}`];
        return { q: `The graph shows y = ${G.C} and y = ${G.L}. Write down where they cross.`, diagram: graph(G), lines: k ? [L1, [`Other crossing: ${pt(y, x)}`], `Answer: ${pts(...A[0], ...A[1])}`] : [L2, `Other crossing: ${pt(u, v)}`, `Answer: ${pts(...A[0], ...A[1])}`], got: pts(...A[0], ...A[1]), a: pts(G.r1, G.y1, G.r2, G.y2),
          why: `The coordinates are the wrong way round. At this crossing, x = ${n(x)} and y = ${n(y)}.`, fix: [`The x-coordinate comes first: ${pt(x, y)}`, `Answer: ${pts(G.r1, G.y1, G.r2, G.y2)}`] };
      },
      'used-the-x-axis': (r) => {
        const root = r.pick([1, 2]), G = meet(r, -root * root, -root * root); if (G.r1 === -root && G.r2 === root) return null;
        return { q: `Use the graph to solve ${G.C} = ${G.L}.`, diagram: graph(G), lines: [maybe(r, 'The solutions are x-values'), ['The solutions are where the curve crosses the x-axis'], `It crosses at x = ${n(-root)} and x = ${root}`, `Answer: ${xs2(-root, root)}`], got: xs2(-root, root), a: xs2(G.r1, G.r2),
          why: `That solves ${G.C} = 0. This equation needs the points where the curve meets the line.`, fix: [`The graphs cross at ${pts(G.r1, G.y1, G.r2, G.y2)}`, `Answer: ${xs2(G.r1, G.r2)}`] };
      },
      'gave-the-y-values': (r) => {
        const G = meet(r); if (G.y1 === G.y2 || (G.y1 === G.r1 && G.y2 === G.r2) || (G.y1 === G.r2 && G.y2 === G.r1)) return null;
        return { q: `Use the graph to solve ${G.C} = ${G.L}.`, diagram: graph(G), lines: [maybe(r, 'Look where the line meets the curve'), `The graphs cross at ${pts(G.r1, G.y1, G.r2, G.y2)}`, ['The solutions are the y-values'], `Answer: ${xs2(G.y1, G.y2)}`], got: xs2(G.y1, G.y2), a: xs2(G.r1, G.r2),
          why: 'The equation has x in it, so the solutions are the x-values of the crossing points.', fix: ['The solutions are the x-values', `Answer: ${xs2(G.r1, G.r2)}`] };
      },
      'check-a-point': (r) => {
        const G = meet(r, -6, 6), x = r.pick([G.r1, G.r2]), y = G.f(x), S = x * x; if (x >= 0 || G.c === 0 || G.m === 0) return null;
        const line = `Line: ${G.m === 1 ? n(x) : `${b(G.m)} × (${n(x)})`}${G.q ? ` ${sg(G.q)}` : ''} = ${n(y)}, so it is on the line`;
        return { q: `Is ${pt(x, y)} on both graphs?\ny = ${G.C}   and   y = ${G.L}`, lines: [...(r.chance(0.5) ? [line, [`Curve: (${n(x)})^2 ${sg(G.c)} = ${n(-S + G.c)}`]] : [[`Curve: (${n(x)})^2 ${sg(G.c)} = ${n(-S + G.c)}`], line]), 'Answer: no, it is not on the curve'], got: 'no, it is not on the curve', a: 'yes, it is on both graphs',
          why: `(${n(x)})^2 is ${S}, not ${n(-S)}. A negative number squared is positive.`, fix: [`Curve: (${n(x)})^2 ${sg(G.c)} = ${S} ${sg(G.c)} = ${n(y)}`, 'Answer: yes, it is on both graphs'] };
      },
    },
  });
})();
