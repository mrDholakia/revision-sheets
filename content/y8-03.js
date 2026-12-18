/* Year 8 · Unit 8.03 Pythagoras' Theorem */
(function () {
  const { topic, fmt: F } = RS;
  const n = F.n;
  const FILL = [250, 225, 225], FILL2 = [225, 232, 250];

  /* ---------- helpers ---------- */
  const TRIPLES = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [7, 24, 25], [12, 16, 20], [15, 20, 25], [10, 24, 26], [20, 21, 29], [9, 40, 41], [12, 35, 37]];
  /** value to 1 d.p. (number) and text with the full calculator value */
  const r1 = (v) => F.round(v, 1);
  const d1 = (v) => n(r1(v), { dp: 1 });
  const cut4 = (v) => Math.sign(v) * Math.floor(Math.abs(v) * 1e4 + 1e-7) / 1e4; // cut off (not rounded) at 4 d.p., as a calculator display is copied
  const calcShow = (v) => (Math.abs(v - cut4(v)) > 1e-9 ? n(cut4(v), { dp: 4 }) + '...' : n(cut4(v)));
  const sq = (v) => F.round(v * v, 4);
  /** Pythagoras working for the hypotenuse */
  const hypW = (a, b, lab = 'c') => {
    const s = sq(a) + sq(b), c = Math.sqrt(s);
    const exact = Math.abs(c - Math.round(c)) < 1e-9;
    return { c, w: [lab + '^2 = ' + n(a) + '^2 + ' + n(b) + '^2', lab + '^2 = ' + n(sq(a)) + ' + ' + n(sq(b)) + ' = ' + n(F.round(s, 4)), lab + ' = √' + n(F.round(s, 4)) + ' = ' + (exact ? n(Math.round(c)) : calcShow(c) + ' = ' + d1(c) + ' (1 d.p.)')], ans: exact ? n(Math.round(c)) : d1(c) };
  };
  /** Pythagoras working for a shorter side */
  const legW = (c, b, lab = 'a') => {
    const s = sq(c) - sq(b), a = Math.sqrt(s);
    const exact = Math.abs(a - Math.round(a)) < 1e-9;
    return { a, w: [lab + '^2 + ' + n(b) + '^2 = ' + n(c) + '^2', lab + '^2 = ' + n(sq(c)) + ' − ' + n(sq(b)) + ' = ' + n(F.round(s, 4)), lab + ' = √' + n(F.round(s, 4)) + ' = ' + (exact ? n(Math.round(a)) : calcShow(a) + ' = ' + d1(a) + ' (1 d.p.)')], ans: exact ? n(Math.round(a)) : d1(a) };
  };

  /** right-angled triangle with the right angle at a corner of a box.
   *  o: { x, y, w, h (box), hv: horizontal value, vv: vertical value, labels: [horizontal, vertical, hypotenuse], fx, fy (flip), vl: vertex letters [corner, horizontal end, vertical end] } */
  function rt(d, o) {
    const ratio = Math.min(1.15, Math.max(0.42, o.vv / o.hv));
    const maxW = o.w - (o.mx || 20), maxH = o.h - 9.5;
    let hw = Math.min(maxW, maxH / ratio), vh = hw * ratio;
    const sx = o.fx ? -1 : 1, sy = o.fy ? 1 : -1; // vertical end goes up (sy = −1) unless flipped
    const cx = o.x + o.w / 2 - (sx * hw) / 2, cy = o.y + (o.fy ? 6 : o.h - 5.5);
    const C = [cx, cy], H = [cx + sx * hw, cy], V = [cx, cy + sy * vh];
    d.poly([C, H, V], { fill: o.fill || FILL, w: 0.45 });
    d.rightAngle(cx, cy, o.fx ? 180 : 0, o.fy ? 270 : 90, 2.6);
    const L = o.labels || [];
    if (L[0]) d.text(L[0], cx + (sx * hw) / 2, cy - sy * 3, { size: 7.5 });
    if (L[1]) d.text(L[1], cx - sx * 1.6, cy + (sy * vh) / 2, { size: 7.5, align: o.fx ? 'left' : 'right' });
    if (L[2]) {
      const m = [cx + (sx * hw) / 2, cy + (sy * vh) / 2];
      const nx = sx * vh, ny = sy * hw, len = Math.hypot(nx, ny);
      d.text(L[2], m[0] + (nx / len) * 3.2, m[1] + (ny / len) * 3, { size: 7.5, align: sx > 0 ? 'left' : 'right' });
    }
    if (o.vl) {
      d.text(o.vl[0], cx - sx * 2, cy - sy * 2, { size: 7 });
      d.text(o.vl[1], H[0] + sx * 2, H[1] - sy * 2, { size: 7 });
      d.text(o.vl[2], V[0] - sx * 2, V[1] + sy * 1.5, { size: 7 });
    }
  }
  const orient = (r) => ({ fx: r.chance(0.5), fy: r.chance(0.3) });
  const ndA = 'Not drawn accurately.';
  const angDeg = (from, to) => (Math.atan2(-(to[1] - from[1]), to[0] - from[0]) * 180) / Math.PI;

  /* ======================================================================= */
  topic('8.03.01', {
    title: 'Finding the hypotenuse',
    notes: [
      'The **hypotenuse** is the longest side. It is **opposite the right angle**. Label it c first.',
      "**Pythagoras' theorem:** a^2 + b^2 = c^2",
      'To find the hypotenuse: **square** the two shorter sides, **add**, then **square root**.',
      'Round sensibly at the end, e.g. to 1 decimal place (1 d.p.).',
    ],
    example: { q: 'A right-angled triangle has shorter sides 5 cm and 7 cm. Find the hypotenuse to 1 d.p.', steps: ['c^2 = 5^2 + 7^2', 'c^2 = 25 + 49 = 74', 'c = √74 = 8.602...'], a: '8.6 cm' },
    tips: ['Square the sides **before** adding: 5^2 + 7^2 is not (5 + 7)^2.', 'Check: the hypotenuse must be longer than both of the other sides, but shorter than them added together.', 'Between two points: the shorter sides are **across** (change in x) and **up** (change in y).'],
    support: (r) => {
      const [a, b, c] = r.pick(TRIPLES.slice(0, 9)), sw = r.chance(0.5);
      const H = hypW(a, b), u = r.pick(['cm', 'm', 'mm']);
      return { q: 'Find the length of the hypotenuse, x.\n' + ndA, calc: true, a: 'x = ' + c + ' ' + u, w: H.w.map((s) => s.replace(/c/g, 'x')),
        diagram: { w: 60, h: 36, draw: (d) => rt(d, Object.assign({ x: 0, y: 0, w: 60, h: 36, hv: sw ? b : a, vv: sw ? a : b, labels: [(sw ? b : a) + ' ' + u, (sw ? a : b) + ' ' + u, 'x'] }, orient(r))) } };
    },
    core: (r) => {
      const a = r.int(4, 15), b = r.dec(2.5, 12, 1);
      const H = hypW(a, b, 'x'), u = r.pick(['cm', 'm']), sw = r.chance(0.5);
      return { q: 'Find the length x.\nGive your answer to 1 decimal place.\n' + ndA, calc: true, a: 'x = ' + H.ans + ' ' + u, w: H.w,
        diagram: { w: 60, h: 36, draw: (d) => rt(d, Object.assign({ x: 0, y: 0, w: 60, h: 36, hv: sw ? b : a, vv: sw ? a : b, labels: [n(sw ? b : a) + ' ' + u, n(sw ? a : b) + ' ' + u, 'x'] }, orient(r))) } };
    },
    extend: (r) => {
      let P, Q; do { P = [r.int(-6, 6), r.int(-6, 6)]; Q = [r.int(-6, 8), r.int(-6, 8)]; } while (P[0] === Q[0] || P[1] === Q[1]);
      const dx = Math.abs(Q[0] - P[0]), dy = Math.abs(Q[1] - P[1]);
      const H = hypW(dx, dy, 'AB');
      const tr = r.pick(TRIPLES), k = r.int(1, 2), yes = r.chance(0.5);
      const t = yes ? tr.map((v) => v * k) : [tr[0] * k, tr[1] * k, tr[2] * k + r.pick([-1, 1])];
      return { calc: true, parts: [
        { q: 'A is the point (' + n(P[0]) + ', ' + n(P[1]) + ') and B is (' + n(Q[0]) + ', ' + n(Q[1]) + '). Find the length of AB to 1 d.p.', a: 'AB = ' + H.ans + ' units', w: ['Across = ' + n(Math.max(P[0], Q[0])) + ' − ' + F.b(Math.min(P[0], Q[0])) + ' = ' + dx + ',  up = ' + n(Math.max(P[1], Q[1])) + ' − ' + F.b(Math.min(P[1], Q[1])) + ' = ' + dy].concat(H.w) },
        { q: 'A triangle has sides ' + t[0] + ' cm, ' + t[1] + ' cm and ' + t[2] + ' cm. Is it right-angled? Show how you decide.', a: yes ? 'Yes: ' + t[0] + '^2 + ' + t[1] + '^2 = ' + t[2] + '^2' : 'No: ' + t[0] + '^2 + ' + t[1] + '^2 ≠ ' + t[2] + '^2',
          w: [t[0] + '^2 + ' + t[1] + '^2 = ' + t[0] * t[0] + ' + ' + t[1] * t[1] + ' = ' + (t[0] * t[0] + t[1] * t[1]), t[2] + '^2 = ' + t[2] * t[2], yes ? 'They are equal, so it is right-angled.' : 'They are not equal, so it is not right-angled.'] },
      ] };
    },
  });

  /* ======================================================================= */
  topic('8.03.02', {
    title: 'Finding a shorter side',
    notes: [
      'Label the **hypotenuse** c first: it is opposite the right angle.',
      'Write a^2 + b^2 = c^2 with the numbers in, then **subtract** to find the missing square.',
      'a = √(c^2 − b^2): square, **subtract**, square root.',
      'Your answer must be **shorter** than the hypotenuse.',
    ],
    example: { q: 'A 10 m cable runs from the top of a pole to the ground, 6 m from the base of the pole. How tall is the pole?', steps: ['a^2 + 6^2 = 10^2', 'a^2 + 36 = 100, so a^2 = 100 − 36 = 64', 'a = √64 = 8', 'Check: 6^2 + 8^2 = 36 + 64 = 100 ✓'], a: '8 m' },
    tips: ['If your answer is longer than the hypotenuse, you added when you should have subtracted.', 'Write the equation first: it shows which side is the hypotenuse.'],
    support: (r) => {
      const [a, b, c] = r.pick(TRIPLES.slice(0, 9)), sw = r.chance(0.5);
      const known = sw ? a : b, L = legW(c, known, 'x'), u = r.pick(['cm', 'm']);
      return { q: 'Find the length x.\n' + ndA, calc: true, a: 'x = ' + L.ans + ' ' + u, w: L.w,
        diagram: { w: 60, h: 36, draw: (d) => rt(d, Object.assign({ x: 0, y: 0, w: 60, h: 36, hv: known, vv: sw ? b : a, labels: [known + ' ' + u, 'x', c + ' ' + u] }, orient(r))) } };
    },
    core: (r) => {
      const c = r.dec(8, 20, 1), b = r.dec(3, c - 2.5, 1);
      const L = legW(c, b, 'x'), u = r.pick(['cm', 'm']), hx = r.chance(0.5);
      return { q: 'Find the length x.\nGive your answer to 1 decimal place.\n' + ndA, calc: true, a: 'x = ' + L.ans + ' ' + u, w: L.w,
        diagram: { w: 60, h: 36, draw: (d) => rt(d, Object.assign({ x: 0, y: 0, w: 60, h: 36, hv: hx ? L.a : b, vv: hx ? b : L.a, labels: hx ? ['x', n(b) + ' ' + u, n(c) + ' ' + u] : [n(b) + ' ' + u, 'x', n(c) + ' ' + u] }, orient(r))) } };
    },
    extend: (r) => {
      let s, b, k = 0; // h must not be a whole number: the question asks for it to 1 d.p. and to use its unrounded value
      do { s = r.int(7, 15); b = 2 * r.int(3, s - 2); } while (Number.isInteger(Math.sqrt(s * s - b * b / 4)) && ++k < 100);
      const L = legW(s, b / 2, 'h'), area = 0.5 * b * L.a;
      return { q: 'An isosceles triangle has two sides of ' + s + ' cm and a base of ' + b + ' cm. ' + ndA, calc: true, parts: [
        { q: 'Find the height h of the triangle to 1 d.p.', a: 'h = ' + L.ans + ' cm', w: ['The height cuts the base in half: ' + b + ' ÷ 2 = ' + b / 2].concat(L.w) },
        { q: 'Use the unrounded value of h to find the area of the triangle to 1 d.p.', a: d1(area) + ' cm^2', w: ['Area = {1|2} × base × height', '= 0.5 × ' + b + ' × ' + calcShow(L.a) + ' = ' + calcShow(area)] },
      ],
      diagram: { w: 50, h: 36, draw: (d) => {
        const T = [25, 3], B1 = [5, 31], B2 = [45, 31], M = [25, 31];
        d.poly([T, B1, B2], { fill: FILL, w: 0.45 });
        d.line(T[0], T[1], M[0], M[1], { dash: true });
        d.rightAngle(M[0], M[1], 0, 90, 2.3);
        d.text(s + ' cm', 11, 15, { size: 7.5, align: 'right' }); d.text(s + ' cm', 39, 15, { size: 7.5, align: 'left' });
        d.text(b + ' cm', 25, 34.2, { size: 7.5 }); d.text('h', 27, 19, { size: 7.5, align: 'left' });
      } } };
    },
  });

  /* ======================================================================= */
  function twoTri(r, decimals) {
    let A, B;
    if (decimals) {
      const a = r.int(4, 14), b = r.dec(3, 12, 1); A = { kind: 'hyp', a, b, H: hypW(a, b, 'x') };
      const c = r.dec(9, 18, 1), e = r.dec(3, c - 3, 1); B = { kind: 'leg', c, e, L: legW(c, e, 'y') };
    } else {
      const t1 = r.pick(TRIPLES.slice(0, 8)), t2 = r.pick(TRIPLES.slice(0, 8));
      A = { kind: 'hyp', a: t1[0], b: t1[1], H: hypW(t1[0], t1[1], 'x') };
      B = { kind: 'leg', c: t2[2], e: t2[0], L: legW(t2[2], t2[0], 'y') };
    }
    B.a = B.L.a; return { A, B };
  }
  function twoTriQ(r, decimals) {
    const { A, B } = twoTri(r, decimals), u = 'cm';
    const o1 = orient(r), o2 = orient(r);
    return { q: 'Find the lengths x and y.' + (decimals ? ' Give your answers to 1 d.p.' : '') + '\n' + ndA, calc: true, parts: [
      { q: 'Find x.', a: 'x = ' + A.H.ans + ' cm', w: ['x is the hypotenuse.'].concat(A.H.w) },
      { q: 'Find y.', a: 'y = ' + B.L.ans + ' cm', w: [n(B.c) + ' cm is the hypotenuse, so subtract.'].concat(B.L.w) },
    ],
    // two boxes with a gap, so a side label of one triangle never sits next to a label of the other
    diagram: { w: 84, h: 36, draw: (d) => {
      rt(d, Object.assign({ x: 0, y: 0, w: 38, h: 36, mx: 20, hv: A.a, vv: A.b, labels: [n(A.a) + ' ' + u, n(A.b) + ' ' + u, 'x'] }, o1));
      rt(d, Object.assign({ x: 46, y: 0, w: 38, h: 36, mx: 20, hv: B.e, vv: B.a, labels: [n(B.e) + ' ' + u, 'y', n(B.c) + ' ' + u], fill: FILL2 }, o2));
    } } };
  }
  topic('8.03.03', {
    title: 'Mixed Pythagoras problems',
    notes: [
      'First find the **hypotenuse** (opposite the right angle). Is it the side you want?',
      'Finding the hypotenuse: square, **add**, square root.',
      'Finding a shorter side: square, **subtract**, square root.',
      'In a shape made of two triangles, find the shared side first.',
    ],
    example: { q: 'Triangle ABC has a right angle at B. AB = 6 cm, BC = 8 cm. Triangle ACD has a right angle at C and AD = 26 cm. Find CD.', steps: ['AC^2 = 6^2 + 8^2 = 100, so AC = 10 cm', 'AD is the hypotenuse of ACD: CD^2 = 26^2 − 10^2', 'CD^2 = 676 − 100 = 576, CD = √576 = 24'], a: 'CD = 24 cm' },
    tips: ['Decide "add or subtract?" before you calculate: is the missing side the hypotenuse?', 'Keep the full calculator value of a side you will use again; round only at the end.'],
    support: (r) => twoTriQ(r, false),
    core: (r) => twoTriQ(r, true),
    extend: (r) => {
      let p, q, s, AD, AC2;
      do { p = r.int(3, 9); q = r.int(3, 9); s = r.int(3, 12); AC2 = p * p + q * q; AD = r1(Math.sqrt(AC2 + s * s)); } while (Math.abs(p - q) > 4);
      const ac = Math.sqrt(AC2), cd = Math.sqrt(AD * AD - AC2);
      const AC = hypW(p, q, 'AC');
      return { q: 'ABC and ACD are right-angled triangles. AB = ' + p + ' cm, BC = ' + q + ' cm and AD = ' + n(AD) + ' cm.\nFind CD to 1 d.p. ' + ndA, calc: true,
        a: 'CD = ' + d1(cd) + ' cm',
        w: AC.w.slice(0, 2).concat(['Keep AC^2 = ' + AC2 + ' (AC = ' + calcShow(ac) + ')', 'CD^2 = ' + n(AD) + '^2 − ' + AC2 + ' = ' + n(F.round(AD * AD - AC2, 4)), 'CD = ' + calcShow(cd) + ' = ' + d1(cd) + ' cm']),
        diagram: { w: 60, h: 38, draw: (d) => {
          // B at origin, A up, C right (maths coords, y up)
          const Bm = [0, 0], Am = [0, p], Cm = [q, 0];
          const L = Math.hypot(q, p), nx = p / L, ny = q / L; // perpendicular to AC, away from B
          const Dm = [Cm[0] + nx * s, Cm[1] + ny * s];
          const pts = [Am, Bm, Cm, Dm];
          const xs = pts.map((t) => t[0]), ys = pts.map((t) => t[1]);
          const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
          const k = Math.min(44 / (x1 - x0), 29 / (y1 - y0));
          const S = ([x, y]) => [10 + (x - x0) * k + (44 - (x1 - x0) * k) / 2, 33 - (y - y0) * k];
          const [A_, B_, C_, D_] = pts.map(S);
          d.poly([A_, B_, C_], { fill: FILL, w: 0.45 });
          d.poly([A_, C_, D_], { fill: FILL2, w: 0.45 });
          d.rightAngle(B_[0], B_[1], angDeg(B_, A_), angDeg(B_, C_), 2.4);
          d.rightAngle(C_[0], C_[1], angDeg(C_, A_), angDeg(C_, D_), 2.4);
          // side label: pushed out at right angles to the side, away from the triangle, far enough that the whole label clears the side
          const lab = (P, Q, s2, away) => {
            const m = [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2], sl = Math.hypot(Q[0] - P[0], Q[1] - P[1]) || 1;
            let ux = -(Q[1] - P[1]) / sl, uy = (Q[0] - P[0]) / sl;
            if (ux * (m[0] - away[0]) + uy * (m[1] - away[1]) < 0) { ux = -ux; uy = -uy; }
            const tw = s2.length * 1.35, th = 2.6, off = 1.2 + Math.abs(ux) * tw / 2 + Math.abs(uy) * th / 2;
            d.text(s2, m[0] + ux * off, m[1] + uy * off, { size: 7 });
          };
          const g1 = [(A_[0] + B_[0] + C_[0]) / 3, (A_[1] + B_[1] + C_[1]) / 3], g2 = [(A_[0] + C_[0] + D_[0]) / 3, (A_[1] + C_[1] + D_[1]) / 3];
          lab(A_, B_, p + ' cm', g1); lab(B_, C_, q + ' cm', g1); lab(A_, D_, n(AD) + ' cm', g2);
          const vt = (P, s2, g) => { let vx = P[0] - g[0], vy = P[1] - g[1]; const l = Math.hypot(vx, vy) || 1; d.text(s2, P[0] + (vx / l) * 3, P[1] + (vy / l) * 3, { size: 7 }); };
          const gAll = [(A_[0] + B_[0] + C_[0] + D_[0]) / 4, (A_[1] + B_[1] + C_[1] + D_[1]) / 4];
          vt(A_, 'A', gAll); vt(B_, 'B', gAll); vt(C_, 'C', gAll); vt(D_, 'D', gAll);
        } } };
    },
  });

  /* ======================================================================= */
  const CONTEXTS = {
    ladder: (L, d) => ({ q: 'A ladder ' + n(L) + ' m long leans against a vertical wall. The foot of the ladder is ' + n(d) + ' m from the wall on level ground. How high up the wall does the ladder reach?', find: 'leg', c: L, b: d, u: 'm', sketch: 'Sketch: wall (vertical side), ground ' + n(d) + ' m, ladder ' + n(L) + ' m is the hypotenuse.' }),
    field: (a, b) => ({ q: 'A rectangular field is ' + n(a) + ' m long and ' + n(b) + ' m wide. A path goes straight across the field from one corner to the opposite corner. How long is the path?', find: 'hyp', a, b, u: 'm', sketch: 'Sketch: the diagonal splits the field into two right-angled triangles.' }),
    ship: (a, b) => ({ q: 'A ship sails ' + n(a) + ' km due North and then ' + n(b) + ' km due East. How far is it from its starting point?', find: 'hyp', a, b, u: 'km', sketch: 'Sketch: North and East are at right angles; the distance back is the hypotenuse.' }),
    tv: (a, b) => ({ q: 'A TV screen is ' + n(a) + ' cm wide and ' + n(b) + ' cm tall. TV sizes are measured along the diagonal. Find the diagonal of the screen.', find: 'hyp', a, b, u: 'cm', sketch: 'Sketch: the diagonal is the hypotenuse of a right-angled triangle.' }),
    kite: (L, d) => ({ q: 'A kite string is ' + n(L) + ' m long and pulled straight. The kite is directly above a point ' + n(d) + ' m from the person holding the string. How high is the kite above the hand?', find: 'leg', c: L, b: d, u: 'm', sketch: 'Sketch: the string is the hypotenuse; the ground distance is ' + n(d) + ' m.' }),
  };
  function wordQ(r, decimals) {
    const key = r.pick(Object.keys(CONTEXTS));
    let ctx;
    if (!decimals) {
      const [a, b, c] = r.pick(key === 'ladder' ? TRIPLES.slice(0, 3) : TRIPLES.slice(0, 9));
      const k = { ladder: 1, kite: 3, field: 5, ship: 1, tv: 4 }[key];
      // TV: only realistic screen sizes (width × height in cm, whole-number diagonal)
      if (key === 'tv') { const [tw, th] = r.pick([[64, 48], [80, 60], [96, 72], [60, 32], [120, 64], [48, 36]]); ctx = CONTEXTS.tv(tw, th); }
      else ctx = key === 'ladder' || key === 'kite' ? CONTEXTS[key](c * k, a * k) : CONTEXTS[key](b * k, a * k);
    } else {
      if (key === 'ladder') { const L = r.dec(4, 9, 1); ctx = CONTEXTS.ladder(L, r.dec(1, Math.min(3, L - 2), 1)); }
      else if (key === 'kite') { const L = r.int(30, 80); ctx = CONTEXTS.kite(L, r.int(10, L - 10)); }
      else if (key === 'tv') ctx = CONTEXTS.tv(r.int(80, 140), r.int(45, 79));
      else if (key === 'ship') ctx = CONTEXTS.ship(r.dec(5, 40, 1), r.dec(5, 40, 1));
      else ctx = CONTEXTS.field(r.int(40, 150), r.int(20, 90));
    }
    const res = ctx.find === 'hyp' ? hypW(ctx.a, ctx.b, 'x') : legW(ctx.c, ctx.b, 'x');
    return { q: ctx.q + (decimals ? ' Give your answer to 1 d.p.' : '') + '\nStart with a labelled sketch.', calc: true, a: res.ans + ' ' + ctx.u, w: [ctx.sketch].concat(res.w) };
  }
  topic('8.03.04', {
    title: 'Pythagoras word problems',
    notes: [
      'Start with a **labelled sketch**: mark the right angle and the lengths you know.',
      'Walls and ground, North and East, the sides of a rectangle: these meet at **right angles**.',
      'Ladders, diagonals, strings and "distance from the start" are usually the **hypotenuse**.',
      'Answer the question in a sentence, with **units**.',
    ],
    example: { q: 'A ship sails 9 km North and then 12 km East. How far is it from its start?', steps: ['Sketch: 9 km up, 12 km across, distance d is the hypotenuse', 'd^2 = 9^2 + 12^2 = 81 + 144 = 225', 'd = √225 = 15'], a: 'The ship is 15 km from its start.' },
    tips: ['Check whether the length you want is the hypotenuse **before** you add or subtract.', 'Make sure all lengths are in the same units before you start.'],
    support: (r) => wordQ(r, false),
    core: (r) => wordQ(r, true),
    extend: (r) => {
      if (r.chance(0.5)) {
        const a = r.int(40, 120), b = r.int(25, a - 5), diag = Math.sqrt(a * a + b * b), saved = a + b - diag;
        const nm = r.name(); let nm2, tries = 0; do { nm2 = r.name(); } while (nm2 === nm && ++tries < 50);
        if (nm2 === nm) nm2 = nm === 'Sam' ? 'Zara' : 'Sam';
        return { q: 'A rectangular park is ' + a + ' m by ' + b + ' m. ' + nm + ' walks from one corner to the opposite corner along two edges. ' + nm2 + ' walks straight across the diagonal. How much shorter is the diagonal route? Give your answer to 1 d.p.', calc: true,
          a: d1(saved) + ' m shorter', w: ['Along the edges: ' + a + ' + ' + b + ' = ' + (a + b) + ' m', 'Diagonal^2 = ' + a + '^2 + ' + b + '^2 = ' + (a * a + b * b), 'Diagonal = ' + calcShow(diag) + ' m', (a + b) + ' − ' + calcShow(diag) + ' = ' + calcShow(saved) + ' = ' + d1(saved) + ' m'] };
      }
      const L = r.int(4, 8), d0 = r.dec(1.5, 2.5, 1), dx = r.dec(0.8, 1.5, 1), d2 = F.round(d0 + dx, 1);
      const h1 = Math.sqrt(L * L - d0 * d0), h2 = Math.sqrt(L * L - d2 * d2), drop = h1 - h2;
      return { q: 'A ' + L + ' m ladder leans against a vertical wall with its foot ' + n(d0) + ' m from the wall. The foot slips ' + n(dx) + ' m further away from the wall. How far down the wall does the top of the ladder slide? Give your answer to 1 d.p.', calc: true,
        a: d1(drop) + ' m', w: ['Before: h^2 = ' + L + '^2 − ' + n(d0) + '^2 = ' + n(F.round(L * L - d0 * d0, 4)) + ', h = ' + calcShow(h1), 'After: foot is ' + n(d2) + ' m away; h^2 = ' + L + '^2 − ' + n(d2) + '^2 = ' + n(F.round(L * L - d2 * d2, 4)) + ', h = ' + calcShow(h2), 'Slide = ' + calcShow(h1) + ' − ' + calcShow(h2) + ' = ' + d1(drop) + ' m'] };
    },
  });

  /* ======================================================================= */
  topic('8.03.05', {
    title: 'Pythagoras and similar triangles',
    notes: [
      'Similar triangles have the same angles and their sides are in the same ratio.',
      '**Scale factor = matching side ÷ matching side.**',
      "Use **Pythagoras inside one triangle**; use the **scale factor between** the two triangles.",
      'Match sides carefully: hypotenuse with hypotenuse, shortest with shortest.',
    ],
    example: { q: 'A right-angled triangle has shorter sides 3 cm and 4 cm. A similar triangle has hypotenuse 25 cm. Find its other two sides.', steps: ['c^2 = 3^2 + 4^2 = 25, so the small hypotenuse is 5 cm', 'Scale factor = 25 ÷ 5 = 5', '3 × 5 = 15 and 4 × 5 = 20'], a: '15 cm and 20 cm' },
    tips: ['Do not use Pythagoras across two different triangles.', 'Check: the bigger triangle should still fit a^2 + b^2 = c^2.'],
    support: (r) => {
      const [a, b, c] = r.pick(TRIPLES.slice(0, 5)), k = r.int(2, 5);
      return { q: 'Triangle P is right-angled with shorter sides ' + a + ' cm and ' + b + ' cm.', calc: true, parts: [
        { q: 'Find the hypotenuse of triangle P.', a: c + ' cm', w: hypW(a, b).w },
        { q: 'Triangle Q is similar to P and its hypotenuse is ' + k * c + ' cm. Find the scale factor from P to Q.', a: String(k), w: [k * c + ' ÷ ' + c + ' = ' + k] },
      ] };
    },
    core: (r) => {
      const [a, b, c] = r.pick(TRIPLES.slice(0, 5)), k = r.pick([2, 3, 4, 2.5, 1.5]);
      const big = k * c, o = orient(r);
      return { q: 'The two right-angled triangles are similar. Find the lengths x and y. ' + ndA, calc: true,
        a: 'x = ' + n(k * a) + ' cm, y = ' + n(k * b) + ' cm',
        w: ['Small hypotenuse: √(' + a + '^2 + ' + b + '^2) = √' + c * c + ' = ' + c, 'Scale factor = ' + n(big) + ' ÷ ' + c + ' = ' + n(k), 'x = ' + a + ' × ' + n(k) + ' = ' + n(k * a) + ',  y = ' + b + ' × ' + n(k) + ' = ' + n(k * b)],
        diagram: { w: 70, h: 36, draw: (d) => {
          rt(d, Object.assign({ x: 2, y: 12, w: 30, h: 24, mx: 14, hv: a, vv: b, labels: [a + ' cm', b + ' cm', ''] }, o));
          rt(d, Object.assign({ x: 30, y: 0, w: 40, h: 36, mx: 18, hv: a, vv: b, labels: ['x', 'y', n(big) + ' cm'], fill: FILL2 }, o));
        } } };
    },
    extend: (r) => {
      const a = r.int(3, 9), b = r.int(a + 1, 12), k = r.pick([1.5, 2.5, 3, 4]);
      const c = Math.sqrt(a * a + b * b), C = k * c;
      return { q: 'Triangle P is right-angled with shorter sides ' + a + ' cm and ' + b + ' cm. Triangle Q is similar to P. The shortest side of Q is ' + n(k * a) + ' cm.', calc: true, parts: [
        { q: 'Find the hypotenuse of Q to 1 d.p.', a: d1(C) + ' cm', w: ['Scale factor = ' + n(k * a) + ' ÷ ' + a + ' = ' + n(k), 'Hypotenuse of P = √(' + a + '^2 + ' + b + '^2) = √' + (a * a + b * b) + ' = ' + calcShow(c), 'Hypotenuse of Q = ' + calcShow(c) + ' × ' + n(k) + ' = ' + d1(C) + ' cm'] },
        { q: 'Find the area of Q to 1 d.p.', a: d1(0.5 * k * a * k * b) + ' cm^2', w: ['Sides of Q: ' + n(k * a) + ' cm and ' + n(k * b) + ' cm', 'Area = {1|2} × ' + n(k * a) + ' × ' + n(k * b) + ' = ' + calcShow(0.5 * k * a * k * b)] },
      ] };
    },
  });
})();
