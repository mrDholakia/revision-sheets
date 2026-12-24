/* Unstuck. Copyright (c) 2026 Mr Dholakia. All rights reserved. See LICENSE. */
/* Practice papers, Additional: slots D01 to D05. */
(function () {
  const RS = window.RS, F = RS.fmt, { SHADE } = RS.PK, M = F.MINUS, NB = '\u00a0';
  const ex = F.expr, HEAD = [230, 236, 242], LINE = [120, 130, 145];
  const FT = 'Follow through from the earlier answer.';
  /** try random choices until one passes */
  const until = (make) => { for (let i = 0; i < 20000; i++) { const v = make(); if (v) return v; } throw new Error('no version found'); };
  const lin = (a, b, v = 'x') => ex([[a, v], [b, '']]);
  const big = (v) => F.n(v, { sep: v >= 10000 }).replace(/ /g, NB);
  const both = (v, s) => `${v} = ${s} or ${v} = ${M}${s}`;
  /** pounds from pence */
  const pounds = (p) => '£' + (p / 100).toFixed(2);

  /* standard form: a number is [digits, power], so [15, 8] with 1 decimal place is 1.5 × 10^8 */
  const std = (v, sf = 3, keep = false) => { // v to sf significant figures; keep: do not drop zeros at the end
    let e = Math.floor(Math.log10(v) + 1e-12), a = Math.round(v / 10 ** e * 10 ** (sf - 1) + 1e-7) / 10 ** (sf - 1);
    if (a >= 10) { a /= 10; e++; }
    return `${keep ? a.toFixed(sf - 1) : F.n(a)}${NB}×${NB}10^{${F.n(e)}}`;
  };
  /** a table of rows of text, first row and first column shaded. cw: column widths */
  const table = (rows, cw, rh = 7) => ({ w: cw.reduce((a, b) => a + b, 0) + 1, h: rows.length * rh + 1, draw(d) {
    rows.forEach((row, i) => { let x = 0.5; row.forEach((t, j) => {
      d.poly([[x, 0.5 + i * rh], [x + cw[j], 0.5 + i * rh], [x + cw[j], 0.5 + (i + 1) * rh], [x, 0.5 + (i + 1) * rh]], { fill: i === 0 || j === 0 ? HEAD : [255, 255, 255], color: LINE, w: 0.25 });
      d.text(t, x + cw[j] / 2, 0.5 + (i + 0.5) * rh, { size: 9, bold: i === 0 }); x += cw[j];
    }); });
  } });

  /* ---------- D01 Simplifying, expanding and factorising ---------- */
  RS.paperQ('D01', 'factorise-then-cancel', (r) => {
    const [p, q] = r.pick([['a', 'b'], ['m', 'n'], ['p', 'q'], ['c', 'd']]), h = r.pick([4, 5, 6, 8, 9]);
    const A = until(() => { const c = r.int(2, 7), d = r.int(2, 7); return c !== d && F.gcd(c, d) === 1 && { c, d }; }), hq = h + p + q;
    const t1 = `${h * A.c}${p}^2${q}`, t2 = `${h * A.d}${p}${q}^2`;
    const B = until(() => { const m = r.int(2, 5), n = r.int(2, 5), c = r.int(2, 5), d = r.int(1, 7) * r.sign(); return F.gcd(m, n) === 1 && F.gcd(c, d) === 1 && { m, n, c, d }; });
    const C = until(() => { const a = r.int(2, 8), b = r.int(2, 8), k = r.int(2, 6); return a !== b && k !== B.n && { a, b, k, s: a + b }; });
    return { parts: [
      { t: ['7.12.04'], q: `Factorise fully  ${t1} ${M} ${t2}`, marks: 2, a: `${hq}(${A.c}${p} ${M} ${A.d}${q})`, w: [['M1', `A correct common factor taken out, such as ${h}(${A.c}${p}^2${q} ${M} ${A.d}${p}${q}^2)`], ['A1', `${hq}(${A.c}${p} ${M} ${A.d}${q})`]] },
      { t: ['7.12.04'], solo: true, q: `Simplify fully  {${ex([[B.m * B.c, 'x^2'], [B.m * B.d, 'x']])}|${lin(B.n * B.c, B.n * B.d)}}`, marks: 2, a: `{${B.m}x|${B.n}}`, w: [['M1', `{${B.m}x(${lin(B.c, B.d)})|${B.n}(${lin(B.c, B.d)})}`], ['A1', `Cancel (${lin(B.c, B.d)}):  {${B.m}x|${B.n}}`]], note: 'Give M1 if the top or the bottom is factorised correctly.' },
      { t: ['7.12.04'], solo: true, q: `Simplify fully  {(x + ${C.a})(x + ${C.b}) ${M} ${C.a * C.b}|${lin(C.k, C.k * C.s)}}`, marks: 2, space: 27, a: `{x|${C.k}}`, w: [['M1', `Top:  x^2 + ${C.s}x + ${C.a * C.b} ${M} ${C.a * C.b} = x^2 + ${C.s}x`], ['A1', `{x(x + ${C.s})|${C.k}(x + ${C.s})} = {x|${C.k}}`]] },
    ] };
  });

  RS.paperQ('D01', 'rectangle-with-hole', (r) => {
    const v = until(() => { const p = r.int(5, 14), q = r.int(2, 10), s = r.int(1, p - 1), g = p + q - s, k = p * q / g, h = r.int(2, 6); return p > q && s !== q && Number.isInteger(k) && k >= 2 && g % h === 0 && g / h >= 2 && { p, q, s, g, k, h, w: g / h }; });
    const { p, q, s, g, k, h, w } = v, two = `x^2 + ${p + q}x + ${p * q}`;
    const dia = { w: 100, h: 46, draw(d) {
      d.poly([[4, 6], [76, 6], [76, 44], [4, 44]], { fill: SHADE, w: 0.45 }); d.poly([[28, 20], [62, 20], [62, 37], [28, 37]], { fill: [255, 255, 255], w: 0.45 });
      d.text(`(x + ${p}) cm`, 40, 2.5, { size: 9 }); d.text(`(x + ${q}) cm`, 78, 25, { size: 9, align: 'left' });
      d.text(`(x + ${s}) cm`, 45, 16.5, { size: 9 }); d.text('x cm', 26, 28.5, { size: 9, align: 'right' });
    } };
    return { q: 'A rectangular hole is cut out of a rectangular sheet of card. The shaded part is left.', diagram: dia, parts: [
      { t: ['7.12.03'], solo: true, q: `Show that the shaded area is (${lin(g, p * q)}) cm^2.`, marks: 3, line: false, space: 30, a: `${lin(g, p * q)}, shown`, w: [['M1', `Sheet:  (x + ${p})(x + ${q}) = ${two}`], ['M1', `Hole:  x(x + ${s}) = x^2 + ${s === 1 ? '' : s}x`], ['A1', `${two} ${M} x^2 ${M} ${s === 1 ? '' : s}x = ${lin(g, p * q)}`]], note: 'The last line must be reached with no wrong working.' },
      { t: ['7.12.04'], own: true, q: `Factorise fully  ${lin(g, p * q)}`, marks: 1, space: 0, a: `${g}(x + ${k})` },
      { t: ['7.12.04'], solo: true, needs: [0, 1], q: `Another rectangle has the same area as the shaded part. Its length is (${lin(h, h * k).replace(/ /g, NB)})${NB}cm. Work out its width.`, marks: 2, unit: 'cm', a: `${w} cm`, w: [['M1', `Width = {${g}(x + ${k})|${h}(x + ${k})}`], ['A1', `${g} ÷ ${h} = ${w} cm`]], note: 'Choosing a value for x and dividing the area by the length can earn both marks.' },
    ] };
  });

  RS.paperQ('D01', 'two-squares', (r) => {
    const a = r.int(3, 9), N = r.pick([100, 200, 300, 400, 500, 1000, 2000]), b = r.int(2, 9), v = r.pick(['n', 'x', 'y', 'm']), sq = a * a;
    return { parts: [
      { t: ['7.12.03'], solo: true, q: `Expand and simplify  (${v} + ${a})(${v} ${M} ${a})`, marks: 1, space: 14, a: `${v}^2 ${M} ${sq}`, w: [['B1', `${v}^2 ${M} ${a}${v} + ${a}${v} ${M} ${sq} = ${v}^2 ${M} ${sq}`]] },
      { t: ['7.12.03'], solo: true, needs: [0], q: `Use your answer to part (a) to work out ${N + a} × ${N - a} without a calculator. Show your method.`, marks: 2, a: big(N * N - sq), w: [['M1', `${v} = ${N}:  ${N}^2 ${M} ${sq}`], ['A1', `${big(N * N)} ${M} ${sq} = ${big(N * N - sq)}`]], note: 'Give no marks for the answer with no method, or for long multiplication.' },
      { t: ['7.12.04'], solo: true, own: true, q: `Simplify fully  {${v}^2 ${M} ${sq}|${lin(b, a * b, v)}}`, marks: 3, a: `{${v} ${M} ${a}|${b}}`, w: [['M1', `Top:  (${v} + ${a})(${v} ${M} ${a})`], ['M1', `Bottom:  ${b}(${v} + ${a})`], ['A1', `Cancel (${v} + ${a}):  {${v} ${M} ${a}|${b}}`]] },
    ] };
  });

  /* ---------- D02 Solving equations ---------- */
  const LINEAR = ['7.03.08', '7.16.05'], ROOT = ['8.07.02'];
  RS.paperQ('D02', 'brackets-fractions-squares', (r) => {
    const A = until(() => { const a = r.int(3, 6), b = r.int(2, 3), c = r.int(1, 7), d = r.int(2, 5), x = r.int(-7, -2), e = ((a * b - d) * x + a * c) / d; return Number.isInteger(e) && e !== 0 && Math.abs(e) <= 9 && a !== d && a * b - d >= 2 && F.gcd(b, c) === 1 && { a, b, c, d, x, e }; }), ga = A.a * A.b - A.d;
    const B = until(() => { const [m, n] = r.pick([[2, 3], [3, 2], [4, 3], [3, 4], [2, 5], [5, 2], [3, 5], [5, 3]]), a = r.int(2, 5), c = r.int(1, 4), x = r.int(3, 9), k = r.int(2, 6), b = m * k - a * x, d = n * k - c * x; return n * a - m * c >= 2 && b && d && F.gcd(F.gcd(a, b), m) === 1 && F.gcd(F.gcd(c, d), n) === 1 && Math.abs(b) <= 9 && Math.abs(d) <= 9 && { m, n, a, b, c, d, x }; });
    const l = [B.n * B.a, B.n * B.b], q = [B.m * B.c, B.m * B.d], C = until(() => { const s = r.int(5, 12), p = r.int(2, 9); return s > p && { s, p, N: s * s - p * p }; });
    return { q: 'Solve these equations.', parts: [
      { t: LINEAR, q: `${A.a}(${lin(A.b, A.c)}) = ${A.d}(${lin(1, A.e)})`, marks: 2, a: `x = ${F.n(A.x)}`, w: [['M1', `${lin(A.a * A.b, A.a * A.c)} = ${lin(A.d, A.d * A.e)}`], ['A1', `${ga}x = ${F.n(ga * A.x)}, so x = ${F.n(A.x)}`]] },
      { t: LINEAR, q: `{${lin(B.a, B.b)}|${B.m}} = {${lin(B.c, B.d)}|${B.n}}`, marks: 3, a: `x = ${B.x}`, w: [['M1', `${B.n}(${lin(B.a, B.b)}) = ${B.m}(${lin(B.c, B.d)})`], ['M1', `${lin(...l)} = ${lin(...q)}`], ['A1', `${l[0] - q[0]}x = ${F.n(q[1] - l[1])}, so x = ${B.x}`]] },
      { t: ROOT, q: `(x + ${C.p})(x ${M} ${C.p}) = ${C.N}`, marks: 3, a: both('x', C.s), w: [['M1', `x^2 ${M} ${C.p * C.p} = ${C.N}`], ['M1', `x^2 = ${C.s * C.s}`], ['A1', both('x', C.s)]], note: 'Both answers are needed for the A mark.' },
    ] };
  });

  RS.paperQ('D02', 'inequality-fractions-squares', (r) => {
    const A = until(() => { const b = r.int(2, 5), c = r.int(2, 4), d = r.int(1, 7), v = r.nz(-3, 7), a = (b + c) * v - c * d; return a >= 1 && a <= 30 && { a, b, c, d, v }; }), op = r.pick(['>', '<', '≥', '≤']), back = { '>': '<', '<': '>', '≥': '≤', '≤': '≥' }[op];
    const B = until(() => { const [m, n] = r.pick([[2, 3], [3, 2], [4, 3], [3, 4], [2, 5], [5, 2]]), a = r.int(2, 4), c = r.int(1, 4), x = r.int(2, 9), j = r.int(1, 6), k = r.int(1, 6), b = m * j - a * x, d = n * k - c * x; return j !== k && b && d && F.gcd(F.gcd(a, b), m) === 1 && F.gcd(F.gcd(c, d), n) === 1 && Math.abs(b) <= 9 && Math.abs(d) <= 9 && { m, n, a, b, c, d, x, T: j + k }; });
    const X = B.n * B.a + B.m * B.c, K = B.n * B.b + B.m * B.d, mn = B.m * B.n;
    const p = r.int(3, 9), s = r.not(4, 12, [p]), N = s * s + p * p;
    return { q: 'Solve these equations and this inequality.', parts: [
      { t: ['7.16.06'], q: `${A.a} ${M} ${A.b}x ${op} ${A.c}(x ${M} ${A.d})`, marks: 2, a: `x ${back} ${F.n(A.v)}`, w: [['M1', `${A.a} ${M} ${A.b}x ${op} ${A.c}x ${M} ${A.c * A.d}`], ['A1', `${A.a + A.c * A.d} ${op} ${A.b + A.c}x, so x ${back} ${F.n(A.v)}`]], note: `Accept ${F.n(A.v)} ${op} x. Give M1 only for x = ${F.n(A.v)}.` },
      { t: LINEAR, q: `{${lin(B.a, B.b)}|${B.m}} + {${lin(B.c, B.d)}|${B.n}} = ${B.T}`, marks: 3, a: `x = ${B.x}`, w: [['M1', `${B.n}(${lin(B.a, B.b)}) + ${B.m}(${lin(B.c, B.d)}) = ${mn * B.T}`], ['M1', `${lin(X, K)} = ${mn * B.T}`], ['A1', `${X}x = ${mn * B.T - K}, so x = ${B.x}`]] },
      { t: ROOT, q: `(x + ${p})^2 = ${2 * p}x + ${N}`, marks: 3, a: both('x', s), w: [['M1', `x^2 + ${2 * p}x + ${p * p} = ${2 * p}x + ${N}`], ['M1', `x^2 = ${s * s}`], ['A1', both('x', s)]], note: 'Both answers are needed for the A mark.' },
    ] };
  });

  RS.paperQ('D02', 'find-the-mistake', (r) => {
    const who = r.name(), v = until(() => { const c = r.int(3, 5), d = r.int(2, 5), a = r.int(2, 9), g = c * d - a, b = r.int(1, 15), e = r.int(2, 9), x = (b + c * e) / g, y = (b + e) / g; return g >= 2 && Number.isInteger(x) && Number.isInteger(y) && x <= 12 && a % c && F.gcd(F.gcd(a, b), c) === 1 && { a, b, c, d, e, g, x, y }; });
    const { a, b, c, d, e, g, x, y } = v, cd = c * d, C = until(() => { const s = r.int(7, 14), p = r.int(2, 6); return s > p + 2 && { s, p, N: s * s - p * p }; });
    const L = [`{${lin(a, b)}|${c}} = ${lin(d, -e)}`, `${lin(a, b)} = ${lin(cd, -e)}`, `${b + e} = ${g}x`, `x = ${y}`];
    const dia = { w: 74, h: 40, draw(d) { d.poly([[0.5, 0.5], [73.5, 0.5], [73.5, 39.5], [0.5, 39.5]], { fill: [248, 249, 250], color: LINE, w: 0.25 }); L.forEach((t, i) => { const Y = i ? 9 + 8.2 * i : 7.5; d.text(`Line ${i + 1}`, 5, Y, { size: 9, align: 'left', bold: true }); d.text(t, 26, Y, { size: 10, align: 'left' }); }); } };
    return { parts: [
      { t: LINEAR, pre: `${who} tries to solve an equation, but makes a mistake.`, diagram: dia, q: `Which line is the first wrong line? Explain the mistake.`, marks: 2, space: 16, line: false, a: `Line 2: ${who} did not multiply ${e} by ${c}`, w: [['B1', 'Line 2'], ['B1', `Every term must be multiplied by ${c}. It should be ${lin(cd, -c * e)} on the right.`]] },
      { t: LINEAR, own: true, q: `Solve  ${L[0]}  correctly.`, marks: 2, a: `x = ${x}`, w: [['M1', `${lin(a, b)} = ${lin(cd, -c * e)}`], ['A1', `${b + c * e} = ${g}x, so x = ${x}`]] },
      { t: ['7.12.07', '7.03.09'], own: true, pre: `A rectangle has length (n + ${C.p}) cm and width (n ${M} ${C.p}) cm. Its area is ${C.N} cm^2.`, q: 'Write an equation in n.', marks: 1, space: 0, a: `(n + ${C.p})(n ${M} ${C.p}) = ${C.N}`, note: `Accept n^2 ${M} ${C.p * C.p} = ${C.N}.` },
      { t: ROOT, needs: [2], q: 'Solve your equation. Use your answer to find the perimeter of the rectangle.', marks: 3, unit: 'cm', a: `${4 * C.s} cm`, w: [['M1', `n^2 ${M} ${C.p * C.p} = ${C.N}, so n^2 = ${C.s * C.s}`], ['A1', `n = ${C.s} (n = ${M}${C.s} gives negative lengths)`], ['B1', `Sides ${C.s + C.p} cm and ${C.s - C.p} cm:  2 × (${C.s + C.p} + ${C.s - C.p}) = ${4 * C.s} cm`]], note: `Accept 4n = 4 × ${C.s}.` },
    ] };
  });

  /* ---------- D03 Simultaneous equations ---------- */
  /** working for elimination: a1 x + b1 y = c1 and a2 x + b2 y = c2, solution (x, y) */
  const eliminate = (a1, b1, c1, a2, b2, c2, x, y, X = 'x', Y = 'y') => {
    // clear the letter that needs the smaller multipliers
    const ly = F.lcm(b1, b2), lx = F.lcm(a1, a2), useY = ly <= lx, L = useY ? ly : lx, m1 = L / Math.abs(useY ? b1 : a1), m2 = L / Math.abs(useY ? b2 : a2);
    const e1 = [a1 * m1, b1 * m1, c1 * m1], e2 = [a2 * m2, b2 * m2, c2 * m2], add = Math.sign(useY ? b1 : a1) !== Math.sign(useY ? b2 : a2);
    let d = e1.map((v, i) => (add ? v + e2[i] : v - e2[i])); const left = useY ? 0 : 1; if (d[left] < 0) d = d.map((v) => -v);
    const eq = (e) => `${ex([[e[0], X], [e[1], Y]])} = ${F.n(e[2])}`, k = d[left], first = useY ? [X, x] : [Y, y], other = useY ? [Y, y] : [X, x];
    return [['M1', `${eq(e1)}  and  ${eq(e2)}`], ['M1', `${add ? 'Add' : 'Subtract'}:  ${k === 1 ? '' : `${k}${first[0]} = ${F.n(d[2])}, so `}${first[0]} = ${F.n(first[1])}`], ['A1', `Put this into one equation:  ${other[0]} = ${F.n(other[1])}`]];
  };
  RS.paperQ('D03', 'two-methods', (r) => {
    const A = until(() => { const a1 = r.int(2, 5), b1 = r.int(2, 5), a2 = r.int(2, 7), b2 = r.int(2, 5), x = r.int(2, 7), y = -r.int(1, 5); return b1 !== b2 && a1 !== a2 && a1 * x + b1 * y !== 0 && b1 % b2 && b2 % b1 && a1 % a2 && a2 % a1 && F.gcd(F.gcd(a1, b1), a1 * x + b1 * y) === 1 && F.gcd(a2, b2) === 1 && { a1, b1, c1: a1 * x + b1 * y, a2, b2: -b2, c2: a2 * x - b2 * y, x, y }; });
    const B = until(() => { const m = r.pick([2, 4]), x = r.int(1, 5) + 0.5, y = r.int(1, 9) * r.sign(), c = m * x - y, p = r.pick([2, 4, 6]), q = r.int(2, 5); return c >= 1 && c <= 15 && p * x + q * y >= 1 && y !== A.y && F.gcd(p, q) === 1 && { m, c, p, q, x, y, R: p * x + q * y }; });
    const s = B.p + B.q * B.m;
    return { q: 'Solve these simultaneous equations.', parts: [
      { t: ['8.04.01'], q: `${ex([[A.a1, 'x'], [A.b1, 'y']])} = ${F.n(A.c1)}\n${ex([[A.a2, 'x'], [A.b2, 'y']])} = ${F.n(A.c2)}`, marks: 3, space: 34, lines: ['x =', 'y ='], a: `x = ${A.x}, y = ${F.n(A.y)}`, w: eliminate(A.a1, A.b1, A.c1, A.a2, A.b2, A.c2, A.x, A.y), note: 'Clearing the other letter, or substitution, is also a correct method.' },
      { t: ['8.04.02'], q: `y = ${lin(B.m, -B.c)}\n${ex([[B.p, 'x'], [B.q, 'y']])} = ${B.R}`, marks: 3, space: 34, lines: ['x =', 'y ='], a: `x = ${B.x}, y = ${F.n(B.y)}`, w: [['M1', `${B.p}x + ${B.q}(${lin(B.m, -B.c)}) = ${B.R}`], ['M1', `${s}x ${M} ${B.q * B.c} = ${B.R}, so ${s}x = ${B.R + B.q * B.c}`], ['A1', `x = ${B.x}, y = ${B.m} × ${B.x} ${M} ${B.c} = ${F.n(B.y)}`]], note: 'Elimination is also a correct method.' },
    ] };
  });

  RS.paperQ('D03', 'two-prices', (r) => {
    const [place, P, Q, x0, x1, y0, y1, a, b, group] = r.pick([['A farm park sells adult tickets and child tickets.', 'adult ticket', 'child ticket', 18, 30, 9, 16, 'a', 'c', 'tickets'], ['A garden centre sells rose bushes and lavender plants.', 'rose bush', 'lavender plant', 16, 28, 5, 11, 'r', 'v', 'plants'], ['A school shop sells calculators and geometry sets.', 'calculator', 'geometry set', 18, 26, 5, 11, 'c', 'g', 'items'], ['A theatre sells front seats and back seats for a show.', 'front seat', 'back seat', 24, 38, 13, 21, 'f', 'b', 'seats']]);
    const many = (n, w) => `${n} ${w}${n === 1 ? '' : w.endsWith('bush') ? 'es' : 's'}`;
    const v = until(() => { const x = 50 * r.int(x0, x1), y = 50 * r.int(y0, y1), a1 = r.int(2, 5), b1 = r.int(2, 7), a2 = r.int(2, 5), b2 = r.int(2, 7); return (x % 100 || y % 100) && x - y >= 200 && a1 % a2 && a2 % a1 && b1 % b2 && b2 % b1 && F.gcd(a1, b1) === 1 && F.gcd(a2, b2) === 1 && { x, y, a1, b1, a2, b2 }; });
    const { x, y, a1, b1, a2, b2 } = v, T1 = a1 * x + b1 * y, T2 = a2 * x + b2 * y, tot = r.int(9, 15), k = r.int(3, tot - 3), Z = k * x + (tot - k) * y;
    const num = (p) => F.n(p / 100), W = eliminate(a1, b1, T1 / 100, a2, b2, T2 / 100, x / 100, y / 100, a, b);
    const X = P + 's', head = P.endsWith('bush') ? 'rose bushes' : X;
    return { q: `${place}\n${many(a1, P)} and ${many(b1, Q)} cost ${pounds(T1)}.\n${many(a2, P)} and ${many(b2, Q)} cost ${pounds(T2)}.`, parts: [
      { t: ['8.04.03'], q: `One ${P} costs £${a} and one ${Q} costs £${b}. Write two equations.`, marks: 1, space: 0, lines: ['1:', '2:'], a: `${a1}${a} + ${b1}${b} = ${num(T1)}  and  ${a2}${a} + ${b2}${b} = ${num(T2)}`, note: 'Both are needed. Accept equations in pence.' },
      { t: ['8.04.03', '8.04.01'], needs: [0], q: 'Solve your equations to find the two prices.', marks: 3, space: 36, lines: [`${a} =`, `${b} =`], a: `${P} ${pounds(x)}, ${Q} ${pounds(y)}`, w: W, note: 'Clearing the other letter first is also correct.' },
      { t: ['8.04.03'], needs: [1], q: `Someone buys ${tot} ${group} altogether and pays ${pounds(Z)}. How many ${head} do they buy?`, marks: 2, a: `${k}`, w: [['M1', `All ${tot} at the lower price:  ${tot} × ${pounds(y)} = ${pounds(tot * y)}. Extra paid:  ${pounds(Z)} ${M} ${pounds(tot * y)} = ${pounds(Z - tot * y)}`], ['A1', `${pounds(Z - tot * y)} ÷ ${pounds(x - y)} = ${k}`]], note: 'A new pair of equations, or organised trials, can earn both marks.' },
    ] };
  });

  RS.paperQ('D03', 'rectangle-sides', (r) => {
    const v = until(() => { const x = r.int(2, 9), y = r.int(2, 9), p = r.int(1, 3), q = r.int(1, 3), u = r.int(1, 3), w = r.int(1, 3), k = 2 * x - y, m = 2 * y - x, L = (p + 2) * x + q * y, H = u * x + (w + 2) * y; return x !== y && k >= 1 && m >= 1 && k !== m && L > H && L < 70 && { x, y, p, q, u, w, k, m, L, H }; });
    const { x, y, p, q, u, w, k, m, L, H } = v, e = (a, b, c = 0) => ex([[a, 'x'], [b, 'y'], [c, '']]), top = e(p + 2, q), bot = e(p, q + 1, k), lef = e(u, w + 2), rig = e(u + 1, w, m);
    const dia = { w: 130, h: 40, draw(d) { d.poly([[30, 6], [94, 6], [94, 34], [30, 34]], { fill: SHADE, w: 0.45 }); d.text(top, 62, 2.8, { size: 9.5 }); d.text(bot, 62, 37.6, { size: 9.5 }); d.text(lef, 28, 20, { size: 9.5, align: 'right' }); d.text(rig, 96, 20, { size: 9.5, align: 'left' }); } };
    return { q: 'The diagram shows a rectangle. The length of each side is given in centimetres.', diagram: dia, parts: [
      { t: ['8.04.03'], q: `Use the top and bottom sides to show that  2x ${M} y = ${k}`, marks: 1, space: 14, line: false, a: `2x ${M} y = ${k}, shown`, w: [['B1', `${top} = ${bot}. Subtract ${p === 1 ? '' : p}x and ${q + 1}y from both sides:  2x ${M} y = ${k}`]] },
      { t: ['8.04.03'], q: 'Use the other two sides to write a second equation. Simplify it.', marks: 1, space: 14, a: `2y ${M} x = ${m}`, note: `Accept ${M}x + 2y = ${m}, x = 2y ${M} ${m}, or any other correct simplified form.` },
      { t: ['8.04.03', '8.04.01'], needs: [0, 1], q: 'Solve the two equations to find x and y.', marks: 3, space: 30, lines: ['x =', 'y ='], a: `x = ${x}, y = ${y}`, w: [['M1', `4x ${M} 2y = ${2 * k}  and  ${M}x + 2y = ${m}`], ['M1', `Add:  3x = ${3 * x}, so x = ${x}`], ['A1', `y = 2 × ${x} ${M} ${k} = ${y}`]], note: 'Substitution is also a correct method. ' + FT },
      { t: ['7.12.05'], needs: [2], q: 'Work out the area of the rectangle.', marks: 1, space: 14, unit: 'cm^2', a: `${L * H} cm^2`, w: [['B1', `${L} × ${H} = ${L * H}`]], note: FT },
    ] };
  });

  /* ---------- D04 Changing the subject of a formula ---------- */
  RS.paperQ('D04', 'rearrange-then-use', (r) => {
    const q = r.int(2, 5), p = r.pick([2, 3, 4, 5, 6, 7].filter((v) => F.gcd(v, q) === 1)), c = q * r.int(2, 9), slope = F.frac(-p, q);
    const [Q, x] = r.pick([['A', 'r'], ['E', 'v'], ['S', 'n'], ['Q', 'w']]);
    const { k, b, a, s, V } = until(() => { const k = r.pick([2, 3, 5, 6, 7]), b = r.int(2, 7), a = r.int(2, 20), s = r.int(4, 12), V = k * (s * s - a) / b; return F.gcd(k, b) === 1 && s * s - a >= 5 && Number.isInteger(V) && ![k, b, a].includes(s) && { k, b, a, s, V }; });
    const root = `${x} = √({${b}${Q}|${k}} + ${a})`;
    return { parts: [
      { t: ['8.02.01'], q: `Make y the subject of  ${p}x + ${q}y = ${c}`, marks: 2, a: `y = ${slope}x + ${c / q}`, w: [['M1', `${q}y = ${c} ${M} ${p}x`], ['A1', `y = {${c} ${M} ${p}x|${q}}  or  y = ${slope}x + ${c / q}`]] },
      { t: ['8.02.01'], solo: true, q: `Make ${x} the subject of  ${Q} = {${k}(${x}^2 ${M} ${a})|${b}}\n${x} is positive.`, marks: 3, space: 34, a: root, w: [['M1', `${b}${Q} = ${k}(${x}^2 ${M} ${a})`], ['M1', `{${b}${Q}|${k}} = ${x}^2 ${M} ${a}, so ${x}^2 = {${b}${Q}|${k}} + ${a}`], ['A1', root]], note: `Accept ${x} = √({${b}${Q} + ${k * a}|${k}}). The square root must cover both terms.` },
      { t: ['7.12.05'], needs: [1], q: `Use your answer to part (b) to work out ${x} when ${Q} = ${V}`, marks: 1, space: 14, a: `${x} = ${s}`, w: [['B1', `√(${b} × ${V} ÷ ${k} + ${a}) = √${s * s} = ${s}`]], note: FT },
    ] };
  });

  RS.paperQ('D04', 'trapezium', (r) => {
    const v = until(() => { const h = r.int(4, 12), a = r.int(31, 95), b = r.int(80, 160); return b - a >= 25 && a % 10 && b % 10 && (h * (a + b)) % 20 === 0 && { h, a, b, A: h * (a + b) / 20 }; }), { h, a, b, A } = v, n = (t) => F.n(t / 10);
    const dia = { w: 62, h: 38, draw(d) { d.poly([[4, 32], [58, 32], [44, 6], [14, 6]], { fill: SHADE, w: 0.45 }); d.line(22, 6, 22, 32, { w: 0.35, dash: [1.2, 1] }); d.rightAngle(22, 32, 1, 0, 0, -1, 2.4); d.text('a', 29, 3, { size: 10 }); d.text('b', 31, 35.5, { size: 10 }); d.text('h', 25, 19, { size: 10 }); } };
    return { q: 'The area, A, of a trapezium is given by the formula  A = {h(a + b)|2}', diagram: dia, side: true, parts: [
      { t: ['8.02.01'], solo: true, q: 'Make h the subject of the formula.', marks: 2, a: 'h = {2A|a + b}', w: [['M1', '2A = h(a + b)'], ['A1', 'h = {2A|a + b}']] },
      { t: ['8.02.01'], solo: true, q: 'Make a the subject of the formula.', marks: 2, a: `a = {2A|h} ${M} b`, w: [['M1', '{2A|h} = a + b'], ['A1', `a = {2A|h} ${M} b`]], note: `Accept a = {2A ${M} bh|h}.` },
      { t: ['7.12.05'], needs: [1], q: `A trapezium has area ${F.n(A)} cm^2 and height ${h} cm. Side b is ${n(b)} cm long. Work out the length of side a.`, marks: 2, unit: 'cm', a: `${n(a)} cm`, w: [['M1', `a = {2 × ${F.n(A)}|${h}} ${M} ${n(b)}`], ['A1', `${n(a + b)} ${M} ${n(b)} = ${n(a)} cm`]], note: FT },
    ] };
  });

  RS.paperQ('D04', 'time-formula', (r) => {
    const k = r.int(3, 6), swing = r.chance(0.5);
    if (swing) {
      const s = r.pick([4, 6, 7, 8, 9, 11, 12]), T = r.pick([2.6, 3, 3.4, 3.8, 4.2, 5]), n = (v) => F.n(v);
      return { q: `A weight swings on the end of a string. One full swing takes about T seconds, where\nT = 2√L  and L is the length of the string in metres.`, parts: [
        { t: ['7.12.05'], q: `Work out T when L = ${n(s * s / 100)}`, marks: 1, space: 14, a: `T = ${n(s / 5)}`, w: [['B1', `2 × √${n(s * s / 100)} = 2 × ${n(s / 10)} = ${n(s / 5)}`]] },
        { t: ['8.02.01'], solo: true, q: 'Make L the subject of the formula.', marks: 2, a: 'L = {T^2|4}', w: [['M1', '{T|2} = √L'], ['A1', 'L = ({T|2})^2 = {T^2|4}']], note: 'Give M1 for T^2 = 4L.' },
        { t: ['7.12.05'], needs: [1], q: `One full swing takes ${n(T)} seconds. How long is the string?`, marks: 1, space: 14, unit: 'm', a: `${n(F.round(T * T / 4, 2))} m`, w: [['B1', `${n(T)}^2 ÷ 4 = ${n(F.round(T * T / 4, 2))}`]], note: FT },
        { t: ['8.02.01'], solo: true, needs: [1], q: `The time for one full swing of string B is ${k} times the time for string A. How many times the length of string A is string B? Show how you know.`, marks: 2, a: `${k * k} times`, w: [['M1', `T becomes ${k}T:  L = {(${k}T)^2|4} = {${k * k}T^2|4}`], ['A1', `${k * k} times the length`]], note: 'Trying a value for T and comparing the two lengths can earn both marks.' },
      ] };
    }
    const t = r.int(2, 9), u = (10 * r.int(1, 3) + r.int(1, 9)) / 10, H = Math.round(500 * u * u) / 100;
    return { q: 'A stone is dropped from a high place. It falls about h metres in t seconds, where\nh = 5t^2', parts: [
      { t: ['7.12.05'], q: `Work out h when t = ${t}`, marks: 1, space: 14, a: `h = ${5 * t * t}`, w: [['B1', `5 × ${t}^2 = 5 × ${t * t} = ${5 * t * t}`]] },
      { t: ['8.02.01'], solo: true, q: 'Make t the subject of the formula. t is positive.', marks: 2, a: 't = √({h|5})', w: [['M1', 't^2 = {h|5}'], ['A1', 't = √({h|5})']], note: 'The square root must cover the whole fraction.' },
      { t: ['7.12.05'], needs: [1], q: `How long does the stone take to fall ${F.n(H)} metres?`, marks: 1, space: 14, unit: 'seconds', a: `${F.n(u)} seconds`, w: [['B1', `√(${F.n(H)} ÷ 5) = √${F.n(Math.round(u * u * 100) / 100)} = ${F.n(u)}`]], note: FT },
      { t: ['8.02.01'], solo: true, q: `A stone takes ${k} times as long to fall from cliff B as from cliff A. How many times as high as cliff A is cliff B? Show how you know.`, marks: 2, a: `${k * k} times`, w: [['M1', `t becomes ${k}t:  h = 5 × (${k}t)^2 = 5 × ${k * k}t^2`], ['A1', `${k * k} times as high`]], note: 'Trying a value for t and comparing the two heights can earn both marks.' },
    ] };
  });

  /* ---------- D05 Standard form ---------- */
  const MULT = ['7.05.08'];
  RS.paperQ('D05', 'planets', (r) => {
    const A = r.pick([['Mercury', 5.79e7], ['Venus', 1.08e8], ['Earth', 1.5e8], ['Mars', 2.28e8]]), far = [['Jupiter', 7.78e8], ['Saturn', 1.43e9], ['Uranus', 2.87e9], ['Neptune', 4.5e9]], i = r.int(0, 2), B = far[i], C = far[r.int(i + 1, 3)];
    const q3 = C[1] / A[1], times = q3 < 100 ? q3.toPrecision(3) : F.n(F.sf(q3, 3)), secs = C[1] / 3e5, mins = secs / 60, S3 = (v) => std(v, 3, true);
    return { q: 'The table shows the average distance of three planets from the Sun.', diagram: table([['Planet', A[0], B[0], C[0]], ['Distance from the Sun (km)', ...[A, B, C].map((p) => S3(p[1]))]], [48, 32, 32, 32]), parts: [
      { t: ['7.05.06'], q: `Write the distance of ${A[0]} from the Sun as an ordinary number.`, marks: 1, space: 0, unit: 'km', a: `${big(A[1])} km` },
      { t: ['7.05.10'], q: `How much further from the Sun is ${C[0]} than ${B[0]}? Give your answer in standard form.`, marks: 2, unit: 'km', a: `${std(C[1] - B[1], 4)} km`, w: [['M1', `${S3(C[1])} ${M} ${S3(B[1])}`], ['A1', std(C[1] - B[1], 4)]], note: `Give M1 only for ${big(C[1] - B[1])}. Accept 3 significant figures.` },
      { t: MULT, q: `${C[0]} is further from the Sun than ${A[0]}. How many times as far is it? Give your answer to 3 significant figures.`, marks: 1, space: 14, a: times, w: [['B1', `(${S3(C[1])}) ÷ (${S3(A[1])}) = ${times}`]] },
      { t: MULT, q: `Light travels about 3${NB}×${NB}10^5 km every second. How long does light take to travel from the Sun to ${C[0]}? Give your answer to the nearest minute.`, marks: 3, unit: 'minutes', a: `${Math.round(mins)} minutes`, w: [['M1', `(${S3(C[1])}) ÷ (3 × 10^5) = ${big(Math.round(secs))} seconds`], ['M1', `${big(Math.round(secs))} ÷ 60 = ${F.n(F.round(mins, 1))}`], ['A1', `${Math.round(mins)} minutes`]] },
    ] };
  });

  RS.paperQ('D05', 'atoms', (r) => {
    const mass = { hydrogen: 1.67e-24, carbon: 1.99e-23, nitrogen: 2.33e-23, oxygen: 2.66e-23 };
    const [mol, X, i, Y, j] = r.pick([['water', 'hydrogen', 2, 'oxygen', 1], ['carbon dioxide', 'carbon', 1, 'oxygen', 2], ['ammonia', 'nitrogen', 1, 'hydrogen', 3], ['methane', 'carbon', 1, 'hydrogen', 4]]);
    const [metal, mm, thing, pc, lo, hi] = r.pick([['gold', 3.27e-22, 'ring', 75, 30, 80], ['gold', 3.27e-22, 'ring', 37.5, 30, 80], ['silver', 1.79e-22, 'bracelet', 92.5, 80, 300], ['copper', 1.06e-22, 'bronze medal', 88, 500, 2000]]);
    const g = 2 * r.int(lo / 2, hi / 2), grams = F.n(g / 10), pure = Math.round(g * pc) / 1000, S3 = (v) => std(v, 3, true);
    const rows = r.shuffle([[X, mass[X]], [Y, mass[Y]], [metal, mm]]), order = rows.slice().sort((a, b) => a[1] - b[1]), light = order[0], molar = i * mass[X] + j * mass[Y], at = (n, w) => `${n} ${w} atom${n === 1 ? '' : 's'}`, one = (n, w) => (n === 1 ? S3(mass[w]) : `${n} × ${S3(mass[w])}`), ratio = F.sf(mm / light[1], 3), a = light[0] === 'oxygen' ? 'an' : 'a';
    return { q: 'The table shows the mass of one atom of three elements.', diagram: table([['Element', ...rows.map((e) => e[0])], ['Mass of one atom (g)', ...rows.map((e) => S3(e[1]))]], [42, 34, 34, 34]), parts: [
      { t: ['7.05.05'], q: 'List the three elements in order of the mass of one atom. Start with the lightest.', marks: 1, space: 0, a: order.map((e) => e[0]).join(', ') },
      { t: MULT, q: `A ${metal} atom is heavier than ${a} ${light[0]} atom. How many times as heavy is it? Give your answer to 3 significant figures.`, marks: 1, space: 14, a: F.n(ratio), w: [['B1', `(${S3(mm)}) ÷ (${S3(light[1])}) = ${F.n(ratio)}`]] },
      { t: ['7.05.10'], q: `One molecule of ${mol} is made of ${at(i, X)} and ${at(j, Y)}. Work out its mass. Give your answer in standard form, to 3 significant figures.`, marks: 2, unit: 'g', a: `${S3(molar)} g`, w: [['M1', `${one(i, X)} + ${one(j, Y)}`], ['A1', S3(molar)]] },
      { t: MULT, q: `A ${thing} has a mass of ${grams} g. ${pc}% of its mass is ${metal}. About how many ${metal} atoms are in the ${thing}? Give your answer in standard form, to 3 significant figures.`, marks: 3, a: S3(pure / mm), w: [['M1', `${F.n(pc / 100)} × ${grams} = ${F.n(pure)} g of ${metal}`], ['M1', `${F.n(pure)} ÷ (${S3(mm)})`], ['A1', S3(pure / mm)]] },
    ] };
  });

  RS.paperQ('D05', 'countries', (r) => {
    const S2 = (v) => std(v, 2, true);
    // part (d) must give the same answer from the rounded and the unrounded answer to part (c)
    const { X, Y, den, gap, pop } = until(() => {
      const X = r.pick([['Brazil', 2.1e8, 8.5e6], ['Australia', 2.7e7, 7.7e6], ['Canada', 4e7, 1e7], ['Mexico', 1.3e8, 2e6]]), Y = r.pick([['India', 1.4e9, 3.3e6], ['Japan', 1.2e8, 3.8e5], ['Nigeria', 2.3e8, 9.2e5], ['Kenya', 5.6e7, 5.8e5], ['France', 6.8e7, 5.5e5], ['Spain', 4.8e7, 5.1e5]]), den = Y[1] / Y[2], pop = X[2] * den;
      return Y[2] < X[2] && S2(pop) === S2(X[2] * Math.round(den)) && { X, Y, den, gap: X[2] - Y[2], pop };
    }), rows = r.shuffle([X, Y]);
    return { q: 'The table shows the approximate population and area of two countries.', diagram: table([['Country', 'Population', 'Area (km^2)'], ...rows.map((c) => [c[0], S2(c[1]), S2(c[2])])], [36, 38, 38]), parts: [
      { t: ['7.05.06'], q: `Write the population of ${Y[0]} as an ordinary number.`, marks: 1, space: 0, a: big(Y[1]) },
      { t: ['7.05.10'], q: `How many square kilometres larger is ${X[0]} than ${Y[0]}? Give your answer in standard form.`, marks: 2, unit: 'km^2', a: `${std(gap, 4)} km^2`, w: [['M1', `${S2(X[2])} ${M} ${S2(Y[2])}`], ['A1', std(gap, 4)]], note: `Give M1 only for ${big(gap)}.` },
      { t: MULT, q: `Work out the average number of people for each square kilometre in ${Y[0]}. Give your answer to the nearest whole number.`, marks: 2, a: `${Math.round(den)}`, w: [['M1', `(${S2(Y[1])}) ÷ (${S2(Y[2])})`], ['A1', Number.isInteger(+den.toFixed(6)) ? `${Math.round(den)}` : `${F.n(Math.floor(den * 10) / 10)}… = ${Math.round(den)} to the nearest whole number`]] },
      { t: MULT, needs: [2], q: `Imagine that ${X[0]} had as many people for each square kilometre as ${Y[0]}. What would its population be? Give your answer in standard form, to 2 significant figures.`, marks: 2, a: S2(pop), w: [['M1', `${Math.round(den)} × ${S2(X[2])}`], ['A1', S2(pop)]], note: FT },
    ] };
  });
})();
