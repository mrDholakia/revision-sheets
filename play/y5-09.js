/* Quick test and Spot the mistake · Year 5 · Unit 5.09 Area, Perimeter and Volume */
(function () {
  const { play, maybe, fmt: F } = RS;
  const N = (v) => { const s = F.n(F.round(v, 4), { sep: Math.abs(v) >= 10000 }); return Math.abs(v) >= 10000 ? s.replace(/ /g, ',') : s; };
  const FILL = [226, 235, 250], FILL2 = [250, 228, 205];
  const TOP = [238, 242, 250], FRONT = [196, 212, 236], RIGHT = [150, 172, 208];
  const lab = (d, s, x, y, o = {}) => d.text(s, x, y, Object.assign({ size: 8 }, o));
  const rad = (a) => (a * Math.PI) / 180;
  const C30 = Math.cos(Math.PI / 6);
  const NAME = { 3: 'triangle', 4: 'quadrilateral', 5: 'pentagon', 6: 'hexagon', 7: 'heptagon', 8: 'octagon', 9: 'nonagon', 10: 'decagon' };
  const art = (w) => (/^[aeiou]/.test(w) ? 'an ' : 'a ') + w;
  const Art = (w) => art(w).replace(/^a/, 'A');
  const sum = (a) => a.reduce((p, q) => p + q, 0);
  const an = (v) => ([8, 11, 18].includes(v) ? 'an ' : 'a ') + v;
  const uniq = (a) => new Set(a).size === a.length;
  const cubes = (k) => `${k} cube${k === 1 ? '' : 's'}`;

  /* ---------- drawing helpers ---------- */
  /** convex polygon with k sides (maths coords, unit size); regular or irregular */
  function polyPts(r, k, regular) {
    for (let t = 0; t < 500; t++) {
      const base = r.int(0, 359);
      const pts = Array.from({ length: k }, (_, i) => { const a = rad(base + (i * 360) / k + (regular ? 0 : (r.next() - 0.5) * 0.5 * (360 / k))), R = regular ? 1 : 0.7 + 0.3 * r.next(); return [R * Math.cos(a), R * Math.sin(a)]; });
      if (regular) return pts;
      let ok = true;
      for (let i = 0; i < k && ok; i++) {
        const a = pts[(i + k - 1) % k], b = pts[i], c = pts[(i + 1) % k], u = [a[0] - b[0], a[1] - b[1]], v = [c[0] - b[0], c[1] - b[1]];
        const cross = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]), ang = (Math.acos((u[0] * v[0] + u[1] * v[1]) / Math.hypot(...u) / Math.hypot(...v)) * 180) / Math.PI;
        if (cross <= 0 || ang > 158 || Math.hypot(...v) < 0.35) ok = false;
      }
      if (ok) return pts;
    }
    return polyPts(r, k, true);
  }
  function fitDraw(d, pts, cx, cy, w, h) {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), s = Math.min(w / (Math.max(...xs) - Math.min(...xs)), h / (Math.max(...ys) - Math.min(...ys)));
    const mx = (Math.max(...xs) + Math.min(...xs)) / 2, my = (Math.max(...ys) + Math.min(...ys)) / 2;
    d.poly(pts.map(([x, y]) => [cx + (x - mx) * s, cy - (y - my) * s]), { fill: FILL, w: 0.4 });
  }
  const spin = (pts, a) => pts.map(([x, y]) => [x * Math.cos(rad(a)) - y * Math.sin(rad(a)), x * Math.sin(rad(a)) + y * Math.cos(rad(a))]);
  const shape = (pts, S = 40) => ({ w: S, h: S, alt: 'A closed shape with straight sides', draw: (d) => fitDraw(d, pts, S / 2, S / 2, S - 6, S - 6) });
  /** polygon from edge directions (degrees) and lengths */
  const walk = (dirs, lens) => { let p = [0, 0]; return dirs.map((a, i) => { const q = p; p = [p[0] + lens[i] * Math.cos(rad(a)), p[1] + lens[i] * Math.sin(rad(a))]; return q; }); };
  /** rectangle to scale with its length below and its width at the left */
  const rect = (l, w, ls, ws, o = {}) => { const ratio = o.ratio || l / w, bw = Math.min(42, 26 * ratio), bh = bw / ratio; return { w: 62, h: bh + 9, alt: `A rectangle labelled ${ls} along the bottom and ${ws} up the side${o.in ? ', with ' + o.in.replace('²', ' squared') + ' written inside' : ''}`, draw: (d) => {
    const x = 16; d.poly([[x, 2], [x + bw, 2], [x + bw, 2 + bh], [x, 2 + bh]], { fill: FILL }); lab(d, ls, x + bw / 2, bh + 5.4); lab(d, ws, x - 1.6, 2 + bh / 2, { align: 'right' }); if (o.in) lab(d, o.in, x + bw / 2, 2 + bh / 2);
  } }; };
  /** Rectilinear polygon (units, y up) drawn in a box; labels: one string per edge (or ''); inside: edges labelled on the inner side */
  function rectilinear(d, pts, labels, bw, bh, inside) {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), W = Math.max(...xs), H = Math.max(...ys), k = Math.min((bw - 24) / W, (bh - 10) / H);
    const ox = (bw - W * k) / 2, oy = 4 + (bh - 10 - H * k) / 2 + H * k, S = ([x, y]) => [ox + x * k, oy - y * k];
    const area = sum(pts.map((p, i) => { const q = pts[(i + 1) % pts.length]; return p[0] * q[1] - q[0] * p[1]; })), sg = area > 0 ? 1 : -1;
    d.poly(pts.map(S), { fill: FILL });
    pts.forEach((p, i) => {
      const q = pts[(i + 1) % pts.length], t = labels[i]; if (!t) return;
      const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy), io = inside.includes(i) ? -1 : 1, nx = (io * sg * dy) / L, ny = (-io * sg * dx) / L;
      const m = S([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]); lab(d, t, m[0] + nx * 1.6, m[1] - ny * 3, { align: nx > 0.5 ? 'left' : nx < -0.5 ? 'right' : 'center' });
    });
  }
  /** isometric solid from a heights grid (row 0 = back) */
  const iso = (Hg, alt, bw = 50, bh = 40) => ({ w: bw, h: bh, alt, draw: (d) => {
    const R = Hg.length, C = Hg[0].length, M = Math.max(1, ...[].concat(...Hg)), s = Math.min((bw - 2) / ((C + R) * C30), (bh - 2) / ((C + R) / 2 + M), 7);
    const W = (C + R) * C30 * s, Ht = ((C + R) / 2 + M) * s, ox = (bw - W) / 2 + R * C30 * s, oy = (bh - Ht) / 2 + M * s;
    const P = (X, Y, Z) => [ox + (X - Y) * C30 * s, oy + (X + Y) * 0.5 * s - Z * s], all = [];
    Hg.forEach((row, Y) => row.forEach((hh, X) => { for (let Z = 0; Z < hh; Z++) all.push([X, Y, Z]); }));
    all.sort((a, b) => a[0] + a[1] + a[2] - (b[0] + b[1] + b[2]));
    for (const [X, Y, Z] of all) {
      d.poly([P(X, Y, Z + 1), P(X + 1, Y, Z + 1), P(X + 1, Y + 1, Z + 1), P(X, Y + 1, Z + 1)], { fill: TOP, w: 0.3 });
      d.poly([P(X, Y + 1, Z), P(X + 1, Y + 1, Z), P(X + 1, Y + 1, Z + 1), P(X, Y + 1, Z + 1)], { fill: FRONT, w: 0.3 });
      d.poly([P(X + 1, Y, Z), P(X + 1, Y + 1, Z), P(X + 1, Y + 1, Z + 1), P(X + 1, Y, Z + 1)], { fill: RIGHT, w: 0.3 });
    }
  } });
  /** heights never taller towards the front or the right, all at least 1, so every cube is accounted for */
  function stairs(r, R, C, maxH) {
    for (let t = 0; t < 200; t++) {
      const g = [];
      for (let i = 0; i < R; i++) { g.push([]); for (let j = 0; j < C; j++) { const cap = Math.min(i ? g[i - 1][j] : maxH, j ? g[i][j - 1] : maxH); g[i].push(i === 0 && j === 0 ? maxH : r.int(1, cap)); } }
      const f = [].concat(...g); if (new Set(f).size >= 2 && sum(f) < R * C * maxH) return g;
    }
    return null;
  }
  /** how many cubes, and how many square faces, can be seen in the drawing */
  function seen(g) {
    let c = 0, faces = 0;
    g.forEach((row, Y) => row.forEach((h, X) => { for (let Z = 0; Z < h; Z++) { const k = (Z === h - 1) + (Y + 1 >= g.length || g[Y + 1][X] <= Z) + (X + 1 >= row.length || row[X + 1] <= Z); faces += k; if (k) c++; } }));
    return { cubes: c, faces };
  }
  /** cuboid drawn isometrically with labelled edges */
  const box = (l, w, h, labels) => ({ w: 60, h: 36, alt: `A cuboid with edges labelled ${labels.join(', ')}`, draw: (d) => {
    const bw = 60, bh = 36, s = Math.min((bw - 18) / ((l + w) * C30), (bh - 7) / ((l + w) / 2 + h), 5.5), ox = 9 + (bw - 18 - (l + w) * C30 * s) / 2 + w * C30 * s, oy = 1 + h * s;
    const P = (X, Y, Z) => [ox + (X - Y) * C30 * s, oy + (X + Y) * 0.5 * s - Z * s];
    d.poly([P(0, 0, h), P(l, 0, h), P(l, w, h), P(0, w, h)], { fill: TOP }); d.poly([P(0, w, 0), P(l, w, 0), P(l, w, h), P(0, w, h)], { fill: FRONT }); d.poly([P(l, 0, 0), P(l, w, 0), P(l, w, h), P(l, 0, h)], { fill: RIGHT });
    const a = P(l / 2, w, 0), b = P(l, w / 2, 0), c = P(0, w, h / 2);
    lab(d, labels[0], a[0] - 1.5, a[1] + 3, { align: 'right' }); lab(d, labels[1], b[0] + 2, b[1] + 3, { align: 'left' }); lab(d, labels[2], c[0] - 1.5, c[1], { align: 'right' });
  } });

  /* ---------- 5.09.01 Naming polygons ---------- */
  const NEAR = { 5: [6, 7], 6: [5, 8], 7: [6, 8], 8: [7, 6], 9: [8, 10], 10: [9, 8] };
  /** irregular shapes that do not look like the regular one of the same name */
  const ODD = {
    5: [[[0, 0], [2, 0], [2, 2], [1, 1.1], [0, 2]], [[0, 0], [2, 0], [2, 1.3], [1, 2.3], [0, 1.3]]],
    6: [[[0, 0], [3, 0], [3, 1], [1, 1], [1, 3], [0, 3]], [[0, 0], [1.4, 0], [2.4, 1.2], [1.4, 2.4], [0, 2.4], [1, 1.2]]],
    7: [[[0, 0.7], [1.5, 0.7], [1.5, 0], [3, 1.2], [1.5, 2.4], [1.5, 1.7], [0, 1.7]]],
    8: [[[1, 0], [2, 0], [2, 2], [3, 2], [3, 3], [0, 3], [0, 2], [1, 2]], [[0, 0], [3, 0], [3, 3], [2, 3], [2, 1], [1, 1], [1, 3], [0, 3]]],
  };
  const SQUEEZE = { 4: [0, 60], 6: [0, 32, 148], 8: [0, 24, 90, 156] };

  play('5.09.01', {
    quick: {
      'name-the-shape': (r) => {
        const k = r.int(5, 10), P = polyPts(r, k, false), w = NEAR[k];
        return { q: 'What is the name of this shape?', diagram: shape(P, 44), a: Art(NAME[k]),
          x: w.map((v) => ['wrong-count-or-name', Art(NAME[v]), `${Art(NAME[v])} has ${v} sides. Mark a starting corner and count again.`]), why: `The shape has ${k} straight sides, so it is ${art(NAME[k])}.` };
      },
      'how-many-corners': (r) => {
        const k = r.int(5, 10), w = r.pick(['sides', 'vertices (corners)']), nm = (v) => Art(NAME[v]);
        return { q: `How many ${w} does ${art(NAME[k])} have?`, a: String(k), x: NEAR[k].map((v) => ['mixed-up-names', String(v), `${nm(v)} has ${v}, not ${art(NAME[k])}.`]), why: `${nm(k)} has ${k} sides. The number of vertices is the same as the number of sides.` };
      },
      'perimeter-and-side': (r) => {
        const k = r.int(5, 10), s = r.int(5, 10); if (s === k) return null; const o = r.pick(NEAR[k].filter((v) => v !== s));
        return { q: `A regular polygon has a perimeter of ${k * s} cm. Each side is ${s} cm.\nWhat is the polygon?`, a: `A regular ${NAME[k]}`,
          x: [['used-side-length', `A regular ${NAME[s]}`, `${s} cm is the length of each side, not the number of sides.`], ['mixed-up-names', `A regular ${NAME[o]}`, `${Art(NAME[o])} has ${o} sides. ${k * s} ÷ ${s} is not ${o}.`]],
          why: `${k * s} ÷ ${s} = ${k} sides. A polygon with ${k} sides is ${art(NAME[k])}.` };
      },
      'which-is-regular': (r) => {
        const k = r.pick([4, 6, 8]), D = Array.from({ length: k }, (_, i) => (i * 360) / k), sq = SQUEEZE[k], a = r.chance(0.2) ? 0 : r.int(10, 80), long = D.map((_, i) => (i % (k / 2) === 0 ? 2.1 : 1));
        return { q: 'Which shape is **regular**?', a: 'all sides and all angles equal', form: true,
          x: [['equal-angles-only', 'equal angles but different sides', 'The angles are all equal, but some sides are longer than others.'], ['equal-sides-only', 'equal sides but different angles', 'The sides are all equal, but the angles are not.']],
          pics: [shape(spin(walk(D, D.map(() => 1)), a)), shape(spin(walk(D, long), r.int(0, 89))), shape(spin(walk([...sq, ...sq.map((v) => v + 180)], D.map(() => 1)), r.int(0, 89)))],
          why: 'In a regular shape all the sides are equal **and** all the angles are equal.' };
      },
      'lines-of-symmetry': (r) => {
        const k = r.int(3, 10), even = k % 2 === 0, nm = k === 3 ? 'an equilateral triangle' : k === 4 ? 'a square' : `a regular ${NAME[k]}`;
        return { q: `How many lines of symmetry does ${nm} have?`, a: String(k),
          x: [even ? ['corner-to-corner-only', String(k / 2), `This counts only half of them. Some lines go through corners and some go through the middles of sides.`] : ['upright-line-only', '1', 'This counts only one line. There is a line through every corner.'], r.chance(0.6) ? ['counted-both-ends', String(2 * k), 'This counts each line twice, once at each end.'] : ['one-short', String(k - 1), `One line is missing. There are as many lines as sides.`]],
          why: `${nm[0].toUpperCase() + nm.slice(1)} has ${k} equal sides. A regular polygon has as many lines of symmetry as sides.` };
      },
      'which-picture': (r) => {
        const k = r.int(5, 8), o = r.pick([5, 6, 7, 8].filter((v) => v !== k)), g = r.pick([k - 1, k + 1].filter((v) => v > 4 && v !== o)); if (!g) return null;
        const O = (v) => shape(spin(r.pick(ODD[v]), 90 * r.int(0, 3) + r.pick([-12, 0, 12])));
        return { q: `Which shape is ${art(NAME[k])}?`, a: `irregular shape with ${k} sides`, form: true,
          x: [['must-look-regular', `regular shape with ${g} sides`, `This looks regular, but it has ${g} sides. ${Art(NAME[k])} does not have to be regular.`], ['wrong-count', `irregular shape with ${o} sides`, `This shape has ${o} sides. Mark a starting corner and count again.`]],
          pics: [O(k), shape(polyPts(r, g, true)), O(o)], why: `${Art(NAME[k])} has ${k} straight sides. The sides do not have to be equal.` };
      },
    },
    spot: {
      'wrong-name-for-number': (r) => {
        const k = r.int(5, 10), s = r.int(3, 12), o = r.pick(NEAR[k]); if (o === s) return null;
        return { q: `A regular polygon has a perimeter of ${k * s} cm. Each side is ${s} cm. Name the polygon.`, lines: [`${k * s} ÷ ${s} = ${k}`, maybe(r, `It has ${k} sides`), [`A shape with ${k} sides is ${art(NAME[o])}`], `Answer: a regular ${NAME[o]}`], got: `a regular ${NAME[o]}`, a: `a regular ${NAME[k]}`,
          why: `The number of sides is right, but the name is wrong. ${Art(NAME[o])} has ${o} sides.`, fix: [`A shape with ${k} sides is ${art(NAME[k])}`, `Answer: a regular ${NAME[k]}`] };
      },
      'names-need-equal-sides': (r) => {
        const k = r.int(5, 10), c = r.pick(['all of different lengths', 'some longer than others', 'not all the same length']);
        return { q: `A shape has ${k} straight sides, ${c}. Is it ${art(NAME[k])}?`, lines: [maybe(r, `It has ${k} sides`), [`${Art(NAME[k])} must have ${k} equal sides`], maybe(r, 'These sides are not all equal'), `No, it is not ${art(NAME[k])}`], got: 'No', a: 'Yes',
          why: `The name depends only on the number of sides. The sides do not have to be equal.`, fix: [`${Art(NAME[k])} has ${k} straight sides of any length`, `Yes, it is an irregular ${NAME[k]}`] };
      },
      'half-the-lines': (r) => {
        const k = r.pick([4, 6, 8, 10]), nm = k === 4 ? 'square' : `regular ${NAME[k]}`, s = r.int(3, 12);
        return { q: `A ${nm} has sides of ${s} cm. Find its perimeter and its number of lines of symmetry.`, lines: [`Perimeter = ${k} × ${s} = ${k * s} cm`, `It has ${k} sides`, [`A ${nm} has half as many lines of symmetry as sides`], `Answer: ${k * s} cm and ${k / 2} lines`], got: `${k / 2} lines`, a: `${k} lines`,
          why: `Only the lines through the corners were counted. There are also lines through the middles of the sides.`, fix: [`A ${nm} has as many lines of symmetry as sides`, `Answer: ${k * s} cm and ${k} lines`] };
      },
      'equal-sides-is-enough': (r) => {
        const s = r.int(3, 12), a = 5 * r.int(9, 16), rh = r.chance(0.5), w = r.int(2, s - 1);
        if (rh) return { q: `A quadrilateral has four sides of ${s} cm. Its angles are ${a}°, ${180 - a}°, ${a}° and ${180 - a}°. Is it regular?`, lines: [maybe(r, `All the sides are ${s} cm, so they are equal`), ['A shape is regular if all its sides are equal'], 'Yes, it is regular'], got: 'Yes', a: 'No', why: `The angles must all be equal too. ${a}° and ${180 - a}° are different.`, fix: ['A regular shape has equal sides and equal angles', 'No, it is not regular'] };
        return { q: `A rectangle is ${s} cm by ${w} cm. Is it a regular shape?`, lines: [maybe(r, 'All its angles are 90°, so they are equal'), ['A shape is regular if all its angles are equal'], 'Yes, it is regular'], got: 'Yes', a: 'No', why: `The sides must all be equal too. ${s} cm and ${w} cm are different.`, fix: ['A regular shape has equal sides and equal angles', 'No, it is not regular'] };
      },
      'total-sides': (r) => {
        const [a, b] = r.shuffle([5, 6, 7, 8, 9, 10]).slice(0, 2), o = r.pick(NEAR[b]);
        return { q: `How many sides do ${art(NAME[a])} and ${art(NAME[b])} have altogether?`, lines: [...r.shuffle([`${Art(NAME[a])} has ${a} sides`, [`${Art(NAME[b])} has ${o} sides`]]), `${a} + ${o} = ${a + o}`, `Answer: ${a + o} sides`], got: `${a + o} sides`, a: `${a + b} sides`,
          why: `${Art(NAME[o])} has ${o} sides. ${Art(NAME[b])} has ${b}.`, fix: [`${Art(NAME[b])} has ${b} sides`, `${a} + ${b} = ${a + b}`, `Answer: ${a + b} sides`] };
      },
    },
  });

  /* ---------- 5.09.02 Converting metric units ---------- */
  const UP = [ // small unit to big unit: divide
    ['mm', 'cm', 10, (r) => r.int(23, 195)], ['cm', 'm', 100, (r) => 5 * r.int(22, 180)], ['g', 'kg', 1000, (r) => 50 * r.int(3, 90)], ['ml', 'litres', 1000, (r) => 50 * r.int(1, 60)], ['m', 'km', 1000, (r) => 50 * r.int(3, 180)],
  ];
  const DOWN = [ // big unit to small unit: multiply
    ['cm', 'mm', 10, (r) => r.int(12, 95) / 10], ['m', 'cm', 100, (r) => r.int(12, 95) / 10], ['kg', 'g', 1000, (r) => r.int(12, 95) / 10], ['litres', 'ml', 1000, (r) => r.int(12, 95) / 10], ['km', 'm', 1000, (r) => r.int(12, 95) / 10],
  ];
  const fact = (big, small, k) => `1 ${big === 'litres' ? 'litre' : big} = ${k} ${small}`;

  play('5.09.02', {
    quick: {
      'small-to-big': (r) => {
        const [s, b, k, g] = r.pick(UP), v = g(r); if (v % k === 0) return null;
        const W = [['multiplied', `${N(v * k)} ${b}`, `This multiplies by ${k}. Going from a small unit to a big unit, the number gets smaller, so divide.`], k === 10 ? ['divided-by-100', `${N(v / 100)} ${b}`, `This divides by 100. ${fact(b, s, k)}.`] : k === 100 ? ['divided-by-10', `${N(v / 10)} ${b}`, `This divides by 10. ${fact(b, s, k)}.`] : ['divided-by-100', `${N(v / 100)} ${b}`, `This divides by 100. ${fact(b, s, k)}.`], k === 100 ? ['divided-by-1000', `${N(v / 1000)} ${b}`, `This divides by 1000. ${fact(b, s, k)}.`] : null].filter(Boolean);
        return { q: `Change ${N(v)} ${s} into ${b === 'cm' ? 'centimetres' : b === 'm' ? 'metres' : b === 'kg' ? 'kilograms' : b === 'km' ? 'kilometres' : 'litres'}.`, a: `${N(v / k)} ${b}`, x: W.length > 2 ? W.slice(1) : W, why: `${fact(b, s, k)}. ${N(v)} ÷ ${k} = ${N(v / k)}, so it is ${N(v / k)} ${b}.` };
      },
      'big-to-small': (r) => {
        const [b, s, k, g] = r.pick(DOWN), v = g(r); if (v % 1 === 0) return null;
        const W = [['divided', `${N(v / k)} ${s}`, `This divides by ${k}. Going from a big unit to a small unit, the number gets bigger, so multiply.`], ['multiplied-by-too-much', `${N(v * k * 10)} ${s}`, `This multiplies by ${N(k * 10)}. ${fact(b, s, k)}.`]];
        if (k > 10) W.push(['multiplied-by-too-little', `${N((v * k) / 10)} ${s}`, `This multiplies by ${k / 10}. ${fact(b, s, k)}.`]);
        return { q: `Change ${N(v)} ${b} into ${s === 'ml' ? 'millilitres' : s === 'g' ? 'grams' : s === 'm' ? 'metres' : s === 'cm' ? 'centimetres' : 'millimetres'}.`, a: `${N(v * k)} ${s}`, x: r.shuffle(W).slice(0, 2), why: `${fact(b, s, k)}. ${N(v)} × ${k} = ${N(v * k)}, so it is ${N(v * k)} ${s}.` };
      },
      'km-to-cm': (r) => {
        const v = r.int(12, 89) / 10; if (v % 1 === 0) return null;
        const W = [['stopped-at-metres', `${N(v * 1000)} cm`, `${N(v)} km is ${N(v * 1000)} m. Now change the metres into centimetres.`], ['too-few-zeros', `${N(v * 10000)} cm`, `This multiplies by 10,000. Multiply by 1000, and then by 100.`], ['too-many-zeros', `${N(v * 1e6)} cm`, `This multiplies by 1000 twice. 1 m = 100 cm, so the second step is × 100.`]];
        return { q: `Change ${N(v)} km into centimetres.`, a: `${N(v * 1e5)} cm`, x: r.shuffle(W).slice(0, 2), why: `${N(v)} km = ${N(v * 1000)} m. Then ${N(v * 1000)} × 100 = ${N(v * 1e5)}, so it is ${N(v * 1e5)} cm.` };
      },
      'choose-the-operation': (r) => {
        const up = r.chance(0.5), [p, q, k] = r.pick(up ? UP : DOWN), [o, z] = up ? ['÷', '×'] : ['×', '÷'], full = { mm: 'millimetres', cm: 'centimetres', m: 'metres', km: 'kilometres', g: 'grams', kg: 'kilograms', ml: 'millilitres', litres: 'litres' }, wk = k === 1000 ? 100 : k === 100 ? r.pick([10, 1000]) : 100;
        return { q: `How do you change ${full[p]} into ${full[q]}?`, a: `${o} ${k}`,
          x: [['wrong-operation', `${z} ${k}`, `You are going from a ${up ? 'small unit to a big unit, so the number gets smaller' : 'big unit to a small unit, so the number gets bigger'}.`], ['wrong-number', `${o} ${wk}`, `${fact(up ? q : p, up ? p : q, k)}, so the number to use is ${k}.`]],
          why: `${fact(up ? q : p, up ? p : q, k)}. ${up ? 'Small unit to big unit: divide' : 'Big unit to small unit: multiply'}.` };
      },
      'compare-lengths': (r) => {
        const c = [r.int(101, 199), r.int(101, 199), r.int(101, 199)], T = [`${N(c[0] / 100)} m`, `${c[1]} cm`, `${N(c[2] * 10)} mm`], big = r.chance(0.5), best = big ? Math.max(...c) : Math.min(...c), i = c.indexOf(best); if (Math.min(Math.abs(c[0] - c[1]), Math.abs(c[1] - c[2]), Math.abs(c[0] - c[2])) < 6 || i === (big ? 2 : 0)) return null;
        const tags = ['picked-smallest-number', 'did-not-convert', 'picked-biggest-number'], as = (j) => (j === 1 ? `${T[1]} is not the ${big ? 'longest' : 'shortest'}` : `${T[j]} = ${c[j]} cm`), other = [0, 1, 2].filter((j) => j !== i);
        return { q: `Which length is the **${big ? 'longest' : 'shortest'}**?`, a: T[i], x: other.map((j) => [tags[j], T[j], `${as(j)}. Change all the lengths to cm before you compare them.`]), why: `In cm they are ${c[0]} cm, ${c[1]} cm and ${c[2]} cm. The ${big ? 'longest' : 'shortest'} is ${T[i]}${i === 1 ? '' : `, which is ${c[i]} cm`}.` };
      },
      'add-different-units': (r) => {
        const [b, s] = r.pick([['kg', 'g'], ['litres', 'ml'], ['km', 'm']]), a = r.int(11, 29) / 10, g = 50 * r.int(3, 19), t = a + g / 1000; if (a % 1 === 0 || g % 100 === 0 && r.chance(0.5)) return null;
        const W = [['used-100', `${N(a + g / 100)} ${b}`, `This uses ${g} ${s} = ${N(g / 100)} ${b}. Divide by 1000, not by 100.`], ['added-without-converting', `${N(a + g)} ${b}`, `This adds ${b} and ${s} together. Change ${g} ${s} into ${b} first.`], ['used-10000', `${N(a + g / 10000)} ${b}`, `This uses ${g} ${s} = ${N(g / 10000)} ${b}. ${g} ÷ 1000 = ${N(g / 1000)}.`]];
        return { q: `Work out ${N(a)} ${b} + ${g} ${s}.\nGive your answer in ${b === 'kg' ? 'kilograms' : b === 'km' ? 'kilometres' : 'litres'}.`, a: `${N(t)} ${b}`, x: [W[0], r.pick([W[1], W[2]])], why: `${g} ${s} = ${N(g / 1000)} ${b}. Then ${N(a)} + ${N(g / 1000)} = ${N(t)}.` };
      },
    },
    spot: {
      'multiplied-not-divided': (r) => {
        const [s, b, k, g] = r.pick(UP.filter((u) => u[2] < 1000 || u[0] !== 'm')), v = g(r); if (v % k === 0) return null;
        return { q: `Change ${N(v)} ${s} into ${b}.`, lines: [maybe(r, fact(b, s, k)), [`To change ${s} into ${b}, multiply by ${k}`], `${N(v)} × ${k} = ${N(v * k)}`, `Answer: ${N(v * k)} ${b}`], got: `${N(v * k)} ${b}`, a: `${N(v / k)} ${b}`,
          why: `1 ${b === 'litres' ? 'litre' : b} is bigger than 1 ${s}, so the number of ${b} is smaller. Divide.`, fix: [`${N(v)} ÷ ${k} = ${N(v / k)}`, `Answer: ${N(v / k)} ${b}`] };
      },
      'km-as-100-m': (r) => {
        const v = r.int(12, 89) / 10; if (v % 1 === 0) return null;
        return { q: `Change ${N(v)} km into centimetres.`, lines: [[`${N(v)} km = ${N(v * 100)} m`], maybe(r, '1 m = 100 cm'), `${N(v * 100)} × 100 = ${N(v * 1e4)}`, `Answer: ${N(v * 1e4)} cm`], got: `${N(v * 1e4)} cm`, a: `${N(v * 1e5)} cm`,
          why: '1 km = 1000 m, not 100 m.', fix: [`${N(v)} km = ${N(v * 1000)} m`, `${N(v * 1000)} × 100 = ${N(v * 1e5)}`, `Answer: ${N(v * 1e5)} cm`] };
      },
      'metre-as-1000-cm': (r) => {
        const p = r.pick([20, 25, 30, 40, 50, 60]), k = r.int(4, 12), L = (p * k) / 100;
        return { q: `A ribbon is ${N(L)} m long. How many pieces of ${p} cm can be cut from it?`, lines: [maybe(r, 'Change m to cm first'), [`${N(L)} m = ${N(L * 1000)} cm`], `${N(L * 1000)} ÷ ${p} = ${k * 10}`, `Answer: ${k * 10} pieces`], got: `${k * 10} pieces`, a: `${k} pieces`,
          why: '1 m = 100 cm, not 1000 cm.', fix: [`${N(L)} m = ${N(L * 100)} cm`, `${N(L * 100)} ÷ ${p} = ${k}`, `Answer: ${k} pieces`] };
      },
      'divided-by-100': (r) => {
        const [b, s] = r.pick([['kg', 'g'], ['litres', 'ml']]), a = r.int(11, 29) / 10, g = 50 * r.int(3, 19); if (a % 1 === 0) return null;
        return { q: `Work out ${N(a)} ${b} + ${g} ${s}. Give your answer in ${b}.`, lines: [maybe(r, `Change ${s} into ${b} first`), [`${g} ${s} = ${N(g / 100)} ${b}`], `${N(a)} + ${N(g / 100)} = ${N(a + g / 100)}`, `Answer: ${N(a + g / 100)} ${b}`], got: `${N(a + g / 100)} ${b}`, a: `${N(a + g / 1000)} ${b}`,
          why: `${fact(b, s, 1000)}, so divide by 1000, not by 100.`, fix: [`${g} ${s} = ${N(g / 1000)} ${b}`, `${N(a)} + ${N(g / 1000)} = ${N(a + g / 1000)}`, `Answer: ${N(a + g / 1000)} ${b}`] };
      },
      'wrong-comparison': (r) => {
        const A = r.int(102, 170), B = A + r.int(5, 25), m = `${N(A / 100)} m`, mm = `${N(B * 10)} mm`;
        return { q: `Which is longer, ${m} or ${mm}?`, lines: [`${m} = ${A} cm`, maybe(r, 'Now change mm into cm'), [`${mm} = ${N(B / 10)} cm`], `${m} is longer`], got: m, a: mm,
          why: `There are 10 mm in 1 cm, so divide ${N(B * 10)} by 10. This divides by 100.`, fix: [`${mm} = ${B} cm`, `${mm} is longer`] };
      },
    },
  });

  /* ---------- 5.09.03 Imperial units and approximations ---------- */
  const TRIP = ['A bus journey', 'A cycle ride', 'A train journey', 'A road'];
  play('5.09.03', {
    quick: {
      'inches-to-cm': (r) => {
        const v = r.int(4, 20), it = v < 9 ? 'pencil' : v < 13 ? 'book' : 'shelf';
        return { q: `A ${it} is ${v} inches long.\nAbout how long is it in centimetres?`, a: `${N(v * 2.5)} cm`,
          x: [['forgot-the-half', `${2 * v} cm`, `This uses 1 inch ≈ 2 cm. Use 1 inch ≈ 2.5 cm.`], ['added-2.5', `${N(v + 2.5)} cm`, `This adds 2.5. Each inch is about 2.5 cm, so multiply.`]], why: `1 inch ≈ 2.5 cm. ${v} × 2.5 = ${N(v * 2.5)}.` };
      },
      'miles-to-km': (r) => {
        const k = r.int(2, 12), t = r.pick(TRIP); if (k === 5 && r.chance(0.5)) return null;
        return { q: `${t} is ${5 * k} miles long.\nAbout how many kilometres is this?`, a: `${8 * k} km`,
          x: [['added-3', `${5 * k + 3} km`, `This adds 3, because 5 + 3 = 8. That only works for 5 miles. Find how many lots of 5 miles there are.`], r.chance(0.5) ? ['divided-by-5-only', `${k} km`, `${5 * k} ÷ 5 = ${k} is the number of lots of 5 miles. Each lot is about 8 km.`] : ['multiplied-by-8-only', `${40 * k} km`, `This is ${5 * k} × 8. It is **5** miles that is about 8 km, so divide by 5 first.`]], why: `${5 * k} ÷ 5 = ${k} lots of 5 miles. ${k} × 8 = ${8 * k} km.` };
      },
      'km-to-miles': (r) => {
        const k = r.int(3, 12), t = r.pick(TRIP);
        return { q: `${t} is ${8 * k} km long.\nAbout how many miles is this?`, a: `${5 * k} miles`,
          x: r.chance(0.5) ? [['took-away-3', `${8 * k - 3} miles`, `This takes away 3, because 8 − 3 = 5. That only works for 8 km. Find how many lots of 8 km there are.`], ['divided-by-8-only', `${k} miles`, `${8 * k} ÷ 8 = ${k} is the number of lots of 8 km. Each lot is about 5 miles.`]] : [['took-away-3', `${8 * k - 3} miles`, `This takes away 3, because 8 − 3 = 5. That only works for 8 km. Find how many lots of 8 km there are.`], ['multiplied-by-5-only', `${40 * k} miles`, `This is ${8 * k} × 5. It is **8** km that is about 5 miles, so divide by 8 first.`]], why: `${8 * k} ÷ 8 = ${k} lots of 8 km. ${k} × 5 = ${5 * k} miles.` };
      },
      'feet-and-inches': (r) => {
        const f = r.int(3, 5), i = 2 * r.int(1, 5), w = r.pick(['girl', 'boy', 'pupil']); if (f === 5 && i > 6) return null; const cm = 30 * f + 2.5 * i, dec = (f + i / 10) * 30;
        return { q: `A ${w} is ${f} feet ${i} inches tall.\nAbout how tall is this in centimetres?`, a: `${N(cm)} cm`,
          x: [i < 10 ? ['inches-as-decimal', `${N(dec)} cm`, `This uses ${f}.${i} feet. There are 12 inches in a foot, not 10, so change the inches separately.`] : ['forgot-the-inches', `${30 * f} cm`, `This changes only the feet. Add ${i} inches as well.`], ['inches-not-converted', `${30 * f + i} cm`, `This adds ${i} inches as if they were ${i} cm. 1 inch ≈ 2.5 cm.`]], why: `${f} feet ≈ ${f} × 30 = ${30 * f} cm. ${i} inches ≈ ${i} × 2.5 = ${N(2.5 * i)} cm. ${30 * f} + ${N(2.5 * i)} = ${N(cm)}.` };
      },
      'kg-to-pounds': (r) => {
        const v = r.int(3, 20), it = r.pick(v < 8 ? ['cat', 'bag of potatoes', 'parcel'] : ['dog', 'suitcase', 'box of books']);
        return { q: `A ${it} weighs ${v} kg.\nAbout how many pounds (lb) is this?`, a: `${N(v * 2.2)} lb`,
          x: [r.chance(0.7) ? ['added-2.2', `${N(v + 2.2)} lb`, `This adds 2.2. Each kg is about 2.2 lb, so multiply.`] : ['decimal-point-wrong', `${N(v * 0.22)} lb`, `The decimal point is in the wrong place. The answer must be more than ${v}.`], r.chance(0.6) ? ['used-inch-fact', `${N(v * 2.5)} lb`, `This uses 2.5, which is for inches and centimetres. 1 kg ≈ 2.2 lb.`] : ['rounded-too-early', `${2 * v} lb`, `2.2 was rounded to 2 too early. Use 1 kg ≈ 2.2 lb.`]], why: `1 kg ≈ 2.2 lb. ${v} × 2.2 = ${N(v * 2.2)}.` };
      },
      'which-is-furthest': (r) => {
        const m = r.int(3, 12), M = `${5 * m} miles`, K = 8 * m, mi = r.chance(0.5);
        if (mi) { const [a, b] = [K - r.int(2, Math.min(6, 3 * m - 4)), K - r.int(8, 14)]; if (b < 5 || a <= 5 * m || a === b) return null; return { q: 'Which distance is the **greatest**?', a: M, x: [['picked-biggest-number', `${a} km`, `${a} is a bigger number, but a mile is longer than a kilometre. ${M} ≈ ${K} km.`], ['km-longer-than-mile', `${b} km`, `A kilometre is shorter than a mile. ${M} ≈ ${K} km, which is more than ${b} km.`]], why: `${5 * m} ÷ 5 = ${m} and ${m} × 8 = ${K}, so ${M} ≈ ${K} km. This is the greatest.` }; }
        const a = K + r.int(3, 8), b = K - r.int(3, 8); if (b <= 0) return null;
        return { q: 'Which distance is the **greatest**?', a: `${a} km`, x: [['mile-always-further', M, `A mile is longer than a kilometre, but ${M} ≈ ${K} km, which is less than ${a} km.`], ['did-not-compare', `${b} km`, `${b} km is less than ${M}, because ${M} ≈ ${K} km.`]], why: `${5 * m} ÷ 5 = ${m} and ${m} × 8 = ${K}, so ${M} ≈ ${K} km. ${a} km is more than this.` };
      },
      'bottles-of-milk': (r) => {
        const p = r.pick([3, 4, 5, 6, 8, 9, 10, 11, 12]), L = p * 0.57, c = Math.ceil(L), fl = Math.floor(L), w = r.pick(['A recipe needs', 'A café needs', 'A family needs']);
        return { q: `${w} ${p} pints of milk. Milk is sold in 1 litre bottles. 1 pint ≈ 0.57 litres.\nHow many bottles must be bought?`, a: String(c),
          x: [['rounded-down', String(fl), `${p} pints ≈ ${N(L)} litres. ${fl} bottle${fl === 1 ? ' is' : 's are'} not enough, so round up.`], ['pint-same-as-litre', String(p), `This uses 1 pint = 1 litre. A pint is only about 0.57 litres.`]], why: `${p} × 0.57 = ${N(L)} litres. Round up to ${c} whole bottles.` };
      },
    },
    spot: {
      'added-3': (r) => {
        const k = r.int(2, 12), t = r.pick(TRIP);
        return { q: `${t} is ${5 * k} miles long. About how many kilometres is this?`, lines: ['5 miles ≈ 8 km', ['So the number of km is always 3 more than the number of miles'], maybe(r, `${5 * k} + 3 = ${5 * k + 3}`), `Answer: about ${5 * k + 3} km`], got: `${5 * k + 3} km`, a: `${8 * k} km`,
          why: 'Every 5 miles is about 8 km. Find how many lots of 5 miles there are, and multiply by 8.', fix: [`${5 * k} ÷ 5 = ${k} lots of 5 miles`, `${k} × 8 = ${8 * k}, so about ${8 * k} km`] };
      },
      'miles-and-km-swapped': (r) => {
        const [v, toKm] = [40 * r.int(1, 3), r.chance(0.5)], t = r.pick(TRIP), u = toKm ? ['miles', 'km'] : ['km', 'miles'], [p, q] = toKm ? [8, 5] : [5, 8];
        return { q: `${t} is ${v} ${u[0]} long. About how many ${u[1] === 'km' ? 'kilometres' : 'miles'} is this?`, lines: [[`${p} ${u[0]} ≈ ${q} ${u[1]}`], `${v} ÷ ${p} = ${v / p}`, maybe(r, `${v / p} × ${q} = ${(v / p) * q}`), `Answer: about ${(v / p) * q} ${u[1]}`], got: `${(v / p) * q} ${u[1]}`, a: `${(v / q) * p} ${u[1]}`,
          why: 'The numbers are the wrong way round. 5 miles ≈ 8 km, because a mile is longer than a kilometre.', fix: [`${q} ${u[0]} ≈ ${p} ${u[1]}`, `${v} ÷ ${q} = ${v / q}`, `${v / q} × ${p} = ${(v / q) * p}, so about ${(v / q) * p} ${u[1]}`] };
      },
      'inches-as-decimal': (r) => {
        const f = r.int(3, 5), i = 2 * r.int(1, 4), w = r.pick(['gate', 'fence', 'bookcase', 'cupboard']), x = 3 * (10 * f + i);
        return { q: `A ${w} is ${f} feet ${i} inches tall. About how tall is it in centimetres?`, lines: [maybe(r, '1 foot ≈ 30 cm'), [`${f} feet ${i} inches = ${f}.${i} feet`], `${f}.${i} × 30 = ${x}`, `Answer: about ${x} cm`], got: `${x} cm`, a: `${N(30 * f + 2.5 * i)} cm`,
          why: `There are 12 inches in a foot, not 10. So ${i} inches is not ${i} tenths of a foot.`, fix: [`${f} feet ≈ ${30 * f} cm and ${i} inches ≈ ${N(2.5 * i)} cm`, `${30 * f} + ${N(2.5 * i)} = ${N(30 * f + 2.5 * i)}, so about ${N(30 * f + 2.5 * i)} cm`] };
      },
      'foot-as-12-cm': (r) => {
        const f = r.int(2, 9), w = r.pick(f < 5 ? ['shelf', 'table', 'rug'] : ['rope', 'boat', 'fence']);
        return { q: `A ${w} is ${f} feet long. About how long is it in centimetres?`, lines: [['1 foot ≈ 12 cm'], `${f} × 12 = ${12 * f}`, `Answer: about ${12 * f} cm`], got: `${12 * f} cm`, a: `${30 * f} cm`,
          why: '1 foot is 12 inches, not 12 cm. 1 foot is about 30 cm.', fix: ['1 foot ≈ 30 cm', `${f} × 30 = ${30 * f}, so about ${30 * f} cm`] };
      },
      'added-2.2': (r) => {
        const v = r.int(3, 20), it = r.pick(v < 8 ? ['cat', 'bag of potatoes', 'parcel'] : ['dog', 'suitcase', 'box of books']);
        return { q: `A ${it} weighs ${v} kg. About how many pounds is this?`, lines: ['1 kg ≈ 2.2 lb', [`So ${v} kg is about ${v} + 2.2 lb`], `Answer: about ${N(v + 2.2)} lb`], got: `${N(v + 2.2)} lb`, a: `${N(v * 2.2)} lb`,
          why: `Each kilogram is about 2.2 lb. There are ${v} kilograms, so multiply.`, fix: [`${v} × 2.2 = ${N(v * 2.2)}`, `Answer: about ${N(v * 2.2)} lb`] };
      },
      'rounded-down': (r) => {
        const p = r.pick([4, 5, 6, 8, 9, 10, 11, 12]), L = p * 0.57, fl = Math.floor(L);
        return { q: `A recipe needs ${p} pints of milk. How many 1 litre bottles must be bought?`, lines: [maybe(r, '1 pint ≈ 0.57 litres'), `${p} × 0.57 = ${N(L)} litres`, [`${N(L)} litres will fit in ${fl} bottles`], `Answer: ${fl} bottles`], got: `${fl} bottles`, a: `${fl + 1} bottles`,
          why: `${fl} bottles hold only ${fl} litres. That is not enough, so round up.`, fix: [`${N(L)} litres is more than ${fl} litres`, `Answer: ${fl + 1} bottles`] };
      },
    },
  });

  /* ---------- 5.09.04 Perimeter and area of rectangles ---------- */
  const lw = (r, hi = 12) => { const l = r.int(4, hi), w = r.int(2, l - 1); return l * w === 2 * (l + w) || l / w > 4 ? null : [l, w]; };
  play('5.09.04', {
    quick: {
      'perimeter': (r) => {
        const g = lw(r); if (!g) return null; const [l, w] = g, P = 2 * (l + w), alt = r.chance(0.4);
        return { q: 'What is the perimeter of this rectangle?', diagram: rect(l, w, `${l} cm`, `${w} cm`), a: `${P} cm`,
          x: [['added-two-sides', `${l + w} cm`, 'This adds only the two sides with labels. A rectangle has four sides.'], alt ? ['doubled-one-side', `${2 * l + w} cm`, `This adds three sides. Both short sides count.`] : ['area-not-perimeter', `${l * w} cm`, `This is ${l} × ${w}, which gives the area. The perimeter is the distance all the way around.`]], why: `P = 2 × (${l} + ${w}) = 2 × ${l + w} = ${P} cm.` };
      },
      'area': (r) => {
        const g = lw(r); if (!g) return null; const [l, w] = g, alt = r.chance(0.4);
        return { q: 'What is the area of this rectangle?', diagram: rect(l, w, `${l} m`, `${w} m`), a: `${l * w} m^2`,
          x: [['perimeter-not-area', `${2 * (l + w)} m^2`, `This is the distance around the edge. The area is the space inside: length × width.`], alt ? ['doubled-the-area', `${2 * l * w} m^2`, `This doubles ${l} × ${w}. You double for a perimeter, but not for an area.`] : ['added-the-sides', `${l + w} m^2`, `This is ${l} + ${w}. For the area, multiply.`]], why: `A = ${l} × ${w} = ${l * w} m^2.` };
      },
      'square': (r) => {
        const s = r.int(3, 12), ar = r.chance(0.5), u = r.pick(['cm', 'm']); if (s === 4) return null;
        return { q: `A square has sides of ${s} ${u}.\nWhat is its ${ar ? 'area' : 'perimeter'}?`, a: ar ? `${s * s} ${u}^2` : `${4 * s} ${u}`,
          x: ar ? [['perimeter-not-area', `${4 * s} ${u}^2`, `This is 4 × ${s}, which gives the perimeter.`], ['doubled-not-squared', `${2 * s} ${u}^2`, `This is 2 × ${s}. For the area, multiply ${s} by itself.`]] : [['area-not-perimeter', `${s * s} ${u}`, `This is ${s} × ${s}, which gives the area.`], ['added-two-sides', `${2 * s} ${u}`, 'This adds only two sides. A square has four sides.']], why: ar ? `A = ${s} × ${s} = ${s * s} ${u}^2.` : `P = 4 × ${s} = ${4 * s} ${u}.` };
      },
      'different-units': (r) => {
        const L = r.pick([110, 120, 130, 140, 150, 160, 180, 250]), W = r.pick([20, 30, 40, 50]), A = L * W;
        return { q: `A rectangle is ${N(L / 100)} m long and ${W} cm wide.\nWhat is its area in cm^2?`, a: `${N(A)} cm^2`,
          x: [['did-not-convert', `${N(A / 100)} cm^2`, `This is ${N(L / 100)} × ${W}. Change ${N(L / 100)} m into cm first.`], r.chance(0.5) ? ['metre-as-10-cm', `${N(A / 10)} cm^2`, `This uses ${N(L / 100)} m = ${L / 10} cm. 1 m = 100 cm.`] : ['metre-as-1000-cm', `${N(A * 10)} cm^2`, `This uses ${N(L / 100)} m = ${N(L * 10)} cm. 1 m = 100 cm.`]], why: `${N(L / 100)} m = ${L} cm. Then ${L} × ${W} = ${N(A)} cm^2.` };
      },
      'right-units': (r) => {
        const g = lw(r); if (!g) return null; const [l, w] = g, u = r.pick(['cm', 'm']), P = 2 * (l + w);
        return { q: `A rectangle is ${l} ${u} by ${w} ${u}.\nWhich is its area?`, a: `${l * w} ${u}^2`, form: true,
          x: [['plain-units', `${l * w} ${u}`, `The number is right, but area is measured in square units: ${u}^2.`], ['perimeter-not-area', `${P} ${u}^2`, `${P} comes from adding the sides. That is the perimeter.`]], why: `A = ${l} × ${w} = ${l * w}, and area is in square units, so ${l * w} ${u}^2.` };
      },
      'story': (r) => {
        const g = lw(r, 15); if (!g) return null; const [l, w] = g, P = 2 * (l + w), A = l * w, ar = r.chance(0.5), [th, w1] = r.pick(ar ? [['room', 'carpet is needed to cover the floor'], ['garden', 'grass is needed to cover it']] : [['field', 'fence is needed to go around it'], ['garden', 'fence is needed to go around it'], ['playground', 'rope is needed to go around the edge']]);
        return { q: `A ${th} is a rectangle ${l} m by ${w} m.\nHow much ${w1}?`, a: ar ? `${A} m^2` : `${P} m`, form: true,
          x: ar ? [['perimeter-not-area', `${P} m`, 'This is the distance around the edge. Covering a space needs the area.'], ['added-the-sides', `${l + w} m^2`, `This is ${l} + ${w}. For the area, multiply.`]] : [['area-not-perimeter', `${A} m^2`, 'This is the space inside. Going around the edge needs the perimeter.'], ['added-two-sides', `${l + w} m`, 'This adds only two sides. Go around all four sides.']], why: ar ? `Covering means area: ${l} × ${w} = ${A} m^2.` : `Going around means perimeter: 2 × (${l} + ${w}) = ${P} m.` };
      },
    },
    spot: {
      'added-two-sides': (r) => {
        const g = lw(r); if (!g) return null; const [l, w] = g;
        return { q: 'Find the perimeter of the rectangle.', diagram: rect(l, w, `${l} cm`, `${w} cm`), lines: [[`P = ${l} + ${w}`], `P = ${l + w} cm`], got: `${l + w} cm`, a: `${2 * (l + w)} cm`,
          why: 'Only two sides were added. A rectangle has four sides.', fix: [`P = 2 × (${l} + ${w})`, `P = 2 × ${l + w} = ${2 * (l + w)} cm`] };
      },
      'metre-as-10-cm': (r) => {
        const L = r.pick([110, 120, 130, 140, 150, 160, 180, 250]), W = r.pick([20, 30, 40, 50]);
        return { q: `A rectangle is ${N(L / 100)} m long and ${W} cm wide. Find its area in cm^2.`, lines: [[`${N(L / 100)} m = ${L / 10} cm`], `A = ${L / 10} × ${W}`, `A = ${N((L * W) / 10)} cm^2`], got: `${N((L * W) / 10)} cm^2`, a: `${N(L * W)} cm^2`,
          why: '1 m = 100 cm, not 10 cm.', fix: [`${N(L / 100)} m = ${L} cm`, `A = ${L} × ${W} = ${N(L * W)} cm^2`] };
      },
      'square-area-times-4': (r) => {
        const s = r.int(3, 12), u = r.pick(['cm', 'm']); if (s === 4) return null;
        return { q: `A square has sides of ${s} ${u}. Find its perimeter and area.`, lines: [`P = 4 × ${s} = ${4 * s} ${u}`, [`A = 2 × ${s}`], `A = ${2 * s} ${u}^2`], got: `${2 * s} ${u}^2`, a: `${s * s} ${u}^2`,
          why: `The side was doubled. The area of a square is side × side.`, fix: [`A = ${s} × ${s}`, `A = ${s * s} ${u}^2`] };
      },
      'doubled-the-area': (r) => {
        const g = lw(r); if (!g) return null; const [l, w] = g;
        return { q: `Find the area of a rectangle ${l} m by ${w} m.`, lines: [`${l} × ${w} = ${l * w}`, ['There are two pairs of sides, so A = 2 × length × width'], maybe(r, `2 × ${l * w} = ${2 * l * w}`), `A = ${2 * l * w} m^2`], got: `${2 * l * w} m^2`, a: `${l * w} m^2`,
          why: 'You double for the perimeter. The area is just length × width.', fix: [`A = ${l} × ${w}`, `A = ${l * w} m^2`] };
      },
      'plain-units': (r) => {
        const g = lw(r); if (!g) return null; const [l, w] = g, u = r.pick(['cm', 'm']);
        return { q: `Find the perimeter and area of a rectangle ${l} ${u} by ${w} ${u}.`, lines: [`P = 2 × (${l} + ${w}) = ${2 * (l + w)} ${u}`, `${l} × ${w} = ${l * w}`, [`The area is ${l * w} ${u}`]], got: `${l * w} ${u}`, a: `${l * w} ${u}^2`, form: true,
          why: `The number is right, but the units are wrong. Area is measured in square units.`, fix: [`A = ${l} × ${w}`, `The area is ${l * w} ${u}^2`] };
      },
      'doubled-one-length': (r) => {
        const g = lw(r); if (!g) return null; const [l, w] = g;
        return { q: `Find the perimeter of a rectangle ${l} cm by ${w} cm.`, lines: [`P = 2 × (${l} + ${w})`, [`P = ${2 * l} + ${w}`], `P = ${2 * l + w} cm`], got: `${2 * l + w} cm`, a: `${2 * (l + w)} cm`,
          why: `Only the ${l} was doubled. There are two sides of ${w} cm as well.`, fix: [`P = 2 × ${l + w}`, `P = ${2 * (l + w)} cm`] };
      },
    },
  });

  /* ---------- 5.09.05 Finding a missing length ---------- */
  const hidden = (known, inside) => rect(1, 1, '?', known, { ratio: 1.6, in: inside });
  play('5.09.05', {
    quick: {
      'from-the-area': (r) => {
        const w = r.int(3, 9), l = r.int(w + 1, 12), A = l * w, u = r.pick(['cm', 'm']), e = l - 1 > w && r.chance(0.6) ? l - 1 : l + 1; if (Math.abs(l / w - 1.6) < 0.08) return null;
        return { q: 'What is the missing length? Not drawn accurately.', diagram: hidden(`${w} ${u}`, `Area = ${A} ${u}²`), a: `${l} ${u}`,
          x: [['subtracted-from-area', `${A - w} ${u}`, `This is ${A} − ${w}. Area is length × width, so divide.`], A % 2 === 0 && A / 2 - w !== l && A / 2 - w > 0 && r.chance(0.4) ? ['used-perimeter-method', `${A / 2 - w} ${u}`, `This halves ${A} and then takes away ${w}. That is the method for a perimeter, not an area.`] : ['one-out-in-tables', `${e} ${u}`, `${e} × ${w} = ${e * w}, not ${A}. Check by multiplying.`]], why: `Missing side = area ÷ known side. ${A} ÷ ${w} = ${l}.` };
      },
      'from-the-perimeter': (r) => {
        const w = r.int(3, 12), k = r.int(3, 12), P = 2 * (w + k); if (w === k || Math.abs(k / w - 1.6) < 0.08) return null;
        const W = [['did-not-halve-first', P - w, `This is ${P} − ${w}. The perimeter goes all the way round, so halve it first.`], ['did-not-halve-at-end', P - 2 * w, `This takes away both sides of ${w} cm. What is left is **two** missing sides.`]];
        if ((P - w) % 2 === 0) W.push(['subtracted-before-halving', (P - w) / 2, `This takes ${w} away once and then halves. Halve the perimeter first.`]);
        let x = r.shuffle(W).slice(0, 2); if (k > w && P % 4 === 0) x = [['treated-as-square', P / 4, `This is ${P} ÷ 4. That works only for a square, where all the sides are equal.`], x[0]];
        if (!uniq([k, ...x.map((t) => t[1])])) return null;
        return { q: `The perimeter of this rectangle is ${P} cm.\nWhat is the missing length? Not drawn accurately.`, diagram: hidden(`${w} cm`), a: `${k} cm`, x: x.map(([t, v, f]) => [t, `${v} cm`, f]), why: `${P} ÷ 2 = ${w + k}, which is length + width. ${w + k} − ${w} = ${k}.` };
      },
      'square-perimeter-to-area': (r) => {
        const s = r.int(3, 12); if (s === 4) return null;
        return { q: `A square has a perimeter of ${4 * s} cm.\nWhat is its area?`, a: `${s * s} cm^2`,
          x: r.shuffle([['doubled-not-squared', `${2 * s} cm^2`, `Each side is ${s} cm, but the area is ${s} × ${s}, not 2 × ${s}.`], ['halved-for-the-side', `${4 * s * s} cm^2`, `This uses sides of ${2 * s} cm. A square has 4 equal sides, so divide by 4.`], ['stopped-at-the-side', `${s} cm^2`, `${s} cm is the length of each side. Now find the area.`]]).slice(0, 2), why: `Each side is ${4 * s} ÷ 4 = ${s} cm. Area = ${s} × ${s} = ${s * s} cm^2.` };
      },
      'square-area-to-perimeter': (r) => {
        const s = r.int(3, 12); if (s === 4) return null;
        return { q: `A square has an area of ${s * s} cm^2.\nWhat is its perimeter?`, a: `${4 * s} cm`,
          x: r.shuffle([['stopped-at-the-side', `${s} cm`, `${s} × ${s} = ${s * s}, so ${s} cm is the length of each side. Now find the perimeter.`], ['four-times-the-area', `${4 * s * s} cm`, `This is 4 × ${s * s}. Find the side first, then multiply the side by 4.`], ['added-two-sides', `${2 * s} cm`, 'This adds only two sides. A square has four sides.']]).slice(0, 2), why: `${s} × ${s} = ${s * s}, so each side is ${s} cm. P = 4 × ${s} = ${4 * s} cm.` };
      },
      'area-then-perimeter': (r) => {
        const w = r.int(3, 9), l = r.int(w + 1, 12), A = l * w, P = 2 * (l + w); if (A === P) return null;
        const W = [['stopped-at-the-length', l, `${A} ÷ ${w} = ${l} m is the length. Now find the perimeter.`], ['added-two-sides', l + w, `The length is ${l} m, but this adds only two sides. Add all four.`], ['used-the-area', 2 * (A + w), `This uses ${A} as the length. Divide first: ${A} ÷ ${w} = ${l}.`]], x = r.chance(0.5) ? [W[1], W[2]] : [W[0], W[1]];
        return { q: `A rectangle has an area of ${A} m^2 and a width of ${w} m.\nWhat is its perimeter?`, a: `${P} m`, x: x.map(([t, v, f]) => [t, `${v} m`, f]), why: `Length = ${A} ÷ ${w} = ${l} m. P = 2 × (${l} + ${w}) = ${P} m.` };
      },
      'first-step': (r) => {
        const l = r.int(6, 15), w = r.int(3, l - 1), P = 2 * (l + w); if (P % 4 !== 0) return null;
        return { q: `A rectangle has a perimeter of ${P} cm and a length of ${l} cm. You want to find the width.\nWhat should you do first?`, a: `${P} ÷ 2 = ${P / 2}`,
          x: [['did-not-halve-first', `${P} − ${l} = ${P - l}`, `${P - l} cm is three of the sides added together. It is not the width.`], ['treated-as-square', `${P} ÷ 4 = ${P / 4}`, 'Dividing by 4 works only for a square, where all the sides are equal.']], why: `Half the perimeter is length + width: ${P} ÷ 2 = ${P / 2}. Then ${P / 2} − ${l} = ${w} cm.` };
      },
    },
    spot: {
      'did-not-halve-first': (r) => {
        const l = r.int(5, 15), w = r.int(2, l - 1), P = 2 * (l + w);
        return { q: `A rectangle has a perimeter of ${P} cm and a length of ${l} cm. Find its width.`, lines: [maybe(r, 'Perimeter is the distance around the edge'), [`Width = ${P} − ${l}`], `Width = ${P - l} cm`], got: `${P - l} cm`, a: `${w} cm`,
          why: `${P} cm is all four sides. Halve it first to get length + width.`, fix: [`${P} ÷ 2 = ${P / 2}`, `Width = ${P / 2} − ${l} = ${w} cm`] };
      },
      'did-not-halve-at-end': (r) => {
        const l = r.int(5, 15), w = r.int(2, l - 1), P = 2 * (l + w); if (2 * w === l) return null;
        return { q: `A rectangle has a perimeter of ${P} m and a length of ${l} m. Find its width.`, lines: [`The two long sides are 2 × ${l} = ${2 * l} m`, `${P} − ${2 * l} = ${2 * w}`, [`The width is ${2 * w} m`]], got: `${2 * w} m`, a: `${w} m`,
          why: `${2 * w} m is the two short sides added together. Halve it to get the width.`, fix: [`${2 * w} ÷ 2 = ${w}`, `The width is ${w} m`] };
      },
      'subtracted-from-area': (r) => {
        const w = r.int(3, 9), l = r.int(w + 1, 12), A = l * w;
        return { q: `A rectangle has an area of ${A} cm^2 and a width of ${w} cm. Find its length.`, lines: [maybe(r, 'Area = length × width'), [`Length = ${A} − ${w}`], `Length = ${A - w} cm`], got: `${A - w} cm`, a: `${l} cm`,
          why: 'Area is found by multiplying, so use the inverse, which is dividing.', fix: [`Length = ${A} ÷ ${w}`, `Length = ${l} cm`] };
      },
      'square-area-divided-by-4': (r) => {
        const s = r.pick([6, 8, 10, 12, 20]), u = r.pick(['cm', 'm']), A = s * s, t = r.pick(['tile', 'garden', 'field', 'poster', 'piece of card']); if ((u === 'cm') === ['garden', 'field'].includes(t) || (u === 'm' && !['garden', 'field'].includes(t))) return null;
        return { q: `A square ${t} has an area of ${A} ${u}^2. Find the length of each side.`, lines: [maybe(r, 'All four sides are equal'), [`Side = ${A} ÷ 4`], `Side = ${A / 4} ${u}`], got: `${A / 4} ${u}`, a: `${s} ${u}`,
          why: 'Dividing by 4 works for a perimeter. For an area, find the number that multiplies by itself.', fix: [`${s} × ${s} = ${A}`, `Side = ${s} ${u}`] };
      },
      'added-two-sides': (r) => {
        const w = r.int(3, 9), l = r.int(w + 1, 12), A = l * w;
        return { q: `A rectangle has an area of ${A} m^2 and a width of ${w} m. Find its perimeter.`, lines: [`Length = ${A} ÷ ${w} = ${l} m`, maybe(r, 'Now add the sides'), [`Perimeter = ${l} + ${w}`], `Perimeter = ${l + w} m`], got: `${l + w} m`, a: `${2 * (l + w)} m`,
          why: 'Only two sides were added. A rectangle has four sides.', fix: [`Perimeter = 2 × (${l} + ${w})`, `Perimeter = ${2 * (l + w)} m`] };
      },
      'square-side-halved': (r) => {
        const s = r.int(3, 12); if (s === 4) return null;
        return { q: `A square has a perimeter of ${4 * s} cm. Find its area.`, lines: [[`Each side is ${4 * s} ÷ 2 = ${2 * s} cm`], `Area = ${2 * s} × ${2 * s}`, `Area = ${4 * s * s} cm^2`], got: `${4 * s * s} cm^2`, a: `${s * s} cm^2`,
          why: 'A square has four equal sides, so divide the perimeter by 4.', fix: [`Each side is ${4 * s} ÷ 4 = ${s} cm`, `Area = ${s} × ${s} = ${s * s} cm^2`] };
      },
    },
  });

  /* ---------- 5.09.06 Area and perimeter of compound shapes ---------- */
  /** L-shape: W × H rectangle with an a × b corner removed. Sides in order: bottom W, right H − b, step a, riser b, top W − a, left H */
  function lShape(r, lo, hi) {
    let W, H, a, b;
    do { W = r.int(lo + 3, hi); H = r.int(lo + 2, hi - 1); a = r.int(1, W - 2); b = r.int(1, H - 2); } while (W === H || a === b || W - a === H - b || a < 0.3 * W || a > 0.6 * W || b < 0.3 * H || b > 0.6 * H);
    const Wd = Math.max(W, 0.8 * H), Hd = 1.12 * Math.max(H, 0.5 * W), ad = (a / W) * Wd, bd = (b / H) * Hd, flip = r.chance(0.5);
    let pts = [[0, 0], [Wd, 0], [Wd, Hd - bd], [Wd - ad, Hd - bd], [Wd - ad, Hd], [0, Hd]]; if (flip) pts = pts.map(([x, y]) => [Wd - x, y]);
    return { W, H, a, b, pts, s: [W, H - b, a, b, W - a, H], P: 2 * (W + H), A: W * H - a * b };
  }
  const Lpic = (L, u, hide = [], x = -1) => { const t = L.s.map((v, i) => (i === x ? '**x**' : hide.includes(i) ? '' : `${v} ${u}`)); return { w: 60, h: 42, alt: `An L-shape. The labels on its sides, in order, are ${t.map((v) => v.replace(/\*\*/g, '') || 'no label').join(', ')}`, draw: (d) => rectilinear(d, L.pts, t, 60, 42, [2, 3]) }; };
  const NDA = 'All corners are right angles. Not drawn accurately.';

  play('5.09.06', {
    quick: {
      'missing-side': (r) => {
        const L = lShape(r, 3, 14), up = r.chance(0.5), [T, c, o] = up ? [L.H, L.b, L.a] : [L.W, L.a, L.b], v = T - c;
        if (T - o < 1 || !uniq([v, T + c, T - o])) return null;
        return { q: `What is the length of x? ${NDA}`, diagram: Lpic(L, 'cm', [], up ? 1 : 4), a: `${v} cm`,
          x: [['added-the-sides', `${T + c} cm`, `This is ${T} + ${c}. Side x is only part of the ${T} cm side, so it must be shorter.`], ['used-wrong-side', `${T - o} cm`, `This is ${T} − ${o}, but the ${o} cm side goes ${up ? 'across, not up' : 'up, not across'}.`]], why: `Opposite sides of the whole shape have equal totals. x + ${c} = ${T}, so x = ${T} − ${c} = ${v} cm.` };
      },
      'perimeter': (r) => {
        const L = lShape(r, 3, 12), h = r.chance(0.5) ? [1, 4] : [2, 3], given = L.P - L.s[h[0]] - L.s[h[1]], one = L.P - L.s[h[0]], both = L.P + 2 * L.s[4];
        return { q: `What is the perimeter of this shape? ${NDA}`, diagram: Lpic(L, 'm', h), a: `${L.P} m`,
          x: [['missed-unlabelled-sides', `${given} m`, 'This adds only the four sides with labels. Two sides have no label.'], r.chance(0.6) ? ['missed-one-side', `${one} m`, `This misses the side of ${L.s[h[0]]} m. Tick each side as you add it.`] : ['counted-the-inside-line', `${both} m`, `This adds the perimeters of two rectangles. The line of ${L.s[4]} m where they join is inside the shape.`]], why: `The missing sides are ${L.s[h[0]]} m and ${L.s[h[1]]} m. Then ${L.s.join(' + ')} = ${L.P} m.` };
      },
      'area': (r) => {
        const L = lShape(r, 3, 11), r1 = L.W * (L.H - L.b), r2 = (L.W - L.a) * L.b;
        return { q: `What is the area of this shape? ${NDA}`, diagram: Lpic(L, 'cm'), a: `${L.A} cm^2`,
          x: r.chance(0.5) ? [['overlap-counted-twice', `${r1 + (L.W - L.a) * L.H} cm^2`, `This adds ${L.W} × ${L.H - L.b} and ${L.W - L.a} × ${L.H}. Those rectangles overlap, so part is counted twice.`], ['left-out-a-part', `${r1} cm^2`, `This is only the bottom rectangle, ${L.W} × ${L.H - L.b}. Add the top part as well.`]] : [['ignored-the-missing-corner', `${L.W * L.H} cm^2`, `This is ${L.W} × ${L.H}, the whole rectangle. A corner is missing, so the area is less.`], ['left-out-a-part', `${r1} cm^2`, `This is only the bottom rectangle, ${L.W} × ${L.H - L.b}. Add the top part as well.`]], why: `Split it into two rectangles: ${L.W} × ${L.H - L.b} = ${r1} and ${L.W - L.a} × ${L.b} = ${r2}. ${r1} + ${r2} = ${L.A} cm^2.` };
      },
      'part-taken-away': (r) => {
        const W = r.int(8, 15), H = r.int(6, W - 1), a = r.int(2, 5), b = r.int(1, 4), [g, p, rest] = r.pick([['garden', 'pond', 'grass'], ['wall', 'window', 'wall that is left'], ['lawn', 'flower bed', 'grass']]); if (a <= b || (g === 'wall' && (W > 10 || H > 7))) return null;
        const w = [['added-the-part', `${W * H + a * b} m^2`, `The ${p} is not part of the area you want, so take it away.`], ['took-away-the-perimeter', `${W * H - 2 * (a + b)} m^2`, `This takes away the perimeter of the ${p}. Take away its area.`], ['subtracted-the-lengths', `${(W - a) * (H - b)} m^2`, `This takes ${a} and ${b} from the lengths first. Find the two areas, then subtract.`]];
        return { q: `A ${g} is ${W} m by ${H} m. It has a ${p} ${a} m by ${b} m in it.\nWhat is the area of the ${rest}?`, a: `${W * H - a * b} m^2`, x: [w[2], r.pick([w[0], w[1]])], why: `${W} × ${H} = ${W * H} and ${a} × ${b} = ${a * b}. Then ${W * H} − ${a * b} = ${W * H - a * b} m^2.` };
      },
      'corner-cut-off': (r) => {
        const W = r.int(7, 14), H = r.int(6, W - 1), a = r.int(2, W - 4), b = r.int(1, H - 4), P = 2 * (W + H); if (a <= b) return null;
        const w = [['took-away-the-cut', `${P - a - b} cm`, `This takes ${a} and ${b} from ${P}. But the cut makes two new edges of the same lengths.`], ['took-away-small-perimeter', `${P - 2 * (a + b)} cm`, `This takes away the perimeter of the small rectangle. But the cut makes new edges too.`], ['added-the-cut', `${P + a + b} cm`, `This adds the two new edges, but the same lengths were cut off the outside.`]];
        return { q: `A ${a} cm by ${b} cm rectangle is cut from the corner of ${an(W)} cm by ${H} cm rectangle.\nWhat is the perimeter of the shape that is left?`, a: `${P} cm`, x: r.shuffle(w).slice(0, 2), why: `The new edges, ${a} cm and ${b} cm, replace the ones cut off. The perimeter stays 2 × (${W} + ${H}) = ${P} cm.` };
      },
      'which-calculation': (r) => {
        const L = lShape(r, 3, 12), w = L.W - L.a, h = L.H - L.b;
        return { q: `Which calculation gives the area? ${NDA}`, diagram: Lpic(L, 'cm'), a: `${L.W} × ${h} + ${w} × ${L.b}`,
          x: [['overlap-counted-twice', `${L.W} × ${h} + ${w} × ${L.H}`, 'These two rectangles overlap, so part of the shape is counted twice.'], ['added-the-missing-corner', `${L.W} × ${L.H} + ${L.a} × ${L.b}`, `${L.a} × ${L.b} is the missing corner. It should be taken away, not added.`]], why: `Split the shape with a line across. The bottom part is ${L.W} by ${h} and the top part is ${w} by ${L.b}.` };
      },
    },
    spot: {
      'missing-side-wrong-pair': (r) => {
        const L = lShape(r, 3, 12), v = L.H - L.a; if (v < 1 || v === L.H - L.b) return null; const P = L.P - (L.H - L.b) + v;
        return { q: `Find side x and the perimeter. ${NDA}`, diagram: Lpic(L, 'cm', [], 1), lines: [maybe(r, `The whole height is ${L.H} cm`), [`x = ${L.H} − ${L.a} = ${v} cm`], `P = ${[L.W, v, L.a, L.b, L.W - L.a, L.H].join(' + ')}`, `P = ${P} cm`], got: `${P} cm`, a: `${L.P} cm`,
          why: `The ${L.a} cm side goes across. Side x goes up, so use the ${L.b} cm side.`, fix: [`x = ${L.H} − ${L.b} = ${L.H - L.b} cm`, `P = ${L.s.join(' + ')} = ${L.P} cm`] };
      },
      'missed-unlabelled-sides': (r) => {
        const L = lShape(r, 3, 12), h = r.chance(0.5) ? [1, 4] : [2, 3], g = L.s.filter((_, i) => !h.includes(i));
        return { q: `Find the perimeter. ${NDA}`, diagram: Lpic(L, 'm', h), lines: [maybe(r, 'Add all the outside edges'), [`P = ${g.join(' + ')}`], `P = ${sum(g)} m`], got: `${sum(g)} m`, a: `${L.P} m`,
          why: 'Only the sides with labels were added. The shape has six sides.', fix: [`The missing sides are ${L.s[h[0]]} m and ${L.s[h[1]]} m`, `P = ${L.s.join(' + ')} = ${L.P} m`] };
      },
      'overlap-counted-twice': (r) => {
        const L = lShape(r, 3, 11), h = L.H - L.b, w = L.W - L.a, A1 = L.W * h, A2 = w * L.H;
        return { q: `Split the shape into a bottom part and a top part. Find the area. ${NDA}`, diagram: Lpic(L, 'cm'), lines: [`Bottom part = ${L.W} × ${h} = ${A1}`, [`Top part = ${w} × ${L.H} = ${A2}`], `${A1} + ${A2} = ${A1 + A2}`, `Area = ${A1 + A2} cm^2`], got: `${A1 + A2} cm^2`, a: `${L.A} cm^2`,
          why: `${L.H} cm is the height of the whole shape. The top part is only ${L.b} cm high.`, fix: [`Top part = ${w} × ${L.b} = ${w * L.b}`, `${A1} + ${w * L.b} = ${L.A}`, `Area = ${L.A} cm^2`] };
      },
      'added-the-missing-corner': (r) => {
        const W = r.int(7, 12), H = r.int(6, W - 1), a = r.int(2, W - 4), b = r.int(2, H - 3), A = W * H, c = a * b;
        return { q: `A ${a} cm by ${b} cm rectangle is cut from ${an(W)} cm by ${H} cm rectangle. Find the area that is left.`, lines: [`Whole rectangle = ${W} × ${H} = ${A}`, `Part cut out = ${a} × ${b} = ${c}`, [`Area left = ${A} + ${c}`], `Area left = ${A + c} cm^2`], got: `${A + c} cm^2`, a: `${A - c} cm^2`,
          why: 'The small rectangle was cut out, so the area gets smaller. Take it away.', fix: [`Area left = ${A} − ${c}`, `Area left = ${A - c} cm^2`] };
      },
      'took-away-the-cut': (r) => {
        const W = r.int(7, 14), H = r.int(6, W - 1), a = r.int(2, W - 4), b = r.int(1, H - 4), P = 2 * (W + H); if (a <= b) return null;
        return { q: `A ${a} cm by ${b} cm rectangle is cut from the corner of ${an(W)} cm by ${H} cm rectangle. Find the perimeter of the shape that is left.`, lines: [`Perimeter before = 2 × (${W} + ${H}) = ${P}`, [`The cut makes the perimeter ${a + b} cm shorter`], maybe(r, `${P} − ${a + b} = ${P - a - b}`), `Perimeter = ${P - a - b} cm`], got: `${P - a - b} cm`, a: `${P} cm`,
          why: `The cut makes two new edges, ${a} cm and ${b} cm. They replace the lengths that were cut off.`, fix: ['The perimeter stays the same', `Perimeter = ${P} cm`] };
      },
    },
  });

  /* ---------- 5.09.07 Triangles and parallelograms ---------- */
  const ISO = [[3, 4, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [9, 12, 15], [12, 9, 15], [8, 15, 17], [4, 3, 5]]; // half base, height, sloping side
  /** isosceles triangle to scale */
  const isoTri = (x, y, z, u = 'cm') => { const b = 2 * x, k = Math.min(36 / b, (y > 1.7 * x ? 38 : 28) / y), bw = b * k, hh = y * k, W = bw + 26; return { w: W, h: hh + 9, alt: `An isosceles triangle with base ${b} ${u}, two sloping sides of ${z} ${u} and a dashed height of ${y} ${u}`, draw: (d) => {
    const A = [13, 2 + hh], B = [13 + bw, 2 + hh], C = [13 + bw / 2, 2]; d.poly([A, B, C], { fill: FILL }); d.line(C[0], C[1], C[0], 2 + hh, { dash: true, w: 0.3 }); d.rightAngle(C[0], 2 + hh, 0, 90, 1.8);
    lab(d, `${b} ${u}`, C[0], hh + 5.4); lab(d, `${y} ${u}`, C[0] + 0.9, 2 + hh * 0.72, { align: 'left', size: 7.5 }); lab(d, `${z} ${u}`, (A[0] + C[0]) / 2 - 1.5, 2 + hh / 2 - 1.2, { align: 'right' }); lab(d, `${z} ${u}`, (B[0] + C[0]) / 2 + 1.5, 2 + hh / 2 - 1.2, { align: 'left' });
  } }; };
  /** parallelogram to scale: base b, height h, sloping side s, off = how far the top is moved across */
  const para = (b, h, s, off, u = 'cm') => { const k = Math.min(44 / (b + off), 24 / h), bw = b * k, hh = h * k, o = off * k, W = bw + o + 18; return { w: W, h: hh + 9, alt: `A parallelogram with base ${b} ${u}, sloping sides of ${s} ${u} and a dashed height of ${h} ${u}`, draw: (d) => {
    const x = 3, y = 2; d.poly([[x, y + hh], [x + bw, y + hh], [x + bw + o, y], [x + o, y]], { fill: FILL2 }); d.line(x + o, y, x + o, y + hh, { dash: true, w: 0.3 }); d.rightAngle(x + o, y + hh, 0, 90, 1.8);
    lab(d, `${b} ${u}`, x + bw / 2, y + hh + 3.4); lab(d, `${h} ${u}`, x + o + 1, y + hh * 0.5, { align: 'left', size: 7.5 }); lab(d, `${s} ${u}`, x + bw + o / 2 + 1.8, y + hh / 2 + 0.8, { align: 'left' });
  } }; };
  const SLANT = [[4, 5, 3], [3, 5, 4], [8, 10, 6], [6, 10, 8], [12, 13, 5], [4, 5, 3], [3, 5, 4]]; // height, sloping side, offset
  const pickPara = (r) => { const [h, s, off] = r.pick(SLANT), b = r.int(off + 3, 14); return b === s || b * h > 150 ? null : [b, h, s, off]; };
  /** right-angled triangle to scale: p across, q up, c the longest side */
  const rightTri = (p, q, c, flip) => { const k = Math.min(38 / p, 26 / q), bw = p * k, hh = q * k; return { w: bw + 24, h: hh + 9, alt: `A right-angled triangle with sides ${p} cm, ${q} cm and ${c} cm. The right angle is between the ${p} cm and ${q} cm sides`, draw: (d) => {
    const x = 12, y = 2, X = (v) => (flip ? 2 * x + bw - v : v); d.poly([[X(x), y + hh], [X(x + bw), y + hh], [X(x), y]], { fill: FILL }); d.rightAngle(X(x), y + hh, flip ? 180 : 0, 90, 2.2);
    lab(d, `${p} cm`, x + bw / 2, y + hh + 3.4); lab(d, `${q} cm`, X(x - 1.5), y + hh / 2, { align: flip ? 'left' : 'right' }); lab(d, `${c} cm`, X(x + bw / 2 + 1.5), y + hh / 2 - 1.6, { align: flip ? 'right' : 'left' });
  } }; };

  play('5.09.07', {
    quick: {
      'area-of-triangle': (r) => {
        const [x, y, z] = r.pick(ISO), b = 2 * x;
        return { q: 'What is the area of this triangle?', diagram: isoTri(x, y, z), a: `${x * y} cm^2`,
          x: [['forgot-the-half', `${b * y} cm^2`, `This is ${b} × ${y}, which is a whole rectangle. A triangle is half of it.`], r.chance(0.5) ? ['used-sloping-side', `${x * z} cm^2`, `This uses the sloping side, ${z} cm. Use the perpendicular height, ${y} cm.`] : ['halved-both', `${(x * y) / 2} cm^2`, `This halves both ${b} and ${y}. Halve only once.`]].map((o) => (/\.\d/.test(o[1]) ? ['used-sloping-side', `${x * z} cm^2`, `This uses the sloping side, ${z} cm. Use the perpendicular height, ${y} cm.`] : o)), why: `A = {1|2} × ${b} × ${y} = ${x} × ${y} = ${x * y} cm^2.` };
      },
      'area-of-parallelogram': (r) => {
        const g = pickPara(r); if (!g) return null; const [b, h, s, off] = g;
        return { q: 'What is the area of this parallelogram?', diagram: para(b, h, s, off), a: `${b * h} cm^2`,
          x: [['used-sloping-side', `${b * s} cm^2`, `This is ${b} × ${s}. Use the perpendicular height, ${h} cm, not the sloping side.`], (b * h) % 2 === 0 ? ['halved-like-triangle', `${(b * h) / 2} cm^2`, 'This halves the area. Only a triangle needs the {1|2}.'] : ['perimeter-not-area', `${2 * (b + s)} cm^2`, 'This adds the sides, which gives the perimeter.']], why: `A = base × perpendicular height = ${b} × ${h} = ${b * h} cm^2.` };
      },
      'perimeter-of-triangle': (r) => {
        const [x, y, z] = r.pick(ISO), b = 2 * x, P = b + 2 * z;
        return { q: 'What is the perimeter of this triangle?', diagram: isoTri(x, y, z), a: `${P} cm`,
          x: r.chance(0.5) ? [['included-the-height', `${P + y} cm`, `This adds the height, ${y} cm. The dashed line is inside the triangle, not on the edge.`], ['missed-a-side', `${b + z} cm`, `This adds only two sides. There are two sloping sides of ${z} cm.`]] : [['included-the-height', `${P + y} cm`, `This adds the height, ${y} cm. The dashed line is inside the triangle, not on the edge.`], ['area-not-perimeter', `${x * y} cm`, 'This is the area. For the perimeter, add the three sides.']], why: `Add the three sides: ${b} + ${z} + ${z} = ${P} cm.` };
      },
      'perimeter-of-parallelogram': (r) => {
        const g = pickPara(r); if (!g) return null; const [b, h, s, off] = g, P = 2 * (b + s);
        return { q: 'What is the perimeter of this parallelogram?', diagram: para(b, h, s, off, 'm'), a: `${P} m`,
          x: [r.chance(0.5) ? ['used-the-height', `${2 * (b + h)} m`, `This uses the height, ${h} m. The edges are ${b} m and ${s} m.`] : ['added-two-sides', `${b + s} m`, 'This adds only two sides. A parallelogram has four sides.'], ['included-the-height', `${P + h} m`, `This adds the height, ${h} m, as well. The dashed line is inside the shape, not on the edge.`]], why: `Add all four sides: ${b} + ${s} + ${b} + ${s} = ${P} m.` };
      },
      'right-angled-triangle': (r) => {
        const [p0, q0, c] = r.pick([[4, 3, 5], [8, 6, 10], [12, 5, 13], [8, 15, 17], [12, 9, 15], [6, 8, 10], [12, 16, 20], [16, 12, 20], [3, 4, 5]]), [p, q] = [p0, q0], ev = p % 2 === 0 ? p : q;
        return { q: 'What is the area of this triangle?', diagram: rightTri(p, q, c, r.chance(0.5)), a: `${(p * q) / 2} cm^2`,
          x: [['used-longest-side', `${(ev * c) / 2} cm^2`, `This uses the ${c} cm side. Use the two sides that meet at the right angle.`], r.chance(0.6) ? ['forgot-the-half', `${p * q} cm^2`, `This is ${p} × ${q}, which is a whole rectangle. A triangle is half of it.`] : ['perimeter-not-area', `${p + q + c} cm^2`, 'This adds the three sides, which gives the perimeter.']], why: `The base and height meet at the right angle. A = {1|2} × ${p} × ${q} = ${(p * q) / 2} cm^2.` };
      },
      'missing-height': (r) => {
        const b = r.int(4, 12), h = r.int(3, 9), A = b * h; if (b === h || A < 20) return null;
        return { q: `A parallelogram has an area of ${A} cm^2 and a base of ${b} cm.\nWhat is its perpendicular height?`, a: `${h} cm`,
          x: [r.chance(0.5) && h % 2 === 0 ? ['halved-like-triangle', `${h / 2} cm`, 'This halves the answer. Only a triangle needs the {1|2}.'] : ['doubled-like-triangle', `${2 * h} cm`, `This doubles the area first, as you would for a triangle. A parallelogram is base × height.`], ['subtracted', `${A - b} cm`, `This is ${A} − ${b}. Area is base × height, so divide.`]], why: `Height = area ÷ base = ${A} ÷ ${b} = ${h} cm.` };
      },
    },
    spot: {
      'forgot-the-half': (r) => {
        const [x, y, z] = r.pick(ISO), b = 2 * x;
        return { q: 'Find the area of the triangle.', diagram: isoTri(x, y, z), lines: [maybe(r, `The base is ${b} cm`), [`A = ${b} × ${y}`], `A = ${b * y} cm^2`], got: `${b * y} cm^2`, a: `${x * y} cm^2`,
          why: `${b} × ${y} is a whole rectangle. A triangle is half of a rectangle.`, fix: [`A = {1|2} × ${b} × ${y}`, `A = ${x} × ${y} = ${x * y} cm^2`] };
      },
      'used-sloping-side': (r) => {
        const g = pickPara(r); if (!g) return null; const [b, h, s, off] = g;
        return { q: 'Find the area of the parallelogram.', diagram: para(b, h, s, off), lines: ['A = base × perpendicular height', maybe(r, `The base is ${b} cm`), [`The perpendicular height is ${s} cm`], `A = ${b} × ${s} = ${b * s} cm^2`], got: `${b * s} cm^2`, a: `${b * h} cm^2`,
          why: `${s} cm is the sloping side. The perpendicular height goes straight up from the base, at 90°.`, fix: [`The perpendicular height is ${h} cm`, `A = ${b} × ${h} = ${b * h} cm^2`] };
      },
      'halved-parallelogram': (r) => {
        const g = pickPara(r); if (!g) return null; const [b, h, s, off] = g; if ((b * h) % 2) return null;
        return { q: 'Find the area of the parallelogram.', diagram: para(b, h, s, off), lines: [maybe(r, `The perpendicular height is ${h} cm`), [`A = {1|2} × ${b} × ${h}`], `A = ${(b * h) / 2} cm^2`], got: `${(b * h) / 2} cm^2`, a: `${b * h} cm^2`,
          why: 'The {1|2} is for triangles. A parallelogram can be cut and moved to make a whole rectangle.', fix: [`A = ${b} × ${h}`, `A = ${b * h} cm^2`] };
      },
      'used-the-height-for-perimeter': (r) => {
        const g = pickPara(r); if (!g) return null; const [b, h, s, off] = g;
        return { q: 'Find the perimeter of the parallelogram.', diagram: para(b, h, s, off), lines: [maybe(r, 'Add all four sides'), [`P = ${b} + ${h} + ${b} + ${h}`], `P = ${2 * (b + h)} cm`], got: `${2 * (b + h)} cm`, a: `${2 * (b + s)} cm`,
          why: `${h} cm is the height inside the shape. The edges are ${b} cm and ${s} cm.`, fix: [`P = ${b} + ${s} + ${b} + ${s}`, `P = ${2 * (b + s)} cm`] };
      },
      'halved-both': (r) => {
        const x = r.int(2, 8), h = 2 * r.int(2, 7), b = 2 * x;
        return { q: `A triangle has a base of ${b} cm and a perpendicular height of ${h} cm. Find its area.`, lines: [`A = {1|2} × ${b} × ${h}`, [`A = ${x} × ${h / 2}`], `A = ${(x * h) / 2} cm^2`], got: `${(x * h) / 2} cm^2`, a: `${x * h} cm^2`,
          why: `Both numbers were halved. Halve only one of them.`, fix: [`A = ${x} × ${h}`, `A = ${x * h} cm^2`] };
      },
      'included-the-height': (r) => {
        const [x, y, z] = r.pick(ISO), b = 2 * x, P = b + 2 * z;
        return { q: 'Find the perimeter of the triangle.', diagram: isoTri(x, y, z), lines: [maybe(r, 'Perimeter is the distance around the edge'), [`P = ${b} + ${z} + ${z} + ${y}`], `P = ${P + y} cm`], got: `${P + y} cm`, a: `${P} cm`,
          why: `The height of ${y} cm is inside the triangle. It is not one of the edges.`, fix: [`P = ${b} + ${z} + ${z}`, `P = ${P} cm`] };
      },
    },
  });

  /* ---------- 5.09.08 Volume by counting cubes ---------- */
  const SOLID = 'A solid made from centimetre cubes';
  const stacks = (g) => g.map((row, i) => `${i === 0 ? 'back' : 'front'} row ${row.join(' + ')} = ${sum(row)}`).join(', ');
  play('5.09.08', {
    quick: {
      'count-the-cubes': (r) => {
        const g = stairs(r, 2, r.int(2, 3), r.int(2, 3)); if (!g) return null; const V = sum([].concat(...g)), s = seen(g), c = 2 * g[0].length; if (!uniq([V, s.cubes, s.faces, c]) && V === s.cubes) return null;
        const W = [['ignored-hidden-cubes', s.cubes, `This counts only the cubes you can see. Some cubes are hidden underneath or behind.`], ['counted-faces', s.faces, `This counts the square faces you can see. One cube can show more than one face.`], ['one-layer-only', c, `This counts only the bottom layer. There are cubes on top of it.`]].filter((w) => w[1] !== V);
        const x = r.shuffle(W).slice(0, 2); if (x.length < 2 || !uniq([V, ...x.map((t) => t[1])])) return null;
        return { q: 'This solid is made from centimetre cubes, with no gaps.\nWhat is its volume?', diagram: iso(g, SOLID), a: `${V} cm^3`, x: x.map(([t, v, f]) => [t, `${v} cm^3`, f]), why: `Count each stack: ${stacks(g)}. That is ${V} cubes.` };
      },
      'two-layers': (r) => {
        const a = r.int(3, 6), b = r.int(2, 4), c = r.int(2, a - 1), e = r.int(1, b), V = a * b + c * e; if (e === b && c === a - 1 && r.chance(0.5)) return null;
        const W = [['doubled-the-bottom', 2 * a * b, `This uses two layers the same size. The top layer is smaller.`], ['added-the-lengths', a + b + c + e, `This adds the lengths. Multiply to find the cubes in each layer.`], ['bottom-layer-only', a * b, `This is only the bottom layer. Add the top layer as well.`]], x = r.shuffle(W).slice(0, 2); if (!uniq([V, ...x.map((t) => t[1])])) return null;
        return { q: `A shape is made from centimetre cubes. The bottom layer is ${a} cubes by ${b} cubes. The top layer is ${cubes(c)} by ${cubes(e)}.\nWhat is its volume?`, a: `${V} cm^3`, x: x.map(([t, v, f]) => [t, `${v} cm^3`, f]), why: `Bottom: ${a} × ${b} = ${a * b}. Top: ${c} × ${e} = ${c * e}. ${a * b} + ${c * e} = ${V} cm^3.` };
      },
      'full-block': (r) => {
        const C = r.int(3, 5), R = r.int(2, 3), H = r.int(2, 3), g = Array.from({ length: R }, () => Array(C).fill(H)), V = C * R * H, s = seen(g);
        const W = [['ignored-hidden-cubes', `${s.cubes} cm^3`, 'This counts only the cubes you can see. Some cubes are hidden inside.'], ['square-units', `${V} cm^2`, 'The number is right, but volume is measured in cubic units: cm^3.'], ['counted-faces', `${s.faces} cm^3`, 'This counts the square faces you can see, not the cubes.']];
        return { q: 'This block is made from centimetre cubes.\nWhat is its volume?', diagram: iso(g, 'A block made from centimetre cubes'), a: `${V} cm^3`, form: true, x: [W[0], r.pick([W[1], W[2]])], why: `One layer has ${C} × ${R} = ${C * R} cubes. There are ${H} layers, so ${C * R} × ${H} = ${V} cm^3.` };
      },
      'finish-the-cuboid': (r) => {
        const g = stairs(r, 2, 3, r.int(2, 3)); if (!g) return null; const V = sum([].concat(...g)), M = g[0][0], B = 6 * M, s = seen(g).cubes; if (B - V < 2) return null;
        const W = [['whole-cuboid', B, `This is all the cubes in the finished cuboid. Take away the ${V} cubes that are there already.`], ['cubes-there-already', V, `This is the number of cubes there already. Find how many more are needed.`], ['ignored-hidden-cubes', B - s, `This takes away only the cubes you can see. Some cubes are hidden.`]], top = [].concat(...g).filter((v) => v < M).length;
        let x = r.shuffle(W).slice(0, 2); if (top < B - V && r.chance(0.7)) x = [['top-layer-only', top, `This fills only the gaps in the top layer. There are gaps lower down as well.`], x[0]];
        if (!uniq([B - V, ...x.map((t) => t[1])])) return null;
        return { q: `This solid has no gaps. You add cubes to make a cuboid 3 cubes long, 2 cubes deep and ${M} cubes high.\nHow many **more** cubes do you need?`, diagram: iso(g, SOLID), a: String(B - V), x: x.map(([t, v, f]) => [t, String(v), f]), why: `The cuboid has 3 × 2 × ${M} = ${B} cubes. The solid has ${V}. ${B} − ${V} = ${B - V}.` };
      },
      'staircase': (r) => {
        const n = r.int(3, 5), w = r.int(2, n === 5 ? 3 : 4), T = (n * (n + 1)) / 2, H = Array.from({ length: n }, (_, i) => n - i), g = Array.from({ length: w }, () => H);
        const W = [['one-slice-only', T, `This is only one slice of the staircase. It is ${w} cubes wide.`], ['full-cuboid', n * n * w, `This is a full cuboid. The steps get shorter, so there are fewer cubes.`], ['counted-the-steps', n * w, `This counts only the bottom layer. There are cubes on top of it.`]], x = r.shuffle(W).slice(0, 2); if (!uniq([T * w, ...x.map((t) => t[1])])) return null;
        return { q: `This staircase is made from centimetre cubes. It is ${w} cubes wide.\nWhat is its volume?`, diagram: iso(g, `A staircase made from centimetre cubes, with ${n} steps`, 56, 44), a: `${T * w} cm^3`, x: x.map(([t, v, f]) => [t, `${v} cm^3`, f]), why: `One slice has ${H.slice().reverse().join(' + ')} = ${T} cubes. ${T} × ${w} = ${T * w} cm^3.` };
      },
    },
    spot: {
      'ignored-hidden-cubes': (r) => {
        const g = stairs(r, 2, r.int(2, 3), r.int(2, 3)); if (!g) return null; const V = sum([].concat(...g)), s = seen(g).cubes; if (V === s) return null;
        return { q: 'This solid is made from centimetre cubes, with no gaps. Find its volume.', diagram: iso(g, SOLID), lines: [`I can see ${s} cubes`, ['No cubes are hidden'], `Volume = ${s} cm^3`], got: `${s} cm^3`, a: `${V} cm^3`,
          why: `There ${V - s === 1 ? 'is 1 hidden cube' : `are ${V - s} hidden cubes`}. Hidden cubes hold up the ones on top.`, fix: [`Count each stack: ${[].concat(...g).join(' + ')} = ${V}`, `Volume = ${V} cm^3`] };
      },
      'multiplied-the-layers': (r) => {
        const a = r.int(3, 5), b = r.int(2, 4), c = r.int(2, a - 1), e = r.int(1, 2), p = a * b, q = c * e; if (p * q > 120) return null;
        return { q: `A shape is made from centimetre cubes. The bottom layer is ${a} cubes by ${b} cubes. The top layer is ${cubes(c)} by ${cubes(e)}. Find its volume.`, lines: [`Bottom layer: ${a} × ${b} = ${p}`, `Top layer: ${c} × ${e} = ${q}`, [`Volume = ${p} × ${q}`], `Volume = ${p * q} cm^3`], got: `${p * q} cm^3`, a: `${p + q} cm^3`,
          why: 'The layers sit on top of each other. Add the layers together.', fix: [`Volume = ${p} + ${q}`, `Volume = ${p + q} cm^3`] };
      },
      'forgot-the-width': (r) => {
        const n = r.int(3, 5), w = r.int(2, 4), T = (n * (n + 1)) / 2, H = Array.from({ length: n }, (_, i) => i + 1);
        return { q: `A staircase is made from centimetre cubes. It is ${w} cubes wide. Its steps are ${H.join(', ')} cubes tall. Find its volume.`, lines: [`${H.join(' + ')} = ${T}`, [`The whole staircase has ${T} cubes`], `Volume = ${T} cm^3`], got: `${T} cm^3`, a: `${T * w} cm^3`,
          why: `${T} cubes is only one slice. The staircase is ${w} cubes wide, so there are ${w} slices.`, fix: [`The whole staircase has ${T} × ${w} = ${T * w} cubes`, `Volume = ${T * w} cm^3`] };
      },
      'counted-faces': (r) => {
        const C = r.int(3, 5), R = r.int(2, 3), H = r.int(2, 3), g = Array.from({ length: R }, () => Array(C).fill(H)), f = seen(g).faces, V = C * R * H; if (f === V) return null;
        return { q: 'This block is made from centimetre cubes. Find its volume.', diagram: iso(g, 'A block made from centimetre cubes'), lines: [[`The number of squares I can see is the volume`], `Top ${C * R}, front ${C * H}, side ${R * H}`, `${C * R} + ${C * H} + ${R * H} = ${f}`, `Volume = ${f} cm^3`], got: `${f} cm^3`, a: `${V} cm^3`,
          why: 'Volume is the number of cubes, not the number of squares on the outside.', fix: [`One layer has ${C} × ${R} = ${C * R} cubes`, `There are ${H} layers: ${C * R} × ${H} = ${V}`, `Volume = ${V} cm^3`] };
      },
      'added-the-number-of-layers': (r) => {
        const a = r.int(3, 6), b = r.int(2, 5), h = r.int(3, 6), p = a * b;
        return { q: `A cuboid is built from centimetre cubes. Each layer is ${a} cubes by ${b} cubes. There are ${h} layers. Find its volume.`, lines: [`One layer: ${a} × ${b} = ${p}`, maybe(r, `There are ${h} layers`), [`Volume = ${p} + ${h}`], `Volume = ${p + h} cm^3`], got: `${p + h} cm^3`, a: `${p * h} cm^3`,
          why: `Each of the ${h} layers has ${p} cubes, so multiply.`, fix: [`Volume = ${p} × ${h}`, `Volume = ${p * h} cm^3`] };
      },
    },
  });

  /* ---------- 5.09.09 Volume of cuboids ---------- */
  play('5.09.09', {
    quick: {
      'volume-of-cuboid': (r) => {
        const l = r.int(4, 9), w = r.int(2, 5), h = r.int(2, 6), V = l * w * h; if (l <= w) return null;
        const W = [['added-the-lengths', l + w + h, `This is ${l} + ${w} + ${h}. For volume, multiply the three lengths.`], ['two-lengths-only', l * w, `This is ${l} × ${w}, the area of the base. Multiply by the height as well.`], ['surface-area', 2 * (l * w + l * h + w * h), 'This adds the areas of the six faces. For volume, multiply the three lengths.']], x = r.shuffle(W).slice(0, 2); if (!uniq([V, ...x.map((t) => t[1])])) return null;
        return { q: 'What is the volume of this cuboid?', diagram: box(l, w, h, [`${l} cm`, `${w} cm`, `${h} cm`]), a: `${V} cm^3`, x: x.map(([t, v, f]) => [t, `${v} cm^3`, f]), why: `V = ${l} × ${w} × ${h}. ${l} × ${w} = ${l * w}, and ${l * w} × ${h} = ${V} cm^3.` };
      },
      'volume-of-cube': (r) => {
        const s = r.pick([2, 3, 4, 5, 6, 10]), u = r.pick(['cm', 'm']), W = [['multiplied-by-3', 3 * s, `This is ${s} × 3. Cubed means ${s} × ${s} × ${s}.`], ['squared-not-cubed', s * s, `This is ${s} × ${s}, the area of one face. Multiply by ${s} again.`], ['one-too-many', s ** 4, `This multiplies four ${s}s. A cube has three lengths, so multiply three.`]], x = r.shuffle(W).slice(0, 2); if (!uniq([s ** 3, ...x.map((t) => t[1])])) return null;
        return { q: `A cube has sides of ${s} ${u}.\nWhat is its volume?`, a: `${s ** 3} ${u}^3`, x: x.map(([t, v, f]) => [t, `${N(v)} ${u}^3`, f]), why: `V = ${s} × ${s} × ${s} = ${s ** 3} ${u}^3.` };
      },
      'different-units': (r) => {
        const l = r.pick([10, 20, 25, 30, 40]), w = r.pick([5, 10, 12, 15, 20]), h = 10 * r.int(1, 5), V = l * w * h; if (l <= w) return null;
        const W = [['did-not-convert', V / 100, `This uses ${N(h / 100)} as the height. Change ${N(h / 100)} m into cm first.`], ['metre-as-10-cm', V / 10, `This uses ${N(h / 100)} m = ${h / 10} cm. 1 m = 100 cm.`], ['metre-as-1000-cm', V * 10, `This uses ${N(h / 100)} m = ${h * 10} cm. 1 m = 100 cm.`]];
        return { q: `A box is ${l} cm long, ${w} cm wide and ${N(h / 100)} m high.\nWhat is its volume in cm^3?`, a: `${N(V)} cm^3`, x: r.shuffle(W).slice(0, 2).map(([t, v, f]) => [t, `${N(v)} cm^3`, f]), why: `${N(h / 100)} m = ${h} cm. Then ${l} × ${w} × ${h} = ${N(V)} cm^3.` };
      },
      'litres-in-a-tank': (r) => {
        const a = 10 * r.int(4, 10), b = 10 * r.int(2, 5), c = 10 * r.int(2, 5), V = a * b * c;
        const W = [['divided-by-100', V / 100, `This divides ${N(V)} by 100. 1 litre = 1000 cm^3.`], ['divided-by-10000', V / 10000, `This divides ${N(V)} by 10,000. 1 litre = 1000 cm^3.`], ['left-in-cubic-cm', V, `${N(V)} is the volume in cm^3. Change it to litres.`]];
        return { q: `A fish tank is ${a} cm long, ${b} cm wide and ${c} cm high.\nHow many litres of water does it hold when full?`, a: `${N(V / 1000)} litres`, x: r.shuffle(W).slice(0, 2).map(([t, v, f]) => [t, `${N(v)} litres`, f]), why: `V = ${a} × ${b} × ${c} = ${N(V)} cm^3. 1000 cm^3 = 1 litre, so ${N(V)} ÷ 1000 = ${N(V / 1000)} litres.` };
      },
      'missing-height': (r) => {
        const l = r.int(4, 10), w = r.int(3, 8), h = r.int(2, 9), V = l * w * h; if (l <= w) return null;
        const W = [['divided-by-one-length', w * h, `This is ${V} ÷ ${l}. Divide by the width, ${w}, as well.`], ['subtracted-the-base', V - l * w, `This is ${V} − ${l * w}. Divide by the area of the base.`]]; if (V % (l + w) === 0) W.push(['added-the-lengths', V / (l + w), `This is ${V} ÷ ${l + w}. The base is ${l} × ${w}, not ${l} + ${w}.`]);
        if (V % 2 === 0 && h % 2 === 0) W.push(['halved-as-well', h / 2, `This halves the answer. There is no {1|2} in the volume of a cuboid.`]);
        const x = W.length > 2 ? r.shuffle(W).slice(0, 2) : W; if (!uniq([h, ...x.map((t) => t[1])])) return null;
        return { q: `A cuboid has a volume of ${V} cm^3. It is ${l} cm long and ${w} cm wide.\nHow high is it?`, a: `${h} cm`, x: x.map(([t, v, f]) => [t, `${v} cm`, f]), why: `The base is ${l} × ${w} = ${l * w} cm^2. Height = ${V} ÷ ${l * w} = ${h} cm.` };
      },
      'small-cubes-in-a-box': (r) => {
        const L = 2 * r.int(3, 6), W0 = 2 * r.int(2, 5), H = 2 * r.int(1, 4), V = L * W0 * H, a = V / 8; if (L <= W0) return null;
        return { q: `A box is ${L} cm long, ${W0} cm wide and ${H} cm high.\nHow many 2 cm cubes fit inside it exactly?`, a: String(a),
          x: [['halved-the-volume', String(V / 2), `This is ${V} ÷ 2. Each cube takes up 2 × 2 × 2 = 8 cm^3, not 2 cm^3.`], r.chance(0.5) ? ['divided-by-area', String(V / 4), `This is ${V} ÷ 4. Each cube takes up 2 × 2 × 2 = 8 cm^3.`] : ['one-layer-only', String((L * W0) / 4), `This is only one layer. The box is ${H} cm high, so there ${H === 2 ? 'is 1 layer' : `are ${H / 2} layers`}.`]], why: `${L} ÷ 2 = ${L / 2}, ${W0} ÷ 2 = ${W0 / 2} and ${H} ÷ 2 = ${H / 2}. Then ${L / 2} × ${W0 / 2} × ${H / 2} = ${a}.` };
      },
    },
    spot: {
      'two-lengths-only': (r) => {
        const l = r.int(4, 9), w = r.int(2, 5), h = r.int(2, 6); if (l <= w) return null;
        return { q: 'Find the volume of the cuboid.', diagram: box(l, w, h, [`${l} cm`, `${w} cm`, `${h} cm`]), lines: [`${l} × ${w} = ${l * w}`, [`The volume is ${l * w} cm^3`]], got: `${l * w} cm^3`, a: `${l * w * h} cm^3`,
          why: `${l * w} cm^2 is only the area of the base. Multiply by the height too.`, fix: [`${l * w} × ${h} = ${l * w * h}`, `The volume is ${l * w * h} cm^3`] };
      },
      'added-the-lengths': (r) => {
        const l = r.int(4, 9), w = r.int(2, 5), h = r.int(2, 6); if (l <= w) return null;
        return { q: 'Find the volume of the cuboid.', diagram: box(l, w, h, [`${l} m`, `${w} m`, `${h} m`]), lines: [[`V = ${l} + ${w} + ${h}`], `V = ${l + w + h} m^3`], got: `${l + w + h} m^3`, a: `${l * w * h} m^3`,
          why: 'The three lengths must be multiplied, not added.', fix: [`V = ${l} × ${w} × ${h}`, `V = ${l * w * h} m^3`] };
      },
      'metre-as-10-cm': (r) => {
        const l = r.pick([10, 20, 25, 30, 40]), w = r.pick([5, 10, 12, 15, 20]), h = 10 * r.int(1, 5), b = l * w; if (l <= w) return null;
        return { q: `A box is ${l} cm long, ${w} cm wide and ${N(h / 100)} m high. Find its volume in cm^3.`, lines: [...r.shuffle([`Base = ${l} × ${w} = ${b} cm^2`, [`${N(h / 100)} m = ${h / 10} cm`]]), `V = ${b} × ${h / 10} = ${N((b * h) / 10)} cm^3`], got: `${N((b * h) / 10)} cm^3`, a: `${N(b * h)} cm^3`,
          why: '1 m = 100 cm, not 10 cm.', fix: [`${N(h / 100)} m = ${h} cm`, `V = ${b} × ${h} = ${N(b * h)} cm^3`] };
      },
      'litre-as-100': (r) => {
        const a = 10 * r.int(4, 10), b = 10 * r.int(2, 5), c = 10 * r.int(2, 5), V = a * b * c;
        return { q: `A tank is ${a} cm long, ${b} cm wide and ${c} cm high. How many litres does it hold?`, lines: [`V = ${a} × ${b} × ${c} = ${N(V)} cm^3`, ['1 litre = 100 cm^3'], maybe(r, `${N(V)} ÷ 100 = ${N(V / 100)}`), `It holds ${N(V / 100)} litres`], got: `${N(V / 100)} litres`, a: `${N(V / 1000)} litres`,
          why: '1 cm^3 holds 1 ml, and 1 litre is 1000 ml. So 1 litre is 1000 cm^3.', fix: ['1 litre = 1000 cm^3', `${N(V)} ÷ 1000 = ${N(V / 1000)}`, `It holds ${N(V / 1000)} litres`] };
      },
      'subtracted-the-base': (r) => {
        const l = r.int(4, 10), w = r.int(3, 8), h = r.int(2, 9), V = l * w * h, b = l * w; if (l <= w) return null;
        return { q: `A cuboid has a volume of ${V} cm^3. It is ${l} cm long and ${w} cm wide. Find its height.`, lines: [`Base = ${l} × ${w} = ${b} cm^2`, 'Volume = base × height', [`Height = ${V} − ${b}`], `Height = ${V - b} cm`], got: `${V - b} cm`, a: `${h} cm`,
          why: 'Volume is found by multiplying, so use the inverse, which is dividing.', fix: [`Height = ${V} ÷ ${b}`, `Height = ${h} cm`] };
      },
      'cubed-as-times-3': (r) => {
        const s = r.pick([2, 4, 5, 6, 10, 3]), u = r.pick(['cm', 'm']);
        return { q: `Find the volume of a cube with sides of ${s} ${u}.`, lines: [[`${s}^3 = ${s} × 3`], `V = ${3 * s} ${u}^3`], got: `${3 * s} ${u}^3`, a: `${s ** 3} ${u}^3`,
          why: `Cubed means multiply three ${s}s together, not multiply by 3.`, fix: [`${s}^3 = ${s} × ${s} × ${s}`, `V = ${s ** 3} ${u}^3`] };
      },
    },
  });
})();
