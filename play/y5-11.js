/* Quick test and Spot the mistake · Year 5 · Unit 5.11 BIDMAS */
(function () {
  const { play, maybe, fmt: F } = RS;
  const n = F.n, deg = (v) => n(v) + ' °C';
  const ds = (v) => `${v} degree${v === 1 ? '' : 's'}`;

  /* ---------- 5.11.01 Order of operations ---------- */
  play('5.11.01', {
    quick: {
      'multiply-first': (r) => {
        const d = r.int(2, 6), e = r.int(2, 6), f = d * e + r.int(5, 15), g = r.int(2, 9), P = d * e; if (f - P - g < 0) return null;
        return { q: `Work out ${f} − ${d} × ${e} + ${g}.`, a: String(f - P + g),
          x: [['left-to-right', String((f - d) * e + g), `This does ${f} − ${d} first. × comes before −.`], ['add-before-subtract', String(f - P - g), `This does ${P} + ${g} before the −. + and − are equal partners, so work left to right.`]],
          why: `× first: ${d} × ${e} = ${P}. Then left to right: ${f} − ${P} = ${f - P}, and ${f - P} + ${g} = ${f - P + g}.` };
      },
      'divide-then-multiply': (r) => {
        const q = r.int(2, 5), s = r.int(2, 4), m = r.int(1, 4), p = q * s * m, a = q * r.int(1, 5); if (p > 60) return null;
        return { q: `Work out ${a} + ${p} ÷ ${q} × ${s}.`, a: String(a + (p / q) * s),
          x: [['multiply-before-divide', String(a + m), `This does ${q} × ${s} first. ÷ and × are equal partners, so work left to right.`], ['left-to-right', String(((a + p) / q) * s), `This does ${a} + ${p} first. ÷ and × come before +.`]],
          why: `÷ and × first, left to right: ${p} ÷ ${q} = ${p / q}, then ${p / q} × ${s} = ${(p / q) * s}. Then ${a} + ${(p / q) * s} = ${a + (p / q) * s}.` };
      },
      'subtract-then-add': (r) => {
        const b = r.int(3, 9), c = r.int(2, 9), d = r.int(2, 8), a = b + c + d + r.int(0, 12); if (c === d) return null;
        return { q: `Work out ${a} − ${b} + ${c} − ${d}.`, a: String(a - b + c - d),
          x: [['add-before-subtract', String(a - b - c - d), `This does ${b} + ${c} first. + and − are equal partners, so work left to right.`], ['right-to-left', String(a - b - c + d), 'This starts at the right. Work from left to right.']],
          why: `Left to right: ${a} − ${b} = ${a - b}, then ${a - b} + ${c} = ${a - b + c}, then ${a - b + c} − ${d} = ${a - b + c - d}.` };
      },
      'two-products': (r) => {
        const a = r.int(2, 6), b = r.int(2, 6), c = r.int(2, 6), d = r.int(2, 5);
        return { q: `Work out ${a} × ${b} + ${c} × ${d}.`, a: String(a * b + c * d),
          x: [['left-to-right', String((a * b + c) * d), `This adds ${c} before doing ${c} × ${d}. Do both multiplications first.`], ['added-first', String(a * (b + c) * d), `This does ${b} + ${c} first. × comes before +.`]],
          why: `Do both multiplications first: ${a} × ${b} = ${a * b} and ${c} × ${d} = ${c * d}. Then ${a * b} + ${c * d} = ${a * b + c * d}.` };
      },
      'first-step': (r) => {
        const q = r.int(2, 6), s = r.int(2, 5), p = q * s * r.int(1, 3), a = p + r.int(5, 20), k = r.pick(['+', '−']); if (p > 60 || q === s) return null;
        return { q: `What do you do **first** in this calculation?\n${a} ${k} ${p} ÷ ${q} × ${s}`, a: `${p} ÷ ${q}`,
          x: [['left-to-right', `${a} ${k} ${p}`, `Do not just start at the left. ÷ and × come before ${k}.`], ['multiply-before-divide', `${q} × ${s}`, '× does not always come before ÷. They are equal partners, so work left to right.']],
          why: `÷ and × come before ${k}. They are equal partners, so start with the one on the left: ${p} ÷ ${q}.` };
      },
    },
    spot: {
      'left-to-right': (r) => {
        const d = r.int(2, 6), e = r.int(2, 6), f = d * e + r.int(2, 12), g = r.int(2, 9), k = f - d;
        return { q: `Work out ${f} − ${d} × ${e} + ${g}.`, lines: [maybe(r, 'There are no brackets or indices'), [`${f} − ${d} × ${e} + ${g} = ${k} × ${e} + ${g}`], `${k} × ${e} = ${k * e}`, `${k * e} + ${g} = ${k * e + g}`], got: String(k * e + g), a: String(f - d * e + g),
          why: `The − was done before the ×. Do ${d} × ${e} first.`, fix: [`${d} × ${e} = ${d * e}`, `${f} − ${d * e} + ${g} = ${f - d * e + g}`] };
      },
      'multiply-before-divide': (r) => {
        const q = r.int(2, 6), s = r.int(2, 5), m = r.int(2, 6), p = q * s * m; if (p > 100) return null;
        return { q: `Work out ${p} ÷ ${q} × ${s}.`, lines: [maybe(r, `${q} × ${s} = ${q * s}`), [`${p} ÷ ${q} × ${s} = ${p} ÷ ${q * s}`], `Answer: ${m}`], got: String(m), a: String((p / q) * s),
          why: 'The × was done before the ÷. They are equal partners, so work from left to right.', fix: [`${p} ÷ ${q} = ${p / q}`, `${p / q} × ${s} = ${(p / q) * s}`] };
      },
      'add-before-subtract': (r) => {
        const b = r.int(3, 9), c = r.int(2, 9), e = r.int(2, 5), k = r.int(2, 5), a = b + c + r.int(k, 15), D = e * k;
        return { q: `Work out ${a} − ${b} + ${c} − ${D} ÷ ${e}.`, lines: [`${D} ÷ ${e} = ${k}`, maybe(r, `So it is ${a} − ${b} + ${c} − ${k}`), [`${a} − ${b} + ${c} = ${a} − ${b + c}`], `${a - b - c} − ${k} = ${a - b - c - k}`], got: String(a - b - c - k), a: String(a - b + c - k),
          why: `${b} + ${c} was done first. + and − are equal partners, so work from left to right.`, fix: [`${a} − ${b} = ${a - b}`, `${a - b} + ${c} = ${a - b + c}`, `${a - b + c} − ${k} = ${a - b + c - k}`] };
      },
      'one-product-then-left-to-right': (r) => {
        const a = r.int(2, 6), b = r.int(2, 6), c = r.int(2, 6), d = r.int(2, 5), P = a * b;
        return { q: `Work out ${a} × ${b} + ${c} × ${d}.`, lines: [`${a} × ${b} = ${P}`, maybe(r, `Now it is ${P} + ${c} × ${d}`), [`${P} + ${c} × ${d} = ${P + c} × ${d}`], `${P + c} × ${d} = ${(P + c) * d}`], got: String((P + c) * d), a: String(P + c * d),
          why: `${P} + ${c} was done too early. Do ${c} × ${d} before the +.`, fix: [`${c} × ${d} = ${c * d}`, `${P} + ${c * d} = ${P + c * d}`] };
      },
      'last-step-wrong-order': (r) => {
        const a = r.int(3, 9), b = r.int(3, 9), d = r.int(2, 6), k = r.int(2, 6), g = r.int(2, 9), P = a * b; if (P - k - g < 1) return null;
        return { q: `Work out ${a} × ${b} − ${d * k} ÷ ${d} + ${g}.`, lines: [`${a} × ${b} = ${P}`, `${d * k} ÷ ${d} = ${k}`, [`${P} − ${k} + ${g} = ${P - k - g}`]], got: String(P - k - g), a: String(P - k + g),
          why: `${k} + ${g} was done first in the last step. Work from left to right, so do ${P} − ${k} first.`, fix: [`${P} − ${k} = ${P - k}`, `${P - k} + ${g} = ${P - k + g}`] };
      },
    },
  });

  /* ---------- 5.11.02 Using brackets ---------- */
  const SPLIT = []; // [total, q, s]: total divides by q, s and q + s
  for (let q = 2; q <= 9; q++) for (let s = 2; s <= 9; s++) if (q !== s) for (let p = q + s; p <= 72; p += q + s) if (p % q === 0 && p % s === 0) SPLIT.push([p, q, s]);
  const val = (a, b, c, d) => ({ plain: a + b * c - d, one: (a + b) * c - d, two: a + b * (c - d) });
  play('5.11.02', {
    quick: {
      'brackets-first': (r) => {
        const a = r.int(2, 9), b = r.int(2, 9), c = r.int(2, 6); if (a === b) return null;
        return { q: `Work out (${a} + ${b}) × ${c}.`, a: String((a + b) * c),
          x: [['ignored-brackets', String(a + b * c), `This does ${b} × ${c} first. The brackets tell you to do ${a} + ${b} first.`], ['multiplied-one-number', String(a * c + b), `This multiplies only the ${a}. The whole bracket is multiplied by ${c}.`]],
          why: `Brackets first: ${a} + ${b} = ${a + b}. Then ${a + b} × ${c} = ${(a + b) * c}.` };
      },
      'order-inside-brackets': (r) => {
        const a = r.int(2, 9), b = r.int(2, 5), c = r.int(2, 5), d = r.int(2, 4), k = a + b * c;
        return { q: `Work out (${a} + ${b} × ${c}) × ${d}.`, a: String(k * d),
          x: [['left-to-right-inside', String((a + b) * c * d), `Inside the brackets this does ${a} + ${b} first. Use BIDMAS inside brackets too.`], ['ignored-brackets', String(a + b * c * d), `This multiplies only ${b} × ${c} by ${d}. Work out the whole bracket first.`]],
          why: `Inside the brackets, × first: ${b} × ${c} = ${b * c}, then ${a} + ${b * c} = ${k}. Then ${k} × ${d} = ${k * d}.` };
      },
      'divide-by-bracket': (r) => {
        const [p, q, s] = r.pick(SPLIT);
        return { q: `Work out ${p} ÷ (${q} + ${s}).`, a: String(p / (q + s)),
          x: [['ignored-brackets', String(p / q + s), `This does ${p} ÷ ${q} first. The brackets tell you to do ${q} + ${s} first.`], ['divided-by-each', String(p / q + p / s), `This divides by ${q} and by ${s} separately. Add them first, then divide once.`]],
          why: `Brackets first: ${q} + ${s} = ${q + s}. Then ${p} ÷ ${q + s} = ${p / (q + s)}.` };
      },
      'do-brackets-matter': (r) => {
        const o = r.pick(['+', '−']), [s, p, q] = r.shuffle([2, 3, 4, 5, 6, 7, 8, 9]), hi = Math.max(p, q), lo = Math.min(p, q), big = s * lo + r.int(1, 9);
        return { q: 'In which calculation do the brackets **change** the answer?', a: `(${hi} ${o} ${lo}) × ${s}`,
          x: [['brackets-round-multiplying-at-end', `${big} ${o} (${lo} × ${s})`, `Without the brackets, ${lo} × ${s} is done first anyway.`], ['brackets-round-multiplying-at-start', `(${hi} × ${s}) ${o} ${lo}`, `Without the brackets, ${hi} × ${s} is done first anyway.`]],
          why: `With brackets, ${hi} ${o} ${lo} is done first. Without them, ${lo} × ${s} would be done first.` };
      },
      'where-to-put-brackets': (r) => {
        const a = r.int(2, 9), b = r.int(2, 6), c = r.int(4, 9), d = r.int(2, c - 1), v = val(a, b, c, d), first = r.chance(0.5); if (v.one === v.two || v.plain === v.two || c - d < 2) return null;
        const A = [`(${a} + ${b}) × ${c} − ${d}`, v.one], B = [`${a} + ${b} × (${c} − ${d})`, v.two], [R, W] = first ? [A, B] : [B, A];
        return { q: `Which of these equals ${R[1]}?`, a: R[0],
          x: [['wrong-place', W[0], `These brackets give ${W[1]}, not ${R[1]}.`], ['brackets-with-no-effect', `${a} + (${b} × ${c}) − ${d}`, `${b} × ${c} is done first anyway, so these brackets change nothing. The answer is ${v.plain}.`]],
          why: first ? `${a} + ${b} = ${a + b}, then ${a + b} × ${c} = ${(a + b) * c}, then ${(a + b) * c} − ${d} = ${v.one}.` : `${c} − ${d} = ${c - d}, then ${b} × ${c - d} = ${b * (c - d)}, then ${a} + ${b * (c - d)} = ${v.two}.` };
      },
      'brackets-for-a-story': (r) => {
        const [A, B, lo, hi] = r.pick([['ticket', 'drink', 4, 9], ['sandwich', 'juice', 3, 6], ['pizza', 'salad', 5, 9], ['notebook', 'pen', 3, 6]]), a = r.int(lo, hi), b = r.int(1, 2), k = r.int(3, 8); if (a === k || b === k) return null;
        return { q: `A ${A} costs £${a} and a ${B} costs £${b}. ${k} friends each buy one ${A} and one ${B}.\nWhich calculation gives the total cost in pounds?`, a: `(${a} + ${b}) × ${k}`,
          x: [['no-brackets', `${a} + ${b} × ${k}`, `Without brackets, only the £${b} is multiplied by ${k}. That pays for only one ${A}.`], ['multiplied-one-number', `${a} × ${k} + ${b}`, `Only the £${a} is multiplied by ${k}. That pays for only one ${B}.`]],
          why: `Each friend spends £${a} + £${b}. Use brackets so that you add first, then multiply by ${k}.` };
      },
    },
    spot: {
      'ignored-brackets': (r) => {
        const a = r.int(2, 9), b = r.int(2, 9), c = r.int(2, 6);
        return { q: `Work out (${a} + ${b}) × ${c}.`, lines: [maybe(r, `${b} × ${c} = ${b * c}`), [`(${a} + ${b}) × ${c} = ${a} + ${b * c}`], `= ${a + b * c}`], got: String(a + b * c), a: String((a + b) * c),
          why: `The brackets were ignored. Do ${a} + ${b} first.`, fix: [`${a} + ${b} = ${a + b}`, `${a + b} × ${c} = ${(a + b) * c}`] };
      },
      'left-to-right-inside': (r) => {
        const a = r.int(2, 9), b = r.int(2, 5), c = r.int(2, 5), d = r.int(2, 4), k = (a + b) * c;
        return { q: `Work out (${a} + ${b} × ${c}) × ${d}.`, lines: [maybe(r, 'Do the brackets first'), [`${a} + ${b} × ${c} = ${a + b} × ${c}`], `${a + b} × ${c} = ${k}`, `${k} × ${d} = ${k * d}`], got: String(k * d), a: String((a + b * c) * d),
          why: `Inside the brackets, the + was done before the ×. Use BIDMAS inside brackets too.`, fix: [`${b} × ${c} = ${b * c}`, `${a} + ${b * c} = ${a + b * c}`, `${a + b * c} × ${d} = ${(a + b * c) * d}`] };
      },
      'do-brackets-matter': (r) => {
        const a = r.int(2, 9), b = r.int(2, 9), c = r.int(2, 9);
        return { q: `Do the brackets in ${a} + (${b} × ${c}) change the answer?`, lines: [`With brackets: ${a} + ${b * c} = ${a + b * c}`, [`Without brackets: ${a} + ${b} × ${c} = ${a + b} × ${c}`], maybe(r, `That is ${(a + b) * c}`), 'Yes, the brackets change the answer'], got: 'Yes', a: 'No',
          why: `Without brackets, ${b} × ${c} is still done first, because × comes before +.`, fix: [`Without brackets: ${a} + ${b * c} = ${a + b * c}`, 'No, the brackets do not change the answer'] };
      },
      'divided-by-each': (r) => {
        const [p, q, s] = r.pick(SPLIT), x = p / q, y = p / s;
        return { q: `Work out ${p} ÷ (${q} + ${s}).`, lines: [[`${p} ÷ (${q} + ${s}) = ${p} ÷ ${q} + ${p} ÷ ${s}`], maybe(r, `${p} ÷ ${q} = ${x} and ${p} ÷ ${s} = ${y}`), `= ${x} + ${y}`, `= ${x + y}`], got: String(x + y), a: String(p / (q + s)),
          why: 'You cannot divide by each number separately. Work out the brackets first, then divide once.', fix: [`${q} + ${s} = ${q + s}`, `${p} ÷ ${q + s} = ${p / (q + s)}`] };
      },
      'missing-brackets': (r) => {
        const a = r.int(2, 6), b = r.int(2, 5), c = r.int(5, 9), d = r.int(2, 4), k = c - d, T = (a + b) * k, v = val(a, b, c, d); if (k < 2 || [v.plain, v.one, v.two, a + (b * c - d)].includes(T)) return null;
        return { q: `Put brackets into ${a} + ${b} × ${c} − ${d} to make ${T}.\nYou can use more than one pair.`, lines: [`(${c} − ${d}) = ${k}`, [`${a} + ${b} × ${k} = ${a + b} × ${k}`], maybe(r, `${a + b} × ${k} = ${T}`), `Answer: ${a} + ${b} × (${c} − ${d})`], got: `${a} + ${b} × (${c} − ${d})`, a: `(${a} + ${b}) × (${c} − ${d})`,
          why: `${a} + ${b} is only done first if it has brackets too. Without them, ${b} × ${k} is done first.`, fix: [`(${a} + ${b}) × (${c} − ${d}) = ${a + b} × ${k} = ${T}`] };
      },
      'multiplied-by-bracket-too-soon': (r) => {
        const q = r.int(2, 6), a = r.int(1, 4), b = r.int(1, 4), s = a + b, m = r.int(1, 5), p = q * s * m; if (p > 90) return null;
        return { q: `Work out ${p} ÷ ${q} × (${a} + ${b}).`, lines: [`Brackets first: ${a} + ${b} = ${s}`, maybe(r, `Now it is ${p} ÷ ${q} × ${s}`), [`${p} ÷ ${q} × ${s} = ${m}`]], got: String(m), a: String(m * s * s),
          why: `The last line does ${q} × ${s} first. After the brackets, do ÷ and × from left to right.`, fix: [`${p} ÷ ${q} = ${p / q}`, `${p / q} × ${s} = ${m * s * s}`] };
      },
    },
  });

  /* ---------- 5.11.03 Squares and cubes ---------- */
  const times = (k, p) => Array(p).fill(k).join(' × ');
  const NUM = { 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight', 9: 'nine', 10: 'ten', 11: 'eleven', 12: 'twelve' };
  play('5.11.03', {
    quick: {
      'value': (r) => {
        const [b, p] = r.pick([[2, 3], [4, 3], [5, 3], [6, 3], [10, 3], [3, 4], [2, 5], [5, 4], [4, 4]]), v = b ** p; if (v > 999) return null;
        return { q: `Work out ${b}^${p}.`, a: String(v),
          x: [['multiplied-by-index', String(b * p), `This is ${b} × ${p}. The index tells you how many ${b}s to multiply together.`], p === 3 && b !== 2 && b < 6 && r.chance(0.6) ? ['swapped-number-and-index', String(p ** b), `This is ${p}^${b}. ${b}^${p} means ${NUM[p]} ${b}s multiplied together.`] : ['one-too-few', String(b ** (p - 1)), `This multiplies only ${NUM[p - 1]} ${b}s together.`]],
          why: `${b}^${p} = ${times(b, p)} = ${v}.` };
      },
      'write-in-index-form': (r) => {
        const k = r.int(2, 9), p = r.int(3, 5); if (k === p || (k === 2 && p === 4)) return null;
        return { q: `Write ${times(k, p)} using index notation.`, a: `${k}^${p}`,
          x: [['swapped-number-and-index', `${p}^${k}`, `This means ${NUM[k] || k} ${p}s multiplied together. The number being multiplied is ${k}.`], ['multiplied-by-index', `${k} × ${p}`, `${k} × ${p} means ${times(k, p).replace(/×/g, '+')}. Here the ${k}s are multiplied, not added.`]],
          why: `The number is ${k}. It appears ${p} times, so the index is ${p}.` };
      },
      'square-or-cube-number': (r) => {
        const cube = r.chance(0.5), b = r.pick([2, 3, 5]), a = r.pick([4, 5, 6, 7, 9, 10, 11, 12]);
        if (cube && a === 9) return null; // 9 × 3 = 27 is a cube number too
        if (cube) return { q: 'Which of these is a **cube** number?', a: String(b ** 3),
          x: [['multiplied-by-index', String(a * 3), `${a * 3} = ${a} × 3. A cube number is a number × itself × itself.`], ['square-and-cube-swapped', String(a * a), `${a * a} = ${a} × ${a}, so it is a square number.`]],
          why: `${b}^3 = ${times(b, 3)} = ${b ** 3}.` };
        const c = r.pick([4, 5, 6, 7, 9, 10, 11, 12]); if (c === a) return null;
        return { q: 'Which of these is a **square** number?', a: String(a * a),
          x: [['multiplied-by-index', String(c * 2), `${c * 2} = ${c} × 2. A square number is a number × itself.`], ['square-and-cube-swapped', String(b ** 3), `${b ** 3} = ${times(b, 3)}, so it is a cube number.`]],
          why: `${a}^2 = ${a} × ${a} = ${a * a}.` };
      },
      'power-before-multiplying': (r) => {
        const a = r.int(2, 5), b = r.int(3, 6); if (a * b > 20) return null;
        return { q: `Work out ${a} × ${b}^2.`, a: String(a * b * b),
          x: [['multiplied-before-power', String((a * b) ** 2), `This does ${a} × ${b} first. Indices come before ×.`], ['multiplied-by-index', String(a * b * 2), `This uses ${b} × 2. ${b}^2 means ${b} × ${b}.`]],
          why: `Indices first: ${b}^2 = ${b * b}. Then ${a} × ${b * b} = ${a * b * b}.` };
      },
      'square-and-cube-together': (r) => {
        const add = r.chance(0.5), p = r.int(5, 10), q = r.int(2, 4), s = add ? 1 : -1, o = add ? '+' : '−'; if (!add && (p * p <= q ** 3 || 2 * p <= 3 * q)) return null;
        return { q: `Work out ${p}^2 ${o} ${q}^3.`, a: String(p * p + s * q ** 3),
          x: [['multiplied-by-index', String(2 * p + s * 3 * q), `This uses ${p} × 2 and ${q} × 3. The index is not a number to multiply by.`], ['squared-both', String(p * p + s * q * q), `This uses ${q}^2 = ${q * q}. ${q}^3 means ${times(q, 3)}.`]],
          why: `${p}^2 = ${p * p} and ${q}^3 = ${q ** 3}. Then ${p * p} ${o} ${q ** 3} = ${p * p + s * q ** 3}.` };
      },
      'bracket-squared': (r) => {
        const a = r.int(2, 6), b = r.int(2, 6), s = a + b; if (a === b) return null;
        return { q: `Work out (${a} + ${b})^2.`, a: String(s * s),
          x: [['squared-each-number', String(a * a + b * b), `This squares ${a} and ${b} separately. Brackets come first, so add first.`], ['multiplied-by-index', String(2 * s), `This is ${s} × 2. Squared means ${s} × ${s}.`]],
          why: `Brackets first: ${a} + ${b} = ${s}. Then ${s}^2 = ${s} × ${s} = ${s * s}.` };
      },
    },
    spot: {
      'square-as-double': (r) => {
        const a = r.int(4, 10), b = r.int(2, 4), B = b ** 3, two = r.shuffle([[`${a}^2 = ${2 * a}`], `${b}^3 = ${B}`]);
        return { q: `Work out ${a}^2 + ${b}^3.`, lines: [maybe(r, 'Do the indices first'), ...two, `${2 * a} + ${B} = ${2 * a + B}`], got: String(2 * a + B), a: String(a * a + B),
          why: `${2 * a} is ${a} × 2. Squared means ${a} × ${a}.`, fix: [`${a}^2 = ${a} × ${a} = ${a * a}`, `${a * a} + ${B} = ${a * a + B}`] };
      },
      'cube-as-times-three': (r) => {
        const p = r.int(6, 12), q = r.int(2, 4), Q = q ** 3; if (p * p <= Q) return null;
        return { q: `Work out ${p}^2 − ${q}^3.`, lines: [`${p}^2 = ${p} × ${p} = ${p * p}`, [`${q}^3 = ${q} + ${q} + ${q} = ${3 * q}`], `${p * p} − ${3 * q} = ${p * p - 3 * q}`], got: String(p * p - 3 * q), a: String(p * p - Q),
          why: `The three ${q}s were added. Cubed means multiply them: ${times(q, 3)}.`, fix: [`${q}^3 = ${times(q, 3)} = ${Q}`, `${p * p} − ${Q} = ${p * p - Q}`] };
      },
      'multiplied-before-power': (r) => {
        const a = r.int(2, 5), b = r.int(2, 5), m = a * b; if (m > 12) return null;
        return { q: `Work out ${a} × ${b}^2.`, lines: [maybe(r, `${a} × ${b} = ${m}`), [`${a} × ${b}^2 = ${m}^2`], `${m}^2 = ${m * m}`], got: String(m * m), a: String(a * b * b),
          why: `Only the ${b} is squared. Indices come before × in BIDMAS.`, fix: [`${b}^2 = ${b * b}`, `${a} × ${b * b} = ${a * b * b}`] };
      },
      'squared-each-number': (r) => {
        const a = r.int(2, 7), b = r.int(2, 7), s = a + b, A = a * a, B = b * b; if (s > 12) return null;
        return { q: `Work out (${a} + ${b})^2.`, lines: [[`(${a} + ${b})^2 = ${a}^2 + ${b}^2`], maybe(r, `${a}^2 = ${A} and ${b}^2 = ${B}`), `${A} + ${B} = ${A + B}`], got: String(A + B), a: String(s * s),
          why: 'Each number was squared separately. Brackets come first, so add before you square.', fix: [`${a} + ${b} = ${s}`, `${s}^2 = ${s * s}`] };
      },
      'wrong-order-after-powers': (r) => {
        const a = r.int(2, 7), b = r.int(2, 3), c = r.int(2, 5), A = a * a, B = b ** 3, S = A + B;
        return { q: `Work out ${a}^2 + ${b}^3 × ${c}.`, lines: [`${a}^2 = ${A} and ${b}^3 = ${B}`, maybe(r, `Now it is ${A} + ${B} × ${c}`), [`${A} + ${B} × ${c} = ${S} × ${c}`], `= ${S * c}`], got: String(S * c), a: String(A + B * c),
          why: `The indices are right, but then the + was done before the ×.`, fix: [`${B} × ${c} = ${B * c}`, `${A} + ${B * c} = ${A + B * c}`] };
      },
      'swapped-number-and-index': (r) => {
        const k = r.int(2, 9), p = r.int(3, 5); if (k === p || (k === 2 && p === 4)) return null;
        return { q: `Write ${times(k, p)} using index notation.`, lines: [`${k} appears ${p} times`, maybe(r, 'So we need a big number and a small raised number'), [`The big number is ${p} and the index is ${k}`], `Answer: ${p}^${k}`], got: `${p}^${k}`, a: `${k}^${p}`,
          why: `They are the wrong way round. The index tells you how many times the number appears.`, fix: [`The big number is ${k} and the index is ${p}`, `Answer: ${k}^${p}`] };
      },
    },
  });

  /* ---------- 5.11.04 Negative numbers and temperature ---------- */
  /** thermometer on its side from −30 to 10 with a mark every 2 degrees and an arrow at v */
  const thermo = (v) => ({ w: 90, h: 24, alt: 'Temperature scale from −30 °C to 10 °C. The labels go up in tens. There are 5 equal spaces between one label and the next. An arrow points to a mark below zero.',
    draw: (d) => {
      const X = (t) => 5 + (t + 30) * 2;
      d.line(X(-30), 14, X(10), 14, { w: 0.5 });
      for (let t = -30; t <= 10; t += 2) d.line(X(t), 14, X(t), t % 10 ? 11.8 : 10.5);
      for (let t = -30; t <= 10; t += 10) d.text(n(t), X(t), 18, { size: 9 });
      d.text('°C', X(10) + 3, 22.5, { size: 8 });
      d.line(X(v), 1, X(v), 9.4, { color: d.col, w: 0.6 }); d.poly([[X(v) - 1.3, 7.2], [X(v), 9.8], [X(v) + 1.3, 7.2]], { color: d.col, fill: d.col });
    } });
  play('5.11.04', {
    quick: {
      'difference-across-zero': (r) => {
        const a = r.int(3, 12), b = r.int(2, 11); if (Math.abs(a - b) < 1) return null;
        return { q: `What is the difference between ${deg(a)} and ${deg(-b)}?`, a: ds(a + b),
          x: [['took-away-across-zero', ds(Math.abs(a - b)), 'The temperatures are on opposite sides of zero, so add the two distances.'], ['counted-marks', ds(a + b + 1), 'This is one too many. Count the jumps, not the numbers you land on.']],
          why: `From ${a} to 0 is ${ds(a)}, and from 0 to ${n(-b)} is ${ds(b)}. ${a} + ${b} = ${a + b}.` };
      },
      'difference-below-zero': (r) => {
        const p = r.int(2, 15), q = r.int(2, 15), lo = Math.min(p, q), hi = Math.max(p, q); if (hi - lo < 2) return null;
        return { q: `What is the difference between ${deg(-p)} and ${deg(-q)}?`, a: ds(hi - lo),
          x: [['added-same-side', ds(p + q), 'Add the distances only when the temperatures are on opposite sides of zero. These are both below zero.'], ['counted-marks', ds(hi - lo + 1), 'This is one too many. Count the jumps, not the numbers you land on.']],
          why: `Both are below zero, so take away: ${hi} − ${lo} = ${hi - lo}.` };
      },
      'temperature-rises': (r) => {
        const c = r.int(3, 9), k = r.int(2, 14), v = k - c; if (Math.abs(v) < 1) return null;
        return { q: `The temperature is ${deg(-c)}. It rises by ${ds(k)}.\nWhat is the new temperature?`, a: deg(v),
          x: [['moved-wrong-way', deg(-c - k), 'This moves down. A rise moves up the number line.'], v > 0 ? ['wrong-side-of-zero', deg(-v), 'The temperature goes past zero, so the answer is positive.'] : ['lost-minus-sign', deg(-v), 'The temperature has not reached zero yet, so the answer is still negative.']],
          why: v > 0 ? `${ds(c)} up to 0, then ${v} more. The new temperature is ${deg(v)}.` : `Move up ${k} from ${n(-c)}. It is still ${ds(-v)} below zero, so it is ${deg(v)}.` };
      },
      'temperature-falls': (r) => {
        const a = r.int(2, 9), x = r.int(a + 1, a + 11);
        return { q: `The temperature is ${deg(a)}. It falls by ${ds(x)}.\nWhat is the new temperature?`, a: deg(a - x),
          x: [['lost-minus-sign', deg(x - a), 'It falls past zero, so the new temperature is negative.'], ['moved-wrong-way', deg(a + x), 'This moves up. A fall moves down the number line.']],
          why: `${ds(a)} down to 0, then ${x - a} more below zero. The new temperature is ${deg(a - x)}.` };
      },
      'order-coldest-first': (r) => {
        const [lo, mid, hi] = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]).slice(0, 3).sort((x, y) => x - y), L = (l) => l.map(deg).join(',  ');
        return { q: `Which list is in order, **coldest first**?`, a: L([-hi, -lo, mid]),
          x: [['negatives-in-digit-order', L([-lo, -hi, mid]), `${deg(-hi)} is further below zero than ${deg(-lo)}, so ${deg(-hi)} is colder.`], ['ignored-minus-signs', L([-lo, mid, -hi]), 'This order ignores the minus signs. Temperatures below zero are colder than temperatures above zero.']],
          why: `The further below zero, the colder it is. So ${deg(-hi)} is the coldest and ${deg(mid)} is the hottest.` };
      },
      'read-the-scale': (r) => {
        const T = r.pick([0, 10, 20]), m = r.pick([1, 2, 3, 4]), v = -(T + 2 * m), wrong = -(T + 10 + 2 * (5 - m)); 
        return { q: 'What temperature does the arrow show?', a: deg(v), diagram: thermo(v),
          x: [['counted-on-the-wrong-way', deg(wrong), `This starts at ${n(-T - 10)} but counts away from zero. Going right, the numbers get closer to zero.`], ['one-degree-each', deg(-(T + m)), `Each small space is 2 degrees, not 1. There are 5 spaces for 10 degrees.`]],
          why: `Each small space is 10 ÷ 5 = 2 degrees. The arrow is ${m} space${m === 1 ? '' : 's'} below ${n(-T)}, so it shows ${deg(v)}.` };
      },
    },
    spot: {
      'took-away-across-zero': (r) => {
        const a = r.int(3, 14), b = r.int(2, 12); if (a <= b) return null;
        return { q: `At midday it was ${deg(a)}. By midnight it was ${deg(-b)}. How many degrees did it fall?`, lines: [`${a} is above zero and ${n(-b)} is below zero`, ['They are on opposite sides of zero, so take away'], maybe(r, `${a} − ${b} = ${a - b}`), `It fell by ${ds(a - b)}`], got: ds(a - b), a: ds(a + b),
          why: 'On opposite sides of zero, add the two distances. It falls to zero first, and then falls some more.', fix: [`From ${a} to 0 is ${a}, and from 0 to ${n(-b)} is ${b}`, `${a} + ${b} = ${a + b}`, `It fell by ${ds(a + b)}`] };
      },
      'added-same-side': (r) => {
        const p = r.int(2, 15), q = r.int(2, 15), lo = Math.min(p, q), hi = Math.max(p, q); if (hi - lo < 2) return null;
        return { q: `What is the difference between ${deg(-p)} and ${deg(-q)}?`, lines: [maybe(r, `${n(-p)} is ${p} below zero and ${n(-q)} is ${q} below zero`), ['Both are below zero, so add the distances'], `${p} + ${q} = ${p + q}`, `Difference: ${ds(p + q)}`], got: ds(p + q), a: ds(hi - lo),
          why: 'On the same side of zero, take away. Add only when the temperatures are on opposite sides.', fix: [`${hi} − ${lo} = ${hi - lo}`, `Difference: ${ds(hi - lo)}`] };
      },
      'rise-moved-down': (r) => {
        const c = r.int(3, 9), k = r.int(2, 9), y = r.int(2, 6); if (k === y || k >= c) return null;
        return { q: `The temperature is ${deg(-c)}. It rises by ${ds(k)}, then falls by ${ds(y)}. What is it now?`, lines: [maybe(r, `Start at ${n(-c)}`), [`After the rise: ${n(-c)} + ${k} = ${n(-c - k)}`], `After the fall: ${n(-c - k)} − ${y} = ${n(-c - k - y)}`, `Answer: ${deg(-c - k - y)}`], got: deg(-c - k - y), a: deg(k - c - y),
          why: `A rise moves up the number line, towards zero. Going up ${k} from ${n(-c)} gives ${n(k - c)}.`, fix: [`After the rise: ${n(-c)} + ${k} = ${n(k - c)}`, `After the fall: ${n(k - c)} − ${y} = ${n(k - c - y)}`, `Answer: ${deg(k - c - y)}`] };
      },
      'negatives-in-digit-order': (r) => {
        const s = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]).slice(0, 4), [lo, hi] = [s[0], s[1]].sort((x, y) => x - y), [u, w] = [s[2], s[3]].sort((x, y) => x - y), L = (l) => l.map(deg).join(',  ');
        return { q: `Write in order, coldest first:   ${L(r.shuffle([-lo, -hi, u, w]))}`, lines: [...r.shuffle([[`${lo} is less than ${hi}, so ${n(-lo)} is colder than ${n(-hi)}`], `${u} is less than ${w}, so ${u} is colder than ${w}`]), `Order: ${L([-lo, -hi, u, w])}`], got: L([-lo, -hi, u, w]), a: L([-hi, -lo, u, w]),
          why: `Below zero it is the other way round. ${n(-hi)} is further below zero, so it is colder.`, fix: [`${n(-hi)} is colder than ${n(-lo)}`, `Order: ${L([-hi, -lo, u, w])}`] };
      },
      'lost-minus-sign': (r) => {
        const t = r.int(2, 9), x = r.int(t + 2, t + 11), y = r.int(3, 12), low = t - x;
        return { q: `At 6 pm it is ${deg(t)}. It falls by ${ds(x)} overnight, then rises by ${ds(y)}. What is the temperature now?`, lines: [[`After the fall: ${t} − ${x} = ${-low}`], maybe(r, `Then it rises by ${y}`), `After the rise: ${-low} + ${y} = ${y - low}`, `Answer: ${deg(y - low)}`], got: deg(y - low), a: deg(low + y),
          why: `${x} is more than ${t}, so the temperature falls below zero. The minus sign is missing.`, fix: [`After the fall: ${t} − ${x} = ${n(low)}`, `After the rise: ${n(low)} + ${y} = ${n(low + y)}`, `Answer: ${deg(low + y)}`] };
      },
      'wrong-side-of-zero': (r) => {
        const c = r.int(2, 9), k = r.int(c + 1, c + 9), v = k - c;
        return { q: `The temperature is ${deg(-c)}. It rises by ${ds(k)}. What is the new temperature?`, lines: [`From ${n(-c)} up to 0 is ${ds(c)}`, `${k} − ${c} = ${v}, so it rises ${v} more`, [`Going up ${v} from 0 gives ${deg(-v)}`]], got: deg(-v), a: deg(v),
          why: 'The temperature has gone up past zero, so it is positive.', fix: [`Going up ${v} from 0 gives ${deg(v)}`] };
      },
    },
  });
})();
