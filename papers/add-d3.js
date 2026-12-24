/* Unstuck. Copyright (c) 2026 Mr Dholakia. All rights reserved. See LICENSE. */
/* Practice papers, Additional: slots D11 to D15. */
(function () {
  const RS = window.RS, F = RS.fmt, { axes, shape, RED, SHADE } = RS.PK, M = F.MINUS;
  const LINE = [178, 187, 198], FINE = [226, 230, 236], PALE = [242, 245, 248];
  const names = (r, n) => r.shuffle(['Amara', 'Ben', 'Chloe', 'Dev', 'Ella', 'Finn', 'Grace', 'Hari', 'Isla', 'Jai', 'Kai', 'Leah', 'Maya', 'Noah', 'Priya', 'Sam', 'Zara']).slice(0, n);
  /** try random choices until one passes */
  const until = (make) => { for (let i = 0; i < 20000; i++) { const v = make(); if (v) return v; } throw new Error('no version found'); };
  /** 3 significant figures, keeping a last zero (2.60) */
  const sf3 = (v) => { const p = 2 - Math.floor(Math.log10(v)); return p > 0 ? v.toFixed(p) : String(Math.round(v / 10 ** -p) * 10 ** -p); };
  /** a square root as a calculator shows it, cut off after 3 decimal places */
  const cut = (v) => (Math.abs(v - Math.round(v)) < 1e-9 ? F.n(Math.round(v)) : (Math.floor(v * 1000) / 1000).toFixed(3) + '...');
  /** v is not close to the edge between two 3-figure answers */
  const safe = (v) => { const p = 10 ** (2 - Math.floor(Math.log10(v))), f = (v * p) % 1; return Math.abs(f - 0.5) > 0.12; };
  const whole = (v) => Math.abs(v - Math.round(v)) < 1e-9;
  const pt = (p) => `(${F.n(p[0])}, ${F.n(p[1])})`;
  const arcPts = (x, y, R, a0, a1, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const t = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [x + R * Math.cos(t), y - R * Math.sin(t)]; });
  /** measuring line with small end marks */
  const dim = (d, x1, y1, x2, y2) => { const l = Math.hypot(x2 - x1, y2 - y1), u = (y2 - y1) / l * 1.2, v = (x2 - x1) / l * 1.2, o = { w: 0.2, color: [90, 100, 115] }; d.line(x1, y1, x2, y2, o); d.line(x1 - u, y1 + v, x1 + u, y1 - v, o); d.line(x2 - u, y2 + v, x2 + u, y2 - v, o); };
  /** plain squared grid, W by H squares of s mm. plot(d, X, Y) in squares, y up */
  const squares = (W, H, s, plot) => ({ w: W * s + 1, h: H * s + 1, draw(d) {
    for (let i = 0; i <= W; i++) d.line(0.5 + i * s, 0.5, 0.5 + i * s, 0.5 + H * s, { color: LINE, w: 0.2 });
    for (let j = 0; j <= H; j++) d.line(0.5, 0.5 + j * s, 0.5 + W * s, 0.5 + j * s, { color: LINE, w: 0.2 });
    plot(d, (x) => 0.5 + x * s, (y) => 0.5 + (H - y) * s);
  } });
  /** axes with shaded shapes underneath, so that they never hide the numbers */
  const shaded = (shapes, o) => { const g = axes(o); return { w: g.w, h: g.h, draw(d) { for (const S of shapes) d.poly(S.map(([x, y]) => [g.X(x), g.Y(y)]), { fill: SHADE, w: 0.45 }); g.draw(d); } }; };
  /** axes with fine lines between the numbered ones. fx, fy: units between fine lines */
  const fineAxes = (o, fx, fy) => { const g = axes(o); return { w: g.w, h: g.h, draw(d) {
    for (let v = o.x[0]; v <= o.x[1] + 1e-9; v += fx) d.line(g.X(v), g.Y(o.y[0]), g.X(v), g.Y(o.y[1]), { color: FINE, w: 0.12 });
    for (let v = o.y[0]; v <= o.y[1] + 1e-9; v += fy) d.line(g.X(o.x[0]), g.Y(v), g.X(o.x[1]), g.Y(v), { color: FINE, w: 0.12 });
    g.draw(d);
  } }; };
  const curve = (d, X, Y, f, a, b, o) => d.poly(Array.from({ length: 81 }, (_, i) => { const x = a + (b - a) * i / 80; return [X(x), Y(f(x))]; }), Object.assign({ open: true, w: 0.45 }, o));
  /** the line y = mx + k, kept inside the grid */
  const lineIn = (d, X, Y, m, k, [x0, x1], [y0, y1], o) => { let a = x0, b = x1; if (m) { const p = (y0 - k) / m, q = (y1 - k) / m; a = Math.max(a, Math.min(p, q)); b = Math.min(b, Math.max(p, q)); } d.line(X(a), Y(m * a + k), X(b), Y(m * b + k), Object.assign({ w: 0.45 }, o)); };
  /** a table of values: top and bottom rows of text, '' for an empty box */
  const table = (top, bottom, done) => { const c = 13, w0 = 12, w = w0 + c * top.length + 1; return { w, h: 17, draw(d) {
    for (const y of [0.5, 8.5, 16.5]) d.line(0.5, y, w - 0.5, y, { w: 0.3 });
    for (let i = 0; i <= top.length + 1; i++) { const x = i ? w0 + (i - 1) * c + 0.5 : 0.5; d.line(x, 0.5, x, 16.5, { w: 0.3 }); }
    d.text('x', w0 / 2 + 0.5, 4.6, { size: 10, bold: true }); d.text('y', w0 / 2 + 0.5, 12.6, { size: 10, bold: true });
    top.forEach((t, i) => { const x = w0 + (i + 0.5) * c + 0.5; d.text(F.n(t), x, 4.6, { size: 10 }); if (bottom[i] !== '') d.text(F.n(bottom[i]), x, 12.6, { size: 10 }); else if (done) d.text(F.n(done[i]), x, 12.6, { size: 10, color: RED, bold: true }); });
  } }; };

  /* ---------- D11 Pythagoras ---------- */
  RS.paperQ('D11', 'tent-and-rope', (r) => {
    // lengths in tenths of a metre: [height, [half base, sloping side], ...]
    const FAM = [[24, [18, 30], [32, 40], [45, 51]], [15, [8, 17], [20, 25], [36, 39]], [20, [15, 25], [21, 29], [48, 52]], [21, [20, 29], [28, 35]], [16, [12, 20], [30, 34]], [12, [9, 15], [16, 20], [35, 37]], [28, [21, 35], [45, 53]]];
    const [h, ...T] = r.pick(FAM), [i, j] = until(() => { const i = r.int(0, T.length - 1), j = r.int(0, T.length - 1); return T[j][0] - T[i][0] >= 6 && [i, j]; }), [a, s] = T[i], [m, rope] = T[j], v = (n) => F.n(n / 10), m2 = (n) => F.n(n * n / 100);
    const e = until(() => { const e = r.int(12, 38) / 10, H = Math.sqrt(0.75) * e, A = e * H / 2; return !whole(e) && safe(A) && sf3(e * +sf3(H) / 2) === sf3(A) && { e, H, A }; });
    const k = Math.min(100 / (a + m), 30 / h), dia = { w: (a + m) * k + 16, h: h * k + 16, draw(d) {
      const y = 5 + h * k, x = 8, B = [x, y], C = [x + 2 * a * k, y], A = [x + a * k, 5], P = [x + (a + m) * k, y];
      d.poly([B, C, A], { fill: SHADE, w: 0.45 }); d.line(...C, ...P); d.line(...A, ...P, { w: 0.35 });
      d.line(...A, A[0], y, { dash: true, w: 0.25 }); d.rightAngle(A[0], y, 90, 0, 2.2);
      d.text('A', A[0], 1.8, { size: 9 }); d.text('B', x - 2.5, y + 1.5, { size: 9 }); d.text('C', C[0], y + 3, { size: 9 }); d.text('P', P[0] + 2.5, y + 1.5, { size: 9 });
      const nr = Math.hypot(m, h), nl = Math.hypot(a, h);
      d.text(`${v(s)} m`, (A[0] + B[0]) / 2 - h / nl * 2 - 0.5, (5 + y) / 2 - a / nl * 2, { size: 9, align: 'right' });
      d.text(`${v(rope)} m`, (A[0] + P[0]) / 2 + h / nr * 2 + 1, (5 + y) / 2 - m / nr * 2.4, { size: 9, align: 'left' });
      dim(d, x, y + 6, C[0], y + 6); d.text(`${v(2 * a)} m`, A[0], y + 9, { size: 9 });
    } };
    return { q: `The front of a tent is an isosceles triangle ABC. AB = AC = ${v(s)} m and BC = ${v(2 * a)} m.\nA rope AP is ${v(rope)} m long. B, C and P are in a straight line on flat ground.`, diagram: dia, parts: [
      { t: ['8.03.02', '8.03.04'], q: 'Work out the height of the tent.', marks: 2, unit: 'm', a: `${v(h)} m`, w: [['M1', `Half of BC is ${v(a)} m, so height^2 = ${v(s)}^2 ${M} ${v(a)}^2 = ${m2(h)}`], ['A1', `Height = √${m2(h)} = ${v(h)} m`]] },
      { t: ['8.03.04'], needs: [0], q: 'Work out the distance from C to P.', marks: 3, unit: 'm', a: `${v(m - a)} m`, w: [['M1', `From the middle of BC to P: √(${v(rope)}^2 ${M} ${v(h)}^2)`], ['A1', `= √${m2(m)} = ${v(m)} m`], ['A1', `CP = ${v(m)} ${M} ${v(a)} = ${v(m - a)} m`]], note: 'Follow through from the height in part (a).' },
      { own: true, t: ['8.03.03'], q: `The front of another tent is an equilateral triangle with sides of ${F.n(e.e)} m. Work out the area of this triangle. Give your answer to 3 significant figures.`, marks: 3, unit: 'm^2', a: `${sf3(e.A)} m^2`, w: [['M1', `Height^2 = ${F.n(e.e)}^2 ${M} ${F.n(e.e / 2)}^2 = ${F.n(e.e * e.e * 0.75)}`], ['M1', `Height = ${cut(e.H)}, then area = {1|2} × ${F.n(e.e)} × ${cut(e.H)}`], ['A1', `= ${cut(e.A)} = ${sf3(e.A)} m^2`]] },
    ] };
  });

  RS.paperQ('D11', 'triangle-on-a-grid', (r) => {
    const v = until(() => {
      const p = r.nz(-5, 5), q = r.nz(-5, 5), g = r.pick([1, 1, 2, 3]) * r.sign(), B = [r.nz(-2, 9), r.nz(-2, 7)], A = [B[0] + p, B[1] + q], C = [B[0] - g * q, B[1] + g * p], P = [A, B, C];
      const L = p * p + q * q, AC = L * (1 + g * g);
      return Math.abs(p) !== Math.abs(q) && P.every(([x, y]) => x >= -2 && x <= 9 && y >= -2 && y <= 7 && x && y && x !== -1 && y !== -1) && L >= 10 && !whole(Math.sqrt(L)) && safe(Math.sqrt(L)) && L * g * g >= 10 && { A, B, C, p, q, g, L, AC };
    });
    const { A, B, C, p, q, g, L, AC } = v, [t1, t2, hyp] = r.pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 6, 10], [6, 8, 10], [9, 12, 15], [8, 15, 17]]), up = r.sign(), yD = A[1] + up * t2, dx = Math.abs(p), dy = Math.abs(q), a = Math.abs(g);
    const grid = shaded([[A, B, C]], { x: [-2, 10], y: [-2, 8], s: 5, plot: (d, X, Y) => {
      d.poly([A, B, C].map(([x, y]) => [X(x), Y(y)]), { w: 0.45 });
      const cx = (A[0] + B[0] + C[0]) / 3, cy = (A[1] + B[1] + C[1]) / 3; [[A, 'A'], [B, 'B'], [C, 'C']].forEach(([[x, y], n]) => { const l = Math.hypot(x - cx, y - cy); d.circle(X(x), Y(y), 0.5, { fill: [30, 38, 50] }); d.text(n, X(x) + (x - cx) / l * 3, Y(y) - (y - cy) / l * 3, { size: 9, bold: true }); });
    } });
    return { q: `A is the point ${pt(A)}, B is the point ${pt(B)} and C is the point ${pt(C)}. Each square on the grid is 1 unit by 1 unit.`, diagram: grid, side: true, parts: [
      { t: ['8.03.01'], q: 'Work out the length of AB. Give your answer to 3 significant figures.', marks: 2, space: 22, unit: 'units', a: `${sf3(Math.sqrt(L))} units`, w: [['M1', `AB^2 = ${dx}^2 + ${dy}^2 = ${L}`], ['A1', `AB = √${L} = ${cut(Math.sqrt(L))} = ${sf3(Math.sqrt(L))}`]] },
      { t: ['8.03.03'], q: 'Show that triangle ABC has a right angle at B.', marks: 3, space: 36, line: false, a: 'Shown: AB^2 + BC^2 = AC^2', w: [['M1', `AB^2 = ${L} and BC^2 = ${a * dy}^2 + ${a * dx}^2 = ${L * a * a}`], ['M1', `AC^2 = ${Math.abs(A[0] - C[0])}^2 + ${Math.abs(A[1] - C[1])}^2 = ${AC}`], ['A1', `${L} + ${L * a * a} = ${AC}, so AB^2 + BC^2 = AC^2 and the angle at B is a right angle`]], note: 'The final mark needs the sum and a conclusion. Rounded lengths that only nearly agree get the method marks only. Accept for 3 marks a complete argument that the gradients of AB and BC multiply to −1, or one with two right-angled triangles turned through 90°.' },
      { own: `A is the point ${pt(A)}.`, t: ['8.03.02', '8.03.03'], q: `D is the point (k, ${F.n(yD)}). The length of AD is ${hyp} units. Work out the **two** possible values of k.`, marks: 3, space: 34, a: `k = ${F.n(A[0] + t1)} or k = ${F.n(A[0] - t1)}`, w: [['M1', `The difference in the y-coordinates is ${t2}`], ['M1', `Distance across = √(${hyp}^2 ${M} ${t2}^2) = √${t1 * t1} = ${t1}`], ['A1', `k = ${F.n(A[0])} + ${t1} = ${F.n(A[0] + t1)} or k = ${F.n(A[0])} ${M} ${t1} = ${F.n(A[0] - t1)}`]], note: 'Both values are needed for the last mark. D does not have to be on the printed grid.' },
    ] };
  });

  RS.paperQ('D11', 'box-and-rod', (r) => {
    const v = until(() => {
      const [a, b, e] = r.pick([[8, 6, 10], [12, 9, 15], [12, 5, 13], [15, 8, 17], [16, 12, 20], [20, 15, 25], [24, 10, 26], [21, 20, 29], [24, 18, 30], [15, 20, 25]]), c = r.int(5, 24), D = e * e + c * c, g = Math.sqrt(D), fits = r.chance(0.5), L = fits ? Math.floor(g) : Math.ceil(g);
      return !whole(g) && safe(g) && Math.abs(L - g) > 0.15 && L > Math.sqrt(Math.max(a * a + c * c, b * b + c * c, e * e)) + 0.3 && c / a > 0.4 && c / a < 1.3 && { a, b, c, e, D, g, fits, L };
    });
    const { a, b, c, e, D, g, fits, L } = v, k = Math.min(40 / a, 26 / c), W = a * k, H = c * k, miss = ([p, q]) => Math.min(3, Math.abs((H + q) * W / (W + p) - H)), [ox, oy] = [[15, 9], [15, 13], [15, 6], [20, 7], [11, 13]].sort((p, q) => miss(q) - miss(p))[0]; // AG must miss the other corners
    const [x, h, z] = r.pick([[4, 7, 9], [6, 7, 11], [6, 17, 19], [10, 23, 27], [12, 14, 22], [8, 14, 18], [12, 21, 27], [10, 5, 15], [20, 17, 33]]);
    const dia = { w: W + ox + 24, h: H + oy + 11, draw(d) {
      const y0 = 5 + oy + H, A = [6, y0], B = [6 + W, y0], C = [6 + W + ox, y0 - oy], D0 = [6 + ox, y0 - oy], up = ([p, q]) => [p, q - H];
      d.line(...A, ...D0, { dash: true, w: 0.25 }); d.line(...D0, ...C, { dash: true, w: 0.25 }); d.line(...D0, ...up(D0), { dash: true, w: 0.25 });
      d.poly([A, B, up(B), up(A)]); d.poly([B, C, up(C), up(B)]); d.poly([up(A), up(B), up(C), up(D0)]);
      d.line(...A, ...C, { w: 0.3, color: [27, 90, 160] }); d.line(...A, ...up(C), { w: 0.55, color: RED });
      const t = (s, x, y, al) => d.text(s, x, y, { size: 9, align: al });
      t('A', 3, y0 + 1); t('B', B[0] + 1, y0 + 2.8); t('C', C[0] + 2.6, C[1] + 1); t('G', C[0] + 2.6, C[1] - H - 0.5);
      t(`${a} cm`, 6 + W / 2, y0 + 3); t(`${b} cm`, B[0] + ox / 2 + 3, y0 - oy / 2 + 2, 'left'); t(`${c} cm`, C[0] + 1.8, C[1] - H / 2, 'left');
    } };
    return { q: `The diagram shows a closed box in the shape of a cuboid. AB\u00a0=\u00a0${a} cm, BC\u00a0=\u00a0${b} cm and CG\u00a0=\u00a0${c} cm.`, diagram: dia, side: true, parts: [
      { t: ['8.03.01'], q: 'Work out the length of AC, the diagonal of the base.', marks: 2, unit: 'cm', a: `${e} cm`, w: [['M1', `AC^2 = ${a}^2 + ${b}^2 = ${e * e}`], ['A1', `AC = √${e * e} = ${e} cm`]] },
      { solo: true, t: ['8.03.03'], needs: [0], q: `A thin straight rod is ${L} cm long. Can the rod fit completely inside the box? You must show your working.`, marks: 3, space: 34, line: false, a: `${fits ? 'Yes' : 'No'}, because AG = ${sf3(g)} cm`, w: [['M1', `AG^2 = ${e}^2 + ${c}^2 = ${D}`], ['A1', `AG = √${D} = ${cut(g)} cm`], ['B1', `AG is the longest length in the box. ${L} is ${fits ? 'less' : 'more'} than ${sf3(g)}, so the rod ${fits ? 'fits' : 'does not fit'}`]], note: `Accept a comparison of ${L}^2 = ${L * L} with ${D}. Follow through from part (a).` },
      { own: true, solo: true, t: ['8.03.03'], q: `Another cuboid has a square base with sides of x cm. It is ${h} cm high. The longest straight line that fits inside it is ${z} cm long. Work out the value of x.`, marks: 3, a: `x = ${x}`, w: [['M1', `(Diagonal of base)^2 = ${z}^2 ${M} ${h}^2 = ${z * z - h * h}`], ['M1', `x^2 + x^2 = ${z * z - h * h}, so x^2 = ${x * x}`], ['A1', `x = √${x * x} = ${x}`]] },
    ] };
  });

  /* ---------- D12 Circles and cylinders ---------- */
  RS.paperQ('D12', 'fan-shape', (r) => {
    const v = until(() => {
      const th = r.pick([40, 45, 60, 72, 80, 100, 108, 120, 135, 140, 144, 150]), a = r.int(4, 12), R = r.int(a + 4, 24), P = 2 * (R - a) + th / 360 * 2 * Math.PI * (R + a);
      const q = r.int(5, 20), t2 = r.int(8, 34) * 10, K = q * q * t2 / 360; return whole(th * R * R / 360) && whole(th * a * a / 360) && R / a < 2.6 && R / a > 1.6 && safe(P) && t2 !== th && t2 !== 180 && whole(K) && q !== a && q !== R && { th, a, R, P, q, t2, K };
    });
    const { th, a, R, P, q, t2, K } = v, S1 = th * R * R / 360, S2 = th * a * a / 360, hf = th / 2, rad = hf * Math.PI / 180, k = Math.min(38, 27 / Math.sin(Math.min(rad, Math.PI / 2))) / R;
    const half = Math.sin(rad) * R * k, up = R * k, wd = 2 * half + 12, dia = { w: wd, h: up + 9, draw(d) {
      const ox = wd / 2, oy = up + 4, at = (l, t) => [ox + l * k * Math.cos(t * Math.PI / 180), oy - l * k * Math.sin(t * Math.PI / 180)], l = 90 + hf, m = 90 - hf;
      d.poly([...arcPts(ox, oy, R * k, m, l), ...arcPts(ox, oy, a * k, l, m)], { fill: SHADE, w: 0.45 }); d.line(ox, oy, ...at(a, l)); d.line(ox, oy, ...at(a, m));
      const rr = Math.min(4, a * k * 0.4); d.arc(ox, oy, rr, m, l); d.text(`${th}°`, ox, oy - Math.max(rr + 2.6, hf < 40 ? 3.4 / Math.tan(rad) + 1.5 : 0), { size: 8.5 }); d.text('O', ox, oy + 3, { size: 9 });
      const lab = (s, n, t, e) => { const p = at(n, t), sg = e < 0 ? -1 : 1, nx = -Math.sin(t * Math.PI / 180) * sg, ny = -Math.cos(t * Math.PI / 180) * sg; d.text(s, p[0] + nx * 3, p[1] + ny * 3, { size: 9 }); };
      lab('A', a, l, 1); lab('C', R * 0.97, l, 1); lab('B', a, m, -1); lab('D', R * 0.97, m, -1);
    } };
    const kk = F.frac(th, 360);
    return { q: `OAB and OCD are two sectors with the same centre O. OA = ${a} cm, OC = ${R} cm and angle COD = ${th}°.`, diagram: dia, side: true, parts: [
      { t: ['7.07.02', '7.07.03'], q: 'Work out the area of the shaded shape. Leave your answer in terms of π.', marks: 3, unit: 'cm^2', a: `${S1 - S2}π cm^2`, w: [['M1', `Large sector = {${th}|360} × π × ${R}^2 = ${S1}π`], ['M1', `Small sector = {${th}|360} × π × ${a}^2 = ${S2}π`], ['A1', `${S1}π ${M} ${S2}π = ${S1 - S2}π cm^2`]] },
      { t: ['7.07.02', '7.07.03'], q: 'Work out the perimeter of the shaded shape. Give your answer to 3 significant figures.', marks: 2, space: 28, unit: 'cm', a: `${sf3(P)} cm`, w: [['M1', `Two arcs: ${kk} × 2 × π × ${R} + ${kk} × 2 × π × ${a} = ${cut(th / 180 * Math.PI * (R + a))}`], ['A1', `Add two straight edges of ${R - a} cm: ${cut(P)} = ${sf3(P)} cm`]] },
      { own: true, t: ['7.07.02'], q: `A different sector has radius ${q} cm. Its area is ${K}π cm^2. Work out the angle of this sector.`, marks: 2, unit: '°', a: `${t2}°`, w: [['M1', `Whole circle = π × ${q}^2 = ${q * q}π, so the fraction is {${K}|${q * q}}`], ['A1', `{${K}|${q * q}} × 360 = ${t2}°`]] },
    ] };
  });

  RS.paperQ('D12', 'two-tins', (r) => {
    const v = until(() => { const a = r.int(3, 9), h = r.int(6, 20), m = r.pick([2, 3, 4]), q = r.not(4, 15, [a]), H = m * a * a * h / (q * q); return whole(H) && H >= 5 && H <= 30 && H !== h && h >= a && h / a < 3.2 && m * a * a !== q * q && { a, h, m, q, H }; });
    const { a, h, m, q, H } = v, V = a * a * h, S = 2 * a * a + 2 * a * h, [A, B] = r.pick([['Tin A', 'Tin B'], ['Container A', 'Container B'], ['Cylinder A', 'Cylinder B']]), big = m * V;
    const k = Math.min(15 / a, 34 / h), R = a * k, L = h * k, e = R * 0.28, dia = { w: 2 * R + 20, h: L + 2 * e + 9, draw(d) {
      const x = 2 + R, y = 1.5 + e, el = (cy, t0, t1) => Array.from({ length: 41 }, (_, i) => { const t = (t0 + (t1 - t0) * i / 40) * Math.PI / 180; return [x + R * Math.cos(t), cy + e * Math.sin(t)]; });
      d.poly([[x - R, y], ...el(y + L, 180, 0), [x + R, y]], { fill: PALE, open: true, w: 0.45 });
      d.poly(el(y, 0, 360), { fill: SHADE, w: 0.45 }); const back = el(y + L, 180, 360); for (let i = 0; i < 40; i += 4) d.line(...back[i], ...back[i + 2], { w: 0.25 });
      d.circle(x, y, 0.4, { fill: [30, 38, 50] }); d.line(x, y, x + R, y, { w: 0.3 });
      dim(d, x + R + 3, y, x + R + 3, y + L); d.text(`${h} cm`, x + R + 5, y + L / 2, { size: 9, align: 'left' }); d.text(`${a} cm`, x + R / 2 - 1, y + e + 3.2, { size: 9 });
    } };
    const mult = { 2: 'twice', 3: 'three times', 4: 'four times' }[m];
    return { q: `${A} is a closed cylinder with radius ${a} cm and height ${h} cm.`, diagram: dia, side: true, parts: [
      { t: ['7.07.09'], q: `Work out the volume of ${A}. Leave your answer in terms of π.`, marks: 2, unit: 'cm^3', a: `${V}π cm^3`, w: [['M1', `Volume = π × ${a}^2 × ${h}`], ['A1', `= ${V}π cm^3`]] },
      { t: ['7.07.10'], q: `Work out the total surface area of ${A}. Leave your answer in terms of π.`, marks: 2, space: 26, unit: 'cm^2', a: `${S}π cm^2`, w: [['M1', `Two circles: 2 × π × ${a}^2 = ${2 * a * a}π and curved surface: 2 × π × ${a} × ${h} = ${2 * a * h}π`], ['A1', `${2 * a * a}π + ${2 * a * h}π = ${S}π cm^2`]], note: 'The method mark needs at least one of the two areas correct and an attempt to add them.' },
      { t: ['7.07.09'], needs: [0], q: `${B === 'Cylinder B' ? 'Cylinder B is different. Its' : B + ' is also a cylinder. Its'} volume is ${mult} the volume of ${A}. Its height is ${H} cm. Work out the radius of ${B}.`, marks: 3, unit: 'cm', a: `${q} cm`, w: [['M1', `Volume of B = ${m} × ${V}π = ${big}π`], ['M1', `π × r^2 × ${H} = ${big}π, so r^2 = ${big} ÷ ${H} = ${q * q}`], ['A1', `r = √${q * q} = ${q} cm`]], note: 'Follow through from the volume in part (a).' },
    ] };
  });

  RS.paperQ('D12', 'three-semicircles', (r) => {
    const v = until(() => { const a = r.int(2, 12), b = r.int(2, 9), t = r.pick([1, 2, 3, 4, 5]), q = r.int(2, 6), H = a * b * t / (q * q); return a !== b && a / b < 2.6 && b / a < 2.6 && whole(2 * H) && H >= 1.5 && H <= 25 && { a, b, t, q, H }; });
    const { a, b, t, q, H } = v, R = a + b, k = 32 / R, dia = { w: 80, h: 43, draw(d) {
      const y = 34, x = 8, c = x + 2 * a * k, e = x + 2 * R * k;
      d.poly([...arcPts(x + R * k, y, R * k, 180, 0, 80), ...arcPts(c + b * k, y, b * k, 0, 180), ...arcPts(x + a * k, y, a * k, 0, 180)], { fill: SHADE, w: 0.45 });
      d.line(x, y, e, y, { dash: true, w: 0.25 }); d.text('A', x - 2.8, y, { size: 9 }); d.text('B', e + 2.8, y, { size: 9 }); d.text('C', c, y + 2.8, { size: 9 });
      dim(d, x, y + 5.5, c - 0.6, y + 5.5); dim(d, c + 0.6, y + 5.5, e, y + 5.5); d.text(`${2 * a} cm`, x + a * k, y + 8.2, { size: 9 }); d.text(`${2 * b} cm`, c + b * k, y + 8.2, { size: 9 });
    } };
    return { q: `A metal shape is cut from a semicircle with diameter AB. The point C is on AB. Semicircles with diameters AC and CB are cut out. The shape that is left is shaded. AC = ${2 * a} cm and CB = ${2 * b} cm.`, diagram: dia, parts: [
      { t: ['7.07.03'], q: 'Work out the shaded area. Leave your answer in terms of π.', marks: 3, unit: 'cm^2', a: `${a * b}π cm^2`, w: [['M1', `Large semicircle: radius ${R} cm, area {1|2} × π × ${R}^2 = ${F.n(R * R / 2)}π`], ['M1', `Small semicircles: {1|2} × π × ${a}^2 = ${F.n(a * a / 2)}π and {1|2} × π × ${b}^2 = ${F.n(b * b / 2)}π`], ['A1', `${F.n(R * R / 2)}π ${M} ${F.n(a * a / 2)}π ${M} ${F.n(b * b / 2)}π = ${a * b}π cm^2`]] },
      { t: ['7.07.03'], q: 'Work out the perimeter of the shaded shape. Leave your answer in terms of π.', marks: 2, unit: 'cm', a: `${2 * R}π cm`, w: [['M1', `Three curved edges: {1|2} × π × ${2 * R}, {1|2} × π × ${2 * a} and {1|2} × π × ${2 * b}`], ['A1', `${R}π + ${a}π + ${b}π = ${2 * R}π cm`]] },
      { t: ['7.07.09'], needs: [0], q: `The metal shape is ${t} cm thick. It is melted and made into a solid cylinder with radius ${q} cm. Work out the height of the cylinder.`, marks: 2, unit: 'cm', a: `${F.n(H)} cm`, w: [['M1', `Volume of metal = ${a * b}π × ${t} = ${a * b * t}π cm^3`], ['A1', `Height = ${a * b * t}π ÷ (π × ${q}^2) = ${a * b * t} ÷ ${q * q} = ${F.n(H)} cm`]], note: 'Follow through from the area in part (a).' },
    ] };
  });

  /* ---------- D13 Enlargement, area and perimeter ---------- */
  const over = (P, Q) => { const b = (S) => [0, 1].map((i) => [Math.min(...S.map((p) => p[i])), Math.max(...S.map((p) => p[i]))]), p = b(P), q = b(Q); return p[0][0] < q[0][1] && q[0][0] < p[0][1] && p[1][0] < q[1][1] && q[1][0] < p[1][1]; };
  RS.paperQ('D13', 'shrink-on-a-grid', (r) => {
    // small shapes with square corners: corners, area, perimeter, a square inside for the letter
    const LIST = [[[[0, 0], [3, 0], [3, 1], [1, 1], [1, 2], [0, 2]], 4, 10, [0.5, 0.5]], [[[0, 0], [3, 0], [3, 1], [2, 1], [2, 2], [1, 2], [1, 1], [0, 1]], 4, 10, [1.5, 0.5]], [[[0, 0], [2, 0], [2, 1], [3, 1], [3, 2], [1, 2], [1, 1], [0, 1]], 4, 10, [1.5, 0.5]], [[[0, 0], [2, 0], [2, 1], [1, 1], [1, 3], [0, 3]], 4, 10, [0.5, 0.5]], [[[0, 0], [2, 0], [2, 2], [1, 2], [1, 3], [0, 3]], 5, 10, [0.5, 0.5]], [[[0, 0], [3, 0], [3, 2], [2, 2], [2, 1], [0, 1]], 4, 10, [2.5, 0.5]], [[[0, 0], [4, 0], [4, 1], [1, 1], [1, 2], [0, 2]], 5, 12, [0.5, 0.5]], [[[0, 0], [3, 0], [3, 1], [1, 1], [1, 3], [0, 3]], 5, 12, [0.5, 0.5]], [[[0, 0], [4, 0], [4, 2], [2, 2], [2, 1], [0, 1]], 6, 12, [2.5, 0.5]]];
    const W = 20, H = 12, v = until(() => {
      const [S, a1, p1, c] = r.pick(LIST), n = r.pick([2, 2, 3]), dx = r.int(1, 6), dy = r.int(1, 4), ar = a1 * n * n, small = S.map(([x, y]) => [x + dx, y + dy]), big = small.map(([x, y]) => [x * n, y * n]);
      const far = [0, 1].some((i) => Math.min(...big.map((p) => p[i])) - Math.max(...small.map((p) => p[i])) >= 1); // a clear gap between A and its image
      return (n === 2 || ar % 4 === 0) && big.every(([x, y]) => x <= W - 2 && y <= H - 2) && far && Math.max(...big.map((p) => p[0])) >= 9 && { S, a1, p1, c, n, dx, dy, small, big };
    });
    const { a1, p1, c, n, dx, dy, small, big } = v, fx = r.chance(0.5), fy = r.chance(0.5), pos = ([x, y]) => [fx ? W - 1 - x : 1 + x, fy ? H - 1 - y : 1 + y], P = pos([0, 0]), area = a1 * n * n, per = p1 * n;
    const f = r.pick([[3, 2], [5, 2], [7, 2]]), aC = area * f[0] ** 2 / f[1] ** 2, pC = per * f[0] / f[1];
    const g = (done) => squares(W, H, 5, (d, X, Y) => {
      shape(d, X, Y, big.map(pos), ''); const [px, py] = [X(P[0]), Y(P[1])], put = (t, m, color) => { const q = pos([m * (c[0] + dx), m * (c[1] + dy)]); d.text(t, X(q[0]), Y(q[1]), { size: 9, bold: true, color }); };
      if (done) { shape(d, X, Y, small.map(pos), '', { color: RED }); const slope = (j) => Math.atan2(big[j][1], big[j][0]), o = big.map((_, i) => i).sort((i, j) => slope(i) - slope(j)); for (const j of [o[0], o[o.length - 1]]) { const q = pos(big[j]); d.line(px, py, X(q[0]), Y(q[1]), { dash: true, w: 0.2, color: RED }); } put('B', 1, RED); }
      put('A', n); d.line(px - 1.4, py - 1.4, px + 1.4, py + 1.4, { w: 0.5 }); d.line(px - 1.4, py + 1.4, px + 1.4, py - 1.4, { w: 0.5 }); d.text('P', px + (fx ? 2.6 : -2.6), py + (fy ? -2.4 : 2.4), { size: 9, bold: true });
    });
    return { q: 'Shape A and the point P are drawn on a grid. Each square stands for 1 cm by 1 cm.', diagram: g(false), parts: [
      { t: ['7.13.04'], q: `Enlarge shape A by scale factor {1|${n}}, with centre P. Label the new shape B.`, marks: 2, space: 0, a: 'Shape B, as drawn', w: [['M1', `Every side of B is {1|${n}} of the matching side of A`], ['A1', 'Every corner in the right place']], note: `Each corner of B is {1|${n}} of the way from P to the matching corner of A. The dashed lines show this.`, ad: g(true) },
      { t: ['7.13.06'], needs: [0], q: 'What fraction of the area of shape A is the area of shape B?', marks: 1, a: `{1|${n * n}}`, w: [['B1', `({1|${n}})^2 = {1|${n * n}}`]], note: `The areas are ${area} cm^2 and ${a1} cm^2.` },
      { t: ['7.13.06'], q: `Shape C is an enlargement of shape A. The area of shape C is ${F.n(aC)} cm^2. Work out the perimeter of shape C.`, marks: 3, unit: 'cm', a: `${F.n(pC)} cm`, w: [['M1', `Area of A = ${area} cm^2, so the area is multiplied by ${F.n(aC)} ÷ ${area} = ${F.n(f[0] ** 2 / 4)}`], ['M1', `Scale factor = √${F.n(f[0] ** 2 / 4)} = ${F.n(f[0] / 2)}`], ['A1', `Perimeter of A = ${per} cm, so the perimeter of C = ${per} × ${F.n(f[0] / 2)} = ${F.n(pC)} cm`]] },
    ] };
  });

  RS.paperQ('D13', 'find-the-centre', (r) => {
    const X0 = [-7, 9], Y0 = [-5, 7], v = until(() => {
      const [m, n] = r.pick([[1, 2], [1, 3], [3, 2], [2, 3]]), C = [r.int(-6, 8), r.int(-4, 6)], a = r.int(1, 3) * r.sign(), b = r.int(1, 3) * r.sign(), o = [r.int(-4, 4), r.int(-3, 3)], V = [o, [o[0] + a, o[1]], [o[0], o[1] + b]];
      const A = V.map((p) => [C[0] + n * p[0], C[1] + n * p[1]]), B = V.map((p) => [C[0] + m * p[0], C[1] + m * p[1]]), q = [r.nz(-6, 6), r.nz(-6, 6)], Q = [C[0] + n * q[0], C[1] + n * q[1]], Q2 = [C[0] + m * q[0], C[1] + m * q[1]];
      const inG = ([x, y]) => x >= X0[0] && x <= X0[1] && y >= Y0[0] && y <= Y0[1], sm = Math.min(m, n);
      return C[0] && C[1] && Math.abs(a) !== Math.abs(b) && sm * Math.abs(a) >= 2 && sm * Math.abs(b) >= 2 && [A, B].every((S) => [0, 1].every((i) => { const at = S[0][i] + Math.sign(S[i + 1][i] - S[0][i]) / 2; return at < -1 || at > 0; })) && [...A, ...B].every(inG) && !over(A.map(([x, y]) => [x * 2, y * 2]), [0, 1, 2].flatMap((i) => [[2 * B[i][0] - 1, 2 * B[i][1] - 1], [2 * B[i][0] + 1, 2 * B[i][1] + 1]])) && !over([C, C].map((c, i) => [c[0] + (i ? 1 : -1) * 0.5, c[1] + (i ? 1 : -1) * 0.5]), A) && !over([C, C].map((c, i) => [c[0] + (i ? 1 : -1) * 0.5, c[1] + (i ? 1 : -1) * 0.5]), B) && !inG(Q) && Math.max(...Q.map(Math.abs)) <= 20 && { m, n, C, A, B, Q, Q2, q };
    });
    const { m, n, C, A, B, Q, Q2, q } = v, k = `{${m}|${n}}`;
    const g = (done) => shaded([A, B], { x: X0, y: Y0, s: 5, plot: (d, X, Y) => {
      for (const [S, t] of [[A, 'A'], [B, 'B']]) { d.poly(S.map(([x, y]) => [X(x), Y(y)]), { w: 0.45 }); const p = S[0], u = [Math.sign(S[1][0] - p[0]), Math.sign(S[2][1] - p[1])]; d.text(t, X(p[0] + u[0] * 0.55), Y(p[1] + u[1] * 0.55), { size: 8.5, bold: true }); }
      if (done) { A.forEach((p, i) => { const e = m > n ? B[i] : p; d.line(X(C[0]), Y(C[1]), X(e[0]), Y(e[1]), { color: RED, w: 0.25, dash: true }); }); d.circle(X(C[0]), Y(C[1]), 0.8, { fill: RED, color: RED }); }
    } });
    const back = (i) => `${F.n(C[i])} ${q[i] < 0 ? M : '+'} ${Math.abs(n * q[i])} = ${F.n(Q[i])}`;
    return { q: 'Triangles A and B are drawn on the grid.', diagram: g(false), parts: [
      { t: ['7.13.05'], q: 'Describe fully the single transformation that maps triangle A onto triangle B.', marks: 3, space: 20, line: false, a: `Enlargement, scale factor ${k}, centre ${pt(C)}`, w: [['B1', 'Enlargement'], ['B1', `Scale factor ${k}`], ['B1', `Centre ${pt(C)}`]], note: 'Give no marks if more than one transformation is described. Lines through matching corners meet at the centre.', ad: g(true) },
      { t: ['7.13.03'], needs: [0], q: 'The perimeter of triangle A is p units. Write an expression for the perimeter of triangle B in terms of p.', marks: 1, unit: 'units', a: `${k}p units`, note: `Accept ${m === 1 ? '' : m}p ÷ ${n}. Follow through from the scale factor in part (a).` },
      { t: ['7.13.04'], needs: [0], q: `The same transformation maps the point Q onto the point ${pt(Q2)}. Work out the coordinates of Q.`, marks: 2, a: pt(Q), w: [['M1', `From the centre to the image is ${F.n(m * q[0])} across and ${F.n(m * q[1])} up. Divide both by ${k}: ${F.n(n * q[0])} and ${F.n(n * q[1])}`], ['A1', `${back(0)} and ${back(1)}, so Q is ${pt(Q)}`]], note: 'Q is not on the printed grid. Follow through from part (a).' },
    ] };
  });

  RS.paperQ('D13', 'three-signs', (r) => {
    const v = until(() => {
      const [p, q] = r.pick([[3, 4], [4, 3]]), u = r.int(2, 6), s = r.int(5, 24), w = 2 * p * u, [m, n] = r.pick([[3, 2], [5, 2], [5, 4], [4, 3], [5, 3], [7, 4], [6, 5]]), area = w * s + p * q * u * u, per = w + 2 * s + 10 * u, [c, d] = r.pick([[3, 1], [4, 1], [5, 2], [3, 2], [7, 2], [1, 2], [3, 4]]);
      return s / w > 0.5 && s / w < 1.1 && s !== w && s !== 5 * u && [w * m / n, s * m / n, area * m * m / n / n, area * c * c / d / d].every(whole) && whole(2 * per * c / d) && c * n !== d * m && area * c * c / d / d < 9000 && { p, q, u, s, w, m, n, area, per, c, d };
    });
    const { p, q, u, s, w, m, n, area, per, c, d } = v, k = m / n, z = c / d, W = w * k, S = s * k, A2 = area * k * k, A3 = area * z * z, hh = s + q * u, sc = Math.min(37 / (hh * k), 46 / W);
    const dia = { w: (w + W) * sc + 48, h: hh * k * sc + 10, draw(g) {
      const base = hh * k * sc + 3, house = (x, f, lw, ls, t) => { const a = w * f * sc, b = s * f * sc, h = q * u * f * sc; g.poly([[x, base], [x + a, base], [x + a, base - b], [x + a / 2, base - b - h], [x, base - b]], { fill: SHADE, w: 0.45 }); g.text(t, x + a / 2, base - b / 2, { size: 10, bold: true }); g.text(lw, x + a / 2, base + 3.2, { size: 9 }); g.text(ls, x - 1.8, base - b / 2, { size: 9, align: 'right' }); };
      house(14, 1, `${w} cm`, `${s} cm`, 'A'); house(14 + w * sc + 28, k, `${F.n(W)} cm`, 'h', 'B');
    } };
    const fr = (a, b) => (b === 1 ? String(a) : whole(a * 100 / b) ? F.n(a / b) : `{${a}|${b}}`), sq = (a, b) => (/^\{/.test(fr(a, b)) ? `(${fr(a, b)})^2` : `${fr(a, b)}^2`);
    const what = r.pick(['shop signs', 'wall signs', 'metal plates', 'wooden boards']), one = what.replace(/s$/, '').replace(/^.* /, '');
    return { q: `Three ${what}, A, B and C, are mathematically similar. The diagram shows ${one} A and ${one} B.`, diagram: dia, parts: [
      { t: ['7.13.03'], q: 'Work out the length h.', marks: 2, unit: 'cm', a: `${F.n(S)} cm`, w: [['M1', `Scale factor = ${F.n(W)} ÷ ${w} = ${fr(m, n)}`], ['A1', `h = ${s} × ${fr(m, n)} = ${F.n(S)} cm`]] },
      { t: ['7.13.06'], needs: [0], pre: `The area of ${one} A is ${area} cm^2.`, q: `Work out the area of ${one} B.`, marks: 2, unit: 'cm^2', a: `${F.n(A2)} cm^2`, w: [['M1', `Area is multiplied by ${sq(m, n)}`], ['A1', `${area} × ${sq(m, n)} = ${F.n(A2)} cm^2`]], note: 'Follow through from the scale factor in part (a).' },
      { t: ['7.13.06'], needs: [1], q: `The perimeter of ${one} A is ${per} cm. The area of ${one} C is ${F.n(A3)} cm^2. Work out the perimeter of ${one} C.`, marks: 2, space: 26, unit: 'cm', a: `${F.n(per * z)} cm`, w: [['M1', `Scale factor = √(${F.n(A3)} ÷ ${area}) = √${F.n(z * z)} = ${F.n(z)}`], ['A1', `${per} × ${F.n(z)} = ${F.n(per * z)} cm`]] },
    ] };
  });

  /* ---------- D14 Curves and lines ---------- */
  const quad = (a, b, c) => F.expr([[a, 'x^2'], [b, 'x'], [c, '']]);
  RS.paperQ('D14', 'quadratic-and-line', (r) => {
    const v = until(() => {
      const b = r.int(1, 4), c = r.nz(-4, 3), lo = { 1: -3, 2: -2, 3: -2, 4: -1 }[b], hi = b - lo, f = (x) => x * x - b * x + c, y0 = Math.min(-2, 2 * Math.floor((c - b * b / 4 - 0.5) / 2)), y1 = 2 * Math.ceil((f(lo) + 0.5) / 2), m = r.pick([1, -1, 2, -2]), k = r.nz(-3, 5), D = (b + m) ** 2 - 4 * (c - k), R = Math.sqrt(D);
      const s1 = (b + m - R) / 2, s2 = (b + m + R) / 2; return D > 8 && !whole(R) && s1 > lo + 0.3 && s2 < hi - 0.3 && [s1, s2].every((x) => m * x + k > y0 + 0.3 && m * x + k < y1 - 0.5) && y1 - y0 <= 18 && { b, c, lo, hi, f, y0, y1, m, k, s1, s2 };
    });
    const { b, c, lo, hi, f, y0, y1, m, k, s1, s2 } = v, xs = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i), ys = xs.map(f), n = xs.length, keep = r.shuffle(xs.map((_, i) => i).slice(1, n - 1)).slice(0, n - 5), eq = quad(1, -b, c), ln = F.expr([[m, 'x'], [k, '']]), shown = ys.map((y, i) => (keep.includes(i) || i === n - 1 ? y : ''));
    const sy = Math.min(5, 68 / (y1 - y0)), g = (lvl) => fineAxes({ x: [lo, hi], y: [y0, y1], s: 12, sy, ystep: 2, plot: (d, X, Y) => {
      if (!lvl) return; const o = { color: RED }; curve(d, X, Y, f, lo, hi, o); xs.forEach((x, i) => { d.line(X(x) - 0.9, Y(ys[i]) - 0.9, X(x) + 0.9, Y(ys[i]) + 0.9, o); d.line(X(x) - 0.9, Y(ys[i]) + 0.9, X(x) + 0.9, Y(ys[i]) - 0.9, o); });
      if (lvl > 1) { lineIn(d, X, Y, m, k, [lo, hi], [y0, y1], { color: [27, 90, 160] }); for (const s of [s1, s2]) d.line(X(s), Y(m * s + k), X(s), Y(0), { dash: true, w: 0.25 }); }
    } }, 0.2, 1);
    const gaps = shown.filter((y) => y === '').length, one = (x) => F.n(+x.toFixed(1));
    return { parts: [
      { t: ['7.17.01', '8.08.01'], q: `Complete the table of values for y = ${eq}.`, marks: 2, space: 0, line: false, diagram: table(xs, shown), a: 'As shown in the table', w: [['B2', `All ${gaps} missing values correct: ${ys.filter((_, i) => shown[i] === '').map((y) => F.n(y)).join(', ')}`], ['', `Give B1 for ${gaps - 1} correct`]], ad: table(xs, shown, ys) },
      { t: ['7.17.02', '8.08.01'], needs: [0], q: `Draw the graph of y = ${eq} on the grid.`, marks: 2, space: 0, line: false, diagram: g(0), a: 'The red curve', w: [['B1', 'All points plotted correctly, within half a small square'], ['B1', 'A smooth curve through the points']], note: 'Follow through from the table. Do not give the second mark for points joined with straight lines or for a flat bottom.', ad: g(1) },
      { t: ['8.08.03', '7.17.03'], needs: [0, 1], q: `By drawing a straight line on your graph, solve the equation
${eq} = ${ln}.
Give your answers to 1 decimal place.`, marks: 3, space: 0, lines: ['x =', 'or x ='], a: `x = ${one(s1)} or x = ${one(s2)}`, w: [['B1', `The line y = ${ln} drawn`], ['B1', `x = ${one(s1)}`], ['B1', `x = ${one(s2)}`]], note: 'Accept answers within 0.2 that match the graph. Give no marks for solutions with no line drawn.', ad: g(2) },
    ] };
  });

  RS.paperQ('D14', 'pen-with-fixed-area', (r) => {
    const T = { 12: [1, 2, 3, 4, 6, 8, 12], 16: [2, 4, 5, 8, 10], 18: [2, 3, 4, 6, 9, 12], 20: [2, 4, 5, 8, 10], 24: [2, 3, 4, 6, 8, 12], 30: [3, 4, 5, 6, 10, 12] };
    const v = until(() => { const A = +r.pick(Object.keys(T)), P = r.int(15, 24), s = P / 2, D = s * s - 4 * A, R = Math.sqrt(D), u = (s - R) / 2; return D >= 9 && !whole(R) && u > T[A][0] + 0.1 && s - u < 11.5 && { A, P, s, u, w: s - u }; });
    const { A, P, s, u, w } = v, xs = T[A], ys = xs.map((x) => A / x), n = xs.length, hide = r.shuffle(xs.map((_, i) => i)).slice(0, 3), shown = ys.map((y, i) => (hide.includes(i) ? '' : y)), what = r.pick(['sheep pen', 'flower bed', 'vegetable patch', 'patio']), one = (x) => x.toFixed(1);
    const g = (lvl) => fineAxes({ x: [0, 12], y: [0, 12], s: 7.5, sy: 5.6, plot: (d, X, Y) => {
      if (!lvl) return; const o = { color: RED }; curve(d, X, Y, (x) => A / x, xs[0], xs[n - 1], o); xs.forEach((x, i) => { d.line(X(x) - 0.9, Y(ys[i]) - 0.9, X(x) + 0.9, Y(ys[i]) + 0.9, o); d.line(X(x) - 0.9, Y(ys[i]) + 0.9, X(x) + 0.9, Y(ys[i]) - 0.9, o); });
      if (lvl > 1) { lineIn(d, X, Y, -1, s, [0, 12], [0, 12], { color: [27, 90, 160] }); for (const x of [u, w]) d.line(X(x), Y(s - x), X(x), Y(0), { dash: true, w: 0.25 }); }
    } }, 0.5, 0.5);
    return { q: `A rectangular ${what} has an area of ${A} m^2. It is x metres wide and y metres long.`, parts: [
      { solo: true, t: ['8.02.05'], q: `Explain why y = {${A}|x}.`, marks: 1, space: 13, line: false, a: `Area = width × length, so xy = ${A}. Dividing both sides by x gives y = {${A}|x}.`, note: `The mark is for using x × y = ${A}.` },
      { own: true, t: ['8.08.02'], q: `Complete the table of values for y = {${A}|x}.`, marks: 1, space: 0, line: false, diagram: table(xs, shown), a: 'As shown in the table', w: [['B1', `All correct: ${ys.filter((_, i) => hide.includes(i)).map((y) => F.n(y)).join(', ')}`]], ad: table(xs, shown, ys) },
      { own: true, t: ['8.08.02'], needs: [1], q: `Draw the graph of y = {${A}|x} for values of x from ${xs[0]} to ${xs[n - 1]}.`, marks: 2, space: 0, line: false, diagram: g(0), a: 'The red curve', w: [['B1', 'All points plotted correctly, within half a small square'], ['B1', 'A smooth curve through the points']], note: 'Follow through from the table. Do not give the second mark for points joined with straight lines.', ad: g(1) },
      { t: ['8.08.03', '7.17.03'], needs: [1, 2], q: `The perimeter of the ${what} is ${P} m. By drawing a suitable straight line on your graph, find the length and the width of the ${what}. Give your answers to 1 decimal place.`, marks: 3, space: 20, line: false, a: `${one(u)} m and ${one(w)} m`, w: [['M1', `2x + 2y = ${P}, so x + y = ${F.n(s)}`], ['B1', `The line x + y = ${F.n(s)} drawn`], ['A1', `The line and the curve meet at x = ${one(u)} and x = ${one(w)}, so the sides are ${one(u)} m and ${one(w)} m`]], note: 'Accept answers within 0.2 that match the graph, either way round. Both sides are needed for the last mark.', ad: g(2) },
    ] };
  });

  RS.paperQ('D14', 'use-a-given-curve', (r) => {
    const v = until(() => {
      const b = r.int(1, 4), c = r.int(1, 6), lo = { 1: -3, 2: -2, 3: -2, 4: -1 }[b], hi = b - lo, f = (x) => c + b * x - x * x, y0 = 2 * Math.floor((f(lo) - 0.5) / 2), y1 = 2 * Math.ceil((c + b * b / 4 + 0.5) / 2), D = b * b + 4 * c, t1 = (b - Math.sqrt(D)) / 2, t2 = b - t1;
      const r1 = r.int(lo + 1, Math.ceil(b / 2) - 1), r2 = b - r1, h = c + r1 * r2, m = r.pick([1, -1, 2, -2]), k = r.nz(-3, 5), p = b - m, q = c - k, D2 = p * p + 4 * q, R = Math.sqrt(D2), s1 = (p - R) / 2, s2 = (p + R) / 2;
      return !whole(Math.sqrt(D)) && t1 > lo && r1 !== 0 && h !== 0 && r2 - r1 >= 2 && p && q && D2 > 8 && !whole(R) && s1 > lo + 0.2 && s2 < hi - 0.2 && [s1, s2].every((x) => f(x) > y0 + 0.3 && f(x) < y1 - 0.3) && y1 - y0 <= 18 && { b, c, lo, hi, f, y0, y1, t1, t2, r1, r2, h, m, k, p, q, s1, s2 };
    });
    const { b, c, lo, hi, f, y0, y1, t1, t2, r1, r2, h, m, k, p, q, s1, s2 } = v, eq = F.expr([[c, ''], [b, 'x'], [-1, 'x^2']]), ln = F.expr([[m, 'x'], [k, '']]), one = (x) => F.n(+x.toFixed(1)), sy = Math.min(5, 68 / (y1 - y0));
    const g = (lvl) => fineAxes({ x: [lo, hi], y: [y0, y1], s: 12, sy, ystep: 2, plot: (d, X, Y) => { curve(d, X, Y, f, lo, hi); if (lvl) { lineIn(d, X, Y, m, k, [lo, hi], [y0, y1], { color: RED }); for (const s of [s1, s2]) d.line(X(s), Y(f(s)), X(s), Y(0), { dash: true, w: 0.25, color: RED }); } } }, 0.2, 1);
    return { q: `The diagram shows the graph of y = ${eq}, drawn accurately.`, diagram: g(0), parts: [
      { t: ['8.08.03'], q: `Use the graph to solve the equation ${eq} = 0. Give your answers to 1 decimal place.`, marks: 2, space: 0, lines: ['x =', 'or x ='], a: `x = ${one(t1)} or x = ${one(t2)}`, w: [['B1', `x = ${one(t1)}, where the curve crosses the x-axis`], ['B1', `x = ${one(t2)}`]], note: 'Accept answers within 0.1.' },
      { t: ['8.08.03'], q: `For which values of x is ${eq} greater than ${F.n(h)}? Write your answer as an inequality.`, marks: 2, space: 20, a: `${F.n(r1)} < x < ${r2}`, w: [['M1', `The curve meets y = ${F.n(h)} at x = ${F.n(r1)} and x = ${r2}`], ['A1', `The curve is above y = ${F.n(h)} between these values, so ${F.n(r1)} < x < ${r2}`]], note: `Accept answers from the graph within 0.1. Condone ≤ in place of <. Accept “x > ${F.n(r1)} and x < ${r2}”.` },
      { t: ['8.08.03', '7.17.03'], q: `By drawing a suitable straight line on the graph, solve the equation
${quad(1, -p, -q)} = 0.
Give your answers to 1 decimal place.`, marks: 3, space: 30, a: `x = ${one(s1)} or x = ${one(s2)}`, w: [['M1', `Rearrange so that one side is the curve: ${eq} = ${ln}`], ['B1', `The line y = ${ln} drawn`], ['A1', `x = ${one(s1)} or x = ${one(s2)}`]], note: 'Accept answers within 0.2 that match the graph. Both are needed for the last mark.', ad: g(1) },
    ] };
  });

  /* ---------- D15 Proof and reasoning ---------- */
  RS.paperQ('D15', 'consecutive-numbers', (r) => {
    const sum = (k, kind, div) => { const [c, a, s] = { whole: [1, 0, 1], even: [2, 0, 2], odd: [2, 1, 2] }[kind], T = Array.from({ length: k }, (_, i) => F.expr([[c, 'n'], [a + i * s, '']])), A = c * k, B = a * k + s * k * (k - 1) / 2; return { k, kind, div, T, tot: F.expr([[A, 'n'], [B, '']]), br: `${div}(${F.expr([[A / div, 'n'], [B / div, '']])})` }; };
    const p = r.pick([sum(3, 'whole', 3), sum(5, 'whole', 5), sum(7, 'whole', 7), sum(3, 'even', 6), sum(4, 'even', 4), sum(5, 'even', 10), sum(3, 'odd', 3), sum(4, 'odd', 8), sum(5, 'odd', 5), sum(6, 'even', 6), sum(6, 'odd', 12)]), word = { 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven' }[p.k];
    const [kind, d] = r.pick([['whole numbers', 1], ['multiples of 3', 3], ['multiples of 4', 4], ['multiples of 5', 5], ['multiples of 6', 6], ['multiples of 10', 10], ...(p.kind === 'even' ? [['odd numbers', 2]] : [['even numbers', 2]])]), nm = p.kind === 'whole' ? 'whole numbers' : p.kind + ' numbers';
    return { parts: [
      { own: true, t: ['8.07.03', '8.07.04'], q: `Prove that the sum of any ${word} consecutive ${nm} is a multiple of ${p.div}.`, marks: 2, space: 34, line: false, a: `Sum = ${p.tot} = ${p.br}, a multiple of ${p.div}`, w: [['M1', `${p.T.map((t) => (t.includes(' ') ? `(${t})` : t)).join(' + ')} = ${p.tot}`], ['A1', `= ${p.br}, and n is a whole number, so the sum is always a multiple of ${p.div}`]], note: `Accept any correct algebra, for example calling the ${p.k % 2 ? 'middle' : 'first'} number n. ${p.kind !== 'whole' && [6, 8, 10, 12].includes(p.div) && !(p.k === 6 && p.kind === 'even') ? `If n is one of the ${nm}, the total is a multiple of ${p.div / 2}, and the last mark also needs the reason why it is a multiple of ${p.div}: n is ${p.kind}${p.kind === 'even' ? '' : ', so the number in the bracket is even'}. ` : ''}Examples with numbers earn no marks. The last mark needs the factor shown and a conclusion.` },
      { own: true, t: ['8.07.03'], q: `Take any three consecutive ${kind}. Prove that the square of the middle number is always ${d * d} more than the product of the other two.`, marks: 2, space: 36, line: false, a: `(n + ${d})^2 ${M} n(n + ${2 * d}) = ${d * d}`, w: [['M1', `Call the numbers n, n + ${d} and n + ${2 * d}. Then (n + ${d})^2 = n^2 + ${2 * d}n + ${d * d} and n(n + ${2 * d}) = n^2 + ${2 * d}n`], ['A1', `The difference is ${d * d} whatever n is, so the square is always ${d * d} more`]], note: `Accept other correct algebra, such as n ${M} ${d}, n and n + ${d}. The method mark is for one correct expansion.` },
    ] };
  });

  RS.paperQ('D15', 'squares-and-primes', (r) => {
    const N = names(r, 1)[0], sq = (a, b) => `(${a}n + ${b})^2`, ex = (a, b) => `${a * a}n^2 + ${2 * a * b}n + ${b * b}`;
    const DOTS = 'Accept the difference of two squares, (a − b)(a + b). ';
    const [say, l1, l2, l3, end, other] = r.pick([
      ['The difference between the squares of two consecutive odd numbers is always a multiple of 8.', `Use 2n + 1 and 2n + 3: ${sq(2, 3)} ${M} ${sq(2, 1)}`, `= ${ex(2, 3)} ${M} (4n^2 + 4n + 1) = 8n + 8`, '= 8(n + 1)', 'a multiple of 8', DOTS + 'If the numbers are called n and n + 2, the result is 4(n + 1). The last mark then needs the reason that n is odd, so n + 1 is even.'],
      ['The difference between the squares of two consecutive even numbers is always a multiple of 4.', `Use 2n and 2n + 2: ${sq(2, 2)} ${M} (2n)^2`, `= ${ex(2, 2)} ${M} 4n^2 = 8n + 4`, '= 4(2n + 1)', 'a multiple of 4', DOTS + 'If the numbers are called n and n + 2, the result is 4(n + 1), which is also a full proof.'],
      ['The difference between the squares of two consecutive multiples of 3 is always a multiple of 9.', `Use 3n and 3n + 3: ${sq(3, 3)} ${M} (3n)^2`, `= ${ex(3, 3)} ${M} 9n^2 = 18n + 9`, '= 9(2n + 1)', 'a multiple of 9', DOTS + 'If the numbers are called n and n + 3, the result is 6n + 9. The last mark then needs the reason that n is a multiple of 3, so 6n is a multiple of 9.'],
      ['The difference between the squares of two consecutive multiples of 5 is always a multiple of 25.', `Use 5n and 5n + 5: ${sq(5, 5)} ${M} (5n)^2`, `= ${ex(5, 5)} ${M} 25n^2 = 50n + 25`, '= 25(2n + 1)', 'a multiple of 25', DOTS + 'If the numbers are called n and n + 5, the result is 10n + 25. The last mark then needs the reason that n is a multiple of 5, so 10n is a multiple of 25.'],
      ['The sum of the squares of two consecutive odd numbers is always 2 more than a multiple of 8.', `Use 2n + 1 and 2n + 3: ${sq(2, 1)} + ${sq(2, 3)}`, `= 4n^2 + 4n + 1 + ${ex(2, 3)} = 8n^2 + 16n + 10`, '= 8(n^2 + 2n + 1) + 2', '2 more than a multiple of 8', 'If the numbers are called n and n + 2, the result is 2(n + 1)^2 + 2. The last mark then needs the reason that n + 1 is even, so 2(n + 1)^2 is a multiple of 8.'],
      ['The sum of the squares of three consecutive whole numbers is always 2 more than a multiple of 3.', 'Use n, n + 1 and n + 2: n^2 + (n + 1)^2 + (n + 2)^2', '= n^2 + n^2 + 2n + 1 + n^2 + 4n + 4 = 3n^2 + 6n + 5', '= 3(n^2 + 2n + 1) + 2', '2 more than a multiple of 3', 'If the middle number is called n, the result is 3n^2 + 2, which is also a full proof.'],
      ['The sum of the squares of two consecutive even numbers is always 4 more than a multiple of 8.', `Use 2n and 2n + 2: (2n)^2 + ${sq(2, 2)}`, `= 4n^2 + ${ex(2, 2)} = 8n^2 + 8n + 4`, '= 8(n^2 + n) + 4', '4 more than a multiple of 8', 'If the numbers are called n and n + 2, the result is 2n(n + 2) + 4. The last mark then needs the reason that n and n + 2 are both even, so 2n(n + 2) is a multiple of 8.'],
    ]);
    const [rule, n, val, why] = r.pick([['n^2 + n + 5', 4, 25, '5 × 5'], ['n^2 + n + 11', 10, 121, '11 × 11'], ['2n^2 + 11', 11, 253, '11 × 23'], ['2n^2 + 5', 5, 55, '5 × 11'], [`n^2 ${M} n + 11`, 11, 121, '11 × 11'], ['6n^2 + 5', 5, 155, '5 × 31']]);
    const add = rule.match(/\d+$/)[0];
    return { parts: [
      { own: true, t: ['8.07.03', '8.07.04'], pre: `Here is a statement.\n**${say}**`, q: 'Prove that the statement is true.', marks: 3, space: 44, line: false, a: `${l3.slice(2)}, which is ${end}`, w: [['M1', l1], ['M1', l2], ['A1', `${l3}, and n is a whole number, so this is always ${end}`]], note: `${other} Accept other correct algebra. Examples with numbers earn no marks. The last mark needs the final form and a conclusion.` },
      { own: true, solo: true, t: ['8.07.03'], q: `${N} says, “When n is a positive whole number, ${rule} is always a prime number.” Find a value of n that shows ${N} is wrong.`, marks: 1, space: 20, a: `n = ${n}`, w: [['B1', `When n = ${n}, the value is ${val} = ${why}, which is not prime`]], note: `Accept any other value of n that gives a number that is not prime. A quick way is to use n = ${add}, the number added at the end, because every term is then a multiple of ${add}.` },
    ] };
  });

  RS.paperQ('D15', 'reversed-digits', (r) => {
    const [N] = names(r, 1), { a, b } = until(() => { const a = r.int(3, 9), b = r.int(1, 8); return a - b >= 2 && a + b >= 8 && a + b <= 13 && { a, b }; }), D = 9 * (a - b), S = a + b;
    const v = r.pick([
      { pre: 'A two-digit number has tens digit a and units digit b. The digits are swapped to make a second number.', q: 'Prove that the sum of the two numbers is always a multiple of 11.', w1: '(10a + b) + (10b + a) = 11a + 11b', w2: '= 11(a + b)', m: 11 },
      { pre: 'A two-digit number has tens digit a and units digit b, where a is greater than b. The digits are swapped to make a smaller number.', q: 'Prove that the difference between the two numbers is always a multiple of 9.', w1: `(10a + b) ${M} (10b + a) = 9a ${M} 9b`, w2: `= 9(a ${M} b)`, m: 9 },
      { pre: 'A three-digit number has digits a, b and c, in that order, where a is greater than c. The digits are written in reverse order to make a smaller number.', q: 'Prove that the difference between the two numbers is always a multiple of 99.', w1: `(100a + 10b + c) ${M} (100c + 10b + a) = 99a ${M} 99c`, w2: `= 99(a ${M} c)`, m: 99 },
    ]);
    return { parts: [
      { own: true, t: ['8.07.03'], pre: v.pre, q: v.q, marks: 2, space: 34, line: false, a: `${v.w1.split(' = ')[1]} ${v.w2}`, w: [['M1', v.w1], ['A1', `${v.w2}, and the bracket is a whole number, so it is always a multiple of ${v.m}`]], note: 'Examples with numbers earn no marks. The last mark needs the factor shown and a conclusion.' },
      { own: true, t: ['8.04.03'], q: `${N} thinks of a two-digit number. Its digits add up to ${S}. Swapping the two digits makes the number ${D} smaller. What number did ${N} think of?`, marks: 2, space: 34, a: `${10 * a + b}`, w: [['M1', `With digits a and b, (10a + b) ${M} (10b + a) = 9(a ${M} b) = ${D}, so a ${M} b = ${a - b}`], ['A1', `a + b = ${S}, so a = ${a} and b = ${b}. The number is ${10 * a + b}`]], note: `Trial that finds ${10 * a + b} and checks both facts earns both marks: ${a} + ${b} = ${S} and ${10 * a + b} ${M} ${10 * b + a} = ${D}.` },
    ] };
  });
})();
