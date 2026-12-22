/* Quick test and Spot the mistake · Year 6 · Unit 6.02 Negative Numbers */
(function () {
  const { play, maybe, fmt: F } = RS;
  const n = F.n, b = F.b;

  /* ---------- 6.02.01 Order of operations (BIDMAS) ---------- */
  play('6.02.01', {
    quick: {
      'first-step': (r) => {
        const z = r.int(2, 5), m = r.int(2, 6), y = z * m, x = y + r.int(3, 20), w = r.int(2, 9), times = r.chance(0.5), op = times ? '×' : '÷', Y = times ? m : y; if (x === w || Y === z || (times && x < m * z)) return null;
        return { q: `What should you do first?\n${x} − ${Y} ${op} ${z} + ${w}`, a: `${Y} ${op} ${z}`,
          x: [['left-to-right', `${x} − ${Y}`, `This starts on the left. Do ${op} before + and −.`], ['addition-first', `${z} + ${w}`, `${op} comes before + in BIDMAS.`]],
          why: `BIDMAS: division and multiplication come before addition and subtraction, so do ${Y} ${op} ${z} first.` };
      },
      'times-in-the-middle': (r) => {
        const c = r.int(2, 6), k = r.int(2, 6), d = r.int(2, 9), a = c * k + d + r.int(1, 12), ok = a - c * k + d;
        return { q: `Work out ${a} − ${c} × ${k} + ${d}.`, a: String(ok),
          x: [['left-to-right', String((a - c) * k + d), `This works out ${a} − ${c} first. Do × before −.`], ['addition-before-subtraction', String(a - (c * k + d)), `× was done first, but then ${c * k} + ${d} was worked out before the −. Do + and − from left to right.`]],
          why: `${c} × ${k} = ${c * k}. Then left to right: ${a} − ${c * k} = ${a - c * k}, and ${a - c * k} + ${d} = ${ok}.` };
      },
      'divide-then-times': (r) => {
        const y = r.int(2, 5), z = r.int(2, 4), k = r.int(2, 5), x = y * z * k, d = r.int(2, 9), ok = d + (x / y) * z; if ((d + x) % y) return null;
        return { q: `Work out ${d} + ${x} ÷ ${y} × ${z}.`, a: String(ok),
          x: [['multiplied-first', String(d + k), `This works out ${y} × ${z} before the ÷. Do × and ÷ from left to right.`], ['left-to-right', String(((d + x) / y) * z), `This works out ${d} + ${x} first. Do ÷ and × before +.`]],
          why: `× and ÷ go left to right: ${x} ÷ ${y} = ${x / y}, then ${x / y} × ${z} = ${(x / y) * z}. Last, ${d} + ${(x / y) * z} = ${ok}.` };
      },
      'power': (r) => {
        const a = r.int(2, 5), k = r.pick([3, 4, 5, 6, 10]), ok = a * k * k; if (a === k) return null;
        if (r.chance(0.5)) { // dividing: both mistakes give a bigger answer
          const x = ok; if (k > 5 || (a * k) % 2) return null;
          return { q: `Work out ${x} ÷ ${k}^2.`, a: String(a),
            x: [['divided-before-power', String((x / k) ** 2), `This works out ${x} ÷ ${k} first, then squares it. Indices come before division.`], ['doubled-instead-of-squared', String(x / (2 * k)), `${k}^2 means ${k} × ${k}, not ${k} × 2.`]],
            why: `Indices first: ${k}^2 = ${k * k}. Then ${x} ÷ ${k * k} = ${a}.` };
        }
        return { q: `Work out ${a} × ${k}^2.`, a: String(ok),
          x: [['multiplied-before-power', String((a * k) ** 2), `This works out ${a} × ${k} first, then squares it. Indices come before multiplication.`], ['doubled-instead-of-squared', String(a * k * 2), `${k}^2 means ${k} × ${k}, not ${k} × 2.`]],
          why: `Indices first: ${k}^2 = ${k * k}. Then ${a} × ${k * k} = ${ok}.` };
      },
      'brackets-and-power': (r) => {
        const p = r.int(5, 10), q = r.int(1, p - 3), s = r.int(2, 12), m = p - q, ok = m * m + s;
        return { q: `Work out (${p} − ${q})^2 + ${s}.`, a: String(ok),
          x: [['doubled-instead-of-squared', String(2 * m + s), `${m}^2 means ${m} × ${m} = ${m * m}, not ${m} × 2.`], ['squared-each-number', String(p * p - q * q + s), `This squares ${p} and ${q} separately. Work out the brackets first.`]],
          why: `Brackets: ${p} − ${q} = ${m}. Indices: ${m}^2 = ${m * m}. Then ${m * m} + ${s} = ${ok}.` };
      },
      'brackets': (r) => {
        const a = r.int(2, 6), c = r.int(3, 9), e = r.int(2, 9), d = r.int(2, 9); if (d >= c + e) return null;
        const ok = a * (c + e) - d;
        return { q: `Work out ${a} × (${c} + ${e}) − ${d}.`, a: String(ok),
          x: [['ignored-brackets', String(a * c + e - d), `This works out ${a} × ${c} first. The brackets must be done first.`], ['subtracted-too-early', String(a * (c + e - d)), `This takes away ${d} before multiplying. × comes before −.`]],
          why: `Brackets: ${c} + ${e} = ${c + e}. Then ${a} × ${c + e} = ${a * (c + e)}, and ${a * (c + e)} − ${d} = ${ok}.` };
      },
      'where-brackets-go': (r) => {
        const a = r.int(2, 8), c = r.int(2, 6), e = r.int(3, 6), d = r.int(1, e - 2), k = r.int(0, 1), vals = [(a + c) * e - d, a + c * (e - d), a + c * e - d];
        const say = [`(${a} + ${c}) × ${e} − ${d}`, `${a} + ${c} × (${e} − ${d})`, `${a} + (${c} × ${e}) − ${d}`], T = vals[k]; if (new Set(vals).size < 3) return null;
        const o = 1 - k;
        return { q: `Which calculation is equal to ${T}?`, a: say[k],
          x: [['brackets-in-wrong-place', say[o], o === 0 ? `Brackets first: ${a} + ${c} = ${a + c}. This one is ${a + c} × ${e} − ${d} = ${vals[0]}.` : `Brackets first: ${e} − ${d} = ${e - d}. This one is ${a} + ${c} × ${e - d} = ${vals[1]}.`], ['brackets-change-nothing', say[2], `× is done first anyway, so these brackets change nothing. This one is ${a} + ${c * e} − ${d} = ${vals[2]}.`]],
          why: k === 0 ? `(${a} + ${c}) = ${a + c}, then ${a + c} × ${e} = ${(a + c) * e}, then ${(a + c) * e} − ${d} = ${T}.` : `(${e} − ${d}) = ${e - d}, then ${c} × ${e - d} = ${c * (e - d)}, then ${a} + ${c * (e - d)} = ${T}.` };
      },
    },
    spot: {
      'left-to-right': (r) => {
        const z = r.int(2, 4), m = r.int(2, 6), y = z * m, k = r.int(2, 6), x = y + z * k, w = r.int(1, 9);
        return { q: `Work out ${x} − ${y} ÷ ${z} + ${w}.`, lines: [maybe(r, 'There are no brackets or indices'), [`${x} − ${y} ÷ ${z} + ${w} = ${x - y} ÷ ${z} + ${w}`], `= ${k} + ${w}`, `= ${k + w}`], got: String(k + w), a: String(x - m + w),
          why: `${x} − ${y} was done first. Division comes before subtraction.`, fix: [`÷ first: ${y} ÷ ${z} = ${m}`, `${x} − ${m} + ${w} = ${x - m + w}`] };
      },
      'multiplied-before-dividing': (r) => {
        const y = r.int(2, 6), z = r.int(2, 5), k = r.int(2, 5), x = y * z * k;
        return { q: `Work out ${x} ÷ ${y} × ${z}.`, lines: [maybe(r, 'There are no brackets or powers'), [`× comes before ÷, so do ${y} × ${z} first`], `${y} × ${z} = ${y * z}`, `${x} ÷ ${y * z} = ${k}`], got: String(k), a: String((x / y) * z),
          why: '× and ÷ are equal partners. Do them from left to right.', fix: [`${x} ÷ ${y} = ${x / y}`, `${x / y} × ${z} = ${(x / y) * z}`] };
      },
      'added-before-subtracting': (r) => {
        const c = r.int(2, 6), k = r.int(2, 6), d = r.int(2, 9), p = c * k, a = p + d + r.int(1, 15);
        return { q: `Work out ${a} − ${c} × ${k} + ${d}.`, lines: [`× first: ${c} × ${k} = ${p}`, maybe(r, `Now it is ${a} − ${p} + ${d}`), [`${a} − ${p} + ${d} = ${a} − ${p + d}`], `= ${a - p - d}`], got: String(a - p - d), a: String(a - p + d),
          why: `${p} + ${d} was done before the subtraction. Do + and − from left to right.`, fix: [`${a} − ${p} = ${a - p}`, `${a - p} + ${d} = ${a - p + d}`] };
      },
      'doubled-not-squared': (r) => {
        const p = r.int(6, 12), q = r.int(1, p - 3), s = r.int(2, 12), m = p - q;
        return { q: `Work out (${p} − ${q})^2 + ${s}.`, lines: [`Brackets: ${p} − ${q} = ${m}`, [`Indices: ${m}^2 = ${2 * m}`], `${2 * m} + ${s} = ${2 * m + s}`], got: String(2 * m + s), a: String(m * m + s),
          why: `${m}^2 means ${m} × ${m}, not ${m} × 2.`, fix: [`Indices: ${m}^2 = ${m} × ${m} = ${m * m}`, `${m * m} + ${s} = ${m * m + s}`] };
      },
      'times-before-power': (r) => {
        const a = r.int(2, 5), k = r.pick([2, 3, 4, 5]), s = r.int(1, 9); if (a * k > 12 || a === k) return null; const m = a * k;
        return { q: `Work out ${a} × ${k}^2 + ${s}.`, lines: [[`${a} × ${k}^2 = ${m}^2`], `${m}^2 = ${m * m}`, `${m * m} + ${s} = ${m * m + s}`], got: String(m * m + s), a: String(a * k * k + s),
          why: `Only the ${k} is squared. Indices come before multiplication.`, fix: [`${k}^2 = ${k * k}`, `${a} × ${k * k} = ${a * k * k}`, `${a * k * k} + ${s} = ${a * k * k + s}`] };
      },
      'ignored-brackets': (r) => {
        const a = r.int(2, 6), c = r.int(3, 9), e = r.int(2, 9), t = r.int(10, 40);
        return { q: `Work out ${t} + ${a} × (${c} + ${e}).`, lines: [maybe(r, 'Do × before the first +'), [`${a} × (${c} + ${e}) = ${a * c} + ${e}`], `${a * c} + ${e} = ${a * c + e}`, `${t} + ${a * c + e} = ${t + a * c + e}`], got: String(t + a * c + e), a: String(t + a * (c + e)),
          why: `Only the ${c} was multiplied by ${a}. Work out the brackets first.`, fix: [`Brackets: ${c} + ${e} = ${c + e}`, `${a} × ${c + e} = ${a * (c + e)}`, `${t} + ${a * (c + e)} = ${t + a * (c + e)}`] };
      },
    },
  });

  /* ---------- 6.02.02 Adding and subtracting negative numbers ---------- */
  const steps = (k) => `${k} ${k === 1 ? 'step' : 'steps'}`;
  play('6.02.02', {
    quick: {
      'smallest': (r) => {
        const a = r.int(1, 4), c = r.int(a + 2, 12), d = r.int(1, 9), hot = r.chance(0.5); if (d === a || d === c) return null;
        return { q: hot ? 'Which is the coldest temperature?' : 'Which number is the smallest?', a: n(-c) + (hot ? ' °C' : ''),
          x: [['ignored-minus-signs', n(-a) + (hot ? ' °C' : ''), `${a} is smaller than ${c}, but ${n(-c)} is further below zero than ${n(-a)}.`], ['forgot-below-zero', d + (hot ? ' °C' : ''), `${d} is above zero. Every negative number is smaller than it.`]],
          why: `Further left on the number line is smaller. ${n(-c)} is further left than ${n(-a)}.` };
      },
      'add-a-positive': (r) => {
        const a = r.int(2, 9), c = r.int(2, 12); if (a === c) return null; const v = c - a, up = v > 0;
        return { q: `The temperature is ${n(-a)} °C. It rises by ${c} °C.\nWhat is the new temperature?`, a: `${n(v)} °C`,
          x: [['moved-left', `${n(-a - c)} °C`, 'This moves left, so it gets colder. A rise means move right.'], ['wrong-sign', `${n(-v)} °C`, up ? `From ${n(-a)} it is only ${steps(a)} to 0, so ${c} steps go past zero. The answer is positive.` : `From ${n(-a)} it is ${steps(a)} to 0, so ${steps(c)} do not reach zero. The answer is still negative.`]],
          why: up ? `Start at ${n(-a)} and move ${c} right: ${steps(a)} to 0, then ${v} more. The answer is ${v}.` : `Start at ${n(-a)} and move ${c} right. That stops at ${n(v)}, still below zero.` };
      },
      'subtract-a-positive': (r) => {
        const a = r.int(2, 9), c = r.int(2, 9); if (a === c) return null;
        return { q: `Work out ${n(-a)} − ${c}.`, a: n(-a - c),
          x: [['two-minuses-make-plus', String(a + c), `Start at ${n(-a)} and move left. The answer must be less than ${n(-a)}.`], ['moved-right', n(c - a), `This is ${n(-a)} + ${c}. To subtract ${c}, move left.`]],
          why: `Start at ${n(-a)} and move ${c} to the left. You reach ${n(-a - c)}.` };
      },
      'add-a-negative': (r) => {
        const a = r.int(3, 12), c = r.int(2, 12); if (a >= c && r.chance(0.6)) return null; if (a === c) return null;
        const w2 = a < c ? ['smaller-from-bigger', String(c - a), `This is ${c} − ${a}. Start at ${a} and go down ${c}: that goes below zero.`] : ['minus-sign-on-answer', n(-(a - c)), `${a} is bigger than ${c}, so going down ${c} does not go below zero.`];
        return { q: `Work out ${a} + (${n(-c)}).`, a: n(a - c),
          x: [['ignored-minus-sign', String(a + c), `This is ${a} + ${c}. Adding a negative number makes the answer smaller.`], w2],
          why: `Adding a negative is the same as subtracting: ${a} − ${c} = ${n(a - c)}.` };
      },
      'positive-minus-negative': (r) => {
        const a = r.int(2, 9), c = r.int(2, 9); if (a === c) return null;
        return { q: `Work out ${a} − (${n(-c)}).`, a: String(a + c),
          x: [['subtracted', n(a - c), `This is ${a} − ${c}. Subtracting a negative is the same as adding.`], ['kept-minus-sign', n(-a - c), `The size is right, but not the sign. Start at ${a} and move ${c} to the **right**.`]],
          why: `Subtracting a negative is adding: ${a} + ${c} = ${a + c}.` };
      },
      'negative-minus-negative': (r) => {
        const a = r.int(2, 12), c = r.int(2, 9); if (a === c) return null; const v = c - a;
        return { q: `Work out ${n(-a)} − (${n(-c)}).`, a: n(v),
          x: [['subtracted', n(-a - c), `This is ${n(-a)} − ${c}. Subtracting a negative is the same as adding.`], ['made-both-positive', String(a + c), `Only the − (−${c}) changes to + ${c}. The first number is still ${n(-a)}.`]],
          why: `Subtracting a negative is adding: ${n(-a)} + ${c} = ${n(v)}.` };
      },
      'difference': (r) => {
        const a = r.int(2, 8), c = r.int(2, 9); if (a === c) return null; const D = `${r.pick(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'])}`;
        return { q: `On ${D} the temperature was ${n(-a)} °C at night and ${c} °C in the day.\nWhat is the difference between these temperatures?`, a: `${a + c} °C`,
          x: [['ignored-minus-sign', `${Math.abs(c - a)} °C`, `This is the difference between ${a} and ${c}. But ${n(-a)} is on the other side of zero.`], ['subtracted-wrong-way', `${n(-a - c)} °C`, 'This is smaller − larger. A difference tells you how far apart they are, so work out larger − smaller.']],
          why: `Larger − smaller: ${c} − (${n(-a)}) = ${c} + ${a} = ${a + c}.` };
      },
    },
    spot: {
      'moved-the-wrong-way': (r) => {
        const a = r.int(2, 9), c = r.int(2, 12); if (a === c) return null;
        return { q: `Work out ${n(-a)} + ${c}.`, lines: [maybe(r, `Start at ${n(-a)} on the number line`), [`Adding ${c} means move ${c} to the left`], `Answer: ${n(-a - c)}`], got: n(-a - c), a: n(c - a),
          why: 'Adding a positive number makes the answer bigger, so move to the right.', fix: [`Start at ${n(-a)} and move ${c} to the right`, `Answer: ${n(c - a)}`] };
      },
      'zero-crossing': (r) => {
        const a = r.int(2, 8), c = r.int(a + 2, 15);
        return { q: `Work out ${a} − ${c}.`, lines: [maybe(r, `Start at ${a} and move left`), `${a} steps left takes you to 0`, [`Then move ${c} more below zero`], `Answer: ${n(-c)}`], got: n(-c), a: n(a - c),
          why: `${a} of the ${c} steps are already used to get to 0, so only ${c - a} ${c - a === 1 ? 'is' : 'are'} left.`, fix: [`Then move ${c - a} more below zero`, `Answer: ${n(a - c)}`] };
      },
      'adding-a-negative': (r) => {
        const a = r.int(3, 12), c = r.int(2, 9); if (a === c) return null;
        return { q: `Work out ${a} + (${n(-c)}).`, lines: [maybe(r, 'Change it to a sum with no brackets'), [`${a} + (${n(-c)}) = ${a} + ${c}`], `= ${a + c}`], got: String(a + c), a: n(a - c),
          why: `The minus sign was left out. Adding a negative is the same as subtracting.`, fix: [`${a} + (${n(-c)}) = ${a} − ${c}`, `= ${n(a - c)}`] };
      },
      'subtracting-a-negative': (r) => {
        const a = r.int(2, 12), c = r.int(2, 9), neg = r.chance(0.5), s = neg ? -a : a; if (a === c) return null;
        return { q: `Work out ${n(s)} − (${n(-c)}).`, lines: [[`${n(s)} − (${n(-c)}) = ${n(s)} − ${c}`], maybe(r, `Start at ${n(s)} and move ${c} to the left`), `Answer: ${n(s - c)}`], got: n(s - c), a: n(s + c),
          why: 'One minus sign was left out. Subtracting a negative is the same as adding.', fix: [`${n(s)} − (${n(-c)}) = ${n(s)} + ${c}`, `Answer: ${n(s + c)}`] };
      },
      'two-minuses-rule': (r) => {
        const a = r.int(2, 9), c = r.int(2, 9);
        return { q: `Work out ${n(-a)} − ${c}.`, lines: [maybe(r, 'There are two minus signs'), ['Two minuses make a plus here'], `So work out ${a} + ${c}`, `Answer: ${a + c}`], got: String(a + c), a: n(-a - c),
          why: `That only works when you subtract a negative number. Here ${c} is positive, so move left from ${n(-a)}.`, fix: [`Start at ${n(-a)} and move ${c} to the left`, `Answer: ${n(-a - c)}`] };
      },
      'last-step': (r) => {
        const a = r.int(2, 9), c = r.int(a + 1, 14), d = r.int(2, 9), v = c - a; if (v === d) return null;
        return { q: `Work out ${n(-a)} − (${n(-c)}) + (${n(-d)}).`, lines: [`${n(-a)} − (${n(-c)}) = ${n(-a)} + ${c}`, `${n(-a)} + ${c} = ${v}`, [`${v} + (${n(-d)}) = ${v + d}`]], got: String(v + d), a: n(v - d),
          why: `This adds ${d}. Adding ${n(-d)} is the same as subtracting ${d}.`, fix: [`${v} + (${n(-d)}) = ${v} − ${d} = ${n(v - d)}`] };
      },
      'difference': (r) => {
        const a = r.int(2, 9), c = r.int(a + 1, 15);
        return { q: `Find the difference between ${n(-a)} °C and ${c} °C.`, lines: [maybe(r, 'Difference = larger − smaller'), [`Difference = ${c} − ${a}`], `= ${c - a} °C`], got: `${c - a} °C`, a: `${c + a} °C`,
          why: `The smaller temperature is ${n(-a)} °C, not ${a} °C. It is on the other side of zero.`, fix: [`Difference = ${c} − (${n(-a)}) = ${c} + ${a}`, `= ${c + a} °C`] };
      },
    },
  });
})();
