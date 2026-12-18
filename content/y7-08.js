/* Year 7 · Unit 7.08 Representing Solids */
(function () {
  const { topic, fmt: F } = RS;
  const N = (v) => F.n(v, { sep: Math.abs(v) >= 10000 });
  const C30 = Math.cos(Math.PI / 6);
  const TOP = [238, 242, 250], FRONT = [196, 212, 236], RIGHT = [150, 172, 208], VIEW = [214, 226, 245];
  const lab = (d, s, x, y, o = {}) => d.text(s, x, y, Object.assign({ size: 8 }, o));
  const sum = (a) => a.reduce((p, q) => p + q, 0);
  const flat = (g) => [].concat(...g);

  /* ---------- solids from a heights grid ----------
   * Hg[row][col]: row 0 is the back row, the last row is the front; col 0 is on the left as seen from the front.
   * Isometric: X = col (to the right-front face), Y = row, Z up. The front face is lower-left, the side (from the right) is lower-right. */
  function arrow(d, x1, y1, x2, y2) {
    d.line(x1, y1, x2, y2, { w: 0.3 });
    const a = Math.atan2(y2 - y1, x2 - x1), k = 1.6;
    d.line(x2, y2, x2 - k * Math.cos(a - 0.45), y2 - k * Math.sin(a - 0.45), { w: 0.3 });
    d.line(x2, y2, x2 - k * Math.cos(a + 0.45), y2 - k * Math.sin(a + 0.45), { w: 0.3 });
  }
  /** Draw the solid in the box (bx, by, bw, bh). o.arrows adds 'front' (and o.side adds 'side') arrows. */
  function iso(d, Hg, bx, by, bw, bh, o = {}) {
    const R = Hg.length, C = Hg[0].length, M = Math.max(1, ...flat(Hg));
    const mx = o.arrows ? 9 : 0, myb = o.arrows ? 5 : 0;
    const s = Math.min((bw - 2 * mx) / ((C + R) * C30), (bh - myb) / ((C + R) / 2 + M), o.maxS || 7);
    const W = (C + R) * C30 * s, Ht = ((C + R) / 2 + M) * s;
    const ox = bx + (bw - W) / 2 + R * C30 * s, oy = by + (bh - myb - Ht) / 2 + M * s;
    const P = (X, Y, Z) => [ox + (X - Y) * C30 * s, oy + (X + Y) * 0.5 * s - Z * s];
    const cubes = [];
    Hg.forEach((row, Y) => row.forEach((hh, X) => { for (let Z = 0; Z < hh; Z++) cubes.push([X, Y, Z]); }));
    cubes.sort((a, b) => a[0] + a[1] + a[2] - (b[0] + b[1] + b[2]));
    for (const [X, Y, Z] of cubes) {
      d.poly([P(X, Y, Z + 1), P(X + 1, Y, Z + 1), P(X + 1, Y + 1, Z + 1), P(X, Y + 1, Z + 1)], { fill: TOP, w: 0.3 });
      d.poly([P(X, Y + 1, Z), P(X + 1, Y + 1, Z), P(X + 1, Y + 1, Z + 1), P(X, Y + 1, Z + 1)], { fill: FRONT, w: 0.3 });
      d.poly([P(X + 1, Y, Z), P(X + 1, Y + 1, Z), P(X + 1, Y + 1, Z + 1), P(X + 1, Y, Z + 1)], { fill: RIGHT, w: 0.3 });
    }
    if (o.arrows) {
      const f = P(C / 2, R, 0.3), dx = -C30, dy = 0.5;
      arrow(d, f[0] + 8 * dx, f[1] + 8 * dy, f[0] + 1.5 * dx, f[1] + 1.5 * dy);
      lab(d, 'front', f[0] + 8 * dx, f[1] + 8 * dy + 2.4, { size: 7 });
      if (o.side) {
        const g = P(C, R / 2, 0.3);
        arrow(d, g[0] + 8 * C30, g[1] + 8 * dy, g[0] + 1.5 * C30, g[1] + 1.5 * dy);
        lab(d, 'side', g[0] + 8 * C30, g[1] + 8 * dy + 2.4, { size: 7 });
      }
    }
    return { P, s };
  }
  /** A single cuboid l (left to right) × w (front to back) × h (up), drawn isometrically with labelled edges. */
  function isoBox(d, l, w, h, bx, by, bw, bh) {
    const s = Math.min((bw - 14) / ((l + w) * C30), (bh - 6) / ((l + w) / 2 + h), 5);
    const ox = bx + 7 + (bw - 14 - (l + w) * C30 * s) / 2 + w * C30 * s, oy = by + 1 + h * s;
    const P = (X, Y, Z) => [ox + (X - Y) * C30 * s, oy + (X + Y) * 0.5 * s - Z * s];
    d.poly([P(0, 0, h), P(l, 0, h), P(l, w, h), P(0, w, h)], { fill: TOP });
    d.poly([P(0, w, 0), P(l, w, 0), P(l, w, h), P(0, w, h)], { fill: FRONT });
    d.poly([P(l, 0, 0), P(l, w, 0), P(l, w, h), P(l, 0, h)], { fill: RIGHT });
    const a = P(l / 2, w, 0), b = P(l, w / 2, 0), c = P(0, w, h / 2);
    lab(d, l + ' cm', a[0], a[1] + 3.5);
    lab(d, w + ' cm', b[0] + 2, b[1] + 3, { align: 'left' });
    lab(d, h + ' cm', c[0] - 1.5, c[1], { align: 'right' });
    const f = P(Math.min(0.12 * l, 0.6), w, 0);
    arrow(d, f[0] - 3, f[1] + 8, f[0] - 0.3, f[1] + 1.2);
    lab(d, 'front', f[0] - 3, f[1] + 10.2, { size: 7 });
  }

  /* views as lists of unit squares [col, rowFromTop] with their size */
  const planV = (Hg) => ({ cols: Hg[0].length, rows: Hg.length, cells: flat(Hg.map((row, r) => row.map((h, c) => (h > 0 ? [c, r] : null)))).filter(Boolean) });
  const fronts = (Hg) => Hg[0].map((_, c) => Math.max(...Hg.map((row) => row[c])));
  const sides = (Hg) => Hg.map((row) => Math.max(...row)).reverse(); // seen from the right: front row on the left
  const elevV = (hs) => { const M = Math.max(...hs); const cells = []; hs.forEach((h, c) => { for (let k = 1; k <= h; k++) cells.push([c, M - k]); }); return { cols: hs.length, rows: M, cells }; };
  const vKey = (v) => v.cols + 'x' + v.rows + ':' + v.cells.map((p) => p.join(',')).sort().join(';');
  function drawView(d, v, x, y, u, label) {
    for (const [c, r] of v.cells) d.poly([[x + c * u, y + r * u], [x + (c + 1) * u, y + r * u], [x + (c + 1) * u, y + (r + 1) * u], [x + c * u, y + (r + 1) * u]], { fill: VIEW, w: 0.3 });
    if (label) lab(d, label, x + v.cols * u / 2, y + v.rows * u + 2.6, { size: 7.5 });
  }
  /** Numbered plan: grid of heights, front at the bottom. */
  function numPlan(d, Hg, x, y, u) {
    Hg.forEach((row, r) => row.forEach((h, c) => {
      d.poly([[x + c * u, y + r * u], [x + (c + 1) * u, y + r * u], [x + (c + 1) * u, y + (r + 1) * u], [x + c * u, y + (r + 1) * u]], h ? { fill: TOP, w: 0.3 } : { w: 0.3 });
      if (h) lab(d, String(h), x + (c + 0.5) * u, y + (r + 0.5) * u, { size: 9 });
    }));
    const W = Hg[0].length * u, yb = y + Hg.length * u;
    arrow(d, x + W / 2, yb + 6, x + W / 2, yb + 1);
    lab(d, 'front', x + W / 2 + 1.5, yb + 4.5, { size: 7, align: 'left' });
  }
  const planText = (Hg) => Hg.map((row, r) => (r === 0 ? 'back ' : r === Hg.length - 1 ? 'front ' : 'middle ') + 'row: ' + row.join(', ')).join(';  ');
  const list = (a) => a.join(', ');

  /** Random heights, never taller towards the front or the right, so every stack can be seen. */
  function stairs(r, R, C, maxH, minH) {
    for (let tries = 0; tries < 60; tries++) {
      const g = [];
      for (let i = 0; i < R; i++) { g.push([]); for (let j = 0; j < C; j++) { const cap = Math.min(i ? g[i - 1][j] : maxH, j ? g[i][j - 1] : maxH); g[i].push(i === 0 && j === 0 ? maxH : r.int(Math.min(minH, cap), cap)); } }
      const f = flat(g);
      if (g[R - 1][0] > 0 && g[0][C - 1] > 0 && new Set(f).size >= 2 && sum(f) < R * C * maxH - 1) return g;
    }
    return R === 2 ? [[maxH, 1, 1].slice(0, C), [1, 1, 1].slice(0, C)] : [[maxH, 2, 1].slice(0, C), [2, 1, 1].slice(0, C), [1, 1, 1].slice(0, C)];
  }
  /** True when every stack is joined to the rest face to face (flood fill from the first stack). */
  const joined = (g) => {
    const R = g.length, C = g[0].length, seen = g.map((row) => row.map(() => false)), todo = [];
    for (let i = 0; i < R && !todo.length; i++) for (let j = 0; j < C && !todo.length; j++) if (g[i][j]) { todo.push([i, j]); seen[i][j] = true; }
    let k = 0;
    while (todo.length) {
      const [i, j] = todo.pop(); k++;
      for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) if (a >= 0 && b >= 0 && a < R && b < C && g[a][b] && !seen[a][b]) { seen[a][b] = true; todo.push([a, b]); }
    }
    return k === flat(g).filter((h) => h > 0).length;
  };
  const randGrid = (r, R, C, lo, hi) => {
    for (let tries = 0; tries < 300; tries++) {
      const g = Array.from({ length: R }, () => Array.from({ length: C }, () => r.int(lo, hi)));
      if (Math.max(...flat(g)) < 2 || flat(g).filter((h) => h > 0).length < 3 || g.some((row) => row.every((h) => h === 0)) || g[0].some((_, c) => g.every((row) => row[c] === 0)) || !joined(g)) continue;
      return g;
    }
    return Array.from({ length: R }, (_, i) => Array.from({ length: C }, (_, j) => (i === 0 && j === 0 ? Math.max(2, hi) : 1)));
  };

  /* ---------- keys for drawings on isometric dotty paper ---------- */
  const ISO_SCALE = ' Use one dot space for each edge of a cube.';
  const pl = (k, one, many) => k + ' ' + (k === 1 ? one : many || one + 's');
  /** What a correct isometric drawing of a cuboid a long, b wide, c high shows. */
  const cuboidKey = (a, b, c) => 'Drawing: three faces show. The vertical edges are ' + pl(c, 'dot space') + ' long; the sloping edges are ' + pl(a, 'dot space') + ' one way and ' + pl(b, 'dot space') + ' the other way. With the edges of every cube drawn it shows ' + a * b + ' top, ' + a * c + ' front and ' + b * c + ' side faces of cubes. No horizontal lines.';
  /** What a correct isometric drawing of the solid with heights g shows, seen from a front corner from which no cube is hidden. */
  function solidKey(g) {
    const R = g.length, C = g[0].length, at = (i, j) => (i < 0 || j < 0 || i >= R || j >= C ? 0 : g[i][j]);
    let top = 0, front = 0, back = 0, left = 0, right = 0, tF = false, tB = false, tL = false, tR = false;
    for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) {
      const h = g[i][j]; if (h) top++;
      front += Math.max(0, h - at(i + 1, j)); back += Math.max(0, h - at(i - 1, j)); left += Math.max(0, h - at(i, j - 1)); right += Math.max(0, h - at(i, j + 1));
      // is a neighbouring stack taller towards the front, back, left or right? Then it hides cubes from that side
      if (at(i + 1, j) > h) tF = true;
      if (at(i - 1, j) > h) tB = true;
      if (at(i, j - 1) > h) tL = true;
      if (at(i, j + 1) > h) tR = true;
    }
    const base = 'Drawing: every stack is as tall as its number in the plan, vertical edges go straight up the page and there are no horizontal lines.';
    const view = [[tF || tR, 'front-right', front, right, 'front'], [tF || tL, 'front-left', front, left, 'front'], [tB || tR, 'back-right', back, right, 'back'], [tB || tL, 'back-left', back, left, 'back']].find((v) => !v[0]);
    if (!view) return base + ' From every corner some cubes are hidden behind taller stacks: draw it from the corner that shows the most.';
    return base + ' Seen from the ' + view[1] + ' corner with the edges of every cube drawn, it shows ' + top + ' top, ' + view[2] + ' ' + view[4] + ' and ' + view[3] + ' side faces of cubes.';
  }

  /* ---------- 7.08.01 ---------- */
  function netDraw(d, l, w, h, x, y, k, labels) {
    const rect = (x0, y0, ww, hh) => d.poly([[x0, y0], [x0 + ww, y0], [x0 + ww, y0 + hh], [x0, y0 + hh]], { fill: TOP, w: 0.3 });
    let cx = x; const sy = y + w * k;
    [l, w, l, w].forEach((ww) => { rect(cx, sy, ww * k, h * k); cx += ww * k; });
    rect(x, y, l * k, w * k); rect(x, sy + h * k, l * k, w * k);
    if (labels) {
      lab(d, l + ' cm', x + l * k / 2, y - 2.2); lab(d, w + ' cm', x - 1, y + w * k / 2, { align: 'right' });
      lab(d, h + ' cm', x + (2 * l + 2 * w) * k + 1, sy + h * k / 2, { align: 'left' });
    }
  }
  topic('7.08.01', {
    title: 'Drawing the net of a cuboid',
    notes: [
      'A **net** is a flat shape that folds up to make a solid.',
      'The net of a cuboid has **6 rectangles** in **3 matching pairs**.',
      'Edges that meet when the net is folded must be the same length.',
    ],
    example: {
      q: 'Draw a net of a cuboid 4 cm long, 3 cm wide and 2 cm high.',
      diagram: { h: 24, draw: (d) => netDraw(d, 4, 3, 2, 12, 3.5, 2.5, true) },
      steps: ['Four faces in a row: 4 × 2, 3 × 2, 4 × 2, 3 × 2', 'Top and bottom (4 × 3) on one 4 × 2 face', 'Check that edges which meet are equal.'],
      a: 'six rectangles in three matching pairs, as shown',
    },
    tips: ['Measure every edge with a ruler: matching edges must be equal or the net will not fold up.', 'The area of the net is the surface area of the cuboid.'],
    support: (r) => {
      const l = r.int(4, 9), w = r.int(2, l - 1), h = r.not(1, 6, [w, l]);
      return { q: 'A cuboid is ' + l + ' cm long, ' + w + ' cm wide and ' + h + ' cm high.', calc: false, parts: [
        { q: 'Write down the sizes of the six rectangles in its net.', a: 'two ' + l + ' cm × ' + w + ' cm, two ' + l + ' cm × ' + h + ' cm, two ' + w + ' cm × ' + h + ' cm', w: ['top and bottom, front and back, two ends'] },
        { q: 'Work out the total area of the net.', a: 2 * (l * w + l * h + w * h) + ' cm^2', w: ['2 × (' + l * w + ' + ' + l * h + ' + ' + w * h + ') = ' + 2 * (l * w + l * h + w * h)] },
      ] };
    },
    core: (r) => {
      if (r.chance(0.5)) {
        // an accurate net on the squared paper, 1 square to 1 cm: it must fit the panel, 12 squares across and 10 down
        const [l, w, h] = r.pick([[3, 2, 1], [3, 2, 4], [3, 2, 5], [4, 2, 1], [4, 2, 3], [4, 2, 5], [3, 1, 2], [4, 1, 2], [4, 1, 3], [5, 1, 2], [5, 1, 3], [5, 1, 4], [2, 1, 3], [2, 1, 4], [3, 1, 4], [4, 1, 5]]);
        const S = 2 * (l * w + l * h + w * h);
        return {
          q: 'A cuboid is ' + l + ' cm long, ' + w + ' cm wide and ' + h + ' cm high. Draw an accurate net of the cuboid on the grid. Use 1 small square for 1 cm. Then work out the total area of the net.', calc: false, grid: 'grid',
          a: 'a net of 6 rectangles, ' + 2 * (l + w) + ' squares across and ' + (h + 2 * w) + ' squares down with the four side faces in a row; area ' + S + ' cm^2',
          w: ['Net: four side faces in a row (' + l + ' × ' + h + ', ' + w + ' × ' + h + ', ' + l + ' × ' + h + ', ' + w + ' × ' + h + ' squares), with the ' + l + ' × ' + w + ' top and bottom joined above and below one ' + l + ' × ' + h + ' face', 'Other correct nets are possible: check there are two ' + l + ' × ' + w + ', two ' + l + ' × ' + h + ' and two ' + w + ' × ' + h + ' rectangles and that edges which meet are equal', 'Area = 2 × (' + l * w + ' + ' + l * h + ' + ' + w * h + ') = ' + S],
        };
      }
      // small enough to fit the 12 × 10 grid panel at 1 square to 1 cm, in case the pupil draws it there
      const l = r.int(3, 4), w = r.int(2, 6 - l), h = r.not(1, 4, [w]);
      const S = 2 * (l * w + l * h + w * h);
      return {
        q: 'Sketch a net of a cuboid ' + l + ' cm long, ' + w + ' cm wide and ' + h + ' cm high. Label the length of every edge on your net. Then work out the total area of the net.', calc: false,
        a: 'a net of 6 rectangles; area ' + S + ' cm^2',
        w: ['Net: four side faces in a row (' + l + ' × ' + h + ', ' + w + ' × ' + h + ', ' + l + ' × ' + h + ', ' + w + ' × ' + h + '), with the ' + l + ' × ' + w + ' top and bottom on the two ' + l + ' cm edges of one ' + l + ' × ' + h + ' face', 'Area = 2 × (' + l * w + ' + ' + l * h + ' + ' + w * h + ') = ' + S],
      };
    },
    extend: (r) => {
      const l = r.int(4, 9), w = r.int(2, 6), h = r.int(2, 8), S = 2 * (l * w + l * h + w * h);
      const nm = r.name(), a = r.int(4, 8), b = r.int(2, a - 1), c = r.not(1, 5, [b, a]), k = r.not(1, 6, [c, a, b]);
      return { calc: false, parts: [
        { q: 'The net of a cuboid has a total area of ' + S + ' cm^2. The cuboid is ' + l + ' cm long and ' + w + ' cm wide. How high is it?', a: h + ' cm', w: ['Top and bottom: 2 × ' + l + ' × ' + w + ' = ' + 2 * l * w, 'Four sides: ' + S + ' − ' + 2 * l * w + ' = ' + (S - 2 * l * w), 'Total width of the four sides = ' + 2 * (l + w) + ', so height = ' + (S - 2 * l * w) + ' ÷ ' + 2 * (l + w) + ' = ' + h] },
        { q: nm + ' draws a net using two ' + a + ' × ' + b + ', two ' + a + ' × ' + c + ' and two ' + b + ' × ' + k + ' rectangles (cm). Explain why it cannot fold into a cuboid.', a: 'The cuboid would be ' + a + ' by ' + b + ' by ' + c + ', so the end faces must be ' + b + ' × ' + c + ', not ' + b + ' × ' + k + '. Edges that meet would not be the same length.', w: ['Matching pairs: ' + a + ' × ' + b + ' and ' + a + ' × ' + c + ' give edges ' + a + ', ' + b + ' and ' + c] },
      ] };
    },
  });

  /* ---------- 7.08.02 ---------- */
  topic('7.08.02', {
    title: 'Drawing solids on isometric paper',
    notes: [
      'Turn isometric paper so that the lines (or dots) run **vertically**.',
      'Vertical edges go along the vertical lines. All other edges go along the sloping lines.',
      'There are no horizontal lines in an isometric drawing, and hidden edges are not drawn.',
      'A cuboid a cubes long, b wide and c high uses a × b × c cubes.',
    ],
    example: {
      q: 'A cuboid is 3 cubes long, 2 cubes wide and 2 cubes high. How many cubes does it use?',
      diagram: { h: 26, draw: (d) => iso(d, [[2, 2, 2], [2, 2, 2]], 8, 1, 50, 25, { maxS: 5 }) },
      steps: ['Draw the front vertical edges first, then the sloping edges, then the top.', 'Count layers: each layer has 3 × 2 = 6 cubes.', '2 layers: 6 × 2 = 12'],
      a: '12 cubes',
    },
    tips: ['Count the hidden cubes too: a stack you can only see the top of still goes all the way down.', 'Check your paper is the right way round before you start drawing.'],
    support: (r) => {
      const a = r.int(2, 4), b = r.int(1, 3), c = r.int(1, 3);
      const g = Array.from({ length: b }, () => Array(a).fill(c));
      if (r.chance(0.5)) {
        // draw a cuboid on the isometric dotty paper
        return {
          q: 'A cuboid made from cubes is ' + pl(a, 'cube') + ' long, ' + pl(b, 'cube') + ' wide and ' + pl(c, 'cube') + ' high.', calc: false,
          parts: [
            { q: 'Draw the cuboid on the isometric dotty paper.' + ISO_SCALE, grid: 'iso', a: cuboidKey(a, b, c), w: ['Start with the nearest vertical edge, then draw the sloping edges along the lines of dots, then the top'] },
            { q: 'How many cubes are in the cuboid?', a: String(a * b * c), w: [a + ' × ' + b + ' × ' + c + ' = ' + a * b * c] },
          ],
        };
      }
      return {
        q: 'The cuboid is made from centimetre cubes.', calc: false,
        diagram: { w: 50, h: 38, draw: (d) => iso(d, g, 0, 1, 50, 37, { maxS: 6 }) },
        parts: [
          { q: 'How many cubes are in each layer?', a: String(a * b), w: [a + ' × ' + b + ' = ' + a * b] },
          { q: 'How many cubes are in the cuboid? What is its volume?', a: a * b * c + ' cubes, ' + a * b * c + ' cm^3', w: [a * b + ' × ' + c + ' layers = ' + a * b * c] },
        ],
      };
    },
    core: (r) => {
      const R = r.int(2, 3), C = r.pick([2, 3]), M = r.int(2, 3), g = stairs(r, R, C, M, 1), n = sum(flat(g));
      if (r.chance(0.5)) {
        // copy the solid onto the isometric dotty paper
        return {
          q: 'This solid is made from cubes. It has no hidden gaps.', calc: false,
          diagram: { w: 44, h: 24, under: true, draw: (d) => iso(d, g, 0, 0, 44, 24, { maxS: 5 }) },
          parts: [
            { q: 'Draw the solid on the isometric dotty paper.', grid: 'iso', a: solidKey(g).replace('its number in the plan', 'in the picture'), w: ['Stacks (back to front): ' + g.map((row) => row.join(', ')).join(' / ')] },
            { q: 'How many cubes are in the solid?', a: String(n), w: ['Total = ' + flat(g).join(' + ') + ' = ' + n] },
          ],
        };
      }
      return {
        q: 'The solid is made from cubes. There are no gaps behind the cubes you can see.', calc: false,
        diagram: { w: 52, h: 38, draw: (d) => iso(d, g, 0, 1, 52, 37, { maxS: 7 }) },
        parts: [
          { q: 'How many cubes are in the solid?', a: String(n), w: ['Stacks (back to front): ' + g.map((row) => row.join(', ')).join(' / '), 'Total = ' + n] },
          { q: 'How many more cubes are needed to make it into a cuboid ' + C + ' by ' + R + ' by ' + M + '?', a: String(R * C * M - n), w: [C + ' × ' + R + ' × ' + M + ' = ' + R * C * M, R * C * M + ' − ' + n + ' = ' + (R * C * M - n)] },
        ],
      };
    },
    extend: (r) => {
      const Nn = r.pick([12, 18, 20, 24, 30, 36]);
      const trip = []; for (let a = 1; a <= Nn; a++) for (let b = a; b <= Nn; b++) { const c = Nn / (a * b); if (Number.isInteger(c) && c >= b) trip.push(a + ' × ' + b + ' × ' + c); }
      const a = r.int(3, 5), b = r.int(3, 4), c = r.int(3, 4), g = Array.from({ length: b }, () => Array(a).fill(c));
      return {
        calc: false,
        diagram: { w: 46, h: 38, draw: (d) => iso(d, g, 0, 1, 46, 37, { maxS: 5 }) },
        parts: [
          { q: 'Write down three different cuboids that can be made from ' + Nn + ' cubes.', a: 'any three of: ' + trip.join(', '), w: ['Find three numbers that multiply to make ' + Nn] },
          { q: 'The cuboid shown is ' + a + ' by ' + b + ' by ' + c + '. It is dipped in paint. How many cubes have no paint on them?', a: String((a - 2) * (b - 2) * (c - 2)), w: ['The unpainted cubes are inside: take 1 off each end of every edge', '(' + a + ' − 2) × (' + b + ' − 2) × (' + c + ' − 2) = ' + (a - 2) + ' × ' + (b - 2) + ' × ' + (c - 2) + ' = ' + (a - 2) * (b - 2) * (c - 2)] },
        ],
      };
    },
  });

  /* ---------- 7.08.03 ---------- */
  function surfaceSquares(g) {
    const R = g.length, C = g[0].length, at = (i, j) => (i < 0 || j < 0 || i >= R || j >= C ? 0 : g[i][j]);
    let top = 0, dirs = [0, 0, 0, 0];
    for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) {
      const h = g[i][j]; if (!h) continue; top++;
      [[i + 1, j], [i - 1, j], [i, j - 1], [i, j + 1]].forEach(([a, b], k) => { dirs[k] += Math.max(0, h - at(a, b)); });
    }
    return { top, dirs, total: 2 * top + sum(dirs) };
  }
  topic('7.08.03', {
    title: 'Building a solid from its base',
    notes: [
      'A **numbered plan** is the view from above with a number on each square.',
      'Each number tells you how many cubes are stacked on that square. 0 or blank means no cubes.',
      'Total number of cubes = the sum of all the numbers.',
      'Use the arrow to see which side is the front when you build or draw the solid.',
    ],
    example: {
      q: 'Here is a numbered plan. How many cubes are in the solid?',
      diagram: { h: 26, draw: (d) => { numPlan(d, [[3, 2, 1], [1, 1, 0]], 4, 2, 6); iso(d, [[3, 2, 1], [1, 1, 0]], 26, 0, 46, 26, { maxS: 5.5 }); } },
      steps: ['Each number is the height of a stack.', 'Back row: 3 + 2 + 1 = 6,  front row: 1 + 1 + 0 = 2', 'Total = 6 + 2 = 8'],
      a: '8 cubes',
    },
    tips: ['Count hidden cubes: a stack of 3 has 3 cubes even if you only see its top.', 'Look at the arrow: the bottom of the plan is the front of the solid.'],
    support: (r) => {
      const R = 2, C = 3, g = randGrid(r, R, C, 0, 3), n = sum(flat(g)), base = flat(g).filter((h) => h > 0).length;
      return {
        q: 'The numbered plan shows a solid made from cubes.', calc: false,
        diagram: { w: 30, h: 26, draw: (d) => numPlan(d, g, 3, 2, 7) },
        parts: [
          { q: 'How many cubes are in the solid?', a: String(n), w: [flat(g).join(' + ') + ' = ' + n] },
          { q: 'How many cubes are on the bottom layer?', a: String(base), w: ['Count the squares that are not 0: ' + base] },
        ],
      };
    },
    core: (r) => {
      const R = 2, C = r.pick([2, 3]), M = r.int(2, 3), g = stairs(r, R, C, M, 1), n = sum(flat(g));
      if (r.chance(0.5)) {
        // from the numbered plan to the solid, drawn on the isometric dotty paper
        return {
          q: 'The numbered plan shows a solid made from cubes.', calc: false,
          diagram: { w: 30, h: 22, under: true, draw: (d) => numPlan(d, g, 3, 1, 7) },
          parts: [
            { q: 'Draw the solid on the isometric dotty paper.', grid: 'iso', a: solidKey(g), w: ['Each number is the height of a stack: ' + planText(g)] },
            { q: 'How many cubes are in the solid?', a: String(n), w: [flat(g).join(' + ') + ' = ' + n] },
          ],
        };
      }
      return {
        q: 'The solid is made from cubes. There are no gaps behind the cubes you can see.', calc: false,
        diagram: { w: 56, h: 38, draw: (d) => iso(d, g, 0, 1, 56, 37, { arrows: true, maxS: 7 }) },
        parts: [
          { q: 'Draw a numbered plan of the solid. Show which side is the front.', a: planText(g), w: ['Write the height of each stack on its square, with the front at the bottom'] },
          { q: 'How many cubes are in the solid?', a: String(n), w: [flat(g).join(' + ') + ' = ' + n] },
        ],
      };
    },
    extend: (r) => {
      const R = 2, C = 3, g = randGrid(r, R, C, 0, 3), n = sum(flat(g)), M = Math.max(...flat(g)), S = surfaceSquares(g);
      return {
        q: 'The numbered plan shows a solid made from 1 cm cubes.', calc: false,
        diagram: { w: 30, h: 26, draw: (d) => numPlan(d, g, 3, 2, 7) },
        parts: [
          { q: 'How many more cubes are needed to make the solid into a cuboid ' + C + ' cm by ' + R + ' cm by ' + M + ' cm?', a: String(R * C * M - n), w: ['Cuboid: ' + C + ' × ' + R + ' × ' + M + ' = ' + R * C * M, 'Solid: ' + n + ' cubes,  ' + R * C * M + ' − ' + n + ' = ' + (R * C * M - n)] },
          { q: 'Work out the surface area of the solid, including its base.', a: S.total + ' cm^2', w: ['Top and bottom: 2 × ' + S.top + ' = ' + 2 * S.top, 'Front ' + S.dirs[0] + ', back ' + S.dirs[1] + ', left ' + S.dirs[2] + ', right ' + S.dirs[3] + ' (count the exposed squares from each side)', 'Total = ' + 2 * S.top + ' + ' + sum(S.dirs) + ' = ' + S.total] },
        ],
      };
    },
  });

  /* ---------- 7.08.04 ---------- */
  const PERMS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  topic('7.08.04', {
    title: 'Packing boxes into a larger box',
    notes: [
      'Line up the edges: divide each big edge by the matching small edge.',
      '**Round down** each answer: only whole boxes fit.',
      'Multiply the three answers to get the number of boxes.',
      'Try the small box other ways round. Never just divide the volumes.',
    ],
    example: {
      q: 'How many bricks 10 cm by 6 cm by 5 cm fit in a crate 50 cm by 30 cm by 22 cm, packed the same way round?',
      steps: ['50 ÷ 10 = 5,  30 ÷ 6 = 5,  22 ÷ 5 = 4.4 → 4', '5 × 5 × 4 = 100', 'Dividing the volumes gives 33 000 ÷ 300 = 110: too many, because 2 cm is wasted at the top.'],
      a: '100 bricks',
    },
    tips: ['Round down, never up: you cannot fit part of a box.', 'Write the big box above the small box so the matching edges line up.'],
    support: (r) => {
      const a = r.pick([2, 3, 4, 5]), b = r.pick([2, 3, 4, 5, 6]), c = r.pick([1, 2, 3]), k = r.int(2, 6), l = r.int(2, 5), m = r.int(2, 5);
      return { q: 'Boxes ' + a + ' cm by ' + b + ' cm by ' + c + ' cm are packed into a crate ' + k * a + ' cm by ' + l * b + ' cm by ' + m * c + ' cm, all the same way round.', calc: false, parts: [
        { q: 'How many boxes fit along each edge of the crate?', a: k + ', ' + l + ' and ' + m, w: [k * a + ' ÷ ' + a + ' = ' + k + ',  ' + l * b + ' ÷ ' + b + ' = ' + l + ',  ' + m * c + ' ÷ ' + c + ' = ' + m] },
        { q: 'How many boxes fit in the crate?', a: String(k * l * m), w: [k + ' × ' + l + ' × ' + m + ' = ' + k * l * m] },
      ] };
    },
    core: (r) => {
      let a, b, c, L, W, H;
      do { a = r.int(3, 6); b = r.int(3, 6); c = r.int(2, 5); L = a * r.int(3, 6) + r.int(0, a - 1); W = b * r.int(2, 5) + r.int(0, b - 1); H = c * r.int(2, 4) + r.int(0, c - 1); } while (L % a === 0 && W % b === 0 && H % c === 0);
      const n = Math.floor(L / a) * Math.floor(W / b) * Math.floor(H / c), nm = r.name();
      return { q: 'A box measures ' + L + ' cm by ' + W + ' cm by ' + H + ' cm inside. Bricks measure ' + a + ' cm by ' + b + ' cm by ' + c + ' cm. They are packed with the ' + a + ' cm edge along the ' + L + ' cm side and the ' + b + ' cm edge along the ' + W + ' cm side.', calc: false, parts: [
        { q: 'How many bricks fit in the box?', a: String(n), w: [L + ' ÷ ' + a + ' → ' + Math.floor(L / a) + ',  ' + W + ' ÷ ' + b + ' → ' + Math.floor(W / b) + ',  ' + H + ' ÷ ' + c + ' → ' + Math.floor(H / c) + ' (round down)', Math.floor(L / a) + ' × ' + Math.floor(W / b) + ' × ' + Math.floor(H / c) + ' = ' + n] },
        { q: nm + ' divides the volume of the box by the volume of a brick. Explain why this gives too many.', a: 'The edges do not all divide exactly, so there are gaps that whole bricks cannot fill. Bricks cannot be cut up.', w: ['Box ' + N(L * W * H) + ' cm^3 ÷ brick ' + a * b * c + ' cm^3 = ' + N(F.round(L * W * H / (a * b * c), 2)) + ', more than ' + n] },
      ] };
    },
    extend: (r) => {
      let big, sm, counts, best, bi;
      do {
        sm = [r.int(2, 6), r.int(2, 6), r.int(2, 5)];
        big = [r.int(12, 30), r.int(10, 25), r.int(8, 20)];
        counts = PERMS.map((p) => Math.floor(big[0] / sm[p[0]]) * Math.floor(big[1] / sm[p[1]]) * Math.floor(big[2] / sm[p[2]]));
        best = Math.max(...counts); bi = counts.indexOf(best);
      } while (new Set(sm).size < 3 || best === 0 || counts.filter((v) => v === best).length > 2 || counts[0] === best || best * sm[0] * sm[1] * sm[2] === big[0] * big[1] * big[2]);
      const p = PERMS[bi], empty = big[0] * big[1] * big[2] - best * sm[0] * sm[1] * sm[2];
      const line = (q) => q.map((i) => sm[i]).join(' × ') + ': ' + q.map((i, j) => Math.floor(big[j] / sm[i])).join(' × ') + ' = ' + counts[PERMS.indexOf(q)];
      return { q: 'Boxes measure ' + sm.join(' cm by ') + ' cm. They are packed into a crate ' + big.join(' cm by ') + ' cm inside. All the boxes must be packed the same way round.', calc: true, parts: [
        { q: 'Find the greatest number of boxes that fit.', a: String(best), w: ['Line up with ' + big.join(' × ') + ':', line(PERMS[0]) + ';   ' + line(PERMS[1]), line(PERMS[2]) + ';   ' + line(PERMS[3]), line(PERMS[4]) + ';   ' + line(PERMS[5]), 'Best: ' + p.map((i) => sm[i]).join(' × ') + ' gives ' + best] },
        { q: 'How much space in the crate is left empty?', a: N(empty) + ' cm^3', w: ['Crate: ' + N(big[0] * big[1] * big[2]) + ' cm^3,  boxes: ' + best + ' × ' + sm[0] * sm[1] * sm[2] + ' = ' + N(best * sm[0] * sm[1] * sm[2]), N(big[0] * big[1] * big[2]) + ' − ' + N(best * sm[0] * sm[1] * sm[2]) + ' = ' + N(empty)] },
      ] };
    },
  });

  /* ---------- 7.08.05 ---------- */
  const VIEWBANK = [
    ['a cylinder standing upright', 'plan', 'a circle'],
    ['a cylinder standing upright', 'front elevation', 'a rectangle'],
    ['a cone standing on its base', 'plan', 'a circle with a dot at the centre'],
    ['a cone standing on its base', 'front elevation', 'a triangle'],
    ['a square-based pyramid', 'plan', 'a square with both diagonals drawn'],
    ['a square-based pyramid', 'front elevation', 'a triangle'],
    ['a sphere', 'plan', 'a circle'],
    ['a cube', 'side elevation', 'a square'],
    ['a triangular prism lying on a rectangular face, with a triangular end facing you', 'front elevation', 'a triangle'],
    ['a cuboid 5 cm by 3 cm by 2 cm standing on its 5 cm by 3 cm face', 'plan', 'a 5 cm by 3 cm rectangle'],
  ];
  /** Stairs-shaped solid whose plan, front and side views are all different shapes. */
  function distinctSolid(r) {
    for (let t = 0; t < 80; t++) {
      const R = r.int(2, 3), C = r.int(2, 3), g = stairs(r, R, C, r.int(2, 3), 0);
      const ks = [vKey(planV(g)), vKey(elevV(fronts(g))), vKey(elevV(sides(g)))];
      if (new Set(ks).size === 3) return g;
    }
    return [[3, 2, 1], [1, 1, 0]];
  }
  topic('7.08.05', {
    title: 'Recognising plans and elevations',
    notes: [
      'The **plan** is the view from directly above.',
      'The **front elevation** is the view from the front; the **side elevation** is the view from the side.',
      'Each view is a **flat 2D** shape: never draw it in 3D.',
      'An elevation shows the tallest stack in each column, as you look at it.',
    ],
    example: {
      q: 'A solid is a row of three cubes with one extra cube on top of the left cube. Describe its plan and elevations.',
      diagram: { h: 22, draw: (d) => { iso(d, [[2, 1, 1]], 0, 1, 34, 20, { maxS: 5.5 }); drawView(d, planV([[2, 1, 1]]), 38, 10, 4, 'plan'); drawView(d, elevV([2, 1, 1]), 53, 6, 4, 'front'); drawView(d, elevV([2]), 68, 6, 4, 'side'); } },
      steps: ['Plan: three squares in a row.', 'Front: three squares with one more on top at the left.', 'Side: two squares, one above the other.'],
      a: 'see the three views',
    },
    tips: ['Elevations are flat: draw squares, not cubes.', 'Make sure you know which way is the front. Look for the arrow.'],
    support: (r) => {
      const items = r.shuffle(VIEWBANK.map((_, i) => i)).slice(0, 3).map((i) => VIEWBANK[i]);
      return { calc: false, parts: items.map(([s, v, a]) => ({ q: 'What is the ' + v + ' of ' + s + '?', a, w: [v === 'plan' ? 'Look from directly above.' : 'Look straight at it from the ' + (v[0] === 'f' ? 'front.' : 'side.')] })) };
    },
    core: (r) => {
      const g = distinctSolid(r), views = [['plan', planV(g)], ['front elevation', elevV(fronts(g))], ['side elevation', elevV(sides(g))]];
      const order = r.shuffle([0, 1, 2]), L = 'PQR';
      const u = 3.6, M = Math.max(...flat(g));
      return {
        q: 'The solid is made from cubes. P, Q and R are its plan, front elevation and side elevation (the side is seen from the right). Which view is which?', calc: false,
        diagram: { w: 100, h: 36, draw: (d) => {
          iso(d, g, 0, 1, 50, 35, { arrows: true, side: true, maxS: 6.5 });
          let x = 52;
          order.forEach((vi, k) => { const v = views[vi][1]; drawView(d, v, x, 4 + (M - v.rows) * u, u, L[k]); x += v.cols * u + 5; });
        } },
        a: order.map((vi, k) => views[vi][0] + ' = ' + L[k]).sort((p, q) => ['plan', 'front', 'side'].indexOf(p.split(' ')[0]) - ['plan', 'front', 'side'].indexOf(q.split(' ')[0])).join(',  '),
        w: ['Plan: squares seen from above (' + g.length + ' rows)', 'Front: column heights ' + list(fronts(g)) + ' (left to right)', 'Side: column heights ' + list(sides(g)) + ' (front to back)'],
      };
    },
    extend: (r) => {
      const g = distinctSolid(r), nm = r.name(), wrong = r.pick(['side elevation', 'plan']);
      const wv = wrong === 'plan' ? planV(g) : elevV(sides(g)), u = 4;
      return {
        q: nm + ' says the grid shows the front elevation of this solid.', calc: false,
        diagram: { w: 80, h: 36, draw: (d) => { iso(d, g, 0, 1, 52, 35, { arrows: true, side: true, maxS: 6.5 }); drawView(d, wv, 58, 6, u, nm + "'s view"); } },
        parts: [
          { q: 'Which view has ' + nm + ' actually drawn?', a: 'the ' + wrong, w: [wrong === 'plan' ? 'It shows the squares seen from above.' : 'It shows the column heights seen from the side: ' + list(sides(g)) + '.'] },
          { q: 'Describe the correct front elevation.', a: fronts(g).length + ' columns of squares with heights ' + list(fronts(g)) + ' (left to right)', w: ['Look from the front: the tallest stack in each column'] },
        ],
      };
    },
  });

  /* ---------- 7.08.06 ---------- */
  topic('7.08.06', {
    title: 'Drawing plans and elevations',
    notes: [
      'Draw each view on squared paper as a **flat** shape.',
      'Plan: look down from above. Front and side elevations: look straight at the front or side.',
      'For a solid made of cubes, each elevation shows the **tallest stack** in each column.',
      'Draw a line inside a view wherever the height or depth changes. For a solid made of cubes you can show every square instead.',
    ],
    example: {
      q: 'A solid has a 2 by 2 base. The heights are 2 and 1 at the front and 1 and 1 at the back. Draw its plan and its front and side elevations.',
      diagram: { h: 18, draw: (d) => { const g = [[1, 1], [2, 1]]; drawView(d, planV(g), 4, 4, 4.5, 'plan'); drawView(d, elevV(fronts(g)), 22, 4, 4.5, 'front'); drawView(d, elevV([2, 1]), 40, 4, 4.5, 'side'); } },
      steps: ['Plan: a 2 by 2 square.', 'Front: the left column is 2 tall, the right is 1.', 'Side: the front column is 2 tall, the back is 1.'],
      a: 'see the three views',
    },
    tips: ['Count the squares along each edge carefully: each view must match the solid.', 'Never draw an elevation in 3D: no sloping lines.'],
    support: (r) => {
      const l = r.int(3, 7), w = r.int(2, 4), h = r.not(2, 5, [w]);
      return {
        q: 'The cuboid is ' + l + ' cm long, ' + w + ' cm wide and ' + h + ' cm high. Describe its plan, front elevation and side elevation, giving their sizes.', calc: false,
        diagram: { w: 52, h: 34, draw: (d) => isoBox(d, l, w, h, 0, 1, 52, 33) },
        a: 'plan: ' + l + ' cm by ' + w + ' cm rectangle;  front: ' + l + ' cm by ' + h + ' cm rectangle;  side: ' + w + ' cm by ' + h + ' cm rectangle',
        w: ['From above you see length × width', 'From the front you see length × height', 'From the side you see width × height'],
      };
    },
    core: (r) => {
      const R = 2, C = r.pick([2, 3]), g = stairs(r, R, C, r.int(2, 3), 1);
      return {
        q: 'The solid is made from cubes. On squared paper, draw its plan, front elevation and side elevation (the side seen from the right).', calc: false,
        diagram: { w: 56, h: 38, draw: (d) => iso(d, g, 0, 1, 56, 37, { arrows: true, side: true, maxS: 7 }) },
        a: 'plan: ' + C + ' by ' + R + ' rectangle;  front: columns of squares with heights ' + list(fronts(g)) + ' (left to right);  side: columns with heights ' + list(sides(g)) + ' (front to back).  Inside each view, draw a line wherever the height or depth changes, or show every square',
        w: ['Plan: every square of the base is covered, so a ' + C + ' by ' + R + ' rectangle', 'Front: tallest stack in each column: ' + list(fronts(g)), 'Side: tallest stack in each row, front row first: ' + list(sides(g))],
      };
    },
    extend: (r) => {
      const g = randGrid(r, 2, 3, 0, 3), pl = planV(g);
      const rows = g.map((row, i) => (i ? 'front' : 'back') + ' row: ' + row.map((h) => (h ? '■' : '□')).join(''));
      return {
        q: 'The numbered plan shows a solid made from cubes. Draw its plan, front elevation and side elevation (seen from the right).', calc: false,
        diagram: { w: 30, h: 26, draw: (d) => numPlan(d, g, 3, 2, 7) },
        a: 'plan: ' + rows.join(', ') + ';  front: columns of squares with heights ' + list(fronts(g)) + ' (left to right);  side: columns with heights ' + list(sides(g)) + ' (front to back).  Inside each view, draw a line wherever the height or depth changes, or show every square',
        w: ['Plan: a square wherever the number is not 0 (' + pl.cells.length + ' squares)', 'Front: the largest number in each column: ' + list(fronts(g)), 'Side: the largest number in each row, front row first: ' + list(sides(g))],
      };
    },
  });

  /* ---------- 7.08.07 ---------- */
  /** All full-base grids (heights 1..3) with the given front and side views. */
  function solutions(R, C, Fh, Sh) {
    const out = [], cur = Array(R * C).fill(1);
    const rec = (i) => {
      if (i === R * C) {
        const g = Array.from({ length: R }, (_, a) => cur.slice(a * C, a * C + C));
        if (fronts(g).join() === Fh.join() && sides(g).join() === Sh.join()) out.push(g);
        return;
      }
      const row = Math.floor(i / C), col = i % C, cap = Math.min(Fh[col], Sh[R - 1 - row]);
      for (let h = 1; h <= cap; h++) { cur[i] = h; rec(i + 1); }
    };
    rec(0);
    return out;
  }
  function viewsDiagram(g) {
    const F_ = fronts(g), S_ = sides(g), u = 4, M = Math.max(...F_);
    return { w: 62, h: 30, draw: (d) => {
      const pv = planV(g);
      drawView(d, pv, 2, 3 + (M - pv.rows) * u, u, 'plan');
      const fx = 2 + pv.cols * u + 6;
      drawView(d, elevV(F_), fx, 3, u, 'front');
      drawView(d, elevV(S_), fx + F_.length * u + 6, 3, u, 'side');
    } };
  }
  topic('7.08.07', {
    title: 'Drawing a solid from its views',
    notes: [
      'The **plan** shows where the stacks are: put one cube on each square.',
      'The **front** and **side elevations** show the tallest stack in each column and each row.',
      'Build up the stacks, then draw the solid on isometric dotty paper.',
      'Check your solid against **all three** views. Sometimes more than one solid fits.',
    ],
    example: {
      q: 'The plan is a 2 by 2 square. The front and side elevations are both 2 tall only on the left (front-left). Find the solid.',
      steps: ['The plan is 2 by 2, so place 4 cubes.', 'Only the front-left stack can be 2 tall: add 1 cube there.', 'Total = 4 + 1 = 5 cubes. Check all three views.'],
      a: '5 cubes: numbered plan back row 1, 1; front row 2, 1',
    },
    tips: ['A tall column in the front elevation must meet a tall column in the side elevation.', 'Draw the numbered plan first, then the isometric drawing.'],
    support: (r) => {
      const C = r.int(3, 5), hs = Array.from({ length: C }, () => r.int(1, 4)); if (Math.max(...hs) < 2) hs[0] = 2;
      return {
        q: 'A solid made from cubes has a plan that is a row of ' + C + ' squares. Its front elevation is shown.', calc: false,
        diagram: { w: 34, h: 24, draw: (d) => drawView(d, elevV(hs), 3, 1, 4, 'front') },
        parts: [
          { q: 'How tall is the tallest stack?', a: Math.max(...hs) + ' cubes', w: ['Count the squares in the tallest column'] },
          { q: 'How many cubes are in the solid?', a: String(sum(hs)), w: ['Only one row, so each column is one stack: ' + hs.join(' + ') + ' = ' + sum(hs)] },
        ],
      };
    },
    core: (r) => {
      let g = null;
      for (let t = 0; t < 200 && !g; t++) {
        const R = 2, C = r.pick([2, 3]), cand = Array.from({ length: R }, () => Array.from({ length: C }, () => r.int(1, 3)));
        if (Math.max(...flat(cand)) < 2 || sum(flat(cand)) === R * C * 3) continue;
        if (solutions(R, C, fronts(cand), sides(cand)).length === 1) g = cand;
      }
      if (!g) g = [[3, 1, 1], [1, 1, 1]];
      return {
        q: 'The plan (front at the bottom), front elevation and side elevation (from the right) of a solid made from cubes.', calc: false,
        diagram: Object.assign(viewsDiagram(g), { under: true, h: 9 + 4 * Math.max(...flat(g)) }),
        parts: [
          { q: 'Write its numbered plan and count the cubes.', a: planText(g) + ';  ' + sum(flat(g)) + ' cubes', w: ['Plan: one cube on each of the ' + g.length * g[0].length + ' squares', 'Front heights ' + list(fronts(g)) + ' and side heights ' + list(sides(g)) + ' (front to back)', 'Each stack is as tall as both views allow: ' + planText(g)] },
          { q: 'Draw the solid on the isometric dotty paper.', grid: 'iso', a: solidKey(g), w: ['The solid is ' + g[0].length + ' stacks wide and ' + g.length + ' deep'] },
        ],
      };
    },
    extend: (r) => {
      let g, sols;
      do { g = Array.from({ length: 2 }, () => Array.from({ length: 3 }, () => r.int(1, 3))); sols = solutions(2, 3, fronts(g), sides(g)); } while (sols.length < 2);
      const tot = sols.map((s) => sum(flat(s))), mx = Math.max(...tot), mn = Math.min(...tot);
      const big = sols[tot.indexOf(mx)], small = sols[tot.indexOf(mn)];
      return {
        q: 'The plan (front at the bottom), front elevation and side elevation (from the right) of a solid made from cubes.', calc: false,
        diagram: viewsDiagram(g),
        parts: [
          { q: 'What is the greatest number of cubes it could have?', a: String(mx), w: ['Make every stack as tall as both views allow:', planText(big)] },
          { q: 'What is the smallest number of cubes it could have?', a: String(mn), w: ['Use as few tall stacks as possible, still matching every view:', planText(small)] },
        ],
      };
    },
  });
})();
