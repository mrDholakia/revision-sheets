/* Unstuck. Copyright (c) 2026 Mr Dholakia. All rights reserved. See LICENSE. */
/* Practice papers, 13+ scholarship Paper 1: slots A05 to A08. */
(function () {
  const RS = window.RS, F = RS.fmt, { SHADE } = RS.PK, M = F.MINUS, ex = F.expr, n = F.n;
  /** try random choices until one passes */
  const until = (make) => { for (let i = 0; i < 50000; i++) { const v = make(); if (v) return v; } throw new Error('no version found'); };
  const lin = (a, b, v = 'x') => ex([[a, v], [b, '']]);
  const quad = (a, b, c, v = 'x') => ex([[a, v + '^2'], [b, v], [c, '']]);
  /** k lots of (a + b): no 1 in front of the bracket */
  const lots = (k, inside) => (k === 1 ? '' : k === -1 ? M : n(k)) + '(' + inside + ')';
  /** (x − 3)(x + 5) from the solutions 3 and −5 */
  const pair = (p, q, v = 'x') => `(${lin(1, -p, v)})(${lin(1, -q, v)})`;
  const near = (v, w) => Math.abs(v - w) < 1e-9;
  const must = (ok, what) => { if (!ok) throw new Error('wrong answer in ' + what); };
  const gcds = (...l) => l.reduce((a, b) => F.gcd(a, b), 0);
  /** letters multiplied together, in alphabetical order */
  const abc = (...l) => l.sort().join('');
  const FT = 'Follow through from the earlier answer.', TOP = ['7.16.05', '7.12.06'], QUAD = ['7.12.04'];

  /* ---------- A05 Equations with fractions (6) ---------- */
  RS.paperQ('A05', 'three-fractions-and-quadratic', (r) => {
    const A = until(() => {
      const [m, k, p] = r.pick([[2, 3, 6], [3, 4, 6], [2, 5, 10], [2, 3, 4], [3, 4, 12], [3, 2, 6], [4, 3, 6], [4, 3, 2], [5, 2, 10], [3, 5, 15]]), L = F.lcm(F.lcm(m, k), p), a = r.int(2, 5), c = r.int(1, 4), e = r.int(1, 3), b = r.nz(-9, 9), d = r.nz(-7, 7), f = r.nz(-9, 9), x = r.nz(-6, 9);
      if (gcds(a, b, m) > 1 || gcds(c, d, k) > 1 || gcds(e, f, p) > 1 || Math.abs(x) < 2) return null;
      const u = L / m, v = L / k, w = L / p, l = [u * a - v * c, u * b - v * d], q = [w * e, w * f], X = l[0] - q[0];
      return l[0] !== 0 && Math.abs(X) >= 2 && Math.abs(X) <= 15 && l[0] * x + l[1] === q[0] * x + q[1] && { m, k, p, L, a, b, c, d, e, f, x, u, v, w, l, q, X };
    });
    must(near((A.a * A.x + A.b) / A.m - (A.c * A.x + A.d) / A.k, (A.e * A.x + A.f) / A.p), 'A05 1a');
    const up = A.X > 0, tail = up ? `${n(A.X)}x = ${n(A.q[1] - A.l[1])}` : `${n(A.l[1] - A.q[1])} = ${n(-A.X)}x`;
    const B = until(() => { // a/x ± b/(x + c) = d
      const a = r.int(2, 12), b = r.nz(-12, 12), c = r.nz(-6, 6), d = r.int(1, 3); if (Math.abs(b) < 2 || gcds(a, b, d) > 1) return null;
      const q = [d, d * c - a - b, -a * c], g = gcds(...q), [, P, Q] = q.map((v) => v / g); if (g !== d || P === 0) return null;
      const s = Math.sqrt(P * P - 4 * Q); if (!Number.isInteger(s) || s === 0) return null;
      const x1 = (-P + s) / 2, x2 = (-P - s) / 2; return ![x1, x2].some((v) => v === 0 || v === -c || Math.abs(v) > 12) && ![x1, x2].includes(A.x) && { a, b, c, d, P, Q, x1, x2 };
    });
    for (const x of [B.x1, B.x2]) must(near(B.a / x + B.b / (x + B.c), B.d), 'A05 1b');
    const g = lin(1, B.c), minus = B.b < 0;
    return { q: 'Solve these equations.', parts: [
      { t: TOP, s: ['S.02.04'], solo: true, q: `{${lin(A.a, A.b)}|${A.m}} ${M} {${lin(A.c, A.d)}|${A.k}} = {${lin(A.e, A.f)}|${A.p}}`, marks: 3, space: 38, a: `x = ${n(A.x)}`, w: [['M1', `× ${A.L}:  ${lots(A.u, lin(A.a, A.b))} ${M} ${lots(A.v, lin(A.c, A.d))} = ${A.w === 1 ? lin(A.e, A.f) : lots(A.w, lin(A.e, A.f))}`], ['M1', `${ex([[A.u * A.a, 'x'], [A.u * A.b, ''], [-A.v * A.c, 'x'], [-A.v * A.d, '']])} = ${lin(...A.q)}`], ['', `${lin(...A.l)} = ${lin(...A.q)}`], ['A1', `${tail}, so x = ${n(A.x)}`]], note: `The minus sign changes both signs in the second bracket. Give the second M1 for expanding all the brackets correctly.` },
      { t: TOP, s: ['S.02.05', 'S.03.01'], solo: true, q: `{${B.a}|x} ${minus ? M : '+'} {${Math.abs(B.b)}|${g}} = ${B.d}`, marks: 3, space: 42, a: `x = ${n(B.x1)} or x = ${n(B.x2)}`, w: [['M1', `× x(${g}):  ${B.a}(${g}) ${minus ? M : '+'} ${Math.abs(B.b)}x = ${B.d === 1 ? '' : B.d}x(${g})`], ['', `${ex([[B.a, 'x'], [B.a * B.c, ''], [B.b, 'x']])} = ${ex([[B.d, 'x^2'], [B.d * B.c, 'x']])}`], ['M1', `${quad(1, B.P, B.Q)} = 0`], ['', `${pair(B.x1, B.x2)} = 0`], ['A1', `x = ${n(B.x1)} or x = ${n(B.x2)}`]], note: `Both solutions are needed for the A mark. Accept any correct quadratic equal to 0 for the second M1.` },
    ] };
  });

  RS.paperQ('A05', 'false-solution', (r) => {
    const A = until(() => { // a/x ± b/(mx) ± c/(kx) = e
      const [m, k] = r.pick([[2, 3], [3, 2], [2, 4], [2, 5], [3, 4], [4, 3], [5, 2], [3, 6]]), a = r.int(1, 7), b = r.int(1, 9), c = r.int(1, 9) * r.sign(), e = r.int(2, 6), L = F.lcm(m, k), N = a * L + b * L / m + c * L / k, g = F.gcd(N, e * L), t = N / g, d = e * L / g;
      return F.gcd(b, m) === 1 && F.gcd(c, k) === 1 && N > 0 && d <= 4 && t <= 9 && t !== d && { m, k, a, b, c, e, L, N, t, d };
    }), X = A.t / A.d, cm = A.c < 0;
    must(near(A.a / X + A.b / (A.m * X) + A.c / (A.k * X), A.e), 'A05 2a');
    const B = until(() => { // x/(x − p) + k/(x + q) = N/((x − p)(x + q)): p is always the false answer
      const p = r.int(1, 6), q = r.nz(-5, 6), k = r.nz(-9, 9), N = p * (p + q), s = -(p + q + k);
      return p + q > 0 && Math.abs(k) > 1 && q + k !== 0 && s !== 0 && s !== p && s !== -q && Math.abs(s) <= 12 && N <= 45 && N > 1 && { p, q, k, N, s };
    }), { p, q, k, N, s } = B, lo = lin(1, -p), hi = lin(1, q), km = k < 0;
    must(near(s / (s - p) + k / (s + q), N / ((s - p) * (s + q))) && p * (p + q) + k * 0 === N, 'A05 2b');
    return { parts: [
      { t: TOP, s: ['S.02.05'], solo: true, q: `Solve  {${A.a}|x} + {${A.b}|${A.m}x} ${cm ? M : '+'} {${Math.abs(A.c)}|${A.k}x} = ${A.e}`, marks: 2, a: `x = ${F.frac(A.t, A.d)}`, w: [['M1', `× ${A.L}x:  ${A.a * A.L} + ${A.b * A.L / A.m} ${cm ? M : '+'} ${Math.abs(A.c) * A.L / A.k} = ${A.e * A.L}x`], ['A1', `${A.N} = ${A.e * A.L}x, so x = ${F.frac(A.t, A.d)}`]], note: A.d === 1 ? undefined : 'Accept an equal fraction, mixed number or exact decimal.' },
      { t: TOP, s: ['S.02.05', 'S.03.01'], solo: true, q: `Solve  {x|${lo}} ${km ? M : '+'} {${Math.abs(k)}|${hi}} = {${N}|(${lo})(${hi})}\nOne of the values you find is not a solution. Explain why.`, marks: 4, space: 56, a: `x = ${n(s)}`, w: [['M1', `× (${lo})(${hi}):  x(${hi}) ${km ? M : '+'} ${Math.abs(k)}(${lo}) = ${N}`], ['M1', `${quad(1, q + k, -k * p - N)} = 0, so ${pair(p, s)} = 0`], ['A1', `x = ${p} or x = ${n(s)}. The only solution is x = ${n(s)}`], ['B1', `x = ${p} makes the denominator ${lo} equal to 0, and we cannot divide by 0`]], note: `For the B mark the pupil must say that a denominator is 0. “It does not work” is not enough. Give the A mark only if x = ${p} is rejected.` },
    ] };
  });

  RS.paperQ('A05', 'changing-a-fraction', (r) => {
    const A = until(() => { const v = r.int(2, 12), d = r.int(2, 11), k = r.int(2, 9), g = F.gcd(v + k, d), p = (v + k) / g, q = (v + k + d) / g; return g > 1 && q <= 9 && F.gcd(v, d) === 1 && { v, d, k, p, q }; });
    const { v, d, k, p, q } = A; must((v + k) * q === (v + d + k) * p, 'A05 3a');
    const B = until(() => { // (m + u)/(m + c + w) = T × m/(m + c)
      const m = r.int(2, 9), c = r.int(2, 12), u = r.int(2, 20), w = r.int(1, 15), T = r.pick([2, 2, 3]);
      return c !== d && u !== w && F.gcd(m, c) === 1 && u * c % m === 0 && (m + u) * (m + c) === T * m * (m + c + w) && (T - 1) * m * m + (T * (c + w) - c - u) * m - u * c === 0 && T * (c + w) - c - u !== 0 && m + u < m + c + w && !(m === v) && F.gcd(T - 1, u * c / m) === 1 && (T - 1) * u * c <= 300 && Math.abs(T * (c + w) - c - u) <= 40 && { m, c, u, w, T };
    });
    const { m, c, u, w, T } = B, a = T - 1, b = T * (c + w) - c - u, z = u * c / m, word = T === 2 ? 'twice' : 'three times';
    must(a * m * m + b * m - u * c === 0 && b === z - a * m, 'A05 3b');
    const other = F.frac(-z, a);
    return { parts: [
      { t: ['7.12.07', '7.03.09'], s: ['S.02.05'], solo: true, q: `A fraction has numerator n. Its denominator is ${d} more than its numerator.\nWhen ${k} is added to both the numerator and the denominator, the new fraction is equal to {${p}|${q}}. Work out the original fraction.`, marks: 2, a: `{${v}|${v + d}}`, w: [['M1', `{n + ${k}|n + ${d + k}} = {${p}|${q}}, so ${q}(n + ${k}) = ${p === 1 ? '' : p}${p === 1 ? `n + ${d + k}` : `(n + ${d + k})`}`], ['A1', `${q - p}n = ${p * (d + k) - q * k}, so n = ${v} and the fraction is {${v}|${v + d}}`.replace(/^1n = (\d+), so n = \d+ and/, 'n = $1 and')]], note: 'Trying fractions can earn both marks if the correct fraction is found and checked.' },
      { t: ['7.12.07', '7.03.09'], s: T === 3 ? ['S.02.05', 'S.03.03', 'S.01.05'] : ['S.02.05', 'S.03.03'], solo: true, q: `A different fraction has numerator m, where m is a positive whole number. Its denominator is ${c} more than its numerator.\nWhen ${u} is added to the numerator and ${w} is added to the denominator, the value of the fraction becomes ${word} what it was.\nBy writing and solving an equation in m, work out the original fraction. You must show your algebra.`, marks: 4, space: 54, a: `{${m}|${m + c}}`, w: [['M1', `{m + ${u}|m + ${c + w}} = {${T}m|m + ${c}}`], ['M1', `(m + ${u})(m + ${c}) = ${T}m(m + ${c + w})`], ['', `m^2 + ${u + c}m + ${u * c} = ${T}m^2 + ${T * (c + w)}m`], ['M1', `${quad(a, b, -u * c, 'm')} = 0, so (m ${M} ${m})(${lin(a, z, 'm')}) = 0`], ['A1', `m = ${m} or m = ${other}. m is positive, so the fraction is {${m}|${m + c}}`]], note: `Give the last M1 for factorising their quadratic correctly. The correct fraction found by trials, with a check but no equation, earns 2 marks. A correct equation, then m found by trials and checked, earns 3 marks (M1 and 2).` },
    ] };
  });

  /* ---------- A06 Changing the subject (4) ---------- */
  const SUB = ['8.02.01'];
  RS.paperQ('A06', 'root-then-twice', (r) => {
    const [y, x, p, t] = r.pick([['y', 'x', 'p', 't'], ['v', 'h', 'y', 'x'], ['T', 'w', 'c', 'a'], ['k', 'm', 'v', 'u']]), inside = r.chance(0.5);
    const { a, b, c } = until(() => { const a = r.int(2, 7), b = r.nz(-9, 9), c = r.int(2, 6); return (inside ? gcds(a, b, c) : F.gcd(a, b)) === 1 && { a, b, c }; }), k = inside ? c : c * c, neg = b < 0;
    const form = inside ? `${y} = {√|${lin(a, b, x)}|${c}}` : `${y} = {√(${lin(a, b, x)})|${c}}`, ans = `{${ex([[k, y + '^2'], [-b, '']])}|${a}}`;
    const { e, f, g, h } = until(() => { const e = r.int(2, 7), f = r.nz(-9, 9), g = r.int(1, 4), h = r.nz(-9, 9); return F.gcd(e, f) === 1 && F.gcd(g, h) === 1 && e !== g && e * h - f * g !== 0 && { e, f, g, h }; });
    // p = (et + f)/(gt + h), so t(gp − e) = f − hp
    const back = f < 0 && h > 0, top = h > 0 ? ex([[f, ''], [-h, p]]) : ex([[-h, p], [f, '']]), bot = ex([[g, p], [-e, '']]), flip = `{${ex([[h, p], [-f, '']])}|${ex([[e, ''], [-g, p]])}}`;
    for (const T of [2.53, 7.31, 11.17]) { const P = (e * T + f) / (g * T + h); must(near((f - h * P) / (g * P - e), T), 'A06 1b'); const Z = 20 + T, Y = inside ? Math.sqrt((a * Z + b) / c) : Math.sqrt(a * Z + b) / c; must(near((k * Y * Y - b) / a, Z), 'A06 1a'); }
    return { parts: [
      { t: SUB, s: ['S.02.06'], solo: true, q: `Make ${x} the subject of  ${form}`, marks: 2, space: 30, a: `${x} = ${ans}`, w: inside ? [['M1', `${y}^2 = {${lin(a, b, x)}|${c}}`], ['', `${c}${y}^2 = ${lin(a, b, x)}`], ['A1', `${a}${x} = ${ex([[c, y + '^2'], [-b, '']])}, so ${x} = ${ans}`]] : [['M1', `${c}${y} = √(${lin(a, b, x)})`], ['', `${k}${y}^2 = ${lin(a, b, x)}`], ['A1', `${a}${x} = ${ex([[k, y + '^2'], [-b, '']])}, so ${x} = ${ans}`]], note: inside ? `Give M1 for squaring both sides correctly.` : `Give M1 for ${c}${y} = √(${lin(a, b, x)}) or for ${y}^2 = {${lin(a, b, x)}|${k}}. ${c}${y}^2 in place of ${k}${y}^2 loses the A mark.` },
      { t: SUB, s: ['S.02.07'], solo: true, q: `Make ${t} the subject of  ${p} = {${lin(e, f, t)}|${lin(g, h, t)}}`, marks: 2, space: 36, a: `${t} = ${back ? flip : `{${top}|${bot}}`}`, w: [['', `${p}(${lin(g, h, t)}) = ${lin(e, f, t)}`], ['', `${ex([[g, abc(p, t)], [h, p]])} = ${lin(e, f, t)}`], ...(back ? [['M1', `${ex([[h, p], [-f, '']])} = ${ex([[e, t], [-g, abc(p, t)]])}`], ['A1', `${ex([[h, p], [-f, '']])} = ${t}(${ex([[e, ''], [-g, p]])}), so ${t} = ${flip}`]] : [['M1', `${ex([[g, abc(p, t)], [-e, t]])} = ${top}`], ['A1', `${t}(${bot}) = ${top}, so ${t} = {${top}|${bot}}`]])], note: `Accept ${t} = ${back ? `{${top}|${bot}}` : flip}. The M mark is for expanding and getting both terms in ${t} on one side.` },
    ] };
  });

  RS.paperQ('A06', 'three-reciprocals', (r) => {
    const [P, Q, R] = r.pick([['p', 'q', 'r'], ['u', 'v', 'f'], ['x', 'y', 'z'], ['a', 'b', 'c']]);
    const v = until(() => { // a/P ± 1/Q = b/R
      const a = r.int(1, 5), b = r.int(1, 4), sg = r.sign(), q = r.int(2, 15), t = r.int(2, 15), D = b * q - sg * t, p = a * q * t / D;
      return a + b > 2 && F.gcd(a, b) === 1 && D > 1 && Number.isInteger(p) && p <= 30 && p > 1 && a * q * t <= 300 && new Set([p, q, t]).size === 3 && { a, b, sg, q, t, D, p };
    });
    const { a, b, sg, q, t, D, p } = v, op = sg > 0 ? '+' : M, inv = sg > 0 ? M : '+', bq = F.term(b, Q), ans = `{${F.term(a, abc(Q, R))}|${bq} ${inv} ${R}}`;
    must(near(a / p + sg / q, b / t), 'A06 2');
    return { q: `Here is a formula:  {${a}|${P}} ${op} {1|${Q}} = {${b}|${R}}`, parts: [
      { t: SUB, s: ['S.02.06', 'S.02.03'], solo: true, q: `Make ${P} the subject of the formula. Give your answer as a single fraction.`, marks: 3, space: 42, a: `${P} = ${ans}`, w: [['M1', `{${a}|${P}} = {${b}|${R}} ${inv} {1|${Q}}`], ['M1', `{${a}|${P}} = {${bq} ${inv} ${R}|${abc(Q, R)}}`], ['A1', `${P} = ${ans}`]], note: `Multiplying every term by ${abc(P, Q, R)} first is also correct: M1 for ${F.term(a, abc(Q, R))} ${op} ${abc(P, R)} = ${F.term(b, abc(P, Q))}, M1 for ${P}(${bq} ${inv} ${R}) = ${F.term(a, abc(Q, R))}. ${sg > 0 ? `Accept an equal form, such as ${P} = {${M}${F.term(a, abc(Q, R))}|${R} ${M} ${bq}}. ` : ''}Turning each fraction upside down separately scores 0.` },
      { t: ['7.12.05'], solo: true, needs: [0], q: `Work out ${P} when ${Q} = ${q} and ${R} = ${t}`, marks: 1, space: 18, a: `${P} = ${p}`, w: [['B1', `${P} = {${a === 1 ? '' : a + ' × '}${q} × ${t}|${b === 1 ? '' : b + ' × '}${q} ${inv} ${t}} = {${a * q * t}|${D}} = ${p}`]], note: FT + ' Putting the numbers into the first formula is also correct.' },
    ] };
  });

  RS.paperQ('A06', 'semicircle-shape', (r) => {
    const x = r.pick(['x', 'w', 'd']), { m, k, sg } = until(() => { const m = r.int(1, 4), k = r.int(1, 2), sg = r.sign(); return !(sg < 0 && k === 2 && m === 1) && { m, k, sg }; });
    const op = sg > 0 ? '+' : M, den = k === 2 ? 4 : 8, X2 = x + '^2', area = `${F.term(m, X2)} ${op} {π${X2}|${den}}`, ans = `{√|${den}A|${den * m} ${op} π}`;
    const S = m === 1 ? 26 : m === 4 ? 17 : 21, L = S * m, R = S / 2, x0 = 12 + (sg > 0 ? R : 0), y0 = 3, W = x0 + L + (sg > 0 && k === 2 ? R : 0) + 4;
    const half = (cx, s) => Array.from({ length: 41 }, (_, i) => { const t = Math.PI * i / 40; return [cx + s * R * Math.sin(t), y0 + R - R * Math.cos(t)]; }); // from the top corner to the bottom corner
    const right = k === 2 ? half(x0 + L, sg) : [[x0 + L, y0], [x0 + L, y0 + S]], left = half(x0, -sg).reverse(), P = [...right, ...left];
    const dash = { w: 0.3, dash: [1.2, 1] }, dia = { w: W, h: S + 9, draw(d) {
      d.poly(P, { fill: SHADE, w: 0.45 }); d.line(x0, y0, x0, y0 + S, dash); if (k === 2) d.line(x0 + L, y0, x0 + L, y0 + S, dash);
      if (sg > 0) d.text(x, x0 + 3, y0 + R, { size: 10 }); else d.text(x, x0 - 3, y0 + R, { size: 10 });
      d.text(F.term(m, x), x0 + L / 2, y0 + S + 3.5, { size: 10 });
    } };
    for (const v of [2, 3.7]) { const A = m * v * v + sg * k * Math.PI * (v / 2) ** 2 / 2; must(near(Math.sqrt(den * A / (den * m + sg * Math.PI)), v), 'A06 3'); }
    const base = m === 1 ? `a square with sides of length ${x}` : `a rectangle ${F.term(m, x)} long and ${x} wide`, semi = k === 1 ? 'one semicircle' : 'two equal semicircles';
    const story = sg > 0 ? `The shaded shape is made from ${base}, with ${semi} joined on. The diameter of ${k === 1 ? 'the' : 'each'} semicircle is ${x}.` : `The shaded shape is made from ${base}, with ${semi} cut out. The diameter of ${k === 1 ? 'the' : 'each'} semicircle is ${x}.`;
    return { q: story, diagram: dia, side: W < 62, parts: [
      { t: ['8.02.01'], s: ['S.12.01'], solo: true, q: `Write a formula for the shaded area, A, in terms of ${x} and π. Write each term as simply as possible.`, marks: 2, space: 26, a: `A = ${area}`, w: [['M1', k === 1 ? `Semicircle:  {1|2} × π × ({${x}|2})^2 = {π${X2}|8}` : `Two semicircles make one circle:  π × ({${x}|2})^2 = {π${X2}|4}`], ['A1', `A = ${area}`]], note: `Accept A = {${X2}(${den * m} ${op} π)|${den}}. Accept {1|${den}}π${X2} or ${1 / den}π${X2} for the circle term. Using ${x} as the radius scores 0 here, but follow through in part (b).` },
      { t: SUB, s: ['S.02.07', 'S.02.06'], solo: true, needs: [0], q: `Make ${x} the subject of your formula in part (a), so that ${x} appears only once.`, marks: 2, space: 34, a: `${x} = ${ans}`, w: [['', `${den}A = ${ex([[den * m, X2]])} ${op} π${X2}`], ['M1', `${den}A = ${X2}(${den * m} ${op} π)`], ['A1', `${X2} = {${den}A|${den * m} ${op} π}, so ${x} = ${ans}`]], note: `Accept any equal form, such as √(A ÷ (${m} ${op} {π|${den}})). ${x} is a length, so ± is not needed. ` + FT },
    ] };
  });

  /* ---------- A07 Simultaneous equations (5) ---------- */
  /** elimination in the agreed layout. e1, e2: [a, b, c] for ax + by = c, solution [x, y] as text. Returns [[multiplied lines], add or subtract line] */
  const eliminate = (e1, e2, [X, Y], show, names = ['(1)', '(2)']) => {
    const ly = F.lcm(e1[1], e2[1]), lx = F.lcm(e1[0], e2[0]), j = ly <= lx ? 1 : 0, L = Math.min(lx, ly), eq = (e) => `${ex([[e[0], X], [e[1], Y]])} = ${n(e[2])}`;
    const k = [L / Math.abs(e1[j]), L / Math.abs(e2[j])], big = [e1, e2].map((e, i) => e.map((v) => v * k[i])), add = Math.sign(e1[j]) !== Math.sign(e2[j]), lab = names.slice(), lines = [];
    let next = +names[1][1] + 1; big.forEach((e, i) => { if (k[i] > 1) { lab[i] = `(${next++})`; lines.push(`${names[i]} × ${k[i]}:  ${eq(e)}  ${lab[i]}`); } });
    let d = big[0].map((v, i) => (add ? v + big[1][i] : v - big[1][i])), order = lab; if (d[1 - j] < 0) { d = d.map((v) => -v); if (!add) order = [lab[1], lab[0]]; else return { lines, last: `${lab[0]} + ${lab[1]}:  ${eq(d.map((v) => -v))}, so ${[X, Y][1 - j]} = ${show[1 - j]}`, first: 1 - j }; }
    return { lines, last: `${order[0]} ${add ? '+' : M} ${order[1]}:  ${d[1 - j] === 1 ? '' : eq(d) + ', so '}${[X, Y][1 - j]} = ${show[1 - j]}`, first: 1 - j };
  };
  /** both coefficients need a multiplier */
  const hard = (a, b) => a % b !== 0 && b % a !== 0;
  const det = (a, b) => a[0] * b[1] - a[1] * b[0];

  RS.paperQ('A07', 'fractions-and-decimals', (r) => {
    const v = until(() => {
      const [m, k] = r.pick([[2, 3], [3, 2], [3, 4], [4, 3], [2, 5], [5, 2], [3, 5], [4, 5], [4, 6], [6, 4]]), a = r.int(1, 3), b = r.int(1, 3), s1 = r.sign(), p = r.int(2, 9), q = r.int(2, 9), s2 = r.sign(), x = r.nz(-9, 12), y = r.nz(-9, 12), L = F.lcm(m, k);
      if (F.gcd(a, m) > 1 || F.gcd(b, k) > 1 || F.gcd(p, q) > 1 || x === y || Math.abs(x) < 2 || Math.abs(y) < 2 || (a === 1 && b === 1 && r.chance(0.6))) return null;
      const c = a * x / m + s1 * b * y / k, A = [a * L / m, s1 * b * L / k, c * L], B = [p, s2 * q, p * x + s2 * q * y];
      return Number.isInteger(c) && c !== 0 && B[2] !== 0 && Math.abs(B[2]) <= 99 && B[2] % 10 !== 0 && gcds(...A.slice(0, 2)) === 1 && hard(A[0], B[0]) && hard(A[1], B[1]) && Math.min(F.lcm(A[0], B[0]), F.lcm(A[1], B[1])) <= 30 && det(A, B) !== 0 && Math.abs(det(A, B)) <= 25 && Math.abs(A[2]) <= 90 && { m, k, a, b, s1, p, q, s2, x, y, L, c, A, B };
    });
    const { m, k, a, b, s1, p, q, s2, x, y, L, c, A, B } = v, eq = (e) => `${ex([[e[0], 'x'], [e[1], 'y']])} = ${n(e[2])}`;
    must(near(a * x / m + s1 * b * y / k, c) && near((p * x + s2 * q * y) / 10, B[2] / 10), 'A07 1');
    const W = eliminate(A, B, ['x', 'y'], [n(x), n(y)]), rest = W.first === 0 ? `y = ${n(y)}` : `x = ${n(x)}`;
    const e1 = `{${F.term(a, 'x')}|${m}} ${s1 > 0 ? '+' : M} {${F.term(b, 'y')}|${k}} = ${n(c)}`, e2 = `0.${p}x ${s2 > 0 ? '+' : M} 0.${q}y = ${n(B[2] / 10)}`;
    return { q: `Here is a pair of simultaneous equations.\n${e1}\n${e2}`, parts: [
      { t: ['7.16.05'], s: ['S.04.01'], solo: true, q: `Show that the first equation can be written as  ${eq(A)}`, marks: 1, space: 16, line: false, a: `${eq(A)}, shown`, w: [['B1', `Multiply every term by ${L}:  ${L} × {${F.term(a, 'x')}|${m}} ${s1 > 0 ? '+' : M} ${L} × {${F.term(b, 'y')}|${k}} = ${L} × ${F.b(c)}, so ${eq(A)}`]], note: `The multiplication by ${L} must be seen, on both sides.` },
      { t: ['8.04.01'], s: ['S.04.01'], solo: true, needs: [0], q: 'Solve the simultaneous equations.', marks: 4, space: 52, lines: ['x =', 'y ='], a: `x = ${n(x)}, y = ${n(y)}`, w: [['', `${eq(A)}  (1)`], ['B1', `Second equation × 10:  ${eq(B)}  (2)`], ...W.lines.map((l, i) => [i ? '' : 'M1', l]), ['M1', W.last], ['A1', `Put this into (1):  ${rest}`]], note: 'Clearing the other letter, or substitution, is also a correct method. Both values are needed for the A mark.' },
    ] };
  });

  RS.paperQ('A07', 'reciprocals', (r) => {
    const v = until(() => { // p = 1/u, q a whole number, or the other way round
      const swap = r.chance(0.5), u = r.pick([2, 3, 4]) * r.sign(), w = r.pick([2, 3, 4, 5]) * r.sign(), a1 = Math.abs(u) * r.int(1, 4), a2 = Math.abs(u) * r.int(1, 4), b1 = r.int(2, 7) * r.sign(), b2 = r.int(2, 7) * r.sign(), s = r.nz(-6, 6);
      const e = [a1, b1, a1 / u + b1 * w], f = [a2, b2, a2 / u + b2 * w]; if (u < 0 && w < 0) return null;
      if (a1 === a2 || Math.abs(b1) === Math.abs(b2) || !hard(b1, b2) || (a1 % a2 === 0 || a2 % a1 === 0) || gcds(...e) > 1 || gcds(...f) > 1 || det(e, f) === 0 || Math.abs(det(e, f)) > 40 || !e[2] || !f[2] || Math.abs(e[2]) > 40 || Math.abs(f[2]) > 40) return null;
      const t = ([a, b, c]) => (swap ? [b, a, c] : [a, b, c]); if (swap && (b1 < 0 || b2 < 0)) return null; if (u + 0 === s) return null;
      return { e: t(e), f: t(f), p: swap ? [w, 1] : [1, u], q: swap ? [1, u] : [w, 1], s };
    });
    const { e, f, p, q, s } = v, val = ([a, b]) => a / b, P = F.frac(...p), Q = F.frac(...q), xs = p[1] / p[0], X = F.frac(p[1] - s * p[0], p[0]), Y = F.frac(q[1], q[0]), eq = (g) => `${ex([[g[0], 'p'], [g[1], 'q']])} = ${n(g[2])}`;
    for (const g of [e, f]) must(near(g[0] * val(p) + g[1] * val(q), g[2]) && near(g[0] / ((p[1] - s * p[0]) / p[0] + s) + g[1] / (q[1] / q[0]), g[2]), 'A07 2');
    const W = eliminate(e, f, ['p', 'q'], [P, Q]), rec = (g) => `{${g[0]}|${lin(1, s)}} ${g[1] > 0 ? '+' : M} {${Math.abs(g[1])}|y} = ${n(g[2])}`;
    return { parts: [
      { t: ['8.04.01'], q: `Solve the simultaneous equations\n${eq(e)}\n${eq(f)}`, marks: 3, space: 42, lines: ['p =', 'q ='], a: `p = ${P}, q = ${Q}`, w: [['', `${eq(e)}  (1)  and  ${eq(f)}  (2)`], ...W.lines.map((l, i) => [i ? '' : 'M1', l]), ['M1', W.last], ['A1', `Put this into (1):  ${W.first === 0 ? `q = ${Q}` : `p = ${P}`}`]], note: 'Clearing the other letter is also a correct method. Both values are needed for the A mark.' },
      { t: ['8.04.01'], s: ['S.04.02'], solo: true, needs: [0], q: `Use your answer to part (a) to solve\n${rec(e)}\n${rec(f)}`, marks: 2, space: 34, lines: ['x =', 'y ='], a: `x = ${X}, y = ${Y}`, w: [['M1', `These are the same equations with p = {1|${lin(1, s)}} and q = {1|y}`], ['', `${lin(1, s)} = ${F.frac(p[1], p[0])} and y = ${Y}`], ['A1', `x = ${F.frac(p[1], p[0])} ${s > 0 ? M : '+'} ${Math.abs(s)} = ${X}, y = ${Y}`]], note: `Both values are needed for the A mark. ${FT}` },
    ] };
  });

  RS.paperQ('A07', 'moving-between-two', (r) => {
    const PART = { 2: 'Half', 3: 'One third', 4: 'One quarter', 5: 'One fifth' };
    const [place, A, B, thing, of, are] = r.pick([['There are x books on the top shelf and y books on the bottom shelf.', 'the top shelf', 'the bottom shelf', 'books', 'on', 'novels'], ['There are x beads in a blue jar and y beads in a white jar.', 'the blue jar', 'the white jar', 'beads', 'in', 'wooden'], ['There are x tennis balls in a large basket and y tennis balls in a small basket.', 'the large basket', 'the small basket', 'tennis balls', 'in', 'new']]);
    const v = until(() => { const [m, k] = r.pick([[2, 3], [3, 2], [3, 4], [4, 3], [5, 2], [2, 5], [5, 3], [4, 5], [3, 5]]), x = m * r.int(4, 24), y = k * r.int(4, 20), g = r.int(2, 9), t = r.int(2, 4); return x > y && x <= 72 && y <= 48 && y - g >= 6 && x + g === t * (y - g) && { m, k, x, y, g, t, T: x / m + y / k }; });
    const { m, k, x, y, g, t, T } = v, times = { 2: 'twice', 3: 'three times', 4: 'four times' }[t], G = g * (t + 1), L = F.lcm(m, k), a = L / m, b = L / k, D = a * t + b;
    must(near(x / m + y / k, T) && x === t * y - G && a * t * y - a * G + b * y === L * T && D > 0, 'A07 3');
    const sides = are === 'novels' ? 'novels' : `${are} ${thing}`;
    return { q: `${place}\n${PART[m]} of the ${thing} ${of} ${A} and ${PART[k].toLowerCase()} of the ${thing} ${of} ${B} are ${are}. There are ${T} ${sides} altogether.\nIf ${g} ${thing} were moved from ${B} to ${A}, there would be ${times} as many ${thing} ${of} ${A} as ${of} ${B}.`, parts: [
      { t: ['8.04.03'], s: ['S.04.01'], solo: true, q: 'Write two equations in x and y.', marks: 2, space: 0, lines: ['1:', '2:'], a: `{x|${m}} + {y|${k}} = ${T}  and  x + ${g} = ${t}(y ${M} ${g})`, w: [['B1', `{x|${m}} + {y|${k}} = ${T}`], ['B1', `x + ${g} = ${t}(y ${M} ${g})`]], note: `Accept equal forms, such as ${lin(a, 0)} + ${F.term(b, 'y')} = ${L * T}. x + ${g} = ${t}y is wrong, because ${B} loses ${g}.` },
      { t: ['8.04.03', '8.04.02'], s: ['S.04.01'], solo: true, needs: [0], q: `Solve your equations to work out how many ${thing} there are ${of} ${A} and ${of} ${B}.`, marks: 3, space: 44, lines: ['x =', 'y ='], a: `x = ${x}, y = ${y}`, w: [['M1', `First equation × ${L}:  ${F.term(a, 'x')} + ${F.term(b, 'y')} = ${L * T}`], ['', `Second equation:  x = ${t}y ${M} ${G}`], ['M1', `${lots(a, `${t}y ${M} ${G}`)} + ${F.term(b, 'y')} = ${L * T}`], ['A1', `${D}y = ${L * T + a * G}, so y = ${y} and x = ${t} × ${y} ${M} ${G} = ${x}`]], note: `Elimination is also a correct method. Both values are needed for the A mark. A correct pair found by trials, and checked, can earn all 3 marks.` },
    ] };
  });

  /* ---------- A08 Quadratic equations (5) ---------- */
  /** working for ax^2 + Bx + C = (ax + s)(x + t): the agreed way, by splitting the middle term */
  const split = (a, s, t) => {
    const [u, v] = [a * t, s]; // ax^2 + (at)x + sx + st = ax(x + t) + s(x + t)
    return [`${a} × ${F.b(s * t)} = ${n(a * s * t)};  ${n(u)} and ${n(v)} multiply to ${n(a * s * t)} and add to ${n(u + v)}`, `${a}x(${lin(1, t)}) ${s < 0 ? M : '+'} ${Math.abs(s) === 1 ? '1' : Math.abs(s)}(${lin(1, t)}) = 0`];
  };
  RS.paperQ('A08', 'rearrange-first', (r) => {
    const A = until(() => { const p = r.nz(-11, 11), q = r.nz(-11, 11), B = -(p + q), C = p * q; return p > q && B !== 0 && Math.abs(p) > 1 && Math.abs(q) > 1 && Math.abs(C) <= 72 && p * q !== 0 && { p, q, B, C }; });
    const B = until(() => { // (ax + p)(x + q) = c becomes (ax + s)(x + t) = 0
      const a = r.pick([2, 3]), s = r.nz(-7, 7), t = r.nz(-6, 6), q = r.nz(-6, 6), p = s + a * t - a * q, c = p * q - s * t;
      return F.gcd(a, s) === 1 && F.gcd(a, p) === 1 && p !== 0 && Math.abs(p) <= 9 && c !== 0 && c !== 1 && Math.abs(c) <= 40 && s + a * t !== 0 && q !== t && ![A.p, A.q].includes(-t) && { a, s, t, p, q, c };
    });
    const { a, s, t, p, q, c } = B, b = s + a * t, sol = [F.frac(-s, a), n(-t)], left = [[a, 'x^2'], [a * q, 'x'], [p, 'x'], [p * q, '']];
    for (const x of [A.p, A.q]) must(x * x + A.B * x === -A.C, 'A08 1a'); for (const x of [-s / a, -t]) must(near((a * x + p) * (x + q), c), 'A08 1b');
    const S = split(a, s, t);
    return { q: 'Solve these equations.', parts: [
      { t: QUAD, s: ['S.03.01'], solo: true, q: A.C > 0 ? `x^2 + ${A.C} = ${F.term(-A.B, 'x')}` : `x^2 ${F.signed(A.B).replace(/ 1$/, ' ')}x = ${n(-A.C)}`, marks: 2, space: 30, a: `x = ${n(A.p)} or x = ${n(A.q)}`, w: [['', `${quad(1, A.B, A.C)} = 0`], ['M1', `${pair(A.p, A.q)} = 0`], ['A1', `x = ${n(A.p)} or x = ${n(A.q)}`]], note: 'Both solutions are needed for the A mark.' },
      { t: QUAD, s: ['S.03.01', 'S.01.05'], solo: true, q: `(${lin(a, p)})(${lin(1, q)}) = ${n(c)}`, marks: 3, space: 46, a: `x = ${sol[0]} or x = ${sol[1]}`, w: [['', `${ex(left)} = ${n(c)}`], ['M1', `${quad(a, b, s * t)} = 0`], ['', S[0]], ['', S[1]], ['M1', `(${lin(a, s)})(${lin(1, t)}) = 0`], ['A1', `x = ${sol[0]} or x = ${sol[1]}`]], note: `Making each bracket equal to ${n(c)} scores 0. Both solutions are needed for the A mark.` },
    ] };
  });

  RS.paperQ('A08', 'lost-solution', (r) => {
    const who = r.name(), A = until(() => { const k = r.int(2, 6), h = r.int(3, 40), g = F.gcd(k, h), d = k / g; return d <= 3 && h / g <= 12 && h !== k && { k, h, g, u: h / g, d }; });
    const B = until(() => { const p = r.nz(-9, 9), q = r.nz(-9, 9), k = r.pick([1, 1, 2, 3]); return p > q && p + q !== 0 && Math.abs(p * q) <= 48 && Math.abs(p) > 1 && Math.abs(q) > 1 && k * Math.abs(p * q) <= 90 && p !== A.u && { p, q, k, b: p + q, c: -p * q }; });
    const { k, h, u, d } = A, ans = F.frac(u, d), { p, q, b, c } = B, K = B.k;
    for (const x of [0, p, q]) must(near(K * x ** 3, K * b * x * x + K * c * x), 'A08 2b'); must(near(k * (u / d) ** 2, h * u / d), 'A08 2a');
    return { parts: [
      { t: QUAD, s: ['S.03.01'], solo: true, pre: `${who} solves the equation  ${k}x^2 = ${h}x\n${who} says, “I divide both sides by x and get ${k}x = ${h}. So x = ${ans} is the only solution.”`, q: `Explain the mistake, and write down all the solutions of  ${k}x^2 = ${h}x`, marks: 2, space: 30, a: `x = 0 or x = ${ans}`, w: [['B1', `x could be 0, and we cannot divide by 0. Dividing by x loses the solution x = 0`], ['B1', `${k}x^2 ${M} ${h}x = 0, so ${A.g === 1 ? '' : A.g}x(${lin(d, -u)}) = 0, and x = 0 or x = ${ans}`]], note: `The first mark needs the idea that x might be 0. “${who} should have factorised” is not enough.` },
      { t: QUAD, s: ['S.03.06'], solo: true, q: `Solve  ${F.term(K, 'x^3')} = ${ex(K * b > 0 || c < 0 ? [[K * b, 'x^2'], [K * c, 'x']] : [[K * c, 'x'], [K * b, 'x^2']])}`, marks: 3, space: 40, a: `x = 0, x = ${n(p)} or x = ${n(q)}`, w: [['', `${ex([[K, 'x^3'], [-K * b, 'x^2'], [-K * c, 'x']])} = 0`], ['M1', `${F.term(K, 'x')}(${quad(1, -b, -c)}) = 0`], ['M1', `${F.term(K, 'x')}${pair(p, q)} = 0`], ['A1', `x = 0, x = ${n(p)} or x = ${n(q)}`]], note: `All three solutions are needed for the A mark. If x = 0 is lost by dividing by x, give at most M0 M1 A0.` },
    ] };
  });

  RS.paperQ('A08', 'missing-coefficient', (r) => {
    const A = until(() => { const k = r.pick([1, 2, 3, 4, 5]), p = r.nz(-8, 8), s = r.int(2, 9); return Math.abs(p) !== s && k * s * s <= 200 && { k, p, s, N: k * s * s }; }), sols = [A.p + A.s, A.p - A.s];
    const B = until(() => { // (x − v)(ax + s) = ax^2 + kx − vs
      const a = r.pick([2, 3]), v = r.nz(-6, 6), s = r.nz(-9, 9), k = s - a * v, C = -v * s; return Math.abs(v) > 1 && F.gcd(a, s) === 1 && k !== 0 && Math.abs(C) <= 40 && Math.abs(k) <= 20 && !sols.includes(v) && { a, v, s, k, C };
    });
    const { a, v, s, k, C } = B, o = F.frac(-s, a), av = a * v * v;
    for (const x of sols) must(A.k * (x - A.p) ** 2 === A.N, 'A08 3a'); for (const x of [v, -s / a]) must(near(a * x * x + k * x + C, 0), 'A08 3b');
    const br = `(${lin(1, -A.p)})^2`, R = -(av + C);
    return { parts: [
      { t: ['8.07.01'], s: ['S.03.02'], solo: true, q: `Solve  ${A.k === 1 ? '' : A.k}${br} = ${A.N}`, marks: 2, space: 30, a: `x = ${n(sols[0])} or x = ${n(sols[1])}`, w: [['M1', `${A.k === 1 ? '' : `${br} = ${A.s * A.s}, so `}${lin(1, -A.p)} = ±${A.s}`], ['A1', `x = ${n(A.p)} + ${A.s} = ${n(sols[0])} or x = ${n(A.p)} ${M} ${A.s} = ${n(sols[1])}`]], note: `Both solutions are needed for the A mark. Give M1 for ${lin(1, -A.p)} = ${A.s} alone. Expanding and factorising is also correct.` },
      { t: QUAD, s: ['S.03.01', 'S.01.05'], solo: true, q: `One solution of the equation  ${a}x^2 + kx ${F.signed(C)} = 0  is x = ${n(v)}.\nk is a number. Work out the value of k and the other solution of the equation.`, marks: 3, space: 46, lines: ['k =', 'Other x ='], a: `k = ${n(k)}, other solution x = ${o}`, w: [['M1', `Put x = ${n(v)}:  ${a} × ${v < 0 ? `(${n(v)})` : v}^2 + ${v < 0 ? `(${n(v)})` : v}k ${F.signed(C)} = 0`.replace(/\+ \((−\d+)\)k/, (_, z) => `${M} ${z.slice(1)}k`)], ['A1', `${n(v)}k = ${n(R)}, so k = ${n(k)}`], ['', `${quad(a, k, C)} = 0`], ['A1', `(${lin(1, -v)})(${lin(a, s)}) = 0, so the other solution is x = ${o}`]], note: `Factorising first is also correct: one factor is (${lin(1, -v)}), so the other must be (${lin(a, s)}). Accept an equal exact decimal${a === 3 ? ' only if it is shown as recurring' : ''}.` },
    ] };
  });
})();
