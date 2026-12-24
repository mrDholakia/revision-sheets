/* Unstuck. Copyright (c) 2026 Mr Dholakia. All rights reserved. See LICENSE. */
/* Calculator paper, slots C01 to C06. */
(function () {
  const RS = window.RS, F = RS.fmt, { SHADE } = RS.PK, M = F.MINUS;
  const CALC = ['6.13.01'], DP = ['7.02.02', '6.13.03', '5.06.04'], SF = ['7.02.04', '6.13.05'], INV = ['6.04.03'];
  const LIKE = ['7.03.04', '7.12.01', '7.16.01'], TERMS = ['7.03.02'], MULP = ['7.03.10', '7.12.02', '7.16.02'], DIVP = ['7.03.11', '7.12.02', '7.16.02'];
  const EXP1 = ['7.03.05'], EXP2 = ['7.12.03', '7.16.04'], FAC = ['7.12.04', '7.16.04'];
  const GAP = '________', FT = 'Follow through from their earlier answer.', SIX = 'Allow the sixth digit rounded instead of cut off.';
  /** a number with one decimal place that is not whole */
  const d1 = (r, lo, hi) => { let v; do { v = r.int(lo * 10, hi * 10); } while (v % 10 === 0); return v / 10; };
  const wholeDigits = (v) => String(Math.floor(v)).length;
  /** the first six digits of a number that is at least 1 */
  const six = (v) => { const d = 6 - wholeDigits(v); return (Math.floor(v * 10 ** d + 1e-7) / 10 ** d).toFixed(d); };
  const sf = (v, n) => { const d = n - wholeDigits(v), k = 10 ** d, x = Math.round(v * k) / k; return d > 0 ? x.toFixed(d) : String(x); };
  /** true if the display runs on past six digits, and rounding gives the same answer from the full display and from six digits */
  const long = (v, round) => { const k = v * 10 ** (6 - wholeDigits(v)), part = k - Math.floor(k); return v >= 1 && part > 0.01 && part < 0.99 && round(v) === round(+six(v)) && round(v) === round(+v.toPrecision(6)); };
  const dp = (n) => (v) => v.toFixed(n);
  const coprime = (r, lo, hi) => { let a, b; do { a = r.int(lo, hi); b = r.int(lo, hi); } while (a === b || F.gcd(a, b) > 1); return [a, b]; };

  /* ---------- C01 using a calculator ---------- */
  RS.paperQ('C01', 'display-then-round', (r) => {
    let n, p, v, a, b, c, d, u;
    do { n = r.int(20, 95); p = d1(r, 2, 6); v = Math.sqrt(n) + p * p; } while (!long(v, dp(2)) || Number.isInteger(Math.sqrt(n)));
    do { a = d1(r, 20, 70); b = d1(r, 5, 19); c = d1(r, 7, 12); d = d1(r, 2, 5); u = (a + b) / (c - d); } while (!long(u, (x) => sf(x, 3)) || Math.round((c - d) * 10) % 10 === 0);
    return { q: 'Use your calculator for this question.', parts: [
      { t: CALC, q: `Work out  ${p}^2 + √${n}.  Write down the first six digits on your display.`, marks: 1, space: 0, a: six(v), note: SIX },
      { t: DP, needs: [0], q: 'Round your answer to part (a) to 2 decimal places.', marks: 1, space: 0, a: v.toFixed(2), note: FT },
      { t: CALC, q: `Work out  {${a} + ${b}|${c} ${M} ${d}}.  Write down the first six digits on your display.`, marks: 2, a: six(u), w: [['M1', `${F.round(a + b, 1)} ÷ ${F.round(c - d, 1)}`], ['A1', six(u)]], note: SIX },
      { t: SF, needs: [2], q: 'Round your answer to part (c) to 3 significant figures.', marks: 1, space: 0, a: sf(u, 3), note: FT },
    ] };
  });

  RS.paperQ('C01', 'compare-powers', (r) => {
    const a = d1(r, 3, 9), cube = Math.round(a * 10) ** 3 / 1000;
    let b, P, N, Q;
    do { b = d1(r, 2, 4); P = Math.round(b * 10) ** 4 / 10000; N = Math.round(P * P * (1 + r.pick([-1, 1]) * r.int(2, 8) / 100)); Q = Math.sqrt(N); } while (Number.isInteger(Q) || Math.abs(P - Q) < 0.2 || !long(Q, dp(1)));
    const big = P > Q;
    return { q: 'Use your calculator for this question.', parts: [
      { t: CALC, q: `Work out  ${a}^3.  Write down all the digits on your display.`, marks: 1, space: 0, a: F.n(cube) },
      { t: SF, needs: [0], q: 'Round your answer to part (a) to 2 significant figures.', marks: 1, space: 0, a: sf(cube, 2), note: FT },
      { t: CALC, q: `Which is larger,  ${b}^4  or  √${N}?  Write down the value of each one to show how you know.`, marks: 2, a: big ? `${b}^4 is larger` : `√${N} is larger`, w: [['M1', `${b}^4 = ${F.n(P)}  or  √${N} = ${six(Q)}…`], ['A1', `${F.n(P)} ${big ? 'is more than' : 'is less than'} ${six(Q)}…, so ${big ? b + '^4' : '√' + N} is larger`]], note: 'Both values are needed for the A mark. Allow rounded values.' },
      { t: DP, needs: [2], q: `Write your value of √${N} correct to 1 decimal place.`, marks: 1, space: 0, a: Q.toFixed(1), note: FT },
    ] };
  });

  RS.paperQ('C01', 'typing-mistake', (r) => {
    const name = r.name();
    let a, b, c, v; // the wrong answer must be well away from a whole number and from a half
    const clear = () => { const f = ((a / b) * c) % 1; return f > 0.05 && f < 0.95 && Math.abs(f - 0.5) > 0.05; };
    do { a = d1(r, 40, 99); b = d1(r, 2, 5); c = d1(r, 2, 5); v = a / (b * c); } while (b === c || !long(v, dp(1)) || !clear());
    const wrong = (a / b) * c;
    return { q: `Here is a calculation:   {${a}|${b} × ${c}}`, parts: [
      { t: CALC, q: 'Work it out on your calculator. Write down the first six digits on your display.', marks: 2, a: six(v), w: [['M1', `${a} ÷ ${F.round(b * c, 2)}`], ['A1', six(v)]], note: SIX },
      { t: DP, needs: [0], q: 'Round your answer to part (a) to 1 decimal place.', marks: 1, space: 0, a: v.toFixed(1), note: FT },
      { t: ['6.13.01', '7.05.02'], pre: `${name} typed  ${a} ÷ ${b} × ${c}  and got the wrong answer, ${Math.round(wrong)} to the nearest whole number.`, q: `Explain ${name}’s mistake. Then write down what ${name} could type to get the right answer.`, marks: 2, space: 18, line: false,
        a: `${a} ÷ (${b} × ${c})`, w: [['B1', `The calculator divided by ${b} and then multiplied by ${c}, instead of dividing by all of ${b} × ${c}`], ['B1', `Type ${a} ÷ (${b} × ${c})`]], note: `Allow “they left out the brackets” for the first mark. Also allow ${a} ÷ ${b} ÷ ${c}, or the fraction key, for the second mark.` },
    ] };
  });

  /* ---------- C02 missing numbers ---------- */
  const gaps = (q, list) => ({ q, cols: 2, parts: list.map(([s, a, how, note]) => ({ t: INV, q: s, marks: 1, space: 0, line: false, a: F.n(a), w: [['B1', how + ' = ' + F.n(a)]], ...(note ? { note } : {}) })) });
  RS.paperQ('C02', 'gaps-four-operations', (r) => {
    const a = d1(r, 12, 60), b = r.int(1101, 4899) / 100, c = d1(r, 3, 9), x = r.int(1101, 4899) / 100, y = d1(r, 3, 9), z = d1(r, 11, 29), e = d1(r, 3, 9), f = d1(r, 12, 30);
    const s = F.round(a + b, 2), t = F.round(c + x, 2), p = F.round(y * z, 2), k = F.round(e * f, 2);
    return gaps('Write the missing number in each gap.', [
      [`${GAP} + ${a} = ${s}`, b, `${s} ${M} ${a}`], [`${t} ${M} ${GAP} = ${c}`, x, `${t} ${M} ${c}`],
      [`${y} × ${GAP} = ${p}`, z, `${p} ÷ ${y}`], [`${GAP} ÷ ${e} = ${f}`, k, `${f} × ${e}`]]);
  });
  RS.paperQ('C02', 'gaps-powers-roots', (r) => {
    const a = d1(r, 3, 19), b = r.not(21, 48, [30, 40]), c = r.int(11, 19), k = r.int(3, 8), m = r.not(6, 15, [10]), sq = F.round(a * a, 2);
    return gaps('Each missing number is positive. Write the missing number in each gap.', [
      [`√${GAP} = ${a}`, sq, `${a}^2`], [`${GAP}^2 = ${b * b}`, b, `√${b * b}`],
      [`${GAP}^3 = ${c ** 3}`, c, `Cube root of ${c ** 3}`], [`${k} × ${GAP}^2 = ${k * m * m}`, m, `${k * m * m} ÷ ${k} = ${m * m},  √${m * m}`]]);
  });
  RS.paperQ('C02', 'gaps-two-step', (r) => {
    const a = r.int(6, 9), b = d1(r, 3, 15), n = F.round(a * b, 1), o = d1(r, 3, 12), c = d1(r, 4, 9), d = r.int(12, 28), e = r.int(3, 8), f = d1(r, 4, 15), g = d1(r, 3, 12), [h, k] = r.pick([[2, 3], [3, 4], [2, 5], [3, 5], [5, 6], [3, 8], [5, 8]]), w = k * r.int(13, 29);
    const m = F.round(c * d, 1), t = F.round(e * f + g, 1);
    return gaps('Write the missing number in each gap.', [
      [`${m} ÷ ${GAP} = ${c}`, d, `${m} ÷ ${c}`], [`(${GAP} ${M} ${o}) × ${a} = ${n}`, F.round(b + o, 1), `${n} ÷ ${a} = ${b},  ${b} + ${o}`],
      [`${e} × ${GAP} + ${g} = ${t}`, f, `${t} ${M} ${g} = ${F.round(e * f, 1)},  ${F.round(e * f, 1)} ÷ ${e}`], [`{${h}|${k}} of ${GAP} = ${w / k * h}`, w, `${w / k * h} ÷ ${h} = ${w / k},  ${w / k} × ${k}`]]);
  });

  /* ---------- C03 ratio ---------- */
  RS.paperQ('C03', 'mixing-paint', (r) => {
    const name = r.name(), [p, q] = r.pick([[2, 5], [3, 5], [4, 5], [3, 7], [4, 7], [5, 7], [3, 8], [5, 8]]), u = r.pick([150, 200, 250, 300].filter((v) => p * v < 1000));
    const [c, d] = coprime(r, 2, 7), v = r.int(4, 12) * 10 + 5 * r.int(0, 1);
    const [e, f] = coprime(r, 2, 5), low = r.int(6, 14) * 10, high = low + r.int(1, 3) * 10, redLow = r.chance(0.5), red = e * (redLow ? low : high), blue = f * (redLow ? high : low);
    return { q: `${name} mixes paint.`, parts: [
      { t: ['7.14.01', '5.16.02'], q: `For green, ${name} mixes ${p * u} ml of blue with ${F.n(q * u / 1000)} litre${q * u === 1000 ? '' : 's'} of yellow. Write the ratio of blue to yellow in its simplest form.`, marks: 2, a: `${p} : ${q}`, w: [['M1', `${p * u} : ${q * u}`], ['A1', `Divide by ${u}: ${p} : ${q}`]] },
      { t: ['7.14.04', '5.16.03'], q: `For orange, ${name} mixes red and yellow in the ratio ${c} : ${d}. ${name} uses ${c * v} ml of red. How much yellow is needed?`, marks: 2, unit: 'ml', a: `${d * v} ml`, w: [['M1', `1 part = ${c * v} ÷ ${c} = ${v} ml`], ['A1', `${d} × ${v} = ${d * v} ml`]] },
      { t: ['7.14.04', '5.16.03'], q: `For purple, ${name} mixes red and blue in the ratio ${e} : ${f}. ${name} has ${red} ml of red and ${blue} ml of blue. What is the greatest amount of purple paint ${name} can make?`, marks: 2, space: 24, unit: 'ml', a: `${(e + f) * low} ml`,
        w: [['M1', `Red: ${red} ÷ ${e} = ${red / e}.  Blue: ${blue} ÷ ${f} = ${blue / f}`], ['', `The ${redLow ? 'red' : 'blue'} runs out first, so 1 part = ${low} ml`], ['A1', `${e + f} × ${low} = ${(e + f) * low} ml`]] },
    ] };
  });
  RS.paperQ('C03', 'farm-animals', (r) => {
    const [p, q] = coprime(r, 2, 7), g = r.int(6, 12);
    const [s, t] = coprime(r, 2, 9), k = r.int(11, 24);
    let [h, d] = coprime(r, 2, 9); if (h < d) [h, d] = [d, h]; if (h - d === 1) { h = 7; d = r.pick([3, 4, 5]); }
    const m = r.int(7, 18);
    return { q: 'These animals live on a farm.', parts: [
      { t: ['7.14.01', '5.16.02'], q: `There are ${p * g} cows and ${q * g} pigs. Simplify the ratio of cows to pigs.`, marks: 1, space: 0, a: `${p} : ${q}` },
      { t: ['7.14.03', '5.16.03'], q: `The ratio of sheep to goats is ${s} : ${t}. There are ${(s + t) * k} sheep and goats altogether. How many sheep are there?`, marks: 2, a: String(s * k), w: [['M1', `${s} + ${t} = ${s + t} parts,  ${(s + t) * k} ÷ ${s + t} = ${k}`], ['A1', `${s} × ${k} = ${s * k}`]] },
      { t: ['7.14.04', '5.16.03'], q: `The ratio of hens to ducks is ${h} : ${d}. There are ${(h - d) * m} more hens than ducks. How many hens and ducks are there altogether?`, marks: 3, a: String((h + d) * m), w: [['M1', `${h} ${M} ${d} = ${h - d} parts more, which is ${(h - d) * m} birds`], ['M1', `1 part = ${(h - d) * m} ÷ ${h - d} = ${m}`], ['A1', `${h + d} × ${m} = ${(h + d) * m}`]] },
    ] };
  });
  RS.paperQ('C03', 'map-scale', (r) => {
    const [cm, km] = r.pick([[2, 1], [4, 1], [5, 1], [5, 2], [2, 3], [5, 4]]), n = km * 100000 / cm, N = F.n(n, { sep: true });
    const [A, B] = r.shuffle(['the castle', 'the lake', 'the station', 'the campsite', 'the museum', 'the bridge']), x = d1(r, 4, 14), y = r.int(6, 17), X = F.round(x * n / 100000, 4), Y = F.round(y * n / 100000, 4);
    return { q: `On a map, ${cm} cm stands for ${km} km in real life.`, parts: [
      { t: ['7.14.02'], q: 'Write the scale of the map in the form  1 : n.', marks: 2, a: `1 : ${N}`, w: [['M1', `${km} km = ${F.n(km * 100000, { sep: true })} cm`], ['A1', `${F.n(km * 100000, { sep: true })} ÷ ${cm} = ${N},  so 1 : ${N}`]] },
      { t: ['8.06.01', '6.10.03'], q: `${A[0].toUpperCase() + A.slice(1)} and ${B} are ${x} cm apart on the map. How far apart are they in real life? Give your answer in kilometres.`, marks: 2, unit: 'km', a: `${X} km`, w: [['M1', `1 cm stands for ${km} ÷ ${cm} = ${km / cm} km`], ['A1', `${x} × ${km / cm} = ${X} km`]] },
      { t: ['8.06.01', '6.10.03'], q: `A footpath is ${Y} km long in real life. How long is it on the map?`, marks: 2, unit: 'cm', a: `${y} cm`, w: [['M1', `${Y} ÷ ${km / cm}`], ['A1', `${y} cm`]] },
    ] };
  });

  /* ---------- C04 sequences ---------- */
  RS.paperQ('C04', 'fill-the-gaps', (r) => {
    const s = r.int(3, 20), d = d1(r, 2, 9), up = r.chance(0.6), first = up ? s : F.round(s + 3 * d, 1), last = up ? F.round(s + 3 * d, 1) : s, T = (i) => F.round(first + (up ? i : -i) * d, 1);
    const k = r.pick([2, 3, 4]), a = r.int(2, k === 4 ? 5 : 9), g = (i) => a * k ** i;
    const sq = r.chance(0.5), n = r.int(3, 9), S = (i) => (sq ? (n + i) ** 2 : (n + i) * (n + i + 1) / 2);
    return { q: 'Write the missing numbers in each sequence.', parts: [
      { t: ['7.18.02', '6.08.03'], q: `This sequence goes ${up ? 'up' : 'down'} by the same amount each time.\n${first},  ${GAP},  ${GAP},  ${last}`, marks: 2, space: 16, line: false, a: `${T(1)} and ${T(2)}`, w: [['M1', `${up ? `${last} ${M} ${first}` : `${first} ${M} ${last}`} = ${F.round(3 * d, 1)},  ${F.round(3 * d, 1)} ÷ 3 = ${d}`], ['A1', `${T(1)} and ${T(2)}`]] },
      { t: ['7.18.02'], q: `Each number is multiplied by the same amount to get the next one.\n${g(0)},  ${g(1)},  ${GAP},  ${g(3)},  ${g(4)}`, marks: 1, space: 0, line: false, a: String(g(2)), w: [['B1', `Multiply by ${k}: ${g(1)} × ${k} = ${g(2)}`]] },
      { t: ['7.18.01', '5.08.01'], q: `These are ${sq ? 'square' : 'triangular'} numbers in order.\n${S(0)},  ${S(1)},  ${S(2)},  ${S(3)},  ${GAP}`, marks: 1, space: 0, line: false, a: String(S(4)), w: [['B1', sq ? `${n + 4}^2 = ${S(4)}` : `Add ${n + 1}, ${n + 2}, ${n + 3}, then ${n + 4}: ${S(3)} + ${n + 4} = ${S(4)}`]] },
    ] };
  });
  RS.paperQ('C04', 'using-nth-term', (r) => {
    const a = r.int(4, 9), b = r.nz(-3, 8), k = r.int(25, 60), m = r.not(18, 45, [k]), yes = r.chance(0.5), off = yes ? 0 : r.int(1, a - 1), N = a * m + b + off, e = F.expr([[a, 'n'], [b, '']]), v = (n) => a * n + b;
    const undo = `${N} ${b > 0 ? M : '+'} ${Math.abs(b)} = ${N - b}`;
    return { q: `The nth term of a sequence is  ${e}.`, parts: [
      { t: ['7.18.06'], q: 'Write down the first three terms.', marks: 1, space: 0, a: `${v(1)}, ${v(2)}, ${v(3)}` },
      { t: ['7.18.04'], q: `Work out the ${F.ord(k)} term.`, marks: 1, space: 0, a: String(v(k)), w: [['B1', `${a} × ${k} ${F.signed(b)} = ${v(k)}`]] },
      { t: ['7.18.05'], q: `Is ${N} a term in the sequence? Show how you know.`, marks: 2, space: 22, line: false, a: yes ? `Yes, it is the ${F.ord(m)} term` : `No, ${N} is not in the sequence`,
        w: [['M1', `${e} = ${N},  so  ${undo}`], ['A1', yes ? `${N - b} ÷ ${a} = ${m}, a whole number, so yes` : `${N - b} ÷ ${a} is not a whole number, so no`]], ...(yes ? {} : { note: `Also allow: the ${F.ord(m)} term is ${v(m)} and the ${F.ord(m + 1)} term is ${v(m + 1)}, so ${N} is missed out.` }) },
    ] };
  });

  /* ---------- C05 simplifying ---------- */
  RS.paperQ('C05', 'terms-and-powers', (r) => {
    const [x, y] = r.pick([['a', 'b'], ['m', 'n'], ['p', 'q']]), a = r.int(5, 9), c = r.int(2, a - 2), b = r.int(2, 9), d = r.int(2, 9), minus = b > d + 1 && r.chance(0.5), l = minus ? b - d : b + d;
    const e = r.int(3, 9), f = r.int(2, 9), g = r.int(3, 9), h = r.int(2, 7), i = r.int(3, 7), j = r.not(2, 6, [i]);
    return { q: 'Simplify these expressions.', cols: 2, parts: [
      { t: LIKE, q: `${a}${x}^2 + ${b}${x} ${M} ${c}${x}^2 ${minus ? M : '+'} ${d}${x}`, marks: 2, a: `${a - c}${x}^2 + ${F.term(l, x)}`, w: [['B1', `${a - c}${x}^2`], ['B1', `+ ${F.term(l, x)}`]] },
      { t: TERMS, q: `${e}${x} × ${f}${y}`, marks: 1, space: 0, a: `${e * f}${x}${y}` },
      { t: MULP, q: `${x}^${i} × ${x}^${j}`, marks: 1, space: 0, a: `${x}^{${i + j}}` },
      { t: TERMS, q: `{${g * h}${x}${y}|${h}${x}}`, marks: 1, space: 0, a: `${g}${y}` },
    ] };
  });
  RS.paperQ('C05', 'spot-the-mistake', (r) => {
    const name = r.name(), [x, y] = r.pick([['x', 'y'], ['a', 'b'], ['c', 'd'], ['p', 'q']]), a = r.int(4, 9), b = r.int(2, 6), c = r.int(1, a - 2), d = b + r.int(2, 6);
    const kind = r.int(0, 2), z = r.pick(['k', 't', 'w']), s = r.int(3, 8), t = r.not(2, 6, [s]), i = r.int(3, 6), j = r.not(3, 5, [i]), u = r.int(2, 4), v = r.int(3, 5);
    const bad = [
      { t: LIKE, s: `${s}${z}^2 + ${t}${z}^2 = ${s + t}${z}^4`, why: `They added the powers. ${s} lots of ${z}^2 and ${t} lots of ${z}^2 make ${s + t} lots of ${z}^2, so the power stays the same`, a: `${s + t}${z}^2` },
      { t: MULP, s: `${z}^${i} × ${z}^${j} = ${z}^{${i * j}}`, why: 'They multiplied the powers. When you multiply, you add the powers', a: `${z}^{${i + j}}` },
      { t: DIVP, s: `${z}^{${u * v}} ÷ ${z}^${u} = ${z}^${v}`, why: 'They divided the powers. When you divide, you subtract the powers', a: `${z}^{${u * v - u}}` }][kind];
    const m = r.int(3, 6), n = r.int(3, 9), g = r.int(2, 3), h = r.int(4, 6);
    const last = kind === 2 ? { t: MULP, q: `Simplify  ${m}m^${g} × ${n}m^${h}.`, a: `${m * n}m^{${g + h}}` } : { t: DIVP, q: `Simplify  {${m * n}m^${g + h}|${n}m^${g}}.`, a: `${m}m^${h}` };
    return { parts: [
      { t: LIKE, q: `Simplify  ${a}${x} ${M} ${b}${y} ${M} ${F.term(c, x)} + ${d}${y}.`, marks: 2, a: `${a - c}${x} + ${d - b}${y}`, w: [['B1', `${a - c}${x}`], ['B1', `+ ${d - b}${y}`]] },
      { t: bad.t, pre: `${name} writes:   ${bad.s}`, q: `Explain the mistake that ${name} has made.`, marks: 1, space: 14, line: false, a: bad.why },
      { t: bad.t, needs: [1], q: `Write down the answer that ${name} should have.`, marks: 1, space: 0, a: bad.a },
      { ...last, marks: 1, space: 0 },
    ] };
  });
  RS.paperQ('C05', 'expressions-on-shapes', (r) => {
    let A, B; const tri = (v) => 2 * Math.max(...v) < v[0] + v[1] + v[2];
    do { A = [r.int(2, 6), r.int(2, 6), r.int(2, 6)]; B = [r.int(1, 5), r.int(1, 5), r.int(1, 5)]; } while (!tri(A) || !tri(B) || new Set(A.map((v, i) => v + '|' + B[i])).size < 3);
    { const o = [0, 1, 2].sort((i, j) => A[j] + B[j] - A[i] - B[i]); [A, B] = [A, B].map((v) => [v[o[0]], v[o[1]], v[o[2]]]); } // longest side on the base, shortest on the right
    const S = A.map((v, i) => `${v}a + ${F.term(B[i], 'b')}`), sa = A[0] + A[1] + A[2], sb = B[0] + B[1] + B[2];
    const w = r.int(2, 4), l = r.int(w + 2, 9), h = r.int(2, 5), k = r.not(3, 8, [h]);
    return { q: 'All the lengths are in centimetres.', diagram: { w: 158, h: 38, draw(d) {
      d.poly([[14, 29], [52, 29], [38, 4]], { fill: SHADE }); d.text('A', 34.5, 21, { size: 9, bold: true });
      d.text(S[0], 33, 33, { size: 9 }); d.text(S[1], 22, 15, { size: 9, align: 'right' }); d.text(S[2], 47, 15, { size: 9, align: 'left' });
      d.poly([[72, 9], [106, 9], [106, 29], [72, 29]], { fill: SHADE }); d.text('B', 89, 19, { size: 9, bold: true }); d.text(`${l}a`, 89, 33, { size: 9 }); d.text(`${w}a`, 70, 19, { size: 9, align: 'right' });
      d.poly([[120, 9], [156, 9], [156, 29], [120, 29]], { fill: SHADE }); d.text('C', 138, 14, { size: 9, bold: true }); d.text(`area ${h * k}ab`, 138, 22, { size: 9 }); d.text(`${h}a`, 118, 19, { size: 9, align: 'right' });
    } }, parts: [
      { t: LIKE, q: 'Write an expression for the perimeter of triangle A. Simplify your answer.', marks: 2, unit: 'cm', a: `${sa}a + ${sb}b`, w: [['M1', S.join(' + ')], ['A1', `${sa}a + ${sb}b`]] },
      { t: ['7.03.02', '7.03.10'], q: 'Write an expression for the area of rectangle B. Simplify your answer.', marks: 1, space: 0, unit: 'cm²', a: `${l * w}a^2`, w: [['B1', `${l}a × ${w}a = ${l * w}a^2`]] },
      { t: TERMS, q: `The area of rectangle C is ${h * k}ab cm^2. The side shown is ${h}a cm. Write an expression for the other side. Simplify your answer.`, marks: 2, unit: 'cm', a: `${k}b`, w: [['M1', `${h * k}ab ÷ ${h}a`], ['A1', `${k}b`]] },
    ] };
  });

  /* ---------- C06 expanding and factorising ---------- */
  RS.paperQ('C06', 'two-brackets-then-factorise', (r) => {
    const x = r.pick(['x', 'y', 'n']), y = r.pick(['a', 'p', 't']), m = r.int(4, 7), k = r.int(2, m - 2), b = r.int(2, 6), c = r.int(1, 6), tot = m * b + k * c;
    const g = r.int(2, 6), [p, q0] = coprime(r, 2, 7), q = q0 * r.sign(), G = r.pick([2, 3, 4, 5, 6].filter((d) => g % d === 0));
    const sg = q < 0 ? M : '+', Q = Math.abs(q);
    return { parts: [
      { t: EXP2, q: `Expand and simplify  ${m}(${x} + ${b}) ${M} ${k}(${x} ${M} ${c}).`, marks: 3, a: `${m - k}${x} + ${tot}`, w: [['M1', `${m}${x} + ${m * b}`], ['M1', `${M}${k}${x} + ${k * c}`], ['A1', `${m - k}${x} + ${tot}`]], note: `Look for the common mistake of ${M} ${k * c} in place of + ${k * c}.` },
      { t: FAC, q: `Factorise fully  ${g * p}${y}^2 ${sg} ${g * Q}${y}.`, marks: 2, a: `${g}${y}(${p}${y} ${sg} ${Q})`, w: [['M1', `A correct factor outside, such as ${G}(${g * p / G}${y}^2 ${sg} ${g * Q / G}${y}) or ${y}(${g * p}${y} ${sg} ${g * Q})`], ['A1', `${g}${y}(${p}${y} ${sg} ${Q})`]] },
    ] };
  });
  RS.paperQ('C06', 'expand-subtract-factorise', (r) => {
    const a = r.int(3, 8), b = r.int(2, 6), c = r.int(2, 9), k = r.int(2, 5), n = k + r.int(2, 6), e = r.int(2, 8), minus = r.chance(0.5), end = (minus ? 1 : -1) * k * e;
    const g = r.pick([2, 3, 4, 5, 6]), [p, q] = coprime(r, 2, 7), [u, v, w] = r.pick([['x', 'y', 'z'], ['a', 'b', 'c'], ['p', 'q', 'r']]);
    const answer = `${n - k}t ${F.signed(end)}`;
    return { parts: [
      { t: EXP1, q: `Expand  ${a}(${b}m ${M} ${c}).`, marks: 1, space: 0, a: `${a * b}m ${M} ${a * c}` },
      { t: EXP2, q: `Expand and simplify  ${n}t ${M} ${k}(t ${minus ? M : '+'} ${e}).`, marks: 2, a: answer, w: [['M1', `${n}t ${M} ${k}t ${F.signed(end)}`], ['A1', answer]] },
      { t: FAC, q: `Factorise fully  ${g * p}${u}${v} + ${g * q}${v}${w}.`, marks: 2, a: `${g}${v}(${p}${u} + ${q}${w})`, w: [['M1', `${g}(${p}${u}${v} + ${q}${v}${w})  or  ${v}(${g * p}${u} + ${g * q}${w})`], ['A1', `${g}${v}(${p}${u} + ${q}${w})`]], note: 'Give M1 for any correct factor taken outside the bracket.' },
    ] };
  });
  RS.paperQ('C06', 'card-with-a-hole', (r) => {
    let W, a, b, h, c, d, P, Q, g;
    do { W = r.int(5, 9); a = r.int(2, 4); b = r.int(4, 9); h = r.int(2, W - 2); c = r.int(1, a - 1); d = r.int(1, b - 1); P = W * a - h * c; Q = W * b - h * d; g = F.gcd(P, Q); } while (g < 2 || P === g);
    const big = `${a}x + ${b}`, small = `${F.term(c, 'x')} + ${d}`;
    return { q: 'A rectangular card has a rectangular hole cut out of it. All the lengths are in centimetres.', side: true, diagram: { w: 62, h: 42, draw(D) {
      D.poly([[9, 2], [60, 2], [60, 36], [9, 36]], { fill: SHADE }); D.poly([[25, 14], [51, 14], [51, 28], [25, 28]], { fill: [255, 255, 255] });
      D.text(big, 34.5, 40, { size: 9 }); D.text(String(W), 7, 19, { size: 9, align: 'right' }); D.text(small, 38, 10.5, { size: 9 }); D.text(String(h), 22.5, 21, { size: 9, align: 'right' }); D.text('hole', 38, 21, { size: 8 });
    } }, parts: [
      { t: EXP1, q: `The area of the card before the hole was cut was  ${W}(${big}) cm^2.  Expand this expression.`, marks: 1, space: 0, a: `${W * a}x + ${W * b}` },
      { t: EXP2, q: 'Write an expression for the area of card that is left. Expand and simplify it.', marks: 3, unit: 'cm²', a: `${P}x + ${Q}`, w: [['M1', `${W}(${big}) ${M} ${h}(${small})`], ['M1', `${W * a}x + ${W * b} ${M} ${h * c}x ${M} ${h * d}`], ['A1', `${P}x + ${Q}`]] },
      { t: ['7.03.06', '7.12.04', '7.16.04'], needs: [1], q: 'Factorise your answer to part (b) fully.', marks: 1, space: 0, a: `${g}(${P / g}x + ${Q / g})`, note: 'Follow through from their answer to part (b) if it can be factorised.' },
    ] };
  });
})();
