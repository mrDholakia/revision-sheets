/* Year 6 · Unit 6.08 Further Algebra */
(function () {
  const { topic, fmt: F } = RS;
  const n = F.n;

  /** nth term an + c as text */
  const nth = (a, c) => F.expr([[a, 'n'], [c, '']]);
  /** nth term written with the constant first when the difference is negative: 43 − 3n */
  const nthDown = (a, c) => (a < 0 ? n(c) + ' − ' + F.term(-a, 'n') : nth(a, c));

  topic('6.08.01', {
    title: 'Solving equations by balancing',
    notes: [
      'An equation is like a **balanced scale**: whatever you do to one side, do to the other.',
      'Undo in **reverse order**: undo the + or − first, then the × or ÷.',
      'With a bracket, **divide first**: for 3(x + 2) = 21, ÷ 3 both sides to get x + 2 = 7.',
      'Check by substituting your answer into the **original** equation.',
    ],
    example: { q: 'Solve 4(n + 5) = 36', steps: ['÷ 4 both sides (divide first):  n + 5 = 9', '− 5 both sides:  n = 4', 'Check: 4 × (4 + 5) = 4 × 9 = 36 ✓'], a: 'n = 4' },
    tips: ['Undo the + or − before the × or ÷: for 4n + 7 = 31, subtract 7 first (4n = 24), then divide by 4.', 'Write what you do to both sides on each line, e.g. “− 7 both sides”.', 'Letter on both sides? Take away the smaller letter term: 3x + 12 = x + 20 → 2x + 12 = 20.'],
    support: (r) => {
      const a = r.int(3, 15), x1 = r.int(4, 20), k = r.int(2, 9), x2 = r.int(2, 12), m = r.int(2, 6), c = r.int(1, 12), x3 = r.int(2, 10);
      return { calc: false, q: 'Solve', parts: [
        { q: 'x + ' + a + ' = ' + (x1 + a), a: 'x = ' + x1, w: ['− ' + a + ' both sides'] },
        { q: k + 'y = ' + k * x2, a: 'y = ' + x2, w: ['÷ ' + k + ' both sides'] },
        { q: m + 'n + ' + c + ' = ' + (m * x3 + c), a: 'n = ' + x3, w: ['− ' + c + ':  ' + m + 'n = ' + m * x3, '÷ ' + m + ':  n = ' + x3] },
      ] };
    },
    core: (r) => {
      const a = r.int(3, 9), x = r.int(3, 12), s = r.int(2, Math.min(15, a * x - 2));
      const k = r.int(2, 6), bb = r.int(1, 9), y = r.int(2, 10);
      return { calc: false, q: 'Solve', parts: [
        { q: a + 'x − ' + s + ' = ' + n(a * x - s), a: 'x = ' + x, w: ['+ ' + s + ' both sides:  ' + a + 'x = ' + a * x, '÷ ' + a + ' both sides:  x = ' + x, 'Check: ' + a + ' × ' + x + ' − ' + s + ' = ' + n(a * x - s) + ' ✓'] },
        { q: k + '(y + ' + bb + ') = ' + k * (y + bb), a: 'y = ' + y, w: ['÷ ' + k + ' both sides:  y + ' + bb + ' = ' + (y + bb), '− ' + bb + ' both sides:  y = ' + y] },
      ] };
    },
    extend: (r) => {
      const x = r.int(2, 9), c = r.int(1, 4), a = r.int(c + 2, c + 5), bb = r.int(1, 12);
      const d = (a - c) * x + bb; // a x + b = c x + d
      const q = r.int(2, 5), s = r.int(2, 9), y = q * r.int(2, 8);
      return { calc: false, q: 'Solve', parts: [
        { q: a + 'x + ' + bb + ' = ' + F.term(c, 'x') + ' + ' + d, a: 'x = ' + x, w: ['− ' + F.term(c, 'x') + ' both sides (the smaller letter term):  ' + (a - c) + 'x + ' + bb + ' = ' + d, '− ' + bb + ':  ' + (a - c) + 'x = ' + (a - c) * x, '÷ ' + (a - c) + ':  x = ' + x] },
        { q: '{y|' + q + '} − ' + s + ' = ' + n(y / q - s), a: 'y = ' + y, w: ['+ ' + s + ' both sides:  {y|' + q + '} = ' + y / q, '× ' + q + ' both sides:  y = ' + y] },
      ] };
    },
  });

  topic('6.08.02', {
    title: 'Writing missing number problems as equations',
    notes: [
      'Say what your letter stands for: "Let n be my number."',
      'Turn the words into symbols: "double" is 2n, "three more than" is + 3, "a quarter of n" is {n|4}.',
      'Write the equation, **solve** it, then answer the question in words.',
      'Check that your answer works in the story.',
    ],
    example: { q: 'Ben is 3 times as old as his sister. Their ages add up to 24. Let s be the sister\u2019s age. How old is each child?', steps: ['s + 3s = 24, so 4s = 24', '÷ 4 both sides:  s = 6', 'Ben is 3s = 3 × 6 = 18.  Check: 6 + 18 = 24 ✓'], a: 'The sister is 6 and Ben is 18.' },
    tips: ['"5 less than n" is n − 5, not 5 − n.', 'Treat a missing-number box like a letter: 250 − ☐ = 180 is 250 − n = 180.'],
    support: (r) => {
      const a = r.int(3, 15), x = r.int(4, 20), k = r.int(3, 9), y = r.int(3, 12);
      return { calc: false, q: 'Write an equation for each problem, then solve it.', parts: [
        { q: 'I think of a number and add ' + a + '. The answer is ' + (x + a) + '.', a: 'n + ' + a + ' = ' + (x + a) + ',  n = ' + x, w: ['Let n be my number', '− ' + a + ' both sides'] },
        { q: k + ' times a number is ' + k * y + '.', a: k + 'n = ' + k * y + ',  n = ' + y, w: ['÷ ' + k + ' both sides'] },
      ] };
    },
    core: (r) => {
      const m = r.int(3, 8), s = r.int(2, 12), x = r.int(4, 12), tot = m * x - s;
      const nm = r.name(), packs = r.int(3, 6), per = r.int(6, 15), loose = r.int(2, 9), all = packs * per + loose;
      return { calc: false, parts: [
        { q: 'I think of a number, multiply it by ' + m + ' and subtract ' + s + '. The answer is ' + tot + '. Write an equation and solve it to find my number.', a: 'n = ' + x, w: ['Let n be my number:  ' + m + 'n − ' + s + ' = ' + tot, '+ ' + s + ':  ' + m + 'n = ' + m * x, '÷ ' + m + ':  n = ' + x] },
        { q: nm + ' has ' + packs + ' packs of cards with the same number in each, and ' + loose + ' loose cards. ' + nm + ' has ' + all + ' cards altogether. Write an equation and solve it to find how many cards are in a pack.', a: per + ' cards in a pack', w: ['Let c be the number in a pack:  ' + packs + 'c + ' + loose + ' = ' + all, '− ' + loose + ':  ' + packs + 'c = ' + packs * per, '÷ ' + packs + ':  c = ' + per] },
      ] };
    },
    extend: (r) => {
      const [nm1, nm2] = r.shuffle(['Amara', 'Ben', 'Chloe', 'Dev', 'Ella', 'Finn', 'Grace', 'Hari']).slice(0, 2);
      const k = r.int(2, 5), x = r.int(4, 15), tot = (k + 1) * x;
      const n0 = r.int(5, 40), sum = 3 * n0 + 3;
      return { calc: false, parts: [
        { q: nm1 + ' has ' + k + ' times as many stickers as ' + nm2 + '. Together they have ' + tot + ' stickers. How many does ' + nm1 + ' have?', a: k * x + ' stickers', w: ['Let ' + nm2 + ' have s stickers, so ' + nm1 + ' has ' + k + 's', 's + ' + k + 's = ' + tot + ',  so ' + (k + 1) + 's = ' + tot, 's = ' + x + ', so ' + nm1 + ' has ' + k + ' × ' + x + ' = ' + k * x] },
        { q: 'Three consecutive numbers add up to ' + sum + '. Write an equation and solve it to find the numbers.', a: n0 + ', ' + (n0 + 1) + ', ' + (n0 + 2), w: ['Let the numbers be n, n + 1, n + 2', '3n + 3 = ' + sum, '3n = ' + (sum - 3) + ',  n = ' + n0] },
      ] };
    },
  });

  topic('6.08.03', {
    title: 'Linear sequences and the nth term',
    notes: [
      'In a **linear sequence** the terms go up (or down) by the **same amount** each time.',
      'The **term-to-term rule** tells you how to get the next term: "add 3".',
      'The **nth term** (position-to-term rule) gives any term from its position n. Use **DINO**: **DI**fference × **N**, then add the **O**ne before (first term − difference).',
      'Check the nth term by putting in n = 1, 2, 3.',
    ],
    example: { q: 'Find the nth term of 5, 9, 13, 17, … Then find the 30th term.', steps: ['DI: difference 9 − 5 = 4, so 4n', 'O: one before: 5 − 4 = 1', 'nth term = 4n + 1', '30th term = 4 × 30 + 1 = 121'], a: '4n + 1; the 30th term is 121' },
    tips: ['Not every sequence goes up: 50, 46, 42, … has a difference of −4, so its nth term is 54 − 4n.', 'The term-to-term rule and the nth term are different: "add 4" is not "4n".'],
    support: (r) => {
      const a = r.int(2, 9), c = r.int(1, 15), t = [0, 1, 2, 3].map((i) => c + a * i);
      const s = r.int(5, 30), d = r.int(2, 6);
      return { calc: false, parts: [
        { q: 'Here is a sequence: ' + t.join(', ') + ', …\nWrite the next two terms and the term-to-term rule.', a: (c + 4 * a) + ', ' + (c + 5 * a) + ';  add ' + a, w: ['The terms go up by ' + a + ' each time'] },
        { q: 'The first term of a sequence is ' + s + '. The rule is "add ' + d + '". Write the first four terms.', a: [0, 1, 2, 3].map((i) => s + d * i).join(', ') },
      ] };
    },
    core: (r) => {
      const a = r.int(2, 9), c = r.int(Math.max(-3, 1 - a), 10), t = [1, 2, 3, 4].map((i) => a * i + c);
      const p = r.int(2, 6), q = r.not(Math.max(-2, 1 - p), 9, [0]), k = r.pick([10, 20, 50, 100]);
      return { calc: false, parts: [
        { q: 'Find the nth term of ' + t.join(', ') + ', …', a: nth(a, c), w: ['Difference = ' + a + ', so ' + a + 'n', 'One before: ' + t[0] + ' − ' + a + ' = ' + n(c), 'nth term = ' + nth(a, c)] },
        { q: 'The nth term of a sequence is ' + nth(p, q) + '. Find the first three terms and the ' + F.ord(k) + ' term.', a: [1, 2, 3].map((i) => n(p * i + q)).join(', ') + ';  ' + F.ord(k) + ' term = ' + n(p * k + q), w: ['n = 1: ' + p + ' × 1 ' + F.signed(q) + ' = ' + n(p + q), F.ord(k) + ' term: ' + p + ' × ' + k + ' ' + F.signed(q) + ' = ' + n(p * k + q)] },
      ] };
    },
    extend: (r) => {
      const d = r.int(2, 6), first = r.int(5, 10) * d + r.int(1, d - 1), t = [0, 1, 2, 3].map((i) => first - d * i);
      const c0 = first + d;
      const a = r.int(3, 7); let c; do { c = r.int(-2, 6); } while (c === 0);
      let N; do { N = r.int(40, 99); } while ((N - c) % a === 0);
      const M = a * r.int(10, 20) + c;
      return { calc: false, parts: [
        { q: 'Find the nth term of ' + t.join(', ') + ', …', a: nthDown(-d, c0), w: ['Difference = ' + n(-d) + ', so ' + n(-d) + 'n', 'One before: ' + first + ' + ' + d + ' = ' + c0, 'nth term = ' + nthDown(-d, c0)] },
        { q: 'The nth term of a sequence is ' + nth(a, c) + '. Is ' + N + ' in the sequence? Is ' + M + '? Explain.', a: N + ': no, ' + a + 'n = ' + (N - c) + ' but ' + (N - c) + ' is not a multiple of ' + a + '.  ' + M + ': yes, ' + a + 'n = ' + (M - c) + ', so it is term number ' + (M - c) / a, w: [nth(a, c) + ' = ' + N + ' gives ' + a + 'n = ' + (N - c) + ', which is not a multiple of ' + a, nth(a, c) + ' = ' + M + ' gives ' + a + 'n = ' + (M - c) + ', so n = ' + (M - c) / a] },
      ] };
    },
  });

  topic('6.08.04', {
    title: 'Finding two unknowns',
    notes: [
      'An equation like a + b = 10 has **lots of answers**. List the pairs in order so you do not miss any.',
      '**One clue is not enough** to find two unknowns. You need two clues.',
      'Compare the two clues: what is **different**? That tells you what the difference is worth.',
      'Put that value back into one clue, then **check it fits both**.',
    ],
    example: { q: '3 pencils and 1 rubber cost 75p. 3 pencils and 4 rubbers cost £1.20. Find the cost of a rubber and of a pencil.', steps: ['Compare: 3 more rubbers cost 120p − 75p = 45p more', 'So 1 rubber costs 45 ÷ 3 = 15p', 'Replace: 3 pencils + 15p = 75p, so 3 pencils cost 60p and 1 pencil costs 60 ÷ 3 = 20p', 'Check: 3 × 20 + 4 × 15 = 120p ✓'], a: 'Rubber 15p, pencil 20p' },
    tips: ['A pair that fits one clue is not enough: 5 and 10 add up to 15 but differ by 5, not 3. Check **both** clues.', 'When listing pairs, start with the smallest value and work up in order.'],
    support: (r) => {
      const N = r.int(5, 9), M = r.int(12, 30), k = r.int(2, M - 2);
      const pairs = []; for (let a = 1; a < N; a++) pairs.push('(' + a + ', ' + (N - a) + ')');
      return { calc: false, parts: [
        { q: 'a and b are whole numbers bigger than 0, and a + b = ' + N + '. List all the possible pairs.', a: pairs.join(', '), w: ['Start with a = 1 and go up: b = ' + N + ' − a'] },
        { q: 'x + y = ' + M + ' and x = ' + k + '. Find y.', a: 'y = ' + (M - k), w: [M + ' − ' + k + ' = ' + (M - k)] },
      ] };
    },
    core: (r) => {
      const bb = r.int(2, 12), dd = r.int(1, 10), a = bb + dd, S = a + bb;
      const p = r.int(3, 12), q = r.int(2, 12), A = 2 * p + q, B = p + q;
      return { calc: false, parts: [
        { q: 'Two numbers add up to ' + S + ' and one is ' + dd + ' more than the other. Find the numbers.\n(a + b = ' + S + ' and a − b = ' + dd + ')', a: bb + ' and ' + a, w: ['(' + S + ' − ' + dd + ') ÷ 2 = ' + bb + ', so the numbers are ' + bb + ' and ' + a, 'Check: ' + a + ' + ' + bb + ' = ' + S + ' and ' + a + ' − ' + bb + ' = ' + dd + ' ✓'] },
        { q: '2p + q = ' + A + ' and p + q = ' + B + '. Find p and q.', a: 'p = ' + p + ', q = ' + q, w: ['Compare: the first clue has one more p and is ' + (A - B) + ' more', 'p = ' + (A - B) + ',  q = ' + B + ' − ' + p + ' = ' + q] },
      ] };
    },
    extend: (r) => {
      const pen = r.int(4, 15) * 10, rul = r.not(3, 12, [pen / 5]) * 5, np = r.int(2, 4), r1 = r.int(1, 2), r2 = r1 + r.int(1, 3);
      const X = np * pen + r1 * rul, Y = np * pen + r2 * rul;
      const N = 2 * r.int(5, 9); const pairs = []; for (let a = 1; a < N; a++) { const b = N - a; if (a < b && a % 2 === 1 && b % 2 === 1) pairs.push('(' + a + ', ' + b + ')'); }
      return { calc: false, parts: [
        { q: np + ' pens and ' + r1 + ' ruler' + (r1 > 1 ? 's' : '') + ' cost ' + X + 'p. ' + np + ' pens and ' + r2 + ' rulers cost ' + Y + 'p. Find the cost of one pen and one ruler.', a: 'Pen ' + pen + 'p, ruler ' + rul + 'p', w: ['Compare: ' + (r2 - r1) + ' more ruler' + (r2 - r1 > 1 ? 's cost ' : ' costs ') + (Y - X) + 'p more, so a ruler is ' + rul + 'p', np + ' pens = ' + X + ' − ' + r1 * rul + ' = ' + np * pen + 'p, so a pen is ' + pen + 'p', 'Check: ' + np * pen + ' + ' + r2 * rul + ' = ' + Y + ' ✓'] },
        { q: 'a and b are both positive odd numbers, a is smaller than b, and a + b = ' + N + '. List all the possible pairs.', a: pairs.join(', '), w: ['Try a = 1, 3, 5, … and find b = ' + N + ' − a'] },
      ] };
    },
  });
})();
