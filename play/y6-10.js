/* Quick test and Spot the mistake · Year 6 · Unit 6.10 Bearings */
(function () {
  const { play, maybe, fmt: F } = RS;
  const n = F.n, D = (v) => n(v) + '°', RAD = Math.PI / 180, FILL = [226, 235, 250], INK = [20, 24, 33];
  const lab = (d, s, x, y, o = {}) => d.text(s, x, y, Object.assign({ size: 8 }, o));
  const sep = (v) => (Math.abs(v) >= 10000 ? n(v, { sep: true }).replace(/ /g, ',') : n(v)); // school style: 50,000
  const NAC = 'Not drawn accurately.', cap = (s) => s[0].toUpperCase() + s.slice(1);

  /* ---------- 6.10.01 ---------- */
  const PTS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'], WORD = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
  const m8 = (v) => ((v % 8) + 8) % 8, pts = (k) => k + (k === 1 ? ' point' : ' points'), way = (c) => (c > 0 ? 'clockwise' : 'anticlockwise');
  const path = (s, k, c) => Array.from({ length: k }, (_, t) => PTS[m8(s + c * (t + 1))]).join(', ');
  const rose = (labels) => ({ w: 44, h: 42, alt: 'Compass with north at the top. ' + Object.entries(labels).filter(([i]) => +i).map(([i, t]) => `${t} is ${i * 45} degrees clockwise from north`).join('. '), draw: (d) => {
    for (let i = 0; i < 8; i++) {
      const a = i * 45 * RAD, L = i % 2 ? 11 : 15, lr = L + 3; d.line(22, 21, 22 + L * Math.sin(a), 21 - L * Math.cos(a), { w: i % 2 ? 0.25 : 0.4 });
      if (labels[i]) lab(d, '**' + labels[i] + '**', 22 + lr * Math.sin(a), 21 - lr * Math.cos(a));
    }
    d.circle(22, 21, 0.6, { fill: INK });
  } });
  const PL2 = ['bridge', 'café', 'farm', 'hill', 'lake', 'mill', 'park', 'school', 'tower', 'wood'];
  play('6.10.01', {
    quick: {
      'turn-and-face': (r) => {
        const s = r.int(0, 7), k = r.pick([2, 3, 5, 6]), c = r.sign(), nm = r.name();
        return { q: `${nm} faces ${WORD[s]} and turns ${k * 45}° ${way(c)}.\nWhich direction does ${nm} face now?`, a: cap(WORD[m8(s + c * k)]), x: [['wrong-way', cap(WORD[m8(s - c * k)]), `This turns ${way(-c)}. The question says ${way(c)}.`], ['counted-the-start', cap(WORD[m8(s + c * (k - 1))]), `This is only ${(k - 1) * 45}°. Do not count ${WORD[s]} as the first point.`]],
          why: `${k * 45}° ÷ 45° = ${k} points. ${cap(way(c))} from ${PTS[s]}: ${path(s, k, c)}.` };
      },
      'way-back': (r) => {
        const i = r.int(0, 7), [p, q] = r.shuffle(PL2).slice(0, 2), o = r.pick(i % 2 ? [2, 6] : [2, 6]);
        return { q: `The ${p} is ${WORD[i]} of the ${q}.\nIn which direction is the ${q} from the ${p}?`, a: cap(WORD[m8(i + 4)]), x: [['same-direction', cap(WORD[i]), `This is the way from the ${q} to the ${p}. The way back is the opposite direction.`], [i % 2 ? 'changed-one-part' : 'quarter-turn', cap(WORD[m8(i + o)]), i % 2 ? `Only one part has changed. Swap both ${WORD[i].replace('-', ' and ')}.` : 'This is a quarter turn, 90°. The opposite direction is a half turn, 180°.']],
          why: `The way back is a half turn, 180°. The opposite of ${WORD[i]} is ${WORD[m8(i + 4)]}.` };
      },
      'which-letter': (r) => {
        const i = r.pick([1, 3, 5, 7]), L = r.shuffle(['a', 'b', 'c', 'd']), at = { 1: L[0], 3: L[1], 5: L[2], 7: L[3] }, ew = 8 - i, ns = m8(4 - i);
        return { q: `Which letter shows ${WORD[i]}?`, a: at[i], diagram: rose(Object.assign({ 0: 'N' }, at)), x: [['swapped-east-west', at[ew], `This is ${WORD[ew]}. With north at the top, east is on the right.`], ['swapped-north-south', at[ns], `This is ${WORD[ns]}. North is at the top and south is at the bottom.`]],
          why: `${cap(WORD[i])} is halfway between ${WORD[i].replace('-', ' and ')}.` };
      },
      'angle-of-turn': (r) => {
        const s = r.int(0, 7), k = r.pick([2, 3, 5, 6]), c = r.sign(), e = m8(s + c * k);
        return { q: `You turn **${way(c)}** from ${WORD[s]} to ${WORD[e]}.\nHow many degrees do you turn?`, a: D(k * 45), x: [['wrong-way', D((8 - k) * 45), `This is the turn ${way(-c)}.`], r.chance(0.5) ? ['counted-the-start', D((k + 1) * 45), `This counts ${WORD[s]} as a point. Start counting from the next one.`] : ['missed-a-point', D((k - 1) * 45), `This stops one point too early, at ${WORD[m8(e - c)]}.`]],
          why: `${cap(way(c))} from ${PTS[s]}: ${path(s, k, c)}. That is ${k} points, and ${k} × 45° = ${D(k * 45)}.` };
      },
      'smallest-turn': (r) => {
        const s = r.int(0, 7), k = r.int(1, 3), c = r.sign(), e = m8(s + c * k), T = (m, w) => `${m * 45}° ${way(w)}`;
        return { q: `You face ${WORD[s]}. You want to face ${WORD[e]}.\nWhat is the smallest turn you can make?`, a: T(k, c), x: [['wrong-way', T(k, -c), `This takes you to ${WORD[m8(s - c * k)]}.`], ['long-way-round', T(8 - k, -c), `This does get you to ${WORD[e]}, but it is the long way round.`]],
          why: `${cap(way(c))} from ${PTS[s]}: ${path(s, k, c)}. That is ${pts(k)}: ${k} × 45° = ${D(k * 45)}.` };
      },
      'write-in-letters': (r) => {
        const i = r.pick([1, 3, 5, 7]), [a, b] = r.shuffle(WORD[i].split('-')), ew = 8 - i, w = r.chance(0.5);
        return { q: w ? `Which direction is halfway between ${a} and ${b}?` : `How do you write ${WORD[i]} using letters?`, a: PTS[i], x: [['east-west-first', PTS[i][1] + PTS[i][0], 'North or south always comes first.'], ['swapped-east-west', PTS[ew], `This is ${WORD[ew]}. E is for east and W is for west.`]],
          why: `${cap(WORD[i])} is ${PTS[i]}. The ${PTS[i][0]} for ${WORD[i].split('-')[0]} comes first.` };
      },
    },
    spot: {
      'turned-the-wrong-way': (r) => {
        const s = r.int(0, 7), k = r.pick([2, 3, 5]), c = r.sign(), nm = r.name();
        return { q: `${nm} faces ${WORD[s]} and turns ${k * 45}° ${way(c)}.\nWhich direction does ${nm} face now?`, lines: [`${k * 45}° ÷ 45° = ${k} points`, [`${k} points ${way(c)} from ${PTS[s]}: ${path(s, k, -c)}`], `Answer: ${PTS[m8(s - c * k)]}`], got: PTS[m8(s - c * k)], a: PTS[m8(s + c * k)],
          why: `This goes round the compass ${way(-c)}.`, fix: [`${k} points ${way(c)} from ${PTS[s]}: ${path(s, k, c)}`, `Answer: ${PTS[m8(s + c * k)]}`] };
      },
      'one-point-is-90': (r) => {
        const s = r.int(0, 7), k = r.pick([2, 6]), h = k / 2, c = r.sign(), nm = r.name();
        return { q: `${nm} faces ${WORD[s]} and turns ${k * 45}° ${way(c)}.\nWhich direction does ${nm} face now?`, diagram: rose(Object.fromEntries(PTS.map((p, i) => [i, p]))), lines: [['One compass point to the next is 90°'], `${k * 45}° ÷ 90° = ${h}`, maybe(r, `Count ${pts(h)} ${way(c)}: ${path(s, h, c)}`), `Answer: ${PTS[m8(s + c * h)]}`], got: PTS[m8(s + c * h)], a: PTS[m8(s + c * k)],
          why: 'One compass point to the next is 45°. There are 8 points in a full turn, and 360° ÷ 8 = 45°.', fix: [`${k * 45}° ÷ 45° = ${k} points`, `${cap(way(c))} from ${PTS[s]}: ${path(s, k, c)}`, `Answer: ${PTS[m8(s + c * k)]}`] };
      },
      'counted-the-start': (r) => {
        const s = r.int(0, 7), k = r.pick([3, 5, 6]), c = r.sign();
        return { q: `You face ${WORD[s]} and turn ${k * 45}° ${way(c)}.\nWhich direction do you face now?`, lines: ['Each compass point is 45°', maybe(r, `${k * 45}° ÷ 45° = ${k} points`), [`After ${k} points: ${PTS[s]}, ${path(s, k - 1, c)}`], `Answer: ${PTS[m8(s + c * (k - 1))]}`], got: PTS[m8(s + c * (k - 1))], a: PTS[m8(s + c * k)],
          why: `${PTS[s]} is where you start, so it is not counted. The first point you turn to is ${PTS[m8(s + c)]}.`, fix: [`After ${k} points: ${path(s, k, c)}`, `Answer: ${PTS[m8(s + c * k)]}`] };
      },
      'long-way-round': (r) => {
        const s = r.int(0, 7), k = r.int(5, 7), c = r.sign(), e = m8(s + c * k), T = (m, w) => `${m * 45}° ${way(w)}`;
        return { q: `You face ${WORD[s]}. What is the smallest turn to face ${WORD[e]}?`, lines: [`${cap(way(c))} from ${PTS[s]} to ${PTS[e]} is ${k} points`, `${k} × 45° = ${k * 45}°`, [`The smallest turn is ${T(k, c)}`]], got: T(k, c), a: T(8 - k, -c),
          why: `${k * 45}° is more than half a turn, so it is shorter to go the other way.`, fix: [`${cap(way(-c))} is ${pts(8 - k)}`, `The smallest turn is ${T(8 - k, -c)}`] };
      },
      'changed-one-part': (r) => {
        const i = r.pick([1, 3, 5, 7]), [p, q] = r.shuffle(PL2).slice(0, 2), ns = r.chance(0.5), g = ns ? m8(4 - i) : 8 - i, [u, v] = WORD[i].split('-'), [U, V] = WORD[m8(i + 4)].split('-');
        return { q: `The ${p} is ${WORD[i]} of the ${q}.\nIn which direction is the ${q} from the ${p}?`, lines: [maybe(r, 'The way back is the opposite direction'), [`The opposite of ${WORD[i]} is ${WORD[g]}`], `Answer: ${WORD[g]}`], got: WORD[g], a: WORD[m8(i + 4)],
          why: `Both parts must change: ${u} becomes ${U}, and ${v} becomes ${V}.`, fix: [`The opposite of ${WORD[i]} is ${WORD[m8(i + 4)]}`, `Answer: ${WORD[m8(i + 4)]}`] };
      },
    },
  });

  /* ---------- 6.10.02 ---------- */
  const PLACES = [['B', 'bridge'], ['C', 'café'], ['F', 'farm'], ['H', 'hill'], ['L', 'lake'], ['M', 'mill'], ['P', 'park'], ['S', 'school'], ['T', 'tower'], ['W', 'wood']];
  const COLS = ['A', 'B', 'C', 'D', 'E', 'F'], NC = 6, NR = 4, C8 = 9, ref = (c) => COLS[c[0]] + (c[1] + 1), sq = (k) => k + (k === 1 ? ' square' : ' squares');
  const inMap = (c) => c[0] >= 0 && c[0] < NC && c[1] >= 0 && c[1] < NR, same = (a, b) => a[0] === b[0] && a[1] === b[1];
  /** items [{ k: letter, w: word, c: [column, row] }], row 0 at the bottom */
  const map = (items) => ({ w: 72, h: 44, alt: `Map with columns A to F along the bottom and rows 1 to 4 up the side. ` + items.map((t) => `${t.k} for ${t.w} is in square ${t.c[0] + 1} across and ${t.c[1] + 1} up`).join('. '), draw: (d) => {
    const x0 = 7, y0 = 1;
    for (let i = 0; i <= NC; i++) d.line(x0 + i * C8, y0, x0 + i * C8, y0 + NR * C8, { w: 0.25 });
    for (let j = 0; j <= NR; j++) d.line(x0, y0 + j * C8, x0 + NC * C8, y0 + j * C8, { w: 0.25 });
    COLS.forEach((c, i) => lab(d, '**' + c + '**', x0 + (i + 0.5) * C8, y0 + NR * C8 + 3.4)); for (let j = 0; j < NR; j++) lab(d, '**' + (j + 1) + '**', x0 - 3.4, y0 + (NR - j - 0.5) * C8);
    items.forEach(({ c, k }) => { const cx = x0 + (c[0] + 0.5) * C8, cy = y0 + (NR - c[1] - 0.5) * C8; d.circle(cx, cy, 3.1, { fill: FILL, w: 0.25 }); lab(d, '**' + k + '**', cx, cy); });
    const nx = x0 + NC * C8 + 5.5; d.line(nx, 17, nx, 7, { w: 0.4 }); d.poly([[nx - 1, 9], [nx, 7], [nx + 1, 9]], { open: true, w: 0.4 }); lab(d, 'N', nx, 4.5);
  } });
  const cell = (r) => [r.int(0, NC - 1), r.int(0, NR - 1)];
  /** places at the given cells, then random free cells up to count */
  function places(r, cells, count = 4) { const u = cells.slice(); while (u.length < count) { const c = cell(r); if (!u.some((v) => same(v, c))) u.push(c); } return r.shuffle(PLACES).slice(0, count).map(([k, w], i) => ({ k, w, c: u[i] })); }
  const offdiag = (r) => { for (;;) { const c = [r.int(0, 3), r.int(0, 3)]; if (c[0] !== c[1]) return c; } };
  const DXY = [[0, 1], [1, 1], [1, 0], [1, -1], [0, -1], [-1, -1], [-1, 0], [-1, 1]];
  const EW = (dx) => (dx > 0 ? 'east' : 'west'), NS = (dy) => (dy > 0 ? 'north' : 'south'), mv = (dx, dy) => `${sq(Math.abs(dx))} ${EW(dx)} and ${sq(Math.abs(dy))} ${NS(dy)}`;
  play('6.10.02', {
    quick: {
      'give-the-reference': (r) => {
        const c = offdiag(r), it = places(r, [c]), A = it[0];
        return { q: `What is the grid reference of the ${A.w}, ${A.k}?`, a: ref(c), diagram: map(it), x: [['number-first', `${c[1] + 1}${COLS[c[0]]}`, 'The letter always comes first.'], ['up-before-along', ref([c[1], c[0]]), `This goes along to column ${COLS[c[1]]}. The ${A.w} is in column ${COLS[c[0]]}. Go along first, then up.`]],
          why: `Go along to column ${COLS[c[0]]}, then up to row ${c[1] + 1}: ${ref(c)}.` };
      },
      'what-is-in-the-square': (r) => {
        const c = offdiag(r), s = [c[1], c[0]], v = [c[0], r.pick([0, 1, 2, 3].filter((y) => y !== c[1]))], it = places(r, [c, s, v]);
        return { q: `What is in square ${ref(c)}?`, a: `The ${it[0].w}`, diagram: map(r.shuffle(it)), x: [['up-before-along', `The ${it[1].w}`, `The ${it[1].w} is in ${ref(s)}. Go along to column ${COLS[c[0]]} first, then up to row ${c[1] + 1}.`], ['wrong-row', `The ${it[2].w}`, `The ${it[2].w} is in the right column, but in row ${v[1] + 1}.`]],
          why: `Go along to column ${COLS[c[0]]}, then up to row ${c[1] + 1}. The ${it[0].w} is there.` };
      },
      'move-on-the-map': (r) => {
        const s = cell(r), dx = r.int(1, 3) * r.sign(), dy = r.int(1, 3) * r.sign(), e = [s[0] + dx, s[1] + dy], w = [s[0] - dx, s[1] + dy], v = [s[0] + dx, s[1] - dy], z = [s[0] + dy, s[1] + dx];
        const opts = [[w, 'swapped-east-west', `This goes ${EW(-dx)}. ${cap(EW(dx))} is to the ${dx > 0 ? 'right' : 'left'} on the map.`], [v, 'swapped-north-south', `This goes ${NS(-dy)}. ${cap(NS(dy))} is ${dy > 0 ? 'up' : 'down'} the map.`], [z, 'mixed-up-numbers', `The ${sq(Math.abs(dx))} are ${EW(dx)}, which changes the letter. The ${sq(Math.abs(dy))} are ${NS(dy)}, which changes the number.`]].filter((o) => inMap(o[0]) && !same(o[0], e));
        if (!inMap(e) || opts.length < 2 || same(opts[0][0], opts[1][0])) return null;
        const it = places(r, [s], 3).filter((t) => same(t.c, s) || ![e, ...opts.map((o) => o[0])].some((q) => same(q, t.c)));
        return { q: `Start at the ${it[0].w}, ${it[0].k}. Move ${mv(dx, dy)}.\nWhich square are you in?`, a: ref(e), diagram: map(it), x: opts.slice(0, 2).map((o) => [o[1], ref(o[0]), o[2]]),
          why: `Start in ${ref(s)}. ${cap(sq(Math.abs(dx)))} ${EW(dx)} takes you to column ${COLS[e[0]]}. Then ${sq(Math.abs(dy))} ${NS(dy)} takes you to row ${e[1] + 1}.` };
      },
      'which-direction': (r) => {
        const f = r.int(0, 7), k = r.int(1, 3), s = cell(r), e = [s[0] + k * DXY[f][0], s[1] + k * DXY[f][1]]; if (!inMap(e)) return null;
        const it = places(r, [s, e]), g = f % 2 ? 8 - f : m8(f + 1);
        return { q: `In which direction is the ${it[1].w} from the ${it[0].w}?`, a: cap(WORD[f]), diagram: map(it), x: [['started-from-wrong-place', cap(WORD[m8(f + 4)]), `This is the direction of the ${it[0].w} from the ${it[1].w}. Start at the ${it[0].w}.`], f % 2 ? ['swapped-east-west', cap(WORD[g]), `The ${it[1].w} is to the ${EW(DXY[f][0])} of the ${it[0].w}.`] : ['not-in-line', cap(WORD[g]), `The two places are in the same ${f % 4 ? 'row' : 'column'}, so the direction is exactly ${WORD[f]}.`]],
          why: `Start at the ${it[0].w} in ${ref(s)}. The ${it[1].w} in ${ref(e)} is ${WORD[f]} of it.` };
      },
      'describe-the-route': (r) => {
        const s = cell(r), e = cell(r), dx = e[0] - s[0], dy = e[1] - s[1]; if (!dx || !dy || Math.abs(dx) === Math.abs(dy)) return null;
        const T = (a, b) => `${Math.abs(a)} ${EW(a)}, ${Math.abs(b)} ${NS(b)}`;
        return { q: `You go from square ${ref(s)} to square ${ref(e)}.\nHow many squares do you move in each direction?`, a: T(dx, dy), x: [['mixed-up-numbers', T(Math.sign(dx) * Math.abs(dy), Math.sign(dy) * Math.abs(dx)), 'The letters show how far east or west. The numbers show how far north or south.'], r.chance(0.5) ? ['counted-the-start', T(dx + Math.sign(dx), dy + Math.sign(dy)), `This counts the square you start in. From ${COLS[s[0]]} to ${COLS[e[0]]} is only ${sq(Math.abs(dx))}.`] : ['wrong-way', T(-dx, dy), `${COLS[e[0]]} is ${EW(dx)} of ${COLS[s[0]]}, because the letters go from west to east.`]],
          why: `${COLS[s[0]]} to ${COLS[e[0]]} is ${sq(Math.abs(dx))} ${EW(dx)}. ${s[1] + 1} to ${e[1] + 1} is ${sq(Math.abs(dy))} ${NS(dy)}.` };
      },
    },
    spot: {
      'number-first': (r) => {
        const c = cell(r), it = places(r, [c]), A = it[0], g = `${c[1] + 1}${COLS[c[0]]}`;
        return { q: `Give the grid reference of the ${A.w}, ${A.k}.`, diagram: map(it), lines: [`The ${A.w} is in column ${COLS[c[0]]} and row ${c[1] + 1}`, ['In a grid reference the number comes first'], `Grid reference: ${g}`], got: g, a: ref(c),
          why: 'The letter comes first: along, then up.', fix: ['The letter comes first', `Grid reference: ${ref(c)}`] };
      },
      'east-west-mix-up': (r) => {
        const s = cell(r), dx = r.int(1, 2) * r.sign(), dy = r.int(1, 2) * r.sign(), e = [s[0] + dx, s[1] + dy], g = [s[0] - dx, s[1] + dy]; if (!inMap(e) || !inMap(g)) return null;
        const f = [`${sq(Math.abs(dy))} ${NS(dy)} of row ${s[1] + 1} is row ${e[1] + 1}`, [`${sq(Math.abs(dx))} ${EW(dx)} of column ${COLS[s[0]]} is column ${COLS[g[0]]}`]];
        return { q: `Start in square ${ref(s)}. Move ${mv(dx, dy)}.\nWhich square are you in?`, lines: [...(r.chance(0.5) ? f : f.slice().reverse()), `Answer: ${ref(g)}`], got: ref(g), a: ref(e),
          why: `The letters go from west to east. Going ${EW(dx)} moves ${dx > 0 ? 'forwards' : 'backwards'} through the letters.`, fix: [`${sq(Math.abs(dx))} ${EW(dx)} of column ${COLS[s[0]]} is column ${COLS[e[0]]}`, `Answer: ${ref(e)}`] };
      },
      'counted-the-start': (r) => {
        const s = cell(r), k = r.int(2, 4), dx = k * r.sign(), e = [s[0] + dx, s[1]], g = [e[0] - Math.sign(dx), s[1]]; if (!inMap(e)) return null;
        const L = Array.from({ length: k }, (_, t) => COLS[s[0] + Math.sign(dx) * t]).join(', '), M = Array.from({ length: k }, (_, t) => COLS[s[0] + Math.sign(dx) * (t + 1)]).join(', ');
        return { q: `Start in square ${ref(s)}. Move ${sq(k)} ${EW(dx)}.\nWhich square are you in?`, lines: [maybe(r, `Moving ${EW(dx)} changes the letter`), [`Moving ${sq(k)} ${EW(dx)}: ${L}`], `Row ${s[1] + 1} stays the same`, `Answer: ${ref(g)}`], got: ref(g), a: ref(e),
          why: `${COLS[s[0]]} is the square you start in, so it is not a move.`, fix: [`Moving ${sq(k)} ${EW(dx)}: ${M}`, `Answer: ${ref(e)}`] };
      },
      'north-changes-the-letter': (r) => {
        const s = cell(r), dy = r.int(1, 3) * r.sign(), e = [s[0], s[1] + dy], g = [s[0] + dy, s[1]]; if (!inMap(e) || !inMap(g)) return null;
        return { q: `Start in square ${ref(s)}. Move ${sq(Math.abs(dy))} ${NS(dy)}.\nWhich square are you in?`, lines: [[`Moving ${NS(dy)} changes the letter`], `${sq(Math.abs(dy))} from ${COLS[s[0]]} is ${COLS[g[0]]}`, `Answer: ${ref(g)}`], got: ref(g), a: ref(e),
          why: `${cap(NS(dy))} is ${dy > 0 ? 'up' : 'down'} the map, so the **number** changes.`, fix: [`Moving ${NS(dy)} changes the number: ${s[1] + 1} becomes ${e[1] + 1}`, `Answer: ${ref(e)}`] };
      },
      'started-from-wrong-place': (r) => {
        const f = r.int(0, 7), k = r.int(1, 3), s = cell(r), e = [s[0] + k * DXY[f][0], s[1] + k * DXY[f][1]]; if (!inMap(e)) return null;
        const it = places(r, [s, e]), [A, B] = it, g = WORD[m8(f + 4)];
        return { q: `In which direction is the ${B.w} from the ${A.w}?`, diagram: map(it), lines: [maybe(r, `The ${A.w} is in ${ref(s)} and the ${B.w} is in ${ref(e)}`), [`“From the ${A.w}” means go from the ${B.w} to the ${A.w}`], `Direction: ${g}`], got: g, a: WORD[f],
          why: `“From the ${A.w}” means you start at the ${A.w}.`, fix: [`Go from the ${A.w} to the ${B.w}`, `Direction: ${WORD[f]}`] };
      },
    },
  });

  /* ---------- 6.10.03 ---------- */
  const km = (v) => n(v) + ' km', TWO = ['Two villages', 'Two towns', 'Two farms', 'Two lakes'];
  const CK = '100 cm = 1 m and 1000 m = 1 km, so 100,000 cm = 1 km.';
  play('6.10.03', {
    quick: {
      'map-to-real': (r) => {
        const k = r.int(2, 6), m = k * r.int(2, 4), w = r.pick(TWO); if (m === k) return null;
        return { q: `A map has a scale of 1 cm : ${k} km. ${w} are ${m} cm apart on the map.\nHow far apart are they in real life?`, a: km(m * k), x: [['divided', km(m / k), `This is ${m} ÷ ${k}. Each cm stands for ${k} km, so multiply.`], ['added', km(m + k), `This is ${m} + ${k}. Every one of the ${m} cm stands for ${k} km, so multiply.`]],
          why: `Map to real: multiply. ${m} × ${k} = ${m * k}, so ${km(m * k)}.` };
      },
      'real-to-map': (r) => {
        const k = r.int(2, 8), m = r.int(3, 9), b = m * k, w = r.pick(['road', 'river', 'path', 'railway']); if (m === k || b - k === m) return null;
        return { q: `A map has a scale of 1 cm : ${k} km. A real ${w} is ${b} km long.\nHow long is it on the map?`, a: `${m} cm`, x: [['multiplied', `${b * k} cm`, `This is ${b} × ${k}. Going from real to map, you divide.`], ['subtracted', `${b - k} cm`, `This is ${b} − ${k}. Work out how many lots of ${k} km there are in ${b} km.`]],
          why: `Real to map: divide. ${b} ÷ ${k} = ${m}, so ${m} cm.` };
      },
      'what-the-ratio-means': (r) => {
        const S = r.pick([1000, 2000, 3000, 4000, 5000, 10000, 20000, 25000, 30000, 40000, 50000]);
        return { q: `A map has a scale of 1 : ${sep(S)}.\nWhat does 1 cm on the map stand for?`, a: `${sep(S / 100)} m`, x: [['used-metres', `${sep(S)} m`, `The scale means ${sep(S)} **cm**, not metres.`], r.chance(0.4) ? ['divided-by-1000', `${sep(S / 1000)} m`, `This divides by 1000. There are 100 cm in 1 m, so divide by 100.`] : ['divided-by-10', `${sep(S / 10)} m`, `This divides by 10. There are 100 cm in 1 m, so divide by 100.`]],
          why: `1 cm stands for ${sep(S)} cm. ${sep(S)} ÷ 100 = ${sep(S / 100)}, so ${sep(S / 100)} m.` };
      },
      'ratio-map-to-real': (r) => {
        const S = r.pick([10000, 20000, 25000, 40000, 50000]), m = r.int(2, 12), T = m * S, v = T / 100000; if (T < 100000 || !Number.isInteger(v * 10)) return null;
        const o = r.shuffle([['ten-times-too-big', km(v * 10), `This divides ${sep(T)} cm by 10,000. ${CK}`], ['divided-by-1000-only', km(v * 100), `This divides ${sep(T)} cm by 1000 only. Change cm to m first, by dividing by 100.`], ['ten-times-too-small', km(v / 10), `This divides ${sep(T)} cm by 1,000,000. ${CK}`]]).slice(0, 2);
        return { q: `A map has a scale of 1 : ${sep(S)}. ${r.pick(TWO)} are ${m} cm apart on the map.\nHow far apart are they in real life?`, a: km(v), x: o, why: `${m} × ${sep(S)} = ${sep(T)} cm. ÷ 100 gives ${sep(T / 100)} m, and ÷ 1000 gives ${km(v)}.` };
      },
      'ratio-real-to-map': (r) => {
        const S = r.pick([10000, 20000, 25000, 50000]), m = r.int(2, 12), v = (m * S) / 100000; if (!Number.isInteger(v * 2) || v < 0.5) return null;
        return { q: `A map has a scale of 1 : ${sep(S)}. A real road is ${km(v)} long.\nHow long is it on the map?`, a: `${m} cm`, x: r.shuffle([['wrong-km-to-cm', `${n(m / 10)} cm`, `This uses 1 km = 10,000 cm. ${CK}`], ['wrong-km-to-cm-2', `${m * 10} cm`, `This uses 1 km = 1,000,000 cm. ${CK}`]]).slice(0, 2),
          why: `${km(v)} = ${sep(v * 100000)} cm. ${sep(v * 100000)} ÷ ${sep(S)} = ${m}, so ${m} cm.` };
      },
      'find-the-scale': (r) => {
        const mc = r.pick([2, 4, 5, 8, 10]), per = r.pick([200, 250, 400, 500]), R = mc * per, v = R / 1000, z = (mc / v) * 1000; if (!Number.isInteger(v * 10) || !Number.isInteger(z) || z === R || z === per) return null;
        return { q: `On a map, ${mc} cm stands for ${km(v)}.\nWhat does 1 cm stand for?`, a: `${sep(per)} m`, x: [['divided-wrong-way', `${sep(z)} m`, `This is ${mc} ÷ ${n(v)}. Divide the real length by the number of cm.`], ['did-not-divide', `${sep(R)} m`, `This is what all ${mc} cm stand for. Divide by ${mc}.`]],
          why: `${km(v)} = ${sep(R)} m. ${sep(R)} ÷ ${mc} = ${sep(per)}, so 1 cm stands for ${sep(per)} m.` };
      },
    },
    spot: {
      'divided-for-real': (r) => {
        const k = r.int(2, 6), m = k * r.int(2, 5); if (m === k * k) return null;
        return { q: `A map has a scale of 1 cm : ${k} km. ${r.pick(TWO)} are ${m} cm apart on the map.\nHow far apart are they in real life?`, lines: [maybe(r, `1 cm stands for ${k} km`), ['To go from map to real, divide'], `${m} ÷ ${k} = ${m / k}`, `Distance = ${km(m / k)}`], got: km(m / k), a: km(m * k),
          why: `Each cm stands for ${k} km, so ${m} cm is ${m} lots of ${k} km.`, fix: ['To go from map to real, multiply', `${m} × ${k} = ${m * k}`, `Distance = ${km(m * k)}`] };
      },
      'cm-to-km': (r) => {
        const S = r.pick([10000, 20000, 25000, 40000, 50000]), m = r.int(2, 12), T = m * S, v = T / 100000; if (T < 100000 || !Number.isInteger(v * 10)) return null;
        return { q: `A map has a scale of 1 : ${sep(S)}. ${r.pick(TWO)} are ${m} cm apart on the map.\nHow far apart are they in km?`, lines: [`${m} × ${sep(S)} = ${sep(T)}`, `So the real distance is ${sep(T)} cm`, ['1000 cm = 1 km'], `${sep(T)} ÷ 1000 = ${n(v * 100)}, so ${km(v * 100)}`], got: km(v * 100), a: km(v),
          why: '1000 **metres** make 1 km. Change cm to m first, by dividing by 100.', fix: [`${sep(T)} cm ÷ 100 = ${sep(T / 100)} m`, `${sep(T / 100)} m ÷ 1000 = ${km(v)}`] };
      },
      'multiplied-for-map': (r) => {
        const k = r.int(2, 8), m = r.int(3, 9), b = m * k;
        return { q: `A map has a scale of 1 cm : ${k} km. A real ${r.pick(['road', 'river', 'path', 'railway'])} is ${b} km long.\nHow long is it on the map?`, lines: [maybe(r, `${k} km in real life is 1 cm on the map`), ['To go from real to map, multiply'], `${b} × ${k} = ${b * k}`, `Length on the map = ${b * k} cm`], got: `${b * k} cm`, a: `${m} cm`,
          why: `Every ${k} km is only 1 cm on the map, so divide.`, fix: ['To go from real to map, divide', `${b} ÷ ${k} = ${m}`, `Length on the map = ${m} cm`] };
      },
      'answer-left-in-cm': (r) => {
        const S = r.pick([1000, 2000, 5000, 10000, 20000]), m = r.int(3, 12), T = m * S;
        return { q: `A map has a scale of 1 : ${sep(S)}. A path is ${m} cm long on the map.\nHow long is the real path in metres?`, lines: [maybe(r, 'To go from map to real, multiply'), `${m} × ${sep(S)} = ${sep(T)}`, [`The path is ${sep(T)} m long`]], got: `${sep(T)} m`, a: `${sep(T / 100)} m`,
          why: `The map length was in cm, so ${sep(T)} is in **cm**. Divide by 100 to change it to metres.`, fix: [`${m} × ${sep(S)} = ${sep(T)} cm`, `${sep(T)} ÷ 100 = ${sep(T / 100)}, so ${sep(T / 100)} m`] };
      },
      'divided-wrong-way': (r) => {
        const [mc, v] = r.pick([[4, 2], [6, 3], [8, 2], [8, 4], [10, 2], [10, 5], [12, 3], [12, 6], [15, 3], [16, 2], [16, 4], [16, 8], [20, 2], [20, 4], [20, 5], [20, 10]]), z = mc / v, per = (v * 1000) / mc;
        return { q: `On a map, ${mc} cm stands for ${v} km.\nHow many metres does 1 cm stand for?`, lines: [maybe(r, `${v} km = ${sep(v * 1000)} m`), [`1 cm stands for ${mc} ÷ ${v} km`], `${mc} ÷ ${v} = ${z}`, `1 cm stands for ${z} km = ${sep(z * 1000)} m`], got: `${sep(z * 1000)} m`, a: `${per} m`,
          why: `The ${v} km is shared between the ${mc} cm. So divide the real length by ${mc}, not ${mc} by ${v}.`, fix: [`${v} km = ${sep(v * 1000)} m`, `${sep(v * 1000)} ÷ ${mc} = ${per}, so 1 cm stands for ${per} m`] };
      },
    },
  });

  /* ---------- 6.10.04 ---------- */
  const norm = (v) => ((v % 360) + 360) % 360, b3 = (v) => String(norm(v)).padStart(3, '0') + '°';
  /** north line at P and a line to Q; the angle from north is marked (clockwise if t <= 180, else anticlockwise) */
  const bearing = (t, P, Q) => ({ w: 52, h: 42, alt: `A north line at ${P} and a line from ${P} to ${Q}. The angle between them is ${t <= 180 ? t : 360 - t} degrees, ${t <= 180 ? 'clockwise' : 'anticlockwise'} from north`, draw: (d) => {
    const k = t % 2 ? 8 : -8, s = t <= 180 ? Math.min(Math.max(t + k, 40), 140) : Math.max(Math.min(t + k, 320), 220), A = [26, 24], L = 17, B = [A[0] + L * Math.sin(s * RAD), A[1] - L * Math.cos(s * RAD)], g = t <= 180 ? s : 360 - s, m = (t <= 180 ? 90 - g / 2 : 90 + g / 2) * RAD;
    d.line(26, 24, 26, 7, { w: 0.4 }); d.poly([[25, 9], [26, 7], [27, 9]], { open: true, w: 0.4 }); lab(d, 'N', 26, 4.2);
    d.line(A[0], A[1], B[0], B[1], { w: 0.4 }); if (t <= 180) d.arc(A[0], A[1], 5, 90 - g, 90); else d.arc(A[0], A[1], 5, 90, 90 + g);
    lab(d, D(t <= 180 ? t : 360 - t), A[0] + 10 * Math.cos(m), A[1] - 9.5 * Math.sin(m));
    d.circle(A[0], A[1], 0.6, { fill: INK }); d.circle(B[0], B[1], 0.6, { fill: INK }); lab(d, '**' + P + '**', A[0] + (t <= 180 ? -3 : 3), A[1] + 2.5); lab(d, '**' + Q + '**', B[0] + (t <= 180 ? 3 : -3), B[1]);
  } });
  const two = (r) => r.shuffle(['A', 'B', 'C', 'P', 'Q', 'R', 'S', 'T']).slice(0, 2);
  play('6.10.04', {
    quick: {
      'three-figures': (r) => {
        const t = r.int(20, 89), [P, Q] = two(r);
        return { form: true, q: `What is the bearing of ${Q} from ${P}? ${NAC}`, a: b3(t), diagram: bearing(t, P, Q), x: [['two-figures', D(t), 'The angle is right, but a bearing always has three figures.'], ['measured-anticlockwise', b3(-t), `This is 360° − ${D(t)}, the angle going anticlockwise. Bearings go clockwise from north.`]],
          why: `The angle is ${D(t)} clockwise from north. Write it with three figures: ${b3(t)}.` };
      },
      'angle-on-the-left': (r) => {
        const g = r.not(30, 150, [90]), t = 360 - g, [P, Q] = two(r);
        return { q: `What is the bearing of ${Q} from ${P}? ${NAC}`, a: b3(t), diagram: bearing(t, P, Q), x: [['measured-anticlockwise', b3(g), `${D(g)} is anticlockwise from north. A bearing goes clockwise.`], g > 90 || r.chance(0.5) ? ['added-180', b3(180 + g), `This is 180° + ${D(g)}. A full turn is 360°, so work out 360° − ${D(g)}.`] : ['subtracted-from-180', b3(180 - g), `This is 180° − ${D(g)}. A full turn is 360°, so work out 360° − ${D(g)}.`]],
          why: `Go clockwise from north, the long way round: 360° − ${D(g)} = ${b3(t)}.` };
      },
      'compass-and-bearing': (r) => {
        const i = r.pick([1, 2, 3, 5, 6, 7]), up = r.chance(0.5), j = up ? m8(i + 1) || 6 : m8(i - 1) || 2, w = r.chance(0.5), o = 8 - i; if (j === o || j === i) return null;
        return w ? { q: `What is the bearing for ${WORD[i]}?`, a: b3(i * 45), x: [['measured-anticlockwise', b3(o * 45), `This is the angle anticlockwise from north. ${b3(o * 45)} is ${WORD[o]}.`], ['wrong-point', b3(j * 45), `This is ${WORD[j]}. Count in steps of 45° clockwise from north.`]],
          why: `Clockwise from north, ${WORD[i]} is ${pts(i)} round. ${i} × 45° = ${b3(i * 45)}.` }
          : { q: `Which direction is a bearing of ${b3(i * 45)}?`, a: cap(WORD[i]), x: [['measured-anticlockwise', cap(WORD[o]), `This goes anticlockwise from north. ${cap(WORD[o])} is ${b3(o * 45)}.`], ['wrong-point', cap(WORD[j]), `${cap(WORD[j])} is ${b3(j * 45)}. Count in steps of 45° clockwise from north.`]],
            why: `${i * 45}° ÷ 45° = ${pts(i)} clockwise from north. That is ${WORD[i]}.` };
      },
      'bearing-back': (r) => {
        const t = r.int(20, 340), lo = t < 180, [P, Q] = two(r), a = norm(t + 180), c = lo ? 180 - t : t - 90; if (new Set([a, 360 - t, c, t]).size < 4 || [90, 180, 270].includes(t) || c <= 0) return null;
        return { q: `The bearing of ${Q} from ${P} is ${b3(t)}.\nWhat is the bearing of ${P} from ${Q}?`, a: b3(a), x: [['subtracted-from-360', b3(360 - t), `This is 360° − ${b3(t)}. To turn round and face back, turn through 180°.`], lo ? ['subtracted-from-180', b3(c), `This is 180° − ${b3(t)}. Add 180° instead.`] : ['quarter-turn', b3(c), `This is ${b3(t)} − 90°. To face back you make a half turn, 180°.`]],
          why: `The way back is a half turn. ${b3(t)} ${lo ? '+' : '−'} 180° = ${b3(a)}.` };
      },
      'where-to-draw-north': (r) => {
        const [P, Q] = two(r);
        return { q: `You want to measure the bearing of ${Q} from ${P}.\nWhere do you draw the north line?`, a: `At ${P}`, x: [['at-the-other-end', `At ${Q}`, `This would give the bearing of ${P} from ${Q}.`], ['in-the-middle', `Halfway from ${P} to ${Q}`, 'The north line goes at the place you measure from.']], why: `“From ${P}” means you start at ${P}, so the north line goes there.` };
      },
      'distance-and-direction': (r) => {
        const S = r.pick([10000, 20000, 50000]), m = r.int(3, 12), v = (m * S) / 100000, i = r.pick([1, 2, 3, 5, 6, 7]), T = (x, j) => `${km(x)} ${WORD[j]}`; if (!Number.isInteger(v * 10)) return null;
        return { q: `A map has a scale of 1 : ${sep(S)}. A path is ${m} cm long on the map, on a bearing of ${b3(i * 45)}.\nHow far does the real path go, and in which direction?`, a: T(v, i), x: [['measured-anticlockwise', T(v, 8 - i), `The distance is right. ${cap(WORD[8 - i])} is ${b3((8 - i) * 45)}, because bearings go clockwise.`], ['wrong-cm-to-km', T(v * 10, i), `The direction is right. ${sep(m * S)} cm is ${sep(m * S / 100)} m, which is ${km(v)}.`]],
          why: `${m} × ${sep(S)} = ${sep(m * S)} cm = ${km(v)}. A bearing of ${b3(i * 45)} is ${WORD[i]}.` };
      },
    },
    spot: {
      'measured-anticlockwise': (r) => {
        const g = r.not(30, 150, [90]), [P, Q] = two(r);
        return { q: `Find the bearing of ${Q} from ${P}. ${NAC}`, diagram: bearing(360 - g, P, Q), lines: [maybe(r, `The angle between north and ${P + Q} is ${D(g)}`), ['Bearings are measured anticlockwise from north'], `Bearing = ${b3(g)}`], got: b3(g), a: b3(-g),
          why: 'Bearings are always measured **clockwise** from north.', fix: [`Clockwise from north: 360° − ${D(g)} = ${b3(-g)}`, `Bearing = ${b3(-g)}`] };
      },
      'two-figures': (r) => {
        const t = r.int(15, 89), [P, Q] = two(r);
        return { q: `Find the bearing of ${Q} from ${P}. ${NAC}`, diagram: bearing(t, P, Q), form: true, lines: ['Measure clockwise from north', maybe(r, `The angle is ${D(t)}`), [`The bearing is written ${D(t)}`]], got: D(t), a: b3(t),
          why: 'A bearing always has three figures. Put a zero at the front.', fix: ['Write it with three figures', `The bearing is written ${b3(t)}`] };
      },
      'back-uses-360': (r) => {
        const t = r.int(20, 340), [P, Q] = two(r), a = norm(t + 180); if ([90, 180, 270].includes(t)) return null;
        return { q: `The bearing of ${Q} from ${P} is ${b3(t)}.\nFind the bearing of ${P} from ${Q}.`, lines: [maybe(r, `You turn round to look back at ${P}`), [`The bearing back is 360° − ${b3(t)}`], `360° − ${D(t)} = ${D(360 - t)}`, `Bearing = ${b3(360 - t)}`], got: b3(360 - t), a: b3(a),
          why: `Looking back is a half turn. So ${t < 180 ? 'add' : 'subtract'} 180°.`, fix: [`${D(t)} ${t < 180 ? '+' : '−'} 180° = ${D(a)}`, `Bearing = ${b3(a)}`] };
      },
      'started-from-wrong-place': (r) => {
        const t = r.int(20, 160), [P, Q] = two(r); if (t === 90) return null;
        return { q: `Find the bearing of ${P} from ${Q}. ${NAC}`, diagram: bearing(t, P, Q), lines: [[`The bearing of ${P} from ${Q} starts at ${P}`], `The angle at ${P} is ${D(t)} clockwise from north`, `Bearing = ${b3(t)}`], got: b3(t), a: b3(t + 180),
          why: `“From ${Q}” means you start at ${Q}. This is the bearing of ${Q} from ${P}.`, fix: [`${Q} from ${P} is ${b3(t)}, so turn round 180°`, `Bearing = ${D(t)} + 180° = ${b3(t + 180)}`] };
      },
      'wrong-compass-point': (r) => {
        const i = r.pick([1, 3, 5, 7]), j = 8 - i;
        return { q: `${r.pick(['A ship sails', 'A plane flies', 'A path goes', 'A bird flies'])} on a bearing of ${b3(i * 45)}.\nWhich compass direction is this?`, lines: [`${i * 45}° ÷ 45° = ${pts(i)}`, [`${cap(pts(i))} clockwise from N: ${path(0, i, -1)}`], `Answer: ${PTS[j]}`], got: PTS[j], a: PTS[i],
          why: 'This counts anticlockwise. Clockwise from north goes towards the east first.', fix: [`${cap(pts(i))} clockwise from N: ${path(0, i, 1)}`, `Answer: ${PTS[i]}`] };
      },
    },
  });

  /* ---------- 6.10.05 ---------- */
  const GS = [
    { p: [[0, 0], [2, 0], [2, 1], [1, 1], [1, 3], [0, 3]], n: 'L-shape' }, { p: [[0, 0], [0, 2], [3, 2]], n: 'triangle' }, { p: [[1, 0], [2, 0], [2, 1], [3, 1], [3, 2], [0, 2], [0, 1], [1, 1]], n: 'T-shape' },
    { p: [[0, 0], [3, 0], [3, 2], [2, 2], [2, 1], [0, 1]], n: 'L-shape' }, { p: [[0, 0], [3, 0], [2, 2], [0, 2]], n: 'trapezium' }, { p: [[0, 0], [3, 0], [3, 2], [2, 2], [2, 1], [1, 1], [1, 2], [0, 2]], n: 'U-shape' }];
  const onGrid = (p, name, cols, rows) => ({ w: cols * 5 + 2, h: rows * 5 + 2, alt: `${name}, ${Math.max(...p.map((q) => q[0]))} squares wide and ${Math.max(...p.map((q) => q[1]))} squares tall, on a square grid`, draw: (d) => { d.grid(1, 1, cols * 5, rows * 5, 5); d.poly(p.map(([x, y]) => [1 + (x + 1) * 5, 1 + (rows - 1 - y) * 5]), { fill: FILL, w: 0.45 }); } });
  const by = (a, b) => `${n(a)} cm by ${n(b)} cm`, ok1 = (...v) => v.every((x) => Number.isInteger(Math.round(x * 100) / 10));
  play('6.10.05', {
    quick: {
      'enlarge-rectangle': (r) => {
        const a = r.int(2, 9), b = r.not(2, 9, [a]), k = r.pick([2, 3, 4, 5]), one = r.chance(0.5); if (a === 2 && k === 2 || b === 2 && k === 2) return null;
        return { q: `A rectangle is ${by(a, b)}. It is enlarged by scale factor ${k}.\nWhat size is the new rectangle?`, a: by(a * k, b * k), x: [['added', by(a + k, b + k), `This adds ${k} to each side. Enlarging means you multiply.`], ['one-side-only', one ? by(a * k, b) : by(a, b * k), `Only one side has been multiplied. Multiply **every** length by ${k}.`]],
          why: `Multiply every length by ${k}. ${a} × ${k} = ${a * k} and ${b} × ${k} = ${b * k}.` };
      },
      'find-scale-factor': (r) => {
        const a = r.int(2, 6), b = a * r.pick([1.5, 2, 3]), k = r.int(2, 6), A = a * k, B = b * k, w = A / b; if (!Number.isInteger(b) || !ok1(w) || w === k || A - a === k || w === A - a) return null;
        return { q: `Rectangle P is ${by(a, b)}. Rectangle Q is ${by(A, B)}.\nQ is an enlargement of P. What is the scale factor?`, a: String(k), x: [['subtracted', String(A - a), `This is ${A} − ${a}. A scale factor multiplies, so divide.`], ['wrong-sides', n(w), `This is ${A} ÷ ${b}. Those sides do not match. Compare the two shorter sides.`]],
          why: `Use matching sides: ${A} ÷ ${a} = ${k}. Check: ${b} × ${k} = ${B}.` };
      },
      'missing-side': (r) => {
        const a = r.int(2, 8), b = r.not(2, 9, [a]), k = r.pick([1.5, 2, 2.5, 3, 4]), A = a * k, B = b * k, g = b + (A - a); if (!Number.isInteger(A) || A === b || g === B || k === B || k === g || Math.abs(g - B) < 1) return null;
        return { q: `Rectangles P and Q are similar. P is ${by(a, b)}. The side of Q that matches ${a} cm is ${n(A)} cm.\nHow long is the other side of Q?`, a: `${n(B)} cm`, x: [['added', `${n(g)} cm`, `This adds ${n(A - a)} cm. Similar shapes are multiplied, not added to.`], r.chance(0.35) ? ['stopped-early', `${n(k)} cm`, `This is the scale factor. Now multiply ${b} cm by it.`] : ['multiplied-the-wrong-side', `${n(A * k)} cm`, `This multiplies ${n(A)} by ${n(k)}. Multiply the other side of P, ${b} cm.`]],
          why: `Scale factor = ${n(A)} ÷ ${a} = ${n(k)}. ${b} × ${n(k)} = ${n(B)}, so ${n(B)} cm.` };
      },
      'angles-stay-the-same': (r) => {
        const g = r.int(25, 85), k = r.pick([2, 3, 4]), s = r.pick(['triangle', 'parallelogram', 'kite']); if (g * k >= 175) return null;
        return { q: `One angle in a ${s} is ${D(g)}. The ${s} is enlarged by scale factor ${k}.\nHow big is the matching angle in the new ${s}?`, a: D(g), x: [['multiplied-the-angle', D(g * k), `The lengths are multiplied by ${k}, but the angles do not change.`], ['added-to-the-angle', D(g + k), 'Enlarging does not change the angles.']], why: 'Enlarging changes the lengths but not the angles. The shape stays the same shape.' };
      },
      'which-is-similar': (r) => {
        const a = r.int(2, 6), b = r.int(a + 1, 9), k = r.pick([2, 3, 4, 5]), e = r.int(2, 6), j = r.pick([2, 3, 4].filter((v) => v !== k)); if ((a + e) * b === (b + e) * a) return null;
        return { q: `Which rectangle is similar to one that is ${by(a, b)}?`, a: by(a * k, b * k), x: [['added', by(a + e, b + e), `${e} cm was added to each side. Similar shapes are made by multiplying.`], ['different-scale-factors', by(a * j, b * k), `${a} was multiplied by ${j}, but ${b} was multiplied by ${k}. Both must use the same scale factor.`]],
          why: `${a} × ${k} = ${a * k} and ${b} × ${k} = ${b * k}. Both sides use scale factor ${k}.` };
      },
      'which-enlargement': (r) => {
        const G0 = r.pick(GS), W = Math.max(...G0.p.map((q) => q[0])), G = { n: G0.n, p: r.chance(0.5) ? G0.p : G0.p.map((q) => [W - q[0], q[1]]) }, H = Math.max(...G.p.map((q) => q[1])), S = (x, y) => onGrid(G.p.map((q) => [q[0] * x, q[1] * y]), cap(G.n), 2 * W + 2, 2 * H + 2);
        return { q: `Which picture shows this ${G.n} enlarged by scale factor 2?`, a: 'Every length is doubled', diagram: onGrid(G.p, cap(G.n), W + 2, H + 2), pics: [S(2, 2), S(2, 1), S(1, 2)], x: [['only-wider', 'Only the width is doubled', 'The width is doubled, but the height is not. Every length must be doubled.'], ['only-taller', 'Only the height is doubled', 'The height is doubled, but the width is not. Every length must be doubled.']],
          why: `Scale factor 2 doubles every length. ${W} squares wide becomes ${2 * W}, and ${H} squares tall becomes ${2 * H}.` };
      },
    },
    spot: {
      'added': (r) => {
        const a = r.int(2, 9), b = r.not(2, 9, [a]), k = r.pick([2, 3, 4, 5]); if (k === 2 && (a === 2 || b === 2)) return null;
        return { q: `A rectangle is ${by(a, b)}. It is enlarged by scale factor ${k}.\nFind its new size.`, lines: [[`Scale factor ${k} means add ${k} cm to each side`], ...r.shuffle([`${a} + ${k} = ${a + k}`, `${b} + ${k} = ${b + k}`]), `New size: ${by(a + k, b + k)}`], got: by(a + k, b + k), a: by(a * k, b * k),
          why: 'A scale factor tells you what to **multiply** every length by.', fix: [`${a} × ${k} = ${a * k} and ${b} × ${k} = ${b * k}`, `New size: ${by(a * k, b * k)}`] };
      },
      'one-side-only': (r) => {
        const a = r.int(2, 9), b = r.not(2, 9, [a]), k = r.pick([2, 3, 4, 5]);
        return { q: `A rectangle is ${by(a, b)}. It is enlarged by scale factor ${k}.\nFind its new size.`, lines: [...r.shuffle([`${a} × ${k} = ${a * k}`, [`The ${b} cm side stays the same`]]), `New size: ${by(a * k, b)}`], got: by(a * k, b), a: by(a * k, b * k),
          why: `Every length must be multiplied by ${k}. If not, the shape is stretched.`, fix: [`${b} × ${k} = ${b * k}`, `New size: ${by(a * k, b * k)}`] };
      },
      'subtracted-for-scale-factor': (r) => {
        const a = r.int(2, 8), b = r.not(2, 9, [a]), k = r.pick([2, 3, 4]), A = a * k, d = A - a; if (d === k || A === b) return null;
        return { q: `Rectangles P and Q are similar. P is ${by(a, b)}. The side of Q that matches ${a} cm is ${A} cm.\nFind the other side of Q.`, lines: [maybe(r, `${a} cm matches ${A} cm`), [`Scale factor = ${A} − ${a}`], `= ${d}`, `Other side = ${b} × ${d} = ${b * d} cm`], got: `${b * d} cm`, a: `${b * k} cm`,
          why: 'Divide to find the scale factor: new length ÷ old length.', fix: [`Scale factor = ${A} ÷ ${a} = ${k}`, `Other side = ${b} × ${k} = ${b * k} cm`] };
      },
      'similar-by-adding': (r) => {
        const a = r.int(2, 8), b = r.not(2, 9, [a]), k = r.pick([1.5, 2, 2.5, 3]), A = a * k, d = A - a; if (!Number.isInteger(A) || A === b || b + d === b * k) return null;
        return { q: `Rectangles P and Q are similar. P is ${by(a, b)}. The side of Q that matches ${a} cm is ${n(A)} cm.\nFind the other side of Q.`, lines: [`From ${a} cm to ${n(A)} cm is ${n(d)} cm more`, [`So the other side is ${n(d)} cm more too`], `${b} + ${n(d)} = ${n(b + d)}, so ${n(b + d)} cm`], got: `${n(b + d)} cm`, a: `${n(b * k)} cm`,
          why: 'In similar shapes the sides are multiplied by the same number. You do not add the same amount.', fix: [`Scale factor = ${n(A)} ÷ ${a} = ${n(k)}`, `${b} × ${n(k)} = ${n(b * k)}, so ${n(b * k)} cm`] };
      },
      'angle-multiplied': (r) => {
        const g = r.int(25, 85), a = r.int(3, 9), k = r.pick([2, 3, 4]); if (g * k >= 175) return null;
        return { q: `A triangle has a side of ${a} cm and an angle of ${D(g)}. It is enlarged by scale factor ${k}.\nFind the new side and the new angle.`, lines: [`New side = ${a} × ${k} = ${a * k} cm`, maybe(r, 'The new triangle is similar to the old one'), ['The angle is multiplied by the scale factor too'], `Answer: ${a * k} cm and ${D(g * k)}`], got: `${a * k} cm and ${D(g * k)}`, a: `${a * k} cm and ${D(g)}`,
          why: 'Enlarging changes the lengths, but the angles stay the same.', fix: [`The angle stays ${D(g)}`, `Answer: ${a * k} cm and ${D(g)}`] };
      },
    },
  });
})();
