/* Year 5 · Unit 5.03 Statistics - Time, Tables, Charts and Graphs */
(function () {
  const { topic, fmt: F } = RS;
  const n = F.n;
  const FAINT = [205, 210, 218], BAR = [186, 204, 232];
  const sum = (a) => a.reduce((s, v) => s + v, 0);

  /* ---------- time helpers (times are minutes after midnight) ---------- */
  const pad = (v) => String(v).padStart(2, '0');
  const wrap = (m) => ((m % 1440) + 1440) % 1440;
  const t24 = (m) => { m = wrap(m); return pad(Math.floor(m / 60)) + ':' + pad(m % 60); };
  const t12 = (m) => { m = wrap(m); const h = Math.floor(m / 60), hh = h % 12 === 0 ? 12 : h % 12; return hh + ':' + pad(m % 60) + (h < 12 ? ' am' : ' pm'); };
  const dur = (mins) => { const h = Math.floor(mins / 60), m = mins % 60; return [h ? h + ' h' : '', m ? m + ' min' : ''].filter(Boolean).join(' ') || '0 min'; };
  // count on from s to e (crossing midnight if needed): working lines
  function countOn(s, e) {
    const total = wrap(e - s), w = [], bits = [];
    let cur = s, left = total;
    if (s % 60 && 60 - (s % 60) < left) { const j = 60 - (s % 60); w.push(t24(cur) + ' → ' + t24(cur + j) + ':  ' + j + ' min'); bits.push(j + ' min'); cur += j; left -= j; }
    const hrs = Math.floor(left / 60);
    if (hrs) { const mid = wrap(cur) + hrs * 60 > 1440; w.push(t24(cur) + ' → ' + t24(cur + hrs * 60) + ':  ' + hrs + ' h' + (mid ? ' (past midnight)' : '')); bits.push(hrs + ' h'); cur += hrs * 60; left -= hrs * 60; }
    if (left) { w.push(t24(cur) + ' → ' + t24(cur + left) + ':  ' + left + ' min'); bits.push(left + ' min'); }
    if (bits.length > 1) w.push(bits.join(' + ') + ' = ' + dur(total));
    return { total, w };
  }

  topic('5.03.01', {
    title: '12-hour and 24-hour clock',
    notes: [
      'am is from midnight to midday. pm is from midday to midnight.',
      'The 24-hour clock always uses **four digits** and no am or pm: 07:30.',
      'pm to 24-hour: **add 12** to the hours: 3:15 pm = 15:15. But 12 pm stays as 12: 12:30 pm = 12:30.',
      '24-hour to 12-hour: for hours 13 to 23, **take away 12** and write pm.',
      'Midnight is 00:00 (12:00 am). Midday is 12:00 (12:00 pm).',
    ],
    example: { q: 'Write 3:25 pm, 12:10 am and 11:50 am in the 24-hour clock.', steps: ['3:25 pm is after midday, so add 12: 3 + 12 = 15', '12:10 am is 10 minutes after midnight: 00:10', '11:50 am is in the morning, so it stays the same'], a: '15:25,  00:10,  11:50' },
    tips: ['3:00 pm is 15:00, not 03:00. Midnight is 00:00, not 24:00.', '12:30 am is just after midnight (00:30). 12:30 pm is just after midday (12:30).'],
    support: (r) => {
      const h1 = r.int(1, 11), A = (h1 + 12) * 60 + r.int(1, 59), B = r.int(1, 9) * 60 + r.int(1, 59), h3 = r.int(13, 23), C = h3 * 60 + r.int(1, 59);
      return { calc: false, parts: [
        { q: 'Write ' + t12(A) + ' in the 24-hour clock.', a: t24(A), w: ['pm, so add 12 to the hours: ' + h1 + ' + 12 = ' + (h1 + 12)] },
        { q: 'Write ' + t12(B) + ' in the 24-hour clock.', a: t24(B), w: ['am, so the hours stay the same. Use four digits.'] },
        { q: 'Write ' + t24(C) + ' in the 12-hour clock.', a: t12(C), w: [h3 + ' − 12 = ' + (h3 - 12) + ', and it is after midday, so pm'] },
      ] };
    },
    core: (r) => {
      const h1 = r.int(1, 11), A = (h1 + 12) * 60 + r.int(1, 59), B = r.int(1, 59), C = r.int(1, 9) * 60 + r.int(1, 59);
      const h4 = r.int(13, 23), D = h4 * 60 + r.int(1, 59), E = r.int(1, 59), G = 12 * 60 + r.int(1, 59);
      return { calc: false, parts: [
        { q: 'Write in the 24-hour clock:   ' + [A, B, C].map(t12).join(',    '), a: [A, B, C].map(t24).join(',  '), w: [t12(A) + ': add 12 to the hours', t12(B) + ' is just after midnight, so ' + t24(B), t12(C) + ' is in the morning: ' + t24(C)] },
        { q: 'Write in the 12-hour clock:   ' + [D, E, G].map(t24).join(',    '), a: [D, E, G].map(t12).join(',  '), w: [h4 + ' − 12 = ' + (h4 - 12) + ', so pm', '00 hours is just after midnight: am', '12 hours is just after midday: pm'] },
      ] };
    },
    extend: (r) => {
      // four times of different kinds, shown in mixed formats
      const kinds = r.shuffle([
        { m: r.int(1, 55), f: t12 },                    // 12:xx am
        { m: 12 * 60 + r.int(1, 55), f: t24 },          // 12:xx midday in 24-hour
        { m: r.int(13, 17) * 60 + r.int(0, 11) * 5, f: t12 }, // afternoon pm
        { m: r.int(6, 10) * 60 + r.int(0, 11) * 5, f: t24 },  // morning 24-hour
        { m: r.int(19, 23) * 60 + r.int(0, 11) * 5, f: t24 }, // evening 24-hour
      ]).slice(0, 4);
      const sorted = kinds.slice().sort((p, q) => p.m - q.m);
      const nm = r.name(), h = r.int(1, 9), mm = r.int(1, 59), wrong = pad(h) + ':' + pad(mm);
      return { calc: false, parts: [
        { q: 'Put these times in order, earliest first:\n' + kinds.map((k) => k.f(k.m)).join(',     '), a: sorted.map((k) => k.f(k.m)).join(',  '), w: ['Change them all to the 24-hour clock:', kinds.map((k) => k.f(k.m) + ' = ' + t24(k.m)).join(',  ')] },
        { q: nm + ' says ' + h + ':' + pad(mm) + ' pm is ' + wrong + ' in the 24-hour clock. Explain the mistake and give the right time.', a: t24((h + 12) * 60 + mm) + '. pm is after midday, so add 12 to the hours', w: [wrong + ' is in the morning', h + ' + 12 = ' + (h + 12)] },
      ] };
    },
  });

  // k lots of a time: multiply the hours and the minutes separately (no long division by 60)
  const timesW = (total, k) => {
    const H = Math.floor(total / 60), m = total % 60, w = [k + ' × ' + H + ' h = ' + k * H + ' h'];
    if (m) {
      w.push(k + ' × ' + m + ' min = ' + k * m + ' min' + (k * m >= 60 ? ' = ' + dur(k * m) : ''));
      w.push(k * H + ' h + ' + dur(k * m) + ' = ' + dur(k * total));
    }
    return w;
  };

  topic('5.03.02', {
    title: 'Time calculations across midnight',
    notes: [
      '60 seconds = 1 minute,  60 minutes = 1 hour,  24 hours = 1 day,  7 days = 1 week.',
      'There are **60** minutes in an hour, not 100. Never use column subtraction for times.',
      '**Count on**: to the next o’clock, then whole hours, then the minutes left.',
      'After 23:59 the clock goes to 00:00 and it is the **next day**.',
    ],
    example: { q: 'A train leaves at 23:15. The journey takes 2 h 50 min. When does it arrive?', steps: ['Jump 45 min from 23:15 to midnight, 00:00', 'Still to go: 2 h 50 min − 45 min = 2 h 5 min', 'Jump 2 h to 02:00, then 5 min to 02:05'], a: '02:05 the next day' },
    tips: ['1.5 hours is 1 hour 30 minutes, not 1 hour 50 minutes.', 'Draw a number line and write each jump on it. Add the jumps at the end.'],
    support: (r) => {
      const h = r.int(2, 6), H = r.int(1, 4), m = r.int(1, 11) * 5, M = H * 60 + m;
      const s = r.int(16, 19) * 60 + r.int(1, 11) * 5, d = r.int(1, 2) * 60 + r.int(1, 11) * 5;
      return { calc: false, parts: [
        { q: 'How many minutes are there in ' + h + ' hours?', a: h * 60 + ' minutes', w: [h + ' × 60 = ' + h * 60] },
        { q: 'Write ' + M + ' minutes in hours and minutes.', a: H + ' h ' + m + ' min', w: [M + ' ÷ 60 = ' + H + ' r ' + m] },
        { q: 'A film starts at ' + t24(s) + ' and lasts ' + dur(d) + '. When does it end?', a: t24(s + d), w: [t24(s) + ' + ' + Math.floor(d / 60) + ' h = ' + t24(s + Math.floor(d / 60) * 60), '+ ' + (d % 60) + ' min = ' + t24(s + d)] },
      ] };
    },
    core: (r) => {
      let s, H, M;
      do { s = r.int(21, 23) * 60 + r.int(1, 11) * 5; H = r.int(1, 3); M = r.int(2, 11) * 5; } while (s + H * 60 + M < 1445);
      const a1 = s + H * 60;
      const s2 = r.int(20, 22) * 60 + r.int(1, 11) * 5, e2 = r.int(5, 7) * 60 + r.int(1, 11) * 5, c = countOn(s2, e2);
      return { calc: false, parts: [
        { q: 'A train leaves at ' + t24(s) + '. The journey takes ' + H + ' h ' + M + ' min. When does it arrive?', a: t24(a1 + M) + ' the next day', w: [t24(s) + ' + ' + H + ' h = ' + t24(a1) + (a1 >= 1440 ? ' (next day)' : ''), t24(a1) + ' + ' + M + ' min = ' + t24(a1 + M)] },
        { q: 'A night shift starts at ' + t24(s2) + ' and ends at ' + t24(e2) + '. How long is the shift?', a: dur(c.total), w: c.w },
      ] };
    },
    extend: (r) => {
      const nm = r.name(), b = r.int(20, 21) * 60 + r.int(1, 11) * 5, wk = r.int(6, 7) * 60 + r.not(1, 11, [(b % 60) / 5]) * 5, c = countOn(b, wk), k = r.pick([5, 7]);
      return { calc: false, parts: [
        { q: nm + ' goes to sleep at ' + t12(b) + ' and wakes up at ' + t12(wk) + '. How long is ' + nm + ' asleep?', a: dur(c.total), w: [t12(b) + ' = ' + t24(b) + ',   ' + t12(wk) + ' = ' + t24(wk)].concat(c.w) },
        { q: nm + ' sleeps for the same time every night for ' + k + ' nights. How long is that in hours and minutes?', a: dur(k * c.total), w: timesW(c.total, k) },
      ] };
    },
  });

  /* ---------- tables ---------- */
  // rows: array of rows of strings; cw: column widths (mm); first row and first column bold
  function table(d, rows, cw, o = {}) {
    const x0 = o.x || 0.5, y0 = o.y || 0.5, rh = o.rh || 5.4, fs = o.fs || 6.5, W = sum(cw), H = rows.length * rh;
    d.poly([[x0, y0], [x0 + W, y0], [x0 + W, y0 + H], [x0, y0 + H]], { w: 0.35 });
    for (let i = 1; i < rows.length; i++) d.line(x0, y0 + i * rh, x0 + W, y0 + i * rh, { w: i === 1 ? 0.35 : 0.15 });
    let x = x0;
    for (let j = 0; j < cw.length; j++) { if (j) d.line(x, y0, x, y0 + H, { w: j === 1 ? 0.35 : 0.15 }); x += cw[j]; }
    rows.forEach((row, i) => { let cx = x0; row.forEach((s, j) => { d.text(String(s), j === 0 ? cx + 1.2 : cx + cw[j] / 2, y0 + (i + 0.5) * rh, { size: fs, align: j === 0 ? 'left' : 'center', bold: i === 0 || j === 0 }); cx += cw[j]; }); });
  }
  const STOPS = ['Station', 'Market Square', 'Library', 'Park Gate', 'Hospital', 'Church', 'High Street', 'Leisure Centre'];
  function timetable(r) {
    const stops = r.shuffle(STOPS).slice(0, 4), gaps = [0, r.int(6, 16), r.int(6, 16), r.int(6, 16)], I = r.pick([20, 30, 30, 40]);
    const first = r.int(84, 100) * 5, cum = gaps.map((g, i) => sum(gaps.slice(0, i + 1)));
    const T = stops.map((s, i) => [0, 1, 2, 3].map((j) => first + j * I + cum[i]));
    const diagram = { w: 66, h: 29, draw: (d) => table(d, [['Bus', 'A', 'B', 'C', 'D']].concat(stops.map((s, i) => [s].concat(T[i].map(t24)))), [21, 11, 11, 11, 11]) };
    // the same timetable with one time left out (taller rows, so there is room to write it in)
    const gapDiagram = (gi, gj) => ({ w: 66, h: 33, draw: (d) => table(d, [['Bus', 'A', 'B', 'C', 'D']].concat(stops.map((s, i) => [s].concat(T[i].map((t, j) => (i === gi && j === gj ? '' : t24(t)))))), [21, 11, 11, 11, 11], { rh: 6.4 }) });
    return { stops, gaps, I, T, cum, diagram, gapDiagram };
  }
  /* two-way table with gaps: 2 rows × 3 columns plus totals; four numbers are left out */
  const TWOWAY = [
    { intro: 'how some pupils travel to school', cols: ['Walk', 'Car', 'Bus'], did: ['walk to school', 'come by car', 'come by bus'] },
    { intro: 'the club that some pupils chose', cols: ['Art', 'Chess', 'Choir'], did: ['chose Art', 'chose Chess', 'chose Choir'] },
    { intro: 'the favourite sport of some pupils', cols: ['Football', 'Netball', 'Tennis'], did: ['chose football', 'chose netball', 'chose tennis'] },
    { intro: 'the fruit that some pupils chose at break', cols: ['Apple', 'Banana', 'Orange'], did: ['chose an apple', 'chose a banana', 'chose an orange'] },
    { intro: 'the instrument that some pupils play', cols: ['Piano', 'Violin', 'Drums'], did: ['play the piano', 'play the violin', 'play the drums'] },
  ];
  const TWOROWS = [{ n: ['Year 5', 'Year 6'], who: ['Year 5 pupils', 'Year 6 pupils'] }, { n: ['Class 5A', 'Class 5B'], who: ['pupils in 5A', 'pupils in 5B'], max: 10 }, { n: ['Boys', 'Girls'], who: ['boys', 'girls'] }];
  // gaps as [row, column]; row 2 and column 3 are the totals. Each set can be filled in one step at a time.
  const GAPSETS = [[[0, 1], [1, 0], [2, 2], [1, 3]], [[0, 3], [1, 1], [2, 0], [2, 3]], [[0, 0], [1, 2], [2, 1], [2, 3]]];
  function twoWay(r) {
    const C = r.pick(TWOWAY), R = r.pick(TWOROWS), cp = r.shuffle([0, 1, 2]), cols = cp.map((i) => C.cols[i]), did = cp.map((i) => C.did[i]);
    const hiV = R.max || 16, a = [0, 1, 2].map(() => r.int(4, hiV)), b = a.map((v) => r.not(4, hiV, [v])); // a class has 30 pupils at most
    const V = [a.concat(sum(a)), b.concat(sum(b))]; V.push(V[0].map((v, i) => v + V[1][i]));
    const rp = r.shuffle([0, 1]), kp = r.shuffle([0, 1, 2]);
    const gaps = r.pick(GAPSETS).map(([i, j]) => [i < 2 ? rp[i] : 2, j < 3 ? kp[j] : 3]);
    const rn = R.n.concat('Total'), cn = cols.concat('Total'), known = V.map((row, i) => row.map((v, j) => !gaps.some((g) => g[0] === i && g[1] === j)));
    // fill the gaps one at a time: a row or column with just one number missing
    const w = [], name = (i, j) => (i === 2 && j === 3 ? 'Overall total' : i === 2 ? cn[j] + ' total' : j === 3 ? rn[i] + ' total' : rn[i] + ' ' + cn[j]);
    for (let step = 0; step < 4; step++) {
      let done = false;
      const lines = [0, 1, 2].map((i) => [0, 1, 2, 3].map((j) => [i, j])).concat([0, 1, 2, 3].map((j) => [0, 1, 2].map((i) => [i, j])));
      for (const L of lines) {
        const miss = L.filter(([i, j]) => !known[i][j]);
        if (done || miss.length !== 1) continue;
        const [i, j] = miss[0], tot = L[L.length - 1], parts = L.slice(0, -1);
        if (tot[0] === i && tot[1] === j) w.push(name(i, j) + ': ' + parts.map(([p, q]) => V[p][q]).join(' + ') + ' = ' + V[i][j]);
        else w.push(name(i, j) + ': ' + V[tot[0]][tot[1]] + ' − ' + parts.filter(([p, q]) => p !== i || q !== j).map(([p, q]) => V[p][q]).join(' − ') + ' = ' + V[i][j]);
        known[i][j] = true; done = true;
      }
    }
    const sorted = gaps.slice().sort((p, q) => p[0] - q[0] || p[1] - q[1]);
    const rows = [[''].concat(cn)].concat(V.map((row, i) => [rn[i]].concat(row.map((v, j) => (gaps.some((g) => g[0] === i && g[1] === j) ? '' : String(v))))));
    return { C, R, cols, did, V, gaps: sorted, w, a: sorted.map(([i, j]) => name(i, j) + ' ' + V[i][j]).join(',  '),
      diagram: { w: 66, h: 27, draw: (d) => table(d, rows, [16, 13, 13, 13, 11], { rh: 6.4 }) } };
  }

  topic('5.03.03', {
    title: 'Reading tables and timetables',
    notes: [
      'A table puts information into **rows** (across) and **columns** (down).',
      'In a timetable each row is a stop and each column is one journey.',
      'Find the row, then the column: the time is where they meet.',
      'To fill a **gap**, use the totals (total − the others) or the pattern along the row.',
      'Journey time: **count on** from when you leave to when you arrive.',
      'Latest bus: work **backwards** from when you need to arrive.',
    ],
    example: { q: 'Buses reach Hospital at 08:21, 08:51, 09:21. They leave Church at 07:50, 08:20, 08:50. Amy must reach a clinic by 09:20. It is a 5-minute walk from Hospital. Which bus should she catch from Church?', steps: ['She must be at Hospital by 09:20 − 5 min = 09:15', '08:51 is before 09:15, but 09:21 is too late', 'Go up that column to the Church row'], a: 'The 08:20 bus from Church' },
    tips: ['Keep your finger on the right row and column. It is easy to slip onto the next journey.', 'Count on to find a journey time. Do not take away times like normal numbers.'],
    support: (r) => {
      const D = timetable(r), j = r.int(0, 3), [a, b, c, e] = D.stops;
      if (r.chance(0.5)) {
        // completing a table: one time is missing and follows the pattern along its row
        const gi = r.int(1, 3), gj = r.int(1, 3), j2 = r.not(0, 3, [gj]);
        return { q: 'One time is missing from this bus timetable.', diagram: D.gapDiagram(gi, gj), calc: false, parts: [
          { q: 'The buses keep to the same pattern. Work out the missing time and write it in the table.', a: t24(D.T[gi][gj]), w: ['Along the ' + D.stops[gi] + ' row the times go up by ' + D.I + ' minutes', t24(D.T[gi][gj - 1]) + ' + ' + D.I + ' min = ' + t24(D.T[gi][gj])] },
          { q: 'How many minutes does bus ' + 'ABCD'[j2] + ' take from ' + a + ' to ' + c + '?', a: D.cum[2] + ' minutes', w: [t24(D.T[0][j2]) + ' → ' + t24(D.T[2][j2]) + ' = ' + D.cum[2] + ' min'] },
        ] };
      }
      return { q: 'Use the bus timetable.', diagram: D.diagram, calc: false, parts: [
        { q: 'Bus ' + 'ABCD'[j] + ' leaves ' + a + ' at ' + t24(D.T[0][j]) + '. When does it reach ' + e + '?', a: t24(D.T[3][j]), w: ['Go down column ' + 'ABCD'[j] + ' to the ' + e + ' row'] },
        { q: 'How many minutes does bus ' + 'ABCD'[j] + ' take from ' + a + ' to ' + c + '?', a: D.cum[2] + ' minutes', w: [t24(D.T[0][j]) + ' → ' + t24(D.T[2][j]) + ' = ' + D.cum[2] + ' min'] },
      ] };
    },
    core: (r) => {
      if (r.chance(0.5)) {
        // completing a two-way table from its totals, then reading it
        const W = twoWay(r), c = r.int(0, 2), hi = W.V[0][c] > W.V[1][c] ? 0 : 1, lo = 1 - hi;
        return { q: 'The table shows ' + W.C.intro + '. Four numbers are missing.', diagram: W.diagram, calc: false, parts: [
          { q: 'Complete the table.', a: W.a, w: W.w },
          { q: 'How many more ' + W.R.who[hi] + ' than ' + W.R.who[lo] + ' ' + W.did[c] + '?', a: n(W.V[hi][c] - W.V[lo][c]), w: [W.V[hi][c] + ' − ' + W.V[lo][c] + ' = ' + (W.V[hi][c] - W.V[lo][c])] },
        ] };
      }
      const D = timetable(r), [a, b, c, e] = D.stops, j = r.int(0, 2), k = r.int(1, D.I - 2), nm = r.name();
      const arr = D.T[1][j] + k, j2 = r.int(0, 2), by = D.T[3][j2] + r.int(1, D.I - 1);
      return { q: 'Use the bus timetable.', diagram: D.diagram, calc: false, parts: [
        { q: nm + ' gets to ' + b + ' at ' + t24(arr) + '. When is the next bus? How long does ' + nm + ' wait?', a: t24(D.T[1][j + 1]) + ', a wait of ' + (D.I - k) + ' minutes', w: ['In the ' + b + ' row, ' + t24(D.T[1][j]) + ' has gone', t24(arr) + ' → ' + t24(D.T[1][j + 1]) + ' = ' + (D.I - k) + ' min'] },
        { q: 'You must reach ' + e + ' by ' + t24(by) + '. What is the latest bus you can catch from ' + a + '?', a: 'The ' + t24(D.T[0][j2]) + ' bus', w: ['In the ' + e + ' row, ' + t24(D.T[3][j2]) + ' is in time but ' + t24(D.T[3][j2 + 1]) + ' is too late', 'Go up that column to ' + a] },
      ] };
    },
    extend: (r) => {
      const D = timetable(r), [a, b, c, e] = D.stops, j = r.int(0, 2), W = r.pick([5, 10, 15]), nm = r.name();
      const by = D.T[3][j] + W + r.int(1, D.I - 1), nx = D.T[0][3] + D.I;
      return { diagram: D.diagram, calc: false, parts: [
        { q: 'Use the timetable. ' + nm + ' must be at the cinema by ' + t24(by) + '. It is a ' + W + '-minute walk from ' + e + '. Which is the latest bus from ' + a + '?', a: 'The ' + t24(D.T[0][j]) + ' bus', w: ['Be at ' + e + ' by ' + t24(by) + ' − ' + W + ' min = ' + t24(by - W), 'In the ' + e + ' row: ' + t24(D.T[3][j]) + ' is in time, ' + t24(D.T[3][j + 1]) + ' is too late', 'Go up that column to ' + a] },
        { q: 'The pattern carries on. When does the next bus after D leave ' + a + ', and reach ' + c + '?', a: 'Leaves ' + t24(nx) + ', reaches ' + c + ' at ' + t24(nx + D.cum[2]), w: ['A bus every ' + D.I + ' minutes: ' + t24(D.T[0][3]) + ' + ' + D.I + ' min = ' + t24(nx), a + ' to ' + c + ' takes ' + D.cum[2] + ' min: ' + t24(nx) + ' + ' + D.cum[2] + ' min = ' + t24(nx + D.cum[2])] },
      ] };
    },
  });

  /* ---------- bar charts ---------- */
  // o: x, y, w, h (plot box), max, g (gridline step), l (label step), cats, vals (null = no bar), touch, xl, yl
  function bars(d, o) {
    const Y = (v) => o.y + o.h - (v / o.max) * o.h, k = o.cats.length, slot = o.w / k, bw = o.touch ? slot : slot * 0.58, e = 1e-6;
    for (let v = 0; v <= o.max + e; v += o.g) d.line(o.x, Y(v), o.x + o.w, Y(v), { color: FAINT, w: 0.15 });
    for (let v = 0; v <= o.max + e; v += o.l) { d.line(o.x - 0.8, Y(v), o.x, Y(v), { w: 0.3 }); d.text(n(v), o.x - 1.3, Y(v), { size: 5.5, align: 'right' }); }
    o.cats.forEach((c, i) => {
      const cx = o.x + slot * (i + 0.5), v = o.vals ? o.vals[i] : null;
      if (v != null) d.poly([[cx - bw / 2, Y(0)], [cx + bw / 2, Y(0)], [cx + bw / 2, Y(v)], [cx - bw / 2, Y(v)]], { fill: BAR, w: 0.3 });
      d.text(c, cx, o.y + o.h + 2.4, { size: o.fs || 5.5 });
    });
    d.line(o.x, o.y + o.h, o.x + o.w, o.y + o.h, { w: 0.4 }); d.line(o.x, o.y, o.x, o.y + o.h, { w: 0.4 });
    if (o.touch) for (let i = 1; i <= k; i++) d.line(o.x + slot * i, o.y + o.h, o.x + slot * i, o.y + o.h + 0.8, { w: 0.3 });
    if (o.xl) d.text(o.xl, o.x + o.w / 2, o.y + o.h + 6, { size: 5.5 });
    d.text(o.yl || 'Frequency', 0.5, o.y - 2.6, { size: 5.5, align: 'left' });
  }
  const barDiagram = (o) => ({ w: 62, h: 38, draw: (d) => bars(d, Object.assign({ x: 9, y: 4.5, w: 51, h: 25 }, o)) });
  const BARCTX = [
    { intro: 'Some pupils chose their favourite fruit', what: 'favourite fruit', cats: ['Apple', 'Banana', 'Grapes', 'Orange', 'Pear'], xl: 'Fruit' },
    { intro: 'Some pupils chose their favourite sport', what: 'favourite sport', cats: ['Football', 'Netball', 'Tennis', 'Hockey', 'Cricket'], xl: 'Sport' },
    { intro: 'Some pupils chose their favourite pet', what: 'favourite pet', cats: ['Dog', 'Cat', 'Fish', 'Rabbit', 'Hamster'], xl: 'Pet' },
    { intro: 'Some pupils chose their favourite colour', what: 'favourite colour', cats: ['Red', 'Blue', 'Green', 'Yellow', 'Purple'], xl: 'Colour' },
  ];
  // k distinct values that are multiples of step, between lo and hi steps
  const distinct = (r, k, lo, hi, step) => r.shuffle([...Array(hi - lo + 1).keys()].map((i) => (lo + i) * step)).slice(0, k);

  topic('5.03.04', {
    title: 'Bar charts',
    notes: [
      'A bar chart shows the **frequency** (how many) for each category.',
      'Read the height of a bar from the scale on the **vertical axis**.',
      'One gridline is worth: gap between two labels ÷ number of gaps.',
      'A good bar chart has a **title**, **labelled axes**, an even scale from 0 and equal bars with **gaps**.',
    ],
    example: { q: '40 pupils chose a fruit: apple 12, banana 8, grapes 15, orange 5. Draw a bar chart. How many more chose grapes than orange?', diagram: { h: 24, draw: (d) => { bars(d, { x: 9, y: 4.5, w: 46, h: 13, max: 16, g: 2, l: 4, cats: ['Apple', 'Banana', 'Grapes', 'Orange'], vals: [12, 8, 15, 5], xl: 'Fruit', yl: 'Number of pupils' }); d.text('Favourite fruit', 38, 1.9, { size: 6, bold: true }); } }, steps: ['Biggest value is 15, so go up in 2s from 0 to 16', 'Draw four equal bars with gaps, label the axes and add a title', 'Grapes 15 − orange 5 = 10'], a: '10 more pupils' },
    tips: ['Work out what one gridline is worth before you read a bar. It is not always 1.', 'A bar that stops halfway between 14 and 16 shows 15.'],
    support: (r) => {
      const C = r.pick(BARCTX), cats = r.shuffle(C.cats).slice(0, 4), vals = distinct(r, 4, 2, 12, 1);
      const hi = vals.indexOf(Math.max(...vals)), lo = vals.indexOf(Math.min(...vals));
      return { q: C.intro + ':\n' + cats.map((c, i) => c + ' ' + vals[i]).join(',   '), diagram: barDiagram({ max: 12, g: 1, l: 2, cats, vals: null, xl: C.xl, yl: 'Number of pupils' }), calc: false, parts: [
        { q: 'Draw the bars on the bar chart.', a: cats.map((c, i) => c + ' ' + vals[i]).join(', '), w: ['Each gridline is worth 1'] },
        { q: 'Which was the most popular? How many more chose it than ' + cats[lo] + '?', a: cats[hi] + ', ' + (vals[hi] - vals[lo]) + ' more', w: [vals[hi] + ' − ' + vals[lo] + ' = ' + (vals[hi] - vals[lo])] },
      ] };
    },
    core: (r) => {
      const S = r.pick([{ max: 20, g: 1, l: 5 }, { max: 30, g: 2, l: 10 }, { max: 40, g: 2, l: 10 }, { max: 50, g: 5, l: 10 }]);
      const C = r.pick(BARCTX), cats = r.shuffle(C.cats).slice(0, 4);
      const top = S.max / S.g;
      let vals;
      do { vals = distinct(r, 4, 1, top - 1, S.g); } while (vals[1] + vals[2] >= vals[0]);
      const [A, B, Cc] = [0, 1, 2], diff = vals[A] - vals[B] - vals[Cc];
      return { q: 'The bar chart shows the ' + C.what + ' of some pupils.', diagram: barDiagram({ max: S.max, g: S.g, l: S.l, cats, vals, xl: C.xl, yl: 'Number of pupils' }), calc: false, parts: [
        { q: 'What is one gridline worth? How many pupils were asked?', a: 'One gridline = ' + S.g + ';  ' + sum(vals) + ' pupils', w: [S.l + ' ÷ ' + S.l / S.g + ' gaps = ' + S.g, vals.join(' + ') + ' = ' + sum(vals)] },
        { q: 'How many more chose ' + cats[A] + ' than ' + cats[B] + ' and ' + cats[Cc] + ' together?', a: n(diff), w: [vals[B] + ' + ' + vals[Cc] + ' = ' + (vals[B] + vals[Cc]), vals[A] + ' − ' + (vals[B] + vals[Cc]) + ' = ' + diff] },
      ] };
    },
    extend: (r) => {
      const C = r.pick(BARCTX), cats = r.shuffle(C.cats).slice(0, 5), nm = r.name(), truth = r.chance(0.5);
      let vals;
      do {
        const B = r.int(3, 7), A = truth ? 2 * B : 2 * B + r.pick([-1, 1, 3]);
        vals = [A, B].concat([...Array(3)].map(() => r.int(3, 19)));
      } while (new Set(vals).size < 5 || Math.max(...vals) > 19);
      const miss = r.int(2, 4), T = sum(vals), shown = vals.map((v, i) => (i === miss ? null : v));
      const others = vals.filter((v, i) => i !== miss);
      return { q: C.intro.replace('Some', T) + '. The bar for ' + cats[miss] + ' is missing.', diagram: barDiagram({ max: 20, g: 2, l: 2, cats, vals: shown, xl: C.xl, yl: 'Number of pupils' }), calc: false, parts: [
        { q: 'How many chose ' + cats[miss] + '?', a: n(vals[miss]), w: ['One gridline is worth 2', others.join(' + ') + ' = ' + sum(others), T + ' − ' + sum(others) + ' = ' + vals[miss]] },
        { q: nm + ' says, “Twice as many chose ' + cats[0] + ' as ' + cats[1] + '.” Is ' + nm + ' right? Explain.', a: truth ? 'Yes: ' + vals[0] + ' is 2 × ' + vals[1] : 'No: 2 × ' + vals[1] + ' = ' + 2 * vals[1] + ' but ' + vals[0] + ' chose ' + cats[0], w: [cats[0] + ' = ' + vals[0] + ',  ' + cats[1] + ' = ' + vals[1]] },
      ] };
    },
  });

  /* ---------- grouped data ---------- */
  const groupsOf = (start, width, k) => [...Array(k).keys()].map((i) => [start + i * width, start + (i + 1) * width - 1]);
  const gname = (g, u = '') => g[0] + '–' + g[1] + u;
  // frequencies with one clear biggest
  function freqs(r, k, lo, hi) { let f; do { f = [...Array(k)].map(() => r.int(lo, hi)); } while (f.filter((v) => v === Math.max(...f)).length > 1); return f; }

  topic('5.03.05', {
    title: 'Grouping data',
    notes: [
      'When there are lots of different values, sort them into equal groups called **class intervals**, e.g. 1–10, 11–20.',
      'The groups must **not overlap**, so every value fits in just one group.',
      '**Tally** each value into its group, then count the frequency.',
      'The **modal class** is the group with the highest frequency.',
      'In a grouped frequency graph the bars **touch**.',
    ],
    example: { q: '12 test scores: 34, 12, 27, 8, 39, 22, 25, 31, 17, 29, 36, 20. Group them into 1–10, 11–20, 21–30, 31–40.', steps: ['Tally each score, crossing it off as you go', '1–10: 1,  11–20: 3 (12, 17, 20)', '21–30: 4,  31–40: 4', 'Check: 1 + 3 + 4 + 4 = 12'], a: '1, 3, 4, 4' },
    tips: ['A score of 20 goes in 11–20, not 21–30. Check the values on the edges.', 'Add up your frequencies. The total must match how many values there were.'],
    support: (r) => {
      const G = groupsOf(1, 10, 4), f = freqs(r, 4, 1, 5), vals = [];
      G.forEach((g, i) => { for (let k = 0; k < f[i]; k++) vals.push(k === 0 && r.chance(0.5) ? g[1] : r.int(g[0], g[1])); });
      const sh = r.shuffle(vals), m = f.indexOf(Math.max(...f));
      return { q: 'Here are the scores of ' + vals.length + ' pupils in a test out of 40:\n' + sh.join(', '), diagram: barDiagram({ max: 6, g: 1, l: 1, cats: G.map((g) => gname(g)), vals: null, touch: true, xl: 'Score', yl: 'Frequency' }), calc: false, parts: [
        { q: 'Find the frequency of each group.', a: G.map((g, i) => gname(g) + ': ' + f[i]).join(',  '), w: G.map((g) => gname(g) + ': ' + sh.filter((v) => v >= g[0] && v <= g[1]).join(', ')) },
        { q: 'Draw the frequency graph. Name the modal class.', a: 'Four bars that touch, with heights ' + f.join(', ') + ' (in order).  Modal class: ' + gname(G[m]), w: ['Each bar is as wide as its group, so there are no gaps', 'The modal class is the tallest bar: frequency ' + f[m]] },
      ] };
    },
    core: (r) => {
      const st = r.pick([120, 130]), G = groupsOf(st, 10, 4), f = freqs(r, 4, 1, 11), m = f.indexOf(Math.max(...f)), cut = 2;
      const tall = f.slice(cut).reduce((a, b) => a + b, 0);
      if (r.chance(0.5)) {
        return { q: 'Heights of some pupils in cm:\n' + G.map((g, i) => gname(g) + ': ' + f[i]).join(',  '), diagram: barDiagram({ max: 12, g: 1, l: 2, cats: G.map((g) => gname(g)), vals: null, touch: true, xl: 'Height (cm)', yl: 'Frequency', fs: 5 }), calc: false, parts: [
          { q: 'Draw a frequency graph on the axes.', a: 'Four bars that touch, with heights ' + f.join(', ') + ' (in order)', w: ['Each gridline is worth 1', 'Each bar is as wide as its group, so there are no gaps'] },
          { q: 'Which is the modal class? How many pupils are ' + G[cut][0] + ' cm or taller?', a: gname(G[m], ' cm') + ';  ' + tall + ' pupils', w: ['Modal class: the highest frequency, ' + f[m], gname(G[cut]) + ' and ' + gname(G[cut + 1]) + ': ' + f[cut] + ' + ' + f[cut + 1] + ' = ' + tall] },
        ] };
      }
      return { q: 'The graph shows the heights of some pupils in cm.', diagram: barDiagram({ max: 12, g: 1, l: 2, cats: G.map((g) => gname(g)), vals: f, touch: true, xl: 'Height (cm)', yl: 'Frequency', fs: 5 }), calc: false, parts: [
        { q: 'How many pupils are there altogether?', a: n(sum(f)), w: [f.join(' + ') + ' = ' + sum(f)] },
        { q: 'Which is the modal class?', a: gname(G[m], ' cm'), w: ['The tallest bar'] },
        { q: 'How many pupils are ' + G[cut][0] + ' cm or taller?', a: n(tall), w: [gname(G[cut]) + ' and ' + gname(G[cut + 1]) + ': ' + f[cut] + ' + ' + f[cut + 1] + ' = ' + tall] },
      ] };
    },
    extend: (r) => {
      const G = groupsOf(0, 10, 4), f = freqs(r, 4, 2, 11), miss = r.int(1, 3), T = sum(f), nm = r.name();
      const over = f[2] + f[3], half = T / 2, yes = over > half;
      return { q: T + ' pupils did a quiz. The bar for ' + gname(G[miss]) + ' is missing.', diagram: barDiagram({ max: 12, g: 1, l: 2, cats: G.map((g) => gname(g)), vals: f.map((v, i) => (i === miss ? null : v)), touch: true, xl: 'Score', yl: 'Frequency' }), calc: false, parts: [
        { q: 'How many pupils scored ' + gname(G[miss]) + '? Draw the missing bar.', a: n(f[miss]) + '. The bar goes up to ' + f[miss] + ', with no gaps beside it', w: [T + ' − ' + f.filter((v, i) => i !== miss).join(' − ') + ' = ' + f[miss]] },
        { q: nm + ' says more than half the pupils scored 20 or more. Is ' + nm + ' right? Explain.', a: (yes ? 'Yes: ' : 'No: ') + over + (yes ? ' is more than ' : ' is not more than ') + n(half), w: ['20 or more: ' + f[2] + ' + ' + f[3] + ' = ' + over, 'Half of ' + T + ' is ' + n(half)] },
      ] };
    },
  });
})();
