/* Quick test and Spot the mistake · Year 7 · Unit 7.12 Algebra Review and Inequalities */
(function () {
  const { play, maybe, fmt: F } = RS;
  const n = F.n, b = F.b, ex = F.expr, T = F.term, sg = F.signed;
  /** m(3, 'a', 2, 'b', 1) = 3a^{2}b */
  const m = (c, ...v) => { let s = ''; for (let i = 0; i < v.length; i += 2) if (v[i + 1]) s += F.pow(v[i], v[i + 1]); return s ? (c === 1 ? '' : c === -1 ? '−' : n(c)) + s : n(c); };
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  /** keep drawing until gen gives a question (for whole-number answers) */
  const find = (gen) => { for (let i = 0; i < 400; i++) { const v = gen(); if (v) return v; } return null; };
  const whole = (...v) => v.every(Number.isInteger);
  const LET = [['a', 'b'], ['p', 'q'], ['x', 'y'], ['c', 'd'], ['m', 'n']];

  /* ---------- 7.12.01 Simplifying expressions ---------- */
  play('7.12.01', {
    quick: {
      'two-letters': (r) => {
        const [u, v] = r.pick(LET), a = r.int(4, 9), c = r.int(2, a - 1), p = r.int(2, 7), q = r.int(2, 7), R = [[a - c, u], [p + q, v]];
        return { q: `Simplify ${a}${u} + ${p}${v} − ${c}${u} + ${q}${v}`, a: ex(R),
          x: [['lost-the-minus', ex([[a + c, u], [p + q, v]]), `The minus sign belongs to ${c}${u}, so take ${c}${u} away.`], ['joined-unlike-terms', `${a - c + p + q}${u}${v}`, `${u} and ${v} are different letters. ${T(a - c, u)} and ${p + q}${v} are not like terms, so they stay apart.`]],
          why: `${a}${u} − ${c}${u} = ${T(a - c, u)} and ${p}${v} + ${q}${v} = ${p + q}${v}.` };
      },
      'sign-in-front': (r) => {
        const [u, v] = r.pick(LET), a = r.int(2, 8), c = r.int(2, 8), p = r.int(2, 8), q = r.not(2, 8, [p]);
        return { q: `Simplify ${a}${u} − ${p}${v} + ${c}${u} + ${q}${v}`, a: ex([[a + c, u], [q - p, v]]),
          x: [['added-and-kept-minus', ex([[a + c, u], [-p - q, v]]), `${p} and ${q} were added. Work out −${p} + ${q}, which is ${n(q - p)}.`], ['signs-swapped', ex([[a + c, u], [p - q, v]]), `The signs of the ${v} terms are the wrong way round. The minus belongs to ${p}${v}.`]],
          why: `${a}${u} + ${c}${u} = ${a + c}${u} and −${p}${v} + ${q}${v} = ${T(q - p, v)}.` };
      },
      'squares-and-letters': (r) => {
        const x = r.pick(['x', 'a', 'y', 'p']), p = r.int(2, 7), q = r.int(2, 8), s = r.int(2, 7);
        return { q: `Simplify ${p}${x}^2 + ${q}${x} + ${s}${x}^2`, a: `${p + s}${x}^2 + ${q}${x}`,
          x: [['joined-unlike-terms', `${p + q + s}${x}^2`, `${x}^2 and ${x} are not like terms, because the powers are different.`], ['added-the-indices', `${p + s}${x}^4 + ${q}${x}`, 'When you add like terms, the power does not change. Only the number in front changes.']],
          why: `${p}${x}^2 and ${s}${x}^2 are like terms: ${p}${x}^2 + ${s}${x}^2 = ${p + s}${x}^2. There is only one ${x} term.` };
      },
      'letter-on-its-own': (r) => {
        const [u, v] = r.pick(LET), a = r.int(4, 12), q = r.int(2, 9);
        return { q: `Simplify ${a}${u} + ${q}${v} − ${u}`, a: `${a - 1}${u} + ${q}${v}`,
          x: [['took-the-letter-away', `${a} + ${q}${v}`, `${u} means 1${u}. Taking it away leaves ${a - 1} lots of ${u}, not the number ${a}.`], ['ignored-the-letter', `${a}${u} + ${q}${v}`, `The −${u} was left out. ${u} means 1${u}, so take away 1 lot of ${u}.`]],
          why: `${u} is the same as 1${u}, so ${a}${u} − ${u} = ${a - 1}${u}.` };
      },
      'which-are-like': (r) => {
        const [t, like, un1, un2, note] = r.pick([['ab', 'ba', 'a', 'ab^2', 'The letters can be in any order, because a × b = b × a.'], ['x^2', 'x^2', 'x', 'x^3', 'The letter and the power are both the same.'], ['xy', 'yx', 'x', 'x^2y', 'The letters can be in any order, because x × y = y × x.'], ['a^2b', 'a^2b', 'ab^2', 'ab', 'The letters and the powers are all the same.'], ['p^2', 'p^2', 'p', 'pq', 'The letter and the power are both the same.']]), c = r.int(2, 9), d = r.not(2, 9, [c]), e = r.not(2, 9, [c, d]);
        return { q: `Which term is a like term to ${c}${t}?`, a: `${d}${like}`,
          x: [['matched-the-number', `${c}${un1}`, `The number in front is the same, but ${un1} is not the same as ${t}. Look at the letters and powers.`], ['some-letters-match', `${e}${un2}`, `${un2} is not the same as ${t}. All the letters and powers must match.`]],
          why: `${c}${t} and ${d}${like} are like terms. ${note}` };
      },
      'letters-swapped': (r) => {
        const [u, v] = r.pick([['a', 'b'], ['x', 'y'], ['p', 'q'], ['c', 'd']]), p = r.int(2, 8), q = r.int(2, 8), s = r.int(2, 9);
        return { q: `Simplify ${p}${u}${v} + ${s}${u} + ${q}${v}${u}`, a: `${p + q}${u}${v} + ${s}${u}`,
          x: [['joined-unlike-terms', `${p + q + s}${u}${v}`, `${s}${u} has no ${v} in it, so it is not a like term. It stays apart.`], ['squared-the-letters', `${p + q}${u}^2${v}^2 + ${s}${u}`, `Adding does not change the letters or powers. ${u}${v} + ${u}${v} = 2${u}${v}.`]],
          why: `${v}${u} is the same as ${u}${v}, so ${p}${u}${v} + ${q}${v}${u} = ${p + q}${u}${v}.` };
      },
    },
    spot: {
      'added-and-kept-minus': (r) => {
        const x = r.pick(['x', 'a', 'p']), a = r.int(3, 9), c = r.int(1, a - 2), p = r.int(2, 9), q = r.not(2, 9, [p]), l = r.shuffle([`${a}${x}^2 − ${T(c, x + '^2')} = ${T(a - c, x + '^2')}`, [`−${p}${x} + ${q}${x} = −${p + q}${x}`]]);
        const g = ex([[a - c, x + '^2'], [-p - q, x]]), R = ex([[a - c, x + '^2'], [q - p, x]]);
        return { q: `Simplify ${a}${x}^2 − ${p}${x} − ${T(c, x + '^2')} + ${q}${x}`, lines: [...l, `Answer: ${g}`], got: g, a: R,
          why: `Start at −${p} and go up ${q}. You get to ${n(q - p)}, not −${p + q}.`, fix: [`−${p}${x} + ${q}${x} = ${T(q - p, x)}`, `Answer: ${R}`] };
      },
      'joined-unlike-terms': (r) => {
        const x = r.pick(['x', 'a', 'y', 'n']), a = r.int(4, 9), c = r.int(2, a - 2), p = r.int(2, 9), q = r.int(2, 9);
        return { q: `Simplify ${a}${x} + ${p} − ${c}${x} + ${q}`, lines: [...r.shuffle([`${a}${x} − ${c}${x} = ${a - c}${x}`, `${p} + ${q} = ${p + q}`]), [`${a - c}${x} + ${p + q} = ${a - c + p + q}${x}`]], got: `${a - c + p + q}${x}`, a: `${a - c}${x} + ${p + q}`,
          why: `${a - c}${x} has the letter ${x} and ${p + q} does not. They are not like terms, so they cannot be added together.`, fix: [`${a - c}${x} and ${p + q} are not like terms`, `Answer: ${a - c}${x} + ${p + q}`] };
      },
      'took-the-letter-away': (r) => {
        const [u, v] = r.pick(LET), a = r.int(4, 12), p = r.int(2, 8), q = r.int(2, 8), l = r.shuffle([[`${a}${u} − ${u} = ${a}`], `${p}${v} + ${q}${v} = ${p + q}${v}`]);
        return { q: `Simplify ${a}${u} + ${p}${v} − ${u} + ${q}${v}`, lines: [...l, `Answer: ${a} + ${p + q}${v}`], got: `${a} + ${p + q}${v}`, a: `${a - 1}${u} + ${p + q}${v}`,
          why: `${u} means 1${u}. If you have ${a} lots of ${u} and take away 1 lot, you have ${a - 1} lots left.`, fix: [`${a}${u} − 1${u} = ${a - 1}${u}`, `Answer: ${a - 1}${u} + ${p + q}${v}`] };
      },
      'added-the-indices': (r) => {
        const x = r.pick(['x', 'a', 'p', 'y']), p = r.int(2, 7), s = r.int(2, 7), q = r.int(3, 9), t = r.int(1, q - 1), l = r.shuffle([[`${p}${x}^2 + ${s}${x}^2 = ${p + s}${x}^4`], `${q}${x} − ${T(t, x)} = ${T(q - t, x)}`]);
        return { q: `Simplify ${p}${x}^2 + ${q}${x} + ${s}${x}^2 − ${T(t, x)}`, lines: [...l, `Answer: ${p + s}${x}^4 + ${T(q - t, x)}`], got: `${p + s}${x}^4 + ${T(q - t, x)}`, a: `${p + s}${x}^2 + ${T(q - t, x)}`,
          why: `When you add like terms, only the number in front changes. ${p} lots of ${x}^2 and ${s} lots of ${x}^2 make ${p + s} lots of ${x}^2.`, fix: [`${p}${x}^2 + ${s}${x}^2 = ${p + s}${x}^2`, `Answer: ${p + s}${x}^2 + ${T(q - t, x)}`] };
      },
      'took-the-next-sign': (r) => {
        const [u, v] = r.pick(LET), a = r.int(5, 9), c = r.int(1, a - 2), p = r.int(2, 9);
        return { q: `Simplify ${a}${u} + ${T(c, u)} − ${p}${v}`, lines: [[`The ${u} terms are ${a}${u} and −${T(c, u)}`], `${a}${u} − ${T(c, u)} = ${a - c}${u}`, maybe(r, `There is one ${v} term, −${p}${v}`), `Answer: ${a - c}${u} − ${p}${v}`], got: `${a - c}${u} − ${p}${v}`, a: `${a + c}${u} − ${p}${v}`,
          why: `The sign in front of a term belongs to it. The sign in front of ${T(c, u)} is +. The minus belongs to ${p}${v}.`, fix: [`${a}${u} + ${T(c, u)} = ${a + c}${u}`, `Answer: ${a + c}${u} − ${p}${v}`] };
      },
    },
  });

  /* ---------- 7.12.02 Using the laws of indices ---------- */
  const DIVS = [[6, 2], [8, 2], [10, 2], [6, 3], [9, 3], [8, 4], [12, 3], [10, 5], [12, 4]];
  play('7.12.02', {
    quick: {
      'multiply-terms': (r) => {
        const x = r.pick(['a', 'x', 'p', 'y']), c = r.int(2, 6), d = r.int(2, 6), p = r.int(2, 5), q = r.int(2, 5);
        return { q: `Simplify ${m(c, x, p)} × ${m(d, x, q)}`, a: m(c * d, x, p + q),
          x: [['added-the-numbers', m(c + d, x, p + q), `Multiply the numbers in front: ${c} × ${d}, not ${c} + ${d}.`], ['multiplied-the-indices', m(c * d, x, p * q), `Add the indices: ${p} + ${q}, not ${p} × ${q}.`]],
          why: `Multiply the numbers and add the indices: ${c} × ${d} = ${c * d} and ${p} + ${q} = ${p + q}.` };
      },
      'divide-terms': (r) => {
        const x = r.pick(['a', 'x', 'p', 'y']), d = r.int(2, 6), k = r.int(2, 8), [p, q] = r.pick(DIVS);
        return { q: `Simplify ${m(d * k, x, p)} ÷ ${m(d, x, q)}`, a: m(k, x, p - q),
          x: [['subtracted-the-numbers', m(d * k - d, x, p - q), `Divide the numbers in front: ${d * k} ÷ ${d}, not ${d * k} − ${d}.`], ['divided-the-indices', m(k, x, p / q), `Subtract the indices: ${p} − ${q}, not ${p} ÷ ${q}.`]],
          why: `Divide the numbers and subtract the indices: ${d * k} ÷ ${d} = ${k} and ${p} − ${q} = ${p - q}.` };
      },
      'hidden-index-1': (r) => {
        const [u, v] = r.pick(LET), c = r.int(2, 6), d = r.int(2, 6), p = r.int(2, 5), q = r.int(2, 5);
        return { q: `Simplify ${m(c, u, p, v, 1)} × ${m(d, u, 1, v, q)}`, a: m(c * d, u, p + 1, v, q + 1),
          x: [['forgot-the-hidden-1', m(c * d, u, p, v, q), `A letter with no index has index 1. So ${F.pow(u, p)} × ${u} = ${F.pow(u, p + 1)}.`], ['added-the-numbers', m(c + d, u, p + 1, v, q + 1), `Multiply the numbers in front: ${c} × ${d}, not ${c} + ${d}.`]],
          why: `${c} × ${d} = ${c * d}. For ${u}: ${p} + 1 = ${p + 1}. For ${v}: 1 + ${q} = ${q + 1}.` };
      },
      'fraction': (r) => {
        const [u, v] = r.pick(LET), d = r.int(2, 6), k = r.int(2, 6), p = r.int(4, 9), q = r.int(2, p - 1), s = r.int(3, 6);
        return { q: `Simplify {${m(d * k, u, p, v, s)}|${m(d, u, q, v, 1)}}`, a: m(k, u, p - q, v, s - 1),
          x: [['forgot-the-hidden-1', m(k, u, p - q, v, s), `The ${v} on the bottom has index 1. So ${F.pow(v, s)} ÷ ${v} = ${F.pow(v, s - 1)}.`], ['added-the-indices', m(k, u, p + q, v, s + 1), 'You add indices when you multiply. This is a division, so subtract them.']],
          why: `${d * k} ÷ ${d} = ${k}. For ${u}: ${p} − ${q} = ${p - q}. For ${v}: ${s} − 1 = ${s - 1}.` };
      },
      'letter-that-cancels': (r) => {
        const [u, v] = r.pick(LET), d = r.int(2, 6), k = r.int(2, 9), p = r.int(3, 7), q = r.int(1, 3);
        if (q >= p) return null;
        return { q: `Simplify ${m(d * k, u, p, v, 1)} ÷ ${m(d, u, q, v, 1)}`, a: m(k, u, p - q),
          x: [['kept-the-cancelled-letter', m(k, u, p - q, v, 1), `${v} ÷ ${v} = 1, so there is no ${v} in the answer.`], ['subtracted-the-numbers', m(d * k - d, u, p - q), `Divide the numbers in front: ${d * k} ÷ ${d}, not ${d * k} − ${d}.`]],
          why: `${d * k} ÷ ${d} = ${k}, ${F.pow(u, p)} ÷ ${F.pow(u, q)} = ${F.pow(u, p - q)} and ${v} ÷ ${v} = 1.` };
      },
      'missing-term': (r) => {
        const x = r.pick(['a', 'x', 'p', 'y']), c = r.int(2, 6), k = r.int(2, 6), p = r.int(2, 5), q = r.int(2, 5);
        return { q: `What is the missing term?\n${m(c, x, p)} × ☐ = ${m(c * k, x, p + q)}`, a: m(k, x, q),
          x: [['subtracted-the-numbers', m(c * k - c, x, q), `${c} × ${c * k - c} is not ${c * k}. Divide: ${c * k} ÷ ${c}.`], ['added-the-indices', m(k, x, 2 * p + q), `The indices must add up to ${p + q}, so subtract: ${p + q} − ${p}.`]],
          why: `${c} × ${k} = ${c * k} and ${p} + ${q} = ${p + q}, so the missing term is ${m(k, x, q)}.` };
      },
    },
    spot: {
      'multiplied-the-indices': (r) => {
        const x = r.pick(['a', 'x', 'p', 'y']), c = r.int(2, 6), d = r.int(2, 6), p = r.int(2, 5), q = r.int(3, 5), g = m(c * d, x, p * q), R = m(c * d, x, p + q);
        return { q: `Simplify ${m(c, x, p)} × ${m(d, x, q)}`, lines: [...r.shuffle([`${c} × ${d} = ${c * d}`, [`${F.pow(x, p)} × ${F.pow(x, q)} = ${F.pow(x, p * q)}`]]), `Answer: ${g}`], got: g, a: R,
          why: `When you multiply powers of the same letter, add the indices: ${p} + ${q} = ${p + q}.`, fix: [`${F.pow(x, p)} × ${F.pow(x, q)} = ${F.pow(x, p + q)}`, `Answer: ${R}`] };
      },
      'added-the-numbers': (r) => {
        const x = r.pick(['a', 'x', 'p', 'y']), c = r.int(2, 6), d = r.int(2, 6), p = r.int(2, 5), q = r.int(2, 5), g = m(c + d, x, p + q), R = m(c * d, x, p + q); if (c * d === c + d) return null;
        return { q: `Simplify ${m(c, x, p)} × ${m(d, x, q)}`, lines: [...r.shuffle([`Add the indices: ${p} + ${q} = ${p + q}`, [`Add the numbers in front: ${c} + ${d} = ${c + d}`]]), `Answer: ${g}`], got: g, a: R,
          why: 'Only the indices are added. The numbers in front are multiplied.', fix: [`Multiply the numbers in front: ${c} × ${d} = ${c * d}`, `Answer: ${R}`] };
      },
      'forgot-the-hidden-1': (r) => {
        const [u, v] = r.pick(LET), c = r.int(2, 6), d = r.int(2, 6), p = r.int(2, 5), q = r.int(2, 5), s = r.int(2, 4), g = m(c * d, u, p + s, v, q), R = m(c * d, u, p + s, v, q + 1);
        return { q: `Simplify ${m(c, u, p, v, 1)} × ${m(d, u, s, v, q)}`, lines: [`${c} × ${d} = ${c * d}`, ...r.shuffle([`${F.pow(u, p)} × ${F.pow(u, s)} = ${F.pow(u, p + s)}`, [`${v} × ${F.pow(v, q)} = ${F.pow(v, q)}`]]), `Answer: ${g}`], got: g, a: R,
          why: `A letter with no index has index 1, so add 1 and ${q}.`, fix: [`${v} × ${F.pow(v, q)} = ${F.pow(v, q + 1)}`, `Answer: ${R}`] };
      },
      'divided-the-indices': (r) => {
        const x = r.pick(['a', 'x', 'p', 'y']), d = r.int(2, 6), k = r.int(2, 8), [p, q] = r.pick(DIVS), g = m(k, x, p / q), R = m(k, x, p - q);
        return { q: `Simplify ${m(d * k, x, p)} ÷ ${m(d, x, q)}`, lines: [...r.shuffle([`${d * k} ÷ ${d} = ${k}`, [`${F.pow(x, p)} ÷ ${F.pow(x, q)} = ${F.pow(x, p / q)}`]]), `Answer: ${g}`], got: g, a: R,
          why: `When you divide powers of the same letter, subtract the indices: ${p} − ${q} = ${p - q}.`, fix: [`${F.pow(x, p)} ÷ ${F.pow(x, q)} = ${F.pow(x, p - q)}`, `Answer: ${R}`] };
      },
      'subtracted-the-numbers': (r) => {
        const [u, v] = r.pick(LET), d = r.int(2, 6), k = r.int(3, 8), p = r.int(4, 9), q = r.int(2, p - 1), s = r.int(2, 6), g = m(d * k - d, u, p - q, v, s - 1), R = m(k, u, p - q, v, s - 1); if (d * k - d === k) return null;
        return { q: `Simplify {${m(d * k, u, p, v, s)}|${m(d, u, q, v, 1)}}`, lines: [...r.shuffle([[`Subtract the numbers in front: ${d * k} − ${d} = ${d * k - d}`], `${F.pow(u, p)} ÷ ${F.pow(u, q)} = ${F.pow(u, p - q)}`, `${F.pow(v, s)} ÷ ${v} = ${F.pow(v, s - 1)}`]), `Answer: ${g}`], got: g, a: R,
          why: 'Only the indices are subtracted. The numbers in front are divided.', fix: [`Divide the numbers in front: ${d * k} ÷ ${d} = ${k}`, `Answer: ${R}`] };
      },
    },
  });

  /* ---------- 7.12.03 Expanding and simplifying brackets ---------- */
  const X = (a, c) => ex([[a, 'x'], [c, '']]);
  /** k(ax + c) as text */
  const br = (k, a, c) => `${n(k)}(${X(a, c)})`;
  play('7.12.03', {
    quick: {
      'negative-in-front': (r) => {
        const k = r.int(2, 9), c = r.int(2, 9), a = r.pick([1, 1, 2, 3]);
        return { q: `Expand ${br(-k, a, -c)}`, a: X(-k * a, k * c),
          x: [['wrong-last-sign', X(-k * a, -k * c), `−${k} × −${c} is positive, because a negative times a negative is a positive.`], ['only-first-term', X(-k * a, -c), `−${k} must multiply both terms, so multiply −${c} by −${k} too.`]],
          why: `−${k} × ${T(a, 'x')} = ${T(-k * a, 'x')} and −${k} × −${c} = ${k * c}.` };
      },
      'add-two-brackets': (r) => {
        const k = r.int(2, 6), a = r.int(2, 4), c = r.int(1, 7), q = r.int(2, 6), d = r.int(1, 7), A = k * a + q;
        return { q: `Expand and simplify ${br(k, a, c)} + ${br(q, 1, d)}`, a: X(A, k * c + q * d),
          x: [['only-first-term', X(A, c + d), `Multiply the numbers in the brackets too: ${k} × ${c} and ${q} × ${d}.`], ['joined-unlike-terms', `${A + k * c + q * d}x`, `${A}x and ${k * c + q * d} are not like terms, so they stay apart.`]],
          why: `${k * a}x + ${k * c} + ${q}x + ${q * d} = ${X(A, k * c + q * d)}.` };
      },
      'take-away-minus': (r) => {
        const p = r.int(2, 6), a = r.int(2, 4), c = r.int(1, 7), s = r.int(2, 5), t = r.int(1, 6), A = p * a - s; if (A < 1 || p * c === s * t) return null;
        return { q: `Expand and simplify ${br(p, a, c)} − ${br(s, 1, -t)}`, a: X(A, p * c + s * t),
          x: [['wrong-last-sign', X(A, p * c - s * t), `−${s} × −${t} is positive ${s * t}, so add it.`], ['added-the-x-terms', X(p * a + s, p * c + s * t), `The second bracket is taken away, so work out ${p * a}x − ${s}x.`]],
          why: `${p * a}x + ${p * c} − ${s}x + ${s * t} = ${X(A, p * c + s * t)}.` };
      },
      'take-away-plus': (r) => {
        const p = r.int(2, 6), a = r.int(2, 4), c = r.int(1, 6), s = r.int(2, 6), t = r.int(1, 6), A = p * a - s; if (A < 1 || p * c === s * t) return null;
        return { q: `Expand and simplify ${br(p, a, -c)} − ${br(s, 1, t)}`, a: X(A, -p * c - s * t),
          x: [['only-first-sign-changed', X(A, -p * c + s * t), `The minus changes both signs in the second bracket: −${s} × ${t} = −${s * t}.`], ['two-minuses-make-plus', X(A, p * c + s * t), `Start at −${p * c} and take away ${s * t} more. The answer is still negative.`]],
          why: `${p * a}x − ${p * c} − ${s}x − ${s * t} = ${X(A, -p * c - s * t)}.` };
      },
      'minus-with-no-number': (r) => {
        const a = r.int(4, 12), q = r.int(2, a - 1), c = r.int(1, 9);
        return { q: `Expand and simplify ${a}x − (${X(q, -c)})`, a: X(a - q, c),
          x: [['only-first-sign-changed', X(a - q, -c), `The minus in front changes both signs in the bracket. Taking away −${c} is the same as adding ${c}.`], ['added-the-x-terms', X(a + q, c), `${q}x is being taken away, so work out ${a}x − ${q}x.`]],
          why: `${a}x − ${q}x + ${c} = ${X(a - q, c)}.` };
      },
      'letters-cancel': (r) => {
        const p = r.int(2, 6), q = r.not(2, 6, [p]), c = r.int(1, 7), d = r.int(1, 7); if (p * c === q * d) return null;
        return { q: `${br(p, q, c)} − ${br(q, p, -d)} simplifies to a number.\nWhat is the number?`, a: n(p * c + q * d),
          x: [['wrong-last-sign', n(p * c - q * d), `−${q} × −${d} is positive ${q * d}, so add it.`], ['only-first-term', n(c + d), `Multiply the numbers in the brackets too: ${p} × ${c} and −${q} × −${d}.`]],
          why: `${p * q}x − ${p * q}x = 0, so only ${p * c} + ${q * d} = ${p * c + q * d} is left.` };
      },
    },
    spot: {
      'wrong-last-sign': (r) => {
        const p = r.int(2, 6), a = r.int(2, 4), c = r.int(1, 7), s = r.int(2, 5), t = r.int(1, 6), A = p * a - s; if (A < 2 || p * c === s * t) return null; const g = X(A, p * c - s * t), R = X(A, p * c + s * t);
        return { q: `Expand and simplify ${br(p, a, c)} − ${br(s, 1, -t)}`, lines: [...r.shuffle([`${br(p, a, c)} = ${X(p * a, p * c)}`, [`${br(-s, 1, -t)} = ${X(-s, -s * t)}`]]), `Collect like terms: ${g}`], got: g, a: R,
          why: `−${s} × −${t} is a negative times a negative, so it is positive ${s * t}.`, fix: [`${br(-s, 1, -t)} = ${X(-s, s * t)}`, `Collect like terms: ${R}`] };
      },
      'only-first-term': (r) => {
        const p = r.int(2, 6), a = r.int(2, 4), c = r.int(1, 7), s = r.int(2, 5), t = r.int(1, 6), g = X(p * a + s, c + s * t), R = X(p * a + s, p * c + s * t);
        return { q: `Expand and simplify ${br(p, a, c)} + ${br(s, 1, t)}`, lines: [...r.shuffle([[`${br(p, a, c)} = ${X(p * a, c)}`], `${br(s, 1, t)} = ${X(s, s * t)}`]), `Collect like terms: ${g}`], got: g, a: R,
          why: `The ${p} must multiply both terms in the bracket: ${p} × ${c} = ${p * c}.`, fix: [`${br(p, a, c)} = ${X(p * a, p * c)}`, `Collect like terms: ${R}`] };
      },
      'two-minuses-make-plus': (r) => {
        const p = r.int(2, 6), a = r.int(2, 4), c = r.int(1, 6), s = r.int(2, 6), t = r.int(1, 6), A = p * a - s, k = p * c, l = s * t; if (A < 2) return null; const g = X(A, k + l), R = X(A, -k - l);
        return { q: `Expand and simplify ${br(p, a, -c)} − ${br(s, 1, t)}`, lines: [`${X(p * a, -k)} − ${s}x − ${l}`, ...r.shuffle([`${p * a}x − ${s}x = ${A}x`, [`−${k} − ${l} = ${k + l}`]]), `Answer: ${g}`], got: g, a: R,
          why: `Start at −${k} and take away ${l} more. You go further below zero. Two negatives only make a positive when you multiply or divide.`, fix: [`−${k} − ${l} = −${k + l}`, `Answer: ${R}`] };
      },
      'lost-the-letter': (r) => {
        const p = r.int(2, 6), a = r.int(2, 4), c = r.int(1, 7), s = r.int(2, 5), t = r.int(1, 6), A = p * a - s, k = p * c + s * t; if (A < 2) return null; const R = X(A, k);
        return { q: `Expand and simplify ${br(p, a, c)} − ${br(s, 1, -t)}`, lines: [`${X(p * a, p * c)} − ${s}x + ${s * t}`, [`${p * a}x − ${s}x = ${A}`], `${p * c} + ${s * t} = ${k}`, `${A} + ${k} = ${A + k}`], got: n(A + k), a: R,
          why: `${p * a} lots of x take away ${s} lots of x leaves ${A} lots of x. The x does not go away.`, fix: [`${p * a}x − ${s}x = ${A}x`, `Answer: ${R}`] };
      },
      'only-first-sign-changed': (r) => {
        const a = r.int(5, 12), q = r.int(2, a - 2), c = r.int(2, 9), d = r.not(1, 9, [c]), g = X(a - q, d - c), R = X(a - q, d + c);
        return { q: `Expand and simplify ${a}x + ${d} − (${X(q, -c)})`, lines: [maybe(r, 'Take the second bracket away'), [`−(${X(q, -c)}) = ${X(-q, -c)}`], `${a}x + ${d} − ${q}x − ${c}`, `Answer: ${g}`], got: g, a: R,
          why: `The minus changes the sign of both terms in the bracket. Taking away −${c} is the same as adding ${c}.`, fix: [`−(${X(q, -c)}) = ${X(-q, c)}`, `Answer: ${R}`] };
      },
    },
  });

  /* ---------- 7.12.04 Factorising fully ---------- */
  const cop = (r, lo, hi) => find(() => { const a = r.int(lo, hi), c = r.int(lo, hi); return F.gcd(a, c) === 1 && a !== c && [a, c]; });
  play('7.12.04', {
    quick: {
      'take-out-the-letter': (r) => {
        const x = r.pick(['x', 'a', 'y', 'p']), [c, d] = cop(r, 2, 9);
        return { q: `Factorise ${c}${x}^2 + ${d}${x}`, a: `${x}(${c}${x} + ${d})`,
          x: [['second-term-not-divided', `${x}(${c}${x} + ${d}${x})`, `${d}${x} ÷ ${x} = ${d}, so there is no ${x} in the second term of the bracket.`], ['took-out-too-much', `${x}^2(${c} + ${d}${x})`, `${d}${x} does not have ${x}^2 in it, so you cannot take out ${x}^2.`]],
          why: `Both terms have an ${x} in them. ${c}${x}^2 ÷ ${x} = ${c}${x} and ${d}${x} ÷ ${x} = ${d}.`.replace(/an ([yp])/, 'a $1') };
      },
      'factorise-fully': (r) => {
        const x = r.pick(['x', 'a', 'y', 'p']), h = r.int(2, 7), [a, c] = cop(r, 1, 7);
        return { q: `Factorise **fully** ${h * a}${x}^2 − ${h * c}${x}`, form: true, a: `${h}${x}(${T(a, x)} − ${c})`,
          x: [['left-the-number', `${x}(${h * a}${x} − ${h * c})`, `This is equal, but ${h * a} and ${h * c} still have a common factor of ${h}. It is not fully factorised.`], ['left-the-letter', `${h}(${T(a, x)}^2 − ${T(c, x)})`, `This is equal, but both terms in the bracket still have ${x} in them. It is not fully factorised.`]],
          why: `The HCF of ${h * a}${x}^2 and ${h * c}${x} is ${h}${x}, so ${h}${x} goes outside the bracket.` };
      },
      'find-the-hcf': (r) => {
        const [u, v] = r.pick(LET), h = r.int(2, 8), [a, c] = cop(r, 2, 6);
        return { q: `What is the highest common factor (HCF) of ${m(h * a, u, 2, v, 1)} and ${m(h * c, u, 1, v, 2)}?`, a: `${h}${u}${v}`,
          x: [['used-the-highest-powers', `${h}${u}^2${v}^2`, `${m(h * a, u, 2, v, 1)} has only one ${v} in it, so ${v}^2 is not a factor of it.`], ['found-the-lcm-number', `${h * a * c}${u}${v}`, `${h * a * c} is the lowest common multiple of ${h * a} and ${h * c}. The factor must divide into both numbers.`]],
          why: `The HCF of ${h * a} and ${h * c} is ${h}. Both terms have at least one ${u} and one ${v}.` };
      },
      'two-letters': (r) => {
        const [u, v] = r.pick(LET), h = r.int(2, 7), [a, c] = cop(r, 1, 6);
        return { q: `Factorise **fully** ${m(h * a, u, 2, v, 1)} + ${m(h * c, u, 1, v, 2)}`, form: true, a: `${h}${u}${v}(${T(a, u)} + ${T(c, v)})`,
          x: [['numbers-not-divided', `${h}${u}${v}(${h * a}${u} + ${h * c}${v})`, `Divide the numbers by ${h} as well: ${h * a} ÷ ${h} = ${a} and ${h * c} ÷ ${h} = ${c}.`], ['left-the-number', `${u}${v}(${h * a}${u} + ${h * c}${v})`, `This is equal, but ${h * a} and ${h * c} still have a common factor of ${h}. It is not fully factorised.`]],
          why: `The HCF is ${h}${u}${v}. Dividing each term by it gives ${T(a, u)} and ${T(c, v)}.` };
      },
      'leave-a-1-behind': (r) => {
        const x = r.pick(['x', 'a', 'y', 'p']), k = r.int(2, 7), q = r.int(2, 6), p = r.pick([1, 2]), o = m(k, x, p), s = r.pick(['+', '−']);
        return { q: `Factorise **fully** ${m(k * q, x, p + 1)} ${s} ${o}`, a: `${o}(${q}${x} ${s} 1)`,
          x: [['left-nothing-behind', `${o}(${q}${x})`, `${o} ÷ ${o} = 1, not 0. The bracket still needs a second term.`], ['left-the-letter-behind', `${o}(${q}${x} ${s} ${x})`, `${o} ÷ ${o} = 1, not ${x}.`]],
          why: `The HCF is ${o}. ${m(k * q, x, p + 1)} ÷ ${o} = ${q}${x} and ${o} ÷ ${o} = 1.` };
      },
      'three-terms': (r) => {
        const h = r.int(2, 6), a = r.int(2, 5), q = r.int(2, 7), c = r.int(2, 7); if (F.gcd(F.gcd(a, q), c) !== 1 || whole(Math.sqrt(q * q + 4 * a * c))) return null;
        return { q: `Factorise **fully** ${h * a}x^3 + ${h * q}x^2 − ${h * c}x`, a: `${h}x(${a}x^2 + ${q}x − ${c})`,
          x: [['last-term-not-divided', `${h}x(${a}x^2 + ${q}x − ${c}x)`, `${h * c}x ÷ ${h}x = ${c}, so the last term has no x.`], ['changed-the-sign', `${h}x(${a}x^2 + ${q}x + ${c})`, `The last term is −${h * c}x, so the sign in the bracket is minus.`]],
          why: `The HCF is ${h}x. Dividing each term by ${h}x gives ${a}x^2, ${q}x and −${c}.` };
      },
    },
    spot: {
      'left-nothing-behind': (r) => {
        const x = r.pick(['x', 'a', 'y', 'p']), k = r.int(2, 7), q = r.int(2, 6), s = r.pick(['+', '−']), o = `${k}${x}`;
        return { q: `Factorise fully ${k * q}${x}^2 ${s} ${o}`, lines: [`The HCF is ${o}`, ...r.shuffle([`${k * q}${x}^2 ÷ ${o} = ${q}${x}`, [`${o} ÷ ${o} = 0`]]), `Answer: ${o}(${q}${x})`], got: `${o}(${q}${x})`, a: `${o}(${q}${x} ${s} 1)`,
          why: `Any term divided by itself is 1, not 0. If you expand ${o}(${q}${x}), you only get ${k * q}${x}^2.`, fix: [`${o} ÷ ${o} = 1`, `Answer: ${o}(${q}${x} ${s} 1)`] };
      },
      'hcf-too-small': (r) => {
        const x = r.pick(['x', 'a', 'y', 'p']), [h, g] = r.pick([[4, 2], [6, 2], [6, 3], [8, 2], [8, 4], [9, 3], [10, 5], [10, 2], [12, 6], [12, 4]]), k = h / g, [a, c] = cop(r, 2, 5), w = `${g}${x}(${k * a}${x} − ${k * c})`, R = `${h}${x}(${a}${x} − ${c})`;
        return { q: `Factorise **fully** ${h * a}${x}^2 − ${h * c}${x}`, form: true, lines: [...r.shuffle([[`The HCF of ${h * a} and ${h * c} is ${g}`], `Both terms have the letter ${x}`]), `So take out ${g}${x}`, `Answer: ${w}`], got: w, a: R,
          why: `${g} is a common factor, but not the highest one. ${k * a} and ${k * c} in the bracket still have a common factor of ${k}.`, fix: [`The HCF of ${h * a} and ${h * c} is ${h}`, `Answer: ${R}`] };
      },
      'took-out-too-much': (r) => {
        const x = r.pick(['x', 'a', 'y', 'p']), h = r.int(2, 6), [a, c] = cop(r, 2, 6), w = `${h}${x}^3(${a} + ${c})`, R = `${h}${x}^2(${a}${x} + ${c})`;
        return { q: `Factorise fully ${h * a}${x}^3 + ${h * c}${x}^2`, lines: [...r.shuffle([`The HCF of ${h * a} and ${h * c} is ${h}`, [`The HCF of ${x}^3 and ${x}^2 is ${x}^3`]]), `So take out ${h}${x}^3`, `Answer: ${w}`], got: w, a: R,
          why: `${x}^2 is ${x} × ${x}, so ${x}^3 is not a factor of it. Choose the lower power.`, fix: [`The HCF of ${x}^3 and ${x}^2 is ${x}^2`, `Answer: ${R}`] };
      },
      'second-term-not-divided': (r) => {
        const x = r.pick(['x', 'a', 'y', 'p']), h = r.int(2, 7), [a, c] = cop(r, 2, 7), w = `${h}${x}(${a}${x} + ${c}${x})`, R = `${h}${x}(${a}${x} + ${c})`;
        return { q: `Factorise fully ${h * a}${x}^2 + ${h * c}${x}`, lines: [maybe(r, `The HCF is ${h}${x}`), ...r.shuffle([`${h * a}${x}^2 ÷ ${h}${x} = ${a}${x}`, [`${h * c}${x} ÷ ${h}${x} = ${c}${x}`]]), `Answer: ${w}`], got: w, a: R,
          why: `${x} ÷ ${x} = 1, so the ${x} cancels. ${h}${x} × ${c} makes ${h * c}${x}.`, fix: [`${h * c}${x} ÷ ${h}${x} = ${c}`, `Answer: ${R}`] };
      },
      'subtracted-the-hcf': (r) => {
        const [u, v] = r.pick(LET), h = r.int(2, 6), [a, c] = cop(r, 2, 6), o = `${h}${u}${v}`, w = `${o}(${a}${u} + ${h * c - h}${v})`, R = `${o}(${a}${u} + ${c}${v})`; if (h * c - h === c) return null;
        return { q: `Factorise fully ${m(h * a, u, 2, v, 1)} + ${m(h * c, u, 1, v, 2)}`, lines: [maybe(r, `The HCF is ${o}`), ...r.shuffle([`${m(h * a, u, 2, v, 1)} ÷ ${o} = ${a}${u}`, [`${m(h * c, u, 1, v, 2)} ÷ ${o} = ${h * c - h}${v}`]]), `Answer: ${w}`], got: w, a: R,
          why: `${h * c} − ${h} was worked out instead of ${h * c} ÷ ${h}. Each term must be divided by the HCF.`, fix: [`${m(h * c, u, 1, v, 2)} ÷ ${o} = ${c}${v}`, `Answer: ${R}`] };
      },
    },
  });

  /* ---------- 7.12.05 Substituting into expressions and formulae ---------- */
  play('7.12.05', {
    quick: {
      'square-take-away': (r) => {
        const x = r.int(2, 9), k = r.int(2, 8); if (x === k) return null;
        return { q: `What is the value of x^2 − ${k}x when x = −${x}?`, a: n(x * x + k * x),
          x: [['made-the-square-negative', n(-x * x + k * x), `(−${x})^2 means −${x} × −${x}, which is positive ${x * x}.`], ['lost-the-second-minus', n(x * x - k * x), `${k} × (−${x}) = −${k * x}, and taking away −${k * x} means adding ${k * x}.`]],
          why: `(−${x})^2 − ${k} × (−${x}) = ${x * x} + ${k * x} = ${x * x + k * x}.` };
      },
      'formula-with-negative': (r) => {
        const u = r.int(2, 12), a = r.int(2, 6), t = r.int(2, 6); if (u === a) return null;
        return { q: `v = u + at\nWhat is v when u = ${u}, a = −${a} and t = ${t}?`, a: n(u - a * t),
          x: [['ignored-the-negative', n(u + a * t), `−${a} × ${t} = −${a * t}, not ${a * t}.`], ['added-first', n((u - a) * t), `Multiply before you add. Work out −${a} × ${t} first.`]],
          why: `−${a} × ${t} = −${a * t}, and ${u} − ${a * t} = ${n(u - a * t)}.` };
      },
      'power-before-times': (r) => {
        const c = r.int(2, 6), p = r.int(2, 7), x = r.pick(['p', 'x', 'n', 'y']);
        return { q: `What is the value of ${c}${x}^2 when ${x} = −${p}?`, a: n(c * p * p),
          x: [['multiplied-first', n(c * c * p * p), `This is (−${c * p})^2. Only ${x} is squared, so work out (−${p})^2 before you multiply by ${c}.`], ['made-the-square-negative', n(-c * p * p), `(−${p})^2 means −${p} × −${p}, which is positive ${p * p}.`]],
          why: `(−${p})^2 = ${p * p}, and ${c} × ${p * p} = ${c * p * p}.` };
      },
      'take-away-a-negative': (r) => {
        const c = r.int(2, 4), a = r.int(2, 5), d = r.int(2, 6), e = r.int(2, 6), A = c * a * a, B = d * e; if (A === B) return null;
        return { q: `What is the value of ${c}m^2 − ${d}n when m = ${a} and n = −${e}?`, a: n(A + B),
          x: [['lost-the-second-minus', n(A - B), `${d} × (−${e}) = −${B}. Taking away −${B} means adding ${B}.`], ['multiplied-first', n(c * c * a * a + B), `This squares ${c * a}. Only m is squared, so work out ${a}^2 before you multiply by ${c}.`]],
          why: `${c} × ${a * a} − (−${B}) = ${A} + ${B} = ${A + B}.` };
      },
      'square-of-a-bracket': (r) => {
        const a = r.int(2, 7), c = r.int(a + 1, 10), s = (a - c) ** 2, p = a * c;
        return { q: `What is the value of (a + b)^2 − ab when a = ${a} and b = −${c}?`, a: n(s + p),
          x: [['squared-separately', n(a * a + c * c + p), `Work out the bracket first: ${a} + (−${c}) = −${c - a}. Then square the answer.`], ['lost-the-second-minus', n(s - p), `ab = −${p}, and taking away −${p} means adding ${p}.`]],
          why: `(−${c - a})^2 − (−${p}) = ${s} + ${p} = ${s + p}.` };
      },
      'celsius-to-fahrenheit': (r) => {
        const k = r.int(1, 9), C = 5 * k;
        return { q: `F = {9C|5} + 32\nWhat is F when C = −${C}?`, a: n(32 - 9 * k),
          x: [['ignored-the-negative', n(32 + 9 * k), `9 × (−${C}) is negative, so {9C|5} = −${9 * k}.`], ['took-32-away', n(-9 * k - 32), `The formula adds 32: −${9 * k} + 32.`]],
          why: `9 × (−${C}) ÷ 5 = −${9 * k}, and −${9 * k} + 32 = ${n(32 - 9 * k)}.` };
      },
      'find-another-letter': (r) => {
        const t = r.int(2, 6), a = r.int(2, 9), u = t * r.int(1, 5), v = u + a * t;
        return { q: `v = u + at\nWhat is a when v = ${v}, u = ${u} and t = ${t}?`, a: n(a),
          x: [['forgot-to-divide', n(a * t), `${a * t} is ${t} × a. Divide by ${t} to find a.`], ['added-instead', n((v + u) / t), `${u} is added to at, so take ${u} away from both sides.`]],
          why: `${v} = ${u} + ${t}a, so ${t}a = ${a * t} and a = ${a}.` };
      },
    },
    spot: {
      'made-the-square-negative': (r) => {
        const x = r.int(2, 9), k = r.int(2, 8), g = -x * x + k * x, R = x * x + k * x; if (x === k) return null;
        return { q: `Find the value of x^2 − ${k}x when x = −${x}.`, lines: [...r.shuffle([[`(−${x})^2 = −${x * x}`], `${k} × (−${x}) = −${k * x}`]), `−${x * x} − (−${k * x}) = ${n(g)}`], got: n(g), a: n(R),
          why: `(−${x})^2 means −${x} × −${x}. A negative times a negative is positive.`, fix: [`(−${x})^2 = ${x * x}`, `${x * x} − (−${k * x}) = ${R}`] };
      },
      'multiplied-first': (r) => {
        const c = r.int(2, 5), p = r.int(2, 6), x = r.pick(['p', 'x', 'n', 'y']);
        return { q: `Find the value of ${c}${x}^2 when ${x} = −${p}.`, lines: [maybe(r, `${c}${x}^2 = ${c} × (−${p})^2`), [`${c} × (−${p})^2 = (−${c * p})^2`], `(−${c * p})^2 = ${c * c * p * p}`], got: n(c * c * p * p), a: n(c * p * p),
          why: `Powers come before multiplying. Only −${p} is squared, not the ${c}.`, fix: [`(−${p})^2 = ${p * p}`, `${c} × ${p * p} = ${c * p * p}`] };
      },
      'take-away-a-negative': (r) => {
        const c = r.int(2, 4), a = r.int(2, 5), d = r.int(2, 6), e = r.int(2, 6), A = c * a * a, B = d * e; if (A === B) return null;
        return { q: `Find the value of ${c}m^2 − ${d}n when m = −${a} and n = −${e}.`, lines: [...r.shuffle([`${c} × (−${a})^2 = ${A}`, `${d} × (−${e}) = −${B}`]), [`${A} − (−${B}) = ${n(A - B)}`]], got: n(A - B), a: n(A + B),
          why: 'Taking away a negative number is the same as adding.', fix: [`${A} − (−${B}) = ${A} + ${B}`, `= ${A + B}`] };
      },
      'added-first': (r) => {
        const u = r.int(3, 12), a = r.int(2, 6), t = r.int(2, 6); if (u === a) return null;
        return { q: `v = u + at. Find v when u = ${u}, a = −${a} and t = ${t}.`, lines: [maybe(r, `v = ${u} + (−${a}) × ${t}`), [`v = (${u} + (−${a})) × ${t}`], `v = ${n(u - a)} × ${t}`, `v = ${n((u - a) * t)}`], got: n((u - a) * t), a: n(u - a * t),
          why: 'Multiplying comes before adding. Work out a × t first.', fix: [`(−${a}) × ${t} = −${a * t}`, `v = ${u} − ${a * t} = ${n(u - a * t)}`] };
      },
      'squared-separately': (r) => {
        const a = r.int(2, 8), c = r.not(2, 10, [a]);
        return { q: `Find the value of (a + b)^2 when a = ${a} and b = −${c}.`, lines: [[`(${a} + (−${c}))^2 = ${a}^2 + (−${c})^2`], maybe(r, `${a}^2 = ${a * a} and (−${c})^2 = ${c * c}`), `${a * a} + ${c * c} = ${a * a + c * c}`], got: n(a * a + c * c), a: n((a - c) ** 2),
          why: 'Work out the bracket first, then square the answer.', fix: [`${a} + (−${c}) = ${n(a - c)}`, `${b(a - c)}^2 = ${(a - c) ** 2}`] };
      },
      'ignored-the-negative': (r) => {
        const k = r.int(1, 9), C = 5 * k;
        return { q: `F = {9C|5} + 32. Find F when C = −${C}.`, lines: [[`9 × (−${C}) = ${9 * C}`], `${9 * C} ÷ 5 = ${9 * k}`, `F = ${9 * k} + 32 = ${9 * k + 32}`], got: n(9 * k + 32), a: n(32 - 9 * k),
          why: 'A positive number times a negative number is negative.', fix: [`9 × (−${C}) = −${9 * C}`, `−${9 * C} ÷ 5 = −${9 * k}`, `F = −${9 * k} + 32 = ${n(32 - 9 * k)}`] };
      },
    },
  });

  /* ---------- 7.12.06 Solving linear equations ---------- */
  const EQ = (v) => `x = ${n(v)}`;
  const twoSides = (r) => find(() => { const x = r.int(2, 9), a = r.int(4, 9), c = r.int(2, a - 2), e = r.int(1, 12), d = (a - c) * x - e; return d > 0 && { x, a, c, e, d }; });
  const frac1 = (r) => find(() => { const k = r.int(3, 6), a = r.int(1, k - 1), x = r.int(3, 12), c = r.int(1, x - 1), e = k * (x - c) - a * x; return e > 0 && e < 25 && whole((e + c) / (k - a)) && c !== k * c && { k, a, x, c, e, w: (e + c) / (k - a) }; });
  play('7.12.06', {
    quick: {
      'one-bracket': (r) => {
        const k = r.int(2, 7), d = r.int(2, 9), x = r.int(1, 9); if (x === d) return null;
        return { q: `Solve ${k}(x + ${d}) = ${k * (x + d)}`, a: EQ(x),
          x: [['stopped-too-soon', EQ(x + d), `This is the value of x + ${d}. Now take away ${d}.`], ['added-instead', EQ(x + 2 * d), `${d} was added. To undo + ${d}, take ${d} away from both sides.`]],
          why: `Divide by ${k}: x + ${d} = ${x + d}. Then take away ${d}: x = ${x}.` };
      },
      'x-on-both-sides': (r) => {
        const E = find(() => { const v = twoSides(r); return whole((v.d + v.e) / (v.a + v.c)) || whole((v.d - v.e) / (v.a - v.c)) ? v : null; }); if (!E) return null; const { x, a, c, e, d } = E, w1 = (d + e) / (a + c), w2 = (d - e) / (a - c), all = (a - c) * x, x2 = [];
        if (whole(w1)) x2.push(['added-the-x-terms', EQ(w1), `${a}x and ${c}x were added. Take ${c}x away from both sides instead.`]); if (whole(w2) && x2.length < 2) x2.push(['took-the-number-away', EQ(w2), `${e} was taken away. To undo − ${e}, add ${e} to both sides.`]); if (x2.length < 2) x2.push(['forgot-to-divide', EQ(all), `${all} is the value of ${a - c}x. Divide by ${a - c} to find x.`]);
        return { q: `Solve ${a}x − ${e} = ${c}x + ${d}`, a: EQ(x), x: x2, why: `Take away ${c}x and add ${e}: ${a - c}x = ${all}, so x = ${x}.` };
      },
      'clear-the-fraction': (r) => {
        const k = r.int(3, 7), a = r.int(2, k - 1), e = r.int(1, 9), c = r.int(2, 9);
        return { q: `{${a}x + ${e}|${k}} = x − ${c}\nMultiply both sides by ${k}. What do you get?`, a: `${a}x + ${e} = ${k}x − ${k * c}`,
          x: [['only-first-term', `${a}x + ${e} = ${k}x − ${c}`, `Every term on the right must be multiplied by ${k}, so the ${c} as well.`], ['multiplied-the-top-too', `${k * a}x + ${k * e} = ${k}x − ${k * c}`, `Multiplying by ${k} cancels the ÷ ${k} on the left. It leaves ${a}x + ${e}.`]],
          why: `On the left, ÷ ${k} and × ${k} cancel. On the right, ${k}(x − ${c}) = ${k}x − ${k * c}.` };
      },
      'take-away-x': (r) => {
        const c = r.int(2, 6), x = r.int(2, 9), d = r.int(1, 12), a = c * x + d;
        return { q: `Solve ${a} − ${c}x = ${d}`, a: EQ(x),
          x: [['lost-a-minus', EQ(-x), `−${c}x = −${c * x}. A negative divided by a negative is positive.`], ['forgot-to-divide', EQ(c * x), `${c * x} is the value of ${c}x. Divide by ${c} to find x.`]],
          why: `Add ${c}x to both sides: ${a} = ${d} + ${c}x. So ${c}x = ${c * x} and x = ${x}.` };
      },
      'two-brackets': (r) => {
        const p = r.int(4, 8), q = r.int(2, p - 2), x = r.int(2, 9), a = r.int(1, 6), c = r.int(1, 6), k = p - q, w = x + (2 * q * c) / k; if (!whole(w) || w === k * x) return null; const R = k * x + p * a + q * c;
        return { q: `Solve ${p}(x + ${a}) − ${q}(x − ${c}) = ${R}`, a: EQ(x),
          x: [['wrong-last-sign', EQ(w), `−${q} × −${c} is positive ${q * c}, so the left side is ${k}x + ${p * a + q * c}.`], ['forgot-to-divide', EQ(k * x), `${k * x} is the value of ${k}x. Divide by ${k} to find x.`]],
          why: `${p}x + ${p * a} − ${q}x + ${q * c} = ${R}. So ${k}x + ${p * a + q * c} = ${R}, ${k}x = ${k * x} and x = ${x}.` };
      },
      'which-equation': (r) => {
        const x = r.int(2, 9), k = r.int(2, 6), c = r.int(2, 8), a = r.int(2, 7), e = r.int(1, 9), k2 = r.int(2, 6), c2 = r.int(2, 8), ty = r.chance(0.5), ok = ty ? `${k}(x + ${c}) = ${k * (x + c)}` : `${k}x + ${c} = ${k * x + c}`;
        return { q: `Which equation has the solution x = ${x}?`, a: ok,
          x: [['only-first-term', `${k2}(x + ${c2}) = ${k2 * x + c2}`, `Put x = ${x} in: ${x} + ${c2} = ${x + c2}, and ${k2} × ${x + c2} = ${k2 * (x + c2)}, not ${k2 * x + c2}.`], ['wrong-sign', `${a}x − ${e} = ${a * x + e}`, `Put x = ${x} in: ${a} × ${x} − ${e} = ${n(a * x - e)}, not ${a * x + e}.`]],
          why: ty ? `${x} + ${c} = ${x + c}, and ${k} × ${x + c} = ${k * (x + c)}.` : `${k} × ${x} + ${c} = ${k * x} + ${c} = ${k * x + c}.` };
      },
    },
    spot: {
      'added-the-x-terms': (r) => {
        const E = find(() => { const v = twoSides(r); return whole((v.d + v.e) / (v.a + v.c)) ? v : null; }); if (!E) return null; const { x, a, c, e, d } = E, w = (d + e) / (a + c), s = r.chance(0.5);
        return { q: `Solve ${a}x − ${e} = ${c}x + ${d}`, lines: [...(s ? [`Add ${e} to both sides: ${a}x = ${c}x + ${d + e}`, [`Collect the x terms: ${a + c}x = ${d + e}`]] : [[`Collect the x terms: ${a + c}x − ${e} = ${d}`], `Add ${e} to both sides: ${a + c}x = ${d + e}`]), EQ(w)], got: EQ(w), a: EQ(x),
          why: `To move ${c}x from the right side, take ${c}x away from both sides.`, fix: [s ? `${a - c}x = ${d + e}` : `${a - c}x − ${e} = ${d}`, `${a - c}x = ${d + e}`, EQ(x)].filter((l, i, L) => L.indexOf(l) === i) };
      },
      'only-first-term': (r) => {
        const E = find(() => { const k = r.int(2, 6), x = r.int(1, 9), d = r.int(2, 12), w = (k * (x + d) - d) / k; return whole(w) && { k, x, d, w }; }); if (!E) return null; const { k, x, d, w } = E, R = k * (x + d);
        return { q: `Solve ${k}(x + ${d}) = ${R}`, lines: [maybe(r, 'Expand the bracket first'), [`${k}x + ${d} = ${R}`], `${k}x = ${R - d}`, EQ(w)], got: EQ(w), a: EQ(x),
          why: `The ${k} must multiply both terms in the bracket: ${k} × ${d} = ${k * d}.`, fix: [`${k}x + ${k * d} = ${R}`, `${k}x = ${k * x}`, EQ(x)] };
      },
      'fraction-one-term': (r) => {
        const E = frac1(r); if (!E) return null; const { k, a, x, c, e, w } = E, K = k - a;
        return { q: `Solve {${T(a, 'x')} + ${e}|${k}} = x − ${c}`, lines: [maybe(r, `Multiply both sides by ${k}`), [`${T(a, 'x')} + ${e} = ${k}x − ${c}`], `${e} = ${T(K, 'x')} − ${c}`, K > 1 ? `${e + c} = ${K}x` : null, EQ(w)], got: EQ(w), a: EQ(x),
          why: `Both terms on the right must be multiplied by ${k}: ${k}(x − ${c}) = ${k}x − ${k * c}.`, fix: [`${T(a, 'x')} + ${e} = ${k}x − ${k * c}`, `${e + k * c} = ${T(K, 'x')}`, EQ(x)].filter((l, i) => i !== 1 || K > 1) };
      },
      'wrong-last-sign': (r) => {
        const E = find(() => { const p = r.int(3, 8), q = r.int(2, p - 1), x = r.int(2, 9), a = r.int(1, 6), c = r.int(1, 6), k = p - q, w = x + (2 * q * c) / k; return whole(w) && p * a > q * c && { p, q, x, a, c, k, w }; }); if (!E) return null; const { p, q, x, a, c, k, w } = E, R = k * x + p * a + q * c;
        return { q: `Solve ${p}(x + ${a}) − ${q}(x − ${c}) = ${R}`, lines: [...r.shuffle([`${p}(x + ${a}) = ${p}x + ${p * a}`, [`−${q}(x − ${c}) = −${q}x − ${q * c}`]]), `${T(k, 'x')} + ${p * a - q * c} = ${R}`, EQ(w)], got: EQ(w), a: EQ(x),
          why: `−${q} × −${c} is a negative times a negative, so it is positive ${q * c}.`, fix: [`−${q}(x − ${c}) = −${q}x + ${q * c}`, `${T(k, 'x')} + ${p * a + q * c} = ${R}`, EQ(x)] };
      },
      'wrong-way-to-undo': (r) => {
        const E = find(() => { const v = twoSides(r); return whole((v.d - v.e) / (v.a - v.c)) && v.d !== v.e ? v : null; }); if (!E) return null; const { x, a, c, e, d } = E, k = a - c;
        return { q: `Solve ${a}x − ${e} = ${c}x + ${d}`, lines: r.chance(0.5) ? [`Take ${c}x from both sides: ${k}x − ${e} = ${d}`, [`Take ${e} from the right side: ${k}x = ${n(d - e)}`], EQ((d - e) / k)] : [[`Take ${e} from the right side: ${a}x = ${ex([[c, 'x'], [d - e, '']])}`], `Take ${c}x from both sides: ${k}x = ${n(d - e)}`, EQ((d - e) / k)], got: EQ((d - e) / k), a: EQ(x),
          why: `The left side has − ${e}. To undo it, add ${e} to both sides.`, fix: [`Add ${e} to both sides: ${a}x = ${c}x + ${d + e}`, `Take ${c}x from both sides: ${k}x = ${d + e}`, EQ(x)] };
      },
    },
  });

  /* ---------- 7.12.07 Forming and solving equations from words ---------- */
  const COST = [['pen', 'notebook'], ['drink', 'sandwich'], ['ruler', 'calculator'], ['bun', 'cake'], ['card', 'book']];
  const TIMES = { 2: 'twice', 3: '3 times', 4: '4 times', 5: '5 times' };
  const names = (r) => { const A = r.name(); let B = r.name(); for (let i = 0; i < 20 && B === A; i++) B = r.name(); return A === B ? null : [A, B]; };
  play('7.12.07', {
    quick: {
      'more-than': (r) => {
        const [i, j] = r.pick(COST), k = r.int(2, 9);
        return { q: `A ${i} costs £p. A ${j} costs £${k} more.\nWhich expression is the total cost in pounds of one ${i} and one ${j}?`, a: `2p + ${k}`,
          x: [['only-one-item', `p + ${k}`, `This is only the cost of the ${j}. Add the cost of the ${i} as well.`], ['read-more-as-times', `${k + 1}p`, `£${k} more means add ${k}, not multiply by ${k}.`]],
          why: `The ${j} costs p + ${k}. The total is p + p + ${k} = 2p + ${k}.` };
      },
      'consecutive-numbers': (r) => {
        const t = r.pick(['even', 'odd']), n0 = 2 * r.int(5, 40) + (t === 'odd' ? 1 : 0), S = 3 * n0 + 6;
        return { q: `Three consecutive ${t} numbers add up to ${S}. The smallest number is n.\nWhich equation is correct?`, a: `3n + 6 = ${S}`,
          x: [['went-up-in-ones', `3n + 3 = ${S}`, `This uses n, n + 1 and n + 2. ${cap(t)} numbers go up in 2s.`], ['added-2-each-time', `3n + 4 = ${S}`, `Each number is 2 more than the one before, so the third number is n + 4, not n + 2.`]],
          why: 'The numbers are n, n + 2 and n + 4. Added together they make 3n + 6.' };
      },
      'think-of-a-number': (r) => {
        const k = r.int(3, 8), c = r.int(2, 9), d = r.int(10, 25);
        return { q: `I think of a number n. I multiply it by ${k} and then subtract ${c}. I get the same answer as when I add ${d} to n.\nWhich equation is correct?`, a: `${k}n − ${c} = n + ${d}`,
          x: [['wrong-order', `${k}(n − ${c}) = n + ${d}`, `This subtracts ${c} first and then multiplies. The multiplying comes first.`], ['left-out-n', `${k}n − ${c} = ${d}`, `The answer is not ${d}. It is ${d} more than n, so write n + ${d}.`]],
          why: `Multiply by ${k}, then subtract ${c}: ${k}n − ${c}. Adding ${d} to n gives n + ${d}.` };
      },
      'gives-some-away': (r) => {
        const N = names(r), k = r.pick([2, 3, 4, 5]), g = r.int(3, 15); if (!N || (2 * g) % (k - 1)) return null; const [A, B] = N;
        return { q: `${B} has m sweets. ${A} has ${TIMES[k]} as many. ${A} gives ${B} ${g} sweets, and now they have the same number.\nWhich equation is correct?`, a: `${k}m − ${g} = m + ${g}`,
          x: [['forgot-one-person', `${k}m − ${g} = m`, `${B} gets the ${g} sweets, so ${B} now has m + ${g}.`], ['added-to-the-giver', `${k}m + ${g} = m − ${g}`, `${A} gives sweets away, so ${A} has ${g} fewer, not ${g} more.`]],
          why: `${A} has ${k}m − ${g} left and ${B} has m + ${g}. These are equal.` };
      },
      'perimeter': (r) => {
        const x = r.int(3, 12), a = r.int(2, 9), P = 6 * x + 2 * a;
        return { q: `A rectangle is (2x + ${a}) cm long and x cm wide. Its perimeter is ${P} cm.\nWhich equation is correct?`, a: `6x + ${2 * a} = ${P}`,
          x: [['only-two-sides', `3x + ${a} = ${P}`, 'This adds only one length and one width. A rectangle has two of each.'], ['used-the-area', `2x^2 + ${a}x = ${P}`, 'This is length × width, which is the area. The perimeter is the distance all the way round.']],
          why: `The perimeter is 2(2x + ${a}) + 2x = 4x + ${2 * a} + 2x = 6x + ${2 * a}.` };
      },
      'answer-the-question': (r) => {
        const N = names(r), x = r.int(5, 14), a = r.int(2, 9); if (!N) return null; const [A, B] = N, T2 = 2 * x + a;
        return { q: `${B} is ${a} years older than ${A}. Their ages add up to ${T2}.\nHow old is ${B}?`, a: n(x + a),
          x: [['stopped-at-x', n(x), `This is how old ${A} is. ${B} is ${a} years older.`], ['forgot-to-halve', n(2 * x), `${T2} − ${a} = ${2 * x} is twice the age of ${A}. Divide by 2, then add ${a}.`]],
          why: `Let ${A} be x years old. 2x + ${a} = ${T2}, so x = ${x} and ${B} is ${x} + ${a} = ${x + a}.` };
      },
    },
    spot: {
      'went-up-in-ones': (r) => {
        const t = r.pick(['even', 'odd']), n0 = 2 * r.int(5, 40) + (t === 'odd' ? 1 : 0), S = 3 * n0 + 6, g = `${n0 + 1}`;
        return { q: `Three consecutive ${t} numbers add up to ${S}. Find the smallest number.`, lines: [maybe(r, 'Let the smallest number be n'), ['The numbers are n, n + 1 and n + 2'], `3n + 3 = ${S}`, `3n = ${S - 3}, so n = ${g}`], got: g, a: n(n0),
          why: `${cap(t)} numbers go up in 2s, not in 1s. The question asks for ${t} numbers, but ${g} is ${t === 'odd' ? 'even' : 'odd'}.`, fix: ['The numbers are n, n + 2 and n + 4', `3n + 6 = ${S}`, `n = ${n0}`] };
      },
      'only-two-sides': (r) => {
        const x = r.int(2, 12), a = 3 * r.int(1, 4), P = 6 * x + 2 * a, w = (P - a) / 3;
        return { q: `A rectangle is (2x + ${a}) cm long and x cm wide. Its perimeter is ${P} cm. Find x.`, lines: [maybe(r, `Length + width = 3x + ${a}`), [`The perimeter is 3x + ${a}, so 3x + ${a} = ${P}`], `3x = ${P - a}`, EQ(w)], got: EQ(w), a: EQ(x),
          why: 'The perimeter goes all the way round. There are two lengths and two widths.', fix: [`2(2x + ${a}) + 2x = ${P}`, `6x + ${2 * a} = ${P}`, EQ(x)] };
      },
      'wrong-order': (r) => {
        const k = r.int(2, 6), x = r.int(2, 12), c = k * r.int(1, 3), R = k * (x + c), w = (R - c) / k;
        return { q: `I think of a number n. I add ${c}, and then I multiply the answer by ${k}. I get ${R}. Find n.`, lines: [maybe(r, 'Write an equation using n'), [`${k}n + ${c} = ${R}`], `${k}n = ${R - c}`, `n = ${w}`], got: `n = ${w}`, a: `n = ${x}`,
          why: `The adding comes first, so all of n + ${c} is multiplied by ${k}. It needs a bracket.`, fix: [`${k}(n + ${c}) = ${R}`, `n + ${c} = ${x + c}`, `n = ${x}`] };
      },
      'stopped-at-x': (r) => {
        const x = r.int(3, 12), a = r.int(2, 9), P = 6 * x + 2 * a;
        return { q: `A rectangle is (2x + ${a}) cm long and x cm wide. Its perimeter is ${P} cm. Find the length.`, lines: [`6x + ${2 * a} = ${P}`, maybe(r, `6x = ${6 * x}`), EQ(x), [`So the length is ${x} cm`]], got: `${x} cm`, a: `${2 * x + a} cm`,
          why: `x is the width. The length is 2x + ${a}, so put x = ${x} into that.`, fix: [`Length = 2 × ${x} + ${a}`, `= ${2 * x + a} cm`] };
      },
      'forgot-one-person': (r) => {
        const N = names(r), k = r.pick([2, 3, 4]), M = r.int(3, 12) * (k === 3 ? 2 : k === 4 ? 1 : 2), g = ((k - 1) * M) / 2, w = g / (k - 1); if (!N || !whole(g, w)) return null; const [A, B] = N;
        return { q: `${A} has ${TIMES[k]} as many sweets as ${B}. ${A} gives ${B} ${g} sweets, and now they have the same number. How many did ${B} have at the start?`, lines: [`${B} has m sweets and ${A} has ${k}m`, maybe(r, `${A} has ${k}m − ${g} left`), [`Now ${B} has m sweets, so ${k}m − ${g} = m`], k === 2 ? null : `${k - 1}m = ${g}`, `m = ${w}`], got: n(w), a: n(M),
          why: `${B} was given ${g} sweets, so ${B} now has m + ${g}.`, fix: [`${k}m − ${g} = m + ${g}`, `${T(k - 1, 'm')} = ${2 * g}`, `m = ${M}`].filter((l, i) => i !== 1 || k > 2) };
      },
    },
  });
})();
