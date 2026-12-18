/* Year 5 · Unit 5.09 Area, Perimeter and Volume */
(function () {
  const { topic, fmt: F } = RS;
  const N = (v) => { const s = F.n(F.round(v, 4), { sep: Math.abs(v) >= 10000 }); return Math.abs(v) >= 10000 ? s.replace(/ /g, ',') : s; };
  const FILL = [226, 235, 250], FILL2 = [250, 228, 205];
  const TOP = [238, 242, 250], FRONT = [196, 212, 236], RIGHT = [150, 172, 208];
  const lab = (d, s, x, y, o = {}) => d.text(s, x, y, Object.assign({ size: 8 }, o));
  const rad = (a) => (a * Math.PI) / 180;
  const C30 = Math.cos(Math.PI / 6);
  const NAME = { 3: 'triangle', 4: 'quadrilateral', 5: 'pentagon', 6: 'hexagon', 7: 'heptagon', 8: 'octagon', 9: 'nonagon', 10: 'decagon' };
  const art = (w) => (/^[aeiou]/.test(w) ? 'an ' : 'a ') + w;
  const sum = (a) => a.reduce((p, q) => p + q, 0);

  /* ---------- drawing helpers ---------- */
  /** convex polygon with k sides (maths coords, unit size); regular or irregular */
  function polyPts(r, k, regular) {
    for (let t = 0; t < 500; t++) {
      const base = r.int(0, 359);
      const pts = Array.from({ length: k }, (_, i) => {
        const a = rad(base + (i * 360) / k + (regular ? 0 : (r.next() - 0.5) * 0.5 * (360 / k)));
        const R = regular ? 1 : 0.7 + 0.3 * r.next();
        return [R * Math.cos(a), R * Math.sin(a)];
      });
      if (regular) return pts;
      let ok = true;
      for (let i = 0; i < k && ok; i++) {
        const a = pts[(i + k - 1) % k], b = pts[i], c = pts[(i + 1) % k];
        const u = [a[0] - b[0], a[1] - b[1]], v = [c[0] - b[0], c[1] - b[1]];
        const cross = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
        const ang = Math.acos((u[0] * v[0] + u[1] * v[1]) / Math.hypot(...u) / Math.hypot(...v)) * 180 / Math.PI;
        if (cross <= 0 || ang > 158 || Math.hypot(...v) < 0.35) ok = false;
      }
      if (ok) return pts;
    }
    return polyPts(r, k, true);
  }
  function fitDraw(d, pts, cx, cy, w, h, fill) {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const s = Math.min(w / (Math.max(...xs) - Math.min(...xs)), h / (Math.max(...ys) - Math.min(...ys)));
    const mx = (Math.max(...xs) + Math.min(...xs)) / 2, my = (Math.max(...ys) + Math.min(...ys)) / 2;
    d.poly(pts.map(([x, y]) => [cx + (x - mx) * s, cy - (y - my) * s]), { fill: fill || FILL, w: 0.4 });
  }
  /** rectangle w × h (screen box) with side labels */
  function rectLab(d, x, y, w, h, lw, lh) {
    d.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], { fill: FILL });
    lab(d, lw, x + w / 2, y + h + 3); lab(d, lh, x - 1.5, y + h / 2, { align: 'right' });
  }
  /** Rectilinear polygon (units, y up) drawn in a box; labels: array of strings per edge (or ''); returns nothing. */
  function rectilinear(d, pts, labels, bw, bh, o = {}) {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const W = Math.max(...xs), H = Math.max(...ys);
    const k = Math.min((bw - 22) / W, (bh - 10) / H);
    const ox = (bw - W * k) / 2, oy = 4 + (bh - 10 - H * k) / 2 + H * k;
    const S = ([x, y]) => [ox + x * k, oy - y * k];
    const area = sum(pts.map((p, i) => { const q = pts[(i + 1) % pts.length]; return p[0] * q[1] - q[0] * p[1]; }));
    const sg = area > 0 ? 1 : -1;
    d.poly(pts.map(S), { fill: o.fill || FILL });
    if (o.cut) d.poly(o.cut.map(S), { fill: [255, 255, 255], w: 0.3 });
    pts.forEach((p, i) => {
      const q = pts[(i + 1) % pts.length], t = labels[i];
      if (!t) return;
      const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy);
      const io = o.inside && o.inside.includes(i) ? -1 : 1; // labels on the inner corner go inside the shape
      const nx = (io * sg * dy) / L, ny = (-io * sg * dx) / L; // outward normal (y up)
      const m = S([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]);
      const align = nx > 0.5 ? 'left' : nx < -0.5 ? 'right' : 'center';
      lab(d, t, m[0] + nx * 1.6, m[1] - ny * 3, { align });
    });
  }
  /** isometric solid from a heights grid (row 0 = back) */
  function iso(d, Hg, bx, by, bw, bh) {
    const R = Hg.length, C = Hg[0].length, M = Math.max(1, ...[].concat(...Hg));
    const s = Math.min(bw / ((C + R) * C30), bh / ((C + R) / 2 + M), 7);
    const W = (C + R) * C30 * s, Ht = ((C + R) / 2 + M) * s;
    const ox = bx + (bw - W) / 2 + R * C30 * s, oy = by + (bh - Ht) / 2 + M * s;
    const P = (X, Y, Z) => [ox + (X - Y) * C30 * s, oy + (X + Y) * 0.5 * s - Z * s];
    const cubes = [];
    Hg.forEach((row, Y) => row.forEach((hh, X) => { for (let Z = 0; Z < hh; Z++) cubes.push([X, Y, Z]); }));
    cubes.sort((a, b) => a[0] + a[1] + a[2] - (b[0] + b[1] + b[2]));
    for (const [X, Y, Z] of cubes) {
      d.poly([P(X, Y, Z + 1), P(X + 1, Y, Z + 1), P(X + 1, Y + 1, Z + 1), P(X, Y + 1, Z + 1)], { fill: TOP, w: 0.3 });
      d.poly([P(X, Y + 1, Z), P(X + 1, Y + 1, Z), P(X + 1, Y + 1, Z + 1), P(X, Y + 1, Z + 1)], { fill: FRONT, w: 0.3 });
      d.poly([P(X + 1, Y, Z), P(X + 1, Y + 1, Z), P(X + 1, Y + 1, Z + 1), P(X + 1, Y, Z + 1)], { fill: RIGHT, w: 0.3 });
    }
  }
  /** heights never taller towards the front or the right, all at least 1, so every cube is accounted for */
  function stairs(r, R, C, maxH) {
    for (let t = 0; t < 100; t++) {
      const g = [];
      for (let i = 0; i < R; i++) { g.push([]); for (let j = 0; j < C; j++) { const cap = Math.min(i ? g[i - 1][j] : maxH, j ? g[i][j - 1] : maxH); g[i].push(i === 0 && j === 0 ? maxH : r.int(1, cap)); } }
      const f = [].concat(...g);
      if (new Set(f).size >= 2 && sum(f) < R * C * maxH) return g;
    }
    return Array.from({ length: R }, (_, i) => Array.from({ length: C }, (_, j) => (i === 0 && j === 0 ? maxH : 1)));
  }
  /** cuboid drawn isometrically with labelled edges */
  function isoBox(d, l, w, h, labels, bx, by, bw, bh) {
    const s = Math.min((bw - 14) / ((l + w) * C30), (bh - 6) / ((l + w) / 2 + h), 5);
    const ox = bx + 7 + (bw - 14 - (l + w) * C30 * s) / 2 + w * C30 * s, oy = by + 1 + h * s;
    const P = (X, Y, Z) => [ox + (X - Y) * C30 * s, oy + (X + Y) * 0.5 * s - Z * s];
    d.poly([P(0, 0, h), P(l, 0, h), P(l, w, h), P(0, w, h)], { fill: TOP });
    d.poly([P(0, w, 0), P(l, w, 0), P(l, w, h), P(0, w, h)], { fill: FRONT });
    d.poly([P(l, 0, 0), P(l, w, 0), P(l, w, h), P(l, 0, h)], { fill: RIGHT });
    const a = P(l / 2, w, 0), b = P(l, w / 2, 0), c = P(0, w, h / 2);
    lab(d, labels[0], a[0] - 1.5, a[1] + 3, { align: 'right' }); // below-left of the front edge, clear of the bottom corner
    lab(d, labels[1], b[0] + 2, b[1] + 3, { align: 'left' });
    lab(d, labels[2], c[0] - 1.5, c[1], { align: 'right' });
  }

  /* ======================================================================= */
  topic('5.09.01', {
    title: 'Naming polygons',
    notes: [
      'A **polygon** is a closed 2D shape with straight sides. Count the sides to name it.',
      '3 triangle, 4 quadrilateral, 5 pentagon, 6 hexagon, 7 heptagon, 8 octagon, 9 nonagon, 10 decagon.',
      'Number of sides = number of vertices (corners).',
      '**Regular**: all sides and all angles equal; n sides gives n lines of symmetry. **Irregular**: not all equal, but it has the same name.',
    ],
    example: { q: 'A shape has 7 straight sides, all of different lengths. Name the shape and say whether it is regular.', steps: ['Count the sides: 7 (and 7 vertices).', 'A 7-sided polygon is a heptagon.', 'The sides are not all equal, so it is not regular.'], a: 'An irregular heptagon' },
    tips: ['A shape does not have to look regular to have a name. Count the sides and you have the name.', 'Mark a starting corner so you do not count a side twice.'],
    support: (r) => {
      const ks = r.shuffle([3, 4, 5, 6, 7, 8]).slice(0, 3);
      const reg = ks.map(() => r.chance(0.35));
      const P = ks.map((k, i) => polyPts(r, k, reg[i]));
      return { q: 'Name each polygon.', calc: false, a: ks.map((k, i) => 'ABC'[i] + ': ' + NAME[k]).join(',  '),
        w: ks.map((k, i) => 'ABC'[i] + ' has ' + k + ' sides: ' + (reg[i] ? 'regular ' : '') + NAME[k]),
        diagram: { w: 60, h: 25, draw: (d) => P.forEach((p, i) => { fitDraw(d, p, 10 + 20 * i, 10, 16, 16); lab(d, '**' + 'ABC'[i] + '**', 10 + 20 * i, 22); }) } };
    },
    core: (r) => {
      const k = r.int(5, 10), s = r.int(3, 12), j = r.int(5, 10);
      return { calc: false, parts: [
        { q: 'A regular polygon has a perimeter of ' + k * s + ' cm. Each side is ' + s + ' cm. Name the polygon.', a: 'A regular ' + NAME[k], w: [k * s + ' ÷ ' + s + ' = ' + k + ' sides', k + ' sides: ' + NAME[k]] },
        { q: 'How many vertices does ' + art(NAME[j]) + ' have? How many lines of symmetry does a **regular** ' + NAME[j] + ' have?', a: j + ' vertices; ' + j + ' lines of symmetry', w: [art(NAME[j]).replace(/^a/, 'A') + ' has ' + j + ' sides, so ' + j + ' vertices.', 'A regular polygon has as many lines of symmetry as sides: ' + j] },
      ] };
    },
    extend: (r) => {
      const a = r.int(3, 6), b = r.int(3, 10 - a), c = a + b, k = r.int(5, 10), nm = r.name(), nm2 = r.name();
      return { calc: false, parts: [
        { q: nm + ' draws ' + art(NAME[a]) + ' and ' + art(NAME[b]) + '. ' + (nm2 === nm ? 'Then ' + nm : nm2) + ' draws one polygon with as many sides as both of these put together. Name it.', a: art(NAME[c]), w: [art(NAME[a]) + ' has ' + a + ' sides and ' + art(NAME[b]) + ' has ' + b + ' sides.', a + ' + ' + b + ' = ' + c + ' sides: ' + art(NAME[c])] },
        { q: nm2 + ' draws a shape with ' + k + ' straight sides of different lengths. ' + nm2 + ' says, "It is not ' + art(NAME[k]) + ', because its sides are not all equal." Is ' + nm2 + ' right? Explain.', a: 'No. Any polygon with ' + k + ' straight sides is ' + art(NAME[k]) + '. This one is an irregular ' + NAME[k] + '.', w: ['The name only depends on the number of sides.', 'Equal sides and angles make it regular; this one is irregular.'] },
      ] };
    },
  });

  /* ======================================================================= */
  /** a length shown in a unit: v in mm */
  topic('5.09.02', {
    title: 'Converting metric units',
    notes: [
      'Length: 1 km = 1000 m,  1 m = 100 cm,  1 cm = 10 mm.',
      'Mass: 1 kg = 1000 g.  Capacity: 1 litre = 1000 ml.',
      '**Big unit → small unit: multiply.** Small unit → big unit: divide.',
      'For big jumps, convert in stages: km → m → cm.',
    ],
    example: { q: 'Convert 4.2 km into centimetres.', steps: ['km → m: multiply by 1000. 4.2 × 1000 = 4200 m', 'm → cm: multiply by 100. 4200 × 100 = 420,000 cm', 'Check: smaller unit, so a much bigger number ✓'], a: '420,000 cm' },
    tips: ['Small unit to big unit (like ml to litres) means **divide**, so the number gets smaller.', 'When you multiply by 10, 100 or 1000, the digits move left; do not just "add zeros" to a decimal.'],
    support: (r) => {
      const m = r.pick([r.int(2, 9), r.int(11, 49) / 10]), g = r.int(2, 9) * 1000 + r.pick([0, 500, 250, 750]), mm = r.int(3, 19) * 10 + r.pick([0, 5]);
      return { calc: false, parts: [
        { q: 'Convert ' + N(m) + ' m into centimetres.', a: N(m * 100) + ' cm', w: ['m → cm: × 100', N(m) + ' × 100 = ' + N(m * 100)] },
        { q: 'Convert ' + N(g) + ' g into kilograms.', a: N(g / 1000) + ' kg', w: ['g → kg: ÷ 1000', N(g) + ' ÷ 1000 = ' + N(g / 1000)] },
        { q: 'Convert ' + N(mm) + ' mm into centimetres.', a: N(mm / 10) + ' cm', w: ['mm → cm: ÷ 10', N(mm) + ' ÷ 10 = ' + N(mm / 10)] },
      ] };
    },
    core: (r) => {
      const km = r.int(12, 89) / 10, ml = r.int(1, 19) * 50 + r.pick([0, 1000, 2000]);
      let cms;
      do { cms = r.shuffle([r.int(100, 200), r.int(100, 200), r.int(100, 200)]); } while (new Set(cms).size < 3 || Math.min(Math.abs(cms[0] - cms[1]), Math.abs(cms[1] - cms[2]), Math.abs(cms[0] - cms[2])) < 4);
      const shown = [N(cms[0] / 100) + ' m', cms[1] + ' cm', N(cms[2] * 10) + ' mm'];
      const order = [0, 1, 2].sort((a, b) => cms[a] - cms[b]);
      // the printed list must not already be in order
      let mixed, tries = 0; do { mixed = r.shuffle([0, 1, 2]); } while (mixed.join() === order.join() && ++tries < 50);
      if (mixed.join() === order.join()) mixed = [order[2], order[0], order[1]];
      return { calc: false, parts: [
        { q: 'Convert ' + N(km) + ' km into centimetres.', a: N(km * 100000) + ' cm', w: ['km → m: ' + N(km) + ' × 1000 = ' + N(km * 1000) + ' m', 'm → cm: ' + N(km * 1000) + ' × 100 = ' + N(km * 100000) + ' cm'] },
        { q: 'Convert ' + N(ml) + ' ml into litres.', a: N(ml / 1000) + ' litres', w: ['ml → litres: ÷ 1000', N(ml) + ' ÷ 1000 = ' + N(ml / 1000)] },
        { q: 'Put in order, smallest first: ' + mixed.map((i) => shown[i]).join(',  '), a: order.map((i) => shown[i]).join(',  '), w: ['Change them all to cm: ' + [0, 1, 2].map((i) => shown[i] + ' = ' + cms[i] + ' cm').join(';  ')] },
      ] };
    },
    extend: (r) => {
      const p = r.pick([20, 25, 30, 40, 50, 60]), k = r.int(4, 12), left = r.int(1, p / 5 - 1) * 5;
      const L = (k * p + left) / 100;
      const a = r.int(11, 29) / 10, b = r.int(1, 19) * 50, c = r.int(2, 9) * 100;
      const tot = a * 1000 + b + c;
      return { calc: false, parts: [
        { q: 'A ribbon is ' + N(L) + ' m long. It is cut into pieces that are each ' + p + ' cm long. How many pieces can be cut, and how much ribbon is left over?', a: k + ' pieces, ' + left + ' cm left over', w: [N(L) + ' m = ' + N(L * 100) + ' cm', N(L * 100) + ' ÷ ' + p + ' = ' + k + ' remainder ' + left, k + ' pieces, with ' + left + ' cm left'] },
        { q: 'Work out ' + N(a) + ' kg + ' + b + ' g + ' + c + ' g. Give your answer in kilograms.', a: N(tot / 1000) + ' kg', w: [N(a) + ' kg = ' + N(a * 1000) + ' g', N(a * 1000) + ' + ' + b + ' + ' + c + ' = ' + N(tot) + ' g', N(tot) + ' ÷ 1000 = ' + N(tot / 1000) + ' kg'] },
      ] };
    },
  });

  /* ======================================================================= */
  topic('5.09.03', {
    title: 'Imperial units and approximations',
    notes: [
      'Imperial units (inches, feet, miles, pounds, pints) are still used in the UK.',
      '1 inch ≈ 2.5 cm;  1 foot = 12 inches ≈ 30 cm;  **5 miles ≈ 8 km**',
      '1 kg ≈ 2.2 pounds (lb);  1 pint ≈ 0.57 litres',
      '≈ means "is about equal to". These answers are approximate, so round sensibly.',
    ],
    example: { q: 'A walk is 15 miles long. About how many kilometres is this?', steps: ['Use 5 miles ≈ 8 km.', '15 miles is 3 lots of 5 miles (15 ÷ 5 = 3).', 'So 15 miles ≈ 3 × 8 = 24 km'], a: '15 miles ≈ 24 km' },
    tips: ['Imperial conversions are only approximate: write ≈, not =.', 'Check the direction: a km is shorter than a mile, so there are **more** km than miles.'],
    support: (r) => {
      const inch = r.int(2, 12), k = r.int(2, 9), kg = r.int(2, 9);
      /** approximate answer, rounded sensibly: '≈ 17.5 cm (about 18 cm)' */
      const ab = (v, u) => '≈ ' + N(v) + ' ' + u + (Number.isInteger(+N(v)) ? '' : ' (about ' + Math.round(v) + ' ' + u + ')');
      return { calc: false, parts: [
        { q: 'A pencil is ' + inch + ' inches long. About how long is it in centimetres?', a: ab(inch * 2.5, 'cm'), w: ['1 inch ≈ 2.5 cm', inch + ' × 2.5 = ' + N(inch * 2.5)] },
        { q: 'A cycle ride is ' + 5 * k + ' miles. About how many kilometres is this?', a: '≈ ' + 8 * k + ' km', w: [5 * k + ' ÷ 5 = ' + k + ' lots of 5 miles', k + ' × 8 = ' + 8 * k + ' km'] },
        { q: 'A bag of flour weighs ' + kg + ' kg. About how many pounds is this?', a: ab(kg * 2.2, 'lb'), w: ['1 kg ≈ 2.2 lb', kg + ' × 2.2 = ' + N(kg * 2.2)] },
      ] };
    },
    core: (r) => {
      const k = r.int(3, 12), m = r.int(3, 12), mk = 8 * m + r.pick([-6, -4, 4, 6, 10]), ft = r.int(2, 6);
      const milesKm = 8 * m / 5 * 5; // m*8 km in m*5 miles
      const further = mk > 8 * m ? mk + ' km' : 5 * m + ' miles';
      return { calc: false, parts: [
        { q: 'A road sign says a town is ' + 8 * k + ' km away. About how many miles is this?', a: '≈ ' + 5 * k + ' miles', w: ['8 km ≈ 5 miles', 8 * k + ' ÷ 8 = ' + k + ', and ' + k + ' × 5 = ' + 5 * k + ' miles'] },
        { q: 'Which is further: ' + 5 * m + ' miles or ' + mk + ' km? Show how you know.', a: further, w: [5 * m + ' miles ≈ ' + m + ' × 8 = ' + milesKm + ' km', milesKm + ' km is ' + (mk > milesKm ? 'less' : 'more') + ' than ' + mk + ' km'] },
        { q: 'A shelf is ' + ft + ' feet long. About how long is it in centimetres?', a: '≈ ' + 30 * ft + ' cm', w: ['1 foot ≈ 30 cm', ft + ' × 30 = ' + 30 * ft] },
      ] };
    },
    extend: (r) => {
      const pints = r.int(2, 8), litres = pints * 0.57, bottles = Math.ceil(litres);
      const ft = r.int(3, 5), inch = r.int(1, 11), cm = 30 * ft + 2.5 * inch;
      const nm = r.name();
      return { calc: false, parts: [
        { q: 'A recipe needs ' + pints + ' pints of milk. Milk is sold in 1 litre bottles. How many bottles does ' + nm + ' need to buy?', a: bottles + (bottles === 1 ? ' bottle' : ' bottles'), w: ['1 pint ≈ 0.57 litres', pints + ' × 0.57 = ' + N(litres) + ' litres', N(litres) + ' litres needs ' + bottles + ' whole bottles (round up)'] },
        { q: nm + ' is ' + ft + ' feet ' + inch + (inch === 1 ? ' inch' : ' inches') + ' tall. About how tall is this in centimetres?', a: '≈ ' + N(cm) + ' cm' + (Number.isInteger(cm) ? '' : ' (about ' + Math.round(cm) + ' cm)'), w: [ft + ' feet ≈ ' + ft + ' × 30 = ' + 30 * ft + ' cm', inch + (inch === 1 ? ' inch' : ' inches') + ' ≈ ' + inch + ' × 2.5 = ' + N(2.5 * inch) + ' cm', 30 * ft + ' + ' + N(2.5 * inch) + ' = ' + N(cm) + ' cm'] },
      ] };
    },
  });

  /* ======================================================================= */
  topic('5.09.04', {
    title: 'Perimeter and area of rectangles',
    notes: [
      '**Perimeter** is the distance all the way around a shape (cm, m).',
      '**Area** is the space inside a shape, in square units (cm^2, m^2).',
      'Rectangle: **P = 2 × (length + width)**,  **A = length × width**',
      'Square: P = 4 × side,  A = side × side',
      'Change both lengths to the same unit first.',
    ],
    example: { q: 'A rectangle is 1.2 m long and 30 cm wide. Find its perimeter and area.', steps: ['Same units: 1.2 m = 120 cm', 'P = 2 × (120 + 30) = 2 × 150 = 300 cm', 'A = 120 × 30 = 3600 cm^2'], a: 'P = 300 cm, A = 3600 cm^2' },
    tips: ['Area is in **square** units (cm^2); perimeter is in plain units (cm).', 'For the perimeter, add **all four** sides, not just the two you can see labelled.'],
    support: (r) => {
      const l = r.int(4, 12), w = r.int(2, l - 1);
      const k = Math.min(36 / l, 22 / w);
      return { q: 'The rectangle is ' + l + ' cm long and ' + w + ' cm wide. Not drawn accurately.', calc: false,
        parts: [
          { q: 'Work out the perimeter.', a: 2 * (l + w) + ' cm', w: ['P = 2 × (' + l + ' + ' + w + ') = 2 × ' + (l + w) + ' = ' + 2 * (l + w) + ' cm'] },
          { q: 'Work out the area.', a: l * w + ' cm^2', w: ['A = ' + l + ' × ' + w + ' = ' + l * w + ' cm^2'] },
        ],
        diagram: { w: 50, h: w * k + 8, draw: (d) => rectLab(d, 10, 2, l * k, w * k, l + ' cm', w + ' cm') } };
    },
    core: (r) => {
      const s = r.int(3, 12), L = r.pick([110, 120, 130, 140, 150, 160, 180, 200, 250]), W = r.pick([20, 30, 40, 50]);
      return { calc: false, parts: [
        { q: 'Find the perimeter and area of a square with sides of ' + s + ' m.', a: 'P = ' + 4 * s + ' m, A = ' + s * s + ' m^2', w: ['P = 4 × ' + s + ' = ' + 4 * s + ' m', 'A = ' + s + ' × ' + s + ' = ' + s * s + ' m^2'] },
        { q: 'A rectangle is ' + N(L / 100) + ' m long and ' + W + ' cm wide. Find its perimeter and area in centimetres.', a: 'P = ' + N(2 * (L + W)) + ' cm, A = ' + N(L * W) + ' cm^2', w: ['Same units: ' + N(L / 100) + ' m = ' + L + ' cm', 'P = 2 × (' + L + ' + ' + W + ') = ' + N(2 * (L + W)) + ' cm', 'A = ' + L + ' × ' + W + ' = ' + N(L * W) + ' cm^2'] },
      ] };
    },
    extend: (r) => {
      const P = 2 * r.int(6, 18), h = P / 2, a = Math.floor(h / 2), b = h - a;
      const pairs = r.pick([[12, [2, 6], [3, 4]], [16, [2, 8], [4, 4]], [18, [2, 9], [3, 6]], [20, [2, 10], [4, 5]], [24, [3, 8], [4, 6]], [30, [3, 10], [5, 6]], [36, [3, 12], [4, 9]], [36, [2, 18], [6, 6]], [40, [4, 10], [5, 8]]]);
      const [A, [p, q], [s, t]] = pairs, nm = r.name();
      return { calc: false, parts: [
        { q: 'A rectangle has whole-number sides and a perimeter of ' + P + ' cm. What is the largest area it can have?', a: a * b + ' cm^2 (' + a + ' cm by ' + b + ' cm)', w: ['length + width = ' + P + ' ÷ 2 = ' + h, 'Try pairs: ' + (a <= 5 ? [...Array(a).keys()].map((v) => v + 1) : [1, 2, 0, a - 1, a]).map((v) => (v ? v + ' × ' + (h - v) + ' = ' + v * (h - v) : '…')).join(',  '), 'The closer to a square, the bigger the area: ' + a * b + ' cm^2'] },
        { q: nm + ' says, "Rectangles with the same area always have the same perimeter." Use a ' + p + ' cm by ' + q + ' cm rectangle and a ' + s + ' cm by ' + t + ' cm rectangle to show ' + nm + ' is wrong.', a: 'Both have area ' + A + ' cm^2, but the perimeters are ' + 2 * (p + q) + ' cm and ' + 2 * (s + t) + ' cm.', w: [p + ' × ' + q + ' = ' + A + ' and ' + s + ' × ' + t + ' = ' + A, '2 × (' + p + ' + ' + q + ') = ' + 2 * (p + q) + ' cm', '2 × (' + s + ' + ' + t + ') = ' + 2 * (s + t) + ' cm'] },
      ] };
    },
  });

  /* ======================================================================= */
  topic('5.09.05', {
    title: 'Finding a missing length',
    notes: [
      'Work **backwards** from the area or perimeter. Use the inverse: ÷ undoes ×.',
      'From the area: **missing side = area ÷ known side**.',
      'From the perimeter: **halve it** to get length + width, then subtract the side you know.',
      'Square: side = perimeter ÷ 4, or find the number that multiplies by itself to give the area.',
    ],
    example: { q: 'A rectangle has an area of 72 cm^2 and a width of 8 cm. Find its length and its perimeter.', steps: ['Length = area ÷ width = 72 ÷ 8 = 9 cm', 'Perimeter = 2 × (9 + 8) = 2 × 17 = 34 cm'], a: 'Length 9 cm, perimeter 34 cm' },
    tips: ['With a perimeter, **halve it first**. Perimeter − known side does not give the missing side.', 'Check by putting your answer back into the formula.'],
    support: (r) => {
      const w = r.int(2, 9), l = r.int(w + 1, 12), s = r.int(3, 12);
      return { calc: false, parts: [
        { q: 'A rectangle has an area of ' + l * w + ' cm^2. Its width is ' + w + ' cm. How long is it?', a: l + ' cm', w: [l * w + ' ÷ ' + w + ' = ' + l] },
        { q: 'A square has a perimeter of ' + 4 * s + ' cm. How long is each side?', a: s + ' cm', w: [4 * s + ' ÷ 4 = ' + s] },
      ] };
    },
    core: (r) => {
      const l = r.int(6, 15), w = r.int(2, l - 1), W = r.int(3, 9), L = r.int(W + 1, 12);
      return { calc: false, parts: [
        { q: 'A rectangle has a perimeter of ' + 2 * (l + w) + ' cm and a length of ' + l + ' cm. How wide is it?', a: w + ' cm', w: [2 * (l + w) + ' ÷ 2 = ' + (l + w) + ' (length + width)', (l + w) + ' − ' + l + ' = ' + w + ' cm'] },
        { q: 'A rectangle has an area of ' + L * W + ' m^2 and a width of ' + W + ' m. Find its length and its perimeter.', a: 'Length ' + L + ' m, perimeter ' + 2 * (L + W) + ' m', w: ['Length = ' + L * W + ' ÷ ' + W + ' = ' + L + ' m', 'P = 2 × (' + L + ' + ' + W + ') = ' + 2 * (L + W) + ' m'] },
      ] };
    },
    extend: (r) => {
      let a, b;
      do { a = r.int(4, 14); b = r.int(2, a - 1); } while ((a + b) % 2);
      const side = (a + b) / 2, q = r.int(3, 12);
      return { calc: false, parts: [
        { q: 'A square has the same perimeter as a rectangle ' + a + ' cm long and ' + b + ' cm wide. Find the area of the square.', a: side * side + ' cm^2', w: ['Rectangle: P = 2 × (' + a + ' + ' + b + ') = ' + 2 * (a + b) + ' cm', 'Square side = ' + 2 * (a + b) + ' ÷ 4 = ' + side + ' cm', 'Area = ' + side + ' × ' + side + ' = ' + side * side + ' cm^2'] },
        { q: 'A square has an area of ' + q * q + ' cm^2. Find its perimeter.', a: 4 * q + ' cm', w: [q + ' × ' + q + ' = ' + q * q + ', so each side is ' + q + ' cm', 'P = 4 × ' + q + ' = ' + 4 * q + ' cm'] },
      ] };
    },
  });

  /* ======================================================================= */
  /** L-shape: W × H rectangle with an a × b corner removed (top right). Edges: bottom, right, step, riser, top, left. */
  function lShape(r, lo, hi) {
    let W, H, a, b;
    // the cut-out is 28% to 62% of each side, so it can be drawn in proportion and still be big enough to label
    let g = 0;
    do { W = r.int(lo + 3, hi); H = r.int(lo + 2, hi - 1); a = r.int(1, W - 2); b = r.int(1, H - 2); } while ((W === H || a === b || W - a === H - b || a < 0.28 * W || a > 0.62 * W || b < 0.28 * H || b > 0.62 * H) && ++g < 2000);
    const flip = r.chance(0.5);
    // drawn shape: the whole shape is not to scale, but the step is in proportion to its side
    const Wd = Math.max(W, 0.75 * H), Hd = Math.max(H, 0.45 * W);
    const ad = (a / W) * Wd, bd = (b / H) * Hd;
    let pts = [[0, 0], [Wd, 0], [Wd, Hd - bd], [Wd - ad, Hd - bd], [Wd - ad, Hd], [0, Hd]];
    if (flip) pts = pts.map(([x, y]) => [Wd - x, y]);
    return { W, H, a, b, pts, P: 2 * (W + H), A: W * H - a * b };
  }
  /** side names in order: bottom W, right (H − b), step a, riser b, top (W − a), left H */
  const sidesOf = (L) => [L.W, L.H - L.b, L.a, L.b, L.W - L.a, L.H];
  topic('5.09.06', {
    title: 'Area and perimeter of compound shapes',
    notes: [
      'A **compound** (rectilinear) shape is made of rectangles joined together, like an L-shape.',
      'Find any **missing sides** first: opposite sides of the whole shape have equal totals.',
      '**Perimeter**: add every outside edge once.',
      '**Area**: split into rectangles and add, or big rectangle − missing part.',
    ],
    example: { q: 'A 4 cm by 3 cm rectangle is cut from the corner of a 10 cm by 8 cm rectangle. Find the perimeter and area of the L-shape.', steps: ['Missing sides: 8 − 3 = 5 cm and 10 − 4 = 6 cm', 'P = 10 + 5 + 4 + 3 + 6 + 8 = 36 cm', 'A = 10 × 5 + 6 × 3 = 50 + 18 = 68 cm^2', 'Check: 10 × 8 − 4 × 3 = 80 − 12 = 68 ✓'], a: 'P = 36 cm, A = 68 cm^2' },
    tips: ['The line you draw to split the shape is **inside** it, so it is not part of the perimeter.', 'Tick each side as you add it so you do not miss one.'],
    support: (r) => {
      const L = lShape(r, 2, 9), s = sidesOf(L);
      return { q: 'All the corners are right angles. Not drawn accurately.', calc: false,
        parts: [
          { q: 'Work out the perimeter of the shape.', a: L.P + ' cm', w: [s.join(' + ') + ' = ' + L.P + ' cm'] },
          { q: 'Work out the area of the shape.', a: L.A + ' cm^2', w: ['Split into two rectangles: ' + L.W + ' × ' + (L.H - L.b) + ' = ' + L.W * (L.H - L.b) + ' and ' + (L.W - L.a) + ' × ' + L.b + ' = ' + (L.W - L.a) * L.b, L.W * (L.H - L.b) + ' + ' + (L.W - L.a) * L.b + ' = ' + L.A + ' cm^2'] },
        ],
        diagram: { w: 56, h: 38, draw: (d) => rectilinear(d, L.pts, s.map((v) => v + ' cm'), 56, 38, { inside: [2, 3] }) } };
    },
    core: (r) => {
      const L = lShape(r, 3, 14), s = sidesOf(L), v1 = r.chance(0.5);
      const labels = s.map((v) => v + ' m');
      const miss = v1 ? [2, 3] : [1, 4];
      miss.forEach((i) => { labels[i] = ''; });
      const mw = v1
        ? ['Missing sides: ' + L.W + ' − ' + (L.W - L.a) + ' = ' + L.a + ' m and ' + L.H + ' − ' + (L.H - L.b) + ' = ' + L.b + ' m']
        : ['Missing sides: ' + L.H + ' − ' + L.b + ' = ' + (L.H - L.b) + ' m and ' + L.W + ' − ' + L.a + ' = ' + (L.W - L.a) + ' m'];
      return { q: 'All the corners are right angles. Not drawn accurately.', calc: false,
        parts: [
          { q: 'Work out the perimeter of the shape.', a: L.P + ' m', w: mw.concat([s.join(' + ') + ' = ' + L.P + ' m']) },
          { q: 'Work out the area of the shape.', a: L.A + ' m^2', w: ['Split: ' + L.W + ' × ' + (L.H - L.b) + ' + ' + (L.W - L.a) + ' × ' + L.b, '= ' + L.W * (L.H - L.b) + ' + ' + (L.W - L.a) * L.b + ' = ' + L.A + ' m^2'] },
        ],
        diagram: { w: 56, h: 38, draw: (d) => rectilinear(d, L.pts, labels, 56, 38, { inside: [2, 3] }) } };
    },
    extend: (r) => {
      const W = r.int(8, 20), H = r.int(6, W - 1), a = r.int(2, Math.floor(W / 2)), b = r.int(1, Math.floor(H / 2));
      const L = lShape(r, 4, 15), s = sidesOf(L), labels = s.map((v) => v + ' cm');
      [2, 3].forEach((i) => { labels[i] = ''; });
      return { calc: false, parts: [
        { q: 'A garden is ' + W + ' m by ' + H + ' m. A pond ' + a + ' m by ' + b + ' m is in it. Find the area of grass.', a: W * H - a * b + ' m^2', w: ['Garden: ' + W + ' × ' + H + ' = ' + W * H + ' m^2', 'Pond: ' + a + ' × ' + b + ' = ' + a * b + ' m^2', W * H + ' − ' + a * b + ' = ' + (W * H - a * b) + ' m^2'] },
        { q: 'Find the area of the L-shape (not drawn accurately). Show that its perimeter equals that of a ' + L.W + ' cm by ' + L.H + ' cm rectangle.', a: 'Area ' + L.A + ' cm^2; perimeter ' + L.P + ' cm = 2 × (' + L.W + ' + ' + L.H + ')',
          w: ['Missing sides: ' + L.a + ' cm and ' + L.b + ' cm', 'Area = ' + L.W + ' × ' + L.H + ' − ' + L.a + ' × ' + L.b + ' = ' + L.W * L.H + ' − ' + L.a * L.b + ' = ' + L.A + ' cm^2', 'P = ' + s.join(' + ') + ' = ' + L.P + ' cm', '2 × (' + L.W + ' + ' + L.H + ') = ' + L.P + ' cm: the step sides add up to the missing corner sides.'] },
      ],
      diagram: { w: 50, h: 36, draw: (d) => rectilinear(d, L.pts, labels, 50, 36, { inside: [2, 3] }) } };
    },
  });

  /* ======================================================================= */
  /** triangle with base along the bottom, apex at fraction t along; draws dashed height */
  function triDraw(d, x, y, bw, hh, t, lb, lh, sides) {
    const A = [x, y + hh], B = [x + bw, y + hh], C = [x + t * bw, y];
    d.poly([A, B, C], { fill: FILL });
    d.line(C[0], C[1], C[0], y + hh, { dash: true, w: 0.3 });
    if (t > 0.08 && t < 0.92) d.rightAngle(C[0], y + hh, 0, 90, 1.8);
    lab(d, lb, x + bw / 2, y + hh + 3);
    if (lh) lab(d, lh, C[0] + 1, y + hh * 0.78, { align: 'left', size: 7 });
    if (sides) { lab(d, sides[0], (A[0] + C[0]) / 2 - 1.5, (A[1] + C[1]) / 2 - 1, { align: 'right' }); lab(d, sides[1], (B[0] + C[0]) / 2 + 1.5, (B[1] + C[1]) / 2 - 1, { align: 'left' }); }
  }
  function paraDraw(d, x, y, bw, hh, off, lb, lh, ls) {
    const P = [[x, y + hh], [x + bw, y + hh], [x + bw + off, y], [x + off, y]];
    d.poly(P, { fill: FILL2 });
    d.line(x + off, y, x + off, y + hh, { dash: true, w: 0.3 });
    d.rightAngle(x + off, y + hh, 0, 90, 1.8);
    lab(d, lb, x + bw / 2, y + hh + 3);
    lab(d, lh, x + off + 1, y + hh * 0.6, { align: 'left', size: 7 });
    if (ls) lab(d, ls, x + bw + off / 2 + 1.5, y + hh / 2, { align: 'left' });
  }
  /** drawn width and height for a b by h shape in a BW by BH box: in proportion, but the width at least mw × the height and the height at least 45% of the width */
  function fitBox(b, h, BW, BH, mw = 0.45) {
    const k = Math.min(BW / b, BH / h); let bw = b * k, hh = h * k;
    if (hh < 0.45 * bw) hh = 0.45 * bw;
    if (bw < mw * hh) bw = mw * hh;
    return [bw, hh];
  }
  const TRIPLES = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [9, 12, 15], [12, 9, 15], [8, 15, 17], [12, 16, 20], [16, 12, 20]];
  topic('5.09.07', {
    title: 'Triangles and parallelograms',
    notes: [
      'A triangle is half of a rectangle: **A = {1|2} × base × perpendicular height**.',
      'A parallelogram can be cut and moved to make a rectangle: **A = base × perpendicular height**.',
      'The **perpendicular height** goes straight up from the base, at 90°.',
      'Perimeter: add the lengths of **all** the sides (use the sloping sides here).',
    ],
    example: { q: 'An isosceles triangle has a base of 10 cm, two sloping sides of 13 cm and a perpendicular height of 12 cm. Find its area and perimeter.', steps: ['A = {1|2} × 10 × 12', '{1|2} × 10 = 5, and 5 × 12 = 60 cm^2', 'P = 10 + 13 + 13 = 36 cm'], a: 'A = 60 cm^2, P = 36 cm' },
    tips: ['Use the **perpendicular** height for area, not the sloping side.', 'Do not forget the {1|2} for a triangle. Halve whichever number is even first.'],
    support: (r) => {
      const b = 2 * r.int(2, 7), h = r.int(3, 9), B = r.int(4, 12), H = r.int(2, 8);
      return { q: 'Not drawn accurately.', calc: false,
        parts: [
          { q: 'Find the area of the triangle.', a: (b * h) / 2 + ' cm^2', w: ['{1|2} × ' + b + ' × ' + h, '{1|2} × ' + b + ' = ' + b / 2 + ', and ' + b / 2 + ' × ' + h + ' = ' + (b * h) / 2 + ' cm^2'] },
          { q: 'Find the area of the parallelogram.', a: B * H + ' cm^2', w: [B + ' × ' + H + ' = ' + B * H + ' cm^2'] },
        ],
        diagram: { w: 60, h: 30, draw: (d) => { const [tw, th] = fitBox(b, h, 22, 20, 0.8), [pw, ph] = fitBox(B, H, 19, 20); triDraw(d, 3 + (22 - tw) / 2, 4 + 20 - th, tw, th, 0.35, b + ' cm', h + ' cm'); paraDraw(d, 31, 4 + 20 - ph, pw, ph, 7, B + ' cm', H + ' cm'); } } };
    },
    core: (r) => {
      const [x, y, z] = r.pick(TRIPLES), b = 2 * x;
      const B = r.int(5, 12), H = r.int(3, 7), S = r.int(H + 1, H + 4);
      return { q: 'Not drawn accurately.', calc: false,
        parts: [
          { q: 'Find the area and perimeter of the isosceles triangle.', a: 'A = ' + x * y + ' cm^2, P = ' + (b + 2 * z) + ' cm', w: ['A = {1|2} × ' + b + ' × ' + y + ' = ' + x + ' × ' + y + ' = ' + x * y + ' cm^2', 'P = ' + b + ' + ' + z + ' + ' + z + ' = ' + (b + 2 * z) + ' cm'] },
          { q: 'A parallelogram has a base of ' + B + ' cm, sloping sides of ' + S + ' cm and a perpendicular height of ' + H + ' cm. Find its area and perimeter.', a: 'A = ' + B * H + ' cm^2, P = ' + 2 * (B + S) + ' cm', w: ['A = ' + B + ' × ' + H + ' = ' + B * H + ' cm^2 (not the sloping side)', 'P = ' + B + ' + ' + S + ' + ' + B + ' + ' + S + ' = ' + 2 * (B + S) + ' cm'] },
        ],
        diagram: { w: 40, h: 32, draw: (d) => { const [tw, th] = fitBox(b, y, 26, 22); triDraw(d, 6 + (26 - tw) / 2, 3 + 22 - th, tw, th, 0.5, b + ' cm', y + ' cm', [z + ' cm', z + ' cm']); } } };
    },
    extend: (r) => {
      const b = r.int(4, 12), h = r.int(3, 9);
      const w = 2 * r.int(3, 6), h1 = r.int(3, 8), h2 = r.int(2, 6);
      const rectA = w * h1, triA = (w * h2) / 2;
      return { calc: false, parts: [
        { q: 'A parallelogram has an area of ' + b * h + ' cm^2 and a base of ' + b + ' cm. Find its perpendicular height.', a: h + ' cm', w: ['Area = base × height, so height = area ÷ base', b * h + ' ÷ ' + b + ' = ' + h + ' cm'] },
        { q: 'The house shape is a rectangle with a triangle on top. Find its total area. Not drawn accurately.', a: (rectA + triA) + ' cm^2', w: ['Rectangle: ' + w + ' × ' + h1 + ' = ' + rectA + ' cm^2', 'Triangle: {1|2} × ' + w + ' × ' + h2 + ' = ' + triA + ' cm^2', rectA + ' + ' + triA + ' = ' + (rectA + triA) + ' cm^2'] },
      ],
      diagram: { w: 40, h: 36, draw: (d) => {
        // in proportion: w across, h1 + h2 up (each part at least 5 mm tall so its label fits)
        const k = Math.min(26 / w, 28 / (h1 + h2)), bw = w * k, rh = Math.max(h1 * k, 7), th = Math.max(h2 * k, 5), x = 9 + (26 - bw) / 2, top = 3 + 28 - th - rh;
        d.poly([[x, top + th], [x + bw, top + th], [x + bw, top + th + rh], [x, top + th + rh]], { fill: FILL });
        d.poly([[x, top + th], [x + bw, top + th], [x + bw / 2, top]], { fill: FILL2 });
        d.line(x + bw / 2, top, x + bw / 2, top + th, { dash: true, w: 0.3 });
        lab(d, w + ' cm', x + bw / 2, top + th + rh + 3);
        lab(d, h1 + ' cm', x - 1.5, top + th + rh / 2, { align: 'right' });
        lab(d, h2 + ' cm', x + bw / 2 + 0.9, top + th * 0.8, { align: 'left', size: 6.5 });
      } } };
    },
  });

  /* ======================================================================= */
  topic('5.09.08', {
    title: 'Volume by counting cubes',
    notes: [
      '**Volume** is the amount of space a 3D shape takes up.',
      'A centimetre cube has a volume of **1 cm^3**. Count the cubes to find the volume.',
      'Count **one layer at a time**, then add the layers.',
      'Remember the **hidden** cubes underneath or behind.',
    ],
    example: { q: 'A shape is made of centimetre cubes. The bottom layer is 4 by 3 cubes. The top layer is 2 by 3 cubes. Find its volume.', steps: ['Bottom layer: 4 × 3 = 12 cubes', 'Top layer: 2 × 3 = 6 cubes', 'Add the layers: 12 + 6 = 18 cubes'], a: '18 cm^3' },
    tips: ['Do not only count the cubes you can see: hidden cubes underneath still count.', 'Volume is in **cubic** units: cm^3.'],
    support: (r) => {
      const R = 2, C = r.int(2, 3), g = stairs(r, R, C, 2), V = sum([].concat(...g));
      return { q: 'This shape is made from centimetre cubes. There are no gaps inside. Find its volume.', calc: false, a: V + ' cm^3',
        w: g.map((row, i) => (i === 0 ? 'Back row: ' : 'Front row: ') + row.join(' + ') + ' = ' + sum(row)).concat([g.map(sum).join(' + ') + ' = ' + V + ' cubes']),
        diagram: { w: 46, h: 34, draw: (d) => iso(d, g, 2, 2, 42, 30) } };
    },
    core: (r) => {
      const a = r.int(3, 6), b = r.int(2, 4), c = r.int(1, a - 1), e = r.int(1, b);
      const g = stairs(r, 2, 3, 3), V = sum([].concat(...g));
      return { calc: false, parts: [
        { q: 'A shape is built from centimetre cubes. The bottom layer is ' + a + ' cubes by ' + b + ' cubes. The top layer is ' + c + (c === 1 ? ' cube' : ' cubes') + ' by ' + e + (e === 1 ? ' cube' : ' cubes') + '. What is its volume?', a: (a * b + c * e) + ' cm^3', w: ['Bottom: ' + a + ' × ' + b + ' = ' + a * b, 'Top: ' + c + ' × ' + e + ' = ' + c * e, a * b + ' + ' + c * e + ' = ' + (a * b + c * e) + ' cm^3'] },
        { q: 'The solid in the picture is made from centimetre cubes, with no gaps. Find its volume.', a: V + ' cm^3', w: ['Count each stack: ' + [].concat(...g).join(' + ') + ' = ' + V] },
      ],
      diagram: { w: 46, h: 36, draw: (d) => iso(d, g, 2, 2, 42, 32) } };
    },
    extend: (r) => {
      const g = stairs(r, 2, 3, 3), V = sum([].concat(...g)), M = Math.max(...[].concat(...g)), box = 2 * 3 * M;
      const steps = r.int(3, 6), w = r.int(2, 4), side = (steps * (steps + 1)) / 2;
      return { calc: false, parts: [
        { q: 'The solid in the picture is made from centimetre cubes. How many more cubes are needed to make it into a cuboid 3 cubes long, 2 cubes deep and ' + M + ' cubes high?', a: (box - V) + (box - V === 1 ? ' cube' : ' cubes'), w: ['Cuboid: 3 × 2 × ' + M + ' = ' + box + ' cubes', 'Solid now: ' + [].concat(...g).join(' + ') + ' = ' + V + ' cubes', box + ' − ' + V + ' = ' + (box - V)] },
        { q: 'A staircase is made from centimetre cubes. It is ' + w + ' cubes wide. Its steps are ' + Array.from({ length: steps }, (_, i) => i + 1).join(', ') + ' cubes tall. Find its volume.', a: side * w + ' cm^3', w: ['Side view: ' + Array.from({ length: steps }, (_, i) => i + 1).join(' + ') + ' = ' + side + ' cubes', side + ' × ' + w + ' = ' + side * w + ' cm^3'] },
      ],
      diagram: { w: 46, h: 36, draw: (d) => iso(d, g, 2, 2, 42, 32) } };
    },
  });

  /* ======================================================================= */
  topic('5.09.09', {
    title: 'Volume of cuboids',
    notes: [
      'Cuboid: **V = length × width × height**. Area of the base × height.',
      'Cube: V = side × side × side = side^3',
      'Put all three lengths in the **same unit** first. The answer is in cubic units (cm^3, m^3).',
      '1 cm^3 holds 1 ml, so **1000 cm^3 = 1 litre**.',
    ],
    example: { q: 'A box is 20 cm long, 12 cm wide and 0.5 m high. Find its volume in cm^3.', steps: ['Same units: 0.5 m = 50 cm', 'Area of the base = 20 × 12 = 240 cm^2', 'V = 240 × 50 = 12,000 cm^3'], a: '12,000 cm^3 (it would hold 12 litres)' },
    tips: ['Multiply **all three** dimensions, not just two.', 'Write the answer in cubic units, such as cm^3.'],
    support: (r) => {
      const l = r.int(3, 9), w = r.int(2, 5), h = r.int(2, 6), s = r.int(2, 6);
      return { q: 'Not drawn accurately.', calc: false,
        parts: [
          { q: 'Find the volume of the cuboid.', a: l * w * h + ' cm^3', w: [l + ' × ' + w + ' = ' + l * w, l * w + ' × ' + h + ' = ' + l * w * h + ' cm^3'] },
          { q: 'Find the volume of a cube with sides of ' + s + ' cm.', a: s ** 3 + ' cm^3', w: [s + ' × ' + s + ' × ' + s + ' = ' + s ** 3 + ' cm^3'] },
        ],
        diagram: { w: 56, h: 34, draw: (d) => isoBox(d, l, w, h, [l + ' cm', w + ' cm', h + ' cm'], 0, 1, 56, 32) } };
    },
    core: (r) => {
      const l = r.pick([10, 20, 25, 30, 40]), w = r.pick([5, 10, 12, 15, 20]), hm = r.pick([0.1, 0.2, 0.3, 0.4, 0.5]), h = Math.round(hm * 100);
      const V = l * w * h, a = r.int(5, 12), b = r.int(4, 10), c = r.int(2, 5), V2 = a * b * c * 1000;
      return { calc: false, parts: [
        { q: 'A box is ' + l + ' cm long, ' + w + ' cm wide and ' + N(hm) + ' m high. Find its volume in cm^3.', a: N(V) + ' cm^3', w: ['Same units: ' + N(hm) + ' m = ' + h + ' cm', 'Base: ' + l + ' × ' + w + ' = ' + l * w + ' cm^2', N(l * w) + ' × ' + h + ' = ' + N(V) + ' cm^3'] },
        { q: 'A fish tank is ' + a * 10 + ' cm long, ' + b * 10 + ' cm wide and ' + c * 10 + ' cm high. How many litres of water does it hold when full?', a: N(V2 / 1000) + ' litres', w: ['V = ' + a * 10 + ' × ' + b * 10 + ' × ' + c * 10 + ' = ' + N(V2) + ' cm^3', '1000 cm^3 = 1 litre, so ' + N(V2) + ' ÷ 1000 = ' + N(V2 / 1000) + ' litres'] },
      ] };
    },
    extend: (r) => {
      const l = r.int(4, 10), w = r.int(3, 8), h = r.int(2, 9);
      const k = 2, L = 2 * r.int(2, 6), W = 2 * r.int(2, 5), H = 2 * r.int(1, 4), cubes = (L / k) * (W / k) * (H / k);
      return { calc: false, parts: [
        { q: 'A cuboid has a volume of ' + l * w * h + ' cm^3. It is ' + l + ' cm long and ' + w + ' cm wide. How high is it?', a: h + ' cm', w: ['Area of the base = ' + l + ' × ' + w + ' = ' + l * w + ' cm^2', 'Height = ' + l * w * h + ' ÷ ' + l * w + ' = ' + h + ' cm'] },
        { q: 'A box is ' + L + ' cm long, ' + W + ' cm wide and ' + H + ' cm high. How many 2 cm cubes fit inside it exactly?', a: cubes + ' cubes', w: ['Along the length: ' + L + ' ÷ 2 = ' + L / 2 + ',  width: ' + W + ' ÷ 2 = ' + W / 2 + ',  height: ' + H + ' ÷ 2 = ' + H / 2, L / 2 + ' × ' + W / 2 + ' × ' + H / 2 + ' = ' + cubes + ' cubes'] },
      ] };
    },
  });
})();
