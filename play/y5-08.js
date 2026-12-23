/* Quick test and Spot the mistake · Year 5 · Unit 5.08 Number Patterns */
(function () {
  const { play, maybe, fmt: F } = RS;
  const n = F.n, gcd = F.gcd, lcm = F.lcm;

  /* ---------- helpers ---------- */
  const L = (a) => a.join(', ');
  const and = (a) => (a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : String(a[0]));
  const asc = (a) => a.slice().sort((x, y) => x - y);
  const prod = (a) => a.join(' × ');
  const mul = (a) => a.reduce((x, y) => x * y, 1);
  const isPrime = (v) => { if (v < 2) return false; for (let p = 2; p * p <= v; p++) if (v % p === 0) return false; return true; };
  const primesIn = (lo, hi) => { const out = []; for (let v = lo; v <= hi; v++) if (isPrime(v)) out.push(v); return out; };
  const factorList = (v) => { const f = []; for (let i = 1; i <= v; i++) if (v % i === 0) f.push(i); return f; };
  const multiples = (v, k) => Array.from({ length: k }, (_, i) => v * (i + 1));
  const factors = (v) => { const out = []; for (let p = 2; v > 1; p++) while (v % p === 0) { out.push(p); v /= p; } return out; };
  const tri = (k) => (k * (k + 1)) / 2;
  const TRI = [1, 3, 6, 10, 15, 21, 28, 36, 45, 55, 66, 78, 91];
  const seqOf = (a, d, k) => Array.from({ length: k }, (_, i) => a + i * d);
  const desc = (a, d) => `Start at ${n(a)} and ${d > 0 ? 'add' : 'subtract'} ${n(Math.abs(d))} each time`;
  const NUM = { 1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five' };
  const uniq = (a) => [...new Set(a)];

  /* ---------- 5.08.01 Special number sequences ---------- */
  const digitOf = (r, even) => (even ? r.pick([2, 4, 6, 8]) : r.pick([1, 3, 5, 7, 9]));
  const KIND = { square: [4, 9, 16, 25, 49, 81, 100], cube: [8, 27, 125], triangular: [3, 6, 10, 15, 21, 28, 45, 55, 66] };
  const notKind = (v, k) => {
    if (k === 'cube') { const c = Math.floor(Math.cbrt(v) + 1e-9); return `The cube numbers near ${v} are ${c ** 3} and ${(c + 1) ** 3}.`; }
    if (k === 'square') { const s = Math.floor(Math.sqrt(v)); return `The square numbers near ${v} are ${s * s} and ${(s + 1) ** 2}.`; }
    const t = TRI.filter((x) => x < v).length; return `The triangular numbers near ${v} are ${tri(t)} and ${tri(t + 1)}.`;
  };
  const triSum = (T) => `1 + 2 + ... + ${TRI.indexOf(T) + 1}`;

  play('5.08.01', {
    quick: {
      'odd-or-even': (r) => {
        const ev = r.chance(0.5), w = ev ? 'even' : 'odd', D = (e) => digitOf(r, e);
        const a = [D(!ev), D(!ev), D(ev)], b = [D(ev), D(!ev), D(!ev)], c = [D(!ev), D(ev), D(!ev)];
        return { q: `Which of these is an **${w}** number?`, a: a.join(''),
          x: [['looked-at-first-digit', b.join(''), `The first digit is ${w}, but the last digit is ${b[2]}. Only the last digit matters.`], ['looked-at-middle-digit', c.join(''), `The middle digit is ${w}, but the last digit is ${c[2]}. Only the last digit matters.`]],
          why: `Look at the last digit. ${a.join('')} ends in ${a[2]}, so it is ${w}.` };
      },
      'next-square': (r) => {
        const s = r.int(3, 11), k = Math.min(s, r.int(3, 4)), t = Array.from({ length: k }, (_, i) => (s - k + 1 + i) ** 2);
        return { q: `These are square numbers.\n${L(t)}, ...\nWhat is the next square number?`, a: String((s + 1) ** 2),
          x: [['same-difference', String(s * s + 2 * s - 1), `This adds ${2 * s - 1} again. The jumps between square numbers get bigger.`], ['jump-grows-by-1', String(s * s + 2 * s), `This makes the jump only 1 bigger. The jumps go up by 2 each time.`]],
          why: `${s * s} = ${s} × ${s}, so the next one is ${s + 1} × ${s + 1} = ${(s + 1) ** 2}.` };
      },
      'next-triangular': (r) => {
        const k = r.int(4, 11), m = r.int(3, 4), T = tri(k), t = Array.from({ length: m }, (_, i) => tri(k - m + 1 + i));
        return { q: `These are triangular numbers.\n${L(t)}, ...\nWhat is the next triangular number?`, a: String(T + k + 1),
          x: [['same-difference', String(T + k), `This adds ${k} again. The jump gets 1 bigger each time.`], ['jump-grows-by-2', String(T + k + 2), `This makes the jump 2 bigger. In triangular numbers the jump gets 1 bigger each time.`]],
          why: `The last jump was ${k}, so the next jump is ${k + 1}. ${T} + ${k + 1} = ${T + k + 1}.` };
      },
      'square-or-cube': (r) => {
        const b = r.pick([2, 3, 5]), a = r.pick([4, 5, 6, 7, 9, 10]), c = r.pick([4, 5, 6, 7, 9, 10]); if (a === c) return null;
        if (r.chance(0.5)) return c === 9 ? null : { q: 'Which of these is a **cube** number?', a: String(b ** 3),
          x: [['multiplied-by-3', String(c * 3), `${c * 3} = ${c} × 3. A cube number is a number × itself × itself.`], ['square-and-cube-swapped', String(a * a), `${a * a} = ${a} × ${a}, so it is a square number.`]],
          why: `${b} × ${b} × ${b} = ${b ** 3}.` };
        return { q: 'Which of these is a **square** number?', a: String(a * a),
          x: [['multiplied-by-2', String(c * 2), `${c * 2} = ${c} × 2. A square number is a number × itself.`], ['square-and-cube-swapped', String(b ** 3), `${b ** 3} = ${b} × ${b} × ${b}, so it is a cube number.`]],
          why: `${a} × ${a} = ${a * a}.` };
      },
      'which-is-triangular': (r) => {
        const T = r.pick([6, 10, 15, 21, 28, 45]), m = r.pick([9, 12, 18, 24, 27, 30]), s = r.pick([4, 16, 25, 49]);
        return { q: 'Which of these is a **triangular** number?', a: String(T),
          x: [['multiple-of-3', String(m), `${m} is in the 3 times table, but that does not make it triangular.`], ['square-not-triangular', String(s), `${s} = ${Math.sqrt(s)} × ${Math.sqrt(s)}, so it is a square number.`]],
          why: `Add 1, then 2, then 3 and so on: ${L(TRI.slice(0, TRI.indexOf(T) + 1))}.` };
      },
      'what-kind-of-number': (r) => {
        const k = r.pick(['square', 'cube', 'triangular']), v = r.pick(KIND[k]), o = ['square', 'cube', 'triangular'].filter((x) => x !== k), c = Math.round(Math.cbrt(v)), s = Math.round(Math.sqrt(v));
        return { q: `What kind of number is **${v}**?`, a: `A ${k} number`,
          x: o.map((x) => [`thought-${x}`, `A ${x} number`, notKind(v, x)]),
          why: k === 'square' ? `${s} × ${s} = ${v}.` : k === 'cube' ? `${c} × ${c} × ${c} = ${v}.` : `Add 1, then 2, then 3 and so on: ${L(TRI.slice(0, TRI.indexOf(v) + 1))}.` };
      },
    },
    spot: {
      'square-as-double': (r) => {
        const s = r.int(3, 12);
        return { q: `Find the ${F.ord(s)} square number.`, lines: [maybe(r, `The ${F.ord(s)} square number is ${s}^2`), [`${s}^2 = ${s} × 2`], `Answer: ${2 * s}`], got: String(2 * s), a: String(s * s),
          why: `Squared means the number times itself. It does not mean times 2.`, fix: [`${s}^2 = ${s} × ${s}`, `Answer: ${s * s}`] };
      },
      'triangular-same-jump': (r) => {
        const k = r.int(5, 12), T = tri(k - 2), T1 = tri(k - 1);
        return { q: `Find the ${F.ord(k)} triangular number.`, lines: [`The first ${k - 2} are ${L(TRI.slice(0, k - 2))}`, `${T} + ${k - 1} = ${T1}`, [`The next jump is ${k - 1} again`], `${T1} + ${k - 1} = ${T1 + k - 1}`], got: String(T1 + k - 1), a: String(tri(k)),
          why: 'In triangular numbers the jump gets 1 bigger each time.', fix: [`The next jump is ${k}`, `${T1} + ${k} = ${tri(k)}`] };
      },
      'cube-as-times-3': (r) => {
        const [s, c] = [r.int(4, 10), r.pick([2, 4, 5, 10])];
        return { q: `Work out ${s}^2 and ${c}^3.`, lines: [`${s}^2 = ${s} × ${s} = ${s * s}`, [`${c}^3 = ${c} × 3 = ${3 * c}`], `Answers: ${s * s} and ${3 * c}`], got: `${s * s} and ${3 * c}`, a: `${s * s} and ${c ** 3}`,
          why: `Cubed means multiply three ${c}s together. It does not mean times 3.`, fix: [`${c}^3 = ${c} × ${c} × ${c} = ${c ** 3}`, `Answers: ${s * s} and ${c ** 3}`] };
      },
      'any-even-digit': (r) => {
        const t = r.pick([2, 4, 6, 8]), u = r.pick([1, 3, 5, 7, 9]), bad = 10 * t + u, e1 = 10 * r.pick([1, 3, 5, 7, 9]) + r.pick([0, 2, 4, 6, 8]), e2 = 10 * r.pick([2, 4, 6, 8]) + r.pick([0, 2, 4, 6, 8]), o = 10 * r.pick([1, 3, 5, 7, 9]) + r.pick([1, 3, 5, 7, 9]), all = [bad, e1, e2, o];
        return { q: `Which of these numbers are even?   ${L(r.shuffle(all))}`, lines: [...r.shuffle([`${e1} and ${e2} are even`, [`${bad} is even, because ${t} is even`], `${o} is odd`]), `Even numbers: ${L(asc([bad, e1, e2]))}`], got: L(asc([bad, e1, e2])), a: L(asc([e1, e2])),
          why: `Look only at the last digit. ${bad} ends in ${u}, so it is odd.`, fix: [`${bad} ends in ${u}, so it is odd`, `Even numbers: ${L(asc([e1, e2]))}`] };
      },
      'square-same-jump': (r) => {
        const s = r.int(4, 11), d = 2 * s - 1;
        return { q: `${L([(s - 2) ** 2, (s - 1) ** 2, s * s])} are square numbers. Find the next square number.`, lines: [maybe(r, `${s * s} is ${s} × ${s}`), `${s * s} − ${(s - 1) ** 2} = ${d}`, [`The next square number is ${d} more than ${s * s}`], `Answer: ${s * s + d}`], got: String(s * s + d), a: String((s + 1) ** 2),
          why: `The jumps between square numbers get bigger. The next jump is ${d + 2}, not ${d}.`, fix: [`The next square number is ${s + 1} × ${s + 1}`, `Answer: ${(s + 1) ** 2}`] };
      },
      'multiple-of-3-is-triangular': (r) => {
        const [A, B] = asc(r.shuffle([6, 10, 15, 21]).slice(0, 2)), m = r.pick([9, 12, 18, 24, 27, 30]), o = r.pick([5, 8, 11, 14, 17, 20]), sm = (T) => Array.from({ length: TRI.indexOf(T) + 1 }, (_, i) => i + 1).join(' + ');
        return { q: `Which of these are triangular numbers?   ${L(r.shuffle([A, B, m, o]))}`, lines: [...r.shuffle([`${sm(A)} = ${A}, so ${A} is triangular`, `${sm(B)} = ${B}, so ${B} is triangular`, [`${m} = 3 × ${m / 3}, so ${m} is triangular`]]), `Triangular: ${L(asc([A, B, m]))}`], got: L(asc([A, B, m])), a: L([A, B]),
          why: `Being in the 3 times table does not make a number triangular. The triangular numbers are 1, 3, 6, 10, 15, 21, 28, ...`, fix: [`${m} is not in the list 1, 3, 6, 10, 15, 21, 28, 36`, `Triangular: ${L([A, B])}`] };
      },
    },
  });

  /* ---------- 5.08.02 Spotting prime numbers ---------- */
  const THREES = [21, 27, 33, 39, 51, 57, 69, 81, 87, 93], SEVENS = [49, 77, 91], BIGP = primesIn(23, 97);
  const twoF = (v) => { const f = factors(v)[0]; return `${v} = ${f} × ${v / f}`; };
  const ds = (v) => String(v).split('').map(Number);
  const ENDS = { 1: 11, 3: 13, 7: 17, 9: 19 };

  play('5.08.02', {
    quick: {
      'which-is-prime': (r) => {
        const p = r.pick(BIGP), t = r.pick(THREES), s = r.chance(0.6) ? r.pick(SEVENS) : r.pick([25, 35, 55, 65, 85, 95]);
        return { q: 'Which of these is a prime number?', a: String(p),
          x: [['odd-so-prime', String(t), `${twoF(t)}. Its digits add up to ${ds(t)[0] + ds(t)[1]}, which is a multiple of 3.`], [s % 5 ? 'did-not-try-7' : 'did-not-try-5', String(s), `${twoF(s)}. Try dividing by ${s % 5 ? 7 : 5} as well.`]],
          why: `2, 3, 5 and 7 do not divide into ${p}, so it is prime.` };
      },
      'which-is-not-prime': (r) => {
        const c = r.pick([...THREES, ...SEVENS]), e3 = r.pick([13, 23, 43, 53, 73, 83]), e7 = r.pick([17, 37, 47, 67, 97]);
        const W = [['two-is-even', '2', '2 is even, but it has exactly two factors: 1 and 2. It is the only even prime.'], ['used-last-digit', String(e3), `${e3} ends in 3, but 3 does not divide into it. It is prime.`], ['used-last-digit', String(e7), `${e7} ends in 7, but 7 does not divide into it. It is prime.`]];
        return { q: 'Which of these is **not** a prime number?', a: String(c), x: r.shuffle(W).slice(0, 2), why: `${twoF(c)}, so it has more than two factors.` };
      },
      'small-primes': (r) => {
        const N = r.int(8, 20), P = primesIn(2, N - 1), W = [['one-is-prime', L([1, ...P]), '1 has only one factor, so it is not prime.'], ['two-is-not-prime', L(P.slice(1)), '2 is missing. It is even, but its only factors are 1 and 2.']];
        if (N > 9) W.push(['all-odd-numbers', L(asc([...P, 9])), '9 = 3 × 3, so 9 is not prime.']);
        return { q: `Which list shows all the prime numbers less than ${N}?`, a: L(P), x: r.shuffle(W).slice(0, 2), why: 'A prime number has exactly two factors: 1 and itself. 2 is prime. 1 and 9 are not.' };
      },
      'primes-between': (r) => {
        const lo = 10 * r.int(2, 8), hi = lo + 10 * r.int(1, 2); if (hi > 100) return null;
        const P = primesIn(lo, hi), C = r.shuffle([...THREES, ...SEVENS, 63, 99].filter((v) => v > lo && v < hi)), out = r.pick(P); if (P.length < 2 || !C.length) return null;
        const more = C.length > 1 && r.chance(0.4), why = (c) => `${twoF(c)}, so ${c} is not prime.`;
        return { q: `Which list shows all the prime numbers between ${lo} and ${hi}?`, a: L(P),
          x: [['odd-so-prime', L(asc([...P, C[0]])), why(C[0])], more ? ['odd-so-prime', L(asc([...P, C[1]])), why(C[1])] : ['missed-a-prime', L(P.filter((v) => v !== out)), `${out} is missing. 2, 3, 5 and 7 do not divide into it, so it is prime.`]],
          why: 'Cross out the even numbers and numbers ending in 5. Then cross out multiples of 3 and 7.' };
      },
      'answer-and-reason': (r) => {
        const pr = r.chance(0.5), N = pr ? r.pick([23, 43, 53, 73, 83, 37, 47, 67, 97]) : r.pick([51, 57, 69, 87, 93, 39, 27, 33, 63, 81, 99, 77, 91, 49]), u = N % 10;
        if (pr) return { q: `Is ${N} a prime number? Choose the best answer and reason.`, a: 'Yes: 2, 3, 5 and 7 do not divide into it',
          x: [['odd-so-prime', 'Yes: it is odd', 'The answer is right, but the reason is not. 9 and 15 are odd, and they are not prime.'], ['used-last-digit', `No: it ends in ${u}, so ${u} divides into it`, `The last digit does not tell you this. ${u} does not divide into ${N}.`]],
          why: `Test ÷ 2, ÷ 3, ÷ 5 and ÷ 7. None of them divide exactly, so ${N} is prime.` };
        return { q: `Is ${N} a prime number? Choose the best answer and reason.`, a: `No: ${twoF(N)}`,
          x: [['odd-so-prime', 'Yes: it is odd', 'Not every odd number is prime. You need to test it.'], ['used-last-digit', `No: it ends in ${u}`, `The answer is right, but the reason is not. ${ENDS[u]} also ends in ${u}, and ${ENDS[u]} is prime.`]],
          why: `${twoF(N)}, so ${N} has more than two factors.` };
      },
      'exactly-two-factors': (r) => {
        const p = r.pick([2, 3, 5, 7, 11, 13, 17, 19, 23]), s = r.pick([4, 9, 25, 49]), c = r.pick([6, 10, 14, 15, 21, 22, 33, 35]);
        const W = [['square-of-a-prime', String(s), `${s} has three factors: ${and(factorList(s))}.`], ['more-factors', String(c), `${c} has four factors: ${and(factorList(c))}.`], ['one-is-prime', '1', '1 has only one factor, which is 1.']];
        return { q: 'Which number has exactly **two** factors?', a: String(p), x: r.shuffle(W).slice(0, 2), why: `The only factors of ${p} are 1 and ${p}. This makes it a prime number.` };
      },
    },
    spot: {
      'digit-sum-ignored': (r) => {
        const N = r.pick([39, 51, 57, 69, 87, 93, 27, 33, 81]), [x, y] = ds(N);
        return { q: `Is ${N} a prime number?`, lines: [maybe(r, `${N} is odd, so 2 does not divide into it`), [`${x} + ${y} = ${x + y}, so 3 does not divide into it`], maybe(r, 'It does not end in 0 or 5, so 5 does not divide into it'), `Yes, ${N} is prime`], got: 'Yes', a: 'No',
          why: `${x + y} is a multiple of 3, so 3 does divide into ${N}.`, fix: [`${N} = 3 × ${N / 3}`, `No, ${N} is not prime`] };
      },
      'did-not-try-7': (r) => {
        const c = r.pick(SEVENS), lo = c - r.int(2, 9), hi = lo + r.int(10, 14); if (c >= hi || hi > 100 || [lo, hi].some((v) => isPrime(v))) return null;
        const S = []; for (let v = lo + 1; v < hi; v++) if (v % 2 && v % 5) S.push(v); const T = S.filter((v) => v % 3), P = T.filter((v) => v % 7); if (P.length < 1 || T.length - P.length !== 1) return null;
        return { q: `Find all the prime numbers between ${lo} and ${hi}.`, lines: [`Not even and not ending in 5: ${L(S)}`, S.length > T.length ? `Cross out multiples of 3: ${L(S.filter((v) => v % 3 === 0))}` : 'None of these are multiples of 3', ['There are no multiples of 7 left'], `Primes: ${L(T)}`], got: L(T), a: L(P),
          why: `${c} = 7 × ${c / 7}, so ${c} is a multiple of 7.`, fix: [`${c} = 7 × ${c / 7}, so cross out ${c}`, `Primes: ${L(P)}`] };
      },
      'one-is-prime': (r) => {
        const N = r.int(6, 20), P = primesIn(2, N - 1);
        return { q: `Write down all the prime numbers less than ${N}.`, lines: [['1 is prime, because only 1 divides into it'], maybe(r, '2 is the only even prime'), `Primes: ${L([1, ...P])}`], got: L([1, ...P]), a: L(P),
          why: 'A prime number has exactly two factors. 1 has only one factor, so it is not prime.', fix: ['1 has only one factor, so leave it out', `Primes: ${L(P)}`] };
      },
      'two-is-not-prime': (r) => {
        const N = r.int(6, 24), P = primesIn(2, N - 1);
        return { q: `How many prime numbers are less than ${N}?`, lines: [maybe(r, '1 is not prime'), ['2 is even, so it is not prime'], `The primes are ${L(P.slice(1))}`, `There are ${P.length - 1}`], got: String(P.length - 1), a: String(P.length),
          why: '2 has exactly two factors, 1 and 2. It is the only even prime number.', fix: [`The primes are ${L(P)}`, `There are ${P.length}`] };
      },
      'used-last-digit': (r) => {
        const N = r.pick([13, 23, 43, 53, 73, 83, 17, 37, 47, 67, 97]), u = N % 10;
        return { q: `Is ${N} a prime number?`, lines: [`${N} is odd, so 2 does not divide into it`, maybe(r, 'It does not end in 0 or 5, so 5 does not divide into it'), [`It ends in ${u}, so ${u} divides into it`], `No, ${N} is not prime`], got: 'No', a: 'Yes',
          why: `The last digit does not tell you if ${u} divides into a number. ${u} does not divide exactly into ${N}.`, fix: [`2, 3, 5 and 7 do not divide into ${N}`, `Yes, ${N} is prime`] };
      },
      'odd-so-prime': (r) => {
        const c = r.pick([9, 15, 21, 27, 33, 39, 49, 51, 57]), [p1, p2] = r.shuffle([5, 7, 11, 13, 17, 19, 23, 29, 31]).slice(0, 2), e = 2 * r.int(4, 25);
        return { q: `Which of these are prime numbers?   ${L(r.shuffle([c, p1, p2, e]))}`, lines: [...r.shuffle([[`${c} is odd, so it is prime`], `${e} is even, so it is not prime`, `${p1} and ${p2} are prime`]), `Primes: ${L(asc([c, p1, p2]))}`], got: L(asc([c, p1, p2])), a: L(asc([p1, p2])),
          why: 'Not every odd number is prime. Test it with 3, 5 and 7 as well.', fix: [`${twoF(c)}, so ${c} is not prime`, `Primes: ${L(asc([p1, p2]))}`] };
      },
    },
  });

  /* ---------- 5.08.03 Describing linear number patterns ---------- */
  play('5.08.03', {
    quick: {
      'describe-going-down': (r) => {
        const d = r.int(3, 9), a = r.int(45, 95), s = seqOf(a, -d, 5);
        return { q: `Describe this sequence.\n${L(s)}`, a: desc(a, -d),
          x: [['added-not-subtracted', desc(a, d), 'The numbers go down, so you subtract.'], ['counted-both-ends', desc(a, -d - 1), `From ${a} to ${s[1]} is ${d}. Count the jumps, not the numbers.`]],
          why: `The first number is ${a}. ${a} − ${s[1]} = ${d}, and the difference is ${d} every time, going down.` };
      },
      'describe-decimals': (r) => {
        const d = r.pick([2, 3, 4, 6, 7]), t = r.int(1, 7) * 10 + r.int(10 - d, 9), s = seqOf(t, d, 4).map((v) => v / 10); if (t % 10 === 0) return null;
        const u = Math.round((s[1] - s[0]) * 10), hi = Math.floor(s[1] + 1e-9) - Math.floor(s[0]), wrong = hi + (10 - d) / 10;
        return { q: `Describe this sequence.\n${L(s.map((v) => n(v)))}`, a: desc(s[0], u / 10),
          x: [['smaller-digit-from-bigger', desc(s[0], wrong), `This takes the smaller tenths digit from the bigger one. Count up from ${n(s[0])} to ${n(s[1])} instead.`], ['lost-the-decimal-point', desc(s[0], d), `The jump is ${d} tenths. That is ${n(d / 10)}, not ${d}.`]],
          why: `${n(s[1])} − ${n(s[0])} = ${n(d / 10)}, and the difference is ${n(d / 10)} every time.` };
      },
      'which-is-linear': (r) => {
        const down = r.chance(0.5), d = r.int(3, 9), a = down ? r.int(30, 60) : r.int(2, 12), k = r.int(2, 6), t = r.int(2, 9), T = [t, t + 1, t + 3, t + 6];
        return { q: 'Which sequence is **linear**?', a: L(seqOf(a, down ? -d : d, 4)),
          x: [['doubling', L([k, 2 * k, 4 * k, 8 * k]), `The numbers double. The differences are ${k}, ${2 * k} and ${4 * k}, not all the same.`], ['growing-difference', L(T), 'The differences are 1, 2 and 3, not all the same.']],
          why: `The difference is ${d} every time, so it is linear. A linear sequence can go up or down.` };
      },
      'add-or-double': (r) => {
        const a = r.int(2, 12);
        return { q: `Describe this sequence.\n${L(seqOf(a, a, 5))}`, a: desc(a, a),
          x: [['used-first-two-numbers', `Start at ${a} and double each time`, `${a} doubled is ${2 * a}, but ${2 * a} doubled is ${4 * a}, not ${3 * a}. Check all the way along.`], ['wrong-start', desc(0, a), `The first number in the sequence is ${a}, not 0.`]],
          why: `The first number is ${a}. The difference is ${a} every time.` };
      },
      'size-of-the-jump': (r) => {
        const j = r.int(3, 4), d = r.int(3, 12), a = r.int(2, 20), g = j * d, W = [];
        if (g % (j - 1) === 0) W.push(['counted-the-gaps', String(g / (j - 1)), `This is ${g} ÷ ${j - 1}. There are ${j - 1} missing numbers, but ${j} jumps.`]);
        if (g % (j + 1) === 0) W.push(['counted-the-numbers', String(g / (j + 1)), `This is ${g} ÷ ${j + 1}. There are ${j + 1} numbers, but ${j} jumps.`]);
        if (!W.length) return null;
        if (W.length < 2 || r.chance(0.6)) W.splice(1, 1, ['did-not-share-out', String(g), `${g} is the whole gap from ${a} to ${a + g}. Share it between the ${j} jumps.`]);
        return { q: `A linear sequence goes ${a}, ${Array(j - 1).fill('__').join(', ')}, ${a + g}.\nHow much do you add each time?`, a: String(d), x: W, why: `${a + g} − ${a} = ${g}. There are ${j} jumps, and ${g} ÷ ${j} = ${d}.` };
      },
      'which-number-is-wrong': (r) => {
        const d = r.int(3, 9), a = r.int(2, 15), down = r.chance(0.4), D = down ? -d : d, s = seqOf(down ? a + 5 * d : a, D, 6), p = r.int(2, 3), w = s.slice(); w[p] += r.pick([-2, -1, 1, 2]);
        const jump = `The difference is ${d} for the other jumps, so this one fits.`;
        return { q: `This should be a linear sequence, but one number is wrong.\n${L(w)}\nWhich number is wrong?`, a: String(w[p]),
          x: r.pick([[-1, 1], [1, 2], [-2, -1]]).map((k) => [k === 1 ? 'blamed-the-number-after' : k === -1 ? 'blamed-the-number-before' : k > 0 ? 'blamed-a-later-number' : 'blamed-an-earlier-number', String(w[p + k]), jump]),
          why: `Most of the jumps are ${d}. ${s[p - 1]} ${down ? '−' : '+'} ${d} = ${s[p]}, so ${w[p]} should be ${s[p]}.` };
      },
      'rule-to-sequence': (r) => {
        const down = r.chance(0.6), d = r.int(3, 9), a = down ? r.int(40, 80) : r.int(2, 20), D = down ? -d : d;
        return { q: `Which sequence matches this rule?\n${desc(a, D)}.`, a: L(seqOf(a, D, 4)),
          x: [['used-rule-before-first-number', L(seqOf(a + D, D, 4)), `The rule says to start at ${a}, so ${a} must be the first number.`], [down ? 'added-not-subtracted' : 'subtracted-not-added', L(seqOf(a + (down ? 0 : 0), -D, 4)), `This ${down ? 'adds' : 'subtracts'} ${d} each time. The rule says to ${down ? 'subtract' : 'add'}.`]].map((x, i) => (i && !down && a - 3 * d < 0 ? ['wrong-jump', L(seqOf(a, d + 1, 4)), `This adds ${d + 1} each time, not ${d}.`] : x)),
          why: `The first number is ${a}. Then ${down ? 'subtract' : 'add'} ${d} each time.` };
      },
    },
    spot: {
      'added-not-subtracted': (r) => {
        const d = r.int(3, 9), a = r.int(45, 95), s = seqOf(a, -d, 4);
        return { q: `Describe the sequence ${L(s)}.`, lines: [`${s[0]} − ${s[1]} = ${d}`, maybe(r, `${s[1]} − ${s[2]} = ${d} and ${s[2]} − ${s[3]} = ${d}`), [`The numbers go up by ${d} each time`], desc(a, d)], got: desc(a, d), a: desc(a, -d),
          why: 'The numbers get smaller, so the sequence goes down.', fix: [`The numbers go down by ${d} each time`, desc(a, -d)] };
      },
      'checked-first-two-only': (r) => {
        const k = r.int(2, 9), dbl = r.chance(0.5), s = dbl ? [k, 2 * k, 4 * k, 8 * k] : [k, k + 2, k + 5, k + 9], d = s[1] - s[0];
        return { q: `Is ${L(s)} a linear sequence?`, lines: [`${s[1]} − ${s[0]} = ${d}`, [`The difference is always ${d}`], maybe(r, 'Linear means the same difference each time'), 'Yes, it is linear'], got: 'Yes', a: 'No',
          why: 'Only the first two numbers were checked. Check every difference.', fix: [`The differences are ${d}, ${s[2] - s[1]} and ${s[3] - s[2]}`, 'No, it is not linear'] };
      },
      'counted-the-numbers': (r) => {
        const up = r.chance(0.5), d = up ? 4 * r.int(1, 3) : 2 * r.int(2, 6), a = r.int(2, 20), g = 3 * d, k = up ? 4 : 2, e = g / k;
        return { q: `A linear sequence goes ${a}, __, __, ${a + g}. What do you add each time?`, lines: [`${a + g} − ${a} = ${g}`, [up ? 'There are 4 numbers, so there are 4 jumps' : 'There are 2 missing numbers, so there are 2 jumps'], `${g} ÷ ${k} = ${e}`, `Add ${e} each time`], got: `Add ${e} `.trim(), a: `Add ${d}`,
          why: `Count the jumps between the numbers. From ${a} to ${a + g} there are 3 jumps.`, fix: [`There are 3 jumps, and ${g} ÷ 3 = ${d}`, `Add ${d} each time`] };
      },
      'counted-both-ends': (r) => {
        const d = r.int(3, 9), a = r.int(3, 25), s = seqOf(a, d, 4);
        return { q: `Describe the sequence ${L(s)}.`, lines: [[`From ${s[0]} to ${s[1]} is ${d + 1}`], maybe(r, 'The numbers go up'), desc(a, d + 1)], got: desc(a, d + 1), a: desc(a, d),
          why: `${s[0]} was counted as well. Count the jumps, or work out ${s[1]} − ${s[0]}.`, fix: [`${s[1]} − ${s[0]} = ${d}`, desc(a, d)] };
      },
      'used-rule-before-first-number': (r) => {
        const d = r.int(3, 9), a = r.int(2, 20), s = seqOf(a, d, 6);
        return { q: `A sequence starts at ${a} and adds ${d} each time. Write the first five numbers.`, lines: [[`The first number is ${a} + ${d} = ${s[1]}`], maybe(r, `The second number is ${s[1]} + ${d} = ${s[2]}`), `Answer: ${L(s.slice(1))}`], got: L(s.slice(1)), a: L(s.slice(0, 5)),
          why: `The sequence starts at ${a}, so ${a} is the first number.`, fix: [`The first number is ${a}`, `Answer: ${L(s.slice(0, 5))}`] };
      },
      'decimal-subtraction': (r) => {
        const d = r.pick([2, 3, 4, 6, 7]), t = r.int(1, 7) * 10 + r.int(10 - d, 9), s = seqOf(t, d, 4).map((v) => v / 10), w = 1 + (10 - d) / 10;
        return { q: `Describe the sequence ${L(s.map((v) => n(v)))}.`, lines: [maybe(r, 'The numbers go up'), [`${n(s[1])} − ${n(s[0])} = ${n(w)}`], desc(s[0], w)], got: desc(s[0], w), a: desc(s[0], d / 10),
          why: `The smaller tenths digit was taken from the bigger one. Count up from ${n(s[0])} to ${n(s[1])}.`, fix: [`${n(s[1])} − ${n(s[0])} = ${n(d / 10)}`, desc(s[0], d / 10)] };
      },
    },
  });

  /* ---------- 5.08.04 Finding the next terms ---------- */
  play('5.08.04', {
    quick: {
      'next-two-going-down': (r) => {
        const e = r.int(4, 12), a = r.int(80, 120), s = seqOf(a, -e, 6);
        return { q: `What are the next two terms?\n${L(s.slice(0, 4))}, ...`, a: `${s[4]} and ${s[5]}`,
          x: [['went-the-wrong-way', `${s[2]} and ${s[1]}`, `This adds ${e} each time. The sequence goes down, so subtract.`], ['counted-both-ends', `${s[4] - 1} and ${s[5] - 2}`, `This subtracts ${e + 1}. ${s[0]} − ${s[1]} = ${e}, so subtract ${e}.`]],
          why: `Subtract ${e} each time: ${s[3]} − ${e} = ${s[4]}, and ${s[4]} − ${e} = ${s[5]}.` };
      },
      'term-far-along': (r) => {
        const b = r.int(2, 12), d = r.int(3, 9), N = r.pick([10, 12, 15, 20, 25]), T = b + (N - 1) * d; if (b === d) return null;
        const W = [['one-jump-too-many', String(T + d), `This uses ${N} jumps. From the 1st to the ${F.ord(N)} term there are ${N - 1} jumps.`], ['forgot-the-first-term', String(T - b), `This is ${N - 1} × ${d}. Add it to the first term, ${b}.`], ['position-times-difference', String(N * d), `This is ${N} × ${d}. The sequence starts at ${b}, not at ${d}.`]];
        return { q: `A sequence begins ${L(seqOf(b, d, 4))}, ...\nWhat is the ${F.ord(N)} term?`, a: String(T), x: r.shuffle(W).slice(0, 2), why: `There are ${N - 1} jumps of ${d}. ${b} + ${N - 1} × ${d} = ${b} + ${(N - 1) * d} = ${T}.` };
      },
      'double-the-position': (r) => {
        const b = r.int(2, 12), d = r.int(3, 9), k = r.pick([4, 5, 6]), s = seqOf(b, d, k), t = s[k - 1]; if (b === d || t + k * d === 2 * t + d) return null;
        return { q: `A sequence begins ${L(s)}, ...\nThe ${F.ord(k)} term is ${t}. What is the ${F.ord(2 * k)} term?`, a: String(t + k * d),
          x: [['doubled-the-term', String(2 * t), `This doubles the ${F.ord(k)} term. Twice as far along does not mean twice as big.`], r.chance(0.5) ? ['one-jump-too-many', String(t + (k + 1) * d), `This uses ${k + 1} more jumps. From the ${F.ord(k)} to the ${F.ord(2 * k)} term there are ${k} jumps.`] : ['one-jump-too-few', String(t + (k - 1) * d), `This uses ${k - 1} more jumps. From the ${F.ord(k)} to the ${F.ord(2 * k)} term there are ${k} jumps.`]],
          why: `There are ${k} more jumps of ${d}. ${t} + ${k} × ${d} = ${t + k * d}.` };
      },
      'count-the-jumps': (r) => {
        const m = r.pick([1, 1, 2, 3, 4, 5]), N = m + r.int(6, 19), J = N - m;
        const W = [['counted-the-terms', String(J + 1), `This counts the terms, starting with the ${F.ord(m)}. Count the jumps between them.`], m > 1 && r.chance(0.6) ? ['used-the-last-position', String(N), `${N} is the position of the last term. You start at the ${F.ord(m)} term, so there are ${N} − ${m} jumps.`] : ['one-jump-too-few', String(J - 1), `This counts only the terms in between. The last jump, to the ${F.ord(N)} term, is missing.`]];
        return { q: `How many jumps are there from the ${F.ord(m)} term to the ${F.ord(N)} term of a sequence?`, a: String(J), x: W, why: `${N} − ${m} = ${J} jumps.` };
      },
      'missing-terms': (r) => {
        const d = 4 * r.int(1, 3), a = r.int(2, 30), e = (3 * d) / 4, k = d + r.pick([-1, 1]); if (e === k) return null;
        return { q: `The numbers go up by the same amount each time.\n${a}, __, __, ${a + 3 * d}\nWhat are the missing numbers?`, a: `${a + d} and ${a + 2 * d}`,
          x: [['counted-the-numbers', `${a + e} and ${a + 2 * e}`, `This shares the gap into 4. There are 4 numbers, but only 3 jumps.`], ['did-not-check-last-jump', `${a + k} and ${a + 2 * k}`, `These go up by ${k}, but the last jump to ${a + 3 * d} is then ${3 * d - 2 * k}. All 3 jumps must be equal.`]],
          why: `${a + 3 * d} − ${a} = ${3 * d}. There are 3 jumps, so each jump is ${3 * d} ÷ 3 = ${d}.` };
      },
      'is-it-in-the-sequence': (r) => {
        const e = r.int(4, 9), b = r.int(1, 12), [i, j, k] = r.shuffle([6, 7, 8, 9, 10, 11, 12]).slice(0, 3); if (b % e === 0 || (2 * b) % e === 0 || j * e <= b + 3 * e) return null;
        const y = k * e - b; if (y <= b + 3 * e) return null;
        return { q: `A sequence begins ${L(seqOf(b, e, 4))}, ...\nWhich of these numbers is in the sequence?`, a: String(b + i * e),
          x: [['used-times-table', String(j * e), `${j * e} is in the ${e} times table, but the sequence starts at ${b}. ${j * e} − ${b} = ${j * e - b}, which is not a multiple of ${e}.`], ['subtracted-the-start', String(y), `${y} − ${b} = ${y - b}, which is not a multiple of ${e}.`]],
          why: `${b + i * e} − ${b} = ${i * e}, and ${i * e} ÷ ${e} = ${i}. That is ${i} jumps exactly.` };
      },
    },
    spot: {
      'one-jump-too-many': (r) => {
        const b = r.int(2, 12), d = r.int(3, 9), N = r.pick([10, 12, 15, 20]), T = b + (N - 1) * d;
        return { q: `A sequence begins ${L(seqOf(b, d, 4))}, ... Find the ${F.ord(N)} term.`, lines: [maybe(r, `The difference is ${d}`), [`There are ${N} jumps from the 1st to the ${F.ord(N)} term`], `${N} × ${d} = ${N * d}`, `${b} + ${N * d} = ${b + N * d}`], got: String(b + N * d), a: String(T),
          why: `The first term needs no jump, so there are only ${N - 1} jumps.`, fix: [`${N - 1} × ${d} = ${(N - 1) * d}`, `${b} + ${(N - 1) * d} = ${T}`] };
      },
      'forgot-the-first-term': (r) => {
        const b = r.int(2, 12), d = r.int(3, 9), N = r.pick([11, 13, 16, 21, 26]), g = (N - 1) * d;
        return { q: `A sequence begins ${L(seqOf(b, d, 4))}, ... Find the ${F.ord(N)} term.`, lines: [maybe(r, `The difference is ${d}`), `${N} − 1 = ${N - 1} jumps`, `${N - 1} × ${d} = ${g}`, [`The ${F.ord(N)} term is ${g}`]], got: String(g), a: String(b + g),
          why: `${g} is how far you jump. You must start from the first term, ${b}.`, fix: [`${b} + ${g} = ${b + g}`, `The ${F.ord(N)} term is ${b + g}`] };
      },
      'went-the-wrong-way': (r) => {
        const e = r.int(4, 12), a = r.int(80, 120), s = seqOf(a, -e, 6);
        return { q: `Find the next two terms:   ${L(s.slice(0, 4))}, ...`, lines: [`${s[0]} − ${s[1]} = ${e}`, [`The next term is ${s[3]} + ${e} = ${s[2]}`], maybe(r, `The one after is ${s[2]} + ${e} = ${s[1]}`), `Answer: ${s[2]} and ${s[1]}`], got: `${s[2]} and ${s[1]}`, a: `${s[4]} and ${s[5]}`,
          why: `The sequence goes down, so subtract ${e} each time.`, fix: [`${s[3]} − ${e} = ${s[4]} and ${s[4]} − ${e} = ${s[5]}`, `Answer: ${s[4]} and ${s[5]}`] };
      },
      'doubled-the-term': (r) => {
        const b = r.int(2, 12), d = r.int(3, 9), k = r.pick([5, 6]), s = seqOf(b, d, k), t = s[k - 1]; if (b === d) return null;
        return { q: `A sequence begins ${L(s)}, ... Find the ${F.ord(2 * k)} term.`, lines: [`The ${F.ord(k)} term is ${t}`, maybe(r, `${2 * k} is double ${k}`), [`So the ${F.ord(2 * k)} term is double ${t}`], `Answer: ${2 * t}`], got: String(2 * t), a: String(t + k * d),
          why: `Twice as far along does not mean twice as big. There are ${k} more jumps of ${d}.`, fix: [`${k} × ${d} = ${k * d}`, `${t} + ${k * d} = ${t + k * d}`] };
      },
      'used-times-table': (r) => {
        const e = r.int(4, 9), b = r.int(1, 12), k = r.int(6, 12), X = k * e, q = Math.floor((X - b) / e); if (b % e === 0 || X <= b + 4 * e) return null;
        return { q: `A sequence begins ${L(seqOf(b, e, 4))}, ... Is ${X} in the sequence?`, lines: [maybe(r, `The difference is ${e}`), [`Every number in the sequence is a multiple of ${e}`], `${X} = ${k} × ${e}`, `Yes, ${X} is in the sequence`], got: 'Yes', a: 'No',
          why: `The sequence goes up in ${e}s, but it starts at ${b}. ${b} is not a multiple of ${e}.`, fix: [`${X} − ${b} = ${X - b}`, `${X - b} ÷ ${e} = ${q} r ${(X - b) % e}`, `No, ${X} is not in the sequence`] };
      },
    },
  });

  /* ---------- 5.08.05 Multiples, factors and factor pairs ---------- */
  const PN = [24, 30, 36, 40, 42, 48, 56, 60, 64, 72, 80, 84, 90, 96, 100];
  const small = (N) => factorList(N).filter((f) => f * f <= N);
  const pairs = (N, k) => small(N).slice(0, k).map((f) => `${f} × ${N / f}`).join(',  ');
  const TEST = {
    3: { ok: (v) => v % 3 === 0, last: 3, near: (v) => v % 3 && [6, 9].includes(v % 10), nearNote: (v) => `${v} ends in ${v % 10}, but its digits add up to ${sumD(v)}. That is not a multiple of 3.`, why: (v) => `Its digits add up to ${sumD(v)}, which is a multiple of 3.` },
    9: { ok: (v) => v % 9 === 0, last: 9, near: (v) => v % 3 === 0 && v % 9 !== 0, nearNote: (v) => `Its digits add up to ${sumD(v)}. That is a multiple of 3, but not of 9.`, why: (v) => `Its digits add up to ${sumD(v)}, which is a multiple of 9.` },
    4: { ok: (v) => v % 4 === 0, last: 4, near: (v) => v % 4 === 2, nearNote: (v) => `${v} is even, but 4 does not divide into its last two digits, ${v % 100}.`, why: (v) => `Its last two digits are ${v % 100}, and 4 divides into ${v % 100}.` },
  };
  function sumD(v) { return ds(v).reduce((a, b) => a + b, 0); }

  play('5.08.05', {
    quick: {
      'which-is-a-factor': (r) => {
        const N = r.pick(PN), f = r.pick(factorList(N).filter((x) => x > 2 && x < N / 2 + 1)), o = r.pick([4, 6, 8, 10, 12, 14, 16].filter((x) => N % x && x < N)), m = N * r.int(2, 3);
        return { q: `Which number is a **factor** of ${N}?`, a: String(f),
          x: [['multiple-not-factor', String(m), `${m} is a multiple of ${N}. A factor divides into ${N} exactly.`], ['both-even', String(o), `${N} ÷ ${o} = ${Math.floor(N / o)} r ${N % o}. Both numbers are even, but ${o} does not divide exactly.`]],
          why: `${f} × ${N / f} = ${N}, so ${f} divides into ${N} exactly.` };
      },
      'which-is-a-multiple': (r) => {
        const k = r.pick([4, 6, 7, 8, 9, 12]), m = k * r.int(4, 11), f = r.pick(factorList(k).filter((x) => x > 1 && x < k).concat(k === 7 ? [1] : [])), u = k % 10, e = 10 * r.int(1, 9) + u; if (e % k === 0 || e === k || m % 10 === u) return null;
        return { q: `Which number is a **multiple** of ${k}?`, a: String(m),
          x: [['factor-not-multiple', String(f), `${f} is a factor of ${k}. Multiples of ${k} are in the ${k} times table.`], ['used-last-digit', String(e), `${e} ends in ${u}, but it is not in the ${k} times table.`]],
          why: `${m / k} × ${k} = ${m}, so ${m} is in the ${k} times table.` };
      },
      'next-factor-pair': (r) => {
        const N = r.pick(PN), S = small(N), i = r.int(1, S.length - 2), k = S[i], j = k / 2; if (i < 1 || !S.includes(j)) return null;
        return { q: `You are finding the factor pairs of ${N} in order.\nSo far you have:  ${pairs(N, i)}\nWhat is the next pair?`, a: `${k} × ${N / k}`,
          x: [['skipped-a-pair', `${S[i + 1]} × ${N / S[i + 1]}`, `This is a factor pair, but one comes before it. Test every number in order.`], ['doubled-one-number', `${k} × ${N / j}`, `${k} × ${N / j} = ${k * (N / j)}, not ${N}. If you double one number, you must halve the other.`]],
          why: `The next number that divides into ${N} is ${k}, and ${N} ÷ ${k} = ${N / k}.` };
      },
      'how-many-factors': (r) => {
        const N = r.pick([12, 16, 18, 20, 25, 28, 30, 32, 36, 40, 45, 49, 50, 64, 81]), F2 = factorList(N), S = small(N), s = Math.sqrt(N), sq = Number.isInteger(s);
        return { q: `How many factors does ${N} have?`, a: String(F2.length),
          x: [['counted-pairs', String(S.length), `This is the number of factor **pairs**. Count each factor in the pairs.`], sq ? ['counted-square-root-twice', String(F2.length + 1), `This counts ${s} twice. In ${s} × ${s} it is the same factor.`] : ['forgot-1-and-itself', String(F2.length - 2), `1 and ${N} are factors too.`]],
          why: `The factors are ${L(F2)}. That is ${F2.length} factors.` };
      },
      'common-factors': (r) => {
        const A = r.int(12, 48), B = r.int(12, 48), fa = factorList(A), fb = factorList(B), C = fa.filter((x) => fb.includes(x)); if (A >= B || C.length < 3 || C.length > 6 || B % A === 0) return null;
        const only = r.pick([...fa.filter((x) => !fb.includes(x) && x < A).map((x) => [x, A, B]), ...fb.filter((x) => !fa.includes(x) && x < A).map((x) => [x, B, A])]); if (!only) return null;
        const W = [['forgot-1', L(C.slice(1)), '1 is a factor of every number, so it is always a common factor.'], ['factor-of-one-only', L(asc([...C, only[0]])), `${only[0]} is a factor of ${only[1]}, but not of ${only[2]}.`], ['missed-the-highest', L(C.slice(0, -1)), `${C[C.length - 1]} is missing. It divides into both numbers.`]];
        return { q: `Which list shows all the common factors of ${A} and ${B}?`, a: L(C), x: [W[1], r.pick([W[0], W[2]])], why: `These are all the numbers that divide exactly into both ${A} and ${B}.` };
      },
      'quick-tests': (r) => {
        const k = r.pick([3, 9, 4]), T = TEST[k], find = (ok) => { for (;;) { const v = r.int(112, 987); if (ok(v) && (k !== 4 || v % 100 > 9)) return v; } };
        const a = find((v) => T.ok(v) && v % 10 !== k), b = find((v) => v % 10 === k && !T.ok(v)), c = find((v) => T.near(v) && v % 10 !== k);
        return { q: `Which number is a multiple of ${k}?`, a: String(a),
          x: [['used-last-digit', String(b), `Ending in ${k} does not make a number a multiple of ${k}.`], ['near-miss-in-test', String(c), T.nearNote(c)]], why: T.why(a) };
      },
    },
    spot: {
      'stopped-too-soon': (r) => {
        const N = r.pick(PN), S = small(N), k = S.length - 1; if (S.length < 4) return null; const z = S[k];
        return { q: `How many factor pairs does ${N} have?`, lines: [pairs(N, 3), ...(k > 3 ? [S.slice(3, k).map((f) => `${f} × ${N / f}`).join(',  ')] : []), [`There are no more pairs after ${S[k - 1]} × ${N / S[k - 1]}`], `${N} has ${k} factor pairs`], got: String(k), a: String(k + 1),
          why: `One pair is missing. ${z} also divides into ${N}.`, fix: [`${z} × ${N / z} = ${N} is another pair`, `${N} has ${k + 1} factor pairs`] };
      },
      'multiples-not-factors': (r) => {
        const N = r.pick([10, 12, 14, 15, 16, 18, 20, 21, 22, 24, 25, 28, 30]), F2 = factorList(N);
        return { q: `Write down all the factors of ${N}.`, lines: [[`Factors of ${N} are in the ${N} times table`], maybe(r, `1 × ${N} = ${N}, 2 × ${N} = ${2 * N}`), `Answer: ${L(multiples(N, 3))}`], got: L(multiples(N, 3)), a: L(F2),
          why: `Those are multiples. Factors divide into ${N} exactly.`, fix: [`Factors of ${N} divide into ${N} exactly`, `Answer: ${L(F2)}`] };
      },
      'square-root-counted-twice': (r) => {
        const s = r.int(3, 12), N = s * s, S = small(N), k = S.length;
        return { q: `How many factors does ${N} have?`, lines: [S.map((f) => `${f} × ${N / f}`).join(',  '), maybe(r, `There are ${k} factor pairs`), [`${k} pairs make ${2 * k} different factors`], `${N} has ${2 * k} factors`], got: `${2 * k} factors`, a: `${2 * k - 1} factors`,
          why: `In ${s} × ${s} the two factors are the same, so ${s} counts only once.`, fix: [`The factors are ${L(factorList(N))}`, `${N} has ${2 * k - 1} factors`] };
      },
      'forgot-1': (r) => {
        const A = r.int(12, 45), B = r.int(12, 45), fa = factorList(A), fb = factorList(B), C = fa.filter((x) => fb.includes(x)); if (A === B || C.length < 3 || fa.length > 9 || fb.length > 9 || B % A === 0 || A % B === 0) return null;
        const two = [[`All the factors of ${A}: ${L(fa.slice(1))}`], `All the factors of ${B}: ${L(fb)}`];
        return { q: `Find all the common factors of ${A} and ${B}.`, lines: [...r.shuffle(two), `Common factors: ${L(C.slice(1))}`], got: L(C.slice(1)), a: L(C),
          why: `1 is missing from the factors of ${A}. 1 is a factor of every number.`, fix: [`All the factors of ${A}: ${L(fa)}`, `Common factors: ${L(C)}`] };
      },
      'used-last-digit': (r) => {
        const k = r.pick([3, 4, 9]), v = 10 * r.int(11, 98) + k; if (v % k === 0) return null;
        const fix = k === 4 ? `The last two digits are ${v % 100}, and ${v % 100} ÷ 4 = ${Math.floor((v % 100) / 4)} r ${v % 4}` : `The digits add up to ${sumD(v)}, which is not a multiple of ${k}`;
        return { q: `Is ${v} a multiple of ${k}?`, lines: [maybe(r, `Multiples of ${k} are in the ${k} times table`), [`${v} ends in ${k}, so it is a multiple of ${k}`], `Yes, ${k} divides into ${v}`], got: 'Yes', a: 'No',
          why: `The last digit alone does not tell you this. ${k === 4 ? 'For 4, look at the last two digits.' : `For ${k}, add the digits.`}`, fix: [fix, `No, ${v} is not a multiple of ${k}`] };
      },
    },
  });

  /* ---------- 5.08.06 LCM and HCF ---------- */
  const pair = (r, lo, hi) => {
    for (;;) {
      const c = r.pick([2, 3, 4, 5, 6, 6, 8, 12]), ea = r.pick([2, 3, 4, 5, 7]), eb = r.pick([2, 3, 4, 5, 7]), a = c * ea, b = c * eb;
      if (ea !== eb && gcd(ea, eb) === 1 && a >= lo && b >= lo && a <= hi && b <= hi) return a < b ? [a, b] : [b, a];
    }
  };
  const PACKS = [['buns', 'sausages'], ['cups', 'plates'], ['red beads', 'blue beads'], ['pencils', 'rubbers']];
  const BAGS = [['apples', 'pears'], ['pens', 'pencils'], ['stickers', 'badges'], ['red sweets', 'green sweets']];
  const cap = (s) => s[0].toUpperCase() + s.slice(1);

  play('5.08.06', {
    quick: {
      'find-the-lcm': (r) => {
        const [a, b] = pair(r, 6, 30), M = lcm(a, b), H = gcd(a, b); if (M > 120) return null;
        const W = [['multiplied-them', String(a * b), `${a} × ${b} = ${a * b} is in both times tables, but ${M} is smaller and works too.`], ['hcf-not-lcm', String(H), `${H} is the HCF. The LCM must be in both times tables.`]];
        if (2 * b < M) W.push(['multiple-of-one-only', String(2 * b), `${2 * b} is a multiple of ${b}, but not of ${a}.`]);
        return { q: `What is the LCM of ${a} and ${b}?`, a: String(M), x: W.length > 2 && r.chance(0.6) ? W.slice(1) : r.shuffle(W).slice(0, 2), why: `Multiples of ${b}: ${L(multiples(b, M / b))}. The first one that is also a multiple of ${a} is ${M}.` };
      },
      'find-the-hcf': (r) => {
        const [a, b] = pair(r, 12, 60), H = gcd(a, b), M = lcm(a, b), one = factorList(a).filter((f) => f > H && b % f); if (M > 200) return null;
        const o = r.pick(one), W = [['factor-of-one-only', String(o), `${o} divides into ${a}, but not into ${b}.`], ['lcm-not-hcf', String(M), `${M} is the LCM. The HCF must divide into both numbers.`]], p = factors(H)[0];
        if (p < H) W.push(['not-the-highest', String(p), `${p} divides into both, but there is a higher number that does too.`], ['not-the-highest', String(H / p), `${H / p} divides into both, but there is a higher number that does too.`]);
        const w = r.chance(0.5) ? W : r.shuffle(W); if (w[0][0] === w[1][0]) return null;
        return { q: `What is the HCF of ${a} and ${b}?`, a: String(H), x: w.slice(0, 2), why: `The common factors are ${L(factorList(H))}. The highest is ${H}.` };
      },
      'same-number-of-each': (r) => {
        const [a, b] = pair(r, 4, 15), M = lcm(a, b), H = gcd(a, b), [p, q] = r.pick(PACKS); if (M > 60) return null;
        const W = r.shuffle([['multiplied-them', String(a * b), `${a * b} works, but it is not the smallest. ${M} is in both times tables too.`], ['added-the-packs', String(a + b), `This is ${a} + ${b}. You need a number in both times tables.`], ['hcf-not-lcm', String(H), `${H} is the HCF. That is fewer than one pack, so find the LCM.`]]).slice(0, 2);
        return { q: `${cap(p)} come in packs of ${a}. ${cap(q)} come in packs of ${b}. You want the same number of each.\nWhat is the smallest number of ${p} you can buy?`, a: String(M), x: W, why: `The number must be in both times tables, so find the LCM of ${a} and ${b}. It is ${M}.` };
      },
      'identical-bags': (r) => {
        const [a, b] = pair(r, 12, 60), H = gcd(a, b), [p, q] = r.pick(BAGS), pf = factors(H); if (pf.length < 2) return null;
        const hi = r.shuffle(factorList(a).filter((f) => f > H && b % f)), o = hi[0], o2 = hi[1], lowish = H / pf[0], works = (k) => ['factor-of-one-only', String(k), `${k} bags would work for the ${a} ${p}, but ${b} ÷ ${k} is not a whole number.`];
        return { q: `There are ${a} ${p} and ${b} ${q}. They are put into identical bags with none left over.\nWhat is the greatest number of bags?`, a: String(H),
          x: [works(o), o2 && r.chance(0.5) ? works(o2) : ['not-the-highest', String(lowish), `${lowish} bags would work, but you can make more bags than this.`]],
          why: `The number of bags must divide into both numbers, so find the HCF of ${a} and ${b}. It is ${H}.` };
      },
      'one-divides-into-the-other': (r) => {
        const m = r.pick([4, 6, 8, 9, 10, 12]), k = r.int(2, 5), b = m * k, p = factors(m)[0]; if (b > 60) return null;
        if (r.chance(0.5)) return { q: `What is the LCM of ${m} and ${b}?`, a: String(b),
          x: r.shuffle([['multiplied-them', String(m * b), `${m * b} is in both times tables, but it is not the lowest.`], ['must-be-bigger-than-both', String(2 * b), `${2 * b} is in both times tables, but ${b} is too. The LCM can be one of the numbers.`], ['hcf-not-lcm', String(m), `${m} is the HCF. The LCM must be in both times tables, and ${m} is not in the ${b} times table.`]]).slice(0, 2), why: `${b} = ${k} × ${m}, so ${b} is already a multiple of both.` };
        return { q: `What is the HCF of ${m} and ${b}?`, a: String(m),
          x: r.shuffle([['must-be-smaller-than-both', String(m / p), `${m / p} divides into both, but ${m} does too. The HCF can be one of the numbers.`], ['lcm-not-hcf', String(b), `${b} does not divide into ${m}. ${b} is the LCM.`], ['multiplied-them', String(m * b), `This is ${m} × ${b}. The HCF must divide into both numbers.`]]).slice(0, 2), why: `${b} = ${k} × ${m}, so ${m} divides into both numbers.` };
      },
    },
    spot: {
      'multiplied-them': (r) => {
        const [a, b] = pair(r, 6, 24), M = lcm(a, b); if (M > 90 || a * b > 300) return null;
        return { q: `Find the LCM of ${a} and ${b}.`, lines: [maybe(r, 'The LCM is the lowest number in both times tables'), [`LCM = ${a} × ${b}`], `LCM = ${a * b}`], got: String(a * b), a: String(M),
          why: `Multiplying gives a common multiple, but not always the lowest one. ${M} is smaller.`, fix: [`Multiples of ${b}: ${L(multiples(b, M / b))}`, `${M} is also a multiple of ${a}, so LCM = ${M}`] };
      },
      'hcf-not-lcm': (r) => {
        const [a, b] = pair(r, 8, 30), H = gcd(a, b), M = lcm(a, b); if (M > 120 || factorList(a).length > 8 || factorList(b).length > 8) return null;
        return { q: `Find the LCM of ${a} and ${b}.`, lines: [maybe(r, `Factors of ${a}: ${L(factorList(a))}`), maybe(r, `Factors of ${b}: ${L(factorList(b))}`), [`The LCM is the biggest number that divides into both ${a} and ${b}`], `LCM = ${H}`], got: String(H), a: String(M),
          why: 'That is the HCF. The LCM is the lowest number in both times tables.', fix: [`Multiples of ${a}: ${L(multiples(a, M / a))}`, `Multiples of ${b}: ${L(multiples(b, M / b))}`, `LCM = ${M}`] };
      },
      'not-the-highest': (r) => {
        const [a, b] = pair(r, 12, 60), H = gcd(a, b), p = factors(H)[0]; if (p === H) return null;
        return { q: `Find the HCF of ${a} and ${b}.`, lines: [`${a} ÷ ${p} = ${a / p} and ${b} ÷ ${p} = ${b / p}`, maybe(r, `So ${p} is a common factor`), [`No number bigger than ${p} divides into both`], `HCF = ${p}`], got: String(p), a: String(H),
          why: `${p} is a common factor, but not the highest. ${H} divides into both numbers too.`, fix: [`${a} ÷ ${H} = ${a / H} and ${b} ÷ ${H} = ${b / H}`, `HCF = ${H}`] };
      },
      'missed-a-factor': (r) => {
        const [a, b] = pair(r, 12, 48), H = gcd(a, b), fa = factorList(a), fb = factorList(b), c = factorList(H), nx = c[c.length - 2]; if (nx < 2 || fa.length > 9 || fb.length > 9 || a / H < 2) return null;
        const two = r.shuffle([[`All the factors of ${a}: ${L(fa.filter((x) => x !== H))}`], `All the factors of ${b}: ${L(fb)}`]);
        return { q: `Find the HCF of ${a} and ${b}.`, lines: [...two, `HCF = ${nx}`], got: String(nx), a: String(H),
          why: `${H} is missing from the factors of ${a}. ${a / H} × ${H} = ${a}.`, fix: [`All the factors of ${a}: ${L(fa)}`, `HCF = ${H}`] };
      },
      'checked-one-number-only': (r) => {
        const [a, b] = pair(r, 12, 60), H = gcd(a, b), [p, q] = r.pick(BAGS), o = factorList(a).filter((f) => f > H && f < a && b % f).pop(); if (!o) return null;
        return { q: `${a} ${p} and ${b} ${q} are shared into identical bags with none left over. Find the greatest number of bags.`, lines: [maybe(r, 'The number of bags must divide into both numbers'), `${a} ÷ ${o} = ${a / o}, so ${o} divides into ${a}`, [`${o} divides into ${b} as well`], `Greatest number of bags: ${o}`], got: String(o), a: String(H),
          why: `${b} ÷ ${o} = ${Math.floor(b / o)} r ${b % o}, so some ${q} would be left over.`, fix: [`The HCF of ${a} and ${b} is ${H}`, `Greatest number of bags: ${H}`] };
      },
      'added-the-times': (r) => {
        const [a, b] = pair(r, 4, 24), M = lcm(a, b), [w, v] = r.pick([['light', 'flashes'], ['bell', 'rings']]); if (M > 96) return null;
        return { q: `One ${w} ${v} every ${a} seconds. Another ${v} every ${b} seconds. They start together. After how many seconds do they next ${v === 'flashes' ? 'flash' : 'ring'} together?`, lines: [maybe(r, `The first one ${v} after ${L(multiples(a, 3))}, ... seconds`), [`They are next together after ${a} + ${b} seconds`], `${a} + ${b} = ${a + b}`, `Answer: ${a + b} seconds`], got: `${a + b} seconds`, a: `${M} seconds`,
          why: `The time must be in both times tables. ${a + b} is not a multiple of ${a}.`, fix: [`They are next together at the LCM of ${a} and ${b}`, `Answer: ${M} seconds`] };
      },
    },
  });

  /* ---------- 5.08.07 Prime factor trees ---------- */
  /** the top number splits into a prime (left) and a hidden number (right), which splits into two primes */
  const tree = (N, p, c, e) => ({ w: 60, h: 27, alt: `Factor tree. ${N} splits into ${p} and a missing number. The missing number splits into ${c} and ${e}`, draw: (d) => {
    const node = (s, x, y, ring) => { d.text(String(s), x, y, { size: 9 }); if (ring) d.circle(x, y, 2.7); }, ln = (x1, y1, x2, y2) => d.line(x1, y1 + 2.1, x2, y2 - 3);
    node(N, 26, 3); node(p, 13, 13, 1); d.poly([[35, 9.8], [43, 9.8], [43, 16.2], [35, 16.2]], { color: d.col, w: 0.45 }); d.text('?', 39, 13, { size: 9, color: d.col });
    node(c, 31, 23.5, 1); node(e, 47, 23.5, 1); ln(26, 3, 13, 13); ln(26, 3, 39, 13); d.line(39, 16.2, 31, 20.5); d.line(39, 16.2, 47, 20.5);
  } });
  const idx = (fs) => uniq(fs).map((p) => F.pow(String(p), fs.filter((x) => x === p).length)).join(' × ');
  /** a number with a repeated prime factor and at least two different primes */
  const repeated = (r, lo, hi, bag = [2, 2, 2, 3, 3, 5, 7]) => { const f = asc(Array.from({ length: r.int(3, 5) }, () => r.pick(bag))), v = mul(f); return v >= lo && v <= hi && uniq(f).length > 1 && uniq(f).length < f.length ? [v, f] : null; };

  play('5.08.07', {
    quick: {
      'product-of-primes': (r) => {
        const g = repeated(r, 18, 150); if (!g) return null; const [v, f] = g, i = r.int(0, f.length - 2), m = asc([...f.slice(0, i), f[i] * f[i + 1], ...f.slice(i + 2)]), c = f[i] * f[i + 1], rep = f.find((x, k) => f[k + 1] === x), once = uniq(f);
        const W = [['repeat-written-once', prod(once), `This makes ${mul(once)}, not ${v}. Write a prime every time it appears.`], ['included-1', prod([1, ...f]), '1 is not a prime number, so leave it out.']];
        return { q: `Which shows ${v} as a product of its prime factors?`, a: prod(f), x: [['not-all-prime', prod(m), `This makes ${v}, but ${c} is not prime. ${c} = ${f[i]} × ${f[i + 1]}.`], r.pick(W)], why: `Every number is prime, and ${prod(f)} = ${v}.` };
      },
      'index-notation': (r) => {
        const [p, k] = r.pick([[2, 3], [2, 5], [3, 4], [5, 3], [2, 3], [3, 4]]), o = asc(r.shuffle([2, 3, 5, 7, 11].filter((x) => x !== p && x !== k)).slice(0, r.int(1, 2))), all = asc([...Array(k).fill(p), ...o]), put = (t) => asc([p, ...o]).map((x) => (x === p ? t : x)).join(' × ');
        return { q: `Write this using index notation.\n${prod(all)}`, a: put(`${p}^${k}`),
          x: [['swapped-number-and-index', put(`${k}^${p}`), `${k}^${p} means ${Array(p).fill(k).join(' × ')}. The number being multiplied is ${p}.`], ['counted-the-signs', put(`${p}^${k - 1}`), `Count how many ${p}s there are, not the × signs between them.`]],
          why: `There are ${NUM[k]} ${p}s multiplied together, so write ${p}^${k}.` };
      },
      'back-to-the-number': (r) => {
        const [p, k] = r.pick([[2, 3], [2, 4], [3, 3], [2, 3]]), o = r.shuffle([3, 5, 7].filter((x) => x !== p)).slice(0, r.int(1, 2)).sort((x, y) => x - y), O = mul(o), v = p ** k * O; if (v > 300) return null;
        return { q: `A number is ${asc([p, ...o]).map((x) => (x === p ? `${p}^${k}` : x)).join(' × ')}.\nWhat is the number?`, a: String(v),
          x: [['index-as-times', String(p * k * O), `This uses ${p} × ${k} = ${p * k}. ${p}^${k} means ${Array(k).fill(p).join(' × ')} = ${p ** k}.`], r.chance(0.7) ? ['ignored-the-index', String(p * O), `This uses only one ${p}. ${p}^${k} means ${NUM[k]} of them multiplied together.`] : ['multiplied-once-too-often', String(p ** (k + 1) * O), `This uses ${NUM[k + 1]} ${p}s. ${p}^${k} means only ${NUM[k]} of them multiplied together.`]],
          why: `${p}^${k} = ${Array(k).fill(p).join(' × ')} = ${p ** k}. Then ${[p ** k, ...o].join(' × ')} = ${v}.` };
      },
      'missing-number-in-tree': (r) => {
        const p = r.pick([2, 3, 5, 7]), c = r.pick([2, 3, 5, 7]), e = r.pick([2, 3, 5, 7, 11]), N = p * c * e; if (c > e || N > 200 || c + e === c * e) return null;
        return { q: 'This is a factor tree.\nWhat is the missing number?', diagram: tree(N, p, c, e), a: String(c * e),
          x: [['subtracted', String(N - p), `This is ${N} − ${p}. In a factor tree the two numbers **multiply** to make ${N}.`], ['added-the-branches', String(c + e), `This is ${c} + ${e}. The two numbers below **multiply** to make it.`]],
          why: `${c} × ${e} = ${c * e}. Check: ${p} × ${c * e} = ${N}.` };
      },
      'which-branch-is-not-finished': (r) => {
        const c = r.pick([4, 6, 8, 9, 10, 15, 21, 25]), [p, q] = r.shuffle([2, 3, 5, 7, 11, 13]).slice(0, 2), N = c * p * q; if (N > 600) return null;
        const note = (x) => (x === 2 ? '2 is even, but it is prime. It cannot be split.' : `${x} is prime. Its only factors are 1 and ${x}.`);
        return { q: `A factor tree for ${N} has branches ending in ${and(r.shuffle([c, p, q]))}.\nWhich number must be split again?`, a: String(c), x: [['split-a-prime', String(p), note(p)], ['split-a-prime', String(q), note(q)]], why: `${c} is not prime. ${c} = ${prod(factors(c))}.` };
      },
    },
    spot: {
      'stopped-too-soon': (r) => {
        const [c, f] = r.pick([[9, [3, 3]], [4, [2, 2]], [15, [3, 5]], [21, [3, 7]]]), [d, g] = r.pick([[6, [2, 3]], [8, [2, 2, 2]], [10, [2, 5]], [14, [2, 7]], [12, [2, 2, 3]]]), N = c * d; if (N > 250) return null; const w = asc([c, ...g]);
        return { q: `Write ${N} as a product of its prime factors.`, lines: [`${N} = ${d} × ${c}`, ...r.shuffle([`${d} = ${prod(g)}`, [`${c} is prime, so stop there`]]), `${N} = ${prod(w)}`], got: prod(w), a: prod(asc([...f, ...g])),
          why: `${c} is not prime. Keep splitting until every branch is prime.`, fix: [`${c} = ${prod(f)}`, `${N} = ${prod(asc([...f, ...g]))}`] };
      },
      'halved-instead-of-factors': (r) => {
        const [c, f, h] = r.pick([[6, [2, 3], 3], [10, [2, 5], 5], [14, [2, 7], 7]]), [d, g] = r.pick([[4, [2, 2]], [9, [3, 3]], [15, [3, 5]], [6, [2, 3]], [10, [2, 5]], [21, [3, 7]]]), N = c * d; if (c === d || N > 160) return null; const w = asc([h, h, ...g]);
        return { q: `Write ${N} as a product of its prime factors.`, lines: [`${N} = ${c} × ${d}`, ...r.shuffle([`${d} = ${prod(g)}`, [`${c} = ${h} × ${h}`]]), `${N} = ${prod(w)}`], got: prod(w), a: prod(asc([...f, ...g])),
          why: `Half of ${c} is ${h}, but the two branches must multiply to make ${c}.`, fix: [`${c} = ${prod(f)}`, `${N} = ${prod(asc([...f, ...g]))}`] };
      },
      'swapped-number-and-index': (r) => {
        const [p, k] = r.pick([[2, 3], [3, 2], [2, 3], [5, 2], [2, 5]]), q = r.pick([3, 5, 7, 11, 13].filter((x) => x !== p && x !== k)), N = p ** k * q, P = Array(k).fill(p).join(' × ');
        return { q: `Write ${N} as a product of its prime factors, using index notation.`, lines: [`${N} = ${p ** k} × ${q}`, maybe(r, `${q} is prime`), [`${p ** k} = ${P} = ${k}^${p}`], `${N} = ${k}^${p} × ${q}`], got: `${k}^${p} × ${q}`, a: `${p}^${k} × ${q}`,
          why: `The index tells you how many ${p}s there are. The number and the index are the wrong way round.`, fix: [`${p ** k} = ${P} = ${p}^${k}`, `${N} = ${p}^${k} × ${q}`] };
      },
      'repeat-written-once': (r) => {
        const [[a, f], [b, g]] = r.shuffle([[6, [2, 3]], [10, [2, 5]], [14, [2, 7]], [15, [3, 5]], [21, [3, 7]], [35, [5, 7]], [22, [2, 11]]]).slice(0, 2), all = asc([...f, ...g]), once = uniq(all), N = a * b; if (once.length === all.length || N > 330) return null; const p = f.find((x) => g.includes(x));
        return { q: `Write ${N} as a product of its prime factors.`, lines: [`${N} = ${a} × ${b}`, ...(r.chance(0.6) ? [`${a} = ${prod(f)}`, `${b} = ${prod(g)}`] : [`${a} = ${prod(f)} and ${b} = ${prod(g)}`]), [`The primes to multiply are ${and(once)}`], `${N} = ${prod(once)}`], got: prod(once), a: prod(all),
          why: `${p} appears twice in the tree, so it must be written twice.`, fix: [`The primes to multiply are ${and(all)}`, `${N} = ${prod(all)}`] };
      },
      'included-1': (r) => {
        const p = r.pick([3, 5, 7, 11]), [c, f] = r.pick([[4, [2, 2]], [6, [2, 3]], [10, [2, 5]], [15, [3, 5]], [14, [2, 7]]]), N = p * c, all = asc([p, ...f]);
        return { q: `Write ${N} as a product of its prime factors.`, lines: [`${N} = ${p} × ${c}`, ...r.shuffle([[`${p} can be split into two primes, 1 and ${p}`], `${c} = ${prod(f)}`]), `${N} = ${prod([1, ...all])}`], got: prod([1, ...all]), a: prod(all),
          why: `1 is not a prime number. ${p} is already prime, so its branch is finished.`, fix: [`${p} is prime, so do not split it`, `${N} = ${prod(all)}`] };
      },
    },
  });

  /* ---------- 5.08.08 Venn diagrams for LCM and HCF ---------- */
  const venn = (a, b) => {
    const fa = factors(a), fb = factors(b), both = [], onlyA = [];
    for (const p of fa) { const i = fb.indexOf(p); if (i >= 0) { both.push(p); fb.splice(i, 1); } else onlyA.push(p); }
    return { fa, fb: factors(b), both, onlyA, onlyB: fb };
  };
  /** two labelled circles with prime factors listed in each region */
  const vennPic = (la, lb, A, B, C, w = 56) => ({ w, h: 33, alt: `Venn diagram with two circles that overlap, for the prime factors of ${la} and ${lb}. ${A.length ? `Only in ${la}: ${L(A)}. ` : ''}${B.length ? `In the overlap: ${L(B)}. ` : ''}${C.length ? `Only in ${lb}: ${L(C)}.` : ''}`, draw: (d) => {
    const cy = 19, rr = 13, x1 = w / 2 - 8, x2 = w / 2 + 8;
    d.circle(x1, cy, rr); d.circle(x2, cy, rr); d.text(String(la), x1 - 7, 3, { size: 9, bold: true }); d.text(String(lb), x2 + 7, 3, { size: 9, bold: true });
    const col = (l, x) => l.forEach((p, i) => d.text(String(p), x, cy + (i - (l.length - 1) / 2) * 4.2, { size: 9 }));
    col(A, x1 - 6); col(B, w / 2); col(C, x2 + 6);
  } });
  const full = (a, b, V) => vennPic(a, b, V.onlyA, V.both, V.onlyB);
  const sum = (a) => a.reduce((x, y) => x + y, 0);

  play('5.08.08', {
    quick: {
      'hcf-from-the-diagram': (r) => {
        const [a, b] = pair(r, 12, 60), V = venn(a, b), H = gcd(a, b), M = lcm(a, b); if (V.both.length < 2 || !V.onlyA.length || !V.onlyB.length) return null;
        const W = [['added-the-overlap', String(sum(V.both)), `This adds the numbers in the overlap. You must multiply them.`], ['lcm-not-hcf', String(M), 'This multiplies everything, which gives the LCM. Use only the overlap.'], ['used-the-outside', String(mul(V.onlyA) * mul(V.onlyB)), 'This multiplies the numbers outside the overlap. The HCF uses the shared primes.']];
        const x = r.shuffle(W).slice(0, 2); if (new Set([H, ...x.map((t) => +t[1])]).size < 3) return null;
        return { q: `The diagram shows the prime factors of ${a} and ${b}.\nWhat is the HCF?`, diagram: full(a, b, V), a: String(H), x, why: `Multiply the primes in the overlap: ${prod(V.both)} = ${H}.` };
      },
      'lcm-from-the-diagram': (r) => {
        const [a, b] = pair(r, 8, 45), V = venn(a, b), H = gcd(a, b), M = lcm(a, b), O = mul(V.onlyA) * mul(V.onlyB); if (M > 200 || !V.onlyA.length || !V.onlyB.length || a * b > 1300) return null;
        const W = [['left-out-the-overlap', String(O), 'This leaves out the overlap. The LCM uses every prime in the diagram.'], ['overlap-counted-twice', String(a * b), `This is ${a} × ${b}. It uses the overlap twice.`], ['hcf-not-lcm', String(H), 'This multiplies only the overlap, which gives the HCF.']];
        const x = r.shuffle(W).slice(0, 2); if (new Set([M, ...x.map((t) => +t[1])]).size < 3) return null;
        return { q: `The diagram shows the prime factors of ${a} and ${b}.\nWhat is the LCM?`, diagram: full(a, b, V), a: String(M), x, why: `Multiply every prime in the diagram once: ${prod([...V.onlyA, ...V.both, ...V.onlyB])} = ${M}.` };
      },
      'what-goes-in-the-overlap': (r) => {
        const [a, b] = pair(r, 12, 100), V = venn(a, b), u = uniq(V.both); if (V.both.length < 2 || V.fa.length > 5 || V.fb.length > 5) return null;
        const W = [['everything-in-the-overlap', L(asc([...V.onlyA, ...V.both, ...V.onlyB])), `Only shared primes go in the overlap. The others go in the outer parts.`], ['wrote-each-pair-twice', L(asc([...V.both, ...V.both])), 'Each matched pair goes in the overlap once, not twice.']];
        if (u.length < V.both.length) W.push(['each-prime-once', L(u), `${V.both.find((x, i) => V.both[i + 1] === x)} is shared more than once, so match every copy.`]);
        else { const last = V.both[V.both.length - 1]; W.push(['missed-a-match', L(V.both.slice(0, -1)), `Both numbers have a ${last} as well, so ${last} goes in the overlap too.`]); }
        return { q: `${a} = ${prod(V.fa)}\n${b} = ${prod(V.fb)}\nWhich primes go in the overlap of the Venn diagram?`, a: L(V.both), x: r.shuffle(W).slice(0, 2), why: `Match the primes in pairs. The shared ones are ${and(V.both)}.` };
      },
      'which-diagram': (r) => {
        const [a, b] = pair(r, 12, 60), V = venn(a, b); if (V.both.length < 2 || V.fa.length > 4 || V.fb.length > 4) return null;
        const last = V.both[V.both.length - 1], less = V.both.slice(0, -1), S = 46;
        return { q: `${a} = ${prod(V.fa)}\n${b} = ${prod(V.fb)}\nWhich Venn diagram is right?`, a: 'shared primes in the overlap only', form: true,
          x: [['shared-primes-left-outside', 'shared primes in the overlap and outside', 'The shared primes are in the overlap, but they are also still in the outer parts. Write each matched pair only once.'], ['missed-a-match', `${last} on both sides`, `Both numbers still have a ${last} outside the overlap. That is a matched pair, so it goes in the overlap.`]],
          pics: [vennPic(a, b, V.onlyA, V.both, V.onlyB, S), vennPic(a, b, V.fa, V.both, V.fb, S), vennPic(a, b, asc([...V.onlyA, last]), less, asc([...V.onlyB, last]), S)],
          why: `The shared primes are ${and(V.both)}. The rest go in the outer parts. Check: each circle multiplies to make its number.` };
      },
      'read-the-number': (r) => {
        const [a, b] = pair(r, 12, 60), V = venn(a, b), left = r.chance(0.5), N = left ? a : b, own = left ? V.onlyA : V.onlyB, M = lcm(a, b); if (!V.onlyA.length || !V.onlyB.length || M > 400 || V.both.length > 3) return null;
        const W = [['left-out-the-overlap', String(mul(own)), `This uses only the outer part. The overlap is inside the circle too.`], ['used-both-circles', String(M), `This multiplies everything in the diagram. Use only the primes inside circle ${left ? 'A' : 'B'}.`], ['added-the-primes', String(sum([...own, ...V.both])), 'This adds the primes. You must multiply them.']];
        const x = r.shuffle(W).slice(0, 2); if (new Set([N, ...x.map((t) => +t[1])]).size < 3) return null;
        return { q: `The diagram shows the prime factors of two numbers, A and B.\nWhat is number ${left ? 'A' : 'B'}?`, diagram: full('A', 'B', V), a: String(N), x, why: `Multiply all the primes inside circle ${left ? 'A' : 'B'}: ${prod([...own, ...V.both])} = ${N}.` };
      },
    },
    spot: {
      'multiplied-everything-for-hcf': (r) => {
        const [a, b] = pair(r, 12, 60), V = venn(a, b), H = gcd(a, b), M = lcm(a, b), all = [...V.onlyA, ...V.both, ...V.onlyB]; if (M > 200) return null;
        return { q: `Use the Venn diagram to find the HCF of ${a} and ${b}.`, diagram: full(a, b, V), lines: [[`HCF = ${prod(all)}`], `HCF = ${M}`], got: String(M), a: String(H),
          why: 'That is the LCM. The HCF uses only the shared primes in the overlap.', fix: [V.both.length > 1 ? `HCF = ${prod(V.both)} = ${H}` : `The overlap is ${H}, so HCF = ${H}`] };
      },
      'used-shared-primes-twice': (r) => {
        const [a, b] = pair(r, 6, 24), V = venn(a, b), M = lcm(a, b), H = gcd(a, b), all = [...V.onlyA, ...V.both, ...V.onlyB]; if (a * b > 400) return null;
        return { q: `Use prime factors to find the LCM of ${a} and ${b}.`, lines: [`${a} = ${prod(V.fa)}`, `${b} = ${prod(V.fb)}`, [`LCM = ${prod([...V.fa, ...V.fb])}`], `LCM = ${a * b}`], got: String(a * b), a: String(M),
          why: `The shared primes were used twice. Each matched pair goes in the overlap once.`, fix: [`LCM = ${prod(all)}`, `LCM = ${M}`] };
      },
      'missed-a-match': (r) => {
        const [a, b] = pair(r, 12, 100), V = venn(a, b), u = uniq(V.both), H = gcd(a, b); if (u.length === V.both.length || V.fa.length > 5 || V.fb.length > 5) return null; const p = V.both.find((x, i) => V.both[i + 1] === x);
        return { q: `Use prime factors to find the HCF of ${a} and ${b}.`, lines: [`${a} = ${prod(V.fa)}`, `${b} = ${prod(V.fb)}`, [`The overlap is only ${and(u)}`], `HCF = ${mul(u)}`], got: String(mul(u)), a: String(H),
          why: `Both numbers have ${p} more than once. Match every copy, not just the first one.`, fix: [`The overlap is ${and(V.both)}`, `HCF = ${prod(V.both)} = ${H}`] };
      },
      'left-out-the-overlap': (r) => {
        const [a, b] = pair(r, 12, 60), V = venn(a, b), M = lcm(a, b), o = [...V.onlyA, ...V.onlyB], O = mul(o); if (M > 200 || !V.onlyA.length || !V.onlyB.length) return null;
        return { q: `Use the Venn diagram to find the LCM of ${a} and ${b}.`, diagram: full(a, b, V), lines: [maybe(r, `The overlap is ${and(V.both)}`), [`LCM = ${prod(o)}`], `LCM = ${O}`], got: String(O), a: String(M),
          why: 'The overlap was left out. The LCM uses every prime in the diagram.', fix: [`LCM = ${prod([...V.onlyA, ...V.both, ...V.onlyB])}`, `LCM = ${M}`] };
      },
      'factor-not-prime': (r) => {
        const p = r.pick([2, 3]), q = r.pick([3, 5, 7, 11].filter((x) => x !== p)), s = r.pick([2, 3, 5, 7].filter((x) => x !== p && x !== q)), X = p * p * q, Y = p * q * s; if (Y > 130) return null;
        return { q: `Use prime factors to find the HCF of ${X} and ${Y}.`, lines: [...r.shuffle([[`As primes, ${X} = ${prod(asc([p * p, q]))}`], `As primes, ${Y} = ${prod(asc([p, q, s]))}`]), `The overlap is ${q}`, `HCF = ${q}`], got: String(q), a: String(p * q),
          why: `${p * p} is not prime. Split it into ${p} × ${p} first.`, fix: [`As primes, ${X} = ${prod(asc([p, p, q]))}`, `The overlap is ${and(asc([p, q]))}, so HCF = ${p} × ${q} = ${p * q}`] };
      },
    },
  });
})();
