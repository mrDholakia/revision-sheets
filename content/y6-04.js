/* Year 6 · Unit 6.04 Introducing Algebra */
(function () {
  const { topic, fmt: F } = RS;
  const n = F.n;

  /** function machine diagram: input → [op] → [op] → output, as boxes joined by arrows */
  // word labels (Input, Output) get a wider end space, so the last arrowhead stops short of the word
  const machine = (ops, inp, out, w0) => { const long = String(inp).length > 3 || String(out).length > 3, w = w0 || (long ? 64 : 60); return {
    w, h: 12,
    draw: (d) => {
      const lab = long ? 14 : 9, arr = 5, k = ops.length, bw = (w - 2 * lab - (k + 1) * arr) / k, y = 6;
      const arrow = (x) => { d.line(x + 0.6, y, x + arr - 0.6, y); d.poly([[x + arr - 0.6, y], [x + arr - 2, y - 0.8], [x + arr - 2, y + 0.8]], { fill: [40, 40, 40], w: 0.2 }); };
      d.text(String(inp), lab / 2, y, { size: 9, bold: true });
      let x = lab;
      for (const op of ops) {
        arrow(x); x += arr;
        d.poly([[x, 1], [x + bw, 1], [x + bw, 11], [x, 11]]);
        d.text(op, x + bw / 2, y, { size: k > 2 ? 8 : 9 });
        x += bw;
      }
      arrow(x); x += arr;
      d.text(String(out), x + lab / 2, y, { size: 9, bold: true });
    },
  }; };

  topic('6.04.01', {
    title: 'Using letters for numbers',
    notes: [
      'In algebra a **letter stands for a number** we do not know yet. In one question it keeps the same value.',
      '"Five more than n" is n + 5. "n multiplied by 3" is 3n. "n divided by 4" is {n|4}.',
      '3n means 3 × n. Write the number in front of the letter and leave out the × sign.',
      'Collect **like terms**: 2x + 5x = 7x. You cannot add x and y terms together.',
    ],
    example: { q: 'A pencil costs p pence and a rubber costs 20p. Write an expression for the cost of 5 pencils and a rubber. Find the cost when p = 12.', steps: ['5 pencils cost 5 × p = 5p, so cost = 5p + 20', 'When p = 12: cost = 5 × 12 + 20', '= 60 + 20 = 80'], a: '5p + 20 pence; 80p when p = 12' },
    tips: ['3n means 3 × n, so if n = 4, 3n = 12, not 34.', 'n + n + n = 3n, but n × n = n^2.'],
    support: (r) => {
      const L = r.pick(['n', 'x', 'a', 'y']), a = r.int(3, 12), k = r.int(2, 9), d = r.int(2, 6);
      return { calc: false, q: 'Write an expression for', parts: [
        { q: a + ' more than ' + L, a: L + ' + ' + a },
        { q: L + ' multiplied by ' + k, a: k + L, w: [k + ' × ' + L + ' = ' + k + L] },
        { q: L + ' divided by ' + d, a: '{' + L + '|' + d + '}' },
      ] };
    },
    core: (r) => {
      const nm1 = r.pick(['Ben', 'Dev', 'Finn', 'Hari', 'Kai', 'Noah', 'Sam']);
      const m = r.int(2, 9), k = r.pick([2, 3, 4]);
      const p = r.int(2, 7), q = r.int(2, 7), c = r.int(2, 9), s = r.int(1, 6);
      return { calc: false, parts: [
        { q: nm1 + ' is s years old. His sister is ' + m + ' years older than him and his dad is ' + ['', '', 'twice', 'three times', 'four times'][k] + ' his age. Write expressions for their ages.', a: 'Sister: s + ' + m + '.  Dad: ' + k + 's', w: [m + ' years older: s + ' + m, k + ' × s = ' + k + 's'] },
        { q: 'Simplify ' + p + 'a + ' + c + ' + ' + F.term(q, 'a') + ' + ' + s, a: (p + q) + 'a + ' + (c + s), w: ['a terms: ' + p + 'a + ' + F.term(q, 'a') + ' = ' + (p + q) + 'a', 'numbers: ' + c + ' + ' + s + ' = ' + (c + s)] },
      ] };
    },
    extend: (r) => {
      const k = r.int(2, 5), c = r.int(10, 50), m = r.int(2, 4);
      return { calc: false, parts: [
        { q: 'A rectangle has length x cm and width y cm. Write an expression for its perimeter.', a: '2x + 2y cm (or 2(x + y))', w: ['x + y + x + y', 'Collect like terms: 2x + 2y'] },
        { q: 'Pencils cost p pence and rulers cost r pence. Write an expression for the cost of ' + k + ' pencils and ' + m + ' rulers.', a: k + 'p + ' + m + 'r pence', w: [k + ' × p = ' + k + 'p,  ' + m + ' × r = ' + m + 'r'] },
        { q: 'A taxi charges ' + c + 'p plus ' + k * 10 + 'p for each mile. Write an expression for the cost of m miles.', a: k * 10 + 'm + ' + c + ' pence', w: [k * 10 + 'p for each of m miles: ' + k * 10 + 'm', 'Add the fixed ' + c + 'p'] },
      ] };
    },
  });

  topic('6.04.02', {
    title: 'Function machines',
    notes: [
      'A **function machine** does operations to the **input** to give the **output**.',
      'Forwards: do the operations **in order**, from left to right.',
      'If the input is a letter, the output is an expression: n → × 3 → + 2 → 3n + 2.',
      'Backwards: start with the output and undo each step with its **inverse**, last step first.',
    ],
    example: { q: '(a) Write the output for the input n.  (b) Which input gives an output of 31?', diagram: machine(['× 5', '− 4'], 'n', '?', 64), steps: ['(a) n × 5 = 5n, then − 4: output 5n − 4', '(b) 5n − 4 = 31.  + 4 both sides: 5n = 35', '÷ 5 both sides: n = 7.  Check: 7 × 5 − 4 = 31 ✓'], a: '(a) 5n − 4   (b) 7' },
    tips: ['Do the boxes in order: input 5 through + 6 then × 2 gives 22, not 17.', 'Working backwards, reverse the operations **and** their order: for × 3 then + 2, subtract 2 first, then divide by 3.', 'Adding first? Use brackets: n → + 3 → × 4 → (n + 3) × 4, not n + 3 × 4.'],
    support: (r) => {
      const m = r.int(2, 5), a = r.int(1, 9), i1 = r.int(2, 6), i2 = r.int(7, 12);
      return { calc: false, q: 'Here is a function machine.', diagram: machine(['× ' + m, '+ ' + a], 'Input', 'Output'), parts: [
        { q: 'Find the output when the input is ' + i1 + '.', a: String(m * i1 + a), w: [i1 + ' × ' + m + ' = ' + m * i1, m * i1 + ' + ' + a + ' = ' + (m * i1 + a)] },
        { q: 'Find the output when the input is ' + i2 + '.', a: String(m * i2 + a), w: [i2 + ' × ' + m + ' = ' + m * i2, m * i2 + ' + ' + a + ' = ' + (m * i2 + a)] },
      ] };
    },
    core: (r) => {
      const d = r.int(2, 5), s = r.int(1, 9), i1 = d * r.int(s + 1, s + 6), i2 = d * r.int(s + 8, s + 14);
      return { calc: false, q: 'Here is a function machine.', diagram: machine(['÷ ' + d, '− ' + s], 'Input', 'Output'), parts: [
        { q: 'Find the output when the input is ' + i1 + '.', a: n(i1 / d - s), w: [i1 + ' ÷ ' + d + ' = ' + i1 / d, i1 / d + ' − ' + s + ' = ' + n(i1 / d - s)] },
        { q: 'Find the output when the input is ' + i2 + '.', a: n(i2 / d - s), w: [i2 + ' ÷ ' + d + ' = ' + i2 / d, i2 / d + ' − ' + s + ' = ' + n(i2 / d - s)] },
        { q: 'Find the output when the input is n.', a: '{n|' + d + '} − ' + s, w: ['n ÷ ' + d + ' = {n|' + d + '}', 'then − ' + s] },
      ] };
    },
    extend: (r) => {
      const m = r.int(3, 9), s = r.int(1, 9), inp = r.int(3, 8), out = m * inp - s;
      const k = r.int(2, 4), a = r.int(2, 6);
      return { calc: false, q: 'Here is a function machine with a missing operation.', diagram: machine(['× ?', '− ' + s], inp, out), parts: [
        { q: 'The input is ' + inp + ' and the output is ' + out + '. Find the missing operation.', a: '× ' + m, w: ['Work back: ' + out + ' + ' + s + ' = ' + (out + s), inp + ' × ? = ' + (out + s), (out + s) + ' ÷ ' + inp + ' = ' + m] },
        { q: 'A machine does "+ ' + a + '" then "× ' + k + '". Write the output when the input is x.', a: '(x + ' + a + ') × ' + k + ', or ' + k + '(x + ' + a + ')', w: ['x + ' + a + ' first, then × ' + k, 'All of x + ' + a + ' is multiplied, so it needs brackets'] },
      ] };
    },
  });

  topic('6.04.03', {
    title: 'Working backwards with inverse operations',
    notes: [
      'To work **backwards**, start at the output and undo each step from **right to left**.',
      'Use the **inverse** (opposite) operation: + undoes −, × undoes ÷.',
      'Example: "× 3 then + 2" is undone by "− 2 then ÷ 3".',
      'Check by putting your answer back through the machine.',
    ],
    example: { q: 'I think of a number, multiply it by 4 and subtract 7. The answer is 29. What was my number?', steps: ['4n − 7 = 29.  + 7 both sides: 4n = 36', '÷ 4 both sides: n = 9', 'Check: 9 × 4 − 7 = 36 − 7 = 29 ✓'], a: 'My number was 9.' },
    tips: ['Undo the **last** step first.', 'Use the inverse, not the same operation: to undo "subtract 3" you add 3; to undo "÷ 4" you × 4.'],
    support: (r) => {
      const m = r.int(2, 6), a = r.int(2, 9), i1 = r.int(2, 6), i2 = r.int(7, 12), o1 = m * i1 + a, o2 = m * i2 + a;
      return { calc: false, q: 'Here is a function machine.', diagram: machine(['× ' + m, '+ ' + a], 'Input', 'Output'), parts: [
        { q: 'The output is ' + o1 + '. Find the input.', a: String(i1), w: ['Undo + ' + a + ': ' + o1 + ' − ' + a + ' = ' + m * i1, 'Undo × ' + m + ': ' + m * i1 + ' ÷ ' + m + ' = ' + i1] },
        { q: 'The output is ' + o2 + '. Find the input.', a: String(i2), w: ['Undo + ' + a + ': ' + o2 + ' − ' + a + ' = ' + m * i2, 'Undo × ' + m + ': ' + m * i2 + ' ÷ ' + m + ' = ' + i2] },
      ] };
    },
    core: (r) => {
      const m = r.int(3, 9), x = r.int(3, 12), s = r.int(2, Math.min(12, m * x - 1)), out = m * x - s;
      const d = r.int(2, 5), a = r.int(2, 9), y = d * r.int(2, 9), out2 = y / d + a;
      const sb = r.int(2, 9), mu = r.int(2, 6), z = sb + r.int(2, 9), out3 = (z - sb) * mu;
      const pb = r.chance(0.5) ? { q: 'I think of a number, divide it by ' + d + ' and add ' + a + '. The answer is ' + out2 + '. What was my number?', a: String(y), w: ['Undo + ' + a + ': ' + out2 + ' − ' + a + ' = ' + y / d, 'Undo ÷ ' + d + ': ' + y / d + ' × ' + d + ' = ' + y] }
        : { q: 'I think of a number, subtract ' + sb + ', then multiply by ' + mu + '. The answer is ' + out3 + '. What was my number?', a: String(z), w: ['Undo × ' + mu + ': ' + out3 + ' ÷ ' + mu + ' = ' + (z - sb), 'Undo − ' + sb + ': ' + (z - sb) + ' + ' + sb + ' = ' + z] };
      return { calc: false, parts: [
        { q: 'I think of a number, multiply it by ' + m + ' and subtract ' + s + '. The answer is ' + out + '. What was my number?', a: String(x), w: ['Undo − ' + s + ': ' + out + ' + ' + s + ' = ' + m * x, 'Undo × ' + m + ': ' + m * x + ' ÷ ' + m + ' = ' + x, 'Check: ' + x + ' × ' + m + ' − ' + s + ' = ' + out + ' ✓'] },
        pb,
      ] };
    },
    extend: (r) => {
      const a = r.int(2, 9), m = r.int(2, 4), d = r.pick([2, 3, 4, 5].filter((v) => v !== m));
      let x; do { x = r.int(1, 20); } while ((m * (x + a)) % d !== 0);
      const out = (m * (x + a)) / d;
      const nm = r.name(), k = r.int(3, 6), s = k * r.int(1, 3), y = r.int(4, 12), o2 = k * y + s;
      const wrong = (o2 + s) / k;
      return { calc: false, q: 'Here is a function machine.', diagram: machine(['+ ' + a, '× ' + m, '÷ ' + d], '?', out, 64), parts: [
        { q: 'The output is ' + out + '. Find the input.', a: String(x), w: ['Undo ÷ ' + d + ': ' + out + ' × ' + d + ' = ' + out * d, 'Undo × ' + m + ': ' + out * d + ' ÷ ' + m + ' = ' + (x + a), 'Undo + ' + a + ': ' + (x + a) + ' − ' + a + ' = ' + x] },
        { q: 'A different machine does "× ' + k + '" then "+ ' + s + '". The output is ' + o2 + '. ' + nm + ' says the input is ' + n(wrong) + '. Explain the mistake and find the input.', a: 'The input is ' + y + '. ' + nm + ' added ' + s + ' instead of subtracting it', w: ['Undo + ' + s + ' by subtracting: ' + o2 + ' − ' + s + ' = ' + k * y, k * y + ' ÷ ' + k + ' = ' + y] },
      ] };
    },
  });

  topic('6.04.04', {
    title: 'Balancing equations',
    notes: [
      'An equation has an **equals sign**. Both sides have the same value, like a **balanced scale**.',
      'Whatever you do to one side, **do the same to the other side**.',
      'Use inverse operations to get the letter on its own.',
      'Check your answer by putting it back into the equation.',
    ],
    example: { q: 'Solve 4n + 5 = 33', steps: ['− 5 from both sides:  4n = 28', '÷ 4 both sides:  n = 7', 'Check: 4 × 7 + 5 = 33 ✓'], a: 'n = 7' },
    tips: ['Write what you do to **both sides** on each line.', 'Undo the + or − first, then the × or ÷.'],
    support: (r) => {
      const a = r.int(5, 15), bb = r.int(2, 9), c = r.int(3, 12), x = r.int(3, 15), k = r.int(2, 9), y = r.int(2, 9);
      const L = r.pick(['x', 'n', 'a']), e = r.int(2, a - 1), kk = r.int(2, 9);
      return { calc: false, parts: [
        { q: 'Find the missing number:   ' + e + ' + ☐ = ' + (a + bb + e + kk) + ' − ' + kk, a: n(a + bb), w: [(a + bb + e + kk) + ' − ' + kk + ' = ' + (a + bb + e), (a + bb + e) + ' − ' + e + ' = ' + (a + bb)] },
        { q: 'Solve ' + L + ' + ' + c + ' = ' + (x + c), a: L + ' = ' + x, w: ['− ' + c + ' from both sides'] },
        { q: 'Solve ' + k + L + ' = ' + k * y, a: L + ' = ' + y, w: ['÷ ' + k + ' both sides'] },
      ] };
    },
    core: (r) => {
      const a = r.int(2, 9), c = r.int(1, 15), x = r.int(2, 12), m = r.int(2, 8), y = r.int(2, 10), s = r.int(1, Math.min(9, m * y - 1));
      const p = r.int(2, 6), q = r.not(3, 6, [p]), t = q * r.int(2, 6);
      return { calc: false, parts: [
        { q: 'Solve ' + a + 'x + ' + c + ' = ' + (a * x + c), a: 'x = ' + x, w: ['− ' + c + ' both sides:  ' + a + 'x = ' + a * x, '÷ ' + a + ' both sides:  x = ' + x] },
        { q: 'Solve ' + m + 'y − ' + s + ' = ' + (m * y - s), a: 'y = ' + y, w: ['+ ' + s + ' both sides:  ' + m + 'y = ' + m * y, '÷ ' + m + ' both sides:  y = ' + y] },
        { q: 'Find the missing number to balance:   ' + p + ' × ' + t + ' = ' + q + ' × ☐', a: String((p * t) / q), w: [p + ' × ' + t + ' = ' + p * t, p * t + ' ÷ ' + q + ' = ' + (p * t) / q] },
      ] };
    },
    extend: (r) => {
      const w = r.int(2, 9), k = r.int(2, 5), c = r.int(2, 9), tot = k * w + c;
      const d = r.int(2, 5), a = r.int(2, 9), x = d * r.int(2, 9), rhs = x / d + a;
      return { calc: false, parts: [
        { q: k + ' identical bags and ' + (c === 8 ? 'an ' : 'a ') + c + ' kg weight balance ' + tot + ' kg on a scale. Write an equation and solve it to find the mass of one bag.', a: w + ' kg', w: ['Let b be the mass of one bag:  ' + k + 'b + ' + c + ' = ' + tot, '− ' + c + ':  ' + k + 'b = ' + k * w, '÷ ' + k + ':  b = ' + w] },
        { q: 'Solve {n|' + d + '} + ' + a + ' = ' + rhs, a: 'n = ' + x, w: ['− ' + a + ' both sides:  {n|' + d + '} = ' + x / d, '× ' + d + ' both sides:  n = ' + x] },
      ] };
    },
  });

  topic('6.04.05', {
    title: 'Substituting into formulae',
    notes: [
      '**Substitute** means replace each letter with its number.',
      'Remember the hidden ×: if n = 4, then 3n = 3 × 4 = 12.',
      'Then use **BIDMAS** to work it out.',
      'Give the **units** if the formula is about a real thing (cm, £, minutes).',
      'Rectangle: perimeter P = 2(h + w), area A = hw.',
    ],
    example: { q: 'The perimeter of a rectangle is P = 2(h + w). Find P when h = 8 cm and w = 5.5 cm.', steps: ['P = 2(8 + 5.5)', 'P = 2 × 13.5', 'Check: 8 + 5.5 + 8 + 5.5 = 27 ✓'], a: 'P = 27 cm' },
    tips: ['After substituting, use BIDMAS: 5 + 3a with a = 4 is 5 + 12 = 17, not 8 × 4 = 32.', 'Write the formula out with the numbers in before you work it out.'],
    support: (r) => {
      const v = r.int(2, 9), k = r.int(2, 9), a = r.int(3, 15), t = r.int(v + 5, 30);
      return { calc: false, q: 'n = ' + v + '. Work out the value of', parts: [
        { q: k + 'n', a: String(k * v), w: [k + ' × ' + v + ' = ' + k * v] },
        { q: 'n + ' + a, a: String(v + a), w: [v + ' + ' + a + ' = ' + (v + a)] },
        { q: t + ' − n', a: String(t - v), w: [t + ' − ' + v + ' = ' + (t - v)] },
      ] };
    },
    core: (r) => {
      const l = r.int(3, 15), w = r.int(2, l - 1), c = r.int(2, 9) * 5, f = r.int(10, 40), m = r.int(3, 12);
      return { calc: false, parts: [
        { q: 'A = hw gives the area of a rectangle. Find A when h = ' + l + ' cm and w = ' + w + ' cm.', a: 'A = ' + l * w + ' cm^2', w: ['A = ' + l + ' × ' + w + ' = ' + l * w] },
        { q: 'A plumber charges C = ' + c + 'h + ' + f + ' pounds for a job of h hours. Find C when h = ' + m + '.', a: '£' + (c * m + f), w: ['C = ' + c + ' × ' + m + ' + ' + f, '= ' + c * m + ' + ' + f + ' = ' + (c * m + f)] },
      ] };
    },
    extend: (r) => {
      const d = 5 * r.int(2, 12), km = (8 * d) / 5;
      const sq = r.int(8, 25), sq2 = r.int(10, 30), m2 = 3 * sq2 + 1;
      return { calc: false, parts: [
        { q: 'Use k = {8d|5} to change ' + d + ' miles (d) into kilometres (k).', a: km + ' km', w: ['k = {8 × ' + d + '|5} = {' + 8 * d + '|5}', 8 * d + ' ÷ 5 = ' + km] },
        { q: 'The number of matches for n squares in a row is p = 3n + 1. How many matches for ' + sq + ' squares? How many squares use ' + m2 + ' matches?', a: (3 * sq + 1) + ' matches;  ' + sq2 + ' squares', w: ['p = 3 × ' + sq + ' + 1 = ' + (3 * sq + 1), '3n + 1 = ' + m2 + ':  − 1 gives 3n = ' + (m2 - 1) + ',  ÷ 3 gives n = ' + sq2] },
      ] };
    },
  });
})();
