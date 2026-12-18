/* Year 5 · Unit 5.05 Reflection, Translation, Rotation and Coordinates */
(function () {
  const { topic, fmt: F } = RS;
  const n = F.n;
  const FILL = [205, 220, 245], FILL2 = [250, 215, 190], SHADE = [150, 180, 225];
  const rad = (a) => (a * Math.PI) / 180;
  const ord = F.ord;

  /* ---------- helpers ---------- */
  const co = (p) => '(' + n(p[0]) + ', ' + n(p[1]) + ')';
  const coList = (pts) => pts.map(co).join(', ');
  const mv = (dx, dy) => {
    const a = [];
    if (dx) a.push(Math.abs(dx) + (Math.abs(dx) === 1 ? ' square ' : ' squares ') + (dx > 0 ? 'right' : 'left'));
    if (dy) a.push(Math.abs(dy) + (Math.abs(dy) === 1 ? ' square ' : ' squares ') + (dy > 0 ? 'up' : 'down'));
    return a.join(' and ') || 'no move';
  };
  const add = (p, q) => [p[0] + q[0], p[1] + q[1]];
  const bbox = (pts) => [Math.min(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[0])), Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[1]))];
  const inBox = (pts, x0, x1, y0, y1) => pts.every(([x, y]) => x >= x0 && x <= x1 && y >= y0 && y <= y1);
  const centroid = (pts) => [pts.reduce((a, p) => a + p[0], 0) / pts.length, pts.reduce((a, p) => a + p[1], 0) / pts.length];
  const regPts = (k) => Array.from({ length: k }, (_, i) => { const a = rad(270 - 180 / k + (i * 360) / k); return [Math.cos(a), Math.sin(a)]; });

  /** Draw a shape (maths coords, y up) scaled to fit a w × h box centred at (cx, cy). */
  function fitDraw(d, pts, cx, cy, w, h, fill) {
    const [x0, x1, y0, y1] = bbox(pts);
    const s = Math.min(w / (x1 - x0 || 1), h / (y1 - y0 || 1));
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    d.poly(pts.map(([x, y]) => [cx + (x - mx) * s, cy - (y - my) * s]), { fill: fill || FILL, w: 0.4 });
  }

  /** Shapes with their lines of symmetry and order of rotational symmetry. */
  const SYM = [
    { name: 'square', pts: [[-1, -1], [1, -1], [1, 1], [-1, 1]], lines: 4, order: 4 },
    { name: 'rectangle', pts: [[-1.5, -0.8], [1.5, -0.8], [1.5, 0.8], [-1.5, 0.8]], lines: 2, order: 2 },
    { name: 'equilateral triangle', pts: regPts(3), lines: 3, order: 3 },
    { name: 'isosceles triangle', pts: [[-0.8, -1], [0.8, -1], [0, 1.3]], lines: 1, order: 1 },
    { name: 'right-angled triangle', pts: [[-1, -1], [1, -1], [-1, 0.5]], lines: 0, order: 1 },
    { name: 'kite', pts: [[0, 1.2], [0.8, 0.5], [0, -1.3], [-0.8, 0.5]], lines: 1, order: 1 },
    { name: 'rhombus', pts: [[0, 1.3], [0.8, 0], [0, -1.3], [-0.8, 0]], lines: 2, order: 2 },
    { name: 'parallelogram', pts: [[-1.4, -0.7], [0.7, -0.7], [1.4, 0.7], [-0.7, 0.7]], lines: 0, order: 2 },
    { name: 'isosceles trapezium', pts: [[-1.3, -0.7], [1.3, -0.7], [0.7, 0.7], [-0.7, 0.7]], lines: 1, order: 1 },
    { name: 'regular pentagon', pts: regPts(5), lines: 5, order: 5 },
    { name: 'regular hexagon', pts: regPts(6), lines: 6, order: 6 },
    { name: 'regular octagon', pts: regPts(8), lines: 8, order: 8 },
    { name: 'plus shape', pts: [[-1, -3], [1, -3], [1, -1], [3, -1], [3, 1], [1, 1], [1, 3], [-1, 3], [-1, 1], [-3, 1], [-3, -1], [-1, -1]], lines: 4, order: 4 },
    { name: 'L shape', pts: [[0, 0], [2, 0], [2, 1], [1, 1], [1, 2], [0, 2]], lines: 1, order: 1 },
    { name: 'S shape', pts: [[-1.5, -1], [0.5, -1], [0.5, 0], [1.5, 0], [1.5, 1], [-0.5, 1], [-0.5, 0], [-1.5, 0]], lines: 0, order: 2 },
  ];
  const SYM_WHY = {
    'square': 'vertical, horizontal and 2 diagonals', 'rectangle': 'vertical and horizontal only, not the diagonals', 'equilateral triangle': 'one from each corner to the middle of the opposite side',
    'isosceles triangle': 'down the middle only', 'right-angled triangle': 'no fold makes the halves match', 'kite': 'through the two corners where equal sides meet', 'rhombus': 'both diagonals',
    'parallelogram': 'no fold makes the halves match', 'isosceles trapezium': 'down the middle only', 'regular pentagon': 'one through each corner', 'regular hexagon': '3 through opposite corners and 3 through opposite sides',
    'regular octagon': '4 through opposite corners and 4 through opposite sides', 'plus shape': 'vertical, horizontal and 2 diagonals', 'L shape': 'the diagonal through the corner only', 'S shape': 'no fold makes the halves match',
  };
  /** three different shapes drawn in a row, labelled A, B, C */
  function threeShapes(r, filter) {
    const list = r.shuffle(SYM.filter(filter || (() => true)));
    const picks = [];
    for (const s of list) { if (picks.length < 3 && !picks.some((p) => p.lines === s.lines && p.order === s.order)) picks.push(s); }
    return { picks, diagram: { w: 60, h: 24, draw: (d) => picks.forEach((s, i) => { fitDraw(d, s.pts, 10 + 20 * i, 9, 15, 15, FILL); d.text('**' + 'ABC'[i] + '**', 10 + 20 * i, 21, { size: 8 }); }) } };
  }

  /** coordinate grid in the first quadrant: o = { x1, y1, s } */
  function plane(o) {
    const s = o.s || 3.6, pl = 5, pt = 3;
    const X = (x) => pl + x * s, Y = (y) => pt + (o.y1 - y) * s;
    return {
      X, Y, w: pl + o.x1 * s + 4, h: pt + o.y1 * s + 5,
      P: (pts) => pts.map(([x, y]) => [X(x), Y(y)]),
      draw(d) {
        d.grid(X(0), Y(o.y1), o.x1 * s, o.y1 * s, s);
        d.line(X(0), Y(0), X(0), Y(o.y1), { w: 0.45 });
        d.line(X(0), Y(0), X(o.x1), Y(0), { w: 0.45 });
        for (let x = 1; x <= o.x1; x++) d.text(n(x), X(x), Y(0) + 2.2, { size: 5.5 });
        for (let y = 1; y <= o.y1; y++) d.text(n(y), X(0) - 1, Y(y), { size: 5.5, align: 'right' });
        d.text('0', X(0) - 1, Y(0) + 2.2, { size: 5.5, align: 'right' });
        d.text('x', X(o.x1) + 1.3, Y(0), { size: 6.5, align: 'left' });
        d.text('y', X(0), Y(o.y1) - 1.8, { size: 6.5 });
      },
      shape(d, pts, label, fill) {
        d.poly(this.P(pts), { fill: fill || FILL, w: 0.45 });
        if (label) { const c = centroid(pts); d.text('**' + label + '**', X(c[0]), Y(c[1]), { size: 7 }); }
      },
      dot(d, p, label) {
        d.circle(X(p[0]), Y(p[1]), 0.7, { fill: [20, 24, 33] });
        if (label) d.text(label, X(p[0]) + 1.2, Y(p[1]) - 1.8, { size: 6.5, align: 'left' });
      },
      mirror(d, m) {
        if (m.t === 'x') d.line(X(m.v), Y(0), X(m.v), Y(o.y1), { dash: true, w: 0.6 });
        else d.line(X(0), Y(m.v), X(o.x1), Y(m.v), { dash: true, w: 0.6 });
      },
    };
  }

  /** small grid shapes as offsets from (0, 0) */
  const SHAPES = [
    [[0, 0], [2, 0], [0, 2]],
    [[0, 0], [2, 0], [2, 3]],
    [[0, 0], [3, 0], [3, 1], [0, 1]],
    [[0, 0], [2, 0], [1, 2]],
    [[0, 0], [2, 0], [2, 1], [1, 1], [1, 2], [0, 2]],
    [[0, 0], [3, 0], [0, 2]],
  ];
  function shape(r) {
    let s = r.pick(SHAPES);
    const t = r.int(0, 3);
    for (let i = 0; i < t; i++) s = s.map(([x, y]) => [-y, x]);
    if (r.chance(0.5)) s = s.map(([x, y]) => [-x, y]);
    const [mx, , my] = bbox(s);
    return s.map(([x, y]) => [x - mx, y - my]);
  }
  const shift = (s, p) => s.map((q) => add(q, p));

  /** reflect p in m = { t: 'x' (vertical line x = v) | 'y' (horizontal line y = v), v } */
  const refl = (p, m) => (m.t === 'x' ? [2 * m.v - p[0], p[1]] : [p[0], 2 * m.v - p[1]]);
  const lineName = (m) => (m.t === 'x' ? 'a vertical mirror line through ' + m.v + ' on the x-axis' : 'a horizontal mirror line through ' + m.v + ' on the y-axis');
  /** working for one reflected point */
  function reflWork(p, m) {
    const q = refl(p, m);
    if (m.t === 'x') {
      const dd = Math.abs(p[0] - m.v), side = p[0] < m.v ? 'left' : 'right';
      return co(p) + ' is ' + dd + ' ' + (dd === 1 ? 'square' : 'squares') + ' ' + side + ' of the line, so x = ' + m.v + (side === 'left' ? ' + ' : ' − ') + dd + ' = ' + q[0] + ': ' + co(q);
    }
    const dd = Math.abs(p[1] - m.v), side = p[1] < m.v ? 'below' : 'above';
    return co(p) + ' is ' + dd + ' ' + (dd === 1 ? 'square' : 'squares') + ' ' + side + ' the line, so y = ' + m.v + (side === 'below' ? ' + ' : ' − ') + dd + ' = ' + q[1] + ': ' + co(q);
  }

  /* ======================================================================= */
  topic('5.05.01', {
    title: 'Counting lines of symmetry',
    notes: [
      'A **line of symmetry** (mirror line) splits a shape into two halves that match exactly when folded.',
      'Fold test: if you fold along the line, the two halves sit on top of each other.',
      'Check vertical, horizontal **and** diagonal lines.',
      'A **regular** polygon has as many lines of symmetry as it has sides.',
      'A circle has infinitely many lines of symmetry.',
    ],
    example: { q: 'How many lines of symmetry does a regular hexagon have?', steps: ['A regular hexagon has 6 equal sides and 6 equal angles.', 'Lines joining opposite corners: 3', 'Lines joining the middles of opposite sides: 3', 'Total: 3 + 3 = 6'], a: '6 lines of symmetry' },
    tips: ['Do not forget the diagonal lines, for example in a square.', 'A rectangle that is not a square has only 2 lines: its diagonals are **not** lines of symmetry.'],
    support: (r) => {
      const { picks, diagram } = threeShapes(r, (s) => s.lines <= 4);
      return { q: 'How many lines of symmetry does each shape have?', calc: false, diagram,
        a: picks.map((s, i) => 'ABC'[i] + ': ' + s.lines).join(',  '),
        w: picks.map((s, i) => 'ABC'[i] + ' (' + s.name + '): ' + SYM_WHY[s.name]) };
    },
    core: (r) => {
      const k = r.pick([5, 6, 7, 8, 9, 10]);
      const PN = { 5: 'pentagon', 6: 'hexagon', 7: 'heptagon', 8: 'octagon', 9: 'nonagon', 10: 'decagon' };
      const yes = r.shuffle(['A', 'B', 'C', 'D', 'E', 'H', 'M', 'O', 'T', 'U', 'V', 'W', 'X', 'Y']).slice(0, r.int(2, 3));
      const no = r.shuffle(['F', 'J', 'L', 'N', 'P', 'R', 'S', 'Z']).slice(0, 5 - yes.length);
      const letters = r.shuffle(yes.concat(no));
      const ys = letters.filter((l) => yes.includes(l));
      return { calc: false, parts: [
        { q: 'How many lines of symmetry does a regular ' + PN[k] + ' have?', a: String(k), w: ['A regular ' + PN[k] + ' has ' + k + ' sides.', 'Regular polygon: lines of symmetry = number of sides = ' + k] },
        { q: 'Which of these capital letters have at least one line of symmetry?\n' + letters.join('    '), a: ys.join(', '), w: [ys.join(', ') + ' can be folded so the halves match.', letters.filter((l) => !ys.includes(l)).join(', ') + ' cannot.'] },
      ] };
    },
    extend: (r) => {
      const k = r.pick([5, 6, 8, 9, 10]), s = r.int(3, 12);
      const PN = { 5: 'pentagon', 6: 'hexagon', 8: 'octagon', 9: 'nonagon', 10: 'decagon' };
      const nm = r.name();
      const claim = r.pick([
        { q: nm + ' says a rectangle has 4 lines of symmetry, because the diagonals cut it in half. Is ' + nm + ' right? Explain.', a: 'No. A rectangle that is not a square has 2 lines of symmetry. A diagonal makes two identical triangles, but they do not sit on top of each other when you fold.', w: ['Fold along a diagonal: the two triangles do not sit on top of each other.', 'Only the vertical and horizontal lines work: 2 lines.'] },
        { q: nm + ' says every triangle has at least one line of symmetry. Is ' + nm + ' right? Explain.', a: 'No. A scalene triangle (all sides different) has no lines of symmetry.', w: ['Equilateral: 3 lines. Isosceles: 1 line.', 'Scalene: no fold makes the halves match, so 0 lines.'] },
        { q: nm + ' says a parallelogram has 2 lines of symmetry, like a rectangle. Is ' + nm + ' right? Explain.', a: 'No. A parallelogram (that is not a rectangle or rhombus) has 0 lines of symmetry.', w: ['Fold it down the middle: the slanted halves do not match.', 'Fold along a diagonal: they do not match either.'] },
        { q: nm + ' says a square has 2 lines of symmetry. Is ' + nm + ' right? Explain.', a: 'No. A square has 4 lines of symmetry: vertical, horizontal and both diagonals.', w: ['Vertical and horizontal: 2 lines.', 'The diagonals also work for a square: 2 more, so 4.'] },
      ]);
      return { calc: false, parts: [
        { q: 'A regular polygon has ' + k + ' lines of symmetry. Each side is ' + s + ' cm long. How many sides does it have? Work out its perimeter.', a: k + ' sides (a regular ' + PN[k] + '), perimeter ' + k * s + ' cm', w: ['Lines of symmetry = number of sides, so it has ' + k + ' sides: ' + (k === 8 ? 'an ' : 'a ') + PN[k] + '.', 'Perimeter = ' + k + ' × ' + s + ' = ' + k * s + ' cm'] },
        claim,
      ] };
    },
  });

  /* ======================================================================= */
  topic('5.05.02', {
    title: 'Mirror lines and completing shapes',
    notes: [
      'A mirror line works like a real mirror: each point has a matching point on the **other side**.',
      'The matching point is the **same distance** from the line.',
      'Count the squares **straight across** to the line (at a right angle), then count the same number on the other side.',
      'A point **on** the mirror line stays where it is.',
    ],
    example: { q: 'A vertical mirror line goes through 5 on the x-axis. Reflect the point (2, 3).', steps: ['(2, 3) is 3 squares left of the line (5 − 2 = 3).', 'Go 3 squares right of the line: 5 + 3 = 8.', 'The line is vertical, so y stays 3.'], a: '(8, 3)' },
    tips: ['Count straight across to the mirror line, not diagonally.', 'The image is the same distance away but on the **opposite** side.'],
    support: (r) => {
      const vert = r.chance(0.5), u = 4.4;
      // across = distance direction (perpendicular to the line), along = parallel to it
      const nAlong = vert ? 5 : 8, half = vert ? 5 : 3;
      const cells = [];
      while (cells.length < r.int(4, 5)) { const c = [r.int(0, half - 1), r.int(0, nAlong - 1)]; if (!cells.some((q) => q[0] === c[0] && q[1] === c[1])) cells.push(c); }
      const dist = (c) => half - c[0];
      cells.sort((p, q) => dist(q) - dist(p));
      const A = cells[0], B = cells[1];
      const cols = vert ? 2 * half : nAlong, rows = vert ? nAlong : 2 * half;
      const W = cols * u, H = rows * u, ox = (60 - W) / 2;
      const cellXY = (c) => (vert ? [c[0], c[1]] : [c[1], c[0]]);
      const sideWord = vert ? 'to the right of' : 'below';
      // key: every new square, by row (or column) and distance from the line
      const lanes = [...new Set(cells.map((c) => c[1]))].sort((p, q) => p - q);
      const listAnd = (a) => (a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0]);
      const lane = vert ? 'row' : 'column';
      const newSquares = lanes.map((k) => lane + ' ' + (k + 1) + ': ' + listAnd(cells.filter((c) => c[1] === k).map(dist).sort((p, q) => p - q).map(ord))).join(';  ');
      return { q: 'The dashed line is a mirror line. Shade squares on the grid to complete the pattern.', calc: false,
        parts: [
          { q: 'Square A is the ' + ord(dist(A)) + ' square from the line. Where is its reflection?', a: 'The ' + ord(dist(A)) + ' square ' + sideWord + ' the line, in the same ' + (vert ? 'row' : 'column'), w: ['Count the same number of squares on the other side of the line.'] },
          { q: 'How many squares are shaded in the finished pattern?', a: String(2 * cells.length), w: ['New squares ' + sideWord + ' the line, counting from the line (' + lane + ' 1 is ' + (vert ? 'the top row' : 'the left column') + '):', newSquares, cells.length + ' squares now, and each one gets a reflection: ' + cells.length + ' × 2 = ' + 2 * cells.length] },
        ],
        diagram: { w: 60, h: H + 2, draw: (d) => {
          for (const c of cells) { const [cx, cy] = cellXY(c); d.poly([[ox + cx * u, 1 + cy * u], [ox + (cx + 1) * u, 1 + cy * u], [ox + (cx + 1) * u, 1 + (cy + 1) * u], [ox + cx * u, 1 + (cy + 1) * u]], { fill: SHADE, color: SHADE }); }
          d.grid(ox, 1, W, H, u, {});
          [A, B].forEach((c, i) => { if (i === 0) { const [cx, cy] = cellXY(c); d.text('**A**', ox + (cx + 0.5) * u, 1 + (cy + 0.5) * u, { size: 7 }); } });
          if (vert) d.line(ox + half * u, 0, ox + half * u, H + 2, { dash: true, w: 0.6 });
          else d.line(ox - 1, 1 + half * u, ox + W + 1, 1 + half * u, { dash: true, w: 0.6 });
        } } };
    },
    core: (r) => {
      const m = r.chance(0.5) ? { t: 'x', v: r.int(3, 7) } : { t: 'y', v: r.int(3, 5) };
      const G = plane({ x1: 10, y1: 8, s: 3.6 });
      const pts = [];
      while (pts.length < 2) {
        const p = m.t === 'x' ? [r.int(Math.max(0, 2 * m.v - 10), m.v - 1), r.int(1, 7)] : [r.int(1, 9), r.int(Math.max(0, 2 * m.v - 8), m.v - 1)];
        if (r.chance(0.5)) { const q = refl(p, m); p[0] = q[0]; p[1] = q[1]; }
        if (!pts.some((q) => q[0] === p[0] && q[1] === p[1])) pts.push(p);
      }
      return { q: 'The dashed line is a mirror line. Reflect points P and Q in the mirror line.', calc: false,
        parts: [
          { q: 'Write the coordinates of the reflection of P.', a: co(refl(pts[0], m)), w: [reflWork(pts[0], m)] },
          { q: 'Write the coordinates of the reflection of Q.', a: co(refl(pts[1], m)), w: [reflWork(pts[1], m)] },
        ],
        diagram: { w: G.w, h: G.h, draw: (d) => { G.draw(d); G.mirror(d, m); G.dot(d, pts[0], 'P'); G.dot(d, pts[1], 'Q'); } } };
    },
    extend: (r) => {
      const vert = r.chance(0.5);
      let a, b, c, y, p3;
      do { a = r.int(0, 6); b = a + 2 * r.int(1, 4); y = r.int(1, 8); } while (b > 10);
      c = (a + b) / 2;
      do { p3 = [r.int(Math.max(0, 2 * c - 10), Math.min(10, 2 * c)), r.int(1, 8)]; } while (p3[0] === c || (p3[1] === y && (p3[0] === a || p3[0] === b)));
      const P = vert ? [a, y] : [y, a], P2 = vert ? [b, y] : [y, b], Q = vert ? p3 : [p3[1], p3[0]];
      const m = vert ? { t: 'x', v: c } : { t: 'y', v: c };
      const img = refl(Q, m);
      return { calc: false, parts: [
        { q: 'Point A ' + co(P) + ' is reflected in a mirror line. Its image is A′ ' + co(P2) + '. Describe the mirror line.', a: (vert ? 'A vertical line through ' + c + ' on the x-axis (x = ' + c + ')' : 'A horizontal line through ' + c + ' on the y-axis (y = ' + c + ')'),
          w: [(vert ? 'Only x changes, so the line is vertical.' : 'Only y changes, so the line is horizontal.'), 'The line is halfway: the gap is ' + (b - a) + ', half is ' + (b - a) / 2 + ', and ' + a + ' + ' + (b - a) / 2 + ' = ' + c] },
        { q: 'Point B ' + co(Q) + ' is reflected in the same mirror line. Find the coordinates of its image.', a: co(img), w: [reflWork(Q, m)] },
      ] };
    },
  });

  /* ======================================================================= */
  topic('5.05.03', {
    title: 'Rotational symmetry',
    notes: [
      'A shape has **rotational symmetry** if it looks exactly the same after turning it less than a full turn.',
      'The **order** is how many times it fits onto itself in one full turn (360°).',
      'Order 1 means **no** rotational symmetry: it only fits after a full turn.',
      'Angle of each turn = 360° ÷ order. A regular polygon: order = number of sides.',
    ],
    example: { q: 'What is the order of rotational symmetry of an equilateral triangle? Through what angle does it turn each time?', steps: ['Turn it about its centre and count how often it looks the same.', 'It fits after {1|3} turn, {2|3} turn and a full turn: 3 times.', 'Angle of each turn = 360° ÷ 3 = 120°'], a: 'Order 3, turning 120° each time' },
    tips: ['Do not count the starting position as an extra fit: the full turn back to the start counts once.', 'A shape can have rotational symmetry with **no** lines of symmetry, e.g. a parallelogram (order 2).'],
    support: (r) => {
      const { picks, diagram } = threeShapes(r, (s) => s.order <= 6);
      return { q: 'Write the order of rotational symmetry of each shape.', calc: false, diagram,
        a: picks.map((s, i) => 'ABC'[i] + ': order ' + s.order).join(',  '),
        w: picks.map((s, i) => 'ABC'[i] + ' (' + s.name + '): ' + (s.order === 1 ? 'only fits after a full turn, so order 1' : 'fits ' + s.order + ' times in a full turn, every ' + 360 / s.order + '°')) };
    },
    core: (r) => {
      const k = r.pick([2, 3, 4, 5, 6, 8, 9, 10, 12]);
      const s = r.pick(SYM.filter((x) => !/regular|plus|L shape|S shape/.test(x.name)));
      return { calc: false, parts: [
        { q: 'The smallest turn that makes a shape look exactly the same is ' + 360 / k + '°. What is its order of rotational symmetry?', a: 'Order ' + k, w: ['Order = 360° ÷ smallest turn', '360 ÷ ' + 360 / k + ' = ' + k] },
        { q: 'Write the number of lines of symmetry and the order of rotational symmetry of ' + (/^[aeiou]/.test(s.name) ? 'an ' : 'a ') + s.name + (s.name === 'right-angled triangle' ? ' with three different side lengths' : '') + '.', a: s.lines + (s.lines === 1 ? ' line' : ' lines') + ', order ' + s.order, w: ['Lines: ' + SYM_WHY[s.name] + '.', s.order === 1 ? 'It only fits after a full turn: order 1.' : 'It fits ' + s.order + ' times in a full turn: order ' + s.order + '.'] },
      ] };
    },
    extend: (r) => {
      const k = r.pick([5, 6, 8, 9, 10]);
      const PN = { 5: 'pentagon', 6: 'hexagon', 8: 'octagon', 9: 'nonagon', 10: 'decagon' };
      const ask = r.pick([
        { q: 'Name a quadrilateral with **no** lines of symmetry but rotational symmetry of order 2.', a: 'A parallelogram (not a rectangle or rhombus)', w: ['A half turn (180°) puts it back on itself.', 'No fold makes the halves match.'] },
        { q: 'Name a quadrilateral with exactly 1 line of symmetry. What is its order of rotational symmetry?', a: 'A kite (or an isosceles trapezium); order 1', w: ['A kite folds along the line through the two corners where its equal sides meet.', 'It only fits after a full turn, so order 1.'] },
        { q: 'Name a quadrilateral with 2 lines of symmetry and order 2. Give two answers.', a: 'A rectangle and a rhombus', w: ['Rectangle: vertical and horizontal lines, fits after a half turn.', 'Rhombus: both diagonals, fits after a half turn.'] },
      ]);
      return { calc: false, parts: [
        { q: 'A regular polygon fits onto itself every ' + 360 / k + '° as it turns. How many sides does it have, and how many lines of symmetry?', a: k + ' sides (a regular ' + PN[k] + '); ' + k + ' lines of symmetry', w: ['Order = 360 ÷ ' + 360 / k + ' = ' + k, 'Regular polygon: order = number of sides = ' + k + ', so it is ' + (k === 8 ? 'an ' : 'a ') + PN[k] + '.', 'Lines of symmetry = number of sides = ' + k] },
        ask,
      ] };
    },
  });

  /* ======================================================================= */
  topic('5.05.04', {
    title: 'Plotting coordinates',
    notes: [
      'Coordinates give the exact position of a point: **(x, y)**.',
      'To **plot** a point, start at the **origin** (0, 0). Go **along** the x-axis first, then **up** the y-axis. Mark it with a small cross.',
      'Memory aid: "along the corridor, then up the stairs".',
      'A point on the x-axis has y = 0. A point on the y-axis has x = 0.',
    ],
    example: { q: 'Three corners of a rectangle are at (1, 2), (1, 6) and (7, 6). Find the fourth corner.', steps: ['(1, 2) and (1, 6) have the same x: a vertical side.', '(1, 6) and (7, 6) have the same y: a horizontal side.', 'The fourth corner is below (7, 6) and level with (1, 2).'], a: '(7, 2)' },
    tips: ['Do not swap the numbers: (3, 1) is **not** the same point as (1, 3).', 'Count the lines, not the squares, when you read along an axis.'],
    support: (r) => {
      const G = plane({ x1: 8, y1: 7, s: 4 });
      // A and B are printed for reading; C and D are plotted by the pupil. No two points are close or are swaps of each other.
      const pts = [], spare = [[2, 5], [6, 3], [4, 1], [7, 6]];
      for (let t = 0; pts.length < 4; t++) { const p = t < 300 ? [r.int(1, 8), r.int(1, 7)] : spare[pts.length]; if (t >= 300 || !pts.some((q) => (q[0] === p[0] && q[1] === p[1]) || (q[0] === p[1] && q[1] === p[0]) || Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]) < 2)) pts.push(p); }
      if (pts.length === 4 && pts.some((p, i) => pts.some((q, j) => j < i && q[0] === p[0] && q[1] === p[1]))) pts.splice(0, 4, ...spare);
      return { q: 'Use the grid.', calc: false,
        parts: [
          { q: 'Write the coordinates of the points A and B.', a: 'A ' + co(pts[0]) + ',  B ' + co(pts[1]), w: [0, 1].map((i) => 'AB'[i] + ': ' + pts[i][0] + ' along, ' + pts[i][1] + ' up') },
          { q: 'Plot the points C ' + co(pts[2]) + ' and D ' + co(pts[3]) + ' on the grid. Mark each with a small cross and its letter.', a: 'C is ' + pts[2][0] + ' along and ' + pts[2][1] + ' up.  D is ' + pts[3][0] + ' along and ' + pts[3][1] + ' up.', w: ['Start at (0, 0). Go along first, then up.', 'Each cross is where two grid lines meet.'] },
        ],
        diagram: { w: G.w, h: G.h, draw: (d) => { G.draw(d); [0, 1].forEach((i) => G.dot(d, pts[i], 'AB'[i])); } } };
    },
    core: (r) => {
      const x1 = r.int(1, 4), x2 = x1 + r.int(2, 6), y1 = r.int(1, 4), y2 = y1 + r.int(2, Math.min(5, 8 - y1)); // fits the printed 10 by 8 grid
      const corners = [[x1, y1], [x1, y2], [x2, y2], [x2, y1]];
      const miss = r.int(0, 3), given = [1, 2, 3].map((k) => corners[(miss + k) % 4]);
      const ax = r.int(0, 4), gap = 2 * r.int(1, 3), ay = r.int(1, 8);
      const G = plane({ x1: 10, y1: 8, s: 4 });
      return { q: 'Use the grid.', calc: false, diagram: { w: G.w, h: G.h, draw: (d) => G.draw(d) }, parts: [
        { q: 'Plot the points ' + coList(given) + '. They are three corners of a rectangle. Plot the fourth corner and write its coordinates.', a: co(corners[miss]) + '. The four crosses make a rectangle ' + (x2 - x1) + ' squares wide and ' + (y2 - y1) + ' squares tall', w: ['Plot each point: along first, then up.', 'The x-coordinates are ' + x1 + ' and ' + x2 + '; the y-coordinates are ' + y1 + ' and ' + y2 + '.', 'The missing corner uses the pair not yet used: ' + co(corners[miss])] },
        { q: 'P is at ' + co([ax, ay]) + ' and Q is at ' + co([ax + gap, ay]) + '. Find the point exactly halfway between P and Q.', a: co([ax + gap / 2, ay]), w: ['y stays ' + ay + '.', 'The gap is ' + gap + ', half is ' + gap / 2 + ', and ' + ax + ' + ' + gap / 2 + ' = ' + (ax + gap / 2)] },
      ] };
    },
    extend: (r) => {
      const s = 2 * r.int(1, 4), a = r.int(0, 4), b = r.int(0, 4);
      const k = r.int(1, 4), t = r.int(0, 4), h = r.int(1, 4);
      return { calc: false, parts: [
        { q: 'A square has two corners at ' + co([a, b]) + ' and ' + co([a + s, b]) + '. The square is above these points. Find the other two corners and the centre of the square.', a: co([a + s, b + s]) + ' and ' + co([a, b + s]) + '; centre ' + co([a + s / 2, b + s / 2]),
          w: ['The side is ' + (a + s) + ' − ' + a + ' = ' + s + ' squares long.', 'Go ' + s + ' up from each corner: ' + co([a, b + s]) + ' and ' + co([a + s, b + s]), 'The centre is half the side across and up: ' + co([a + s / 2, b + s / 2])] },
        { q: 'An isosceles triangle has its base from ' + co([t, k]) + ' to ' + co([t + 2 * h, k]) + '. Its top corner is ' + (2 * h) + ' squares above the base, exactly over the middle. Find the top corner.', a: co([t + h, k + 2 * h]),
          w: ['Middle of the base: x = ' + t + ' + ' + h + ' = ' + (t + h), 'y = ' + k + ' + ' + 2 * h + ' = ' + (k + 2 * h)] },
      ] };
    },
  });

  /* ======================================================================= */
  function transPair(r, maxX, maxY) {
    for (let t = 0; t < 2000; t++) {
      const s = shape(r), [, sw, , sh] = bbox(s);
      const A = shift(s, [r.int(0, maxX - sw), r.int(0, maxY - sh)]);
      const dx = r.int(-6, 6), dy = r.int(-5, 5);
      if (!dx || !dy) continue;
      const B = A.map((p) => add(p, [dx, dy]));
      if (!inBox(B, 0, maxX, 0, maxY)) continue;
      const [a0, a1, a2, a3] = bbox(A), [b0, b1, b2, b3] = bbox(B);
      if (a0 < b1 && b0 < a1 && a2 < b3 && b2 < a3) continue;
      return { A, B, dx, dy };
    }
  }
  topic('5.05.05', {
    title: 'Translating shapes on a grid',
    notes: [
      'A **translation** slides a shape. It does not turn or flip.',
      'Describe it in two steps: squares **left or right**, then squares **up or down**.',
      'Left and right change the **x**-coordinate. Up and down change the **y**-coordinate.',
      'Every corner moves the same way, so the image is **congruent** (same size and shape).',
    ],
    example: { q: 'A triangle has corners (5, 2), (7, 2) and (5, 5). Translate it 4 squares left and 1 square up.', steps: ['4 left: subtract 4 from each x.', '1 up: add 1 to each y.', '(5, 2) → (1, 3); (7, 2) → (3, 3); (5, 5) → (1, 6)'], a: '(1, 3), (3, 3) and (1, 6)' },
    tips: ['Count the squares moved by **one corner**, not the gap between the shapes.', 'Do not mix up x and y: left/right first, then up/down.'],
    support: (r) => {
      const p = [r.int(3, 7), r.int(2, 6)], dx = r.nz(-3, 3), dy = r.nz(-2, 3);
      const q = [r.int(2, 8), r.int(3, 8)], ex = r.nz(-2, 2), ey = r.nz(-3, 2);
      return { calc: false, parts: [
        { q: 'The point ' + co(p) + ' moves ' + mv(dx, dy) + '. Where does it end up?', a: co(add(p, [dx, dy])), w: ['x: ' + p[0] + (dx > 0 ? ' + ' : ' − ') + Math.abs(dx) + ' = ' + (p[0] + dx), 'y: ' + p[1] + (dy > 0 ? ' + ' : ' − ') + Math.abs(dy) + ' = ' + (p[1] + dy)] },
        { q: 'The point ' + co(q) + ' moves ' + mv(ex, ey) + '. Where does it end up?', a: co(add(q, [ex, ey])), w: ['x: ' + q[0] + (ex > 0 ? ' + ' : ' − ') + Math.abs(ex) + ' = ' + (q[0] + ex), 'y: ' + q[1] + (ey > 0 ? ' + ' : ' − ') + Math.abs(ey) + ' = ' + (q[1] + ey)] },
      ] };
    },
    core: (r) => {
      const G = plane({ x1: 11, y1: 8, s: 3.5 });
      const T = transPair(r, 11, 8);
      const tri = [[r.int(1, 4), r.int(1, 3)]];
      tri.push([tri[0][0] + r.int(2, 3), tri[0][1]], [tri[0][0], tri[0][1] + r.int(2, 3)]);
      const dx = r.nz(-1, 4), dy = r.nz(-1, 4);
      const img = tri.map((p) => add(p, [dx, dy]));
      return { calc: false, parts: [
        { q: 'Describe the translation that moves shape A to shape B.', a: mv(T.dx, T.dy), w: ['Pick one corner of A, e.g. ' + co(T.A[0]) + ', and find it on B: ' + co(T.B[0]) + '.', 'x: ' + T.A[0][0] + ' → ' + T.B[0][0] + ', y: ' + T.A[0][1] + ' → ' + T.B[0][1], 'So ' + mv(T.dx, T.dy)] },
        { q: 'A triangle has corners ' + coList(tri) + '. It is translated ' + mv(dx, dy) + '. Give the new corners.', a: coList(img), w: tri.map((p, i) => co(p) + ' → ' + co(img[i])) },
      ],
      diagram: { w: G.w, h: G.h, draw: (d) => { G.draw(d); G.shape(d, T.A, 'A'); G.shape(d, T.B, 'B', FILL2); } } };
    },
    extend: (r) => {
      const p = [r.int(3, 6), r.int(4, 7)], a = r.int(1, 3), b = r.int(1, 3), c = r.int(a + 1, a + 4);
      const end = [p[0] - a + c, p[1] - b];
      const P = [r.int(1, 4), r.int(1, 6)], dx = r.nz(-1, 5), dy = r.nz(-Math.min(3, P[1]), 3); // stay in the first quadrant
      const Pd = add(P, [dx, dy]);
      const Q = [P[0] + r.int(1, 3), P[1] + r.int(1, 3)], Qd = add(Q, [dx, dy]);
      return { calc: false, parts: [
        { q: 'A corner at ' + co(p) + ' moves ' + a + ' left and ' + b + ' down, then ' + c + ' right. Where is it now? Describe the single translation that does the same job.', a: co(end) + '; ' + mv(c - a, -b), w: ['After the first move: ' + co([p[0] - a, p[1] - b]), 'After the second move: ' + co(end), 'Altogether: ' + c + ' − ' + a + ' = ' + (c - a) + ' right and ' + b + ' down'] },
        { q: 'A shape is translated so that its corner ' + co(P) + ' moves to ' + co(Pd) + '. Another corner is at ' + co(Q) + '. Where does it move to?', a: co(Qd), w: ['The translation is ' + mv(dx, dy) + '.', co(Q) + ' → ' + co(Qd)] },
      ] };
    },
  });

  /* ======================================================================= */
  topic('5.05.06', {
    title: 'Reflecting shapes in mirror lines',
    notes: [
      'To **reflect** a shape, flip it over a mirror line.',
      'Reflect one corner at a time: count the squares to the line, then the same number on the other side. Join the new corners.',
      '**Vertical** mirror line: y stays the same. **Horizontal** mirror line: x stays the same.',
      'The image is the same size and shape as the object: they are **congruent**.',
    ],
    example: { q: 'Reflect the triangle (1, 2), (3, 2), (1, 5) in a vertical mirror line through 4 on the x-axis.', steps: ['(1, 2) is 3 squares left of the line, so 4 + 3 = 7: (7, 2)', '(3, 2) is 1 square left of the line, so 4 + 1 = 5: (5, 2)', '(1, 5) is 3 squares left of the line: (7, 5)'], a: '(7, 2), (5, 2) and (7, 5)' },
    tips: ['Measure straight across to the line, not diagonally.', 'Check: the image should look flipped, like a reflection in a mirror.'],
    support: (r) => {
      const m = r.chance(0.6) ? { t: 'x', v: r.int(4, 6) } : { t: 'y', v: r.int(3, 4) };
      const G = plane({ x1: 10, y1: 7, s: 3.8 });
      const pts = [];
      while (pts.length < 2) {
        const p = m.t === 'x' ? [r.int(Math.max(0, 2 * m.v - 10), m.v - 1), r.int(1, 7)] : [r.int(1, 9), r.int(Math.max(0, 2 * m.v - 7), m.v - 1)];
        if (!pts.some((q) => q[0] === p[0] && q[1] === p[1])) pts.push(p);
      }
      return { q: 'The dashed line is a mirror line. Reflect points A and B in the line.', calc: false,
        parts: pts.map((p, i) => ({ q: 'Write the coordinates of the image of ' + 'AB'[i] + '.', a: co(refl(p, m)), w: [reflWork(p, m)] })),
        diagram: { w: G.w, h: G.h, draw: (d) => { G.draw(d); G.mirror(d, m); pts.forEach((p, i) => G.dot(d, p, 'AB'[i])); } } };
    },
    core: (r) => {
      const G = plane({ x1: 10, y1: 8, s: 3.6 });
      for (let t = 0; ; t++) {
        const m = r.chance(0.5) ? { t: 'x', v: r.int(3, 7) } : { t: 'y', v: r.int(3, 5) };
        const s = shape(r), [, sw, , sh] = bbox(s);
        const A = shift(s, [r.int(0, 10 - sw), r.int(0, 8 - sh)]);
        const B = A.map((p) => refl(p, m));
        const side = A.map((p) => (m.t === 'x' ? p[0] - m.v : p[1] - m.v));
        if (!inBox(B, 0, 10, 0, 8) || !(side.every((v) => v <= 0) || side.every((v) => v >= 0)) || side.every((v) => v === 0)) continue;
        if (A.length > 4 && t < 500) continue;
        return { q: 'Reflect shape A in the dashed mirror line (' + lineName(m) + ').', calc: false,
          parts: [
            { q: 'Write the coordinates of the corners of the image.', a: coList(B), w: A.map((p) => reflWork(p, m)).slice(0, 3) },
            { q: 'How do the size and shape of the image compare with shape A?', a: 'They are the same (congruent); the image is flipped.' },
          ],
          diagram: { w: G.w, h: G.h, draw: (d) => { G.draw(d); G.mirror(d, m); G.shape(d, A, 'A'); } } };
      }
    },
    extend: (r) => {
      // a mirror line that passes through the triangle: corners on both sides of the line (or on it)
      const vert = r.chance(0.5);
      let x0 = 2, wd = 4, mv0 = 4, x1 = 3;
      for (let t = 0; t < 200; t++) {
        const X0 = r.int(1, 5), W = r.int(2, 4), V = r.int(X0 + 1, X0 + W - 1), X1 = r.int(X0, X0 + W);
        if (2 * V - (X0 + W) < 0 || 2 * V - X0 > (vert ? 10 : 9) || (2 * V === 2 * X0 + W && X1 === V)) continue;
        x0 = X0; wd = W; mv0 = V; x1 = X1; break;
      }
      const y0 = r.int(1, 5), ht = r.int(2, 3), sw = (q) => (vert ? q : [q[1], q[0]]);
      const tri = [[x0, y0], [x0 + wd, y0], [x1, y0 + ht]].map(sw), m0 = { t: vert ? 'x' : 'y', v: mv0 };
      const img = tri.map((q) => refl(q, m0));
      const work0 = (q) => ((vert ? q[0] : q[1]) === mv0 ? co(q) + ' is on the mirror line, so it stays where it is' : reflWork(q, m0));
      const v = r.int(5, 7), p = [r.int(Math.max(1, 2 * v - 10), 4), r.int(5, 8)], k = r.int(Math.ceil(p[1] / 2), p[1] - 1);
      const p1 = [2 * v - p[0], p[1]], p2 = [p1[0], 2 * k - p1[1]];
      return { calc: false, parts: [
        { q: 'A triangle has corners ' + coList(tri) + '. ' + lineName(m0).replace(/^a/, 'A') + ' passes through the triangle. Reflect the triangle in this line. Give the new corners.', a: coList(img), w: tri.map(work0) },
        { q: 'The point ' + co(p) + ' is reflected in a vertical mirror line through ' + v + ' on the x-axis. The image is then reflected in a horizontal mirror line through ' + k + ' on the y-axis. Where does it end up?', a: co(p2), w: [reflWork(p, { t: 'x', v }), reflWork(p1, { t: 'y', v: k })] },
      ] };
    },
  });
})();
