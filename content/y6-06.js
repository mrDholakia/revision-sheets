/* Year 6 · Unit 6.06 Venn Diagrams */
(function () {
  const { topic, fmt: F } = RS;
  const range = (a, z) => { const o = []; for (let x = a; x <= z; x++) o.push(x); return o; };
  const list = (a) => (a.length ? a.join(', ') : 'none');

  /* ---------- sorting rules for whole numbers ---------- */
  const isPrime = (v) => { if (v < 2) return false; for (let p = 2; p * p <= v; p++) if (v % p === 0) return false; return true; };
  const RULES = [
    { name: 'even numbers', yes: 'Even', no: 'Not even', f: (v) => v % 2 === 0 },
    { name: 'odd numbers', yes: 'Odd', no: 'Not odd', f: (v) => v % 2 === 1 },
    { name: 'multiples of 3', yes: 'Multiple of 3', no: 'Not multiple of 3', f: (v) => v % 3 === 0 },
    { name: 'multiples of 4', yes: 'Multiple of 4', no: 'Not multiple of 4', f: (v) => v % 4 === 0 },
    { name: 'multiples of 5', yes: 'Multiple of 5', no: 'Not multiple of 5', f: (v) => v % 5 === 0 },
    { name: 'factors of 24', yes: 'Factor of 24', no: 'Not factor of 24', f: (v) => 24 % v === 0 },
    { name: 'factors of 36', yes: 'Factor of 36', no: 'Not factor of 36', f: (v) => 36 % v === 0 },
    { name: 'square numbers', yes: 'Square', no: 'Not square', f: (v) => Number.isInteger(Math.sqrt(v)) },
    { name: 'prime numbers', yes: 'Prime', no: 'Not prime', f: isPrime },
    { name: 'numbers greater than 20', yes: 'More than 20', no: 'Not more than 20', f: (v) => v > 20 },
  ];
  /* two rules and numbers 1–40 sorted into the four regions, each region 1–3 numbers (total k) */
  function numberSort(r, k, rules = RULES) {
    for (;;) {
      const [A, B] = r.shuffle(rules).slice(0, 2), pool = range(1, 40);
      const reg = { a: pool.filter((v) => A.f(v) && !B.f(v)), ab: pool.filter((v) => A.f(v) && B.f(v)), b: pool.filter((v) => !A.f(v) && B.f(v)), ne: pool.filter((v) => !A.f(v) && !B.f(v)) };
      if (Object.values(reg).some((g) => g.length < 2)) continue;
      const counts = [1, 1, 1, 1]; let left = k - 4;
      while (left > 0) { const i = r.int(0, 3); if (counts[i] < 3) { counts[i]++; left--; } }
      const keys = ['a', 'ab', 'b', 'ne'], pick = {};
      let ok = true;
      keys.forEach((key, i) => { if (reg[key].length < counts[i]) ok = false; pick[key] = r.shuffle(reg[key]).slice(0, counts[i]).sort((x, y) => x - y); });
      if (!ok) continue;
      return { A, B, reg, pick, all: r.shuffle([].concat(pick.a, pick.ab, pick.b, pick.ne)) };
    }
  }
  const sortAnswer = (S, la = 'A', lb = 'B') => la + ' only: ' + list(S.a) + ';  both: ' + list(S.ab) + ';  ' + lb + ' only: ' + list(S.b) + ';  neither: ' + list(S.ne);

  /* ---------- Venn diagram: rectangle, two circles A and B, items in each region ---------- */
  function venn(d, S, o = {}) {
    const k = o.k || 1, K = (v) => v * k, W = 60, cy = 21.5, rr = 14, x1 = 23, x2 = 37, sz = o.size || 8;
    d.poly([[K(0.5), K(4)], [K(W - 0.5), K(4)], [K(W - 0.5), K(39)], [K(0.5), K(39)]], { w: 0.3 });
    d.circle(K(x1), K(cy), K(rr), { w: 0.4 }); d.circle(K(x2), K(cy), K(rr), { w: 0.4 });
    d.text(o.la || 'A', K(x1 - 12), K(7.5), { size: 8, bold: true }); d.text(o.lb || 'B', K(x2 + 12), K(7.5), { size: 8, bold: true });
    if (!S) return;
    const col = (items, x) => items.forEach((p, i) => d.text(String(p), K(x), K(cy) + (i - (items.length - 1) / 2) * 4.2 * Math.min(1, k + 0.1), { size: sz }));
    col(S.a || [], 16); col(S.ab || [], 30); col(S.b || [], 44);
    const ne = S.ne || [], spots = [[4.5, 35.5], [55.5, 35.5], [4.5, 30.5], [55.5, 30.5], [30, 37]];
    ne.forEach((p, i) => d.text(String(p), K(spots[i][0]), K(spots[i][1]), { size: sz }));
  }
  const vennDiagram = (S, o) => ({ w: 60, h: 40, draw: (d) => venn(d, S, o) });

  topic('6.06.01', {
    title: 'Sorting with Venn diagrams',
    notes: [
      'Each circle shows one **set**: things that follow one rule.',
      'Things that fit **both** rules go in the **intersection**, where the circles overlap. Write them once.',
      'Things that fit **neither** rule go inside the rectangle but **outside** the circles.',
    ],
    example: {
      q: 'Sort 2, 3, 5, 6, 9, 10, 12, 15 into a Venn diagram.  A = even numbers,  B = multiples of 3.',
      diagram: { h: 32, draw: (d) => venn(d, { a: [2, 10], ab: [6, 12], b: [3, 9, 15], ne: [5] }, { k: 0.8, size: 7 }) },
      steps: ['6 and 12 fit both rules: intersection', '2, 10: A only.  3, 9, 15: B only.  5: outside'],
      a: 'See the diagram',
    },
    tips: ['If a number fits both rules, it goes in the overlap, **not** in both circles separately.', 'Do not leave out the numbers that fit neither rule.'],
    support: (r) => {
      const S = numberSort(r, 8, RULES.slice(0, 5));
      return { q: 'A = ' + S.A.name + ',  B = ' + S.B.name + '.\nNumbers:  ' + S.all.join(',  '), diagram: vennDiagram(null), calc: false, parts: [
        { q: 'Write each number in the correct region of the Venn diagram.', a: sortAnswer(S.pick), w: ['Test each number: is it in A? Is it in B?'] },
        { q: 'Which numbers go in the intersection?', a: list(S.pick.ab), w: ['These are ' + S.A.name + ' and ' + S.B.name] },
      ] };
    },
    core: (r) => {
      let S, spare; do { S = numberSort(r, 10); spare = S.reg.ab.filter((v) => !S.pick.ab.includes(v)); } while (!spare.length);
      return { q: 'A = ' + S.A.name + ',  B = ' + S.B.name + '.\nNumbers:  ' + S.all.join(',  '), diagram: vennDiagram(null), calc: false, parts: [
        { q: 'Write each number in the correct region.', a: sortAnswer(S.pick), w: ['Both rules: ' + list(S.pick.ab) + '.  Neither rule: ' + list(S.pick.ne)] },
        { q: 'Give one more number up to 40 for the intersection.', a: 'Any of: ' + spare.join(', '), w: ['It must be one of the ' + S.A.name + ' and one of the ' + S.B.name] },
      ] };
    },
    extend: (r) => {
      const S = numberSort(r, 9), keys = ['a', 'ab', 'b', 'ne'], names = { a: 'in A only', ab: 'in the intersection', b: 'in B only', ne: 'outside the circles' };
      const from = r.pick(keys), v = r.pick(S.pick[from]); let to; do { to = r.pick(keys); } while (to === from);
      const shown = {}; keys.forEach((k) => (shown[k] = S.pick[k].filter((x) => x !== v))); shown[to] = shown[to].concat([v]);
      const spare = S.reg.ne.filter((x) => !S.pick.ne.includes(x)).slice(0, 6);
      const why = (k) => (k === 'a' || k === 'ab' ? 'is' : 'is not') + ' one of the ' + S.A.name + ' and ' + (k === 'b' || k === 'ab' ? 'is' : 'is not') + ' one of the ' + S.B.name;
      return { q: 'A = ' + S.A.name + ',  B = ' + S.B.name + '.\n' + r.name() + ' has sorted some numbers, but made one mistake.', diagram: vennDiagram(shown), calc: false, parts: [
        { q: 'Which number is in the wrong place? Where should it go?', a: v + ' should be ' + names[from] + ': it ' + why(from), w: ['Check every number against both rules'] },
        { q: 'Give a new number up to 40 that fits neither rule.', a: 'Any of: ' + spare.join(', ') + ' ...', w: ['It is not one of the ' + S.A.name + ' and not one of the ' + S.B.name] },
      ] };
    },
  });

  const CTX = [
    ['play football', 'play tennis', 'pupils', 'do not play tennis'], ['have a cat', 'have a dog', 'pupils', 'do not have a dog'], ['like apples', 'like bananas', 'children', 'do not like bananas'],
    ['can swim', 'can ride a bike', 'children', 'cannot ride a bike'], ['play the piano', 'sing in the choir', 'pupils', 'do not sing in the choir'],
  ];
  const venCounts = (r) => ({ a: r.int(3, 12), ab: r.int(2, 9), b: r.int(3, 12), ne: r.int(1, 8) });

  topic('6.06.02', {
    title: 'Interpreting Venn diagrams',
    notes: [
      'A number in a region tells you **how many** items are there.',
      'Number in set A = **A only + both**.',
      'Total = A only + both + B only + neither.',
      'At least one set = A + B − both. Use totals and subtract to find a missing region.',
    ],
    example: {
      q: 'In a class of 30, 18 have a cat, 14 have a dog and 5 have neither. How many have both?',
      steps: ['30 − 5 = 25 have at least one pet', '18 + 14 = 32, which counts "both" twice', '32 − 25 = 7'],
      a: '7 pupils have both',
    },
    tips: ['Adding A and B counts the intersection **twice**: subtract it once to find how many are in at least one set.', 'Do not forget the items outside the circles: they still count in the total.'],
    support: (r) => {
      const [p, q, who] = r.pick(CTX), C = venCounts(r);
      return { q: 'A: ' + p + '.  B: ' + q + '.', diagram: vennDiagram({ a: [C.a], ab: [C.ab], b: [C.b], ne: [C.ne] }, { size: 9 }), calc: false, parts: [
        { q: 'How many are in both sets?', a: String(C.ab), w: ['The intersection'] },
        { q: 'How many ' + p + '?', a: String(C.a + C.ab), w: ['A only + both: ' + C.a + ' + ' + C.ab + ' = ' + (C.a + C.ab)] },
        { q: 'How many ' + who + ' altogether?', a: String(C.a + C.ab + C.b + C.ne), w: [C.a + ' + ' + C.ab + ' + ' + C.b + ' + ' + C.ne + ' = ' + (C.a + C.ab + C.b + C.ne)] },
      ] };
    },
    core: (r) => {
      const [p, q, who] = r.pick(CTX), C = venCounts(r), T = C.a + C.ab + C.b + C.ne, hide = r.pick(['a', 'ab', 'b', 'ne']);
      const show = {}; for (const k of ['a', 'ab', 'b', 'ne']) show[k] = [k === hide ? '?' : C[k]];
      const others = ['a', 'ab', 'b', 'ne'].filter((k) => k !== hide).map((k) => C[k]);
      return { q: T + ' ' + who + '.  A: ' + p + '.  B: ' + q + '.', diagram: vennDiagram(show, { size: 9 }), calc: false, parts: [
        { q: 'Find the missing number.', a: String(C[hide]), w: [T + ' − ' + others.join(' − ') + ' = ' + C[hide]] },
        { q: 'How many ' + q + '?', a: String(C.b + C.ab), w: ['B only + both: ' + C.b + ' + ' + C.ab + ' = ' + (C.b + C.ab)] },
        { q: 'How many are in exactly one set?', a: String(C.a + C.b), w: ['A only + B only: ' + C.a + ' + ' + C.b + ' = ' + (C.a + C.b)] },
      ] };
    },
    extend: (r) => {
      const [p, q, who, notq] = r.pick(CTX);
      let C, T; do { C = venCounts(r); T = C.a + C.ab + C.b + C.ne; } while (T % 2 && T % 3 && T % 5);
      const nA = C.a + C.ab, nB = C.b + C.ab, one = T - C.ne;
      return { q: 'There are ' + T + ' ' + who + '. ' + nA + ' ' + p + ', ' + nB + ' ' + q + ' and ' + C.ne + (C.ne === 1 ? ' is' : ' are') + ' in neither group.', calc: false, parts: [
        { q: 'How many ' + who + ' ' + p + ' and ' + q + '?', a: String(C.ab), w: [T + ' − ' + C.ne + ' = ' + one + ' do at least one', nA + ' + ' + nB + ' = ' + (nA + nB), (nA + nB) + ' − ' + one + ' = ' + C.ab] },
        { q: 'Draw a Venn diagram and write the number in each region.', a: 'A only ' + C.a + ',  both ' + C.ab + ',  B only ' + C.b + ',  neither ' + C.ne, w: ['A only: ' + nA + ' − ' + C.ab + ' = ' + C.a, 'B only: ' + nB + ' − ' + C.ab + ' = ' + C.b] },
        { q: 'What fraction of the ' + who + ' ' + p + ' but ' + notq + '?', a: F.frac(C.a, T), w: ['A only = ' + C.a, '{' + C.a + '|' + T + '}' + (F.gcd(C.a, T) > 1 ? ' = ' + F.frac(C.a, T) : '')] },
      ] };
    },
  });

  /* ---------- two-way tables ---------- */
  // full table: rows of numbers with row totals, then a totals row
  function fullTable(vals) {
    const rows = vals.map((row) => row.concat([row.reduce((a, v) => a + v, 0)]));
    const tot = rows[0].map((_, j) => rows.reduce((a, row) => a + row[j], 0));
    return rows.concat([tot]);
  }
  // can the blanks be filled one at a time? returns the working lines in order, or null
  function solve(T, blank, rn, cn) {
    const known = T.map((row, i) => row.map((_, j) => !blank.some(([a, b]) => a === i && b === j)));
    const R = T.length - 1, C = T[0].length - 1, w = [];
    const name = (i, j) => (i === R && j === C ? 'Grand total' : (i === R ? 'Total' : rn[i]) + ' ' + (j === C ? 'total' : cn[j].toLowerCase()));
    let progress = true;
    while (progress) {
      progress = false;
      for (let i = 0; i <= R; i++) {
        const unk = range(0, C).filter((j) => !known[i][j]);
        if (unk.length === 1) { const j = unk[0]; known[i][j] = true; progress = true; w.push(name(i, j) + ': ' + (j === C ? range(0, C - 1).map((k) => T[i][k]).join(' + ') : T[i][C] + ' − ' + range(0, C - 1).filter((k) => k !== j).map((k) => T[i][k]).join(' − ')) + ' = ' + T[i][j]); }
      }
      for (let j = 0; j <= C; j++) {
        const unk = range(0, R).filter((i) => !known[i][j]);
        if (unk.length === 1) { const i = unk[0]; known[i][j] = true; progress = true; w.push(name(i, j) + ': ' + (i === R ? range(0, R - 1).map((k) => T[k][j]).join(' + ') : T[R][j] + ' − ' + range(0, R - 1).filter((k) => k !== i).map((k) => T[k][j]).join(' − ')) + ' = ' + T[i][j]); }
      }
    }
    return known.every((row) => row.every(Boolean)) ? w : null;
  }
  function blanksFor(r, T, k, rn, cn) {
    const cells = []; T.forEach((row, i) => row.forEach((_, j) => cells.push([i, j])));
    for (;;) { const bl = r.shuffle(cells).slice(0, k), w = solve(T, bl, rn, cn); if (w) return { bl, w }; }
  }
  const tableDiagram = (T, bl, rn, cn, cw = 13) => {
    const rows = [[''].concat(cn, ['Total'])].concat(T.map((row, i) => [i === T.length - 1 ? 'Total' : rn[i]].concat(row.map((v, j) => (bl.some(([a, b]) => a === i && b === j) ? '' : String(v))))));
    const widths = [13].concat(Array(cn.length + 1).fill(cw)), rh = 5.5, W = widths.reduce((a, v) => a + v, 0), H = rh * rows.length;
    return { w: W + 1, h: H + 1, draw: (d) => {
      for (let i = 0; i <= rows.length; i++) d.line(0.5, 0.5 + i * rh, 0.5 + W, 0.5 + i * rh, { w: 0.25 });
      let x = 0.5; d.line(x, 0.5, x, 0.5 + H, { w: 0.25 }); widths.forEach((c) => { x += c; d.line(x, 0.5, x, 0.5 + H, { w: 0.25 }); });
      rows.forEach((row, i) => { let cx = 0.5; row.forEach((c, j) => { d.text(c, cx + widths[j] / 2, 0.5 + i * rh + rh / 2, { size: 7, bold: i === 0 || j === 0 }); cx += widths[j]; }); });
    } };
  };
  const rowsText = (T, rn) => T.map((row, i) => (i === T.length - 1 ? 'Total' : rn[i]) + ': ' + row.join(', ')).join(';  ');

  topic('6.06.03', {
    title: 'Two-way tables',
    notes: [
      'A two-way table sorts data in two ways: one feature **down the side**, one **across the top**.',
      'Each row adds up to its row total. Each column adds up to its column total.',
      'The row totals and the column totals both add up to the same **grand total**.',
      'Missing number = total − the numbers you know.',
    ],
    example: {
      q: '31 pupils chose an apple or a banana. Complete the table.',
      diagram: tableDiagram([[7, 9, 16], [10, 5, 15], [17, 14, 31]], [[0, 1], [1, 0], [1, 2], [2, 1]], ['Boys', 'Girls'], ['Apple', 'Banana'], 13),
      steps: ['Boys, banana: 16 − 7 = 9', 'Girls, apple: 17 − 7 = 10', 'Girls: 10 + 5 = 15.  Banana: 9 + 5 = 14', 'Check: 16 + 15 = 31 = 17 + 14 ✓'],
      a: '9, 10, 15 and 14',
    },
    tips: ['Find a row or column with **only one** gap and fill that first.', 'Check: the row totals and the column totals must both add up to the same grand total.'],
    support: (r) => {
      const rn = ['Boys', 'Girls'], cn = ['Packed', 'Dinner'], T = fullTable([[r.int(4, 15), r.int(4, 15)], [r.int(4, 15), r.int(4, 15)]]);
      const { bl, w } = blanksFor(r, T, 3, rn, cn);
      // part (b) asks for a number that was missing, so pupils must use the completed table
      const inner = bl.filter(([a, b]) => a < 2 && b < 2), [i, j] = inner.length ? r.pick(inner) : r.pick(bl);
      const meal = (k) => (k ? 'school dinner' : 'packed lunch');
      const askB = i < 2 && j < 2 ? 'How many ' + rn[i].toLowerCase() + ' have a ' + meal(j) + '?'
        : i === 2 && j < 2 ? 'How many pupils have a ' + meal(j) + ' altogether?'
        : i < 2 ? 'How many ' + rn[i].toLowerCase() + ' are there altogether?' : 'How many pupils are there altogether?';
      return { q: 'The table shows whether pupils have a packed lunch or a school dinner.', diagram: tableDiagram(T, bl, rn, cn), calc: false, parts: [
        { q: 'Complete the table.', a: rowsText(T, rn), w },
        { q: askB, a: String(T[i][j]), w: ['Row ' + (i < 2 ? rn[i] : 'Total') + ', column ' + (j < 2 ? cn[j] : 'Total') + ' of the completed table'] },
      ] };
    },
    core: (r) => {
      const rn = ['Boys', 'Girls'], cn = ['Walk', 'Car', 'Bus'], T = fullTable([[r.int(3, 14), r.int(3, 14), r.int(3, 14)], [r.int(3, 14), r.int(3, 14), r.int(3, 14)]]);
      const { bl, w } = blanksFor(r, T, 5, rn, cn), vb = ['walk', 'come by car', 'come by bus'];
      let [j, k] = r.shuffle([0, 1, 2]); if (T[2][j] < T[2][k]) [j, k] = [k, j];
      return { q: 'The table shows how pupils travel to school.', diagram: tableDiagram(T, bl, rn, cn, 11), calc: false, parts: [
        { q: 'Complete the table.', a: rowsText(T, rn), w },
        T[2][j] === T[2][k]
          ? { q: 'How many pupils ' + vb[j] + ' altogether?', a: String(T[2][j]), w: [T[0][j] + ' + ' + T[1][j] + ' = ' + T[2][j]] }
          : { q: 'How many more pupils ' + vb[j] + ' than ' + vb[k] + '?', a: String(T[2][j] - T[2][k]), w: ['Column totals: ' + T[2][j] + ' and ' + T[2][k], T[2][j] + ' − ' + T[2][k] + ' = ' + (T[2][j] - T[2][k])] },
      ] };
    },
    extend: (r) => {
      const T = fullTable([[r.int(4, 14), r.int(4, 14), r.int(4, 14)], [r.int(4, 14), r.int(4, 14), r.int(4, 14)]]), nm = r.name();
      return { q: nm + ' asked ' + T[2][3] + ' pupils how they travel to school. ' + T[0][3] + ' are boys. ' + T[0][0] + ' boys walk and ' + T[0][1] + ' boys come by car. ' + T[1][2] + ' girls come by bus. ' + T[2][0] + ' pupils walk altogether.', calc: false, parts: [
        { q: 'Draw a two-way table (Walk, Car, Bus, Total for boys and girls) and complete it.', a: 'Boys: ' + T[0].join(', ') + ';  Girls: ' + T[1].join(', ') + ';  Total: ' + T[2].join(', '), w: ['Girls total: ' + T[2][3] + ' − ' + T[0][3] + ' = ' + T[1][3], 'Boys bus: ' + T[0][3] + ' − ' + T[0][0] + ' − ' + T[0][1] + ' = ' + T[0][2], 'Girls walk: ' + T[2][0] + ' − ' + T[0][0] + ' = ' + T[1][0], 'Girls car: ' + T[1][3] + ' − ' + T[1][0] + ' − ' + T[1][2] + ' = ' + T[1][1]] },
        { q: 'How many pupils come by car altogether?', a: String(T[2][1]), w: [T[0][1] + ' + ' + T[1][1] + ' = ' + T[2][1]] },
      ] };
    },
  });

  /* ---------- Carroll diagrams ---------- */
  function carroll(d, A, B, cells, o = {}) {
    const hw = 25, cw = 25, hh = 6, ch = o.ch || 11, W = hw + 2 * cw, H = hh + 2 * ch, sz = o.size || 7, hs = 6.8;
    d.poly([[0.5, 0.5], [W + 0.5, 0.5], [W + 0.5, H + 0.5], [0.5, H + 0.5]], { w: 0.3 });
    d.line(0.5 + hw, 0.5, 0.5 + hw, H + 0.5, { w: 0.3 }); d.line(0.5 + hw + cw, 0.5, 0.5 + hw + cw, H + 0.5, { w: 0.3 });
    d.line(0.5, 0.5 + hh, W + 0.5, 0.5 + hh, { w: 0.3 }); d.line(0.5, 0.5 + hh + ch, W + 0.5, 0.5 + hh + ch, { w: 0.3 });
    d.text(A.yes, 0.5 + hw + cw / 2, 0.5 + hh / 2, { size: hs, bold: true }); d.text(A.no, 0.5 + hw + 1.5 * cw, 0.5 + hh / 2, { size: hs, bold: true });
    d.text(B.yes, 0.5 + hw / 2, 0.5 + hh + ch / 2, { size: hs, bold: true }); d.text(B.no, 0.5 + hw / 2, 0.5 + hh + 1.5 * ch, { size: hs, bold: true });
    if (!cells) return;
    // cells: [[yes/yes, no/yes], [yes/no, no/no]] (row = B, column = A)
    cells.forEach((row, i) => row.forEach((items, j) => {
      const x = 0.5 + hw + j * cw + cw / 2, y = 0.5 + hh + i * ch + ch / 2, s = items.map(String);
      if (s.length <= 3) d.text(s.join(', '), x, y, { size: sz });
      else { d.text(s.slice(0, 2).join(', '), x, y - 2, { size: sz }); d.text(s.slice(2).join(', '), x, y + 2, { size: sz }); }
    }));
  }
  const carrollDiagram = (A, B, cells, o = {}) => ({ w: 76, h: 7 + 2 * (o.ch || 11), draw: (d) => carroll(d, A, B, cells, o) });
  const carrollAnswer = (S) => S.A.yes + ' & ' + S.B.yes.toLowerCase() + ': ' + list(S.pick.ab) + ';  ' + S.A.no + ' & ' + S.B.yes.toLowerCase() + ': ' + list(S.pick.b) + ';  ' + S.A.yes + ' & ' + S.B.no.toLowerCase() + ': ' + list(S.pick.a) + ';  ' + S.A.no + ' & ' + S.B.no.toLowerCase() + ': ' + list(S.pick.ne);
  const CROLL = [
    [{ yes: 'Glasses', no: 'No glasses' }, { yes: 'Has a pet', no: 'No pet' }, 'wear glasses', 'have a pet'],
    [{ yes: 'Walks', no: 'Does not walk' }, { yes: 'Has a sibling', no: 'No sibling' }, 'walk to school', 'have a brother or sister'],
    [{ yes: 'Plays chess', no: 'No chess' }, { yes: 'Plays music', no: 'No music' }, 'play chess', 'play music'],
  ];

  topic('6.06.04', {
    title: 'Carroll diagrams',
    notes: [
      'A Carroll diagram sorts items by **two rules**. Each rule is split into **yes** and **not**.',
      'Every item goes in **exactly one** box.',
      'The box that fits both rules is like the **intersection** of a Venn diagram.',
      'The box that fits neither rule is like the space **outside** the circles.',
    ],
    example: {
      q: 'Sort 4, 9, 10, 15, 20, 21 by "Even" and "Multiple of 5".',
      diagram: { h: 29, draw: (d) => carroll(d, RULES[0], RULES[4], [[[10, 20], [15]], [[4], [9, 21]]]) },
      steps: ['10 and 20: even **and** a multiple of 5', '15: a multiple of 5 but not even.  4: even but not a multiple of 5', '9 and 21: neither'],
      a: 'Each number is in exactly one box',
    },
    tips: ['Every item must go in a box. Check that the box totals add up to the number of items you started with.'],
    support: (r) => {
      const S = numberSort(r, 8, RULES.slice(0, 5)), notA = S.pick.b.length + S.pick.ne.length;
      return { q: 'Sort these numbers into the Carroll diagram.\n' + S.all.join(',  '), diagram: carrollDiagram(S.A, S.B, null), calc: false, parts: [
        { q: 'Write each number in the correct box.', a: carrollAnswer(S), w: ['Test each number against both headings'] },
        { q: 'How many of the numbers are not ' + S.A.name + '?', a: String(notA), w: ['Add up the "' + S.A.no + '" column: ' + S.pick.b.length + ' + ' + S.pick.ne.length] },
      ] };
    },
    core: (r) => {
      const S = numberSort(r, 10);
      return { q: 'Sort these numbers into the Carroll diagram.\n' + S.all.join(',  '), diagram: carrollDiagram(S.A, S.B, null), calc: false, parts: [
        { q: 'Write each number in the correct box.', a: carrollAnswer(S), w: ['Check each number against the column rule, then the row rule'] },
        { q: 'In a Venn diagram with the same rules, which numbers go outside both circles?', a: list(S.pick.ne), w: ['The "' + S.A.no + '" and "' + S.B.no + '" box'] },
      ] };
    },
    extend: (r) => {
      const [A, B, pa, pb] = r.pick(CROLL), c = { ab: r.int(2, 9), b: r.int(2, 9), a: r.int(2, 9), ne: r.int(2, 9) }, T = c.ab + c.a + c.b + c.ne, hide = r.pick(['ab', 'a', 'b', 'ne']);
      const sh = (k) => [k === hide ? '?' : c[k]], others = ['ab', 'a', 'b', 'ne'].filter((k) => k !== hide).map((k) => c[k]);
      return { q: 'The Carroll diagram shows ' + T + ' children.', diagram: Object.assign(carrollDiagram(A, B, [[sh('ab'), sh('b')], [sh('a'), sh('ne')]], { size: 9, ch: 7 }), { under: true }), calc: false, parts: [
        { q: 'Find the missing number.', a: String(c[hide]), w: [T + ' − ' + others.join(' − ') + ' = ' + c[hide]] },
        { q: 'In the box, draw and fill in a Venn diagram: A = ' + pa + ', B = ' + pb + '.', grid: 'blank', a: 'A only ' + c.a + ',  both ' + c.ab + ',  B only ' + c.b + ',  outside ' + c.ne, w: ['Both rules: ' + c.ab + ' goes in the intersection', 'Neither rule: ' + c.ne + ' goes outside the circles'] },
      ] };
    },
  });
})();
