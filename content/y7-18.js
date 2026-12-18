/* Year 7 · Unit 7.18 Sequences */
(function () {
  const { topic, fmt: F } = RS;
  const n = F.n, b = F.b, M = F.MINUS, ex = F.expr, term = F.term, sg = F.signed;
  const ord = F.ord;
  const list = (arr) => arr.map((v) => n(v)).join(', ');
  /** linear nth term d·n + c in the school's style (decreasing sequences written c − dn) */
  const lin = (d, c) => (d < 0 && c > 0 ? c + ' − ' + term(-d, 'n') : ex([[d, 'n'], [c, '']]));
  const pl = (v) => (v ? ' ' + sg(v) : '');
  const seqOf = (d, c, k = 4) => Array.from({ length: k }, (_, i) => d * (i + 1) + c);

  /* ---------- special sequences ---------- */
  const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97, 101, 103, 107, 109, 113, 127, 131, 137, 139, 149];
  const FIB = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144];
  const SPECIAL = {
    square: { name: 'square numbers', one: 'a square number', terms: Array.from({ length: 13 }, (_, i) => (i + 1) ** 2), rule: 'n × n' },
    cube: { name: 'cube numbers', one: 'a cube number', terms: [1, 8, 27, 64, 125, 216, 343], rule: 'n × n × n' },
    tri: { name: 'triangular numbers', one: 'a triangular number', terms: Array.from({ length: 17 }, (_, i) => (i + 1) * (i + 2) / 2), rule: 'add 1, 2, 3, 4, ...' },
    prime: { name: 'prime numbers', one: 'a prime number', terms: PRIMES, rule: 'exactly two factors' },
    fib: { name: 'the Fibonacci sequence', one: 'a Fibonacci number', terms: FIB, rule: 'add the two previous terms' },
    pow2: { name: 'powers of 2', one: 'a power of 2', terms: [2, 4, 8, 16, 32, 64, 128, 256, 512], rule: 'double each time' },
  };

  topic('7.18.01', {
    title: 'Special number sequences',
    notes: [
      '**Square** numbers 1, 4, 9, 16, 25 (n × n).   **Cube** numbers 1, 8, 27, 64 (n × n × n).',
      '**Triangular** numbers 1, 3, 6, 10, 15: add 2, then 3, then 4, ...',
      '**Prime** numbers 2, 3, 5, 7, 11, 13: exactly two factors. 1 is **not** prime.',
      '**Fibonacci** 1, 1, 2, 3, 5, 8, 13: add the two previous terms.   **Powers of 2**: 2, 4, 8, 16, 32: double.',
    ],
    example: { q: 'Write down the next two triangular numbers after 1, 3, 6, 10, 15.', steps: ['The differences go up by 1 each time: + 2, + 3, + 4, + 5', 'Next: 15 + 6 = 21, then 21 + 7 = 28'], a: '21 and 28' },
    tips: ['The first prime number is 2. It is the only even prime.', 'Fibonacci: add the **two** previous terms, not just the last one.'],
    support: (r) => {
      const keys = r.shuffle(Object.keys(SPECIAL)).slice(0, 3);
      return { q: 'Name each type of sequence and write down its next term.', parts: keys.map((k) => {
        const S = SPECIAL[k], first = S.terms.slice(0, k === 'fib' ? 6 : 5);
        return { q: list(first) + ', ...', a: S.name.charAt(0).toUpperCase() + S.name.slice(1) + '; next term ' + S.terms[first.length], w: ['Rule: ' + S.rule] };
      }) };
    },
    core: (r) => {
      const k = r.pick(['square', 'tri', 'pow2', 'prime']), S = SPECIAL[k], i = r.int(2, k === 'pow2' ? 2 : 6), four = S.terms.slice(i, i + 4);
      const a = r.int(1, 6), bb = r.int(a, 9), fs = [a, bb]; for (let j = 0; j < 4; j++) fs.push(fs[fs.length - 1] + fs[fs.length - 2]);
      return { parts: [
        { q: 'These numbers are part of a special sequence:  ' + list(four) + '\nName the sequence and write down the next two terms.', a: S.name.charAt(0).toUpperCase() + S.name.slice(1) + ': ' + S.terms[i + 4] + ' and ' + S.terms[i + 5], w: ['Rule: ' + S.rule] },
        { q: 'A sequence follows the same rule as the Fibonacci sequence. The first two terms are ' + a + ' and ' + bb + '. Write down the next four terms.', a: list(fs.slice(2)), w: ['Add the two previous terms: ' + a + ' + ' + bb + ' = ' + fs[2] + ', ' + bb + ' + ' + fs[2] + ' = ' + fs[3] + ', ...'] },
      ] };
    },
    extend: (r) => {
      const keys = Object.keys(SPECIAL);
      let A, B, v, lo, hi, common;
      for (;;) {
        [A, B] = r.shuffle(keys).slice(0, 2);
        const both = SPECIAL[A].terms.filter((t) => t >= 4 && t <= 150 && SPECIAL[B].terms.includes(t));
        if (!both.length) continue;
        v = r.pick(both); lo = Math.max(2, v - r.int(3, 15)); hi = v + r.int(3, 20);
        common = SPECIAL[A].terms.filter((t) => t >= lo && t <= hi && SPECIAL[B].terms.includes(t)); // the end numbers must not fit either, in case "between" is read as including them
        if (common.length === 1) break;
      }
      const inA = [...new Set(SPECIAL[A].terms.filter((t) => t > lo && t < hi))];
      const k = r.int(8, 15), T = k * (k + 1) / 2;
      return { parts: [
        { q: 'Find the number between ' + lo + ' and ' + hi + ' that is both ' + SPECIAL[A].one + ' and ' + SPECIAL[B].one + '.', a: String(v), w: [SPECIAL[A].name.charAt(0).toUpperCase() + SPECIAL[A].name.slice(1) + ' between ' + lo + ' and ' + hi + ': ' + inA.join(', '), 'Only ' + v + ' is also ' + SPECIAL[B].one] },
        { q: 'Find the ' + ord(k) + ' triangular number. Show how you worked it out.', a: String(T), w: ['Add 1, then 2, then 3, ... up to ' + k + ':', list(Array.from({ length: k }, (_, j) => (j + 1) * (j + 2) / 2))] },
      ] };
    },
  });

  topic('7.18.02', {
    title: 'Term-to-term rules',
    notes: [
      'A **term-to-term rule** tells you how to get from one term to the next, e.g. add 4 or multiply by 3.',
      '**Linear** sequences add or subtract the same number each time: 4, 9, 14, 19, ...',
      '**Geometric** sequences multiply or divide by the same number each time: 2, 6, 18, 54, ...',
      'To find an earlier term, work backwards using the inverse: subtract instead of add, divide instead of multiply.',
    ],
    example: { q: 'Find the term-to-term rule and the next two terms of 162, 54, 18, 6, ...', steps: ['162 ÷ 3 = 54, 54 ÷ 3 = 18, 18 ÷ 3 = 6: the rule is divide by 3', '6 ÷ 3 = 2,  2 ÷ 3 = {2|3}'], a: 'Divide by 3; next terms 2 and {2|3}' },
    tips: ['Check the rule works for **every** pair of terms, not just the first two.', 'A descending sequence has a negative difference: 40, 34, 28 is "subtract 6".'],
    support: (r) => {
      const a = r.int(2, 30), d = r.sign() * r.int(2, 9), s = seqOf(d, a - d, 6);
      const g = r.int(1, 5), m = r.pick([2, 3]), gs = [g, g * m, g * m * m, g * m ** 3, g * m ** 4, g * m ** 5];
      return { parts: [
        { q: 'Write down the next two terms:  ' + list(s.slice(0, 4)) + ', ...', a: n(s[4]) + ' and ' + n(s[5]), w: [(d > 0 ? 'Add ' + d : 'Subtract ' + -d) + ' each time'] },
        { q: 'Write down the next two terms:  ' + list(gs.slice(0, 4)) + ', ...', a: gs[4] + ' and ' + gs[5], w: ['Multiply by ' + m + ' each time'] },
      ] };
    },
    core: (r) => {
      const rr = r.pick([2, 3]), k = rr === 2 ? r.int(1, 5) : r.int(1, 2), t = [4, 3, 2, 1, 0].map((p) => k * rr ** p);
      const last = F.frac(k, rr);
      const a = r.int(-5, 15), d = r.int(3, 9);
      return { parts: [
        { q: 'Find the term-to-term rule and the next two terms of  ' + list(t.slice(0, 4)) + ', ...', a: 'Divide by ' + rr + '; ' + t[4] + ' and ' + last, w: [t[0] + ' ÷ ' + rr + ' = ' + t[1] + ', ' + t[1] + ' ÷ ' + rr + ' = ' + t[2], t[3] + ' ÷ ' + rr + ' = ' + t[4] + ',  ' + t[4] + ' ÷ ' + rr + ' = ' + last] },
        { q: 'A sequence goes  ☐, ' + list([a + d, a + 2 * d, a + 3 * d]) + ', ...  Find the first term.', a: n(a), w: ['The rule is add ' + d, 'Work backwards: ' + n(a + d) + ' − ' + d + ' = ' + n(a)] },
      ] };
    },
    extend: (r) => {
      const m = r.pick([2, 3]), c = r.nz(-3, 4), s0 = r.not(2, 6, m === 2 ? [-c] : [-c / 2]); // not the start that gives the same number every time
      const ts = [s0]; for (let i = 0; i < 3; i++) ts.push(ts[i] * m + c);
      const x = r.int(1, 9), t3 = 9 * x + 4;
      const f = r.int(2, 12), d = r.int(2, 9), L = f + 3 * d;
      const rule = 'multiply by ' + m + ', then ' + (c > 0 ? 'add ' + c : 'subtract ' + -c);
      return { parts: [
        { q: 'The first term of a sequence is ' + s0 + '. The term-to-term rule is "' + rule + '". Find the 4th term.', a: n(ts[3]), w: [ts.map((v) => n(v)).join(' → ')] },
        { q: 'A sequence has the rule "multiply by 3, then add 1". The 3rd term is ' + t3 + '. Find the 1st term.', a: String(x), w: ['Work backwards: subtract 1, then divide by 3', '2nd term: (' + t3 + ' − 1) ÷ 3 = ' + (3 * x + 1), '1st term: (' + (3 * x + 1) + ' − 1) ÷ 3 = ' + x] },
        { q: 'Fill in the missing terms of this linear sequence:  ' + f + ', ☐, ☐, ' + L, a: (f + d) + ' and ' + (f + 2 * d), w: ['From ' + f + ' to ' + L + ' is 3 steps: ' + (L - f) + ' ÷ 3 = ' + d, 'Add ' + d + ' each time'] },
      ] };
    },
  });

  topic('7.18.03', {
    title: 'The nth term of a linear sequence',
    notes: [
      'The **position** is n. The nth term is a rule for the term in position n.',
      'For a linear sequence: nth term = **difference × n + zeroth term** (Tn = dn + T0).',
      'The **zeroth term** is the one before the first: go back one step from the 1st term.',
      '**DINO**: **DI** = difference, **N** = nth term (difference × n), **O** = one before (the zeroth term, T0).',
    ],
    example: { q: 'Find the nth term of 6, 11, 16, 21, ...', steps: ['Difference: 11 − 6 = 5, so the nth term starts 5n', 'One before 6 is 6 − 5 = 1 (the zeroth term)', 'Check the 2nd term: 5 × 2 + 1 = 11 ✓'], a: '5n + 1' },
    tips: ['The difference goes **in front of n**: 5, 8, 11, ... is 3n + 2, not n + 3.', 'For a decreasing sequence the difference is negative: 20, 17, 14, ... is 23 − 3n.'],
    support: (r) => {
      const d1 = r.int(2, 6), c1 = r.int(0, 7), d2 = r.not(2, 9, [d1]), c2 = r.int(1, 6);
      return { q: 'Find the nth term of each sequence.', parts: [[d1, c1], [d2, c2]].map(([d, c]) => ({ q: list(seqOf(d, c)) + ', ...', a: lin(d, c), w: ['Difference ' + d + ', so ' + d + 'n', 'Zeroth term: ' + (d + c) + ' − ' + d + ' = ' + c] })) };
    },
    core: (r) => {
      const d1 = r.int(3, 8), c1 = -r.int(1, d1 - 1), d2 = r.int(2, 6), c2 = r.int(d2 * 4 + 2, 40);
      return { q: 'Find the nth term of each sequence.', parts: [
        { q: list(seqOf(d1, c1)) + ', ...', a: lin(d1, c1), w: ['Difference ' + d1 + ', so ' + d1 + 'n', 'Zeroth term: ' + (d1 + c1) + ' − ' + d1 + ' = ' + n(c1)] },
        { q: list(seqOf(-d2, c2)) + ', ...', a: lin(-d2, c2), w: ['Difference ' + n(-d2) + ', so ' + n(-d2) + 'n', 'Zeroth term: ' + (c2 - d2) + ' + ' + d2 + ' = ' + c2] },
      ] };
    },
    extend: (r) => {
      const dh = r.pick([1, 3]), ch = r.int(0, 4); // in halves
      const terms = [1, 2, 3, 4].map((i) => (dh * i + ch) / 2);
      const dd = dh / 2, cc = ch / 2;
      const nth = (dd === 1 ? '' : n(dd)) + 'n' + (cc ? ' + ' + n(cc) : '');
      const d = r.int(2, 7), c = r.int(-6, 8), A = 2 * d + c, B = 5 * d + c;
      return { parts: [
        { q: 'Find the nth term of ' + list(terms) + ', ...', a: nth, w: ['Difference ' + n(dd) + ', so ' + n(dd) + 'n', 'Zeroth term: ' + n(terms[0]) + ' − ' + n(dd) + ' = ' + n(cc)] },
        { q: 'The 2nd term of a linear sequence is ' + n(A) + ' and the 5th term is ' + n(B) + '. Find the nth term.', a: lin(d, c), w: ['From the 2nd to the 5th term is 3 steps: (' + n(B) + ' − ' + b(A) + ') ÷ 3 = ' + d, 'Zeroth term: ' + n(A) + ' − 2 × ' + d + ' = ' + n(c)] },
      ] };
    },
  });

  topic('7.18.04', {
    title: 'Using the nth term',
    notes: [
      'To find any term, **substitute** its position for n in the nth term rule.',
      'The 50th term: put n = 50. The 100th term: put n = 100.',
      'This is much quicker than counting on from the terms you can see.',
      'If you are given the terms, find the nth term first (difference × n + zeroth term).',
    ],
    example: { q: 'Find the 50th term of the sequence with nth term 4n − 7.', steps: ['Substitute n = 50: 4 × 50 − 7', '= 200 − 7'], a: '193' },
    tips: ['Substitute n = 50 into the rule instead of counting on: the 50th term of 4n − 7 is 4 × 50 − 7 = 193.', '50 − 2n with n = 20 is 50 − 40 = 10: multiply before subtracting.'],
    support: (r) => {
      const d = r.int(2, 9), c = r.int(1, 12), N1 = r.pick([10, 20, 100]);
      const c2 = r.int(30, 80), d2 = r.int(2, 5), N2 = r.pick([10, 20, 30]);
      return { parts: [
        { q: 'Find the ' + ord(N1) + ' term of the sequence with nth term ' + lin(d, c) + '.', a: String(d * N1 + c), w: [d + ' × ' + N1 + ' + ' + c + ' = ' + (d * N1 + c)] },
        { q: 'Find the ' + ord(N2) + ' term of the sequence with nth term ' + lin(-d2, c2) + '.', a: n(c2 - d2 * N2), w: [c2 + ' − ' + d2 + ' × ' + N2 + ' = ' + c2 + ' − ' + d2 * N2 + ' = ' + n(c2 - d2 * N2)] },
      ] };
    },
    core: (r) => {
      const d = r.int(2, 8), c = r.int(-4, 9), d2 = r.int(2, 6), c2 = r.int(4 * d2 + 2, 40);
      return { parts: [
        { q: 'Find the 50th term of the sequence  ' + list(seqOf(d, c)) + ', ...', a: n(50 * d + c), w: ['nth term: ' + lin(d, c), d + ' × 50' + pl(c) + ' = ' + n(50 * d + c)] },
        { q: 'Find the 100th term of the sequence  ' + list(seqOf(-d2, c2)) + ', ...', a: n(c2 - 100 * d2), w: ['nth term: ' + lin(-d2, c2), c2 + ' − ' + d2 + ' × 100 = ' + c2 + ' − ' + 100 * d2 + ' = ' + n(c2 - 100 * d2)] },
      ] };
    },
    extend: (r) => {
      let a, bb, c, d; do { a = r.int(3, 8); bb = r.int(-5, 9); c = r.int(2, 7); d = r.int(-5, 20); } while (30 * a + bb === 40 * c + d || a === c);
      const v1 = 30 * a + bb, v2 = 40 * c + d;
      const p = r.int(3, 9), cc = r.int(-8, 12), X = 10 * p + cc;
      return { parts: [
        { q: 'Which is bigger: the 30th term of ' + lin(a, bb) + ' or the 40th term of ' + lin(c, d) + '? By how much?', a: (v1 > v2 ? 'The 30th term of ' + lin(a, bb) : 'The 40th term of ' + lin(c, d)) + ', by ' + Math.abs(v1 - v2), w: [a + ' × 30' + pl(bb) + ' = ' + n(v1), c + ' × 40' + pl(d) + ' = ' + n(v2), 'Difference: ' + Math.abs(v1 - v2)] },
        { q: 'The nth term of a sequence is ' + p + 'n + c. The 10th term is ' + n(X) + '. Find c and the 50th term.', a: 'c = ' + n(cc) + '; 50th term = ' + n(50 * p + cc), w: [p + ' × 10 + c = ' + n(X) + ', so c = ' + n(X) + ' − ' + 10 * p + ' = ' + n(cc), p + ' × 50' + pl(cc) + ' = ' + n(50 * p + cc)] },
      ] };
    },
  });

  topic('7.18.05', {
    title: 'Is a number in a sequence?',
    notes: [
      'To find the position of a number, set the **nth term equal to the number** and solve for n.',
      'If n is a **positive whole number**, the number is in the sequence: it is the nth term.',
      'If n is not a whole number, the number is **not** in the sequence.',
      'Justify it with the terms either side, e.g. for 3n + 2: the 32nd term is 98, the 33rd is 101, so 100 is skipped.',
    ],
    example: { q: 'Is 200 a term of the sequence with nth term 6n + 2? If so, which term?', steps: ['6n + 2 = 200', '− 2:  6n = 198', '÷ 6:  n = 33, a whole number', 'Check: 6 × 33 + 2 = 200 ✓'], a: 'Yes: it is the 33rd term' },
    tips: ['Always give a reason: "n = 32.67 is not a whole number", or show the terms either side.', 'Answer the question: say "the 18th term", not just "n = 18".'],
    support: (r) => {
      const a = r.int(2, 7), bb = r.int(1, 9), k = r.int(8, 40), a2 = r.not(2, 8, [a]), b2 = -r.int(1, a2 - 1), k2 = r.int(10, 50);
      return { q: 'Which term of each sequence is the number given?', parts: [[a, bb, k], [a2, b2, k2]].map(([p, q, kk]) => ({ q: 'nth term ' + lin(p, q) + ':  which term is ' + (p * kk + q) + '?', a: 'The ' + ord(kk) + ' term', w: [lin(p, q) + ' = ' + (p * kk + q), p + 'n = ' + p * kk, 'n = ' + kk] })) };
    },
    core: (r) => {
      const a = r.int(3, 7), bb = r.int(-5, 9), k = r.int(12, 40), N = a * k + bb;
      const a2 = r.int(3, 8), b2 = r.int(1, 9), yes = r.chance(0.4), k2 = r.int(15, 40), off = yes ? 0 : r.int(1, a2 - 1), M2 = a2 * k2 + b2 + off;
      const w2 = yes ? [lin(a2, b2) + ' = ' + M2, a2 + 'n = ' + (M2 - b2) + ', so n = ' + k2 + ', a whole number'] : [lin(a2, b2) + ' = ' + M2, a2 + 'n = ' + (M2 - b2) + ', so n = ' + F.mixed(M2 - b2, a2) + ', not a whole number', 'The ' + ord(k2) + ' term is ' + (a2 * k2 + b2) + ' and the ' + ord(k2 + 1) + ' term is ' + (a2 * (k2 + 1) + b2)];
      return { parts: [
        { q: 'The nth term of a sequence is ' + lin(a, bb) + '. Which term is ' + N + '?', a: 'The ' + ord(k) + ' term', w: [lin(a, bb) + ' = ' + N, a + 'n = ' + (N - bb), 'n = ' + k] },
        { q: 'The nth term of a sequence is ' + lin(a2, b2) + '. Is ' + M2 + ' a term of the sequence? Explain your answer.', a: yes ? 'Yes: it is the ' + ord(k2) + ' term' : 'No: n would not be a whole number (' + M2 + ' is between the ' + ord(k2) + ' and ' + ord(k2 + 1) + ' terms)', w: w2 },
      ] };
    },
    extend: (r) => {
      const a = r.int(3, 9), bb = r.int(1, 9), L = r.pick([100, 150, 200, 250, 300]);
      let k = Math.floor((L + bb) / a) + 1;
      while (a * (k - 1) - bb > L) k--;
      let p, q, c, d; do { p = r.int(4, 8); c = r.int(2, p - 1); q = r.int(-5, 10); d = r.int(q + 1, q + 40); } while ((d - q) % (p - c) !== 0);
      const nn = (d - q) / (p - c), val = p * nn + q;
      return { parts: [
        { q: 'Find the first term of the sequence ' + lin(a, -bb) + ' that is greater than ' + L + '.', a: (a * k - bb) + ' (the ' + ord(k) + ' term)', w: [lin(a, -bb) + ' > ' + L + ' gives ' + a + 'n > ' + (L + bb) + ', so n > ' + F.mixed(L + bb, a), 'The ' + ord(k - 1) + ' term is ' + (a * (k - 1) - bb) + ', the ' + ord(k) + ' term is ' + (a * k - bb)] },
        { q: 'The sequences ' + lin(p, q) + ' and ' + lin(c, d) + ' have the same value for one value of n. Find that value of n and the term.', a: 'n = ' + nn + '; both terms are ' + n(val), w: [lin(p, q) + ' = ' + lin(c, d), term(p - c, 'n') + ' = ' + (d - q), 'n = ' + nn + ':  ' + p + ' × ' + nn + pl(q) + ' = ' + n(val)] },
      ] };
    },
  });

  topic('7.18.06', {
    title: 'Generating terms from the nth term',
    notes: [
      'Substitute n = 1, 2, 3, ... into the nth term rule to generate the terms.',
      'The **first term** uses n = 1, not n = 0.',
      'For a rule like 2n^2 − 3, use a table with a row for each part: n, n^2, 2n^2, − 3, then work down each column.',
      'Square before multiplying: 2n^2 means 2 × n^2, not (2n)^2.',
    ],
    example: { q: 'Write down the first five terms of the sequence with nth term 3n^2 − 2.', steps: ['n^2:  1, 4, 9, 16, 25', '3n^2:  3, 12, 27, 48, 75', '− 2:  1, 10, 25, 46, 73'], a: '1, 10, 25, 46, 73' },
    tips: ['Check the first term is for n = 1: 5n − 2 starts at 3, not −2.', 'For a linear rule, the terms go up by the number in front of n. Use this to check.'],
    support: (r) => {
      const d = r.int(2, 9), c = r.nz(-6, 9), c2 = r.int(10, 30), d2 = r.int(2, 4);
      return { q: 'Write down the first three terms of the sequence with nth term', parts: [
        { q: lin(d, c), a: list(seqOf(d, c, 3)), w: ['n = 1:  ' + d + ' × 1 ' + sg(c) + ' = ' + n(d + c), 'Then add ' + d + ' each time'] },
        { q: lin(-d2, c2), a: list(seqOf(-d2, c2, 3)), w: ['n = 1:  ' + c2 + ' − ' + d2 + ' = ' + (c2 - d2), 'Then subtract ' + d2 + ' each time'] },
      ] };
    },
    core: (r) => {
      const a = r.int(1, 3), c = r.nz(-6, 6), t = [1, 2, 3, 4, 5].map((k) => a * k * k + c);
      const d = r.int(3, 9), c2 = r.int(-15, -1);
      return { parts: [
        { q: 'Write down the first five terms of the sequence with nth term ' + ex([[a, 'n^2'], [c, '']]) + '.', a: list(t), w: ['n^2:  1, 4, 9, 16, 25', ...(a > 1 ? [a + 'n^2:  ' + list([1, 4, 9, 16, 25].map((v) => a * v))] : []), (c > 0 ? '+ ' : M + ' ') + Math.abs(c) + ':  ' + list(t)] },
        { q: 'Write down the 1st, 2nd and 10th terms of the sequence with nth term ' + lin(d, c2) + '.', a: list([d + c2, 2 * d + c2, 10 * d + c2]), w: ['n = 1:  ' + n(d + c2) + ',  n = 2:  ' + n(2 * d + c2), 'n = 10:  ' + d + ' × 10 ' + sg(c2) + ' = ' + n(10 * d + c2)] },
      ] };
    },
    extend: (r) => {
      const a = r.int(2, 4), k = r.nz(-9, 9), V3 = 9 * a + k, t = [1, 2, 3, 4].map((m) => a * m * m + k);
      const c = r.nz(-10, 10), m = r.int(5, 12), V = m * m + c;
      return { parts: [
        { q: 'The nth term of a sequence is ' + a + 'n^2 + k. The 3rd term is ' + n(V3) + '. Find k, then write down the first four terms.', a: 'k = ' + n(k) + ';  ' + list(t), w: [a + ' × 3^2 + k = ' + n(V3), a * 9 + ' + k = ' + n(V3) + ', so k = ' + n(k)] },
        { q: 'Which term of the sequence with nth term ' + ex([[1, 'n^2'], [c, '']]) + ' is equal to ' + V + '?', a: 'The ' + ord(m) + ' term', w: ['n^2 ' + sg(c) + ' = ' + V, 'n^2 = ' + m * m, 'n = ' + m + ' (n must be positive)'] },
      ] };
    },
  });

  /* ---------- pattern diagrams ---------- */
  const PATTERNS = {
    squares: { d: 3, c: 1, unit: 'matchsticks', made: 'squares made from matchsticks', why: 'each new square needs 3 more matchsticks; the 1 is the first matchstick on the left' },
    triangles: { d: 2, c: 1, unit: 'matchsticks', made: 'triangles made from matchsticks', why: 'each new triangle needs 2 more matchsticks; the 1 is the first matchstick on the left' },
  };
  function drawPattern(d, kind, k, x, base, s, dots) {
    if (kind === 'squares') { for (let i = 0; i < k; i++) d.poly([[x + i * s, base - s], [x + (i + 1) * s, base - s], [x + (i + 1) * s, base], [x + i * s, base]]); return k * s; }
    if (kind === 'triangles') {
      const h = s * 0.87;
      for (let i = 0; i < k; i++) {
        const j = Math.floor(i / 2);
        if (i % 2 === 0) d.poly([[x + j * s, base], [x + (j + 1) * s, base], [x + j * s + s / 2, base - h]]);
        else d.poly([[x + j * s + s / 2, base - h], [x + j * s + 1.5 * s, base - h], [x + (j + 1) * s, base]]);
      }
      return Math.ceil(k / 2) * s + (k % 2 === 0 ? s / 2 : 0);
    }
    // dots: c dots in a column, then k columns of dots.d dots
    const g = 2.4;
    for (let r = 0; r < dots.c; r++) d.circle(x, base - r * g, 0.55, { fill: [20, 24, 33] });
    for (let col = 1; col <= k; col++) for (let r = 0; r < dots.d; r++) d.circle(x + col * g, base - r * g, 0.55, { fill: [20, 24, 33] });
    return k * g;
  }
  /** squares are left out (they are the worked example); core uses only dots with 4 or 5 per column,
      so it never repeats the support or extend pattern on the same sheet */
  function patternQ(r, core) {
    const kind = core ? 'dots' : r.pick(['triangles', 'dots']);
    let P;
    if (kind === 'dots') { const dd = core ? r.int(4, 5) : r.int(2, 3), cc = r.not(1, 4, [dd]); P = { d: dd, c: cc, unit: 'dots', made: 'dots', why: 'each new column adds ' + dd + ' dots; the ' + cc + ' dot' + (cc > 1 ? 's' : '') + ' in the first column stay' + (cc > 1 ? '' : 's') }; }
    else P = PATTERNS[kind];
    const s = kind === 'squares' ? 5 : 6;
    const H = kind === 'dots' ? 4 + Math.max(P.d, P.c) * 2.4 : 12;
    const diagram = { w: 62, h: H + 5, draw: (d) => {
      let x = 2;
      for (let k = 1; k <= 3; k++) {
        const w = drawPattern(d, kind, k, x, H - 1, s, P);
        d.text('Pattern ' + k, x + w / 2, H + 3, { size: 6.5 });
        x += Math.max(w, 12) + 7;
      }
    } };
    return { kind, P, diagram, rule: lin(P.d, P.c), at: (k) => P.d * k + P.c };
  }

  topic('7.18.07', {
    title: 'Sequences from patterns',
    notes: [
      'Count the objects in each pattern to make a sequence, e.g. 4, 7, 10, ...',
      'Find the difference and the nth term as usual (difference × n + zeroth term).',
      'Link the rule to the picture: in 3n + 1, each new square needs **3** more matchsticks.',
      'Use the nth term to find a pattern far along. Do not draw them all.',
    ],
    example: { q: 'Square patterns are made from matchsticks: 4, 7, 10, ... Find the nth term and the number of matchsticks in pattern 50.', diagram: { h: 13, draw: (d) => { let x = 2; for (let k = 1; k <= 3; k++) { drawPattern(d, 'squares', k, x, 8, 5); d.text('Pattern ' + k, x + 2.5 * k, 11.5, { size: 6.5 }); x += Math.max(5 * k, 12) + 7; } } },
      steps: ['Difference 3, zeroth term 4 − 3 = 1: nth term 3n + 1', '3 × 50 + 1 = 151'], a: '3n + 1; 151 matchsticks' },
    tips: ['Explain the numbers: the 3 is the matchsticks added each time, the 1 is the extra one at the start.', 'To check whether a pattern uses exactly N, solve nth term = N: n must be a whole number.'],
    support: (r) => {
      const Q = patternQ(r);
      return { q: 'Patterns of ' + Q.P.made + ':', diagram: Q.diagram, parts: [
        { q: 'How many ' + Q.P.unit + ' are in pattern 4?', a: String(Q.at(4)), w: ['The patterns have ' + list([1, 2, 3].map(Q.at)) + ' ' + Q.P.unit + ': add ' + Q.P.d + ' each time', Q.at(3) + ' + ' + Q.P.d + ' = ' + Q.at(4)] },
        { q: 'Write down the nth term for the number of ' + Q.P.unit + '.', a: Q.rule, w: ['Difference ' + Q.P.d + ', zeroth term ' + Q.at(1) + ' − ' + Q.P.d + ' = ' + Q.P.c] },
      ] };
    },
    core: (r) => {
      const Q = patternQ(r, true), k = r.int(15, 40), N = r.not(12, 40, [k]);
      return { q: 'Patterns of ' + Q.P.made + ':', diagram: Q.diagram, parts: [
        { q: 'Find the nth term.', a: Q.rule, w: ['Sequence: ' + list([1, 2, 3].map(Q.at)) + ', difference ' + Q.P.d, 'Zeroth term: ' + Q.at(1) + ' − ' + Q.P.d + ' = ' + Q.P.c] },
        { q: 'How many ' + Q.P.unit + ' are in pattern ' + k + '?', a: String(Q.at(k)), w: [Q.P.d + ' × ' + k + ' + ' + Q.P.c + ' = ' + Q.at(k)] },
        { q: 'Which pattern has ' + Q.at(N) + ' ' + Q.P.unit + '?', a: 'Pattern ' + N, w: [Q.rule + ' = ' + Q.at(N), Q.P.d + 'n = ' + (Q.at(N) - Q.P.c) + ', so n = ' + N] },
      ] };
    },
    extend: (r) => {
      const Q = patternQ(r), k = r.int(20, 60), off = r.int(1, Q.P.d - 1), Mv = Q.at(k) + off;
      return { q: 'Patterns of ' + Q.P.made + ':', diagram: Q.diagram, parts: [
        { q: 'Find the nth term. Explain what each number in it means.', a: Q.rule + ': ' + Q.P.why, w: ['Sequence: ' + list([1, 2, 3].map(Q.at)) + ', difference ' + Q.P.d] },
        { q: 'Could a pattern have exactly ' + Mv + ' ' + Q.P.unit + '? Explain.', a: 'No: ' + Q.rule + ' = ' + Mv + ' gives n = ' + F.mixed(Mv - Q.P.c, Q.P.d) + ', not a whole number', w: [Q.P.d + 'n = ' + (Mv - Q.P.c), 'Pattern ' + k + ' uses ' + Q.at(k) + ' and pattern ' + (k + 1) + ' uses ' + Q.at(k + 1)] },
      ] };
    },
  });
})();
