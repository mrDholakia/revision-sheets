/* Year 5 · Unit 5.14 Averages */
(function () {
  const { topic, fmt: F } = RS;
  const n = F.n;
  const sum = (a) => a.reduce((s, v) => s + v, 0);
  const sorted = (a) => a.slice().sort((p, q) => p - q);
  const list = (a) => a.map((v) => n(v)).join(', ');
  const median = (a) => { const s = sorted(a), k = s.length; return k % 2 ? s[(k - 1) / 2] : (s[k / 2 - 1] + s[k / 2]) / 2; };
  // k values (whole numbers in [lo, hi]) with the given mean
  function withMean(r, k, mean, lo, hi) {
    for (;;) {
      const v = [...Array(k - 1)].map(() => r.int(lo, hi)), last = k * mean - sum(v);
      if (last >= lo && last <= hi) return r.shuffle(v.concat(last));
    }
  }
  // list with one value appearing `top` times and every other value fewer times
  function modeList(r, k, lo, hi, top) {
    const m = r.int(lo, hi), others = r.shuffle([...Array(hi - lo + 1).keys()].map((i) => lo + i).filter((v) => v !== m));
    const v = Array(top).fill(m); let i = 0;
    while (v.length < k) { v.push(others[i]); if (v.length < k && top > 2 && r.chance(0.3)) v.push(others[i]); i++; }
    return { m, v: r.shuffle(v) };
  }

  topic('5.14.01', {
    title: 'Finding the mode',
    notes: [
      'The **mode** is the value that appears **most often** (the highest frequency).',
      'A tally chart helps you count each value.',
      'The mode is the **value**, not how many times it appears.',
      'There can be two modes, or none. The mode also works for data that are not numbers.',
    ],
    example: { q: 'Goals scored in 10 matches: 2, 0, 1, 3, 1, 2, 1, 4, 1, 0. Find the mode.', steps: ['Tally: 0 twice, 1 four times, 2 twice, 3 once, 4 once', 'The highest frequency is 4, for 1 goal', 'The mode is the value (1), not the frequency (4)'], a: '1 goal' },
    tips: ['The mode is the most common value, not how many times it appears.', 'Cross off each value as you tally it so you do not miss any.'],
    support: (r) => {
      const A = modeList(r, r.int(7, 9), 1, 12, 3);
      const cols = r.shuffle(['red', 'blue', 'green', 'yellow', 'purple']), C = [cols[0], cols[0], cols[0], cols[1], cols[1], cols[2], cols[3]];
      return { calc: false, parts: [
        { q: 'Find the mode of  ' + list(A.v), a: n(A.m), w: [A.m + ' appears 3 times, more than any other number'] },
        { q: 'Find the mode of these colours:  ' + r.shuffle(C).join(', '), a: cols[0][0].toUpperCase() + cols[0].slice(1), w: [cols[0] + ' appears 3 times'] },
      ] };
    },
    core: (r) => {
      const f = r.shuffle([4, 3, 2, 2, 1]), goals = []; f.forEach((c, g) => { for (let i = 0; i < c; i++) goals.push(g); });
      const mg = f.indexOf(4), sh = r.shuffle(goals);
      let a, b; do { a = r.int(2, 9); b = r.int(2, 9); } while (a === b);
      const rest = r.shuffle([...Array(13).keys()].map((i) => i + 1).filter((v) => v !== a && v !== b)).slice(0, 3);
      const bi = r.shuffle([a, a, b, b].concat(rest));
      return { calc: false, parts: [
        { q: 'A team scored these goals in ' + goals.length + ' matches:\n' + list(sh) + '\nFind the mode.', a: mg + (mg === 1 ? ' goal' : ' goals'), w: [[0, 1, 2, 3, 4].map((g) => g + ': ' + (f[g] === 1 ? 'once' : f[g] + ' times')).join(',  '), 'The highest frequency is 4, for ' + mg + (mg === 1 ? ' goal' : ' goals')] },
        { q: 'Find the mode of  ' + list(bi), a: Math.min(a, b) + ' and ' + Math.max(a, b), w: [a + ' and ' + b + ' both appear twice, so there are two modes'] },
      ] };
    },
    extend: (r) => {
      const st = r.int(1, 3), fr = r.shuffle([4, 6, 9, 7, 3].slice(0, 4)), top = fr.indexOf(Math.max(...fr));
      const A = r.int(3, 15); let B; do { B = r.int(3, 15); } while (B === A);
      const ones = r.shuffle([...Array(20).keys()].map((i) => i + 1).filter((v) => v !== A && v !== B)).slice(0, 3);
      const L = r.shuffle([A, A, A, B, B].concat(ones));
      return { calc: false, parts: [
        { q: 'Pupils’ shoe sizes:   ' + fr.map((f, i) => 'size ' + (st + i) + ': ' + f + ' pupils').join(',  ') + '.   What is the modal shoe size?', a: 'Size ' + (st + top), w: ['The highest frequency is ' + fr[top] + ', for size ' + (st + top), 'The mode is the size, not ' + fr[top]] },
        { q: 'Here is a list:  ' + list(L) + '\nWhat number could you add to the list so that it has two modes? Explain.', a: B + ': then ' + A + ' and ' + B + ' both appear 3 times', w: [A + ' appears 3 times, ' + B + ' appears twice', 'Add another ' + B] },
      ] };
    },
  });

  topic('5.14.02', {
    title: 'Finding the median',
    notes: [
      'The **median** is the **middle** value when the data are **in order**, smallest to largest.',
      'Its position is (n + 1) ÷ 2, where n is how many values there are.',
      'Odd number of values: the median is the one in the middle.',
      'Even number of values: the median is **halfway** between the two middle values.',
    ],
    example: { q: 'Find the median of 12, 7, 15, 9, 20, 11, 7, 18.', steps: ['In order: 7, 7, 9, 11, 12, 15, 18, 20', '8 values: (8 + 1) ÷ 2 = 4.5, so between the 4th and 5th', 'Halfway between 11 and 12: (11 + 12) ÷ 2'], a: '11.5' },
    tips: ['Always put the numbers **in order** first.', 'Cross off one value from each end until you reach the middle.'],
    support: (r) => {
      const a = [...Array(5)].map(() => r.int(1, 20)), b = [...Array(7)].map(() => r.int(10, 40));
      return { calc: false, parts: [
        { q: 'Find the median of  ' + list(a), a: n(median(a)), w: ['In order: ' + list(sorted(a)), 'The 3rd value is the middle'] },
        { q: 'Find the median of  ' + list(b), a: n(median(b)), w: ['In order: ' + list(sorted(b)), 'The 4th value is the middle'] },
      ] };
    },
    core: (r) => {
      const a = [...Array(7)].map(() => r.int(2, 60)), b = [...Array(6)].map(() => r.int(1, 30)), s = sorted(b);
      return { calc: false, parts: [
        { q: 'Find the median of  ' + list(a), a: n(median(a)), w: ['In order: ' + list(sorted(a)), '(7 + 1) ÷ 2 = 4th value'] },
        { q: 'Find the median of  ' + list(b), a: n(median(b)), w: ['In order: ' + list(s), 'Middle two: ' + s[2] + ' and ' + s[3], '(' + s[2] + ' + ' + s[3] + ') ÷ 2 = ' + n(median(b))] },
      ] };
    },
    extend: (r) => {
      const t = r.shuffle([...Array(30).keys()]).slice(0, 6).map((i) => F.round(12 + i / 10, 1)), st = sorted(t), md = F.round(median(t), 2);
      const x3 = r.int(8, 20), u = x3 + r.int(1, 7), x4 = u + r.int(1, 5), x2 = x3 - r.int(1, 4), x1 = x2 - r.int(1, 4), x5 = x4 + r.int(1, 6);
      const m = (x3 + u) / 2, known = r.shuffle([x1, x2, x3, x4, x5]);
      return { calc: false, parts: [
        { q: 'Six runners’ times, in seconds:  ' + t.map((v) => n(v, { dp: 1 })).join(',  ') + '.  Find the median time.', a: n(md) + ' s', w: ['In order: ' + st.map((v) => n(v, { dp: 1 })).join(', '), '(' + n(st[2], { dp: 1 }) + ' + ' + n(st[3], { dp: 1 }) + ') ÷ 2 = ' + n(md)] },
        { q: 'Six numbers have a median of ' + n(m) + '. Five of them are  ' + list(known) + '.  Find the sixth number.', a: n(u), w: ['In order: ' + list([x1, x2, x3, x4, x5]), 'The median is between ' + x3 + ' and ' + x4 + ', so the missing number is one of the middle two', x3 + ' + ? = 2 × ' + n(m) + ' = ' + 2 * m + ', so ? = ' + u] },
      ] };
    },
  });

  // lengths in mm (multiples of 5); some shown in cm
  const showLen = (mm, cm) => (cm ? n(mm / 10) + ' cm' : mm + ' mm');

  topic('5.14.03', {
    title: 'Calculating the mean',
    notes: [
      'Mean = **total** of all the values ÷ **how many** values there are.',
      'It is like sharing the total out equally.',
      'The mean is often a decimal. It does not have to be one of the values.',
      'Make sure all the values are in the **same unit** before you add them.',
    ],
    example: { q: 'Five worms measure 12 cm, 85 mm, 10 cm, 95 mm and 13 cm. Find the mean length.', steps: ['Change to mm: 120, 85, 100, 95, 130', 'Total: 120 + 85 + 100 + 95 + 130 = 530 mm', '530 ÷ 5 = 106'], a: '106 mm (10.6 cm)' },
    tips: ['Divide by how many values there are, not by the biggest value.', 'Check: the mean must be between the smallest and largest values.'],
    support: (r) => {
      const m1 = r.int(4, 9), a = withMean(r, 4, m1, 1, 15), m2 = r.int(10, 20), b = withMean(r, 5, m2, 5, 30);
      return { calc: false, parts: [
        { q: 'Find the mean of  ' + list(a), a: n(m1), w: [a.join(' + ') + ' = ' + sum(a), sum(a) + ' ÷ 4 = ' + m1] },
        { q: 'Find the mean of  ' + list(b), a: n(m2), w: [b.join(' + ') + ' = ' + sum(b), sum(b) + ' ÷ 5 = ' + m2] },
      ] };
    },
    core: (r) => {
      const m1 = r.int(12, 25), a = withMean(r, 6, m1, 5, 40), k = r.pick([4, 5]);
      const mm = withMean(r, k, r.int(16, 28), 12, 30).map((v) => v * 5), cm = mm.map((v) => v % 10 === 0 && r.chance(0.6));
      if (!cm.some(Boolean)) cm[Math.max(0, mm.findIndex((v) => v % 10 === 0))] = true; // at least one length in cm, so there is a unit to change
      if (cm.every(Boolean)) cm[0] = false;
      const tot = sum(mm), wn = r.pick(['worms', 'pencils', 'leaves']);
      return { calc: false, parts: [
        { q: 'Find the mean of these scores:  ' + list(a), a: n(m1), w: ['Total: ' + sum(a), sum(a) + ' ÷ 6 = ' + m1] },
        { q: k + ' ' + wn + ' measure  ' + mm.map((v, i) => showLen(v, cm[i])).join(',  ') + '.  Find the mean length in mm.', a: n(tot / k) + ' mm', w: ['In mm: ' + mm.join(', '), 'Total: ' + tot + ' mm', tot + ' ÷ ' + k + ' = ' + n(tot / k)] },
      ] };
    },
    extend: (r) => {
      const p = r.name(); let q; do { q = r.name(); } while (q === p);
      const m1 = r.int(10, 20); let m2; do { m2 = r.int(10, 20); } while (m2 === m1);
      const A = withMean(r, 5, m1, 4, 30), B = withMean(r, 5, m2, 4, 30), P = q;
      let v; do { v = [...Array(4)].map(() => r.int(5, 30)); } while (sum(v) % 4 !== 2);
      return { calc: false, parts: [
        { q: p + '’s scores: ' + list(A) + '.   ' + P + '’s scores: ' + list(B) + '.\nWho has the higher mean score? By how much?', a: (m1 > m2 ? p : P) + ', by ' + Math.abs(m1 - m2), w: [p + ': ' + sum(A) + ' ÷ 5 = ' + m1, P + ': ' + sum(B) + ' ÷ 5 = ' + m2, Math.max(m1, m2) + ' − ' + Math.min(m1, m2) + ' = ' + Math.abs(m1 - m2)] },
        { q: 'Find the mean of  ' + list(v) + '.  Give your answer as a decimal.', a: n(sum(v) / 4), w: ['Total: ' + sum(v), sum(v) + ' ÷ 4 = ' + n(sum(v) / 4)] },
      ] };
    },
  });

  topic('5.14.04', {
    title: 'Finding the range',
    notes: [
      'The **range** shows how spread out the data are.',
      'Range = **largest** value − **smallest** value. It is one number.',
      '**Zero counts** as a value. It is the smallest value unless there are negative numbers.',
      'A smaller range means the data are more **consistent** (more alike).',
    ],
    example: { q: 'Eight pupils have this many brothers and sisters: 2, 0, 3, 1, 5, 2, 0, 4. Find the range.', steps: ['Largest value: 5', 'Smallest value: 0 (zero counts)', '5 − 0 = 5'], a: '5' },
    tips: ['The range is one number, like 8, not "2 to 10".', 'Do not ignore 0. It is a real value.'],
    support: (r) => {
      const a = [...Array(6)].map(() => r.int(3, 40)), g = r.shuffle([0].concat([...Array(5)].map(() => r.int(1, 7))));
      return { calc: false, parts: [
        { q: 'Find the range of  ' + list(a), a: n(Math.max(...a) - Math.min(...a)), w: [Math.max(...a) + ' − ' + Math.min(...a) + ' = ' + (Math.max(...a) - Math.min(...a))] },
        { q: 'A team scored these goals:  ' + list(g) + '.  Find the range.', a: n(Math.max(...g)), w: [Math.max(...g) + ' − 0 = ' + Math.max(...g) + ' (zero counts)'] },
      ] };
    },
    core: (r) => {
      const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
      let t; do { t = [...Array(5)].map(() => r.int(-6, 9)); } while (Math.min(...t) >= 0 || Math.max(...t) <= 0);
      const hi = Math.max(...t), lo = Math.min(...t);
      const p = r.name(); let Q; do { Q = r.name(); } while (Q === p);
      const base = r.int(10, 14);
      const A = [...Array(4)].map(() => base + r.int(0, 3)), B = [...Array(4)].map(() => r.int(3, 20));
      const rA = Math.max(...A) - Math.min(...A), rB = Math.max(...B) - Math.min(...B);
      const fixB = rB <= rA ? B.map((v, i) => (i === 0 ? Math.min(...A) - 3 : i === 1 ? Math.max(...A) + 3 : v)) : B;
      const rB2 = Math.max(...fixB) - Math.min(...fixB);
      return { calc: false, parts: [
        { q: 'Midnight temperatures (°C):  ' + days.map((d, i) => d + ' ' + n(t[i])).join(',  ') + '.  Find the range.', a: (hi - lo) + ' °C', w: ['Largest ' + hi + ', smallest ' + n(lo), 'Count up from ' + n(lo) + ' to 0 is ' + -lo + ', then to ' + hi + ' is ' + hi + ': ' + -lo + ' + ' + hi + ' = ' + (hi - lo)] },
        { q: p + '’s scores: ' + list(A) + '.   ' + Q + '’s scores: ' + list(fixB) + '.   Who is more consistent? Explain.', a: p + ': range ' + rA + ' is smaller than ' + rB2, w: [p + ': ' + Math.max(...A) + ' − ' + Math.min(...A) + ' = ' + rA, Q + ': ' + Math.max(...fixB) + ' − ' + Math.min(...fixB) + ' = ' + rB2] },
      ] };
    },
    extend: (r) => {
      let v, R, a, b;
      do { v = [...Array(4)].map(() => r.int(5, 30)); a = Math.min(...v); b = Math.max(...v); R = b - a + r.int(2, 9); } while (b - a < 3 || b - R < 1 || new Set(v).size < 4);
      const nm = r.name(); let w; do { w = r.shuffle([0].concat([...Array(4)].map(() => r.int(2, 18)))); } while (new Set(w).size < 5);
      const wo = w.filter((x) => x !== 0), small = Math.min(...wo), big = Math.max(...w);
      return { calc: false, parts: [
        { q: 'Five numbers have a range of ' + R + '. Four of them are  ' + list(v) + '.  Find the two possible values of the fifth number.', a: (b - R) + ' or ' + (a + R), w: ['Now: ' + b + ' − ' + a + ' = ' + (b - a) + ', so the fifth number must be the new largest or smallest', 'Largest: ' + a + ' + ' + R + ' = ' + (a + R) + '.  Smallest: ' + b + ' − ' + R + ' = ' + (b - R)] },
        { q: nm + ' says the range of  ' + list(w) + '  is ' + (big - small) + '. Explain the mistake.', a: nm + ' ignored the 0. The range is ' + big + ' − 0 = ' + big, w: [nm + ' did ' + big + ' − ' + small] },
      ] };
    },
  });

  /* choosing an average: situations (fixed bank, because the answer is a reason, not a number) */
  const SITU = [
    { q: 'A shoe shop wants to know which size to order most of.', a: 'Mode: it shows the most popular size' },
    { q: 'A class votes for their favourite fruit.', a: 'Mode: the data are not numbers, so you cannot add them' },
    { q: 'Five runners’ times are 12, 13, 12, 14 and 49 seconds (one fell over).', a: 'Median (13 s): 49 is an outlier and would pull the mean up' },
    { q: 'A teacher wants an average of the marks 14, 15, 13, 16, 15, 14 that uses every mark.', a: 'Mean (14.5): the values are close together and it uses them all' },
    { q: 'A café wants to know which sandwich sells best.', a: 'Mode: it shows the most popular sandwich' },
    { q: 'House prices in a street are £200,000, £210,000, £190,000, £205,000 and £2,000,000.', a: 'Median: the £2,000,000 house is an outlier' },
    { q: 'Six friends are 132, 135, 134, 133, 136 and 134 cm tall. They want an average that uses every height.', a: 'Mean (134 cm): the values are close together and it uses them all' },
    { q: 'The ages of the people at a party are 9, 10, 9, 10, 10, 9 and 78.', a: 'Median (10): 78 is an outlier and would pull the mean up' },
    { q: 'A school wants to know which after-school club is the most popular.', a: 'Mode: it shows the most popular club' },
  ];

  topic('5.14.05', {
    title: 'Choosing the best average',
    notes: [
      '**Mode**: best for the most popular item, and the only average for data that are not numbers.',
      '**Median**: best when there is an **outlier** (a value much bigger or smaller than the rest).',
      '**Mean**: best when the values are close together. It uses every value.',
      'An outlier can make the mean much bigger or smaller than most of the data.',
    ],
    example: { q: 'Pocket money: £5, £6, £5, £7, £6, £5, £50. Find the mean, median and mode. Which shows a typical amount best?', steps: ['Mean: £84 ÷ 7 = £12', 'Median: £5, £5, £5, £6, £6, £7, £50, so £6', 'Mode: £5.  £12 is more than six of the seven amounts'], a: 'The median, £6' },
    tips: ['Do not always use the mean. Look for an outlier first.', 'Give a reason with your choice: "the median, because £50 is an outlier".'],
    support: (r) => {
      const [A, B] = r.shuffle(SITU).slice(0, 2);
      return { calc: false, parts: [
        { q: A.q + ' Which average is best? Why?', a: A.a },
        { q: B.q + ' Which average is best? Why?', a: B.a },
      ] };
    },
    core: (r) => {
      // six usual amounts (the mode three times, three larger amounts) and one outlier that makes the mean a whole number
      for (let t = 0; ; t++) {
        const md = t < 300 ? r.int(4, 8) : 5, others = [0, 1, 2].map(() => md + r.int(1, 3));
        const base = t < 300 ? [md, md, md].concat(others) : [5, 5, 5, 6, 6, 7], os = [];
        for (let x = 25; x <= 60; x++) if ((sum(base) + x) % 7 === 0) os.push(x);
        const o = r.pick(os), v = base.concat(o), tot = sum(v);
        if (t < 300 && (new Set(others).size === 1 || tot / 7 <= Math.max(...base))) continue;
        const sh = r.shuffle(v), s = sorted(v), mean = tot / 7;
        return { q: 'Seven children get this pocket money each week:\n' + sh.map((x) => '£' + x).join(',  '), calc: false, parts: [
          { q: 'Work out the mean, the median and the mode.', a: 'Mean £' + mean + ',  median £' + s[3] + ',  mode £' + md, w: ['Mean: £' + tot + ' ÷ 7 = £' + mean, 'In order: ' + s.map((x) => '£' + x).join(', '), 'Median (4th value): £' + s[3] + '.  Mode (most common): £' + md] },
          { q: 'Which average best shows a typical amount? Explain.', a: 'The median (£' + s[3] + '): the £' + o + ' outlier makes the mean too big. Accept the mode (£' + md + ') if the reason says the outlier does not change it', w: ['£' + mean + ' is more than six of the seven amounts'] },
        ] };
      }
    },
    extend: (r) => {
      for (;;) {
        const five = [...Array(5)].map(() => r.int(11, 16)), t5 = sum(five);
        if (t5 % 5) continue;
        const o = r.int(40, 70); if ((t5 + o) % 6) continue;
        const all = r.shuffle(five.concat(o)), s = sorted(all), md = median(all), m6 = (t5 + o) / 6, m5 = t5 / 5;
        return { q: 'Six pupils’ times to run 100 m, in seconds:  ' + all.join(',  ') + '.  One pupil tripped.', calc: false, parts: [
          { q: 'Work out the mean and the median.', a: 'Mean ' + m6 + ' s,  median ' + n(md) + ' s', w: ['Mean: ' + (t5 + o) + ' ÷ 6 = ' + m6, 'In order: ' + s.join(', ') + ';  median (' + s[2] + ' + ' + s[3] + ') ÷ 2 = ' + n(md)] },
          { q: 'Work out the mean without the time of ' + o + ' s. Which average is better for the six times? Why?', a: 'Mean ' + m5 + ' s. The median: the outlier ' + o + ' s pulls the mean up', w: [t5 + ' ÷ 5 = ' + m5, 'The median ' + n(md) + ' s is close to the usual times'] },
        ] };
      }
    },
  });

  topic('5.14.06', {
    title: 'Working backwards from the mean',
    notes: [
      'Total = mean × number of values.',
      'Missing value = total − the sum of the values you know.',
      'Count the missing value too when you multiply.',
      '**Check** by working out the mean again.',
    ],
    example: { q: 'The mean of 6 numbers is 9. Five of them are 7, 12, 5, 10 and 8. Find the sixth number.', steps: ['Total: 9 × 6 = 54', 'Known numbers: 7 + 12 + 5 + 10 + 8 = 42', '54 − 42 = 12', 'Check: 54 ÷ 6 = 9 ✓'], a: '12' },
    tips: ['Multiply the mean by **all** the values, including the missing one.', 'The missing value can be bigger than the mean. That is fine.'],
    support: (r) => {
      const k = r.int(3, 5), m = r.int(4, 12), m2 = r.int(5, 10), v = withMean(r, 4, m2, 1, 18), known = v.slice(0, 3);
      return { calc: false, parts: [
        { q: 'The mean of ' + k + ' numbers is ' + m + '. What is their total?', a: n(k * m), w: [m + ' × ' + k + ' = ' + k * m] },
        { q: 'The mean of 4 numbers is ' + m2 + '. Three of them are ' + list(known) + '. Find the fourth.', a: n(v[3]), w: ['Total: ' + m2 + ' × 4 = ' + 4 * m2, known.join(' + ') + ' = ' + sum(known), 4 * m2 + ' − ' + sum(known) + ' = ' + v[3]] },
      ] };
    },
    core: (r) => {
      const m = r.int(6, 15), v = withMean(r, 6, m, 2, 25), known = v.slice(0, 5);
      const m2 = r.int(10, 20), u = withMean(r, 5, m2, 4, 35), k2 = u.slice(0, 4);
      return { calc: false, parts: [
        { q: 'The mean of 5 numbers is ' + m2 + '. Four of them are ' + list(k2) + '. Find the fifth.', a: n(u[4]), w: ['Total: ' + m2 + ' × 5 = ' + 5 * m2, k2.join(' + ') + ' = ' + sum(k2), 5 * m2 + ' − ' + sum(k2) + ' = ' + u[4]] },
        { q: 'The mean of 6 numbers is ' + m + '. Five of them are ' + list(known) + '. Find the sixth.', a: n(v[5]), w: ['Total: ' + m + ' × 6 = ' + 6 * m, known.join(' + ') + ' = ' + sum(known), 6 * m + ' − ' + sum(known) + ' = ' + v[5]] },
      ] };
    },
    extend: (r) => {
      const nm = r.name(), a = r.int(10, 16), b = a + r.int(1, 3), six = 6 * b - 5 * a;
      let m, c; do { m = r.int(6, 15); c = r.int(2, 20); } while ((3 * m - c) % 2 || 3 * m - c < 4 || c === (3 * m - c) / 2);
      return { calc: false, parts: [
        { q: 'The mean of ' + nm + '’s first 5 test marks is ' + a + '. After a sixth test the mean is ' + b + '. What was the sixth mark?', a: n(six), w: ['Old total: ' + a + ' × 5 = ' + 5 * a, 'New total: ' + b + ' × 6 = ' + 6 * b, 6 * b + ' − ' + 5 * a + ' = ' + six] },
        { q: 'Three numbers have a mean of ' + m + '. One of them is ' + c + '. The other two are equal. What are they?', a: (3 * m - c) / 2 + ' and ' + (3 * m - c) / 2, w: ['Total: ' + m + ' × 3 = ' + 3 * m, 3 * m + ' − ' + c + ' = ' + (3 * m - c), (3 * m - c) + ' ÷ 2 = ' + (3 * m - c) / 2] },
      ] };
    },
  });
})();
