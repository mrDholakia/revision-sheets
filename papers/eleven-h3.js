/* Unstuck. Copyright (c) 2026 Mr Dholakia. All rights reserved. See LICENSE. */
/* Practice papers, 11+ problem solving: slots H11 to H15. */
(function () {
  const RS = window.RS, F = RS.fmt, { SHADE } = RS.PK, M = F.MINUS;
  const INK = [30, 38, 50], WHITE = [255, 255, 255], TOP = [246, 248, 250], RIGHT = [224, 231, 238], LEFT = [198, 209, 221];
  const sum = (l) => l.reduce((a, b) => a + b, 0), range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const until = (make, ok = (v) => v) => { for (let i = 0; i < 5000; i++) { const v = make(); if (ok(v)) return v; } throw new Error('no version found'); };
  const only = (list, what) => { if (list.length !== 1) throw new Error(what + ' has ' + list.length + ' answers'); return list[0]; };
  const same = (a, b, what) => { if (a !== b) throw new Error(what + ': ' + a + ' and ' + b); return a; };
  const WORD = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'], cap = (s) => s[0].toUpperCase() + s.slice(1);
  const th = (n) => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');

  /** towers of cubes seen from the front corner. H[x][y] is the height of a tower: x goes back to the right, y back to the left */
  const towers = (H, s) => {
    const a = H.length, b = H[0].length, c = Math.max(...H.flat()), cx = Math.cos(Math.PI / 6) * s, x0 = b * cx + 1, y0 = ((a + b) / 2 + c) * s + 1;
    const P = (x, y, z) => [x0 + (x - y) * cx, y0 - ((x + y) / 2 + z) * s];
    return { w: (a + b) * cx + 2, h: y0 + 1, draw(d) {
      for (let x = a - 1; x >= 0; x--) for (let y = b - 1; y >= 0; y--) for (let z = 0; z < H[x][y]; z++) {
        d.poly([P(x, y, z), P(x + 1, y, z), P(x + 1, y, z + 1), P(x, y, z + 1)], { fill: RIGHT, w: 0.3 }); d.poly([P(x, y, z), P(x, y + 1, z), P(x, y + 1, z + 1), P(x, y, z + 1)], { fill: LEFT, w: 0.3 });
        d.poly([P(x, y, z + 1), P(x + 1, y, z + 1), P(x + 1, y + 1, z + 1), P(x, y + 1, z + 1)], { fill: TOP, w: 0.3 });
      }
    } };
  };
  /** for every cube, how many of its faces are on the outside (the base counts if base is true) */
  const outside = (H, base) => {
    const has = (x, y, z) => z >= 0 && H[x] !== undefined && H[x][y] !== undefined && z < H[x][y], out = [];
    H.forEach((col, x) => col.forEach((h, y) => { for (let z = 0; z < h; z++) out.push([[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].filter(([i, j, k]) => !has(x + i, y + j, z + k) && (base || z + k >= 0)).length); }));
    return out;
  };

  /* ---------- H11 Cubes and boxes (4) ---------- */
  RS.paperQ('H11', 'iced-cake', (r) => {
    const v = until(() => { const a = r.int(4, 7), b = r.int(3, 5), c = r.int(2, 4); return { a, b, c, all: a * b * c, none: (a - 2) * (b - 2) * (c - 1), two: 2 * (a - 2) + 2 * (b - 2) + 4 * (c - 1) }; }, (q) => q.a > q.b && q.b !== q.c && q.a !== q.c && new Set([q.all, q.none, q.two]).size === 3);
    const { a, b, c } = v, n = outside(range(1, a).map(() => range(1, b).map(() => c)), false); same(n.length, v.all, 'cake'); same(n.filter((k) => k === 0).length, v.none, 'no icing'); same(n.filter((k) => k === 2).length, v.two, 'two faces');
    const layer = (a - 2) * (b - 2), edge = 2 * (a - 2) + 2 * (b - 2);
    return { q: `A cake is a cuboid. There is icing on the top and on all four sides, but **not** underneath. The cake is cut into equal small cubes. It is ${a} cubes long, ${b} cubes wide and ${c} cubes high.`, side: true, diagram: towers(range(1, a).map(() => range(1, b).map(() => c)), 6), parts: [
      { t: ['5.09.09'], q: 'How many small cubes are there altogether?', marks: 1, space: 0, a: `${v.all}`, w: [['B1', `${a} × ${b} × ${c} = ${v.all}`]] },
      { t: ['5.09.08'], solo: true, q: 'How many of the small cubes have no icing on them?', marks: 1, space: 18, a: `${v.none}`, w: [['B1', `Take off the top layer and the outside cubes of every other layer: ${a - 2} × ${b - 2} × ${c - 1} = ${v.none}`]], note: 'A cube in the middle of the bottom layer has no icing.' },
      { t: ['5.09.08'], solo: true, q: 'How many of the small cubes have icing on exactly two faces?', marks: 2, space: 28, a: `${v.two}`, w: [['M1', `Top layer, along the edges but not at the corners: ${a - 2} + ${a - 2} + ${b - 2} + ${b - 2} = ${edge}`], ['', `Corner cubes ${c === 2 ? 'of the bottom layer: 4' : `of the ${WORD[c - 1]} lower layers: 4 × ${c - 1} = ${4 * (c - 1)}`}`], ['A1', `${edge} + ${4 * (c - 1)} = ${v.two}`]], note: `Give M1 for ${edge} or for ${4 * (c - 1)}. The four top corner cubes have icing on three faces.` },
    ] };
  });

  /** fold a net by rolling a cube over it. cells: [[column, row], ...]. Returns the face each cell lands on (0 to 5, opposite faces add up to 5), or null if it is not a net */
  const fold = (cells) => {
    const key = (c) => c.join(), at = new Map(cells.map((c) => [key(c), c])), face = {}, todo = [[cells[0], [0, 5, 1, 4, 2, 3]]]; // [bottom, top, left, right, up, down]
    while (todo.length) { const [c, [b, t, l, ri, u, dn]] = todo.pop(); if (face[key(c)] !== undefined) continue; face[key(c)] = b;
      for (const [dx, dy, o] of [[1, 0, [ri, l, b, t, u, dn]], [-1, 0, [l, ri, t, b, u, dn]], [0, -1, [u, dn, l, ri, t, b]], [0, 1, [dn, u, l, ri, b, t]]]) { const m = [c[0] + dx, c[1] + dy]; if (at.has(key(m)) && face[key(m)] === undefined) todo.push([m, o]); } }
    const f = cells.map((c) => face[key(c)]); return new Set(f).size === 6 && !f.includes(undefined) ? f : null;
  };
  RS.paperQ('H11', 'numbered-net', (r) => {
    const net = until(() => { const c = [[0, 0]]; while (c.length < 6) { const [x, y] = r.pick(c), [i, j] = r.pick([[1, 0], [-1, 0], [0, 1], [0, -1]]); if (!c.some(([p, q]) => p === x + i && q === y + j)) c.push([x + i, y + j]); }
      const x0 = Math.min(...c.map((p) => p[0])), y0 = Math.min(...c.map((p) => p[1])), k = c.map(([x, y]) => [x - x0, y - y0]).sort((p, q) => p[1] - q[1] || p[0] - q[0]), f = fold(k); return f && Math.max(...k.map((p) => p[1])) <= 3 && { k, f }; });
    // the first pair of opposite faces holds two of the three biggest numbers, so adding the three biggest is a wrong answer
    const v = until(() => { const n = until(() => range(1, 6).map(() => r.int(2, 20)), (l) => new Set(l).size === 6).sort((a, b) => b - a), [i, j] = r.pick([[0, 1], [0, 2], [1, 2]]), rest = r.shuffle(n.filter((_, k) => k !== i && k !== j)), pairs = [[n[i], n[j]], rest.slice(0, 2), rest.slice(2)], sums = pairs.map(sum); return { pairs, wrong: n[0] + n[1] + n[2], sums, all: sum(n) }; }, (q) => new Set(q.sums).size === 3);
    const { pairs, wrong, sums, all } = v, slot = r.shuffle([0, 1, 2]), turn = [0, 1, 2].map(() => r.int(0, 1)), val = (f) => { const g = Math.min(f, 5 - f); return pairs[slot[g]][f === g ? turn[g] : 1 - turn[g]]; };
    const ask = r.int(0, 1), num = pairs[1][ask], pick = r.pick([0, 2]), side = all - sums[pick], tops = pairs.map((p) => Math.max(...p));
    const best = Math.max(...[0, 5].flatMap((x) => [1, 4].flatMap((y) => [2, 3].map((z) => val(x) + val(y) + val(z))))); same(best, sum(tops), 'corner'); if (best >= wrong) throw new Error('no trap');
    same(only([0, 1, 2].filter((g) => all - val(g) - val(5 - g) === side), 'sides'), slot.indexOf(pick), 'sides');
    const s = 12, w = (Math.max(...net.k.map((p) => p[0])) + 1) * s + 1, h = (Math.max(...net.k.map((p) => p[1])) + 1) * s + 1, two = pairs[0].join(' and ');
    return { q: 'This net folds up to make a cube with a number on each face.', side: true, diagram: { w, h, draw(d) { net.k.forEach(([x, y], i) => { const X = 0.5 + x * s, Y = 0.5 + y * s; d.poly([[X, Y], [X + s, Y], [X + s, Y + s], [X, Y + s]], { fill: WHITE, w: 0.4 }); d.text(String(val(net.f[i])), X + s / 2, Y + s / 2, { size: 11 }); }); } }, parts: [
      { t: ['5.07.03'], q: `The net is folded into a cube. Which number is on the face opposite the ${num}?`, marks: 1, space: 0, a: `${pairs[1][1 - ask]}`, note: 'In a straight line of squares, the squares either side of any one square are opposite each other. If the two faces are not in a line, keep one square flat and fold the others up around it.' },
      { t: ['5.07.03'], q: 'Three faces of a cube meet at each corner. Work out the greatest possible total of the three numbers that meet at a corner.', marks: 2, space: 28, a: `${best}`, w: [['M1', `Opposite faces never meet at a corner. ${two} are opposite, so they cannot both be used`], ['A1', `Take the larger number from each pair of opposite faces: ${tops.join(' + ')} = ${best}`]], note: `The answer ${wrong} (the three biggest numbers) scores 0, because ${two} are on opposite faces.` },
      { t: ['5.07.03'], solo: true, q: `The cube is put on a table. The four numbers around the sides add up to ${side}. Which two numbers are on the top and the bottom?`, marks: 1, space: 22, a: pairs[pick].join(' and '), w: [['B1', `All six numbers add up to ${all}, so the top and bottom add up to ${all} ${M} ${side} = ${sums[pick]}. The opposite faces ${pairs[pick].join(' and ')} do this`]], note: 'The two numbers can be in either order.' },
    ] };
  });

  RS.paperQ('H11', 'stack-of-cubes', (r) => {
    const wide = r.int(2, 3), v = until(() => {
      const a = 3, b = wide, c = wide === 3 ? 3 : r.int(3, 4), H = range(1, a).map(() => range(1, b).map(() => r.int(1, c))); // no tower may be lower than one in front of it, so every top can be seen
      for (let x = 0; x < a; x++) for (let y = 0; y < b; y++) if ((x && H[x][y] < H[x - 1][y]) || (y && H[x][y] < H[x][y - 1])) return null;
      const n = sum(H.flat()), hi = H[a - 1][b - 1], out = outside(H, true); same(out.length, n, 'cubes');
      const right = sum(H.map((col) => Math.max(...col))), left = sum(range(0, b - 1).map((y) => Math.max(...H.map((col) => col[y])))), faces = sum(out); same(faces, 2 * (a * b + right + left), 'faces');
      return hi === c && H[0][0] < 3 && H.flat().filter((h) => h === c).length <= 3 && new Set(H.flat()).size >= 3 && new Set([n, a * b * hi - n, faces]).size === 3 && { a, b, H, n, hi, right, left, faces };
    });
    const { a, b, H, n, hi } = v, count = range(1, hi).map((h) => [h, H.flat().filter((x) => x === h).length]).filter((c) => c[1]);
    return { q: `This solid is made of towers of cubes. The towers stand on a base ${a} cubes long and ${b} cubes wide. You can see the top of every tower. The cubes are glued together.`, side: true, diagram: towers(H, 7.5), parts: [
      { t: ['5.09.08'], q: 'How many cubes are in the solid?', marks: 1, space: 16, a: `${n}`, w: [['B1', count.map(([h, k]) => `${k} × ${h}`).join(' + ') + ` = ${n}`]], note: 'Count the towers of each height.' },
      { t: ['5.09.09'], needs: [0], q: 'More cubes are added to turn the solid into a cuboid. What is the smallest number of cubes that must be added?', marks: 1, space: 16, a: `${a * b * hi - n}`, w: [['B1', `${a} × ${b} × ${hi} = ${a * b * hi},  ${a * b * hi} ${M} ${n} = ${a * b * hi - n}`]], note: 'Follow through from their answer to part (a).' },
      { t: ['5.09.08'], solo: true, pre: `Go back to the solid in the picture. The whole outside is painted, including underneath.`, q: 'How many square faces are painted?', marks: 2, space: 28, a: `${v.faces}`, w: [['M1', `Seen from above ${a * b}, from the right ${v.right}, from the left ${v.left}`], ['A1', `Each view has a matching view from the opposite side: 2 × (${a * b} + ${v.right} + ${v.left}) = ${v.faces}`]], note: 'Give M1 for two correct views, or for a clear attempt to count the faces in all six directions.' },
    ] };
  });

  /* ---------- H12 Patterns and sequences (4) ---------- */
  RS.paperQ('H12', 'string-of-beads', (r) => {
    const C = { R: 'red', B: 'blue', G: 'green', W: 'white', Y: 'yellow' }, TINT = { R: [250, 214, 212], B: [208, 224, 247], G: [210, 236, 214], W: WHITE, Y: [252, 241, 196] };
    const v = until(() => {
      const [x, y, z] = r.shuffle(Object.keys(C)), k = r.int(1, 2), run = r.shuffle([x, x, x, y, y, ...Array(k).fill(z)]), L = run.length, at = (n) => run[(n - 1) % L];
      const p = r.int(40, 75), n = r.int(9, 14) * L + r.int(2, L - 2), m = r.int(21, 39), places = range(1, 400).filter((i) => at(i) === y);
      const count = range(1, n).filter((i) => at(i) === x).length, spare = run.slice(0, n % L).filter((c) => c === x).length; same(count, 3 * Math.floor(n / L) + spare, 'beads');
      return p % L > 1 && n !== p && m % 2 && at(p) !== x && spare > 0 && !run.join('').includes(x + x + x) && run[0] !== run[L - 1] && { x, y, run, L, p, n, m, spare, count, col: at(p), place: places[m - 1], first: run.indexOf(y) + 1 };
    });
    const { x, y, run, L, p, n, m } = v, full = Math.floor(n / L), shown = Math.min(2 * L + 2, 16), s = 8, rest = p % L; same(v.place, ((m - 1) / 2) * L + v.first, 'place');
    return { q: `Beads are put on a string. The first ${L} beads make a pattern that repeats again and again.\nThe letters show the colours: ${r.shuffle([...new Set(run)]).map((c) => `${c} is ${C[c]}`).join(', ')}.`, diagram: { w: shown * s + 9, h: 14, draw(d) {
      d.line(0, 5, shown * s + 8, 5, { w: 0.4 }); range(1, shown).forEach((i) => { const c = run[(i - 1) % L], X = 1 + (i - 0.5) * s; d.circle(X, 5, 3.4, { fill: TINT[c], w: 0.4 }); d.text(c, X, 5, { size: 9 }); if (i === 1 || i === L) d.text(th(i), X, 11.2, { size: 7.5 }); });
    } }, parts: [
      { t: ['5.08.04', '5.02.08'], q: `What colour is the ${th(p)} bead?`, marks: 1, space: 14, a: cap(C[v.col]), w: [['B1', `${p} ÷ ${L} = ${Math.floor(p / L)} remainder ${rest}, so it matches the ${th(rest)} bead`]] },
      { t: ['5.08.04', '5.02.08'], q: `How many ${C[x]} beads are there in the first ${n} beads?`, marks: 1, space: 20, a: `${v.count}`, w: [['B1', `${full} full patterns and ${n - full * L} more beads: ${full} × 3 + ${v.spare} = ${v.count}`]] },
      { t: ['5.08.04', '5.02.08'], q: `Count along the string from the first bead. Where is the ${th(m)} ${C[y]} bead? Give its place on the string.`, marks: 2, space: 28, a: `${th(v.place)} bead`, w: [['M1', `2 ${C[y]} beads in each pattern, so ${(m - 1) / 2} full patterns have ${m - 1} ${C[y]} beads and use ${(m - 1) / 2} × ${L} = ${((m - 1) / 2) * L} beads`], ['A1', `The next ${C[y]} bead is ${th(v.first)} in the pattern: ${((m - 1) / 2) * L} + ${v.first} = ${v.place}`]], note: `Accept ${v.place}.` },
    ] };
  });

  const shapes = {
    triangles: { one: 3, more: 2, h: 8, draw(d, x, y, n) { const s = 7.6, H = 6.6, T = (i) => [x + i * s / 2, i % 2 ? y - H : y]; for (let i = 0; i < n; i++) d.poly([T(i), T(i + 1), T(i + 2)], { w: 0.5 }); }, wide: (n) => ((n + 1) / 2) * 7.6 },
    squares: { one: 4, more: 3, h: 8, draw(d, x, y, n) { for (let i = 0; i < n; i++) d.poly([[x + i * 7, y], [x + i * 7 + 7, y], [x + i * 7 + 7, y - 7], [x + i * 7, y - 7]], { w: 0.5 }); }, wide: (n) => n * 7 },
    houses: { one: 5, more: 4, h: 11.5, draw(d, x, y, n) { for (let i = 0; i < n; i++) d.poly([[x + i * 7, y], [x + i * 7 + 7, y], [x + i * 7 + 7, y - 7], [x + i * 7 + 3.5, y - 11], [x + i * 7, y - 7]], { w: 0.5 }); }, wide: (n) => n * 7 },
    hexagons: { one: 6, more: 5, h: 11, draw(d, x, y, n) { const s = 5.2, w = s * Math.sqrt(3); for (let i = 0; i < n; i++) { const X = x + i * w; d.poly([[X, y - s / 2], [X + w / 2, y], [X + w, y - s / 2], [X + w, y - s * 1.5], [X + w / 2, y - 2 * s], [X, y - s * 1.5]], { w: 0.5 }); } }, wide: (n) => n * 9.01 },
  };
  RS.paperQ('H12', 'box-of-sticks', (r) => {
    const kind = r.pick(Object.keys(shapes)), S = shapes[kind], name = r.name(), use = (n) => S.one + S.more * (n - 1), first = r.int(5, 7), n = r.not(12, 24, [first]), N = use(n);
    const v = until(() => { const k = r.int(4, 6), used = sum(range(1, k).map(use)), left = r.int(2, use(k + 1) - 1); return { k, used, left, T: used + left }; }, (q) => q.left !== use(first) && q.T !== N);
    let left = v.T, k = 1; while (left >= use(k)) left -= use(k++); same(left, v.left, 'sticks left'); same(only(range(1, 200).filter((i) => use(i) === N), 'pattern'), n, 'pattern');
    const gap = 16, W = sum([1, 2, 3].map(S.wide)) + 2 * gap;
    return { q: `${name} uses sticks of equal length to make rows of ${kind} that are joined together.`, diagram: { w: W + 2, h: S.h + 8, draw(d) { let x = 1; [1, 2, 3].forEach((i) => { S.draw(d, x, S.h, i); d.text('Pattern ' + i, x + S.wide(i) / 2, S.h + 4.5, { size: 8 }); x += S.wide(i) + gap; }); } }, parts: [
      { t: ['5.08.04', '7.18.07'], q: `How many sticks are needed for Pattern ${first}?`, marks: 1, space: 0, a: `${use(first)}`, w: [['B1', `The numbers go up by ${S.more}: ${range(1, first).map(use).join(', ')}`]] },
      { t: ['5.08.03', '7.18.07'], q: `Which pattern uses exactly ${N} sticks?`, marks: 1, space: 18, a: `Pattern ${n}`, w: [['B1', `${N} ${M} ${S.one} = ${N - S.one},  ${N - S.one} ÷ ${S.more} = ${n - 1} more ${kind} after the first`]], note: `Accept ${n}.` },
      { t: ['5.08.04'], pre: `${name} has a full box of ${v.T} sticks. ${name} makes Pattern 1, then makes Pattern 2 with new sticks, then Pattern 3, and so on. The finished patterns are not taken apart. ${name} stops when there are not enough sticks for the next pattern.`, q: 'How many sticks are left in the box?', marks: 2, space: 28, a: `${v.left}`, w: [['M1', `${range(1, v.k).map(use).join(' + ')} = ${v.used} sticks for ${v.k} patterns`], ['A1', `${v.T} ${M} ${v.used} = ${v.left}, which is not enough for the next pattern (${use(v.k + 1)} sticks)`]], note: 'Give M1 for adding the numbers of sticks for at least the first three patterns.' },
    ] };
  });

  RS.paperQ('H12', 'rows-of-numbers', (r) => {
    const g = r.pick([1, 2, 3, 5]), last = (n) => g * n * n, a = r.int(6, 7), b = r.int(8, 9), row = r.not(9, 12, [b]), place = r.int(4, 2 * row - 4), N = last(row - 1) + g * place;
    const all = []; let v = 0; for (let i = 1; i <= 20; i++) for (let j = 1; j < 2 * i; j++) all.push([i, j, (v += g)]); const hit = only(all.filter((x) => x[2] === N), 'number'); same(hit[0], row, 'row'); same(hit[1], place, 'place'); same(only(all.filter((x) => x[0] === b && x[1] === 1), 'row start')[2], last(b - 1) + g, 'start');
    const times = g === 1 ? '' : ` × ${g}`, what = g === 1 ? 'the row number times itself' : `the row number times itself, then times ${g}`;
    return { q: `${g === 1 ? 'The whole numbers' : `The multiples of ${g}`} are written in rows. Each row has two more numbers than the row above. The pattern goes on in the same way.`, diagram: { w: 96, h: 27, draw(d) { range(1, 4).forEach((i) => { d.text('Row ' + i, 0, 4 + (i - 1) * 6.4, { size: 8, align: 'left' }); all.filter((x) => x[0] === i).forEach(([, j, t]) => d.text(String(t), 58 + (j - i) * 10.5, 4 + (i - 1) * 6.4, { size: 9.5 })); }); } }, parts: [
      { t: ['5.08.01'], q: `What is the **last** number in Row ${a}?`, marks: 1, space: 0, a: `${last(a)}`, w: [['B1', `The last number is ${what}: ${a} × ${a}${times} = ${last(a)}`]] },
      { t: ['5.08.01'], q: `What is the **first** number in Row ${b}?`, marks: 1, space: 14, a: `${last(b - 1) + g}`, w: [['B1', `Row ${b - 1} ends with ${b - 1} × ${b - 1}${times} = ${last(b - 1)}, so the next number is ${last(b - 1) + g}`]] },
      { t: ['5.08.01'], q: `Which row is the number ${N} in, and what is its place in that row, counting from the left?`, marks: 2, space: 24, lines: ['Row', 'Place in the row'], a: `Row ${row}, ${th(place)} number`, w: [['B1', `Row ${row - 1} ends with ${last(row - 1)} and Row ${row} ends with ${last(row)}, so it is in Row ${row}`], ['B1', g === 1 ? `${N} ${M} ${last(row - 1)} = ${place}, so it is ${th(place)}` : `${N} ${M} ${last(row - 1)} = ${N - last(row - 1)},  ${N - last(row - 1)} ÷ ${g} = ${place}, so it is ${th(place)}`]] },
    ] };
  });

  /* ---------- H13 Finding unknown numbers (4) ---------- */
  RS.paperQ('H13', 'quiz-points', (r) => {
    const v = until(() => {
      const Q = r.pick([12, 15, 20, 25]), up = r.int(4, 6), down = r.int(1, 3), score = (k) => up * k - down * (Q - k), one = r.int(Math.ceil(Q / 2), Q - 3), k = r.int(Math.ceil(Q / 2), Q - 4);
      return Math.abs(one - k) > 1 && score(one) !== k && { Q, up, down, score, one, k, S: score(k), no: Q * up - r.int(1, up + down - 1) };
    });
    const { Q, up, down, S, k, no } = v, can = range(0, Q).filter((i) => v.score(i) === S); same(only(can, 'quiz'), k, 'quiz'); if (range(0, Q).some((i) => v.score(i) === no)) throw new Error('possible score');
    const [x, y] = [r.name(), r.name()].concat(['Owen', 'Tara']).filter((n, i, l) => l.indexOf(n) === i), top = Q * up, wrong = Q - k, pt = (n) => `${n} point${n === 1 ? '' : 's'}`;
    return { q: `A quiz has ${Q} questions. A right answer scores ${pt(up)}. A wrong answer **loses** ${pt(down)}. Everybody answers every question.`, parts: [
      { t: ['5.02.04'], q: `${x} gets ${v.one} answers right and ${Q - v.one} wrong. How many points does ${x} score?`, marks: 1, space: 14, a: `${v.score(v.one)}`, w: [['B1', `${v.one} × ${up} ${M} ${Q - v.one} × ${down} = ${v.one * up} ${M} ${(Q - v.one) * down} = ${v.score(v.one)}`]] },
      { t: ['6.08.04'], q: `${y} scores ${S} points. How many answers does ${y} get right?`, marks: 2, space: 34, a: `${k}`, w: [['M1', `All right would score ${top}. Each wrong answer makes this ${up} + ${down} = ${up + down} less`], ['', `${top} ${M} ${S} = ${top - S},  ${top - S} ÷ ${up + down} = ${wrong} wrong`], ['A1', `${Q} ${M} ${wrong} = ${k} right`]], note: `Try and improve is fine. Give M1 for one more correct trial with the right and wrong answers adding up to ${Q}. Give 1 mark for an answer of ${wrong}, the number of wrong answers.` },
      { t: ['5.02.04'], solo: true, q: `Explain why nobody can score exactly ${no} points.`, marks: 1, space: 15, line: false, a: `With every answer right the score is ${top}. With one wrong it is ${v.score(Q - 1)}. No score is possible in between.`, note: `The answer must give or use both ${top} and ${v.score(Q - 1)}, or say that every score is ${top} take away a multiple of ${up + down}. Accept any other correct reason, for example that ${no} points would need a number of right answers that is not whole.` },
    ] };
  });

  RS.paperQ('H13', 'sharing-stickers', (r) => {
    const [x, y] = [r.name(), r.name()].concat(['Omar', 'Lucy']).filter((n, i, l) => l.indexOf(n) === i), [thing, more] = r.pick([['stickers', 'packet'], ['marbles', 'bag'], ['football cards', 'packet'], ['shells', 'bucket']]);
    const v = until(() => { const k = r.int(4, 9), m = r.int(3, 5), b = r.int(8, 24), g = r.int(5, 14), T = b * (m + 1); return { k, m, b, g, T, x0: b + g, y0: m * b - g }; }, (q) => q.T <= 100 && q.y0 > q.x0 && q.g !== q.k && q.y0 !== 2 * q.x0 && ![q.x0, q.y0].includes(2 * q.k));
    const all = range(v.g, v.T).filter((a) => v.T - a + v.g === v.m * (a - v.g)); same(only(all, 'sharing'), v.x0, 'sharing');
    const times = { 3: 'three', 4: 'four', 5: 'five' }[v.m];
    return { q: `${x} and ${y} collect ${thing}.`, parts: [
      { t: ['6.08.04'], q: `On Monday, ${x} has more ${thing} than ${y}. ${x} gives ${v.k} ${thing} to ${y}. Now they have the same number. How many **more** ${thing} than ${y} did ${x} have at first?`, marks: 1, space: 16, a: `${2 * v.k}`, w: [['B1', `${x} loses ${v.k} and ${y} gains ${v.k}, so the gap was 2 × ${v.k} = ${2 * v.k}`]], note: `The answer ${v.k} is a common mistake and scores 0.` },
      { t: ['6.08.04', '5.16.03'], own: true, pre: `By Friday the numbers have changed. ${x} and ${y} now have ${v.T} ${thing} altogether. Then ${x} gives ${v.g} ${thing} to ${y}. After that, ${y} has exactly ${times} times as many as ${x}.`, q: `How many ${thing} did each of them have on Friday, **before** ${x} gave any away?`, marks: 3, space: 42, lines: [x, y], a: `${x} ${v.x0},  ${y} ${v.y0}`, w: [['M1', `The total stays ${v.T}. At the end ${x} has 1 share and ${y} has ${v.m} shares: ${v.T} ÷ ${v.m + 1} = ${v.b}`], ['M1', `Before the gift ${x} had ${v.b} + ${v.g} = ${v.x0}`], ['A1', `${y} had ${v.T} ${M} ${v.x0} = ${v.y0}`]], note: `Check: ${v.y0} + ${v.g} = ${v.y0 + v.g} and ${v.m} × ${v.b} = ${v.m * v.b}. Try and improve is fine. Give 2 marks for ${v.b} and ${v.m * v.b}, the numbers after the gift.` },
    ] };
  });

  RS.paperQ('H13', 'three-parcels', (r) => {
    const L = ['A', 'B', 'C'], m = until(() => L.map(() => r.int(3, 19)), (l) => { const s = l.slice().sort((a, b) => a - b); return new Set(l).size === 3 && s[2] - s[0] < 11 && s[1] > s[0] + 1 && s[2] > s[1] + 1 && sum(l) > 20 && ![l[0] + l[1], l[1] + l[2], l[0] + l[2]].includes(sum(l) / 2) && l.every((x) => x !== sum(l) - x); });
    const P = r.shuffle([[0, 1], [1, 2], [0, 2]]), read = P.map(([i, j]) => m[i] + m[j]), T = sum(m), hi = m.indexOf(Math.max(...m)), low = P.findIndex((p) => !p.includes(hi)); same(read[low], Math.min(...read), 'lightest pair');
    const fits = []; for (let a = 1; a < 40; a++) for (let b = 1; b < 40; b++) for (let c = 1; c < 40; c++) if (P.every(([i, j], k) => [a, b, c][i] + [a, b, c][j] === read[k])) fits.push([a, b, c]); same(only(fits, 'parcels').join(), m.join(), 'parcels');
    const box = (d, x, y, t) => { d.poly([[x, y], [x + 10, y], [x + 10, y - 9], [x, y - 9]], { fill: SHADE, w: 0.4 }); d.text(t, x + 5, y - 4.5, { size: 10, bold: true }); };
    return { q: 'Three parcels, A, B and C, are weighed two at a time. The scales show the total mass each time.', diagram: { w: 128, h: 26, draw(d) { P.forEach(([i, j], k) => { const x = 2 + k * 46; box(d, x + 4.5, 11, L[i]); box(d, x + 17.5, 11, L[j]); d.poly([[x, 11], [x + 32, 11], [x + 32, 12.6], [x, 12.6]], { fill: [120, 130, 145], w: 0.3 }); d.poly([[x + 4, 12.6], [x + 28, 12.6], [x + 31, 24], [x + 1, 24]], { fill: TOP, w: 0.4 }); d.poly([[x + 8, 14.8], [x + 24, 14.8], [x + 24, 21.8], [x + 8, 21.8]], { fill: WHITE, w: 0.3 }); d.text(read[k] + ' kg', x + 16, 18.3, { size: 9.5 }); }); } }, parts: [
      { t: ['6.08.04'], q: 'Which parcel is the heaviest?', marks: 1, space: 0, a: `Parcel ${L[hi]}`, note: `The pair without ${L[hi]} is the lightest pair (${read[low]} kg), so ${L[hi]} is the heaviest parcel.` },
      { t: ['6.08.04'], q: 'What is the total mass of all three parcels together?', marks: 2, space: 30, unit: 'kg', a: `${T} kg`, w: [['M1', `${read.join(' + ')} = ${2 * T}. This counts every parcel twice`], ['A1', `${2 * T} ÷ 2 = ${T}`]], note: 'Trying masses that fit all three pictures is also a correct method.' },
      { t: ['6.08.04'], needs: [1], q: 'Work out the mass of each parcel.', marks: 1, space: 20, lines: L.map((l) => l + '  (kg)'), a: L.map((l, i) => `${l} ${m[i]} kg`).join(',  '), w: [['B1', L.map((l, i) => `${l}: ${T} ${M} ${T - m[i]}`).join(',  ')]], note: 'All three are needed for the mark. Take the mass of the other two parcels away from the total. Follow through from part (b) if the three masses are positive.' },
    ] };
  });

  /* ---------- H14 Listing and counting (4) ---------- */
  RS.paperQ('H14', 'park-paths', (r) => {
    const v = until(() => { const [W, H] = r.pick([[4, 2], [2, 4], [3, 2], [2, 3]]), [px, py] = r.pick([[2, 1], [1, 2], [3, 1], [1, 3], [4, 1], [1, 4]]); if (px > W || py > H || (px === W && py === H)) return null;
      const go = (x, y, X, Y, shut) => (x > X || y > Y || (shut && x === px && y === py) ? 0 : x === X && y === Y ? 1 : go(x + 1, y, X, Y, shut) + go(x, y + 1, X, Y, shut));
      const near = go(0, 0, px, py), all = go(0, 0, W, H), on = go(px, py, W, H), open = go(0, 0, W, H, true); same(all - near * on, open, 'routes'); return open > 0 && new Set([near, all, open]).size === 3 && { W, H, px, py, near, all, on, open, n: (x, y) => go(0, 0, x, y) }; });
    const { W, H, px, py } = v, s = W === 4 ? 11.5 : 13, x0 = 11, y0 = 6, [place, fin] = r.pick([['pond', 'café'], ['statue', 'gate'], ['fountain', 'playground'], ['bandstand', 'car park']]), who = r.name();
    const map = (nums) => ({ w: W * s + 22, h: H * s + 12, draw(d) {
      for (let i = 0; i <= W; i++) d.line(x0 + i * s, y0, x0 + i * s, y0 + H * s, { w: 0.8, color: [120, 130, 145] }); for (let j = 0; j <= H; j++) d.line(x0, y0 + j * s, x0 + W * s, y0 + j * s, { w: 0.8, color: [120, 130, 145] });
      if (nums) { for (let i = 0; i <= W; i++) for (let j = 0; j <= H; j++) if (i + j) { d.circle(x0 + i * s, y0 + j * s, 2.9, { fill: WHITE, w: 0.3 }); d.text(String(v.n(i, j)), x0 + i * s, y0 + j * s, { size: 8, color: RS.PK.RED }); } d.text('S', x0 - 4, y0 - 3, { size: 10, bold: true }); return; }
      for (const [x, y, t, dx, dy] of [[0, 0, 'S', -4, -3], [px, py, 'P', px === W ? 4 : 3.6, py === H ? 4 : 3.8], [W, H, 'F', 4.5, 3]]) { d.circle(x0 + x * s, y0 + y * s, 1.4, { fill: INK, w: 0.3 }); d.text(t, x0 + x * s + dx, y0 + y * s + dy, { size: 10, bold: true }); }
    } });
    return { q: `The lines on this map are paths in a park. ${who} starts at S and walks to the ${fin} at F. The ${place} is at P. ${who} only ever walks **right** or **down** the map.`, side: true, diagram: map(false), parts: [
      { t: ['5.02.04'], solo: true, q: 'How many different routes are there from S to P?', marks: 1, space: 0, a: `${v.near}`, w: [['B1', `${[...new Set(range(0, 2 ** (px + py) - 1).map((b) => range(0, px + py - 1).map((i) => (b >> i) & 1 ? 'R' : 'D').join('')).filter((t) => t.split('R').length - 1 === px))].join(', ')}   (R is right, D is down)`]] },
      { t: ['5.02.04'], solo: true, q: 'How many different routes are there from S to F?', marks: 2, space: 28, lines: ['Number of routes'], a: `${v.all}`, ad: map(true), w: [['M1', 'Write on each crossing the number of routes to it. Add the number above and the number to the left'], ['A1', `The number at F is ${v.all}`]], note: 'Listing the routes in order is also a correct method. Give M1 for a list in a clear order with at least half of the routes.' },
      { t: ['5.02.04'], solo: true, needs: [0, 1], pre: `One day the paths at the ${place} are flooded, so ${who} cannot go through P.`, q: 'How many routes from S to F are there now?', marks: 1, space: 20, a: `${v.open}`, w: [['B1', `Routes through P: ${v.near} × ${v.on} = ${v.near * v.on},  ${v.all} ${M} ${v.near * v.on} = ${v.open}`]], note: 'Follow through from parts (a) and (b) if the method is shown.' },
    ] };
  });

  RS.paperQ('H14', 'brass-digits', (r) => {
    const v = until(() => { const d = r.int(2, 9), j = r.int(2, 9), N = 100 + 10 * j, m = 10 * r.int(4, 9); return { d, j, N, m }; }, (q) => q.d !== q.j && q.m !== 10 * q.d), { d, N, m } = v, list = range(1, N).map(String);
    const has = list.filter((t) => t.includes(d)), used = sum(list.map((t) => t.split(String(d)).length - 1)), units = list.filter((t) => t.endsWith(d)).length, tens = list.filter((t) => t.length > 1 && t[t.length - 2] === String(d)).length, both = list.filter((t) => t.endsWith('' + d + d));
    same(units + tens, used, 'digits'); same(used - both.length, has.length, 'digits'); const ends = range(1, m).filter((n) => n % 10 === d).length, place = r.pick(['hotel', 'block of flats', 'student hall']);
    const tenList = [`${d}0 to ${d}9`].concat(tens > 10 ? [`1${d}0 to 1${d}9`] : []).join(' and ');
    return { q: `The doors in a new ${place} are numbered 1, 2, 3 and so on, up to ${N}.\nEvery digit is a separate piece of brass. For example, door 112 needs two brass 1s and one brass 2.`, parts: [
      { t: ['5.01.06'], solo: true, q: `How many of the door numbers from 1 to ${m} **end** in ${d}?`, marks: 1, space: 0, a: `${ends}`, w: [['B1', range(1, m).filter((n) => n % 10 === d).join(', ')]] },
      { t: ['5.01.06'], solo: true, q: `How many of the door numbers from 1 to ${N} have **at least one** ${d} in them?`, marks: 2, space: 34, a: `${has.length}`, w: [['M1', `${units} numbers end in ${d}. ${tens} numbers have ${d} in the tens place (${tenList})`], ['A1', `${both.join(' and ')} ${both.length > 1 ? 'are' : 'is'} counted twice: ${units} + ${tens} ${M} ${both.length} = ${has.length}`]], note: `Give M1 for ${units} or ${tens}, or for a clear list in order. The answer ${used} scores 1 mark.` },
      { t: ['5.01.06'], solo: true, needs: [1], q: `How many brass ${d}s are needed for all ${N} doors?`, marks: 1, space: 18, a: `${used}`, w: [['B1', `${both.join(' and ')} ${both.length > 1 ? 'each need' : 'needs'} two: ${has.length} + ${both.length} = ${used}`]], note: 'Follow through from their answer to part (b).' },
    ] };
  });

  RS.paperQ('H14', 'exact-coins', (r) => {
    const [C, amounts, bigs] = r.pick([[[50, 20, 10], [70, 80, 90, 100, 110], [140, 160, 180, 190, 210, 240]], [[20, 10, 5], [30, 35, 40, 45], [65, 75, 85, 95]], [[10, 5, 2], [25, 26, 27, 28, 29, 30], [38, 39, 47, 48]], [[5, 2, 1], [8, 9, 10, 11], [13, 14, 18, 19]]]);
    const A = r.pick(amounts), B = r.pick(bigs), money = (p) => (p < 100 ? p + 'p' : F.money(p / 100)), [x, y, z] = C;
    const ways = (T) => { const o = []; for (let i = 0; i * x <= T; i++) for (let j = 0; i * x + j * y <= T; j++) if ((T - i * x - j * y) % z === 0) o.push([i, j, (T - i * x - j * y) / z]); return o; };
    // a second count that builds the ways up coin by coin
    const table = Array(A + 1).fill(0); table[0] = 1; for (const c of C) for (let t = c; t <= A; t++) table[t] += table[t - c];
    const W = ways(A), few = Math.min(...ways(B).map(sum)), best = only(ways(B).filter((w) => sum(w) === few), 'fewest'); same(table[A], W.length, 'coins');
    const tag = (w) => w.map((n, i) => (n ? `${n} × ${C[i]}p` : '')).filter(Boolean).join(' + '), rows = [...new Set(W.map((w) => w[0]))].map((i) => [i, W.filter((w) => w[0] === i)]), what = z < 5 ? 'An old sweet machine' : 'A ' + r.pick(['snack', 'locker', 'ticket', 'photo']) + ' machine';
    const line = ([i, l]) => `${cap(WORD[i])} ${x}p coin${i === 1 ? '' : 's'}: ${l.length} way${l.length === 1 ? '' : 's'}   (number of ${y}p coins: ${l.map((w) => w[1]).join(', ')})`;
    return { q: `${what} only takes ${x}p, ${y}p and ${z}p coins. It does not give change, so you must put in the exact money.`, parts: [
      { t: ['5.02.04'], solo: true, q: `What is the smallest number of coins that makes ${money(B)}?`, marks: 1, space: 14, a: `${few}`, w: [['B1', tag(best)]] },
      { t: ['5.02.04'], solo: true, own: true, pre: `The order of the coins does not matter. For example, ${y}p then ${z}p is the same way as ${z}p then ${y}p. You do not have to use every kind of coin.`, q: `How many different ways are there to make exactly ${money(A)} with ${x}p, ${y}p and ${z}p coins? Show how you know that you have found them all.`, marks: 3, space: 58, a: `${W.length} ways`, w: [['M1', line(rows[rows.length - 1])], ...rows.slice(0, -1).reverse().map((q, i) => [i === rows.length - 2 ? 'M1' : '', line(q)]), ['A1', `${rows.map((q) => q[1].length).reverse().join(' + ')} = ${W.length} ways`]], note: `The rest of the money is made of ${z}p coins. Give M1 for a list in a clear order and M1 for at least ${Math.ceil(W.length * 0.7)} different correct ways.` },
    ] };
  });

  /* ---------- H15 Using a new rule (5) ---------- */
  RS.paperQ('H15', 'new-sign', (r) => {
    const f = r.pick([
      { say: 'add the two numbers, then multiply by the first number', do: (a, b) => a * (a + b), eg: (a, b) => `(${a} + ${b}) × ${a} = ${a + b} × ${a}`, w: (a, b, R) => [['M1', `Undo the multiplying: ${R} ÷ ${a} = ${a + b}`], ['A1', `${a + b} ${M} ${a} = ${b}`]], twin: (n) => `The two numbers add up to twice the number, so 2 × the number × the number = ${2 * n * n}. The number × itself = ${n * n}` },
      { say: 'multiply the two numbers, then take away the second number', do: (a, b) => a * b - b, eg: (a, b) => `${a} × ${b} ${M} ${b} = ${a * b} ${M} ${b}`, w: (a, b, R) => [['M1', `${a} lots of the number take away 1 lot leaves ${a - 1} lots, so ${a - 1} lots make ${R}`], ['A1', `${R} ÷ ${a - 1} = ${b}`]], twin: (n) => `Try numbers: ${n} × ${n} ${M} ${n} = ${n * n - n}` },
      { say: 'multiply the two numbers, then add the first number twice', do: (a, b) => a * b + 2 * a, eg: (a, b) => `${a} × ${b} + ${a} + ${a} = ${a * b} + ${2 * a}`, w: (a, b, R) => [['M1', `Take away ${a} twice: ${R} ${M} ${2 * a} = ${a * b}`], ['A1', `${a * b} ÷ ${a} = ${b}`]], twin: (n) => `Try numbers: ${n} × ${n} + ${n} + ${n} = ${n * n + 2 * n}` },
    ]), S = '◆', G = '□';
    const v = until(() => ({ e: [r.int(2, 5), r.int(3, 9)], a: [r.int(4, 9), r.int(3, 9)], b: [r.int(4, 8), r.int(5, 12)], n: r.int(5, 9), c: [r.int(2, 4), r.int(5, 8)] }), (q) => new Set([q.e, q.a, q.b, q.c].flatMap((p) => p)).size >= 6 && q.e[0] !== q.e[1] && q.a[0] !== q.a[1] && q.b[0] !== q.b[1] && q.n !== q.b[1] && !q.e.includes(f.do(...q.e)) && new Set([f.do(...q.a), q.b[1], q.n]).size === 3 && new Set([q.e, q.a, q.b, [q.n, q.n], q.c].map((p) => f.do(...p))).size === 5 && f.do(...q.c) !== f.do(q.c[1], q.c[0]));
    const op = (a, b) => `${a} ${S} ${b}`, R = f.do(...v.b), R2 = f.do(v.n, v.n); same(only(range(1, 300).filter((n) => f.do(v.b[0], n) === R), 'gap'), v.b[1], 'gap'); same(only(range(1, 300).filter((n) => f.do(n, n) === R2), 'twin'), v.n, 'twin');
    const who = r.name(), [c, d] = v.c;
    return { q: `The sign ${S} has a new meaning: ${f.say}.\nFor example, ${op(...v.e)} = ${f.eg(...v.e)} = ${f.do(...v.e)}.`, parts: [
      { t: ['6.04.05'], q: `Work out ${op(...v.a)}`, marks: 1, space: 0, a: `${f.do(...v.a)}`, w: [['B1', f.eg(...v.a) + ` = ${f.do(...v.a)}`]] },
      { t: ['6.04.03'], q: `Find the missing number.   ${op(v.b[0], G)} = ${R}`, marks: 2, space: 26, a: `${v.b[1]}`, w: f.w(...v.b, R), note: 'Try and improve is fine.' },
      { t: ['6.04.03'], q: `The same number goes in both boxes. Find the number.   ${op(G, G)} = ${R2}`, marks: 1, space: 18, a: `${v.n}`, w: [['B1', f.twin(v.n)]] },
      { t: ['6.04.05'], pre: `${who} says, “Swapping the two numbers around never changes the answer.”`, q: `Show that ${who} is wrong.`, marks: 1, space: 18, line: false, a: `For example, ${op(c, d)} = ${f.do(c, d)} but ${op(d, c)} = ${f.do(d, c)}.`, note: 'Accept any two different numbers with both answers worked out correctly.' },
    ] };
  });

  RS.paperQ('H15', 'crushing-numbers', (r) => {
    const crush = (n) => [...String(n)].reduce((a, c) => a * +c, 1), chain = (n) => { const l = [n]; while (n > 9) l.push((n = crush(n))); return l; }, two = range(10, 99), arrow = (l) => l.join(' → ');
    const goal = r.pick([12, 16, 18, 24, 36]), all = two.filter((n) => crush(n) === goal), a = r.pick(two.filter((n) => chain(n).length === 4 && !chain(n).includes(goal) && n % 10 && chain(n)[3] !== 0));
    const eg = r.pick(two.filter((n) => chain(n).length === 3 && chain(n)[2] !== 0 && !chain(n).includes(goal) && !chain(a).includes(n) && ![25, 91].includes(n) && n >= 30 && chain(n)[1] !== chain(a)[2])), who = r.name();
    if (two.some((n) => /5/.test(n) && /[02468]/.test(n) && chain(n).pop() !== 0)) throw new Error('five and even');
    const pairs = range(1, 9).filter((i) => goal % i === 0 && goal / i <= 9 && i <= goal / i);
    const last = r.pick([
      () => { const l = two.filter((n) => chain(n).length === 3); return ['What is the **smallest** two-digit number that takes exactly two steps to reach one digit?', l[0], `${arrow(chain(l[0]))}. Every smaller two-digit number takes one step`]; },
      () => { const l = two.filter((n) => chain(n).length === 2 && crush(n) !== 0); return ['What is the **largest** two-digit number that reaches one digit, but not 0, in just one step?', l[l.length - 1], `${arrow(chain(l[l.length - 1]))}. The digits of 92 multiply to 18, which has two digits`]; },
      () => { const l = two.filter((n) => crush(n) === 0); return ['How many two-digit numbers become 0 in just one step?', l.length, `They need a 0 digit: ${l.join(', ')}`]; }])();
    return { q: `To **crush** a number, multiply its digits together. Keep crushing until there is only one digit left.\nFor example, ${eg} takes two steps:   ${arrow(chain(eg))}   because ${[...String(eg)].join(' × ')} = ${chain(eg)[1]} and ${[...String(chain(eg)[1])].join(' × ')} = ${chain(eg)[2]}.`, parts: [
      { t: ['5.02.06'], q: `Crush ${a} until there is only one digit left. Write down every step.`, marks: 1, space: 15, line: false, a: arrow(chain(a)), note: 'All three steps are needed.' },
      { t: ['5.02.10', '5.08.05'], q: `Find **all** the two-digit numbers that become ${goal} after one step.`, marks: 2, space: 24, a: all.join(', '), w: [['M1', `Digits that multiply to ${goal}: ${pairs.map((i) => `${i} × ${goal / i}`).join(', ')}`], ['A1', `Write each pair both ways round if the digits are different: ${all.join(', ')}`]], note: `Give 1 mark for at least ${all.length - 1 - (all.length > 3 ? 1 : 0)} of the numbers with no more than one wrong number.` },
      { t: ['5.02.09'], pre: `${who} says, “If a two-digit number has one digit that is 5 and one digit that is even, it always ends up as 0.”`, q: `Explain why ${who} is right.`, marks: 1, space: 17, line: false, a: '5 times an even number is a multiple of 10, so it ends in 0. Multiplying by 0 then gives 0.', note: 'The answer must say that 5 × an even number ends in 0 (or is a multiple of 10). Examples alone are not enough, unless all of 5 × 0, 5 × 2, 5 × 4, 5 × 6 and 5 × 8 are shown.' },
      { t: ['5.02.10'], solo: true, q: last[0], marks: 1, space: 18, a: `${last[1]}`, w: [['B1', last[2]]] },
    ] };
  });

  RS.paperQ('H15', 'runs-of-numbers', (r) => {
    const [k, j] = r.pick([[3, 5], [3, 7], [5, 3], [5, 7]]), total = (n, s) => sum(range(s, s + n - 1)), isRun = (n, T) => range(1, T).some((s) => total(n, s) === T), join = (s, n = k) => range(s, s + n - 1).join(' + ');
    const v = until(() => ({ e: r.int(2, 6), a: r.int(8, 15), b: r.int(17, 34), no: k * r.int(14, 30) + r.int(1, k - 1), from: r.int(40, 130) }), (q) => q.a !== q.e && q.from % (k * j) !== 0 && q.no % 10 !== 0 && ![q.a, q.b].some((x) => total(k, x) === Math.ceil(q.from / (k * j)) * k * j));
    const T = total(k, v.b), mid = v.b + (k - 1) / 2, both = range(v.from + 1, 400).find((n) => isRun(k, n) && isRun(j, n)); same(both, Math.ceil(v.from / (k * j)) * k * j, 'both'); same(only(range(1, T).filter((s) => total(k, s) === T), 'run'), v.b, 'run'); if (isRun(k, v.no)) throw new Error('is a run');
    const who = r.name(), h = (n) => (n - 1) / 2, midj = both / j, midk = both / k;
    return { q: `A **${k}-run total** is what you get when you add ${WORD[k]} whole numbers in a row, starting from 1 or more.\nFor example, ${join(v.e)} = ${total(k, v.e)}, so ${total(k, v.e)} is a ${k}-run total.`, parts: [
      { t: ['5.02.02'], q: `Work out the ${k}-run total that starts with ${v.a}.`, marks: 1, space: 0, a: `${total(k, v.a)}`, w: [['B1', `${join(v.a)} = ${total(k, v.a)}`]] },
      { t: ['5.02.09'], solo: true, q: `${T} is a ${k}-run total. Write down the ${WORD[k]} numbers in the run.`, marks: 1, space: 18, a: range(v.b, v.b + k - 1).join(', '), w: [['B1', `The middle number is ${T} ÷ ${k} = ${mid}`]] },
      { t: ['5.02.09'], q: `Explain why ${v.no} is **not** a ${k}-run total.`, marks: 1, space: 18, line: false, a: `The total is always ${k} times the middle number, so it is a multiple of ${k}. ${v.no} is not a multiple of ${k}.`, note: `Also accept that ${v.no} ÷ ${k} is not a whole number, or that the total just below ${v.no} is ${v.no - v.no % k} and the next one is ${v.no - v.no % k + k}.` },
      { t: ['5.02.09', '5.08.06'], pre: `A **${j}-run total** is what you get when you add ${WORD[j]} whole numbers in a row.`, q: `Find the smallest number greater than ${v.from} that is a ${k}-run total **and** a ${j}-run total.`, marks: 2, space: 28, a: `${both}`, w: [['M1', `It must be a multiple of ${k} and a multiple of ${j}, so a multiple of ${k * j}`], ['A1', `The first multiple of ${k * j} after ${v.from} is ${both}`]], note: `Check: ${join(midk - h(k))} = ${both} and ${join(midj - h(j), j)} = ${both}. Listing the totals of both kinds until one matches is also a correct method: M1 for both lists.` },
    ] };
  });
})();
