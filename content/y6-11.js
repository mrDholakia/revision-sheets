/* Year 6 · Unit 6.11 Area and Perimeter */
(function () {
  const { topic, fmt: F } = RS;
  // School method: π ≈ 3.14 (the summary sheet uses 3.14). All 3.14 answers below are exact decimals.
  const N = (v) => F.n(F.round(v, 4));
  const FILL = [226, 235, 250], SHADE = [200, 214, 236];
  const lab = (d, s, x, y, o = {}) => d.text(s, x, y, Object.assign({ size: 8 }, o));
  const sq = (u) => ' ' + u + '^2';
  const PI = 3.14;

  /* ---------- drawing helpers ---------- */
  // trapezium: parallel sides top a, bottom b (labels), height h; slant label optional
  function trapezium(d, a, b, h, o = {}) {
    const x0 = o.x || 8, y0 = o.y || 4, BW = o.bw || 44, TW = o.tw || 26, H = o.hh || 22, off = o.off != null ? o.off : 6;
    const P = [[x0 + off, y0], [x0 + off + TW, y0], [x0 + BW, y0 + H], [x0, y0 + H]];
    d.poly(P, { fill: FILL });
    d.line(P[0][0], y0, P[0][0], y0 + H, { dash: true, w: 0.3 }); d.rightAngle(P[0][0], y0 + H, 0, 90, 2.2);
    lab(d, a, x0 + off + TW / 2, y0 - 2.4); lab(d, b, x0 + BW / 2, y0 + H + 2.8);
    lab(d, h, P[0][0] + 1.2, y0 + H / 2, { align: 'left' });
    if (o.slant) lab(d, o.slant, (P[1][0] + P[2][0]) / 2 + 1.5, y0 + H / 2, { align: 'left' });
  }
  // kite with dashed diagonals
  function kite(d, p, q, o = {}) {
    const cx = o.cx || 28, top = o.y || 3, W = o.w || 30, H = o.h || 30, k = 0.33;
    const P = [[cx, top], [cx + W / 2, top + H * k], [cx, top + H], [cx - W / 2, top + H * k]];
    d.poly(P, { fill: FILL });
    d.line(cx, top, cx, top + H, { dash: true, w: 0.3 }); d.line(cx - W / 2, top + H * k, cx + W / 2, top + H * k, { dash: true, w: 0.3 });
    d.rightAngle(cx, top + H * k, 0, 270, 2);
    lab(d, p, cx + 1.2, top + H * 0.68, { align: 'left' }); lab(d, q, cx + W / 4, top + H * k - 2.2);
  }
  // rectangle with optional labels
  function rect(d, x, y, w, h, o = {}) {
    d.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], o.fill ? { fill: o.fill } : {});
    if (o.top) lab(d, o.top, x + w / 2, y - 2.4);
    if (o.side) lab(d, o.side, x + w + 1.2, y + h / 2, { align: 'left' });
  }
  // border: outer rectangle shaded, inner white
  function border(d, outer, inner, o = {}) {
    const x = 4, y = 4, W = o.W || 44, H = o.H || 30, bx = o.bx || 6, by = o.by || 6;
    d.poly([[x, y], [x + W, y], [x + W, y + H], [x, y + H]], { fill: SHADE });
    d.poly([[x + bx, y + by], [x + W - bx, y + by], [x + W - bx, y + H - by], [x + bx, y + H - by]], { fill: [255, 255, 255] });
    lab(d, outer[0], x + W / 2, y - 2.3); lab(d, outer[1], x + W + 1.2, y + H / 2, { align: 'left' });
    if (inner) { lab(d, inner[0], x + W / 2, y + by + 2.6); lab(d, inner[1], x + W - bx - 1.2, y + H / 2, { align: 'right' }); }
    if (o.gap) { // the border width as a measurement: a line with arrow heads at both ends
      const gx = x + W / 2 + 10, y0 = y + H - by, y1 = y + H, ah = Math.min(1, by / 3);
      d.line(gx, y0, gx, y1, { w: 0.25 });
      d.line(gx - 0.7, y0 + ah, gx, y0, { w: 0.25 }); d.line(gx + 0.7, y0 + ah, gx, y0, { w: 0.25 });
      d.line(gx - 0.7, y1 - ah, gx, y1, { w: 0.25 }); d.line(gx + 0.7, y1 - ah, gx, y1, { w: 0.25 });
      lab(d, o.gap, gx + 1.2, y0 + by / 2, { align: 'left', size: 7 });
    }
  }

  topic('6.11.01', {
    title: 'Area of trapeziums and kites',
    notes: [
      'Trapezium: **add the parallel sides, halve, then multiply by the height**.',
      'A = {(a + b)|2} × h, where h is the **perpendicular** height.',
      'Kite: **half of one diagonal times the other**. A = {1|2} × diagonal × diagonal.',
      'Area is in square units: cm^2 or m^2.',
    ],
    example: {
      q: 'Find the area of this trapezium.',
      diagram: { h: 31, draw: (d) => trapezium(d, '7 cm', '13 cm', '4 cm', { y: 4, hh: 22, off: 9, tw: 26, slant: '5 cm' }) },
      steps: ['a = 7, b = 13, h = 4 (not the 5 cm sides)', 'A = {(7 + 13)|2} × 4', '= {20|2} × 4 = 10 × 4 = 40'],
      a: '40 cm^2',
    },
    tips: ['Use the **perpendicular** height, not a slanting side. Slanting sides are not used.', 'Kite: multiply the diagonals, then halve. Do not forget to halve!'],
    support: (r) => {
      const a = r.int(2, 8), b = a + r.int(2, 6), h = (a + b) % 2 ? r.pick([2, 4, 6, 8]) : r.int(2, 9), p = r.int(2, 6) * 2, q = r.int(3, 10);
      return { q: 'Find the area of each shape.', diagram: { w: 60, h: 32, draw: (d) => trapezium(d, a + ' cm', b + ' cm', h + ' cm') }, calc: false, parts: [
        { q: 'The trapezium.', a: N(((a + b) / 2) * h) + sq('cm'), w: [a + ' + ' + b + ' = ' + (a + b), (a + b) + ' ÷ 2 = ' + N((a + b) / 2), N((a + b) / 2) + ' × ' + h + ' = ' + N(((a + b) / 2) * h)] },
        { q: 'A kite with diagonals ' + p + ' cm and ' + q + ' cm.', a: (p * q) / 2 + sq('cm'), w: [p + ' × ' + q + ' = ' + p * q, p * q + ' ÷ 2 = ' + (p * q) / 2] },
      ] };
    },
    core: (r) => {
      // the slanting side, the height and the overhang on that side make a right-angled triangle (3-4-5 family or 5-12-13),
      // and the overhang is less than b − a, so the lengths fit the trapezium drawn
      let a, b, ov, h, sl, t0 = 0;
      do { [ov, h, sl] = r.pick([[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13]]); a = r.int(3, 12); b = a + ov + r.int(1, 3); } while ((a + b) % 2 && h % 2 && ++t0 < 200);
      const u = r.pick(['cm', 'm']);
      const p = r.int(4, 15), q = r.int(3, 8) * 2;
      return { q: 'Not drawn accurately.', diagram: { w: 60, h: 32, draw: (d) => trapezium(d, a + ' ' + u, b + ' ' + u, h + ' ' + u, { slant: sl + ' ' + u }) }, calc: false, parts: [
        { q: 'Find the area of the trapezium.', a: N(((a + b) / 2) * h) + sq(u), w: ['(' + a + ' + ' + b + ') ÷ 2 = ' + N((a + b) / 2), N((a + b) / 2) + ' × ' + h + ' = ' + N(((a + b) / 2) * h), 'The slanting side ' + sl + ' ' + u + ' is not needed'] },
        { q: 'A kite has diagonals of ' + p + ' ' + u + ' and ' + q + ' ' + u + '. Find its area.', a: (p * q) / 2 + sq(u), w: ['{1|2} × ' + p + ' × ' + q + ' = ' + (p * q) / 2] },
      ] };
    },
    extend: (r) => {
      const a = r.int(3, 9), b = a + r.int(1, 4) * 2, h = r.int(3, 12), A = ((a + b) / 2) * h;
      const p = r.int(4, 12), q = r.int(3, 9) * 2, K = (p * q) / 2;
      return { q: 'Work out the missing lengths.', calc: false, parts: [
        { q: 'A trapezium has area ' + A + ' cm^2. Its parallel sides are ' + a + ' cm and ' + b + ' cm. Find its height.', a: h + ' cm', w: ['(' + a + ' + ' + b + ') ÷ 2 = ' + (a + b) / 2, (a + b) / 2 + ' × h = ' + A, 'h = ' + A + ' ÷ ' + (a + b) / 2 + ' = ' + h] },
        { q: 'A kite has area ' + K + ' cm^2. One diagonal is ' + q + ' cm. How long is the other diagonal?', a: p + ' cm', w: ['{1|2} × ' + q + ' = ' + q / 2, q / 2 + ' × other = ' + K, K + ' ÷ ' + q / 2 + ' = ' + p] },
      ] };
    },
  });

  topic('6.11.02', {
    title: 'Missing sides from the area',
    notes: [
      'Write the **formula**, put in what you know, then use **inverse operations**.',
      'Rectangle: length = area ÷ width.  Square: side = √area.',
      'Parallelogram: base = area ÷ perpendicular height.',
      'Triangle: **double the area first**, then divide by the base.',
    ],
    example: {
      q: 'A triangle has an area of 36 cm^2 and a base of 9 cm. Find its perpendicular height, h.',
      steps: ['{1|2} × 9h = 36', '× 2:  9h = 72', '÷ 9:  h = 8', 'Check: {1|2} × 9 × 8 = 36 ✓'],
      a: 'The height is 8 cm',
    },
    tips: ['For a triangle, **double** the area before you divide, or your answer will be half what it should be.', 'Check: put your answer back into the formula.'],
    support: (r) => {
      const l = r.int(3, 12), w = r.int(2, l - 1), s = r.int(3, 12);
      return { q: 'Find the missing lengths. Not drawn accurately.', diagram: { w: 40, h: 26, draw: (d) => { rect(d, 4, 5, 26, 16, { fill: FILL, top: l + ' cm', side: '? cm' }); lab(d, 'Area = ' + l * w + ' cm^2', 17, 13, { size: 7 }); } }, calc: false, parts: [
        { q: 'The rectangle has area ' + l * w + ' cm^2. Find its width.', a: w + ' cm', w: [l * w + ' ÷ ' + l + ' = ' + w] },
        { q: 'A square has area ' + s * s + ' cm^2. How long is each side?', a: s + ' cm', w: ['Which number times itself is ' + s * s + '?', s + ' × ' + s + ' = ' + s * s] },
      ] };
    },
    core: (r) => {
      const b = r.int(3, 12), h = r.int(2, 10), A = (b * h) / 2;
      const pb = r.int(4, 12), ph = r.int(3, 9), u = r.pick(['cm', 'm']);
      return { calc: false, parts: [
        { q: 'A triangle has area ' + N(A) + ' ' + u + '^2 and base ' + b + ' ' + u + '. Find its height.', a: h + ' ' + u, w: ['Double the area: ' + N(A) + ' × 2 = ' + b * h, b * h + ' ÷ ' + b + ' = ' + h] },
        { q: 'A parallelogram has area ' + pb * ph + ' ' + u + '^2 and perpendicular height ' + ph + ' ' + u + '. Find the length of its base.', a: pb + ' ' + u, w: ['Area = base × height', pb * ph + ' ÷ ' + ph + ' = ' + pb] },
      ] };
    },
    extend: (r) => {
      let l, w; do { w = r.int(2, 9); l = r.int(w + 1, 14); } while ((l + w) % 2);
      const P = 2 * (l + w), s = P / 4;
      return { q: 'A rectangle has area ' + l * w + ' cm^2 and width ' + w + ' cm.', calc: false, parts: [
        { q: 'Find the perimeter of the rectangle.', a: P + ' cm', w: ['Length = ' + l * w + ' ÷ ' + w + ' = ' + l, 'Perimeter = ' + l + ' + ' + w + ' + ' + l + ' + ' + w + ' = ' + P] },
        { q: 'A square has the same perimeter as the rectangle. Which shape has the bigger area, and by how much?', a: 'The square, by ' + (s * s - l * w) + sq('cm'), w: ['Square side = ' + P + ' ÷ 4 = ' + s, 'Square area = ' + s + ' × ' + s + ' = ' + s * s, s * s + ' − ' + l * w + ' = ' + (s * s - l * w)] },
      ] };
    },
  });

  topic('6.11.03', {
    title: 'Area of borders',
    notes: [
      'A **border** is a strip around the edge of a shape, like a path round a lawn.',
      'Shaded area = **outside area − inside area**.',
      'Border round the outside: outside length = inside length + 2 × border width.',
      'Border round the inside edge: inside length = outside length − 2 × border width.',
    ],
    example: {
      q: 'A picture 30 cm by 20 cm has a frame 5 cm wide all the way round. Find the area of the frame.',
      steps: ['Outside size: 30 + 10 = 40 cm by 20 + 10 = 30 cm', 'Outside area = 40 × 30 = 1200 cm^2.  Picture = 30 × 20 = 600 cm^2', 'Frame = outside − inside = 1200 − 600'],
      a: '600 cm^2',
    },
    tips: ['A border 5 cm wide makes each side **10 cm** longer: add the width twice.', 'You need **two** areas and you must subtract them.'],
    support: (r) => {
      const W = r.int(8, 16), H = r.int(6, W - 1), b = r.int(1, 2), w = W - 2 * b, h = H - 2 * b;
      return { q: 'A photo is in a frame. The shaded part is the frame. Not drawn accurately.', diagram: { w: 60, h: 38, draw: (d) => border(d, [W + ' cm', H + ' cm'], [w + ' cm', h + ' cm']) }, calc: false, parts: [
        { q: 'Find the area of the whole frame, including the photo.', a: W * H + sq('cm'), w: [W + ' × ' + H + ' = ' + W * H] },
        { q: 'Find the area of the shaded part.', a: W * H - w * h + sq('cm'), w: ['Photo: ' + w + ' × ' + h + ' = ' + w * h, W * H + ' − ' + w * h + ' = ' + (W * H - w * h)] },
      ] };
    },
    core: (r) => {
      const L = r.int(6, 15), Wd = r.int(4, L - 1), p = r.int(1, 2), oL = L + 2 * p, oW = Wd + 2 * p;
      return { q: 'A rectangular lawn is ' + L + ' m long and ' + Wd + ' m wide. A path ' + p + ' m wide goes all the way round the outside of the lawn.', calc: false, parts: [
        { q: 'Find the length and width of the outside edge of the path.', a: oL + ' m by ' + oW + ' m', w: [L + ' + ' + p + ' + ' + p + ' = ' + oL, Wd + ' + ' + p + ' + ' + p + ' = ' + oW] },
        { q: 'Find the area of the path.', a: oL * oW - L * Wd + sq('m'), w: ['Outside: ' + oL + ' × ' + oW + ' = ' + oL * oW, 'Lawn: ' + L + ' × ' + Wd + ' = ' + L * Wd, oL * oW + ' − ' + L * Wd + ' = ' + (oL * oW - L * Wd)] },
      ] };
    },
    extend: (r) => {
      const W = r.int(10, 20), H = r.int(8, W), b = r.int(1, 3), w = W - 2 * b, h = H - 2 * b, k = r.int(2, 9), A = W * H - w * h;
      return { q: 'A garden is ' + W + ' m by ' + H + ' m. A flower bed ' + b + ' m wide runs all round the inside edge. The rest is lawn.', diagram: { w: 60, h: 38, draw: (d) => { const s = Math.min(44 / W, 30 / H), bw = Math.max(3, b * s); border(d, [W + ' m', H + ' m'], null, { gap: b + ' m', W: W * s, H: H * s, bx: bw, by: bw }); } }, calc: false, parts: [
        { q: 'Find the area of the flower bed.', a: A + sq('m'), w: ['Garden: ' + W + ' × ' + H + ' = ' + W * H, 'Lawn: ' + W + ' − ' + 2 * b + ' = ' + w + ',  ' + H + ' − ' + 2 * b + ' = ' + h, W * H + ' − ' + w + ' × ' + h + ' = ' + W * H + ' − ' + w * h + ' = ' + A] },
        { q: 'Compost costs £' + k + ' for each m^2 of flower bed. Find the total cost.', a: '£' + A * k, w: [A + ' × £' + k + ' = £' + A * k] },
      ] };
    },
  });

  /* ---------- circle parts ---------- */
  const CX = 30, CY = 19, CR = 15, rad = (a) => (a * Math.PI) / 180, at = (a, rr = CR) => [CX + rr * Math.cos(rad(a)), CY - rr * Math.sin(rad(a))];
  const PARTS = {
    radius: (d) => { const p = at(30); d.line(CX, CY, p[0], p[1], { w: 0.5 }); return at(30, CR * 0.55).map((v, i) => v + [0, -2.2][i]); },
    diameter: (d) => { const p = at(90), q = at(270); d.line(p[0], p[1], q[0], q[1], { w: 0.5 }); return [CX - 2.4, CY + 7]; },
    chord: (d) => { const p = at(195), q = at(250); d.line(p[0], p[1], q[0], q[1], { w: 0.5 }); return at(222, CR * 0.62); },
    arc: (d) => { d.arc(CX, CY, CR, 110, 160, { w: 1.1 }); return at(135, CR + 3); },
    sector: (d) => { const pts = [[CX, CY]]; for (let a = 290; a <= 340; a += 5) pts.push(at(a)); d.poly(pts, { fill: SHADE }); return at(315, CR * 0.6); },
  };
  const DESC = {
    radius: 'a straight line from the centre to the edge of the circle', diameter: 'a straight line across the circle through the centre', chord: 'a straight line joining two points on the circumference, which does not have to pass through the centre',
    arc: 'a curved section of the circumference', sector: 'a slice between two radii and an arc, like a slice of pizza', circumference: 'the distance all the way round the circle',
  };
  const partsDiagram = (names) => ({ w: 60, h: 38, draw: (d) => {
    if (names.includes('sector')) PARTS.sector(d);
    d.circle(CX, CY, CR, { w: 0.4 }); d.circle(CX, CY, 0.5, { fill: [30, 30, 30] });
    names.forEach((nm, i) => { if (nm === 'sector') { const p = at(315, CR * 0.6); lab(d, 'ABC'[i], p[0], p[1], { bold: true }); } else { const p = PARTS[nm](d); lab(d, 'ABC'[i], p[0], p[1], { bold: true }); } });
  } });

  topic('6.11.04', {
    title: 'Parts of a circle',
    notes: [
      'The **radius** goes from the centre to the edge. The **diameter** goes across through the centre.',
      'Diameter = 2 × radius.  Radius = diameter ÷ 2.',
      'The **circumference** is the distance all the way round.',
      'A **chord** joins two points on the edge. An **arc** is part of the circumference. A **sector** is a slice.',
    ],
    example: {
      q: 'A round clock face has a diameter of 0.9 m. (a) What is its radius in cm? (b) A line goes from edge to edge, not through the centre. What is it called?',
      steps: ['(a) r = d ÷ 2 = 0.9 ÷ 2 = 0.45 m = 45 cm', '(b) A line joining two points on the edge is a chord'],
      a: '(a) 45 cm   (b) a chord',
    },
    tips: ['The radius is **half** the diameter, not double it.', 'A chord does not have to pass through the centre. The diameter is the **longest** chord.'],
    support: (r) => {
      const names = r.shuffle(['radius', 'diameter', 'chord', 'arc', 'sector']).slice(0, 3), rr = r.int(3, 15);
      return { q: 'Look at the circle.', diagram: partsDiagram(names), calc: false, parts: [
        { q: 'Name the parts labelled A, B and C.', a: 'A: ' + names[0] + ',  B: ' + names[1] + ',  C: ' + names[2] },
        { q: 'A circle has radius ' + rr + ' cm. What is its diameter?', a: 2 * rr + ' cm', w: ['2 × ' + rr + ' = ' + 2 * rr] },
      ] };
    },
    core: (r) => {
      const rr = r.dec(2, 9, 1), dd = r.int(5, 25) * 2 + r.pick([0, 1]), part = r.pick(Object.keys(DESC));
      return { calc: false, parts: [
        { q: 'A circle has radius ' + N(rr) + ' cm. Find its diameter.', a: N(2 * rr) + ' cm', w: ['2 × ' + N(rr) + ' = ' + N(2 * rr)] },
        { q: 'A circle has diameter ' + dd + ' mm. Find its radius.', a: N(dd / 2) + ' mm', w: [dd + ' ÷ 2 = ' + N(dd / 2)] },
        { q: 'What is the name for ' + DESC[part] + '?', a: part.charAt(0).toUpperCase() + part.slice(1) },
      ] };
    },
    extend: (r) => {
      const k = r.int(2, 4), rr = r.int(2, 9), dd = 2 * rr, L = k * dd;
      return { q: k + ' identical circles fit exactly in a row inside a rectangle. The rectangle is ' + L + ' cm long. Each circle touches the sides of the rectangle.', diagram: { w: 60, h: 24, draw: (d) => { const s = 52 / (2 * k), y0 = 4; d.poly([[4, y0], [4 + 2 * k * s, y0], [4 + 2 * k * s, y0 + 2 * s], [4, y0 + 2 * s]]); for (let i = 0; i < k; i++) d.circle(4 + s + 2 * i * s, y0 + s, s); lab(d, L + ' cm', 4 + k * s, y0 + 2 * s + 2.8); } }, calc: false, parts: [
        { q: 'Find the radius of each circle.', a: rr + ' cm', w: ['Diameter = ' + L + ' ÷ ' + k + ' = ' + dd, 'Radius = ' + dd + ' ÷ 2 = ' + rr] },
        { q: 'Find the area and the perimeter of the rectangle.', a: 'Area ' + L * dd + ' cm^2,  perimeter ' + 2 * (L + dd) + ' cm', w: ['Width = one diameter = ' + dd + ' cm', L + ' × ' + dd + ' = ' + L * dd, '2 × (' + L + ' + ' + dd + ') = ' + 2 * (L + dd)] },
      ] };
    },
  });

  topic('6.11.05', {
    title: 'Radius, circumference and area',
    notes: [
      'For every circle, **circumference ÷ diameter = π** (pi) = 3.14159... The decimals never end.',
      '3.14 and {22|7} are close **approximations** to π. C is a bit more than 3 × d.',
      'The area is a bit more than **3 squares** with sides as long as the radius: A = π × r × r.',
      'Radius × 2: circumference × 2, but area × **4** (2 × 2).',
    ],
    example: {
      q: 'A circle has diameter 10 cm. Estimate its circumference, then work it out using π ≈ 3.14.',
      steps: ['Estimate: about 3 × 10 = 30 cm', 'C = π × d = 3.14 × 10 = 31.4', '31.4 is a bit more than 30 ✓'],
      a: 'About 30 cm;  31.4 cm',
    },
    tips: ['π is **not** exactly 3.14 or {22|7}, so answers using them are approximate too.'],
    support: (r) => {
      const rr = r.int(2, 9), dd = r.int(4, 30), c = r.int(4, 20) * 3;
      return { calc: false, parts: [
        { q: 'A circle has radius ' + rr + ' cm. What is its diameter?', a: 2 * rr + ' cm', w: ['2 × ' + rr + ' = ' + 2 * rr] },
        { q: 'A circle has diameter ' + dd + ' cm. Estimate its circumference.', a: 'About ' + 3 * dd + ' cm (a bit more)', w: ['About 3 × the diameter: 3 × ' + dd + ' = ' + 3 * dd] },
        { q: 'A circle has circumference about ' + c + ' cm. Estimate its diameter.', a: 'About ' + c / 3 + ' cm (a bit less)', w: ['Circumference ÷ 3: ' + c + ' ÷ 3 = ' + c / 3] },
      ] };
    },
    core: (r) => {
      const k = r.pick([1, 2, 5]), dd = 10 * k, C = F.round(31.4 * k, 4), rr = r.int(2, 9), m = r.pick([2, 3]);
      return { calc: false, parts: [
        { q: r.name() + ' measures a plate. The diameter is ' + dd + ' cm and the circumference is ' + N(C) + ' cm. Work out circumference ÷ diameter. What is this number called?', a: '3.14, which is (about) π', w: [N(C) + ' ÷ ' + dd + ' = 3.14'] },
        { q: 'Circle P has radius ' + rr + ' cm. Circle Q has radius ' + m * rr + ' cm. How many times longer is the circumference of Q?', a: m + ' times', w: ['Q\'s radius is ' + m + ' times as big', 'C = 2 × π × r, so the circumference is also ' + m + ' times as big'] },
      ] };
    },
    extend: (r) => {
      const rr = r.pick([1, 2, 3, 5]), m = r.pick([2, 3]), A1 = F.round(PI * rr * rr, 4), A2 = F.round(PI * m * m * rr * rr, 4), nm = r.name();
      const side = r.pick([4, 6, 10, 20]), cr = side / 2, CA = F.round(PI * cr * cr, 4);
      return { q: 'Use π ≈ 3.14.', calc: false, parts: [
        { q: nm + ' says: "If you multiply the radius by ' + m + ', the area is multiplied by ' + m + '." Use circles with radius ' + rr + ' cm and ' + m * rr + ' cm to show ' + nm + ' is wrong.', a: N(A1) + ' cm^2 and ' + N(A2) + ' cm^2: the area is ' + m * m + ' times as big', w: ['3.14 × ' + rr + ' × ' + rr + ' = ' + N(A1), '3.14 × ' + m * rr + ' × ' + m * rr + ' = ' + N(A2), N(A2) + ' ÷ ' + N(A1) + ' = ' + m * m + ' (' + m + ' × ' + m + ')'] },
        { q: 'A circle fits exactly inside a square with sides of ' + side + ' cm. Is its area more or less than ' + side * side + ' cm^2? Work it out.', a: 'Less: ' + N(CA) + ' cm^2', w: ['r = ' + side + ' ÷ 2 = ' + cr, '3.14 × ' + cr + ' × ' + cr + ' = 3.14 × ' + cr * cr + ' = ' + N(CA), 'The square is ' + side + ' × ' + side + ' = ' + side * side] },
      ] };
    },
  });

  topic('6.11.06', {
    title: 'Circumference and area formulae',
    notes: [
      'Circumference: **C = π × d** (or C = 2 × π × r).',
      'Area: **A = π × r^2**, and r^2 means r × r.',
      'Use the π the question gives (3.14, or the π button). Area is in cm^2; circumference in cm.',
      'If you are given the diameter, halve it to get the radius for the area.',
    ],
    example: {
      q: 'A circle has a radius of 7 cm. Find its circumference and its area, using π ≈ 3.14.',
      steps: ['C = 2 × 3.14 × 7 = 43.96 cm', 'r^2 = 7 × 7 = 49', 'A = 3.14 × 49 = 153.86'],
      a: 'C = 43.96 cm,  A = 153.86 cm^2',
    },
    tips: ['A = πr^2 uses the radius, so halve a diameter first. C = πd uses the diameter, so double a radius first.', 'r^2 means r × r, **not** r × 2.', 'Semicircle: half the circle. For its perimeter, add the diameter (the straight edge).'],
    support: (r) => {
      const dd = r.pick([2, 3, 4, 5, 6, 10, 20]), rr = r.pick([1, 2, 3, 4, 5, 10]);
      return { q: 'Use π ≈ 3.14.', calc: false, parts: [
        { q: 'Find the circumference of a circle with diameter ' + dd + ' cm.', a: N(PI * dd) + ' cm', w: ['C = π × d = 3.14 × ' + dd + ' = ' + N(PI * dd)] },
        { q: 'Find the area of a circle with radius ' + rr + ' cm.', a: N(PI * rr * rr) + ' cm^2', w: ['A = π × r × r = 3.14 × ' + rr + ' × ' + rr, '= 3.14 × ' + rr * rr + ' = ' + N(PI * rr * rr)] },
      ] };
    },
    core: (r) => {
      const rr = r.pick([2, 3, 4, 5, 6, 10]), dd = 2 * rr, u = r.pick(['cm', 'm']);
      return { q: 'A circle has a diameter of ' + dd + ' ' + u + '. Use π ≈ 3.14.', diagram: { w: 40, h: 30, draw: (d) => { d.circle(18, 15, 13, { fill: FILL }); d.line(5, 15, 31, 15, { w: 0.4 }); d.circle(18, 15, 0.5, { fill: [30, 30, 30] }); lab(d, dd + ' ' + u, 18, 12.5, { size: 7.5 }); } }, calc: false, parts: [
        { q: 'Find the circumference.', a: N(PI * dd) + ' ' + u, w: ['C = 3.14 × ' + dd + ' = ' + N(PI * dd)] },
        { q: 'Find the area.', a: N(PI * rr * rr) + ' ' + u + '^2', w: ['r = ' + dd + ' ÷ 2 = ' + rr, 'A = 3.14 × ' + rr + ' × ' + rr + ' = 3.14 × ' + rr * rr + ' = ' + N(PI * rr * rr)] },
      ] };
    },
    extend: (r) => {
      const rr = r.pick([2, 3, 4, 5, 6, 8, 10]), dd = 2 * rr, A = F.round((PI * rr * rr) / 2, 4), arc = F.round((PI * dd) / 2, 4), P = F.round(arc + dd, 4);
      return { q: 'The shape is a semicircle with diameter ' + dd + ' cm. Use π ≈ 3.14.', diagram: { w: 44, h: 26, draw: (d) => { const pts = []; for (let a = 0; a <= 180; a += 6) pts.push([20 + 16 * Math.cos(rad(a)), 20 - 16 * Math.sin(rad(a))]); d.poly(pts, { fill: FILL }); lab(d, dd + ' cm', 20, 22.6, { size: 7.5 }); } }, calc: false, parts: [
        { q: 'Find the area of the semicircle.', a: N(A) + ' cm^2', w: ['Whole circle: 3.14 × ' + rr + ' × ' + rr + ' = ' + N(PI * rr * rr), 'Half: ' + N(PI * rr * rr) + ' ÷ 2 = ' + N(A)] },
        { q: 'Find the perimeter of the semicircle.', a: N(P) + ' cm', w: ['Curved edge: 3.14 × ' + dd + ' ÷ 2 = ' + N(arc), 'Add the straight edge: ' + N(arc) + ' + ' + dd + ' = ' + N(P)] },
      ] };
    },
  });

  topic('6.11.07', {
    title: 'Perimeter and area problems',
    notes: [
      'Read carefully: is the question about the **edge** (perimeter) or the **surface** (area)?',
      'Fencing, edging and skirting board need a **perimeter** (m).',
      'Carpet, turf, paint and tiles need an **area** (m^2).',
      'Draw a sketch and write the lengths on it. Check the units.',
    ],
    example: {
      q: 'A room is 6 m by 4 m. Carpet costs £12 per m^2. How much does it cost to carpet the room?',
      steps: ['Carpet covers the floor, so find the area', '6 × 4 = 24 m^2', '24 × £12 = £288'],
      a: '£288',
    },
    tips: ['Fencing or edging needs a perimeter (m); covering or painting needs an area (m^2).', 'If you can only buy whole rolls or packs, **round up**.', 'One turn of a wheel = its circumference (π × d). Diameter = circumference ÷ π.'],
    support: (r) => {
      const L = r.int(5, 15), W = r.int(3, L - 1);
      return { q: 'A rectangular garden is ' + L + ' m long and ' + W + ' m wide.', calc: false, parts: [
        { q: 'How much fencing is needed to go all the way round the garden?', a: 2 * (L + W) + ' m', w: ['Perimeter: ' + L + ' + ' + W + ' + ' + L + ' + ' + W + ' = ' + 2 * (L + W)] },
        { q: 'The whole garden is covered with grass. What is the area of the grass?', a: L * W + sq('m'), w: [L + ' × ' + W + ' = ' + L * W] },
      ] };
    },
    core: (r) => {
      const L = r.int(4, 9), W = r.int(3, L - 1), k = r.pick([5, 8, 10, 12, 15, 20]), door = 1;
      return { q: 'A rectangular room is ' + L + ' m by ' + W + ' m.', calc: false, parts: [
        { q: 'Carpet costs £' + k + ' per m^2. How much does it cost to carpet the whole floor?', a: '£' + L * W * k, w: ['Area: ' + L + ' × ' + W + ' = ' + L * W + ' m^2', L * W + ' × £' + k + ' = £' + L * W * k] },
        { q: 'Skirting board goes round the edge of the room, except across a door ' + door + ' m wide. How much skirting board is needed?', a: 2 * (L + W) - door + ' m', w: ['Perimeter: 2 × (' + L + ' + ' + W + ') = ' + 2 * (L + W), 2 * (L + W) + ' − ' + door + ' = ' + (2 * (L + W) - door)] },
      ] };
    },
    extend: (r) => {
      const kind = r.int(0, 2);
      if (kind === 2) {
        const dd = r.pick([50, 100]), C = F.round(PI * dd, 4), turns = r.pick([100, 200, 500]), dist = F.round((C * turns) / 100, 4);
        const pr = r.pick([2, 3, 4, 5]), pc = F.round(PI * 2 * pr, 4);
        return { q: 'Use π ≈ 3.14.', calc: false, parts: [
          { q: 'A bicycle wheel has a diameter of ' + dd + ' cm. How many complete turns does it make to travel ' + N(dist) + ' m?', a: turns + ' turns', w: ['One turn = 3.14 × ' + dd + ' = ' + N(C) + ' cm', 'Same units: ' + N(dist) + ' m = ' + F.n(F.round(dist * 100, 4), { sep: true }).replace(/ /g, ',') + ' cm', F.n(F.round(dist * 100, 4), { sep: true }).replace(/ /g, ',') + ' ÷ ' + N(C) + ' = ' + turns] },
          { q: 'A circular pond has a circumference of ' + N(pc) + ' m. Find its radius.', a: pr + ' m', w: ['d = ' + N(pc) + ' ÷ 3.14 = ' + 2 * pr, 'r = ' + 2 * pr + ' ÷ 2 = ' + pr] },
        ] };
      }
      if (kind === 1) {
        let L, W, roll; do { L = r.int(5, 12); W = r.int(3, 8); roll = r.pick([4, 5, 6]); } while ((L * W) % roll === 0);
        const rolls = Math.ceil((L * W) / roll), k = r.pick([3, 4, 5, 6]);
        return { q: 'A lawn is ' + L + ' m by ' + W + ' m. Each roll of turf covers ' + roll + ' m^2 and costs £' + k + '.', calc: false, parts: [
          { q: 'How many rolls of turf are needed to cover the lawn?', a: rolls + ' rolls', w: ['Area: ' + L + ' × ' + W + ' = ' + L * W + ' m^2', L * W + ' ÷ ' + roll + ' = ' + Math.floor((L * W) / roll) + ' r ' + ((L * W) % roll) + ', so round up'] },
          { q: 'How much do the rolls cost altogether?', a: '£' + rolls * k, w: [rolls + ' × £' + k + ' = £' + rolls * k] },
        ] };
      }
      const dd = r.pick([4, 6, 8, 10]), rr = dd / 2, C = F.round(PI * dd, 4), buy = Math.ceil(C), k = r.pick([2, 3, 4, 5]);
      return { q: 'A circular pond has a diameter of ' + dd + ' m. Use π ≈ 3.14.', calc: false, parts: [
        { q: 'Fencing is sold in whole metres and costs £' + k + ' per metre. How much does it cost to fence round the pond?', a: '£' + buy * k + ' (' + buy + ' m of fencing)', w: ['C = 3.14 × ' + dd + ' = ' + N(C) + ' m', 'Round up: ' + buy + ' m', buy + ' × £' + k + ' = £' + buy * k] },
        { q: 'Find the area of the surface of the pond.', a: N(PI * rr * rr) + sq('m'), w: ['r = ' + rr, '3.14 × ' + rr + ' × ' + rr + ' = ' + N(PI * rr * rr)] },
      ] };
    },
  });
})();
