/* Unstuck. Copyright (c) 2026 Mr Dholakia. All rights reserved. See LICENSE. */
/* Practice papers, 13+ scholarship Paper 2: slots B01 to B03. */
(function () {
  const RS = window.RS, F = RS.fmt, { SHADE } = RS.PK, M = F.MINUS;
  const names = (r, n) => r.shuffle(['Amara', 'Ben', 'Chloe', 'Dev', 'Ella', 'Finn', 'Grace', 'Hari', 'Isla', 'Jai', 'Kai', 'Leah', 'Maya', 'Noah', 'Priya', 'Sam', 'Zara']).slice(0, n);
  /** try random choices until one passes */
  const until = (make) => { for (let i = 0; i < 20000; i++) { const v = make(); if (v) return v; } throw new Error('no version found'); };
  /** stop at once if a fact that the question depends on is false */
  const must = (ok, what) => { if (!ok) throw new Error('false: ' + what); };
  const near = (a, b) => Math.abs(a - b) < 1e-7;
  /** v^2 + bv + c */
  const quad = (b, c, v = 'x') => F.expr([[1, v + '^2'], [b, v], [c, '']]);
  /** the bracket that is zero at p: (x − p) */
  const fac = (p, v = 'x') => `(${v} ${F.signed(-p)})`;
  const list = (a) => a.map((v) => F.n(v)).sort((x, y) => parseFloat(x.replace(M, '-')) - parseFloat(y.replace(M, '-')));
  const and = (a, w = 'or') => a.slice(0, -1).join(', ') + ` ${w} ` + a[a.length - 1];
  const hours = (v) => `${F.mixed(Math.round(v * 2), 2)} hour${v > 1 ? 's' : ''}`;

  /* ---------- B01 Algebra: a new way in ---------- */
  RS.paperQ('B01', 'sum-and-product', (r) => {
    const [s, p] = until(() => { const s = r.int(3, 8), p = r.nz(-5, 8), D = s * s - 4 * p; return D > 0 && !Number.isInteger(Math.sqrt(D)) && Math.abs(p) > 1 && [s, p]; });
    const [S, P] = until(() => { const S = r.not(4, 10, [s]), P = r.int(5, 30), D = S * S - 4 * P; return D < 0 && D > -25 && [S, P]; });
    const sq = s * s - 2 * p, cu = s * (sq - p), who = r.name(), root = Math.sqrt(s * s - 4 * p), A = (s + root) / 2, B = (s - root) / 2;
    must(near(A + B, s) && near(A * B, p) && near(A * A + B * B, sq) && near(1 / A + 1 / B, s / p) && near(A ** 3 + B ** 3, cu), 'sum and product');
    const less = (v) => (v < 0 ? '+ ' + F.n(-v) : M + ' ' + F.n(v));
    return { q: 'You do not need to find the numbers a and b in this question.', parts: [
      { solo: true, t: ['7.12.03'], s: ['S.01.01'], q: `Show that  a^2 + b^2 = (a + b)^2 ${M} 2ab`, marks: 1, space: 16, line: false, a: `(a + b)^2 ${M} 2ab = a^2 + 2ab + b^2 ${M} 2ab = a^2 + b^2`, note: 'The expansion a^2 + 2ab + b^2 must be seen. Trying some numbers does not earn the mark.' },
      { solo: true, t: ['7.12.05'], s: ['S.04.04', 'S.02.03'], needs: [0], pre: `The numbers a and b have  a + b = ${s}  and  ab = ${F.n(p)}.`, q: 'Find the value of  a^2 + b^2  and the value of  {1|a} + {1|b}.', marks: 2, space: 24, lines: ['a² + b² =', 'Fraction sum ='], a: `a^2 + b^2 = ${sq};  {1|a} + {1|b} = ${F.frac(s, p)}`, w: [['B1', `a^2 + b^2 = ${s}^2 ${M} 2 × ${F.b(p)} = ${sq}`], ['B1', `{1|a} + {1|b} = {b + a|ab} = ${F.frac(s, p)}`]] },
      { solo: true, t: ['7.12.03'], s: ['S.01.02', 'S.04.04'], needs: [1], q: `Expand and simplify  (a + b)(a^2 ${M} ab + b^2).\nUse your answer to find the value of  a^3 + b^3.`, marks: 3, space: 34, a: `a^3 + b^3 = ${cu}`, w: [['M1', `a^3 ${M} a^2b + ab^2 + a^2b ${M} ab^2 + b^3`], ['A1', '= a^3 + b^3'], ['A1', `a^3 + b^3 = ${s} × (${sq} ${less(p)}) = ${s} × ${sq - p} = ${cu}`]], note: 'Follow through from the value of a^2 + b^2 in part (b). Other correct ways to the value, such as (a + b)^3 − 3ab(a + b), earn the last mark.' },
      { solo: true, t: ['8.07.03'], s: ['S.16.03', 'S.04.04'], pre: `${who} says, “I have found two numbers p and q with  p + q = ${S}  and  pq = ${P}.”`, q: `Work out the value that (p ${M} q)^2 would have. Use it to explain why ${who} must be wrong.`, marks: 2, space: 28, line: false, a: `(p ${M} q)^2 would be ${F.n(S * S - 4 * P)}, but a square is never negative`, w: [['M1', `(p ${M} q)^2 = (p + q)^2 ${M} 4pq = ${S * S} ${M} ${4 * P} = ${F.n(S * S - 4 * P)}`], ['A1', `The square of a number is never negative, so there are no such numbers`]], note: 'Trying pairs of whole numbers and finding none earns no marks: p and q might not be whole numbers.' },
    ] };
  });

  RS.paperQ('B01', 'new-letter', (r) => {
    const v = until(() => {
      const [m, n] = r.shuffle([1, 2, 3, 4, 5]).slice(0, 2).sort((a, b) => a - b); if (m * n > 12) return 0;
      const j = r.not(2, 6, [m, n]), k = r.int(1, 9); if (j * j === k || j * j * k > 150) return 0;
      const over = r.chance(0.5); let c, us;
      if (over) { // x + c/x = u, so x^2 − ux + c = 0
        c = r.pick([6, 8, 10, 12, 18, 20, -6, -8, -10, -12]); us = [];
        for (let x = 1; x <= Math.abs(c); x++) if (c % x === 0 && x !== c / x) for (const y of [x, -x]) us.push(y + c / y);
      } else { c = r.nz(-4, 4); us = []; for (let x = -7; x <= 7; x++) if (2 * x + c !== 0) us.push(x * (x + c)); } // x^2 + cx = u
      us = [...new Set(us)].filter((u) => u !== 0); const [a, b] = r.shuffle(us); if (b === undefined || a + b === 0 || Math.abs(a * b) > 100 || (a < 0 && b < 0)) return 0;
      const roots = (u) => { const B = over ? -u : c, C = over ? c : -u, q = Math.sqrt(B * B - 4 * C); return [(-B - q) / 2, (-B + q) / 2]; };
      const [x1, x2, x3, x4] = [...roots(a), ...roots(b)], X = [x1, x2, x3, x4];
      if (!X.every((x) => Number.isInteger(x) && x && Math.abs(x) <= 12) || new Set(X).size < 4) return 0;
      return { m, n, j, k, over, c, a, b, X };
    });
    const { m, n, j, k, over, c, a, b, X } = v, u1 = m * m, u2 = n * n, J = j * j;
    const f = (x) => (over ? x + c / x : x * x + c * x), ex = over ? `x ${c < 0 ? M : '+'} {${Math.abs(c)}|x}` : F.expr([[1, 'x^2'], [c, 'x']]);
    for (const x of [m, -m, n, -n]) must(x ** 4 - (u1 + u2) * x * x + u1 * u2 === 0, 'part b');
    must(j ** 4 + (k - J) * J - J * k === 0, 'part c'); for (const x of X) must(near(f(x) ** 2 - (a + b) * f(x) + a * b, 0), 'part d');
    const big = (B, C) => F.expr([[1, 'x^4'], [B, 'x^2'], [C, '']]), each = (u) => (over ? quad(-u, c) : quad(c, -u)), sol = list(X), S = a + b, prod = a * b, br = `(${ex})`;
    const mid = `${S < 0 ? '+' : M} ${Math.abs(S) === 1 ? '' : Math.abs(S)}`;
    return { parts: [
      { solo: true, t: ['8.07.02'], s: ['S.03.01'], q: `Solve  ${quad(-u1 - u2, u1 * u2, 'u')} = 0`, marks: 2, space: 24, a: `u = ${u1} or u = ${u2}`, w: [['M1', `${fac(u1, 'u')}${fac(u2, 'u')} = 0`], ['A1', `u = ${u1} or u = ${u2}`]] },
      { solo: true, t: ['8.07.01'], s: ['S.03.05'], needs: [0], q: `Use u = x^2 to find all four solutions of  ${big(-u1 - u2, u1 * u2)} = 0`, marks: 1, space: 20, a: `x = ±${m} or x = ±${n}`, note: `x^2 = ${u1} or x^2 = ${u2}. All four solutions are needed. Follow through from part (a) if both values of u are square numbers.` },
      { solo: true, t: ['8.07.01'], s: ['S.03.05', 'S.03.02'], q: `Solve  ${big(k - J, -J * k)} = 0\nExplain why this equation has only two solutions.`, marks: 2, space: 30, line: false, a: `x = ${j} or x = ${M}${j}, because x^2 cannot be ${M}${k}`, w: [['M1', `(x^2 ${M} ${J})(x^2 + ${k}) = 0, so x^2 = ${J} or x^2 = ${M}${k}`], ['A1', `x = ±${j}. A square is never negative, so x^2 = ${M}${k} gives no solutions`]], note: 'The A1 needs both solutions and the reason.' },
      { solo: true, t: ['8.07.02'], s: ['S.03.05', 'S.03.01'], q: `Use a new letter to find all four solutions of\n${br}^2 ${mid}${br} ${F.signed(prod)} = 0`, marks: 3, space: 48, a: `x = ${and(sol)}`, w: [['M1', `Let u = ${ex}.  ${quad(-S, prod, 'u')} = 0, so ${fac(a, 'u')}${fac(b, 'u')} = 0`], ['M1', `u = ${F.n(a)}:  ${over ? `× x gives ` : ''}${each(a)} = 0, so ${fac(X[0])}${fac(X[1])} = 0`], ['', `u = ${F.n(b)}:  ${over ? `× x gives ` : ''}${each(b)} = 0, so ${fac(X[2])}${fac(X[3])} = 0`], ['A1', `x = ${and(sol)}`]], note: 'The second M1 is for either quadratic equation in x, correctly rearranged. Any letter may be used.' },
    ] };
  });

  RS.paperQ('B01', 'use-them-all', (r) => {
    const A = until(() => { const v = [r.nz(-6, 12), r.nz(-6, 12), r.nz(-6, 12)], t = v[0] + v[1] + v[2]; return new Set(v).size === 3 && v.filter((x) => x < 0).length === 1 && t > 3 && ![v[0] + v[1], v[1] + v[2], v[0] + v[2]].includes(0) && v; });
    const P = until(() => { const v = [r.int(2, 8), r.int(2, 8), r.int(2, 8)], t = v[0] * v[1] * v[2]; return new Set(v).size === 3 && t <= 120 && t % 10 * (t > 60) === 0 && v; });
    const C = until(() => { const v = [r.nz(-5, 9), r.nz(-5, 9), r.nz(-5, 9)], t = v[0] + v[1] + v[2]; return new Set(v).size === 3 && t >= 5 && t <= 12 && new Set([...v, ...A]).size > 3 && v; });
    const n = A[0] + A[1] + A[2], pr = P[0] * P[1] * P[2], t = C[0] + C[1] + C[2], xy = A[0] + A[1], yz = A[1] + A[2], zx = A[2] + A[0], pq = P[0] * P[1], qk = P[1] * P[2], kp = P[2] * P[0], R = C.map((c) => c * t);
    must(xy + yz + zx === 2 * n && pq * qk * kp === pr * pr && R[0] + R[1] + R[2] === t * t, 'three equations');
    // every solution of the last system: the sum must be a square root of t^2
    for (const T of [t, -t]) { const [a, b, c] = R.map((q) => q / T); must(near(a + b + c, T) && near(a * (a + b + c), R[0]), 'last system'); }
    const eqs = (a) => a.join('\n'), sum = `(a + b + c)`;
    return { parts: [
      { solo: true, t: ['8.04.01'], s: ['S.04.04'], pre: eqs([`x + y = ${F.n(xy)}`, `y + z = ${F.n(yz)}`, `z + x = ${F.n(zx)}`]), q: 'By adding all three equations, find the value of x + y + z.\nThen find x, y and z.', marks: 2, space: 30, lines: ['x', 'y', 'z'], a: `x + y + z = ${n};  x = ${F.n(A[0])}, y = ${F.n(A[1])}, z = ${F.n(A[2])}`, w: [['M1', `2x + 2y + 2z = ${2 * n}, so x + y + z = ${n}`], ['A1', `z = ${n} ${xy < 0 ? '+' : M} ${Math.abs(xy)} = ${F.n(A[2])}, and in the same way x = ${F.n(A[0])}, y = ${F.n(A[1])}`]] },
      { solo: true, t: ['8.04.01'], s: ['S.04.04', 'S.05.02'], pre: `The numbers p, q and r are **positive**.\n${eqs([`pq = ${pq}`, `qr = ${qk}`, `rp = ${kp}`])}`, q: 'Find a way to use all three equations together. Find p, q and r.', marks: 3, space: 36, lines: ['p', 'q', 'r'], a: `p = ${P[0]}, q = ${P[1]}, r = ${P[2]}`, w: [['M1', `Multiply all three: p^2q^2r^2 = ${pq} × ${qk} × ${kp}`], ['A1', `(pqr)^2 = ${pr * pr}, so pqr = ${pr}`], ['A1', `r = ${pr} ÷ ${pq} = ${P[2]}, p = ${pr} ÷ ${qk} = ${P[0]}, q = ${pr} ÷ ${kp} = ${P[1]}`]], note: `Another way: p^2 = {pq × rp|qr} = ${P[0] ** 2} (M1), p = ${P[0]} (A1), then q and r (A1). Correct values found by trial and checked in all three equations earn 2 marks.` },
      { solo: true, t: ['8.04.03'], s: ['S.04.04', 'S.03.02'], pre: ['a', 'b', 'c'].map((l, i) => `${l}${sum} = ${F.n(R[i])}`).join('\n'), q: 'Find **both** solutions of these three equations. Show your method.', marks: 3, space: 44, line: false, a: `a = ${F.n(C[0])}, b = ${F.n(C[1])}, c = ${F.n(C[2])}  or  a = ${F.n(-C[0])}, b = ${F.n(-C[1])}, c = ${F.n(-C[2])}`, w: [['M1', `Add all three: ${sum}^2 = ${t * t}`], ['A1', `a + b + c = ${t} or ${M}${t}`], ['A1', `÷ ${t}:  a = ${F.n(C[0])}, b = ${F.n(C[1])}, c = ${F.n(C[2])}`], ['', `÷ (${M}${t}):  a = ${F.n(-C[0])}, b = ${F.n(-C[1])}, c = ${F.n(-C[2])}`]], note: `Give 2 marks out of 3 for a complete method that uses only a + b + c = ${t}.` },
    ] };
  });

  /* ---------- B02 Proof with algebra ---------- */
  RS.paperQ('B02', 'digits-reversed', (r) => {
    const ways = (k) => { const o = []; for (let a = 1; a <= 9; a++) for (let b = 1; b < a; b++) if ((10 * a + b) ** 2 - (10 * b + a) ** 2 === 99 * k) o.push([a, b]); return o; };
    const pairs = (k) => { const o = []; for (let q = 1; q * q < k; q++) if (k % q === 0) o.push([k / q, q]); return o; };
    const k = r.pick([15, 24, 27, 32, 33, 35, 39, 40, 45, 48, 55, 56]), W = ways(k), PR = pairs(k);
    must(W.length > 0 && PR.length > W.length - 1, 'reversal');
    const ok = ([p, q]) => W.find(([a, b]) => a + b === p && a - b === q);
    must(PR.filter(ok).length === W.length, 'factor pairs'); for (let a = 1; a <= 9; a++) for (let b = 1; b < a; b++) { const N = 10 * a + b, R = 10 * b + a; must(N + R === 11 * (a + b) && N - R === 9 * (a - b) && (N * N - R * R) % 99 === 0, 'digits'); }
    const eg = until(() => { const a = r.int(3, 9), b = r.int(1, a - 1); return !W.some(([x, y]) => x === a && y === b) && [a, b]; });
    const ans = W.map(([a, b]) => 10 * a + b).sort((a, b) => a - b), why = ([p, q]) => { const w = ok([p, q]); if (w) return `a + b = ${p}, a ${M} b = ${q}: a = ${w[0]}, b = ${w[1]}, N = ${w[0]}${w[1]}`; const a = (p + q) / 2; return `a + b = ${p}, a ${M} b = ${q}: ` + (Number.isInteger(a) ? `a = ${a}, which is not a digit` : 'a is not a whole number'); };
    return { q: `N is a two-digit number. Its tens digit is a and its units digit is b. Neither digit is 0, and a is greater than b.\nR is the number made by writing the digits of N in reverse order. For example, if N = ${eg[0]}${eg[1]} then R = ${eg[1]}${eg[0]}.`, parts: [
      { solo: true, t: ['8.07.03'], s: ['S.16.01'], q: 'Write N and R in terms of a and b. Prove that N + R is always a multiple of 11.', marks: 2, space: 26, line: false, a: 'N + R = 11(a + b), which is a multiple of 11', w: [['M1', 'N = 10a + b and R = 10b + a'], ['A1', 'N + R = 11a + 11b = 11(a + b), and a + b is a whole number, so N + R is a multiple of 11']], note: 'Examples with numbers earn no marks. Do not give the M1 for N = ab.' },
      { solo: true, t: ['8.07.03'], s: ['S.16.01'], needs: [0], q: `Prove that N ${M} R is always a multiple of 9.`, marks: 1, space: 18, line: false, a: `N ${M} R = 9a ${M} 9b = 9(a ${M} b), which is a multiple of 9`, note: `Accept 9a ${M} 9b with the words “both terms are multiples of 9”.` },
      { solo: true, t: ['8.07.03'], s: ['S.01.03', 'S.16.01'], needs: [0, 1], q: `Use parts (a) and (b) to prove that N^2 ${M} R^2 is always a multiple of 99.`, marks: 2, space: 26, line: false, a: `N^2 ${M} R^2 = 99(a + b)(a ${M} b), which is a multiple of 99`, w: [['M1', `N^2 ${M} R^2 = (N + R)(N ${M} R)`], ['A1', `= 11(a + b) × 9(a ${M} b) = 99(a + b)(a ${M} b), a multiple of 99`]], note: `Expanding (10a + b)^2 ${M} (10b + a)^2 to 99a^2 ${M} 99b^2 also earns both marks.` },
      { solo: true, t: ['8.04.03'], s: ['S.05.05', 'S.16.06'], needs: [2], q: `N^2 ${M} R^2 = ${99 * k}.\nFind every possible value of N. Show how you know that there are no others.`, marks: 3, space: 46, a: `N = ${ans.length > 1 ? and(ans.map(String)) : ans[0] + ' only'}`, w: [['M1', `(a + b)(a ${M} b) = ${99 * k} ÷ 99 = ${k}`], ['M1', `Factor pairs of ${k}, with a + b the larger: ${PR.map((p) => p.join(' × ')).join(', ')}`], ...PR.map((p, i) => [i === PR.length - 1 ? 'A1' : '', why(p)])], note: `The A1 needs ${ans.length > 1 ? 'all the values' : 'the value'} of N and a reason for rejecting each other factor pair. Give 1 mark out of 3 for one correct value of N found by trial.` },
    ] };
  });

  RS.paperQ('B02', 'odd-squares', (r) => {
    const reps = (n, k, max = 99) => { if (k === 0) return n === 0 ? [[]] : []; const o = []; for (let a = Math.min(max, Math.floor(Math.sqrt(n))); a >= 1; a--) if (a % 2 && a * a * k >= n) for (const w of reps(n - a * a, k - 1, a)) o.push([a, ...w]); return o; };
    const v = until(() => { const k = r.int(3, 6), T = 8 * r.int(5, 14) + k, W = reps(T, k); return W.length && { k, T, W }; }), { k, T, W } = v;
    for (let j = 1; j < k; j++) must(!reps(T, j).length, 'fewer squares'); for (let n = 0; n < 200; n++) must((2 * n + 1) ** 2 % 8 === 1 && n * (n + 1) % 2 === 0, 'odd squares');
    const [a, b] = r.shuffle([5, 7, 9, 11]).slice(0, 2).sort((x, y) => x - y), sq = (w) => w.map((x) => x + '^2').join(' + '), word = ['', '', '', 'three', 'four', 'five', 'six'][k], who = r.name();
    const more = W.slice(1, 4).map(sq);
    return { parts: [
      { t: ['8.07.04'], solo: true, s: ['S.05.04'], q: `Show that ${a}^2 and ${b}^2 leave the same remainder when they are divided by 8.`, marks: 1, space: 15, line: false, a: `${a * a} = 8 × ${(a * a - 1) / 8} + 1 and ${b * b} = 8 × ${(b * b - 1) / 8} + 1. Both leave remainder 1` },
      { t: ['8.07.04'], solo: true, s: ['S.16.01'], q: 'n is a whole number. Explain why n(n + 1) is always even.', marks: 1, space: 17, line: false, a: 'n and n + 1 are consecutive, so one of them is even. An even number times a whole number is even', note: 'Accept checking both cases: n even, and n odd so that n + 1 is even. Examples with numbers do not earn the mark.' },
      { t: ['8.07.04'], solo: true, s: ['S.16.01', 'S.01.01'], needs: [1], q: 'Use part (b) to prove that the square of **every** odd number is 1 more than a multiple of 8.', marks: 3, space: 38, line: false, a: '(2n + 1)^2 = 4n(n + 1) + 1, and 4n(n + 1) is a multiple of 8', w: [['M1', 'Any odd number is 2n + 1, and (2n + 1)^2 = 4n^2 + 4n + 1'], ['M1', '= 4n(n + 1) + 1'], ['A1', 'n(n + 1) is even, so 4n(n + 1) is 4 × an even number, a multiple of 8. The square is 1 more than this']], note: `Stopping at “4(n^2 + n) + 1, so it is 1 more than a multiple of 4” earns 2 marks at most. Accept 2n ${M} 1, which gives 4n(n ${M} 1) + 1.` },
      { t: ['8.07.04'], solo: true, s: ['S.16.06', 'S.05.04'], needs: [2], pre: `${who} squares some odd numbers and adds the squares. The total is ${T}. The odd numbers do not have to be different.`, q: `What is the smallest number of odd numbers that ${who} could have used? Explain why fewer is impossible, and give an example to show that it works.`, marks: 3, space: 44, a: `${k} odd numbers, for example ${sq(W[0])} = ${T}`, w: [['M1', 'Each square is 1 more than a multiple of 8, so the total of k squares is k more than a multiple of 8'], ['A1', `${T} = 8 × ${(T - k) / 8} + ${k}, so there are at least ${word} odd numbers (${k}, ${k + 8}, ${k + 16}, …)`], ['B1', `${sq(W[0])} = ${W[0].map((x) => x * x).join(' + ')} = ${T}`]], note: `${more.length ? `${W.length > 4 ? 'Other examples include' : 'Also accept'} ${more.join('; ')}. ` : 'This is the only example with ' + word + ' numbers, apart from the order or using negative numbers. '}An example with no reason earns the B1 only.${k === 3 ? ' A complete check that one square and two squares are impossible also earns the M1 and A1.' : ''}` },
    ] };
  });

  RS.paperQ('B02', 'find-the-flaw', (r) => {
    const W = ['', '', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'], even = r.chance(0.5), kind = even ? 'even' : 'odd', other = even ? 'odd' : 'even';
    const k = r.pick(even ? [3, 5] : [4, 6]), c = r.pick(even ? [4, 6] : [3, 5]), z = even ? 0 : 1, [who, two] = names(r, 2), N = r.pick(even ? [3, 5, 7, 9] : [2, 4, 6, 8]);
    const terms = (n) => Array.from({ length: n }, (_, i) => i), sum = (n, k) => terms(k).reduce((s, i) => s + n + 2 * i, 0), bad = sum(N, k), h = k - 1, off = c * (c - 1 + z), rem = off % (2 * c), up = (off - rem) / (2 * c);
    must(bad % (2 * k) !== 0 && rem === c, 'flaw');
    for (let m = 2; m < 13; m++) for (let n = 0; n < 40; n++) must((sum(2 * n + z, m) % (2 * m) === 0) === (even ? m % 2 === 1 : m % 2 === 0), 'general rule');
    for (let n = 0; n < 40; n++) must(sum(2 * n + z, k) === 2 * k * (n + (k - 1 + z) / 2) && sum(2 * n + z, c) === 2 * c * (n + up) + c && sum(n, k) === k * (n + h), 'sums');
    const nth = (i) => (i ? `n + ${2 * i}` : 'n'), good = (i) => (2 * i + z ? `(2n + ${2 * i + z})` : '2n'), show = (m) => terms(m).map(good).join(' + ');
    const seq = terms(k).map((i) => N + 2 * i), shift = (k - 1 + z) / 2;
    return { q: `${who} wants to prove that the sum of any ${W[k]} consecutive ${kind} numbers is a multiple of ${2 * k}. This is ${who}’s proof.\n**Line 1**   Let the numbers be ${terms(k).map(nth).join(', ').replace(/, ([^,]*)$/, ' and $1')}, where n is any whole number.\n**Line 2**   Their sum is ${k}n + ${k * h} = ${k}(n + ${h}).\n**Line 3**   n + ${h} is even, so ${k}(n + ${h}) is a multiple of ${2 * k}.`, parts: [
      { solo: true, t: ['8.07.04'], s: ['S.16.02', 'S.16.01'], q: `Work out the sum when n = ${N}. Use it to explain what is wrong with ${who}’s proof.`, marks: 2, space: 28, line: false, a: `The proof should say that n is ${kind}. When n = ${N} the sum is ${bad}, not a multiple of ${2 * k}`, w: [['B1', `n = ${N}: ${seq.join(' + ')} = ${bad}, which is not a multiple of ${2 * k}`], ['B1', `Line 1 gives ${kind} numbers only when n is ${kind}, so line 3 (n + ${h} is even) is not always true`]], note: `“n = ${N} does not give ${kind} numbers, so the proof must say that n is ${kind}” earns the second mark. Accept “n could be ${other}” or “n should be written as ${even ? '2n' : '2n + 1'}”. Saying that the result itself is false does not earn the second mark: it is true for ${kind} numbers.` },
      { solo: true, t: ['8.07.04'], s: ['S.16.01'], needs: [0], q: `Write a correct proof that the sum of any ${W[k]} consecutive ${kind} numbers is a multiple of ${2 * k}.`, marks: 2, space: 28, line: false, a: `The sum is ${2 * k}(n + ${shift}), which is a multiple of ${2 * k}`, w: [['M1', show(k)], ['A1', `= ${2 * k}n + ${2 * k * shift} = ${2 * k}(n + ${shift}), and n + ${shift} is a whole number`]], note: `Accept other correct starts, such as ${even ? `2n ${M} 2` : `2n ${M} 1`} for the first number. Also accept ${who}’s proof with “n is ${kind}” added and used to show that n + ${h} is even.` },
      { solo: true, t: ['8.07.04'], s: ['S.16.01'], q: `Prove that the sum of ${W[c]} consecutive ${kind} numbers is **never** a multiple of ${2 * c}.`, marks: 2, space: 28, line: false, a: `The sum is always ${c} more than a multiple of ${2 * c}`, w: [['M1', `${show(c)} = ${2 * c}n + ${off}`], ['A1', `= ${2 * c}(n${up ? ` + ${up}` : ''}) + ${c}, which always leaves remainder ${c} when divided by ${2 * c}`]], note: `Also accept: ${2 * c}n is a multiple of ${2 * c} but ${off} is not, so the sum is not. Accept for both marks: ${even ? `the sum is ${c} × the mean, and the mean is odd` : `the sum of ${W[c]} odd numbers is odd, and every multiple of ${2 * c} is even`}. One example, or several, earns no marks.` },
      { solo: true, t: ['8.07.04'], s: ['S.16.04', 'S.16.06'], needs: [1, 2], pre: `${two} adds k consecutive ${kind} numbers, where k is 2 or more.`, q: `For which values of k is the sum **always** a multiple of 2k? Explain why.\nHint: the sum is k × the mean.`, marks: 2, space: 34, line: false, a: `When k is ${even ? 'odd' : 'even'}`, w: [['B1', `k is ${even ? 'odd' : 'even'}`], ['B1', even ? 'If k is odd, the mean is the middle number, which is even, so k × mean is a multiple of 2k. If k is even, the mean is halfway between the two middle even numbers, so it is odd, and k × mean is not a multiple of 2k' : 'If k is even, the mean is halfway between the two middle odd numbers, so it is even, and k × mean is a multiple of 2k. If k is odd, the mean is the middle number, which is odd, so k × mean is not a multiple of 2k']], note: `The second mark needs a reason for both odd and even k. A correct argument from the sum k(2n + k${even ? ` ${M} 1` : ''}) also earns it. A pattern from examples earns the first mark only.` },
    ] };
  });

  /* ---------- B03 An equation from a story ---------- */
  RS.paperQ('B03', 'there-and-back', (r) => {
    const v = until(() => {
      const st = r.pick(['bike', 'boat', 'van']), [X, Y] = r.pick({ bike: [[10, 15], [12, 20]], boat: [[10, 15], [6, 12], [12, 24], [9, 18], [15, 30]], van: [[20, 30], [21, 28], [24, 40], [24, 48]] }[st]);
      const t = r.pick([0.5, 1, 1.5, 2]), D = t * X * Y / (Y - X); return [D, D / X * 2, D / Y * 2].every(Number.isInteger) && D / X <= 4 && { st, X, Y, t, D };
    });
    const { st, X, Y, t, D } = v, d = Y - X, K = X * Y, T = D / X + D / Y, same = 2 * D / T, mean = (X + Y) / 2, [who, two] = names(r, 2);
    must(near(D / X - D / Y, t) && X * X + d * X - K === 0 && Number.isInteger(same) && same !== mean && near(D * d / t, K), 'journey');
    const less = t === 0.5 ? '30 minutes' : t === 1 ? '1 hour' : t === 2 ? '2 hours' : '1 hour 30 minutes', tt = F.mixed(t * 2, 2);
    const go = { bike: `${who} cycles ${D} km from home to a lake at an average speed of x km/h.\nWith the wind behind, ${who} cycles home along the same road`, boat: `${who} drives a boat ${D} km up a river at an average speed of x km/h.\nWith the current helping, ${who} comes back the same way`, van: `${who} drives a van ${D} km to a market at an average speed of x km/h.\nLater, with less traffic, ${who} drives back along the same road` }[st], out = { bike: 'to the lake', boat: 'up the river', van: 'to the market' }[st], move = { bike: 'cycles', boat: 'takes the boat', van: 'drives' }[st];
    return { q: `${go} at an average speed that is ${d} km/h faster. The journey back takes ${less} less than the journey ${out}.`, parts: [
      { solo: true, t: ['7.15.04'], q: 'Write an expression, in terms of x, for the time of each journey in hours.', marks: 1, space: 20, lines: ['There', 'Back'], a: `There: {${D}|x} hours.  Back: {${D}|x + ${d}} hours`, note: 'Both are needed.' },
      { solo: true, t: ['8.07.03'], s: ['S.03.03', 'S.02.05'], needs: [0], q: `Show that  x^2 + ${d}x ${M} ${K} = 0`, marks: 3, space: 42, line: false, a: `x^2 + ${d}x ${M} ${K} = 0, shown`, w: [['M1', `{${D}|x} ${M} {${D}|x + ${d}} = ${tt}`], ['M1', `× x(x + ${d}):  ${D}(x + ${d}) ${M} ${D}x = ${t === 1 ? '' : tt}x(x + ${d})`], ['A1', `${t === 1 ? `${D * d} = x^2 + ${d}x` : `${D * d} = ${tt}(x^2 + ${d}x), so x^2 + ${d}x = ${K}`} and x^2 + ${d}x ${M} ${K} = 0`]], note: `The time difference must be in hours${t % 1 ? `. Using ${t * 60} for the difference can earn the second M1 only` : ''}. The equation is given, so every step must be seen.` },
      { solo: true, t: ['8.07.02'], s: ['S.03.01', 'S.03.03'], needs: [1], q: `Solve the equation to find the speed of the journey ${out}. Explain why only one solution fits the story.`, marks: 2, space: 30, unit: 'km/h', a: `${X} km/h`, w: [['M1', `(x ${M} ${X})(x + ${Y}) = 0`], ['A1', `x = ${X} or x = ${M}${Y}. A speed cannot be negative here, so x = ${X}`]], note: `If x = ${M}${Y} is not mentioned and rejected, give M1 only.` },
      { solo: true, t: ['7.15.06'], s: ['S.09.01'], needs: [2], pre: `The next week ${who} ${move} the same ${D} km there and back, at **one steady speed** all the way. The total time is the same as before.`, q: `${two} says, “The steady speed must be halfway between the two speeds.” Is ${two} right? Show how you know.`, marks: 2, space: 34, line: false, a: `No. The steady speed is ${same} km/h`, w: [['M1', `Total time = ${D} ÷ ${X} + ${D} ÷ ${Y} = ${F.mixed(D / X * 2, 2)} + ${F.mixed(D / Y * 2, 2)} = ${hours(T)}`], ['A1', `Steady speed = ${2 * D} ÷ ${F.mixed(T * 2, 2)} = ${same} km/h. Halfway would be ${F.n(mean)} km/h, so ${two} is wrong`]], note: `Also accept a correct check that ${2 * D} km at ${F.n(mean)} km/h does not take ${hours(T)}. “More time is spent at the slower speed, so the average is lower” is a complete reason and earns both marks.` },
    ] };
  });

  RS.paperQ('B03', 'edge-path', (r) => {
    const S = r.pick([{ g: 'garden', p: 'path', rest: 'lawn', u: 'm', put: 'A path of width x m runs round the inside of all four edges. The rest of the garden is a rectangular lawn.' }, { g: 'floor', p: 'strip of tiles', rest: 'carpet', u: 'm', put: 'A strip of tiles of width x m runs round the inside of all four edges. The rest of the floor is covered by a rectangular carpet.' }, { g: 'poster', p: 'border', rest: 'picture', u: 'cm', put: 'A border of width x cm runs round the inside of all four edges. The rest of the poster is a rectangular picture.' }]);
    const v = until(() => { const b = S.u === 'm' ? r.int(8, 18) : 2 * r.int(15, 25), a = b + 2 * r.int(1, 5), p = r.int(S.u === 'm' ? 1 : 2, 4), h = (a + b) / 2, q = h - p; return 2 * p <= b - 4 && a <= 1.7 * b && !(a % 10 && b % 10 && a * b > 330) && q !== a && q !== b && { a, b, p, h, q }; }), { a, b, p, h, q } = v, B = 4 * p * q, In = a * b - B;
    must((a - 2 * p) * (b - 2 * p) === In && p * p - h * p + B / 4 === 0 && q * q - h * q + B / 4 === 0 && 2 * q > b && h * h - (h - 2 * p) ** 2 === B, 'border');
    const s = Math.min(64 / a, 40 / b), x0 = 4, y0 = 7, k = Math.max(4.2, p * s), wd = a * s, ht = b * s;
    const dia = { w: wd + 24, h: ht + 9, draw(d) {
      d.poly([[x0, y0], [x0 + wd, y0], [x0 + wd, y0 + ht], [x0, y0 + ht]], { fill: SHADE, w: 0.45 }); d.poly([[x0 + k, y0 + k], [x0 + wd - k, y0 + k], [x0 + wd - k, y0 + ht - k], [x0 + k, y0 + ht - k]], { fill: [255, 255, 255], w: 0.4 });
      d.text(`${a} ${S.u}`, x0 + wd / 2, 3.2, { size: 10 }); d.text(`${b} ${S.u}`, x0 + wd + 2.5, y0 + ht / 2, { size: 10, align: 'left' }); d.text(S.rest, x0 + wd / 2, y0 + ht / 2, { size: 10 });
      const X = x0 + wd * 0.28; d.line(X, y0, X, y0 + k, { w: 0.3 }); d.line(X - 1, y0, X + 1, y0, { w: 0.3 }); d.line(X - 1, y0 + k, X + 1, y0 + k, { w: 0.3 }); d.text('x', X + 2.6, y0 + k / 2, { size: 10 });
    } };
    const U = S.u + '^2';
    return { q: `A rectangular ${S.g} is ${a} ${S.u} long and ${b} ${S.u} wide. ${S.put}\nThe area of the ${S.p} is ${B} ${U}. The diagram is not to scale.`, diagram: dia, parts: [
      { solo: true, t: ['6.08.02'], q: `Write the length and the width of the ${S.rest}, in terms of x.`, marks: 1, space: 20, lines: ['Length', 'Width'], a: `Length ${a} ${M} 2x, width ${b} ${M} 2x`, note: 'Both are needed.' },
      { solo: true, t: ['8.07.03'], s: ['S.03.03', 'S.01.01'], needs: [0], q: `Show that  x^2 ${M} ${h}x + ${B / 4} = 0`, marks: 2, space: 34, line: false, a: `x^2 ${M} ${h}x + ${B / 4} = 0, shown`, w: [['M1', `(${a} ${M} 2x)(${b} ${M} 2x) = ${a * b} ${M} ${B} = ${In}`], ['A1', `${a * b} ${M} ${2 * (a + b)}x + 4x^2 = ${In}, so 4x^2 ${M} ${2 * (a + b)}x + ${B} = 0. Divide by 4: x^2 ${M} ${h}x + ${B / 4} = 0`]], note: `Also accept the ${S.p} cut into rectangles: 2 × ${a}x + 2 × x(${b} ${M} 2x) = ${B}. The equation is given, so the expansion must be seen.` },
      { solo: true, t: ['8.07.02'], s: ['S.03.01', 'S.03.03'], needs: [0, 1], q: `Solve the equation to find the width of the ${S.p}. Explain why the other solution is impossible.`, marks: 3, space: 38, unit: S.u, a: `${p} ${S.u}`, w: [['M1', `(x ${M} ${p})(x ${M} ${q}) = 0`], ['A1', `x = ${p} or x = ${q}`], ['B1', `x = ${q} would make the width of the ${S.rest} ${b} ${M} ${2 * q} = ${F.n(b - 2 * q)}, which is negative. So the width is ${p} ${S.u}`]], note: `“${q} is too big” needs a reason, such as 2 × ${q} = ${2 * q} is more than ${b}.` },
      { solo: true, t: ['8.07.03'], s: ['S.16.06', 'S.03.03'], needs: [2], q: `A **square** ${S.g} also has a ${S.p} round the inside of all four edges. This ${S.p} has the same width and the same area as the first one. Find the side length of the square ${S.g}.`, marks: 2, space: 34, unit: S.u, a: `${h} ${S.u}`, w: [['M1', `Side s: s^2 ${M} (s ${M} ${2 * p})^2 = ${B}`], ['A1', `${4 * p}s ${M} ${4 * p * p} = ${B}, so s = ${h}`]], note: `Another way: the area of the ${S.p} is x × perimeter ${M} 4x^2, so the two perimeters are equal and s = ${2 * (a + b)} ÷ 4 = ${h}. Follow through from part (c).` },
    ] };
  });

  RS.paperQ('B03', 'ticket-prices', (r) => {
    const v = until(() => { const P = r.int(3, 9), s = 2 * r.int(3, 6), m = r.pick([5, 10, 20]), p = r.int(1, s / 2 - 1), q = s - p, Q = P + s; return m * Q <= 300 && m * Q >= 80 && P + q <= 20 && { P, s, m, p, q, Q }; }), { P, s, m, p, q, Q } = v, N = m * Q, R = m * (P + p) * (P + q), c = R / m - P * Q, half = s / 2, top = P + half, best = m * top * top;
    const income = (x) => (P + x) * (N - m * x); must(income(p) === R && income(q) === R && c === p * q && s === p + q, 'tickets');
    for (let x = 0; x <= Q; x += 0.25) must(income(x) <= best + 1e-9 && near(income(half + (x - half)), best - m * (x - half) ** 2) && (near(income(x), R) === (near(x, p) || near(x, q))), 'best income');
    const [show, club] = r.pick([['a play', 'drama club'], ['a concert', 'music club'], ['a quiz night', 'sports club'], ['a film night', 'film club'], ['a magic show', 'youth club']]);
    return { q: `A ${club} sells tickets for ${show}. When a ticket costs £${P}, the club sells ${N} tickets.\nFor every £1 that the price goes up, the club sells ${m} fewer tickets. The price goes up by £x.`, parts: [
      { solo: true, t: ['6.08.02'], q: 'Write, in terms of x, the new price of a ticket in pounds and the number of tickets sold.', marks: 1, space: 20, lines: ['Price in £', 'Tickets sold'], a: `Price ${P} + x, tickets ${N} ${M} ${m}x`, note: 'Both are needed.' },
      { solo: true, t: ['8.07.03'], s: ['S.03.03', 'S.01.01'], needs: [0], pre: `The club wants the total income from tickets to be £${R}.`, q: `Show that  x^2 ${M} ${s}x + ${c} = 0`, marks: 2, space: 34, line: false, a: `x^2 ${M} ${s}x + ${c} = 0, shown`, w: [['M1', `(${P} + x)(${N} ${M} ${m}x) = ${R}`], ['', `Divide by ${m}: (${P} + x)(${Q} ${M} x) = ${R / m}`], ['A1', `${P * Q} + ${s}x ${M} x^2 = ${R / m}, so x^2 ${M} ${s}x + ${c} = 0`]], note: 'The equation is given, so the expansion must be seen. Dividing after expanding is just as good.' },
      { solo: true, t: ['8.07.02'], s: ['S.03.01', 'S.03.03'], needs: [0, 1], q: `Solve the equation. The club wants as many people as possible to come. What price should it choose, and how many tickets will it sell?`, marks: 3, space: 38, lines: ['Price', 'Tickets sold'], a: `£${P + p}, and ${N - m * p} tickets`, w: [['M1', `(x ${M} ${p})(x ${M} ${q}) = 0`], ['A1', `x = ${p} or x = ${q}`], ['B1', `x = ${p} gives £${P + p} and ${N - m * p} tickets. This is more people than x = ${q}, which gives £${P + q} and ${N - m * q} tickets`]] },
      { solo: true, t: ['8.07.03'], s: ['S.16.06', 'S.01.03'], needs: [0], pre: `The club now wants the greatest possible income. Let x = ${half} + t, where t can be positive, negative or zero.`, q: 'Write the income in terms of t. Use this to find the greatest possible income, and explain how you know that it is the greatest.', marks: 2, space: 38, a: `£${best}`, w: [['M1', `Income = (${top} + t)(${m * top} ${M} ${m}t) = ${m}(${top} + t)(${top} ${M} t) = ${m}(${top * top} ${M} t^2)`], ['A1', `t^2 is never negative, so the income is greatest when t = 0: ${m} × ${top * top} = £${best}`]], note: `Testing prices near £${top} without a reason that covers every value of t earns no marks. Working with ${best} ${M} ${m}t^2 is the same method.` },
    ] };
  });
})();
