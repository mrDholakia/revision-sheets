/* Quick test and Spot the mistake · Year 7 · Unit 7.03 Algebra Review and Indices */
(function () {
  const { maybe, fmt: F } = RS;
  /** play, but a quick question that could not find two different mistakes is made again */
  const play = (code, g) => { for (const k of Object.keys(g.quick)) { const f = g.quick[k]; g.quick[k] = (r) => { const q = f(r); return q && q.x ? q : null; }; } RS.play(code, g); };
  const n = F.n, b = F.b, ex = F.expr, T = F.term, gcd = F.gcd, whole = Number.isInteger;
  const FILL = [226, 235, 250];
  const two = (r, a, list) => { const o = [], seen = [a]; for (const c of r.shuffle(list)) if (!seen.includes(c[1]) && o.length < 2) { o.push(c); seen.push(c[1]); } return o.length === 2 ? o : null; };
  /** one wrong answer from the near list and the other from either list, so two far-off answers never come together */
  const mix = (r, a, near, far) => { const o = [], seen = [a], add = (list) => { for (const c of r.shuffle(list)) if (!seen.includes(c[1])) { o.push(c); seen.push(c[1]); return; } }; add(near); add(r.chance(0.5) ? far : near); if (o.length < 2) add([...near, ...far]); return o.length === 2 ? o : null; };
  const upTo = (m, list) => list.filter((c) => Math.abs(c[1]) <= m);
  /** a fraction in its lowest terms, or a whole number */
  const fr = (u, d) => { const g = gcd(Math.abs(u), d); return d === g ? n(u / g) : `${u < 0 ? '−' : ''}{${Math.abs(u) / g}|${d / g}}`; };
  /** a power, with index 1 left out; c^p with its number in front */
  const pw = (l, e) => (e === 1 ? l : `${l}^{${e}}`);
  const X = (v) => `x = ${n(v)}`;
  const xs = (list) => list.filter((c) => whole(c[1])).map(([t, v, f]) => [t, X(v), f]);
  const times = (k) => (k === 2 ? 'twice' : `${k} times`);

  const rect = (w, h, top, side, o = {}) => ({ w: w + 14 + side.length * 1.6, h: h + 11, alt: `Rectangle. One side is ${top} and the other is ${side}${o.alt || ''}`, draw: (d) => {
    d.poly([[4, 8], [4 + w, 8], [4 + w, 8 + h], [4, 8 + h]], { fill: FILL }); d.text(top, 4 + w / 2, 4.6, { size: 9 }); d.text(side, 4 + w + 2, 8 + h / 2, { size: 9, align: 'left' });
  } });
  const triangle = (left, right, base) => ({ w: 74, h: 40, alt: `Triangle with sides ${left}, ${right} and ${base}`, draw: (d) => {
    d.poly([[34, 4], [58, 31], [14, 31]], { fill: FILL }); d.text(left, 21.5, 16, { size: 9, align: 'right' }); d.text(right, 48.5, 16, { size: 9, align: 'left' }); d.text(base, 36, 35, { size: 9 });
  } });

  /* ---------- 7.03.01 Directed numbers ---------- */
  play('7.03.01', {
    quick: {
      'add-to-a-negative': (r) => {
        const p = r.int(2, 14), c = r.int(2, 14); if (p === c) return null; const a = n(c - p);
        return { q: `Work out −${p} + ${c}`, a, x: two(r, a, [['moved-the-wrong-way', n(-p - c), `This moves ${c} to the left. Adding a positive number moves right.`], ['wrong-sign', n(p - c), `Start at −${p} and move ${c} to the right. You ${c > p ? 'go past 0, so the answer is positive' : 'do not reach 0, so the answer is negative'}.`], ['lost-the-negative', n(p + c), `This is ${p} + ${c}. The first number is −${p}.`]]), why: `Start at −${p} and move ${c} to the right. You land on ${a}.` };
      },
      'subtract-from-a-negative': (r) => {
        const p = r.int(2, 12), c = r.int(2, 12); if (p === c) return null; const a = n(-p - c);
        return { q: `Work out −${p} − ${c}`, a, x: two(r, a, [['moved-the-wrong-way', n(c - p), `This is −${p} + ${c}. Subtracting ${c} moves left, further below zero.`], ['two-minuses-make-a-plus', n(p + c), `The minus signs are not next to each other, so they do not make a plus.`], ['wrong-order', n(p - c), `This is ${p} − ${c}. The first number is −${p}.`]]), why: `Start at −${p} and move ${c} to the left. You land on ${a}.` };
      },
      'subtract-a-negative': (r) => {
        const p = r.nz(-12, 12), c = r.int(2, 12), a = n(p + c); if (p === c || p === -c) return null;
        return { q: `Work out ${n(p)} − (−${c})`, a, x: two(r, a, [['subtracted-instead', n(p - c), `Subtracting a negative is the same as adding: ${n(p)} + ${c}.`], ['wrong-sign', n(-p - c), `This has the wrong sign. ${n(p)} − (−${c}) is the same as ${n(p)} + ${c}.`], ...(p < 0 ? [['lost-the-first-sign', n(-p + c), `This uses ${n(-p)} in place of ${n(p)}.`]] : [])]), why: `Subtracting a negative is the same as adding. ${n(p)} + ${c} = ${a}.` };
      },
      'multiply': (r) => {
        const [s, t] = r.pick([[-1, -1], [-1, 1], [1, -1]]), p = s * r.int(2, 12), c = t * r.int(2, 9), a = n(p * c), same = s === t; if (p * c === p + c) return null;
        return { q: `Work out ${n(p)} × ${b(c)}`, a, x: mix(r, a, [['wrong-sign', n(-p * c), `The signs are ${same ? 'the same, so the answer is positive' : 'different, so the answer is negative'}.`]], [['added-instead', n(p + c), `This is ${n(p)} + ${b(c)}. The question is a multiplication.`], ['added-and-wrong-sign', n(-p - c), `${Math.abs(p)} × ${Math.abs(c)} = ${Math.abs(p * c)}. This adds or subtracts instead.`]]), why: `${Math.abs(p)} × ${Math.abs(c)} = ${Math.abs(p * c)}. The signs are ${same ? 'the same, so the answer is positive' : 'different, so the answer is negative'}.` };
      },
      'divide': (r) => {
        const [s, t] = r.pick([[-1, -1], [-1, 1], [1, -1]]), c = t * r.int(2, 9), q = r.int(2, 12), p = s * q * Math.abs(c), v = p / c, a = n(v), same = s === t; if (p - c === v || p - c === -v) return null;
        return { q: `Work out ${n(p)} ÷ ${b(c)}`, a, x: [['wrong-sign', n(-v), `The signs are ${same ? 'the same, so the answer is positive' : 'different, so the answer is negative'}.`], ['subtracted-instead', n(p - c), `This is ${n(p)} − ${b(c)}. The question is a division.`]], why: `${Math.abs(p)} ÷ ${Math.abs(c)} = ${q}. The signs are ${same ? 'the same, so the answer is positive' : 'different, so the answer is negative'}.` };
      },
      'three-numbers': (r) => {
        const k = r.int(2, 3), g = r.shuffle(k === 3 ? [-1, -1, -1] : [-1, -1, 1]), v = g.map((s) => s * r.int(2, 5)), P = v[0] * v[1] * v[2], a = n(P), S2 = v[0] + v[1] + v[2], half = v[0] * v[1] + v[2];
        return { q: `Work out ${n(v[0])} × ${b(v[1])} × ${b(v[2])}`, a, x: mix(r, a, [['wrong-sign', n(-P), `There are ${k} negative numbers. ${k === 2 ? 'Two negatives multiply to a positive' : 'Two of them make a positive, and the third makes it negative again'}.`]], [['added-instead', n(S2), 'This adds the three numbers. The question is a multiplication.'], ['added-the-last-number', n(half), `This adds ${n(v[2])} at the end. You need to multiply by it.`]]), why: `${n(v[0])} × ${b(v[1])} = ${n(v[0] * v[1])}. Then ${n(v[0] * v[1])} × ${b(v[2])} = ${a}.` };
      },
      'missing-number': (r) => {
        const p = r.int(2, 9) * r.sign(), v = r.int(2, 9) * r.sign(), P = p * v, a = n(v); if (p > 0 && v > 0) return null;
        return { q: `Find the missing number.\n☐ × ${b(p)} = ${n(P)}`, a, x: mix(r, a, [['wrong-sign', n(-v), `Check it: ${n(-v)} × ${b(p)} = ${n(-P)}, not ${n(P)}.`]], [['subtracted', n(P - p), `This is ${n(P)} − ${b(p)}. The inverse of × is ÷.`], ['added', n(P + p), `This is ${n(P)} + ${b(p)}. The inverse of × is ÷.`]]), why: `${n(P)} ÷ ${b(p)} = ${a}. Check: ${a} × ${b(p)} = ${n(P)}.` };
      },
    },
    spot: {
      'two-minuses-make-a-plus': (r) => {
        const p = r.int(2, 14), c = r.int(2, 14);
        return { q: `Work out −${p} − ${c}`, lines: [maybe(r, `The first number is −${p}`), maybe(r, 'There are two minus signs'), [`−${p} − ${c} = ${p} + ${c}`], `The answer is ${p + c}`], got: `is ${p + c}`, a: `is ${n(-p - c)}`, why: 'Two minus signs make a plus only when they are next to each other, as in 4 − (−3).', fix: [`Start at −${p} and move ${c} to the left`, `The answer is ${n(-p - c)}`] };
      },
      'lost-the-double-negative': (r) => {
        const p = r.nz(-9, 12), c = r.int(2, 12), d = r.int(1, 9);
        return { q: `Work out ${n(p)} − (−${c}) + ${d}`, lines: [[`${n(p)} − (−${c}) = ${n(p - c)}`], maybe(r, `Next, add ${d}`), `${n(p - c)} + ${d} = ${n(p - c + d)}`], got: n(p - c + d), a: n(p + c + d), why: `Subtracting a negative is the same as adding.`, fix: [`${n(p)} − (−${c}) = ${n(p)} + ${c} = ${n(p + c)}`, `${n(p + c)} + ${d} = ${n(p + c + d)}`] };
      },
      'three-negatives': (r) => {
        const [p, c, e] = [r.int(2, 6), r.int(2, 6), r.int(2, 5)];
        return { q: `Work out −${p} × (−${c}) × (−${e})`, lines: [`−${p} × (−${c}) = ${p * c}`, maybe(r, `Now multiply ${p * c} by −${e}`), [`${p * c} × (−${e}) = ${p * c * e}`], maybe(r, `The answer is ${p * c * e}`)], got: `${p * c * e}`, a: `−${p * c * e}`, why: 'A positive number times a negative number is negative.', fix: [`${p * c} × (−${e}) = −${p * c * e}`, `The answer is −${p * c * e}`] };
      },
      'square-of-a-negative': (r) => {
        const p = r.int(2, 9), c = r.int(1, 15);
        return { q: `Work out (−${p})^2 + ${c}`, lines: [maybe(r, 'Do the power first'), [`(−${p})^2 = −${p * p}`], maybe(r, `Then add ${c}`), `−${p * p} + ${c} = ${n(c - p * p)}`], got: `= ${n(c - p * p)}`, a: `= ${p * p + c}`, why: `(−${p})^2 means −${p} × (−${p}), which is positive.`, fix: [`(−${p})^2 = ${p * p}`, `${p * p} + ${c} = ${p * p + c}`] };
      },
      'missing-number-sign': (r) => {
        const p = r.int(2, 9), v = r.int(2, 9), P = p * v;
        return { q: `Find the missing number: ☐ × (−${p}) = ${P}`, lines: [`The missing number is ${P} ÷ (−${p})`, maybe(r, `${P} ÷ ${p} = ${v}`), [`${P} ÷ (−${p}) = ${v}`], maybe(r, `The missing number is ${v}`)], got: `${v}`, a: `−${v}`, why: `The signs are different, so the answer is negative. Check: ${v} × (−${p}) = −${P}.`, fix: [`${P} ÷ (−${p}) = −${v}`, `The missing number is −${v}`] };
      },
    },
  });

  /* ---------- 7.03.02 Multiplying and dividing terms ---------- */
  const pair = (r) => r.pick([['a', 'b'], ['m', 'n'], ['p', 'q'], ['x', 'y'], ['c', 'd']]);
  play('7.03.02', {
    quick: {
      'same-letter': (r) => {
        const l = r.pick(['x', 'y', 'a', 'p', 't']), c = r.int(2, 9), d = r.int(2, 9), a = `${c * d}${l}^2`; if (c + d === c * d) return null;
        return { q: `Simplify ${c}${l} × ${d}${l}`, a, x: two(r, a, [['lost-the-power', `${c * d}${l}`, `${l} × ${l} = ${l}^2, not ${l}.`], ['added-the-numbers', `${c + d}${l}^2`, `This adds ${c} and ${d}. Multiply them.`], ['added-the-letters', `${2 * c * d}${l}`, `This uses ${l} × ${l} = 2${l}. But 2${l} means ${l} + ${l}.`]]), why: `${c} × ${d} = ${c * d} and ${l} × ${l} = ${l}^2.` };
      },
      'two-letters': (r) => {
        const [p, q] = pair(r), c = r.int(2, 8), d = r.int(2, 8), f = r.chance(0.5), A = f ? `${p}^2${q}` : `${p}${q}^2`, a = `${c * d}${A}`; if (c + d === c * d) return null;
        return { q: `Simplify ${c}${f ? p : q} × ${d}${p}${q}`, a, x: two(r, a, [['lost-the-power', `${c * d}${p}${q}`, `The letter ${f ? p : q} appears twice, and ${f ? p : q} × ${f ? p : q} = ${f ? p : q}^2.`], ['added-the-numbers', `${c + d}${A}`, `This adds ${c} and ${d}. Multiply them.`], ['squared-both-letters', `${c * d}${p}^2${q}^2`, `There is only one ${f ? q : p}, so it is not squared.`]]), why: `${c} × ${d} = ${c * d}. The letter ${f ? p : q} appears twice and ${f ? q : p} appears once.` };
      },
      'divide-terms': (r) => {
        const [p, q] = pair(r), d = r.int(2, 9), k = r.int(2, 9), f = r.chance(0.5), gone = f ? p : q, left = f ? q : p, a = `${k}${left}`, N = d * k; if (N - d === k) return null;
        if (r.chance(0.35)) return { q: `Simplify ${N}${p}${q} ÷ ${gone}`, a: `${N}${left}`, x: two(r, `${N}${left}`, [['did-not-cancel', `${N}${p}${q}`, `${p}${q} ÷ ${gone} = ${left}. The ${gone} cancels.`], ['subtracted-the-numbers', `${N - 1}${left}`, `${gone} means 1${gone}. This is ${N} − 1, but ${N} ÷ 1 = ${N}.`], ['kept-the-wrong-letter', `${N}${gone}`, `The ${gone} cancels, so the ${left} is left.`]]), why: `{${N}${p}${q}|${gone}}: the ${gone} cancels, and the ${N} stays.` };
        return { q: `Simplify ${N}${p}${q} ÷ ${d}${gone}`, a, x: two(r, a, [['did-not-cancel', `${k}${p}${q}`, `${p}${q} ÷ ${gone} = ${left}. The ${gone} cancels.`], ['subtracted-the-numbers', `${N - d}${left}`, `This is ${N} − ${d}. Divide the numbers.`], ['kept-the-wrong-letter', `${k}${gone}`, `The ${gone} cancels, so the ${left} is left.`]]), why: `{${N}${p}${q}|${d}${gone}}: ${N} ÷ ${d} = ${k}, and ${gone} cancels.` };
      },
      'divide-a-square': (r) => {
        const [p, q] = pair(r), d = r.int(2, 8), k = r.int(2, 8), a = `${k}${p}${q}`, N = d * k; if (N - d === k) return null;
        if (r.chance(0.35)) return { q: `Simplify ${N}${p}^2${q} ÷ ${p}`, a: `${N}${p}${q}`, x: two(r, `${N}${p}${q}`, [['cancelled-too-much', `${N}${q}`, `${p}^2 ÷ ${p} = ${p}, so one ${p} is left.`], ['did-not-cancel', `${N}${p}^2${q}`, `Divide ${p}^2 by ${p}. It leaves ${p}.`], ['subtracted-the-numbers', `${N - 1}${p}${q}`, `${p} means 1${p}. This is ${N} − 1, but ${N} ÷ 1 = ${N}.`]]), why: `${p}^2 ÷ ${p} = ${p}. The ${N} and the ${q} stay.` };
        return { q: `Simplify ${N}${p}^2${q} ÷ ${d}${p}`, a, x: two(r, a, [['cancelled-too-much', `${k}${q}`, `${p}^2 ÷ ${p} = ${p}, so one ${p} is left.`], ['did-not-cancel', `${k}${p}^2${q}`, `Divide ${p}^2 by ${p} as well. It leaves ${p}.`], ['subtracted-the-numbers', `${N - d}${p}${q}`, `This is ${N} − ${d}. Divide the numbers.`]]), why: `${N} ÷ ${d} = ${k}, ${p}^2 ÷ ${p} = ${p}, and ${q} stays.` };
      },
      'area-of-a-rectangle': (r) => {
        const c = r.int(3, 9), d = r.int(2, c - 1), a = `${c * d}x^2`, W = Math.min(56, (22 * c) / d);
        return { q: 'Find an expression for the area of this rectangle.', diagram: rect(W, (W * d) / c, `${c}x`, `${d}x`), a, x: two(r, a, [['found-the-perimeter', `${2 * (c + d)}x`, 'This is the perimeter. For the area, multiply the two sides.'], ['lost-the-power', `${c * d}x`, 'x × x = x^2, not x.'], ['added-the-numbers', `${c + d}x^2`, `This adds ${c} and ${d}. Multiply them.`]]), why: `Area = ${c}x × ${d}x = ${c * d}x^2.` };
      },
      'missing-term': (r) => {
        const [p, q] = pair(r), c = r.int(2, 9), k = r.int(2, 9), f = r.chance(0.5), g = f ? p : q, h = f ? q : p, a = `${k}${h}`, A = `${c * k}${p}${q}`; if (c * k - c === k) return null;
        if (r.chance(0.45)) return { q: `Find the missing term.\n☐ ÷ ${c}${g} = ${k}${h}`, a: A, x: two(r, A, [['added-the-numbers', `${c + k}${p}${q}`, `This adds ${c} and ${k}. Multiply them.`], ['lost-a-letter', `${c * k}${h}`, `Multiply the letters as well. The answer needs ${p} and ${q}.`], ['did-not-multiply-the-numbers', `${k}${p}${q}`, `Multiply the numbers as well: ${c} × ${k} = ${c * k}.`]]), why: `The inverse of ÷ is ×. ${c}${g} × ${k}${h} = ${A}.` };
        return { q: `Find the missing term.\n${c}${g} × ☐ = ${A}`, a, x: two(r, a, [['kept-both-letters', `${k}${p}${q}`, `The first term already has ${g}. Only ${h} is missing.`], ['subtracted-the-numbers', `${c * k - c}${h}`, `${c} × ${c * k - c} is not ${c * k}. Divide ${c * k} by ${c}.`], ['wrong-letter', `${k}${g}`, `${g} × ${g} = ${g}^2. You need ${p}${q}, so ${h} is missing.`], ['copied-the-number', `${c}${h}`, `${c} × ${c} = ${c * c}, not ${c * k}. Divide ${c * k} by ${c}.`]]), why: `${A} ÷ ${c}${g} = ${a}.` };
      },
    },
    spot: {
      'x-times-x-is-two-x': (r) => {
        const l = r.pick(['x', 'y', 'a', 'p']), c = r.int(2, 6), d = r.int(2, 6);
        return { q: `Simplify ${c}${l} × ${d}${l}`, lines: [maybe(r, `${c} × ${d} = ${c * d}`), [`${l} × ${l} = 2${l}`], `${c * d} × 2${l} = ${2 * c * d}${l}`], got: `${2 * c * d}${l}`, a: `${c * d}${l}^2`, why: `2${l} means ${l} + ${l}. ${l} × ${l} is ${l}^2.`, fix: [`${l} × ${l} = ${l}^2`, `The answer is ${c * d}${l}^2`] };
      },
      'added-the-numbers': (r) => {
        const [p, q] = pair(r), c = r.int(2, 9), d = r.int(3, 9), L = [`${p} × ${q} = ${p}${q}`, [`The number in front is ${c} + ${d} = ${c + d}`]];
        return { q: `Simplify ${c}${p} × ${d}${q}`, lines: [...(r.chance(0.5) ? L : [L[1], L[0]]), `The answer is ${c + d}${p}${q}`], got: `${c + d}${p}${q}`, a: `${c * d}${p}${q}`, why: 'Multiply the numbers in front. Do not add them.', fix: [`The number in front is ${c} × ${d} = ${c * d}`, `The answer is ${c * d}${p}${q}`] };
      },
      'subtracted-the-numbers': (r) => {
        const [p, q] = pair(r), d = r.int(2, 8), k = r.int(3, 9), L = [`${p}${q} ÷ ${p} = ${q}`, [`The number in front is ${d * k} − ${d} = ${d * k - d}`]];
        return { q: `Simplify ${d * k}${p}${q} ÷ ${d}${p}`, lines: [...(r.chance(0.5) ? L : [L[1], L[0]]), `The answer is ${d * k - d}${q}`], got: `${d * k - d}${q}`, a: `${k}${q}`, why: 'Divide the numbers in front. Do not subtract them.', fix: [`The number in front is ${d * k} ÷ ${d} = ${k}`, `The answer is ${k}${q}`] };
      },
      'cancelled-too-much': (r) => {
        const [p, q] = pair(r), d = r.int(2, 8), k = r.int(2, 9);
        return { q: `Simplify ${d * k}${p}^2${q} ÷ ${d}${p}`, lines: [maybe(r, `${d * k} ÷ ${d} = ${k}`), [`${p}^2 ÷ ${p} = 1`], maybe(r, `There is still one ${q}`), `The answer is ${k}${q}`], got: `is ${k}${q}`, a: `is ${k}${p}${q}`, why: `${p}^2 is ${p} × ${p}. Dividing by ${p} leaves one ${p}.`, fix: [`${p}^2 ÷ ${p} = ${p}`, `The answer is ${k}${p}${q}`] };
      },
      'lost-a-letter': (r) => {
        const [p, q] = pair(r), [c, d, e] = [r.int(2, 5), r.int(2, 5), r.int(2, 5)], N = c * d * e;
        return { q: `Simplify ${c}${p} × ${d}${q} × ${e}${p}`, lines: [maybe(r, `${c} × ${d} × ${e} = ${N}`), [`${p} × ${q} × ${p} = ${p}${q}`], `The answer is ${N}${p}${q}`], got: `${N}${p}${q}`, a: `${N}${p}^2${q}`, why: `The letter ${p} appears twice, and ${p} × ${p} = ${p}^2.`, fix: [`${p} × ${q} × ${p} = ${p}^2${q}`, `The answer is ${N}${p}^2${q}`] };
      },
    },
  });

  /* ---------- 7.03.03 Substituting ---------- */
  play('7.03.03', {
    quick: {
      'number-times-letter': (r) => {
        const p = r.int(2, 9), k = r.int(2, 7), c = r.int(1, 15), v = -k * p + c, a = n(v);
        return { q: `a = −${p}\nWork out ${k}a + ${c}`, a, x: two(r, a, [['lost-the-negative', n(k * p + c), `${k} × (−${p}) = −${k * p}, not ${k * p}.`], ['added-instead', n(k - p + c), `${k}a means ${k} × a. This adds ${k} and −${p}.`], ['wrong-order', n(k * (c - p)), `This adds ${c} before multiplying. Multiply first.`], ['moved-the-wrong-way', n(-k * p - c), `Start at −${k * p} and move ${c} to the right. This moves left.`]]), why: `${k} × (−${p}) + ${c} = −${k * p} + ${c} = ${a}.` };
      },
      'number-times-a-square': (r) => {
        const p = r.int(2, 6), k = r.int(2, 5), s = r.sign(), v = k * p * p, a = n(v), x = s * p; if (k === p && s > 0) return null;
        return { q: `x = ${n(x)}\nWork out ${k}x^2`, a, x: two(r, a, [['squared-the-number-too', n(k * k * p * p), `This is (${k} × ${b(x)})^2. Only x is squared.`], ['doubled-instead', n(k * x * 2), `x^2 means x × x, not x × 2.`], ...(s < 0 ? [['negative-square', n(-v), `(−${p})^2 = −${p} × (−${p}) = ${p * p}, which is positive.`]] : [['did-not-square', n(k * x), `This is ${k}x. Square x first.`]])]), why: `${b(x)}^2 = ${p * p}. Then ${k} × ${p * p} = ${v}.` };
      },
      'take-away-a-negative': (r) => {
        const p = r.int(2, 9), m = r.int(2, 6), c = r.int(2, 20), v = c + m * p, a = n(v);
        return { q: `b = −${p}\nWork out ${c} − ${m}b`, a, x: two(r, a, [['lost-the-double-negative', n(c - m * p), `${c} − (−${m * p}) is the same as ${c} + ${m * p}.`], ['subtracted-first', n((c - m) * -p), `This does ${c} − ${m} first. Multiply before you subtract.`], ['added-instead', n(c - (m - p)), `${m}b means ${m} × b. This adds ${m} and −${p}.`]]), why: `${m} × (−${p}) = −${m * p}. Then ${c} − (−${m * p}) = ${c} + ${m * p} = ${a}.` };
      },
      'take-away-a-square': (r) => {
        const p = r.int(2, 7), k = r.int(3, 40), v = k - p * p, a = n(v);
        return { q: `x = −${p}\nWork out ${k} − x^2`, a, x: two(r, a, [['negative-square', n(k + p * p), `(−${p})^2 is ${p * p}, not −${p * p}. So this is ${k} − ${p * p}.`], ['doubled-instead', n(k + 2 * p), `x^2 means x × x, not x × 2.`], ...(k + p <= 12 ? [['subtracted-first', n((k + p) * (k + p)), `This does the subtraction first, then squares. Square x first.`]] : [])]), why: `(−${p})^2 = ${p * p}. Then ${k} − ${p * p} = ${a}.` };
      },
      'two-letters': (r) => {
        const p = r.int(2, 6), q = r.int(2, 6), v = -p * q - q * q, a = n(v); if (p === q) return null;
        return { q: `a = ${p} and b = −${q}\nWork out ab − b^2`, a, x: two(r, a, [['negative-square', n(-p * q + q * q), `(−${q})^2 = ${q * q}, so you subtract ${q * q}.`], ['lost-the-negative', n(p * q - q * q), `${p} × (−${q}) = −${p * q}, not ${p * q}.`], ['doubled-instead', n(-p * q + 2 * q), `b^2 means b × b, not b × 2.`]]), why: `ab = −${p * q} and b^2 = ${q * q}. Then −${p * q} − ${q * q} = ${a}.` };
      },
      'square-a-bracket': (r) => {
        const p = r.int(2, 6), q = r.int(2, 6), s = p + q, a = String(s * s); if (p === q || q - p === 1) return null;
        return { q: `x = −${p} and y = ${q}\nWork out (x − y)^2`, a, x: two(r, a, [['squared-each-letter', n(p * p - q * q), 'This is x^2 − y^2. Work out the bracket first, then square.'], ['lost-the-negative', n((p - q) * (p - q)), `x is −${p}, so the bracket is −${p} − ${q} = −${s}.`], ['negative-square', n(-s * s), `(−${s})^2 is positive, because the signs are the same.`]]), why: `−${p} − ${q} = −${s}. Then (−${s})^2 = ${s * s}.` };
      },
    },
    spot: {
      'squared-the-number-too': (r) => {
        const k = r.int(2, 5), p = r.int(2, 6);
        return { q: `x = ${p}. Work out ${k}x^2`, lines: [maybe(r, `${k}x^2 means ${k} × x^2`), [`${k} × ${p}^2 = ${k * p}^2`], `${k * p}^2 = ${k * p * k * p}`], got: `= ${k * p * k * p}`, a: `= ${k * p * p}`, why: `Only x is squared. Do the power before you multiply by ${k}.`, fix: [`${p}^2 = ${p * p}`, `${k} × ${p * p} = ${k * p * p}`] };
      },
      'negative-square': (r) => {
        const p = r.int(2, 7), c = r.int(1, 12), k = r.int(2, 4);
        return { q: `x = −${p}. Work out ${k}x^2 + ${c}`, lines: [maybe(r, `x^2 = −${p} × (−${p})`), [`x^2 = −${p * p}`], `${k}x^2 = −${k * p * p}`, `−${k * p * p} + ${c} = ${n(c - k * p * p)}`], got: `= ${n(c - k * p * p)}`, a: `= ${k * p * p + c}`, why: 'A negative number times a negative number is positive.', fix: [`x^2 = ${p * p}`, `${k}x^2 = ${k * p * p}`, `${k * p * p} + ${c} = ${k * p * p + c}`] };
      },
      'lost-the-double-negative': (r) => {
        const c = r.int(2, 20), m = r.int(2, 6), p = r.int(2, 8), g = c - m * p;
        return { q: `b = −${p}. Work out ${c} − ${m}b`, lines: [`${m}b = ${m} × (−${p})`, maybe(r, `${m}b = −${m * p}`), [`${c} − (−${m * p}) = ${c} − ${m * p}`], `The answer is ${n(g)}`], got: `is ${n(g)}`, a: `is ${c + m * p}`, why: 'Subtracting a negative is the same as adding.', fix: [`${c} − (−${m * p}) = ${c} + ${m * p}`, `The answer is ${c + m * p}`] };
      },
      'subtracted-first': (r) => {
        const m = r.int(2, 5), c = r.int(m + 2, 20), p = r.int(2, 9);
        return { q: `a = ${p}. Work out ${c} − ${m}a`, lines: [maybe(r, `${m}a means ${m} × a`), maybe(r, `This is ${c} − ${m} × ${p}`), [`${c} − ${m} × ${p} = ${c - m} × ${p}`], `${c - m} × ${p} = ${(c - m) * p}`], got: `= ${(c - m) * p}`, a: `= ${n(c - m * p)}`, why: 'Multiply before you subtract.', fix: [`${m} × ${p} = ${m * p}`, `${c} − ${m * p} = ${n(c - m * p)}`] };
      },
      'wrong-sign-in-a-product': (r) => {
        const p = r.int(2, 8), q = r.int(2, 8), c = r.int(1, 15), P = p * q;
        return { q: `a = ${p} and b = −${q}. Work out ab + ${c}`, lines: [maybe(r, 'ab means a × b'), [`${p} × (−${q}) = ${P}`], `${P} + ${c} = ${P + c}`], got: `= ${P + c}`, a: `= ${n(c - P)}`, why: 'A positive number times a negative number is negative.', fix: [`${p} × (−${q}) = −${P}`, `−${P} + ${c} = ${n(c - P)}`] };
      },
    },
  });

  /* ---------- 7.03.04 Collecting like terms ---------- */
  play('7.03.04', {
    quick: {
      'watch-the-signs': (r) => {
        const [p, q] = pair(r), a1 = r.int(2, 9), a2 = r.int(1, 9), b1 = r.int(2, 9), b2 = r.int(2, 9), A = a1 - a2, B = b1 - b2; if (!A || !B || A + B === 0) return null; const a = ex([[A, p], [B, q]]);
        return { q: `Simplify ${a1}${p} + ${b1}${q} − ${T(a2, p)} − ${b2}${q}`, a, x: two(r, a, [['wrong-sign-on-the-second-letter', ex([[A, p], [b1 + b2, q]]), `The sign before ${b2}${q} is minus, so subtract it.`], ['wrong-sign-on-the-first-letter', ex([[a1 + a2, p], [B, q]]), `The sign before ${T(a2, p)} is minus, so subtract it.`], ['joined-different-letters', T(A + B, p + q), `${p} and ${q} are not like terms, so keep them apart.`]]), why: `${a1}${p} − ${T(a2, p)} = ${T(A, p)} and ${b1}${q} − ${b2}${q} = ${T(B, q)}.` };
      },
      'x-means-one-x': (r) => {
        const l = r.pick(['x', 'y', 'a', 't']), k = r.int(3, 12), plus = r.chance(0.4), a = `${plus ? k + 1 : k - 1}${l}`;
        return { q: `Simplify ${k}${l} ${plus ? '+' : '−'} ${l}`, a, x: two(r, a, plus ? [['made-a-square', `${k}${l}^2`, `${l} × ${l} makes ${l}^2. This is adding.`], ['ignored-the-one', `${k}${l}`, `${l} on its own means 1${l}, so add 1.`], ['added-one-only', `${k}${l} + 1`, `The last term is ${l}, not 1.`]] : [['took-the-letter-away', String(k), `${l} means 1${l}. Take 1${l} away from ${k}${l}.`], ['took-one-away', `${k}${l} − 1`, `The last term is ${l}, not 1.`], ['added-instead', `${k + 1}${l}`, `The sign is minus, so subtract 1${l}.`]]), why: `${l} means 1${l}. ${k} ${plus ? '+' : '−'} 1 = ${plus ? k + 1 : k - 1}.` };
      },
      'squares-and-letters': (r) => {
        const p = r.int(2, 7), q = r.int(2, 7), s = r.int(2, 9), a = `${p + q}x^2 + ${s}x`;
        return { q: `Simplify ${p}x^2 + ${s}x + ${q}x^2`, a, x: two(r, a, [['joined-everything', `${p + q + s}x^2`, 'x^2 and x are not like terms, so keep them apart.'], ['added-the-powers', `${p + q}x^4 + ${s}x`, `${p}x^2 + ${q}x^2 is ${p + q} lots of x^2. The power does not change.`], ['grouped-the-wrong-terms', `${p + s}x^2 + ${q}x`, `The x^2 terms are ${p}x^2 and ${q}x^2.`]]), why: `${p}x^2 + ${q}x^2 = ${p + q}x^2. The ${s}x is not a like term.` };
      },
      'letters-and-numbers': (r) => {
        const a1 = r.int(2, 6), a2 = r.int(a1 + 1, 11), c = r.int(1, 9), d = r.int(c + 1, 15), A = a1 - a2, C = c - d, a = ex([[A, 'x'], [C, '']]);
        return { q: `Simplify ${a1}x + ${c} − ${a2}x − ${d}`, a, x: two(r, a, [['wrong-sign-on-x', ex([[-A, 'x'], [C, '']]), `${a1} − ${a2} = ${n(A)}, so there are ${n(A)} lots of x.`], ['wrong-sign-on-the-number', ex([[A, 'x'], [-C, '']]), `${c} − ${d} = ${n(C)}, not ${-C}.`], ['added-the-numbers', ex([[A, 'x'], [c + d, '']]), `The sign before ${d} is minus, so subtract it.`]]), why: `${a1}x − ${a2}x = ${T(A, 'x')} and ${c} − ${d} = ${n(C)}.` };
      },
      'same-letters-other-order': (r) => {
        const [p, q] = pair(r), c = r.int(4, 12), d = r.int(2, c - 2), s = r.int(2, 9), A = c - d, a = `${A}${p}${q} + ${s}${p}`;
        return { q: `Simplify ${c}${p}${q} + ${s}${p} − ${d}${q}${p}`, a, x: two(r, a, [['joined-everything', `${A + s}${p}${q}`, `${s}${p} has no ${q}, so it is not a like term.`], ['wrong-sign', `${c + d}${p}${q} + ${s}${p}`, `The sign before ${d}${q}${p} is minus, so subtract it.`], ['squared-the-letters', `${A}${p}^2${q}^2 + ${s}${p}`, 'The letters do not change when you add or subtract like terms.']]), why: `${q}${p} is the same as ${p}${q}. ${c}${p}${q} − ${d}${p}${q} = ${A}${p}${q}.` };
      },
      'choose-a-like-term': (r) => {
        const [p, q] = pair(r), c = r.int(2, 9), d = r.not(2, 9, [c]), t = r.int(0, 2), sg = () => (r.chance(0.5) ? '−' : ''), num = () => r.pick([c, d]), pow = 'different-power', lt = 'different-letters';
        const [T0, good, w1, w2, w3] = [[`${p}^2`, `${p}^2`, [pow, p], [lt, `${q}^2`], [lt, `${p}${q}`]], [`${p}${q}`, `${q}${p}`, [lt, p], [lt, `${p}^2`], [pow, `${p}^2${q}`]], [p, p, [pow, `${p}^2`], [lt, q], [lt, `${p}${q}`]]][t], s0 = sg(), a = `${s0}${s0 || t === 1 ? num() : d}${good}`;
        const x = two(r, a, [w1, w2, w3].map(([tag, w]) => [tag, `${sg()}${num()}${w}`, `${w} is not the same as ${T0}. The letters and powers must match exactly.`]));
        return { q: `Which is a like term to ${c}${T0}?`, a, x, why: `Like terms have the same letters and powers. ${t === 1 ? `${q}${p} means the same as ${p}${q}. ` : ''}The number and sign can be different.` };
      },
      'perimeter-of-a-triangle': (r) => {
        const [p, q] = r.pick([['x', 'y'], ['a', 'b'], ['p', 'q']]), c = r.int(2, 7), d = r.int(2, 7), e = r.int(2, 7), S3 = r.shuffle([`${c}${p}`, `${d}${q}`, `${e}${p}`]), a = `${c + e}${p} + ${d}${q}`;
        return { q: 'Find an expression for the perimeter of this triangle.\nNot drawn accurately.', diagram: triangle(...S3), a, x: two(r, a, [['joined-different-letters', `${c + d + e}${p}${q}`, `${p} and ${q} are not like terms, so keep them apart.`], ['made-a-square', `${c + e}${p}^2 + ${d}${q}`, `Adding does not change the power. ${c}${p} + ${e}${p} = ${c + e}${p}.`], ['missed-a-side', `${c}${p} + ${d}${q}`, `This leaves out the side ${e}${p}. Add all three.`]]), why: `Add the three sides: ${c}${p} + ${e}${p} = ${c + e}${p}, and ${d}${q} is not a like term.` };
      },
    },
    spot: {
      'lost-a-sign': (r) => {
        const a1 = r.int(2, 8), a2 = r.int(2, 8), b1 = r.int(2, 9), b2 = r.int(2, 9), B = b2 - b1; if (!B) return null; const L = [`${a1}x + ${a2}x = ${a1 + a2}x`, [`−${b1}y + ${b2}y = −${b1 + b2}y`]];
        return { q: `Simplify ${a1}x − ${b1}y + ${a2}x + ${b2}y`, lines: [maybe(r, 'x and y are not like terms'), ...(r.chance(0.5) ? L : [L[1], L[0]]), `The answer is ${a1 + a2}x − ${b1 + b2}y`], got: `${a1 + a2}x − ${b1 + b2}y`, a: ex([[a1 + a2, 'x'], [B, 'y']]), why: `Start at −${b1} and add ${b2}. You move right to ${n(B)}.`, fix: [`−${b1}y + ${b2}y = ${T(B, 'y')}`, `The answer is ${ex([[a1 + a2, 'x'], [B, 'y']])}`] };
      },
      'took-the-letter-away': (r) => {
        const k = r.int(3, 12), c = r.int(2, 9), [p, q] = pair(r);
        return { q: `Simplify ${k}${p} + ${c}${q} − ${p}`, lines: [maybe(r, `The ${p} terms are ${k}${p} and −${p}`), [`${k}${p} − ${p} = ${k}`], maybe(r, `There is only one ${q} term`), `The answer is ${k} + ${c}${q}`], got: `is ${k} + ${c}${q}`, a: `is ${k - 1}${p} + ${c}${q}`, why: `${p} on its own means 1${p}. ${k} lots of ${p} take away 1 lot leaves ${k - 1} lots.`, fix: [`${k}${p} − ${p} = ${k - 1}${p}`, `The answer is ${k - 1}${p} + ${c}${q}`] };
      },
      'joined-different-letters': (r) => {
        const [p, q] = pair(r), c = r.int(2, 7), d = r.int(2, 7), e = r.int(2, 9);
        return { q: `Simplify ${c}${p} + ${e}${q} + ${d}${p}`, lines: [maybe(r, `The ${p} terms are ${c}${p} and ${d}${p}`), `${c}${p} + ${d}${p} = ${c + d}${p}`, [`${c + d}${p} + ${e}${q} = ${c + d + e}${p}${q}`], maybe(r, `The answer is ${c + d + e}${p}${q}`)], got: `${c + d + e}${p}${q}`, a: `${c + d}${p} + ${e}${q}`, why: `${p} and ${q} are not like terms, so you cannot add them together.`, fix: [`${p} and ${q} are not like terms`, `The answer is ${c + d}${p} + ${e}${q}`] };
      },
      'added-the-powers': (r) => {
        const l = r.pick(['a', 'x', 'y', 'p']), c = r.int(2, 9), d = r.int(2, 9);
        return { q: `Simplify ${c}${l}^2 + ${d}${l}^2`, lines: [maybe(r, 'They are like terms'), maybe(r, `${c} + ${d} = ${c + d}`), [`${l}^2 and ${l}^2 add to make ${l}^4`], `The answer is ${c + d}${l}^4`], got: `${c + d}${l}^4`, a: `${c + d}${l}^2`, why: `${c} lots of ${l}^2 and ${d} lots of ${l}^2 make ${c + d} lots of ${l}^2. The power does not change.`, fix: ['The power does not change when you add', `The answer is ${c + d}${l}^2`] };
      },
      'joined-square-and-letter': (r) => {
        const c = r.int(2, 9), d = r.int(2, 9), e = r.int(2, 9), f = r.int(1, 9);
        return { q: `Simplify ${c}x^2 + ${d}x + ${e} + ${f}`, lines: [maybe(r, `${e} + ${f} = ${e + f}`), maybe(r, `The terms with x are ${c}x^2 and ${d}x`), [`${c}x^2 + ${d}x = ${c + d}x^2`], `The answer is ${c + d}x^2 + ${e + f}`], got: `${c + d}x^2 + ${e + f}`, a: `${c}x^2 + ${d}x + ${e + f}`, why: 'x^2 and x have different powers, so they are not like terms.', fix: [`${c}x^2 and ${d}x are not like terms`, `The answer is ${c}x^2 + ${d}x + ${e + f}`] };
      },
    },
  });

  /* ---------- 7.03.05 Expanding brackets ---------- */
  play('7.03.05', {
    quick: {
      'one-bracket': (r) => {
        const k = r.int(2, 9), c = r.int(2, 6), d = r.int(2, 9), s = r.sign(), E = (u, v) => ex([[u, 'x'], [v, '']]), a = E(k * c, s * k * d);
        return { q: `Expand ${k}(${E(c, s * d)})`, a, x: two(r, a, [['missed-the-second-term', E(k * c, s * d), `Multiply ${d} by ${k} as well.`], ['added-to-x', E(k + c, s * k * d), `${k} × ${c}x = ${k * c}x. This adds ${k} and ${c}.`], ['wrong-sign', E(k * c, -s * k * d), `The sign inside the bracket is ${s < 0 ? 'minus' : 'plus'}.`]]), why: `${k} × ${c}x = ${k * c}x and ${k} × ${d} = ${k * d}.` };
      },
      'negative-outside': (r) => {
        const k = r.int(2, 7), c = r.int(2, 6), d = r.int(2, 9), s = r.pick([-1, -1, 1]), E = (u, v) => ex([[u, 'x'], [v, '']]), a = E(-k * c, -s * k * d);
        return { q: `Expand −${k}(${E(c, s * d)})`, a, x: two(r, a, [['wrong-second-sign', E(-k * c, s * k * d), `−${k} × ${b(s * d)} = ${n(-s * k * d)}. Every sign in the bracket changes.`], ['lost-the-negative', E(k * c, s * k * d), `This multiplies by ${k}, not by −${k}.`], ['missed-the-second-term', E(-k * c, s * d), `Multiply the second term by −${k} as well.`]]), why: `−${k} × ${c}x = −${k * c}x and −${k} × ${b(s * d)} = ${n(-s * k * d)}.` };
      },
      'two-brackets': (r) => {
        const p = r.int(2, 6), q = r.int(1, 7), s = r.int(2, 6), t = r.int(1, 7), A = p + s, B = p * q - s * t, E = (u, v) => ex([[u, 'x'], [v, '']]), a = E(A, B); if (!B || q === t) return null;
        return { q: `Expand and simplify ${p}(x + ${q}) + ${s}(x − ${t})`, a, x: two(r, a, [['wrong-sign', E(A, p * q + s * t), `${s} × (−${t}) = −${s * t}, so subtract ${s * t}.`], ['missed-the-second-terms', E(A, q - t), `Multiply ${q} by ${p} and ${t} by ${s}.`], ['multiplied-the-x-terms', E(p * s, B), `${p}x + ${s}x = ${A}x. This multiplies ${p} and ${s}.`]]), why: `${p}x + ${p * q} + ${s}x − ${s * t} = ${a}.` };
      },
      'letter-outside': (r) => {
        const c = r.int(2, 9), d = r.int(2, 9), s = r.sign(), o = s < 0 ? '−' : '+', a = `${c}x^2 ${o} ${d}x`;
        return { q: `Expand x(${c}x ${o} ${d})`, a, x: two(r, a, [['missed-the-second-term', `${c}x^2 ${o} ${d}`, `Multiply ${d} by x as well.`], ['lost-the-power', `${c}x ${o} ${d}x`, `x × ${c}x = ${c}x^2, not ${c}x.`], ['added-to-x', `${c + 1}x ${o} ${d}x`, `This adds x and ${c}x. Multiply them to get ${c}x^2.`]]), why: `x × ${c}x = ${c}x^2 and x × ${d} = ${d}x.` };
      },
      'take-away-a-bracket': (r) => {
        const m = r.int(2, 6), k = r.int(m + 1, 20), d = r.int(1, 7), E = (u, v) => ex([[u, 'x'], [v, '']]), a = E(-m, k + m * d);
        return { q: `Expand and simplify ${k} − ${m}(x − ${d})`, a, x: two(r, a, [['wrong-sign', E(-m, k - m * d), `−${m} × (−${d}) = +${m * d}, so add ${m * d}.`], ['subtracted-first', E(k - m, -(k - m) * d), `This does ${k} − ${m} first. Expand the bracket first.`], ...(d > 1 ? [['missed-the-second-term', E(-m, k - d), `Multiply −${d} by −${m} as well.`]] : [])]), why: `${k} − ${m}x + ${m * d} = ${a}.` };
      },
      'area-of-a-rectangle': (r) => {
        const k = r.int(2, 9), c = r.int(2, 5), d = r.int(1, 9), a = `${k * c}x + ${k * d}`;
        return { q: 'Find an expression for the area of this rectangle.', diagram: rect(48, 20, `${c}x + ${d}`, String(k)), a, x: two(r, a, [['missed-the-second-term', `${k * c}x + ${d}`, `Multiply ${d} by ${k} as well.`], ['found-the-perimeter', `${2 * c}x + ${2 * (d + k)}`, 'This is the perimeter. For the area, multiply the two sides.'], ['joined-different-terms', `${k * (c + d)}x`, `${c}x and ${d} are not like terms, so you cannot add them.`]]), why: `Area = ${k}(${c}x + ${d}) = ${a}.` };
      },
    },
    spot: {
      'missed-the-second-term': (r) => {
        const k = r.int(2, 7), c = r.int(2, 5), d = r.int(2, 9), e = r.int(2, 9), A = k * c + e;
        return { q: `Expand and simplify ${k}(${c}x − ${d}) + ${e}x`, lines: [maybe(r, 'Expand the bracket first'), [`${k}(${c}x − ${d}) = ${k * c}x − ${d}`], `${k * c}x + ${e}x = ${A}x`, `The answer is ${A}x − ${d}`], got: `is ${A}x − ${d}`, a: `is ${A}x − ${k * d}`, why: `The ${k} multiplies both terms in the bracket.`, fix: [`${k}(${c}x − ${d}) = ${k * c}x − ${k * d}`, `The answer is ${A}x − ${k * d}`] };
      },
      'wrong-sign': (r) => {
        const k = r.int(2, 8), c = r.int(2, 6), d = r.int(2, 9);
        return { q: `Expand −${k}(${c}x − ${d})`, lines: [maybe(r, `Multiply both terms by −${k}`), maybe(r, `−${k} × ${c}x = −${k * c}x`), [`−${k} × (−${d}) = −${k * d}`], `The answer is −${k * c}x − ${k * d}`], got: `−${k * c}x − ${k * d}`, a: `−${k * c}x + ${k * d}`, why: 'A negative number times a negative number is positive.', fix: [`−${k} × (−${d}) = ${k * d}`, `The answer is −${k * c}x + ${k * d}`] };
      },
      'joined-different-terms': (r) => {
        const k = r.int(2, 6), c = r.int(2, 6), d = r.int(2, 9);
        return { q: `Expand ${k}(${c}x + ${d})`, lines: [`${k} × ${c}x = ${k * c}x`, maybe(r, `${k} × ${d} = ${k * d}`), [`${k * c}x + ${k * d} = ${k * c + k * d}x`], maybe(r, `The answer is ${k * c + k * d}x`)], got: `${k * c + k * d}x`, a: `${k * c}x + ${k * d}`, why: `${k * c}x and ${k * d} are not like terms, so you cannot add them.`, fix: [`${k * c}x and ${k * d} are not like terms`, `The answer is ${k * c}x + ${k * d}`] };
      },
      'subtracted-first': (r) => {
        const m = r.int(2, 5), k = r.int(m + 2, 15), d = r.int(1, 6), g = k - m, a = `−${m}x + ${k + m * d}`;
        return { q: `Expand and simplify ${k} − ${m}(x − ${d})`, lines: [[`${k} − ${m}(x − ${d}) = ${g}(x − ${d})`], maybe(r, `${g} × x = ${g}x`), maybe(r, `${g} × ${d} = ${g * d}`), `The answer is ${g}x − ${g * d}`], got: `${g}x − ${g * d}`, a, why: `Only the ${m} multiplies the bracket. Expand before you subtract.`, fix: [`−${m}(x − ${d}) = −${m}x + ${m * d}`, `${k} − ${m}x + ${m * d}`, `The answer is ${a}`] };
      },
      'added-instead-of-multiplied': (r) => {
        const c = r.int(2, 9), q = r.pick(['y', 'z', 'w']), L = [[`x × ${c}x = ${c + 1}x`], `x × ${q} = x${q}`].map((v) => v), W = q === 'w' ? `wx` : `x${q}`; L[1] = `x × ${q} = ${W}`;
        return { q: `Expand x(${c}x + ${q})`, lines: [maybe(r, 'Multiply both terms by x'), ...(r.chance(0.5) ? L : [L[1], L[0]]), `The answer is ${c + 1}x + ${W}`], got: `${c + 1}x + ${W}`, a: `${c}x^2 + ${W}`, why: `x + ${c}x = ${c + 1}x, but here you multiply. x × x = x^2.`, fix: [`x × ${c}x = ${c}x^2`, `The answer is ${c}x^2 + ${W}`] };
      },
    },
  });

  /* ---------- 7.03.06 Factorising ---------- */
  /** two numbers with no common factor */
  const coprime = (r, lo, hi) => { const a = r.int(lo, hi), c = r.int(lo, hi); return gcd(a, c) === 1 && a !== c ? [a, c] : null; };
  const FAC = { 4: [2], 6: [2, 3], 8: [2, 4], 9: [3], 10: [2, 5], 12: [2, 3, 4, 6] };
  play('7.03.06', {
    quick: {
      'use-the-highest-factor': (r) => {
        const g = r.pick([4, 6, 8, 9, 10, 12]), z = coprime(r, 2, 7); if (!z) return null; const [u, v] = z, f = r.pick(FAC[g]), s = r.sign(), a = `${g}(${ex([[u, 'x'], [s * v, '']])})`;
        return { q: `Factorise fully ${ex([[g * u, 'x'], [s * g * v, '']])}`, form: true, a, x: two(r, a, [['not-the-highest-factor', `${f}(${ex([[(g / f) * u, 'x'], [(s * g * v) / f, '']])})`, `This is not finished. ${(g / f) * u} and ${(g / f) * v} still share a factor of ${g / f}.`], ['did-not-divide-the-number', `${g}(${ex([[u, 'x'], [s * g * v, '']])})`, `Divide ${g * v} by ${g} too. Expand to check.`], ['wrong-division', `${g}(${ex([[u, 'x'], [s * (g * v - g), '']])})`, `${g * v} ÷ ${g} = ${v}. This subtracts ${g}.`]]), why: `The HCF of ${g * u} and ${g * v} is ${g}. Divide both terms by ${g}.` };
      },
      'leave-a-one': (r) => {
        const k = r.int(2, 9), u = r.int(2, 9), s = r.sign(), o = s < 0 ? '−' : '+', a = `${k}(${u}x ${o} 1)`;
        return { q: `Factorise fully ${k * u}x ${o} ${k}`, form: true, a, x: two(r, a, [['left-nothing', `${k}(${u}x)`, `${k} ÷ ${k} = 1, so a 1 must stay in the bracket.`], ['did-not-divide-the-number', `${k}(${u}x ${o} ${k})`, `${k} ÷ ${k} = 1. Expand to check.`], ['took-out-a-letter', `${k}x(${u} ${o} 1)`, `${k} has no x, so x is not a common factor.`]]), why: `The HCF is ${k}. ${k * u}x ÷ ${k} = ${u}x and ${k} ÷ ${k} = 1.` };
      },
      'numbers-and-a-letter': (r) => {
        const g = r.int(2, 6), z = coprime(r, 2, 7); if (!z) return null; const [u, v] = z, s = r.sign(), o = s < 0 ? '−' : '+', a = `${g}x(${u}x ${o} ${v})`;
        return { q: `Factorise fully ${g * u}x^2 ${o} ${g * v}x`, form: true, a, x: two(r, a, [['missed-the-letter', `${g}(${u}x^2 ${o} ${v}x)`, 'This is not finished. Both terms in the bracket still have x.'], ['missed-the-number', `x(${g * u}x ${o} ${g * v})`, `This is not finished. ${g * u} and ${g * v} still share a factor of ${g}.`], ['did-not-divide-the-letter', `${g}x(${u}x ${o} ${v}x)`, `${g * v}x ÷ ${g}x = ${v}, with no x.`]]), why: `The HCF is ${g}x. ${g * u}x^2 ÷ ${g}x = ${u}x and ${g * v}x ÷ ${g}x = ${v}.` };
      },
      'two-letters': (r) => {
        const [p, q] = pair(r), g = r.int(2, 6), z = coprime(r, 2, 7); if (!z) return null; const [u, v] = z, a = `${g}${q}(${u}${p} + ${v})`;
        return { q: `Factorise fully ${g * u}${p}${q} + ${g * v}${q}`, form: true, a, x: two(r, a, [['missed-the-letter', `${g}(${u}${p}${q} + ${v}${q})`, `This is not finished. Both terms in the bracket still have ${q}.`], ['took-out-too-much', `${g}${p}${q}(${u} + ${v})`, `${g * v}${q} has no ${p}, so ${p} is not a common factor.`], ['did-not-divide-the-letter', `${g}${q}(${u}${p} + ${v}${q})`, `${g * v}${q} ÷ ${g}${q} = ${v}, with no ${q}.`]]), why: `The HCF is ${g}${q}. Divide both terms by ${g}${q}.` };
      },
      'highest-common-factor': (r) => {
        const g = r.pick([4, 6, 8, 9, 10, 12]), z = coprime(r, 2, 5); if (!z) return null; const [u, v] = z, f = r.pick(FAC[g]), l = r.pick(['x', 'a', 'y']), sq = r.chance(0.6), a = sq ? `${g}${l}` : String(g);
        return { q: `What is the highest common factor of ${g * u}${sq ? `${l}^2` : l} and ${g * v}${sq ? l : ''}?`, a, x: two(r, a, sq ? [['missed-the-letter', String(g), `Both terms also have ${l}, so ${l} is a factor too.`], ['not-the-highest-factor', `${f}${l}`, `${f}${l} is a common factor, but ${g}${l} is higher.`], ['too-many-letters', `${g}${l}^2`, `${g * v}${l} has only one ${l}.`]] : [['not-the-highest-factor', String(f), `${f} is a common factor, but ${g} is higher.`], ['letter-in-one-term-only', `${g}${l}`, `${g * v} has no ${l}, so ${l} is not a common factor.`], ['found-a-multiple', String(g * u * v), `This is a common multiple of ${g * u} and ${g * v}, not a factor.`]]), why: `${g} is the highest number that divides ${g * u} and ${g * v}. ${sq ? `Both terms have at least one ${l}.` : `Only one term has ${l}.`}` };
      },
    },
    spot: {
      'not-the-highest-factor': (r) => {
        const g = r.pick([4, 6, 8, 9, 10, 12]), z = coprime(r, 2, 5); if (!z) return null; const [u, v] = z, f = r.pick(FAC[g]), A = g * u, B = g * v, bad = `${f}(${A / f}x + ${B / f})`, good = `${g}(${u}x + ${v})`;
        return { q: `Factorise fully ${A}x + ${B}`, lines: [[`The highest common factor of ${A} and ${B} is ${f}`], maybe(r, `${A}x ÷ ${f} = ${A / f}x`), maybe(r, `${B} ÷ ${f} = ${B / f}`), `The answer is ${bad}`], got: bad, a: good, why: `${g} divides ${A} and ${B}, and ${g} is more than ${f}.`, fix: [`The highest common factor of ${A} and ${B} is ${g}`, `The answer is ${good}`] };
      },
      'did-not-divide-the-second-term': (r) => {
        const g = r.int(2, 9), z = coprime(r, 2, 7); if (!z) return null; const [u, v] = z, A = g * u, B = g * v;
        return { q: `Factorise fully ${A}x + ${B}`, lines: [`The highest common factor is ${g}`, maybe(r, `${A}x ÷ ${g} = ${u}x`), [`${A}x + ${B} = ${g}(${u}x + ${B})`]], got: `${g}(${u}x + ${B})`, a: `${g}(${u}x + ${v})`, why: `The ${B} was not divided by ${g}. Expanding gives ${A}x + ${g * B}.`, fix: [`${B} ÷ ${g} = ${v}`, `${A}x + ${B} = ${g}(${u}x + ${v})`] };
      },
      'left-nothing': (r) => {
        const k = r.int(2, 9), u = r.int(2, 9);
        return { q: `Factorise fully ${k * u}x + ${k}`, lines: [`The highest common factor is ${k}`, maybe(r, `${k * u}x ÷ ${k} = ${u}x`), [`${k} ÷ ${k} = 0`], `The answer is ${k}(${u}x)`], got: `${k}(${u}x)`, a: `${k}(${u}x + 1)`, why: `A number divided by itself is 1, not 0.`, fix: [`${k} ÷ ${k} = 1`, `The answer is ${k}(${u}x + 1)`] };
      },
      'missed-the-letter': (r) => {
        const g = r.int(2, 6), z = coprime(r, 2, 7); if (!z) return null; const [u, v] = z, A = `${g * u}x^2`, B = `${g * v}x`;
        return { q: `Factorise fully ${A} − ${B}`, lines: [maybe(r, `The highest common factor of ${g * u} and ${g * v} is ${g}`), [`The highest common factor of ${A} and ${B} is ${g}`], maybe(r, `${A} ÷ ${g} = ${u}x^2`), `The answer is ${g}(${u}x^2 − ${v}x)`], got: `${g}(${u}x^2 − ${v}x)`, a: `${g}x(${u}x − ${v})`, why: 'Both terms have x, so x is a common factor too.', fix: [`The highest common factor of ${A} and ${B} is ${g}x`, `The answer is ${g}x(${u}x − ${v})`] };
      },
      'lost-a-letter': (r) => {
        const g = r.int(2, 6), z = coprime(r, 2, 7); if (!z) return null; const [u, v] = z, L = [[`${g * u}x^2 ÷ ${g}x = ${u}`], `${g * v}x ÷ ${g}x = ${v}`];
        return { q: `Factorise fully ${g * u}x^2 + ${g * v}x`, lines: [maybe(r, `The highest common factor is ${g}x`), ...(r.chance(0.5) ? L : [L[1], L[0]]), `The answer is ${g}x(${u} + ${v})`], got: `${g}x(${u} + ${v})`, a: `${g}x(${u}x + ${v})`, why: 'x^2 ÷ x = x, so an x is left in the first term.', fix: [`${g * u}x^2 ÷ ${g}x = ${u}x`, `The answer is ${g}x(${u}x + ${v})`] };
      },
    },
  });

  /* ---------- 7.03.07 Two-step equations ---------- */
  play('7.03.07', {
    quick: {
      'multiply-and-add': (r) => {
        const x = r.int(2, 12), k = r.int(2, 9), s = r.sign(), c = s * r.int(1, 15), R = k * x + c, o = c > 0 ? 'Subtract' : 'Add', C = Math.abs(c); if (R === 0 || (2 * c) % k) return null;
        const near = xs([['wrong-inverse', (R + c) / k, `${o} ${C} on both sides first. This does the opposite.`], ...(c % k ? [] : [['divided-one-term', R / k - c, `This divides ${n(R)} by ${k}, but not the ${C}. ${o} ${C} first, then divide.`]])]);
        const far = xs(upTo(30, [['did-not-divide', R - c, `This is ${k}x. Now divide by ${k}.`], ['subtracted-instead-of-dividing', R - c - k, `${k}x means ${k} × x, so divide by ${k}. This subtracts it.`]]));
        return { q: `Solve ${ex([[k, 'x'], [c, '']])} = ${n(R)}`, a: X(x), x: mix(r, X(x), near, far), why: `${o} ${C}: ${k}x = ${R - c}. Divide by ${k}: x = ${x}.` };
      },
      'x-over-a-number': (r) => {
        const d = r.int(2, 6), v = r.int(2, 9), s = r.sign(), c = s * r.int(1, 9), R = v + c, x = d * v, C = Math.abs(c), o = c > 0 ? 'Subtract' : 'Add', ok = (w) => w > 0 && w <= 3 * x; if (R < 1) return null;
        return { q: `Solve {x|${d}} ${c > 0 ? '+' : '−'} ${C} = ${R}`, a: X(x), x: two(r, X(x), xs([['did-not-multiply', v, `This is {x|${d}}. Now multiply by ${d}.`], ['divided-instead', v / d, `The inverse of ÷ ${d} is × ${d}. This divides.`], ['wrong-inverse', d * (R + c), `${o} ${C} on both sides first. This does the opposite.`], ['multiplied-too-soon', d * R - c, `This multiplies only ${R} by ${d}. ${o} ${C} first.`]].filter((w, i) => i < 2 || ok(w[1])))), why: `${o} ${C}: {x|${d}} = ${v}. Multiply by ${d}: x = ${x}.` };
      },
      'x-is-subtracted': (r) => {
        const k = r.int(2, 6), x = r.int(2, 9) * r.sign(), c = r.int(2, 20), R = c - k * x; if (R === 0 || (r.chance(0.7) && (2 * c) % k)) return null;
        const near = xs([['lost-the-negative', -x, `The x term is −${k}x, so divide by −${k}.`], ['wrong-inverse', (R + c) / -k, `Subtract ${c} from both sides. This adds it.`]]), far = xs(upTo(30, [['did-not-divide', R - c, `This is −${k}x. Now divide by −${k}.`]]));
        return { q: `Solve ${c} − ${k}x = ${n(R)}`, a: X(x), x: mix(r, X(x), near, far), why: `Subtract ${c}: −${k}x = ${n(R - c)}. Divide by −${k}: x = ${n(x)}.` };
      },
      'fraction-answer': (r) => {
        const k = r.int(3, 9), p = r.int(2, k - 1), c = r.int(1, 12); if (gcd(k, p) !== 1) return null; const a = `x = {${p}|${k}}`, wi = [['wrong-inverse', `x = ${fr(p + 2 * c, k)}`, `Subtract ${c} from both sides. This adds it.`]], f = (p + 2 * c) % k > 0;
        const near = [['divided-the-wrong-way', `x = {${k}|${p}}`, `Divide ${p} by ${k}, not ${k} by ${p}.`], ...(f ? wi : [])], far = [['did-not-divide', X(p), `This is ${k}x. Now divide by ${k}.`], ['subtracted-instead-of-dividing', X(p - k), `${k}x means ${k} × x, so divide by ${k}.`], ...(f ? [] : wi)];
        return { q: `Solve ${k}x + ${c} = ${p + c}`, a, x: mix(r, a, near, far), why: `Subtract ${c}: ${k}x = ${p}. Divide by ${k}: x = {${p}|${k}}.` };
      },
      'fraction-with-two-terms': (r) => {
        const m = r.int(2, 5), d = r.int(2, 5), c = r.int(1, 9), x = r.int(1, 12), R = (m * x + c) / d; if (!whole(R) || gcd(gcd(m, c), d) > 1) return null;
        const near = xs([['subtracted-too-soon', (d * (R - c)) / m, `Multiply by ${d} first, because the whole top is divided by ${d}.`], ['wrong-inverse', (d * R + c) / m, `Subtract ${c} from both sides. This adds it.`], ['divided-instead', (R / d - c) / m, `Multiply both sides by ${d}. This divides.`]].filter((w) => w[1] > -6)), far = xs(upTo(30, [['did-not-divide', d * R - c, `This is ${m}x. Now divide by ${m}.`]]));
        return { q: `Solve {${m}x + ${c}|${d}} = ${R}`, a: X(x), x: mix(r, X(x), near, far), why: `Multiply by ${d}: ${m}x + ${c} = ${d * R}. Subtract ${c}: ${m}x = ${m * x}. So x = ${x}.` };
      },
    },
    spot: {
      'wrong-inverse': (r) => {
        const k = r.int(2, 6), c = r.int(2, 14), x = r.int(3, 12), R = k * x - c, w = (R - c) / k; if (!whole(w) || w < 1) return null;
        return { q: `Solve ${k}x − ${c} = ${R}`, lines: [[`${k}x = ${R} − ${c}`], maybe(r, `${k}x = ${R - c}`), `x = ${R - c} ÷ ${k}`, `x = ${w}`], got: X(w), a: X(x), why: `The inverse of − ${c} is + ${c}.`, fix: [`${k}x = ${R} + ${c}`, `${k}x = ${R + c}`, X(x)] };
      },
      'divided-one-term': (r) => {
        const k = r.int(2, 6), i = r.int(1, 5), c = k * i, x = r.int(2, 10), R = k * x + c, w = R / k - c; if (w === 0) return null;
        return { q: `Solve ${k}x + ${c} = ${R}`, lines: [maybe(r, `Divide both sides by ${k}`), [`x + ${c} = ${R / k}`], maybe(r, `x = ${R / k} − ${c}`), X(w)], got: X(w), a: X(x), why: `The ${c} was not divided by ${k}. It is easier to subtract ${c} first.`, fix: [`${k}x = ${R - c}`, X(x)] };
      },
      'subtracted-instead-of-dividing': (r) => {
        const k = r.int(2, 9), c = r.int(1, 15), x = r.int(2, 12), P = k * x; if (P - k === x || P - k === 0) return null;
        return { q: `Solve ${k}x + ${c} = ${P + c}`, lines: [maybe(r, `${k}x = ${P + c} − ${c}`), `${k}x = ${P}`, [`x = ${P} − ${k}`], X(P - k)], got: X(P - k), a: X(x), why: `${k}x means ${k} × x. The inverse of × ${k} is ÷ ${k}.`, fix: [`x = ${P} ÷ ${k}`, X(x)] };
      },
      'divided-again': (r) => {
        const d = r.int(2, 6), w = r.int(1, 5), v = d * w, s = r.int(1, 9), R = v - s; if (R < 1) return null;
        return { q: `Solve {x|${d}} − ${s} = ${R}`, lines: [maybe(r, `{x|${d}} = ${R} + ${s}`), `{x|${d}} = ${v}`, [`x = ${v} ÷ ${d}`], X(w)], got: X(w), a: X(v * d), why: `x is divided by ${d}. The inverse is × ${d}.`, fix: [`x = ${v} × ${d}`, X(v * d)] };
      },
      'lost-the-negative': (r) => {
        const k = r.int(2, 7), c = r.int(1, 15), x = r.int(2, 9);
        return { q: `Solve ${c} − ${k}x = ${c + k * x}`, lines: [maybe(r, `−${k}x = ${c + k * x} − ${c}`), `−${k}x = ${k * x}`, [`x = ${x}`]], got: `x = ${x}`, a: `x = −${x}`, why: `${k * x} ÷ (−${k}) is negative, because the signs are different.`, fix: [`x = ${k * x} ÷ (−${k})`, `x = −${x}`] };
      },
    },
  });

  /* ---------- 7.03.08 Letters on both sides ---------- */
  const E1 = (u, v) => ex([[u, 'x'], [v, '']]);
  play('7.03.08', {
    quick: {
      'one-bracket': (r) => {
        const x = r.int(2, 12), k = r.int(2, 6), s = r.sign(), c = s * (r.chance(0.5) ? k * r.int(1, k < 5 ? 2 : 1) : r.int(1, 9)), R = k * (x + c); if (R < 1) return null; const C = Math.abs(c);
        return { q: `Solve ${k}(${E1(1, c)}) = ${R}`, a: X(x), x: two(r, X(x), xs([['missed-the-second-term', (R - c) / k, `Multiply ${C} by ${k} as well when you expand.`], ['stopped-too-soon', x + c, `This is ${E1(1, c)}, not x.`], ['wrong-inverse', x + 2 * c, `${E1(1, c)} = ${x + c}, so ${c > 0 ? 'subtract' : 'add'} ${C}. This does the opposite.`]])), why: `Expand: ${E1(k, k * c)} = ${R}. Then ${k}x = ${k * x}, so x = ${x}.` };
      },
      'x-on-both-sides': (r) => {
        const x = r.int(2, 9), q = r.int(1, 6), D = r.int(2, 5), p = q + D, c = r.sign() * r.int(1, 12), C = Math.abs(c), d = D * x - c, o = c > 0 ? 'Add' : 'Subtract'; if (d < 1 || (2 * c) % D) return null;
        const near = xs([['added-the-x-terms', (D * x) / (p + q), `Subtract ${T(q, 'x')} from both sides. This adds it to ${p}x.`], ['wrong-inverse', (d - c) / D, `${o} ${C} ${c > 0 ? 'to' : 'from'} both sides. This ${c > 0 ? 'subtracts' : 'adds'} it.`]]), far = xs(upTo(30, [['did-not-divide', D * x, `This is ${D}x. Now divide by ${D}.`]]));
        return { q: `Solve ${E1(p, -c)} = ${T(q, 'x')} + ${d}`, a: X(x), x: mix(r, X(x), near, far), why: `Subtract ${T(q, 'x')}: ${E1(D, -c)} = ${d}. ${o} ${C}: ${D}x = ${D * x}. So x = ${x}.` };
      },
      'bracket-and-x-on-both-sides': (r) => {
        const x = r.int(2, 9), q = r.int(1, 4), p = q + r.int(2, 4), k = r.int(1, 6), c = p * (x - k) - q * x, D = p - q; if (!c) return null;
        const near = xs([['missed-the-second-term', (c + k) / D, `Multiply ${k} by ${p} as well when you expand.`], ['wrong-inverse', (c - p * k) / D, `Add ${p * k} to both sides. This subtracts it.`], ['added-the-x-terms', (c + p * k) / (p + q), `Subtract ${T(q, 'x')} from both sides. This adds it to ${p}x.`]].filter((w) => w[1] > -10)), far = xs(upTo(30, [['did-not-divide', c + p * k, `This is ${D}x. Now divide by ${D}.`]]));
        return { q: `Solve ${p}(x − ${k}) = ${T(q, 'x')} ${F.signed(c)}`, a: X(x), x: mix(r, X(x), near, far), why: `Expand: ${p}x − ${p * k} = ${T(q, 'x')} ${F.signed(c)}. Then ${D}x = ${c + p * k}, so x = ${x}.` };
      },
      'choose-the-next-line': (r) => {
        const q = r.int(2, 6), p = q + r.int(2, 5), c = r.int(1, 12), d = r.int(1, 20), s = r.sign(), a = `${E1(p - q, s * c)} = ${d}`; if (c === d || p + s * c < 2 || p + s * c === q) return null;
        return { q: `${E1(p, s * c)} = ${q}x + ${d}\nWhich line follows from this?`, a, x: two(r, a, [['added-the-x-terms', `${E1(p + q, s * c)} = ${d}`, `Subtract ${q}x from both sides. This adds it on the left.`], ['joined-different-terms', `${p + s * c}x = ${q}x + ${d}`, `${p}x and ${c} are not like terms, so you cannot join them.`], ['wrong-sign', `${E1(p - q, -s * c)} = ${d}`, `The sign before ${c} does not change when you subtract ${q}x.`]]), why: `Subtract ${q}x from both sides. ${p}x − ${q}x = ${p - q}x.` };
      },
      'clear-the-fractions': (r) => {
        const [m, k] = r.shuffle(r.pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5]])), u = r.int(1, 9), v = r.int(1, 9), L = m * k, N = `(x + ${u})`, M2 = `(x − ${v})`, a = `${k}${N} = ${m}${M2}`;
        return { q: `{x + ${u}|${m}} = {x − ${v}|${k}}\nMultiply both sides by ${L}. Which line is right?`, a, x: two(r, a, [['swapped-the-numbers', `${m}${N} = ${k}${M2}`, `${L} ÷ ${m} = ${k}, so the left side is multiplied by ${k}.`], ['did-not-cancel', `${L}${N} = ${L}${M2}`, `This forgets to divide by ${m} and by ${k}.`], ['one-side-only', `${k}${N} = x − ${v}`, `Multiply the right side by ${L} as well. ${L} ÷ ${k} = ${m}.`]]), why: `${L} ÷ ${m} = ${k} on the left and ${L} ÷ ${k} = ${m} on the right.` };
      },
      'x-subtracted-on-one-side': (r) => {
        const x = r.int(2, 8), p = r.int(1, 5), q = r.int(1, 5), d = r.int(1, 12), S3 = p + q, c = d + S3 * x, w = (S3 * x) / (q - p), close = w > 0 && w <= 3 * x; if (p === q || (r.chance(0.7) && (2 * d) % S3)) return null;
        const sub = ['subtracted-the-x-terms', w, `Add ${T(p, 'x')} to both sides. This subtracts it.`];
        const near = xs([['wrong-inverse', (c + d) / S3, `Subtract ${d} from both sides. This adds it.`], ...(close ? [sub] : [])]), far = xs([...upTo(30, [['did-not-divide', c - d, `This is ${S3}x. Now divide by ${S3}.`]]), ...upTo(20, close ? [] : [sub])]);
        return { q: `Solve ${c} − ${T(p, 'x')} = ${T(q, 'x')} + ${d}`, a: X(x), x: mix(r, X(x), near, far), why: `Add ${T(p, 'x')}: ${c} = ${S3}x + ${d}. Subtract ${d}: ${S3 * x} = ${S3}x. So x = ${x}.` };
      },
    },
    spot: {
      'missed-the-second-term': (r) => {
        const k = r.int(2, 6), c = k * r.int(1, 3), x = r.int(2, 9), R = k * (x + c), w = (R - c) / k;
        return { q: `Solve ${k}(x + ${c}) = ${R}`, lines: [maybe(r, 'Expand the bracket first'), [`${k}x + ${c} = ${R}`], `${k}x = ${R - c}`, X(w)], got: X(w), a: X(x), why: `The ${k} multiplies both terms in the bracket.`, fix: [`${k}x + ${k * c} = ${R}`, `${k}x = ${k * x}`, X(x)] };
      },
      'added-the-x-terms': (r) => {
        const [p, q, L] = r.pick([[3, 1, 4], [4, 2, 6], [5, 3, 8], [6, 2, 8], [7, 5, 12], [6, 3, 9], [6, 4, 10], [5, 1, 12], [4, 1, 15], [7, 3, 20]]), S3 = L * r.int(1, L < 11 ? 4 : 2), c = r.int(1, S3 - 1), d = S3 - c;
        return { q: `Solve ${p}x − ${c} = ${T(q, 'x')} + ${d}`, lines: [[`${p + q}x − ${c} = ${d}`], maybe(r, `${p + q}x = ${d} + ${c}`), `${p + q}x = ${S3}`, X(S3 / (p + q))], got: X(S3 / (p + q)), a: X(S3 / (p - q)), why: `Subtract ${T(q, 'x')} from both sides. Here it was added to ${p}x.`, fix: [`${p - q}x − ${c} = ${d}`, `${p - q}x = ${S3}`, X(S3 / (p - q))] };
      },
      'wrong-sign-in-the-expansion': (r) => {
        const m = r.int(2, 4), q = r.int(1, 4), S3 = m + q, d = r.int(1, 5), x = r.int(3, 10), k = S3 * x - m * d, w = (k - m * d) / S3; if (!whole(w) || w < 1 || k <= m) return null;
        return { q: `Solve ${k} − ${m}(x − ${d}) = ${T(q, 'x')}`, lines: [[`${k} − ${m}x − ${m * d} = ${T(q, 'x')}`], `${k - m * d} − ${m}x = ${T(q, 'x')}`, maybe(r, `${k - m * d} = ${S3}x`), X(w)], got: X(w), a: X(x), why: `−${m} × (−${d}) is +${m * d}, not −${m * d}.`, fix: [`${k} − ${m}x + ${m * d} = ${T(q, 'x')}`, `${k + m * d} = ${S3}x`, X(x)] };
      },
      'wrong-inverse': (r) => {
        const q = r.int(1, 5), D = r.int(2, 5), p = q + D, c = r.int(1, 10), x = r.int(3, 12), d = D * x - c, w = (d - c) / D; if (!whole(w) || w < 1) return null;
        return { q: `Solve ${p}x − ${c} = ${T(q, 'x')} + ${d}`, lines: [maybe(r, `Subtract ${T(q, 'x')} from both sides`), `${D}x − ${c} = ${d}`, [`${D}x = ${d} − ${c}`], maybe(r, `${D}x = ${d - c}`), X(w)], got: X(w), a: X(x), why: `The inverse of − ${c} is + ${c}.`, fix: [`${D}x = ${d} + ${c}`, `${D}x = ${d + c}`, X(x)] };
      },
      'multiplied-one-term': (r) => {
        const d = r.int(2, 6), a = r.int(2, 9), v = r.int(1, 7), R = v + a, w = R * d - a;
        return { q: `Solve {x|${d}} + ${a} = ${R}`, lines: [maybe(r, `The inverse of ÷ ${d} is × ${d}`), maybe(r, `${R} × ${d} = ${R * d}`), [`x + ${a} = ${R * d}`], maybe(r, `x = ${R * d} − ${a}`), X(w)], got: X(w), a: X(v * d), why: `The ${a} was not multiplied by ${d}. Multiply every term.`, fix: [`x + ${a * d} = ${R * d}`, X(v * d)] };
      },
    },
  });

  /* ---------- 7.03.09 Forming and solving equations ---------- */
  play('7.03.09', {
    quick: {
      'choose-the-equation': (r) => {
        const x = r.int(2, 12), m = r.int(2, 9), c = r.int(2, 12), first = r.chance(0.5), R = first ? m * (x + c) : m * x + c, A = `${m}(n + ${c}) = ${R}`, B = `${m}n + ${c} = ${R}`; if (m === c) return null;
        return { q: `I think of a number, n. I ${first ? `add ${c}, then multiply by ${m}` : `multiply it by ${m}, then add ${c}`}. The answer is ${R}.\nWhich equation is right?`, a: first ? A : B, x: [['wrong-order', first ? B : A, `This ${first ? `multiplies by ${m} first, then adds ${c}` : `adds ${c} first, then multiplies by ${m}`}.`], ['swapped-the-numbers', first ? `${c}(n + ${m}) = ${R}` : `${c}n + ${m} = ${R}`, `This multiplies by ${c} and adds ${m}. The numbers are the wrong way round.`]], why: first ? `Adding comes first, so n + ${c} goes in a bracket. Then multiply by ${m}.` : `Multiplying comes first: ${m}n. Then add ${c}.` };
      },
      'angles-in-a-triangle': (r) => {
        const p = r.int(1, 4), s = r.sign(), k = r.int(1, 12) * 5, S3 = p + 2, x = (180 - s * k) / S3; if (!whole(x) || x < 15 || x + s * k < 10) return null; const o = s > 0 ? '+' : '−';
        const v = [['used-360-degrees', (360 - s * k) / S3, 'Angles in a triangle add up to 180°, not 360°.'], ['ignored-the-number', 180 / S3, `This leaves out the ${o} ${k}.`], ['wrong-inverse', (180 + s * k) / S3, `${s > 0 ? 'Subtract' : 'Add'} ${k} before you divide. This does the opposite.`]].filter((c) => whole(c[1])).map(([t, w, f]) => [t, X(w), f]), z = two(r, X(x), v);
        return z && { q: `The angles in a triangle are x°, ${p === 1 ? 'x' : `${p}x`}° and (x ${o} ${k})°.\nWhat is x?`, a: X(x), x: z, why: `${S3}x ${o} ${k} = 180. Then ${S3}x = ${180 - s * k}, so x = ${x}.` };
      },
      'width-of-a-rectangle': (r) => {
        const w = r.int(3, 12), e = r.int(2, 9), P = 4 * w + 2 * e, a = `${w} cm`;
        const z = two(r, a, [['added-two-sides-only', (P - e) / 2, 'This adds only two sides. A rectangle has four.'], ['found-the-length', w + e, 'This is the length. The question asks for the width, w.'], ['forgot-the-extra-length', P / 4, `This divides ${P} by 4. The two longer sides are each ${e} cm more.`], ['counted-the-extra-once', (P - e) / 4, `Two sides have the extra ${e} cm, so subtract ${2 * e}.`], ['took-the-extra-from-every-side', (P - 4 * e) / 4, `This takes ${e} cm from all four sides. Only two sides have the extra ${e} cm.`]].filter((c) => whole(c[1]) && c[1] > 0).map(([t, v, f]) => [t, `${v} cm`, f]));
        return z && { q: `The perimeter of this rectangle is ${P} cm.\nFind the width, w.`, diagram: rect(52, (52 * w) / (w + e), `(w + ${e}) cm`, 'w cm'), a, x: z, why: `4w + ${2 * e} = ${P}. Then 4w = ${4 * w}, so w = ${w}.` };
      },
      'consecutive-numbers': (r) => {
        const v = r.int(5, 60), S3 = 3 * v + 3, lo = r.chance(0.5), a = String(lo ? v : v + 2);
        return { q: `Three consecutive whole numbers add up to ${S3}.\nWhat is the ${lo ? 'smallest' : 'largest'} number?`, a, x: two(r, a, [['found-the-middle', String(v + 1), `${S3} ÷ 3 = ${v + 1} is the middle number.`], ['found-the-wrong-end', String(lo ? v + 2 : v), `This is the ${lo ? 'largest' : 'smallest'} number.`], ['one-too-far', String(lo ? v - 1 : v + 3), `Check: ${lo ? `${v - 1} + ${v} + ${v + 1} = ${S3 - 3}` : `${v + 1} + ${v + 2} + ${v + 3} = ${S3 + 3}`}, not ${S3}.`]]), why: `n + (n + 1) + (n + 2) = ${S3}, so 3n + 3 = ${S3} and n = ${v}. The numbers are ${v}, ${v + 1} and ${v + 2}.` };
      },
      'ages': (r) => {
        const v = r.int(4, 14), k = r.pick([2, 3, 4]), S3 = v * (k + 1), A = r.name(); let B; do { B = r.name(); } while (B === A); const old = r.chance(0.6), a = String(old ? k * v : v); if (k * v > 45) return null;
        const z = two(r, a, [['found-the-other-age', String(old ? v : k * v), `This is how old ${old ? B : A} is.`], ...(S3 % 2 ? [] : [['shared-equally', String(S3 / 2), `This makes both ages the same. ${A} is ${times(k)} as old as ${B}.`]]), ...(S3 % k ? [] : [['divided-by-the-wrong-number', String(S3 / k), `x + ${k}x = ${k + 1}x, so divide by ${k + 1}, not ${k}.`]]), ...((S3 - k) % 2 ? [] : [['read-times-as-more', String((S3 + (old ? k : -k)) / 2), `This makes ${A} ${k} years older than ${B}. ${A} is ${times(k)} as old.`]])]);
        return z && { q: `${A} is ${times(k)} as old as ${B}. Their ages add up to ${S3}.\nHow old is ${old ? A : B}?`, a, x: z, why: `x + ${k}x = ${S3}, so ${k + 1}x = ${S3} and x = ${v}. ${B} is ${v} and ${A} is ${k * v}.` };
      },
      'cost': (r) => {
        const v = r.int(2, 12), m = r.int(2, 9), j = r.int(1, 4), f = m * j, a = String(v), who = r.name(), str = (list) => list.filter((c) => whole(c[1]) && c[1] > 0 && c[1] <= 3 * v + 4).map(([t, w, g]) => [t, String(w), g]);
        if (r.chance(0.4)) { const R = m * v - f, z = j > 1 && R > f && mix(r, a, str([['ignored-the-money-off', v - j, `This leaves out the £${f}. Add it back first.`], ['subtracted-the-money-off', v - 2 * j, `The £${f} was taken off, so add it back. This subtracts it.`], ['added-after-dividing', v - j + f, `This divides £${R} by ${m} first. Add the £${f} before you divide.`]]), str(upTo(24, [['did-not-divide', m * v, `This is £${m * v}, the cost before the money off. Divide it by £${m}.`]])));
        return z ? { q: `Tickets cost £${m} each. ${who} buys some tickets and gets £${f} off the total. ${who} pays £${R}.\nHow many tickets does ${who} buy?`, a, x: z, why: `${m}x − ${f} = ${R}. Then ${m}x = ${m * v}, so x = ${v}.` } : null; }
        const R = m * v + f, th = r.pick([['hire a bike', 'an hour', 'hours', 'hour'], ['hire a boat', 'an hour', 'hours', 'hour'], ['hire a tent', 'a day', 'days', 'day']]);
        const z = j > 1 && mix(r, a, str([['ignored-the-fixed-cost', v + j, `This leaves out the £${f}. Subtract it first.`], ['added-the-fixed-cost', v + 2 * j, `Subtract the £${f} first. This adds it.`], ['subtracted-after-dividing', v + j - f, `This divides £${R} by ${m} first. Subtract the £${f} before you divide.`], ['paid-both-every-time', R / (m + f), `This uses £${m + f} for every ${th[3]}. The £${f} is paid only once.`]]), str(upTo(24, [['did-not-divide', m * v, `This is £${m * v}, the cost for the ${th[2]}. Divide it by £${m}.`]])));
        return z ? { q: `It costs £${f} plus £${m} ${th[1]} to ${th[0]}. ${who} pays £${R}.\nHow many ${th[2]} is this for?`, a, x: z, why: `${m}x + ${f} = ${R}. Then ${m}x = ${m * v}, so x = ${v}.` } : null;
      },
    },
    spot: {
      'wrong-order': (r) => {
        const m = r.int(2, 6), c = m * r.int(1, 3), x = r.int(2, 9), R = m * (x + c), w = (R - c) / m;
        return { q: `I think of a number, add ${c}, then multiply by ${m}. The answer is ${R}. Find my number.`, lines: [maybe(r, 'Let the number be n'), [`The equation is ${m}n + ${c} = ${R}`], `${m}n = ${R - c}`, `n = ${w}`], got: `n = ${w}`, a: `n = ${x}`, why: `The ${c} is added first, so n + ${c} must go in a bracket.`, fix: [`The equation is ${m}(n + ${c}) = ${R}`, `n + ${c} = ${R / m}`, `n = ${x}`] };
      },
      'two-sides-only': (r) => {
        const w = r.int(3, 12), e = 2 * r.int(1, 4), P = 4 * w + 2 * e, g = (P - e) / 2;
        return { q: `A rectangle is w cm wide and (w + ${e}) cm long. Its perimeter is ${P} cm. Find w.`, lines: [maybe(r, 'The perimeter is the distance all the way round'), [`The equation is w + (w + ${e}) = ${P}`], maybe(r, `2w + ${e} = ${P}`), `2w = ${P - e}`, `w = ${g}`], got: `w = ${g}`, a: `w = ${w}`, why: 'The perimeter is all four sides. This adds only two.', fix: [`The equation is 4w + ${2 * e} = ${P}`, `4w = ${4 * w}`, `w = ${w}`] };
      },
      'used-360-degrees': (r) => {
        const p = r.int(2, 4), S3 = p + 2, k = r.int(1, 12) * 5, x = (180 - k) / S3, w = (360 - k) / S3; if (!whole(x) || !whole(w) || x < 15) return null;
        return { q: `The angles in a triangle are x°, ${p}x° and (x + ${k})°. Find x.`, lines: [maybe(r, `x + ${p}x + x + ${k} = ${S3}x + ${k}`), [`${S3}x + ${k} = 360`], `${S3}x = ${360 - k}`, X(w)], got: X(w), a: X(x), why: 'Angles in a triangle add up to 180°, not 360°.', fix: [`${S3}x + ${k} = 180`, `${S3}x = ${180 - k}`, X(x)] };
      },
      'answered-the-wrong-question': (r) => {
        const v = r.int(4, 14), k = r.pick([2, 3, 4]), S3 = v * (k + 1), A = r.name(); let B; do { B = r.name(); } while (B === A); if (k * v > 45) return null;
        return { q: `${A} is ${times(k)} as old as ${B}. Their ages add up to ${S3}. How old is ${A}?`, lines: [`Let ${B} be x years old. x + ${k}x = ${S3}`, maybe(r, `${k + 1}x = ${S3}`), `x = ${v}`, [`So ${A} is ${v}`]], got: `${A} is ${v}`, a: `${A} is ${k * v}`, why: `x is how old ${B} is. ${A} is ${times(k)} as old.`, fix: [`${A} is ${k} × ${v}`, `So ${A} is ${k * v}`] };
      },
      'not-consecutive': (r) => {
        const j = r.int(2, 15), S3 = 6 * j, v = 2 * j - 1;
        return { q: `Three consecutive numbers add up to ${S3}. Find the smallest.`, lines: [maybe(r, 'Let the smallest number be n'), [`The numbers are n, 2n and 3n`], maybe(r, `n + 2n + 3n = ${S3}`), `6n = ${S3}`, `The smallest is ${j}`], got: `is ${j}`, a: `is ${v}`, why: 'Consecutive numbers go up by 1 each time, like 4, 5, 6.', fix: ['The numbers are n, n + 1 and n + 2', `3n + 3 = ${S3}`, `The smallest is ${v}`] };
      },
    },
  });

  /* ---------- 7.03.10 Multiplying powers ---------- */
  const LET = ['a', 'x', 'y', 'p', 't'];
  play('7.03.10', {
    quick: {
      'add-the-indices': (r) => {
        const l = r.pick(LET), m = r.int(2, 9), k = r.int(2, 9), a = pw(l, m + k); if (m === 2 && k === 2) return null;
        return { q: `Simplify ${pw(l, m)} × ${pw(l, k)}`, a, x: two(r, a, [['multiplied-the-indices', pw(l, m * k), `This multiplies ${m} and ${k}. Add the indices.`], ['put-a-2-in-front', `2${pw(l, m + k)}`, `There is no number in front. ${l} × ${l} is ${l}^2, not 2${l}.`], ...(m !== k ? [['subtracted-the-indices', pw(l, Math.abs(m - k)), 'You subtract the indices when you divide. Here you multiply, so add.']] : [])]), why: `The bases are the same, so add the indices: ${m} + ${k} = ${m + k}.` };
      },
      'numbers-in-front': (r) => {
        const l = r.pick(LET), c = r.int(2, 7), d = r.int(2, 7), m = r.int(2, 7), k = r.int(2, 7), a = `${c * d}${pw(l, m + k)}`; if ((m === 2 && k === 2) || (c === 2 && d === 2)) return null;
        return { q: `Simplify ${c}${pw(l, m)} × ${d}${pw(l, k)}`, a, x: two(r, a, [['added-the-numbers', `${c + d}${pw(l, m + k)}`, `Multiply the numbers in front: ${c} × ${d}.`], ['multiplied-the-indices', `${c * d}${pw(l, m * k)}`, `This multiplies ${m} and ${k}. Add the indices.`], ['mixed-up-the-rules', `${c + d}${pw(l, m * k)}`, 'Multiply the numbers and add the indices. This does the opposite.']]), why: `${c} × ${d} = ${c * d} and ${m} + ${k} = ${m + k}.` };
      },
      'letter-on-its-own': (r) => {
        const l = r.pick(LET), m = r.int(2, 8), k = r.int(2, 8), a = pw(l, m + k + 1); if (m * k === m + k + 1) return null;
        return { q: `Simplify ${pw(l, m)} × ${l} × ${pw(l, k)}`, a, x: two(r, a, [['counted-the-letter-as-0', pw(l, m + k), `${l} on its own is ${l}^1, so add 1 as well.`], ['multiplied-the-indices', pw(l, m * k), `This multiplies ${m} and ${k}. Add all the indices.`], ['put-a-2-in-front', `2${pw(l, m + k)}`, `The ${l} on its own adds 1 to the index. It does not put a 2 in front.`]]), why: `${l} = ${l}^1, so the index is ${m} + 1 + ${k} = ${m + k + 1}.` };
      },
      'number-base': (r) => {
        const g = r.pick([2, 3, 5, 6, 7, 10]), m = r.int(2, 8), k = r.int(2, 8), a = pw(g, m + k); if (m === 2 && k === 2) return null;
        return { q: `Write ${pw(g, m)} × ${pw(g, k)} as a single power.`, a, x: two(r, a, [['multiplied-the-bases', pw(g * g, m + k), `The base stays as ${g}. Only the indices change.`], ['multiplied-the-indices', pw(g, m * k), `This multiplies ${m} and ${k}. Add the indices.`], ['added-the-bases', pw(2 * g, m + k), `This adds ${g} and ${g}. The base stays as ${g}.`]]), why: `The base stays as ${g}. Add the indices: ${m} + ${k} = ${m + k}.` };
      },
      'missing-index': (r) => {
        const l = r.pick(LET), k = r.int(2, 8), v = r.int(2, 9), t = k + v, a = String(v); if (t / k === v) return null;
        return { q: `Find the missing index.\n${l}^☐ × ${pw(l, k)} = ${pw(l, t)}`, a, x: two(r, a, [['added-the-indices', String(t + k), `${t + k} + ${k} is not ${t}. The two indices must add up to ${t}.`], ...(t % k ? [] : [['divided-the-indices', String(t / k), `The indices are added, not multiplied. Work out ${t} − ${k}.`]]), ['copied-the-total', String(t), `${pw(l, t)} × ${pw(l, k)} = ${pw(l, t + k)}. The two indices must add up to ${t}.`], ...(k === v ? [] : [['copied-the-other-index', String(k), `${pw(l, k)} × ${pw(l, k)} = ${pw(l, 2 * k)}. The two indices must add up to ${t}.`]])]), why: `☐ + ${k} = ${t}, so the missing index is ${v}.` };
      },
      'two-letters': (r) => {
        const [p, q] = pair(r), m = r.int(2, 6), k = r.int(2, 6), e = r.int(2, 6), a = `${pw(p, m + k)}${pw(q, e + 1)}`; if (m === 2 && k === 2) return null;
        return { q: `Simplify ${pw(p, m)}${q} × ${pw(p, k)}${pw(q, e)}`, a, x: two(r, a, [['counted-the-letter-as-0', `${pw(p, m + k)}${pw(q, e)}`, `${q} on its own is ${q}^1, so the index is 1 + ${e}.`], ['multiplied-the-indices', `${pw(p, m * k)}${pw(q, e + 1)}`, `This multiplies ${m} and ${k}. Add the indices.`], ['joined-the-letters', `(${p}${q})^{${m + k + e + 1}}`, `Keep ${p} and ${q} apart. They are different bases.`]]), why: `${p}: ${m} + ${k} = ${m + k}. ${q}: 1 + ${e} = ${e + 1}.` };
      },
    },
    spot: {
      'multiplied-the-indices': (r) => {
        const l = r.pick(LET), m = r.int(2, 9), k = r.int(3, 9);
        return { q: `Simplify ${pw(l, m)} × ${pw(l, k)}`, lines: [maybe(r, `Both powers have the base ${l}`), [`The new index is ${m} × ${k} = ${m * k}`], `The answer is ${pw(l, m * k)}`], got: pw(l, m * k), a: pw(l, m + k), why: `Add the indices. For example, ${l}^2 × ${l}^3 = (${l} × ${l}) × (${l} × ${l} × ${l}) = ${l}^5.`, fix: [`The new index is ${m} + ${k} = ${m + k}`, `The answer is ${pw(l, m + k)}`] };
      },
      'changed-the-base': (r) => {
        const g = r.pick([2, 3, 4, 5, 6, 7, 10]), m = r.int(2, 8), k = r.int(2, 8), L = [`${m} + ${k} = ${m + k}, so the index is ${m + k}`, [`${g} × ${g} = ${g * g}, so the base is ${g * g}`]];
        return { q: `Write ${pw(g, m)} × ${pw(g, k)} as a single power of ${g}.`, lines: [...(r.chance(0.5) ? L : [L[1], L[0]]), `The answer is ${pw(g * g, m + k)}`], got: pw(g * g, m + k), a: pw(g, m + k), why: `The base does not change, because every number being multiplied is still ${g}.`, fix: [`The base stays as ${g}`, `The answer is ${pw(g, m + k)}`] };
      },
      'letter-has-index-0': (r) => {
        const l = r.pick(LET), m = r.int(2, 9), k = r.int(2, 9);
        return { q: `Simplify ${pw(l, m)} × ${l} × ${pw(l, k)}`, lines: [maybe(r, 'The bases are the same, so add the indices'), [`${l} on its own has index 0`], `${m} + 0 + ${k} = ${m + k}`, `The answer is ${pw(l, m + k)}`], got: pw(l, m + k), a: pw(l, m + k + 1), why: `${l} on its own is ${l}^1.`, fix: [`${l} on its own has index 1`, `${m} + 1 + ${k} = ${m + k + 1}`, `The answer is ${pw(l, m + k + 1)}`] };
      },
      'added-the-numbers': (r) => {
        const l = r.pick(LET), c = r.int(2, 9), d = r.int(3, 9), m = r.int(2, 7), k = r.int(2, 7), L = [`The new index is ${m} + ${k} = ${m + k}`, [`The number in front is ${c} + ${d} = ${c + d}`]];
        return { q: `Simplify ${c}${pw(l, m)} × ${d}${pw(l, k)}`, lines: [...(r.chance(0.5) ? L : [L[1], L[0]]), `The answer is ${c + d}${pw(l, m + k)}`], got: `${c + d}${pw(l, m + k)}`, a: `${c * d}${pw(l, m + k)}`, why: 'Add the indices, but multiply the numbers in front.', fix: [`The number in front is ${c} × ${d} = ${c * d}`, `The answer is ${c * d}${pw(l, m + k)}`] };
      },
      'joined-different-bases': (r) => {
        const [p, q] = pair(r), m = r.int(2, 6), k = r.int(2, 6), e = r.int(2, 6), t = m + k;
        return { q: `Simplify ${pw(p, m)} × ${pw(q, e)} × ${pw(p, k)}`, lines: [maybe(r, `The powers of ${p} are ${pw(p, m)} and ${pw(p, k)}`), `${pw(p, m)} × ${pw(p, k)} = ${pw(p, t)}`, [`${pw(p, t)} × ${pw(q, e)} = (${p}${q})^{${t + e}}`], maybe(r, `The answer is (${p}${q})^{${t + e}}`)], got: `(${p}${q})^{${t + e}}`, a: `${pw(p, t)}${pw(q, e)}`, why: `${p} and ${q} are different bases, so you cannot add their indices.`, fix: [`${p} and ${q} are different bases`, `The answer is ${pw(p, t)}${pw(q, e)}`] };
      },
    },
  });

  /* ---------- 7.03.11 Dividing powers ---------- */
  play('7.03.11', {
    quick: {
      'subtract-the-indices': (r) => {
        const l = r.pick(LET), k = r.int(2, 6), mult = r.chance(0.6), v = mult ? k * r.int(1, 4) : r.int(2, 9), m = k + v; if (m > 15 || m / k === v || (!mult && m % k === 0)) return null;
        return { q: `Simplify ${pw(l, m)} ÷ ${pw(l, k)}`, a: pw(l, v), x: two(r, pw(l, v), [...(mult ? [['divided-the-indices', pw(l, m / k), `This divides ${m} by ${k}. Subtract the indices.`]] : []), ['added-the-indices', pw(l, m + k), 'You add the indices when you multiply. Here you divide, so subtract.'], ...(m * k <= 36 ? [['multiplied-the-indices', pw(l, m * k), `This multiplies ${m} and ${k}. Subtract the indices.`]] : [])]), why: `The bases are the same, so subtract the indices: ${m} − ${k} = ${v}.` };
      },
      'numbers-in-front': (r) => {
        const l = r.pick(LET), d = r.int(2, 6), q = r.int(2, 7), k = r.int(2, 5), v = r.int(2, 7), m = k + v, a = `${q}${pw(l, v)}`; if (d * q - d === q || m / k === v) return null;
        return { q: `Simplify ${d * q}${pw(l, m)} ÷ ${d}${pw(l, k)}`, a, x: two(r, a, [['subtracted-the-numbers', `${d * q - d}${pw(l, v)}`, `Divide the numbers in front: ${d * q} ÷ ${d}.`], ...(m % k ? [] : [['divided-the-indices', `${q}${pw(l, m / k)}`, `This divides ${m} by ${k}. Subtract the indices.`]]), ['added-the-indices', `${q}${pw(l, m + k)}`, 'Here you divide, so subtract the indices.']]), why: `${d * q} ÷ ${d} = ${q} and ${m} − ${k} = ${v}.` };
      },
      'product-on-top': (r) => {
        const l = r.pick(LET), p = r.int(2, 8), q = r.int(2, 8), s = r.int(2, 6), v = p + q - s, a = pw(l, v); if (v < 2 || p * q - s === v) return null;
        return { q: `Simplify {${pw(l, p)} × ${pw(l, q)}|${pw(l, s)}}`, a, x: two(r, a, [...(p * q - s <= 30 ? [['multiplied-the-indices-on-top', pw(l, p * q - s), `On the top, add the indices: ${p} + ${q}.`]] : []), ['forgot-to-divide', pw(l, p + q), `This is only the top. Then divide by ${pw(l, s)}.`], ['added-all-the-indices', pw(l, p + q + s), `Subtract ${s}, because you divide by ${pw(l, s)}.`], ...((p + q) % s ? [] : [['divided-the-indices', pw(l, (p + q) / s), `This divides ${p + q} by ${s}. Subtract the indices.`]])]), why: `Top: ${pw(l, p + q)}. Then ${p + q} − ${s} = ${v}.` };
      },
      'same-power': (r) => {
        const num = r.chance(0.5), l = num ? String(r.int(2, 9)) : r.pick(LET), m = r.int(3, 9), c = r.int(2, 9), t = r.pick([0, 0, 1, 1, 2]), P = pw(l, m), one = `${P} ÷ ${P} is 1, not 0.`;
        const [q, a, list, end] = t === 0 ? [`${c} × ${P} ÷ ${P}`, String(c), [['answer-0', '0', one], ['added-1', String(c + 1), `${P} ÷ ${P} = 1. Then multiply ${c} by 1. This adds 1.`], num ? ['forgot-the-power', String(c * +l), `The powers cancel completely, so no ${l} is left.`] : ['left-a-letter', `${c}${l}`, `The powers cancel completely, so no ${l} is left.`]], ` Then ${c} × 1 = ${c}.`]
        : t === 1 ? [`${P} ÷ ${P} + ${c}`, String(c + 1), [['answer-0', String(c), one], ['left-the-base', num ? String(+l + c) : `${l} + ${c}`, `${m} − ${m} = 0, so ${P} ÷ ${P} is ${l}^0, not ${l}^1.`]], ` Then 1 + ${c} = ${c + 1}.`]
        : [`${P} ÷ ${P}`, '1', [['answer-0', '0', 'A power divided by itself is 1, not 0.'], ['left-the-base', l, `${m} − ${m} = 0, so this is ${l}^0, not ${l}^1.`], ...(num ? [] : [['doubled-the-index', pw(l, 2 * m), 'Here you divide, so subtract the indices.']])], ''];
        return { q: `Work out ${q}`, a, x: two(r, a, list), why: `${P} ÷ ${P} = ${l}^0 = 1.${end}` };
      },
      'number-base': (r) => {
        const g = r.pick([2, 3, 5, 6, 7, 10]), k = r.int(2, 6), v = r.chance(0.5) ? k * r.int(1, 3) : r.int(2, 8), m = k + v, a = pw(g, v); if (m / k === v || v < 2) return null;
        return { q: `Write ${pw(g, m)} ÷ ${pw(g, k)} as a single power.`, a, x: two(r, a, [['divided-the-bases', pw(1, v), `The base stays as ${g}. Only the indices change.`], ['added-the-indices', pw(g, m + k), 'Here you divide, so subtract the indices.'], ...(m % k ? [] : [['divided-the-indices', pw(g, m / k), `This divides ${m} by ${k}. Subtract the indices.`]])]), why: `The base stays as ${g}. Subtract the indices: ${m} − ${k} = ${v}.` };
      },
      'two-letters': (r) => {
        const [p, q] = pair(r), k = r.int(2, 4), v = r.int(2, 6), m = k + v, w = r.int(2, 6), a = `${pw(p, v)}${pw(q, w)}`; if (m / k === v) return null;
        return { q: `Simplify {${pw(p, m)}${pw(q, w + 1)}|${pw(p, k)}${q}}`, a, x: two(r, a, [['counted-the-letter-as-0', `${pw(p, v)}${pw(q, w + 1)}`, `The ${q} on the bottom is ${q}^1, so subtract 1.`], ['lost-the-letter', pw(p, v), `${pw(q, w + 1)} ÷ ${q} = ${pw(q, w)}, so ${q} does not disappear.`], ...(m % k ? [] : [['divided-the-indices', `${pw(p, m / k)}${pw(q, w)}`, `This divides ${m} by ${k}. Subtract the indices.`]])]), why: `${p}: ${m} − ${k} = ${v}. ${q}: ${w + 1} − 1 = ${w}.` };
      },
      'missing-index': (r) => {
        const l = r.pick(LET), v = r.int(2, 8), s = r.int(2, 8), t = v + s, a = String(v); if (t / s === v || v === s) return null;
        return { q: `Find the missing index.\n${pw(l, t)} ÷ ${l}^☐ = ${pw(l, s)}`, a, x: two(r, a, [['added-the-indices', String(t + s), `${t} − ${t + s} is not ${s}. Work out ${t} − ${s}.`], ['copied-the-answer', String(s), `${t} − ${s} = ${v}, so this gives ${pw(l, v)}.`], ...(t % s ? [] : [['divided-the-indices', String(t / s), `The indices are subtracted, not divided. Work out ${t} − ${s}.`]])]), why: `${t} − ☐ = ${s}, so the missing index is ${v}.` };
      },
    },
    spot: {
      'divided-the-indices': (r) => {
        const l = r.pick(LET), k = r.int(2, 4), w = r.int(2, 5), m = k * w; if (m - k === w) return null;
        return { q: `Simplify ${pw(l, m)} ÷ ${pw(l, k)}`, lines: [maybe(r, `Both powers have the base ${l}`), [`The new index is ${m} ÷ ${k} = ${w}`], `The answer is ${pw(l, w)}`], got: pw(l, w), a: pw(l, m - k), why: `Each ${l} on the bottom cancels one on the top, so subtract the indices.`, fix: [`The new index is ${m} − ${k} = ${m - k}`, `The answer is ${pw(l, m - k)}`] };
      },
      'divided-the-bases': (r) => {
        const g = r.pick([2, 3, 4, 5, 6, 7, 10]), k = r.int(2, 6), v = r.int(2, 7), m = k + v, L = [`${m} − ${k} = ${v}, so the index is ${v}`, [`${g} ÷ ${g} = 1, so the base is 1`]];
        return { q: `Write ${pw(g, m)} ÷ ${pw(g, k)} as a single power of ${g}.`, lines: [...(r.chance(0.5) ? L : [L[1], L[0]]), `The answer is ${pw(1, v)}`], got: pw(1, v), a: pw(g, v), why: `The base does not change. ${k} of the ${g}s on the top cancel, and the rest are left.`, fix: [`The base stays as ${g}`, `The answer is ${pw(g, v)}`] };
      },
      'power-0-is-0': (r) => {
        const g = r.int(2, 9), m = r.int(3, 9), c = r.int(2, 15);
        return { q: `Work out ${pw(g, m)} ÷ ${pw(g, m)} + ${c}`, lines: [`${pw(g, m)} ÷ ${pw(g, m)} = ${g}^0`, [`${g}^0 = 0`], `0 + ${c} = ${c}`], got: `= ${c}`, a: `= ${c + 1}`, why: 'A power divided by itself is 1, so the power 0 gives 1.', fix: [`${g}^0 = 1`, `1 + ${c} = ${c + 1}`] };
      },
      'multiplied-the-top': (r) => {
        const l = r.pick(LET), p = r.int(2, 6), q = r.int(3, 6), s = r.int(2, 4), g = p * q - s, v = p + q - s;
        return { q: `Simplify {${pw(l, p)} × ${pw(l, q)}|${pw(l, s)}}`, lines: [maybe(r, 'Work out the top first'), [`${pw(l, p)} × ${pw(l, q)} = ${pw(l, p * q)}`], maybe(r, `${p * q} − ${s} = ${g}`), `${pw(l, p * q)} ÷ ${pw(l, s)} = ${pw(l, g)}`], got: `= ${pw(l, g)}`, a: `= ${pw(l, v)}`, why: 'Add the indices when you multiply powers.', fix: [`${pw(l, p)} × ${pw(l, q)} = ${pw(l, p + q)}`, `${pw(l, p + q)} ÷ ${pw(l, s)} = ${pw(l, v)}`] };
      },
      'subtracted-the-numbers': (r) => {
        const l = r.pick(LET), d = r.int(2, 7), q = r.int(3, 8), k = r.int(2, 5), v = r.int(2, 7), m = k + v, L = [`The new index is ${m} − ${k} = ${v}`, [`The number in front is ${d * q} − ${d} = ${d * q - d}`]];
        return { q: `Simplify ${d * q}${pw(l, m)} ÷ ${d}${pw(l, k)}`, lines: [...(r.chance(0.5) ? L : [L[1], L[0]]), `The answer is ${d * q - d}${pw(l, v)}`], got: `${d * q - d}${pw(l, v)}`, a: `${q}${pw(l, v)}`, why: 'Subtract the indices, but divide the numbers in front.', fix: [`The number in front is ${d * q} ÷ ${d} = ${q}`, `The answer is ${q}${pw(l, v)}`] };
      },
    },
  });

  /* ---------- 7.03.12 Powers of powers ---------- */
  play('7.03.12', {
    quick: {
      'multiply-the-indices': (r) => {
        const l = r.pick(LET), m = r.int(2, 9), k = r.int(2, 6), a = pw(l, m * k); if ((m === 2 && k === 2) || m ** k === m * k) return null;
        return { q: `Simplify (${pw(l, m)})^${k}`, a, x: two(r, a, [['added-the-indices', pw(l, m + k), `This is ${pw(l, m)} × ${pw(l, k)}. For a power of a power, multiply.`], ...(m ** k < 100 ? [['raised-the-index', pw(l, m ** k), `This works out ${m}^${k}. Multiply ${m} by ${k}.`]] : []), ['put-the-power-in-front', `${k}${pw(l, m)}`, `This means ${k} × ${pw(l, m)}. The power means ${pw(l, m)} is multiplied by itself.`]]), why: `Multiply the indices: ${m} × ${k} = ${m * k}.` };
      },
      'number-in-the-bracket': (r) => {
        const l = r.pick(LET), c = r.int(2, 9), p = r.int(3, 9), a = `${c * c}${pw(l, 2 * p)}`;
        return { q: `Simplify (${c}${pw(l, p)})^2`, a, x: two(r, a, [['did-not-square-the-number', `${c}${pw(l, 2 * p)}`, `Square the ${c} as well.`], ...(c > 2 ? [['doubled-the-number', `${2 * c}${pw(l, 2 * p)}`, `${c}^2 = ${c} × ${c}, not ${c} × 2.`]] : []), ['added-the-indices', `${c * c}${pw(l, p + 2)}`, `(${pw(l, p)})^2 = ${pw(l, 2 * p)}. Multiply the indices.`]]), why: `${c}^2 = ${c * c} and (${pw(l, p)})^2 = ${pw(l, 2 * p)}.` };
      },
      'power-then-multiply': (r) => {
        const g = r.pick([2, 3, 5, 7]), m = r.int(2, 5), k = r.int(2, 4), e = r.int(2, 7), v = m * k + e, a = pw(g, v); if ((m === 2 && k === 2) || m * k * e === v) return null;
        return { q: `Write (${pw(g, m)})^${k} × ${pw(g, e)} as a single power.`, a, x: two(r, a, [['added-all-the-indices', pw(g, m + k + e), `For (${pw(g, m)})^${k}, multiply the indices: ${m} × ${k}.`], ['multiplied-all-the-indices', pw(g, m * k * e), `${pw(g, m * k)} × ${pw(g, e)} is a multiplication, so add ${m * k} and ${e}.`], ['multiplied-the-bases', pw(g * g, v), `The base stays as ${g}. Only the indices change.`]]), why: `(${pw(g, m)})^${k} = ${pw(g, m * k)}. Then ${m * k} + ${e} = ${v}.` };
      },
      'power-then-divide': (r) => {
        const l = r.pick(LET), m = r.int(2, 6), k = r.int(2, 5), e = r.int(2, 8), v = m * k - e, a = pw(l, v), s = m + k - e; if (v < 2 || (m === 2 && k === 2)) return null;
        return { q: `Simplify {(${pw(l, m)})^${k}|${pw(l, e)}}`, a, x: two(r, a, [...(s > 0 ? [['added-the-indices-on-top', pw(l, s), `On the top, multiply the indices: ${m} × ${k}.`]] : []), ['forgot-to-divide', pw(l, m * k), `This is only the top. Then divide by ${pw(l, e)}.`], ['added-at-the-end', pw(l, m * k + e), `The fraction line means divide, so subtract ${e}.`]]), why: `Top: ${pw(l, m * k)}. Then ${m * k} − ${e} = ${v}.` };
      },
      'two-letters-in-the-bracket': (r) => {
        const [p, q] = pair(r), k = r.pick([2, 3]), c = r.int(2, k === 3 ? 4 : 7), m = r.int(2, 6), C = c ** k, a = `${C}${pw(p, m * k)}${pw(q, k)}`; if (m === 2 && k === 2) return null;
        return { q: `Simplify (${c}${pw(p, m)}${q})^${k}`, a, x: two(r, a, [['missed-the-last-letter', `${C}${pw(p, m * k)}${q}`, `The ${q} is in the bracket too, so it becomes ${pw(q, k)}.`], ['missed-the-number', `${c}${pw(p, m * k)}${pw(q, k)}`, `The ${c} is in the bracket too, so it becomes ${c}^${k} = ${C}.`], ['added-the-indices', `${C}${pw(p, m + k)}${pw(q, k)}`, `(${pw(p, m)})^${k} = ${pw(p, m * k)}. Multiply the indices.`], ...(c * k !== C ? [['multiplied-the-number', `${c * k}${pw(p, m * k)}${pw(q, k)}`, `${c}^${k} = ${C}. This is ${c} × ${k}.`]] : [])]), why: `${c}^${k} = ${C}, (${pw(p, m)})^${k} = ${pw(p, m * k)}, and ${q} becomes ${pw(q, k)}.` };
      },
      'missing-index': (r) => {
        const l = r.pick(LET), k = r.int(2, 6), v = r.int(2, 9), t = k * v, a = String(v); if (t - k === v) return null;
        return { q: `Find the missing index.\n(${l}^☐)^${k} = ${pw(l, t)}`, a, x: two(r, a, [['subtracted-the-indices', String(t - k), `The indices are multiplied, not added. Work out ${t} ÷ ${k}.`], ['copied-the-total', String(t), `${t} × ${k} is not ${t}. Work out ${t} ÷ ${k}.`], ...(k !== v ? [['copied-the-other-index', String(k), `${k} × ${k} is not ${t}. Work out ${t} ÷ ${k}.`]] : [])]), why: `☐ × ${k} = ${t}, so the missing index is ${v}.` };
      },
    },
    spot: {
      'added-the-indices': (r) => {
        const l = r.pick(LET), m = r.int(3, 9), k = r.int(2, 6);
        return { q: `Simplify (${pw(l, m)})^${k}`, lines: [maybe(r, `The base is ${l}`), [`The new index is ${m} + ${k} = ${m + k}`], `The answer is ${pw(l, m + k)}`], got: pw(l, m + k), a: pw(l, m * k), why: `(${pw(l, m)})^${k} means ${pw(l, m)} is multiplied by itself, so multiply the indices.`, fix: [`The new index is ${m} × ${k} = ${m * k}`, `The answer is ${pw(l, m * k)}`] };
      },
      'did-not-square-the-number': (r) => {
        const l = r.pick(LET), c = r.int(2, 9), p = r.int(2, 9), L = [`(${pw(l, p)})^2 = ${pw(l, 2 * p)}`, [`The ${c} does not change`]];
        return { q: `Simplify (${c}${pw(l, p)})^2`, lines: [...(r.chance(0.5) ? L : [L[1], L[0]]), `The answer is ${c}${pw(l, 2 * p)}`], got: `is ${c}${pw(l, 2 * p)}`, a: `is ${c * c}${pw(l, 2 * p)}`, why: `The ${c} is inside the bracket, so it is squared too.`, fix: [`${c}^2 = ${c * c}`, `The answer is ${c * c}${pw(l, 2 * p)}`] };
      },
      'doubled-the-number': (r) => {
        const l = r.pick(LET), c = r.int(3, 9), p = r.int(2, 9), L = [[`${c}^2 = ${2 * c}`], `(${pw(l, p)})^2 = ${pw(l, 2 * p)}`];
        return { q: `Simplify (${c}${pw(l, p)})^2`, lines: [maybe(r, 'Square both parts of the bracket'), ...(r.chance(0.5) ? L : [L[1], L[0]]), `The answer is ${2 * c}${pw(l, 2 * p)}`], got: `${2 * c}${pw(l, 2 * p)}`, a: `${c * c}${pw(l, 2 * p)}`, why: `${c}^2 means ${c} × ${c}, not ${c} × 2.`, fix: [`${c}^2 = ${c * c}`, `The answer is ${c * c}${pw(l, 2 * p)}`] };
      },
      'multiplied-at-the-end': (r) => {
        const g = r.pick([2, 3, 5, 7]), m = r.int(2, 4), k = r.int(2, 4), e = r.int(2, 6), P = m * k; if (P * e === P + e) return null;
        return { q: `Write (${pw(g, m)})^${k} × ${pw(g, e)} as a single power of ${g}.`, lines: [`(${pw(g, m)})^${k} = ${pw(g, P)}`, [`${pw(g, P)} × ${pw(g, e)} = ${pw(g, P * e)}`], maybe(r, `The answer is ${pw(g, P * e)}`)], got: pw(g, P * e), a: pw(g, P + e), why: 'Multiply the indices for a power of a power. Add them when you multiply two powers.', fix: [`${P} + ${e} = ${P + e}`, `The answer is ${pw(g, P + e)}`] };
      },
      'divided-at-the-end': (r) => {
        const l = r.pick(LET), m = r.int(2, 6), k = r.int(2, 5), P = m * k, e = r.pick([2, 3, 4, 5]); if (P % e || P / e < 2 || P / e === P - e) return null;
        return { q: `Simplify {(${pw(l, m)})^${k}|${pw(l, e)}}`, lines: [maybe(r, 'Work out the top first'), `(${pw(l, m)})^${k} = ${pw(l, P)}`, [`${pw(l, P)} ÷ ${pw(l, e)} = ${pw(l, P / e)}`], maybe(r, `The answer is ${pw(l, P / e)}`)], got: pw(l, P / e), a: pw(l, P - e), why: 'Subtract the indices when you divide powers.', fix: [`${P} − ${e} = ${P - e}`, `The answer is ${pw(l, P - e)}`] };
      },
    },
  });
})();
