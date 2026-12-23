/* Quick test and Spot the mistake · Year 7 · Unit 7.16 Algebra Review */
(function () {
  const { play, maybe, fmt: F } = RS;
  const n = F.n, b = F.b, ex = F.expr, T = F.term, sg = F.signed, P = F.pow;
  const INK = [20, 24, 33], WHITE = [255, 255, 255];
  /** two of the three real mistakes, so the right answer is not always in the same place */
  const two = (r, list) => r.shuffle(list).slice(0, 2);
  /** m(3, 'a', 2, 'b', 1) = 3a^{2}b */
  const m = (c, ...v) => { let s = ''; for (let i = 0; i < v.length; i += 2) if (v[i + 1]) s += P(v[i], v[i + 1]); return s ? T(c, s) : n(c); };
  const whole = (...v) => v.every(Number.isInteger);
  const LET = [['a', 'b'], ['p', 'q'], ['x', 'y'], ['c', 'd'], ['m', 'n']];

  /* ---------- 7.16.01 Simplifying algebraic expressions ---------- */
  /** the two terms that look alike: u^2v and uv^2 */
  const pair = (r) => { const [u, v] = r.pick(LET); return { u, v, A: `${u}^2${v}`, B: `${u}${v}^2`, A2: `${v}${u}^2`, B2: `${v}^2${u}` }; };
  play('7.16.01', {
    quick: {
      'square-on-different-letters': (r) => {
        const { A, B, u, v } = pair(r), a = r.int(4, 9), c = r.int(2, 8), d = r.int(2, a - 1);
        return { q: `Simplify ${a}${A} + ${c}${B} − ${d}${A}`, a: ex([[a - d, A], [c, B]]),
          x: two(r, [['took-from-wrong-term', ex([[a, A], [c - d, B]]), `${A} and ${B} are not like terms. Take ${d}${A} from ${a}${A}, not from ${c}${B}.`], ['lost-the-minus', ex([[a + d, A], [c, B]]), `The minus sign belongs to ${d}${A}, so take it away.`], ['added-the-powers', `${T(a - d, `${u}^4${v}^2`)} + ${c}${B}`, `The powers do not change when you collect like terms. Only the number in front changes.`]]),
          why: `${a}${A} − ${d}${A} = ${T(a - d, A)}. The term ${c}${B} has no like term, so it stays.` };
      },
      'letters-in-another-order': (r) => {
        const { A, B, A2, B2 } = pair(r), a = r.int(4, 9), c = r.int(4, 9), d = r.int(2, a - 1), e = r.int(1, 5);
        return { q: `Simplify ${a}${A} + ${c}${B} − ${d}${A2} + ${T(e, B2)}`, a: ex([[a - d, A], [c + e, B]]),
          x: [['matched-by-position', ex([[a + e, A], [c - d, B]]), `${A2} is the same as ${A}, not ${B}. Look at which letter is squared.`], ['lost-the-minus', ex([[a + d, A], [c + e, B]]), `The minus sign belongs to ${d}${A2}, so take it away.`]],
          why: `${A2} = ${A} and ${B2} = ${B}. Then ${a} − ${d} = ${a - d} and ${c} + ${e} = ${c + e}.` };
      },
      'which-is-like': (r) => {
        const { A, B2, A2, u, v } = pair(r), c = r.int(2, 9), d = r.not(2, 9, [c]), e = r.not(2, 9, [c, d]);
        return { q: `Which term is a like term to ${c}${A}?`, a: `${d}${A2}`,
          x: [['wrong-letter-squared', `${c}${B2}`, `Here ${v} is squared. In ${c}${A}, the letter ${u} is squared.`], ['ignored-the-power', `${e}${v}${u}`, `Here ${u} is not squared. The powers must match too.`]],
          why: `${c}${A} and ${d}${A2} are both lots of ${u} × ${u} × ${v}. The order of the letters does not matter.` };
      },
      'negative-total': (r) => {
        const [u, v] = r.pick(LET), a = r.int(2, 6), c = r.int(1, 5), k = r.int(4, 9), j = r.int(1, k - 2), A = `${u}^2${v}`, B = `${u}${v}`;
        return { q: `Simplify ${a}${A} − ${k}${B} + ${T(c, `${v}${u}^2`)} + ${T(j, `${v}${u}`)}`, a: ex([[a + c, A], [j - k, B]]),
          x: [['added-and-kept-minus', ex([[a + c, A], [-j - k, B]]), `Work out −${k} + ${j}. Start at −${k} and go **up** ${j}.`], ['lost-the-minus', ex([[a + c, A], [k - j, B]]), `−${k} + ${j} is ${n(j - k)}, not ${k - j}. The minus sign belongs to ${k}${B}.`]],
          why: `${v}${u}^2 = ${A}, so ${a} + ${c} = ${a + c}. For ${B}: −${k} + ${j} = ${n(j - k)}.` };
      },
      'no-number-in-front': (r) => {
        const { A, B, A2 } = pair(r), a = r.int(3, 9), c = r.int(3, 9);
        return { q: `Simplify ${a}${A} + ${c}${B} − ${A2}`, a: ex([[a - 1, A], [c, B]]),
          x: [['ignored-the-term', ex([[a, A], [c, B]]), `The −${A2} was left out. It means 1 lot of ${A} is taken away.`], ['took-from-wrong-term', ex([[a, A], [c - 1, B]]), `${A2} is the same as ${A}, so take it from ${a}${A}, not from ${c}${B}.`]],
          why: `${A2} is the same as 1${A}, so ${a}${A} − 1${A} = ${a - 1}${A}.` };
      },
      'missing-expression': (r) => {
        const { A, B } = pair(r), a = r.int(2, 6), c = r.int(a + 2, 9), d = r.int(2, 7);
        return { q: `What is the missing expression?\n${a}${A} + ☐ = ${c}${A} − ${d}${B}`, a: ex([[c - a, A], [-d, B]]),
          x: two(r, [['added-not-subtracted', ex([[c + a, A], [-d, B]]), `${a} + ${c + a} is not ${c}. Work out ${c} − ${a}.`], ['wrong-sign', ex([[c - a, A], [d, B]]), `There is no ${B} on the left, so ☐ must have −${d}${B} in it.`], ['took-from-both-terms', ex([[c - a, A], [-d - a, B]]), `The ${a} belongs to ${A} only. Do not change the ${B} term.`]]),
          why: `${c}${A} − ${a}${A} = ${c - a}${A}. The −${d}${B} must also come from ☐.` };
      },
    },
    spot: {
      'matched-by-position': (r) => {
        const { A, B, A2 } = pair(r), a = r.int(4, 9), c = r.int(4, 9), d = r.int(2, 3), g = ex([[a, A], [c - d, B]]), R = ex([[a - d, A], [c, B]]);
        return { q: `Simplify ${a}${A} + ${c}${B} − ${d}${A2}`, lines: [[`${A2} is the same as ${B}`], maybe(r, `So collect the ${B} terms`), `${c}${B} − ${d}${B} = ${T(c - d, B)}`, `Answer: ${g}`], got: g, a: R,
          why: `In ${A2} and ${A} the same letter is squared. In ${B} the other letter is squared.`, fix: [`${A2} is the same as ${A}`, `${a}${A} − ${d}${A} = ${T(a - d, A)}`, `Answer: ${R}`] };
      },
      'joined-unlike-terms': (r) => {
        const { A, B, A2, u, v } = pair(r), a = r.int(2, 6), c = r.int(2, 6), d = r.int(2, 7), g = `${a + c + d}${u}^3${v}^3`, R = ex([[a + c, A], [d, B]]);
        return { q: `Simplify ${a}${A} + ${d}${B} + ${c}${A2}`, lines: [maybe(r, `${A2} is the same as ${A}`), `${a}${A} + ${c}${A} = ${a + c}${A}`, [`${a + c}${A} + ${d}${B} = ${g}`]], got: g, a: R,
          why: `${A} and ${B} are not like terms, so they cannot be added together.`, fix: [`${a + c}${A} and ${d}${B} are not like terms`, `Answer: ${R}`] };
      },
      'added-the-powers': (r) => {
        const { A, u, v } = pair(r), B = u + v, a = r.int(2, 7), c = r.int(2, 7), d = r.int(4, 9), e = r.int(2, d - 1), bad = `${a + c}${u}^4${v}^2`, g = `${bad} + ${T(d - e, B)}`, R = ex([[a + c, A], [d - e, B]]);
        return { q: `Simplify ${a}${A} + ${d}${B} + ${c}${A} − ${e}${B}`, lines: [...r.shuffle([[`${a}${A} + ${c}${A} = ${bad}`], `${d}${B} − ${e}${B} = ${T(d - e, B)}`]), `Answer: ${g}`], got: g, a: R,
          why: `${a} lots and ${c} lots of ${A} make ${a + c} lots of ${A}. The powers do not change.`, fix: [`${a}${A} + ${c}${A} = ${a + c}${A}`, `Answer: ${R}`] };
      },
      'added-and-kept-minus': (r) => {
        const { A, B, B2 } = pair(r), a = r.int(4, 9), d = r.int(2, a - 1), k = r.int(4, 9), j = r.int(2, k - 1), g = ex([[a - d, A], [-k - j, B]]), R = ex([[a - d, A], [j - k, B]]);
        return { q: `Simplify ${a}${A} − ${k}${B} − ${d}${A} + ${j}${B2}`, lines: [`${a}${A} − ${d}${A} = ${T(a - d, A)}`, maybe(r, `${B2} is the same as ${B}`), [`−${k}${B} + ${j}${B} = −${k + j}${B}`], `Answer: ${g}`], got: g, a: R,
          why: `Start at −${k} and go up ${j}. You get to ${n(j - k)}, not −${k + j}.`, fix: [`−${k}${B} + ${j}${B} = ${T(j - k, B)}`, `Answer: ${R}`] };
      },
      'took-the-letters-away': (r) => {
        const { A, B } = pair(r), a = r.int(4, 9), c = r.int(2, 6), d = r.int(2, 6), g = `${a} + ${c + d}${B}`, R = `${a - 1}${A} + ${c + d}${B}`;
        return { q: `Simplify ${a}${A} + ${c}${B} − ${A} + ${d}${B}`, lines: [...r.shuffle([[`${a}${A} − ${A} = ${a}`], `${c}${B} + ${d}${B} = ${c + d}${B}`]), `Answer: ${g}`], got: g, a: R,
          why: `${A} means 1 lot of ${A}. If you take 1 lot from ${a} lots, ${a - 1} lots are left.`, fix: [`${a}${A} − 1${A} = ${a - 1}${A}`, `Answer: ${R}`] };
      },
    },
  });

  /* ---------- 7.16.02 The laws of indices ---------- */
  const LX = ['a', 'x', 'p', 'y', 'm'];
  play('7.16.02', {
    quick: {
      'power-of-a-power': (r) => {
        const x = r.pick(LX), p = r.int(2, 7), k = r.int(2, 5); if (p === 2 && k === 2) return null;
        return { q: `Simplify (${P(x, p)})^${k}`, a: P(x, p * k),
          x: [['added-the-indices', P(x, p + k), `This adds ${p} and ${k}. For a power of a power, multiply the indices.`], p ** k <= 36 && p ** k !== p * k ? ['index-to-a-power', P(x, p ** k), `This works out ${p}^${k}. Multiply the indices: ${p} × ${k}.`] : ['multiplied-by-the-power', `${k}${P(x, p)}`, `This is ${k} × ${P(x, p)}. The power ${k} means ${k} of them multiplied together.`]],
          why: `Multiply the indices: ${p} × ${k} = ${p * k}.` };
      },
      'number-in-the-bracket': (r) => {
        const x = r.pick(LX), k = r.pick([2, 2, 3]), c = k === 3 ? r.int(2, 4) : r.int(3, 9), p = r.int(2, 6);
        return { q: `Simplify (${c}${P(x, p)})^${k}`, a: `${c ** k}${P(x, p * k)}`,
          x: two(r, [['number-not-raised', `${c}${P(x, p * k)}`, `The ${c} is inside the bracket too, so work out ${c}^${k}.`], ['multiplied-the-number', `${c * k}${P(x, p * k)}`, `${c}^${k} is not ${c} × ${k}. It is ${Array(k).fill(c).join(' × ')}.`], ['added-the-indices', `${c ** k}${P(x, p + k)}`, `The number is right, but multiply the indices: ${p} × ${k}, not ${p} + ${k}.`]]),
          why: `${c}^${k} = ${c ** k} and ${p} × ${k} = ${p * k}.` };
      },
      'multiply-by-a-squared-bracket': (r) => {
        const x = r.pick(LX), c = r.int(2, 5), d = r.int(2, 3), p = r.int(2, 4), q = r.int(2, 5);
        return { q: `Simplify ${c}${P(x, p)} × (${d}${P(x, q)})^2`, a: `${c * d * d}${P(x, p + 2 * q)}`,
          x: two(r, [['number-not-squared', `${c * d}${P(x, p + 2 * q)}`, `The ${d} is inside the bracket, so square it first: ${d}^2 = ${d * d}.`], ['squared-everything', `${(c * d) ** 2}${P(x, 2 * (p + q))}`, `Only the bracket is squared. ${c}${P(x, p)} is outside the bracket.`], ['multiplied-the-indices', `${c * d * d}${P(x, p * 2 * q)}`, `The bracket is right, but add the indices when you multiply: ${p} + ${2 * q}.`]]),
          why: `(${d}${P(x, q)})^2 = ${d * d}${P(x, 2 * q)}. Then ${c} × ${d * d} = ${c * d * d} and ${p} + ${2 * q} = ${p + 2 * q}.` };
      },
      'divide-by-a-squared-bracket': (r) => {
        const [u, v] = r.pick(LET), c = r.int(2, 3), k = r.int(2, 6), e = r.int(2, 3), p = r.int(2 * e + 1, 9), q = r.int(3, 7);
        return { q: `Simplify ${m(c * c * k, u, p, v, q)} ÷ (${m(c, u, e, v, 1)})^2`, a: m(k, u, p - 2 * e, v, q - 2),
          x: two(r, [['number-not-squared', m(k * c, u, p - 2 * e, v, q - 2), `This divides by ${c}. The ${c} is inside the bracket, so divide by ${c}^2 = ${c * c}.`], ['indices-not-doubled', m(k, u, p - e, v, q - 1), `The ${c} was squared, but the letters were not. (${m(1, u, e, v, 1)})^2 = ${m(1, u, 2 * e, v, 2)}.`], r.chance(0.5) ? ['ignored-the-square', m(k * c, u, p - e, v, q - 1), `This divides by the bracket once. Square the bracket first.`] : ['subtracted-the-numbers', m(c * c * k - c * c, u, p - 2 * e, v, q - 2), `This takes ${c * c} from ${c * c * k}. Subtract the indices, but **divide** the numbers.`]]),
          why: `(${m(c, u, e, v, 1)})^2 = ${m(c * c, u, 2 * e, v, 2)}. Then ${c * c * k} ÷ ${c * c} = ${k}, ${p} − ${2 * e} = ${p - 2 * e} and ${q} − 2 = ${q - 2}.` };
      },
      'find-the-index': (r) => {
        const x = r.pick(['x', 'a', 'y']), k = r.int(2, 4), v = r.int(2, 6), q = r.chance(0.6) ? k * r.int(1, 2) : r.int(2, 7), t = k * v + q, low = t / k - q, dl = Number.isInteger(low) && low > 0 && low !== v;
        return { q: `(x^n)^${k} × x^${q} = x^{${t}}\nWhat is n?`.replace(/x/g, x), a: `n = ${v}`,
          x: (dl ? (l) => [['divided-first', `n = ${low}`, `This divides ${t} by ${k} before taking away ${q}. Take away ${q} first.`], r.pick(l)] : (l) => two(r, l))([['added-the-indices', `n = ${t - q - k}`, `This uses n + ${k}. For a power of a power, multiply: ${k}n.`], ['did-not-divide', `n = ${t - q}`, `${t - q} is equal to ${k}n. Divide by ${k} to find n.`], ['added-the-other-index', `n = ${(t + q) / k}`, `This adds ${q} to ${t}. Take it away, because ${k}n + ${q} = ${t}.`]].filter((o) => !/\./.test(o[1]))),
          why: `${k}n + ${q} = ${t}, so ${k}n = ${t - q} and n = ${v}.` };
      },
      'same-base-only': (r) => {
        const c = r.pick([2, 3, 5, 7]), e = r.pick([2, 3, 5, 7].filter((z) => z !== c)), p = r.int(5, 9), q = r.int(2, 4), op = r.pick(['×', '÷']), s = r.int(2, 4);
        return { q: `Which of these can be written as a single power of ${c}?`, a: `${c}^${p} ${op} ${c}^${q}`,
          x: [['different-bases', `${c}^${p} ${op} ${e}^${s}`, `The bases are ${c} and ${e}. The index laws only work when the bases are the same.`], ['added-powers', `${c}^${p} + ${c}^${q}`, 'The index laws are for multiplying and dividing powers, not for adding them.']],
          why: `The bases are the same, so ${c}^${p} ${op} ${c}^${q} = ${c}^{${op === '×' ? p + q : p - q}}.` };
      },
    },
    spot: {
      'added-for-power-of-a-power': (r) => {
        const x = r.pick(LX), c = r.int(2, 5), d = r.int(2, 5), p = r.int(2, 5), q = r.int(3, 6), g = `${c * d * d}${P(x, p + q + 2)}`, R = `${c * d * d}${P(x, p + 2 * q)}`;
        return { q: `Simplify ${c}${P(x, p)} × (${d}${P(x, q)})^2`, lines: [...r.shuffle([`${d}^2 = ${d * d}`, [`(${P(x, q)})^2 = ${P(x, q + 2)}`]]), `${c}${P(x, p)} × ${d * d}${P(x, q + 2)} = ${g}`], got: g, a: R,
          why: `For a power of a power, multiply the indices: ${q} × 2 = ${2 * q}.`, fix: [`(${d}${P(x, q)})^2 = ${d * d}${P(x, 2 * q)}`, `${c}${P(x, p)} × ${d * d}${P(x, 2 * q)} = ${R}`] };
      },
      'number-not-squared': (r) => {
        const x = r.pick(LX), c = r.int(2, 6), d = r.int(2, 5), p = r.int(2, 5), q = r.int(2, 5), g = `${c * d}${P(x, p + 2 * q)}`, R = `${c * d * d}${P(x, p + 2 * q)}`;
        return { q: `Simplify (${d}${P(x, q)})^2 × ${c}${P(x, p)}`, lines: [[`(${d}${P(x, q)})^2 = ${d}${P(x, 2 * q)}`], maybe(r, `${2 * q} + ${p} = ${2 * q + p}`), `${d}${P(x, 2 * q)} × ${c}${P(x, p)} = ${g}`], got: g, a: R,
          why: `The ${d} is inside the bracket, so it is squared too: ${d}^2 = ${d * d}.`, fix: [`(${d}${P(x, q)})^2 = ${d * d}${P(x, 2 * q)}`, `${d * d}${P(x, 2 * q)} × ${c}${P(x, p)} = ${R}`] };
      },
      'multiplied-the-indices': (r) => {
        const x = r.pick(LX), c = r.int(2, 4), d = r.int(2, 4), p = r.int(2, 5), q = r.int(2, 4), g = `${c * d * d}${P(x, p * 2 * q)}`, R = `${c * d * d}${P(x, p + 2 * q)}`;
        return { q: `Simplify ${c}${P(x, p)} × (${d}${P(x, q)})^2`, lines: [`(${d}${P(x, q)})^2 = ${d * d}${P(x, 2 * q)}`, maybe(r, `${c} × ${d * d} = ${c * d * d}`), [`${P(x, p)} × ${P(x, 2 * q)} = ${P(x, p * 2 * q)}`], `Answer: ${g}`], got: g, a: R,
          why: `When you multiply powers of the same letter, add the indices: ${p} + ${2 * q} = ${p + 2 * q}.`, fix: [`${P(x, p)} × ${P(x, 2 * q)} = ${P(x, p + 2 * q)}`, `Answer: ${R}`] };
      },
      'doubled-the-number': (r) => {
        const x = r.pick(LX), d = r.int(3, 5), k = r.int(1, 2), q = r.int(2, 4), p = r.int(2 * q + 1, 12), N = 2 * d * d * k, g = `${d * k}${P(x, p - 2 * q)}`, R = `${2 * k}${P(x, p - 2 * q)}`;
        return { q: `Simplify ${N}${P(x, p)} ÷ (${d}${P(x, q)})^2`, lines: [...r.shuffle([[`${d}^2 = ${2 * d}`], `(${P(x, q)})^2 = ${P(x, 2 * q)}`]), `${N}${P(x, p)} ÷ ${2 * d}${P(x, 2 * q)} = ${g}`], got: g, a: R,
          why: `${d}^2 means ${d} × ${d}, not ${d} × 2.`, fix: [`${d}^2 = ${d * d}`, `${N}${P(x, p)} ÷ ${d * d}${P(x, 2 * q)} = ${R}`] };
      },
      'different-bases': (r) => {
        const [c, e] = r.pick([[2, 3], [2, 5], [3, 2], [3, 5], [5, 2], [2, 7], [3, 7]]), p = r.int(2, 5), q = r.int(2, 5), s = r.int(2, 4), g = `${c * e}^{${p + q + s}}`, R = `${c}^${p + q} × ${e}^${s}`; if (p + q > 9) return null;
        return { q: `Simplify ${c}^${p} × ${e}^${s} × ${c}^${q}`, lines: [`${c}^${p} × ${c}^${q} = ${c}^${p + q}`, maybe(r, `There is only one power of ${e}`), [`${R} = ${g}`]], got: g, a: R,
          why: `The bases ${c} and ${e} are different, so this cannot be written as one power.`, fix: [`${c}^${p} × ${c}^${q} = ${c}^${p + q}`, `Answer: ${R}`] };
      },
    },
  });

  /* ---------- 7.16.03 Substituting positive and negative values ---------- */
  play('7.16.03', {
    quick: {
      'number-times-a-square': (r) => {
        const x = r.pick(['x', 'a', 'p', 'y']), k = r.int(2, 5), v = -r.int(3, 6); if (k * v < -20) return null;
        return { q: `Find ${k}${x}^2 when ${x} = ${n(v)}.`, a: n(k * v * v),
          x: two(r, [['squared-the-number-too', n(k * k * v * v), `This is (${k}${x})^2. Only the ${x} is squared, so square first and then multiply by ${k}.`], ['negative-square', n(-k * v * v), `A negative number squared is positive: (${n(v)})^2 = ${v * v}.`], ['doubled-not-squared', n(2 * k * v), `This uses ${n(v)} × 2. But (${n(v)})^2 means (${n(v)}) × (${n(v)}).`]]),
          why: `Square first: (${n(v)})^2 = ${v * v}. Then ${k} × ${v * v} = ${k * v * v}.` };
      },
      'take-away-a-negative': (r) => {
        const [u, v] = r.pick(LET), a = -r.int(2, 5), c = -r.int(1, 6), k = r.int(2, 4), j = r.int(2, 4), A = k * a * a, B = j * c;
        return { q: `Find ${k}${u}^2 − ${j}${v} when ${u} = ${n(a)} and ${v} = ${n(c)}.`, a: n(A - B),
          x: two(r, [['lost-a-minus', n(A + B), `${j}${v} is ${n(B)}. Taking away ${n(B)} is the same as adding ${-B}.`], ['negative-square', n(-A - B), `A negative number squared is positive: (${n(a)})^2 = ${a * a}.`], ['squared-the-number-too', n((k * a) ** 2 - B), `Only the ${u} is squared. Square ${n(a)} first, then multiply by ${k}.`]]),
          why: `${k} × ${a * a} − (${n(B)}) = ${A} + ${-B} = ${A - B}.` };
      },
      'square-a-bracket': (r) => {
        const [u, v] = r.pick(LET), p = -r.int(1, 5), q = r.chance(0.5) ? r.int(2, 6) : -r.int(2, 7); if (Math.abs(p) === Math.abs(q)) return null;
        return { q: `Find (${u} − ${v})^2 when ${u} = ${n(p)} and ${v} = ${n(q)}.`, a: n((p - q) ** 2),
          x: two(r, [['added-not-subtracted', n((p + q) ** 2), `This uses ${n(p)} + ${b(q)}. The bracket is ${n(p)} − ${b(q)}.`], ['squared-each-part', n(p * p - q * q), `This is ${u}^2 − ${v}^2. Work out the bracket first, then square the answer.`], ...(p < q ? [['negative-square', n(-((p - q) ** 2)), `The bracket is ${n(p - q)}. A negative number squared is positive.`]] : [])]),
          why: `The bracket is ${n(p)} − ${b(q)} = ${n(p - q)}. Then ${p > q ? p - q : `(${n(p - q)})`}^2 = ${(p - q) ** 2}.` };
      },
      'formula-with-a-square': (r) => {
        const B = r.int(2, 6), c = -r.int(2, 4), d = r.sign() * r.int(2, 4), A = B * c + d * c * c; if (A === 0) return null;
        return { q: `a = bc + dc^2\nFind a when b = ${B}, c = ${n(c)} and d = ${n(d)}.`, a: `a = ${n(A)}`,
          x: two(r, [['squared-both-letters', `a = ${n(B * c + (d * c) ** 2)}`, `This uses (dc)^2. In dc^2, only the c is squared.`], ['negative-square', `a = ${n(B * c - d * c * c)}`, `(${n(c)})^2 is ${c * c}, which is positive. So dc^2 is ${b(d)} × ${c * c}.`], ['lost-a-minus', `a = ${n(-B * c + d * c * c)}`, `bc is ${B} × (${n(c)}), and a positive times a negative is negative.`]]),
          why: `bc = ${n(B * c)} and dc^2 = ${b(d)} × ${c * c} = ${n(d * c * c)}. Then ${n(B * c)} + ${b(d * c * c)} = ${n(A)}.` };
      },
      'fraction': (r) => {
        const k = r.int(2, 5), q = -k * r.int(1, 3), p = k * r.nz(-4, 5); if (p === q) return null;
        return { q: `Find {p − q|r} when p = ${n(p)}, q = ${n(q)} and r = ${k}.`, a: n((p - q) / k),
          x: two(r, [['lost-a-minus', n((p + q) / k), `Taking away ${n(q)} is the same as adding ${-q}.`], ['only-divided-one-part', n(p - q / k), `Only q was divided by ${k}. Work out all of p − q first, then divide.`], ['did-not-divide', n(p - q), `This is p − q. It still needs to be divided by ${k}.`]]),
          why: `p − q = ${n(p)} − (${n(q)}) = ${n(p - q)}. Then ${n(p - q)} ÷ ${k} = ${n((p - q) / k)}.` };
      },
      'cube': (r) => {
        const x = r.pick(['x', 'y', 'm', 't']), v = -r.int(2, 4), k = r.int(1, 20), up = r.chance(0.5), s = up ? 1 : -1;
        return { q: `Find ${k} ${up ? '+' : '−'} ${x}^3 when ${x} = ${n(v)}.`, a: n(k + s * v ** 3),
          x: [['positive-cube', n(k - s * v ** 3), `A negative number cubed is negative: (${n(v)})^3 = ${n(v ** 3)}.`], ['multiplied-by-3', n(k + s * 3 * v), `This uses ${n(v)} × 3. But (${n(v)})^3 means (${n(v)}) × (${n(v)}) × (${n(v)}).`]],
          why: `(${n(v)})^3 = ${n(v ** 3)}. Then ${k} ${up ? '+' : '−'} (${n(v ** 3)}) = ${n(k + s * v ** 3)}.` };
      },
    },
    spot: {
      'squared-both-letters': (r) => {
        const B = r.int(2, 9), c = -r.int(2, 4), d = -r.int(2, 4), W = (d * c) ** 2, bc = B * c, A = bc + d * c * c;
        return { q: `a = bc + dc^2. Find a when b = ${B}, c = ${n(c)} and d = ${n(d)}.`, lines: [`bc = ${B} × (${n(c)}) = ${n(bc)}`, [`dc^2 = ((${n(d)}) × (${n(c)}))^2 = ${W}`], `a = ${n(bc)} + ${W}`, `a = ${n(bc + W)}`], got: `a = ${n(bc + W)}`, a: `a = ${n(A)}`,
          why: `The d was squared as well. dc^2 means d × c^2, so square c first and then multiply by d.`, fix: [`dc^2 = (${n(d)}) × ${c * c} = ${n(d * c * c)}`, `${n(bc)} + (${n(d * c * c)}) = ${n(A)}`, `a = ${n(A)}`] };
      },
      'negative-square': (r) => {
        const [u, v] = r.pick(LET), a = -r.int(2, 6), k = r.int(2, 5), q = r.int(1, 9), S = a * a;
        return { q: `Find ${k}${u}^2 + ${v} when ${u} = ${n(a)} and ${v} = ${q}.`, lines: [[`(${n(a)})^2 = −${S}`], `${k} × (−${S}) = −${k * S}`, maybe(r, `Now add ${q}`), `−${k * S} + ${q} = ${n(q - k * S)}`], got: n(q - k * S), a: n(q + k * S),
          why: `(${n(a)})^2 means (${n(a)}) × (${n(a)}). A negative times a negative is positive.`, fix: [`(${n(a)})^2 = ${S}`, `${k} × ${S} = ${k * S}`, `${k * S} + ${q} = ${k * S + q}`] };
      },
      'take-away-a-negative': (r) => {
        const [u, v] = r.pick(LET), a = r.int(2, 6), c = -r.int(1, 6), k = r.int(2, 5), j = r.int(2, 4), A = k * a, B = j * c;
        return { q: `Find ${k}${u} − ${j}${v} when ${u} = ${a} and ${v} = ${n(c)}.`, lines: [`${k} × ${a} = ${A}`, `${j} × (${n(c)}) = ${n(B)}`, [`${A} − (${n(B)}) = ${n(A + B)}`]], got: n(A + B), a: n(A - B),
          why: `Taking away ${n(B)} is the same as adding ${-B}.`, fix: [`${A} − (${n(B)}) = ${A} + ${-B}`, `${A} + ${-B} = ${A - B}`] };
      },
      'sign-of-a-product': (r) => {
        const [u, v] = r.pick(LET), a = -r.int(2, 6), c = -r.int(2, 6), q = r.int(3, 9), AB = a * c, S = c * c;
        const sq = r.chance(0.5), l1 = [`${u}${v} = (${n(a)}) × (${n(c)}) = −${AB}`], l2 = `${v}^2 = (${n(c)})^2 = ${S}`;
        return { q: `Find ${u}${v} + ${v}^2 when ${u} = ${n(a)} and ${v} = ${n(c)}.`, lines: [...(sq ? [l1, l2] : [l2, l1]), `−${AB} + ${S} = ${n(S - AB)}`], got: n(S - AB), a: n(S + AB),
          why: 'A negative times a negative is positive.', fix: [`(${n(a)}) × (${n(c)}) = ${AB}`, `${AB} + ${S} = ${S + AB}`] };
      },
      'squared-each-part': (r) => {
        const [u, v] = r.pick(LET), p = -r.int(2, 6), q = r.int(2, 6), G = p * p - q * q; if (G === 0) return null;
        return { q: `Find (${u} − ${v})^2 when ${u} = ${n(p)} and ${v} = ${q}.`, lines: [[`(${u} − ${v})^2 is the same as ${u}^2 − ${v}^2`], maybe(r, `${u}^2 = ${p * p} and ${v}^2 = ${q * q}`), `${p * p} − ${q * q} = ${n(G)}`], got: n(G), a: n((p - q) ** 2),
          why: `These are not the same. Work out the bracket first, then square the answer.`, fix: [`${n(p)} − ${q} = ${n(p - q)}`, `(${n(p - q)})^2 = ${(p - q) ** 2}`] };
      },
      'only-divided-one-part': (r) => {
        const k = r.int(2, 5), q = -k * r.int(1, 3), p = k * r.int(1, 5);
        return { q: `Find {p − q|r} when p = ${p}, q = ${n(q)} and r = ${k}.`, lines: [maybe(r, `Put the numbers in: {${p} − (${n(q)})|${k}}`), [`{${p} − (${n(q)})|${k}} = ${p} − (${n(q / k)})`], `${p} + ${-q / k} = ${p - q / k}`], got: n(p - q / k), a: n((p - q) / k),
          why: `Only q was divided by ${k}. The line goes under all of p − q.`, fix: [`${p} − (${n(q)}) = ${p - q}`, `${p - q} ÷ ${k} = ${(p - q) / k}`] };
      },
    },
  });

  /* ---------- 7.16.04 Expanding and factorising ---------- */
  /** coprime pair for the inside of a factorised bracket */
  const cop = (r, lo, hi) => { let p, q; do { p = r.int(lo, hi); q = r.int(lo, hi); } while (F.gcd(p, q) !== 1); return [p, q]; };
  play('7.16.04', {
    quick: {
      'letter-outside': (r) => {
        const x = r.pick(['x', 'a', 'y', 'n']), k = r.int(2, 5), a = r.int(2, 5), c = r.int(2, 8); if (a === c) return null;
        return { q: `Expand ${k}${x}(${a}${x} − ${c})`, a: ex([[k * a, x + '^2'], [-k * c, x]]),
          x: two(r, [['letter-times-letter', ex([[k * a, x], [-k * c, x]]), `${x} × ${x} = ${x}^2, so the first term is ${k * a}${x}^2.`], ['only-first-term', ex([[k * a, x + '^2'], [-c, '']]), `The ${c} must be multiplied by ${k}${x} too.`], ['lost-the-letter', ex([[k * a, x + '^2'], [-k * c, '']]), `${k}${x} × ${c} = ${k * c}${x}. The ${x} has been left out.`], ['squared-both-terms', ex([[k * a, x + '^2'], [-k * c, x + '^2']]), `The ${c} has no ${x}, so ${k}${x} × ${c} = ${k * c}${x}, not ${k * c}${x}^2.`], ['added-the-numbers', ex([[k + a, x + '^2'], [-k * c, x]]), `Multiply the numbers in front: ${k} × ${a}, not ${k} + ${a}.`]]),
          why: `${k}${x} × ${a}${x} = ${k * a}${x}^2 and ${k}${x} × ${c} = ${k * c}${x}.` };
      },
      'minus-before-a-bracket': (r) => {
        const a = r.int(2, 4), B = r.int(1, 4), c = r.int(1, 6), d = r.int(2, 6), e = r.int(2, 5); if (a * c === d) return null; const R = (x1, x0) => ex([[a * B, 'x^2'], [x1, 'x'], [x0, '']]);
        return { q: `Expand and simplify ${a}x(${T(B, 'x')} − ${c}) − ${d}(x − ${e})`, a: R(-a * c - d, d * e),
          x: two(r, [['wrong-sign-second-term', R(-a * c - d, -d * e), `−${d} × (−${e}) = +${d * e}. A negative times a negative is positive.`], ['lost-the-minus-on-x', R(-a * c + d, d * e), `The second bracket gives −${d}x, not +${d}x. Both terms are multiplied by −${d}.`], ['only-first-term', R(-a * c - d, -e), `The −${e} must be multiplied by −${d} too.`]]),
          why: `${a}x(${T(B, 'x')} − ${c}) = ${ex([[a * B, 'x^2'], [-a * c, 'x']])} and −${d}(x − ${e}) = −${d}x + ${d * e}. Then collect the x terms.` };
      },
      'two-brackets': (r) => {
        const k = r.int(2, 5), a = r.int(1, 4), p = r.int(2, 7), j = r.int(2, 5), c = r.int(1, 4), q = r.int(2, 8), A = k * a + j * c, R = (z) => ex([[A, 'x'], [z, '']]), v = k * p - j * q; if (v === 0 || p === q) return null;
        return { q: `Expand and simplify ${k}(${T(a, 'x')} + ${p}) + ${j}(${T(c, 'x')} − ${q})`, a: R(v),
          x: two(r, [['only-first-terms', R(p - q), `The ${p} and the ${q} must be multiplied by the numbers outside too.`], ['lost-the-minus', R(k * p + j * q), `${j} × (−${q}) = −${j * q}, so take away ${j * q}.`], ['only-one-number-multiplied', R(k * p - q), `The −${q} must be multiplied by ${j} too.`]]),
          why: `${T(k * a, 'x')} + ${k * p} + ${T(j * c, 'x')} − ${j * q}. Then ${k * p} − ${j * q} = ${n(v)}.` };
      },
      'factorise-two-letters': (r) => {
        const [u, v] = r.pick(LET), h = r.pick([4, 6, 8, 9, 10]), [p, q] = cop(r, 2, 5), s = { 4: 2, 6: 3, 8: 4, 9: 3, 10: 5 }[h], t = h / s;
        return { form: true, q: `Factorise **fully** ${h * p}${u}^2${v} − ${h * q}${u}${v}^2`, a: `${h}${u}${v}(${p}${u} − ${q}${v})`,
          x: two(r, [r.chance(0.5) ? ['smaller-number-taken-out', `${s}${u}${v}(${t * p}${u} − ${t * q}${v})`, `This is equal, but not fully factorised. ${t * p} and ${t * q} still share the factor ${t}.`] : ['letter-left-inside', `${h}${u}(${p}${u}${v} − ${q}${v}^2)`, `This is equal, but not fully factorised. Both terms inside still have a ${v}.`], ['powers-left-inside', `${h}${u}${v}(${p}${u}^2 − ${q}${v}^2)`, `Expand to check: ${h}${u}${v} × ${p}${u}^2 = ${h * p}${u}^3${v}. The power is too big.`], ['letters-swapped', `${h}${u}${v}(${p}${v} − ${q}${u})`, `Expand to check: ${h}${u}${v} × ${p}${v} = ${h * p}${u}${v}^2. The letters are the wrong way round.`]]),
          why: `The HCF of the two terms is ${h}${u}${v}. ${h * p}${u}^2${v} ÷ ${h}${u}${v} = ${p}${u} and ${h * q}${u}${v}^2 ÷ ${h}${u}${v} = ${q}${v}.` };
      },
      'factorise-powers': (r) => {
        const x = r.pick(['x', 'a', 'y']), h = r.pick([2, 3, 4, 5, 6]), [p, q] = cop(r, 2, 7);
        return { form: true, q: `Factorise **fully** ${h * p}${x}^3 + ${h * q}${x}^2`, a: `${h}${x}^2(${p}${x} + ${q})`,
          x: two(r, [['lost-the-letter', `${h}${x}^2(${p} + ${q})`, `${h * p}${x}^3 ÷ ${h}${x}^2 = ${p}${x}, not ${p}.`], ['smaller-power-taken-out', `${h}${x}(${p}${x}^2 + ${q}${x})`, `This is equal, but not fully factorised. Both terms inside still have an ${x}.`.replace('an y', 'a y')], ['letter-left-in-second-term', `${h}${x}^2(${p}${x} + ${q}${x})`, `${h * q}${x}^2 ÷ ${h}${x}^2 = ${q}, with no ${x} left.`]]),
          why: `The HCF is ${h}${x}^2. ${h * p}${x}^3 ÷ ${h}${x}^2 = ${p}${x} and ${h * q}${x}^2 ÷ ${h}${x}^2 = ${q}.` };
      },
      'one-left-inside': (r) => {
        const x = r.pick(['x', 'a', 'y', 'p']), h = r.int(2, 7), p = r.int(2, 6), s = r.pick(['+', '−']);
        return { q: `Factorise **fully** ${h * p}${x}^2 ${s} ${h}${x}`, a: `${h}${x}(${p}${x} ${s} 1)`,
          x: [['number-left-inside', `${h}${x}(${p}${x} ${s} ${h})`, `Expand to check: ${h}${x} × ${h} = ${h * h}${x}, not ${h}${x}.`], ['letter-left-inside', `${h}${x}(${p}${x} ${s} ${x})`, `Expand to check: ${h}${x} × ${x} = ${h}${x}^2, not ${h}${x}.`]],
          why: `The HCF is ${h}${x}. ${h * p}${x}^2 ÷ ${h}${x} = ${p}${x} and ${h}${x} ÷ ${h}${x} = 1.` };
      },
    },
    spot: {
      'wrong-sign': (r) => {
        const a = r.int(2, 4), c = r.int(4, 8), d = r.int(2, 3), e = r.int(2, 6), g = ex([[a, 'x^2'], [a * c - d, 'x'], [-d * e, '']]), R = ex([[a, 'x^2'], [a * c - d, 'x'], [d * e, '']]);
        return { q: `Expand and simplify ${a}x(x + ${c}) − ${d}(x − ${e})`, lines: [`${a}x(x + ${c}) = ${a}x^2 + ${a * c}x`, [`−${d}(x − ${e}) = −${d}x − ${d * e}`], maybe(r, `${a * c}x − ${d}x = ${a * c - d}x`), `Answer: ${g}`], got: g, a: R,
          why: `−${d} × (−${e}) = +${d * e}, because a negative times a negative is positive.`, fix: [`−${d}(x − ${e}) = −${d}x + ${d * e}`, `Answer: ${R}`] };
      },
      'letter-times-letter': (r) => {
        const x = r.pick(['x', 'a', 'y']), k = r.int(2, 6), a = r.int(2, 6), c = r.int(1, 9), g = ex([[k * a + k * c, x]]), R = ex([[k * a, x + '^2'], [k * c, x]]);
        return { q: `Expand ${k}${x}(${a}${x} + ${c})`, lines: [...r.shuffle([[`${k}${x} × ${a}${x} = ${k * a}${x}`], `${k}${x} × ${c} = ${k * c}${x}`]), `${k * a}${x} + ${k * c}${x} = ${g}`], got: g, a: R,
          why: `${x} × ${x} = ${x}^2, not ${x}.`, fix: [`${k}${x} × ${a}${x} = ${k * a}${x}^2`, `Answer: ${R}`] };
      },
      'only-first-term': (r) => {
        const k = r.int(2, 5), a = r.int(2, 5), p = r.int(2, 7), j = r.int(2, 5), c = r.int(1, 4), q = r.int(1, 6), g = ex([[k * a + j * c, 'x'], [p + j * q, '']]), R = ex([[k * a + j * c, 'x'], [k * p + j * q, '']]);
        return { q: `Expand and simplify ${k}(${a}x + ${p}) + ${j}(${T(c, 'x')} + ${q})`, lines: [...r.shuffle([[`${k}(${a}x + ${p}) = ${k * a}x + ${p}`], `${j}(${T(c, 'x')} + ${q}) = ${j * c}x + ${j * q}`]), `Answer: ${g}`], got: g, a: R,
          why: `The ${p} must be multiplied by ${k} as well as the ${a}x.`, fix: [`${k}(${a}x + ${p}) = ${k * a}x + ${k * p}`, `Answer: ${R}`] };
      },
      'not-the-highest-factor': (r) => {
        const x = r.pick(['x', 'a', 'y']), h = r.pick([4, 6, 8, 9, 10]), [p, q] = cop(r, 2, 5), s = { 4: 2, 6: 3, 8: 4, 9: 3, 10: 5 }[h], t = h / s, g = `${s}${x}(${t * p}${x} + ${t * q})`, R = `${h}${x}(${p}${x} + ${q})`;
        return { form: true, q: `Factorise **fully** ${h * p}${x}^2 + ${h * q}${x}`, lines: [maybe(r, `Both terms have the letter ${x}`), [`The HCF of ${h * p} and ${h * q} is ${s}`], `So take out ${s}${x}`, `Answer: ${g}`], got: g, a: R,
          why: `${s} is a common factor, but it is not the highest. ${h} goes into both numbers.`, fix: [`The HCF of ${h * p} and ${h * q} is ${h}`, `Answer: ${R}`] };
      },
      'nothing-left-inside': (r) => {
        const x = r.pick(['x', 'a', 'y', 'p']), h = r.int(2, 8), p = r.int(2, 6), g = `${h}${x}(${p}${x})`, R = `${h}${x}(${p}${x} + 1)`;
        return { form: true, q: `Factorise **fully** ${h * p}${x}^2 + ${h}${x}`, lines: [maybe(r, `The HCF is ${h}${x}`), `${h * p}${x}^2 ÷ ${h}${x} = ${p}${x}`, [`${h}${x} ÷ ${h}${x} = 0`], `Answer: ${g}`], got: g, a: R,
          why: `Anything divided by itself is 1, not 0. So there must be a 1 in the bracket.`, fix: [`${h}${x} ÷ ${h}${x} = 1`, `Answer: ${R}`] };
      },
      'joined-unlike-terms': (r) => {
        const a = r.int(2, 4), B = r.int(2, 4), c = r.int(1, 4), d = r.int(2, 6), x1 = a * c + d, g = `${a * B + x1}x^3`, R = ex([[a * B, 'x^2'], [x1, 'x']]);
        return { q: `Expand and simplify ${a}x(${B}x + ${c}) + ${d}x`, lines: [`${a}x(${B}x + ${c}) = ${a * B}x^2 + ${a * c}x`, `${a * c}x + ${d}x = ${x1}x`, [`${a * B}x^2 + ${x1}x = ${g}`]], got: g, a: R,
          why: `x^2 and x are not like terms, so ${a * B}x^2 and ${x1}x cannot be added together.`, fix: [`${a * c}x + ${d}x = ${x1}x`, `Answer: ${R}`] };
      },
    },
  });

  /* ---------- 7.16.05 Solving linear equations ---------- */
  const xe = (v) => `x = ${n(v)}`;
  /** draw until the numbers work: gen returns null for a bad draw */
  const find = (gen) => { for (let i = 0; i < 3000; i++) { const v = gen(); if (v) return v; } return null; };
  play('7.16.05', {
    quick: {
      'letters-on-both-sides': (r) => {
        const g = find(() => { const x = r.int(2, 9), a = r.int(4, 9), c = r.int(2, a - 2), p = r.int(1, 12), d = (a - c) * x - p, w1 = (d + p) / (a + c), w2 = (d - p) / (a - c); return d > 0 && whole(w2) && w2 !== 0 && (whole(w1) || w2 > 0) ? { x, a, c, p, d, w1, w2 } : null; });
        const both = whole(g.w1) && g.w1 !== g.w2;
        return { q: `Solve ${g.a}x − ${g.p} = ${g.c}x + ${g.d}`, a: xe(g.x),
          x: [['took-away-the-number', xe(g.w2), `This takes ${g.p} from ${g.d}. To undo −${g.p}, add ${g.p} to both sides.`], both ? ['added-the-x-terms', xe(g.w1), `This uses ${g.a + g.c}x. Take ${g.c}x from both sides, which leaves ${g.a - g.c}x.`] : ['did-not-divide', xe(g.d + g.p), `${g.d + g.p} is equal to ${g.a - g.c}x. Divide by ${g.a - g.c} to find x.`]],
          why: `Take ${g.c}x from both sides: ${g.a - g.c}x − ${g.p} = ${g.d}. Then ${g.a - g.c}x = ${g.d + g.p}, so x = ${g.x}.` };
      },
      'one-bracket': (r) => {
        const s = r.sign(), g = find(() => { const x = r.int(2, 9), p = r.int(2, 5), a = r.int(2, 4), c = r.int(1, 9), R = p * (a * x + s * c), w1 = (R - s * c) / (p * a), w2 = (R + s * p * c) / (p * a); return R > 0 && w2 > 0 && whole(w1, w2) ? { x, p, a, c, R, w1, w2 } : null; }), pc = g.p * g.c, u = s > 0 ? '+' : '−';
        return { q: `Solve ${g.p}(${g.a}x ${u} ${g.c}) = ${g.R}`, a: xe(g.x),
          x: two(r, [['only-first-term', xe(g.w1), `This expands to ${g.p * g.a}x ${u} ${g.c}. The ${g.c} must be multiplied by ${g.p} too.`], ['not-the-inverse', xe(g.w2), `To undo ${u}${pc}, ${s > 0 ? `take ${pc} from` : `add ${pc} to`} both sides. This does the opposite.`], ['did-not-divide', xe(g.a * g.x), `This is the value of ${g.a}x. Divide by ${g.a} to find x.`]]),
          why: `Expand: ${g.p * g.a}x ${u} ${pc} = ${g.R}. Then ${g.p * g.a}x = ${g.R - s * pc}, so x = ${g.x}.` };
      },
      'brackets-on-both-sides': (r) => {
        const g = find(() => { const x = r.int(1, 9), p = r.int(2, 5), q = r.int(2, 4), a = r.int(1, 6), s = r.int(2, 6), t = p * (q * x + a) / s - x, k = p * q - s; if (!whole(t) || t < 1 || k < 2) return null; const w1 = (t - a) / k, w2 = (s * t + p * a) / k, w3 = (s * t - p * a) / (p * q + s), W = [[1, w1], [2, w2], [3, w3]].filter(([, w]) => whole(w) && w !== x && w !== 0); return W.length > 1 && W[0][1] !== W[1][1] ? { x, p, q, a, s, t, k, W } : null; });
        const FB = { 1: ['only-first-term', `The ${g.a} and the ${g.t} must be multiplied by the numbers outside the brackets too.`], 2: ['added-the-number', `This adds ${g.p * g.a} to ${g.s * g.t}. To undo +${g.p * g.a}, take it away.`], 3: ['added-the-x-terms', `This uses ${g.p * g.q + g.s}x. Take ${g.s}x from both sides, which leaves ${g.k}x.`] };
        return { q: `Solve ${g.p}(${g.q}x + ${g.a}) = ${g.s}(x + ${g.t})`, a: xe(g.x), x: [...g.W.slice(0, 2).map(([i, w]) => [FB[i][0], xe(w), FB[i][1]]), ...(g.x > 1 && r.chance(0.6) ? [['did-not-divide', xe(g.k * g.x), `This is the value of ${g.k}x. Divide by ${g.k} to find x.`]] : [])].slice(-2),
          why: `Expand: ${g.p * g.q}x + ${g.p * g.a} = ${g.s}x + ${g.s * g.t}. Then ${g.k}x = ${g.s * g.t - g.p * g.a}, so x = ${g.x}.` };
      },
      'minus-before-a-bracket': (r) => {
        const g = find(() => { const x = r.int(3, 12), p = r.int(4, 8), q = r.int(2, p - 2), a = r.int(1, 5), c = r.int(1, 5), k = p - q, R = p * (x - a) - q * (x + c), w1 = (R + p * a - q * c) / k, w2 = (R - p * a - q * c) / k, w3 = (R + p * a + q * c) / (p + q), W = [[1, w1], [2, w2], [3, w3]].filter(([, w]) => whole(w) && w !== x && w !== 0); return R > 0 && W.length > 1 && W[0][1] !== W[1][1] ? { x, p, q, a, c, k, R, W } : null; });
        const FB = { 1: ['wrong-sign', `−${g.q} × ${g.c} = −${g.q * g.c}, not +${g.q * g.c}. Multiply both terms by −${g.q}.`], 2: ['took-away-the-number', `The numbers on the left make −${g.p * g.a + g.q * g.c}. To undo this, add ${g.p * g.a + g.q * g.c} to both sides.`], 3: ['added-the-x-terms', `This uses ${g.p + g.q}x. The second bracket gives −${g.q}x, so there is only ${g.k}x.`] };
        return { q: `Solve ${g.p}(x − ${g.a}) − ${g.q}(x + ${g.c}) = ${g.R}`, a: xe(g.x), x: [...g.W.slice(0, 2).map(([i, w]) => [FB[i][0], xe(w), FB[i][1]]), ...(r.chance(0.6) ? [['did-not-divide', xe(g.k * g.x), `This is the value of ${g.k}x. Divide by ${g.k} to find x.`]] : [])].slice(-2),
          why: `Expand: ${g.p}x − ${g.p * g.a} − ${g.q}x − ${g.q * g.c} = ${g.R}. So ${g.k}x = ${g.R + g.p * g.a + g.q * g.c} and x = ${g.x}.` };
      },
      'negative-answer': (r) => {
        const g = find(() => { const x = -r.int(2, 7), a = r.int(2, 6), R = r.int(1, 12), c = R - a * x, w = (R + c) / a; return whole(w) && w !== -x ? { x, a, c, R, w } : null; });
        return { q: `Solve ${g.a}x + ${g.c} = ${g.R}`, a: xe(g.x),
          x: two(r, [['lost-the-minus', xe(-g.x), `${g.R} − ${g.c} = ${n(g.R - g.c)}, which is negative. So x is negative.`], ['did-not-divide', xe(g.a * g.x), `This is the value of ${g.a}x. Divide by ${g.a} to find x.`], ['added-the-number', xe(g.w), `This adds ${g.c} to ${g.R}. To undo +${g.c}, take ${g.c} from both sides.`]]),
          why: `Take ${g.c} from both sides: ${g.a}x = ${n(g.R - g.c)}. Then divide by ${g.a}: x = ${n(g.x)}.` };
      },
      'fraction-answer': (r) => {
        const g = find(() => { const a = r.int(3, 9), t = r.int(2, 11), c = r.int(1, 9); return t !== a && F.gcd(a, t) === 1 && (t + 2 * c) % a !== 0 && t + 2 * c <= 25 ? { a, t, c, R: t + c } : null; }), bad = F.frac(g.t + 2 * g.c, g.a);
        return { q: `Solve ${g.a}x + ${g.c} = ${g.R}`, a: `x = ${F.frac(g.t, g.a)}`,
          x: [['divided-wrong-way', `x = ${F.frac(g.a, g.t)}`, `The fraction is upside down. ${g.a}x = ${g.t}, so divide ${g.t} by ${g.a}.`], ['added-the-number', `x = ${bad}`, `This adds ${g.c} to ${g.R}. To undo +${g.c}, take ${g.c} from both sides.`]],
          why: `Take ${g.c} from both sides: ${g.a}x = ${g.t}. Then divide by ${g.a}: x = ${F.frac(g.t, g.a)}.` };
      },
      'multiply-by-the-lcm': (r) => {
        const [p, q] = r.pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5]]), L = p * q, R = (p + q) * r.int(1, 3);
        return { q: `Solve {x|${p}} + {x|${q}} = ${R}\nWhich line is a correct next step?`, a: `${q}x + ${p}x = ${L * R}`,
          x: two(r, [['one-side-only', `${q}x + ${p}x = ${R}`, `The left side was multiplied by ${L}, but the right side was not. Do the same to both sides.`], ['added-the-denominators', `{2x|${p + q}} = ${R}`, `Do not add the denominators. Multiply every term by ${L} instead.`], ['only-cleared-one-side', `x + x = ${L * R}`, `{x|${p}} × ${L} = ${q}x and {x|${q}} × ${L} = ${p}x, not x.`], ['multiplied-by-the-sum', `${q}x + ${p}x = ${(p + q) * R}`, `The right side was multiplied by ${p + q}. Multiply both sides by the LCM, ${L}.`]]),
          why: `Multiply every term by ${L}: {x|${p}} × ${L} = ${q}x, {x|${q}} × ${L} = ${p}x and ${R} × ${L} = ${L * R}.` };
      },
    },
    spot: {
      'only-first-term': (r) => {
        const g = find(() => { const x = r.int(2, 9), p = r.int(2, 5), a = r.int(2, 4), c = r.int(1, 9), R = p * (a * x + c), w = (R - c) / (p * a); return whole(w) ? { x, p, a, c, R, w } : null; }), k = g.p * g.a;
        return { q: `Solve ${g.p}(${g.a}x + ${g.c}) = ${g.R}`, lines: [[`${k}x + ${g.c} = ${g.R}`], `${k}x = ${g.R - g.c}`, `x = ${g.w}`], got: xe(g.w), a: xe(g.x),
          why: `The ${g.c} was not multiplied by ${g.p}. Multiply every term in the bracket.`, fix: [`${k}x + ${g.p * g.c} = ${g.R}`, `${k}x = ${g.R - g.p * g.c}`, `x = ${g.x}`] };
      },
      'wrong-sign': (r) => {
        const g = find(() => { const x = r.int(2, 12), p = r.int(3, 7), q = r.int(1, p - 2), a = r.int(1, 6), c = r.int(1, 5), k = p - q, R = p * (x + a) - q * (x + c), w = (R - p * a - q * c) / k; return q > 1 && whole(w) && w !== 0 ? { x, p, q, a, c, k, R, w } : null; }), s = g.p * g.a + g.q * g.c, z = g.p * g.a - g.q * g.c;
        return { q: `Solve ${g.p}(x + ${g.a}) − ${g.q}(x + ${g.c}) = ${g.R}`, lines: [[`${g.p}x + ${g.p * g.a} − ${g.q}x + ${g.q * g.c} = ${g.R}`], `${g.k}x + ${s} = ${g.R}`, `${g.k}x = ${n(g.R - s)}`, xe(g.w)], got: xe(g.w), a: xe(g.x),
          why: `−${g.q} × ${g.c} = −${g.q * g.c}, not +${g.q * g.c}. Both terms are multiplied by −${g.q}.`, fix: [`${g.p}x + ${g.p * g.a} − ${g.q}x − ${g.q * g.c} = ${g.R}`, `${g.k}x${z ? ' ' + sg(z) : ''} = ${g.R}`, ...(z ? [`${g.k}x = ${g.R - z}`] : []), `x = ${g.x}`] };
      },
      'added-the-x-terms': (r) => {
        const g = find(() => { const x = r.int(2, 9), a = r.int(3, 8), c = r.int(2, a - 1), p = r.int(1, 9), d = (a - c) * x + p, w = (d - p) / (a + c); return whole(w) ? { x, a, c, p, d, w } : null; });
        return { q: `Solve ${g.a}x + ${g.p} = ${g.c}x + ${g.d}`, lines: [[`${g.a + g.c}x + ${g.p} = ${g.d}`], maybe(r, `${g.d} − ${g.p} = ${g.d - g.p}`), `${g.a + g.c}x = ${g.d - g.p}`, xe(g.w)], got: xe(g.w), a: xe(g.x),
          why: `To remove ${g.c}x from the right, take ${g.c}x from **both** sides. That leaves ${T(g.a - g.c, 'x')} on the left.`, fix: [`${T(g.a - g.c, 'x')} + ${g.p} = ${g.d}`, ...(g.a - g.c > 1 ? [`${g.a - g.c}x = ${g.d - g.p}`] : []), `x = ${g.x}`] };
      },
      'same-operation-not-inverse': (r) => {
        const g = find(() => { const x = r.int(2, 9), p = r.int(2, 5), a = r.int(1, 3), c = r.int(1, 6), R = p * (a * x - c), k = p * a, w = (R - p * c) / k; return R > 0 && whole(w) && w !== 0 && k > 2 ? { x, p, a, c, R, k, w } : null; }), s = g.p * g.c;
        return { q: `Solve ${g.p}(${T(g.a, 'x')} − ${g.c}) = ${g.R}`, lines: [`${g.k}x − ${s} = ${g.R}`, [`${g.k}x = ${g.R} − ${s}`], `${g.k}x = ${n(g.R - s)}`, xe(g.w)], got: xe(g.w), a: xe(g.x),
          why: `To undo −${s}, add ${s} to both sides.`, fix: [`${g.k}x = ${g.R} + ${s}`, `${g.k}x = ${g.R + s}`, `x = ${g.x}`] };
      },
      'last-division': (r) => {
        const neg = r.chance(0.5), a = r.int(3, 9), k = r.int(2, a - 1);
        if (neg) { const x = -r.int(2, 8), c = r.int(1, 9), D = a * x, R = D + c; return { q: `Solve ${a}x + ${c} = ${n(R)}`, lines: [maybe(r, `Take ${c} from both sides`), `${a}x = ${n(D)}`, [`x = ${-x}`]], got: xe(-x), a: xe(x),
          why: `A negative number divided by a positive number is negative.`, fix: [`${a}x = ${n(D)}`, `x = ${n(D)} ÷ ${a}`, xe(x)] }; }
        const t = r.int(2, 9), c = r.int(1, 9); if (F.gcd(a, t) !== 1) return null;
        return { q: `Solve ${a + k}x + ${c} = ${k}x + ${t + c}`, lines: [`${a}x + ${c} = ${t + c}`, `${a}x = ${t}`, [`x = {${a}|${t}}`]], got: `x = {${a}|${t}}`, a: `x = {${t}|${a}}`,
          why: `The fraction is upside down. Divide both sides by ${a}, so ${a} goes on the bottom.`, fix: [`${a}x = ${t}`, `x = {${t}|${a}}`] };
      },
    },
  });

  /* ---------- 7.16.06 Solving linear inequalities ---------- */
  const FLIP = { '<': '>', '>': '<', '≤': '≥', '≥': '≤' }, SOFT = { '<': '≤', '>': '≥', '≤': '<', '≥': '>' }, OPS = ['<', '>', '≤', '≥'];
  const closed = (op) => op === '≤' || op === '≥';
  /** number line. mark: { v, op } for x op v, or { a, aOp, b, bOp } for a aOp x bOp b (as in content/y7-16.js, with bigger text) */
  const numberLine = (w, lo, hi, mark, alt) => ({ w, h: 15, alt, draw: (d) => {
    const x0 = 5, x1 = w - 5, y = 9, cy = 4, step = (x1 - x0) / (hi - lo), X = (v) => x0 + (v - lo) * step;
    d.line(x0 - 3, y, x1 + 3, y);
    for (let v = lo; v <= hi; v++) { d.line(X(v), y - 1.2, X(v), y + 1.2); d.text(n(v), X(v), y + 4, { size: 8 }); }
    const dot = (v, c) => { d.line(X(v), cy, X(v), y, { w: 0.2, dash: true }); d.circle(X(v), cy, 1.2, { fill: c ? INK : WHITE, w: 0.4 }); };
    if (mark.op) {
      const s = mark.op === '>' || mark.op === '≥' ? 1 : -1, end = s > 0 ? x1 + 1.5 : x0 - 1.5;
      d.line(X(mark.v) + s * 1.2, cy, end, cy, { w: 0.6 });
      d.poly([[end + s * 1.8, cy], [end, cy - 1.2], [end, cy + 1.2]], { fill: INK }); dot(mark.v, closed(mark.op));
    } else { d.line(X(mark.a) + 1.2, cy, X(mark.b) - 1.2, cy, { w: 0.6 }); dot(mark.a, closed(mark.aOp)); dot(mark.b, closed(mark.bOp)); }
  } });
  const say = (v, c) => `${c ? 'a filled' : 'an open'} circle at ${n(v)}`;
  const line1 = (v, op) => numberLine(76, -5, 5, { v, op }, `A number line from −5 to 5 with ${say(v, closed(op))} and an arrow to the ${op === '>' || op === '≥' ? 'right' : 'left'}`);
  const line2 = (a, aOp, c, bOp) => numberLine(76, -5, 5, { a, aOp, b: c, bOp }, `A number line from −5 to 5 with a line joining ${say(a, closed(aOp))} and ${say(c, closed(bOp))}`);
  const ints = (a, aOp, c, bOp) => { const o = []; for (let i = a; i <= c; i++) if ((i > a || aOp === '≤') && (i < c || bOp === '≤')) o.push(n(i)); return o.join(', '); };
  const ends = (r) => { const a = r.int(-4, 0), c = r.int(a + 3, Math.min(4, a + 6)); return [a, c]; };
  const small = (v, op) => numberLine(40, v - 2, v + 2, { v, op }, 'A number line with a circle and an arrow');
  play('7.16.06', {
    quick: {
      'read-a-number-line': (r) => {
        const v = r.int(-3, 3), op = r.pick(OPS), wd = r.pick([FLIP[op], FLIP[SOFT[op]]]);
        return { q: 'Which inequality does the number line show?', diagram: line1(v, op), a: `x ${op} ${n(v)}`,
          x: [['wrong-circle', `x ${SOFT[op]} ${n(v)}`, `The circle is ${closed(op) ? 'filled, so' : 'open, so'} ${n(v)} is ${closed(op) ? '' : 'not '}included.`], ['wrong-direction', `x ${wd} ${n(v)}`, `The arrow points to the ${op === '>' || op === '≥' ? 'right, to the bigger' : 'left, to the smaller'} numbers.`]],
          why: `The ${closed(op) ? 'filled' : 'open'} circle means ${n(v)} is ${closed(op) ? '' : 'not '}included. The arrow points to numbers ${op === '>' || op === '≥' ? 'greater' : 'less'} than ${n(v)}.` };
      },
      'read-two-ends': (r) => {
        const [a, c] = ends(r), aOp = r.pick(['<', '≤']), bOp = r.pick(['<', '≤']), S = (p, q) => `${n(a)} ${p} x ${q} ${n(c)}`;
        const x1 = aOp !== bOp ? ['circles-swapped', S(bOp, aOp), 'The two circles are the wrong way round. Filled means included, and open means not included.'] : ['circles-wrong', S(SOFT[aOp], SOFT[bOp]), 'Filled circles mean the numbers are included. Open circles mean they are not.'];
        const p = r.chance(0.5) ? [SOFT[aOp], bOp] : [aOp, SOFT[bOp]];
        return { q: 'Which inequality does the number line show?', diagram: line2(a, aOp, c, bOp), a: S(aOp, bOp),
          x: [x1, ['one-circle-wrong', S(...p), p[0] !== aOp ? `The circle at ${n(a)} is ${closed(aOp) ? 'filled, so it is' : 'open, so it is not'} included.` : `The circle at ${n(c)} is ${closed(bOp) ? 'filled, so it is' : 'open, so it is not'} included.`]],
          why: `${n(a)} is ${closed(aOp) ? '' : 'not '}included and ${n(c)} is ${closed(bOp) ? '' : 'not '}included.` };
      },
      'list-the-integers': (r) => {
        const [a, c] = ends(r), left = r.chance(0.5), aOp = left ? '<' : '≤', bOp = left ? '≤' : '<'; if (c - a > 4) return null;
        return { q: `n is an integer and ${n(a)} ${aOp} n ${bOp} ${n(c)}.\nWhat are all the possible values of n?`, a: ints(a, aOp, c, bOp),
          x: two(r, [['included-both-ends', ints(a, '≤', c, '≤'), `${n(left ? a : c)} is not included, because the sign next to it is <.`], ['left-out-both-ends', ints(a, '<', c, '<'), `${n(left ? c : a)} is included, because the sign next to it is ≤.`], ['wrong-end-included', ints(a, bOp, c, aOp), `The wrong end is included. The sign ≤ is next to ${n(left ? c : a)}.`]]),
          why: `${n(left ? a : c)} is not included, but ${n(left ? c : a)} is.${a < 0 && (c > 0 || left) ? ' 0 and negative whole numbers are integers too.' : ''}` };
      },
      'letters-on-both-sides': (r) => {
        const g = find(() => { const k = r.nz(-3, 8), a = r.int(4, 9), c = r.int(2, a - 2), p = r.int(1, 9), d = (a - c) * k - p, w = (d - p) / (a - c); return d > 0 && whole(w) && w !== -k ? { k, a, c, p, d, w } : null; }), op = r.pick(OPS), s = g.a - g.c;
        return { q: `Solve ${g.a}x − ${g.p} ${op} ${g.c}x + ${g.d}`, a: `x ${op} ${n(g.k)}`,
          x: [['took-away-the-number', `x ${op} ${n(g.w)}`, `This takes ${g.p} from ${g.d}. To undo −${g.p}, add ${g.p} to both sides.`], ['reversed-the-sign', `x ${FLIP[op]} ${n(g.k)}`, `Only reverse the sign when you multiply or divide by a **negative** number. Here you divide by ${s}.`]],
          why: `Take ${g.c}x from both sides: ${s}x − ${g.p} ${op} ${g.d}. Then ${s}x ${op} ${g.d + g.p}, so x ${op} ${n(g.k)}.` };
      },
      'divide-by-a-negative': (r) => {
        const a = r.int(2, 5), k = r.nz(-5, 5), c = r.int(1, 12), op = r.pick(OPS), D = -a * k;
        return { q: `Solve ${c} − ${a}x ${op} ${n(c + D)}`, a: `x ${FLIP[op]} ${n(k)}`,
          x: [['sign-not-reversed', `x ${op} ${n(k)}`, `You divide both sides by −${a}. When you divide by a negative number, reverse the sign.`], ['lost-the-minus', r.chance(0.5) ? `x ${op} ${n(-k)}` : `x ${FLIP[op]} ${n(-k)}`, `${n(D)} ÷ (−${a}) = ${n(k)}, not ${n(-k)}.`]],
          why: `Take ${c} from both sides: −${a}x ${op} ${n(D)}. Divide by −${a} and reverse the sign: x ${FLIP[op]} ${n(k)}.` };
      },
      'draw-the-solution': (r) => {
        const a = r.int(2, 6), k = r.int(-3, 6), c = r.int(1, 9), op = r.pick(OPS), wd = r.pick([FLIP[op], FLIP[SOFT[op]]]), R = a * k + c, t = (o) => `${closed(o) ? 'filled' : 'open'} circle at ${n(k)}, arrow to the ${o === '>' || o === '≥' ? 'right' : 'left'}`;
        return { q: `Which number line shows the solution of this inequality?\n${a}x + ${c} ${op} ${n(R)}`, a: t(op), pics: [small(k, op), small(k, SOFT[op]), small(k, wd)],
          x: [['wrong-circle', t(SOFT[op]), `The sign is ${op}, so ${n(k)} is ${closed(op) ? 'included. Use a filled circle' : 'not included. Use an open circle'}.`], ['wrong-direction', t(wd), `The solution is x ${op} ${n(k)}, so the arrow points to the ${op === '>' || op === '≥' ? 'bigger' : 'smaller'} numbers.`]],
          why: `${a}x ${op} ${n(a * k)}, so x ${op} ${n(k)}. The circle is ${closed(op) ? 'filled' : 'open'} because the sign is ${op}.` };
      },
    },
    spot: {
      'sign-not-reversed': (r) => {
        const a = r.int(2, 6), k = r.nz(-6, 6), c = r.int(1, 12), op = r.pick(OPS), D = -a * k;
        return { q: `Solve ${c} − ${a}x ${op} ${n(c + D)}`, lines: [maybe(r, `Take ${c} from both sides`), `−${a}x ${op} ${n(D)}`, [`x ${op} ${n(k)}`]], got: `x ${op} ${n(k)}`, a: `x ${FLIP[op]} ${n(k)}`,
          why: `Both sides were divided by −${a}. When you divide by a negative number, you must reverse the sign.`, fix: [`−${a}x ${op} ${n(D)}`, `x ${FLIP[op]} ${n(k)}`] };
      },
      'wrong-circle': (r) => {
        const [a, c] = ends(r), fl = r.chance(0.5), aOp = fl ? '≤' : '<', bOp = r.pick(['<', '≤']); if (c - a > 5) return null; const w = fl ? '<' : '≤', g = ints(a, w, c, bOp), R = ints(a, aOp, c, bOp);
        return { q: 'List all the integers that the number line shows.', diagram: line2(a, aOp, c, bOp), lines: [...r.shuffle([[`${n(a)} has ${fl ? 'a filled' : 'an open'} circle, so it is ${fl ? 'not ' : ''}included`], `${n(c)} has ${closed(bOp) ? 'a filled' : 'an open'} circle, so it is ${closed(bOp) ? '' : 'not '}included`]), `Integers: ${g}`], got: g, a: R,
          why: `${fl ? 'A filled circle means the number is' : 'An open circle means the number is not'} included.`, fix: [`${n(a)} is ${fl ? '' : 'not '}included`, `Integers: ${R}`] };
      },
      'missed-out-zero': (r) => {
        const a = r.int(-4, -2), c = r.int(1, 3), aOp = r.pick(['<', '≤']), bOp = r.pick(['<', '≤']), R = ints(a, aOp, c, bOp), g = R.split(', ').filter((z) => z !== '0').join(', '); if (c === 1 && bOp === '<') return null;
        return { q: `List all the integers n with ${n(a)} ${aOp} n ${bOp} ${c}.`, lines: [maybe(r, `${n(a)} is ${closed(aOp) ? '' : 'not '}included`), `${c} is ${closed(bOp) ? '' : 'not '}included`, ['0 is not an integer, so leave it out'], `Integers: ${g}`], got: g, a: R,
          why: '0 is a whole number, so it is an integer. It is between the two ends, so include it.', fix: ['0 is an integer', `Integers: ${R}`] };
      },
      'same-operation-not-inverse': (r) => {
        const g = find(() => { const k = r.int(2, 9), a = r.int(2, 6), c = r.int(1, 12), R = a * k + c, w = (R + c) / a; return whole(w) ? { k, a, c, R, w } : null; }), op = r.pick(OPS);
        return { q: `Solve ${g.a}x + ${g.c} ${op} ${g.R}`, lines: [[`${g.a}x ${op} ${g.R} + ${g.c}`], `${g.a}x ${op} ${g.R + g.c}`, `x ${op} ${g.w}`], got: `x ${op} ${g.w}`, a: `x ${op} ${g.k}`,
          why: `To undo +${g.c}, take ${g.c} from both sides.`, fix: [`${g.a}x ${op} ${g.R} − ${g.c}`, `${g.a}x ${op} ${g.R - g.c}`, `x ${op} ${g.k}`] };
      },
      'reversed-for-no-reason': (r) => {
        const k = r.int(-7, -2), s = r.int(2, 5), c = r.int(2, 5), p = r.int(1, 9), op = r.pick(OPS), d = s * k + p; if (d === 0) return null;
        return { q: `Solve ${s + c}x + ${p} ${op} ${c}x ${sg(d)}`, lines: [`${s}x + ${p} ${op} ${n(d)}`, `${s}x ${op} ${n(s * k)}`, [`x ${FLIP[op]} ${n(k)}`]], got: `x ${FLIP[op]} ${n(k)}`, a: `x ${op} ${n(k)}`,
          why: `Both sides were divided by ${s}, which is positive. So the sign stays the same.`, fix: [`${s}x ${op} ${n(s * k)}`, `x ${op} ${n(k)}`] };
      },
    },
  });
})();
