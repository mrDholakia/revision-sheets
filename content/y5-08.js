/* Year 5 · Unit 5.08 Number Patterns */
(function () {
  const { topic, fmt: F } = RS;
  const n = F.n, gcd = F.gcd, lcm = F.lcm;

  /* ---------- helpers ---------- */
  const isPrime = (v) => { if (v < 2) return false; for (let p = 2; p * p <= v; p++) if (v % p === 0) return false; return true; };
  const primesIn = (lo, hi) => { const out = []; for (let v = lo; v <= hi; v++) if (isPrime(v)) out.push(v); return out; };
  const factorList = (v) => { const f = []; for (let i = 1; i <= v; i++) if (v % i === 0) f.push(i); return f; };
  const pairsOf = (v) => { const p = []; for (let i = 1; i * i <= v; i++) if (v % i === 0) p.push(i + ' × ' + v / i); return p; };
  const multiples = (v, k) => Array.from({ length: k }, (_, i) => v * (i + 1));
  const isSq = (v) => Number.isInteger(Math.sqrt(v));
  const isCube = (v) => [1, 8, 27, 64, 125].includes(v);
  const TRI = [1, 3, 6, 10, 15, 21, 28, 36, 45, 55, 66, 78, 91];
  const tri = (k) => k * (k + 1) / 2;
  const list = (a) => (a.length ? a.join(', ') : 'none');

  /* prime factors */
  const factors = (v) => { const out = []; for (let p = 2; v > 1; p++) while (v % p === 0) { out.push(p); v /= p; } return out; };
  const prod = (a) => a.join(' × ');
  const idx = (v) => { const m = {}; for (const p of factors(v)) m[p] = (m[p] || 0) + 1; return Object.keys(m).map(Number).sort((a, b) => a - b).map((p) => F.pow(String(p), m[p])).join(' × '); };
  const hasRepeat = (v) => new Set(factors(v)).size < factors(v).length;
  /** a number in [lo, hi] made from at least k prime factors, with at least 2 different primes */
  const gen = (r, lo, hi, k, bag = [2, 2, 2, 3, 3, 5, 5, 7]) => {
    for (;;) {
      let v = 1, c = 0;
      while (v < lo) { v *= r.pick(bag); c++; }
      if (v <= hi && c >= k && new Set(factors(v)).size >= 2) return v;
    }
  };
  /** factor-tree working: split off the smallest prime each time */
  const treeW = (v) => {
    const steps = []; let x = v;
    while (factors(x).length > 1) { const p = factors(x)[0]; steps.push(x + ' = ' + p + ' × ' + x / p); x /= p; }
    const lines = []; for (let i = 0; i < steps.length; i += 2) lines.push(steps.slice(i, i + 2).join(',   '));
    return lines;
  };
  /** Venn sort of two numbers' prime factors */
  const venn = (a, b) => {
    const fa = factors(a), fb = factors(b).slice(), both = [], onlyA = [];
    for (const p of fa) { const i = fb.indexOf(p); if (i >= 0) { both.push(p); fb.splice(i, 1); } else onlyA.push(p); }
    return { fa, fb: factors(b), both, onlyA, onlyB: fb };
  };
  /** a pair of numbers with a common factor of at least 2, neither a factor of the other */
  const pair = (r, lo, hi) => {
    for (;;) {
      const c = r.pick([2, 3, 4, 5, 6, 6, 8, 12]), ea = r.pick([2, 3, 4, 5, 7]), eb = r.pick([2, 3, 4, 5, 7]);
      const a = c * ea, b = c * eb;
      if (ea !== eb && gcd(ea, eb) === 1 && a >= lo && b >= lo && a <= hi && b <= hi) return a < b ? [a, b] : [b, a];
    }
  };
  /** two labelled circles with prime factors listed in each region */
  const drawVenn = (d, la, lb, A, B, C, w = 60) => {
    const cy = 19, rr = 13, x1 = w / 2 - 8, x2 = w / 2 + 8;
    d.circle(x1, cy, rr); d.circle(x2, cy, rr);
    d.text(la, x1 - 7, 3, { size: 9, align: 'center', bold: true }); d.text(lb, x2 + 7, 3, { size: 9, align: 'center', bold: true });
    const col = (l, x) => l.forEach((p, i) => d.text(String(p), x, cy + (i - (l.length - 1) / 2) * 4, { size: 9, align: 'center' }));
    col(A, x1 - 7); col(B, w / 2); col(C, x2 + 7);
  };

  topic('5.08.01', {
    title: 'Special number sequences',
    notes: [
      '**Even** numbers end in 0, 2, 4, 6 or 8. **Odd** numbers end in 1, 3, 5, 7 or 9.',
      '**Square** numbers: n × n = n^2. 1, 4, 9, 16, 25, 36, ...',
      '**Cube** numbers: n × n × n = n^3. 1, 8, 27, 64, 125, ...',
      '**Triangular** numbers: add 1, then 2, then 3, ... to get 1, 3, 6, 10, 15, 21, ...',
    ],
    example: { q: 'Which of 6, 8, 9, 15, 16, 27 are square, cube or triangular numbers?', steps: ['Square: 3 × 3 = 9 and 4 × 4 = 16', 'Cube: 2 × 2 × 2 = 8 and 3 × 3 × 3 = 27', 'Triangular: 1, 3, 6, 10, 15, so 6 and 15'], a: 'Square 9, 16;  cube 8, 27;  triangular 6, 15' },
    tips: ['4^2 means 4 × 4 = 16, not 4 × 2 = 8.', 'A number can be in more than one group: 36 is square **and** triangular.'],
    support: (r) => {
      const s = r.int(3, 8), k = r.int(5, 9), m = r.int(2, 5);
      const tris = Array.from({ length: k }, (_, i) => tri(i + 1));
      return { calc: false, parts: [
        { q: 'Write down the next two square numbers after ' + s * s + '.', a: (s + 1) ** 2 + ' and ' + (s + 2) ** 2, w: [(s + 1) + ' × ' + (s + 1) + ' = ' + (s + 1) ** 2 + ',   ' + (s + 2) + ' × ' + (s + 2) + ' = ' + (s + 2) ** 2] },
        { q: 'What is the ' + F.ord(k) + ' triangular number?', a: String(tri(k)), w: ['Add 1, then 2, then 3, ...: ' + tris.join(', ')] },
        { q: 'Work out ' + m + '^3.', a: String(m ** 3), w: [m + ' × ' + m + ' × ' + m + ' = ' + m ** 3] },
      ] };
    },
    core: (r) => {
      const SQ = [4, 9, 16, 25, 49, 81, 100], CU = [8, 27, 64], TR = [3, 6, 10, 15, 21, 28, 36, 45, 55];
      const pool = new Set(r.shuffle(SQ).slice(0, 2).concat(r.shuffle(CU).slice(0, r.int(1, 2)), r.shuffle(TR).slice(0, 2)));
      while (pool.size < 8) { const v = r.int(2, 99); if (!isSq(v) && !isCube(v) && !TRI.includes(v)) pool.add(v); }
      const nums = [...pool].sort((a, b) => a - b);
      const sq = nums.filter(isSq), cu = nums.filter(isCube), tr = nums.filter((v) => TRI.includes(v));
      return { calc: false, q: 'Numbers:   ' + nums.join(',  ') + '\nFrom the list, write down all the', parts: [
        { q: 'square numbers and all the cube numbers', a: 'Square: ' + list(sq) + ';  cube: ' + list(cu), w: [sq.map((v) => v + ' = ' + Math.sqrt(v) + ' × ' + Math.sqrt(v)).join(',  '), cu.map((v) => { const c = Math.round(Math.cbrt(v)); return v + ' = ' + c + ' × ' + c + ' × ' + c; }).join(',  ')] },
        { q: 'triangular numbers', a: list(tr), w: ['Triangular numbers: 1, 3, 6, 10, 15, 21, 28, 36, 45, 55, ...'] },
      ] };
    },
    extend: (r) => {
      const k = r.int(3, 9), A = tri(k), B = tri(k + 1);
      let X, a, b;
      for (;;) {
        a = r.int(2, 8); b = r.int(a + 1, 9); X = a * a + b * b;
        let ways = 0; for (let i = 1; i * i < X; i++) for (let j = i; j * j < X; j++) if (i * i + j * j === X) ways++;
        if (ways === 1) break;
      }
      const sqs = Array.from({ length: 12 }, (_, i) => (i + 1) ** 2).filter((v) => v < X);
      return { calc: false, parts: [
        { q: 'The ' + F.ord(k) + ' triangular number is ' + A + ' and the ' + F.ord(k + 1) + ' is ' + B + '. Work out ' + A + ' + ' + B + '. What type of number is the answer?', a: (A + B) + ', a square number (' + (k + 1) + ' × ' + (k + 1) + ')', w: [A + ' + ' + B + ' = ' + (A + B), (A + B) + ' = ' + (k + 1) + ' × ' + (k + 1) + ', so it is a square number'] },
        { q: 'Find two different square numbers that add up to ' + X + '.', a: a * a + ' + ' + b * b, w: ['Square numbers less than ' + X + ': ' + sqs.join(', '), 'Try ' + X + ' − each one: ' + X + ' − ' + b * b + ' = ' + a * a + ', which is ' + a + ' × ' + a] },
      ] };
    },
  });

  /** test a number for primes using ÷ 2, 3, 5, 7 */
  const primeW = (N) => {
    const w = [], ds = String(N).split('').reduce((s, c) => s + +c, 0);
    if (N % 2 === 0) return [N + ' is even: ' + N + ' = 2 × ' + N / 2];
    w.push(N + ' is odd, so it does not divide by 2');
    if (N % 3 === 0) { w.push('Digit sum ' + ds + ' is a multiple of 3: ' + N + ' = 3 × ' + N / 3); return w; }
    w.push('Digit sum ' + ds + ' is not a multiple of 3, so not ÷ 3');
    if (N % 5 === 0) { w.push('It ends in ' + (N % 10) + ': ' + N + ' = 5 × ' + N / 5); return w; }
    w.push('It does not end in 0 or 5, so not ÷ 5');
    if (N % 7 === 0) { w.push('Try 7: ' + N + ' = 7 × ' + N / 7); return w; }
    w.push('7 does not divide exactly either, so it is prime');
    return w;
  };
  const primeA = (N) => { if (isPrime(N)) return 'Yes: it does not divide by 2, 3, 5 or 7'; const f = factors(N); return 'No: ' + N + ' = ' + f[0] + ' × ' + N / f[0]; };

  topic('5.08.02', {
    title: 'Spotting prime numbers',
    notes: [
      'A **prime number** has exactly two factors: 1 and itself.',
      'Learn the primes up to 19: **2, 3, 5, 7, 11, 13, 17, 19**.',
      'To test a number up to 100, try ÷ 2, ÷ 3, ÷ 5 and ÷ 7. If none divide exactly, it is prime.',
      'Divisible by 3: the digits add up to a multiple of 3.',
    ],
    example: { q: 'Is 91 a prime number?', steps: ['91 is odd, so not ÷ 2', '9 + 1 = 10, not a multiple of 3, so not ÷ 3', 'It does not end in 0 or 5, so not ÷ 5', 'Try 7: 7 × 13 = 91'], a: 'No. 91 = 7 × 13, so it has more than two factors.' },
    tips: ['1 is **not** prime: it has only one factor. 2 is the only even prime.', 'Not every odd number is prime: think of 9, 15, 21 and 27.'],
    support: (r) => {
      const pr = r.shuffle([2, 3, 5, 7, 11, 13, 17, 19, 23, 29]).slice(0, r.int(2, 3));
      const nonp = r.shuffle([1, 4, 9, 15, 21, 25, 27, 12, 18, 20, 33, 35]).slice(0, 6 - pr.length);
      const nums = pr.concat(nonp).sort((a, b) => a - b);
      const X = r.pick([21, 27, 33, 39, 49, 57, 31, 37, 41, 43, 47, 53]);
      return { calc: false, parts: [
        { q: 'Which of these are prime numbers?   ' + nums.join(',   '), a: pr.sort((a, b) => a - b).join(', '), w: ['Not prime: ' + nums.filter((v) => !isPrime(v)).map((v) => (v === 1 ? '1 (only one factor)' : v + ' = ' + factors(v)[0] + ' × ' + v / factors(v)[0])).join(',  ')] },
        { q: 'Is ' + X + ' a prime number? Explain how you know.', a: primeA(X), w: primeW(X) },
      ] };
    },
    core: (r) => {
      const N = r.pick([51, 57, 63, 69, 77, 81, 87, 91, 93, 99, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97]);
      const lo = r.pick([20, 30, 40, 50, 60, 70, 80]), hi = lo + 20, ps = primesIn(lo, hi);
      return { calc: false, parts: [
        { q: 'Is ' + N + ' a prime number? Explain how you know.', a: primeA(N), w: primeW(N) },
        { q: 'List all the prime numbers between ' + lo + ' and ' + hi + '.', a: ps.join(', '), w: ['Cross out evens, numbers ending in 5, then multiples of 3 and 7'] },
      ] };
    },
    extend: (r) => {
      let lo, ps, P, S;
      for (;;) {
        lo = r.pick([20, 30, 40, 50, 60, 70]); ps = primesIn(lo, lo + 20);
        const ds = (v) => String(v).split('').reduce((s, c) => s + +c, 0);
        const ok = ps.filter((p) => ps.filter((q) => ds(q) === ds(p)).length === 1);
        if (ok.length) { P = r.pick(ok); S = ds(P); break; }
      }
      const N = r.pick([20, 24, 26, 28, 30, 32, 34, 36, 38, 40]);
      const gp = []; for (const p of primesIn(2, N / 2)) if (isPrime(N - p)) gp.push(p + ' + ' + (N - p));
      return { calc: false, parts: [
        { q: 'I am a prime number between ' + lo + ' and ' + (lo + 20) + '. My digits add up to ' + S + '. What number am I?', a: String(P), w: ['Primes between ' + lo + ' and ' + (lo + 20) + ': ' + ps.join(', '), 'Only ' + P + ' has a digit sum of ' + S] },
        { q: 'Find two prime numbers that add up to ' + N + '. Is there more than one way?', a: 'Any one of: ' + gp.join(',  ') + '. Yes, there are ' + gp.length + ' ways.', w: ['Try each prime p and check whether ' + N + ' − p is prime'] },
      ] };
    },
  });

  /** describe a sequence that starts at a and changes by d */
  const desc = (a, d) => 'Start at ' + n(a) + ' and ' + (d > 0 ? 'add ' : 'subtract ') + n(Math.abs(d)) + ' each time';
  const seqOf = (a, d, k) => Array.from({ length: k }, (_, i) => a + i * d);

  topic('5.08.03', {
    title: 'Describing linear number patterns',
    notes: [
      'In a **linear** sequence the numbers go up or down by the **same amount** each time.',
      'That amount is the **difference**. Ascending means going up; descending means going down.',
      'Describe it by saying where it **starts** and what you **add or subtract** each time.',
      'Check the difference between **every** pair of terms, not just the first two.',
    ],
    example: { q: 'Describe the sequence 50, 43, 36, 29, 22.', steps: ['Differences: 50 − 43 = 7, 43 − 36 = 7, 36 − 29 = 7, 29 − 22 = 7', 'The difference is always 7 and the numbers go down'], a: 'Start at 50 and subtract 7 each time.' },
    tips: ['Do not decide the rule from the first two numbers only. Check it works all the way along.', 'Say whether you **add** or **subtract**: going down means subtract.'],
    support: (r) => {
      const a = r.int(1, 12), d = r.int(2, 9), b = r.int(40, 90), e = r.int(3, 9);
      return { calc: false, q: 'Describe each sequence.', parts: [
        { q: seqOf(a, d, 5).join(', '), a: desc(a, d), w: ['The difference is ' + d + ' each time, going up'] },
        { q: seqOf(b, -e, 5).join(', '), a: desc(b, -e), w: ['The difference is ' + e + ' each time, going down'] },
      ] };
    },
    core: (r) => {
      const a = r.int(1, 10) * 50, d = r.pick([20, 25, 30, 40, 50, 150]);
      const s = seqOf(a, d, 5).map((v) => n(v / 100));
      const kind = r.int(0, 2), st = r.int(2, 6);
      let t, ans, w;
      if (kind === 0) { const dd = r.int(3, 9); t = seqOf(st, dd, 5); ans = 'Yes: the difference is always ' + dd; w = ['Differences: ' + dd + ', ' + dd + ', ' + dd + ', ' + dd]; }
      else if (kind === 1) { t = [st, st * 2, st * 4, st * 8, st * 16]; ans = 'No: the differences are ' + st + ', ' + 2 * st + ', ' + 4 * st + ' and ' + 8 * st + ', not all the same'; w = ['The numbers double each time']; }
      else { t = [st, st + 1, st + 3, st + 6, st + 10]; ans = 'No: the differences are 1, 2, 3 and 4, not all the same'; w = ['The difference grows by 1 each time']; }
      return { calc: false, parts: [
        { q: 'Describe the sequence ' + s.join(', '), a: desc(a / 100, d / 100), w: ['Differences: ' + n(d / 100) + ' each time, going up'] },
        { q: 'Is ' + t.join(', ') + ' a linear sequence? Explain.', a: ans, w },
      ] };
    },
    extend: (r) => {
      const a = r.int(2, 20), d = r.int(3, 12), jumps = r.pick([3, 4]), last = a + jumps * d;
      const gaps = Array(jumps - 1).fill('__');
      const b = r.int(2, 15), e = r.int(3, 9), pos = r.int(2, 4), err = r.pick([-1, 1, 2, 10, -10].filter((x) => b + pos * e + x > 0));
      const s = seqOf(b, e, 5), wrong = s.slice(); wrong[pos] += err;
      return { calc: false, parts: [
        { q: 'A linear sequence goes ' + a + ', ' + gaps.join(', ') + ', ' + last + '. Find the missing terms and describe the sequence.', a: seqOf(a, d, jumps + 1).slice(1, jumps).join(', ') + ';  ' + desc(a, d), w: [last + ' − ' + a + ' = ' + (last - a) + ' over ' + jumps + ' jumps', (last - a) + ' ÷ ' + jumps + ' = ' + d + ', so add ' + d] },
        { q: r.name() + ' writes the first five terms of the sequence that starts at ' + b + ' and adds ' + e + ' each time:\n' + wrong.join(', ') + '\nWhich term is wrong? What should it be?', a: 'The ' + F.ord(pos + 1) + ' term: ' + wrong[pos] + ' should be ' + s[pos], w: ['Correct sequence: ' + s.join(', ')] },
      ] };
    },
  });

  topic('5.08.04', {
    title: 'Finding the next terms',
    notes: [
      'Find the **difference**, check it works all the way along, then keep using it.',
      'Next term = last term + difference (or − if the sequence goes down).',
      'For a term far along, **count the jumps**: from the 1st to the 15th term there are 14 jumps.',
      'Any term = first term + (position − 1) × difference.',
    ],
    example: { q: 'A sequence begins 3, 7, 11, 15, ... Find the next two terms and the 15th term.', steps: ['The difference is 4 each time', 'Next two terms: 15 + 4 = 19, 19 + 4 = 23', '1st to 15th term: 15 − 1 = 14 jumps of 4', '3 + 14 × 4 = 3 + 56 = 59'], a: 'Next terms 19 and 23;  15th term = 59' },
    tips: ['To reach the 15th term you make **14** jumps, not 15.', 'For missing terms, divide the gap by the number of jumps, not the number of terms.'],
    support: (r) => {
      const a = r.int(1, 15), d = r.int(2, 9), b = r.int(50, 99), e = r.int(3, 9);
      const s1 = seqOf(a, d, 6), s2 = seqOf(b, -e, 6);
      return { calc: false, q: 'Find the next two terms in each sequence.', parts: [
        { q: s1.slice(0, 4).join(', ') + ', ...', a: s1[4] + ' and ' + s1[5], w: ['Add ' + d + ': ' + s1[3] + ' + ' + d + ' = ' + s1[4] + ', ' + s1[4] + ' + ' + d + ' = ' + s1[5]] },
        { q: s2.slice(0, 4).join(', ') + ', ...', a: s2[4] + ' and ' + s2[5], w: ['Subtract ' + e + ': ' + s2[3] + ' − ' + e + ' = ' + s2[4] + ', ' + s2[4] + ' − ' + e + ' = ' + s2[5]] },
      ] };
    },
    core: (r) => {
      const a = r.int(80, 120), e = r.int(4, 12), s = seqOf(a, -e, 6);
      const b = r.int(2, 12), d = r.int(3, 9), N = r.pick([10, 12, 15, 20, 25]), T = b + (N - 1) * d;
      return { calc: false, parts: [
        { q: 'Find the next two terms:   ' + s.slice(0, 4).join(', ') + ', ...', a: s[4] + ' and ' + s[5], w: ['Subtract ' + e + ' each time'] },
        { q: 'A sequence begins ' + seqOf(b, d, 4).join(', ') + ', ... Find the ' + F.ord(N) + ' term.', a: String(T), w: ['The difference is ' + d, '1st to ' + F.ord(N) + ' term: ' + (N - 1) + ' jumps', b + ' + ' + (N - 1) + ' × ' + d + ' = ' + b + ' + ' + (N - 1) * d + ' = ' + T] },
      ] };
    },
    extend: (r) => {
      const a = r.int(2, 30), d = r.int(3, 11), j = r.pick([3, 4]), L = a + j * d;
      const b = r.int(3, 12), e = r.int(4, 9), k = r.int(10, 30), yes = r.chance(0.5), X = b + k * e + (yes ? 0 : r.int(1, e - 1));
      return { calc: false, parts: [
        { q: 'The sequence ' + a + ', ' + Array(j - 1).fill('__').join(', ') + ', ' + L + ' goes up by the same amount each time. Find the missing terms.', a: seqOf(a, d, j + 1).slice(1, j).join(', '), w: [L + ' − ' + a + ' = ' + (L - a) + ' over ' + j + ' jumps', (L - a) + ' ÷ ' + j + ' = ' + d + ', so add ' + d + ' each time'] },
        { q: 'A sequence begins ' + seqOf(b, e, 4).join(', ') + ', ... Is ' + X + ' in the sequence? Explain.', a: yes ? 'Yes: it is the ' + F.ord(k + 1) + ' term' : 'No: ' + (X - b) + ' is not a multiple of ' + e, w: [X + ' − ' + b + ' = ' + (X - b), yes ? (X - b) + ' ÷ ' + e + ' = ' + k + ' jumps exactly' : (X - b) + ' ÷ ' + e + ' = ' + Math.floor((X - b) / e) + ' r ' + (X - b) % e + ', not a whole number of jumps'] },
      ] };
    },
  });

  topic('5.08.05', {
    title: 'Multiples, factors and factor pairs',
    notes: [
      '**Multiples** of a number are in its times table: 6, 12, 18, 24, ... for 6.',
      'A **factor** divides into a number exactly. A **factor pair** multiplies to make it: 4 × 9 = 36.',
      'Find factor pairs with a **T**: test 1, 2, 3, ... in order. Stop when the next number is already in the T.',
      '**Common factors** are factors that two numbers share.',
    ],
    example: { q: 'Find all the factor pairs of 36. Then find the common factors of 36 and 24.', steps: ['Test 1, 2, 3, ...: 1 × 36, 2 × 18, 3 × 12, 4 × 9, 6 × 6', 'Factors of 36: 1, 2, 3, 4, 6, 9, 12, 18, 36', 'Factors of 24: 1, 2, 3, 4, 6, 8, 12, 24'], a: 'Common factors: 1, 2, 3, 4, 6, 12' },
    tips: ['**F**actors are **F**ew (they fit inside). **M**ultiples are **M**any (they go on for ever).', 'Do not forget 1 and the number itself. A square number has a pair like 8 × 8: 8 counts once, so it has an odd number of factors.', 'Quick tests: ÷3 or ÷9 if the digit sum is; ÷4 if the last two digits are; ÷6 if ÷2 and ÷3.'],
    support: (r) => {
      const k = r.int(3, 12), N = r.pick([12, 16, 18, 20, 24, 28, 30, 32, 40]);
      return { calc: false, parts: [
        { q: 'Write down the first five multiples of ' + k + '.', a: multiples(k, 5).join(', '), w: [k + ' × 1, ' + k + ' × 2, ... , ' + k + ' × 5'] },
        { q: 'List all the factors of ' + N + '.', a: factorList(N).join(', '), w: ['Factor pairs: ' + pairsOf(N).join(',  ')] },
      ] };
    },
    core: (r) => {
      const N = r.pick([36, 40, 42, 45, 48, 56, 60, 64, 72, 80, 84, 90, 96, 100]);
      let A, B; do { A = r.int(12, 60); B = r.int(12, 60); } while (A >= B || gcd(A, B) < 4 || B % A === 0);
      const fa = factorList(A), fb = factorList(B), com = fa.filter((x) => fb.includes(x));
      return { calc: false, parts: [
        { q: 'Find all the factor pairs of ' + N + '.', a: pairsOf(N).join(',  '), w: ['Test 1, 2, 3, ... in order and stop when the pairs meet'] },
        { q: 'Find the common factors of ' + A + ' and ' + B + '.', a: com.join(', '), w: ['Factors of ' + A + ': ' + fa.join(', '), 'Factors of ' + B + ': ' + fb.join(', ')] },
      ] };
    },
    extend: (r) => {
      let a, b, l; do { a = r.int(2, 9); b = r.int(2, 9); l = lcm(a, b); } while (a >= b || b % a === 0 || l < 12 || l > 40);
      const m = r.int(2, 4), t = m * l, r1 = r.int(1, l - 2), r2 = r.int(1, l - 1 - r1);
      const S = r.pick([16, 25, 36, 49, 64, 81, 100]), ps = pairsOf(S), nf = factorList(S).length;
      return { calc: false, parts: [
        { q: 'I am a multiple of ' + a + ' and a multiple of ' + b + '. I am between ' + (t - r1) + ' and ' + (t + r2) + '. What number am I?', a: String(t), w: ['Multiples of both ' + a + ' and ' + b + ': ' + multiples(l, m + 1).join(', '), 'Only ' + t + ' is between ' + (t - r1) + ' and ' + (t + r2)] },
        { q: 'Find all the factor pairs of ' + S + '. Explain why ' + S + ' has an odd number of factors.', a: ps.join(',  ') + '. One pair is ' + Math.sqrt(S) + ' × ' + Math.sqrt(S) + ', and ' + Math.sqrt(S) + ' only counts once, so it has ' + nf + ' factors.', w: ['Factors: ' + factorList(S).join(', ')] },
      ] };
    },
  });

  const lcmW = (a, b) => { const L = lcm(a, b); return ['Multiples of ' + a + ': ' + multiples(a, L / a).join(', '), 'Multiples of ' + b + ': ' + multiples(b, L / b).join(', ')]; };
  const hcfW = (a, b) => ['Factors of ' + a + ': ' + factorList(a).join(', '), 'Factors of ' + b + ': ' + factorList(b).join(', ')];

  topic('5.08.06', {
    title: 'LCM and HCF',
    notes: [
      'The **LCM** (lowest common multiple) is the smallest number in **both** times tables.',
      'The **HCF** (highest common factor) is the biggest number that divides into **both**.',
      'LCM: list the multiples of both. The first one they share is the LCM.',
      'HCF: list the factors of both. The largest one they share is the HCF.',
    ],
    example: { q: 'Find the LCM and the HCF of 15 and 20.', steps: ['Multiples of 15: 15, 30, 45, 60.  Multiples of 20: 20, 40, 60', 'First shared multiple: 60', 'Factors of 15: 1, 3, 5, 15.  Factors of 20: 1, 2, 4, 5, 10, 20', 'Largest shared factor: 5'], a: 'LCM = 60 and HCF = 5' },
    tips: ['The LCM is big (at least the larger number). The HCF is small (at most the smaller number). If not, you have mixed them up.'],
    support: (r) => {
      let a, b; do { a = r.int(2, 12); b = r.int(2, 12); } while (a >= b || b % a === 0 || lcm(a, b) > 60);
      let c, d; do { c = r.int(6, 30); d = r.int(6, 30); } while (c >= d || d % c === 0 || gcd(c, d) < 2);
      return { calc: false, parts: [
        { q: 'Find the LCM of ' + a + ' and ' + b + '.', a: String(lcm(a, b)), w: lcmW(a, b) },
        { q: 'Find the HCF of ' + c + ' and ' + d + '.', a: String(gcd(c, d)), w: hcfW(c, d) },
      ] };
    },
    core: (r) => {
      let a, b; do { [a, b] = pair(r, 8, 40); } while (lcm(a, b) > 150);
      return { calc: false, q: 'For the numbers ' + a + ' and ' + b + ':', parts: [
        { q: 'Find the LCM.', a: String(lcm(a, b)), w: lcmW(a, b) },
        { q: 'Find the HCF.', a: String(gcd(a, b)), w: hcfW(a, b) },
      ] };
    },
    extend: (r) => {
      let a, b; do { a = r.int(4, 12); b = r.int(4, 12); } while (a >= b || b % a === 0 || gcd(a, b) < 2 || lcm(a, b) > 72);
      const [it1, it2] = r.pick([['pencils', 'rubbers'], ['buns', 'sausages'], ['cups', 'plates'], ['red beads', 'blue beads']]);
      let X, Y; do { X = r.int(12, 60); Y = r.int(12, 60); } while (X >= Y || gcd(X, Y) < 3 || Y % X === 0);
      const H = gcd(X, Y), L = lcm(a, b), [c1, c2] = r.pick([['apples', 'pears'], ['pens', 'pencils'], ['stickers', 'badges']]);
      return { calc: false, parts: [
        { q: it1[0].toUpperCase() + it1.slice(1) + ' come in packs of ' + a + ' and ' + it2 + ' in packs of ' + b + '. What is the smallest number of each you can buy to have the same number of ' + it1 + ' and ' + it2 + '? How many packs of each is that?', a: L + ' of each: ' + L / a + ' packs of ' + it1 + ' and ' + L / b + ' packs of ' + it2, w: lcmW(a, b).concat(['LCM = ' + L]) },
        { q: 'There are ' + X + ' ' + c1 + ' and ' + Y + ' ' + c2 + '. They are put into identical bags with none left over. What is the greatest number of bags? What goes in each bag?', a: H + ' bags, each with ' + X / H + ' ' + c1 + ' and ' + Y / H + ' ' + c2, w: hcfW(X, Y).concat(['HCF = ' + H, X + ' ÷ ' + H + ' = ' + X / H + ',  ' + Y + ' ÷ ' + H + ' = ' + Y / H]) },
      ] };
    },
  });

  topic('5.08.07', {
    title: 'Prime factor trees',
    notes: [
      'Every whole number bigger than 1 can be written as **primes multiplied together**.',
      'In a factor tree, split the number into a factor pair. Keep splitting until **every branch ends in a prime**.',
      'Write the primes in order, smallest first. Use **index notation** for repeats: 2 × 2 × 2 = 2^3.',
      'Check by multiplying the primes back together.',
    ],
    example: {
      q: 'Write 120 as a product of its prime factors, using index notation.',
      steps: ['120 = 12 × 10', '12 = 3 × 4, then 4 = 2 × 2.  10 = 2 × 5', 'In order: 2 × 2 × 2 × 3 × 5.  Check: 8 × 3 × 5 = 120'],
      a: '120 = 2 × 2 × 2 × 3 × 5 = 2^3 × 3 × 5',
      diagram: { h: 26, draw: (d) => {
        const node = (s, x, y, ring) => { d.text(s, x, y, { size: 9, align: 'center' }); if (ring) d.circle(x, y, 2.4); };
        const ln = (x1, y1, x2, y2) => d.line(x1, y1 + 2, x2, y2 - 2.4);
        node('120', 30, 2.5); node('12', 18, 9.5); node('10', 42, 9.5);
        node('3', 11, 16.5, 1); node('4', 25, 16.5); node('2', 37, 16.5, 1); node('5', 48, 16.5, 1);
        node('2', 20, 23.5, 1); node('2', 30, 23.5, 1);
        ln(30, 2.5, 18, 9.5); ln(30, 2.5, 42, 9.5); ln(18, 9.5, 11, 16.5); ln(18, 9.5, 25, 16.5); ln(42, 9.5, 37, 16.5); ln(42, 9.5, 48, 16.5); ln(25, 16.5, 20, 23.5); ln(25, 16.5, 30, 23.5);
      } },
    },
    tips: ['Do not stop a branch at 4, 6 or 9. Keep going until every branch is prime.', '1 is not prime, so never write it in a factor tree.'],
    support: (r) => {
      const a = gen(r, 12, 40, 3); let b; do { b = gen(r, 30, 60, 3); } while (b === a);
      return { calc: false, q: 'Write each number as a product of its prime factors.', parts: [
        { q: String(a), a: a + ' = ' + prod(factors(a)), w: treeW(a) },
        { q: String(b), a: b + ' = ' + prod(factors(b)), w: treeW(b) },
      ] };
    },
    core: (r) => {
      let v; do { v = gen(r, 60, 200, 4); } while (!hasRepeat(v) || v === 120); // 120 is the worked example
      return { calc: false, q: 'Use a factor tree to write ' + v + ' as a product of its prime factors. Give your answer in index notation.', a: v + ' = ' + prod(factors(v)) + ' = ' + idx(v), w: treeW(v).concat(['In order: ' + prod(factors(v)) + ' = ' + idx(v)]) };
    },
    extend: (r) => {
      const v = gen(r, 200, 600, 5);
      const c = r.pick([4, 6, 9, 10, 15]); let p, q; do { p = r.pick([2, 3, 5, 7]); q = r.pick([2, 3, 5, 7]); } while (p > q);
      const N = p * q * c, nm = r.name();
      return { calc: false, parts: [
        { q: 'Write ' + v + ' as a product of its prime factors, using index notation.', a: v + ' = ' + idx(v), w: treeW(v).concat([prod(factors(v)) + ' = ' + idx(v)]) },
        { q: nm + ' says ' + N + ' = ' + p + ' × ' + q + ' × ' + c + ' as a product of prime factors. Explain the mistake and write the correct answer.', a: c + ' is not prime (' + c + ' = ' + prod(factors(c)) + '), so ' + N + ' = ' + prod(factors(N)), w: ['Keep splitting until every branch is prime'] },
      ] };
    },
  });

  const VENN_EX = { h: 32, draw: (d) => drawVenn(d, '30', '45', [2], [3, 5], [3], 60) };
  const vennW = (a, b, V) => [a + ' = ' + prod(V.fa) + ',   ' + b + ' = ' + prod(V.fb), 'Overlap: ' + prod(V.both) + ';  only ' + a + ': ' + list(V.onlyA) + ';  only ' + b + ': ' + list(V.onlyB)];

  topic('5.08.08', {
    title: 'Venn diagrams for LCM and HCF',
    notes: [
      'Write both numbers as products of primes. **Shared** primes go in the **overlap**; the rest go in the outer parts.',
      '**HCF** = multiply the primes in the overlap.',
      '**LCM** = multiply **all** the primes in the diagram. Check: HCF × LCM = the two numbers multiplied.',
    ],
    example: { q: 'Use a Venn diagram to find the HCF and LCM of 30 and 45.', steps: ['30 = 2 × 3 × 5,   45 = 3 × 3 × 5', 'Shared 3 and 5 in the overlap; 2 and 3 outside', 'HCF = 3 × 5.   LCM = 2 × 3 × 5 × 3'], a: 'HCF = 15 and LCM = 90', diagram: VENN_EX },
    tips: ['Put each matched pair of primes in the overlap **once**. Any left over stay outside: 45 has a second 3, so it goes on the 45 side.'],
    support: (r) => {
      const [a, b] = pair(r, 12, 60), V = venn(a, b);
      return { calc: false, q: 'The Venn diagram shows the prime factors of ' + a + ' and ' + b + '.', diagram: { w: 60, h: 34, draw: (d) => drawVenn(d, String(a), String(b), V.onlyA, V.both, V.onlyB) }, parts: [
        { q: 'Find the HCF of ' + a + ' and ' + b + '.', a: String(gcd(a, b)), w: ['Multiply the overlap: ' + (V.both.length > 1 ? prod(V.both) + ' = ' : '') + gcd(a, b)] },
        { q: 'Find the LCM of ' + a + ' and ' + b + '.', a: String(lcm(a, b)), w: ['Multiply everything: ' + prod(V.onlyA.concat(V.both, V.onlyB)) + ' = ' + lcm(a, b)] },
      ] };
    },
    core: (r) => {
      const [a, b] = pair(r, 20, 100), V = venn(a, b);
      return { calc: false, q: 'Use a Venn diagram to find the HCF and LCM of ' + a + ' and ' + b + '.', diagram: { w: 60, h: 34, draw: (d) => drawVenn(d, String(a), String(b), [], [], []) }, parts: [
        { q: 'Write ' + a + ' and ' + b + ' as products of prime factors.', a: a + ' = ' + prod(V.fa) + ',  ' + b + ' = ' + prod(V.fb), w: treeW(a).concat(treeW(b)) },
        { q: 'Put the primes in the Venn diagram. Find the HCF and the LCM.', a: 'HCF = ' + gcd(a, b) + ',  LCM = ' + lcm(a, b), w: [vennW(a, b, V)[1], 'HCF = ' + (V.both.length > 1 ? prod(V.both) + ' = ' : '') + gcd(a, b), 'LCM = ' + prod(V.onlyA.concat(V.both, V.onlyB)) + ' = ' + lcm(a, b)] },
      ] };
    },
    extend: (r) => {
      let a, b; do { [a, b] = pair(r, 6, 40); } while (lcm(a, b) > 120);
      const V = venn(a, b), L = lcm(a, b);
      let h, m, k; do { h = r.int(2, 6); m = r.int(2, 7); k = r.int(2, 7); } while (m === k || gcd(m, k) !== 1 || h * m * k > 120);
      return { calc: false, parts: [
        { q: 'One lighthouse flashes every ' + a + ' seconds. Another flashes every ' + b + ' seconds. They flash together now. After how many seconds will they next flash together? Use prime factors.', a: L + ' seconds', w: vennW(a, b, V).concat(['LCM = ' + prod(V.onlyA.concat(V.both, V.onlyB)) + ' = ' + L]) },
        { q: 'Two numbers have an HCF of ' + h + ' and an LCM of ' + h * m * k + '. One of the numbers is ' + h * m + '. Find the other number.', a: String(h * k), w: ['Think of the Venn diagram. The overlap multiplies to the HCF: ' + h, 'LCM = everything in the diagram = ' + h * m + ' × the primes only in the other number', 'Only in the other number: ' + h * m * k + ' ÷ ' + h * m + ' = ' + k, 'Other number = overlap × its own part = ' + h + ' × ' + k + ' = ' + h * k, 'Check: HCF × LCM = ' + h + ' × ' + h * m * k + ' = ' + h * h * m * k + ' = ' + h * m + ' × ' + h * k + ' ✓'] },
      ] };
    },
  });
})();
