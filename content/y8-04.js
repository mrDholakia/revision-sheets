/* Year 8 · Unit 8.04 Simultaneous Equations */
(function () {
  const { topic, fmt: F } = RS;
  const n = F.n, b = F.b, ex = F.expr;

  /** 'ax + by = c' */
  const eqs = (e, X = 'x', Y = 'y') => ex([[e[0], X], [e[1], Y]]) + ' = ' + n(e[2]);
  /** 'a × X + b × Y' for a check line, e.g. 3 × 2 − (−4) written as 3 × 2 − 4 × ... */
  const chk = (a, bb, X, Y) => (a === 1 ? b(X) : a === -1 ? '−' + b(X) : n(a) + ' × ' + b(X)) + ' ' + (bb < 0 ? '− ' : '+ ') + (Math.abs(bb) === 1 ? b(Y) : Math.abs(bb) + ' × ' + b(Y));
  const det = (e1, e2) => e1[0] * e2[1] - e2[0] * e1[1];

  /** Working lines for solving by elimination (eliminating the second letter).
      e1, e2 = [a, b, c] for a·X + b·Y = c; sol = [x, y]. */
  function elimWorking(e1, e2, sol, X = 'x', Y = 'y') {
    const w = [eqs(e1, X, Y) + '   (1)', eqs(e2, X, Y) + '   (2)'];
    const L = F.lcm(Math.abs(e1[1]), Math.abs(e2[1])), m1 = L / Math.abs(e1[1]), m2 = L / Math.abs(e2[1]);
    const E1 = e1.map((v) => v * m1), E2 = e2.map((v) => v * m2);
    let l1 = '(1)', l2 = '(2)', next = 3;
    if (m1 !== 1) { l1 = '(' + next++ + ')'; w.push('(1) × ' + m1 + ':   ' + eqs(E1, X, Y) + '   ' + l1); }
    if (m2 !== 1) { l2 = '(' + next++ + ')'; w.push('(2) × ' + m2 + ':   ' + eqs(E2, X, Y) + '   ' + l2); }
    let A, C, step;
    if (Math.sign(E1[1]) === Math.sign(E2[1])) {
      A = E1[0] - E2[0]; C = E1[2] - E2[2]; step = 'Same signs, subtract ' + l1 + ' − ' + l2;
      if (A < 0) { A = -A; C = -C; step = 'Same signs, subtract ' + l2 + ' − ' + l1; }
    } else { A = E1[0] + E2[0]; C = E1[2] + E2[2]; step = 'Different signs, add ' + l1 + ' + ' + l2; }
    w.push(step + ':   ' + F.term(A, X) + ' = ' + n(C));
    if (A !== 1) w.push('÷ ' + b(A) + ':   ' + X + ' = ' + n(sol[0]));
    w.push(X + ' = ' + n(sol[0]) + ' into (1):   ' + ex([[e1[0] * sol[0], ''], [e1[1], Y]]) + ' = ' + n(e1[2]));
    w.push(e1[1] === 1 ? Y + ' = ' + n(sol[1]) : F.term(e1[1], Y) + ' = ' + n(e1[2] - e1[0] * sol[0]) + ',  so ' + Y + ' = ' + n(sol[1]));
    w.push('Check in (2):   ' + chk(e2[0], e2[1], sol[0], sol[1]) + ' = ' + n(e2[2]) + ' ✓');
    return w;
  }

  /** Working for substitution. (3) is y = P + Qx; (2) is a·x + b·y = q. */
  function subWorking(P, Q, e2, sol, pre) {
    const [a, bb, q] = e2, k = Math.abs(bb);
    const br = '(' + (Q > 0 ? ex([[Q, 'x'], [P, '']]) : ex([[P, ''], [Q, 'x']])) + ')';
    const w = pre.slice();
    w.push('Substitute (3) into (2):   ' + F.term(a, 'x') + ' ' + (bb < 0 ? '− ' : '+ ') + (k === 1 ? '' : k) + br + ' = ' + n(q));
    w.push(ex([[a, 'x'], [bb * P, ''], [bb * Q, 'x']]) + ' = ' + n(q));
    const A = a + bb * Q, C = q - bb * P;
    w.push(F.term(A, 'x') + ' = ' + n(C));
    if (A !== 1) w.push('x = ' + n(sol[0]));
    w.push('Substitute into (3):   y = ' + (P === 0 ? n(Q) + ' × ' + b(sol[0]) : n(P) + ' ' + F.signed(Q * sol[0])) + ' = ' + n(sol[1]));
    return w;
  }

  /* ---------- small graph for straight lines ---------- */
  /** a label on a white patch, so a line drawn underneath never strikes through it */
  const tag = (d, s2, x, y, o = {}) => {
    const size = o.size || 6, w = String(s2).length * size * 0.21 + 0.6, h = size * 0.36 + 0.3;
    const x0 = o.align === 'right' ? x - w + 0.3 : o.align === 'left' ? x - 0.3 : x - w / 2;
    d.poly([[x0, y - h / 2], [x0 + w, y - h / 2], [x0 + w, y + h / 2], [x0, y + h / 2]], { fill: [255, 255, 255], color: [255, 255, 255], w: 0.01 });
    d.text(s2, x, y, Object.assign({ size }, o));
  };
  /** Grid with numbered axes and the lines y = mx + c (the second dashed). With no lines it is printed axes for
   *  pupils to draw on. o: ymin, ymax, xmax (default 6), ux, uy (mm per unit). */
  function linesGraph(lines, o = {}) {
    const x0 = 0, x1 = o.xmax || 6, y0 = o.ymin != null ? o.ymin : -2, y1 = o.ymax != null ? o.ymax : 8;
    const ux = o.ux || 7, uy = o.uy || 3.2, left = 6, top = 4.5;
    const W = left + (x1 - x0) * ux + 4, H = top + (y1 - y0) * uy + (y0 === 0 ? 4.5 : 1.5);
    const X = (x) => left + (x - x0) * ux, Y = (y) => top + (y1 - y) * uy;
    const FAINT = [205, 210, 218], ys = uy < 3.6 ? 2 : 1;
    return {
      w: W, h: H,
      draw: (d) => {
        for (let x = x0; x <= x1; x++) d.line(X(x), Y(y0), X(x), Y(y1), { w: 0.12, color: FAINT });
        for (let y = y0; y <= y1; y++) d.line(X(x0), Y(y), X(x1), Y(y), { w: 0.12, color: FAINT });
        d.line(X(x0), Y(0), X(x1), Y(0), { w: 0.3 }); d.line(X(0), Y(y0), X(0), Y(y1), { w: 0.3 });
        lines.forEach(([m, c], i) => {
          // clip y = mx + c to the box
          let xa = x0, xb = x1;
          if (m !== 0) {
            const xs = [(y0 - c) / m, (y1 - c) / m].sort((p, q) => p - q);
            xa = Math.max(xa, xs[0]); xb = Math.min(xb, xs[1]);
          }
          if (xb > xa) d.line(X(xa), Y(m * xa + c), X(xb), Y(m * xb + c), { w: 0.5, dash: i === 1 });
        });
        // axis numbers last, on white patches, so a line never runs through them
        for (let x = x0 + 1; x <= x1; x++) tag(d, String(x), X(x), Y(0) + 2.2);
        for (let y = Math.ceil(y0 / ys) * ys; y <= y1; y += ys) tag(d, n(y), X(0) - 1.2, Y(y), { align: 'right' });
        d.text('x', X(x1) + 2, Y(0), { size: 7 }); d.text('y', X(0), Y(y1) - 2.4, { size: 7 });
      },
    };
  }
  /** printed axes for x = 0 to 4 that hold every y-value of both lines (and 0), about 50 mm tall */
  function blankAxes(L, ux = 11) {
    const ys = [0, 4].flatMap((x) => [L.m1 * x + L.c1, L.m2 * x + L.c2]).concat(0);
    const ymin = Math.min(...ys), ymax = Math.max(...ys);
    return linesGraph([], { xmax: 4, ux, ymin, ymax, uy: Math.min(5, (ymin === 0 ? 41 : 44) / (ymax - ymin)) });
  }
  /** y-values of both lines for x = 0 to 4 (and 0) span at most 12 units, so they fit the printed axes */
  const fits = (L) => { const ys = [0, 4].flatMap((x) => [L.m1 * x + L.c1, L.m2 * x + L.c2]).concat(0); return Math.max(...ys) - Math.min(...ys) <= 12; };
  const nb = (t) => t.replace(/ /g, '\u00a0'); // keep an equation on one line
  /** 'y = mx + c' */
  const lineEq = (m, c) => nb('y = ' + ex([[m, 'x'], [c, '']]));

  /* ---------- 8.04.01 ---------- */
  topic('8.04.01', {
    title: 'Simultaneous equations: elimination',
    notes: [
      'Simultaneous equations are two equations that are true **at the same time**. Label them (1) and (2).',
      '**Different signs** (+y and −y): **add**. **Same signs** (+y and +y): **subtract**.',
      'If no letter matches, **multiply** one (or both) equations first so that a letter has the same number in front.',
      'Solve for one letter, substitute it back to find the other, then **check** in the other equation.',
    ],
    example: {
      q: 'Solve  2x + y = 11  and  3x − y = 9',
      steps: ['Label: 2x + y = 11 (1),  3x − y = 9 (2)', 'Different signs, add (1) + (2):  5x = 20', '÷ 5:  x = 4', 'x = 4 into (1):  8 + y = 11, so y = 3', 'Check in (2):  3 × 4 − 3 = 9 ✓'],
      a: 'x = 4, y = 3',
    },
    tips: ['Write the step every time, e.g. "add (1) + (2)". When subtracting, subtract **every** term, including the numbers.', 'Same signs: subtract. Different signs: add. Remember "SSS": Same Signs Subtract.'],
    support: (r) => {
      const X1 = r.int(1, 8), Y1 = r.int(1, 8), a1 = r.int(1, 4), a2 = r.int(1, 4), c1 = r.int(1, 3);
      const e1 = [a1, c1, a1 * X1 + c1 * Y1], e2 = [a2, -c1, a2 * X1 - c1 * Y1];
      const X2 = r.int(1, 8), Y2 = r.int(1, 8), p1 = r.int(2, 5); let p2; do { p2 = r.int(1, 5); } while (p2 === p1);
      const c2 = r.int(1, 3), f1 = [p1, c2, p1 * X2 + c2 * Y2], f2 = [p2, c2, p2 * X2 + c2 * Y2];
      return { calc: false, parts: [
        { q: 'Solve  ' + eqs(e1) + '  and  ' + eqs(e2), a: 'x = ' + X1 + ', y = ' + Y1, w: elimWorking(e1, e2, [X1, Y1]).slice(2) },
        { q: 'Solve  ' + eqs(f1) + '  and  ' + eqs(f2), a: 'x = ' + X2 + ', y = ' + Y2, w: elimWorking(f1, f2, [X2, Y2]).slice(2) },
      ] };
    },
    core: (r) => {
      let e1, e2, X, Y;
      do {
        X = r.nz(-3, 8); Y = r.nz(-4, 8);
        const b1 = r.int(1, 3) * r.sign(), k = r.int(2, 3), b2 = b1 * k * r.sign();
        const a1 = r.int(1, 6), a2 = r.int(1, 6);
        e1 = [a1, b1, a1 * X + b1 * Y]; e2 = [a2, b2, a2 * X + b2 * Y];
        if (r.chance(0.5)) [e1, e2] = [e2, e1];
      } while (det(e1, e2) === 0);
      return { calc: false, q: 'Solve the simultaneous equations\n' + eqs(e1) + '\n' + eqs(e2), a: 'x = ' + n(X) + ', y = ' + n(Y), w: elimWorking(e1, e2, [X, Y]) };
    },
    extend: (r) => {
      let e1, e2, X, Y, b1, b2;
      do {
        X = r.nz(-4, 7); Y = r.nz(-4, 7);
        b1 = r.int(2, 5); b2 = r.int(2, 5) * r.sign();
        const a1 = r.int(2, 6), a2 = r.int(2, 6);
        e1 = [a1, b1, a1 * X + b1 * Y]; e2 = [a2, b2, a2 * X + b2 * Y];
      } while (det(e1, e2) === 0 || F.gcd(b1, b2) !== 1 || F.gcd(e1[0], e2[0]) === Math.min(e1[0], e2[0]));
      const [L1, L2] = r.shuffle(['a', 'b', 'p', 'q', 'm', 'n']).slice(0, 2).sort();
      // write (2) rearranged as  a·L1 = c − b·L2  so pupils must tidy it first
      const shown2 = F.term(e2[0], L1) + ' = ' + ex([[e2[2], ''], [-e2[1], L2]]);
      return { calc: false,
        q: 'Solve the simultaneous equations\n' + eqs(e1, L1, L2) + '\n' + shown2,
        a: L1 + ' = ' + n(X) + ', ' + L2 + ' = ' + n(Y),
        w: ['Rearrange the second:  ' + eqs(e2, L1, L2)].concat(elimWorking(e1, e2, [X, Y], L1, L2).slice(2)) };
    },
  });

  /* ---------- 8.04.02 ---------- */
  topic('8.04.02', {
    title: 'Simultaneous equations: substitution',
    notes: [
      'Substitution works when one equation can be written as **y = ...** or **x = ...** (one letter on its own).',
      'Rearrange it and label it (3): x + y = 7 becomes y = 7 − x.',
      'Replace that letter in the other equation, **keeping the bracket**, to get one equation with one letter.',
      'Solve it, substitute back into (3) for the other letter, then check.',
    ],
    example: {
      q: 'Solve  x + y = 7  and  3x − y = 5  by substitution',
      steps: ['Rearrange (1):  y = 7 − x   (3)', 'Substitute (3) into (2):  3x − (7 − x) = 5', '3x − 7 + x = 5, so 4x = 12, x = 3', 'Into (3):  y = 7 − 3 = 4', 'Check in (2):  9 − 4 = 5 ✓'],
      a: 'x = 3, y = 4',
    },
    tips: ['Keep the bracket: −(7 − x) means −7 **+** x, not −7 − x.', 'Check in a different equation from the one you used to find y.'],
    support: (r) => {
      const X1 = r.int(1, 9), k = r.int(2, 4), a1 = r.int(1, 4), e1 = [a1, 1, a1 * X1 + k * X1];
      const X2 = r.int(1, 9), d = r.int(1, 6), a2 = r.int(2, 4), Y2 = X2 + d, e2 = [a2, 1, a2 * X2 + Y2];
      return { calc: false, parts: [
        { q: 'Solve  y = ' + k + 'x  and  ' + eqs(e1), a: 'x = ' + X1 + ', y = ' + k * X1, w: subWorking(0, k, e1, [X1, k * X1], []).map((s) => s.replace('(3) into (2)', 'y = ' + k + 'x').replace('into (3)', 'back')) },
        { q: 'Solve  y = x + ' + d + '  and  ' + eqs(e2), a: 'x = ' + X2 + ', y = ' + Y2, w: subWorking(d, 1, e2, [X2, Y2], []).map((s) => s.replace('(3) into (2)', 'y = x + ' + d).replace('into (3)', 'back')) },
      ] };
    },
    core: (r) => {
      let X, Y, a, bb;
      do { X = r.int(1, 9); Y = r.int(1, 9); a = r.int(2, 5); bb = r.pick([-3, -2, -1, -1, 1, 2]); } while (a + -bb === 0 || a - bb === 0);
      const s = X + Y, e2 = [a, bb, a * X + bb * Y];
      const pre = ['x + y = ' + s + '   (1)', eqs(e2) + '   (2)', 'Rearrange (1):   y = ' + s + ' − x   (3)'];
      const w = subWorking(s, -1, e2, [X, Y], pre);
      w.push('Check in (2):   ' + chk(a, bb, X, Y) + ' = ' + n(e2[2]) + ' ✓');
      return { calc: false, q: 'Use substitution to solve\nx + y = ' + s + '\n' + eqs(e2), a: 'x = ' + X + ', y = ' + Y, w };
    },
    extend: (r) => {
      let X, Y, c, a, bb;
      do { X = r.nz(-4, 6); Y = r.nz(-5, 8); c = r.int(2, 4); a = r.int(2, 5); bb = r.pick([-3, -2, 2, 3]); } while (a - bb * c === 0);
      const p = c * X + Y, e2 = [a, bb, a * X + bb * Y];
      const pre = [c + 'x + y = ' + n(p) + '   (1)', eqs(e2) + '   (2)', 'Rearrange (1):   y = ' + ex([[p, ''], [-c, 'x']]) + '   (3)'];
      const w = subWorking(p, -c, e2, [X, Y], pre);
      w.push('Check in (2):   ' + chk(a, bb, X, Y) + ' = ' + n(e2[2]) + ' ✓');
      return { calc: false, q: 'Use substitution to solve\n' + c + 'x + y = ' + n(p) + '\n' + eqs(e2), a: 'x = ' + n(X) + ', y = ' + n(Y), w };
    },
  });

  /* ---------- 8.04.03 ---------- */
  const SHOP = [
    { a: 'pen', as: 'pens', b: 'ruler', bs: 'rulers', l: ['p', 'r'], lo: 3, hi: 16 },
    { a: 'burger', as: 'burgers', b: 'drink', bs: 'drinks', l: ['b', 'd'], lo: 10, hi: 50 },
    { a: 'coffee', as: 'coffees', b: 'cake', bs: 'cakes', l: ['c', 'k'], lo: 15, hi: 45 },
    { a: 'apple', as: 'apples', b: 'banana', bs: 'bananas', l: ['a', 'b'], lo: 4, hi: 12 },
    { a: 'adult ticket', as: 'adult tickets', b: 'child ticket', bs: 'child tickets', l: ['a', 'c'], whole: true },
  ];
  const pounds = (p) => (p % 100 === 0 ? '£' + p / 100 : F.money(p / 100));
  const cnt = (k, one, many) => k + ' ' + (k === 1 ? one : many);

  topic('8.04.03', {
    title: 'Forming and solving simultaneous equations',
    notes: [
      '**Define** your letters first: "Let b = the cost of a burger in pounds".',
      'Write **one equation for each fact** and label them (1) and (2).',
      'Solve by elimination or substitution.',
      'Answer the question **in context**, with units (e.g. "a burger costs £3.50").',
    ],
    example: {
      q: '2 burgers and 3 drinks cost £13. 4 burgers and 1 drink cost £16. Find the cost of each.',
      steps: ['Let b = cost of a burger, d = cost of a drink (£)', '2b + 3d = 13  (1),   4b + d = 16  (2)', '(1) × 2:  4b + 6d = 26  (3)', '(3) − (2):  5d = 10, so d = 2', 'Into (2):  4b + 2 = 16, so b = 3.5'],
      a: 'Burger £3.50, drink £2',
    },
    tips: ['Give the answer in words and units, not just "b = 3.5".', 'Two unknowns need two **different** facts: x + y = 4 and 2x + 2y = 8 are really the same equation.'],
    support: (r) => {
      if (r.chance(0.5)) {
        const y = r.int(3, 30), d = r.int(2, 20), x = y + d;
        return { q: 'Two numbers add up to ' + (x + y) + '. Their difference is ' + d + '.\nForm two equations and solve them to find the numbers.', a: x + ' and ' + y,
          w: ['Let the numbers be x and y (x is the bigger one)', 'x + y = ' + (x + y) + '  (1),   x − y = ' + d + '  (2)', 'Add (1) + (2):  2x = ' + 2 * x + ', so x = ' + x, 'Into (1):  ' + x + ' + y = ' + (x + y) + ', so y = ' + y] };
      }
      const c = r.int(4, 12), d = r.int(2, 8), a = c + d;
      return { q: 'An adult ticket costs £' + d + ' more than a child ticket. One adult ticket and one child ticket cost £' + (a + c) + ' altogether.\nForm two equations and solve them to find the cost of each ticket.', a: 'Adult £' + a + ', child £' + c,
        w: ['Let a = adult price, c = child price (£)', 'a + c = ' + (a + c) + '  (1),   a − c = ' + d + '  (2)', 'Add (1) + (2):  2a = ' + 2 * a + ', so a = ' + a, 'Into (1):  ' + a + ' + c = ' + (a + c) + ', so c = ' + c] };
    },
    core: (r) => {
      const s = r.pick(SHOP), nm = r.name(); let nm2; do { nm2 = r.name(); } while (nm2 === nm);
      let A, B, e1, e2;
      do {
        if (s.whole) { A = r.int(8, 20) * 100; B = r.int(4, 12) * 100; } else { A = r.int(s.lo, s.hi) * 10; B = r.int(s.lo, s.hi) * 10; }
        const a1 = r.int(1, 5), b1 = r.int(1, 5), a2 = r.int(1, 5), b2 = r.pick([1, b1, 2 * b1, 1]);
        e1 = [a1, b1, a1 * A + b1 * B]; e2 = [a2, b2, a2 * A + b2 * B];
      } while (det(e1, e2) === 0 || A === B || (s.whole && A < B));
      const [La, Lb] = s.l;
      const w = ['Let ' + La + ' = cost of ' + (s.a.startsWith('a') ? 'an ' : 'a ') + s.a + ', ' + Lb + ' = cost of a ' + s.b + ', in pence'].concat(elimWorking(e1, e2, [A, B], La, Lb));
      return { calc: false,
        q: nm + ' buys ' + cnt(e1[0], s.a, s.as) + ' and ' + cnt(e1[1], s.b, s.bs) + ' for ' + pounds(e1[2]) + '. ' + nm2 + ' buys ' + cnt(e2[0], s.a, s.as) + ' and ' + cnt(e2[1], s.b, s.bs) + ' for ' + pounds(e2[2]) + '.\nForm and solve simultaneous equations to find the cost of each item.',
        a: (s.a[0].toUpperCase() + s.a.slice(1)) + ' ' + pounds(A) + ', ' + s.b + ' ' + pounds(B), w };
    },
    extend: (r) => {
      const v = r.int(0, 3);
      if (v === 0) {
        const ch = r.int(5, 20), cw = r.int(3, 15), H = ch + cw, Lg = 2 * ch + 4 * cw;
        return { q: 'A farmer has some chickens and some cows. Altogether they have ' + H + ' heads and ' + Lg + ' legs.\nForm and solve simultaneous equations to find how many cows there are.', a: cw + ' cows (and ' + ch + ' chickens)',
          w: ['Let h = number of chickens, c = number of cows', 'h + c = ' + H + '  (1),   2h + 4c = ' + Lg + '  (2)', '(1) × 2:  2h + 2c = ' + 2 * H + '  (3)', '(2) − (3):  2c = ' + (Lg - 2 * H) + ', so c = ' + cw, 'Into (1):  h = ' + H + ' − ' + cw + ' = ' + ch] };
      }
      if (v === 1) {
        const Q = r.pick([20, 25, 30]), win = r.int(4, 6), lose = r.int(1, 2), c = r.int(Math.ceil(Q / 2), Q - 2), wr = Q - c, T = win * c - lose * wr;
        return { q: 'In a quiz with ' + Q + ' questions you score ' + win + ' marks for a correct answer and lose ' + lose + ' mark' + (lose > 1 ? 's' : '') + ' for a wrong answer. ' + r.name() + ' answered every question and scored ' + T + '.\nHow many questions were correct?', a: c + ' correct',
          w: ['Let c = number correct, w = number wrong', 'c + w = ' + Q + '  (1),   ' + win + 'c − ' + F.term(lose, 'w') + ' = ' + T + '  (2)', lose === 1 ? 'Add (1) + (2):  ' + (win + 1) + 'c = ' + (Q + T) : '(1) × 2:  2c + 2w = ' + 2 * Q + '  (3);  add (2) + (3):  ' + (win + 2) + 'c = ' + (T + 2 * Q), 'c = ' + c + ',  w = ' + wr] };
      }
      if (v === 2) {
        const nm = r.name(); let nm2; do { nm2 = r.name(); } while (nm2 === nm);
        const k = r.int(2, 3), t = r.int(2, 6), y = r.int(4, 12), x = k * (y + t) - t, S = x + y;
        return { q: nm + ' and ' + nm2 + "'s ages add up to " + S + '. In ' + t + ' years, ' + nm + ' will be ' + (k === 2 ? 'twice' : 'three times') + ' as old as ' + nm2 + '.\nForm and solve simultaneous equations to find their ages now.', a: nm + ' is ' + x + ', ' + nm2 + ' is ' + y,
          w: ['Let ' + nm + ' be x and ' + nm2 + ' be y years old now', 'x + y = ' + S + '  (1)', 'x + ' + t + ' = ' + k + '(y + ' + t + ')  →  x − ' + k + 'y = ' + (k * t - t) + '  (2)', '(1) − (2):  ' + (k + 1) + 'y = ' + (S - (k * t - t)) + ', so y = ' + y, 'x = ' + S + ' − ' + y + ' = ' + x] };
      }
      const wd = r.int(3, 9), m = r.int(2, 3), d = r.int(1, 6), len = m * wd + d, P = 2 * (wd + len);
      return { q: 'A rectangle has perimeter ' + P + ' cm. Its length is ' + d + ' cm more than ' + (m === 2 ? 'twice' : 'three times') + ' its width.\nForm and solve simultaneous equations to find its area.', a: len * wd + ' cm^2',
        w: ['Let l = length, w = width (cm)', '2l + 2w = ' + P + '  (1),   l = ' + m + 'w + ' + d + '  (2)', 'Substitute (2) into (1):  2(' + m + 'w + ' + d + ') + 2w = ' + P, (2 * m + 2) + 'w + ' + 2 * d + ' = ' + P + ', so w = ' + wd, 'l = ' + m + ' × ' + wd + ' + ' + d + ' = ' + len, 'Area = ' + len + ' × ' + wd + ' = ' + len * wd + ' cm^2'] };
    },
  });

  /* ---------- 8.04.04 ---------- */
  /** two lines through (p, q) with different gradients; the second is often written as x + y = s */
  function twoLines(r, pr, qr) {
    const p = r.int(pr[0], pr[1]), q = r.int(qr[0], qr[1]);
    const m1 = r.pick([1, 2, 3]), m2 = r.pick([-1, -1, -2]);
    return { p, q, m1, c1: q - m1 * p, m2, c2: q - m2 * p };
  }
  const eq2 = (m, c) => (m === -1 ? nb('x + y = ' + n(c)) : lineEq(m, c));

  topic('8.04.04', {
    title: 'Simultaneous equations: graphs',
    notes: [
      'Each equation is a straight line. Make a **table of values** and plot both lines on the same axes.',
      'Rearrange first if needed: x + y = 6 becomes y = 6 − x.',
      'The solution is the point where the lines **cross**, because it lies on both lines.',
      'Give **both** values: x = ... and y = ...',
    ],
    example: {
      q: 'Solve  x + y = 6  and  y = 2x − 3  by drawing their graphs.',
      steps: ['Tables for x = 0, 2, 4:  y = 6 − x gives 6, 4, 2', 'y = 2x − 3 gives −3, 1, 5', 'Plot both sets of points and join each with a ruler', 'They cross at (3, 3). Check: 3 + 3 = 6 and 2 × 3 − 3 = 3 ✓'],
      a: 'x = 3, y = 3',
    },
    tips: ['Read the crossing point carefully from the scale, and give the x value **and** the y value.', 'Parallel lines (the same gradient) never cross, so there is no solution.'],
    support: (r) => {
      let L; do { L = twoLines(r, [1, 5], [1, 6]); } while (Math.abs(L.c1) > 9 || L.c2 > 12);
      return {
        q: 'The graph shows the lines ' + lineEq(L.m1, L.c1) + ' (solid) and ' + eq2(L.m2, L.c2) + ' (dashed).',
        diagram: linesGraph([[L.m1, L.c1], [L.m2, L.c2]]),
        parts: [
          { q: 'Write down the coordinates of the point where the lines cross.', a: '(' + L.p + ', ' + L.q + ')' },
          { q: 'Write down the solution of the simultaneous equations. Check it in both equations.', a: 'x = ' + L.p + ', y = ' + L.q, w: [lineEq(L.m1, L.c1) + ':   ' + (L.m1 === 1 ? L.p : L.m1 + ' × ' + L.p) + (L.c1 ? ' ' + F.signed(L.c1) : '') + ' = ' + L.q + ' ✓', L.m2 === -1 ? L.p + ' + ' + L.q + ' = ' + L.c2 + ' ✓' : n(L.m2) + ' × ' + L.p + ' ' + F.signed(L.c2) + ' = ' + L.q + ' ✓'] },
        ],
      };
    },
    core: (r) => {
      let L, k = 0; do { L = twoLines(r, [1, 3], [1, 6]); } while ((Math.abs(L.c1) > 6 || L.c2 > 10 || !fits(L)) && ++k < 500);
      if (k >= 500) L = { p: 2, q: 3, m1: 1, c1: 1, m2: -1, c2: 5 }; // not reached in testing
      const xs = [0, 1, 2, 3, 4];
      const t1 = xs.map((x) => n(L.m1 * x + L.c1)), t2 = xs.map((x) => n(L.m2 * x + L.c2));
      return {
        q: 'Solve the simultaneous equations  ' + lineEq(L.m1, L.c1) + '  and  ' + eq2(L.m2, L.c2) + '  by drawing graphs.',
        diagram: blankAxes(L),
        parts: [
          { q: 'Complete a table of values for each equation, for x = 0, 1, 2, 3, 4.', a: lineEq(L.m1, L.c1) + ':  ' + t1.join(', ') + ';   y = ' + ex([[L.c2, ''], [L.m2, 'x']]) + ':  ' + t2.join(', '), w: L.m2 === -1 ? ['Rearrange: x + y = ' + L.c2 + ' becomes y = ' + L.c2 + ' − x'] : [] },
          { q: 'Draw both lines on the grid and write down the solution.', grid: 'dots', a: 'x = ' + L.p + ', y = ' + L.q, w: ['The lines cross at (' + L.p + ', ' + L.q + ')'] },
        ],
      };
    },
    extend: (r) => {
      let L, k = 0; do { L = twoLines(r, [1, 3], [1, 6]); } while ((Math.abs(L.c1) > 6 || L.c2 > 10 || L.m2 === -1 || !fits(L)) && ++k < 500);
      if (k >= 500) L = { p: 2, q: 3, m1: 1, c1: 1, m2: -2, c2: 7 }; // not reached in testing
      const s = r.int(3, 6), t = r.int(s + 2, 10), m = r.int(2, 3), c1 = r.int(1, 4), c2 = -r.int(1, 4);
      const xs = [0, 1, 2, 3, 4];
      return {
        diagram: blankAxes(L, 9),
        parts: [
          { q: 'Draw graphs for x = 0 to 4 to solve ' + lineEq(L.m1, L.c1) + ' and ' + nb(L.m2 * -1 + 'x + y = ' + n(L.c2)) + '.', grid: 'dots', a: 'x = ' + L.p + ', y = ' + L.q,
            w: ['Rearrange: y = ' + ex([[L.c2, ''], [L.m2, 'x']]), 'y-values: ' + xs.map((x) => n(L.m1 * x + L.c1)).join(', ') + '  and  ' + xs.map((x) => n(L.m2 * x + L.c2)).join(', '), 'The lines cross at (' + L.p + ', ' + L.q + ')'] },
          { q: 'Explain why ' + nb('x + y = ' + s) + ' and ' + nb('x + y = ' + t) + ' have no solution.', a: 'Both lines have gradient −1, so they are parallel and never cross. (x + y cannot be ' + s + ' and ' + t + ' at the same time.)' },
          { q: 'Without drawing, explain why ' + lineEq(m, c1) + ' and ' + lineEq(m, c2) + ' have no solution.', a: 'Both have gradient ' + m + ' but different y-intercepts (' + c1 + ' and ' + n(c2) + '), so the lines are parallel and never meet.' },
        ],
      };
    },
  });
})();
