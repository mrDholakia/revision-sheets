/* Quick test and Spot the mistake · Year 5 · Unit 5.16 Introduction to Ratio and Proportion */
(function () {
  const { play, maybe, fmt: F } = RS;
  const gcd = F.gcd;
  const rat = (...a) => a.join(' : ');
  const simp = (...a) => { const g = a.reduce((x, y) => gcd(x, y)); return a.map((x) => x / g); };
  const differ = (...v) => new Set(v.map(String)).size === v.length;
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  /** two different whole numbers with no common factor */
  const coprime = (r, lo, hi) => { let a, b; do { a = r.int(lo, hi); b = r.int(lo, hi); } while (a === b || gcd(a, b) !== 1); return [a, b]; };
  const two = (r) => { const A = r.name(); for (;;) { const B = r.name(); if (B !== A) return [A, B]; } };
  const commas = (v) => String(v).replace(/\B(?=(\d{3})+$)/g, ',');

  /* ---------- 5.16.01 What is a ratio ---------- */
  const BAG = [['red', 'blue'], ['black', 'white'], ['green', 'yellow'], ['pink', 'purple']], THING = ['counters', 'beads', 'marbles', 'buttons'];
  const PAIR = [['boys', 'girls', 'pupils'], ['cats', 'dogs', 'animals'], ['adults', 'children', 'people'], ['ducks', 'geese', 'birds'], ['apples', 'pears', 'fruits']];
  function necklace(r) {
    const [k1, k2] = r.pick([[1, 2], [2, 1], [2, 3], [3, 2], [1, 3], [3, 1], [1, 4], [4, 1]]), unit = k1 + k2, beads = [];
    for (let i = 0; i < (unit < 4 ? 3 : 2); i++) { for (let j = 0; j < k1; j++) beads.push(1); for (let j = 0; j < k2; j++) beads.push(0); }
    const x0 = 3.5 + 3, w = 2 * x0 + (beads.length - 1) * 6.4;
    return { k1, k2, unit, diagram: { w, h: 9, alt: `Beads on a string: ${beads.map((b) => (b ? 'black' : 'white')).join(', ')}.`, draw: (d) => {
      d.line(1, 4.5, w - 1, 4.5, { w: 0.3 }); beads.forEach((b, i) => d.circle(x0 + i * 6.4, 4.5, 2.7, { fill: b ? [40, 40, 40] : [255, 255, 255] }));
    } } };
  }
  play('5.16.01', {
    quick: {
      'write-the-ratio': (r) => {
        const [a, b] = coprime(r, 2, 9), [c1, c2] = r.pick(BAG), t = r.pick(THING);
        return { q: `A bag has ${a} ${c1} ${t} and ${b} ${c2} ${t}.\nWhat is the ratio of ${c2} to ${c1}?`, a: rat(b, a),
          x: [['wrong-order', rat(a, b), `This is ${c1} to ${c2}. Keep the same order as the question.`], ['part-to-total', rat(b, a + b), `This compares ${c2} with **all** the ${t}. Compare ${c2} with ${c1}.`]],
          why: `The question says ${c2} first, so the ratio is ${rat(b, a)}.` };
      },
      'fraction-from-a-ratio': (r) => {
        const [p, q] = coprime(r, 2, 9), [g1, g2, all] = r.pick(PAIR);
        return { q: `The ratio of ${g1} to ${g2} is ${rat(p, q)}.\nWhat fraction of the ${all} are ${g2}?`, a: F.frac(q, p + q),
          x: [['part-over-part', F.frac(q, p), `This compares ${g2} with ${g1}. For a fraction, divide by the total number of parts.`], ['fraction-of-the-other-part', F.frac(p, p + q), `This is the fraction that are ${g1}.`]],
          why: `There are ${p} + ${q} = ${p + q} parts in total, and ${q} of them are ${g2}.` };
      },
      'ratio-from-a-fraction': (r) => {
        const b = r.pick([5, 7, 8, 9, 10, 11, 12]), a = r.int(1, b - 1); if (gcd(a, b) !== 1 || 2 * a === b) return null;
        const club = r.pick(['club', 'choir', 'swimming team']);
        return { q: `In a ${club}, ${F.frac(a, b)} of the members are boys and the rest are girls.\nWhat is the ratio of boys to girls?`, a: rat(a, b - a),
          x: [['used-the-total', rat(a, b), `${b} is the total number of parts. Take away ${a} to find the parts that are girls.`], ['wrong-order', rat(b - a, a), 'This is girls to boys. Keep the same order as the question.']],
          why: `${a} out of ${b} parts ${a === 1 ? 'is' : 'are'} boys, so ${b} − ${a} = ${b - a} ${b - a === 1 ? 'part is' : 'parts are'} girls.` };
      },
      'what-it-means': (r) => {
        const [p, q] = coprime(r, 2, 9), [g1, g2, all] = r.pick(PAIR); if (q < p) return null;
        return { q: `The ratio of ${g1} to ${g2} is ${rat(p, q)}.\nWhich sentence is true?`, a: `For every ${p} ${g1} there are ${q} ${g2}`,
          x: [['wrong-order', `For every ${q} ${g1} there are ${p} ${g2}`, `${cap(g1)} come first in the question, so the first number, ${p}, is for ${g1}.`], ['part-to-total', `${p} out of every ${q} ${all} are ${g1}`, `There are ${p} + ${q} = ${p + q} parts in total, so it is ${p} out of every ${p + q}.`]],
          why: `${rat(p, q)} means ${p} ${g1} for every ${q} ${g2}, in the same order.` };
      },
      'find-the-other-part-first': (r) => {
        const [a, b] = coprime(r, 3, 12), N = a + b, [g1, g2] = r.pick([['boys', 'girls'], ['adults', 'children']]), where = r.pick(['on a bus', 'in a club', 'in a queue', 'in a choir']);
        return { q: `There are ${N} people ${where}. ${b} of them are ${g2} and the rest are ${g1}.\nWhat is the ratio of ${g1} to ${g2}?`, a: rat(a, b),
          x: [['used-the-total', rat(N, b), `${N} is everyone. First find how many are ${g1}.`], ['wrong-order', rat(b, a), `This is ${g2} to ${g1}. Keep the same order as the question.`]],
          why: `${N} − ${b} = ${a} ${g1}. So ${g1} to ${g2} is ${rat(a, b)}.` };
      },
      'repeating-pattern': (r) => {
        const P = necklace(r), reps = r.int(5, 12), N = P.unit * reps, bl = reps * P.k1; if (N % 2 || N / 2 === bl) return null;
        return { q: `A necklace repeats this pattern of black and white beads. It has ${N} beads.\nHow many beads are black?`, a: String(bl), diagram: P.diagram,
          x: [P.k1 === 1 ? ['counted-the-white-beads', String(N - bl), 'This is the number of white beads. The question asks for the black beads.'] : ['counted-the-repeats', String(reps), `This is how many times the pattern repeats. Each repeat has ${P.k1} black beads.`], ['said-half', String(N / 2), 'There are two colours, but they do not have the same number of beads.']],
          why: `Each repeat has ${P.k1} black and ${P.k2} white: ${P.unit} beads. ${N} ÷ ${P.unit} = ${reps}, and ${reps} × ${P.k1} = ${bl}.` };
      },
    },
    spot: {
      'part-over-part': (r) => {
        const [p, q] = coprime(r, 2, 9), [g1, g2, all] = r.pick(PAIR); if (q > p) return null;
        return { q: `The ratio of ${g1} to ${g2} is ${rat(p, q)}. What fraction of the ${all} are ${g2}?`, lines: [maybe(r, `${cap(g1)}: ${p} parts, ${g2}: ${q} parts`), [`There are ${p} parts in total`], `${q} of the parts are ${g2}`, `Fraction = ${F.frac(q, p)}`], got: F.frac(q, p), a: F.frac(q, p + q),
          why: `${p} is only the ${g1}. Add both numbers to find the total.`, fix: [`${p} + ${q} = ${p + q} parts in total`, `Fraction = ${F.frac(q, p + q)}`] };
      },
      'total-as-a-part': (r) => {
        const b = r.pick([5, 7, 8, 9, 10, 11, 12]), a = r.int(1, b - 1); if (gcd(a, b) !== 1 || 2 * a === b) return null;
        return { q: `In a club, ${F.frac(a, b)} of the members are boys and the rest are girls. Write the ratio of boys to girls.`, lines: [`${a} out of every ${b} members ${a === 1 ? 'is a boy' : 'are boys'}`, [`The girls are ${b} parts`], `Boys to girls = ${rat(a, b)}`], got: rat(a, b), a: rat(a, b - a),
          why: `${b} is the total, boys and girls together.`, fix: [`Girls: ${b} − ${a} = ${b - a} part${b - a === 1 ? '' : 's'}`, `Boys to girls = ${rat(a, b - a)}`] };
      },
      'wrong-order': (r) => {
        const [a, b] = coprime(r, 2, 9), [c1, c2] = r.pick(BAG), t = r.pick(THING);
        return { q: `A bag has ${a} ${c1} ${t} and ${b} ${c2} ${t}. Write the ratio of ${c2} to ${c1}.`, lines: [`${cap(c1)}: ${a}`, `${cap(c2)}: ${b}`, [`${cap(c2)} to ${c1} = ${rat(a, b)}`]], got: rat(a, b), a: rat(b, a),
          why: `The order matters. ${cap(c2)} comes first in the question.`, fix: [`${cap(c2)} to ${c1} = ${rat(b, a)}`] };
      },
      'counted-only-the-repeats': (r) => {
        const P = necklace(r), reps = r.int(4, 12), N = P.unit * reps; if (P.k1 === 1) return null;
        return { q: `A necklace repeats this pattern. It has ${N} beads. How many beads are black?`, diagram: P.diagram, lines: [maybe(r, `Each repeat has ${P.unit} beads`), `${N} ÷ ${P.unit} = ${reps} repeats`, ['There is 1 black bead in each repeat'], `So there are ${reps} black beads`], got: String(reps), a: String(reps * P.k1),
          why: `Look at the pattern: each repeat has ${P.k1} black beads.`, fix: [`${reps} × ${P.k1} = ${reps * P.k1}`] };
      },
    },
  });

  /* ---------- 5.16.02 Simplifying ratios ---------- */
  const UNITS = [
    { f: 100, bad: 10, s: (x) => `${x} cm`, b: (x) => `${x} m`, S: 'cm', B: 'm', xs: [10, 20, 30, 40, 50, 60, 80] },
    { f: 1000, bad: 100, s: (x) => `${x} g`, b: (x) => `${x} kg`, S: 'g', B: 'kg', xs: [100, 200, 300, 400, 500, 600, 800] },
    { f: 1000, bad: 100, s: (x) => `${x} ml`, b: (x) => `${x} litres`, S: 'ml', B: 'litres', xs: [100, 200, 300, 400, 500, 600, 800] },
    { f: 100, s: (x) => `${x}p`, b: (x) => `£${x}`, xs: [10, 20, 30, 40, 50, 60, 80] },
  ];
  play('5.16.02', {
    quick: {
      'simplest-form': (r) => {
        const [a, b] = coprime(r, 2, 9), h = r.pick([4, 6, 8, 9, 10, 12]), g = r.pick([2, 3, 4, 5, 6].filter((x) => h % x === 0 && x < h)), A = a * h, B = b * h, m = Math.min(A, B) - 1;
        return { q: `What is ${rat(A, B)} in its simplest form?`, a: rat(a, b), form: true,
          x: [['stopped-too-soon', rat(a * g, b * g), `This is equal to ${rat(A, B)}, but both parts can still be divided by ${g}.`], ['took-away-the-same', rat(A - m, B - m), `This takes ${m} from both parts. To simplify, divide both parts by the same number.`]],
          why: `The highest common factor of ${A} and ${B} is ${h}. ${A} ÷ ${h} = ${a} and ${B} ÷ ${h} = ${b}.` };
      },
      'different-units': (r) => {
        const U = r.pick(UNITS), x = r.pick(U.xs), B = r.int(2, 6), X = B * U.f, [p, q] = simp(x, X);
        const w = U.bad ? ['wrong-number-of-units', rat(...simp(x, B * U.bad)), `There are ${commas(U.f)} ${U.S} in 1 ${U.B === 'litres' ? 'litre' : U.B}, not ${U.bad}.`] : ['wrong-order', rat(q, p), 'The numbers are right, but they are in the wrong order.'];
        return { q: `Simplify the ratio ${U.s(x)} : ${U.b(B)}.`, a: rat(p, q), form: true,
          x: [['ignored-the-units', rat(...simp(x, B)), 'This uses the numbers without the units. Change both parts to the same unit first.'], w],
          why: `${U.b(B)} is ${U.s(commas(X))}, so the ratio is ${rat(x, commas(X))}. That simplifies to ${rat(p, q)}.` };
      },
      'three-parts': (r) => {
        const a = r.int(1, 6), b = r.int(1, 6), c = r.int(1, 7), h = r.pick([4, 6, 8, 9, 10]); if (gcd(gcd(a, b), c) !== 1 || !differ(a, b, c)) return null;
        const g = r.pick([2, 3, 4, 5].filter((x) => h % x === 0 && x < h)), i = r.int(0, 2), v = [a, b, c].map((x, j) => (j === i ? x * h : x));
        return { q: `What is ${rat(a * h, b * h, c * h)} in its simplest form?`, a: rat(a, b, c), form: true,
          x: [['left-one-part', rat(...v), `Only two parts were divided. Divide all three parts by ${h}.`], ['stopped-too-soon', rat(a * g, b * g, c * g), `All three parts can still be divided by ${g}.`]],
          why: `All three numbers are in the ${h} times table. Divide each one by ${h}.` };
      },
      'equivalent-ratio': (r) => {
        const [a, b] = coprime(r, 2, 7), k = r.int(3, 7), d = a * (k - 1); if (gcd(a + d, b + d) >= k) return null;
        return { q: `Which ratio is equivalent to ${rat(a, b)}?`, a: rat(a * k, b * k), form: true,
          x: [['added-the-same', rat(a + d, b + d), `This adds ${d} to both parts. Multiply both parts by the same number.`], ['wrong-order', rat(b * k, a * k), `This is equivalent to ${rat(b, a)}. The order matters.`]],
          why: `Multiply both parts by ${k}: ${a} × ${k} = ${a * k} and ${b} × ${k} = ${b * k}.` };
      },
      'divide-by-the-hcf': (r) => {
        const [a, b] = coprime(r, 2, 5), h = r.pick([6, 8, 9, 10, 12, 15]), fs = r.shuffle([2, 3, 4, 5, 6].filter((x) => h % x === 0 && x < h)), g = fs[0], g2 = fs[1];
        const small = (v) => ['used-a-smaller-factor', String(v), `Both parts divide by ${v}, but you get ${rat(a * h / v, b * h / v)}, which can be simplified again.`];
        return { q: `You want to simplify ${rat(a * h, b * h)} in **one** step.\nWhat do you divide both parts by?`, a: String(h),
          x: [small(g), g2 && r.chance(0.6) ? small(g2) : ['used-the-lowest-multiple', String(a * b * h), `${a * b * h} is the lowest common multiple. You need the highest common factor.`]],
          why: `The highest common factor of ${a * h} and ${b * h} is ${h}. You get ${rat(a, b)}.` };
      },
      'missing-number': (r) => {
        const [a, b] = coprime(r, 2, 7), k = r.int(3, 9), w = a * k + b - a; if (!differ(w, b * k, k) || w < 1) return null;
        return { q: `These ratios are equivalent. What is the missing number?\n${a} : ${b} = ${a * k} : ?`, a: String(b * k),
          x: [['added-the-same', String(w), `This adds ${a * k - a} to both parts. But ${a} was multiplied by ${k}, so multiply ${b} by ${k}.`], ['gave-the-multiplier', String(k), `${a} × ${k} = ${a * k} is right, but now multiply ${b} by ${k} too.`]],
          why: `${a} × ${k} = ${a * k}, so the other part is ${b} × ${k} = ${b * k}.` };
      },
    },
    spot: {
      'took-away-the-same': (r) => {
        const [a, b] = coprime(r, 2, 7), h = r.int(4, 12), A = a * h, B = b * h, C = A - h, D = B - h, g = gcd(C, D), [p, q] = simp(C, D); if (g === 1) return null;
        return { q: `Simplify ${rat(A, B)}.`, lines: [maybe(r, `Both parts are in the ${h} times table`), [`Take ${h} from each part: ${rat(A, B)} is the same as ${rat(C, D)}`], `Divide each part by ${g}: ${rat(p, q)}`], got: rat(p, q), a: rat(a, b),
          why: 'Taking the same number from both parts changes the ratio. Only divide.', fix: [`Divide both parts by ${h}`, `${rat(A, B)} simplifies to ${rat(a, b)}`] };
      },
      'ignored-the-units': (r) => {
        const U = r.pick(UNITS), x = r.pick(U.xs), B = r.int(2, 6), X = B * U.f, [p, q] = simp(x, X), g = gcd(x, B), [m, k] = simp(x, B);
        return { q: `Simplify the ratio ${U.s(x)} : ${U.b(B)}.`, lines: [[`${U.s(x)} : ${U.b(B)} is the same as ${rat(x, B)}`], g > 1 ? `Divide both parts by ${g}` : `${x} and ${B} have no common factor except 1`, `Answer: ${rat(m, k)}`], got: rat(m, k), a: rat(p, q),
          why: 'The units are different. Change both parts to the same unit first.', fix: [`${U.b(B)} is ${U.s(commas(X))}`, `${rat(x, commas(X))} simplifies to ${rat(p, q)}`] };
      },
      'divided-by-different-numbers': (r) => {
        const [a, b] = coprime(r, 2, 7), h = r.pick([6, 8, 10, 12]), A = a * h, B = b * h, fs = (n) => [2, 3, 4, 5, 6, 8, 9, 10].filter((x) => n % x === 0 && x < n), u = r.pick(fs(A)), v = r.pick(fs(B)), c = A / u, d = B / v;
        if (u === v || c === d || c > 12 || d > 12 || gcd(c, d) !== 1) return null;
        return { q: `Simplify ${rat(A, B)}.`, lines: [`${A} ÷ ${u} = ${c}`, `${B} ÷ ${v} = ${d}`, [`So ${rat(A, B)} simplifies to ${rat(c, d)}`]], got: rat(c, d), a: rat(a, b),
          why: `The parts were divided by different numbers, ${u} and ${v}. Divide both by the same number.`, fix: [`${A} ÷ ${h} = ${a} and ${B} ÷ ${h} = ${b}`, `${rat(A, B)} simplifies to ${rat(a, b)}`] };
      },
      'stopped-too-soon': (r) => {
        const [a, b] = coprime(r, 2, 7), g = r.pick([2, 3, 5]), u = r.pick([2, 3, 4]), A = a * g * u, B = b * g * u;
        return { q: `Write ${rat(A, B)} in its simplest form.`, lines: [`Divide both parts by ${u}`, maybe(r, `${A} ÷ ${u} = ${a * g} and ${B} ÷ ${u} = ${b * g}`), [`${a * g} and ${b * g} have no common factor except 1`], `Answer: ${rat(a * g, b * g)}`], got: rat(a * g, b * g), a: rat(a, b),
          why: `${a * g} and ${b * g} can both be divided by ${g}.`, fix: [`${a * g} ÷ ${g} = ${a} and ${b * g} ÷ ${g} = ${b}`, `Answer: ${rat(a, b)}`] };
      },
      'left-one-part': (r) => {
        const a = r.int(1, 6), b = r.int(1, 6), c = r.int(1, 7), h = r.int(3, 9); if (gcd(a, b) !== 1 || !differ(a, b, c) || gcd(gcd(a, b), c) !== 1) return null;
        return { q: `Simplify ${rat(a * h, b * h, c * h)}.`, lines: [`All three parts are in the ${h} times table`, `${a * h} ÷ ${h} = ${a} and ${b * h} ÷ ${h} = ${b}`, [`${rat(a * h, b * h, c * h)} simplifies to ${rat(a, b, c * h)}`]], got: rat(a, b, c * h), a: rat(a, b, c),
          why: `The last part was not divided. Divide all three parts by ${h}.`, fix: [`${c * h} ÷ ${h} = ${c}`, `${rat(a * h, b * h, c * h)} simplifies to ${rat(a, b, c)}`] };
      },
      'wrong-number-of-units': (r) => {
        const U = r.pick(UNITS.filter((u) => u.bad)), x = r.pick(U.xs), B = r.int(2, 6), W = B * U.bad, X = B * U.f, g = gcd(x, W), [m, k] = simp(x, W), [p, q] = simp(x, X); if (g === 1 || m === k) return null;
        return { q: `Simplify the ratio ${U.s(x)} : ${U.b(B)}.`, lines: [maybe(r, `Change both parts to ${U.S}`), [`${U.b(B)} is ${U.s(W)}`], `${rat(x, W)}, then divide both parts by ${g}`, `Answer: ${rat(m, k)}`], got: rat(m, k), a: rat(p, q),
          why: `There are ${commas(U.f)} ${U.S} in 1 ${U.B === 'litres' ? 'litre' : U.B}, not ${U.bad}.`, fix: [`${U.b(B)} is ${U.s(commas(X))}`, `${rat(x, commas(X))} simplifies to ${rat(p, q)}`] };
      },
    },
  });

  /* ---------- 5.16.03 Solving ratio problems ---------- */
  const FOOD = [['soup', 'carrots'], ['stew', 'potatoes'], ['pasta sauce', 'tomatoes'], ['apple crumble', 'apples']];
  const HERD = [['cats', 'dogs'], ['red cars', 'blue cars'], ['ducks', 'geese'], ['roses', 'tulips']];
  function people(r) { const p = r.pick([2, 4, 5, 6]), q = r.int(3, 12); return q > p && q !== 2 * p ? { p, q } : null; }
  play('5.16.03', {
    quick: {
      'share-an-amount': (r) => {
        const [a, b] = coprime(r, 2, 7), u = r.int(3, 12), T = (a + b) * u, [A, B] = two(r), w = T / b; if (w % 1 || !differ(b * u, a * u, w)) return null;
        return { q: `${A} and ${B} share £${T} in the ratio ${rat(a, b)}.\nHow much does ${B} get?`, a: `£${b * u}`,
          x: [['divided-by-one-number', `£${w}`, `This is £${T} ÷ ${b}. Add the parts first: there are ${a} + ${b} = ${a + b}.`], ['gave-the-other-share', `£${a * u}`, `This is ${A}’s share. The first number is for ${A} and the second is for ${B}.`]],
          why: `${a} + ${b} = ${a + b} parts. One part is £${T} ÷ ${a + b} = £${u}. ${B} gets ${b} × £${u} = £${b * u}.` };
      },
      'first-step': (r) => {
        const [a, b] = coprime(r, 2, 7), u = r.int(3, 12), T = (a + b) * u, [A, B] = two(r); if (a + b === 2) return null;
        return { q: `${A} and ${B} share £${T} in the ratio ${rat(a, b)}.\nWhich calculation finds **one** part?`, a: `${T} ÷ ${a + b}`, form: true,
          x: [['divided-by-one-number', `${T} ÷ ${b}`, `${b} is only ${B}’s parts. Divide by the total number of parts.`], ['divided-by-the-people', `${T} ÷ 2`, `There are 2 people, but they do not get equal shares. Divide by the number of parts.`]],
          why: `There are ${a} + ${b} = ${a + b} equal parts, so one part is ${T} ÷ ${a + b}.` };
      },
      'one-share-known': (r) => {
        const [c, d] = coprime(r, 2, 7), v = r.int(3, 9), [x1, x2] = r.pick(HERD), w = d * v + c - d; if (!differ(c * v, w, v)) return null;
        return { q: `The ratio of ${x1} to ${x2} is ${rat(c, d)}. There are ${d * v} ${x2}.\nHow many ${x1} are there?`, a: String(c * v),
          x: [['kept-the-difference', String(w), `This uses the difference between ${c} and ${d}. A ratio is about multiplying, not adding.`], ['gave-one-part', String(v), `This is one part. There are ${c} parts of ${x1}.`]],
          why: `${d} parts = ${d * v}, so one part is ${d * v} ÷ ${d} = ${v}. Then ${c} × ${v} = ${c * v}.` };
      },
      'recipe': (r) => {
        const P = people(r); if (!P) return null;
        const { p, q } = P, t = r.int(2, 4), [dish, food] = r.pick(FOOD), e = p * t; if (!differ(q * t, e + q - p, 2 * e)) return null;
        return { q: `A recipe for ${dish} for ${p} people uses ${e} ${food}.\nHow many ${food} are needed for ${q} people?`, a: String(q * t),
          x: [['added-the-extra-people', String(e + q - p), `This adds only 1 for each extra person. Each person needs ${t}.`], ['just-doubled', String(2 * e), `Double is enough for ${2 * p} people, not ${q}.`]],
          why: `For 1 person: ${e} ÷ ${p} = ${t}. For ${q} people: ${t} × ${q} = ${q * t}.` };
      },
      'total-from-one-share': (r) => {
        const [a, b] = coprime(r, 2, 7), u = r.int(2, 9), [A, B] = two(r); if (!differ((a + b) * u, b * u, a * u * (a + b), 2 * a * u) || a * u * (a + b) > 500) return null;
        return { q: `${A} and ${B} share some stickers in the ratio ${rat(a, b)}. ${A} gets ${a * u} stickers.\nHow many stickers are there altogether?`, a: String((a + b) * u),
          x: [['gave-the-other-share', String(b * u), `This is how many ${B} gets. Add both shares to find the total.`], r.chance(0.5) ? ['equal-shares', String(2 * a * u), `This doubles ${a * u}. But the shares are not equal: ${B} does not get ${a * u}.`] : ['share-is-one-part', String(a * u * (a + b)), `This counts ${a * u} as one part. But ${A} has ${a} parts.`]],
          why: `${a} parts = ${a * u}, so one part is ${u}. There are ${a + b} parts, and ${a + b} × ${u} = ${(a + b) * u}.` };
      },
      'difference-known': (r) => {
        const [a, b] = coprime(r, 1, 8), u = r.int(2, 9), g = b - a, D = g * u, [A, B] = two(r); if (g < 2 || (a + b) * D > 400 || !differ((a + b) * u, (a + b) * D, b * u)) return null;
        return { q: `${A} and ${B} share some sweets in the ratio ${rat(a, b)}. ${B} gets ${D} more sweets than ${A}.\nHow many sweets are there altogether?`, a: String((a + b) * u),
          x: [r.chance(0.4) && a * u !== D ? ['gave-the-smaller-share', String(a * u), `This is how many ${A} gets. The question asks for the total.`] : ['difference-is-one-part', String((a + b) * D), `This counts ${D} as one part. ${B} has ${b} − ${a} = ${g} more parts, so ${g} parts = ${D}.`], ['gave-one-share', String(b * u), `This is how many ${B} gets. The question asks for the total.`]],
          why: `${g} parts = ${D}, so one part is ${u}. There are ${a + b} parts, and ${a + b} × ${u} = ${(a + b) * u}.` };
      },
    },
    spot: {
      'divided-by-one-number': (r) => {
        const [a, b] = coprime(r, 2, 7), u = r.int(3, 12), T = (a + b) * u, [A, B] = two(r), w = T / b; if (w % 1) return null;
        return { q: `${A} and ${B} share £${T} in the ratio ${rat(a, b)}. How much does ${A} get?`, lines: [[`There are ${b} parts in total`], `One part: £${T} ÷ ${b} = £${w}`, `${A}: ${a} × £${w} = £${a * w}`], got: `£${a * w}`, a: `£${a * u}`,
          why: `${b} is only ${B}’s parts. Add both numbers to find the total.`, fix: [`${a} + ${b} = ${a + b} parts`, `One part: £${T} ÷ ${a + b} = £${u}`, `${A}: ${a} × £${u} = £${a * u}`] };
      },
      'share-is-the-total': (r) => {
        const [c, d] = coprime(r, 2, 5), s = c + d, v = s * r.int(1, 2), [x1, x2] = r.pick(HERD), N = d * v, o = N / s; if (N > 60) return null;
        return { q: `The ratio of ${x1} to ${x2} is ${rat(c, d)}. There are ${N} ${x2}. How many ${x1} are there?`, lines: [`${c} + ${d} = ${s} parts in total`, [`${s} parts = ${N}`], `One part = ${N} ÷ ${s} = ${o}`, `${cap(x1)}: ${c} × ${o} = ${c * o}`], got: String(c * o), a: String(c * v),
          why: `${N} is only the ${x2}, not the total. The ${x2} are ${d} parts.`, fix: [`${d} parts = ${N}`, `One part = ${N} ÷ ${d} = ${v}`, `${cap(x1)}: ${c} × ${v} = ${c * v}`] };
      },
      'mixed-up-the-shares': (r) => {
        const [a, b] = coprime(r, 2, 7), u = r.int(3, 12), T = (a + b) * u, [A, B] = two(r);
        return { q: `${A} and ${B} share £${T} in the ratio ${rat(a, b)}. How much does ${B} get?`, lines: [maybe(r, `Total parts: ${a} + ${b} = ${a + b}`), `One part: £${T} ÷ ${a + b} = £${u}`, [`${B} gets ${a} parts`], `${a} × £${u} = £${a * u}`], got: `£${a * u}`, a: `£${b * u}`,
          why: `${A} is named first, so the first number is for ${A}. ${B} gets ${b} parts.`, fix: [`${B} gets ${b} parts`, `${b} × £${u} = £${b * u}`] };
      },
      'added-the-extra-people': (r) => {
        const P = people(r); if (!P) return null;
        const { p, q } = P, t = r.int(2, 4), [dish, food] = r.pick(FOOD), e = p * t, x = q - p; if (x < 2) return null;
        return { q: `A recipe for ${dish} for ${p} people uses ${e} ${food}. How many ${food} are needed for ${q} people?`, lines: [maybe(r, `${q} − ${p} = ${x}, so there are ${x} more people`), [`${x} more people need ${x} more ${food}`], `${e} + ${x} = ${e + x}`], got: String(e + x), a: String(q * t),
          why: `Each person needs more than 1. Find the amount for one person first.`, fix: [`For 1 person: ${e} ÷ ${p} = ${t}`, `For ${q} people: ${t} × ${q} = ${q * t}`] };
      },
      'difference-is-one-part': (r) => {
        const [a, b] = coprime(r, 1, 8), u = r.int(2, 9), g = b - a, D = g * u, [A, B] = two(r); if (g < 2 || (a + b) * D > 300) return null;
        return { q: `${A} and ${B} share some sweets in the ratio ${rat(a, b)}. ${B} gets ${D} more sweets than ${A}. How many sweets are there altogether?`, lines: [maybe(r, `Total parts: ${a} + ${b} = ${a + b}`), [`One part = ${D}`], `${a + b} × ${D} = ${(a + b) * D}`], got: String((a + b) * D), a: String((a + b) * u),
          why: `${B} has ${b} − ${a} = ${g} more parts than ${A}, so ${D} is ${g} parts.`, fix: [`${g} parts = ${D}, so one part = ${D} ÷ ${g} = ${u}`, `${a + b} × ${u} = ${(a + b) * u}`] };
      },
    },
  });
})();
