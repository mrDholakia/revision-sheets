/* Quick test and Spot the mistake · Year 6 · Unit 6.08 Further Algebra */
(function () {
  const { play, maybe, fmt: F } = RS;
  const n = F.n, T = F.term;
  const nth = (a, c) => (a < 0 ? n(c) + ' − ' + T(-a, 'n') : F.expr([[a, 'n'], [c, '']]));
  const seq = (t) => t.map(n).join(', ') + ', …';
  const sg = F.signed;

  /* ---------- 6.08.01 ---------- */
  const twoStep = (r) => { for (;;) { const a = r.int(2, 9), x = r.int(3, 12), c = r.int(2, 15); if (c !== a && c % a === 0 && c < a * x) return { a, x, c }; } }; // c is a multiple of a, so the wrong order still gives a whole number
  play('6.08.01', {
    quick: {
      'one-step': (r) => {
        if (r.chance(0.5)) {
          const a = r.int(3, 12), x = r.int(4, 20); if (x <= a) return null;
          return { q: `Solve x − ${a} = ${x}`, a: `x = ${x + a}`, x: [['same-operation', `x = ${n(x - a)}`, `This takes ${a} away again. The opposite of − ${a} is + ${a}.`], ['copied-number', `x = ${x}`, `Check: ${x} − ${a} is not ${x}. Add ${a} to both sides.`]],
            why: `Undo − ${a} by adding ${a} to both sides: x = ${x} + ${a} = ${x + a}.` };
        }
        const k = r.int(2, 9), x = r.int(3, 12);
        return { q: `Solve ${k}x = ${k * x}`, a: `x = ${x}`, x: [['subtracted-instead', `x = ${k * x - k}`, `${k}x means ${k} × x, not ${k} + x. So divide by ${k}.`], ['multiplied-again', `x = ${k * x * k}`, `This multiplies by ${k} again. The opposite of × ${k} is ÷ ${k}.`]],
          why: `${k}x means ${k} × x. Divide both sides by ${k}: x = ${k * x} ÷ ${k} = ${x}.` };
      },
      'two-step': (r) => {
        const { a, x, c } = twoStep(r), R = a * x + c;
        return { q: `Solve ${a}x + ${c} = ${R}`, a: `x = ${x}`, x: [x + c / a - c >= 1 && r.chance(0.6) ? ['divided-first', `x = ${x + c / a - c}`, `This divides ${R} by ${a} first and then subtracts ${c}. Undo the + ${c} first.`] : ['same-operation', `x = ${x + (2 * c) / a}`, `This adds ${c} to both sides. The opposite of + ${c} is − ${c}.`], ['forgot-to-subtract', `x = ${x + c / a}`, `This is ${R} ÷ ${a}. The + ${c} was not undone.`]],
          why: `− ${c} both sides: ${a}x = ${a * x}. ÷ ${a} both sides: x = ${x}.` };
      },
      'first-step': (r) => {
        const a = r.int(2, 9), x = r.int(3, 12), c = r.int(2, 15), m = r.chance(0.5), R = m ? a * x - c : a * x + c; if (R < 1 || a === c) return null;
        const s = m ? '−' : '+', o = m ? 'Add' : 'Subtract', w = m ? 'Subtract' : 'Add', tail = m ? ['to', 'from'] : ['from', 'to'];
        return { q: `You want to solve ${a}x ${s} ${c} = ${R}.\nWhat is the best first step?`, a: `${o} ${c} ${tail[0]} both sides`, x: [['same-operation', `${w} ${c} ${tail[1]} both sides`, `This does not undo ${s} ${c}. Do the opposite.`], ['used-coefficient', `${o} ${a} ${tail[0]} both sides`, `The ${a} is multiplied by x, so it needs ÷ ${a}. Undo the ${s} ${c} first.`]],
          why: `Undo the + or − first. The opposite of ${s} ${c} is ${m ? '+' : '−'} ${c}. This leaves ${a}x = ${a * x}.` };
      },
      'bracket': (r) => {
        const k = r.int(2, 6), y = r.int(2, 10), b = r.int(1, 9), R = k * (y + b), wA = R - b; if (wA % k) return null;
        return { q: `Solve ${k}(y + ${b}) = ${R}`, a: `y = ${y}`, x: [['did-not-multiply-both', `y = ${wA / k}`, `This treats it as ${k}y + ${b} = ${R}. The ${k} multiplies everything in the bracket.`], ['forgot-last-step', `y = ${y + b}`, `This is y + ${b}. Now subtract ${b}.`]],
          why: `÷ ${k} both sides: y + ${b} = ${y + b}. − ${b} both sides: y = ${y}.` };
      },
      'minus-two-step': (r) => {
        const { a, x, c } = twoStep(r), R = a * x - c; if (x - (2 * c) / a < 1) return null;
        return { q: `Solve ${a}x − ${c} = ${R}`, a: `x = ${x}`, x: [['same-operation', `x = ${n(x - (2 * c) / a)}`, `This subtracts ${c} from both sides. The opposite of − ${c} is + ${c}.`], ['forgot-to-divide', `x = ${a * x}`, `This is ${a}x. Now divide by ${a}.`]], 
          why: `+ ${c} both sides: ${a}x = ${a * x}. ÷ ${a} both sides: x = ${x}.` };
      },
      'letters-both-sides': (r) => {
        const x = r.int(2, 9), c = r.int(1, 4), a = r.int(c + 2, c + 5), b = r.int(1, 12), d = (a - c) * x + b;
        return { q: `${a}x + ${b} = ${T(c, 'x')} + ${d}\nYou take ${T(c, 'x')} from both sides. What do you get?`, a: `${a - c}x + ${b} = ${d}`, x: [['added-letter-terms', `${a + c}x + ${b} = ${d}`, `This adds ${T(c, 'x')}. ${a}x take away ${T(c, 'x')} is ${a - c}x.`], ['one-side-only', `${a}x + ${b} = ${d}`, `This takes ${T(c, 'x')} from the right side only. Do the same to both sides.`]],
          why: `Left: ${a}x − ${T(c, 'x')} = ${a - c}x, and the + ${b} stays. Right: only ${d} is left.` };
      },
    },
    spot: {
      'same-operation': (r) => {
        const { a, x, c } = twoStep(r), R = a * x + c;
        return { q: `Solve ${a}x + ${c} = ${R}`, lines: [[`+ ${c} both sides:  ${a}x = ${R + c}`], `÷ ${a} both sides:  x = ${(R + c) / a}`], got: `x = ${(R + c) / a}`, a: `x = ${x}`,
          why: `Adding ${c} does not undo + ${c}. Subtract ${c} from both sides.`, fix: [`− ${c} both sides:  ${a}x = ${a * x}`, `÷ ${a} both sides:  x = ${x}`] };
      },
      'subtracted-the-coefficient': (r) => {
        const a = r.int(2, 9), x = r.int(3, 12), c = r.int(1, 15);
        if (a * x - a === x) return null;
        return { q: `Solve ${a}x + ${c} = ${a * x + c}`, lines: [`− ${c} both sides:  ${a}x = ${a * x}`, [`− ${a} both sides:  x = ${a * x - a}`]], got: `x = ${a * x - a}`, a: `x = ${x}`,
          why: `${a}x means ${a} × x. To undo × ${a}, divide by ${a}.`, fix: [`− ${c} both sides:  ${a}x = ${a * x}`, `÷ ${a} both sides:  x = ${x}`] };
      },
      'bracket-divided-wrong': (r) => {
        const k = r.int(2, 6), y = r.int(2, 10), b = r.int(1, 9), R = k * (y + b), w = k * y + k * b - b; if (w % k) return null;
        return { q: `Solve ${k}(y + ${b}) = ${R}`, lines: [[`Without the bracket:  ${k}y + ${b} = ${R}`], `− ${b} both sides:  ${k}y = ${w}`, `÷ ${k} both sides:  y = ${w / k}`], got: `y = ${w / k}`, a: `y = ${y}`,
          why: `The ${k} multiplies both parts of the bracket, not just y.`, fix: [`÷ ${k} both sides:  y + ${b} = ${y + b}`, `− ${b} both sides:  y = ${y}`] };
      },
      'one-side-only': (r) => {
        const a = r.int(2, 9), x = r.int(3, 12), c = a * r.int(1, 3), R = a * x - c;
        if (R < a || R / a < 1) return null;
        return { q: `Solve ${a}x − ${c} = ${R}`, lines: [maybe(r, `Undo the − ${c} first`), [`+ ${c}:  ${a}x = ${R}`], `÷ ${a}:  x = ${R / a}`], got: `x = ${R / a}`, a: `x = ${x}`,
          why: `The ${c} was added to the left side only. Do the same to both sides.`, fix: [`+ ${c} both sides:  ${a}x = ${a * x}`, `÷ ${a} both sides:  x = ${x}`] };
      },
      'added-letters': (r) => {
        const x = r.int(2, 9), c = r.int(1, 4), a = r.int(c + 1, c + 5), b = r.int(1, 12), d = (a - c) * x + b, s = d - b; if (s % (a + c)) return null;
        return { q: `Solve ${a}x + ${b} = ${T(c, 'x')} + ${d}`, lines: [maybe(r, 'Get all the x terms on the left'), [`− ${T(c, 'x')} both sides:  ${a + c}x + ${b} = ${d}`], `− ${b} both sides:  ${a + c}x = ${s}`, `÷ ${a + c} both sides:  x = ${s / (a + c)}`], got: `x = ${s / (a + c)}`, a: `x = ${x}`,
          why: `${a}x take away ${T(c, 'x')} is ${T(a - c, 'x')}, not ${a + c}x.`, fix: [`− ${T(c, 'x')} both sides:  ${T(a - c, 'x')} + ${b} = ${d}`, `− ${b} both sides:  ${T(a - c, 'x')} = ${s}`, a - c > 1 ? `÷ ${a - c} both sides:  x = ${x}` : `So x = ${x}`] };
      },
    },
  });

  /* ---------- 6.08.02 ---------- */
  const NM = ['Amara', 'Ben', 'Chloe', 'Dev', 'Ella', 'Finn', 'Grace', 'Hari'];
  play('6.08.02', {
    quick: {
      'less-than': (r) => {
        const a = r.int(2, 12);
        return r.chance(0.5)
          ? { q: `n is my number. How do you write "${a} less than my number"?`, a: `n − ${a}`, x: [['wrong-order', `${a} − n`, `This starts with ${a} and takes n away. Start with n.`], ['took-less-as-times', `${a}n`, `${a}n means ${a} times n.`]], why: `Start with n and take ${a} away: n − ${a}.` }
          : { q: `n is my number. How do you write "${a} more than my number"?`, a: `n + ${a}`, x: [['more-as-times', `${a}n`, `${a}n means ${a} **times** my number.`], ['wrong-operation', `n − ${a}`, `This is ${a} **less** than my number.`]], why: `Start with n and add ${a}: n + ${a}.` };
      },
      'choose-the-expression': (r) => {
        const [w, k] = r.pick([['half', 2], ['a third', 3], ['a quarter', 4], ['a fifth', 5]]);
        if (r.chance(0.5)) return { q: `n is my number. How do you write "${w} of my number"?`, a: `{n|${k}}`, x: [['multiplied', `${k}n`, `${k}n means ${k} times my number.`], ['wrong-way-up', `{${k}|n}`, `This is ${k} divided by n. It must be n divided by ${k}.`]], why: `To find ${w} of n, divide n by ${k}: {n|${k}}.` };
        const [v, m] = r.pick([['double', 2], ['three times', 3], ['four times', 4], ['five times', 5]]), c = r.not(2, 9, [m]);
        return { q: `n is my number. How do you write "${v} my number, then add ${c}"?`, a: `${m}n + ${c}`, x: [['bracket-not-needed', `${m}(n + ${c})`, `This adds ${c} first, then multiplies by ${m}.`], ['added-multiplier', `n + ${m + c}`, `"${v[0].toUpperCase() + v.slice(1)}" means × ${m}, not + ${m}.`]], why: `${v[0].toUpperCase() + v.slice(1)} n is ${m}n. Then add ${c}: ${m}n + ${c}.` };
      },
      'story-equation': (r) => {
        const p = r.int(3, 6), per = r.int(6, 15), l = r.not(2, 9, [p]), all = p * per + l, nm = r.pick(NM);
        return { q: `${nm} has ${p} packs of cards and ${l} loose cards, ${all} cards altogether. There are c cards in each pack.\nWhich equation is right?`, a: `${p}c + ${l} = ${all}`, x: [['swapped-numbers', `${l}c + ${p} = ${all}`, `This says ${l} packs and ${p} loose cards.`], ['added-not-multiplied', `c + ${p} + ${l} = ${all}`, `This counts only one pack. ${p} packs of c cards is ${p} × c.`]],
          why: `${p} packs of c cards is ${p}c. Add the ${l} loose cards: ${p}c + ${l} = ${all}.` };
      },
      'solve-think-of-a-number': (r) => {
        const m = r.int(2, 6), x = r.int(4, 12), s = m * r.int(1, 3);
        if (r.chance(0.6)) {
          const t = m * x + s, w = t / m - s; if (w < 1) return null;
          return { q: `I think of a number, multiply it by ${m} and add ${s}. The answer is ${t}.\nWhat is my number?`, a: String(x), x: [['did-not-undo-add', String(t / m), `This is ${t} ÷ ${m}. The + ${s} was not undone.`], ['wrong-order', String(w), `This divides by ${m} first and then subtracts ${s}. Undo the + ${s} first.`]],
            why: `${m}n + ${s} = ${t}. − ${s} both sides: ${m}n = ${m * x}. ÷ ${m} both sides: n = ${x}.` };
        }
        const t = m * x - s; if ((t - s) / m < 1) return null;
        return { q: `I think of a number, multiply it by ${m} and subtract ${s}. The answer is ${t}.\nWhat is my number?`, a: String(x), x: [['did-not-undo-subtract', String(t / m), `This is ${t} ÷ ${m}. The − ${s} was not undone.`], ['same-operation', String((t - s) / m), `This subtracts ${s} again. To undo − ${s}, add ${s}.`]],
          why: `${m}n − ${s} = ${t}. + ${s} both sides: ${m}n = ${m * x}. ÷ ${m} both sides: n = ${x}.` };
      },
      'times-as-many': (r) => {
        const [a, b] = r.shuffle(NM).slice(0, 2), k = r.int(2, 5), x = (k * r.int(1, 4)), tot = (k + 1) * x;
        const ask = r.chance(0.5);
        return { q: `${a} has ${k} times as many stickers as ${b}. Together they have ${tot} stickers.\nHow many stickers does **${ask ? a : b}** have?`, a: String(ask ? k * x : x), x: [ask ? ['found-the-other-person', String(x), `This is how many ${b} has. ${a} has ${k} times as many.`] : ['found-the-other-person', String(k * x), `This is how many ${a} has. ${b} has fewer.`], ['divided-by-k', String(tot / k), `This is ${tot} ÷ ${k}. There are ${k + 1} equal parts: ${k} for ${a} and 1 for ${b}.`]],
          why: `Let ${b} have s stickers. Then s + ${T(k, 's')} = ${tot}, so ${k + 1}s = ${tot} and s = ${x}.${ask ? ` ${a} has ${k} × ${x} = ${k * x}.` : ''}` };
      },
      'consecutive': (r) => {
        const x = r.int(4, 30), S = 3 * x + 3, k = r.pick([0, 0, 1, 2]), list = ['n, n + 1 and n + 2', 'n − 1, n and n + 1', 'n − 2, n − 1 and n'][k];
        const O = [['n-as-smallest', `3n + 3 = ${S}`, 'This adds n, n + 1 and n + 2. Then n would be the smallest number.'], ['all-the-same', `3n = ${S}`, `This says all three numbers are n. They are ${list}.`], ['n-as-largest', `3n − 3 = ${S}`, 'This adds n − 2, n − 1 and n. Then n would be the largest number.']];
        return { q: `Three consecutive numbers add up to ${S}. The ${['smallest', 'middle', 'largest'][k]} number is n.\nWhich equation is right?`, a: O[k][1], x: O.filter((_, i) => i !== k),
          why: `The numbers are ${list}. Add them: ${O[k][1]}.` };
      },
    },
    spot: {
      'less-than-order': (r) => {
        const y = r.int(10, 25), c = r.int(2, y - 4), z = y - c; // c less than a number is z
        if (c <= z) return null;
        return { q: `${c} less than my number is ${z}. What is my number?`, lines: [maybe(r, 'Let n be my number'), [`${c} − n = ${z}`], `n = ${c} − ${z}`, `n = ${c - z}`], got: `n = ${c - z}`, a: `n = ${y}`,
          why: `"${c} less than n" means start with n and take ${c} away: n − ${c}.`, fix: [`n − ${c} = ${z}`, `+ ${c} both sides:  n = ${y}`] };
      },
      'multiplier-added': (r) => {
        const m = r.int(3, 8), x = r.int(4, 12), s = r.int(2, 12), t = m * x + s, g = t - s - m;
        return { q: `I think of a number, multiply it by ${m} and add ${s}. The answer is ${t}.\nWhat is my number?`, lines: [maybe(r, 'Let n be my number'), [`n + ${m} + ${s} = ${t}`], `n + ${m + s} = ${t}`, `n = ${g}`], got: `n = ${g}`, a: `n = ${x}`,
          why: `"Multiply it by ${m}" is ${m} × n, written ${m}n. It is not n + ${m}.`, fix: [`${m}n + ${s} = ${t}`, `− ${s} both sides:  ${m}n = ${m * x}`, `÷ ${m} both sides:  n = ${x}`] };
      },
      'one-part-missed': (r) => {
        const [a, b] = r.shuffle(NM).slice(0, 2), k = r.int(2, 5), x = k * r.int(1, 4), tot = (k + 1) * x;
        return { q: `${a} has ${k} times as many stickers as ${b}. Together they have ${tot} stickers.\nHow many does ${b} have?`, lines: [`Let ${b} have s stickers`, maybe(r, `${a} has ${k}s stickers`), [`Together they have ${k}s, so ${k}s = ${tot}`], `s = ${tot / k}`], got: `s = ${tot / k}`, a: `s = ${x}`,
          why: `${k}s is only ${a}’s stickers. ${b}’s s stickers must be added too.`, fix: [`s + ${k}s = ${tot}`, `${k + 1}s = ${tot}`, `s = ${x}`] };
      },
      'consecutive-same': (r) => {
        const x = 3 * r.int(2, 9), S = 3 * x + 3;
        return { q: `Three consecutive numbers add up to ${S}. Find the smallest number.`, lines: [['Let the numbers be n, n and n'], `3n = ${S}`, `n = ${x + 1}`], got: `n = ${x + 1}`, a: `n = ${x}`,
          why: 'Consecutive numbers go up by 1 each time, so they cannot all be n.', fix: ['Let the numbers be n, n + 1 and n + 2', `3n + 3 = ${S}`, `3n = ${3 * x}`, `n = ${x}`] };
      },
      'gave-the-wrong-person': (r) => {
        const [a, b] = r.shuffle(NM).slice(0, 2), k = r.int(2, 5), x = r.int(3, 10), tot = (k + 1) * x;
        return { q: `${a} is ${k} times as old as ${b}. Their ages add up to ${tot}.\nHow old is ${a}?`, lines: [`Let ${b} be s years old`, `s + ${k}s = ${tot}, so ${k + 1}s = ${tot}`, `s = ${x}`, [`So ${a} is ${x}`]], got: `${a} is ${x}`, a: `${a} is ${k * x}`,
          why: `s is ${b}’s age. ${a} is ${k} times as old.`, fix: [`${a} is ${k} × ${x} = ${k * x}`, `So ${a} is ${k * x}`] };
      },
    },
  });

  /* ---------- 6.08.03 ---------- */
  const lin = (r) => { const a = r.int(2, 9), c = r.not(Math.max(-3, 1 - a), 9, [0, a]); return { a, c, t: [1, 2, 3, 4].map((i) => a * i + c) }; };
  play('6.08.03', {
    quick: {
      'next-term': (r) => {
        const d = r.int(3, 9), s = 4 * d + r.int(6, 25), t = [0, 1, 2, 3].map((i) => s - d * i);
        return { q: `What is the next term?\n${seq(t)}`, a: n(s - 4 * d), x: [['wrong-direction', n(s - 2 * d), `This goes up by ${d}. The terms go **down** by ${d} each time.`], ['skipped-a-term', n(s - 5 * d), `This takes away ${d} twice. The next term is only one step on.`]],
          why: `The rule is "subtract ${d}". ${t[3]} − ${d} = ${s - 4 * d}.` };
      },
      'find-nth-term': (r) => {
        const { a, c, t } = lin(r);
        return { q: `What is the nth term?\n${seq(t)}`, a: nth(a, c), x: [['used-first-term', nth(a, t[0]), `${t[0]} is the first term. Add the "one before": ${t[0]} − ${a} = ${n(c)}.`], ['swapped-difference', `n + ${a}`, `"Add ${a}" is the term-to-term rule. The difference multiplies n: ${a}n.`]],
          why: `The difference is ${a}, so ${a}n. One before the first term is ${t[0]} − ${a} = ${n(c)}. So the nth term is ${nth(a, c)}.` };
      },
      'use-nth-term': (r) => {
        const p = r.int(2, 6), q = r.not(1, 9, [p]), k = r.pick([10, 20, 50]);
        return { q: `The nth term of a sequence is ${nth(p, q)}.\nWhat is the ${F.ord(k)} term?`, a: String(p * k + q), x: [['added-first', String(p * (k + q)), `This adds ${q} first. Multiply by ${p} first, then add ${q}.`], r.chance(0.6) ? ['added-everything', String(p + k + q), `${p}n means ${p} × ${k}, not ${p} + ${k}.`] : ['put-digits-together', String(+`${p}${k}` + q), `${p}n means ${p} × ${k}, not ${p}${k}.`]],
          why: `Put n = ${k}: ${p} × ${k} + ${q} = ${p * k + q}.` };
      },
      'nth-term-to-sequence': (r) => {
        const p = r.int(2, 7), q = r.not(1, 9, [p]), S = (f) => seq([f(1), f(2), f(3)]);
        return { q: `The nth term of a sequence is ${nth(p, q)}.\nWhich sequence is it?`, a: S((i) => p * i + q), x: [['started-at-n-zero', S((i) => p * (i - 1) + q), `This starts with n = 0. The first term has n = 1.`], ['swapped-numbers', S((i) => p + q * i), `This goes up by ${q}. The number multiplying n is the difference, ${p}.`]],
          why: `n = 1: ${p} + ${q} = ${p + q}. n = 2: ${2 * p} + ${q} = ${2 * p + q}. It goes up by ${p} each time.` };
      },
      'going-down': (r) => {
        const d = r.int(2, 6), s = 4 * d + r.int(1, 15), t = [0, 1, 2, 3].map((i) => s - d * i);
        return { q: `What is the nth term?\n${seq(t)}`, a: nth(-d, s + d), x: [['used-first-term', nth(-d, s), `Check n = 1: ${s} − ${d} = ${s - d}, but the first term is ${s}.`], ['wrong-direction', nth(d, s - d), `This goes up by ${d}. These terms go down, so the difference is −${d}.`]],
          why: `The difference is −${d}, so −${d}n. One before the first term is ${s} + ${d} = ${s + d}. The nth term is ${nth(-d, s + d)}.` };
      },
      'is-it-in-the-sequence': (r) => {
        const a = r.int(3, 7), c = r.int(1, a - 1), k = r.int(6, 15), v = a * k + c, m = a * r.not(6, 15, [k]), z = r.not(1, a - 1, [c]), w = a * r.not(6, 15, [k]) + z;
        if (m === v || z === c || (w - c) % a === 0) return null;
        return { q: `The nth term of a sequence is ${nth(a, c)}.\nWhich number is in the sequence?`, a: String(v), x: [['multiple-only', String(m), `${m} is a multiple of ${a}, but every term is ${c} more than a multiple of ${a}.`], ['not-checked', String(w), `${w} − ${c} = ${w - c}, and that is not a multiple of ${a}.`]],
          why: `${v} − ${c} = ${v - c}, and ${v - c} ÷ ${a} = ${k}. So ${v} is the ${F.ord(k)} term.` };
      },
    },
    spot: {
      'first-term-not-one-before': (r) => {
        const { a, c, t } = lin(r);
        return { q: `Find the nth term of ${seq(t)}`, lines: [`The difference is ${a}, so ${a}n`, [`The number to add is the first term, ${t[0]}`], `nth term = ${nth(a, t[0])}`], got: nth(a, t[0]), a: nth(a, c),
          why: `Use the number one before the first term: ${t[0]} − ${a} = ${n(c)}.`, fix: [`One before the first term: ${t[0]} − ${a} = ${n(c)}`, `nth term = ${nth(a, c)}`] };
      },
      'digits-together': (r) => {
        const p = r.int(2, 9), q = r.int(1, 9), k = r.int(11, 30), g = +`${p}${k}`;
        return { q: `The nth term of a sequence is ${nth(p, q)}.\nFind the ${F.ord(k)} term.`, lines: [maybe(r, `Put n = ${k}`), [`${p}n = ${g}`], `${g} + ${q} = ${g + q}`], got: String(g + q), a: String(p * k + q),
          why: `${p}n means ${p} × n, so it is ${p} × ${k}.`, fix: [`${p} × ${k} = ${p * k}`, `${p * k} + ${q} = ${p * k + q}`] };
      },
      'difference-added': (r) => {
        const { a, c, t } = lin(r); if (t[0] === 1) return null;
        return { q: `Find the nth term of ${seq(t)}`, lines: [['Going up by ' + a + ' means the nth term starts n + ' + a], maybe(r, `n = 1: 1 + ${a} = ${1 + a}`), t[0] - 1 - a === 0 ? null : `To get ${t[0]}, ${t[0] > 1 + a ? 'add' : 'subtract'} ${Math.abs(t[0] - 1 - a)}`, `nth term = n ${sg(t[0] - 1)}`], got: `n ${sg(t[0] - 1)}`, a: nth(a, c),
          why: `n + ${a} only goes up by 1 each time. To go up by ${a}, you need ${a} × n.`, fix: [`The difference is ${a}, so ${a}n`, `One before the first term: ${t[0]} − ${a} = ${n(c)}`, `nth term = ${nth(a, c)}`] };
      },
      'went-up-not-down': (r) => {
        const d = r.int(2, 6), s = 4 * d + r.int(1, 15), t = [0, 1, 2, 3].map((i) => s - d * i);
        return { q: `Find the nth term of ${seq(t)}`, lines: [`The difference is −${d}, so −${d}n`, [`One before the first term: ${s} − ${d} = ${s - d}`], `nth term = ${nth(-d, s - d)}`], got: nth(-d, s - d), a: nth(-d, s + d),
          why: `The terms go down by ${d}, so the one before ${s} is ${d} **more**, not less.`, fix: [`One before the first term: ${s} + ${d} = ${s + d}`, `nth term = ${nth(-d, s + d)}`] };
      },
      'counted-from-the-end': (r) => {
        const a = r.int(2, 9), c = r.int(1, 9), t = [1, 2, 3, 4].map((i) => a * i + c), k = 10;
        return { q: `Find the 10th term of ${seq(t)}`, lines: [maybe(r, `The terms go up by ${a}`), [`From the 4th term to the 10th term is 10 steps`], `${t[3]} + 10 × ${a} = ${t[3] + 10 * a}`], got: String(t[3] + 10 * a), a: String(a * k + c),
          why: 'Four terms are already written, so there are only 6 more steps: 10 − 4 = 6.', fix: ['From the 4th term to the 10th term is 6 steps', `${t[3]} + 6 × ${a} = ${a * k + c}`] };
      },
    },
  });

  /* ---------- 6.08.04 ---------- */
  play('6.08.04', {
    quick: {
      'how-many-pairs': (r) => {
        const N = r.int(5, 14);
        return { q: `a and b are whole numbers bigger than 0, and a + b = ${N}.\nHow many pairs (a, b) are there? (1, ${N - 1}) and (${N - 1}, 1) are different pairs.`, a: String(N - 1), x: [['included-zero', String(N + 1), `This includes 0. The numbers must be bigger than 0.`], ['counted-one-order', String(Math.floor(N / 2)), `This counts each pair in one order only. (1, ${N - 1}) and (${N - 1}, 1) are different.`]],
          why: `a can be any number from 1 to ${N - 1}, and each one gives one value of b. That makes ${N - 1} pairs.` };
      },
      'sum-and-difference': (r) => {
        const b = r.int(2, 12), d = 2 * r.int(1, 5), a = b + d, S = a + b; if (S / 2 - d < 1 || S - 2 * d === d) return null;
        return { q: `a + b = ${S} and a − b = ${d}.\nWhat are a and b?`, a: `a = ${a}, b = ${b}`, x: [['halved-only', `a = ${S / 2 + d}, b = ${S / 2 - d}`, `These add up to ${S}, but their difference is ${2 * d}, not ${d}.`], ['one-clue-only', `a = ${S - d}, b = ${d}`, `These add up to ${S}, but ${S - d} − ${d} is not ${d}.`]],
          why: `(${S} − ${d}) ÷ 2 = ${b}, so b = ${b} and a = ${a}. Check: ${a} + ${b} = ${S} and ${a} − ${b} = ${d}.` };
      },
      'compare-clues': (r) => {
        const p = 2 * r.int(2, 6), q = r.not(2, 12, [p, p / 2]), A = 2 * p + q, B = p + q;
        return { q: `2p + q = ${A}\np + q = ${B}\nWhat is p?`, a: String(p), x: [['found-q', String(q), `This is q. Compare the two clues to find p.`], ['halved-difference', String(p / 2), `The first clue has only **one** more p than the second. So ${A} − ${B} = ${p} is p itself.`]],
          why: `The first clue has one more p, and it is ${A} − ${B} = ${p} more. So p = ${p}.` };
      },
      'pens-and-rulers': (r) => {
        const pen = 10 * r.int(4, 12), rul = 5 * r.int(3, 11), m = r.int(2, 3), k = r.int(2, 3), np = r.int(2, 4), X = np * pen + rul, Y = np * pen + (1 + k) * rul; if (rul === pen || (k * rul) % (k + 1)) return null;
        return { q: `${np} pens and 1 ruler cost ${X}p.\n${np} pens and ${1 + k} rulers cost ${Y}p.\nHow much does 1 ruler cost?`, a: `${rul}p`, x: [['did-not-divide', `${k * rul}p`, `This is the cost of ${k} more rulers. Divide by ${k}.`], ['divided-by-all', `${F.n((k * rul) / (k + 1))}p`, `${Y}p − ${X}p is the cost of ${k} rulers, not ${k + 1}, because 1 ruler is in both clues.`]],
          why: `The second has ${k} more rulers and costs ${Y}p − ${X}p = ${k * rul}p more. ${k * rul} ÷ ${k} = ${rul}, so 1 ruler is ${rul}p.` };
      },
      'put-it-back': (r) => {
        const p = r.int(3, 9), q = r.int(2, 12), k = r.int(2, 4), S = k * p + q; if (p === q || S - p === q) return null;
        return { q: `${k}p + q = ${S}\nYou find that p = ${p}. What is q?`, a: String(q), x: [['forgot-multiplier', String(S - p), `This takes away one p. ${k}p is ${k} × ${p} = ${k * p}.`], ['added-multiplier', String(S - k - p), `${k}p means ${k} × ${p}, not ${k} + ${p}.`]],
          why: `${k}p = ${k} × ${p} = ${k * p}. So q = ${S} − ${k * p} = ${q}.` };
      },
      'which-pair-fits-both': (r) => {
        const b = r.int(2, 9), d = r.int(2, 6), a = b + d, S = a + b, e = r.pick([-1, 1]), b2 = b + e, m = r.pick([1, 2]);
        return { q: `x + y = ${S} and x − y = ${d}.\nWhich pair fits **both** clues?`, a: `x = ${a}, y = ${b}`, x: [['fits-first-only', `x = ${a - e}, y = ${b2}`, `These add up to ${S}, but ${a - e} − ${b2} = ${a - e - b2}, not ${d}.`], ['fits-second-only', `x = ${a + m}, y = ${b + m}`, `The difference is ${d}, but ${a + m} + ${b + m} = ${S + 2 * m}, not ${S}.`]],
          why: `${a} + ${b} = ${S} and ${a} − ${b} = ${d}. Both clues are true.` };
      },
    },
    spot: {
      'one-clue-only': (r) => {
        const b = r.int(2, 9), d = r.int(2, 7), a = b + d, S = a + b, e = r.pick([-1, 1, 2]), p = a - e, q = b + e; if (p - q < 1 || p - q === d) return null;
        return { q: `Two numbers add up to ${S}. One is ${d} more than the other. Find the numbers.`, lines: [`Try ${p} and ${q}`, `${p} + ${q} = ${S}`, ['One clue is true, so the other must be true too'], `Answer: ${p} and ${q}`], got: `${p} and ${q}`, a: `${a} and ${b}`,
          why: `Check both clues. ${p} − ${q} = ${p - q}, not ${d}.`, fix: [`(${S} − ${d}) ÷ 2 = ${b}, so try ${a} and ${b}`, `${a} + ${b} = ${S} and ${a} − ${b} = ${d}`, `Answer: ${a} and ${b}`] };
      },
      'halved-the-total': (r) => {
        const b = r.int(3, 12), d = 2 * r.int(1, 5), a = b + d, S = a + b, h = S / 2;
        return { q: `Two numbers add up to ${S}. One is ${d} more than the other. Find the numbers.`, lines: [`${S} ÷ 2 = ${h}`, [`The numbers are ${h} and ${h} + ${d}`], `Answer: ${h} and ${h + d}`], got: `${h} and ${h + d}`, a: `${b} and ${a}`,
          why: `${h} + ${h + d} = ${2 * h + d}, not ${S}. Take the extra ${d} away before you halve.`, fix: [`${S} − ${d} = ${S - d}`, `${S - d} ÷ 2 = ${b}`, `Answer: ${b} and ${a}`] };
      },
      'missed-the-extra': (r) => {
        const rul = 5 * r.int(3, 9), k = r.int(2, 3), pen = 10 * r.int(3, 9), X = 2 * pen + rul, Y = X + k * rul;
        return { q: `2 pens and 1 ruler cost ${X}p. 2 pens and ${1 + k} rulers cost ${Y}p.\nHow much does 1 ruler cost?`, lines: [maybe(r, `The pens are the same in both clues`), `${Y}p − ${X}p = ${k * rul}p`, [`${k * rul}p is the cost of 1 ruler`], maybe(r, `Answer: ${k * rul}p`)], got: `${k * rul}p`, a: `${rul}p`,
          why: `There are ${k} more rulers in the second clue, so ${k * rul}p is the cost of ${k} rulers.`, fix: [`${k * rul}p is the cost of ${k} rulers`, `${k * rul} ÷ ${k} = ${rul}`, `Answer: ${rul}p`] };
      },
      'added-instead-of-comparing': (r) => {
        const p = 2 * r.int(2, 8), q = r.int(2, 12), A = 2 * p + q, B = p + q;
        return { q: `2p + q = ${A} and p + q = ${B}. Find p.`, lines: [['The first clue has two more p than the second'], `${A} − ${B} = ${p}, so 2p = ${p}`, `p = ${n(p / 2)}`], got: `p = ${n(p / 2)}`, a: `p = ${p}`,
          why: '2p is only **one** more p than p.', fix: ['The first clue has one more p than the second', `${A} − ${B} = ${p}`, `p = ${p}`] };
      },
      'forgot-multiplier': (r) => {
        const p = r.int(3, 9), q = r.int(2, 12), k = r.int(2, 4), S = k * p + q;
        return { q: `${k}p + q = ${S} and p = ${p}. Find q.`, lines: [[`Replace ${k}p with ${p}:  ${p} + q = ${S}`], `q = ${S} − ${p}`, `q = ${S - p}`], got: `q = ${S - p}`, a: `q = ${q}`,
          why: `p is ${p}, so ${k}p is ${k} × ${p} = ${k * p}.`, fix: [`Replace ${k}p with ${k * p}:  ${k * p} + q = ${S}`, `q = ${S} − ${k * p}`, `q = ${q}`] };
      },
    },
  });
})();
