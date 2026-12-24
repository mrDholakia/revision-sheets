/* Unstuck. Copyright (c) 2026 Mr Dholakia. All rights reserved. See LICENSE. */
/* Practice paper questions: 11+ main paper, slots E21 to E26. */
(function () {
  const RS = window.RS, F = RS.fmt, { iso, RED, SHADE } = RS.PK, M = F.MINUS;
  const LINE = [178, 187, 198], HEAD = [235, 240, 245];
  const sum = (l) => l.reduce((a, b) => a + b, 0), up = (l) => l.slice().sort((a, b) => a - b), N = (v) => F.n(v, { sep: v >= 10000 });
  const until = (make) => { for (let i = 0; i < 20000; i++) { const v = make(); if (v) return v; } throw new Error('no version found'); };
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i), distinct = (l) => new Set(l).size === l.length;
  const and = (l) => l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1];
  const box = (d, x, y, w, h, o = {}) => d.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], Object.assign({ w: 0.35 }, o));
  const isPrime = (n) => n > 1 && range(2, Math.floor(Math.sqrt(n))).every((k) => k < 2 || k >= n || n % k), isSquare = (n) => Number.isInteger(Math.sqrt(n));
  /** a table. rows: lists of text; '' leaves a gap; [text] is a red answer. The first row and first column are shaded */
  const table = (cols, rows, rh = 7.5) => ({ w: sum(cols) + 1, h: rows.length * rh + 1, draw(d) {
    rows.forEach((row, i) => { let x = 0.5; row.forEach((t, j) => {
      const ans = Array.isArray(t), dark = !i || !j, s = ans ? t[0] : t; box(d, x, 0.5 + i * rh, cols[j], rh, { w: 0.25, fill: dark ? HEAD : undefined });
      if (s) d.text(s, j ? x + cols[j] / 2 : x + 2.5, 0.5 + (i + 0.5) * rh, { size: 9.5, bold: dark || ans, align: j ? 'center' : 'left', color: ans ? RED : undefined }); x += cols[j];
    }); });
  } });

  /* ---------- E21 Averages (5) ---------- */
  RS.paperQ('E21', 'game-scores', (r) => {
    const name = r.name(), s = until(() => {
      const v = Array.from({ length: 6 }, () => r.int(4, 19)), u = up(v), t = sum(v);
      if (new Set(v).size !== 5 || t % 6 || u[2] === u[3] || (u[2] + u[3]) % 2 || v.every((x, i) => x === u[i])) return null;
      const mode = u.find((x, i) => x === u[i + 1]), med = (u[2] + u[3]) / 2, mean = t / 6;
      return distinct([mode, med, mean]) && mean >= 7 && mean <= 15 && { v, u, t, mode, med, mean };
    });
    const go = r.pick([-1, 0, 1]), next = s.mean + go * r.int(3, 5), word = ['goes down', 'stays the same', 'goes up'][go + 1];
    return { q: `${name} plays a computer game 6 times. Here are the scores.\n${s.v.join('        ')}`, parts: [
      { t: ['5.14.01'], q: 'What is the mode?', marks: 1, space: 0, a: String(s.mode), note: `${s.mode} is the only score that appears twice.` },
      { t: ['5.14.02'], q: 'What is the median?', marks: 1, space: 8, a: String(s.med), w: [['B1', `In order: ${s.u.join(', ')}. Halfway between ${s.u[2]} and ${s.u[3]} is ${s.med}`]] },
      { t: ['5.14.03'], q: 'Work out the mean.', marks: 2, space: 16, a: String(s.mean), w: [['M1', `Adds the scores and divides by 6: ${s.t} ÷ 6`], ['A1', `= ${s.mean}`]], note: 'Allow one adding slip for M1.' },
      { t: ['5.14.03'], needs: [2], q: `In the next game, the score is ${next}. Does the mean go up, go down or stay the same? Give a reason.`, marks: 1, space: 14, line: false, a: `It ${word}, because ${next} is ${go > 0 ? 'more than' : go < 0 ? 'less than' : 'equal to'} the mean of ${s.mean}.`, note: 'The reason is needed. Follow through from their mean in part (c). Accept a correct new mean as the reason.' },
    ] };
  });

  RS.paperQ('E21', 'five-parcels', (r) => {
    const s = until(() => {
      const m = r.int(5, 11), a = [r.int(2, 16), r.int(2, 16), r.int(2, 16)], x = 4 * m - sum(a), m5 = m + r.pick([-1, 1, 2]), y = 5 * m5 - 4 * m, all = [...a, x, y];
      const o = up(all); return x >= 2 && x <= 18 && y >= 2 && y <= 20 && distinct([...all, m, m5]) && (y === o[0] || y === o[4]) && !all.includes(o[4] - o[0]) && { m, a, x, m5, y, lo: o[0], hi: o[4] };
    });
    return { q: `Four parcels have a mean mass of ${s.m} kg.`, parts: [
      { t: ['5.14.06'], q: 'What is the total mass of the four parcels?', marks: 1, space: 0, unit: 'kg', a: `${4 * s.m} kg`, w: [['B1', `4 × ${s.m}`]] },
      { t: ['5.14.06'], needs: [0], q: `Three of the parcels have masses of ${s.a[0]} kg, ${s.a[1]} kg and ${s.a[2]} kg. What is the mass of the fourth parcel?`, marks: 1, space: 10, unit: 'kg', a: `${s.x} kg`, w: [['B1', `${4 * s.m} ${M} ${sum(s.a)}`]], note: 'Follow through from their total in part (a).' },
      { t: ['5.14.06'], needs: [0], q: `A fifth parcel arrives. The mean mass of all five parcels is ${s.m5} kg. What is the mass of the fifth parcel?`, marks: 2, space: 17, unit: 'kg', a: `${s.y} kg`, w: [['M1', `New total: 5 × ${s.m5} = ${5 * s.m5}`], ['A1', `${5 * s.m5} ${M} ${4 * s.m} = ${s.y}`]], note: 'Follow through from their total in part (a).' },
      { t: ['5.14.04'], needs: [1, 2], q: 'Work out the range of the masses of the five parcels.', marks: 1, space: 0, unit: 'kg', a: `${s.hi - s.lo} kg`, w: [['B1', `${s.hi} ${M} ${s.lo}`]], note: 'Follow through from their answers to parts (b) and (c).' },
    ] };
  });

  RS.paperQ('E21', 'cousins-ages', (r) => {
    const s = until(() => {
      const a = r.int(2, 6), c = a + r.int(3, 6), e = c + r.int(4, 8), d = r.int(c + 1, e - 1), t = 2 * a + c + d + e;
      return t % 5 === 0 && distinct([a, c, d, e, t / 5, e - a]) && { a, c, d, e, t, m: t / 5 };
    });
    const row = () => ({ w: 5 * 22 + 1, h: 12, draw(d) { [s.a, s.a, s.c, s.d, s.e].forEach((v, i) => { const gap = i === 1 || i === 3; box(d, 0.5 + i * 22, 0.5, 18, 11, { fill: gap ? undefined : HEAD }); if (!gap) d.text(String(v), 9.5 + i * 22, 6, { size: 12, bold: true }); }); } });
    return { q: 'These are the ages of five cousins, in years. They are in order, youngest first. Two ages are missing.', diagram: row(), parts: [
      { t: ['5.14.02'], q: 'What is the median age?', marks: 1, space: 0, a: String(s.c), note: 'The ages are in order, so it is the middle one.' },
      { t: ['5.14.04'], q: 'What is the range of the ages?', marks: 1, space: 0, a: String(s.e - s.a), w: [['B1', `${s.e} ${M} ${s.a}`]] },
      { t: ['5.14.01'], q: `The mode is ${s.a}. Write down the age of the second cousin.`, marks: 1, space: 0, a: String(s.a), note: `The mode is the most common age, so ${s.a} must appear twice.` },
      { t: ['5.14.06'], needs: [2], q: `The mean age is ${s.m}. Work out the age of the fourth cousin.`, marks: 2, space: 17, a: String(s.d), w: [['M1', `Total of the ages: 5 × ${s.m} = ${s.t}`], ['A1', `${s.t} ${M} ${s.a} ${M} ${s.a} ${M} ${s.c} ${M} ${s.e} = ${s.d}`]], note: 'Follow through from their answer to part (c).' },
    ] };
  });

  /* ---------- E22 Symmetry and 3D shapes (3) ---------- */
  /* letters as lines in a box 2 wide and 2.6 high, with their number of lines of symmetry */
  const LETTER = {
    H: [2, [[0, 0], [0, 2.6]], [[2, 0], [2, 2.6]], [[0, 1.3], [2, 1.3]]], X: [2, [[0, 0], [2, 2.6]], [[2, 0], [0, 2.6]]],
    A: [1, [[0, 2.6], [1, 0], [2, 2.6]], [[0.4, 1.56], [1.6, 1.56]]], T: [1, [[0, 0], [2, 0]], [[1, 0], [1, 2.6]]], V: [1, [[0, 0], [1, 2.6], [2, 0]]], Y: [1, [[0, 0], [1, 1.3], [2, 0]], [[1, 1.3], [1, 2.6]]], M: [1, [[0, 2.6], [0, 0], [1, 1.5], [2, 0], [2, 2.6]]], E: [1, [[1.7, 0], [0, 0], [0, 2.6], [1.7, 2.6]], [[0, 1.3], [1.4, 1.3]]],
    N: [0, [[0, 2.6], [0, 0], [2, 2.6], [2, 0]]], Z: [0, [[0, 0], [2, 0], [0, 2.6], [2, 2.6]]], F: [0, [[1.7, 0], [0, 0], [0, 2.6]], [[0, 1.2], [1.4, 1.2]]], L: [0, [[0, 0], [0, 2.6], [1.5, 2.6]]],
  };
  RS.paperQ('E22', 'shade-the-squares', (r) => {
    const z = 5.5, orbit = ([x, y]) => [[x, y], [5 - x, y], [x, 5 - y], [5 - x, 5 - y]], key = (c) => c.join();
    const s = until(() => {
      const base = r.shuffle(range(0, 8).map((i) => [i % 3, Math.floor(i / 3)])).slice(0, 3), on = base.flatMap((c) => r.shuffle(orbit(c)).slice(0, r.int(1, 3)));
      const add = base.flatMap(orbit).filter((c) => !on.some((o) => key(o) === key(c)));
      return add.length >= 4 && add.length <= 6 && new Set(on.map(([x, y]) => (x > 2) + '' + (y > 2))).size >= 3 && { on, add };
    });
    const g = (done) => ({ w: 6 * z + 6, h: 6 * z + 6, draw(d) {
      for (const [x, y] of s.on) box(d, 3 + x * z, 3 + y * z, z, z, { fill: [150, 166, 184], w: 0.1 }); if (done) for (const [x, y] of s.add) box(d, 3 + x * z, 3 + y * z, z, z, { fill: [232, 150, 150], w: 0.1 });
      for (let i = 0; i <= 6; i++) { d.line(3 + i * z, 3, 3 + i * z, 3 + 6 * z, { color: [120, 130, 145], w: 0.25 }); d.line(3, 3 + i * z, 3 + 6 * z, 3 + i * z, { color: [120, 130, 145], w: 0.25 }); }
      const c = 3 + 3 * z; d.line(c, 0, c, 6 * z + 6, { dash: true, w: 0.7 }); d.line(0, c, 6 * z + 6, c, { dash: true, w: 0.7 });
    } });
    const want = r.pick([0, 2]), of = (k) => Object.keys(LETTER).filter((l) => LETTER[l][0] === k), ask = r.pick(of(want));
    const list = r.shuffle([ask, ...r.shuffle(of(1)).slice(0, want ? 2 : 3), ...(want ? r.shuffle(of(0)).slice(0, 2) : [r.pick(of(2))])]);
    const row = { w: 104, h: 13, draw(d) { list.forEach((l, i) => LETTER[l].slice(1).forEach((ln) => ln.slice(1).forEach((q, k) => d.line(3 + i * 22 + ln[k][0] * 4, 1.3 + ln[k][1] * 4, 3 + i * 22 + q[0] * 4, 1.3 + q[1] * 4, { w: 1 })))); } };
    return { parts: [
      { t: ['5.05.02'], own: true, q: `Shade **${s.add.length}** more squares so that both dashed lines are lines of symmetry.`, marks: 2, space: 0, line: false, diagram: g(false), ad: g(true), a: 'As drawn. The new squares are red.', w: [['B2', `All ${s.add.length} squares correct and no others`], ['', `Give B1 for at least ${Math.ceil(s.add.length / 2)} correct squares, with no more than one wrong`]] },
      { t: ['5.05.01'], own: true, q: want ? 'Which of these letters has exactly two lines of symmetry?' : 'Which of these letters has no lines of symmetry?', marks: 1, space: 0, diagram: row, a: ask, note: want ? 'One line goes down the middle and one goes across the middle.' : `If you fold ${ask} in half, the two halves never match.` },
    ] };
  });

  /* solids: corners as [x, y], edges as pairs, hidden edges in hid */
  const SOLID = {
    'Triangular prism': { fev: [5, 9, 6], p: [[0, 25], [20, 25], [10, 8], [18, 18], [38, 18], [28, 1]], e: [[0, 1], [1, 2], [0, 2], [1, 4], [4, 5], [2, 5]], hid: [[0, 3], [3, 4], [3, 5]] },
    'Square pyramid': { fev: [5, 8, 5], p: [[0, 25], [24, 25], [36, 17], [12, 17], [18, 0]], e: [[0, 1], [1, 2], [0, 4], [1, 4], [2, 4]], hid: [[0, 3], [3, 2], [3, 4]] },
    Cuboid: { fev: [6, 12, 8], p: [[0, 25], [25, 25], [25, 9], [0, 9], [11, 17], [36, 17], [36, 1], [11, 1]], e: [[0, 1], [1, 2], [2, 3], [3, 0], [1, 5], [2, 6], [3, 7], [5, 6], [6, 7]], hid: [[0, 4], [4, 5], [4, 7]] },
    'Triangular pyramid': { fev: [4, 6, 4], p: [[0, 21], [25, 25], [36, 15], [18, 0]], e: [[0, 1], [1, 2], [0, 3], [1, 3], [2, 3]], hid: [[0, 2]] },
  };
  RS.paperQ('E22', 'faces-and-edges', (r) => {
    const two = r.shuffle(Object.keys(SOLID)).slice(0, 2), show = two.map(() => r.int(0, 2)), HD = ['Faces', 'Edges', 'Vertices (corners)'], c = [50, 22, 22, 38];
    const rows = (done) => [['Solid', ...HD], ...two.map((k, i) => [k, ...SOLID[k].fev.map((v, j) => (j === show[i] ? String(v) : done ? [String(v)] : ''))])];
    const t1 = table(c, rows(false)), pic = { w: t1.w, h: 30 + t1.h, draw(d) {
      two.forEach((k, i) => { const S = SOLID[k], x = 14 + i * 62, ln = (o) => ([a, b]) => d.line(x + S.p[a][0], 1 + S.p[a][1], x + S.p[b][0], 1 + S.p[b][1], o); S.hid.forEach(ln({ dash: true, w: 0.3, color: [110, 120, 135] })); S.e.forEach(ln({ w: 0.5 })); });
      rows(false).forEach((row, i) => { let x = 0.5; row.forEach((t, j) => { box(d, x, 30.5 + i * 7.5, c[j], 7.5, { w: 0.25, fill: !i || !j ? HEAD : undefined }); if (t) d.text(t, j ? x + c[j] / 2 : x + 2.5, 34.25 + i * 7.5, { size: 9.5, bold: !i || !j, align: j ? 'center' : 'left' }); x += c[j]; }); });
    } };
    const [n, end] = r.pick([[5, 'pentagons'], [6, 'hexagons'], [8, 'octagons']]), q = r.pick([0, 2]);
    return { parts: [
      { t: ['5.07.01'], own: true, q: 'Here are two solids. Complete the table.', marks: 2, space: 0, line: false, diagram: pic, ad: table(c, rows(true)), a: two.map((k) => `${k}: ${SOLID[k].fev[0]} faces, ${SOLID[k].fev[1]} edges, ${SOLID[k].fev[2]} vertices`).join('; '), w: two.map((k) => ['B1', `Both numbers correct for the ${k.toLowerCase()}`]) },
      { t: ['5.07.01'], own: true, q: `A prism has ends that are ${end}. How many ${q ? 'vertices (corners)' : 'faces'} does the prism have?`, marks: 1, space: 0, a: String(q ? 2 * n : n + 2), w: [['B1', q ? `${n} at each end: 2 × ${n}` : `2 ends and ${n} faces round the sides: 2 + ${n}`]] },
    ] };
  });

  /* every way to join 6 squares (turned or flipped copies count once), sorted by whether they fold into a cube */
  let HEX = null;
  const flips = (c) => { let p = c; const out = []; for (let i = 0; i < 8; i++) { p = i === 4 ? p.map(([x, y]) => [-x, y]) : p.map(([x, y]) => [-y, x]); const a = Math.min(...p.map((q) => q[0])), b = Math.min(...p.map((q) => q[1])); out.push(p.map(([x, y]) => [x - a, y - b]).sort((u, v) => u[0] - v[0] || u[1] - v[1])); } return out; };
  const folds = (c) => { // roll a cube over the squares: a net touches six different faces
    const has = new Set(c.map(String)), seen = new Set(), got = new Set(), neg = (v) => v.map((x) => -x);
    const go = ([x, y], down, right, front) => { seen.add(x + ',' + y); got.add(String(down.map((v) => v + 0))); for (const [dx, dy, D, R, B] of [[1, 0, right, neg(down), front], [-1, 0, neg(right), down, front], [0, 1, front, right, neg(down)], [0, -1, neg(front), right, down]]) { const k = [x + dx, y + dy]; if (has.has(String(k)) && !seen.has(String(k))) go(k, D, R, B); } };
    go(c[0], [0, 0, 1], [1, 0, 0], [0, 1, 0]); return got.size === 6;
  };
  const hexes = () => {
    if (HEX) return HEX; let set = [[[0, 0]]];
    for (let n = 1; n < 6; n++) { const next = new Map(); for (const c of set) for (const [x, y] of c) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = [x + dx, y + dy]; if (c.some((p) => p[0] === q[0] && p[1] === q[1])) continue; const f = flips([...c, q]).sort((a, b) => (JSON.stringify(a) < JSON.stringify(b) ? -1 : 1))[0]; next.set(JSON.stringify(f), f); } set = [...next.values()]; }
    const block = (c) => c.some(([x, y]) => [[1, 0], [0, 1], [1, 1]].every(([a, b]) => c.some((p) => p[0] === x + a && p[1] === y + b)));
    return (HEX = { all: set, yes: set.filter(folds), no: set.filter((c) => !folds(c) && !block(c)) }); // no: without 2 by 2 blocks, which are too easy to spot
  };
  RS.PKhex = hexes;
  RS.paperQ('E22', 'nets-of-a-cube', (r) => {
    const H = hexes(), size = (c, k) => Math.max(...c.map((p) => p[k])) + 1, lay = (c) => r.pick(flips(c).filter((f) => size(f, 0) <= 5 && size(f, 1) <= 4));
    const small = (c) => Math.min(size(c, 0), size(c, 1)) <= 4 && Math.max(size(c, 0), size(c, 1)) <= 5;
    const good = r.shuffle(H.yes.filter(small)).slice(0, 2), row = (c) => Math.max(...c.flatMap(([x, y]) => [[1, 0], [0, 1]].map(([a, b]) => { let k = 1; while (c.some((p) => p[0] === x + k * a && p[1] === y + k * b)) k++; return k; }))),
      bad = r.shuffle([3, 4, 5]).slice(0, 2).map((k) => r.pick(H.no.filter((c) => small(c) && (k === 3 ? row(c) <= 3 : row(c) === k)))), S = // two wrong nets that fail in different ways: five in a row, four in a row or a bent shape
      r.shuffle([...good.map((c) => [lay(c), true]), ...bad.map((c) => [lay(c), false])]);
    const z = 5, h = Math.max(...S.map(([c]) => size(c, 1))) * z, dia = { w: 152, h: h + 8, draw(d) { S.forEach(([c], i) => { const w = size(c, 0) * z, hh = size(c, 1) * z, x0 = 19 + i * 38 - w / 2, y0 = 0.5 + (h - hh) / 2; for (const [x, y] of c) box(d, x0 + x * z, y0 + y * z, z, z, { fill: SHADE, w: 0.4 }); d.text('ABCD'[i], 19 + i * 38, h + 5, { size: 10, bold: true }); }); } };
    const out = S.flatMap(([, ok], i) => (ok ? [] : ['ABCD'[i]])), e = r.int(4, 15), thing = r.pick(['straws', 'sticks', 'pieces of wire']);
    return { parts: [
      { t: ['5.07.03'], own: true, q: 'Each of these shapes is made from 6 equal squares. Two of them will **not** fold up to make a cube. Write their letters.', marks: 2, space: 0, lines: ['Letters'], diagram: dia, a: `${out[0]} and ${out[1]}`, w: [['B2', 'B1 for each correct letter']], note: `When ${out[0]} and ${out[1]} are folded, some squares overlap and part of the cube is left open. Take off 1 mark for each extra letter.` },
      { t: ['5.07.01'], own: true, q: `${r.name()} makes a model of a cube from ${thing}. Each edge is ${e} cm long. Work out the total length of all the edges.`, marks: 1, space: 0, unit: 'cm', a: `${12 * e} cm`, w: [['B1', `A cube has 12 edges: 12 × ${e}`]] },
    ] };
  });

  /* ---------- E23 Missing numbers and formulas (4) ---------- */
  RS.paperQ('E23', 'function-machines', (r) => {
    const s = until(() => {
      const a = r.int(3, 8), b = r.int(2, 9), sg = r.sign(), first = r.chance(0.35), f = (x) => (first ? (x + sg * b) * a : x * a + sg * b), x = r.int(4, 11), y = r.int(6, 14);
      const c = r.int(3, 7), k = r.nz(-8, 8), u = r.int(2, 5), v = u + r.int(2, 4);
      return a !== c && Math.abs(k) !== b && b !== a && x + sg * b > 0 && y + sg * b > 1 && c * u + k > 2 && distinct([x, y, f(x), f(y), a, b]) && { a, b, sg, first, f, x, y, c, k, u, v };
    });
    const t1 = `× ${s.a}`, t2 = `${s.sg > 0 ? '+' : M} ${s.b}`, back = `${s.sg > 0 ? M : '+'} ${s.b}`, steps = s.first ? [t2, t1] : [t1, t2];
    const mach = (list, ans) => ({ w: 128, h: 13, draw(d) {
      const y = 6.5, arrow = (x0, x1) => { d.line(x0, y, x1, y, { w: 0.4 }); d.line(x1 - 2, y - 1.3, x1, y, { w: 0.4 }); d.line(x1 - 2, y + 1.3, x1, y, { w: 0.4 }); };
      d.text('Input', 1, y, { size: 10, align: 'left' }); arrow(13, 25); box(d, 26, 1, 26, 11, { fill: HEAD }); arrow(53, 69); box(d, 70, 1, 26, 11, { fill: list[1] ? HEAD : undefined }); arrow(97, 109); d.text('Output', 111, y, { size: 10, align: 'left' });
      d.text(list[0], 39, y, { size: 11, bold: true }); if (list[1]) d.text(list[1], 83, y, { size: 11, bold: true, color: ans ? RED : undefined });
    } });
    const [st1, st2] = steps, mid = s.first ? s.x + s.sg * s.b : s.x * s.a, out = s.f(s.y), un = s.first ? out / s.a : s.y * s.a, end = `${s.k > 0 ? '+' : M} ${Math.abs(s.k)}`;
    return { q: 'Here is a function machine.', diagram: mach(steps), parts: [
      { t: ['6.04.02'], q: `The input is ${s.x}. What is the output?`, marks: 1, space: 0, a: String(s.f(s.x)), w: [['B1', `${s.x} ${st1} = ${mid}, then ${mid} ${st2} = ${s.f(s.x)}`]] },
      { t: ['6.04.03', '6.04.02'], q: `The output is ${out}. What is the input?`, marks: 2, space: 14, a: String(s.y), w: [['M1', `Works backwards: ${out} ${s.first ? `÷ ${s.a}` : back} = ${un}`], ['A1', `${un} ${s.first ? back : `÷ ${s.a}`} = ${s.y}`]] },
      { t: ['6.04.02'], own: true, pre: 'The second step of this machine is missing.', q: `When the input is ${s.u}, the output is ${s.c * s.u + s.k}. When the input is ${s.v}, the output is ${s.c * s.v + s.k}. What is the second step?`, marks: 1, space: 0, diagram: mach([`× ${s.c}`, '']), a: end, w: [['B1', `${s.u} × ${s.c} = ${s.c * s.u} and ${s.v} × ${s.c} = ${s.c * s.v}, so the second step is ${end}`]], note: `Accept “${s.k > 0 ? 'add' : 'subtract'} ${Math.abs(s.k)}”${s.k > 0 ? '' : ` or “take away ${Math.abs(s.k)}”`}.` },
    ] };
  });

  const SHAPE = {
    star: (d, x, y, o) => d.poly(range(0, 9).map((i) => { const a = (-90 + 36 * i) * Math.PI / 180, q = i % 2 ? 1.45 : 3.5; return [x + q * Math.cos(a), y + q * Math.sin(a)]; }), o),
    circle: (d, x, y, o) => d.circle(x, y, 2.9, o), triangle: (d, x, y, o) => d.poly([[x, y - 3.1], [x + 3.4, y + 2.7], [x - 3.4, y + 2.7]], o), square: (d, x, y, o) => box(d, x - 2.7, y - 2.7, 5.4, 5.4, o),
  };
  RS.paperQ('E23', 'shape-sums', (r) => {
    const [A, B, C] = r.shuffle(Object.keys(SHAPE)), n = r.pick([3, 4]), minus = r.chance(0.4);
    const [a, b, c] = until(() => { const v = [r.int(4, 12), r.int(3, 15), r.int(5, 16)]; return distinct(v) && (!minus || v[0] - v[1] > 1) && v; });
    const eqs = [[Array(n).fill(A), '+', n * a], [[A, B], minus ? M : '+', minus ? a - b : a + b], [[C, C, B], '+', 2 * c + b]];
    const z = n === 4 ? 11 : 13; // mm from shape to shape
    const dia = { w: n * z + 16, h: 31, draw(d) { eqs.forEach(([l, op, t], i) => { const y = 5 + i * 10.5, x0 = 4 + (n - l.length) * z; l.forEach((k, j) => { SHAPE[k](d, x0 + j * z, y, { fill: SHADE, w: 0.4 }); if (j) d.text(op, x0 + j * z - z / 2, y, { size: 12 }); }); d.text('=', x0 + l.length * z - z / 2 + 0.5, y, { size: 12 }); d.text(String(t), x0 + l.length * z + 5 - z / 2, y, { size: 12, align: 'left' }); }); } };
    return { q: 'Each shape stands for a number. The same shape is always the same number.', diagram: dia, side: true, parts: [
      { t: ['6.08.02', '6.04.01'], q: `What number is the ${A}?`, marks: 1, space: 0, a: String(a), w: [['B1', `${n * a} ÷ ${n}`]] },
      { t: ['6.08.02', '6.04.01'], needs: [0], q: `What number is the ${B}?`, marks: 1, space: 0, a: String(b), w: [['B1', minus ? `${a} ${M} ${a - b}` : `${a + b} ${M} ${a}`]], note: `Follow through from their ${A} in part (a).` },
      { t: ['6.08.02', '6.04.01'], needs: [1], q: `What number is the ${C}?`, marks: 2, space: 14, a: String(c), w: [['M1', `Two ${C}s make ${2 * c + b} ${M} ${b} = ${2 * c}`], ['A1', `${2 * c} ÷ 2 = ${c}`]], note: `Follow through from their ${B} in part (b).` },
    ] };
  });

  RS.paperQ('E23', 'hire-costs', (r) => {
    const one = r.pick(['a boat', 'a bike', 'a kayak', 'a scooter']);
    const s = until(() => { const p = r.int(3, 9), q = p + r.int(2, 4), h = r.int(2, 6), f = (q - p) * h, x = r.int(2, 9), y = r.int(4, 11); return f >= 4 && f !== p && f !== q && distinct([h, x, y]) && y > 3 && p * x + f !== p * y + f && { p, q, h, f, x, y }; });
    const T = s.p * s.y + s.f;
    return { q: `Shop A uses this rule to work out the cost of hiring ${one}.\n**Cost in pounds = ${s.p} × number of hours + ${s.f}**`, parts: [
      { t: ['6.04.05'], q: `How much does it cost to hire ${one} from Shop A for ${s.x} hours?`, marks: 1, space: 0, a: `£${s.p * s.x + s.f}`, w: [['B1', `${s.p} × ${s.x} + ${s.f} = ${s.p * s.x} + ${s.f}`]] },
      { t: ['6.04.03', '6.04.05'], q: `${r.name()} pays Shop A £${T} to hire ${one}. For how many hours is this?`, marks: 2, space: 15, unit: 'hours', a: `${s.y} hours`, w: [['M1', `Works backwards: ${T} ${M} ${s.f} = ${T - s.f}`], ['A1', `${T - s.f} ÷ ${s.p} = ${s.y}`]] },
      { t: ['6.04.05'], q: `Shop B charges £${s.q} for each hour and nothing else. For what number of hours is the cost the same at both shops?`, marks: 1, space: 12, unit: 'hours', a: `${s.h} hours`, w: [['B1', `Shop B costs £${s.q - s.p} more for each hour, so ${s.f} ÷ ${s.q - s.p} = ${s.h}`], ['', `Check: ${s.p} × ${s.h} + ${s.f} = ${s.q * s.h} and ${s.q} × ${s.h} = ${s.q * s.h}`]], note: 'Accept trial: a number of hours checked in both rules.' },
    ] };
  });

  /* ---------- E24 Volume and capacity (4) ---------- */
  RS.paperQ('E24', 'fish-tank', (r) => {
    const s = until(() => { const [l, w] = r.pick([[40, 25], [50, 20], [50, 40], [80, 25], [60, 50], [80, 50], [100, 20], [100, 30], [100, 40], [40, 75]].map((v) => up(v).reverse())), h = r.pick([20, 30, 40, 50]), d = r.int(6, h - 4); return h < l && h !== w && d % 10 && d !== (l * w) / 1000 && (l * w * h) / 1000 !== h && { l, w, h, d, B: l * w, V: l * w * h }; });
    return { q: 'A fish tank is a cuboid.', side: true, diagram: iso(4.2, 1 + 1.6 * s.w / s.l, 1.5 + 1.6 * s.h / s.l, 6, [`${s.l} cm`, `${s.w} cm`, `${s.h} cm`]), parts: [
      { t: ['5.09.09'], q: 'Work out the volume of the tank in cm^3.', marks: 1, space: 10, unit: 'cm^3', a: `${N(s.V)} cm^3`, w: [['B1', `${s.l} × ${s.w} × ${s.h}`]] },
      { t: ['5.09.02'], needs: [0], pre: '1 litre = 1000 cm^3', q: 'How many litres of water does the full tank hold?', marks: 1, space: 0, unit: 'litres', a: `${s.V / 1000} litres`, w: [['B1', `${N(s.V)} ÷ 1000`]], note: 'Follow through from their volume in part (a).' },
      { t: ['5.09.09', '5.09.05'], needs: [1], q: `The tank is empty. ${r.name()} pours in ${s.B * s.d / 1000} litres of water. How deep is the water?`, marks: 2, space: 18, unit: 'cm', a: `${s.d} cm`, w: [['M1', `${s.B * s.d / 1000} litres = ${N(s.B * s.d)} cm^3, and the bottom of the tank is ${s.l} × ${s.w} = ${s.B} cm^2`], ['A1', `${N(s.B * s.d)} ÷ ${s.B} = ${s.d}`]], note: `Or: ${s.V / 1000} litres is ${s.h} cm deep, so 1 cm of depth is ${s.B / 1000} litre${s.B === 1000 ? '' : 's'}. Give M1 for this.` },
    ] };
  });

  RS.paperQ('E24', 'cube-model', (r) => {
    const s = until(() => {
      const a = r.int(3, 4), b = r.int(2, 3), H = range(0, a - 1).map(() => range(0, b - 1).map(() => r.int(1, 3))), T = Math.max(...H.flat()), n = sum(H.flat()), more = a * b * T - n; // the model gets taller towards the back, so the top of every column can be seen
      return T > 1 && H.every((c, x) => c.every((h, y) => (!x || h >= H[x - 1][y]) && (!y || h >= c[y - 1]))) && n >= 7 && n <= 15 && more >= 3 && more !== n && { a, b, H, T, n, more };
    });
    const z = 6.5, base = iso(s.a, s.b, s.T, z), e = r.pick([2, 3, 5]);
    const dia = { w: base.w - 14, h: base.h, draw(d) {
      const P = (x, y, h) => { const p = base.P(x, y, h); return [p[0] - 7, p[1]]; }, f = (pts, fill) => d.poly(pts.map((p) => P(...p)), { fill, w: 0.35 });
      for (let x = s.a - 1; x >= 0; x--) for (let y = s.b - 1; y >= 0; y--) for (let h = 0; h < s.H[x][y]; h++) { f([[x, y, h], [x + 1, y, h], [x + 1, y, h + 1], [x, y, h + 1]], [226, 233, 240]); f([[x, y, h], [x, y + 1, h], [x, y + 1, h + 1], [x, y, h + 1]], [200, 211, 222]); f([[x, y, h + 1], [x + 1, y, h + 1], [x + 1, y + 1, h + 1], [x, y + 1, h + 1]], [244, 247, 250]); }
    } };
    return { q: 'This model is made from identical cubes. Every cube you cannot see is underneath another cube.', side: true, diagram: dia, parts: [
      { t: ['5.09.08'], q: 'How many cubes are in the model?', marks: 1, space: 0, a: String(s.n), w: [['B1', `Counts in layers from the bottom: ${range(1, s.T).map((k) => s.H.flat().filter((h) => h >= k).length).join(' + ')}`]] },
      { t: ['5.09.08'], needs: [0], q: 'What is the smallest number of cubes you must add to make the model into a cuboid? No cubes are moved.', marks: 1, space: 0, a: String(s.more), w: [['B1', `The cuboid needs ${s.a} × ${s.b} × ${s.T} = ${s.a * s.b * s.T} cubes, and ${s.a * s.b * s.T} ${M} ${s.n} = ${s.more}`]], note: 'Follow through from their answer to part (a).' },
      { t: ['5.09.09'], needs: [0], q: `Each edge of a cube is ${e} cm long. Work out the volume of the model shown in the diagram.`, marks: 2, space: 15, unit: 'cm^3', a: `${N(s.n * e ** 3)} cm^3`, w: [['M1', `Volume of one cube: ${e} × ${e} × ${e} = ${e ** 3}`], ['A1', `${s.n} × ${e ** 3} = ${N(s.n * e ** 3)}`]], note: 'Follow through from their answer to part (a).' },
    ] };
  });

  RS.paperQ('E24', 'packing-dice', (r) => {
    const s = until(() => {
      const e = r.pick([2, 3, 4, 5]), [p, q, h] = [r.int(4, 8), r.int(3, 5), r.int(2, 5)], n = p * q * h, u = r.int(2, 6), v = r.int(2, 5), t = n / (u * v);
      return p > q && u >= v && Number.isInteger(t) && t > h && t !== p && t !== q && t <= 12 && n <= 160 && h !== q && !(u === p && v === q) && distinct([p * q, n, t * e, u * v]) && { e, p, q, h, n, u, v, t };
    });
    const thing = r.pick(['wooden cubes', 'toy bricks shaped like cubes', ...(s.e === 2 ? ['sugar cubes', 'dice'] : [])]);
    return { q: `A box is a cuboid. ${thing[0].toUpperCase() + thing.slice(1)} with edges of ${s.e} cm are packed into the box. They fill it exactly.`, side: true, diagram: iso(s.p / 2.2, s.q / 2.2, s.h / 2.2, 8.5, [`${s.p * s.e} cm`, `${s.q * s.e} cm`, `${s.h * s.e} cm`]), parts: [
      { t: ['5.09.08'], q: 'How many cubes fit in the bottom layer of the box?', marks: 1, space: 8, a: String(s.p * s.q), w: [['B1', `${s.p * s.e} ÷ ${s.e} = ${s.p} and ${s.q * s.e} ÷ ${s.e} = ${s.q}, so ${s.p} × ${s.q}`]] },
      { t: ['5.09.08'], needs: [0], q: 'How many cubes fit in the whole box?', marks: 1, space: 0, a: String(s.n), w: [['B1', `${s.h * s.e} ÷ ${s.e} = ${s.h} layers, so ${s.h} × ${s.p * s.q}`]], note: 'Follow through from their answer to part (a).' },
      { t: ['5.09.08', '5.09.05'], needs: [1], q: `All the cubes from the box are moved into a taller box. Its base is ${s.u * s.e} cm by ${s.v * s.e} cm. The cubes fill this box exactly too. How tall is it?`, marks: 2, space: 18, unit: 'cm', a: `${s.t * s.e} cm`, w: [['M1', `One layer has ${s.u} × ${s.v} = ${s.u * s.v} cubes, so there are ${s.n} ÷ ${s.u * s.v} = ${s.t} layers`], ['A1', `${s.t} × ${s.e} = ${s.t * s.e}`]], note: `Or: the volume is ${N(s.n * s.e ** 3)} cm^3, and ${N(s.n * s.e ** 3)} ÷ (${s.u * s.e} × ${s.v * s.e}) = ${s.t * s.e}. Follow through from their answer to part (b).` },
    ] };
  });

  /* ---------- E25 Sorting and reasoning (4) ---------- */
  RS.paperQ('E25', 'venn-factors', (r) => {
    const s = until(() => {
      const n = r.pick([12, 18, 20, 24, 28, 30, 36, 40, 42, 48, 60]), m = r.int(2, 6), fs = range(1, n).filter((k) => n % k === 0); if (n % m || m === n) return null;
      const mid = fs.filter((k) => k % m === 0), right = fs.filter((k) => k % m), left = range(1, n - 1).filter((k) => k % m === 0 && n % k), out = range(2, n - 1).filter((k) => k % m && n % k); if (mid.length < 4 || right.length < 2 || left.length < 2 || !out.length) return null;
      const put = { mid: r.shuffle(mid).slice(0, 2), left: r.shuffle(left).slice(0, r.int(1, 2)), right: [], out: [r.pick(out)] }; put.right = r.shuffle(right).slice(0, 3 - put.left.length);
      return { n, m, mid, put, rest: mid.filter((k) => !put.mid.includes(k)) };
    });
    const { n, m, put, rest } = s, list = r.shuffle(Object.values(put).flat()), name = r.name(), big = r.chance(0.5) ? 2 * n : 3 * n;
    const venn = (done) => ({ w: 108, h: 49, draw(d) {
      box(d, 0.5, 0.5, 107, 48); d.circle(40, 28, 18, { w: 0.5 }); d.circle(64, 28, 18, { w: 0.5 }); d.text(`Multiples of ${m}`, 32, 5.5, { size: 9.5, bold: true }); d.text(`Factors of ${n}`, 74, 5.5, { size: 9.5, bold: true });
      if (done) for (const [k, x, y] of [['left', 31, 28], ['mid', 52, 28], ['right', 73, 28], ['out', 97, 40]]) put[k].forEach((v, i) => d.text(String(v), x, y + (i - (put[k].length - 1) / 2) * 8, { size: 11, bold: true, color: RED }));
    } });
    return { parts: [
      { t: ['6.06.01'], q: `Write each number in the correct part of the Venn diagram.\n${list.join('        ')}`, marks: 2, space: 0, line: false, diagram: venn(false), ad: venn(true), a: 'As drawn', w: [['B2', 'All 6 numbers in the right place'], ['', 'Give B1 for 4 or 5 numbers in the right place']], note: `Only in “Multiples of ${m}”: ${put.left.join(', ')}. In the middle: ${put.mid.join(', ')}. Only in “Factors of ${n}”: ${put.right.join(', ')}. Outside both circles: ${put.out[0]}.` },
      { t: ['6.06.02', '5.02.10'], needs: [0], q: 'Write one more whole number that belongs in the middle part.', marks: 1, space: 0, a: `${rest.length > 2 ? 'One of ' + rest.join(', ') : rest.join(' or ')}`, note: `It must be a multiple of ${m} that divides exactly into ${n}, and not one of the numbers in the list.` },
      { t: ['6.06.02', '5.02.10'], needs: [0], q: `${name} says, “${big} is in the ${m} times table and ${n} × ${big / n} = ${big}, so ${big} goes in the middle part.” Explain why ${name} is wrong.`, marks: 1, space: 14, line: false, a: `${big} is a multiple of ${n}, not a factor of ${n}. It is too big to divide into ${n}.`, note: `Accept any answer that shows ${big} is not a factor of ${n}.` },
    ] };
  });

  const pairsOf = (c) => c.flatMap((a, i) => c.filter((_, j) => j !== i).map((b) => 10 * a + b));
  RS.paperQ('E25', 'digit-card-targets', (r) => {
    const s = until(() => {
      const c = r.shuffle(range(1, 9)).slice(0, 4), all = up(pairsOf(c)), sq = all.filter(isSquare), m = r.int(6, 9), mu = all.filter((v) => v % m === 0); if (sq.length !== 1 || mu.length !== 1 || mu[0] === sq[0]) return null;
      const best = []; for (const a of all) for (const b of all) if (a > b && new Set([...String(a), ...String(b)]).size === 4) best.push([a - b, a, b]); best.sort((p, q) => p[0] - q[0]);
      return best[0][0] < best[1][0] && best[0][0] > 1 && !up(c).every((v, i) => v === c[i]) && { c, sq: sq[0], m, mu: mu[0], best };
    });
    const [D, a, b] = s.best[0], [D2, a2, b2] = s.best[1];
    return { q: 'Here are four digit cards. You can put two cards together to make a 2-digit number.', diagram: { w: 67, h: 15, draw(d) { s.c.forEach((v, i) => { box(d, 0.5 + i * 18, 0.5, 12, 14, { fill: [242, 245, 248] }); d.text(String(v), 6.5 + i * 18, 7.5, { size: 14, bold: true }); }); } }, parts: [
      { t: ['5.11.03', '5.08.01'], q: 'Use two of the cards to make a square number.', marks: 1, space: 0, a: String(s.sq), w: [['B1', `${Math.sqrt(s.sq)} × ${Math.sqrt(s.sq)}`]] },
      { t: ['5.02.09', '5.08.05'], q: `Use two of the cards to make a multiple of ${s.m}.`, marks: 1, space: 0, a: String(s.mu), w: [['B1', `${s.mu / s.m} × ${s.m}`]] },
      { t: ['5.01.06'], q: 'Use all four cards to make two 2-digit numbers that are as close together as possible.', marks: 2, space: 16, lines: ['Numbers'], a: `${a} and ${b}`, w: [['M1', `Tens digits that are next to each other in size, and tries a pair, such as ${a2} ${M} ${b2} = ${D2}`], ['A1', `${a} ${M} ${b} = ${D}`]], note: `The larger number has a small ones digit and the smaller number has a large ones digit. Give M1 for ${a2} and ${b2}.` },
    ] };
  });

  /* true statements are found by testing every case, never typed in: over(lists) gives true or false for each case */
  const W = range(1, 60), odd = W.filter((v) => v % 2), even = W.filter((v) => v % 2 === 0), primes = W.filter(isPrime), sqs = W.map((v) => v * v), mult = (k) => W.map((v) => v * k), two = (A, B, f) => A.flatMap((a) => B.map((b) => f(a, b))), ev = (v) => v % 2 === 0;
  const SAY = [ // group, topic, solo, words, cases, reason
    ['oo', '5.02.02', 1, 'An odd number plus an odd number is an even number.', () => two(odd, odd, (a, b) => ev(a + b)), 'The two odd ones left over make a pair, such as 3 + 5 = 8.'],
    ['oe', '5.02.02', 1, 'An odd number plus an even number is an even number.', () => two(odd, even, (a, b) => ev(a + b)), 'There is always one left over, such as 3 + 4 = 7.'],
    ['ox', '5.02.06', 1, 'An odd number times an even number is an even number.', () => two(odd, even, (a, b) => ev(a * b)), 'Multiplying by an even number gives an even number, such as 3 × 4 = 12.'],
    ['oxo', '5.02.06', 1, 'An odd number times an odd number is an even number.', () => two(odd, odd, (a, b) => ev(a * b)), 'The answer is always odd, such as 3 × 5 = 15.'],
    ['m6', '5.02.09', 0, 'A multiple of 6 is a multiple of 3.', () => mult(6).map((v) => v % 3 === 0), '6 is a multiple of 3, so every multiple of 6 is too.'],
    ['m3', '5.02.09', 0, 'A multiple of 3 is an odd number.', () => mult(3).map((v) => !ev(v)), '3 is odd but 6 is even.'],
    ['m8', '5.02.09', 0, 'A multiple of 4 is a multiple of 8.', () => mult(4).map((v) => v % 8 === 0), '8 is a multiple of 8 but 12 is not.'],
    ['m10', '5.02.09', 0, 'A multiple of 10 is a multiple of 4.', () => mult(10).map((v) => v % 4 === 0), '20 is a multiple of 4 but 10 is not.'],
    ['m4', '5.02.09', 0, 'A multiple of 4 is an odd number.', () => mult(4).map((v) => !ev(v)), '4 is even, so every multiple of 4 is even.'],
    ['s7', '5.11.03', 0, 'A square number ends in the digit 7.', () => sqs.map((v) => v % 10 === 7), 'Square numbers only end in 0, 1, 4, 5, 6 or 9.'],
    ['se', '5.11.03', 0, 'A square number is an even number.', () => sqs.map(ev), '4 is even but 9 is odd.'],
    ['p5', '5.08.02', 0, 'A prime number greater than 5 is a multiple of 5.', () => primes.filter((v) => v > 5).map((v) => v % 5 === 0), 'It would have 5 as a factor, so it would not be prime.'],
    ['c3', '5.02.09', 0, 'The total of three whole numbers in a row, like 4 + 5 + 6, is a multiple of 3.', () => W.map((v) => (3 * v + 3) % 3 === 0), 'The total is 3 times the middle number.'],
    ['q4', '6.09.05', 0, 'A quadrilateral with four equal sides has four right angles.', () => [true, false], 'A square does, but other rhombuses do not.'],
    ['t2', '6.09.04', 0, 'A triangle has two obtuse angles.', () => range(1, 178).flatMap((a) => range(1, 179 - a).map((b) => [a, b, 180 - a - b].filter((v) => v > 90).length === 2)), 'Two obtuse angles add up to more than 180°.'],
  ];
  const kind = (cases) => { const l = cases(); return l.every(Boolean) ? 'Always' : l.some(Boolean) ? 'Sometimes' : 'Never'; };
  const CLAIM = [
    [['5.08.02'], 'All prime numbers are odd.', '2 is a prime number and it is even.', '2 is the only correct example.'],
    [['5.08.02'], 'If you add two prime numbers, the answer is always even.', '2 + 3 = 5', 'One prime must be 2 and the other must be odd. Do not accept 1 as a prime number.'],
    [['5.02.06'], 'If you halve an even number, the answer is always even.', '6 ÷ 2 = 3', 'Accept any even number that is not in the 4 times table, such as 2, 6, 10 or 14.', true],
    [['5.02.10'], 'The bigger a number is, the more factors it has.', '6 has 4 factors but 7 has only 2 factors.', 'Accept any two numbers where the larger one has fewer factors, or the same number of factors.'],
    [['5.02.09'], 'Any number in both the 4 times table and the 6 times table is in the 24 times table.', '12 is in the 4 and 6 times tables, but not in the 24 times table.', 'Accept any odd multiple of 12, such as 12, 36 or 60.'],
    [['5.09.04'], 'If two rectangles have the same area, they have the same perimeter.', 'A 6 cm by 2 cm rectangle and a 4 cm by 3 cm rectangle both have an area of 12 cm^2. Their perimeters are 16 cm and 14 cm.', 'Accept any correct pair. The two sizes are enough if the areas are equal and the perimeters are different.'],
  ];
  RS.PKe25 = { SAY, CLAIM, kind };
  RS.paperQ('E25', 'always-sometimes-never', (r) => {
    const s = until(() => { const l = r.shuffle(SAY).slice(0, 3), k = l.map((x) => kind(x[4])); return new Set(k).size > 1 && k.includes('Sometimes') && new Set(l.map((x) => x[1])).size > 1 && { l, k }; }), c = r.pick(CLAIM), name = r.name();
    return { q: 'Is each statement always true, sometimes true or never true? Write **always**, **sometimes** or **never**.', parts: [
      ...s.l.map((x, i) => Object.assign({ t: [x[1]], q: x[3], marks: 1, space: 0, a: s.k[i], note: x[5] }, x[2] ? { solo: true } : {})),
      Object.assign({ t: c[0], own: true, q: `${name} says, “${c[1]}”\nGive an example that shows ${name} is wrong.`, marks: 1, space: 14, line: false, a: c[2], note: c[3] }, c[4] ? { solo: true } : {}),
    ] };
  });

  /* ---------- E26 Number puzzle (4) ---------- */
  const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  RS.paperQ('E26', 'magic-square', (r) => {
    const s = until(() => {
      const c = r.int(8, 17), p = r.nz(-8, 8), q = r.nz(-8, 8), g = [c - p, c + p + q, c - q, c + p - q, c, c - p + q, c + q, c - p - q, c + p]; if (!distinct(g) || Math.min(...g) < 2) return null;
      const line = r.pick(LINES.filter((l) => l.includes(4))), extra = r.pick(range(0, 8).filter((i) => !line.includes(i))), T = 3 * c, known = new Set([...line, extra]), steps = [];
      for (let go = true; go;) { go = false; for (const l of LINES) { const gap = l.filter((i) => !known.has(i)); if (gap.length === 1) { const o = l.filter((i) => i !== gap[0]); steps.push(`${T} ${M} ${g[o[0]]} ${M} ${g[o[1]]} = ${g[gap[0]]}`); known.add(gap[0]); go = true; } } }
      return known.size === 9 && { g, T, line, show: [...line, extra], steps };
    });
    const z = 13, sq = (done) => ({ w: 3 * z + 1, h: 3 * z + 1, draw(d) { s.g.forEach((v, i) => { const x = 0.5 + (i % 3) * z, y = 0.5 + Math.floor(i / 3) * z, k = s.show.includes(i); box(d, x, y, z, z, { w: 0.4, fill: k ? HEAD : undefined }); if (k || done) d.text(String(v), x + z / 2, y + z / 2, { size: 12, bold: true, color: k ? undefined : RED }); }); } });
    return { q: 'In a magic square, the three numbers in every row, every column and both diagonals add up to the same total.', diagram: sq(false), side: true, parts: [
      { t: ['5.02.02'], solo: true, q: 'Work out the total of each line in this magic square.', marks: 1, space: 12, a: String(s.T), w: [['B1', `${s.line.map((i) => s.g[i]).join(' + ')}`]] },
      { t: ['5.02.02'], solo: true, needs: [0], q: 'Write the five missing numbers in the square.', marks: 3, space: 22, line: false, ad: sq(true), a: 'As drawn', w: [['B3', `All five correct, for example: ${s.steps.slice(0, 2).join(', ')}`], ['', s.steps.slice(2).join(', ')], ['', 'Give B2 for three or four correct, or B1 for one or two correct']], note: 'Follow through from their total in part (a) for up to 2 marks.' },
    ] };
  });

  /* positions round a triangle: 0 top corner, 1 bottom right corner, 2 bottom left corner, 3 right side, 4 bottom side, 5 left side */
  const SIDES = [[0, 3, 1], [1, 4, 2], [2, 5, 0]], perms = (a) => (a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])));
  const triangles = (nums) => perms(nums).filter((p) => { const t = SIDES.map((l) => sum(l.map((i) => p[i]))); return t[0] === t[1] && t[1] === t[2]; });
  RS.paperQ('E26', 'triangle-sums', (r) => {
    const step = r.pick([1, 1, 2]), from = step === 1 ? r.int(1, 4) : r.int(1, 2), nums = range(0, 5).map((i) => from + step * i), all = triangles(nums), S = (p) => p[0] + p[3] + p[1];
    const s = until(() => {
      const p = r.pick(all), q = r.pick(all), side = r.pick(SIDES), cp = r.chance(0.5) ? [side[0], side[2]] : [side[1], r.pick([side[0], side[2]])], cq = r.shuffle([3, 4, 5]).slice(0, 2), only = (v, c) => all.filter((x) => S(x) === S(v) && c.every((i) => x[i] === v[i])).length === 1;
      return S(p) !== S(q) && only(p, cp) && only(q, cq) && { p, q, side, cp, cq };
    });
    const at = [[29, 6], [50, 42], [8, 42], [39.5, 24], [29, 42], [18.5, 24]];
    const tri = (v, c, done) => ({ w: 58, h: 48, draw(d) { d.poly(at.slice(0, 3), { w: 0.45 }); at.forEach(([x, y], i) => { const k = c.includes(i); d.circle(x, y, 5.2, { fill: k ? HEAD : [255, 255, 255], w: 0.45 }); if (k || done) d.text(String(v[i]), x, y, { size: 11, bold: true, color: k ? undefined : RED }); }); } });
    const { p, q } = s, gap = s.side.find((i) => !s.cp.includes(i)), t = sum(nums), C = q[0] + q[1] + q[2], last = [3, 4, 5].find((i) => !s.cq.includes(i));
    const see = (v) => `${v[0]} at the top, ${v[1]} at the bottom right and ${v[2]} at the bottom left. Between them: ${v[3]} on the right, ${v[4]} at the bottom and ${v[5]} on the left.`;
    return { q: `In each puzzle, write the numbers ${and(nums)} in the circles. Use each number once. Some are done for you.`, cols: 2, parts: [
      { t: ['5.02.02'], solo: true, q: `Each side must add up to ${S(p)}.`, marks: 2, space: 0, line: false, diagram: tri(p, s.cp), ad: tri(p, s.cp, true), a: 'As drawn', w: [['M1', `Finishes a side: ${S(p)} ${M} ${p[s.cp[0]]} ${M} ${p[s.cp[1]]} = ${p[gap]}`], ['A1', 'All four numbers correct']], note: `There is only one answer. ${see(p)}` },
      { t: ['5.02.02'], solo: true, q: `Now each side must add up to ${S(q)}.`, marks: 2, space: 0, line: false, diagram: tri(q, s.cq), ad: tri(q, s.cq, true), a: 'As drawn', w: [['M1', `Two of the sides add up to ${S(q)}, with no number used twice`], ['A1', 'All four numbers correct']], note: `There is only one answer. ${see(q)} One way: the three sides make 3 × ${S(q)} = ${3 * S(q)}, but the numbers only make ${t}. The corners are counted twice, so they add up to ${3 * S(q)} ${M} ${t} = ${C}. The last side number is ${t} ${M} ${C} ${M} ${q[s.cq[0]]} ${M} ${q[s.cq[1]]} = ${q[last]}. Then try the other three numbers in the corners.` },
    ] };
  });

  const TWO = range(10, 99), dig = (v) => [Math.floor(v / 10), v % 10];
  RS.paperQ('E26', 'number-clues', (r) => {
    const s = until(() => {
      const n = r.pick(TWO), [t, u] = dig(n), k = r.pick([7, 8, 9, 12].filter((v) => n % v === 0)), ds = r.chance(0.5) || !k; if (!t || !u || t === u) return null;
      const one = ds ? [`My digits add up to ${t + u}.`, (v) => sum(dig(v)) === t + u] : [`I am in the ${k} times table.`, (v) => v % k === 0];
      const lim = 10 * r.int(2, 8), f = r.pick([3, 4, 5, 6].filter((v) => n % v === 0)), gap = Math.abs(t - u);
      const pool = [n % 2 ? ['I am an odd number.', (v) => v % 2 === 1] : ['I am an even number.', (v) => v % 2 === 0], n > lim ? [`I am greater than ${lim}.`, (v) => v > lim] : [`I am less than ${lim}.`, (v) => v < lim],
        t > u ? ['My tens digit is larger than my ones digit.', (v) => dig(v)[0] > dig(v)[1]] : ['My ones digit is larger than my tens digit.', (v) => dig(v)[1] > dig(v)[0]], ...(r.chance(0.3) ? [[`The difference between my digits is ${gap}.`, (v) => Math.abs(dig(v)[0] - dig(v)[1]) === gap]] : []),
        ...(isPrime(n) ? [['I am a prime number.', isPrime]] : []), ...(ds && f ? [[`I am a multiple of ${f}.`, (v) => v % f === 0]] : [])];
      const [a, b] = r.shuffle(pool), fit = (...c) => TWO.filter((v) => c.every((x) => x[1](v))), l1 = fit(one), l2 = fit(one, a);
      return n !== lim && fit(one, a, b).length === 1 && l1.length >= 5 && l2.length >= 2 && l2.length <= 5 && l2.length < l1.length && fit(one, b).length > 1 && fit(a, b).length > 1 && { n, c: [one, a, b], l1, l2 };
    });
    const w = until(() => { const x = r.int(4, 12), y = x + r.int(2, 11), P = x * y, pairs = range(1, Math.floor(Math.sqrt(P))).filter((k) => P % k === 0).map((k) => [k, P / k]); return pairs.length >= 4 && P <= 180 && pairs.filter(([g, h]) => h - g === y - x).length === 1 && x !== s.n && y !== s.n && !isSquare(P) && { x, y, P, pairs }; });
    return { parts: [
      { t: ['5.08.05', '5.02.09'], solo: true, q: `I am a 2-digit number.\n${s.c.map((c) => c[0]).join('\n')}\nWhat number am I?`, marks: 2, space: 18, a: String(s.n), w: [['M1', `Lists numbers that fit the first clue: ${s.l1.join(', ')}`], ['', `The second clue leaves ${s.l2.join(', ')}`], ['A1', `The third clue leaves ${s.n}`]], note: 'Give M1 for a number that fits two of the three clues.' },
      { t: ['5.02.10', '6.08.04'], q: `Two whole numbers multiply to make ${w.P}. The difference between them is ${w.y - w.x}. What are the two numbers?`, marks: 2, space: 18, lines: ['Numbers'], a: `${w.x} and ${w.y}`, w: [['M1', `At least two factor pairs of ${w.P}: ${w.pairs.map((p) => p.join(' × ')).join(', ')}`], ['A1', `${w.y} ${M} ${w.x} = ${w.y - w.x}`]] },
    ] };
  });
})();
