/* Year 6 · Unit 6.05 Probability */
(function () {
  const { topic, fmt: F } = RS;
  const n = F.n, fr = F.frac;
  const word = (a, b) => (a === 0 ? 'impossible' : a === b ? 'certain' : 2 * a === b ? 'even chance' : 2 * a < b ? 'unlikely' : 'likely');
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  const COLS = ['red', 'blue', 'green', 'yellow'];
  // {a|b} then its simplest form if different: show(5, 10) = {5|10} = {1|2}
  const show = (a, b) => { const raw = '{' + a + '|' + b + '}', s = fr(a, b); return a === 0 || a === b ? s : raw + (s !== raw ? ' = ' + s : ''); };

  /* probability line from 0 to 1 with `div` equal parts; marks = [{ at: 0..1, label }] */
  function scale(d, o) {
    const x0 = o.x0 || 4, x1 = o.x1 || 70, y = o.y || 12, X = (p) => x0 + p * (x1 - x0);
    d.line(x0, y, x1, y, { w: 0.45 });
    for (let i = 0; i <= o.div; i++) d.line(X(i / o.div), y - 1.3, X(i / o.div), y + 1.3, { w: 0.35 });
    d.text('0', x0, y + 3.8, { size: 7.5 }); d.text('1', x1, y + 3.8, { size: 7.5 });
    if (o.half !== false) d.text('{1|2}', X(0.5), y + 5, { size: 7 });
    for (const m of o.marks || []) {
      const x = X(m.at);
      d.line(x, y - 7, x, y - 1.6, { w: 0.35 });
      d.poly([[x - 0.9, y - 3], [x + 0.9, y - 3], [x, y - 1.2]], { fill: [20, 24, 33], w: 0.2 });
      d.text(m.label, x, y - 8.8, { size: 7.5, bold: true });
    }
  }
  const lineQ = (div, marks, half) => ({ w: 60, h: 18, draw: (d) => scale(d, { x0: 3, x1: 57, y: 11, div, half, marks }) });

  /* events on a fair 1–6 dice: [description, favourable outcomes] */
  const DICE = [
    ['an even number', [2, 4, 6]], ['an odd number', [1, 3, 5]], ['a 6', [6]], ['a 1', [1]], ['less than 7', [1, 2, 3, 4, 5, 6]],
    ['a 7', []], ['more than 1', [2, 3, 4, 5, 6]], ['less than 3', [1, 2]], ['more than 2', [3, 4, 5, 6]], ['a multiple of 3', [3, 6]], ['0', []],
  ];

  topic('6.05.01', {
    title: 'Use the vocabulary of probability',
    notes: [
      '**Probability** is how likely an event is to happen.',
      'From least to most likely: **impossible**, **unlikely**, **even chance**, **likely**, **certain**.',
      'Even chance: it happens in **half** of the equally likely outcomes.',
      'Always give a **reason** based on the facts, not on what you want to happen.',
    ],
    example: { q: 'A bag holds 9 red counters and 1 blue counter. One is picked without looking. Describe the chance of picking red, blue and green.', steps: ['Red: 9 out of 10 counters are red, so likely', 'Blue: only 1 out of 10 is blue, so unlikely', 'Green: there are no green counters, so impossible'], a: 'Red likely, blue unlikely, green impossible' },
    tips: ['Unlikely does not mean impossible. A small chance, like winning a raffle, can still happen.', 'Count the outcomes: 3 out of 6 is exactly half, so even chance.'],
    support: (r) => {
      let R, B; do { R = r.int(1, 9); B = r.int(1, 9); } while (R === B || R + B > 12);
      const T = R + B, c3 = r.pick(['green', 'yellow']);
      return { q: 'A bag holds ' + R + ' red counter' + (R === 1 ? '' : 's') + ' and ' + B + ' blue counter' + (B === 1 ? '' : 's') + '. Describe the chance of picking', calc: false, parts: [
        { q: 'a red counter', a: cap(word(R, T)), w: [R + ' out of ' + T + (R === 1 ? ' is' : ' are') + ' red'] },
        { q: 'a blue counter', a: cap(word(B, T)), w: [B + ' out of ' + T + (B === 1 ? ' is' : ' are') + ' blue'] },
        { q: 'a ' + c3 + ' counter', a: 'Impossible', w: ['There are no ' + c3 + ' counters'] },
      ] };
    },
    core: (r) => {
      const N = r.pick([6, 8, 10]), b = r.not(1, N - 1, [N / 2]), ev = r.pick(DICE.filter((e) => e[1].length !== 1 && e[0] !== '0'));
      return { calc: false, parts: [
        { q: 'A spinner has ' + N + ' equal sections and ' + b + (b === 1 ? ' is' : ' are') + ' blue. Describe the chance of landing on blue and of not landing on blue.', a: 'Blue is ' + word(b, N) + ' (' + b + ' out of ' + N + '); not blue is ' + word(N - b, N) + ' (' + (N - b) + ' out of ' + N + ')', w: ['Not blue: ' + N + ' − ' + b + ' = ' + (N - b) + (N - b === 1 ? ' section' : ' sections')] },
        { q: 'Describe the chance that a fair 1–6 dice lands on ' + ev[0] + '. Give a reason.', a: cap(word(ev[1].length, 6)) + ': ' + ev[1].length + ' out of 6' + (ev[1].length ? ' (' + ev[1].join(', ') + ')' : ''), w: ['Count the numbers that work'] },
      ] };
    },
    extend: (r) => {
      const S = r.pick([
        { q: 'red is likely, blue is unlikely and green is impossible', a: 'e.g. 7 red, 3 blue, 0 green (red 6 to 9, blue 1 to 4, no green)', w: 'Likely: more than 5 of 10.  Unlikely: fewer than 5 but not 0.  Impossible: 0' },
        { q: 'red has an even chance, and blue and green are both unlikely', a: 'e.g. 5 red, 3 blue, 2 green (5 red, the other 5 split, none 0)', w: 'Even chance: exactly 5 of 10.  Unlikely: fewer than 5 but not 0' },
        { q: 'picking red is certain', a: '10 red, 0 blue, 0 green: every counter must be red', w: 'Certain: it must happen, so every counter is red' },
        { q: 'blue is likely, red is unlikely and green is unlikely', a: 'e.g. 6 blue, 2 red, 2 green (blue 6 to 8, red and green at least 1 each)', w: 'Likely: more than 5 of 10.  Unlikely: fewer than 5 but not 0' },
      ]);
      const nm = r.name(), ev = r.pick(['it will rain tomorrow', 'they will win the raffle', 'the bus will be late']);
      return { calc: false, parts: [
        { q: 'A bag has 10 counters coloured red, blue or green. Choose how many of each colour so that ' + S.q + '.', a: S.a, w: [S.w] },
        { q: nm + ' says, “It is unlikely ' + ev + ', so it will not happen.” Is ' + nm + ' right? Explain.', a: 'No: unlikely is not impossible. There is a small chance, so it could still happen' },
      ] };
    },
  });

  // simple events with probabilities on a quarters scale: [text, numerator, denominator]
  const QUARTER = () => [
    ['A coin lands on heads', 1, 2], ['A 1–6 dice shows 0', 0, 6], ['A 1–6 dice shows less than 7', 6, 6],
    ['A spinner (3 of 4 equal parts yellow) lands on yellow', 3, 4], ['A spinner (1 of 4 equal parts red) lands on red', 1, 4],
    ['A red card from 52 cards (26 are red)', 26, 52], ['A blue ball from a bag of 4 red balls', 0, 4],
    ['Red from a bag of 3 red and 1 blue', 3, 4], ['Blue from a bag of 3 red and 1 blue', 1, 4],
  ];
  function pickDistinct(r, pool, k) { for (;;) { const e = r.shuffle(pool).slice(0, k); if (new Set(e.map((x) => x[1] / x[2])).size === k) return e; } }

  topic('6.05.02', {
    title: 'Place events on a probability number line',
    notes: [
      'A probability line goes from **0** (impossible) to **1** (certain).',
      'Even chance is in the middle, at {1|2}. Unlikely events go below it, likely events above it.',
      'Work out each probability from the facts, then mark it on the line.',
    ],
    example: { q: 'Place on a probability line.  A: a spinner, 3 of 4 equal parts yellow, lands on yellow.  B: a red card from 52 (26 red).  C: a dice shows 0.', diagram: { h: 16, draw: (d) => scale(d, { div: 4, y: 10.5, marks: [{ at: 0.75, label: 'A' }, { at: 0.5, label: 'B' }, { at: 0, label: 'C' }] }) }, steps: ['A: 3 out of 4 are yellow, so P = {3|4} (likely)', 'B: {26|52} = {1|2} (even chance)', 'C: no face shows 0, so P = 0'], a: 'C at 0, B at {1|2}, A at {3|4}' },
    tips: ['Place an event by how likely it really is, not by how much you want it to happen.', 'Nothing goes below 0 or above 1.'],
    support: (r) => {
      const ev = pickDistinct(r, QUARTER().filter((e) => e[1] === 0 || e[1] === e[2] || 2 * e[1] === e[2]), 3), L = ['A', 'B', 'C'];
      return { q: 'Mark each event on the line with its letter.\n' + ev.map((e, i) => L[i] + '   ' + e[0]).join('\n'), diagram: lineQ(2, []), calc: false, a: ev.map((e, i) => L[i] + ' at ' + fr(e[1], e[2])).join(',  '), w: ev.map((e, i) => L[i] + ': ' + word(e[1], e[2])) };
    },
    core: (r) => {
      const ev = pickDistinct(r, QUARTER(), 3), L = ['A', 'B', 'C'];
      return { q: 'Mark each event on the line with its letter.\n' + ev.map((e, i) => L[i] + '   ' + e[0]).join('\n'), diagram: lineQ(4, []), calc: false, a: ev.map((e, i) => L[i] + ' at ' + fr(e[1], e[2])).join(',  '), w: ev.map((e, i) => L[i] + ': P = ' + show(e[1], e[2]) + ' (' + word(e[1], e[2]) + ')') };
    },
    extend: (r) => {
      const N = r.pick([4, 5, 8, 10]), k = r.int(1, N - 1), m = r.int(2, 4), T = N * m, red = k * m;
      let ev; do { ev = r.shuffle(DICE.filter((e) => e[1].length > 0 && e[1].length < 6)).slice(0, 3); } while (new Set(ev.map((e) => e[1].length)).size < 3);
      const ord = ev.slice().sort((p, q) => p[1].length - q[1].length);
      return { calc: false, diagram: lineQ(N, [{ at: k / N, label: 'red' }], N % 2 === 0), parts: [
        { q: 'The arrow shows the probability of picking a red counter from a bag of ' + T + ' counters. How many red counters are in the bag?', a: red + ' red counters', w: ['The line is split into ' + N + ' equal parts, so the arrow is at {' + k + '|' + N + '}', '{' + k + '|' + N + '} of ' + T + ': ' + T + ' ÷ ' + N + ' × ' + k + ' = ' + red] },
        { q: 'A fair 1–6 dice is rolled. Put these in order, least likely first:  ' + ev.map((e) => e[0]).join(',  '), a: ord.map((e) => e[0] + ' (' + fr(e[1].length, 6) + ')').join(',  '), w: ord.map((e) => e[0] + ': ' + e[1].length + ' out of 6') },
      ] };
    },
  });

  /* dice rules for two-player games */
  const RULES = [
    ['an even number', [2, 4, 6]], ['an odd number', [1, 3, 5]], ['a 6', [6]], ['1, 2, 3, 4 or 5', [1, 2, 3, 4, 5]], ['1, 2 or 3', [1, 2, 3]],
    ['4 or 5', [4, 5]], ['4, 5 or 6', [4, 5, 6]], ['1 or 2', [1, 2]], ['5 or 6', [5, 6]], ['a 1', [1]], ['3 or 4', [3, 4]],
  ];
  function diceGame(r, wantFair) {
    for (;;) {
      const [a, b] = r.shuffle(RULES).slice(0, 2);
      if (a[1].some((v) => b[1].includes(v))) continue;
      if (wantFair != null && (a[1].length === b[1].length) !== wantFair) continue;
      return { a, b, fair: a[1].length === b[1].length };
    }
  }

  topic('6.05.03', {
    title: 'Recognise fair and unfair outcomes',
    notes: [
      'A dice, coin or spinner is **fair** if every outcome is equally likely. If not, it is **biased**.',
      'A **game** is fair if every player has the **same chance** of winning.',
      'To check, count the outcomes that help each player and compare their probabilities.',
      'Two players does **not** make a game fair.',
    ],
    example: { q: 'A bag holds 5 red, 3 blue and 2 yellow balls. Sam wins on red. Tia wins on blue or yellow. Is the game fair?', steps: ['Total: 5 + 3 + 2 = 10', 'P(Sam wins) = {5|10}', 'P(Tia wins) = {3 + 2|10} = {5|10}', 'The two probabilities are equal'], a: 'Yes, fair: each has {1|2}' },
    tips: ['Count every outcome. Compare each player’s count of winning numbers. Numbers where nobody wins do not matter.', 'A player winning on a 6 has {1|6}; a player winning on 1 to 5 has {5|6}. Not fair!'],
    support: (r) => {
      const G = diceGame(r, r.chance(0.5)), [p, q] = ['Amy', 'Ben'], R = r.int(2, 8), B = r.chance(0.5) ? R : r.not(2, 8, [R]);
      return { calc: false, parts: [
        { q: 'A fair 1–6 dice is rolled. ' + p + ' wins on ' + G.a[0] + '. ' + q + ' wins on ' + G.b[0] + '. Is the game fair?', a: (G.fair ? 'Yes' : 'No') + ': ' + p + ' {' + G.a[1].length + '|6}, ' + q + ' {' + G.b[1].length + '|6}', w: [p + ': ' + G.a[1].join(', ') + ' (' + G.a[1].length + ' out of 6)', q + ': ' + G.b[1].join(', ') + ' (' + G.b[1].length + ' out of 6)'] },
        { q: 'A bag has ' + R + ' red and ' + B + ' blue counters. Red team wins on red, Blue team on blue. Is the game fair?', a: (R === B ? 'Yes' : 'No') + ': P(red) = {' + R + '|' + (R + B) + '}, P(blue) = {' + B + '|' + (R + B) + '}', w: [R === B ? 'Same number of each colour' : 'Different numbers of each colour'] },
      ] };
    },
    core: (r) => {
      const [x, y, z] = r.shuffle(COLS).slice(0, 3), fair = r.chance(0.5);
      let a, b, c; do { b = r.int(1, 5); c = r.int(1, 5); a = fair ? b + c : r.not(2, 10, [b + c]); } while (a < 2);
      const T = a + b + c;
      let R, B; do { R = r.int(2, 8); B = r.int(2, 9); } while (R >= B);
      const d = B - R;
      return { calc: false, parts: [
        { q: 'A bag holds ' + a + ' ' + x + ', ' + b + ' ' + y + ' and ' + c + ' ' + z + ' balls. Sam wins on ' + x + '. Tia wins on ' + y + ' or ' + z + '. Is the game fair? Explain.', a: (fair ? 'Yes' : 'No') + ': P(Sam) = ' + '{' + a + '|' + T + '}, P(Tia) = {' + (b + c) + '|' + T + '}', w: ['Total: ' + a + ' + ' + b + ' + ' + c + ' = ' + T, 'Tia: ' + b + ' + ' + c + ' = ' + (b + c)] },
        { q: 'A bag has ' + R + ' red and ' + B + ' blue counters. Red team wins on red, Blue team on blue. How could you make the game fair?', a: 'e.g. add ' + d + ' red (' + B + ' of each) or take away ' + d + ' blue (' + R + ' of each)' + (d % 2 === 0 ? ', or change ' + d / 2 + ' blue to red' : '') + '. Accept any change that makes red and blue equal', w: ['Fair means the same number of red and blue', B + ' − ' + R + ' = ' + d] },
      ] };
    },
    extend: (r) => {
      const G = diceGame(r, false), nm = r.pick(['Amara', 'Ben', 'Chloe', 'Dev', 'Ella', 'Finn', 'Grace', 'Isla', 'Maya', 'Zara']), N = r.pick([8, 9, 10, 12, 14, 15]);
      return { calc: false, parts: [
        { q: 'A fair 1–6 dice is rolled. Kai wins on ' + G.a[0] + ', ' + nm + ' wins on ' + G.b[0] + '. Kai says, “There are two of us, so we each have a {1|2} chance.” Explain why Kai is wrong.', a: 'Kai has {' + G.a[1].length + '|6} and ' + nm + ' has {' + G.b[1].length + '|6}' + (G.a[1].length + G.b[1].length < 6 ? ', and nobody wins on the other numbers' : '') + '. The chances are not equal', w: ['Kai: ' + G.a[1].join(', ') + ';  ' + nm + ': ' + G.b[1].join(', ')] },
        { q: 'A spinner has ' + N + ' equal sections coloured red, blue and green. Ana wins on red, Ben on blue, Cal on green. Can the spinner be coloured to make the game fair? Explain.', a: N % 3 === 0 ? 'Yes: ' + N / 3 + ' sections of each colour, so each has {1|3}' : 'No: ' + N + ' cannot be split into 3 equal groups', w: ['Fair for 3 players needs the same number of sections for each colour', N + ' ÷ 3 = ' + (N % 3 === 0 ? N / 3 : Math.floor(N / 3) + ' r ' + (N % 3))] },
      ] };
    },
  });

  const WORDS = ['PROBABILITY', 'MATHEMATICS', 'STATISTICS', 'BANANA', 'PARALLEL', 'ASSESSMENT'];

  topic('6.05.04', {
    title: 'Calculate a probability using fractions',
    notes: [
      'When all outcomes are equally likely:  P(event) = {favourable outcomes|total outcomes}',
      'Write the probability as a fraction and **simplify** it.',
      'P(not A) = 1 − P(A).  The probabilities of all the outcomes add up to 1.',
      'Mark the fraction on the probability line from 0 to 1.',
    ],
    example: { q: 'A bag holds 3 red, 5 blue and 2 green counters. Find P(blue) and P(not red). Where does P(blue) go on the line?', steps: ['Total: 3 + 5 + 2 = 10', 'P(blue) = {5|10} = {1|2}: exactly in the middle', 'Not red = blue or green: 7 counters, so P(not red) = {7|10}'], a: 'P(blue) = {1|2} (the middle);  P(not red) = {7|10}' },
    tips: ['Favourable on top, **all** outcomes below: 3 red and 5 blue give P(red) = {3|8}, not {3|5}.', 'Check: P(A) + P(not A) = 1.'],
    support: (r) => {
      let R, B; do { R = r.int(1, 9); B = r.int(1, 9); } while (R === B);
      const T = R + B, wd = r.pick(WORDS), counts = {}; [...wd].forEach((ch) => (counts[ch] = (counts[ch] || 0) + 1));
      const L = r.pick(Object.keys(counts).filter((ch) => counts[ch] > 1));
      return { calc: false, parts: [
        { q: 'A bag has ' + R + ' red counter' + (R === 1 ? '' : 's') + ' and ' + B + ' blue counter' + (B === 1 ? '' : 's') + '. One is picked at random. Find P(red).', a: fr(R, T), w: ['Total: ' + R + ' + ' + B + ' = ' + T, 'P(red) = ' + show(R, T)] },
        { q: 'Find P(blue) for the same bag.', a: fr(B, T), w: ['P(blue) = ' + show(B, T)] },
        { q: 'A letter is picked at random from the word ' + wd + '. What is P(' + L + ')?', a: fr(counts[L], wd.length), w: [wd.length + ' letters, and ' + counts[L] + ' are ' + L] },
      ] };
    },
    core: (r) => {
      const N = 12; let a, b, c; do { a = r.int(1, 6); b = r.int(1, 7); c = N - a - b; } while (c < 1 || a === b || b === c || a === c);
      const D = fr(b, N);
      return { q: 'A spinner has 12 equal sections: ' + a + ' red, ' + b + ' yellow and ' + c + ' blue.', diagram: lineQ(12, [], true), calc: false, parts: [
        { q: 'Find P(yellow). Mark it on the probability line.', a: D + ', marked ' + b + ' twelfth' + (b === 1 ? '' : 's') + ' of the way along', w: ['P(yellow) = ' + show(b, 12), 'The line has 12 parts: count ' + b + ' from 0'] },
        { q: 'Find P(not blue).', a: fr(N - c, N), w: ['Not blue = red or yellow: ' + a + ' + ' + b + ' = ' + (N - c), 'P(not blue) = ' + show(N - c, 12)] },
      ] };
    },
    extend: (r) => {
      const [k, m] = r.pick([[1, 4], [3, 4], [1, 3], [2, 3], [2, 5], [3, 5], [1, 6], [5, 6]]), T = m * r.int(3, 6), red = (T / m) * k;
      let R, B; do { R = r.int(1, 7); B = r.int(2, 11); } while (R >= B);
      return { calc: false, parts: [
        { q: 'A bag has ' + T + ' counters and P(red) = {' + k + '|' + m + '}. How many red counters are there? What is P(not\u00a0red)?', a: red + ' red;  P(not red) = ' + fr(m - k, m), w: ['{' + k + '|' + m + '} of ' + T + ' = ' + T + ' ÷ ' + m + ' × ' + k + ' = ' + red, '1 − {' + k + '|' + m + '} = ' + fr(m - k, m)] },
        { q: 'A bag has ' + R + ' red and ' + B + ' blue counters. How many red counters must be added to make P(red) = {1|2}?', a: n(B - R), w: ['P(red) = {1|2} needs the same number of red and blue', B + ' − ' + R + ' = ' + (B - R)] },
      ] };
    },
  });

  topic('6.05.05', {
    title: 'Estimate probabilities from data and experiments',
    notes: [
      'If you cannot calculate a probability, estimate it with an **experiment** or **survey**.',
      'Record results in a frequency table. One go is called a **trial**.',
      '**Relative frequency** = number of successes ÷ number of trials.',
      '**Expected number** = probability × number of trials.  More trials usually give a better estimate.',
    ],
    example: { q: 'A drawing pin is dropped 50 times and lands point up 36 times. Estimate P(point up). How many times would you expect point up in 200 drops?', steps: ['Relative frequency = {36|50} = {18|25}', 'Expected: {18|25} × 200', '200 ÷ 25 = 8, and 8 × 18 = 144'], a: '{18|25};  about 144 times' },
    tips: ['A few trials rarely match the theory: 3 heads in 4 tosses does not mean the coin is biased.', 'Expected numbers are estimates. Say "about 144", not "exactly 144".'],
    support: (r) => {
      const t = r.pick([20, 40, 50]), h = r.int(Math.round(t * 0.35), Math.round(t * 0.65)), N = r.pick([60, 120, 300, 600]), M = r.pick([50, 100, 200, 400]);
      return { calc: false, parts: [
        { q: 'A coin lands heads ' + h + ' times in ' + t + ' tosses. Give the relative frequency of heads and the theoretical probability.', a: 'Relative frequency ' + fr(h, t) + ';  theoretical {1|2}', w: [show(h, t), 'Heads is 1 of 2 equally likely outcomes'] },
        { q: 'A fair 1–6 dice is rolled ' + N + ' times. About how many sixes would you expect?', a: 'About ' + N / 6, w: ['{1|6} × ' + N + ' = ' + N + ' ÷ 6 = ' + N / 6] },
        { q: 'A fair coin is tossed ' + M + ' times. About how many heads would you expect?', a: 'About ' + M / 2, w: ['{1|2} × ' + M + ' = ' + M / 2] },
      ] };
    },
    core: (r) => {
      const S = r.pick([20, 25, 30, 40, 50]), w = r.int(Math.round(S * 0.2), Math.round(S * 0.7)), k = r.int(6, 20), N = S * k;
      const ctx = r.pick([['walk to school', 'walks'], ['have a pet', 'has a pet'], ['bring a packed lunch', 'brings a packed lunch']]);
      return { calc: false, parts: [
        { q: 'In a survey of ' + S + ' pupils, ' + w + ' ' + ctx[0] + '. Estimate the probability that a pupil ' + ctx[1] + '.', a: fr(w, S), w: ['Relative frequency = ' + show(w, S)] },
        { q: 'The school has ' + N + ' pupils. About how many ' + ctx[0] + '?', a: 'About ' + w * k, w: ['{' + w + '|' + S + '} × ' + N, N + ' ÷ ' + S + ' = ' + k + ', and ' + k + ' × ' + w + ' = ' + w * k] },
      ] };
    },
    extend: (r) => {
      const R = r.pick([12, 18, 24]), s = R / 6 + r.int(2, 3), nm = r.name();
      const t1 = r.pick([10, 20]), x1 = r.int(Math.round(t1 * 0.3), Math.round(t1 * 0.9)), t2 = r.pick([200, 250]), x2 = (r.pick([56, 60, 64, 68, 72]) * t2) / 100, D = t2 * r.pick([2, 4, 5]);
      return { calc: false, parts: [
        { q: nm + ' rolls a dice ' + R + ' times and gets ' + s + ' sixes. ' + nm + ' says the dice must be biased. Is ' + nm + ' right? Explain.', a: 'Not necessarily: you would expect about ' + R / 6 + ' sixes, but ' + R + ' rolls is too few to be sure', w: ['{1|6} × ' + R + ' = ' + R / 6] },
        { q: 'Ben drops a pin ' + t1 + ' times: point up ' + x1 + ' times. Mia drops it ' + t2 + ' times: point up ' + x2 + ' times. Whose estimate is better? Use it to estimate point up in ' + D + ' drops.', a: 'Mia’s (more trials);  about ' + (x2 * D) / t2, w: ['Mia: ' + show(x2, t2), D + ' ÷ ' + t2 + ' = ' + D / t2 + ', and ' + D / t2 + ' × ' + x2 + ' = ' + (x2 * D) / t2] },
      ] };
    },
  });
})();
