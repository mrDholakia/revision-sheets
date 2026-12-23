/* Quick test and Spot the mistake · Year 7 · Unit 7.18 Sequences */
(function () {
  const { play, maybe, fmt: F } = RS;
  const n = F.n, b = F.b, ex = F.expr, T = F.term, sg = F.signed, ord = F.ord;
  const INK = [20, 24, 33];
  const two = (r, list) => r.shuffle(list.filter(Boolean)).slice(0, 2);
  /** two wrong answers, chosen so that the right answer is the smallest, the middle and the biggest about equally often */
  const spread = (r, a, list) => {
    const num = (t) => Number(String(t).replace('−', '-')), L = r.shuffle(list.filter(Boolean)), v = num(a), lo = L.filter((o) => num(o[1]) < v), hi = L.filter((o) => num(o[1]) > v);
    for (const w of r.shuffle(['smallest', 'middle', 'biggest'])) { if (w === 'smallest' && hi.length > 1) return hi.slice(0, 2); if (w === 'biggest' && lo.length > 1) return lo.slice(0, 2); if (w === 'middle' && lo.length && hi.length) return [lo[0], hi[0]]; }
    return L.slice(0, 2);
  };
  const list = (arr) => arr.map((v) => n(v)).join(', ');
  const whole = (v) => Number.isInteger(v);
  /** dn + c, written c − dn when the sequence goes down */
  const lin = (d, c) => (d < 0 && c > 0 ? `${c} − ${T(-d, 'n')}` : ex([[d, 'n'], [c, '']]));
  const seq = (d, c, k = 4) => Array.from({ length: k }, (_, i) => d * (i + 1) + c);
  const tri = (k) => (k * (k + 1)) / 2;
  const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97];
  const factor = (v) => [2, 3, 5, 7].find((p) => v % p === 0 && v !== p);

  /* ---------- 7.18.01 Special number sequences ---------- */
  const KIND = {
    square: { name: 'square numbers', at: (k) => k * k, say: 'Square numbers are 1 × 1, 2 × 2, 3 × 3, ...: 1, 4, 9, 16, 25, ...' },
    cube: { name: 'cube numbers', at: (k) => k ** 3, say: 'Cube numbers are 1, 8, 27, 64, 125, ...' },
    tri: { name: 'triangular numbers', at: tri, say: 'Triangular numbers are 1, 3, 6, 10, 15, ...: add 2, then 3, then 4, then 5.' },
    prime: { name: 'prime numbers', at: (k) => PRIMES[k - 1], say: 'Prime numbers have exactly two factors: 2, 3, 5, 7, 11, ...' },
    pow2: { name: 'powers of 2', at: (k) => 2 ** k, say: 'Powers of 2 double each time: 2, 4, 8, 16, 32, ...' },
    fib: { name: 'Fibonacci numbers', at: (k) => [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144][k - 1], say: 'For Fibonacci numbers, add the two previous terms: 1, 1, 2, 3, 5, 8, ...' },
  };
  const COMPOSITE = [21, 27, 33, 39, 49, 51, 57, 63, 69, 77, 81, 87, 91, 93];
  play('7.18.01', {
    quick: {
      'name-the-sequence': (r) => {
        const keys = Object.keys(KIND), k = r.pick(keys), S = KIND[k], st = r.int(k === 'prime' ? 2 : k === 'fib' ? 3 : 1, k === 'cube' ? 3 : k === 'pow2' ? 4 : 7), t = [0, 1, 2, 3].map((i) => S.at(st + i));
        const o = r.shuffle(keys.filter((z) => z !== k)).slice(0, 2);
        const why = { square: `${Math.sqrt(t[0])} × ${Math.sqrt(t[0])} = ${t[0]} and ${Math.sqrt(t[1])} × ${Math.sqrt(t[1])} = ${t[1]}, and so on.`, cube: `${st}^3 = ${t[0]} and ${st + 1}^3 = ${t[1]}, and so on.`, tri: `The differences go up by 1 each time: add ${t[1] - t[0]}, then ${t[2] - t[1]}, then ${t[3] - t[2]}.`, prime: 'Each number has exactly two factors: 1 and itself.', pow2: `Each term is double the one before: 2 × ${t[0]} = ${t[1]}.`, fib: `Each term is the sum of the two before it: ${t[0]} + ${t[1]} = ${t[2]}.` }[k];
        return { q: `What are these numbers called?\n${list(t)}, ...`, a: S.name, x: o.map((z) => [`called-them-${z}`, KIND[z].name, KIND[z].say]), why };
      },
      'next-term': (r) => {
        const k = r.pick(['square', 'tri', 'tri', 'square', 'pow2', 'cube']), S = KIND[k], st = r.int(1, k === 'cube' ? 2 : k === 'pow2' ? 3 : 7), t = [0, 1, 2, 3].map((i) => S.at(st + i)), g = t[3] - t[2], a = S.at(st + 4), G = a - t[3];
        const w = { square: ['gap-grew-by-one', String(t[3] + g + 1), `The differences are ${t[1] - t[0]}, ${t[2] - t[1]}, ${g}. They go up by 2 each time, not by 1.`], tri: ['gap-grew-by-two', String(t[3] + g + 2), `The differences are ${t[1] - t[0]}, ${t[2] - t[1]}, ${g}. They go up by 1 each time, not by 2.`], pow2: ['added-two', String(t[3] + 2), `These numbers are multiplied by 2 each time. This adds 2.`], cube: null }[k];
        return { q: `What is the next number in this sequence?\n${list(t)}, ...`, a: String(a),
          x: spread(r, a, [['same-gap-again', String(t[3] + g), `This adds ${g} again. The differences get bigger each time.`], ['missed-one-out', String(S.at(st + 5)), `This misses one out. ${a} comes first.`], w]),
          why: { square: `These are square numbers. ${st + 4} × ${st + 4} = ${a}.`, tri: `These are triangular numbers. Add ${G} next: ${t[3]} + ${G} = ${a}.`, pow2: `These are powers of 2. Double each time: ${t[3]} × 2 = ${a}.`, cube: `These are cube numbers. ${st + 4} × ${st + 4} × ${st + 4} = ${a}.` }[k] };
      },
      'find-one-by-position': (r) => {
        const k = r.pick(['square', 'cube', 'tri']), p = r.int(3, k === 'cube' ? 6 : 10), S = KIND[k], a = S.at(p);
        const w = k === 'square' ? [['doubled-not-squared', String(2 * p), `This is ${p} × 2. The ${ord(p)} square number is ${p} × ${p}.`], ['one-too-far', String((p + 1) ** 2), `This is the ${ord(p + 1)} square number. Start counting at 1 × 1.`], ['one-too-few', String((p - 1) ** 2), `This is the ${ord(p - 1)} square number. The first one is 1 × 1.`]]
          : k === 'cube' ? [['times-three', String(3 * p), `This is ${p} × 3. Cubed means ${p} × ${p} × ${p}.`], ['squared-not-cubed', String(p * p), `This is ${p} × ${p}. Multiply by ${p} once more.`], ['one-too-far', String((p + 1) ** 3), `This is the ${ord(p + 1)} cube number. The first one is 1 × 1 × 1.`]]
          : [['squared-it', String(p * p), `This is the ${ord(p)} square number, not the ${ord(p)} triangular number.`], ['one-too-few', String(tri(p - 1)), `This is the ${ord(p - 1)} triangular number. Add ${p} more.`], ['one-too-far', String(tri(p + 1)), `This is the ${ord(p + 1)} triangular number. Stop when you have added ${p}.`]];
        return { q: `What is the ${ord(p)} ${{ square: 'square', cube: 'cube', tri: 'triangular' }[k]} number?`, a: String(a), x: spread(r, a, w),
          why: k === 'square' ? `${p} × ${p} = ${a}.` : k === 'cube' ? `${p} × ${p} × ${p} = ${a}.` : `Add the numbers from 1 to ${p}: ${Array.from({ length: p }, (_, i) => i + 1).join(' + ')} = ${a}.` };
      },
      'find-the-prime': (r) => {
        const p = r.pick(PRIMES.filter((v) => v > 10)), c = r.shuffle(COMPOSITE).slice(0, 2), one = r.chance(0.2);
        const say = (v) => [`divides-by-${factor(v)}`, String(v), `${v} = ${factor(v)} × ${v / factor(v)}, so it has more than two factors.`];
        return { q: 'Which of these is a prime number?', a: String(p), x: [say(c[0]), one ? ['one-is-prime', '1', '1 has only one factor. A prime number has exactly two.'] : say(c[1])], why: `Only 1 and ${p} divide exactly into ${p}.` };
      },
      'add-the-two-before': (r) => {
        const a = r.int(1, 7), c = r.int(a, 9), t = [a, c]; while (t.length < 6) t.push(t[t.length - 1] + t[t.length - 2]);
        return { q: `This sequence follows the same rule as the Fibonacci sequence.\nWhat is the next term?\n${list(t.slice(0, 5))}, ...`, a: String(t[5]),
          x: spread(r, t[5], [['same-gap-again', String(2 * t[4] - t[3]), `This adds ${t[4] - t[3]} again. Add the two previous terms.`], ['doubled-the-last', String(2 * t[4]), `This doubles ${t[4]}. Add ${t[3]} and ${t[4]}.`], ['went-back-to-the-first', String(t[0] + t[4]), `This adds ${t[0]} and ${t[4]}. Use the last two terms.`], ['missed-one-out', String(t[4] + t[5]), `This is the term after the next one. ${t[5]} comes first.`]]),
          why: `Add the two previous terms: ${t[3]} + ${t[4]} = ${t[5]}.` };
      },
      'missing-second-term': (r) => {
        const a = r.int(2, 9), c = r.not(3, 24, [a]), s = a + c;
        return { q: `This sequence follows the same rule as the Fibonacci sequence.\nWhat is the missing term?\n${a}, ☐, ${s}, ${s + c}, ...`, a: String(c),
          x: spread(r, c, [(a + s) % 2 ? null : ['went-halfway', String((a + s) / 2), `This is halfway between ${a} and ${s}. But the first two terms must add up to ${s}.`], ['added-instead', String(a + s), `This is ${a} + ${s}. The missing term is before ${s}, so take away.`], s % 2 ? null : ['halved-the-third', String(s / 2), `This halves ${s}. The two terms before ${s} add up to ${s}, but they are not equal.`], ['used-the-fourth-term', String(s + c - a), `This is ${s + c} − ${a}. The missing term and ${a} add up to ${s}, not ${s + c}.`]]),
          why: `${a} + ☐ = ${s}, and ${s} − ${a} = ${c}. Check: ${c} + ${s} = ${s + c}.` };
      },
    },
    spot: {
      'one-is-prime': (r) => {
        const N = r.int(12, 40), P = PRIMES.filter((v) => v < N); if (P.length > 9) return null;
        return { q: `How many prime numbers are less than ${N}?`, lines: r.chance(0.5) ? [['1 is a prime number'], `The others are ${P.join(', ')}`, `Total: ${P.length + 1}`] : [`2 and 3 are prime numbers`, ['1 is a prime number'], `The others are ${P.slice(2).join(', ')}`, `Total: ${P.length + 1}`], got: `Total: ${P.length + 1}`, a: `Total: ${P.length}`,
          why: '1 has only one factor. A prime number has exactly two factors.', fix: ['1 is not a prime number', `The primes are ${P.join(', ')}`, `Total: ${P.length}`] };
      },
      'odd-but-not-prime': (r) => {
        const v = r.pick(COMPOSITE), lo = Math.floor(v / 10) * 10 - (r.chance(0.5) ? 0 : 10), hi = lo + (lo + 10 > v ? 10 : 20), P = PRIMES.filter((p) => p > lo && p < hi), W = [...P, v].sort((c, d) => c - d); if (lo < 10) return null;
        return { q: `Find all the prime numbers between ${lo} and ${hi}.`, lines: [maybe(r, 'Even numbers bigger than 2 are not prime'), maybe(r, 'Numbers bigger than 5 that end in 5 are not prime'), [`${v} is a prime number`], `The prime numbers are ${W.join(', ')}`], got: W.join(', '), a: P.join(', '),
          why: `${v} = ${factor(v)} × ${v / factor(v)}, so it has more than two factors.`, fix: [`${v} is not a prime number`, `The prime numbers are ${P.join(', ')}`] };
      },
      'same-gap-again': (r) => {
        const st = r.int(1, 9), k = r.pick([3, 4]), t = Array.from({ length: k }, (_, i) => tri(st + i)), L = t[k - 1], g = st + k - 1;
        return { q: `Find the next two triangular numbers after ${list(t)}.`, lines: [maybe(r, 'Look at the differences'), `The last difference is ${L} − ${t[k - 2]} = ${g}`, [`The next two differences are ${g} and ${g}`], `${L} + ${g} = ${L + g}`, `${L + g} + ${g} = ${L + 2 * g}`, `Answer: ${L + g} and ${L + 2 * g}`], got: `${L + g} and ${L + 2 * g}`, a: `${L + g + 1} and ${L + 2 * g + 3}`,
          why: 'The differences between triangular numbers go up by 1 each time.', fix: [`The next two differences are ${g + 1} and ${g + 2}`, `${L} + ${g + 1} = ${L + g + 1}`, `${L + g + 1} + ${g + 2} = ${L + 2 * g + 3}`, `Answer: ${L + g + 1} and ${L + 2 * g + 3}`] };
      },
      'cube-as-times-three': (r) => {
        const [p, q] = r.shuffle([2, 3, 4, 5, 6]), P = p ** 3, Q = q ** 3;
        return { q: `Add the ${ord(p)} cube number and the ${ord(q)} cube number.`, lines: r.chance(0.6) ? [[`${p}^3 = ${p} × 3 = ${3 * p}`], `${q}^3 = ${q} × ${q} × ${q} = ${Q}`, `${3 * p} + ${Q} = ${3 * p + Q}`] : [`${q}^3 = ${q} × ${q} × ${q} = ${Q}`, [`${p}^3 = ${p} × 3 = ${3 * p}`], `${Q} + ${3 * p} = ${3 * p + Q}`], got: String(3 * p + Q), a: String(P + Q),
          why: `${p}^3 means ${p} × ${p} × ${p}, not ${p} × 3.`, fix: [`${p}^3 = ${p} × ${p} × ${p} = ${P}`, `${P} + ${Q} = ${P + Q}`] };
      },
      'added-the-wrong-two': (r) => {
        const a = r.int(2, 8), c = r.int(2, 9), d = a + c, e = c + d, w = a + d; if (a === c) return null;
        return { q: `A sequence follows the same rule as the Fibonacci sequence. The first two terms are ${a} and ${c}. Find the 5th term.`, lines: [maybe(r, 'Each term is the sum of the two terms before it'), `3rd term: ${a} + ${c} = ${d}`, [`4th term: ${a} + ${d} = ${w}`], `5th term: ${d} + ${w} = ${d + w}`], got: `5th term: ${d} + ${w} = ${d + w}`, a: `5th term: ${d} + ${e} = ${d + e}`,
          why: `The 4th term is the sum of the 2nd and 3rd terms, not the 1st and 3rd.`, fix: [`4th term: ${c} + ${d} = ${e}`, `5th term: ${d} + ${e} = ${d + e}`] };
      },
    },
  });

  /* ---------- 7.18.02 Term-to-term rules ---------- */
  play('7.18.02', {
    quick: {
      'find-the-rule': (r) => {
        const m = r.int(2, 5), k = r.int(1, 6), up = [k, k * m, k * m * m, k * m ** 3]; if (up[3] > 400) return null; const down = r.chance(0.5), t = down ? up.slice().reverse() : up, g = t[1] - t[0], word = (v) => (v > 0 ? `add ${v}` : `subtract ${-v}`);
        return { q: `What is the term-to-term rule?\n${list(t)}, ...`, a: down ? `divide by ${m}` : `multiply by ${m}`,
          x: two(r, [['first-two-only', word(g), `This works for ${t[0]} to ${t[1]}, but not for ${t[1]} to ${t[2]}.`], ['wrong-way-round', down ? `multiply by ${m}` : `divide by ${m}`, `This takes you backwards, from ${t[1]} to ${t[0]}.`], ['last-two-only', word(t[3] - t[2]), `This works for ${t[2]} to ${t[3]}, but not for ${t[0]} to ${t[1]}.`]]),
          why: down ? `${t[0]} ÷ ${m} = ${t[1]}, ${t[1]} ÷ ${m} = ${t[2]} and ${t[2]} ÷ ${m} = ${t[3]}.` : `${t[0]} × ${m} = ${t[1]}, ${t[1]} × ${m} = ${t[2]} and ${t[2]} × ${m} = ${t[3]}.` };
      },
      'next-term-multiplying': (r) => {
        const m = r.int(2, 5), k = r.int(1, 6), t = [k, k * m, k * m * m], a = k * m ** 3; if (a > 500 || t[2] < 9) return null;
        return { q: `The sequence has the rule "multiply by the same number".\nWhat is the next term?\n${list(t)}, ...`, a: String(a),
          x: two(r, [['same-gap-again', String(2 * t[2] - t[1]), `This adds ${t[2] - t[1]} again. The rule is multiply by ${m}.`], m === 2 ? ['squared', String(t[2] * 4), `This multiplies by 2 twice. The next term is only one step on.`] : ['wrong-multiplier', String(t[2] * (m + 1)), `This multiplies by ${m + 1}. But ${t[1]} ÷ ${t[0]} = ${m}.`], ['added-the-multiplier', String(t[2] + m), `This adds ${m}. The rule is multiply by ${m}.`]]),
          why: `${t[1]} ÷ ${t[0]} = ${m}, so multiply by ${m}: ${t[2]} × ${m} = ${a}.` };
      },
      'next-term-is-a-fraction': (r) => {
        const m = r.int(2, 5), k = r.int(1, 7); if (k % m === 0) return null; const t = [k * m * m, k * m, k]; if (t[0] > 110) return null;
        return { q: `The sequence has the rule "divide by ${m}".\nWhat is the next term?\n${list(t)}, ...`, a: F.mixed(k, m),
          x: two(r, [['same-gap-again', n(k - (t[1] - k)), `This subtracts ${t[1] - k} again. The rule is divide by ${m}.`], k === 1 ? ['stopped-at-zero', '0', `Dividing 1 by ${m} gives a fraction, not 0.`] : ['upside-down', F.mixed(m, k), `This is ${m} ÷ ${k}. Work out ${k} ÷ ${m}.`], ['divided-twice', F.mixed(k, m * m), `This divides by ${m} twice. The next term is only one step on.`], m > 2 ? ['halved-it', F.mixed(k, 2), `This divides by 2. The rule is divide by ${m}.`] : null]),
          why: `${k} ÷ ${m} = ${k > m ? `{${k}|${m}} = ` : ''}${F.mixed(k, m)}.` };
      },
      'work-back-to-the-first': (r) => {
        const d = r.sign() * r.int(3, 9), p = r.int(3, 5), a = r.int(d < 0 ? 5 : -8, 25), L = a + (p - 1) * d;
        return { q: `The rule for a sequence is "${d > 0 ? 'add' : 'subtract'} ${Math.abs(d)}".\nThe ${ord(p)} term is ${n(L)}. What is the first term?`, a: n(a),
          x: two(r, [['went-forwards', n(L + (p - 1) * d), `This goes forwards. To go back, ${d > 0 ? 'subtract' : 'add'} ${Math.abs(d)} each time.`], ['one-step-too-many', n(a - d), `This goes back ${p} steps. From the ${ord(p)} term to the 1st term is ${p - 1} steps.`], ['one-step-only', n(L - d), `This is the ${ord(p - 1)} term. Keep going back.`]]),
          why: `Go back ${p - 1} steps, ${d > 0 ? 'subtracting' : 'adding'} ${Math.abs(d)} each time: ${n(L)} ${sg(-(p - 1) * d)} = ${n(a)}.` };
      },
      'missing-terms-between': (r) => {
        const k = r.int(2, 4), d = r.int(2, 12), D = (k + 1) * d, s = r.sign(), f = s > 0 ? r.int(1, 20) : D + r.int(1, 20), L = f + s * D, w = s > 0 ? 'add' : 'subtract';
        return { q: `Every term is found by ${s > 0 ? 'adding' : 'subtracting'} the same number.\nWhat is the rule?\n${f}, ${Array(k).fill('☐').join(', ')}, ${L}`, a: `${w} ${d}`,
          x: two(r, [whole(D / k) ? ['counted-the-gaps', `${w} ${D / k}`, `This divides by ${k}, the number of boxes. There are ${k + 1} steps from ${f} to ${L}.`] : null, whole(D / (k + 2)) ? ['counted-all-the-terms', `${w} ${D / (k + 2)}`, `This divides by ${k + 2}, the number of terms. There are only ${k + 1} steps.`] : null, ['did-not-divide', `${w} ${D}`, `This is the whole change from ${f} to ${L}. Share it between the ${k + 1} steps.`], ['wrong-direction', `${s > 0 ? 'subtract' : 'add'} ${d}`, `The terms go ${s > 0 ? 'up' : 'down'} from ${f} to ${L}, so ${w}.`]]),
          why: `The change is ${D} in ${k + 1} steps, and ${D} ÷ ${k + 1} = ${d}.` };
      },
      'two-step-rule': (r) => {
        const m = r.pick([2, 3, 4]), c = r.nz(-4, 6), s = r.int(2, 6), u = s * m + c, v = u * m + c; if (u <= s) return null;
        return { q: `The first term of a sequence is ${s}.\nThe rule is "multiply by ${m}, then ${c > 0 ? 'add' : 'subtract'} ${Math.abs(c)}".\nWhat is the 3rd term?`, a: String(v),
          x: two(r, [s + c > 0 ? ['wrong-order', n(((s + c) * m + c) * m), `This ${c > 0 ? 'adds' : 'subtracts'} ${Math.abs(c)} first. Multiply by ${m} first.`] : null, ['one-step-too-many', n(v * m + c), `This is the 4th term. The first term is already ${s}, so use the rule twice.`], ['one-step-too-few', n(u), `This is the 2nd term. Use the rule once more.`]]),
          why: `2nd term: ${s} × ${m} ${sg(c)} = ${u}. 3rd term: ${u} × ${m} ${sg(c)} = ${v}.` };
      },
    },
    spot: {
      'first-two-only': (r) => {
        const m = r.int(2, 4), k = r.int(2, 9), t = [k, k * m, k * m * m, k * m ** 3], g = t[1] - t[0]; if (t[3] > 300) return null;
        return { q: `Find the next term of ${list(t)}, ...`, lines: [maybe(r, 'Compare the first two terms'), `${t[1]} − ${t[0]} = ${g}`, [`The rule is add ${g}`], `Next term: ${t[3]} + ${g} = ${t[3] + g}`], got: String(t[3] + g), a: String(t[3] * m),
          why: `Adding ${g} works for the first two terms only: ${t[1]} + ${g} is not ${t[2]}.`, fix: [`The rule is multiply by ${m}`, `Next term: ${t[3]} × ${m} = ${t[3] * m}`] };
      },
      'past-zero': (r) => {
        const d = r.int(5, 12), l = r.int(1, d - 1), t = [l + 3 * d, l + 2 * d, l + d, l]; if (2 * l === d) return null;
        return { q: `Find the next two terms of ${list(t)}, ...`, lines: [maybe(r, `${t[0]} − ${t[1]} = ${d}`), `The rule is subtract ${d}`, [`${l} − ${d} = ${d - l}`], `${d - l} − ${d} = ${n(-l)}`, `Answer: ${d - l} and ${n(-l)}`], got: `${d - l} and ${n(-l)}`, a: `${n(l - d)} and ${n(l - 2 * d)}`,
          why: `${l} is less than ${d}, so ${l} − ${d} is below zero.`, fix: [`${l} − ${d} = ${n(l - d)}`, `${n(l - d)} − ${d} = ${n(l - 2 * d)}`, `Answer: ${n(l - d)} and ${n(l - 2 * d)}`] };
      },
      'undid-in-the-wrong-order': (r) => {
        const m = r.pick([2, 3, 4, 5]), c = m * r.int(1, 3), x = r.int(3, 12), V = m * x + c, w = V / m - c; if (w < 0 || w === x) return null; const p = r.int(2, 6);
        return { q: `The rule for a sequence is "multiply by ${m}, then add ${c}". The ${ord(p + 1)} term is ${V}. Find the ${ord(p)} term.`, lines: [maybe(r, 'Work backwards using the inverse'), [`To go back, divide by ${m} and then subtract ${c}`], `${V} ÷ ${m} = ${V / m}`, `${V / m} − ${c} = ${w}`], got: String(w), a: String(x),
          why: `Undo the last step first. The last step was add ${c}.`, fix: [`To go back, subtract ${c} and then divide by ${m}`, `${V} − ${c} = ${V - c}`, `${V - c} ÷ ${m} = ${x}`] };
      },
      'counted-terms-not-steps': (r) => {
        const p = r.int(4, 6), u = r.int(1, 4), D = p * (p - 1) * u, a = r.int(2, 20);
        return { q: `The first term of a sequence is ${a} and the ${ord(p)} term is ${a + D}. The same number is added each time. What is it?`, lines: r.chance(0.5) ? [`The change is ${a + D} − ${a} = ${D}`, [`From the 1st to the ${ord(p)} term is ${p} steps`], `${D} ÷ ${p} = ${D / p}`, `Answer: add ${D / p}`] : [[`From the 1st to the ${ord(p)} term is ${p} steps`], `The change is ${a + D} − ${a} = ${D}`, `${D} ÷ ${p} = ${D / p}`, `Answer: add ${D / p}`], got: `add ${D / p}`, a: `add ${D / (p - 1)}`,
          why: `You are already on the 1st term, so there are only ${p - 1} steps.`, fix: [`From the 1st to the ${ord(p)} term is ${p - 1} steps`, `${D} ÷ ${p - 1} = ${D / (p - 1)}`, `Answer: add ${D / (p - 1)}`] };
      },
      'changed-the-order': (r) => {
        const m = r.pick([2, 3, 4]), c = r.int(1, 6), s = r.int(1, 6), last = r.chance(0.5), good = (v) => (v + c) * m, bad = (v) => v * m + c, u = last ? good(s) : bad(s), z = last ? bad(u) : good(u), G = good(good(s));
        const ok = (v) => `(${v} + ${c}) × ${m} = ${good(v)}`, no = (v) => `${v} × ${m} + ${c} = ${bad(v)}`;
        return { q: `The first term of a sequence is ${s}. The rule is "add ${c}, then multiply by ${m}". Find the 3rd term.`, lines: last ? [`2nd term: ${ok(s)}`, [`3rd term: ${no(u)}`]] : [[`2nd term: ${no(s)}`], `3rd term: ${ok(u)}`], got: String(z), a: String(G),
          why: `The rule says add ${c} first. This line multiplies by ${m} first.`, fix: last ? [`3rd term: ${ok(u)}`] : [`2nd term: ${ok(s)}`, `3rd term: ${ok(good(s))}`] };
      },
    },
  });

  /* ---------- 7.18.03 The nth term of a linear sequence ---------- */
  play('7.18.03', {
    quick: {
      'going-up': (r) => {
        const d = r.int(2, 9), c = r.int(1, 9), S = list(seq(d, c)); if (c === d) return null;
        return { q: `What is the nth term?\n${S}, ...`, a: lin(d, c),
          x: two(r, [['used-the-first-term', lin(d, c + d), `The number at the end is the zeroth term, one step before ${d + c}: ${d + c} − ${d} = ${c}.`], ['numbers-swapped', lin(c, d), `The numbers are the wrong way round. The difference, ${d}, goes in front of n.`], ['added-the-difference', `n + ${d}`, `This goes up by 1 each time. The sequence goes up by ${d}, so it starts ${d}n.`]]),
          why: `The difference is ${d}, so ${d}n. The zeroth term is ${d + c} − ${d} = ${c}.` };
      },
      'going-down': (r) => {
        const d = r.int(2, 9), c = d * 4 + r.int(1, 20);
        return { q: `What is the nth term?\n${list(seq(-d, c))}, ...`, a: lin(-d, c),
          x: two(r, [['used-the-first-term', lin(-d, c - d), `The first number should be the zeroth term, one step before ${c - d}: ${c - d} + ${d} = ${c}.`], ['made-it-go-up', lin(d, c), `This goes up by ${d} each time. The sequence goes down, so subtract ${d}n.`], ['went-the-wrong-way', lin(-d, c - 2 * d), `To go back one step here, add ${d}: ${c - d} + ${d} = ${c}.`]]),
          why: `The difference is −${d}, so −${d}n. The zeroth term is ${c - d} + ${d} = ${c}.` };
      },
      'below-zero': (r) => {
        const d = r.int(3, 9), f = -r.int(1, 12), c = f - d;
        return { q: `What is the nth term?\n${list(seq(d, c))}, ...`, a: lin(d, c),
          x: two(r, [['used-the-first-term', lin(d, f), `The number at the end is the zeroth term, one step before ${n(f)}: ${n(f)} − ${d} = ${n(c)}.`], ['lost-the-minus', lin(d, -c), `When n = 1, this gives ${d - c}, not ${n(f)}. The zeroth term is negative.`], f + d === 0 ? null : ['went-the-wrong-way', lin(d, f + d), `To go back one step, subtract ${d}: ${n(f)} − ${d} = ${n(c)}.`]]),
          why: `The difference is ${d}, so ${d}n. The zeroth term is ${n(f)} − ${d} = ${n(c)}.` };
      },
      'zeroth-term': (r) => {
        const d = r.sign() * r.int(2, 9), f = r.int(3, 30), t = seq(d, f - d), z = f - d;
        return { q: `What is the zeroth term (the term before the first)?\n${list(t)}, ...`, a: n(z),
          x: two(r, [['used-the-first-term', n(f), `${f} is the first term. Go back one more step.`], ['used-the-difference', n(d), `This is the difference. The zeroth term is one step before ${f}.`], Math.abs(2 * d) > 40 ? null : ['went-back-twice', n(f - 2 * d), `This goes back two steps. Go back only one step from ${f}.`]]),
          why: `The sequence goes ${d > 0 ? 'up' : 'down'} by ${Math.abs(d)}, so go back one step: ${f} ${sg(-d)} = ${n(z)}.` };
      },
      'match-the-sequence': (r) => {
        const down = r.chance(0.35), d = (down ? -1 : 1) * r.int(2, 8), c = down ? r.int(-4 * d + 1, 40) : r.nz(-6, 9); if (c === d) return null;
        return { q: `Which sequence has the nth term ${lin(d, c)}?`, a: `${list(seq(d, c))}, ...`,
          x: two(r, [['started-at-zero', `${list(seq(d, c - d))}, ...`, `This starts with n = 0. The first term uses n = 1: ${n(d)} × 1 ${sg(c)} = ${n(d + c)}.`.replace(/^(.*): −(\d+) × 1 \+ (\d+) = /, '$1: $3 − $2 = ')], down ? ['went-up', `${list(seq(-d, c))}, ...`, `This goes up. The ${n(d)}n means the terms go down by ${-d} each time.`] : ['numbers-swapped', `${list(Array.from({ length: 4 }, (_, i) => d + c + i * c))}, ...`, `This changes by ${n(c)} each time. The number in front of n is the difference, ${d}.`], ['one-step-late', `${list(seq(d, c + d))}, ...`, `This starts with n = 2. The first term uses n = 1.`]]),
          why: `When n = 1, the term is ${n(d + c)}. Then the terms go ${down ? 'down' : 'up'} by ${Math.abs(d)} each time.` };
      },
      'from-one-term': (r) => {
        const d = r.int(2, 9), p = r.int(2, 5), c = r.nz(-8, 12), V = p * d + c;
        return { q: `A sequence goes up by ${d} each time. The ${ord(p)} term is ${n(V)}.\nWhat is the nth term?`, a: lin(d, c),
          x: two(r, [['used-the-term-given', lin(d, V), `When n = ${p}, this gives ${n(d * p + V)}, not ${n(V)}. Go back to the zeroth term.`], V - d === c || V === d ? null : ['went-back-one-step', lin(d, V - d), `This goes back one step only. Go back ${p} steps from the ${ord(p)} term.`], ['one-step-too-many', lin(d, c - d), `This goes back ${p + 1} steps. The zeroth term is ${p} steps before the ${ord(p)} term.`]]),
          why: `The zeroth term is ${p} steps back: ${n(V)} − ${p} × ${d} = ${n(c)}.` };
      },
    },
    spot: {
      'used-the-first-term': (r) => {
        const d = r.int(2, 9), c = r.nz(-6, 9), f = d + c; if (f === 0) return null;
        return { q: `Find the nth term of ${list(seq(d, c))}, ...`, lines: [`The difference is ${d}, so it starts ${d}n`, [`The zeroth term is ${n(f)}`], `The nth term is ${lin(d, f)}`], got: lin(d, f), a: lin(d, c),
          why: `${n(f)} is the first term. The zeroth term is one step before it.`, fix: [`The zeroth term is ${n(f)} − ${d} = ${n(c)}`, `The nth term is ${lin(d, c)}`] };
      },
      'numbers-swapped': (r) => {
        const d = r.int(3, 9), c = r.int(2, 9); if (c === d) return null;
        return { q: `Find the nth term of ${list(seq(d, c))}, ...`, lines: [`The difference is ${d}`, `The zeroth term is ${d + c} − ${d} = ${c}`, [`The nth term is ${c} × n + ${d}`], `Answer: ${lin(c, d)}`], got: lin(c, d), a: lin(d, c),
          why: 'The difference goes in front of n. The zeroth term is added at the end.', fix: [`The nth term is ${d} × n + ${c}`, `Answer: ${lin(d, c)}`] };
      },
      'lost-the-direction': (r) => {
        const d = r.int(2, 9), c = 4 * d + r.int(1, 15), f = c - d;
        return { q: `Find the nth term of ${list(seq(-d, c))}, ...`, lines: [[`The difference is ${d}, so it starts ${d}n`], `One step before ${f} is ${f} + ${d} = ${c}`, `The nth term is ${lin(d, c)}`], got: lin(d, c), a: lin(-d, c),
          why: `The terms go down, so the difference is −${d} and it starts −${d}n.`, fix: [`The difference is −${d}, so it starts −${d}n`, `The nth term is ${lin(-d, c)}`] };
      },
      'went-the-wrong-way': (r) => {
        const d = r.int(2, 8), c = 4 * d + r.int(1, 20), f = c - d;
        return { q: `Find the nth term of ${list(seq(-d, c))}, ...`, lines: [`The difference is −${d}`, [`The zeroth term is ${f} − ${d} = ${f - d}`], `The nth term is ${lin(-d, f - d)}`], got: lin(-d, f - d), a: lin(-d, c),
          why: `The terms go down by ${d}, so the term before ${f} is bigger than ${f}.`, fix: [`The zeroth term is ${f} + ${d} = ${c}`, `The nth term is ${lin(-d, c)}`] };
      },
      'position-plus-difference': (r) => {
        const d = r.int(2, 12), k = r.pick([4, 5]);
        return { q: `Find the nth term of ${list(seq(d, 1, k))}, ...`, lines: [`The terms go up by ${d} each time`, [`So each term is its position plus ${d}`], maybe(r, `When n = 1, 1 + ${d} = ${1 + d}`), `The nth term is n + ${d}`], got: `n + ${d}`, a: `${d}n + 1`,
          why: `When n = 2, this gives ${2 + d}, but the second term is ${2 * d + 1}.`, fix: [`The terms go up by ${d}, so it starts ${d}n`, `The zeroth term is ${d + 1} − ${d} = 1`, `The nth term is ${d}n + 1`] };
      },
    },
  });

  /* ---------- 7.18.04 Using the nth term ---------- */
  const FAR = [20, 30, 40, 50, 100];
  play('7.18.04', {
    quick: {
      'far-along': (r) => {
        const d = r.int(2, 9), c = r.nz(-9, 12), N = r.pick(FAR), V = d * N + c;
        return { q: `The nth term of a sequence is ${lin(d, c)}.\nWhat is the ${ord(N)} term?`, a: String(V),
          x: two(r, [['added-not-multiplied', String(d + N + c), `${d}n means ${d} × n. This adds ${d} and ${N}.`], ['did-the-end-first', String(d * (N + c)), `This works out ${N} ${sg(c)} first. Multiply by ${d} before you ${c > 0 ? 'add' : 'subtract'}.`], ['forgot-the-end', String(d * N), `${d} × ${N} = ${d * N}. Now ${c > 0 ? 'add' : 'subtract'} ${Math.abs(c)}.`], c < 0 ? ['wrong-sign', String(d * N - c), `The rule says subtract ${-c}. This adds it.`] : null]),
          why: `Put n = ${N}: ${d} × ${N} ${sg(c)} = ${d * N} ${sg(c)} = ${V}.` };
      },
      'going-down': (r) => {
        const d = r.int(2, 6), c = r.int(10, 90), N = r.pick([10, 15, 20, 30, 50]), V = c - d * N; if (V === 0) return null;
        return { q: `The nth term of a sequence is ${c} − ${d}n.\nWhat is the ${ord(N)} term?`, a: n(V),
          x: two(r, [['subtracted-first', String((c - d) * N), `This works out ${c} − ${d} first. Multiply before you subtract.`], ['added-instead', String(c + d * N), `The rule says ${c} **minus** ${d}n. This adds ${d * N}.`], ['subtracted-backwards', n(-V), `This is ${d * N} − ${c}. Work out ${c} − ${d * N}.`], ['forgot-the-start', n(-d * N), `This is only −${d} × ${N}. Start from ${c}.`]]),
          why: `Put n = ${N}: ${c} − ${d} × ${N} = ${c} − ${d * N} = ${n(V)}.` };
      },
      'from-the-terms': (r) => {
        const d = r.int(3, 9), c = r.int(1, 9), N = r.pick(FAR); if (c === d) return null;
        return { q: `What is the ${ord(N)} term of this sequence?\n${list(seq(d, c))}, ...`, a: String(d * N + c),
          x: two(r, [['one-step-too-many', String(d * N + d + c), `This is ${d} × ${N} + ${d + c}. Add the zeroth term, ${c}, not the first term.`], ['forgot-the-end', String(d * N), `The nth term is ${lin(d, c)}, so add ${c} as well.`], ['numbers-swapped', String(c * N + d), `This uses ${lin(c, d)}. The difference, ${d}, goes in front of n.`]]),
          why: `The nth term is ${lin(d, c)}, and ${d} × ${N} + ${c} = ${d * N + c}.` };
      },
      'find-the-missing-number': (r) => {
        const d = r.int(3, 9), c = r.nz(-12, 15), X = 10 * d + c; if (X === 0) return null;
        return { q: `The nth term of a sequence is ${d}n + c.\nThe 10th term is ${X}. What is c?`, a: n(c),
          x: two(r, [['used-n-equals-1', n(X - d), `This is ${X} − ${d}. For the 10th term, ${d}n is ${d} × 10.`], ['subtracted-backwards', n(-c), `This is ${10 * d} − ${X}. Work out ${X} − ${10 * d}.`], ['subtracted-the-position', n(X - 10), `This is ${X} − 10. Put n = 10 into ${d}n first.`]]),
          why: `${d} × 10 + c = ${X}, so c = ${X} − ${10 * d} = ${n(c)}.` };
      },
      'how-much-bigger': (r) => {
        const d = r.int(3, 9), c = r.int(1, 12), p = r.int(5, 20), s = r.int(4, 12);
        return { q: `The nth term of a sequence is ${lin(d, c)}.\nHow much bigger is the ${ord(p + s)} term than the ${ord(p)} term?`, a: String(d * s),
          x: two(r, [['added-the-end', String(d * s + c), `Both terms have + ${c}, so it cancels out when you subtract.`], ['positions-only', String(s), `This is ${p + s} − ${p}. The terms go up by ${d} for each step.`], ['one-step-too-many', String(d * (s + 1)), `This counts ${s + 1} steps. From ${p} to ${p + s} is ${s} steps.`], ['one-step-too-few', String(d * (s - 1)), `This counts ${s - 1} steps. From ${p} to ${p + s} is ${s} steps.`]]),
          why: `There are ${s} steps of ${d}, and ${s} × ${d} = ${d * s}.` };
      },
    },
    spot: {
      'added-first': (r) => {
        const d = r.int(2, 9), c = r.int(1, 9), N = r.pick([20, 30, 50, 100]);
        return { q: `The nth term of a sequence is ${lin(d, c)}. Find the ${ord(N)} term.`, lines: [`${ord(N)} term = ${d} × ${N} + ${c}`, [`${d} × ${N} + ${c} = ${d} × ${N + c}`], `Answer: ${d * (N + c)}`], got: String(d * (N + c)), a: String(d * N + c),
          why: `Multiply before you add. There are no brackets around ${N} + ${c}.`, fix: [`${d} × ${N} + ${c} = ${d * N} + ${c}`, `Answer: ${d * N + c}`] };
      },
      'subtracted-first': (r) => {
        const d = r.int(2, 6), c = r.int(30, 90), N = r.pick([10, 20, 30]);
        return { q: `The nth term of a sequence is ${c} − ${d}n. Find the ${ord(N)} term.`, lines: [maybe(r, `Put n = ${N} into ${c} − ${d}n`), `${ord(N)} term = ${c} − ${d} × ${N}`, [`${c} − ${d} × ${N} = ${c - d} × ${N}`], `Answer: ${(c - d) * N}`], got: String((c - d) * N), a: n(c - d * N),
          why: 'Multiply before you subtract.', fix: [`${c} − ${d} × ${N} = ${c} − ${d * N}`, `Answer: ${n(c - d * N)}`] };
      },
      'one-step-too-many': (r) => {
        const d = r.int(2, 9), f = r.int(2, 12), N = r.pick([20, 30, 40, 50]);
        return { q: `The first term of a sequence is ${f}. The rule is add ${d}. Find the ${ord(N)} term.`, lines: [[`From the 1st to the ${ord(N)} term is ${N} steps`], `${N} × ${d} = ${N * d}`, `${f} + ${N * d} = ${f + N * d}`], got: String(f + N * d), a: String(f + (N - 1) * d),
          why: `You are already on the 1st term, so there are only ${N - 1} steps.`, fix: [`From the 1st to the ${ord(N)} term is ${N - 1} steps`, `${N - 1} × ${d} = ${(N - 1) * d}`, `${f} + ${(N - 1) * d} = ${f + (N - 1) * d}`] };
      },
      'digits-joined': (r) => {
        const d = r.int(2, 9), c = r.int(1, 9), N = r.pick([10, 12, 15, 20, 30]), J = Number(`${d}${N}`);
        return { q: `The nth term of a sequence is ${lin(d, c)}. Find the ${ord(N)} term.`, lines: [maybe(r, `Put n = ${N}`), [`When n = ${N}, ${d}n = ${J}`], `${J} + ${c} = ${J + c}`], got: String(J + c), a: String(d * N + c),
          why: `${d}n means ${d} × n. It does not mean writing ${N} after ${d}.`, fix: [`When n = ${N}, ${d}n = ${d} × ${N} = ${d * N}`, `${d * N} + ${c} = ${d * N + c}`] };
      },
      'first-term-as-zeroth': (r) => {
        const d = r.int(3, 9), c = r.int(1, 9), N = r.pick(FAR), f = d + c;
        return { q: `Find the ${ord(N)} term of ${list(seq(d, c))}, ...`, lines: [`The difference is ${d}`, [`The nth term is ${lin(d, f)}`], `${ord(N)} term = ${d} × ${N} + ${f}`, `Answer: ${d * N + f}`], got: String(d * N + f), a: String(d * N + c),
          why: `When n = 1, this gives ${d + f}, but the first term is ${f}.`, fix: [`The zeroth term is ${f} − ${d} = ${c}, so the nth term is ${lin(d, c)}`, `${ord(N)} term = ${d} × ${N} + ${c}`, `Answer: ${d * N + c}`] };
      },
    },
  });

  /* ---------- 7.18.05 Is a number in a sequence? ---------- */
  /** one neighbour of the right answer (just before or just after) and one other mistake, so that the right answer is not always the middle one */
  const near = (r, [before, after], others) => { const o = others.filter(Boolean); return o.length ? [r.pick([before, after]), r.pick(o)] : [before, after]; };
  const the = (k) => `the ${ord(k)} term`;
  play('7.18.05', {
    quick: {
      'which-term': (r) => {
        const d = r.int(2, 8), c = r.nz(-9, 12), k = r.int(8, 40), V = d * k + c, un = (V + c) / d, fo = V / d;
        return { q: `The nth term of a sequence is ${lin(d, c)}.\nWhich term is ${V}?`, a: the(k),
          x: near(r, [['one-too-few', the(k - 1), `The ${ord(k - 1)} term is ${d} × ${k - 1} ${sg(c)} = ${V - d}.`], ['added-one', the(k + 1), `The ${ord(k + 1)} term is ${d} × ${k + 1} ${sg(c)} = ${V + d}.`]], [whole(un) && un > 0 ? ['wrong-inverse', the(un), `To undo ${sg(c)}, ${c > 0 ? 'subtract' : 'add'} ${Math.abs(c)}: ${V} ${sg(-c)} = ${d * k}.`] : null, whole(fo) ? ['ignored-the-end', the(fo), `This is ${V} ÷ ${d}. First ${c > 0 ? 'subtract' : 'add'} ${Math.abs(c)}.`] : null, ['stopped-early', the(d * k), `${d}n = ${d * k}, so divide by ${d} to find n.`]]),
          why: `${d}n ${sg(c)} = ${V}, so ${d}n = ${d * k} and n = ${k}.` };
      },
      'yes-or-no-and-why': (r) => {
        const d = r.int(3, 8), c = r.int(1, 9), k = r.int(10, 30), yes = r.chance(0.45), V = d * k + c + (yes ? 0 : r.int(1, d - 1)); if (c % d === 0 || V % d === 0) return null; const low = Math.floor((V - c) / d);
        const mult = ['tested-the-wrong-thing', `No, because ${V} is not a multiple of ${d}`, `The terms are ${c} more than multiples of ${d}. So test ${V} − ${c} = ${V - c}.`];
        return { q: `The nth term of a sequence is ${lin(d, c)}.\nIs ${V} in the sequence?`, a: yes ? `Yes, because ${V - c} is a multiple of ${d}` : `No, because ${V - c} is not a multiple of ${d}`,
          x: [mult, yes ? ['wrong-division', `No, because ${V - c} is not a multiple of ${d}`, `${V - c} ÷ ${d} = ${k}, a whole number. So it is a multiple of ${d}.`] : ['rounded-the-position', `Yes, because ${V - c} is a multiple of ${d}`, `${V - c} ÷ ${d} is not a whole number. ${d} × ${low} = ${d * low} and ${d} × ${low + 1} = ${d * (low + 1)}.`]],
          why: yes ? `${d}n + ${c} = ${V} gives ${d}n = ${V - c}, so n = ${k}, a whole number.` : `${d}n + ${c} = ${V} gives ${d}n = ${V - c}, and n would not be a whole number.` };
      },
      'which-number-is-in-it': (r) => {
        const d = r.int(4, 9), c = r.int(1, d - 1), k = r.int(6, 20), i = r.int(6, 20), j = r.int(6, 20), V = d * k + c, A = d * i, B = d * j - c; if (2 * c === d || new Set([V, A, B]).size < 3) return null; const say = (z) => `${z} − ${c} = ${z - c}, and ${z - c} ÷ ${d} is not a whole number.`;
        return { q: `Which number is in the sequence with nth term ${lin(d, c)}?`, a: String(V),
          x: [['chose-a-multiple', String(A), `This is a multiple of ${d}. ${say(A)}`], ['wrong-side', String(B), `This is ${c} **less** than a multiple of ${d}. ${say(B)}`]], why: `${V} − ${c} = ${d * k} and ${d * k} ÷ ${d} = ${k}. So it is the ${ord(k)} term.` };
      },
      'first-past-a-number': (r) => {
        const d = r.int(3, 9), c = r.nz(-8, 9), L = r.pick([50, 60, 80, 100, 150, 200]), k = Math.floor((L - c) / d) + 1, V = d * k + c; if (V - d === L) return null;
        return { q: `The nth term of a sequence is ${lin(d, c)}.\nWhat is the first term greater than ${L}?`, a: String(V),
          x: two(r, [['last-one-before', String(V - d), `${V - d} is less than ${L}. Take the next term.`], ['one-too-far', String(V + d), `${V + d} is greater than ${L}, but it is not the first one. Check the ${ord(k)} term.`], ['added-to-the-number', String(L + d), `This is ${L} + ${d}. But ${L} is not a term of the sequence.`]]),
          why: `The ${ord(k - 1)} term is ${V - d} and the ${ord(k)} term is ${V}.` };
      },
      'terms-either-side': (r) => {
        const d = r.int(3, 7), c = r.int(d, 12), k = r.int(9, 30), V = d * k + c + r.int(1, d - 1), P = (z) => `the ${ord(z)} and ${ord(z + 1)} terms`, nc = Math.floor(V / d), na = Math.floor((V + c) / d);
        return { q: `The nth term of a sequence is ${lin(d, c)}.\nWhich two terms is ${V} between?`, a: P(k),
          x: near(r, [['one-too-few', P(k - 1), `The ${ord(k)} term is ${d * k + c}, which is still less than ${V}.`], ['one-too-many', P(k + 1), `The ${ord(k + 1)} term is ${d * (k + 1) + c}, which is already more than ${V}.`]], [nc > k + 1 ? ['ignored-the-end', P(nc), `This uses ${V} ÷ ${d}. Subtract ${c} first.`] : null, na > k + 1 && na !== nc ? ['wrong-inverse', P(na), `This uses ${V} + ${c}. To undo + ${c}, subtract ${c}.`] : null]),
          why: `The ${ord(k)} term is ${d * k + c} and the ${ord(k + 1)} term is ${d * (k + 1) + c}.` };
      },
      'going-down': (r) => {
        const d = r.int(2, 7), k = r.int(5, 15), c = d * k + r.int(3, 30), V = c - d * k, su = (c + V) / d;
        return { q: `The nth term of a sequence is ${c} − ${d}n.\nWhich term is ${V}?`, a: the(k),
          x: near(r, [['one-too-few', the(k - 1), `The ${ord(k - 1)} term is ${c} − ${d * (k - 1)} = ${V + d}.`], ['one-too-many', the(k + 1), `The ${ord(k + 1)} term is ${c} − ${d * (k + 1)} = ${n(V - d)}.`]], [['stopped-early', the(d * k), `${d}n = ${d * k}, so divide by ${d} to find n.`], whole(su) ? ['added-instead', the(su), `This is (${c} + ${V}) ÷ ${d}. Work out ${c} − ${V} first.`] : null]),
          why: `${c} − ${d}n = ${V}, so ${d}n = ${c} − ${V} = ${d * k} and n = ${k}.` };
      },
    },
    spot: {
      'wrong-inverse': (r) => {
        const d = r.int(2, 6), t = r.int(1, d === 2 ? 9 : 9), k = r.int(10, 40), V = d * k + t, W = (V + t) / d; if (!whole(W)) return null;
        return { q: `The nth term of a sequence is ${lin(d, t)}. Which term is ${V}?`, lines: [`${lin(d, t)} = ${V}`, [`${d}n = ${V} + ${t}`], `${d}n = ${V + t}`, `n = ${W}, so ${V} is ${the(W)}`], got: the(W), a: the(k),
          why: `To undo + ${t}, subtract ${t} from both sides.`, fix: [`${d}n = ${V} − ${t} = ${V - t}`, `n = ${k}, so ${V} is ${the(k)}`] };
      },
      'rounded-the-position': (r) => {
        const d = r.int(3, 8), c = r.int(1, 9), k = r.int(8, 30), o = r.int(1, d - 1), V = d * k + c + o, R = o * 2 >= d ? k + 1 : k;
        return { q: `The nth term of a sequence is ${lin(d, c)}. Is ${V} in the sequence?`, lines: [`${lin(d, c)} = ${V}`, `${d}n = ${V - c}`, `n = ${F.mixed(V - c, d)}`, [`n rounds to ${R}, so ${V} is in the sequence`], `Answer: yes, ${the(R)}`], got: `yes, ${the(R)}`, a: 'no',
          why: `n must be exactly a whole number. ${cap(the(R))} is ${d * R + c}, not ${V}.`, fix: ['n is not a whole number', `Answer: no, ${V} is not in the sequence`] };
      },
      'tested-the-wrong-thing': (r) => {
        const d = r.int(3, 9), c = r.int(1, 9), k = r.int(9, 30), V = d * k + c; if (c % d === 0) return null;
        return { q: `The nth term of a sequence is ${lin(d, c)}. Is ${V} in the sequence?`, lines: [[`Every term is a multiple of ${d}`], `${V} is not a multiple of ${d}`, 'Answer: no'], got: 'no', a: `yes, ${the(k)}`,
          why: `The first term is ${d + c}, which is not a multiple of ${d}. Each term is ${c} more than a multiple of ${d}.`, fix: [`${V} − ${c} = ${d * k}, and ${d * k} ÷ ${d} = ${k}`, `Answer: yes, ${the(k)}`] };
      },
      'number-used-as-n': (r) => {
        const d = r.int(2, 7), c = r.int(1, 9), k = r.int(6, 20), V = d * k + c;
        return { q: `The nth term of a sequence is ${lin(d, c)}. Which term is ${V}?`, lines: [maybe(r, `The rule is multiply by ${d}, then add ${c}`), [`n = ${V}`], `${d} × ${V} + ${c} = ${d * V + c}`, `So it is ${the(d * V + c)}`], got: the(d * V + c), a: the(k),
          why: `${V} is the term, not its position. The nth term equals ${V}.`, fix: [`${lin(d, c)} = ${V}`, `${d}n = ${d * k}, so n = ${k}`, `So it is ${the(k)}`] };
      },
      'position-below-zero': (r) => {
        const d = r.int(3, 9), k = -r.int(1, 3), c = r.int(d * -k + 1, d * -k + 12), V = d * k + c;
        return { q: `The nth term of a sequence is ${lin(d, c)}. Is ${V} in the sequence?`, lines: [`${lin(d, c)} = ${V}`, `${d}n = ${V} − ${c} = ${n(d * k)}`, `n = ${n(k)}`, [`${n(k)} can be the position of a term`], 'Answer: yes'], got: 'yes', a: 'no',
          why: `A position must be 1 or more. The first term is ${d + c} and the terms go up from there.`, fix: [`n must be 1, 2, 3, ..., so it cannot be ${n(k)}`, 'Answer: no'] };
      },
    },
  });
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  /* ---------- 7.18.06 Generating terms from the nth term ---------- */
  const quad = (a, c) => ex([[a, 'n^2'], [c, '']]);
  const qs = (a, c, k = 3, from = 1) => Array.from({ length: k }, (_, i) => a * (i + from) ** 2 + c);
  play('7.18.06', {
    quick: {
      'first-three-terms': (r) => {
        const d = r.int(2, 9), c = r.nz(-9, 9); if (c === d) return null;
        return { q: `The nth term is ${lin(d, c)}.\nWhat are the first three terms?`, a: list(seq(d, c, 3)),
          x: two(r, [['started-at-zero', list(seq(d, c - d, 3)), `This starts with n = 0. The first term uses n = 1.`], ['numbers-swapped', list([0, 1, 2].map((i) => d + c + i * c)), `This changes by ${n(c)} each time. The terms go up by the number in front of n, ${d}.`], ['forgot-the-end', list(seq(d, 0, 3)), `These are the multiples of ${d}. ${c > 0 ? 'Add' : 'Subtract'} ${Math.abs(c)} as well.`], ['one-step-late', list(seq(d, c + d, 3)), `This starts with n = 2. The first term uses n = 1.`]]),
          why: `n = 1 gives ${d} ${sg(c)} = ${n(d + c)}. Then add ${d} each time.` };
      },
      'going-down': (r) => {
        const d = r.int(2, 9), c = r.int(8, 40); if (c <= 2 * d) return null;
        return { q: `The nth term is ${lin(-d, c)}.\nWhat are the first three terms?`, a: list(seq(-d, c, 3)),
          x: two(r, [['started-at-zero', list(seq(-d, c + d, 3)), `This starts with n = 0. The first term uses n = 1: ${c} − ${d} = ${c - d}.`], ['went-up', list(seq(d, c, 3)), `This adds ${d}n. The rule says subtract ${d}n.`], ['went-up-after-the-first', list([c - d, c, c + d]), `The first term is right. Then subtract ${d} more each time.`]]),
          why: `n = 1 gives ${c} − ${d} = ${c - d}. Then subtract ${d} each time.` };
      },
      'terms-with-a-square': (r) => {
        const a = r.int(1, 4), c = r.nz(-8, 8);
        return { q: `The nth term is ${quad(a, c)}.\nWhat are the first three terms?`, a: list(qs(a, c)),
          x: two(r, [a > 1 ? ['squared-the-number-too', list(qs(a * a, c)), `This is (${a}n)^2. Square n first, then multiply by ${a}.`] : null, ['doubled-not-squared', list(seq(2 * a, c, 3)), `This uses n × 2. But n^2 means n × n: 1, 4, 9.`], ['started-at-zero', list(qs(a, c, 3, 0)), `This starts with n = 0. The first term uses n = 1.`]]),
          why: `n^2 is 1, 4, 9.${a > 1 ? ` So ${a}n^2 is ${list([a, 4 * a, 9 * a])}.` : ''} Then ${c > 0 ? 'add' : 'subtract'} ${Math.abs(c)}.` };
      },
      'one-square-term': (r) => {
        const a = r.int(2, 5), c = r.nz(-9, 9), p = r.int(3, 6), V = a * p * p + c;
        return { q: `The nth term is ${quad(a, c)}.\nWhat is the ${ord(p)} term?`, a: String(V),
          x: two(r, [['squared-the-number-too', String((a * p) ** 2 + c), `This is (${a} × ${p})^2 ${sg(c)}. Square ${p} first, then multiply by ${a}.`], ['doubled-not-squared', String(2 * a * p + c), `This uses ${p} × 2. But ${p}^2 = ${p} × ${p} = ${p * p}.`], ['forgot-the-end', String(a * p * p), `${a} × ${p * p} = ${a * p * p}. Now ${c > 0 ? 'add' : 'subtract'} ${Math.abs(c)}.`]]),
          why: `${a} × ${p}^2 ${sg(c)} = ${a} × ${p * p} ${sg(c)} = ${V}.` };
      },
      'find-k': (r) => {
        const p = r.int(3, 7), k = r.nz(-9, 12), V = p * p + k;
        return { q: `The nth term is n^2 + k.\nThe ${ord(p)} term is ${V}. What is k?`, a: n(k),
          x: two(r, [['doubled-not-squared', n(V - 2 * p), `This is ${V} − ${2 * p}. But ${p}^2 = ${p} × ${p} = ${p * p}.`], ['subtracted-backwards', n(-k), `This is ${p * p} − ${V}. Work out ${V} − ${p * p}.`], ['did-not-square', n(V - p), `This is ${V} − ${p}. Square ${p} first.`]]),
          why: `${p}^2 + k = ${V}, so k = ${V} − ${p * p} = ${n(k)}.` };
      },
      'which-term-is-it': (r) => {
        const p = r.int(4, 12), c = r.nz(-12, 12), V = p * p + c, S = p * p;
        return { q: `The nth term is ${quad(1, c)}.\nWhich term is ${V}?`, a: the(p),
          x: near(r, [['one-too-few', the(p - 1), `The ${ord(p - 1)} term is ${(p - 1) ** 2} ${sg(c)} = ${n((p - 1) ** 2 + c)}.`], ['one-too-many', the(p + 1), `The ${ord(p + 1)} term is ${(p + 1) ** 2} ${sg(c)} = ${(p + 1) ** 2 + c}.`]], [['stopped-early', the(S), `n^2 = ${S}. Find the square root to get n.`], S % 2 ? null : ['halved-it', the(S / 2), `This halves ${S}. Find the number that makes ${S} when squared.`]]),
          why: `n^2 = ${V} ${sg(-c)} = ${S}, and ${p} × ${p} = ${S}. So n = ${p}.` };
      },
    },
    spot: {
      'started-at-zero': (r) => {
        const d = r.int(2, 9), c = r.nz(-9, 9);
        return { q: `The nth term is ${lin(d, c)}. Write down the first three terms.`, lines: [['The first term is when n = 0'], `${d} × 0 ${sg(c)} = ${n(c)}`, `Then add ${d} each time`, `Terms: ${list(seq(d, c - d, 3))}`], got: list(seq(d, c - d, 3)), a: list(seq(d, c, 3)),
          why: 'The position of the first term is 1, so use n = 1.', fix: ['The first term is when n = 1', `${d} × 1 ${sg(c)} = ${n(d + c)}`, `Terms: ${list(seq(d, c, 3))}`] };
      },
      'squared-the-number-too': (r) => {
        const a = r.int(2, 5), c = r.nz(-9, 9), p = r.int(2, 6), W = (a * p) ** 2;
        return { q: `The nth term is ${quad(a, c)}. Find the ${ord(p)} term.`, lines: [maybe(r, `Put n = ${p}`), [`${a}n^2 = (${a} × ${p})^2 = ${W}`], `${W} ${sg(c)} = ${W + c}`], got: String(W + c), a: String(a * p * p + c),
          why: `Only n is squared, not the ${a}. Square first, then multiply by ${a}.`, fix: [`${a}n^2 = ${a} × ${p}^2 = ${a} × ${p * p} = ${a * p * p}`, `${a * p * p} ${sg(c)} = ${a * p * p + c}`] };
      },
      'doubled-not-squared': (r) => {
        const a = r.int(2, 5), c = r.nz(-9, 9), p = r.int(3, 9);
        return { q: `The nth term is ${quad(a, c)}. Find the ${ord(p)} term.`, lines: [maybe(r, `${ord(p)} term = ${a} × ${p}^2 ${sg(c)}`), [`${p}^2 = ${2 * p}`], `${a} × ${2 * p} = ${2 * a * p}`, `${2 * a * p} ${sg(c)} = ${n(2 * a * p + c)}`], got: n(2 * a * p + c), a: String(a * p * p + c),
          why: `${p}^2 means ${p} × ${p}, not ${p} × 2.`, fix: [`${p}^2 = ${p * p}`, `${a} × ${p * p} = ${a * p * p}`, `${a * p * p} ${sg(c)} = ${a * p * p + c}`] };
      },
      'end-number-added-each-time': (r) => {
        const d = r.int(2, 9), c = r.int(2, 9), f = d + c; if (c === d) return null;
        return { q: `The nth term is ${lin(d, c)}. Write down the first three terms.`, lines: [maybe(r, 'The first term is when n = 1'), `When n = 1, the term is ${d} + ${c} = ${f}`, [`The terms go up by ${c} each time`], `Terms: ${list([f, f + c, f + 2 * c])}`], got: list([f, f + c, f + 2 * c]), a: list(seq(d, c, 3)),
          why: `When n goes up by 1, ${d}n goes up by ${d}. The + ${c} stays the same.`, fix: [`The terms go up by ${d} each time`, `Terms: ${list(seq(d, c, 3))}`] };
      },
      'went-up-after-the-first': (r) => {
        const d = r.int(2, 9), c = r.int(20, 45);
        return { q: `The nth term is ${lin(-d, c)}. Write down the first three terms.`, lines: [maybe(r, 'The first term is when n = 1'), `When n = 1, the term is ${c} − ${d} = ${c - d}`, [`The terms go up by ${d} each time`], `Terms: ${list([c - d, c, c + d])}`], got: list([c - d, c, c + d]), a: list(seq(-d, c, 3)),
          why: `When n goes up by 1, you subtract ${d} more. So the terms go down.`, fix: [`The terms go down by ${d} each time`, `Terms: ${list(seq(-d, c, 3))}`] };
      },
    },
  });

  /* ---------- 7.18.07 Sequences from patterns ---------- */
  /** each kind of pattern: every new shape adds d; c is there at the start; sides = matchsticks in one shape on its own */
  const SHAPE = {
    squares: { d: 3, c: 1, sides: 4, one: 'square', many: 'squares', unit: 'matchsticks' },
    triangles: { d: 2, c: 1, sides: 3, one: 'triangle', many: 'triangles', unit: 'matchsticks' },
    houses: { d: 4, c: 1, sides: 5, one: 'house', many: 'houses', unit: 'matchsticks' },
  };
  const drawOne = (d, P, k, x, base) => {
    const s = 5.5;
    if (P.key === 'squares') { for (let i = 0; i < k; i++) d.poly([[x + i * s, base - s], [x + (i + 1) * s, base - s], [x + (i + 1) * s, base], [x + i * s, base]], { w: 0.4 }); return k * s; }
    if (P.key === 'houses') { for (let i = 0; i < k; i++) d.poly([[x + i * s, base], [x + i * s, base - s], [x + (i + 0.5) * s, base - s * 1.75], [x + (i + 1) * s, base - s], [x + (i + 1) * s, base]], { w: 0.4 }); return k * s; }
    if (P.key === 'triangles') {
      const e = 6.5, h = e * 0.87;
      for (let i = 0; i < k; i++) { const j = Math.floor(i / 2); d.poly(i % 2 === 0 ? [[x + j * e, base], [x + (j + 1) * e, base], [x + (j + 0.5) * e, base - h]] : [[x + (j + 0.5) * e, base - h], [x + (j + 1.5) * e, base - h], [x + (j + 1) * e, base]], { w: 0.4 }); }
      return Math.ceil(k / 2) * e + (k % 2 === 0 ? e / 2 : 0);
    }
    const g = 3;
    for (let i = 0; i < P.c; i++) d.circle(x + 0.8, base - 0.8 - i * g, 0.75, { fill: INK });
    for (let q = 1; q <= k; q++) for (let i = 0; i < P.d; i++) d.circle(x + 0.8 + q * g, base - 0.8 - i * g, 0.75, { fill: INK });
    return k * g + 1.6;
  };
  const pattern = (r, dotsOnly) => {
    const key = dotsOnly ? 'dots' : r.pick(['squares', 'triangles', 'houses', 'dots', 'dots', 'dots']);
    let P = SHAPE[key]; if (key === 'dots') { const d = r.int(2, 5); P = { d, c: r.not(1, 5, [d]), one: 'column', many: 'columns', unit: 'dots' }; }
    P = { ...P, key }; const at = (k) => P.d * k + P.c, top = 2 + (key === 'dots' ? Math.max(P.d, P.c) * 3 : key === 'houses' ? 9.6 : 5.6);
    return { ...P, at, rule: lin(P.d, P.c), made: key === 'dots' ? 'These patterns are made from dots.' : `These rows of ${P.many} are made from matchsticks.`,
      diagram: { w: 68, h: top + 7, alt: `Pattern 1 has ${at(1)} ${P.unit}, pattern 2 has ${at(2)} and pattern 3 has ${at(3)}`, draw: (d) => { let x = 2; for (let k = 1; k <= 3; k++) { const w = drawOne(d, P, k, x, top); d.text(`Pattern ${k}`, x, top + 4, { size: 8, align: 'left' }); x += Math.max(w, 15) + 7; } } } };
  };

  play('7.18.07', {
    quick: {
      'next-pattern': (r) => {
        const P = pattern(r), a = P.at(4);
        return { q: `${P.made}\nHow many ${P.unit} are in pattern 4?`, diagram: P.diagram, a: String(a),
          x: spread(r, a, [['gave-pattern-three', String(P.at(3)), `This is pattern 3, the last one in the picture. Add ${P.d} more.`], P.sides ? ['made-them-separately', String(4 * P.sides), `This is 4 × ${P.sides}. But ${P.many} next to each other share a matchstick.`] : ['forgot-the-first-column', String(4 * P.d), `This is 4 × ${P.d}. There ${P.c === 1 ? 'is 1 dot' : `are ${P.c} dots`} in the first column too.`], ['doubled-pattern-two', String(2 * P.at(2)), `This doubles pattern 2. Pattern 3 has ${P.at(3)}, so add ${P.d} more.`], ['one-too-far', String(P.at(5)), `This is pattern 5. Add ${P.d} to pattern 3 only once.`]]),
          why: `The patterns have ${list([1, 2, 3].map(P.at))} ${P.unit}. Add ${P.d} each time: ${P.at(3)} + ${P.d} = ${a}.` };
      },
      'nth-term-from-the-picture': (r) => {
        const P = pattern(r);
        return { q: `${P.made}\nHow many ${P.unit} are in pattern n?`, diagram: P.diagram, a: P.rule,
          x: two(r, [['added-the-difference', `n + ${P.d}`, `This goes up by 1 each time. The patterns go up by ${P.d}, so it starts ${P.d}n.`], ['used-pattern-one', lin(P.d, P.at(1)), `When n = 1, this gives ${P.at(2)}. But pattern 1 has ${P.at(1)} ${P.unit}.`], P.c === 1 ? ['no-extra-one', lin(P.at(1), 0), `When n = 2, this gives ${2 * P.at(1)}. But pattern 2 has ${P.at(2)} ${P.unit}.`] : ['numbers-swapped', lin(P.c, P.d), `When n = 2, this gives ${2 * P.c + P.d}. But pattern 2 has ${P.at(2)} ${P.unit}.`]]),
          why: `The patterns have ${list([1, 2, 3].map(P.at))} ${P.unit}. The difference is ${P.d} and the zeroth term is ${P.at(1)} − ${P.d} = ${P.c}.` };
      },
      'what-the-number-means': (r) => {
        const P = pattern(r), dots = P.key === 'dots', big = r.chance(0.6), A = `each new ${P.one} adds ${P.d} ${P.unit}`, B = dots ? `the first column has ${P.c} dot${P.c === 1 ? '' : 's'}` : 'there is 1 matchstick at the start';
        return { q: `${P.made} Pattern n has ${P.rule} ${P.unit}.\nWhat does the **${big ? P.d : P.c}** show?`, diagram: P.diagram, a: big ? A : B,
          x: big ? [['number-of-patterns', `pattern 1 has ${P.d} ${P.unit}`, `Pattern 1 has ${P.at(1)} ${P.unit}. Look at how many are added each time.`], dots ? ['wrong-column', `the first column has ${P.d} dots`, `The first column has ${P.c} dot${P.c === 1 ? '' : 's'}. Look at the number in front of n.`] : ['shape-on-its-own', `each ${P.one} has ${P.d} sides`, `A ${P.one} has ${P.sides} sides. Look at how many matchsticks are added each time.`]]
            : [['mixed-up-the-numbers', dots ? `each new column adds ${P.c} dot${P.c === 1 ? '' : 's'}` : `each new ${P.one} adds 1 matchstick`, `Each new ${P.one} adds ${P.d} ${P.unit}. That is the number in front of n.`], ['pattern-one', `pattern 1 has ${P.c} ${P.c === 1 ? P.unit.slice(0, -1) : P.unit}`, `Pattern 1 has ${P.at(1)} ${P.unit}: ${P.d} + ${P.c}.`]],
          why: big ? `The patterns go up by ${P.d} each time, so ${P.d} is in front of n.` : `Without the ${P.d}n, only ${P.c} ${P.c === 1 ? `${P.unit.slice(0, -1)} is` : `${P.unit} are`} left.` };
      },
      'far-along': (r) => {
        const P = pattern(r), N = r.pick([10, 20, 30, 50]), t = N / 10;
        return { q: `${P.made}\nHow many ${P.unit} are in pattern ${N}?`, diagram: P.diagram, a: String(P.at(N)),
          x: two(r, [['one-step-too-many', String(P.at(N + 1)), `This adds ${N} lots of ${P.d} to pattern 1. From pattern 1 to pattern ${N} is ${N - 1} steps.`], ['forgot-the-start', String(P.d * N), `This is ${P.d} × ${N}. Add the ${P.c} at the start too.`], ['multiplied-pattern-one', String(P.at(1) * N), `This is ${N} × pattern 1. The ${P.c} at the start is only counted once.`]]),
          why: `Pattern n has ${P.rule} ${P.unit}, and ${P.d} × ${N} + ${P.c} = ${P.at(N)}.` };
      },
      'biggest-pattern': (r) => {
        const P = pattern(r), k = r.int(6, 20), o = r.int(1, P.d - 1), V = P.at(k) + o;
        return { q: `${P.made}\nYou have ${V} ${P.unit}. What is the biggest pattern you can make?`, diagram: P.diagram, a: `pattern ${k}`,
          x: two(r, [['rounded-up', `pattern ${k + 1}`, `Pattern ${k + 1} needs ${P.at(k + 1)} ${P.unit}. You have only ${V}.`], Math.floor(V / P.at(1)) !== k ? ['divided-by-pattern-one', `pattern ${Math.floor(V / P.at(1))}`, `This divides by ${P.at(1)}. Each new pattern needs only ${P.d} more ${P.unit}.`] : null, ['one-too-few', `pattern ${k - 1}`, `Pattern ${k - 1} uses ${P.at(k - 1)}. There are enough left to make one more.`]]),
          why: `Pattern ${k} uses ${P.at(k)} ${P.unit} and pattern ${k + 1} needs ${P.at(k + 1)}.` };
      },
    },
    spot: {
      'made-them-separately': (r) => {
        const key = r.pick(['squares', 'triangles', 'houses']); let P; do P = pattern(r); while (P.key !== key); const N = r.pick([5, 6, 8, 10, 12, 20]);
        return { q: `${P.made} How many matchsticks are in pattern ${N}?`, diagram: P.diagram, lines: [maybe(r, `Pattern ${N} has ${N} ${P.many}`), [`Each new ${P.one} needs ${P.sides} matchsticks`], `${N} × ${P.sides} = ${N * P.sides}`], got: String(N * P.sides), a: String(P.at(N)),
          why: `Each new ${P.one} shares a side with the one before, so it needs only ${P.d} more.`, fix: [`Each new ${P.one} needs ${P.d} matchsticks, and there is 1 at the start`, `${P.d} × ${N} + 1 = ${P.at(N)}`] };
      },
      'doubled-a-pattern': (r) => {
        const P = pattern(r), k = r.pick([5, 6, 8, 10, 15]), v = P.at(k);
        return { q: `${P.made} Pattern ${k} has ${v} ${P.unit}. How many are in pattern ${2 * k}?`, diagram: P.diagram, lines: [maybe(r, `${2 * k} is double ${k}`), [`Pattern ${2 * k} has twice as many as pattern ${k}`], `2 × ${v} = ${2 * v}`], got: String(2 * v), a: String(P.at(2 * k)),
          why: `The ${P.c} at the start ${P.c === 1 ? 'is' : 'are'} counted twice when you double.`, fix: [`Pattern n has ${P.rule} ${P.unit}`, `${P.d} × ${2 * k} + ${P.c} = ${P.at(2 * k)}`] };
      },
      'used-pattern-one': (r) => {
        const P = pattern(r), N = r.pick([10, 20, 50]);
        return { q: `${P.made} How many ${P.unit} are in pattern ${N}?`, diagram: P.diagram, lines: [`The first three patterns have ${list([1, 2, 3].map(P.at))}`, maybe(r, `Add ${P.d} each time`), [`Pattern n has ${lin(P.d, P.at(1))} ${P.unit}`], `${P.d} × ${N} + ${P.at(1)} = ${P.at(N + 1)}`], got: String(P.at(N + 1)), a: String(P.at(N)),
          why: `When n = 1, this gives ${P.at(2)}, but pattern 1 has ${P.at(1)}.`, fix: [`Pattern n has ${P.rule} ${P.unit}`, `${P.d} × ${N} + ${P.c} = ${P.at(N)}`] };
      },
      'position-not-whole': (r) => {
        const P = pattern(r), k = r.int(6, 20), o = r.int(1, P.d - 1), V = P.at(k) + o;
        return { q: `${P.made} Pattern n has ${P.rule} ${P.unit}. Is there a pattern with exactly ${V} ${P.unit}?`, diagram: P.diagram, lines: [`${P.rule} = ${V}`, `${P.d}n = ${V - P.c}`, [`${V - P.c} is a multiple of ${P.d}`], 'Answer: yes'], got: 'yes', a: 'no',
          why: `${P.d} × ${k} = ${P.d * k} and ${P.d} × ${k + 1} = ${P.d * (k + 1)}, so ${V - P.c} is not a multiple of ${P.d}.`, fix: [`${V - P.c} ÷ ${P.d} is not a whole number`, `Answer: no. Pattern ${k} has ${P.at(k)} and pattern ${k + 1} has ${P.at(k + 1)}`] };
      },
      'wrong-inverse': (r) => {
        const P = pattern(r), k = r.int(6, 25), W = P.at(k), z = (W + P.c) / P.d; if (!whole(z)) return null;
        return { q: `${P.made} Pattern n has ${P.rule} ${P.unit}. Which pattern has ${W} ${P.unit}?`, diagram: P.diagram, lines: [`${P.rule} = ${W}`, [`${P.d}n = ${W} + ${P.c}`], `${P.d}n = ${W + P.c}`, `n = ${z}, so pattern ${z}`], got: `pattern ${z}`, a: `pattern ${k}`,
          why: `To undo + ${P.c}, subtract ${P.c} from both sides.`, fix: [`${P.d}n = ${W} − ${P.c} = ${P.d * k}`, `n = ${k}, so pattern ${k}`] };
      },
    },
  });
})();
