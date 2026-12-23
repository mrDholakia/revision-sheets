/* Quick test and Spot the mistake · Year 7 · Unit 7.07 Volume and Surface Area */
(function () {
  const { play, maybe, fmt: F } = RS;
  // School method: use π = 3.14 unless told to leave π in the answer. Questions with 3.14 need a calculator; the others do not.
  const N = (v) => F.n(F.round(v, 4), { sep: Math.abs(v) >= 10000 });
  const C2 = ' cm^2', C3 = ' cm^3';
  const FILL = [226, 235, 250], WATER = [196, 222, 245], DARK = [150, 160, 175];
  const lab = (d, s, x, y, o = {}) => d.text(s, x, y, Object.assign({ size: 9 }, o));
  /** label on a knock-out box of colour bg, so dashed hidden edges behind it stop short of the text */
  const labBox = (d, s, x, y, bg, o = {}) => {
    const size = o.size || 9, w = String(s).length * size * 0.19 + 0.8, h = size * 0.4;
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
    if (rLab) { d.line(cx, top, cx + rx, top); lab(d, rLab, cx + rx / 2, top - ry - 2.4, { size: 9 }); } // above the top ellipse, clear of its outline
    if (hLab) lab(d, hLab, cx + rx + 1.5, top + H / 2, { align: 'left' });
  }

  const sectorPts = (cx, cy, R, a0, a1) => [[cx, cy]].concat(ell(cx, cy, R, R, a0, a1, Math.max(6, Math.round((a1 - a0) / 6))));

  /** Sector with its angle and radius labelled, fitted into a w × h box (first edge points east). */
  function sector(d, ang, rLab, w, h) {
    let cx, cy, R;
    if (ang <= 90) { R = Math.min(w - 10, h - 6); cx = 4; cy = h - 4; }
    else if (ang <= 180) { R = Math.min((w - 6) / 2, h - 6); cx = w / 2; cy = h - 4; }
    else { R = Math.min(w / 2 - 4, (h - 6) / 2); cx = w / 2; cy = h / 2 - 1; }
    const da = ang % 90 === 0 ? ang : ang + (ang < 60 ? 7 : -7); // drawn a few degrees out, so that "Not drawn accurately" is true
    d.poly(sectorPts(cx, cy, R, 0, da), { fill: FILL });
    if (ang === 90) d.rightAngle(cx, cy, 0, 90, 2.5);
    else if (ang !== 180) {
      d.arc(cx, cy, 3, 0, da);
      const m = (da / 2) * Math.PI / 180, dist = clamp(3.4 / Math.sin(Math.min(m, 1.2)), 7, 13);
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
    if (c) { const ln = Math.hypot(bw, th); labBox(d, c + ' cm', x + bw * 0.42 + 3 * th / ln, y + th * 0.42 - 3 * bw / ln, [255, 255, 255], { align: 'left' }); }
    lab(d, L + ' cm', x + bw + off[0] / 2 + 1.5, yb + off[1] / 2 + 1.5, { align: 'left' });
  }

  /** L-shape: total width W, total height H, top width t, right height s. */
  function lShape(d, W, H, t, s, o = {}) {
    const [gW, gH, gt, gs] = o.shape || [W, H, t, s]; // o.shape: draw these proportions, whatever the labels say
    const k = Math.min(40 / gW, (o.maxH || 28) / gH), x0 = o.x || 12, y0 = (o.y || 3) + gH * k;
    const P = (x, y) => [x0 + x * k, y0 - y * k];
    d.poly([P(0, 0), P(gW, 0), P(gW, gs), P(gt, gs), P(gt, gH), P(0, gH)], { fill: FILL });
    lab(d, W + ' cm', x0 + gW * k / 2, y0 + 3);
    lab(d, H + ' cm', x0 - 1.2, y0 - gH * k / 2, { align: 'right' });
    lab(d, t + ' cm', x0 + gt * k / 2, y0 - gH * k - 2.6);
    lab(d, s + ' cm', x0 + gW * k + 1.2, y0 - gs * k / 2, { align: 'left' });
  }

  /* ---------- helpers for the games ---------- */
  const P = (k) => (k === 1 ? 'π' : N(k) + 'π');
  const raw = (a, b) => '{' + a + '|' + b + '}';
  /** a labelled picture with a note under it, because the drawings are not to scale */
  const pic = (w, h, draw, alt) => ({ w, h: h + 5, alt, draw: (d) => { draw(d); lab(d, 'Not drawn accurately', w / 2, h + 3.4, { size: 7.5, color: [90, 100, 115] }); } });
  const box = (l, w, h, o) => pic(60, 36, (d) => cuboid(d, l, w, h, [l + ' cm', w + ' cm', h + ' cm'], Object.assign({ x: 14 }, o)), `cuboid ${l} cm long, ${w} cm wide and ${h} cm high`);
  const circle = (label, dia) => pic(40, 34, (d) => {
    d.circle(20, 17, 15, { fill: FILL }); d.circle(20, 17, 0.5, { fill: [20, 24, 33] });
    d.line(dia ? 5 : 20, 17, 35, 17); lab(d, label, dia ? 20 : 27.5, 14);
  }, `circle with its ${dia ? 'diameter' : 'radius'} marked ${label}`);
  const can = (r, h, dia) => pic(44, 36, (d) => {
    if (dia) { cylinder(d, 19, 8, 11, 3.5, 24, null, h + ' cm'); d.line(8, 8, 30, 8); lab(d, 2 * r + ' cm', 19, 2); } else cylinder(d, 19, 8, 11, 3.5, 24, r + ' cm', h + ' cm');
  }, `cylinder with ${dia ? 'diameter ' + 2 * r : 'radius ' + r} cm and height ${h} cm`);
  /** L-shape with labels; hide the missing sides unless o.x is 'across' or 'down' (marked x) */
  const ell2 = (W, H, t, s, x) => pic(64, 38, (d) => {
    const shape = x ? [12, 9, 5, 4] : [W, H, t, s], [gW, gH, gt, gs] = shape; // with x marked, the same shape every time: x cannot be measured by eye
    lShape(d, W, H, t, s, { x: 13, y: 5, maxH: 26, shape });
    const k = Math.min(40 / gW, 26 / gH), x0 = 13, y0 = 5 + gH * k;
    if (x === 'across') lab(d, 'x', x0 + ((gW + gt) / 2) * k, y0 - gs * k - 2.4, { bold: true });
    if (x === 'down') lab(d, 'x', x0 + gt * k + 1.5, y0 - ((gH + gs) / 2) * k, { align: 'left', bold: true });
  }, `L-shape ${W} cm along the bottom, ${H} cm up the left side, ${t} cm along the top and ${s} cm up the right side`);
  const prismPic = (b, t, c, L) => pic(62, 38, (d) => triPrism(d, b, t, c, L), `triangular prism. The triangle has a right angle between sides of ${b} cm and ${t} cm, and its longest side is ${c} cm. The prism is ${L} cm long`);
  const trapPrism = (a, b, h, L) => pic(62, 36, (d) => {
    const x = 6, y = 14, bw = 34, aw = 20, hh = 18;
    prism(d, [[x, y + hh], [x + bw, y + hh], [x + (bw + aw) / 2, y], [x + (bw - aw) / 2, y]], [14, -10], FILL);
    d.line(x + (bw - aw) / 2, y, x + (bw - aw) / 2, y + hh, { dash: true, w: 0.25 }); d.rightAngle(x + (bw - aw) / 2, y + hh, 0, 90, 2);
    labBox(d, a + ' cm', x + bw / 2, y + 2.8, FILL); lab(d, b + ' cm', x + bw / 2, y + hh + 3); labBox(d, h + ' cm', x + (bw - aw) / 2 + 1.2, y + hh / 2 + 2, FILL, { align: 'left' });
    lab(d, L + ' cm', x + bw + 8.5, y + hh - 3.5, { align: 'left' });
  }, `prism with a trapezium at the front. The parallel sides are ${a} cm and ${b} cm, the height is ${h} cm and the prism is ${L} cm long`);
  const rectSemi = (L, w) => pic(62, 28, (d) => {
    const x = 12, y = 2, lw = 30, hh = 20;
    d.poly([[x + lw, y]].concat(ell(x + lw, y + hh / 2, hh / 2, hh / 2, 90, -90, 24)).concat([[x, y + hh], [x, y]]), { fill: FILL });
    d.line(x + lw, y, x + lw, y + hh, { dash: true, w: 0.25 });
    lab(d, L + ' cm', x + lw / 2, y + hh + 3.2); lab(d, w + ' cm', x - 1.2, y + hh / 2, { align: 'right' });
  }, `rectangle ${L} cm by ${w} cm with a semicircle on one of the ${w} cm sides`);
  const house = (w, h, t, sl) => pic(52, 38, (d) => {
    const x = 12, y = 2, W = 28, T = 13, Hh = 18;
    d.poly([[x, y + T], [x + W / 2, y], [x + W, y + T], [x + W, y + T + Hh], [x, y + T + Hh]], { fill: FILL });
    d.line(x, y + T, x + W, y + T, { dash: true, w: 0.25 }); d.line(x + W / 2, y, x + W / 2, y + T, { dash: true, w: 0.25 });
    lab(d, t + ' cm', x + W / 2 - 0.7, y + T * 0.77, { align: 'right', size: 8 }); lab(d, sl + ' cm', x + W * 0.75 + 2, y + T / 2 - 1.5, { align: 'left' });
    lab(d, w + ' cm', x + W / 2, y + T + Hh + 3.2); lab(d, h + ' cm', x - 1.2, y + T + Hh / 2, { align: 'right' });
  }, `rectangle ${w} cm by ${h} cm with a triangle on top. The triangle is ${t} cm high and its two slanting sides are ${sl} cm`);
  const slice = (ang, label) => pic(46, 36, (d) => sector(d, ang, label, 46, 34), `sector of a circle with angle ${ang}° and ${ang === 180 ? 'diameter' : 'radius'} ${label}`);
  const triangle = (b, h, s) => pic(50, 27, (d) => {
    d.poly([[8, 23], [40, 23], [21, 3]], { fill: FILL }); d.line(21, 3, 21, 23, { dash: true }); d.rightAngle(21, 23, 0, 90, 2);
    lab(d, b + ' cm', 24, 26.2); lab(d, h + ' cm', 22, 16, { align: 'left' }); lab(d, s + ' cm', 13, 11, { align: 'right' });
  }, `triangle with base ${b} cm, perpendicular height ${h} cm and a slanting side of ${s} cm`);
  const para = (b, h, s) => pic(58, 27, (d) => {
    d.poly([[10, 23], [40, 23], [48, 4], [18, 4]], { fill: FILL }); d.line(24, 4, 24, 23, { dash: true }); d.rightAngle(24, 23, 0, 90, 2);
    lab(d, b + ' cm', 25, 26.2); lab(d, h + ' cm', 25.2, 13, { align: 'left' }); lab(d, s + ' cm', 12.4, 12, { align: 'right' });
  }, `parallelogram with base ${b} cm, perpendicular height ${h} cm and a slanting side of ${s} cm`);
  const trap = (a, b, h, sl) => pic(62, 28, (d) => {
    d.poly([[11, 23], [51, 23], [41, 6], [21, 6]], { fill: FILL }); d.line(21, 6, 21, 23, { dash: true }); d.rightAngle(21, 23, 0, 90, 2);
    lab(d, a + ' cm', 31, 3); lab(d, b + ' cm', 31, 26.2); lab(d, h + ' cm', 22.2, 14, { align: 'left' }); lab(d, sl + ' cm', 14.5, 13, { align: 'right' }); lab(d, sl + ' cm', 47.5, 13, { align: 'left' });
  }, `trapezium with parallel sides ${a} cm and ${b} cm, perpendicular height ${h} cm and slanting sides of ${sl} cm`);
  const PI = 'Leave π in your answer.', APX = 'Use π = 3.14.';

  /* ---------- 7.07.01 Area and perimeter of 2D shapes ---------- */
  const trapNums = (r) => { const k = r.pick([1, 2]), a = r.int(3, 10), b = a + 6 * k; return { a, b, h: 4 * k, sl: 5 * k }; };
  play('7.07.01', {
    quick: {
      'triangle-area': (r) => {
        const b = 2 * r.int(3, 7), h = r.int(4, 10), s = h + r.int(1, 2), A = (b * h) / 2;
        return { q: 'What is the area of the triangle?', a: A + C2, diagram: triangle(b, h, s),
          x: [['forgot-to-halve', b * h + C2, 'This is base × height. A triangle is half of that.'], ['used-slanting-side', (b * s) / 2 + C2, `This uses the slanting side, ${s} cm. Use the perpendicular height, ${h} cm.`]],
          why: `{1|2} × ${b} × ${h} = ${A}, so the area is ${A}${C2}.` };
      },
      'parallelogram-area': (r) => {
        const b = 2 * r.int(3, 6), h = r.int(4, 9), s = h + r.int(1, 2); if (b === s) return null;
        return { q: 'What is the area of the parallelogram?', a: b * h + C2, diagram: para(b, h, s),
          x: [['used-slanting-side', b * s + C2, `This uses the slanting side, ${s} cm. Use the perpendicular height, ${h} cm.`], ['halved-like-a-triangle', (b * h) / 2 + C2, 'This is halved. Only a triangle needs {1|2} × base × height.']],
          why: `Base × perpendicular height = ${b} × ${h} = ${b * h}.` };
      },
      'trapezium-area': (r) => {
        const { a, b, h, sl } = trapNums(r), A = ((a + b) * h) / 2, w = (a * h) / 2 + b * h;
        return { q: 'What is the area of the trapezium?', a: A + C2, diagram: trap(a, b, h, sl),
          x: [['forgot-to-halve', (a + b) * h + C2, 'This is (a + b) × h. You still need to halve it.'], ['halved-one-side-only', w + C2, `This halves only the ${a} cm side. Add ${a} + ${b} first, then halve.`]],
          why: `${a} + ${b} = ${a + b}. {1|2} × ${a + b} × ${h} = ${A}.` };
      },
      'circle-area': (r) => {
        const k = r.int(3, 10), dia = r.chance(0.5);
        return { q: `What is the area of the circle?\n${PI}`, a: P(k * k) + C2, diagram: circle((dia ? 2 * k : k) + ' cm', dia),
          x: [['doubled-not-squared', P(2 * k) + C2, `This uses 2 × ${k}. For area, square the radius: ${k} × ${k}.`], dia ? ['used-diameter', P(4 * k * k) + C2, `This uses the diameter, ${2 * k} cm. Halve it to get the radius first.`] : ['did-not-square', P(k) + C2, `This is π × ${k}. For area, square the radius first.`]],
          why: `${dia ? `r = ${2 * k} ÷ 2 = ${k}. ` : ''}A = πr^2 = π × ${k}^2 = ${k * k}π.` };
      },
      'circumference': (r) => {
        const k = r.int(3, 12), dia = r.chance(0.5);
        return { q: `What is the circumference of the circle?\n${PI}`, a: P(2 * k) + ' cm', diagram: circle((dia ? 2 * k : k) + ' cm', dia),
          x: dia ? [['doubled-the-diameter', P(4 * k) + ' cm', `This doubles the diameter. C = πd, and d is already ${2 * k} cm.`], ['used-radius-once', P(k) + ' cm', 'This is π × radius. The circumference is π × diameter.']]
            : [['used-radius-once', P(k) + ' cm', 'This is π × radius. The circumference is π × diameter.'], ['found-area', P(k * k) + ' cm', 'This squares the radius. That is for area.']],
          why: `${dia ? '' : `d = 2 × ${k} = ${2 * k}. `}C = πd = ${2 * k}π.` };
      },
      'height-from-area': (r) => {
        const b = 2 * r.int(3, 9), h = 4 * r.int(1, 3), A = (b * h) / 2;
        return { q: `A triangle has area ${A} cm^2 and base ${b} cm.\nWhat is its perpendicular height?`, a: h + ' cm',
          x: [['forgot-the-half', h / 2 + ' cm', `{1|2} × ${b} × ${h / 2} is only ${A / 2}. Remember the {1|2} in the formula.`], ['halved-instead', h / 4 + ' cm', `This is ${A} ÷ ${b}, then halved. To undo the {1|2}, double instead.`]],
          why: `{1|2} × ${b} = ${b / 2}, and ${b / 2} × height = ${A}. Height = ${A} ÷ ${b / 2} = ${h}.` };
      },
      'perimeter-not-area': (r) => {
        const b = 2 * r.int(4, 7), h = r.int(3, 6), s = h + r.int(1, 2); if (b === s) return null;
        return { q: 'What is the **perimeter** of the parallelogram?', a: 2 * (b + s) + ' cm', diagram: para(b, h, s),
          x: [['used-height', 2 * (b + h) + ' cm', `The ${h} cm line is inside the shape. The outside edge is ${s} cm.`], ['multiplied-the-sides', b * s + ' cm', 'This multiplies two sides. For the perimeter, add all the sides.']],
          why: `Add the four outside edges: ${b} + ${s} + ${b} + ${s} = ${2 * (b + s)}.` };
      },
    },
    spot: {
      'slanting-side': (r) => {
        const b = 2 * r.int(3, 7), h = r.int(4, 9), s = h + r.int(1, 2), A = (b * h) / 2;
        return { q: 'Find the area of the triangle.', diagram: triangle(b, h, s), lines: [maybe(r, 'Area of a triangle = {1|2} × base × height'), [`Perpendicular height = ${s} cm`], `Area = {1|2} × ${b} × ${s}`, `= ${(b * s) / 2} cm^2`], got: (b * s) / 2 + C2, a: A + C2,
          why: `${s} cm is the slanting side. The perpendicular height makes a right angle with the base.`, fix: [`Perpendicular height = ${h} cm`, `Area = {1|2} × ${b} × ${h} = ${A} cm^2`] };
      },
      'trapezium-not-halved': (r) => {
        const { a, b, h, sl } = trapNums(r), A = ((a + b) * h) / 2;
        return { q: 'Find the area of the trapezium.', diagram: trap(a, b, h, sl), lines: [`${a} + ${b} = ${a + b}`, maybe(r, `Perpendicular height = ${h} cm`), [`Area = ${a + b} × ${h}`], `= ${(a + b) * h} cm^2`], got: (a + b) * h + C2, a: A + C2,
          why: 'The {1|2} is missing. Area of a trapezium = {1|2}(a + b)h.', fix: [`Area = {1|2} × ${a + b} × ${h}`, `= ${A} cm^2`] };
      },
      'parallelogram-halved': (r) => {
        const b = 2 * r.int(3, 7), h = r.int(4, 9), s = h + r.int(1, 2);
        return { q: 'Find the area of the parallelogram.', diagram: para(b, h, s), lines: [[`Area = {1|2} × base × height`], maybe(r, `{1|2} × ${b} = ${b / 2}`), `${b / 2} × ${h} = ${(b * h) / 2}`, `Area = ${(b * h) / 2} cm^2`], got: (b * h) / 2 + C2, a: b * h + C2,
          why: 'That is the rule for a triangle. Area of a parallelogram = base × height.', fix: [`Area = base × height = ${b} × ${h}`, `= ${b * h} cm^2`] };
      },
      'diameter-as-radius': (r) => {
        const k = r.int(2, 10), D = 2 * k;
        return { q: `Find the area of the circle. ${PI}`, diagram: circle(D + ' cm', true), lines: [[`r = ${D} cm`], maybe(r, 'A = πr^2'), `A = π × ${D}^2`, `= ${D * D}π cm^2`], got: P(D * D) + C2, a: P(k * k) + C2,
          why: `${D} cm goes all the way across, so it is the diameter.`, fix: [`r = ${D} ÷ 2 = ${k} cm`, `A = π × ${k}^2 = ${k * k}π cm^2`] };
      },
      'doubled-not-squared': (r) => {
        const k = r.int(3, 12);
        return { q: `Find the area of the circle. ${PI}`, diagram: circle(k + ' cm', false), lines: [maybe(r, 'A = πr^2'), `A = π × ${k}^2`, [`${k}^2 = ${2 * k}`], `A = ${2 * k}π cm^2`], got: P(2 * k) + C2, a: P(k * k) + C2,
          why: `${k}^2 means ${k} × ${k}, not ${k} × 2.`, fix: [`${k}^2 = ${k} × ${k} = ${k * k}`, `A = ${k * k}π cm^2`] };
      },
      'circumference-uses-radius': (r) => {
        const k = r.int(2, 12);
        return { q: `Find the circumference of the circle. ${PI}`, diagram: circle(k + ' cm', false), lines: [`Radius = ${k} cm`, [`C = π × ${k}`], `= ${P(k)} cm`], got: P(k) + ' cm', a: P(2 * k) + ' cm',
          why: 'The circumference is π × diameter, not π × radius.', fix: [`Diameter = 2 × ${k} = ${2 * k} cm`, `C = π × ${2 * k} = ${2 * k}π cm`] };
      },
    },
  });

  /* ---------- 7.07.02 Sectors of circles ---------- */
  // angle -> radii that make both the area and the arc a whole number times π
  const SECT = { 30: [6, 12], 45: [4, 8, 12], 60: [6, 12], 90: [4, 6, 8, 10], 120: [3, 6, 9], 135: [4, 8], 150: [6, 12], 240: [3, 6, 9], 270: [2, 4, 6, 8] };
  const sect = (r, no = []) => { const ang = r.pick(Object.keys(SECT).map(Number).filter((a) => !no.includes(a))), rad = r.pick(SECT[ang]); return { ang, rad, f: F.frac(ang, 360), A: (rad * rad * ang) / 360, arc: (2 * rad * ang) / 360 }; };
  play('7.07.02', {
    quick: {
      'fraction-of-circle': (r) => {
        const a = r.pick([30, 40, 45, 50, 60, 72, 80, 90]), hund = F.frac(a, 100);
        return { q: `A sector has an angle of ${a}°.\nWhat fraction of the circle is it?`, a: F.frac(a, 360), diagram: slice(a, ''),
          x: [['out-of-180', F.frac(a, 180), 'This is out of 180. A full circle is 360°.'], ['out-of-100', hund, 'This is out of 100. Angles are not percentages: a full circle is 360°.']],
          why: `A full circle is 360°, so the fraction is ${raw(a, 360)} = ${F.frac(a, 360)}.` };
      },
      'sector-area': (r) => {
        const { ang, rad, f, A, arc } = sect(r); if (rad === 2) return null;
        return { q: `What is the area of the sector?\n${PI}`, a: P(A) + C2, diagram: slice(ang, rad + ' cm'),
          x: [['found-arc-length', P(arc) + C2, `This uses 2 × ${rad}, which gives the arc length. For area, square the radius.`], ['squared-the-diameter', P(4 * A) + C2, `This squares the diameter. Use the radius, ${rad} cm.`]],
          why: `Fraction = ${raw(ang, 360)} = ${f}. Whole circle = ${P(rad * rad)}. ${f} × ${P(rad * rad)} = ${P(A)}.` };
      },
      'arc-length': (r) => {
        const { ang, rad, f, A, arc } = sect(r);
        return { q: `What is the length of the curved edge (the arc)?\n${PI}`, a: P(arc) + ' cm', diagram: slice(ang, rad + ' cm'),
          x: [['used-radius', P(arc / 2) + ' cm', `This uses π × ${rad}. The circumference is π × diameter.`], ['found-area', P(A) + ' cm', 'This squares the radius. That gives the area.']],
          why: `Whole circumference = π × ${2 * rad} = ${P(2 * rad)}. ${f} × ${P(2 * rad)} = ${P(arc)}.` };
      },
      'sector-perimeter': (r) => {
        const { ang, rad, f, arc } = sect(r);
        return { q: `What is the **perimeter** of the sector?\n${PI}`, a: `(${P(arc)} + ${2 * rad}) cm`, diagram: slice(ang, rad + ' cm'),
          x: [['one-radius-only', `(${P(arc)} + ${rad}) cm`, 'This adds only one straight edge. A sector has two.'], ['whole-circumference', `(${P(2 * rad)} + ${2 * rad}) cm`, `This uses the whole circumference. The arc is only ${f} of it.`]],
          why: `Arc = ${f} × π × ${2 * rad} = ${P(arc)}. Then add the two straight edges: ${rad} + ${rad} = ${2 * rad}.` };
      },
      'semicircle-area': (r) => {
        const k = r.pick([4, 6, 8, 10, 12, 14, 16, 20]), D = 2 * k, A = (k * k) / 2;
        return { q: `What is the area of the semicircle?\n${PI}`, a: P(A) + C2, diagram: slice(180, D + ' cm'),
          x: [['forgot-to-halve', P(k * k) + C2, 'This is the whole circle. A semicircle is half of it.'], ['used-diameter', P((D * D) / 2) + C2, `${D} cm is the diameter. The radius is ${k} cm.`]],
          why: `r = ${D} ÷ 2 = ${k}. {1|2} × π × ${k}^2 = {1|2} × ${P(k * k)} = ${P(A)}.` };
      },
      'semicircle-perimeter': (r) => {
        const D = 2 * r.int(2, 12), arc = 1.57 * D;
        return { q: `What is the **perimeter** of the semicircle?\n${APX}`, a: N(arc + D) + ' cm', calc: true, diagram: slice(180, D + ' cm'),
          x: [['curved-edge-only', N(arc) + ' cm', 'This is only the curved edge. Add the straight edge too.'], ['added-the-radius', N(arc + D / 2) + ' cm', `This adds only ${D / 2} cm, the radius. The straight edge is the whole diameter.`]],
          why: `Arc = {1|2} × 3.14 × ${D} = ${N(arc)}. Then add the diameter: ${N(arc)} + ${D} = ${N(arc + D)}.` };
      },
      'angle-from-area': (r) => {
        const [ang, rad] = r.pick([[30, 6], [30, 12], [60, 6], [90, 4], [90, 6], [120, 3], [36, 10], [72, 5], [40, 6], [40, 3], [80, 3], [80, 6], [20, 6], [40, 9]]), W = rad * rad, A = (W * ang) / 360, f = F.frac(ang, 360);
        return { q: `A sector has radius ${rad} cm and area ${P(A)} cm^2.\nWhat is its angle?`, a: ang + '°',
          x: [['fraction-of-180', ang / 2 + '°', 'This finds a fraction of 180°. A full circle is 360°.'], ['used-circumference', Math.round((A / (2 * rad)) * 360) + '°', `This compares the area with ${P(2 * rad)}, the circumference. Compare it with the area of the whole circle.`]],
          why: `Whole circle = ${P(W)}. The fraction is ${raw(A, W)}${raw(A, W) === f ? '' : ' = ' + f}, and ${f} of 360° is ${ang}°.` };
      },
    },
    spot: {
      'forgot-the-radii': (r) => {
        const { ang, rad, f, arc } = sect(r);
        return { q: `Find the perimeter of the sector. ${PI}`, diagram: slice(ang, rad + ' cm'), lines: [maybe(r, `Fraction = ${raw(ang, 360)} = ${f}`), `Arc = ${f} × π × ${2 * rad} = ${P(arc)}`, [`Perimeter = ${P(arc)} cm`]], got: P(arc) + ' cm', a: `(${P(arc)} + ${2 * rad}) cm`,
          why: 'This is only the curved edge. The perimeter also has two straight edges.', fix: [`${rad} + ${rad} = ${2 * rad}`, `Perimeter = (${P(arc)} + ${2 * rad}) cm`] };
      },
      'area-uses-circumference': (r) => {
        const { ang, rad, f, A, arc } = sect(r); if (rad === 2) return null;
        return { q: `Find the area of the sector. ${PI}`, diagram: slice(ang, rad + ' cm'), lines: [`Fraction = ${raw(ang, 360)} = ${f}`, [`Area of whole circle = π × ${2 * rad} = ${P(2 * rad)}`], `Area of sector = ${f} × ${P(2 * rad)}`, `= ${P(arc)} cm^2`], got: P(arc) + C2, a: P(A) + C2,
          why: `π × ${2 * rad} is the circumference. The area of a circle is πr^2.`, fix: [`Area of whole circle = π × ${rad}^2 = ${P(rad * rad)}`, `Area of sector = ${f} × ${P(rad * rad)}`, `= ${P(A)} cm^2`] };
      },
      'out-of-180': (r) => {
        const { ang, rad, f, A } = sect(r, [240, 270]);
        return { q: `Find the area of the sector. ${PI}`, diagram: slice(ang, rad + ' cm'), lines: [[`Fraction = ${raw(ang, 180)} = ${F.frac(ang, 180)}`], `Area of whole circle = π × ${rad}^2 = ${P(rad * rad)}`, `Area of sector = ${F.frac(ang, 180)} × ${P(rad * rad)}`, `= ${P(2 * A)} cm^2`], got: P(2 * A) + C2, a: P(A) + C2,
          why: 'A full circle is 360°, not 180°.', fix: [`Fraction = ${raw(ang, 360)} = ${f}`, `${f} × ${P(rad * rad)} = ${P(A)}`, `Area = ${P(A)} cm^2`] };
      },
      'diameter-as-radius': (r) => {
        const k = r.pick([2, 4, 6, 8, 10, 12, 14, 20]), D = 2 * k;
        return { q: `Find the area of the semicircle. ${PI}`, diagram: slice(180, D + ' cm'), lines: [[`Radius = ${D} cm`], maybe(r, 'Area of semicircle = {1|2} × πr^2'), `{1|2} × π × ${D}^2 = {1|2} × ${P(D * D)}`, `Area = ${P((D * D) / 2)} cm^2`], got: P((D * D) / 2) + C2, a: P((k * k) / 2) + C2,
          why: `${D} cm goes all the way across, so it is the diameter.`, fix: [`Radius = ${D} ÷ 2 = ${k} cm`, `{1|2} × π × ${k}^2 = {1|2} × ${P(k * k)}`, `Area = ${P((k * k) / 2)} cm^2`] };
      },
      'arc-not-halved': (r) => {
        const D = 2 * r.int(2, 12), arc = 1.57 * D;
        return { q: `Find the perimeter of the semicircle. ${APX}`, calc: true, diagram: slice(180, D + ' cm'), lines: [maybe(r, 'Perimeter = curved edge + straight edge'), [`Curved edge = 3.14 × ${D} = ${N(2 * arc)}`], `Perimeter = ${N(2 * arc)} + ${D}`, `= ${N(2 * arc + D)} cm`], got: N(2 * arc + D) + ' cm', a: N(arc + D) + ' cm',
          why: `3.14 × ${D} is the whole circumference. The curved edge is only half of it.`, fix: [`Curved edge = {1|2} × 3.14 × ${D} = ${N(arc)}`, `Perimeter = ${N(arc)} + ${D} = ${N(arc + D)} cm`] };
      },
    },
  });

  /* ---------- 7.07.03 Composite shapes ---------- */
  const lNums = (r) => ({ W: r.int(8, 14), H: r.int(7, 12), t: r.int(3, 5), s: r.int(2, 5) });
  const houseNums = (r) => { const k = r.pick([1, 2]); return { w: 6 * k, t: 4 * k, sl: 5 * k, h: r.int(4, 12) }; };
  play('7.07.03', {
    quick: {
      'missing-side': (r) => {
        const { W, H, t, s } = lNums(r), ac = r.chance(0.5), a = ac ? W - t : H - s; if (ac ? W === 2 * t || W - s === t || t === s : H === 2 * s || t === s) return null;
        return { q: 'What is the length of the side marked x?', a: a + ' cm', diagram: ell2(W, H, t, s, ac ? 'across' : 'down'),
          x: ac ? [['copied-the-side', t + ' cm', `This is the top side. x is the rest of the ${W} cm.`], ['subtracted-wrong-side', W - s + ' cm', `The ${s} cm side goes up, not across. Take away the ${t} cm side.`]]
            : [['copied-the-side', s + ' cm', `This is the right side. x is the rest of the ${H} cm.`], ['subtracted-wrong-side', H - t + ' cm', `The ${t} cm side goes across, not down. Take away the ${s} cm side.`]],
          why: ac ? `The top side and x together are as long as the bottom: ${W} − ${t} = ${a}.` : `The right side and x together are as long as the left side: ${H} − ${s} = ${a}.` };
      },
      'l-shape-area': (r) => {
        const { W, H, t, s } = lNums(r), A = t * H + (W - t) * s;
        return { q: 'What is the area of the L-shape?', a: A + C2, diagram: ell2(W, H, t, s),
          x: [['counted-the-corner-twice', t * H + W * s + C2, `This adds ${t} × ${H} and ${W} × ${s}. These two rectangles overlap in the corner.`], ['missed-the-corner', t * (H - s) + (W - t) * s + C2, 'This leaves out the corner where the two parts join.']],
          why: `Split it: ${t} × ${H} = ${t * H} and ${W - t} × ${s} = ${(W - t) * s}. Add: ${t * H} + ${(W - t) * s} = ${A}.` };
      },
      'l-shape-perimeter': (r) => {
        const { W, H, t, s } = lNums(r), a = 2 * (W + H);
        return { q: 'What is the **perimeter** of the L-shape?', a: a + ' cm', diagram: ell2(W, H, t, s),
          x: [['labelled-sides-only', W + H + t + s + ' cm', 'This adds only the four labelled sides. The shape has six sides.'], ['added-inside-line', a + 2 * s + ' cm', 'This also adds the line where the shape is split. Only outside edges count.']],
          why: `Missing sides: ${W} − ${t} = ${W - t} and ${H} − ${s} = ${H - s}. ${W} + ${H} + ${t} + ${H - s} + ${W - t} + ${s} = ${a}.` };
      },
      'semicircle-end-perimeter': (r) => {
        const k = r.int(2, 6), w = 2 * k, L = w + r.int(2, 8), st = 2 * L + w;
        return { q: `The shape is a rectangle and a semicircle.\nWhat is its perimeter? ${PI}`, a: `(${st} + ${P(k)}) cm`, diagram: rectSemi(L, w),
          x: [['added-inside-line', `(${st + w} + ${P(k)}) cm`, 'This includes the dashed line. It is inside the shape, so it does not count.'], ['whole-circumference', `(${st} + ${P(w)}) cm`, 'This uses a whole circle. The curved edge is only half of one.']],
          why: `Straight edges: ${L} + ${L} + ${w} = ${st}. Curved edge: {1|2} × π × ${w} = ${P(k)}.` };
      },
      'semicircle-end-area': (r) => {
        const k = 2 * r.int(1, 3), w = 2 * k, L = w + r.int(2, 8), R = L * w;
        return { q: `The shape is a rectangle and a semicircle.\nWhat is its area? ${PI}`, a: `(${R} + ${P((k * k) / 2)}) cm^2`, diagram: rectSemi(L, w),
          x: [['whole-circle', `(${R} + ${P(k * k)}) cm^2`, 'This adds a whole circle. Halve it for a semicircle.'], ['used-diameter', `(${R} + ${P((w * w) / 2)}) cm^2`, `The semicircle is ${w} cm across, so its radius is ${k} cm.`]],
          why: `Rectangle: ${L} × ${w} = ${R}. Semicircle: r = ${k}, so {1|2} × π × ${k}^2 = ${P((k * k) / 2)}.` };
      },
      'house-perimeter': (r) => {
        const { w, t, sl, h } = houseNums(r), a = w + 2 * h + 2 * sl;
        return { q: 'The two slanting edges are equal.\nWhat is the **perimeter** of the shape?', a: a + ' cm', diagram: house(w, h, t, sl),
          x: [['added-inside-line', a + w + ' cm', 'This includes the line between the rectangle and the triangle. It is inside the shape.'], ['added-every-line', a + w + t + ' cm', `This adds both dashed lines. The ${w} cm and ${t} cm lines inside do not count.`]],
          why: `Outside edges only: ${w} + ${h} + ${h} + ${sl} + ${sl} = ${a}.` };
      },
      'corner-cut-out': (r) => {
        const s = r.int(8, 12), k = 2 * r.int(1, 2), q = (k * k) / 4;
        return { q: `A quarter circle of radius ${k} cm is cut from a square of side ${s} cm.\nWhat area is left? ${PI}`, a: `(${s * s} − ${P(q)}) cm^2`,
          diagram: pic(46, 36, (d) => {
            const x = 13, y = 5, S = 27, R = (27 * k) / s;
            d.poly([[x, y], [x + S - R, y]].concat(ell(x + S, y, R, R, 180, 270, 16)).concat([[x + S, y + S], [x, y + S]]), { fill: FILL });
            d.line(x + S - R, y, x + S, y, { dash: true, w: 0.25 }); d.line(x + S, y, x + S, y + R, { dash: true, w: 0.25 });
            lab(d, s + ' cm', x + S / 2, y + S + 3.2); lab(d, s + ' cm', x - 1.2, y + S / 2, { align: 'right' }); lab(d, k + ' cm', x + S - R / 2, y - 2.4);
          }, `square of side ${s} cm with a quarter circle of radius ${k} cm cut from the top right corner`),
          x: [['added-the-piece', `(${s * s} + ${P(q)}) cm^2`, 'The quarter circle is cut out, so subtract it.'], ['whole-circle', `(${s * s} − ${P(k * k)}) cm^2`, 'This takes away a whole circle. Only a quarter is cut out.']],
          why: `Square: ${s}^2 = ${s * s}. Quarter circle: {1|4} × π × ${k}^2 = ${P(q)}. Subtract.` };
      },
    },
    spot: {
      'used-full-width': (r) => {
        const { W, H, t, s } = lNums(r), A = t * H + (W - t) * s, w = t * H + W * s;
        return { q: 'Find the area of the L-shape. Split it into a left rectangle and a right rectangle.', diagram: ell2(W, H, t, s), lines: [maybe(r, 'Area = left rectangle + right rectangle'), `Left rectangle: ${t} × ${H} = ${t * H}`, [`Right rectangle: ${W} × ${s} = ${W * s}`], `Area = ${t * H} + ${W * s} = ${w} cm^2`], got: w + C2, a: A + C2,
          why: `${W} cm is the whole width. The right rectangle is only ${W} − ${t} = ${W - t} cm wide.`, fix: [`Right rectangle: ${W - t} × ${s} = ${(W - t) * s}`, `Area = ${t * H} + ${(W - t) * s} = ${A} cm^2`] };
      },
      'labelled-sides-only': (r) => {
        const { W, H, t, s } = lNums(r), w = W + H + t + s, a = 2 * (W + H);
        return { q: 'Find the perimeter of the L-shape.', diagram: ell2(W, H, t, s), lines: [maybe(r, 'Perimeter = add all the outside edges'), ['The shape has 4 sides'], `${W} + ${H} + ${t} + ${s} = ${w}`, `Perimeter = ${w} cm`], got: w + ' cm', a: a + ' cm',
          why: 'The shape has 6 sides. Two of them have no label, so work them out first.', fix: [`Missing sides: ${W} − ${t} = ${W - t} and ${H} − ${s} = ${H - s}`, `${W} + ${H} + ${t} + ${H - s} + ${W - t} + ${s} = ${a}`, `Perimeter = ${a} cm`] };
      },
      'added-inside-line': (r) => {
        const { w, t, sl, h } = houseNums(r), a = w + 2 * h + 2 * sl;
        return { q: 'The two slanting edges are equal. Find the perimeter of the shape.', diagram: house(w, h, t, sl), lines: [maybe(r, 'Perimeter = add all the outside edges'), `Slanting edges: ${sl} + ${sl} = ${2 * sl}`, [`Outside edges of the rectangle: ${w} + ${h} + ${w} + ${h} = ${2 * (w + h)}`], `Perimeter = ${2 * sl} + ${2 * (w + h)} = ${a + w} cm`], got: a + w + ' cm', a: a + ' cm',
          why: `The dashed line is inside the shape, so only one ${w} cm edge of the rectangle counts.`, fix: [`Outside edges of the rectangle: ${w} + ${h} + ${h} = ${w + 2 * h}`, `Perimeter = ${2 * sl} + ${w + 2 * h} = ${a} cm`] };
      },
      'triangle-not-halved': (r) => {
        const { w, t, sl, h } = houseNums(r), A = w * h + (w * t) / 2, first = r.chance(0.3);
        return { q: 'Find the area of the shape.', diagram: house(w, h, t, sl), lines: [first ? `Rectangle: ${w} × ${h} = ${w * h}` : null, [`Triangle: ${w} × ${t} = ${w * t}`], first ? null : `Rectangle: ${w} × ${h} = ${w * h}`, `Area = ${w * h} + ${w * t} = ${w * h + w * t} cm^2`], got: w * h + w * t + C2, a: A + C2,
          why: 'The area of a triangle is {1|2} × base × height. The {1|2} is missing.', fix: [`Triangle: {1|2} × ${w} × ${t} = ${(w * t) / 2}`, `Area = ${w * h} + ${(w * t) / 2} = ${A} cm^2`] };
      },
      'diameter-as-radius': (r) => {
        const k = 2 * r.int(1, 3), w = 2 * k, L = w + r.int(2, 8), R = L * w;
        return { q: `Find the area of the shape. ${PI}`, diagram: rectSemi(L, w), lines: [[`Radius of semicircle = ${w} cm`], `Semicircle: {1|2} × π × ${w}^2 = ${P((w * w) / 2)}`, `Rectangle: ${L} × ${w} = ${R}`, `Area = (${R} + ${P((w * w) / 2)}) cm^2`], got: `(${R} + ${P((w * w) / 2)}) cm^2`, a: `(${R} + ${P((k * k) / 2)}) cm^2`,
          why: `The semicircle is ${w} cm across. That is its diameter, not its radius.`, fix: [`Radius = ${w} ÷ 2 = ${k} cm`, `Semicircle: {1|2} × π × ${k}^2 = ${P((k * k) / 2)}`, `Area = (${R} + ${P((k * k) / 2)}) cm^2`] };
      },
      'whole-circumference': (r) => {
        const k = r.int(2, 6), w = 2 * k, L = w + r.int(2, 8), st = 2 * L + w, first = r.chance(0.3);
        return { q: `Find the perimeter of the shape. ${PI}`, diagram: rectSemi(L, w), lines: [first ? `Straight edges: ${L} + ${L} + ${w} = ${st}` : null, [`Curved edge: π × ${w} = ${P(w)}`], first ? null : `Straight edges: ${L} + ${L} + ${w} = ${st}`, `Perimeter = (${st} + ${P(w)}) cm`], got: `(${st} + ${P(w)}) cm`, a: `(${st} + ${P(k)}) cm`,
          why: `π × ${w} is a whole circumference. The curved edge is only half of it.`, fix: [`Curved edge: {1|2} × π × ${w} = ${P(k)}`, `Perimeter = (${st} + ${P(k)}) cm`] };
      },
    },
  });

  /* ---------- 7.07.04 Length, area or volume ---------- */
  const NAME = { 1: 'a length', 2: 'an area', 3: 'a volume' }, MANY = { 1: 'one length', 2: 'two lengths', 3: 'three lengths' };
  const LET = 'a, b, h and r are lengths.';
  const opts = (a, x) => ({ a: a[0].toUpperCase() + a.slice(1), x: x.map(([t, s, f]) => [t, s[0].toUpperCase() + s.slice(1), f]) });
  const T2 = ['ab', 'a^2', 'bh', '3bh', 'πr^2', '2ab', '{1|2}bh', '4r^2'], T1 = ['2a', '3b', 'πr', 'h', '5b', '4r', '{1|2}a'], T3 = ['abh', 'a^3', 'πr^2h', '2ab^2', 'b^2h', '4a^2b'];
  const V = { 1: T1, 2: T2, 3: T3 };
  play('7.07.04', {
    quick: {
      'numbers-do-not-count': (r) => {
        const [e, d, w] = r.pick([['2πrh', 2, 'r and h'], ['3bh', 2, 'b and h'], ['4ab', 2, 'a and b'], ['πab', 2, 'a and b'], ['6ah', 2, 'a and h'], ['5rh', 2, 'r and h'], ['πr', 1, 'r'], ['4h', 1, 'h'], ['2b', 1, 'b'], ['6a', 1, 'a'], ['2πr', 1, 'r'], ['3r', 1, 'r']]);
        return Object.assign({ q: `${LET}\nWhat does ${e} give?` }, opts(NAME[d], [['counted-the-number', NAME[d + 1], 'This counts a number or π as a length. Only the letters a, b, h and r are lengths.'], d === 2 ? ['one-term-one-length', NAME[1], 'It is one term, but it has two lengths multiplied together.'] : ['thinks-pi-means-volume', NAME[3], 'Count only the lengths. There is just one.']]),
          { why: `The ${d === 1 ? 'only length is' : 'lengths are'} ${w}, so ${e} is ${MANY[d]}${d > 1 ? ' multiplied' : ''}: ${NAME[d]}.` });
      },
      'powers': (r) => {
        const [e, d, w, bad] = r.pick([['a^2', 2, 'a × a', 1], ['πr^2', 2, 'r × r', 1], ['5b^2', 2, 'b × b', 1], ['4r^2', 2, 'r × r', 1], ['3h^2', 2, 'h × h', 1], ['a^3', 3, 'a × a × a', 1], ['πr^2h', 3, 'r × r × h', 2], ['2ab^2', 3, 'a × b × b', 2], ['b^2h', 3, 'b × b × h', 2], ['4a^2h', 3, 'a × a × h', 2], ['πr^3', 3, 'r × r × r', 1], ['6h^3', 3, 'h × h × h', 1]]);
        const other = [1, 2, 3].find((k) => k !== d && k !== bad);
        return Object.assign({ q: `${LET}\nWhat does ${e} give?` }, opts(NAME[d], [['ignored-the-power', NAME[bad], `This counts ${bad === 1 ? 'one letter' : 'two letters'} but forgets the power. ${e} has ${w} in it.`], ['miscounted-lengths', NAME[other], `Write it out: ${w}. That is ${MANY[d]}.`]]),
          { why: `${w} is ${MANY[d]} multiplied together, so it is ${NAME[d]}.` });
      },
      'adding-same-kind': (r) => {
        const d = r.pick([1, 2]), [t1, t2] = r.shuffle(V[d]);
        return Object.assign({ q: `${LET}\nWhat does ${t1} + ${t2} give?` }, opts(NAME[d], [['added-the-dimensions', d === 1 ? NAME[2] : NAME[3], `Adding does not make a new dimension. ${d === 1 ? 'Length + length is still a length.' : 'Area + area is still an area.'}`], ['two-terms-means-none', 'none of these', `Both terms are ${d === 1 ? 'lengths' : 'areas'}, so they can be added.`]]),
          { why: `${t1} and ${t2} are both ${d === 1 ? 'lengths' : 'areas'}, so the total is ${NAME[d]}.` });
      },
      'mixed-terms': (r) => {
        const [d1, d2] = r.pick([[2, 1], [1, 2]]), t1 = r.pick(V[d1]), t2 = r.pick(V[d2]);
        return Object.assign({ q: `${LET}\nWhat does ${t1} + ${t2} give?` }, opts('none of these', [['added-the-dimensions', NAME[3], 'This adds 2 + 1 = 3. Lengths are only counted together when they are multiplied.'], ['used-the-bigger', NAME[2], `Only ${d1 === 2 ? t1 : t2} is an area. ${d1 === 1 ? t1 : t2} is a length.`]]),
          { why: `${t1} is ${NAME[d1]} and ${t2} is ${NAME[d2]}. You cannot add a length to an area.` });
      },
      'brackets': (r) => {
        const [e, d, w, why] = r.pick([['h(a + b)', 2, 3, 'a + b is a length, and length × length'], ['a(b + h)', 2, 3, 'b + h is a length, and length × length'], ['{1|2}(a + b)h', 2, 3, 'a + b is a length, and length × length'], ['πr(r + h)', 2, 3, 'r + h is a length, and length × length'], ['2(a + b)', 1, 2, 'a + b is a length, and 2 is only a number, so it'], ['3(b + h)', 1, 2, 'b + h is a length, and 3 is only a number, so it'], ['π(a + b)', 1, 2, 'a + b is a length, and π is only a number, so it'], ['ab(a + h)', 3, 2, 'a + h is a length, and ab is an area. Area × length'], ['bh(a + r)', 3, 2, 'a + r is a length, and bh is an area. Area × length'], ['πr^2(a + b)', 3, 2, 'a + b is a length, and πr^2 is an area. Area × length']]);
        return Object.assign({ q: `${LET}\nWhat does ${e} give?` }, opts(NAME[d], [[d === 3 ? 'ignored-the-bracket' : 'counted-every-letter', NAME[w], d === 3 ? 'The bracket is a length too, so there is one more length to multiply.' : 'The letters in the bracket are added, not multiplied. The bracket is just one length.'], ['bracket-means-none', 'none of these', 'The terms in the bracket are both lengths, so they can be added.']]),
          { why: `${why} is ${NAME[d]}.` });
      },
      'missing-power': (r) => {
        const [f, dim, p, w1, f1, w2, f2, why] = r.pick([
          ['V = 4a^{?}h', 'a volume', 2, 3, 'This gives 3 + 1 = 4 lengths, because h is a length too.', 1, 'This gives only 1 + 1 = 2 lengths.', 'A volume needs 3 lengths. h is 1 length, so a gives the other 2.'],
          ['V = πr^{?}h', 'a volume', 2, 3, 'This gives 3 + 1 = 4 lengths, because h is a length too.', 1, 'This gives only 1 + 1 = 2 lengths. π is a number, not a length.', 'A volume needs 3 lengths. h is 1 length, so r gives the other 2.'],
          ['V = 2ab^{?}', 'a volume', 2, 3, 'This gives 1 + 3 = 4 lengths, because a is a length too.', 1, 'This gives only 1 + 1 = 2 lengths. 2 is a number, not a length.', 'A volume needs 3 lengths. a is 1 length, so b gives the other 2.'],
          ['V = 5a^{?}', 'a volume', 3, 2, 'This gives only 2 lengths. 5 is a number, not a length.', 1, 'This gives only 1 length. A volume needs 3.', 'A volume needs 3 lengths, and 5 is not a length.'],
          ['V = πr^{?}', 'a volume', 3, 2, 'This gives only 2 lengths. π is a number, not a length.', 1, 'This gives only 1 length. A volume needs 3.', 'A volume needs 3 lengths, and π is not a length.'],
          ['A = 3a^{?}', 'an area', 2, 1, 'This gives only 1 length. 3 is a number, not a length.', 3, 'This gives 3 lengths, which is a volume.', 'An area needs 2 lengths, and 3 is not a length.'],
          ['A = 2πr^{?}', 'an area', 2, 1, 'This gives only 1 length. π is a number, not a length.', 3, 'This gives 3 lengths, which is a volume.', 'An area needs 2 lengths, and 2π is not a length.'],
          ['A = 4bh^{?}', 'an area', 1, 2, 'This gives 1 + 2 = 3 lengths, because b is a length too.', 3, 'This gives 1 + 3 = 4 lengths. An area needs 2.', 'An area needs 2 lengths. b is 1 length, so h gives 1 more.'],
          ['V = 3a^{?}bh', 'a volume', 1, 2, 'This gives 2 + 1 + 1 = 4 lengths.', 3, 'This gives 3 + 1 + 1 = 5 lengths. b and h are lengths too.', 'A volume needs 3 lengths. b and h are 2 lengths, so a gives 1 more.'],
          ['A = πa^{?}b', 'an area', 1, 2, 'This gives 2 + 1 = 3 lengths, because b is a length too.', 3, 'This gives 3 + 1 = 4 lengths. An area needs 2.', 'An area needs 2 lengths. b is 1 length, so a gives 1 more.'],
        ]);
        return { q: `${LET} In this formula, ${f[0]} is ${dim}.\n**${f}**\nWhat is the missing power?`, a: String(p), x: [[/a number/.test(f1) ? 'counted-the-number' : 'forgot-other-lengths', String(w1), f1], ['wrong-number-of-lengths', String(w2), f2]], why };
      },
      'which-is-a-volume': (r) => {
        const d = r.pick([2, 3]), good = r.pick(d === 3 ? ['πr^2h', 'a^2b', 'abh', '2b^3', 'ah^2'] : ['πr^2', 'ab + h^2', '3bh', '2πrh', 'a^2 + b^2']), t1 = r.pick(d === 3 ? [['4πrh', 'r × h is only two lengths. 4 and π are numbers.'], ['6ab', 'a × b is only two lengths. 6 is a number.'], ['3πr^2', 'r × r is only two lengths. 3 and π are numbers.']] : [['2πr', 'There is only one length, r. 2 and π are numbers.'], ['6a', 'There is only one length, a. 6 is a number.'], ['5h', 'There is only one length, h. 5 is a number.']]);
        const t2 = r.pick(d === 3 ? [['a + b + h', 'The lengths are added, not multiplied. This is a length.'], ['a^2 + b', 'This adds an area and a length, so it is none of these.'], ['ab + h', 'This adds an area and a length, so it is none of these.']] : [['a + b', 'The lengths are added, not multiplied. This is a length.'], ['2a + 2b', 'The lengths are added, not multiplied. This is a length.'], ['r + h', 'The lengths are added, not multiplied. This is a length.']]);
        const w = { 'πr^2h': 'r × r × h', 'a^2b': 'a × a × b', 'abh': 'a × b × h', '2b^3': 'b × b × b', 'ah^2': 'a × h × h', 'πr^2': 'r × r', 'ab + h^2': 'a × b and h × h', '3bh': 'b × h', '2πrh': 'r × h', 'a^2 + b^2': 'a × a and b × b' }[good];
        return { q: `${LET}\nWhich of these gives ${NAME[d]}?`, a: good, x: [['counted-the-numbers', t1[0], t1[1]], ['added-not-multiplied', t2[0], t2[1]]],
          why: good.includes('+') ? `${w} are both areas, and area + area is an area.` : `${w} is ${MANY[d]} multiplied together.` };
      },
    },
    spot: {
      'counted-pi': (r) => {
        const [e, m] = r.pick([['πrh', 'r × h'], ['2πrh', 'r × h'], ['πab', 'a × b'], ['πr^2', 'r × r'], ['3πah', 'a × h'], ['4πr^2', 'r × r'], ['πbh', 'b × h']]);
        return { q: `${LET} Does ${e} give a length, an area or a volume?`, lines: [`${m} is two lengths`, ['π is one more length'], '2 + 1 = 3 lengths', 'Answer: a volume'], got: 'a volume', a: 'an area',
          why: 'π is a number (about 3.14). It is not a length.', fix: [`Only ${m} counts, and that is two lengths`, 'Answer: an area'] };
      },
      'squared-is-one-length': (r) => {
        const [l, n] = r.pick([['a', 1], ['b', 1], ['h', 1], ['r', 1], ['a', 3], ['b', 5], ['h', 2], ['r', 4], ['r', 'π']]), e = (n === 1 ? '' : n) + l + '^2';
        return { q: `${LET} Does ${e} give a length, an area or a volume?`, lines: [n === 1 || r.chance(0.4) ? null : `${n} is a number, so do not count it`, [`${l}^2 is one length`], 'Answer: a length'], got: 'a length', a: 'an area',
          why: `${l}^2 means ${l} × ${l}, which is two lengths multiplied.`, fix: [`${l}^2 = ${l} × ${l}, so there are two lengths`, 'Answer: an area'] };
      },
      'added-the-dimensions': (r) => {
        const t1 = r.pick(T2), t2 = r.pick(T1);
        return { q: `${LET} Does ${t1} + ${t2} give a length, an area, a volume or none of these?`, lines: [`${t1} is an area`, `${t2} is a length`, ['An area + a length makes a volume'], 'Answer: a volume'], got: 'a volume', a: 'none of these',
          why: 'You can only add terms of the same kind. Area × length makes a volume, but area + length does not.', fix: ['The terms are different kinds, so they cannot be added', 'Answer: none of these'] };
      },
      'two-letters-means-area': (r) => {
        const [x, y] = r.shuffle(['a', 'b', 'h', 'r']), p = r.pick(['', 2, 3]), q = r.pick([2, 4, 5]);
        return { q: `${LET} Does ${p}${x} + ${q}${y} give a length, an area, a volume or none of these?`, lines: [maybe(r, `${p}${x} is a length and ${q}${y} is a length`), ['Length + length = area'], 'Answer: an area'], got: 'an area', a: 'a length',
          why: 'Lengths must be **multiplied** to make an area. Adding two lengths gives a longer length.', fix: ['Length + length = length', 'Answer: a length'] };
      },
      'bracket-letters': (r) => {
        const [x, y, z] = r.shuffle(['a', 'b', 'h', 'r']);
        return { q: `${LET} Does ${x}(${y} + ${z}) give a length, an area or a volume?`, lines: [maybe(r, `${x} is one length`), [`${y} + ${z} is two lengths multiplied`], '1 + 2 = 3 lengths', 'Answer: a volume'], got: 'a volume', a: 'an area',
          why: `${y} and ${z} are added, so the bracket is just one length.`, fix: [`${y} + ${z} is one length`, `${x}(${y} + ${z}) is length × length`, 'Answer: an area'] };
      },
    },
  });

  /* ---------- 7.07.05 Capacity and volume ---------- */
  const L$ = (v) => N(v) + (v === 1 ? ' litre' : ' litres');
  play('7.07.05', {
    quick: {
      'capacity-or-volume': (r) => {
        const cap = r.pick(['how much water a jug can hold', 'how much water a bath can hold', 'how much petrol a tank can hold', 'how much milk a bottle can hold', 'how much paint a tin can hold']);
        const vol = r.pick(['the space a brick takes up', 'the space a football takes up', 'the amount of wood in a block', 'the amount of metal in a coin']);
        const area = r.pick(['how much paper covers a box', 'the size of the bottom of a tank', 'how much floor a box covers']);
        return { q: 'Which of these is a **capacity**?', a: cap[0].toUpperCase() + cap.slice(1),
          x: [['mixed-up-with-volume', vol[0].toUpperCase() + vol.slice(1), 'This is a volume. It is not about how much a container can hold.'], ['mixed-up-with-area', area[0].toUpperCase() + area.slice(1), 'This is an area. Capacity is about filling a container.']],
          why: 'Capacity is how much a container can hold when it is full.' };
      },
      'litres-to-ml': (r) => {
        const v = r.int(12, 98); if (v % 10 === 0) return null; const L = v / 10;
        return { q: `Write ${N(L)} litres in ml.`, a: N(L * 1000) + ' ml',
          x: [['times-100', N(L * 100) + ' ml', '1 litre is 1000 ml, not 100 ml.'], ['times-10', N(L * 10) + ' ml', '1 litre is 1000 ml, not 10 ml.']],
          why: `1 litre = 1000 ml, so ${N(L)} × 1000 = ${N(L * 1000)}.` };
      },
      'small-ml-to-litres': (r) => {
        const M = r.pick([20, 25, 30, 40, 45, 50, 60, 65, 70, 75, 80, 85, 90]);
        return { q: `Write ${M} ml in litres.`, a: N(M / 1000) + ' litres',
          x: [['divided-by-100', N(M / 100) + ' litres', `This divides by 100. ${N(M / 100)} litres is ${M * 10} ml.`], ['divided-by-10', N(M / 10) + ' litres', `This divides by 10. ${N(M / 10)} litres is ${N(M * 100)} ml.`]],
          why: `1000 ml = 1 litre, so ${M} ÷ 1000 = ${N(M / 1000)}.` };
      },
      'litres-to-cubic-cm': (r) => {
        const v = r.pick([2, 3, 4, 5, 6, 7, 8, 9, 1.5, 2.5, 3.5, 4.5, 0.5]);
        return { q: `How many cm^3 are there in ${N(v)} litres?`, a: N(v * 1000) + C3,
          x: [['litre-is-100', N(v * 100) + C3, '1 litre is 1000 cm^3, not 100 cm^3.'], ['cubic-metres', N(v * 1000000) + C3, `This is ${N(v)} m^3 in cm^3. A litre is much smaller than 1 m^3.`]],
          why: `1 litre = 1000 ml, and 1 ml = 1 cm^3. ${N(v)} × 1000 = ${N(v * 1000)}.` };
      },
      'cubic-metres-to-litres': (r) => {
        const v = r.int(11, 60) / 10;
        return { q: `Write ${N(v)} m^3 in litres.`, a: N(v * 1000) + ' litres',
          x: [['used-100', N(v * 100) + ' litres', '1 m = 100 cm, but 1 m^3 = 1000 litres.'], ['gave-cubic-cm', N(v * 1000000) + ' litres', 'This is the number of cm^3 (or ml). 1 m^3 = 1000 litres.']],
          why: `1 m^3 = 1000 litres, so ${N(v)} × 1000 = ${N(v * 1000)}.` };
      },
      'cubic-metres-to-cubic-cm': (r) => {
        const v = r.pick([2, 3, 4, 5, 6, 7, 8, 9, 1.5, 2.5, 3.5, 0.5]);
        return { q: `Write ${N(v)} m^3 in cm^3.`, a: N(v * 1000000) + C3,
          x: [['one-direction-only', N(v * 100) + C3, 'This is for lengths: 1 m = 100 cm. A cubic metre is 100 cm in all three directions.'], ['used-area', N(v * 10000) + C3, 'This is for areas: 1 m^2 = 100 × 100 cm^2. A volume needs × 100 three times.']],
          why: `1 m^3 = 100 × 100 × 100 = 1 000 000 cm^3. ${N(v)} × 1 000 000 = ${N(v * 1000000)}.` };
      },
      'full-glasses': (r) => {
        const B = r.pick([1, 1.5, 2, 2.5, 3]), G = r.pick([150, 200, 250, 300, 400]), T = B * 1000, k = Math.floor(T / G); if (T % G === 0 || k < 4) return null;
        return { q: `A jug holds ${L$(B)}. Glasses hold ${G} ml each.\nHow many glasses can be filled **completely** from the jug?`, a: String(k),
          x: [['rounded-up', String(k + 1), `${k + 1} glasses need ${N((k + 1) * G)} ml. The jug has only ${T} ml.`], ['stopped-too-soon', String(k - 1), `${T - (k - 1) * G} ml is left after ${k - 1} glasses. That is enough to fill one more.`]],
          why: `${L$(B)} = ${T} ml. ${k} × ${G} = ${k * G} ml, and the ${T - k * G} ml left is not enough for another full glass.` };
      },
    },
    spot: {
      'litre-is-100-ml': (r) => {
        const v = r.int(12, 98) / 10; if (v % 1 === 0) return null;
        return { q: `Write ${N(v)} litres in cm^3.`, lines: [maybe(r, '1 ml = 1 cm^3'), ['1 litre = 100 ml'], `${N(v)} × 100 = ${N(v * 100)}`, `Answer: ${N(v * 100)} cm^3`], got: N(v * 100) + C3, a: N(v * 1000) + C3,
          why: 'There are 1000 ml in 1 litre.', fix: ['1 litre = 1000 ml', `${N(v)} × 1000 = ${N(v * 1000)}, so the answer is ${N(v * 1000)} cm^3`] };
      },
      'cubic-metre-is-100': (r) => {
        const v = r.pick([2, 3, 4, 5, 6, 7, 8, 9, 1.5, 2.5]);
        return { q: `Write ${N(v)} m^3 in cm^3.`, lines: [maybe(r, '1 m = 100 cm'), ['1 m^3 = 100 cm^3'], `${N(v)} × 100 = ${N(v * 100)}`, `Answer: ${N(v * 100)} cm^3`], got: N(v * 100) + C3, a: N(v * 1000000) + C3,
          why: 'A cubic metre is 100 cm long, 100 cm wide and 100 cm high.', fix: ['1 m^3 = 100 × 100 × 100 = 1 000 000 cm^3', `Answer: ${N(v * 1000000)} cm^3`] };
      },
      'multiplied-not-divided': (r) => {
        const M = r.int(3, 58) * 50; if (M % 1000 === 0) return null;
        return { q: `Write ${M} ml in litres.`, lines: ['1000 ml = 1 litre', [`Litres = ${M} × 1000`], `Answer: ${N(M * 1000)} litres`], got: N(M * 1000) + ' litres', a: N(M / 1000) + ' litres',
          why: 'A litre is bigger than a ml, so there are fewer litres. Divide by 1000.', fix: [`${M} ÷ 1000 = ${N(M / 1000)}`, `Answer: ${N(M / 1000)} litres`] };
      },
      'rounded-up': (r) => {
        const B = r.pick([1, 1.5, 2, 2.5, 3, 3.5]), G = r.pick([200, 400, 800]), T = B * 1000, k = Math.floor(T / G); if (T % G === 0 || k < 1 || (T % G) / G < 0.5) return null; const G2 = G;
        return { q: `A jug holds ${L$(B)}. How many ${G2} ml ${G2 === 800 ? 'bottles' : 'glasses'} can be filled completely from it?`, lines: [`${L$(B)} = ${T} ml`, `${T} ÷ ${G2} = ${N(T / G2)}`, [`So ${k + 1} can be filled completely`]], got: String(k + 1), a: String(k),
          why: `${k + 1} would need ${(k + 1) * G2} ml, which is more than ${T} ml. Round down.`, fix: [`${N(T / G2)} means ${k} full ones and part of another`, `So ${k} can be filled completely`] };
      },
      'mixed-units': (r) => {
        const v = r.pick([1.5, 2.5, 3.5, 4.5, 2, 3, 4, 5]), m = r.pick([150, 200, 250, 300, 350, 400]);
        return { q: `There are ${N(v)} litres of water in a bucket. Another ${m} ml is poured in. How many ml of water are in the bucket now?`, lines: [maybe(r, 'Add the two amounts'), [`Total = ${N(v)} + ${m} ml`], `Answer: ${N(v + m)} ml`], got: N(v + m) + ' ml', a: N(v * 1000 + m) + ' ml',
          why: `${N(v)} is in litres and ${m} is in ml. Change litres to ml before adding.`, fix: [`${N(v)} litres = ${N(v * 1000)} ml`, `${N(v * 1000)} + ${m} = ${N(v * 1000 + m)}, so there are ${N(v * 1000 + m)} ml`] };
      },
    },
  });

  /* ---------- 7.07.06 Capacity and partly filled tanks ---------- */
  const tank = (L, W, H, dep) => pic(64, 36, (d) => cuboid(d, L, W, H, [L + ' cm', W + ' cm', H + ' cm'], Object.assign({ x: 15 }, { water: (dep || H) / H })), `tank ${L} cm long, ${W} cm wide and ${H} cm high${dep ? ', partly filled with water' : ''}`);
  const tankNums = (r) => { const H = r.int(5, 8) * 5, dep = r.int(2, H / 5 - 2) * 5; return { L: r.pick([40, 50, 60, 80, 100]), W: r.pick([20, 30, 40]), H, dep }; };
  play('7.07.06', {
    quick: {
      'full-tank-litres': (r) => {
        const { L, W, H } = tankNums(r), V = L * W * H;
        return { q: 'The tank is full of water.\nHow many litres does it hold?', a: N(V / 1000) + ' litres', diagram: tank(L, W, H),
          x: [['divided-by-100', N(V / 100) + ' litres', '1 litre is 1000 cm^3, not 100 cm^3.'], ['divided-by-10000', N(V / 10000) + ' litres', `This is 10 times too small. Divide ${N(V)} by 1000.`]],
          why: `${L} × ${W} × ${H} = ${N(V)} cm^3. ${N(V)} ÷ 1000 = ${N(V / 1000)} litres.` };
      },
      'partly-full': (r) => {
        const { L, W, H, dep } = tankNums(r), B = (L * W) / 1000; if (2 * dep === H) return null;
        return { q: `The water in the tank is ${dep} cm deep.\nHow many litres of water are in the tank?`, a: N(B * dep) + ' litres', diagram: tank(L, W, H, dep),
          x: [['used-tank-height', N(B * H) + ' litres', `This is for a full tank. The water is only ${dep} cm deep.`], ['found-empty-space', N(B * (H - dep)) + ' litres', 'This is the empty space above the water.']],
          why: `Use the depth of the water: ${L} × ${W} × ${dep} = ${N(L * W * dep)} cm^3 = ${N(B * dep)} litres.` };
      },
      'litres-to-fill': (r) => {
        const { L, W, H, dep } = tankNums(r), B = (L * W) / 1000; if (2 * dep === H) return null;
        return { q: `The water in the tank is ${dep} cm deep.\nHow many **more** litres will fill the tank?`, a: N(B * (H - dep)) + ' litres', diagram: tank(L, W, H, dep),
          x: [['found-water-already-there', N(B * dep) + ' litres', 'This is the water already in the tank.'], ['used-tank-height', N(B * H) + ' litres', 'This is for an empty tank. Some water is already there.']],
          why: `The empty part is ${H} − ${dep} = ${H - dep} cm deep. ${L} × ${W} × ${H - dep} = ${N(L * W * (H - dep))} cm^3 = ${N(B * (H - dep))} litres.` };
      },
      'how-deep': (r) => {
        const L = r.pick([20, 40, 50, 100]), W = r.pick([10, 20, 30, 50]), dep = 5 * r.int(2, 7), V = L * W * dep, H = dep + r.pick([5, 10, 15, 20]); if (V % 1000 || H === 2 * dep || W >= L) return null;
        return { q: `An empty tank is ${L} cm long, ${W} cm wide and ${H} cm high. ${N(V / 1000)} litres of water are poured in.\nHow deep is the water?`, a: dep + ' cm',
          x: [['litre-is-100', N(dep / 10) + ' cm', '1 litre is 1000 cm^3, not 100 cm^3.'], ['found-empty-part', H - dep + ' cm', 'This is the height of the empty part above the water.']],
          why: `${N(V / 1000)} litres = ${N(V)} cm^3. The base is ${L} × ${W} = ${N(L * W)} cm^2. ${N(V)} ÷ ${N(L * W)} = ${dep}.` };
      },
      'thick-walls': (r) => {
        const t = r.pick([1, 2, 3]), X = r.int(12, 40); if (X - 4 * t < 5) return null;
        return { q: `A wooden box is ${X} cm long on the outside. Its walls are ${t} cm thick.\nHow long is the **inside** of the box?`, a: X - 2 * t + ' cm',
          x: [['took-off-one-wall', X - t + ' cm', 'There is a wall at each end. Take the thickness off twice.'], r.chance(0.5) ? ['added-the-walls', X + 2 * t + ' cm', 'The inside must be shorter than the outside. Subtract the walls.'] : ['took-off-too-much', X - 4 * t + ' cm', 'There are only two walls along this length, one at each end.']],
          why: `Take off ${t} cm at each end: ${X} − ${t} − ${t} = ${X - 2 * t}.` };
      },
      'part-of-the-height': (r) => {
        const [a, b] = r.pick([[3, 4], [2, 5], [3, 5], [4, 5], [3, 8], [5, 8], [5, 6], [3, 10], [7, 10]]), u = r.pick([3, 4, 5, 6, 8, 9, 10, 12]), H = b * u; if (H < 24 || H > 60) return null;
        return { q: `A tank is ${H} cm high. It is filled to ${raw(a, b)} of its height.\nHow deep is the water?`, a: a * u + ' cm',
          x: [['found-empty-part', H - a * u + ' cm', 'This is the height of the empty part.'], ['one-part-only', u + ' cm', `This is ${raw(1, b)} of the height. Now multiply by ${a}.`]],
          why: `${raw(1, b)} of ${H} is ${H} ÷ ${b} = ${u}, and ${a} × ${u} = ${a * u}.` };
      },
    },
    spot: {
      'used-tank-height': (r) => {
        const { L, W, H, dep } = tankNums(r), V = L * W * H, A = L * W * dep;
        return { q: `The water in the tank is ${dep} cm deep. How many litres of water are in the tank?`, diagram: tank(L, W, H, dep), lines: [maybe(r, 'Volume of water = length × width × depth'), [`Volume of water = ${L} × ${W} × ${H}`], `= ${N(V)} cm^3`, `= ${N(V / 1000)} litres`], got: N(V / 1000) + ' litres', a: N(A / 1000) + ' litres',
          why: `${H} cm is the height of the tank. The water is only ${dep} cm deep.`, fix: [`${L} × ${W} × ${dep} = ${N(A)}`, `${N(A)} cm^3 = ${N(A / 1000)} litres`] };
      },
      'divided-by-100': (r) => {
        const { L, W, H } = tankNums(r), V = L * W * H;
        return { q: 'The tank is full. How many litres of water does it hold?', diagram: tank(L, W, H), lines: [`${L} × ${W} × ${H} = ${N(V)}`, maybe(r, `Volume = ${N(V)} cm^3`), [`${N(V)} cm^3 = ${N(V / 100)} litres`]], got: N(V / 100) + ' litres', a: N(V / 1000) + ' litres',
          why: '1 litre is 1000 cm^3, so divide by 1000, not by 100.', fix: [`${N(V)} ÷ 1000 = ${N(V / 1000)}`, `The tank holds ${N(V / 1000)} litres`] };
      },
      'one-wall-only': (r) => {
        const t = r.pick([1, 2]), a = r.pick([10, 20]), b = r.int(5, 9), c = r.int(3, 6), X = a + 2 * t, Y = b + 2 * t, Z = c + 2 * t, w = (a + t) * (b + t) * (c + t), V = a * b * c;
        return { q: `A closed box is ${X} cm by ${Y} cm by ${Z} cm on the outside. Its walls are ${t} cm thick. Find its capacity in ml.`, calc: true, lines: [[`Inside: ${a + t} cm by ${b + t} cm by ${c + t} cm`], maybe(r, 'Capacity = length × width × height'), `${a + t} × ${b + t} × ${c + t} = ${N(w)}`, `Capacity = ${N(w)} ml`], got: N(w) + ' ml', a: N(V) + ' ml',
          why: `There is a wall on both sides, so take off ${t} cm twice.`, fix: [`Inside: ${a} cm by ${b} cm by ${c} cm`, `${a} × ${b} × ${c} = ${N(V)}, so the capacity is ${N(V)} ml`] };
      },
      'litres-to-100-cubic-cm': (r) => {
        const L = r.pick([20, 40, 50]), W = r.pick([10, 20, 30]), dep = 10 * r.int(1, 4), V = L * W * dep; if (V % 1000 || L === W) return null;
        return { q: `${V / 1000} litres of water are poured into an empty tank. The base of the tank is ${L} cm by ${W} cm. How deep is the water?`, lines: [`Area of base = ${L} × ${W} = ${N(L * W)} cm^2`, [`${V / 1000} litres = ${N(V / 10)} cm^3`], `Depth = ${N(V / 10)} ÷ ${N(L * W)}`, `= ${dep / 10} cm`], got: dep / 10 + ' cm', a: dep + ' cm',
          why: '1 litre is 1000 cm^3, so multiply by 1000.', fix: [`${V / 1000} litres = ${N(V)} cm^3`, `Depth = ${N(V)} ÷ ${N(L * W)} = ${dep} cm`] };
      },
      'empty-part-mixed-up': (r) => {
        const { L, W, H, dep } = tankNums(r), A = L * W * (H - dep), w = L * W * dep; if (2 * dep === H) return null;
        return { q: `The water in the tank is ${dep} cm deep. How many **more** litres will fill the tank?`, diagram: tank(L, W, H, dep), lines: [[`The empty part is ${dep} cm deep`], `${L} × ${W} × ${dep} = ${N(w)}`, `${N(w)} cm^3 = ${N(w / 1000)} litres`], got: N(w / 1000) + ' litres', a: N(A / 1000) + ' litres',
          why: `The water is ${dep} cm deep. The empty part is the space above it.`, fix: [`The empty part is ${H} − ${dep} = ${H - dep} cm deep`, `${L} × ${W} × ${H - dep} = ${N(A)}`, `${N(A)} cm^3 = ${N(A / 1000)} litres`] };
      },
    },
  });

  /* ---------- 7.07.07 Volume of a prism ---------- */
  const TRI = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [9, 12, 15]];
  /* small pictures of solids, each in a 40 x 30 box */
  const SOLID = {
    cuboid: (d) => prism(d, [[6, 13], [26, 13], [26, 26], [6, 26]], [9, -8], FILL),
    cylinder: (d) => cylinder(d, 20, 7, 9, 3, 17),
    'triangular prism': (d) => prism(d, [[4, 26], [20, 26], [12, 12]], [16, -8], FILL),
    'hexagonal prism': (d) => prism(d, [0, 1, 2, 3, 4, 5].map((k) => [13 + 8 * Math.cos((k * Math.PI) / 3), 19 + 8 * Math.sin((k * Math.PI) / 3)]), [15, -8], FILL),
    cone: (d) => { d.poly(ell(20, 24, 10, 3.2, 180, 360).concat([[20, 3]]), { fill: FILL }); const bk = ell(20, 24, 10, 3.2, 0, 180, 14); for (let i = 0; i < 14; i += 2) d.line(bk[i][0], bk[i][1], bk[i + 1][0], bk[i + 1][1], { w: 0.25, color: DARK }); },
    'square-based pyramid': (d) => {
      const A = [6, 26], B = [24, 26], C = [34, 18], D = [16, 18], T = [20, 3];
      d.poly([A, B, T], { fill: FILL }); d.poly([B, C, T], { fill: FILL });
      d.line(A[0], A[1], D[0], D[1], { dash: true, w: 0.25, color: DARK }); d.line(D[0], D[1], C[0], C[1], { dash: true, w: 0.25, color: DARK }); d.line(D[0], D[1], T[0], T[1], { dash: true, w: 0.25, color: DARK });
    },
    sphere: (d) => { d.circle(20, 15, 11, { fill: FILL }); d.poly(ell(20, 15, 11, 3.4, 180, 360), { open: true, w: 0.3 }); const bk = ell(20, 15, 11, 3.4, 0, 180, 16); for (let i = 0; i < 16; i += 2) d.line(bk[i][0], bk[i][1], bk[i + 1][0], bk[i + 1][1], { w: 0.25, color: DARK }); },
  };
  const solid = (name) => ({ w: 40, h: 30, draw: SOLID[name], alt: name });
  play('7.07.07', {
    quick: {
      'not-a-prism': (r) => {
        const bad = r.pick(['cone', 'sphere', 'square-based pyramid']), [g1, g2] = r.shuffle(['cuboid', 'cylinder', 'triangular prism', 'hexagonal prism']);
        const same = (g) => `Every slice across it is the same ${{ cuboid: 'rectangle', cylinder: 'circle', 'triangular prism': 'triangle', 'hexagonal prism': 'hexagon' }[g]}, so the cross-section does not change.`;
        return { q: 'Which of these does **not** have the same cross-section all the way along?', a: bad, pics: [solid(bad), solid(g1), solid(g2)], x: [['prism-not-recognised', g1, same(g1)], ['prism-not-recognised', g2, same(g2)]],
          why: `Slices across a ${bad} change size, so it is not a prism.` };
      },
      'cuboid-volume': (r) => {
        const l = r.int(4, 10), w = r.int(2, 6), h = r.int(2, 8), V = l * w * h, S = 2 * (l * w + l * h + w * h); if (l === w || w === h) return null;
        return { q: 'What is the volume of the cuboid?', a: V + C3, diagram: box(l, w, h),
          x: ((add, base, surf) => (r.chance(0.4) ? [add, base] : [r.chance(0.5) ? add : base, surf]))(['added-the-edges', l + w + h + C3, 'This adds the three lengths. For volume, multiply them.'], ['base-area-only', l * w + C3, `This is ${l} × ${w}, the area of the base. Multiply by the height too.`], ['found-surface-area', S + C3, 'This adds the areas of the six faces. That is the surface area.']),
          why: `V = length × width × height = ${l} × ${w} × ${h} = ${V}.` };
      },
      'triangular-prism-volume': (r) => {
        const [b, t, c] = r.pick(TRI), L = 2 * r.int(2, 8) + r.int(0, 1), V = (b * t * L) / 2, s = (Math.max(b, t) * c * L) / 2;
        return { q: 'What is the volume of the prism?', a: V + C3, diagram: prismPic(b, t, c, L),
          x: r.shuffle([['forgot-the-half', b * t * L + C3, 'This is the volume of a whole cuboid. The triangle needs {1|2}.'], ['used-the-longest-side', s + C3, `This uses the ${c} cm side. The base and height of the triangle meet at the right angle: ${b} cm and ${t} cm.`], ['forgot-the-length', (b * t) / 2 + C3, `This is the area of the triangle. Multiply it by the length, ${L} cm.`]]).slice(0, 2),
          why: `Cross-section = {1|2} × ${b} × ${t} = ${(b * t) / 2} cm^2. Volume = ${(b * t) / 2} × ${L} = ${V}.` };
      },
      'which-face': (r) => {
        const [b, t, c] = r.pick(TRI), L = r.int(4, 16); if (b * L === (b * t) / 2) return null;
        return { q: 'What is the area of the **cross-section** of this prism?', a: (b * t) / 2 + C2, diagram: prismPic(b, t, c, L),
          x: [['used-the-bottom-face', b * L + C2, 'This is the face it stands on. The cross-section is the triangle, which is the same all the way along.'], ['forgot-the-half', b * t + C2, 'This is a rectangle. A triangle is half of it.']],
          why: `The cross-section is the triangle: {1|2} × ${b} × ${t} = ${(b * t) / 2}.` };
      },
      'trapezium-prism': (r) => {
        const a = r.int(3, 8), b = a + 2 * r.int(1, 3), h = r.pick([2, 4, 6]), L = r.int(5, 12), A = ((a + b) * h) / 2;
        return { q: 'What is the volume of the prism?', a: N(A * L) + C3, diagram: trapPrism(a, b, h, L),
          x: [r.chance(0.5) ? ['used-one-side-only', b * h * L + C3, `This uses ${b} × ${h}, which is a rectangle. Add both parallel sides, then halve.`] : ['used-top-only', a * h * L + C3, `This uses ${a} × ${h}, which is a rectangle. Add both parallel sides, then halve.`], ['forgot-to-halve', (a + b) * h * L + C3, `This uses (${a} + ${b}) × ${h}. The area of a trapezium needs {1|2} as well.`]],
          why: `Cross-section = {1|2} × (${a} + ${b}) × ${h} = ${A} cm^2. Volume = ${A} × ${L} = ${A * L}.` };
      },
      'length-from-volume': (r) => {
        const A = r.pick([6, 8, 10, 12, 15, 20]), L = r.int(5, 12), V = A * L;
        return { q: `A prism has a volume of ${V} cm^3. Its cross-section has an area of ${A} cm^2.\nHow long is the prism?`, a: L + ' cm',
          x: [['subtracted', V - A + ' cm', 'This subtracts. Volume = area × length, so divide.'], ['halved', N(L / 2) + ' cm', `This also halves. ${A} cm^2 is already the area of the cross-section.`]],
          why: `Length = volume ÷ area of cross-section = ${V} ÷ ${A} = ${L}.` };
      },
    },
    spot: {
      'forgot-the-half': (r) => {
        const [b, t, c] = r.pick(TRI), L = r.int(4, 15), A = b * t;
        return { q: 'Find the volume of the prism.', diagram: prismPic(b, t, c, L), lines: [[`Cross-section = ${b} × ${t} = ${A} cm^2`], maybe(r, 'Volume = area of cross-section × length'), `Volume = ${A} × ${L}`, `= ${A * L} cm^3`], got: A * L + C3, a: (A * L) / 2 + C3,
          why: 'The cross-section is a triangle, so its area needs {1|2}.', fix: [`Cross-section = {1|2} × ${b} × ${t} = ${A / 2} cm^2`, `Volume = ${A / 2} × ${L} = ${(A * L) / 2} cm^3`] };
      },
      'longest-side': (r) => {
        const [b, t, c] = r.pick(TRI), L = 2 * r.int(2, 7), A = (b * c) / 2, V = (b * t * L) / 2;
        return { q: 'Find the volume of the prism.', diagram: prismPic(b, t, c, L), lines: [maybe(r, 'Volume = area of cross-section × length'), [`Height of triangle = ${c} cm`], `Cross-section = {1|2} × ${b} × ${c} = ${N(A)} cm^2`, `Volume = ${N(A)} × ${L} = ${A * L} cm^3`], got: A * L + C3, a: V + C3,
          why: `${c} cm is the slanting side. The height makes a right angle with the ${b} cm base.`, fix: [`Height of triangle = ${t} cm`, `Cross-section = {1|2} × ${b} × ${t} = ${(b * t) / 2} cm^2`, `Volume = ${(b * t) / 2} × ${L} = ${V} cm^3`] };
      },
      'trapezium-not-halved': (r) => {
        const a = r.int(3, 8), b = a + 2 * r.int(1, 3), h = r.pick([2, 4, 6]), L = r.int(5, 12), A = (a + b) * h;
        return { q: 'Find the volume of the prism.', diagram: trapPrism(a, b, h, L), lines: [`${a} + ${b} = ${a + b}`, [`Cross-section = ${a + b} × ${h} = ${A} cm^2`], `Volume = ${A} × ${L} = ${N(A * L)} cm^3`], got: N(A * L) + C3, a: N((A * L) / 2) + C3,
          why: 'The cross-section is a trapezium: {1|2}(a + b)h. The {1|2} is missing.', fix: [`Cross-section = {1|2} × ${a + b} × ${h} = ${A / 2} cm^2`, `Volume = ${A / 2} × ${L} = ${N((A * L) / 2)} cm^3`] };
      },
      'added-the-length': (r) => {
        const A = r.int(6, 25), L = r.int(3, 12);
        return { q: `A prism has a cross-section of area ${A} cm^2 and a length of ${L} cm. Find its volume.`, lines: [`Area of cross-section = ${A} cm^2`, maybe(r, `Length = ${L} cm`), ['Volume = area + length'], `= ${A + L} cm^3`], got: A + L + C3, a: A * L + C3,
          why: 'Volume is area of cross-section **times** length.', fix: ['Volume = area of cross-section × length', `= ${A} × ${L} = ${A * L} cm^3`] };
      },
      'square-units': (r) => {
        const l = r.int(4, 10), w = r.int(2, 6), h = r.int(2, 8), V = l * w * h;
        return { q: 'Find the volume of the cuboid. Give the units.', diagram: box(l, w, h), lines: [maybe(r, 'Volume = length × width × height'), `${l} × ${w} × ${h} = ${V}`, [`Volume = ${V} cm^2`]], got: V + C2, a: V + C3, form: true,
          why: 'cm^2 is for area. Three lengths are multiplied, so the units are cm^3.', fix: [`Volume = ${V} cm^3`] };
      },
      'multiplied-for-length': (r) => {
        const A = r.pick([4, 5, 6, 8, 10, 12, 15, 20]), L = r.int(3, 9), V = A * L;
        return { q: `A prism has a volume of ${V} cm^3. Its cross-section has an area of ${A} cm^2. Find its length.`, lines: ['Volume = area of cross-section × length', [`Length = ${V} × ${A}`], `= ${N(V * A)} cm`], got: N(V * A) + ' cm', a: L + ' cm',
          why: `${A} × length = ${V}, so divide to find the length.`, fix: [`Length = ${V} ÷ ${A}`, `= ${L} cm`] };
      },
    },
  });

  /* ---------- 7.07.08 Surface area of prisms ---------- */
  const boxNums = (r) => { const [l, w, h] = r.shuffle([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3); return l < w ? { l: w, w: l, h } : { l, w, h }; };
  play('7.07.08', {
    quick: {
      'which-face-area': (r) => {
        const { l, w, h } = boxNums(r), k = r.pick(['top', 'front', 'side']), F3 = { top: [l, w], front: [l, h], side: [w, h] }, o = Object.keys(F3).filter((x) => x !== k), A = (x) => F3[x][0] * F3[x][1]; if (new Set([A('top'), A('front'), A('side')]).size < 3) return null;
        return { q: `What is the area of the **${k}** face?`, a: A(k) + C2, diagram: box(l, w, h),
          x: o.map((x) => ['wrong-face', A(x) + C2, `This is ${F3[x][0]} × ${F3[x][1]}, the ${x} face.`]), why: `The ${k} face is ${F3[k][0]} cm by ${F3[k][1]} cm: ${F3[k][0]} × ${F3[k][1]} = ${A(k)}.` };
      },
      'cuboid-surface-area': (r) => {
        const { l, w, h } = boxNums(r), S = l * w + l * h + w * h, V = l * w * h; if (V === 2 * S || V === S) return null;
        return { q: 'What is the surface area of the cuboid?', a: 2 * S + C2, diagram: box(l, w, h),
          x: [['three-faces-only', S + C2, 'This adds only three faces. Each one has a matching face on the other side.'], ['found-volume', V + C2, 'This multiplies the three lengths. That is the volume.']],
          why: `${l} × ${w} = ${l * w}, ${l} × ${h} = ${l * h} and ${w} × ${h} = ${w * h}. 2 × (${l * w} + ${l * h} + ${w * h}) = ${2 * S}.` };
      },
      'open-box': (r) => {
        const { l, w, h } = boxNums(r), S = 2 * (l * w + l * h + w * h);
        return { q: 'This box has **no lid**.\nWhat is the total area of its outside faces?', a: S - l * w + C2, diagram: box(l, w, h),
          x: [['counted-the-lid', S + C2, 'This counts all 6 faces. With no lid there are only 5.'], ['left-out-the-base', S - 2 * l * w + C2, 'This leaves out the bottom as well as the lid.']],
          why: `All 6 faces: ${S}. Take away the lid: ${l} × ${w} = ${l * w}. ${S} − ${l * w} = ${S - l * w}.` };
      },
      'triangular-prism': (r) => {
        const [b, t, c] = r.pick(TRI), L = r.int(4, 12), A = (b * t) / 2, R = (b + t + c) * L;
        return { q: 'What is the surface area of the prism?', a: 2 * A + R + C2, diagram: prismPic(b, t, c, L),
          x: [['one-triangle-only', A + R + C2, 'This counts only one triangle. There is one at each end.'], ['triangles-not-halved', 4 * A + R + C2, `Each triangle is {1|2} × ${b} × ${t}. This leaves out the {1|2}.`]],
          why: `Two triangles: 2 × ${A} = ${2 * A}. Three rectangles: (${b} + ${t} + ${c}) × ${L} = ${R}. Total ${2 * A + R}.` };
      },
      'three-rectangles': (r) => {
        const [b, t, c] = r.pick(TRI), L = r.int(4, 12), a = (b + t + c) * L;
        return { q: 'What is the total area of the three **rectangular** faces?', a: a + C2, diagram: prismPic(b, t, c, L),
          x: [['all-the-same-size', 3 * b * L + C2, `This uses ${b} × ${L} three times. The rectangles have different widths.`], ['missed-sloping-face', (b + t) * L + C2, `This leaves out the sloping face, ${c} × ${L}.`]],
          why: `Their widths are the sides of the triangle: ${b} × ${L}, ${t} × ${L} and ${c} × ${L}. The total is ${a}.` };
      },
      'cube-edge': (r) => {
        const s = r.int(3, 10), S = 6 * s * s;
        return { q: `A cube has a surface area of ${S} cm^2.\nHow long is each edge?`, a: s + ' cm',
          x: [['stopped-at-one-face', s * s + ' cm', `${s * s} cm^2 is the area of one face. Now find its square root.`], ['halved-instead-of-root', N((s * s) / 2) + ' cm', `This halves ${s * s}. The edge is the number that multiplies by itself to make ${s * s}.`]],
          why: `One face = ${S} ÷ 6 = ${s * s} cm^2. ${s} × ${s} = ${s * s}, so each edge is ${s} cm.` };
      },
    },
    spot: {
      'three-faces-only': (r) => {
        const { l, w, h } = boxNums(r), S = l * w + l * h + w * h;
        return { q: 'Find the surface area of the cuboid.', diagram: box(l, w, h), lines: [`Top: ${l} × ${w} = ${l * w}`, `Front: ${l} × ${h} = ${l * h}`, `Side: ${w} × ${h} = ${w * h}`, [`Surface area = ${l * w} + ${l * h} + ${w * h} = ${S} cm^2`]], got: S + C2, a: 2 * S + C2,
          why: 'A cuboid has 6 faces. Each of these faces has a matching one.', fix: [`2 × (${l * w} + ${l * h} + ${w * h}) = 2 × ${S}`, `Surface area = ${2 * S} cm^2`] };
      },
      'used-volume': (r) => {
        const { l, w, h } = boxNums(r), S = 2 * (l * w + l * h + w * h), V = l * w * h; if (S === V) return null;
        return { q: 'Find the surface area of the cuboid.', diagram: box(l, w, h), lines: [['Surface area = length × width × height'], `${l} × ${w} = ${l * w}`, `${l * w} × ${h} = ${V}`, `Surface area = ${V} cm^2`], got: V + C2, a: S + C2,
          why: 'Length × width × height gives the volume. Surface area is the total area of the 6 faces.', fix: [`2 × (${l * w} + ${l * h} + ${w * h}) = ${S}`, `Surface area = ${S} cm^2`] };
      },
      'one-triangle-only': (r) => {
        const [b, t, c] = r.pick(TRI), L = r.int(4, 12), A = (b * t) / 2, R = (b + t + c) * L;
        return { q: 'Find the surface area of the prism.', diagram: prismPic(b, t, c, L), lines: [`Triangle: {1|2} × ${b} × ${t} = ${A}`, `Rectangles: (${b} + ${t} + ${c}) × ${L} = ${R}`, [`Surface area = ${A} + ${R} = ${A + R} cm^2`]], got: A + R + C2, a: 2 * A + R + C2,
          why: 'There are two triangles, one at each end.', fix: [`Two triangles: 2 × ${A} = ${2 * A}`, `Surface area = ${2 * A} + ${R} = ${2 * A + R} cm^2`] };
      },
      'triangle-not-halved': (r) => {
        const [b, t, c] = r.pick(TRI), L = r.int(4, 12), A = b * t, R = (b + t + c) * L;
        return { q: 'Find the surface area of the prism.', diagram: prismPic(b, t, c, L), lines: [[`One triangle: ${b} × ${t} = ${A}`], `Two triangles: 2 × ${A} = ${2 * A}`, `Rectangles: (${b} + ${t} + ${c}) × ${L} = ${R}`, `Surface area = ${2 * A} + ${R} = ${2 * A + R} cm^2`], got: 2 * A + R + C2, a: A + R + C2,
          why: 'The area of a triangle is {1|2} × base × height. The {1|2} is missing.', fix: [`One triangle: {1|2} × ${b} × ${t} = ${A / 2}`, `Two triangles: 2 × ${A / 2} = ${A}`, `Surface area = ${A} + ${R} = ${A + R} cm^2`] };
      },
      'rectangles-all-the-same': (r) => {
        const [b, t, c] = r.pick(TRI), L = r.int(4, 12), A = b * t, R = (b + t + c) * L, w = 3 * b * L; if (3 * b === b + t + c) return null;
        return { q: 'Find the surface area of the prism.', diagram: prismPic(b, t, c, L), lines: [`Two triangles: 2 × {1|2} × ${b} × ${t} = ${A}`, [`Three equal rectangles: 3 × ${b} × ${L} = ${w}`], `Surface area = ${A} + ${w} = ${A + w} cm^2`], got: A + w + C2, a: A + R + C2,
          why: `The rectangles are not equal. Their widths are ${b} cm, ${t} cm and ${c} cm.`, fix: [`Rectangles: (${b} + ${t} + ${c}) × ${L} = ${R}`, `Surface area = ${A} + ${R} = ${A + R} cm^2`] };
      },
    },
  });

  /* ---------- 7.07.09 Volume of a cylinder ---------- */
  play('7.07.09', {
    quick: {
      'square-the-radius': (r) => {
        const k = r.int(3, 9), h = r.int(4, 12); if (k * h === k * k || h === k) return null;
        return { q: `What is the volume of the cylinder?\n${PI}`, a: P(k * k * h) + C3, diagram: can(k, h),
          x: [['did-not-square', P(k * h) + C3, `This uses ${k} × ${h}. Square the radius first.`], ['doubled-not-squared', P(2 * k * h) + C3, `This uses 2 × ${k}. ${k}^2 means ${k} × ${k}.`]],
          why: `V = πr^2h = π × ${k * k} × ${h} = ${P(k * k * h)}.` };
      },
      'given-the-diameter': (r) => {
        const k = r.int(3, 7), h = r.int(3, 10);
        return { q: `What is the volume of the cylinder?\n${PI}`, a: P(k * k * h) + C3, diagram: can(k, h, true),
          x: [['used-diameter', P(4 * k * k * h) + C3, `${2 * k} cm is the diameter. Halve it to get the radius first.`], ['used-circumference', P(2 * k * h) + C3, `This uses π × ${2 * k}, which is the circumference. Use the area of the circle.`]],
          why: `r = ${2 * k} ÷ 2 = ${k}. V = π × ${k * k} × ${h} = ${P(k * k * h)}.` };
      },
      'using-3-14': (r) => {
        const k = r.int(3, 6), h = r.pick([5, 10, 20, 4, 8]), V = 3.14 * k * k * h, w = 3.14 * 3.14 * k * k * h;
        return { q: `A cylinder has radius ${k} cm and height ${h} cm.\nWhat is its volume? Use π = 3.14.`, a: N(V) + C3, calc: true,
          x: [['doubled-not-squared', N(3.14 * 2 * k * h) + C3, `${k}^2 is ${k} × ${k} = ${k * k}, not ${2 * k}.`], ['squared-pi-too', N(w) + C3, `This squares 3.14 × ${k}. Square only the radius.`]],
          why: `V = 3.14 × ${k}^2 × ${h} = 3.14 × ${k * k} × ${h} = ${N(V)}.` };
      },
      'capacity-in-litres': (r) => {
        const k = r.pick([5, 10, 20]), h = r.pick([10, 20, 30, 40, 50]), V = 3.14 * k * k * h;
        return { q: `A cylinder has a volume of ${N(V)} cm^3.\nHow many litres does it hold?`, a: N(V / 1000) + ' litres',
          x: [['divided-by-100', N(V / 100) + ' litres', '1 litre is 1000 cm^3, not 100 cm^3.'], r.chance(0.5) ? ['divided-by-10', N(V / 10) + ' litres', '1 litre is 1000 cm^3, not 10 cm^3.'] : ['divided-by-10000', N(V / 10000) + ' litres', 'This is 10 times too small. Divide by 1000.']],
          why: `1000 cm^3 = 1 litre, so ${N(V)} ÷ 1000 = ${N(V / 1000)}.` };
      },
      'height-from-volume': (r) => {
        const k = r.int(3, 6), h = 2 * r.int(2, 6), K = k * k * h;
        return { q: `A cylinder has radius ${k} cm and volume ${P(K)} cm^3.\nWhat is its height?`, a: h + ' cm',
          x: [['divided-by-radius', K / k + ' cm', `This divides by ${k}. Divide by r^2, which is ${k * k}.`], ['divided-by-diameter', N(K / (2 * k)) + ' cm', `This divides by 2 × ${k}. Divide by r^2, which is ${k} × ${k} = ${k * k}.`]],
          why: `Area of circle = π × ${k}^2 = ${k * k}π. Height = ${K} ÷ ${k * k} = ${h}.` };
      },
      'twice-the-radius': (r) => {
        const k = r.int(2, 8), m = r.pick([2, 3]), h = r.pick([5, 8, 10, 12]);
        return { q: `Tin A has radius ${k} cm. Tin B has radius ${m * k} cm. Both are ${h} cm tall.\nHow many times as much does tin B hold?`, a: `${m * m} times`,
          x: [['same-as-the-radius', `${m} times`, `The radius is ${m} times as big, but it is squared in the formula.`], ['multiplied-three-ways', `${m ** 3} times`, `This multiplies by ${m} three times. The height has not changed.`]],
          why: `The radius is squared, so the volume is ${m} × ${m} = ${m * m} times as big.` };
      },
    },
    spot: {
      'diameter-as-radius': (r) => {
        const k = r.int(2, 6), h = r.int(3, 12), D = 2 * k;
        return { q: `Find the volume of the cylinder. ${PI}`, diagram: can(k, h, true), lines: [maybe(r, 'V = πr^2h'), [`r = ${D} cm`], `V = π × ${D}^2 × ${h} = π × ${D * D} × ${h}`, `= ${P(D * D * h)} cm^3`], got: P(D * D * h) + C3, a: P(k * k * h) + C3,
          why: `${D} cm goes all the way across the top, so it is the diameter.`, fix: [`r = ${D} ÷ 2 = ${k} cm`, `V = π × ${k * k} × ${h} = ${P(k * k * h)} cm^3`] };
      },
      'doubled-not-squared': (r) => {
        const k = r.int(3, 9), h = r.int(3, 12);
        return { q: `Find the volume of the cylinder. ${PI}`, diagram: can(k, h), lines: [maybe(r, 'V = πr^2h'), `V = π × ${k}^2 × ${h}`, [`${k}^2 = ${2 * k}`], `V = π × ${2 * k} × ${h} = ${P(2 * k * h)} cm^3`], got: P(2 * k * h) + C3, a: P(k * k * h) + C3,
          why: `${k}^2 means ${k} × ${k}, not ${k} × 2.`, fix: [`${k}^2 = ${k} × ${k} = ${k * k}`, `V = π × ${k * k} × ${h} = ${P(k * k * h)} cm^3`] };
      },
      'used-circumference': (r) => {
        const k = r.int(3, 8), h = r.int(3, 12);
        return { q: `Find the volume of the cylinder. ${PI}`, diagram: can(k, h), lines: [[`Area of circle = 2 × π × ${k} = ${P(2 * k)}`], maybe(r, 'Volume = area of circle × height'), `Volume = ${P(2 * k)} × ${h}`, `= ${P(2 * k * h)} cm^3`], got: P(2 * k * h) + C3, a: P(k * k * h) + C3,
          why: '2πr is the circumference. The area of a circle is πr^2.', fix: [`Area of circle = π × ${k}^2 = ${P(k * k)}`, `Volume = ${P(k * k)} × ${h} = ${P(k * k * h)} cm^3`] };
      },
      'squared-pi-too': (r) => {
        const k = r.pick([2, 3, 4, 5, 6, 10]), h = r.pick([5, 10, 20]), w = N(3.14 * k);
        return { q: `A cylinder has radius ${k} cm and height ${h} cm. Find its volume. Use π = 3.14.`, calc: true, lines: [`3.14 × ${k} = ${w}`, [`V = ${w}^2 × ${h}`], `= ${N(F.round(3.14 * k * 3.14 * k * h, 4))} cm^3`], got: N(F.round(3.14 * k * 3.14 * k * h, 4)) + C3, a: N(3.14 * k * k * h) + C3,
          why: 'Only the radius is squared, not 3.14 as well.', fix: [`V = 3.14 × ${k}^2 × ${h} = 3.14 × ${k * k} × ${h}`, `= ${N(3.14 * k * k * h)} cm^3`] };
      },
      'divided-by-100': (r) => {
        const k = r.pick([5, 10, 20]), h = r.pick([10, 20, 30, 40, 50]), V = 3.14 * k * k * h;
        return { q: `A cylinder has radius ${k} cm and height ${h} cm. How many litres does it hold? Use π = 3.14.`, calc: true, lines: [`V = 3.14 × ${k * k} × ${h}`, `= ${N(V)} cm^3`, [`${N(V)} cm^3 = ${N(V / 100)} litres`]], got: N(V / 100) + ' litres', a: N(V / 1000) + ' litres',
          why: '1 litre is 1000 cm^3, so divide by 1000.', fix: [`${N(V)} ÷ 1000 = ${N(V / 1000)}`, `It holds ${N(V / 1000)} litres`] };
      },
    },
  });

  /* ---------- 7.07.10 Surface area of a cylinder ---------- */
  play('7.07.10', {
    quick: {
      'curved-surface': (r) => {
        const k = r.int(3, 9), h = r.int(4, 12); if (2 * k * h + 2 * k * k === k * k * h) return null;
        return { q: `What is the area of the **curved** surface?\n${PI}`, a: P(2 * k * h) + C2, diagram: can(k, h),
          x: [r.chance(0.5) ? ['forgot-the-2', P(k * h) + C2, `This uses π × ${k}. The distance round the cylinder is 2 × π × ${k}.`] : ['added-the-ends', P(2 * k * h + 2 * k * k) + C2, 'This adds the two circles. The question asks for the curved surface only.'], ['found-volume', P(k * k * h) + C2, 'This is πr^2h, the volume.']],
          why: `Curved surface = 2πrh = 2 × π × ${k} × ${h} = ${P(2 * k * h)}.` };
      },
      'total-surface': (r) => {
        const k = r.int(2, 7), h = r.int(3, 12), c = 2 * k * h, e = k * k; if (k === h) return null;
        return { q: `The cylinder is closed at both ends.\nWhat is its **total** surface area? ${PI}`, a: P(c + 2 * e) + C2, diagram: can(k, h),
          x: [['one-end-only', P(c + e) + C2, 'This adds only one circle. A closed cylinder has two circular ends.'], ['curved-only', P(c) + C2, 'This is only the curved surface. Add the two circular ends.']],
          why: `Curved: 2 × π × ${k} × ${h} = ${P(c)}. Two ends: 2 × π × ${k}^2 = ${P(2 * e)}. Total ${P(c + 2 * e)}.` };
      },
      'open-tin': (r) => {
        const k = r.int(2, 7), h = r.int(4, 12), c = 2 * k * h, e = k * k;
        return { q: `This tin has a base but **no lid**.\nWhat is the total area of its outside? ${PI}`, a: P(c + e) + C2, diagram: can(k, h),
          x: [['counted-the-lid', P(c + 2 * e) + C2, 'This counts two circles. With no lid there is only one.'], ['forgot-the-base', P(c) + C2, 'This is only the curved surface. The base is a circle too.']],
          why: `Curved: ${P(c)}. One circle: π × ${k}^2 = ${P(e)}. Total ${P(c + e)}.` };
      },
      'unrolled-width': (r) => {
        const k = r.int(2, 10), h = r.int(5, 20);
        return { q: `The curved surface is cut and unrolled to make a rectangle ${h} cm tall.\nHow wide is the rectangle? ${PI}`, a: P(2 * k) + ' cm', diagram: can(k, h),
          x: [['used-diameter', 2 * k + ' cm', 'This is the distance across the circle. The rectangle goes all the way **round** it.'], ['used-radius-once', P(k) + ' cm', `This is π × radius. The distance round the circle is 2 × π × ${k}.`]],
          why: `The width is the circumference of the circle: 2 × π × ${k} = ${P(2 * k)}.` };
      },
      'given-the-diameter': (r) => {
        const k = r.int(2, 7), h = r.int(4, 15), v = 3.14 * 2 * k * h;
        return { q: `A label covers the curved surface of this tin.\nWhat is the area of the label? Use π = 3.14.`, a: N(v) + C2, calc: true, diagram: can(k, h, true),
          x: [['used-diameter-as-radius', N(2 * v) + C2, `This doubles ${2 * k} cm, but that is already the diameter.`], k > 2 && k !== 4 && r.chance(0.5) ? ['found-volume', N(3.14 * k * k * h) + C2, `This is 3.14 × ${k}^2 × ${h}, the volume. The label is the curved surface.`] : ['halved-too-much', N(v / 2) + C2, `This uses 3.14 × ${k}. The distance round the tin is 3.14 × ${2 * k}.`]],
          why: `Distance round the tin = 3.14 × ${2 * k} = ${N(6.28 * k)}. Area = ${N(6.28 * k)} × ${h} = ${N(v)}.` };
      },
      'height-from-area': (r) => {
        const k = r.int(2, 8), h = 2 * r.int(2, 6), K = 2 * k * h;
        return { q: `A cylinder has radius ${k} cm. Its curved surface area is ${P(K)} cm^2.\nWhat is its height?`, a: h + ' cm',
          x: [['forgot-the-2', 2 * h + ' cm', `This divides by ${k}. Curved area = 2πrh, so divide by 2 × ${k}.`], r.chance(0.4) ? ['doubled-instead', 4 * h + ' cm', `This divides by ${k} and then doubles. Divide by 2 × ${k} = ${2 * k}.`] : ['used-diameter', h / 2 + ' cm', `This divides by ${4 * k}. ${k} cm is already the radius, so divide by 2 × ${k} = ${2 * k}.`]],
          why: `2 × π × ${k} × h = ${P(K)}, so ${2 * k} × h = ${K}. h = ${K} ÷ ${2 * k} = ${h}.` };
      },
    },
    spot: {
      'one-end-only': (r) => {
        const k = r.int(2, 7), h = r.int(3, 12), c = 2 * k * h, e = k * k;
        return { q: `Find the total surface area of this closed cylinder. ${PI}`, diagram: can(k, h), lines: [`Curved surface = 2 × π × ${k} × ${h} = ${P(c)}`, `One circle = π × ${k}^2 = ${P(e)}`, [`Total = ${P(c)} + ${P(e)} = ${P(c + e)} cm^2`]], got: P(c + e) + C2, a: P(c + 2 * e) + C2,
          why: 'A closed cylinder has a circle at the top and a circle at the bottom.', fix: [`Two circles = 2 × ${P(e)} = ${P(2 * e)}`, `Total = ${P(c)} + ${P(2 * e)} = ${P(c + 2 * e)} cm^2`] };
      },
      'rectangle-width': (r) => {
        const k = r.int(2, 8), h = r.int(4, 15), D = 2 * k;
        return { q: `Find the area of the curved surface. ${PI}`, diagram: can(k, h), lines: ['The curved surface unrolls to a rectangle', [`Width of rectangle = 2 × ${k} = ${D} cm`], `Area = ${D} × ${h} = ${D * h} cm^2`], got: D * h + C2, a: P(D * h) + C2,
          why: `${D} cm is the distance across the circle. The rectangle goes round it, so its width is the circumference.`, fix: [`Width of rectangle = 2 × π × ${k} = ${P(D)} cm`, `Area = ${P(D)} × ${h} = ${P(D * h)} cm^2`] };
      },
      'diameter-as-radius': (r) => {
        const k = r.int(2, 7), h = r.int(3, 12), D = 2 * k;
        return { q: `Find the area of the curved surface. ${PI}`, diagram: can(k, h, true), lines: [[`r = ${D} cm`], maybe(r, 'Curved surface area = 2πrh'), `2 × π × ${D} × ${h} = ${P(2 * D * h)}`, `Area = ${P(2 * D * h)} cm^2`], got: P(2 * D * h) + C2, a: P(D * h) + C2,
          why: `${D} cm goes all the way across the top, so it is the diameter.`, fix: [`r = ${D} ÷ 2 = ${k} cm`, `2 × π × ${k} × ${h} = ${P(D * h)}`, `Area = ${P(D * h)} cm^2`] };
      },
      'used-volume-formula': (r) => {
        const k = r.int(3, 8), h = r.int(3, 12);
        return { q: `Find the area of the curved surface. ${PI}`, diagram: can(k, h), lines: [['Curved surface area = πr^2h'], `= π × ${k}^2 × ${h}`, `= ${P(k * k * h)} cm^2`], got: P(k * k * h) + C2, a: P(2 * k * h) + C2,
          why: 'πr^2h is the volume. The curved surface area is 2πrh.', fix: [`2πrh = 2 × π × ${k} × ${h}`, `= ${P(2 * k * h)} cm^2`] };
      },
      'counted-the-lid': (r) => {
        const k = r.int(2, 7), h = r.int(4, 12), c = 2 * k * h, e = k * k;
        return { q: `A tin has a base but no lid. Its radius is ${k} cm and its height is ${h} cm. Find the total area of its outside. ${PI}`, lines: [`Curved surface = 2 × π × ${k} × ${h} = ${P(c)}`, [`Circles = 2 × π × ${k}^2 = ${P(2 * e)}`], `Total = ${P(c)} + ${P(2 * e)} = ${P(c + 2 * e)} cm^2`], got: P(c + 2 * e) + C2, a: P(c + e) + C2,
          why: 'There is no lid, so there is only one circle.', fix: [`One circle = π × ${k}^2 = ${P(e)}`, `Total = ${P(c)} + ${P(e)} = ${P(c + e)} cm^2`] };
      },
    },
  });
})();
