/* Year 5 · Unit 5.11 BIDMAS */
(function () {
  const { topic, fmt: F } = RS;
  const n = F.n, M = F.MINUS;
  const c = (v) => (v < 0 ? M : '') + String(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const deg = (v) => n(v) + ' °C';

  /* ---------- a tiny BIDMAS evaluator for + − × (used for the brackets puzzle) ---------- */
  /** evaluate [n0, op, n1, op, n2, ...]: × first, then + and − left to right. neg = true if any step goes below 0 */
  const evalFlat = (t) => {
    const nums = [t[0]], ops = [];
    for (let i = 1; i < t.length; i += 2) {
      if (t[i] === '×') nums[nums.length - 1] *= t[i + 1];
      else { ops.push(t[i]); nums.push(t[i + 1]); }
    }
    let v = nums[0], neg = false;
    ops.forEach((op, i) => { v = op === '+' ? v + nums[i + 1] : v - nums[i + 1]; if (v < 0) neg = true; });
    return { v, neg };
  };
  const show = (t) => t.join(' ');
  /** put brackets round numbers i..j of a flat expression */
  const bracket = (t, i, j) => {
    const inner = t.slice(2 * i, 2 * j + 1), e = evalFlat(inner);
    const rest = t.slice(0, 2 * i).concat([e.v], t.slice(2 * j + 1)), out = evalFlat(rest);
    const s = t.slice(0, 2 * i).concat(['(' + show(inner) + ')'], t.slice(2 * j + 1));
    return { s: show(s), mid: show(rest), v: out.v, neg: e.neg || out.neg };
  };
  /** an expression of four numbers where exactly one bracket position gives the target */
  const bracketPuzzle = (r) => {
    for (;;) {
      const nums = [r.int(2, 9), r.int(2, 9), r.int(2, 9), r.int(2, 9)];
      const ops = [r.pick(['+', '−', '×']), r.pick(['+', '−', '×']), r.pick(['+', '−', '×'])];
      if (!ops.includes('×') || ops.every((o) => o === '×')) continue;
      const t = [nums[0], ops[0], nums[1], ops[1], nums[2], ops[2], nums[3]];
      const plain = evalFlat(t);
      if (plain.neg) continue;
      const opts = [[0, 1], [1, 2], [2, 3], [0, 2], [1, 3]].map(([i, j]) => bracket(t, i, j));
      const good = opts.filter((o) => !o.neg && o.v > 0 && o.v !== plain.v && o.v <= 200 && opts.filter((p) => p.v === o.v).length === 1);
      if (!good.length) continue;
      return { t, plain: plain.v, ans: r.pick(good) };
    }
  };

  topic('5.11.01', {
    title: 'Order of operations BIDMAS',
    notes: [
      '**BIDMAS** gives the order: **B**rackets, **I**ndices, **D**ivision and **M**ultiplication, **A**ddition and **S**ubtraction.',
      '× and ÷ are **equal partners**: work them from **left to right**.',
      '+ and − are equal partners too: work them from left to right.',
      'Write each step on a new line so you do not lose track.',
    ],
    example: { q: 'Work out 20 − 12 ÷ 4 × 2 + 3.', steps: ['No brackets or indices, so do ÷ and × first, left to right', '12 ÷ 4 = 3, then 3 × 2 = 6. Now it is 20 − 6 + 3', 'Then − and + left to right: 20 − 6 = 14, then 14 + 3 = 17'], a: '17' },
    tips: ['10 − 2 × 3 is not 8 × 3 = 24. Multiply first: 10 − 6 = 4.', 'Multiplication does not always come before division. Go left to right: 24 ÷ 6 × 2 = 4\u00a0×\u00a02\u00a0=\u00a08.'],
    support: (r) => {
      const a = r.int(2, 12), b = r.int(2, 9), cc = r.int(2, 9);
      const d = r.int(2, 6), e = r.int(2, 6), f = d * e + r.int(1, 15);
      const q = r.int(2, 6), k = r.int(2, 6), s = r.int(2, 5), p = q * k;
      return { calc: false, parts: [
        { q: 'Work out ' + a + ' + ' + b + ' × ' + cc, a: String(a + b * cc), w: [b + ' × ' + cc + ' = ' + b * cc + ' first, then ' + a + ' + ' + b * cc] },
        { q: 'Work out ' + f + ' − ' + d + ' × ' + e, a: String(f - d * e), w: [d + ' × ' + e + ' = ' + d * e + ' first, then ' + f + ' − ' + d * e] },
        { q: 'Work out ' + p + ' ÷ ' + q + ' × ' + s, a: String(k * s), w: ['Left to right: ' + p + ' ÷ ' + q + ' = ' + k + ', then ' + k + ' × ' + s + ' = ' + k * s] },
      ] };
    },
    core: (r) => {
      const cc = r.int(2, 6), k = r.int(2, 6), d = r.int(2, 4), b = cc * k, P = k * d, a = P + r.int(2, 20), e = r.int(2, 9);
      const ee = r.int(2, 5), kk = r.int(2, 5), D = ee * kk, A = r.int(12, 30), B = r.int(2, A - 2), C = r.int(6, 12);
      const v2 = A - B + C - kk;
      return { calc: false, parts: [
        { q: 'Work out ' + a + ' − ' + b + ' ÷ ' + cc + ' × ' + d + ' + ' + e, a: String(a - P + e), w: [b + ' ÷ ' + cc + ' = ' + k + ', then ' + k + ' × ' + d + ' = ' + P, a + ' − ' + P + ' = ' + (a - P) + ', then + ' + e + ' = ' + (a - P + e)] },
        { q: 'Work out ' + A + ' − ' + B + ' + ' + C + ' − ' + D + ' ÷ ' + ee, a: String(v2), w: [D + ' ÷ ' + ee + ' = ' + kk + ' first', A + ' − ' + B + ' = ' + (A - B) + ',  + ' + C + ' = ' + (A - B + C) + ',  − ' + kk + ' = ' + v2] },
      ] };
    },
    extend: (r) => {
      const q = r.int(2, 6), s = r.not(2, 6, [q]), m = r.int(2, 4), p = q * s * m, nm = r.name();
      const a = r.int(3, 9), b = r.int(3, 9), d = r.int(2, 6), k = r.int(2, 6), cc = d * k, e = r.int(2, 9), f = r.int(2, 5);
      const v = a * b - k + e * f;
      return { calc: false, parts: [
        { q: nm + ' says ' + p + ' ÷ ' + q + ' × ' + s + ' = ' + m + '. Explain the mistake and find the correct answer.', a: String(p / q * s) + '. ' + nm + ' did the × first, but ÷ and × go left to right.', w: [nm + ' did ' + q + ' × ' + s + ' = ' + q * s + ' first.', 'Correct: ' + p + ' ÷ ' + q + ' = ' + p / q + ', then ' + p / q + ' × ' + s + ' = ' + p / q * s] },
        { q: 'Work out ' + a + ' × ' + b + ' − ' + cc + ' ÷ ' + d + ' + ' + e + ' × ' + f, a: String(v), w: [a + ' × ' + b + ' = ' + a * b + ',  ' + cc + ' ÷ ' + d + ' = ' + k + ',  ' + e + ' × ' + f + ' = ' + e * f, a * b + ' − ' + k + ' + ' + e * f + ' = ' + v] },
      ] };
    },
  });

  topic('5.11.02', {
    title: 'Using brackets',
    notes: [
      '**Brackets** tell you which part to do first.',
      'Brackets can change the answer: (2 + 3) × 4 = 20, but 2 + 3 × 4 = 14.',
      'Inside the brackets, use BIDMAS too: (3 + 2 × 4) = 3 + 8 = 11.',
      'You only need brackets when they change the order BIDMAS would use.',
    ],
    example: { q: 'Put one pair of brackets into 6 + 4 × 5 − 2 to make the answer 48.', steps: ['Without brackets: 6 + 20 − 2 = 24, too small', 'To make it bigger, add first: (6 + 4) × 5 − 2', '6 + 4 = 10, then 10 × 5 = 50, then 50 − 2 = 48'], a: '(6 + 4) × 5 − 2 = 48' },
    tips: ['Do not add brackets just for decoration. Check if they change which part is done first.', '5 + (3 × 6) is the same as 5 + 3 × 6, because × is done first anyway.'],
    support: (r) => {
      const a = r.int(2, 9), b = r.int(2, 9), cc = r.int(2, 6);
      const d = r.int(2, 5), k = r.int(2, 6), e = r.int(2, 9), big = d * k + e;
      return { calc: false, parts: [
        { q: 'Work out (' + a + ' + ' + b + ') × ' + cc, a: String((a + b) * cc), w: [a + ' + ' + b + ' = ' + (a + b) + ', then × ' + cc] },
        { q: 'Work out ' + a + ' + ' + b + ' × ' + cc, a: String(a + b * cc), w: ['No brackets, so × first: ' + b + ' × ' + cc + ' = ' + b * cc + ', then + ' + a] },
        { q: 'Work out (' + big + ' − ' + e + ') ÷ ' + d, a: String(k), w: [big + ' − ' + e + ' = ' + d * k + ', then ÷ ' + d] },
      ] };
    },
    core: (r) => {
      const a = r.int(2, 9), b = r.int(2, 5), cc = r.int(2, 5), d = r.int(2, 6), inner = a + b * cc;
      const p = r.int(2, 9), q = r.int(2, 9), s = r.int(2, 9), matters = r.chance(0.5);
      const qq = matters ? '(' + p + ' + ' + q + ') × ' + s : p + ' + (' + q + ' × ' + s + ')';
      const withB = matters ? (p + q) * s : p + q * s, without = p + q * s;
      return { calc: false, parts: [
        { q: 'Work out (' + a + ' + ' + b + ' × ' + cc + ') × ' + d, a: String(inner * d), w: ['Inside the brackets, × first: ' + b + ' × ' + cc + ' = ' + b * cc + ', then ' + a + ' + ' + b * cc + ' = ' + inner, inner + ' × ' + d + ' = ' + inner * d] },
        { q: 'Do the brackets in ' + qq + ' change the answer? Explain.', a: matters ? 'Yes: with brackets it is ' + withB + ', without it is ' + without + '.' : 'No: it is ' + without + ' either way, because × is done before + anyway.', w: ['With brackets: ' + withB, 'Without brackets: ' + p + ' + ' + q * s + ' = ' + without] },
      ] };
    },
    extend: (r) => {
      const P1 = bracketPuzzle(r), P2 = bracketPuzzle(r);
      const part = (P) => ({ q: 'Put one pair of brackets into   ' + show(P.t) + '   to make ' + P.ans.v + '.', a: P.ans.s + ' = ' + P.ans.v, w: ['Without brackets: ' + P.plain, P.ans.s + ' = ' + P.ans.mid + ' = ' + P.ans.v] });
      return { calc: false, parts: [part(P1), part(P2)] };
    },
  });

  topic('5.11.03', {
    title: 'Squares and cubes',
    notes: [
      'Index notation is a short way to write a number multiplied by itself.',
      '**Squared**: 5^2 = 5 × 5 = 25.   **Cubed**: 2^3 = 2 × 2 × 2 = 8.',
      'The small raised number (the **index** or **power**) tells you how many times the number appears: 2^4 = 2 × 2 × 2 × 2 = 16.',
      'In BIDMAS, **indices** come straight after brackets.',
    ],
    example: { q: 'Work out 4^2 + 2^3 × 3.', steps: ['Indices first: 4^2 = 4 × 4 = 16 and 2^3 = 2 × 2 × 2 = 8', 'Now it is 16 + 8 × 3', 'Multiply next: 8 × 3 = 24, then 16 + 24 = 40'], a: '40' },
    tips: ['5^2 means 5 × 5 = 25, not 5 × 2 = 10.', 'Learn the square numbers to 12^2 = 144 and the cubes 1, 8, 27, 64, 125.'],
    support: (r) => {
      const a = r.int(3, 12), b = r.int(2, 5), k = r.int(2, 9), p = r.int(3, 5);
      return { calc: false, parts: [
        { q: 'Work out ' + a + '^2', a: String(a * a), w: [a + ' × ' + a + ' = ' + a * a] },
        { q: 'Work out ' + b + '^3', a: String(b ** 3), w: [b + ' × ' + b + ' = ' + b * b + ', then × ' + b + ' = ' + b ** 3] },
        { q: 'Write ' + Array(p).fill(k).join(' × ') + ' using index notation.', a: k + '^' + p, w: [k + ' appears ' + p + ' times.'] },
      ] };
    },
    core: (r) => {
      const a = r.int(2, 9), b = r.int(2, 3), cc = r.int(2, 5);
      let p, q; do { p = r.int(5, 12); q = r.int(2, 4); } while (p * p <= q ** 3);
      return { calc: false, parts: [
        { q: 'Work out ' + a + '^2 + ' + b + '^3 × ' + cc, a: String(a * a + b ** 3 * cc), w: ['Indices: ' + a + '^2 = ' + a * a + ',  ' + b + '^3 = ' + b ** 3, b ** 3 + ' × ' + cc + ' = ' + b ** 3 * cc + ', then ' + a * a + ' + ' + b ** 3 * cc + ' = ' + (a * a + b ** 3 * cc)] },
        { q: 'Work out ' + p + '^2 − ' + q + '^3', a: String(p * p - q ** 3), w: [p + '^2 = ' + p * p + ',  ' + q + '^3 = ' + q ** 3, p * p + ' − ' + q ** 3 + ' = ' + (p * p - q ** 3)] },
      ] };
    },
    extend: (r) => {
      let a, b, cc; do { a = r.int(2, 7); b = r.int(2, 6); cc = r.int(2, 4); } while ((a + b) ** 2 <= cc ** 3);
      const [x, y] = r.shuffle(r.pick([[2, 5], [2, 6], [3, 4], [2, 7], [3, 5]]));
      const X = x ** y, Y = y ** x, big = X > Y ? x + '^' + y : y + '^' + x;
      return { calc: false, parts: [
        { q: 'Work out (' + a + ' + ' + b + ')^2 − ' + cc + '^3', a: String((a + b) ** 2 - cc ** 3), w: ['Brackets: ' + a + ' + ' + b + ' = ' + (a + b), (a + b) + '^2 = ' + (a + b) ** 2 + ',  ' + cc + '^3 = ' + cc ** 3, (a + b) ** 2 + ' − ' + cc ** 3 + ' = ' + ((a + b) ** 2 - cc ** 3)] },
        { q: 'Which is bigger, ' + x + '^' + y + ' or ' + y + '^' + x + '? By how much?', a: big + ', by ' + Math.abs(X - Y), w: [x + '^' + y + ' = ' + Array(y).fill(x).join(' × ') + ' = ' + X, y + '^' + x + ' = ' + Array(x).fill(y).join(' × ') + ' = ' + Y] },
      ] };
    },
  });

  topic('5.11.04', {
    title: 'Negative numbers and temperature',
    notes: [
      '**Directed numbers** can be positive or negative. Negative numbers are less than zero.',
      'Hotter means a bigger number: −2 °C is hotter than −9 °C.',
      '**Crossing zero**: add the two distances from 0. From 7 to −5 is 7 + 5 = 12.',
      '**Same side of zero**: take away. From −2 to −9 is 9 − 2 = 7.',
      'A rise moves up the number line. A fall moves down.',
    ],
    example: { q: 'At midday it was 7 °C. By midnight it was −5 °C. By how many degrees did it fall?', steps: ['The temperatures are on opposite sides of zero', 'From 7 °C down to 0 °C is 7 degrees', 'From 0 °C down to −5 °C is 5 degrees. Add: 7 + 5 = 12'], a: 'It fell by 12 degrees.' },
    tips: ['Either side of zero, add the distances: the difference between 6 and −4 is 10, not 2.', 'Sketch a number line (or a thermometer) and count the jumps.'],
    support: (r) => {
      const a = r.int(2, 9), b = r.int(1, 8), cc = r.int(3, 9), k = r.int(2, 14);
      const set = new Set(); while (set.size < 5) set.add(r.int(-10, 10));
      const items = r.shuffle([...set]), sorted = items.slice().sort((x, y) => x - y);
      return { calc: false, parts: [
        { q: 'What is the difference between ' + deg(a) + ' and ' + deg(-b) + '?', a: a + b + ' degrees', w: [a + ' down to 0, then ' + b + ' more: ' + a + ' + ' + b + ' = ' + (a + b)] },
        { q: 'The temperature is ' + deg(-cc) + '. It rises by ' + k + ' degrees. What is the new temperature?', a: deg(k - cc), w: [k >= cc ? cc + ' degrees up to 0, then ' + (k - cc) + ' more' : 'Move up ' + k + ' from ' + n(-cc)] },
        { q: 'Write these temperatures in order, coldest first:   ' + items.map(deg).join(',  '), a: sorted.map(deg).join(',  ') },
      ] };
    },
    core: (r) => {
      const a = r.int(3, 14), b = r.int(2, 12);
      let p, q; do { p = r.int(1, 15); q = r.int(1, 20); } while (Math.abs(p - q) < 3);
      const cities = r.shuffle(['Oslo', 'Moscow', 'Ottawa', 'Helsinki', 'Reykjavik']).slice(0, 2);
      const colder = p > q ? cities[0] : cities[1];
      return { calc: false, parts: [
        { q: 'At midday the temperature was ' + deg(a) + '. By midnight it was ' + deg(-b) + '. By how many degrees did it fall?', a: a + b + ' degrees', w: ['Opposite sides of zero: ' + a + ' + ' + b + ' = ' + (a + b)] },
        { q: cities[0] + ' is at ' + deg(-p) + ' and ' + cities[1] + ' is at ' + deg(-q) + '. Which is colder, and by how much?', a: colder + ', by ' + Math.abs(p - q) + ' degrees', w: ['Both below zero, so take away: ' + Math.max(p, q) + ' − ' + Math.min(p, q) + ' = ' + Math.abs(p - q)] },
      ] };
    },
    extend: (r) => {
      const t0 = r.int(2, 9), x = r.int(t0 + 2, t0 + 12), y = r.int(3, 15), low = t0 - x, fin = low + y;
      const m = r.int(2, 12); let k; do { k = r.int(2, 14); } while ((k + m) % 2 !== 0);
      const half = (k - m) / 2;
      return { calc: false, parts: [
        { q: 'At 6 pm it is ' + deg(t0) + '. Overnight it falls by ' + x + ' degrees, then by midday it rises by ' + y + ' degrees. What is the temperature at midday?', a: deg(fin), w: [n(t0) + ' − ' + x + ' = ' + n(low), n(low) + ' + ' + y + ' = ' + n(fin)] },
        { q: 'What temperature is exactly halfway between ' + deg(-m) + ' and ' + deg(k) + '?', a: deg(half), w: ['The difference is ' + m + ' + ' + k + ' = ' + (m + k) + ' degrees', 'Half of ' + (m + k) + ' is ' + (m + k) / 2 + '. ' + n(-m) + ' + ' + (m + k) / 2 + ' = ' + n(half)] },
      ] };
    },
  });
})();
