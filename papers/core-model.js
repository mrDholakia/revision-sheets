/* Unstuck. Copyright (c) 2026 Mr Dholakia. All rights reserved. See LICENSE. */
/* Model questions: copy this style. */
(function () {
  const RS = window.RS, F = RS.fmt, { axes, shape, RED } = RS.PK;

  RS.paperQ('N10', 'four-equations', function four(r) {
    const x1 = r.int(3, 9), a1 = r.int(3, 7), b1 = r.int(2, 11);
    const x2 = r.int(3, 8), d2 = r.int(3, 6), b2 = r.int(2, 9), n2 = x2 * d2;
    const x3 = r.int(2, 6), b3 = r.int(1, 5), k3 = r.int(3, 6), a3 = 2;
    const x4 = r.int(2, 7), c4 = r.int(2, 4), a4 = c4 + r.int(2, 4), b4 = r.int(2, 9), d4 = (a4 - c4) * x4 + b4;
    if (new Set([x1, n2, x3, x4]).size < 3) return four(r); // not the same answer again and again
    return { q: 'Solve these equations.', cols: 2, parts: [
      { t: ['7.12.06', '7.03.07'], q: `${a1}x + ${b1} = ${a1 * x1 + b1}`, marks: 2, a: `x = ${x1}`, w: [['M1', `${a1}x = ${a1 * x1}`], ['A1', `x = ${x1}`]] },
      { t: ['7.12.06', '7.03.07'], q: `{y|${d2}} ${F.MINUS} ${b2} = ${x2 - b2 < 0 ? F.MINUS + (b2 - x2) : x2 - b2}`, marks: 2, a: `y = ${n2}`, w: [['M1', `{y|${d2}} = ${x2}`], ['A1', `y = ${x2} × ${d2} = ${n2}`]] },
      { t: ['7.03.08', '7.16.05'], q: `${k3}(${a3}p + ${b3}) = ${k3 * (a3 * x3 + b3)}`, marks: 2, a: `p = ${x3}`, w: [['M1', `2p + ${b3} = ${a3 * x3 + b3}`], ['A1', `2p = ${2 * x3}, so p = ${x3}`]], note: 'Expanding the bracket first is also a correct method.' },
      { t: ['7.03.08', '7.16.05'], q: `${a4}n + ${b4} = ${c4}n + ${d4}`, marks: 2, a: `n = ${x4}`, w: [['M1', `${a4 - c4}n + ${b4} = ${d4}`], ['A1', `${a4 - c4}n = ${d4 - b4}, so n = ${x4}`]] },
    ] };
  });

  RS.paperQ('N14', 'reflect-rotate-describe', (r) => {
    const a = r.int(1, 2), b = r.int(1, 2), w = r.int(2, 3), h = r.not(2, 4, [w]), up = r.chance(0.5), [m1, m2] = up ? ['x', 'y'] : ['y', 'x'];
    const A = [[a, b], [a + w, b], [a, b + h]], B = A.map(([x, y]) => (up ? [x, -y] : [-x, y])), C = A.map(([x, y]) => [-x, -y]);
    const g = (plot) => axes({ x: [-6, 6], y: [-6, 6], s: 6, plot });
    return { q: 'Triangle A is drawn on the grid.', diagram: g((d, X, Y) => shape(d, X, Y, A, 'A')), parts: [
      { t: ['7.13.08'], q: `Reflect triangle A in the ${m1}-axis. Label the new triangle B.`, marks: 2, space: 0, a: `B has corners ${B.map(([x, y]) => `(${F.n(x)}, ${F.n(y)})`).join(', ')}`, w: [['M1', 'A reflection of A in either axis'], ['A1', 'All three corners in the right place']],
        ad: g((d, X, Y) => { shape(d, X, Y, A, 'A'); shape(d, X, Y, B, 'B', { color: RED }); shape(d, X, Y, C, 'C', { color: RED }); }) },
      { t: ['7.13.10'], q: 'Rotate triangle A by 180° about (0, 0). Label the new triangle C.', marks: 3, space: 0, a: `C has corners ${C.map(([x, y]) => `(${F.n(x)}, ${F.n(y)})`).join(', ')}`, w: [['M1', 'Turned the right way round: a half turn'], ['M1', 'At least one corner in the right place'], ['A1', 'All three corners in the right place']], note: 'Triangle C is on the grid under part (a).' },
      { t: ['7.13.09'], needs: [0, 1], q: 'Describe fully the single transformation that maps triangle B onto triangle C.', marks: 2, space: 18, line: false, a: `Reflection in the ${m2}-axis`, w: [['B1', 'Reflection'], ['B1', `In the ${m2}-axis (or the line ${m1} = 0)`]], note: 'Give no marks if more than one transformation is described.' },
    ] };
  });

  RS.paperQ('C04', 'next-terms', (r) => {
    const a = r.int(30, 60), d = r.int(4, 9), s = r.int(3, 9), k = r.pick([2, 3]);
    return { q: 'Write the next two numbers in each sequence.', parts: [
      { t: ['7.18.02'], q: `${[0, 1, 2, 3].map((i) => a - i * d).join(',  ')}`, marks: 2, space: 0, lines: ['Next', 'then'], a: `${F.n(a - 4 * d)} and ${F.n(a - 5 * d)}`, w: [['B1', `Subtract ${d}: ${F.n(a - 4 * d)}`], ['B1', F.n(a - 5 * d)]] },
      { t: ['7.18.02'], q: `${[0, 1, 2, 3].map((i) => s * k ** i).join(',  ')}`, marks: 2, space: 0, lines: ['Next', 'then'], a: `${s * k ** 4} and ${s * k ** 5}`, w: [['B1', `Multiply by ${k}: ${s * k ** 4}`], ['B1', `${s * k ** 5}`]] },
    ] };
  });
})();
