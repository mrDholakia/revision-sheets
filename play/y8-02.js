/* Quick test and Spot the mistake · Year 8 · Unit 8.02 y = mx + c */
(function () {
  const { play, maybe, fmt: F } = RS;
  const n = F.n, b = F.b, ex = F.expr, term = F.term, sg = F.signed, gcd = F.gcd;
  const pt = (x, y) => `(${n(x)}, ${n(y)})`;
  const yeq = (m, c) => 'y = ' + ex([[m, 'x'], [c, '']]);
  const rev = (m, c) => 'y = ' + ex([[c, ''], [m, 'x']]); // number first: y = 12 − 3x
  const raw = (p, q) => `{${p}|${q}}`;
  const two = (r, all) => r.shuffle(all).slice(0, 2);

  /* ---------- graphs ---------- */
  const FAINT = [205, 210, 218], WHITE = [255, 255, 255];
  const tag = (d, s, x, y) => { // a number on a white patch, so a line never strikes through it
    const w = s.length * 1.55 + 0.3, x0 = x - w / 2;
    d.poly([[x0, y - 1.35], [x0 + w, y - 1.35], [x0 + w, y + 1.35], [x0, y + 1.35]], { fill: WHITE, color: WHITE, w: 0.01 });
    d.text(s, x, y, { size: 7.5 });
  };
  /** squared axes from −k to k with one straight line and, if wanted, marked points */
  const graph = (m, c, o = {}) => {
    const k = o.k || 4, u = o.u || 5, x0 = 4, y0 = 5, S = 2 * k * u;
    return {
      w: S + 9, h: S + 9, alt: o.alt || `Graph of a straight line on axes from ${n(-k)} to ${k}.`,
      draw: (d) => {
        const X = (x) => x0 + (x + k) * u, Y = (y) => y0 + (k - y) * u;
        for (let i = -k; i <= k; i++) { d.line(X(i), Y(k), X(i), Y(-k), { color: FAINT, w: 0.15 }); d.line(X(-k), Y(i), X(k), Y(i), { color: FAINT, w: 0.15 }); }
        d.line(X(-k), Y(0), X(k), Y(0), { w: 0.3 }); d.line(X(0), Y(k), X(0), Y(-k), { w: 0.3 });
        const ends = [(-k - c) / m, (k - c) / m].sort((p, q) => p - q), a = Math.max(-k, ends[0]), z = Math.min(k, ends[1]);
        // each number goes on the side of its axis that is further from the line
        const far = (px, py) => Math.abs(m * ((px - x0) / u - k) - (k - (py - y0) / u) + c) / Math.hypot(m, 1);
        for (let i = -k; i <= k; i += 2) if (i) {
          const w = n(i).length * 1.55, lo = Y(0) + 2.1, up = Y(0) - 2.1, le = X(0) - 0.9 - w / 2, ri = X(0) + 0.9 + w / 2, ok = (a, z) => a * u > 2.4 || a >= z;
          const on = (px, py) => far(px, py) * u < 0.6, z = Math.sign(m); // the line goes through this mark: move the number into the clear corner
          if (on(X(i), Y(0))) tag(d, n(i), X(i) + z * (1.2 + w / 2), lo); else tag(d, n(i), X(i), ok(far(X(i), lo), far(X(i), up)) ? lo : up);
          if (on(X(0), Y(i))) tag(d, n(i), le - 0.4, Y(i) - z * 1.9); else tag(d, n(i), ok(far(le, Y(i)), far(ri, Y(i))) ? le : ri, Y(i));
        }
        d.line(X(a), Y(m * a + c), X(z), Y(m * z + c), { w: 0.55, color: d.col });
        d.text('x', X(k) + 2.5, Y(0), { size: 9 }); d.text('y', X(0), Y(k) - 3.2, { size: 9 });
        (o.dots || []).forEach(([p, q]) => d.circle(X(p), Y(q), 0.9, { fill: [20, 24, 33] }));
      },
    };
  };
  const small = (m, c) => graph(m, c, { u: 4.2 });
  /** a line through two whole-number points on a −4 to 4 grid, at least 2 across */
  const lattice = (r, ms) => {
    const m = r.pick(ms), c = r.int(-3, 3), x1 = r.int(-3, 2), x2 = r.int(x1 + 2, 4), y1 = m * x1 + c, y2 = m * x2 + c;
    return x2 > 4 || Math.abs(y1) > 4 || Math.abs(y2) > 4 ? null : { m, c, x1, y1, x2, y2 };
  };
  const latticeGraph = (L) => graph(L.m, L.c, { dots: [[L.x1, L.y1], [L.x2, L.y2]], alt: `Graph of a straight line. The points ${pt(L.x1, L.y1)} and ${pt(L.x2, L.y2)} are marked on it.` });

  /* ---------- 8.02.01 Rearranging into y = mx + c ---------- */
  /** k y on the left with an x term: 6x + 3y = 12 or 3y − 6x = 12 */
  const left = (k, m, c) => (m < 0 ? ex([[-k * m, 'x'], [k, 'y']]) : ex([[k, 'y'], [-k * m, 'x']])) + ' = ' + n(k * c);
  const undo = (k, m) => (m < 0 ? `Subtract ${term(-k * m, 'x')} from both sides` : `Add ${term(k * m, 'x')} to both sides`);
  const mc = (r) => ({ k: r.int(2, 5), m: r.nz(-4, 4), c: r.nz(-6, 6) });
  const FORM = 'Rearrange into the form y = mx + c.\n';
  play('8.02.01', {
    quick: {
      'one-step': (r) => {
        const p = r.nz(-9, 9), q = r.nz(-9, 12); if (Math.abs(p) === 1 || Math.abs(p) === Math.abs(q)) return null;
        return { q: `${FORM}${left(1, -p, q)}`, a: yeq(-p, q),
          x: [['did-not-change-sign', yeq(p, q), `The sign of the x term must change. ${undo(1, -p)}.`], ['swapped-numbers', yeq(q, -p), `${n(q)} has no x, so it is the number on its own.`]],
          why: `${undo(1, -p)}: ${rev(-p, q)}. Then write the x term first.` };
      },
      'divide-every-term': (r) => {
        const { k, m, c } = mc(r);
        return { q: `${FORM}${left(k, m, c)}`, a: yeq(m, c),
          x: [['divided-number-only', yeq(k * m, c), `The x term was not divided by ${k}. Divide every term.`], ['divided-x-term-only', yeq(m, k * c), `The number on its own was not divided by ${k}. Divide every term.`]],
          why: `${undo(k, m)}: ${k}${rev(k * m, k * c)}. Then divide every term by ${k}.` };
      },
      'first-step': (r) => {
        const k = r.int(2, 5), p = r.int(2, 8), q = r.int(p + 2, 20); if (p === k || q - p === p) return null;
        return { q: `${ex([[p, 'x'], [k, 'y']])} = ${q}\nWhich line comes next?`, a: `${k}y = ${q} − ${p}x`,
          x: [['did-not-change-sign', `${k}y = ${q} + ${p}x`, `Subtract ${p}x from both sides, so it is − ${p}x.`], ['combined-unlike-terms', `${k}y = ${q - p}x`, `${q} − ${p}x cannot be made simpler. ${q} has no x.`]],
          why: `Subtract ${p}x from both sides to leave ${k}y on its own.` };
      },
      'move-the-number': (r) => {
        const { k, m, c } = mc(r);
        return { q: `${FORM}${ex([[k, 'y'], [-k * c, '']])} = ${term(k * m, 'x')}`, a: yeq(m, c),
          x: [['did-not-change-sign', yeq(m, -c), `To undo ${sg(-k * c)}, do the opposite to both sides.`], ['divided-number-only', yeq(k * m, c), `The x term was not divided by ${k}. Divide every term.`]],
          why: `${c > 0 ? 'Add' : 'Subtract'} ${Math.abs(k * c)}: ${k}${yeq(k * m, k * c)}. Then divide every term by ${k}.` };
      },
      'gradient-first': (r) => {
        const k = r.int(2, 5), m = -r.int(1, 5), c = r.nz(-6, 6);
        return { q: `What is the gradient of the line ${left(k, m, c)}?`, a: n(m),
          x: [['did-not-rearrange', n(-k * m), `${-k * m} is in front of x, but y is not on its own yet. Rearrange first.`], ['did-not-change-sign', n(-m), `The sign is wrong. ${undo(k, m)}, so the x term is negative.`]],
          why: `Rearrange: ${yeq(m, c)}. The gradient is m = ${n(m)}.` };
      },
      'which-is-parallel': (r) => {
        const M = r.int(2, 5), C = r.nz(-6, 6), k = r.int(2, 4), c = r.nz(-5, 6), e = r.nz(1, 9), f = r.nz(1, 6); if (c === C || k === M) return null;
        return { q: `Which line is parallel to ${yeq(M, C)}?`, a: left(k, M, c),
          x: [['did-not-change-sign', left(1, -M, e), `This rearranges to ${yeq(-M, e)}, so its gradient is ${n(-M)}.`], ['did-not-divide', `${ex([[k, 'y'], [-M, 'x']])} = ${k * f}`, `This rearranges to ${k}${yeq(M, k * f)}. Divide by ${k}: the gradient is ${F.frac(M, k)}.`]],
          why: `It rearranges to ${yeq(M, c)}. Parallel lines have the same gradient, ${M}.` };
      },
      'fraction-gradient': (r) => {
        const p = r.int(2, 7), q = r.int(2, 5), c = r.nz(-5, 6); if (gcd(p, q) > 1) return null;
        const y = (f) => `y = ${f}x ${sg(c)}`;
        return { q: `${FORM}${ex([[p, 'x'], [q, 'y']])} = ${n(q * c)}`, a: y('−' + raw(p, q)),
          x: [['did-not-change-sign', y(raw(p, q)), `Subtract ${p}x from both sides, so the x term is negative.`], ['fraction-upside-down', y('−' + raw(q, p)), `${p}x ÷ ${q} is ${raw(p, q)}x. The number in front of y goes on the bottom.`]],
          why: `Subtract ${p}x: ${q}y = ${n(q * c)} − ${p}x. Then divide every term by ${q}.` };
      },
    },
    spot: {
      'sign-did-not-change': (r) => {
        const p = r.int(2, 9), q = r.int(2, 15); if (p === q) return null;
        return { q: `Find the gradient of the line ${p}x + y = ${q}.`, lines: [maybe(r, 'Make y the subject'), [`${p}x + y = ${q} gives y = ${q} + ${p}x`], `x term first: ${yeq(p, q)}`, `Gradient = ${p}`], got: String(p), a: n(-p),
          why: `${p}x must be subtracted from both sides, so the x term is negative.`, fix: [`${p}x + y = ${q} gives y = ${q} − ${p}x`, `Gradient = ${n(-p)}`] };
      },
      'divided-one-term': (r) => {
        const { k, m, c } = mc(r), num = r.chance(0.5), M = num ? k * m : m, C = num ? c : k * c;
        return { q: `Rearrange ${left(k, m, c)} into the form y = mx + c.`, lines: [`${k}${rev(k * m, k * c)}`, maybe(r, `Divide by ${k}`), [`So ${rev(M, C)}`], `Answer: ${yeq(M, C)}`], got: yeq(M, C), a: yeq(m, c),
          why: `Only the ${num ? 'number on its own' : 'x term'} was divided by ${k}. Divide every term.`, fix: [`So ${rev(m, c)}`, `Answer: ${yeq(m, c)}`] };
      },
      'combined-unlike-terms': (r) => {
        const k = r.int(2, 4), m = r.int(1, 4), c = m + r.int(1, 5), p = k * m, q = k * c, s = c - m; if (s === m) return null;
        return { q: `Rearrange ${ex([[p, 'x'], [k, 'y']])} = ${q} into the form y = mx + c.`, lines: [`${k}y = ${q} − ${p}x`, [`${q} − ${p}x = ${q - p}x`], `So ${k}y = ${q - p}x`, `y = ${term(s, 'x')}`], got: `y = ${term(s, 'x')}`, a: yeq(-m, c),
          why: `${q} and ${p}x are not like terms, so they cannot be combined.`, fix: [`${k}y = ${q} − ${p}x`, `Divide every term by ${k}: ${rev(-m, c)}`, yeq(-m, c)] };
      },
      'lost-the-signs': (r) => {
        const k = r.int(2, 5), m = r.int(1, 5), c = r.int(1, 8); if (m === c) return null;
        return { q: `Rearrange ${left(k, -m, c)} into the form y = mx + c.`, lines: [`${k}${rev(-k * m, k * c)}`, `÷ ${k}:  ${rev(-m, c)}`, maybe(r, 'Now write the x term first'), [`${rev(-m, c)} is the same as ${yeq(m, -c)}`]], got: yeq(m, -c), a: yeq(-m, c),
          why: `Each sign stays with its own term. The x term is negative and the ${c} is positive.`, fix: [`${rev(-m, c)} is the same as ${yeq(-m, c)}`] };
      },
      'read-gradient-too-soon': (r) => {
        const { k, m, c } = mc(r);
        return { q: `Find the gradient of the line ${left(k, m, c)}.`, lines: [maybe(r, `${undo(k, m)}`), `${k}${yeq(k * m, k * c)}`, [`The number in front of x is ${n(k * m)}, so the gradient is ${n(k * m)}`]], got: n(k * m), a: n(m),
          why: `y is not on its own yet. Divide every term by ${k} first.`, fix: [`÷ ${k}:  ${yeq(m, c)}`, `The gradient is ${n(m)}`] };
      },
    },
  });

  /* ---------- 8.02.02 Drawing a line from its equation ---------- */
  const work = (m, x, c) => `${n(m)} × ${b(x)} ${sg(c)}`;
  play('8.02.02', {
    quick: {
      'y-intercept': (r) => {
        const m = r.nz(-6, 6), c = r.nz(-8, 8); if (Math.abs(m) === Math.abs(c)) return null; const flip = r.chance(0.4);
        return { q: `Where does the line ${flip ? rev(m, c) : yeq(m, c)} cross the y-axis?`, a: pt(0, c),
          x: [['intercept-on-x-axis', pt(c, 0), `${pt(c, 0)} is on the x-axis. On the y-axis, x is 0.`], ['used-the-gradient', pt(0, m), `${n(m)} is the gradient, because it is in front of x.`]],
          why: `When x = 0, y = ${n(c)}. The line crosses the y-axis at (0, c).` };
      },
      'table-value': (r) => {
        const m = r.nz(-5, 5), x = r.int(-4, -1), c = r.nz(-6, 6); if (Math.abs(m) === 1) return null;
        return { q: `Here is part of a table of values for ${yeq(m, c)}.\nWhat is y when x = ${n(x)}?`, a: n(m * x + c),
          x: [['wrong-sign-when-multiplying', n(-m * x + c), `${n(m)} × ${b(x)} = ${n(m * x)}, not ${n(-m * x)}. Check the signs.`], ['added-instead-of-multiplying', n(m + x + c), `${n(m)}x means ${n(m)} × x, not ${n(m)} + x.`]],
          why: `${work(m, x, c)} = ${n(m * x)} ${sg(c)} = ${n(m * x + c)}.`,
          diagram: { w: 61, h: 13, alt: `Table of values. x: ${n(x)}, 0, 1. y: missing, ${n(c)}, ${n(m + c)}.`, draw: (d) => {
            for (let i = 0; i < 3; i++) d.line(0.5, 0.5 + i * 6, 60.5, 0.5 + i * 6, { w: 0.25 });
            for (let i = 0; i < 5; i++) d.line(0.5 + i * 15, 0.5, 0.5 + i * 15, 12.5, { w: 0.25 });
            [['x', n(x), '0', '1'], ['y', '?', n(c), n(m + c)]].forEach((row, i) => row.forEach((t, j) => d.text(t, 8 + j * 15, 3.5 + i * 6, { size: 9, bold: !j })));
          } } };
      },
      'which-graph': (r) => {
        const m = r.pick([-2, -1, 1, 2]), c = r.nz(-3, 3), T = (g, k) => `line through (0, ${n(k)}) sloping ${g > 0 ? 'up' : 'down'}`; if (Math.abs(m) === Math.abs(c)) return null;
        const alt = r.chance(0.5) && Math.abs(m * c) < 4 && Math.abs(m) !== 1
          ? [['intercept-on-x-axis', `line through (${n(c)}, 0) sloping ${m > 0 ? 'up' : 'down'}`, `This line crosses the x-axis at ${n(c)}. It should cross the y-axis at ${n(c)}.`], small(m, -m * c)]
          : [['swapped-m-and-c', T(c, m), `This is the line ${yeq(c, m)}. The gradient and the intercept have been swapped.`], small(c, m)];
        return { q: `Which is the graph of ${yeq(m, c)}?`, a: T(m, c), pics: [small(m, c), small(-m, c), alt[1]],
          x: [['wrong-slope-direction', T(-m, c), `The intercept is right, but this line slopes ${m > 0 ? 'down' : 'up'}. A gradient of ${n(m)} slopes ${m > 0 ? 'up' : 'down'}.`], alt[0]],
          why: `It crosses the y-axis at ${pt(0, c)} and goes ${m > 0 ? 'up' : 'down'} ${Math.abs(m)} for every 1 across.` };
      },
      'next-point': (r) => {
        const m = r.nz(-5, 5), c = r.nz(-5, 6); if (Math.abs(m) === 1) return null;
        return { q: `The line ${yeq(m, c)} passes through ${pt(0, c)}.\nWhich point is also on the line?`, a: pt(1, c + m),
          x: [['gradient-upside-down', pt(Math.abs(m), c + Math.sign(m)), `This goes ${Math.abs(m)} across and 1 ${m > 0 ? 'up' : 'down'}. Go 1 across and ${Math.abs(m)} ${m > 0 ? 'up' : 'down'}.`], ['used-m-as-y', pt(1, m), `Go ${Math.abs(m)} ${m > 0 ? 'up' : 'down'} from ${n(c)}, not from 0.`]],
          why: `Go 1 across and ${Math.abs(m)} ${m > 0 ? 'up' : 'down'}. When x = 1, y = ${n(m)} ${sg(c)} = ${n(m + c)}.` };
      },
      'point-on-the-line': (r) => {
        const m = r.int(2, 5), c = r.nz(-7, 7), x = r.int(2, 6), y = m * x + c; if (y === x || m * y + c === x) return null;
        return { q: `Which point is on the line ${yeq(m, c)}?`, a: pt(x, y),
          x: [['swapped-x-and-y', pt(y, x), `The coordinates are the wrong way round. x comes first.`], ['forgot-the-number', pt(x, m * x), `${m} × ${x} = ${m * x}, but the ${sg(c)} has been left out.`]],
          why: `When x = ${x}, y = ${work(m, x, c)} = ${n(y)}.` };
      },
      'slopes-down': (r) => {
        const m = r.int(2, 6), c = r.int(1, 9), [p, q] = r.pick([[1, 2], [1, 3], [1, 4], [2, 3]]), e = r.int(1, 9), z = r.chance(0.5);
        return { q: 'Which of these lines slopes **down** from left to right?', a: z ? rev(-m, c) : yeq(-m, c),
          x: [['looked-at-the-number', yeq(r.int(2, 6), -r.int(1, 9)), 'Here the number on its own is negative, but the gradient is positive. It slopes up.'], ['small-means-down', z ? `y = ${e} + ${raw(p, q)}x` : `y = ${raw(p, q)}x + ${e}`, `${raw(p, q)} is small but positive, so this line slopes up gently.`]],
          why: `The number in front of x is ${n(-m)}. A negative gradient slopes down.` };
      },
    },
    spot: {
      'negative-times': (r) => {
        const m = r.nz(-4, 4), c = r.nz(-6, 6); if (Math.abs(m) === 1) return null; const bad = m + c, good = c - m;
        const L = (x, y) => `x = ${n(x)}:  ${work(m, x, c)} = ${n(y)}`;
        const rows = [[L(-1, bad)], L(0, c), L(1, m + c)];
        return { q: `Find y for ${yeq(m, c)} when x is −1, 0 and 1.`, lines: [...(r.chance(0.5) ? rows : [rows[1], rows[2], rows[0]]), `y values for −1, 0, 1: ${[bad, c, m + c].map((v) => n(v)).join(', ')}`], got: [bad, c, m + c].map((v) => n(v)).join(', '), a: [good, c, m + c].map((v) => n(v)).join(', '), form: true,
          why: `${n(m)} × (−1) = ${n(-m)}, not ${n(m)}.`, fix: [L(-1, good), `y values for −1, 0, 1: ${[good, c, m + c].map((v) => n(v)).join(', ')}`] };
      },
      'numbers-in-order': (r) => {
        const m = r.nz(-5, 5), c = r.int(2, 9); if (Math.abs(m) === 1 || Math.abs(m) === c) return null;
        return { q: `Where does the line ${rev(m, c)} cross the y-axis?`, lines: [maybe(r, 'Compare it with y = mx + c'), [`m is ${c} and c is ${n(m)}`], `The line crosses the y-axis at (0, c)`, `Answer: ${pt(0, m)}`], got: pt(0, m), a: pt(0, c),
          why: `m is the number in front of x, even when it comes second.`, fix: [`m is ${n(m)} and c is ${c}`, `Answer: ${pt(0, c)}`] };
      },
      'wrong-axis': (r) => {
        const m = r.nz(-4, 4), c = r.nz(-6, 6);
        return { q: `The line is ${yeq(m, c)}. Which point do you plot for the y-intercept?`, lines: [maybe(r, 'Compare it with y = mx + c'), `m = ${n(m)} and c = ${n(c)}`, maybe(r, `The line slopes ${m > 0 ? 'up' : 'down'}`), [`The line crosses the y-axis at ${pt(c, 0)}`]], got: pt(c, 0), a: pt(0, c),
          why: `${pt(c, 0)} is on the x-axis. Points on the y-axis have x = 0.`, fix: [`The line crosses the y-axis at ${pt(0, c)}`] };
      },
      'gradient-upside-down': (r) => {
        const m = r.nz(-5, 5), c = r.nz(-5, 6), k = Math.abs(m), D = m > 0 ? 'up' : 'down'; if (k === 1) return null;
        return { q: `Find two points on the line ${yeq(m, c)}.`, lines: [`The line crosses the y-axis at ${pt(0, c)}`, [`A gradient of ${n(m)} means ${k} across and 1 ${D}`], `The points are ${pt(0, c)} and ${pt(k, c + Math.sign(m))}`], got: `${pt(0, c)} and ${pt(k, c + Math.sign(m))}`, a: `${pt(0, c)} and ${pt(1, c + m)}`,
          why: `The gradient tells you how far ${D} for every 1 across.`, fix: [`A gradient of ${n(m)} means 1 across and ${k} ${D}`, `The points are ${pt(0, c)} and ${pt(1, c + m)}`] };
      },
      'swapped-coordinates': (r) => {
        const m = r.int(2, 5), c = r.nz(-6, 6), x = r.int(2, 5), y = m * x + c, z = m * y + c; if (y === x || z === x || y < 1) return null;
        return { q: `Is the point ${pt(x, y)} on the line ${yeq(m, c)}?`, lines: [[`In ${pt(x, y)}, x is ${y} and y is ${x}`], `When x = ${y}, y = ${work(m, y, c)} = ${z}`, maybe(r, `${z} is not equal to ${x}`), `${pt(x, y)} is not on the line`], got: 'not on the line', a: 'is on the line', form: true,
          why: `The first coordinate is x, so x is ${x} and y is ${y}.`, fix: [`When x = ${x}, y = ${work(m, x, c)} = ${y}`, `${pt(x, y)} is on the line`] };
      },
    },
  });

  /* ---------- 8.02.03 Finding the gradient of a line ---------- */
  play('8.02.03', {
    quick: {
      'from-two-points': (r) => {
        const m = r.int(2, 5), dx = r.int(2, 5), x = r.int(0, 4), y = r.int(0, 6); if (m === dx) return null;
        return { q: `Find the gradient of the line through ${pt(x, y)} and ${pt(x + dx, y + m * dx)}.`, a: String(m),
          x: two(r, [['change-in-x-on-top', raw(1, m), 'This is the change in x divided by the change in y. Put the change in y on top.'], ['did-not-divide', String(m * dx), `${m * dx} is the change in y. Divide it by the change in x.`], ['mixed-the-order', n(-m), `This comes from ${m * dx} ÷ (−${dx}). Subtract in the same order both times: y goes up as x goes up, so the gradient is positive.`]]),
          why: `Change in y ÷ change in x = ${m * dx} ÷ ${dx} = ${m}.` };
      },
      'negative-coordinates': (r) => {
        const m = r.nz(-4, 4), p = r.int(1, 3), q = r.int(p + 1, 5), dx = p + q, y1 = r.int(1, 8), y2 = y1 + m * dx, W = (m * dx) / (q - p); if (!Number.isInteger(W) || W === m) return null;
        return { q: `Find the gradient of the line through ${pt(-p, y1)} and ${pt(q, y2)}.`, a: n(m),
          x: [['wrong-sign', n(-m), `The line goes ${m > 0 ? 'up' : 'down'} from left to right, so the gradient is ${m > 0 ? 'positive' : 'negative'}.`], Math.abs(m) > 1 && r.chance(0.5) ? ['change-in-x-on-top', (m < 0 ? '−' : '') + raw(1, Math.abs(m)), 'This is the change in x divided by the change in y. Put the change in y on top.'] : ['subtracted-negative-wrongly', n(W), `The change in x is ${q} − (−${p}) = ${dx}, not ${q - p}.`]],
          why: `Change in y: ${n(y2)} − ${y1} = ${n(m * dx)}. Change in x: ${q} − (−${p}) = ${dx}. Gradient = ${n(m * dx)} ÷ ${dx} = ${n(m)}.` };
      },
      'from-a-graph': (r) => {
        const L = lattice(r, [-3, -2, 2, 3]); if (!L) return null; const { m, x1, y1, x2, y2 } = L, k = Math.abs(m), s = m < 0 ? '−' : '', D = m > 0 ? 'up' : 'down';
        return { q: 'What is the gradient of this line?', a: n(m), diagram: latticeGraph(L),
          x: [['wrong-sign', n(-m), `The line slopes ${D} from left to right, so the gradient is ${m > 0 ? 'positive' : 'negative'}.`], ['change-in-x-on-top', s + raw(1, k), 'This is the change in x divided by the change in y. Put the change in y on top.']],
          why: `From ${pt(x1, y1)} to ${pt(x2, y2)} it goes ${D} ${Math.abs(y2 - y1)} and across ${x2 - x1}: ${n(y2 - y1)} ÷ ${x2 - x1} = ${n(m)}.` };
      },
      'fraction-gradient': (r) => {
        const p = r.int(1, 4), q = r.int(2, 5), k = r.int(1, 2), s = r.sign(); if (p >= q || gcd(p, q) > 1) return null; const x = r.int(-3, 3), y = r.int(-3, 6), S = s < 0 ? '−' : '';
        return { q: `Find the gradient of the line through ${pt(x, y)} and ${pt(x + k * q, y + s * k * p)}.`, a: S + raw(p, q),
          x: two(r, [['change-in-x-on-top', S + F.frac(q, p), 'This is the change in x divided by the change in y. Put the change in y on top.'], ['wrong-sign', (s < 0 ? '' : '−') + raw(p, q), `y goes ${s > 0 ? 'up' : 'down'} as x goes up, so the gradient is ${s > 0 ? 'positive' : 'negative'}.`], ['did-not-divide', n(s * k * p), `${n(s * k * p)} is the change in y. Divide it by the change in x, which is ${k * q}.`]]),
          why: `Change in y: ${n(y + s * k * p)} − ${b(y)} = ${n(s * k * p)}. Change in x: ${n(x + k * q)} − ${b(x)} = ${k * q}. Gradient = ${S}${raw(k * p, k * q)}${k > 1 ? ` = ${S}${raw(p, q)}` : ''}.` };
      },
      'which-calculation': (r) => {
        const x1 = r.int(1, 4), x2 = x1 + r.int(2, 5), y1 = r.int(1, 9), y2 = r.int(1, 12); if (Math.abs(y2 - y1) < 2 || Math.abs(y2 - y1) === x2 - x1) return null;
        return { q: `Which calculation gives the gradient of the line through ${pt(x1, y1)} and ${pt(x2, y2)}?`, a: `{${y2} − ${y1}|${x2} − ${x1}}`,
          x: [['change-in-x-on-top', `{${x2} − ${x1}|${y2} − ${y1}}`, 'The change in x is on top. The change in y should be on top.'], ['mixed-the-order', `{${y1} − ${y2}|${x2} − ${x1}}`, 'The top starts with the first point, but the bottom starts with the second point. Use the same order.']],
          why: `Change in y over change in x, using ${pt(x2, y2)} first both times.` };
      },
      'what-gradient-means': (r) => {
        const m = r.pick([2, 3, 4, 5, 6, 7, 8]) * r.sign(), k = Math.abs(m), D = m > 0 ? 'up' : 'down', U = m > 0 ? 'down' : 'up';
        return { q: `A line has a gradient of ${n(m)}. What does this mean?`, a: `${D} ${k} for every 1 across`,
          x: [['gradient-upside-down', `${D} 1 for every ${k} across`, `This gradient is ${m < 0 ? '−' : ''}${raw(1, k)}.`], ['wrong-direction', `${U} ${k} for every 1 across`, `This gradient is ${n(-m)}. A ${m > 0 ? 'positive' : 'negative'} gradient goes ${D} from left to right.`]],
          why: `Gradient is how far up or down for every 1 across. ${m > 0 ? 'Positive means up.' : 'Negative means down.'}` };
      },
    },
    spot: {
      'upside-down': (r) => {
        const p = r.int(2, 5), dx = r.int(2, 4), dy = p * dx, x = r.int(0, 4), y = r.int(0, 6);
        return { q: `Find the gradient of the line through ${pt(x, y)} and ${pt(x + dx, y + dy)}.`, lines: [...r.shuffle([`Change in y: ${y + dy} − ${y} = ${dy}`, `Change in x: ${x + dx} − ${x} = ${dx}`]), ['Gradient = {change in x|change in y}'], `= ${raw(dx, dy)} = ${raw(1, p)}`], got: raw(1, p), a: String(p),
          why: 'The fraction is upside down. The change in y goes on top.', fix: ['Gradient = {change in y|change in x}', `= ${raw(dy, dx)} = ${p}`] };
      },
      'mixed-order': (r) => {
        const m = r.int(1, 5), dx = r.int(2, 4), dy = m * dx, x = r.int(1, 4), y = r.int(1, 6);
        const conv = [`y changes by ${y + dy} − ${y} = ${dy}`, [`x changes by ${x} − ${x + dx} = ${-dx}`.replace('-', '−')]];
        return { q: `Find the gradient of the line through ${pt(x, y)} and ${pt(x + dx, y + dy)}.`, lines: [`Go from ${pt(x, y)} to ${pt(x + dx, y + dy)}`, ...r.shuffle(conv), `Gradient = ${dy} ÷ (−${dx}) = ${n(-m)}`], got: n(-m), a: String(m),
          why: `Subtract in the same order both times. From ${x} to ${x + dx}, x goes up by ${dx}.`, fix: [`x changes by ${x + dx} − ${x} = ${dx}`, `Gradient = ${dy} ÷ ${dx} = ${m}`] };
      },
      'subtracting-a-negative': (r) => {
        const p = r.int(1, 3), q = r.int(p + 1, 5), dx = p + q, W = q - p, m = r.nz(-4, 4), dy = m * dx, y = r.int(1, 6), g = dy / W; if (!Number.isInteger(g)) return null;
        const bad = [`Change in x: ${q} − (−${p}) = ${W}`], ok = `Change in y: ${n(y + dy)} − ${y} = ${n(dy)}`;
        return { q: `Find the gradient of the line through ${pt(-p, y)} and ${pt(q, y + dy)}.`, lines: [...(r.chance(0.5) ? [bad, ok] : [ok, bad]), `Gradient = ${n(dy)} ÷ ${W} = ${n(g)}`], got: n(g), a: n(m),
          why: `Subtracting a negative is adding: ${q} + ${p} = ${dx}.`, fix: [`Change in x: ${q} − (−${p}) = ${dx}`, `Gradient = ${n(dy)} ÷ ${dx} = ${n(m)}`] };
      },
      'ignored-the-direction': (r) => {
        const L = lattice(r, [-3, -2, -1]); if (!L) return null; const { m, x1, y1, x2, y2 } = L, dx = x2 - x1, dy = y1 - y2;
        return { q: 'Find the gradient of this line.', diagram: latticeGraph(L), lines: [`Use ${pt(x1, y1)} and ${pt(x2, y2)}`, maybe(r, `The line goes across ${dx}`), [`The change in y is ${dy}`], `Gradient = ${dy} ÷ ${dx} = ${-m}`], got: String(-m), a: n(m),
          why: `The line goes down ${dy}, so the change in y is ${n(-dy)} and the gradient is negative.`, fix: [`The change in y is ${n(-dy)}`, `Gradient = ${n(-dy)} ÷ ${dx} = ${n(m)}`] };
      },
      'change-in-y-sign': (r) => {
        const dx = r.int(2, 4), m = -r.int(2, 4), dy = m * dx, y1 = r.int(2, 7), y2 = y1 + dy, x = r.int(0, 3), W = -y2 - y1; // −5 − 7 worked out as 5 − 7
        if (y2 >= 0 || W === 0 || W % dx || W / dx === m) return null;
        const g = W / dx, bad = [`Change in y: ${n(y2)} − ${y1} = ${n(W)}`], ok = `Change in x: ${x + dx} − ${x} = ${dx}`;
        return { q: `Find the gradient of the line through ${pt(x, y1)} and ${pt(x + dx, y2)}.`, lines: [...r.shuffle([bad, ok]), `Gradient = ${n(W)} ÷ ${dx} = ${n(g)}`], got: n(g), a: n(m),
          why: `Start at ${n(y2)} and go down ${y1} more: ${n(y2)} − ${y1} = ${n(dy)}.`, fix: [`Change in y: ${n(y2)} − ${y1} = ${n(dy)}`, `Gradient = ${n(dy)} ÷ ${dx} = ${n(m)}`] };
      },
    },
  });

  /* ---------- 8.02.04 Finding the equation of a line ---------- */
  const viaPoint = (r) => { const m = r.nz(-5, 5), c = r.nz(-8, 9), p = r.nz(-3, 4), q = m * p + c; return Math.abs(m) === 1 || q === 0 || p === q || q === c || Math.abs(q) > 20 ? null : { m, c, p, q }; };
  play('8.02.04', {
    quick: {
      'gradient-and-intercept': (r) => {
        const m = r.nz(-6, 6), c = r.nz(-8, 9); if (Math.abs(m) === Math.abs(c) || Math.abs(m) === 1) return null;
        return { q: `A line has gradient ${n(m)} and crosses the y-axis at ${pt(0, c)}. What is its equation?`, a: yeq(m, c),
          x: [['swapped-m-and-c', yeq(c, m), 'The gradient and the intercept have been swapped. The gradient goes in front of x.'], r.chance(0.5) ? ['wrong-sign-on-c', yeq(m, -c), `It crosses the y-axis at ${n(c)}, not ${n(-c)}.`] : ['wrong-sign-on-m', yeq(-m, c), `The gradient is ${n(m)}, not ${n(-m)}.`]],
          why: `In y = mx + c, m is the gradient and c is where the line crosses the y-axis.` };
      },
      'gradient-and-point': (r) => {
        const t = viaPoint(r); if (!t) return null; const { m, c, p, q } = t;
        return { q: `A line has gradient ${n(m)} and passes through ${pt(p, q)}. What is its equation?`, a: yeq(m, c),
          x: two(r, [['used-y-as-c', yeq(m, q), `${n(q)} is the y-value when x = ${n(p)}. c is the y-value when x = 0.`], ['wrong-sign-solving', yeq(m, q + m * p), `From ${n(q)} = ${n(m * p)} + c, ${m * p > 0 ? 'subtract' : 'add'} ${Math.abs(m * p)} ${m * p > 0 ? 'from' : 'to'} both sides to find c.`], ['swapped-coordinates', yeq(m, p - m * q), `This uses x = ${n(q)} and y = ${n(p)}. The x-value comes first.`]]),
          why: `${n(q)} = ${n(m)} × ${b(p)} + c, so ${n(q)} = ${n(m * p)} + c and c = ${n(c)}.` };
      },
      'two-points': (r) => {
        const m = r.nz(-4, 4), c = r.nz(-7, 7), x1 = r.int(1, 3), x2 = x1 + r.int(2, 4), y1 = m * x1 + c, y2 = m * x2 + c; if (Math.abs(m) === 1 || y1 === 0) return null;
        return { q: `Find the equation of the line through ${pt(x1, y1)} and ${pt(x2, y2)}.`, a: yeq(m, c),
          x: [['wrong-sign-gradient', yeq(-m, y1 + m * x1), `y goes ${m > 0 ? 'up' : 'down'} as x goes up, so the gradient is ${m > 0 ? 'positive' : 'negative'}. Check with ${pt(x2, y2)}.`], ['used-y-as-c', yeq(m, y1), `${n(y1)} is the y-value when x = ${x1}. c is the y-value when x = 0.`]],
          why: `m = ${n(y2 - y1)} ÷ ${x2 - x1} = ${n(m)}. Then ${n(y1)} = ${n(m)} × ${x1} + c, so c = ${n(c)}.` };
      },
      'from-a-graph': (r) => {
        const L = lattice(r, [-3, -2, -1, 1, 2]); if (!L || L.c === 0 || Math.abs(L.m) === Math.abs(L.c)) return null; const { m, c } = L, z = -c / m;
        const all = [['swapped-m-and-c', yeq(c, m), 'The gradient and the intercept have been swapped. The gradient goes in front of x.'], ['wrong-sign-gradient', yeq(-m, c), `The line slopes ${m > 0 ? 'up' : 'down'} from left to right, so the gradient is ${m > 0 ? 'positive' : 'negative'}.`]];
        if (Number.isInteger(z) && z !== c && r.chance(0.6)) all[0] = ['used-x-axis-crossing', yeq(m, z), `The line crosses the **x-axis** at ${n(z)}. c is where it crosses the y-axis.`];
        return { q: 'What is the equation of this line?', a: yeq(m, c), diagram: latticeGraph(L), x: all,
          why: `It crosses the y-axis at ${pt(0, c)}, so c = ${n(c)}. It goes ${m > 0 ? 'up' : 'down'} ${Math.abs(m)} for every 1 across, so m = ${n(m)}.` };
      },
      'parallel-line': (r) => {
        const t = viaPoint(r); if (!t) return null; const { m, c, p, q } = t, c1 = r.nz(-9, 9); if (c1 === c || c1 === q) return null;
        return { q: `A line is parallel to ${yeq(m, c1)} and passes through ${pt(p, q)}. What is its equation?`, a: yeq(m, c),
          x: [['used-y-as-c', yeq(m, q), `${n(q)} is the y-value when x = ${n(p)}. c is the y-value when x = 0.`], ['changed-the-gradient', yeq(-m, q + m * p), `Parallel lines have the same gradient, so m is ${n(m)}, not ${n(-m)}.`]],
          why: `Parallel, so m = ${n(m)}. Then ${n(q)} = ${n(m)} × ${b(p)} + c, so c = ${n(c)}.` };
      },
      'which-substitution': (r) => {
        const t = viaPoint(r); if (!t) return null; const { m, p, q } = t; if (m === p || m === q) return null;
        return { q: `A line has gradient ${n(m)} and passes through ${pt(p, q)}.\nWhich equation do you solve to find c?`, a: `${n(q)} = ${n(m)} × ${b(p)} + c`,
          x: [['swapped-coordinates', `${n(p)} = ${n(m)} × ${b(q)} + c`, `x and y are the wrong way round. In ${pt(p, q)}, x = ${n(p)} and y = ${n(q)}.`], ['swapped-m-and-y', `${n(m)} = ${n(p)} × ${b(q)} + c`, `${n(m)} is the gradient, so it goes in place of m.`]],
          why: `In y = mx + c, put m = ${n(m)}, x = ${n(p)} and y = ${n(q)}.` };
      },
    },
    spot: {
      'used-y-as-c': (r) => {
        const m = r.nz(-5, 5), c = r.nz(-8, 9), p = r.int(1, 4), q = m * p + c; if (Math.abs(m) === 1 || q === 0) return null;
        return { q: `Find the equation of the line with gradient ${n(m)} that passes through ${pt(p, q)}.`, lines: [maybe(r, 'Use y = mx + c'), `m = ${n(m)}`, [`The y-value is ${n(q)}, so c = ${n(q)}`], `Equation: ${yeq(m, q)}`], got: yeq(m, q), a: yeq(m, c),
          why: `c is the y-value when x = 0. Here x is ${p}, so substitute the point to find c.`, fix: [`${n(q)} = ${n(m)} × ${p} + c`, `c = ${n(c)}`, `Equation: ${yeq(m, c)}`] };
      },
      'swapped-coordinates': (r) => {
        const m = r.int(2, 5), c = r.nz(-8, 9), p = r.int(1, 4), q = m * p + c, C = p - m * q; if (q < 1 || q === p) return null;
        return { q: `Find the equation of the line with gradient ${m} that passes through ${pt(p, q)}.`, lines: [maybe(r, `y = ${m}x + c`), [`At this point, x = ${q} and y = ${p}`], `${p} = ${m} × ${q} + c, so c = ${n(C)}`, `Equation: ${yeq(m, C)}`], got: yeq(m, C), a: yeq(m, c),
          why: 'The x-value comes first in the coordinates.', fix: [`At this point, x = ${p} and y = ${q}`, `${q} = ${m} × ${p} + c, so c = ${n(c)}`, `Equation: ${yeq(m, c)}`] };
      },
      'solved-for-c-wrongly': (r) => {
        const m = r.nz(-5, 5), c = r.nz(-8, 9), p = r.int(1, 4), q = m * p + c, k = m * p, C = q + k; if (Math.abs(m) === 1 || C === 0 || q === 0) return null;
        return { q: `Find the equation of the line with gradient ${n(m)} that passes through ${pt(p, q)}.`, lines: [`${n(q)} = ${n(m)} × ${p} + c`, maybe(r, `${n(q)} = ${n(k)} + c`), [`So c = ${n(q)} ${sg(k)} = ${n(C)}`], `Equation: ${yeq(m, C)}`], got: yeq(m, C), a: yeq(m, c),
          why: `${n(q)} = ${n(k)} + c, so ${k > 0 ? `subtract ${k} from` : `add ${-k} to`} both sides.`, fix: [`c = ${n(q)} ${sg(-k)} = ${n(c)}`, `Equation: ${yeq(m, c)}`] };
      },
      'negative-times-negative': (r) => {
        const m = r.int(-5, -2), p = r.int(-4, -1), c = r.nz(-8, 8), q = m * p + c, C = q + m * p; if (C === 0) return null;
        return { q: `Find the equation of the line with gradient ${n(m)} that passes through ${pt(p, q)}.`, lines: [maybe(r, `Put x = ${n(p)} and y = ${n(q)} in y = mx + c`), [`${n(m)} × (${n(p)}) = ${n(-m * p)}`], `${n(q)} = ${n(-m * p)} + c, so c = ${n(C)}`, `Equation: ${yeq(m, C)}`], got: yeq(m, C), a: yeq(m, c),
          why: 'A negative times a negative is positive.', fix: [`${n(m)} × (${n(p)}) = ${m * p}`, `${n(q)} = ${m * p} + c, so c = ${n(c)}`, `Equation: ${yeq(m, c)}`] };
      },
      'mixed-order': (r) => {
        const m = r.int(1, 4), dx = r.int(2, 4), x = r.int(1, 3), c = r.nz(-3, 8), y1 = m * x + c, y2 = y1 + m * dx, C = y1 + m * x; if (y1 < 0) return null;
        return { q: `Find the equation of the line through ${pt(x, y1)} and ${pt(x + dx, y2)}.`, lines: [[`m = {${y1} − ${y2}|${x + dx} − ${x}} = ${n(-m)}`], maybe(r, `Use the point ${pt(x, y1)}`), `${y1} = ${n(-m)} × ${x} + c, so c = ${C}`, `Equation: ${yeq(-m, C)}`], got: yeq(-m, C), a: yeq(m, c),
          why: 'The top starts with the first point, but the bottom starts with the second point. Use the same order.', fix: [`m = {${y2} − ${y1}|${x + dx} − ${x}} = ${m}`, `${y1} = ${m} × ${x} + c, so c = ${n(c)}`, `Equation: ${yeq(m, c)}`] };
      },
      'swapped-at-the-end': (r) => {
        const m = r.nz(-5, 5), c = r.nz(-8, 9), p = r.int(1, 4), q = m * p + c; if (Math.abs(m) === 1 || m === c) return null;
        return { q: `A line has gradient ${n(m)} and passes through ${pt(p, q)}. Find its equation.`, lines: [`${n(q)} = ${n(m)} × ${p} + c`, `So c = ${n(c)}`, [`m = ${n(m)} and c = ${n(c)}, so ${yeq(c, m)}`]], got: yeq(c, m), a: yeq(m, c),
          why: `The gradient ${n(m)} goes in front of x. The ${n(c)} goes at the end.`, fix: [`m = ${n(m)} and c = ${n(c)}, so ${yeq(m, c)}`] };
      },
    },
  });

  /* ---------- 8.02.05 Recognising types of graph ---------- */
  // eq gives { e: the equation, f: its function, X, Y: how far the sketch goes each way, look }
  const TYPES = {
    linear: { rule: 'A linear equation has x with no powers', of: 'x has no power', eq: (r) => {
      const [m, c, e] = r.pick([() => { const m = r.nz(-4, 5), c = r.nz(-6, 6); return [m, c, yeq(m, c)]; }, () => { const c = r.int(2, 9); return [-1, c, `y = ${c} − x`]; }, () => { const m = r.int(2, 6); return [m, 0, `y = ${m}x`]; }])();
      return { e, f: (x) => m * x + c, X: Math.max(4, 1.5 * Math.abs(c / m)), Y: Math.max(1.8 * Math.abs(c), 2.5 * Math.abs(m)), look: 'a straight line' };
    } },
    quadratic: { rule: 'A quadratic has x^2 as its highest power', of: 'the highest power is x^2', eq: (r, up) => {
      const [a, c, e] = r.pick([() => { const c = r.nz(-6, 6); return [1, c, 'y = ' + ex([[1, 'x^2'], [c, '']])]; }, () => { const a = r.int(2, 5); return [a, 0, `y = ${a}x^2`]; }, ...(up ? [] : [() => { const c = r.int(1, 9); return [-1, c, `y = ${c} − x^2`]; }])])();
      return { e, f: (x) => a * x * x + c, X: Math.max(4, 1.5 * Math.sqrt(Math.abs(c))), Y: Math.max(1.8 * Math.abs(c), 6 * Math.abs(a)), look: a > 0 ? 'a U shape' : 'an upside-down U shape' };
    } },
    cubic: { rule: 'A cubic has x^3 as its highest power', of: 'the highest power is x^3', eq: (r) => {
      const [k, c, e] = r.pick([() => [1, 0, 'y = x^3'], () => { const c = r.nz(-5, 5); return [1, c, 'y = ' + ex([[1, 'x^3'], [c, '']])]; }, () => { const k = r.int(2, 4); return [k, 0, `y = ${k}x^3`]; }])();
      return { e, f: (x) => k * x * x * x + c, X: 2.8, Y: Math.max(2 * Math.abs(c), 8 * k), look: 'an S shape' };
    } },
    reciprocal: { rule: 'A reciprocal has x on the bottom of a fraction', of: 'x is on the bottom of a fraction', eq: (r) => { const k = r.int(1, 9), L = 3.5 * Math.sqrt(k); return { e: `y = {${k}|x}`, f: (x) => k / x, X: L, Y: L, look: 'two separate curves' }; } },
  };
  const KEYS = Object.keys(TYPES);
  const sketch = (g, S = 34) => ({
    w: S + 4, h: S + 5, alt: 'Sketch of a graph on axes with no numbers.',
    draw: (d) => {
      const x0 = 0.5, y0 = 4.5, mid = S / 2, kx = mid / g.X, ky = mid / g.Y; let seg = [];
      d.line(x0, y0 + mid, x0 + S, y0 + mid, { w: 0.25 }); d.line(x0 + mid, y0, x0 + mid, y0 + S, { w: 0.25 });
      d.text('x', x0 + S + 2, y0 + mid, { size: 9 }); d.text('y', x0 + mid, y0 - 2.5, { size: 9 });
      const flush = () => { if (seg.length > 1) d.poly(seg, { open: true, w: 0.55, color: d.col }); seg = []; };
      for (let i = 0; i <= 400; i++) { const x = g.X * (i / 200 - 1), y = g.f(x); if (!isFinite(y) || Math.abs(y) > 0.97 * g.Y) { flush(); continue; } seg.push([x0 + mid + x * kx, y0 + mid - y * ky]); }
      flush();
    },
  });
  const three = (r) => { const [t, u, v] = r.shuffle(KEYS); return [t, u, v].map((k) => Object.assign({ k }, TYPES[k], TYPES[k].eq(r))); };
  const isA = (g) => `${g.rule}.`;
  play('8.02.05', {
    quick: {
      'name-the-type': (r) => {
        const [t, u, v] = three(r);
        return { q: `What type of graph is ${t.e}?`, a: t.k,
          x: [['named-' + u.k, u.k, isA(u)], ['named-' + v.k, v.k, isA(v)]],
          why: `Here ${t.of}, so it is ${t.k}. The graph is ${t.look}.` };
      },
      'which-equation': (r) => {
        const [t, u, v] = three(r);
        return { q: `Which of these has a **${t.k}** graph?`, a: t.e,
          x: [['chose-' + u.k, u.e, `Here ${u.of}, so this is ${u.k}.`], ['chose-' + v.k, v.e, `Here ${v.of}, so this is ${v.k}.`]],
          why: `${isA(t)}` };
      },
      'which-sketch': (r) => {
        const [t, u, v] = three(r);
        return { q: `Which sketch shows ${t.e}?\nThe sketches are not to scale.`, a: t.look, pics: [sketch(t), sketch(u), sketch(v)],
          x: [['chose-' + u.k, u.look, `This is ${u.look}, so it is a ${u.k} graph.`], ['chose-' + v.k, v.look, `This is ${v.look}, so it is a ${v.k} graph.`]],
          why: `In ${t.e}, ${t.of}. It is ${t.k}, so the graph is ${t.look}.` };
      },
      'equation-from-sketch': (r) => {
        const [t, u, v] = three(r);
        return { q: 'Which equation could this graph have?\nThe sketch is not to scale.', a: t.e, diagram: Object.assign(sketch(t, 38), { alt: `Sketch of a graph: ${t.look}.` }),
          x: [['chose-' + u.k, u.e, `Here ${u.of}, so the graph would be ${u.look}.`], ['chose-' + v.k, v.e, `Here ${v.of}, so the graph would be ${v.look}.`]],
          why: `The graph is ${t.look}, so it is ${t.k}: ${t.of}.` };
      },
      'upside-down': (r) => {
        const c = r.int(1, 9), k = r.int(1, 3), Y = 2 * c, X = 1.7 * Math.sqrt(c / k), pic = (f) => sketch({ f, X, Y }), e = `y = ${c} − ${term(k, 'x^2')}`;
        return { q: `Which sketch shows ${e}?\nThe sketches are not to scale.`, a: 'an upside-down U shape', pics: [pic((x) => c - k * x * x), pic((x) => k * x * x - c), pic((x) => c - (c / (X * 0.6)) * x)],
          x: [['missed-the-minus', 'a U shape', 'The x^2 term is negative, so the U is upside down.'], ['x-squared-as-linear', 'a straight line sloping down', 'This would be right for x with no power. x^2 gives a curve.']],
          why: `The highest power is x^2, so it is quadratic. The x^2 term is negative, so the U is upside down.` };
      },
      'expand-first': (r) => {
        const k = r.int(1, 9), cub = r.chance(0.4);
        return cub
          ? { q: `What type of graph is y = x(x^2 + ${k})?`, a: 'cubic', x: [['did-not-expand', 'quadratic', 'Multiply x^2 by the x outside the bracket. That gives x^3.'], ['named-linear', 'linear', 'A linear equation has x with no powers.']], why: `Expand first: x(x^2 + ${k}) = x^3 + ${term(k, 'x')}. The highest power is x^3.` }
          : { q: `What type of graph is y = x(x + ${k})?`, a: 'quadratic', x: [['did-not-expand', 'linear', 'Each x has no power, but x × x = x^2.'], ['named-cubic', 'cubic', 'x × x = x^2, not x^3.']], why: `Expand first: x(x + ${k}) = x^2 + ${term(k, 'x')}. The highest power is x^2.` };
      },
      'reciprocal-and-axes': (r) => {
        const k = r.int(1, 15);
        if (r.chance(0.4)) return { q: `Where does the graph of y = x^2 + ${k} cross the y-axis?`, a: `at (0, ${k})`, // so that "never" is not always the right answer
          x: [['thought-it-never-crosses', 'it never crosses it', `That is true for a reciprocal graph, such as y = {${k}|x}. This graph is quadratic. When x = 0, y = ${k}.`], ['forgot-the-number', 'at (0, 0)', `y = x^2 passes through (0, 0), but here ${k} is added. When x = 0, y = ${k}.`]],
          why: `On the y-axis, x = 0. Then y = 0^2 + ${k} = ${k}.` };
        return { q: `Where does the graph of y = {${k}|x} cross the y-axis?`, a: 'it never crosses it',
          x: [['read-k-as-intercept', `at (0, ${k})`, `This would be right for a straight line ending in + ${k}. Here you would need ${k} ÷ 0, which is not possible.`], ['zero-divided', 'at (0, 0)', `${k} ÷ 0 is not 0. You cannot divide by 0.`]],
          why: `On the y-axis, x = 0. You cannot work out ${k} ÷ 0, so the graph never touches the y-axis.` };
      },
    },
    spot: {
      'expanded-wrongly': (r) => {
        const k = r.int(2, 15);
        return { q: `What type of graph is y = x(x + ${k})?`, lines: [maybe(r, 'Expand the bracket first'), [`x(x + ${k}) = 2x + ${term(k, 'x')}`], 'x has no power', 'The graph is linear'], got: 'linear', a: 'quadratic',
          why: 'x × x = x^2, not 2x.', fix: [`x(x + ${k}) = x^2 + ${term(k, 'x')}`, 'The highest power is x^2', 'The graph is quadratic'] };
      },
      'divided-by-zero': (r) => {
        const k = r.int(2, 15);
        return { q: `Does the graph of y = {${k}|x} pass through (0, 0)?`, lines: [maybe(r, 'x is on the bottom, so the graph is reciprocal'), `At (0, 0), x = 0`, [`When x = 0, y = ${k} ÷ 0 = 0`], `So the graph passes through (0, 0)`], got: 'passes through (0, 0)', a: 'does not pass through (0, 0)', form: true,
          why: `You cannot divide by 0, so there is no y-value when x = 0.`, fix: [`${k} ÷ 0 is not possible`, 'So the graph does not pass through (0, 0)'] };
      },
      'added-the-powers': (r) => {
        const k = r.int(2, 15);
        return { q: `What type of graph is y = x^2 + ${k}x?`, lines: [[`x^2 + ${k}x = ${k}x^3`], 'The highest power is x^3', maybe(r, 'So it is an S shape'), 'The graph is cubic'], got: 'cubic', a: 'quadratic',
          why: `x^2 and ${k}x are not like terms, so they cannot be combined.`, fix: ['The highest power is x^2', 'The graph is quadratic'] };
      },
      'missed-the-minus': (r) => {
        const c = r.int(1, 9), k = r.int(1, 3), e = `y = ${c} − ${term(k, 'x^2')}`;
        return { q: `Describe the shape of the graph of ${e}.`, lines: ['The highest power is x^2, so it is quadratic', maybe(r, `When x = 0, y = ${c}`), [`The graph of ${e} is a U shape`]], got: 'a U shape', a: 'an upside-down U shape',
          why: 'The x^2 term is negative, so the U is upside down.', fix: ['The x^2 term is negative', 'The graph is an upside-down U shape'] };
      },
      'squared-a-negative': (r) => {
        const x = r.int(2, 6), c = r.int(0, 6), s = x * x, B = c - s, G = s + c; if (B >= 0) return null; const e = 'y = ' + ex([[1, 'x^2'], [c, '']]), t = (v) => (c ? ` ${sg(c)} = ${n(v)}` : '');
        return { q: `Find y at both ends of the graph of ${e}, from x = −${x} to x = ${x}.`, lines: [...r.shuffle([`x = ${x}:  ${x} × ${x} = ${s}, so y = ${G}`, [`x = −${x}:  −${x} × −${x} = −${s}, so y = ${n(B)}`]]), `So one end is at ${G} and the other is at ${n(B)}`], got: `one end is at ${G} and the other is at ${n(B)}`, a: `both ends are at ${G}`,
          why: `A negative times a negative is positive: −${x} × −${x} = ${s}. A quadratic is a U shape, so both ends are the same height.`, fix: [`x = −${x}:  −${x} × −${x} = ${s}, so y = ${G}`, `So both ends are at ${G}`] };
      },
    },
  });
})();
