/* Year 8 · Unit 8.07 Quadratic Equations and Proof */
(function () {
  const { topic, fmt: F } = RS;
  const n = F.n, ex = F.expr;
  const pm = (s) => 'x = ±' + s;
  /** '(x + a)' or '(x − a)' */
  const br = (a, v = 'x') => '(' + ex([[1, v], [a, '']]) + ')';

  topic('8.07.01', {
    title: 'Solving x^2 = a',
    notes: [
      'Get x^2 **on its own**, then take the **square root** of both sides.',
      'A positive number has **two** square roots: x^2 = 25 gives x = 5 or x = −5. Write x = ±5.',
      'ax^2 = b: **divide by a first**, then square root.',
      'x^2 = a negative number has **no solution**, because a square cannot be negative.',
    ],
    example: { q: 'Solve 2x^2 + 7 = 79', steps: ['− 7:  2x^2 = 72', '÷ 2:  x^2 = 36', '√ both sides:  x = ±6', 'Check: 2 × 36 + 7 = 79 ✓ (and (−6)^2 = 36 too)'], a: 'x = 6 or x = −6' },
    tips: ['Do not forget the negative solution: (−6)^2 is also 36.', 'Undo + and − first, then ×, then square root last.'],
    support: (r) => {
      const s1 = r.int(2, 12), a = r.int(2, 5), s2 = r.int(2, 6), c = r.int(3, 20), s3 = r.int(2, 9);
      return { calc: false, parts: [
        { q: 'Solve x^2 = ' + s1 * s1, a: pm(s1), w: ['√' + s1 * s1 + ' = ' + s1 + ', and (−' + s1 + ')^2 = ' + s1 * s1 + ' too'] },
        { q: 'Solve ' + a + 'x^2 = ' + a * s2 * s2, a: pm(s2), w: ['÷ ' + a + ':  x^2 = ' + s2 * s2, 'x = ±' + s2] },
        { q: 'Solve x^2 + ' + c + ' = ' + (s3 * s3 + c), a: pm(s3), w: ['− ' + c + ':  x^2 = ' + s3 * s3, 'x = ±' + s3] },
      ] };
    },
    core: (r) => {
      const a = r.int(2, 5), s = r.int(2, 7), c = r.int(2, 30), d = a * s * s - c;
      const k = r.int(10, 30), m = r.int(1, k - 1);
      const q = r.pick([2, 3, 4, 5]), t = r.int(1, 3);
      return { calc: false, parts: [
        { q: 'Solve ' + a + 'x^2 − ' + c + ' = ' + n(d), a: pm(s), w: ['+ ' + c + ':  ' + a + 'x^2 = ' + a * s * s, '÷ ' + a + ':  x^2 = ' + s * s, 'x = ±' + s] },
        { q: 'Solve {x^2|' + q + '} = ' + q * t * t, a: pm(q * t), w: ['× ' + q + ':  x^2 = ' + q * q * t * t, 'x = ±' + q * t] },
        { q: 'Explain why x^2 + ' + k + ' = ' + m + ' has no solution.', a: 'x^2 = ' + n(m - k) + ', but a square cannot be negative, so there is no solution.', w: ['− ' + k + ':  x^2 = ' + n(m - k)] },
      ] };
    },
    extend: (r) => {
      let p, q, s, c, d;
      do { p = r.int(4, 7); q = r.int(1, p - 1); s = r.int(2, 6); c = r.int(1, 15); d = (p - q) * s * s - c; } while (d === 0);
      const side = r.int(3, 9), k = r.pick([2, 3, 5]);
      const a2 = r.pick([2, 3, 5]); let v, root;
      do { v = r.int(11, 60); root = Math.sqrt(v / a2); } while (Number.isInteger(root) || Math.abs((root * 10) % 1 - 0.5) < 0.05);
      return { calc: true, parts: [
        { q: 'Solve ' + p + 'x^2 − ' + c + ' = ' + F.term(q, 'x^2') + ' ' + F.signed(d), a: pm(s), w: ['− ' + F.term(q, 'x^2') + ':  ' + F.term(p - q, 'x^2') + ' − ' + c + ' = ' + n(d), '+ ' + c + ':  ' + F.term(p - q, 'x^2') + ' = ' + (p - q) * s * s, 'x^2 = ' + s * s + ', so x = ±' + s] },
        { q: k + ' identical squares, each with side x cm, have a total area of ' + k * side * side + ' cm^2. Find x. Explain why you reject one solution.', a: 'x = ' + side + ' (reject x = −' + side + ': a length cannot be negative)', w: [k + 'x^2 = ' + k * side * side, 'x^2 = ' + side * side, 'x = ±' + side] },
        { q: 'Solve ' + a2 + 'x^2 = ' + v + '. Give your answers to 1 decimal place.', a: 'x = ' + n(F.round(root, 1), { dp: 1 }) + ' or x = −' + n(F.round(root, 1), { dp: 1 }), w: ['÷ ' + a2 + ':  x^2 = ' + (v % a2 && a2 === 3 ? Math.floor(v / 3) + (v % 3 === 1 ? '.333…' : '.666…') : n(v / a2)), 'x = ±√(' + v + ' ÷ ' + a2 + ') = ±' + (Math.floor(root * 1000) / 1000).toFixed(3) + '… = ±' + n(F.round(root, 1), { dp: 1 }) + ' (1 d.p.)'] },
      ] };
    },
  });

  topic('8.07.02', {
    title: 'Expanding to solve',
    notes: [
      '**Expand** the brackets: x(x + 3) = x^2 + 3x and (x + 1)^2 = x^2 + 2x + 1.',
      '**Collect** like terms: subtract the same x term from both sides so the x terms cancel.',
      'You are left with x^2 = a. Square root and give **both** solutions.',
      'In a shape problem, **reject** a negative answer: a length cannot be negative.',
    ],
    example: { q: 'Solve x(x + 4) = 4x + 81', steps: ['Expand:  x^2 + 4x = 4x + 81', '− 4x:  x^2 = 81', 'x = ±9', 'Check x = 9:  9 × 13 = 117 and 36 + 81 = 117 ✓'], a: 'x = 9 or x = −9' },
    tips: ['(x + 3)^2 is **not** x^2 + 9. Write it as (x + 3)(x + 3) and expand every term.', 'Check your answer in the original equation, not in a later line.'],
    support: (r) => {
      const a = r.int(2, 9), s = r.int(2, 10), b = r.int(2, 8), t = r.int(2, 9);
      return { calc: false, parts: [
        { q: 'Solve x(x + ' + a + ') = ' + a + 'x + ' + s * s, a: pm(s), w: ['Expand:  x^2 + ' + a + 'x = ' + a + 'x + ' + s * s, '− ' + a + 'x:  x^2 = ' + s * s, 'x = ±' + s] },
        { q: 'Solve x(x − ' + b + ') + ' + b + 'x = ' + t * t, a: pm(t), w: ['Expand:  x^2 − ' + b + 'x + ' + b + 'x = ' + t * t, 'The x terms cancel:  x^2 = ' + t * t, 'x = ±' + t] },
      ] };
    },
    core: (r) => {
      const a = r.int(1, 6), s = r.int(2, 9), c = s * s + a * a;
      const b = r.int(2, 7), t = r.not(2, 9, [b]), d = t * t - b * b;
      return { calc: false, parts: [
        { q: 'Solve (x + ' + a + ')^2 = ' + 2 * a + 'x + ' + c, a: pm(s), w: ['Expand:  x^2 + ' + 2 * a + 'x + ' + a * a + ' = ' + 2 * a + 'x + ' + c, '− ' + 2 * a + 'x:  x^2 + ' + a * a + ' = ' + c, '− ' + a * a + ':  x^2 = ' + s * s, 'x = ±' + s] },
        { q: 'Solve (x + ' + b + ')(x − ' + b + ') = ' + n(d), a: pm(t), w: ['Expand:  x^2 − ' + b + 'x + ' + b + 'x − ' + b * b + ' = ' + n(d), 'x^2 − ' + b * b + ' = ' + n(d), '+ ' + b * b + ':  x^2 = ' + t * t, 'x = ±' + t] },
      ] };
    },
    extend: (r) => {
      const a = r.int(1, 5), b = r.int(1, 6), s = r.int(2, 8), c = a * b + s * s;
      const k = r.int(2, 6), w = r.int(3, 10), A = k * w + w * w;
      return { calc: false, parts: [
        { q: 'Solve (x + ' + a + ')(x + ' + b + ') = ' + (a + b) + 'x + ' + c, a: pm(s), w: ['Expand:  x^2 + ' + F.term(b, 'x') + ' + ' + F.term(a, 'x') + ' + ' + a * b + ' = ' + (a + b) + 'x + ' + c, 'x^2 + ' + (a + b) + 'x + ' + a * b + ' = ' + (a + b) + 'x + ' + c, '− ' + (a + b) + 'x and − ' + a * b + ':  x^2 = ' + s * s, 'x = ±' + s] },
        { q: 'A rectangle is x cm wide and (x + ' + k + ') cm long. Its area is (' + k + 'x + ' + w * w + ') cm^2. Find x, then find the perimeter.', a: 'x = ' + w + ' (reject −' + w + '); perimeter = ' + (4 * w + 2 * k) + ' cm', w: ['x(x + ' + k + ') = ' + k + 'x + ' + w * w, 'x^2 + ' + k + 'x = ' + k + 'x + ' + w * w + ',  so x^2 = ' + w * w, 'x = ' + w + ' (a length cannot be −' + w + ')', 'Rectangle is ' + w + ' cm by ' + (w + k) + ' cm, area ' + A + ' cm^2', 'Perimeter = 2 × ' + w + ' + 2 × ' + (w + k) + ' = ' + (4 * w + 2 * k) + ' cm'] },
      ] };
    },
  });

  /** show-that answer pieces */
  const qed = (lines) => lines.concat(['= RHS   Q.E.D.']);

  topic('8.07.03', {
    title: 'Show that',
    notes: [
      'Start with **one side only** (usually the LHS, the more complicated side).',
      'Expand and simplify **one step at a time**: LHS = ... = ... = RHS.',
      'Finish by writing **= RHS** and **Q.E.D.** (or a small box ☐).',
      'An identity is true for **every** value of x, so you cannot "solve" it.',
    ],
    example: { q: 'Show that 3(x + 4) − 2(x − 1) = x + 14', steps: ['LHS = 3x + 12 − 2x + 2', '= x + 14', '= RHS   Q.E.D.'], a: 'Both sides equal x + 14' },
    tips: ['Do not work on both sides at once, and never start by writing the answer you want.', 'Watch the signs: −2(x − 1) = −2x **+** 2.'],
    support: (r) => {
      const p = r.int(2, 6), a = r.int(1, 9), q = r.int(1, 7);
      const s = r.int(2, 5), b = r.int(1, 6), t = r.int(2, 5), c = r.int(1, 6);
      const R1 = ex([[p + q, 'x'], [p * a, '']]), R2 = ex([[s + t, 'x'], [-s * b + t * c, '']]);
      return { calc: false, parts: [
        { q: 'Show that ' + p + '(x + ' + a + ') + ' + F.term(q, 'x') + ' = ' + R1, a: 'LHS = RHS = ' + R1 + '  Q.E.D.', w: qed(['LHS = ' + p + 'x + ' + p * a + ' + ' + F.term(q, 'x'), '= ' + R1]) },
        { q: 'Show that ' + s + '(x − ' + b + ') + ' + t + '(x + ' + c + ') = ' + R2, a: 'LHS = RHS = ' + R2 + '  Q.E.D.', w: qed(['LHS = ' + s + 'x − ' + s * b + ' + ' + t + 'x + ' + t * c, '= ' + R2]) },
      ] };
    },
    core: (r) => {
      const p = r.int(3, 7), q = r.int(2, p - 1), a = r.int(1, 8), b = r.int(1, 8);
      const R1 = ex([[p - q, 'x'], [p * a + q * b, '']]);
      const k = r.int(2, 7), m = r.int(1, 9);
      const R2 = ex([[1, 'x^2'], [-k * m, '']]);
      return { calc: false, parts: [
        { q: 'Show that ' + p + '(x + ' + a + ') − ' + q + '(x − ' + b + ') = ' + R1, a: 'LHS = RHS = ' + R1 + '  Q.E.D.', w: qed(['LHS = ' + p + 'x + ' + p * a + ' − ' + q + 'x + ' + q * b, '= ' + R1]) },
        { q: 'Show that x(x + ' + k + ') − ' + k + '(x + ' + m + ') = ' + R2, a: 'LHS = RHS = ' + R2 + '  Q.E.D.', w: qed(['LHS = x^2 + ' + k + 'x − ' + k + 'x − ' + k * m, '= ' + R2]) },
      ] };
    },
    extend: (r) => {
      const a = r.int(2, 7), b = r.int(2, 6), c = r.int(1, 6);
      const parts = [
        { q: 'Show that ' + br(a) + '^2 − ' + br(-a) + '^2 = ' + 4 * a + 'x', a: 'LHS = RHS = ' + 4 * a + 'x  Q.E.D.', w: qed(['LHS = (x^2 + ' + 2 * a + 'x + ' + a * a + ') − (x^2 − ' + 2 * a + 'x + ' + a * a + ')', '= x^2 + ' + 2 * a + 'x + ' + a * a + ' − x^2 + ' + 2 * a + 'x − ' + a * a, '= ' + 4 * a + 'x']) },
        r.chance(0.5)
          ? { q: 'Show that ' + br(b) + br(c) + ' − x(x + ' + (b + c) + ') = ' + b * c, a: 'LHS = RHS = ' + b * c + '  Q.E.D.', w: qed(['LHS = x^2 + ' + F.term(c, 'x') + ' + ' + F.term(b, 'x') + ' + ' + b * c + ' − x^2 − ' + (b + c) + 'x', '= ' + b * c]) }
          : { q: 'Show that ' + br(b) + '^2 − ' + b + '(2x + ' + b + ') = x^2', a: 'LHS = RHS = x^2  Q.E.D.', w: qed(['LHS = x^2 + ' + 2 * b + 'x + ' + b * b + ' − ' + 2 * b + 'x − ' + b * b, '= x^2']) },
      ];
      return { calc: false, parts };
    },
  });

  topic('8.07.04', {
    title: 'Proof with odd and even numbers',
    notes: [
      'If n is any whole number: **2n is even**, **2n + 1 is odd**, and **n, n + 1, n + 2** are consecutive.',
      'Use a **different letter** (m) for a second number that can be different from the first.',
      'Simplify, then **factorise** to show a multiple: 4n + 4 = 4(n + 1) is a multiple of 4.',
      'Finish with a sentence that says what you have shown. One **counter-example** proves a statement false.',
    ],
    example: { q: 'Prove that the sum of two consecutive odd numbers is a multiple of 4.', steps: ['Let the numbers be 2n + 1 and 2n + 3', 'Sum = 4n + 4 = 4(n + 1)', '4(n + 1) is 4 × a whole number, so it is a multiple of 4'], a: 'Proved: the sum is 4(n + 1)' },
    tips: ['Checking a few examples is **not** a proof: you must use algebra so it works for every number.', 'For two numbers that can differ, use 2n and 2m, not 2n twice.'],
    support: (r) => r.pick([
      { calc: false, parts: [
        { q: 'n is a whole number. Explain why 2n is always even.', a: '2n is 2 × a whole number, so it is in the 2 times table.' },
        { q: 'Prove that the sum of two even numbers is even.', a: '2n + 2m = 2(n + m), which is 2 × a whole number, so it is even.', w: ['Let the numbers be 2n and 2m', '2n + 2m = 2(n + m)'] },
      ] },
      { calc: false, parts: [
        { q: 'Give a counter-example to show that "all odd numbers are prime" is false.', a: 'e.g. 9 is odd but 9 = 3 × 3, so it is not prime.' },
        { q: 'Prove that the sum of three consecutive numbers is a multiple of 3.', a: 'n + (n + 1) + (n + 2) = 3n + 3 = 3(n + 1), a multiple of 3.', w: ['Let the numbers be n, n + 1, n + 2', 'Sum = 3n + 3 = 3(n + 1)'] },
      ] },
      { calc: false, parts: [
        { q: 'n is a whole number. Write expressions for the next two consecutive numbers after n.', a: 'n + 1 and n + 2' },
        { q: 'Prove that the sum of an even number and an odd number is odd.', a: '2n + (2m + 1) = 2(n + m) + 1, which is one more than an even number, so it is odd.', w: ['Let the numbers be 2n and 2m + 1', 'Sum = 2n + 2m + 1 = 2(n + m) + 1'] },
      ] },
      { calc: false, parts: [
        { q: 'Give a counter-example to show that "the sum of two prime numbers is always even" is false.', a: 'e.g. 2 + 3 = 5, which is odd.' },
        { q: 'Prove that the sum of two odd numbers is even.', a: '(2n + 1) + (2m + 1) = 2n + 2m + 2 = 2(n + m + 1), so it is even.', w: ['Let the numbers be 2n + 1 and 2m + 1', 'Sum = 2n + 2m + 2 = 2(n + m + 1)'] },
      ] },
    ]),
    core: (r) => r.pick([
      { calc: false, q: 'Prove that the sum of five consecutive whole numbers is always a multiple of 5.', a: '5n + 10 = 5(n + 2), which is a multiple of 5.', w: ['Let the numbers be n, n + 1, n + 2, n + 3, n + 4', 'Sum = 5n + 10', '= 5(n + 2), which is 5 × a whole number'] },
      { calc: false, q: 'Prove that the product of two odd numbers is always odd.', a: '(2n + 1)(2m + 1) = 2(2nm + n + m) + 1, which is odd.', w: ['Let the numbers be 2n + 1 and 2m + 1', 'Product = 4nm + 2n + 2m + 1', '= 2(2nm + n + m) + 1: one more than an even number, so odd'] },
      { calc: false, q: 'Prove that the sum of three consecutive even numbers is a multiple of 6.', a: '2n + (2n + 2) + (2n + 4) = 6n + 6 = 6(n + 1), a multiple of 6.', w: ['Let the numbers be 2n, 2n + 2, 2n + 4', 'Sum = 6n + 6 = 6(n + 1)'] },
      { calc: false, q: 'Prove that the difference between two odd numbers is always even.', a: '(2n + 1) − (2m + 1) = 2n − 2m = 2(n − m), which is even.', w: ['Let the numbers be 2n + 1 and 2m + 1', 'Difference = 2n + 1 − 2m − 1 = 2(n − m)'] },
      { calc: false, q: 'Prove that the difference between the squares of two consecutive whole numbers is always odd.', a: '(n + 1)^2 − n^2 = 2n + 1, which is odd.', w: ['Let the numbers be n and n + 1', '(n + 1)^2 − n^2 = n^2 + 2n + 1 − n^2', '= 2n + 1, which is odd'] },
      { calc: false, q: 'Prove that the sum of two consecutive whole numbers is always odd.', a: 'n + (n + 1) = 2n + 1, which is one more than an even number, so it is odd.', w: ['Let the numbers be n and n + 1', 'Sum = n + n + 1 = 2n + 1', '2n is even, so 2n + 1 is odd'] },
    ]),
    extend: (r) => r.pick([
      { calc: false, q: 'Prove that the sum of four consecutive whole numbers is never a multiple of 4.', a: '4n + 6 = 4(n + 1) + 2, so it always leaves remainder 2 when divided by 4.', w: ['Let the numbers be n, n + 1, n + 2, n + 3', 'Sum = 4n + 6', '= 4(n + 1) + 2: a multiple of 4 plus 2, so never a multiple of 4'] },
      { calc: false, q: 'Prove that the square of any odd number is odd.', a: '(2n + 1)^2 = 2(2n^2 + 2n) + 1, which is odd.', w: ['Let the odd number be 2n + 1', '(2n + 1)^2 = 4n^2 + 4n + 1', '= 2(2n^2 + 2n) + 1: one more than an even number'] },
      { calc: false, q: 'Prove that the difference between the squares of two consecutive odd numbers is a multiple of 8.', a: '(2n + 3)^2 − (2n + 1)^2 = 8n + 8 = 8(n + 1), a multiple of 8.', w: ['Let the numbers be 2n + 1 and 2n + 3', '(4n^2 + 12n + 9) − (4n^2 + 4n + 1)', '= 8n + 8 = 8(n + 1)'] },
      { calc: false, q: 'A two-digit number has tens digit a and units digit b. Prove that the number added to its reverse is always a multiple of 11.', a: '(10a + b) + (10b + a) = 11a + 11b = 11(a + b), a multiple of 11.', w: ['The number is 10a + b; its reverse is 10b + a', 'Sum = 11a + 11b = 11(a + b)'] },
      { calc: false, parts: [
        { q: 'Show that "n^2 + n + 1 is prime for every whole number n" is false.', a: 'e.g. n = 4: 16 + 4 + 1 = 21 = 3 × 7, not prime.' },
        { q: 'Prove that n^2 + n is always even.', a: 'n^2 + n = n(n + 1). One of n and n + 1 is even, so the product is even.', w: ['Factorise: n^2 + n = n(n + 1)', 'n and n + 1 are consecutive, so one of them is even'] },
      ] },
      { calc: false, q: 'Prove that the product of two consecutive even numbers is a multiple of 8.', a: '2n(2n + 2) = 4n(n + 1). n(n + 1) is even, so 4n(n + 1) is 4 × an even number = a multiple of 8.', w: ['Let the numbers be 2n and 2n + 2', 'Product = 4n^2 + 4n = 4n(n + 1)', 'n and n + 1 are consecutive, so n(n + 1) is even', 'So the product is 4 × 2 × a whole number = 8 × a whole number'] },
    ]),
  });
})();
