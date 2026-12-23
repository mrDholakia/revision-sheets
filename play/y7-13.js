/* Quick test and Spot the mistake · Year 7 · Unit 7.13 Transformations (including Similarity and Enlargement) */
(function () {
  const { play, maybe, fmt: F } = RS;
  const n = F.n;
  const FILL = [205, 220, 245], FILL2 = [250, 215, 190];

  /* ---------- helpers (the drawing ones are copied from content/y7-13.js, with bigger text for the screen) ---------- */
  const co = (p) => '(' + n(p[0]) + ',\u00a0' + n(p[1]) + ')';
  const coList = (pts) => pts.map(co).join(', ');
  /** "3 right, 2 down" */
  const mv = (dx, dy) => {
    const a = [];
    if (dx) a.push(Math.abs(dx) + (dx > 0 ? ' right' : ' left'));
    if (dy) a.push(Math.abs(dy) + (dy > 0 ? ' up' : ' down'));
    return a.join(', ') || 'no move';
  };
  /** column vector: the two numbers stacked in tall brackets, as the notes pack prints it */
  const vec = (a, b) => '{#' + n(a) + '|' + n(b) + '}';
  const add = (p, q) => [p[0] + q[0], p[1] + q[1]];
  const inBox = (pts, x0, x1, y0, y1) => pts.every(([x, y]) => x >= x0 && x <= x1 && y >= y0 && y <= y1);
  const bbox = (pts) => [Math.min(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[0])), Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[1]))];
  const centroid = (pts) => [pts.reduce((a, p) => a + p[0], 0) / pts.length, pts.reduce((a, p) => a + p[1], 0) / pts.length];

  /** small shapes as offsets from (0, 0) */
  const SHAPES = [
    [[0, 0], [2, 0], [0, 1]],
    [[0, 0], [2, 0], [0, 2]],
    [[0, 0], [1, 0], [1, 2]],
    [[0, 0], [2, 0], [2, 1], [0, 1]],
    [[0, 0], [2, 0], [1, 2]],
    [[0, 0], [2, 0], [2, 1], [1, 1], [1, 2], [0, 2]],
  ];
  /** shapes with no line or rotational symmetry: "describe the transformation" then has only one right answer */
  const ASYM = [
    [[0, 0], [2, 0], [0, 1]],
    [[0, 0], [2, 0], [2, 2], [0, 1]],
    [[0, 0], [3, 0], [0, 1]],
    [[0, 0], [3, 0], [3, 1], [1, 1], [1, 2], [0, 2]],
    [[0, 0], [3, 0], [2, 1], [0, 1]],
  ];
  /** random shape: rotate a random number of quarter turns, then shift so its corner is (0, 0) */
  function shape(r, list) {
    let s = r.pick(list || SHAPES);
    const t = r.int(0, 3);
    for (let i = 0; i < t; i++) s = s.map(([x, y]) => [-y, x]);
    if (r.chance(0.5)) s = s.map(([x, y]) => [-x, y]);
    const [mx, , my] = bbox(s);
    return s.map(([x, y]) => [x - mx, y - my]);
  }
  const shift = (s, p) => s.map((q) => add(q, p));

  /** coordinate grid: o = { x0, x1, y0, y1, s, lab } */
  function plane(o) {
    const s = o.s || 5, lab = o.lab || 2, pl = 6, pt = 4.8;
    const X = (x) => pl + (x - o.x0) * s, Y = (y) => pt + (o.y1 - y) * s;
    const ax = Math.min(Math.max(0, o.x0), o.x1), ay = Math.min(Math.max(0, o.y0), o.y1);
    // axis numbers, with the box each one takes (mm): a shape or dot drawn over one prints it again on a white patch
    const labs = [];
    const addLab = (str, x, y, al) => { const w = [...str].reduce((a, ch) => a + (ch === '−' ? 1.8 : 1.65), 0.2), h = 2.4; labs.push({ str, x, y, al, b: [al === 'right' ? x - w : x - w / 2, y - h / 2, w, h] }); };
    for (let x = o.x0; x <= o.x1; x++) if (x % lab === 0 && x !== ax) addLab(n(x), X(x), Y(ay) + 2.4, 'center');
    for (let y = o.y0; y <= o.y1; y++) if (y % lab === 0 && y !== ay) addLab(n(y), X(ax) - 1, Y(y), 'right');
    addLab('0', X(ax) - 1, Y(ay) + 2.4, 'right');
    const labText = (d, L) => d.text(L.str, L.x, L.y, { size: 7.5, align: L.al });
    const relabel = (d, hit, bare) => labs.forEach((L) => {
      if (!hit(L.b)) return;
      const [bx, by, bw, bh] = L.b;
      if (!bare) d.poly([[bx, by], [bx + bw, by], [bx + bw, by + bh], [bx, by + bh]], { fill: [255, 255, 255], color: [255, 255, 255], w: 0.1 });
      labText(d, L);
    });
    return {
      X, Y, w: pl + (o.x1 - o.x0) * s + 5, h: pt + (o.y1 - o.y0) * s + 5,
      P: (pts) => pts.map(([x, y]) => [X(x), Y(y)]),
      /** would this shape cover an axis number? */
      covers(pts) { const Pm = pts.map(([x, y]) => [X(x), Y(y)]); return labs.some((L) => boxHitsPoly(L.b, Pm)); },
      draw(d) {
        d.grid(X(o.x0), Y(o.y1), (o.x1 - o.x0) * s, (o.y1 - o.y0) * s, s);
        d.line(X(ax), Y(o.y0), X(ax), Y(o.y1), { w: 0.45 });
        d.line(X(o.x0), Y(ay), X(o.x1), Y(ay), { w: 0.45 });
        labs.forEach((L) => labText(d, L));
        d.text('x', X(o.x1) + 1.3, Y(ay), { size: 8, align: 'left' });
        d.text('y', X(ax), Y(o.y1) - 2.9, { size: 8 });
      },
      shape(d, pts, label, fill) {
        const Pm = this.P(pts);
        d.poly(Pm, { fill: fill || FILL, w: 0.45 });
        relabel(d, (b) => boxHitsPoly(b, Pm));
        if (label) { const [lx, ly, cl] = labelSpot(Pm); d.text('**' + label + '**', lx, ly, { size: cl < 2.2 ? 7.5 : 9 }); }
      },
      dot(d, p) {
        d.circle(X(p[0]), Y(p[1]), 0.9, { fill: [20, 24, 33] });
        relabel(d, ([bx, by, bw, bh]) => Math.hypot(Math.max(bx - X(p[0]), 0, X(p[0]) - bx - bw), Math.max(by - Y(p[1]), 0, Y(p[1]) - by - bh)) < 0.6, true);
      },
    };
  }
  /* geometry in mm for labels */
  const inPoly = ([x, y], P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };
  const segDist = ([x, y], [x1, y1], [x2, y2]) => { const dx = x2 - x1, dy = y2 - y1, t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - x1 - t * dx, y - y1 - t * dy); };
  const edgeDist = (p, P) => Math.min(...P.map((q, i) => segDist(p, q, P[(i + 1) % P.length])));
  /** does the box [x, y, w, h] touch the polygon P (inside it or within 0.35 mm of an edge)? */
  function boxHitsPoly([bx, by, bw, bh], P) {
    for (let i = 0; i <= 4; i++) for (let j = 0; j <= 2; j++) { const q = [bx + (bw * i) / 4, by + (bh * j) / 2]; if (inPoly(q, P) || edgeDist(q, P) < 0.35) return true; }
    return P.some((q) => q[0] >= bx && q[0] <= bx + bw && q[1] >= by && q[1] <= by + bh);
  }
  /** the point inside P furthest from its edges (so a letter does not sit on a thin arm's outline): [x, y, clearance] */
  function labelSpot(P) {
    const [x0, x1, y0, y1] = bbox(P), c = centroid(P);
    let best = [c[0], c[1], -1];
    for (let x = x0; x <= x1; x += 0.25) for (let y = y0; y <= y1; y += 0.25) {
      if (!inPoly([x, y], P)) continue;
      const cl = edgeDist([x, y], P), sc = cl - 0.02 * Math.hypot(x - c[0], y - c[1]);
      if (sc > best[3] || best[3] === undefined) best = [x, y, cl, sc];
    }
    return best;
  }

  /** triangle with side labels (sides 0-1, 1-2, 2-0) and angle labels at the vertices */
  function tri(d, pts, sides, angles, vlabels, fill, marks) {
    d.poly(pts, { fill: fill || FILL, w: 0.4 });
    const c = centroid(pts);
    for (let i = 0; i < 3; i++) {
      const p = pts[i], q = pts[(i + 1) % 3], o = pts[(i + 2) % 3];
      if (sides && sides[i]) {
        const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
        let nx = -(q[1] - p[1]), ny = q[0] - p[0];
        const L = Math.hypot(nx, ny); nx /= L; ny /= L;
        if ((m[0] - c[0]) * nx + (m[1] - c[1]) * ny < 0) { nx = -nx; ny = -ny; }
        // push the label's box (half width x half height) clear of the side, plus a gap
        const hw = String(sides[i]).length * 0.85, off = hw * Math.abs(nx) + 1.6 * Math.abs(ny) + 1;
        d.text(sides[i], m[0] + nx * off, m[1] + ny * off, { size: 8.5 });
      }
      // directions (degrees, counter-clockwise, y up) of the two sides at this corner, and the angle between them
      const dir = (t) => (Math.atan2(-(t[1] - p[1]), t[0] - p[0]) * 180) / Math.PI;
      let a0 = dir(q), a1 = dir(o);
      if (((a1 - a0 + 360) % 360) > 180) [a0, a1] = [a1, a0];
      const span = (a1 - a0 + 360) % 360, mid = ((a0 + span / 2) * Math.PI) / 180;
      if (marks && marks[i]) for (let k = 0; k < marks[i]; k++) d.arc(p[0], p[1], 2.8 + 0.75 * k, a0, a0 + span, { w: 0.3 });
      if (angles && angles[i]) {
        // along the bisector, just far enough out that the label's box clears both sides
        const hw = String(angles[i]).length * 0.85, sh = Math.sin((span * Math.PI) / 360);
        const need = [a0, a1].map((a) => { const t = (a * Math.PI) / 180; return hw * Math.abs(Math.sin(t)) + 1.5 * Math.abs(Math.cos(t)) + 0.6; });
        const r = Math.max(4, Math.max(...need) / sh);
        d.text(angles[i], p[0] + r * Math.cos(mid), p[1] - r * Math.sin(mid), { size: 8 });
      }
      if (vlabels && vlabels[i]) {
        const dx = p[0] - c[0], dy = p[1] - c[1], L = Math.hypot(dx, dy);
        d.text(vlabels[i], p[0] + (dx / L) * 3.1, p[1] + (dy / L) * 3.1, { size: 8.5 });
      }
    }
  }

  /** triangle (y up) with base 0-1 of length 1 and angles A at 0, B at 1 (degrees) */
  const triAngles = (A, B) => {
    const a = (A * Math.PI) / 180, b = (B * Math.PI) / 180, k = Math.sin(b) / Math.sin(a + b);
    return [[0, 0], [1, 0], [k * Math.cos(a), k * Math.sin(a)]];
  };
  /** triangle (y up) with sides 0-1 = s (base), 1-2 = q, 2-0 = p */
  const triSides = (p, q, s) => { const x = (s * s + p * p - q * q) / (2 * s); return [[0, 0], [s, 0], [x, Math.sqrt(Math.max(0, p * p - x * x))]]; };
  /** turn y-up points into mm (y down) at scale k, flipped left-right if asked, with the box's bottom-left (or bottom-right) at (x, y) */
  const place = (pts, k, x, y, flip) => {
    const [x0, x1, y0] = bbox(pts);
    return pts.map(([u, v]) => [flip ? x - (u - x0) * k : x + (u - x0) * k, y - (v - y0) * k]);
  };
  /** rotation of p about c: kind = 'cw' (90° clockwise), 'acw' (90° anticlockwise) or 'half' (180°) */
  const rot = (p, c, kind) => {
    const dx = p[0] - c[0], dy = p[1] - c[1];
    if (kind === 'cw') return [c[0] + dy, c[1] - dx];
    if (kind === 'acw') return [c[0] - dy, c[1] + dx];
    return [c[0] - dx, c[1] - dy];
  };
  const ROTNAME = { cw: '90° clockwise', acw: '90° anticlockwise', half: '180°' };

  /** reflect p in mirror m = { t: 'x'|'y'|'yx', v } */
  const refl = (p, m) => (m.t === 'x' ? [2 * m.v - p[0], p[1]] : m.t === 'y' ? [p[0], 2 * m.v - p[1]] : [p[1], p[0]]);
  const mirrorName = (m) => (m.t === 'yx' ? 'y = x' : m.t + ' = ' + n(m.v));
  const drawMirror = (G, d, m, o) => {
    if (m.t === 'x') { d.line(G.X(m.v), G.Y(o.y0), G.X(m.v), G.Y(o.y1), { dash: true, w: 0.5 }); }
    else if (m.t === 'y') { d.line(G.X(o.x0), G.Y(m.v), G.X(o.x1), G.Y(m.v), { dash: true, w: 0.5 }); }
    else d.line(G.X(Math.max(o.x0, o.y0)), G.Y(Math.max(o.x0, o.y0)), G.X(Math.min(o.x1, o.y1)), G.Y(Math.min(o.x1, o.y1)), { dash: true, w: 0.5 });
  };

  /** place an object and its image (made by fn) inside the box; returns { A, B } */
  function placePair(r, box, fn, opts = {}) {
    // opts.clear: the plane; the drawn shapes (A, and B too if opts.clearB) keep off its axis numbers (dropped after 2000 tries)
    for (let t = 0; t < 4000; t++) {
      const s = shape(r, opts.shapes);
      const [, sw, , sh] = bbox(s);
      const A = shift(s, [r.int(box.x0 + 1, box.x1 - sw - 1), r.int(box.y0 + 1, box.y1 - sh - 1)]);
      const B = A.map(fn);
      if (!inBox(B, box.x0 + 1, box.x1 - 1, box.y0 + 1, box.y1 - 1)) continue;
      if (opts.ok && !opts.ok(A, B)) continue;
      if (opts.clear && t < 2000 && (opts.clear.covers(A) || (opts.clearB && opts.clear.covers(B)))) continue;
      if (B.every((p, i) => p[0] === A[i][0] && p[1] === A[i][1])) continue;
      return { A, B };
    }
    return null;
  }
  /** do two polygons' bounding boxes overlap (with interior)? */
  const overlap = (P, Q) => { const a = bbox(P), b = bbox(Q); return a[0] < b[1] && b[0] < a[1] && a[2] < b[3] && b[2] < a[3]; };

  const raw = (a, b) => '{' + a + '|' + b + '}';
  const dp = (v, k) => Math.abs(v * 10 ** k - Math.round(v * 10 ** k)) < 1e-7; // stops within k decimal places
  const cm = (v) => n(v) + ' cm';
  const same = (p, q) => p[0] === q[0] && p[1] === q[1];
  const sq = (v) => v + (v === 1 ? ' square' : ' squares');
  /** grid diagram: extra(G, d) draws on top of the axes */
  const onGrid = (box, alt, extra) => { const G = plane(box); return { w: G.w, h: G.h, alt, draw: (d) => { G.draw(d); extra(G, d); } }; };
  const where = (name, pts) => `shape ${name} with vertices ${coList(pts)}`;

  /** small plain grid (8 by 6 squares) for a picture answer; A is blue and the image is orange */
  const mini = (A, B, alt, extra, avoid) => ({ w: 40, h: 31, alt, draw: (d) => {
    const s = 4.8, X = (x) => 0.8 + x * s, Y = (y) => 30 - y * s, P = (pts) => pts.map(([x, y]) => [X(x), Y(y)]);
    d.grid(X(0), Y(6), 8 * s, 6 * s, s);
    const PA = P(A), PB = P(B); d.poly(PA, { fill: FILL, w: 0.45 }); d.poly(PB, { fill: FILL2, w: 0.45 });
    let [lx, ly, cl] = labelSpot(PA);
    if (cl < 2.1) { // too thin for the letter: put it just outside A, as far as possible from the other shape, the dot and the mirror line
      const [x0, x1, y0, y1] = bbox(PA), mx = (x0 + x1) / 2, my = (y0 + y1) / 2, keep = P(avoid || []), g = 2.3;
      const far = (q) => Math.min(inPoly(q, PB) ? -1 : edgeDist(q, PB), inPoly(q, PA) ? -1 : edgeDist(q, PA) + 1, ...keep.map((k) => Math.hypot(q[0] - k[0], q[1] - k[1])));
      const spots = [[x0 - g, my], [x1 + g, my], [mx, y0 - g], [mx, y1 + g], [x0 - g, y0 - g], [x1 + g, y0 - g], [x0 - g, y1 + g], [x1 + g, y1 + g]].filter(([x, y]) => x > 1.6 && x < 38.4 && y > 2 && y < 29.2);
      [lx, ly] = spots.sort((p, q) => far(q) - far(p))[0];
    }
    d.text('**A**', lx, ly, { size: 7.5 });
    if (extra) extra(d, X, Y);
  } });
  const inMini = (pts) => inBox(pts, 0, 8, 0, 6);

  /* ---------- 7.13.01 Congruent and similar shapes ---------- */
  /** four right-angled triangles on a grid: A, then P, Q and R in a random order (one congruent, one twice as big, one with 1 added to each side) */
  function fourTriangles(r) {
    const [a, b] = r.pick([[1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2]]);
    const T = (h, v, flip) => (flip ? [[h, 0], [0, 0], [h, v]] : [[0, 0], [h, 0], [0, v]]);
    const all = r.shuffle([{ kind: 'cong', h: b, v: a }, { kind: 'sim', h: 2 * a, v: 2 * b }, { kind: 'no', h: a + 1, v: b + 1 }]).map((o, i) => Object.assign(o, { name: 'PQR'[i], flip: r.chance(0.5) }));
    const by = (k) => all.find((o) => o.kind === k);
    return { a, b, by, diagram: { w: 82, h: 32, alt: `Right-angled triangles on a square grid. ${[{ name: 'A', h: a, v: b }].concat(all).map((o) => `${o.name}: ${o.h} across and ${o.v} up`).join('; ')}.`, draw: (d) => {
      const s = 3.6, X = (x) => 1.4 + x * s, Y = (y) => 26.6 - y * s; let at = 1;
      d.grid(X(0), Y(7), 22 * s, 7 * s, s);
      [{ name: 'A', h: a, v: b, flip: false }].concat(all).forEach((o) => {
        d.poly(shift(T(o.h, o.v, o.flip), [at, 0]).map(([x, y]) => [X(x), Y(y)]), { fill: o.name === 'A' ? FILL2 : FILL, w: 0.45 });
        d.text('**' + o.name + '**', X(at + o.h / 2), Y(0) + 2.4, { size: 8.5 }); at += Math.max(o.h, 2) + (o.h > 4 ? 1 : 2);
      });
    } } };
  }
  const by = (a, b) => `${n(a)} cm by ${n(b)} cm`;
  const SURE = [['Any two squares', 'All the angles are 90° and all four sides of a square are equal'], ['Any two circles', 'A circle has only one shape. It can only change size'], ['Any two equilateral triangles', 'All the angles are 60° and all three sides are equal'], ['Any two regular hexagons', 'All the angles are equal and all six sides are equal'], ['Any two regular pentagons', 'All the angles are equal and all five sides are equal']];
  const NOTSURE = [['rectangles', 'Any two rectangles', 'The angles are equal, but the sides may not scale by the same number. Think of 1 by 2 and 1 by 5.'], ['rhombuses', 'Any two rhombuses', 'All the sides are equal, but the angles can be different.'], ['isosceles', 'Any two isosceles triangles', 'Two sides are equal, but the angles can be different in each triangle.'], ['right-angled', 'Any two right-angled triangles', 'They both have a 90° angle, but the other two angles can be different.'], ['parallelograms', 'Any two parallelograms', 'The angles and the sides can both be different.']];
  play('7.13.01', {
    quick: {
      'similar-rectangle': (r) => {
        const a = r.int(2, 6), b = r.int(a + 1, 9), k = r.pick([2, 3]), up = r.chance(0.5), m = (k - 1) * a, S = [a, b], L = [k * a, k * b];
        const [from, right] = up ? [S, L] : [L, S], add2 = up ? [a + m, b + m] : [a, k * b - m], one = up ? r.pick([[k * a, b], [a, k * b]]) : [a, k * b];
        return { q: `Rectangle A is ${by(from[0], from[1])}.\nWhich rectangle is similar to A?`, a: by(right[0], right[1]),
          x: [[up ? 'added-the-same' : 'subtracted-the-same', by(add2[0], add2[1]), `This ${up ? 'adds' : 'takes'} ${m} cm ${up ? 'to' : 'from'} each side. Each side must be ${up ? 'multiplied' : 'divided'} by the same number.`], ['only-one-side', by(one[0], one[1]), 'Only one side has changed. Both sides must scale by the same number.']],
          why: `Both sides are ${up ? 'multiplied' : 'divided'} by ${k}: ${from[0]} → ${right[0]} and ${from[1]} → ${right[1]}.` };
      },
      'congruent-on-a-grid': (r) => {
        const t = fourTriangles(r), c = t.by('cong'), s = t.by('sim'), no = t.by('no');
        return { q: 'Which triangle is congruent to triangle A?', diagram: t.diagram, a: c.name,
          x: [['chose-similar', s.name, `${s.name} is the same shape as A but twice as long. Congruent shapes are the same size too.`], ['added-one', no.name, `The sides of ${no.name} are ${no.h} and ${no.v} squares. The sides of A are ${t.a} and ${t.b}.`]],
          why: `${c.name} has sides of ${sq(Math.min(t.a, t.b))} and ${sq(Math.max(t.a, t.b))}, the same as A. It is just ${c.flip ? 'turned' : 'flipped'}.` };
      },
      'similar-not-congruent': (r) => {
        const t = fourTriangles(r), c = t.by('cong'), s = t.by('sim'), no = t.by('no');
        return { q: 'Which triangle is similar to triangle A but **not** congruent to it?', diagram: t.diagram, a: s.name,
          x: [['chose-congruent', c.name, `${c.name} is exactly the same size as A, so it is congruent.`], ['added-the-same', no.name, `${no.name} has 1 square added to each side of A. For similar shapes you must multiply.`]],
          why: `Both sides of A are doubled: ${t.a} → ${s.h} and ${t.b} → ${s.v}.` };
      },
      'missing-side': (r) => {
        const k = r.pick([2, 3, 1.5, 2.5]), a = r.int(2, 8), b = r.int(2, 12); if (a === b || a * k === b || a * k % 1 || b * k % 1 || !dp(b / k, 1)) return null;
        return { q: `Rectangle P is ${by(a, b)}. Rectangle Q is similar to P.\nThe ${a} cm side of P matches a side of ${a * k} cm on Q. How long is the other side of Q?`, a: cm(b * k),
          x: [['added-difference', cm(b + a * k - a), `This adds ${a * k - a}, because ${a} + ${a * k - a} = ${a * k}. Multiply by the scale factor instead.`], ['divided', cm(b / k), `This divides by ${n(k)}. Q is bigger than P, so multiply.`]],
          why: `Scale factor = ${a * k} ÷ ${a} = ${n(k)}. Then ${b} × ${n(k)} = ${b * k}.` };
      },
      'always-similar': (r) => {
        const [a, why] = r.pick(SURE), [p, q] = r.shuffle(NOTSURE); if (a.length > 25 && p[1].length < 20 && q[1].length < 20) return null;
        return { q: 'Which of these are **always** similar to each other?', a, x: [p, q], why: `${why}, so they are always the same shape.` };
      },
      'after-a-transformation': (r) => {
        const M = r.shuffle(['translated', 'reflected', 'rotated']), k = r.int(2, 5), big = r.chance(0.5), two = r.chance(0.5);
        const list = big ? r.shuffle([`enlarged by scale factor ${k}`, two ? M[0] : null].filter(Boolean)) : [M[0], two ? M[1] : null].filter(Boolean);
        const C = 'Congruent and similar', S = 'Similar but not congruent', X = 'Not congruent and not similar';
        return { q: `A shape is ${list.join(', then ')}.\nHow does the final image compare with the first shape?`, a: big ? S : C,
          x: [big ? ['ignored-enlargement', C, `The enlargement makes every side ${k} times as long, so the size changes.`] : ['thought-size-changes', S, `${list.length > 1 ? 'These transformations keep' : 'This transformation keeps'} every length the same, so the size does not change.`], ['thought-shape-changes', X, 'The angles stay the same and the sides stay in proportion, so the shape is still the same.']],
          why: big ? `The angles are the same, but every side is ${k} times as long.` : 'Translations, reflections and rotations do not change any lengths or angles.' };
      },
    },
    spot: {
      'added-the-same': (r) => {
        const a = r.int(2, 6), b = r.int(a + 1, 9), m = r.int(2, 6);
        return { q: `Is a ${by(a, b)} rectangle similar to a ${by(a + m, b + m)} rectangle?`, lines: [`${a} + ${m} = ${a + m}`, `${b} + ${m} = ${b + m}`, maybe(r, 'The same number is added each time'), ['Adding the same to each side makes a similar shape'], 'Answer: Yes'], got: 'Yes', a: 'No',
          why: 'Similar shapes need the same **multiplier**, not the same amount added.', fix: [`Short sides: ${a} × ${F.mixed(a + m, a)} = ${a + m}`, `Long sides: ${b} × ${F.mixed(b + m, b)} = ${b + m}`, 'The multipliers are different', 'Answer: No'] };
      },
      'matched-wrong-sides': (r) => {
        const a = r.int(2, 8), b = r.int(a + 1, 12), k = r.pick([2, 3, 1.5]), P = k * b, Q = k * a; if (P % 1 || Q % 1 || !dp(P / a, 2) || !dp(Q / b, 2) || P / a === Q / b) return null;
        return { q: `Rectangle A is ${a} cm wide and ${b} cm tall. Rectangle B is ${P} cm wide and ${Q} cm tall. Are they similar?`, lines: [maybe(r, 'Compare the matching sides'), [`The ${a} cm side matches the ${P} cm side`], `${P} ÷ ${a} = ${n(P / a)} and ${Q} ÷ ${b} = ${n(Q / b)}`, maybe(r, 'These are different'), 'Answer: No'], got: 'No', a: 'Yes',
          why: `Rectangle B is turned round. Match the short sides, ${a} cm and ${Q} cm.`, fix: [`Short sides: ${Q} ÷ ${a} = ${n(k)}`, `Long sides: ${P} ÷ ${b} = ${n(k)}`, 'Answer: Yes'] };
      },
      'equal-areas': (r) => {
        const [A, p, q] = r.pick([[12, [2, 6], [3, 4]], [24, [3, 8], [4, 6]], [24, [2, 12], [4, 6]], [18, [2, 9], [3, 6]], [36, [4, 9], [3, 12]], [20, [2, 10], [4, 5]], [30, [3, 10], [5, 6]], [40, [4, 10], [5, 8]], [48, [4, 12], [6, 8]], [60, [5, 12], [6, 10]]]), [s, t] = r.shuffle([p, q]);
        return { q: `Rectangle P is ${by(s[0], s[1])}. Rectangle Q is ${by(t[0], t[1])}. Are they congruent?`, lines: [`Area of P: ${s[0]} × ${s[1]} = ${A}`, maybe(r, `Area of Q: ${t[0]} × ${t[1]} = ${A}`), ['Shapes with equal areas are congruent'], 'Answer: Yes'], got: 'Yes', a: 'No',
          why: 'Congruent shapes must have the same side lengths. Different rectangles can have the same area.', fix: [`P has sides of ${s[0]} cm and ${s[1]} cm`, `Q has sides of ${t[0]} cm and ${t[1]} cm`, 'Answer: No'] };
      },
      'different-order': (r) => {
        const a = r.int(3, 8), b = r.int(a + 1, 10), c = r.int(b + 1, 13); if (a + b <= c) return null; const [p, q] = r.pick([[[a, b, c], [c, a, b]], [[b, c, a], [a, c, b]], [[c, a, b], [b, a, c]], [[a, c, b], [c, b, a]]]), L = (v) => `${v[0]} cm, ${v[1]} cm and ${v[2]} cm`;
        return { q: `Triangle P has sides of ${L(p)}. Triangle Q has sides of ${L(q)}. Are they congruent?`, lines: [maybe(r, 'Congruent means the same shape and size'), ['The sides must be in the same order to be congruent'], `The first side is ${p[0]} cm on P and ${q[0]} cm on Q`, 'Answer: No'], got: 'No', a: 'Yes',
          why: 'The order does not matter. The triangles have the same three lengths, so one is just turned or flipped.', fix: [`P and Q both have sides of ${a} cm, ${b} cm and ${c} cm`, 'Answer: Yes'] };
      },
      'scale-factor-by-subtracting': (r) => {
        const k = r.int(2, 4), a = r.int(2, 6), b = r.int(a + 1, 9), D = a * k - a; if (D === k || D < 2) return null;
        return { q: `Rectangles P and Q are similar. P is ${by(a, b)}. The ${a} cm side matches a side of ${a * k} cm on Q. Find the other side of Q.`, lines: [maybe(r, `The ${a} cm side becomes ${a * k} cm`), [`Scale factor = ${a * k} − ${a} = ${D}`], `${b} × ${D} = ${b * D}`, `Answer: ${cm(b * D)}`], got: cm(b * D), a: cm(b * k),
          why: `Divide to find the scale factor. ${a} × ${D} is not ${a * k}.`, fix: [`Scale factor = ${a * k} ÷ ${a} = ${k}`, `${b} × ${k} = ${b * k}`, `Answer: ${cm(b * k)}`] };
      },
    },
  });

  /* ---------- 7.13.02 Angles in similar triangles ---------- */
  /** three different angles that fit in a drawing */
  const angles = (r) => { const A = r.int(35, 75), B = r.int(35, 145 - A), C = 180 - A - B; return A + B < 80 || B > 105 || new Set([A, B, C]).size < 3 ? null : { A, B, C }; };
  const deg = (v) => n(v) + '°';
  /** ABC and a bigger PQR facing the other way; la and lp are the angle labels */
  const flipped = (t, la, lp) => {
    const u = triAngles(t.A, t.B), [, W, , H] = bbox(u), k0 = Math.min(28 / W, 25 / H), sm = place(u, k0, 4, 32), big = place(u, 1.2 * k0, 76, 43, true);
    return { w: 80, h: 48, alt: `Triangle ABC with angles ${['A', 'B', 'C'].map((v, i) => `${v} ${la[i] || 'not marked'}`).join(', ')}. Triangle PQR is bigger and faces the other way, with angles ${['P', 'Q', 'R'].map((v, i) => `${v} ${lp[i] || 'not marked'}`).join(', ')}.`, draw: (d) => { tri(d, sm, null, la, ['A', 'B', 'C']); tri(d, big, null, lp, ['P', 'Q', 'R'], FILL2); } };
  };
  const MATCH = 'A matches P, B matches Q and C matches R.';
  /** a matching that is not in alphabet order: P matches C */
  const ODD = 'A matches Q, B matches R and C matches P.';
  const setOf = (...a) => a.slice().sort((x, y) => x - y).join();
  play('7.13.02', {
    quick: {
      'third-angle': (r) => {
        const t = angles(r); if (!t || t.A + t.B === 90) return null; const one = r.chance(0.2), low = t.A < t.B ? 'A' : 'B';
        return { q: `The triangles are similar. ${MATCH}\nFind the angle marked a. Not drawn accurately.`, diagram: flipped(t, [deg(t.A), deg(t.B), ''], ['', '', 'a']), a: deg(t.C),
          x: [['added-only', deg(t.A + t.B), `This is ${t.A} + ${t.B}. Take it away from 180° to find angle C.`], one ? ['subtracted-one-angle', deg(180 - t.B), `This is 180 − ${t.B}. Take away the ${t.A}° as well.`] : ['wrong-angle', deg(t[low]), `This is angle ${low}, which matches ${low === 'A' ? 'P' : 'Q'}. The angle marked a is at R, which matches C.`]],
          why: `R matches C. Angle C = 180° − ${t.A}° − ${t.B}° = ${t.C}°.` };
      },
      'matching-angle': (r) => {
        const t = angles(r), P = r.chance(0.5); if (!t) return null; const [right, pos, v, m, w] = P ? [t.A, t.B, 'P', 'A', 'B'] : [t.B, t.A, 'Q', 'B', 'A'];
        return { q: `The triangles are similar. ${MATCH}\nFind the angle marked b. Not drawn accurately.`, diagram: flipped(t, [deg(t.A), deg(t.B), ''], P ? ['b', '', ''] : ['', 'b', '']), a: deg(right),
          x: [['matched-by-position', deg(pos), `This is angle ${w}. It is in the same place on the page, but the triangle is flipped. ${v} matches ${m}.`], ['used-third-angle', deg(t.C), `This is angle C, which matches R. The angle marked b is at ${v}, which matches ${m}.`]],
          why: `Angle b is at ${v}, and ${v} matches ${m}. Matching angles are equal.` };
      },
      'angle-after-enlarging': (r) => {
        const k = r.int(2, 4), A = r.int(5, 20) * k, down = r.chance(0.75); if (A * k >= 180 || A < 20) return null;
        return { q: `One angle in a triangle is ${A}°. The triangle is enlarged by scale factor ${k}.\nHow big is the matching angle in the new triangle?`, a: deg(A),
          x: [['multiplied-angle', deg(A * k), `This multiplies the angle by ${k}. Only the lengths are multiplied.`], down ? ['divided-angle', deg(A / k), `This divides the angle by ${k}. Enlarging does not change the angles.`] : ['added-scale-factor', deg(A + k), `This adds ${k} to the angle. Enlarging does not change the angles.`]],
          why: 'The new triangle is similar, so its angles are the same. Only the side lengths change.' };
      },
      'letters-out-of-order': (r) => {
        const t = angles(r); if (!t) return null; const ask = r.pick(['P', 'Q', 'R']), m = { P: 'C', Q: 'A', R: 'B' }[ask], alpha = { P: 'A', Q: 'B', R: 'C' }[ask], third = 'ABC'.replace(m, '').replace(alpha, '');
        return { q: `Triangles ABC and PQR are similar. ${ODD}\nAngle A = ${t.A}° and angle B = ${t.B}°. Find angle ${ask}.`, a: deg(t[m]),
          x: [['alphabet-order', deg(t[alpha]), `This is angle ${alpha}. Read the matching letters again: ${ask} matches ${m}, not ${alpha}.`], ['wrong-letter', deg(t[third]), `This is angle ${third}. But ${ask} matches ${m}.`]],
          why: `${ask} matches ${m}. ${m === 'C' ? `Angle C = 180° − ${t.A}° − ${t.B}° = ${t.C}°.` : `Angle ${m} = ${t[m]}°, so angle ${ask} is ${t[m]}° too.`}` };
      },
      'which-is-similar': (r) => {
        const u = r.int(6, 15) * 5, v = r.int(6, 15) * 5, w = 180 - u - v, e = r.pick([5, 10]); if (w < 30 || new Set([u, v, w]).size < 3) return null;
        const keep = r.chance(0.5) ? u : v, two = [v + (keep === v ? 0 : 0), w], p = (a, b) => `${a}° and ${b}°`, one = [keep, w + e], all = [u + e, v + e], S = setOf(u, v, w);
        if ([one, all].some((x) => 180 - x[0] - x[1] < 10 || setOf(x[0], x[1], 180 - x[0] - x[1]) === S)) return null; two[0] = r.pick([u, v]);
        return { q: `A triangle has angles of ${u}° and ${v}°.\nA second triangle is similar to it. Which two angles could the second triangle have?`, a: r.chance(0.5) ? p(two[0], two[1]) : p(two[1], two[0]),
          x: [['one-angle-matches', p(one[0], one[1]), `Only the ${keep}° matches. All three angles must be the same.`], ['added-the-same', p(all[0], all[1]), `This adds ${e}° to each angle. Similar triangles have equal angles.`]],
          why: `The third angle of the first triangle is 180° − ${u}° − ${v}° = ${w}°.` };
      },
      'isosceles': (r) => {
        const A = r.pick([20, 24, 30, 32, 36, 40, 44, 48, 50, 52, 80, 100]), b = (180 - A) / 2;
        return { q: `In triangle ABC, AB = AC and angle A = ${A}°.\nTriangle PQR is similar to ABC. ${MATCH} Find angle Q.`, a: deg(b),
          x: [['forgot-to-halve', deg(180 - A), `This is angles B and C together. Share it equally between them.`], ['used-angle-a', deg(A), `This is angle A, which matches P. Q matches B.`]],
          why: `B and C are equal, so angle B = (180° − ${A}°) ÷ 2 = ${b}°. Q matches B.` };
      },
    },
    spot: {
      'multiplied-angle': (r) => {
        const k = r.int(2, 4), A = r.int(8, 40) * 2; if (A * k >= 180) return null;
        return { q: `Triangle ABC is enlarged by scale factor ${k} to make triangle PQR. ${MATCH} Angle A = ${A}°. Find angle P.`, lines: ['P matches A', maybe(r, `The scale factor is ${k}`), [`Angle P = ${A}° × ${k}`], `Angle P = ${A * k}°`], got: deg(A * k), a: deg(A),
          why: 'The scale factor multiplies the lengths. The angles do not change.', fix: ['P matches A, and matching angles are equal', `Angle P = ${A}°`] };
      },
      'subtracted-one-angle': (r) => {
        const t = angles(r); if (!t) return null;
        return { q: `Triangles ABC and PQR are similar. ${MATCH} Angle A = ${t.A}° and angle B = ${t.B}°. Find angle R.`, lines: r.shuffle(['R matches C', [`Angle C = 180° − ${t.A}°`]]).concat([`180 − ${t.A} = ${180 - t.A}`, `Angle R = ${180 - t.A}°`]), got: deg(180 - t.A), a: deg(t.C),
          why: `Angles A **and** B must both be taken away from 180°.`, fix: [`Angle C = 180° − ${t.A}° − ${t.B}° = ${t.C}°`, `Angle R = ${t.C}°`] };
      },
      'alphabet-order': (r) => {
        const t = angles(r); if (!t) return null;
        return { q: `Triangles ABC and PQR are similar. ${ODD} Angle A = ${t.A}° and angle B = ${t.B}°. Find angle P.`, lines: [maybe(r, 'Matching angles are equal'), ['P matches A'], `Angle A = ${t.A}°`, `Angle P = ${t.A}°`], got: deg(t.A), a: deg(t.C),
          why: 'The letters do not match in alphabet order. The question says that C matches P.', fix: ['P matches C', `Angle C = 180° − ${t.A}° − ${t.B}° = ${t.C}°`, `Angle P = ${t.C}°`] };
      },
      'forgot-to-halve': (r) => {
        const A = r.pick([20, 30, 36, 40, 44, 50, 52, 70, 80, 84, 100, 110]), b = (180 - A) / 2;
        return { q: `In triangle ABC, AB = AC and angle A = ${A}°. Triangle PQR is similar to ABC. ${MATCH} Find angle Q.`, lines: [maybe(r, 'Q matches B'), `180 − ${A} = ${180 - A}`, [`Angle B = ${180 - A}°`], `Angle Q = ${180 - A}°`], got: deg(180 - A), a: deg(b),
          why: `${180 - A}° is angles B **and** C together. They are equal, so halve it.`, fix: [`Angle B = ${180 - A}° ÷ 2 = ${b}°`, `Angle Q = ${b}°`] };
      },
      'forgot-third-angle': (r) => {
        const u = r.int(30, 80), v = r.int(30, 80), w = 180 - u - v; if (w < 25 || new Set([u, v, w]).size < 3) return null;
        return { q: `Triangle 1 has angles of ${u}° and ${v}°. Triangle 2 has angles of ${u}° and ${w}°. Are the triangles similar?`, lines: [maybe(r, `Both triangles have an angle of ${u}°`), [`Triangle 2 does not have an angle of ${v}°`], 'So the angles do not all match', 'Answer: No'], got: 'No', a: 'Yes',
          why: 'The third angle of triangle 2 was not worked out.', fix: [`Third angle of triangle 2: 180° − ${u}° − ${w}° = ${v}°`, `Both triangles have angles of ${u}°, ${v}° and ${w}°`, 'Answer: Yes'] };
      },
    },
  });

  /* ---------- 7.13.03 Lengths in similar triangles ---------- */
  /** small triangle p < q < s, scale factor k */
  function sides(r) {
    const k = r.pick([2, 3, 4, 1.5, 2.5]); let p = r.int(2, 8), q = r.int(p + 1, 10), s = r.int(q + 1, 12);
    if (p + q <= s) return null; if (k % 1) { p *= 2; q *= 2; s *= 2; } if (s * k > 60 || s > 20) return null;
    return { p, q, s, k, P: p * k, Q: q * k, S: s * k };
  }
  const twoTris = (t, a, b) => {
    const u0 = triSides(t.p, t.q, t.s), u = u0.map(([x, y]) => [x, y * Math.max(1, (0.4 * t.s) / u0[2][1])]), [, W, , H] = bbox(u), k0 = Math.min(23 / W, 18 / H), sm = place(u, k0, 9, 27), big = place(u, 1.4 * k0, 44, 43), say = (l) => `left side ${l[2] || 'not marked'}, right side ${l[1] || 'not marked'}, bottom ${l[0] || 'not marked'}`;
    return { w: 84, h: 49, alt: `Two similar triangles facing the same way. Small triangle: ${say(a)}. Big triangle: ${say(b)}.`, draw: (d) => { tri(d, sm, a, null, null, FILL, [1, 2, 3]); tri(d, big, b, null, null, FILL2, [1, 2, 3]); } };
  };
  const INTRO3 = 'The triangles are similar. Equal angles are marked the same.';
  /** DE parallel to BC inside triangle ABC: AB = k × AD */
  function nested(r) {
    const k = r.pick([3, 4]), ad = r.int(2, 6), DE = r.int(3, 9), ae = r.int(3, 8);
    if (DE === ae || ad === ae || ad === DE || ad + DE <= ae + 1 || ad + ae <= DE + 1 || DE + ae <= ad + 1 || DE * k > 36) return null;
    const db = (k - 1) * ad, u = triSides(ad, ae, DE); // y up: D (0,0), E (DE,0), A on top
    const [, , , top] = bbox(u), fit = Math.min(52 / (k * (Math.max(DE, u[2][0]) - Math.min(0, u[2][0]))), 36 / (k * top)); if (DE * fit < 10.5) return null; // room for the label under DE
    return { k, ad, DE, db, ab: ad + db, BC: DE * k, diagram: { w: 74, h: 46, alt: `Triangle ABC with D on AB and E on AC. DE is parallel to BC. AD is ${ad} cm, DB is ${db} cm and DE is ${DE} cm.`, draw: (d) => {
      const A0 = u[2], pt = (q, t) => [A0[0] + (q[0] - A0[0]) * t, A0[1] + (q[1] - A0[1]) * t], all = [A0, pt(u[0], k), pt(u[1], k)], [x0, x1, y0, y1] = bbox(all), z = Math.min(52 / (x1 - x0), 36 / (y1 - y0)), M = ([x, y]) => [37 + (x - (x0 + x1) / 2) * z, 41 - (y - y0) * z];
      const [A, B, C] = all.map(M), D = M(u[0]), E = M(u[1]);
      d.poly([A, B, C], { fill: FILL2, w: 0.45 }); d.poly([A, D, E], { fill: FILL, w: 0.45 });
      const lab = (s, p, q, t) => { const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], L = Math.hypot(q[0] - p[0], q[1] - p[1]); let nx = -(q[1] - p[1]) / L, ny = (q[0] - p[0]) / L; if (nx * t[0] + ny * t[1] < 0) { nx = -nx; ny = -ny; } const o = s.length * 0.85 * Math.abs(nx) + 1.6 * Math.abs(ny) + 1; d.text(s, m[0] + nx * o, m[1] + ny * o, { size: 8.5 }); };
      lab(`${ad} cm`, A, D, [-1, 0]); lab(`${db} cm`, D, B, [-1, 0]); lab(`${DE} cm`, D, E, [0, 1]);
      d.text('A', A[0], A[1] - 2.2, { size: 8.5 }); d.text('B', B[0] - 2, B[1] + 1.4, { size: 8.5 }); d.text('C', C[0] + 2, C[1] + 1.4, { size: 8.5 }); d.text('D', D[0] - 2.6, D[1] - 1.2, { size: 8.5 }); d.text('E', E[0] + 2.6, E[1] - 1.2, { size: 8.5 });
    } } };
  }
  /* ---------- calculator-on helpers ---------- */
  /** calculator display: at most 3 decimal places, cut off with … when the number carries on */
  const disp = (v) => { const t = Math.floor(v * 1000 + 1e-6) / 1000; return Math.abs(v - t) < 1e-7 ? n(F.round(t, 3)) : t.toFixed(3) + '…'; };
  /** the end of an explanation: nothing when the number already stops there */
  const near = (v, p, text) => (Math.abs(v * 10 ** p - Math.round(v * 10 ** p)) < 1e-6 ? '.' : `, which is ${text}.`);
  /** Quick test question from values: list = [tag, value, feedback, text (if not show(value))]. Picks how many wrong answers are below v first, so its rank varies. */
  const ask = (r, q, v, show, list, why, more) => {
    const ok = list.filter((w) => w && w[1] > 0 && show(w[1]) !== show(v)), lo = r.shuffle(ok.filter((w) => w[1] < v)), hi = r.shuffle(ok.filter((w) => w[1] > v));
    const ways = [0, 1, 2].filter((k) => k <= lo.length && 2 - k <= hi.length); if (!ways.length) return null;
    const k = r.pick(ways), x = lo.slice(0, k).concat(hi.slice(0, 2 - k)), far = (w) => Math.abs(Math.log(w[1] / v)) > 0.8, close = (a, c) => Math.abs(a - c) < 0.025 * Math.max(a, c);
    if (x.every(far) || close(x[0][1], v) || close(x[1][1], v) || close(x[0][1], x[1][1]) || Math.abs(x[0][1] + x[1][1] - 2 * v) < 0.02 * v || Math.abs(parseFloat(show(x[0][1])) + parseFloat(show(x[1][1])) - 2 * parseFloat(show(v))) < 1e-9) return null;
    return Object.assign({ q, a: show(v), calc: true, x: x.map(([t, w, f, s]) => [t, s || show(w), f]), why }, more);
  };
  const PLAIN3 = 'The triangles are similar. Equal angles are marked the same. They are not drawn accurately.', DP1 = 'Give your answer to 1 decimal place.';
  const one = (v) => F.round(v + 1e-9, 1).toFixed(1), cm1 = (v) => one(v) + ' cm', to1 = (v, unit = '') => near(v, 1, one(v) + unit + ' to 1 decimal place');
  /** a length with one decimal place that is not a whole number */
  const dec = (r, lo, hi) => { let v; do { v = r.int(Math.round(lo * 10), Math.round(hi * 10)); } while (v % 10 === 0); return v / 10; };
  /** small triangle a[0] < a[1] < a[2] (decimals), and B = the side of the big triangle that matches a[i]. j = another side, k = scale factor, D = difference, kr = k rounded too soon */
  const sidesC = (r, i = r.int(0, 2)) => {
    const a = [dec(r, 3.2, 7.8)]; a.push(dec(r, a[0] * 1.12, a[0] * 1.6)); a.push(dec(r, a[1] * 1.12, a[1] * 1.6)); if (a[2] > 0.92 * (a[0] + a[1]) || a[2] > 14) return null;
    const B = F.round(a[i] * (1.2 + r.int(0, 160) / 100), 1), k = B / a[i], j = r.pick([0, 1, 2].filter((x) => x !== i)), D = F.round(B - a[i], 1), far = (x) => Math.abs(x / k - 1) > 0.03 && x > 1.05;
    if (B % 1 === 0 || D % 1 === 0 || a.includes(B) || Math.abs(k - F.round(k, 1)) < 1e-9 || Math.abs(k - 1.4) < 0.1 || a[2] * k > 30) return null;
    return { a, i, j, B, k, D, kr: [F.round(k, 1), Math.round(k)].find(far) || 0 };
  };
  const tooSoon = (t, w) => t.kr && ['scale-factor-rounded-too-soon', w, `This rounds the scale factor to ${n(t.kr)} first. It is ${disp(t.k)}, so round only at the end.`];
  /** two triangles whose drawn sides are in the right order of size but not in the right ratio: la and lb = labels for the sides a[0], a[1], a[2] of each. flip = the big one faces the other way. null if the drawing would be accurate */
  const pairC = (r, t, la, lb, flip) => {
    const s = r.pick([[6, 7.4, 9], [6, 7.8, 8.8], [6, 7, 8.6]]), same8 = (x, y) => Math.abs((t.a[x] / t.a[y]) / (s[x] / s[y]) - 1) < 0.06; if (same8(t.i, t.j)) return null;
    const u = triSides(s[0], s[1], s[2]), [, W] = bbox(u), k0 = 26 / W, sm = place(u, k0, 9, 24), big = place(u, 1.4 * k0, flip ? 84 : 47.6, 24, flip), L = (l) => [l[2], l[1], l[0]].map((x) => x || ''), say = (l, f) => `${f ? 'right' : 'left'} side ${l[0] || 'not marked'}, ${f ? 'left' : 'right'} side ${l[1] || 'not marked'}, bottom ${l[2] || 'not marked'}`;
    return { w: 92, h: 29, alt: `Two similar triangles${flip ? '. The big one faces the other way' : ' facing the same way'}. Small triangle: ${say(la)}. Big triangle: ${say(lb, flip)}.`, draw: (d) => { tri(d, sm, L(la), null, null, FILL, [1, 2, 3]); tri(d, big, L(lb), null, null, FILL2, [1, 2, 3]); } };
  };
  const only = (...p) => { const l = ['', '', '']; for (const [i, s] of p) l[i] = s; return l; };
  /** DE parallel to BC inside triangle ABC, with decimal lengths. The drawn sizes do not match the labels, but the longer of AD and DB is drawn longer. */
  const nestedC = (r) => {
    const ad = dec(r, 2.8, 7.4), db = dec(r, 2.4, 9.8), DE = dec(r, 3.2, 9.6), ab = F.round(ad + db, 1), k = ab / ad, kd = db > ad ? 2.5 : 1.65;
    if (Math.abs(ad - db) < 0.5 || Math.abs(k - kd) < 0.2 || k > 3.6 || ab % 1 === 0 || Math.abs(DE - ad) < 0.3 || Math.abs(k - F.round(k, 1)) < 1e-9) return null;
    const kr = [F.round(k, 1), Math.round(k)].find((x) => Math.abs(x / k - 1) > 0.03 && x > 1.05) || 0;
    return { ad, db, DE, ab, k, kr, BC: DE * k, diagram: { w: 74, h: 46, alt: `Triangle ABC with D on AB and E on AC. DE is parallel to BC. AD is ${ad} cm, DB is ${db} cm and DE is ${DE} cm.`, draw: (d) => {
      const A = [35, 5], B = [15, 41], C = [61, 41], at = (p) => [A[0] + (p[0] - A[0]) / kd, A[1] + (p[1] - A[1]) / kd], D = at(B), E = at(C);
      d.poly([A, B, C], { fill: FILL2, w: 0.45 }); d.poly([A, D, E], { fill: FILL, w: 0.45 });
      const left = (s, p, q) => d.text(s, (p[0] + q[0]) / 2 - 1.8, (p[1] + q[1]) / 2 - 0.8, { size: 8.5, align: 'right' });
      left(`${ad} cm`, A, D); left(`${db} cm`, D, B); d.text(`${DE} cm`, (D[0] + E[0]) / 2, D[1] + 2.6, { size: 8.5 });
      d.text('A', A[0], A[1] - 2.2, { size: 8.5 }); d.text('B', B[0] - 2, B[1] + 1.4, { size: 8.5 }); d.text('C', C[0] + 2, C[1] + 1.4, { size: 8.5 }); d.text('D', D[0] - 2.4, D[1] + 0.4, { size: 8.5 }); d.text('E', E[0] + 2.4, E[1] - 0.8, { size: 8.5 });
    } } };
  };
  const Q3 = (t) => `Two triangles are similar. The small one has sides of ${t.a[Math.min(t.i, t.j)]} cm and ${t.a[Math.max(t.i, t.j)]} cm. The ${t.a[t.i]} cm side matches ${t.B} cm on the big one. Which length matches ${t.a[t.j]} cm, to 1 decimal place?`;
  const FIX3 = (t) => [`Scale factor = ${t.B} ÷ ${t.a[t.i]} = ${disp(t.k)}`, `${t.a[t.j]} × ${disp(t.k)} = ${disp(t.a[t.j] * t.k)}`, `Answer: ${cm1(t.a[t.j] * t.k)}`];
  play('7.13.03', {
    quick: {
      'find-big-side': (r) => {
        const t = sides(r); if (!t) return null; const D = t.P - t.p, diff = r.chance(0.5) && t.q * D <= 99; if (D === t.k || (!diff && !dp(t.q / t.k, 1))) return null;
        return { q: `${INTRO3} They are not drawn accurately.\nFind the length x.`, diagram: twoTris(t, ['', cm(t.q), cm(t.p)], ['', 'x', cm(t.P)]), a: cm(t.Q),
          x: [['added-difference', cm(t.q + D), `This adds ${D}, because ${t.P} is ${D} more than ${t.p}. Multiply by the scale factor instead.`], diff ? ['difference-as-scale-factor', cm(t.q * D), `This multiplies by ${D}, which is ${t.P} − ${t.p}. The scale factor is ${t.P} ÷ ${t.p}.`] : ['divided', cm(t.q / t.k), `This divides by ${n(t.k)}. The side x is in the big triangle, so multiply.`]],
          why: `Scale factor = ${t.P} ÷ ${t.p} = ${n(t.k)}. Then x = ${t.q} × ${n(t.k)} = ${t.Q}.` };
      },
      'find-small-side': (r) => {
        const t = sides(r); if (!t) return null; const D = t.P - t.p, diff = r.chance(0.5) && dp(t.S / D, 1) && D !== t.k;
        return { q: `${INTRO3} They are not drawn accurately.\nFind the length y.`, diagram: twoTris(t, ['y', '', cm(t.p)], [cm(t.S), '', cm(t.P)]), a: cm(t.s),
          x: [['subtracted-difference', cm(t.S - D), `This takes away ${D}, because ${t.P} is ${D} more than ${t.p}. Divide by the scale factor instead.`], diff ? ['difference-as-scale-factor', cm(t.S / D), `This divides by ${D}, which is ${t.P} − ${t.p}. The scale factor is ${t.P} ÷ ${t.p}.`] : ['multiplied', cm(t.S * t.k), `This multiplies by ${n(t.k)}. The side y is in the small triangle, so divide.`]],
          why: `Scale factor = ${t.P} ÷ ${t.p} = ${n(t.k)}. Then y = ${t.S} ÷ ${n(t.k)} = ${t.s}.` };
      },
      'scale-factor': (r) => {
        const k = r.pick([2, 4, 5, 2.5, 1.25, 1.6]), p = r.int(2, 16), P = p * k; if (P % 1 || P > 40 || P - p === k) return null;
        return { q: `Two triangles are similar. A side of ${p} cm on the small triangle matches a side of ${P} cm on the big triangle.\nWhat is the scale factor from small to big?`, a: n(k),
          x: [['subtracted', n(P - p), `This is ${P} − ${p}. The scale factor is what you **multiply** ${p} by to get ${P}.`], ['upside-down', n(1 / k), `This is ${p} ÷ ${P}. It takes you from big to small.`]],
          why: `Scale factor = big ÷ small = ${P} ÷ ${p} = ${n(k)}.` };
      },
      'triangle-inside-a-triangle': (r) => {
        const t = nested(r); if (!t) return null;
        return { q: 'Triangles ADE and ABC are similar. They are not drawn accurately.\nFind the length of BC.', diagram: t.diagram, a: cm(t.BC),
          x: [['used-db', cm(t.DE * (t.k - 1)), `This uses ${t.db} ÷ ${t.ad} = ${t.k - 1}. DB is not a side of the big triangle. Use AB = ${t.ab} cm.`], ['added-db', cm(t.DE + t.db), `This adds ${t.db} to ${t.DE}. Multiply by the scale factor instead.`]],
          why: `AB = ${t.ad} + ${t.db} = ${t.ab}. Scale factor = ${t.ab} ÷ ${t.ad} = ${t.k}, and ${t.DE} × ${t.k} = ${t.BC}.` };
      },
      'which-calculation': (r) => {
        const p = r.int(3, 9), P = r.int(p + 2, 20), q = r.int(p + 1, 12), up = r.chance(0.5), Q = r.int(P + 1, 28); if (P % p === 0 || q === P) return null;
        const [v, from, to] = up ? [q, p, P] : [Q, P, p];
        return { q: `Two triangles are similar. A side of ${p} cm on the small triangle matches ${P} cm on the big triangle.\nAnother side of the ${up ? 'small' : 'big'} triangle is ${v} cm. Which calculation gives the matching side of the ${up ? 'big' : 'small'} triangle?`, a: `${v} × ${raw(to, from)}`,
          x: [['upside-down', `${v} × ${raw(from, to)}`, `This makes the side ${up ? 'smaller' : 'bigger'}. The matching side must be ${up ? 'bigger' : 'smaller'}.`], ['used-difference', `${v} ${up ? '+' : '−'} ${P - p}`, `${P - p} is the difference between ${P} and ${p}. Similar triangles multiply, not add or take away.`]],
          why: `The scale factor from ${up ? 'small to big' : 'big to small'} is ${raw(to, from)}.` };
      },
      'shortest-and-longest': (r) => {
        const t = sides(r); if (!t) return null; const L = r.shuffle([t.p, t.q, t.s]), D = t.P - t.p;
        return { q: `Triangle P has sides of ${L[0]} cm, ${L[1]} cm and ${L[2]} cm.\nTriangle Q is similar to P, and its shortest side is ${t.P} cm. How long is the **longest** side of Q?`, a: cm(t.S),
          x: [r.chance(0.6) && D > t.k && D <= 2.5 * t.k ? ['difference-as-scale-factor', cm(t.s * D), `This multiplies by ${D}, which is ${t.P} − ${t.p}. The scale factor is ${t.P} ÷ ${t.p}.`] : ['wrong-side', cm(t.Q), `This is ${t.q} × ${n(t.k)}. But ${t.q} cm is not the longest side of P.`], ['added-difference', cm(t.s + D), `This adds ${D}, because ${t.P} is ${D} more than ${t.p}. Multiply by the scale factor instead.`]],
          why: `Shortest sides: ${t.P} ÷ ${t.p} = ${n(t.k)}. Longest side: ${t.s} × ${n(t.k)} = ${t.S}.` };
      },
    },
    spot: {
      'added-difference': (r) => {
        const t = sides(r); if (!t) return null; const D = t.P - t.p;
        return { q: `Two triangles are similar. The small one has sides of ${t.p} cm and ${t.q} cm. The ${t.p} cm side matches ${t.P} cm on the big one. Which length matches ${t.q} cm?`, lines: [`${t.P} − ${t.p} = ${D}`, [`Every side of the big triangle is ${D} cm longer`], maybe(r, `Add ${D} to ${t.q}`), `${t.q} + ${D} = ${t.q + D}`, `Answer: ${cm(t.q + D)}`], got: cm(t.q + D), a: cm(t.Q),
          why: 'Similar shapes are made by multiplying, not by adding the same amount.', fix: [`Scale factor = ${t.P} ÷ ${t.p} = ${n(t.k)}`, `${t.q} × ${n(t.k)} = ${t.Q}`, `Answer: ${cm(t.Q)}`] };
      },
      'scale-factor-upside-down': (r) => {
        const t = sides(r); if (!t || !dp(1 / t.k, 2)) return null; const z = t.q / t.k;
        return { q: `Two triangles are similar. The small one has sides of ${t.p} cm and ${t.q} cm. The ${t.p} cm side matches ${t.P} cm on the big one. Which length matches ${t.q} cm?`, lines: [maybe(r, `The ${t.p} cm side matches the ${t.P} cm side`), [`Scale factor from small to big = ${t.p} ÷ ${t.P}`], `${t.p} ÷ ${t.P} = ${n(1 / t.k)}`, `${t.q} × ${n(1 / t.k)} = ${n(F.round(z, 3))} cm`], got: `${n(F.round(z, 3))} cm`, a: cm(t.Q),
          why: 'This is small ÷ big. The scale factor from small to big is big ÷ small.', fix: [`Scale factor = ${t.P} ÷ ${t.p} = ${n(t.k)}`, `${t.q} × ${n(t.k)} = ${t.Q} cm`] };
      },
      'multiplied-for-small-side': (r) => {
        const t = sides(r); if (!t) return null;
        return { q: `Two triangles are similar. A side of ${t.p} cm on the small one matches ${t.P} cm on the big one. Another side of the **big** one is ${t.S} cm. Find the matching side of the small one.`, lines: [`Scale factor = ${t.P} ÷ ${t.p} = ${n(t.k)}`, maybe(r, 'The big triangle has the longer sides'), [`Small side = ${t.S} × ${n(t.k)}`], maybe(r, `${t.S} × ${n(t.k)} = ${n(t.S * t.k)}`), `Answer: ${cm(t.S * t.k)}`], got: cm(t.S * t.k), a: cm(t.s),
          why: 'The small triangle must have shorter sides, so divide by the scale factor.', fix: [`Small side = ${t.S} ÷ ${n(t.k)} = ${t.s}`, `Answer: ${cm(t.s)}`] };
      },
      'used-db': (r) => {
        const t = nested(r); if (!t) return null;
        return { q: 'Triangles ADE and ABC are similar. Not drawn accurately. Find BC.', diagram: t.diagram, lines: [maybe(r, 'Side AD of the small triangle matches side AB'), ['Scale factor = DB ÷ AD'], `${t.db} ÷ ${t.ad} = ${t.k - 1}`, `BC = ${t.DE} × ${t.k - 1} = ${t.DE * (t.k - 1)} cm`], got: `${t.DE * (t.k - 1)} cm`, a: cm(t.BC),
          why: 'DB is only part of the side AB. The scale factor is AB ÷ AD.', fix: [`AB = ${t.ad} + ${t.db} = ${t.ab}`, `Scale factor = ${t.ab} ÷ ${t.ad} = ${t.k}`, `BC = ${t.DE} × ${t.k} = ${t.BC} cm`] };
      },
      'matched-wrong-sides': (r) => {
        const t = sides(r); if (!t || t.S % t.p) return null; const w = t.S / t.p, L = r.shuffle([t.p, t.q, t.s]);
        return { q: `Triangle P has sides of ${L[0]} cm, ${L[1]} cm and ${L[2]} cm. Triangle Q is similar to P, and its longest side is ${t.S} cm. Find the side of Q that matches the ${t.q} cm side.`, lines: [[`The ${t.S} cm side matches the ${t.p} cm side`], `Scale factor = ${t.S} ÷ ${t.p} = ${w}`, `${t.q} × ${w} = ${t.q * w}`, `Answer: ${cm(t.q * w)}`], got: cm(t.q * w), a: cm(t.Q),
          why: `${t.S} cm is the **longest** side of Q, so it matches the longest side of P, which is ${t.s} cm.`, fix: [`Scale factor = ${t.S} ÷ ${t.s} = ${n(t.k)}`, `${t.q} × ${n(t.k)} = ${t.Q}`, `Answer: ${cm(t.Q)}`] };
      },
    },
    calc: {
      quick: {
        'find-big-side-calc': (r) => {
          const t = sidesC(r); if (!t) return null; const { a, i, j, B, k, D } = t, v = a[j] * k, pic = pairC(r, t, only([i, cm(a[i])], [j, cm(a[j])]), only([i, cm(B)], [j, 'x'])); if (!pic) return null;
          return ask(r, `${PLAIN3}\nFind the length x. ${DP1}`, v, cm1, [
            ['added-difference', a[j] + D, `This adds ${n(D)}, because ${B} is ${n(D)} more than ${a[i]}. Multiply by the scale factor instead.`], ['divided', a[j] / k, 'This divides by the scale factor. The side x is in the big triangle, so multiply.'],
            ['difference-as-scale-factor', a[j] * D, `This multiplies by ${n(D)}, which is ${B} − ${a[i]}. The scale factor is ${B} ÷ ${a[i]}.`], tooSoon(t, a[j] * t.kr)],
          `Scale factor = ${B} ÷ ${a[i]} = ${disp(k)}. Then x = ${a[j]} × ${disp(k)} = ${disp(v)}${to1(v)}`, { diagram: pic });
        },
        'find-small-side-calc': (r) => {
          const t = sidesC(r); if (!t) return null; const { a, i, j, B, k, D } = t, S = F.round(a[j] * k, 1), v = S / k, pic = pairC(r, t, only([i, cm(a[i])], [j, 'y']), only([i, cm(B)], [j, cm(S)])); if (!pic || S % 1 === 0 || S === B) return null;
          return ask(r, `${PLAIN3}\nFind the length y. ${DP1}`, v, cm1, [
            ['subtracted-difference', S - D, `This takes away ${n(D)}, because ${B} is ${n(D)} more than ${a[i]}. Divide by the scale factor instead.`], ['multiplied', S * k, 'This multiplies by the scale factor. The side y is in the small triangle, so divide.'],
            ['difference-as-scale-factor', S / D, `This divides by ${n(D)}, which is ${B} − ${a[i]}. The scale factor is ${B} ÷ ${a[i]}.`], tooSoon(t, S / (t.kr || 1))],
          `Scale factor = ${B} ÷ ${a[i]} = ${disp(k)}. Then y = ${S} ÷ ${disp(k)} = ${disp(v)}${to1(v)}`, { diagram: pic });
        },
        'scale-factor-calc': (r) => {
          const t = sidesC(r); if (!t) return null; const { a, i, j, B, k, D } = t;
          return ask(r, `Two triangles are similar. The small triangle has sides of ${a[Math.min(i, j)]} cm and ${a[Math.max(i, j)]} cm.\nThe ${a[i]} cm side matches a side of ${B} cm on the big triangle. What is the scale factor from small to big, to 1 decimal place?`, k, one, [
            ['subtracted', D, `This is ${B} − ${a[i]}. The scale factor is what you **multiply** ${a[i]} by to get ${B}.`], ['upside-down', 1 / k, `This is ${a[i]} ÷ ${B}. It takes you from big to small.`], ['matched-wrong-sides', B / a[j], `This is ${B} ÷ ${a[j]}. The ${B} cm side matches the ${a[i]} cm side.`]],
          `Scale factor = big ÷ small = ${B} ÷ ${a[i]} = ${disp(k)}${to1(k)}`);
        },
        'triangle-inside-a-triangle-calc': (r) => {
          const t = nestedC(r); if (!t) return null; const { ad, db, ab, DE, k, BC } = t;
          return ask(r, `Triangles ADE and ABC are similar. They are not drawn accurately.\nFind the length of BC. ${DP1}`, BC, cm1, [
            db > ad && ['used-db', (DE * db) / ad, `This uses ${db} ÷ ${ad}. DB is not a side of the big triangle. Use AB = ${n(ab)} cm.`], ['added-db', DE + db, `This adds ${db} to ${DE}. Multiply by the scale factor instead.`],
            ['ab-over-db', (DE * ab) / db, `This uses ${n(ab)} ÷ ${db}, which is AB ÷ DB. Side AB matches side AD.`], tooSoon(t, DE * t.kr),
            DE * (ad + db / ad) <= 40 && ['missing-brackets', DE * (ad + db / ad), `This keys ${ad} + ${db} ÷ ${ad} without brackets, so only ${db} is divided by ${ad}. Work out AB = ${n(ab)} first.`]],
          `AB = ${ad} + ${db} = ${n(ab)}. Scale factor = ${n(ab)} ÷ ${ad} = ${disp(k)}, and ${DE} × ${disp(k)} = ${disp(BC)}${to1(BC)}`, { diagram: t.diagram });
        },
        'which-calculation': true,
        'shortest-and-longest-calc': (r) => {
          const i = r.pick([0, 2]), t = sidesC(r, i); if (!t) return null; const j = 2 - i, { a, B, k, D } = t, L = r.shuffle(a), v = a[j] * k, W = ['shortest', '', 'longest'];
          return ask(r, `Triangle P has sides of ${L[0]} cm, ${L[1]} cm and ${L[2]} cm.\nTriangle Q is similar to P, and its **${W[i]}** side is ${B} cm. How long is the **${W[j]}** side of Q? ${DP1}`, v, cm1, [
            ['wrong-side', a[1] * k, `This is ${a[1]} × ${disp(k)}. But ${a[1]} cm is not the ${W[j]} side of P.`], ['matched-wrong-sides', (a[j] * B) / a[1], `This uses ${B} ÷ ${a[1]}. The ${W[i]} side of P is ${a[i]} cm.`],
            ['added-difference', a[j] + D, `This adds ${n(D)}, because ${B} is ${n(D)} more than ${a[i]}. Multiply by the scale factor instead.`], tooSoon(t, a[j] * t.kr),
            ['divided', a[j] / k, `This divides ${a[j]} by the scale factor. Triangle Q is the bigger triangle, so multiply.`], D > 1.05 * k && D <= 3 * k && ['difference-as-scale-factor', a[j] * D, `This multiplies by ${n(D)}, which is ${B} − ${a[i]}. The scale factor is ${B} ÷ ${a[i]}.`]].filter((w) => w && (i ? w[1] < 0.98 * B : w[1] > 1.02 * B)), // the longest side of Q must be longer than its shortest side
          `The ${W[i]} sides match: ${B} ÷ ${a[i]} = ${disp(k)}. Then ${a[j]} × ${disp(k)} = ${disp(v)}${to1(v)}`);
        },
        'flipped-triangle': (r) => {
          const i = r.int(0, 1), t = sidesC(r, i); if (!t) return null; const j = 1 - i, { a, B, k, D } = t, v = a[j] * k; t.j = j; const pic = pairC(r, t, only([i, cm(a[i])], [j, cm(a[j])]), only([i, cm(B)], [j, 'x']), true); if (!pic) return null;
          return ask(r, `${PLAIN3}\nFind the length x. ${DP1}`, v, cm1, [
            ['matched-by-position', (a[i] * B) / a[j], `This matches ${B} cm with ${a[j]} cm. The big triangle faces the other way, so use the marked angles to match the sides.`], ['added-difference', a[j] + D, `This adds ${n(D)}, because ${B} is ${n(D)} more than ${a[i]}. Multiply by the scale factor instead.`],
            ['difference-as-scale-factor', a[j] * D, `This multiplies by ${n(D)}, which is ${B} − ${a[i]}. The scale factor is ${B} ÷ ${a[i]}.`], tooSoon(t, a[j] * t.kr)],
          `The ${a[i]} cm side matches the ${B} cm side. ${B} ÷ ${a[i]} = ${disp(k)}, and ${a[j]} × ${disp(k)} = ${disp(v)}${to1(v)}`, { diagram: pic });
        },
      },
      spot: {
        'scale-factor-rounded-too-soon': (r) => {
          const t = sidesC(r); if (!t) return null; const { a, i, j, B, k } = t, kr = F.round(k, 1), v = a[j] * k, w = a[j] * kr; if (Math.abs(one(v) - one(w)) < 0.15) return null;
          return { q: Q3(t), calc: true, lines: [maybe(r, `The ${a[i]} cm side matches the ${B} cm side`), [`Scale factor = ${B} ÷ ${a[i]} = ${n(kr)}`], `${a[j]} × ${n(kr)} = ${disp(w)}`, `Answer: ${cm1(w)}`], got: cm1(w), a: cm1(v),
            why: `${B} ÷ ${a[i]} is ${disp(k)}, not ${n(kr)}. Keep the full number on the calculator and round at the end.`, fix: FIX3(t) };
        },
        'added-difference-calc': (r) => {
          const t = sidesC(r); if (!t) return null; const { a, i, j, B, k, D } = t, v = a[j] * k, w = a[j] + D; if (Math.abs(v - w) < 0.25) return null;
          return { q: Q3(t), calc: true, lines: [`${B} − ${a[i]} = ${n(D)}`, [`Every side of the big triangle is ${n(D)} cm longer`], `${a[j]} + ${n(D)} = ${n(F.round(w, 1))}`, `Answer: ${cm1(w)}`], got: cm1(w), a: cm1(v),
            why: 'Similar shapes are made by multiplying, not by adding the same amount.', fix: FIX3(t) };
        },
        'scale-factor-upside-down-calc': (r) => {
          const t = sidesC(r); if (!t) return null; const { a, i, j, B, k } = t, v = a[j] * k, w = a[j] / k;
          return { q: Q3(t), calc: true, lines: [maybe(r, `The ${a[i]} cm side matches the ${B} cm side`), [`Scale factor from small to big = ${a[i]} ÷ ${B}`], `${a[i]} ÷ ${B} = ${disp(1 / k)}`, `${a[j]} × ${disp(1 / k)} = ${disp(w)}`, `Answer: ${cm1(w)}`], got: cm1(w), a: cm1(v),
            why: 'This is small ÷ big. The scale factor from small to big is big ÷ small.', fix: FIX3(t) };
        },
        'multiplied-for-small-side-calc': (r) => {
          const t = sidesC(r); if (!t) return null; const { a, i, j, B, k } = t, S = F.round(a[j] * k, 1), v = S / k, w = S * k; if (S % 1 === 0 || S === B) return null;
          return { q: `Two triangles are similar. A side of ${a[i]} cm on the small one matches ${B} cm on the big one. Another side of the **big** one is ${S} cm. Find the matching side of the small one, to 1 decimal place.`, calc: true, lines: [`Scale factor = ${B} ÷ ${a[i]} = ${disp(k)}`, maybe(r, 'The big triangle has the longer sides'), [`Small side = ${S} × ${disp(k)}`], `${S} × ${disp(k)} = ${disp(w)}`, `Answer: ${cm1(w)}`], got: cm1(w), a: cm1(v),
            why: 'The small triangle must have shorter sides, so divide by the scale factor.', fix: [`Small side = ${S} ÷ ${disp(k)} = ${disp(v)}`, `Answer: ${cm1(v)}`] };
        },
        'used-db-calc': (r) => {
          const t = nestedC(r); if (!t || t.db < t.ad) return null; const { ad, db, ab, DE, k, BC } = t, w = (DE * db) / ad;
          return { q: 'Triangles ADE and ABC are similar. Not drawn accurately. Find BC, to 1 decimal place.', calc: true, diagram: t.diagram, lines: [maybe(r, 'BC is a side of the big triangle'), ['Scale factor = DB ÷ AD'], `${db} ÷ ${ad} = ${disp(db / ad)}`, `${DE} × ${disp(db / ad)} = ${disp(w)}`, `BC = ${cm1(w)}`], got: cm1(w), a: cm1(BC),
            why: 'DB is only part of the side AB. The scale factor is AB ÷ AD.', fix: [`AB = ${ad} + ${db} = ${n(ab)}`, `Scale factor = ${n(ab)} ÷ ${ad} = ${disp(k)}`, `${DE} × ${disp(k)} = ${disp(BC)}`, `BC = ${cm1(BC)}`] };
        },
        'cut-off-the-decimal': (r) => {
          const t = sidesC(r); if (!t) return null; const { a, i, j, B, k } = t, v = a[j] * k, low = Math.floor(v * 10 + 1e-9) / 10, part = v * 10 - Math.floor(v * 10 + 1e-9); if (part < 0.55 || part > 0.97) return null;
          return { q: Q3(t), calc: true, lines: [maybe(r, `The ${a[i]} cm side matches the ${B} cm side`), `Scale factor = ${B} ÷ ${a[i]} = ${disp(k)}`, `${a[j]} × ${disp(k)} = ${disp(v)}`, [`Answer: ${low.toFixed(1)} cm`]], got: low.toFixed(1) + ' cm', a: cm1(v),
            why: `The decimal places were cut off. ${disp(v)} is nearer to ${one(v)} than to ${low.toFixed(1)}.`, fix: [`${disp(v)} rounds to ${one(v)}`, `Answer: ${cm1(v)}`] };
        },
        'matched-by-position': (r) => {
          const i = r.int(0, 1), t = sidesC(r, i); if (!t) return null; const j = 1 - i, { a, B, k } = t, v = a[j] * k, k2 = B / a[j], w = a[i] * k2; t.j = j; const pic = pairC(r, t, only([i, cm(a[i])], [j, cm(a[j])]), only([i, cm(B)], [j, 'x']), true); if (!pic || k2 < 1.03) return null;
          return { q: `${PLAIN3} Find x, to 1 decimal place.`, calc: true, diagram: pic, lines: [[`The ${B} cm side matches the ${a[j]} cm side`], `Scale factor = ${B} ÷ ${a[j]} = ${disp(k2)}`, `${a[i]} × ${disp(k2)} = ${disp(w)}`, `x = ${cm1(w)}`], got: cm1(w), a: cm1(v),
            why: `The big triangle faces the other way. The marked angles show that ${B} cm matches ${a[i]} cm.`, fix: [`Scale factor = ${B} ÷ ${a[i]} = ${disp(k)}`, `${a[j]} × ${disp(k)} = ${disp(v)}`, `x = ${cm1(v)}`] };
        },
      },
    },
  });

  /* ---------- 7.13.04 Enlarging a shape from a centre ---------- */
  const EBOX = { x0: 0, x1: 12, y0: 0, y1: 8 };
  /** object A, centre C, scale factor k, image B: all inside the 12 × 8 grid */
  function enlargement(r, k, opts = {}) {
    for (let t = 0; t < 4000; t++) {
      const s = shape(r, opts.shapes || SHAPES.slice(0, 5)), [, sw, , sh] = bbox(s);
      if (k * sw > 9 || k * sh > 7) continue;
      const C = [r.int(1, 11), r.int(1, 7)], A = shift(s, [r.int(1, 11 - sw), r.int(1, 7 - sh)]), B = A.map((p) => [C[0] + k * (p[0] - C[0]), C[1] + k * (p[1] - C[1])]);
      if (!inBox(B, 1, 12, 1, 8)) continue;
      const [ax0, ax1, ay0, ay1] = bbox(A);
      if (C[0] >= ax0 && C[0] <= ax1 && C[1] >= ay0 && C[1] <= ay1) continue;
      if (opts.apart && overlap(A, B)) continue;
      return { A, B, C, k };
    }
  }
  /** an enlargement and one vertex p that is across and up (by different amounts) from the centre; o = its offset, i = its image */
  function vertex(r) {
    const k = r.pick([2, 2, 3]), E = enlargement(r, k), i = E.A.findIndex((p) => p[0] !== E.C[0] && p[1] !== E.C[1] && Math.abs(p[0] - E.C[0]) !== Math.abs(p[1] - E.C[1]));
    if (i < 0) return null; const p = E.A[i], C = E.C;
    return { k, C, p, img: E.B[i], o: [p[0] - C[0], p[1] - C[1]], diagram: onGrid(EBOX, `Grid with ${where('A', E.A)} and a dot at ${co(C)}.`, (G, d) => { G.shape(d, E.A, 'A'); G.dot(d, C); }) };
  }
  const go = (C, o, k = 1) => [C[0] + k * o[0], C[1] + k * o[1]];
  const Q4 = (v) => `Shape A is enlarged by scale factor ${v.k}, centre ${co(v.C)}. Find the image of the vertex ${co(v.p)}.`;
  play('7.13.04', {
    quick: {
      'image-of-a-vertex': (r) => {
        const v = vertex(r); if (!v) return null;
        return { q: `Shape A is enlarged by scale factor ${v.k}, centre ${co(v.C)}.\nWhere does the vertex ${co(v.p)} go?`, diagram: v.diagram, a: co(v.img),
          x: [['multiplied-coordinates', co([v.p[0] * v.k, v.p[1] * v.k]), `This multiplies the coordinates by ${v.k}. Multiply the distances from the centre instead.`], ['counted-from-vertex', co(go(v.p, v.o, v.k)), `The move is correct, but it starts at ${co(v.p)}. Start at the centre, ${co(v.C)}.`]],
          why: `${co(v.p)} is ${mv(v.o[0], v.o[1])} from the centre. × ${v.k} gives ${mv(v.k * v.o[0], v.k * v.o[1])}.` };
      },
      'side-length': (r) => {
        const k = r.int(2, 5), s = r.int(2, 9), back = r.chance(0.5), L = s * k; if (s === k && !back) return null;
        return back ? { q: `A shape is enlarged by scale factor ${k}. One side of the **image** is ${L} cm.\nHow long is the matching side of the first shape?`, a: cm(s), x: [['multiplied', cm(L * k), `This multiplies by ${k}. The first shape is smaller than the image, so divide.`], ['subtracted', cm(L - k), `This is ${L} − ${k}. Divide by the scale factor.`]], why: `${L} ÷ ${k} = ${s}. Check: ${s} × ${k} = ${L}.` }
          : { q: `A shape is enlarged by scale factor ${k}. One side of the shape is ${s} cm.\nHow long is the matching side of the image?`, a: cm(L), x: [['added', cm(s + k), `This is ${s} + ${k}. Multiply by the scale factor.`], ['multiplied-twice', cm(L * k), `This multiplies by ${k} twice, which is what happens to an area. For a length, multiply once.`]], why: `Every length is multiplied by ${k}: ${s} × ${k} = ${L}.` };
      },
      'scale-the-move': (r) => {
        const o = [r.nz(-5, 5), r.nz(-4, 4)], k = r.int(2, 4), g = (v) => Math.sign(v) * (Math.abs(v) + k); if (same([g(o[0]), g(o[1])], [k * o[0], k * o[1]])) return null; const first = r.chance(0.5);
        return { q: `A vertex is ${mv(o[0], o[1])} from the centre of enlargement. The scale factor is ${k}.\nWhere is its image, counting from the centre?`, a: mv(k * o[0], k * o[1]),
          x: [['added-scale-factor', mv(g(o[0]), g(o[1])), `This adds ${k} to each distance. Multiply each distance by ${k}.`], ['one-direction-only', first ? mv(k * o[0], o[1]) : mv(o[0], k * o[1]), `Only the ${first ? 'left and right' : 'up and down'} distance is multiplied. Multiply both distances.`]],
          why: `Multiply both distances by ${k}: ${Math.abs(o[0])} × ${k} = ${Math.abs(o[0]) * k} and ${Math.abs(o[1])} × ${k} = ${Math.abs(o[1]) * k}.` };
      },
      'centre-on-a-vertex': (r) => {
        const p = [r.int(1, 6), r.int(1, 6)], k = r.int(2, 4);
        return { q: `A triangle has a vertex at ${co(p)}. It is enlarged by scale factor ${k}, and the centre of enlargement is ${co(p)}.\nWhere does this vertex go?`, a: co(p),
          x: [['multiplied-coordinates', co([p[0] * k, p[1] * k]), `This multiplies the coordinates by ${k}. That only works when the centre is (0,\u00a00).`], ['added-scale-factor', co([p[0] + k, p[1] + k]), `This adds ${k} to each coordinate. The vertex is 0 squares from the centre.`]],
          why: `The vertex is on the centre. 0 × ${k} = 0, so it does not move.` };
      },
      'find-the-original': (r) => {
        const C = [r.nz(-4, 5), r.nz(-4, 5)], k = r.pick([2, 3]), o = [r.nz(-4, 4), r.nz(-4, 4)], Q = go(C, o), I = go(C, o, k);
        return { q: `A point is enlarged by scale factor ${k}, centre ${co(C)}. Its image is ${co(I)}.\nWhat was the point before the enlargement?`, a: co(Q),
          x: [['counted-from-origin', co(o), `The move ${mv(o[0], o[1])} is correct, but it starts at (0,\u00a00). Start at the centre, ${co(C)}.`], ['multiplied-again', co(go(C, o, k * k)), `This multiplies by ${k} again. To go back, divide the distances by ${k}.`]],
          why: `${co(I)} is ${mv(k * o[0], k * o[1])} from the centre. ÷ ${k} gives ${mv(o[0], o[1])}.` };
      },
      'which-picture': (r) => {
        const s = shape(r, [[[0, 0], [2, 0], [0, 1]], [[0, 0], [1, 0], [1, 1]], [[0, 0], [2, 0], [2, 1], [0, 1]], [[0, 0], [1, 0], [1, 2]]]), C = [r.int(0, 2), r.int(0, 2)], A = shift(s, [C[0] + r.int(0, 2), C[1] + r.int(0, 2)]), B = A.map((p) => go(C, [p[0] - C[0], p[1] - C[1]], 2));
        const b = bbox(B), a = bbox(A), near = [b[0] - a[0], b[2] - a[2]], slid = shift(A, near), e = r.pick([[1, 0], [0, 1], [1, 1], [-1, 0], [0, -1]]), wrong = shift(B, e);
        if (same(near, [0, 0]) || (A.some((p) => same(p, C))) || [B, slid, wrong].some((P) => !inMini(P) || overlap(A, P))) return null;
        const pic = (P) => mini(A, P, `Dot at ${co(C)}. Shape A at ${coList(A)}. The other shape is at ${coList(P)}.`, (d, X, Y) => d.circle(X(C[0]), Y(C[1]), 0.9, { fill: [20, 24, 33] }), [C]);
        return { q: 'Shape A is enlarged by scale factor 2. The dot is the centre.\nWhich picture shows the image?', a: 'Twice as far from the dot and twice as long',
          x: [['wrong-place', 'Twice as long, but in the wrong place', 'The size is right, but the vertices are not twice as far from the dot.'], ['not-enlarged', 'Twice as far, but the same size as A', 'This shape has only moved. Every side should be twice as long.']],
          pics: [pic(B), pic(wrong), pic(slid)], why: 'Every vertex must be twice as far from the dot, and every side twice as long.' };
      },
    },
    spot: {
      'multiplied-coordinates': (r) => {
        const v = vertex(r); if (!v) return null; const w = [v.p[0] * v.k, v.p[1] * v.k];
        return { q: Q4(v), diagram: v.diagram, lines: [maybe(r, `The scale factor is ${v.k}`), [`To enlarge, multiply the coordinates by ${v.k}`], `${v.p[0]} × ${v.k} = ${w[0]} and ${v.p[1]} × ${v.k} = ${w[1]}`, `Image: ${co(w)}`], got: co(w), a: co(v.img),
          why: `Multiply the distances from the **centre**, not the coordinates.`, fix: [`${co(v.p)} is ${mv(v.o[0], v.o[1])} from ${co(v.C)}`, `× ${v.k} gives ${mv(v.k * v.o[0], v.k * v.o[1])}`, `Image: ${co(v.img)}`] };
      },
      'counted-from-vertex': (r) => {
        const v = vertex(r); if (!v) return null; const m = mv(v.k * v.o[0], v.k * v.o[1]), w = go(v.p, v.o, v.k);
        return { q: Q4(v), diagram: v.diagram, lines: [`${co(v.p)} is ${mv(v.o[0], v.o[1])} from the centre`, maybe(r, `× ${v.k} gives ${m}`), [`For the image, go ${m} from ${co(v.p)}`], `Image: ${co(w)}`], got: co(w), a: co(v.img),
          why: `Start at the centre ${co(v.C)}, not at the vertex.`, fix: [`Go ${m} from ${co(v.C)}`, `Image: ${co(v.img)}`] };
      },
      'added-scale-factor': (r) => {
        const v = vertex(r); if (!v) return null; const g = v.o.map((x) => Math.sign(x) * (Math.abs(x) + v.k)), w = go(v.C, g); if (same(w, v.img)) return null;
        return { q: Q4(v), diagram: v.diagram, lines: [maybe(r, `The centre is ${co(v.C)}`), `${co(v.p)} is ${mv(v.o[0], v.o[1])} from the centre`, [`Scale factor ${v.k} changes this to ${mv(g[0], g[1])}`], maybe(r, `Count this from ${co(v.C)}`), `Image: ${co(w)}`], got: co(w), a: co(v.img),
          why: `This adds ${v.k} to each distance. Multiply each distance by ${v.k}.`, fix: [`Scale factor ${v.k} changes it to ${mv(v.k * v.o[0], v.k * v.o[1])}`, `Image: ${co(v.img)}`] };
      },
      'across-and-up-swapped': (r) => {
        const v = vertex(r); if (!v) return null; const o = [v.o[1], v.o[0]], w = go(v.C, o, v.k); 
        return { q: Q4(v), diagram: v.diagram, lines: [maybe(r, `The centre is ${co(v.C)}`), [`${co(v.p)} is ${mv(o[0], o[1])} from the centre`], `× ${v.k} gives ${mv(v.k * o[0], v.k * o[1])}`, `Image: ${co(w)}`], got: co(w), a: co(v.img),
          why: 'The two distances are the wrong way round. The first coordinate tells you how far to go left or right.', fix: [`${co(v.p)} is ${mv(v.o[0], v.o[1])} from the centre`, `× ${v.k} gives ${mv(v.k * v.o[0], v.k * v.o[1])}`, `Image: ${co(v.img)}`] };
      },
      'one-direction-only': (r) => {
        const v = vertex(r); if (!v) return null; const o = r.chance(0.5) ? [v.k * v.o[0], v.o[1]] : [v.o[0], v.k * v.o[1]], w = go(v.C, o);
        return { q: Q4(v), diagram: v.diagram, lines: [maybe(r, `Count from the centre ${co(v.C)}`), `${co(v.p)} is ${mv(v.o[0], v.o[1])} from the centre`, [`× ${v.k} gives ${mv(o[0], o[1])}`], `Image: ${co(w)}`], got: co(w), a: co(v.img),
          why: `Only one of the distances was multiplied. Multiply both by ${v.k}.`, fix: [`× ${v.k} gives ${mv(v.k * v.o[0], v.k * v.o[1])}`, `Image: ${co(v.img)}`] };
      },
    },
  });

  /* ---------- 7.13.05 Describing an enlargement ---------- */
  const area = (P) => Math.abs(P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
  /** A and B on the grid, with one horizontal or vertical side of A (length s, vertices i and i + 1) */
  function bigger(r) {
    const E = enlargement(r, r.pick([2, 3]), { apart: true }); if (!E) return null;
    const S = E.A.map((p, i) => { const q = E.A[(i + 1) % E.A.length]; return p[0] === q[0] || p[1] === q[1] ? { i, s: Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) } : null; }).filter(Boolean), { s } = r.pick(S);
    return Object.assign(E, { s, L: s * E.k, diagram: onGrid(EBOX, `Grid with ${where('A', E.A)}, and ${where('B', E.B)}.`, (G, d) => { G.shape(d, E.A, 'A'); G.shape(d, E.B, 'B', FILL2); }) });
  }
  const AB5 = 'Shape A is enlarged to give shape B.';
  play('7.13.05', {
    quick: {
      'scale-factor': (r) => {
        const e = bigger(r); if (!e || e.L - e.s === e.k || e.L - e.s === e.k ** 2) return null;
        return { q: `${AB5}\nWhat is the scale factor?`, diagram: e.diagram, a: String(e.k),
          x: [['compared-areas', String(e.k ** 2), `The area is ${e.k ** 2} times as big, but the scale factor compares **lengths**.`], ['subtracted', String(e.L - e.s), `One side goes from ${sq(e.s)} to ${sq(e.L)}. That is ${e.L - e.s} longer, but you must divide.`]],
          why: `A side of ${sq(e.s)} becomes ${sq(e.L)}. ${e.L} ÷ ${e.s} = ${e.k}.` };
      },
      'centre': (r) => {
        const e = bigger(r); if (!e) return null; const i = r.int(0, e.A.length - 1), M = [(e.A[i][0] + e.B[i][0]) / 2, (e.A[i][1] + e.B[i][1]) / 2], c = r.pick(e.A);
        if (M[0] % 1 || M[1] % 1 || same(M, e.C) || same(e.A[i], e.B[i]) || same(c, e.C) || same(c, M)) return null;
        const bad = r.shuffle([['assumed-origin', '(0,\u00a00)', 'The centre is not always (0,\u00a00). Draw lines through matching vertices to find it.'], ['halfway', co(M), `This is halfway between ${co(e.A[i])} and ${co(e.B[i])}. Extend the line back past A instead.`], ['vertex-of-a', co(c), `This is a vertex of A. It moves to ${co(e.B[e.A.indexOf(c)])}, and the centre does not move.`]]).slice(0, 2);
        return { q: `${AB5}\nWhat is the centre of enlargement?`, diagram: e.diagram, a: co(e.C),
          x: bad,
          why: `Lines drawn through matching vertices of B and A all meet at ${co(e.C)}.` };
      },
      'going-back': (r) => {
        const k = r.int(2, 6), C = [r.nz(-5, 6), r.nz(-5, 6)], T = (f, c) => `Scale factor ${f}, centre ${co(c)}`;
        return { q: `An enlargement by scale factor ${k}, centre ${co(C)}, maps shape A onto shape B.\nWhich enlargement maps B back onto A?`, a: T(raw(1, k), C),
          x: [['same-scale-factor', T(k, C), `This makes B ${k} times as long again. A is smaller than B.`], ['changed-centre', T(raw(1, k), [-C[0], -C[1]]), 'The scale factor is right, but the centre is the same point in both directions.']],
          why: `Each length of A is ${raw(1, k)} of the length on B. The centre stays at ${co(C)}.` };
      },
      'what-is-missing': (r) => {
        const k = r.int(2, 5), C = [r.int(-5, 6), r.int(-5, 6)], cen = r.chance(0.5), nm = r.name();
        const bad = r.shuffle([['mixed-with-rotation', 'The direction of the turn', 'Only a rotation needs a direction. An enlargement does not turn the shape.'], ['mixed-with-translation', 'The column vector', 'A column vector describes a translation, not an enlargement.'], ['mixed-with-reflection', 'The mirror line', 'A mirror line describes a reflection, not an enlargement.']]).slice(0, 1).concat([['thought-complete', 'Nothing is missing', `The ${cen ? 'scale factor' : 'centre'} is given, but not the ${cen ? 'centre' : 'scale factor'}. Many different enlargements fit this description.`]]);
        return { q: `${nm} describes a transformation: “Enlargement, ${cen ? 'scale factor ' + k : 'centre ' + co(C)}”.\nWhat is missing?`, a: cen ? 'The centre of enlargement' : 'The scale factor', x: bad,
          why: 'To describe an enlargement fully, give the word enlargement, the scale factor and the centre.' };
      },
      'from-two-lengths': (r) => {
        const g = r.int(1, 6), [p, q] = r.pick([[1, 2], [1, 3], [1, 4], [1, 5]]), up = r.chance(0.5), [s, t] = up ? [p * g, q * g] : [q * g, p * g], f = (a, b) => (a % b ? F.frac(a, b) : String(a / b)); if (s + t < 6) return null;
        return { q: `A side of ${s} cm on shape A matches a side of ${t} cm on shape B.\nWhat is the scale factor of the enlargement from A to B?`, a: f(t, s),
          x: [['upside-down', f(s, t), `This is ${s} ÷ ${t}, which takes you from B to A.`], ['subtracted', String(Math.abs(s - t)), `This is ${Math.max(s, t)} − ${Math.min(s, t)}. The scale factor is new length ÷ old length.`]],
          why: `New length ÷ old length = ${t} ÷ ${s} = ${f(t, s)}. B is ${up ? 'bigger, so the scale factor is more than 1' : 'smaller, so the scale factor is less than 1'}.` };
      },
    },
    spot: {
      'compared-areas': (r) => {
        const e = bigger(r); if (!e) return null; const a = area(e.A), b = area(e.B);
        return { q: `${AB5} Find the scale factor.`, diagram: e.diagram, lines: [`Area of A = ${n(a)}, area of B = ${n(b)} (in squares)`, maybe(r, `${n(b)} ÷ ${n(a)} = ${e.k ** 2}`), [`Scale factor = area of B ÷ area of A`], `Answer: ${e.k ** 2}`], got: String(e.k ** 2), a: String(e.k),
          why: 'The scale factor compares lengths, not areas.', fix: [`A side of ${sq(e.s)} on A becomes ${sq(e.L)} on B`, `Scale factor = ${e.L} ÷ ${e.s} = ${e.k}`] };
      },
      'upside-down': (r) => {
        const e = bigger(r); if (!e) return null;
        return { q: `${AB5} Find the scale factor.`, diagram: e.diagram, lines: [`One side of A is ${sq(e.s)} long`, maybe(r, `The matching side of B is ${sq(e.L)} long`), [`Scale factor = ${e.s} ÷ ${e.L}`], `Answer: ${raw(1, e.k)}`], got: raw(1, e.k), a: String(e.k),
          why: `This is old ÷ new. B is bigger than A, so the scale factor must be more than 1.`, fix: ['Scale factor = new length ÷ old length', `${e.L} ÷ ${e.s} = ${e.k}`] };
      },
      'halfway-as-centre': (r) => {
        const e = bigger(r); if (!e) return null; const i = e.A.findIndex((p, j) => !same(p, e.B[j]) && (p[0] + e.B[j][0]) % 2 === 0 && (p[1] + e.B[j][1]) % 2 === 0); if (i < 0) return null; const M = [(e.A[i][0] + e.B[i][0]) / 2, (e.A[i][1] + e.B[i][1]) / 2]; if (same(M, e.C)) return null;
        return { q: `${AB5} Find the centre of enlargement.`, diagram: e.diagram, lines: [maybe(r, 'Look at a pair of matching vertices'), `${co(e.A[i])} goes to ${co(e.B[i])}`, ['The centre is halfway between them'], `Centre: ${co(M)}`], got: co(M), a: co(e.C),
          why: `The centre is where lines through **all** the matching vertices meet. It is not between A and B.`, fix: ['Draw lines through two pairs of matching vertices', `They meet at the centre: ${co(e.C)}`] };
      },
      'subtracted-lengths': (r) => {
        const e = bigger(r); if (!e || e.L - e.s === e.k) return null; const D = e.L - e.s;
        return { q: `${AB5} Find the scale factor.`, diagram: e.diagram, lines: [maybe(r, `One side of A is ${sq(e.s)} long`), [`Scale factor = ${e.L} − ${e.s}`], `${e.L} − ${e.s} = ${D}`, `Answer: ${D}`], got: String(D), a: String(e.k),
          why: 'This finds how much longer the side is. Divide to find how many **times** as long it is.', fix: [`Scale factor = ${e.L} ÷ ${e.s} = ${e.k}`, `Answer: ${e.k}`] };
      },
      'wrong-direction': (r) => {
        const e = bigger(r); if (!e) return null;
        return { q: 'Describe fully the transformation that maps shape **B onto A**.', diagram: e.diagram, lines: r.shuffle([`The centre is ${co(e.C)}`, [`The scale factor is ${e.k}`]]).concat(`Enlargement, scale factor ${e.k}, centre ${co(e.C)}`), got: `scale factor ${e.k}`, a: `scale factor ${raw(1, e.k)}`,
          why: `${e.k} takes you from A to B. From B to A the shape gets smaller, so the scale factor is a fraction.`, fix: [`A side of ${sq(e.L)} on B becomes ${sq(e.s)} on A`, `Enlargement, scale factor ${raw(1, e.k)}, centre ${co(e.C)}`] };
      },
    },
  });

  /* ---------- 7.13.06 Enlargement and area ---------- */
  const cm2 = (v) => n(v, { sep: v >= 10000 }) + ' cm^2';
  play('7.13.06', {
    quick: {
      'new-area': (r) => {
        const A = r.int(3, 12), k = r.int(2, 5), square = k === 2 || r.chance(0.4); if (square && A > 6) return null;
        return { q: `A shape has an area of ${A} cm^2. It is enlarged by scale factor ${k}.\nWhat is the area of the image?`, a: cm2(A * k * k),
          x: [['multiplied-by-k', cm2(A * k), `This multiplies by ${k}, which works for lengths. For area, multiply by ${k}^2.`], square ? ['squared-everything', cm2((A * k) ** 2), `This squares ${A * k}. Only the scale factor is squared, not the ${A}.`] : ['doubled-not-squared', cm2(A * 2 * k), `This uses ${k}^2 = ${2 * k}. But ${k}^2 means ${k} × ${k}, which is ${k * k}.`]],
          why: `The area is multiplied by ${k}^2 = ${k * k}. ${A} × ${k * k} = ${A * k * k}.` };
      },
      'new-perimeter': (r) => {
        const s = r.int(2, 5), t = r.int(s + 1, 8), P = 2 * (s + t), A = s * t, k = r.int(2, 5);
        const bad = r.shuffle([['used-area-rule', cm(P * k * k), `This multiplies by ${k}^2, which works for area. Perimeter is a length.`], ['added', cm(P + k), `This adds ${k}. Multiply by the scale factor.`], ['used-the-area', cm(A * k), `This is ${A} × ${k}, but ${A} is the area. Start with the perimeter.`]]).slice(0, 2);
        return { q: `A rectangle has an area of ${A} cm^2 and a perimeter of ${P} cm. It is enlarged by scale factor ${k}.\nWhat is the perimeter of the image?`, a: cm(P * k), x: bad, why: `Perimeter is a length, so multiply by ${k}: ${P} × ${k} = ${P * k}.` };
      },
      'scale-factor-and-area': (r) => {
        const back = r.chance(0.5), k = back ? r.pick([4, 6, 8]) : r.int(3, 8), A = r.int(2, 9); // going back, half of k^2 must be a whole number
        return back ? { q: `A shape with an area of ${A} cm^2 is enlarged. The image has an area of ${A * k * k} cm^2.\nWhat is the scale factor of the enlargement?`, a: String(k), x: [['forgot-square-root', String(k * k), `This is ${A * k * k} ÷ ${A}, how many times the **area** is. Take the square root.`], ['halved', n((k * k) / 2), `This halves ${k * k}. You need the number that **squares** to make ${k * k}.`]], why: `${A * k * k} ÷ ${A} = ${k * k}, and √${k * k} = ${k}.` }
          : { q: `The lengths of a shape are multiplied by ${k}.\nWhat is its area multiplied by?`, a: String(k * k), x: [['same-as-length', String(k), `The length **and** the width are both multiplied by ${k}, so the area grows more than that.`], ['doubled', String(2 * k), `This is ${k} + ${k}. Work out ${k} × ${k}.`]], why: `Area is multiplied by the square of the scale factor: ${k}^2 = ${k * k}.` };
      },
      'side-from-areas': (r) => {
        const A = r.int(6, 12), k = r.int(2, 5), s = r.int(2, 6), add1 = r.chance(0.5) || (s * k) % 2 === 1; if (k === 2 && !add1) return null;
        return { q: `A shape has an area of ${A} cm^2 and one side of ${s} cm. It is enlarged so that its area is ${A * k * k} cm^2.\nHow long is that side on the image?`, a: cm(s * k),
          x: [['used-area-factor', cm(s * k * k), `The **area** is ${k * k} times as big. The lengths are √${k * k} times as long.`], add1 ? ['added', cm(s + k), `This adds ${k}. Multiply by the scale factor.`] : ['halved', cm((s * k * k) / 2), `This uses half of ${k * k} as the scale factor. Find the square root of ${k * k}.`]],
          why: `${A * k * k} ÷ ${A} = ${k * k} and √${k * k} = ${k}. Then ${s} × ${k} = ${s * k}.` };
      },
      'how-many-fit': (r) => {
        const k = r.int(3, 5), [a, b] = r.pick([[2, 1], [1, 2], [3, 2], [3, 1], [2, 3]]);
        return { q: `Rectangle B is an enlargement of rectangle A by scale factor ${k}.\nHow many copies of A fit exactly inside B?`, a: String(k * k),
          x: [['one-row-only', String(k), `${k} copies fit along one side. There are ${k} rows of them.`], ['doubled', String(2 * k), `This is ${k} + ${k}. There are ${k} rows with ${k} in each row, so multiply.`]],
          diagram: { w: 70, h: 40, alt: `Rectangle A and a bigger rectangle B. Each side of B is ${k} times as long.`, draw: (d) => { const z = Math.min(36 / (k * b), 44 / (k * a)), w = a * z, h = b * z; d.poly([[4, 38], [4 + w, 38], [4 + w, 38 - h], [4, 38 - h]], { fill: FILL, w: 0.45 }); d.text('**A**', 4 + w / 2, 38 - h / 2, { size: 8.5 }); d.poly([[22, 38], [22 + k * w, 38], [22 + k * w, 38 - k * h], [22, 38 - k * h]], { fill: FILL2, w: 0.45 }); d.text('**B**', 22 + (k * w) / 2, 38 - (k * h) / 2, { size: 9 }); } },
          why: `${k} fit across and ${k} fit up, so ${k} × ${k} = ${k * k}.` };
      },
      'first-area': (r) => {
        const A = r.int(2, 12), k = r.int(2, 5), N = A * k * k, again = r.chance(0.4) || (A * k) % 2 === 1; if (k === 2 && !again) return null;
        return { q: `A shape is enlarged by scale factor ${k}. The image has an area of ${N} cm^2.\nWhat was the area of the first shape?`, a: cm2(A),
          x: [['divided-by-k', cm2(A * k), `This is ${N} ÷ ${k}. For area, divide by ${k}^2.`], again ? ['multiplied', cm2(N * k * k), `This multiplies by ${k}^2. The first shape is smaller, so divide.`] : ['doubled-not-squared', cm2(F.round(N / (2 * k), 2)), `This divides by ${2 * k}. But ${k}^2 means ${k} × ${k} = ${k * k}.`]],
          why: `The area was multiplied by ${k}^2 = ${k * k}. Go back: ${N} ÷ ${k * k} = ${A}.` };
      },
    },
    spot: {
      'multiplied-by-k': (r) => {
        const A = r.int(3, 15), k = r.int(2, 6);
        return { q: `A shape has an area of ${A} cm^2. It is enlarged by scale factor ${k}. Find the new area.`, lines: [`Every length is multiplied by ${k}`, maybe(r, 'Area is found by multiplying two lengths'), [`So the area is multiplied by ${k}`], `${A} × ${k} = ${A * k}`, `New area: ${cm2(A * k)}`], got: cm2(A * k), a: cm2(A * k * k),
          why: `The length **and** the width are multiplied by ${k}, so the area is multiplied by ${k}^2.`, fix: [`${k}^2 = ${k * k}`, `${A} × ${k * k} = ${A * k * k}`, `New area: ${cm2(A * k * k)}`] };
      },
      'doubled-not-squared': (r) => {
        const A = r.int(3, 12), k = r.int(3, 6);
        return { q: `A shape has an area of ${A} cm^2. It is enlarged by scale factor ${k}. Find the new area.`, lines: [`The area is multiplied by ${k}^2`, [`${k}^2 = ${2 * k}`], maybe(r, `So multiply ${A} by ${2 * k}`), `${A} × ${2 * k} = ${A * 2 * k}`, `New area: ${cm2(A * 2 * k)}`], got: cm2(A * 2 * k), a: cm2(A * k * k),
          why: `${k}^2 means ${k} × ${k}, not ${k} × 2.`, fix: [`${k}^2 = ${k} × ${k} = ${k * k}`, `${A} × ${k * k} = ${A * k * k}`, `New area: ${cm2(A * k * k)}`] };
      },
      'forgot-square-root': (r) => {
        const A = r.int(2, 9), k = r.int(2, 6), s = r.int(2, 8), N = A * k * k;
        return { q: `A shape with an area of ${A} cm^2 is enlarged. The new area is ${N} cm^2. One side was ${s} cm. How long is it now?`, lines: [maybe(r, 'Compare the two areas'), `${N} ÷ ${A} = ${k * k}`, [`Each side is ${k * k} times as long`], maybe(r, `${s} × ${k * k} = ${s * k * k}`), `Answer: ${cm(s * k * k)}`], got: cm(s * k * k), a: cm(s * k),
          why: `The **area** is ${k * k} times as big. Take the square root to find how many times as long the sides are.`, fix: [`√${k * k} = ${k}, so each side is ${k} times as long`, `${s} × ${k} = ${s * k}`, `Answer: ${cm(s * k)}`] };
      },
      'perimeter-squared': (r) => {
        const P = r.int(6, 15) * 2, k = r.int(2, 5);
        return { q: `A shape has a perimeter of ${P} cm. It is enlarged by scale factor ${k}. Find the new perimeter.`, lines: [maybe(r, `The scale factor is ${k}`), `${k}^2 = ${k * k}`, [`New perimeter = ${P} × ${k * k}`], `Answer: ${cm(P * k * k)}`], got: cm(P * k * k), a: cm(P * k),
          why: `Squaring the scale factor is for area. Perimeter is a length, so multiply by ${k}.`, fix: [`New perimeter = ${P} × ${k} = ${P * k}`, `Answer: ${cm(P * k)}`] };
      },
      'one-side-only': (r) => {
        const a = r.int(2, 5), b = r.int(a + 1, 8), k = r.int(2, 4), L = r.shuffle([`The ${a} cm side becomes ${a * k} cm`, [`The ${b} cm side stays ${b} cm`]]);
        return { q: `A ${a} cm by ${b} cm rectangle is enlarged by scale factor ${k}. Find the area of the image.`, lines: [...L, `Area: ${a * k} × ${b} = ${a * k * b}`, `Answer: ${cm2(a * k * b)}`], got: cm2(a * k * b), a: cm2(a * b * k * k),
          why: `**Every** side is multiplied by ${k}, not just one of them.`, fix: [`The ${b} cm side becomes ${b * k} cm`, `Area: ${a * k} × ${b * k} = ${a * b * k * k}`, `Answer: ${cm2(a * b * k * k)}`] };
      },
    },
  });

  /* ---------- 7.13.07 Translations and column vectors ---------- */
  const TBOX = { x0: -6, x1: 6, y0: -4, y1: 4 };
  const V = (p) => vec(p[0], p[1]);
  /** A slid by v to B, side by side with a gap between them; gap = the squares between the shapes */
  function slide(r) {
    const v = [r.nz(-9, 9), r.nz(-4, 4)], pr = placePair(r, TBOX, (p) => add(p, v), { ok: (A, B) => !overlap(A, B), shapes: ASYM, clear: plane(TBOX), clearB: true }); if (!pr) return null;
    const [a0, a1] = bbox(pr.A), gap = Math.abs(v[0]) - (a1 - a0); if (gap < 1 || Math.abs(v[0]) === Math.abs(v[1])) return null;
    return { v, gap: [Math.sign(v[0]) * gap, v[1]], A: pr.A, B: pr.B, diagram: onGrid(TBOX, `Grid with ${where('A', pr.A)}, and ${where('B', pr.B)}.`, (G, d) => { G.shape(d, pr.A, 'A'); G.shape(d, pr.B, 'B', FILL2); }) };
  }
  play('7.13.07', {
    quick: {
      'translate-a-point': (r) => {
        const p = [r.int(-5, 6), r.int(-5, 6)], v = [r.nz(-6, 6), r.nz(-6, 6)]; if (Math.abs(v[0]) === Math.abs(v[1])) return null;
        return { q: `The point ${co(p)} is translated by ${V(v)}.\nWhere does it go?`, a: co(add(p, v)),
          x: [['swapped-across-and-up', co([p[0] + v[1], p[1] + v[0]]), 'The top number means left or right. The bottom number means up or down.'], ['wrong-direction', co([p[0] - v[0], p[1] - v[1]]), `This goes the opposite way. ${V(v)} means ${mv(v[0], v[1])}.`]],
          why: `Go ${mv(v[0], v[1])}: ${n(p[0])} + ${F.b(v[0])} = ${n(p[0] + v[0])} and ${n(p[1])} + ${F.b(v[1])} = ${n(p[1] + v[1])}.` };
      },
      'vector-from-a-diagram': (r) => {
        const t = slide(r); if (!t) return null; const i = 0;
        return { q: 'Which column vector translates shape A onto shape B?', diagram: t.diagram, a: V(t.v),
          x: [['b-to-a', V([-t.v[0], -t.v[1]]), 'This takes B onto A. Start at A.'], ['counted-the-gap', V(t.gap), `The ${Math.abs(t.gap[0])} is the gap between the shapes. Count from a vertex of A to the **matching** vertex of B.`]],
          why: `${co(t.A[i])} goes to ${co(t.B[i])}. That is ${mv(t.v[0], t.v[1])}.` };
      },
      'words-to-vector': (r) => {
        const v = [r.nz(-9, 9), r.nz(-9, 9)]; if (Math.abs(v[0]) === Math.abs(v[1])) return null; const flipX = v[0] < 0 && (v[1] > 0 || r.chance(0.5)), w = v[0] > 0 && v[1] > 0 ? [v[0], -v[1]] : flipX ? [-v[0], v[1]] : [v[0], -v[1]];
        return { q: `A shape moves ${mv(v[0], v[1])}.\nWhich column vector shows this?`, a: V(v),
          x: [['top-and-bottom-swapped', V([v[1], v[0]]), 'Left or right goes at the top. Up or down goes at the bottom.'], ['wrong-sign', V(w), 'Check the signs. Right and up are positive. Left and down are negative.']],
          why: `${Math.abs(v[0])} ${v[0] > 0 ? 'right' : 'left'} is ${n(v[0])} at the top. ${Math.abs(v[1])} ${v[1] > 0 ? 'up' : 'down'} is ${n(v[1])} at the bottom.` };
      },
      'vector-to-words': (r) => {
        const v = [r.nz(-9, 9), r.nz(-9, 9)]; if (Math.abs(v[0]) === Math.abs(v[1])) return null;
        const swap = `${Math.abs(v[1])} ${v[1] > 0 ? 'right' : 'left'}, ${Math.abs(v[0])} ${v[0] > 0 ? 'up' : 'down'}`;
        return { q: `What does the column vector ${V(v)} tell you to do?`, a: mv(v[0], v[1]),
          x: [['top-and-bottom-swapped', swap, `The top number, ${n(v[0])}, is the move left or right.`], ['wrong-direction', mv(-v[0], -v[1]), 'This is the opposite way. Positive means right or up. Negative means left or down.']],
          why: `Top: ${n(v[0])} means ${Math.abs(v[0])} ${v[0] > 0 ? 'right' : 'left'}. Bottom: ${n(v[1])} means ${Math.abs(v[1])} ${v[1] > 0 ? 'up' : 'down'}.` };
      },
      'vector-back': (r) => {
        const v = [r.nz(-9, 9), r.nz(-9, 9)], top = r.chance(0.5); if (Math.abs(v[0]) === Math.abs(v[1])) return null;
        return { q: `The vector ${V(v)} translates shape A onto shape B.\nWhich vector translates B back onto A?`, a: V([-v[0], -v[1]]),
          x: [['one-sign-changed', V(top ? [-v[0], v[1]] : [v[0], -v[1]]), 'Only one sign has changed. Both moves must go the opposite way.'], ['swapped-numbers', V([v[1], v[0]]), 'This swaps the two numbers. Keep them in place and change both signs.']],
          why: `A to B is ${mv(v[0], v[1])}. B to A is ${mv(-v[0], -v[1])}.` };
      },
      'two-translations': (r) => {
        const u = [r.nz(-6, 6), r.nz(-6, 6)], v = [r.nz(-6, 6), r.nz(-6, 6)]; if ((u[0] + v[0] === 0 && u[1] + v[1] === 0) || same(u, v) || (u[0] + u[1] === 0 && v[0] + v[1] === 0)) return null; // one 0 in a vector is fine (the sheet has them), but not no move at all
        return { q: `A shape is translated by ${V(u)}, and then by ${V(v)}.\nWhich single vector does the same as both?`, a: V(add(u, v)),
          x: [['subtracted', V([u[0] - v[0], u[1] - v[1]]), 'This takes the second vector away. The second move comes **after** the first, so add them.'], ['added-within-vectors', V([u[0] + u[1], v[0] + v[1]]), 'This adds the two numbers inside each vector. Add the top numbers together, then the bottom numbers.']],
          why: `Top: ${n(u[0])} + ${F.b(v[0])} = ${n(u[0] + v[0])}. Bottom: ${n(u[1])} + ${F.b(v[1])} = ${n(u[1] + v[1])}.` };
      },
    },
    spot: {
      'top-as-up-and-down': (r) => {
        const p = [r.int(-3, 6), r.int(-3, 6)], v = [r.nz(-6, 6), r.nz(-6, 6)]; if (v[0] === v[1]) return null; const w = [p[0] + v[1], p[1] + v[0]], U = (x) => `${Math.abs(x)} ${x > 0 ? 'up' : 'down'}`, R = (x) => `${Math.abs(x)} ${x > 0 ? 'right' : 'left'}`;
        return { q: `Translate the point ${co(p)} by ${V(v)}.`, lines: [maybe(r, `Start at ${co(p)}`), [`${V(v)} means ${U(v[0])}, ${R(v[1])}`], `Go ${U(v[0])} and ${R(v[1])}`, `Image: ${co(w)}`], got: co(w), a: co(add(p, v)),
          why: 'The top number is the move left or right. The bottom number is the move up or down.', fix: [`${V(v)} means ${mv(v[0], v[1])}`, `Image: ${co(add(p, v))}`] };
      },
      'negative-numbers': (r) => {
        const x = r.chance(0.5), p = [r.int(1, 6), r.int(1, 6)], b = r.int(2, 9), g = r.int(1, 5), i = x ? 0 : 1, v = x ? [-b, g] : [g, -b]; if (p[i] >= b) return null; const bad = b - p[i], img = add(p, v), w = img.slice(); w[i] = bad;
        const good = `${x ? 'y' : 'x'}-coordinate: ${p[1 - i]} + ${g} = ${p[1 - i] + g}`, wrong = [`${x ? 'x' : 'y'}-coordinate: ${p[i]} − ${b} = ${bad}`];
        return { q: `Translate the point ${co(p)} by ${V(v)}.`, lines: [maybe(r, `Move ${mv(v[0], v[1])}`), ...(x ? [wrong, good] : [good, wrong]), `Image: ${co(w)}`], got: co(w), a: co(img),
          why: `This works out ${b} − ${p[i]}. But ${p[i]} − ${b} goes below zero.`, fix: [`${p[i]} − ${b} = ${n(img[i])}`, `Image: ${co(img)}`] };
      },
      'counted-the-gap': (r) => {
        const t = slide(r); if (!t) return null; const R = (x) => `${Math.abs(x)} ${x > 0 ? 'right' : 'left'}`, L = r.shuffle([`B is ${Math.abs(t.v[1])} ${t.v[1] > 0 ? 'higher' : 'lower'} than A`, [`The gap from A to B is ${Math.abs(t.gap[0])}, so A moves ${R(t.gap[0])}`]]);
        return { q: 'Write the column vector that translates shape A onto shape B.', diagram: t.diagram, lines: [...L, `Vector: ${V(t.gap)}`], got: V(t.gap), a: V(t.v),
          why: 'This counts the space between the shapes. Count from a vertex of A to the matching vertex of B.', fix: [`${co(t.A[0])} goes to ${co(t.B[0])}, which is ${mv(t.v[0], t.v[1])}`, `Vector: ${V(t.v)}`] };
      },
      'back-one-sign-unchanged': (r) => {
        const v = [r.nz(-8, 8), r.nz(-8, 8)], w = r.chance(0.5) ? [-v[0], v[1]] : [v[0], -v[1]];
        return { q: `The vector ${V(v)} translates shape A onto shape B. Write the vector that translates B onto A.`, lines: [maybe(r, 'Go the opposite way'), `A to B is ${mv(v[0], v[1])}`, [`B to A is ${mv(w[0], w[1])}`], `Vector: ${V(w)}`], got: V(w), a: V([-v[0], -v[1]]),
          why: 'Only one of the moves goes the opposite way. Both must change.', fix: [`B to A is ${mv(-v[0], -v[1])}`, `Vector: ${V([-v[0], -v[1]])}`] };
      },
      'moved-the-wrong-way': (r) => {
        const p = [r.int(4, 9), r.int(1, 5)], D = r.int(2, p[0] - 1), up = r.int(1, 5), q = [p[0] - D, p[1] + up];
        return { q: `A translation takes ${co(p)} to ${co(q)}. Write the column vector.`, lines: [maybe(r, `Across: ${p[0]} − ${q[0]} = ${D}`), [`From ${p[0]} to ${q[0]} is ${D} right`], `From ${p[1]} to ${q[1]} is ${up} up`, `Vector: ${vec(D, up)}`], got: vec(D, up), a: vec(-D, up),
          why: `The x-coordinate gets smaller, so the point moves left. The top number is negative.`, fix: [`From ${p[0]} to ${q[0]} is ${D} left`, `Vector: ${vec(-D, up)}`] };
      },
    },
  });

  /* ---------- 7.13.08 Reflections ---------- */
  const RBOX = { x0: 0, x1: 8, y0: 0, y1: 8 };
  const side = (A, m) => { // all points on one side of (or on) the mirror; not crossing it
    const v = A.map((p) => (m.t === 'x' ? p[0] - m.v : m.t === 'y' ? p[1] - m.v : p[1] - p[0]));
    return v.every((x) => x >= 0) || v.every((x) => x <= 0);
  };
  /** which side of the line, and how far: "3 left of x = 4" */
  const off = (p, m) => { const d = m.t === 'x' ? p[0] - m.v : p[1] - m.v; return { k: Math.abs(d), word: m.t === 'x' ? (d < 0 ? 'left of' : 'right of') : d < 0 ? 'below' : 'above', back: m.t === 'x' ? (d < 0 ? 'right' : 'left') : d < 0 ? 'up' : 'down' }; };
  const line = (r, lo, hi) => ({ t: r.pick(['x', 'y']), v: r.int(lo, hi) });
  const other = (m) => ({ t: m.t === 'x' ? 'y' : 'x', v: m.v });
  const AXIS = { x: 'x-axis', y: 'y-axis' };
  /** a shape and a mirror line on the grid, and one vertex to reflect */
  function mirrorQ(r, t) {
    const m = { t, v: r.int(3, 5) }, pr = placePair(r, RBOX, (p) => refl(p, m), { ok: (A) => side(A, m) }); if (!pr) return null; const p = pr.A.find((q) => q[t === 'x' ? 0 : 1] !== m.v && !same(refl(q, other(m)), q)); if (!p) return null;
    return { m, p, img: refl(p, m), diagram: onGrid(RBOX, `Grid with ${where('A', pr.A)}.`, (G, d) => G.shape(d, pr.A, 'A')) };
  }
  const reflectIn = (t) => (r) => {
    const v = mirrorQ(r, t); if (!v) return null; const o = off(v.p, v.m), on = t === 'x' ? [v.m.v, v.p[1]] : [v.p[0], v.m.v], name = mirrorName(v.m);
    return { q: `Shape A is reflected in the line ${name}.\nWhere does the vertex ${co(v.p)} go?`, diagram: v.diagram, a: co(v.img),
      x: [['wrong-mirror-line', co(refl(v.p, other(v.m))), `This is the reflection in ${mirrorName(other(v.m))}. The line ${name} is ${t === 'x' ? 'vertical' : 'horizontal'}.`], ['stopped-at-the-line', co(on), `This point is on the mirror line. Go the same distance again on the other side.`]],
      why: `${co(v.p)} is ${o.k} ${o.word} ${name}. Its image is ${o.k} on the other side.` };
  };
  const mirrorPic = (A, B, m) => mini(A, B, `Dashed line ${mirrorName(m)}. Shape A at ${coList(A)}. The other shape is at ${coList(B)}.`, (d, X, Y) => (m.t === 'x' ? d.line(X(m.v), Y(0), X(m.v), Y(6), { dash: true, w: 0.6 }) : d.line(X(0), Y(m.v), X(8), Y(m.v), { dash: true, w: 0.6 })), [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8].map((u) => (m.t === 'x' ? [m.v, u] : [u, m.v])));
  play('7.13.08', {
    quick: {
      'vertical-line': reflectIn('x'),
      'horizontal-line': reflectIn('y'),
      'in-y-equals-x': (r) => {
        const p = [r.nz(-7, 8), r.nz(-7, 8)], both = r.chance(0.5); if (Math.abs(p[0]) === Math.abs(p[1])) return null;
        return { q: `The point ${co(p)} is reflected in the line y = x.\nWhere does it go?`, a: co([p[1], p[0]]),
          x: [['changed-one-sign', co([-p[0], p[1]]), 'This is the reflection in the y-axis. For y = x, swap the coordinates.'], both ? ['changed-both-signs', co([-p[0], -p[1]]), 'This changes both signs. For y = x, swap the coordinates.'] : ['swapped-and-changed-signs', co([-p[1], -p[0]]), 'The coordinates are swapped, but the signs should not change.']],
          why: 'Reflecting in y = x swaps the two coordinates.' };
      },
      'in-an-axis': (r) => {
        const p = [r.nz(-8, 8), r.nz(-8, 8)], t = r.pick(['x', 'y']); if (Math.abs(p[0]) === Math.abs(p[1])) return null; const X = [p[0], -p[1]], Y = [-p[0], p[1]], [a, w] = t === 'x' ? [X, Y] : [Y, X], swap = r.chance(0.5);
        return { q: `The point ${co(p)} is reflected in the ${AXIS[t]}.\nWhere does it go?`, a: co(a),
          x: [['wrong-axis', co(w), `This is the reflection in the ${AXIS[t === 'x' ? 'y' : 'x']}. The ${AXIS[t]} is the ${t === 'x' ? 'horizontal' : 'vertical'} axis.`], swap ? ['swapped-coordinates', co([p[1], p[0]]), 'This swaps the coordinates, which is a reflection in y = x.'] : ['changed-both-signs', co([-p[0], -p[1]]), `This changes both signs. Only the ${t === 'x' ? 'y' : 'x'}-coordinate changes sign.`]],
          why: `The ${AXIS[t]} is ${t === 'x' ? 'horizontal, so the point moves up or down' : 'vertical, so the point moves left or right'}. Only its ${t === 'x' ? 'y' : 'x'}-coordinate changes sign.` };
      },
      'name-the-line': (r) => {
        const diag = r.chance(0.15), m = diag ? { t: 'yx' } : line(r, 1, 7), D = onGrid(RBOX, diag ? 'Grid with a dashed line through (0,\u00a00), (4,\u00a04) and (8,\u00a08).' : `Grid with a dashed line through ${m.t === 'x' ? `(${m.v},\u00a00) and (${m.v},\u00a08)` : `(0,\u00a0${m.v}) and (8,\u00a0${m.v})`}.`, (G, d) => drawMirror(G, d, m, RBOX));
        return { q: 'What is the equation of the dashed line?', diagram: D, a: mirrorName(m),
          x: diag ? [['vertical', 'x = 8', 'The line x = 8 is vertical. This line goes through (0,\u00a00), (1,\u00a01) and (2,\u00a02).'], ['horizontal', 'y = 8', 'The line y = 8 is horizontal. This line goes through (0,\u00a00), (1,\u00a01) and (2,\u00a02).']] : [['x-and-y-mixed-up', mirrorName(other(m)), `Read the coordinates of points on the line. Every point has ${m.t}-coordinate ${m.v}.`], ['diagonal', 'y = x', 'The line y = x is diagonal. It goes through (1,\u00a01), (2,\u00a02) and (3,\u00a03).']],
          why: diag ? 'At every point on the line, the x- and y-coordinates are equal.' : `Every point on the line has ${m.t}-coordinate ${m.v}.` };
      },
      'which-picture': (r) => {
        const t = r.pick(['x', 'y']), m = { t, v: t === 'x' ? r.int(3, 5) : 3 }, s = shape(r, [ASYM[0], ASYM[1], ASYM[2]]), [, w, , h] = bbox(s), A = shift(s, [r.int(0, 8 - w), r.int(0, 6 - h)]); if (!side(A, m)) return null;
        const B = A.map((p) => refl(p, m)), a = bbox(A), b = bbox(B), slid = shift(A, [b[0] - a[0], b[2] - a[2]]), turned = B.map((p) => (t === 'x' ? [p[0], b[2] + b[3] - p[1]] : [b[0] + b[1] - p[0], p[1]]));
        if (!inMini(B)) return null; const e = r.pick([-1, 1]), far = shift(B, t === 'x' ? [e, 0] : [0, e]), useFar = r.chance(0.5) && inMini(far) && side(far, m) && !overlap(A, far);
        return { q: 'Which picture shows shape A reflected in the dashed line?', a: 'Flipped, the same distance from the line',
          x: [['slid-not-flipped', 'Moved across, but not flipped', 'The shape has moved but it is not flipped. That is a translation.'], useFar ? ['wrong-distance', 'Flipped, but not the same distance from the line', 'It is flipped, but it is not the same distance from the line as A.'] : ['turned', 'Turned upside down as well', 'This shape has been turned through 180°. A reflection only flips it over the line.']],
          pics: [mirrorPic(A, B, m), mirrorPic(A, slid, m), mirrorPic(A, useFar ? far : turned, m)], why: 'Each vertex and its image are the same distance from the line, on opposite sides.' };
      },
    },
    spot: {
      'line-the-wrong-way': (r) => {
        const m = line(r, 2, 6), p = [r.int(0, 8), r.int(0, 8)], o = other(m), w = refl(p, o), a = refl(p, m); if (same(w, p) || same(a, p)) return null; const f = off(p, o), g = off(p, m);
        return { q: `Reflect the point ${co(p)} in the line ${mirrorName(m)}.`, lines: [maybe(r, `The mirror line is ${mirrorName(m)}`), [`${mirrorName(m)} is a ${m.t === 'x' ? 'horizontal' : 'vertical'} line`], `The point is ${f.k} ${f.word} it, so go ${f.k} past it`, `Image: ${co(w)}`], got: co(w), a: co(a),
          why: `Every point on ${mirrorName(m)} has ${m.t}-coordinate ${m.v}, so the line is ${m.t === 'x' ? 'vertical' : 'horizontal'}.`, fix: [`${co(p)} is ${g.k} ${g.word} ${mirrorName(m)}, so go ${g.k} past it`, `Image: ${co(a)}`] };
      },
      'stopped-at-the-line': (r) => {
        const m = line(r, 2, 6), p = [r.int(0, 8), r.int(0, 8)], a = refl(p, m); if (same(a, p)) return null; const g = off(p, m), w = m.t === 'x' ? [m.v, p[1]] : [p[0], m.v];
        return { q: `Reflect the point ${co(p)} in the line ${mirrorName(m)}.`, lines: [maybe(r, `${mirrorName(m)} is ${m.t === 'x' ? 'vertical' : 'horizontal'}`), `${co(p)} is ${g.k} ${g.word} the line`, [`So the image is ${g.k} ${g.back} from ${co(p)}`], `Image: ${co(w)}`], got: co(w), a: co(a),
          why: `This only reaches the mirror line. The image is ${g.k} past the **line**.`, fix: [`Go ${g.k} to the line and ${g.k} more: ${2 * g.k} ${g.back}`, `Image: ${co(a)}`] };
      },
      'y-equals-x-signs': (r) => {
        const p = [r.nz(-7, 8), r.nz(-7, 8)]; if (Math.abs(p[0]) === Math.abs(p[1])) return null; const w = [-p[0], -p[1]], a = [p[1], p[0]];
        return { q: `Reflect the point ${co(p)} in the line y = x.`, lines: [maybe(r, 'y = x is a diagonal line'), ['Reflecting in y = x changes the signs of both coordinates'], `${n(p[0])} becomes ${n(w[0])} and ${n(p[1])} becomes ${n(w[1])}`, `Image: ${co(w)}`], got: co(w), a: co(a),
          why: 'Changing both signs is a half turn about (0,\u00a00). Reflecting in y = x swaps the coordinates.', fix: [`Swap the coordinates of ${co(p)}`, `Image: ${co(a)}`] };
      },
      'wrong-axis': (r) => {
        const p = [r.nz(-8, 8), r.nz(-8, 8)], t = r.pick(['x', 'y']), X = [p[0], -p[1]], Y = [-p[0], p[1]], [a, w] = t === 'x' ? [X, Y] : [Y, X], i = t === 'x' ? 0 : 1;
        return { q: `Reflect the point ${co(p)} in the ${AXIS[t]}.`, lines: [[`In the ${AXIS[t]}, the ${t}-coordinate changes sign`], maybe(r, `So ${n(p[i])} becomes ${n(-p[i])}`), `Image: ${co(w)}`], got: co(w), a: co(a),
          why: `The ${AXIS[t]} is ${t === 'x' ? 'horizontal, so the point moves up or down' : 'vertical, so the point moves left or right'}. The ${t}-coordinate stays the same.`, fix: [`The ${t === 'x' ? 'y' : 'x'}-coordinate changes sign`, `Image: ${co(a)}`] };
      },
      'counting-past-zero': (r) => {
        const c = r.int(1, 4), k = r.int(1, 6), t = r.pick(['x', 'y']), u = r.int(1, 6), bad = Math.abs(k - c); if (bad === 0) return null; const P = (v) => (t === 'x' ? [v, u] : [u, v]), D = c + k, sg = (v) => (t === 'x' ? 'right' : 'up'), p = P(-k), w = P(c + bad), a = P(c + D), m = `${t} = ${c}`;
        return { q: `Reflect the point ${co(p)} in the line ${m}.`, lines: [maybe(r, `The ${t === 'x' ? 'y' : 'x'}-coordinate stays the same`), [`From ${n(-k)} to ${c} is ${sq(bad)}`], `Go ${bad} more past the line: ${c} + ${bad} = ${c + bad}`, `Image: ${co(w)}`], got: co(w), a: co(a),
          why: `From ${n(-k)} to 0 is ${k}, and from 0 to ${c} is ${c} more.`, fix: [`From ${n(-k)} to ${c} is ${sq(D)}`, `Go ${D} more past the line: ${c} + ${D} = ${c + D}`, `Image: ${co(a)}`] };
      },
    },
  });

  /* ---------- 7.13.09 Describing a reflection ---------- */
  const twoShapes = (box, pr) => onGrid(box, `Grid with ${where('A', pr.A)}, and ${where('B', pr.B)}.`, (G, d) => { G.shape(d, pr.A, 'A'); G.shape(d, pr.B, 'B', FILL2); });
  play('7.13.09', {
    quick: {
      'mirror-line-from-a-diagram': (r) => {
        const m = line(r, 2, 6), apart = r.chance(0.8), pr = placePair(r, RBOX, (p) => refl(p, m), { ok: (A, B) => side(A, m) && !overlap(A, B) && (!apart || A.every((p) => p[m.t === 'x' ? 0 : 1] !== m.v)), shapes: ASYM }); if (!pr) return null;
        const b = bbox(pr.A), i = m.t === 'x' ? 0 : 2, edges = [b[i], b[i + 1]].filter((v) => v !== m.v), e = edges.sort((x, y) => Math.abs(x - m.v) - Math.abs(y - m.v))[0];
        return { q: 'Shape A is reflected to give shape B.\nWhat is the equation of the mirror line?', diagram: twoShapes(RBOX, pr), a: mirrorName(m),
          x: [['x-and-y-mixed-up', mirrorName(other(m)), `The line ${mirrorName(other(m))} is ${m.t === 'x' ? 'horizontal' : 'vertical'}. This mirror line is ${m.t === 'x' ? 'vertical' : 'horizontal'}.`], ['edge-of-a', `${m.t} = ${e}`, `This line goes along the edge of A. The mirror line is halfway between A and B.`]],
          why: `The line ${mirrorName(m)} is halfway between each vertex of A and its image.` };
      },
      'halfway-between-points': (r) => {
        const t = r.pick(['x', 'y']), a = r.int(-4, 7), b = r.int(-4, 9), s = r.int(1, 9), M = (a + b) / 2, H = Math.abs(b - a) / 2, P = (v) => (t === 'x' ? [v, s] : [s, v]), o = t === 'x' ? 'y' : 'x'; if (a === b || M % 1 || M === H || M === s) return null;
        return { q: `A reflection takes ${co(P(a))} to ${co(P(b))}.\nWhat is the mirror line?`, a: `${t} = ${n(M)}`,
          x: [['half-the-distance', `${t} = ${n(H)}`, `This is half the distance between the points. Find the number halfway between ${n(a)} and ${n(b)}.`], ['used-shared-coordinate', `${o} = ${s}`, `Both points are on the line ${o} = ${s}. The mirror line crosses it halfway between them.`]],
          why: `Halfway between ${n(a)} and ${n(b)} is (${n(a)} + ${F.b(b)}) ÷ 2 = ${n(M)}.` };
      },
      'coordinates-swapped': (r) => {
        const p = [r.int(-6, 8), r.int(-6, 8)], q = [r.int(-6, 8), r.int(-6, 8)], t = r.pick(['x', 'y']), i = t === 'x' ? 0 : 1, o = t === 'x' ? 'y' : 'x', swap = r.chance(0.55);
        if (p[0] === p[1] || q[0] === q[1] || p[0] + p[1] === q[0] + q[1] || same(p, q) || [p, q].some((v) => v[0] === -v[1])) return null;
        if (swap) { // (a, b) → (b, a): the line y = x
          const c = (p[0] + p[1]) / 2; if (c % 1 || c === 0) return null;
          return { q: `A reflection takes ${co(p)} to ${co([p[1], p[0]])} and ${co(q)} to ${co([q[1], q[0]])}.\nWhat is the mirror line?`, a: 'y = x',
            x: [['halfway-only', `${t} = ${n(c)}`, `${n(c)} is halfway between ${n(p[0])} and ${n(p[1])}, but both coordinates change. The mirror line is diagonal.`], ['axis', `The ${AXIS[t]}`, 'Reflecting in an axis changes a sign. Here the coordinates are swapped.']],
            why: 'The coordinates of each point have swapped, so the mirror line is y = x.' };
        }
        // one coordinate changes and the other stays: a vertical or horizontal line (the image of p uses p's own two numbers where it can)
        const c = (p[0] + p[1]) / 2, f = (v) => { const w = v.slice(); w[i] = 2 * c - v[i]; return w; }; if (c % 1 || c === 0 || q[i] === c) return null;
        return { q: `A reflection takes ${co(p)} to ${co(f(p))} and ${co(q)} to ${co(f(q))}.\nWhat is the mirror line?`, a: `${t} = ${n(c)}`,
          x: [['y-equals-x', 'y = x', `Reflecting in y = x swaps the coordinates. Here only the ${t}-coordinate changes.`], ['axis', `The ${AXIS[o]}`, `The ${AXIS[o]} is the line ${t} = 0. Halfway between ${n(p[i])} and ${n(f(p)[i])} is ${n(c)}, not 0.`]],
          why: `The ${o}-coordinates stay the same. Halfway between ${n(p[i])} and ${n(f(p)[i])} is ${n(c)}, so the mirror line is ${t} = ${n(c)}.` };
      },
      'which-axis': (r) => {
        const p = [r.nz(-7, 7), r.nz(-7, 7)], q = [r.nz(-7, 7), r.nz(-7, 7)], t = r.pick(['x', 'y']), f = (v) => (t === 'x' ? [v[0], -v[1]] : [-v[0], v[1]]), o = t === 'x' ? 'y' : 'x'; if (same(p, q) || same(f(p), q) || Math.abs(p[0]) === Math.abs(p[1])) return null;
        return { q: `A reflection takes ${co(p)} to ${co(f(p))} and ${co(q)} to ${co(f(q))}.\nWhat is the mirror line?`, a: `The ${AXIS[t]}`,
          x: [['wrong-axis', `The ${AXIS[o]}`, `Reflecting in the ${AXIS[o]} changes the sign of the ${t}-coordinate. Here the ${o}-coordinate changes.`], ['y-equals-x', 'The line y = x', 'Reflecting in y = x swaps the coordinates. Here only one sign changes.']],
          why: `The ${t}-coordinates stay the same and the ${o}-coordinates change sign, so the mirror line is the ${AXIS[t]}.` };
      },
      'name-the-transformation': (r) => {
        const kind = r.pick(['ref', 'ref', 'tra', 'rot']), m = line(r, 2, 6), c = [r.int(3, 5), r.int(3, 5)], v = [r.nz(-5, 5), r.int(-4, 4)], tn = r.pick(['cw', 'acw', 'half']), f = kind === 'ref' ? (p) => refl(p, m) : kind === 'tra' ? (p) => add(p, v) : (p) => rot(p, c, tn);
        const pr = placePair(r, RBOX, f, { ok: (A, B) => !overlap(A, B), shapes: ASYM }); if (!pr) return null;
        const W = { ref: ['chose-reflection', 'Reflection', kind === 'tra' ? 'B has not been flipped. It faces the same way as A.' : 'B has not been flipped. If you turn A, it fits exactly on B.'], tra: ['chose-translation', 'Translation', kind === 'ref' ? 'A translation only slides the shape. B has been flipped over.' : 'A translation only slides the shape. B has been turned.'], rot: ['chose-rotation', 'Rotation', kind === 'ref' ? 'However you turn A, it will not fit on B. It must be flipped.' : 'B has not been turned. It faces the same way as A.'] };
        return { q: 'Which single transformation maps shape A onto shape B?', diagram: twoShapes(RBOX, pr), a: W[kind][1], x: Object.keys(W).filter((k) => k !== kind).map((k) => W[k]),
          why: kind === 'ref' ? `B is flipped. The mirror line is ${mirrorName(m)}.` : kind === 'tra' ? `Every vertex moves the same way: ${mv(v[0], v[1])}.` : `B is turned ${ROTNAME[tn]} about ${co(c)}.` };
      },
    },
    spot: {
      'x-and-y-mixed-up': (r) => {
        const t = r.pick(['x', 'y']), o = t === 'x' ? 'y' : 'x', a = r.int(0, 8), b = r.int(0, 8), s = r.int(0, 8), M = (a + b) / 2; if (a === b || M % 1) return null; const P = (v) => (t === 'x' ? [v, s] : [s, v]);
        return { q: `A reflection takes ${co(P(a))} to ${co(P(b))}. Find the mirror line.`, lines: [maybe(r, `The ${o}-coordinate stays the same`), `Halfway between ${a} and ${b} is ${M}`, [`The points are ${t === 'x' ? 'side by side, so the mirror line is horizontal' : 'above each other, so the mirror line is vertical'}`], `Mirror line: ${o} = ${M}`], got: `${o} = ${M}`, a: `${t} = ${M}`,
          why: `The mirror line crosses at right angles to the line joining the points.`, fix: [`The mirror line is ${t === 'x' ? 'vertical' : 'horizontal'}`, `Mirror line: ${t} = ${M}`] };
      },
      'half-the-distance': (r) => {
        const t = r.pick(['x', 'y']), a = r.int(1, 7), b = r.int(a + 1, 12), s = r.int(0, 8), H = (b - a) / 2, M = (a + b) / 2; if (H % 1) return null; const P = (v) => (t === 'x' ? [v, s] : [s, v]);
        return { q: `A reflection takes ${co(P(a))} to ${co(P(b))}. Find the mirror line.`, lines: [`${b} − ${a} = ${b - a}`, maybe(r, `${b - a} ÷ 2 = ${H}`), [`So the halfway point is at ${t} = ${H}`], `Mirror line: ${t} = ${H}`], got: `${t} = ${H}`, a: `${t} = ${M}`,
          why: `${H} is the distance from each point to the line. Count it on from ${a}.`, fix: [`${a} + ${H} = ${M}`, `Mirror line: ${t} = ${M}`] };
      },
      'wrong-axis': (r) => {
        const p = [r.nz(-7, 7), r.nz(-7, 7)], t = r.pick(['x', 'y']), o = t === 'x' ? 'y' : 'x', f = t === 'x' ? [p[0], -p[1]] : [-p[0], p[1]];
        return { q: `A reflection takes ${co(p)} to ${co(f)}. Name the mirror line.`, lines: [`The ${o}-coordinate changes sign`, maybe(r, `The ${t}-coordinate stays the same`), [`This happens when you reflect in the ${AXIS[o]}`], `Mirror line: the ${AXIS[o]}`], got: `the ${AXIS[o]}`, a: `the ${AXIS[t]}`,
          why: `The point moves ${t === 'x' ? 'up or down, so it crosses the horizontal axis' : 'left or right, so it crosses the vertical axis'}.`, fix: [`Reflecting in the ${AXIS[t]} changes the sign of the ${o}-coordinate`, `Mirror line: the ${AXIS[t]}`] };
      },
      'called-it-a-translation': (r) => {
        const p = [r.int(0, 5), r.int(1, 8)], q = [r.int(0, 8), r.int(0, 8)]; if (p[0] >= p[1] || q[0] === q[1] || p[1] - p[0] === q[1] - q[0]) return null; const D = p[1] - p[0], s = (v) => [v[1], v[0]];
        return { q: `A transformation takes ${co(p)} to ${co(s(p))} and ${co(q)} to ${co(s(q))}. Describe it fully.`, lines: [`${co(p)} moves ${mv(D, -D)}`, [`${co(q)} also moves ${mv(D, -D)}`], maybe(r, 'So the shape slides'), `Answer: Translation by ${vec(D, -D)}`], got: `Translation by ${vec(D, -D)}`, a: 'Reflection in the line y = x',
          why: `${co(q)} moves ${mv(q[1] - q[0], q[0] - q[1])}, which is a different move. So it is not a translation.`, fix: ['The coordinates of both points swap', 'Answer: Reflection in the line y = x'] };
      },
      'ignored-the-minus': (r) => {
        const t = r.pick(['x', 'y']), a = r.int(1, 6), b = r.int(1, 9), s = r.int(1, 8), W = (a + b) / 2, M = (b - a) / 2; if (W % 1) return null; const P = (v) => (t === 'x' ? [v, s] : [s, v]);
        return { q: `A reflection takes ${co(P(-a))} to ${co(P(b))}. Find the mirror line.`, lines: [maybe(r, `Find the number halfway between ${n(-a)} and ${b}`), [`${n(-a)} + ${b} = ${a + b}`], `${a + b} ÷ 2 = ${W}`, `Mirror line: ${t} = ${W}`], got: `${t} = ${W}`, a: `${t} = ${n(M)}`,
          why: `The minus sign was left out. ${n(-a)} + ${b} is the same as ${b} − ${a}.`, fix: [`${n(-a)} + ${b} = ${n(b - a)}`, `${n(b - a)} ÷ 2 = ${n(M)}`, `Mirror line: ${t} = ${n(M)}`] };
      },
    },
  });

  /* ---------- 7.13.10 Rotations ---------- */
  const QBOX = { x0: -4, x1: 4, y0: -4, y1: 4 };
  const O = [0, 0], REV = { cw: 'acw', acw: 'cw' };
  /** a shape and a centre that is not (0, 0), with one vertex p that is across and up from the centre */
  function turnQ(r, kinds) {
    const kind = r.pick(kinds), c = [r.nz(-2, 2), r.int(-2, 2)], pr = placePair(r, QBOX, (p) => rot(p, c, kind), { ok: (A, B) => !overlap(A, B), clear: plane(QBOX) }); if (!pr) return null;
    const p = pr.A.find((q) => q[0] !== c[0] && q[1] !== c[1] && Math.abs(q[0] - c[0]) !== Math.abs(q[1] - c[1])); if (!p) return null; const img = rot(p, c, kind);
    return { kind, c, p, img, o: [p[0] - c[0], p[1] - c[1]], i: [img[0] - c[0], img[1] - c[1]], name: ROTNAME[kind], diagram: onGrid(QBOX, `Grid with ${where('A', pr.A)} and a dot at ${co(c)}.`, (G, d) => { G.shape(d, pr.A, 'A'); G.dot(d, c); }) };
  }
  const uneven = (r, k) => { const p = [r.nz(-k, k), r.nz(-k, k)]; return Math.abs(p[0]) === Math.abs(p[1]) ? null : p; };
  const Q10 = (v) => `Shape A is rotated ${v.name} about ${co(v.c)}. Find the image of the vertex ${co(v.p)}.`;
  play('7.13.10', {
    quick: {
      'quarter-turn-about-origin': (r) => {
        const p = uneven(r, 8), k = r.pick(['cw', 'acw']), half = r.chance(0.5); if (!p) return null; const a = rot(p, O, k);
        return { q: `The point ${co(p)} is rotated ${ROTNAME[k]} about (0,\u00a00).\nWhere does it go?`, a: co(a),
          x: [['wrong-direction', co(rot(p, O, REV[k])), `This is a turn of ${ROTNAME[REV[k]]}.`], half ? ['half-turn', co([-p[0], -p[1]]), 'This is a turn of 180°, not 90°.'] : ['swapped-only', co([p[1], p[0]]), 'This only swaps the coordinates, which is a reflection in y = x.']],
          why: `${co(p)} is ${mv(p[0], p[1])} from (0,\u00a00). After the turn it is ${mv(a[0], a[1])}.` };
      },
      'half-turn-about-origin': (r) => {
        const p = uneven(r, 9), x = r.chance(0.5); if (!p) return null;
        return { q: `The point ${co(p)} is rotated 180° about (0,\u00a00).\nWhere does it go?`, a: co([-p[0], -p[1]]),
          x: [['one-sign-changed', co(x ? [-p[0], p[1]] : [p[0], -p[1]]), 'Only one sign has changed. That is a reflection in an axis.'], ['swapped-coordinates', co([p[1], p[0]]), 'This swaps the coordinates. A half turn keeps them in order and changes both signs.']],
          why: `A half turn sends ${mv(p[0], p[1])} to ${mv(-p[0], -p[1])}. Both signs change.` };
      },
      'about-another-centre': (r) => {
        const v = turnQ(r, ['cw', 'acw']); if (!v) return null; const w = rot(v.p, O, v.kind); if (same(w, v.img)) return null;
        return { q: `Shape A is rotated ${v.name} about ${co(v.c)}.\nWhere does the vertex ${co(v.p)} go?`, diagram: v.diagram, a: co(v.img),
          x: [['wrong-direction', co(rot(v.p, v.c, REV[v.kind])), `This is a turn of ${ROTNAME[REV[v.kind]]}.`], ['turned-about-origin', co(w), `This turns about (0,\u00a00). The centre is ${co(v.c)}.`]],
          why: `${co(v.p)} is ${mv(v.o[0], v.o[1])} from the centre. After the turn it is ${mv(v.i[0], v.i[1])} from the centre.` };
      },
      'same-as': (r) => {
        const a = r.pick([90, 270, 90, 270, 60, 120, 150, 200, 210, 240, 250, 300, 310, 330]), d = r.pick(['clockwise', 'anticlockwise']), e = d === 'clockwise' ? 'anticlockwise' : 'clockwise';
        return { q: `Which turn gives the same result as ${a}° ${d}?`, a: `${360 - a}° ${e}`,
          x: [['same-direction', `${360 - a}° ${d}`, `The angle is right, but the direction must change as well.`], ['same-angle', `${a}° ${e}`, `${a}° the other way ends in a different place. The two angles must add up to 360°.`]],
          why: `A full turn is 360°, and 360 − ${a} = ${360 - a}. So turn ${360 - a}° the other way.` };
      },
      'turn-the-move': (r) => {
        const o = uneven(r, 6), k = r.pick(['cw', 'acw']); if (!o) return null; const a = rot(o, O, k), w = rot(o, O, REV[k]), h = [-o[0], -o[1]], no = r.chance(0.5);
        return { q: `A vertex is ${mv(o[0], o[1])} from the centre of rotation. The shape is turned ${ROTNAME[k]}.\nWhere is the image of the vertex, counting from the centre?`, a: mv(a[0], a[1]),
          x: [['wrong-direction', mv(w[0], w[1]), `This is a turn of ${ROTNAME[REV[k]]}.`], no ? ['half-turn', mv(h[0], h[1]), 'Both directions are reversed, which is a turn of 180°.'] : ['one-direction-changed', mv(o[0], -o[1]), 'This flips the vertex over. In a quarter turn, a move across becomes a move up or down.']],
          why: `Turned ${ROTNAME[k]}, ${mv(o[0], 0)} becomes ${mv(...rot([o[0], 0], O, k))} and ${mv(0, o[1])} becomes ${mv(...rot([0, o[1]], O, k))}.` };
      },
      'which-picture': (r) => {
        const k = r.pick(['cw', 'acw']), c = [r.int(3, 5), r.int(2, 4)], s = shape(r, [ASYM[0], ASYM[1], ASYM[2]]), A = shift(s, [r.int(0, 6), r.int(0, 4)]), T = { cw: 0, acw: 0, half: 0 }; Object.keys(T).forEach((t) => { T[t] = A.map((p) => rot(p, c, t)); });
        if ([A, T.cw, T.acw, T.half].some((P) => !inMini(P)) || [T.cw, T.acw, T.half].some((P) => overlap(A, P)) || A.some((p) => Math.abs(p[0] - c[0]) + Math.abs(p[1] - c[1]) > 5)) return null;
        const pic = (P) => mini(A, P, `Dot at ${co(c)}. Shape A at ${coList(A)}. The other shape is at ${coList(P)}.`, (d, X, Y) => d.circle(X(c[0]), Y(c[1]), 0.9, { fill: [20, 24, 33] }), [c]);
        return { q: `Which picture shows shape A turned ${ROTNAME[k]} about the dot?`, a: `Turned ${ROTNAME[k]}`,
          x: [['wrong-direction', `Turned ${ROTNAME[REV[k]]}`, `This turn is ${k === 'cw' ? 'anticlockwise' : 'clockwise'}. Clockwise is the way the hands of a clock move.`], ['half-turn', 'Turned 180°', 'This is a half turn, 180°. A turn of 90° is a quarter turn.']],
          pics: [pic(T[k]), pic(T[REV[k]]), pic(T.half)], why: 'Trace the shape, hold the paper still at the dot, and make a quarter turn.' };
      },
    },
    spot: {
      'wrong-direction': (r) => {
        const v = turnQ(r, ['cw', 'acw']); if (!v) return null; const w = rot(v.p, v.c, REV[v.kind]), m = mv(w[0] - v.c[0], w[1] - v.c[1]);
        return { q: Q10(v), diagram: v.diagram, lines: [maybe(r, `Count from the centre ${co(v.c)}`), `${co(v.p)} is ${mv(v.o[0], v.o[1])} from the centre`, [`Turning ${v.name} gives ${m}`], `Image: ${co(w)}`], got: co(w), a: co(v.img),
          why: `This is a turn of ${ROTNAME[REV[v.kind]]}, the wrong direction.`, fix: [`Turning ${v.name} gives ${mv(v.i[0], v.i[1])}`, `Image: ${co(v.img)}`] };
      },
      'used-the-origin': (r) => {
        const v = turnQ(r, ['half']); if (!v) return null; const w = [-v.p[0], -v.p[1]]; if (v.p[0] === 0 || v.p[1] === 0) return null;
        return { q: Q10(v), diagram: v.diagram, lines: [maybe(r, '180° is a half turn'), [`For 180° about ${co(v.c)}, change the sign of each coordinate`], `${n(v.p[0])} becomes ${n(w[0])} and ${n(v.p[1])} becomes ${n(w[1])}`, `Image: ${co(w)}`], got: co(w), a: co(v.img),
          why: `Changing the signs only works when the centre is (0,\u00a00).`, fix: [`${co(v.p)} is ${mv(v.o[0], v.o[1])} from the centre`, `A half turn gives ${mv(v.i[0], v.i[1])} from ${co(v.c)}`, `Image: ${co(v.img)}`] };
      },
      'counted-from-the-point': (r) => {
        const v = turnQ(r, ['cw', 'acw']); if (!v) return null; const w = add(v.p, v.i), m = mv(v.i[0], v.i[1]);
        return { q: Q10(v), diagram: v.diagram, lines: [`${co(v.p)} is ${mv(v.o[0], v.o[1])} from the centre`, maybe(r, `Turning ${v.name} gives ${m}`), [`So the image is ${m} from ${co(v.p)}`], `Image: ${co(w)}`], got: co(w), a: co(v.img),
          why: `The move is measured from the centre ${co(v.c)}, not from the vertex.`, fix: [`Go ${m} from ${co(v.c)}`, `Image: ${co(v.img)}`] };
      },
      'one-sign-changed': (r) => {
        const p = uneven(r, 9), x = r.chance(0.5); if (!p) return null; const w = x ? [-p[0], p[1]] : [p[0], -p[1]];
        return { q: `Rotate the point ${co(p)} by 180° about (0,\u00a00).`, lines: r.shuffle([`The ${x ? 'x' : 'y'}-coordinate changes from ${n(p[x ? 0 : 1])} to ${n(-p[x ? 0 : 1])}`, [`The ${x ? 'y' : 'x'}-coordinate stays as ${n(p[x ? 1 : 0])}`]]).concat(`Image: ${co(w)}`), got: co(w), a: co([-p[0], -p[1]]),
          why: 'Changing one sign is a reflection. A half turn about (0,\u00a00) changes both signs.', fix: [`The ${x ? 'y' : 'x'}-coordinate changes from ${n(p[x ? 1 : 0])} to ${n(-p[x ? 1 : 0])}`, `Image: ${co([-p[0], -p[1]])}`] };
      },
      'three-quarter-turn': (r) => {
        const p = uneven(r, 7), k = r.pick(['cw', 'acw']); if (!p) return null; const d = k === 'cw' ? 'clockwise' : 'anticlockwise', e = k === 'cw' ? 'anticlockwise' : 'clockwise', w = rot(p, O, k), a = rot(p, O, REV[k]);
        return { q: `Rotate the point ${co(p)} by 270° ${d} about (0,\u00a00).`, lines: [maybe(r, 'A full turn is 360°'), [`270° ${d} is the same as 90° ${d}`], `${mv(p[0], p[1])} turns to ${mv(w[0], w[1])}`, `Image: ${co(w)}`], got: co(w), a: co(a),
          why: `360 − 270 = 90, so turn 90° the **other** way.`, fix: [`270° ${d} is the same as 90° ${e}`, `${mv(p[0], p[1])} turns to ${mv(a[0], a[1])}`, `Image: ${co(a)}`] };
      },
    },
  });

  /* ---------- 7.13.11 Describing a rotation ---------- */
  function turned(r, kinds, c0) {
    const kind = r.pick(kinds), c = c0 || [r.nz(-2, 2), r.int(-2, 2)], pr = placePair(r, QBOX, (p) => rot(p, c, kind), { ok: (A, B) => !overlap(A, B), shapes: ASYM, clear: plane(QBOX), clearB: true }); if (!pr) return null;
    return { kind, c, A: pr.A, B: pr.B, diagram: twoShapes(QBOX, pr) };
  }
  const about = (k, c) => `Rotation ${ROTNAME[k]} about ${co(c)}`;
  /** a point and its image after a half turn about c */
  const halfTurn = (r) => { const c = [r.int(-3, 5), r.int(-3, 5)], o = [r.nz(-5, 5), r.nz(-5, 5)]; return { c, p: add(c, o), q: [c[0] - o[0], c[1] - o[1]], o }; };
  play('7.13.11', {
    quick: {
      'angle-and-direction': (r) => {
        const v = turned(r, ['cw', 'acw', 'half'], r.pick([[0, 0], [1, 0], [0, 1], [-1, 0], [1, 1], [-1, 1], [0, -1]])); if (!v) return null;
        const bad = { cw: ['turned-clockwise', '90° clockwise', 'Follow one side of A. It does not turn 90° in the same way as the hands of a clock.'], acw: ['turned-anticlockwise', '90° anticlockwise', 'Follow one side of A. It does not turn 90° in the opposite way to the hands of a clock.'], half: ['half-turn', '180°', 'After 180° each side would point the opposite way. Here the sides have made a quarter turn.'] };
        return { q: `Shape A is rotated about ${co(v.c)} to give shape B.\nWhat is the angle of rotation?`, diagram: v.diagram, a: ROTNAME[v.kind], x: Object.keys(bad).filter((k) => k !== v.kind).map((k) => bad[k]),
          why: `${co(v.A[0])} goes to ${co(v.B[0])}. ${v.kind === 'half' ? 'Each side of B points the opposite way to the matching side of A.' : `Each side makes a quarter turn ${v.kind === 'cw' ? 'clockwise' : 'anticlockwise'}.`}` };
      },
      'find-the-centre': (r) => {
        const v = turned(r, ['cw', 'acw', 'half'], r.chance(0.25) ? [0, 0] : null); if (!v) return null; const i = r.int(0, v.A.length - 1), M = [(v.A[i][0] + v.B[i][0]) / 2, (v.A[i][1] + v.B[i][1]) / 2], c = r.pick(v.A), b = r.pick(v.B);
        const bad = r.shuffle([['assumed-origin', O, 'The centre is not always (0,\u00a00). Test it with tracing paper.'], v.kind !== 'half' && M[0] % 1 === 0 && M[1] % 1 === 0 ? ['halfway', M, `This is halfway between ${co(v.A[i])} and ${co(v.B[i])}. Halfway only works for a turn of 180°.`] : null, ['vertex-of-a', c, `This is a vertex of A. It moves to ${co(v.B[v.A.indexOf(c)])}, and the centre does not move.`], ['vertex-of-b', b, `This is a vertex of B. It is the image of ${co(v.A[v.B.indexOf(b)])}, and the centre does not move.`]].filter((x) => x && !same(x[1], v.c)));
        if (bad.length < 2 || same(bad[0][1], bad[1][1])) return null;
        return { q: `Shape A is rotated ${ROTNAME[v.kind]} to give shape B.\nWhat is the centre of rotation?`, diagram: v.diagram, a: co(v.c),
          x: bad.slice(0, 2).map(([tag, pt, fb]) => [tag, co(pt), fb]),
          why: `${v.kind === 'half' ? `The centre is halfway between each vertex and its image` : `When you turn A about ${co(v.c)}, it fits exactly on B`}. For example, ${co(v.A[0])} goes to ${co(v.B[0])}.` };
      },
      'what-is-missing': (r) => {
        const c = [r.int(-5, 5), r.int(-5, 5)], d = r.pick(['clockwise', 'anticlockwise']), nm = r.name(), k = r.pick(['centre', 'direction', 'angle']);
        const said = { centre: `Rotation 90° ${d}`, direction: `Rotation 90° about ${co(c)}`, angle: `Rotation ${d} about ${co(c)}` }[k];
        const X = { centre: ['centre-is-given', 'The centre', `The centre is given: ${co(c)}.`], direction: ['direction-is-given', 'The direction', `The direction is given: ${d}.`], angle: ['angle-is-given', 'The angle', 'The angle is given: 90°.'] };
        return { q: `${nm} describes a transformation: “${said}”.\nWhat is missing?`, a: X[k][1], x: Object.keys(X).filter((t) => t !== k).map((t) => X[t]), why: 'To describe a turn of 90°, give the angle, the direction and the centre.' };
      },
      'from-coordinates': (r) => {
        const p = uneven(r, 7), q = uneven(r, 7), ax = r.pick(['x', 'y']), k = r.pick(['half', 'half', 'cw', 'acw']); if (!p || !q || same(p, q) || same(p, [-q[0], -q[1]])) return null;
        const f = (v) => rot(v, O, k), other = r.pick(['cw', 'acw']), dir = (t) => (t === 'cw' ? 'clockwise' : 'anticlockwise');
        return { q: `A transformation takes ${co(p)} to ${co(f(p))} and ${co(q)} to ${co(f(q))}.\nWhat is the transformation?`, a: about(k, O),
          x: k === 'half' ? [['reflection-in-axis', `Reflection in the ${AXIS[ax]}`, `Reflecting in the ${AXIS[ax]} changes only one sign. Here both signs change.`], ['quarter-turn', about(other, O), `A quarter turn would take ${co(p)} to ${co(rot(p, O, other))}. Here the two numbers stay in the same order.`]]
            : [['wrong-direction', about(REV[k], O), `A turn of ${ROTNAME[REV[k]]} would take ${co(p)} to ${co(rot(p, O, REV[k]))}.`], ['reflection-in-y-x', 'Reflection in the line y = x', `Reflecting in y = x only swaps the coordinates. It would take ${co(p)} to ${co([p[1], p[0]])}.`]],
          why: k === 'half' ? 'Both signs change each time and the numbers stay in the same order. That is a half turn about (0,\u00a00).' : `${co(p)} is ${mv(p[0], p[1])} from (0,\u00a00), and its image is ${mv(f(p)[0], f(p)[1])}. That is a quarter turn ${dir(k)}.` };
      },
      'centre-of-a-half-turn': (r) => {
        const h = halfTurn(r), H = [Math.abs(h.o[0]), Math.abs(h.o[1])], s = add(h.p, h.q); if (same(H, h.c) || same(s, h.c) || same(H, s)) return null;
        return { q: `A rotation of 180° takes ${co(h.p)} to ${co(h.q)}.\nWhat is the centre of rotation?`, a: co(h.c),
          x: [['half-the-distance', co(H), `These are half the distances between the points. Find the point halfway between them.`], ['forgot-to-halve', co(s), 'This adds the coordinates together but does not divide by 2.']],
          why: `The centre is halfway: (${n(h.p[0])} + ${F.b(h.q[0])}) ÷ 2 = ${n(h.c[0])} and (${n(h.p[1])} + ${F.b(h.q[1])}) ÷ 2 = ${n(h.c[1])}.` };
      },
      'going-back': (r) => {
        const k = r.pick(['cw', 'acw']), c = [r.nz(-6, 6), r.nz(-6, 6)];
        return { q: `A ${about(k, c).replace('Rotation', 'rotation')} maps shape A onto shape B.\nWhich rotation maps B back onto A?`, a: `${ROTNAME[REV[k]]} about ${co(c)}`,
          x: [['same-direction', `${ROTNAME[k]} about ${co(c)}`, 'This keeps turning the same way. To go back, turn the opposite way.'], ['changed-centre', `${ROTNAME[REV[k]]} about ${co([-c[0], -c[1]])}`, 'The turn is correct, but the centre is the same point in both directions.']],
          why: 'Turn the same angle in the opposite direction, about the same centre.' };
      },
    },
    spot: {
      'wrong-direction': (r) => {
        const v = turned(r, ['cw', 'acw'], r.pick([[0, 0], [1, 0], [0, 1], [-1, 0], [1, 1]])); if (!v) return null; const d = (k) => (k === 'cw' ? 'clockwise' : 'anticlockwise');
        return { q: `Shape A is rotated about ${co(v.c)} to give shape B. Describe the rotation fully.`, diagram: v.diagram, lines: [maybe(r, `The centre is ${co(v.c)}`), 'It is a quarter turn, 90°', [`The turn from A to B is ${d(REV[v.kind])}`], `Answer: ${about(REV[v.kind], v.c)}`], got: ROTNAME[REV[v.kind]], a: ROTNAME[v.kind],
          why: `This is the turn from B back to A. Start with A.`, fix: [`${co(v.A[0])} turns ${d(v.kind)} to ${co(v.B[0])}`, `Answer: ${about(v.kind, v.c)}`] };
      },
      'assumed-origin': (r) => {
        const v = turned(r, ['cw', 'acw', 'half']); if (!v) return null;
        return { q: 'Describe fully the rotation that maps shape A onto shape B.', diagram: v.diagram, lines: r.shuffle([`The angle is ${ROTNAME[v.kind]}`, ['The centre is (0,\u00a00)']]).concat(`Answer: ${about(v.kind, O)}`), got: '(0,\u00a00)', a: co(v.c),
          why: `If you turn A about (0,\u00a00), it does not land on B. Test the centre with tracing paper.`, fix: [`The point that stays still is ${co(v.c)}`, `Answer: ${about(v.kind, v.c)}`] };
      },
      'called-it-a-reflection': (r) => {
        const p = uneven(r, 7), t = r.pick(['x', 'y']); if (!p) return null; const q = [-p[0], -p[1]], s = shift([[0, 0], [Math.sign(p[0]), 0]], p)[1], z = [-s[0], -s[1]];
        return { q: `A transformation takes ${co(p)} to ${co(q)} and ${co(s)} to ${co(z)}. Describe it fully.`, lines: [`The x-coordinates change sign`, maybe(r, 'The y-coordinates change sign too'), [`This is what a reflection in the ${AXIS[t]} does`], `Answer: Reflection in the ${AXIS[t]}`], got: `Reflection in the ${AXIS[t]}`, a: 'Rotation 180° about (0,\u00a00)',
          why: `A reflection in the ${AXIS[t]} changes only one sign. Here both signs change.`, fix: ['Changing both signs is a half turn about (0,\u00a00)', 'Answer: Rotation 180° about (0,\u00a00)'] };
      },
      'half-the-distance': (r) => {
        const p = [r.int(1, 6), r.int(1, 6)], H = [r.int(1, 4), r.int(1, 4)], q = [p[0] + 2 * H[0], p[1] + 2 * H[1]], c = add(p, H); if (same(p, H)) return null;
        return { q: `A rotation of 180° takes ${co(p)} to ${co(q)}. Find the centre.`, lines: [`Across: ${q[0]} − ${p[0]} = ${2 * H[0]}.  Up: ${q[1]} − ${p[1]} = ${2 * H[1]}`, maybe(r, `Halve them to get ${H[0]} and ${H[1]}`), [`So the point halfway is ${co(H)}`], `Centre: ${co(H)}`], got: co(H), a: co(c),
          why: `${H[0]} and ${H[1]} are the distances to go from ${co(p)}. They are not the coordinates of the centre.`, fix: [`From ${co(p)} go ${mv(H[0], H[1])}`, `Centre: ${co(c)}`] };
      },
      'going-back': (r) => {
        const k = r.pick(['cw', 'acw']), c = [r.int(-6, 6), r.int(-6, 6)], L = r.shuffle([`The centre is still ${co(c)}`, [`Turning back is also ${ROTNAME[k]}`]]);
        return { q: `A rotation of ${ROTNAME[k]} about ${co(c)} maps shape A onto shape B. Describe the rotation that maps B onto A.`, lines: [maybe(r, 'Going back undoes the turn'), ...L, `Answer: ${about(k, c)}`], got: ROTNAME[k], a: ROTNAME[REV[k]],
          why: 'To go back you must turn the opposite way.', fix: [`Turning back is ${ROTNAME[REV[k]]}`, `Answer: ${about(REV[k], c)}`] };
      },
    },
  });

  /* ---------- 7.13.12 Combined transformations ---------- */
  const inAxis = (p, t) => (t === 'x' ? [p[0], -p[1]] : [-p[0], p[1]]);
  /** a reflection in an axis and a translation where the order matters */
  function twoSteps(r) {
    const p = [r.nz(-6, 6), r.nz(-6, 6)], t = r.pick(['x', 'y']), v = [r.nz(-5, 5), r.nz(-5, 5)], first = r.chance(0.5), f = (q) => inAxis(q, t), g = (q) => add(q, v), R = `reflected in the ${AXIS[t]}`, T = `translated by ${V(v)}`;
    const one = first ? f(p) : g(p), end = first ? g(one) : f(one), swap = first ? f(g(p)) : g(f(p)), only = first ? g(p) : f(p); if (same(p, one) || same(one, end) || new Set([end, swap, only].map(String)).size < 3) return null;
    return { p, t, v, first, one, end, swap, s1: first ? R : T, s2: first ? T : R, only, other: first ? g(p) : f(p) };
  }
  const SINGLE = [ // two moves about (0, 0) that make one; f1 and f2 act on a point
    { s1: 'rotated 180° about (0,\u00a00)', s2: 'reflected in the x-axis', f1: (p) => rot(p, O, 'half'), f2: (p) => inAxis(p, 'x'), a: 'Reflection in the y-axis', w: 'Reflection in the x-axis' },
    { s1: 'rotated 180° about (0,\u00a00)', s2: 'reflected in the y-axis', f1: (p) => rot(p, O, 'half'), f2: (p) => inAxis(p, 'y'), a: 'Reflection in the x-axis', w: 'Reflection in the y-axis' },
    { s1: 'reflected in the x-axis', s2: 'rotated 180° about (0,\u00a00)', f1: (p) => inAxis(p, 'x'), f2: (p) => rot(p, O, 'half'), a: 'Reflection in the y-axis', w: 'Reflection in the x-axis' },
    { s1: 'reflected in the y-axis', s2: 'rotated 180° about (0,\u00a00)', f1: (p) => inAxis(p, 'y'), f2: (p) => rot(p, O, 'half'), a: 'Reflection in the x-axis', w: 'Reflection in the y-axis' },
  ];
  /** shape A is reflected in an axis and translated (in a given order): the final image, the image with the steps the other way round, and A after the second step only */
  function twoStepShapes(r) {
    const t = r.pick(['x', 'y']), first = r.chance(0.5), v = [r.nz(-7, 7), r.nz(-5, 5)], f = (q) => inAxis(q, t), g = (q) => add(q, v), G0 = plane(TBOX);
    for (let k = 0; k < 60; k++) {
      const s = shape(r, ASYM), [, w, , h] = bbox(s), A = shift(s, [r.int(-6, 6 - w), r.int(-4, 4 - h)]);
      const one = A.map(first ? f : g), end = one.map(first ? g : f), swap = A.map(first ? g : f).map(first ? f : g), only = A.map(first ? g : f), all = [A, end, swap, only];
      if (all.some((P) => !inBox(P, -6, 6, -4, 4)) || all.some((P, i) => all.some((Q, j) => j > i && overlap(P, Q))) || same(A[0], one[0]) || same(one[0], end[0]) || all.some((P) => G0.covers(P))) continue; // the vertex in the explanation moves at both steps; shapes keep off the axis numbers
      const names = r.shuffle(['P', 'Q', 'R']), S = { end: names[0], swap: names[1], only: names[2] };
      return { t, v, first, A, one, end, S, s1: first ? `reflected in the ${AXIS[t]}` : `translated by ${V(v)}`, s2: first ? `translated by ${V(v)}` : `reflected in the ${AXIS[t]}`,
        diagram: onGrid(TBOX, `Grid with ${where('A', A)}, ${where(S.end, end)}, ${where(S.swap, swap)}, and ${where(S.only, only)}.`, (G, d) => { G.shape(d, A, 'A'); [[end, S.end], [swap, S.swap], [only, S.only]].sort((x, y) => (x[1] < y[1] ? -1 : 1)).forEach(([P, nm]) => G.shape(d, P, nm, FILL2)); }) };
    }
    return null;
  }
  play('7.13.12', {
    quick: {
      'two-steps': (r) => {
        const z = twoSteps(r); if (!z) return null;
        return { q: `The point ${co(z.p)} is ${z.s1}. Then the image is ${z.s2}.\nWhere does it end up?`, a: co(z.end),
          x: [['wrong-order', co(z.swap), `This does the two steps the other way round. The point is ${z.s1} first.`], ['only-second-step', co(z.only), `This does only the second step. Start the second step from the image ${co(z.one)}.`]],
          why: `First step: ${co(z.p)} → ${co(z.one)}. Second step: ${co(z.one)} → ${co(z.end)}.` };
      },
      'two-steps-on-a-grid': (r) => {
        const z = twoStepShapes(r); if (!z) return null;
        return { q: `Shape A is ${z.s1}. Then the image is ${z.s2}.\nWhich shape is the final image?`, diagram: z.diagram, a: z.S.end,
          x: [['wrong-order', z.S.swap, `${z.S.swap} is shape A ${z.s2} first and then ${z.s1}. Do the steps in the order given.`], ['only-second-step', z.S.only, `${z.S.only} is shape A ${z.s2} only. The first step is missing.`]],
          why: `Follow one vertex. First step: ${co(z.A[0])} → ${co(z.one[0])}. Second step: ${co(z.one[0])} → ${co(z.end[0])}.` };
      },
      'lines-that-cross': (r) => {
        const a = r.nz(-5, 6), b = r.nz(-5, 6), xf = r.chance(0.5), L = xf ? [`x = ${n(a)}`, `y = ${n(b)}`] : [`y = ${n(b)}`, `x = ${n(a)}`], sw = r.chance(0.5) && a !== b;
        return { q: `A shape is reflected in the line ${L[0]}. Then the image is reflected in the line ${L[1]}.\nWhich single transformation does the same?`, a: `Rotation 180° about ${co([a, b])}`,
          x: [['called-it-a-reflection', 'Reflection in the line y = x', 'Two flips turn the shape back over, so the result is not a reflection.'], sw ? ['swapped-coordinates', `Rotation 180° about ${co([b, a])}`, `The lines cross where x = ${n(a)} and y = ${n(b)}. The x-coordinate comes first.`] : ['assumed-origin', 'Rotation 180° about (0,\u00a00)', `The lines do not cross at (0,\u00a00). The centre is where they cross.`]],
          why: `Two reflections in lines at right angles make a half turn about the point where they cross, ${co([a, b])}.` };
      },
      'parallel-lines': (r) => {
        const t = r.pick(['x', 'y']), a = r.int(-4, 5), b = r.int(-4, 6), D = b - a, W = (v) => (t === 'x' ? V([v, 0]) : V([0, v])), M = (v) => (t === 'x' ? mv(v, 0) : mv(0, v)); if (!D) return null;
        const bad = r.shuffle([['wrong-direction', W(-2 * D), 'The distance is right. But the shape moves from the first line towards the second line.'], ['top-and-bottom-swapped', t === 'x' ? V([0, 2 * D]) : V([2 * D, 0]), `The lines ${t} = ${n(a)} and ${t} = ${n(b)} are ${t === 'x' ? 'vertical, so the shape moves left or right. That is the top number' : 'horizontal, so the shape moves up or down. That is the bottom number'}.`]])[0];
        return { q: `A shape is reflected in the line ${t} = ${n(a)}. Then the image is reflected in the line ${t} = ${n(b)}.\nWhich single translation does the same?`, a: W(2 * D),
          x: [['gap-not-doubled', W(D), `The gap between the lines is ${Math.abs(D)}. The shape moves **twice** the gap.`], bad],
          why: `The gap is ${Math.abs(D)}, so the shape moves 2 × ${Math.abs(D)} = ${2 * Math.abs(D)}: ${M(2 * D)}.` };
      },
      'two-rotations': (r) => {
        const a = r.int(4, 17) * 10, b = r.int(3, 16) * 10, same2 = r.chance(0.4), d = r.pick(['clockwise', 'anticlockwise']), e = d === 'clockwise' ? 'anticlockwise' : 'clockwise', S = a + b, D = a - b; if (S >= 180 || D <= 0 || D === b) return null; const [T, U, d2] = same2 ? [S, D, d] : [D, S, e];
        return { q: `A shape is rotated ${a}° ${d} about (0,\u00a00). Then the image is rotated ${b}° ${d2} about (0,\u00a00).\nWhich single rotation about (0,\u00a00) does the same?`, a: `${T}° ${d}`,
          x: [[same2 ? 'subtracted' : 'added', `${U}° ${d}`, same2 ? `This is ${a} − ${b}. Both turns go the same way, so add them.` : `This is ${a} + ${b}. The second turn goes back the other way, so subtract.`], ['wrong-direction', `${T}° ${e}`, `The size is right. But the ${same2 ? 'turns are both' : 'bigger turn is'} ${d}.`]],
          why: same2 ? `Both turns are ${d}: ${a} + ${b} = ${S}.` : `The second turn goes back: ${a} − ${b} = ${D}. The bigger turn is ${d}.` };
      },
      'half-turn-and-reflection': (r) => {
        const c = r.pick(SINGLE), p = uneven(r, 7), rt = r.chance(0.5); if (!p) return null; const q = c.f1(p), z = c.f2(q);
        return { q: `A shape has a vertex at ${co(p)}. The shape is ${c.s1}, and then ${c.s2}.\nWhich single transformation does the same?`, a: c.a,
          x: [['wrong-axis', c.w, `This would take ${co(p)} to ${co(inAxis(p, c.w.includes('x-axis') ? 'x' : 'y'))}. Follow the vertex through both steps.`], rt ? ['half-turn-only', 'Rotation 180° about (0,\u00a00)', 'This is only one of the two steps. The reflection flips the shape as well.'] : ['y-equals-x', 'Reflection in the line y = x', `This would swap the coordinates and take ${co(p)} to ${co([p[1], p[0]])}.`]],
          why: `${co(p)} → ${co(q)} → ${co(z)}. Only the ${c.a.includes('x-axis') ? 'y' : 'x'}-coordinate has changed sign.` };
      },
    },
    spot: {
      'started-again': (r) => {
        const z = twoSteps(r); if (!z) return null; const S1 = z.first ? `Reflect in the ${AXIS[z.t]}` : `Translate by ${V(z.v)}`, S2 = z.first ? `Translate by ${V(z.v)}` : `Reflect in the ${AXIS[z.t]}`;
        return { q: `The point ${co(z.p)} is ${z.s1}. Then the image is ${z.s2}. Find the final point.`, lines: [`${S1}: ${co(z.p)} → ${co(z.one)}`, maybe(r, `Next step: ${S2.charAt(0).toLowerCase() + S2.slice(1)}`), [`For the second step, start at ${co(z.p)} again`], `Final point: ${co(z.only)}`], got: co(z.only), a: co(z.end),
          why: `The second step must be done on the image ${co(z.one)}, not on the first point.`, fix: [`${S2}: ${co(z.one)} → ${co(z.end)}`, `Final point: ${co(z.end)}`] };
      },
      'gap-not-doubled': (r) => {
        const t = r.pick(['x', 'y']), a = r.int(0, 5), b = r.int(a + 1, 9), D = b - a, U = (v) => (t === 'x' ? V([v, 0]) : V([0, v])), w = t === 'x' ? 'right' : 'up';
        return { q: `A shape is reflected in ${t} = ${a}, and then in ${t} = ${b}. Describe the single translation that does the same.`, lines: [maybe(r, 'The lines are parallel, so it is a translation'), `The gap between the lines is ${b} − ${a} = ${D}`, ['The shape moves the same distance as the gap'], `Answer: Translation by ${U(D)}`], got: U(D), a: U(2 * D),
          why: 'Two reflections in parallel lines move the shape **twice** the gap.', fix: [`2 × ${D} = ${2 * D}, so the shape moves ${2 * D} ${w}`, `Answer: Translation by ${U(2 * D)}`] };
      },
      'called-it-a-reflection': (r) => {
        const p = uneven(r, 7), t = r.pick(['x', 'y']), o = t === 'x' ? 'y' : 'x'; if (!p) return null; const q = inAxis(p, t), z = inAxis(q, o);
        return { q: `A shape with a vertex at ${co(p)} is reflected in the ${AXIS[t]}, and then in the ${AXIS[o]}. Describe the single transformation that does the same.`, lines: [`The vertex: ${co(p)} → ${co(q)} → ${co(z)}`, maybe(r, 'Both coordinates have changed sign'), ['Two reflections always make another reflection'], 'Answer: Reflection in the line y = x'], got: 'Reflection in the line y = x', a: 'Rotation 180° about (0,\u00a00)',
          why: 'Each reflection flips the shape over. After two flips it is the right way round again, so it has only been turned.', fix: ['Changing both signs is a half turn about (0,\u00a00)', 'Answer: Rotation 180° about (0,\u00a00)'] };
      },
      'second-reflection-wrong': (r) => {
        const p = uneven(r, 7), t = r.pick(['x', 'y']), o = t === 'x' ? 'y' : 'x'; if (!p) return null; const q = inAxis(p, t), z = inAxis(q, o), w = [q[1], q[0]];
        const bad = r.chance(0.5) ? w : p; // swapped the coordinates, or undid the first reflection
        return { q: `Reflect the point ${co(p)} in the ${AXIS[t]}, and then reflect the image in the ${AXIS[o]}. Find the final point.`, lines: [maybe(r, 'Do one reflection at a time'), `In the ${AXIS[t]}: ${co(p)} → ${co(q)}`, [`In the ${AXIS[o]}: ${co(q)} → ${co(bad)}`], `Final point: ${co(bad)}`], got: co(bad), a: co(z),
          why: same(bad, p) ? `This reflects in the ${AXIS[t]} again, so the point goes back to the start.` : `This swaps the coordinates, which is a reflection in y = x.`, fix: [`In the ${AXIS[o]}, the ${t}-coordinate changes sign: ${co(q)} → ${co(z)}`, `Final point: ${co(z)}`] };
      },
      'wrong-order': (r) => {
        const z = twoSteps(r); if (!z) return null; const A = z.first ? ['Translate', add(z.p, z.v)] : ['Reflect', inAxis(z.p, z.t)], S = z.first ? [`Reflect in the ${AXIS[z.t]}`, `Translate by ${V(z.v)}`] : [`Translate by ${V(z.v)}`, `Reflect in the ${AXIS[z.t]}`];
        return { q: `The point ${co(z.p)} is ${z.s1}. Then the image is ${z.s2}. Find the final point.`, lines: [[`The first step is to ${A[0].toLowerCase()}`], `${S[1]}: ${co(z.p)} → ${co(A[1])}`, `${S[0]}: ${co(A[1])} → ${co(z.swap)}`, `Final point: ${co(z.swap)}`], got: co(z.swap), a: co(z.end),
          why: 'The steps are in the wrong order. The order can change the final position.', fix: [`${S[0]}: ${co(z.p)} → ${co(z.one)}`, `${S[1]}: ${co(z.one)} → ${co(z.end)}`, `Final point: ${co(z.end)}`] };
      },
    },
  });
})();
