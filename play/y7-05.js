/* Quick test and Spot the mistake · Year 7 · Unit 7.05 BIDMAS and Standard Form */
(function () {
  const { play, maybe, fmt: F } = RS;
  const n = F.n, M = F.MINUS;
  const distinct = (...v) => new Set(v).size === v.length;
  const isInt = Number.isInteger;
  /** tenths and hundredths as decimals: t(36) = 3.6, h(785) = 7.85 */
  const t = (v) => n(v / 10), h = (v) => n(v / 100);
  const neg = (s) => `(${M}${s})`;

  /* ---------- 7.05.01 Written methods with decimals and negatives ---------- */
  const two = (r, lo, hi) => r.not(lo, hi, [20, 30, 40, 50, 60, 70, 80, 90]);
  /** S (tenths) − T (hundredths), both in hundredths, where the pupil must exchange */
  const sub = (r) => { const S = r.not(121, 399, [200, 300]) * 10, T = r.int(101, 989), d = T % 10; return !d || S % 100 === 0 || S - T < 200 || (S / 10) % 10 >= Math.floor(T / 10) % 10 ? null : { S, T, d }; };
  play('7.05.01', {
    quick: {
      'subtract-decimals': (r) => {
        const u = sub(r); if (!u) return null; const { S, T, d } = u, a = String(S).split(''), b = String(T).padStart(a.length, '0').split(''), rev = +a.map((x, i) => Math.abs(x - b[i])).join('');
        return { q: `Work out ${h(S)} − ${h(T)}.`, a: h(S - T),
          x: [['copied-the-last-digit', h(S - T + 2 * d), `The ${d} was copied down. Write ${h(S)} as ${n(S / 100, { dp: 2 })} and subtract the ${d} from 0 by exchanging.`], ['smaller-digit-from-bigger', h(rev), 'In some columns the smaller digit was taken from the bigger one, the wrong way round. Exchange instead.']],
          why: `Line up the points and write ${h(S)} as ${n(S / 100, { dp: 2 })}. Then ${n(S / 100, { dp: 2 })} − ${h(T)} = ${h(S - T)}.` };
      },
      'multiply-decimals': (r) => {
        const a = two(r, 12, 49), c = two(r, 12, 39), sep = Math.floor(a / 10) * Math.floor(c / 10) * 100 + (a % 10) * (c % 10); if (!distinct(a * c, a * c * 10, sep)) return null;
        return { q: `Work out ${t(a)} × ${t(c)}.`, a: h(a * c),
          x: [['one-decimal-place', t(a * c), `There is 1 decimal place in each number, so the answer needs 1 + 1 = 2, not 1.`], ['multiplied-parts-separately', h(sep), `This multiplies the whole numbers and the decimals separately. That misses out parts of the multiplication.`]],
          why: `${a} × ${c} = ${a * c}. Then put back 2 decimal places: ${n((a * c) / 100, { dp: 2 })}${(a * c) % 10 ? '' : ` = ${h(a * c)}`}.` };
      },
      'add-different-signs': (r) => {
        const A = r.int(21, 89), C = r.int(12, 89), d = C - A; if (Math.abs(d) < 5) return null;
        return { q: `Work out ${M}${t(A)} + ${t(C)}.`, a: t(d),
          x: [['wrong-sign', t(-d), `The size is right, but the sign is wrong. ${d > 0 ? t(C) : M + t(A)} is further from zero, so the answer is ${d > 0 ? 'positive' : 'negative'}.`], ['added-the-sizes', t(-A - C), `This adds ${t(A)} and ${t(C)}. The signs are different, so find the difference.`]],
          why: `Different signs, so subtract: ${t(Math.max(A, C))} − ${t(Math.min(A, C))} = ${t(Math.abs(d))}. ${d > 0 ? t(C) : M + t(A)} is further from zero, so the answer is ${t(d)}.` };
      },
      'subtract-a-negative': (r) => {
        const A = r.int(12, 79), C = r.int(12, 89), d = C - A; if (Math.abs(d) < 5) return null;
        return { q: `Work out ${M}${t(A)} − ${neg(t(C))}.`, a: t(d),
          x: [['ignored-the-second-minus', t(-A - C), `This works out ${M}${t(A)} − ${t(C)}. Subtracting a negative is the same as adding.`], ['wrong-sign', t(-d), `The size is right, but the sign is wrong. Start at ${M}${t(A)} and go **up** ${t(C)}.`]],
          why: `Subtracting ${M}${t(C)} is the same as adding ${t(C)}: ${M}${t(A)} + ${t(C)} = ${t(d)}.` };
      },
      'divide-with-negatives': (r) => {
        const q = r.int(111, 299), d = r.int(3, 8), both = r.chance(0.4), s = both ? '' : M, o = both ? M : ''; if (q % 10 === 0) return null;
        return { q: `Work out ${M}${h(q * d)} ÷ ${both ? neg(d) : d}.`, a: s + h(q),
          x: [['wrong-sign', o + h(q), both ? 'Both signs are the same, so the answer is positive.' : 'The signs are different, so the answer is negative.'], ['moved-the-point', s + t(q), `The decimal point has moved. Keep it in line with the point in ${h(q * d)}.`]],
          why: `${h(q * d)} ÷ ${d} = ${h(q)}. ${both ? 'Same signs give a positive answer' : 'Different signs give a negative answer'}: ${s}${h(q)}.` };
      },
      'long-multiplication': (r) => {
        const x = two(r, 23, 89), y = two(r, 23, 79), T = Math.floor(y / 10), u = y % 10, X = Math.floor(x / 10), v = x % 10;
        return { q: `Work out ${x} × ${y}.`, a: n(x * y),
          x: [['forgot-the-zero', n(x * u + x * T), `The ${T} in ${y} means ${T}0. This multiplies by ${T} instead of ${T}0.`], ['only-two-parts', n(X * T * 100 + v * u), `This only works out ${X}0 × ${T}0 and ${v} × ${u}. Every part of ${x} must be multiplied by every part of ${y}.`]],
          why: `${x} × ${T}0 = ${x * T * 10} and ${x} × ${u} = ${x * u}. Then ${x * T * 10} + ${x * u} = ${x * y}.` };
      },
      'fraction-of-a-decimal': (r) => {
        const [p, q] = r.pick([[2, 3], [3, 4], [2, 5], [3, 5], [3, 8], [5, 8]]), u = p * r.int(3, Math.floor(36 / p)); if (u < 11) return null;
        return { q: `Work out {${p}|${q}} of ${t(q * u)}.`, a: t(p * u),
          x: [['one-part-only', t(u), `This is only {1|${q}} of ${t(q * u)}. Multiply by ${p} as well.`], ['swapped-top-and-bottom', t((q * u * q) / p), `This divides by ${p} and multiplies by ${q}. It should be the other way round.`]],
          why: `${t(q * u)} ÷ ${q} = ${t(u)}, then ${t(u)} × ${p} = ${t(p * u)}.` };
      },
    },
    spot: {
      'copied-the-last-digit': (r) => {
        const u = sub(r); if (!u) return null; const { S, T, d } = u;
        return { q: `Work out ${h(S)} − ${h(T)}.`, lines: [maybe(r, 'Line up the decimal points'), [`Hundredths: there is no digit above the ${d}, so 0 − ${d} = ${d}`], maybe(r, `The other columns: ${h(S)} − ${h(T - d)} = ${h(S - T + d)}`), `Answer: ${h(S - T + 2 * d)}`], got: h(S - T + 2 * d), a: h(S - T),
          why: `0 − ${d} is not ${d}. Exchange 1 tenth for 10 hundredths, then 10 − ${d} = ${10 - d}.`, fix: [`Write ${h(S)} as ${n(S / 100, { dp: 2 })}`, `${n(S / 100, { dp: 2 })} − ${h(T)} = ${h(S - T)}`] };
      },
      'counted-one-decimal-place': (r) => {
        const a = two(r, 12, 49), c = two(r, 12, 39); if ((a * c) % 10 === 0) return null;
        return { q: `Work out ${t(a)} × ${t(c)}.`, lines: [`${a} × ${c} = ${a * c}`, [`${t(a)} and ${t(c)} have 1 decimal place altogether`], `Answer: ${t(a * c)}`], got: t(a * c), a: h(a * c),
          why: 'Each number has 1 decimal place, so there are 2 altogether.', fix: ['1 + 1 = 2 decimal places', `Answer: ${h(a * c)}`] };
      },
      'wrong-sign': (r) => {
        const A = r.int(41, 89), C = r.int(12, A - 10);
        return { q: `Work out ${M}${t(A)} + ${t(C)}.`, lines: [maybe(r, 'The signs are different, so subtract'), `${t(A)} − ${t(C)} = ${t(A - C)}`, [`${t(C)} is positive, so the answer must be positive`], `Answer: ${t(A - C)}`], got: t(A - C), a: t(C - A),
          why: `${M}${t(A)} is further from zero than ${t(C)}, so the answer is negative.`, fix: [`${t(A)} − ${t(C)} = ${t(A - C)}`, `${M}${t(A)} + ${t(C)} = ${t(C - A)}`] };
      },
      'forgot-the-zero': (r) => {
        const x = two(r, 23, 89), y = two(r, 23, 79), T = Math.floor(y / 10), u = y % 10, rows = r.shuffle([`${x} × ${u} = ${x * u}`, [`${x} × ${T}0 = ${x * T}`]]);
        return { q: `Work out ${x} × ${y}.`, lines: [...rows, `Total = ${x * u} + ${x * T} = ${x * u + x * T}`], got: n(x * u + x * T), a: n(x * y),
          why: `This is ${x} × ${T}. For ${x} × ${T}0 the answer is 10 times bigger.`, fix: [`${x} × ${T}0 = ${x * T * 10}`, `${x * u} + ${x * T * 10} = ${x * y}`] };
      },
      'subtracted-a-negative': (r) => {
        const x = r.int(2, 9), k = r.int(3, 7), y = r.int(11, 49), p = x * k; if (p === y) return null;
        return { q: `Work out ${neg(t(x))} × ${k} − ${neg(t(y))}.`, lines: [maybe(r, 'Multiply first'), `${M}${t(x)} × ${k} = ${M}${t(p)}`, [`${M}${t(p)} − ${neg(t(y))} = ${M}${t(p)} − ${t(y)}`], `= ${t(-p - y)}`], got: t(-p - y), a: t(y - p),
          why: 'Subtracting a negative number is the same as adding.', fix: [`${M}${t(p)} − ${neg(t(y))} = ${M}${t(p)} + ${t(y)}`, `= ${t(y - p)}`] };
      },
      'two-negatives': (r) => {
        const A = two(r, 12, 89), c = r.int(3, 8), mul = r.chance(0.5), P = A * c, op = mul ? '×' : '÷', size = mul ? P : A, sum = mul ? `${t(A)} × ${c} = ${t(P)}` : `${t(P)} ÷ ${c} = ${t(A)}`;
        const rows = r.shuffle([sum, [`Negative ${op} negative = negative`]]);
        return { q: `Work out ${M}${t(mul ? A : P)} ${op} ${neg(c)}.`, lines: [...rows, `Answer: ${M}${t(size)}`], got: M + t(size), a: t(size),
          why: `When you ${mul ? 'multiply' : 'divide'} two numbers with the same sign, the answer is positive.`, fix: [`Negative ${op} negative = positive`, `Answer: ${t(size)}`] };
      },
    },
  });

  /* ---------- 7.05.02 Order of operations (BIDMAS) ---------- */
  play('7.05.02', {
    quick: {
      'multiply-first': (r) => {
        const a = r.int(2, 12), b = r.int(2, 9), c = r.int(4, 9), d = r.int(1, c - 2), v = a + b * c - d, w1 = (a + b) * c - d, w2 = a + b * (c - d); if (!distinct(v, w1, w2)) return null;
        return { q: `Work out ${a} + ${b} × ${c} − ${d}.`, a: n(v),
          x: [['left-to-right', n(w1), `This works out ${a} + ${b} first. Multiplication comes before addition.`], ['subtracted-first', n(w2), `This works out ${c} − ${d} first. Multiplication comes before subtraction.`]],
          why: `Multiply first: ${b} × ${c} = ${b * c}. Then ${a} + ${b * c} − ${d} = ${v}.` };
      },
      'indices-before-multiplying': (r) => {
        const k = r.int(2, 5), m = r.int(3, 6), d = r.int(1, 9); if (k * m > 20) return null;
        return { q: `Work out ${k} × ${m}^2 + ${d}.`, a: n(k * m * m + d),
          x: r.shuffle([['multiplied-before-squaring', n((k * m) ** 2 + d), `This works out ${k} × ${m} first and then squares ${k * m}. Only the ${m} is squared.`], ['doubled-instead-of-squared', n(2 * k * m + d), `${m}^2 means ${m} × ${m}, not ${m} × 2.`], ['added-first', n(k * (m * m + d)), `This works out ${m * m} + ${d} first. Multiplication comes before addition.`]]).slice(0, 2),
          why: `Indices first: ${m}^2 = ${m * m}. Then ${k} × ${m * m} = ${k * m * m}, and ${k * m * m} + ${d} = ${k * m * m + d}.` };
      },
      'divide-and-multiply': (r) => {
        const b = r.int(2, 6), c = r.int(2, 5), A = b * c * r.int(1, 4), d = r.int(1, 5), s = r.sign(), o = s > 0 ? '+' : '−', q = A / b, v = q * c + s * d, w1 = A / (b * c) + s * d, w2 = q * (c + s * d); if (A > 72 || w1 < 1 || w2 < 1 || !distinct(v, w1, w2)) return null;
        return { q: `Work out ${A} ÷ ${b} × ${c} ${o} ${d}.`, a: n(v),
          x: [['multiplied-before-dividing', n(w1), `This works out ${b} × ${c} first. × and ÷ have equal priority, so work from left to right.`], [s > 0 ? 'added-first' : 'subtracted-first', n(w2), `This works out ${c} ${o} ${d} first. ${s > 0 ? 'Addition' : 'Subtraction'} comes after ÷ and ×.`]],
          why: `Work from left to right: ${A} ÷ ${b} = ${q}, then ${q} × ${c} = ${q * c}. Then ${q * c} ${o} ${d} = ${v}.` };
      },
      'subtract-and-add': (r) => {
        const A = r.int(18, 40), b = r.int(2, 9), c = r.int(2, 5), d = r.int(2, 5), p = c * d, v = A - b + p, w1 = A - (b + p), w2 = (A - b + c) * d, w3 = A - (b + c) * d; if (w1 < 1 || !distinct(v, w1, w2, w3)) return null;
        return { q: `Work out ${A} − ${b} + ${c} × ${d}.`, a: n(v),
          x: r.shuffle([['added-before-subtracting', n(w1), `This works out ${b} + ${p} and then subtracts it all. The ${p} should be added.`], ['left-to-right', n(w2), `This works from left to right all the way. Multiplication comes first.`], ...(w3 > 0 ? [['added-before-multiplying', n(w3), `This works out ${b} + ${c} first. Multiplication comes before addition, so work out ${c} × ${d} first.`]] : [])]).slice(0, 2),
          why: `Multiply first: ${c} × ${d} = ${p}. Then work from left to right: ${A} − ${b} + ${p} = ${v}.` };
      },
      'square-a-bracket': (r) => {
        const f = r.int(2, 4), g = r.int(1, 4), s = f + g, plus = r.chance(0.5), o = plus ? '+' : '−', k = plus ? 1 : -1, e = plus ? r.int(2, 30) : r.int(s * s + 1, s * s + 30), v = e + k * s * s, w1 = e + k * (f * f + g * g), w2 = e + k * 2 * s; if (!distinct(v, w1, w2)) return null;
        return { q: `Work out ${e} ${o} (${f} + ${g})^2.`, a: n(v),
          x: [['squared-each-number', n(w1), `This squares ${f} and ${g} separately. Add them first, then square the answer.`], ['doubled-instead-of-squared', n(w2), `${s}^2 means ${s} × ${s}, not ${s} × 2.`]],
          why: `Brackets: ${f} + ${g} = ${s}. Indices: ${s}^2 = ${s * s}. Then ${e} ${o} ${s * s} = ${v}.` };
      },
      'what-a-power-means': (r) => {
        const p = r.pick([2, 3, 3]), b = r.pick([2, 3, 4, 5]), a = r.int(2, 20), v = b ** p, w1 = b * p, w2 = p ** b; if (!distinct(v, w1, w2) || w2 > 100) return null;
        return { q: `Work out ${a} + ${b}^${p}.`, a: n(a + v),
          x: [['multiplied-by-the-power', n(a + w1), `This uses ${b} × ${p}. ${b}^${p} means ${Array(p).fill(b).join(' × ')}.`], ['swapped-base-and-power', n(a + w2), `This uses ${p}^${b}. ${b}^${p} means ${Array(p).fill(b).join(' × ')}.`]],
          why: `Indices first: ${b}^${p} = ${Array(p).fill(b).join(' × ')} = ${v}. Then ${a} + ${v} = ${a + v}.` };
      },
      'fraction-bar': (r) => {
        const c = r.int(2, 6), d = r.int(1, 5), s = r.sign(), o = s > 0 ? '+' : '−', A = c * r.int(2, 9), B = c * r.int(1, 6), T = A + B, den = c + s * d, v = T / den, w1 = A + B / c + s * d, w2 = T / c + s * d; if (den < 2 || !isInt(v) || v < 2 || w2 < 1 || !distinct(v, w1, w2)) return null;
        return { q: `Work out {${A} + ${B}|${c} ${o} ${d}}.`, a: n(v),
          x: [['no-brackets-at-all', n(w1), `This works out ${A} + ${B} ÷ ${c} ${o} ${d}. Work out all of the top and all of the bottom first.`], ['only-the-top-first', n(w2), `This works out ${T} ÷ ${c} ${o} ${d}. Work out all of the bottom before you divide.`]],
          why: `The fraction bar works like brackets. Top: ${A} + ${B} = ${T}. Bottom: ${c} ${o} ${d} = ${den}. Then ${T} ÷ ${den} = ${v}.` };
      },
    },
    spot: {
      'left-to-right': (r) => {
        const a = r.int(2, 9), b = r.int(2, 9), c = r.int(2, 6), d = r.int(1, 9), v = a + b * c - d, w = (a + b) * c - d; if (v < 1) return null;
        return { q: `Work out ${a} + ${b} × ${c} − ${d}.`, lines: [[`${a} + ${b} × ${c} − ${d} = ${a + b} × ${c} − ${d}`], `= ${(a + b) * c} − ${d}`, `= ${w}`], got: n(w), a: n(v),
          why: 'The addition was done first. BIDMAS: multiplication comes before addition.', fix: [`${a} + ${b} × ${c} − ${d} = ${a} + ${b * c} − ${d}`, `= ${v}`] };
      },
      'multiplied-before-squaring': (r) => {
        const k = r.int(2, 5), m = r.int(2, 5), d = r.int(1, 9), P = k * m; if (P > 15 || k * m * m <= d) return null;
        return { q: `Work out ${k} × ${m}^2 − ${d}.`, lines: [maybe(r, 'There are no brackets'), [`${k} × ${m}^2 = ${P}^2`], `${P}^2 = ${P * P}`, `${P * P} − ${d} = ${P * P - d}`], got: n(P * P - d), a: n(k * m * m - d),
          why: `Only the ${m} is squared. Indices come before multiplication.`, fix: [`${m}^2 = ${m * m}`, `${k} × ${m * m} = ${k * m * m}`, `${k * m * m} − ${d} = ${k * m * m - d}`] };
      },
      'doubled-instead-of-squared': (r) => {
        const p = r.int(6, 12), s = r.int(3, Math.min(6, p - 1)), q = p - s, e = r.int(s * s + 1, s * s + 30);
        return { q: `Work out ${e} − (${p} − ${q})^2.`, lines: [`Brackets: ${p} − ${q} = ${s}`, [`Indices: ${s}^2 = ${2 * s}`], maybe(r, 'Now subtract'), `${e} − ${2 * s} = ${e - 2 * s}`], got: n(e - 2 * s), a: n(e - s * s),
          why: `${s}^2 means ${s} × ${s}, not ${s} × 2.`, fix: [`${s}^2 = ${s} × ${s} = ${s * s}`, `${e} − ${s * s} = ${e - s * s}`] };
      },
      'multiplied-before-dividing': (r) => {
        const b = r.int(2, 6), c = r.int(2, 5), A = b * c * r.int(1, 5), q = A / b; if (A > 72) return null;
        return { q: `Work out ${A} ÷ ${b} × ${c}.`, lines: [maybe(r, 'There are no brackets or indices'), ['× must be done before ÷'], `${b} × ${c} = ${b * c}`, `${A} ÷ ${b * c} = ${A / (b * c)}`], got: n(A / (b * c)), a: n(q * c),
          why: '× and ÷ have equal priority. Work from left to right.', fix: [`${A} ÷ ${b} = ${q}`, `${q} × ${c} = ${q * c}`] };
      },
      'added-before-subtracting': (r) => {
        const A = r.int(20, 40), b = r.int(2, 9), c = r.int(2, 5), d = r.int(2, 4), p = c * d, w = A - b - p; if (w < 1) return null;
        return { q: `Work out ${A} − ${b} + ${c} × ${d}.`, lines: [`${c} × ${d} = ${p}`, maybe(r, `So now it is ${A} − ${b} + ${p}`), [`${A} − ${b} + ${p} = ${A} − ${b + p}`], `= ${w}`], got: n(w), a: n(A - b + p),
          why: `${b} and ${p} were added first. + and − have equal priority, so work from left to right.`, fix: [`${A} − ${b} + ${p} = ${A - b} + ${p}`, `= ${A - b + p}`] };
      },
    },
  });

  /* ---------- 7.05.03 Inserting brackets ---------- */
  const OPS = { '+': (x, y) => x + y, '−': (x, y) => x - y, '×': (x, y) => x * y, '÷': (x, y) => x / y };
  const flat = (ns, os) => {
    const a = [ns[0]], o = [];
    os.forEach((op, i) => { if (op === '×' || op === '÷') a[a.length - 1] = OPS[op](a[a.length - 1], ns[i + 1]); else { o.push(op); a.push(ns[i + 1]); } });
    return o.reduce((v, op, i) => OPS[op](v, a[i + 1]), a[0]);
  };
  const withBr = (ns, os, i, j) => flat([...ns.slice(0, i), flat(ns.slice(i, j + 1), os.slice(i, j)), ...ns.slice(j + 1)], [...os.slice(0, i), ...os.slice(j)]);
  const show = (ns, os, i = -1, j = -1) => ns.map((x, k) => (k === i ? '(' : '') + x + (k === j ? ')' : '') + (k < os.length ? ' ' + os[k] + ' ' : '')).join('');
  const spans = (len) => { const s = []; for (let i = 0; i < len; i++) for (let j = i + 1; j < len; j++) if (!(i === 0 && j === len - 1)) s.push([i, j]); return s; };
  /** every way to put in one pair of brackets, each with its value; only whole-number values */
  const ways = (ns, os) => spans(ns.length).map(([i, j]) => ({ s: show(ns, os, i, j), v: withBr(ns, os, i, j), inner: show(ns.slice(i, j + 1), os.slice(i, j)), iv: flat(ns.slice(i, j + 1), os.slice(i, j)) })).filter((w) => isInt(w.v) && isInt(w.iv));
  /** every step of a sum with no brackets is a whole number (12 ÷ 5 × 10 is not) */
  const wholeSteps = (ns, os) => { let v = ns[0]; for (let i = 0; i < os.length; i++) { if (os[i] === '×' || os[i] === '÷') { v = OPS[os[i]](v, ns[i + 1]); if (!isInt(v)) return false; } else v = ns[i + 1]; } return true; };
  /** two wrong ways with different values, so that neither can be ruled out without the target */
  const twoWrong = (others) => { const o = others.find((w) => w.v !== others[0].v); return o ? [others[0], o] : null; };
  const sumOf = (r, len, ops) => { const ns = Array.from({ length: len }, () => r.int(2, 9)), os = Array.from({ length: len - 1 }, () => r.pick(ops)); return { ns, os, plain: show(ns, os), F0: flat(ns, os) }; };
  const wrongWay = (w, T, F0) => (w.v === F0 ? ['brackets-change-nothing', w.s, `These brackets do not change the order. The answer is still ${n(F0)}, not ${T}.`] : ['brackets-in-the-wrong-place', w.s, `This gives ${n(w.v)}, not ${T}.`]);
  /** a puzzle with one right position: { plain, F0, T, right, others } */
  const puzzle = (r, len, ops) => {
    for (let k = 0; k < 60; k++) {
      const e = sumOf(r, len, ops), all = ways(e.ns, e.os); if (!isInt(e.F0) || e.F0 < 0 || !wholeSteps(e.ns, e.os) || (ops.includes('÷') && !e.os.includes('÷')) || !all.length) continue;
      const right = r.pick(all), others = all.filter((w) => w !== right); if (right.v === e.F0 || right.v < 0 || right.v > 150 || right.iv < 1 || others.some((w) => w.v === right.v) || others.length < (len === 3 ? 1 : 2) || (len > 3 && !twoWrong(others))) continue;
      return Object.assign(e, { T: right.v, right, others: r.shuffle(others) });
    }
    return null;
  };
  const whyBr = (p) => `Brackets first: ${p.right.inner} = ${n(p.right.iv)}. Then ${p.right.s} = ${p.T}.`;
  play('7.05.03', {
    quick: {
      'three-numbers': (r) => {
        const p = puzzle(r, 3, ['+', '−', '×']); if (!p) return null;
        return { q: `What makes this correct?\n${p.plain} = ${p.T}`, a: p.right.s,
          x: [wrongWay(p.others[0], p.T, p.F0), ['worked-left-to-right', `${p.plain}, no brackets needed`, `With no brackets, BIDMAS gives ${n(p.F0)}, not ${p.T}.`]],
          why: whyBr(p) };
      },
      'four-numbers': (r) => {
        const p = puzzle(r, 4, ['+', '−', '×']); if (!p) return null;
        return { q: `Which brackets make this correct?\n${p.plain} = ${p.T}`, a: p.right.s, x: twoWrong(p.others).map((w) => wrongWay(w, p.T, p.F0)), why: whyBr(p) };
      },
      'with-division': (r) => {
        const p = puzzle(r, 4, ['+', '−', '×', '÷']); if (!p) return null;
        return { q: `Which brackets make this correct?\n${p.plain} = ${p.T}`, a: p.right.s, x: twoWrong(p.others).map((w) => wrongWay(w, p.T, p.F0)), why: whyBr(p) };
      },
      'with-a-square': (r) => {
        const a = r.int(2, 6), b = r.int(2, 5), c = r.int(1, 9);
        if (r.chance(0.5)) {
          const k = r.int(2, 3), T = (a + b) ** 2 * k, F0 = a + b * b * k, W = (a + b * b) * k; if (a + b > 8) return null;
          return { q: `Which brackets make this correct?\n${a} + ${b}^2 × ${k} = ${T}`, a: `(${a} + ${b})^2 × ${k}`,
            x: [['square-is-done-first-anyway', `${a} + (${b}^2) × ${k}`, `Indices are done first anyway, so these brackets change nothing. The answer is still ${n(F0)}.`], ['brackets-in-the-wrong-place', `(${a} + ${b}^2) × ${k}`, `Inside the brackets only ${b} is squared. This gives ${a + b * b} × ${k} = ${W}, not ${T}.`]],
            why: `(${a} + ${b})^2 = ${a + b}^2 = ${(a + b) ** 2}, and ${(a + b) ** 2} × ${k} = ${T}.` };
        }
        if (a * b > 15 || a * (b * b + c) === (a * b) ** 2 + c) return null; const T = (a * b) ** 2 + c, F0 = a * b * b + c;
        return { q: `Which brackets make this correct?\n${a} × ${b}^2 + ${c} = ${T}`, a: `(${a} × ${b})^2 + ${c}`,
          x: [['square-is-done-first-anyway', `${a} × (${b}^2) + ${c}`, `Indices are done first anyway, so these brackets change nothing. The answer is still ${F0}.`], ['brackets-in-the-wrong-place', `${a} × (${b}^2 + ${c})`, `This gives ${a} × ${b * b + c} = ${a * (b * b + c)}, not ${T}.`]],
          why: `(${a} × ${b})^2 = ${a * b}^2 = ${(a * b) ** 2}, and ${(a * b) ** 2} + ${c} = ${T}.` };
      },
      'do-the-brackets-matter': (r) => {
        const e = sumOf(r, 4, ['+', '−', '×']), all = ways(e.ns, e.os), same = r.shuffle(all.filter((w) => w.v === e.F0)), diff = r.shuffle(all.filter((w) => w.v !== e.F0)), change = r.chance(0.5), [A, B] = change ? [diff, same] : [same, diff]; if (e.F0 < 0 || !A.length || B.length < 2) return null;
        return { q: change ? `Which brackets **change** the answer to ${e.plain}?` : `Which brackets do **not** change the answer to ${e.plain}?`, a: A[0].s,
          x: B.slice(0, 2).map((w) => (change ? ['brackets-change-nothing', w.s, `This gives ${n(w.v)}, the same as with no brackets.`] : ['thought-they-change-nothing', w.s, `This gives ${n(w.v)}. With no brackets the answer is ${n(e.F0)}.`])),
          why: `With no brackets the answer is ${n(e.F0)}. ${A[0].s} = ${n(A[0].v)}, which is ${change ? 'different' : 'the same'}.` };
      },
      'largest-answer': (r) => {
        const big = r.chance(0.5), ns = Array.from({ length: 4 }, () => r.int(2, 9)), os = r.shuffle(['+', '×', '−']), all = ways(ns, os).sort((x, y) => (big ? y.v - x.v : x.v - y.v)); if (all[0].v === all[1].v) return null;
        const o = r.shuffle(all.slice(1)).slice(0, 2); if (o[0].v === o[1].v) return null;
        return { q: `Which brackets give the **${big ? 'largest' : 'smallest'}** answer?`, a: all[0].s,
          x: o.map((w) => [big ? 'chose-a-smaller-answer' : 'chose-a-larger-answer', w.s, `This gives ${n(w.v)}. One of the others gives ${big ? 'more' : 'less'}.`]),
          why: `The answers are: ${[all[0], ...o].map((w) => `${w.s} = ${n(w.v)}`).join(',  ')}.` };
      },
    },
    spot: {
      'brackets-round-the-wrong-pair': (r) => {
        const a = r.int(3, 9), b = r.int(2, 9), c = r.int(2, 6), op = r.pick(['+', '−']), s = op === '+' ? a + b : a - b, T = s * c; if (s < 2) return null;
        return { q: `Put in brackets to make this correct:\n${a} ${op} ${b} × ${c} = ${T}`, lines: [maybe(r, `Try ${a} ${op} (${b} × ${c})`), [`${a} ${op} (${b} × ${c}) = ${s} × ${c}`], `= ${T}, which is right`, `Answer: ${a} ${op} (${b} × ${c})`], got: `${a} ${op} (${b} × ${c})`, a: `(${a} ${op} ${b}) × ${c}`,
          why: `The part in brackets must be done first. ${b} × ${c} = ${b * c}, so this gives ${n(op === '+' ? a + b * c : a - b * c)}, not ${T}.`, fix: [`(${a} ${op} ${b}) × ${c} = ${s} × ${c} = ${T}`] };
      },
      'no-brackets-needed': (r) => {
        const a = r.int(2, 9), b = r.int(2, 9), c = r.int(2, 6), d = r.int(1, 9), T = (a + b) * c - d;
        return { q: `Put in brackets to make this correct:\n${a} + ${b} × ${c} − ${d} = ${T}`, lines: [maybe(r, 'Try it with no brackets first'), [`${a} + ${b} × ${c} − ${d} = ${a + b} × ${c} − ${d}`], `= ${(a + b) * c} − ${d} = ${T}`, 'So it needs no brackets'], got: 'no brackets', a: `(${a} + ${b}) × ${c} − ${d}`,
          why: `With no brackets, multiplication comes first, so the answer is ${a + b * c - d}.`, fix: [`No brackets: ${a} + ${b * c} − ${d} = ${a + b * c - d}`, `(${a} + ${b}) × ${c} − ${d} = ${T}`] };
      },
      'squared-each-number': (r) => {
        const a = r.int(2, 6), b = r.int(2, 5), c = r.int(1, 9), T = (a + b) ** 2 - c, w = a * a + b * b; if (w - c < 1) return null;
        return { q: `Do these brackets make the answer ${T}?\n(${a} + ${b})^2 − ${c}`, lines: [[`(${a} + ${b})^2 = ${a}^2 + ${b}^2`], `= ${a * a} + ${b * b} = ${w}`, `${w} − ${c} = ${w - c}`, `Answer: No, they make ${w - c}`], got: `No, they make ${w - c}`, a: `Yes, they make ${T}`,
          why: `Work out the brackets first, then square: ${a} + ${b} = ${a + b}.`, fix: [`(${a} + ${b})^2 = ${a + b}^2 = ${(a + b) ** 2}`, `${(a + b) ** 2} − ${c} = ${T}`, `Answer: Yes, they make ${T}`] };
      },
      'multiplied-after-dividing': (r) => {
        const b = r.int(2, 6), c = r.int(2, 5), T = r.int(2, 6), A = b * c * T; if (A > 90) return null;
        return { q: `Put in brackets to make this correct:\n${A} ÷ ${b} × ${c} = ${T}`, lines: [maybe(r, `No brackets: ${A / b} × ${c} = ${(A / b) * c}`), [`(${A} ÷ ${b}) × ${c} = ${A} ÷ ${b * c}`], `= ${T}, which is right`, `Answer: (${A} ÷ ${b}) × ${c}`], got: `(${A} ÷ ${b}) × ${c}`, a: `${A} ÷ (${b} × ${c})`,
          why: `(${A} ÷ ${b}) must be done first. That gives ${A / b} × ${c} = ${(A / b) * c}, not ${T}.`, fix: [`${A} ÷ (${b} × ${c}) = ${A} ÷ ${b * c} = ${T}`] };
      },
      'brackets-after-a-minus': (r) => {
        const A = r.int(14, 30), b = r.int(2, 9), c = r.int(2, 9), T = A - (b + c); if (T < 1) return null;
        return { q: `Put in brackets to make this correct:\n${A} − ${b} + ${c} = ${T}`, lines: [`No brackets: ${A} − ${b} + ${c} = ${A - b + c}`, maybe(r, `The answer must be ${T}, so make it smaller`), [`(${A} − ${b}) + ${c} = ${A} − ${b + c}`], `= ${T}, which is right`, `Answer: (${A} − ${b}) + ${c}`], got: `(${A} − ${b}) + ${c}`, a: `${A} − (${b} + ${c})`,
          why: `(${A} − ${b}) + ${c} is ${A - b} + ${c}, the same as with no brackets.`, fix: [`${A} − (${b} + ${c}) = ${A} − ${b + c} = ${T}`] };
      },
    },
  });

  /* ---------- Standard form: exact numbers {m, k}, value = m × 10^k ---------- */
  const num = (m, k) => { if (m === 0) return { m: 0, k: 0 }; while (m % 10 === 0) { m /= 10; k++; } return { m, k }; };
  const mul = (x, y) => num(x.m * y.m, x.k + y.k);
  const add = (x, y) => { const k = Math.min(x.k, y.k); return num(x.m * 10 ** (x.k - k) + y.m * 10 ** (y.k - k), k); };
  const minus = (x, y) => add(x, { m: -y.m, k: y.k });
  const val = (x) => x.m * 10 ** x.k;
  /** A × 10^p from the digits m: mk(524, 7) is 5.24 × 10^7 */
  const mk = (m, p) => num(m, p - (String(m).length - 1));
  const parts = (x) => { const s = String(Math.abs(x.m)); return { A: (x.m < 0 ? M : '') + s[0] + (s.length > 1 ? '.' + s.slice(1) : ''), p: x.k + s.length - 1 }; };
  const pw = (p) => `10^{${n(p)}}`;
  const raw = (A, p) => `${A} × ${pw(p)}`;
  const sf = (x) => { const { A, p } = parts(x); return raw(A, p); };
  const bsf = (x) => `(${sf(x)})`;
  /** ordinary number, with spaces from 10 000 up */
  const ord = (x) => {
    let s = String(Math.abs(x.m)), out;
    if (x.k >= 0) { out = s + '0'.repeat(x.k); if (out.length > 4) out = out.replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
    else { const d = -x.k; s = s.padStart(d + 1, '0'); let w = s.slice(0, s.length - d); if (w.length > 4) w = w.replace(/\B(?=(\d{3})+(?!\d))/g, ' '); out = w + '.' + s.slice(s.length - d); }
    return (x.m < 0 ? M : '') + out;
  };
  const ten = (p) => ord(num(1, p));
  /** whole number with d digits and no zeros */
  const sig = (r, d) => { let m = 0; for (let i = 0; i < d; i++) m = m * 10 + r.int(1, 9); return m; };
  const places = (k) => `${k} place${k === 1 ? '' : 's'}`;
  const pick2 = (r, xs) => r.shuffle(xs.slice()).slice(0, 2);
  /** digits like 405 or 6007: zeros inside */
  const inner = (r) => (r.chance(0.6) ? r.int(1, 9) * 100 + r.int(1, 9) : r.int(1, 9) * 1000 + r.int(1, 9));
  const noZero = (m) => +String(m).replace(/0/g, '');
  /** number as a decimal digit string moved one place: 47 or 0.47 from the digits 47 */
  const offForm = (m, big) => (big ? n(m / 10 ** (String(m).length - 2)) : '0.' + m);

  /* ---------- 7.05.04 Large numbers in standard form ---------- */
  /** three numbers A × 10^p, given with powers near P; the answer has an A value that misleads */
  const compare = (r, P, how) => {
    const big = r.chance(0.5), s = big ? 1 : -1, a = big ? mk(sig(r, 2), P) : mk(sig(r, 2), P), A = parts(a).A;
    const o1 = mk(sig(r, 2), P - s), o2 = r.chance(0.5) ? mk(sig(r, 2), P - 2 * s) : mk(sig(r, 2), P), same = parts(o2).p === P, B = parts(o1).A, C = parts(o2).A;
    if (big ? +B <= +A : +B >= +A) return null; if (same === (big ? +C >= +A : +C <= +A)) return null;
    const word = big ? 'larger' : 'smaller', fb = (x) => `Compare the powers first. ${pw(parts(x).p)} is ${big ? 'smaller' : 'larger'} than ${pw(P)}.`;
    return { q: `Which number is the ${big ? 'largest' : 'smallest'}?`, a: how(a), x: [['compared-the-front-numbers', how(o1), fb(o1)], same ? ['mixed-up-the-front-numbers', how(o2), `The powers are the same here, so compare ${C} and ${A}. ${A} is ${word}.`] : ['compared-the-front-numbers', how(o2), fb(o2)]], a0: a, o1, o2, P, big };
  };
  const cmp = (r, P) => { const c = compare(r, P, sf); return c && { q: c.q, a: c.a, x: c.x, why: `${ord(c.a0)} is ${c.big ? 'greater' : 'less'} than ${ord(c.o1)} and ${ord(c.o2)}.` }; };
  /** the same question with one of the three numbers written as an ordinary number */
  const mixed = (r, c) => {
    const i = r.int(0, 2), o = [c.o1, c.o2][i], x = c.x.map((v) => v.slice()); if (o) { x[i][1] = ord(o); x[i][2] = `${ord(o)} = ${sf(o)}. ${x[i][2]}`; }
    return { q: c.q, a: o ? c.a : ord(c.a0), x, why: `${sf(c.a0)} = ${ord(c.a0)}, which is ${c.big ? 'greater' : 'less'} than ${ord(c.o1)} and ${ord(c.o2)}.` };
  };
  play('7.05.04', {
    quick: {
      'write-in-standard-form': (r) => {
        const d = r.int(2, 3), m = sig(r, d), z = r.int(2, 6), x = num(m, z), { A, p } = parts(x);
        return { form: true, q: `Write ${ord(x)} in standard form.`, a: sf(x),
          x: pick2(r, [['counted-the-zeros', raw(A, z), `This counts the ${z} zeros. The digits move ${p} places from ${A} to ${ord(x)}.`], ['counted-the-digits', raw(A, p + 1), `${ord(x)} has ${p + 1} digits, but the first digit only moves ${p} places.`], ['number-too-big', raw(m, z), `The size is right, but this is not standard form. ${m} is not less than 10.`]]),
          why: `${A} is between 1 and 10. From ${A} to ${ord(x)} the digits move ${p} places.` };
      },
      'millions-and-billions': (r) => {
        const [w, P] = r.pick([['million', 6], ['billion', 9]]), m = sig(r, 2), two = r.chance(0.5), x = num(m, two ? P : P - 1), { A, p } = parts(x), label = `${two ? m : n(m / 10)} ${w}`;
        return { form: true, q: `Write ${label} in standard form.`, a: sf(x),
          x: pick2(r, [two ? [`used-one-${w}`, raw(A, P), `${pw(P)} is 1 ${w}, so this is only ${A} ${w}.`] : ['counted-the-zeros', raw(A, P - 1), `${ord(x)} has ${P - 1} zeros, but the digits move ${P} places.`], ['counted-the-digits', raw(A, p + 1), `${ord(x)} has ${p + 1} digits, but the first digit only moves ${p} places.`], two ? ['number-too-big', raw(m, P), `The size is right, but this is not standard form. ${m} is not less than 10.`] : ['mixed-up-million-and-billion', raw(A, 15 - P), `${pw(15 - P)} is 1 ${P === 6 ? 'billion' : 'million'}, so this is ${A} ${P === 6 ? 'billion' : 'million'}.`]]),
          why: `${label} = ${ord(x)}. From ${A} the digits move ${p} places.` };
      },
      'which-is-standard-form': (r) => {
        const f = () => sig(r, r.int(2, 3)), g = f(), b = f(), s = f(), one = r.chance(0.3) ? sig(r, 1) : g, w = r.chance(0.5) ? b : r.int(11, 99); if (w % 10 === 0) return null;
        const B = w === b && String(b).length === 3 ? n(b / 10) : n(w), S = '0.' + String(s).slice(0, 2);
        return { form: true, q: 'Which number is written in standard form?', a: sf(mk(one, r.int(3, 9))),
          x: [['number-too-big', raw(B, r.int(3, 9)), `${B} is not less than 10.`], ['number-too-small', raw(S, r.int(3, 9)), `${S} is less than 1.`]],
          why: 'The first number must be at least 1 and less than 10, and it is multiplied by a power of 10.' };
      },
      'fix-the-first-number': (r) => {
        const m = sig(r, r.int(2, 3)), big = r.chance(0.6), P = r.int(3, 8), s = big ? 1 : -1, A = parts(num(m, 0)).A, B = offForm(m, big);
        return { q: `Write ${raw(B, P)} in standard form.`, a: raw(A, P + s),
          x: [['changed-the-power-the-wrong-way', raw(A, P - s), `${B} became ${big ? '10 times smaller' : '10 times bigger'}, so the power must go ${big ? 'up' : 'down'} by 1, not ${big ? 'down' : 'up'}.`], ['forgot-to-change-the-power', raw(A, P), `This is ${big ? '10 times too small' : '10 times too big'}. When ${B} changes to ${A}, the power must change too.`]],
          why: `${B} = ${A} ${big ? '×' : '÷'} 10, so the power goes ${big ? 'up' : 'down'} by 1: ${raw(A, P + s)}.` };
      },
      'zeros-in-the-middle': (r) => {
        const m = inner(r), z = r.int(3, 6), x = num(m, z), { A, p } = parts(x), l = parts(mk(noZero(m), p)).A;
        return { q: `Write ${ord(x)} in standard form.`, a: sf(x),
          x: [['lost-the-zeros-inside', raw(l, p), `${raw(l, p)} is ${ord(mk(noZero(m), p))}. The ${String(m).length === 3 ? 'zero' : 'zeros'} inside ${m} must stay.`], r.chance(0.5) ? ['counted-the-zeros-at-the-end', raw(A, z), `This only counts the ${z} zeros at the end. The digits move ${p} places.`] : ['counted-the-digits', raw(A, p + 1), `${ord(x)} has ${p + 1} digits, but the first digit only moves ${p} places.`]],
          why: `Keep every digit from the first to the last that is not zero: ${A}. The digits move ${p} places.` };
      },
      'compare-numbers': (r) => cmp(r, r.int(4, 7)),
    },
    spot: {
      'counted-the-zeros': (r) => {
        const m = sig(r, r.int(2, 3)), z = r.int(2, 6), x = num(m, z), { A, p } = parts(x);
        return { q: `Write ${ord(x)} in standard form.`, lines: [`${A} is between 1 and 10`, [`There are ${z} zeros, so the digits move ${z} places`], `Answer: ${raw(A, z)}`], got: raw(A, z), a: sf(x),
          why: `Count the places the digits move, not the zeros. The first ${String(m)[0]} moves ${p} places.`, fix: [`${A} to ${ord(x)}: the digits move ${p} places`, `Answer: ${sf(x)}`] };
      },
      'first-number-too-big': (r) => {
        const m = sig(r, 3), z = r.int(2, 6), x = num(m, z), { A, p } = parts(x), B = n(m / 10);
        return { form: true, q: `Write ${ord(x)} in standard form.`, lines: [[`${B} is between 1 and 10`], `${B} to ${ord(x)}: the digits move ${p - 1} places`, `Answer: ${raw(B, p - 1)}`], got: raw(B, p - 1), a: sf(x),
          why: `${B} is more than 10. The first number must be less than 10.`, fix: [`${A} is between 1 and 10`, `${A} to ${ord(x)}: the digits move ${p} places`, `Answer: ${sf(x)}`] };
      },
      'changed-the-power-the-wrong-way': (r) => {
        const m = sig(r, 2), big = r.chance(0.6), P = r.int(3, 8), s = big ? 1 : -1, A = n(m / 10), B = offForm(m, big), op = big ? '×' : '÷';
        return { q: `Write ${raw(B, P)} in standard form.`, lines: [`${B} = ${A} ${op} 10`, [`${A} ${op} 10 × ${pw(P)} = ${raw(A, P - s)}`], `Answer: ${raw(A, P - s)}`], got: raw(A, P - s), a: raw(A, P + s),
          why: big ? `Multiplying ${pw(P)} by another 10 makes the power go up by 1.` : `Dividing ${pw(P)} by 10 makes the power go down by 1.`, fix: [`${A} ${op} 10 × ${pw(P)} = ${raw(A, P + s)}`] };
      },
      'lost-the-zeros-inside': (r) => {
        const m = inner(r), z = r.int(2, 5), x = num(m, z), { A, p } = parts(x), y = mk(noZero(m), p), l = parts(y).A;
        return { q: `Write ${ord(x)} in standard form.`, lines: r.chance(0.5) ? [[`${ord(x)} = ${l} × ${ten(p)}`], `${ten(p)} = ${pw(p)}`, `Answer: ${sf(y)}`] : [maybe(r, `${ten(p)} = ${pw(p)}`), [`${ord(x)} = ${l} × ${ten(p)}`], `Answer: ${sf(y)}`], got: sf(y), a: sf(x),
          why: `${l} × ${ten(p)} is ${ord(y)}. The ${String(m).length === 3 ? 'zero' : 'zeros'} inside ${m} must stay.`, fix: [`${ord(x)} = ${A} × ${ten(p)}`, `Answer: ${sf(x)}`] };
      },
      'wrong-power-for-a-million': (r) => {
        const [w, P] = r.pick([['million', 6], ['billion', 9]]), m = sig(r, 2), A = n(m / 10), x = num(m, P - 1);
        return { q: `Write ${A} ${w} in standard form.`, lines: [maybe(r, `${A} ${w} = ${A} × 1 ${w}`), maybe(r, `1 ${w} = ${ten(P)}`), [`1 ${w} = ${pw(P + 1)}`], `Answer: ${raw(A, P + 1)}`], got: raw(A, P + 1), a: sf(x),
          why: `1 ${w} has ${P + 1} digits, but only ${P} zeros. The power is the number of zeros after the 1.`, fix: [`1 ${w} = ${pw(P)}`, `Answer: ${sf(x)}`] };
      },
    },
  });

  /* ---------- 7.05.05 Small numbers in standard form ---------- */
  play('7.05.05', {
    quick: {
      'write-in-standard-form': (r) => {
        const d = r.int(2, 3), m = sig(r, d), p = -r.int(2, 6), x = mk(m, p), { A } = parts(x);
        return { q: `Write ${ord(x)} in standard form.`, a: sf(x),
          x: pick2(r, [['counted-zeros-after-the-point', raw(A, p + 1), `This counts the ${-p - 1 === 1 ? 'one zero' : -p - 1 + ' zeros'} after the point. The digits move ${-p} places.`], ['counted-all-the-decimal-places', raw(A, x.k), `This counts all ${-x.k} decimal places. The digits only move ${-p} places to make ${A}.`], ['power-not-negative', raw(A, -p), `This is ${ord(mk(m, -p))}. A number less than 1 needs a negative power.`]]),
          why: `The digits move ${-p} places to make ${A}. The number is less than 1, so the power is ${n(p)}.` };
      },
      'zeros-in-the-middle': (r) => {
        const m = inner(r), p = -r.int(2, 5), x = mk(m, p), { A } = parts(x), l = mk(noZero(m), p);
        return { q: `Write ${ord(x)} in standard form.`, a: sf(x),
          x: [['lost-the-zeros-inside', sf(l), `This is ${ord(l)}. The ${String(m).length === 3 ? 'zero' : 'zeros'} inside ${m} must stay.`], r.chance(0.5) ? ['counted-zeros-after-the-point', raw(A, p + 1), `The digits move ${-p} places to make ${A}, not ${-p - 1}.`] : ['counted-all-the-decimal-places', raw(A, x.k), `This counts all ${-x.k} decimal places. The digits only move ${-p} places to make ${A}.`]],
          why: `Keep the zeros between the other digits: ${A}. The digits move ${-p} places, so the power is ${n(p)}.` };
      },
      'fix-the-first-number': (r) => {
        const m = sig(r, r.int(2, 3)), big = r.chance(0.6), P = -r.int(3, 8), s = big ? 1 : -1, A = parts(num(m, 0)).A, B = offForm(m, big);
        return { q: `Write ${raw(B, P)} in standard form.`, a: raw(A, P + s),
          x: [['changed-the-power-the-wrong-way', raw(A, P - s), `${B} became ${big ? '10 times smaller' : '10 times bigger'}, so the power must go ${big ? 'up' : 'down'} by 1. One ${big ? 'more' : 'less'} than ${n(P)} is ${n(P + s)}.`], ['forgot-to-change-the-power', raw(A, P), `This is ${big ? '10 times too small' : '10 times too big'}. When ${B} changes to ${A}, the power must change too.`]],
          why: `${B} = ${A} ${big ? '×' : '÷'} 10, so the power goes ${big ? 'up' : 'down'} by 1: ${n(P)} becomes ${n(P + s)}.` };
      },
      'which-is-standard-form': (r) => {
        const m = sig(r, 2), p = -r.int(2, 6), x = mk(m, p);
        return { form: true, q: `Which is ${ord(x)} in standard form?`, a: sf(x),
          x: [['number-too-big', raw(m, p - 1), `This is equal to ${ord(x)}, but ${m} is not less than 10.`], ['number-too-small', raw('0.' + m, p + 1), `This is equal to ${ord(x)}, but 0.${m} is less than 1.`]],
          why: `All three are equal, but only ${n(m / 10)} is at least 1 and less than 10.` };
      },
      'compare-numbers': (r) => cmp(r, -r.int(3, 6)),
      'what-size-is-it': (r) => {
        const kind = r.pick(['small', 'small', 'big', 'neg']), m = r.chance(0.5) ? sig(r, 1) : sig(r, 2), p = kind === 'big' || (kind === 'neg' && r.chance(0.5)) ? r.int(2, 8) : -r.int(2, 8), x = mk(kind === 'neg' ? -m : m, p);
        const L = ['Less than 0', 'Between 0 and 1', 'More than 1'], i = { neg: 0, small: 1, big: 2 }[kind];
        const fb = { small: [0, `The power is negative, but the number is not. ${pw(p)} means divide by 10, ${-p} times.`, 2, `${pw(p)} makes the number smaller, not bigger.`], big: [0, 'There is no minus sign, so the number is positive.', 1, `${pw(p)} makes the number bigger. Only a negative power gives a number this small.`], neg: [1, `The minus sign in front of the ${m < 10 ? m : n(m / 10)} makes the whole number negative.`, 2, `The minus sign in front of the ${m < 10 ? m : n(m / 10)} makes the whole number negative.`] }[kind];
        return { q: `What size is ${sf(x)}?`, a: L[i], x: [['misread-the-signs', L[fb[0]], fb[1]], ['misread-the-power', L[fb[2]], fb[3]]], why: `${sf(x)} = ${ord(x)}.` };
      },
    },
    spot: {
      'counted-the-zeros': (r) => {
        const m = sig(r, r.int(2, 3)), p = -r.int(3, 6), x = mk(m, p), { A } = parts(x);
        return { q: `Write ${ord(x)} in standard form.`, lines: [maybe(r, `${A} is between 1 and 10`), [`There are ${-p - 1} zeros after the point, so the digits move ${-p - 1} places`], `Answer: ${raw(A, p + 1)}`], got: raw(A, p + 1), a: sf(x),
          why: `To make ${A}, the ${String(m)[0]} must move past the point as well. That is ${-p} places.`, fix: [`${ord(x)} to ${A}: the digits move ${-p} places`, `Answer: ${sf(x)}`] };
      },
      'power-not-negative': (r) => {
        const m = sig(r, r.int(2, 3)), p = -r.int(2, 6), x = mk(m, p), { A } = parts(x);
        return { q: `Write ${ord(x)} in standard form.`, lines: [`${A} is between 1 and 10`, `The digits move ${-p} places`, [`So the power is ${-p}`], `Answer: ${raw(A, -p)}`], got: raw(A, -p), a: sf(x),
          why: `${raw(A, -p)} is ${ord(mk(m, -p))}. The number is less than 1, so the power is negative.`, fix: [`The power is ${n(p)}`, `Answer: ${sf(x)}`] };
      },
      'changed-the-power-the-wrong-way': (r) => {
        const m = sig(r, 2), big = r.chance(0.6), P = -r.int(3, 8), s = big ? 1 : -1, A = n(m / 10), B = offForm(m, big), op = big ? '×' : '÷';
        return { q: `Write ${raw(B, P)} in standard form.`, lines: [`${B} = ${A} ${op} 10`, [`${A} ${op} 10 × ${pw(P)} = ${raw(A, P - s)}`], `Answer: ${raw(A, P - s)}`], got: raw(A, P - s), a: raw(A, P + s),
          why: `${big ? 'Multiplying' : 'Dividing'} by 10 makes the power go ${big ? 'up' : 'down'} by 1. One ${big ? 'more' : 'less'} than ${n(P)} is ${n(P + s)}.`, fix: [`${A} ${op} 10 × ${pw(P)} = ${raw(A, P + s)}`] };
      },
      'first-number-too-small': (r) => {
        const m = sig(r, 2), p = -r.int(3, 6), x = mk(m, p), A = n(m / 10), B = '0.' + m;
        return { form: true, q: `Write ${ord(x)} in standard form.`, lines: [[`${B} is between 1 and 10`], `${ord(x)} to ${B}: the digits move ${-p - 1} places`, `Answer: ${raw(B, p + 1)}`], got: raw(B, p + 1), a: sf(x),
          why: `${B} is less than 1. The first number must be at least 1.`, fix: [`${A} is between 1 and 10`, `${ord(x)} to ${A}: the digits move ${-p} places`, `Answer: ${sf(x)}`] };
      },
      'compared-powers-the-wrong-way': (r) => {
        const P = -r.int(3, 6), a = mk(sig(r, 2), P), o = mk(sig(r, 2), P - r.int(1, 2)), Q = parts(o).p, [f, g] = r.shuffle([a, o]);
        return { q: `Which is larger, ${sf(f)} or ${sf(g)}?`, lines: [maybe(r, 'Compare the powers first'), [`${n(Q)} is greater than ${n(P)}`], `So ${pw(Q)} is greater than ${pw(P)}`, `Larger number: ${sf(o)}`], got: sf(o), a: sf(a),
          why: `${n(Q)} is less than ${n(P)}. A more negative power gives a smaller number.`, fix: [`${pw(P)} = ${ten(P)} and ${pw(Q)} = ${ten(Q)}`, `Larger number: ${sf(a)}`] };
      },
    },
  });

  /* ---------- 7.05.06 Positive powers to ordinary numbers ---------- */
  play('7.05.06', {
    quick: {
      'write-as-an-ordinary-number': (r) => {
        const d = r.int(2, 3), m = sig(r, d), p = r.int(d, 7), x = mk(m, p), { A } = parts(x);
        return { q: `Write ${sf(x)} as an ordinary number.`, a: ord(x),
          x: pick2(r, [['added-zeros', ord(num(m, p)), `This writes ${p} zeros after ${m}. Start at ${A} and move the digits only ${p} places.`], ['one-place-short', ord(mk(m, p - 1)), `This is ${sf(mk(m, p - 1))}. The digits must move ${p} places, not ${p - 1}.`], ['moved-the-wrong-way', ord(mk(m, -p)), 'The digits have moved the wrong way. A positive power makes the number bigger.']]),
          why: `${pw(p)} = ${ten(p)}, so move the digits of ${A} by ${p} places: ${ord(x)}.` };
      },
      'zeros-in-the-middle': (r) => {
        const m = inner(r), p = r.int(4, 7), x = mk(m, p), { A } = parts(x), l = mk(noZero(m), p);
        return { q: `Write ${sf(x)} as an ordinary number.`, a: ord(x),
          x: [['lost-the-zeros-inside', ord(l), `This is ${sf(l)}. The ${String(m).length === 3 ? 'zero' : 'zeros'} inside ${A} must stay.`], r.chance(0.5) ? ['added-zeros', ord(num(m, p)), `This writes ${p} zeros after ${m}. Start at ${A} and move the digits only ${p} places.`] : ['one-place-short', ord(mk(m, p - 1)), `This is ${sf(mk(m, p - 1))}. The digits must move ${p} places, not ${p - 1}.`]],
          why: `Move the digits of ${A} by ${p} places, and keep the ${String(m).length === 3 ? 'zero' : 'zeros'} inside: ${ord(x)}.` };
      },
      'still-a-decimal': (r) => {
        const d = r.int(3, 4), m = sig(r, d), p = r.int(1, d - 2), x = mk(m, p), { A } = parts(x);
        return { q: `Write ${sf(x)} as an ordinary number.`, a: ord(x),
          x: pick2(r, [['removed-the-point', n(m), `The decimal point has gone. That moves the digits ${places(d - 1)}, not ${p}.`], ['moved-the-wrong-way', ord(mk(m, -p)), `The digits have moved the wrong way. Multiplying by ${ten(p)} makes the number bigger.`], ...(p > 1 ? [['one-place-short', ord(mk(m, p - 1)), `This moves the digits ${places(p - 1)}. The power is ${p}, so move them ${p} places.`]] : [])]),
          why: `${pw(p)} = ${ten(p)}, and ${A} × ${ten(p)} = ${ord(x)}.` };
      },
      'compare-numbers': (r) => {
        const P = r.int(4, 6), c = compare(r, P, sf); return c && mixed(r, c);
      },
      'how-many-times-bigger': (r) => {
        const m = sig(r, 2), p = r.int(2, 5), k = r.int(2, 4), a = mk(m, p + k), b = mk(m, p);
        return { q: `How many times bigger is ${sf(a)} than ${sf(b)}?`, a: ten(k),
          x: pick2(r, [['only-subtracted-the-powers', n(k), `The powers differ by ${k}, but each step means × 10. So it is more than ${k} times bigger.`], ['multiplied-ten-by-the-power', n(10 * k), `${pw(k)} means ${Array(k).fill(10).join(' × ')}, not 10 × ${k}.`], ...(r.chance(0.5) ? [['one-zero-too-many', ten(k + 1), `${ten(k + 1)} is ${pw(k + 1)}. The powers ${p + k} and ${p} only differ by ${k}.`]] : [])]),
          why: `The powers differ by ${p + k} − ${p} = ${k}, and ${pw(k)} = ${ten(k)}.` };
      },
      'what-a-power-means': (r) => {
        const m = r.int(2, 9), p = r.int(2, 7), x = num(m, p);
        return { q: `Work out ${sf(x)}.`, a: ord(x),
          x: pick2(r, [['multiplied-ten-by-the-power', n(m * 10 * p), `This uses 10 × ${p} = ${10 * p}. ${pw(p)} is 1 followed by ${p} zeros.`], ['one-zero-short', ord(num(m, p - 1)), `This is ${m} × ${ten(p - 1)}. ${pw(p)} is 1 followed by ${p} zeros.`], ...(r.chance(0.5) ? [['one-zero-too-many', ord(num(m, p + 1)), `This is ${m} × ${ten(p + 1)}. ${pw(p)} is 1 followed by ${p} zeros.`]] : [])]),
          why: `${pw(p)} = ${ten(p)}, and ${m} × ${ten(p)} = ${ord(x)}.` };
      },
    },
    spot: {
      'added-zeros': (r) => {
        const m = sig(r, r.int(2, 3)), p = r.int(3, 6), x = mk(m, p), { A } = parts(x);
        return { q: `Write ${sf(x)} as an ordinary number.`, lines: [maybe(r, `The power is ${p}, so the number gets bigger`), [`× ${pw(p)} means write ${m} with ${p} zeros after it`], `Answer: ${ord(num(m, p))}`], got: ord(num(m, p)), a: ord(x),
          why: `The power is the number of places the digits move from ${A}. It is not the number of zeros.`, fix: [`${A} × ${ten(p)}: the digits move ${p} places`, `Answer: ${ord(x)}`] };
      },
      'multiplied-ten-by-the-power': (r) => {
        const m = sig(r, 2), p = r.int(2, 6), x = mk(m, p), A = n(m / 10), w = num(m * p, 0);
        return { q: `Write ${sf(x)} as an ordinary number.`, lines: [maybe(r, `Work out ${pw(p)} first`), [`${pw(p)} = ${10 * p}`], `${A} × ${10 * p} = ${ord(w)}`], got: ord(w), a: ord(x),
          why: `${pw(p)} means ${p} tens multiplied together: ${Array(p).fill(10).join(' × ')}.`, fix: [`${pw(p)} = ${ten(p)}`, `${A} × ${ten(p)} = ${ord(x)}`] };
      },
      'lost-the-zeros-inside': (r) => {
        const m = inner(r), p = r.int(4, 7), x = mk(m, p), { A } = parts(x), l = mk(noZero(m), p);
        return { q: `Write ${sf(x)} as an ordinary number.`, lines: [maybe(r, `${pw(p)} = ${ten(p)}`), [`${A} × ${ten(p)} = ${ord(l)}`], `Answer: ${ord(l)}`], got: ord(l), a: ord(x),
          why: `The ${String(m).length === 3 ? 'zero' : 'zeros'} inside ${A} must stay. ${ord(l)} is ${sf(l)}.`, fix: [`${A} × ${ten(p)} = ${ord(x)}`] };
      },
      'moved-the-wrong-way': (r) => {
        const m = sig(r, r.int(2, 3)), p = r.int(3, 6), x = mk(m, p), y = mk(m, -p), { A } = parts(x);
        const rows = [[`Multiplying by ${pw(p)} makes ${A} smaller`], `The digits move ${p} places`];
        return { q: `Write ${sf(x)} as an ordinary number.`, lines: [...r.shuffle(rows), `Answer: ${ord(y)}`], got: ord(y), a: ord(x),
          why: `${pw(p)} is ${ten(p)}. Multiplying by ${ten(p)} makes ${A} bigger.`, fix: [`${A} × ${ten(p)}: the digits move ${p} places`, `Answer: ${ord(x)}`] };
      },
      'compared-the-front-numbers': (r) => {
        const P = r.int(4, 6), a = mk(sig(r, 2), P), o = mk(sig(r, 2), P - 1), A = parts(a).A, B = parts(o).A, [f, g] = r.shuffle([a, o]); if (+B <= +A) return null;
        return { q: `Which is larger, ${sf(f)} or ${sf(g)}?`, lines: [maybe(r, `${B} is greater than ${A}`), [`${sf(o)} is greater than ${sf(a)}`], `Larger number: ${sf(o)}`], got: sf(o), a: sf(a),
          why: `Compare the powers first. ${pw(P)} is 10 times as big as ${pw(P - 1)}.`, fix: [`${sf(a)} = ${ord(a)}`, `${sf(o)} = ${ord(o)}`, `Larger number: ${sf(a)}`] };
      },
    },
  });

  /* ---------- 7.05.07 Negative powers to ordinary numbers ---------- */
  play('7.05.07', {
    quick: {
      'write-as-an-ordinary-number': (r) => {
        const m = sig(r, r.int(1, 3)), k = r.int(2, 6), x = mk(m, -k), { A } = parts(x), z = mk(m, -k - 1);
        return { q: `Write ${sf(x)} as an ordinary number.`, a: ord(x),
          x: pick2(r, [['one-zero-too-many', ord(z), `This has ${k} zeros after the point. The digits move ${k} places, so there should be ${k - 1 === 1 ? 'one zero' : k - 1 + ' zeros'} after the point.`], ['moved-the-wrong-way', ord(mk(m, k)), 'The digits have moved the wrong way. A negative power makes the number smaller.'], ['one-place-short', ord(mk(m, 1 - k)), `This moves the digits ${places(k - 1)}. The power is ${n(-k)}, so move them ${k} places.`], ['made-it-negative', M + ord(x), 'The power is negative, but the number is not. A negative power means divide.']]),
          why: `${pw(-k)} means divide by 10, ${k} times. Move the digits of ${A} by ${k} places: ${ord(x)}.` };
      },
      'zeros-in-the-middle': (r) => {
        const m = inner(r), k = r.int(2, 5), x = mk(m, -k), { A } = parts(x), l = mk(noZero(m), -k), s = r.chance(0.5) ? 1 : -1;
        return { q: `Write ${sf(x)} as an ordinary number.`, a: ord(x),
          x: [['lost-the-zeros-inside', ord(l), `This is ${sf(l)}. The ${String(m).length === 3 ? 'zero' : 'zeros'} inside ${A} must stay.`], ['wrong-number-of-places', ord(mk(m, -k - s)), `This moves the digits ${places(k + s)}. The power is ${n(-k)}, so move them ${k} places.`]],
          why: `Move the digits of ${A} by ${k} places, and keep the ${String(m).length === 3 ? 'zero' : 'zeros'} inside: ${ord(x)}.` };
      },
      'what-a-negative-power-means': (r) => {
        const m = sig(r, r.int(1, 2)), k = r.int(2, 5), A = parts(mk(m, 0)).A;
        return { q: `Which is the same as ${raw(A, -k)}?`, a: `${A} ÷ ${ten(k)}`,
          x: [r.chance(0.5) ? ['multiplied-ten-by-the-power', `${A} ÷ ${10 * k}`, `${pw(k)} is ${ten(k)}, not 10 × ${k} = ${10 * k}.`] : ['ignored-the-minus', `${A} × ${ten(k)}`, `This is ${raw(A, k)}. A negative power means divide.`], ['made-it-negative', `${A} × (${M}${ten(k)})`, 'A negative power does not make the number negative. It means divide.']],
          why: `${pw(-k)} means divide by 10, ${k} times. That is the same as dividing by ${ten(k)}.` };
      },
      'compare-numbers': (r) => {
        const c = compare(r, -r.int(2, 5), sf); return c && mixed(r, c);
      },
      'write-as-a-fraction': (r) => {
        const m = r.pick([1, 3, 7, 9]), k = r.int(2, 6);
        return { q: `Write ${raw(m, -k)} as a fraction.`, a: `{${m}|${ten(k)}}`,
          x: pick2(r, [...(F.gcd(m, 10 * k) > 1 ? [] : [['multiplied-ten-by-the-power', `{${m}|${10 * k}}`, `${pw(k)} is ${ten(k)}, not 10 × ${k}.`]]), ['one-zero-short', `{${m}|${ten(k - 1)}}`, `This is ${raw(m, 1 - k)}. The bottom number needs ${k} zeros.`], ['one-zero-too-many', `{${m}|${ten(k + 1)}}`, `This is ${raw(m, -k - 1)}. The bottom number needs ${k} zeros.`]]),
          why: `${pw(-k)} = {1|${ten(k)}}, so ${raw(m, -k)} = {${m}|${ten(k)}}.` };
      },
      'how-many-times-bigger': (r) => {
        const m = sig(r, r.int(1, 2)), k = r.int(2, 4), p = -r.int(2, 4), a = mk(m, p), b = mk(m, p - k), t = k - 2 * p;
        return { q: `How many times bigger is ${sf(a)} than ${sf(b)}?`, a: ten(k),
          x: pick2(r, [['only-subtracted-the-powers', n(k), `The powers differ by ${k}, but each step means × 10. So it is more than ${k} times bigger.`], ['multiplied-ten-by-the-power', n(10 * k), `${pw(k)} means ${Array(k).fill(10).join(' × ')}, not 10 × ${k}.`], ['ignored-the-minus-signs', ten(t), `This adds ${-p} and ${k - p}. Find the difference between ${n(p)} and ${n(p - k)} instead.`]]),
          why: `From ${n(p - k)} to ${n(p)} is ${k} steps, and ${pw(k)} = ${ten(k)}.` };
      },
    },
    spot: {
      'too-many-zeros': (r) => {
        const m = sig(r, r.int(1, 3)), k = r.int(3, 6), x = mk(m, -k), y = mk(m, -k - 1), { A } = parts(x);
        return { q: `Write ${sf(x)} as an ordinary number.`, lines: [maybe(r, 'The power is negative, so the number gets smaller'), [`${pw(-k)} means ${k} zeros after the point`], `Answer: ${ord(y)}`], got: ord(y), a: ord(x),
          why: `${pw(-k)} = ${ten(-k)}. The digits move ${k} places, so there are only ${k - 1} zeros after the point.`, fix: [`${A} ÷ ${ten(k)}: the digits move ${k} places`, `Answer: ${ord(x)}`] };
      },
      'made-it-negative': (r) => {
        const m = sig(r, r.int(1, 3)), k = r.int(2, 6), x = mk(m, -k), { A } = parts(x);
        const rows = r.shuffle([[`The power is negative, so the answer is negative`], `${A} ÷ ${ten(k)} = ${ord(x)}`]);
        return { q: `Write ${sf(x)} as an ordinary number.`, lines: [...rows, `Answer: ${M}${ord(x)}`], got: M + ord(x), a: ord(x),
          why: 'A negative power means divide. It does not make the number negative.', fix: [`${A} ÷ ${ten(k)} = ${ord(x)}`] };
      },
      'moved-the-wrong-way': (r) => {
        const m = sig(r, r.int(2, 3)), k = r.int(3, 6), x = mk(m, -k), y = mk(m, k), { A } = parts(x);
        return { q: `Write ${sf(x)} as an ordinary number.`, lines: [maybe(r, `The digits move ${k} places`), [`${sf(x)} = ${A} × ${ten(k)}`], `Answer: ${ord(y)}`], got: ord(y), a: ord(x),
          why: `The power is negative, so divide by ${ten(k)}. The number gets smaller.`, fix: [`${sf(x)} = ${A} ÷ ${ten(k)}`, `Answer: ${ord(x)}`] };
      },
      'multiplied-ten-by-the-power': (r) => {
        const k = r.int(2, 6), j = r.int(Math.ceil(11 / k), Math.floor(99 / k)), m = j * k, x = mk(m, -k), { A } = parts(x), w = h(j); if (m < 10) return null;
        return { q: `Write ${sf(x)} as an ordinary number.`, lines: [maybe(r, 'A negative power means divide'), [`${sf(x)} = ${A} ÷ ${10 * k}`], `Answer: ${w}`], got: w, a: ord(x),
          why: `${pw(k)} is ${ten(k)}, not 10 × ${k}.`, fix: [`${sf(x)} = ${A} ÷ ${ten(k)}`, `Answer: ${ord(x)}`] };
      },
      'compared-powers-the-wrong-way': (r) => {
        const P = r.int(2, 5), a = mk(sig(r, 2), -P), Q = P + r.int(1, 2), o = mk(sig(r, 2), -Q), [f, g] = r.shuffle([a, o]);
        return { q: `Which is larger, ${sf(f)} or ${sf(g)}?`, lines: [maybe(r, `${Q} is greater than ${P}`), [`${pw(-Q)} is greater than ${pw(-P)}`], `Larger number: ${sf(o)}`], got: sf(o), a: sf(a),
          why: `${pw(-Q)} means divide by 10 more times, so it is smaller.`, fix: [`${sf(a)} = ${ord(a)}`, `${sf(o)} = ${ord(o)}`, `Larger number: ${sf(a)}`] };
      },
    },
  });

  /* ---------- 7.05.08 Multiplying and dividing with a calculator ---------- */
  const EXP = '[×10^{x}]';
  const keys = (x) => { const { A, p } = parts(x); return `${A} ${EXP} ${p < 0 ? '(−) ' + -p : p}`; };
  /** what a pupil reads if they count the zeros at the end of a whole number */
  const zerosAs = (x) => raw(parts(x).A, x.k);
  const S2 = (r) => sig(r, 2);
  /** the right answer to x × y, whole number with zeros at the end */
  const bigTimes = (r) => { const x = mk(S2(r), r.int(4, 6)), y = mk(S2(r), -r.int(1, 3)), T = mul(x, y); return T.k < 1 || parts(T).A.length < 3 ? null : { x, y, T }; };
  /** x ÷ d = T, with T a 2-digit A */
  const bigDivide = (r, neg) => { const T = mk(S2(r), r.int(2, 5)), d = mk(r.int(2, 9), neg ? -r.int(1, 3) : r.int(2, 3)); return { x: mul(T, d), d, T }; };
  const WORDS = [
    { big: 'A pile of sand has a mass of', u: 'g', k: [5, 8], bigP: [5, 8], one: 'One grain has a mass of', oneP: [-5, -3], div: 'How many grains are in the pile?', things: 'grains of sand', mul: 'What is the total mass?' },
    { big: 'A stack of paper is', k: [2, 4], u: 'm tall', bigP: [-2, -1], one: 'One sheet is', oneP: [-4, -4], oneU: 'm thick', div: 'How many sheets are in the stack?', things: 'sheets of paper', mul: 'How tall is the stack?' },
    { big: 'A water tank holds', k: [3, 7], u: 'ml', bigP: [6, 8], one: 'One drop of water is', oneP: [-2, -1], div: 'How many drops fill the tank?', things: 'drops of water', mul: 'How many millilitres is that?' },
  ];
  play('7.05.08', {
    quick: {
      'multiply': (r) => {
        const t0 = bigTimes(r); if (!t0) return null; const { x, y, T } = t0, q = -parts(y).p, w = mul(x, mk(y.m, q));
        return { calc: true, q: `Work out ${bsf(x)} × ${bsf(y)}. Give your answer in standard form.`, a: sf(T),
          x: pick2(r, [['counted-the-zeros-on-the-display', zerosAs(T), `The display shows ${ord(T)}. This counts the ${T.k === 1 ? 'one zero' : T.k + ' zeros'}. Count the places the digits move.`], ['missed-the-minus-key', sf(w), `This uses ${pw(q)} instead of ${pw(-q)}. Press the (−) key before the ${q}.`], ['extra-times-ten', sf(num(T.m, T.k + 2)), `This is 100 times too big. The ${EXP} key already includes the × 10, so do not type × 10 as well for each number.`]]),
          why: `The display shows ${ord(T)}. In standard form this is ${sf(T)}.` };
      },
      'divide': (r) => {
        const neg = r.chance(0.4), { x, d, T } = bigDivide(r, neg), q = parts(d).p, w = num(T.m, T.k + 2 * q); if (T.k < 1) return null;
        return { calc: true, q: `Work out ${bsf(x)} ÷ ${bsf(d)}. Give your answer in standard form.`, a: sf(T),
          x: [neg ? ['missed-the-minus-key', sf(w), `This uses ${pw(-q)} instead of ${pw(q)}. Press the (−) key before the ${-q}.`] : ['no-brackets', sf(w), `This happens if you type × 10 without brackets. The calculator divides by ${parts(d).A} and then **multiplies** by ${pw(q)}.`], ['counted-the-zeros-on-the-display', zerosAs(T), `The display shows ${ord(T)}. This counts the ${T.k === 1 ? 'one zero' : T.k + ' zeros'}. Count the places the digits move.`]],
          why: `Use the ${EXP} key or brackets. The display shows ${ord(T)}, which is ${sf(T)}.` };
      },
      'read-the-display': (r) => {
        const small = r.chance(0.5), m = sig(r, r.int(2, 3)), p = small ? -r.int(3, 6) : r.int(4, 8), x = mk(m, p), { A } = parts(x), z = small ? p + 1 : x.k;
        return { q: `A calculator display shows ${ord(x)}.\nWhat is this in standard form?`, a: sf(x),
          x: [['counted-the-zeros', raw(A, z), small ? `This counts the ${-p - 1} zeros after the point. The digits move ${-p} places.` : `This counts the ${z === 1 ? 'one zero' : z + ' zeros'} at the end. The digits move ${p} places.`], r.chance(0.5) ? ['wrong-sign-on-the-power', raw(A, -p), small ? `This is ${ord(mk(m, -p))}. The display is less than 1, so the power is negative.` : `This is ${ord(mk(m, -p))}. The display is more than 1, so the power is positive.`] : ['one-place-out', raw(A, p + 1), `This is ${ord(mk(m, p + 1))}, which is 10 times too big.`]],
          why: `From ${A} to ${ord(x)} the digits move ${Math.abs(p)} places${small ? ' and the number is less than 1' : ''}, so the power is ${n(p)}.` };
      },
      'which-keys': (r) => {
        const m = S2(r), neg = r.chance(0.5), p = r.int(3, 9), x = mk(m, neg ? -p : p), A = n(m / 10), e = neg ? `(−) ${p}` : p;
        return { q: `Which keys enter ${sf(x)}?`, a: `${A} ${EXP} ${e}`,
          x: [['extra-times-ten', `${A} × 10 ${EXP} ${e}`, `This enters ${A} × 10 × ${pw(neg ? -p : p)}, which is 10 times too big. The ${EXP} key already includes the × 10.`], neg ? ['minus-in-the-wrong-place', `(−) ${A} ${EXP} ${p}`, `This enters ${M}${A} × ${pw(p)}, a negative number. The minus belongs to the power.`] : ['swapped-the-numbers', `${p} ${EXP} ${A}`, `This enters ${p} × 10^{${A}}. Type the ${A} first and the power last.`]],
          why: `Type ${A}, press ${EXP} for “× 10 to the power”, then type the power, ${n(neg ? -p : p)}.` };
      },
      'which-calculation': (r) => {
        const c = r.pick(WORDS), one = mk(S2(r), r.int(...c.oneP)), d = r.chance(0.5), u = c.oneU || c.u;
        if (d) {
          const big = mk(S2(r), r.int(...c.bigP));
          return { q: `${c.big} ${sf(big)} ${c.u}. ${c.one} ${sf(one)} ${u}. ${c.div}`, a: `${bsf(big)} ÷ ${bsf(one)}`,
            x: [['multiplied-instead', `${bsf(big)} × ${bsf(one)}`, 'You need to know how many small amounts fit into the big amount, so divide.'], ['divided-the-wrong-way-round', `${bsf(one)} ÷ ${bsf(big)}`, 'This divides the small amount by the big one. The answer would be less than 1.']],
            why: 'Divide the whole amount by the size of one.' };
        }
        const k = mk(S2(r), r.int(...c.k));
        return { q: `${c.one} ${sf(one)} ${u}. There are ${sf(k)} ${c.things}. ${c.mul}`, a: `${bsf(one)} × ${bsf(k)}`,
          x: [['divided-instead', `${bsf(k)} ÷ ${bsf(one)}`, 'You know the size of one and how many there are, so multiply to find the total.'], ['added-instead', `${bsf(one)} + ${bsf(k)}`, `Adding ${sf(k)} is not the same as having ${sf(k)} lots.`]],
          why: 'Multiply the size of one by how many there are.' };
      },
    },
    spot: {
      'counted-the-zeros-on-the-display': (r) => {
        const t0 = bigTimes(r); if (!t0 || t0.T.k < 2) return null; const { x, y, T } = t0, { A, p } = parts(T);
        return { calc: true, q: `Work out ${bsf(x)} × ${bsf(y)}. Give the answer in standard form.`, lines: [`The display shows ${ord(T)}`, [`There are ${T.k} zeros, so the power is ${T.k}`], `Answer: ${zerosAs(T)}`], got: zerosAs(T), a: sf(T),
          why: `The power is how many places the digits move, not the number of zeros.`, fix: [`${A} to ${ord(T)}: the digits move ${p} places`, `Answer: ${sf(T)}`] };
      },
      'extra-times-ten': (r) => {
        const t0 = bigTimes(r); if (!t0) return null; const { x, y, T } = t0, X = parts(x), W = num(T.m, T.k + 1);
        return { calc: true, q: `Work out ${bsf(x)} × ${bsf(y)}. Give the answer in standard form.`, lines: [[`${X.A} × 10 ${EXP} ${X.p} enters ${sf(x)}`], `${keys(y)} enters ${sf(y)}`, `The display shows ${ord(W)}`, `Answer: ${sf(W)}`], got: sf(W), a: sf(T),
          why: `The ${EXP} key already includes the × 10. Typing × 10 as well makes the number 10 times too big.`, fix: [`${keys(x)} enters ${sf(x)}`, `The display shows ${ord(T)}`, `Answer: ${sf(T)}`] };
      },
      'missed-the-minus-key': (r) => {
        const t0 = bigTimes(r); if (!t0) return null; const { x, y, T } = t0, Y = parts(y), W = mul(x, mk(y.m, -Y.p));
        return { calc: true, q: `Work out ${bsf(x)} × ${bsf(y)}. Give the answer in standard form.`, lines: [maybe(r, `${keys(x)} enters ${sf(x)}`), [`${Y.A} ${EXP} ${-Y.p} enters ${sf(y)}`], `The display shows ${ord(W)}`, `Answer: ${sf(W)}`], got: sf(W), a: sf(T),
          why: `Those keys enter ${raw(Y.A, -Y.p)}. Press the (−) key before the ${-Y.p}.`, fix: [`${keys(y)} enters ${sf(y)}`, `The display shows ${ord(T)}`, `Answer: ${sf(T)}`] };
      },
      'no-brackets': (r) => {
        const { x, d, T } = bigDivide(r, false), D = parts(d), W = num(T.m, T.k + 2 * D.p); if (parts(W).p > 9) return null;
        return { calc: true, q: `Work out ${bsf(x)} ÷ ${bsf(d)} on a calculator with no ${EXP} key.`, lines: [maybe(r, `Use the power key for ${pw(parts(x).p)} and ${pw(D.p)}`), ['You do not need to type the brackets'], `The display shows ${ord(W)}`, `Answer: ${sf(W)}`], got: sf(W), a: sf(T),
          why: `Without brackets, the calculator divides by ${D.A} and then **multiplies** by ${pw(D.p)}.`, fix: [`Type ${bsf(x)} ÷ ${bsf(d)}`, `The display shows ${ord(T)}`, `Answer: ${sf(T)}`] };
      },
      'not-standard-form': (r) => {
        const t0 = bigTimes(r); if (!t0) return null; const { x, y, T } = t0, { A, p } = parts(T), B = n(+A * 10), w = raw(B, p - 1);
        return { form: true, calc: true, q: `Work out ${bsf(x)} × ${bsf(y)}. Give the answer in standard form.`, lines: [`The display shows ${ord(T)}`, maybe(r, `${ord(T)} = ${w}`), [`${w} is in standard form`], `Answer: ${w}`], got: w, a: sf(T),
          why: `${B} is not less than 10, so this is not standard form.`, fix: [`${B} = ${A} × 10`, `Answer: ${sf(T)}`] };
      },
    },
  });

  /* ---------- 7.05.09 Multiplying and dividing without a calculator ---------- */
  const DIV = [[8, 4], [9, 3], [6, 2], [6, 3], [8, 2]];
  /** [top, bottom, digits of the answer]: 1 ÷ 2 = 0.5 */
  const SMALL = [[1, 2, 5], [1, 5, 2], [2, 5, 4], [3, 5, 6], [3, 6, 5], [4, 5, 8], [4, 8, 5], [1, 4, 25], [3, 4, 75], [6, 8, 75], [2, 8, 25]];
  const one = (a, p) => `(${a} × ${pw(p)})`;
  const ab10 = (r) => { const a = r.int(2, 9), c = r.int(2, 9); return a * c > 10 && (a * c) % 10 ? [a, c] : null; };
  const small10 = (r) => r.pick([[2, 3], [2, 4], [3, 2], [4, 2], [3, 3], [2, 2]]);
  play('7.05.09', {
    quick: {
      'multiply-and-adjust': (r) => {
        const u = ab10(r); if (!u) return null; const [a, c] = u, p = r.int(2, 6), q = r.int(2, 5), T = num(a * c, p + q), A = n(a * c / 10); if (p * q === p + q || p * q === p + q + 1) return null;
        return { form: true, q: `Work out ${one(a, p)} × ${one(c, q)}. Give your answer in standard form.`, a: sf(T),
          x: pick2(r, [['not-standard-form', raw(a * c, p + q), `The size is right, but ${a * c} is not less than 10, so this is not standard form.`], ['forgot-to-change-the-power', raw(A, p + q), `When ${a * c} changes to ${A}, the power must go up by 1.`], ['multiplied-the-powers', raw(A, p * q + 1), `This uses ${p} × ${q} = ${p * q} for the powers. When you multiply, add the powers.`]]),
          why: `${a} × ${c} = ${a * c} and ${p} + ${q} = ${p + q}. Then ${raw(a * c, p + q)} = ${sf(T)}.` };
      },
      'divide': (r) => {
        const [a, c] = r.pick(DIV), q = r.int(2, 4), k = r.int(2, 4), p = q * k; if (p - q === k || p > 12) return null;
        return { q: `Work out ${one(a, p)} ÷ ${one(c, q)}.`, a: raw(a / c, p - q),
          x: pick2(r, [['divided-the-powers', raw(a / c, k), `This uses ${p} ÷ ${q} = ${k} for the powers. When you divide, subtract the powers.`], ['added-the-powers', raw(a / c, p + q), `This adds the powers. When you divide, subtract the powers.`], ['subtracted-the-numbers', raw(a - c, p - q), `The powers are right, but this does ${a} − ${c}. It should be ${a} ÷ ${c}.`]]),
          why: `${a} ÷ ${c} = ${a / c} and ${p} − ${q} = ${p - q}.` };
      },
      'divide-by-a-negative-power': (r) => {
        const [a, c] = r.pick(DIV), p = r.int(4, 9), q = r.int(1, 3);
        return { q: `Work out ${one(a, p)} ÷ ${one(c, -q)}.`, a: raw(a / c, p + q),
          x: [['ignored-the-second-minus', raw(a / c, p - q), `This works out ${p} − ${q}. It should be ${p} − (${M}${q}), which is ${p} + ${q}.`], r.chance(0.5) ? ['subtracted-the-numbers', raw(a - c, p + q), `The powers are right, but this does ${a} − ${c}. It should be ${a} ÷ ${c}.`] : ['multiplied-the-powers', raw(a / c, -p * q), `This multiplies ${p} by ${M}${q}. When you divide, subtract the powers.`]],
          why: `${a} ÷ ${c} = ${a / c}. ${p} − (${M}${q}) = ${p} + ${q} = ${p + q}.` };
      },
      'small-first-number': (r) => {
        const [a, c, d] = r.pick(SMALL), up = r.chance(0.5), p = up ? r.int(7, 10) : r.int(2, 4), q = up ? r.int(2, 4) : r.int(6, 9), e = p - q, A = n(d / 10 ** (String(d).length - 1)), S = '0.' + d;
        return { form: true, q: `Work out ${one(a, p)} ÷ ${one(c, q)}. Give your answer in standard form.`, a: raw(A, e - 1),
          x: pick2(r, [['not-standard-form', raw(S, e), `The size is right, but ${S} is less than 1, so this is not standard form.`], ['changed-the-power-the-wrong-way', raw(A, e + 1), `${S} became 10 times bigger, so the power must go down by 1. One less than ${n(e)} is ${n(e - 1)}.`], ['forgot-to-change-the-power', raw(A, e), `When ${S} changes to ${A}, the power must go down by 1.`]]),
          why: `${a} ÷ ${c} = ${S} and ${p} − ${q} = ${n(e)}. Then ${raw(S, e)} = ${raw(A, e - 1)}.` };
      },
      'multiply-with-a-negative-power': (r) => {
        const [a, c] = small10(r), p = r.int(2, 8), q = r.int(2, 6), s = r.chance(0.5), x = s ? one(a, -q) : one(a, p), y = s ? one(c, p) : one(c, -q); if (p === q) return null;
        const opts = [['ignored-the-minus', raw(a * c, p + q), `This adds ${p} and ${q}, but one power is ${M}${q}.`], ['multiplied-the-powers', raw(a * c, -p * q), `This multiplies the powers. When you multiply, add the powers.`]]; if (a + c !== a * c) opts.push(['added-the-numbers', raw(a + c, p - q), `The powers are right, but this does ${a} + ${c}. It should be ${a} × ${c}.`]);
        return { q: `Work out ${x} × ${y}.`, a: raw(a * c, p - q), x: pick2(r, opts), why: `${a} × ${c} = ${a * c}. Add the powers: ${s ? `${M}${q} + ${p}` : `${p} + (${M}${q})`} = ${n(p - q)}.` };
      },
    },
    spot: {
      'multiplied-the-powers': (r) => {
        const [a, c] = small10(r), p = r.int(2, 6), q = r.int(3, 5), rows = r.shuffle([`${a} × ${c} = ${a * c}`, [`${pw(p)} × ${pw(q)} = ${pw(p * q)}`]]);
        return { q: `Work out ${one(a, p)} × ${one(c, q)}.`, lines: [...rows, `Answer: ${raw(a * c, p * q)}`], got: raw(a * c, p * q), a: raw(a * c, p + q),
          why: 'When you multiply powers of 10, add the powers.', fix: [`${pw(p)} × ${pw(q)} = ${pw(p + q)}`, `Answer: ${raw(a * c, p + q)}`] };
      },
      'divided-the-powers': (r) => {
        const [a, c] = r.pick(DIV), q = r.int(2, 4), k = r.int(2, 4), p = q * k; if (p - q === k) return null; const rows = r.shuffle([`${a} ÷ ${c} = ${a / c}`, [`${pw(p)} ÷ ${pw(q)} = ${pw(k)}`]]);
        return { q: `Work out ${one(a, p)} ÷ ${one(c, q)}.`, lines: [...rows, `Answer: ${raw(a / c, k)}`], got: raw(a / c, k), a: raw(a / c, p - q),
          why: 'When you divide powers of 10, subtract the powers.', fix: [`${pw(p)} ÷ ${pw(q)} = ${pw(p - q)}`, `Answer: ${raw(a / c, p - q)}`] };
      },
      'subtracted-a-negative-power': (r) => {
        const [a, c] = r.pick(DIV), p = r.int(4, 9), q = r.int(1, 3), rows = r.shuffle([`${a} ÷ ${c} = ${a / c}`, [`${p} − (${M}${q}) = ${p - q}`]]);
        return { q: `Work out ${one(a, p)} ÷ ${one(c, -q)}.`, lines: [maybe(r, 'Divide the numbers and subtract the powers'), ...rows, `Answer: ${raw(a / c, p - q)}`], got: raw(a / c, p - q), a: raw(a / c, p + q),
          why: 'Subtracting a negative number is the same as adding.', fix: [`${p} − (${M}${q}) = ${p} + ${q} = ${p + q}`, `Answer: ${raw(a / c, p + q)}`] };
      },
      'changed-the-power-the-wrong-way': (r) => {
        const u = ab10(r); if (!u) return null; const [a, c] = u, p = r.int(2, 6), q = r.int(2, 5), e = p + q, A = n(a * c / 10);
        return { q: `Work out ${one(a, p)} × ${one(c, q)}. Give the answer in standard form.`, lines: [`${a} × ${c} = ${a * c}`, `${pw(p)} × ${pw(q)} = ${pw(e)}`, [`${raw(a * c, e)} = ${raw(A, e - 1)}`], `Answer: ${raw(A, e - 1)}`], got: raw(A, e - 1), a: raw(A, e + 1),
          why: `${a * c} = ${A} × 10, so there is an extra × 10. The power goes up by 1.`, fix: [`${raw(a * c, e)} = ${A} × 10 × ${pw(e)}`, `Answer: ${raw(A, e + 1)}`] };
      },
      'added-the-numbers': (r) => {
        const a = r.int(2, 6), c = r.int(2, 9 - a), p = r.int(2, 6), q = r.int(2, 5); if (a + c === a * c) return null; const T = num(a * c, p + q);
        return { q: `Work out ${one(a, p)} × ${one(c, q)}. Give the answer in standard form.`, lines: [...r.shuffle([[`The numbers must be added: ${a} + ${c} = ${a + c}`], `The powers must be added: ${p} + ${q} = ${p + q}`]), `Answer: ${raw(a + c, p + q)}`], got: raw(a + c, p + q), a: sf(T),
          why: `Only the powers are added. The numbers ${a} and ${c} must be multiplied.`, fix: [`${a} × ${c} = ${a * c}`, ...(a * c > 9 ? [`${raw(a * c, p + q)} = ${sf(T)}`] : [`Answer: ${sf(T)}`])] };
      },
    },
  });

  /* ---------- 7.05.10 Adding and subtracting with a calculator ---------- */
  /** ax × 10^p and ay × 10^(p − g), front numbers in tenths */
  const pair = (r, lo, hi, g = 1) => { const p = r.int(lo, hi), a = S2(r), c = S2(r); return { a, c, p, q: p - g, x: mk(a, p), y: mk(c, p - g), S: n((a + c) / 10), D: n((a - c) / 10) }; };
  const lone = (z) => (z === 1 ? 'one zero' : z + ' zeros');
  play('7.05.10', {
    quick: {
      'add': (r) => {
        const { a, c, p, q, x, y, S } = pair(r, 4, 7), T = add(x, y); if (T.k < 1 || T.m < 100) return null;
        return { calc: true, form: true, q: `Work out ${bsf(x)} + ${bsf(y)}. Give your answer in standard form.`, a: sf(T),
          x: pick2(r, [['added-the-powers', raw(S, p + q), `This adds ${t(a)} and ${t(c)}, and also adds the powers. You only add powers when you **multiply**.`], ['used-the-same-power-for-both', raw(S, p), `This adds ${t(a)} and ${t(c)} as if both powers were ${p}. The second power is ${q}.`], ['counted-the-zeros-on-the-display', zerosAs(T), `The display shows ${ord(T)}. This counts the ${lone(T.k)}. Count the places the digits move.`]]),
          why: `The display shows ${ord(T)}. In standard form this is ${sf(T)}.` };
      },
      'subtract': (r) => {
        const { a, c, p, q, x, y, D } = pair(r, 4, 7), T = minus(x, y); if (a <= c + 10 || (a - c) % 10 === 0 || T.k < 1 || T.m < 100) return null;
        return { calc: true, q: `Work out ${bsf(x)} − ${bsf(y)}. Give your answer in standard form.`, a: sf(T),
          x: pick2(r, [['used-the-same-power-for-both', raw(D, p), `This does ${t(a)} − ${t(c)} as if both powers were ${p}. The second power is ${q}.`], ['subtracted-the-powers', raw(D, 1), `This does ${t(a)} − ${t(c)}, and also subtracts the powers. You only subtract powers when you **divide**.`], ['counted-the-zeros-on-the-display', zerosAs(T), `The display shows ${ord(T)}. This counts the ${lone(T.k)}. Count the places the digits move.`], ['added-instead', sf(add(x, y)), `This is ${ord(add(x, y))}, which is more than ${ord(x)}. The + key was pressed instead of the − key.`]]),
          why: `The display shows ${ord(T)}. In standard form this is ${sf(T)}.` };
      },
      'small-numbers': (r) => {
        const { a, c, p, q, x, y, S, D } = pair(r, -4, -2), plus = r.chance(0.5), T = plus ? add(x, y) : minus(x, y), W = add(mk(a, -p), mk(c, -q)); if (!plus && (a <= c + 10 || (a - c) % 10 === 0)) return null;
        return { calc: true, form: true, q: `Work out ${bsf(x)} ${plus ? '+' : '−'} ${bsf(y)}. Give your answer in standard form.`, a: sf(T),
          x: [['used-the-same-power-for-both', raw(plus ? S : D, p), `This does ${t(a)} ${plus ? '+' : '−'} ${t(c)} as if both powers were ${n(p)}. The second power is ${n(q)}.`], plus ? ['missed-the-minus-key', sf(W), `This uses ${pw(-p)} and ${pw(-q)}. Press the (−) key before each power.`] : ['wrong-sign-on-the-power', raw(parts(T).A, -parts(T).p), `The display shows ${ord(T)}, which is less than 1. The power must be negative.`]],
          why: `The display shows ${ord(T)}. In standard form this is ${sf(T)}.` };
      },
      'how-many-more': (r) => {
        const { a, c, p, x, y, D } = pair(r, 6, 8), T = minus(x, y), U = add(x, y), [A, B] = r.shuffle(['P', 'Q']); if (a <= c + 10 || (a - c) % 10 === 0) return null;
        return { calc: true, q: `Country ${A} has ${sf(x)} people. Country ${B} has ${sf(y)} people. How many more people live in Country ${A}?`, a: sf(T),
          x: pick2(r, [['added-instead', sf(U), 'This is the total for both countries. “How many more” means find the difference.'], ['used-the-same-power-for-both', raw(D, p), `This does ${t(a)} − ${t(c)} as if both powers were ${p}. The second power is ${p - 1}.`], ['counted-the-zeros-on-the-display', zerosAs(T), `The display shows ${ord(T)}. This counts the ${lone(T.k)}. Count the places the digits move.`]]),
          why: `${bsf(x)} − ${bsf(y)} = ${ord(T)}, which is ${sf(T)}.` };
      },
      'about-how-big': (r) => {
        const g = r.int(3, 4), { a, c, p, q, x, y, S } = pair(r, 6, 9, g), T = add(x, y);
        return { form: true, q: `Without a calculator, choose the number closest to the answer.\n${bsf(x)} + ${bsf(y)}`, a: sf(x),
          x: [['used-the-same-power-for-both', raw(S, p), `This adds ${t(a)} and ${t(c)} as if the powers were the same. ${sf(y)} is much smaller than ${sf(x)}.`], ['added-the-powers', raw(r.chance(0.5) ? S : t(a), p + q), 'This adds the powers. You only add powers when you **multiply**.']],
          why: `${ord(x)} + ${ord(y)} = ${ord(T)}. The second number is so small that it hardly changes the answer.` };
      },
    },
    spot: {
      'added-the-powers': (r) => {
        const { a, c, p, q, x, y, S } = pair(r, 4, 7), T = add(x, y), W = num(a + c, p + q - 1);
        return { calc: true, q: `Work out ${bsf(x)} + ${bsf(y)}. Give the answer in standard form.`, lines: [...r.shuffle([`${t(a)} + ${t(c)} = ${S}`, [`${pw(p)} + ${pw(q)} = ${pw(p + q)}`]]), `Answer: ${sf(W)}`], got: sf(W), a: sf(T),
          why: `You only add the powers when you **multiply**. ${pw(p)} + ${pw(q)} is ${ord(num(11, q))}, not ${ten(p + q)}.`, fix: [`${ord(x)} + ${ord(y)} = ${ord(T)}`, `Answer: ${sf(T)}`] };
      },
      'counted-the-zeros-on-the-display': (r) => {
        const { x, y } = pair(r, 5, 8), T = add(x, y), { A, p } = parts(T); if (T.k < 2 || T.m < 100) return null;
        return { calc: true, q: `Work out ${bsf(x)} + ${bsf(y)}. Give the answer in standard form.`, lines: [`The display shows ${ord(T)}`, [`There are ${T.k} zeros, so the power is ${T.k}`], `Answer: ${zerosAs(T)}`], got: zerosAs(T), a: sf(T),
          why: 'The power is how many places the digits move, not the number of zeros.', fix: [`${A} to ${ord(T)}: the digits move ${p} places`, `Answer: ${sf(T)}`] };
      },
      'missed-the-minus-key': (r) => {
        const { a, c, p, q, x, y } = pair(r, -4, -2), X = mk(a, -p), Y = mk(c, -q), W = add(X, Y), T = add(x, y);
        return { calc: true, q: `Work out ${bsf(x)} + ${bsf(y)}. Give the answer in standard form.`, lines: [maybe(r, `Use the ${EXP} key for both numbers`), [`The keys to press are ${keys(X)} + ${keys(Y)}`], `The display shows ${ord(W)}`, `Answer: ${sf(W)}`], got: sf(W), a: sf(T),
          why: `Those keys enter ${sf(X)} and ${sf(Y)}. Press the (−) key before each power.`, fix: [`${keys(x)} + ${keys(y)}`, `The display shows ${ord(T)}`, `Answer: ${sf(T)}`] };
      },
      'used-the-same-power-for-both': (r) => {
        const { a, c, p, q, x, y, S, D } = pair(r, 4, 7), plus = r.chance(0.5), T = plus ? add(x, y) : minus(x, y), W = num(plus ? a + c : a - c, p - 1); if (!plus && a <= c + 10) return null;
        return { calc: true, q: `Work out ${bsf(x)} ${plus ? '+' : '−'} ${bsf(y)}. Give the answer in standard form.`, lines: [maybe(r, `The powers are ${p} and ${q}`), [`${pw(q)} is the same as ${pw(p)}`], `${t(a)} ${plus ? '+' : '−'} ${t(c)} = ${plus ? S : D}`, `Answer: ${sf(W)}`], got: sf(W), a: sf(T),
          why: `${pw(q)} is 10 times smaller than ${pw(p)}. Use the calculator for the whole sum instead.`, fix: [`${ord(x)} ${plus ? '+' : '−'} ${ord(y)} = ${ord(T)}`, `Answer: ${sf(T)}`] };
      },
      'added-instead': (r) => {
        const { x, y } = pair(r, 6, 8), T = minus(x, y), U = add(x, y), [A, B] = r.shuffle(['P', 'Q']);
        return { calc: true, q: `Country ${A} has ${sf(x)} people. Country ${B} has ${sf(y)} people. How many more people live in Country ${A}?`, lines: [maybe(r, `Country ${A} has ${ord(x)} people`), ['“How many more” means add'], `${ord(x)} + ${ord(y)} = ${ord(U)}`, `Answer: ${sf(U)}`], got: sf(U), a: sf(T),
          why: 'Adding gives the total for both countries. “How many more” means find the difference.', fix: [`${ord(x)} − ${ord(y)} = ${ord(T)}`, `Answer: ${sf(T)}`] };
      },
    },
  });

  /* ---------- 7.05.11 Adding and subtracting without a calculator ---------- */
  play('7.05.11', {
    quick: {
      'same-power': (r) => {
        const plus = r.chance(0.5), p = r.int(2, 8), a = plus ? r.int(2, 7) : r.int(4, 9), c = plus ? r.int(1, 9 - a) : r.int(2, a - 1), v = plus ? a + c : a - c, w = a * c; if (w === v || (!plus && a === c * v)) return null;
        return { q: `Work out ${one(a, p)} ${plus ? '+' : '−'} ${one(c, p)}.`, a: raw(v, p),
          x: [plus ? ['added-the-powers', raw(v, 2 * p), `This adds the powers as well. ${ord(num(a, p))} + ${ord(num(c, p))} = ${ord(num(v, p))}, so the power stays the same.`] : ['subtracted-the-powers', n(v), `This subtracts the powers as well, which leaves ${v} × ${pw(0)}. The power should stay the same.`], ['multiplied-the-numbers', raw(w, p), `This does ${a} × ${c}. It should be ${a} ${plus ? '+' : '−'} ${c}.`]],
          why: `The powers are the same, so ${plus ? 'add' : 'subtract'} the numbers: ${a} ${plus ? '+' : '−'} ${c} = ${v}. The power stays the same.` };
      },
      'different-powers': (r) => {
        const p = r.int(3, 7), a = r.int(1, 7), c = r.int(1, 9 - a), x = num(a, p), y = num(c, p - 1), T = add(x, y);
        return { q: `Work out ${bsf(x)} + ${bsf(y)}.`, a: sf(T),
          x: pick2(r, [['used-the-same-power-for-both', raw(a + c, p), `This adds ${a} and ${c} as if both powers were ${p}. Write them as ordinary numbers first.`], ['added-the-powers', raw(a + c, 2 * p - 1), `This adds the powers as well. You only add powers when you **multiply**.`], ['used-the-smaller-power', raw(parts(T).A, p - 1), `This is ${ord(num(T.m, T.k - 1))}, but ${ord(x)} + ${ord(y)} = ${ord(T)}.`]]),
          why: `${ord(x)} + ${ord(y)} = ${ord(T)}, which is ${sf(T)}.` };
      },
      'more-than-ten': (r) => {
        const p = r.int(2, 7), a = r.int(3, 9), c = r.int(2, 9), s = a + c, A = n(s / 10); if (s < 11) return null;
        return { form: true, q: `Work out ${one(a, p)} + ${one(c, p)}. Give your answer in standard form.`, a: raw(A, p + 1),
          x: pick2(r, [['not-standard-form', raw(s, p), `The size is right, but ${s} is not less than 10, so this is not standard form.`], ['forgot-to-change-the-power', raw(A, p), `When ${s} changes to ${A}, the power must go up by 1.`], ['changed-the-power-the-wrong-way', raw(A, p - 1), `${s} became 10 times smaller, so the power must go up by 1, not down.`], ['added-the-powers', raw(A, 2 * p + 1), `This adds the powers as well. ${pw(p)} + ${pw(p)} is not ${pw(2 * p)}.`]]),
          why: `${a} + ${c} = ${s}. Then ${raw(s, p)} = ${raw(A, p + 1)}.` };
      },
      'subtract': (r) => {
        const p = r.int(3, 7), a = r.int(3, 9), c = r.int(1, a - 1), x = num(a, p), y = num(c, p - 1), T = minus(x, y);
        return { q: `Work out ${bsf(x)} − ${bsf(y)}.`, a: sf(T),
          x: [['used-the-same-power-for-both', raw(a - c, p), `This does ${a} − ${c} as if both powers were ${p}. Write them as ordinary numbers first.`], r.chance(0.5) ? ['subtracted-the-powers', raw(a - c, 1), `This does ${a} − ${c}, and also subtracts the powers. You only subtract powers when you **divide**.`] : ['added-instead', sf(add(x, y)), `This is ${ord(add(x, y))}, which is more than ${ord(x)}. You are taking away, so the answer must be smaller.`]],
          why: `${ord(x)} − ${ord(y)} = ${ord(T)}, which is ${sf(T)}.` };
      },
      'make-the-powers-the-same': (r) => {
        const m = r.chance(0.5) ? r.int(2, 9) : sig(r, 2), p = r.int(2, 7) * (r.chance(0.25) ? -1 : 1), up = r.chance(0.6), A = parts(mk(m, 0)).A, B = up ? n(+A / 10) : n(F.round(+A * 10, 1)), C = up ? n(F.round(+A * 10, 1)) : n(+A / 10), q = up ? p + 1 : p - 1;
        return { q: `What is the missing number?\n${raw(A, p)} = ☐ × ${pw(q)}`, a: B,
          x: [['changed-the-wrong-way', C, `The power went ${up ? 'up' : 'down'} by 1, so the number in front must get 10 times ${up ? 'smaller' : 'bigger'}, not ${up ? 'bigger' : 'smaller'}.`], ['kept-the-same-number', A, `The power has changed, so the number in front must change too. ${raw(A, q)} is 10 times too ${up ? 'big' : 'small'}.`]],
          why: `${pw(q)} is 10 times ${up ? 'bigger' : 'smaller'} than ${pw(p)}, so ${up ? 'divide' : 'multiply'} ${A} by 10: ${B}.` };
      },
      'small-numbers': (r) => {
        const p = r.int(2, 4), a = r.int(1, 7), c = r.int(1, 9 - a), x = num(a, -p), y = num(c, -p - 1), T = add(x, y);
        return { q: `Work out ${bsf(x)} + ${bsf(y)}.`, a: sf(T),
          x: pick2(r, [['added-the-powers', raw(a + c, -2 * p - 1), `This adds the powers as well. You only add powers when you **multiply**.`], ['used-the-same-power-for-both', raw(a + c, -p), `This adds ${a} and ${c} as if both powers were ${n(-p)}. Write them as ordinary numbers first.`], ['used-the-smaller-power', raw(parts(T).A, -p - 1), `This is ${ord(num(T.m, T.k - 1))}, but ${ord(x)} + ${ord(y)} = ${ord(T)}.`]]),
          why: `${ord(x)} + ${ord(y)} = ${ord(T)}, which is ${sf(T)}.` };
      },
    },
    spot: {
      'added-the-powers': (r) => {
        const p = r.int(2, 6), a = r.int(1, 7), c = r.int(1, 9 - a), rows = r.shuffle([`${a} + ${c} = ${a + c}`, [`${pw(p)} + ${pw(p)} = ${pw(2 * p)}`]]);
        return { q: `Work out ${one(a, p)} + ${one(c, p)}.`, lines: [...rows, `Answer: ${raw(a + c, 2 * p)}`], got: raw(a + c, 2 * p), a: raw(a + c, p),
          why: `${a} lots of ${pw(p)} and ${c} more lots make ${a + c} lots of ${pw(p)}. The power stays the same.`, fix: [`${ord(num(a, p))} + ${ord(num(c, p))} = ${ord(num(a + c, p))}`, `Answer: ${raw(a + c, p)}`] };
      },
      'wrong-ordinary-number': (r) => {
        const p = r.int(3, 6), m = S2(r), A = n(m / 10), c = r.int(1, 9), x = mk(m, p), y = num(c, p - 1), X = num(m, p), W = add(X, y), T = add(x, y);
        return { q: `Work out ${bsf(x)} + ${bsf(y)}. Give the answer in standard form.`, lines: [...r.shuffle([[`${sf(x)} = ${ord(X)}`], `${sf(y)} = ${ord(y)}`]), `${ord(X)} + ${ord(y)} = ${ord(W)}`, `Answer: ${sf(W)}`], got: sf(W), a: sf(T),
          why: `This writes ${p} zeros after ${m}. The digits of ${A} should only move ${p} places.`, fix: [`${sf(x)} = ${ord(x)}`, `${ord(x)} + ${ord(y)} = ${ord(T)}`, `Answer: ${sf(T)}`] };
      },
      'changed-the-power-the-wrong-way': (r) => {
        const p = r.int(3, 7), a = r.int(3, 9), c = r.int(2, 9), s = a + c, A = n(s / 10); if (s < 11) return null;
        return { q: `Work out ${one(a, p)} + ${one(c, p)}. Give the answer in standard form.`, lines: [maybe(r, 'The powers are the same, so add the numbers'), `${a} + ${c} = ${s}, so the total is ${raw(s, p)}`, [`${raw(s, p)} = ${raw(A, p - 1)}`], `Answer: ${raw(A, p - 1)}`], got: raw(A, p - 1), a: raw(A, p + 1),
          why: `${s} = ${A} × 10, so there is an extra × 10. The power goes up by 1.`, fix: [`${raw(s, p)} = ${A} × 10 × ${pw(p)}`, `Answer: ${raw(A, p + 1)}`] };
      },
      'made-the-powers-the-same-wrongly': (r) => {
        const p = r.int(3, 7), c = r.int(2, 9), a = r.int(1, 9), x = num(a, p), y = num(c, p - 1), s = a + 10 * c, W = num(s, p), T = add(x, y); if (s % 10 === 0) return null;
        return { q: `Work out ${bsf(x)} + ${bsf(y)}. Give the answer in standard form.`, lines: [maybe(r, 'Make the powers the same first'), [`${sf(y)} = ${raw(10 * c, p)}`], `${a} + ${10 * c} = ${s}`, `Answer: ${sf(W)}`], got: sf(W), a: sf(T),
          why: `The power went up by 1, so the ${c} must get 10 times smaller, not bigger.`, fix: [`${sf(y)} = ${raw('0.' + c, p)}`, `${a} + 0.${c} = ${a}.${c}`, `Answer: ${sf(T)}`] };
      },
      'used-the-same-power-for-both': (r) => {
        const p = r.int(3, 7), plus = r.chance(0.5), a = plus ? r.int(1, 7) : r.int(3, 9), c = plus ? r.int(1, 9 - a) : r.int(1, a - 1), v = plus ? a + c : a - c, o = plus ? '+' : '−', x = num(a, p), y = num(c, p - 1), T = plus ? add(x, y) : minus(x, y);
        return { q: `Work out ${bsf(x)} ${o} ${bsf(y)}.`, lines: [...(r.chance(0.5) ? [[`The answer is ${one(a, p)} ${o} ${one(c, p)}`], `${a} ${o} ${c} = ${v}`] : [`${a} ${o} ${c} = ${v}`, [`${bsf(x)} ${o} ${bsf(y)} = ${raw(v, p)}`]]), `Answer: ${raw(v, p)}`], got: raw(v, p), a: sf(T),
          why: `The powers are not the same. ${sf(y)} is ${ord(y)}, not ${ord(num(c, p))}.`, fix: [`${ord(x)} ${o} ${ord(y)} = ${ord(T)}`, `Answer: ${sf(T)}`] };
      },
    },
  });
})();
