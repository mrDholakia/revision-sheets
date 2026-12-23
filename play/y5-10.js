/* Quick test and Spot the mistake · Year 5 · Unit 5.10 Fractions and Decimals */
(function () {
  const { play, maybe, fmt: F } = RS;
  const gcd = F.gcd, lcm = F.lcm;
  const N = (v) => F.n(F.round(v, 5));
  const raw = (a, b) => '{' + a + '|' + b + '}'; // fraction exactly as written
  const ans = (a, b) => F.mixed(a, b);           // simplest form, mixed if improper
  const tidy = (a, b) => (gcd(a, b) > 1 || a >= b ? ' = ' + ans(a, b) : '');
  /** proper fraction p/q in simplest form, q from the list */
  const prop = (r, qs) => { const q = r.pick(qs); let p; do { p = r.int(1, q - 1); } while (gcd(p, q) !== 1); return [p, q]; };
  const two = (r, a, list) => { const s = new Set([a]), o = r.shuffle(list.filter(Boolean)).filter((t) => (s.has(t[1]) ? false : s.add(t[1]))); return o.length < 2 ? null : o.slice(0, 2); };
  /** a quick question with two wrong answers taken from the list, or null if there are not two */
  const Q = (r, q, a, list, why, o) => { const x = two(r, a, list); return x && Object.assign({ q, a, x, why }, o); };
  const PAIRS = [[2, 3], [2, 5], [3, 4], [3, 5], [4, 5], [2, 7], [3, 7], [4, 6], [6, 8], [4, 10], [6, 9], [5, 6]];
  /** two proper fractions with different denominators, and both over the lowest common denominator */
  const pair = (r, from = PAIRS) => { const [x, y] = r.shuffle(r.pick(from)), [a, b] = prop(r, [x]), [c, d] = prop(r, [y]), L = lcm(b, d); return { a, b, c, d, L, A: (a * L) / b, C: (c * L) / d }; };

  /* ---------- 5.10.01 Same denominator ---------- */
  play('5.10.01', {
    quick: {
      'add-fractions': (r) => {
        const d = r.int(5, 12), a = r.int(1, d - 2), b = r.int(1, d - 1 - a);
        return Q(r, `Work out ${raw(a, d)} + ${raw(b, d)}.`, ans(a + b, d), [
          ['added-denominators', ans(a + b, 2 * d), `This adds the denominators as well. The pieces stay the same size, so keep the ${d}.`],
          a * b < d ? ['multiplied-numerators', ans(a * b, d), `This multiplies ${a} and ${b}. Add the numerators.`] : null,
          a !== b ? ['subtracted', ans(Math.abs(a - b), d), 'This takes away instead of adding.'] : null,
        ], `Add the numerators and keep the denominator: ${raw(a + b, d)}${gcd(a + b, d) > 1 ? ' = ' + ans(a + b, d) : ''}.`);
      },
      'mixed-to-improper': (r) => {
        const w = r.int(2, 6), [p, q] = prop(r, [3, 4, 5, 6, 7, 8, 9]), T = w * q + p, bad = [w + p, w * p, w * p + q]; if (bad.some((v) => gcd(v, q) > 1 || v === T || v < q)) return null;
        return Q(r, `Write ${w}${raw(p, q)} as an improper fraction.`, raw(T, q), [
          ['added-whole-to-top', raw(w + p, q), `This is ${w} + ${p}. Each whole is ${raw(q, q)}, so ${w} wholes are ${raw(w * q, q)}.`],
          ['multiplied-by-top', raw(w * p, q), `This is ${w} × ${p}. Multiply ${w} by the denominator, then add ${p}.`],
          ['used-wrong-numbers', raw(w * p + q, q), `This is ${w} × ${p} + ${q}. It should be ${w} × ${q} + ${p}.`],
          gcd(10 * w + p, q) === 1 ? ['joined-the-digits', raw(10 * w + p, q), `This writes the ${w} and the ${p} next to each other. Work out ${w} × ${q} + ${p}.`] : null,
        ], `${w} × ${q} + ${p} = ${T}, so it is ${raw(T, q)}.`);
      },
      'improper-to-mixed': (r) => {
        const q = r.pick([3, 4, 5, 6, 7, 8, 9]), w = r.int(2, 6), p = r.int(1, q - 1), T = w * q + p; if (gcd(p, q) > 1) return null;
        return Q(r, `Write ${raw(T, q)} as a mixed number.`, w + raw(p, q), [
          w < q && w !== p && gcd(w, q) === 1 ? ['swapped-numbers', p + raw(w, q), `${T} ÷ ${q} = ${w} r ${p}. The ${w} is the whole number and the remainder ${p} goes on top.`] : null,
          ['counted-to-next-whole', w + raw(q - p, q), `${q - p} is how many more are needed to reach the next whole. Use the remainder, ${p}.`],
          ['one-whole-too-many', w + 1 + raw(p, q), `${w + 1} wholes would be ${raw((w + 1) * q, q)}, which is too many.`],
        ], `${T} ÷ ${q} = ${w} r ${p}, so it is ${w}${raw(p, q)}.`);
      },
      'add-mixed': (r) => {
        const q = r.int(3, 9), a = r.int(1, q - 1), b = r.int(1, q - 1), u = r.int(1, 4), v = r.int(1, 3), T = (u + v) * q + a + b; if (a + b <= q || gcd(a, q) > 1 || gcd(b, q) > 1) return null;
        return Q(r, `Work out ${u}${raw(a, q)} + ${v}${raw(b, q)}.`, ans(T, q), [
          ['lost-a-whole', ans(T - q, q), `${raw(a, q)} + ${raw(b, q)} = ${raw(a + b, q)}, which is more than 1. Add that extra whole.`],
          ['added-denominators', ans((u + v) * 2 * q + a + b, 2 * q), `This adds the denominators. Keep the ${q}.`],
          ['one-whole-too-many', ans(T + q, q), `This has one whole too many. ${u} + ${v} = ${u + v}, and there is one more from the fractions.`],
        ], `${raw(u * q + a, q)} + ${raw(v * q + b, q)} = ${raw(T, q)} = ${ans(T, q)}.`);
      },
      'subtract-mixed': (r) => {
        const q = r.int(4, 9), a = r.int(1, q - 2), b = r.int(a + 1, q - 1), v = r.int(1, 3), u = v + r.int(2, 4), T = (u - v) * q + a - b; if (gcd(a, q) > 1 || gcd(b, q) > 1) return null;
        return Q(r, `Work out ${u}${raw(a, q)} − ${v}${raw(b, q)}.`, ans(T, q), [
          ['small-from-big', ans((u - v) * q + b - a, q), `This works out ${raw(b, q)} − ${raw(a, q)}, the wrong way round. Exchange one whole first.`],
          ['forgot-the-exchange', ans(T + q, q), `One whole was exchanged for ${raw(q, q)}, but it was not taken away from the wholes.`],
          ['exchanged-and-swapped', ans((u - v - 1) * q + b - a, q), `The whole number is right, but the fractions were taken away the wrong way round.`],
        ], `${raw(u * q + a, q)} − ${raw(v * q + b, q)} = ${raw(T, q)}${tidy(T, q)}.`);
      },
      'whole-subtract-mixed': (r) => {
        const [p, q] = prop(r, [3, 4, 5, 6, 7, 8, 9]), v = r.int(1, 3), W = v + r.int(2, 5), T = (W - v) * q - p;
        return Q(r, `Work out ${W} − ${v}${raw(p, q)}.`, ans(T, q), [
          ['ignored-the-fraction', W - v + raw(p, q), `This is ${W} − ${v} with the ${raw(p, q)} written after it. The ${raw(p, q)} must be taken away too.`],
          ['forgot-the-exchange', W - v + raw(q - p, q), `One whole was exchanged for ${raw(q, q)}, but it was not taken away from the wholes.`],
          ['kept-the-fraction', W - v - 1 + raw(p, q), `The whole number is right, but 1 − ${raw(p, q)} is ${raw(q - p, q)}, not ${raw(p, q)}.`],
        ], `${raw(W * q, q)} − ${raw(v * q + p, q)} = ${raw(T, q)} = ${ans(T, q)}.`);
      },
    },
    spot: {
      'added-denominators': (r) => {
        const q = r.pick([3, 4, 5, 7, 8, 9]), a = r.int(1, q - 1), b = r.int(1, q - 1), u = r.int(1, 3), v = r.int(1, 3), A = u * q + a, B = v * q + b; if (gcd(a, q) > 1 || gcd(b, q) > 1) return null;
        return { q: `Work out ${u}${raw(a, q)} + ${v}${raw(b, q)}.`, lines: [`${u}${raw(a, q)} = ${raw(A, q)} and ${v}${raw(b, q)} = ${raw(B, q)}`, [`${raw(A, q)} + ${raw(B, q)} = ${raw(A + B, 2 * q)}`], `Answer: ${ans(A + B, 2 * q)}`], got: ans(A + B, 2 * q), a: ans(A + B, q),
          why: `The denominators were added. The pieces stay the same size, so keep the ${q}.`, fix: [`${raw(A, q)} + ${raw(B, q)} = ${raw(A + B, q)}`, `Answer: ${ans(A + B, q)}`] };
      },
      'wrong-improper-fraction': (r) => {
        const [p, q] = prop(r, [4, 5, 7, 8, 9]), w = r.int(2, 4), b = r.int(1, q - 1), T = w * q + p, bad = w * p + q; if (bad === T || gcd(b, q) > 1) return null;
        return { q: `Work out ${w}${raw(p, q)} + ${raw(b, q)}.`, lines: [[`${w}${raw(p, q)} = ${raw(bad, q)}`], `${raw(bad, q)} + ${raw(b, q)} = ${raw(bad + b, q)}`, `Answer: ${ans(bad + b, q)}`], got: ans(bad + b, q), a: ans(T + b, q),
          why: `This worked out ${w} × ${p} + ${q}. Multiply the whole number by the denominator, then add the numerator.`, fix: [`${w}${raw(p, q)} = ${raw(T, q)}`, `${raw(T, q)} + ${raw(b, q)} = ${raw(T + b, q)}`, `Answer: ${ans(T + b, q)}`] };
      },
      'small-from-big': (r) => {
        const q = r.pick([5, 7, 8, 9, 11]), a = r.int(1, q - 2), b = r.int(a + 1, q - 1), v = r.int(1, 3), u = v + r.int(2, 4), T = (u - v) * q + a - b; if (gcd(a, q) > 1 || gcd(b, q) > 1) return null; const g = ans((u - v) * q + b - a, q); if (g === ans(T, q)) return null;
        return { q: `Work out ${u}${raw(a, q)} − ${v}${raw(b, q)}.`, lines: [`${u} − ${v} = ${u - v}`, [`${raw(a, q)} − ${raw(b, q)} = ${raw(b - a, q)}`], `Answer: ${g}`], got: g, a: ans(T, q),
          why: `This took the smaller fraction from the bigger one. Change both numbers to improper fractions instead.`, fix: [`${raw(u * q + a, q)} − ${raw(v * q + b, q)} = ${raw(T, q)}`, `Answer: ${ans(T, q)}`] };
      },
      'lost-a-whole': (r) => {
        const q = r.pick([4, 5, 7, 8, 9]), a = r.int(1, q - 1), b = r.int(1, q - 1), u = r.int(1, 4), v = r.int(1, 3), s = a + b; if (s <= q || gcd(a, q) > 1 || gcd(b, q) > 1) return null; const T = (u + v) * q + s;
        return { q: `Work out ${u}${raw(a, q)} + ${v}${raw(b, q)}.`, lines: [maybe(r, `${u} + ${v} = ${u + v}`), `${raw(a, q)} + ${raw(b, q)} = ${raw(s, q)}`, [`${raw(s, q)} = ${raw(s - q, q)}`], `Answer: ${ans(T - q, q)}`], got: ans(T - q, q), a: ans(T, q),
          why: `${raw(s, q)} is more than one whole. The whole was left out.`, fix: [`${raw(s, q)} = 1${raw(s - q, q)}`, `Answer: ${ans(T, q)}`] };
      },
      'whole-as-fraction': (r) => {
        const q = r.pick([5, 6, 7, 8, 9, 10]), W = r.int(2, q - 1), p = r.int(1, W - 1); if (gcd(p, q) > 1) return null; const T = W * q - p;
        return { q: `Work out ${W} − ${raw(p, q)}.`, lines: [[`${W} = ${raw(W, q)}`], `${raw(W, q)} − ${raw(p, q)} = ${raw(W - p, q)}`, `Answer: ${ans(W - p, q)}`], got: ans(W - p, q), a: ans(T, q),
          why: `Each whole is ${raw(q, q)}, so ${W} wholes are ${raw(W * q, q)}.`, fix: [`${W} = ${raw(W * q, q)}`, `${raw(W * q, q)} − ${raw(p, q)} = ${raw(T, q)}`, `Answer: ${ans(T, q)}`] };
      },
      'swapped-whole-and-remainder': (r) => {
        const q = r.pick([5, 6, 7, 8, 9]), w = r.int(2, q - 1), p = r.int(1, q - 1), T = w * q + p; if (w > 6 || w === p || gcd(p, q) > 1 || gcd(w, q) > 1) return null; const x = r.int(q + 1, T - q - 1), y = T - x; if (gcd(x, q) > 1 || gcd(y, q) > 1) return null;
        return { q: `Work out ${raw(x, q)} + ${raw(y, q)}. Give your answer as a mixed number.`, lines: [`${raw(x, q)} + ${raw(y, q)} = ${raw(T, q)}`, `${T} ÷ ${q} = ${w} r ${p}`, [`So ${raw(T, q)} = ${p}${raw(w, q)}`]], got: p + raw(w, q), a: w + raw(p, q),
          why: `The numbers are the wrong way round. ${w} is the number of wholes, and the remainder ${p} goes on top.`, fix: [`${T} ÷ ${q} = ${w} r ${p}`, `So ${raw(T, q)} = ${w}${raw(p, q)}`] };
      },
    },
  });

  /* ---------- 5.10.02 Different denominators ---------- */
  play('5.10.02', {
    quick: {
      'add': (r) => {
        const { a, b, c, d, L, A, C } = pair(r);
        return Q(r, `Work out ${raw(a, b)} + ${raw(c, d)}.`, ans(A + C, L), [
          ['added-tops-and-bottoms', ans(a + c, b + d), 'This adds the numerators and adds the denominators. Change to the same denominator first.'],
          ['tops-not-changed', ans(a + c, L), `The denominator was changed to ${L}, but the numerators were not changed to match.`],
          A !== a ? ['changed-only-one', ans(A + c, L), `${raw(a, b)} = ${raw(A, L)}, but ${raw(c, d)} must be changed as well.`] : null,
          a + c !== Math.min(b, d) && a + c < 2 * Math.min(b, d) ? ['kept-one-denominator', ans(a + c, Math.min(b, d)), `This adds the numerators and keeps the ${Math.min(b, d)}. Change both fractions to the same denominator first.`] : null,
        ], `${raw(a, b)} + ${raw(c, d)} = ${raw(A, L)} + ${raw(C, L)} = ${raw(A + C, L)}${tidy(A + C, L)}.`);
      },
      'subtract': (r) => {
        const { a, b, c, d, L, A, C } = pair(r); if (A <= C) return null;
        return Q(r, `Work out ${raw(a, b)} − ${raw(c, d)}.`, ans(A - C, L), [
          a > c ? ['tops-not-changed', ans(a - c, L), `The denominator was changed to ${L}, but the numerators were not changed to match.`] : null,
          A > c && C !== c ? ['changed-only-one', ans(A - c, L), `${raw(a, b)} = ${raw(A, L)}, but ${raw(c, d)} must be changed as well.`] : null,
          a > c && b > d && a - c < b - d ? ['subtracted-tops-and-bottoms', ans(a - c, b - d), 'This subtracts the numerators and subtracts the denominators. Change to the same denominator first.'] : null,
          ['added', ans(A + C, L), 'This adds the fractions. The question says subtract.'],
        ], `${raw(a, b)} − ${raw(c, d)} = ${raw(A, L)} − ${raw(C, L)} = ${raw(A - C, L)}${tidy(A - C, L)}.`);
      },
      'equivalent-fraction': (r) => {
        const [p, q] = prop(r, [3, 4, 5, 6, 7, 8, 9]), k = r.int(2, 5), D = q * k; if (p < 2) return null;
        return Q(r, `What is the missing number?\n${raw(p, q)} = ${raw('?', D)}`, String(p * k), [
          ['top-not-changed', String(p), `The denominator was multiplied by ${k}, so the numerator must be too.`],
          ['added-the-same', String(p + D - q), `This adds ${D - q} to the top because ${q} + ${D - q} = ${D}. Multiply instead: ${q} × ${k} = ${D}.`],
          ['wrote-the-multiplier', String(k), `${k} is the number to multiply by. Now multiply ${p} by ${k}.`],
        ], `${q} × ${k} = ${D}, so ${p} × ${k} = ${p * k}.`);
      },
      'lowest-common-denominator': (r) => {
        const { a, b, c, d, L } = pair(r), M = Math.max(b, d);
        return Q(r, `What is the lowest common denominator of ${raw(a, b)} and ${raw(c, d)}?`, String(L), [
          ['added-denominators', String(b + d), `This is ${b} + ${d}. The denominator must be in both times tables.`],
          b * d !== L ? ['not-the-lowest', String(b * d), `${b * d} is in both times tables, but there is a smaller number that is too.`] : ['used-the-bigger-one', String(M), `${M} is not in the ${Math.min(b, d)} times table.`],
          b * d === L ? ['not-the-lowest', String(2 * L), `${2 * L} is in both times tables, but there is a smaller number that is too.`] : null,
        ], `${L} is the smallest number in both the ${b} times table and the ${d} times table.`);
      },
      'add-mixed': (r) => {
        const { a, b, c, d, L, A, C } = pair(r), u = r.int(1, 4), v = r.int(1, 3), W = u + v, T = W * L + A + C;
        return Q(r, `Work out ${u}${raw(a, b)} + ${v}${raw(c, d)}.`, ans(T, L), [
          A + C > L ? ['lost-a-whole', ans(T - L, L), `The fractions add up to ${raw(A + C, L)}, which is more than 1. Add that extra whole.`] : ['one-whole-too-many', ans(T + L, L), `The fractions add up to ${raw(A + C, L)}, which is less than 1. There is no extra whole.`],
          ['tops-not-changed', ans(W * L + a + c, L), `The denominator was changed to ${L}, but the numerators were not changed to match.`],
          ['added-tops-and-bottoms', ans(W * (b + d) + a + c, b + d), 'This adds the numerators and adds the denominators. Change to the same denominator first.'],
        ], `${raw(a, b)} + ${raw(c, d)} = ${raw(A, L)} + ${raw(C, L)} = ${raw(A + C, L)}. Add ${u} + ${v} = ${W} to get ${ans(T, L)}.`);
      },
      'subtract-mixed': (r) => {
        const { a, b, c, d, L, A, C } = pair(r), v = r.int(1, 3), u = v + r.int(2, 3), T = (u - v) * L + A - C; if (A >= C || L > 24) return null;
        return Q(r, `Work out ${u}${raw(a, b)} − ${v}${raw(c, d)}.`, ans(T, L), [
          ['small-from-big', ans((u - v) * L + C - A, L), `This works out ${raw(C, L)} − ${raw(A, L)}, the wrong way round. Exchange one whole first.`],
          ['forgot-the-exchange', ans(T + L, L), `One whole was exchanged for ${raw(L, L)}, but it was not taken away from the wholes.`],
          ['exchanged-and-swapped', ans((u - v - 1) * L + C - A, L), 'The whole number is right, but the fractions were taken away the wrong way round.'],
        ], `${raw(u * L + A, L)} − ${raw(v * L + C, L)} = ${raw(T, L)}${tidy(T, L)}.`);
      },
    },
    spot: {
      'added-tops-and-bottoms': (r) => {
        const { a, b, c, d, L, A, C } = pair(r);
        return { q: `Work out ${raw(a, b)} + ${raw(c, d)}.`, lines: [[`${raw(a, b)} + ${raw(c, d)} = ${raw(a + c, b + d)}`], `Answer: ${ans(a + c, b + d)}`], got: ans(a + c, b + d), a: ans(A + C, L),
          why: `The denominators were added. ${raw(a, b)} and ${raw(c, d)} have different-sized pieces, so change them to the same denominator.`, fix: [`${raw(A, L)} + ${raw(C, L)} = ${raw(A + C, L)}`, `Answer: ${ans(A + C, L)}`] };
      },
      'top-not-changed': (r) => {
        const { a, b, c, d, L, A, C } = pair(r); if (A === a) return null; const g = a + C;
        return { q: `Work out ${raw(a, b)} + ${raw(c, d)}.`, lines: [`The LCM of ${b} and ${d} is ${L}`, ...r.shuffle([[`${raw(a, b)} = ${raw(a, L)}`], C === c ? maybe(r, `${raw(c, d)} already has the denominator ${L}`) : `${raw(c, d)} = ${raw(C, L)}`]), `${raw(a, L)} + ${raw(C, L)} = ${raw(g, L)}`, `Answer: ${ans(g, L)}`], got: ans(g, L), a: ans(A + C, L),
          why: `The denominator was multiplied by ${L / b}, but the numerator was not. Do the same to the top and the bottom.`, fix: [`${raw(a, b)} = ${raw(A, L)}`, `${raw(A, L)} + ${raw(C, L)} = ${raw(A + C, L)}`, `Answer: ${ans(A + C, L)}`] };
      },
      'added-the-same': (r) => {
        const { a, b, c, d, L, A, C } = pair(r), bad = a + L - b; if (A === a || bad <= C || A <= C) return null;
        return { q: `Work out ${raw(a, b)} − ${raw(c, d)}.`, lines: [maybe(r, `The LCM of ${b} and ${d} is ${L}`), [`${raw(a, b)} = ${raw(bad, L)}`], C === c ? null : `${raw(c, d)} = ${raw(C, L)}`, `${raw(bad, L)} − ${raw(C, L)} = ${raw(bad - C, L)}`, `Answer: ${ans(bad - C, L)}`], got: ans(bad - C, L), a: ans(A - C, L),
          why: `${L - b} was added to the top and the bottom. For an equal fraction, multiply the top and the bottom by ${L / b}.`, fix: [`${raw(a, b)} = ${raw(A, L)}`, `${raw(A, L)} − ${raw(C, L)} = ${raw(A - C, L)}`, `Answer: ${ans(A - C, L)}`] };
      },
      'simplified-top-only': (r) => {
        const { a, b, c, d, L, A, C } = pair(r, [[2, 6], [3, 6], [2, 10], [5, 10], [4, 12], [3, 12], [10, 15], [5, 15], [4, 20], [6, 10]]), s = A + C, g = gcd(s, L); if (g === 1 || s >= L || gcd(s / g, L) > 1) return null;
        return { q: `Work out ${raw(a, b)} + ${raw(c, d)} in its simplest form.`, lines: [maybe(r, `The LCM of ${b} and ${d} is ${L}`), `${raw(A, L)} + ${raw(C, L)} = ${raw(s, L)}`, [`${raw(s, L)} = ${raw(s / g, L)}`], `Answer: ${raw(s / g, L)}`], got: raw(s / g, L), a: ans(s, L),
          why: `Only the numerator was divided by ${g}. Divide the denominator by ${g} too.`, fix: [`${raw(s, L)} = ${raw(s / g, L / g)}`, `Answer: ${ans(s, L)}`] };
      },
      'lost-a-whole': (r) => {
        const { a, b, c, d, L, A, C } = pair(r), s = A + C, u = r.int(1, 4), v = r.int(1, 3); if (s <= L) return null; const f = ans(s, L), T = (u + v) * L + s, g = ans(T - L, L);
        return { q: `Work out ${u}${raw(a, b)} + ${v}${raw(c, d)}.`, lines: [`${raw(a, b)} + ${raw(c, d)} = ${raw(A, L)} + ${raw(C, L)} = ${raw(s, L)}`, maybe(r, `${raw(s, L)} = ${f}`), [`${u} + ${v} + ${f} = ${g}`]], got: g, a: ans(T, L),
          why: `${f} has a whole in it too. The whole numbers are ${u}, ${v} and 1.`, fix: [`${u} + ${v} + 1 = ${u + v + 1}`, `Answer: ${ans(T, L)}`] };
      },
    },
  });

  /* ---------- 5.10.03 Multiplying a fraction by a whole number ---------- */
  /** an amount with its unit: "litre" for 1 or less, as on the sheet */
  const amt = (a, b, u) => `${ans(a, b)} ${u === 'litres' && a <= b ? 'litre' : u}`;
  play('5.10.03', {
    quick: {
      'answer-above-1': (r) => {
        const [p, q] = prop(r, [3, 4, 5, 6, 7, 8, 9]), k = r.int(2, 9); if (k * p <= q || (k * p) % q === 0) return null;
        return Q(r, `Work out ${k} × ${raw(p, q)}.`, ans(k * p, q), [
          ['multiplied-top-and-bottom', ans(p, q), `This multiplies the top and the bottom by ${k}, so it is still worth ${raw(p, q)}. Multiply only the top.`],
          ['joined-them', k + raw(p, q), `${k}${raw(p, q)} means ${k} **plus** ${raw(p, q)}, not ${k} times ${raw(p, q)}.`],
          ['added', ans(k + p, q), `This adds ${k} to the numerator. Multiply ${p} by ${k}.`],
        ], `${k} × ${p} = ${k * p}, so it is ${raw(k * p, q)} = ${ans(k * p, q)}.`);
      },
      'answer-below-1': (r) => {
        const [p, q] = prop(r, [5, 7, 8, 9, 10, 11, 12]), k = r.int(2, 5); if (k * p >= q) return null;
        return Q(r, `Work out ${k} × ${raw(p, q)}.`, ans(k * p, q), [
          ['multiplied-the-bottom', ans(p, k * q), `This multiplies the denominator by ${k}. That makes the fraction smaller. Multiply the numerator.`],
          ['multiplied-top-and-bottom', ans(p, q), `This multiplies the top and the bottom by ${k}, so it is still worth ${raw(p, q)}. Multiply only the top.`],
          k + p < q ? ['added', ans(k + p, q), `This adds ${k} to the numerator. Multiply ${p} by ${k}.`] : null,
        ], `${k} × ${p} = ${k * p}. Keep the denominator: ${raw(k * p, q)}${tidy(k * p, q)}.`);
      },
      'story': (r) => {
        const [p, q] = prop(r, [3, 4, 5, 8]), k = r.int(3, 9), [t, u] = r.pick([['Each jug holds #. How much do * jugs hold?', 'litres'], ['A runner goes round a # track * times. How far is that?', 'km'], ['Each parcel weighs #. How much do * parcels weigh?', 'kg']]), U = u === 'litres' ? 'litre' : u; if (k * p <= q || (k * p) % q === 0) return null;
        return Q(r, t.replace('#', `${raw(p, q)} ${U}`).replace('*', k), amt(k * p, q, u), [
          ['joined-them', `${k}${raw(p, q)} ${u}`, `${k}${raw(p, q)} means ${k} **plus** ${raw(p, q)}. Multiply instead.`],
          ['added', amt(k + p, q, u), `This adds ${k} to the numerator. Multiply ${p} by ${k}.`],
          ['one-too-few', amt((k - 1) * p, q, u), `This is only ${k - 1} lots of ${raw(p, q)}.`],
        ], `${k} × ${raw(p, q)} = ${raw(k * p, q)} = ${amt(k * p, q, u)}.`);
      },
      'what-it-means': (r) => {
        const [p, q] = prop(r, [3, 4, 5, 6, 7, 8]), k = r.int(3, 4), f = raw(p, q), rep = (s) => Array(k).fill(f).join(s);
        return { q: `Which means the same as ${k} × ${f}?`, a: rep(' + '), x: [['multiplied-by-itself', rep(' × '), `This multiplies ${f} by itself. ${k} lots of ${f} are **added** together.`], ['added-the-whole', `${k} + ${f}`, `This is ${k} more than ${f}. You need ${k} lots of ${f}.`]], why: `${k} × ${f} means ${k} lots of ${f} added together.` };
      },
      'mixed-number': (r) => {
        const [p, q] = prop(r, [3, 4, 5, 6, 7, 8]), w = r.int(1, 4), k = r.int(2, 5), T = k * (w * q + p);
        return Q(r, `Work out ${k} × ${w}${raw(p, q)}.`, ans(T, q), [
          ['multiplied-whole-only', k * w + raw(p, q), `Only the ${w} was multiplied by ${k}. Multiply ${raw(p, q)} by ${k} as well.`],
          ['multiplied-fraction-only', ans(w * q + k * p, q), `Only the ${raw(p, q)} was multiplied by ${k}. Multiply the ${w} as well.`],
        ], `${w}${raw(p, q)} = ${raw(w * q + p, q)}. Then ${k} × ${w * q + p} = ${T}, so it is ${raw(T, q)} = ${ans(T, q)}.`);
      },
      'whole-number-answer': (r) => {
        const [p, q] = prop(r, [3, 4, 5, 6, 7, 8, 9]), m = r.int(2, 6), k = q * m; if (p < 2) return null;
        return Q(r, `Work out ${k} × ${raw(p, q)}.`, String(m * p), [
          ['forgot-the-top', String(m), `This is ${k} ÷ ${q}, which finds ${raw(1, q)}. Now multiply by ${p}.`],
          ['forgot-the-bottom', String(k * p), `This is ${k} × ${p}. Now divide by ${q}.`],
        ], `${k} × ${p} = ${k * p}, and ${k * p} ÷ ${q} = ${m * p}.`);
      },
    },
    spot: {
      'multiplied-top-and-bottom': (r) => {
        const [p, q] = prop(r, [3, 4, 5, 6, 7, 8, 9]), k = r.int(2, 6);
        return { q: `Work out ${k} × ${raw(p, q)}.`, lines: [[`${k} × ${raw(p, q)} = ${raw(k * p, k * q)}`], `${raw(k * p, k * q)} = ${raw(p, q)}`, `Answer: ${raw(p, q)}`], got: raw(p, q), a: ans(k * p, q),
          why: `The top and the bottom were both multiplied by ${k}. That does not change the size of the fraction.`, fix: [`${k} × ${raw(p, q)} = ${raw(k * p, q)}`, `Answer: ${ans(k * p, q)}`] };
      },
      'swapped-whole-and-remainder': (r) => {
        const [p, q] = prop(r, [5, 6, 7, 8, 9]), k = r.int(2, 9), T = k * p, w = Math.floor(T / q), m = T % q; if (!w || !m || w === m || gcd(T, q) > 1 || gcd(w, q) > 1) return null;
        return { q: `Work out ${k} × ${raw(p, q)}. Give your answer as a mixed number.`, lines: [`${k} × ${raw(p, q)} = ${raw(T, q)}`, `${T} ÷ ${q} = ${w} r ${m}`, [`${raw(T, q)} = ${m}${raw(w, q)}`]], got: m + raw(w, q), a: w + raw(m, q),
          why: `The numbers are the wrong way round. ${w} is the number of wholes, and the remainder ${m} goes on top.`, fix: [`${T} ÷ ${q} = ${w} r ${m}`, `${raw(T, q)} = ${w}${raw(m, q)}`] };
      },
      'multiplied-whole-only': (r) => {
        const [p, q] = prop(r, [3, 4, 5, 6, 7, 8]), w = r.int(1, 4), k = r.int(2, 5), T = k * (w * q + p), g = k * w + raw(p, q);
        return { q: `Work out ${k} × ${w}${raw(p, q)}.`, lines: [`${k} × ${w} = ${k * w}`, [`So ${k} × ${w}${raw(p, q)} = ${g}`], `Answer: ${g}`], got: g, a: ans(T, q),
          why: `Only the ${w} was multiplied. There are ${k} lots of ${raw(p, q)} as well.`, fix: [`${k} × ${raw(w * q + p, q)} = ${raw(T, q)}`, `Answer: ${ans(T, q)}`] };
      },
      'joined-them': (r) => {
        const [p, q] = prop(r, [3, 4, 5, 8]), k = r.int(3, 9), [t, u] = r.pick([['Each jug holds #. How much do * jugs hold?', 'litres'], ['Each parcel weighs #. How much do * parcels weigh?', 'kg'], ['Each ribbon is # long. How long are * ribbons altogether?', 'm']]), g = `${k}${raw(p, q)} ${u}`, R = amt(k * p, q, u);
        return { q: t.replace('#', `${raw(p, q)} ${u === 'litres' ? 'litre' : u}`).replace('*', k), lines: [maybe(r, `There are ${k} lots of ${raw(p, q)}`), [`${k} × ${raw(p, q)} = ${k}${raw(p, q)}`], `Answer: ${g}`], got: g, a: R,
          why: `${k}${raw(p, q)} means ${k} plus ${raw(p, q)}. That is not ${k} times ${raw(p, q)}.`, fix: [`${k} × ${raw(p, q)} = ${raw(k * p, q)}`, `Answer: ${R}`] };
      },
      'added-to-the-top': (r) => {
        const [p, q] = prop(r, [3, 4, 5, 6, 7, 8, 9]), k = r.int(2, 6); if (k + p === k * p) return null;
        return { q: `Work out ${k} × ${raw(p, q)}.`, lines: [maybe(r, `The denominator stays as ${q}`), [`The new numerator is ${k} + ${p} = ${k + p}`], `Answer: ${ans(k + p, q)}`], got: ans(k + p, q), a: ans(k * p, q),
          why: `The ${k} was added to the numerator. ${k} lots of ${p} means multiply.`, fix: [`The new numerator is ${k} × ${p} = ${k * p}`, `Answer: ${ans(k * p, q)}`] };
      },
    },
  });

  /* ---------- 5.10.04 Multiplying fractions ---------- */
  const SMALL = [2, 3, 4, 5, 6, 7, 8];
  const PARTS = [
    ['# of a garden is used for vegetables. * of the vegetable part is carrots.', 'What fraction of the garden is carrots?'],
    ['# of a cake is left. Sam eats * of what is left.', 'What fraction of the whole cake does Sam eat?'],
    ['# of a wall is painted. * of the painted part is blue.', 'What fraction of the wall is blue?'],
  ];
  play('5.10.04', {
    quick: {
      'unit-fractions': (r) => {
        const a = r.int(2, 9), b = r.int(2, 9); if (a === b) return null;
        return Q(r, `Work out ${raw(1, a)} × ${raw(1, b)}.`, raw(1, a * b), [
          ['added-denominators', raw(1, a + b), `This is ${a} + ${b} on the bottom. Multiply the denominators.`],
          ['added-numerators', ans(2, a * b), 'This has 1 + 1 on the top. Multiply the numerators: 1 × 1 = 1.'],
          ['added-top-and-bottom', ans(2, a + b), 'This adds the tops and adds the bottoms. Multiply them.'],
        ], `1 × 1 = 1 and ${a} × ${b} = ${a * b}, so it is ${raw(1, a * b)}.`);
      },
      'multiply': (r) => {
        const [a, b] = prop(r, SMALL), [c, d] = prop(r, SMALL); if ((a === 1 && c === 1) || b * d > 48) return null;
        return Q(r, `Work out ${raw(a, b)} × ${raw(c, d)}.`, ans(a * c, b * d), [
          ['flipped-the-second', ans(a * d, b * c), `This flips ${raw(c, d)} first. You flip only when you divide.`],
          ['added-across', ans(a + c, b + d), 'This adds the tops and adds the bottoms. Multiply them.'],
          c > 1 ? ['bottoms-only', ans(a, b * d), `The bottoms were multiplied, but the tops were not. The new top is ${a} × ${c} = ${a * c}.`] : null,
          a + c !== a * c ? ['added-the-tops', ans(a + c, b * d), `The bottoms were multiplied, but the tops were added. Multiply the tops too: ${a} × ${c} = ${a * c}.`] : null,
          b === d ? ['kept-the-denominator', ans(a * c, b), `This keeps the ${b}. You keep the denominator when you add, but not when you multiply.`] : null,
        ], `Tops: ${a} × ${c} = ${a * c}. Bottoms: ${b} × ${d} = ${b * d}. ${raw(a * c, b * d)}${tidy(a * c, b * d)}.`);
      },
      'fraction-of-a-fraction': (r) => {
        const [a, b] = prop(r, [2, 3, 4, 5, 6, 8]), [c, d] = prop(r, [2, 3, 4, 5]), [t, e] = r.pick(PARTS), D = a * d - c * b, S = a * d + c * b;
        return Q(r, `${t.replace('#', raw(a, b)).replace('*', raw(c, d))}\n${e}`, ans(a * c, b * d), [
          D > 0 ? ['subtracted', ans(D, b * d), `This is ${raw(a, b)} − ${raw(c, d)}. "Of" means multiply.`] : null,
          S < b * d ? ['added', ans(S, b * d), `This is ${raw(a, b)} + ${raw(c, d)}. "Of" means multiply.`] : null,
          ['added-across', ans(a + c, b + d), 'This adds the tops and adds the bottoms. "Of" means multiply.'],
          ['forgot-the-first-part', raw(c, d), `${raw(c, d)} is only a fraction of the first part, not of everything.`],
          c > 1 ? ['bottoms-only', ans(a, b * d), `The bottoms were multiplied, but the tops were not. The new top is ${c} × ${a} = ${a * c}.`] : null,
        ], `${raw(c, d)} of ${raw(a, b)} means ${raw(c, d)} × ${raw(a, b)} = ${raw(a * c, b * d)}${tidy(a * c, b * d)}.`);
      },
      'simplest-form': (r) => {
        const [a, b] = prop(r, SMALL), [c, d] = prop(r, SMALL), T = a * c, B = b * d, g = gcd(T, B); if (g < 2 || B > 56 || T === g && r.chance(0.5)) return null;
        const f = [2, 3].find((v) => g % v === 0 && g > v);
        return Q(r, `Work out ${raw(a, b)} × ${raw(c, d)}.\nGive your answer in its simplest form.`, raw(T / g, B / g), [
          ['not-simplified', raw(T, B), `The multiplying is right, but this can be simplified. Divide top and bottom by ${g}.`],
          ['simplified-top-only', raw(T / g, B), `Only the top was divided by ${g}. Divide the bottom by ${g} too.`],
          f ? ['not-fully-simplified', raw(T / f, B / f), `This can be simplified again. Divide top and bottom by ${g / f}.`] : null,
        ], `${raw(a, b)} × ${raw(c, d)} = ${raw(T, B)}. Divide top and bottom by ${g} to get ${raw(T / g, B / g)}.`, { form: true });
      },
      'number-of-pupils': (r) => {
        const [a, b] = prop(r, [2, 3, 4, 5]), [c, d] = prop(r, [2, 3, 4, 5]), T = b * d * r.int(1, 6), x = (T * a) / b, y = (x * c) / d, z = (T * c) / d; if (T < 20 || T > 120 || a / b === c / d) return null;
        const [g, h] = r.pick([['pupils in a year group', 'pupils have a pet'], ['children at a camp', 'children go swimming']]), pet = h.includes('pet');
        return Q(r, `There are ${T} ${g}. ${raw(a, b)} of them ${pet ? 'have a pet' : 'go swimming'}. ${raw(c, d)} of these ${pet ? 'have a dog' : 'swim in the lake'}.\nHow many ${pet ? 'pupils' : 'children'} ${pet ? 'have a dog' : 'swim in the lake'}?`, String(y), [
          ['stopped-too-soon', String(x), `${x} is the number who ${pet ? 'have a pet' : 'go swimming'}. Now find ${raw(c, d)} of ${x}.`],
          ['forgot-the-first-part', String(z), `This is ${raw(c, d)} of all ${T}. Find ${raw(a, b)} of ${T} first.`],
          c > 1 ? ['forgot-the-top', String(x / d), `This is ${raw(1, d)} of ${x}. Multiply by ${c} to find ${raw(c, d)}.`] : null,
          a > 1 ? ['forgot-the-first-top', String(y / a), `This starts with ${raw(1, b)} of ${T}, which is ${T / b}. Start with ${raw(a, b)} of ${T}, which is ${x}.`] : null,
        ], `${raw(a, b)} of ${T} = ${x}. Then ${raw(c, d)} of ${x} = ${y}.`);
      },
    },
    spot: {
      'kept-the-denominator': (r) => {
        const { a, b, c, d, L, A, C } = pair(r);
        return { q: `Work out ${raw(a, b)} × ${raw(c, d)}.`, lines: [A === a ? `${raw(c, d)} = ${raw(C, L)}` : C === c ? `${raw(a, b)} = ${raw(A, L)}` : `${raw(a, b)} = ${raw(A, L)} and ${raw(c, d)} = ${raw(C, L)}`, [`${raw(A, L)} × ${raw(C, L)} = ${raw(A * C, L)}`], `Answer: ${ans(A * C, L)}`], got: ans(A * C, L), a: ans(a * c, b * d),
          why: `The bottoms must be multiplied too. You do not need the same denominator to multiply.`, fix: [`${raw(a, b)} × ${raw(c, d)} = ${raw(a * c, b * d)}`, `Answer: ${ans(a * c, b * d)}`] };
      },
      'added-across': (r) => {
        const [a, b] = prop(r, SMALL), [c, d] = prop(r, SMALL); if (b * d > 56 || a + c === a * c) return null;
        return { q: `Work out ${raw(a, b)} × ${raw(c, d)}.`, lines: [[`The new numerator is ${a} + ${c} = ${a + c}`], `The new denominator is ${b * d}`, `Answer: ${ans(a + c, b * d)}`], got: ans(a + c, b * d), a: ans(a * c, b * d),
          why: 'The numerators were added. Multiply the tops, and multiply the bottoms.', fix: [`The new numerator is ${a} × ${c} = ${a * c}`, `Answer: ${gcd(a * c, b * d) > 1 ? raw(a * c, b * d) + ' = ' : ''}${ans(a * c, b * d)}`] };
      },
      'flipped-the-second': (r) => {
        const [a, b] = prop(r, SMALL), [c, d] = prop(r, SMALL); if (b * d > 56 || c === 1) return null;
        return { q: `Work out ${raw(a, b)} × ${raw(c, d)}.`, lines: [[`${raw(a, b)} × ${raw(c, d)} = ${raw(a, b)} × ${raw(d, c)}`], `${raw(a, b)} × ${raw(d, c)} = ${raw(a * d, b * c)}`, `Answer: ${ans(a * d, b * c)}`], got: ans(a * d, b * c), a: ans(a * c, b * d),
          why: 'The second fraction was flipped. You flip only when you divide.', fix: [`${raw(a, b)} × ${raw(c, d)} = ${raw(a * c, b * d)}`, `Answer: ${ans(a * c, b * d)}`] };
      },
      'simplified-top-only': (r) => {
        const [a, b] = prop(r, SMALL), [c, d] = prop(r, SMALL), T = a * c, B = b * d, g = gcd(T, B); if (g < 2 || B > 56 || gcd(T / g, B) > 1) return null;
        return { q: `Work out ${raw(a, b)} × ${raw(c, d)} in its simplest form.`, lines: [maybe(r, `${a} × ${c} = ${T} and ${b} × ${d} = ${B}`), `${raw(a, b)} × ${raw(c, d)} = ${raw(T, B)}`, [`${raw(T, B)} = ${raw(T / g, B)}`], `Answer: ${raw(T / g, B)}`], got: raw(T / g, B), a: raw(T / g, B / g),
          why: `Only the top was divided by ${g}. Divide the bottom by ${g} too.`, fix: [`${raw(T, B)} = ${raw(T / g, B / g)}`, `Answer: ${raw(T / g, B / g)}`] };
      },
      'of-means-subtract': (r) => {
        const [a, b] = prop(r, [3, 4, 5, 6, 8]), [c, d] = prop(r, [2, 3, 4, 5]), [t, e] = r.pick(PARTS), D = a * d - c * b, B = b * d; if (D <= 0 || ans(D, B) === ans(a * c, B)) return null;
        return { q: `${t.replace('#', raw(a, b)).replace('*', raw(c, d))} ${e}`, lines: [[`${raw(c, d)} of ${raw(a, b)} means ${raw(a, b)} − ${raw(c, d)}`], maybe(r, `${raw(a * d, B)} − ${raw(c * b, B)} = ${raw(D, B)}`), `Answer: ${ans(D, B)}`], got: ans(D, B), a: ans(a * c, B),
          why: '"Of" means multiply, not subtract.', fix: [`${raw(c, d)} × ${raw(a, b)} = ${raw(a * c, B)}`, `Answer: ${ans(a * c, B)}`] };
      },
    },
  });

  /* ---------- 5.10.05 Dividing a fraction by a whole number ---------- */
  play('5.10.05', {
    quick: {
      'unit-fraction': (r) => {
        const q = r.int(2, 9), k = r.int(2, 6);
        return Q(r, `Work out ${raw(1, q)} ÷ ${k}.`, raw(1, q * k), [
          ['multiplied', ans(k, q), `This is ${raw(1, q)} × ${k}. Dividing must give a smaller answer than ${raw(1, q)}.`],
          ['added-to-the-bottom', raw(1, q + k), `This is ${q} + ${k} on the bottom. Multiply the denominator by ${k}.`],
          q - k > 1 ? ['subtracted-from-the-bottom', raw(1, q - k), `This is ${q} − ${k} on the bottom, which makes the fraction bigger. Multiply the denominator by ${k}.`] : null,
        ], `${raw(1, q)} ÷ ${k} = ${raw(1, q)} × ${raw(1, k)} = ${raw(1, q * k)}.`);
      },
      'divide': (r) => {
        const [p, q] = prop(r, [3, 4, 5, 6, 7, 8, 9]), k = r.int(2, 5); if (p < 2 || p % k === 0) return null;
        return Q(r, `Work out ${raw(p, q)} ÷ ${k}.`, ans(p, q * k), [
          ['multiplied', ans(p * k, q), `This is ${raw(p, q)} × ${k}. Dividing by ${k} must give a smaller answer.`],
          ['flipped-the-first', ans(q, p * k), `This flips ${raw(p, q)}. Keep the first fraction the same and flip the ${raw(k, 1)}.`],
          ['added-to-the-bottom', ans(p, q + k), `This is ${q} + ${k} on the bottom. Multiply the denominator by ${k}.`],
          ['bottoms-only', raw(1, q * k), `The bottoms were multiplied, but the tops were not. The new top is ${p} × 1 = ${p}.`],
        ], `${raw(p, q)} × ${raw(1, k)} = ${raw(p, q * k)}${gcd(p, k) > 1 ? ' = ' + ans(p, q * k) : ''}.`);
      },
      'top-divides': (r) => {
        const k = r.int(2, 5), m = r.int(1, 4), p = k * m, q = r.int(p + 1, 15); if (gcd(p, q) > 1) return null;
        const W = [['multiplied', ans(p * k, q), `This is ${raw(p, q)} × ${k}. Dividing must give a smaller answer.`]]; if (p > k && p - k !== m) W.push(['subtracted', ans(p - k, q), `This is ${p} − ${k} on the top. Divide ${p} by ${k}.`]);
        return { q: `Work out ${raw(p, q)} ÷ ${k}.`, a: raw(m, q), x: [['did-both', ans(m, q * k), `This divides the top by ${k} **and** multiplies the bottom by ${k}. That divides by ${k} twice.`], r.pick(W)], why: `${p} pieces shared into ${k} equal groups gives ${m} in each, so ${raw(m, q)}.` };
      },
      'sharing-story': (r) => {
        const [p, q] = prop(r, [2, 3, 4, 5, 6, 8]), k = r.int(2, 5), [t, e] = r.pick([['# of a pizza is left. * friends share it equally.', 'What fraction of the whole pizza does each friend get?'], ['# of a field is split into * equal plots.', 'What fraction of the whole field is each plot?']]);
        return Q(r, `${t.replace('#', raw(p, q)).replace('*', k)}\n${e}`, ans(p, q * k), [
          ['shared-a-whole-one', raw(1, k), `This shares a whole one. Only ${raw(p, q)} is being shared.`],
          p * k < q * 2 ? ['multiplied', ans(p * k, q), `This multiplies by ${k}. Sharing means dividing.`] : null,
          ['flipped-the-first', q < p * k ? ans(q, p * k) : raw(1, k), `This flips ${raw(p, q)}. Keep it the same and multiply by ${raw(1, k)}.`],
          ['added-to-the-bottom', ans(p, q + k), `This adds ${k} to the denominator. Multiply it by ${k}.`],
          p > 1 ? ['bottoms-only', raw(1, q * k), `The bottoms were multiplied, but the tops were not. The new top is ${p} × 1 = ${p}.`] : null,
        ].filter(Boolean).filter((x) => x[0] !== 'flipped-the-first' || q < p * k), `${raw(p, q)} ÷ ${k} = ${raw(p, q)} × ${raw(1, k)} = ${raw(p, q * k)}${tidy(p, q * k)}.`);
      },
      'which-calculation': (r) => {
        const [p, q] = prop(r, [3, 4, 5, 6, 7, 8, 9]), k = r.int(2, 6); if (p < 2) return null;
        return Q(r, `Which gives the same answer as ${raw(p, q)} ÷ ${k}?`, `${raw(p, q)} × ${raw(1, k)}`, [
          ['did-not-flip', `${raw(p, q)} × ${raw(k, 1)}`, `The ÷ was changed to ×, but ${raw(k, 1)} was not flipped.`],
          ['flipped-the-first', `${raw(q, p)} × ${raw(1, k)}`, `The first fraction must stay the same. Flip only the ${raw(k, 1)}.`],
          ['kept-the-sign', `${raw(p, q)} ÷ ${raw(1, k)}`, `${raw(k, 1)} was flipped, but the ÷ must change to × as well.`],
        ], `Write ${k} as ${raw(k, 1)}. Keep ${raw(p, q)}, change ÷ to ×, and flip ${raw(k, 1)} to ${raw(1, k)}.`);
      },
      'missing-number': (r) => {
        const [p, q] = prop(r, [3, 4, 5, 6, 7, 8, 9]), k = r.int(2, 9); if (gcd(p, k) > 1) return null;
        return Q(r, `What is the missing number?\n${raw(p, q)} ÷ ? = ${raw(p, q * k)}`, String(k), [
          ['subtracted', String(q * k - q), `This is ${q * k} − ${q}. The denominator is multiplied, so divide ${q * k} by ${q}.`],
          p > 1 && p < k ? null : ['copied-the-bottom', String(q * k), `${raw(p, q)} ÷ ${q * k} would have ${q} × ${q * k} on the bottom.`],
          p > 1 && p !== k ? ['used-the-top', String(p), `${raw(p, q)} ÷ ${p} = ${raw(1, q)}. Look at how the denominator changes.`] : null,
        ], `Dividing by ${k} multiplies the denominator by ${k}: ${q} × ${k} = ${q * k}.`);
      },
    },
    spot: {
      'did-not-flip': (r) => {
        const [p, q] = prop(r, [3, 4, 5, 6, 7, 8, 9]), k = r.int(2, 6);
        return { q: `Work out ${raw(p, q)} ÷ ${k}.`, lines: [`${k} = ${raw(k, 1)}`, [`${raw(p, q)} ÷ ${raw(k, 1)} = ${raw(p, q)} × ${raw(k, 1)}`], maybe(r, `${raw(p, q)} × ${raw(k, 1)} = ${raw(p * k, q)}`), `Answer: ${ans(p * k, q)}`], got: ans(p * k, q), a: ans(p, q * k),
          why: `The ÷ was changed to ×, but ${raw(k, 1)} was not flipped.`, fix: [`${raw(p, q)} × ${raw(1, k)} = ${raw(p, q * k)}`, `Answer: ${ans(p, q * k)}`] };
      },
      'flipped-the-first': (r) => {
        const [p, q] = prop(r, [3, 4, 5, 6, 7, 8, 9]), k = r.int(2, 6); if (p < 2) return null;
        return { q: `Work out ${raw(p, q)} ÷ ${k}.`, lines: [[`${raw(p, q)} ÷ ${k} = ${raw(q, p)} × ${raw(1, k)}`], `${raw(q, p)} × ${raw(1, k)} = ${raw(q, p * k)}`, `Answer: ${ans(q, p * k)}`], got: ans(q, p * k), a: ans(p, q * k),
          why: `The first fraction was flipped. Keep it the same, and flip only the ${raw(k, 1)}.`, fix: [`${raw(p, q)} × ${raw(1, k)} = ${raw(p, q * k)}`, `Answer: ${ans(p, q * k)}`] };
      },
      'added-at-the-end': (r) => {
        const [p, q] = prop(r, [3, 4, 5, 6, 7, 8, 9]), k = r.int(2, 6);
        return { q: `Work out ${raw(p, q)} ÷ ${k}.`, lines: [`${raw(p, q)} ÷ ${k} = ${raw(p, q)} × ${raw(1, k)}`, [`${raw(p, q)} × ${raw(1, k)} = ${raw(p + 1, q + k)}`], `Answer: ${ans(p + 1, q + k)}`], got: ans(p + 1, q + k), a: ans(p, q * k),
          why: 'The tops were added and the bottoms were added. Multiply them.', fix: [`${raw(p, q)} × ${raw(1, k)} = ${raw(p, q * k)}`, `Answer: ${ans(p, q * k)}`] };
      },
      'did-both': (r) => {
        const k = r.int(2, 5), m = r.int(1, 4), p = k * m, q = r.int(p + 1, 15); if (gcd(p, q) > 1) return null;
        return { q: `Work out ${raw(p, q)} ÷ ${k}.`, lines: [`Top: ${p} ÷ ${k} = ${m}`, [`The bottom must change to ${q} × ${k} = ${q * k}`], `Answer: ${ans(m, q * k)}`], got: ans(m, q * k), a: raw(m, q),
          why: `Dividing the top by ${k} is enough. Multiplying the bottom by ${k} as well divides by ${k} twice.`, fix: [`The bottom stays as ${q}`, `Answer: ${raw(m, q)}`] };
      },
      'whole-number-as-fraction': (r) => {
        const [p, q] = prop(r, [3, 4, 5, 6, 7, 8, 9]), k = r.int(2, 6);
        return { q: `Work out ${raw(p, q)} ÷ ${k}.`, lines: [[`As a fraction, ${k} = ${raw(1, k)}`], `${raw(p, q)} ÷ ${raw(1, k)} = ${raw(p, q)} × ${raw(k, 1)}`, maybe(r, `${raw(p, q)} × ${raw(k, 1)} = ${raw(p * k, q)}`), `Answer: ${ans(p * k, q)}`], got: ans(p * k, q), a: ans(p, q * k),
          why: `${raw(1, k)} is much smaller than ${k}. A whole number goes over 1.`, fix: [`As a fraction, ${k} = ${raw(k, 1)}`, `${raw(p, q)} × ${raw(1, k)} = ${raw(p, q * k)}`, `Answer: ${ans(p, q * k)}`] };
      },
    },
  });

  /* ---------- 5.10.06 Dividing a fraction by a fraction ---------- */
  const DEN = [2, 3, 4, 5, 6, 7, 8, 9];
  const divs = (r) => { const [a, b] = prop(r, DEN), [c, d] = prop(r, DEN); return (a === c && b === d) || a * d > 60 || b * c > 60 ? null : [a, b, c, d]; };
  play('5.10.06', {
    quick: {
      'unit-fractions': (r) => {
        const a = r.int(2, 5), m = r.int(2, 5), b = a * m; if (b > 20) return null;
        return Q(r, `Work out ${raw(1, a)} ÷ ${raw(1, b)}.`, String(m), [
          ['multiplied', raw(1, a * b), `This is ${raw(1, a)} × ${raw(1, b)}. Flip the second fraction first.`],
          ['flipped-the-first', raw(1, m), `This flips ${raw(1, a)} instead of ${raw(1, b)}.`],
          ['subtracted', String(b - a), `This is ${b} − ${a}. Find how many lots of ${raw(1, b)} fit into ${raw(1, a)}.`],
          ['flipped-both', String(a * b), `This flips both fractions and works out ${a} × ${b}. Flip only the second one.`],
        ], `${raw(1, a)} × ${raw(b, 1)} = ${raw(b, a)} = ${m}. So ${m} lots of ${raw(1, b)} make ${raw(1, a)}.`);
      },
      'divide': (r) => {
        const v = divs(r); if (!v) return null; const [a, b, c, d] = v; if (c === 1 || a === 1) return null;
        return Q(r, `Work out ${raw(a, b)} ÷ ${raw(c, d)}.`, ans(a * d, b * c), [
          ['did-not-flip', ans(a * c, b * d), `This is ${raw(a, b)} × ${raw(c, d)}. Flip the second fraction before you multiply.`],
          ['flipped-the-first', ans(b * c, a * d), `This flips ${raw(a, b)}. Keep the first fraction and flip the second one.`],
          ['flipped-both', ans(b * d, a * c), 'This flips both fractions. Flip only the second one.'],
          (a + d) % (b + c) ? ['added-at-the-end', ans(a + d, b + c), `The second fraction was flipped, but then the tops were added and the bottoms were added. Multiply them.`] : null,
        ], `${raw(a, b)} × ${raw(d, c)} = ${raw(a * d, b * c)}${tidy(a * d, b * c)}.`);
      },
      'which-calculation': (r) => {
        const v = divs(r); if (!v) return null; const [a, b, c, d] = v; if (c === 1 || a === 1) return null;
        return Q(r, `Which gives the same answer as ${raw(a, b)} ÷ ${raw(c, d)}?`, `${raw(a, b)} × ${raw(d, c)}`, [
          ['flipped-the-first', `${raw(b, a)} × ${raw(c, d)}`, 'The first fraction must stay the same. Flip the second one.'],
          ['did-not-flip', `${raw(a, b)} × ${raw(c, d)}`, `The ÷ was changed to ×, but ${raw(c, d)} was not flipped.`],
          ['flipped-both', `${raw(b, a)} × ${raw(d, c)}`, 'Both fractions were flipped. Flip only the second one.'],
        ], `Keep ${raw(a, b)}, change ÷ to ×, and flip ${raw(c, d)} to ${raw(d, c)}.`);
      },
      'filling-glasses': (r) => {
        const [a, b] = prop(r, [2, 3, 4, 5]), m = r.int(2, 4), d = b * m; if (a < 2 || d > 16) return null;
        const [t, e] = r.pick([[`A jug has ${raw(a, b)} litre of juice. A glass holds ${raw(1, d)} litre.`, 'How many glasses can be filled?'], [`A ribbon is ${raw(a, b)} m long. It is cut into pieces ${raw(1, d)} m long.`, 'How many pieces are there?'], [`A bag has ${raw(a, b)} kg of flour. A cake needs ${raw(1, d)} kg.`, 'How many cakes can be made?']]);
        return Q(r, `${t}\n${e}`, String(a * m), [
          ['used-one-whole', String(d), `${d} is the number in a whole one, but there is only ${raw(a, b)}.`],
          ['forgot-the-top', String(m), `This is ${raw(1, b)} ÷ ${raw(1, d)}. Multiply by ${a} as well.`],
          ['forgot-the-bottom', String(a * d), `This is ${a} × ${d}. Now divide by ${b}.`],
        ], `${raw(a, b)} ÷ ${raw(1, d)} = ${raw(a, b)} × ${raw(d, 1)} = ${raw(a * d, b)} = ${a * m}.`);
      },
      'bigger-or-smaller': (r) => {
        const [a, b] = prop(r, [3, 4, 5, 6, 7, 8]), want = r.pick(['more', 'more', 'more', 'less', 'less', 'less', 'equal']), k = r.int(2, 3), [c, d] = want === 'equal' ? [a * k, b * k] : prop(r, [2, 3, 4, 5, 6, 7, 8]); if (a < 2 || b * k > 20) return null;
        const f = raw(a, b), g = raw(c, d), q = `Is ${f} ÷ ${g} more than 1, less than 1 or equal to 1?`;
        if (want === 'equal') return { q, a: 'Equal to 1', x: [['thought-it-was-bigger', 'More than 1', `${g} is not smaller than ${f}. Multiply the top and the bottom of ${f} by ${k} to see that they are equal.`], ['thought-it-was-smaller', 'Less than 1', `${g} is not bigger than ${f}. Multiply the top and the bottom of ${f} by ${k} to see that they are equal.`]], why: `${g} = ${f}, so ${g} fits into ${f} exactly once.` };
        const big = a * d > b * c; if (a * d === b * c || big !== (want === 'more')) return null;
        return { q, a: big ? 'More than 1' : 'Less than 1', x: [['compared-wrongly', big ? 'Less than 1' : 'More than 1', big ? `Dividing does not always make a number smaller. ${g} fits into ${f} more than once.` : `${g} is bigger than ${f}, so it fits in less than once.`], ['must-be-the-same', 'Equal to 1', `The answer is 1 only when the two fractions are equal.`]], why: `${f} × ${raw(d, c)} = ${raw(a * d, b * c)}. ${a * d} is ${big ? 'more' : 'less'} than ${b * c}, so this is ${big ? 'more' : 'less'} than 1.` };
      },
    },
    spot: {
      'flipped-the-first': (r) => {
        const v = divs(r); if (!v) return null; const [a, b, c, d] = v; if (a === 1 || a * d === b * c) return null;
        return { q: `Work out ${raw(a, b)} ÷ ${raw(c, d)}.`, lines: [[`${raw(a, b)} ÷ ${raw(c, d)} = ${raw(b, a)} × ${raw(c, d)}`], `${raw(b, a)} × ${raw(c, d)} = ${raw(b * c, a * d)}`, `Answer: ${ans(b * c, a * d)}`], got: ans(b * c, a * d), a: ans(a * d, b * c),
          why: 'The wrong fraction was flipped. Keep the first one and flip the second one.', fix: [`${raw(a, b)} × ${raw(d, c)} = ${raw(a * d, b * c)}`, `Answer: ${ans(a * d, b * c)}`] };
      },
      'did-not-flip': (r) => {
        const v = divs(r); if (!v) return null; const [a, b, c, d] = v;
        return { q: `Work out ${raw(a, b)} ÷ ${raw(c, d)}.`, lines: [maybe(r, `The first fraction stays as ${raw(a, b)}`), [`${raw(a, b)} ÷ ${raw(c, d)} = ${raw(a, b)} × ${raw(c, d)}`], maybe(r, `${raw(a, b)} × ${raw(c, d)} = ${raw(a * c, b * d)}`), `Answer: ${ans(a * c, b * d)}`], got: ans(a * c, b * d), a: ans(a * d, b * c),
          why: `The ÷ was changed to ×, but ${raw(c, d)} was not flipped.`, fix: [`${raw(a, b)} × ${raw(d, c)} = ${raw(a * d, b * c)}`, `Answer: ${ans(a * d, b * c)}`] };
      },
      'flipped-both': (r) => {
        const v = divs(r); if (!v) return null; const [a, b, c, d] = v; if (a === 1 || c === 1) return null;
        return { q: `Work out ${raw(a, b)} ÷ ${raw(c, d)}.`, lines: [[`${raw(a, b)} ÷ ${raw(c, d)} = ${raw(b, a)} × ${raw(d, c)}`], `${raw(b, a)} × ${raw(d, c)} = ${raw(b * d, a * c)}`, `Answer: ${ans(b * d, a * c)}`], got: ans(b * d, a * c), a: ans(a * d, b * c),
          why: 'Both fractions were flipped. Keep the first one the same and flip only the second one.', fix: [`${raw(a, b)} × ${raw(d, c)} = ${raw(a * d, b * c)}`, `Answer: ${ans(a * d, b * c)}`] };
      },
      'divided-wrong-way': (r) => {
        const [a, b] = prop(r, DEN), [c, d] = prop(r, DEN), T = a * d, B = b * c; if (T % B || T / B < 2 || T > 60) return null; const m = T / B;
        return { q: `Work out ${raw(a, b)} ÷ ${raw(c, d)}.`, lines: [maybe(r, `Flip ${raw(c, d)} to get ${raw(d, c)}`), `${raw(a, b)} × ${raw(d, c)} = ${raw(T, B)}`, [`${raw(T, B)} = ${raw(1, m)}`], `Answer: ${raw(1, m)}`], got: raw(1, m), a: String(m),
          why: `${raw(T, B)} means ${T} ÷ ${B}. The top is bigger than the bottom, so the answer is more than 1.`, fix: [`${T} ÷ ${B} = ${m}`, `Answer: ${m}`] };
      },
      'added-at-the-end': (r) => {
        const v = divs(r); if (!v) return null; const [a, b, c, d] = v, g = ans(a + d, b + c); if (g === ans(a * d, b * c)) return null;
        return { q: `Work out ${raw(a, b)} ÷ ${raw(c, d)}.`, lines: [`${raw(a, b)} ÷ ${raw(c, d)} = ${raw(a, b)} × ${raw(d, c)}`, [`${raw(a, b)} × ${raw(d, c)} = ${raw(a + d, b + c)}`], `Answer: ${g}`], got: g, a: ans(a * d, b * c),
          why: 'The tops were added and the bottoms were added. Multiply them.', fix: [`${raw(a, b)} × ${raw(d, c)} = ${raw(a * d, b * c)}`, `Answer: ${ans(a * d, b * c)}`] };
      },
    },
  });

  /* ---------- 5.10.07 Multiplying decimals ---------- */
  const t1 = (v) => N(v / 10); // tenths to a decimal
  const tn = (v) => `${v} tenth${v === 1 ? '' : 's'}`;
  /** a number of tenths with no zero at the end */
  const tenths = (r, lo, hi) => { let v; do { v = r.int(lo, hi); } while (v % 10 === 0); return v; };
  play('5.10.07', {
    quick: {
      'tenths-by-whole': (r) => {
        const a = r.int(2, 9), k = r.int(2, 9), T = a * k; if (T < 11 || T % 10 === 0) return null;
        return Q(r, `Work out ${t1(a)} × ${k}.`, t1(T), [
          ['point-too-far-left', N(T / 100), `${a} × ${k} = ${T}, but there is only 1 decimal place in the question.`],
          ['forgot-the-point', String(T), `This is ${a} × ${k}. The ${a} is ${tn(a)}, so the answer is ${T} tenths.`],
          ['added', N(a / 10 + k), `This is ${t1(a)} + ${k}. Multiply instead.`],
        ], `${a} × ${k} = ${T}. There is 1 decimal place in the question, so the answer is ${t1(T)}.`);
      },
      'decimal-by-whole': (r) => {
        const v = tenths(r, 12, 98), k = r.int(3, 9), w = Math.floor(v / 10), f = v % 10, T = v * k; if (f * k < 10 || T % 10 === 0) return null;
        return Q(r, `Work out ${t1(v)} × ${k}.`, t1(T), [
          ['did-not-carry', `${w * k}.${f * k}`, `This writes ${w} × ${k} = ${w * k} and ${f} × ${k} = ${f * k} next to each other. ${f} tenths × ${k} = ${t1(f * k)}, so some of it is whole.`],
          ['point-too-far-left', N(T / 100), `The digits are right, but the point is wrong. ${t1(v)} × ${k} must be more than ${w * k}.`],
          ['forgot-the-point', String(T), `This is ${v} × ${k}. Put the decimal point back in.`],
        ], `${v} × ${k} = ${T}. There is 1 decimal place in the question, so the answer is ${t1(T)}.`);
      },
      'decimal-by-decimal': (r) => {
        const v = tenths(r, 12, 58), u = tenths(r, 12, 39), T = v * u, [a, b, c, d] = [Math.floor(v / 10), v % 10, Math.floor(u / 10), u % 10]; if (T % 10 === 0) return null;
        return Q(r, `Work out ${t1(v)} × ${t1(u)}.`, N(T / 100), [
          ['counted-one-place', t1(T), `There are 2 decimal places in the question: 1 in ${t1(v)} and 1 in ${t1(u)}.`],
          ['wholes-and-tenths-only', N(a * c + (b * d) / 100), `This is ${a} × ${c} plus ${t1(b)} × ${t1(d)}. It misses out ${a} × ${t1(d)} and ${t1(b)} × ${c}.`],
          ['point-too-far-left', N(T / 1000), `The digits are right, but the answer should be close to ${Math.round(v / 10)} × ${Math.round(u / 10)} = ${Math.round(v / 10) * Math.round(u / 10)}.`],
          ['forgot-the-point', String(T), `This is ${v} × ${u}. Put the decimal point back in: there are 2 decimal places in the question.`],
        ], `${v} × ${u} = ${T}. There are 2 decimal places in the question, so the answer is ${N(T / 100)}.`);
      },
      'use-a-fact': (r) => {
        const v = tenths(r, 12, 98), u = tenths(r, 12, 49), T = v * u, [i, j] = r.pick([[1, 1], [1, 2], [2, 1], [0, 2], [2, 0], [1, 0]]), A = N(v / 10 ** i), B = N(u / 10 ** j), k = i + j; if (T % 10 === 0) return null;
        return Q(r, `${v} × ${u} = ${T}\nWhat is ${A} × ${B}?`, N(T / 10 ** k), [
          ['one-place-too-few', N(T / 10 ** (k - 1)), `Count the decimal places in the question. There ${k === 1 ? 'is 1' : `are ${k}`} altogether.`],
          ['one-place-too-many', N(T / 10 ** (k + 1)), `This has too many decimal places. There ${k === 1 ? 'is 1' : `are ${k}`} in the question altogether.`],
          k > 1 && r.chance(0.6) ? ['copied-the-fact', String(T), `This copies ${T} with no decimal places. There are ${k} in the question.`] : ['used-an-extra-zero', N(T / 10 ** (k + 2)), `This moves the point ${k + 2} places. There ${k === 1 ? 'is only 1 decimal place' : `are only ${k} decimal places`} in the question.`],
        ], `There ${k === 1 ? 'is 1 decimal place' : `are ${k} decimal places`} in the question, so the answer is ${N(T / 10 ** k)}.`);
      },
      'zero-at-the-end': (r) => {
        const v = tenths(r, 12, 98), u = tenths(r, 12, 58), T = v * u; if (T % 10 || T % 100 === 0) return null;
        return { q: `Work out ${t1(v)} × ${t1(u)}.`, a: N(T / 100), x: [['dropped-the-zero-first', N(T / 1000), `${v} × ${u} = ${T}. Count 2 decimal places **before** you leave out the 0.`], r.chance(0.4) ? ['one-place-too-few', N(T / 10), `There are 2 decimal places in the question, but this moves the point only 1 place.`] : ['wholes-and-tenths-only', N(Math.floor(v / 10) * Math.floor(u / 10) + ((v % 10) * (u % 10)) / 100), `This is ${Math.floor(v / 10)} × ${Math.floor(u / 10)} plus ${t1(v % 10)} × ${t1(u % 10)}. Two other parts are missing.`]], why: `${v} × ${u} = ${T}. With 2 decimal places this is ${(T / 100).toFixed(2)}, which is ${N(T / 100)}.` };
      },
      'best-estimate': (r) => {
        const near = () => { const w = r.int(2, 9), up = r.chance(0.5); return [up ? w - r.int(1, 3) / 10 : w + r.int(1, 3) / 10, w, up]; }, [x, a, p] = near(), [y, b, q] = near(); if (a === b) return null;
        const c = p ? a - 1 : a + 1, d = q ? b - 1 : b + 1; if (c * b === a * d || c < 2 || d < 2) return null;
        return Q(r, `Estimate ${N(x)} × ${N(y)}. Round each number to the nearest whole number first.\nWhich estimate is right?`, `${a} × ${b} = ${a * b}`, [
          ['rounded-first-wrongly', `${c} × ${b} = ${c * b}`, `${N(x)} is closer to ${a} than to ${c}.`],
          ['rounded-second-wrongly', `${a} × ${d} = ${a * d}`, `${N(y)} is closer to ${b} than to ${d}.`],
          c * d === a * b ? null : ['rounded-both-wrongly', `${c} × ${d} = ${c * d}`, `${N(x)} is closer to ${a} than to ${c}, and ${N(y)} is closer to ${b} than to ${d}.`],
        ], `${N(x)} rounds to ${a} and ${N(y)} rounds to ${b}. ${a} × ${b} = ${a * b}.`);
      },
    },
    spot: {
      'point-too-far-left': (r) => {
        const a = r.int(2, 9), k = r.int(2, 9), T = a * k; if (T < 11 || T % 10 === 0) return null;
        return { q: `Work out ${t1(a)} × ${k}.`, lines: [`${a} × ${k} = ${T}`, [`So ${t1(a)} × ${k} = ${N(T / 100)}`]], got: N(T / 100), a: t1(T),
          why: `${t1(a)} has 1 decimal place and ${k} has none. The answer needs 1 decimal place, not 2.`, fix: [`${T} with 1 decimal place is ${t1(T)}`, `So ${t1(a)} × ${k} = ${t1(T)}`] };
      },
      'counted-one-place': (r) => {
        const v = tenths(r, 12, 58), u = tenths(r, 12, 39), T = v * u; if (T % 10 === 0) return null;
        return { q: `Work out ${t1(v)} × ${t1(u)}.`, lines: [`${v} × ${u} = ${T}`, ['The question has 1 decimal place altogether'], `Answer: ${t1(T)}`], got: t1(T), a: N(T / 100),
          why: `There is 1 decimal place in ${t1(v)} and 1 in ${t1(u)}. That makes 2.`, fix: ['The question has 2 decimal places altogether', `Answer: ${N(T / 100)}`] };
      },
      'dropped-the-zero-first': (r) => {
        const v = tenths(r, 12, 98), u = tenths(r, 12, 58), T = v * u; if (T % 10 || T % 100 === 0) return null;
        return { q: `Work out ${t1(v)} × ${t1(u)}.`, lines: [`${v} × ${u} = ${T}`, 'There are 2 decimal places in the question', [`${T} with 2 decimal places is ${N(T / 1000)}`], `Answer: ${N(T / 1000)}`], got: N(T / 1000), a: N(T / 100),
          why: `The 0 was dropped before the places were counted. The 0 counts as one of the 2 places.`, fix: [`${T} with 2 decimal places is ${(T / 100).toFixed(2)}`, `Answer: ${N(T / 100)}`] };
      },
      'forgot-tens-place': (r) => {
        const v = tenths(r, 12, 48), u = tenths(r, 21, 59), a = Math.floor(u / 10), b = u % 10, bad = v * a + v * b, T = v * u; if (bad % 10 === 0 || T % 10 === 0) return null;
        return { q: `Work out ${t1(v)} × ${t1(u)}.`, lines: [...r.shuffle([[`${v} × ${a * 10} = ${v * a}`], `${v} × ${b} = ${v * b}`]), `${v * a} + ${v * b} = ${bad}`, `2 decimal places, so the answer is ${N(bad / 100)}`], got: N(bad / 100), a: N(T / 100),
          why: `${v} × ${a} = ${v * a}, so ${v} × ${a * 10} is ten times bigger.`, fix: [`${v} × ${a * 10} = ${v * a * 10}`, `${v * a * 10} + ${v * b} = ${T}`, `2 decimal places, so the answer is ${N(T / 100)}`] };
      },
      'wholes-and-tenths-only': (r) => {
        const v = tenths(r, 12, 58), u = tenths(r, 12, 39), T = v * u, [a, b, c, d] = [Math.floor(v / 10), v % 10, Math.floor(u / 10), u % 10], g = N(a * c + (b * d) / 100);
        return { q: `Work out ${t1(v)} × ${t1(u)}.`, lines: [`${a} × ${c} = ${a * c}`, `${t1(b)} × ${t1(d)} = ${N((b * d) / 100)}`, [`${t1(v)} × ${t1(u)} = ${a * c} + ${N((b * d) / 100)}`], `Answer: ${g}`], got: g, a: N(T / 100),
          why: `Two parts are missing: ${a} × ${t1(d)} and ${t1(b)} × ${c}.`, fix: [`${v} × ${u} = ${T}`, `2 decimal places, so the answer is ${N(T / 100)}`] };
      },
    },
  });

  /* ---------- 5.10.08 Dividing to a decimal answer ---------- */
  play('5.10.08', {
    quick: {
      'divide-by-4-or-8': (r) => {
        const d = r.pick([4, 4, 8]), w = r.int(1, 12), m = d === 4 ? r.pick([1, 3]) : r.pick([2, 6]), T = w * d + m, v = T / d;
        const e = Math.floor((m * 10) / d), f = m * 10 - e * d;
        return { q: `Work out ${T} ÷ ${d}. Give your answer as a decimal.`, a: N(v), x: [
          ['wrote-the-remainder', `${w}.${e}${f}`, `${d} into ${m * 10} is ${e} r ${f}. Do not write the remainder ${f} as a digit. Write another 0 and divide ${f * 10} by ${d}.`],
          r.pick([
            ['remainder-as-decimal', `${w}.${m}`, `${T} ÷ ${d} = ${w} r ${m}. The remainder ${m} is not ${tn(m)}. Keep dividing.`],
            ['stopped-too-soon', N(Math.floor(v * 10) / 10), 'There is still a remainder. Write another 0 and keep dividing.'],
            ['point-wrong', N(v * 10), `The decimal point is in the wrong place. ${w} × ${d} = ${w * d}, so the answer is just over ${w}.`],
          ])], why: `${T}.00 ÷ ${d} = ${N(v)}. Check: ${N(v)} × ${d} = ${T}.` };
      },
      'divide-by-2-or-5': (r) => {
        const d = r.pick([2, 5, 5, 5]), w = r.int(2, 19), m = r.int(1, d - 1), T = w * d + m, v = T / d;
        const decs = [
          ['remainder-as-decimal', `${w}.${m}`, `${T} ÷ ${d} = ${w} r ${m}. The remainder ${m} is not ${tn(m)}. Keep dividing.`],
          d === 5 ? ['remainder-as-a-half', `${w}.5`, `A remainder does not always mean a half. ${T} ÷ 5 = ${w} r ${m}, so divide ${m}0 by 5.`] : null,
        ].filter(Boolean), whole = r.pick([
          ['forgot-the-point', N(v * 10), `The decimal point is missing. ${w} × ${d} = ${w * d}, so the answer is just over ${w}.`],
          ['rounded-up', String(w + 1), `${w + 1} × ${d} = ${(w + 1) * d}, which is too much. Keep dividing to get a decimal.`],
        ]);
        return { q: `Work out ${T} ÷ ${d}. Give your answer as a decimal.`, a: N(v), x: decs.length === 2 && r.chance(0.3) ? decs : [r.pick(decs), whole], why: `${T}.0 ÷ ${d} = ${N(v)}. Check: ${N(v)} × ${d} = ${T}.` };
      },
      'decimal-dividend': (r) => {
        const d = r.pick([4, 5, 6, 8]), h = 5 * r.int(23, 199), T = (h * d) / 100; if (h % 10 === 0 || Math.round(T * 100) % 10 || Math.floor(h / 10) % 10 === 0 || T > 60) return null; const v = h / 100, one = Math.floor(v * 10) / 10, rem = Math.round((T - one * d) * 10); if (d === 5 || T % 1 === 0 || rem === 5) return null;
        return { q: `Work out ${N(T)} ÷ ${d}.`, a: N(v), x: [
          ['wrote-the-remainder', N(one + rem / 100), `The last remainder is ${rem}. Do not write it down as a digit. Bring down a 0 and divide ${rem * 10} by ${d}.`],
          r.pick([
            ['point-wrong', N(v * 10), `The digits are right, but ${N(T)} ÷ ${d} must be less than ${N(T)}, and this is not.`],
            ['stopped-too-soon', N(one), `There is still a remainder of ${rem}. Bring down a 0 and keep dividing.`],
          ].filter((x) => x[0] !== 'point-wrong' || v * 10 >= T))], why: `${N(T)}0 ÷ ${d} = ${N(v)}. Check: ${N(v)} × ${d} = ${N(T)}.` };
      },
      'zero-in-the-answer': (r) => {
        const d = r.pick([2, 4, 6, 8]), w = r.int(1, 12), T = d * w + d * 0.05, v = w + 0.05, t = Math.round(d * 0.5);
        return { q: `Work out ${N(T)} ÷ ${d}.`, a: N(v), x: [
          ['wrote-the-remainder', `${w}.0${t}`, `The 0 is right, because ${d} does not go into ${t}. But the ${t} left over is not the next digit. Divide ${t * 10} by ${d}.`],
          r.pick([
            ['missed-the-zero', N(w + 0.5), `${d} does not go into ${t}, so a 0 is needed in the tenths place.`],
            ['point-wrong', N(v * 10), `The decimal point is in the wrong place. ${w} × ${d} = ${w * d}, so the answer is just over ${w}.`],
            ['stopped-too-soon', String(w), `${w} × ${d} = ${w * d}, so there is still ${t1(t)} left to divide.`],
          ])], why: `${d} into ${tn(t)} does not go, so write 0. Then ${d} into ${t * 10} is 5. The answer is ${N(v)}.` };
      },
      'sharing-money': (r) => {
        const d = r.pick([4, 5, 8]), w = r.int(1, 12), m = d === 8 ? r.pick([2, 4, 6]) : r.int(1, d - 1), T = w * d + m, P = (x) => '£' + x.toFixed(2);
        return Q(r, `${d} friends share £${T} equally.\nHow much does each friend get?`, P(T / d), [
          ['remainder-as-tenths', P(w + m / 10), `£${T} ÷ ${d} = £${w} remainder £${m}. The £${m} must be shared between the ${d} friends too.`],
          ['remainder-as-pence', P(w + m / 100), `The remainder is £${m}, not ${m}p. Share it between the ${d} friends.`],
          ['rounded-up', P(w + 1), `${d} × £${w + 1} = £${(w + 1) * d}, which is more than £${T}.`],
        ], `${T}.00 ÷ ${d} = ${(T / d).toFixed(2)}, so each friend gets ${P(T / d)}.`);
      },
    },
    spot: {
      'remainder-as-decimal': (r) => {
        const d = r.pick([4, 5, 8]), w = r.int(1, 12), m = d === 8 ? r.pick([2, 4, 6]) : r.int(1, d - 1), T = w * d + m;
        return { q: `Work out ${T} ÷ ${d}. Give your answer as a decimal.`, lines: [`${T} ÷ ${d} = ${w} r ${m}`, [`A remainder of ${m} is the same as ${tn(m)}`], `Answer: ${w}.${m}`], got: `${w}.${m}`, a: N(T / d),
          why: `The remainder ${m} still has to be divided by ${d}. Write a 0 after the point and keep going.`, fix: [`${m} ÷ ${d} = ${N(m / d)}`, `Answer: ${N(T / d)}`] };
      },
      'missed-the-zero': (r) => {
        const d = r.pick([4, 6, 8]), w = r.int(1, 12), T = d * w + d * 0.05, t = Math.round(d * 0.5);
        return { q: `Work out ${N(T)} ÷ ${d}.`, lines: [`${d} into ${d * w} is ${w}`, [`${d} does not go into ${t}, so write nothing`], `${d} into ${t * 10} is 5`, `Answer: ${w}.5`], got: `${w}.5`, a: `${w}.05`,
          why: `Write a 0 when it does not go. Without the 0, the 5 is in the wrong place.`, fix: [`${d} does not go into ${t}, so write 0`, `Answer: ${w}.05`] };
      },
      'point-wrong': (r) => {
        const d = r.pick([4, 6, 8]), h = 5 * r.int(23, 199), T = Math.round((h * d) / 10); if (h % 10 === 0 || T % 10 === 0 || T > 600) return null;
        return { q: `Work out ${t1(T)} ÷ ${d}.`, lines: [`${T} ÷ ${d} = ${N(h / 10)}`, [`So ${t1(T)} ÷ ${d} = ${N(h / 10)} too`]], got: N(h / 10), a: N(h / 100),
          why: `${t1(T)} is ten times smaller than ${T}, so the answer must be ten times smaller too.`, fix: [`${N(h / 10)} ÷ 10 = ${N(h / 100)}`, `So ${t1(T)} ÷ ${d} = ${N(h / 100)}`] };
      },
      'stopped-too-soon': (r) => {
        const d = r.pick([4, 6, 8]), h = 5 * r.int(23, 199), T = Math.round((h * d) / 10); if (h % 10 === 0 || T % 10 === 0 || T > 600) return null; const w = Math.floor(h / 100), e = Math.floor(h / 10) % 10, r1 = Math.floor(T / 10) - w * d, r2 = r1 * 10 + (T % 10) - e * d; if (!r1 || !e) return null;
        return { q: `Work out ${t1(T)} ÷ ${d}.`, lines: [`${d} into ${Math.floor(T / 10)} is ${w} r ${r1}`, `${d} into ${r1 * 10 + (T % 10)} is ${e} r ${r2}`, ['There are no more digits, so the division is finished'], `Answer: ${w}.${e}`], got: `${w}.${e}`, a: N(h / 100),
          why: `There is a remainder of ${r2}. Write ${t1(T)} as ${t1(T)}0 and keep dividing.`, fix: [`${d} into ${r2 * 10} is ${(r2 * 10) / d}`, `Answer: ${N(h / 100)}`] };
      },
      'divided-the-wrong-way': (r) => {
        const [W, d] = r.pick([[2, 5], [4, 5], [2, 8], [4, 10], [8, 10], [3, 12], [5, 20], [2, 10], [6, 15], [8, 20], [12, 15], [4, 16]]), v = W / d;
        const [t, u, e] = r.pick([[`A ribbon ${W} m long is cut into ${d} equal pieces. How long is each piece?`, 'm', 'Length'], [`${W} litres of juice is shared equally between ${d} jugs. How much is in each jug?`, 'litres', 'Amount'], [`${W} kg of sand is split equally between ${d} buckets. How much is in each bucket?`, 'kg', 'Amount']]);
        return { q: t, lines: [[`${e} in each one = ${d} ÷ ${W}`.replace('Length in each one', 'Length of each piece')], `${d} ÷ ${W} = ${N(d / W)}`, `Answer: ${N(d / W)} ${u}`], got: `${N(d / W)} ${u}`, a: `${N(v)} ${u}`,
          why: `The ${W} ${u} is being shared, so it goes first. Each part must be less than ${W} ${u === 'litres' ? 'litres' : u}.`, fix: [`${W} ÷ ${d} = ${N(v)}`, `Answer: ${N(v)} ${u}`] };
      },
    },
  });

  /* ---------- 5.10.09 Rounding decimals ---------- */
  const f1 = (t) => (t / 10).toFixed(1), f2 = (h) => (h / 100).toFixed(2);
  /** [question text, amount per group] with a decimal answer */
  const UPS = [['pupils go on a trip. Each coach holds # pupils.', 'coaches are needed', [40, 48, 50], 'coach'], ['eggs are packed in boxes. Each box holds # eggs.', 'boxes are needed for all the eggs', [6, 12], 'box'], ['people are going camping. Each tent sleeps # people.', 'tents are needed', [4, 8], 'tent']];
  const DOWNS = [['cm of ribbon is cut into pieces. Each piece is # cm.', 'whole pieces can be made', [4, 8, 20], 'piece'], ['pence can be spent on stickers. Each sticker costs # pence.', 'stickers can be bought', [8, 20, 40], 'sticker'], ['g of flour is in a bag. Each cake needs # g of flour.', 'cakes can be made', [40, 80], 'cake']];
  const group = (r, L) => { const [t, e, ds, one] = r.pick(L), d = r.pick(ds), w = r.int(3, 9), m = r.int(1, d - 1), T = w * d + m, v = T / d; return T < 25 || Math.abs(v * 100 - Math.round(v * 100)) > 1e-9 ? null : { q: `${T} ${t.replace('#', d)}\nHow many ${e}?`, T, d, w, m, v: N(v), one }; };
  play('5.10.09', {
    quick: {
      'to-a-whole-number': (r) => {
        const w = r.int(2, 48), trap = r.chance(0.5), t = trap ? 4 : r.pick([1, 2, 3, 5, 6, 7, 8]), h = trap ? r.int(5, 9) : r.int(1, 9), v = w * 100 + t * 10 + h, up = t >= 5, a = up ? w + 1 : w, d1 = f1(Math.round((v + 0.01) / 10));
        return { q: `Round ${f2(v)} to the nearest whole number.`, a: String(a),
          x: [trap ? ['rounded-twice', String(w + 1), `This rounds to ${d1} first and then rounds again. Look only at the tenths digit, ${t}.`] : up ? ['cut-off', String(w), `This just cuts off the decimal part. The tenths digit is ${t}, so round up.`] : ['rounded-up-anyway', String(w + 1), `The tenths digit is ${t}, which is less than 5, so round down.`], ['one-decimal-place', d1, `This is rounded to 1 decimal place. A whole number has no decimal part.`]], why: `The tenths digit is ${t}. That is ${up ? '5 or more, so round up' : 'less than 5, so round down'} to ${a}.` };
      },
      'to-1-decimal-place': (r) => {
        const v = r.int(110, 4989), t = Math.floor(v / 10) % 10, h = v % 10; if (t === 9 || t === 0 || h === 0) return null; const T = Math.floor(v / 10), up = h >= 5, a = f1(up ? T + 1 : T);
        return Q(r, `Round ${f2(v)} to 1 decimal place.`, a, [
          up ? ['cut-off', f1(T), `This just cuts off the last digit. The hundredths digit is ${h}, so round up.`] : ['rounded-up-anyway', f1(T + 1), `The hundredths digit is ${h}, which is less than 5, so the ${t} stays the same.`],
          up ? null : ['lowered-the-digit', f1(T - 1), `Rounding down does not make the ${t} smaller. It stays the same.`],
          ['whole-number', String(Math.round(v / 100)), 'This is rounded to the nearest whole number. Keep 1 digit after the point.'],
        ], `The hundredths digit is ${h}. That is ${up ? `5 or more, so the ${t} goes up` : `less than 5, so the ${t} stays the same`}: ${a}.`);
      },
      'nine-tenths': (r) => {
        const w = r.int(2, 48), h = r.int(5, 9), v = w * 100 + 90 + h;
        return Q(r, `Round ${f2(v)} to 1 decimal place.`, `${w + 1}.0`, [
          ['cut-off', `${w}.9`, `This just cuts off the last digit. The hundredths digit is ${h}, so round up.`],
          ['wrote-ten-tenths', `${w}.10`, `10 tenths make 1 whole, so the ${w} goes up to ${w + 1}.`],
          ['changed-the-tenths-only', `${w}.0`, `The 9 goes up to 10 tenths, which is 1 whole. Add it to the ${w}.`],
          ['left-out-the-zero', String(w + 1), `The size is right, but 1 decimal place means one digit after the point. Write ${w + 1}.0.`],
        ], `The hundredths digit is ${h}, so round up. ${w}.9 goes up to ${w + 1}.0. The 0 shows 1 decimal place.`, { form: true });
      },
      'round-up-story': (r) => {
        const g = group(r, UPS); if (!g) return null;
        return { q: g.q, a: String(g.w + 1), x: [['rounded-down', String(g.w), `${g.w} × ${g.d} = ${g.w * g.d}, so ${g.m} would be left out.`], ['did-not-round', g.v, `${g.T} ÷ ${g.d} = ${g.v}, but you cannot have part of a ${g.one}.`]], why: `${g.T} ÷ ${g.d} = ${g.v}. ${g.w} is not enough, so round up to ${g.w + 1}.` };
      },
      'round-down-story': (r) => {
        const g = group(r, DOWNS); if (!g) return null;
        return { q: g.q, a: String(g.w), x: [['rounded-up', String(g.w + 1), `${g.w + 1} × ${g.d} = ${(g.w + 1) * g.d}, which is more than ${g.T}.`], ['did-not-round', g.v, `${g.T} ÷ ${g.d} = ${g.v}, but only whole ones count.`]], why: `${g.T} ÷ ${g.d} = ${g.v}. There is not enough for ${g.w + 1}, so round down to ${g.w}.` };
      },
      'which-number-rounds': (r) => {
        const t = r.int(12, 98); if (t % 10 === 0) return null; const T = t * 10, up = r.chance(0.5), a = up ? T - r.int(1, 5) : T + r.int(1, 4), [h1, h2] = r.shuffle([5, 6, 7, 8, 9]), [l1, l2] = r.shuffle([6, 7, 8, 9]);
        const hi = (h) => ['cut-off', f2(T + h), `This starts with ${f1(t)}, but the hundredths digit is ${h}, so it rounds up to ${f1(t + 1)}.`], lo = (l) => ['too-small', f2(T - l), `The hundredths digit is ${10 - l}, so this rounds down to ${f1(t - 1)}.`];
        return { q: `Which number rounds to ${f1(t)} to 1 decimal place?`, a: f2(a), x: r.pick([[hi(h1), lo(l1)], [hi(h1), lo(l1)], [hi(h1), hi(h2)], [lo(l1), lo(l2)]]), why: `The hundredths digit of ${f2(a)} is ${a % 10}, so it rounds ${up ? 'up' : 'down'} to ${f1(t)}.` };
      },
      'which-digit': (r) => {
        const D = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4), one = r.chance(0.5), P = ['ones', 'tenths', 'hundredths', 'thousandths'], i = one ? 2 : 1, num = `${D[0]}.${D[1]}${D[2]}${D[3]}`;
        return { q: `You are rounding ${num} to ${one ? '1 decimal place' : 'the nearest whole number'}.\nWhich digit tells you to round up or down?`, a: `The ${D[i]}`,
          x: r.shuffle([['looked-at-the-digit-kept', `The ${D[i - 1]}`, `The ${D[i - 1]} is the digit you might change. Look at the digit after it.`], ['looked-too-far', `The ${D[i + 1]}`, `The ${D[i + 1]} is in the ${P[i + 1]} place, which is too far to the right.`], one ? ['looked-at-the-ones', `The ${D[0]}`, `The ${D[0]} is in the ones place. For 1 decimal place you keep the tenths digit, so look at the digit after that.`] : ['looked-at-the-last-digit', `The ${D[3]}`, `The ${D[3]} is in the thousandths place, which is much too far to the right.`]]).slice(0, 2), why: `Look one place to the right of the digit you are keeping. That is the ${P[i]} digit, ${D[i]}.` };
      },
    },
    spot: {
      'rounded-twice': (r) => {
        const w = r.int(2, 48), h = r.int(5, 9), v = f2(w * 100 + 40 + h);
        return { q: `Round ${v} to the nearest whole number.`, lines: [maybe(r, `${v} to 1 decimal place is ${w}.5`), [`${w}.5 rounds up, so ${v} rounds up too`], `Answer: ${w + 1}`], got: String(w + 1), a: String(w),
          why: `Round once, not twice. ${v} is less than ${w}.5, so it is closer to ${w}.`, fix: ['The tenths digit is 4, so round down', `Answer: ${w}`] };
      },
      'used-the-tenths-digit': (r) => {
        const w = r.int(2, 48), t = r.int(5, 8), h = r.int(1, 4), v = f2(w * 100 + t * 10 + h);
        return { q: `Round ${v} to 1 decimal place.`, lines: [[`The tenths digit, ${t}, tells you to round up`], maybe(r, `${t} tenths goes up to ${t + 1} tenths`), `Answer: ${w}.${t + 1}`], got: `${w}.${t + 1}`, a: `${w}.${t}`,
          why: `The tenths digit is the one you are keeping. Look at the digit after it, ${h}.`, fix: [`The hundredths digit is ${h}, so round down`, `Answer: ${w}.${t}`] };
      },
      'wrote-ten-tenths': (r) => {
        const w = r.int(2, 48), h = r.int(5, 9), v = f2(w * 100 + 90 + h);
        return { q: `Round ${v} to 1 decimal place.`, lines: [`The hundredths digit is ${h}, so round up`, maybe(r, '9 tenths goes up to 10 tenths'), [`${w} and 10 tenths is written ${w}.10`], `Answer: ${w}.10`], got: `${w}.10`, a: `${w + 1}.0`,
          why: `10 tenths make 1 whole. ${w}.10 is the same as ${w}.1, which is much too small.`, fix: [`${w} and 10 tenths is ${w + 1}.0`, `Answer: ${w + 1}.0`] };
      },
      'rounded-down-in-a-story': (r) => {
        const g = group(r, UPS); if (!g) return null; const t = +g.v % 1; if (t >= 0.5) return null;
        return { q: g.q.replace('\n', ' '), lines: [`${g.T} ÷ ${g.d} = ${g.v}`, maybe(r, `The nearest whole number to ${g.v} is ${g.w}`), [`So ${g.w} is enough`], `Answer: ${g.w}`], got: String(g.w), a: String(g.w + 1),
          why: `${g.w} × ${g.d} = ${g.w * g.d}, so ${g.m} would be left out. Round up here.`, fix: [`${g.w} is not enough, so round up`, `Answer: ${g.w + 1}`] };
      },
      'lowered-the-digit': (r) => {
        const w = r.int(2, 48), t = r.int(2, 9), h = r.int(1, 4), v = f2(w * 100 + t * 10 + h);
        return { q: `Round ${v} to 1 decimal place.`, lines: [maybe(r, `The hundredths digit is ${h}, so round down`), [`Rounding down makes the ${t} change to ${t - 1}`], `Answer: ${w}.${t - 1}`], got: `${w}.${t - 1}`, a: `${w}.${t}`,
          why: `Rounding down means the ${t} stays the same. ${v} is between ${w}.${t} and ${f1(w * 10 + t + 1)}.`, fix: [`The ${t} stays the same`, `Answer: ${w}.${t}`] };
      },
    },
  });
})();
