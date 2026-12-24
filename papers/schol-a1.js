/* Unstuck. Copyright (c) 2026 Mr Dholakia. All rights reserved. See LICENSE. */
/* Practice papers, 13+ scholarship Paper 1: slots A01 to A04. */
(function () {
  const RS = window.RS, F = RS.fmt, { SHADE } = RS.PK, M = F.MINUS, NB = '\u00a0';
  const ex = F.expr, gcd = F.gcd, GREY = [120, 130, 145];
  /** try random choices until one passes */
  const until = (make) => { for (let i = 0; i < 50000; i++) { const v = make(); if (v) return v; } throw new Error('no version found'); };
  /** p x + a, for example 3x − 2, and p x^2 + q x + c */
  const lin = (p, a, v = 'x') => ex([[p, v], [a, '']]), quad = (p, q, c) => ex([[p, 'x^2'], [q, 'x'], [c, '']]);
  /** the working for (px + a)^2 with its middle step */
  const square = (p, a) => `(${lin(p, a)})^2 = ${F.term(p * p, 'x^2')} ${a < 0 ? M : '+'} 2 × ${F.term(p * Math.abs(a), 'x')} + ${a * a} = ${quad(p * p, 2 * p * a, a * a)}`;
  const br = (p, a) => `(${lin(p, a)})`;
  /** numbers up to 9999 as they are, larger ones with spaces that do not break */
  const big = (v) => F.n(v, { sep: Math.abs(v) >= 10000 }).replace(/ /g, NB);
  /** fractions as [top, bottom] */
  const fr = (n, d) => { const g = gcd(n, d) * Math.sign(d); return [n / g, d / g]; };
  const add = (a, b) => fr(a[0] * b[1] + b[0] * a[1], a[1] * b[1]), sub = (a, b) => add(a, [-b[0], b[1]]), mul = (a, b) => fr(a[0] * b[0], a[1] * b[1]), div = (a, b) => fr(a[0] * b[1], a[1] * b[0]);
  const top = (f) => F.frac(f[0], f[1]), mix = (f) => F.mixed(f[0], f[1]);
  /** both ways of writing an answer: a mixed number and an improper fraction */
  const either = (f) => (f[1] > 1 && f[0] > f[1] ? `${mix(f)} or ${top(f)}` : top(f));

  /* ---------- A01 Fractions and decimals (4) ---------- */
  RS.paperQ('A01', 'chain-and-nested-fraction', (r) => {
    const FR = ['7.01.07'], kind = r.pick(['bracket', 'divide first']);
    const any = (lo, hi) => { const d = r.pick([2, 3, 4, 5, 6, 8, 9]), n = r.int(1, d - 1); return gcd(n, d) === 1 && [r.int(lo, hi) * d + n, d]; };
    const v = until(() => {
      const A = any(2, 5), B = any(1, 3), C = any(1, 2); if (!A || !B || !C || new Set([A[1], B[1], C[1]]).size < 3) return false;
      const D = kind === 'bracket' ? sub(A, B) : div(A, B), E = kind === 'bracket' ? div(D, C) : sub(D, C);
      return D[0] > 0 && D[1] > 1 && D[1] <= 24 && D[0] <= 40 && E[0] > 0 && E[1] > 1 && E[1] <= 15 && E[0] <= 30 && { A, B, C, D, E };
    });
    const { A, B, C, D, E } = v, L = F.lcm(A[1], B[1]), L2 = F.lcm(D[1], C[1]);
    const w = kind === 'bracket'
      ? [['M1', `${F.frac(A[0] * L / A[1], L, false)} ${M} ${F.frac(B[0] * L / B[1], L, false)} = ${top(D)}`], ['A1', `${top(D)} ÷ ${top(C)} = ${top(D)} × {${C[1]}|${C[0]}} = ${top(E)}`]]
      : [['M1', `${top(A)} ÷ ${top(B)} = ${top(A)} × {${B[1]}|${B[0]}} = ${top(D)}`], ['A1', `${F.frac(D[0] * L2 / D[1], L2, false)} ${M} ${F.frac(C[0] * L2 / C[1], L2, false)} = ${top(E)}`]];
    const c = until(() => { const a = r.int(1, 5), b = r.int(2, 6), k = r.int(2, 7), low = b * k + 1; return new Set([a, b, k]).size === 3 && low <= 40 && { a, b, k, low, up: a * low + k }; });
    const { a, b, k, low, up } = c;
    return { parts: [
      { t: FR, q: `Work out  ${kind === 'bracket' ? `(${mix(A)} ${M} ${mix(B)}) ÷ ${mix(C)}` : `${mix(A)} ÷ ${mix(B)} ${M} ${mix(C)}`}\nGive your answer as a fraction in its simplest form.`, marks: 2, space: 28, a: either(E), w },
      { t: FR, solo: true, q: `The letters a, b and c stand for positive whole numbers, and\n{${up}|${low}} = a + 1 ÷ (b + {1|c})\nFind a, b and c.`, marks: 2, space: 28, lines: ['a =', 'b =', 'c ='], a: `a = ${a}, b = ${b}, c = ${k}`,
        w: [['M1', `{${up}|${low}} = ${a}{${k}|${low}}, so a = ${a} and b + {1|c} = 1 ÷ {${k}|${low}} = {${low}|${k}}`], ['A1', `{${low}|${k}} = ${b}{1|${k}}, so b = ${b} and c = ${k}`]], note: `Give M1 for a = ${a} with {${low}|${k}} seen. All three letters are needed for the A mark.` },
    ] };
  });

  RS.paperQ('A01', 'recurring-decimals', (r) => {
    const T = ['7.01.01'], A = until(() => { const p = r.int(0, 9), q = r.int(1, 9), n = 10 * p + q, g = gcd(n, 99); return p !== q && g > 1 && { p, q, n, f: fr(n, 99) }; });
    const op = r.pick(['×', '÷']);
    const B = until(() => {
      const d = r.int(1, 9), e = r.int(1, 8), c = r.pick([2, 3, 4, 5, 6, 7, 8]); if (d === e || c === e) return false;
      const x = fr(9 * d + e, 90), y = fr(c, 9), z = op === '×' ? mul(x, y) : div(x, y);
      return x[1] <= 45 && x[0] <= 30 && z[1] > 1 && z[1] <= 30 && z[0] <= 25 && { d, e, c, x, y, z };
    });
    const { p, q, n, f } = A, { d, e, c, x, y, z } = B, two = (v) => String(v).padStart(2, '0');
    return { parts: [
      { t: T, solo: true, q: `Write  0.{.${p}}{.${q}}  as a fraction in its simplest form.\n(0.{.${p}}{.${q}} means 0.${two(n).repeat(3)}…)`, marks: 2, space: 26, a: top(f), w: [['M1', `x = 0.${two(n).repeat(2)}…  and  100x = ${n}.${two(n).repeat(2)}…, so 99x = ${n}`], ['A1', `x = {${n}|99} = ${top(f)}`]], note: `Give M1 for {${n}|99} with no working.` },
      { t: T, solo: true, q: `Work out the exact value of  0.${d}{.${e}} ${op} 0.{.${c}}\nGive your answer as a fraction in its simplest form.`, marks: 2, space: 34, a: either(z),
        w: [['M1', `x = 0.${d}{.${e}}:  10x ${M} x = ${d}.${String(e).repeat(3)}… ${M} 0.${d}${String(e).repeat(2)}… = ${(9 * d + e) / 10}, so x = {${9 * d + e}|90}${x[1] === 90 ? '' : ` = ${top(x)}`}`], ['A1', `0.{.${c}} = {${c}|9}${y[1] === 9 ? '' : ` = ${top(y)}`}, so ${top(x)} ${op} ${top(y)} = ${top(z)}`]], note: 'Give M1 if either decimal is changed to a correct fraction. Rounded decimals earn no marks.' },
    ] };
  });

  RS.paperQ('A01', 'compare-by-thinking', (r) => {
    const T = ['5.04.01'], kind = r.pick(['one', 'above', 'below']);
    const A = until(() => {
      const m = r.int(21, 60), n = r.int(m + 8, m + 45), g = r.int(2, 4);
      const [P, Q] = kind === 'one' ? [[m, m + g], [n, n + g]] : kind === 'above' ? [[m + 1, 2 * m + 1], [n + 1, 2 * n + 1]] : [[m, 2 * m + 1], [n, 2 * n + 1]];
      return gcd(...P) === 1 && gcd(...Q) === 1 && { P, Q, g };
    });
    const { P, Q, g } = A, Pbig = kind === 'above', win = Pbig ? P : Q, show = r.shuffle([P, Q]), S = (f) => `{${f[0]}|${f[1]}}`;
    if (win[0] * (Pbig ? Q : P)[1] <= (Pbig ? Q : P)[0] * win[1]) throw new Error('wrong fraction is larger');
    const why = kind === 'one' ? [`${S(P)} is {${g}|${P[1]}} less than 1 and ${S(Q)} is {${g}|${Q[1]}} less than 1.`, `{${g}|${Q[1]}} is smaller than {${g}|${P[1]}}, so ${S(Q)} is closer to 1 and is larger.`]
      : [`Twice ${S(P)} is {${2 * P[0]}|${P[1]}}, which is {1|${P[1]}} ${Pbig ? 'more' : 'less'} than 1. So ${S(P)} is {1|${2 * P[1]}} ${Pbig ? 'more' : 'less'} than {1|2}. In the same way, ${S(Q)} is {1|${2 * Q[1]}} ${Pbig ? 'more' : 'less'} than {1|2}.`, `{1|${2 * Q[1]}} is smaller than {1|${2 * P[1]}}, so ${S(Q)} is closer to {1|2}. ${S(win)} is larger.`];
    const B = until(() => {
      const lo = [r.int(2, 5), r.int(3, 11)], hi = [r.int(2, 5), r.int(3, 9)], m = r.pick([3, 4, 5, 6, 7, 8]);
      if (gcd(...lo) > 1 || gcd(...hi) > 1 || new Set([lo[0], hi[0], m]).size < 3 || hi[0] >= hi[1] || lo[0] * hi[1] >= hi[0] * lo[1]) return false;
      const L = F.lcm(F.lcm(lo[0], hi[0]), m), all = []; for (let n = 1; n < 300; n++) if (lo[0] * n < m * lo[1] && m * hi[1] < hi[0] * n) all.push(n);
      return L <= 60 && all.length >= 3 && all.length <= 5 && { lo, hi, m, L, all };
    });
    const { lo, hi, m, L, all } = B, x = L / m, up = lo[1] * L / lo[0], dn = hi[1] * L / hi[0];
    return { parts: [
      { t: T, solo: true, q: `Which is larger,  ${S(show[0])}  or  ${S(show[1])}?\nExplain how you can tell. Do **not** use a common denominator, cross-multiplying or decimals.`, marks: 2, space: 24, line: false, a: `${S(win)} is larger, with a reason`, w: [['B1', why[0]], ['B1', why[1]]],
        note: `The first mark is for comparing both fractions with ${kind === 'one' ? '1' : '{1|2}'}. The second needs the correct fraction and the comparison of the two gaps. Accept any other complete correct argument by an allowed method, such as comparing the reciprocals. “The numbers are bigger” earns no marks.` },
      { t: T, solo: true, s: ['S.05.05'], q: `n is a whole number and  {${lo[0]}|${lo[1]}} < {${m}|n} < {${hi[0]}|${hi[1]}}\nFind all the possible values of n.`, marks: 2, space: 24, a: `n = ${all.slice(0, -1).join(', ')} or ${all[all.length - 1]}`,
        w: [['M1', `Make the tops equal:  {${L}|${up}} < {${L}|${x === 1 ? '' : x}n} < {${L}|${dn}}`], ['A1', `${dn} < ${x === 1 ? '' : x}n < ${up}, so n = ${all.join(', ')}`]], note: 'Multiplying up one inequality at a time is also correct. Give M1 for a complete correct method that has one value missing or one extra.' },
    ] };
  });

  /* ---------- A02 Clever calculating (4) ---------- */
  const CLEVER = ['7.12.04'];
  RS.paperQ('A02', 'two-squares-with-numbers', (r) => {
    const A = until(() => { const S = r.pick([10, 10, 20]), b = r.int(S === 10 ? 11 : 31, S === 10 ? 47 : 93) * 10 + 5, a = S * 100 - b; return { S, a: a / 100, b: b / 100, D: (a - b) / 100 }; }), ans = Math.round(A.S * A.D * 10) / 10;
    const B = until(() => {
      const s = r.pick([100, 120, 80, 200, 150]), t = r.pick([100, 60, 50, 40, 80, 90]), d = r.int(6, 70), e = r.int(6, 40), z = fr(s * d, t * e);
      return s !== t && d !== e && (s + d) % 2 === 0 && (t + e) % 2 === 0 && s > d && t > e + 6 && z[1] <= 3 && z[0] <= 12 && z[0] > z[1] && z[0] !== 1 && gcd(d, e) > 2 && d % 10 && e % 10 && { s, t, d, e, z, a: (s + d) / 2, b: (s - d) / 2, p: (t + e) / 2, q: (t - e) / 2 };
    });
    const { s, t, d, e, z, a, b, p, q } = B;
    return { q: 'Use factorising to work these out. Show your method.', cols: 2, parts: [
      { t: CLEVER, solo: true, s: ['S.01.07', 'S.01.03'], q: `${A.a}^2 ${M} ${A.b}^2`, marks: 2, space: 28, a: F.n(ans), w: [['M1', `(${A.a} + ${A.b})(${A.a} ${M} ${A.b})`], ['A1', `${A.S} × ${F.n(A.D)} = ${F.n(ans)}`]], note: 'Squaring each number earns no method mark, but a correct answer earns A1.' },
      { t: CLEVER, solo: true, s: ['S.01.07', 'S.01.03'], q: `{${a}^2 ${M} ${b}^2|${p}^2 ${M} ${q}^2}`, marks: 2, space: 28, a: either(z), w: [['M1', `{(${a} + ${b})(${a} ${M} ${b})|(${p} + ${q})(${p} ${M} ${q})} = {${s} × ${d}|${t} × ${e}}`], ['A1', `Cancel:  ${top(z)}`]], note: 'Give M1 if the top or the bottom is factorised correctly.' },
    ] };
  });

  RS.paperQ('A02', 'common-factor-and-near-products', (r) => {
    const A = until(() => { const p = r.int(13, 89), T = r.pick([10, 10, 20]), [lo, hi] = T === 20 ? [101, 149] : [21, 89], a = r.int(lo, hi), b = r.int(lo, hi), c = a + b - 10 * T; return p % 10 && p % 11 && a % 10 && b % 10 && c % 10 && c >= 11 && c <= 69 && a !== b && b !== c && a !== c && { p, T, a, b, c }; });
    const { p, T, a, b, c } = A;
    const B = until(() => { const n = r.pick([200, 300, 320, 400, 450, 500, 600, 700, 800, 900, 1000, 2000]), i = r.int(1, 6), j = r.int(i + 1, 9); return i !== 5 && { n, i, j }; }), { n, i, j } = B;
    return { q: 'Find a quick way to work these out. Show your method.', parts: [
      { t: CLEVER, solo: true, s: ['S.01.07'], q: `${p / 10} × ${a} + ${p} × ${b / 10} ${M} ${p * 10} × ${c / 100}`, marks: 2, space: 24, a: `${p * T}`, w: [['M1', `= ${p} × ${a / 10} + ${p} × ${b / 10} ${M} ${p} × ${c / 10}`], ['A1', `= ${p} × (${a / 10} + ${b / 10} ${M} ${c / 10}) = ${p} × ${T} = ${p * T}`]], note: `Accept any common factor, such as ${p / 10} or ${p * 10}.` },
      { t: CLEVER, solo: true, s: ['S.01.07', 'S.01.03'], q: `${n + i} × ${n - i} ${M} ${n + j} × ${n - j}`, marks: 2, space: 28, a: `${j * j - i * i}`, w: [['M1', `(${n} + ${i})(${n} ${M} ${i}) ${M} (${n} + ${j})(${n} ${M} ${j}) = (${n}^2 ${M} ${i * i}) ${M} (${n}^2 ${M} ${j * j})`], ['A1', `= ${j * j} ${M} ${i * i} = ${j * j - i * i}`]], note: `Give M1 for writing either product as ${n}^2 ${M} ${i * i} or ${n}^2 ${M} ${j * j}. A correct answer from long multiplication earns A1 only.` },
    ] };
  });

  RS.paperQ('A02', 'use-a-given-product', (r) => {
    const v = until(() => { const p = r.int(23, 79), q = r.int(132, 389); return p % 2 && p % 5 && q % 2 === 0 && q % 10 && { p, q, N: p * q }; }), { p, q, N } = v;
    const ten = r.pick([10, 100]), up = r.chance(0.5), P = up ? p + 1 : p - 1, Q = up ? q - 1 : q + 1, ans = P * Q, mid = up ? N + q : N - q;
    return { q: `You are given that  ${p} × ${q} = ${big(N)}`, parts: [
      { t: ['7.05.01'], solo: true, q: `Use this fact to work out  ${big(N)} ÷ ${2 * p / ten}`, marks: 2, space: 22, a: big(ten * q / 2), w: [['M1', `${big(N)} ÷ ${2 * p} = ${q} ÷ 2 = ${q / 2}`], ['A1', `Dividing by a number ${ten} times smaller:  ${q / 2} × ${ten} = ${big(ten * q / 2)}`]], note: `Give M1 for ${q / 2} or for ${big(ten * q)}.` },
      { t: CLEVER, solo: true, s: ['S.01.07'], q: `Use the given fact, not long multiplication, to work out  ${P} × ${Q}\nShow your method.`, marks: 2, space: 28, a: big(ans),
        w: [['M1', `${P} × ${q} = ${big(N)} ${up ? '+' : M} ${q} = ${big(mid)}`], ['A1', `${P} × ${Q} = ${big(mid)} ${up ? M : '+'} ${P} = ${big(ans)}`]], note: `Give M1 for one correct step from the given fact, such as ${p} × ${Q} = ${big(p * Q)}. Long multiplication earns no marks.` },
    ] };
  });

  /* ---------- A03 Expanding and factorising (5) ---------- */
  const EXPAND = ['7.12.03', '7.16.04'], FACT = ['7.12.04', '7.16.04'];
  /** a quadratic (px + a)(x + b) with its middle term split, ready to group */
  const split = (p, a, b) => { const g = (s, v) => (s < 0 ? `${M} ${-s === 1 && v ? '' : -s}${v}` : `+ ${s === 1 && v ? '' : s}${v}`);
    return { all: quad(p, p * b + a, a * b), pair: `${F.n(p * b)} and ${F.b(a)}`, long: `${F.term(p, 'x^2')} ${g(p * b, 'x')} ${g(a, 'x')} ${g(a * b, '')}`, group: `${F.term(p, 'x')}${br(1, b)} ${a < 0 ? M : '+'} ${Math.abs(a)}${br(1, b)}`, done: `${br(p, a)}${br(1, b)}` }; };
  RS.paperQ('A03', 'expand-then-factorise', (r) => {
    const A = until(() => { const p = r.pick([2, 3]), a = r.nz(-6, 6), b = r.nz(-7, 7), c = r.nz(-7, 7), q = 2 * p * a - b - c, k = a * a - b * c; return gcd(p, a) === 1 && b !== c && b !== -c && b * c < 0 && q && k && { p, a, b, c, q, k }; });
    const B = until(() => { const a = r.int(2, 9), b = -r.int(2, 9); return Math.abs(a + b) > 1 && { a, b }; });
    const C = until(() => { const p = r.pick([2, 3, 5]), a = r.nz(-7, 7), b = r.nz(-6, 6); return gcd(p, a) === 1 && p * b + a !== 0 && Math.abs(p * b) !== Math.abs(a) && Math.abs(a) > 0 && (a < 0 || b < 0) && Math.abs(a * b) > 2 && { p, a, b }; }), k = split(C.p, C.a, C.b);
    return { parts: [
      { t: EXPAND, solo: true, s: ['S.01.01'], q: `Expand and simplify  ${br(A.p, A.a)}^2 ${M} ${br(1, A.b)}${br(1, A.c)}`, marks: 2, space: 28, a: quad(A.p * A.p - 1, A.q, A.k), w: [['M1', square(A.p, A.a)], ['', `${br(1, A.b)}${br(1, A.c)} = ${quad(1, A.b + A.c, A.b * A.c)}`], ['A1', `Subtract every term:  ${quad(A.p * A.p - 1, A.q, A.k)}`]], note: 'Give M1 if one of the two products is fully correct.' },
      { t: FACT, solo: true, s: ['S.01.04'], q: `Factorise  ${quad(1, B.a + B.b, B.a * B.b)}`, marks: 1, space: 14, a: `${br(1, B.a)}${br(1, B.b)}`, w: [['B1', `${B.a} × (${F.n(B.b)}) = ${F.n(B.a * B.b)} and ${B.a} + (${F.n(B.b)}) = ${F.n(B.a + B.b)}`]], note: 'Accept the brackets in either order.' },
      { t: FACT, solo: true, s: ['S.01.05', 'S.01.06'], q: `Factorise  ${k.all}`, marks: 2, space: 28, a: k.done, w: [['M1', `${C.p} × ${F.b(C.a * C.b)} = ${F.n(C.p * C.a * C.b)};  ${k.pair} multiply to ${F.n(C.p * C.a * C.b)} and add to ${F.n(C.p * C.b + C.a)}`], ['', `= ${k.long}`], ['A1', `= ${k.group} = ${k.done}`]], note: 'Give M1 for two brackets that give the correct first and last terms.' },
    ] };
  });

  RS.paperQ('A03', 'factorise-fully', (r) => {
    const A = until(() => { const a = r.int(2, 9), b = r.int(2, 10), [u, v] = r.pick([['x', 'y'], ['a', 'b'], ['p', 'q'], ['m', 'n']]); return gcd(a, b) === 1 && { a, b, u, v }; });
    const B = until(() => { const k = r.int(2, 6), a = r.nz(-8, 8), b = r.nz(-8, 8); return a + b !== 0 && a !== b && (a < 0 || b < 0) && Math.abs(a) > 1 && Math.abs(b) > 1 && { k, a, b }; });
    const C = until(() => { const a = r.nz(-7, 7), b = r.int(2, 6); return Math.abs(a) > 1 && Math.abs(a) !== b && { a, b }; }), sq = C.b * C.b;
    const { a, b, u, v } = A, inner = quad(1, B.a + B.b, B.a * B.b);
    return { q: 'Factorise fully', parts: [
      { t: FACT, solo: true, s: ['S.01.03'], q: `${a * a}${u}^2 ${M} ${b * b}${v}^2`, marks: 1, space: 14, a: `(${a}${u} + ${b}${v})(${a}${u} ${M} ${b}${v})`, note: 'Accept the brackets in either order.' },
      { t: FACT, solo: true, s: ['S.01.04'], q: quad(B.k, B.k * (B.a + B.b), B.k * B.a * B.b), marks: 2, space: 24, a: `${B.k}${br(1, B.a)}${br(1, B.b)}`, w: [['M1', `= ${B.k}(${inner})`], ['', `${F.b(B.a)} × ${F.b(B.b)} = ${F.n(B.a * B.b)} and ${F.b(B.a)} + ${F.b(B.b)} = ${F.n(B.a + B.b)}`], ['A1', `= ${B.k}${br(1, B.a)}${br(1, B.b)}`]], note: `Give M1 for a correct answer that is not fully factorised, such as ${br(B.k, B.k * B.a)}${br(1, B.b)}.` },
      { t: FACT, solo: true, s: ['S.01.06', 'S.01.03'], q: `x^3 ${F.signed(C.a)}x^2 ${M} ${sq}x ${F.signed(-C.a * sq)}`, marks: 2, space: 28, a: `${br(1, C.a)}(x + ${C.b})(x ${M} ${C.b})`, w: [['M1', `= x^2${br(1, C.a)} ${M} ${sq}${br(1, C.a)} = ${br(1, C.a)}(x^2 ${M} ${sq})`], ['A1', `= ${br(1, C.a)}(x + ${C.b})(x ${M} ${C.b})`]], note: `${br(1, C.a)}(x^2 ${M} ${sq}) earns M1 only.` },
    ] };
  });

  RS.paperQ('A03', 'corner-cut-from-a-square', (r) => {
    const v = until(() => { const [k, m] = r.pick([[2, 1], [3, 2], [4, 3]]), b = r.int(1, 8), a = r.int(b + 1, 12), p = k + m; return gcd(p, a + b) === 1 && p * (a * a - b * b) <= 420 && { k, m, a, b, p }; });
    const { k, m, a, b, p } = v, big1 = quad(k * k, 2 * k * a, a * a), small = quad(m * m, 2 * m * b, b * b), Q = [k * k - m * m, 2 * (k * a - m * b), a * a - b * b], S = split(p, a + b, a - b);
    if (S.all !== quad(...Q)) throw new Error('area does not factorise as planned');
    const s = 38, h = s * (4 * m + b) / (4 * k + a), X = 2, Y = 8, dia = { w: 64, h: 53, draw(d) {
      d.poly([[X, Y], [X + s - h, Y], [X + s - h, Y + h], [X + s, Y + h], [X + s, Y + s], [X, Y + s]], { fill: SHADE, w: 0.45 });
      d.line(X + s - h, Y, X + s, Y, { color: GREY, w: 0.3, dash: [1.2, 1] }); d.line(X + s, Y, X + s, Y + h, { color: GREY, w: 0.3, dash: [1.2, 1] });
      d.text(`${br(m, b)} cm`, X + s - h / 2, Y - 3.2, { size: 9 }); d.text(`${br(k, a)} cm`, X + s / 2, Y + s + 3.6, { size: 9 });
    } };
    return { q: `A square of side ${br(k, a)} cm has a smaller square of side ${br(m, b)} cm cut from one corner. The shaded shape is left.`, side: true, diagram: dia, parts: [
      { t: EXPAND, solo: true, s: ['S.01.01'], q: `Show that the shaded area, in cm^2, is ${S.all.replace(/ /g, NB)}`, marks: 3, line: false, space: 32, a: `${S.all}, shown`, w: [['M1', `Large square:  ${square(k, a)}`], ['M1', `Small square:  ${square(m, b)}`], ['A1', `(${big1}) ${M} (${small}) = ${S.all}`]], note: `The answer is given, so the last line must follow from correct working. Also give full marks for [${br(k, a)} + ${br(m, b)}][${br(k, a)} ${M} ${br(m, b)}] = ${S.done}, expanded correctly.` },
      { t: FACT, solo: true, s: ['S.01.05', 'S.01.03'], q: `The shaded shape can be cut and joined to make a rectangle. Factorise ${S.all} to find possible lengths for its sides.`, marks: 2, space: 30, a: `${br(p, a + b)} cm and ${br(1, a - b)} cm`, w: [['M1', `${p} × ${a * a - b * b} = ${p * (a * a - b * b)};  ${S.pair} multiply to ${p * (a * a - b * b)} and add to ${Q[1]}`], ['', `${S.long} = ${S.group}`], ['A1', `= ${S.done}`]], note: `Also accept the difference of two squares:  [${br(k, a)} + ${br(m, b)}][${br(k, a)} ${M} ${br(m, b)}]. Accept the answer as ${S.done}.` },
    ] };
  });

  /* ---------- A04 Algebraic fractions (5) ---------- */
  RS.paperQ('A04', 'simplify-then-divide', (r) => {
    const A = until(() => { const a = r.nz(-9, 9), b = r.nz(-8, 8); return Math.abs(a) > 1 && Math.abs(b) !== Math.abs(a) && { a, b }; });
    const B = until(() => { const p = r.nz(-8, 8), q = r.nz(-7, 7), k = r.int(2, 6); return Math.abs(p) !== Math.abs(q) && Math.abs(q) > 1 && Math.abs(q) !== Math.abs(A.a) && { p, q, k }; }), { a, b } = A, { p, q, k } = B;
    return { parts: [
      { t: FACT, solo: true, s: ['S.02.01'], q: `Simplify fully  {x^2 ${M} ${a * a}|${quad(1, a + b, a * b)}}`, marks: 2, space: 26, a: `{${lin(1, -a)}|${lin(1, b)}}`, w: [['M1', `{${br(1, a)}${br(1, -a)}|${br(1, a)}${br(1, b)}}`], ['A1', `Cancel ${br(1, a)}:  {${lin(1, -a)}|${lin(1, b)}}`]], note: 'Give M1 if the top or the bottom is factorised correctly.' },
      { t: FACT, solo: true, s: ['S.02.02', 'S.01.03'], q: `Simplify fully  {${quad(1, p, 0)}|x^2 ${M} ${q * q}} ÷ {${lin(1, p)}|${lin(k, k * q)}}`, marks: 3, space: 34, a: `{${k}x|${lin(1, -q)}}`, w: [['M1', `Turn the second fraction over and multiply:  {${quad(1, p, 0)}|x^2 ${M} ${q * q}} × {${lin(k, k * q)}|${lin(1, p)}}`], ['M1', `Factorise:  {x${br(1, p)}|${br(1, q)}${br(1, -q)}} × {${k}${br(1, q)}|${lin(1, p)}}`], ['A1', `Cancel ${br(1, p)} and ${br(1, q)}:  {${k}x|${lin(1, -q)}}`]], note: 'Give the second M1 if at least two of the three factorisations are correct.' },
    ] };
  });

  RS.paperQ('A04', 'add-and-subtract', (r) => {
    const A = until(() => { const a = r.int(2, 7), b = r.int(2, 7) * r.sign(), c = r.nz(-6, 6); return a !== Math.abs(b) && a + b > 0 && gcd(a + b, a * c) === 1 && { a, b, c }; }), { a, b, c } = A;
    // {k|x + gp} + {tx + n|x^2 − p^2}: 'number' and 'letter' cancel to {k + t|x − gp}, 'nothing' does not cancel
    const { p, k, g, t, n } = until(() => {
      const kind = r.pick(['number', 'letter', 'nothing']), p = r.int(2, 8), k = r.int(1, 5), g = r.sign(), t = kind === 'letter' ? r.int(1, 4) : 0;
      const n = kind === 'nothing' ? r.int(2, 30) * r.sign() : g * p * (2 * k + t), e = n - k * g * p;
      return (kind !== 'nothing' || (k > 1 && e !== 0 && Math.abs(e) !== k * p && gcd(k, e) === 1)) && { p, k, g, t, n };
    });
    const K = k + t, e = n - k * g * p, cancels = e === K * g * p, second = t ? lin(t, n) : `${Math.abs(n)}`, minus = !t && n < 0;
    const sg = minus ? M : '+', two = `x^2 ${M} ${p * p}`, both = `(x + ${p})(x ${M} ${p})`, res = cancels ? `{${K}|${lin(1, -g * p)}}` : `{${lin(K, e)}|${both}}`, sm = b < 0 ? M : '+', B = Math.abs(b);
    return { q: 'Write each of these as a single fraction in its simplest form.', parts: [
      { t: FACT, solo: true, s: ['S.02.03'], q: `{${a}|x} ${sm} {${B}|${lin(1, c)}}`, marks: 2, space: 28, a: `{${lin(a + b, a * c)}|x${br(1, c)}}`, w: [['M1', `= {${a}${br(1, c)} ${sm} ${B}x|x${br(1, c)}}`], ['A1', `= {${lin(a + b, a * c)}|x${br(1, c)}}`]], note: `Accept ${quad(1, c, 0)} on the bottom.` },
      { t: FACT, solo: true, s: ['S.02.03', 'S.02.01'], q: `{${k}|${lin(1, g * p)}} ${sg} {${second}|${two}}`, marks: 3, space: 34, a: res, w: [['M1', `${two} = ${both}, so the first fraction is {${k === 1 ? lin(1, -g * p) : `${k}${br(1, -g * p)}`}|${both}}`], ['M1', `${minus ? 'Subtract' : 'Add'} the tops:  ${lin(k, -k * g * p)} ${sg} ${second} = ${lin(K, e)}`], ['A1', cancels ? `{${K === 1 ? lin(1, g * p) : `${K}${br(1, g * p)}`}|${both}} = ${res}` : `${res}, and nothing cancels`]], note: `${cancels ? '' : `Accept ${two} on the bottom. `}Pupils who use the bottom ${br(1, g * p)}(${two}) can earn every mark, but the answer must be fully simplified.` },
    ] };
  });

  RS.paperQ('A04', 'wrong-cancelling', (r) => {
    const who = r.name(), v = until(() => {
      const a = r.int(3, 9), b = r.int(2, 6), s = a + b, m = a * b; if (a === b) return false;
      const t = fr(1 - a * a, 1 - s + m), f = fr(-a * a, m - s); return t[0] * f[1] !== f[0] * t[1] && { a, b, s, m, t, f };
    });
    const { a, b, s, m, t, f } = v, last = a + 2 * b, orig = `{x^2 ${M} ${a * a}|${quad(1, -s, m)}}`;
    const all = []; for (let x = 0; x < 400; x++) { const u = x * x - a * a, w = x * x - s * x + m; if (w && u % w === 0) all.push(x); }
    if (Math.max(...all) !== last) throw new Error('largest x is wrong');
    return { q: `${who} tries to simplify the fraction  ${orig}  by crossing out x^2 on the top and on the bottom. ${who} writes  {${M}${a * a}|${lin(-s, m)}}`, parts: [
      { t: ['7.03.03'], solo: true, s: ['S.16.02'], q: `Put x = 1 into both fractions to show that ${who} is wrong.`, marks: 1, space: 20, line: false, a: `${top(t)} and ${top(f)} are not equal`, w: [['B1', `Correct fraction:  {1 ${M} ${a * a}|1 ${M} ${s} + ${m}} = ${top(t)}.  ${who}’s fraction:  {${M}${a * a}|${M}${s} + ${m}} = ${top(f)}`]], note: 'Both values are needed. They need not be simplified.' },
      { t: FACT, solo: true, s: ['S.02.01'], q: `Simplify  ${orig}  correctly.`, marks: 2, space: 24, a: `{x + ${a}|x ${M} ${b}}`, w: [['M1', `{(x + ${a})(x ${M} ${a})|(x ${M} ${a})(x ${M} ${b})}`], ['A1', `Cancel (x ${M} ${a}):  {x + ${a}|x ${M} ${b}}`]], note: 'Give M1 if the top or the bottom is factorised correctly.' },
      { t: FACT, solo: true, needs: [1], s: ['S.05.05', 'S.02.01'], q: `Find the largest whole number x for which your fraction in part (b) is equal to a whole number.`, marks: 2, space: 28, a: `x = ${last}`, w: [['M1', `{x + ${a}|x ${M} ${b}} = {(x ${M} ${b}) + ${a + b}|x ${M} ${b}} = 1 + {${a + b}|x ${M} ${b}}`], ['A1', `x ${M} ${b} must be a factor of ${a + b}. The largest factor is ${a + b}, so x = ${last}. (The value is then 2.)`]], note: `Also give M1 for saying that the value is always more than 1 when x is more than ${b}, so the smallest whole value is 2, or for solving x + ${a} = 2(x ${M} ${b}).` },
    ] };
  });
})();
