/* Unstuck. Copyright (c) 2026 Mr Dholakia. All rights reserved. See LICENSE. */
/* Scholarship Paper 1, slots A09 to A13: indices and surds, percentage changes, ratio and mixtures, speed, averages. */
(function () {
  const RS = window.RS, F = RS.fmt, { SHADE } = RS.PK, M = F.MINUS;
  /** keep making versions until one passes */
  const until = (make, ok) => { for (let i = 0; i < 20000; i++) { const v = make(); if (ok(v)) return v; } throw new Error('no version found'); };
  /** proof in code: stop if an answer does not fit when it is put back into the question */
  const check = (ok, what) => { if (!ok) throw new Error('check failed: ' + what); };
  const near = (a, b) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a), Math.abs(b)), whole = (v) => near(v, Math.round(v));
  const range = (a, b, s = 1) => Array.from({ length: Math.floor((b - a) / s) + 1 }, (_, i) => a + i * s);
  const two = (r) => r.shuffle(['Amara', 'Ben', 'Chloe', 'Dev', 'Ella', 'Finn', 'Grace', 'Hari', 'Isla', 'Kai', 'Leah', 'Maya', 'Noah', 'Priya', 'Zara']).slice(0, 2);
  /** the multiplier for a change of c per cent, as a fraction in its simplest form */
  const mult = (c) => F.frac(100 + c, 100);
  const change = (c) => `${F.n(Math.abs(c))}% ${c > 0 ? 'increase' : 'decrease'}`;
  /** minutes as hours, 1{1|2}, with the word */
  const hrs = (m) => F.mixed(m, 60), hrsW = (m) => hrs(m) + (m <= 60 ? ' hour' : ' hours');
  const clock = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;

  /* ---------------- A09 indices and surds (4) ---------------- */
  RS.paperQ('A09', 'fraction-power', (r) => {
    const [b, a] = r.pick([[2, 3], [3, 2], [3, 2], [4, 3]]), [p, q] = until(() => [r.pick([2, 3, 4, 5, 10]), r.pick([2, 3, 4, 5, 10])], ([x, y]) => F.gcd(x, y) === 1 && (b < 4 || x * y === 6));
    check(near((p ** b / q ** b) ** (-a / b), q ** a / p ** a), 'power');
    const [c, i, j] = r.pick([[2, 2, 3], [2, 3, 2], [2, 3, 4], [2, 4, 3], [2, 2, 5], [2, 5, 2], [3, 2, 3], [3, 3, 2], [3, 3, 4], [5, 2, 3], [5, 3, 2]]), under = r.chance(0.4), I = c ** i, J = c ** j;
    const v = until(() => { const k = r.nz(-6, 8), l = under ? 0 : r.nz(-6, 8); return { k, l, x: under ? -i * k / (i + j) : (j * l - i * k) / (i - j) }; }, (z) => Number.isInteger(z.x) && z.x !== 0 && z.k !== z.l && Math.abs(z.x) < 16 && (under || z.k * i !== z.l * j));
    const { k, l, x } = v; check(near(i * (x + k), under ? -j * x : j * (x + l)), 'equation in a power');
    const L = `x ${F.signed(k)}`, R = `x ${F.signed(l)}`, eq = `${I}^{${L}} = ${under ? `{1|${J}^x}` : `${J}^{${R}}`}`, lin = `${i}x ${F.signed(i * k)}`, rin = under ? `${M}${j}x` : `${j}x ${F.signed(j * l)}`;
    const co = under ? i + j : i - j, rhs = under ? -i * k : j * l - i * k;
    return { parts: [
      { t: ['7.03.12'], s: ['S.06.01'], solo: true, q: `Work out ({${p ** b}|${q ** b}})^{${M}${a}/${b}}. Give your answer as a fraction.`, marks: 2, a: F.frac(q ** a, p ** a), w: [['M1', `The negative power turns the fraction over: ({${q ** b}|${p ** b}})^{${a}/${b}}`], ['A1', `${b === 4 ? 'The fourth root' : b === 3 ? 'The cube root' : 'The square root'} is {${q}|${p}}, then ({${q}|${p}})^${a} = {${q ** a}|${p ** a}}`]], note: `Also give M1 for ({${p}|${q}})^{${M}${a}} or ({${p}|${q}})^${a}. Accept any equal form.` },
      { t: ['7.03.12'], s: ['S.06.02'], solo: true, q: `Solve ${eq}.`, marks: 2, a: `x = ${F.n(x)}`, w: [['M1', `As powers of ${c}: ${c}^{${lin}} = ${c}^{${rin}}`], ['A1', `${lin} = ${rin}, so ${co < 0 ? `${F.term(-co, 'x')} = ${F.n(-rhs)}` : `${F.term(co, 'x')} = ${F.n(rhs)}`}${Math.abs(co) === 1 ? '' : ` and x = ${F.n(x)}`}`]], note: `Give M1 for writing both sides correctly as powers of ${c}, even without brackets multiplied out.` },
    ] };
  });

  RS.paperQ('A09', 'surd-rectangle', (r) => {
    const { k, a, b } = until(() => { const [a, b] = r.pick([[4, 2], [5, 3], [6, 2], [6, 4], [7, 3], [7, 5], [8, 2], [8, 4], [9, 5]]); return { k: r.pick([2, 3, 5, 6, 7]), a, b }; }, (z) => z.a * z.a * z.k <= 250);
    const A = a * a * k, B = b * b * k, s = (a + b) / 2, d = k * s * s - k * a * b; check(near((Math.sqrt(A) + Math.sqrt(B)) ** 2 / 4 - Math.sqrt(A * B), d), 'square less rectangle');
    const W = 52, H = Math.max(14, W * b / a), dia = { w: W + 18, h: H + 9, draw(g) { g.poly([[1, 1], [1 + W, 1], [1 + W, 1 + H], [1, 1 + H]], { fill: SHADE, w: 0.4 }); g.text(`√${A} cm`, 1 + W / 2, H + 5.5, { size: 10 }); g.text(`√${B} cm`, W + 3, 1 + H / 2, { size: 10, align: 'left' }); } };
    return { q: `A rectangle is √${A} cm long and √${B} cm wide.`, side: true, diagram: dia, parts: [
      { t: ['7.12.01'], s: ['S.06.03'], solo: true, q: 'Work out the perimeter of the rectangle. Give your answer in the form a√b, where a and b are whole numbers and b is as small as possible.', marks: 2, unit: 'cm', a: `${2 * (a + b)}√${k} cm`, w: [['M1', `√${A} = √${a * a} × √${k} = ${a}√${k}  or  √${B} = √${b * b} × √${k} = ${b}√${k}`], ['A1', `2 × (${a}√${k} + ${b}√${k}) = ${2 * (a + b)}√${k}`]] },
      { t: ['7.12.01'], s: ['S.06.03'], solo: true, needs: [0], q: 'A square has the same perimeter as the rectangle. How much greater is the area of the square than the area of the rectangle?', marks: 2, unit: 'cm^2', a: `${d} cm^2`, w: [['M1', `Side of the square = ${2 * (a + b)}√${k} ÷ 4 = ${s}√${k}, so its area is ${s * s} × ${k} = ${s * s * k}`], ['A1', `Rectangle: ${a}√${k} × ${b}√${k} = ${a * b * k}, and ${s * s * k} ${M} ${a * b * k} = ${d}`]], note: `Give M1 for either area correct (${s * s * k} or ${a * b * k}). Follow through for the M1 from the perimeter in part (a).` },
    ] };
  });

  RS.paperQ('A09', 'powers-as-letters', (r) => {
    const [B, u, v] = r.pick([[2, 3, 5], [2, 5, 3], [2, 3, 7], [2, 7, 3], [2, 5, 7], [3, 2, 5], [3, 5, 2], [3, 2, 7], [3, 7, 2], [5, 2, 3], [5, 3, 2], [5, 2, 7]]), up = r.chance(0.5);
    const z = until(() => ({ i: r.int(1, 3), j: r.int(1, 2), c: r.pick([-2, -1, 1, 2, 3]) }), (o) => { const n = u ** o.i * v ** o.j * B ** Math.max(o.c, 0); return o.i + o.j > 2 && n <= 400 && n >= 30; });
    const { i, j, c } = z, top = u ** i * v ** j, N = top * B ** c, aa = Math.log(u) / Math.log(B), bb = Math.log(v) / Math.log(B), ans = `${F.term(i, 'a')} + ${F.term(j, 'b')} ${F.signed(c)}`;
    check(near(B ** (i * aa + j * bb + c), N), 'power in a and b'); check(near(B ** (up ? 2 * aa - bb : aa - 2 * bb), up ? u * u / v : u / (v * v)), 'difference of powers');
    const shown = F.frac(top * B ** Math.max(c, 0), B ** Math.max(-c, 0)), prod = `${u}${i > 1 ? '^' + i : ''} × ${v}${j > 1 ? '^' + j : ''}`;
    return { q: `${B}^a = ${u} and ${B}^b = ${v}.`, parts: [
      { t: ['7.03.10'], s: ['S.06.01'], solo: true, q: `Work out the value of ${B}^{a + b}.`, marks: 1, a: String(u * v), w: [['B1', `${B}^a × ${B}^b = ${u} × ${v} = ${u * v}`]] },
      { t: ['7.03.12'], s: ['S.06.01'], solo: true, q: `Work out the value of ${B}^{${up ? `2a ${M} b` : `a ${M} 2b`}}. Give your answer as a fraction.`, marks: 1, a: up ? `{${u * u}|${v}}` : `{${u}|${v * v}}`, w: [['B1', up ? `(${B}^a)^2 ÷ ${B}^b = ${u}^2 ÷ ${v} = {${u * u}|${v}}` : `${B}^a ÷ (${B}^b)^2 = ${u} ÷ ${v}^2 = {${u}|${v * v}}`]], note: 'Accept any equal form.' },
      { t: ['7.03.12'], s: ['S.06.01'], solo: true, q: `Write ${shown} as a single power of ${B}. Give the power in terms of a and b.`, marks: 2, a: `${B}^{${ans}}`, w: [['M1', c > 0 ? `${shown} = ${prod} × ${B}${c > 1 ? '^' + c : ''}` : `${shown} = ${prod} ÷ ${B}${c < -1 ? '^' + -c : ''}`], ['A1', `= ${B}^{${F.term(i, 'a')}} × ${B}^{${F.term(j, 'b')}} ${c > 0 ? '×' : '÷'} ${F.pow(String(B), Math.abs(c))} = ${B}^{${ans}}`]], note: 'The terms in the power can be in any order.' },
    ] };
  });

  /* ---------------- A10 percentage changes (4) ---------------- */
  // two changes with a whole-number overall percentage, undone by a whole, half or third percentage. m: 10 000 times the overall multiplier
  const PAIRS = range(5, 100, 5).flatMap((up) => range(5, 60, 5).map((dn) => { const m = (100 + up) * (100 - dn); return { up, dn, m, net: m / 100 - 100 }; })).filter((v) => v.net !== 0 && Number.isInteger(v.net) && Math.abs(v.net) <= 60 && v.m !== 4800 && (2e6 % v.m === 0 || 3e6 % v.m === 0));
  RS.paperQ('A10', 'back-to-the-start', (r) => {
    const net = r.pick([...new Set(PAIRS.map((z) => z.net))]), v = r.pick(PAIRS.filter((z) => z.net === net)), bk = 1e6 - 100 * v.m, back = F.mixed(Math.abs(bk), v.m), wayB = bk > 0 ? 'increase' : 'decrease', first = r.chance(0.5), [c1, c2] = first ? [v.up, -v.dn] : [-v.dn, v.up], K = r.pick([['The price of a concert ticket', 'price'], ['The number of members of a chess club', 'number of members'], ['The value of an old map', 'value'], ['The price of a train ticket', 'price']]);
    check(near((100 + c1) * (100 + c2) / 1e4 * (1 + bk / v.m / 100), 1), 'back to the start');
    const verb = (c) => `${c > 0 ? 'goes up' : 'goes down'} by ${Math.abs(c)}%`;
    return { q: `${K[0]} ${verb(c1)}. Later the new ${K[1]} ${verb(c2)}.`, parts: [
      { t: ['7.19.04'], s: ['S.07.01'], solo: true, q: `Work out the overall percentage change in the ${K[1]}. Say whether it is an increase or a decrease.`, marks: 2, a: change(v.net), w: [['M1', `${mult(c1)} × ${mult(c2)} = ${mult(v.net)}`], ['A1', `${mult(v.net)} = ${100 + v.net}%, so it is a change of ${Math.abs(v.net)}%: ${v.net > 0 ? 'an increase' : 'a decrease'}`]], note: `Working with a starting ${K[1]} of 100 is also a correct method. ${Math.abs(c1 + c2) === 0 ? 'No change' : change(c1 + c2)}, from adding the percentages, earns no marks.` },
      { t: ['7.19.04'], s: ['S.07.01', 'S.07.03'], solo: true, needs: [0], q: `What single percentage change would now take the ${K[1]} back to where it started? Say whether it is an increase or a decrease.`, marks: 2, a: `${back}% ${wayB}`, w: [['M1', `Multiplier = 1 ÷ ${mult(v.net)} = ${F.frac(10000, v.m)}`], ['A1', `${F.frac(10000, v.m)} = ${F.mixed(1e6, v.m)}%, so ${bk > 0 ? 'an increase' : 'a decrease'} of ${back}%`]], note: `${change(-v.net)} is a mistake: the percentage is of the new ${K[1]}, not the old one. Working from 100, such as ${Math.abs(v.net)} ÷ ${100 + v.net}, is also a correct method. Follow through for the M1 from part (a).` },
    ] };
  });

  RS.paperQ('A10', 'stretched-rectangle', (r) => {
    const v = until(() => { const p = 5 * r.int(2, 16), q = 5 * r.int(2, 12); return { p, q, net: (100 + p) * (100 - q) / 100 - 100 }; }, (z) => Number.isInteger(z.net) && z.net !== 0 && z.p !== z.q && Math.abs(z.net) <= 50), { p, q, net } = v;
    const x = 10 * r.int(1, 8), down = x * x / 100; check(near((1 + x / 100) * (1 - x / 100), 1 - down / 100), 'same change both ways'); check(range(1, 99).filter((n) => near(n * n, 100 * down)).join() === String(x), 'only one x');
    return { parts: [
      { t: ['7.19.04'], s: ['S.07.01'], solo: true, q: `The length of a rectangle is increased by ${p}% and its width is decreased by ${q}%. Work out the percentage change in its area. Say whether it is an increase or a decrease.`, marks: 2, a: change(net), w: [['M1', `${mult(p)} × ${mult(-q)} = ${mult(net)}`], ['A1', `${mult(net)} = ${100 + net}%, so the area has ${net > 0 ? 'increased' : 'decreased'} by ${Math.abs(net)}%`]], note: 'Choosing a length and a width, such as 10 cm by 10 cm, is also a correct method.' },
      { t: ['7.19.04'], s: ['S.07.03'], solo: true, q: `The length of a different rectangle is increased by x% and its width is decreased by x%. Its area goes down by ${down}%. Work out the value of x.`, marks: 2, a: `x = ${x}`, w: [['M1', `(1 + {x|100})(1 ${M} {x|100}) = ${mult(-down)}`], ['', `1 ${M} ({x|100})^2 = ${mult(-down)}, so ({x|100})^2 = {${down}|100}`], ['A1', `{x|100} = {${x / 10}|10}, so x = ${x}`]], note: `Also give M1 for (100 + x)(100 ${M} x) = ${100 * (100 - down)}. x is positive because the length is increased. An answer found by trying values and checked earns full marks.` },
    ] };
  });

  RS.paperQ('A10', 'two-years-of-change', (r) => {
    const K = r.pick([{ w: 'visitors to a museum', u: 'visitors', o: 'visitors to a castle' }, { w: 'trees in a wood', u: 'trees', o: 'trees in an orchard' }, { w: 'people living in a village', u: 'people', o: 'people living on an island' }]);
    const v = until(() => { const c1 = r.pick([-40, -30, -25, -20, -10, 10, 20, 25, 30, 40, 50, 60]), c2 = r.pick([-50, -40, -25, -20, -10, 10, 20, 25, 40, 50]), O = 100 * r.int(3, 24); return { c1, c2, O, mid: O * (100 + c1) / 100, V: O * (100 + c1) * (100 + c2) / 1e4 }; }, (z) => z.c1 * z.c2 < 0 && z.c1 !== -z.c2 && Number.isInteger(z.mid) && Number.isInteger(z.V) && z.V % 10 === 0 && z.V !== z.O && (100 + z.c1) * (100 + z.c2) / F.gcd((100 + z.c1) * (100 + z.c2), 1e4) <= 36);
    const { c1, c2, O, mid, V } = v, g = r.pick([10, 20, 25, 30, 40, 50, 60, -10, -20, -25, -30, -40, -50]), h = F.gcd(100, 100 + g), d = 100 / h, n = (100 + g) / h;
    const s = 10 * until(() => r.pick([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20, 30, 40, 50]), (e) => e * 10 * d * d >= 400 && e * 10 * Math.max(d, n) ** 2 <= 9000), A = s * d * d, B = s * n * n;
    check(near(O * (1 + c1 / 100) * (1 + c2 / 100), V) && near(A * (1 + g / 100) ** 2, B), 'two years');
    const did = (c) => `${c > 0 ? 'went up' : 'went down'} by ${Math.abs(c)}%`;
    return { parts: [
      { t: ['7.19.09'], s: ['S.07.02'], solo: true, q: K.u === 'visitors' ? `The number of visitors to a museum ${did(c1)} from the first year to the second year, and then ${did(c2)} from the second year to the third year. There were ${V} visitors in the third year. How many visitors were there in the first year?` : `The number of ${K.w} ${did(c1)} in one year and then ${did(c2)} in the next year. There are now ${V} ${K.u}. How many were there at the start of the two years?`, marks: 2, unit: K.u, a: `${O} ${K.u}`, w: [['M1', `${mult(c1)} × ${mult(c2)} = ${F.frac((100 + c1) * (100 + c2), 1e4)}, then ${V} ÷ ${F.frac((100 + c1) * (100 + c2), 1e4)}`], ['A1', `= ${O}`]], note: `Working back one year at a time, ${V} ÷ ${mult(c2)} = ${mid} and then ${mid} ÷ ${mult(c1)}, is also a correct method.` },
      { t: ['7.19.04'], s: ['S.07.03'], solo: true, q: `The number of ${K.o} ${g > 0 ? 'went up' : 'went down'} by the same percentage in each of two years. It changed from ${A} to ${B} in the two years. Work out the percentage ${g > 0 ? 'increase' : 'decrease'} each year.`, marks: 2, unit: '%', a: `${Math.abs(g)}%`, w: [['M1', `Multiplier for two years = {${B}|${A}} = {${n * n}|${d * d}}, so for one year it is √({${n * n}|${d * d}}) = {${n}|${d}}`], ['A1', `{${n}|${d}} = ${100 + g}%, so ${g > 0 ? 'an increase' : 'a decrease'} of ${Math.abs(g)}%`]], note: `Halving the total change of ${F.n(F.round(Math.abs(B / A - 1) * 100, 2))}% earns no marks.` },
    ] };
  });

  /* ---------------- A11 ratio and mixtures (4) ---------------- */
  RS.paperQ('A11', 'tiles-taken-out', (r) => {
    const v = until(() => { const [p, q, s, t] = [r.int(1, 7), r.int(2, 7), r.int(2, 7), r.int(2, 9)], f = r.int(3, 5); let R = p * s, B = q * s, G = q * t; const h = F.gcd(F.gcd(R, B), G); R /= h; B /= h; G /= h; return { p, q, s, t, f, R, B, G, now: (R + B) / (f - 1) }; },
      (z) => z.q !== z.s && F.gcd(z.p, z.q) === 1 && F.gcd(z.s, z.t) === 1 && Number.isInteger(z.now) && z.now < z.G && Math.max(z.R, z.B, z.G) <= 40 && z.G / F.gcd(z.G, z.now) <= 12 && z.R !== z.G);
    const { p, q, s, t, f, R, B, G, now } = v, [c1, c2, c3] = r.pick([['red', 'blue', 'green'], ['black', 'white', 'gold'], ['pink', 'yellow', 'silver'], ['orange', 'purple', 'white']]), L = F.lcm(q, s), ans = F.frac(G - now, G), part = { 3: 'one third', 4: 'one quarter', 5: 'one fifth' }[f];
    check(R * q === B * p && B * t === G * s && near(now / (R + B + now), 1 / f), 'tiles');
    return { q: `A box contains only ${c1}, ${c2} and ${c3} tiles.\n${c1} tiles : ${c2} tiles = ${p} : ${q}\n${c2} tiles : ${c3} tiles = ${s} : ${t}`, parts: [
      { t: ['7.14.04'], s: ['S.08.01'], solo: true, q: `Write the ratio of ${c1} tiles to ${c2} tiles to ${c3} tiles. Give it in its simplest form.`, marks: 2, a: `${R} : ${B} : ${G}`, w: [['M1', `Make ${c2} the same in both ratios: ${p * L / q} : ${L} and ${L} : ${t * L / s}`], ['A1', `${p * L / q} : ${L} : ${t * L / s}${L === B ? '' : ` = ${R} : ${B} : ${G}`}`]] },
      { t: ['7.14.04'], s: ['S.08.01'], solo: true, needs: [0], q: `Some of the ${c3} tiles are taken out. Now exactly ${part} of the tiles in the box are ${c3}. What fraction of the ${c3} tiles were taken out?`, marks: 2, a: ans, w: [['M1', `The ${R + B} parts that are ${c1} or ${c2} are now {${f - 1}|${f}} of the box, so ${c3} is now ${R + B} ÷ ${f - 1} = ${now} ${now === 1 ? 'part' : 'parts'}`], ['A1', `${G} ${M} ${now} = ${G - now} ${G - now === 1 ? 'part was' : 'parts were'} taken out of ${G}, which is ${ans}`]], note: 'Accept any equal fraction. Choosing a number of tiles that fits the ratio is also a correct method. Follow through for the M1 from part (a).' },
    ] };
  });

  RS.paperQ('A11', 'fruit-drinks', (r) => {
    const fruit = r.pick(['orange', 'apple', 'mango', 'cherry']), v = until(() => { const o = { V1: r.int(2, 12), V2: r.int(2, 12), p: 5 * r.int(2, 9), q: 5 * r.int(8, 18), z: r.pick([0, 0, 5, 10, 100]), g: 5 * r.int(2, 16) }; const J = (o.V1 * o.p + o.V2 * o.q) / 100, V = o.V1 + o.V2; return Object.assign(o, { J, V, mix: 100 * J / V, x: (100 * J - o.g * V) / (o.g - o.z) }); },
      (o) => o.V1 !== o.V2 && o.q >= o.p + 20 && o.g !== o.z && Number.isInteger(o.mix) && whole(o.J * 10) && Number.isInteger(o.x) && o.x > 0 && o.x <= o.V && o.mix !== (o.p + o.q) / 2 && o.x !== o.V1 && o.x !== o.V2);
    const { V1, V2, p, q, z, g, V, mix, x } = v, J = F.round(v.J, 2), what = z === 0 ? 'water' : z === 100 ? `pure ${fruit} juice` : `a third drink that is ${z}% ${fruit} juice`; check(near((J + z * x / 100) / (V + x), g / 100), 'drinks');
    const N = (a) => F.n(F.round(a, 4)), lit = (n) => n + (n === 1 ? ' litre' : ' litres'), jx = z === 0 ? '' : z === 100 ? ' + x' : ` + ${N(z / 100)}x`, [cl, cr] = z < g ? [F.round((g - z) / 100, 4), F.round(J - g * V / 100, 4)] : [F.round((z - g) / 100, 4), F.round(g * V / 100 - J, 4)];
    return { q: `${lit(V1)} of a drink that is ${p}% ${fruit} juice is mixed with ${lit(V2)} of a drink that is ${q}% ${fruit} juice.`, parts: [
      { t: ['7.19.03'], s: ['S.07.04'], solo: true, q: `What percentage of the mixture is ${fruit} juice?`, marks: 2, unit: '%', a: `${mix}%`, w: [['M1', `Juice: ${N(p / 100)} × ${V1} + ${N(q / 100)} × ${V2} = ${N(V1 * p / 100)} + ${N(V2 * q / 100)} = ${N(J)} litres`], ['A1', `${N(J)} out of ${V} litres = ${mix}%`]], note: `${N((p + q) / 2)}%, the mean of ${p}% and ${q}%, earns no marks: there are different amounts of the two drinks.` },
      { t: ['7.19.03'], s: ['S.07.04'], solo: true, needs: [0], q: `Some ${what} is now added to the mixture, so that ${g}% of the new mixture is ${fruit} juice. How many litres are added?`.replace('Some a third', 'Some of a third'), marks: 2, unit: 'litres', a: lit(x), w: z === 0 ? [['M1', `The ${N(J)} litres of juice are now ${g}% of the total, so the total is ${N(J)} ÷ ${N(g / 100)} = ${V + x} litres`], ['A1', `${V + x} ${M} ${V} = ${x}`]] : [['M1', `With x litres added: ${N(J)}${jx} = ${N(g / 100)}(${V} + x)`], ['A1', `${N(cl)}x = ${N(cr)}, so x = ${x}`]], note: 'Follow through for the M1 from the amount of juice in part (a).' },
    ] };
  });

  RS.paperQ('A11', 'same-to-both', (r) => {
    const K = r.pick([{ at: 'on a boat', a: 'adults', b: 'children', inn: 'get on', out: 'get off' }, { at: 'in a park', a: 'dogs', b: 'people', inn: 'come in', out: 'leave' }, { at: 'in a sports hall', a: 'coaches', b: 'players', inn: 'come in', out: 'leave' }, { at: 'in a car park', a: 'vans', b: 'cars', inn: 'come in', out: 'leave' }]);
    const v = until(() => { const o = { a: r.int(1, 7), b: r.int(2, 9), n: r.int(2, 14), g: r.pick([-1, 1]) * r.int(3, 16) }, X = o.a * o.n + o.g, Y = o.b * o.n + o.g, h = F.gcd(X, Y); return Object.assign(o, { X, Y, c: X / h, d: Y / h }); }, (o) => o.a < o.b && F.gcd(o.a, o.b) === 1 && o.X > 1 && o.d <= 9 && o.a * o.n <= 40 && o.b * o.n <= 90 && o.b * o.n >= 12 && !(o.a === o.c && o.b === o.d));
    const { a, b, n, g, X, Y, c, d } = v, G = Math.abs(g), go = g > 0 ? K.inn : K.out, ok = range(1, 400).filter((m) => a * m + g > 0 && (a * m + g) * d === (b * m + g) * c); check(ok.join() === String(n), 'same to both');
    const T = (k) => F.term(k, 'n'), br = (k, e) => (k === 1 ? e : `${k}(${e})`), s = F.signed(g), cf = a * d - b * c, rh = g * (c - d);
    return { q: `The ratio of ${K.a} to ${K.b} ${K.at} is ${a} : ${b}. Then ${G} more ${K.a} and ${G} more ${K.b} ${go}. The ratio of ${K.a} to ${K.b} is now ${c} : ${d}.`.replace(/(\d+) more (\w+) and \d+ more (\w+) (get off|leave)/, '$1 $2 and $1 $3 $4'), parts: [
      { t: ['7.14.04'], s: ['S.08.01'], solo: true, q: `How many ${K.a} were there at the start?`, marks: 3, unit: K.a, a: `${a * n} ${K.a}`, w: [['M1', `At the start there are ${T(a)} and ${T(b)}. Now there are ${T(a)} ${s} and ${T(b)} ${s}`], ['M1', `${br(d, `${T(a)} ${s}`)} = ${br(c, `${T(b)} ${s}`)}, so ${F.term(Math.abs(cf), 'n')} = ${rh / Math.sign(cf)}${Math.abs(cf) === 1 ? '' : ` and n = ${n}`}`], ['A1', a === 1 ? `There were ${n} ${K.a}` : `${a} × ${n} = ${a * n}`]], note: `Check: ${a * n} and ${b * n} become ${X} and ${Y}. Another method: the difference does not change, so scale both ratios until their differences are equal.` },
      { t: ['7.14.04'], s: ['S.08.01', 'S.16.03'], solo: true, q: `After this, equal numbers of ${K.a} and ${K.b} keep arriving. Can the ratio of ${K.a} to ${K.b} ever become 1 : 1? Explain your answer.`, marks: 1, space: 14, line: false, a: 'No, because the difference between the two numbers never changes', w: [['B1', `No. The same number is added to both, so there are always ${(b - a) * n} more ${K.b} than ${K.a}. A ratio of 1 : 1 needs equal numbers`]], note: 'The reason must say that the difference stays the same (the number is not needed). “No, there are more ' + K.b + '” is not enough.' },
    ] };
  });

  /* ---------------- A12 speed and time (5) ---------------- */
  // u up, v down: the average speed for equal distances has at most 1 decimal place. No speed is 2u, which part (c) uses
  const HILL = range(6, 12).map((u) => ({ u, d: range(u + 2, 30).filter((v) => v !== 2 * u).map((v) => ({ v, m: F.round(2 * u * v / (u + v), 1) })).filter((z) => near(z.m * (u + z.v), 2 * u * z.v) && (whole(2 * z.m) || whole(5 * z.m))) })).flatMap((z) => z.d.flatMap((A) => z.d.filter((B) => B !== A && A.m !== B.v).map((B) => ({ u: z.u, A, B }))));
  RS.paperQ('A12', 'up-and-down-hill', (r) => {
    const { u, A, B } = r.pick(r.chance(0.5) ? HILL.filter((z) => z.u === 6) : HILL.filter((z) => z.u > 6)), n = r.name();
    const L1 = F.lcm(u, A.v); let L2 = u; while (!whole(2 * L2 / B.m)) L2 += u; const t1 = L1 / u, t2 = L1 / A.v, T = Math.round(2 * L2 / B.m), tu = L2 / u;
    check(near(2 * L1 / (t1 + t2), A.m) && near(2 * L2 / (L2 / u + L2 / B.v), B.m), 'average speed'); const h = (k) => k + (k === 1 ? ' hour' : ' hours');
    return { q: `${n} cycles from home to the top of a hill at an average speed of ${u} km/h, and then goes home along the same road.`, parts: [
      { t: ['7.15.06'], s: ['S.09.01'], solo: true, q: `On Saturday the average speed on the way home is ${A.v} km/h. Work out the average speed for the whole ride, there and back.`, marks: 2, unit: 'km/h', a: `${A.m} km/h`, w: [['M1', `Choose a distance, such as ${L1} km each way: ${L1} ÷ ${u} = ${h(t1)} and ${L1} ÷ ${A.v} = ${h(t2)}`], ['A1', `Total distance ÷ total time = ${2 * L1} ÷ ${t1 + t2} = ${A.m}`]], note: `Any distance, or a letter for the distance, gives the same answer. ${F.n((u + A.v) / 2)} km/h, the mean of the two speeds, earns no marks.` },
      { t: ['7.15.06'], s: ['S.09.01'], solo: true, q: `On Sunday the average speed for the whole ride is ${B.m} km/h. Work out the average speed on the way home.`, marks: 2, unit: 'km/h', a: `${B.v} km/h`, w: [['M1', `With ${L2} km each way, the whole ride takes ${2 * L2} ÷ ${B.m} = ${h(T)} and the way there takes ${L2} ÷ ${u} = ${h(tu)}`], ['A1', `The way home takes ${h(T - tu)}: ${L2} ÷ ${T - tu} = ${B.v}`]], note: 'Any distance, or a letter for the distance, can be used.' },
      { t: ['7.15.06'], s: ['S.09.01', 'S.16.03'], solo: true, q: `${n} still cycles to the top of the hill at ${u} km/h. Explain why the average speed for the whole ride can never be ${2 * u} km/h.`, marks: 1, space: 16, line: false, a: `The ride there would use up all the time`, w: [['B1', `The whole ride is twice as long as the ride there. At twice the speed, it would take the same time as the ride there. So there would be no time left for the way home`]], note: `The answer must compare times. “It would have to be too fast” is not enough. Also accept a correct equation that has no solution, such as {1|${u}} + {1|v} = {2|${2 * u}}.` },
    ] };
  });

  /** two trains side by side: the lower one (A) goes right, the upper one (B) goes left if they are meeting, or right if it is being overtaken */
  const trains = (LA, LB, meet) => {
    const k = 52 / Math.max(LA, LB), a = LA * k, b = LB * k, w = 122, mid = 61, INK = [60, 68, 80];
    const one = (d, x0, x1, y, t, right) => { const n = 3.5; d.poly(right ? [[x0, y], [x1 - n, y], [x1, y + 3], [x1, y + 6], [x0, y + 6]] : [[x0 + n, y], [x1, y], [x1, y + 6], [x0, y + 6], [x0, y + 3]], { fill: SHADE, w: 0.4 }); d.text(t, (x0 + x1) / 2, y + 3.1, { size: 8.5 });
      const s = right ? 1 : -1, tail = right ? x1 + 2 : x0 - 2, tip = tail + 7 * s, m = y + 3; d.line(tail, m, tip, m, { w: 0.5, color: INK }); d.line(tip, m, tip - 1.8 * s, m - 1.2, { w: 0.5, color: INK }); d.line(tip, m, tip - 1.8 * s, m + 1.2, { w: 0.5, color: INK }); d.line(0, y + 7, w, y + 7, { w: 0.25, color: INK }); };
    return { w, h: 19, draw(d) { if (meet) one(d, mid, mid + b, 1, `Train B, ${LB} m`, false); else one(d, mid, mid + b, 1, `Train B, ${LB} m`, true); one(d, mid - a, mid, 11, `Train A, ${LA} m`, true); } };
  };
  RS.paperQ('A12', 'passing-trains', (r) => {
    const meet = r.chance(0.5), v = until(() => { const o = { v1: 5 * r.int(4, 11), v2: 5 * r.int(2, 9), t: r.int(4, 11), LB: 10 * r.int(9, 32) }; o.LA = o.v1 * o.t; o.rel = meet ? o.v1 + o.v2 : o.v1 - o.v2; o.T = (o.LA + o.LB) / o.rel; return o; }, (o) => o.rel >= 10 && o.LA >= 100 && o.LA <= 320 && o.LA % 10 === 0 && o.LA !== o.LB && Number.isInteger(o.T) && o.T >= 5 && o.T <= 60 && o.T !== o.t && o.v1 !== o.v2);
    const { v1, v2, t, LA, LB, rel, T } = v, k1 = v1 * 3.6, k2 = v2 * 3.6; check(near((meet ? k1 + k2 : k1 - k2) / 3.6 * T, LA + LB), 'trains');
    return { q: `Train A is ${LA} m long and travels at ${k1} km/h.`, parts: [
      { t: ['7.15.02', '7.15.04'], s: ['S.09.02'], solo: true, q: 'How many seconds does the whole of train A take to go past a signal post?', marks: 2, unit: 'seconds', a: `${t} seconds`, w: [['M1', `${k1} km/h = ${k1 * 1000} ÷ 3600 = ${v1} m/s`], ['A1', `The train goes its own length: ${LA} ÷ ${v1} = ${t}`]] },
      { t: ['7.15.02', '7.15.05'], s: ['S.09.02'], solo: true, needs: [0], q: meet ? `Train B is ${LB} m long. It comes towards train A on the next track. The two trains take ${T} seconds to pass each other completely, from the moment their fronts meet, as shown, until their backs pass each other. Work out the speed of train B in km/h.` : `Train B is ${LB} m long. It is slower than train A and goes the same way on the next track. Train A takes ${T} seconds to overtake it completely, from the moment shown until the back of train A is level with the front of train B. Work out the speed of train B in km/h.`, diagram: trains(LA, LB, meet), marks: 3, space: 36, unit: 'km/h', a: `${k2} km/h`, w: [['M1', `To pass completely, ${meet ? 'the trains go' : 'train A gains'} ${LA} + ${LB} = ${LA + LB} m${meet ? ' between them' : ' on train B'}`], ['M1', `${meet ? 'Closing speed' : 'Difference in speeds'} = ${LA + LB} ÷ ${T} = ${rel} m/s`], ['A1', `Train B: ${meet ? `${rel} ${M} ${v1}` : `${v1} ${M} ${rel}`} = ${v2} m/s = ${k2} km/h`]], note: `Follow through for the method marks from ${v1} m/s in part (a). Working in km/h throughout is also correct.` },
    ] };
  });

  RS.paperQ('A12', 'catch-up-and-turn', (r) => {
    const v = until(() => { const o = { u: r.pick([4, 5, 6]), v: r.pick([10, 12, 14, 15, 16, 18, 20, 21, 24]), h: r.pick([15, 20, 30, 40, 45, 50, 60, 75, 90]), D: r.int(5, 20) };
      o.c = o.u * o.h / (o.v - o.u); o.b = o.D * 60 / o.v; o.w = o.u * (o.h + o.b) / 60; o.gap = o.D - o.w; o.m = o.gap * 60 / (o.u + o.v); o.back = o.v * o.m / 60; return o; },
    (o) => [o.c, o.b, o.m].every((x) => whole(x) && Math.round(x) % 5 === 0) && [o.w, o.gap, o.back].every((x) => whole(2 * x)) && o.c >= 10 && o.c <= 60 && o.b > o.c + 5 && o.gap >= 1 && o.back >= 0.5 && o.m >= 5);
    const { u, h, D } = v, s = v.v, c = Math.round(v.c), b = Math.round(v.b), m = Math.round(v.m), w = F.round(v.w, 2), gap = F.round(v.gap, 2), back = F.round(v.back, 2), [n1, n2] = two(r), t0 = 60 * r.int(9, 10) + r.pick([0, 0, 10, 30]), place = r.pick(['a lake', 'a farm', 'the sea', 'a castle']), the = place.replace(/^a /, 'the ');
    check(near(u * (h + c) / 60, s * c / 60), 'catch'); check(near(D - u * (h + b + m) / 60, back) && near(s * (b + m) / 60, D + back), 'second meeting');
    return { q: `${n1} leaves a house at ${clock(t0)} and walks at ${u} km/h along a path to ${place}, which is ${D} km away. ${n2} leaves the same house at ${clock(t0 + h)} and cycles along the same path at ${s} km/h.`, parts: [
      { t: ['7.15.04'], s: ['S.09.02'], solo: true, q: `At what time does ${n2} catch up with ${n1}?`, marks: 2, a: clock(t0 + h + c), w: [['M1', `${n1} is ${u} × ${hrs(h)} = ${F.mixed(u * h, 60)} km ahead at ${clock(t0 + h)}, and ${n2} gains ${s} ${M} ${u} = ${s - u} km each hour`], ['A1', `${F.mixed(u * h, 60)} ÷ ${s - u} = ${hrsW(c)}${c === 60 ? '' : ` = ${c} minutes`}, so ${clock(t0 + h + c)}`]] },
      { t: ['7.15.03'], s: ['S.09.02'], solo: true, q: `${n2} cycles on to ${the}, turns round at once and cycles back along the path at the same speed. How far from ${the} do the two of them meet again?`, marks: 3, space: 40, unit: 'km', a: `${F.n(back)} km`, w: [['M1', `${n2} gets to ${the} after ${D} ÷ ${s} = ${hrsW(b)}. By then ${n1} has walked for ${hrsW(h + b)}, which is ${F.n(w)} km, so they are ${F.n(gap)} km apart`], ['M1', `Closing speed = ${s} + ${u} = ${s + u} km/h, so they meet after ${F.n(gap)} ÷ ${s + u} = ${hrsW(m)}`], ['A1', `${n2} cycles ${s} × ${hrs(m)} = ${F.n(back)} km back from ${the}`]], note: `Another method: when they meet again, the two of them have gone ${2 * D} km altogether.` },
    ] };
  });

  /* ---------------- A13 averages (4) ---------------- */
  RS.paperQ('A13', 'mean-of-m', (r) => {
    const v = until(() => { const o = { n: r.int(5, 12), d: r.int(1, 5), k: r.int(2, 7), low: r.chance(0.5) }; o.m = o.low ? o.d * (1 + o.k * (o.n - 1)) / (o.k - 1) : o.d * (o.n - 1 + o.k) / (o.k - 1); return o; }, (o) => Number.isInteger(o.m) && o.m >= 4 && o.m <= 60 && o.m > o.d + 1);
    const { n, d, k, low, m } = v, e = (n - 1) * d, sg = low ? '+' : M, W = ['', '', '', '', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'], x = low ? m - e : m + e, left = low ? m + d : m - d, ex = `m ${low ? M : '+'} ${e}`;
    check(near((n * m - x) / (n - 1), left) && (low ? left === k * x : x === k * left) && x > 0, 'mean in m');
    return { q: `The mean of ${W[n]} numbers is m. One of the numbers is taken away. The mean of the ${W[n - 1]} numbers that are left is m ${sg} ${d}.`, parts: [
      { t: ['7.04.02'], s: ['S.15.06'], solo: true, q: 'Write an expression for the number that was taken away. Give your answer in terms of m, in its simplest form.', marks: 2, a: ex, w: [['M1', `Total before = ${n}m, and total after = ${n - 1}(m ${sg} ${d})`], ['A1', `${n}m ${M} ${n - 1}(m ${sg} ${d}) = ${n}m ${M} ${n - 1}m ${low ? M : '+'} ${e} = ${ex}`]], note: 'Give M1 for either total.' },
      { t: ['7.04.02'], s: ['S.15.06'], solo: true, needs: [0], q: low ? `The mean of the ${W[n - 1]} numbers that are left is ${k === 2 ? 'twice' : k + ' times'} the number that was taken away. Work out the value of m.` : `The number that was taken away is ${k === 2 ? 'twice' : k + ' times'} the mean of the ${W[n - 1]} numbers that are left. Work out the value of m.`, marks: 2, a: `m = ${m}`, w: low ? [['M1', `m + ${d} = ${k}(m ${M} ${e})`], ['A1', `m + ${d} = ${k}m ${M} ${k * e}, so ${F.term(k - 1, 'm')} = ${d + k * e}${k === 2 ? '' : ` and m = ${m}`}`]] : [['M1', `m + ${e} = ${k}(m ${M} ${d})`], ['A1', `m + ${e} = ${k}m ${M} ${k * d}, so ${F.term(k - 1, 'm')} = ${e + k * d}${k === 2 ? '' : ` and m = ${m}`}`]], note: 'Follow through for the M1 from the expression in part (a).' },
    ] };
  });

  RS.paperQ('A13', 'two-groups-one-leaves', (r) => {
    const K = r.pick([{ g: ['juniors', 'seniors'], p: 'people', q: 'The members of a club take a quiz marked out of 100.', one: 'member', all: 'members' }, { g: ['Year 7 pupils', 'Year 8 pupils'], p: 'pupils', q: 'Some Year 7 and Year 8 pupils take a test marked out of 100.', one: 'pupil', all: 'pupils' }]), flip = r.chance(0.5);
    const v = until(() => { const a = r.int(42, 66), b = r.int(a + 4, 84), m = r.int(a + 1, b - 1), h = F.gcd(b - m, m - a), j = (b - m) / h, s = (m - a) / h, k = r.int(1, 8), N = k * (j + s), e = r.pick([-2, -1, 1, 2]), x = m + (N - 1) * e; return { a, b, m, j, s, k, N, e, x }; },
      (o) => o.j !== o.s && Math.max(o.j, o.s) <= 7 && o.N >= 12 && o.N <= 40 && o.x >= 8 && o.x <= 98 && o.k * Math.min(o.j, o.s) > 2 && Math.abs(o.x - o.m) > 9 && o.m - o.e !== o.a && o.m - o.e !== o.b);
    const { a, b, m, j, s, k, N, e, x } = v; check(near((j * a + s * b) / (j + s), m) && near((N * m - x) / (N - 1), m - e), 'groups'); const g = flip ? K.g.slice().reverse() : K.g, [a1, a2] = flip ? [b, a] : [a, b], [d1, d2] = [Math.abs(m - a1), Math.abs(m - a2)], [n1, n2] = flip ? [s, j] : [j, s]; check(near((n1 * a1 + n2 * a2) / (n1 + n2), m), 'ratio of groups');
    { const [n, t] = e > 0 ? [s * k, b] : [j * k, a], rest = (n * t - x) / (n - 1); check(rest >= 0 && rest <= 100, 'possible scores'); }
    const A = `The mean mark of the ${g[0]} is ${a1}.`, B = `The mean mark of the ${g[1]} is ${a2}.`;
    return { q: `${K.q} ${A} ${B} The mean mark of all the ${K.all} is ${m}.`, parts: [
      { t: ['7.04.02', '7.14.04'], s: ['S.15.06'], solo: true, q: `Work out the ratio of the number of ${g[0]} to the number of ${g[1]}. Give it in its simplest form.`, marks: 2, a: `${n1} : ${n2}`, w: [['M1', `With x ${g[0]} and y ${g[1]}: ${a1}x + ${a2}y = ${m}(x + y)`], ['A1', `${F.term(d2, 'y')} = ${F.term(d1, 'x')}, so x : y = ${d2} : ${d1}${n1 === d2 ? '' : ` = ${n1} : ${n2}`}`]], note: `Also give M1 for the differences from the mean, ${d1} and ${d2}. The answer ${n2} : ${n1} is the wrong way round and earns M1 only.` },
      { t: ['7.04.02'], s: ['S.15.06'], solo: true, q: `There are ${N} ${K.all} altogether. One ${K.one}’s mark is taken out of the list. The mean of the other ${N - 1} marks is ${m - e}. What was the mark that was taken out?`, marks: 2, a: String(x), w: [['M1', `Totals: ${N} × ${m} = ${N * m} and ${N - 1} × ${m - e} = ${(N - 1) * (m - e)}`], ['A1', `${N * m} ${M} ${(N - 1) * (m - e)} = ${x}`]], note: `Quick method: ${m} ${e > 0 ? '+' : M} ${N - 1} × ${Math.abs(e)} = ${x}.` },
    ] };
  });

  RS.paperQ('A13', 'greatest-and-least', (r) => {
    /** every possible largest number for five different positive whole numbers with this total and median, by trying them all */
    const tops = (S, k) => { const out = new Set(); for (let a = 1; a < k; a++) for (let b = a + 1; b < k; b++) for (let d = k + 1; 2 * d < S - a - b - k; d++) out.add(S - a - b - k - d); return [...out]; };
    const v = until(() => { const k = r.int(5, 15), m = r.int(k - 1, k + 8), S = 5 * m, hi = S - 3 - k - (k + 1), rest = S - 3 * k + 3, lo = Math.floor(rest / 2) + 1; return { k, m, S, hi, rest, lo }; }, (o) => o.lo > o.k + 2 && o.hi > o.lo + 5), { k, m, S, hi, rest, lo } = v;
    const all = tops(S, k); check(Math.max(...all) === hi && Math.min(...all) === lo, 'greatest and least');
    const thing = r.pick(['Five different positive whole numbers', 'Five friends each have a different number of stickers. Every friend has at least one sticker. The five numbers of stickers']);
    return { q: `${thing} have a mean of ${m} and a median of ${k}.`, parts: [
      { t: ['7.04.04'], s: ['S.15.06', 'S.16.03'], solo: true, q: 'Work out the greatest possible value of the largest number.', marks: 2, a: String(hi), w: [['M1', `Total = 5 × ${m} = ${S}, and the other numbers must be as small as possible: 1, 2, ${k}, ${k + 1}`], ['A1', `${S} ${M} 1 ${M} 2 ${M} ${k} ${M} ${k + 1} = ${hi}`]], note: `Give M1 for the total ${S} with a set of numbers that has a median of ${k}, or for 1, 2, ${k}, ${k + 1}.` },
      { t: ['7.04.04'], s: ['S.15.06', 'S.16.03'], solo: true, q: 'Work out the smallest possible value of the largest number.', marks: 2, space: 30, a: String(lo), w: [['M1', `The two smallest must be as large as possible: ${k - 2} and ${k - 1}. The two largest then add up to ${S} ${M} ${k - 2} ${M} ${k - 1} ${M} ${k} = ${rest}`], ['A1', `They are different and as close as possible: ${rest - lo} and ${lo}, so the answer is ${lo}`]], note: `The numbers are ${k - 2}, ${k - 1}, ${k}, ${rest - lo}, ${lo}.` },
    ] };
  });
})();
