/* On-screen questions for unit 8.08 Curved and Reciprocal Graphs */
(function () {
  const { play, maybe, fmt: F } = RS;
  const n = F.n, ex = F.expr, b = F.b;
  const range = (a, z) => { const o = []; for (let x = a; x <= z; x++) o.push(x); return o; };
  const FAINT = [205, 210, 218], INK = [20, 24, 33];
  const P = (x, y) => `(${n(x)}, ${n(y)})`;
  /** the bracket (x + a), and the two families k − (x + a)^2 and (x + a)^2 − k */
  const br = (a) => `(${ex([[1, 'x'], [a, '']])})`.replace(/ /g, '\u00a0');
  const EQ = (down, a, k) => (down ? `${k} − ${br(a)}^2` : `${br(a)}^2 − ${k}`);
  const VAL = (down, a, k) => (x) => (down ? k - (x + a) ** 2 : (x + a) ** 2 - k);

  /** a ruled table: rows of cells, the first column bold */
  const table = (rows, lw = 9, cw = 8, rh = 7) => {
    const nc = rows[0].length - 1, W = lw + cw * nc, H = rh * rows.length;
    return { w: W + 1, h: H + 1, alt: 'A table of values. ' + rows.map((row) => `${row[0]}: ${row.slice(1).join(', ')}`).join('. '), draw: (d) => {
      for (let i = 0; i <= rows.length; i++) d.line(0.5, 0.5 + i * rh, 0.5 + W, 0.5 + i * rh, { w: 0.25 });
      d.line(0.5, 0.5, 0.5, 0.5 + H, { w: 0.25 });
      for (let j = 0; j <= nc; j++) d.line(0.5 + lw + j * cw, 0.5, 0.5 + lw + j * cw, 0.5 + H, { w: 0.25 });
      rows.forEach((row, i) => { d.text(String(row[0]), 0.5 + lw / 2, 0.5 + i * rh + rh / 2, { size: 8, bold: true }); row.slice(1).forEach((c, j) => d.text(String(c), 0.5 + lw + j * cw + cw / 2, 0.5 + i * rh + rh / 2, { size: 8 })); });
    } };
  };

  /** a graph on a numbered grid. The numbers sit along the bottom and left edges, so no curve runs through them.
      fs: functions drawn as smooth curves; join: point lists drawn with straight lines; dots: points; line: a horizontal line y = line */
  const plot = (o) => {
    const { x0, x1, y0, y1, ux, uy, xs = 1, ys = 2, alt } = o, left = 8, top = 6;
    const X = (x) => left + (x - x0) * ux, Y = (y) => top + (y1 - y) * uy;
    return { w: left + (x1 - x0) * ux + 5, h: top + (y1 - y0) * uy + 7, alt, draw: (d) => {
      if (o.half) for (let x = x0 + 0.5; x < x1; x++) d.line(X(x), Y(y0), X(x), Y(y1), { w: 0.08, color: FAINT });
      for (let x = x0; x <= x1; x++) d.line(X(x), Y(y0), X(x), Y(y1), { w: 0.15, color: FAINT });
      for (let y = y0; y <= y1; y++) d.line(X(x0), Y(y), X(x1), Y(y), { w: 0.15, color: FAINT });
      d.line(X(x0), Y(0), X(x1), Y(0), { w: 0.35 }); d.line(X(0), Y(y0), X(0), Y(y1), { w: 0.35 });
      for (let x = Math.ceil(x0 / xs) * xs; x <= x1; x += xs) d.text(n(x), X(x), Y(y0) + 3.6, { size: 8 });
      for (let y = Math.ceil(y0 / ys) * ys; y <= y1; y += ys) d.text(n(y), X(x0) - 1.4, Y(y), { size: 8, align: 'right' });
      d.text('x', X(x1) + 2.4, Y(0), { size: 8 }); d.text('y', X(0), Y(y1) - 3, { size: 8 });
      (o.fs || []).forEach((f) => {
        let part = []; const flush = () => { if (part.length > 1) d.poly(part, { open: true, w: 0.5 }); part = []; };
        for (let i = 0; i <= 240; i++) { const x = x0 + (x1 - x0) * i / 240, y = f(x); if (y >= y0 - 1e-9 && y <= y1 + 1e-9) part.push([X(x), Y(y)]); else flush(); }
        flush();
      });
      (o.join || []).forEach((pts) => d.poly(pts.map(([x, y]) => [X(x), Y(y)]), { open: true, w: 0.5 }));
      if (o.line !== undefined) d.line(X(x0), Y(o.line), X(x1), Y(o.line), { w: 0.5, dash: true, color: d.col });
      (o.dots || []).forEach(([x, y]) => d.circle(X(x), Y(y), 0.8, { fill: INK }));
    } };
  };

  /* ---------- 8.08.01 Plotting harder quadratics ---------- */
  const card = (down, a, k) => plot({ x0: -5, x1: 5, y0: -7, y1: 7, ux: 3.3, uy: 2.7, xs: 2, ys: 2, fs: [VAL(down, a, k)], alt: `${down ? 'An upside-down U' : 'A U shape'} with its turning point at ${P(-a, down ? k : -k)}` });
  const shape = (down, a, k) => `${down ? '∩' : 'U'} shape, turning point ${P(-a, down ? k : -k)}`;

  play('8.08.01', {
    quick: {
      'value-down': (r) => {
        const a = r.int(1, 4), t = -r.int(2, 5), v = t - a, k = r.int(5, 12); if (v < -8) return null;
        return { q: `y = ${EQ(true, a, k)}\nWhat is y when x = ${n(v)}?`, a: n(k - t * t),
          x: [['negative-square', n(k + t * t), `${b(t)}^2 = ${t * t}, not ${n(-t * t)}. A negative times a negative is positive.`],
            r.chance(0.5) ? ['squared-the-parts', n(k - v * v - a * a), `This squares ${n(v)} and ${a} separately. Add them first, then square.`] : ['doubled', n(k - 2 * t), `This doubles ${n(t)}. Squaring means ${n(t)} × ${b(t)}.`]],
          why: `${n(v)} + ${a} = ${n(t)}. Then ${b(t)}^2 = ${t * t}, so y = ${k} − ${t * t} = ${n(k - t * t)}.` };
      },
      'value-up': (r) => {
        const a = r.int(1, 4), v = -r.int(1, 3), t = v - a, k = r.int(2, 6);
        const x = r.shuffle([['negative-square', n(-t * t - k), `${b(t)}^2 = ${t * t}, not ${n(-t * t)}. A negative times a negative is positive.`], ['subtracted-first', n((t - k) ** 2), `This takes away ${k} before squaring. Square the bracket first, then take away ${k}.`], ['added-in-bracket', n((v + a) ** 2 - k), `The bracket is ${n(v)} − ${a}, which is ${n(t)}. This works out ${n(v)} + ${a}.`]]).slice(0, 2);
        return { q: `y = ${EQ(false, -a, k)}\nWhat is y when x = ${n(v)}?`, a: n(t * t - k), x, why: `${n(v)} − ${a} = ${n(t)}. Then ${b(t)}^2 = ${t * t}, so y = ${t * t} − ${k} = ${n(t * t - k)}.` };
      },
      'turning-point': (r) => {
        const down = r.chance(0.5), a = r.int(1, 5) * r.sign(), k = r.int(2, 9), y = down ? k : -k; if (Math.abs(a) === k) return null;
        return { q: `What is the ${down ? 'maximum' : 'minimum'} point of the graph y = ${EQ(down, a, k)}?`, a: P(-a, y),
          x: [['wrong-sign', P(a, y), `At x = ${n(a)} the bracket is ${n(2 * a)}. The turning point is where the bracket is 0.`], ['swapped-coordinates', P(y, -a), 'The numbers are right but in the wrong order. The x-value comes first.']],
          why: `The bracket is 0 when x = ${n(-a)}. Then y = ${n(y)}, so the point is ${P(-a, y)}.` };
      },
      'which-graph': (r) => {
        const down = r.chance(0.5), a = r.int(1, 3) * r.sign(), k = r.int(3, 6);
        return { q: `Which graph shows y = ${EQ(down, a, k)}?`, a: shape(down, a, k),
          x: [['wrong-side', shape(down, -a, k), `The turning point is on the wrong side. ${br(a)} is 0 when x = ${n(-a)}.`], ['upside-down', shape(!down, a, k), down ? 'There is a minus sign in front of the squared bracket, so the curve has a highest point.' : 'The squared bracket is positive, so the curve has a lowest point.']],
          pics: [card(down, a, k), card(down, -a, k), card(!down, a, k)], why: `The bracket is 0 when x = ${n(-a)}, so the turning point is ${P(-a, down ? k : -k)}. The curve is ${down ? '∩' : 'U'}-shaped.` };
      },
      'line-of-symmetry': (r) => {
        const down = r.chance(0.5), a = r.int(1, 3) * r.sign(), k = r.int(4, 9), c = -a, f = VAL(down, a, k), s = r.int(-3, -2), xs = range(c + s, c + s + 5);
        return { q: `The table is for y = ${EQ(down, a, k)}.\nWhat is the line of symmetry of the graph?`, diagram: table([['x', ...xs.map(n)], ['y', ...xs.map((x) => n(f(x)))]]), a: `x = ${n(c)}`,
          x: [['horizontal-line', `y = ${n(c)}`, 'This is a horizontal line. The line of symmetry goes straight up through the turning point.'], ['always-the-y-axis', 'x = 0', `The y-axis is the line of symmetry for y = x^2. Here the y-values match on each side of a different line.`]],
          why: `The y-values match on each side of x = ${n(c)}: ${n(f(c - 1))} and ${n(f(c + 1))}. The line goes through the turning point.` };
      },
      'wrong-value': (r) => {
        const a = r.int(1, 3), k = r.int(5, 9), c = -a, f = VAL(true, a, k), xs = range(c - 3, c + 3), t = -r.int(2, 3), bad = c + t, ys = xs.map((x) => (x === bad ? k + t * t : f(x)));
        return { q: `One y-value is wrong in this table for y = ${EQ(true, a, k)}.\nWhere is the mistake?`, diagram: table([['x', ...xs.map(n)], ['y', ...ys.map(n)]]), a: `At x = ${n(bad)}`,
          x: [['checked-the-partner', `At x = ${n(c - t)}`, `The y-values at x = ${n(c - t)} and x = ${n(bad)} should match, but this one is right: ${k} − ${t * t} = ${n(k - t * t)}.`], ['blamed-the-turning-point', `At x = ${n(c)}`, `This is the turning point. The bracket is 0, so y = ${k} is right.`]],
          why: `At x = ${n(bad)} the bracket is ${n(t)} and ${b(t)}^2 = ${t * t}. So y = ${k} − ${t * t} = ${n(k - t * t)}, not ${k + t * t}.` };
      },
      'how-to-join': (r) => {
        /* only the four points nearest the turning point, on a big scale, so the dip between the two middle points is easy to see */
        const s = r.sign(), p = r.int(-2, 1), q = s > 0 ? r.int(-2, 1) : r.int(-1, 2), f = (x) => s * (x * x - (2 * p + 1) * x + p * p + p) + q, dots = range(p - 1, p + 2).map((x) => [x, f(x)]);
        const base = { x0: p - 2, x1: p + 3, y0: s > 0 ? q - 1 : q - 3, y1: s > 0 ? q + 3 : q + 1, ux: 7, uy: 10, xs: 1, ys: 1, dots };
        const ends = (g) => g, flat = (x) => (x > p && x < p + 1 ? q : f(x));
        return { q: `These points are on y = ${ex([[s, 'x^2'], [-s * (2 * p + 1), 'x'], [s * (p * p + p) + q, '']])}.\nWhich graph is drawn correctly?`, a: 'One smooth curve that bends at the turning point',
          x: [['used-a-ruler', 'Straight lines from point to point', 'A quadratic graph is a smooth curve. Do not use a ruler.'], ['flat-turning-point', `A curve with a flat ${s > 0 ? 'bottom' : 'top'}`, `The curve keeps bending between the two ${s > 0 ? 'lowest' : 'highest'} points. It is never flat like this.`]],
          pics: [plot({ ...base, fs: [ends(f)], alt: 'The points joined with one smooth curve' }), plot({ ...base, join: [dots], alt: 'The points joined with straight lines' }), plot({ ...base, fs: [ends(flat)], alt: `The points joined with a curve that has a flat ${s > 0 ? 'bottom' : 'top'}` })],
          why: `Join the points with one smooth curve. It goes a little ${s > 0 ? 'below the two lowest' : 'above the two highest'} points.` };
      },
    },
    spot: {
      'squared-the-parts': (r) => {
        const a = r.int(1, 4), t = -r.int(1, 4), v = t - a, k = r.int(5, 12), w = v * v + a * a;
        return { q: `y = ${EQ(true, a, k)}. Find y when x = ${n(v)}.`, lines: [maybe(r, `y = ${k} − (${n(v)} + ${a})^2`), [`(${n(v)} + ${a})^2 = ${v * v} + ${a * a}`], maybe(r, `${v * v} + ${a * a} = ${w}`), `y = ${k} − ${w} = ${n(k - w)}`], got: n(k - w), a: n(k - t * t),
          why: 'Each number was squared on its own. Work out the bracket first, then square the answer.', fix: [`(${n(v)} + ${a})^2 = ${b(t)}^2 = ${t * t}`, `y = ${k} − ${t * t} = ${n(k - t * t)}`] };
      },
      'negative-square': (r) => {
        const a = r.int(1, 4), t = -r.int(2, 5), v = t - a, k = r.int(5, 12);
        return { q: `y = ${EQ(true, a, k)}. Find y when x = ${n(v)}.`, lines: [`${n(v)} + ${a} = ${n(t)}`, [`${b(t)}^2 = ${n(-t * t)}`], `y = ${k} − ${b(-t * t)}`, `y = ${k + t * t}`], got: n(k + t * t), a: n(k - t * t),
          why: `A negative times a negative is positive, so ${b(t)}^2 is positive.`, fix: [`${b(t)}^2 = ${t * t}`, `y = ${k} − ${t * t}`, `y = ${n(k - t * t)}`] };
      },
      'lost-negative-answer': (r) => {
        const a = r.int(1, 4) * r.sign(), t = r.int(3, 5) * r.sign(), v = t - a, k = r.int(4, 8); if (k >= t * t || v === 0) return null;
        return { q: `y = ${EQ(true, a, k)}. Find y when x = ${n(v)}.`, lines: [`${n(v)} ${F.signed(a)} = ${n(t)}`, `${b(t)}^2 = ${t * t}`, [`${k} − ${t * t} = ${t * t - k}`], `y = ${t * t - k}`], got: n(t * t - k), a: n(k - t * t),
          why: `${t * t} is bigger than ${k}, so ${k} − ${t * t} is negative.`, fix: [`${k} − ${t * t} = ${n(k - t * t)}`, `y = ${n(k - t * t)}`] };
      },
      'added-negatives': (r) => {
        const a = r.int(1, 3), v = -r.int(a + 1, 6), t = v + a, w = v - a, k = r.int(3, 9);
        return { q: `y = ${EQ(false, a, k)}. Find y when x = ${n(v)}.`, lines: [[`${n(v)} + ${a} = ${n(w)}`], `${b(w)}^2 = ${w * w}`, `y = ${w * w} − ${k} = ${n(w * w - k)}`], got: n(w * w - k), a: n(t * t - k),
          why: `Start at ${n(v)} and add ${a}. You move up the number line towards 0.`, fix: [`${n(v)} + ${a} = ${n(t)}`, `${b(t)}^2 = ${t * t}`, `y = ${t * t} − ${k} = ${n(t * t - k)}`] };
      },
      'wrong-turning-point': (r) => {
        const down = r.chance(0.5), a = r.int(1, 6) * r.sign(), k = r.int(2, 9), y = down ? k : -k;
        return { q: `Find the ${down ? 'maximum' : 'minimum'} point of y = ${EQ(down, a, k)}.`, lines: [`At the turning point, ${ex([[1, 'x'], [a, '']])} = 0`, [`So x = ${n(a)}`], maybe(r, `When the bracket is 0, y = ${n(y)}`), `The ${down ? 'maximum' : 'minimum'} point is ${P(a, y)}`], got: P(a, y), a: P(-a, y),
          why: `If x = ${n(a)}, the bracket is ${n(2 * a)}, not 0.`, fix: [`So x = ${n(-a)}`, `The ${down ? 'maximum' : 'minimum'} point is ${P(-a, y)}`] };
      },
    },
  });

  /* ---------- 8.08.02 Reciprocal graphs ---------- */
  const RK = [6, 8, 10, 12, 15, 16, 18, 20, 24, 30, 36];
  const divs = (k) => range(2, k - 1).filter((d) => k % d === 0);
  const recip = (k, o = {}) => {
    const M = 6, base = { x0: -M, x1: M, y0: -M, y1: M, ux: 3, uy: 3, xs: 2, ys: 2 }, f = (x) => (Math.abs(x) < 1e-9 ? 99 : k / x);
    if (!o.joined) return plot({ ...base, fs: [f], alt: `Two separate branches, ${k > 0 ? 'top right and bottom left' : 'top left and bottom right'}` });
    const c = k / 5, lo = [], hi = []; for (let x = -M; x <= -c + 1e-9; x += (M - c) / 40) { lo.push([x, k / x]); hi.unshift([-x, -k / x]); }
    return plot({ ...base, join: [lo.concat(hi)], alt: 'Two branches joined by a line through the middle' });
  };

  play('8.08.02', {
    quick: {
      'negative-x': (r) => {
        const k = r.pick(RK), d = r.pick(divs(k)), y = k / d; if (k - d === y) return null;
        return { q: `y = {${k}|x}\nWhat is y when x = ${n(-d)}?`, a: n(-y),
          x: [['lost-the-negative', n(y), 'The size is right. A positive divided by a negative is negative.'], r.chance(0.5) ? ['multiplied', n(-k * d), `This is ${k} × ${b(-d)}. The fraction line means divide.`] : ['added', n(k - d), `This is ${k} + ${b(-d)}. The fraction line means divide.`]],
          why: `y = ${k} ÷ ${b(-d)} = ${n(-y)}.` };
      },
      'decimal-x': (r) => {
        const k = r.pick([2, 3, 4, 5, 6, 7, 8, 9, 10, 12]), [v, m, w] = r.pick([[0.5, 2, 'halves'], [0.5, 2, 'halves'], [0.25, 4, 'quarters']]), neg = r.chance(0.35), s = neg ? -1 : 1; if (!Number.isInteger(k / m * 100) || k / m === 1) return null;
        return { q: `y = {${k}|x}\nWhat is y when x = ${n(s * v)}?`, a: n(s * k * m),
          x: [['multiplied-by-x', n(s * k / m), `This is ${k} × ${b(s * v)}. The fraction line means divide.`], neg ? ['lost-the-negative', n(k * m), 'The size is right. A positive divided by a negative is negative.'] : ['subtracted', n(k - v), `This is ${k} − ${n(v)}. The fraction line means divide.`]],
          why: `There are ${m} ${w} in 1, so ${k} ÷ ${n(v)} = ${k * m}.${neg ? ` Dividing by a negative gives ${n(-k * m)}.` : ''}` };
      },
      'find-k': (r) => {
        const p = r.int(2, 9), q = r.int(2, 9), neg = r.chance(0.5), s = neg ? -1 : 1; if (p === q || (p + q) === p * q) return null; const ratio = Math.max(p, q) / Math.min(p, q), div = !neg && Number.isInteger(ratio);
        return { q: `The point ${P(s * p, s * q)} is on the graph of y = {k|x}.\nWhat is k?`, a: n(p * q),
          x: [['added', n(s * (p + q)), 'This adds the coordinates. For this graph you multiply them: x × y = k.'], neg ? ['wrong-sign', n(-p * q), 'A negative times a negative is positive.'] : div ? ['divided', n(ratio), 'This divides the coordinates. For this graph, x × y = k.'] : ['gave-the-y-value', n(q), `This is only the y-value. For this graph, x × y = k.`]],
          why: `x × y = k, so k = ${n(s * p)} × ${b(s * q)} = ${p * q}.` };
      },
      'x-is-zero': (r) => {
        const k = r.pick([2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 16, 18, 20]);
        return { q: `You are drawing y = {${k}|x}.\nWhat do you plot when x = 0?`, a: 'No point at all',
          x: [['answer-is-zero', 'The point (0, 0)', `${k} ÷ 0 is not 0. You cannot divide by 0.`], ['answer-is-k', `The point (0, ${k})`, `This treats ${k} ÷ 0 as ${k}. You cannot divide by 0.`]],
          why: 'You cannot divide by 0, so there is no y-value when x = 0. The graph has a gap there.' };
      },
      'which-graph': (r) => {
        const k = r.pick([2, 3, 4, 5, 6, 7, 8, 9, 10, 12]);
        return { q: `Which graph shows y = {${k}|x}?`, a: 'Two separate curves, top right and bottom left',
          x: [['wrong-quadrants', 'Two separate curves, top left and bottom right', `When x is positive, ${k} ÷ x is positive too. So one curve must be top right.`], ['joined-the-branches', 'One line joined through the middle', 'The two parts must not be joined. There is no point at x = 0.']],
          pics: [recip(k), recip(-k), recip(k, { joined: true })], why: `x and y are both positive or both negative, because x × y = ${k}. There is a gap at x = 0.` };
      },
      'on-the-graph': (r) => {
        const k = r.pick(RK), d = r.pick(divs(k)), y = k / d, add = r.pick(divs(k)); if (k - add === k / add) return null;
        return { q: `Which point is on the graph of y = {${k}|x}?`, a: P(-d, -y),
          x: [['wrong-sign', P(-d, y), `${n(-d)} × ${y} = ${n(-k)}. x × y must be positive ${k}.`], ['adds-to-k', P(add, k - add), `These add up to ${k}. They must multiply to make ${k}.`]],
          why: `x × y must be ${k}, and ${n(-d)} × ${b(-y)} = ${k}.` };
      },
      'large-x': (r) => {
        const k = r.pick([2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 16, 18, 20]);
        return { q: `Look at the top right part of the graph y = {${k}|x}.\nWhat happens as x gets bigger and bigger?`, a: 'It gets closer to the x-axis but never touches it',
          x: [['reaches-zero', 'It meets the x-axis and then stops', `y would have to be 0, but ${k} ÷ x is never 0.`], ['goes-up', 'It goes up and away from the x-axis', `Dividing ${k} by a bigger number gives a smaller answer, so y goes down.`]],
          why: `${k} ÷ x gets smaller and smaller, but it is never 0.` };
      },
    },
    spot: {
      'lost-the-negative': (r) => {
        const k = r.pick(RK), d = r.pick(divs(k)), y = k / d;
        return { q: `Find the point on y = {${k}|x} where x = ${n(-d)}.`, lines: [`y = ${k} ÷ ${b(-d)}`, [`${k} ÷ ${b(-d)} = ${y}`], maybe(r, `y = ${y}`), `The point is ${P(-d, y)}`], got: P(-d, y), a: P(-d, -y),
          why: 'A positive divided by a negative is negative.', fix: [`${k} ÷ ${b(-d)} = ${n(-y)}`, `The point is ${P(-d, -y)}`] };
      },
      'divided-by-half': (r) => {
        const k = r.int(3, 20), q4 = r.chance(0.3), v = q4 ? 0.25 : 0.5, m = q4 ? 4 : 2; if (q4 && k % 2) return null;
        return { q: `Find y on the graph y = {${k}|x} when x = ${n(v)}.`, lines: [maybe(r, `y = ${k} ÷ x`), [`${k} ÷ ${n(v)} = ${n(k / m)}`], `y = ${n(k / m)}`], got: n(k / m), a: n(k * m),
          why: `Dividing by ${n(v)} is not the same as dividing by ${m}. There are ${m} lots of ${n(v)} in every 1.`, fix: [`${k} ÷ ${n(v)} = ${k * m}`, `y = ${k * m}`] };
      },
      'added-for-k': (r) => {
        const p = r.int(2, 9), q = r.int(2, 9), neg = r.chance(0.3), s = neg ? -1 : 1; if (p + q === p * q) return null;
        return { q: `The point ${P(s * p, s * q)} is on y = {k|x}. Find k.`, lines: [maybe(r, `x = ${n(s * p)} and y = ${n(s * q)}`), ['k = x + y'], `k = ${n(s * p)} + ${b(s * q)}`, `k = ${n(s * (p + q))}`], got: n(s * (p + q)), a: n(p * q),
          why: 'y = {k|x} means k is shared into x parts, so k = x × y.', fix: ['k = x × y', `k = ${n(s * p)} × ${b(s * q)}`, `k = ${p * q}`] };
      },
      'divided-by-zero': (r) => {
        const k = r.pick(RK), d = r.pick(divs(k));
        return { q: `Fill in the table for y = {${k}|x} when x = ${n(-d)}, 0 and ${d}. What do you plot at x = 0?`, lines: [`${k} ÷ ${b(-d)} = ${n(-k / d)}`, maybe(r, `${k} ÷ ${d} = ${k / d}`), [`${k} ÷ 0 = 0`], 'At x = 0 plot (0, 0)'], got: '(0, 0)', a: 'no point',
          why: 'You cannot divide by 0. The graph has a gap at x = 0.', fix: [`${k} ÷ 0 has no answer`, 'At x = 0 there is no point'] };
      },
      'multiplied-for-x': (r) => {
        const k = r.pick(RK), d = r.pick(divs(k)), s = r.chance(0.4) ? -1 : 1;
        return { q: `The point (a, ${n(s * d)}) is on y = {${k}|x}. Find a.`, lines: [[`a = ${k} × ${b(s * d)}`], `a = ${n(s * k * d)}`], got: n(s * k * d), a: n(s * k / d),
          why: `a × ${b(s * d)} must make ${k}, so divide ${k} by ${n(s * d)}.`, fix: [`a = ${k} ÷ ${b(s * d)}`, `a = ${n(s * k / d)}`] };
      },
    },
  });

  /* ---------- 8.08.03 Solving equations with graphs ---------- */
  /* y = (x − p)^2 + q written out: x^2 − 2px + (p^2 + q) */
  const quad = (p, q) => ex([[1, 'x^2'], [-2 * p, 'x'], [p * p + q, '']]);
  const est = (v) => n(F.round(v, 1));
  const two = (u, v, s = '=') => `x ${s} ${u} or x ${s} ${v}`;
  const curve = (p, q, line) => plot({ x0: Math.min(p - 4, 0), x1: Math.max(p + 4, 0), y0: q - 1, y1: q + 10, ux: 6, uy: 4, half: true, fs: [(x) => (Math.abs(x - p) > 3.2 ? NaN : (x - p) ** 2 + q)], line, alt: `The curve y = ${quad(p, q).replace(/\^2/g, ' squared')} on a grid${line === undefined ? '' : `, with the line y = ${n(line)}`}` });
  /** whole-number solutions, and whole-number x-axis crossings that are different */
  const whole = (r) => { const p = r.int(-2, 3), [q, d] = r.pick([[-4, 1], [-4, 9], [-1, 4], [-1, 9]]), k = q + d, m = Math.sqrt(d), z = Math.sqrt(-q); return { p, q, k, r1: p - m, r2: p + m, z1: p - z, z2: p + z, e: quad(p, q) }; };
  /** solutions that need reading to 1 decimal place; the left one is negative and clearly between grid lines.
      slip: the left one read the wrong way from the number on its left, so −0.7 becomes −1.3 */
  const near = (r) => { const p = r.int(-1, 2), q = r.int(-4, -1), d = r.pick([2, 3, 5, 6, 7, 8]), k = q + d, m = Math.sqrt(d), r1 = p - m, r2 = p + m, f1 = Math.abs(r1) % 1; if (r1 > -0.2 || r2 < 0.2 || f1 < 0.15 || f1 > 0.85 || Math.abs(f1 - 0.5) < 0.06 || k === 0) return null; return { p, q, k, r1, r2, slip: 2 * Math.floor(r1) - r1, e: quad(p, q) }; };

  play('8.08.03', {
    quick: {
      'read-two-solutions': (r) => {
        const g = whole(r); if (g.p === 0 || g.r1 === -g.r2) return null;
        return { q: `Use the graph to solve ${g.e} = ${n(g.k)}.`, diagram: curve(g.p, g.q, g.k), a: two(n(g.r1), n(g.r2)),
          x: [['used-the-x-axis', two(n(g.z1), n(g.z2)), `This is where the curve crosses the x-axis, so it solves ${g.e} = 0.`], ['wrong-signs', two(n(-g.r2), n(-g.r1)), 'The signs are the wrong way round. Numbers left of 0 are negative.']],
          why: `The curve meets the line y = ${n(g.k)} at x = ${n(g.r1)} and x = ${n(g.r2)}.` };
      },
      'read-one-decimal': (r) => {
        const g = near(r); if (!g || (g.p === 0 && Number.isInteger(Math.sqrt(-g.q)))) return null; const zz = [g.p - Math.sqrt(-g.q), g.p + Math.sqrt(-g.q)];
        return { q: `Use the graph to solve ${g.e} = ${n(g.k)}.\nGive your answers to 1 decimal place.`, diagram: curve(g.p, g.q, g.k), a: two(est(g.r1), est(g.r2), '≈'),
          x: [['negative-scale-wrong-way', two(est(g.slip), est(g.r2), '≈'), `Look at the left answer. It is between ${n(Math.floor(g.r1))} and ${n(Math.ceil(g.r1))}. Count to the left from ${n(Math.ceil(g.r1))}.`], Number.isInteger(zz[0]) ? ['wrong-signs', two(est(-g.r2), est(-g.r1), '≈'), 'The signs are the wrong way round. Numbers left of 0 are negative.'] : ['used-the-x-axis', two(est(zz[0]), est(zz[1]), '≈'), `This is where the curve crosses the x-axis. Look where it meets y = ${n(g.k)}.`]],
          why: `The curve meets the line y = ${n(g.k)} at about x = ${est(g.r1)} and x = ${est(g.r2)}.` };
      },
      'which-line': (r) => {
        const p = r.int(-3, 3), q = r.int(-6, 4), k = r.int(1, 9) * r.sign(); if (k <= q || k === p * p + q) return null; const c = p * p + q;
        return { q: `You have drawn the graph of y = ${quad(p, q)}.\nWhich line do you draw to solve ${quad(p, q)} = ${n(k)}?`, a: `y = ${n(k)}`,
          x: [['vertical-line', `x = ${n(k)}`, `This line goes straight up. The curve's y-value must be ${n(k)}, so you need a horizontal line.`], ['changed-the-sign', `y = ${n(-k)}`, `The equation says the curve equals ${n(k)}, so use ${n(k)}. Do not change its sign.`]],
          why: `y is the same as ${quad(p, q)}, so y must be ${n(k)}. Draw the horizontal line y = ${n(k)}.` };
      },
      'how-many-solutions': (r) => {
        const p = r.int(-2, 2), q = r.int(-4, -1), t = r.int(0, 2), k = t === 0 ? q - r.int(1, 4) : t === 1 ? q : q + r.int(1, 7), OPT = ['None', 'One', 'Two'];
        const FB = [['line-misses', `The line y = ${n(k)} does touch or cross the curve. Look at the lowest point.`], ['found-one-only', t === 2 ? 'The line crosses the curve on both sides. Look for a second crossing.' : `A horizontal line below the curve does not meet it at all.`], ['always-two', t === 1 ? 'The line only touches the curve at the lowest point.' : `The line y = ${n(k)} is below the lowest point of the curve.`]];
        return { q: `The graph shows y = ${quad(p, q)}.\nHow many solutions does ${quad(p, q)} = ${n(k)} have?`, diagram: curve(p, q), a: OPT[t], x: [0, 1, 2].filter((i) => i !== t).map((i) => [FB[i][0], OPT[i], FB[i][1]]),
          why: `The lowest point is ${P(p, q)}. The line y = ${n(k)} ${t === 0 ? 'is below it, so it never meets the curve' : t === 1 ? 'touches the curve there, and nowhere else' : 'is above it, so it crosses the curve twice'}.` };
      },
      'one-solution-value': (r) => {
        const p = r.int(-3, 3), q = r.int(-4, -1), y0 = p * p + q, z = y0 <= q + 9 && y0 !== q ? y0 : null; if (p === q || p === 0 || z === null || z === p) return null;
        return { q: `The graph shows y = ${quad(p, q)}.\n${quad(p, q)} = c has exactly one solution. What is c?`, diagram: curve(p, q), a: `c = ${n(q)}`,
          x: [['used-the-x-value', `c = ${n(p)}`, `This is the x-value of the lowest point. The line is y = c, so you need the y-value.`], ['used-the-y-axis', `c = ${n(z)}`, `This is where the curve crosses the y-axis. The line y = ${n(z)} meets the curve twice.`]],
          why: `The line y = c must just touch the curve at its lowest point, ${P(p, q)}. So c = ${n(q)}.` };
      },
      'crossing-points': (r) => {
        const g = whole(r); if (g.r1 === g.k || g.r2 === g.k) return null;
        return { q: `The line y = ${n(g.k)} crosses the curve y = ${g.e} at ${P(g.r1, g.k)} and ${P(g.r2, g.k)}.\nWhat are the solutions of ${g.e} = ${n(g.k)}?`, a: two(n(g.r1), n(g.r2)),
          x: [['mixed-x-and-y', `x = ${n(g.r1)} or x = ${n(g.k)}`, `This uses both numbers from the first point. ${n(g.k)} is the y-value of the line, not a solution.`], ['only-one-point', `x = ${n(g.r2)} only`, `The line crosses the curve twice, so there are two solutions.`]],
          why: 'The solutions are the x-values of both crossing points.' };
      },
    },
    spot: {
      'vertical-line': (r) => {
        const p = r.int(-3, 6), q = r.int(-4, -1), m = r.int(1, 3), g = { p, q, k: q + m * m, r1: p - m, r2: p + m, e: quad(p, q) }, y = (g.k - g.p) ** 2 + g.q; if (g.k === 0 || g.k < g.p - 3 || g.k > g.p + 3 || y === g.r1 || y === g.r2) return null;
        return { q: `Use the graph to solve ${g.e} = ${n(g.k)}.`, diagram: curve(g.p, g.q), lines: [[`Draw the line x = ${n(g.k)} to solve it`], maybe(r, `x = ${n(g.k)} is a vertical line`), `The line meets the curve at ${P(g.k, y)}`, `The solution is x = ${n(y)}`], got: `x = ${n(y)}`, a: two(n(g.r1), n(g.r2)),
          why: `The curve must be equal to ${n(g.k)}, and the curve is y. So the line is y = ${n(g.k)}.`, fix: [`Draw the line y = ${n(g.k)} to solve it`, `It meets the curve at ${P(g.r1, g.k)} and ${P(g.r2, g.k)}`, `The solutions are ${two(n(g.r1), n(g.r2))}`] };
      },
      'only-one-crossing': (r) => {
        const g = whole(r);
        return { q: `Use the graph to solve ${g.e} = ${n(g.k)}.`, diagram: curve(g.p, g.q, g.k), lines: [maybe(r, `Use the line y = ${n(g.k)}`), `It crosses the curve at ${P(g.r2, g.k)}`, ['There are no other crossings'], `The only solution is x = ${n(g.r2)}`], got: `x = ${n(g.r2)}`, a: two(n(g.r1), n(g.r2)),
          why: 'The line crosses the curve on both sides. There are two solutions.', fix: [`It also crosses at ${P(g.r1, g.k)}`, `The solutions are ${two(n(g.r1), n(g.r2))}`] };
      },
      'used-the-x-axis': (r) => {
        const g = whole(r);
        return { q: `Use the graph to solve ${g.e} = ${n(g.k)}.`, diagram: curve(g.p, g.q, r.chance(0.5) ? g.k : undefined), lines: [['The solutions are where the curve crosses the x-axis'], `It crosses at x = ${n(g.z1)} and x = ${n(g.z2)}`, `The solutions are ${two(n(g.z1), n(g.z2))}`], got: two(n(g.z1), n(g.z2)), a: two(n(g.r1), n(g.r2)),
          why: `On the x-axis, y = 0. Here y must be ${n(g.k)}.`, fix: [`The solutions are where the curve crosses the line y = ${n(g.k)}`, `The solutions are ${two(n(g.r1), n(g.r2))}`] };
      },
      'wrong-coordinate-for-c': (r) => {
        const p = r.int(-4, 4), q = r.int(-4, -1); if (p === q || p === 0) return null;
        return { q: `The graph shows y = ${quad(p, q)}. Find c so that ${quad(p, q)} = c has exactly one solution.`, diagram: curve(p, q), lines: [maybe(r, `The line y = c must just touch the curve`), `The lowest point is ${P(p, q)}`, [`c is the x-value, ${n(p)}`], `c = ${n(p)}`], got: `c = ${n(p)}`, a: `c = ${n(q)}`,
          why: 'The line is y = c, so c is the y-value of the lowest point.', fix: [`c is the y-value, ${n(q)}`, `c = ${n(q)}`] };
      },
      'negative-scale-wrong-way': (r) => {
        const g = near(r); if (!g) return null; const L = [`The left crossing is at x ≈ ${est(g.slip)}`], R = `The right crossing is at x ≈ ${est(g.r2)}`;
        return { q: `Use the graph to solve ${g.e} = ${n(g.k)}. Give your answers to 1 decimal place.`, diagram: curve(g.p, g.q, g.k), lines: [maybe(r, `The line is y = ${n(g.k)}`), ...(r.chance(0.6) ? [R, L] : [L, R]), two(est(g.slip), est(g.r2), '≈')], got: two(est(g.slip), est(g.r2), '≈'), a: two(est(g.r1), est(g.r2), '≈'),
          why: `The left crossing is between ${n(Math.floor(g.r1))} and ${n(Math.ceil(g.r1))}. The numbers go down as you move left.`, fix: [`The left crossing is at x ≈ ${est(g.r1)}`, two(est(g.r1), est(g.r2), '≈')] };
      },
    },
  });
})();
