/* Year 7 · Unit 7.08 Representing Solids: on-screen questions (Quick test and Spot the mistake) */
(function () {
  const { play, maybe, fmt: F } = RS;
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
      lab(d, 'front', f[0] + 8 * dx, f[1] + 8 * dy + 2.4, { size: 7.5 });
      if (o.side) {
        const g = P(C, R / 2, 0.3);
        arrow(d, g[0] + 8 * C30, g[1] + 8 * dy, g[0] + 1.5 * C30, g[1] + 1.5 * dy);
        lab(d, 'side', g[0] + 8 * C30, g[1] + 8 * dy + 2.4, { size: 7.5 });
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
    lab(d, 'front', f[0] - 3, f[1] + 10.2, { size: 7.5 });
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
    lab(d, 'front', x + W / 2 + 1.5, yb + 4.5, { size: 7.5, align: 'left' });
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
  /** Stairs-shaped solid whose plan, front and side views are all different shapes. */
  function distinctSolid(r) {
    for (let t = 0; t < 80; t++) {
      const R = r.int(2, 3), C = r.int(2, 3), g = stairs(r, R, C, r.int(2, 3), 0);
      const ks = [vKey(planV(g)), vKey(elevV(fronts(g))), vKey(elevV(sides(g)))];
      if (new Set(ks).size === 3) return g;
    }
    return [[3, 2, 1], [1, 1, 0]];
  }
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

  /* ---------- helpers for the games ---------- */
  const pl = (k, one) => k + ' ' + (k === 1 ? one : one + 's');
  const C2 = ' cm^2', GAPS = 'There are no gaps behind the cubes you can see.';
  const rowText = (g) => g.map((row, i) => (i === 0 ? 'back ' : i === g.length - 1 ? 'front ' : 'middle ') + row.join(', ')).join('; ');
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const flipFB = (g) => g.slice().reverse(), flipLR = (g) => g.map((row) => row.slice().reverse());
  const block = (a, b, c) => Array.from({ length: b }, () => Array(a).fill(c));
  const isoPic = (g, o = {}) => ({ w: o.w || 56, h: o.h || 38, draw: (d) => iso(d, g, 0, 1, o.w || 56, (o.h || 38) - 1, Object.assign({ maxS: 7 }, o)), alt: o.alt || 'solid made from cubes, drawn on isometric paper' });
  const planPic = (g, u = 7) => ({ w: g[0].length * u + 8, h: g.length * u + 9, draw: (d) => numPlan(d, g, 4, 1.5, u), alt: 'numbered plan with the front at the bottom: ' + rowText(g) + ' row' });
  const viewPic = (v, alt, label) => ({ w: 34, h: 24, draw: (d) => { const u = 5.4; drawView(d, v, 17 - (v.cols * u) / 2, 12 - (v.rows * u) / 2, u, label); }, alt });
  const planWords = (g) => 'rows of squares: ' + g.map((row, i) => (i === 0 ? 'back ' : i === g.length - 1 ? 'front ' : 'middle ') + row.map((h) => (h ? 'yes' : 'no')).join(' ')).join('; ');
  const cols = (hs) => 'columns ' + list(hs) + ' high';
  const plan$ = (g) => ({ v: planV(g), t: planWords(g) }), elev$ = (hs) => ({ v: elevV(hs), t: cols(hs) });
  /** how many cubes of a solid from stairs() can be seen (top, front or right face showing) */
  const seen = (g) => { let k = 0; const at = (i, j) => (g[i] && g[i][j]) || 0; g.forEach((row, i) => row.forEach((h, j) => { for (let z = 1; z <= h; z++) if (z === h || at(i + 1, j) < z || at(i, j + 1) < z) k++; })); return k; };
  const boxPic = (l, w, h) => ({ w: 52, h: 36, draw: (d) => isoBox(d, l, w, h, 0, 1, 52, 34), alt: `cuboid ${l} cm long, ${w} cm wide and ${h} cm high, with the front marked` });
  const three = (r, lo, hi) => { const a = []; while (a.length < 3) { const v = r.int(lo, hi); if (!a.includes(v)) a.push(v); } return a.sort((p, q) => q - p); };

  /* ---------- 7.08.01 Drawing the net of a cuboid ---------- */
  const CUBE_NETS = [['.#..', '####', '.#..'], ['#...', '####', '#...'], ['#...', '####', '.#..'], ['#...', '####', '..#.'], ['#...', '####', '...#'], ['.#..', '####', '..#.'], ['###..', '..###'], ['##..', '.###', '.#..'], ['##..', '.###', '..#.'], ['##..', '.###', '...#'], ['##..', '.##.', '..##']];
  const NOT_NETS = [['##..', '####'], ['#.#.', '####'], ['#..#', '####'], ['.##.', '####'], ['###', '###'], ['#####', '#....'], ['#####', '..#..'], ['###.', '..##', '...#'], ['##.', '###', '.#.'], ['#.#', '###', '#..']];
  /** folds a flat pattern of 6 squares and says how many different faces of the cube it covers */
  const facesCovered = (p) => {
    const has = (i, j) => p[i] && p[i][j] === '#', st = {}, seenF = new Set(), i0 = 0, j0 = p[0].indexOf('#'), todo = [[i0, j0, 'D', 'N', 'E']], opp = { D: 'U', U: 'D', N: 'S', S: 'N', E: 'W', W: 'E' };
    while (todo.length) {
      const [i, j, f, n, e] = todo.pop(); if (st[i + ',' + j]) continue; st[i + ',' + j] = 1; seenF.add(f);
      if (has(i - 1, j)) todo.push([i - 1, j, n, opp[f], e]); if (has(i + 1, j)) todo.push([i + 1, j, opp[n], f, e]);
      if (has(i, j + 1)) todo.push([i, j + 1, e, n, opp[f]]); if (has(i, j - 1)) todo.push([i, j - 1, opp[e], n, f]);
    }
    return seenF.size;
  };
  const blockIn = (p) => p.some((s, i) => p[i + 1] && s.split('').some((c, j) => c === '#' && s[j + 1] === '#' && p[i + 1][j] === '#' && p[i + 1][j + 1] === '#'));
  const turn = (r, p) => { let q = p; if (r.chance(0.5)) q = q.slice().reverse(); if (r.chance(0.5)) q = q.map((s) => s.split('').reverse().join('')); return q; };
  const netPic = (p) => ({ w: 40, h: 30, alt: 'six squares joined: ' + p.map((s) => (s.match(/#/g) || []).length).join(', ') + ' in the rows', draw: (d) => {
    const u = 6.4, W = Math.max(...p.map((s) => s.length)), x = 20 - (W * u) / 2, y = 15 - (p.length * u) / 2;
    p.forEach((s, i) => s.split('').forEach((c, j) => { if (c === '#') d.poly([[x + j * u, y + i * u], [x + (j + 1) * u, y + i * u], [x + (j + 1) * u, y + (i + 1) * u], [x + j * u, y + (i + 1) * u]], { fill: TOP, w: 0.3 }); }));
  } });
  /** six rectangles: a row of four with widths ws and height h, and the two l by w ends above (up) or above and below */
  const rectNet = (l, w, h, ws, bothUp, alt) => ({ w: 40, h: 30, alt, draw: (d) => {
    const W = sum(ws), H = 2 * w + h, k = Math.min(38 / W, 28 / H), x = 20 - (W * k) / 2, y = 15 - ((bothUp ? w + h : H) * k) / 2;
    const rect = (x0, y0, a, b) => d.poly([[x0, y0], [x0 + a * k, y0], [x0 + a * k, y0 + b * k], [x0, y0 + b * k]], { fill: TOP, w: 0.3 });
    let c = x; ws.forEach((a) => { rect(c, y + w * k, a, h); c += a * k; });
    rect(x, y, l, w); if (bothUp) rect(x + (l + w) * k, y, l, w); else rect(x, y + (w + h) * k, l, w);
  } });
  const R$ = (a, b) => `${Math.max(a, b)} cm × ${Math.min(a, b)} cm`;
  play('7.08.01', {
    quick: {
      'not-in-the-net': (r) => {
        if (r.chance(0.4)) { // square ends: one square is in the net, so the square is not always the answer
          const l = r.int(4, 9), w = r.int(2, l - 1);
          return { q: `A cuboid is ${l} cm long, ${w} cm wide and ${w} cm high.\nWhich rectangle is **not** in its net?`, a: `${l} cm × ${l} cm`,
            x: [['face-not-recognised', `${w} cm × ${w} cm`, 'This is in the net. The two ends are squares of this size.'], ['face-not-recognised', R$(l, w), 'This is in the net. The top, bottom, front and back are this size.']],
            why: `Four faces are ${R$(l, w)} and the two ends are ${w} cm × ${w} cm. No face is ${l} cm by ${l} cm.` };
        }
        const [l, w, h] = three(r, 2, 9), S3 = r.shuffle([[l, w, 'top and bottom'], [l, h, 'front and back'], [w, h, 'two ends']]), z = r.pick([l, w, h]); if ([l * w, l * h, w * h].includes(z * z)) return null;
        return { q: `A cuboid is ${l} cm long, ${w} cm wide and ${h} cm high.\nWhich rectangle is **not** in its net?`, a: `${z} cm × ${z} cm`,
          x: S3.slice(0, 2).map((s) => ['face-not-recognised', R$(s[0], s[1]), `This is in the net. The ${s[2]} are this size.`]),
          why: `Each face uses two different edges of the cuboid. No face is ${z} cm by ${z} cm.` };
      },
      'how-many-of-these': (r) => {
        const l = r.int(4, 9), w = r.int(2, l - 1);
        if (r.chance(0.4)) return { q: `A cuboid is ${l} cm long, ${w} cm wide and ${w} cm high.\nHow many ${R$(l, w)} rectangles are in its net?`, a: '4', x: [['one-pair-only', '2', `The top and bottom are this size, and so are the front and back.`], ['counted-the-ends', '6', `The two ends are ${w} cm × ${w} cm, so not all 6 faces are this size.`]], why: `The top, bottom, front and back are all ${R$(l, w)}. The two ends are ${w} cm × ${w} cm.` };
        const h = r.not(2, 9, [l, w]);
        return { q: `A cuboid is ${l} cm long, ${w} cm wide and ${h} cm high.\nHow many ${R$(l, w)} rectangles are in its net?`, a: '2', x: [['counted-every-face', '6', `The faces are not all the same size. The front and back are ${R$(l, h)}.`], ['counted-four-faces', '4', `The top and bottom are this size. The front and back are ${R$(l, h)}.`]], why: `The top and the bottom are both ${R$(l, w)}. Faces come in matching pairs.` };
      },
      'width-of-net': (r) => {
        const [l, w, h] = r.shuffle([2, 3, 4, 5, 6]).slice(0, 3), k = Math.min(36 / (2 * l + 2 * w), 24 / (2 * w + h)); if (4 * l === l + w) return null;
        return { q: 'This is the net of a cuboid.\nHow wide is the whole net, from left to right?', a: 2 * l + 2 * w + ' cm', diagram: { w: 62, h: (2 * w + h) * k + 8, draw: (d) => netDraw(d, l, w, h, 12, 5, k, true), alt: `net of a cuboid ${l} cm long, ${w} cm wide and ${h} cm high, with four side faces in a row` },
          x: [['half-the-row', l + w + ' cm', `This is only two of the four faces in the row.`], ['all-the-same-width', 4 * l + ' cm', `Only two of the faces are ${l} cm wide. The other two are ${w} cm wide.`]],
          why: `The four faces in the row are ${l}, ${w}, ${l} and ${w} cm wide: ${l} + ${w} + ${l} + ${w} = ${2 * l + 2 * w}.` };
      },
      'area-of-net': (r) => {
        const [l, w, h] = three(r, 2, 9), S = l * w + l * h + w * h, V = l * w * h; if (V === S || V === 2 * S) return null;
        return { q: `A cuboid is ${l} cm long, ${w} cm wide and ${h} cm high.\nWhat is the total area of its net?`, a: 2 * S + C2,
          x: [['three-faces-only', S + C2, 'This adds three rectangles. A net has six, in three matching pairs.'], ['found-volume', V + C2, 'This is length × width × height, which gives the volume.']],
          why: `2 × (${l * w} + ${l * h} + ${w * h}) = 2 × ${S} = ${2 * S}.` };
      },
      'which-net-makes-a-cube': (r) => {
        const ok = turn(r, r.pick(CUBE_NETS)), [n1, n2] = r.shuffle(NOT_NETS).slice(0, 2).map((p) => turn(r, p)), T = (p) => p.join(' / ').replace(/\./g, '-');
        return { q: 'Which of these folds up to make a cube?', a: T(ok), pics: [ok, n1, n2].map(netPic), x: [n1, n2].map((p) => (blockIn(p) ? ['four-round-a-point', T(p), 'Four squares meet at one point here. Only three faces of a cube meet at a corner, so this cannot fold up.'] : ['squares-overlap', T(p), 'When this is folded, two squares cover the same face. The cube is left with a gap.'])),
          why: 'Each square must fold onto a different face of the cube.' };
      },
      'which-net-makes-a-cuboid': (r) => {
        const h = r.int(1, 5), w = r.int(1, 3), l = r.not(3, 5, [h]); if (l === w || h === w) return null;
        return { q: 'Which of these folds up to make a cuboid?', a: 'top and bottom on opposite sides of the row', pics: [rectNet(l, w, h, [l, w, l, w], false, 'four rectangles in a row, with one more above and one more below'), rectNet(l, w, h, [l, w, l, w], true, 'four rectangles in a row, with two more above'), rectNet(l, w, h, [l, l, l, l], false, 'four equal rectangles in a row, with one more above and one more below')],
          x: [['both-ends-one-side', 'top and bottom on the same side', 'Both of the extra rectangles fold onto the top. There is no bottom.'], ['edges-do-not-match', 'four equal faces in the row', 'The four faces in the row are the same width, but the top is not a square. The edges do not meet.']],
          why: 'The faces are in matching pairs, and edges that meet are the same length.' };
      },
      'missing-rectangle': (r) => {
        const [l, w, h] = three(r, 2, 9), P3 = r.shuffle([[l, w], [l, h], [w, h]]), [m, p, q] = P3, five = r.shuffle([m, p, p, q, q]);
        return { q: `A net of a cuboid has six rectangles. Five of them are:\n${five.map((s) => R$(s[0], s[1])).join(', ')}.\nWhat size is the sixth?`, a: R$(m[0], m[1]),
          x: [p, q].map((s) => ['pair-already-made', R$(s[0], s[1]), 'There are already two of these, so this pair is complete.']),
          why: `Faces come in matching pairs. Only ${R$(m[0], m[1])} is without a partner.` };
      },
    },
    spot: {
      'three-faces-only': (r) => {
        const [l, w, h] = three(r, 2, 9), S = l * w + l * h + w * h;
        return { q: `A cuboid is ${l} cm by ${w} cm by ${h} cm. Find the total area of its net.`, lines: [`${l} × ${w} = ${l * w}`, `${l} × ${h} = ${l * h}`, `${w} × ${h} = ${w * h}`, [`Area of net = ${l * w} + ${l * h} + ${w * h} = ${S} cm^2`]], got: S + C2, a: 2 * S + C2,
          why: 'A net has six rectangles. There are two of each size.', fix: [`2 × (${l * w} + ${l * h} + ${w * h})`, `Area of net = ${2 * S} cm^2`] };
      },
      'wrong-ends': (r) => {
        const [l, w, h] = three(r, 2, 9), A = 2 * l * w, B = 2 * l * h, E = 2 * w * h;
        return { q: `A cuboid is ${l} cm long, ${w} cm wide and ${h} cm high. Find the total area of its net.`, lines: [`Top and bottom: 2 × ${l} × ${w} = ${A}`, `Front and back: 2 × ${l} × ${h} = ${B}`, [`Two ends: 2 × ${l} × ${h} = ${B}`], `Area = ${A} + ${B} + ${B} = ${A + 2 * B} cm^2`], got: A + 2 * B + C2, a: A + B + E + C2,
          why: `The ends go from front to back, so they are ${w} cm wide, not ${l} cm.`, fix: [`Two ends: 2 × ${w} × ${h} = ${E}`, `Area = ${A} + ${B} + ${E} = ${A + B + E} cm^2`] };
      },
      'half-the-row': (r) => {
        const [l, w, h] = three(r, 2, 9);
        return { q: `A cuboid is ${l} cm long, ${w} cm wide and ${h} cm high. Its net has the four side faces in a row. How wide is the row?`, lines: [maybe(r, `Two faces are ${l} cm wide`), maybe(r, `Two faces are ${w} cm wide`), [`Width of row = ${l} + ${w}`], `= ${l + w} cm`], got: l + w + ' cm', a: 2 * (l + w) + ' cm',
          why: 'There are four faces in the row. This adds only two of them.', fix: [`Width of row = ${l} + ${w} + ${l} + ${w}`, `= ${2 * (l + w)} cm`] };
      },
      'found-volume': (r) => {
        const [l, w, h] = three(r, 2, 9), S = 2 * (l * w + l * h + w * h), V = l * w * h; if (S === V) return null;
        return { q: `A cuboid is ${l} cm by ${w} cm by ${h} cm. Find the total area of its net.`, lines: [['Area of net = length × width × height'], `= ${l} × ${w} × ${h}`, `= ${V} cm^2`], got: V + C2, a: S + C2,
          why: 'Length × width × height gives the volume. The area of the net is the total area of six rectangles.', fix: [`2 × (${l * w} + ${l * h} + ${w * h})`, `Area of net = ${S} cm^2`] };
      },
      'number-of-faces': (r) => {
        const l = r.int(4, 9), w = r.int(2, l - 1), h = r.not(2, 9, [l, w]);
        return { q: `The net of a cuboid ${l} cm by ${w} cm by ${h} cm is cut from card. How many rectangles does it have?`, lines: [maybe(r, 'List the different sizes'), `The sizes are ${R$(l, w)}, ${R$(l, h)} and ${R$(w, h)}`, ['There is one rectangle of each size'], 'The net has 3 rectangles'], got: '3', a: '6',
          why: 'Every face of a cuboid has a matching face opposite it.', fix: ['There are two rectangles of each size', '2 × 3 = 6, so the net has 6 rectangles'] };
      },
    },
  });

  /* ---------- 7.08.02 Drawing solids on isometric paper ---------- */
  const tidySolid = (r) => { const R = r.int(2, 3), C = r.int(2, 3), M = r.int(2, 3), g = stairs(r, R, C, M, 1); return { g, R, C, M, n: sum(flat(g)) }; };
  play('7.08.02', {
    quick: {
      'cubes-in-a-cuboid': (r) => {
        const a = r.int(2, 5), b = r.int(2, 4), c = r.int(2, 4), n = a * b * c, sq = a * b + a * c + b * c, vis = n - (a - 1) * (b - 1) * (c - 1);
        return { q: 'This cuboid is made from cubes.\nHow many cubes does it use?', a: String(n), diagram: isoPic(block(a, b, c), { alt: `cuboid made from cubes, ${a} cubes along the front, ${b} cubes along the side and ${c} cubes high` }),
          x: [r.chance(0.5) ? ['counted-squares', String(sq), 'This counts the squares you can see. A cube at a corner shows three squares.'] : ['one-layer-only', String(a * b), `This is one layer. There are ${c} layers.`], ['missed-hidden-cubes', String(vis), 'This counts only the cubes you can see. Some cubes are hidden inside or behind.']],
          why: `Each layer has ${a} × ${b} = ${a * b} cubes, and there are ${c} layers. ${a * b} × ${c} = ${n}.` };
      },
      'cubes-in-a-solid': (r) => {
        const { g, R, C, n } = tidySolid(r), v = seen(g); if (v === n || v === R * C) return null;
        return { q: `How many cubes are in this solid?\n${GAPS}`, a: String(n), diagram: isoPic(g),
          x: [['missed-hidden-cubes', String(v), `This leaves out the hidden cubes. Each stack goes all the way down.`], ['counted-top-squares', String(R * C), 'This counts one cube for each stack. Some stacks are taller than 1.']],
          why: `Add the stacks, starting at the back: ${flat(g).join(' + ')} = ${n}.` };
      },
      'more-to-make-a-cuboid': (r) => {
        const { g, R, C, M, n } = tidySolid(r), T = R * C * M; if (T - n === n || T - n < 2) return null;
        return { q: `How many **more** cubes are needed to make this solid into a ${C} by ${R} by ${M} cuboid?\n${GAPS}`, a: String(T - n), diagram: isoPic(g),
          x: [['cubes-already-there', String(n), 'This is the number of cubes already in the solid.'], ['whole-cuboid', String(T), 'This is the number of cubes in the whole cuboid.']],
          why: `The cuboid needs ${C} × ${R} × ${M} = ${T} cubes. The solid has ${n}. ${T} − ${n} = ${T - n}.` };
      },
      'length-of-a-line': (r) => {
        const [a, b, c] = r.shuffle([1, 2, 3, 4, 5, 6]).slice(0, 3), [k, v] = r.pick([['height', c], ['length', a]]), o = k === 'height' ? [['length', a], ['width', b]] : [['height', c], ['width', b]];
        return { q: `A cuboid is ${pl(a, 'cube')} long, ${b} wide and ${c} high. It is drawn on isometric dotty paper, with 1 dot space for each cube.\n${k === 'height' ? 'How long are the **vertical** lines?' : 'How long are the lines that show its **length**?'}`, a: pl(v, 'dot space'),
          x: o.map(([nm, u]) => [`used-the-${nm}`, pl(u, 'dot space'), `This is the ${nm} of the cuboid. ${nm === 'height' ? 'The height is drawn with the vertical lines.' : k === 'height' ? 'It is drawn with sloping lines.' : 'It is drawn with the other sloping lines.'}`]),
          why: k === 'height' ? `Vertical lines show the height, and the cuboid is ${pl(c, 'cube')} high.` : `The cuboid is ${pl(a, 'cube')} long, so these lines are ${pl(a, 'dot space')} long.` };
      },
      'which-drawing': (r) => {
        const [a, b, c] = r.shuffle([1, 2, 3, 4]).slice(0, 3), P$ = (x, y, z) => isoPic(block(x, y, z), { w: 40, h: 30, maxS: 4.4, alt: `cuboid ${pl(z, 'cube')} high` });
        return { q: `Which drawing shows a cuboid ${pl(a, 'cube')} long, ${b} wide and ${c} **high**?`, a: pl(c, 'cube') + ' high', pics: [P$(a, b, c), P$(c, b, a), P$(a, c, b)],
          x: [['mixed-up-height-and-length', pl(a, 'cube') + ' high', `This one is ${pl(a, 'cube')} high. Count up the vertical edge.`], ['mixed-up-height-and-width', pl(b, 'cube') + ' high', `This one is ${pl(b, 'cube')} high. Count up the vertical edge.`]],
          why: `Count the cubes up a vertical edge. There ${c === 1 ? 'is' : 'are'} ${c}.` };
      },
      'no-paint': (r) => {
        const a = r.int(3, 5), b = r.int(3, 5), c = r.int(3, 4), n = a * b * c, i = (a - 2) * (b - 2) * (c - 2);
        return { q: 'The outside of this cuboid is painted, including the base.\nHow many of the cubes have **no** paint on them?', a: String(i), diagram: isoPic(block(a, b, c), { maxS: 5, alt: `cuboid made from cubes, ${a} cubes along the front, ${b} cubes along the side and ${c} cubes high` }),
          x: [['took-off-one-side', String((a - 1) * (b - 1) * (c - 1)), 'This takes 1 off each edge. There is a painted cube at both ends, so take off 2.'], ['counted-painted-cubes', String(n - i), 'This is the number of cubes **with** paint on them.']],
          why: `The unpainted cubes are inside: ${a - 2} × ${b - 2} × ${c - 2} = ${i}.` };
      },
    },
    spot: {
      'missed-hidden-cubes': (r) => {
        const { g, n } = tidySolid(r), v = seen(g); if (v === n) return null;
        return { q: `Find the number of cubes in the solid. ${GAPS}`, diagram: isoPic(g), lines: [maybe(r, 'Count the cubes'), `I can see ${v} cubes`, ['No cubes are hidden'], `The solid has ${v} cubes`], got: String(v), a: String(n),
          why: `A cube that is high up has cubes under it. ${n - v === 1 ? 'One of these is' : `${n - v} of these are`} hidden.`, fix: [n - v === 1 ? '1 cube is hidden' : `${n - v} cubes are hidden`, `${v} + ${n - v} = ${n}, so the solid has ${n} cubes`] };
      },
      'added-the-edges': (r) => {
        const a = r.int(2, 5), b = r.int(2, 4), c = r.int(2, 4); if (a * b * c === a + b + c) return null;
        return { q: 'Find the number of cubes in the cuboid.', diagram: isoPic(block(a, b, c), { alt: `cuboid made from cubes, ${a} cubes along the front, ${b} cubes along the side and ${c} cubes high` }), lines: [maybe(r, `The edges are ${a}, ${b} and ${c} cubes`), [`Number of cubes = ${a} + ${b} + ${c}`], maybe(r, `${a} + ${b} + ${c} = ${a + b + c}`), `The cuboid has ${a + b + c} cubes`], got: String(a + b + c), a: String(a * b * c),
          why: 'Each layer is length × width, and there is a layer for each cube of height. Multiply the edges.', fix: [`Number of cubes = ${a} × ${b} × ${c}`, `${a} × ${b} × ${c} = ${a * b * c}, so there are ${a * b * c} cubes`] };
      },
      'counted-squares': (r) => {
        const a = r.int(2, 5), b = r.int(2, 4), c = r.int(2, 4), sq = a * b + a * c + b * c, n = a * b * c; if (sq === n) return null;
        return { q: 'Find the number of cubes in the cuboid.', diagram: isoPic(block(a, b, c), { alt: `cuboid made from cubes, ${a} cubes along the front, ${b} cubes along the side and ${c} cubes high` }), lines: [`Squares on the top: ${a * b}`, `Squares on the front and side: ${a * c} + ${b * c} = ${(a + b) * c}`, ['Each square is one cube'], `${a * b} + ${(a + b) * c} = ${sq} cubes`], got: String(sq), a: String(n),
          why: 'One cube can show two or three squares, and some cubes are hidden.', fix: [`There are ${a * b} cubes in each layer, and ${c} layers`, `${a * b} × ${c} = ${n} cubes`] };
      },
      'added-the-layers': (r) => {
        const a = r.int(2, 6), b = r.int(2, 4), c = r.int(2, 5), s = a * b + c;
        return { q: `A cuboid is ${a} cubes long, ${b} cubes wide and ${c} cubes high. How many cubes does it use?`, lines: [`Cubes in one layer = ${a} × ${b} = ${a * b}`, maybe(r, `There are ${c} layers`), [`Total = ${a * b} + ${c}`], `= ${s} cubes`], got: s + ' cubes', a: a * b * c + ' cubes',
          why: `There are ${c} layers with ${a * b} cubes in each, so multiply.`, fix: [`Total = ${a * b} × ${c}`, `= ${a * b * c} cubes`] };
      },
      'paint-one-side-only': (r) => {
        const a = r.int(3, 7), b = r.int(3, 6), c = r.int(3, 5), w = (a - 1) * (b - 1) * (c - 1), n = (a - 2) * (b - 2) * (c - 2);
        return { q: `A cuboid is ${a} cubes long, ${b} cubes wide and ${c} cubes high. All of the outside is painted. How many cubes have no paint on them?`, lines: [maybe(r, 'The unpainted cubes are inside'), [`The inside block is ${a - 1} by ${b - 1} by ${c - 1} cubes`], `${a - 1} × ${b - 1} × ${c - 1} = ${w}`, `${w} cubes have no paint`], got: String(w), a: String(n),
          why: 'There is a painted cube at both ends of every edge, so take 2 off each edge, not 1.', fix: [`The inside block is ${a - 2} by ${b - 2} by ${c - 2} cubes`, `${a - 2} × ${b - 2} × ${c - 2} = ${n}, so ${n} ${n === 1 ? 'cube has' : 'cubes have'} no paint`] };
      },
    },
  });

  /* ---------- 7.08.03 Building a solid from its base ---------- */
  const facing = (g) => isoPic(g, { w: 42, h: 32, arrows: true, maxS: 4.6, alt: 'solid with stacks ' + rowText(g) });
  const zeroGrid = (r) => { const g = randGrid(r, 2, 3, 0, 3), f = flat(g), n = sum(f), base = f.filter((h) => h > 0).length; return base < 6 && n !== base ? { g, f, n, base } : null; };
  play('7.08.03', {
    quick: {
      'total-cubes': (r) => {
        const z = zeroGrid(r); if (!z || z.n === 6) return null; const { g, f, n, base } = z;
        return { q: 'This is a numbered plan of a solid made from cubes.\nHow many cubes are in the solid?', a: String(n), diagram: planPic(g),
          x: [['counted-squares', String(base), 'This counts the squares with cubes on them. The numbers tell you how tall each stack is.'], ['multiplied-by-tallest', String(base * Math.max(...f)), 'This makes every stack as tall as the tallest one.']],
          why: `Add the numbers: ${f.filter((h) => h).join(' + ')} = ${n}.` };
      },
      'bottom-layer': (r) => {
        const R = r.pick([2, 3]), g = randGrid(r, R, 3, 0, 3), f = flat(g), n = sum(f), base = f.filter((h) => h > 0).length; if (base === 3 * R || n === base || n === 3 * R) return null;
        return { q: 'This is a numbered plan of a solid made from cubes.\nHow many cubes are in the **bottom layer**?', a: String(base), diagram: planPic(g),
          x: [['counted-empty-squares', String(3 * R), 'This counts empty squares too. A blank square has no cubes on it.'], ['found-the-total', String(n), 'This adds the numbers, which gives the cubes in the whole solid.']],
          why: `Every stack has one cube in the bottom layer. ${base} squares have a number.` };
      },
      'second-layer': (r) => {
        const z = zeroGrid(r); if (!z) return null; const { g, f, base } = z, two = f.filter((h) => h >= 2).length, only = f.filter((h) => h === 2).length; if (two === only || two === base || only === 0) return null;
        return { q: 'This is a numbered plan of a solid made from cubes.\nHow many cubes are in the **second layer** from the bottom?', a: String(two), diagram: planPic(g),
          x: [['counted-only-the-2s', String(only), 'This counts only the 2s. A stack of 3 also has a cube in the second layer.'], ['found-the-bottom-layer', String(base), 'This is the bottom layer. A stack of 1 does not reach the second layer.']],
          why: `Count the stacks that are 2 or more cubes tall. There ${two === 1 ? 'is 1' : 'are ' + two}.` };
      },
      'which-plan': (r) => {
        const g = stairs(r, 2, r.int(2, 3), r.int(2, 3), 1), a = flipFB(g), b = flipLR(g); if (same(a, g) || same(b, g) || same(a, b)) return null;
        return { q: 'Which is the numbered plan of this solid?', a: rowText(g), diagram: isoPic(g, { arrows: true, alt: 'solid made from cubes with an arrow pointing at the front' }), pics: [g, a, b].map((p) => planPic(p)),
          x: [['front-and-back-swapped', rowText(a), 'The front and back rows are the wrong way round. The front is at the bottom of the plan.'], ['left-and-right-swapped', rowText(b), 'Left and right are the wrong way round. Look from the front.']],
          why: `Look from the front. The front row is ${list(g[1])} and the back row is ${list(g[0])}.` };
      },
      'which-solid': (r) => {
        const g = stairs(r, 2, r.int(2, 3), r.int(2, 3), 1), a = flipFB(g), b = flipLR(g); if (same(a, g) || same(b, g) || same(a, b)) return null;
        const t = r.pick([g, a, b]), o = [flipFB(t), flipLR(t)];
        return { q: 'Which solid matches this numbered plan?', a: rowText(t), diagram: planPic(t), pics: [t, o[0], o[1]].map(facing),
          x: [['front-and-back-swapped', rowText(o[0]), 'The front and back rows are the wrong way round. Use the arrow to find the front.'], ['left-and-right-swapped', rowText(o[1]), 'Left and right are the wrong way round. Look from the front.']],
          why: `The bottom of the plan is the front. The front row is ${list(t[1])} and the back row is ${list(t[0])}.` };
      },
      'more-to-make-a-cuboid': (r) => {
        const g = randGrid(r, 2, 3, 0, 3), n = sum(flat(g)), M = Math.max(...flat(g)), T = 6 * M; if (T - n === n || T - n < 2) return null;
        return { q: `This is a numbered plan of a solid made from cubes.\nHow many **more** cubes will make a 3 by 2 by ${M} cuboid?`, a: String(T - n), diagram: planPic(g),
          x: [['cubes-already-there', String(n), 'This is the number of cubes already in the solid.'], ['whole-cuboid', String(T), 'This is the number of cubes in the whole cuboid.']],
          why: `The cuboid needs 3 × 2 × ${M} = ${T} cubes. The solid has ${n}. ${T} − ${n} = ${T - n}.` };
      },
    },
    spot: {
      'one-cube-each': (r) => {
        const z = zeroGrid(r); if (!z) return null; const { g, f, n, base } = z;
        return { q: 'Find the number of cubes in the solid.', diagram: planPic(g), lines: [maybe(r, `${base} squares have a number`), ['There is one cube on each numbered square'], `${base} × 1 = ${base}`, `The solid has ${base} cubes`], got: String(base), a: String(n),
          why: 'The number on a square tells you how many cubes are stacked there.', fix: ['Add the numbers to count every cube', `${f.filter((h) => h).join(' + ')} = ${n}, so there are ${n} cubes`] };
      },
      'front-and-back-swapped': (r) => {
        const z = zeroGrid(r); if (!z) return null; const { g } = z, left = r.chance(0.5), c = left ? 0 : 2, s = left ? 'left' : 'right'; if (g[0][c] === g[1][c] || !g[0][c] || !g[1][c]) return null;
        return { q: `How many cubes are in the stack at the **front ${s}**?`, diagram: planPic(g), lines: [['The front row is at the top of the plan'], `The number on the ${s} of this row is ${g[0][c]}`, `The front ${s} stack has ${pl(g[0][c], 'cube')}`], got: pl(g[0][c], 'cube'), a: pl(g[1][c], 'cube'),
          why: 'The arrow shows that the front is at the bottom of the plan.', fix: ['The front row is at the bottom of the plan', `The number on the ${s} is ${g[1][c]}, so there ${g[1][c] === 1 ? 'is' : 'are'} ${pl(g[1][c], 'cube')}`] };
      },
      'counted-empty-squares': (r) => {
        const z = zeroGrid(r); if (!z) return null; const { g, base } = z;
        return { q: 'How many cubes are in the **bottom layer** of the solid?', diagram: planPic(g), lines: ['The plan has 3 × 2 = 6 squares', maybe(r, 'Each stack has one cube in the bottom layer'), ['There is a stack on every square'], 'The bottom layer has 6 cubes'], got: '6', a: String(base),
          why: 'A blank square has no cubes on it.', fix: [`Only ${base} squares have a number`, `The bottom layer has ${base} cubes`] };
      },
      'added-to-find-height': (r) => {
        const z = zeroGrid(r); if (!z) return null; const { g, f } = z, M = Math.max(...f), row = g[0], s = sum(row), nz = row.filter((h) => h); if (nz.length < 2 || s === M) return null;
        return { q: 'How many cubes high is the solid?', diagram: planPic(g), lines: [maybe(r, 'Look at the back row'), [`Height = ${nz.join(' + ')}`], `= ${pl(s, 'cube')}`], got: pl(s, 'cube'), a: pl(M, 'cube'),
          why: 'These stacks stand next to each other, not on top of each other. The height is the tallest stack.', fix: ['Look for the biggest number in the plan', `Height = ${pl(M, 'cube')}`] };
      },
      'forgot-the-height': (r) => {
        const z = zeroGrid(r); if (!z) return null; const { g, f, n } = z, M = Math.max(...f); if (n >= 12 || M < 3) return null; const T = 6 * M, w = 12 - n;
        return { q: `How many more cubes will make the solid into a 3 by 2 by ${M} cuboid?`, diagram: planPic(g), lines: [`Cubes in the solid = ${n}`, [`Cubes in the cuboid = 3 × 2 × 2 = 12`], `More cubes = 12 − ${n} = ${w}`], got: String(w), a: String(T - n),
          why: `The cuboid is ${M} cubes high, so it has ${M} layers of 6.`, fix: [`Cubes in the cuboid = 3 × 2 × ${M} = ${T}`, `More cubes = ${T} − ${n} = ${T - n}`] };
      },
    },
  });

  /* ---------- 7.08.04 Packing boxes into a larger box ---------- */
  const packQ = (sm, big) => `Boxes are ${sm.join(' cm by ')} cm. A crate is ${big.join(' cm by ')} cm.\nThe ${sm[0]} cm edges go along the ${big[0]} cm side, the ${sm[1]} cm edges along the ${big[1]} cm side and the ${sm[2]} cm edges along the ${big[2]} cm side.`;
  play('7.08.04', {
    quick: {
      'along-one-edge': (r) => {
        const a = r.pick([4, 5, 8]), k = r.int(3, 9), L = a * k + r.int(1, a - 1);
        return { q: `Boxes ${a} cm long are packed end to end along a shelf ${L} cm long.\nHow many boxes fit?`, a: String(k),
          x: [['rounded-up', String(k + 1), `${k + 1} boxes need ${(k + 1) * a} cm. The shelf is only ${L} cm long.`], ['did-not-round', N(L / a), 'You cannot pack part of a box. Round down to a whole number.']],
          why: `${L} ÷ ${a} = ${N(L / a)}, so ${k} whole boxes fit.` };
      },
      'exact-fit': (r) => {
        const [a, b, c] = [r.int(2, 6), r.int(2, 6), r.int(2, 5)], k = r.int(3, 6), l = r.int(2, 5), m = r.int(2, 5);
        return { q: `Boxes ${a} cm by ${b} cm by ${c} cm are packed the same way round in a crate ${k * a} cm by ${l * b} cm by ${m * c} cm.\nHow many boxes fit?`, a: String(k * l * m),
          x: [['added', String(k + l + m), `This adds ${k}, ${l} and ${m}. Multiply them, because each layer has rows and columns.`], ['one-layer-only', String(k * l), `This is one layer. The boxes are stacked in ${m} layers.`]],
          why: `${k * a} ÷ ${a} = ${k}, ${l * b} ÷ ${b} = ${l} and ${m * c} ÷ ${c} = ${m}. ${k} × ${l} × ${m} = ${k * l * m}.` };
      },
      'with-gaps': (r) => {
        const [a, b, c] = [r.int(3, 6), r.int(3, 6), r.int(2, 5)], k = r.int(2, 5), l = r.int(2, 4), m = r.int(2, 4), L = a * k + r.int(1, a - 1), W = b * l + r.int(1, b - 1), H = c * m, up = (k + 1) * (l + 1) * m, vol = Math.floor((L * W * H) / (a * b * c)); if (vol === k * l * m) return null;
        return { q: `${packQ([a, b, c], [L, W, H])}\nHow many boxes fit?`, a: String(k * l * m),
          x: [['rounded-up', String(up), 'This rounds up. Only whole boxes fit, so round down.'], ['divided-the-volumes', String(vol), 'This divides the volumes. That uses up the gaps at the edges, but boxes cannot be cut to fill them.']],
          why: `${L} ÷ ${a} → ${k}, ${W} ÷ ${b} → ${l} and ${H} ÷ ${c} = ${m}. ${k} × ${l} × ${m} = ${k * l * m}.` };
      },
      'space-left-over': (r) => {
        const a = r.int(5, 12), k = r.int(3, 8), g = r.int(1, a - 1), L = a * k + g; if (a - g === g || k === g || k === a - g) return null;
        return { q: `Boxes ${a} cm long are packed end to end along a crate ${L} cm long.\nHow much of the ${L} cm is left empty?`, a: g + ' cm',
          x: [['needed-for-one-more', a - g + ' cm', `This is how much longer the crate must be to fit one more box.`], ['number-of-boxes', k + ' cm', `${k} is how many boxes fit. It is not a length.`]],
          why: `${k} boxes fit, and ${k} × ${a} = ${k * a} cm. ${L} − ${k * a} = ${g} cm.` };
      },
      'best-way-round': (r) => {
        const a = r.int(3, 9), b = r.int(2, a - 1), L = r.int(12, 40), W = r.int(8, 30), n1 = Math.floor(L / a) * Math.floor(W / b), n2 = Math.floor(L / b) * Math.floor(W / a), v = Math.floor((L * W) / (a * b)); const hi = Math.max(n1, n2), lo = Math.min(n1, n2); if (hi === lo || lo < 4 || v === hi) return null;
        return { q: `Tiles ${a} cm by ${b} cm are laid flat on the base of a box ${L} cm by ${W} cm. No tile is cut, and all tiles are the same way round.\nWhat is the **greatest** number that fit?`, a: String(hi),
          x: [['tried-one-way-only', String(lo), 'Turn the tiles round and try again. More of them fit the other way.'], ['divided-the-areas', String(v), 'This divides the areas, but there are gaps at the edges.']],
          why: `Put the ${n1 > n2 ? a : b} cm edge along the ${L} cm side: ${Math.floor(L / (n1 > n2 ? a : b))} × ${Math.floor(W / (n1 > n2 ? b : a))} = ${hi}. The other way gives only ${lo}.` };
      },
    },
    spot: {
      'divided-the-volumes': (r) => {
        const [a, b, c] = [r.int(3, 6), r.int(3, 6), r.int(2, 5)], L = r.int(3, 6) * 5 + r.int(0, 4), W = r.int(10, 24), H = r.int(6, 16), V = L * W * H, v = a * b * c, n = Math.floor(L / a) * Math.floor(W / b) * Math.floor(H / c); if (V % v || V / v === n || n < 4) return null;
        return { q: `${packQ([a, b, c], [L, W, H])}\nHow many boxes fit?`, calc: true, lines: [`Volume of crate = ${N(V)} cm^3`, `Volume of box = ${v} cm^3`, ['Number of boxes = volume of crate ÷ volume of box'], `${N(V)} ÷ ${v} = ${V / v}, so ${V / v} boxes fit`], got: String(V / v), a: String(n),
          why: 'The boxes do not fill the crate exactly. They cannot be cut to fill the gaps.', fix: [`Along the edges: ${Math.floor(L / a)}, ${Math.floor(W / b)} and ${Math.floor(H / c)} whole boxes`, `${Math.floor(L / a)} × ${Math.floor(W / b)} × ${Math.floor(H / c)} = ${n} boxes`] };
      },
      'rounded-up': (r) => {
        const sm = [r.pick([4, 5]), r.pick([2, 3, 6]), r.pick([2, 3])], ks = [r.int(2, 6), r.int(2, 5), r.int(2, 4)], j = r.int(0, 1), extra = j === 0 ? r.int(1, sm[0] - 1) : sm[1] === 3 ? 0 : sm[1] / 2; if (!extra) return null;
        const big = sm.map((s, i) => s * ks[i] + (i === j ? extra : 0)), n = ks[0] * ks[1] * ks[2], w = ks.map((k, i) => (i === j ? k + 1 : k)), p = w[0] * w[1] * w[2];
        return { q: `${packQ(sm, big)}\nHow many boxes fit?`, lines: [0, 1, 2].map((i) => (i === j ? [`${big[i]} ÷ ${sm[i]} = ${N(big[i] / sm[i])}, so ${ks[i] + 1} fit`] : `${big[i]} ÷ ${sm[i]} = ${ks[i]}`)).concat([`${w.join(' × ')} = ${p} boxes`]), got: p + ' boxes', a: n + ' boxes',
          why: `${ks[j] + 1} boxes would need ${(ks[j] + 1) * sm[j]} cm, but the edge is ${big[j]} cm. Round down.`, fix: [`${big[j]} ÷ ${sm[j]} = ${N(big[j] / sm[j])}, so ${ks[j]} fit`, `${ks.join(' × ')} = ${n} boxes`] };
      },
      'added-not-multiplied': (r) => {
        const [a, b, c] = [r.int(2, 6), r.int(2, 6), r.int(2, 5)], k = r.int(3, 6), l = r.int(2, 5), m = r.int(2, 5);
        return { q: `Boxes ${a} cm by ${b} cm by ${c} cm fill a crate ${k * a} cm by ${l * b} cm by ${m * c} cm. How many boxes are there?`, lines: [`Along the edges: ${k}, ${l} and ${m} boxes`, [`Total = ${k} + ${l} + ${m}`], `= ${k + l + m} boxes`], got: k + l + m + ' boxes', a: k * l * m + ' boxes',
          why: `There are ${m} layers, and each layer has ${l} rows of ${k}. Multiply.`, fix: [`Total = ${k} × ${l} × ${m}`, `= ${k * l * m} boxes`] };
      },
      'one-layer-only': (r) => {
        const [a, b, c] = [r.int(2, 6), r.int(2, 6), r.int(2, 5)], k = r.int(3, 6), l = r.int(2, 5), m = r.int(2, 5);
        return { q: `Boxes ${a} cm by ${b} cm by ${c} cm fill a crate ${k * a} cm by ${l * b} cm by ${m * c} cm. How many boxes are there?`, lines: [`${k * a} ÷ ${a} = ${k} and ${l * b} ÷ ${b} = ${l}`, maybe(r, `One layer has ${k} × ${l} = ${k * l} boxes`), ['The crate holds one layer of boxes'], `Total = ${k * l} boxes`], got: k * l + ' boxes', a: k * l * m + ' boxes',
          why: `The crate is ${m * c} cm high and each box is ${c} cm high, so there is more than one layer.`, fix: [`${m * c} ÷ ${c} = ${m} layers`, `${k * l} × ${m} = ${k * l * m} boxes`] };
      },
    },
  });

  /* ---------- 7.08.05 Recognising plans and elevations ---------- */
  const flatEll = (cx, cy, rx, ry) => Array.from({ length: 48 }, (_, i) => [cx + rx * Math.cos((i * Math.PI) / 24), cy + ry * Math.sin((i * Math.PI) / 24)]);
  const SHAPES = {
    circle: (d) => d.poly(flatEll(17, 12, 9, 9), { fill: VIEW }),
    'circle with a dot': (d) => { d.poly(flatEll(17, 12, 9, 9), { fill: VIEW }); d.circle(17, 12, 0.7, { fill: [20, 24, 33] }); },
    rectangle: (d) => d.poly([[11, 3], [23, 3], [23, 21], [11, 21]], { fill: VIEW }),
    square: (d) => d.poly([[8, 3], [26, 3], [26, 21], [8, 21]], { fill: VIEW }),
    'square with diagonals': (d) => { d.poly([[8, 3], [26, 3], [26, 21], [8, 21]], { fill: VIEW }); d.line(8, 3, 26, 21); d.line(26, 3, 8, 21); },
    triangle: (d) => d.poly([[17, 3], [27, 21], [7, 21]], { fill: VIEW }),
  };
  const shapePic = (k) => ({ w: 34, h: 24, draw: SHAPES[k], alt: k });
  const FROMSIDE = 'This is what you see from the front. The plan is the view from above.', FROMTOP = 'This is what you see from above. An elevation is the view from the front or side.';
  const VIEWS = [
    ['a cone standing on its base', 'plan', 'circle with a dot', [['triangle', FROMSIDE], ['circle', 'From above you can also see the point of the cone, as a dot in the middle.']]],
    ['a cone standing on its base', 'front elevation', 'triangle', [['circle with a dot', FROMTOP], ['rectangle', 'A cone gets narrower towards the top. A rectangle does not.']]],
    ['an upright cylinder', 'plan', 'circle', [['rectangle', FROMSIDE], ['circle with a dot', 'A cylinder has a flat top. The dot would show a point.']]],
    ['an upright cylinder', 'front elevation', 'rectangle', [['circle', FROMTOP], ['triangle', 'A cylinder is the same width all the way up. A triangle is not.']]],
    ['a square-based pyramid', 'plan', 'square with diagonals', [['triangle', FROMSIDE], ['square', 'From above you also see the four sloping edges, which meet in the middle.']]],
    ['a square-based pyramid', 'front elevation', 'triangle', [['square with diagonals', FROMTOP], ['square', 'This is the shape of the base. From the front you see a sloping face.']]],
    ['a sphere', 'front elevation', 'circle', [['circle with a dot', 'A sphere has no point, so there is no dot.'], ['square', 'A sphere is round from every side.']]],
    ['a cube standing on one face', 'plan', 'square', [['square with diagonals', 'The diagonals would show sloping edges. A cube has a flat top.'], ['rectangle', 'All the edges of a cube are equal, so the view is a square.']]],
  ];
  const NAMED = [
    ['a circle', 'a rectangle', 'cylinder', [['sphere', 'A sphere looks like a circle from the front too.'], ['cuboid', 'From above, a cuboid is a rectangle, not a circle.'], ['cone', 'From the front, a cone is a triangle.']]],
    ['a circle', 'a circle', 'sphere', [['cylinder', 'From the front, a cylinder is a rectangle.'], ['cone', 'From the front, a cone is a triangle.'], ['cube', 'From above, a cube is a square, not a circle.']]],
    ['a circle with a dot in the middle', 'a triangle', 'cone', [['cylinder', 'From the front, a cylinder is a rectangle.'], ['square-based pyramid', 'From above, this pyramid is a square, not a circle.'], ['sphere', 'From the front, a sphere is a circle.']]],
    ['a square with both diagonals', 'a triangle', 'square-based pyramid', [['cone', 'From above, a cone is a circle, not a square.'], ['cube', 'From the front, a cube is a square.'], ['sphere', 'From the front, a sphere is a circle.']]],
    ['a square', 'a square', 'cube', [['square-based pyramid', 'From the front, this pyramid is a triangle.'], ['sphere', 'A sphere looks like a circle from every side.'], ['cylinder', 'From above, a cylinder is a circle.']]],
  ];
  const solid3 = (g) => isoPic(g, { arrows: true, side: true, alt: 'solid made from cubes, with arrows pointing at the front and the side' });
  const VN = ['plan', 'front elevation', 'side elevation'];
  const views3 = (g) => [plan$(g), elev$(fronts(g)), elev$(sides(g))];
  const pickView = (k) => (r) => {
    const g = distinctSolid(r), v = views3(g), o = [0, 1, 2].filter((i) => i !== k);
    const say = ['the view from above', 'the view from the front', 'the view from the side'];
    return { q: `Which is the **${VN[k]}** of this solid?`, a: v[k].t, diagram: solid3(g), pics: [k, ...o].map((i) => viewPic(v[i].v, v[i].t)),
      x: o.map((i) => [`chose-the-${VN[i].replace(' ', '-')}`, v[i].t, `This is ${say[i]}. That is the ${VN[i]}.`]),
      why: k === 0 ? 'The plan shows one square for each stack, seen from above.' : `Look from the ${k === 1 ? 'front' : 'side'} arrow. The columns are ${list(k === 1 ? fronts(g) : sides(g))} cubes high.` };
  };
  play('7.08.05', {
    quick: {
      'view-of-a-solid': (r) => {
        const [s, v, a, w] = r.pick(VIEWS);
        return { q: `Which is the **${v}** of ${s}?`, a, pics: [a, w[0][0], w[1][0]].map(shapePic), x: w.map(([k, f]) => [f === FROMSIDE || f === FROMTOP ? 'wrong-direction' : 'wrong-shape', k, f]), why: `Look ${v === 'plan' ? 'straight down from above' : 'straight at it from the front'}. You see a ${a}.` };
      },
      'solid-from-its-views': (r) => {
        const [p, f, a, w] = r.pick(NAMED), [x, y] = r.shuffle(w).slice(0, 2);
        return { q: `The plan of a solid is ${p}. Its front elevation is ${f}.\nWhat is the solid?`, a, x: [x, y].map(([s, t]) => ['only-one-view-checked', s, t]), why: `A ${a} looks like ${p} from above and ${f} from the front.` };
      },
      'choose-the-plan': pickView(0),
      'choose-the-front': pickView(1),
      'choose-the-side': pickView(2),
      'name-the-view': (r) => {
        const g = distinctSolid(r), v = views3(g), k = r.int(0, 2), o = [0, 1, 2].filter((i) => i !== k), M = Math.max(...flat(g));
        const say = ['From above you see one square for each stack', `From the front the columns are ${list(fronts(g))} cubes high`, `From the side the columns are ${list(sides(g))} cubes high`];
        return { q: 'One view of the solid is drawn next to it.\nWhich view is it?', a: VN[k], diagram: { w: 80, h: 38, draw: (d) => { iso(d, g, 0, 1, 54, 37, { arrows: true, side: true, maxS: 6.5 }); drawView(d, v[k].v, 58, 18 - (v[k].v.rows * 5) / 2, 5); }, alt: 'solid made from cubes with the front and side marked, and one flat view of it' },
          x: o.map((i) => [`thought-it-was-the-${VN[i].replace(' ', '-')}`, VN[i], say[i] + '. That does not match.']), why: say[k] + ', which matches the drawing.' };
      },
    },
    spot: {
      'plan-from-the-front': (r) => {
        const [s, p, f, see] = r.pick([['a cone standing on its base', 'circle with a dot in the middle', 'triangle'], ['an upright cylinder', 'circle', 'rectangle'], ['a square-based pyramid', 'square with both diagonals', 'triangle']]), nm = r.name();
        return { q: `${nm} describes the plan of ${s}.`, lines: [['The plan is the view from the front'], `From the front it looks like a ${f}`, `The plan is a ${f}`], got: f, a: p,
          why: 'The plan is the view from above. The view from the front is the front elevation.', fix: ['The plan is the view from above', `From above it looks like a ${p}`] };
      },
      'plan-counts-every-cube': (r) => {
        const g = distinctSolid(r), n = sum(flat(g)), b = planV(g).cells.length;
        return { q: 'How many squares are in the plan of this solid?', diagram: solid3(g), lines: [`The solid has ${n} cubes`, ['Every cube shows as a square in the plan'], `The plan has ${n} squares`], got: String(n), a: String(b),
          why: 'From above you see only the top cube of each stack.', fix: ['The plan has one square for each stack', `There are ${b} stacks, so the plan has ${b} squares`] };
      },
      'counted-behind': (r) => {
        const g = distinctSolid(r), c = 0, col = g.map((row) => row[0]).filter((h) => h), s = sum(col), M = Math.max(...col); if (col.length < 2) return null;
        return { q: 'Look from the front. How many squares high is the **left** column of the front elevation?', diagram: solid3(g), lines: [maybe(r, 'Look from the front arrow'), `The stacks on the left are ${col.join(' and ').replace(/ and (?=.* and )/, ', ')} cubes high`, [`Height of column = ${col.join(' + ')}`], `= ${s} squares`], got: s + ' squares', a: M + ' squares',
          why: 'These stacks are one behind the other. From the front you see only as high as the tallest.', fix: ['Height of column = the tallest of these stacks', `= ${M} squares`] };
      },
      'front-and-side-swapped': (r) => {
        const g = distinctSolid(r), R = g.length, C = g[0].length; if (R === C) return null;
        return { q: 'How many squares wide is the **side** elevation?', diagram: solid3(g), lines: [['The side elevation shows the solid from left to right'], `The solid is ${C} cubes across from left to right`, `The side elevation is ${C} squares wide`], got: C + ' squares', a: R + ' squares',
          why: 'That is the front elevation. From the side you see the solid from front to back.', fix: ['The side elevation shows the solid from front to back', `The solid is ${R} cubes from front to back, so it is ${R} squares wide`] };
      },
    },
  });

  /* ---------- 7.08.06 Drawing plans and elevations ---------- */
  const heights = (r) => randGrid(r, 2, 3, 0, 3);
  play('7.08.06', {
    quick: {
      'views-of-a-cuboid': (r) => {
        const [a, b, c] = three(r, 2, 7), [l, w, h] = r.chance(0.5) ? [a, b, c] : [a, c, b], k = r.int(0, 2), D = [[l, w, 'length and width'], [l, h, 'length and height'], [w, h, 'width and height']], t = (i) => `${D[i][0]} cm by ${D[i][1]} cm`;
        return { q: `What size is the **${VN[k]}** of this cuboid?`, a: t(k), diagram: boxPic(l, w, h), x: [0, 1, 2].filter((i) => i !== k).map((i) => ['wrong-view', t(i), `This is the size of the ${VN[i]}, which shows the ${D[i][2]}.`]),
          why: `The ${VN[k]} shows the ${D[k][2]}: ${t(k)}.` };
      },
      'height-of-a-column': (r) => {
        const g = randGrid(r, 2, 3, 0, 4), c = r.int(0, 2), nm = ['left', 'middle', 'right'][c], b = g[0][c], f = g[1][c], T = Math.max(...flat(g)), far = T > Math.max(b, f) && T !== b + f; if (!b || !f || b === f || (!far && r.chance(0.6))) return null;
        return { q: `This is a numbered plan.\nHow high is the **${nm}** column of the front elevation?`, a: pl(Math.max(b, f), 'square'), diagram: planPic(g),
          x: [['added-the-stacks', pl(b + f, 'square'), 'These stacks are one behind the other, so do not add them.'], far && r.chance(0.85) ? ['used-the-tallest-stack', pl(T, 'square'), `${T} is the tallest stack in the plan, but it is not in the ${nm} column.`] : ['used-the-shorter-stack', pl(Math.min(b, f), 'square'), `The other stack in this column is taller, so you see it ${b > f ? 'behind' : 'in front'}.`]],
          why: `The ${nm} column has stacks of ${b} and ${f}. You see the taller one, ${Math.max(b, f)}.` };
      },
      'which-front-elevation': (r) => {
        const g = heights(r), F_ = fronts(g), wr = r.shuffle([['used-the-front-row-only', g[1], 'This shows only the front row. A taller stack behind can be seen above it.'], ['left-and-right-swapped', F_.slice().reverse(), 'Left and right are the wrong way round. Look from the front arrow.'], ['drew-the-side', sides(g), 'This is the side elevation. Look from the front arrow.']]).slice(0, 2);
        if (wr.some((w) => same(w[1], F_) || w[1].some((h) => !h)) || same(wr[0][1], wr[1][1])) return null;
        return { q: 'This is a numbered plan.\nWhich is the **front elevation**?', a: cols(F_), diagram: planPic(g), pics: [F_, wr[0][1], wr[1][1]].map((h) => viewPic(elevV(h), cols(h))), x: wr.map((w) => [w[0], cols(w[1]), w[2]]),
          why: `Take the biggest number in each column: ${list(F_)}.` };
      },
      'which-side-elevation': (r) => {
        const g = randGrid(r, r.int(2, 3), 3, 0, 3), S_ = sides(g), F_ = fronts(g), m = S_.slice().reverse(); if (same(S_, m) || same(F_, S_) || same(F_, m)) return null;
        return { q: 'This is a numbered plan.\nWhich is the **side elevation**, seen from the right?', a: cols(S_), diagram: planPic(g), pics: [S_, m, F_].map((h) => viewPic(elevV(h), cols(h))),
          x: [['front-and-back-swapped', cols(m), 'This is the view from the left. From the right, the front row is on your left.'], ['drew-the-front', cols(F_), 'This is the front elevation. Look along the rows from the right.']],
          why: `Take the biggest number in each row, starting with the front row: ${list(S_)}.` };
      },
      'which-plan-view': (r) => {
        const g = heights(r), a = flipFB(g), b = flipLR(g), k = (p) => vKey(planV(p)); if (new Set([g, a, b].map(k)).size < 3) return null;
        return { q: 'This is a numbered plan.\nWhich is the **plan** of the solid?', a: planWords(g), diagram: planPic(g), pics: [g, a, b].map((p) => viewPic(planV(p), planWords(p))),
          x: [['front-and-back-swapped', planWords(a), 'The front and back rows are the wrong way round.'], ['left-and-right-swapped', planWords(b), 'Left and right are the wrong way round.']],
          why: 'The plan has a square wherever there is a number.' };
      },
      'squares-in-the-front': (r) => {
        const g = heights(r), s = sum(fronts(g)), n = sum(flat(g)), b = planV(g).cells.length; if (new Set([s, n, b]).size < 3) return null;
        const M = 3 * Math.max(...flat(g)); if (M === s || M === n || M === b) return null;
        return { q: 'This is a numbered plan.\nHow many squares are in the **front elevation**?', a: String(s), diagram: planPic(g),
          x: ((fill, every, plan) => (r.chance(0.6) ? [fill, every] : [r.chance(0.5) ? fill : every, plan]))(['filled-the-rectangle', String(M), 'This makes every column as high as the tallest one.'], ['counted-every-cube', String(n), 'This is the number of cubes in the solid. Some of them are behind others.'], ['counted-the-plan', String(b), 'This is the number of squares in the plan, seen from above.']),
          why: `The tallest stacks in the columns are ${list(fronts(g))}. ${fronts(g).join(' + ')} = ${s}.` };
      },
    },
    spot: {
      'wrong-edges-for-side': (r) => {
        const [l, w, h] = three(r, 2, 9);
        return { q: `A cuboid is ${l} cm long, ${w} cm wide and ${h} cm high. Find the size of its **side** elevation.`, lines: [maybe(r, 'Look at the cuboid from the side'), ['The side elevation shows the length and the height'], `It is ${l} cm by ${h} cm`], got: `${l} cm by ${h} cm`, a: `${w} cm by ${h} cm`,
          why: 'From the side you cannot see the length. That is the front elevation.', fix: ['The side elevation shows the width and the height', `It is ${w} cm by ${h} cm`] };
      },
      'plan-with-height': (r) => {
        const [l, w, h] = three(r, 2, 9);
        return { q: `A cuboid is ${l} cm long, ${w} cm wide and ${h} cm high. Find the area of its **plan**.`, lines: ['The plan is a rectangle', maybe(r, 'Area = length × width of the rectangle'), [`The plan is ${l} cm by ${h} cm`], `Area = ${l} × ${h} = ${l * h} cm^2`], got: l * h + C2, a: l * w + C2,
          why: `The plan is the view from above. You cannot see the height, ${h} cm, from there.`, fix: [`The plan is ${l} cm by ${w} cm`, `Area = ${l} × ${w} = ${l * w} cm^2`] };
      },
      'added-the-stacks': (r) => {
        const g = heights(r), F_ = fronts(g), A = g[0].map((h, c) => h + g[1][c]), i = [0, 1, 2]; if (i.some((c) => !g[0][c] || !g[1][c])) return null;
        return { q: 'Find how high each column of the front elevation is.', diagram: planPic(g), lines: [maybe(r, 'Look at each column of the plan'), ['Height of a column = back number + front number'], `${g[0].map((h, c) => `${h} + ${g[1][c]} = ${A[c]}`).join(', ')}`, `The columns are ${list(A)} high`], got: list(A), a: list(F_),
          why: 'The stacks in a column are one behind the other, so you see only the taller one.', fix: ['Height of a column = the bigger of its two numbers', `The columns are ${list(F_)} high`] };
      },
      'front-row-only': (r) => {
        const g = heights(r), F_ = fronts(g); if (same(F_, g[1]) || g[1].some((h) => !h)) return null;
        return { q: 'Find how high each column of the front elevation is.', diagram: planPic(g), lines: [['The back row cannot be seen from the front'], maybe(r, `The front row is ${list(g[1])}`), `The columns are ${list(g[1])} high`], got: list(g[1]), a: list(F_),
          why: 'A taller stack at the back can be seen above the one in front of it.', fix: ['Take the bigger number in each column', `The columns are ${list(F_)} high`] };
      },
      'side-order-swapped': (r) => {
        const g = randGrid(r, r.int(2, 3), 3, 0, 3), S_ = sides(g), m = S_.slice().reverse(); if (same(S_, m)) return null;
        return { q: 'The side elevation is seen from the right. Find how high its columns are, from left to right.', diagram: planPic(g), lines: [['From the right, the back row is on the left'], 'Take the biggest number in each row', `The columns are ${list(m)} high`], got: list(m), a: list(S_),
          why: 'Stand on the right and look at the solid. The front is on your left.', fix: ['From the right, the front row is on the left', `The columns are ${list(S_)} high`] };
      },
    },
  });

  /* ---------- 7.08.07 Drawing a solid from its views ---------- */
  const views$ = (g) => Object.assign(viewsDiagram(g), { alt: 'plan, front elevation and side elevation of a solid made from cubes', h: 9 + 4 * Math.max(...flat(g), g.length) });
  const FROMR = 'The side elevation is seen from the right.';
  const full = (r, C) => Array.from({ length: 2 }, () => Array.from({ length: C }, () => r.int(1, 3)));
  const oneOnly = (r) => { const C = r.int(2, 3), g = full(r, C); if (Math.max(...flat(g)) < 2) return null; return solutions(2, C, fronts(g), sides(g)).length === 1 ? g : null; };
  const rowSolid = (r) => { const C = r.int(3, 5), hs = Array.from({ length: C }, () => r.int(1, 4)); return Math.max(...hs) > 1 ? hs : null; };
  const frontPic = (hs) => ({ w: hs.length * 5 + 8, h: Math.max(...hs) * 5 + 3, draw: (d) => drawView(d, elevV(hs), 4, 1.5, 5), alt: `front elevation with ${cols(hs)}` });
  const sameViews = (a, b) => same(fronts(a), fronts(b)) && same(sides(a), sides(b));
  play('7.08.07', {
    quick: {
      'one-row-solid': (r) => {
        const hs = rowSolid(r); if (!hs) return null; const M = Math.max(...hs), s = sum(hs), w = r.chance(0.5) && M !== hs.length ? ['found-the-height', String(M), 'This is only the tallest stack. Count the cubes in every stack.'] : ['made-it-a-rectangle', String(M * hs.length), 'This makes every stack as tall as the tallest one.']; if (+w[1] === s) return null;
        return { q: `The plan of a solid is one row of ${hs.length} squares. This is its front elevation.\nHow many cubes are in the solid?`, a: String(s), diagram: frontPic(hs),
          x: [['counted-the-plan', String(hs.length), 'This is the number of squares in the plan. Some stacks are taller than 1 cube.'], w], why: `There is only one row, so each column is one stack: ${hs.join(' + ')} = ${s}.` };
      },
      'height-of-a-stack': (r) => {
        const a = r.int(1, 5), b = r.not(1, 5, [a]), lo = Math.min(a, b), hi = Math.max(a, b), s = r.pick(['left', 'right']);
        return { q: `In the front elevation, the ${s} column is ${a} high. In the side elevation, the front row is ${b} high.\nWhat is the greatest height of the **front ${s}** stack?`, a: pl(lo, 'cube'),
          x: [['used-the-taller-view', pl(hi, 'cube'), `A stack of ${hi} would be too tall for the view that shows ${lo}.`], ['added-the-views', pl(a + b, 'cube'), 'Both views show the same stack, so do not add them.']],
          why: `The stack must fit both views, so it can be no taller than ${pl(lo, 'cube')}.` };
      },
      'which-numbered-plan': (r) => {
        const g = oneOnly(r); if (!g) return null; const a = flipFB(g), b = flipLR(g); if (sameViews(a, g) || sameViews(b, g) || same(a, b)) return null;
        return { q: `Which numbered plan matches these views?\n${FROMR}`, a: rowText(g), diagram: views$(g), pics: [g, a, b].map((p) => planPic(p)),
          x: [['front-and-back-swapped', rowText(a), `From the right, the front row is on the left. This plan gives side columns of ${list(sides(a))}.`], ['left-and-right-swapped', rowText(b), `This plan gives front columns of ${list(fronts(b))}. They are the wrong way round.`]],
          why: `The tallest numbers give front columns ${list(fronts(g))} and side columns ${list(sides(g))}.` };
      },
      'which-solid': (r) => {
        const g = oneOnly(r); if (!g) return null; const a = flipFB(g), b = flipLR(g); if (sameViews(a, g) || sameViews(b, g) || same(a, b)) return null;
        return { q: `Which solid matches these views?\n${FROMR}`, a: rowText(g), diagram: views$(g), pics: [g, a, b].map(facing),
          x: [['front-and-back-swapped', rowText(a), 'The front and back rows are the wrong way round. Check the side elevation.'], ['left-and-right-swapped', rowText(b), 'Left and right are the wrong way round. Check the front elevation.']],
          why: `The front columns are ${list(fronts(g))} high and the side columns are ${list(sides(g))} high.` };
      },
      'greatest-number': (r) => {
        const g = full(r, 3), sols = solutions(2, 3, fronts(g), sides(g)), t = sols.map((s) => sum(flat(s))), mx = Math.max(...t), mn = Math.min(...t), T = 6 * Math.max(...flat(g)); if (mx === mn || T === mx) return null;
        const big = sols[t.indexOf(mx)];
        return { q: `What is the **greatest** number of cubes this solid could have?\n${FROMR}`, a: String(mx), diagram: views$(g),
          x: [['found-the-smallest', String(mn), 'This also fits the views, but some stacks can be taller.'], ['filled-the-cuboid', String(T), 'This makes every stack as tall as the tallest. Then the views do not match.']],
          why: `Make each stack as tall as both views allow: back row ${list(big[0])}, front row ${list(big[1])}. The total is ${mx}.` };
      },
      'bottom-layer': (r) => {
        const g = randGrid(r, 2, 3, 0, 3), b = planV(g).cells.length, s = sum(fronts(g)); if (b === 6 || s === b) return null;
        return { q: 'These are three views of a solid made from cubes.\nHow many cubes are in the **bottom layer**?', a: String(b), diagram: views$(g),
          x: [['used-the-front', String(s), 'This counts the squares in the front elevation.'], r.chance(0.5) || b === 3 ? ['filled-the-rectangle', '6', 'The plan is not a full rectangle, so there are not 3 × 2 cubes.'] : ['one-row-only', '3', 'This counts one row. The plan shows two rows.']],
          why: `The plan shows where the stacks are. It has ${b} squares, so there are ${b} cubes in the bottom layer.` };
      },
    },
    spot: {
      'counted-the-plan': (r) => {
        const hs = rowSolid(r); if (!hs) return null; const s = sum(hs), C = hs.length;
        return { q: `The plan of a solid is one row of ${C} squares. This is its front elevation. How many cubes are in the solid?`, diagram: frontPic(hs), lines: [`The plan has ${C} squares`, ['Each square in the plan is one cube'], `The solid has ${C} cubes`], got: String(C), a: String(s),
          why: 'Each square in the plan is a stack. The front elevation shows how tall the stacks are.', fix: [`The stacks are ${list(hs)} cubes tall`, `${hs.join(' + ')} = ${s}, so there are ${s} cubes`] };
      },
      'used-the-taller-view': (r) => {
        const a = r.int(1, 5), b = r.not(1, 5, [a]), lo = Math.min(a, b), hi = Math.max(a, b), s = r.pick(['left', 'right']);
        return { q: `In the front elevation, the ${s} column is ${a} high. In the side elevation, the front row is ${b} high. Find the greatest height of the front ${s} stack.`, lines: [maybe(r, `The two heights are ${a} and ${b}`), ['The stack can be as tall as the bigger number'], `Greatest height = ${pl(hi, 'cube')}`], got: pl(hi, 'cube'), a: pl(lo, 'cube'),
          why: `A stack of ${hi} would show in both views, but one view is only ${lo} high there.`, fix: ['The stack must fit both views, so use the smaller number', `Greatest height = ${pl(lo, 'cube')}`] };
      },
      'front-squares-only': (r) => {
        const g = oneOnly(r); if (!g) return null; const s = sum(fronts(g)), n = sum(flat(g)); if (s === n) return null;
        return { q: `These are the views of a solid made from cubes. ${FROMR} How many cubes are in the solid?`, diagram: views$(g), lines: [['There are no cubes behind the front row'], `The front elevation has ${s} squares`, `The solid has ${s} cubes`], got: String(s), a: String(n),
          why: 'The plan has two rows, so there are cubes behind the front row.', fix: [`Back row: ${list(g[0])}. Front row: ${list(g[1])}`, `${flat(g).join(' + ')} = ${n}, so the solid has ${n} cubes`] };
      },
      'added-the-views': (r) => {
        const g = oneOnly(r); if (!g) return null; const p = planV(g).cells.length, f = sum(fronts(g)), s = sum(sides(g)), n = sum(flat(g)), T = p + f + s; if (T === n) return null;
        return { q: `These are the views of a solid made from cubes. ${FROMR} How many cubes are in the solid?`, diagram: views$(g), lines: [`Squares in the views: ${p}, ${f} and ${s}`, maybe(r, 'Use all three views'), [`Cubes = ${p} + ${f} + ${s}`], `= ${T} cubes`], got: T + ' cubes', a: n + ' cubes',
          why: 'The views show the same cubes from different sides, so this counts some cubes more than once.', fix: [`Back row: ${list(g[0])}. Front row: ${list(g[1])}`, `Cubes = ${flat(g).join(' + ')} = ${n} cubes`] };
      },
    },
  });
})();
