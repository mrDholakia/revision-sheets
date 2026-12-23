/* Year 8 · Unit 8.01 Frequency Tables */
(function () {
  const { topic, fmt: F } = RS;
  const n = F.n;

  /* A ruled table for a diagram. rows: arrays of cell strings; widths: column widths in mm.
     boldCol: first column bold (row labels); boldRow: first row bold (headings). */
  const table = (rows, widths, o = {}) => {
    const rh = o.rh || 5.5, size = o.size || 8;
    const W = widths.reduce((a, b) => a + b, 0), H = rh * rows.length;
    return {
      w: W + 1, h: H + 1,
      draw: (d) => {
        for (let i = 0; i <= rows.length; i++) d.line(0.5, 0.5 + i * rh, 0.5 + W, 0.5 + i * rh, { w: 0.25 });
        let x = 0.5;
        d.line(x, 0.5, x, 0.5 + H, { w: 0.25 });
        widths.forEach((cw) => { x += cw; d.line(x, 0.5, x, 0.5 + H, { w: 0.25 }); });
        rows.forEach((row, i) => {
          let cx = 0.5;
          row.forEach((c, j) => {
            const bold = (o.boldCol !== false && j === 0) || (o.boldRow && i === 0);
            d.text(String(c), cx + widths[j] / 2, 0.5 + i * rh + rh / 2, { size, bold });
            cx += widths[j];
          });
        });
      },
    };
  };
  /** horizontal table: label column then one column per value */
  /** S ÷ N for a working line: exact if it ends within 3 d.p., otherwise cut off (not rounded) with dots */
  const cut3 = (S, N) => ((S * 1000) % N === 0 ? n(S / N) : n(Math.floor(S * 1000 / N) / 1000, { dp: 3 }) + '…');
  const hTable = (rows, lw = 24, cw = 7) => table(rows, [lw].concat(rows[0].slice(1).map(() => cw)));

  /* ---------- data contexts ---------- */
  const DISC = [
    { intro: (N) => 'the number of goals scored in ' + N + ' football matches', col: 'Goals (x)', lo: 0, unit: 'goals', one: 'goal', who: 'matches' },
    { intro: (N) => 'the number of pets owned by ' + N + ' pupils', col: 'Pets (x)', lo: 0, unit: 'pets', one: 'pet', who: 'pupils' },
    { intro: (N) => 'the number of siblings of ' + N + ' pupils', col: 'Siblings (x)', lo: 0, unit: 'siblings', one: 'sibling', who: 'pupils' },
    { intro: (N) => 'the number of books read last month by ' + N + ' pupils', col: 'Books (x)', lo: 0, unit: 'books', one: 'book', who: 'pupils' },
    { intro: (N) => 'the marks out of 10 scored by ' + N + ' pupils in a quiz', col: 'Mark (x)', lo: 5, unit: 'marks', one: 'mark', who: 'pupils' },
    { intro: (N) => (N === 'some' ? 'the number of people in some cars' : 'the number of people in each of ' + N + ' cars'), col: 'People (x)', lo: 1, unit: 'people', one: 'person', who: 'cars' },
  ];
  const CONT = [
    { what: 'heights of {N} plants, to the nearest cm', plain: 'heights of {N} plants, in cm', short: '{N} plant heights, in cm', v: 'h', unit: 'cm', head: 'Height h (cm)', starts: [10, 20, 30], widths: [5, 10] },
    { what: 'times, in seconds, that {N} pupils took to solve a puzzle', plain: 'times, in seconds, that {N} pupils took to solve a puzzle', short: '{N} pupils\' times to solve a puzzle, in seconds', v: 't', unit: 's', head: 'Time t (s)', starts: [20, 30, 40], widths: [10] },
    { what: 'masses of {N} apples, to the nearest gram', plain: 'masses of {N} apples, in grams', v: 'm', unit: 'g', head: 'Mass m (g)', starts: [80, 100, 120], widths: [10, 20] },
    { what: 'lengths of {N} leaves, to the nearest mm', plain: 'lengths of {N} leaves, in mm', short: '{N} leaf lengths, in mm', v: 'L', unit: 'mm', head: 'Length L (mm)', starts: [20, 30, 40], widths: [5, 10] },
  ];
  const u = (c, v) => v + ' ' + (+v === 1 ? c.one : c.unit);
  const sum = (a) => a.reduce((s, v) => s + v, 0);
  const cls = (v, lo, w) => lo + '\u00a0≤\u00a0' + v + '\u00a0<\u00a0' + (lo + w); // no-break spaces: a class never splits over two lines
  /** a printed frequency table for pupils to fill in: first column (values or classes, '' to leave blank), Tally, Frequency */
  const blankFreq = (head, firsts, w0, W = 68) => table([[head, 'Tally', 'Frequency']].concat(firsts.map((v) => [v, '', ''])), [w0, W - w0 - 19, 19], { boldCol: false, boldRow: true, rh: 5.4 });
  /** frequencies with one clear highest value */
  const freqsUniqueMax = (r, k, lo, hi) => {
    const f = []; for (let i = 0; i < k; i++) f.push(r.int(lo, hi));
    const m = r.int(0, k - 1); f[m] = Math.max(...f.filter((_, i) => i !== m)) + r.int(1, 3);
    return f;
  };
  /** median of a discrete table */
  const medianOf = (xs, fs) => {
    const list = []; xs.forEach((x, i) => { for (let j = 0; j < fs[i]; j++) list.push(x); });
    const N = list.length;
    return N % 2 ? list[(N - 1) / 2] : (list[N / 2 - 1] + list[N / 2]) / 2;
  };
  const running = (fs) => { let s = 0; return fs.map((f) => (s += f)); };

  topic('8.01.01', {
    title: 'Constructing a frequency table',
    notes: [
      '**Discrete** data is counted (goals, pets). **Continuous** data is measured (height, time).',
      'Go through the list and **tally** each value, bundling the marks in fives. Then count the tallies.',
      'Continuous data goes into **classes** written with inequalities, e.g. 10 ≤ h < 15.',
      'Classes have **no gaps and no overlaps**, so every value fits in exactly one class.',
      '**Check:** the frequencies must add up to the number of values.',
    ],
    example: {
      q: 'Heights of 10 plants (cm): 12.4, 18.0, 15.6, 20.0, 10.0, 19.9, 16.2, 13.8, 22.5, 17.1. Use classes of width 5 cm.',
      steps: ['Classes: 10\u00a0≤\u00a0h\u00a0<\u00a015,  15\u00a0≤\u00a0h\u00a0<\u00a020,  20\u00a0≤\u00a0h\u00a0<\u00a025', 'Tally each value: 20.0 goes in 20 ≤ h < 25, not 15 ≤ h < 20', 'Count: 3, 5, 2.  Check: 3 + 5 + 2 = 10 ✓'],
      a: 'frequencies 3, 5 and 2',
    },
    tips: ['A value on a boundary goes in the class that **starts** with it: 20 goes in 20 ≤ h < 25.', 'Cross off each value as you tally it so none are missed or counted twice.'],
    support: (r) => {
      const c = r.pick(DISC);
      const xs = [0, 1, 2, 3, 4].map((i) => c.lo + i), fs = xs.map(() => r.int(1, 6));
      const N = sum(fs), list = [];
      xs.forEach((x, i) => { for (let j = 0; j < fs[i]; j++) list.push(x); });
      const t = xs[r.int(2, 3)], more = sum(fs.filter((_, i) => xs[i] >= t));
      return {
        q: 'This list shows ' + c.intro(N) + ':\n' + r.shuffle(list).join(', '),
        diagram: blankFreq(c.col.replace(' (x)', ''), xs, 22),
        parts: [
          { q: 'Complete the frequency table.', a: xs.map((x, i) => x + ': ' + fs[i]).join(',  ') + '  (total ' + N + ')', w: ['Tally each value, then count the tallies.', 'Check: ' + fs.join(' + ') + ' = ' + N + ' ✓'] },
          { q: 'How many ' + c.who + ' had ' + t + ' or more ' + c.unit + '?', a: String(more), w: [fs.filter((_, i) => xs[i] >= t).join(' + ') + ' = ' + more] },
        ],
      };
    },
    core: (r) => {
      const c = r.pick(CONT), s = r.pick(c.starts), w = r.pick(c.widths);
      const fs = [r.int(1, 4), r.int(3, 6), r.int(2, 4), r.int(1, 3)]; // at most 17 values, so the list leaves room beside the table
      const bi = r.int(1, 3), bVal = s + bi * w, vals = [];
      fs.forEach((f, i) => {
        const lo = s + i * w;
        for (let j = 0; j < f; j++) vals.push(i === bi && j === 0 ? lo : r.int(lo, lo + w - 1));
      });
      const N = vals.length;
      const classes = fs.map((_, i) => cls(c.v, s + i * w, w));
      return {
        q: 'Here are the ' + c.what.replace('{N}', N) + ':\n' + r.shuffle(vals).join(', '),
        diagram: blankFreq(c.head, classes, 26, 60),
        parts: [
          { q: 'Complete the grouped frequency table.', a: classes.map((k, i) => k + ': ' + fs[i]).join(';  '), w: ['Tally each value into its class.', 'Check: ' + fs.join(' + ') + ' = ' + N + ' ✓'] },
          { q: 'Which class did you put ' + bVal + ' ' + c.unit + ' in? Explain why.', a: classes[bi] + ', because ' + bVal + ' is included in "' + bVal + ' ≤ ' + c.v + '" but not in "' + c.v + ' < ' + bVal + '"', w: ['The class ' + classes[bi - 1] + ' stops just below ' + bVal + '.'] },
        ],
      };
    },
    extend: (r) => {
      const c = r.pick(CONT.filter((k) => k.unit !== 'g')), s = r.pick(c.starts), w = r.pick(c.widths);
      const fs = [r.int(2, 3), r.int(3, 4), r.int(2, 3), 1]; // at most 11 values, so the list leaves room beside the table
      const vals = [];
      fs.forEach((f, i) => {
        const lo = s + i * w;
        for (let j = 0; j < f; j++) vals.push(i > 0 && j === 0 && r.chance(0.6) ? lo : lo + r.int(1, w * 10 - 1) / 10);
      });
      const N = vals.length;
      const bad = fs.map((_, i) => (s + i * w) + '–' + (s + (i + 1) * w)).join(', ');
      const classes = fs.map((_, i) => cls(c.v, s + i * w, w));
      return {
        q: 'Here are ' + c.short.replace('{N}', N) + ':\n' + r.shuffle(vals).map((v) => v.toFixed(1)).join(', '),
        diagram: blankFreq(c.head, fs.map(() => ''), 26, 60),
        parts: [
          { q: 'Why are the classes ' + bad + ' not suitable?', a: 'They overlap: a value such as ' + (s + w) + '.0 would fit in two classes. Use inequalities so each value fits in exactly one class.' },
          { q: 'Fill in the table with ' + fs.length + ' correct classes of width ' + w + ' ' + c.unit + '.', a: classes.map((k, i) => k + ': ' + fs[i]).join(';  '), w: ['Classes: ' + classes.join(',  '), 'Values on a boundary go in the class that starts with them.', 'Check: ' + fs.join(' + ') + ' = ' + N + ' ✓'] },
        ],
      };
    },
  });

  topic('8.01.02', {
    title: 'Mode and range from a table',
    notes: [
      'The **mode** is the value with the **highest frequency**. Read across from the biggest frequency to its value.',
      'For grouped data, the **modal class** is the class with the highest frequency.',
      '**Range** = highest value − lowest value, using the **values** column.',
      'A value with a frequency of 0 did not happen, so it does not count for the range.',
    ],
    example: {
      q: 'Find the mode and the range of the goals scored in 25 matches.',
      diagram: hTable([['Goals (x)', 0, 1, 2, 3, 5], ['Frequency (f)', 3, 7, 9, 4, 2]]),
      steps: ['Highest frequency is 9. Read across: 2 goals', 'The mode is 2, not 9 (9 is how many matches)', 'Range: highest value 5, lowest value 0: 5 − 0 = 5'],
      a: 'Mode = 2 goals, range = 5 goals',
    },
    tips: ['The mode and range are **values**, never frequencies.', 'Do not find the range of the frequencies (9 − 2 = 7 is wrong here).'],
    support: (r) => {
      const c = r.pick(DISC), xs = [0, 1, 2, 3, 4, 5].map((i) => c.lo + i), fs = freqsUniqueMax(r, 6, 1, 8);
      const mi = fs.indexOf(Math.max(...fs));
      return {
        q: 'The table shows ' + c.intro(sum(fs)) + '.',
        diagram: hTable([[c.col].concat(xs), ['Frequency (f)'].concat(fs)]),
        parts: [
          { q: 'Write down the mode.', a: u(c, xs[mi]), w: ['Highest frequency is ' + fs[mi] + ', so the mode is ' + xs[mi]] },
          { q: 'Work out the range.', a: u(c, (xs[5] - xs[0])), w: [xs[5] + ' − ' + xs[0] + ' = ' + (xs[5] - xs[0])] },
        ],
      };
    },
    core: (r) => {
      const g = r.pick(CONT), s = r.pick(g.starts), w = r.pick(g.widths);
      const gf = freqsUniqueMax(r, 5, 1, 9), gm = gf.indexOf(Math.max(...gf)), N = sum(gf);
      const rows = [[g.head, 'Frequency']].concat(gf.map((f, i) => [cls(g.v, s + i * w, w), f]));
      const top = s + 5 * w;
      return {
        q: 'The table shows the ' + g.plain.replace('{N}', N) + '.',
        diagram: table(rows, [30, 18], { boldCol: false, boldRow: true, rh: 5.2 }),
        parts: [
          { q: 'Write down the modal class.', a: cls(g.v, s + gm * w, w), w: ['Highest frequency is ' + gf[gm]] },
          { q: 'Explain why you cannot find the exact range. What must the range be less than?', a: 'The table does not show the actual smallest and largest values. The range must be less than ' + (top - s) + ' ' + g.unit, w: ['The smallest value is at least ' + s + ' and the largest is less than ' + top, top + ' − ' + s + ' = ' + (top - s)] },
        ],
      };
    },
    extend: (r) => {
      const c = r.pick(DISC), xs = [0, 1, 2, 3, 4, 5].map((i) => c.lo + i), nm = r.name();
      let fs, mi;
      do { fs = freqsUniqueMax(r, 6, 2, 9); fs[0] = 0; mi = fs.indexOf(Math.max(...fs)); } while (mi !== fs.lastIndexOf(fs[mi]) || fs[mi] === xs[mi]);
      return {
        q: 'The table shows ' + c.intro(sum(fs)) + '.',
        diagram: hTable([[c.col].concat(xs), ['Frequency (f)'].concat(fs)]),
        parts: [
          { q: nm + ' says the mode is ' + fs[mi] + '. Is ' + nm + ' right? Explain.', a: 'No. ' + fs[mi] + ' is the highest frequency; the mode is the value ' + u(c, xs[mi]) + '.' },
          { q: nm + ' says the range is ' + xs[5] + ' − ' + xs[0] + ' = ' + (xs[5] - xs[0]) + '. Explain the mistake and find the correct range.', a: 'The value ' + xs[0] + ' has frequency 0, so it did not happen. Lowest value is ' + xs[1] + ': range = ' + xs[5] + ' − ' + xs[1] + ' = ' + u(c, (xs[5] - xs[1])) },
        ],
      };
    },
  });

  topic('8.01.03', {
    title: 'The mean from a frequency table',
    notes: [
      'Each row stands for several equal values. Add an **fx** row (or column): value × frequency.',
      'Σ (sigma) means "add them all up". Σf is the total frequency.',
      '**Mean = Σfx ÷ Σf**',
      'Grouped data: use the **midpoint** of each class as x. The answer is an **estimate**.',
    ],
    example: {
      q: 'A café records how many cakes 20 customers bought. Find the mean.',
      diagram: hTable([['x', 0, 1, 2, 3, 4, 'Total'], ['f', 5, 6, 4, 3, 2, 20], ['fx', 0, 6, 8, 9, 8, 31]], 10, 8.5),
      steps: ['Work out fx for each value, e.g. 3\u00a0×\u00a03\u00a0=\u00a09', 'Add the columns: Σf = 20 and Σfx = 31', 'Mean = Σfx ÷ Σf = 31 ÷ 20 = 1.55'],
      a: 'Mean = 1.55 cakes',
    },
    tips: ['Divide by the **total frequency** (20), not by the number of rows (5).', 'Sense check: the mean must lie between the lowest and highest values.'],
    support: (r) => {
      const c = r.pick(DISC), xs = [0, 1, 2, 3, 4].map((i) => c.lo + i), N = r.pick([10, 20, 20, 25]);
      // split N into 5 positive frequencies
      const cuts = r.shuffle(Array.from({ length: N - 1 }, (_, i) => i + 1)).slice(0, 4).sort((a, b) => a - b);
      const fs = [cuts[0], cuts[1] - cuts[0], cuts[2] - cuts[1], cuts[3] - cuts[2], N - cuts[3]];
      const fx = xs.map((x, i) => x * fs[i]), S = sum(fx);
      return {
        q: 'The table shows ' + c.intro(N) + '.', calc: false,
        diagram: hTable([[c.col].concat(xs), ['Frequency (f)'].concat(fs)]),
        parts: [
          { q: 'Add an fx row to the table. Find Σf and Σfx.', a: 'Σf = ' + N + ',  Σfx = ' + S, w: ['fx: ' + fx.join(', '), 'Σfx = ' + fx.join(' + ') + ' = ' + S] },
          { q: 'Work out the mean.', a: u(c, n(F.round(S / N, 2))), w: [S + ' ÷ ' + N + ' = ' + n(F.round(S / N, 2))] },
        ],
      };
    },
    core: (r) => {
      const c = r.pick(DISC), k = r.int(5, 6), xs = []; for (let i = 0; i < k; i++) xs.push(c.lo + i);
      let fs, S, N;
      do { fs = xs.map(() => r.int(1, 9)); N = sum(fs); S = sum(xs.map((x, i) => x * fs[i])); } while ((S * 100) % N === 0 || Math.abs((S * 10 / N) % 1 - 0.5) < 0.02);
      const fx = xs.map((x, i) => x * fs[i]);
      return {
        q: 'The table shows ' + c.intro(N) + '.\nWork out the mean. Give your answer to 1 decimal place.', calc: true,
        diagram: hTable([[c.col].concat(xs), ['Frequency (f)'].concat(fs)]),
        a: u(c, n(F.round(S / N, 1), { dp: 1 })),
        w: ['fx: ' + fx.join(', '), 'Σf = ' + N + ',  Σfx = ' + S, 'Mean = ' + S + ' ÷ ' + N + ' = ' + cut3(S, N) + ' = ' + n(F.round(S / N, 1), { dp: 1 }) + ' (1 d.p.)'],
      };
    },
    extend: (r) => {
      if (r.chance(0.5)) {
        // grouped: estimate the mean using midpoints
        const g = r.pick(CONT), s = r.pick(g.starts), w = 10;
        let fs, S, N;
        do { fs = [r.int(2, 6), r.int(4, 10), r.int(3, 9), r.int(1, 5)]; N = sum(fs); S = sum(fs.map((f, i) => f * (s + i * w + w / 2))); } while ((S * 10) % N === 0 || Math.abs((S * 10 / N) % 1 - 0.5) < 0.02);
        const mids = fs.map((_, i) => s + i * w + w / 2);
        const rows = [[g.head, 'Frequency']].concat(fs.map((f, i) => [cls(g.v, s + i * w, w), f]));
        return {
          q: 'The table shows the ' + g.plain.replace('{N}', N) + '.', calc: true,
          diagram: table(rows, [30, 18], { boldCol: false, boldRow: true }),
          parts: [
            { q: 'Estimate the mean. Give your answer to 1 d.p.', a: n(F.round(S / N, 1), { dp: 1 }) + ' ' + g.unit, w: ['Midpoints: ' + mids.join(', '), 'fx: ' + fs.map((f, i) => f * mids[i]).join(', '), 'Σfx = ' + S + ',  Σf = ' + N, S + ' ÷ ' + N + ' = ' + cut3(S, N) + ' = ' + n(F.round(S / N, 1), { dp: 1 }) + ' (1 d.p.)'] },
            { q: 'Explain why your answer is only an estimate.', a: 'We do not know the exact values. Using midpoints assumes every value is in the middle of its class.' },
          ],
        };
      }
      // working backwards: one unknown frequency
      const c = r.pick(DISC), xs = [0, 1, 2, 3].map((i) => c.lo + i);
      let fs, j, kk, m, S0, N0;
      do {
        fs = xs.map(() => r.int(2, 9)); j = r.int(1, 3); kk = fs[j];
        const N = sum(fs), S = sum(xs.map((x, i) => x * fs[i])); m = S / N;
        S0 = S - xs[j] * kk; N0 = N - kk;
      } while (Math.abs(m * 10 - Math.round(m * 10)) > 1e-9 || Number.isInteger(F.round(m, 1)) || Math.abs(xs[j] - m) < 1e-9);
      m = F.round(m, 1);
      const show = fs.map((f, i) => (i === j ? 'k' : f));
      const lhsK = xs[j], rhsK = m, diff = F.round(lhsK - rhsK, 1), rhsC = F.round(m * N0 - S0, 1);
      return {
        q: 'The table shows ' + c.intro('some') + '. The mean is exactly ' + n(m) + '.\nForm an equation and solve it to find k.', calc: true,
        diagram: hTable([[c.col].concat(xs), ['Frequency (f)'].concat(show)]),
        a: 'k = ' + kk,
        w: ['Σf = ' + N0 + ' + k,   Σfx = ' + S0 + ' + ' + F.term(xs[j], 'k'), 'Σfx = mean × Σf:  ' + S0 + ' + ' + F.term(xs[j], 'k') + ' = ' + n(m) + '(' + N0 + ' + k)', S0 + ' + ' + F.term(xs[j], 'k') + ' = ' + n(F.round(m * N0, 1)) + ' + ' + n(m) + 'k',
          (diff > 0 ? n(diff) + 'k = ' + n(rhsC) : n(-diff) + 'k = ' + n(-rhsC)), 'k = ' + kk],
      };
    },
  });

  topic('8.01.04', {
    title: 'The median from a frequency table',
    notes: [
      'The median is the **middle value** when the data is in order. A frequency table is already in order.',
      'With n values, the median is the **(n\u00a0+\u00a01)\u00a0÷\u00a02\u00a0th** value.',
      'Use **cumulative frequency** (a running total) to find which row that value is in.',
      'Grouped data: the **median class** is the class that contains the middle value.',
    ],
    example: {
      q: '25 pupils recorded how many books they read. Find the median.',
      diagram: hTable([['Books (x)', 0, 1, 2, 3, 4], ['Frequency (f)', 3, 6, 8, 5, 3]]),
      steps: ['n = 25, so the median is the (25\u00a0+\u00a01)\u00a0÷\u00a02\u00a0=\u00a013th value', 'Running totals: 3, 9, 17, 22, 25', 'Values 10 to 17 are all 2 books, so the 13th is 2'],
      a: 'Median = 2 books',
    },
    tips: ['Work out the median from the **values**, not from the frequencies.', 'If n is even, the median is halfway between the two middle values.'],
    support: (r) => {
      const c = r.pick(DISC), xs = [0, 1, 2, 3, 4].map((i) => c.lo + i);
      let fs; do { fs = xs.map(() => r.int(1, 7)); } while (sum(fs) % 2 === 0);
      const N = sum(fs), pos = (N + 1) / 2, cf = running(fs), med = medianOf(xs, fs);
      return {
        q: 'The table shows ' + c.intro('some') + '.',
        diagram: hTable([[c.col].concat(xs), ['Frequency (f)'].concat(fs)]),
        parts: [
          { q: 'Find the total frequency. Which value in the list is the median?', a: N + ' values, so the ' + F.ord(pos) + ' value', w: [fs.join(' + ') + ' = ' + N, '(' + N + ' + 1) ÷ 2 = ' + pos] },
          { q: 'Find the median.', a: u(c, med), w: ['Running totals: ' + cf.join(', ')] },
        ],
      };
    },
    core: (r) => {
      const c = r.pick(DISC), k = r.int(5, 6), xs = []; for (let i = 0; i < k; i++) xs.push(c.lo + i);
      let fs; do { fs = xs.map(() => r.int(1, 8)); } while (sum(fs) % 2 === 1 || (r.chance(0.4) && Number.isInteger(medianOf(xs, fs))));
      const N = sum(fs), cf = running(fs), med = medianOf(xs, fs);
      return {
        q: 'The table shows ' + c.intro(N) + '.\nFind the median.',
        diagram: hTable([[c.col].concat(xs), ['Frequency (f)'].concat(fs)]),
        a: u(c, n(med)),
        w: ['n = ' + N + ': median is the (' + N + ' + 1) ÷ 2 = ' + n((N + 1) / 2) + 'th value', 'so halfway between the ' + F.ord(N / 2) + ' and ' + F.ord(N / 2 + 1) + ' values', 'Running totals: ' + cf.join(', '),
          Number.isInteger(med) ? 'Both are ' + med : 'They are ' + Math.floor(med) + ' and ' + Math.ceil(med) + ', so the median is ' + n(med)],
      };
    },
    extend: (r) => {
      if (r.chance(0.5)) {
        const c = r.pick(DISC), xs = [0, 1, 2, 3, 4].map((i) => c.lo + i), nm = r.name();
        let fs, med; do { fs = xs.map(() => r.int(1, 9)); med = medianOf(xs, fs); } while (sum(fs) % 2 === 0 || med === xs[2]);
        const N = sum(fs), cf = running(fs);
        return {
          q: 'The table shows ' + c.intro(N) + '.\n' + nm + ' says the median is ' + xs[2] + ' because it is in the middle of the table. Explain the mistake and find the correct median.',
          diagram: hTable([[c.col].concat(xs), ['Frequency (f)'].concat(fs)]),
          a: 'Median = ' + u(c, med) + '. It is the middle of the ' + N + ' values, not the middle of the table.',
          w: ['n = ' + N + ', so the median is the (' + N + ' + 1) ÷ 2 = ' + F.ord((N + 1) / 2) + ' value', 'Running totals: ' + cf.join(', '), 'The ' + F.ord((N + 1) / 2) + ' value is ' + med],
        };
      }
      const g = r.pick(CONT), s = r.pick(g.starts), w = r.pick(g.widths);
      let gf, gN; do { gf = [r.int(2, 8), r.int(3, 10), r.int(3, 10), r.int(1, 6), r.int(1, 4)]; gN = sum(gf); } while (gN % 2 === 0);
      const gcf = running(gf), gpos = (gN + 1) / 2, gi = gcf.findIndex((t) => t >= gpos);
      const rows = [[g.head, 'Frequency']].concat(gf.map((f, i) => [cls(g.v, s + i * w, w), f]));
      return {
        q: 'The table shows the ' + g.plain.replace('{N}', gN) + '.',
        diagram: table(rows, [30, 18], { boldCol: false, boldRow: true, rh: 5.2 }),
        parts: [
          { q: 'Which class contains the median? Justify your answer.', a: cls(g.v, s + gi * w, w), w: ['n = ' + gN + ', so the median is the ' + F.ord(gpos) + ' value', 'Running totals: ' + gcf.join(', '), 'The ' + F.ord(gpos) + ' value is in ' + cls(g.v, s + gi * w, w)] },
          { q: 'Explain why you cannot find the exact median.', a: 'The table does not show the actual values, only which class they are in.' },
        ],
      };
    },
  });
})();
