/* Quick test and Spot the mistake · Year 6 · Unit 6.12 Graphs in Four Quadrants */
(function () {
  const { play, maybe, fmt: F } = RS;
  const n = F.n, b = F.b, ex = F.expr;
  const FAINT = [205, 210, 218];
  const pt = (x, y) => `(${n(x)}, ${n(y)})`;
  const eqn = (m, c) => 'y = ' + ex([[m, 'x'], [c, '']]);
  const range = (a, z) => { const o = []; for (let x = a; x <= z; x++) o.push(x); return o; };
  const two = (r, a, list) => { const o = [], seen = [a]; for (const c of r.shuffle(list)) if (!seen.includes(c[1]) && o.length < 2) { o.push(c); seen.push(c[1]); } return o.length === 2 ? o : null; };

  /** a grid from −k to k, numbered along its edges. v / h: vertical and horizontal lines [[value, label]], lines: [[m, c]], dots: [[x, y, label]] */
  const grid = (o) => {
    const k = o.k || 5, u = o.u || 5, L = 8, T = 6, S = 2 * k * u, X = (x) => L + (x + k) * u, Y = (y) => T + (k - y) * u;
    return { w: L + S + 6, h: T + S + 6, alt: o.alt, draw: (d) => {
      for (let i = -k; i <= k; i++) { d.line(X(i), T, X(i), T + S, { w: 0.15, color: FAINT }); d.line(L, Y(i), L + S, Y(i), { w: 0.15, color: FAINT }); }
      d.line(L, Y(0), L + S, Y(0), { w: 0.4 }); d.line(X(0), T, X(0), T + S, { w: 0.4 });
      const st = o.step || 1;
      for (let i = -k; i <= k; i++) if (i % st === 0) { d.text(n(i), X(i), T + S + 3.4, { size: 8 }); d.text(n(i), L - 1.4, Y(i), { size: 8, align: 'right' }); }
      d.text('x', L + S + 2.6, Y(0), { size: 8.5 }); d.text('y', X(0), T - 3, { size: 8.5 });
      for (const [a, lab] of o.v || []) { d.line(X(a), T, X(a), T + S, { w: 0.7 }); if (lab) d.text(lab, X(a) + 2, Y(k - 0.5), { size: 9, bold: true }); }
      for (const [c, lab] of o.h || []) { d.line(L, Y(c), L + S, Y(c), { w: 0.7 }); if (lab) d.text(lab, X(-k + 0.5), Y(c) - 2.4, { size: 9, bold: true }); }
      for (const [m, c] of o.lines || []) { const xa = Math.max(-k, Math.min((-k - c) / m, (k - c) / m)), xb = Math.min(k, Math.max((-k - c) / m, (k - c) / m)); d.line(X(xa), Y(m * xa + c), X(xb), Y(m * xb + c), { w: 0.7 }); }
    } };
  };
  /** a ruled table of values */
  const table = (xs, ys) => { const lw = 8, cw = 9, rh = 7, W = lw + cw * xs.length, rows = [['x', ...xs.map(n)], ['y', ...ys.map(n)]]; return { w: W + 1, h: 2 * rh + 1, alt: `A table of values. x: ${xs.map(n).join(', ')}. y: ${ys.map(n).join(', ')}`, draw: (d) => {
    for (let i = 0; i <= 2; i++) d.line(0.5, 0.5 + i * rh, 0.5 + W, 0.5 + i * rh, { w: 0.25 });
    d.line(0.5, 0.5, 0.5, 0.5 + 2 * rh, { w: 0.25 }); for (let j = 0; j <= xs.length; j++) d.line(0.5 + lw + j * cw, 0.5, 0.5 + lw + j * cw, 0.5 + 2 * rh, { w: 0.25 });
    rows.forEach((row, i) => row.forEach((c, j) => d.text(String(c), j ? 0.5 + lw + (j - 0.5) * cw : 0.5 + lw / 2, 0.5 + (i + 0.5) * rh, { size: 8.5, bold: !j })));
  } }; };

  /* ---------- 6.12.01 Lines parallel to the axes ---------- */
  const oneLine = (vert, a, o = {}) => grid({ [vert ? 'v' : 'h']: [[a]], alt: `A ${vert ? 'vertical' : 'horizontal'} line on a grid from −${o.k || 5} to ${o.k || 5}`, ...o });
  play('6.12.01', {
    quick: {
      'name-the-line': (r) => {
        const vert = r.chance(0.5), a = r.not(-4, 4, [0]), [p, q] = vert ? ['x', 'y'] : ['y', 'x'];
        return { q: 'What is the equation of this line?', diagram: oneLine(vert, a), a: `${p} = ${n(a)}`,
          x: two(r, '', [['mixed-up-x-and-y', `${q} = ${n(a)}`, `This would be a ${vert ? 'horizontal' : 'vertical'} line. Every point here has the same ${p}-coordinate.`], ['wrong-sign', `${p} = ${n(-a)}`, `Read the ${p}-axis again. The line crosses it at ${n(a)}.`], ['mixed-up-and-wrong-sign', `${q} = ${n(-a)}`, `The line crosses the ${p}-axis at ${n(a)}, so its equation starts with ${p}.`]].slice(0, r.chance(0.7) ? 2 : 3)),
          why: `The line is ${vert ? 'vertical' : 'horizontal'}. Every point on it has ${p} = ${n(a)}.` };
      },
      'which-graph': (r) => {
        const vert = r.chance(0.5), a = r.not(-3, 3, [0]), p = vert ? 'x' : 'y', o = { k: 4, u: 4 };
        const say = (v, c) => `${v ? 'Vertical' : 'Horizontal'} line through ${n(c)}`;
        return { q: `Which graph shows the line ${p} = ${n(a)}?`, a: say(vert, a),
          x: [['mixed-up-x-and-y', say(!vert, a), `On this line every point has ${vert ? 'y' : 'x'} = ${n(a)}, not ${p} = ${n(a)}.`], ['wrong-side', say(vert, -a), `This is ${p} = ${n(-a)}. Check the sign on the ${p}-axis.`]],
          pics: [oneLine(vert, a, o), oneLine(!vert, a, o), oneLine(vert, -a, o)], why: `Every point must have ${p}-coordinate ${n(a)}. That makes a ${vert ? 'vertical' : 'horizontal'} line.` };
      },
      'where-they-cross': (r) => {
        const a = r.nz(-9, 9), c = r.nz(-9, 9), first = r.chance(0.5); if (Math.abs(a) === Math.abs(c)) return null;
        const L = [`x = ${n(a)}`, `y = ${n(c)}`];
        return { q: `Where do the lines ${first ? L[0] : L[1]} and ${first ? L[1] : L[0]} cross?`, a: pt(a, c),
          x: two(r, '', [['swapped-coordinates', pt(c, a), 'The numbers are in the wrong order. The x-coordinate comes first.'], r.chance(0.5) ? ['stopped-at-the-x-axis', pt(a, 0), `This is where x = ${n(a)} crosses the x-axis. There y is 0, not ${n(c)}.`] : ['stopped-at-the-y-axis', pt(0, c), `This is where y = ${n(c)} crosses the y-axis. There x is 0, not ${n(a)}.`]]),
          why: `On one line x is always ${n(a)}. On the other y is always ${n(c)}. They cross at ${pt(a, c)}.` };
      },
      'point-on-the-line': (r) => {
        const vert = r.chance(0.5), a = r.nz(-8, 8), k = r.nz(-8, 8), j = r.nz(-8, 8); if (new Set([a, -a, k, j]).size < 4) return null; const p = vert ? 'x' : 'y', P = (u, w) => (vert ? pt(u, w) : pt(w, u));
        return { q: `Which point is on the line ${p} = ${n(a)}?`, a: P(a, k),
          x: [['mixed-up-x-and-y', P(j, a), `Here ${vert ? 'y' : 'x'} is ${n(a)}. The ${p}-coordinate must be ${n(a)}.`], ['wrong-sign', P(-a, k), `Here ${p} is ${n(-a)}, not ${n(a)}.`]],
          why: `The ${p}-coordinate must be ${n(a)}. The other coordinate can be any number.` };
      },
      'line-through-a-point': (r) => {
        const horiz = r.chance(0.5), a = r.nz(-9, 9), c = r.nz(-9, 9); if (Math.abs(a) === Math.abs(c)) return null;
        const x = `x = ${n(a)}`, y = `y = ${n(c)}`, good = horiz ? y : x;
        return { q: `A line goes through ${pt(a, c)} and is parallel to the ${horiz ? 'x' : 'y'}-axis.\nWhat is its equation?`, a: good,
          x: [['wrong-direction', horiz ? x : y, `This line goes through the point, but it is ${horiz ? 'vertical' : 'horizontal'}. It is parallel to the ${horiz ? 'y' : 'x'}-axis.`], ['used-the-wrong-coordinate', horiz ? `y = ${n(a)}` : `x = ${n(c)}`, `${n(horiz ? a : c)} is the ${horiz ? 'x' : 'y'}-coordinate of the point. This line does not go through ${pt(a, c)}.`]],
          why: `Parallel to the ${horiz ? 'x' : 'y'}-axis means ${horiz ? 'horizontal' : 'vertical'}. Every point has ${good}.` };
      },
      'area-between-lines': (r) => {
        const a = -r.int(1, 4), c = r.int(2, 5), p = -r.int(1, 4), q = r.int(2, 5), w = c - a, h = q - p, A = w * h, lost = Math.abs(c + a) * Math.abs(q + p); if (w === h || lost < 2) return null;
        const x = two(r, `${A} square units`, [['lost-the-negatives', `${lost} square units`, `This uses ${Math.abs(a)} and ${-p} without their minus signs. From ${n(a)} to ${c} is ${w} squares.`], ['found-the-perimeter', `${2 * (w + h)} square units`, `This adds the sides. For the area, multiply ${w} × ${h}.`], ['missed-the-negative-part', `${c * q} square units`, `This starts at 0. The shape starts at x = ${n(a)} and y = ${n(p)}.`], ['counted-the-numbers', `${(w + 1) * (h + 1)} square units`, `This counts the numbers from ${n(a)} to ${c}, which gives ${w + 1}. The width is the number of squares between them: ${w}.`]]); if (!x) return null;
        return { q: `The lines x = ${n(a)}, x = ${c}, y = ${n(p)} and y = ${q} make a rectangle.\nWhat is its area?`, a: `${A} square units`, x, why: `Width: ${c} − ${b(a)} = ${w}. Height: ${q} − ${b(p)} = ${h}. Area = ${w} × ${h} = ${A}.` };
      },
    },
    spot: {
      'vertical-called-y': (r) => {
        const vert = r.chance(0.5), a = r.not(-4, 4, [0]), [p, q] = vert ? ['x', 'y'] : ['y', 'x'], k = r.pick([-3, -2, -1, 1, 2, 3]), P = vert ? pt(a, k) : pt(k, a); if (k === a) return null;
        return { q: 'Find the equation of this line.', diagram: oneLine(vert, a), lines: [maybe(r, `The line goes through ${P}`), `The line is ${vert ? 'vertical' : 'horizontal'}`, [`${vert ? 'Vertical' : 'Horizontal'} lines have equations that start "${q} ="`], `The equation is ${q} = ${n(a)}`], got: `${q} = ${n(a)}`, a: `${p} = ${n(a)}`,
          why: `On this line it is the ${p}-coordinate that stays the same.`, fix: [`Every point has ${p}-coordinate ${n(a)}`, `The equation is ${p} = ${n(a)}`] };
      },
      'swapped-coordinates': (r) => {
        const a = r.not(-4, 4, [0]), c = r.not(-4, 4, [0]); if (a === c) return null;
        return { q: 'Where do lines A and B cross?', diagram: grid({ v: [[a, 'A']], h: [[c, 'B']], alt: 'A vertical line A and a horizontal line B on a grid from −5 to 5' }), lines: [`Line A is x = ${n(a)}`, maybe(r, `Line B is y = ${n(c)}`), [`They cross at ${pt(c, a)}`]], got: pt(c, a), a: pt(a, c),
          why: 'The coordinates are the wrong way round. The x-coordinate comes first.', fix: [`x = ${n(a)} and y = ${n(c)}`, `They cross at ${pt(a, c)}`] };
      },
      'wrong-axis': (r) => {
        const vert = r.chance(0.5), a = r.nz(-9, 9), [p, q] = vert ? ['x', 'y'] : ['y', 'x'], bad = vert ? pt(0, a) : pt(a, 0), good = vert ? pt(a, 0) : pt(0, a);
        return { q: `Where does the line ${p} = ${n(a)} cross the ${p}-axis?`, lines: [maybe(r, `The line is ${vert ? 'vertical' : 'horizontal'}`), [`On the ${p}-axis, ${p} is always 0`], maybe(r, `The other coordinate is ${n(a)}`), `It crosses at ${bad}`], got: bad, a: good,
          why: `On the ${p}-axis it is ${q} that is always 0.`, fix: [`On the ${p}-axis, ${q} is always 0`, `It crosses at ${good}`] };
      },
      'lost-the-negative': (r) => {
        const a = -r.int(1, 4), c = r.int(2, 7), p = r.int(1, 3), q = p + r.int(2, 5), w = c - a, bad = c + a, h = q - p; if (bad < 1 || w === h || bad === h) return null;
        const W = [`Width = ${c} − ${-a} = ${bad}`], H = `Height = ${q} − ${p} = ${h}`;
        return { q: `The lines x = ${n(a)}, x = ${c}, y = ${p} and y = ${q} make a rectangle. Find its area.`, lines: [...(r.chance(0.5) ? [W, H] : [H, W]), `Area = ${bad} × ${h} = ${bad * h}`], got: String(bad * h), a: String(w * h),
          why: `The minus sign of ${n(a)} was lost. From ${n(a)} to ${c} is ${w} squares.`, fix: [`Width = ${c} − ${b(a)} = ${w}`, `Area = ${w} × ${h} = ${w * h}`] };
      },
      'wrong-direction': (r) => {
        const vert = r.chance(0.5), a = r.nz(-9, 9), [i, j] = r.shuffle(range(-6, 6)).slice(0, 2), P = (k) => (vert ? pt(a, k) : pt(k, a)), p = vert ? 'x' : 'y', good = vert ? 'vertical' : 'horizontal', bad = vert ? 'horizontal' : 'vertical'; if (i === a || j === a) return null;
        return { q: `Is the line ${p} = ${n(a)} horizontal or vertical?`, lines: [maybe(r, `Every point has ${p} = ${n(a)}`), `Two points on the line are ${P(i)} and ${P(j)}`, [`So the line goes ${vert ? 'across the page, like the x-axis' : 'up the page, like the y-axis'}`], `It is ${bad}`], got: bad, a: good,
          why: `${p} stays the same and ${vert ? 'y' : 'x'} changes, so the line goes ${vert ? 'up the page' : 'across the page'}.`, fix: [`${p} is always ${n(a)}, so the line is parallel to the ${vert ? 'y' : 'x'}-axis`, `It is ${good}`] };
      },
    },
  });

  /* ---------- 6.12.02 Plotting y = mx + c ---------- */
  /** gradient and intercept as on the sheets, never equal in size */
  const newMC = (r, ms = [2, 3, -1, -2]) => { const m = r.pick(ms), c = r.nz(-4, 4); return Math.abs(m) === Math.abs(c) ? null : { m, c }; };
  const step = (m) => `y goes ${m > 0 ? 'up' : 'down'} by ${Math.abs(m)}`;
  const lineCard = (m, c) => grid({ k: 5, u: 3.6, step: 5, lines: [[m, c]], alt: `A straight line that slopes ${m > 0 ? 'up' : 'down'} and crosses the y-axis at ${n(c)}` });
  play('6.12.02', {
    quick: {
      'value-at-a-negative': (r) => {
        const m = r.int(2, 5), c = r.nz(-5, 6), x = -r.int(1, 4), y = m * x + c;
        const o = two(r, n(y), [['lost-the-negative', n(-m * x + c), `${m} × ${b(x)} is ${n(m * x)}, not ${-m * x}.`], ['wrong-order', n(m * (x + c)), `This ${c > 0 ? 'adds' : 'subtracts'} ${Math.abs(c)} before multiplying. Multiply first.`], ['wrong-sign-at-the-end', n(m * x - c), `This ${c > 0 ? 'subtracts' : 'adds'} ${Math.abs(c)} at the end. Look at the sign in the equation.`]]); if (!o) return null;
        return { q: `${eqn(m, c)}\nWhat is y when x = ${n(x)}?`, a: n(y), x: o, why: `${m} × ${b(x)} = ${n(m * x)}. Then ${n(m * x)} ${F.signed(c)} = ${n(y)}.` };
      },
      'wrong-value-in-the-table': (r) => {
        const g = newMC(r, [2, 3, 4, -2, -3]); if (!g) return null; const { m, c } = g, xs = range(-2, 2), i = r.pick([0, 1, 3, 4]), x = xs[i], ys = xs.map((v) => m * v + c), good = ys[i], bad = x < 0 ? -m * x + c : m * x - c;
        const ws = r.shuffle(xs.filter((v) => v !== x)).slice(0, 2); ys[i] = bad;
        return { q: `One y-value is wrong in this table for ${eqn(m, c)}.\nWhere is the mistake?`, diagram: table(xs, ys), a: `At x = ${n(x)}`,
          x: ws.map((v) => [v === 0 ? 'blamed-the-intercept' : 'blamed-a-right-value', `At x = ${n(v)}`, `This one is right: ${n(m)} × ${b(v)} ${F.signed(c)} = ${n(m * v + c)}.`]),
          why: `At x = ${n(x)}, ${n(m)} × ${b(x)} ${F.signed(c)} = ${n(good)}, not ${n(bad)}. Each time x goes up by 1, ${step(m)}.` };
      },
      'y-intercept': (r) => {
        const g = newMC(r, [2, 3, 4, 5, -2, -3]); if (!g) return null; const { m, c } = g;
        return { q: `Where does the line ${eqn(m, c)} cross the y-axis?`, a: `At ${pt(0, c)}`,
          x: two(r, '', [['swapped-coordinates', `At ${pt(c, 0)}`, `This point is on the x-axis. On the y-axis, x is 0.`], ['used-the-gradient', `At ${pt(0, m)}`, `${n(m)} is the gradient. It tells you how steep the line is.`], ['wrong-sign', `At ${pt(0, -c)}`, `Look at the sign: when x = 0, y = ${n(c)}.`]]),
          why: `On the y-axis x = 0, so y = ${n(m)} × 0 ${F.signed(c)} = ${n(c)}. The point is ${pt(0, c)}.` };
      },
      'meaning-of-the-gradient': (r) => {
        const g = newMC(r, [2, 3, 4, 5, -2, -3, -4]); if (!g) return null; const { m, c } = g;
        return { q: `Look at the line ${eqn(m, c)}.\nWhat happens to y each time x goes up by 1?`, a: step(m),
          x: two(r, '', [['used-the-intercept', step(c), `${n(c)} is where the line crosses the y-axis. The gradient is the number in front of x.`], ['wrong-direction', step(-m), `The gradient is ${n(m)}. A ${m > 0 ? 'positive gradient goes up' : 'negative gradient goes down'}.`], ['added-both-numbers', step(m + c || 1), `Only the number in front of x matters here: ${n(m)}.`]].slice(0, m + c ? 3 : 2)),
          why: `The gradient is the number in front of x, which is ${n(m)}. So ${step(m)}.` };
      },
      'which-graph': (r) => {
        const m = r.pick([1, 2, 3]) * r.sign(), c = r.pick([-3, -2, 2, 3]); if (Math.abs(m) === Math.abs(c)) return null;
        const say = (p, q) => `Slopes ${p > 0 ? 'up' : 'down'}, crosses the y-axis at ${n(q)}`;
        return { q: `Which graph shows ${eqn(m, c)}?`, a: say(m, c),
          x: [['wrong-slope', say(-m, c), `This line slopes ${m > 0 ? 'down' : 'up'}. The gradient is ${n(m)}, so it must slope ${m > 0 ? 'up' : 'down'}.`], ['wrong-intercept', say(m, -c), `This line crosses the y-axis at ${n(-c)}. It must cross at ${n(c)}.`]],
          pics: [lineCard(m, c), lineCard(-m, c), lineCard(m, -c)], why: `The line crosses the y-axis at ${pt(0, c)}. The gradient is ${n(m)}, so it slopes ${m > 0 ? 'up' : 'down'}.` };
      },
      'point-on-the-line': (r) => {
        const m = r.int(2, 5), c = r.nz(-5, 5), x = r.int(2, 7), y = m * x + c, off = m * x - c, add = m + x + c; if (y === x || add === y || y < 0 || m * y + c === x) return null;
        const o = two(r, pt(x, y), [['swapped-coordinates', pt(y, x), `The numbers are the wrong way round. When x = ${x}, y = ${y}.`], ['wrong-sign', pt(x, off), `When x = ${x}, y = ${m} × ${x} ${F.signed(c)} = ${y}, not ${n(off)}.`], ['added-instead', pt(x, add), `${m}x means ${m} × x. This adds ${m} and ${x}.`]]);
        return { q: `Which point is on the line ${eqn(m, c)}?`, a: pt(x, y), x: o, why: `When x = ${x}, y = ${m} × ${x} ${F.signed(c)} = ${y}.` };
      },
    },
    spot: {
      'lost-the-negative': (r) => {
        const m = r.int(2, 5), c = r.nz(-6, 8), x = -r.int(1, 4), y = m * x + c, w = -m * x;
        return { q: `${eqn(m, c)}. Find y when x = ${n(x)}.`, lines: [maybe(r, `y = ${m} × ${b(x)} ${F.signed(c)}`), [`${m} × ${b(x)} = ${w}`], `y = ${w} ${F.signed(c)}`, `y = ${n(w + c)}`], got: `y = ${n(w + c)}`, a: `y = ${n(y)}`,
          why: `A positive number times a negative number is negative.`, fix: [`${m} × ${b(x)} = ${n(m * x)}`, `y = ${n(m * x)} ${F.signed(c)}`, `y = ${n(y)}`] };
      },
      'added-first': (r) => {
        const m = r.int(2, 5), c = r.int(2, 7), x = r.nz(-3, 5), s = x + c, y = m * x + c; if (!s) return null;
        return { q: `${eqn(m, c)}. Find y when x = ${n(x)}.`, lines: [[`y = ${m} × (${n(x)} + ${c})`], `y = ${m} × ${b(s)}`, `y = ${n(m * s)}`], got: `y = ${n(m * s)}`, a: `y = ${n(y)}`,
          why: `Only x is multiplied by ${m}. Multiply first, then add ${c}.`, fix: [`y = ${m} × ${b(x)} + ${c}`, `y = ${n(m * x)} + ${c}`, `y = ${n(y)}`] };
      },
      'intercept-on-the-wrong-axis': (r) => {
        const g = newMC(r, [2, 3, 4, 5, -2, -3]); if (!g) return null; const { m, c } = g;
        return { q: `Where does the line ${eqn(m, c)} cross the y-axis?`, lines: [maybe(r, 'On the y-axis, x = 0'), `y = ${n(m)} × 0 ${F.signed(c)}`, `So y = ${n(c)}`, [`It crosses at ${pt(c, 0)}`]], got: pt(c, 0), a: pt(0, c),
          why: `${pt(c, 0)} is on the x-axis. The x-coordinate comes first, and here x = 0.`, fix: [`x = 0 and y = ${n(c)}`, `It crosses at ${pt(0, c)}`] };
      },
      'mixed-up-m-and-c': (r) => {
        const g = newMC(r, [2, 3, 4, 5, 6]); if (!g || g.c < 0) return null; const { m, c } = g;
        return { q: `How much does y go up by each time x goes up by 1 on the line ${eqn(m, c)}?`, lines: [maybe(r, 'The line has the form y = mx + c'), maybe(r, 'The gradient tells you how much y goes up'), [`The gradient is ${c}`], `y goes up by ${c}`], got: `up by ${c}`, a: `up by ${m}`,
          why: `The gradient is the number in front of x. ${c} is where the line crosses the y-axis.`, fix: [`The gradient is ${m}`, `y goes up by ${m}`] };
      },
      'negative-times-negative': (r) => {
        const m = -r.int(2, 5), c = r.int(1, 8), x = -r.int(1, 4), p = m * x;
        return { q: `${eqn(m, c)}. Find y when x = ${n(x)}.`, lines: [`y = ${n(m)} × ${b(x)} + ${c}`, [`${n(m)} × ${b(x)} = ${n(-p)}`], `y = ${n(-p)} + ${c}`, `y = ${n(c - p)}`], got: `y = ${n(c - p)}`, a: `y = ${n(p + c)}`,
          why: `A negative number times a negative number is positive.`, fix: [`${n(m)} × ${b(x)} = ${p}`, `y = ${p} + ${c}`, `y = ${p + c}`] };
      },
    },
  });
})();
