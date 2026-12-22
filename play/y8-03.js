/* Quick test and Spot the mistake · Year 8 · Unit 8.03 Pythagoras' Theorem */
(function () {
  const { play, maybe, fmt: F } = RS;
  const n = F.n;
  const big = (v) => n(v, { sep: v >= 10000 }); // thin gap from 10 000 up
  const FILL = [250, 225, 225], FILL2 = [225, 232, 250];
  const TRIPLES = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [7, 24, 25], [12, 16, 20], [15, 20, 25], [10, 24, 26], [20, 21, 29]];
  const d1 = (v) => F.round(v, 1).toFixed(1);
  const clear = (v) => Math.abs(((v * 10) % 1) - 0.5) > 0.04; // not too close to a rounding boundary
  const show = (v, u) => (Number.isInteger(F.round(v, 9)) ? `${n(F.round(v, 9))} ${u}` : `${d1(v)} ${u} (1 d.p.)`);
  const triple = (r, k = 10) => { const t = r.pick(TRIPLES.slice(0, k)); return r.chance(0.5) ? t : [t[1], t[0], t[2]]; };
  const U = (r) => r.pick(['cm', 'm']);
  /** does the pupil need a calculator? Yes when a number to square, or a square root to find, is beyond 15 (after taking out tens), or the lengths are awkward decimals */
  const hard = (...v) => { let w = v; while (w.every((z) => z % 10 === 0)) w = w.map((z) => z / 10); return Math.max(...w) > (w.every(Number.isInteger) ? 15 : 2.5); };

  /* ---------- drawing right-angled triangles, always to scale ---------- */
  const deg = (P, Q) => (Math.atan2(P[1] - Q[1], Q[0] - P[0]) * 180) / Math.PI;
  /** a side label pushed out from the shape, far enough to clear the side */
  const lab = (d, P, Q, s, away, size = 8.5) => {
    if (!s) return;
    const m = [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2], L = Math.hypot(Q[0] - P[0], Q[1] - P[1]);
    let ux = -(Q[1] - P[1]) / L, uy = (Q[0] - P[0]) / L;
    if (ux * (m[0] - away[0]) + uy * (m[1] - away[1]) < 0) { ux = -ux; uy = -uy; }
    const off = 1.2 + Math.abs(ux) * s.length * size * 0.1 + Math.abs(uy) * 1.4 + (ux < -0.3 && s.length > 2 ? 0.7 : 0);
    d.text(s, m[0] + ux * off, m[1] + uy * off, { size });
  };
  /** o: p, q = shorter sides; L = labels for [p, q, hypotenuse]; turn (degrees); flip; k = mm for 1 unit if fixed. Fits a box. */
  const rt = (d, o, x, y, w, h) => {
    const a = (o.turn * Math.PI) / 180, f = o.flip ? -1 : 1, spin = ([X, Y]) => [X * f * Math.cos(a) - Y * Math.sin(a), X * f * Math.sin(a) + Y * Math.cos(a)];
    const raw = [[0, 0], [o.p, 0], [0, o.q]].map(spin), xs = raw.map((t) => t[0]), ys = raw.map((t) => t[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), mx = 3 + Math.max(...o.L.map((s) => s.length)) * 1.7;
    const k = o.k || Math.min((w - 2 * mx) / (x1 - x0), (h - 10) / (y1 - y0)), cx = x + w / 2, cy = y + h / 2;
    const [C, H, V] = raw.map(([X, Y]) => [cx + (X - (x0 + x1) / 2) * k, cy - (Y - (y0 + y1) / 2) * k]), g = [(C[0] + H[0] + V[0]) / 3, (C[1] + H[1] + V[1]) / 3];
    d.poly([C, H, V], { fill: o.fill || FILL, w: 0.45 });
    d.rightAngle(C[0], C[1], deg(C, H), deg(C, V), Math.min(2.6, 0.3 * Math.min(o.p, o.q) * k));
    lab(d, C, H, o.L[0], g); lab(d, C, V, o.L[1], g); lab(d, H, V, o.L[2], g);
  };
  const orient = (r, tilt = 0.3) => ({ turn: r.pick([0, 90, 180, 270]), flip: r.chance(0.5), tilt: r.chance(tilt) });
  const altOf = (L) => `Right-angled triangle. The sides next to the right angle are ${L[0]} and ${L[1]}. The side opposite the right angle is ${L[2]}.`;
  /** one triangle; sometimes turned so that the longest side is level */
  const pic = (r, p, q, L, o = {}) => {
    const t = orient(r, o.tilt); if (t.tilt) t.turn = (t.flip ? -1 : 1) * ((Math.atan2(q, p) * 180) / Math.PI) + (r.chance(0.5) ? 180 : 0);
    return { w: o.w || 66, h: o.h || 42, alt: o.alt || altOf(L), draw: (d) => rt(d, Object.assign({ p, q, L }, t), 0, 0, o.w || 66, o.h || 42) };
  };
  const hypPic = (r, a, b, u, o) => pic(r, a, b, [`${n(a)} ${u}`, `${n(b)} ${u}`, 'x'], o);
  const legPic = (r, b, c, u, o) => pic(r, b, Math.sqrt(c * c - b * b), [`${n(b)} ${u}`, 'x', `${n(c)} ${u}`], o);
  const sq = (a, b, s = '+') => `${n(a)}^2 ${s} ${n(b)}^2`;
  const sqv = (a, b, s = '+') => `${n(a * a)} ${s} ${n(b * b)}`;

  /* ---------- 8.03.01 Finding the hypotenuse ---------- */
  const pair = (r, lo, hi) => { const a = r.int(lo, hi), b = r.int(lo, hi), c = Math.hypot(a, b); return a === b || Number.isInteger(c) || !clear(c) ? null : [a, b, c]; };
  play('8.03.01', {
    quick: {
      'which-side': (r) => {
        const [a, b] = triple(r, 5), S = r.shuffle(r.pick([['p', 'q', 'r'], ['a', 'b', 'c'], ['x', 'y', 'z'], ['k', 'm', 'n']]));
        return { q: 'Which side is the hypotenuse?', a: S[2], diagram: pic(r, a, b, S, { tilt: 0.5, alt: `Right-angled triangle. Sides ${S[0]} and ${S[1]} meet at the right angle. The other side is ${S[2]}.` }),
          x: [0, 1].map((i) => ['side-next-to-right-angle', S[i], `${S[i]} is next to the right angle. The hypotenuse is opposite the right angle.`]),
          why: `The hypotenuse is opposite the right angle. It is the longest side, ${S[2]}.` };
      },
      'hypotenuse': (r) => {
        const [a, b, c] = triple(r), u = U(r);
        return { q: 'Find the length x.', a: `${c} ${u}`, calc: hard(c), diagram: hypPic(r, a, b, u),
          x: [['added-the-sides', `${a + b} ${u}`, `This is ${a} + ${b}. Square the sides before you add them.`], ['forgot-square-root', `${c * c} ${u}`, `This is x^2. Square root it to find x.`]],
          why: `x^2 = ${sq(a, b)} = ${sqv(a, b)} = ${c * c}, so x = √${c * c} = ${c}.` };
      },
      'x-squared': (r) => {
        const t = pair(r, 3, 12), u = U(r); if (!t) return null; const [a, b] = t;
        return { q: 'What is x^2?', a: String(a * a + b * b), diagram: hypPic(r, a, b, u),
          x: [['doubled-instead-of-squared', String(2 * a + 2 * b), `This doubles the sides. ${a}^2 means ${a} × ${a}, which is ${a * a}.`], ['added-before-squaring', String((a + b) ** 2), `This is ${a + b}^2. Square each side first, then add.`]],
          why: `x^2 = ${sq(a, b)} = ${sqv(a, b)} = ${a * a + b * b}.` };
      },
      'which-calculation': (r) => {
        const t = pair(r, 3, 15), u = U(r); if (!t) return null; const [a, b] = t, B = Math.max(a, b), A = Math.min(a, b);
        return { q: 'Which calculation gives x?', a: `√(${sq(a, b)})`, diagram: hypPic(r, a, b, u),
          x: [['subtracted', `√(${sq(B, A, '−')})`, 'Subtracting finds a shorter side. x is the hypotenuse, so add.'], r.chance(0.5) ? ['forgot-square-root', sq(a, b), 'This gives x^2. It still needs a square root.'] : ['did-not-square', `√(${a} + ${b})`, 'Square each side before you add.']],
          why: `x is the hypotenuse, so x^2 = ${sq(a, b)}. Then square root.` };
      },
      'to-1-dp': (r) => {
        const t = pair(r, 4, 14), u = U(r); if (!t) return null; const [a, b, c] = t, w = Math.sqrt(Math.abs(a * a - b * b)); if (!clear(w)) return null;
        return { q: 'Find the length x to 1 decimal place.', a: `${d1(c)} ${u}`, calc: true, diagram: hypPic(r, a, b, u),
          x: [['added-the-sides', `${a + b}.0 ${u}`, `This is ${a} + ${b}. Square the sides before you add them.`], ['subtracted', `${d1(w)} ${u}`, `This subtracts the squares. The hypotenuse must be longer than ${Math.max(a, b)} ${u}.`]],
          why: `x^2 = ${sqv(a, b)} = ${a * a + b * b}, so x = √${a * a + b * b} = ${d1(c)} to 1 d.p.` };
      },
      'between-two-points': (r) => {
        const [a, b, c] = triple(r, 4), x = r.int(-3, 4), y = r.int(-3, 4);
        return { q: `A is the point (${n(x)}, ${n(y)}) and B is the point (${n(x + a)}, ${n(y + b)}).\nHow long is the line AB?`, a: `${c} units`, calc: hard(c),
          x: [['added-across-and-up', `${a + b} units`, `This is ${a} across + ${b} up. AB goes straight there, so it is shorter.`], ['forgot-square-root', `${c * c} units`, 'This is AB^2. Square root it to find AB.']],
          why: `Across ${a}, up ${b}. AB^2 = ${sq(a, b)} = ${c * c}, so AB = ${c}.` };
      },
      'is-it-right-angled': (r) => {
        const [a, b, c] = r.pick(TRIPLES.slice(1, 8)), k = r.int(4, 9), t = r.pick(TRIPLES.slice(1, 8)), e = r.sign(); if (t[2] === c) return null;
        const S = (v) => v.map((z) => `${z} cm`).join(', '), z = t[2] + e; if (z <= t[1]) return null;
        return { q: 'Which three sides make a right-angled triangle?', a: S([a, b, c]), calc: hard(c, z),
          x: [['went-up-in-ones', S([k, k + 1, k + 2]), `${sq(k, k + 1)} = ${k * k + (k + 1) ** 2}, but ${k + 2}^2 = ${(k + 2) ** 2}. They must be equal.`], ['close-but-not-equal', S([t[0], t[1], z]), `${sq(t[0], t[1])} = ${t[2] ** 2}, but ${z}^2 = ${z * z}. They must be equal.`]],
          why: `${sq(a, b)} = ${sqv(a, b)} = ${c * c}, and ${c}^2 = ${c * c}. They are equal.` };
      },
    },
    spot: {
      'added-before-squaring': (r) => {
        const [a, b, c] = triple(r), u = U(r), s = a + b;
        return { q: 'Find the length x.', calc: hard(s), diagram: hypPic(r, a, b, u), lines: [maybe(r, 'x is the hypotenuse'), [`x^2 = (${a} + ${b})^2`], `x^2 = ${s}^2 = ${s * s}`, `x = ${s} ${u}`], got: `${s} ${u}`, a: `${c} ${u}`,
          why: 'The sides were added first. Square each side, then add.', fix: [`x^2 = ${sq(a, b)}`, `x^2 = ${sqv(a, b)} = ${c * c}`, `x = √${c * c} = ${c} ${u}`] };
      },
      'doubled-not-squared': (r) => {
        const t = pair(r, 4, 12), u = U(r); if (!t) return null; const [a, b, c] = t, w = Math.sqrt(2 * (a + b)); if (!clear(w)) return null;
        return { q: 'Find the length x to 1 decimal place.', calc: true, diagram: hypPic(r, a, b, u), lines: [`x^2 = ${sq(a, b)}`, [`${a}^2 = ${2 * a} and ${b}^2 = ${2 * b}`], `x^2 = ${2 * a} + ${2 * b} = ${2 * a + 2 * b}`, `x = √${2 * a + 2 * b} = ${d1(w)} ${u}`], got: `${d1(w)} ${u}`, a: `${d1(c)} ${u}`,
          why: `The sides were doubled. ${a}^2 means ${a} × ${a}.`, fix: [`${a}^2 = ${a * a} and ${b}^2 = ${b * b}`, `x^2 = ${sqv(a, b)} = ${a * a + b * b}`, `x = √${a * a + b * b} = ${d1(c)} ${u}`] };
      },
      'forgot-square-root': (r) => {
        const [a, b, c] = triple(r), u = U(r), half = r.chance(0.5) && c * c % 2 === 0, g = half ? (c * c) / 2 : c * c;
        return { q: 'Find the length x.', calc: hard(c), diagram: hypPic(r, a, b, u), lines: [`x^2 = ${sq(a, b)}`, `x^2 = ${sqv(a, b)} = ${c * c}`, [half ? `x = ${c * c} ÷ 2 = ${g} ${u}` : `So x = ${g} ${u}`]], got: `${g} ${u}`, a: `${c} ${u}`,
          why: half ? 'The opposite of squaring is square rooting, not halving.' : `${c * c} is x^2, not x. Square root it to find x.`, fix: [`x = √${c * c} = ${c} ${u}`] };
      },
      'subtracted': (r) => {
        const t = pair(r, 4, 14), u = U(r); if (!t) return null; const [a, b, c] = t, B = Math.max(a, b), A = Math.min(a, b), v = B * B - A * A, w = Math.sqrt(v); if (Number.isInteger(w) || !clear(w)) return null;
        return { q: 'Find the length x to 1 decimal place.', calc: true, diagram: hypPic(r, a, b, u), lines: [maybe(r, 'x is opposite the right angle'), [`x^2 = ${sq(B, A, '−')}`], `x^2 = ${sqv(B, A, '−')} = ${v}`, `x = √${v} = ${d1(w)} ${u}`], got: `${d1(w)} ${u}`, a: `${d1(c)} ${u}`,
          why: `x is the hypotenuse, so add the squares. It must be longer than ${B} ${u}.`, fix: [`x^2 = ${sq(a, b)}`, `x^2 = ${sqv(a, b)} = ${a * a + b * b}`, `x = √${a * a + b * b} = ${d1(c)} ${u}`] };
      },
      'negative-coordinate': (r) => {
        const p = r.int(1, 4), q = r.int(p + 1, 9), a = p + q, w = q - p, y = r.int(1, 4), b = r.int(2, 12), c = Math.hypot(a, b), g = Math.hypot(w, b); if (!clear(c) || !clear(g) || Number.isInteger(c) || Number.isInteger(g)) return null;
        const bad = [`Across: ${q} − (−${p}) = ${w}`], ok = `Up: ${y + b} − ${y} = ${b}`;
        return { q: `A is (−${p}, ${y}) and B is (${q}, ${y + b}). Find the length AB to 1 decimal place.`, calc: true, lines: [...(r.chance(0.5) ? [bad, ok] : [ok, bad]), `AB^2 = ${sq(w, b)} = ${w * w + b * b}`, `AB = √${w * w + b * b} = ${d1(g)}`], got: d1(g), a: d1(c),
          why: `Subtracting a negative is adding: ${q} + ${p} = ${a}.`, fix: [`Across: ${q} − (−${p}) = ${a}`, `AB^2 = ${sq(a, b)} = ${a * a + b * b}`, `AB = √${a * a + b * b} = ${d1(c)}`] };
      },
      'close-is-not-equal': (r) => {
        const a = r.int(4, 9), b = r.int(a, 12), s = a * a + b * b, c = Math.round(Math.sqrt(s)), e = Math.abs(c * c - s); if (e === 0 || e > 4) return null;
        return { q: `A triangle has sides ${a} cm, ${b} cm and ${c} cm. Is it right-angled?`, lines: [`${sq(a, b)} = ${sqv(a, b)} = ${s}`, maybe(r, 'Compare this with the longest side squared'), `${c}^2 = ${c * c}`, [`${s} and ${c * c} are close, so it is right-angled`]], got: 'it is right-angled', a: 'it is not right-angled', form: true,
          why: 'The two numbers must be exactly equal, not just close.', fix: [`${s} is not equal to ${c * c}, so it is not right-angled`] };
      },
    },
  });

  /* ---------- 8.03.02 Finding a shorter side ---------- */
  const leg = (r, lo, hi) => { const c = r.int(lo, hi), b = r.int(3, c - 2), a = Math.sqrt(c * c - b * b), w = Math.hypot(b, c); return Number.isInteger(a) || Number.isInteger(w) || !clear(a) || !clear(w) ? null : { a, b, c, w }; };
  /** isosceles triangle, to scale */
  const iso = (s, b) => ({ w: 66, h: 46, alt: `Isosceles triangle with two sides of ${s} cm and a base of ${b} cm. The height h meets the base at a right angle.`, draw: (d) => {
    const h = Math.sqrt(s * s - (b * b) / 4), k = Math.min(38 / b, 34 / h), T = [33, 38 - h * k], A = [33 - (b * k) / 2, 38], B = [33 + (b * k) / 2, 38], M = [33, 38], g = [33, 30];
    d.poly([T, A, B], { fill: FILL, w: 0.45 }); d.line(...T, ...M, { dash: true }); d.rightAngle(33, 38, 0, 90, 2.3);
    lab(d, T, A, `${s} cm`, g); lab(d, T, B, `${s} cm`, g); lab(d, A, B, `${b} cm`, g); d.text('h', 35.2, 38 - Math.max(4.6, h * k * 0.26), { size: 8.5 });
  } });
  play('8.03.02', {
    quick: {
      'shorter-side': (r) => {
        const [b, a, c] = triple(r), u = U(r);
        return { q: 'Find the length x.', a: `${a} ${u}`, calc: hard(c), diagram: legPic(r, b, c, u),
          x: [r.chance(0.5) ? ['subtracted-the-sides', `${c - b} ${u}`, `This is ${c} − ${b}. Square the sides before you subtract.`] : ['halved-instead-of-square-root', `${n((a * a) / 2)} ${u}`, `This is ${a * a} ÷ 2. The opposite of squaring is square rooting, not halving.`], ['forgot-square-root', `${a * a} ${u}`, `This is x^2. Square root it to find x.`]],
          why: `x^2 = ${sq(c, b, '−')} = ${sqv(c, b, '−')} = ${a * a}, so x = √${a * a} = ${a}.` };
      },
      'which-equation': (r) => {
        const [b, , c] = triple(r), u = U(r);
        return { q: 'Which equation is right for this triangle?', a: `x^2 + ${b}^2 = ${c}^2`, diagram: legPic(r, b, c, u),
          x: [['treated-x-as-hypotenuse', `${b}^2 + ${c}^2 = x^2`, `This makes x the hypotenuse. ${c} ${u} is opposite the right angle.`], ['wrong-side-as-hypotenuse', `x^2 + ${c}^2 = ${b}^2`, `This makes ${b} ${u} the hypotenuse. ${c} ${u} is opposite the right angle.`]],
          why: `${c} ${u} is the hypotenuse, so ${c}^2 goes on its own.` };
      },
      'x-squared': (r) => {
        const t = leg(r, 6, 15), u = U(r); if (!t) return null; const { b, c } = t;
        return { q: 'What is x^2?', a: String(c * c - b * b), diagram: legPic(r, b, c, u),
          x: [r.chance(0.5) ? ['added', String(c * c + b * b), `This adds the squares. x is a shorter side, so subtract.`] : ['doubled-instead-of-squared', String(2 * c - 2 * b), `This doubles the sides. ${c}^2 means ${c} × ${c}, which is ${c * c}.`], ['subtracted-before-squaring', String((c - b) ** 2), `This is (${c} − ${b})^2. Square each side first, then subtract.`]],
          why: `x^2 = ${sq(c, b, '−')} = ${sqv(c, b, '−')} = ${c * c - b * b}.` };
      },
      'to-1-dp': (r) => {
        const t = leg(r, 7, 18), u = U(r); if (!t) return null; const { a, b, c, w } = t;
        return { q: 'Find the length x to 1 decimal place.', a: `${d1(a)} ${u}`, calc: true, diagram: legPic(r, b, c, u),
          x: [['added', `${d1(w)} ${u}`, `This is longer than the hypotenuse, which is not possible. Subtract the squares.`], r.chance(0.5) ? ['subtracted-the-sides', `${c - b}.0 ${u}`, `This is ${c} − ${b}. Square the sides before you subtract.`] : ['halved-instead-of-square-root', `${d1((c * c - b * b) / 2)} ${u}`, `This is ${c * c - b * b} ÷ 2. The opposite of squaring is square rooting, not halving.`]],
          why: `x^2 = ${sqv(c, b, '−')} = ${c * c - b * b}, so x = √${c * c - b * b} = ${d1(a)} to 1 d.p.` };
      },
      'isosceles-height': (r) => {
        const s = r.int(7, 16), h = r.int(3, s - 2), b = 2 * h; if (b === s) return null;
        return { q: 'Which equation gives the height h?', a: `h^2 + ${h}^2 = ${s}^2`, diagram: iso(s, b),
          x: [['used-the-whole-base', `h^2 + ${b}^2 = ${s}^2`, `The height cuts the base in half. The right-angled triangle has a base of ${h} cm.`], ['treated-h-as-hypotenuse', `${s}^2 + ${h}^2 = h^2`, `${s} cm is the hypotenuse, because it is opposite the right angle.`]],
          why: `The height cuts the base in half: ${b} ÷ 2 = ${h}. The hypotenuse is ${s} cm.` };
      },
    },
    spot: {
      'added-instead': (r) => {
        const t = leg(r, 7, 16), u = U(r); if (!t) return null; const { a, b, c, w } = t, s = c * c + b * b;
        return { q: 'Find the length x to 1 decimal place.', calc: true, diagram: legPic(r, b, c, u), lines: [`x^2 + ${b}^2 = ${c}^2`, maybe(r, `x^2 + ${b * b} = ${c * c}`), [`x^2 = ${c * c} + ${b * b} = ${s}`], `x = √${s} = ${d1(w)} ${u}`], got: `${d1(w)} ${u}`, a: `${d1(a)} ${u}`,
          why: `Subtract ${b * b} from both sides to find x^2. The answer must be shorter than ${c} ${u}.`, fix: [`x^2 = ${c * c} − ${b * b} = ${c * c - b * b}`, `x = √${c * c - b * b} = ${d1(a)} ${u}`] };
      },
      'wrong-hypotenuse': (r) => {
        const t = leg(r, 7, 16), u = U(r); if (!t) return null; const { a, b, c, w } = t, s = c * c + b * b;
        return { q: 'Find the length x to 1 decimal place.', calc: true, diagram: legPic(r, b, c, u), lines: [['x is the hypotenuse'], `x^2 = ${sq(b, c)}`, `x^2 = ${sqv(b, c)} = ${s}`, `x = √${s} = ${d1(w)} ${u}`], got: `${d1(w)} ${u}`, a: `${d1(a)} ${u}`,
          why: `The hypotenuse is opposite the right angle. Here it is ${c} ${u}.`, fix: [`${c} ${u} is the hypotenuse`, `x^2 = ${sq(c, b, '−')} = ${c * c - b * b}`, `x = √${c * c - b * b} = ${d1(a)} ${u}`] };
      },
      'subtracted-before-squaring': (r) => {
        const [b, a, c] = triple(r), u = U(r), e = c - b;
        return { q: 'Find the length x.', diagram: legPic(r, b, c, u), lines: [maybe(r, `The hypotenuse is ${c} ${u}`), [`x^2 = (${c} − ${b})^2`], `x^2 = ${e}^2 = ${e * e}`, `x = ${e} ${u}`], got: `${e} ${u}`, a: `${a} ${u}`,
          why: 'The sides were subtracted first. Square each side, then subtract.', fix: [`x^2 = ${sq(c, b, '−')}`, `x^2 = ${sqv(c, b, '−')} = ${a * a}`, `x = √${a * a} = ${a} ${u}`] };
      },
      'halved-not-square-rooted': (r) => {
        const [b, a, c] = triple(r), u = U(r), half = a % 2 === 0, g = half ? (a * a) / 2 : a * a;
        return { q: 'Find the length x.', calc: hard(c), diagram: legPic(r, b, c, u), lines: [`x^2 = ${sq(c, b, '−')}`, `x^2 = ${sqv(c, b, '−')} = ${a * a}`, [half ? `x = ${a * a} ÷ 2 = ${g} ${u}` : `So x = ${g} ${u}`]], got: `${g} ${u}`, a: `${a} ${u}`,
          why: half ? 'The opposite of squaring is square rooting, not halving.' : `${a * a} is x^2, not x. Square root it to find x.`, fix: [`x = √${a * a} = ${a} ${u}`] };
      },
      'used-the-whole-base': (r) => {
        const s = r.int(8, 16), e = r.int(3, 7), b = 2 * e, H = Math.sqrt(s * s - e * e), G = Math.sqrt(s * s - b * b); if (b >= s - 1 || Number.isInteger(H) || Number.isInteger(G) || !clear(H) || !clear(G)) return null;
        return { q: 'Find the height h of the isosceles triangle to 1 decimal place.', calc: true, diagram: iso(s, b), lines: [maybe(r, `The hypotenuse is ${s} cm`), [`The right-angled triangle has a base of ${b} cm`], `h^2 = ${sq(s, b, '−')} = ${s * s - b * b}`, `h = √${s * s - b * b} = ${d1(G)} cm`], got: `${d1(G)} cm`, a: `${d1(H)} cm`,
          why: `The height cuts the base in half, so use ${b} ÷ 2 = ${e}.`, fix: [`The right-angled triangle has a base of ${e} cm`, `h^2 = ${sq(s, e, '−')} = ${s * s - e * e}`, `h = √${s * s - e * e} = ${d1(H)} cm`] };
      },
    },
  });

  /* ---------- 8.03.03 Mixed Pythagoras problems ---------- */
  /** ABC (right angle at B) joined to ACD (right angle at C), to scale. s = CD */
  const joined = (p, q, s, L) => ({ w: 74, h: 58, alt: `Two right-angled triangles that share the side AC. Triangle ABC has its right angle at B, with AB ${L[0]} and BC ${L[1]}. Triangle ACD has its right angle at C, with AD ${L[2]}.`, draw: (d) => {
    const c = Math.hypot(q, p), P = [[0, p], [0, 0], [q, 0], [q + (p / c) * s, (q / c) * s]], xs = P.map((t) => t[0]), ys = P.map((t) => t[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), k = Math.min(48 / (x1 - x0), 44 / (y1 - y0));
    const [A, B, C, D] = P.map(([x, y]) => [37 + (x - (x0 + x1) / 2) * k, 29 - (y - (y0 + y1) / 2) * k]);
    d.poly([A, B, C], { fill: FILL, w: 0.45 }); d.poly([A, C, D], { fill: FILL2, w: 0.45 });
    d.rightAngle(...B, deg(B, A), deg(B, C), 2.3); d.rightAngle(...C, deg(C, A), deg(C, D), 2.3);
    const g1 = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3], g2 = [(A[0] + C[0] + D[0]) / 3, (A[1] + C[1] + D[1]) / 3], g = [(A[0] + B[0] + C[0] + D[0]) / 4, (A[1] + B[1] + C[1] + D[1]) / 4];
    lab(d, A, B, L[0], g1, 8); lab(d, B, C, L[1], g1, 8); lab(d, A, D, L[2], g2, 8);
    [[A, 'A'], [B, 'B'], [C, 'C'], [D, 'D']].forEach(([T, t]) => { const vx = T[0] - g[0], vy = T[1] - g[1], l = Math.hypot(vx, vy); if (t === 'C') d.text(t, T[0] + 2.8, T[1] + 2.2, { size: 8.5, bold: true }); else d.text(t, T[0] + (vx / l) * 3, T[1] + (vy / l) * 3, { size: 8.5, bold: true }); });
  } });
  const CHAIN = [[3, 4, 5, 12, 13], [6, 8, 10, 24, 26], [9, 12, 15, 20, 25], [9, 12, 15, 8, 17], [12, 16, 20, 15, 25], [12, 16, 20, 21, 29], [9, 12, 15, 36, 39], [12, 16, 20, 48, 52], [15, 20, 25, 60, 65]]; // AB, BC, AC, CD, AD
  const chain = (r) => { const [p, q, m, s, t] = r.pick(CHAIN); return r.chance(0.5) ? [p, q, m, s, t] : [q, p, m, s, t]; };
  const two2 = (p, q, s, t) => joined(p, q, s, [`${p} cm`, `${q} cm`, `${n(t)} cm`]);
  const given = (p, q, t) => `AB = ${p} cm, BC = ${q} cm and AD = ${n(t)} cm.`;
  /** whole-number AB, BC, AD with CD not a whole number */
  const rough = (r) => { const p = r.int(4, 9), q = r.int(4, 9), m2 = p * p + q * q, t = r.int(12, 18), s2 = t * t - m2; if (Math.abs(p - q) > 3 || s2 < 25 || s2 > 200) return null; return { p, q, m2, m: Math.sqrt(m2), t, s2, s: Math.sqrt(s2) }; };
  play('8.03.03', {
    quick: {
      'add-or-subtract': (r) => {
        const u = U(r), hyp = r.chance(0.5), v = hyp ? pair(r, 3, 12) : leg(r, 6, 15); if (!v) return null; const [B, A] = hyp ? [Math.max(v[0], v[1]), Math.min(v[0], v[1])] : [v.c, v.b];
        const P = `√(${sq(B, A)})`, M = `√(${sq(B, A, '−')})`;
        return { q: 'Which calculation gives x?', a: hyp ? P : M, diagram: hyp ? hypPic(r, B, A, u) : legPic(r, A, B, u),
          x: [hyp ? ['subtracted-for-hypotenuse', M, 'x is opposite the right angle, so it is the hypotenuse. Add the squares.'] : ['added-for-shorter-side', P, `x is next to the right angle, so it is a shorter side. Subtract the squares.`], ['forgot-square-root', sq(B, A, hyp ? '+' : '−'), 'This gives x^2. It still needs a square root.']],
          why: hyp ? 'x is the hypotenuse: square, add, square root.' : `The hypotenuse is ${B} ${u}, so x is a shorter side: square, subtract, square root.` };
      },
      'to-1-dp': (r) => {
        const u = U(r), hyp = r.chance(0.4), v = hyp ? pair(r, 4, 14) : leg(r, 7, 18); if (!v) return null; const [B, A] = hyp ? [Math.max(v[0], v[1]), Math.min(v[0], v[1])] : [v.c, v.b];
        const P = Math.sqrt(B * B + A * A), M = Math.sqrt(B * B - A * A), a = hyp ? P : M; if (!clear(M) || !clear(P) || Number.isInteger(M)) return null;
        return { q: 'Find the length x to 1 decimal place.', calc: true, a: `${d1(a)} ${u}`, diagram: hyp ? hypPic(r, B, A, u) : legPic(r, A, B, u),
          x: [hyp ? ['subtracted-for-hypotenuse', `${d1(M)} ${u}`, `This subtracts the squares. x is the hypotenuse, so it must be longer than ${B} ${u}.`] : ['added-for-shorter-side', `${d1(P)} ${u}`, `This adds the squares. x is a shorter side, so it must be shorter than ${B} ${u}.`], ['did-not-square', `${hyp ? A + B : B - A}.0 ${u}`, `This is ${B} ${hyp ? '+' : '−'} ${A}. Square the sides first.`]],
          why: `x^2 = ${sqv(B, A, hyp ? '+' : '−')} = ${hyp ? B * B + A * A : B * B - A * A}, so x = ${d1(a)} to 1 d.p.` };
      },
      'which-triangle': (r) => {
        const sub = r.chance(0.5), T = r.shuffle(TRIPLES.slice(0, 6)).slice(0, 3), o = { w: 44, h: 40, tilt: 0.25 };
        const name = (t, h) => (h ? `the triangle with ${t[0]} cm and ${t[1]} cm next to the right angle` : `the triangle with ${t[0]} cm next to the right angle and ${t[2]} cm opposite it`);
        const P = (t, h) => (h ? hypPic(r, t[0], t[1], 'cm', o) : legPic(r, t[0], t[2], 'cm', o));
        const note = (t) => (sub ? `Here x is opposite the right angle, so it is the hypotenuse. Add the squares.` : `Here the hypotenuse is ${t[2]} cm, so x is a shorter side. Subtract the squares.`), tag = sub ? 'chose-hypotenuse' : 'chose-shorter-side';
        return { q: `For which triangle do you **${sub ? 'subtract' : 'add'}** the squares to find x?`, a: name(T[0], !sub), pics: [P(T[0], !sub), P(T[1], sub), P(T[2], sub)],
          x: [[tag, name(T[1], sub), note(T[1])], [tag, name(T[2], sub), note(T[2])]],
          why: sub ? 'Subtract when x is a shorter side. In this triangle x is next to the right angle.' : 'Add when x is the hypotenuse. In this triangle x is opposite the right angle.' };
      },
      'hypotenuse-in-a-shape': (r) => {
        const t = rough(r); if (!t) return null; const { p, q, s, t: T } = t, first = r.chance(0.35);
        return { q: `Which side is the hypotenuse of triangle ${first ? 'ABC' : 'ACD'}?`, a: first ? 'AC' : 'AD', diagram: two2(p, q, s, T),
          x: first ? [['side-next-to-right-angle', 'AB', 'AB touches B, where the right angle is.'], ['side-next-to-right-angle-2', 'BC', 'BC touches B, where the right angle is.']]
            : [['used-shared-side', 'AC', 'AC is the hypotenuse of triangle ABC. In triangle ACD it touches the right angle at C.'], ['side-next-to-right-angle', 'CD', 'CD touches C, where the right angle is.']],
          why: `The right angle of triangle ${first ? 'ABC is at B' : 'ACD is at C'}. The hypotenuse is the side opposite it.` };
      },
      'two-steps': (r) => {
        const [p, q, m, s, t] = chain(r); if (t - m === s) return null;
        return { q: `${given(p, q, t)}\nFind CD.`, a: `${s} cm`, calc: t > 17, diagram: two2(p, q, s, t),
          x: [['stopped-too-early', `${m} cm`, `This is AC. Use it in triangle ACD to find CD.`], ['subtracted-the-sides', `${t - m} cm`, `This is ${t} − ${m}. Square the sides before you subtract.`]],
          why: `AC^2 = ${sqv(p, q)} = ${m * m}. AD is the hypotenuse of ACD, so CD^2 = ${t * t} − ${m * m} = ${s * s} and CD = ${s}.` };
      },
    },
    spot: {
      'wrong-decision': (r) => {
        const u = U(r), hyp = r.chance(0.5), v = hyp ? pair(r, 4, 14) : leg(r, 7, 16); if (!v) return null; const [B, A] = hyp ? [Math.max(v[0], v[1]), Math.min(v[0], v[1])] : [v.c, v.b];
        const s = B * B + A * A, e = B * B - A * A, P = Math.sqrt(s), M = Math.sqrt(e); if (!clear(P) || !clear(M) || Number.isInteger(M)) return null;
        const [g, gv, a, av, so, op, aop] = hyp ? [M, e, P, s, `${B} ${u} is the hypotenuse, so subtract`, '−', '+'] : [P, s, M, e, 'x is the hypotenuse, so add', '+', '−'];
        return { q: 'Find the length x to 1 decimal place.', calc: true, diagram: hyp ? hypPic(r, B, A, u) : legPic(r, A, B, u), lines: [[so], maybe(r, `x^2 = ${sq(B, A, op)}`), `x^2 = ${sqv(B, A, op)} = ${gv}`, `x = √${gv} = ${d1(g)} ${u}`], got: `${d1(g)} ${u}`, a: `${d1(a)} ${u}`,
          why: `The hypotenuse is opposite the right angle. Here it is ${hyp ? 'x' : `${B} ${u}`}.`, fix: [hyp ? 'x is the hypotenuse, so add' : `${B} ${u} is the hypotenuse, so subtract`, `x^2 = ${sqv(B, A, aop)} = ${av}`, `x = √${av} = ${d1(a)} ${u}`] };
      },
      'added-the-sides': (r) => {
        const [p, q, m, s, t] = chain(r), w = p + q, v = t * t - w * w, G = Math.sqrt(v); if (!(v > 0) || !clear(G)) return null;
        return { q: `${given(p, q, t)}\nFind CD.`, calc: true, diagram: two2(p, q, s, t), lines: [maybe(r, 'Find AC first'), [`AC = ${p} + ${q} = ${w} cm`], `CD^2 = ${sq(t, w, '−')} = ${v}`, `CD = √${v} = ${show(G, 'cm')}`], got: show(G, 'cm'), a: `${s} cm`,
          why: `AC is the hypotenuse of ABC, so use AC^2 = ${sq(p, q)}.`, fix: [`AC^2 = ${sqv(p, q)} = ${m * m}, so AC = ${m} cm`, `CD^2 = ${sq(t, m, '−')} = ${s * s}`, `CD = √${s * s} = ${s} cm`] };
      },
      'added-in-second-triangle': (r) => {
        const t = rough(r); if (!t) return null; const { p, q, m2, t: T, s2, s } = t, v = T * T + m2, G = Math.sqrt(v); if (!clear(G) || !clear(s) || Number.isInteger(s) || Number.isInteger(G)) return null;
        return { q: `${given(p, q, T)}\nFind CD to 1 decimal place.`, calc: true, diagram: two2(p, q, s, T), lines: [`AC^2 = ${sq(p, q)} = ${m2}`, [`CD^2 = ${T}^2 + ${m2}`], `CD^2 = ${T * T} + ${m2} = ${v}`, `CD = √${v} = ${d1(G)} cm`], got: `${d1(G)} cm`, a: `${d1(s)} cm`,
          why: `AD is the hypotenuse of triangle ACD, so CD is a shorter side. Subtract.`, fix: [`CD^2 = ${T}^2 − ${m2}`, `CD^2 = ${T * T} − ${m2} = ${s2}`, `CD = √${s2} = ${d1(s)} cm`] };
      },
      'forgot-last-square-root': (r) => {
        const [p, q, m, s, t] = chain(r);
        return { q: `${given(p, q, t)}\nFind CD.`, calc: t > 17, diagram: two2(p, q, s, t), lines: [`AC^2 = ${sqv(p, q)} = ${m * m}`, maybe(r, 'AD is the hypotenuse of ACD'), `CD^2 = ${t * t} − ${m * m} = ${s * s}`, [`So CD = ${s * s} cm`]], got: `${s * s} cm`, a: `${s} cm`,
          why: `${s * s} is CD^2. Square root it to find CD.`, fix: [`CD = √${s * s} = ${s} cm`] };
      },
      'rounded-too-soon': (r) => {
        const t = rough(r); if (!t) return null; const { p, q, m2, m, t: T, s2, s } = t, R = Math.round(m), v = T * T - R * R, G = Math.sqrt(v); if (Number.isInteger(m) || Number.isInteger(s) || !clear(s) || !clear(G) || Math.abs(m - R) < 0.2 || Number.isInteger(G)) return null;
        return { q: `${given(p, q, T)}\nFind CD to 1 decimal place.`, calc: true, diagram: two2(p, q, s, T), lines: [`AC^2 = ${sqv(p, q)} = ${m2}`, [`AC = √${m2} = ${R} cm`], `CD^2 = ${sq(T, R, '−')} = ${v}`, `CD = √${v} = ${d1(G)} cm`], got: `${d1(G)} cm`, a: `${d1(s)} cm`,
          why: `√${m2} is not exactly ${R}. Do not round until the end: keep AC^2 = ${m2}.`, fix: [`CD^2 = ${T}^2 − ${m2} = ${s2}`, `CD = √${s2} = ${d1(s)} cm`] };
      },
    },
  });

  /* ---------- 8.03.04 Pythagoras word problems ---------- */
  const LADDER = [[3, 4, 5], [6, 8, 10], [5, 12, 13]].map(([a, b, c]) => [a / 2, b / 2, c / 2]).concat([[3, 4, 5], [1.4, 4.8, 5], [2, 4.8, 5.2]]); // foot, height, ladder
  const FIELD = [[60, 80, 100], [50, 120, 130], [80, 150, 170], [30, 40, 50], [90, 120, 150], [70, 240, 250], [40, 30, 50], [45, 60, 75], [40, 96, 104], [48, 64, 80], [27, 36, 45], [32, 60, 68], [54, 72, 90], [30, 72, 78]];
  const SHIP = [[9, 12, 15], [12, 9, 15], [8, 6, 10], [5, 12, 13], [24, 7, 25], [15, 8, 17], [16, 12, 20], [20, 15, 25], [20, 21, 29], [10, 24, 26]];
  const KITE = [[30, 40, 50], [18, 24, 30], [24, 32, 40], [16, 30, 34], [15, 36, 39], [21, 28, 35], [20, 48, 52], [27, 36, 45], [36, 27, 45]];
  const legStory = (r) => {
    if (r.chance(0.5)) { const [b, a, c] = r.pick(LADDER); return { b, a, c, u: 'm', q: `A ladder ${n(c)} m long leans against a vertical wall. The foot of the ladder is ${n(b)} m from the wall.`, ask: 'How high up the wall does it reach?', word: 'ladder', x: 'the height' }; }
    const [b, a, c] = r.pick(KITE); return { b, a, c, u: 'm', q: `A kite string is ${c} m long and pulled straight. The kite is directly above a point ${b} m from the person holding the string.`, ask: 'How high is the kite above the hand?', word: 'string', x: 'the height' };
  };
  const hypStory = (r) => {
    if (r.chance(0.5)) { const [a, b, c] = r.pick(SHIP); return { a, b, c, u: 'km', q: `A ship sails ${a} km due North and then ${b} km due East.`, ask: 'How far is it from its starting point?' }; }
    const [a, b, c] = r.pick(FIELD); return { a, b, c, u: 'm', q: `A rectangular field is ${Math.max(a, b)} m long and ${Math.min(a, b)} m wide. A straight path joins two opposite corners.`, ask: 'How long is the path?' };
  };
  const SHEET = [[1.2, 90, 150], [1.5, 80, 170], [1.2, 50, 130], [1.6, 120, 200], [2.4, 100, 260], [2.4, 70, 250], [1.2, 160, 200], [1.5, 200, 250], [2.1, 200, 290], [1.2, 35, 125], [2.4, 180, 300], [1.8, 75, 195], [1.4, 48, 148], [1.6, 78, 178], [1.8, 135, 225], [2.1, 72, 222]];
  const HYPS = [
    (r) => { const s = legStory(r); return s.word === 'ladder' ? { q: s.q, a: 'the ladder', x: ['the wall', 'the ground'], why: 'The wall and the ground meet at a right angle. The ladder is opposite it.' } : { q: s.q, a: 'the string', x: ['the height of the kite', 'the distance along the ground'], why: 'The height and the ground meet at a right angle. The string is opposite it.' }; },
    (r) => { const s = hypStory(r); return s.u === 'km' ? { q: s.q, a: 'the distance from the start', x: ['the distance sailed North', 'the distance sailed East'], why: 'North and East are at right angles. The distance from the start is opposite the right angle.' } : { q: s.q, a: 'the path', x: ['the length of the field', 'the width of the field'], why: 'The length and the width meet at a right angle. The path is opposite it.' }; },
  ];
  play('8.03.04', {
    quick: {
      'find-the-hypotenuse': (r) => {
        const s = r.pick(HYPS)(r);
        return { q: `${s.q}\nIn a sketch of the right-angled triangle, what is the hypotenuse?`, a: s.a, x: s.x.map((t, i) => ['side-next-to-right-angle-' + (i + 1), t, `This side is next to the right angle. The hypotenuse is opposite the right angle.`]), why: s.why };
      },
      'which-sketch': (r) => {
        const s = legStory(r), { a, b, c, u } = s, fl = r.chance(0.5), L = (v) => `${big(v)} ${u}`;
        const P = (p, q, T) => ({ w: 46, h: 46, alt: altOf(T), draw: (d) => rt(d, { p, q, L: T, turn: 0, flip: fl }, 0, 0, 46, 46) });
        return { q: `${s.q}\nWhich sketch shows this?\nThe sketches are not to scale.`, a: `${L(b)} along the bottom, x up, ${L(c)} sloping`, pics: [P(b, a, [L(b), 'x', L(c)]), P(b, a, [L(b), L(c), 'x']), P(b, a, [L(c), 'x', L(b)])],
          x: [['length-on-upright', `${L(b)} along the bottom, ${L(c)} up, x sloping`, `The ${s.word} is ${L(c)} long and it slopes. It is the hypotenuse.`], ['swapped-lengths', `${L(c)} along the bottom, x up, ${L(b)} sloping`, `The two lengths have been swapped. The ${s.word} is ${L(c)} long.`]],
          why: `The ${s.word} is the sloping side, ${L(c)}. ${L(b)} is along the ground, and x is ${s.x}.` };
      },
      'height-problem': (r) => {
        const s = legStory(r), { a, b, c, u } = s; if (a * 10 % 5 && b !== 1.4 && b !== 2) return null; if (F.round(c - b, 4) === a) return null;
        return { q: `${s.q}\n${s.ask}`, a: `${n(a)} ${u}`, calc: hard(a, b, c),
          x: [r.chance(0.55) ? ['subtracted-the-lengths', `${n(F.round(c - b, 4))} ${u}`, `This is ${n(c)} − ${n(b)}. Square the lengths before you subtract.`] : ['added-the-squares', `${d1(Math.hypot(c, b))} ${u}`, `This adds the squares. The ${s.word} is the hypotenuse, so the height must be less than ${n(c)} ${u}. Subtract.`], ['forgot-square-root', `${n(F.round(a * a, 4))} ${u}`, 'This is the height squared. Square root it.']],
          why: `The ${s.word} is the hypotenuse. ${sq(c, b, '−')} = ${n(F.round(a * a, 4))}, and √${n(F.round(a * a, 4))} = ${n(a)}.` };
      },
      'distance-problem': (r) => {
        const s = hypStory(r), { a, b, c, u } = s, w = Math.sqrt(Math.abs(b * b - a * a)); if (!clear(w)) return null;
        return { q: `${s.q}\n${s.ask}`, a: `${c} ${u}`, calc: hard(a, b, c),
          x: [['added-the-lengths', `${a + b} ${u}`, `This is ${a} + ${b}, the distance along both sides. Going straight is shorter.`], u === 'km' && r.chance(0.6) ? ['forgot-square-root', `${c * c} ${u}`, 'This is the distance squared. Square root it.'] : ['subtracted', `${Number.isInteger(w) ? w : d1(w)} ${u}`, `This subtracts the squares. The distance is the hypotenuse, so add.`]],
          why: `The two lengths meet at a right angle. ${sq(a, b)} = ${big(c * c)}, and √${big(c * c)} = ${c}.` };
      },
      'how-much-shorter': (r) => {
        const [a, b, c] = r.pick(FIELD), N = r.name();
        return { q: `A park is a rectangle, ${b} m by ${a} m. ${N} walks straight across it from one corner to the opposite corner.\nHow much shorter is this than walking along two edges?`, a: `${a + b - c} m`, calc: hard(a, b, c),
          x: [['gave-the-diagonal', `${c} m`, `This is the length of the diagonal. Take it away from ${a} + ${b}.`], ['gave-the-edges', `${a + b} m`, 'This is the distance along two edges. Now find the diagonal and subtract.']],
          why: `The diagonal is √(${sq(a, b)}) = ${c} m. The edges are ${a} + ${b} = ${a + b} m. ${a + b} − ${c} = ${a + b - c}.` };
      },
      'same-units-first': (r) => {
        const [m, h] = r.pick(SHEET), W = Math.round(m * 100);
        return { q: `A sheet of wood is ${n(m)} m long and ${h} cm wide.\nWhich calculation gives its diagonal in cm?`, a: `√(${sq(W, h)})`,
          x: [['mixed-units', `√(${sq(m, h)})`, `This mixes m and cm. Change ${n(m)} m to cm first.`], ['wrong-conversion', `√(${sq(W / 10, h)})`, `1 m is 100 cm, so ${n(m)} m is ${W} cm, not ${W / 10} cm.`]],
          why: `${n(m)} m is ${W} cm. The diagonal is the hypotenuse, so add the squares and square root.` };
      },
    },
    spot: {
      'length-on-wrong-side': (r) => {
        const L = r.int(4, 9), b = r.int(1, 3), a = Math.sqrt(L * L - b * b), g = Math.hypot(L, b); if (Number.isInteger(a) || !clear(a) || !clear(g) || L - b < 3) return null;
        return { q: `A ladder ${L} m long leans against a vertical wall. Its foot is ${b} m from the wall. How high does it reach, to 1 decimal place?`, calc: true, lines: [maybe(r, 'The wall and the ground meet at a right angle'), ['The height h is the hypotenuse'], `h^2 = ${sq(L, b)} = ${L * L + b * b}`, `h = √${L * L + b * b} = ${d1(g)} m`], got: `${d1(g)} m`, a: `${d1(a)} m`,
          why: `The ladder is the hypotenuse. The ladder cannot reach higher than its own length, ${L} m.`, fix: ['The ladder is the hypotenuse', `h^2 = ${sq(L, b, '−')} = ${L * L - b * b}`, `h = √${L * L - b * b} = ${d1(a)} m`] };
      },
      'added-the-lengths': (r) => {
        const s = hypStory(r), { a, b, c, u } = s;
        return { q: `${s.q}\n${s.ask}`, lines: [u === 'km' ? 'North and East are at right angles' : maybe(r, 'The path joins opposite corners'), [`Distance = ${a} + ${b}`], `Answer: ${a + b} ${u}`], got: `${a + b} ${u}`, a: `${c} ${u}`,
          why: `This is the distance along both sides. The straight line is the hypotenuse, so use Pythagoras.`, fix: [`d^2 = ${sq(a, b)} = ${big(c * c)}`, `d = √${big(c * c)} = ${c} ${u}`] };
      },
      'wrong-units': (r) => {
        const [m, h, c] = r.pick(SHEET), W = Math.round(m * 100), w = W / 10, v = w * w + h * h, g = Math.sqrt(v); if (!clear(g)) return null;
        return { q: `A sheet of wood is ${n(m)} m long and ${h} cm wide. Find its diagonal in cm.`, calc: true, lines: [maybe(r, 'Change both lengths to cm'), [`${n(m)} m is ${w} cm`], `d^2 = ${sq(w, h)} = ${big(v)}`, `d = √${big(v)} = ${show(g, 'cm')}`], got: show(g, 'cm'), a: `${c} cm`,
          why: `There are 100 cm in 1 m, so ${n(m)} m is ${W} cm.`, fix: [`${n(m)} m is ${W} cm`, `d^2 = ${sq(W, h)} = ${big(c * c)}`, `d = √${big(c * c)} = ${c} cm`] };
      },
      'answered-wrong-question': (r) => {
        const [a, b, c] = r.pick(FIELD);
        return { q: `A park is a rectangle, ${b} m by ${a} m. How much shorter is the diagonal than walking along two edges?`, calc: hard(a, b, c), lines: [`Edges: ${b} + ${a} = ${a + b} m`, `d^2 = ${sq(b, a)} = ${big(c * c)}`, maybe(r, `d = √${big(c * c)} = ${c} m`), [`The diagonal is ${c} m shorter`]], got: `${c} m shorter`, a: `${a + b - c} m shorter`,
          why: `${c} m is the length of the diagonal. Take it away from ${a + b} m to find how much shorter it is.`, fix: [`${a + b} − ${c} = ${a + b - c}`, `The diagonal is ${a + b - c} m shorter`] };
      },
      'subtracted-the-lengths': (r) => {
        const s = legStory(r), { a, b, c, u } = s, e = F.round(c - b, 4); if (e === a) return null;
        return { q: `${s.q}\n${s.ask}`, lines: [maybe(r, `The ${s.word} is the hypotenuse`), [`Height = ${n(c)} − ${n(b)}`], `Answer: ${n(e)} ${u}`], got: `${n(e)} ${u}`, a: `${n(a)} ${u}`,
          why: 'The lengths were subtracted without squaring them. Use Pythagoras.', fix: [`h^2 = ${sq(c, b, '−')} = ${n(F.round(a * a, 4))}`, `h = √${n(F.round(a * a, 4))} = ${n(a)} ${u}`] };
      },
    },
  });

  /* ---------- 8.03.05 Pythagoras and similar triangles ---------- */
  /** P and Q side by side, both to scale (Q is drawn smaller than its real size when it is much bigger) */
  const similar = (r, a, b, LP, LQ) => {
    const o = orient(r, 0), o2 = r.chance(0.5) ? o : orient(r, 0), T = (t) => (t === 90 || t === 270 ? [b, a] : [a, b]);
    const [w1, h1] = T(o.turn), k = Math.min(16 / w1, 17 / h1), [w2, h2] = T(o2.turn), K = Math.min(26 / w2, 30 / h2, 2.4 * k);
    return { w: 88, h: 46, alt: `Two similar right-angled triangles. In P, the sides next to the right angle are ${LP[0]} and ${LP[1]}${LP[2] ? `, and the side opposite the right angle is ${LP[2]}` : ''}. In Q, the matching sides are ${LQ[0] || 'not given'} and ${LQ[1] || 'not given'}, and the side opposite the right angle is ${LQ[2] || 'not given'}.`,
      draw: (d) => {
        rt(d, { p: a, q: b, L: LP, turn: o.turn, flip: o.flip, k }, 0, 0, 38, 40); rt(d, { p: a, q: b, L: LQ, turn: o2.turn, flip: o2.flip, k: K, fill: FILL2 }, 40, 0, 48, 40);
        d.text('P', 19, 43.5, { size: 9, bold: true }); d.text('Q', 64, 43.5, { size: 9, bold: true });
      } };
  };
  const NOT = '\nNot drawn accurately.';
  const sim = (r) => { const [a, b, c] = triple(r, 5), k = r.int(2, 5); return { a, b, c, k, A: k * a, B: k * b, C: k * c }; };
  const cm = (v) => `${n(v)} cm`;
  play('8.03.05', {
    quick: {
      'scale-factor': (r) => {
        const { a, b, c, k, C } = sim(r), m = r.shuffle([a, b]).find((v) => Number.isInteger((10 * C) / v)); if (!m) return null;
        return { q: `P and Q are similar. What is the scale factor from P to Q?${NOT}`, a: String(k), calc: hard(c), diagram: similar(r, a, b, [cm(a), cm(b), ''], ['', '', cm(C)]),
          x: r.shuffle([['matched-wrong-sides', n(C / m), `This is ${C} ÷ ${m}. ${C} cm is a hypotenuse, so divide it by the hypotenuse of P.`], ['subtracted', String(C - c), `This is ${C} − ${c}. A scale factor multiplies, so divide.`], ['divided-wrong-way', `{1|${k}}`, `This is ${c} ÷ ${C}. Q is bigger than P, so the scale factor from P to Q is more than 1.`]]).slice(0, 2),
          why: `The hypotenuse of P is √(${sq(a, b)}) = ${c}. Scale factor = ${C} ÷ ${c} = ${k}.` };
      },
      'missing-side': (r) => {
        const { a, b, c, k, A, B, C } = sim(r), D = C - c; if (a + D === B) return null;
        return { q: `P and Q are similar. Find x.${NOT}`, a: cm(A), calc: hard(c), diagram: similar(r, a, b, [cm(a), cm(b), ''], ['x', '', cm(C)]),
          x: [['added-instead-of-multiplying', cm(a + D), `This adds ${D} to ${a}. Similar triangles are made by multiplying.`], ['matched-wrong-side', cm(B), `This is ${b} × ${k}. x matches the ${a} cm side.`]],
          why: `The hypotenuse of P is ${c} cm, so the scale factor is ${C} ÷ ${c} = ${k}. x = ${a} × ${k} = ${A}.` };
      },
      'hypotenuse-of-q': (r) => {
        const { a, b, c, k, A, C } = sim(r), D = A - a;
        return { q: `P and Q are similar. Find the hypotenuse x of Q.${NOT}`, a: cm(C), calc: hard(c), diagram: similar(r, a, b, [cm(a), cm(b), ''], [cm(A), '', 'x']),
          x: [r.chance(0.5) ? ['added-instead-of-multiplying', cm(c + D), `This adds ${D} to ${c}. Similar triangles are made by multiplying.`] : ['added-the-sides', cm((a + b) * k), `This uses ${a} + ${b} = ${a + b} for the hypotenuse of P. Use Pythagoras: √(${sq(a, b)}) = ${c}.`], ['stopped-at-p', cm(c), `This is the hypotenuse of P. Multiply it by the scale factor.`]],
          why: `The hypotenuse of P is √(${sq(a, b)}) = ${c}. The scale factor is ${A} ÷ ${a} = ${k}. x = ${c} × ${k} = ${C}.` };
      },
      'which-calculation': (r) => {
        const { a, b, c, k, C } = sim(r);
        return { q: `P and Q are similar, and the hypotenuse of P is ${c} cm.\nWhich calculation gives x?${NOT}`, a: `${a} × ${k}`, diagram: similar(r, a, b, [cm(a), cm(b), cm(c)], ['x', '', cm(C)]),
          x: [['pythagoras-across-two-triangles', `√(${sq(C, a, '−')})`, `${C} cm is in Q but ${a} cm is in P. Use Pythagoras inside one triangle only.`], ['added-instead-of-multiplying', `${a} + ${C - c}`, 'Similar triangles are made by multiplying, not by adding.']],
          why: `Scale factor = ${C} ÷ ${c} = ${k}. x matches the ${a} cm side, so multiply ${a} by ${k}.` };
      },
      'matching-side': (r) => {
        const [a, b, c] = triple(r, 5), S = r.shuffle(['r', 's', 't']), i = r.int(0, 2), L = [a, b, c], near = L[i] === c ? 'opposite the right angle' : L[i] === Math.min(a, b) ? 'the shortest side' : 'the longer of the two sides next to the right angle';
        const w = [0, 1, 2].filter((j) => j !== i), what = (j) => (j === 2 ? 'is the hypotenuse of Q, opposite the right angle' : L[j] === Math.min(a, b) ? 'is the shortest side of Q' : 'is the middle length in Q');
        return { q: `P and Q are similar. Which side of Q matches the ${L[i]} cm side of P?${NOT}`, a: S[i], diagram: similar(r, a, b, [cm(a), cm(b), cm(c)], S),
          x: w.map((j, z) => ['matched-wrong-side-' + (z + 1), S[j], `${S[j]} ${what(j)}. It matches the ${L[j]} cm side.`]),
          why: `In P, the ${L[i]} cm side is ${near}. In Q that is ${S[i]}.` };
      },
    },
    spot: {
      'wrong-scale-factor': (r) => {
        const { a, b, c, k, A, C } = sim(r), f = C / b; if (!Number.isInteger(10 * f) || a > b) return null; const g = F.round(a * f, 2); // a < b, so the pupil's x is still shorter than the hypotenuse of Q
        return { q: `P and Q are similar. Find x.${NOT}`, diagram: similar(r, a, b, [cm(a), cm(b), ''], ['x', '', cm(C)]), lines: [[`Scale factor = ${C} ÷ ${b} = ${n(f)}`], `x matches the ${a} cm side`, `x = ${a} × ${n(f)} = ${n(g)} cm`], got: cm(g), a: cm(A),
          why: `${C} cm is the hypotenuse of Q. Divide it by the hypotenuse of P, not by ${b}.`, fix: [`Hypotenuse of P = √(${sq(a, b)}) = ${c} cm`, `Scale factor = ${C} ÷ ${c} = ${k}`, `x = ${a} × ${k} = ${A} cm`] };
      },
      'added-the-difference': (r) => {
        const { a, b, c, k, A, C } = sim(r), D = C - c;
        return { q: `P and Q are similar. Find x.${NOT}`, calc: hard(c), diagram: similar(r, a, b, [cm(a), cm(b), ''], ['x', '', cm(C)]), lines: [`Hypotenuse of P = √(${sq(a, b)}) = ${c} cm`, maybe(r, `${C} − ${c} = ${D}`), [`So each side of Q is ${D} cm longer than in P`], `x = ${a} + ${D} = ${a + D} cm`], got: cm(a + D), a: cm(A),
          why: 'The sides of similar triangles are multiplied by the same number. They do not go up by the same amount.', fix: [`Scale factor = ${C} ÷ ${c} = ${k}`, `x = ${a} × ${k} = ${A} cm`] };
      },
      'pythagoras-across-both': (r) => {
        const { a, b, c, k, A, C } = sim(r), v = C * C - a * a, g = Math.sqrt(v); if (Number.isInteger(g) || !clear(g)) return null;
        return { q: `P and Q are similar. Find x.${NOT}`, calc: true, diagram: similar(r, a, b, [cm(a), cm(b), ''], ['x', '', cm(C)]), lines: [[`x^2 + ${a}^2 = ${C}^2`], `x^2 = ${C * C} − ${a * a} = ${v}`, `x = √${v} = ${d1(g)} cm`], got: cm(+d1(g)).replace(/^(\d+) cm$/, '$1.0 cm'), a: cm(A),
          why: `${a} cm is in P but ${C} cm is in Q. Use Pythagoras inside one triangle only.`, fix: [`In P: √(${sq(a, b)}) = ${c} cm`, `Scale factor = ${C} ÷ ${c} = ${k}`, `x = ${a} × ${k} = ${A} cm`] };
      },
      'divided-wrong-way': (r) => {
        const { a, b, c, k, A, C } = sim(r); if (a % k) return null;
        return { q: `P and Q are similar. Find x.${NOT}`, calc: hard(c), diagram: similar(r, a, b, [cm(a), cm(b), ''], ['x', '', cm(C)]), lines: [`Hypotenuse of P = √(${sq(a, b)}) = ${c} cm`, [`Scale factor from P to Q = ${c} ÷ ${C} = {1|${k}}`], `x = ${a} × {1|${k}} = ${a / k} cm`], got: cm(a / k), a: cm(A),
          why: `Q is bigger than P, so the scale factor from P to Q is more than 1. Divide the Q side by the P side.`, fix: [`Scale factor from P to Q = ${C} ÷ ${c} = ${k}`, `x = ${a} × ${k} = ${A} cm`] };
      },
      'added-the-scale-factor': (r) => {
        const { a, b, c, k, A, C } = sim(r); if (a + k === A) return null;
        return { q: `P and Q are similar. Find x.${NOT}`, calc: hard(c), diagram: similar(r, a, b, [cm(a), cm(b), ''], ['x', '', cm(C)]), lines: [`Hypotenuse of P = √(${sq(a, b)}) = ${c} cm`, `Scale factor = ${C} ÷ ${c} = ${k}`, [`x = ${a} + ${k} = ${a + k} cm`]], got: cm(a + k), a: cm(A),
          why: 'The scale factor was added. Multiply by a scale factor.', fix: [`x = ${a} × ${k} = ${A} cm`] };
      },
      'matched-wrong-side': (r) => {
        const { a, b, c, k, A, B, C } = sim(r);
        return { q: `P and Q are similar. Find x.${NOT}`, diagram: similar(r, a, b, [cm(a), cm(b), cm(c)], ['x', '', cm(C)]), lines: [maybe(r, `${c} cm and ${C} cm are the hypotenuses`), `Scale factor = ${C} ÷ ${c} = ${k}`, [`x matches the ${b} cm side`], `x = ${b} × ${k} = ${B} cm`], got: cm(B), a: cm(A),
          why: `x is the ${a < b ? 'shortest side' : 'longer of the two sides next to the right angle'} of Q, so it matches the ${a} cm side of P.`, fix: [`x matches the ${a} cm side`, `x = ${a} × ${k} = ${A} cm`] };
      },
    },
  });
})();
