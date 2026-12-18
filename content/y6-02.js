/* Year 6 · Unit 6.02 Negative Numbers */
(function () {
  const { topic, fmt: F } = RS;
  const n = F.n, b = F.b;

  topic('6.02.01', {
    title: 'Order of operations (BIDMAS)',
    notes: [
      '**BIDMAS** tells you the order: Brackets, Indices, Division and Multiplication, Addition and Subtraction.',
      '× and ÷ are equal partners: do them **left to right**.',
      '+ and − are equal partners too: do them **left to right**.',
      'Indices are powers: n^2 = n × n and n^3 = n × n × n.',
    ],
    example: { q: 'Work out 30 − 4 × (9 − 6)^2 ÷ 6', steps: ['Brackets: 9 − 6 = 3', 'Indices: 3^2 = 9', '× and ÷ left to right: 4 × 9 = 36, then 36 ÷ 6 = 6', 'Subtraction: 30 − 6 = 24'], a: '24' },
    tips: ['Do not just work left to right: 4 + 3 × 2 = 10, not 14.', 'But × and ÷ are equal partners: 24 ÷ 4 × 2 = 12, not 3.'],
    support: (r) => {
      const a = r.int(2, 9), bb = r.int(2, 6), c = r.int(2, 6), p = r.int(2, 6), q = r.int(2, 6), s = r.int(2, 5);
      const d = r.int(3, 9), e = r.int(2, 5);
      return { calc: false, q: 'Work out', parts: [
        { q: a + ' + ' + bb + ' × ' + c, a: n(a + bb * c), w: ['× first: ' + bb + ' × ' + c + ' = ' + bb * c, a + ' + ' + bb * c + ' = ' + (a + bb * c)] },
        { q: '(' + p + ' + ' + q + ') × ' + s, a: n((p + q) * s), w: ['Brackets first: ' + p + ' + ' + q + ' = ' + (p + q), (p + q) + ' × ' + s + ' = ' + (p + q) * s] },
        { q: d * e + ' − ' + d + ' × 2', a: n(d * e - 2 * d), w: ['× first: ' + d + ' × 2 = ' + 2 * d, d * e + ' − ' + 2 * d + ' = ' + (d * e - 2 * d)] },
      ] };
    },
    core: (r) => {
      const a = r.int(3, 9), bb = r.int(2, 7), d = r.int(2, 6), qd = r.int(2, 6), c = d * qd;
      const v1 = a * bb - qd;
      const p = r.int(5, 9), q = r.int(1, p - 2), s = r.int(2, 12), v2 = (p - q) ** 2 + s;
      const m = r.int(2, 5), k = r.int(2, 5), t = r.int(2, 4), big = m * k;
      return { calc: false, q: 'Work out', parts: [
        { q: a + ' × ' + bb + ' − ' + c + ' ÷ ' + d, a: n(v1), w: ['× and ÷ first: ' + a + ' × ' + bb + ' = ' + a * bb + ',  ' + c + ' ÷ ' + d + ' = ' + qd, a * bb + ' − ' + qd + ' = ' + v1] },
        { q: '(' + p + ' − ' + q + ')^2 + ' + s, a: n(v2), w: ['Brackets: ' + p + ' − ' + q + ' = ' + (p - q), 'Indices: ' + (p - q) + '^2 = ' + (p - q) ** 2, (p - q) ** 2 + ' + ' + s + ' = ' + v2] },
        { q: big + ' ÷ ' + m + ' × ' + t, a: n(k * t), w: ['÷ and × are equal partners, so go left to right', big + ' ÷ ' + m + ' = ' + k + ',  then ' + k + ' × ' + t + ' = ' + k * t] },
      ] };
    },
    extend: (r) => {
      // (a) brackets puzzle: (a + b) × c − d = T, and no other single pair of brackets gives T
      let a, bb, c, d, T, tries = 0;
      do {
        a = r.int(2, 9); bb = r.int(2, 6); c = r.int(2, 5); d = r.int(1, 9); T = (a + bb) * c - d; tries++;
      } while ((T < 1 || a + bb * c - d < 0 || a + bb * c - d === T || a + bb * (c - d) === T || a + (bb * c - d) === T) && tries < 200);
      // (b) a left-to-right mistake: x − y ÷ z + w
      const z = r.int(2, 4), m = r.int(2, 6), y = z * m, k = r.int(2, 6), x = y + z * k, wv = r.int(1, 9);
      const nm = r.name();
      return { calc: false, parts: [
        { q: 'Put one pair of brackets in to make this correct:\n' + a + ' + ' + bb + ' × ' + c + ' − ' + d + ' = ' + T, a: '(' + a + ' + ' + bb + ') × ' + c + ' − ' + d + ' = ' + T, w: ['Without brackets: ' + a + ' + ' + bb * c + ' − ' + d + ' = ' + (a + bb * c - d), 'Try (' + a + ' + ' + bb + '): ' + (a + bb) + ' × ' + c + ' = ' + (a + bb) * c + ', then − ' + d + ' = ' + T + ' ✓'] },
        { q: nm + ' says ' + x + ' − ' + y + ' ÷ ' + z + ' + ' + wv + ' = ' + (k + wv) + '.\nExplain the mistake and give the correct answer.', a: 'Correct answer ' + String(x - m + wv) + '. ' + nm + ' worked left to right, but ÷ must be done before − and +', w: [nm + ' did ' + x + ' − ' + y + ' = ' + (x - y) + ' first, then ÷ ' + z, '÷ first: ' + y + ' ÷ ' + z + ' = ' + m, x + ' − ' + m + ' + ' + wv + ' = ' + (x - m + wv)] },
      ] };
    },
  });

  topic('6.02.02', {
    title: 'Adding and subtracting negative numbers',
    notes: [
      'Numbers below zero are **negative**. On a number line, further left is smaller: −8 < −3.',
      'Adding a positive number: move **right**. Subtracting a positive number: move **left**, crossing zero if you need to.',
      'Adding a negative is the same as subtracting: 6 + (−2) = 6 − 2 = 4.',
      'Subtracting a negative is the same as adding: 3 − (−5) = 3 + 5 = 8.',
    ],
    example: { q: 'Work out −4 − (−9) + (−3)', steps: ['Subtracting a negative is adding: −4 − (−9) = −4 + 9', 'From −4 move 9 right: 4 steps to 0, then 5 more, giving 5', 'Adding a negative is subtracting: 5 + (−3) = 5 − 3 = 2'], a: '2' },
    tips: ['Subtracting a negative does not make the answer smaller: −2 − (−6) = −2 + 6 = 4.', '−7 is smaller than −2, even though 7 is bigger than 2.'],
    support: (r) => {
      const a = -r.int(2, 9), c = r.int(2, 12), e = r.int(2, 8), f = r.int(e + 2, 15), t = -r.int(2, 8), rise = r.int(3, 12);
      return { calc: false, parts: [
        { q: 'Work out ' + n(a) + ' + ' + c, a: n(a + c), w: ['Start at ' + n(a) + ' and move ' + c + ' to the right.'] },
        { q: 'Work out ' + e + ' − ' + f, a: n(e - f), w: ['Count ' + e + ' down to 0, then ' + (f - e) + ' more below zero.'] },
        { q: 'The temperature is ' + n(t) + ' °C. It rises by ' + rise + ' °C. What is the new temperature?', a: n(t + rise) + ' °C', w: [n(t) + ' + ' + rise + ' = ' + n(t + rise)] },
      ] };
    },
    core: (r) => {
      const a = r.int(3, 12), bb = -r.int(2, 9), s = r.int(2, 9), t = -r.int(2, 9), u = -r.int(2, 12), v = -r.int(2, 9);
      const lo = -r.int(3, 12), hi = r.int(2, 15);
      return { calc: false, parts: [
        { q: 'Work out   ' + a + ' + ' + b(bb) + '   and   ' + s + ' − ' + b(t), a: n(a + bb) + '  and  ' + (s - t), w: ['Adding a negative is subtracting: ' + a + ' − ' + -bb + ' = ' + n(a + bb), 'Subtracting a negative is adding: ' + s + ' + ' + -t + ' = ' + (s - t)] },
        { q: 'Work out ' + n(u) + ' − ' + b(v), a: n(u - v), w: ['Subtracting a negative is adding: ' + n(u) + ' + ' + -v + ' = ' + n(u - v)] },
        { q: 'Find the difference between ' + n(lo) + ' °C and ' + hi + ' °C.', a: (hi - lo) + ' °C', w: ['larger − smaller: ' + hi + ' − ' + b(lo) + ' = ' + hi + ' + ' + -lo + ' = ' + (hi - lo)] },
      ] };
    },
    extend: (r) => {
      const nm = r.name(), start = r.int(15, 40), spend = start + r.int(5, 30), paid = r.int(10, 40);
      const after = start - spend, end = after + paid;
      const p = -r.int(2, 9), ans = r.int(-9, 9), rhs = ans - p;
      return { calc: false, parts: [
        { q: nm + ' has £' + start + ' in the bank. ' + nm + ' spends £' + spend + ', then pays in £' + paid + '. How much is in the bank now? Is ' + nm + ' overdrawn (below £0)?', a: (end < 0 ? '−£' + -end + '. Yes, overdrawn by £' + -end : '£' + end + '. No, not overdrawn'), w: [start + ' − ' + spend + ' = ' + n(after) + '  (overdrawn by £' + -after + ')', n(after) + ' + ' + paid + ' = ' + n(end)] },
        { q: 'Find the missing number:   ☐ − ' + b(p) + ' = ' + n(rhs), a: n(ans), w: ['Subtracting ' + b(p) + ' is adding ' + -p + ', so ☐ + ' + -p + ' = ' + n(rhs), '☐ = ' + n(rhs) + ' − ' + -p + ' = ' + n(ans)] },
      ] };
    },
  });
})();
