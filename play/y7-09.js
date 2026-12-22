/* Quick test and Spot the mistake · Year 7 · Unit 7.09 Prime Factorisation */
(function () {
  const { play, maybe, fmt: F } = RS;
  const gcd = F.gcd, lcm = F.lcm;
  const N = (v) => (Math.abs(v) >= 10000 ? F.n(v, { sep: true }) : F.n(v));

  /* ---------- prime factor helpers (as in content/y7-09.js) ---------- */
  const factors = (v) => { const out = []; for (let p = 2; v > 1; p++) while (v % p === 0) { out.push(p); v /= p; } return out; };
  const prod = (list) => list.join(' × ');
  const times = (list) => list.reduce((t, p) => t * p, 1);
  const up = (list) => list.slice().sort((a, b) => a - b);
  const once = (list) => [...new Set(list)];
  const expsOf = (v) => { const m = {}; for (const p of factors(v)) m[p] = (m[p] || 0) + 1; return m; };
  const pw = (b, e) => (e === 1 ? String(b) : `${b}^${e}`);
  const keys = (m) => Object.keys(m).map(Number).sort((a, b) => a - b).filter((p) => m[p] > 0);
  const idxM = (m) => keys(m).map((p) => pw(p, m[p])).join(' × ');
  const idx = (v) => idxM(expsOf(v));
  const valM = (m) => keys(m).reduce((t, p) => t * p ** m[p], 1);
  const each = (m, f) => Object.fromEntries(keys(m).map((p) => [p, f(m[p], p)]));
  const and = (l) => (l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1]);
  const WORD = ['', 'one', 'two', 'three', 'four', 'five', 'six'];
  const gen = (r, lo, hi, k, bag = [2, 2, 2, 3, 3, 5, 5, 7]) => {
    for (;;) { let v = 1, c = 0; while (v < lo) { v *= r.pick(bag); c++; } if (v <= hi && c >= k && once(factors(v)).length >= 2) return v; }
  };
  const venn = (a, b) => {
    const fa = factors(a), fb = factors(b), rest = fb.slice(), both = [], onlyA = [];
    for (const p of fa) { const i = rest.indexOf(p); if (i >= 0) { both.push(p); rest.splice(i, 1); } else onlyA.push(p); }
    return { fa, fb, both, onlyA, onlyB: rest };
  };
  /** two numbers with a common factor of at least 2, neither a factor of the other (never 24 and 36, the worked example) */
  const pair = (r, lo, hi) => {
    for (;;) {
      const c = r.pick([2, 3, 4, 5, 6, 6, 8, 12]), ea = r.pick([2, 3, 4, 5, 7, 9]), eb = r.pick([2, 3, 4, 5, 7, 9]), a = c * ea, b = c * eb;
      if (ea !== eb && gcd(ea, eb) === 1 && a >= lo && b >= lo && a <= hi && b <= hi && a * b !== 864) return a < b ? [a, b] : [b, a];
    }
  };
  /** Venn diagram with the prime factors listed in each region */
  const vennPic = (la, lb, A, B, C, small) => {
    const rr = small ? 11.5 : 14, off = small ? 7.5 : 9, w = small ? 40 : 60, cy = rr + 5.5, x1 = w / 2 - off, x2 = w / 2 + off, sd = off - 1.5;
    return { w, h: cy + rr + 0.5, draw: (d) => {
      d.circle(x1, cy, rr); d.circle(x2, cy, rr);
      d.text(String(la), x1 - 5, 2, { size: 9, bold: true }); d.text(String(lb), x2 + 5, 2, { size: 9, bold: true });
      const col = (list, x) => list.forEach((p, i) => d.text(String(p), x, cy + (i - (list.length - 1) / 2) * 4.2, { size: 9 }));
      col(A, x1 - sd); col(B, w / 2); col(C, x2 + sd);
    } };
  };
  const vennAlt = (a, b, V) => `Venn diagram. Only in ${a}: ${V.onlyA.join(', ') || 'nothing'}. In the overlap: ${V.both.join(', ') || 'nothing'}. Only in ${b}: ${V.onlyB.join(', ') || 'nothing'}.`;

  /* ---------- 7.09.01 Prime factor trees ---------- */
  /** factor tree: top = p × m, m = q × t, t = s × s. hide says which number is shown as ? */
  const treePic = (p, q, s, hide) => {
    const m = q * s * s, L = { top: p * m, m };
    return { w: 60, h: 40, alt: `Factor tree. The top number is ${hide === 'top' ? 'missing' : L.top}. It splits into ${p} and ${hide === 'm' ? 'a missing number' : m}. The ${hide === 'm' ? 'missing number' : m} splits into ${q} and ${s * s}. The ${s * s} splits into ${s} and ${s}.`, draw: (d) => {
      const node = (t, x, y, ring) => { d.text(String(t), x, y, { size: 10 }); if (ring) d.circle(x, y, 3.1); };
      const ln = (x1, y1, x2, y2) => d.line(x1, y1 + 2.6, x2, y2 - 3.4);
      node(hide === 'top' ? '?' : L.top, 24, 3); node(p, 13, 14, 1); node(hide === 'm' ? '?' : m, 35, 14); node(q, 25, 25, 1); node(s * s, 45, 25); node(s, 37, 36, 1); node(s, 53, 36, 1);
      ln(24, 3, 13, 14); ln(24, 3, 35, 14); ln(35, 14, 25, 25); ln(35, 14, 45, 25); ln(45, 25, 37, 36); ln(45, 25, 53, 36);
    } };
  };
  const FAKE = [9, 15, 21, 25, 27, 33, 39, 49]; // odd numbers that are easily taken for primes
  play('7.09.01', {
    quick: {
      'write-as-product': (r) => {
        const v = gen(r, 40, 300, 3), f = factors(v), i = r.int(0, f.length - 2), part = f[i] * f[i + 1], left = up([...f.slice(0, i), part, ...f.slice(i + 2)]); if (once(f).length === f.length || f.length > 6) return null;
        const other = r.chance(0.5) ? ['wrote-repeats-once', prod(once(f)), `These multiply to ${times(once(f))}, not ${v}. A prime that appears more than once must be written every time.`] : ['included-1', '1 × ' + prod(f), '1 is not a prime number, so it is not a prime factor.'];
        return { q: `Write ${v} as a product of its prime factors.`, a: prod(f), x: [['stopped-too-early', prod(left), `${part} is not prime. Split it into ${f[i]} × ${f[i + 1]}.`], other],
          why: `Keep splitting until every branch ends in a prime: ${v} = ${prod(f)}.` };
      },
      'missing-number-in-tree': (r) => {
        const p = r.pick([2, 3, 5, 7]), q = r.pick([2, 3, 5, 7]), s = r.pick([2, 2, 3]), m = q * s * s, top = p * m, hide = r.pick(['top', 'm']); if (p === q || top > 320) return null;
        const q0 = 'What number is missing from this factor tree?', diagram = treePic(p, q, s, hide);
        if (hide === 'top') return { q: q0, diagram, a: String(top), x: [['added-branches', String(p + m), 'The branches were added. The numbers on two branches multiply to make the number above.'], ['used-repeated-prime-once', String(p * q * s), `The ${s} is on the tree twice, so multiply by it twice.`]],
          why: `Multiply the two branches: ${p} × ${m} = ${top}.` };
        return { q: q0, diagram, a: String(m), x: [['added-branches', String(q + s * s), 'The two branches below were added. They multiply to make the number above.'], ['subtracted', String(top - p), `This takes ${p} away from ${top}. The branches multiply, so divide instead.`]],
          why: `${q} × ${s * s} = ${m}. Check: ${p} × ${m} = ${top}.` };
      },
      'which-is-prime': (r) => {
        const a = r.pick([2, 2, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53]), n = r.pick([9, 15, 21, 27, 33, 39, 51, 57, 87, 91]), p = factors(n)[0];
        return { q: 'Which of these is a prime number?', a: String(a), x: [['one-is-prime', '1', '1 has only one factor. A prime has exactly two factors.'], ['odd-number-looks-prime', String(n), `${n} = ${p} × ${n / p}, so it is not prime.`]],
          why: a === 2 ? '2 has exactly two factors, 1 and 2. It is the only even prime number.' : `${a} has exactly two factors, 1 and ${a}.` };
      },
      'is-it-finished': (r) => {
        const n = r.pick(FAKE), p = factors(n)[0], [a, b] = r.shuffle([2, 3, 5, 7, 11]), ends = r.shuffle([n, a, b]), v = n * a * b; if (v > 700) return null;
        return { q: `The branches of a factor tree for ${v} end in ${and(ends)}.\nWhat should happen next?`, a: `Split ${n} into ${p} × ${n / p}`,
          x: [['stopped-too-early', 'Nothing, the tree is finished', `${n} is not prime, because ${n} = ${p} × ${n / p}. The tree is not finished.`], ['split-a-prime', `Split ${a} into 1 × ${a}`, `${a} is prime, so it is already finished. 1 is not a prime factor.`]],
          why: `Every branch must end in a prime. ${n} is not prime, but ${a} and ${b} are.` };
      },
      'first-split': (r) => {
        const a = r.int(3, 9), b = r.int(4, 12), v = a * b; if (v % 2 || a === b || v < 24 || v / 2 === a || v / 2 === b) return null;
        return { q: `Which of these is a correct first step in a factor tree for ${v}?`, a: `Split ${v} into ${a} and ${b}`,
          x: [['added-branches', `Split ${v} into ${v / 2} and ${v / 2}`, `${v / 2} + ${v / 2} = ${v}, but the branches must multiply to make ${v}.`], ['used-1', `Split ${v} into 1 and ${v}`, `${v} is still there, so nothing has been split. Do not use 1 in a factor tree.`]],
          why: `Use any factor pair except 1 and the number itself: ${a} × ${b} = ${v}.` };
      },
      'different-starts': (r) => {
        const [v, a, b, c, e] = r.pick([[72, 8, 9, 6, 12], [60, 6, 10, 4, 15], [48, 6, 8, 4, 12], [90, 9, 10, 6, 15], [84, 7, 12, 4, 21], [120, 10, 12, 8, 15], [36, 4, 9, 3, 12], [80, 8, 10, 4, 20], [40, 5, 8, 4, 10], [96, 8, 12, 6, 16], [100, 10, 10, 4, 25], [180, 18, 10, 12, 15], [150, 15, 10, 6, 25]]), n = r.name(), m = r.name(); if (n === m) return null;
        return { q: `${n} starts a factor tree for ${v} with ${a} × ${b}.\n${m} starts with ${c} × ${e}.\nWhat will they find at the end?`, a: 'They both get the same prime factors',
          x: [['start-changes-primes', 'They get different prime factors, and both are right', `Every whole number bigger than 1 has just one set of prime factors, so the first step does not matter.`], ['only-one-start', 'Only one of them can finish the tree', 'You can start with any factor pair. Both trees can be finished.']],
          why: `Both trees end with ${prod(factors(v))}. The first step does not change the prime factors.` };
      },
    },
    spot: {
      'stopped-too-early': (r) => {
        const n = r.pick(FAKE), [a, b] = r.shuffle([2, 3, 5, 7]), v = n * a * b, all = [...factors(n), a, b]; if (v > 500) return null;
        return { q: `Write ${v} as a product of its prime factors.`, lines: [`${v} = ${n} × ${a * b}`, maybe(r, `${a * b} = ${prod(up([a, b]))}`), [`${n} is prime, so it does not split`], `${v} = ${prod(up([a, b, n]))}`], got: prod(up([a, b, n])), a: prod(up(all)),
          why: `${n} is not prime. It splits into ${prod(factors(n))}.`, fix: [`${n} = ${prod(factors(n))}`, `${v} = ${prod(up(all))}`] };
      },
      'added-branches': (r) => {
        const [p, q] = r.pick([[2, 3], [2, 5], [2, 7], [3, 5], [3, 7], [2, 11], [5, 7], [3, 11], [2, 13], [5, 11], [3, 13], [2, 17]]), h = p * q, v = 2 * h;
        return { q: `Use a factor tree to write ${v} as a product of its prime factors.`, lines: [[`${v} splits into the factor pair ${h} and ${h}`], `Each ${h} = ${p} × ${q}`, `${v} = ${prod([p, p, q, q])}`], got: prod([p, p, q, q]), a: prod(factors(v)),
          why: `${h} + ${h} = ${v}, but the branches must multiply to make ${v}. ${h} × ${h} is much bigger.`, fix: [`${v} = 2 × ${h}`, `${h} = ${p} × ${q}`, `${v} = ${prod(factors(v))}`] };
      },
      'wrote-repeats-once': (r) => {
        const p = r.pick([2, 3, 5]), a = r.pick([2, 3, 5, 7]), b = r.pick([2, 3, 5, 7]); if (a === p || b === p || a === b) return null;
        const v = p * p * a * b, f = up([p, a, b]);
        return { q: `Write ${v} as a product of its prime factors.`, lines: [maybe(r, `${v} = ${p * a} × ${p * b}`), `${p * a} = ${prod(up([p, a]))} and ${p * b} = ${prod(up([p, b]))}`, [`${p} appears twice, but it only needs to be written once`], `${v} = ${prod(f)}`], got: prod(f), a: prod(factors(v)),
          why: `${prod(f)} = ${times(f)}, not ${v}. Write a prime every time it appears.`, fix: [`${p} appears twice, so write it twice`, `${v} = ${prod(factors(v))}`] };
      },
      'one-as-prime': (r) => {
        const [a, b, c] = up(r.shuffle([2, 2, 3, 3, 5, 7, 11]).slice(0, 3)), v = a * b * c; if (v > 400) return null;
        return { q: `Write ${v} as a product of its prime factors.`, lines: [`${v} = ${a} × ${b * c}`, maybe(r, `${b * c} = ${b} × ${c}`), [`${c} = 1 × ${c}, and 1 and ${c} are both prime`], `${v} = ${prod([1, a, b, c])}`], got: prod([1, a, b, c]), a: prod([a, b, c]),
          why: `1 is not prime, because it has only one factor. ${c} is prime, so stop there.`, fix: [`${c} is prime, so it does not split`, `${v} = ${prod([a, b, c])}`] };
      },
      'wrong-factor-pair': (r) => {
        const [v, a, b] = r.pick([[56, 7, 9], [54, 6, 8], [63, 7, 8], [48, 6, 9], [42, 6, 8], [84, 7, 14], [84, 6, 16], [72, 6, 14], [96, 8, 14], [108, 9, 14], [72, 8, 8], [64, 8, 9], [32, 4, 9], [36, 6, 7], [78, 6, 14]]), f = up([...factors(a), ...factors(b)]);
        const two = [a, b].filter((x) => factors(x).length > 1).filter((x, i, l) => l.indexOf(x) === i).map((x) => `${x} = ${prod(factors(x))}`);
        return { q: `Write ${v} as a product of its prime factors.`, lines: [[`${v} = ${a} × ${b}`], two.join(' and '), `${v} = ${prod(f)}`], got: prod(f), a: prod(factors(v)),
          why: `${a} × ${b} = ${a * b}, not ${v}. Check each split by multiplying back.`, fix: [v % a ? `${v} = ${factors(v)[0]} × ${v / factors(v)[0]}` : `${v} = ${a} × ${v / a}`, `${v} = ${prod(factors(v))}`] };
      },
    },
  });

  /* ---------- 7.09.02 Prime factors in index form ---------- */
  /** exponents {2: a, 3: b, ...} with two or three primes */
  const exps = (r, hi, max) => { for (;;) { const m = { 2: r.int(0, hi), 3: r.int(0, 3), 5: r.int(0, 2), 7: r.int(0, 1) }, k = keys(m), v = valM(m); if (k.length > 1 && k.length < 4 && v <= max && v >= 12 && Math.max(...k.map((p) => m[p])) > 1) return each(m, (e) => e); } };
  const long = (m) => prod(keys(m).flatMap((p) => Array(m[p]).fill(p)));
  play('7.09.02', {
    quick: {
      'count-the-primes': (r) => {
        const m = exps(r, 5, 2000), k = keys(m), swap = {}; let sv = 1;
        const parts = k.map((p) => { const b = m[p] > 1 ? m[p] : p, e = m[p] > 1 ? p : 1; sv *= b ** e; swap[b] = 1; return pw(b, e); }); if (sv === valM(m) || Object.keys(swap).length < k.length) return null;
        const all = times(k), cnt = k.reduce((t, p) => t + m[p], 0);
        return { q: `Write ${long(m)} in index form.`, a: idxM(m),
          x: [['swapped-base-and-index', parts.join(' × '), 'The base and the index are the wrong way round. The big number is the prime. The small number says how many there are.'], ['multiplied-bases', `${all}^${cnt}`, `Different primes cannot be joined together. ${all}^${cnt} means ${cnt} lots of ${all} multiplied.`]],
          why: `Count how many of each prime there are: ${idxM(m)}.` };
      },
      'number-to-index-form': (r) => {
        const m = exps(r, 4, 500), v = valM(m), a = Math.min(m[2] || 0, m[3] || 0); if (!a || v === 360) return null;
        const mm = Object.assign({}, m, { 2: m[2] - a, 3: m[3] - a, 6: a });
        return { q: `Write ${v} as a product of its prime factors in index form.`, a: idxM(m),
          x: [['base-not-prime', idxM(mm), `6 is not prime. Split it into 2 × 3.`], ['added-powers', idxM(m).replace(/ × /g, ' + '), 'The powers must be multiplied, not added.']],
          why: `${v} = ${long(m)} = ${idxM(m)}.` };
      },
      'find-the-value': (r) => {
        const m = exps(r, 4, 400), k = keys(m); if (k.length > 2 && m[2] > 3) return null;
        const w = times(k.map((p) => (m[p] > 1 ? p * m[p] : p))), s = k.reduce((t, p) => t + p ** m[p], 0), b = k.find((p) => m[p] > 1 && p * m[p] !== p ** m[p]); if (!b) return null;
        return { q: `Work out the value of ${idxM(m)}.`, a: String(valM(m)),
          x: [['multiplied-by-index', String(w), `This multiplies the base by the index. ${pw(b, m[b])} means ${prod(Array(m[b]).fill(b))}, not ${b} × ${m[b]}.`], ['added-powers', String(s), 'The powers were added. The × sign means multiply them.']],
          why: `${prod(k.map((p) => p ** m[p]))} = ${valM(m)}.` };
      },
      'missing-index': (r) => {
        const [p, e] = r.pick([[2, 3], [2, 4], [2, 5], [3, 3], [2, 3], [2, 4]]), m = { 2: 0, 3: 0, 5: 0, 7: 0 }; for (const o of r.shuffle([3, 5, 7, 2].filter((x) => x !== p)).slice(0, r.int(1, 2))) m[o] = r.int(1, o < 5 ? 2 : 1); m[p] = e;
        const v = valM(m), rest = v / p ** e; if (v > 900) return null;
        return { q: `Find the missing index.\n${v} = ${keys(m).map((x) => (x === p ? `${p}^☐` : pw(x, m[x]))).join(' × ')}`, a: String(e),
          x: [['wrote-the-value', String(p ** e), `${p ** e} is the value of the power. The index is how many ${p}s multiply to make ${p ** e}.`], r.chance(0.5) ? ['divided-by-base', String(p ** e / p), `This divides ${p ** e} by ${p}. Ask how many ${p}s multiply to make ${p ** e}.`] : ['one-too-few', String(e - 1), `${p}^${e - 1} = ${p ** (e - 1)}, which is too small. Count the ${p}s, not the × signs.`]],
          why: `${v} ÷ ${rest} = ${p ** e}, and ${p ** e} = ${prod(Array(e).fill(p))}, so the index is ${e}.` };
      },
      'use-the-answer': (r) => {
        const m = exps(r, 4, 700), v = valM(m), k = r.pick([2, 3, 5]), e = m[k] || 0; if (!e || e * k === e + 1 || v < 40 || v * k > 2000) return null;
        const to = (x) => idxM(Object.assign({}, m, { [k]: x }));
        return { q: `${v} = ${idxM(m)}\nUse this to write ${v * k} in index form.`, a: to(e + 1),
          x: [['multiplied-index', to(e * k), `The index was multiplied by ${k}. Multiplying by ${k} puts in just one more ${k}.`], ...[e + k === e * k ? ['did-not-change', idxM(each(m, (x) => x + 1)), `Every index went up by 1. Only one more ${k} is needed.`] : ['added-the-number', to(e + k), `${k} was added to the index. Multiplying by ${k} puts in just one more ${k}.`]]],
          why: `${v * k} = ${v} × ${k}, so there is one more ${k}. The index of ${k} goes from ${e} to ${e + 1}.` };
      },
      'what-it-means': (r) => {
        const p = r.pick([2, 3, 5, 7]), e = r.int(2, 6); if (p === e || p ** e === e ** p || (p > 3 && e > 5)) return null;
        return { q: `What does ${p}^${e} mean?`, a: prod(Array(e).fill(p)),
          x: [['multiplied-by-index', `${p} × ${e}`, `The index does not mean “times ${e}”. It says how many ${p}s to multiply.`], ['swapped-base-and-index', prod(Array(p).fill(e)), `This is ${e}^${p}. The base and the index are the wrong way round.`]],
          why: `The index ${e} says to multiply ${WORD[e]} ${p}s together.` };
      },
    },
    spot: {
      'multiplied-by-index': (r) => {
        const [p, q] = r.shuffle(r.pick([[2, 3], [2, 5], [3, 5], [2, 7]])), e = r.int(3, p === 2 ? 5 : 3), f = r.int(1, 2); if (p > 3) return null; const A = p ** e, B = q ** f;
        const ls = f === 1 ? [[`${p}^${e} = ${p * e}`]] : r.shuffle([[`${p}^${e} = ${p * e}`], `${q}^2 = ${q * q}`]), y = (a) => (p < q ? `${a} × ${B}` : `${B} × ${a}`);
        return { q: `Work out the value of ${idxM({ [p]: e, [q]: f })}.`, lines: [...ls, `${y(p * e)} = ${p * e * B}`, maybe(r, `Answer: ${p * e * B}`)], got: String(p * e * B), a: String(A * B),
          why: `${p}^${e} does not mean ${p} × ${e}. It means ${prod(Array(e).fill(p))}.`, fix: [`${p}^${e} = ${prod(Array(e).fill(p))} = ${A}`, `${y(A)} = ${A * B}`] };
      },
      'added-powers': (r) => {
        const m = exps(r, 5, 600), v = valM(m), k = keys(m), plus = idxM(m).replace(/ × /g, ' + '); if (v === 360) return null;
        return { q: `Write ${v} as a product of its prime factors in index form.`, lines: [`${v} = ${long(m)}`, maybe(r, `There ${m[k[0]] === 1 ? 'is' : 'are'} ${and(k.map((p) => `${WORD[m[p]]} ${p}${m[p] > 1 ? 's' : ''}`))}`), [`So ${v} = ${plus}`]], got: plus, a: idxM(m),
          why: 'The powers were joined with + signs. A product means the powers are multiplied.', fix: [`${v} = ${idxM(m)}`] };
      },
      'swapped-base-and-index': (r) => {
        const [p, e] = r.pick([[2, 3], [2, 5], [3, 4], [5, 3], [3, 2], [5, 2], [7, 2], [2, 3]]), q = r.pick([2, 3, 5, 7, 11]), f = r.int(1, 2); if (q === p || q === e || (e === f && p === q)) return null; const v = p ** e * q ** f; if (v > 1400) return null;
        const bad = e < q ? `${e}^${p} × ${pw(q, f)}` : `${pw(q, f)} × ${e}^${p}`, m = { [p]: e, [q]: f };
        const ls = f === 1 ? [[`${prod(Array(e).fill(p))} = ${e}^${p}`]] : r.shuffle([[`${prod(Array(e).fill(p))} = ${e}^${p}`], `${q} × ${q} = ${q}^2`]);
        return { q: `Write ${long(m)} in index form.`, lines: [...ls, `Answer: ${bad}`], got: bad, a: idxM(m),
          why: `The base and the index are the wrong way round. There are ${WORD[e]} ${p}s, so the base is ${p} and the index is ${e}.`, fix: [`${prod(Array(e).fill(p))} = ${p}^${e}`, `Answer: ${idxM(m)}`] };
      },
      'joined-different-bases': (r) => {
        const [p, q] = r.pick([[2, 3], [2, 5], [3, 5], [2, 7], [3, 7]]), e = r.int(2, 4), f = r.int(2, 3), m = { [p]: e, [q]: f };
        return { q: `Write ${long(m)} in index form.`, lines: [maybe(r, `There are ${WORD[e]} ${p}s and ${WORD[f]} ${q}s`), `${prod(Array(e).fill(p))} = ${p}^${e}`, `${prod(Array(f).fill(q))} = ${q}^${f}`, [`${p}^${e} × ${q}^${f} = ${p * q}^${e + f}`]], got: `${p * q}^${e + f}`, a: idxM(m),
          why: 'You can only add the indices when the bases are the same. These are different primes, so leave them apart.', fix: [`Answer: ${idxM(m)}`] };
      },
      'multiplied-index': (r) => {
        const m = exps(r, 4, 500), v = valM(m), k = r.pick([2, 3]), e = m[k] || 0; if (!e || e * k === e + 1 || v < 40 || e * k > 9) return null;
        const to = (x) => idxM(Object.assign({}, m, { [k]: x }));
        return { q: `${v} = ${idxM(m)}\nUse this to write ${v * k} in index form.`, lines: [maybe(r, `${v * k} = ${v} × ${k}`), [`Multiplying by ${k} multiplies the index of ${k} by ${k}`], `The index of ${k} becomes ${e * k}`, `${v * k} = ${to(e * k)}`], got: to(e * k), a: to(e + 1),
          why: `Multiplying by ${k} puts in one more ${k}, so the index goes up by 1.`, fix: [`The index of ${k} becomes ${e + 1}`, `${v * k} = ${to(e + 1)}`] };
      },
    },
  });

  /* ---------- 7.09.03 Lowest common multiple (LCM) ---------- */
  const inIdx = (m) => idxM(m);
  play('7.09.03', {
    quick: {
      'from-venn-diagram': (r) => {
        const [a, b] = pair(r, 8, 90), V = venn(a, b), L = lcm(a, b), out = [...V.onlyA, ...V.onlyB]; if (L > 420) return null;
        const w2 = r.chance(0.6) ? ['left-out-overlap', String(times(out)), 'The numbers in the overlap were left out. The LCM uses every number in the diagram.'] : ['counted-overlap-twice', N(a * b), `This is ${a} × ${b}. It counts the numbers in the overlap twice.`];
        return { q: `The Venn diagram shows the prime factors of ${a} and ${b}.\nWhat is their lowest common multiple (LCM)?`, a: N(L), diagram: Object.assign(vennPic(a, b, V.onlyA, V.both, V.onlyB), { alt: vennAlt(a, b, V) }),
          x: [['found-hcf', String(gcd(a, b)), 'This uses only the overlap, which gives the highest common factor (HCF).'], w2],
          why: `Multiply every number in the Venn diagram: ${prod([...V.onlyA, ...V.both, ...V.onlyB])} = ${N(L)}.` };
      },
      'which-venn-diagram': (r) => {
        const [a, b] = pair(r, 12, 100), V = venn(a, b); if (once(V.both).length === V.both.length || V.fa.length > 4 || V.fb.length > 4) return null;
        const oc = once(V.both), rem = (l) => { const c = l.slice(); for (const p of oc) c.splice(c.indexOf(p), 1); return c; };
        const say = (B, A, C) => `Overlap ${B.join(', ')}; only ${a}: ${A.join(', ') || 'nothing'}; only ${b}: ${C.join(', ') || 'nothing'}`;
        return { q: `Which Venn diagram shows the prime factors of ${a} and ${b} correctly?`, a: say(V.both, V.onlyA, V.onlyB),
          pics: [vennPic(a, b, V.onlyA, V.both, V.onlyB, 1), vennPic(a, b, V.fa, V.both, V.fb, 1), vennPic(a, b, rem(V.fa), oc, rem(V.fb), 1)],
          x: [['shared-written-in-circles-too', say(V.both, V.fa, V.fb), 'The shared primes are in the overlap and in the circles as well. Write each shared prime once, in the overlap.'], ['shared-primes-only-once-each', say(oc, rem(V.fa), rem(V.fb)), `More primes are shared. ${a} = ${prod(V.fa)} and ${b} = ${prod(V.fb)}.`]],
          why: `${a} = ${prod(V.fa)} and ${b} = ${prod(V.fb)}. They share ${and(V.both)}, so those go in the overlap.` };
      },
      'find-lcm': (r) => {
        const [a, b] = pair(r, 6, 30), L = lcm(a, b), H = gcd(a, b); if (L > 180) return null;
        const big = [['multiplied-the-numbers', String(a * b), `${a} × ${b} = ${a * b} is a common multiple, but there is a smaller one.`], ['not-the-lowest', String(2 * L), `${2 * L} is in both times tables, but there is a smaller one.`]];
        const w = r.chance(0.5) ? big : [['found-hcf', String(H), `${H} is the highest common factor. A multiple of ${b} cannot be smaller than ${b}.`], r.pick(big)];
        return { q: `What is the lowest common multiple (LCM) of ${a} and ${b}?`, a: String(L), x: w,
          why: `Multiples of ${b}: ${Array.from({ length: L / b }, (_, i) => b * (i + 1)).join(', ')}. The first one that ${a} divides into is ${L}.` };
      },
      'which-calculation': (r) => {
        const [a, b] = pair(r, 12, 90), V = venn(a, b); if (V.fa.length + V.fb.length > 8 || V.both.length < 2) return null;
        const all = up([...V.onlyA, ...V.both, ...V.onlyB]);
        return { q: `${a} = ${prod(V.fa)}\n${b} = ${prod(V.fb)}\nWhich calculation gives the LCM of ${a} and ${b}?`, a: prod(all),
          x: [['used-shared-only', prod(V.both), 'These are only the shared primes. That gives the HCF.'], ['used-every-prime', prod(up([...V.fa, ...V.fb])), 'The shared primes were used twice. Write each shared prime once, in the overlap.']],
          why: `Shared: ${and(V.both)}. Multiply these by the primes that are left over: ${prod(all)} = ${lcm(a, b)}.` };
      },
      'happening-together': (r) => {
        const [a, b] = pair(r, 4, 20), L = lcm(a, b); if (L > 120) return null;
        const [s, u, v] = r.pick([[`Two lights flash together. One then flashes every ${a} seconds and the other flashes every ${b} seconds.`, 'seconds', 'flash together'], [`Two buses leave a station together. One bus leaves every ${a} minutes and another leaves every ${b} minutes.`, 'minutes', 'leave together']]);
        return { q: `${s}\nAfter how many ${u} do they next ${v}?`, a: `${L} ${u}`,
          x: [r.chance(0.6) ? ['added-the-numbers', `${a + b} ${u}`, `${a + b} is not in the ${b} times table. Look for a number in both times tables.`] : ['not-the-lowest', `${2 * L} ${u}`, `They are together after ${2 * L} ${u}, but that is not the first time.`], ['multiplied-the-numbers', `${a * b} ${u}`, `They are together after ${a * b} ${u}, but that is not the first time.`]],
          why: `Find the lowest number in both times tables. The LCM of ${a} and ${b} is ${L}.` };
      },
      'index-form': (r) => {
        const P = { 2: r.int(1, 4), 3: r.int(1, 3), 5: r.int(0, 1) }, Q = { 2: r.int(1, 4), 3: r.int(1, 3), 7: r.int(0, 1) }; if (P[2] === Q[2] || P[3] === Q[3] || P[5] + Q[7] !== 1) return null;
        const f = (g) => inIdx(Object.fromEntries([2, 3, 5, 7].map((p) => [p, g(P[p] || 0, Q[p] || 0)])));
        return { q: `P = ${inIdx(P)}\nQ = ${inIdx(Q)}\nWhat is the LCM of P and Q?`, a: f(Math.max),
          x: [['found-hcf', f(Math.min), 'This is the overlap only, which is the HCF.'], ['added-indices', f((x, y) => x + y), 'This is P × Q. It counts the shared primes twice.']],
          why: `Multiply everything in the Venn diagram. That uses the higher power of each prime: ${f(Math.max)}.` };
      },
    },
    spot: {
      'used-shared-twice': (r) => {
        const [a, b] = pair(r, 8, 50), V = venn(a, b), all = [...V.fa, ...V.fb]; if (all.length > 7 || a * b > 1500) return null;
        const right = prod([...V.onlyA, ...V.both, ...V.onlyB]);
        return { q: `Find the LCM of ${a} and ${b}.`, lines: [`${a} = ${prod(V.fa)}`, `${b} = ${prod(V.fb)}`, maybe(r, `${V.both.length > 1 ? 'These share' : 'They share'} ${and(V.both)}`), [`LCM = ${prod(all)} = ${N(a * b)}`]], got: N(a * b), a: String(lcm(a, b)),
          why: `The shared primes were used twice. They go in the overlap, so use them once.`, fix: [`Overlap: ${and(V.both)}`, `LCM = ${right} = ${lcm(a, b)}`] };
      },
      'multiplied-overlap': (r) => {
        const [a, b] = pair(r, 12, 80), V = venn(a, b), H = gcd(a, b); if (V.both.length < 2 || lcm(a, b) > 420) return null;
        return { q: `The Venn diagram shows the prime factors of ${a} and ${b}. Find their LCM.`, diagram: Object.assign(vennPic(a, b, V.onlyA, V.both, V.onlyB), { alt: vennAlt(a, b, V) }),
          lines: [maybe(r, `The overlap is ${and(V.both)}`), ['LCM = multiply the numbers in the overlap'], `LCM = ${prod(V.both)} = ${H}`], got: String(H), a: String(lcm(a, b)),
          why: `That is how to find the HCF. The LCM uses every number in the Venn diagram. A common multiple cannot be smaller than ${b}.`, fix: ['LCM = multiply every number in the diagram', `LCM = ${prod([...V.onlyA, ...V.both, ...V.onlyB])} = ${lcm(a, b)}`] };
      },
      'missing-prime-factor': (r) => {
        const [a, b] = pair(r, 12, 70), V = venn(a, b); if (!V.onlyB.length || V.fb.length < 3) return null;
        const p = V.onlyB[0], fb = V.fb.slice(); fb.splice(fb.indexOf(p), 1); const b2 = times(fb), W = venn(a, b2), L2 = lcm(a, b2), L = lcm(a, b); if (L2 === L || b2 === a || L > 420) return null;
        const swap = r.chance(0.5), l = [`${a} = ${prod(V.fa)}`, [`${b} = ${prod(fb)}`]];
        return { q: `Find the LCM of ${a} and ${b}.`, lines: [...(swap ? l.reverse() : l), `The overlap is ${and(W.both) || 'empty'}`, `LCM = ${prod([...W.onlyA, ...W.both, ...W.onlyB])} = ${L2}`], got: String(L2), a: String(L),
          why: `${prod(fb)} = ${b2}, not ${b}. ${fb.includes(p) ? `One ${p} is missing` : `The ${p} is missing`}. Check by multiplying back.`, fix: [`${b} = ${prod(V.fb)}`, `The overlap is ${and(V.both)}`, `LCM = ${prod([...V.onlyA, ...V.both, ...V.onlyB])} = ${L}`] };
      },
      'overlap-too-small': (r) => {
        const [a, b] = pair(r, 12, 100), V = venn(a, b), oc = once(V.both); if (oc.length === V.both.length || lcm(a, b) > 420) return null;
        const g = times(oc), rem = (l) => { const c = l.slice(); for (const p of oc) c.splice(c.indexOf(p), 1); return c; }, all = [...rem(V.fa), ...oc, ...rem(V.fb)], bad = (a * b) / g; if (all.length > 7 || bad > 1500) return null;
        return { q: `Find the LCM of ${a} and ${b}.`, lines: [maybe(r, 'Write both numbers as products of primes'), `${a} = ${prod(V.fa)} and ${b} = ${prod(V.fb)}`, [`They share ${oc.length > 1 ? `only one ${oc[0]} and one ${oc[1]}` : `only one ${oc[0]}`}`], `LCM = ${prod(all)} = ${bad}`], got: String(bad), a: String(lcm(a, b)),
          why: `They share more than that. Both numbers have ${and(V.both)}, so all of these go in the overlap.`, fix: [`The overlap is ${and(V.both)}`, `LCM = ${prod([...V.onlyA, ...V.both, ...V.onlyB])} = ${lcm(a, b)}`] };
      },
      'added-the-times': (r) => {
        const [a, b] = pair(r, 4, 20), L = lcm(a, b), V = venn(a, b); if (L > 120) return null;
        const [s, v, u] = r.pick([[`Two lights flash together. One then flashes every ${a} seconds and the other every ${b} seconds. When do they next flash together?`, 'flash', 'seconds'], [`Two buses leave together. One leaves every ${a} minutes and another every ${b} minutes. When do two buses next leave together?`, 'leave', 'minutes']]);
        return { q: s, lines: [[`Add the times to find when they next ${v} together`], `${a} + ${b} = ${a + b}`, `They ${v} together after ${a + b} ${u}`], got: String(a + b), a: String(L),
          why: `${a + b} is not in the ${a} or the ${b} times table. Find the lowest number in both times tables, which is the LCM.`, fix: [`LCM = ${prod([...V.onlyA, ...V.both, ...V.onlyB])} = ${L}`, `They ${v} together after ${L} ${u}`] };
      },
    },
  });

  /* ---------- 7.09.04 Highest common factor (HCF) ---------- */
  const list = (n) => Array.from({ length: n }, (_, i) => i + 1).filter((i) => n % i === 0);
  const COPRIME = [[8, 15], [9, 10], [14, 15], [8, 9], [16, 21], [10, 21], [15, 28], [12, 35], [9, 20], [20, 21], [6, 35], [18, 25], [16, 15], [22, 15]];
  play('7.09.04', {
    quick: {
      'from-venn-diagram': (r) => {
        const [a, b] = pair(r, 12, 120), V = venn(a, b), H = gcd(a, b), s = V.both.reduce((x, y) => x + y, 0), top = Math.max(...V.both); if (V.both.length < 2 || lcm(a, b) > 420) return null;
        const sm = [['added-the-overlap', String(s), 'The numbers in the overlap were added. Multiply them.'], ['largest-in-overlap', String(top), 'This is only the largest number in the overlap. Multiply all of them.']];
        const w = r.chance(0.5) ? sm : [['found-lcm', String(lcm(a, b)), 'This multiplies every number in the diagram, which gives the LCM.'], r.pick(sm)];
        return { q: `The Venn diagram shows the prime factors of ${a} and ${b}.\nWhat is their highest common factor (HCF)?`, a: String(H), x: w, diagram: Object.assign(vennPic(a, b, V.onlyA, V.both, V.onlyB), { alt: vennAlt(a, b, V) }),
          why: `Multiply the numbers in the overlap: ${prod(V.both)} = ${H}.` };
      },
      'find-hcf': (r) => {
        const [a, b] = pair(r, 12, 80), H = gcd(a, b), low = list(H).filter((x) => x > 1 && x < H), L = lcm(a, b); if (!low.length || L > 400) return null; const c = r.pick(low);
        const only = list(a).filter((x) => x > H && x < a && b % x)[0], w1 = only ? ['factor-of-one-number', String(only), `${only} is a factor of ${a}, but it does not divide into ${b}.`] : null, w3 = ['found-lcm', String(L), `${L} is the LCM. A factor cannot be bigger than the number.`];
        const w2 = w1 && r.chance(0.6) ? w1 : w3, small = list(a).filter((x) => x > 1 && x < H && b % x)[0], w0 = small ? ['factor-of-one-number', String(small), `${small} is a factor of ${a}, but it does not divide into ${b}.`] : null, k = r.int(1, 3);
        return { q: `What is the highest common factor (HCF) of ${a} and ${b}?`, a: String(H), x: k === 1 && w1 ? [w1, w3] : k === 2 && w0 ? [['not-the-highest', String(c), `${c} divides into both numbers, but there is a bigger number that does too.`], w0] : [['not-the-highest', String(c), `${c} divides into both numbers, but there is a bigger number that does too.`], w2],
          why: `${H} is the largest number that divides into both: ${a} = ${H} × ${a / H} and ${b} = ${H} × ${b / H}.` };
      },
      'which-calculation': (r) => {
        const [a, b] = pair(r, 12, 120), V = venn(a, b), oc = once(V.both); if (oc.length === V.both.length || oc.length < 2 && V.both.length < 3) return null;
        return { q: `${a} = ${prod(V.fa)}\n${b} = ${prod(V.fb)}\nWhich calculation gives the HCF of ${a} and ${b}?`, a: prod(V.both),
          x: [['shared-primes-once-each', oc.length > 1 ? prod(oc) : prod(V.both.slice(0, 2)), `Some shared primes are missing. Match up the primes one at a time: they share ${and(V.both)}.`], ['found-lcm', prod(up([...V.onlyA, ...V.both, ...V.onlyB])), 'This uses every number in the Venn diagram, which gives the LCM.']],
          why: `Both numbers have ${and(V.both)}, so HCF = ${prod(V.both)} = ${gcd(a, b)}.` };
      },
      'longest-pieces': (r) => {
        const [a, b] = pair(r, 18, 90), H = gcd(a, b), low = list(H).filter((x) => x > 1 && x < H); if (!low.length || H < 6) return null; const c = low[low.length - 1], one = list(a).filter((x) => x > 2 && x < H && b % x).pop();
        const w2 = r.chance(0.5) ? ['found-difference', `${b - a} cm`, `This is the difference between the lengths. ${a} cm does not cut into ${b - a} cm pieces exactly.`] : ['found-lcm', `${lcm(a, b)} cm`, 'This is the LCM. A piece cannot be longer than the ribbon.']; if (w2[0] === 'found-difference' && a % (b - a) === 0) return null;
        return { q: `Two ribbons are ${a} cm and ${b} cm long. They are cut into pieces that are all the same length, with nothing left over.\nWhat is the longest the pieces can be?`, a: `${H} cm`,
          x: [r.chance(0.4) && w2[0] === 'found-difference' ? ['found-lcm', `${lcm(a, b)} cm`, 'This is the LCM. A piece cannot be longer than the ribbon.'] : ['not-the-highest', `${c} cm`, `${c} cm pieces work, but longer pieces are possible.`], one && w2[0] === 'found-lcm' ? ['factor-of-one-number', `${one} cm`, `The ${a} cm ribbon cuts into ${one} cm pieces, but the ${b} cm ribbon does not.`] : w2],
          why: `The length must divide into both ${a} and ${b}. The HCF is ${H}, so the pieces are ${H} cm long.` };
      },
      'simplify-in-one-step': (r) => {
        const [a, b] = pair(r, 12, 90), H = gcd(a, b), low = list(H).filter((x) => x > 1 && x < H), one = list(b).filter((x) => a % x && x > 2 && x < b); if (!low.length || !one.length) return null; const c = r.pick(low), side = r.chance(0.5) ? one.filter((x) => x < H) : one.filter((x) => x > H), o = (side.length ? side : one).sort((x, y) => Math.abs(x - H) - Math.abs(y - H))[0];
        return { q: `You want to write {${a}|${b}} in its simplest form in **one** step.\nWhich number should you divide the top and bottom by?`, a: String(H),
          x: [['not-the-highest', String(c), `Dividing by ${c} works, but it gives {${a / c}|${b / c}}, which can be simplified again.`], ['factor-of-one-number', String(o), `${o} divides into ${b}, but it does not divide into ${a}.`]],
          why: `Divide by the HCF of ${a} and ${b}, which is ${H}: {${a}|${b}} = {${a / H}|${b / H}}.` };
      },
      'nothing-shared': (r) => {
        const [a, b] = r.shuffle(r.pick(COPRIME));
        return { q: `${a} = ${prod(factors(a))} and ${b} = ${prod(factors(b))}, so the overlap of the Venn diagram is empty.\nWhat is the HCF of ${a} and ${b}?`, a: '1',
          x: [['empty-means-zero', '0', '0 does not divide into any number. An empty overlap does not mean the HCF is 0.'], r.chance(0.5) ? ['found-lcm', String(a * b), `${a * b} is the LCM. A factor cannot be bigger than the number.`] : ['empty-means-none', 'There is no HCF', 'Every pair of whole numbers has a common factor, because 1 divides into every number.']],
          why: '1 divides into every number. No other number divides into both, so the HCF is 1.' };
      },
    },
    spot: {
      'added-the-overlap': (r) => {
        const [a, b] = pair(r, 12, 120), V = venn(a, b), s = V.both.reduce((x, y) => x + y, 0), H = gcd(a, b); if (V.both.length < 2 || s === H) return null;
        return { q: `Find the HCF of ${a} and ${b}.`, lines: [`${a} = ${prod(V.fa)}`, `${b} = ${prod(V.fb)}`, maybe(r, `The overlap is ${and(V.both)}`), [`HCF = ${V.both.join(' + ')} = ${s}`]], got: String(s), a: String(H),
          why: 'The numbers in the overlap were added. They must be multiplied.', fix: [`HCF = ${prod(V.both)} = ${H}`] };
      },
      'largest-in-overlap': (r) => {
        const [a, b] = pair(r, 12, 120), V = venn(a, b), t = Math.max(...V.both), H = gcd(a, b); if (V.both.length < 2 || V.fa.length > 5 || V.fb.length > 5) return null;
        return { q: `The Venn diagram shows the prime factors of ${a} and ${b}. Find their HCF.`, diagram: Object.assign(vennPic(a, b, V.onlyA, V.both, V.onlyB), { alt: vennAlt(a, b, V) }),
          lines: [maybe(r, `The overlap is ${and(V.both)}`), ['The HCF is the highest number in the overlap'], `HCF = ${t}`], got: String(t), a: String(H),
          why: `The HCF is not one number from the overlap. Multiply all the numbers in the overlap.`, fix: [`HCF = ${prod(V.both)} = ${H}`] };
      },
      'multiplied-everything': (r) => {
        const [a, b] = pair(r, 12, 80), V = venn(a, b), L = lcm(a, b), H = gcd(a, b); if (L > 420) return null;
        return { q: `Find the HCF of ${a} and ${b}.`, lines: [`Shared primes: ${V.both.join(', ')}`, maybe(r, `Only ${a}: ${V.onlyA.join(', ')}`), maybe(r, `Only ${b}: ${V.onlyB.join(', ')}`), ['HCF = multiply every number in the Venn diagram'], `HCF = ${prod([...V.onlyA, ...V.both, ...V.onlyB])} = ${L}`], got: String(L), a: String(H),
          why: `That gives the LCM. The HCF must divide into ${a}, so it cannot be bigger than ${a}.`, fix: ['HCF = multiply the numbers in the overlap', V.both.length > 1 ? `HCF = ${prod(V.both)} = ${H}` : `There is only one number in the overlap, so HCF = ${H}`] };
      },
      'empty-means-zero': (r) => {
        const [a, b] = r.shuffle(r.pick(COPRIME));
        return { q: `Find the HCF of ${a} and ${b}.`, lines: [`${a} = ${prod(factors(a))}`, `${b} = ${prod(factors(b))}`, maybe(r, 'There are no shared primes, so the overlap is empty'), ['So the HCF is 0']], got: '0', a: '1',
          why: `0 does not divide into ${a} or ${b}. When no primes are shared, 1 is still a factor of both numbers.`, fix: ['1 divides into both numbers', 'The HCF is 1'] };
      },
      'overlap-too-small': (r) => {
        const [a, b] = pair(r, 12, 120), V = venn(a, b), oc = once(V.both), g = times(oc), H = gcd(a, b); if (oc.length < 2 || oc.length === V.both.length) return null;
        const l = r.shuffle([`${a} = ${prod(V.fa)}`, `${b} = ${prod(V.fb)}`]);
        return { q: `Find the HCF of ${a} and ${b}.`, lines: [...l, [`They share only one ${oc[0]} and one ${oc[1]}`], `HCF = ${prod(oc)} = ${g}`], got: String(g), a: String(H),
          why: `They share more than that. Match up the primes one at a time: both numbers have ${and(V.both)}.`, fix: [`They share ${and(V.both)}`, `HCF = ${prod(V.both)} = ${H}`] };
      },
      'missed-a-factor': (r) => {
        const [a, b] = pair(r, 8, 40), H = gcd(a, b), fa = list(a).filter((x) => x !== H), low = fa.filter((x) => b % x === 0), g = low[low.length - 1]; if (H < 4 || g < 2) return null;
        const l = r.shuffle([[`Factors of ${a}: ${fa.join(', ')}`], `Factors of ${b}: ${list(b).join(', ')}`]);
        return { q: `Find the HCF of ${a} and ${b}.`, lines: [...l, `The highest number in both lists is ${g}`], got: String(g), a: String(H),
          why: `The list of factors of ${a} is not complete. ${H} is missing, because ${H} × ${a / H} = ${a}.`, fix: [`Factors of ${a}: ${list(a).join(', ')}`, `The highest number in both lists is ${H}`] };
      },
    },
  });

  /* ---------- 7.09.05 Squares and roots from prime factors ---------- */
  /** a square root with at least one repeated prime */
  const root = (r, lo, hi, rep = true) => { for (;;) { const s = gen(r, lo, hi, 2, [2, 2, 3, 3, 5, 7]), f = factors(s); if (!rep || once(f).length < f.length) return s; } };
  play('7.09.05', {
    quick: {
      'square-root-value': (r) => {
        const s = root(r, 12, 60), n = s * s, m = expsOf(n), d = times(once(factors(s))); if (n > 3600) return null;
        const w1 = ['halved-the-number', N(n / 2), `This is half of ${n}. Halve the indices, not the number.`], w2 = ['took-1-from-indices', N(n / d), `The indices were made 1 smaller. They should be halved.`], both = r.chance(0.5), w = r.chance(0.5) ? w1 : w2; if (n % 2 && (both || w === w1)) return null;
        return { q: `${n} = ${idxM(m)}\nUse this to find √${n}.`, a: String(s),
          x: both ? [w1, w2] : [['dropped-the-indices', String(d), 'The indices were left out. They should be halved.'], w],
          why: `Halve each index: √${n} = ${idxM(expsOf(s))} = ${s}.` };
      },
      'halve-the-indices': (r) => {
        const [p, q] = r.pick([[2, 3], [2, 5], [3, 5], [2, 7], [3, 7], [5, 7]]), [e, f] = r.shuffle([r.pick([6, 8, 10]), r.pick([2, 4, 6])]), t = (g) => idxM({ [p]: g(e), [q]: g(f) }); if (e === f) return null;
        return { q: `What is √(${t((x) => x)}) in index form?`, a: t((x) => x / 2),
          x: [e === 2 || f === 2 ? ['subtracted-1', t((x) => x - 1), '1 was taken away from each index. Each index should be halved.'] : ['subtracted-2', t((x) => x - 2), '2 was taken away from each index. Each index should be halved.'], ['doubled-indices', t((x) => x * 2), 'The indices were doubled, which squares the number. A square root halves them.']],
          why: `Halve each index: ${e} ÷ 2 = ${e / 2} and ${f} ÷ 2 = ${f / 2}.` };
      },
      'which-is-square': (r) => {
        const [p, q, s] = up(r.shuffle([2, 3, 5, 7]).slice(0, 3)), E = () => r.pick([2, 4, 6]), o = r.pick([p, q]), M = { [p]: E(), [q]: E() };
        const nine = { [p]: E(), [q]: E() }; nine[o] = r.pick([9, 3, 5]);
        const w1 = idxM({ [p]: E(), [q]: E(), [s]: 1 }), three = r.chance(0.5), right = three ? idxM({ [p]: M[p], [q]: M[q], [s]: 2 }) : idxM(M);
        return { q: 'Which of these is a square number?', a: right,
          x: [['ignored-index-1', w1, `The ${s} has no index written, so its index is 1. That is odd.`], ['one-odd-index', idxM(nine), `The index of ${o} is ${nine[o]}, which is odd. Every index must be even.`]],
          why: `Every index in ${right} is even, so it is a square number.` };
      },
      'smallest-to-multiply': (r) => {
        const [p, k] = r.shuffle([2, 3, 5, 7]).slice(0, 2), e = r.pick([2, 4]), f = r.pick([1, 1, 3]), m = { [p]: e, [k]: f }, v = valM(m); if (v > 600 || v < 12) return null;
        return { q: `${v} = ${idxM(m)}\nWhat is the smallest whole number you can multiply ${v} by to make a square number?`, a: String(k),
          x: [['used-even-index', String(p), `The index of ${p} is already even. Multiplying by ${p} makes it odd.`], ['multiplied-by-itself', String(v), `${v} × ${v} is a square number, but a smaller number works too.`]],
          why: `${k} has an odd index. Multiply by ${k} to get ${idxM({ [p]: e, [k]: f + 1 })}, where every index is even.` };
      },
      'smallest-to-divide': (r) => {
        const [p, k] = r.shuffle([2, 3, 5]).slice(0, 2), e = r.pick([2, 4]), f = r.pick([3, 3, 5]), m = { [p]: e, [k]: f }, v = valM(m); if (v > 2100) return null;
        return { q: `${v} = ${idxM(m)}\nWhat is the smallest whole number you can divide ${v} by to make a square number?`, a: String(k),
          x: [['removed-whole-power', String(k ** f), `Dividing by ${k}^${f} does make a square number, but a smaller number works too.`], ['used-even-index', String(p), `The index of ${p} is already even. Dividing by ${p} makes it odd.`]],
          why: `${k} has an odd index. Divide by ${k} to get ${idxM({ [p]: e, [k]: f - 1 })}, where every index is even.` };
      },
      'square-a-number': (r) => {
        const s = root(r, 12, 200), m = expsOf(s); if (Math.max(...Object.values(m)) > 4 || Object.values(m).every((e) => e === 2)) return null;
        return { q: `${s} = ${idxM(m)}\nWhat is ${s}^2 in index form?`, a: idxM(each(m, (e) => 2 * e)),
          x: [['squared-the-indices', idxM(each(m, (e) => e * e)), 'Each index was squared. Squaring a number doubles each index.'], ['added-2', idxM(each(m, (e) => e + 2)), '2 was added to each index. Squaring a number doubles each index.']],
          why: `${s}^2 = ${s} × ${s}, so there are twice as many of each prime. Double each index.` };
      },
    },
    spot: {
      'halved-the-number': (r) => {
        const s = root(r, 12, 60), n = s * s; if (n % 2) return null;
        return { q: `Use prime factors to find √${n}.`, lines: [maybe(r, `${n} = ${prod(factors(n)).length < 34 ? prod(factors(n)) : idx(n)}`), [`√${n} is half of ${n}`], `${n} ÷ 2 = ${n / 2}`, maybe(r, `√${n} = ${n / 2}`)], got: String(n / 2), a: String(s),
          why: `A square root is not half of the number. Halve each index instead.`, fix: [`${n} = ${idx(n)}`, `√${n} = ${idx(s)} = ${s}`] };
      },
      'took-2-from-index': (r) => {
        const p = r.pick([2, 2, 3]), q = r.pick([3, 5, 7]), e = p === 2 ? r.pick([6, 8]) : 6; if (p === q) return null;
        const b = p ** (e - 2) * q, s = p ** (e / 2) * q, n = s * s, ls = r.shuffle([[`√(${p}^${e}) = ${p}^${e - 2}`], `√(${q}^2) = ${q}`]);
        return { q: `Find √(${p}^${e} × ${q}^2).`, lines: [...ls, `${p}^${e - 2} × ${q} = ${p ** (e - 2)} × ${q}`, `Answer: ${b}`], got: String(b), a: String(s),
          why: `2 was taken away from the index. To find a square root, halve the index: ${e} ÷ 2 = ${e / 2}.`, fix: [`√(${p}^${e}) = ${p}^${e / 2}`, `${p ** (e / 2)} × ${q} = ${s}`] };
      },
      'wants-odd-indices': (r) => {
        const [p, k] = r.shuffle([2, 3, 5, 7]).slice(0, 2), e = r.pick([2, 4]), f = r.pick([1, 1, 3]), m = { [p]: e, [k]: f }, v = valM(m); if (v > 800 || v < 12) return null;
        return { q: `Find the smallest whole number you can multiply ${v} by to make a square number.`, lines: [`${v} = ${idxM(m)}`, ['In a square number, every index is odd'], maybe(r, `The index of ${p} is ${e}, which is even`), `So multiply by ${p}`], got: String(p), a: String(k),
          why: `In a square number, every index is even. Look for the prime with an odd index.`, fix: ['In a square number, every index is even', `The index of ${k} is ${f}, which is odd`, `So multiply by ${k}`] };
      },
      'only-one-odd-prime': (r) => {
        const [a, b, c] = r.shuffle([2, 3, 5, 7]), e = r.pick([2, 2, 4]), [j, k] = up([a, b]), m = { [c]: e, [j]: 1, [k]: 1 }, v = valM(m); if (v > 700) return null;
        return { q: `Find the smallest whole number you can multiply ${v} by to make a square number.`, lines: [`${v} = ${idxM(m)}`, maybe(r, `${j} and ${k} have odd indices`), [`Only the smaller prime is needed, so multiply by ${j}`], `Answer: ${j}`], got: String(j), a: String(j * k),
          why: `Multiplying by ${j} leaves the index of ${k} odd. Every index must be even, so both primes are needed.`, fix: [`Multiply by ${j} and by ${k}`, `${j} × ${k} = ${j * k}`] };
      },
      'squared-the-indices': (r) => {
        const s = root(r, 12, 200), m = expsOf(s), sq = idxM(each(m, (e) => e * e)); if (Math.max(...Object.values(m)) > 4 || sq === idxM(each(m, (e) => 2 * e))) return null;
        return { q: `Write ${s}^2 as a product of its prime factors in index form.`, lines: [`${s} = ${prod(factors(s))}`, `${s} = ${idxM(m)}`, ['To square the number, square each index'], `${s}^2 = ${sq}`], got: sq, a: idxM(each(m, (e) => 2 * e)),
          why: `Squaring gives twice as many of each prime, so double each index.`, fix: ['To square the number, double each index', `${s}^2 = ${idxM(each(m, (e) => 2 * e))}`] };
      },
    },
  });
})();
