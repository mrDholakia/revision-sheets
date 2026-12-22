/* Year 7 · Unit 7.04 Averages, Scatter Graphs and Conversion Graphs */
(function () {
  const { fmt: F } = RS;
  /* keep numbers such as 26 500 or 4 000 000 on one line: the spaces between digit groups become non-breaking */
  const keep = (v) => (typeof v === 'string' ? v.replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0') : Array.isArray(v) ? v.map(keep)
    : v && typeof v === 'object' ? Object.assign({}, v, ...['q', 'a', 'w', 'steps', 'parts'].filter((k) => v[k] != null).map((k) => ({ [k]: keep(v[k]) }))) : v);
  const topic = (code, d) => {
    const t = Object.assign({}, d, { notes: keep(d.notes), tips: keep(d.tips), example: keep(d.example) });
    for (const l of ['support', 'core', 'extend']) if (typeof d[l] === 'function') t[l] = (...a) => keep(d[l](...a));
    return RS.topic(code, t);
  };
  const n = F.n, M = F.MINUS;
  const FAINT = [205, 210, 218];
  const sum = (a) => a.reduce((s, v) => s + v, 0);
  const sorted = (a) => a.slice().sort((p, q) => p - q);
  const list = (a) => a.map(n).join(', ');
  const plus = (a) => a.map((v) => (v < 0 ? '(' + n(v) + ')' : n(v))).join(' + ');
  const median = (a) => { const s = sorted(a), k = s.length; return k % 2 ? s[(k - 1) / 2] : (s[k / 2 - 1] + s[k / 2]) / 2; };

  /* ---------- small graph helpers ---------- */
  // o: { x, y, w, h (mm box of the plot area), x0, x1, y0, y1, gx, gy (grid steps), lx, ly (label steps), xl, yl (axis titles) }
  function axes(d, o) {
    const X = (v) => o.x + ((v - o.x0) / (o.x1 - o.x0)) * o.w;
    const Y = (v) => o.y + o.h - ((v - o.y0) / (o.y1 - o.y0)) * o.h;
    const e = 1e-6, fs = o.fs || 6;
    for (let i = 0; o.x0 + i * o.gx <= o.x1 + e; i++) { const v = o.x0 + i * o.gx; d.line(X(v), o.y, X(v), o.y + o.h, { color: FAINT, w: 0.15 }); }
    for (let i = 0; o.y0 + i * o.gy <= o.y1 + e; i++) { const v = o.y0 + i * o.gy; d.line(o.x, Y(v), o.x + o.w, Y(v), { color: FAINT, w: 0.15 }); }
    const ax = Y(0), ay = X(0);
    d.line(o.x, ax, o.x + o.w, ax, { w: 0.4 }); d.line(ay, o.y, ay, o.y + o.h, { w: 0.4 });
    for (let i = 0; o.x0 + i * o.lx <= o.x1 + e; i++) { const v = F.round(o.x0 + i * o.lx, 6); d.line(X(v), ax, X(v), ax + 0.8, { w: 0.3 }); d.text(n(v), X(v), ax + 2.4, { size: fs }); }
    for (let i = 1; o.y0 + i * o.ly <= o.y1 + e; i++) { const v = F.round(o.y0 + i * o.ly, 6); d.line(ay - 0.8, Y(v), ay, Y(v), { w: 0.3 }); d.text(n(v), ay - 1.3, Y(v), { size: fs, align: 'right' }); }
    if (o.xl) d.text(o.xl, o.x + o.w / 2, ax + 5.6, { size: fs });
    if (o.yl) d.text(o.yl, 0, o.y - 2.6, { size: fs, align: 'left' });
    return { X, Y };
  }
  const cross = (d, x, y, s = 0.9) => { d.line(x - s, y - s, x + s, y + s, { w: 0.3 }); d.line(x - s, y + s, x + s, y - s, { w: 0.3 }); };
  // standard boxes: question diagrams 60 × 40 mm, example diagrams 64 × 34 mm
  const QB = { x: 9, y: 4.5, w: 48, h: 27.5 };
  const EB = { x: 9, y: 4.5, w: 52, h: 22 };
  // scatter graph scale: 0–10 across, 0–50 up
  const SC = { x0: 0, x1: 10, y0: 0, y1: 50, gx: 1, gy: 5, lx: 2, ly: 10 };
  const scatterDiagram = (pts, xl, yl, extra, box = QB) => ({ w: 60, h: box === QB ? 40 : 34, draw: (d) => {
    const g = axes(d, Object.assign({}, box, SC, { xl, yl }));
    for (const p of pts) cross(d, g.X(p[0]), g.Y(p[1]));
    if (extra) extra(d, g);
  } });
  // points that follow a trend on the 0–10 by 0–50 grid
  /** correlation coefficient of [[x, y], ...] */
  const corr = (pts) => {
    const k = pts.length, mx = sum(pts.map((p) => p[0])) / k, my = sum(pts.map((p) => p[1])) / k;
    const S = (f) => sum(pts.map(f)), sxy = S((p) => (p[0] - mx) * (p[1] - my)), sxx = S((p) => (p[0] - mx) ** 2), syy = S((p) => (p[1] - my) ** 2);
    return syy ? sxy / Math.sqrt(sxx * syy) : 0;
  };
  function trendPts(r, type, k) {
    if (type === 'none') { let pts; do { pts = rawPts(r, type, k); } while (Math.abs(corr(pts)) > 0.3); return pts; } // no accidental trend
    return rawPts(r, type, k);
  }
  function rawPts(r, type, k) {
    const xs = sorted(r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, k));
    return xs.map((x) => {
      let y;
      if (type === 'positive') y = 8 + 3.6 * x + r.int(-5, 5);
      else if (type === 'negative') y = 44 - 3.6 * x + r.int(-5, 5);
      else y = r.int(5, 46);
      return [x, Math.max(2, Math.min(48, Math.round(y)))];
    });
  }
  const tableLines = (xn, xs, yn, ys) => xn + ':   ' + xs.map(n).join('    ') + '\n' + yn + ':   ' + ys.map(n).join('    ');

  /* conversion graph bank: pa units of A = pb units of B; graph runs to s·pa by s·pb */
  // eq: '≈' where the conversion is only approximate
  const CONV = [
    { A: (v) => v + ' miles', B: (v) => v + ' km', eq: '≈', xl: 'Miles', yl: 'Kilometres', pa: 5, pb: 8, s: 5, gx: 1, gy: 4, lx: 5, ly: 8 },
    { A: (v) => '£' + v, B: (v) => '$' + v, xl: 'Pounds (£)', yl: 'Dollars ($)', pa: 4, pb: 5, s: 10, gx: 4, gy: 5, lx: 8, ly: 10, money: true, An: 'pounds', Bn: 'dollars', city: 'New York' },
    { A: (v) => '£' + v, B: (v) => '€' + v, xl: 'Pounds (£)', yl: 'Euros (€)', pa: 5, pb: 6, s: 10, gx: 5, gy: 6, lx: 10, ly: 12, money: true, An: 'pounds', Bn: 'euros', city: 'Paris' },
    { A: (v) => v + ' inches', B: (v) => v + ' cm', eq: '≈', xl: 'Inches', yl: 'Centimetres', pa: 2, pb: 5, s: 10, gx: 2, gy: 5, lx: 4, ly: 10 },
  ];
  const eq = (c) => ' ' + (c.eq || '=') + ' ';
  const convAxes = (c) => ({ x0: 0, x1: c.s * c.pa, y0: 0, y1: c.s * c.pb, gx: c.gx, gy: c.gy, lx: c.lx, ly: c.ly, xl: c.xl, yl: c.yl });
  const convDiagram = (c, withLine) => ({ w: 60, h: 40, draw: (d) => {
    const g = axes(d, Object.assign({}, QB, convAxes(c)));
    if (withLine) d.line(g.X(0), g.Y(0), g.X(c.s * c.pa), g.Y(c.s * c.pb), { w: 0.5 });
  } });

  topic('7.04.01', {
    title: 'Mean, median, mode and range',
    notes: [
      '**Mean** = total ÷ number of values.',
      '**Median** = the middle value when the data is **in order**. With two middle values, it is halfway between them.',
      '**Mode** = the most common value (there can be more than one).',
      '**Range** = largest − smallest. It shows the **spread**, not an average.',
    ],
    example: { q: 'Find the mean, median, mode and range of 4, 9, 2, 7, 4, 10', steps: ['In order: 2, 4, 4, 7, 9, 10', 'Mean: total 36 ÷ 6 values = 6', 'Median: halfway between 4 and 7 = 5.5', 'Mode: 4 (it appears twice).  Range: 10 − 2 = 8'], a: 'Mean 6, median 5.5, mode 4, range 8' },
    tips: ['Put the numbers in order **before** you find the median.', 'Give the range as one number (8), not "2 to 10".'],
    support: (r) => {
      const vals = r.shuffle([...Array(20).keys()].map((i) => i + 1)).slice(0, 6);
      const mode = r.pick(vals), data = r.shuffle(vals.concat([mode])), s = sorted(data);
      return { q: 'Here are seven numbers:  ' + list(data), calc: false, parts: [
        { q: 'Find the mode.', a: n(mode), w: [n(mode) + ' appears twice.'] },
        { q: 'Find the median.', a: n(s[3]), w: ['In order: ' + list(s), 'The middle (4th) value is ' + s[3]] },
        { q: 'Find the range.', a: n(s[6] - s[0]), w: [s[6] + ' − ' + s[0] + ' = ' + (s[6] - s[0])] },
      ] };
    },
    core: (r) => {
      const v = []; for (let i = 0; i < 5; i++) v.push(r.int(2, 20));
      let last = r.int(2, 20); while ((sum(v) + last) % 6) last++;
      const data = r.shuffle(v.concat([last])), s = sorted(data), tot = sum(data), md = median(data);
      return { q: 'Here are six numbers:  ' + list(data), calc: false, parts: [
        { q: 'Work out the mean.', a: n(tot / 6), w: ['Total = ' + tot, tot + ' ÷ 6 = ' + n(tot / 6)] },
        { q: 'Find the median.', a: n(md), w: ['In order: ' + list(s), 'Halfway between ' + s[2] + ' and ' + s[3] + ' = ' + n(md)] },
        { q: 'Find the range.', a: n(s[5] - s[0]), w: [s[5] + ' − ' + s[0] + ' = ' + (s[5] - s[0])] },
      ] };
    },
    extend: (r) => {
      const v = [-r.int(1, 8), -r.int(1, 8)]; for (let i = 0; i < 4; i++) v.push(r.int(-8, 9));
      let last = -8; while (((sum(v) + last) % 7 + 7) % 7) last++;
      const data = r.shuffle(v.concat([last])), s = sorted(data), tot = sum(data);
      return { q: 'Midday temperatures (°C) on seven days:  ' + list(data), calc: false, parts: [
        { q: 'Find the range.', a: n(s[6] - s[0]) + ' °C', w: [n(s[6]) + ' − ' + (s[0] < 0 ? '(' + n(s[0]) + ')' : n(s[0])) + ' = ' + n(s[6] - s[0])] },
        { q: 'Find the median.', a: n(s[3]) + ' °C', w: ['In order: ' + list(s), 'The middle (4th) value is ' + n(s[3])] },
        { q: 'Work out the mean.', a: n(tot / 7) + ' °C', w: ['Total = ' + plus(data) + ' = ' + n(tot), n(tot) + ' ÷ 7 = ' + n(tot / 7)] },
      ] };
    },
  });

  topic('7.04.02', {
    title: 'Using the mean to find a value',
    notes: [
      '**Total = mean × number of values.**',
      'Missing value: find the total, then subtract the values you know.',
      'A value added or removed: find the old total and the new total. The difference is that value.',
    ],
    example: { q: 'The mean of 5 numbers is 8. Four of them are 6, 9, 11 and 7. Find the fifth number.', steps: ['Total = 5 × 8 = 40', 'Known numbers: 6 + 9 + 11 + 7 = 33', 'Fifth number = 40 − 33 = 7', 'Check: (33 + 7) ÷ 5 = 8 ✓'], a: '7' },
    tips: ['Work with **totals**. You cannot add or subtract means directly.', 'Check by putting your answer back in and finding the mean again.'],
    support: (r) => {
      const k = r.int(4, 8), m = r.int(5, 15);
      const t3 = [r.int(3, 15), r.int(3, 15), r.int(3, 15)]; let f = r.int(3, 15); while ((sum(t3) + f) % 4) f++;
      const m4 = (sum(t3) + f) / 4;
      return { calc: false, parts: [
        { q: 'The mean of ' + k + ' numbers is ' + m + '. What is their total?', a: n(k * m), w: [k + ' × ' + m + ' = ' + k * m] },
        { q: 'The mean of 4 numbers is ' + m4 + '. Three of them are ' + list(t3) + '. Find the fourth number.', a: n(f), w: ['Total = 4 × ' + m4 + ' = ' + 4 * m4, 4 * m4 + ' − ' + sum(t3) + ' = ' + f] },
      ] };
    },
    core: (r) => {
      const m = r.int(6, 12), four = [r.int(2, 15), r.int(2, 15), r.int(2, 15), r.int(2, 15)];
      while (5 * m - sum(four) < 1 || 5 * m - sum(four) > 25) four[r.int(0, 3)] = r.int(2, 15);
      const fifth = 5 * m - sum(four);
      const m2 = r.int(12, 18), dd = r.pick([-2, -1, 1, 2, 3]), nm = m2 + dd, s = 5 * nm - 4 * m2;
      return { calc: false, parts: [
        { q: 'The mean of 5 numbers is ' + m + '. Four of the numbers are ' + list(four) + '. Find the fifth number.', a: n(fifth), w: ['Total = 5 × ' + m + ' = ' + 5 * m, 'Known: ' + sum(four), 5 * m + ' − ' + sum(four) + ' = ' + fifth] },
        { q: 'The mean of 4 test scores is ' + m2 + '. A fifth score of ' + s + ' is added. Find the new mean.', a: n(nm), w: ['Old total = 4 × ' + m2 + ' = ' + 4 * m2, 'New total = ' + 4 * m2 + ' + ' + s + ' = ' + 5 * nm, 5 * nm + ' ÷ 5 = ' + nm] },
      ] };
    },
    extend: (r) => {
      const k = r.int(5, 8), m1 = r.int(12, 16), dd = r.int(1, 2), m2 = m1 - dd, age = k * m1 - (k - 1) * m2;
      const nm = r.name(), t = r.int(3, 6), p = r.int(11, 16), need = (t + 1) * (p + 1) - t * p;
      return { calc: false, parts: [
        { q: 'The mean age of ' + k + ' people is ' + m1 + ' years. One person leaves and the mean age of the rest is ' + m2 + ' years. How old is the person who left?', a: age + ' years old', w: ['Total before = ' + k + ' × ' + m1 + ' = ' + k * m1, 'Total after = ' + (k - 1) + ' × ' + m2 + ' = ' + (k - 1) * m2, k * m1 + ' − ' + (k - 1) * m2 + ' = ' + age] },
        { q: nm + "'s mean score in " + t + ' quizzes is ' + p + '. What must ' + nm + ' score in the next quiz to raise the mean to ' + (p + 1) + '?', a: n(need), w: ['Total now = ' + t + ' × ' + p + ' = ' + t * p, 'Total needed = ' + (t + 1) + ' × ' + (p + 1) + ' = ' + (t + 1) * (p + 1), (t + 1) * (p + 1) + ' − ' + t * p + ' = ' + need] },
      ] };
    },
  });

  topic('7.04.03', {
    title: 'Comparing two sets of data',
    notes: [
      'Compare **one average** and the **range**.',
      'A higher average means the values are bigger in general. A **smaller range** means more **consistent**.',
      'Which average? Outliers: use the **median**. No outliers: use the **mean**. Data in words: use the **mode**.',
      'Write each comparison in context and quote the numbers.',
    ],
    example: { q: 'Class P: mean 14, range 6. Class Q: mean 11, range 15. Make two comparisons.', steps: ['Average: 14 > 11, so Class P scored higher on average.', 'Spread: 6 < 15, so Class P’s scores were more consistent.'], a: 'Class P did better on average and was more consistent.' },
    tips: ['A larger range means **less** consistent, not better.', 'Say what the numbers mean: "Ben was more consistent because his range is smaller."'],
    support: (r) => {
      const a = r.name(); let b; do { b = r.name(); } while (b === a);
      const m1 = r.int(10, 20); let m2; do { m2 = r.int(10, 20); } while (m2 === m1);
      const r1 = r.int(3, 15); let r2; do { r2 = r.int(3, 15); } while (r2 === r1);
      const hi = m1 > m2 ? a : b, con = r1 < r2 ? a : b;
      return { q: 'In some spelling tests, ' + a + ' had a mean score of ' + m1 + ' and a range of ' + r1 + '. ' + b + ' had a mean of ' + m2 + ' and a range of ' + r2 + '.', parts: [
        { q: 'Who had the higher average score?', a: hi, w: ['Compare the means: ' + Math.max(m1, m2) + ' > ' + Math.min(m1, m2)] },
        { q: 'Who was more consistent? Give a reason.', a: con + ', because the range is smaller (' + Math.min(r1, r2) + ' < ' + Math.max(r1, r2) + ')' },
      ] };
    },
    core: (r) => {
      const a = r.name(); let b; do { b = r.name(); } while (b === a);
      const make = (lo, hi) => { const v = []; for (let i = 0; i < 4; i++) v.push(r.int(lo, hi)); let l = r.int(lo, hi); while ((sum(v) + l) % 5) l++; return r.shuffle(v.concat([l])); };
      let A, B; do { A = make(4, 14); B = make(2, 18); } while (sum(A) === sum(B) || Math.max(...A) - Math.min(...A) === Math.max(...B) - Math.min(...B));
      const mA = sum(A) / 5, mB = sum(B) / 5, rA = Math.max(...A) - Math.min(...A), rB = Math.max(...B) - Math.min(...B);
      return { q: 'The goals scored by two netball players in five matches are:\n' + a + ':  ' + list(A) + '\n' + b + ':  ' + list(B), calc: false, parts: [
        { q: 'Work out the mean and the range for each player.', a: a + ': mean ' + mA + ', range ' + rA + ';  ' + b + ': mean ' + mB + ', range ' + rB, w: [a + ': ' + sum(A) + ' ÷ 5 = ' + mA + ',  range ' + Math.max(...A) + ' − ' + Math.min(...A) + ' = ' + rA, b + ': ' + sum(B) + ' ÷ 5 = ' + mB + ',  range ' + Math.max(...B) + ' − ' + Math.min(...B) + ' = ' + rB] },
        { q: 'Make two comparisons between the players.', a: (mA > mB ? a : b) + ' scored more on average (higher mean); ' + (rA < rB ? a : b) + ' was more consistent (smaller range)' },
      ] };
    },
    extend: (r) => {
      const base = sorted(r.shuffle([17, 18, 19, 20, 21, 22, 23, 24, 25, 26]).slice(0, 4));
      let out = r.int(70, 95); while ((sum(base) + out) % 5) out++;
      const all = base.concat([out]), mean = sum(all) / 5;
      return { q: 'Five salaries at a small company, in thousands of pounds, are\n' + list(all), calc: false, parts: [
        { q: 'Work out the mean and the median.', a: 'Mean ' + mean + ', median ' + base[2] + ' (thousand pounds)', w: ['Total = ' + sum(all) + ',  ' + sum(all) + ' ÷ 5 = ' + mean, 'Median = middle value = ' + base[2]] },
        { q: 'Which average best represents the salaries? Give a reason.', a: 'The median: the outlier ' + out + ' pulls the mean up, so the mean (' + mean + ') is bigger than four of the five salaries' },
      ] };
    },
  });

  topic('7.04.04', {
    title: 'Finding numbers from averages',
    notes: [
      'The mean gives the **total**: total = mean × how many numbers.',
      'Write the numbers in order with gaps: ☐, ☐, ☐. The median goes in the middle.',
      'The mode is the number that repeats. The range links the smallest and the largest.',
      'Check your numbers against **every** condition at the end.',
    ],
    example: { q: 'Three whole numbers have a mean of 5, a median of 4 and a range of 7. Find them.', steps: ['Total = 3 × 5 = 15. In order: a, 4, c', 'a + c = 15 − 4 = 11 and c − a = 7', 'So c = 9 and a = 2', 'Check: 2 + 4 + 9 = 15 ✓,  9 − 2 = 7 ✓'], a: '2, 4 and 9' },
    tips: ['The mode is the only average that must be one of the numbers.', 'With an even number of values, the median can fall between two numbers: 3, 3, 5, 9 has median 4.'],
    support: (r) => {
      const m = r.int(5, 15), d = 2 * r.int(1, 4), a = r.int(2, 8), m3 = a + r.int(1, 4), c = 3 * m3 - 2 * a;
      return { calc: false, parts: [
        { q: 'Two numbers have a mean of ' + m + ' and a range of ' + d + '. Find the two numbers.', a: (m - d / 2) + ' and ' + (m + d / 2), w: ['Total = 2 × ' + m + ' = ' + 2 * m + ', difference = ' + d, (m - d / 2) + ' + ' + (m + d / 2) + ' = ' + 2 * m + ' ✓'] },
        { q: 'Three numbers have a mode of ' + a + ' and a mean of ' + m3 + '. Find the three numbers.', a: a + ', ' + a + ' and ' + c, w: ['The mode appears twice: ' + a + ', ' + a + ', ☐', 'Total = 3 × ' + m3 + ' = ' + 3 * m3, 3 * m3 + ' − ' + 2 * a + ' = ' + c] },
      ] };
    },
    core: (r) => {
      const a = r.int(1, 8), md = a + r.int(1, 6); let c = md + r.int(1, 8); while ((a + md + c) % 3) c++;
      const mean = (a + md + c) / 3, R = c - a;
      return { q: 'Three whole numbers have a mean of ' + mean + ', a median of ' + md + ' and a range of ' + R + '. Find the three numbers.', a: a + ', ' + md + ' and ' + c, calc: false, w: ['Total = 3 × ' + mean + ' = ' + 3 * mean + '. In order: a, ' + md + ', c', 'a + c = ' + 3 * mean + ' − ' + md + ' = ' + (a + c) + ' and c − a = ' + R, 'So c = ' + c + ' and a = ' + a, 'Check: ' + a + ' + ' + md + ' + ' + c + ' = ' + 3 * mean + ' ✓'] };
    },
    extend: (r) => {
      const a = r.int(2, 6), md = a + r.int(1, 3), x4 = md + r.int(1, 3); let mx = x4 + r.int(1, 4);
      while ((2 * a + md + x4 + mx) % 5) mx++;
      const S = 2 * a + md + x4 + mx, mean = S / 5, R = mx - a;
      return { q: 'Find five whole numbers with a mean of ' + mean + ', a median of ' + md + ', a mode of ' + a + ' and a range of ' + R + '.', a: [a, a, md, x4, mx].join(', '), calc: false, w: ['Total = 5 × ' + mean + ' = ' + S, 'The mode ' + a + ' appears twice and is below the median: ' + a + ', ' + a + ', ' + md + ', ☐, ☐', 'Largest = ' + a + ' + ' + R + ' = ' + mx, 'Fourth number = ' + S + ' − ' + (2 * a + md + mx) + ' = ' + x4, 'Check every condition ✓'] };
    },
  });

  topic('7.04.05', {
    title: 'Plotting a scatter graph',
    notes: [
      'Each pair of values is one point (x, y). Go **across** first, then **up**.',
      'Work out what one small square is worth before you plot.',
      'Plot each point with a small, neat cross. **Do not join** the points.',
      'Label both axes and give the graph a title.',
    ],
    example: { q: 'Plot the data on a scatter graph.\nHours:  2,  4,  5,  7     Score:  20,  28,  30,  38', diagram: { h: 34, draw: (d) => { const g = axes(d, Object.assign({}, EB, SC, { xl: 'Hours of practice', yl: 'Score' })); for (const p of [[2, 20], [4, 28], [5, 30], [7, 38]]) cross(d, g.X(p[0]), g.Y(p[1])); } }, steps: ['One small square: 1 hour across, 5 marks up', '(2, 20): across to 2, then up to 20'], a: 'Four crosses rising from left to right' },
    tips: ['(3, 21) means 3 across and 21 up. It is not the same as (21, 3).', 'For a value between grid lines, such as 28, judge its position carefully.'],
    support: (r) => {
      const pts = trendPts(r, 'positive', 4).map(([x, y]) => [x, 5 * Math.round(y / 5)]);
      const [A, B] = r.shuffle(pts.slice(0, 3));
      const used = pts.map((p) => p[0]); let nx; do { nx = r.int(1, 9); } while (used.includes(nx));
      const ny = 5 * r.int(2, 9);
      return { q: 'The graph shows some pupils\u2019 practice and test scores.', diagram: scatterDiagram(pts.slice(0, 3), 'Hours of practice', 'Test score', (d, g) => { d.text('A', g.X(A[0]) + 1.2, g.Y(A[1]) - 2, { size: 6.5, bold: true }); d.text('B', g.X(B[0]) + 1.2, g.Y(B[1]) - 2, { size: 6.5, bold: true }); }), parts: [
        { q: 'Write down the coordinates of points A and B.', a: 'A (' + A[0] + ', ' + A[1] + '),  B (' + B[0] + ', ' + B[1] + ')', w: ['Across first, then up'] },
        { q: 'Plot the point (' + nx + ', ' + ny + ') for another pupil.', a: 'A cross at (' + nx + ', ' + ny + ')', w: ['Across to ' + nx + ', then up to ' + ny] },
      ] };
    },
    core: (r) => {
      const pts = trendPts(r, 'positive', 7).map(([x, y]) => [x, y >= 27 && y <= 33 ? (y < 30 ? 26 : 34) : y]);   // every cross is clearly above or below 30
      const idx = r.shuffle([0, 1, 2, 3, 4, 5, 6]), shown = idx.slice(0, 4).map((i) => pts[i]), add = sorted(idx.slice(4)).map((i) => pts[i]);
      const above = pts.filter((p) => p[1] > 30).length;
      return { q: 'The graph shows 4 pupils\u2019 practice and scores.', diagram: scatterDiagram(shown, 'Hours of practice', 'Test score'), calc: false, parts: [
        { q: 'Plot these 3 pupils on the graph.\n' + tableLines('Hours', add.map((p) => p[0]), 'Score', add.map((p) => p[1])), a: 'Crosses at ' + add.map((p) => '(' + p[0] + ', ' + p[1] + ')').join(', '), w: ['Across for hours, then up for the score'] },
        { q: 'How many of the 7 pupils scored over 30?', a: n(above), w: ['Count the crosses above the 30 line'] },
      ] };
    },
    extend: (r) => {
      const pts = trendPts(r, 'positive', 6), k = r.int(1, 4);
      const hi = r.chance(0.5);
      const xo = hi ? r.pick([1, 2]) : r.pick([8, 9]), yo = hi ? r.int(40, 48) : r.int(6, 14);
      const others = pts.filter((p) => Math.abs(p[0] - xo) > 0).slice(0, 5);
      const data = others.slice(0, k).concat([[xo, yo]], others.slice(k));
      const L = ['A', 'B', 'C', 'D', 'E', 'F'], who = L[k];
      return { q: 'Pupils\u2019 (hours of practice, test score):\n' + data.map((p, i) => L[i] + ' (' + p[0] + ', ' + p[1] + ')').slice(0, 3).join('     ') + '\n' + data.map((p, i) => L[i] + ' (' + p[0] + ', ' + p[1] + ')').slice(3).join('     '), diagram: scatterDiagram([], 'Hours of practice', 'Test score'), calc: false, parts: [
        { q: 'Plot the six points on the scatter graph.', a: 'Crosses at ' + data.map((p) => '(' + p[0] + ', ' + p[1] + ')').join(', ') },
        { q: 'Which pupil does not follow the pattern? Explain.', a: 'Pupil ' + who + ': practised for ' + xo + (xo === 1 ? ' hour' : ' hours') + ' and scored ' + yo + ', which is much ' + (hi ? 'higher' : 'lower') + ' than the trend (more revision usually gives a higher score)' },
      ] };
    },
  });

  const CORR = {
    positive: [
      { xl: 'Hours of practice', yl: 'Test score', means: 'the more hours of practice, the higher the test score' },
      { xl: 'Hours of sunshine', yl: 'Ice creams sold', means: 'the more hours of sunshine, the more ice creams are sold' },
      { xl: 'Weeks of training', yl: 'Press-ups', means: 'the more weeks of training, the more press-ups people can do' },
    ],
    negative: [
      { xl: 'Age of car (years)', yl: 'Value (£1000s)', means: 'the older the car, the lower its value' },
      { xl: 'Hours of sunshine', yl: 'Umbrellas sold', means: 'the more hours of sunshine, the fewer umbrellas are sold' },
      { xl: 'Number of workers', yl: 'Time taken (h)', means: 'the more workers there are, the less time the job takes' },
    ],
    none: [
      { xl: 'House number', yl: 'Test score', means: 'there is no link between house number and test score' },
      { xl: 'Shoe size', yl: 'Test score', means: 'there is no link between shoe size and test score' },
      { xl: 'Hours of sunshine', yl: 'Library books', means: 'there is no link between sunshine and the number of library books borrowed' },
    ],
  };
  const PAIRS = [
    ['the height of a person and their shoe size', 'positive'], ['the outside temperature and the number of ice creams sold', 'positive'], ['the age of a tree and its height', 'positive'], ['the distance of a taxi ride and the fare', 'positive'],
    ['the outside temperature and the number of coats sold', 'negative'], ['the age of a car and its value', 'negative'], ['the speed of a car and the time taken for a journey', 'negative'], ['the outside temperature and the cost of heating a house', 'negative'],
    ['a pupil’s house number and their test score', 'none'], ['a person’s shoe size and their maths mark', 'none'], ['the day of the month you were born and your height', 'none'], ['the number of doors on a house and the height of its owner', 'none'],
  ];

  topic('7.04.06', {
    title: 'Describing correlation',
    notes: [
      '**Positive** correlation: as one value increases, so does the other. The points go **up** from left to right.',
      '**Negative** correlation: as one value increases, the other decreases. The points go **down**.',
      '**No** correlation: no pattern; the points are scattered.',
      '**Strong**: the points lie close to a straight line. **Weak**: the points are spread out but still show a trend.',
    ],
    example: { q: 'Describe the correlation and say what it shows.', diagram: { h: 30, draw: (d) => { const g = axes(d, Object.assign({}, EB, SC, { h: 18, xl: 'Age of car (years)', yl: 'Value (£1000s)' })); for (const p of [[1, 42], [2, 35], [3, 36], [4, 28], [5, 26], [6, 20], [7, 18], [8, 12], [9, 10]]) cross(d, g.X(p[0]), g.Y(p[1])); } }, steps: ['The points go down from left to right', 'As age increases, value decreases'], a: 'Negative correlation: the older the car, the lower its value.' },
    tips: ['Give the type **and** what it means in context: "the more ..., the more ...".', 'Correlation does not prove that one thing **causes** the other.'],
    support: (r) => {
      const pick = (t) => r.pick(PAIRS.filter((p) => p[1] === t));
      const three = r.shuffle([pick('positive'), pick('negative'), pick('none')]);
      return { q: 'Write positive, negative or none for the correlation you would expect between', parts: three.map(([q, a]) => ({ q, a: a === 'none' ? 'No correlation' : a[0].toUpperCase() + a.slice(1) })) };
    },
    core: (r) => {
      const type = r.pick(['positive', 'negative', 'none']), c = r.pick(CORR[type]), pts = trendPts(r, type, 9);
      return { q: 'The scatter graph shows some data.', diagram: scatterDiagram(pts, c.xl, c.yl), parts: [
        { q: 'Describe the correlation.', a: type === 'none' ? 'No correlation' : type[0].toUpperCase() + type.slice(1) + ' correlation', w: [type === 'positive' ? 'The points go up from left to right' : type === 'negative' ? 'The points go down from left to right' : 'The points are scattered with no pattern'] },
        { q: 'Explain what the graph shows.', a: c.means[0].toUpperCase() + c.means.slice(1) },
      ] };
    },
    extend: (r) => r.pick([
      { q: 'A scatter graph shows strong positive correlation between the number of ice creams sold and the number of people swimming at a beach each day.', parts: [
        { q: 'Explain what positive correlation means here.', a: 'On days when more ice creams are sold, more people go swimming' },
        { q: 'Maya says, "Eating ice cream makes people go swimming." Is she right? Explain.', a: 'No: correlation does not show that one causes the other. Both go up on hot, sunny days' },
      ] },
      { q: 'Priya plots the age and value of 20 cars. The graph shows negative correlation.', parts: [
        { q: 'Explain what negative correlation means here.', a: 'Older cars are usually worth less: as age increases, value decreases' },
        { q: 'Priya finds a 2-year-old car worth less than a 6-year-old car. Does this mean there is no correlation? Explain.', a: 'No: correlation describes the general trend. A few cars (e.g. outliers or different models) can go against it' },
      ] },
      { q: 'Kai finds negative correlation between the hours pupils spend on their phones each evening and their test scores.', parts: [
        { q: 'Explain what negative correlation means here.', a: 'Pupils who spend more time on their phones tend to get lower scores' },
        { q: 'Kai says, "If I spend no time on my phone, I will get full marks." Comment on his statement.', a: 'Not true: the trend is only a tendency, not a rule, and it does not prove that phones cause low scores. Other things also affect scores' },
      ] },
      { q: 'A café finds strong negative correlation between the outside temperature and the number of hot chocolates it sells.', parts: [
        { q: 'Explain what negative correlation means here.', a: 'On colder days the café sells more hot chocolates: as temperature increases, sales decrease' },
        { q: 'One warm day it sold many hot chocolates. Give a possible reason, and say whether this changes the correlation.', a: 'E.g. a large group visited or there was a special offer. One unusual day (an outlier) does not change the general trend' },
      ] },
      { q: 'In a primary school, there is strong positive correlation between pupils’ shoe sizes and their reading scores.', parts: [
        { q: 'Explain what positive correlation means here.', a: 'Pupils with bigger feet tend to have higher reading scores' },
        { q: 'Do bigger feet make pupils better readers? Explain what could cause the correlation.', a: 'No: both increase with age. Older pupils have bigger feet and have had more practice at reading' },
      ] },
      { q: 'Amara plots house number against maths score for the 30 pupils in her class. The points are scattered with no pattern.', parts: [
        { q: 'What type of correlation is this? Explain what it means here.', a: 'No correlation: there is no link between house number and maths score' },
        { q: 'Can Amara use a new pupil’s house number to predict their maths score? Explain.', a: 'No: there is no trend to follow, so a line of best fit would not be useful' },
      ] },
      { q: 'A taxi firm finds strong positive correlation between the distance of a journey and the fare.', parts: [
        { q: 'Explain what positive correlation means here.', a: 'Longer journeys tend to cost more: as distance increases, the fare increases' },
        { q: 'Two 5-mile journeys had different fares. Does this mean there is no correlation? Explain.', a: 'No: correlation describes the general trend, not an exact rule. Traffic or the time of day can also change the fare' },
      ] },
      { q: 'Over a year, a town finds positive correlation between the number of umbrellas sold and the number of car accidents each week.', parts: [
        { q: 'Explain what positive correlation means here.', a: 'In weeks when more umbrellas are sold, there tend to be more car accidents' },
        { q: 'Finn says, "Banning umbrellas would reduce accidents." Is he right? Explain.', a: 'No: correlation does not show that one causes the other. Wet weather could increase both' },
      ] },
    ]),
  });

  topic('7.04.07', {
    title: 'Drawing a line of best fit',
    notes: [
      'A line of best fit is **one straight, ruled line** that follows the trend of the points.',
      'For accuracy, draw it through the **mean point**: (mean of x values, mean of y values).',
      'Aim for roughly as many points above the line as below it.',
      'It does not have to go through (0, 0) or through the first and last points.',
    ],
    example: { q: 'Find the mean point of (1, 15), (3, 20), (5, 30), (7, 35) and draw a line of best fit.', diagram: { h: 34, draw: (d) => { const g = axes(d, Object.assign({}, EB, SC, { xl: 'x', yl: 'y' })); for (const p of [[1, 15], [3, 20], [5, 30], [7, 35]]) cross(d, g.X(p[0]), g.Y(p[1])); d.circle(g.X(4), g.Y(25), 0.9, { fill: d.col }); d.line(g.X(0), g.Y(11), g.X(10), g.Y(46), { w: 0.45 }); } }, steps: ['Mean of x: (1 + 3 + 5 + 7) ÷ 4 = 4', 'Mean of y: (15 + 20 + 30 + 35) ÷ 4 = 25', 'Rule a line through (4, 25) along the trend'], a: 'Mean point (4, 25)' },
    tips: ['Do not join the dots or just the first and last points. Only draw a line of best fit when there is correlation.'],
    support: (r) => {
      let xs; do { xs = sorted(r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4)); } while (sum(xs) % 4);
      const ys = xs.map((x) => 5 + 4 * x + r.int(-4, 4)); while (sum(ys) % 4) ys[r.int(0, 3)]++;
      const pts = xs.map((x, i) => '(' + x + ', ' + ys[i] + ')').join(', ');
      return { q: 'Find the mean point of ' + pts + '.', calc: false, parts: [
        { q: 'Work out the mean of the x values.', a: n(sum(xs) / 4), w: ['(' + xs.join(' + ') + ') ÷ 4 = ' + sum(xs) + ' ÷ 4 = ' + sum(xs) / 4] },
        { q: 'Work out the mean of the y values and write down the mean point.', a: 'Mean y = ' + sum(ys) / 4 + ', mean point (' + sum(xs) / 4 + ', ' + sum(ys) / 4 + ')', w: ['(' + ys.join(' + ') + ') ÷ 4 = ' + sum(ys) + ' ÷ 4 = ' + sum(ys) / 4] },
      ] };
    },
    core: (r) => {
      let xs; do { xs = sorted(r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 5)); } while (sum(xs) % 5);
      const ys = xs.map((x) => Math.min(44, 10 + 3.5 * x + r.int(-4, 4)) | 0); while (sum(ys) % 5) ys[r.int(0, 4)]++;
      const mx = sum(xs) / 5, my = sum(ys) / 5;
      return { q: 'The table shows the data plotted on the graph.\n' + tableLines('x', xs, 'y', ys), diagram: scatterDiagram(xs.map((x, i) => [x, ys[i]]), 'Hours of practice', 'Score'), calc: false, parts: [
        { q: 'Work out the mean point.', a: '(' + mx + ', ' + my + ')', w: ['Mean x = ' + sum(xs) + ' ÷ 5 = ' + mx, 'Mean y = ' + sum(ys) + ' ÷ 5 = ' + my] },
        { q: 'Plot the mean point and draw a line of best fit.', a: 'One ruled line through (' + mx + ', ' + my + ') rising from left to right, with about half the points on each side' },
      ] };
    },
    extend: (r) => {
      let xs; do { xs = sorted(r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 6)); } while (sum(xs) % 6 || xs[0] > 2 || xs[5] < 8);
      // one end point is moved well off the trend, so the joined line is too flat and misses the middle points
      const lineAt = (ys, x) => ys[0] + ((ys[5] - ys[0]) * (x - xs[0])) / (xs[5] - xs[0]);
      const bad = (ys) => {
        const my = sum(ys) / 6, mx = sum(xs) / 6, mid = [1, 2, 3, 4].map((i) => ys[i] - lineAt(ys, xs[i]));
        const up = mid.filter((v) => v > 1.5).length, dn = mid.filter((v) => v < -1.5).length;
        let sxy = 0, sxx = 0; xs.forEach((x, i) => { sxy += (x - mx) * (ys[i] - my); sxx += (x - mx) ** 2; });
        const drawn = (ys[5] - ys[0]) / (xs[5] - xs[0]);   // the true trend must be clearly steeper than the joined line
        return Math.abs(my - lineAt(ys, mx)) >= 4 && (up === 4 || dn === 4) && drawn > 0 && sxy / sxx >= 1.4 * drawn;
      };
      let ys, hi, tries = 0;
      do {
        hi = r.chance(0.5); ys = xs.map((x) => Math.round(8 + 3.6 * x + r.int(-3, 3)));
        if (hi) ys[0] += r.int(14, 17); else ys[5] -= r.int(14, 17);
        while (sum(ys) % 6) ys[r.int(1, 4)]++;
      } while (!bad(ys) && ++tries < 300);
      if (!bad(ys)) { xs = [1, 3, 4, 6, 7, 9]; ys = [27, 18, 22, 31, 33, 43]; hi = true; }
      const mx = sum(xs) / 6, my = sum(ys) / 6, nm = r.name();
      return { q: nm + '\u2019s line joins the first and last points.\n' + tableLines('x', xs, 'y', ys), diagram: scatterDiagram(xs.map((x, i) => [x, ys[i]]), 'x', 'y', (d, g) => d.line(g.X(xs[0]), g.Y(ys[0]), g.X(xs[5]), g.Y(ys[5]), { w: 0.45 })), calc: false, parts: [
        { q: 'Explain why this is not a good line of best fit.', a: 'It only uses two points instead of all of them, and one of those two does not follow the trend. It is too flat: the other points are all ' + (hi ? 'below' : 'above') + ' it' },
        { q: 'Work out the mean point. Describe a better line.', a: '(' + n(mx) + ', ' + n(my) + '). One ruled line through it, steeper than ' + nm + '’s, with about half the points on each side', w: ['Mean x = ' + sum(xs) + ' ÷ 6 = ' + n(mx), 'Mean y = ' + sum(ys) + ' ÷ 6 = ' + n(my)] },
      ] };
    },
  });

  const LBF = [
    { m: 2.5, c: 10 }, { m: 2.5, c: 15 }, { m: 2.5, c: 20 }, { m: 5, c: 0 },
    { m: -2.5, c: 40 }, { m: -2.5, c: 45 }, { m: -5, c: 50 },
  ];
  // line + scattered points; xs to read are even so every reading lands on a grid line
  function lbf(r) {
    const L = r.pick(LBF), f = (x) => L.c + L.m * x;
    const ctx = L.m > 0
      ? { xl: 'Hours of practice', yl: 'Test score', yq: (x) => 'the score for ' + x + ' hours', xq: (y) => 'the hours for a score of ' + y, ya: (v) => 'About ' + n(v) + ' marks', xa: (v) => 'About ' + v + ' hours', per: 'hour', far: (x) => x + ' hours' }
      : { xl: 'Age of car (years)', yl: 'Value (£1000s)', yq: (x) => 'the value of ' + (x === 8 ? 'an ' : 'a ') + x + '-year-old car', xq: (y) => 'the age of a car worth £' + n(y) + ' 000', ya: (v) => 'About £' + n(v * 1000, { sep: true }), xa: (v) => 'About ' + v + ' years', per: 'year', far: (x) => 'a ' + x + '-year-old car' };
    // a fair line: about as many crosses above it as below, and no side clearly further away
    // (checked for the whole set and for each end, so the line does not drift off the crosses at one side)
    const bal = (s) => { const d = s.map((p) => p[1] - f(p[0])), up = d.filter((v) => v > 0).length, dn = d.filter((v) => v < 0).length; return Math.abs(up - dn) <= 1 && Math.abs(sum(d)) <= 3; };
    const fair = (s) => bal(s) && bal(s.filter((p) => p[0] <= 5)) && bal(s.filter((p) => p[0] >= 5));
    let pts, shown, tries = 0;
    do {
      pts = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((x) => [x, Math.max(1, Math.min(49, Math.round(f(x) + r.int(-4, 4))))]);
      shown = r.shuffle(pts).slice(0, 8);
    } while (!fair(shown) && ++tries < 300);
    if (!fair(shown)) shown = [1, 2, 3, 4, 6, 7, 8, 9].map((x, i) => [x, Math.round(f(x) + [3, -2, 2, -3, 3, -2, 2, -3][i])]);
    const sx = shown.map((p) => p[0]);
    const diag = scatterDiagram(shown, ctx.xl, ctx.yl, (d, g) => d.line(g.X(0), g.Y(f(0)), g.X(10), g.Y(f(10)), { w: 0.45 }));
    return { L, f, ctx, diag, lo: Math.min(...sx), hi: Math.max(...sx) };
  }

  topic('7.04.08', {
    title: 'Making predictions from a line of best fit',
    notes: [
      'Use the **line of best fit**, not the nearest point, to estimate a value.',
      'Go up from the axis to the line, then across to the other axis. Use a ruler and draw dashed lines.',
      'Estimates **inside** the range of the data are more reliable than predictions far outside it.',
    ],
    example: { q: 'Use the line of best fit to estimate the score of a pupil who practised for 6 hours.', diagram: { h: 34, draw: (d) => { const g = axes(d, Object.assign({}, EB, SC, { xl: 'Hours of practice', yl: 'Score' })); for (const p of [[1, 15], [2, 15], [3, 23], [4, 22], [5, 29], [7, 33], [8, 40], [9, 39]]) cross(d, g.X(p[0]), g.Y(p[1])); d.line(g.X(0), g.Y(10), g.X(10), g.Y(45), { w: 0.45 }); d.line(g.X(6), g.Y(0), g.X(6), g.Y(31), { dash: true, w: 0.3 }); d.line(g.X(6), g.Y(31), g.X(0), g.Y(31), { dash: true, w: 0.3 }); } }, steps: ['Go up from 6 hours to the line of best fit', 'Go across to the score axis and read the value'], a: 'About 31 marks' },
    tips: ['Work out what one small square is worth before you read a value.', 'A value read from a graph is an estimate, so "about 31" is fine.'],
    support: (r) => {
      const { f, ctx, diag } = lbf(r), [xa, xb] = r.shuffle([2, 4, 6, 8]);
      return { q: 'The graph shows a line of best fit.', diagram: diag, parts: [
        { q: 'Estimate ' + ctx.yq(xa) + '.', a: ctx.ya(f(xa)), w: ['Up from ' + xa + ' to the line, then across: ' + n(f(xa))] },
        { q: 'Estimate ' + ctx.yq(xb) + '.', a: ctx.ya(f(xb)), w: ['Up from ' + xb + ' to the line, then across: ' + n(f(xb))] },
      ] };
    },
    core: (r) => {
      const { f, ctx, diag, lo, hi } = lbf(r), [xa, xb] = r.shuffle([2, 4, 6, 8]), far = r.pick([20, 25, 30]);
      return { q: 'The graph shows a line of best fit.', diagram: diag, parts: [
        { q: 'Estimate\n(i) ' + ctx.yq(xa) + '\n(ii) ' + ctx.xq(f(xb)) + '.', a: '(i) ' + ctx.ya(f(xa)) + '   (ii) ' + ctx.xa(xb), w: ['(i) Up from ' + xa + ' to the line, then across: ' + n(f(xa)), '(ii) Across from ' + n(f(xb)) + ' to the line, then down: ' + xb] },
        { q: 'Why is the line unreliable for ' + ctx.far(far) + '?', a: far + ' is far outside the data (' + lo + ' to ' + hi + '), so the trend may not continue' },
      ] };
    },
    extend: (r) => {
      const { L, f, ctx, diag } = lbf(r), up = L.m > 0;
      const xo = r.pick([3, 5, 7]), yo = f(xo) + 20 <= 48 ? Math.round(f(xo) + 20) : Math.round(f(xo) - 20);
      return { q: 'The graph shows a line of best fit.', diagram: diag, parts: [
        { q: 'Estimate how much the ' + (up ? 'score goes up' : 'value goes down') + ' for each extra ' + ctx.per + '.', a: 'About ' + n(Math.abs(L.m)) + (up ? ' marks' : ' thousand pounds'), w: ['At 2: ' + n(f(2)) + ',  at 6: ' + n(f(6)), 'Change of ' + n(Math.abs(f(6) - f(2))) + ' over 4 ' + ctx.per + 's: ' + n(Math.abs(f(6) - f(2))) + ' ÷ 4 = ' + n(Math.abs(L.m))] },
        { q: 'A new point is (' + xo + ', ' + yo + '). Does it follow the trend? Explain.', a: 'No: the line gives about ' + n(f(xo)) + ' at ' + xo + ', so ' + yo + ' is far from the line. It is an outlier' },
      ] };
    },
  });

  topic('7.04.09', {
    title: 'Drawing a conversion graph',
    notes: [
      'A conversion graph is a straight line for changing between two units.',
      'Make a table of at least **three** values: 0, the fact you are given, and multiples of it.',
      'Plot the points and join them with **one ruled line**.',
      'A direct conversion goes through (0, 0). Some do not: 0 °C = 32 °F.',
    ],
    example: { q: '5 kg ≈ 11 lb. Draw a conversion graph from 0 to 20 kg.', steps: ['Table (kg → lb): 0\u00a0→\u00a00, 5\u00a0→\u00a011, 10\u00a0→\u00a022, 15\u00a0→\u00a033, 20\u00a0→\u00a044', 'Plot (0,\u00a00), (5,\u00a011), (10,\u00a022), (15,\u00a033), (20,\u00a044)', 'Join the points with a ruler', 'To convert, go across or up to the line, then read the other axis'], a: 'A straight line from (0,\u00a00) to (20,\u00a044)' },
    tips: ['Choose scales that fit the largest value you need.', 'If your points are not in a straight line, check your table.'],
    support: (r) => {
      const c = r.pick(CONV), ks = [1, 2, 3, c.s];
      return { q: c.A(c.pa) + eq(c) + c.B(c.pb) + '.', diagram: convDiagram(c, false), calc: false, parts: [
        { q: 'Complete the table.\n' + c.xl + ':   0    ' + ks.map((k) => k * c.pa).join('    ') + '\n' + c.yl + ':   0    ' + c.pb + '    ☐    ☐    ☐', a: ks.slice(1).map((k) => k * c.pb).join(', '), w: ks.slice(1).map((k) => k + ' × ' + c.pb + ' = ' + k * c.pb) },
        { q: 'Draw the conversion graph on the grid.', a: 'A straight line from (0, 0) to (' + c.s * c.pa + ', ' + c.s * c.pb + ')' },
      ] };
    },
    core: (r) => {
      const c = r.pick(CONV), k0 = 2, ks = sorted([k0].concat(r.shuffle([1, 3, 4, 5].filter((k) => k <= c.s)).slice(0, 2))), kr = r.pick([1, 3, 4, 5, 6, 7, 8, 9].filter((k) => k <= c.s && !ks.includes(k)));
      return { q: c.A(k0 * c.pa) + eq(c) + c.B(k0 * c.pb) + '.', diagram: convDiagram(c, false), calc: false, parts: [
        { q: 'Complete the table, then draw the graph.\n' + c.xl + ':   0    ' + ks.map((k) => k * c.pa).join('    ') + '\n' + c.yl + ':   0    ' + ks.map((k) => (k === k0 ? k * c.pb : '☐')).join('    '), a: ks.filter((k) => k !== k0).map((k) => k * c.pb).join(', ') + '. A straight line through (0, 0) and (' + k0 * c.pa + ', ' + k0 * c.pb + ')', w: ks.filter((k) => k !== k0).map((k) => c.A(k * c.pa) + ': ' + k + ' × ' + c.pb + ' = ' + k * c.pb) },
        { q: 'Use your graph to change ' + c.B(kr * c.pb) + ' into ' + (c.An || c.xl.toLowerCase()) + '.', a: c.A(kr * c.pa), w: ['Across from ' + kr * c.pb + ' to the line, then down'] },
      ] };
    },
    extend: (r) => {
      const fee = r.pick([20, 30, 40]), rate = r.pick([10, 15, 20]), Y = Math.ceil((fee + 6 * rate) / 40) * 40, h = r.pick([3, 5]), T = fee + rate * h;
      return { q: 'A plumber charges £' + fee + ' call-out plus £' + rate + ' an hour.', diagram: { w: 60, h: 40, draw: (d) => axes(d, Object.assign({}, QB, { x0: 0, x1: 6, y0: 0, y1: Y, gx: 0.5, gy: 10, lx: 1, ly: Y / 4, xl: 'Hours', yl: 'Cost (£)' })) }, calc: false, parts: [
        { q: 'Complete the table, then draw the graph.\nHours:   0    2    4    6\nCost (£):   ☐    ☐    ☐    ☐', a: [0, 2, 4, 6].map((x) => fee + rate * x).join(', ') + '. A straight line from (0, ' + fee + ') to (6, ' + (fee + 6 * rate) + ')', w: ['0 hours: just the call-out, £' + fee, '2 hours: ' + fee + ' + 2 × ' + rate + ' = ' + (fee + 2 * rate)] },
        { q: 'How many hours cost £' + T + '? Why is (0, 0) not on the line?', a: h + ' hours. It starts at £' + fee + ' because the call-out fee is paid even for 0 hours', w: ['Across from £' + T + ' to the line, then down: ' + h] },
      ] };
    },
  });

  topic('7.04.10', {
    title: 'Reading a conversion graph',
    notes: [
      'Go from the value on one axis **to the line**, then across or down to the other axis.',
      'Work out what one small square is worth first.',
      'For values off the graph, if the line starts at (0, 0), convert a smaller amount and multiply: £400 = 10 × £40.',
    ],
    example: { q: 'The graph shows £4 = $5. Change £400 into dollars.', steps: ['£400 is off the graph, so use £40', 'From £40 go up to the line, then across: $50', '£400 = 10 × £40, so 10 × $50'], a: '$500' },
    tips: ['Use a ruler and draw dashed lines on the graph to show your reading.', 'Check the answer is sensible: if £1 is more than $1, the dollar amount should be bigger.'],
    support: (r) => {
      const c = r.pick(CONV), [k1, k2] = r.shuffle([1, 2, 3, 4, 5].filter((k) => k <= c.s)).slice(0, 2);
      return { q: 'The graph converts between ' + c.xl.toLowerCase() + ' and ' + c.yl.toLowerCase() + '.', diagram: convDiagram(c, true), calc: false, parts: [
        { q: 'Change ' + c.A(k1 * c.pa) + ' into ' + (c.Bn || c.yl.toLowerCase()) + '.', a: c.B(k1 * c.pb), w: ['Up from ' + k1 * c.pa + ' to the line, then across'] },
        { q: 'Change ' + c.B(k2 * c.pb) + ' into ' + (c.An || c.xl.toLowerCase()) + '.', a: c.A(k2 * c.pa), w: ['Across from ' + k2 * c.pb + ' to the line, then down'] },
      ] };
    },
    core: (r) => {
      const c = r.pick(CONV), [k1, k2] = r.shuffle([1, 2, 3, 4, 5].filter((k) => k <= c.s)).slice(0, 2), k3 = r.int(2, c.s);
      return { q: 'The graph converts between ' + c.xl.toLowerCase() + ' and ' + c.yl.toLowerCase() + '.', diagram: convDiagram(c, true), calc: false, parts: [
        { q: 'Change ' + c.A(k1 * c.pa) + ' into ' + (c.Bn || c.yl.toLowerCase()) + '.', a: c.B(k1 * c.pb), w: ['Up from ' + k1 * c.pa + ' to the line, then across'] },
        { q: 'Change ' + c.B(k2 * c.pb) + ' into ' + (c.An || c.xl.toLowerCase()) + '.', a: c.A(k2 * c.pa), w: ['Across from ' + k2 * c.pb + ' to the line, then down'] },
        { q: 'Use the graph to change ' + c.A(10 * k3 * c.pa) + ' into ' + (c.Bn || c.yl.toLowerCase()) + '.', a: c.B(10 * k3 * c.pb), w: [c.A(k3 * c.pa) + eq(c) + c.B(k3 * c.pb) + ' from the graph', '× 10: ' + c.A(10 * k3 * c.pa) + eq(c) + c.B(10 * k3 * c.pb)] },
      ] };
    },
    extend: (r) => {
      const c = r.pick(CONV.filter((x) => x.money)), kP = r.int(8, 20); let kQ; do { kQ = r.int(8, 20); } while (kQ === kP);
      const P = kP * c.pa, Q = kQ * c.pb, Qp = kQ * c.pa, rate = c.pb / c.pa;
      return { q: 'The graph converts between ' + c.An + ' and ' + c.Bn + '.', diagram: convDiagram(c, true), calc: false, parts: [
        { q: 'How many ' + c.Bn + ' do you get for £1?', a: c.B(n(rate)).replace(/(\.\d)$/, '$10'), w: [c.A(c.pa) + ' = ' + c.B(c.pb), c.pb + ' ÷ ' + c.pa + ' = ' + n(rate)] },
        { q: 'A pair of trainers costs £' + P + ' in London and ' + c.B(Q) + ' in ' + c.city + '. Where are they cheaper, and by how much in pounds?', a: (Qp < P ? c.city : 'London') + ', by £' + Math.abs(P - Qp), w: [c.B(Q) + ' = ' + kQ + ' × ' + c.B(c.pb) + ' = ' + kQ + ' × £' + c.pa + ' = £' + Qp, '£' + Math.max(P, Qp) + ' − £' + Math.min(P, Qp) + ' = £' + Math.abs(P - Qp)] },
      ] };
    },
  });
})();
