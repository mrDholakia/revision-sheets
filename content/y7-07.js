/* Year 7 · Unit 7.07 Volume and Surface Area */
(function () {
  const { topic, fmt: F } = RS;
  // School method: use π = 3.14 unless told to leave π in the answer. All 3.14 answers below are exact.
  const N = (v) => F.n(F.round(v, 4), { sep: Math.abs(v) >= 10000 });
  const C2 = ' cm^2', C3 = ' cm^3';
  const FILL = [226, 235, 250], WATER = [196, 222, 245], DARK = [150, 160, 175];
  const lab = (d, s, x, y, o = {}) => d.text(s, x, y, Object.assign({ size: 8 }, o));
  /** label on a knock-out box of colour bg, so dashed hidden edges behind it stop short of the text */
  const labBox = (d, s, x, y, bg, o = {}) => {
    const size = o.size || 8, w = String(s).length * size * 0.19 + 0.8, h = size * 0.4;
    const x0 = o.align === 'left' ? x - 0.4 : o.align === 'right' ? x - w + 0.4 : x - w / 2;
    d.poly([[x0, y - h / 2], [x0 + w, y - h / 2], [x0 + w, y + h / 2], [x0, y + h / 2]], { fill: bg, color: bg });
    lab(d, s, x, y, o);
  };
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  /** a ÷ b (whole numbers) cut off after 2 decimal places, with … only when the decimal really carries on */
  const cut = (a, b) => N(Math.floor((a * 100) / b + 1e-9) / 100) + ((a * 100) % b ? '…' : '');

  /* ---------- drawing helpers ---------- */
  /** Oblique prism from a convex front face (screen mm, y down), back face offset by off = [dx, dy]. */
  function prism(d, pts, off, fill) {
    const n = pts.length;
    const cx = pts.reduce((a, p) => a + p[0], 0) / n, cy = pts.reduce((a, p) => a + p[1], 0) / n;
    const back = pts.map((p) => [p[0] + off[0], p[1] + off[1]]);
    const vis = pts.map((p, i) => {
      const q = pts[(i + 1) % n];
      let nx = q[1] - p[1], ny = -(q[0] - p[0]);
      if (nx * ((p[0] + q[0]) / 2 - cx) + ny * ((p[1] + q[1]) / 2 - cy) < 0) { nx = -nx; ny = -ny; }
      return nx * off[0] + ny * off[1] > 0.001;
    });
    if (fill) d.poly(pts, { fill, color: fill });
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, pv = (i - 1 + n) % n;
      if (!vis[i]) d.line(back[i][0], back[i][1], back[j][0], back[j][1], { dash: true, w: 0.25, color: DARK });
      if (!vis[i] && !vis[pv]) d.line(pts[i][0], pts[i][1], back[i][0], back[i][1], { dash: true, w: 0.25, color: DARK });
    }
    d.poly(pts);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, pv = (i - 1 + n) % n;
      if (vis[i]) d.line(back[i][0], back[i][1], back[j][0], back[j][1]);
      if (vis[i] || vis[pv]) d.line(pts[i][0], pts[i][1], back[i][0], back[i][1]);
    }
  }

  /** Cuboid drawn obliquely with its three lengths labelled. Returns nothing. */
  function cuboid(d, l, w, h, labels, o = {}) {
    // one scale for every edge (as far as the size limits allow), so a tall tank is drawn taller than it is wide
    const k = Math.min((o.maxW || 30) / l, (o.maxH || 20) / h, 30 / (w * 0.8));
    const fw = clamp(l * k, 14, o.maxW || 30), fh = clamp(h * k, 9, o.maxH || 20);
    const dep = clamp(w * k * 0.45, 5, o.maxDep || 12), dx = dep, dy = dep * 0.7;
    const x = o.x != null ? o.x : 12, y = (o.y != null ? o.y : 2) + dy;
    const pts = [[x, y], [x + fw, y], [x + fw, y + fh], [x, y + fh]];
    if (o.water != null) {
      const wy = y + fh * (1 - o.water), wy2 = wy - dy;
      d.poly([[x, wy], [x + fw, wy], [x + fw, y + fh], [x, y + fh]], { fill: WATER, color: WATER });
      d.poly([[x + fw, wy], [x + fw + dx, wy2], [x + fw + dx, y + fh - dy], [x + fw, y + fh]], { fill: WATER, color: WATER });
      d.line(x, wy, x + fw, wy, { w: 0.25 }); d.line(x + fw, wy, x + fw + dx, wy2, { w: 0.25 });
      d.line(x, wy, x + dx, wy2, { dash: true, w: 0.2, color: DARK }); d.line(x + dx, wy2, x + fw + dx, wy2, { dash: true, w: 0.2, color: DARK });
    }
    prism(d, pts, [dx, -dy], o.water != null ? null : FILL);
    if (labels) {
      lab(d, labels[0], x + fw / 2, y + fh + 3);
      lab(d, labels[2], x - 1.2, y + fh / 2, { align: 'right' });
      lab(d, labels[1], x + fw + dx / 2 + 1.5, y + fh - dy / 2 + 1.5, { align: 'left' });
    }
    return { x, y, fw, fh, dx, dy };
  }

  const ell = (cx, cy, rx, ry, a0, a1, k = 32) => {
    const out = [];
    for (let i = 0; i <= k; i++) { const a = ((a0 + (a1 - a0) * i / k) * Math.PI) / 180; out.push([cx + rx * Math.cos(a), cy - ry * Math.sin(a)]); }
    return out;
  };
  /** Upright cylinder: top ellipse centre (cx, top). */
  function cylinder(d, cx, top, rx, ry, H, rLab, hLab) {
    d.poly(ell(cx, top + H, rx, ry, 180, 360), { open: true });
    const bk = ell(cx, top + H, rx, ry, 0, 180, 14);
    for (let i = 0; i < bk.length - 1; i++) d.line(bk[i][0], bk[i][1], bk[i + 1][0], bk[i + 1][1], { w: 0.2, color: DARK, dash: i % 2 === 0 });
    d.line(cx - rx, top, cx - rx, top + H); d.line(cx + rx, top, cx + rx, top + H);
    d.poly(ell(cx, top, rx, ry, 0, 360, 40), { fill: FILL });
    d.circle(cx, top, 0.5, { fill: [20, 24, 33] });
    if (rLab) { d.line(cx, top, cx + rx, top); lab(d, rLab, cx + rx / 2, top - ry - 2, { size: 7.5 }); } // above the top ellipse, clear of its outline
    if (hLab) lab(d, hLab, cx + rx + 1.5, top + H / 2, { align: 'left' });
  }

  const sectorPts = (cx, cy, R, a0, a1) => [[cx, cy]].concat(ell(cx, cy, R, R, a0, a1, Math.max(6, Math.round((a1 - a0) / 6))));

  /** Sector with its angle and radius labelled, fitted into a w × h box (first edge points east). */
  function sector(d, ang, rLab, w, h) {
    let cx, cy, R;
    if (ang <= 90) { R = Math.min(w - 10, h - 6); cx = 4; cy = h - 4; }
    else if (ang <= 180) { R = Math.min((w - 6) / 2, h - 6); cx = w / 2; cy = h - 4; }
    else { R = Math.min(w / 2 - 4, (h - 6) / 2); cx = w / 2; cy = h / 2 - 1; }
    d.poly(sectorPts(cx, cy, R, 0, ang), { fill: FILL });
    if (ang === 90) d.rightAngle(cx, cy, 0, 90, 2.5);
    else if (ang !== 180) {
      d.arc(cx, cy, 3, 0, ang);
      const m = (ang / 2) * Math.PI / 180, dist = clamp(3.4 / Math.sin(Math.min(m, 1.2)), 7, 13);
      lab(d, ang + '°', cx + dist * Math.cos(m), cy - dist * Math.sin(m));
    }
    if (rLab) lab(d, rLab, ang === 180 ? cx : cx + R / 2, cy + 2.6);
  }

  /** Right-angled triangular prism: legs b (base) and t (height), hypotenuse c, length L; fits height o.H. */
  function triPrism(d, b, t, c, L, o = {}) {
    const H = o.H || 38, k = 22 / Math.max(b, t);
    const bw = clamp(b * k, 12, 24), th = clamp(t * k, 10, H - 15);
    const x = 12, yb = H - 5, y = yb - th;
    const pts = [[x, y], [x, yb], [x + bw, yb]];
    const off = [clamp(L * 1.6, 14, 24), -8];
    prism(d, pts, off, FILL);
    d.rightAngle(x, yb, 0, 90, 2);
    lab(d, t + ' cm', x - 1.2, y + th / 2, { align: 'right' });
    lab(d, b + ' cm', x + bw / 2, yb + 2.8);
    if (c) { const ln = Math.hypot(bw, th); labBox(d, c + ' cm', x + bw * 0.42 + 1.8 * th / ln, y + th * 0.42 - 1.8 * bw / ln, [255, 255, 255], { align: 'left' }); }
    lab(d, L + ' cm', x + bw + off[0] / 2 + 1.5, yb + off[1] / 2 + 1.5, { align: 'left' });
  }

  /** L-shape: total width W, total height H, top width t, right height s. */
  function lShape(d, W, H, t, s, o = {}) {
    const k = Math.min(40 / W, (o.maxH || 28) / H), x0 = o.x || 12, y0 = (o.y || 3) + H * k;
    const P = (x, y) => [x0 + x * k, y0 - y * k];
    d.poly([P(0, 0), P(W, 0), P(W, s), P(t, s), P(t, H), P(0, H)], { fill: FILL });
    lab(d, W + ' cm', x0 + W * k / 2, y0 + 3);
    lab(d, H + ' cm', x0 - 1.2, y0 - H * k / 2, { align: 'right' });
    lab(d, t + ' cm', x0 + t * k / 2, y0 - H * k - 2.6);
    lab(d, s + ' cm', x0 + W * k + 1.2, y0 - s * k / 2, { align: 'left' });
  }

  /* ---------- 7.07.01 ---------- */
  topic('7.07.01', {
    title: 'Area and perimeter of 2D shapes',
    notes: [
      'Rectangle: A = l × w.   Parallelogram: A = b × h.',
      'Triangle: A = {1|2} × b × h.\nTrapezium: A = {1|2}(a + b)h.',
      'Always use the **perpendicular height** (at right angles to the base), not the slanting side.',
      'Circle: A = πr^2 and circumference C = πd = 2πr. Use π = 3.14, or **in terms of π** leave π in: r = 5 gives A = 25π cm^2.',
      'Perimeter is the distance all the way round the outside (cm). Area is in cm^2.',
    ],
    example: {
      q: 'Find the area of this trapezium.',
      diagram: { h: 22, draw: (d) => {
        d.poly([[12, 19], [52, 19], [42, 4], [20, 4]], { fill: FILL });
        d.line(24, 4, 24, 19, { dash: true }); d.rightAngle(24, 19, 0, 90, 2);
        lab(d, '7 cm', 31, 1.5); lab(d, '11 cm', 32, 21.5); lab(d, '4 cm', 25, 12, { align: 'left' }); lab(d, '5 cm', 49, 10.5, { align: 'left' });
      } },
      steps: ['Use the perpendicular height 4 cm, not the 5 cm slant side.', 'a + b = 7 + 11 = 18', '{1|2} × 18 × 4 = 36'],
      a: '36 cm^2',
    },
    tips: ['Square only the radius: with r = 5, πr^2 = 3.14 × 25 = 78.5, not (3.14 × 5)^2.', 'If you are given the diameter, halve it to get the radius before finding the area.'],
    support: (r) => {
      const b = r.int(3, 6) * 2, h = r.int(3, 9), b2 = r.int(4, 11), h2 = r.int(3, 7), sl = h2 + r.int(1, 2);
      return {
        q: 'Work out the area of each shape. Not drawn accurately.', calc: false,
        diagram: { w: 66, h: 34, draw: (d) => {
          lab(d, '(a)', 2, 3, { align: 'left' }); lab(d, '(b)', 33, 3, { align: 'left' });
          d.poly([[4, 27], [28, 27], [13, 8]], { fill: FILL }); d.line(13, 8, 13, 27, { dash: true }); d.rightAngle(13, 27, 0, 90, 2);
          lab(d, b + ' cm', 16, 30.5); lab(d, h + ' cm', 14, 21, { align: 'left' });
          d.poly([[34, 27], [56, 27], [62, 10], [40, 10]], { fill: FILL }); d.line(44, 10, 44, 27, { dash: true }); d.rightAngle(44, 27, 0, 90, 2);
          lab(d, b2 + ' cm', 45, 30.5); lab(d, h2 + ' cm', 45, 19, { align: 'left' }); lab(d, sl + ' cm', 36, 17, { align: 'right' });
        } },
        parts: [
          { q: 'Triangle', a: N(b * h / 2) + C2, w: ['{1|2} × ' + b + ' × ' + h + ' = ' + N(b * h / 2)] },
          { q: 'Parallelogram', a: N(b2 * h2) + C2, w: ['Use the perpendicular height: ' + b2 + ' × ' + h2 + ' = ' + b2 * h2] },
        ],
      };
    },
    core: (r) => {
      if (r.chance(0.4)) {
        // isosceles trapezium built on a 3-4-5 triangle at each end, so the slant sides are possible
        const k = r.pick([1, 2]), a = r.int(4, 10), b = a + 6 * k, h = 4 * k, sl = 5 * k, A = (a + b) * h / 2, P = a + b + 2 * sl;
        return {
          q: 'The diagram shows a trapezium. Not drawn accurately.', calc: false,
          diagram: { w: 60, h: 26, draw: (d) => {
            d.poly([[10, 21], [50, 21], [40, 5], [20, 5]], { fill: FILL });
            d.line(20, 5, 20, 21, { dash: true }); d.rightAngle(20, 21, 0, 90, 2);
            lab(d, a + ' cm', 30, 2.5); lab(d, b + ' cm', 30, 23.8); lab(d, h + ' cm', 21, 13.5, { align: 'left' });
            lab(d, sl + ' cm', 13.5, 12, { align: 'right' }); lab(d, sl + ' cm', 46.5, 12, { align: 'left' });
          } },
          parts: [
            { q: 'Work out its area.', a: N(A) + C2, w: ['Use the perpendicular height ' + h + ' cm, not the ' + sl + ' cm slant sides', '{1|2} × (' + a + ' + ' + b + ') × ' + h + ' = {1|2} × ' + (a + b) + ' × ' + h + ' = ' + N(A)] },
            { q: 'Work out its perimeter.', a: P + ' cm', w: [a + ' + ' + sl + ' + ' + b + ' + ' + sl + ' = ' + P] },
          ],
        };
      }
      const rad = r.int(3, 12), useD = r.chance(0.5);
      const A = 3.14 * rad * rad, Cc = 6.28 * rad;
      const lbl = useD ? 2 * rad + ' cm' : rad + ' cm';
      const circ = { w: 40, h: 34, draw: (d) => {
        d.circle(20, 17, 14, { fill: FILL }); d.circle(20, 17, 0.5, { fill: [20, 24, 33] });
        if (useD) { d.line(6, 17, 34, 17); lab(d, lbl, 20, 14.5); } else { d.line(20, 17, 34, 17); lab(d, lbl, 27, 14.5); }
      } };
      if (r.chance(0.35)) {
        // school worksheet: answers "in terms of π"
        return {
          q: 'A circle has ' + (useD ? 'diameter ' : 'radius ') + lbl + '. Give your answers in terms of π.', calc: false, diagram: circ,
          parts: [
            { q: 'Work out its area.', a: rad * rad + 'π' + C2, w: (useD ? ['r = ' + 2 * rad + ' ÷ 2 = ' + rad + ' cm'] : []).concat(['A = π × ' + rad + '^2 = ' + rad * rad + 'π']) },
            { q: 'Work out its circumference.', a: 2 * rad + 'π cm', w: ['C = π × d = π × ' + 2 * rad + ' = ' + 2 * rad + 'π'] },
          ],
        };
      }
      return {
        q: 'A circle has ' + (useD ? 'diameter ' : 'radius ') + lbl + '. Use π = 3.14.', calc: true,
        diagram: { w: 40, h: 34, draw: (d) => {
          d.circle(20, 17, 14, { fill: FILL }); d.circle(20, 17, 0.5, { fill: [20, 24, 33] });
          if (useD) { d.line(6, 17, 34, 17); lab(d, lbl, 20, 14.5); } else { d.line(20, 17, 34, 17); lab(d, lbl, 27, 14.5); }
        } },
        parts: [
          { q: 'Work out its area.', a: N(A) + C2, w: (useD ? ['r = ' + 2 * rad + ' ÷ 2 = ' + rad + ' cm'] : []).concat(['A = 3.14 × ' + rad + '^2 = 3.14 × ' + rad * rad + ' = ' + N(A)]) },
          { q: 'Work out its circumference.', a: N(Cc) + ' cm', w: ['C = π × d = 3.14 × ' + 2 * rad + ' = ' + N(Cc)] },
        ],
      };
    },
    extend: (r) => {
      const b = r.int(3, 8) * 2, h = r.int(3, 12), A = b * h / 2;
      const rad = r.int(2, 9), dd = 2 * rad, Cc = 3.14 * dd, Ar = 3.14 * rad * rad;
      return { calc: true, parts: [
        { q: 'A triangle has area ' + A + ' cm^2 and base ' + b + ' cm. Work out its perpendicular height.', a: h + ' cm', w: ['{1|2} × ' + b + ' × h = ' + A, b / 2 + 'h = ' + A, 'h = ' + A + ' ÷ ' + b / 2 + ' = ' + h] },
        { q: 'A circle has circumference ' + N(Cc) + ' cm. Work out its area. Use π = 3.14.', a: N(Ar) + C2, w: ['d = C ÷ π = ' + N(Cc) + ' ÷ 3.14 = ' + dd + ' cm', 'r = ' + dd + ' ÷ 2 = ' + rad + ' cm', 'A = 3.14 × ' + rad + '^2 = ' + N(Ar)] },
      ] };
    },
  });

  /* ---------- 7.07.02 ---------- */
  // angle -> radii that make the 3.14 answers exact to 2 dp
  const SECT = { 30: [6, 12], 45: [4, 8, 12], 60: [6, 12], 90: [2, 4, 6, 8, 10], 120: [3, 6, 9], 135: [4, 8], 150: [6, 12], 240: [3, 6, 9], 270: [2, 4, 6, 8] };
  const fracOf = (ang) => F.frac(ang, 360);
  topic('7.07.02', {
    title: 'Sectors of circles',
    notes: [
      'A **sector** is a slice of a circle. Its angle tells you the fraction of the circle: {angle|360}.',
      'Sector area = {angle|360} × πr^2.',
      'Arc length = {angle|360} × πd (the curved edge).',
      'Perimeter = arc + 2 radii. Semicircle: half the circumference + the diameter.',
      '**In terms of π**: leave π in. Semicircle, r = 6: area 18π cm^2, perimeter (6π + 12) cm.',
    ],
    example: {
      q: 'A quarter circle has radius 10 cm. Find its area and perimeter. Use π = 3.14.',
      diagram: { h: 24, draw: (d) => { sector(d, 90, '10 cm', 30, 24); } },
      steps: ['Area = {1|4} × 3.14 × 10^2 = {1|4} × 314 = 78.5', 'Arc = {1|4} × 3.14 × 20 = 15.7', 'Perimeter = 15.7 + 10 + 10 = 35.7'],
      a: 'area 78.5 cm^2, perimeter 35.7 cm',
    },
    tips: ['For the perimeter, do not forget the two straight edges (the radii), or the diameter for a semicircle.', 'Area uses r^2; the arc uses the diameter (2r).'],
    support: (r) => {
      const rad = r.int(2, 10), D = 2 * rad, A = 1.57 * rad * rad, arc = 3.14 * rad, P = arc + D;
      return {
        q: 'The shape is a semicircle with diameter ' + D + ' cm. Use π = 3.14.', calc: true,
        diagram: { w: 46, h: 26, draw: (d) => { sector(d, 180, D + ' cm', 46, 26); } },
        parts: [
          { q: 'Work out its area.', a: N(A) + C2, w: ['r = ' + D + ' ÷ 2 = ' + rad, '{1|2} × 3.14 × ' + rad + '^2 = {1|2} × ' + N(3.14 * rad * rad) + ' = ' + N(A)] },
          { q: 'Work out its perimeter.', a: N(P) + ' cm', w: ['Arc = {1|2} × 3.14 × ' + D + ' = ' + N(arc), N(arc) + ' + ' + D + ' = ' + N(P)] },
        ],
      };
    },
    core: (r) => {
      const ang = r.pick(Object.keys(SECT).map(Number).filter((a) => a !== 90)), rad = r.pick(SECT[ang]);
      const whole = 3.14 * rad * rad, A = whole * ang / 360, arc = 6.28 * rad * ang / 360, P = arc + 2 * rad;
      if (r.chance(0.35)) {
        // school worksheet: area and perimeter "in terms of π" (every SECT pair gives whole-number multiples of π)
        const pi = (k) => (k === 1 ? 'π' : N(k) + 'π'), kA = rad * rad * ang / 360, kC = 2 * rad * ang / 360;
        return {
          q: 'The sector has radius ' + rad + ' cm and angle ' + ang + '°. Give your answers in terms of π.', calc: false,
          diagram: { w: 44, h: 38, draw: (d) => sector(d, ang, rad + ' cm', 44, 38) },
          parts: [
            { q: 'Work out the area of the sector.', a: pi(kA) + C2, w: ['Fraction = {' + ang + '|360} = ' + fracOf(ang), 'Whole circle: π × ' + rad + '^2 = ' + rad * rad + 'π', fracOf(ang) + ' × ' + rad * rad + 'π = ' + pi(kA)] },
            { q: 'Work out the perimeter of the sector.', a: '(' + pi(kC) + ' + ' + 2 * rad + ') cm', w: ['Arc = ' + fracOf(ang) + ' × π × ' + 2 * rad + ' = ' + pi(kC), 'Perimeter = ' + pi(kC) + ' + ' + rad + ' + ' + rad + ' = ' + pi(kC) + ' + ' + 2 * rad] },
          ],
        };
      }
      return {
        q: 'The sector has radius ' + rad + ' cm and angle ' + ang + '°. Use π = 3.14.', calc: true,
        diagram: { w: 44, h: 38, draw: (d) => sector(d, ang, rad + ' cm', 44, 38) },
        parts: [
          { q: 'Work out the area of the sector.', a: N(A) + C2, w: ['Fraction = {' + ang + '|360} = ' + fracOf(ang), 'Whole circle: 3.14 × ' + rad + '^2 = ' + N(whole), fracOf(ang) + ' × ' + N(whole) + ' = ' + N(A)] },
          { q: 'Work out the perimeter of the sector.', a: N(P) + ' cm', w: ['Arc = ' + fracOf(ang) + ' × 3.14 × ' + 2 * rad + ' = ' + N(arc), N(arc) + ' + ' + rad + ' + ' + rad + ' = ' + N(P)] },
        ],
      };
    },
    extend: (r) => {
      const ang = r.pick(Object.keys(SECT).map(Number)), rad = r.pick(SECT[ang]);
      const whole = 3.14 * rad * rad, A = whole * ang / 360, arc = 6.28 * rad * ang / 360, P = arc + 2 * rad;
      return {
        q: 'A sector of a circle has radius ' + rad + ' cm and area ' + N(A) + ' cm^2. Use π = 3.14.', calc: true,
        parts: [
          { q: 'Work out the angle of the sector.', a: ang + '°', w: ['Whole circle: 3.14 × ' + rad + '^2 = ' + N(whole), 'Fraction = ' + N(A) + ' ÷ ' + N(whole) + ' = ' + fracOf(ang), fracOf(ang) + ' × 360° = ' + ang + '°'] },
          { q: 'Work out the perimeter of the sector.', a: N(P) + ' cm', w: ['Arc = ' + fracOf(ang) + ' × 3.14 × ' + 2 * rad + ' = ' + N(arc), N(arc) + ' + ' + 2 * rad + ' = ' + N(P)] },
        ],
      };
    },
  });

  /* ---------- 7.07.03 ---------- */
  topic('7.07.03', {
    title: 'Composite shapes',
    notes: [
      'A **composite shape** is made of simple shapes joined together.',
      'Find any missing sides first by adding or subtracting the parallel sides.',
      'Area: split into simple shapes and add (or subtract a piece that is cut out).',
      'Perimeter: add every **outside** edge once. Ignore lines you drew inside.',
    ],
    example: {
      q: 'Find the area and perimeter of the L-shape.',
      diagram: { h: 26, draw: (d) => lShape(d, 12, 9, 5, 4, { x: 14, y: 4, maxH: 17 }) },
      steps: ['Missing sides: 12 − 5 = 7 cm across, 9 − 4 = 5 cm down', 'Area = 5 × 9 + 7 × 4 = 45 + 28 = 73', 'Perimeter = 12 + 9 + 5 + 5 + 7 + 4 = 42'],
      a: 'area 73 cm^2, perimeter 42 cm',
    },
    tips: ['Mark the missing lengths on the diagram before you start.', 'For a semicircle on a rectangle, the straight edge inside the shape is not part of the perimeter.'],
    support: (r) => {
      const W = r.int(8, 14), H = r.int(6, 12), t = r.int(3, W - 3), s = r.int(2, H - 3);
      const A = t * H + (W - t) * s, P = 2 * (W + H);
      return {
        q: 'The shape is made from two rectangles. Not drawn accurately.', calc: false,
        diagram: { w: 62, h: 38, draw: (d) => lShape(d, W, H, t, s, { x: 12, y: 4 }) },
        parts: [
          { q: 'Work out the area of the shape.', a: A + C2, w: ['Missing sides: ' + W + ' − ' + t + ' = ' + (W - t) + ',  ' + H + ' − ' + s + ' = ' + (H - s), t + ' × ' + H + ' + ' + (W - t) + ' × ' + s + ' = ' + t * H + ' + ' + (W - t) * s + ' = ' + A] },
          { q: 'Work out the perimeter of the shape.', a: P + ' cm', w: [W + ' + ' + H + ' + ' + t + ' + ' + (H - s) + ' + ' + (W - t) + ' + ' + s + ' = ' + P] },
        ],
      };
    },
    core: (r) => {
      const L = r.int(6, 15), rad = r.int(2, 5), w = 2 * rad;
      const semi = 1.57 * rad * rad, A = L * w + semi, arc = 3.14 * rad, P = 2 * L + w + arc;
      return {
        q: 'The shape is a rectangle with a semicircle on one end. Not drawn accurately. Use π = 3.14.', calc: true,
        diagram: { w: 60, h: 30, draw: (d) => {
          const x = 10, y = 4, lw = 30, hh = 20;
          d.poly([[x + lw, y]].concat(ell(x + lw, y + hh / 2, hh / 2, hh / 2, 90, -90, 24)).concat([[x, y + hh], [x, y]]), { fill: FILL });
          d.line(x + lw, y, x + lw, y + hh, { dash: true, w: 0.2 });
          lab(d, L + ' cm', x + lw / 2, y + hh + 3); lab(d, w + ' cm', x - 1.2, y + hh / 2, { align: 'right' });
        } },
        parts: [
          { q: 'Work out the area of the shape.', a: N(A) + C2, w: ['Rectangle: ' + L + ' × ' + w + ' = ' + L * w, 'Semicircle: r = ' + rad + ',  {1|2} × 3.14 × ' + rad + '^2 = ' + N(semi), L * w + ' + ' + N(semi) + ' = ' + N(A)] },
          { q: 'Work out the perimeter of the shape.', a: N(P) + ' cm', w: ['Arc = {1|2} × 3.14 × ' + w + ' = ' + N(arc), L + ' + ' + L + ' + ' + w + ' + ' + N(arc) + ' = ' + N(P)] },
        ],
      };
    },
    extend: (r) => {
      if (r.chance(0.5)) {
        const s = r.int(8, 14), rr = 2 * r.int(2, Math.floor((s - 2) / 2));
        const q = 0.785 * rr * rr, A = s * s - q, arc = 1.57 * rr, P = 2 * s + 2 * (s - rr) + arc;
        return {
          q: 'A quarter circle of radius ' + rr + ' cm is cut from the corner of a square of side ' + s + ' cm. Use π = 3.14.', calc: true,
          diagram: { w: 44, h: 36, draw: (d) => {
            const x = 12, y = 4, S = 28, R = 28 * rr / s;
            d.poly([[x, y], [x + S - R, y]].concat(ell(x + S, y, R, R, 180, 270, 16)).concat([[x + S, y + S], [x, y + S]]), { fill: FILL });
            d.line(x + S - R, y, x + S, y, { dash: true, w: 0.2 }); d.line(x + S, y, x + S, y + R, { dash: true, w: 0.2 });
            lab(d, s + ' cm', x + S / 2, y + S + 3); lab(d, s + ' cm', x - 1.2, y + S / 2, { align: 'right' }); lab(d, rr + ' cm', x + S - R / 2, y - 2.2);
          } },
          parts: [
            { q: 'Work out the area of the shaded shape.', a: N(A) + C2, w: ['Square: ' + s + '^2 = ' + s * s, 'Quarter circle: {1|4} × 3.14 × ' + rr + '^2 = ' + N(q), s * s + ' − ' + N(q) + ' = ' + N(A)] },
            { q: 'Work out its perimeter.', a: N(P) + ' cm', w: ['Arc = {1|4} × 3.14 × ' + 2 * rr + ' = ' + N(arc), 'Straight edges: ' + s + ' + ' + s + ' + ' + (s - rr) + ' + ' + (s - rr) + ' = ' + (2 * s + 2 * (s - rr)), 'Total = ' + N(P)] },
          ],
        };
      }
      const k = r.pick([1, 2]), w = 6 * k, t = 4 * k, sl = 5 * k, h = r.int(4, 10);
      const A = w * h + w * t / 2, P = w + 2 * h + 2 * sl;
      return {
        q: 'The shape is a rectangle with an isosceles triangle on top. Not drawn accurately.', calc: false,
        diagram: { w: 46, h: 38, draw: (d) => {
          const x = 10, y = 3, W = 26, T = 12, Hh = 18;
          d.poly([[x, y + T], [x + W / 2, y], [x + W, y + T], [x + W, y + T + Hh], [x, y + T + Hh]], { fill: FILL });
          d.line(x, y + T, x + W, y + T, { dash: true, w: 0.2 }); d.line(x + W / 2, y, x + W / 2, y + T, { dash: true, w: 0.2 });
          lab(d, t + ' cm', x + W / 2 - 0.8, y + T * 0.72, { align: 'right' }); lab(d, sl + ' cm', x + W * 0.75 + 2, y + T / 2 - 2, { align: 'left' });
          lab(d, w + ' cm', x + W / 2, y + T + Hh + 3); lab(d, h + ' cm', x - 1.2, y + T + Hh / 2, { align: 'right' });
        } },
        parts: [
          { q: 'Work out the area of the shape.', a: N(A) + C2, w: ['Rectangle: ' + w + ' × ' + h + ' = ' + w * h, 'Triangle: {1|2} × ' + w + ' × ' + t + ' = ' + w * t / 2, w * h + ' + ' + w * t / 2 + ' = ' + A] },
          { q: 'Work out its perimeter.', a: P + ' cm', w: ['Outside edges only: ' + w + ' + ' + h + ' + ' + h + ' + ' + sl + ' + ' + sl + ' = ' + P] },
        ],
      };
    },
  });

  /* ---------- 7.07.04 ---------- */
  const DIM = {
    1: [['3a', 'one length'], ['2h', 'one length'], ['πr', 'π is a number, r is one length'], ['5b', 'one length'], ['{1|2}a', 'one length'], ['4r', 'one length']],
    2: [['ab', 'two lengths multiplied'], ['πr^2', 'π is a number, r × r is two lengths'], ['a^2', 'a × a is two lengths'], ['3bh', 'two lengths multiplied'], ['{1|2}bh', 'two lengths multiplied'], ['2πrh', 'r × h is two lengths']],
    3: [['abh', 'three lengths multiplied'], ['πr^2h', 'r × r × h is three lengths'], ['a^3', 'a × a × a is three lengths'], ['2ab^2', 'a × b × b is three lengths'], ['{1|3}πr^2h', 'r × r × h is three lengths'], ['b^2h', 'b × b × h is three lengths']],
  };
  const DNAME = { 1: 'length', 2: 'area', 3: 'volume' };
  const twoTerms = (r, d1, d2) => { const t1 = r.pick(DIM[d1]); let t2; do { t2 = r.pick(DIM[d2]); } while (t2[0] === t1[0]); return [t1, t2]; };
  topic('7.07.04', {
    title: 'Length, area or volume',
    notes: [
      'Treat every letter as a length. Count the lengths multiplied together in each term.',
      '1 length → a **length**, 2 lengths → an **area**, 3 lengths → a **volume**.',
      'Numbers, including π, have no dimension: πr^2 is an area.',
      'If the terms have different dimensions (e.g. a^2 + b) the expression is **none** of these.',
    ],
    example: { q: 'a, b and h are lengths. What does each give?\n(a) 2a + 3b   (b) abh   (c) a^2 + b', steps: ['(a) each term is one length: length', '(b) three lengths multiplied: volume', '(c) a^2 is an area, b is a length: mixed, so none'], a: '(a) length  (b) volume  (c) none' },
    tips: ['Adding lengths gives a length: 2(a + b) is a length, not an area.', 'Every term must have the same dimension. If not, the answer is "none of these".'],
    support: (r) => {
      const ds = r.shuffle([1, 2, 3]), ts = ds.map((dd) => r.pick(DIM[dd]));
      return { q: 'a, b, h and r are lengths. Does each expression give a length, an area or a volume?\n(a) ' + ts[0][0] + '      (b) ' + ts[1][0] + '      (c) ' + ts[2][0], a: ts.map((t, i) => '(' + 'abc'[i] + ') ' + DNAME[ds[i]]).join('   '), w: ts.map((t, i) => '(' + 'abc'[i] + ') ' + t[1]) };
    },
    core: (r) => {
      const kinds = r.shuffle(['L', 'A', 'V', 'X']);
      const items = kinds.map((k) => {
        if (k === 'X') { const [d1, d2] = r.shuffle([1, 2, 3]); const [a, b] = twoTerms(r, d1, d2); return { e: a[0] + ' + ' + b[0], ans: 'none', why: a[0] + ' is a' + (d1 === 2 ? 'n ' : ' ') + DNAME[d1] + ', ' + b[0] + ' is a' + (d2 === 2 ? 'n ' : ' ') + DNAME[d2] + ': mixed, so none' }; }
        const dd = { L: 1, A: 2, V: 3 }[k]; const [a, b] = twoTerms(r, dd, dd);
        return { e: a[0] + ' + ' + b[0], ans: DNAME[dd], why: 'both terms are ' + { 1: 'lengths', 2: 'areas', 3: 'volumes' }[dd] };
      });
      return { q: 'a, b, h and r are lengths. Does each expression give a length, an area, a volume or none of these?\n(a) ' + items.map((it, i) => (i ? '(' + 'abcd'[i] + ') ' : '') + it.e).join('     '), a: items.map((it, i) => '(' + 'abcd'[i] + ') ' + it.ans).join('   '), w: items.map((it, i) => '(' + 'abcd'[i] + ') ' + it.why) };
    },
    extend: (r) => {
      const nm = r.name();
      const [d1, d2] = r.pick([[2, 1], [3, 2], [3, 1], [1, 2]]); const [a, b] = twoTerms(r, d1, d2);
      const claim = DNAME[r.pick([d1, d2])];
      const miss = r.pick([
        { f: 'V = 4a^?h', dim: 'volume', p: 2, w: 'h is 1 length, so a must give 2 more: 1 + 2 = 3' },
        { f: 'V = 5a^?', dim: 'volume', p: 3, w: 'a volume needs 3 lengths: a × a × a' },
        { f: 'A = 3a^?', dim: 'area', p: 2, w: 'an area needs 2 lengths: a × a' },
        { f: 'V = πr^?h', dim: 'volume', p: 2, w: 'h is 1 length and π has no dimension, so r^2 gives the other 2' },
        { f: 'A = 2πr^?', dim: 'area', p: 2, w: 'π has no dimension, so r^2 gives the 2 lengths' },
      ]);
      return { parts: [
        { q: 'a, b, h and r are lengths. ' + nm + ' says that ' + a[0] + ' + ' + b[0] + ' is ' + (claim === 'area' ? 'an ' : 'a ') + claim + '. Explain why ' + nm + ' is wrong.', a: 'It is not a length, an area or a volume: ' + a[0] + ' is ' + (d1 === 2 ? 'an ' : 'a ') + DNAME[d1] + ' but ' + b[0] + ' is ' + (d2 === 2 ? 'an ' : 'a ') + DNAME[d2] + ', so the terms have different dimensions.', w: [a[0] + ': ' + a[1], b[0] + ': ' + b[1]] },
        { q: 'In the formula ' + miss.f + ', ' + miss.f[0] + ' is ' + (miss.dim === 'area' ? 'an ' : 'a ') + miss.dim + ' and the letters are lengths. What is the missing power?', a: String(miss.p), w: [miss.w] },
      ] };
    },
  });

  /* ---------- 7.07.05 ---------- */
  topic('7.07.05', {
    title: 'Capacity and volume',
    notes: [
      '**Volume** is the space an object takes up. **Capacity** is how much a container holds.',
      '1 cm^3 = 1 ml, and 1000 cm^3 = 1000 ml = 1 litre.',
      '1 m^3 = 100 × 100 × 100 = 1 000 000 cm^3 = 1000 litres.',
      'ml to litres: ÷ 1000.   Litres to ml: × 1000.',
    ],
    example: { q: 'Convert (a) 4.2 litres to cm^3   (b) 850 ml to litres   (c) 2.5 m^3 to litres', steps: ['(a) 4.2 × 1000 = 4200 ml = 4200 cm^3', '(b) 850 ÷ 1000 = 0.85 litres', '(c) 2.5 × 1000 = 2500 litres'], a: '(a) 4200 cm^3  (b) 0.85 litres  (c) 2500 litres' },
    tips: ['1 m^3 is 1 000 000 cm^3, not 100 cm^3: there are 100 cm in each of the three directions.', 'Litres are bigger than ml, so the number gets smaller when you change ml into litres.'],
    support: (r) => {
      const L = r.int(12, 98) / 10, M = r.int(2, 58) * 50, K = r.int(2, 9);
      const vol = r.pick(['the space a brick takes up', 'the amount of wood in a block', 'the space a football takes up']);
      const cap = r.pick(['how much water a jug can hold', 'how much a bath can hold', 'how much petrol a fuel tank can hold']);
      const volFirst = r.chance(0.5);
      return { calc: false, parts: [
        { q: 'Capacity or volume?  (i) ' + (volFirst ? vol : cap) + '   (ii) ' + (volFirst ? cap : vol), a: volFirst ? '(i) volume  (ii) capacity' : '(i) capacity  (ii) volume', w: ['Volume is the space an object takes up; capacity is how much a container holds'] },
        r.chance(0.5) ? { q: 'Write ' + N(L) + ' litres in ml.', a: N(L * 1000) + ' ml', w: [N(L) + ' × 1000'] } : { q: 'Write ' + M + ' ml in litres.', a: N(M / 1000) + ' litres', w: [M + ' ÷ 1000'] },
        { q: 'How many cm^3 are there in ' + K + ' litres?', a: N(K * 1000) + C3, w: [K + ' × 1000 = ' + K * 1000 + ' ml, and 1 ml = 1 cm^3'] },
      ] };
    },
    core: (r) => {
      const m = r.int(5, 45) / 10, B = r.pick([1, 1.5, 2, 2.5, 3]), G = r.pick([150, 200, 250, 300, 400]);
      const cnt = Math.floor(B * 1000 / G), V = r.int(3, 19) * 100;
      return { calc: false, parts: [
        { q: 'Write ' + N(m) + ' m^3 in litres.', a: N(m * 1000) + ' litres', w: ['1 m^3 = 1000 litres', N(m) + ' × 1000 = ' + N(m * 1000)] },
        { q: 'A bottle holds ' + N(B) + ' litres. How many ' + G + ' ml glasses can be filled completely from it?', a: String(cnt), w: [N(B) + ' litres = ' + B * 1000 + ' ml', B * 1000 + ' ÷ ' + G + ' = ' + cut(B * 1000, G) + (B * 1000 % G ? ', so ' + cnt + ' full glasses' : '')] },
        { q: 'A box has a volume of ' + V + ' cm^3. Write this in litres.', a: N(V / 1000) + ' litres', w: [V + ' cm^3 = ' + V + ' ml', V + ' ÷ 1000 = ' + N(V / 1000)] },
      ] };
    },
    extend: (r) => {
      const s = r.pick([20, 25, 50]), G = r.pick([330, 500, 750, 1500]);
      const V = s ** 3, cnt = Math.floor(V / G), left = V - cnt * G;
      return { q: 'A cube-shaped tank has inside edges of ' + s + ' cm. It is full of water.', calc: true, parts: [
        { q: 'How many litres of water does it hold?', a: N(V / 1000) + ' litres', w: [s + ' × ' + s + ' × ' + s + ' = ' + N(V) + ' cm^3', N(V) + ' ÷ 1000 = ' + N(V / 1000) + ' litres'] },
        { q: 'It is poured into ' + G + ' ml bottles. How many bottles are filled, and how much is left?', a: cnt + ' bottles, ' + N(left) + ' ml left over', w: [N(V) + ' ÷ ' + G + ' = ' + cut(V, G), cnt + ' × ' + G + ' = ' + N(cnt * G), N(V) + ' − ' + N(cnt * G) + ' = ' + N(left) + ' ml'] },
        { q: 'How many tanks of water would fill 1 m^3?', a: String(1000000 / V), w: ['1 m^3 = 1 000 000 cm^3', '1 000 000 ÷ ' + N(V) + ' = ' + 1000000 / V] },
      ] };
    },
  });

  /* ---------- 7.07.06 ---------- */
  topic('7.07.06', {
    title: 'Capacity and partly filled tanks',
    notes: [
      'Capacity uses the **internal** (inside) measurements: length × width × height.',
      'Partly full: volume of liquid = length × width × **depth of liquid**.',
      'Working backwards: depth = volume ÷ (length × width). Then 1000 cm^3 = 1 litre.',
    ],
    example: {
      q: 'A tank is 50 cm by 40 cm by 30 cm inside. It is filled to {2|3} of its height. How many litres of water are in it?',
      diagram: { h: 22, draw: (d) => cuboid(d, 50, 40, 30, ['50 cm', '40 cm', '30 cm'], { x: 14, y: 0, maxW: 26, maxH: 12, maxDep: 8, water: 2 / 3 }) },
      steps: ['Depth = {2|3} × 30 = 20 cm', '50 × 40 × 20 = 40 000 cm^3 = 40 litres'],
      a: '40 litres',
    },
    tips: ['Use the depth of the water, not the height of the tank.', 'Take wall thickness off **both** sides: 12 cm outside with 1 cm walls is 10 cm inside.'],
    support: (r) => {
      const L = r.pick([20, 30, 40, 50, 60]), W = r.pick([10, 15, 20, 25, 30]), H = r.int(2, 8) * 5, V = L * W * H;
      return {
        q: 'A fish tank measures ' + L + ' cm by ' + W + ' cm by ' + H + ' cm inside. How many litres of water does it hold when it is full?', calc: true,
        diagram: { w: 60, h: 34, draw: (d) => cuboid(d, L, W, H, [L + ' cm', W + ' cm', H + ' cm']) },
        a: N(V / 1000) + ' litres', w: [L + ' × ' + W + ' × ' + H + ' = ' + N(V) + ' cm^3', N(V) + ' ÷ 1000 = ' + N(V / 1000) + ' litres'],
      };
    },
    core: (r) => {
      const L = r.pick([40, 50, 60, 80]), W = r.pick([20, 25, 30, 40]), H = r.int(6, 10) * 5, dep = r.int(3, H / 5 - 2) * 5;
      const V = L * W * dep, E = L * W * (H - dep);
      return {
        q: 'A tank measures ' + L + ' cm by ' + W + ' cm by ' + H + ' cm inside. The water in it is ' + dep + ' cm deep.', calc: true,
        diagram: { w: 60, h: 34, draw: (d) => cuboid(d, L, W, H, [L + ' cm', W + ' cm', H + ' cm'], { water: dep / H }) },
        parts: [
          { q: 'How many litres of water are in the tank?', a: N(V / 1000) + ' litres', w: [L + ' × ' + W + ' × ' + dep + ' = ' + N(V) + ' cm^3', N(V) + ' ÷ 1000 = ' + N(V / 1000)] },
          { q: 'How many more litres are needed to fill it?', a: N(E / 1000) + ' litres', w: ['Empty space is ' + H + ' − ' + dep + ' = ' + (H - dep) + ' cm deep', L + ' × ' + W + ' × ' + (H - dep) + ' = ' + N(E) + ' cm^3 = ' + N(E / 1000) + ' litres'] },
        ],
      };
    },
    extend: (r) => {
      const L = r.pick([30, 40, 50, 60]), W = r.pick([20, 25, 30]), dep = r.int(6, 24), V = L * W * dep;
      const t = r.pick([1, 2]), X = r.int(8, 15) + 2 * t, Y = r.int(6, 12) + 2 * t, Z = r.int(5, 10) + 2 * t;
      const ci = (X - 2 * t) * (Y - 2 * t) * (Z - 2 * t);
      return { calc: true, parts: [
        { q: N(V / 1000) + ' litres of water is poured into an empty tank. The inside of its base is ' + L + ' cm by ' + W + ' cm. How deep is the water?', a: dep + ' cm', w: [N(V / 1000) + ' litres = ' + N(V) + ' cm^3', 'Base area = ' + L + ' × ' + W + ' = ' + L * W + ' cm^2', N(V) + ' ÷ ' + L * W + ' = ' + dep] },
        { q: 'A closed box measures ' + X + ' cm by ' + Y + ' cm by ' + Z + ' cm on the outside. Its walls are ' + t + ' cm thick. Work out its capacity in ml.', a: N(ci) + ' ml', w: ['Inside: ' + (X - 2 * t) + ' cm by ' + (Y - 2 * t) + ' cm by ' + (Z - 2 * t) + ' cm (take ' + t + ' cm off each side)', (X - 2 * t) + ' × ' + (Y - 2 * t) + ' × ' + (Z - 2 * t) + ' = ' + N(ci) + ' cm^3 = ' + N(ci) + ' ml'] },
      ] };
    },
  });

  /* ---------- 7.07.07 ---------- */
  const TRIPLES = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 6, 10], [4, 3, 5]];
  topic('7.07.07', {
    title: 'Volume of a prism',
    notes: [
      'A **prism** has the same cross-section all the way along its length.',
      'Volume of a prism = area of cross-section × length.',
      'A cuboid is a prism: V = l × w × h.',
      'Find the area of the cross-section first, then multiply. Volume is in cm^3.',
    ],
    example: {
      q: 'Find the volume of the triangular prism.',
      diagram: { h: 28, draw: (d) => triPrism(d, 6, 4, null, 10, { H: 28 }) },
      steps: ['Cross-section is a triangle: {1|2} × 6 × 4 = 12 cm^2', 'Volume = 12 × 10 = 120'],
      a: '120 cm^3',
    },
    tips: ['The cross-section is the face that is the same all along. It is not always the face the prism stands on.', 'Do not forget the {1|2} when the cross-section is a triangle.'],
    support: (r) => {
      const l = r.int(3, 12), w = r.int(2, 8), h = r.int(2, 9), A = r.int(5, 40), L = r.int(3, 15);
      const yes = r.shuffle(['cuboid', 'triangular prism', 'cylinder', 'hexagonal prism']).slice(0, 2), no = r.shuffle(['cone', 'sphere', 'square-based pyramid']).slice(0, 2), mix = r.shuffle(yes.concat(no));
      return { calc: false,
        diagram: { w: 60, h: 34, draw: (d) => cuboid(d, l, w, h, [l + ' cm', w + ' cm', h + ' cm']) },
        parts: [
          { q: 'Work out the volume of the cuboid.', a: l * w * h + C3, w: [l + ' × ' + w + ' × ' + h + ' = ' + l * w * h] },
          r.chance(0.5) ? { q: 'A prism has a cross-section of area ' + A + ' cm^2 and a length of ' + L + ' cm. Work out its volume.', a: A * L + C3, w: [A + ' × ' + L + ' = ' + A * L] }
          : { q: 'Which of these solids are prisms?  ' + mix.join(', '), a: mix.filter((m) => yes.includes(m)).join(' and '), w: ['A prism has the same cross-section all the way along' + (yes.includes('cylinder') ? ' (for a cylinder it is a circle)' : '')] },
        ],
      };
    },
    core: (r) => {
      const [b, t, c] = r.pick(TRIPLES), L = r.int(4, 20), A = b * t / 2;
      return {
        q: 'The prism has a right-angled triangle as its cross-section. Work out the volume of the prism.', calc: false,
        diagram: { w: 60, h: 38, draw: (d) => triPrism(d, b, t, c, L) },
        a: A * L + C3, w: ['Cross-section = {1|2} × ' + b + ' × ' + t + ' = ' + A + ' cm^2 (not the ' + c + ' cm side)', A + ' × ' + L + ' = ' + A * L],
      };
    },
    extend: (r) => {
      const a = r.int(3, 8), b = a + r.int(2, 6), h = r.int(2, 6) * 2, L = r.int(5, 15), A = (a + b) * h / 2;
      const L2 = r.not(5, 20, [L]), V2 = A * L2;
      return {
        q: 'The prism has a trapezium as its cross-section.', calc: true,
        diagram: { w: 60, h: 36, draw: (d) => {
          const x = 8, y = 14, bw = 30, aw = 18, hh = 18;
          prism(d, [[x, y + hh], [x + bw, y + hh], [x + (bw + aw) / 2, y], [x + (bw - aw) / 2, y]], [14, -10], FILL);
          d.line(x + (bw - aw) / 2, y, x + (bw - aw) / 2, y + hh, { dash: true, w: 0.25 });
          labBox(d, a + ' cm', x + bw / 2, y + 2.6, FILL); lab(d, b + ' cm', x + bw / 2, y + hh + 3); labBox(d, h + ' cm', x + (bw - aw) / 2 + 1, y + hh / 2 + 2, FILL, { align: 'left' });
          lab(d, L + ' cm', x + bw + 8.5, y + hh - 3.5, { align: 'left' });
        } },
        parts: [
          { q: 'Work out the volume of the prism.', a: N(A * L) + C3, w: ['Cross-section = {1|2}(' + a + ' + ' + b + ') × ' + h + ' = ' + N(A) + ' cm^2', N(A) + ' × ' + L + ' = ' + N(A * L)] },
          { q: 'Another prism has the same cross-section and a volume of ' + N(V2) + ' cm^3. How long is it?', a: L2 + ' cm', w: ['length = volume ÷ area of cross-section', N(V2) + ' ÷ ' + N(A) + ' = ' + L2] },
        ],
      };
    },
  });

  /* ---------- 7.07.08 ---------- */
  topic('7.07.08', {
    title: 'Surface area of prisms',
    notes: [
      'Surface area = the total area of **all** the faces. It is measured in cm^2.',
      'A cuboid has 6 faces in 3 matching pairs: SA = 2(lw + lh + wh).',
      'A triangular prism has 2 triangles and 3 rectangles.',
      'Sketch the net if it helps you see every face.',
    ],
    example: {
      q: 'Find the surface area of a cuboid 6 cm by 4 cm by 3 cm.',
      steps: ['Front and back: 6 × 3 = 18, two of them', 'Top and bottom: 6 × 4 = 24, two of them', 'Two sides: 4 × 3 = 12, two of them', '2 × (18 + 24 + 12) = 2 × 54 = 108'],
      a: '108 cm^2',
    },
    tips: ['Count the faces: a cuboid has 6 and a triangular prism has 5.', 'The three rectangles of a triangular prism are all as long as the prism. Their widths are the three sides of the triangle.'],
    support: (r) => {
      const l = r.int(3, 10), w = r.int(2, 7), h = r.int(2, 8);
      return { q: 'The cuboid is ' + l + ' cm long, ' + w + ' cm wide and ' + h + ' cm high.', calc: false,
        diagram: { w: 60, h: 34, draw: (d) => cuboid(d, l, w, h, [l + ' cm', w + ' cm', h + ' cm']) },
        parts: [
          { q: 'Work out the area of the front, the top and the side.', a: 'front ' + l * h + ' cm^2, top ' + l * w + ' cm^2, side ' + w * h + ' cm^2', w: [l + ' × ' + h + ',   ' + l + ' × ' + w + ',   ' + w + ' × ' + h] },
          { q: 'Work out the total surface area of the cuboid.', a: 2 * (l * h + l * w + w * h) + C2, w: ['2 × (' + l * h + ' + ' + l * w + ' + ' + w * h + ') = ' + 2 * (l * h + l * w + w * h)] },
        ],
      };
    },
    core: (r) => {
      const [b, t, c] = r.pick(TRIPLES), L = r.int(4, 15), A = b * t / 2, S = 2 * A + (b + t + c) * L;
      return {
        q: 'The prism has a right-angled triangle as its cross-section. Work out its surface area.', calc: false,
        diagram: { w: 60, h: 38, draw: (d) => triPrism(d, b, t, c, L) },
        a: S + C2, w: ['Two triangles: 2 × {1|2} × ' + b + ' × ' + t + ' = ' + 2 * A, 'Three rectangles: (' + b + ' + ' + t + ' + ' + c + ') × ' + L + ' = ' + (b + t + c) * L, 2 * A + ' + ' + (b + t + c) * L + ' = ' + S],
      };
    },
    extend: (r) => {
      const s = r.int(2, 9), l = r.int(4, 10), w = r.int(2, 6), h = r.int(2, 9), S = 2 * (l * w + l * h + w * h);
      return { calc: true, parts: [
        { q: 'A cube has a surface area of ' + 6 * s * s + ' cm^2. Work out its volume.', a: s ** 3 + C3, w: ['One face: ' + 6 * s * s + ' ÷ 6 = ' + s * s + ' cm^2', 'Edge = √' + s * s + ' = ' + s + ' cm', s + ' × ' + s + ' × ' + s + ' = ' + s ** 3] },
        { q: 'A cuboid is ' + l + ' cm long and ' + w + ' cm wide. Its surface area is ' + S + ' cm^2. Work out its height.', a: h + ' cm', w: ['Top and bottom: 2 × ' + l + ' × ' + w + ' = ' + 2 * l * w, 'The four sides: ' + S + ' − ' + 2 * l * w + ' = ' + (S - 2 * l * w), 'Their total width is ' + l + ' + ' + w + ' + ' + l + ' + ' + w + ' = ' + 2 * (l + w) + ', so h = ' + (S - 2 * l * w) + ' ÷ ' + 2 * (l + w) + ' = ' + h] },
      ] };
    },
  });

  /* ---------- 7.07.09 ---------- */
  topic('7.07.09', {
    title: 'Volume of a cylinder',
    notes: [
      'A cylinder is a prism with a circular cross-section.',
      'Volume = area of circle × height:  V = πr^2h.',
      'Use the **radius**. If you are given the diameter, halve it first.',
      'Use π = 3.14 unless told otherwise. 1 cm^3 = 1 ml.',
    ],
    example: {
      q: 'A cylindrical vase has radius 3 cm and height 10 cm. Find its volume and its capacity in ml. Use π = 3.14.',
      steps: ['V = πr^2h', 'V = 3.14 × 3^2 × 10 = 3.14 × 9 × 10', 'V = 282.6 cm^3, and 1 cm^3 = 1 ml'],
      a: '282.6 cm^3, so it holds 282.6 ml',
    },
    tips: ['Square only the radius: 3.14 × 3^2 × 10, not (3.14 × 3)^2 × 10.', 'Check whether you were given the radius or the diameter.'],
    support: (r) => {
      const rad = r.int(2, 9), h = r.int(3, 20), V = 3.14 * rad * rad * h;
      return {
        q: 'A cylinder has radius ' + rad + ' cm and height ' + h + ' cm. Work out its volume. Use π = 3.14.', calc: true,
        diagram: { w: 40, h: 36, draw: (d) => cylinder(d, 17, 8, 11, 3.5, 24, rad + ' cm', h + ' cm') },
        a: N(V) + C3, w: ['V = 3.14 × ' + rad + '^2 × ' + h, '= 3.14 × ' + rad * rad + ' × ' + h + ' = ' + N(V)],
      };
    },
    core: (r) => {
      const rad = r.int(2, 8), D = 2 * rad, h = r.int(5, 20), V = 3.14 * rad * rad * h;
      return {
        q: 'A tin is a cylinder with diameter ' + D + ' cm and height ' + h + ' cm. Use π = 3.14.', calc: true,
        diagram: { w: 40, h: 36, draw: (d) => { cylinder(d, 17, 8, 11, 3.5, 24, null, h + ' cm'); d.line(6, 8, 28, 8); lab(d, D + ' cm', 17, 2.6); } },
        parts: [
          { q: 'Work out the volume of the tin.', a: N(V) + C3, w: ['r = ' + D + ' ÷ 2 = ' + rad + ' cm', 'V = 3.14 × ' + rad + '^2 × ' + h + ' = ' + N(V)] },
          { q: 'How many litres does the tin hold? Give your answer to 2 decimal places.', a: F.round(V / 1000 + 1e-9, 2).toFixed(2) + ' litres', w: [N(V) + ' cm^3 = ' + N(V) + ' ml', N(V) + ' ÷ 1000 = ' + F.n(F.round(V / 1000, 6)) + ' = ' + F.round(V / 1000 + 1e-9, 2).toFixed(2) + ' (2 d.p.)'] },
        ],
      };
    },
    extend: (r) => {
      const rad = r.int(2, 6), h = r.int(4, 15), V = 3.14 * rad * rad * h;
      const gr = r.pick([3, 4]), gh = r.int(8, 12), Jl = r.pick([1.5, 2, 2.5, 3]);
      const gv100 = 314 * gr * gr * gh, j100 = Jl * 100000, cnt = Math.floor(j100 / gv100);
      return { calc: true, parts: [
        { q: 'A cylinder has radius ' + rad + ' cm and volume ' + N(V) + ' cm^3. Work out its height. Use π = 3.14.', a: h + ' cm', w: ['Area of circle = 3.14 × ' + rad + '^2 = ' + N(3.14 * rad * rad) + ' cm^2', 'h = ' + N(V) + ' ÷ ' + N(3.14 * rad * rad) + ' = ' + h] },
        { q: 'A glass is a cylinder with radius ' + gr + ' cm and height ' + gh + ' cm. How many glasses can be filled completely from a ' + N(Jl) + ' litre jug? Use π = 3.14.', a: cnt + ' glasses', w: ['Glass: 3.14 × ' + gr + '^2 × ' + gh + ' = ' + N(gv100 / 100) + ' ml', N(Jl) + ' litres = ' + N(Jl * 1000) + ' ml', N(Jl * 1000) + ' ÷ ' + N(gv100 / 100) + ' = ' + cut(j100, gv100) + ', so ' + cnt] },
      ] };
    },
  });

  /* ---------- 7.07.10 ---------- */
  topic('7.07.10', {
    title: 'Surface area of a cylinder',
    notes: [
      'Unroll the curved surface and it makes a rectangle: circumference (2πr) wide and h tall.',
      'Curved surface area = 2πrh.',
      'Total surface area (closed) = 2πrh + 2πr^2: the curved part plus **two** circular ends.',
      'Use π = 3.14 unless you are told to leave π in your answer.',
    ],
    example: {
      q: 'A cylinder has radius 4 cm and height 10 cm. Find its total surface area. Use π = 3.14.',
      diagram: { h: 26, draw: (d) => cylinder(d, 22, 6.5, 9, 2.8, 15, '4 cm', '10 cm') },
      steps: ['Curved: 2 × 3.14 × 4 × 10 = 251.2', 'Two ends: 2 × 3.14 × 4^2 = 100.48', 'Total = 251.2 + 100.48 = 351.68'],
      a: '351.68 cm^2',
    },
    tips: ['Use the radius, not the diameter, and remember **both** circular ends.', 'An open tin (no lid) has only one circular end.'],
    support: (r) => {
      const rad = r.int(2, 8), h = r.int(4, 15), Cs = 6.28 * rad * h;
      return {
        q: 'A tin has radius ' + rad + ' cm and height ' + h + ' cm. A label covers its curved surface. Work out the area of the label. Use π = 3.14.', calc: true,
        diagram: { w: 40, h: 36, draw: (d) => cylinder(d, 17, 8, 11, 3.5, 24, rad + ' cm', h + ' cm') },
        a: N(Cs) + C2, w: ['Curved surface = 2πrh', '2 × 3.14 × ' + rad + ' × ' + h + ' = ' + N(Cs)],
      };
    },
    core: (r) => {
      const rad = r.int(2, 7), D = 2 * rad, h = r.int(4, 15), Cs = 6.28 * rad * h, E = 6.28 * rad * rad;
      return {
        q: 'A closed cylinder has diameter ' + D + ' cm and height ' + h + ' cm. Work out its total surface area. Use π = 3.14.', calc: true,
        diagram: { w: 40, h: 36, draw: (d) => { cylinder(d, 17, 8, 11, 3.5, 24, null, h + ' cm'); d.line(6, 8, 28, 8); lab(d, D + ' cm', 17, 2.6); } },
        a: N(Cs + E) + C2, w: ['r = ' + rad + ' cm', 'Curved: 2 × 3.14 × ' + rad + ' × ' + h + ' = ' + N(Cs), 'Two ends: 2 × 3.14 × ' + rad + '^2 = ' + N(E), N(Cs) + ' + ' + N(E) + ' = ' + N(Cs + E)],
      };
    },
    extend: (r) => {
      const rad = r.int(2, 6), h = r.int(3, 10), cur = 2 * rad * h, ends = 2 * rad * rad;
      const r2 = r.int(2, 6), h2 = r.int(3, 12), K = 2 * r2 * h2;
      return { calc: true, parts: [
        { q: 'A closed cylinder has radius ' + rad + ' cm and height ' + h + ' cm. Work out its total surface area. Leave π in your answer.', a: (cur + ends) + 'π cm^2', w: ['Curved: 2 × π × ' + rad + ' × ' + h + ' = ' + cur + 'π', 'Two ends: 2 × π × ' + rad + '^2 = ' + ends + 'π', cur + 'π + ' + ends + 'π = ' + (cur + ends) + 'π'] },
        { q: 'Another cylinder has radius ' + r2 + ' cm. Its curved surface area is ' + K + 'π cm^2. Work out its height.', a: h2 + ' cm', w: ['2 × π × ' + r2 + ' × h = ' + K + 'π', 2 * r2 + 'h = ' + K, 'h = ' + K + ' ÷ ' + 2 * r2 + ' = ' + h2] },
      ] };
    },
  });
})();
