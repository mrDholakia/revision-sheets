/* Unstuck. Copyright (c) 2026 Mr Dholakia. All rights reserved. See LICENSE. */
/* Drawing helpers shared by the practice paper questions: const { axes, regular, iso } = RS.PK; */
(function () {
  const RS = window.RS, M = RS.fmt.MINUS, AX = [60, 68, 80], G = [196, 203, 212], RED = [190, 40, 40];
  /** a coordinate grid. o: { x: [min, max], y: [min, max], s: mm for one unit (default 6), sy, step, ystep: units between lines and numbers,
   *  xl, yl: axis labels (default x and y), plot: (d, X, Y) => draw on it, in grid units through X() and Y() } */
  const axes = (o) => {
    const [a, b] = o.x, [c, e] = o.y, s = o.s || 6, sy = o.sy || s, st = o.step || 1, yst = o.ystep || o.step || 1, wide = o.yl && o.yl.length > 1;
    const padL = a < 0 ? 3 : wide ? 13 : 7, padT = wide ? 6 : 5, padB = c < 0 ? 3 : o.xl && o.xl.length > 1 ? 11 : 6, padR = 6;
    const w = padL + (b - a) * s + padR, h = padT + (e - c) * sy + padB, X = (v) => padL + (v - a) * s, Y = (v) => padT + (e - v) * sy;
    const num = (v) => String(+Math.abs(v).toFixed(6)).replace(/^/, v < 0 ? M : '');
    return { w, h, X, Y, draw(d) {
      for (let v = a; v <= b + 1e-9; v += st) d.line(X(v), Y(c), X(v), Y(e), { color: G, w: 0.15 });
      for (let v = c; v <= e + 1e-9; v += yst) d.line(X(a), Y(v), X(b), Y(v), { color: G, w: 0.15 });
      const ox = a <= 0 && b >= 0 ? 0 : a, oy = c <= 0 && e >= 0 ? 0 : c;
      d.line(X(a), Y(oy), X(b) + 2, Y(oy), { color: AX, w: 0.4 }); d.line(X(ox), Y(c), X(ox), Y(e) - 2, { color: AX, w: 0.4 });
      for (let v = a; v <= b + 1e-9; v += st) if (Math.abs(v - ox) > 1e-9 || ox !== 0 || oy !== 0) d.text(num(v), X(v), Y(oy) + 2.4, { size: 6.5, color: AX });
      for (let v = c; v <= e + 1e-9; v += yst) if (Math.abs(v - oy) > 1e-9 || ox !== 0 || oy !== 0) d.text(num(v), X(ox) - 1.2, Y(v) + 0.2, { size: 6.5, align: 'right', color: AX });
      if (ox === 0 && oy === 0) d.text('0', X(0) - 1.2, Y(0) + 2.2, { size: 6.5, align: 'right', color: AX });
      if (o.xl && o.xl.length > 1) d.text(o.xl, X((a + b) / 2), h - 3, { size: 8 }); else d.text(o.xl || 'x', X(b) + 4, Y(oy), { size: 9 });
      if (wide) d.text(o.yl, 0.5, 1.6, { size: 8, align: 'left' }); else d.text(o.yl || 'y', X(ox) + (a < 0 ? 2.6 : 2), 1.6, { size: 9 });
      if (o.plot) o.plot(d, X, Y);
    } };
  };
  /** a filled shape with a letter on a grid. pts in grid units */
  const shape = (d, X, Y, pts, name, o = {}) => {
    d.poly(pts.map(([x, y]) => [X(x), Y(y)]), { fill: o.fill || [214, 226, 236], w: 0.45, color: o.color });
    if (name) d.text(name, X(pts.reduce((s, p) => s + p[0], 0) / pts.length), Y(pts.reduce((s, p) => s + p[1], 0) / pts.length), { size: 9, bold: true, color: o.color });
  };
  /** corners of a regular polygon: n sides, centre, radius, angle of the first corner in degrees (0 = right, counter-clockwise) */
  const regular = (n, cx, cy, rad, a0 = 90) => Array.from({ length: n }, (_, i) => { const t = (a0 + (360 * i) / n) * Math.PI / 180; return [cx + rad * Math.cos(t), cy - rad * Math.sin(t)]; });
  /** an isometric cuboid drawing of a, b (going right and left) by c (up), with s mm to a unit. labels: [a, b, c] text */
  const iso = (a, b, c, s = 6, labels = []) => {
    const cx = Math.cos(Math.PI / 6), sn = 0.5, w = (a + b) * cx * s + 26, h = (c + (a + b) * sn) * s + 8, x0 = 13 + b * cx * s, y0 = h - 4;
    const P = (x, y, z) => [x0 + (x - y) * cx * s, y0 - ((x + y) * sn + z) * s];
    return { w, h, P, draw(d) {
      d.poly([P(0, 0, 0), P(a, 0, 0), P(a, 0, c), P(0, 0, c)], { fill: [226, 233, 240] }); d.poly([P(0, 0, 0), P(0, b, 0), P(0, b, c), P(0, 0, c)], { fill: [206, 216, 226] }); d.poly([P(0, 0, c), P(a, 0, c), P(a, b, c), P(0, b, c)], { fill: [242, 245, 248] });
      const L = (t, p, q, dx, dy, al) => { if (t) d.text(t, (p[0] + q[0]) / 2 + dx, (p[1] + q[1]) / 2 + dy, { size: 9, align: al }); };
      L(labels[0], P(0, 0, 0), P(a, 0, 0), 2, 2.6, 'left'); L(labels[1], P(0, 0, 0), P(0, b, 0), -2, 2.6, 'right'); L(labels[2], P(a, 0, 0), P(a, 0, c), 2, 0, 'left');
    } };
  };
  /** isometric dotty paper, w by h mm. extra(d, P) can draw on it: P(x, y, z) as in iso, from a dot near the bottom */
  const isoDots = (w, h, extra, s = 5) => ({ w, h, draw(d) {
    const dx = s * Math.cos(Math.PI / 6), mid = Math.floor(w / 2 / dx), x0 = mid * dx + 1, y0 = 1.5 + s * Math.floor((h - 3) / s) + 0;
    for (let i = 0, x = 1; x <= w - 0.5; i++, x += dx) for (let y = 1.5 + ((i + mid) % 2 ? s / 2 : 0); y <= h - 0.5; y += s) d.circle(x, y, 0.28, { fill: [120, 130, 145], color: [120, 130, 145], w: 0.05 });
    if (extra) extra(d, (x, y, z) => [x0 + (x - y) * dx, y0 - ((x + y) / 2 + z) * s]);
  } });
  RS.PK = { axes, shape, regular, iso, isoDots, RED, GREEN: [20, 110, 60], SHADE: [214, 226, 236] };
})();
