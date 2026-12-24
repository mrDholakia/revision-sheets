/* Unstuck. Copyright (c) 2026 Mr Dholakia. All rights reserved. See LICENSE. */
/* Practice papers, 13+ scholarship Paper 1: slots A14 to A18. */
(function () {
  const RS = window.RS, F = RS.fmt, { SHADE } = RS.PK, M = F.MINUS;
  const PALE = [242, 245, 248], WATER = [205, 226, 240], WHITE = [255, 255, 255], GREY = [90, 100, 115], rad = Math.PI / 180;
  const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i), sum = (l) => l.reduce((s, v) => s + v, 0), prod = (l) => l.reduce((s, v) => s * v, 1);
  const whole = (v) => Math.abs(v - Math.round(v)) < 1e-9, near = (a, b) => Math.abs(a - b) < 1e-6;
  /** try random choices until one passes */
  const until = (make) => { for (let i = 0; i < 40000; i++) { const v = make(); if (v) return v; } throw new Error('no version found'); };
  /** stop the version if a check fails: papercheck then reports it */
  const must = (ok, what) => { if (!ok) throw new Error('check failed: ' + what); };
  /** points and vectors in real units, y up */
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), go = (p, l, deg) => [p[0] + l * Math.cos(deg * rad), p[1] + l * Math.sin(deg * rad)];
  /** size of angle ABC in degrees */
  const angle = (a, b, c) => { const u = [a[0] - b[0], a[1] - b[1]], v = [c[0] - b[0], c[1] - b[1]]; return Math.acos(Math.max(-1, Math.min(1, (u[0] * v[0] + u[1] * v[1]) / Math.hypot(...u) / Math.hypot(...v)))) / rad; };
  const arcPts = (c, R, a0, a1, n = 60) => range(0, n).map((i) => go(c, R, a0 + (a1 - a0) * i / n));
  /** a scale drawing: pts fix the size, k mm to a unit, pad [left, top, right, bottom]; plot(d, P) draws with P(point) */
  const scaled = (pts, k, pad, plot) => {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x0 = Math.min(...xs), y1 = Math.max(...ys), P = (p) => [pad[0] + (p[0] - x0) * k, pad[1] + (y1 - p[1]) * k];
    return { w: pad[0] + pad[2] + (Math.max(...xs) - x0) * k, h: pad[1] + pad[3] + (y1 - Math.min(...ys)) * k, draw: (d) => plot(d, P) };
  };
  const spanOf = (pts, W, H) => { const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]); return Math.min(W / (Math.max(...xs) - Math.min(...xs)), H / (Math.max(...ys) - Math.min(...ys))); };
  /** a label beside the middle of a line, on the side away from the point `from` (all in mm) */
  const beside = (d, s, p, q, from, gap = 2) => {
    const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, l = Math.hypot(q[0] - p[0], q[1] - p[1]); let nx = -(q[1] - p[1]) / l, ny = (q[0] - p[0]) / l;
    if (nx * (mx - from[0]) + ny * (my - from[1]) < 0) { nx = -nx; ny = -ny; }
    d.text(s, mx + nx * gap, my + ny * (gap + 1), { size: 9, align: nx > 0.35 ? 'left' : nx < -0.35 ? 'right' : undefined });
  };
  /** a small mark across the middle of a line, to show equal lengths */
  const tick = (d, p, q, at = 0.5) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), u = -(q[1] - p[1]) / l * 1.2, v = (q[0] - p[0]) / l * 1.2, x = p[0] + (q[0] - p[0]) * at, y = p[1] + (q[1] - p[1]) * at; d.line(x - u, y - v, x + u, y + v, { w: 0.35 }); };
  /** right-angle mark at b between the lines to a and c (mm) */
  const square = (d, a, b, c, s = 2.4) => { const f = (p) => { const l = Math.hypot(p[0] - b[0], p[1] - b[1]); return [(p[0] - b[0]) / l * s, (p[1] - b[1]) / l * s]; }, u = f(a), v = f(c); d.poly([[b[0] + u[0], b[1] + u[1]], [b[0] + u[0] + v[0], b[1] + u[1] + v[1]], [b[0] + v[0], b[1] + v[1]]], { open: true, w: 0.3 }); };
  const dim = (d, x1, y1, x2, y2) => { const l = Math.hypot(x2 - x1, y2 - y1), u = (y2 - y1) / l * 1.2, v = (x2 - x1) / l * 1.2, o = { w: 0.2, color: GREY }; d.line(x1, y1, x2, y2, o); d.line(x1 - u, y1 + v, x1 + u, y1 - v, o); d.line(x2 - u, y2 + v, x2 + u, y2 - v, o); };
  /** √n in its simplest form: [6, 2] for √72 */
  const surd = (n) => { let k = 1; for (let i = 2; i * i <= n; i++) while (n % (i * i) === 0) { n /= i * i; k *= i; } return [k, n]; };
  const surdText = (n) => { const [k, m] = surd(n); return m === 1 ? String(k) : (k === 1 ? '' : k) + '√' + m; };
  const index = (l) => l.filter(([, e]) => e).map(([p, e]) => (e === 1 ? String(p) : `${p}^${e}`)).join(' × ');
  const andList = (l, w = 'and') => (l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ` ${w} ` + l[l.length - 1]);

  /* ---------- A14 Primes, factors and divisibility ---------- */
  RS.paperQ('A14', 'missing-digits', (r) => {
    const sols = (t, letters, m) => { const out = []; const walk = (s, i) => { if (i === t.length) { if (+s % m === 0) out.push(s); return; } if (letters.includes(t[i])) range(0, 9).forEach((x) => walk(s + x, i + 1)); else walk(s + t[i], i + 1); }; walk('', 0); return out; };
    const [e, big] = r.pick([[4, 9], [5, 9], [4, 11], [5, 11]]), m = e * big, first = big === 9 ? 11 : 9;
    const v = until(() => {
      const A = [r.int(1, 9), 'd', r.int(1, 9), r.int(1, 9)], [D, E, T] = [r.int(1, 9), r.int(1, 9), r.int(1, 9)], B = [D, 'a', E, T, 'b'], one = sols(A, ['d'], first), all = sols(B, ['a', 'b'], m);
      return new Set([D, E, T]).size === 3 && one.length === 1 && one[0][1] !== '0' && all.length >= 2 && all.length <= 3 && { A, D, E, T, B, one: +one[0][1], all };
    });
    const { A, D, E, T, B, one, all } = v, bs = range(0, 9).filter((b) => (10 * T + b) % e === 0), txt = (l) => `**${l.join(' ')}**`;
    const lines = bs.map((b) => {
      const as = all.filter((s) => +s[4] === b).map((s) => s[1]), end = as.length ? `a = ${as.join(' or ')}` : 'no digit a works';
      if (big === 9) return `b = ${b}: ${D} + ${E} + ${T} + ${b} = ${D + E + T + b}, so ${end}`;
      const S = D + E + b - T; return `b = ${b}: (${D} + ${E} + ${b}) ${M} (a + ${T}) = ${F.n(S)} ${M} a, so ${end}`;
    });
    const sA = first === 9 ? `${A[0]} + ${A[2]} + ${A[3]} = ${A[0] + A[2] + A[3]}, and the digits must add to ${A[0] + A[2] + A[3] + one}, a multiple of 9, so d = ${one}` : `(${A[0]} + ${A[2]}) ${M} (d + ${A[3]}) must be 0 or a multiple of 11, so d = ${one}`;
    return { q: 'In this question each letter stands for one missing digit.', parts: [
      { solo: true, t: ['5.08.05'], s: ['S.05.01'], q: `The four-digit number ${txt(A)} is a multiple of ${first}. Work out the digit d.`, marks: 1, space: 18, a: `d = ${one}`, w: [['B1', sA]] },
      { solo: true, t: ['5.08.05'], s: ['S.05.01'], q: `The five-digit number ${txt(B)} is a multiple of ${m}. Find **all** the possible five-digit numbers.`, marks: 3, space: 44, a: andList(all), w: [['M1', `It must be a multiple of ${e} and of ${big}. For ${e}: ${e === 4 ? `the last two digits, ${T} b, make a multiple of 4` : 'the last digit is 0 or 5'}, so b = ${andList(bs, 'or')}`], ['M1', big === 9 ? 'For 9: the digits add to a multiple of 9' : 'For 11: the digits added and subtracted in turn give 0 or a multiple of 11'], ...lines.map((l, i) => [i === lines.length - 1 ? 'A1' : '', l])], note: `The last mark needs ${all.length === 2 ? 'both' : 'all three'} numbers and no others. Pairs of values of a and b are accepted. Give M1 for one correct rule used, M1 for using both rules together.` },
    ] };
  });

  RS.paperQ('A14', 'making-powers', (r) => {
    const up = (es, k) => es.map((e) => Math.ceil(e / k) * k);
    const v = until(() => {
      const ps = r.pick([[2, 3, 5], [2, 3, 5], [2, 3, 7], [2, 3], [2, 5], [2, 7], [3, 5]]), es = ps.map((p) => r.int(1, p === 2 ? 5 : p === 3 ? 4 : 2)), N = prod(ps.map((p, i) => p ** es[i])), cubeLast = r.chance(0.6), [k1, k2] = cubeLast ? [2, 3] : [3, 2];
      const mult = prod(ps.map((p, i) => p ** (up(es, k1)[i] - es[i]))), big = up(es, k2);
      return N >= 140 && N <= 1500 && mult > 1 && mult <= 450 && Math.max(...es) > 1 && big.some((e, i) => e !== es[i]) && prod(big.map((e) => e + 1)) <= 130 && { ps, es, N, k1, k2, mult, big };
    });
    const { ps, es, N, k1, k2, mult, big } = v, nm = { 2: 'square', 3: 'cube' }, root = (n, k) => { const t = Math.round(n ** (1 / k)); return t ** k === n; }, up1 = up(es, k1), C = prod(ps.map((p, i) => p ** big[i])), count = prod(big.map((e) => e + 1));
    must(range(1, mult).find((k) => root(N * k, k1)) === mult, 'smallest multiplier'); must(range(1, C / N).find((k) => root(N * k, k2)) * N === C, 'smallest power');
    let n = 0; for (let i = 1; i * i <= C; i++) if (C % i === 0) n += i * i === C ? 1 : 2; must(n === count, 'number of factors');
    return { parts: [
      { t: ['7.09.02'], q: `Write ${N} as a product of its prime factors. Use index form.`, marks: 1, space: 24, a: index(ps.map((p, i) => [p, es[i]])) },
      { solo: true, t: ['7.09.05'], needs: [0], s: ['S.05.02'], q: `k is a whole number greater than 0, and ${N}k is a ${nm[k1]} number. Work out the smallest possible value of k.`, marks: 1, space: 20, a: `k = ${mult}`, w: [['B1', `Every power must be a multiple of ${k1}: ${index(ps.map((p, i) => [p, up1[i]]))}, so k = ${index(ps.map((p, i) => [p, up1[i] - es[i]]))}${mult === ps.find((p, i) => up1[i] > es[i]) ? '' : ` = ${mult}`}`]], note: 'Follow through from part (a) if at least two different primes are used.' },
      { solo: true, t: ['7.09.05'], needs: [0], s: ['S.05.02', 'S.05.03'], q: `T is the smallest ${nm[k2]} number that is a multiple of ${N}. How many factors does T have?`, marks: 2, space: 30, a: `${count} factors`, w: [['M1', `T = ${index(ps.map((p, i) => [p, big[i]]))}`], ['A1', `Add 1 to each power and multiply: ${big.map((e) => e + 1).join(' × ')} = ${count}`]], note: 'T does not have to be worked out. The factors 1 and T are counted. Follow through from part (a) for the method mark.' },
    ] };
  });

  RS.paperQ('A14', 'two-numbers-and-stickers', (r) => {
    const v = until(() => {
      const [u, w] = r.pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [2, 7], [3, 7], [4, 7], [3, 8], [5, 7], [5, 8], [2, 9], [4, 9]]), h = r.int(6, 24), L = h * u * w;
      if (L > 420 || h * w > 140) return null;
      const s = r.shuffle([8, 9, 10, 12, 15, 16, 18, 20, 24, 30]).slice(0, 3).sort((a, b) => a - b), l = s.reduce(F.lcm), short = r.chance(0.6), g = short ? r.int(2, 4) : r.int(3, 7), t = r.int(1, 2), N = short ? l * t - g : l * t + g;
      if (l < 70 || l > 360 || s.some((x, i) => s.some((y, j) => i !== j && y % x === 0)) || N > 420) return null;
      const lo = Math.max(20, Math.floor((N - r.int(15, l - 15)) / 10) * 10), hi = Math.ceil((N + r.int(8, 40)) / 10) * 10, left = s.map((x) => N % x);
      return N > lo && N < hi && range(lo + 1, hi - 1).filter((n) => s.every((x, i) => n % x === left[i])).length === 1 && { u, w, h, L, s, l, short, g, t, N, lo, hi, left };
    });
    const { u, w, h, L, s, l, short, g, t, N, lo, hi, left } = v, A = h * u, B = h * w, who = r.name();
    const pairs = []; for (let a = 1; a <= L; a++) for (let b = a; b <= L; b++) if (F.gcd(a, b) === h && F.lcm(a, b) === L && b % a) pairs.push([a, b]); must(pairs.length === 1 && pairs[0][0] === A && pairs[0][1] === B, 'one pair');
    const fac = (n) => index([2, 3, 5].map((p) => { let e = 0; while (n % p === 0) { n /= p; e++; } return [p, e]; }));
    return { parts: [
      { solo: true, t: ['7.09.04', '5.08.08'], s: ['S.05.02'], q: `The highest common factor of two numbers is ${h}. Their lowest common multiple is ${L}. Neither number is a multiple of the other. Work out the two numbers.`, marks: 2, space: 32, a: `${A} and ${B}`, w: [['M1', `The numbers are ${h}m and ${h}n, where m and n have no common factor and mn = ${L} ÷ ${h} = ${u * w}`], ['A1', `m and n are ${u} and ${w} (not 1 and ${u * w}): ${h} × ${u} = ${A} and ${h} × ${w} = ${B}`]], note: `Give M1 for ${L} ÷ ${h}, or for two numbers with one of the two facts correct.` },
      { solo: true, t: ['7.09.03', '5.08.06'], s: ['S.05.04', 'S.05.02'], pre: `${who} has more than ${lo} bulbs but fewer than ${hi}, and wants to plant them in equal rows.`, q: `With rows of ${s[0]}, there would be ${left[0]} bulbs left over. With rows of ${s[1]}, there would be ${left[1]} left over. With rows of ${s[2]}, there would be ${left[2]} left over. How many bulbs does ${who} have?`, marks: 2, space: 34, unit: 'bulbs', a: `${N} bulbs`, w: [['M1', `${short ? `Each time ${g} more bulbs would fill another row, so the number of bulbs + ${g}` : `Each time ${g} are left over, so the number of bulbs ${M} ${g}`} is a multiple of ${s[0]}, ${s[1]} and ${s[2]}`], ['', `${s.map((x) => `${x} = ${fac(x)}`).join(', ')}, so the LCM is ${fac(l)} = ${l}`], ['A1', `${t === 1 ? l : `${t} × ${l} = ${l * t}`}, and ${l * t} ${short ? M : '+'} ${g} = ${N}, which is between ${lo} and ${hi}`]], note: `Give M1 for the LCM ${l}, or for a correct search with two of the row lengths.` },
    ] };
  });

  /* ---------- A15 Angles and polygons ---------- */
  const POLY = { 3: 'equilateral triangle', 4: 'square', 5: 'regular pentagon', 6: 'regular hexagon', 8: 'regular octagon', 9: 'regular nine-sided polygon', 10: 'regular decagon', 12: 'regular 12-sided polygon' }, inside = (n) => 180 - 360 / n;
  RS.paperQ('A15', 'polygons-round-a-point', (r) => {
    const [a, b, n] = r.pick([[3, 8, 24], [3, 9, 18], [3, 10, 15], [4, 5, 20], [4, 6, 12], [4, 12, 6], [5, 5, 10], [3, 8, 24], [4, 5, 20]]), flip = r.chance(0.5), [lt, rt] = flip ? [b, a] : [a, b], [p, q, x, y] = r.pick([['P', 'Q', 'R', 'S'], ['A', 'B', 'C', 'D'], ['K', 'L', 'M', 'N'], ['O', 'T', 'U', 'V'], ['E', 'F', 'G', 'H']]);
    const P = [0, 0], Q = [0, 1], build = (m, side) => { const pts = [P, Q]; let t = 90; for (let i = 2; i < m; i++) { t += side * 360 / m; pts.push(go(pts[i - 1], 1, t)); } return pts; }, left = build(lt, 1), right = build(rt, -1), X = left[lt - 1], Y = right[rt - 1], gap = 360 - inside(a) - inside(b), base = (180 - gap) / 2;
    must(near(dist(P, X), 1) && near(dist(P, Y), 1) && near(angle(X, P, Q), inside(lt)) && near(angle(Y, P, Q), inside(rt)) && near(angle(X, P, Y), gap) && near(gap, inside(n)) && near(angle(P, X, Y), base), 'polygon figure');
    const all = [...left, ...right], k = spanOf(all, 70, 42), host = lt >= rt ? -1 : 1, hostN = Math.max(lt, rt), mid = 90 - host * inside(hostN) / 2;
    const dia = scaled(all, k, [6, 5, 6, 5], (d, T) => {
      d.poly(left.map(T), { fill: PALE, w: 0.45 }); d.poly(right.map(T), { fill: SHADE, w: 0.45 }); d.line(...T(X), ...T(Y), { w: 0.4 });
      const c = T(P), lab = (s, pt, l, deg) => { const g = go([0, 0], l, deg), t = T(pt); d.text(s, t[0] + g[0], t[1] - g[1], { size: 10 }); };
      lab(p, P, 4, mid); lab(q, Q, 3.2, 90 + (inside(rt) - inside(lt)) / 2);
      const o = (pt, other) => Math.atan2(pt[1] - other[1], pt[0] - other[0]) / rad; lab(x, X, 3.4, o(Y, X) + (base + inside(lt)) / 2 + 180); lab(y, Y, 3.4, o(X, Y) - (base + inside(rt)) / 2 + 180);
    });
    const lines = a === b ? `Each interior angle = 180 ${M} 360 ÷ ${a} = ${inside(a)}°` : `Interior angles: ${a === 3 ? '60°' : a === 4 ? '90°' : `180 ${M} 360 ÷ ${a} = ${inside(a)}°`} and 180 ${M} 360 ÷ ${b} = ${inside(b)}°`, an = (m) => (/^[aeiou]/.test(POLY[m]) ? 'an ' : 'a ') + POLY[m];
    return { q: `The diagram shows ${a === b ? `two ${POLY[a]}s` : `${an(lt)} and ${an(rt)}`} that share the side ${p}${q}. The points ${x} and ${y} are joined by a straight line.`, diagram: dia, side: true, parts: [
      { t: ['7.11.07'], q: `Work out the size of angle ${x}${p}${y}, inside triangle ${x}${p}${y}.`, marks: 2, unit: '°', a: `${gap}°`, w: [['M1', lines], ['A1', `Angles at a point: 360 ${M} ${inside(a)} ${M} ${inside(b)} = ${gap}°`]] },
      { t: ['7.11.03', '7.11.05'], needs: [0], s: ['S.10.02'], q: `${p}${x} and ${p}${y} are two sides of another regular polygon. How many sides does this polygon have?`, marks: 2, space: 24, unit: 'sides', a: `${n} sides`, w: [['M1', `Its interior angle is ${gap}°, so its exterior angle is 180 ${M} ${gap} = ${180 - gap}°`], ['A1', `360 ÷ ${180 - gap} = ${n}`]], note: 'Follow through from part (a) if the answer is a whole number.' },
      { t: ['5.13.06', '6.09.04'], needs: [0], s: ['S.10.02'], q: `Work out the size of angle ${p}${x}${y}.`, marks: 1, space: 18, unit: '°', a: `${F.n(base)}°`, w: [['B1', `${p}${x} = ${p}${q} = ${p}${y}, so the triangle is isosceles: (180 ${M} ${gap}) ÷ 2 = ${F.n(base)}°`]], note: 'Follow through from part (a).' },
    ] };
  });

  RS.paperQ('A15', 'zigzag', (r) => {
    const kind = r.pick(['number', 'number', 'times', 'outside']), x = kind === 'times' ? r.pick([15, 18, 20]) : r.int(14, 24), [a, b, c, dd, e, f] = r.pick([[...'ABCDEF'], [...'PQRSTU'], [...'JKLMNP'], [...'GHJKLM']]);
    const cos = (n) => Math.cos(n * x * rad), A = [0, 0], B = [1, 0], C = go(A, 2 * cos(1), x), D = [1 + 2 * cos(2), 0], E = go(A, 2 * cos(1) + 2 * cos(3), x), G = [E[0] + 0.45, 0], top = go(A, dist(A, E) + 0.4, x); if (G[0] < D[0] + 0.7) G[0] = D[0] + 0.7;
    must([[A, B], [B, C], [C, D], [D, E]].every(([p, q]) => near(dist(p, q), 1)) && near(angle(C, B, D), 2 * x) && near(angle(D, C, E), 3 * x) && near(angle(C, D, E), 180 - 6 * x) && near(angle(E, D, G), 4 * x), 'zigzag figure');
    const k = spanOf([A, G, top], 96, 50), dia = scaled([A, G, top], k, [5, 4, 5, 6], (d, T) => {
      const [p, q, s, t, u] = [A, B, C, D, E].map(T); d.line(...p, ...T(G), { w: 0.4 }); d.line(...p, ...T(top), { w: 0.4 }); d.line(...q, ...s, { w: 0.4 }); d.line(...s, ...t, { w: 0.4 }); d.line(...t, ...u, { w: 0.4 });
      [[p, q], [q, s], [s, t], [t, u]].forEach((l, i) => tick(d, ...l, i ? 0.5 : 0.72));
      d.text(a, p[0] - 2.6, p[1] + 0.5, { size: 10 }); d.text(b, q[0], q[1] + 3.2, { size: 10 }); d.text(dd, t[0], t[1] + 3.2, { size: 10 }); d.text(f, T(G)[0] + 1, T(G)[1] + 3.2, { size: 10 }); d.text(c, s[0] - 1, s[1] - 3, { size: 10 }); d.text(e, u[0] - 1, u[1] - 3, { size: 10 });
      d.arc(p[0], p[1], 7, 0, x); const g = go([0, 0], Math.max(9.6, 1.75 / Math.sin(x / 2 * rad)), x / 2); d.text('x', p[0] + g[0], p[1] - g[1], { size: 9 });
    });
    const cde = 180 - 6 * x, m = cde / x, last = {
      number: [`Angle ${c}${dd}${e} = ${cde}°. Work out the value of x.`, `Triangle ${c}${dd}${e} is isosceles, so 3x + 3x + ${cde} = 180`, `6x = ${6 * x}, so x = ${x}`],
      times: [`Angle ${c}${dd}${e} is ${{ 3: 'three', 4: 'four', 6: 'six' }[m]} times as big as angle ${b}${a}${c}. Work out the value of x.`, `Triangle ${c}${dd}${e} is isosceles, so 3x + 3x + ${m}x = 180`, `${6 + m}x = 180, so x = ${x}`],
      outside: [`Angle ${e}${dd}${f} = ${4 * x}°. Work out the value of x.`, `Angle ${dd}${e}${c} = 3x (isosceles), and angle ${e}${dd}${f} is an exterior angle of triangle ${a}${dd}${e}, so it is x + 3x = 4x`, `4x = ${4 * x}, so x = ${x}`] }[kind];
    if (kind === 'times') must(whole(m) && [3, 4, 6].includes(m), 'multiple');
    return { q: `${a}${b}${dd}${f} and ${a}${c}${e} are straight lines. ${a}${b} = ${b}${c} = ${c}${dd} = ${dd}${e}. Angle ${b}${a}${c} = x°.`, diagram: dia, parts: [
      { solo: true, t: ['6.09.04', '7.11.02'], s: ['S.10.03'], q: `Prove that angle ${c}${b}${dd} = 2x°. Give a reason for each step.`, marks: 2, space: 28, line: false, a: `Proved: angle ${c}${b}${dd} = x° + x° = 2x°`, w: [['M1', `${a}${b} = ${b}${c}, so angle ${b}${c}${a} = x° (base angles, isosceles triangle)`], ['A1', `Angle ${c}${b}${dd} = x° + x° = 2x° (exterior angle of triangle ${a}${b}${c} = sum of the two opposite interior angles). Q.E.D.`]], note: `Also accept angle ${a}${b}${c} = 180 ${M} 2x (angles in a triangle), then angles on a line. Both reasons are needed for 2 marks.` },
      { solo: true, t: ['6.09.04', '7.11.02'], needs: [0], s: ['S.10.02'], q: `Find angle ${dd}${c}${e} in terms of x.`, marks: 1, space: 20, unit: '°', a: '3x°', w: [['B1', `Angle ${c}${dd}${b} = 2x (isosceles), and angle ${dd}${c}${e} is an exterior angle of triangle ${a}${c}${dd}: x + 2x = 3x`]] },
      { solo: true, t: ['7.03.09'], needs: [0, 1], s: ['S.10.01', 'S.10.02'], q: last[0], marks: 2, space: 28, a: `x = ${x}`, w: [['M1', last[1]], ['A1', last[2]]], note: 'Follow through from part (b) for the method mark.' },
    ] };
  });

  const pentagon = (r) => {
    const v = until(() => {
      const x = r.int(22, 48), cs = r.shuffle([1, 1, 2, 2, 2, 3, 3]).slice(0, 5), B = r.not(68, 112, range(86, 94)), A = r.int(100, 148), D = r.int(100, 148), E = 360 - A - D, vals = [A, B, 180 - B, D, E], ks = vals.map((a, i) => a - cs[i] * x);
      if (E < 75 || E > 130 || new Set(vals).size < 5 || ks.some((k) => k < -40 || k > 60 || k % 2) || ks.filter((k) => k === 0).length > 1 || new Set(cs).size < 2) return null;
      if (range(0, 4).some((i) => i !== 1 && vals[i] + vals[(i + 1) % 5] === 180)) return null;
      const w = 1.5, b = [0, 0], c = [w, 0], p = r.int(8, 13) / 10, q = r.int(8, 13) / 10, a = go(b, p, B), d = go(c, q, B), ta = B + 180 + A, td = B + 180 - D; // A to E and D to E meet
      const u = go([0, 0], 1, ta), z = go([0, 0], 1, td), det = u[0] * -z[1] + z[0] * u[1], dx = d[0] - a[0], dy = d[1] - a[1], s1 = (dx * -z[1] + z[0] * dy) / det, s2 = (u[0] * dy - u[1] * dx) / det;
      if (!(s1 > 0.75 && s2 > 0.75 && s1 < 1.8 && s2 < 1.8)) return null; return { x, cs, ks, vals, pts: [a, b, c, d, go(a, s1, ta)] };
    });
    const { x, cs, ks, vals, pts } = v, n5 = [...r.pick(['ABCDE', 'PQRST', 'JKLMN', 'VWXYZ'].slice(0, 3))], shift = r.int(0, 4), turn = r.int(0, 11) * 30, flip = r.chance(0.5), name = pts.map((_, i) => n5[(i + shift) % 5]);
    const real = pts.map(([X, Y]) => { const X1 = flip ? -X : X, c = Math.cos(turn * rad), s = Math.sin(turn * rad); return [X1 * c - Y * s, X1 * s + Y * c]; });
    must(real.every((p, i) => near(angle(real[(i + 4) % 5], p, real[(i + 1) % 5]), vals[i])), 'pentagon angles'); must(sum(vals) === 540, 'angle sum');
    const tc = sum(cs), tk = sum(ks); must(tc * x + tk === 540, 'equation');
    // the nearest place on the bisector where the label is clear of every side
    const spot = (m, i, bi, s, used) => {
      const hw = s.length * 0.86 + 0.2, hh = 1.5, side = (q) => m.map((a, j) => { const b = m[(j + 1) % 5]; return ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0])) / Math.hypot(b[0] - a[0], b[1] - a[1]); });
      for (let t = 3; t < 30; t += 0.25) {
        const c = [m[i][0] + bi[0] * t, m[i][1] + bi[1] * t], box = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, w]) => side([c[0] + u * hw, c[1] + w * hh])).flat();
        if (box.every((v) => v > 0.7) || box.every((v) => v < -0.7)) { if (used.some(([x, y, h]) => Math.abs(x - c[0]) < h + hw + 0.8 && Math.abs(y - c[1]) < 4)) break; used.push([...c, hw]); return c; }
      }
      throw new Error('no room for a label');
    };
    const ex = (i) => (ks[i] ? `(${F.expr([[cs[i], 'x'], [ks[i], '']])})°` : `${F.term(cs[i], 'x')}°`), dia = scaled(real, spanOf(real, 66, 56), [5, 5, 5, 5], (d, T) => {
      const m = real.map(T), used = []; d.poly(m, { fill: PALE, w: 0.45 });
      m.forEach((p, i) => { const a = m[(i + 4) % 5], b = m[(i + 1) % 5], f = (q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; }, u = f(a), w = f(b), l = Math.hypot(u[0] + w[0], u[1] + w[1]), bi = [(u[0] + w[0]) / l, (u[1] + w[1]) / l];
        d.text(name[i], p[0] - bi[0] * 3.2, p[1] - bi[1] * 3.2, { size: 10 }); const [lx, ly] = spot(m, i, bi, ex(i), used); d.text(ex(i), lx, ly, { size: 8 }); });
    });
    const ring = name.slice().sort(), order = ring.map((c) => name.indexOf(c)), side = (i, j) => [name[i], name[j]].sort().join(''), [s1, s2] = [side(0, 1), side(2, 3)].sort();
    const ways = r.pick([() => { const m = r.pick([4, 5, 8, 9, 11, 14, 17, 19]); return [`is ${m} times as big as`, `Interior + exterior = 180°, so ${m + 1} × exterior angle = 180° and the exterior angle is ${F.n(180 / (m + 1))}°`, 180 / (m + 1)]; }, () => { const e = r.pick([10, 12, 15, 18, 20, 24, 30, 36, 40]); return [`is ${180 - 2 * e}° more than`, `Exterior angle e: e + e + ${180 - 2 * e} = 180, so e = ${e}°`, e]; }])(), sides = 360 / ways[2]; must(whole(sides) && sides > 4, 'sides');
    return { diagram: dia, side: true, q: `The diagram shows a pentagon ${ring.join('')}.`, parts: [
      { t: ['7.11.06', '7.03.09'], s: ['S.10.01'], q: 'Work out the value of x.', marks: 2, space: 28, a: `x = ${x}`, w: [['M1', `The angles of a pentagon add to 3 × 180° = 540°, so ${F.expr([[tc, 'x'], [tk, '']])} = 540`], ['A1', `${tc}x = ${540 - tk}, so x = ${x}`]] },
      { solo: true, t: ['7.11.02'], needs: [0], s: ['S.10.03'], q: 'Two sides of the pentagon are parallel. Name them and give a reason.', marks: 2, space: 28, line: false, a: `${s1} and ${s2}, because angle ${name[1]} + angle ${name[2]} = ${vals[1]}° + ${vals[2]}° = 180°`, w: [['', order.map((i) => `${name[i]} = ${vals[i]}°`).join(', ')], ['M1', `Angle ${name[1]} + angle ${name[2]} = ${vals[1]}° + ${vals[2]}° = 180°`], ['A1', `Interior (co-interior) angles between parallel lines add to 180°, so ${s1} is parallel to ${s2}`]], note: `The last mark needs both the sides and the reason. Follow through from part (a) for the method mark. No other two neighbouring angles add to 180°. “They look parallel” earns nothing.` },
      { own: true, t: ['7.11.03', '7.11.05'], s: ['S.10.01'], q: `The interior angle of a **regular** polygon ${ways[0]} its exterior angle. How many sides does the polygon have?`, marks: 1, space: 24, unit: 'sides', a: `${sides} sides`, w: [['', ways[1]], ['B1', `360 ÷ ${F.n(ways[2])} = ${sides}`]] },
    ] };
  };
  RS.paperQ('A15', 'parallel-sides', (r) => until(() => { // take another version if the labels do not fit inside the pentagon
    const q = pentagon(r), quiet = { poly() {}, text() {} };
    try { q.diagram.draw(quiet); return q; } catch (e) { if (e.message !== 'no room for a label') throw e; return null; }
  }));

  /* ---------- A16 Pythagoras and area ---------- */
  RS.paperQ('A16', 'two-heights', (r) => {
    // height: [part of the base, sloping side], ...
    const FAM = { 12: [[5, 13], [9, 15], [16, 20]], 8: [[6, 10], [15, 17]], 15: [[8, 17], [20, 25], [36, 39]], 24: [[7, 25], [10, 26], [18, 30], [32, 40]], 20: [[15, 25], [21, 29]], 16: [[12, 20], [30, 34]], 6: [[8, 10]], 9: [[12, 15]], 10: [[24, 26]] };
    const v = until(() => { const h = +r.pick(Object.keys(FAM)), T = FAM[h]; if (T.length < 2) return null; const [[p, c], [q, b]] = r.shuffle(T).slice(0, 2), a = p + q, S = a * h / 2, g = F.gcd(2 * S, b); return a !== b && b * b + c * c > a * a + 1 && a / h < 3.4 && 2 * S / b < c && b / g <= 25 && { h, p, c, q, b, a, S }; });
    const { h, p, c, q, b, a, S } = v, [nA, nB, nC, nD, nE] = r.pick([[...'ABCDE'], [...'PQRST'], [...'LMNPQ']]), A = [0, h], B = [-p, 0], C = [q, 0], D = [0, 0], be = 2 * S / b, t = q * a / (b * b), E = [C[0] + (A[0] - C[0]) * t, C[1] + (A[1] - C[1]) * t];
    must(near(dist(A, B), c) && near(dist(A, C), b) && near(angle(B, E, C), 90) && near(dist(B, E), be) && t > 0.05 && t < 0.97, 'two heights figure');
    const dia = scaled([A, B, C], spanOf([A, B, C], 62, 44), [6, 5, 7, 6], (d, T) => {
      const [mA, mB, mC, mD, mE] = [A, B, C, D, E].map(T); d.poly([mA, mB, mC], { fill: PALE, w: 0.45 }); d.line(...mA, ...mD, { w: 0.35 }); d.line(...mB, ...mE, { w: 0.35 }); square(d, mA, mD, mC); square(d, mB, mE, mC);
      d.text(nA, mA[0], mA[1] - 2.6, { size: 10 }); d.text(nB, mB[0] - 2.6, mB[1] + 1, { size: 10 }); d.text(nC, mC[0] + 2.6, mC[1] + 1, { size: 10 }); d.text(nD, mD[0], mD[1] + 3, { size: 10 });
      const l = Math.hypot(h, q); d.text(nE, mE[0] + h / l * 3, mE[1] - q / l * 3, { size: 10 });
    });
    const f = F.mixed(2 * S, b), top = F.frac(2 * S, b), dec = whole(be * 100) && !whole(be) ? ` or ${F.n(be)} cm` : '';
    return { q: `In triangle ${nA}${nB}${nC}, ${nD} is on ${nB}${nC} and ${nE} is on ${nA}${nC}. ${nA}${nD} is perpendicular to ${nB}${nC}, and ${nB}${nE} is perpendicular to ${nA}${nC}.\n${nA}${nB} = ${c} cm, ${nA}${nC} = ${b} cm and ${nB}${nD} = ${p} cm.`, diagram: dia, side: true, parts: [
      { t: ['8.03.03', '8.03.02'], s: ['S.11.02'], q: `Work out the area of triangle ${nA}${nB}${nC}.`, marks: 3, space: 42, unit: 'cm^2', a: `${S} cm^2`, w: [['M1', `${nA}${nD}^2 = ${c}^2 ${M} ${p}^2 = ${h * h}, so ${nA}${nD} = ${h} cm`], ['M1', `${nD}${nC}^2 = ${b}^2 ${M} ${h}^2 = ${q * q}, so ${nD}${nC} = ${q} cm`], ['A1', `Area = {1|2} × (${p} + ${q}) × ${h} = ${S} cm^2`]] },
      { solo: true, t: ['5.09.07'], needs: [0], s: ['S.11.03'], q: `Work out the length of ${nB}${nE}. Give your answer exactly.`, marks: 2, space: 30, unit: 'cm', a: `${f} cm`, w: [['M1', `Use ${nA}${nC} as the base: {1|2} × ${b} × ${nB}${nE} = ${S}`], ['A1', `${nB}${nE} = ${2 * S} ÷ ${b} = ${f} cm`]], note: `${whole(be) ? '' : `Accept ${top} cm${dec}. `}Accept similar triangles: ${nB}${nE} = ${nB}${nC} × ${nA}${nD} ÷ ${nA}${nC}. Follow through from part (a).` },
    ] };
  });

  RS.paperQ('A16', 'rhombus-algebra', (r) => {
    const [x, y, z] = r.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10], [9, 12, 15], [10, 24, 26], [12, 16, 20], [15, 20, 25], [12, 35, 37], [20, 21, 29]]), m = y - x, n = z - x, B = 2 * m - 2 * n, C = m * m - n * n, other = -B - x, [a, b, c, dd] = r.pick([[...'ABCD'], [...'PQRS'], [...'KLMN'], [...'WXYZ'].map((s) => ({ W: 'E', X: 'F', Y: 'G', Z: 'H' }[s]))]);
    must(x * x + y * y === z * z && x * x + B * x + C === 0 && other * other + B * other + C === 0 && other < 0, 'rhombus equation'); const wide = y / x < 2.5 && r.chance(0.5), area = 2 * x * y;
    const p = [[-y, 0], [0, x], [y, 0], [0, -x]], pts = wide ? p : p.map(([u, v]) => [v, u]), long = a + c; must(pts.every((q, i) => near(dist(q, pts[(i + 1) % 4]), z)) && near(angle(pts[0], [0, 0], pts[1]), 90), 'rhombus figure');
    const kk = spanOf(pts, 56, 48), dia = scaled(pts, kk, [6, 5, Math.max(6, 22 - pts[2][0] * kk / 2, wide ? 0 : 22 - pts[1][0] * kk / 2), 5], (d, T) => {
      const q = pts.map(T), o = T([0, 0]); d.poly(q, { fill: PALE, w: 0.45 }); d.line(...q[0], ...q[2], { w: 0.35 }); d.line(...q[1], ...q[3], { w: 0.35 });
      [a, b, c, dd].forEach((s, i) => { const l = Math.hypot(q[i][0] - o[0], q[i][1] - o[1]); d.text(s, q[i][0] + (q[i][0] - o[0]) / l * 3, q[i][1] + (q[i][1] - o[1]) / l * 3, { size: 10 }); });
      beside(d, `(x + ${n}) cm`, q[1], q[2], o, 1.8);
    });
    const quad = F.expr([[1, 'x^2'], [B, 'x'], [C, '']]);
    return { q: `${a}${b}${c}${dd} is a rhombus with sides of (x\u00a0+\u00a0${n})\u00a0cm. Its diagonals are ${b}${dd}\u00a0=\u00a02x\u00a0cm and ${long}\u00a0=\u00a0(2x\u00a0+\u00a0${2 * m})\u00a0cm.`, diagram: dia, side: true, parts: [
      { solo: true, t: ['8.03.03', '8.07.03'], s: ['S.11.01'], q: `Show that ${quad} = 0.`, marks: 2, space: 38, line: false, a: `Shown: ${quad} = 0`, w: [['M1', `The diagonals cut each other in half at right angles: x^2 + (x + ${m})^2 = (x + ${n})^2`], ['A1', `x^2 + x^2 + ${2 * m}x + ${m * m} = x^2 + ${2 * n}x + ${n * n}, so ${quad} = 0`]], note: 'Both brackets must be seen expanded for the last mark. An equation that uses the whole diagonals with a side of x + ' + n + ' that is not doubled earns nothing. Accept (2x)^2 + (2x + ' + 2 * m + ')^2 = 4(x\u00a0+\u00a0' + n + ')^2.' },
      { solo: true, t: ['8.03.03'], needs: [0], s: ['S.03.01', 'S.11.01'], q: 'Work out the area of the rhombus.', marks: 3, space: 40, unit: 'cm^2', a: `${area} cm^2`, w: [['M1', `(x ${M} ${x})(x + ${-other}) = 0`], ['A1', `x = ${x} or x = ${F.n(other)}. x is a length, so x = ${x}`], ['A1', `The diagonals are ${2 * x} cm and ${2 * y} cm: area = {1|2} × ${2 * x} × ${2 * y} = ${area} cm^2`]], note: `Accept x = ${x} found by trial for the first two marks if it is checked in the equation. The negative value does not have to be written down, but must not be used.` },
    ] };
  });

  RS.paperQ('A16', 'folded-paper', (r) => {
    // DE = x, height h, AE = z
    const [x, h, z] = r.pick([[3, 4, 5], [8, 6, 10], [12, 9, 15], [8, 15, 17], [15, 8, 17], [6, 8, 10], [9, 12, 15], [20, 15, 25], [12, 16, 20], [10, 24, 26], [16, 12, 20], [5, 12, 13], [15, 20, 25], [18, 24, 30], [24, 18, 30], [7, 24, 25], [16, 30, 34], [30, 16, 34], [21, 20, 29]]), w = x + z, e = z - x, N = e * e + h * h, [k0, m0] = surd(N), A = [0, 0], B = [w, 0], C = [w, h], D = [0, h], E = [x, h], G = [z, 0];
    // fold over EG: C goes to A, B to B1
    const flip = ([u, v]) => { const dx = G[0] - E[0], dy = G[1] - E[1], t = ((u - E[0]) * dx + (v - E[1]) * dy) / (dx * dx + dy * dy); return [2 * (E[0] + t * dx) - u, 2 * (E[1] + t * dy) - v]; }, B1 = flip(B);
    must(x * x + h * h === z * z && dist(flip(C), A) < 1e-9 && near(dist(A, E), dist(E, C)) && near(dist(G, B), x) && near(dist(E, G) ** 2, N) && k0 > 1, 'fold');
    const k = Math.min(62 / w, 40 / Math.max(h, 1)), low = -B1[1] * k, gap = 30, W = w * k, wide2 = z * k, dia = { w: W + gap + wide2 + 14, h: h * k + Math.max(low, 0) + 19, draw(d) {
      const T = (ox) => ([u, v]) => [ox + u * k, 10 + (h - v) * k], p = T(7), q = T(7 + W + gap), s = { size: 10 }, L = (f, n, pt, dx, dy) => { const [u, v] = f(pt); d.text(n, u + dx, v + dy, s); };
      d.poly([A, B, C, D].map(p), { fill: PALE, w: 0.45 }); d.line(...p(E), ...p(G), { dash: true, w: 0.35 });
      L(p, 'A', A, -2, 2.6); L(p, 'B', B, 2, 2.6); L(p, 'C', C, 2, -2.4); L(p, 'D', D, -2, -2.4); L(p, 'E', E, 0, -2.8); L(p, 'F', G, 0, 3);
      d.text('Before', 7 + W / 2, 2, { size: 9, bold: true }); d.text('After', 7 + W + gap + wide2 / 2, 2, { size: 9, bold: true });
      d.text(`${w} cm`, 7 + W / 2, 10 + h * k + 7, { size: 9 }); d.text(`${h} cm`, 7 + W + 1.6, 10 + h * k / 2, { size: 9, align: 'left' });
      d.poly([A, D, E].map(q), { fill: PALE, w: 0.45 }); d.poly([A, E, G, B1].map(q), { fill: SHADE, w: 0.45 }); square(d, q(A), q(D), q(E));
      L(q, 'A', A, -2.8, 0.5); L(q, 'D', D, -2, -2.4); L(q, 'E', E, 1, -2.8); L(q, 'F', G, 2.6, 0.5);
    } };
    return { q: `A rectangular sheet of paper ABCD has AB = ${w} cm and BC = ${h} cm. It is folded along the line EF so that corner C lands exactly on corner A.`, diagram: dia, parts: [
      { solo: true, t: ['8.03.03'], s: ['S.11.01'], q: `DE = x cm. Explain why AE = (${w} ${M} x) cm.`, marks: 1, space: 17, line: false, a: `EC = ${w} ${M} x because DC = ${w} cm. When the paper is folded, EC lands on EA, so AE = EC = ${w} ${M} x.`, note: 'The answer must say that EC and AE are the same length because of the fold.' },
      { solo: true, t: ['8.03.03'], needs: [0], s: ['S.11.01'], q: 'Work out the value of x.', marks: 2, space: 34, a: `x = ${x}`, w: [['M1', `Triangle ADE has a right angle at D: x^2 + ${h}^2 = (${w} ${M} x)^2`], ['A1', `x^2 + ${h * h} = ${w * w} ${M} ${2 * w}x + x^2, so ${2 * w}x = ${w * w - h * h} and x = ${x}`]] },
      { solo: true, t: ['8.03.01'], needs: [1], s: ['S.06.03'], q: `BF is the same length as DE. Work out the length of the fold line EF. ${m0 === 1 ? '' : 'Give your answer as a surd in its simplest form.'}`.trim(), marks: 2, space: 34, unit: 'cm', a: `${surdText(N)} cm`, w: [['M1', `Go straight down from E to AB. This side is ${h} cm, and the side along AB is ${w} ${M} ${x} ${M} ${x} = ${e} cm`], ['A1', `EF = √(${h}^2 + ${e}^2) = √${N} = ${m0 === 1 ? k0 : `√${k0 * k0} × √${m0} = ${surdText(N)}`} cm`]], note: `Follow through from part (b) for the method mark. An unsimplified √${N} earns M1 only.` },
    ] };
  });

  /* ---------- A17 Circles ---------- */
  RS.paperQ('A17', 'segment', (r) => {
    const th = r.pick([90, 90, 120]), R = th === 90 ? r.pick([4, 6, 8, 10, 12, 14, 16, 20]) : r.pick([6, 12, 18, 24]), [o, a, b] = r.pick([['O', 'A', 'B'], ['O', 'P', 'Q'], ['C', 'D', 'E'], ['O', 'K', 'L']]);
    const O = [0, 0], A = go(O, R, 90 + th / 2), B = go(O, R, 90 - th / 2), sec = R * R * th / 360, tri = th === 90 ? R * R / 2 : R * R / 4, arc = R * th / 180, ch = th === 90 ? 2 : 3;
    must(near(dist(A, B), R * Math.sqrt(ch)) && near(angle(A, O, B), th) && near(A[1] * dist(A, B) / 2, th === 90 ? tri : tri * Math.sqrt(3)) && whole(sec) && whole(arc), 'segment figure');
    const ring = arcPts(O, R, 90 + th / 2, 90 - th / 2), k = spanOf([O, ...ring], 58, 40), dia = scaled([O, ...ring], k, [6, 4, 7, 6], (d, T) => {
      d.poly(ring.map(T), { fill: SHADE, w: 0.45 }); const c = T(O), p = T(A), q = T(B); d.line(...c, ...p, { w: 0.45 }); d.line(...c, ...q, { w: 0.45 });
      if (th === 90) d.rightAngle(c[0], c[1], 135, 45, 3); else { d.arc(c[0], c[1], 4, 90 - th / 2, 90 + th / 2); d.text(`${th}°`, c[0], c[1] - 7, { size: 9 }); }
      d.text(o, c[0], c[1] + 3, { size: 10 }); d.text(a, p[0] - 2.8, p[1], { size: 10 }); d.text(b, q[0] + 2.8, q[1], { size: 10 }); beside(d, `${R} cm`, c, q, [c[0], c[1] - 20], 2);
    });
    const area = th === 90 ? `${sec}π ${M} ${tri}` : `${sec}π ${M} ${tri}√3`, per = `${arc === 1 ? '' : arc}π + ${R}√${ch}`, frac = th === 90 ? '{1|4}' : '{1|3}';
    const chord = th === 90 ? [`${a}${b}^2 = ${R}^2 + ${R}^2 = ${2 * R * R}, so ${a}${b} = √${R * R} × √2 = ${R}√2 cm`] : [`Half of ${a}${b} is ${R / 2}√3 cm, so ${a}${b} = ${R}√3 cm`];
    const half = `Halve the triangle. Its angles are 30°, 60° and 90°, so its height is ${R / 2} cm and half of ${a}${b} is √(${R}^2 ${M} ${R / 2}^2) = √${R * R * 3 / 4} = ${R / 2}√3 cm`;
    return { q: `${a} and ${b} are points on a circle with centre ${o} and radius ${R} cm. Angle ${a}${o}${b} = ${th}°.${th === 120 ? `\nA triangle with angles of 30°, 60° and 90° is half of an equilateral triangle.` : ''}`, diagram: dia, side: true, parts: [
      { solo: true, t: ['7.07.02', '7.07.03'], s: ['S.12.02', 'S.12.01'], q: `Work out the exact area of the shaded segment. Give your answer in terms of π${th === 120 ? ' and √3' : ''}.`, marks: 3, space: 44, unit: 'cm^2', a: `(${area}) cm^2`, w: [['M1', `Sector = ${frac} × π × ${R}^2 = ${sec}π`], ...(th === 90 ? [['M1', `Triangle = {1|2} × ${R} × ${R} = ${tri}`]] : [['', half], ['M1', `Triangle = {1|2} × ${R}√3 × ${R / 2} = ${tri}√3`]]), ['A1', `Segment = (${area}) cm^2`]], note: `Accept the answer with a common factor taken out.` },
      { solo: true, t: ['7.07.02', '8.03.01'], needs: th === 120 ? [0] : [], s: ['S.12.01', 'S.06.03'], q: 'Work out the exact perimeter of the shaded segment. Simplify your answer.', marks: 2, space: 34, unit: 'cm', a: `(${per}) cm`, w: [['M1', `Arc = ${frac} × 2 × π × ${R} = ${arc}π`], ['A1', `${chord[0]}. Perimeter = (${per}) cm`]], note: 'Give M1 for the arc or for the straight edge.' },
    ] };
  });

  RS.paperQ('A17', 'touching-circles', (r) => {
    const [a, b] = r.pick([[4, 1], [8, 2], [12, 3], [16, 4], [20, 5], [9, 4], [18, 8], [16, 9], [25, 16], [25, 9]]), across = 2 * Math.sqrt(a * b), w = a + b + across, H = 2 * a, flip = r.chance(0.5), [p, q, m, n] = r.pick([['P', 'Q', 'A', 'B'], ['C', 'D', 'S', 'T'], ['A', 'B', 'C', 'D'], ['X', 'Y', 'M', 'N']]);
    const mir = ([u, v]) => (flip ? [w - u, v] : [u, v]), P = mir([a, a]), Q = mir([a + across, b]), A = mir([a, 0]), B = mir([a + across, 0]); must(whole(across) && near(dist(P, Q), a + b) && near(dist(A, B), across) && across + b >= a, 'touching circles');
    const box = [[0, 0], [w, 0], [w, H], [0, H]], k = spanOf(box, 66, 44), dia = scaled(box, k, [3, 3, 3, 6], (d, T) => {
      d.poly(box.map(T), { fill: SHADE, w: 0.45 }); const [mp, mq, ma, mb] = [P, Q, A, B].map(T); d.circle(...mp, a * k, { fill: WHITE, w: 0.45 }); d.circle(...mq, b * k, { fill: WHITE, w: 0.45 });
      for (const c of [mp, mq, ma, mb]) d.circle(...c, 0.5, { fill: [20, 24, 33] });
      const s = flip ? 1 : -1; d.text(p, mp[0] + s * 1, mp[1] - 2.8, { size: 10 }); d.text(q, mq[0] - (b * k > 7 ? s * 2.6 : 0), mq[1] - 2.6 + (b * k > 7 ? 1 : 0), { size: 10 }); d.text(m, ma[0], ma[1] + 3.2, { size: 10 }); d.text(n, mb[0], mb[1] + 3.2, { size: 10 });
    });
    const T = w * H, c = a * a + b * b;
    return { q: `A circle with centre ${p} and radius ${a} cm touches a circle with centre ${q} and radius ${b} cm. The circles just fit inside a rectangle. They touch the bottom side of the rectangle at ${m}\u00a0and\u00a0${n}.`, diagram: dia, side: true, parts: [
      { solo: true, t: ['6.11.04', '6.11.05'], s: ['S.12.03'], q: `Explain why ${p}${q} = ${a + b} cm.`, marks: 1, space: 18, line: false, a: `The straight line from ${p} to ${q} goes through the point where the circles touch, so ${p}${q} = ${a} + ${b} = ${a + b} cm.`, note: `The answer must mention the point where the circles touch, or say that ${p}${q} is made of one radius of each circle.` },
      { solo: true, t: ['8.03.03'], needs: [0], s: ['S.12.03', 'S.12.07'], q: `Work out the length of ${m}${n}.`, marks: 2, space: 34, unit: 'cm', a: `${across} cm`, w: [['M1', `Draw a line through ${q} parallel to ${m}${n}. This makes a right-angled triangle with longest side ${a + b} cm and height ${a} ${M} ${b} = ${a - b} cm`], ['A1', `${m}${n} = √(${a + b}^2 ${M} ${a - b}^2) = √${across * across} = ${across} cm`]] },
      { t: ['7.07.03', '6.11.06'], solo: true, needs: [1], s: ['S.12.02', 'S.12.01'], q: 'Work out the exact area of the shaded region.', marks: 2, space: 32, unit: 'cm^2', a: `(${T} ${M} ${c}π) cm^2`, w: [['M1', `The rectangle is ${a} + ${across} + ${b} = ${w} cm wide and 2 × ${a} = ${H} cm high`], ['A1', `${w} × ${H} ${M} ${a * a}π ${M} ${b === 1 ? '' : b * b}π = (${T} ${M} ${c}π) cm^2`]], note: 'Follow through from part (b) for the method mark.' },
    ] };
  });

  RS.paperQ('A17', 'three-semicircles', (r) => {
    const v = until(() => { const a = r.int(2, 8), b = r.int(2, 8), T = r.int(6, 15), c = r.int(2, T - 2); return Math.abs(a - b) >= 1 && a + b <= 13 && T !== a + b && c !== b && 2 * c !== T && a / b < 3.1 && b / a < 3.1 && { a, b, T, c }; }), { a, b, T, c } = v, [A, B, C] = r.pick([[...'ABC'], [...'PQR'], [...'KLM'], [...'XYZ']]), flip = r.chance(0.5), S = a + b;
    // half areas counted from the drawn outline, to check the words
    const pA = [0, 0], pB = [2 * a, 0], pC = [2 * S, 0], out = [...arcPts([S, 0], S, 180, 0, 400), ...arcPts([2 * a + b, 0], b, 0, -180, 400), ...arcPts([a, 0], a, 0, 180, 400)];
    const shoe = Math.abs(sum(out.map((p, i) => { const q = out[(i + 1) % out.length]; return p[0] * q[1] - q[0] * p[1]; })) / 2), len = sum(out.map((p, i) => dist(p, out[(i + 1) % out.length]))); must(Math.abs(shoe - Math.PI * b * S) < 0.02 && Math.abs(len - 2 * Math.PI * S) < 0.01 && (T * T - (T - c) ** 2 + c * c) / 2 === c * T, 'semicircles');
    must(range(1, 2 * T - 1).filter((y) => near((T * T - (T - y / 2) ** 2 + (y / 2) ** 2) / 2, c * T)).join() === String(2 * c), 'one BC');
    const mir = ([x, y]) => (flip ? [2 * S - x, y] : [x, y]), pts = out.map(mir), k = spanOf(pts, 60, 46), dia = scaled(pts, k, [6, 3, 6, 3], (d, P) => {
      d.poly(pts.map(P), { fill: SHADE, w: 0.45 }); const [q, s, t] = [pA, pB, pC].map(mir).map(P), g = flip ? 1 : -1; d.line(...q, ...t, { dash: true, w: 0.25 });
      d.text(A, q[0] + g * 2.8, q[1] + 0.5, { size: 10 }); d.text(C, t[0] - g * 2.8, t[1] + 0.5, { size: 10 }); d.text(B, s[0] + g * 2, s[1] + 3, { size: 10 });
    });
    return { q: `${A}, ${B} and ${C} are points on a straight line. The edge of the shaded shape is made from three semicircles with diameters ${A}${C}, ${A}${B} and ${B}${C}.`, diagram: dia, side: true, parts: [
      { solo: true, t: ['7.07.03', '6.11.06'], s: ['S.12.01'], q: `${A}${B} = ${2 * a} cm and ${B}${C} = ${2 * b} cm. Work out the perimeter of the shaded shape in terms of π.`, marks: 2, space: 32, unit: 'cm', a: `${2 * S}π cm`, w: [['M1', `The semicircles are {1|2} × π × ${2 * S} = ${S}π, {1|2} × π × ${2 * a} = ${a}π and {1|2} × π × ${2 * b} = ${b}π`], ['A1', `${S}π + ${a}π + ${b}π = ${2 * S}π cm`]], note: 'Give M1 for at least two correct arcs.' },
      { own: true, solo: true, t: ['7.07.03'], s: ['S.12.02', 'S.01.01'], q: `A different shape is made in the same way. This time ${A}${C} = ${2 * T} cm and the shaded area is ${c * T}π cm^2. Work out the length of ${B}${C}.`, marks: 3, space: 52, unit: 'cm', a: `${2 * c} cm`, w: [['', `Radius on ${B}${C} = x cm, so radius on ${A}${B} = (${T} ${M} x) cm`], ['M1', `Area = {1|2}π[${T}^2 ${M} (${T} ${M} x)^2 + x^2]`], ['M1', `Double, and divide by π: ${T * T} ${M} (${T * T} ${M} ${2 * T}x + x^2) + x^2 = ${2 * c * T}, so ${2 * T}x = ${2 * c * T}`], ['A1', `x = ${c}, so ${B}${C} = ${2 * c} cm`]], note: `Accept a correct trial of lengths with the area worked out as ${c * T}π for 3 marks. An answer of ${c} earns M2.` },
    ] };
  });

  /* ---------- A18 Volume and scale factors ---------- */
  RS.paperQ('A18', 'similar-vases', (r) => {
    const v = until(() => {
      const [m, n] = r.pick([[2, 3], [3, 4], [3, 5], [2, 5], [4, 5]]), up = r.chance(0.5), u = r.int(2, 12), t = r.pick([...range(2, 12), 15, 20, 25, 30, 40, 50, 60, 80, 100]), g = r.pick([...range(2, 12), 15, 20, 30, 40, 50, 60, 80]), h = [m * u, n * u], S = [m * m * t, n * n * t], V = [m ** 3 * g, n ** 3 * g], q = S[0] / V[0] ** (2 / 3), sh = S[0] / h[0] ** 2;
      return h[0] >= 6 && h[1] <= 40 && q > 5.6 && q < 7.6 && sh > 1 && sh < 2.4 && V[1] <= 6000 && S[1] <= 1600 && { m, n, up, h, S, V };
    });
    const { m, n, up, h, S, V } = v, [i, j] = up ? [0, 1] : [1, 0], [p, q] = up ? [n, m] : [m, n], [w1, w2] = up ? ['small', 'large'] : ['large', 'small']; must(h[i] * p / q === h[j] && S[i] * p * p === S[j] * q * q && V[i] * p ** 3 === V[j] * q ** 3, 'similar solids');
    return { q: `A small vase and a large vase are mathematically similar. The surface area of the small vase is ${S[0]} cm^2. The surface area of the large vase is ${S[1]} cm^2.`, parts: [
      { solo: true, t: ['7.13.06'], s: ['S.12.05'], q: `The ${w1} vase is ${h[i]} cm tall. Work out the height of the ${w2} vase.`, marks: 2, space: 34, unit: 'cm', a: `${h[j]} cm`, w: [['M1', `Area factor = ${S[j]} ÷ ${S[i]} = {${p * p}|${q * q}}, so the scale factor is √{${p * p}|${q * q}} = {${p}|${q}}`], ['A1', `Height = ${h[i]} × {${p}|${q}} = ${h[j]} cm`]] },
      { solo: true, t: ['7.13.06'], needs: [0], s: ['S.12.05'], q: `The volume of the ${w2} vase is ${V[j]} cm^3. Work out the volume of the ${w1} vase.`, marks: 2, space: 34, unit: 'cm^3', a: `${V[i]} cm^3`, w: [['M1', `Scale factor from the ${w2} vase to the ${w1} vase = {${q}|${p}}, so the volume factor is ({${q}|${p}})^3 = {${q ** 3}|${p ** 3}}`], ['A1', `Volume = ${V[j]} × {${q ** 3}|${p ** 3}} = ${V[i]} cm^3`]], note: 'Follow through from the scale factor in part (a) for the method mark.' },
    ] };
  });

  RS.paperQ('A18', 'melted-wax', (r) => {
    const ok = [];
    for (const R of range(4, 12)) for (const H of range(4, 24)) for (const k of range(2, 8)) for (const x of range(3, 9)) if (R * R * H === k * x ** 3 && x !== R && H / R > 0.4 && H / R < 3) ok.push([R, H, k, x]);
    const v = until(() => { const [R, H, k, x] = r.pick(ok), q = r.int(2, 4), h = r.int(4, 12), V = R * R * H, N = V / (q * q * h); return whole(N) && N >= 5 && N <= 60 && h !== H && h / q > 1.2 && N !== x && { R, H, k, x, q, h, V, N }; });
    const { R, H, k, x, q, h, V, N } = v, W = { 2: 'twice', 3: 'three times', 4: 'four times', 5: 'five times', 6: 'six times', 7: 'seven times', 8: 'eight times' }[k];
    must(range(1, 40).filter((t) => k * t ** 3 === V).join() === String(x), 'one radius');
    return { q: `A solid cylinder of wax has radius ${R} cm and height ${H} cm. The wax is melted and used to make candles. No wax is lost.`, parts: [
      { t: ['7.07.09'], solo: true, s: ['S.12.01'], q: `How many cylindrical candles with radius ${q} cm and height ${h} cm can be made from the wax?`, marks: 2, space: 34, unit: 'candles', a: `${N} candles`, w: [['M1', `Wax: π × ${R}^2 × ${H} = ${V}π cm^3. One candle: π × ${q}^2 × ${h} = ${q * q * h}π cm^3`], ['A1', `${V}π ÷ ${q * q * h}π = ${N}`]] },
      { t: ['7.07.09'], solo: true, s: ['S.12.08'], q: `Instead, all the wax is used to make **one** cylindrical candle. Its height is ${W} its radius. Work out the radius of this candle.`, marks: 2, space: 36, unit: 'cm', a: `${x} cm`, w: [['M1', `Radius x cm, height ${k}x cm: π × x^2 × ${k}x = ${V}π, so ${k}x^3 = ${V}`], ['A1', `x^3 = ${x ** 3}, so x = ${x}`]], needs: [], note: 'Follow through from the volume of wax found in the first part for the method mark.' },
    ] };
  });

  /** every tank and set of cubes with a whole-number rise, and every post that leaves an easy fraction of the base */
  let TANKS = null;
  const tanks = () => {
    if (TANKS) return TANKS; TANKS = {};
    for (let L = 18; L <= 80; L += 2) for (let W = 12; W <= 50; W++) if (W < L && L / W < 2.3 && (L * W <= 700 || (L * W) % 100 === 0)) for (const n of [4, 5, 6, 8, 9, 10, 12, 15, 16, 20, 25, 30]) for (let e = 3; e <= 10; e++) {
      const A = L * W, t = n * e ** 3 / A, posts = range(6, W - 5).filter((p) => A / F.gcd(A, A - p * p) <= 9);
      if (whole(t) && t >= 1 && t <= 10 && n * e * e < A * 0.8 && posts.length) (TANKS[e] = TANKS[e] || []).push({ L, W, A, n, e, t, posts });
    }
    return TANKS;
  };
  RS.paperQ('A18', 'water-tank', (r) => {
    const v = until(() => {
      const T = tanks(), o = r.pick(T[r.pick(Object.keys(T))]), { L, A, e, t } = o, p = r.pick(o.posts), dp = r.int(8, 30), D = A * dp / (A - p * p), H = r.int(5, 12) * 5, q = r.pick(range(1, 14).map((i) => 5 * i).filter((x) => x > D + 4 && x <= H + 5).concat(H + 5));
      return e < dp && whole(D) && D - dp >= 2 && D !== dp + t && D + 3 < H && dp + t + 3 < H && dp / H > 0.3 && q > D + 4 && H / L < 1 && { ...o, dp, p, D, H, q };
    });
    const { L, W, A, dp, n, e, t, p, D, H, q } = v, rest = A - p * p; must(rest * D === A * dp && n * e ** 3 === A * t, 'water');
    const k = Math.min(42 / L, 28 / H), wl = L * k, hh = H * k, ox = W * k * 0.42, oy = W * k * 0.3, wh = dp * k, dia = { w: wl + ox + 30, h: hh + oy + 8, draw(d) {
      const x = 14.5, y = 2 + oy + hh, P = (u, dd, z) => [x + u * wl + dd * ox, y - dd * oy - z];
      d.poly([P(0, 0, 0), P(1, 0, 0), P(1, 1, 0), P(1, 1, wh), P(0, 1, wh), P(0, 0, wh)], { fill: WATER, w: 0.15 }); d.poly([P(0, 0, wh), P(1, 0, wh), P(1, 1, wh), P(0, 1, wh)], { fill: [226, 239, 248], w: 0.3 }); d.line(...P(1, 0, 0), ...P(1, 0, wh), { w: 0.3 });
      for (const [a, b] of [[P(0, 0, 0), P(0, 1, 0)], [P(0, 1, 0), P(1, 1, 0)], [P(0, 1, 0), P(0, 1, hh)]]) d.line(...a, ...b, { dash: true, w: 0.25 });
      for (const z of [0, hh]) { d.line(...P(0, 0, z), ...P(1, 0, z), { w: 0.4 }); d.line(...P(1, 0, z), ...P(1, 1, z), { w: 0.4 }); } d.line(...P(0, 0, hh), ...P(0, 1, hh), { w: 0.4 }); d.line(...P(0, 1, hh), ...P(1, 1, hh), { w: 0.4 }); for (const [a, b] of [[0, 0], [1, 0], [1, 1]]) d.line(...P(a, b, 0), ...P(a, b, hh), { w: 0.4 });
      d.text(`${L} cm`, x + wl / 2, y + 3.2, { size: 9 }); d.text(`${W} cm`, x + wl + ox / 2 + 2, y - oy / 2 + 2, { size: 9, align: 'left' }); d.text(`${H} cm`, x + wl + ox + 1.6, y - oy - hh / 2, { size: 9, align: 'left' });
      dim(d, x - 2, y, x - 2, y - wh); d.text(`${dp} cm`, x - 3.4, y - wh / 2, { size: 9, align: 'right' });
    } };
    return { q: `A tank is a cuboid with a base ${L} cm by ${W} cm. It is ${H} cm high. The water in it is ${dp} cm deep.`, diagram: dia, side: true, parts: [
      { solo: true, t: ['7.07.06'], s: ['S.12.08'], q: `${n} identical solid metal cubes are put in the tank. They are completely under the water, and the water level rises by ${t} cm. Work out the length of one edge of a cube.`, marks: 2, space: 34, unit: 'cm', a: `${e} cm`, w: [['M1', `Volume of ${n} cubes = ${L} × ${W} × ${t} = ${A * t} cm^3, so one cube is ${A * t} ÷ ${n} = ${e ** 3} cm^3`], ['A1', `Edge = ∛${e ** 3} = ${e} cm`]] },
      { solo: true, t: ['7.07.06'], s: ['S.12.08'], pre: `The cubes are taken out, so the water is ${dp} cm deep again.`, q: `A solid metal post is ${q} cm tall and has a square base with sides of ${p} cm. It is stood upright on the base of the tank. Work out the new depth of the water.`, marks: 2, space: 36, unit: 'cm', a: `${D} cm`, w: [['M1', `The water volume is ${A} × ${dp} cm^3. It now fills a base of ${A} ${M} ${p}^2 = ${rest} cm^2`], ['A1', `Depth = {${A} × ${dp}|${rest}} = ${F.frac(A, rest)} × ${dp} = ${D} cm (less than ${q}, so the top of the post is above the water)`]], note: 'No marks for adding the volume of the whole post to the water: part of the post is above the water.' },
    ] };
  });
})();
