/* Year 6 · Unit 6.10 Bearings */
(function () {
  const { topic, fmt: F } = RS;
  const n = F.n, D = (v) => n(v) + '°';
  const RAD = Math.PI / 180;
  const FILL = [226, 235, 250];
  const lab = (d, s, x, y, o = {}) => d.text(s, x, y, Object.assign({ size: 8 }, o));
  const sep = (v) => (Math.abs(v) >= 10000 ? n(v, { sep: true }).replace(/ /g, ',') : n(v)); // school style: 50,000

  /* ---------- compass ---------- */
  const PTS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const WORD = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
  const full = (i) => WORD[i] + ' (' + PTS[i] + ')';
  const m8 = (v) => ((v % 8) + 8) % 8;
  const pts = (k) => k + (k === 1 ? ' point' : ' points');
  const turnWord = (deg) => (deg === 90 ? '90° (a quarter turn)' : deg === 180 ? '180° (a half turn)' : deg === 270 ? '270° (three-quarter turn)' : deg + '°');
  /** compass rose at (cx, cy); labels[i] overrides the label of point i */
  function rose(d, cx, cy, R, labels = {}) {
    for (let i = 0; i < 8; i++) {
      const a = i * 45 * RAD, L = i % 2 ? R * 0.7 : R;
      d.line(cx, cy, cx + L * Math.sin(a), cy - L * Math.cos(a), { w: i % 2 ? 0.25 : 0.4 });
      const t = labels[i] != null ? labels[i] : PTS[i], lr = L + (i % 2 ? 3.6 : 3);
      if (t) lab(d, '**' + t + '**', cx + lr * Math.sin(a), cy - lr * Math.cos(a), { size: 7.5 });
    }
    d.circle(cx, cy, 0.6, { fill: [20, 24, 33] });
  }

  /* ---------- bearings ---------- */
  const norm = (v) => ((v % 360) + 360) % 360;
  const b3 = (v) => String(Math.round(norm(v)) % 360).padStart(3, '0') + '°';
  const revW = (v) => (v < 180 ? b3(v) + ' + 180° = ' + b3(v + 180) : b3(v) + ' − 180° = ' + b3(v - 180));
  function north(d, x, y, len = 10) {
    d.line(x, y, x, y - len, { w: 0.4 });
    d.poly([[x - 1, y - len + 2], [x, y - len], [x + 1, y - len + 2]], { open: true, w: 0.4 });
    lab(d, 'N', x, y - len - 2, { size: 7 });
  }
  const dot = (d, x, y, t, dx, dy) => { d.circle(x, y, 0.6, { fill: [20, 24, 33] }); lab(d, '**' + t + '**', x + dx, y + dy, { size: 7.5 }); };

  /* ======================================================================= */
  topic('6.10.01', {
    title: 'Compass points',
    notes: [
      'Going **clockwise**: North, East, South, West (Never Eat Shredded Wheat).',
      'Halfway between them are NE, SE, SW and NW. They always start with **north or south**.',
      'A quarter turn is **90°**: two compass points. One compass point to the next is **45°**.',
      '**Clockwise** turns the same way as a clock\'s hands; **anticlockwise** turns the other way.',
    ],
    example: {
      q: 'Kai faces north-east. He turns 135° clockwise. Which direction is he facing now?',
      diagram: { h: 26, draw: (d) => rose(d, 30, 13, 9) },
      steps: ['Each compass point is 45°, so 135° ÷ 45° = 3 points.', 'Count 3 points clockwise from NE: E, SE, S.'],
      a: 'South',
    },
    tips: ['Write NE, not EN: north or south always comes first.', 'Count the points one at a time on a compass rose, and check which way you are turning.'],
    support: (r) => {
      const [i, j] = r.shuffle([1, 2, 3, 4, 5, 6, 7]).slice(0, 2), k = r.int(0, 7);
      return {
        q: 'Look at the compass.', calc: false,
        diagram: { w: 36, h: 34, draw: (d) => rose(d, 18, 17, 11, { [i]: 'a', [j]: 'b' }) },
        parts: [
          { q: 'Name the direction marked a.', a: full(i) },
          { q: 'Name the direction marked b.', a: full(j) },
          { q: 'Which direction is opposite to ' + WORD[k] + '?', a: full(m8(k + 4)), w: ['Opposite means a half turn: 4 compass points.'] },
        ],
      };
    },
    core: (r) => {
      const s1 = r.int(0, 7), k1 = r.int(2, 6), s2 = r.int(0, 7);
      let s3; do { s3 = r.int(0, 7); } while (m8(s3 - s2) === 0 || m8(s3 - s2) === 4);
      const df = m8(s3 - s2), cw = df < 4;
      return { calc: false, parts: [
        { q: 'Maya faces ' + WORD[s1] + '. She turns ' + turnWord(k1 * 45) + ' anticlockwise. Which direction does she face now?', a: full(m8(s1 - k1)), w: [k1 * 45 + '° ÷ 45° = ' + k1 + ' points', 'Count ' + k1 + ' points anticlockwise from ' + PTS[s1] + ': ' + Array.from({ length: k1 }, (_, t) => PTS[m8(s1 - t - 1)]).join(', ')] },
        { q: 'Finn faces ' + WORD[s2] + '. What is the smallest turn he can make to face ' + WORD[s3] + '? Say which way he turns.', a: (cw ? df * 45 : (8 - df) * 45) + '° ' + (cw ? 'clockwise' : 'anticlockwise'),
          w: ['Clockwise: ' + pts(df) + ' = ' + df * 45 + '°', 'Anticlockwise: ' + pts(8 - df) + ' = ' + (8 - df) * 45 + '°', 'The smaller turn is ' + (cw ? df * 45 + '° clockwise' : (8 - df) * 45 + '° anticlockwise')] },
      ] };
    },
    extend: (r) => {
      const s = r.int(0, 7), a = r.int(2, 7), half = r.chance(0.5);
      let b; do { b = r.int(1, 6); } while (m8(a - b + (half ? 4 : 0)) === 0);
      const end = m8(s + a - b + (half ? 4 : 0)), net = m8(end - s);
      const nm = r.name();
      const best = net === 4 ? '180° (either way)' : net < 4 ? net * 45 + '° clockwise' : (8 - net) * 45 + '° anticlockwise';
      return { calc: false, parts: [
        { q: nm + ' faces ' + WORD[s] + '. They turn ' + a * 45 + '° clockwise, then ' + b * 45 + '° anticlockwise' + (half ? ', then make a half turn' : '') + '. Which direction are they facing now?', a: full(end),
          w: ['Clockwise ' + pts(a) + ': ' + PTS[s] + ' → ' + PTS[m8(s + a)], 'Anticlockwise ' + pts(b) + ': → ' + PTS[m8(s + a - b)]].concat(half ? ['Half turn (4 points): → ' + PTS[end]] : []) },
        { q: 'What is the smallest single turn that would take ' + nm + ' from ' + WORD[s] + ' to the same final direction?', a: best, w: ['From ' + PTS[s] + ' to ' + PTS[end] + ' is ' + pts(net) + ' clockwise or ' + pts(8 - net) + ' anticlockwise.'] },
      ] };
    },
  });

  /* ======================================================================= */
  const PLACES = [['B', 'bridge'], ['C', 'café'], ['F', 'farm'], ['H', 'hill'], ['L', 'lake'], ['M', 'mill'], ['P', 'park'], ['S', 'school'], ['T', 'tower'], ['W', 'wood']];
  const COLS = ['A', 'B', 'C', 'D', 'E', 'F'], NC = 6, NR = 4, CELL = 8;
  const ref = (c) => COLS[c[0]] + (c[1] + 1);
  /** map: cells [col, row] with row 0 at the bottom; items [{c, k}] */
  function gridMap(d, items) {
    const x0 = 7, y0 = 1;
    for (let i = 0; i <= NC; i++) d.line(x0 + i * CELL, y0, x0 + i * CELL, y0 + NR * CELL, { w: 0.25 });
    for (let j = 0; j <= NR; j++) d.line(x0, y0 + j * CELL, x0 + NC * CELL, y0 + j * CELL, { w: 0.25 });
    COLS.forEach((c, i) => lab(d, '**' + c + '**', x0 + (i + 0.5) * CELL, y0 + NR * CELL + 3, { size: 7.5 }));
    for (let j = 0; j < NR; j++) lab(d, '**' + (j + 1) + '**', x0 - 3, y0 + (NR - j - 0.5) * CELL, { size: 7.5 });
    items.forEach(({ c, k }) => { const cx = x0 + (c[0] + 0.5) * CELL, cy = y0 + (NR - c[1] - 0.5) * CELL; d.circle(cx, cy, 2.8, { fill: FILL, w: 0.25 }); lab(d, '**' + k + '**', cx, cy, { size: 7.5 }); });
    north(d, x0 + NC * CELL + 5, y0 + 14, 9);
  }
  /** choose places for a map; `fixed` cells are used first */
  function makeMap(r, count, fixed = []) {
    const pl = r.shuffle(PLACES).slice(0, count), used = fixed.slice();
    while (used.length < count) { const c = [r.int(0, NC - 1), r.int(0, NR - 1)]; if (!used.some((u) => u[0] === c[0] && u[1] === c[1])) used.push(c); }
    return pl.map(([k, w], i) => ({ k, w, c: used[i] }));
  }
  const key = (items) => 'Key: ' + items.map((it) => it.k + ' ' + it.w).join(', ') + '.';
  const MAPD = (items) => ({ w: 62, h: 38, draw: (d) => gridMap(d, items) });
  topic('6.10.02', {
    title: 'Grid references',
    notes: [
      'A **grid reference** names one square on a map, such as **C4**.',
      'Give the **letter first** (across), then the **number** (up): "along the corridor, then up the stairs".',
      'The letters run along the bottom and the numbers run up the side.',
      'Moving north or south changes the number; moving east or west changes the letter.',
    ],
    example: {
      q: 'Give the grid reference of the tower, T.',
      diagram: { h: 38, draw: (d) => gridMap(d, [{ c: [3, 2], k: 'T' }, { c: [1, 0], k: 'P' }]) },
      steps: ['Go along the bottom to the tower\'s column: D.', 'Go up the side to its row: 3.'],
      a: 'D3',
    },
    tips: ['Letter first, then number: C4, not 4C.', 'Use your finger: along first, then up.'],
    support: (r) => {
      const items = makeMap(r, 4), [a, b] = r.shuffle(items).slice(0, 2);
      return { q: 'Look at the map. ' + key(items), calc: false, diagram: MAPD(items), parts: [
        { q: 'What is in square ' + ref(a.c) + '?', a: 'the ' + a.w, w: ['Along to column ' + COLS[a.c[0]] + ', then up to row ' + (a.c[1] + 1) + '.'] },
        { q: 'Give the grid reference of the ' + b.w + '.', a: ref(b.c), w: ['Column ' + COLS[b.c[0]] + ', row ' + (b.c[1] + 1) + ': letter first.'] },
      ] };
    },
    core: (r) => {
      let s, e; do { s = [r.int(0, NC - 1), r.int(0, NR - 1)]; e = [r.int(0, NC - 1), r.int(0, NR - 1)]; } while (e[0] === s[0] || e[1] === s[1]);
      const items = makeMap(r, 4, [s, e]), [st, en] = items, other = items[2];
      const dx = e[0] - s[0], dy = e[1] - s[1];
      const mv = Math.abs(dx) + ' square' + (Math.abs(dx) > 1 ? 's ' : ' ') + (dx > 0 ? 'east' : 'west') + ' and ' + Math.abs(dy) + ' square' + (Math.abs(dy) > 1 ? 's ' : ' ') + (dy > 0 ? 'north' : 'south');
      return { q: 'Look at the map. ' + key(items), calc: false, diagram: MAPD(items), parts: [
        { q: 'Give the grid references of the ' + st.w + ' and ' + other.w + '.', a: ref(st.c) + ' and ' + ref(other.c) },
        { q: 'Start at the ' + st.w + '. Move ' + mv + '. Where are you? Give the grid reference.', a: 'the ' + en.w + ', ' + ref(e), w: ['From ' + ref(s) + ': ' + mv + ' → ' + ref(e)] },
      ] };
    },
    extend: (r) => {
      let s, e, g, f;
      for (;;) {
        s = [r.int(0, NC - 1), r.int(0, NR - 1)]; e = [r.int(0, NC - 1), r.int(0, NR - 1)];
        if (e[0] === s[0] || e[1] === s[1]) continue;
        const k = r.int(1, 3); f = r.int(0, 7); const v = [[0, 1], [1, 1], [1, 0], [1, -1], [0, -1], [-1, -1], [-1, 0], [-1, 1]][f];
        g = [e[0] + k * v[0], e[1] + k * v[1]];
        if (g[0] < 0 || g[0] >= NC || g[1] < 0 || g[1] >= NR || (g[0] === s[0] && g[1] === s[1])) continue;
        break;
      }
      const items = makeMap(r, 4, [s, e, g]), [A, B, C] = items;
      const dx = e[0] - s[0], dy = e[1] - s[1];
      return { q: 'Look at the map. ' + key(items), calc: false, diagram: MAPD(items), parts: [
        { q: 'Describe the route from the ' + A.w + ' to the ' + B.w + ' using compass directions and numbers of squares.', a: Math.abs(dx) + ' ' + (dx > 0 ? 'east' : 'west') + ', ' + Math.abs(dy) + ' ' + (dy > 0 ? 'north' : 'south') + ' (in either order)', w: ['The ' + B.w + ' is at ' + ref(e) + '.', 'Columns ' + COLS[s[0]] + ' → ' + COLS[e[0]] + ': ' + Math.abs(dx) + ' ' + (dx > 0 ? 'east' : 'west'), 'Rows ' + (s[1] + 1) + ' → ' + (e[1] + 1) + ': ' + Math.abs(dy) + ' ' + (dy > 0 ? 'north' : 'south')] },
        { q: 'In which compass direction is the ' + C.w + ' from the ' + B.w + '?', a: full(f), w: ['The ' + C.w + ' is at ' + ref(g) + '.', 'Moving ' + (g[0] === e[0] ? 'no squares across' : Math.abs(g[0] - e[0]) + ' ' + (g[0] > e[0] ? 'east' : 'west')) + ' and ' + (g[1] === e[1] ? 'no squares up or down' : Math.abs(g[1] - e[1]) + ' ' + (g[1] > e[1] ? 'north' : 'south')) + ' is ' + PTS[f] + '.'] },
      ] };
    },
  });

  /* ======================================================================= */
  topic('6.10.03', {
    title: 'Map scales',
    notes: [
      'A **scale** links a length on the map to a real length, e.g. 1 cm : 2 km.',
      'Map → real: **multiply** by the scale. Real → map: **divide**.',
      'A ratio scale such as **1 : 50,000** means 1 cm on the map is 50,000 cm in real life.',
      '100 cm = 1 m and 1000 m = 1 km, so **100,000 cm = 1 km**.',
    ],
    example: {
      q: 'A map has a scale of 1 : 40,000. Two villages are 7.5 cm apart on the map. How far apart are they in real life, in km?',
      steps: ['Map to real, so multiply: 7.5 × 40,000 = 300,000 cm', '300,000 cm ÷ 100 = 3000 m', '3000 m ÷ 1000 = 3 km'],
      a: '3 km',
    },
    tips: ['A real distance must be much bigger than the map distance. If it is smaller, you divided instead of multiplying.', 'With a ratio scale your answer is in cm first: change it to m or km.'],
    support: (r) => {
      const u = r.pick(['km', 'm']), k = u === 'm' ? r.pick([20, 50, 100]) : r.pick([2, 3, 4, 5, 10]), a = r.int(2, 9), b = k * r.int(2, 9); // metres need a bigger scale, or the road is only a few metres long
      return { q: 'A map has a scale of 1 cm : ' + k + ' ' + u + '.', calc: false, parts: [
        { q: 'Two places are ' + a + ' cm apart on the map. How far apart are they in real life?', a: a * k + ' ' + u, w: ['Map → real: multiply', a + ' × ' + k + ' = ' + a * k + ' ' + u] },
        { q: 'A real road is ' + b + ' ' + u + ' long. How long is it on the map?', a: b / k + ' cm', w: ['Real → map: divide', b + ' ÷ ' + k + ' = ' + b / k + ' cm'] },
      ] };
    },
    core: (r) => {
      const S = r.pick([10000, 20000, 40000, 50000]), d = r.int(4, 24) / 2, real = d * S;
      const m = r.int(2, 9), km = (m * S) / 100000;
      return { q: 'A map has a scale of 1 : ' + sep(S) + '.', calc: false, parts: [
        { q: 'Two villages are ' + n(d) + ' cm apart on the map. How far apart are they in real life? Give your answer in km.', a: n(real / 100000) + ' km',
          w: [n(d) + ' × ' + sep(S) + ' = ' + sep(real) + ' cm', sep(real) + ' cm ÷ 100 = ' + sep(real / 100) + ' m', sep(real / 100) + ' m ÷ 1000 = ' + n(real / 100000) + ' km'] },
        { q: 'A real road is ' + n(km) + ' km long. How long is it on the map?', a: m + ' cm', w: [n(km) + ' km = ' + sep(km * 1000) + ' m = ' + sep(km * 100000) + ' cm', sep(km * 100000) + ' ÷ ' + sep(S) + ' = ' + m + ' cm'] },
      ] };
    },
    extend: (r) => {
      const S = r.pick([10000, 20000, 50000]), a = r.int(2, 9), b = r.int(2, 9), tot = ((a + b) * S) / 100000;
      const mc = r.pick([2, 4, 5]), rk = mc * r.pick([0.5, 1, 1.5, 2, 3]), per = (rk * 1000) / mc;
      return { calc: false, parts: [
        { q: 'On a map with scale 1 : ' + sep(S) + ', a walk has two parts: ' + a + ' cm and then ' + b + ' cm. How far is the whole walk in real life, in km?', a: n(tot) + ' km', w: ['Map length: ' + a + ' + ' + b + ' = ' + (a + b) + ' cm', (a + b) + ' × ' + sep(S) + ' = ' + sep((a + b) * S) + ' cm', '= ' + sep(((a + b) * S) / 100) + ' m = ' + n(tot) + ' km'] },
        { q: 'On another map, ' + mc + ' cm stands for ' + n(rk) + ' km. Write the scale in the form 1 cm : ? m.', a: '1 cm : ' + sep(per) + ' m', w: [n(rk) + ' km = ' + sep(rk * 1000) + ' m', sep(rk * 1000) + ' ÷ ' + mc + ' = ' + sep(per) + ' m for each cm'] },
      ] };
    },
  });

  /* ======================================================================= */
  const COMPASS_B = [0, 45, 90, 135, 180, 225, 270, 315];
  /** North line at A and a line to B on bearing t, with the angle marked (clockwise if t ≤ 180, else anticlockwise) */
  function bearingDiagram(d, w, h, t) {
    const A = [w / 2, h - 13], L = 11, s = t <= 180 ? Math.min(Math.max(t, 25), 160) : Math.max(Math.min(t, 335), 200);
    const B = [A[0] + L * Math.sin(s * RAD), A[1] - L * Math.cos(s * RAD)];
    north(d, A[0], A[1], 13);
    d.line(A[0], A[1], B[0], B[1], { w: 0.4 });
    if (t <= 180) { d.arc(A[0], A[1], 5, 90 - s, 90); const m = (90 - s / 2) * RAD; lab(d, t + '°', A[0] + 9.5 * Math.cos(m), A[1] - 9.5 * Math.sin(m), { size: 7 }); }
    else { const g = 360 - s; d.arc(A[0], A[1], 5, 90, 90 + g); const m = (90 + g / 2) * RAD; lab(d, (360 - t) + '°', A[0] + 9.5 * Math.cos(m), A[1] - 9.5 * Math.sin(m), { size: 7 }); }
    dot(d, A[0], A[1], 'A', 0, 3); dot(d, B[0], B[1], 'B', B[0] > A[0] ? 2.5 : -2.5, 0);
  }
  topic('6.10.04', {
    title: 'Bearings and maps',
    notes: [
      'A **bearing** is an angle measured **clockwise from north**.',
      'Always use **three figures**: 45° is written **045°**.',
      'N = 000°, NE = 045°, E = 090°, SE = 135°, S = 180°, SW = 225°, W = 270°, NW = 315°.',
      'Draw a north line at the point you start **from**, then measure clockwise with a protractor.',
      'The bearing back is 180° different: add or subtract 180°.',
    ],
    example: {
      q: 'A map has a scale of 1 : 20,000. A path runs on a bearing of 135° and is 9 cm long on the map. How long is the path, and which way does it go?',
      steps: ['9 × 20,000 = 180,000 cm = 1800 m = 1.8 km', '135° is south-east.'],
      a: 'The path runs 1.8 km south-east',
    },
    tips: ['Measure clockwise from north, from the point you start at.', 'Three figures every time: 045°, not 45°.'],
    support: (r) => {
      const [i, j] = r.shuffle([1, 2, 3, 4, 5, 6, 7]).slice(0, 2), x = r.int(11, 89);
      return { q: 'Write each direction as a three-figure bearing.', calc: false, parts: [
        { q: WORD[i] + ' and ' + WORD[j], a: b3(i * 45) + ' and ' + b3(j * 45), w: ['Count clockwise from north in steps of 45°.'] },
        { q: x + '° clockwise from north', a: b3(x), w: ['Add a zero at the front to make three figures.'] },
      ] };
    },
    core: (r) => {
      const big = r.chance(0.4), t = big ? r.int(200, 340) : r.int(20, 160), k = r.pick([2, 3, 5, 10]), dm = r.int(3, 9);
      return { q: 'On a map, A and B are ' + dm + ' cm apart. The map scale is 1 cm : ' + k + ' km. Not drawn accurately.', calc: false,
        diagram: { w: 46, h: 36, draw: (d) => bearingDiagram(d, 46, 36, t) },
        parts: [
          { q: 'Find the bearing of B from A.', a: b3(t), w: big ? ['The angle shown is anticlockwise from north.', '360° − ' + (360 - t) + '° = ' + b3(t)] : ['The angle is clockwise from north: ' + b3(t)] },
          { q: 'How far apart are A and B in real life?', a: dm * k + ' km', w: [dm + ' × ' + k + ' = ' + dm * k + ' km'] },
        ] };
    },
    extend: (r) => {
      const S = r.pick([10000, 20000, 25000, 50000]), i = r.int(1, 7), dm = r.int(3, 12), real = dm * S;
      const t = r.int(10, 350), k = r.pick([2, 3, 5]), dk = k * r.int(2, 6);
      return { calc: false, parts: [
        { q: 'A map has a scale of 1 : ' + sep(S) + '. A path runs on a bearing of ' + b3(i * 45) + ' and is ' + dm + ' cm long on the map. How long is the real path in km, and which compass direction does it go?', a: n(real / 100000) + ' km, ' + WORD[i],
          w: [dm + ' × ' + sep(S) + ' = ' + sep(real) + ' cm = ' + sep(real / 100) + ' m = ' + n(real / 100000) + ' km', b3(i * 45) + ' is ' + WORD[i] + '.'] },
        { q: 'A ship sails from port P on a bearing of ' + b3(t) + ' for ' + dk + ' km. How far from P should the ship be drawn on a map with scale 1 cm : ' + k + ' km? What is the bearing of P from the ship?', a: dk / k + ' cm; ' + b3(t + 180),
          w: ['Real to map, so divide: ' + dk + ' ÷ ' + k + ' = ' + dk / k + ' cm', 'To look back at P, turn round 180°: ' + revW(t)] },
      ] };
    },
  });

  /* ======================================================================= */
  const GSHAPES = [
    { pts: [[0, 0], [2, 0], [2, 1], [1, 1], [1, 3], [0, 3]], name: 'L-shape' },
    { pts: [[0, 0], [0, 2], [3, 2]], name: 'right-angled triangle' },
    { pts: [[0, 0], [3, 0], [3, 1], [2, 1], [2, 2], [0, 2]], name: 'shape' },
    { pts: [[1, 0], [2, 0], [2, 1], [3, 1], [3, 2], [0, 2], [0, 1], [1, 1]], name: 'T-shape' },
    { pts: [[0, 0], [3, 0], [3, 2], [2, 2], [2, 1], [0, 1]], name: 'L-shape' },
    { pts: [[0, 0], [3, 0], [2, 2], [0, 2]], name: 'trapezium' },
    { pts: [[0, 0], [3, 0], [3, 2], [2, 2], [2, 1], [1, 1], [1, 2], [0, 2]], name: 'U-shape' },
  ];
  const sides = (pts) => pts.map((p, i) => { const q = pts[(i + 1) % pts.length]; return Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]); });
  const straight = (pts) => pts.map((p, i) => { const q = pts[(i + 1) % pts.length]; return p[0] === q[0] || p[1] === q[1]; });
  topic('6.10.05', {
    title: 'Enlargement and similar shapes',
    notes: [
      'To **enlarge** a shape by a **scale factor**, multiply **every length** by the scale factor.',
      'The angles stay the same. The shape stays the same shape; only its size changes.',
      'Shapes that are enlargements of each other are **similar**.',
      'Scale factor = new length ÷ old length (use a pair of matching sides).',
    ],
    example: {
      q: 'Rectangles A and B are similar. A is 4 cm by 3 cm. B is 10 cm long. How wide is B?',
      steps: ['Find the scale factor from matching sides: 10 ÷ 4 = 2.5', 'Multiply the other side by it: 3 × 2.5 = 7.5 cm'],
      a: 'B is 7.5 cm wide',
    },
    tips: ['Enlarging multiplies, it does not add: 2 cm by 4 cm enlarged by scale factor 3 is 6 cm by 12 cm, not 5 cm by 7 cm.', 'Match up the corresponding sides before you find the scale factor.'],
    support: (r) => {
      const a = r.int(2, 6), b = r.not(1, 5, [a]), k = r.int(2, 4), p = r.int(2, 6), k2 = r.int(2, 5);
      return { calc: false, parts: [
        { q: 'A rectangle is ' + a + ' cm by ' + b + ' cm. It is enlarged by scale factor ' + k + '. What are the new lengths?', a: a * k + ' cm by ' + b * k + ' cm', w: [a + ' × ' + k + ' = ' + a * k, b + ' × ' + k + ' = ' + b * k] },
        { q: 'A line ' + p + ' cm long is enlarged to ' + p * k2 + ' cm. What is the scale factor?', a: String(k2), w: [p * k2 + ' ÷ ' + p + ' = ' + k2] },
      ] };
    },
    core: (r) => {
      const sh = r.pick(GSHAPES);
      const W = Math.max(...sh.pts.map((p) => p[0])), Hh = Math.max(...sh.pts.map((p) => p[1])), k = Hh * 3 <= 6 ? r.pick([2, 3]) : 2;
      const cols = W + W * k + 3, rows = Hh * k + 2, s = Math.min(5, 58 / cols);
      const st = straight(sh.pts), sd = sides(sh.pts).filter((_, i) => st[i]);
      return { q: 'Enlarge this ' + sh.name + ' by scale factor ' + k + '. Draw it on the grid next to the shape. Write down the width and height of your new shape.', calc: false,
        diagram: { w: cols * s + 2, h: rows * s + 2, draw: (d) => { // room for the shape and its enlargement side by side
          const x0 = 1, y0 = 1;
          d.grid(x0, y0, cols * s, rows * s, s);
          d.poly(sh.pts.map(([x, y]) => [x0 + (x + 1) * s, y0 + (rows - 1 - y) * s]), { fill: FILL, w: 0.45 });
        } },
        a: 'Width ' + W * k + ' squares, height ' + Hh * k + ' squares',
        w: ['Multiply every length by ' + k + '.', 'Width: ' + W + ' × ' + k + ' = ' + W * k + ' squares; height: ' + Hh + ' × ' + k + ' = ' + Hh * k + ' squares', 'The straight sides ' + sd.join(', ') + ' become ' + sd.map((v) => v * k).join(', ') + ' squares long.'] };
    },
    extend: (r) => {
      const k = r.pick([2, 3, 4, 1.5, 2.5]), m = Number.isInteger(k) ? 1 : 2;
      const a0 = r.int(2, 5), b0 = r.int(3, 7), c0 = r.int(Math.max(a0, b0) + 1, a0 + b0 - 1), a = a0 * m, b = b0 * m, c = c0 * m;
      const per = a + b + c;
      return { q: 'Triangle Q is an enlargement of triangle P. P has sides ' + a + ' cm, ' + b + ' cm and ' + c + ' cm. Not drawn accurately.', calc: false,
        diagram: { w: 54, h: 30, draw: (d) => {
          const f = Math.min(k, 2.5), x = (b * b + c * c - a * a) / (2 * c), ht = Math.sqrt(Math.max(0, b * b - x * x));
          const s1 = Math.min(44 / (c * (1 + f)), 20 / (ht * f)), s2 = s1 * f;
          const tri = (x0, s) => [[x0, 27], [x0 + c * s, 27], [x0 + x * s, 27 - ht * s]];
          const P = tri(3, s1), Q = tri(3 + c * s1 + 6, s2);
          d.poly(P, { fill: FILL }); d.poly(Q, { fill: FILL });
          lab(d, '**P**', P[2][0], P[2][1] - 2.5); lab(d, '**Q**', Q[2][0], Q[2][1] - 2.5);
          lab(d, c + ' cm', (P[0][0] + P[1][0]) / 2, 29.3, { size: 7 }); lab(d, n(c * k) + ' cm', (Q[0][0] + Q[1][0]) / 2, 29.3, { size: 7 });
        } },
        parts: [
          { q: 'Find the scale factor and the other two sides of Q.', a: 'Scale factor ' + n(k) + '; sides ' + n(a * k) + ' cm and ' + n(b * k) + ' cm', w: ['Matching sides: ' + n(c * k) + ' ÷ ' + c + ' = ' + n(k), a + ' × ' + n(k) + ' = ' + n(a * k) + ' cm,  ' + b + ' × ' + n(k) + ' = ' + n(b * k) + ' cm'] },
          { q: 'How many times bigger is the perimeter of Q than that of P? Show how you know.', a: n(k) + ' times (' + n(per * k) + ' cm compared with ' + per + ' cm)', w: ['Perimeter of P = ' + a + ' + ' + b + ' + ' + c + ' = ' + per + ' cm', 'Perimeter of Q = ' + n(a * k) + ' + ' + n(b * k) + ' + ' + n(c * k) + ' = ' + n(per * k) + ' cm', n(per * k) + ' ÷ ' + per + ' = ' + n(k)] },
        ],
      };
    },
  });
})();
