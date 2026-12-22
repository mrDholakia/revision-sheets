/* Quick test and Spot the mistake · Year 6 · Unit 6.01 Coordinates and Line Graphs */
(function () {
  const { play, maybe, fmt: F } = RS;
  const N = (v) => F.n(F.round(v, 4));
  const FAINT = [205, 210, 218], DARK = [30, 30, 30];
  const pt = (x, y) => '(' + N(x) + ', ' + N(y) + ')';
  const range = (a, z) => { const o = []; for (let x = a; x <= z; x++) o.push(x); return o; };
  const tm = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');

  /** grid from −5 to 5 both ways; pts = [[x, y, label], ...]; joins = pairs of points to join */
  const grid4 = (pts, alt, joins = []) => ({
    w: 68, h: 68, alt,
    draw: (d) => {
      const U = 5.4, X = (v) => 34 + v * U, Y = (v) => 35 - v * U;
      for (const v of range(-5, 5)) { d.line(X(v), Y(-5), X(v), Y(5), { color: FAINT, w: 0.15 }); d.line(X(-5), Y(v), X(5), Y(v), { color: FAINT, w: 0.15 }); }
      d.line(X(-5), Y(0), X(5), Y(0), { w: 0.4 }); d.line(X(0), Y(-5), X(0), Y(5), { w: 0.4 });
      for (const v of range(-5, 5)) {
        if (!v) continue;
        d.line(X(v), Y(0), X(v), Y(0) + 0.8, { w: 0.3 }); d.text(N(v), X(v) - (v < 0 ? 0.6 : 0), Y(0) + 2.7, { size: 7.5 });
        d.line(X(0) - 0.8, Y(v), X(0), Y(v), { w: 0.3 }); d.text(N(v), X(0) - 1.2, Y(v) + (v === -1 ? 0.9 : 0), { size: 7.5, align: 'right' });
      }
      d.text('x', X(5) + 2.2, Y(0), { size: 8.5, bold: true }); d.text('y', X(0), Y(5) - 2.6, { size: 8.5, bold: true });
      for (const [p, q] of joins) d.line(X(p[0]), Y(p[1]), X(q[0]), Y(q[1]), { w: 0.4, color: d.col });
      // the label goes on the side away from the axes, in the middle of a square
      for (const [x, y, lab] of pts) { d.circle(X(x), Y(y), 0.8, { fill: DARK }); d.text(lab, X(x) + (x < 0 ? -1 : 1) * U * 0.5, Y(y) + (y < 0 ? 1 : -1) * U * 0.5, { size: 8.5, bold: true }); }
    },
  });

  /** ruled table: rows of cells, widths per column in mm */
  const table = (rows, widths, alt) => {
    const rh = 7, W = widths.reduce((a, v) => a + v, 0), H = rh * rows.length;
    return {
      w: W + 1, h: H + 1, alt,
      draw: (d) => {
        for (let i = 0; i <= rows.length; i++) d.line(0.5, 0.5 + i * rh, 0.5 + W, 0.5 + i * rh, { w: 0.25 });
        let x = 0.5; d.line(x, 0.5, x, 0.5 + H, { w: 0.25 });
        widths.forEach((cw) => { x += cw; d.line(x, 0.5, x, 0.5 + H, { w: 0.25 }); });
        rows.forEach((row, i) => { let cx = 0.5; row.forEach((c, j) => { d.text(String(c), cx + widths[j] / 2, 0.5 + i * rh + rh / 2, { size: 8.5, bold: i === 0 || j === 0 }); cx += widths[j]; }); });
      },
    };
  };

  /* line graph: o = { xt: tick labels, y1: top, gy: one small square, ly: gap between labels, ys: values or null, xl, yl, w, h, alt } */
  const graph = (o) => {
    const w = o.w || 86, h = o.h || 58;
    return { w, h, alt: o.alt, draw: (d) => {
      const small = w < 60, left = small ? 7 : 10, top = 6, PW = w - left - (small ? 3 : 6), PH = h - top - (o.xl ? 11 : 6);
      const k = o.xt.length - 1, X = (i) => left + (i / k) * PW, Y = (v) => top + PH - (v / o.y1) * PH, e = 1e-6, size = 7.5;
      for (let i = 0; i <= k; i++) d.line(X(i), top, X(i), top + PH, { color: FAINT, w: 0.2 });
      for (let v = 0; v <= o.y1 + e; v += o.gy) d.line(left, Y(v), left + PW, Y(v), { color: FAINT, w: 0.2 });
      d.line(left, top + PH, left + PW, top + PH, { w: 0.4 }); d.line(left, top, left, top + PH, { w: 0.4 });
      o.xt.forEach((s, i) => { if (s) d.text(s, X(i), top + PH + 3, { size }); });
      for (let v = 0; v <= o.y1 + e; v += o.ly) d.text(N(v), left - 2, Y(v), { size, align: 'right' });
      if (o.xl) d.text(o.xl, left + PW / 2, top + PH + 8.2, { size: 8 });
      if (o.yl) d.text(o.yl, 1, top - 4, { size: 8, align: 'left' });
      if (o.ys) {
        for (let i = 0; i < k; i++) d.line(X(i), Y(o.ys[i]), X(i + 1), Y(o.ys[i + 1]), { w: 0.5 });
        o.ys.forEach((v, i) => { const s = 0.9; d.line(X(i) - s, Y(v) - s, X(i) + s, Y(v) + s, { w: 0.35 }); d.line(X(i) - s, Y(v) + s, X(i) + s, Y(v) - s, { w: 0.35 }); });
      }
    } };
  };

  /* ---------- 6.01.01 Coordinates in four quadrants ---------- */
  const QUAD = (x, y) => (x > 0 ? (y > 0 ? '1st' : '4th') : (y > 0 ? '2nd' : '3rd'));
  const side = (x) => (x > 0 ? 'right' : 'left'), rise = (y) => (y > 0 ? 'up' : 'down');
  /** a point off the axes, |x| and |y| different, not in the 1st quadrant */
  const offAxis = (r, lim = 5) => { let x, y; do { x = r.nz(-lim, lim); y = r.nz(-lim, lim); } while (Math.abs(x) === Math.abs(y) || (x > 0 && y > 0)); return [x, y]; };
  /** a point with one minus sign lost */
  const lostSign = (r, x, y) => (x < 0 && (y > 0 || r.chance(0.5)) ? [-x, y] : [x, -y]);
  play('6.01.01', {
    quick: {
      'read-a-point': (r) => {
        const [x, y] = offAxis(r), w = lostSign(r, x, y);
        return { q: 'What are the coordinates of P?', diagram: grid4([[x, y, 'P']], 'A grid with x and y from −5 to 5. One point is marked P.'), a: pt(x, y),
          x: [['swapped-x-and-y', pt(y, x), 'The numbers are in the wrong order. Write the across number first.'], ['lost-minus-sign', pt(...w), w[0] !== x ? 'P is to the left of the y-axis, so x is negative.' : 'P is below the x-axis, so y is negative.']],
          why: `From the origin, P is ${Math.abs(x)} ${side(x)} and ${Math.abs(y)} ${rise(y)}, so it is ${pt(x, y)}.` };
      },
      'find-a-point': (r) => {
        const [x, y] = offAxis(r), w = lostSign(r, x, y), [a, b, c] = r.shuffle(['P', 'Q', 'R']);
        return { q: `Which point is at ${pt(x, y)}?`, diagram: grid4([[x, y, a], [y, x, b], [...w, c]], 'A grid with x and y from −5 to 5. Three points are marked P, Q and R.'), a,
          x: [['up-or-down-first', b, `${b} is at ${pt(y, x)}. Go across first, then up or down.`], ['ignored-minus-sign', c, `${c} is at ${pt(...w)}. One minus sign was missed.`]],
          why: `From the origin, go ${Math.abs(x)} ${side(x)}, then ${Math.abs(y)} ${rise(y)}. That is ${a}.` };
      },
      'quadrant': (r) => {
        const k = r.int(2, 4), x = (k === 4 ? 1 : -1) * r.int(1, 9), y = (k === 2 ? 1 : -1) * r.int(1, 9); if (Math.abs(x) === Math.abs(y)) return null;
        const wrong = k === 3 ? [['used-x-sign-only', '2nd', `The 2nd quadrant is to the left, but above the x-axis. Here y is ${N(y)}, so go down.`], ['used-y-sign-only', '4th', `The 4th quadrant is below, but to the right. Here x is ${N(x)}, so go left.`]]
          : [['up-or-down-first', k === 2 ? '4th' : '2nd', 'This uses the first number for up or down. The first number is across.'], ['both-negative', '3rd', `In the 3rd quadrant both numbers are negative. Here only ${k === 2 ? 'x' : 'y'} is negative.`]];
        return { q: `Which quadrant is the point ${pt(x, y)} in?`, a: QUAD(x, y), x: wrong,
          why: `x is ${x > 0 ? 'positive, so go right' : 'negative, so go left'}. y is ${y > 0 ? 'positive, so go up' : 'negative, so go down'}. That is the ${QUAD(x, y)} quadrant.` };
      },
      'on-an-axis': (r) => {
        const v = r.nz(-9, 9), up = r.chance(0.5), X = (s) => `On the x-axis, ${s > 0 ? 'right' : 'left'} of the origin`, Y = (s) => `On the y-axis, ${s > 0 ? 'above' : 'below'} the origin`;
        return { q: `Where is the point ${up ? pt(0, v) : pt(v, 0)}?`, a: up ? Y(v) : X(v),
          x: [['mixed-up-axes', up ? X(v) : Y(v), up ? `The first number is 0, so do not go across at all.` : 'The second number is 0, so do not go up or down at all.'], ['wrong-direction', up ? Y(-v) : X(-v), `${N(v)} is ${v < 0 ? 'negative' : 'positive'}, so go ${up ? rise(v) : side(v)}.`]],
          why: up ? `Go 0 across, then ${Math.abs(v)} ${rise(v)}. That is on the y-axis.` : `Go ${Math.abs(v)} ${side(v)}, then 0 up or down. That is on the x-axis.` };
      },
      'length-of-side': (r) => {
        const p = -r.int(1, 7), q = r.int(1, 8), k = r.nz(-6, 6), lev = r.chance(0.5); if (q === -p) return null;
        const A = lev ? pt(p, k) : pt(k, p), B = lev ? pt(q, k) : pt(k, q), u = (n) => `${n} unit${n === 1 ? '' : 's'}`;
        return { q: `A straight line joins ${A} and ${B}.\nHow long is the line?`, a: u(q - p),
          x: [['ignored-minus-sign', u(Math.abs(q + p)), `This uses ${-p} instead of ${N(p)}. The points are on opposite sides of 0.`], ['counted-marks', u(q - p + 1), 'This counts the marks. Count the spaces between them.']],
          why: `Larger − smaller: ${q} − (${N(p)}) = ${q - p}.` };
      },
      'fourth-vertex': (r) => {
        const a = r.nz(-6, 6), c = r.nz(-6, 6), b = r.nz(-6, 6), e = r.nz(-6, 6); if (Math.abs(a - c) < 3 || Math.abs(b - e) < 3 || (a > 0 && e > 0) || Math.abs(a) === Math.abs(e)) return null;
        const w = lostSign(r, a, e), given = [[a, b], [c, b], [c, e]], is = (p) => given.some((g) => g[0] === p[0] && g[1] === p[1]); if (is(w) || is([e, a])) return null;
        return { q: `Three vertices of a rectangle are\n${given.map((g) => pt(...g)).join(',   ')}.\nWhere is the fourth vertex?`, a: pt(a, e),
          x: [['swapped-x-and-y', pt(e, a), 'The numbers are right, but they are in the wrong order. Write x first.'], ['lost-minus-sign', pt(...w), `The minus sign is missing from ${w[0] !== a ? 'x' : 'y'}.`]],
          why: `It has the same x as ${pt(a, b)} and the same y as ${pt(c, e)}, so it is ${pt(a, e)}.` };
      },
      'midpoint': (r) => {
        const p = -r.int(1, 6), q = r.int(1, 8), k = r.nz(-5, 5), m = (p + q) / 2, h = (q - p) / 2; if (!Number.isInteger(m) || m === 0) return null;
        return { q: `What is the midpoint of the line from ${pt(p, k)} to ${pt(q, k)}?`, a: pt(m, k),
          x: [['half-the-length', pt(h, k), `The line is ${q - p} long and half of that is ${h}. But count the ${h} from x = ${N(p)}, not from 0.`], ['did-not-halve', pt(p + q, k), `${N(p)} + ${q} = ${N(p + q)}, but this still needs dividing by 2.`]],
          why: `Add the x values and divide by 2: (${N(p)} + ${q}) ÷ 2 = ${N(m)}. y stays ${N(k)}.` };
      },
    },
    spot: {
      'up-or-down-first': (r) => {
        const left = r.chance(0.5), x = (left ? -1 : 1) * r.int(1, 9), y = (left ? 1 : -1) * r.int(1, 9); if (Math.abs(x) === Math.abs(y)) return null;
        return { q: `Which quadrant is the point ${pt(x, y)} in?`, lines: [maybe(r, 'Start at the origin'), [`${pt(x, y)} means ${Math.abs(x)} ${rise(x)} and ${Math.abs(y)} ${side(y)}`], `That is the ${QUAD(y, x)} quadrant`], got: QUAD(y, x), a: QUAD(x, y),
          why: 'The first number is across, not up or down.', fix: [`${pt(x, y)} means ${Math.abs(x)} ${side(x)} and ${Math.abs(y)} ${rise(y)}`, `That is the ${QUAD(x, y)} quadrant`] };
      },
      'lost-minus-sign': (r) => {
        const [x, y] = offAxis(r), wx = lostSign(r, x, y)[0] !== x, bx = wx ? -x : x, by = wx ? y : -y;
        const L1 = `P is ${Math.abs(x)} ${side(x)}, so x = ${N(bx)}`, L2 = `P is ${Math.abs(y)} ${rise(y)}, so y = ${N(by)}`;
        return { q: 'Write the coordinates of P.', diagram: grid4([[x, y, 'P']], 'A grid with x and y from −5 to 5. One point is marked P.'), lines: [wx ? [L1] : L1, wx ? L2 : [L2], `P is at ${pt(bx, by)}`], got: pt(bx, by), a: pt(x, y),
          why: wx ? 'Left of the origin means that x is negative.' : 'Below the origin means that y is negative.', fix: [wx ? `P is ${Math.abs(x)} left, so x = ${N(x)}` : `P is ${Math.abs(y)} down, so y = ${N(y)}`, `P is at ${pt(x, y)}`] };
      },
      'length-ignores-minus': (r) => {
        const p = -r.int(1, 6), q = r.int(2, 8), k = r.nz(-6, 6); if (q <= -p + 1) return null;
        return { q: `Find the length of the line from ${pt(p, k)} to ${pt(q, k)}.`, lines: [maybe(r, `Both points have y = ${N(k)}, so the line is level`), [`Length = ${q} − ${-p}`], `Length = ${q + p} units`], got: `${q + p} units`, a: `${q - p} units`,
          why: `The smaller x value is ${N(p)}, not ${-p}. The points are on opposite sides of 0.`, fix: [`Length = ${q} − (${N(p)})`, `Length = ${q - p} units`] };
      },
      'midpoint-sum': (r) => {
        const p = -r.int(1, 6), q = r.int(1, 8), k = r.nz(-5, 5), m = (p + q) / 2, h = (q - p) / 2; if (!Number.isInteger(m)) return null;
        return { q: `Find the midpoint of the line from ${pt(p, k)} to ${pt(q, k)}.`, lines: [maybe(r, `y stays the same: ${N(k)}`), [`Add the x values: ${N(p)} + ${q} = ${q - p}`], `${q - p} ÷ 2 = ${h}`, `Midpoint: ${pt(h, k)}`], got: pt(h, k), a: pt(m, k),
          why: `The minus sign was ignored. From ${N(p)}, go up ${q}: that is ${N(p + q)}.`, fix: [`${N(p)} + ${q} = ${N(p + q)}`, `${N(p + q)} ÷ 2 = ${N(m)}`, `Midpoint: ${pt(m, k)}`] };
      },
      'swapped-at-the-end': (r) => {
        const a = r.nz(-6, 6), c = r.nz(-6, 6), b = r.nz(-6, 6), e = r.nz(-6, 6); if (Math.abs(a - c) < 3 || Math.abs(b - e) < 3 || Math.abs(a) === Math.abs(e)) return null;
        return { q: `Three vertices of a rectangle are ${pt(a, b)}, ${pt(c, b)} and ${pt(c, e)}. Find the fourth vertex.`, lines: [`It has the same x as ${pt(a, b)}: x = ${N(a)}`, `It has the same y as ${pt(c, e)}: y = ${N(e)}`, [`x = ${N(a)} and y = ${N(e)} is the point ${pt(e, a)}`]], got: pt(e, a), a: pt(a, e),
          why: 'The numbers are in the wrong order. The x number is always first.', fix: [`x = ${N(a)} and y = ${N(e)} is the point ${pt(a, e)}`] };
      },
      'one-side-wrong': (r) => {
        const a = -r.int(1, 5), c = r.int(1, 5), b = r.int(1, 5), e = -r.int(1, 5), up = r.chance(0.5), W = c - a, H = b - e, bw = up ? W : Math.abs(c + a), bh = up ? Math.abs(b + e) : H; if (bw < 1 || bh < 1) return null;
        const S = (p, q) => (Math.abs(p) >= Math.abs(q) ? `${p} − ${Math.abs(q)}` : `${Math.abs(q)} − ${p}`);
        const L1 = up ? `Across = ${c} − (${N(a)}) = ${W}` : [`Across = ${S(c, a)} = ${bw}`], L2 = up ? [`Up = ${S(b, e)} = ${bh}`] : `Up = ${b} − (${N(e)}) = ${H}`;
        return { q: `A rectangle has vertices at ${pt(a, b)}, ${pt(c, b)}, ${pt(c, e)} and ${pt(a, e)}. Find its area.`, lines: [L1, L2, `Area = ${bw} × ${bh} = ${bw * bh} square units`], got: `${bw * bh} square units`, a: `${W * H} square units`,
          why: `The minus sign was ignored. The two ends are on opposite sides of 0.`, fix: [up ? `Up = ${b} − (${N(e)}) = ${H}` : `Across = ${c} − (${N(a)}) = ${W}`, `Area = ${W} × ${H} = ${W * H} square units`] };
      },
    },
  });

  /* ---------- 6.01.02 Constructing a line graph ---------- */
  /** heights (cm) of a plant in weeks 0 to k, always growing */
  const grow = (r, k, lo, hi) => { const ys = [r.int(1, 4)]; for (let i = 1; i <= k; i++) ys.push(ys[i - 1] + r.int(lo, hi)); return ys; };
  const plant = (ys, extra = {}) => table([['Week', ...ys.map((_, i) => i)], ['Height (cm)', ...ys]], [24, ...ys.map(() => 10)], 'A table of the height of a plant each week: ' + ys.map((v, i) => `week ${i}, ${v} cm`).join('; ') + '.');
  const STEP = [2, 5, 10, 20, 50];
  play('6.01.02', {
    quick: {
      'equal-steps': (r) => {
        const s = r.pick([2, 5, 10, 20]), top = s * 5, ys = [r.int(1, s)]; for (let i = 1; i < 6; i++) ys.push(ys[i - 1] + r.int(1, s)); if (ys[5] <= 4 * s || ys[5] > top || ys.every((v, i) => !i || v - ys[i - 1] === ys[1] - ys[0])) return null;
        const bad = { 2: [0, 1, 2, 4, 8, 16], 5: [0, 5, 10, 20, 30, 50], 10: [0, 10, 20, 40, 60, 100], 20: [0, 10, 20, 40, 80, 100] }[s];
        return { q: `A line graph will show these heights in cm:\n${ys.join(',  ')}\nWhich numbers should go up the vertical axis?`, a: range(0, 5).map((i) => i * s).join(', '),
          x: [['unequal-steps', bad.join(', '), 'These steps are not all equal. Every step on an axis must be the same size.'], ['used-the-data', ys.join(', '), 'These are the heights to plot, not a scale. Their steps are not equal.']],
          why: `Go up in equal steps past the biggest height, ${ys[5]} cm. Here every step is ${s}.`.replace('past', ys[5] === top ? 'to' : 'past') };
      },
      'square-worth': (r) => {
        const i = r.int(1, 4), s = STEP[i], low = STEP[i - 1], big = [0, 10, 20, 50, 100][i], mx = r.int(low * 10 + 1, s * 10 - 1); if (mx % 10 === 0) return null;
        return { q: `The biggest value to plot is ${mx}. The vertical axis starts at 0 and has 10 squares.\nChoose the smallest easy step that fits. What should each square be worth?`, a: String(s),
          x: [['scale-too-small', String(low), `10 squares of ${low} only reach ${10 * low}, so ${mx} would not fit.`], r.chance(0.5) ? ['scale-too-big', String(big), `This fits, but it is not the smallest easy step. 10 squares of ${s} reach ${10 * s}, which is enough.`] : ['used-exact-division', N(mx / 10), `This fits, but steps of ${N(mx / 10)} are very hard to plot and read. Round up to an easy number.`]],
          why: `${mx} ÷ 10 = ${N(mx / 10)}. Round up to an easy step: ${s}. Then the axis goes up to ${10 * s}.` };
      },
      'point-to-plot': (r) => {
        const ys = grow(r, 5, 2, 6), i = r.int(1, 5); if (ys[i] === i || ys[i - 1] === i) return null;
        return { q: `Week goes across and height goes up.\nWhich point shows the height in week ${i}?`, diagram: plant(ys), a: pt(i, ys[i]),
          x: [['swapped-axes', pt(ys[i], i), 'This puts the height across. Week goes across, so it is written first.'], ['counted-from-one', pt(i, ys[i - 1]), `This is the height in week ${i - 1}. The first column is week 0, not week 1.`]],
          why: `In week ${i} the height is ${ys[i]} cm. Go across to ${i}, then up to ${ys[i]}.` };
      },
      'height-on-axis': (r) => {
        const [ly, gy] = r.pick([[10, 2], [20, 4], [50, 10], [20, 5]]), n = ly / gy, k = r.int(1, 3), j = r.int(1, n - 1), v = k * ly + j * gy; if (j * gy === j) return null;
        return { q: `The vertical axis is labelled 0, ${ly}, ${2 * ly}, ${3 * ly}, … with ${n} squares between each pair of labels.\nHow do you plot ${v}?`, a: `${j} square${j === 1 ? '' : 's'} above ${k * ly}`,
          x: [['square-worth-1', `${j * gy} squares above ${k * ly}`, `This makes each square worth 1. ${n} squares are worth ${ly}, so each one is worth ${gy}.`], ['counted-down', `${j} square${j === 1 ? '' : 's'} below ${k * ly}`, `This is ${k * ly - j * gy}. ${v} is more than ${k * ly}, so go up.`]],
          why: `${ly} ÷ ${n} = ${gy}, so each square is worth ${gy}. ${v} is ${j * gy} more than ${k * ly}, and ${j * gy} ÷ ${gy} = ${j}.` };
      },
      'between-points': (r) => {
        const ys = grow(r, 4, 2, 8), i = r.int(1, 3), a = ys[i], b = ys[i + 1], m = (a + b) / 2, drop = r.pick([0, 1, 2, 2]); if ((b - a) % 2 || (b - a) / 2 === a) return null;
        return { q: `The points are joined with straight lines.\nEstimate the height after ${i}{1|2} weeks.`, diagram: plant(ys), a: `${m} cm`,
          x: [['used-the-point-before', `${a} cm`, `This is the height at week ${i}. Half a week later the plant is taller.`], ['half-the-difference', `${(b - a) / 2} cm`, `This is how much the plant grew in half a week. Add it to ${a} cm.`], ['used-the-point-after', `${b} cm`, `This is the height at week ${i + 1}. Half a week before that the plant is shorter.`]].filter((_, n) => n !== drop),
          why: `Halfway between ${a} and ${b}: (${a} + ${b}) ÷ 2 = ${m}.` };
      },
      'which-graph': (r) => {
        const v = r.shuffle([2, 4, 6, 8, 10, 12, 14, 16]).slice(0, 4), s = v.slice().sort((a, b) => a - b); if (v.join() === s.join() || v.join() === s.slice().reverse().join() || v.every((x, i) => Math.abs(x - s[i]) < 4)) return null;
        const T = ['1 pm', '2 pm', '3 pm', '4 pm'], g = (ys) => graph({ xt: T, y1: 16, gy: 2, ly: 4, ys, w: 44, h: 40 });
        return { q: 'The table shows the temperature outside.\nWhich line graph is correct?', diagram: table([['Time', ...T], ['Temp (°C)', ...v]], [22, 13, 13, 13, 13], 'A table of temperatures: ' + v.map((x, i) => `${T[i]}, ${x} °C`).join('; ') + '.'),
          a: `points at ${v.join(', ')}`, pics: [g(v), g(s), g(v.map((x) => x / 2))],
          x: [['put-values-in-order', `points at ${s.join(', ')}`, 'The temperatures were put in order of size. Plot them in order of time.'], ['square-worth-1', `points at ${v.map((x) => x / 2).join(', ')}`, 'Each square was counted as 1 °C. Two squares are worth 4, so each square is worth 2 °C.']],
          why: `Each square going up is 2 °C. The points go at ${v.join(', ').replace(/, (\d+)$/, ' and $1')}.` };
      },
    },
    spot: {
      'unequal-steps': (r) => {
        const s = r.pick([5, 10, 20]), miss = r.int(2, 4), n = 6, ok = range(0, n).map((i) => i * s), bad = range(0, n + 1).filter((i) => i !== miss).map((i) => i * s), mx = r.int(s * (n - 1) + 1, s * n - 1);
        return { q: `The biggest height to plot is ${mx} cm. Write a scale for the axis.`, lines: [`Start at 0 and go past ${mx}`, maybe(r, `Go up in steps of ${s}`), [`Equal steps: ${bad.join(', ')}`]], got: bad.join(', '), a: ok.join(', '), form: true,
          why: `The step from ${(miss - 1) * s} to ${(miss + 1) * s} is ${2 * s}, but the others are ${s}. ${miss * s} is missing.`, fix: [`Equal steps: ${ok.join(', ')}`] };
      },
      'scale-too-small': (r) => {
        const i = r.int(1, 4), s = STEP[i], low = STEP[i - 1], mx = r.int(low * 10 + 1, s * 10 - 1); if (mx % 10 === 0) return null;
        return { q: `The biggest height is ${mx} cm. The axis starts at 0 and has 10 squares. What should each square be worth?`, lines: [maybe(r, `${mx} ÷ 10 = ${N(mx / 10)}`), [`10 squares of ${low} cm will reach ${mx} cm`], `Each square is worth ${low} cm`], got: `${low} cm`, a: `${s} cm`,
          why: `10 × ${low} = ${10 * low}, so the axis stops at ${10 * low} cm. The point for ${mx} cm would not fit.`, fix: [`10 squares of ${s} cm reach ${10 * s} cm, so ${mx} cm fits`, `Each square is worth ${s} cm`] };
      },
      'square-worth-1': (r) => {
        const [ly, n] = r.pick([[10, 5], [20, 5], [20, 4], [50, 5]]), gy = ly / n, k = r.int(1, 4), j = r.int(1, n - 1), v = k * ly + j * gy, sq = (m) => `${m} square${m === 1 ? '' : 's'} above ${k * ly}`;
        return { q: `The axis is labelled 0, ${ly}, ${2 * ly}, ${3 * ly}, … with ${n} squares between labels. How do you plot ${v}?`, lines: [`${v} is ${v - k * ly} more than ${k * ly}`, ['Each square is worth 1'], maybe(r, `So count ${v - k * ly} squares`), `Plot it ${sq(v - k * ly)}`], got: sq(v - k * ly), a: sq(j),
          why: `${n} squares are worth ${ly}, so each square is worth ${gy}.`, fix: [`${ly} ÷ ${n} = ${gy}, so each square is worth ${gy}`, `Plot it ${sq(j)}`] };
      },
      'forgot-to-add': (r) => {
        const ys = grow(r, 4, 2, 8), i = r.int(1, 3), a = ys[i], b = ys[i + 1]; if ((b - a) % 2 || (b - a) / 2 === a) return null;
        return { q: `Estimate the height after ${i}{1|2} weeks.`, diagram: plant(ys), lines: [`Week ${i} is ${a} cm and week ${i + 1} is ${b} cm`, maybe(r, `${b} − ${a} = ${b - a}`), [`Halfway height = ${b - a} ÷ 2`], `Height = ${(b - a) / 2} cm`], got: `${(b - a) / 2} cm`, a: `${(a + b) / 2} cm`,
          why: `This is only how much the plant grew in half a week. The height must be between ${a} cm and ${b} cm.`, fix: [`Halfway height = (${a} + ${b}) ÷ 2`, `Height = ${(a + b) / 2} cm`] };
      },
      'counted-columns': (r) => {
        const ys = grow(r, 5, 2, 6), i = r.int(1, 5); if (ys[i - 1] === i) return null;
        return { q: `Week goes across and height goes up. Which point shows week ${i}?`, diagram: plant(ys), lines: [[`In week ${i} the height is ${ys[i - 1]} cm`], maybe(r, `Go across to ${i}, then up to ${ys[i - 1]}`), `Plot the point ${pt(i, ys[i - 1])}`], got: pt(i, ys[i - 1]), a: pt(i, ys[i]),
          why: `${ys[i - 1]} cm is the height in week ${i - 1}. The first column is week 0, so read the heading of each column.`, fix: [`In week ${i} the height is ${ys[i]} cm`, `Plot the point ${pt(i, ys[i])}`] };
      },
    },
  });

  /* ---------- 6.01.03 Reading tables ---------- */
  const STOPS = [['School', 'Library', 'Park', 'Station'], ['Market', 'Church', 'Bridge', 'Harbour'], ['Airport', 'Hotel', 'Museum', 'Zoo']];
  const mins = (m) => `${m} minute${m === 1 ? '' : 's'}`;
  /** bus timetable with k buses: { stops, bus: times in minutes, diagram } */
  const buses = (r, k) => {
    const stops = r.pick(STOPS), gaps = [r.int(7, 18), r.int(8, 19), r.int(7, 18)], start = 8 * 60 + r.int(0, 8) * 5, every = r.pick([20, 25, 30, 35]);
    const bus = range(0, k - 1).map((j) => { const t = [start + j * every]; gaps.forEach((g) => t.push(t[t.length - 1] + g)); return t; });
    return { stops, bus, diagram: table([['', ...bus.map((_, j) => 'Bus ' + (j + 1))], ...stops.map((s, i) => [s, ...bus.map((t) => tm(t[i]))])], [20, ...bus.map(() => 15)],
      'A bus timetable. ' + stops.map((s, i) => `${s}: ${bus.map((t, j) => `Bus ${j + 1} at ${tm(t[i])}`).join(', ')}.`).join(' ')) };
  };
  const KIDS = ['Amara', 'Ben', 'Chloe', 'Dev', 'Ella', 'Finn'], MON = ['Jan', 'Feb', 'Mar'];
  const books = (names, v) => table([['', ...MON], ...names.map((nm, i) => [nm, ...v[i]])], [20, 14, 14, 14], 'A table of books read. ' + names.map((nm, i) => `${nm}: ${v[i].map((x, j) => `${MON[j]} ${x}`).join(', ')}.`).join(' '));
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  /** a journey that crosses the hour once: start and end in minutes */
  const trip = (r) => { const h = r.int(9, 16) * 60, a = h - r.int(2, 7) * 5 + r.int(0, 2), b = h + r.int(5, 34); return { a, b, h, m1: a % 60, m2: b % 60, len: b - a }; };
  play('6.01.03', {
    quick: {
      'find-the-time': (r) => {
        const T = buses(r, 3), s = r.int(0, 3), j = r.int(0, 2), s2 = s === 3 ? 2 : s === 0 ? 1 : s + r.sign(), j2 = r.not(0, 2, [j]); if (T.bus[j][s2] === T.bus[j2][s]) return null;
        return { q: `What time is Bus ${j + 1} at the ${T.stops[s]}?`, diagram: T.diagram, a: tm(T.bus[j][s]),
          x: [['wrong-row', tm(T.bus[j][s2]), `This is Bus ${j + 1} at the ${T.stops[s2]}. Look along the ${T.stops[s]} row.`], ['wrong-column', tm(T.bus[j2][s]), `This is Bus ${j2 + 1} at the ${T.stops[s]}. Look down the Bus ${j + 1} column.`]],
          why: `The ${T.stops[s]} row and the Bus ${j + 1} column meet at ${tm(T.bus[j][s])}.` };
      },
      'journey-time': (r) => {
        const { a, b, h, m1, m2, len } = trip(r); if (Math.abs(m1 - m2) < 3) return null;
        return { q: `A train leaves at ${tm(a)} and arrives at ${tm(b)}.\nHow long is the journey?`, a: mins(len),
          x: [['subtracted-like-numbers', mins(100 + m2 - m1), 'This subtracts the times like ordinary numbers. There are 60 minutes in an hour, not 100.'], ['subtracted-the-minutes', mins(Math.abs(m1 - m2)), `This is only the difference between ${m1} and ${m2}. Count on through the hour.`]],
          why: `${tm(a)} to ${tm(h)} is ${60 - m1} minutes. ${tm(h)} to ${tm(b)} is ${m2} minutes. ${60 - m1} + ${m2} = ${len}.` };
      },
      'total-for-one-person': (r) => {
        const names = r.shuffle(KIDS).slice(0, 3), v = names.map(() => MON.map(() => r.int(2, 12))), p = r.int(0, 2), row = v[p], T = sum(row), C = sum(v.map((x) => x[p])), two = row[0] + row[1]; if (C === two) return null;
        return { q: `The table shows how many books three children read.\nHow many books did ${names[p]} read altogether?`, diagram: books(names, v), a: String(T),
          x: [['added-the-column', String(C), `This is the ${MON[p]} column. It adds the books of all three children.`], ['missed-a-month', String(two), 'This leaves out Mar. “Altogether” means all three months.']],
          why: `Read along the row for ${names[p]}: ${row.join(' + ')} = ${T}.` };
      },
      'most-in-one-month': (r) => {
        const names = r.shuffle(KIDS).slice(0, 3), m = r.int(0, 2), best = (f) => { const a = [0, 1, 2].map(f), k = Math.max(...a); return a.filter((x) => x === k).length === 1 ? a.indexOf(k) : -1; };
        let v, p, q, s, n = 0; do { v = names.map(() => MON.map(() => r.int(2, 14))); p = best((i) => v[i][m]); q = best((i) => sum(v[i])); s = best((i) => Math.max(...v[i])); } while ((p < 0 || q < 0 || s < 0 || new Set([p, q, s]).size < 3) && ++n < 400);
        if (n >= 400) return null; const top = Math.max(...v[s]), M = MON[v[s].indexOf(top)];
        return { q: `The table shows how many books three children read.\nWho read the most books in ${MON[m]}?`, diagram: books(names, v), a: names[p],
          x: [['used-the-total', names[q], `${names[q]} read the most in all three months together. The question asks only about ${MON[m]}.`], ['biggest-number-in-table', names[s], `${names[s]} has the biggest number in the table, ${top}, but that is for ${M}.`]],
          why: `Read down the ${MON[m]} column: ${v.map((x) => x[m]).join(', ')}. The biggest is ${v[p][m]}, for ${names[p]}.` };
      },
      'latest-bus': (r) => {
        const T = buses(r, 4), j = r.int(1, 2), need = T.bus[j][3] + r.int(1, T.bus[j + 1][3] - T.bus[j][3] - 1), [A, , , D] = T.stops, t = (k) => tm(T.bus[k][0]);
        return { q: `${r.name()} must be at the ${D} by ${tm(need)}.\nWhat is the time of the latest bus to catch from the ${A}?`, diagram: T.diagram, a: t(j),
          x: [['arrives-too-late', t(j + 1), `This bus gets to the ${D} at ${tm(T.bus[j + 1][3])}, which is too late.`], r.chance(0.5) ? ['not-the-latest', t(j - 1), `This bus is in time, but the next one, at ${t(j)}, is in time too.`] : ['gave-the-arrival-time', tm(T.bus[j][3]), `This is when the right bus gets to the ${D}. The question asks when it leaves the ${A}.`]],
          why: `In the ${D} row, the last time before ${tm(need)} is ${tm(T.bus[j][3])}. That is Bus ${j + 1}, which leaves the ${A} at ${t(j)}.` };
      },
      'missing-value': (r) => {
        const v = [r.int(4, 19), r.int(4, 19), r.int(4, 19)], T = sum(v), k = r.int(0, 2), D = ['Mon', 'Tue', 'Wed'], [p, q] = v.filter((_, i) => i !== k); if (new Set([v[k], p + q, T - p]).size < 3) return null;
        return { q: 'The table shows ice creams sold. One number is missing.\nWhat is the missing number?', diagram: table([['Day', ...D, 'Total'], ['Sold', ...v.map((x, i) => (i === k ? '?' : x)), T]], [16, 14, 14, 14, 16], `A table of ice creams sold. ${v.map((x, i) => `${D[i]}: ${i === k ? 'missing' : x}`).join(', ')}. Total: ${T}.`), a: String(v[k]),
          x: [['added-the-known-values', String(p + q), `This is ${p} + ${q}, the two days you know. Take it away from the total.`], ['took-away-one-value', String(T - p), `This takes away only the ${p}. Take away the ${q} as well.`]],
          why: `${p} + ${q} = ${p + q}, and ${T} − ${p + q} = ${v[k]}.` };
      },
    },
    spot: {
      'sixty-not-a-hundred': (r) => {
        const { a, b, h, m1, m2, len } = trip(r), w = 100 + m2 - m1;
        return { q: `A bus leaves at ${tm(a)} and arrives at ${tm(b)}. How long is the journey?`, lines: [maybe(r, 'Journey time = end time − start time'), [`From ${tm(a)} to ${tm(b)} is ${tm(b).replace(':', '').replace(/^0/, '')} − ${tm(a).replace(':', '').replace(/^0/, '')}`], `The journey takes ${mins(w)}`], got: mins(w), a: mins(len),
          why: 'The times were subtracted like ordinary numbers. An hour has 60 minutes, not 100.', fix: [`${tm(a)} to ${tm(h)} is ${60 - m1} minutes`, `${tm(h)} to ${tm(b)} is ${m2} minutes`, `${60 - m1} + ${m2} = ${len}, so ${mins(len)}`] };
      },
      'minutes-to-the-hour': (r) => {
        const { a, b, h, m1, m2, len } = trip(r); if (m1 === 30) return null; const w = m1 + m2;
        const L = r.shuffle([[`${tm(a)} to ${tm(h)} is ${m1} minutes`], `${tm(h)} to ${tm(b)} is ${m2} minutes`]);
        return { q: `A lesson starts at ${tm(a)} and ends at ${tm(b)}. How long is it?`, lines: [...L, `${L[0][0].length > 1 ? `${m1} + ${m2}` : `${m2} + ${m1}`} = ${w}, so ${mins(w)}`], got: mins(w), a: mins(len),
          why: `${m1} is the minutes **after** the hour. Count on from ${m1} to 60.`, fix: [`${tm(a)} to ${tm(h)} is ${60 - m1} minutes`, `${60 - m1} + ${m2} = ${len}, so ${mins(len)}`] };
      },
      'read-the-wrong-row': (r) => {
        const T = buses(r, 3), j = r.int(0, 2), s = r.int(1, 2), s2 = s + 1, t0 = T.bus[j][0], bad = T.bus[j][s2] - t0, ok = T.bus[j][s] - t0;
        const L = [`Bus ${j + 1} leaves the ${T.stops[0]} at ${tm(t0)}`, [`It gets to the ${T.stops[s]} at ${tm(T.bus[j][s2])}`]];
        return { q: `How long does Bus ${j + 1} take from the ${T.stops[0]} to the ${T.stops[s]}?`, diagram: T.diagram, lines: [...(r.chance(0.5) ? L : L.reverse().map((x) => (Array.isArray(x) ? [`Bus ${j + 1} gets to the ${T.stops[s]} at ${tm(T.bus[j][s2])}`] : `It leaves the ${T.stops[0]} at ${tm(t0)}`))), `The journey takes ${mins(bad)}`], got: mins(bad), a: mins(ok),
          why: `${tm(T.bus[j][s2])} is in the ${T.stops[s2]} row. Follow the ${T.stops[s]} row across to Bus ${j + 1}.`, fix: [`Bus ${j + 1} gets to the ${T.stops[s]} at ${tm(T.bus[j][s])}`, `The journey takes ${mins(ok)}`] };
      },
      'too-late': (r) => {
        const T = buses(r, 3), j = r.int(0, 1), need = T.bus[j][3] + r.int(1, T.bus[j + 1][3] - T.bus[j][3] - 1), D = T.stops[3];
        return { q: `Which is the latest bus that gets to the ${D} by ${tm(need)}?`, diagram: T.diagram, lines: [`Look along the ${D} row`, maybe(r, `Bus ${j + 1} arrives at ${tm(T.bus[j][3])}`), `Bus ${j + 2} arrives at ${tm(T.bus[j + 1][3])}`, [`Bus ${j + 2} is in time, so the answer is Bus ${j + 2}`]], got: `Bus ${j + 2}`, a: `Bus ${j + 1}`,
          why: `${tm(T.bus[j + 1][3])} is after ${tm(need)}, so Bus ${j + 2} is too late.`, fix: [`Bus ${j + 1} arrives at ${tm(T.bus[j][3])}, which is in time`, `The answer is Bus ${j + 1}`] };
      },
      'missing-value': (r) => {
        const g = r.int(8, 16), b = r.int(8, 16), gp = r.int(3, g - 2), T = g + b, bp = r.int(3, b - 2), nb = b - bp, w = T - bp; if (b === g) return null;
        return { q: `A class has ${T} children. ${g} are girls. ${bp} boys have a pet. How many boys do **not** have a pet?`, lines: [`Total = ${T} and girls = ${g}`, [`The number of boys is ${T}`], `Boys with no pet = ${T} − ${bp} = ${w}`], got: String(w), a: String(nb),
          why: `${T} is all the children, not just the boys. Take away the girls first.`, fix: [`Number of boys = ${T} − ${g} = ${b}`, `Boys with no pet = ${b} − ${bp} = ${nb}`] };
      },
    },
  });

  /* ---------- 6.01.04 Interpreting line graphs ---------- */
  const HOURS = (h0, k) => range(h0, h0 + k - 1).map((h) => h + ':00');
  /** temperatures at 6 times: up to one peak, then down; all even, from 4 to 28 */
  const day = (r) => {
    const peak = r.int(2, 4), ys = [r.int(2, 7) * 2]; for (let i = 1; i < 6; i++) ys.push(ys[i - 1] + (i <= peak ? 1 : -1) * r.int(1, 4) * 2);
    const ch = ys.slice(1).map((v, i) => v - ys[i]), up = Math.max(...ch), down = Math.min(...ch), one = (v) => ch.filter((c) => c === v).length === 1;
    return Math.max(...ys) > 28 || Math.min(...ys) < 4 || !one(up) || !one(down) ? null : { ys, xt: HOURS(r.int(8, 11), 6), peak, up, down, big: ch.indexOf(up), drop: ch.indexOf(down) };
  };
  const garden = (T) => graph({ xt: T.xt, y1: 30, gy: 2, ly: 10, ys: T.ys, xl: 'Time', yl: 'Temperature (°C)', alt: `A line graph of temperature from ${T.xt[0]} to ${T.xt[5]}. The vertical axis is labelled 0, 10, 20, 30 with 5 squares between labels. The line goes up and then down.` });
  /** a cycle ride: km at 6 times, starting at 0, with one rest */
  const ride = (r) => {
    const stop = r.int(1, 3), leg = range(0, 4).map((i) => (i === stop ? 0 : r.int(1, 3) * 5)), ys = [0]; leg.forEach((v) => ys.push(ys[ys.length - 1] + v));
    return ys[5] > 40 ? null : { ys, leg, stop, xt: HOURS(r.int(8, 10), 6), nm: r.name() };
  };
  const trek = (R) => graph({ xt: R.xt, y1: 40, gy: 5, ly: 10, ys: R.ys, xl: 'Time', yl: 'Distance (km)', alt: `A line graph of the distance cycled from ${R.xt[0]} to ${R.xt[5]}. The vertical axis is labelled every 10 km with 2 squares between labels.` });
  const pair = (xt, i) => `${xt[i]} and ${xt[i + 1]}`;
  play('6.01.04', {
    quick: {
      'read-a-value': (r) => {
        const T = day(r); if (!T) return null; const i = r.int(0, 5), v = T.ys[i], over = v % 10, w = v - over + over / 2, near = [i - 1, i + 1].filter((k) => k >= 0 && k < 6 && T.ys[k] !== w); if (!over || !near.length) return null;
        const k = r.pick(near);
        return { q: `What was the temperature at ${T.xt[i]}?`, diagram: garden(T), a: `${v} °C`,
          x: [['square-worth-1', `${w} °C`, 'This counts each square as 1 °C. 5 squares are worth 10 °C, so each square is 2 °C.'], ['wrong-time', `${T.ys[k]} °C`, `This is the temperature at ${T.xt[k]}. Go up from ${T.xt[i]}.`]],
          why: `Each square is 2 °C. Go up from ${T.xt[i]} to the line, then across to ${v} °C.` };
      },
      'biggest-rise': (r) => {
        const T = day(r); if (!T || T.big === T.peak - 1) return null;
        return { q: 'Between which two times did the temperature **rise** the most?', diagram: garden(T), a: pair(T.xt, T.big),
          x: [['chose-the-highest-part', pair(T.xt, T.peak - 1), `This goes up to the highest point, but the line is not so steep. It rises only ${T.ys[T.peak] - T.ys[T.peak - 1]} °C.`], ['chose-a-fall', pair(T.xt, T.drop), 'The line goes down here, so the temperature fell.']],
          why: `The steepest part going up is from ${T.ys[T.big]} °C to ${T.ys[T.big + 1]} °C. That is a rise of ${T.up} °C.` };
      },
      'highest-minus-lowest': (r) => {
        const T = day(r); if (!T) return null; const hi = Math.max(...T.ys), lo = Math.min(...T.ys), end = Math.abs(T.ys[5] - T.ys[0]); if (end === hi - lo || end === 0) return null;
        return { q: 'What is the difference between the highest and lowest temperatures?', diagram: garden(T), a: `${hi - lo} °C`,
          x: [r.chance(0.5) ? ['gave-the-highest', `${hi} °C`, `This is the highest temperature. Take away the lowest, ${lo} °C.`] : ['gave-the-lowest', `${lo} °C`, `This is the lowest temperature. Take it away from the highest, ${hi} °C.`], ['first-and-last', `${end} °C`, 'This is the difference between the first and last points. They are not the highest and the lowest.']],
          why: `Highest − lowest = ${hi} − ${lo} = ${hi - lo}.` };
      },
      'flat-line': (r) => {
        const R = ride(r); if (!R) return null; const i = R.stop;
        return { q: `The graph shows how far ${R.nm} has cycled.\nWhat was happening between ${pair(R.xt, i)}?`, diagram: trek(R), a: `${R.nm} had stopped for a rest`,
          x: [['graph-as-a-picture', `${R.nm} was cycling on a flat road`, 'The graph shows distance, not the shape of the road. A flat line means the distance did not change.'], ['constant-speed', `${R.nm} was cycling at a steady speed`, 'At a steady speed the distance goes up, so the line slopes. Here the line is flat.']],
          why: `The distance is ${R.ys[i]} km at both times, so ${R.nm} did not move.` };
      },
      'distance-in-one-hour': (r) => {
        const R = ride(r); if (!R) return null; const i = r.int(1, 4), d = R.leg[i], a = R.ys[i], b = R.ys[i + 1]; if (!d || d === a) return null;
        return { q: `The graph shows how far ${R.nm} has cycled.\nHow far did ${R.nm} cycle between ${pair(R.xt, i)}?`, diagram: trek(R), a: `${d} km`,
          x: [['total-so-far', `${b} km`, `This is the distance since the start, at ${R.xt[i + 1]}. Take away the ${a} km already done.`], ['read-the-start', `${a} km`, `This is how far ${R.nm} had gone by ${R.xt[i]}.`]],
          why: `${b} − ${a} = ${d}, so ${R.nm} cycled ${d} km in that hour.` };
      },
      'between-points': (r) => {
        const T = day(r); if (!T) return null; const i = r.int(0, 4), a = T.ys[i], b = T.ys[i + 1], m = (a + b) / 2, over = m % 10, w1 = m - over / 2, pick = r.int(0, 2); if (over % 2 || !over) return null;
        const W = [['used-the-point-before', `${a} °C`, `This is the temperature at ${T.xt[i]}. Read from the line halfway to ${T.xt[i + 1]}.`], ['used-the-point-after', `${b} °C`, `This is the temperature at ${T.xt[i + 1]}. Read from the line halfway from ${T.xt[i]}.`], ['square-worth-1', `${w1} °C`, 'This counts each square as 1 °C. 5 squares are worth 10 °C, so each square is 2 °C.']];
        return { q: `Estimate the temperature at ${T.xt[i].replace(':00', ':30')}.`, diagram: garden(T), a: `${m} °C`,
          x: W.filter((_, n) => n !== pick),
          why: `${T.xt[i].replace(':00', ':30')} is halfway between ${T.xt[i]} and ${T.xt[i + 1]}. Halfway between ${a} and ${b} is ${m}.` };
      },
    },
    spot: {
      'square-worth-1': (r) => {
        const T = day(r); if (!T) return null; const i = r.int(0, 5), v = T.ys[i], over = v % 10, base = v - over; if (!over) return null; const w = base + over / 2, sq = `${over / 2} square${over === 2 ? '' : 's'}`;
        return { q: `What was the temperature at ${T.xt[i]}?`, diagram: garden(T), lines: [...r.shuffle([`At ${T.xt[i]} the line is ${sq} above ${base}`, ['Each square is worth 1 °C']]), maybe(r, `${base} + ${over / 2} = ${w}`), `The temperature was ${w} °C`], got: `${w} °C`, a: `${v} °C`,
          why: '5 squares are worth 10 °C, so each square is worth 2 °C.', fix: ['10 ÷ 5 = 2, so each square is worth 2 °C', `${base} + ${over} = ${v}, so it was ${v} °C`] };
      },
      'highest-not-steepest': (r) => {
        const T = day(r); if (!T || T.big === T.peak - 1) return null; const p = T.peak - 1;
        return { q: 'Between which two times did the temperature rise the most?', diagram: garden(T), lines: [maybe(r, 'The temperature rises where the line goes up'), [`The biggest rise is the part that reaches the highest point`], maybe(r, `The highest point is at ${T.xt[T.peak]}`), `Answer: ${pair(T.xt, p)}`], got: pair(T.xt, p), a: pair(T.xt, T.big),
          why: `The highest point is not the same as the biggest rise. Look for the **steepest** part going up.`, fix: [`${pair(T.xt, p)}: a rise of ${T.ys[p + 1] - T.ys[p]} °C`, `${pair(T.xt, T.big)}: a rise of ${T.up} °C, which is the most`] };
      },
      'total-not-difference': (r) => {
        const R = ride(r); if (!R) return null; const i = r.int(1, 4), d = R.leg[i], a = R.ys[i], b = R.ys[i + 1]; if (!d) return null;
        return { q: `How far did ${R.nm} cycle between ${pair(R.xt, i)}?`, diagram: trek(R), lines: [maybe(r, `At ${R.xt[i]} the distance is ${a} km`), `At ${R.xt[i + 1]} the distance is ${b} km`, [`So ${b} km was cycled in that hour`], `Answer: ${b} km`], got: `${b} km`, a: `${d} km`,
          why: `${b} km is the distance since the start. ${a} km of it was done before ${R.xt[i]}.`, fix: [`${b} − ${a} = ${d}`, `Answer: ${d} km`] };
      },
      'flat-means-stopped': (r) => {
        const R = ride(r); if (!R) return null; const i = R.stop;
        return { q: `For how long was ${R.nm} moving, from ${R.xt[0]} to ${R.xt[5]}?`, diagram: trek(R), lines: [...r.shuffle([`${R.xt[0]} to ${R.xt[5]} is 5 hours`, [`The flat part means ${R.nm} was moving at a steady speed`]]), `So ${R.nm} was moving for all 5 hours`], got: '5 hours', a: '4 hours',
          why: `A flat line means the distance did not change, so ${R.nm} had stopped for 1 hour.`, fix: [`The flat part means ${R.nm} had stopped`, '5 − 1 = 4, so 4 hours'] };
      },
      'lowest-is-not-first': (r) => {
        const T = day(r); if (!T) return null; const hi = Math.max(...T.ys), lo = Math.min(...T.ys), s = T.ys[0]; if (s === lo) return null;
        const L = r.shuffle([`The highest temperature is ${hi} °C`, [`The lowest temperature is ${s} °C`]]);
        return { q: 'Find the difference between the highest and lowest temperatures.', diagram: garden(T), lines: [...L, `${hi} − ${s} = ${hi - s}, so ${hi - s} °C`], got: `${hi - s} °C`, a: `${hi - lo} °C`,
          why: `${s} °C is the first temperature, not the lowest. The line is lower at ${T.xt[5]}.`, fix: [`The lowest temperature is ${lo} °C, at ${T.xt[5]}`, `${hi} − ${lo} = ${hi - lo}, so ${hi - lo} °C`] };
      },
    },
  });

  /* ---------- 6.01.05 Reading unlabelled scales ---------- */
  /** number line with k equal intervals; labels = { mark: text }, arrow = mark number or null */
  const scale = (k, labels, arrow, alt) => ({ w: 86, h: 20, alt, draw: (d) => {
    const x0 = 6, x1 = 80, y = 13, X = (i) => x0 + (i / k) * (x1 - x0);
    d.line(x0, y, x1, y, { w: 0.45 });
    for (let i = 0; i <= k; i++) d.line(X(i), y - (labels[i] != null ? 3 : 2), X(i), y, { w: 0.35 });
    for (const i in labels) d.text(labels[i], X(+i), y + 3.2, { size: 8.5 });
    if (arrow == null) return;
    const ax = X(arrow); d.line(ax, y - 9.5, ax, y - 4.8, { w: 0.4 }); d.poly([[ax - 1.1, y - 5.6], [ax + 1.1, y - 5.6], [ax, y - 3.5]], { fill: DARK, w: 0.2 });
  } });
  const plain = (k, a, z, A) => scale(k, { 0: N(a), [k]: N(z) }, A, `A scale from ${N(a)} to ${N(z)} with ${k - 1} unlabelled marks between. An arrow points to one of the marks.`);
  play('6.01.05', {
    quick: {
      'one-interval': (r) => {
        const k = r.pick([4, 5]), step = k === 4 ? r.pick([5, 10, 15, 20, 25, 50]) : r.pick([4, 8, 12, 20, 40]), s0 = r.int(0, 3) * step * k, D = step * k, w = k === 4 ? D / 5 : D / 4;
        return { q: 'What is each interval on this scale worth?', diagram: scale(k, { 0: N(s0), [k]: N(s0 + D) }, null, `A scale from ${s0} to ${s0 + D} with ${k - 1} unlabelled marks between.`), a: String(step),
          x: [['counted-marks', String(w), k === 4 ? `This divides by 5, the number of marks. Count the spaces between the marks: there are 4.` : 'This divides by 4, the number of marks without labels. Count the spaces: there are 5.'], ['assumed-1', '1', `${k} intervals of 1 would only go up by ${k}. The scale goes up by ${D}.`]],
          why: `${s0 + D} − ${s0} = ${D}. There are ${k} intervals, and ${D} ÷ ${k} = ${step}.` };
      },
      'starts-at-zero': (r) => {
        const k = r.pick([4, 5, 10]), step = r.pick(k === 10 ? [2, 5, 20, 50] : k === 4 ? [5, 10, 20, 25, 50] : [4, 8, 20, 40]), A = r.int(2, k - 1), top = step * k, w = k === 4 ? top / 5 : k === 5 ? top / 4 : 10; if (w === step) return null;
        return { q: 'What number is the arrow pointing to?', diagram: plain(k, 0, top, A), a: String(A * step),
          x: [['assumed-1', String(A), `This counts in ones. Each interval is worth ${step}.`], k === 10 ? ['assumed-10', String(A * 10), `This counts in tens. There are 10 intervals, but each one is worth ${top} ÷ 10 = ${step}.`] : ['counted-marks', String(A * w), `This makes each interval worth ${w}. There are ${k} spaces, so divide ${top} by ${k}.`]],
          why: `${top} ÷ ${k} = ${step} for each interval. ${A} × ${step} = ${A * step}.` };
      },
      'starts-at-another-number': (r) => {
        const k = r.pick([4, 5, 10]), step = r.pick([2, 5, 10, 20, 50]), s0 = r.int(1, 6) * step * k, A = r.int(2, k - 1), v = s0 + A * step;
        return { q: 'What number is the arrow pointing to?', diagram: plain(k, s0, s0 + step * k, A), a: String(v),
          x: [['assumed-1', String(s0 + A), `This counts on in ones. Each interval is worth ${step}.`], r.chance(0.5) ? ['one-interval-too-far', String(v + step), `This is one interval too far. Count spaces, starting from ${s0}.`] : ['forgot-the-start', String(A * step), `This counts from 0, but the scale starts at ${s0}.`]],
          why: `${s0 + step * k} − ${s0} = ${step * k}, and ${step * k} ÷ ${k} = ${step}. Then ${s0} + ${A} × ${step} = ${v}.` };
      },
      'decimal-intervals': (r) => {
        const k = r.pick([4, 5]), step = k === 5 ? 0.2 : 0.25, s0 = r.int(1, 9), A = r.int(2, k - 1), v = s0 + A * step, ws = k === 5 ? 0.25 : 0.2, far = A * ws >= 1;
        return { q: 'What number is the arrow pointing to?', diagram: plain(k, s0, s0 + 1, A), a: N(v),
          x: [['counted-in-tenths', N(s0 + A / 10), `This counts in tenths, but there are ${k} intervals, not 10. Each one is worth ${step}.`], far ? ['one-interval-short', N(v - step), `This is one interval too few. Count the spaces from ${s0}: the arrow is ${A} intervals along.`] : ['counted-marks', N(s0 + A * ws), k === 5 ? 'This makes each interval worth 0.25. There are 4 marks between the labels, but 5 spaces. Divide 1 by 5.' : 'This makes each interval worth 0.2. There are 5 marks with the two ends, but only 4 spaces. Divide 1 by 4.']],
          why: `${s0 + 1} − ${s0} = 1, and 1 ÷ ${k} = ${step}. Then ${s0} + ${A} × ${step} = ${N(v)}.` };
      },
      'negative-start': (r) => {
        const k = r.pick([4, 5, 10]), step = r.pick([2, 5, 10, 20]), z = r.int(2, k - 1), s0 = -z * step, A = r.int(1, z - 1), v = s0 + A * step;
        return { q: 'What number is the arrow pointing to?', diagram: plain(k, s0, s0 + step * k, A), a: N(v),
          x: [r.chance(0.5) ? ['lost-minus-sign', N(-v), 'The arrow is to the left of 0, so the number is negative.'] : ['assumed-1', N(s0 + A), `This counts on in ones. Each interval is worth ${step}.`], ['counted-the-wrong-way', N(s0 - A * step), `This gets smaller than ${N(s0)}. Moving right, the numbers go up.`]],
          why: `${N(s0 + step * k)} − (${N(s0)}) = ${step * k}, and ${step * k} ÷ ${k} = ${step}. From ${N(s0)}, count up ${A === 1 ? '1 step' : A + ' steps'} of ${step} to ${N(v)}.` };
      },
      'outside-the-labels': (r) => {
        const step = r.pick([2, 5, 10, 25]), k = 10, i1 = r.int(1, 3), g = r.pick([4, 5]), i2 = i1 + g, e = r.int(1, Math.min(10 - i2, g - 1)), A = i2 + e, s0 = r.int(1, 4) * step * 5, v1 = s0 + i1 * step, v2 = v1 + g * step, bad = (g * step) / (g === 5 ? 4 : 5), wv = v2 + e * (Number.isInteger(bad) ? bad : 1);
        return { q: 'What number is the arrow pointing to?', diagram: scale(k, { [i1]: N(v1), [i2]: N(v2) }, A, `A scale with 10 intervals. Only two marks have labels: ${v1} and ${v2}. An arrow points to a mark after ${v2}.`), a: String(v2 + e * step),
          x: [Number.isInteger(bad) ? ['counted-marks', String(wv), `This makes each interval worth ${bad}. There are ${g} spaces between ${v1} and ${v2}.`] : ['assumed-1', String(wv), `This counts on in ones. Each interval is worth ${step}.`], Number.isInteger(bad) && r.chance(0.6) ? ['assumed-1', String(v2 + e), `This counts on in ones. Each interval is worth ${step}.`] : ['same-gap-again', String(v2 + g * step), `This adds ${g * step} again. That is worth ${g} intervals, but the arrow is only ${e === 1 ? '1 interval' : e + ' intervals'} after ${v2}.`]],
          why: `${v2} − ${v1} = ${g * step} over ${g} intervals, so each is ${step}. Then ${v2} + ${e} × ${step} = ${v2 + e * step}.` };
      },
    },
    spot: {
      'counted-marks': (r) => {
        const D = r.pick([20, 40, 60, 100, 200]), k = 5, s0 = r.int(1, 4) * D, A = r.int(2, 4), w = D / 4, ok = D / 5;
        return { q: 'What number is the arrow pointing to?', diagram: plain(k, s0, s0 + D, A), lines: [`${s0 + D} − ${s0} = ${D}`, ['There are 4 marks in between, so 4 intervals'], `${D} ÷ 4 = ${w}`, `${s0} + ${A} × ${w} = ${s0 + A * w}`], got: String(s0 + A * w), a: String(s0 + A * ok),
          why: '4 marks make 5 intervals. Count the spaces, not the marks.', fix: ['There are 5 intervals', `${D} ÷ 5 = ${ok}`, `${s0} + ${A} × ${ok} = ${s0 + A * ok}`] };
      },
      'assumed-1': (r) => {
        const k = r.pick([4, 5, 10]), step = r.pick([2, 5, 10, 20]), s0 = r.int(1, 6) * step * k, A = r.int(2, k - 1);
        return { q: 'What number is the arrow pointing to?', diagram: plain(k, s0, s0 + step * k, A), lines: [maybe(r, `The arrow is ${A} intervals after ${s0}`), ['Each interval is worth 1'], `${s0} + ${A} = ${s0 + A}`, maybe(r, `Answer: ${s0 + A}`)], got: String(s0 + A), a: String(s0 + A * step),
          why: `${k} intervals go up by ${step * k}, so each one is worth more than 1. Always work it out.`, fix: [`${step * k} ÷ ${k} = ${step}`, `${s0} + ${A} × ${step} = ${s0 + A * step}`] };
      },
      'forgot-the-start': (r) => {
        const k = r.pick([4, 5, 10]), step = r.pick([2, 5, 10, 20]), s0 = r.int(1, 6) * step * k, A = r.int(2, k - 1);
        return { q: 'What number is the arrow pointing to?', diagram: plain(k, s0, s0 + step * k, A), lines: [maybe(r, `${s0 + step * k} − ${s0} = ${step * k}`), `Each interval is ${step * k} ÷ ${k} = ${step}`, [`The arrow is at ${A} × ${step} = ${A * step}`]], got: String(A * step), a: String(s0 + A * step),
          why: `The scale starts at ${s0}, not at 0. Add on from ${s0}.`, fix: [`The arrow is at ${s0} + ${A} × ${step} = ${s0 + A * step}`] };
      },
      'tenths': (r) => {
        const k = r.pick([4, 5]), step = k === 5 ? 0.2 : 0.25, s0 = r.int(1, 9), A = r.int(2, k - 1);
        return { q: 'What number is the arrow pointing to?', diagram: plain(k, s0, s0 + 1, A), lines: [maybe(r, `The arrow is between ${s0} and ${s0 + 1}`), ['Each interval is worth 0.1'], `${A} × 0.1 = ${N(A / 10)}`, `${s0} + ${N(A / 10)} = ${N(s0 + A / 10)}`], got: N(s0 + A / 10), a: N(s0 + A * step),
          why: `There are ${k} intervals between ${s0} and ${s0 + 1}, not 10.`, fix: [`1 ÷ ${k} = ${step}`, `${s0} + ${A} × ${step} = ${N(s0 + A * step)}`] };
      },
      'negative-difference': (r) => {
        const k = r.pick([4, 5]), step = r.pick([5, 10, 20]), z = 1, s0 = -z * step, top = s0 + step * k, D = top + s0, A = r.int(2, k - 1), w = D / k; if (!Number.isInteger(w) || w === step) return null;
        return { q: 'What number is the arrow pointing to?', diagram: plain(k, s0, top, A), lines: [maybe(r, `There are ${k} intervals`), [`From ${N(s0)} to ${top} is ${D}`], `${D} ÷ ${k} = ${w}`, `${N(s0)} + ${A} × ${w} = ${N(s0 + A * w)}`], got: N(s0 + A * w), a: N(s0 + A * step),
          why: `The minus sign was ignored. From ${N(s0)} to 0 is ${-s0}, and from 0 to ${top} is ${top} more.`, fix: [`${top} − (${N(s0)}) = ${step * k}`, `${step * k} ÷ ${k} = ${step}`, `${N(s0)} + ${A} × ${step} = ${N(s0 + A * step)}`] };
      },
    },
  });
})();
