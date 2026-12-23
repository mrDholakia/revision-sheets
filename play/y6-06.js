/* Quick test and Spot the mistake · Year 6 · Unit 6.06 Venn Diagrams */
(function () {
  const { play, maybe } = RS;
  const range = (a, z) => Array.from({ length: z - a + 1 }, (_, i) => a + i);
  const list = (a) => a.slice().sort((x, y) => x - y).join(', ');
  const spell = (a) => (a.length < 2 ? String(a[0]) : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
  const cap = (s) => s[0].toUpperCase() + s.slice(1);

  /* ---------- sorting rules for whole numbers ---------- */
  const isPrime = (v) => { if (v < 2) return false; for (let p = 2; p * p <= v; p++) if (v % p === 0) return false; return true; };
  const mult = (k) => ({ name: `multiples of ${k}`, is: `a multiple of ${k}`, yes: `Multiple of ${k}`, no: `Not multiple of ${k}`, f: (v) => v % k === 0 });
  const fact = (k) => ({ name: `factors of ${k}`, is: `a factor of ${k}`, yes: `Factor of ${k}`, no: `Not factor of ${k}`, f: (v) => k % v === 0 });
  const EVEN = { name: 'even numbers', is: 'an even number', yes: 'Even', no: 'Not even', f: (v) => v % 2 === 0 };
  const ODD = { name: 'odd numbers', is: 'an odd number', yes: 'Odd', no: 'Not odd', f: (v) => v % 2 === 1 };
  const SQ = { name: 'square numbers', is: 'a square number', yes: 'Square', no: 'Not square', f: (v) => Number.isInteger(Math.sqrt(v)) };
  const PRIME = { name: 'prime numbers', is: 'a prime number', yes: 'Prime', no: 'Not prime', f: isPrime };
  const RULES = [EVEN, ODD, mult(3), mult(4), mult(5), fact(24), fact(36), SQ, PRIME];
  /** two rules, with the numbers 1 to 40 split into the four regions, each with at least k numbers */
  function two(r, k = 2, rules = RULES) {
    for (;;) {
      const [A, B] = r.shuffle(rules).slice(0, 2), g = (x, y) => r.shuffle(range(1, 40).filter((v) => A.f(v) === x && B.f(v) === y));
      const R = { a: g(true, false), ab: g(true, true), b: g(false, true), ne: g(false, false) };
      if (Object.values(R).every((l) => l.length >= k)) return { A, B, R };
    }
  }
  const rulesText = (S) => `A = ${S.A.name},  B = ${S.B.name}.`;
  const test = (v, R) => `${v} is ${R.f(v) ? '' : 'not '}${R.is}`;

  /* ---------- Venn diagram ---------- */
  function venn(d, S, o = {}) {
    const W = 60, cy = 21.5, rr = 14, x1 = 23, x2 = 37, sz = o.size || 8;
    d.poly([[0.5, 4], [W - 0.5, 4], [W - 0.5, 39], [0.5, 39]], { w: 0.3 });
    d.circle(x1, cy, rr, { w: 0.4 }); d.circle(x2, cy, rr, { w: 0.4 });
    d.text('A', x1 - 12, 7.5, { size: 8, bold: true }); d.text('B', x2 + 12, 7.5, { size: 8, bold: true });
    const col = (items, x) => items.forEach((p, i) => d.text(String(p), x, cy + (i - (items.length - 1) / 2) * 4.4, { size: sz }));
    col(S.a || [], 16); col(S.ab || [], 30); col(S.b || [], 44);
    const spots = [[4.5, 35.5], [55.5, 35.5], [4.5, 30.5], [55.5, 30.5]];
    (S.ne || []).forEach((p, i) => d.text(String(p), spots[i][0], spots[i][1], { size: sz }));
  }
  const V = (S, o = {}) => ({ w: 60, h: 40, draw: (d) => venn(d, S, o), alt: o.alt || `Venn diagram with two overlapping circles, A and B. A only: ${S.a.join(', ')}. Intersection: ${S.ab.join(', ')}. B only: ${S.b.join(', ')}. Outside the circles: ${S.ne.join(', ')}.` });

  /* ---------- 6.06.01 ---------- */
  play('6.06.01', {
    quick: {
      'which-region': (r) => {
        const S = two(r), at = r.pick(['a', 'ab', 'b']), v = S.R[at][0], L = { a: 'p', ab: 'q', b: 'r', ne: 's' };
        const [x1, x2] = at === 'ab' ? [['checked-one-rule', L.a, `${v} is also ${S.B.is}. Check both rules.`], ['checked-one-rule', L.b, `${v} is also ${S.A.is}. Check both rules.`]]
          : [['one-rule-in-overlap', L.ab, `The overlap is only for numbers that fit **both** rules. ${test(v, at === 'a' ? S.B : S.A)}.`], ['one-rule-outside', L.ne, `Outside is for numbers that fit **neither** rule. ${test(v, at === 'a' ? S.A : S.B)}.`]];
        return { q: `${rulesText(S)}\nIn which region does ${v} go?`, a: L[at], x: [x1, x2],
          diagram: V({ a: ['p'], ab: ['q'], b: ['r'], ne: ['s'] }, { size: 10 }),
          why: `${test(v, S.A)}. ${test(v, S.B)}. So it goes in ${at === 'ab' ? 'the intersection' : (at === 'a' ? 'A' : 'B') + ' only'}, region ${L[at]}.` };
      },
      'written-once': (r) => {
        // the same three options whether the number fits both rules or only one, so the number must be tested
        const S = two(r), both = r.chance(0.6), c = r.pick(['A', 'B']), v = both ? S.R.ab[0] : S.R[c.toLowerCase()][0], me = c === 'A' ? S.A : S.B, o = c === 'A' ? S.B : S.A;
        const twice = 'Twice, in A only and in B only', mid = 'Once, in the intersection', one = `Once, in ${c} only`, q = `${rulesText(S)}\nHow do you write ${v} in the Venn diagram?`;
        if (!both) return { q, a: one,
          x: [['one-rule-in-overlap', mid, `The intersection is only for numbers that fit both rules. ${test(v, o)}.`], ['written-twice', twice, `Each number is written once. ${test(v, o)}, so it is not in circle ${c === 'A' ? 'B' : 'A'} at all.`]],
          why: `${test(v, me)}. ${test(v, o)}. It fits only rule ${c}, so write it once, in ${c} only.` };
        return { q, a: mid,
          x: [['written-twice', twice, 'Each number is written once. The intersection is already inside both circles.'], ['checked-one-rule', one, `${v} is also ${o.is}, so it fits both rules.`]],
          why: `${test(v, S.A)} and it is ${S.B.is}. It fits both rules, so write it once, where the circles overlap.` };
      },
      'fits-neither': (r) => {
        const S = two(r), c = r.pick(['A', 'B']), one = r.chance(0.4), v = one ? S.R[c.toLowerCase()][0] : S.R.ne[0], me = c === 'A' ? S.A : S.B, o = c === 'A' ? S.B : S.A;
        if (one) return { q: `${rulesText(S)}\nWhere does ${v} go in the Venn diagram?`, a: `In ${c} only`,
          x: [['one-rule-outside', 'Outside both circles', `Outside is for numbers that fit neither rule. ${test(v, me)}.`], ['one-rule-in-overlap', 'In the intersection', `The intersection is for numbers that fit both rules. ${test(v, o)}.`]],
          why: `${test(v, me)}. ${test(v, o)}. It fits only rule ${c}, so it goes in ${c} only.` };
        return { q: `${rulesText(S)}\nWhere does ${v} go in the Venn diagram?`, a: 'Outside both circles',
          x: [['left-out', 'Nowhere, leave it out', 'Every number goes in the diagram. The space outside the circles is for numbers that fit neither rule.'], ['neither-in-overlap', 'In the intersection', `The intersection is for numbers that fit both rules. ${v} fits neither.`]],
          why: `${test(v, S.A)}. ${test(v, S.B)}. It fits neither rule, so write it inside the rectangle but outside the circles.` };
      },
      'which-number-in-both': (r) => {
        const S = two(r), [a, b, c] = [S.R.ab[0], S.R.a[0], S.R.b[0]];
        return { q: `${rulesText(S)}\nWhich number goes in the intersection?`, a: String(a),
          x: [['fits-a-only', String(b), `${test(b, S.B)}, so it goes in A only.`], ['fits-b-only', String(c), `${test(c, S.A)}, so it goes in B only.`]],
          why: `${test(a, S.A)} and it is ${S.B.is}. Both rules are true, so it goes in the intersection.` };
      },
      'find-the-rule': (r) => {
        const k = r.pick([3, 5, 7]), odd = r.shuffle([1, 3, 5].map((i) => i * k)), ev = r.shuffle([2, 4, 6].map((i) => i * k).filter((v) => v <= 42));
        const none = (e) => r.shuffle(range(1, 40).filter((v) => v % k && (v % 2 === 0) === e)).slice(0, 2).sort((x, y) => x - y);
        const evenA = r.chance(0.5), up = (l, n) => l.slice(0, n).sort((x, y) => x - y); // A is even or odd numbers, so neither wrong rule is always there
        const S = { a: none(evenA), ab: up(evenA ? ev : odd, 2), b: up(evenA ? odd : ev, 3), ne: none(!evenA) }, oddOnes = evenA ? S.b : S.ab;
        return { q: `A = ${evenA ? 'even' : 'odd'} numbers.\nWhich rule fits set B?`, a: `Multiples of ${k}`, diagram: V(S),
          x: [['ignored-intersection', evenA ? 'Odd numbers' : 'Even numbers', `This misses ${spell(S.ab)}. They are in B too, and they are ${evenA ? 'even' : 'odd'}.`], ['used-part-of-circle', `Multiples of ${2 * k}`, `This misses ${spell(oddOnes)}. They are in B too.`]],
          why: `Set B is the whole circle: ${list(S.b.concat(S.ab))}. They are all multiples of ${k}.` };
      },
      'wrong-place': (r) => {
        const S = two(r, 3), [from, to] = r.pick([['ab', 'a'], ['ab', 'b'], ['a', 'ab'], ['b', 'ab'], ['ne', 'a'], ['ne', 'b']]), P = {};
        for (const k of ['a', 'ab', 'b', 'ne']) P[k] = S.R[k].slice(0, k === from ? 3 : k === to ? 1 : 2); // two numbers in every region once one has moved
        const v = P[from][0];
        const nm = { a: 'in A only', ab: 'in the intersection', b: 'in B only', ne: 'outside the circles' }, others = ['ab', 'a', 'b', 'ne'].filter((k) => k !== from).map((k) => P[k][0]);
        const [w1, w2] = r.shuffle(others).slice(0, 2), D = {}; for (const k of Object.keys(P)) D[k] = P[k].filter((x) => x !== v).concat(k === to ? [v] : []).sort((x, y) => x - y);
        const okText = (w) => `${test(w, S.A)}. ${test(w, S.B)}. So it is in the right place.`;
        return { q: `${rulesText(S)}\nOne number is in the wrong place. Which one?`, a: String(v), diagram: V(D),
          x: [['checked-one-rule', String(w1), okText(w1)], ['checked-one-rule-2', String(w2), okText(w2)]],
          why: `${test(v, S.A)}. ${test(v, S.B)}. So ${v} should be ${nm[from]}.` };
      },
    },
    spot: {
      'one-rule-in-overlap': (r) => {
        const S = two(r), v = S.R.a[0];
        return { q: `${rulesText(S)}\nWhere does ${v} go in the Venn diagram?`, lines: [test(v, S.A), maybe(r, test(v, S.B)), ['It fits one rule, so it goes in the overlap'], `Answer: the intersection`], got: 'the intersection', a: 'A only',
          why: 'The overlap is only for numbers that fit both rules.', fix: [`${test(v, S.A)}. ${test(v, S.B)}.`, 'It fits only rule A', 'Answer: A only'] };
      },
      'written-twice': (r) => {
        const S = two(r), v = S.R.ab[0];
        return { q: `${rulesText(S)}\nWhere does ${v} go in the Venn diagram?`, lines: [test(v, S.A), test(v, S.B), maybe(r, 'It fits both rules'), ['Answer: write it in A only and in B only']], got: 'in A only and in B only', a: 'in the intersection',
          why: 'Each number is written once. Numbers that fit both rules go where the circles overlap.', fix: ['It fits both rules', 'Answer: write it once, in the intersection'] };
      },
      'factor-or-multiple': (r) => {
        const n = r.pick([24, 36]), m = r.pick([2, 3]), v = n * m, B = r.pick([EVEN, mult(3), mult(4)]);
        return { q: `A = factors of ${n},  B = ${B.name}.\nWhere does ${v} go in the Venn diagram?`, lines: [[`${v} is a factor of ${n}`], test(v, B), maybe(r, 'It fits both rules'), 'Answer: the intersection'], got: 'the intersection', a: 'B only',
          why: `${v} is a multiple of ${n}, not a factor. A factor of ${n} divides into ${n} exactly, so it cannot be bigger than ${n}.`, fix: [`${v} is not a factor of ${n}`, test(v, B), 'Answer: B only'] };
      },
      'either-not-both': (r) => {
        const S = two(r, 2, [EVEN, ODD, mult(3), mult(4), mult(5), PRIME]), ab = S.R.ab.slice(0, 2), a = S.R.a.slice(0, 2), b = S.R.b.slice(0, r.int(1, 2));
        const all = r.shuffle([...ab, ...a, ...b]);
        return { q: `${rulesText(S)}\nNumbers: ${all.join(', ')}.\nWhich numbers go in the intersection?`, lines: [`${cap(S.A.name)}: ${list(a.concat(ab))}`, `${cap(S.B.name)}: ${list(b.concat(ab))}`, ['The intersection is every number in either list'], `Answer: ${list(all)}`], got: list(all), a: list(ab),
          why: 'The intersection is only for numbers that are in **both** lists.', fix: ['The intersection is the numbers in both lists', `Answer: ${list(ab)}`] };
      },
      'boundary': (r) => {
        const N = 5 * r.int(3, 9), B = r.pick([mult(5), N % 2 ? ODD : EVEN]), up = r.chance(0.5), w = up ? 'greater' : 'less';
        return { q: `A = numbers ${w} than ${N},  B = ${B.name}.\nWhere does ${N} go in the Venn diagram?`, lines: [...r.shuffle([test(N, B), [`${N} is ${w} than ${N}`]]), maybe(r, 'It fits both rules'), 'Answer: the intersection'], got: 'the intersection', a: 'B only',
          why: `${N} is equal to ${N}. It is not ${w} than ${N}, so it does not fit rule A.`, fix: [`${N} is not ${w} than ${N}`, test(N, B), 'Answer: B only'] };
      },
    },
  });

  /* ---------- 6.06.02 ---------- */
  const CTX = [
    { p: 'play football', q: 'play tennis', who: 'pupils', notq: 'do not play tennis', any: 'at least one of the sports' },
    { p: 'have a cat', q: 'have a dog', who: 'pupils', notq: 'do not have a dog', any: 'at least one of the pets' },
    { p: 'like apples', q: 'like bananas', who: 'children', notq: 'do not like bananas', any: 'at least one of the fruits' },
    { p: 'can swim', q: 'can ride a bike', who: 'children', notq: 'cannot ride a bike', any: 'at least one of these things' },
    { p: 'play the piano', q: 'sing in the choir', who: 'pupils', notq: 'do not sing in the choir', any: 'at least one of these things' },
  ];
  const but = (c) => `${c.p} but ${c.notq}`;
  const setsText = (c) => `A: ${c.p}.  B: ${c.q}.`;
  const counts = (r) => { for (;;) { const C = { a: r.int(3, 12), ab: r.int(2, 9), b: r.int(3, 12), ne: r.int(1, 8) }; if (new Set(Object.values(C)).size === 4) return C; } };
  const VC = (C, o) => V({ a: [C.a], ab: [C.ab], b: [C.b], ne: [C.ne] }, Object.assign({ size: 10 }, o));
  const tot = (C) => C.a + C.ab + C.b + C.ne;
  play('6.06.02', {
    quick: {
      'whole-set': (r) => {
        const c = r.pick(CTX), C = counts(r), A = r.chance(0.5), o = A ? C.a : C.b;
        return { q: `${setsText(c)}\nHow many ${c.who} ${A ? c.p : c.q}?`, a: String(o + C.ab), diagram: VC(C),
          x: [['missed-intersection', String(o), `This is ${A ? 'A' : 'B'} only. The ${C.ab} in the intersection ${A ? c.p : c.q} too.`], ['counted-both-circles', String(C.a + C.ab + C.b), `This counts everyone in both circles, not just set ${A ? 'A' : 'B'}.`]],
          why: `Number in set ${A ? 'A' : 'B'} = ${A ? 'A' : 'B'} only + both = ${o} + ${C.ab} = ${o + C.ab}.` };
      },
      'one-but-not-other': (r) => {
        const c = r.pick(CTX), C = counts(r);
        return { q: `${setsText(c)}\nHow many ${c.who} ${but(c)}?`, a: String(C.a), diagram: VC(C),
          x: [['included-both', String(C.a + C.ab), `This includes the ${C.ab} in the intersection, and they ${c.q}.`], ['included-outside', String(C.a + C.ne), `This adds the ${C.ne} outside the circles. Nobody outside the circles is in set A.`]],
          why: `They are in circle A but not in circle B. That is the A only region: ${C.a}.` };
      },
      'not-in-b': (r) => {
        const c = r.pick(CTX), C = counts(r); if (C.ne === 1) return null; // "The 1 outside ... do not"
        return { q: `${setsText(c)}\nHow many ${c.who} ${c.notq}?`, a: String(C.a + C.ne), diagram: VC(C),
          x: [['forgot-outside', String(C.a), `The ${C.ne} outside the circles ${c.notq} either.`], ['forgot-a-only', String(C.ne), `The ${C.a} in A only are not in circle B, so count them too.`]],
          why: `Count everyone who is not in circle B: A only + neither = ${C.a} + ${C.ne} = ${C.a + C.ne}.` };
      },
      'total': (r) => {
        const c = r.pick(CTX), C = counts(r), T = tot(C);
        return { q: `${setsText(c)}\nHow many ${c.who} are there altogether?`, a: String(T), diagram: VC(C),
          x: [['forgot-outside', String(T - C.ne), `The ${C.ne} outside the circles count in the total too.`], ['counted-both-twice', String(T + C.ab), `This counts the ${C.ab} in the intersection twice.`]],
          why: `Add every region once: ${C.a} + ${C.ab} + ${C.b} + ${C.ne} = ${T}.` };
      },
      'missing-region': (r) => {
        const c = r.pick(CTX), C = counts(r), T = tot(C), h = r.pick(['a', 'ab', 'b']), o = ['a', 'ab', 'b'].filter((k) => k !== h).map((k) => C[k]), S = Object.assign({}, C, { [h]: '?' }), sum = o[0] + o[1] + C.ne;
        return { q: `There are ${T} ${c.who}. ${setsText(c)}\nWhat is the missing number?`, a: String(C[h]), diagram: VC(S),
          x: [['forgot-outside', String(C[h] + C.ne), `This forgets the ${C.ne} outside the circles.`], ['did-not-subtract', String(sum), `This is the total of the numbers you can see. Now take it away from ${T}.`]],
          why: `${o[0]} + ${o[1]} + ${C.ne} = ${sum}. Then ${T} − ${sum} = ${C[h]}.` };
      },
      'both-from-totals': (r) => {
        const c = r.pick(CTX), C = counts(r), T = tot(C), nA = C.a + C.ab, nB = C.b + C.ab; if (C.ab <= C.ne || nA === nB) return null;
        return { q: `There are ${T} ${c.who}. ${nA} ${c.p}, ${nB} ${c.q} and ${C.ne} ${C.ne === 1 ? 'is' : 'are'} in neither group.\nHow many are in both groups?`, a: String(C.ab),
          x: [['forgot-neither', String(C.ab - C.ne), `This is ${nA} + ${nB} − ${T}. Take the ${C.ne} in neither group away from ${T} first.`], ['found-one-set-only', String(C.b), `This is ${T - C.ne} − ${nA}: the number who ${c.q} but are not in the first group.`]],
          why: `${T} − ${C.ne} = ${T - C.ne} are in at least one group. ${nA} + ${nB} = ${nA + nB}, which counts "both" twice. ${nA + nB} − ${T - C.ne} = ${C.ab}.` };
      },
      'exactly-one': (r) => {
        const c = r.pick(CTX), C = counts(r), z = C.a + C.b;
        return { q: `${setsText(c)}\nHow many ${c.who} are in **exactly one** of the sets?`, a: String(z), diagram: VC(C),
          x: [['included-both', String(z + C.ab), `This includes the ${C.ab} in the intersection. They are in two sets.`], ['counted-one-side', String(C.a), `This is A only. The ${C.b} in B only are in exactly one set too.`]],
          why: `Exactly one set means A only or B only: ${C.a} + ${C.b} = ${z}.` };
      },
    },
    spot: {
      'counted-twice': (r) => {
        const c = r.pick(CTX), C = counts(r), T = tot(C), nA = C.a + C.ab, nB = C.b + C.ab; if (C.ne <= C.ab) return null;
        return { q: `There are ${T} ${c.who}. ${nA} ${c.p}, ${nB} ${c.q} and ${C.ab} are in both groups.\nHow many are in neither group?`, lines: [[`In at least one group: ${nA} + ${nB} = ${nA + nB}`], `Neither = ${T} − ${nA + nB}`, `= ${T - nA - nB}`], got: String(T - nA - nB), a: String(C.ne),
          why: `${nA} + ${nB} counts the ${C.ab} who are in both groups twice. Take ${C.ab} away once.`, fix: [`${nA} + ${nB} − ${C.ab} = ${nA + nB - C.ab} are in at least one group`, `Neither = ${T} − ${nA + nB - C.ab} = ${C.ne}`] };
      },
      'only-part-of-the-set': (r) => {
        const c = r.pick(CTX), C = counts(r);
        return { q: `${setsText(c)}\nHow many ${c.who} ${c.p}?`, diagram: VC(C), lines: [`Look at circle A`, maybe(r, `A only is ${C.a}`), [`Number in set A = ${C.a}`], `Answer: ${C.a}`], got: String(C.a), a: String(C.a + C.ab),
          why: `Set A is the whole circle, so it includes the ${C.ab} in the intersection.`, fix: [`Number in set A = ${C.a} + ${C.ab} = ${C.a + C.ab}`, `Answer: ${C.a + C.ab}`] };
      },
      'forgot-outside': (r) => {
        const c = r.pick(CTX), C = counts(r), T = tot(C), i = C.a + C.ab + C.b;
        return { q: `${setsText(c)}\nHow many ${c.who} are there altogether?`, diagram: VC(C), lines: [`Set A: ${C.a} + ${C.ab} = ${C.a + C.ab}`, maybe(r, `B only: ${C.b}`), [`Total = ${C.a + C.ab} + ${C.b} = ${i}`]], got: String(i), a: String(T),
          why: `The ${C.ne} outside the circles ${C.ne === 1 ? 'was' : 'were'} left out. They count in the total too.`, fix: [`Total = ${C.a + C.ab} + ${C.b} + ${C.ne} = ${T}`] };
      },
      'neither-not-removed': (r) => {
        const c = r.pick(CTX), C = counts(r), T = tot(C), nA = C.a + C.ab, nB = C.b + C.ab, s = nA + nB; if (C.ab <= C.ne) return null;
        return { q: `There are ${T} ${c.who}. ${nA} ${c.p}, ${nB} ${c.q} and ${C.ne} ${C.ne === 1 ? 'is' : 'are'} in neither group.\nHow many are in both groups?`, lines: [`${nA} + ${nB} = ${s}, which counts "both" twice`, [`At least one group = ${T}`], `Both = ${s} − ${T}`, `= ${C.ab - C.ne}`], got: String(C.ab - C.ne), a: String(C.ab),
          why: `${C.ne} of the ${T} ${c.who} ${C.ne === 1 ? 'is' : 'are'} in neither group, so fewer than ${T} are in at least one group.`, fix: [`At least one group = ${T} − ${C.ne} = ${T - C.ne}`, `Both = ${s} − ${T - C.ne} = ${C.ab}`] };
      },
      'exactly-one': (r) => {
        const c = r.pick(CTX), C = counts(r), z = C.a + C.b;
        return { q: `${setsText(c)}\nHow many ${c.who} are in **exactly one** of the sets?`, diagram: VC(C), lines: [['Exactly one set means everyone in the circles'], `${C.a} + ${C.ab} + ${C.b} = ${z + C.ab}`, maybe(r, `Answer: ${z + C.ab}`)], got: String(z + C.ab), a: String(z),
          why: `The ${C.ab} in the intersection are in two sets, not exactly one.`, fix: ['Exactly one set means A only or B only', `${C.a} + ${C.b} = ${z}`] };
      },
    },
  });

  /* ---------- two-way tables ---------- */
  const full = (vals) => { const rows = vals.map((row) => row.concat([row.reduce((a, v) => a + v, 0)])); return rows.concat([rows[0].map((_, j) => rows.reduce((a, row) => a + row[j], 0))]); };
  /** T = full table; marks: { 'i,j': text } replaces a number ('' for a gap) */
  function table(T, rn, cn, marks = {}) {
    const cw = 14, rh = 6.5, W = cw * (cn.length + 2), rows = [['', ...cn, 'Total'], ...T.map((row, i) => [i === T.length - 1 ? 'Total' : rn[i], ...row.map((v, j) => (`${i},${j}` in marks ? marks[`${i},${j}`] : String(v)))])], H = rh * rows.length;
    return { w: W + 1, h: H + 1, alt: 'Two-way table. ' + rows.slice(1).map((row) => `${row[0]}: ` + row.slice(1).map((v, j) => `${j < cn.length ? cn[j] : 'Total'} ${v || 'empty'}`).join(', ')).join('. ') + '.',
      draw: (d) => {
        for (let i = 0; i <= rows.length; i++) d.line(0.5, 0.5 + i * rh, 0.5 + W, 0.5 + i * rh, { w: 0.25 });
        for (let j = 0; j <= cn.length + 2; j++) d.line(0.5 + j * cw, 0.5, 0.5 + j * cw, 0.5 + H, { w: 0.25 });
        rows.forEach((row, i) => row.forEach((c, j) => c && d.text(c, 0.5 + (j + 0.5) * cw, 0.5 + (i + 0.5) * rh, { size: 8, bold: i === 0 || j === 0 })));
      } };
  }
  const WAYS = ['Walk', 'Car', 'Bus'], RN = ['Boys', 'Girls'], VB = ['walk', 'come by car', 'come by bus'];
  const travel = (r) => { for (;;) { const T = full([0, 1].map(() => [r.int(3, 14), r.int(3, 14), r.int(3, 14)])); if (new Set(T.flat()).size === 12) return T; } };
  const TQ = 'The table shows how pupils travel to school.';
  play('6.06.03', {
    quick: {
      'read-a-cell': (r) => {
        const T = travel(r), i = r.int(0, 1), [j, k] = r.shuffle([0, 1, 2]);
        return { q: `${TQ}\nHow many ${RN[i].toLowerCase()} ${VB[j]}?`, a: String(T[i][j]), diagram: table(T, RN, WAYS),
          x: [['wrong-row', String(T[1 - i][j]), `This is the number of ${RN[1 - i].toLowerCase()} who ${VB[j]}.`], ['wrong-column', String(T[i][k]), `This is the number of ${RN[i].toLowerCase()} who ${VB[k]}. Check the column heading.`]],
          why: `Find the ${RN[i]} row and the ${WAYS[j]} column. They meet at ${T[i][j]}.` };
      },
      'column-total': (r) => {
        const T = travel(r), j = r.int(0, 2), i = r.int(0, 1);
        return { q: `${TQ}\nHow many pupils ${VB[j]} altogether?`, a: String(T[2][j]), diagram: table(T, RN, WAYS, { [`2,${j}`]: '' }),
          x: [['one-row-only', String(T[i][j]), `This counts only the ${RN[i].toLowerCase()}. Pupils means boys and girls.`], ['read-across', String(T[i][3]), `This is the total for the ${RN[i]} row. Add down the ${WAYS[j]} column.`]],
          why: `Add down the ${WAYS[j]} column: ${T[0][j]} + ${T[1][j]} = ${T[2][j]}.` };
      },
      'missing-cell': (r) => {
        const T = travel(r), i = r.int(0, 1), j = r.int(0, 2), [k, l] = [0, 1, 2].filter((x) => x !== j), s = T[i][k] + T[i][l];
        return { q: `${TQ}\nWhat is the missing number?`, a: String(T[i][j]), diagram: table(T, RN, WAYS, { [`${i},${j}`]: '?', [`2,${j}`]: '' }),
          x: [['subtracted-one-only', String(T[i][3] - T[i][k]), `This only takes away the ${T[i][k]}. Take away the ${T[i][l]} as well.`], ['did-not-subtract', String(s), `This is ${T[i][k]} + ${T[i][l]}. Now take it away from the row total, ${T[i][3]}.`]],
          why: `The ${RN[i]} row adds up to ${T[i][3]}. So the missing number is ${T[i][3]} − ${T[i][k]} − ${T[i][l]} = ${T[i][j]}.` };
      },
      'which-gap-waits': (r) => {
        // three gaps in a chain: the two ends are alone in a row or a column, the middle one is not
        const T = travel(r), R = r.shuffle([0, 1, 2]), C = r.shuffle([0, 1, 2, 3]), byRow = r.chance(0.5), L = r.shuffle(['p', 'q', 'r']);
        const chain = byRow ? [[R[0], C[0]], [R[0], C[1]], [R[1], C[1]]] : [[R[0], C[0]], [R[1], C[0]], [R[1], C[1]]]; // ends 0 and 2
        const marks = {}; chain.forEach(([i, j], n) => { marks[`${i},${j}`] = L[n]; });
        const rn = (i) => (i === 2 ? 'Total' : RN[i]) + ' row', cn = (j) => (j === 3 ? 'Total' : WAYS[j]) + ' column', [e0, , e2] = byRow ? [cn(C[0]), 0, rn(R[1])] : [rn(R[0]), 0, cn(C[1])];
        return { q: 'You can work out two of the gaps p, q and r straight away.\nWhich gap must wait?', a: L[1], diagram: table(T, RN, WAYS, marks),
          x: [['missed-single-gap', L[0], `${L[0]} is the only gap in the ${e0}, so you can fill it straight away.`], ['missed-single-gap-2', L[2], `${L[2]} is the only gap in the ${e2}, so you can fill it straight away.`]],
          why: `There is another gap in the same row as ${L[1]}, and another in the same column. Fill the others first.` };
      },
      'how-many-more': (r) => {
        const T = travel(r), [j, k] = r.shuffle([0, 1, 2]), i = r.int(0, 1), a = T[2][j] - T[2][k], b = T[i][j] - T[i][k]; if (a <= 0 || b <= 0) return null;
        return { q: `${TQ}\nHow many more pupils ${VB[j]} than ${VB[k]}?`, a: String(a), diagram: table(T, RN, WAYS),
          x: [['one-row-only', String(b), `This compares only the ${RN[i].toLowerCase()}. Pupils means boys and girls, so use the totals.`], ['did-not-compare', String(T[2][j]), `This is how many ${VB[j]}. "How many more" means find the difference.`]],
          why: `Use the column totals: ${T[2][j]} − ${T[2][k]} = ${a}.` };
      },
      'from-words': (r) => {
        const T = full([[r.int(4, 14), r.int(4, 14)], [r.int(4, 14), r.int(4, 14)]]), [b1, b2, B] = T[0], [g1] = T[1], W = T[2][0], G = T[2][2]; if (new Set([g1, G - W, b2]).size < 3) return null;
        return { q: `There are ${G} pupils and ${B} of them are boys. ${W} pupils have a packed lunch, and ${b1} of these are boys.\nHow many **girls** have a packed lunch?`, a: String(g1),
          x: [['subtracted-from-everyone', String(G - W), `This is ${G} − ${W}: the pupils who do not have a packed lunch.`], ['found-other-boys', String(b2), `This is ${B} − ${b1}: the boys who do not have a packed lunch.`]],
          why: `In the packed lunch column, boys + girls = ${W}. So girls = ${W} − ${b1} = ${g1}.` };
      },
    },
    spot: {
      'subtracted-one-only': (r) => {
        const T = travel(r), i = r.int(0, 1), j = r.int(0, 2), [k, l] = r.shuffle([0, 1, 2].filter((x) => x !== j)), g = T[i][3] - T[i][k], nm = `${RN[i]} who ${VB[j]}`;
        return { q: `${TQ}\nHow many ${RN[i].toLowerCase()} ${VB[j]}?`, diagram: table(T, RN, WAYS, { [`${i},${j}`]: '', [`2,${j}`]: '' }), lines: [maybe(r, `The ${RN[i]} total is ${T[i][3]}`), [`${nm} = ${T[i][3]} − ${T[i][k]}`], `Answer: ${g}`], got: String(g), a: String(T[i][j]),
          why: `The ${T[i][l]} ${RN[i].toLowerCase()} who ${VB[l]} must be taken away too.`, fix: [`${nm} = ${T[i][3]} − ${T[i][k]} − ${T[i][l]}`, `Answer: ${T[i][j]}`] };
      },
      'added-all-totals': (r) => {
        const T = full([[r.int(4, 14), r.int(4, 14)], [r.int(4, 14), r.int(4, 14)]]), G = T[2][2];
        return { q: 'The table shows the fruit some pupils chose.\nHow many pupils are there altogether?', diagram: table(T, RN, ['Apple', 'Banana'], { '2,2': '' }), lines: [`Row totals: ${T[0][2]} and ${T[1][2]}`, maybe(r, `Column totals: ${T[2][0]} and ${T[2][1]}`), [`Grand total = ${T[0][2]} + ${T[1][2]} + ${T[2][0]} + ${T[2][1]}`], `= ${2 * G}`], got: String(2 * G), a: String(G),
          why: 'This counts every pupil twice. Add the row totals **or** the column totals, not both.', fix: [`Grand total = ${T[0][2]} + ${T[1][2]} = ${G}`, `Check: ${T[2][0]} + ${T[2][1]} = ${G}`] };
      },
      'wrong-column': (r) => {
        const T = travel(r), [j, k] = r.shuffle([0, 1, 2]), a = T[1][j] - T[0][j], g = T[1][k] - T[0][j]; if (a <= 0 || g <= 0) return null;
        const first = r.chance(0.6), girls = [`Girls who ${VB[j]}: ${T[1][k]}`], boys = `Boys who ${VB[j]}: ${T[0][j]}`;
        return { q: `${TQ}\nHow many more girls than boys ${VB[j]}?`, diagram: table(T, RN, WAYS), lines: [...(first ? [girls, boys] : [boys, girls]), `${T[1][k]} − ${T[0][j]} = ${g}`], got: String(g), a: String(a),
          why: `${T[1][k]} is in the ${WAYS[k]} column. The number of girls who ${VB[j]} is ${T[1][j]}.`, fix: [`Girls who ${VB[j]}: ${T[1][j]}`, `${T[1][j]} − ${T[0][j]} = ${a}`] };
      },
      'one-row-for-everyone': (r) => {
        const T = travel(r), [j, k] = r.shuffle([0, 1, 2]), i = r.int(0, 1), a = T[2][j] - T[2][k], g = T[i][j] - T[2][k]; if (a <= 0 || g <= 0) return null;
        return { q: `${TQ}\nHow many more pupils ${VB[j]} than ${VB[k]}?`, diagram: table(T, RN, WAYS), lines: [[`Pupils who ${VB[j]}: ${T[i][j]}`], `Pupils who ${VB[k]}: ${T[2][k]}`, `${T[i][j]} − ${T[2][k]} = ${g}`], got: String(g), a: String(a),
          why: `${T[i][j]} is only the ${RN[i].toLowerCase()}. Pupils means boys and girls, so use the total.`, fix: [`Pupils who ${VB[j]}: ${T[2][j]}`, `${T[2][j]} − ${T[2][k]} = ${a}`] };
      },
      'mixed-row-and-column': (r) => {
        const T = full([[r.int(4, 14), r.int(4, 14)], [r.int(4, 14), r.int(4, 14)]]), G = T[2][2], g = T[2][0] + T[1][2]; if (g === G || T[2][0] === T[1][2]) return null;
        return { q: 'The table shows the fruit some pupils chose.\nHow many pupils are there altogether?', diagram: table(T, RN, ['Apple', 'Banana'], { '1,0': '', '1,2': '', '2,2': '' }), lines: [`Girls, apple: ${T[2][0]} − ${T[0][0]} = ${T[1][0]}`, `Girls total: ${T[1][0]} + ${T[1][1]} = ${T[1][2]}`, [`All pupils: ${T[2][0]} + ${T[1][2]} = ${g}`]], got: String(g), a: String(G),
          why: `This adds the Apple total to the Girls total, so girls who chose an apple are counted twice. Add the Boys total and the Girls total.`, fix: [`All pupils: ${T[0][2]} + ${T[1][2]} = ${G}`] };
      },
    },
  });

  /* ---------- Carroll diagrams ---------- */
  /** cells: [[yes/yes, no/yes], [yes/no, no/no]] (row = B, column = A), each an array */
  function carroll(A, B, cells, o = {}) {
    const hw = 29, cw = 28, hh = 7, ch = 11, W = hw + 2 * cw, H = hh + 2 * ch, sz = o.size || 8;
    return { w: W + 1, h: H + 1, alt: `Carroll diagram. Columns: ${A.yes}, ${A.no}. Rows: ${B.yes}, ${B.no}. ` + [[0, 0], [0, 1], [1, 0], [1, 1]].map(([i, j]) => `${i ? B.no : B.yes}, ${j ? A.no : A.yes}: ${cells[i][j].join(', ') || 'empty'}`).join('. ') + '.',
      draw: (d) => {
        d.poly([[0.5, 0.5], [W + 0.5, 0.5], [W + 0.5, H + 0.5], [0.5, H + 0.5]], { w: 0.3 });
        for (const x of [hw, hw + cw]) d.line(0.5 + x, 0.5, 0.5 + x, H + 0.5, { w: 0.3 });
        for (const y of [hh, hh + ch]) d.line(0.5, 0.5 + y, W + 0.5, 0.5 + y, { w: 0.3 });
        const hs = { size: 7.5, bold: true };
        d.text(A.yes, 0.5 + hw + cw / 2, 0.5 + hh / 2, hs); d.text(A.no, 0.5 + hw + 1.5 * cw, 0.5 + hh / 2, hs);
        d.text(B.yes, 0.5 + hw / 2, 0.5 + hh + ch / 2, hs); d.text(B.no, 0.5 + hw / 2, 0.5 + hh + 1.5 * ch, hs);
        cells.forEach((row, i) => row.forEach((items, j) => d.text(items.join(', '), 0.5 + hw + (j + 0.5) * cw, 0.5 + hh + (i + 0.5) * ch, { size: sz })));
      } };
  }
  const CK = [['ab', 'b'], ['a', 'ne']]; // which region each box is
  const boxOf = (S) => (k) => `"${k === 'a' || k === 'ab' ? S.A.yes : S.A.no}" and "${k === 'b' || k === 'ab' ? S.B.yes : S.B.no}"`;
  const cells = (P) => CK.map((row) => row.map((k) => P[k]));
  const CROLL = [
    { A: { yes: 'Plays chess', no: 'No chess' }, B: { yes: 'Plays music', no: 'No music' }, p: 'play chess', q: 'play music', np: 'do not play chess', nq: 'do not play music' },
    { A: { yes: 'Has a cat', no: 'No cat' }, B: { yes: 'Has a dog', no: 'No dog' }, p: 'have a cat', q: 'have a dog', np: 'do not have a cat', nq: 'do not have a dog' },
    { A: { yes: 'Can swim', no: 'Cannot swim' }, B: { yes: 'Can skate', no: 'Cannot skate' }, p: 'can swim', q: 'can skate', np: 'cannot swim', nq: 'cannot skate' },
    { A: { yes: 'Walks', no: 'Does not walk' }, B: { yes: 'Packed lunch', no: 'No packed lunch' }, p: 'walk to school', q: 'have a packed lunch', np: 'do not walk to school', nq: 'do not have a packed lunch' },
  ];
  const kids = (C) => cells({ a: [C.a], ab: [C.ab], b: [C.b], ne: [C.ne] });
  const four = (r) => { for (;;) { const C = { a: r.int(2, 14), ab: r.int(2, 14), b: r.int(2, 14), ne: r.int(2, 14) }; if (new Set(Object.values(C)).size === 4) return C; } };
  play('6.06.04', {
    quick: {
      'which-box': (r) => {
        const S = two(r), at = r.pick(['a', 'ab', 'b', 'ne']), v = S.R[at][0], L = { ab: 'p', b: 'q', a: 'r', ne: 's' };
        const col = { ab: 'b', b: 'ab', a: 'ne', ne: 'a' }[at], row = { ab: 'a', a: 'ab', b: 'ne', ne: 'b' }[at];
        return { q: `Which box does ${v} go in?`, a: L[at], diagram: carroll(S.A, S.B, cells({ ab: ['p'], b: ['q'], a: ['r'], ne: ['s'] }), { size: 10 }),
          x: [['wrong-column', L[col], `Check the headings at the top. ${test(v, S.A)}.`], ['wrong-row', L[row], `Check the headings at the side. ${test(v, S.B)}.`]],
          why: `${test(v, S.A)}. ${test(v, S.B)}. So it goes in the box for ${boxOf(S)(at)}.` };
      },
      'which-number': (r) => {
        const S = two(r), at = r.pick(['a', 'b', 'ne']), P = { a: [''], ab: [''], b: [''], ne: [''] }; P[at] = ['?'];
        const [k1, k2] = { a: ['ab', 'ne'], b: ['ab', 'ne'], ne: ['a', 'b'] }[at], [v, w1, w2] = [S.R[at][0], S.R[k1][0], S.R[k2][0]];
        return { q: 'Which number can go in the ? box?', a: String(v), diagram: carroll(S.A, S.B, cells(P), { size: 10 }),
          x: [[`belongs-in-${k1}`, String(w1), `${test(w1, S.A)}. ${test(w1, S.B)}. It goes in the box for ${boxOf(S)(k1)}.`], [`belongs-in-${k2}`, String(w2), `${test(w2, S.A)}. ${test(w2, S.B)}. It goes in the box for ${boxOf(S)(k2)}.`]],
          why: `The box is for ${boxOf(S)(at)}. ${test(v, S.A)}. ${test(v, S.B)}.` };
      },
      'same-as-venn': (r) => {
        const S = two(r), P = {}; for (const k of ['a', 'ab', 'b', 'ne']) P[k] = S.R[k].slice(0, 2).sort((x, y) => x - y);
        const at = r.pick(['ab', 'ne', 'a', 'b']), nm = { ab: 'in the intersection', ne: 'outside both circles', a: 'in A only', b: 'in B only' }, [k1, k2] = { ab: ['ne', 'a'], ne: ['ab', 'b'], a: ['ab', 'b'], b: ['ab', 'a'] }[at];
        const note = (k) => `${spell(P[k])} fit ${k === 'ab' ? 'both rules' : k === 'ne' ? 'neither rule' : k === 'a' ? 'rule A but not rule B' : 'rule B but not rule A'}, so they go ${nm[k]}.`;
        return { q: `You draw a Venn diagram of the same numbers. ${rulesText(S)}\nWhich numbers go ${nm[at]}?`, a: spell(P[at]), diagram: carroll(S.A, S.B, cells(P)),
          x: [[`gave-${k1}`, spell(P[k1]), note(k1)], [`gave-${k2}`, spell(P[k2]), note(k2)]],
          why: `Look at the box for ${boxOf(S)(at)}. ${note(at)}` };
      },
      'opposite-heading': (r) => {
        const N = r.int(10, 50), up = r.chance(0.5);
        return { q: `One heading in a Carroll diagram is "${up ? 'More' : 'Less'} than ${N}".\nWhich heading must go with it?`, a: `"${N} or ${up ? 'less' : 'more'}"`,
          x: [['left-out-boundary', `"${up ? 'Less' : 'More'} than ${N}"`, `Then ${N} itself would have no box.`], ['overlapping-headings', `"${N} or ${up ? 'more' : 'less'}"`, `Then ${up ? N + 5 : N - 5} would fit both headings. Every number must have exactly one box.`]],
          why: `The two headings must be "yes" and "not". Numbers that are not ${up ? 'more' : 'less'} than ${N} are ${N} or ${up ? 'less' : 'more'}.` };
      },
      'how-many-not': (r) => {
        const c = r.pick(CROLL), C = four(r), col = r.chance(0.5), o = col ? C.b : C.a, wrong = col ? C.a + C.ne : C.b + C.ne;
        return { q: `The Carroll diagram shows some children.\nHow many children ${col ? c.np : c.nq}?`, a: String(o + C.ne), diagram: carroll(c.A, c.B, kids(C), { size: 10 }),
          x: [['one-box-only', String(C.ne), `This is only the children who ${c.np} and ${c.nq}. The other ${o} ${col ? c.np : c.nq} either.`], ['row-column-swap', String(wrong), `This is the number who ${col ? c.nq : c.np}. Use the "${col ? c.A.no : c.B.no}" ${col ? 'column' : 'row'}.`]],
          why: `Add the two boxes in the "${col ? c.A.no : c.B.no}" ${col ? 'column' : 'row'}: ${o} + ${C.ne} = ${o + C.ne}.` };
      },
      'missing-number': (r) => {
        const c = r.pick(CROLL), C = four(r), T = tot(C), h = r.pick(['a', 'ab', 'b', 'ne']), o = ['ab', 'b', 'a', 'ne'].filter((k) => k !== h).map((k) => C[k]), s = o[0] + o[1] + o[2];
        return { q: `The Carroll diagram shows ${T} children.\nWhat is the missing number?`, a: String(C[h]), diagram: carroll(c.A, c.B, kids(Object.assign({}, C, { [h]: '?' })), { size: 10 }),
          x: [['forgot-a-box', String(C[h] + o[2]), `This forgets to take away the ${o[2]}. Use all three boxes.`], ['did-not-subtract', String(s), `This is the total of the boxes you can see. Now take it away from ${T}.`]],
          why: `${o.join(' + ')} = ${s}. Then ${T} − ${s} = ${C[h]}.` };
      },
    },
    spot: {
      'left-out': (r) => {
        const S = two(r), v = S.R.ne[0];
        return { q: `Which box does ${v} go in?`, diagram: carroll(S.A, S.B, cells({ a: [''], ab: [''], b: [''], ne: [''] })), lines: [test(v, S.A), test(v, S.B), ['It fits neither rule, so it has no box'], maybe(r, 'Answer: leave it out, it has no box')], got: 'it has no box', a: `the box for ${boxOf(S)('ne')}`,
          why: 'Every number has exactly one box in a Carroll diagram. There is a box for numbers that fit neither rule.', fix: [`Use the "${S.A.no}" column and the "${S.B.no}" row`, `Answer: the box for ${boxOf(S)('ne')}`] };
      },
      'odd-means-prime': (r) => {
        const v = r.pick([1, 9, 15, 21, 25, 27, 33, 35, 39]), B = r.pick([ODD, EVEN, mult(3), mult(5)]), S = { A: PRIME, B }, k = B.f(v) ? ['ab', 'b'] : ['a', 'ne'], d = [3, 5].find((x) => v % x === 0);
        return { q: `Which box does ${v} go in?`, diagram: carroll(PRIME, B, cells({ a: [''], ab: [''], b: [''], ne: [''] })), lines: [...r.shuffle([[`${v} is a prime number`], test(v, B)]), `Answer: the box for ${boxOf(S)(k[0])}`], got: boxOf(S)(k[0]), a: boxOf(S)(k[1]),
          why: v === 1 ? '1 is not prime. A prime number has exactly two factors, and 1 has only one.' : `${v} is not prime, because ${v} = ${d} × ${v / d}. Not every odd number is prime.`, fix: [`${v} is not a prime number`, `Answer: the box for ${boxOf(S)(k[1])}`] };
      },
      'one-box-only': (r) => {
        const c = r.pick(CROLL), C = four(r);
        return { q: `The Carroll diagram shows some children.\nHow many children ${c.np}?`, diagram: carroll(c.A, c.B, kids(C), { size: 10 }), lines: [maybe(r, `Use the "${c.A.no}" column`), [`Children who ${c.np}: ${C.ne}`], `Answer: ${C.ne}`], got: String(C.ne), a: String(C.b + C.ne),
          why: `The ${C.b} children in the top box ${c.np} either. Both boxes in the column count.`, fix: [`Use both boxes in the "${c.A.no}" column`, `${C.b} + ${C.ne} = ${C.b + C.ne}`] };
      },
      'forgot-a-box': (r) => {
        const c = r.pick(CROLL), C = four(r), T = tot(C), h = r.pick(['a', 'ab', 'b', 'ne']), o = r.shuffle(['ab', 'b', 'a', 'ne'].filter((k) => k !== h).map((k) => C[k])), s = o[0] + o[1];
        return { q: `The Carroll diagram shows ${T} children.\nFind the missing number.`, diagram: carroll(c.A, c.B, kids(Object.assign({}, C, { [h]: '?' })), { size: 10 }), lines: [[`The other boxes add up to ${s}`], `${T} − ${s} = ${T - s}`, maybe(r, `Missing number: ${T - s}`)], got: String(T - s), a: String(C[h]),
          why: `This only adds ${o[0]} and ${o[1]}. The box with ${o[2]} was left out.`, fix: [`${o[0]} + ${o[1]} + ${o[2]} = ${s + o[2]}`, `${T} − ${s + o[2]} = ${C[h]}`] };
      },
      'row-for-column': (r) => {
        const c = r.pick(CROLL), C = four(r), P = C.ab + C.a, Q = C.ab + C.b, X = C.a + C.ne; if (X <= Q || P <= Q || X === P) return null;
        return { q: `The Carroll diagram shows some children.\nHow many more children ${c.p} than ${c.q}?`, diagram: carroll(c.A, c.B, kids(C), { size: 10 }), lines: [`${cap(c.q)}: ${C.ab} + ${C.b} = ${Q}`, [`${cap(c.p)}: ${C.a} + ${C.ne} = ${X}`], `${X} − ${Q} = ${X - Q}`], got: String(X - Q), a: String(P - Q),
          why: `This adds the bottom row. The children who ${c.p} are in the "${c.A.yes}" column.`, fix: [`${cap(c.p)}: ${C.ab} + ${C.a} = ${P}`, `${P} − ${Q} = ${P - Q}`] };
      },
    },
  });
})();
