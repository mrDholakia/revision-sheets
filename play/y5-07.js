/* Quick test and Spot the mistake · Year 5 · Unit 5.07 Shapes and Nets */
(function () {
  const { play, maybe } = RS;
  const FILL = [226, 235, 250], NETF = [226, 235, 250], DARK = [130, 140, 155], INK = [20, 24, 33];
  const TOP = [238, 242, 250], FRONT = [196, 212, 236], RIGHT = [150, 172, 208];
  const lab = (d, s, x, y, o = {}) => d.text(s, x, y, Object.assign({ size: 8 }, o));
  const rad = (a) => (a * Math.PI) / 180;
  const C30 = Math.cos(Math.PI / 6);
  const an = (s) => (/^[aeiou]/.test(s) ? 'an ' : 'a ') + s;
  const some = (k, word) => `${k} ${k === 1 ? word.replace(/s$/, '') : word}`;
  /** two of the wrong answers, different from the right one and from each other; null if there are not enough */
  const two = (r, a, all) => { const out = []; for (const c of r.shuffle(all.filter(Boolean))) if (c[1] !== a && !out.some((o) => o[1] === c[1])) out.push(c); return out.length < 2 ? null : out.slice(0, 2); };
  const ask = (r, Q, all) => { const x = two(r, Q.a, all); return x && Object.assign(Q, { x }); };
  /** the same for number answers: the right one is the smallest, the middle or the biggest about equally often, where the mistakes allow it */
  const rank = (r, Q, all) => {
    const v = (s) => parseFloat(s), ok = []; r.shuffle(all.filter(Boolean)).forEach((c) => { if (c[1] !== Q.a && !ok.some((o) => o[1] === c[1])) ok.push(c); });
    const lo = ok.filter((c) => v(c[1]) < v(Q.a)), hi = ok.filter((c) => v(c[1]) > v(Q.a)), sets = [lo.length > 1 && lo.slice(0, 2), hi.length > 1 && hi.slice(0, 2), lo.length && hi.length && [lo[0], hi[0]]].filter(Boolean);
    return sets.length ? Object.assign(Q, { x: r.pick(sets) }) : null;
  };

  /* ---------- solids ---------- */
  const PNAME = { 3: 'triangular', 4: 'square', 5: 'pentagonal', 6: 'hexagonal' };
  const GON = { 3: 'triangle', 4: 'square', 5: 'pentagon', 6: 'hexagon' };
  const prismData = (k) => ({ kind: 'prism', k, name: k === 4 ? 'cuboid' : PNAME[k] + ' prism', F: k + 2, E: 3 * k, V: 2 * k });
  const pyrData = (k) => ({ kind: 'pyramid', k, name: PNAME[k] + '-based pyramid', F: k + 1, E: 2 * k, V: k + 1 });
  const SOLIDS = [3, 4, 5, 6].map(prismData).concat([3, 4, 5, 6].map(pyrData));
  const count = (s, what) => ({ faces: s.F, edges: s.E, vertices: s.V })[what];
  const work = (s, what) => {
    const { k } = s, p = s.kind === 'prism';
    if (what === 'faces') return p ? `2 ends + ${k} rectangles that join them = ${s.F}` : `1 base + ${k} triangles = ${s.F}`;
    if (what === 'edges') return p ? `${k} on one end + ${k} on the other end + ${k} that join them = ${s.E}` : `${k} round the base + ${k} up to the top = ${s.E}`;
    return p ? `${k} on one end + ${k} on the other end = ${s.V}` : `${k} on the base + 1 at the top = ${s.V}`;
  };
  /** Oblique prism from a convex front face (screen mm, y down), back face offset by off = [dx, dy]. */
  function prism(d, pts, off, fill) {
    const n = pts.length, cx = pts.reduce((a, p) => a + p[0], 0) / n, cy = pts.reduce((a, p) => a + p[1], 0) / n;
    const back = pts.map((p) => [p[0] + off[0], p[1] + off[1]]);
    const vis = pts.map((p, i) => {
      const q = pts[(i + 1) % n]; let nx = q[1] - p[1], ny = -(q[0] - p[0]);
      if (nx * ((p[0] + q[0]) / 2 - cx) + ny * ((p[1] + q[1]) / 2 - cy) < 0) { nx = -nx; ny = -ny; }
      return nx * off[0] + ny * off[1] > 0.001;
    });
    d.poly(pts, { fill, color: fill });
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, pv = (i - 1 + n) % n;
      if (!vis[i]) d.line(back[i][0], back[i][1], back[j][0], back[j][1], { dash: true, w: 0.3, color: DARK });
      if (!vis[i] && !vis[pv]) d.line(pts[i][0], pts[i][1], back[i][0], back[i][1], { dash: true, w: 0.3, color: DARK });
    }
    d.poly(pts, { w: 0.45 });
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, pv = (i - 1 + n) % n;
      if (vis[i]) d.line(back[i][0], back[i][1], back[j][0], back[j][1], { w: 0.45 });
      if (vis[i] || vis[pv]) d.line(pts[i][0], pts[i][1], back[i][0], back[i][1], { w: 0.45 });
    }
  }
  const face = (k, cx, cy, R) => Array.from({ length: k }, (_, i) => { const a = rad(270 - 180 / k + (i * 360) / k); return [cx + R * Math.cos(a), cy - R * Math.sin(a)]; });
  /** pyramid: k-gon base seen from slightly above, apex above the centre */
  function pyramid(d, k, cx, cy, R, H) {
    const t0 = k === 4 ? 30 : 90 + 180 / k;
    const B = Array.from({ length: k }, (_, i) => { const a = rad(t0 + (i * 360) / k); return [cx + R * Math.cos(a), cy + 0.38 * R * Math.sin(a), Math.sin(a)]; }), A = [cx, cy - H];
    const front = B.map((p, i) => (p[2] + B[(i + 1) % k][2]) / 2 > 0.01), visV = B.map((_, i) => front[i] || front[(i - 1 + k) % k]);
    d.poly([A].concat(B.filter((_, i) => visV[i]).sort((p, q) => p[0] - q[0]).map((p) => [p[0], p[1]])), { fill: FILL, color: FILL });
    B.forEach((p, i) => { const q = B[(i + 1) % k]; d.line(p[0], p[1], q[0], q[1], front[i] ? { w: 0.45 } : { dash: true, w: 0.3, color: DARK }); });
    B.forEach((p, i) => d.line(A[0], A[1], p[0], p[1], visV[i] ? { w: 0.45 } : { dash: true, w: 0.3, color: DARK }));
  }
  const solidPic = (s, alt) => ({ w: 56, h: 44, alt: alt || `A drawing of a 3D shape. Dashed lines show the hidden edges.`, draw: (d) => {
    if (s.kind === 'pyramid') pyramid(d, s.k, 28, 35, 20, 32);
    else if (s.k === 4) prism(d, [[6, 14], [36, 14], [36, 36], [6, 36]], [14, -9], FILL);
    else prism(d, face(s.k, 20, 27, 14), [19, -11], FILL);
  } });

  /* ---------- 2D shapes: pts in a unit box (y down); ticks = equal-side marks on each side; ra = corners with a right-angle mark ---------- */
  const reg = (k) => Array.from({ length: k }, (_, i) => { const a = rad(270 - 180 / k + (i * 360) / k); return [0.5 + 0.5 * Math.cos(a), 0.5 - 0.5 * Math.sin(a)]; });
  const FLAT = {
    'equilateral triangle': { why: '3 equal sides', pts: [[0, 0.93], [1, 0.93], [0.5, 0.064]], ticks: [1, 1, 1], not: ['isosceles triangle', 'right-angled triangle'] },
    'isosceles triangle': { why: 'just 2 equal sides', pts: [[0.2, 1], [0.8, 1], [0.5, 0]], ticks: [0, 1, 1], not: ['right-angled triangle', 'kite'] },
    'right-angled triangle': { why: '3 sides and one right angle', pts: [[0.05, 0.9], [1, 0.9], [0.05, 0.2]], ra: [0], not: ['isosceles triangle', 'equilateral triangle'] },
    square: { why: '4 equal sides and 4 right angles', pts: [[0.1, 0.1], [0.9, 0.1], [0.9, 0.9], [0.1, 0.9]], ticks: [1, 1, 1, 1], ra: [0, 1, 2, 3], not: ['rhombus', 'rectangle'] },
    rectangle: { why: '4 right angles, and only its opposite sides are equal', pts: [[0, 0.22], [1, 0.22], [1, 0.78], [0, 0.78]], ticks: [1, 2, 1, 2], ra: [0, 1, 2, 3], not: ['parallelogram', 'trapezium', 'rhombus'] },
    parallelogram: { why: '2 pairs of parallel sides and no right angles', pts: [[0.25, 0.25], [1, 0.25], [0.75, 0.75], [0, 0.75]], ticks: [1, 2, 1, 2], not: ['trapezium', 'kite'] },
    rhombus: { why: '4 equal sides and no right angles', pts: [[0.5, 0], [0.84, 0.5], [0.5, 1], [0.16, 0.5]], ticks: [1, 1, 1, 1], not: ['kite', 'parallelogram', 'rectangle'] },
    trapezium: { why: 'just one pair of parallel sides', pts: [[0.12, 0.22], [0.62, 0.22], [1, 0.78], [0, 0.78]], not: ['parallelogram', 'kite', 'rhombus'] },
    kite: { why: '2 pairs of equal sides that are next to each other', pts: [[0.5, 0], [0.84, 0.34], [0.5, 1], [0.16, 0.34]], ticks: [1, 2, 2, 1], not: ['parallelogram', 'trapezium', 'isosceles triangle'] },
    pentagon: { why: '5 sides', pts: reg(5), not: ['hexagon', 'trapezium'] },
    hexagon: { why: '6 sides', pts: reg(6), not: ['pentagon', 'trapezium'] },
  };
  const flatPic = (name, turn) => { const sh = FLAT[name]; return { w: 40, h: 40, alt: 'A 2D shape', draw: (d) => {
    const S = 32, P = sh.pts.map(([x, y]) => { let q = [x, y]; for (let i = 0; i < turn; i++) q = [1 - q[1], q[0]]; return [4 + q[0] * S, 4 + q[1] * S]; }), k = P.length;
    d.poly(P, { fill: FILL, w: 0.45 });
    P.forEach((p, i) => {
      const q = P[(i + 1) % k], o = P[(i - 1 + k) % k], L = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / L, uy = (q[1] - p[1]) / L, t = sh.ticks ? sh.ticks[i] : 0, mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
      for (let j = 0; j < t; j++) { const f = (j - (t - 1) / 2) * 1.3; d.line(mx + ux * f - uy * 1.4, my + uy * f + ux * 1.4, mx + ux * f + uy * 1.4, my + uy * f - ux * 1.4, { w: 0.35 }); }
      if (sh.ra && sh.ra.includes(i)) { const M = Math.hypot(o[0] - p[0], o[1] - p[1]), vx = (o[0] - p[0]) / M, vy = (o[1] - p[1]) / M, s = 2.6; d.poly([[p[0] + ux * s, p[1] + uy * s], [p[0] + (ux + vx) * s, p[1] + (uy + vy) * s], [p[0] + vx * s, p[1] + vy * s]], { open: true, w: 0.3 }); }
    });
  } }; };
  /* a 2D shape described by its properties, and names that pupils mix it up with */
  const RIDDLE = [
    { d: '4 equal sides and 4 right angles', a: 'square', w: 'With 4 equal sides and 4 right angles, the best name is square.', x: [['rhombus', 'All 4 sides are equal, but the 4 right angles give it a better name.'], ['rectangle', 'It has 4 right angles, but all its sides are equal too. That gives it a better name.']] },
    { d: '4 right angles. Its sides are not all equal', a: 'rectangle', w: 'With 4 right angles and sides that are not all equal, it is a rectangle.', x: [['square', 'A square has 4 equal sides. These sides are not all equal.'], ['rhombus', 'A rhombus has 4 equal sides. These sides are not all equal.'], ['parallelogram', 'It has 2 pairs of parallel sides, but the 4 right angles give it a better name.']] },
    { d: '4 equal sides and no right angles', a: 'rhombus', w: 'With 4 equal sides and no right angles, it is a rhombus.', x: [['square', 'A square has right angles. This shape has none.'], ['rectangle', 'A rectangle has 4 right angles. This shape has none.'], ['parallelogram', 'It has 2 pairs of parallel sides, but the 4 equal sides give it a better name.']] },
    { d: '2 pairs of parallel sides and no right angles. Its sides are not all equal', a: 'parallelogram', w: 'With 2 pairs of parallel sides, no right angles and sides that are not all equal, it is a parallelogram.', x: [['rhombus', 'A rhombus has 4 equal sides. These sides are not all equal.'], ['rectangle', 'A rectangle has 4 right angles. This shape has none.'], ['trapezium', 'A trapezium has just 1 pair of parallel sides. This shape has 2 pairs.']] },
    { d: '4 sides and just one pair of parallel sides', a: 'trapezium', w: 'With 4 sides and just one pair of parallel sides, it is a trapezium.', x: [['parallelogram', 'A parallelogram has 2 pairs of parallel sides. This shape has 1 pair.'], ['rhombus', 'A rhombus has 2 pairs of parallel sides. This shape has 1 pair.'], ['kite', 'A kite has 2 pairs of equal sides next to each other. It does not have just one pair of parallel sides.']] },
    { d: '4 sides and no parallel sides. It has 2 pairs of equal sides, and the equal sides are next to each other', a: 'kite', w: 'With 2 pairs of equal sides that are next to each other, it is a kite.', x: [['parallelogram', 'In a parallelogram the equal sides are opposite each other. Here they are next to each other.'], ['rhombus', 'A rhombus has 2 pairs of parallel sides. This shape has none.'], ['trapezium', 'A trapezium has 1 pair of parallel sides. This shape has none.']] },
    { d: '3 equal sides', a: 'equilateral triangle', w: 'Equilateral means that all the sides are equal.', x: [['isosceles triangle', 'It does have 2 equal sides, but all 3 are equal, and that gives it a better name.'], ['scalene triangle', 'A scalene triangle has 3 different sides. These are all equal.'], ['right-angled triangle', 'With 3 equal sides, all the angles are 60°. There is no right angle.']] },
    { d: '3 sides. Just 2 of the sides are equal', a: 'isosceles triangle', w: 'A triangle with just 2 equal sides is isosceles.', x: [['equilateral triangle', 'An equilateral triangle has 3 equal sides. This one has just 2.'], ['scalene triangle', 'A scalene triangle has no equal sides. This one has 2.']] },
    { d: '3 sides, and all of them are different lengths', a: 'scalene triangle', w: 'A triangle with 3 different sides is scalene.', x: [['isosceles triangle', 'An isosceles triangle has 2 equal sides. This one has none.'], ['equilateral triangle', 'An equilateral triangle has 3 equal sides. This one has none.']] },
  ];
  const facesOf = (s) => (s.kind === 'prism' ? (s.k === 4 ? '6 rectangles' : `2 ${GON[s.k]}s and ${s.k} rectangles`) : s.k === 3 ? '4 triangles' : `1 ${GON[s.k]} and ${s.k} triangles`);

  /* ===================== 5.07.01 Properties of 2D and 3D shapes ===================== */
  play('5.07.01', {
    quick: {
      'count-parts': (r) => {
        const s = r.pick(SOLIDS), what = r.pick(['faces', 'edges', 'vertices']), { k } = s, p = s.kind === 'prism', a = count(s, what);
        const mix = ['faces', 'edges', 'vertices'].filter((w) => w !== what).map((w) => ['mixed-up-the-words', String(count(s, w)), `This is the number of ${w}. ${{ faces: 'A face is a surface', edges: 'An edge is a line where two faces meet', vertices: 'A vertex is a corner point' }[what]}.`]);
        const X = { faces: p ? [['missed-an-end', String(k + 1), 'There are 2 ends. One of them is at the back.']] : [['missed-the-base', String(k), 'This counts the faces that meet at the top. Count the base too.']],
          edges: p ? [['missed-the-joining-edges', String(2 * k), `This counts the edges of the 2 ends. Another ${k} edges join the ends.`], ['counted-twice', String(4 * k), `The ${k} edges that join the ends were counted twice.`]] : [['only-the-base', String(k), `This counts the edges round the base. Another ${k} edges go up to the top.`], ['counted-like-a-prism', String(3 * k), 'A pyramid has edges round only one base, not two.']],
          vertices: p ? [['only-one-end', String(k), 'This counts one end only. The other end has corners too.']] : [['missed-the-top', String(k), 'This counts the corners of the base. Count the top point too.'], ['counted-like-a-prism', String(2 * k), 'A pyramid meets at one point at the top, so it has only 1 vertex there.']] }[what];
        return rank(r, { q: `How many ${what} does this ${s.name} have?`, diagram: solidPic(s), a: String(a), why: `${work(s, what)}.` }, [...X, ...mix]);
      },
      'name-the-solid': (r) => {
        const s = r.pick(SOLIDS), { k } = s, p = s.kind === 'prism', j = r.pick([k - 1, k + 1].filter((v) => v >= 3 && v <= 6));
        const o = p ? pyrData(k) : prismData(k), m = p ? prismData(j) : pyrData(j);
        return { q: 'What is the name of this 3D shape?', diagram: solidPic(s), a: s.name, x: [['prism-or-pyramid', o.name, p ? 'The faces do not meet at one point at the top. It has two matching ends, so it is not a pyramid.' : 'Its triangles meet at one point at the top. It does not have two matching ends, so it is not a prism.'], ['miscounted-the-sides', m.name, `Count the sides of the ${p ? 'end' : 'base'} again. There are ${k}.`]], why: p ? (k === 4 ? 'All 6 faces are rectangles, so it is a cuboid.' : `The two matching ends are ${GON[k]}s, so it is a ${s.name}.`) : `The base is ${an(GON[k])} and the other faces meet at a point, so it is a ${s.name}.` };
      },
      'name-from-the-faces': (r) => {
        const s = r.pick(SOLIDS), others = SOLIDS.filter((t) => t.name !== s.name && (t.k === s.k || (t.kind === s.kind && Math.abs(t.k - s.k) === 1)));
        return ask(r, { q: `The faces of a 3D shape are ${facesOf(s)}. What is its name?`, a: s.name, why: s.kind === 'prism' ? (s.k === 4 ? 'A shape with 6 rectangles as faces is a cuboid.' : `It has two matching ends joined by rectangles, so it is a ${s.name}.`) : `It has one base, and the other faces are triangles that meet at a point, so it is a ${s.name}.` }, others.map((t) => [t.k === s.k ? 'prism-or-pyramid' : 'wrong-end-shape', t.name, `The faces of ${an(t.name)} are ${facesOf(t)}.`]));
      },
      'use-the-rule': (r) => {
        const s = r.pick(SOLIDS), t = r.int(0, 2), { F: f, E: e, V: v } = s, S = String;
        if (t === 0) return rank(r, { q: `A 3D shape has ${f} faces and ${v} vertices.\nfaces + vertices − edges = 2\nHow many edges does it have?`, a: S(f + v - 2), why: `${f} + ${v} = ${f + v}, and ${f + v} − 2 = ${f + v - 2}.` }, [['forgot-the-2', S(f + v), `Check: ${f} + ${v} − ${f + v} = 0, not 2.`], ['added-the-2', S(f + v + 2), `${f + v} − edges = 2, so subtract 2 from ${f + v}. Do not add it.`], ['took-off-too-much', S(f + v - 4), `Check: ${f} + ${v} − ${f + v - 4} = 4, not 2.`], ['one-out', S(f + v - 3), `Check: ${f} + ${v} − ${f + v - 3} = 3, not 2.`]]);
        const [g, G, h] = t === 1 ? [f, 'faces', 'vertices'] : [v, 'vertices', 'faces'], a = e + 2 - g;
        return rank(r, { q: `A 3D shape has ${g} ${G} and ${e} edges.\nfaces + vertices − edges = 2\nHow many ${h} does it have?`, a: S(a), why: `${g} + ${a} − ${e} = 2` }, [e - g > 3 && ['forgot-the-2', S(e - g), `Check: ${g} + ${e - g} − ${e} = 0, not 2.`], e - g - 2 > 3 && ['took-off-the-2', S(e - g - 2), `Check: ${g} + ${e - g - 2} is less than ${e}. The ${G} and ${h} together must be 2 more than the edges.`], ['added-too-much', S(a + 2), `Check: ${g} + ${a + 2} − ${e} = 4, not 2.`], ['one-out', S(a + 1), `Check: ${g} + ${a + 1} − ${e} = 3, not 2.`]]);
      },
      'name-the-2d-shape': (r) => {
        const o = r.pick(RIDDLE);
        return ask(r, { q: `A 2D shape has ${o.d}. What is the best name for it?`, a: o.a, why: o.w }, o.x.map(([m, w]) => ['mixed-up-the-names', m, w]));
      },
      'which-picture': (r) => {
        const name = r.pick(Object.keys(FLAT)), [b, c] = r.shuffle(FLAT[name].not), T = () => r.int(0, 3);
        return { q: `Which shape is ${an(name)}?${[name, b, c].some((m) => FLAT[m].ticks) ? ' Matching marks show equal sides.' : ''}`, a: 'the shape with ' + FLAT[name].why, x: [b, c].map((m) => ['mixed-up-the-names', 'the shape with ' + FLAT[m].why, `This is ${an(m)}. It has ${FLAT[m].why}.`]), pics: [name, b, c].map((m) => flatPic(m, T())), why: `${an(name)[0].toUpperCase() + an(name).slice(1)} has ${FLAT[name].why}.` };
      },
    },
    spot: {
      'missed-part-of-a-prism': (r) => {
        const s = prismData(r.int(3, 6)), { k } = s, t = r.int(0, k === 4 ? 1 : 2), g = GON[k];
        const [what, n, lines, why, fix] = [
          ['edges', 2 * k, [`One end has ${k} edges`, maybe(r, `The other end has ${k} edges`), ['There are no edges between the two ends'], `${k} + ${k} = ${2 * k} edges`], `Each corner of one end is joined to a corner of the other end. That makes ${k} more edges.`, [`${k} edges join the two ends`, `${k} + ${k} + ${k} = ${3 * k} edges`]],
          ['vertices', k, [`The front end has ${k} vertices`, ['The back end has no vertices'], `${k} + 0 = ${k} vertices`], `The two ends match, so the back end has ${k} vertices too.`, [`The back end has ${k} vertices too`, `${k} + ${k} = ${2 * k} vertices`]],
          ['faces', k + 1, r.chance(0.5) ? [`There are ${k} rectangles`, [`There is 1 ${g}`], `${k} + 1 = ${k + 1} faces`] : [[`There is 1 ${g}`], `There are ${k} rectangles`, `1 + ${k} = ${k + 1} faces`], `There is another ${g} at the back. A prism has two matching ends.`, [`There are 2 ${g}s`, `${k} + 2 = ${k + 2} faces`]]][t];
        return { q: `How many ${what} does this ${s.name} have?`, diagram: solidPic(s), lines, got: `${n} ${what}`, a: `${count(s, what)} ${what}`, why, fix };
      },
      'counted-lines-for-vertices': (r) => {
        const s = r.pick(SOLIDS);
        return { q: `How many vertices does this ${s.name} have?`, diagram: solidPic(s), lines: [['A vertex is a line where two faces meet'], `There are ${s.E} of these lines`, `Vertices: ${s.E}`], got: String(s.E), a: String(s.V), why: 'A line where two faces meet is an edge. A vertex is a corner point.', fix: ['A vertex is a corner point', `Vertices: ${s.V}`] };
      },
      'pyramid-like-a-prism': (r) => {
        const s = pyrData(r.int(3, 6)), { k } = s, e = r.chance(0.5);
        return e ? { q: `How many edges does this ${s.name} have?`, diagram: solidPic(s), lines: [`There are ${k} edges round the base`, `There are ${k} edges up to the top`, [`There are ${k} edges round the top`], `${k} + ${k} + ${k} = ${3 * k} edges`], got: `${3 * k} edges`, a: `${2 * k} edges`, why: 'The top of a pyramid is just one point, so there are no edges round it.', fix: ['There are no edges round the top', `${k} + ${k} = ${2 * k} edges`] }
          : { q: `How many vertices does this ${s.name} have?`, diagram: solidPic(s), lines: [`The base has ${k} vertices`, [`The top has ${k} vertices too`], `${k} + ${k} = ${2 * k} vertices`], got: `${2 * k} vertices`, a: `${k + 1} vertices`, why: 'The triangles of a pyramid all meet at one point, so there is only 1 vertex at the top.', fix: ['The top has 1 vertex', `${k} + 1 = ${k + 1} vertices`] };
      },
      'wrong-way-with-2': (r) => {
        const s = r.pick(SOLIDS), t = s.F + s.V;
        return { q: `A 3D shape has ${s.F} faces and ${s.V} vertices. How many edges does it have?`, lines: [maybe(r, 'faces + vertices − edges = 2'), `${s.F} + ${s.V} = ${t}`, [`${t} − ${t + 2} = 2`], `So it has ${t + 2} edges`], got: `${t + 2} edges`, a: `${t - 2} edges`, why: `${t} − edges = 2, so the number of edges is 2 less than ${t}, not 2 more.`, fix: [`${t} − ${t - 2} = 2`, `So it has ${t - 2} edges`] };
      },
      'wrong-2d-name': (r) => {
        const s = r.int(3, 12), t = r.not(3, 12, [s]), v = r.int(0, 2);
        const [q, l, m, got, a, why, f] = [
          [`A shape has 4 sides of ${s} cm and no right angles. What is the best name for it?`, 'All 4 sides are equal', 'A shape with 4 equal sides must be a square', 'square', 'rhombus', 'A square also needs right angles. This shape has none.', 'It has 4 equal sides but no right angles'],
          [`A shape has 2 sides of ${s} cm and 2 sides of ${t} cm. Its opposite sides are equal and it has no right angles. What is its name?`, 'Its opposite sides are equal', 'A shape with equal opposite sides must be a rectangle', 'rectangle', 'parallelogram', 'A rectangle also needs right angles. This shape has none.', 'Its opposite sides are equal but it has no right angles'],
          [`A shape has 2 sides of ${s} cm next to each other, and 2 sides of ${t} cm next to each other. What is its name?`, 'It has 2 pairs of equal sides', 'The equal sides are opposite each other', 'parallelogram', 'kite', 'The question says that the equal sides are next to each other.', 'The equal sides are next to each other']][v];
        return { q, lines: [maybe(r, 'It has 4 sides'), l, [m], `Answer: ${got}`], got, a, why, fix: [f, `Answer: ${a}`] };
      },
      'prism-or-pyramid': (r) => {
        const s = r.pick(SOLIDS.filter((t) => !(t.kind === 'prism' && t.k === 4))), p = s.kind === 'prism', o = p ? pyrData(s.k) : { name: s.k === 4 ? 'square prism' : PNAME[s.k] + ' prism' };
        return { q: `The faces of a 3D shape are ${facesOf(s)}. What is its name?`, lines: [p ? `The ends are ${GON[s.k]}s` : `The base is ${an(GON[s.k])}`, [p ? 'The rectangles meet at one point' : 'It has two matching ends'], `So it is a ${p ? 'pyramid' : 'prism'}`, `Name: ${o.name}`], got: o.name, a: s.name, why: p ? 'The rectangles join the two matching ends. They do not meet at a point, so it is a prism.' : 'It has only one base, and triangles that meet at a point. That makes it a pyramid.', fix: [p ? 'The rectangles join two matching ends' : 'The triangles meet at one point', `So it is a ${s.name}`] };
      },
    },
  });

  /* ===================== 5.07.02 Making a net of a cuboid ===================== */
  /** Cuboid l × w × h drawn isometrically, labels with units. */
  const isoPic = (l, w, h) => ({ w: 74, h: 50, alt: `A cuboid that is ${l} cm long, ${w} cm wide and ${h} cm tall`, draw: (d) => {
    const s = Math.min(46 / ((l + w) * C30), 40 / ((l + w) / 2 + h)), ox = 14 + (46 - (l + w) * C30 * s) / 2 + w * C30 * s, oy = 2 + h * s, P = (X, Y, Z) => [ox + (X - Y) * C30 * s, oy + (X + Y) * 0.5 * s - Z * s];
    d.poly([P(0, 0, h), P(l, 0, h), P(l, w, h), P(0, w, h)], { fill: TOP, w: 0.4 });
    d.poly([P(0, w, 0), P(l, w, 0), P(l, w, h), P(0, w, h)], { fill: FRONT, w: 0.4 });
    d.poly([P(l, 0, 0), P(l, w, 0), P(l, w, h), P(l, 0, h)], { fill: RIGHT, w: 0.4 });
    const a = P(l / 2, w, 0), b = P(l, w / 2, 0), c = P(0, w, h / 2);
    lab(d, l + ' cm', a[0] - 1.5, a[1] + 4, { align: 'right' }); lab(d, w + ' cm', b[0] + 1.5, b[1] + 4, { align: 'left' }); lab(d, h + ' cm', c[0] - 1.8, c[1], { align: 'right' });
  } });
  /** Net: strip of 4 side faces with top and bottom on the first one, with labels. */
  const netPic = (l, w, h) => { const k = Math.min(58 / (2 * l + 2 * w), 38 / (h + 2 * w)); return { w: (2 * l + 2 * w) * k + 16, h: (h + 2 * w) * k + 9, alt: `The net of a cuboid. The lengths marked are ${l} cm, ${w} cm and ${h} cm.`, draw: (d) => {
    const rect = (x0, y0, a, b) => d.poly([[x0, y0], [x0 + a * k, y0], [x0 + a * k, y0 + b * k], [x0, y0 + b * k]], { fill: NETF, w: 0.4 }), x = 2, y = 6, sy = y + w * k; let cx = x;
    [l, w, l, w].forEach((a) => { rect(cx, sy, a, h); cx += a * k; }); rect(x, y, l, w); rect(x, sy + h * k, l, w);
    lab(d, l + ' cm', x + (l * k) / 2, y - 3); lab(d, w + ' cm', x + l * k + 1.5, y + (w * k) / 2, { align: 'left' }); lab(d, h + ' cm', x + (2 * l + 2 * w) * k + 1.5, sy + (h * k) / 2, { align: 'left' });
  } }; };
  /** plain net picture from a list of rectangles [x, y, width, height] in units; W and H are the size of the frame in units */
  const rectsPic = (rs, W, H) => { const k = Math.min(37 / W, 37 / H); return { w: 40, h: H * k + 4, alt: 'Rectangles joined edge to edge', draw: (d) => { const x0 = 20 - (W * k) / 2; rs.forEach(([x, y, a, b]) => d.poly([[x0 + x * k, 2 + y * k], [x0 + (x + a) * k, 2 + y * k], [x0 + (x + a) * k, 2 + (y + b) * k], [x0 + x * k, 2 + (y + b) * k]], { fill: NETF, w: 0.4 })); } }; };
  const dims = (r) => { const d = [r.int(3, 9), r.int(2, 5), r.int(1, 6)]; return new Set(d).size < 3 || d[0] < d[1] ? null : d; };
  const sz = (a, b) => `${Math.max(a, b)} cm × ${Math.min(a, b)} cm`;
  const cm2 = (v) => `${v} cm^2`;
  play('5.07.02', {
    quick: {
      'which-net': (r) => {
        const [l, w, h] = r.pick([[3, 2, 1], [4, 2, 1], [3, 1, 2], [4, 1, 2], [5, 1, 2], [4, 2, 3], [3, 2, 4], [5, 2, 1], [5, 2, 3], [4, 1, 3], [3, 1, 4], [5, 1, 3]]), W = 2 * l + 2 * w, H = h + 2 * w, at = [0, l + w];
        const strip = (o) => { let x = 0; return o.map((a) => { const q = [x, w, a, h]; x += a; return q; }); }, A = strip([l, w, l, w]), [t, b] = [r.pick(at), r.pick(at)], up = (x) => [x, 0, l, w], down = (x) => [x, w + h, l, w];
        const wr = r.shuffle([['two-on-one-side', [...A, ...(r.chance(0.5) ? at.map(up) : at.map(down))], 'faces that land in the same place', 'Two faces fold to the same side of the box, so the other side stays open.'], ['only-5-faces', [...A, r.chance(0.5) ? up(t) : down(b)], 'only 5 faces', 'This has only 5 faces. A cuboid has 6.'], ['matching-faces-side-by-side', [...strip([l, l, w, w]), up(r.pick([0, l])), down(r.pick([0, l]))], 'matching faces side by side', 'In the row, faces of the same size are next to each other. Matching faces must be opposite each other in the box.']]).slice(0, 2);
        return { q: 'Which of these is the net of a cuboid?', a: 'folds up to make a cuboid', x: wr.map((o) => [o[0], o[2], o[3]]), pics: [[...A, up(t), down(b)], wr[0][1], wr[1][1]].map((q) => rectsPic(q, W, H)), why: 'It has 6 faces in 3 matching pairs, and every face folds to a different side.' };
      },
      'not-a-face': (r) => {
        const D = dims(r); if (!D) return null; const [l, w, h] = D, s = r.pick(D), bad = r.chance(0.5) ? [s, s] : r.pick([[l, w + h], [l + h, w], [l + w, h]]); const faces = [[l, w], [l, h], [w, h]]; if (faces.some((f) => f[0] * f[1] === bad[0] * bad[1])) return null;
        return ask(r, { q: `A cuboid is ${l} cm long, ${w} cm wide and ${h} cm tall. Which rectangle is **not** in its net?`, a: sz(...bad), why: `The faces are ${faces.map((f) => sz(...f)).join(', ')}, with two of each.` }, faces.map((f, i) => [['top-and-bottom', 'front-and-back', 'ends'][i], sz(...f), `This is in the net twice. It makes the ${['top and the bottom', 'front and the back', 'two ends'][i]}.`]));
      },
      'area-of-the-net': (r) => {
        const D = dims(r); if (!D) return null; const [l, w, h] = D, A = l * w, B = l * h, C = w * h, s = A + B + C, fromNet = r.chance(0.5);
        return rank(r, { q: fromNet ? 'What is the total area of this net?' : 'What is the total area of the net of this cuboid?', diagram: fromNet ? netPic(l, w, h) : isoPic(l, w, h), a: cm2(2 * s), why: `Faces: ${l} × ${w} = ${A}, ${l} × ${h} = ${B} and ${w} × ${h} = ${C}. Total: 2 × (${A} + ${B} + ${C}) = ${2 * s}.` },
          [['forgot-to-double', cm2(s), 'This counts each face once. There are two of each face.'], l * w * h !== s && ['multiplied-the-lengths', cm2(l * w * h), `This is ${l} × ${w} × ${h}. Find the area of each face, then add.`], ['missed-top-and-bottom', cm2(2 * (B + C)), 'This leaves out the top and the bottom.'], ['used-6-of-the-biggest', cm2(6 * Math.max(A, B, C)), 'This uses 6 faces of the same size. A cuboid has 3 different pairs of faces.']]);
      },
      'length-of-the-row': (r) => {
        const D = dims(r); if (!D) return null; const [l, w, h] = D, S = (v) => `${v} cm`;
        return rank(r, { q: `A cuboid is ${l} cm long, ${w} cm wide and ${h} cm tall. In its net, the front, the back and the two ends are in one row, ${h} cm high. How long is the row?`, a: S(2 * l + 2 * w), why: `The row goes ${l} + ${w} + ${l} + ${w} = ${2 * l + 2 * w}.` },
          [['only-two-faces', S(l + w), 'This is only one front and one end. There are 4 faces in the row.'], ['all-the-same', S(4 * l), `This uses ${l} cm for all 4 faces. The two ends are only ${w} cm wide.`], ['used-the-height', S(2 * l + 2 * h), `The height is ${h} cm, and that is how high the row is. The ends are ${w} cm wide.`], ['added-all-three', S(2 * (l + w + h)), `This adds the height too. The height does not change how long the row is.`]]);
      },
      'edge-of-a-cube': (r) => {
        const s = r.int(2, 10), T = 6 * s * s, S = (v) => `${v} cm`;
        return rank(r, { q: `The net of a cube has a total area of ${cm2(T)}. How long is each edge of the cube?`, a: S(s), why: `One face is ${T} ÷ 6 = ${s * s} cm^2, and ${s} × ${s} = ${s * s}.` },
          [['gave-the-area-of-a-face', S(s * s), `${s * s} cm^2 is the area of one face. Find the number that makes ${s * s} when you multiply it by itself.`], s % 2 === 0 && s !== 4 && s > 2 && ['divided-by-4', S((s * s) / 4), `This divides the area of one face by 4. ${(s * s) / 4} × ${(s * s) / 4} is not ${s * s}.`], s % 2 === 0 && s > 2 && ['halved', S((s * s) / 2), `This halves the area of one face. ${(s * s) / 2} × ${(s * s) / 2} is not ${s * s}.`], ['one-too-many', S(s + 1), `${s + 1} × ${s + 1} = ${(s + 1) * (s + 1)}, but one face is ${s * s} cm^2.`], s > 2 && ['one-too-few', S(s - 1), `${s - 1} × ${s - 1} = ${(s - 1) * (s - 1)}, but one face is ${s * s} cm^2.`]]);
      },
      'missing-face': (r) => {
        const D = dims(r); if (!D) return null; const [l, w, h] = D, f = [sz(l, w), sz(l, h), sz(w, h)], m = r.int(0, 2), o = [0, 1, 2].filter((i) => i !== m), five = r.shuffle([f[m], f[o[0]], f[o[0]], f[o[1]], f[o[1]]]);
        return { q: `Sam has cut out 5 faces for the net of a cuboid:\n${five.join(',  ')}\nWhich face is missing?`, a: f[m], x: o.map((i) => ['already-a-pair', f[i], 'There are already two of these. Look for the size that has only one.']), why: `The faces come in matching pairs. There is only one ${f[m]} face.` };
      },
    },
    spot: {
      'forgot-to-double': (r) => {
        const D = dims(r); if (!D) return null; const [l, w, h] = D, A = l * w, B = l * h, C = w * h, s = A + B + C;
        return { q: 'Find the total area of the net of this cuboid.', diagram: isoPic(l, w, h), lines: [`Top ${A} cm^2, front ${B} cm^2, end ${C} cm^2`, maybe(r, `${A} + ${B} + ${C} = ${s}`), ['That is all of the faces'], `Total area: ${s} cm^2`], got: `${s} cm^2`, a: `${2 * s} cm^2`, why: 'A cuboid has 6 faces. The bottom, the back and the other end are missing.', fix: ['There are two of each face', `Total area: 2 × ${s} = ${2 * s} cm^2`] };
      },
      'multiplied-the-lengths': (r) => {
        const D = dims(r); if (!D) return null; const [l, w, h] = D, A = l * w, B = l * h, C = w * h, s = A + B + C; if (l * w * h === 2 * s) return null;
        return { q: 'Find the total area of the net of this cuboid.', diagram: isoPic(l, w, h), lines: [[`Total area = ${l} × ${w} × ${h}`], `${l} × ${w} = ${A}`, `${A} × ${h} = ${l * w * h}`, `Answer: ${l * w * h} cm^2`].filter((_, i) => i !== 1 || r.chance(0.6)), got: `${l * w * h} cm^2`, a: `${2 * s} cm^2`, why: 'Multiplying the three lengths does not give the area. Find the area of each face, then add.', fix: [`Total area = 2 × (${A} + ${B} + ${C})`, `Answer: ${2 * s} cm^2`] };
      },
      'wrong-size-for-the-ends': (r) => {
        const D = dims(r); if (!D) return null; const [l, w, h] = D, A = l * w, B = l * h, C = w * h, s = A + B + w * w, L = [`Top: ${l} × ${w} = ${A}`, `Front: ${l} × ${h} = ${B}`];
        return { q: 'Find the total area of the net of this cuboid.', diagram: isoPic(l, w, h), lines: [...L, [`The ends are ${w} cm by ${w} cm: ${w * w}`], `2 × (${A} + ${B} + ${w * w}) = ${2 * s}`, `Answer: ${2 * s} cm^2`], got: `${2 * s} cm^2`, a: `${2 * (A + B + C)} cm^2`, why: `The cuboid is ${h} cm tall, so each end is ${w} cm by ${h} cm.`, fix: [`The ends are ${w} cm by ${h} cm: ${C}`, `2 × (${A} + ${B} + ${C}) = ${2 * (A + B + C)}`, `Answer: ${2 * (A + B + C)} cm^2`] };
      },
      'missed-top-and-bottom': (r) => {
        const D = dims(r); if (!D) return null; const [l, w, h] = D, A = l * w, B = l * h, C = w * h, s = 2 * (B + C);
        return { q: `A cuboid is ${l} cm long, ${w} cm wide and ${h} cm tall. Find the total area of its net.`, lines: [['The net has 4 faces'], `Front and back: 2 × ${B} = ${2 * B}`, `Two ends: 2 × ${C} = ${2 * C}`, `Total area: ${2 * B} + ${2 * C} = ${s} cm^2`], got: `${s} cm^2`, a: `${s + 2 * A} cm^2`, why: 'A cuboid has 6 faces. The top and the bottom are missing.', fix: [`The net has 6 faces. Top and bottom: 2 × ${A} = ${2 * A}`, `Total area: ${2 * B} + ${2 * C} + ${2 * A} = ${s + 2 * A} cm^2`] };
      },
      'wrong-edge-of-a-cube': (r) => {
        const s = r.int(3, 10), T = 6 * s * s, half = s % 2 === 0, q = half ? 2 : 1, bad = half ? (s * s) / 2 : s * s;
        return { q: `The net of a cube has a total area of ${cm2(T)}. How long is each edge of the cube?`, lines: [maybe(r, 'A cube has 6 equal faces'), `One face: ${T} ÷ 6 = ${s * s} cm^2`, [half ? `Each edge is half of ${s * s}` : `The edge is the same as the area of a face`], `Each edge is ${bad} cm`], got: `${bad} cm`, a: `${s} cm`, why: `A face with edges of ${bad} cm has an area of ${bad} × ${bad} = ${bad * bad} cm^2.`, fix: [`${s} × ${s} = ${s * s}`, `Each edge is ${s} cm`] };
      },
    },
  });

  /* ---------- cube nets: roll a cube over the squares ---------- */
  const OPP = [1, 0, 3, 2, 5, 4];
  const roll = ([b, t, n, s, e, w], dir) => (dir === 'E' ? [e, w, n, s, t, b] : dir === 'W' ? [w, e, n, s, b, t] : dir === 'N' ? [n, s, t, b, e, w] : [s, n, b, t, e, w]);
  const key = (c) => c[0] + ',' + c[1];
  /** the cube's position [bottom, top, north, south, east, west] on each cell, rolling from cell 0 */
  function states(cells) {
    const idx = new Map(cells.map((c, i) => [key(c), i])), st = Array(cells.length).fill(null), q = [0]; st[0] = [0, 1, 2, 3, 4, 5];
    while (q.length) { const i = q.shift(), [x, y] = cells[i]; for (const [dx, dy, dir] of [[1, 0, 'E'], [-1, 0, 'W'], [0, -1, 'N'], [0, 1, 'S']]) { const j = idx.get(key([x + dx, y + dy])); if (j == null || st[j]) continue; st[j] = roll(st[i], dir); q.push(j); } }
    return st;
  }
  const faces = (cells) => states(cells).map((s) => s[0]);
  const has2x2 = (cells) => { const s = new Set(cells.map(key)); return cells.some(([x, y]) => s.has(key([x + 1, y])) && s.has(key([x, y + 1])) && s.has(key([x + 1, y + 1]))); };
  const isNet = (cells) => cells.length === 6 && !has2x2(cells) && new Set(faces(cells)).size === 6;
  const touch = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1;
  const inLine = (a, b, n) => (a[0] === b[0] && Math.abs(a[1] - b[1]) === n) || (a[1] === b[1] && Math.abs(a[0] - b[0]) === n);
  /** the longest straight row of squares */
  const longest = (cells) => { const s = new Set(cells.map(key)); let m = 1; for (const [x, y] of cells) for (const [dx, dy] of [[1, 0], [0, 1]]) { let k = 1; while (s.has(key([x + dx * k, y + dy * k]))) k++; m = Math.max(m, k); } return m; };
  /** random shape of N squares, in a box of 5 by 4, that passes the test */
  function shape(r, ok, N = 6) {
    for (let t = 0; t < 4000; t++) {
      const cells = [[0, 0]];
      while (cells.length < N) { const [x, y] = r.pick(cells), [dx, dy] = r.pick([[1, 0], [-1, 0], [0, 1], [0, -1]]); if (!cells.some((c) => c[0] === x + dx && c[1] === y + dy)) cells.push([x + dx, y + dy]); }
      const mx = Math.min(...cells.map((c) => c[0])), my = Math.min(...cells.map((c) => c[1])), v = cells.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
      if (Math.max(...v.map((c) => c[0])) > 4 || Math.max(...v.map((c) => c[1])) > 3 || !ok(v)) continue;
      return v;
    }
    return null;
  }
  /** the same key for two shapes that are turns or reflections of each other */
  const shapeKey = (cells) => { const keys = []; for (let k = 0; k < 8; k++) { const t = cells.map(([x, y]) => { let [u, v] = k & 4 ? [y, x] : [x, y]; if (k & 1) u = -u; if (k & 2) v = -v; return [u, v]; }), mx = Math.min(...t.map((c) => c[0])), my = Math.min(...t.map((c) => c[1])); keys.push(t.map(([x, y]) => x - mx + ',' + (y - my)).sort().join(' ')); } return keys.sort()[0]; };
  const cellsDraw = (d, cells, x, y, u, labels) => cells.forEach(([cx, cy], i) => { d.poly([[x + cx * u, y + cy * u], [x + (cx + 1) * u, y + cy * u], [x + (cx + 1) * u, y + (cy + 1) * u], [x + cx * u, y + (cy + 1) * u]], { fill: NETF, w: 0.45 }); if (labels && labels[i]) lab(d, labels[i], x + (cx + 0.5) * u, y + (cy + 0.5) * u, { size: 9 }); });
  const sizeOf = (cells) => [Math.max(...cells.map((c) => c[0])) + 1, Math.max(...cells.map((c) => c[1])) + 1];
  const where = (cells) => { const [, R] = sizeOf(cells); return Array.from({ length: R }, (_, y) => `row ${y + 1}: ${cells.filter((c) => c[1] === y).map((c) => `column ${c[0] + 1}`).join(', ')}`).join('; '); };
  const cubePic = (cells, labels) => { const [C, R] = sizeOf(cells), u = 10; return { w: C * u + 4, h: R * u + 4, alt: `${cells.length} squares joined edge to edge. Squares in ${where(cells)}.${labels ? ` Labels in order: ${labels.filter(Boolean).join(', ')}.` : ''}`, draw: (d) => cellsDraw(d, cells, 2, 2, u, labels) }; };
  /** picture answer: every shape is drawn in the same frame, 5 squares by 4 */
  const smallPic = (cells) => { const [C, R] = sizeOf(cells), u = 7.4; return { w: 40, h: 4 * u + 3, alt: `Squares in ${where(cells)}`, draw: (d) => cellsDraw(d, cells, 20 - (C * u) / 2, 1.5 + ((4 - R) * u) / 2, u) }; };

  /* ---------- corners of a cube net ---------- */
  /** for each corner point "x,y" of the net: a key for the cube corner it folds onto */
  const netCorners = (cells) => { const at = new Map(), st = states(cells); cells.forEach(([x, y], i) => { const [b, , n, s, e, w] = st[i]; [[x, y, n, w], [x + 1, y, n, e], [x, y + 1, s, w], [x + 1, y + 1, s, e]].forEach(([px, py, f, g]) => at.set(px + ',' + py, [b, f, g].sort().join(''))); }); return at; };
  const QUAD = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
  const gaps = (cells, [x, y]) => { const has = new Set(cells.map(key)); return QUAD.filter(([sx, sy]) => !has.has(key([x + (sx < 0 ? -1 : 0), y + (sy < 0 ? -1 : 0)]))); };
  /** inside corners of a net: [O, P, Q], where the edges O–P and O–Q fold together, so P and Q meet */
  const bends = (cells) => [...netCorners(cells).keys()].map((k) => k.split(',').map(Number)).filter((p) => gaps(cells, p).length === 1).map((p) => { const [g] = gaps(cells, p); return [p, [p[0] + g[0], p[1]], [p[0], p[1] + g[1]]]; });
  const cornerPic = (cells, pts) => { const [C, R] = sizeOf(cells), u = 10; return { w: C * u + 13, h: R * u + 13, alt: `A net of a cube made of 6 squares, in ${where(cells)}. Four corners of the squares are marked ${pts.map((p) => p[1]).join(', ')}.`, draw: (d) => {
    cellsDraw(d, cells, 6.5, 6.5, u);
    pts.forEach(([p, s]) => { let vx = 0, vy = 0; gaps(cells, p).forEach(([a, b]) => { vx += a; vy += b; }); const L = Math.hypot(vx, vy) || 1, X = 6.5 + p[0] * u, Y = 6.5 + p[1] * u; d.circle(X, Y, 0.9, { fill: INK }); lab(d, s, X + (vx / L) * 3.8, Y + (vy / L) * 3.8, { size: 8.5, bold: true }); });
  } }; };
  /** a dice net: number for each face, opposite faces add up to 7 */
  const dice = (r) => { const cells = shape(r, isNet), f = faces(cells), pairs = r.shuffle([[1, 6], [2, 5], [3, 4]]).map((p) => r.shuffle(p)), num = f.map((g) => pairs[Math.floor(g / 2)][g % 2]), opp = f.map((g) => f.indexOf(OPP[g])); return { cells, f, num, opp }; };

  /* ===================== 5.07.03 Which nets fold into solids ===================== */
  const notNet = (c) => c.length === 6 && !isNet(c);
  play('5.07.03', {
    quick: {
      'which-is-a-net': (r) => {
        const a = shape(r, isNet), b = shape(r, (c) => notNet(c) && has2x2(c)), c = shape(r, (s) => notNet(s) && !has2x2(s)); if (!a || !b || !c) return null; const x = r.chance(0.5) ? [b, c] : [c, shape(r, (s) => notNet(s) && !has2x2(s) && shapeKey(s) !== shapeKey(c))]; if (!x[1]) return null;
        const W = (s) => (has2x2(s) ? ['has-a-2-by-2-block', 'This has a 2 by 2 block of squares. A block like that cannot fold into a cube.'] : longest(s) >= 5 ? ['row-of-5', `This has a row of ${longest(s)} squares. After 4 squares the row is back at the start, so 2 squares land on the same face.`] : ['two-land-together', 'Two squares land on the same face, so one face stays open.']);
        return { q: 'Which of these shapes folds into a cube?', a: 'folds into a cube', x: x.map((s, i) => [W(s)[0], i ? 'does not fold into a cube' : 'cannot make a cube', W(s)[1]]), pics: [a, ...x].map(smallPic), why: 'When you fold it, all 6 squares land on different faces.' };
      },
      'which-is-not-a-net': (r) => {
        const bl = r.chance(0.4), a = shape(r, (s) => notNet(s) && has2x2(s) === bl), b = shape(r, isNet), c = b && shape(r, (s) => isNet(s) && shapeKey(s) !== shapeKey(b)); if (!a || !c) return null;
        return { q: 'Which of these shapes does **not** fold into a cube?', a: 'does not make a cube', x: [b, c].map((s, i) => ['did-not-try-the-fold', i ? 'folds into a cube' : 'makes a cube', `This does fold into a cube${longest(s) < 4 ? ', even though it does not have a row of 4 squares' : ''}. All 6 squares land on different faces.`]), pics: [a, b, c].map(smallPic), why: has2x2(a) ? 'It has a 2 by 2 block of squares. A block like that cannot fold into a cube.' : longest(a) >= 5 ? `It has a row of ${longest(a)} squares. A cube only has 4 faces in a ring, so 2 squares land on the same face.` : 'Two squares land on the same face, so one face stays open.' };
      },
      'opposite-face': (r) => {
        const { cells, opp } = dice(r), L = r.shuffle(['P', 'Q', 'R', 'S', 'T', 'U']), i = r.int(0, 5), o = opp[i], line = inLine(cells[i], cells[o], 2), rest = [0, 1, 2, 3, 4, 5].filter((j) => j !== i && j !== o), T = r.shuffle(rest.filter((j) => touch(cells[i], cells[j]))), N = r.shuffle(rest.filter((j) => !touch(cells[i], cells[j]))), pick = [...T.slice(0, 1), ...N, ...T.slice(1)].slice(0, 2);
        return { q: `This net folds to make a cube. Which face is opposite face ${L[i]}?`, diagram: cubePic(cells, L), a: L[o], x: pick.map((j) => (touch(cells[i], cells[j]) ? ['next-to-it', L[j], `${L[j]} is joined to ${L[i]} in the net, so they are next to each other on the cube.`] : inLine(cells[i], cells[j], 3) ? ['two-squares-between', L[j], `There are 2 squares between ${L[i]} and ${L[j]}. Opposite faces in a row have 1 square between them.`] : ['folds-next-to-it', L[j], `When you fold the net, ${L[j]} shares an edge with ${L[i]}.`])), why: line ? `${L[i]} and ${L[o]} are in a row with one square between them, so they are opposite.` : `Fold the net. ${L.filter((_, j) => rest.includes(j)).sort().join(', ')} all share an edge with ${L[i]}, so ${L[o]} is opposite.` };
      },
      'dice-number': (r) => {
        const { cells, num, opp } = dice(r), i = r.int(0, 5), o = opp[i], rest = [0, 1, 2, 3, 4, 5].filter((j) => j !== i && j !== o), shown = rest.reduce((A, j) => (A.length < 2 && !A.includes(opp[j]) && !A.includes(j) ? [...A, j] : A), []), labels = cells.map((_, j) => (j === i ? 'p' : j === o || shown.includes(j) ? String(num[j]) : ''));
        return rank(r, { q: 'This is the net of a dice. Opposite faces of a dice add up to 7. Which number goes on the face marked p?', diagram: cubePic(cells, labels), a: String(num[i]), why: `p is opposite ${num[o]}, and 7 − ${num[o]} = ${num[i]}.` }, [...shown.map((j) => ['wrong-opposite-face', String(7 - num[j]), `This is 7 − ${num[j]}, but ${num[j]} is not opposite p. It folds to a face next to p.`]), ['same-number', String(num[o]), `${num[o]} is the number opposite p. The two numbers must add up to 7.`]]);
      },
      'corners-that-meet': (r) => {
        const cells = shape(r, isNet), at = netCorners(cells), [, P, Q] = r.pick(bends(cells)), kP = at.get(key(P)), far = (k) => { const [x, y] = k.split(',').map(Number); return Math.hypot(x - P[0], y - P[1]); };
        const near = r.shuffle([...at.keys()].filter((k) => at.get(k) !== kP && gaps(cells, k.split(',').map(Number)).length > 0).sort((a, b) => far(a) - far(b)).slice(0, 5)).slice(0, 2).map((k) => k.split(',').map(Number)); if (near.length < 2) return null;
        const c = r.shuffle([Q, ...near]), L = (p) => 'QRS'[c.indexOf(p)];
        return { q: 'This net folds to make a cube. Which corner meets corner P?', diagram: cornerPic(cells, [[P, 'P'], ...c.map((p) => [p, L(p)])]), a: L(Q), x: near.map((p) => (Math.abs(p[0] - P[0]) + Math.abs(p[1] - P[1]) === 1 && Math.hypot(p[0] - P[0], p[1] - P[1]) === 1 ? ['other-end-of-an-edge', L(p), `${L(p)} is 1 edge away from P, and an edge does not get shorter when you fold.`] : ['folds-somewhere-else', L(p), `${L(p)} folds to a different corner of the cube. Look for an inside corner (an L-shaped bend) next to P.`])), why: `P and ${L(Q)} are at the two ends of an inside corner of the net. Those two edges fold together, so the ends meet.` };
      },
      'why-not': (r) => {
        const t = r.int(0, 2), block = 'It has a 2 by 2 block of squares', row = 'It has a row of 5 squares', num = 'It does not have 6 squares';
        const s = t === 0 ? shape(r, (c) => has2x2(c) && longest(c) < 5) : t === 1 ? shape(r, (c) => !has2x2(c) && longest(c) === 5) : shape(r, (c) => !has2x2(c) && longest(c) < 5, r.pick([5, 7])); if (!s) return null;
        const W = { [block]: ['no-block', 'Look for 4 squares that make a bigger square. There are none here.'], [row]: ['no-row-of-5', `The longest row here has ${longest(s)} squares.`], [num]: ['miscounted', 'Count the squares again. There are 6.'] }, a = [block, row, num][t];
        return { q: 'Why does this shape **not** fold into a cube?', diagram: cubePic(s), a, x: [block, row, num].filter((o) => o !== a).map((o) => [W[o][0], o, W[o][1]]), why: t === 0 ? 'Four faces would meet at one corner, but only 3 faces of a cube meet at a corner.' : t === 1 ? 'After 4 squares the row is back at the start, so 2 squares land on the same face.' : `A cube has 6 faces, but this shape has ${s.length} squares.` };
      },
    },
    spot: {
      'next-to-is-not-opposite': (r) => {
        const { cells, num, opp } = dice(r), i = r.int(0, 5), o = opp[i], j = r.shuffle([0, 1, 2, 3, 4, 5]).find((k) => k !== i && k !== o && touch(cells[i], cells[k])); if (j == null) return null;
        const labels = cells.map((_, k) => (k === i ? 'p' : k === o || k === j ? String(num[k]) : '')), L = ['Opposite faces add up to 7', [`p is opposite ${num[j]}`]];
        return { q: 'This is the net of a dice. Which number goes on the face marked p?', diagram: cubePic(cells, labels), lines: [...(r.chance(0.5) ? L : L.reverse()), `7 − ${num[j]} = ${7 - num[j]}`, `p = ${7 - num[j]}`], got: `p = ${7 - num[j]}`, a: `p = ${num[i]}`, why: `${num[j]} is joined to p in the net, so it is next to p on the dice, not opposite.`, fix: [`p is opposite ${num[o]}`, `7 − ${num[o]} = ${num[i]}, so p = ${num[i]}`] };
      },
      'same-number': (r) => {
        const { cells, num, opp } = dice(r), i = r.int(0, 5), o = opp[i], j = r.pick([0, 1, 2, 3, 4, 5].filter((k) => k !== i && k !== o)), labels = cells.map((_, k) => (k === i ? 'p' : k === o || k === j ? String(num[k]) : ''));
        return { q: 'This is the net of a dice. Which number goes on the face marked p?', diagram: cubePic(cells, labels), lines: r.chance(0.35) ? [`p is opposite ${num[o]}`, ['Opposite faces have the same number'], `p = ${num[o]}`] : [['Opposite faces have the same number'], `p is opposite ${num[o]}`, `p = ${num[o]}`], got: `p = ${num[o]}`, a: `p = ${num[i]}`, why: 'On a dice, every face has a different number. Opposite faces add up to 7.', fix: ['Opposite faces add up to 7', `7 − ${num[o]} = ${num[i]}, so p = ${num[i]}`] };
      },
      'any-6-squares': (r) => {
        const bl = r.chance(0.4), s = shape(r, (c) => notNet(c) && has2x2(c) === bl);
        return { q: 'Does this shape fold into a cube?', diagram: cubePic(s), lines: ['There are 6 squares', maybe(r, 'A cube has 6 faces'), ['Any 6 joined squares make a cube'], 'Answer: yes'], got: 'yes', a: 'no', why: has2x2(s) ? 'This shape has a 2 by 2 block of squares, and a block like that cannot fold into a cube.' : 'When you fold this shape, two squares land on the same face.', fix: [has2x2(s) ? 'It has a 2 by 2 block of squares' : 'Two squares land on the same face, so one face is open', 'Answer: no'] };
      },
      'only-a-cross': (r) => {
        const s = shape(r, (c) => isNet(c) && longest(c) < 4), t = shape(r, (c) => isNet(c)), c = r.chance(0.5) ? s : t; if (longest(c) === 4 && c.some((p) => [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([x, y]) => c.some((q) => q[0] === p[0] + x && q[1] === p[1] + y)))) return null;
        return { q: 'Does this shape fold into a cube?', diagram: cubePic(c), lines: [maybe(r, 'There are 6 squares'), 'The shape is not a cross', ['Only a cross folds into a cube'], 'Answer: no'], got: 'no', a: 'yes', why: 'There are 11 different nets of a cube. A cross is only one of them.', fix: ['All 6 squares land on different faces', 'Answer: yes'] };
      },
      'two-squares-between': (r) => {
        const cells = shape(r, (c) => isNet(c) && longest(c) === 4), L = r.shuffle(['P', 'Q', 'R', 'S', 'T', 'U']); let i, j; do { i = r.int(0, 5); j = r.int(0, 5); } while (i === j || !inLine(cells[i], cells[j], 3)); const f = faces(cells), o = f.indexOf(OPP[f[i]]);
        return { q: `This net folds to make a cube. Which face is opposite face ${L[i]}?`, diagram: cubePic(cells, L), lines: [maybe(r, `${L[i]} is at the end of a row of 4`), 'Opposite faces in a row have 1 square between them', [`${L[i]} and ${L[j]} have 1 square between them`], `${L[j]} is opposite ${L[i]}`], got: `${L[j]} is opposite`, a: `${L[o]} is opposite`, why: `There are 2 squares between ${L[i]} and ${L[j]}. The row bends round, so they end up next to each other.`, fix: [`${L[i]} and ${L[o]} have 1 square between them`, `${L[o]} is opposite ${L[i]}`] };
      },
    },
  });
})();
