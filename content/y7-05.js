/* Year 7 · Unit 7.05 BIDMAS and Standard Form */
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
  const n = F.n, b = F.b, M = F.MINUS;

  /* ---- exact numbers {m, k}: value = m × 10^k, m an integer (no floating-point drift) ---- */
  const num = (m, k) => { if (m === 0) return { m: 0, k: 0 }; while (m % 10 === 0) { m /= 10; k++; } return { m, k }; };
  const mul = (x, y) => num(x.m * y.m, x.k + y.k);
  const add = (x, y) => { const k = Math.min(x.k, y.k); return num(x.m * 10 ** (x.k - k) + y.m * 10 ** (y.k - k), k); };
  const sub = (x, y) => add(x, { m: -y.m, k: y.k });
  const val = (x) => x.m * 10 ** x.k;
  /** A × 10^p from the digits m (e.g. m = 524, p = 7 is 5.24 × 10^7) */
  const mk = (m, p) => num(m, p - (String(m).length - 1));
  const parts = (x) => { const s = String(Math.abs(x.m)); return { A: (x.m < 0 ? M : '') + s[0] + (s.length > 1 ? '.' + s.slice(1) : ''), p: x.k + s.length - 1 }; };
  const pw = (p) => '10^{' + n(p) + '}';
  const sf = (x) => { const { A, p } = parts(x); return A + ' × ' + pw(p); };
  const bsf = (x) => '(' + sf(x) + ')';
  /** ordinary number: spaces in whole numbers of 5+ digits */
  const ord = (x) => {
    let s = String(Math.abs(x.m)), out;
    if (x.k >= 0) { out = s + '0'.repeat(x.k); if (out.length > 4) out = out.replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
    else { const d = -x.k; s = s.padStart(d + 1, '0'); out = s.slice(0, s.length - d) + '.' + s.slice(s.length - d); }
    return (x.m < 0 ? M : '') + out;
  };
  /** integer with d significant digits and no trailing zero */
  const sig = (r, d) => { if (d === 1) return r.int(1, 9); let m; do { m = r.int(10 ** (d - 1), 10 ** d - 1); } while (m % 10 === 0); return m; };
  /** "the digits move k places" */
  const places = (k) => k + (k === 1 ? ' place' : ' places');
  /** hundredths / tenths as decimals */
  const h = (v) => n(v / 100), t = (v) => n(v / 10);

  /* ---- 7.05.01 ---- */
  topic('7.05.01', {
    title: 'Written methods with decimals and negatives',
    notes: [
      'Add and subtract in columns: **line up the decimal points** and fill gaps with zeros.',
      'Multiply decimals: ignore the points, multiply, then put back the **total** number of decimal places.',
      'Divide a decimal by a whole number with short division, keeping the point in line.',
      'For × and ÷: **same signs give +**, **different signs give −**.',
      'Estimate first so you can check your answer.',
    ],
    example: { q: 'Work out 23.6 − 7.85', steps: ['Estimate: 24 − 8 = 16', 'Line up the points and write 23.6 as 23.60', '23.60 − 7.85: subtract column by column, exchanging where needed', 'Check: 15.75 is close to 16 ✓'], a: '15.75' },
    tips: ['Write 23.6 as 23.60 so every column has a digit.', '3.6 × 2.5: 36 × 25 = 900, then 2 decimal places gives 9.00 = 9.', 'Use BIDMAS with negatives: −7 × 4 + 30 = −28 + 30 = 2.'],
    support: (r) => {
      const P = r.not(101, 899, [200, 300, 400, 500, 600, 700, 800]) * 10, Q = r.not(101, 899, [200, 300, 400, 500, 600, 700, 800]);
      const S = r.not(150, 399, [200, 300]) * 10; let T; do { T = r.int(101, Math.min(S - 100, 999)); } while (T % 10 === 0);
      const A = r.int(11, 89), C = r.int(A + 5, 99);
      return { calc: false, parts: [
        { q: 'Work out ' + h(P) + ' + ' + h(Q), a: h(P + Q), w: ['Line up the points: ' + n(P / 100, { dp: 2 }) + ' + ' + h(Q)] },
        { q: 'Work out ' + h(S) + ' − ' + h(T), a: h(S - T), w: ['Write ' + h(S) + ' as ' + n(S / 100, { dp: 2 }) + ', then subtract in columns'] },
        { q: 'Work out ' + M + t(A) + ' + ' + t(C), a: t(C - A), w: ['Different signs: ' + t(C) + ' − ' + t(A) + ' = ' + t(C - A)] },
      ] };
    },
    core: (r) => {
      const x = r.int(23, 89), y = r.not(23, 79, [30, 40, 50, 60, 70]);
      const q = r.int(111, 299), d = r.int(3, 8);
      const A = r.int(31, 89), C = r.int(11, A - 6);
      return { calc: false, parts: [
        { q: 'Work out ' + x + ' × ' + y, a: n(x * y), w: [x + ' × ' + Math.floor(y / 10) * 10 + ' = ' + x * Math.floor(y / 10) * 10 + ',   ' + x + ' × ' + (y % 10) + ' = ' + x * (y % 10), x * Math.floor(y / 10) * 10 + ' + ' + x * (y % 10) + ' = ' + x * y] },
        { q: 'Work out ' + M + h(q * d) + ' ÷ ' + d, a: M + h(q), w: ['Short division, keeping the point in line: ' + h(q * d) + ' ÷ ' + d + ' = ' + h(q), 'Different signs give a negative answer: ' + M + h(q)] },
        { q: 'Work out ' + M + t(A) + ' + ' + t(C), a: n(-(A - C) / 10), w: ['Different signs: ' + t(A) + ' − ' + t(C) + ' = ' + t(A - C) + ', and ' + M + t(A) + ' is further from zero than ' + t(C), 'So the answer is negative: ' + n(-(A - C) / 10)] },
      ] };
    },
    extend: (r) => {
      let a, c; do { a = r.int(12, 49); c = r.int(12, 49); } while (a % 10 === 0 || c % 10 === 0);
      const den = r.pick([3, 4, 5, 8]); const num_ = r.int(1, den - 1); const nn = F.gcd(num_, den) === 1 ? num_ : 1;
      const tt = r.int(12, 39); // tenths per part
      const k = r.int(3, 7), x = r.int(2, 9), y = r.int(11, 39);
      const v3 = -x * k + y; // tenths: (−0.x) × k − (−y/10)
      return { calc: false, parts: [
        { q: 'Work out ' + t(a) + ' × ' + t(c), a: n(a * c / 100), w: ['Ignore the points: ' + a + ' × ' + c + ' = ' + a * c, '1 + 1 = 2 decimal places: ' + n(a * c / 100)] },
        { q: 'Work out {' + nn + '|' + den + '} of ' + t(den * tt), a: t(nn * tt), w: [t(den * tt) + ' ÷ ' + den + ' = ' + t(tt), nn === 1 ? 'So {1|' + den + '} = ' + t(tt) : t(tt) + ' × ' + nn + ' = ' + t(nn * tt)] },
        { q: 'Work out (' + M + t(x) + ') × ' + k + ' − (' + M + t(y) + ')', a: t(v3), w: [M + t(x) + ' × ' + k + ' = ' + M + t(x * k), M + t(x * k) + ' − (' + M + t(y) + ') = ' + M + t(x * k) + ' + ' + t(y) + ' = ' + t(v3)] },
      ] };
    },
  });

  /* ---- 7.05.02 ---- */
  topic('7.05.02', {
    title: 'Order of operations (BIDMAS)',
    notes: [
      '**B**rackets, **I**ndices, **D**ivision and **M**ultiplication, **A**ddition and **S**ubtraction.',
      '× and ÷ have equal priority: work **left to right**. The same is true for + and −.',
      'Indices are powers: 3^2 = 3 × 3 = 9 and 2^3 = 2 × 2 × 2 = 8.',
      'Write one step per line, doing one operation at a time.',
    ],
    example: { q: 'Work out 30 − 2 × (7 − 4)^2', steps: ['Brackets: 7 − 4 = 3', 'Indices: 3^2 = 9', 'Multiply: 2 × 9 = 18', 'Subtract: 30 − 18 = 12'], a: '12' },
    tips: ['24 ÷ 6 × 2 = 4 × 2 = 8, not 2: work left to right.', '2 × 3^2 = 2 × 9 = 18, not 6^2 = 36. Indices come before ×.'],
    support: (r) => {
      const a = r.int(2, 12), bb = r.int(2, 9), c = r.int(2, 9);
      const p = r.int(8, 20), q = r.int(2, p - 2), s = r.int(2, 6);
      const u = r.int(3, 9), v = r.int(2, u * u - 1);
      return { calc: false, parts: [
        { q: 'Work out ' + a + ' + ' + bb + ' × ' + c, a: n(a + bb * c), w: ['× first: ' + bb + ' × ' + c + ' = ' + bb * c, a + ' + ' + bb * c + ' = ' + (a + bb * c)] },
        { q: 'Work out (' + p + ' − ' + q + ') × ' + s, a: n((p - q) * s), w: ['Brackets first: ' + p + ' − ' + q + ' = ' + (p - q), (p - q) + ' × ' + s + ' = ' + (p - q) * s] },
        { q: 'Work out ' + u + '^2 − ' + v, a: n(u * u - v), w: ['Indices first: ' + u + '^2 = ' + u * u, u * u + ' − ' + v + ' = ' + (u * u - v)] },
      ] };
    },
    core: (r) => {
      const k = r.int(2, 5), m = r.int(2, 5), y = r.int(2, 6), xq = r.int(2, 9), x = y * xq;
      const v1 = k * m * m - xq;
      const s = r.int(2, 5), f = r.int(1, s - 1), g = s - f;
      const hh = r.pick([2, 4, s * s].filter((d) => (s * s) % d === 0 && d > 1 && d < s * s) .concat([s]));
      const e = r.int(15, 40), v2 = e - (s * s) / hh;
      const dv = r.int(2, 6), qq = r.int(2, 8), c = r.int(2, 5);
      return { calc: false, parts: [
        { q: 'Work out ' + k + ' × ' + m + '^2 − ' + x + ' ÷ ' + y, a: n(v1), w: ['Indices: ' + m + '^2 = ' + m * m, k + ' × ' + m * m + ' = ' + k * m * m + ' and ' + x + ' ÷ ' + y + ' = ' + xq, k * m * m + ' − ' + xq + ' = ' + n(v1)] },
        { q: 'Work out ' + e + ' − (' + f + ' + ' + g + ')^2 ÷ ' + hh, a: n(v2), w: ['Brackets: ' + f + ' + ' + g + ' = ' + s + ', then ' + s + '^2 = ' + s * s, s * s + ' ÷ ' + hh + ' = ' + (s * s) / hh, e + ' − ' + (s * s) / hh + ' = ' + n(v2)] },
        { q: 'Work out ' + dv * qq + ' ÷ ' + dv + ' × ' + c, a: n(qq * c), w: ['÷ and × are equal: work left to right', dv * qq + ' ÷ ' + dv + ' = ' + qq + ', then ' + qq + ' × ' + c + ' = ' + qq * c] },
      ] };
    },
    extend: (r) => {
      const B = r.int(2, 4), C = r.int(2, 5), s0 = r.int(2, 5) * r.sign(), vv = s0 + B * C < 1 ? -s0 : s0, A = vv + B * C, D = r.int(2, 9);
      const kk = r.int(2, 5), tt = r.int(2, 5);
      const p = r.int(3, 6), rr = r.int(2, 4), ss = r.int(2, 3), den = rr * ss;
      const ans = r.int(Math.floor((p * p) / den) + 1, Math.floor((p * p) / den) + 5), q = ans * den - p * p;
      return { calc: false, parts: [
        { q: 'Work out (' + A + ' − ' + B + ' × ' + C + ')^2 + ' + D, a: n(vv * vv + D), w: ['Inside the bracket, × first: ' + B + ' × ' + C + ' = ' + B * C + ', so ' + A + ' − ' + B * C + ' = ' + n(vv), '(' + n(vv) + ')^2 = ' + vv * vv, vv * vv + ' + ' + D + ' = ' + (vv * vv + D)] },
        { q: r.name() + ' says, "' + kk + ' × ' + tt + '^2 = ' + (kk * tt) ** 2 + '". What mistake was made? Give the correct answer.', a: 'Multiplied before squaring. Correct: ' + kk * tt * tt, w: [(kk * tt) ** 2 + ' comes from (' + kk + ' × ' + tt + ')^2 = ' + kk * tt + '^2', 'Indices come first: ' + tt + '^2 = ' + tt * tt + ', then ' + kk + ' × ' + tt * tt + ' = ' + kk * tt * tt] },
        { q: 'Work out {' + p + '^2 + ' + q + '|' + rr + ' × ' + ss + '}', a: n(ans), w: ['The fraction bar works like brackets: do the top and bottom first', 'Top: ' + p * p + ' + ' + q + ' = ' + (p * p + q) + '.  Bottom: ' + den, (p * p + q) + ' ÷ ' + den + ' = ' + ans] },
      ] };
    },
  });

  /* ---- 7.05.03 inserting brackets ---- */
  const OPS = { '+': (x, y) => x + y, '−': (x, y) => x - y, '×': (x, y) => x * y, '÷': (x, y) => x / y };
  const flat = (ns, os) => {
    const a = [ns[0]], o = [];
    for (let i = 0; i < os.length; i++) {
      if (os[i] === '×' || os[i] === '÷') a[a.length - 1] = OPS[os[i]](a[a.length - 1], ns[i + 1]);
      else { o.push(os[i]); a.push(ns[i + 1]); }
    }
    let v = a[0]; o.forEach((op, i) => { v = OPS[op](v, a[i + 1]); }); return v;
  };
  const withBr = (ns, os, i, j) => flat([...ns.slice(0, i), flat(ns.slice(i, j + 1), os.slice(i, j)), ...ns.slice(j + 1)], [...os.slice(0, i), ...os.slice(j)]);
  const show = (ns, os, i, j) => ns.map((x, k) => (k === i ? '(' : '') + x + (k === j ? ')' : '') + (k < os.length ? ' ' + os[k] + ' ' : '')).join('');
  const spans = (len) => { const s = []; for (let i = 0; i < len; i++) for (let j = i + 1; j < len; j++) if (!(i === 0 && j === len - 1)) s.push([i, j]); return s; };
  const isInt = (v) => Number.isInteger(v) && v >= 0;
  /** a bracket puzzle with one correct position: returns {ns, os, i, j, T, F0} */
  const puzzle = (r, len, needDiv) => {
    for (let tries = 0; tries < 400; tries++) {
      const ns = Array.from({ length: len }, () => r.int(2, 9));
      const os = Array.from({ length: len - 1 }, () => r.pick(needDiv ? ['+', '−', '×', '÷'] : ['+', '−', '×']));
      if (!os.some((o) => o === '+' || o === '−') || !os.some((o) => o === '×' || o === '÷')) continue;
      if (needDiv && !os.includes('÷')) continue;
      const F0 = flat(ns, os); if (!isInt(F0)) continue;
      const sp = spans(len); const [i, j] = r.pick(sp);
      const inner = flat(ns.slice(i, j + 1), os.slice(i, j));
      const T = withBr(ns, os, i, j);
      if (!isInt(T) || !isInt(inner) || T === F0 || T > 150) continue;
      if (sp.filter(([a, c]) => Math.abs(withBr(ns, os, a, c) - T) < 1e-9).length !== 1) continue;
      return { ns, os, i, j, T, F0, inner };
    }
    return { ns: [6, 4, 1, 2], os: ['×', '−', '+'], i: 1, j: 2, T: 20, F0: 25, inner: 3 };
  };
  const bq = (p) => ({ q: show(p.ns, p.os, -1, -1) + ' = ' + p.T, a: show(p.ns, p.os, p.i, p.j) + ' = ' + p.T, w: ['No brackets: ' + show(p.ns, p.os, -1, -1) + ' = ' + n(p.F0) + ' ✗', 'Brackets round ' + show(p.ns.slice(p.i, p.j + 1), p.os.slice(p.i, p.j), -1, -1) + ' = ' + p.inner + ', so the total is ' + p.T + ' ✓'] });
  topic('7.05.03', {
    title: 'Inserting brackets',
    notes: [
      'Brackets change the order of a calculation: whatever is in brackets is done **first**.',
      'Work out the value with **no brackets** first, so you know if you need bigger or smaller.',
      'Then try brackets round different pairs of numbers, **systematically**, until it works.',
      'Always recalculate the whole thing using BIDMAS to check.',
    ],
    example: { q: 'Insert one pair of brackets to make this true:\n4 + 8 × 5 − 3 = 20', steps: ['No brackets: 4 + 40 − 3 = 41, too big', 'Try (4 + 8) × 5 − 3 = 57 ✗', 'Try 4 + 8 × (5 − 3) = 4 + 16 = 20 ✓'], a: '4 + 8 × (5 − 3) = 20' },
    tips: ['After placing the brackets, work out the **whole** calculation again with BIDMAS.', 'A bracket round two numbers that are multiplied anyway changes nothing, unless there is a ÷ just before it: 12 ÷ (2 × 3) is not 12 ÷ 2 × 3.'],
    support: (r) => {
      const p1 = puzzle(r, 3, false); let p2; do { p2 = puzzle(r, 3, false); } while (p2.T === p1.T);
      return { calc: false, q: 'Put one pair of brackets into each calculation to make it correct.', parts: [bq(p1), bq(p2)] };
    },
    core: (r) => {
      const p1 = puzzle(r, 4, false), p2 = puzzle(r, 4, true);
      const a = r.int(2, 6), bb = r.int(2, 5), c = r.int(1, 9), T = (a + bb) ** 2 - c;
      return { calc: false, q: 'Put one pair of brackets into each calculation to make it correct.', parts: [bq(p1), bq(p2),
        { q: a + ' + ' + bb + '^2 − ' + c + ' = ' + T, a: '(' + a + ' + ' + bb + ')^2 − ' + c + ' = ' + T, w: ['No brackets: ' + a + ' + ' + bb * bb + ' − ' + c + ' = ' + n(a + bb * bb - c) + ' ✗', '(' + a + ' + ' + bb + ')^2 = ' + (a + bb) + '^2 = ' + (a + bb) ** 2 + ', then − ' + c + ' = ' + T + ' ✓'] }] };
    },
    extend: (r) => {
      const p1 = puzzle(r, 4, true);
      let ns, os, best, all;
      do {
        ns = Array.from({ length: 4 }, () => r.int(2, 9));
        os = r.shuffle(['+', '×', '−']);
        all = spans(4).map(([i, j]) => ({ i, j, v: withBr(ns, os, i, j) }));
        best = all.reduce((m, x) => (x.v > m.v ? x : m));
      } while (all.filter((x) => x.v === best.v).length > 1 || best.v === flat(ns, os));
      return { calc: false, parts: [
        Object.assign(bq(p1), { q: 'Put one pair of brackets in to make this correct:\n' + show(p1.ns, p1.os, -1, -1) + ' = ' + p1.T }),
        { q: 'Insert one pair of brackets into ' + show(ns, os, -1, -1) + ' to make the answer as large as possible. What is the largest answer?', a: show(ns, os, best.i, best.j) + ' = ' + n(best.v), w: ['No brackets: ' + n(flat(ns, os)), 'Try every position: ' + all.map((x) => n(x.v)).join(', '), 'Largest: ' + show(ns, os, best.i, best.j) + ' = ' + n(best.v)] },
      ] };
    },
  });

  /* ---- 7.05.04 large numbers ---- */
  const toSFworking = (x) => { const { A, p } = parts(x); return ['A = ' + A + ' (at least 1 and less than 10)', 'The digits move ' + places(p) + ', so the power is ' + p]; };
  topic('7.05.04', {
    title: 'Large numbers in standard form',
    notes: [
      'Standard form is A × 10^{n}, where **1 ≤ A < 10** and n is a whole number.',
      'Put the decimal point after the first digit to make A.',
      'Count how many places the digits move: that is the power. Large numbers have a **positive** power.',
      '1 million = 10^{6} and 1 billion = 10^{9}.',
    ],
    example: { q: 'Write 52 400 000 in standard form.', steps: ['A = 5.24', '5.24 → 52 400 000: the digits move 7 places', 'So the power is 7'], a: '5.24 × 10^{7}' },
    tips: ['Count the place moves, not the zeros: 32 000 = 3.2 × 10^{4}, not 3.2 × 10^{3}.', '35 × 10^{5} is **not** standard form: 35 is not less than 10.'],
    support: (r) => {
      const xs = [mk(sig(r, 1), r.int(3, 4)), mk(sig(r, 2), r.int(4, 5)), mk(sig(r, 2), r.int(5, 6))];
      return { calc: false, q: 'Write these numbers in standard form.', parts: xs.map((x) => ({ q: ord(x), a: sf(x), w: toSFworking(x) })) };
    },
    core: (r) => {
      const x = mk(sig(r, 3), r.int(6, 9));
      const mil = r.pick([['million', 6], ['billion', 9]]), mm = sig(r, r.int(1, 2));
      const yy = num(mm, mil[1] - (String(mm).length === 2 ? 1 : 0));
      const label = (String(mm).length === 2 ? n(mm / 10) : mm) + ' ' + mil[0];
      const zm = r.int(11, 99 - 1), zp = r.int(3, 7), z = num(zm, zp);
      return { calc: false, parts: [
        { q: 'Write ' + ord(x) + ' in standard form.', a: sf(x), w: toSFworking(x) },
        { q: 'Write ' + label + ' in standard form.', a: sf(yy), w: ['1 ' + mil[0] + ' = 10^{' + mil[1] + '}', label + ' = ' + ord(yy)] },
        { q: zm + ' × 10^{' + zp + '} is not in standard form. Write it correctly in standard form.', a: sf(z), w: [zm + ' = ' + n(zm / 10) + ' × 10', n(zm / 10) + ' × 10 × 10^{' + zp + '} = ' + sf(z)] },
      ] };
    },
    extend: (r) => {
      // two wrong, three right
      const good = [mk(sig(r, 2), r.int(3, 8)), mk(sig(r, 1), r.int(2, 9)), mk(sig(r, 3), r.int(2, 6))].map((x) => ({ s: sf(x) }));
      const bm = r.int(11, 89), bp = r.int(3, 6), wrong1 = { s: (bm % 10 === 0 ? bm + 1 : bm) + ' × 10^{' + bp + '}', fix: sf(num(bm % 10 === 0 ? bm + 1 : bm, bp)) };
      const sm = r.int(1, 9), sp = r.int(3, 6), wrong2 = { s: '0.' + sm + ' × 10^{' + sp + '}', fix: sf(num(sm, sp - 1)) };
      const list = r.shuffle([...good, wrong1, wrong2]);
      // ordering
      let xs; do { xs = [mk(sig(r, 2), r.int(4, 6)), mk(sig(r, 2), r.int(4, 6)), mk(sig(r, 1), r.int(4, 6)), mk(sig(r, 2), r.int(4, 6))]; } while (new Set(xs.map(val)).size < 4);
      const sorted = xs.slice().sort((p, q) => val(p) - val(q));
      return { calc: false, parts: [
        { q: 'Two of these are **not** in standard form. Write each of those two correctly.\n' + list.map((x) => x.s).join('     '), a: wrong1.s + ' = ' + wrong1.fix + ';   ' + wrong2.s + ' = ' + wrong2.fix, w: ['A must be at least 1 and less than 10', wrong1.s + ': A is too big.  ' + wrong2.s + ': A is too small'] },
        { q: 'Write these in order, smallest first.\n' + xs.map(sf).join(',    '), a: sorted.map(sf).join(',  '), w: ['Compare the powers first, then A when the powers are equal', 'As ordinary numbers: ' + sorted.map(ord).join(', ')] },
      ] };
    },
  });

  /* ---- 7.05.05 small numbers ---- */
  topic('7.05.05', {
    title: 'Small numbers in standard form',
    notes: [
      'Standard form is A × 10^{n} with **1 ≤ A < 10**.',
      'For a number less than 1, the digits move the other way, so the power is **negative**.',
      'Count how many places the digits move to make A: that is the size of the power.',
      '0.1 = 10^{' + M + '1}, 0.01 = 10^{' + M + '2}, 0.001 = 10^{' + M + '3}.',
    ],
    example: { q: 'Write 0.000607 in standard form.', steps: ['Make A between 1 and 10: A = 6.07', 'The digits move 4 places', 'The number is less than 1, so the power is ' + M + '4'], a: '6.07 × 10^{' + M + '4}' },
    tips: ['Count places moved, not zeros: 0.0045 = 4.5 × 10^{' + M + '3}.', 'A negative power does not mean a negative number: 3 × 10^{' + M + '2} = 0.03.'],
    support: (r) => {
      const xs = [mk(sig(r, 1), -r.int(2, 3)), mk(sig(r, 2), -r.int(2, 4)), mk(sig(r, 2), -r.int(3, 5))];
      return { calc: false, q: 'Write these numbers in standard form.', parts: xs.map((x) => { const { A, p } = parts(x); return { q: ord(x), a: sf(x), w: ['A = ' + A + ', the digits move ' + places(-p) + ', power ' + n(p)] }; }) };
    },
    core: (r) => {
      const x = mk(sig(r, 3), -r.int(4, 7)), y = mk(sig(r, 1), -r.int(5, 8));
      const zm = r.int(11, 89), zp = -r.int(3, 6), z = num(zm % 10 ? zm : zm + 1, zp);
      const zs = (zm % 10 ? zm : zm + 1) + ' × 10^{' + n(zp) + '}';
      return { calc: false, parts: [
        { q: 'Write ' + ord(x) + ' in standard form.', a: sf(x), w: ['A = ' + parts(x).A + ', the digits move ' + places(-parts(x).p)] },
        { q: 'Write ' + ord(y) + ' in standard form.', a: sf(y), w: ['A = ' + parts(y).A + ', the digits move ' + places(-parts(y).p)] },
        { q: zs + ' is not in standard form. Write it correctly in standard form.', a: sf(z), w: [(zm % 10 ? zm : zm + 1) + ' = ' + parts(z).A + ' × 10', parts(z).A + ' × 10 × 10^{' + n(zp) + '} = ' + sf(z)] },
      ] };
    },
    extend: (r) => {
      let xs; do { xs = [mk(sig(r, 2), -r.int(3, 4)), mk(sig(r, 1), -r.int(3, 4)), mk(sig(r, 2), -r.int(3, 4)), mk(sig(r, 2), -r.int(3, 4))]; } while (new Set(xs.map(val)).size < 4);
      const shown = xs.map((x, i) => (i % 2 ? ord(x) : sf(x)));
      const order = xs.map((x, i) => ({ x, s: shown[i] })).sort((p, q) => val(p.x) - val(q.x));
      const sm = r.int(1, 9), sp = -r.int(2, 5), w = num(sm, sp - 1);
      const g = mk(sig(r, 2), -r.int(5, 6));
      return { calc: false, parts: [
        { q: 'Write these in order, smallest first.\n' + shown.join(',    '), a: order.map((o) => o.s).join(',  '), w: ['Write them all as ordinary numbers: ' + order.map((o) => ord(o.x)).join(', ')] },
        { q: 'Write 0.' + sm + ' × 10^{' + n(sp) + '} in standard form.', a: sf(w), w: ['0.' + sm + ' = ' + sm + ' × 10^{' + M + '1}', sm + ' × 10^{' + M + '1} × 10^{' + n(sp) + '} = ' + sf(w)] },
        { q: 'A grain of dust is ' + ord(g) + ' m wide. Write this in standard form.', a: sf(g) + ' m', w: ['A = ' + parts(g).A + ', the digits move ' + places(-parts(g).p)] },
      ] };
    },
  });

  /* ---- 7.05.06 positive powers to ordinary ---- */
  topic('7.05.06', {
    title: 'Positive powers to ordinary numbers',
    notes: [
      '10^{n} means multiply by 10, n times.',
      'To change A × 10^{n} into an ordinary number, move the digits **n places** to make the number bigger.',
      'Fill the empty places with zeros as place holders.',
      'Check: the answer should be a large number with n digits after the first digit.',
    ],
    example: { q: 'Write 6.08 × 10^{6} as an ordinary number.', steps: ['× 10^{6}: the digits move 6 places', '6.08 → 6 080 000'], a: '6 080 000' },
    tips: ['The power is the number of places moved, **not** the number of zeros to add: 2.5 × 10^{3} = 2500, not 25 000.'],
    support: (r) => {
      const xs = [mk(sig(r, 1), r.int(2, 4)), mk(sig(r, 2), r.int(3, 5)), mk(sig(r, 2), r.int(5, 7))];
      return { calc: false, q: 'Write these as ordinary numbers.', parts: xs.map((x) => ({ q: sf(x), a: ord(x), w: ['Move the digits ' + places(parts(x).p)] })) };
    },
    core: (r) => {
      const x = mk(sig(r, 3), r.int(5, 8)), y = mk(1000 + r.int(1, 9) * r.pick([1, 10]), 5);
      const zp = r.int(4, 6), z = mk(r.int(11, 49), zp), wv = mk(r.int(51, 99), zp - 1);
      return { calc: false, parts: [
        { q: 'Write ' + sf(x) + ' as an ordinary number.', a: ord(x), w: ['Move the digits ' + places(parts(x).p)] },
        { q: 'Write ' + sf(y) + ' as an ordinary number.', a: ord(y), w: ['Move the digits 5 places; keep the zeros inside the number'] },
        { q: 'Which is larger, ' + sf(z) + ' or ' + ord(wv) + '?', a: sf(z), w: [sf(z) + ' = ' + ord(z), ord(z) + ' > ' + ord(wv)] },
      ] };
    },
    extend: (r) => {
      const ctx = r.pick([['A space probe has travelled', 'km', 3, 8], ['The population of a country is', 'people', 2, 7], ['A star is', 'km away', 2, 14]]);
      const x = mk(sig(r, ctx[2]), ctx[3]);
      const A = sig(r, 2), p = r.int(3, 5), q = p + r.int(2, 4);
      const s1 = sf(mk(A, p)), s2 = sf(mk(A, q));
      return { calc: false, parts: [
        { q: ctx[0] + ' ' + sf(x) + ' ' + ctx[1] + '. Write this as an ordinary number.', a: ord(x) + ' ' + ctx[1], w: ['Move the digits ' + places(parts(x).p)] },
        { q: 'How many times bigger is ' + s2 + ' than ' + s1 + '?', a: ord(num(1, q - p)), w: [s2 + ' = ' + ord(mk(A, q)) + ' and ' + s1 + ' = ' + ord(mk(A, p)), 'The powers differ by ' + (q - p) + ', so it is 10^{' + (q - p) + '} = ' + ord(num(1, q - p)) + ' times bigger'] },
      ] };
    },
  });

  /* ---- 7.05.07 negative powers to ordinary ---- */
  topic('7.05.07', {
    title: 'Negative powers to ordinary numbers',
    notes: [
      '10^{' + M + 'n} means divide by 10, n times.',
      'To change A × 10^{' + M + 'n} into an ordinary number, move the digits **n places** to make the number smaller.',
      'Fill the gaps with zeros after the decimal point.',
      'The answer is less than 1, so it starts 0.…',
    ],
    example: { q: 'Write 3.9 × 10^{' + M + '5} as an ordinary number.', steps: ['÷ 10 five times: move the digits 5 places', 'Fill the gaps with zeros after the point'], a: '0.000039' },
    tips: ['Check by counting: in 0.000039 the 3 is in the 5th decimal place, matching 10^{' + M + '5}.', 'A negative power does not make the number negative.'],
    support: (r) => {
      const xs = [mk(sig(r, 1), -r.int(1, 3)), mk(sig(r, 2), -r.int(2, 4)), mk(sig(r, 1), -r.int(4, 6))];
      return { calc: false, q: 'Write these as ordinary numbers.', parts: xs.map((x) => ({ q: sf(x), a: ord(x), w: ['Move the digits ' + places(-parts(x).p) + ' (smaller)'] })) };
    },
    core: (r) => {
      const x = mk(sig(r, 3), -r.int(3, 6)), y = mk(100 + r.int(1, 9), -r.int(2, 3));
      let a, c; do { a = mk(sig(r, 2), -r.int(2, 4)); c = mk(sig(r, 2), -r.int(2, 4)); } while (val(a) === val(c));
      const big = val(a) > val(c) ? a : c;
      return { calc: false, parts: [
        { q: 'Write ' + sf(x) + ' as an ordinary number.', a: ord(x), w: ['Move the digits ' + places(-parts(x).p)] },
        { q: 'Write ' + sf(y) + ' as an ordinary number.', a: ord(y), w: ['Move the digits ' + places(-parts(y).p) + '; keep the zero inside'] },
        { q: 'Which is larger, ' + sf(a) + ' or ' + sf(c) + '?', a: sf(big), w: [sf(a) + ' = ' + ord(a), sf(c) + ' = ' + ord(c)] },
      ] };
    },
    extend: (r) => {
      const ctx = r.pick([['A bacterium is', 'm long', 11, 99, 6, 6], ['A grain of pollen weighs', 'g', 11, 99, 7, 8], ['The thickness of a sheet of paper is', 'm', 11, 19, 4, 4]]);
      const x = mk(r.not(ctx[2], ctx[3], [20, 30, 40, 50, 60, 70, 80, 90]), -r.int(ctx[4], ctx[5]));
      const A = sig(r, 1), p = -r.int(2, 3), q = p - r.int(2, 3);
      return { calc: false, parts: [
        { q: ctx[0] + ' ' + sf(x) + ' ' + ctx[1] + '. Write this as an ordinary number.', a: ord(x) + ' ' + ctx[1], w: ['Move the digits ' + places(-parts(x).p) + ' (smaller)'] },
        { q: 'How many times smaller is ' + sf(mk(A, q)) + ' than ' + sf(mk(A, p)) + '?', a: ord(num(1, p - q)), w: [ord(mk(A, q)) + ' and ' + ord(mk(A, p)), 'The powers differ by ' + (p - q) + ', so it is 10^{' + (p - q) + '} = ' + ord(num(1, p - q)) + ' times smaller'] },
        { q: 'Write ' + sf(mk(A, p)) + ' as a fraction.', a: F.frac(A, 10 ** -p), w: ['10^{' + n(p) + '} = {1|' + 10 ** -p + '}', 'so ' + sf(mk(A, p)) + ' = {' + A + '|' + 10 ** -p + '}' + (F.gcd(A, 10) > 1 ? ' = ' + F.frac(A, 10 ** -p) : '')] },
      ] };
    },
  });

  /* ---- 7.05.08 calculator × ÷ ---- */
  topic('7.05.08', {
    title: 'Multiplying and dividing with a calculator',
    notes: [
      'Use the **×10^{x}** key (or EXP) to enter a number in standard form.',
      '6.2 × 10^{5} is keyed in as 6.2 [×10^{x}] 5. For a negative power use the (−) key.',
      'Read the display carefully, then write the answer in standard form with 1 ≤ A < 10.',
    ],
    example: { q: 'Work out (6.2 × 10^{5}) × (3.5 × 10^{' + M + '2})', steps: ['Key in 6.2 ×10^{x} 5 × 3.5 ×10^{x} (−) 2 =', 'The display shows 21700', 'Write it in standard form'], a: '2.17 × 10^{4}' },
    tips: ['If you type × 10 then the power key instead of the ×10^{x} key, put each number in brackets, or division goes wrong.', 'Check the answer is really in standard form: A must be less than 10.'],
    support: (r) => {
      const x = mk(sig(r, 2), r.int(2, 5)), y = mk(r.int(2, 9), r.int(2, 4)), q = mk(sig(r, 2), r.int(1, 4)), d = mk(r.int(2, 9), r.int(1, 3)), dd = mul(q, d);
      return { calc: true, q: 'Use your calculator. Give each answer in standard form.', parts: [
        { q: bsf(x) + ' × ' + bsf(y), a: sf(mul(x, y)), w: ['As an ordinary number: ' + ord(mul(x, y))] },
        { q: bsf(dd) + ' ÷ ' + bsf(d), a: sf(q), w: ['As an ordinary number: ' + ord(q)] },
      ] };
    },
    core: (r) => {
      const x = mk(sig(r, 2), r.int(3, 6)), y = mk(sig(r, 2), -r.int(2, 4));
      const q = mk(sig(r, 2), r.int(2, 6)), d = mk(sig(r, 2), -r.int(1, 3)), dd = mul(q, d);
      return { calc: true, q: 'Use your calculator. Give each answer in standard form.', parts: [
        { q: bsf(x) + ' × ' + bsf(y), a: sf(mul(x, y)), w: ['As an ordinary number: ' + ord(mul(x, y)), '= ' + sf(mul(x, y))] },
        { q: bsf(dd) + ' ÷ ' + bsf(d), a: sf(q), w: ['As an ordinary number: ' + ord(q), '= ' + sf(q)] },
      ] };
    },
    extend: (r) => {
      const am = sig(r, 2), m = mk(am, am > 39 ? -23 : -r.int(22, 23)), cnt = mk(r.int(2, 9), r.int(20, 24)), tot = mul(m, cnt);
      const each = mk(sig(r, 2), r.int(1, 3)), people = mk(sig(r, 2), r.int(5, 7)), total = mul(each, people);
      return { calc: true, parts: [
        { q: 'An atom has a mass of ' + sf(m) + ' g. Find the mass of ' + sf(cnt) + ' of these atoms, in standard form.', a: sf(tot) + ' g', w: [bsf(m) + ' × ' + bsf(cnt), '= ' + sf(tot) + ' g'] },
        { q: 'A country spends £' + sf(total) + ' on a project. There are ' + sf(people) + ' people. How much is that per person?', a: '£' + ord(each), w: [bsf(total) + ' ÷ ' + bsf(people), '= ' + sf(each) + ' = £' + ord(each)] },
      ] };
    },
  });

  /* ---- 7.05.09 non-calculator × ÷ ---- */
  topic('7.05.09', {
    title: 'Multiplying and dividing without a calculator',
    notes: [
      'Group the numbers and the powers of 10: (a × 10^{m}) × (b × 10^{n}) = ab × 10^{m+n}.',
      'Multiplying: **add** the powers. Dividing: **subtract** the powers.',
      'If the new A is not between 1 and 10, **adjust**: 28 × 10^{4} = 2.8 × 10^{5}.',
      'Going the other way: 0.25\u00a0×\u00a010^{' + M + '2} = 2.5\u00a0×\u00a010^{' + M + '3}.',
    ],
    example: { q: 'Work out (4 × 10^{3}) × (7 × 10^{' + M + '5}) without a calculator.', steps: ['Numbers: 4 × 7 = 28', 'Powers: 10^{3} × 10^{' + M + '5} = 10^{' + M + '2}', '28 × 10^{' + M + '2} is not standard form: 28\u00a0=\u00a02.8\u00a0×\u00a010^{1}', '2.8 × 10^{1} × 10^{' + M + '2}'], a: '2.8 × 10^{' + M + '1}' },
    tips: ['After multiplying, always check A: 28 × 10^{4} is **not** standard form.', 'Take care subtracting negative powers: 10^{5} ÷ 10^{' + M + '2} = 10^{7}.'],
    support: (r) => {
      const [a, c] = r.pick([[2, 3], [2, 4], [3, 3], [2, 2], [4, 2], [3, 2]]);
      const p = r.int(2, 6), q = r.int(2, 5);
      const [dv, ds] = r.pick([[8, 4], [9, 3], [6, 2], [6, 3], [8, 2], [9, 3]]), p2 = r.int(6, 9), q2 = r.int(2, 5);
      return { calc: false, q: 'Work these out. Give each answer in standard form.', parts: [
        { q: '(' + a + ' × ' + pw(p) + ') × (' + c + ' × ' + pw(q) + ')', a: a * c + ' × ' + pw(p + q), w: [a + ' × ' + c + ' = ' + a * c + ',   10^{' + p + '} × 10^{' + q + '} = 10^{' + (p + q) + '}'] },
        { q: '(' + dv + ' × ' + pw(p2) + ') ÷ (' + ds + ' × ' + pw(q2) + ')', a: dv / ds + ' × ' + pw(p2 - q2), w: [dv + ' ÷ ' + ds + ' = ' + dv / ds + ',   10^{' + p2 + '} ÷ 10^{' + q2 + '} = 10^{' + (p2 - q2) + '}'] },
      ] };
    },
    core: (r) => {
      let a, c; do { a = r.int(2, 9); c = r.int(2, 9); } while (a * c < 10);
      const p = r.int(2, 6), q = r.int(2, 5), res = num(a * c, p + q);
      const [dv, ds] = r.pick([[8, 4], [9, 3], [6, 2], [6, 3], [8, 2]]), p2 = r.int(5, 9), q2 = -r.int(1, 3);
      return { calc: false, q: 'Work these out. Give each answer in standard form.', parts: [
        { q: '(' + a + ' × ' + pw(p) + ') × (' + c + ' × ' + pw(q) + ')', a: sf(res), w: [a + ' × ' + c + ' = ' + a * c + ',   10^{' + p + '} × 10^{' + q + '} = 10^{' + (p + q) + '}', a * c + ' × 10^{' + (p + q) + '} = ' + sf(res)] },
        { q: '(' + dv + ' × ' + pw(p2) + ') ÷ (' + ds + ' × ' + pw(q2) + ')', a: dv / ds + ' × ' + pw(p2 - q2), w: [dv + ' ÷ ' + ds + ' = ' + dv / ds, '10^{' + p2 + '} ÷ 10^{' + n(q2) + '} = 10^{' + p2 + ' − (' + n(q2) + ')} = 10^{' + (p2 - q2) + '}'] },
      ] };
    },
    extend: (r) => {
      let a, c; do { a = r.int(3, 9); c = r.int(3, 9); } while (a * c < 10);
      const p = r.int(3, 7); let q; do { q = -r.int(1, 5); } while (p + q + 1 === 0 || p + q + 1 === 1); const res = num(a * c, p + q);
      const [dv, ds, qv] = r.pick([[1, 2, 5], [1, 4, 25], [1, 5, 2], [2, 5, 4], [3, 4, 75], [3, 5, 6], [1, 8, 125], [3, 6, 5], [2, 8, 25], [6, 8, 75], [4, 5, 8]]);
      const p2 = r.int(2, 5), q2 = r.int(4, 8), qn = num(qv, -String(qv).length + (p2 - q2));
      return { calc: false, q: 'Work these out. Give each answer in standard form.', parts: [
        { q: '(' + a + ' × ' + pw(p) + ') × (' + c + ' × ' + pw(q) + ')', a: sf(res), w: [a + ' × ' + c + ' = ' + a * c + ',   10^{' + p + '} × 10^{' + n(q) + '} = 10^{' + n(p + q) + '}', a * c + ' × 10^{' + n(p + q) + '} = ' + sf(res)] },
        { q: '(' + dv + ' × ' + pw(p2) + ') ÷ (' + ds + ' × ' + pw(q2) + ')', a: sf(qn), w: [dv + ' ÷ ' + ds + ' = ' + ord(num(qv, -String(qv).length)) + ',   10^{' + p2 + '} ÷ 10^{' + q2 + '} = 10^{' + n(p2 - q2) + '}', ord(num(qv, -String(qv).length)) + ' × 10^{' + n(p2 - q2) + '} is not standard form: = ' + sf(qn)] },
      ] };
    },
  });

  /* ---- 7.05.10 calculator + − ---- */
  topic('7.05.10', {
    title: 'Adding and subtracting with a calculator',
    notes: [
      'You **cannot** just add the A values when the powers are different.',
      'Enter each number with the ×10^{x} key, then press + or −.',
      'Write the answer from the display in standard form, with 1 ≤ A < 10.',
    ],
    example: { q: 'Work out (5.3 × 10^{6}) + (8.4 × 10^{5})', steps: ['Key in 5.3 ×10^{x} 6 + 8.4 ×10^{x} 5 =', 'The display shows 6140000', 'Write it in standard form'], a: '6.14 × 10^{6}' },
    tips: ['(5.3 × 10^{6}) + (8.4 × 10^{5}) is **not** 13.7 × 10^{11}.', 'Use brackets round each number if you type × 10 then the power key instead of the ×10^{x} key.'],
    support: (r) => {
      const p = r.int(3, 6), x = mk(sig(r, 2), p), y = mk(sig(r, 2), p - 1);
      const u = mk(sig(r, 2), p + 1), v = mk(sig(r, 2), p);
      return { calc: true, q: 'Use your calculator. Give each answer in standard form.', parts: [
        { q: bsf(x) + ' + ' + bsf(y), a: sf(add(x, y)), w: ['As an ordinary number: ' + ord(add(x, y))] },
        { q: bsf(u) + ' − ' + bsf(v), a: sf(sub(u, v)), w: ['As an ordinary number: ' + ord(sub(u, v))] },
      ] };
    },
    core: (r) => {
      const p = r.int(4, 7), x = mk(sig(r, 2), p), y = mk(sig(r, 2), p - 1);
      const q = -r.int(2, 4), u = mk(sig(r, 2), q), v = mk(sig(r, 2), q - 1);
      return { calc: true, q: 'Use your calculator. Give each answer in standard form.', parts: [
        { q: bsf(x) + ' + ' + bsf(y), a: sf(add(x, y)), w: ['As an ordinary number: ' + ord(add(x, y)), '= ' + sf(add(x, y))] },
        { q: bsf(u) + ' − ' + bsf(v), a: sf(sub(u, v)), w: ['As an ordinary number: ' + ord(sub(u, v)), '= ' + sf(sub(u, v))] },
      ] };
    },
    extend: (r) => {
      let A, B, C; do { A = mk(sig(r, 2), 7); B = mk(sig(r, 2), 6); C = mk(sig(r, 2), 6); } while (val(A) <= val(B) + val(C)); // so "how many more" makes sense
      const names = r.shuffle(['Country P', 'Country Q', 'Country R']);
      const tot = add(add(A, B), C), diff = sub(A, add(B, C));
      return { calc: true, q: 'The populations of three countries are\n' + names[0] + ': ' + sf(A) + '     ' + names[1] + ': ' + sf(B) + '     ' + names[2] + ': ' + sf(C), parts: [
        { q: 'Work out the total population. Give your answer in standard form.', a: sf(tot), w: [bsf(A) + ' + ' + bsf(B) + ' + ' + bsf(C), '= ' + ord(tot) + ' = ' + sf(tot)] },
        { q: 'How many more people live in ' + names[0] + ' than in the other two together?', a: sf(diff), w: [names[1] + ' + ' + names[2] + ' = ' + sf(add(B, C)), sf(A) + ' − ' + sf(add(B, C)) + ' = ' + ord(diff) + ' = ' + sf(diff)] },
      ] };
    },
  });

  /* ---- 7.05.11 non-calculator + − ---- */
  topic('7.05.11', {
    title: 'Adding and subtracting without a calculator',
    notes: [
      'Change both numbers to **ordinary numbers**, add or subtract, then change back.',
      'Or make the powers the same first: 8\u00a0×\u00a010^{4} = 0.8\u00a0×\u00a010^{5}.',
      'Check the final answer is in standard form, with 1 ≤ A < 10.',
    ],
    example: { q: 'Work out (6.4 × 10^{5}) − (8 × 10^{4}) without a calculator.', steps: ['As ordinary numbers: 640\u00a0000 − 80\u00a0000', '= 560\u00a0000', 'Back into standard form'], a: '5.6 × 10^{5}' },
    tips: ['Never just add the A values and the powers: (2 × 10^{3}) + (5 × 10^{2}) is not 7 × 10^{5}.', 'Line up place values carefully when writing the ordinary numbers.'],
    support: (r) => {
      const p = r.int(2, 6), a = r.int(1, 5), c = r.int(1, 9 - a);
      const q = r.int(2, 5), d = r.int(5, 9), e = r.int(1, d - 1);
      return { calc: false, q: 'Work these out. Give each answer in standard form.', parts: [
        { q: '(' + a + ' × ' + pw(p) + ') + (' + c + ' × ' + pw(p) + ')', a: (a + c) + ' × ' + pw(p), w: ['Same power, so add the numbers: ' + a + ' + ' + c + ' = ' + (a + c)] },
        { q: '(' + d + ' × ' + pw(q) + ') − (' + e + ' × ' + pw(q) + ')', a: (d - e) + ' × ' + pw(q), w: ['Same power: ' + d + ' − ' + e + ' = ' + (d - e)] },
      ] };
    },
    core: (r) => {
      const p = r.int(3, 6), x = num(r.int(1, 8), p), y = num(r.int(1, 9), p - 1), s = add(x, y);
      const q = r.int(4, 7), u = mk(r.int(21, 89), q), v = num(r.int(1, 9), q - 1);
      const uu = val(u) > val(v) ? u : mk(91, q);
      const d = sub(uu, v);
      return { calc: false, q: 'Work these out without a calculator. Give each answer in standard form.', parts: [
        { q: bsf(x) + ' + ' + bsf(y), a: sf(s), w: [ord(x) + ' + ' + ord(y) + ' = ' + ord(s), '= ' + sf(s)] },
        { q: bsf(uu) + ' − ' + bsf(v), a: sf(d), w: [ord(uu) + ' − ' + ord(v) + ' = ' + ord(d), '= ' + sf(d)] },
      ] };
    },
    extend: (r) => {
      const p = r.int(3, 6); let a, c; do { a = r.int(21, 89); c = r.int(5, 9); } while (a % 10 === 0 || a + c * 10 < 100);
      const x = mk(a, p), y = num(c, p), s = add(x, y);
      const q = -r.int(2, 3), u = num(r.int(1, 9), q), v = num(r.int(1, 9), q - 1), t2 = add(u, v);
      return { calc: false, q: 'Work these out without a calculator. Give each answer in standard form.', parts: [
        { q: bsf(x) + ' + ' + bsf(y), a: sf(s), w: [parts(x).A + ' + ' + c + ' = ' + n((a + c * 10) / 10) + ', so ' + n((a + c * 10) / 10) + ' × ' + pw(p), 'Adjust: ' + n((a + c * 10) / 10) + ' is not less than 10, so ' + sf(s)] },
        { q: bsf(u) + ' + ' + bsf(v), a: sf(t2), w: [ord(u) + ' + ' + ord(v) + ' = ' + ord(t2), '= ' + sf(t2)] },
      ] };
    },
  });
})();
