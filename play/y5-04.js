/* Quick test and Spot the mistake · Year 5 · Unit 5.04 Fractions 1 */
(function () {
  const { play, maybe, fmt: F } = RS;
  const gcd = F.gcd, lcm = F.lcm;
  const raw = (a, b) => '{' + a + '|' + b + '}'; // fraction exactly as written
  /** proper fraction [p, q] in simplest form; lo = smallest numerator */
  const prop = (r, qs, lo = 1) => { const q = r.pick(qs), ps = [...Array(q - 1).keys()].map((i) => i + 1).filter((p) => p >= lo && gcd(p, q) === 1); return ps.length ? [r.pick(ps), q] : prop(r, qs, lo); };
  const NAMES = { 2: 'halves', 3: 'thirds', 4: 'quarters', 5: 'fifths', 6: 'sixths', 7: 'sevenths', 8: 'eighths', 9: 'ninths', 10: 'tenths', 12: 'twelfths' };
  const SHADE = [165, 185, 240];
  /** null if the right answer is in its simplest form and a wrong one is not: that would give it away */
  const messy = (t) => [...String(t).matchAll(/\{(\d+)\|(\d+)\}/g)].some((m) => gcd(+m[1], +m[2]) > 1);
  const fair = (Q) => (!messy(Q.a) && Q.x.some((x) => messy(x[1])) ? null : Q);
  /** fraction bar: equal parts, the first few shaded */
  const bar = (d, x, y, w, h, parts, shaded) => {
    const pw = w / parts;
    if (shaded) d.poly([[x, y], [x + pw * shaded, y], [x + pw * shaded, y + h], [x, y + h]], { fill: SHADE, w: 0.01 });
    d.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
    for (let i = 1; i < parts; i++) d.line(x + pw * i, y, x + pw * i, y + h, { w: 0.3 });
  };
  const oneBar = (m, s) => ({ w: 80, h: 12, alt: `A bar split into ${m} equal parts. ${s} of the parts ${s === 1 ? 'is' : 'are'} shaded.`, draw: (d) => bar(d, 1, 1, 78, 10, m, s) });

  /* ---------- 5.04.01 Comparing and ordering fractions ---------- */
  const BASES = [[12, [2, 3, 4, 6, 12]], [24, [3, 4, 6, 8, 12]], [20, [2, 4, 5, 10, 20]], [18, [2, 3, 6, 9, 18]], [16, [2, 4, 8, 16]]];
  /** k fractions in simplest form, different denominators, different sizes; v = numerator over the common denominator L */
  function several(r, k) {
    const [, dens] = r.pick(BASES), fr = r.shuffle(dens).slice(0, k).map((q) => prop(r, [q])), L = fr.reduce((m, [, q]) => lcm(m, q), 1);
    const it = fr.map(([p, q]) => ({ p, q, s: raw(p, q), v: (p * L) / q, c: raw((p * L) / q, L) }));
    return new Set(it.map((x) => x.v)).size < k ? null : { L, it };
  }
  const changed = (L, it) => `Change to a common denominator of ${L}: ${it.map((x) => x.c).join(', ')}`;
  play('5.04.01', {
    quick: {
      'biggest-pieces': (r) => {
        const p = r.pick([1, 1, 1, 2, 3]), [a, b, c] = r.shuffle([4, 5, 6, 7, 8, 9, 10, 12]).slice(0, 3).sort((x, y) => x - y);
        if (r.chance(0.5)) return fair({ q: 'Which fraction is the smallest?', a: raw(p, c),
          x: [['smaller-denominator', raw(p, a), `${a} is the smallest denominator, but it means fewer parts in the whole, so each part is bigger.`], ['compared-only-two', raw(p, b), `${raw(p, b)} is smaller than ${raw(p, a)}, but there is a fraction with even smaller parts.`]],
          why: `The numerators are the same, so compare the parts. ${NAMES[c][0].toUpperCase() + NAMES[c].slice(1)} are the smallest parts.` });
        return fair({ q: `Which fraction is the biggest?`, a: raw(p, a),
          x: [['bigger-denominator', raw(p, c), `${c} is the biggest denominator, but it means more parts in the whole, so each part is smaller.`], ['compared-only-two', raw(p, b), `${raw(p, b)} is bigger than ${raw(p, c)}, but there is a fraction with even bigger parts.`]],
          why: `The numerators are the same, so compare the parts. ${NAMES[a][0].toUpperCase() + NAMES[a].slice(1)} are the biggest parts.` });
      },
      'which-is-biggest': (r) => {
        const S = several(r, 3); if (!S) return null; const [A, B, C] = S.it;
        if (!(A.v > B.v && A.v > C.v && B.p > A.p && B.p > C.p && B.q > A.q && C.q < A.q)) return null;
        return { q: 'Which fraction is the biggest?', a: A.s,
          x: [['bigger-numbers', B.s, `${B.p} and ${B.q} are the biggest numbers, but ${A.s} = ${A.c}, which is more than ${B.c}.`], ['smallest-denominator', C.s, `${NAMES[C.q][0].toUpperCase() + NAMES[C.q].slice(1)} are the biggest parts, but you must also look at how many there are. ${C.s} = ${C.c}.`]],
          why: `${changed(S.L, [A, B, C])}. The biggest is ${A.s}.` };
      },
      'change-the-denominator': (r) => {
        const [p, q] = prop(r, [3, 4, 5, 6]), k = r.pick([2, 3, 4]), L = q * k, t = r.not(1, L - 1, [p * k, p, p + L - q, p + k]);
        return { q: `You want to compare ${raw(p, q)} and ${raw(t, L)}. Which fraction is the same as ${raw(p, q)}?`, a: raw(p * k, L),
          x: r.shuffle([['kept-numerator', raw(p, L), `Only the denominator was changed. Multiply the numerator by ${k} as well.`], ['added-instead', raw(p + L - q, L), `This adds ${L - q} to both numbers. Multiply both by ${k} instead.`],
            ...(p + k !== p * k && p + k !== p + L - q ? [['added-the-multiplier', raw(p + k, L), `This adds ${k} to the numerator. The denominator was multiplied by ${k}, so multiply the numerator by ${k} too.`]] : [])]).slice(0, 2),
          why: `${q} × ${k} = ${L} and ${p} × ${k} = ${p * k}, so ${raw(p, q)} = ${raw(p * k, L)}.` };
      },
      'order-three': (r) => {
        const S = several(r, 3); if (!S) return null; const L = (f) => S.it.slice().sort(f).map((x) => x.s).join(',  '), a = L((x, y) => x.v - y.v), down = L((x, y) => y.v - x.v);
        const byTop = r.chance(0.5), w = byTop ? L((x, y) => x.p - y.p || x.v - y.v) : L((x, y) => y.q - x.q); if (w === a || w === down || (byTop && new Set(S.it.map((x) => x.p)).size < 3)) return null;
        return { q: 'Which list is in order, smallest first?', a, form: true,
          x: [byTop ? ['ordered-by-numerator', w, 'This only looks at the numerators. The parts are different sizes, so change them to the same denominator first.'] : ['ordered-by-denominator', w, 'This only looks at the size of the parts. You must also look at how many parts there are.'], ['largest-first', down, 'This goes from largest to smallest. Read which end to start from.']],
          why: `${changed(S.L, S.it.slice().sort((x, y) => x.v - y.v))}. Then order the numerators.` };
      },
      'between-two': (r) => {
        const L = r.pick([12, 16, 20, 24]), ds = [2, 3, 4, 5, 6, 8, 10].filter((q) => L % q === 0), [p, q] = prop(r, ds), [s, t] = prop(r, ds), x = (p * L) / q, y = (s * L) / t; if (y - x < 2 || y - x > 4 || q === t) return null;
        const k = r.int(x + 1, y - 1), opts = [['end-value', raw(x, L), `${raw(x, L)} is equal to ${raw(p, q)}, so it is not between them.`], ['end-value', raw(y, L), `${raw(y, L)} is equal to ${raw(s, t)}, so it is not between them.`], ['too-small', raw(x - 1, L), `${raw(p, q)} = ${raw(x, L)}, so ${raw(x - 1, L)} is too small.`], ['too-big', raw(y + 1, L), `${raw(s, t)} = ${raw(y, L)}, so ${raw(y + 1, L)} is too big.`]], [i, j] = r.pick([[0, 3], [1, 2], [0, 2], [1, 3]]); if (x < 2 || y > L - 2) return null;
        return fair({ q: `Which fraction is between ${raw(p, q)} and ${raw(s, t)}?`, a: raw(k, L), x: [opts[i], opts[j]],
          why: `${raw(p, q)} = ${raw(x, L)} and ${raw(s, t)} = ${raw(y, L)}. ${k} is between ${x} and ${y}.` });
      },
      'more-than-half': (r) => {
        const q = r.pick([6, 8, 10, 12, 14]), p = q / 2 + r.int(1, 3), e = r.pick([4, 6, 8, 10, 12, 16].filter((v) => v !== q)), b = r.pick([9, 11, 13, 15, 16, 18, 20]), t = Math.ceil(b / 2) - 1; if (p >= q || t <= p - 2) return null;
        return fair({ q: `Which fraction is bigger than ${raw(1, 2)}?`, a: raw(p, q),
          x: [['equal-to-half', raw(e / 2, e), `${e / 2} is exactly half of ${e}, so this is equal to ${raw(1, 2)}.`], ['big-numbers', raw(t, b), `The numbers are big, but ${t} is less than half of ${b}.`]],
          why: `Half of ${q} is ${q / 2}. ${p} is more than ${q / 2}, so ${raw(p, q)} is bigger than ${raw(1, 2)}.` });
      },
    },
    spot: {
      'bigger-denominator': (r) => {
        const [a, b] = r.shuffle([3, 4, 5, 6, 7, 8, 9, 10, 12]).slice(0, 2).sort((x, y) => x - y), p = r.pick([1, 1, 2]), [m, n] = r.shuffle([a, b]), sg = (u, v) => `${raw(p, u)} ${u > v ? '>' : '<'} ${raw(p, v)}`;
        return { q: `Write < or > between ${raw(p, m)} and ${raw(p, n)}.`, lines: [maybe(r, 'The numerators are the same'), `${b} is bigger than ${a}`, [`So ${NAMES[b]} are bigger than ${NAMES[a]}`], sg(m, n)], got: sg(m, n), a: `${raw(p, m)} ${m > n ? '<' : '>'} ${raw(p, n)}`, form: true,
          why: `If you cut something into ${b} parts, each part is smaller than if you cut it into ${a}.`, fix: [`${NAMES[b][0].toUpperCase() + NAMES[b].slice(1)} are smaller than ${NAMES[a]}`, `${raw(p, m)} ${m > n ? '<' : '>'} ${raw(p, n)}`] };
      },
      'kept-numerator': (r) => {
        const [p, q] = prop(r, [3, 4, 5, 6], 2), k = r.pick([2, 3, 4]), L = q * k, t = r.int(p + 1, p * k - 1); if (t <= p || t >= p * k) return null;
        return { q: `Write < or > between ${raw(p, q)} and ${raw(t, L)}.`, lines: [maybe(r, `Use a common denominator of ${L}`), [`${raw(p, q)} = ${raw(p, L)}`], `${raw(p, L)} < ${raw(t, L)}`, `${raw(p, q)} < ${raw(t, L)}`], got: `${raw(p, q)} < ${raw(t, L)}`, a: `${raw(p, q)} > ${raw(t, L)}`, form: true,
          why: `The denominator was multiplied by ${k}, but the numerator was not.`, fix: [`${raw(p, q)} = ${raw(p * k, L)}`, `${raw(p, q)} > ${raw(t, L)}`] };
      },
      'added-instead': (r) => {
        const [p, q] = prop(r, [3, 4, 5, 6]), k = r.pick([2, 3, 4]), L = q * k, w = p + L - q; if (w - p * k < 2) return null; const t = r.int(p * k + 1, w - 1);
        return { q: `Write < or > between ${raw(p, q)} and ${raw(t, L)}.`, lines: [maybe(r, `Use a common denominator of ${L}`), [`${raw(p, q)} = ${raw(w, L)}`], `${raw(w, L)} > ${raw(t, L)}`, `${raw(p, q)} > ${raw(t, L)}`], got: `${raw(p, q)} > ${raw(t, L)}`, a: `${raw(p, q)} < ${raw(t, L)}`, form: true,
          why: `${L - q} was added to the numerator and the denominator. Multiply both by ${k} instead.`, fix: [`${raw(p, q)} = ${raw(p * k, L)}`, `${raw(p, q)} < ${raw(t, L)}`] };
      },
      'wrong-way-round': (r) => {
        const S = several(r, 3); if (!S) return null; const o = S.it.slice().sort((x, y) => x.v - y.v), J = (l) => l.map((x) => x.s).join(',  '), got = J(o.slice().reverse()), conv = S.it.filter((x) => x.s !== x.c);
        return { q: `Write in order, smallest first: ${J(S.it)}`, lines: [...conv.map((x) => `${x.s} = ${x.c}`), [`Smallest first: ${got}`]], got, a: J(o), form: true,
          why: 'The working is right, but the list goes from largest to smallest.', fix: [`Smallest first: ${J(o)}`] };
      },
      'closer-to-1': (r) => {
        const a = r.int(3, 7), b = r.pick([5, 6, 7, 8, 9, 10, 12].filter((v) => v > a)), two = r.shuffle([a, b]), A = raw(a - 1, a), B = raw(b - 1, b);
        return { q: `Which is bigger, ${raw(two[0] - 1, two[0])} or ${raw(two[1] - 1, two[1])}?`, lines: [...r.shuffle([`${A} is ${raw(1, a)} less than 1`, `${B} is ${raw(1, b)} less than 1`]), [`${raw(1, a)} is smaller than ${raw(1, b)}`], `So ${A} is bigger`], got: `${A} is bigger`, a: `${B} is bigger`, form: true,
          why: `${NAMES[a][0].toUpperCase() + NAMES[a].slice(1)} are bigger parts than ${NAMES[b]}. ${raw(1, a)} is bigger than ${raw(1, b)}.`, fix: [`${raw(1, b)} is smaller, so ${B} is closer to 1`, `So ${B} is bigger`] };
      },
    },
  });

  /* ---------- 5.04.02 Equivalent fractions ---------- */
  const HUND = [4, 5, 20, 25, 50];
  play('5.04.02', {
    quick: {
      'missing-numerator': (r) => {
        const [p, q] = prop(r, [2, 3, 4, 5, 6, 8]), k = r.int(2, 6), L = q * k;
        return { q: `Find the missing number.\n${raw(p, q)} = ${raw('?', L)}`, a: String(p * k),
          x: r.shuffle([['added-instead', String(p + L - q), `This adds ${L - q} to the top and bottom. Multiply both by ${k} instead.`], ['kept-numerator', String(p), `The bottom was multiplied by ${k}, so the top must change too.`],
            ...(p > 1 && k !== p ? [['gave-the-multiplier', String(k), `${k} is what the bottom was multiplied by. Now multiply the top by ${k}.`]] : [])]).slice(0, 2),
          why: `${q} × ${k} = ${L}, so ${p} × ${k} = ${p * k}.` };
      },
      'missing-denominator': (r) => {
        const [p, q] = prop(r, [3, 4, 5, 7, 8, 9]), k = r.int(2, 6);
        return { q: `Find the missing number.\n${raw(p, q)} = ${raw(p * k, '?')}`, a: String(q * k),
          x: r.shuffle([['added-instead', String(q + p * k - p), `This adds ${p * k - p} to the top and bottom. Multiply both by ${k} instead.`], ['kept-denominator', String(q), `The top was multiplied by ${k}, so the bottom must change too.`],
            ...(p > 1 ? [['multiplied-by-new-top', String(q * p * k), `This is ${q} × ${p * k}. The top was multiplied by ${k}, not by ${p * k}.`]] : [])]).slice(0, 2),
          why: `${p} × ${k} = ${p * k}, so ${q} × ${k} = ${q * k}.` };
      },
      'tenths-to-hundredths': (r) => {
        const back = r.chance(0.4), t = r.pick([1, 2, 3, 4, 6, 7, 8, 9]);
        return back ? { q: `Write ${raw(t * 10, 100)} as tenths.`, a: raw(t, 10), form: true,
          x: [['kept-numerator', raw(t * 10, 10), `${raw(t * 10, 10)} is worth ${t}. Divide the top by 10 as well.`], ['gave-the-rest', raw(10 - t, 10), `${raw(10 - t, 10)} is what you add to make 1 whole.`]],
          why: `Divide the top and bottom by 10: ${raw(t * 10, 100)} = ${raw(t, 10)}.` }
          : { q: `Write ${raw(t, 10)} as hundredths.`, a: raw(t * 10, 100),
            x: [['kept-numerator', raw(t, 100), `Only the bottom was multiplied by 10. Multiply the top by 10 too.`], ['added-instead', raw(t + 90, 100), 'This adds 90 to the top and bottom. Multiply both by 10 instead.']],
            why: `Multiply the top and bottom by 10: ${raw(t, 10)} = ${raw(t * 10, 100)}.` };
      },
      'to-hundredths': (r) => {
        const [p, q] = prop(r, HUND), k = 100 / q;
        return { q: `Find the missing number.\n${raw(p, q)} = ${raw('?', 100)}`, a: String(p * k),
          x: [['added-instead', String(p + 100 - q), `This adds ${100 - q} to the top and bottom. Multiply both by ${k} instead.`], ['always-times-10', String(p * 10), `${q} × 10 is ${q * 10}, not 100. You need ${q} × ${k} = 100.`]],
          why: `${q} × ${k} = 100, so ${p} × ${k} = ${p * k}.` };
      },
      'shaded-bar': (r) => {
        const m = r.pick([6, 8, 9, 10, 12]), s = r.int(2, m - 2), g = gcd(s, m), u = m - s; if (g === 1 || s === u) return null; const lo = Math.min(s, u), hi = Math.max(s, u);
        return { q: 'Which fraction of the bar is shaded?', diagram: oneBar(m, s), a: raw(s / g, m / g),
          x: [['fraction-not-shaded', raw(u / g, m / g), `This is the part that is not shaded. ${s} of the ${m} parts are shaded.`], ['compared-parts', raw(lo / g, hi / g), `This compares the ${s} shaded parts with the ${u} that are not shaded. The bottom number must come from all ${m} parts.`]],
          why: `${s} out of ${m} equal parts are shaded: ${raw(s, m)}. Divide both by ${g}: ${raw(s / g, m / g)}.` };
      },
      'which-is-equivalent': (r) => {
        const [p, q] = prop(r, [3, 4, 5, 6, 7, 8]), k = r.int(2, 6), j = r.int(2, 6), m = r.not(2, 6, [k]); if (p * m >= q * k) return null;
        return { q: `Which fraction is equivalent to ${raw(p, q)}?`, a: raw(p * k, q * k),
          x: [['added-same-number', raw(p + j, q + j), `This adds ${j} to the top and bottom. Equivalent fractions are made by multiplying or dividing.`], ['different-multipliers', raw(p * m, q * k), `The top was multiplied by ${m} but the bottom by ${k}. They must be the same.`]],
          why: `Multiply the top and bottom by ${k}: ${raw(p, q)} = ${raw(p * k, q * k)}.` };
      },
      'which-bar': (r) => {
        const [p, q] = prop(r, [3, 4, 5, 6]), k = r.pick(q > 4 ? [2] : [2, 3]), m = q * k, pic = (s) => ({ w: 40, h: 9, draw: (d) => bar(d, 0.5, 0.5, 39, 8, m, s) }), t = (s) => `${s} of ${m} parts shaded`;
        return { q: `Which bar has ${raw(p, q)} shaded?`, a: t(p * k), pics: [pic(p * k), pic(p), pic((q - p) * k)],
          x: [['counted-numerator', t(p), `${p} part${p > 1 ? 's are' : ' is'} shaded, but this bar has ${m} parts, not ${q}.`], ['shaded-the-rest', t((q - p) * k), `This has ${raw((q - p) * k, m)} shaded. ${raw(p, q)} is the part that is not shaded.`]],
          why: `${raw(p, q)} = ${raw(p * k, m)}, so ${p * k} of the ${m} parts must be shaded.` };
      },
    },
    spot: {
      'added-instead': (r) => {
        const [p, q] = prop(r, [3, 4, 5, 6, 7]), k = r.int(2, 5), L = q * k, e = L - q;
        return { q: `Find the missing number.\n${raw(p, q)} = ${raw('?', L)}`, lines: [`${q} + ${e} = ${L}`, [`So add ${e} to the top as well`], maybe(r, `${p} + ${e} = ${p + e}`), `${raw(p, q)} = ${raw(p + e, L)}`], got: raw(p + e, L), a: raw(p * k, L), form: true,
          why: 'Adding the same number to the top and bottom does not make an equivalent fraction.', fix: [`${q} × ${k} = ${L}, so ${p} × ${k} = ${p * k}`, `${raw(p, q)} = ${raw(p * k, L)}`] };
      },
      'wrong-multiplier': (r) => {
        const [p, q] = prop(r, HUND), k = 100 / q;
        return { q: `Write ${raw(p, q)} as hundredths.`, lines: [maybe(r, 'The bottom number must be 100'), [`${q} × 10 = 100`], `${p} × 10 = ${p * 10}`, `${raw(p, q)} = ${raw(p * 10, 100)}`], got: raw(p * 10, 100), a: raw(p * k, 100), form: true,
          why: `${q} × 10 is ${q * 10}, not 100.`, fix: [`${q} × ${k} = 100, so ${p} × ${k} = ${p * k}`, `${raw(p, q)} = ${raw(p * k, 100)}`] };
      },
      'top-stays-the-same': (r) => {
        const [p, q] = r.chance(0.5) ? [r.int(1, 9), 10] : prop(r, [3, 4, 5, 6, 8]), k = q === 10 ? 10 : r.int(2, 5), L = q * k;
        return { q: `Write ${raw(p, q)} with a denominator of ${L}.`, lines: r.shuffle([`Bottom: ${q} × ${k} = ${L}`, [`Top: stays as ${p}`]]).concat(`${raw(p, q)} = ${raw(p, L)}`), got: raw(p, L), a: raw(p * k, L), form: true,
          why: `The top must be multiplied by ${k} too, or the fraction gets smaller.`, fix: [`Top: ${p} × ${k} = ${p * k}`, `${raw(p, q)} = ${raw(p * k, L)}`] };
      },
      'shaded-over-unshaded': (r) => {
        const m = r.pick([6, 8, 9, 10, 12, 14, 15, 16]), s = r.int(2, Math.ceil(m / 2) - 1), u = m - s, g = gcd(s, u); if (g === 1) return null;
        return { q: 'What fraction of the bar is shaded? Simplify your answer.', diagram: oneBar(m, s), lines: [maybe(r, `There are ${m} parts in the bar`), `${s} parts are shaded and ${u} are not`, [`So ${raw(s, u)} of the bar is shaded`], `${raw(s, u)} = ${raw(s / g, u / g)}`], got: raw(s / g, u / g), a: raw(s / g, m / g), form: true,
          why: `The bottom number is how many parts there are in the whole bar. That is ${m}, not ${u}.`, fix: [`So ${raw(s, m)} of the bar is shaded`, `${raw(s, m)} = ${raw(s / g, m / g)}`] };
      },
      'adds-up-to': (r) => {
        const [p, q] = prop(r, [3, 4, 5, 7]), k = r.int(3, 8), N = k * (p + q);
        return { q: `A fraction is equivalent to ${raw(p, q)}. Its top and bottom add up to ${N}. What is it?`, lines: [`${p} + ${q} = ${p + q}`, `${N} ÷ ${p + q} = ${k}`, [`Add ${k} to the top and bottom`], `The fraction is ${raw(p + k, q + k)}`], got: raw(p + k, q + k), a: raw(p * k, q * k), form: true,
          why: `Adding ${k} does not make an equivalent fraction. Multiply by ${k}.`, fix: [`Multiply the top and bottom by ${k}`, `The fraction is ${raw(p * k, q * k)}`] };
      },
    },
  });

  /* ---------- 5.04.03 Simplifying fractions ---------- */
  const PAIRS = [[4, 6], [6, 8], [4, 10], [6, 9], [8, 12], [6, 10], [9, 12], [10, 15]];
  const SIMPLE = [[8, 15], [9, 20], [10, 21], [4, 9], [8, 21], [9, 16], [14, 15], [9, 10], [15, 16], [16, 25], [12, 25], [20, 27]];
  const ODD = [[9, 15, 3], [15, 21, 3], [21, 27, 3], [7, 21, 7], [9, 21, 3], [15, 27, 3], [21, 35, 7], [27, 33, 3], [15, 25, 5], [25, 35, 5]];
  const EVEN = [[6, 16], [10, 14], [14, 18], [8, 22], [6, 20], [10, 24], [8, 18], [12, 22], [14, 24], [16, 26]];
  play('5.04.03', {
    quick: {
      'simplify-fully': (r) => {
        const [p, q] = prop(r, [3, 4, 5, 7, 8, 9]), k = r.pick([4, 6, 8, 10, 12]); if (p % 2 === 0) return null;
        return { q: `Simplify ${raw(p * k, q * k)} fully.`, a: raw(p, q), form: true,
          x: [['not-finished', raw((p * k) / 2, (q * k) / 2), `This only divides by 2. ${(p * k) / 2} and ${(q * k) / 2} still have a common factor of ${k / 2}.`], ['different-divisors', raw(p, 2 * q), `The top was divided by ${k} but the bottom by ${k / 2}. Divide both by the same number.`]],
          why: `The HCF of ${p * k} and ${q * k} is ${k}. Divide both by ${k}: ${raw(p, q)}.` };
      },
      'what-to-divide-by': (r) => {
        const [p, q] = prop(r, [3, 4, 5, 7, 8], 2), k = r.pick([4, 6, 8, 9, 10, 12]), f = k === 9 ? 3 : r.pick([2, k / 2]);
        return { q: `You want to simplify ${raw(p * k, q * k)} fully in one step. What should you divide the top and bottom by?`, a: String(k),
          x: r.shuffle([['not-the-highest', String(f), `${f} is a common factor, but not the highest. You would have to divide again.`], ['numerator', String(p * k), `${q * k} does not divide exactly by ${p * k}. You need a factor of both numbers.`],
            ...(k > 4 && k !== 9 ? [['not-the-highest', String(k / 2 + 2 - f), `${k / 2 + 2 - f} is a common factor, but not the highest. You would have to divide again.`]] : [])]).slice(0, 2),
          why: `The highest common factor of ${p * k} and ${q * k} is ${k}. It gives ${raw(p, q)} in one step.` };
      },
      'already-simplest': (r) => {
        const [p, q] = r.pick(SIMPLE), [a, b, g] = r.pick(ODD), [c, d] = r.pick(EVEN);
        return { q: 'Which fraction is in its simplest form?', a: raw(p, q), form: true,
          x: [['only-tried-2', raw(a, b), `You cannot divide both numbers by 2, but you can divide both by ${g}.`], ['missed-2', raw(c, d), `Both numbers are even, so you can divide them by 2.`]],
          why: `The only number that divides exactly into both ${p} and ${q} is 1.` };
      },
      'lowest-common-denominator': (r) => {
        const [a, b] = r.shuffle(r.pick(PAIRS)), [p] = prop(r, [a]), [s] = prop(r, [b]), L = lcm(a, b), m = Math.max(a, b), n = Math.min(a, b);
        return { q: `What is the lowest common denominator of ${raw(p, a)} and ${raw(s, b)}?`, a: String(L),
          x: r.shuffle([['multiplied-together', String(a * b), `${a} × ${b} = ${a * b} is a common denominator, but it is not the lowest.`], ['bigger-denominator', String(m), `${m} is not in the ${n} times table, so ${n === a ? raw(p, a) : raw(s, b)} cannot be changed to it.`],
            ['added-denominators', String(a + b), `This is ${a} + ${b}. ${a + b} is not in the ${(a + b) % n ? n : m} times table. Look for a number in both times tables.`]]).slice(0, 2),
          why: `${L} is the lowest number in both the ${a} and ${b} times tables.` };
      },
      'write-with-lcd': (r) => {
        const [a, b] = r.shuffle(r.pick(PAIRS)), [p] = prop(r, [a]), [s] = prop(r, [b]), L = lcm(a, b), M = 2 * L, W = (x, y, z) => `${raw(x, z)} and ${raw(y, z)}`;
        return { q: `Write ${raw(p, a)} and ${raw(s, b)} with the lowest common denominator.`, a: W((p * L) / a, (s * L) / b, L), form: true,
          x: [['kept-numerators', W(p, s, L), 'The denominators were changed, but the numerators were not. Multiply the top and bottom by the same number.'], ['not-the-lowest', W((p * M) / a, (s * M) / b, M), `These are equivalent, but ${M} is not the lowest common denominator.`]],
          why: `The LCM of ${a} and ${b} is ${L}. ${raw(p, a)} = ${raw((p * L) / a, L)} and ${raw(s, b)} = ${raw((s * L) / b, L)}.` };
      },
      'fraction-of-a-group': (r) => {
        const [p, q] = prop(r, [3, 4, 5, 6, 7, 8]), k = r.pick([4, 6]), u = q - p, [what, end] = r.pick([['pupils on a coach', 'are in Year 5'], ['books on a shelf', 'are about animals'], ['cars in a car park', 'are red'], ['children in a club', 'can swim']]); if (q * k > 48 || p === u) return null; const lo = Math.min(p, u), hi = Math.max(p, u);
        return { q: `There are ${q * k} ${what}. ${p * k} of them ${end}. What fraction is this in its simplest form?`, a: raw(p, q), form: true,
          x: [['not-finished', raw((p * k) / 2, (q * k) / 2), `${(p * k) / 2} and ${(q * k) / 2} still have a common factor of ${k / 2}. Keep going.`], ['compared-parts', raw(lo, hi), `This compares ${p * k} with the other ${u * k}. The denominator must come from the total, ${q * k}.`]],
          why: `${p * k} out of ${q * k} is ${raw(p * k, q * k)}. Divide the top and bottom by ${k}: ${raw(p, q)}.` };
      },
    },
    spot: {
      'stopped-early': (r) => {
        const [p, q] = prop(r, [3, 4, 5, 7, 8, 9]), k = r.pick([4, 6, 8, 10, 12]), A = (p * k) / 2, B = (q * k) / 2;
        return { q: `Simplify ${raw(p * k, q * k)} fully.`, lines: [maybe(r, 'Divide the top and bottom by 2'), `${raw(p * k, q * k)} = ${raw(A, B)}`, [`Only 1 divides into both ${A} and ${B}`], `Simplest form: ${raw(A, B)}`], got: raw(A, B), a: raw(p, q), form: true,
          why: `${A} and ${B} can both be divided by ${k / 2}, so you have not finished.`, fix: [`${A} ÷ ${k / 2} = ${p} and ${B} ÷ ${k / 2} = ${q}`, `Simplest form: ${raw(p, q)}`] };
      },
      'different-divisors': (r) => {
        const [p, q] = prop(r, [3, 4, 5, 7, 8, 9]), k = r.pick([4, 6, 8, 10]), h = k / 2; if (p % 2 === 0) return null;
        return { q: `Simplify ${raw(p * k, q * k)} fully.`, lines: [[`Divide the top by ${k} and the bottom by ${h}`], ...r.shuffle([`${p * k} ÷ ${k} = ${p}`, `${q * k} ÷ ${h} = ${2 * q}`]), `Answer: ${raw(p, 2 * q)}`], got: raw(p, 2 * q), a: raw(p, q), form: true,
          why: 'The top and bottom must be divided by the same number.', fix: [`${p * k} ÷ ${k} = ${p} and ${q * k} ÷ ${k} = ${q}`, `Answer: ${raw(p, q)}`] };
      },
      'took-away-the-hcf': (r) => {
        const [p, q] = prop(r, [4, 5, 7, 8, 9], 2), k = r.pick([3, 4, 5, 6, 8]), g = gcd(p - 1, q - 1), A = (p - 1) * k, B = (q - 1) * k, w = raw((p - 1) / g, (q - 1) / g);
        return { q: `Simplify ${raw(p * k, q * k)} fully.`, lines: [`The HCF of ${p * k} and ${q * k} is ${k}`, [`${raw(p * k, q * k)} = ${raw(`${p * k} − ${k}`, `${q * k} − ${k}`)}`], `= ${raw(A, B)}`, `= ${w}`], got: w, a: raw(p, q), form: true,
          why: `The HCF is right, but you must divide by it, not take it away.`, fix: [`${p * k} ÷ ${k} = ${p} and ${q * k} ÷ ${k} = ${q}`, `= ${raw(p, q)}`] };
      },
      'kept-numerators': (r) => {
        const [a, b] = r.shuffle(r.pick(PAIRS)), [p] = prop(r, [a]), [s] = prop(r, [b]), L = lcm(a, b), A = raw((p * L) / a, L), B = raw((s * L) / b, L), one = r.chance(0.5), got = one ? `${raw(p, L)} and ${B}` : `${A} and ${raw(s, L)}`;
        return { q: `Write ${raw(p, a)} and ${raw(s, b)} with the lowest common denominator.`, lines: [`The LCM of ${a} and ${b} is ${L}`, one ? [`${raw(p, a)} = ${raw(p, L)}`] : `${raw(p, a)} = ${A}`, one ? `${raw(s, b)} = ${B}` : [`${raw(s, b)} = ${raw(s, L)}`], `Answer: ${got}`], got, a: `${A} and ${B}`, form: true,
          why: `The bottom was multiplied by ${one ? L / a : L / b}, but the top was not.`, fix: [one ? `${raw(p, a)} = ${A}` : `${raw(s, b)} = ${B}`, `Answer: ${A} and ${B}`] };
      },
      'wrong-hcf': (r) => {
        const [p, q] = prop(r, [3, 4, 5, 7, 8]), k = r.pick([6, 8, 9, 12]), h = k === 9 ? 3 : k / 2, A = (p * k) / h, B = (q * k) / h;
        return { q: `Simplify ${raw(p * k, q * k)} fully.`, lines: [[`The HCF of ${p * k} and ${q * k} is ${h}`], ...r.shuffle([`${p * k} ÷ ${h} = ${A}`, `${q * k} ÷ ${h} = ${B}`]), `Answer: ${raw(A, B)}`], got: raw(A, B), a: raw(p, q), form: true,
          why: `${h} is a common factor, but it is not the highest. ${k} goes into both numbers too.`, fix: [`The HCF of ${p * k} and ${q * k} is ${k}`, `Answer: ${raw(p, q)}`] };
      },
      'not-the-lowest': (r) => {
        const [a, b] = r.shuffle(r.pick(PAIRS)), [p] = prop(r, [a]), [s] = prop(r, [b]), L = lcm(a, b), M = a * b, W = (z) => `${raw((p * z) / a, z)} and ${raw((s * z) / b, z)}`;
        return { q: `Write ${raw(p, a)} and ${raw(s, b)} with the lowest common denominator.`, lines: [maybe(r, `${a} × ${b} = ${M}`), [`The LCM of ${a} and ${b} is ${M}`], `Answer: ${W(M)}`], got: W(M), a: W(L), form: true,
          why: `${M} is in both times tables, but it is not the lowest number that is.`, fix: [`The LCM of ${a} and ${b} is ${L}`, `Answer: ${W(L)}`] };
      },
    },
  });

  /* ---------- 5.04.04 Mixed numbers and improper fractions ---------- */
  const mix = (r, lo, hi, qs) => { const [p, q] = prop(r, qs), w = r.int(lo, hi); return { w, p, q, N: w * q + p, s: w + raw(p, q), imp: raw(w * q + p, q) }; };
  /** w full bars and one bar with p of q parts shaded */
  const wholes = ({ w, p, q }) => ({ w: 72, h: 2 + (w + 1) * 11, alt: `${w + 1} bars. Each bar is one whole, split into ${q} equal parts. ${w === 1 ? 'One bar is' : `${w} bars are`} fully shaded. The last bar has ${p} part${p > 1 ? 's' : ''} shaded.`, draw: (d) => { for (let i = 0; i <= w; i++) bar(d, 1, 1 + i * 11, 70, 9, q, i < w ? q : p); } });
  play('5.04.04', {
    quick: {
      'improper-to-mixed': (r) => {
        const m = mix(r, 2, 6, [3, 4, 5, 6, 7, 8, 9]), { w, p, q, N } = m; if (w === p || w >= q) return null;
        return fair({ q: `Write ${m.imp} as a mixed number.`, a: m.s,
          x: [['swapped-whole-and-remainder', p + raw(w, q), `${N} ÷ ${q} = ${w} r ${p}. The ${w} is the whole number and the remainder ${p} is the new numerator.`], ['changed-denominator', w + raw(p, N), `The parts are still ${NAMES[q]}, so the denominator stays as ${q}.`]],
          why: `${N} ÷ ${q} = ${w} r ${p}, so there are ${w} wholes and ${raw(p, q)} left over.` });
      },
      'mixed-to-improper': (r) => {
        const m = mix(r, 2, 6, [3, 4, 5, 6, 7, 8, 9]), { w, p, q, N } = m, b = w * p + q; if (b === N || b === w + p) return null;
        return fair({ q: `Write ${m.s} as an improper fraction.`, a: m.imp,
          x: r.shuffle([['added-whole-number', raw(w + p, q), `This adds ${w} and ${p}. Each whole is ${raw(q, q)}, so multiply ${w} by ${q} first.`], ['multiplied-by-numerator', raw(b, q), `This works out ${w} × ${p} + ${q}. Multiply the whole number by the denominator, then add the numerator.`],
            ['joined-the-digits', raw(10 * w + p, q), `This writes the ${w} and the ${p} next to each other. ${w} wholes is ${w} × ${q} = ${w * q} ${NAMES[q]}, then add the ${p}.`]]).slice(0, 2),
          why: `${w} × ${q} + ${p} = ${N}, so ${m.s} = ${m.imp}.` });
      },
      'shaded-bars': (r) => {
        const m = mix(r, 1, 3, [3, 4, 5, 6, 8]), { w, p, q, N } = m;
        return fair({ q: 'Each bar is one whole. Which improper fraction shows how much is shaded?', diagram: wholes(m), a: m.imp,
          x: r.shuffle([['counted-all-parts', raw(N, (w + 1) * q), `One whole is ${q} parts, not ${(w + 1) * q}. Here more than 1 whole is shaded.`], ['one-whole-too-many', raw(N + q, q), `The last bar is not all shaded. Count its shaded parts only.`],
            ['last-bar-only', raw(p, q), `This is only the last bar. Count the shaded parts in the full ${w === 1 ? 'bar' : 'bars'} as well.`]]).slice(0, 2),
          why: `Each part is ${raw(1, q)}. There are ${w} × ${q} + ${p} = ${N} shaded parts.` });
      },
      'add-to-mixed': (r) => {
        const q = r.pick([5, 7, 8, 9]), a = r.int(2, q - 1), b = r.int(2, q - 1), S = a + b, p = S - q; if (p < 2 || gcd(p, q) > 1) return null;
        return fair({ q: `Work out ${raw(a, q)} + ${raw(b, q)}.\nGive your answer as a mixed number.`, a: '1' + raw(p, q),
          x: r.shuffle([['swapped-whole-and-remainder', p + raw(1, q), `${S} ÷ ${q} = 1 r ${p}. The 1 is the whole number and the ${p} is the numerator.`], ['added-denominators', '1' + raw(p, 2 * q), `The parts are still ${NAMES[q]}. Do not add the denominators.`],
            ...(gcd(S, 2 * q) === 1 ? [['added-tops-and-bottoms', raw(S, 2 * q), `This adds the denominators too: ${q} + ${q} = ${2 * q}. The parts are still ${NAMES[q]}, so only add the numerators.`]] : [])]).slice(0, 2),
          why: `${raw(a, q)} + ${raw(b, q)} = ${raw(S, q)}. ${S} ÷ ${q} = 1 r ${p}, so this is 1${raw(p, q)}.` });
      },
      'slices': (r) => {
        const q = r.pick([6, 8, 10]), [one, many] = r.pick([['pizza', 'pizzas'], ['cake', 'cakes'], ['pie', 'pies']]), w = r.int(2, 4), p = r.int(1, q - 1), more = q - p; if (new Set([more, p, w]).size < 3) return null;
        return { q: `${q} slices make 1 whole ${one}. There are ${w * q + p} slices. How many more slices are needed to make ${w + 1} whole ${many}?`, a: String(more),
          x: [['gave-remainder', String(p), `${w * q + p} ÷ ${q} = ${w} r ${p}. The ${p} is how many slices are left over, not how many more you need.`], ['gave-whole-number', String(w), `${w} is how many whole ${many} you can make now.`]],
          why: `${w + 1} whole ${many} need ${w + 1} × ${q} = ${(w + 1) * q} slices. ${(w + 1) * q} − ${w * q + p} = ${more}.` };
      },
      'which-is-biggest': (r) => {
        const q = r.pick([5, 7, 8, 9]), w = r.int(2, 4), p = r.int(2, q - 2), lo = r.int(1, p - 1), hi = r.int(p + 1, q - 1), imp = r.chance(0.5), low = w * q + lo;
        return fair({ q: 'Which is the biggest?', a: imp ? raw(w * q + p, q) : w + raw(p, q),
          x: [imp ? ['did-not-compare-exactly', w + raw(lo, q), `${w}${raw(lo, q)} = ${raw(low, q)}. The other fraction has more ${NAMES[q]}.`] : ['fooled-by-big-number', raw(low, q), `${low} looks big, but ${raw(low, q)} = ${w}${raw(lo, q)}.`], ['only-compared-fraction-part', w - 1 + raw(hi, q), `${raw(hi, q)} is a big fraction, but look at the whole number first. This is less than ${w}.`]],
          why: `Write them all as improper fractions: ${raw(w * q + p, q)}, ${raw(low, q)} and ${raw((w - 1) * q + hi, q)}. The biggest is ${raw(w * q + p, q)}.` });
      },
    },
    spot: {
      'swapped': (r) => {
        const m = mix(r, 2, 6, [4, 5, 6, 7, 8, 9]), { w, p, q, N } = m; if (w === p || w >= q) return null;
        return { q: `Write ${m.imp} as a mixed number.`, lines: [`${N} ÷ ${q} = ${w} r ${p}`, [`The whole number is ${p}`], maybe(r, `The denominator is still ${q}`), `Answer: ${p}${raw(w, q)}`], got: p + raw(w, q), a: m.s, form: true,
          why: `The remainder ${p} is the new numerator. The ${w} is how many wholes there are.`, fix: [`The whole number is ${w} and the numerator is ${p}`, `Answer: ${m.s}`] };
      },
      'added-whole-number': (r) => {
        const m = mix(r, 2, 6, [3, 4, 5, 6, 7, 8, 9]), { w, p, q, N } = m; if ((w + p) % q === 0) return null;
        return { q: `Write ${m.s} as an improper fraction.`, lines: r.shuffle([[`Numerator = ${w} + ${p} = ${w + p}`], `The denominator stays as ${q}`]).concat(`Answer: ${raw(w + p, q)}`), got: raw(w + p, q), a: m.imp, form: true,
          why: `Each whole is ${raw(q, q)}, so ${w} wholes is ${w} × ${q} = ${w * q} parts, not ${w}.`, fix: [`Numerator = ${w} × ${q} + ${p} = ${N}`, `Answer: ${m.imp}`] };
      },
      'changed-denominator': (r) => {
        const m = mix(r, 2, 6, [3, 4, 5, 6, 7, 8, 9]), { w, p, q, N } = m;
        return { q: `Write ${m.s} as an improper fraction.`, lines: r.shuffle([`Numerator = ${w} × ${q} + ${p} = ${N}`, [`Denominator = ${w} × ${q} = ${w * q}`]]).concat(`Answer: ${raw(N, w * q)}`), got: raw(N, w * q), a: m.imp, form: true,
          why: `The parts are still ${NAMES[q]}. The denominator does not change.`, fix: [`Denominator = ${q}`, `Answer: ${m.imp}`] };
      },
      'wrong-remainder': (r) => {
        const m = mix(r, 3, 8, [4, 6, 7, 8, 9]), { w, p, q, N } = m, e = p === q - 1 ? p - 1 : p + 1; if (e < 1) return null;
        return { q: `Write ${m.imp} as a mixed number.`, lines: [maybe(r, `Work out ${N} ÷ ${q}`), maybe(r, `${w} × ${q} = ${w * q}`), [`${N} − ${w * q} = ${e}`], `Answer: ${w}${raw(e, q)}`], got: w + raw(e, q), a: m.s, form: true,
          why: `${w * q} + ${e} = ${w * q + e}, not ${N}. The remainder is ${p}.`, fix: [`${N} − ${w * q} = ${p}`, `Answer: ${m.s}`] };
      },
      'added-denominators': (r) => {
        const q = r.pick([5, 7, 8, 9]), [a, b, c] = [1, 2, 3].map(() => r.int(2, q - 1)), S = a + b + c, w = Math.floor(S / q), p = S % q; if (w < 1 || !p || gcd(p, q) > 1) return null;
        return { q: `Work out ${raw(a, q)} + ${raw(b, q)} + ${raw(c, q)}.`, lines: r.shuffle([`Numerators: ${a} + ${b} + ${c} = ${S}`, [`The new denominator is ${q} + ${q} + ${q} = ${3 * q}`]]).concat(`Answer: ${raw(S, 3 * q)}`), got: raw(S, 3 * q), a: w + raw(p, q), form: true,
          why: `They are all ${NAMES[q]}, so the answer is in ${NAMES[q]} too. Do not add the denominators.`, fix: [`The denominator stays as ${q}: ${raw(S, q)}`, `${S} ÷ ${q} = ${w} r ${p}, so the answer is ${w}${raw(p, q)}`] };
      },
      'counted-all-parts': (r) => {
        const m = mix(r, 1, 3, [3, 4, 5, 6, 8]), { w, p, q, N } = m, T = (w + 1) * q;
        return { q: 'Each bar is one whole. Write the shaded amount as an improper fraction.', diagram: wholes(m), lines: r.shuffle([`${N} parts are shaded`, [`One whole is ${T} parts`]]).concat(`Answer: ${raw(N, T)}`), got: raw(N, T), a: m.imp, form: true,
          why: `Each bar is one whole, and each bar has ${q} parts.`, fix: [`One whole is ${q} parts`, `Answer: ${m.imp}`] };
      },
    },
  });

  /* ---------- 5.04.05 Fractions of amounts ---------- */
  const PRICED = ['on a book', 'on a game', 'on a present', 'on a football', 'at the cinema'];
  play('5.04.05', {
    quick: {
      'fraction-of-an-amount': (r) => {
        const [p, q] = prop(r, [3, 4, 5, 6, 7, 8, 9], 2), k = r.int(3, 12), T = q * k, d = (T / p) * q, wrong = T % p === 0; if (q - p === 1 && !wrong) return null;
        return { q: `Find ${raw(p, q)} of ${T}.`, a: String(p * k),
          x: r.shuffle([['did-not-divide', String(T * p), `This is ${T} × ${p}. Divide by ${q} first. The answer must be less than ${T}.`], ['found-one-part', String(k), `This is ${raw(1, q)} of ${T}. Now multiply by ${p}.`], wrong ? ['divided-by-numerator', String(d), `This works out ${T} ÷ ${p} × ${q}. Divide by the denominator, then multiply by the numerator.`] : ['gave-the-rest', String((q - p) * k), `This is ${raw(q - p, q)} of ${T}, the part that is left over.`]]).slice(0, 2),
          why: `${T} ÷ ${q} = ${k}, then ${k} × ${p} = ${p * k}.` };
      },
      'one-part': (r) => {
        const q = r.int(4, 9), k = r.int(4, 12), T = q * k, e = k + r.pick([-1, 1]); if (T - q === k) return null;
        return { q: `Find ${raw(1, q)} of ${T}.`, a: String(k),
          x: r.shuffle([['took-away', String(T - q), `This is ${T} − ${q}. To find ${raw(1, q)}, divide by ${q}.`], ['gave-the-rest', String(T - k), `This is what is left after you take ${raw(1, q)} away.`],
            ['division-fact', String(e), `${q} × ${e} = ${q * e}, not ${T}. Check the division.`]]).slice(0, 2),
          why: `Divide by the denominator: ${T} ÷ ${q} = ${k}.` };
      },
      'find-the-whole': (r) => {
        const [p, q] = prop(r, [3, 4, 5, 6, 7, 8, 9], 2), k = r.int(3, 12), v = p * k, w = v % q === 0, skip = r.pick([0, 1, 1, 1, 2]);
        return { q: `${raw(p, q)} of a number is ${v}. What is the number?`, a: String(q * k),
          x: [w ? ['found-fraction-of-it', String((v / q) * p), `This is ${raw(p, q)} of ${v}. But ${v} is already ${raw(p, q)} of the number, so work backwards.`] : ['found-one-part', String(k), `This is ${raw(1, q)} of the number. The whole number is ${raw(q, q)}, so multiply by ${q}.`], ['did-not-divide-first', String(v * q), `This is ${v} × ${q}. First divide ${v} by ${p} to find ${raw(1, q)}.`],
            ...(q - p > 1 ? [['added-one-part', String(v + k), `This adds one more part, ${k}. That makes ${raw(p + 1, q)} of the number. The whole number is ${raw(q, q)}.`]] : [])].filter((o, i, l) => l.length < 3 || i !== skip),
          why: `${v} ÷ ${p} = ${k}, so ${raw(1, q)} is ${k}. Then ${k} × ${q} = ${q * k}.` };
      },
      'money-left': (r) => {
        const [p, q] = prop(r, [4, 5, 6, 7, 8], 1), k = r.int(3, 9), T = q * k, nm = r.name(); if (q - p < 2 || p === q - p) return null;
        return { q: `${nm} has £${T}. ${nm} spends ${raw(p, q)} of it ${r.pick(PRICED)}. How much money is left?`, a: `£${(q - p) * k}`,
          x: [['gave-amount-spent', `£${p * k}`, `This is how much ${nm} spends. Take it away from £${T}.`], p === 1 ? ['took-away-denominator', `£${T - q}`, `This takes away £${q}. Find ${raw(1, q)} of £${T} first.`] : ['took-away-one-part', `£${T - k}`, `This takes away only ${raw(1, q)} of the money.`]],
          why: `£${T} ÷ ${q} = £${k}${p > 1 ? `, and £${k} × ${p} = £${p * k}` : ''}. Then £${T} − £${p * k} = £${(q - p) * k}.` };
      },
      'which-is-most': (r) => {
        const mk = () => { const [p, q] = prop(r, [2, 3, 4, 5, 6]), k = r.int(4, 10); return { p, q, T: q * k, v: p * k, f: p / q, s: `${raw(p, q)} of ${q * k}` }; }; let A, B, C, n = 0;
        do { A = mk(); B = mk(); C = mk(); } while (++n < 60 && !(A.v > B.v && A.v > C.v && B.f > A.f && B.f > C.f && C.T > A.T && C.T > B.T && B.v !== C.v)); if (n >= 60) return null;
        return { q: 'Which is worth the most?', a: A.s,
          x: [['biggest-fraction', B.s, `${raw(B.p, B.q)} is the biggest fraction, but it is a fraction of a smaller amount. It is ${B.v}.`], ['biggest-amount', C.s, `${C.T} is the biggest amount, but ${raw(C.p, C.q)} of it is only ${C.v}.`]],
          why: `Work them all out: ${A.s} is ${A.v}, ${B.s} is ${B.v} and ${C.s} is ${C.v}.` };
      },
      'not-in-the-group': (r) => {
        const [p, q] = prop(r, [4, 5, 7, 8, 9], 2), k = r.int(4, 9), u = q - p, [who, do1, not] = r.pick([['pupils in Year 5', 'walk to school', 'do not walk to school'], ['children at a party', 'are wearing a hat', 'are not wearing a hat'], ['pupils in a choir', 'play the piano', 'do not play the piano']]); if (u < 2) return null;
        return { q: `${raw(p, q)} of the ${who} ${do1}. That is ${p * k} ${who.split(' ')[0]}. How many ${not}?`, a: String(u * k),
          x: r.shuffle([['gave-the-whole', String(q * k), `This is how many there are altogether. Take away the ${p * k} who ${do1}.`], ['found-one-part', String(k), `This is ${raw(1, q)} of them. ${raw(u, q)} of them ${not}.`],
            ...(u !== k ? [['gave-number-of-parts', String(u), `${u} is the number of parts that ${not}. Each part is ${k} ${who.split(' ')[0]}, so multiply.`]] : [])]).slice(0, 2),
          why: `${raw(1, q)} is ${p * k} ÷ ${p} = ${k}. ${raw(u, q)} of them ${not}: ${k} × ${u} = ${u * k}.` };
      },
    },
    spot: {
      'divided-by-numerator': (r) => {
        const [p, q] = prop(r, [3, 4, 5, 7, 8], 2), T = p * q * r.int(1, 5); if (T > 120) return null;
        return { q: `Find ${raw(p, q)} of ${T}.`, lines: [[`Divide by ${p} to find one part`], `${T} ÷ ${p} = ${T / p}`, `${T / p} × ${q} = ${(T / p) * q}`], got: String((T / p) * q), a: String((T / q) * p),
          why: `${raw(p, q)} means ${p} out of ${q} equal parts, so divide by ${q}. The answer must be less than ${T}.`, fix: [`${T} ÷ ${q} = ${T / q}`, `${T / q} × ${p} = ${(T / q) * p}`] };
      },
      'stopped-at-one-part': (r) => {
        const [p, q] = prop(r, [4, 5, 6, 7, 8, 9], 2), k = r.int(3, 12);
        return { q: `Find ${raw(p, q)} of ${q * k}.`, lines: [maybe(r, 'Divide by the denominator'), `${q * k} ÷ ${q} = ${k}`, [`So ${raw(p, q)} of ${q * k} is ${k}`]], got: String(k), a: String(p * k),
          why: `${k} is only ${raw(1, q)}. You need ${p} of these parts.`, fix: [`${k} × ${p} = ${p * k}`] };
      },
      'whole-the-wrong-way': (r) => {
        const [p, q] = prop(r, [3, 4, 5, 6, 7, 8], 2), m = r.int(1, 5), v = p * q * m; if (v > 100) return null;
        return { q: `${raw(p, q)} of a number is ${v}. What is the number?`, lines: [[`${raw(1, q)} of the number is ${v} ÷ ${q} = ${v / q}`], `${v / q} × ${p} = ${(v / q) * p}`, `The number is ${(v / q) * p}`], got: String((v / q) * p), a: String((v / p) * q),
          why: `${v} is ${p} parts, not ${q} parts. Divide by ${p} to find one part.`, fix: [`${raw(1, q)} of the number is ${v} ÷ ${p} = ${v / p}`, `The number is ${v / p} × ${q} = ${(v / p) * q}`] };
      },
      'division-fact': (r) => {
        const [p, q] = prop(r, [6, 7, 8, 9], 2), k = r.int(4, 11), e = k + r.pick([-1, 1]);
        return { q: `Find ${raw(p, q)} of ${q * k}.`, lines: [maybe(r, `Divide by ${q}, then multiply by ${p}`), [`${q * k} ÷ ${q} = ${e}`], `${e} × ${p} = ${e * p}`], got: String(e * p), a: String(k * p),
          why: `${q} × ${e} = ${q * e}, not ${q * k}.`, fix: [`${q * k} ÷ ${q} = ${k}`, `${k} × ${p} = ${k * p}`] };
      },
      'gave-amount-spent': (r) => {
        const [p, q] = prop(r, [3, 4, 5, 6, 7, 8], 2), k = r.int(3, 9), T = q * k, nm = r.name(); if (p * 2 === q) return null;
        return { q: `${nm} has £${T} and spends ${raw(p, q)} of it ${r.pick(PRICED)}. How much is left?`, lines: [`£${T} ÷ ${q} = £${k}`, `£${k} × ${p} = £${p * k}`, [`So £${p * k} is left`]], got: `£${p * k}`, a: `£${(q - p) * k}`,
          why: `£${p * k} is how much ${nm} spends. There is one more step.`, fix: [`£${T} − £${p * k} = £${(q - p) * k}`, `So £${(q - p) * k} is left`] };
      },
      'fraction-of-what-is-left': (r) => {
        const A = r.int(3, 6), B = r.int(2, 6), T = lcm(A, B) * r.int(1, 6), x = T / A, L = T - x, y = T / B, bad = L / B, nm = r.name(); if (A === B || T > 90 || L % B || L - y < 1) return null;
        return { q: `${nm} has £${T}. ${nm} spends ${raw(1, A)} of the £${T} on a book and ${raw(1, B)} of the £${T} on a game. How much is left?`, lines: [`Book: £${T} ÷ ${A} = £${x}`, [`Game: £${L} ÷ ${B} = £${bad}`], `Left: £${T} − £${x} − £${bad} = £${L - bad}`], got: `£${L - bad}`, a: `£${L - y}`,
          why: `The game costs ${raw(1, B)} of the £${T}, not ${raw(1, B)} of what is left after the book.`, fix: [`Game: £${T} ÷ ${B} = £${y}`, `Left: £${T} − £${x} − £${y} = £${L - y}`] };
      },
    },
  });
})();
