/* Quick test and Spot the mistake · Year 8 · Unit 8.07 Quadratic Equations and Proof */
(function () {
  const { play, maybe, fmt: F } = RS;
  const n = F.n, ex = F.expr, sg = F.signed;
  const find = (f, tries = 300) => { for (let i = 0; i < tries; i++) { const v = f(); if (v) return v; } return null; };
  const T = (c, l = 'x') => F.term(c, l);
  const pm = (s) => `x = ±${typeof s === 'number' ? n(s) : s}`;
  const whole = (v) => Number.isInteger(F.round(v, 9));
  /** ± square root of v: a whole number if it can be, else left as a root */
  const pmr = (v) => (whole(Math.sqrt(v)) ? pm(Math.round(Math.sqrt(v))) : pm(`√${v}`));
  const br = (a, v = 'x') => `(${ex([[1, v], [a, '']])})`;

  /* ---------- 8.07.01 Solving x^2 = a ---------- */
  /* calculator on: roots that do not stop, rounded to 1 d.p. at the end */
  const f1 = (v) => n(F.round(v, 1), { dp: 1 });
  const pm1 = (v) => `x = ±${f1(v)}`;
  /** v as the display shows it: exact if it stops within 3 d.p., otherwise cut off with dots */
  const cut = (v) => (whole(v * 1000) ? n(F.round(v, 3)) : n(Math.floor(v * 1000) / 1000, { dp: 3 }) + '…');
  /** the same at the end of a sentence */
  const cutS = (v) => cut(v).replace(/(\d)$/, '$1.');
  /** the square root of v never stops, and its 1 d.p. value is not a close call */
  const roots = (v) => v > 0 && !whole(Math.sqrt(v) * 1000) && Math.abs(((Math.sqrt(v) * 10) % 1) - 0.5) > 0.03;
  const second = (v) => Math.floor(Math.sqrt(v) * 100) % 10;
  /** the root of v rounded the wrong way */
  const wrongWay = (v) => (second(v) >= 5 ? Math.floor(Math.sqrt(v) * 10) : Math.ceil(Math.sqrt(v) * 10)) / 10;
  const rounding = (v) => ['rounded-the-wrong-way', pm1(wrongWay(v)), `The display shows ${cut(Math.sqrt(v))} The 2nd decimal place is ${second(v)}, so round ${second(v) >= 5 ? 'up' : 'down'}.`];
  const pick2 = (r, a, list) => { const o = [], seen = [a]; for (const c of r.shuffle(list)) if (o.length < 2 && !seen.includes(c[1])) { o.push(c); seen.push(c[1]); } return o.length === 2 ? o : null; };
  const DP1 = 'Give your answers to 1 decimal place.';
  play('8.07.01', {
    quick: {
      'both-solutions': (r) => {
        const s = r.int(3, 15), v = s * s;
        return { q: `Which answer gives **all** the solutions of x^2 = ${v}?`, a: pm(s),
          x: [['only-positive', `x = ${s}`, `This is only one solution. (−${s})^2 is also ${v}.`], ['halved', pm(v / 2), `This is ${v} ÷ 2. The opposite of squaring is square rooting.`]],
          why: `${s}^2 = ${v} and (−${s})^2 = ${v}, so there are two solutions.` };
      },
      'divide-first': (r) => {
        const a = r.pick([4, 9]), s = r.int(2, 12), b = a * s * s, A = Math.sqrt(a), g = (A * s) / a; if (a === 9 && s % 3) return null;
        return { q: `Solve ${a}x^2 = ${b}.`, a: pm(s),
          x: [['squared-the-number-too', pm(g), `This solves (${a}x)^2 = ${b}. Only the x is squared, so divide by ${a} first.`], ['forgot-square-root', pm(s * s), `x^2 = ${s * s}, but the question asks for x. Square root it.`]],
          why: `Divide by ${a}: x^2 = ${s * s}. Then square root: x = ±${s}.` };
      },
      'next-line': (r) => {
        const a = r.pick([2, 4, 5]), s = r.int(2, 9), c = a * r.int(2, 5), neg = r.chance(0.4), k = neg ? -c : c, d = a * s * s + k, w = d + k; if (d <= 0 || w <= 0) return null;
        return { q: `${ex([[a, 'x^2'], [k, '']])} = ${d}\nWhich is a correct next line?`, a: `${a}x^2 = ${a * s * s}`,
          x: [['undid-the-wrong-way', `${a}x^2 = ${w}`, neg ? `To remove − ${c}, add ${c} to both sides.` : `To remove + ${c}, subtract ${c} from both sides.`], ['did-not-divide-every-term', `${ex([[1, 'x^2'], [k, '']])} = ${n(d / a)}`, `The ${c} was not divided by ${a}. Divide every term, or remove the ${c} first.`]],
          why: `${neg ? 'Add' : 'Subtract'} ${c} ${neg ? 'to' : 'from'} both sides: ${d} ${neg ? '+' : '−'} ${c} = ${a * s * s}.` };
      },
      'no-solution': (r) => {
        const k = r.int(5, 20), m = r.int(1, k - 1), s = r.int(2, 6), c = r.int(1, 15), e = r.int(3, 15), z = r.int(1, e - 1), flip = r.chance(0.5);
        return { q: 'Which equation has **no** solution?', a: `x^2 + ${k} = ${m}`,
          x: [['plus-means-none', `x^2 + ${c} = ${c + s * s}`, `This gives x^2 = ${s * s}, so x = ±${s}.`], flip ? ['answer-negative', `x^2 − ${e} = −${z}`, `Add ${e} to both sides: x^2 = ${e - z}. This is positive, so there are two solutions.`] : ['minus-means-none', `x^2 − ${s * s + 5} = −5`, `Add ${s * s + 5} to both sides: x^2 = ${s * s}, so x = ±${s}.`]],
          why: `This gives x^2 = ${m} − ${k} = ${n(m - k)}. A square cannot be negative.` };
      },
      'x-squared-over': (r) => {
        const q = r.pick([2, 3, 4, 5]), t = r.int(1, 4), v = q * t * t; if (q * t > 15) return null;
        return { q: `Solve {x^2|${q}} = ${v}.`, a: pm(q * t),
          x: [['divided-instead', pm(t), `This divides ${v} by ${q}. x^2 is divided by ${q}, so multiply both sides by ${q}.`], ['forgot-square-root', pm(q * q * t * t), `x^2 = ${q * q * t * t}, but the question asks for x. Square root it.`]],
          why: `Multiply by ${q}: x^2 = ${q * q * t * t}. Then square root: x = ±${q * t}.` };
      },
      'side-of-a-square': (r) => {
        const s = r.int(3, 12), k = r.int(2, 5), A = k * s * s;
        return { q: `${k} identical squares have a total area of ${A} cm^2. Each square has sides of x cm.\nWhat is x?`, a: `x = ${s}`,
          x: [['kept-the-negative', pm(s), `x = −${s} solves the equation, but a length cannot be negative.`], ['forgot-square-root', `x = ${s * s}`, `${s * s} cm^2 is the area of one square. Square root it to find the side.`]],
          why: `${k}x^2 = ${A}, so x^2 = ${s * s}. A length is positive, so x = ${s}.` };
      },
    },
    spot: {
      'only-the-positive': (r) => {
        const a = r.int(2, 5), s = r.int(2, 9), c = r.int(2, 20), k = r.sign() * c, d = a * s * s + k; if (d <= 0) return null;
        return { q: `Find **all** the solutions of ${ex([[a, 'x^2'], [k, '']])} = ${d}.`, lines: [`${a}x^2 = ${a * s * s}`, `x^2 = ${s * s}`, [`x = ${s} is the only solution`]], got: `x = ${s}`, a: pm(s),
          why: `(−${s})^2 is also ${s * s}, so x = −${s} is a solution too.`, fix: [`${s}^2 = ${s * s} and (−${s})^2 = ${s * s}`, `So ${pm(s)}`] };
      },
      'halved-instead': (r) => {
        const a = r.int(2, 5), s = r.pick([4, 6, 8, 10, 12, 3, 5, 7, 9]), v = s * s;
        return { q: `Solve ${a}x^2 = ${a * v}.`, lines: [`Divide both sides by ${a}`, `x^2 = ${v}`, [`x = ±(${v} ÷ 2) = ±${n(v / 2)}`]], got: `±${n(v / 2)}`, a: pm(s),
          why: 'The opposite of squaring is square rooting, not halving.', fix: [`${pm(`√${v}`)}`, pm(s)] };
      },
      'rooted-too-soon': (r) => {
        const a = r.pick([4, 9, 16]), s = r.int(2, 12), A = Math.sqrt(a), b = a * s * s, R = A * s, g = R / a; if (!whole(g * 2) || b > 400) return null; // square roots that can be found without a calculator
        return { q: `Solve ${a}x^2 = ${b}.`, lines: [maybe(r, `√${b} = ${R}`), [`Square root both sides: ${a}x = ±${R}`], `x = ±${R} ÷ ${a}`, pm(g)], got: pm(g), a: pm(s),
          why: `√(${a}x^2) is ${A}x, not ${a}x. It is safer to divide by ${a} first.`, fix: [`Divide by ${a}:  x^2 = ${s * s}`, pm(s)] };
      },
      'undid-the-wrong-way': (r) => {
        const s = r.int(2, 9), c = r.int(2, 30), neg = r.chance(0.5), k = neg ? -c : c, d = s * s + k, w = d + k; if (d <= 0 || w <= 0) return null;
        return { q: `Solve ${ex([[1, 'x^2'], [k, '']])} = ${d}.`, lines: [maybe(r, 'Get x^2 on its own first'), [neg ? `Subtract ${c}:  x^2 = ${w}` : `Add ${c}:  x^2 = ${w}`], `Square root both sides`, pmr(w)], got: pmr(w), a: pm(s),
          why: neg ? `The equation has − ${c}. To remove it, add ${c} to both sides.` : `The equation has + ${c}. To remove it, subtract ${c} from both sides.`, fix: [neg ? `Add ${c}:  x^2 = ${s * s}` : `Subtract ${c}:  x^2 = ${s * s}`, pm(s)] };
      },
      'root-of-a-negative': (r) => {
        const s = r.int(2, 9), m = r.int(1, 20), k = m + s * s;
        return { q: `Solve x^2 + ${k} = ${m}.`, form: true, lines: [`Subtract ${k} from both sides`, `x^2 = ${m} − ${k} = −${s * s}`, [`(−${s})^2 = −${s * s}, so x = −${s}`]], got: `x = −${s}`, a: 'no solution',
          why: `(−${s})^2 = ${s * s}, because a negative times a negative is positive. A square cannot be negative.`, fix: [`x^2 = −${s * s}, but a square cannot be negative`, 'There is no solution'] };
      },
    },
    calc: {
      quick: {
        'solve-1dp': (r) => {
          const v = r.chance(0.5) ? r.int(11, 150) : r.int(101, 999) / 10; if (!roots(v)) return null; const a = pm1(Math.sqrt(v));
          const x = pick2(r, a, [['halved', pm1(v / 2), `This is ${n(v)} ÷ 2. The opposite of squaring is square rooting.`], ['only-positive', `x = ${f1(Math.sqrt(v))}`, `This is only one solution. The negative one works too.`], ...(second(v) > 2 ? [rounding(v)] : [])]); if (!x) return null;
          return { q: `Find **all** the solutions of x^2 = ${n(v)}. ${DP1}`, calc: true, a, x, why: `√${n(v)} = ${cut(Math.sqrt(v))} There is a positive and a negative solution, so ${a}.` };
        },
        'divide-then-root': (r) => {
          const k = r.int(2, 9), b = r.int(20, 400), v = b / k; if (v < 5 || v > 150 || !roots(v)) return null; const a = pm1(Math.sqrt(v));
          const x = pick2(r, a, [['rooted-before-dividing', pm1(Math.sqrt(b) / k), `This is √${b} ÷ ${k}. Only the x is squared, so divide by ${k} before you square root.`], ['halved', pm1(v / 2), `This halves ${b} ÷ ${k}. The opposite of squaring is square rooting.`], ['multiplied-instead', pm1(Math.sqrt(b * k)), `This multiplies by ${k}. To undo ${k} × x^2, divide by ${k}.`], ['rounded-too-soon', pm1(Math.sqrt(Math.round(v))), `This rounds ${b} ÷ ${k} to ${Math.round(v)} first. Keep the whole display and round at the end.`]]); if (!x) return null;
          return { q: `Solve ${k}x^2 = ${b}. ${DP1}`, calc: true, a, x, why: `Divide by ${k}: x^2 = ${cutS(v)} Then square root: x = ±${cut(Math.sqrt(v))} This is ±${f1(Math.sqrt(v))} to 1 decimal place.` };
        },
        'two-step-1dp': (r) => {
          const k = r.int(2, 6), c = r.int(4, 40), neg = r.chance(0.5), e = neg ? -c : c, d = r.int(30, 300), b = d - e, v = b / k, w = (d + e) / k, u = d / k - e; if (v < 5 || !roots(v) || w < 2) return null; const a = pm1(Math.sqrt(v));
          const list = [['undid-the-wrong-way', pm1(Math.sqrt(w)), neg ? `To remove − ${c}, add ${c} to both sides.` : `To remove + ${c}, subtract ${c} from both sides.`], ['rooted-before-dividing', pm1(Math.sqrt(b) / k), `This is √${b} ÷ ${k}. Divide by ${k} before you square root.`]];
          if (u > 2) list.push(['did-not-divide-every-term', pm1(Math.sqrt(u)), `The ${c} was not divided by ${k}. ${neg ? 'Add' : 'Subtract'} ${c} first, then divide by ${k}.`]);
          const x = pick2(r, a, list); if (!x) return null;
          return { q: `Solve ${ex([[k, 'x^2'], [e, '']])} = ${d}. ${DP1}`, calc: true, a, x, why: `${neg ? 'Add' : 'Subtract'} ${c}: ${k}x^2 = ${b}. Divide by ${k}: x^2 = ${cutS(v)} Square root: x = ±${cut(Math.sqrt(v))} This is ±${f1(Math.sqrt(v))} to 1 decimal place.` };
        },
        'x-squared-over-1dp': (r) => {
          const k = r.int(2, 9), b = r.int(6, 40), v = b * k; if (!roots(v)) return null; const a = pm1(Math.sqrt(v));
          const x = pick2(r, a, [['divided-instead', pm1(Math.sqrt(b / k)), `This divides ${b} by ${k}. x^2 is divided by ${k}, so multiply both sides by ${k}.`], ['rooted-before-multiplying', pm1(Math.sqrt(b) * k), `This is √${b} × ${k}. Multiply by ${k} before you square root.`], ['forgot-the-number-underneath', pm1(Math.sqrt(b)), `This is √${b}. x^2 is divided by ${k}, so multiply by ${k} first.`]]); if (!x) return null;
          return { q: `Solve {x^2|${k}} = ${b}. ${DP1}`, calc: true, a, x, why: `Multiply by ${k}: x^2 = ${v}. Then square root: x = ±${cut(Math.sqrt(v))} This is ±${f1(Math.sqrt(v))} to 1 decimal place.` };
        },
        'which-root-keys': (r) => {
          const k = r.int(2, 9), c = r.int(3, 40), neg = r.chance(0.5), e = neg ? -c : c, d = r.int(50, 300), b = d - e, o = neg ? '+' : '−', p = neg ? '−' : '+'; if (b < 10 || d + e < 10 || !roots(b / k)) return null;
          return { q: `Which keys give the positive solution of ${ex([[k, 'x^2'], [e, '']])} = ${d}?`, a: `√((${d} ${o} ${c}) ÷ ${k})`,
            x: pick2(r, '', [['rooted-before-dividing', `√(${d} ${o} ${c}) ÷ ${k}`, `This square roots before dividing by ${k}. The ÷ ${k} must be inside the root.`], ['no-brackets', `√(${d} ${o} ${c} ÷ ${k})`, `The calculator divides only ${c} by ${k}. Put brackets round ${d} ${o} ${c}.`], ['undid-the-wrong-way', `√((${d} ${p} ${c}) ÷ ${k})`, `To remove ${p} ${c}, ${neg ? 'add' : 'subtract'} ${c}.`]]),
            why: `${neg ? 'Add' : 'Subtract'} ${c}, then divide by ${k}, then square root the whole answer.` };
        },
        'side-of-a-square-1dp': (r) => {
          const k = r.int(2, 6), A = r.int(40, 500), v = A / k; if (v < 8 || v > 160 || !roots(v)) return null; const g = (y) => `${f1(y)} cm`, a = g(Math.sqrt(v));
          const x = pick2(r, a, [['rooted-before-dividing', g(Math.sqrt(A) / k), `This is √${A} ÷ ${k}. Divide by ${k} first to find the area of one square.`], ['divided-by-four', g(v / 4), 'This divides the area of one square by 4. That works for a perimeter, not for an area.'], ['forgot-the-number-of-squares', g(Math.sqrt(A)), `This is √${A}. There are ${k} squares, so divide by ${k} first.`]]); if (!x) return null;
          return { q: `${k} identical squares have a total area of ${A} cm^2.\nHow long is one side of a square, to 1 decimal place?`, calc: true, a, x, why: `One square has area ${A} ÷ ${k} = ${cut(v)} cm^2. Square root: ${cut(Math.sqrt(v))} This is ${a} to 1 decimal place.` };
        },
        'no-solution': true,
      },
      spot: {
        'rooted-before-dividing': (r) => {
          const k = r.int(2, 9), b = r.int(20, 400), v = b / k, R = Math.sqrt(b); if (v < 5 || !roots(v) || !roots(b)) return null;
          return { q: `Solve ${k}x^2 = ${b}. ${DP1}`, calc: true, lines: [maybe(r, `√${b} = ${cut(R)}`), [`Square root both sides: ${k}x = ±${cut(R)}`], `Divide by ${k}: x = ±${cut(R / k)}`, pm1(R / k)], got: pm1(R / k), a: pm1(Math.sqrt(v)),
            why: `Only the x is squared, not the ${k}. Divide by ${k} before you square root.`, fix: [`Divide by ${k}:  x^2 = ${cut(v)}`, `Square root:  x = ±${cut(Math.sqrt(v))}`, pm1(Math.sqrt(v))] };
        },
        'halved-not-rooted': (r) => {
          const c = r.int(5, 60), neg = r.chance(0.5), e = neg ? -c : c, v = r.int(15, 150), d = v + e; if (d < 1 || !roots(v)) return null;
          return { q: `Solve ${ex([[1, 'x^2'], [e, '']])} = ${d}. ${DP1}`, calc: true, lines: [`${neg ? 'Add' : 'Subtract'} ${c} ${neg ? 'to' : 'from'} both sides`, `x^2 = ${v}`, [`The opposite of squaring is ÷ 2, so x = ±(${v} ÷ 2)`], pm1(v / 2)], got: pm1(v / 2), a: pm1(Math.sqrt(v)),
            why: 'The opposite of squaring is square rooting. Use the √ key.', fix: [`x = ±√${v} = ±${cut(Math.sqrt(v))}`, pm1(Math.sqrt(v))] };
        },
        'only-the-display': (r) => {
          const k = r.int(2, 6), v = r.int(11, 150); if (!roots(v)) return null; const R = Math.sqrt(v);
          return { q: `Find **all** the solutions of ${k}x^2 = ${k * v}. ${DP1}`, calc: true, lines: [`x^2 = ${k * v} ÷ ${k} = ${v}`, maybe(r, 'Use the √ key'), `√${v} = ${cut(R)}`, [`The only solution is x = ${f1(R)}`]], got: `x = ${f1(R)}`, a: pm1(R),
            why: `The √ key shows only the positive root. The negative one works too.`, fix: [`x = ${f1(R)} or x = −${f1(R)}`, `So ${pm1(R)}`] };
        },
        'rounded-too-soon': (r) => {
          const k = r.int(3, 9), b = r.int(20, 300), v = b / k, w = Math.round(v); if (v < 5 || v > 40 || b % k === 0 || !roots(v) || !roots(w) || f1(Math.sqrt(w)) === f1(Math.sqrt(v))) return null;
          return { q: `Solve ${k}x^2 = ${b}. ${DP1}`, calc: true, lines: [maybe(r, `Divide both sides by ${k}`), [`x^2 = ${b} ÷ ${k} = ${w}`], `√${w} = ${cut(Math.sqrt(w))}`, pm1(Math.sqrt(w))], got: pm1(Math.sqrt(w)), a: pm1(Math.sqrt(v)),
            why: `${b} ÷ ${k} is not exactly ${w}. Keep the whole display and round only at the end.`, fix: [`x^2 = ${b} ÷ ${k} = ${cut(v)}`, `√(${b} ÷ ${k}) = ${cut(Math.sqrt(v))}`, pm1(Math.sqrt(v))] };
        },
        'rooted-each-term': (r) => {
          const c = r.int(5, 60), neg = r.chance(0.4), e = neg ? -c : c, d = r.int(30, 150), v = d - e, R = Math.sqrt(d), Q = Math.sqrt(c), g = neg ? R + Q : R - Q, o = neg ? '+' : '−'; if (v < 10 || g < 1 || !roots(v) || !roots(d) || !roots(c) || Math.abs(((g * 10) % 1) - 0.5) < 0.03) return null;
          return { q: `Solve ${ex([[1, 'x^2'], [e, '']])} = ${d}. ${DP1}`, calc: true, lines: [maybe(r, `√${d} = ${cut(R)} and √${c} = ${cut(Q)}`), [`Square root each number: x = ±(√${d} ${o} √${c})`], `The display shows ${cut(g)}`, pm1(g)], got: pm1(g), a: pm1(Math.sqrt(v)),
            why: `You cannot square root each number on its own. ${neg ? 'Add' : 'Subtract'} ${c} first, then square root.`, fix: [`x^2 = ${d} ${o} ${c} = ${v}`, `√${v} = ${cut(Math.sqrt(v))}`, pm1(Math.sqrt(v))] };
        },
      },
    },
  });

  /* ---------- 8.07.02 Expanding to solve ---------- */
  play('8.07.02', {
    quick: {
      'square-a-bracket': (r) => {
        const a = r.int(3, 9) * r.sign(), v = a * a;
        return { q: `Expand and simplify ${br(a)}^2.`, a: ex([[1, 'x^2'], [2 * a, 'x'], [v, '']]),
          x: [['squared-each-term', `x^2 + ${v}`, `The x terms are missing. Write it as ${br(a)}${br(a)} and expand every term.`], ['one-x-term', ex([[1, 'x^2'], [a, 'x'], [v, '']]), `There are two x terms: ${T(a)} and ${T(a)}. Collect both.`]],
          why: `${br(a)}${br(a)} = ${ex([[1, 'x^2'], [a, 'x'], [a, 'x'], [v, '']])}.` };
      },
      'cancel-the-x-terms': (r) => {
        const a = r.int(2, 9), s = r.int(3, 10), neg = r.chance(0.4), A = neg ? -a : a;
        return { q: `Solve x${br(A)} = ${ex([[A, 'x'], [s * s, '']])}.`, a: pm(s),
          x: [['only-positive', `x = ${s}`, `This is only one solution. (−${s})^2 is also ${s * s}.`], ['forgot-square-root', pm(s * s), `x^2 = ${s * s}, but the question asks for x. Square root it.`]],
          why: `Expand: ${ex([[1, 'x^2'], [A, 'x']])} = ${ex([[A, 'x'], [s * s, '']])}. The x terms cancel, so x^2 = ${s * s}.` };
      },
      'expand-one-bracket': (r) => {
        const a = r.int(2, 9), s = r.int(2, 9);
        return { q: `x(x + ${a}) = ${a}x + ${s * s}\nWhich is the correct next line?`, a: `x^2 + ${a}x = ${a}x + ${s * s}`,
          x: [['only-multiplied-first-term', `x^2 + ${a} = ${a}x + ${s * s}`, `x must multiply the ${a} as well: x × ${a} = ${a}x.`], ['added-x-and-x', `2x + ${a}x = ${a}x + ${s * s}`, 'x × x is x^2. 2x is x + x.']],
          why: `x × x = x^2 and x × ${a} = ${a}x.` };
      },
      'two-brackets': (r) => {
        const b = r.int(2, 7), t = r.int(3, 10), d = t * t - b * b, w = d - b * b; if (d <= 0 || t === b || w === 0) return null;
        return { q: `(x + ${b})(x − ${b}) = ${d}\nWhat is x^2?`, a: `x^2 = ${t * t}`,
          x: [['wrong-sign-on-number', `x^2 = ${n(w)}`, `${b} × −${b} is −${b * b}, not +${b * b}. So add ${b * b} to both sides.`], ['ignored-the-number', `x^2 = ${d}`, `The brackets expand to x^2 − ${b * b}, not to x^2.`]],
          why: `The brackets expand to x^2 − ${b * b}, because the x terms cancel. x^2 = ${d} + ${b * b} = ${t * t}.` };
      },
      'squared-bracket-equation': (r) => {
        const a = r.int(2, 6), s = r.int(2, 9), c = s * s + a * a;
        return { q: `(x + ${a})^2 = ${2 * a}x + ${c}\nWhat is x^2?`, a: `x^2 = ${s * s}`,
          x: [['forgot-the-number', `x^2 = ${c}`, `(x + ${a})^2 also has + ${a * a}. Subtract ${a * a} from both sides.`], ['undid-the-wrong-way', `x^2 = ${c + a * a}`, `${a * a} was added. To remove + ${a * a}, subtract it from both sides.`]],
          why: `Expand: x^2 + ${2 * a}x + ${a * a} = ${2 * a}x + ${c}. The x terms cancel, so x^2 = ${c} − ${a * a} = ${s * s}.` };
      },
      'rectangle': (r) => {
        const k = r.int(2, 9), w = r.int(3, 10);
        return { q: `A rectangle is x cm wide and (x + ${k}) cm long. Its area is (${k}x + ${w * w}) cm^2.\nWhat is the **length** of the rectangle?`, a: `${w + k} cm`,
          x: [['gave-the-width', `${w} cm`, `This is x, the width. The length is x + ${k}.`], ['forgot-square-root', `${w * w + k} cm`, `This uses x = ${w * w}, but ${w * w} is x^2. Square root it first.`]],
          why: `x(x + ${k}) = ${k}x + ${w * w}, so x^2 = ${w * w} and x = ${w}. The length is ${w} + ${k} = ${w + k} cm.` };
      },
    },
    spot: {
      'doubled-the-number': (r) => {
        const a = r.int(3, 7), s = r.int(3, 10), c = s * s + a * a, w = c - 2 * a;
        return { q: `Solve (x + ${a})^2 = ${2 * a}x + ${c}.`, lines: [maybe(r, `(x + ${a})^2 = (x + ${a})(x + ${a})`), [`(x + ${a})^2 = x^2 + ${2 * a}x + ${2 * a}`], `x^2 + ${2 * a} = ${c}, so x^2 = ${w}`, pmr(w)], got: pmr(w), a: pm(s),
          why: `The last term is ${a} × ${a} = ${a * a}, not ${a} + ${a}.`, fix: [`(x + ${a})^2 = x^2 + ${2 * a}x + ${a * a}`, `x^2 + ${a * a} = ${c}, so x^2 = ${s * s}`, pm(s)] };
      },
      'wrong-sign-on-number': (r) => {
        const b = r.int(2, 5), t = r.int(b + 1, 11), d = t * t - b * b, w = d - b * b; if (w <= 0) return null;
        return { q: `Solve (x + ${b})(x − ${b}) = ${d}.`, lines: [[`(x + ${b})(x − ${b}) = x^2 − ${b}x + ${b}x + ${b * b}`], `x^2 + ${b * b} = ${d}`, `x^2 = ${w}`, pmr(w)], got: pmr(w), a: pm(t),
          why: `${b} × −${b} = −${b * b}. A positive times a negative is negative.`, fix: [`(x + ${b})(x − ${b}) = x^2 − ${b * b}`, `x^2 = ${d} + ${b * b} = ${t * t}`, pm(t)] };
      },
      'only-the-positive': (r) => {
        const a = r.int(2, 9), s = r.int(2, 10);
        return { q: `Find **all** the solutions of x(x + ${a}) = ${a}x + ${s * s}.`, lines: [`x^2 + ${a}x = ${a}x + ${s * s}`, `x^2 = ${s * s}`, [`x = ${s} is the only solution`]], got: `x = ${s}`, a: pm(s),
          why: `(−${s})^2 is also ${s * s}, so x = −${s} is a solution too.`, fix: [`${s}^2 = ${s * s} and (−${s})^2 = ${s * s}`, `So ${pm(s)}`] };
      },
      'undid-the-wrong-way': (r) => {
        const a = r.int(1, 6), s = r.int(2, 9), c = s * s + a * a, w = c + a * a;
        return { q: `Solve (x + ${a})^2 = ${2 * a}x + ${c}.`, lines: [`x^2 + ${2 * a}x + ${a * a} = ${2 * a}x + ${c}`, `x^2 + ${a * a} = ${c}`, [`x^2 = ${c} + ${a * a} = ${w}`], pmr(w)], got: pmr(w), a: pm(s),
          why: `To remove + ${a * a}, subtract ${a * a} from both sides.`, fix: [`x^2 = ${c} − ${a * a} = ${s * s}`, pm(s)] };
      },
      'gave-the-width': (r) => {
        const k = r.int(2, 9), w = r.int(3, 10);
        return { q: `A rectangle is x cm wide and (x + ${k}) cm long. Its area is (${k}x + ${w * w}) cm^2. Find its length.`, lines: [`x^2 + ${k}x = ${k}x + ${w * w}`, `x^2 = ${w * w}`, maybe(r, 'x is positive, because it is a length'), [`x = ${w}, so the length is ${w} cm`]], got: `${w} cm`, a: `${w + k} cm`,
          why: `x is the width. The length is x + ${k}.`, fix: [`x = ${w} is the width`, `Length = ${w} + ${k} = ${w + k} cm`] };
      },
    },
  });

  /* ---------- 8.07.03 Show that ---------- */
  const two = (r) => { const q = r.int(2, 5), p = r.int(q + 1, 7), a = r.int(1, 8), b = r.int(2, 8); return { p, q, a, b, A: p * a, B: q * b }; };
  play('8.07.03', {
    quick: {
      'next-line': (r) => {
        const { p, q, a, b, A, B } = two(r); if (a === 1 || A - B === a + b) return null;
        return { q: `LHS = ${p}(x + ${a}) − ${q}(x − ${b})\nWhich is the correct next line?`, a: `${p}x + ${A} − ${q}x + ${B}`,
          x: [['sign-of-last-term', `${p}x + ${A} − ${q}x − ${B}`, `−${q} × −${b} is +${B}. Two negatives multiply to make a positive.`], ['only-multiplied-first-term', `${p}x + ${a} − ${q}x + ${b}`, `The numbers in the brackets were not all multiplied. Multiply every term in each bracket.`]],
          why: `${p} × ${a} = ${A} and −${q} × −${b} = +${B}.` };
      },
      'missing-number': (r) => {
        const { p, q, a, b, A, B } = two(r), w = A - B, v = A - b; if (w === v || A + b === A + B) return null;
        return { q: `This is true for every value of x.\n${p}(x + ${a}) − ${q}(x − ${b}) = ${T(p - q)} + ?\nWhat is the missing number?`, a: String(A + B),
          x: [['sign-of-last-term', n(w), `This is ${A} − ${B}. But −${q} × −${b} is +${B}, so add.`], ['only-multiplied-first-term', String(A + b), `The ${b} in the second bracket was not multiplied by ${q}.`]],
          why: `The numbers are ${p} × ${a} = ${A} and −${q} × −${b} = +${B}. ${A} + ${B} = ${A + B}.` };
      },
      'how-to-start': (r) => {
        const p = r.int(2, 6), a = r.int(1, 9), q = r.int(1, 5), k = r.int(1, 5), R = `${p + q}x + ${p * a}`, L = `${p}(x + ${a}) + ${T(q)}`, v = p * (k + a) + q * k;
        return { q: `You must show that ${L} = ${R}.\nWhich is the correct way to start?`, a: `LHS = ${p}x + ${p * a} + ${T(q)}`,
          x: [['tested-one-number', `When x = ${k}, LHS = ${v}`, `This only checks one value of x. You must show it for every value of x.`], ['started-with-the-answer', `${R} = ${R}`, `This starts with the answer. Start with one side and change it step by step.`]],
          why: 'Start with the LHS and expand the bracket. Then simplify until you get the RHS.' };
      },
      'which-identity': (r) => {
        const p = r.int(2, 6), a = r.int(2, 9), q = r.int(1, p - 1), s = r.int(1, 5), c = p * a + (p - q) * s;
        return { q: 'Which one is true for **every** value of x?', a: `${p}(x + ${a}) = ${p}x + ${p * a}`,
          x: [['only-multiplied-first-term', `${p}(x + ${a}) = ${p}x + ${a}`, `This is never true. ${p} must multiply the ${a} as well.`], ['true-for-one-value', `${p}(x + ${a}) = ${T(q)} + ${c}`, `This is true only when x = ${s}. Try another number.`]],
          why: `${p} × x = ${p}x and ${p} × ${a} = ${p * a}, so both sides are always the same.` };
      },
      'difference-of-squares': (r) => {
        const a = r.int(2, 15), v = a * a;
        return { q: `(x + ${a})^2 − (x − ${a})^2\nWhat does this simplify to?`, a: `${4 * a}x`,
          x: [r.chance(0.5) ? ['forgot-to-change-signs', String(2 * v), `The minus must change every sign in the second bracket. −(−${2 * a}x) is +${2 * a}x, and +${v} becomes −${v}.`] : ['squared-each-term', '0', `The x terms are missing. (x + ${a})^2 = x^2 + ${2 * a}x + ${v}.`], ['sign-of-last-term', `${4 * a}x + ${2 * v}`, `The minus must change every sign in the second bracket. +${v} becomes −${v}, so the numbers cancel.`]], // one wrong answer has an x term too, so the form does not give the answer away
          why: `(x^2 + ${2 * a}x + ${v}) − (x^2 − ${2 * a}x + ${v}) = ${2 * a}x + ${2 * a}x = ${4 * a}x.` };
      },
      'x-outside-the-bracket': (r) => {
        const k = r.int(2, 7), m = r.int(2, 9);
        return { q: `x(x + ${k}) − ${k}(x + ${m})\nWhat does this simplify to?`, a: `x^2 − ${k * m}`,
          x: [['sign-of-last-term', `x^2 + ${k * m}`, `−${k} × ${m} is −${k * m}, not +${k * m}.`], ['only-multiplied-first-term', `x^2 − ${m}`, `The ${m} in the second bracket was not multiplied by ${k}.`]],
          why: `x^2 + ${k}x − ${k}x − ${k * m}. The x terms cancel, so this is x^2 − ${k * m}.` };
      },
    },
    spot: {
      'sign-of-last-term': (r) => {
        const { p, q, a, b, A, B } = two(r), R = ex([[p - q, 'x'], [A + B, '']]), W = ex([[p - q, 'x'], [A - B, '']]);
        return { q: `Show that ${p}(x + ${a}) − ${q}(x − ${b}) = ${R}.`, lines: [`${p}(x + ${a}) = ${p}x + ${A}`, [`−${q}(x − ${b}) = −${q}x − ${B}`], `LHS = ${p}x + ${A} − ${q}x − ${B}`, `LHS = ${W}`], got: W, a: R,
          why: `−${q} × −${b} = +${B}. Two negatives multiply to make a positive.`, fix: [`−${q}(x − ${b}) = −${q}x + ${B}`, `LHS = ${p}x + ${A} − ${q}x + ${B}`, `= ${R} = RHS`] };
      },
      'only-multiplied-first-term': (r) => {
        const p = r.int(2, 6), a = r.int(2, 9), q = r.int(2, 5), b = r.int(1, 8), R = `${p + q}x + ${p * a + q * b}`, W = `${p + q}x + ${a + q * b}`;
        return { q: `Show that ${p}(x + ${a}) + ${q}(x + ${b}) = ${R}.`, lines: [[`${p}(x + ${a}) = ${p}x + ${a}`], `${q}(x + ${b}) = ${q}x + ${q * b}`, `LHS = ${p}x + ${a} + ${q}x + ${q * b}`, `LHS = ${W}`], got: W, a: R,
          why: `${p} must multiply every term in the bracket: ${p} × ${a} = ${p * a}.`, fix: [`${p}(x + ${a}) = ${p}x + ${p * a}`, `LHS = ${p}x + ${p * a} + ${q}x + ${q * b}`, `= ${R} = RHS`] };
      },
      'squared-each-term': (r) => {
        const a = r.int(2, 9), c = r.int(1, 9), R = `x^2 + ${a * a + c}`, W = ex([[1, 'x^2'], [-2 * a, 'x'], [a * a + c, '']]);
        return { q: `Show that (x + ${a})^2 − ${2 * a}x + ${c} = ${R}.`, lines: [maybe(r, 'Start with the LHS'), [`(x + ${a})^2 = x^2 + ${a * a}`], `LHS = x^2 + ${a * a} − ${2 * a}x + ${c}`, `LHS = ${W}`], got: W, a: R,
          why: `(x + ${a})^2 means (x + ${a})(x + ${a}). It also has two x terms, which make ${2 * a}x.`, fix: [`(x + ${a})^2 = x^2 + ${2 * a}x + ${a * a}`, `LHS = x^2 + ${2 * a}x + ${a * a} − ${2 * a}x + ${c}`, `= ${R} = RHS`] };
      },
      'forgot-to-change-signs': (r) => {
        const a = r.int(2, 15), v = a * a;
        return { q: `Show that (x + ${a})^2 − (x − ${a})^2 = ${4 * a}x.`, lines: [`(x + ${a})^2 = x^2 + ${2 * a}x + ${v}`, `(x − ${a})^2 = x^2 − ${2 * a}x + ${v}`, [`−(x^2 − ${2 * a}x + ${v}) = −x^2 − ${2 * a}x + ${v}`], `LHS = ${v} + ${v} = ${2 * v}`], got: `${2 * v}`, a: `${4 * a}x`,
          why: `The minus changes every sign in the bracket: −${2 * a}x becomes +${2 * a}x and +${v} becomes −${v}.`, fix: [`−(x^2 − ${2 * a}x + ${v}) = −x^2 + ${2 * a}x − ${v}`, `LHS = ${2 * a}x + ${2 * a}x = ${4 * a}x`, '= RHS'] };
      },
      'tested-one-number': (r) => {
        const p = r.int(2, 6), a = r.int(1, 9), q = r.int(2, 5), k = r.int(1, 5), v = p * (k + a) + q * k, R = `${p + q}x + ${p * a}`;
        return { q: `Show that ${p}(x + ${a}) + ${q}x = ${R} for every value of x.`, form: true, lines: [`When x = ${k}, LHS = ${p} × ${k + a} + ${q} × ${k} = ${v}`, `When x = ${k}, RHS = ${p + q} × ${k} + ${p * a} = ${v}`, [`One value shows that it is true for every x`]], got: 'it is true for every x', a: `it is true when x = ${k}`,
          why: 'One example is not enough. Use algebra, so that it works for every value of x.', fix: [`This only shows that it is true when x = ${k}`, `LHS = ${p}x + ${p * a} + ${q}x`, `= ${R} = RHS`] };
      },
      'collected-wrongly': (r) => {
        const { p, q, a, b, A, B } = two(r), R = ex([[p - q, 'x'], [A + B, '']]), W = ex([[p + q, 'x'], [A + B, '']]);
        return { q: `Show that ${p}(x + ${a}) − ${q}(x − ${b}) = ${R}.`, lines: [`LHS = ${p}x + ${A} − ${q}x + ${B}`, `${A} + ${B} = ${A + B}`, [`${p}x − ${q}x = ${p + q}x`], `LHS = ${W}`], got: W, a: R,
          why: `The sign in front of ${q}x is minus, so subtract: ${p} − ${q} = ${p - q}.`, fix: [`${p}x − ${q}x = ${T(p - q)}`, `LHS = ${R} = RHS`] };
      },
    },
  });

  /* ---------- 8.07.04 Proof with odd and even numbers ---------- */
  const FALSE = [ // claim, one that breaks it, one that agrees with it, one that is not the right kind of number
    ['All odd numbers are prime.', [9, 15, 21, 25, 27, 33], [3, 5, 7, 11, 13], [4, 6, 8, 10], (v) => `${v} is odd, but it is not prime.`, (v) => `${v} is odd and it is prime, so it agrees with the statement.`, (v) => `${v} is not odd, so the statement does not talk about it.`],
    ['All prime numbers are odd.', [2], [3, 5, 7, 11, 13, 17], [4, 6, 8, 10, 12], (v) => `${v} is prime, but it is not odd.`, (v) => `${v} is prime and it is odd, so it agrees with the statement.`, (v) => `${v} is not prime, so the statement does not talk about it.`],
    ['All multiples of 3 are odd.', [6, 12, 18, 24, 30], [3, 9, 15, 21, 27], [4, 8, 10, 14, 20], (v) => `${v} is a multiple of 3, but it is not odd.`, (v) => `${v} is a multiple of 3 and it is odd, so it agrees with the statement.`, (v) => `${v} is not a multiple of 3, so the statement does not talk about it.`],
    ['All even numbers are multiples of 4.', [6, 10, 14, 18, 22], [4, 8, 12, 16, 20], [5, 7, 9, 11, 15], (v) => `${v} is even, but it is not a multiple of 4.`, (v) => `${v} is even and it is a multiple of 4, so it agrees with the statement.`, (v) => `${v} is not even, so the statement does not talk about it.`],
    ['All square numbers are even.', [9, 25, 49, 81], [4, 16, 36, 64], [6, 7, 10, 15, 21], (v) => `${v} is a square number, but it is not even.`, (v) => `${v} is a square number and it is even, so it agrees with the statement.`, (v) => `${v} is not a square number, so the statement does not talk about it.`],
  ];
  const addUp = (v) => `${v.join(' + ')} = ${v.reduce((p, q) => p + q, 0)}`;
  const PROOFS = [ // what, one example, claim, letters to use, the algebra
    ['the sum of two consecutive numbers', (z) => addUp([z, z + 1]), 'odd', 'n and n + 1', 'The sum is 2n + 1, which is always odd'],
    ['the sum of two consecutive odd numbers', (z) => addUp([2 * z - 1, 2 * z + 1]), 'a multiple of 4', '2n + 1 and 2n + 3', 'The sum is 4n + 4 = 4(n + 1), a multiple of 4'],
    ['the sum of three consecutive numbers', (z) => addUp([z, z + 1, z + 2]), 'a multiple of 3', 'n, n + 1 and n + 2', 'The sum is 3n + 3 = 3(n + 1), a multiple of 3'],
    ['the sum of three consecutive even numbers', (z) => addUp([2 * z, 2 * z + 2, 2 * z + 4]), 'a multiple of 6', '2n, 2n + 2 and 2n + 4', 'The sum is 6n + 6 = 6(n + 1), a multiple of 6'],
    ['the sum of five consecutive numbers', (z) => addUp([z, z + 1, z + 2, z + 3, z + 4]), 'a multiple of 5', 'n, n + 1, n + 2, n + 3 and n + 4', 'The sum is 5n + 10 = 5(n + 2), a multiple of 5'],
    ['the sum of two odd numbers', (z) => addUp([2 * z + 1, 2 * z + 7]), 'even', '2n + 1 and 2m + 1', 'The sum is 2n + 2m + 2 = 2(n + m + 1), which is even'],
    ['the sum of two even numbers', (z) => addUp([2 * z, 2 * z + 8]), 'even', '2n and 2m', 'The sum is 2n + 2m = 2(n + m), which is even'],
    ['the sum of an even number and an odd number', (z) => addUp([2 * z, 2 * z + 5]), 'odd', '2n and 2m + 1', 'The sum is 2(n + m) + 1, which is always odd'],
    ['the difference between two odd numbers', (z) => `${4 * z + 5} − ${2 * z + 1} = ${2 * z + 4}`, 'even', '2n + 1 and 2m + 1', 'The difference is 2n − 2m = 2(n − m), which is even'],
    ['the square of an odd number', (z) => `${2 * z + 1}^2 = ${(2 * z + 1) ** 2}`, 'odd', '2n + 1', 'The square is 4n^2 + 4n + 1, one more than an even number'],
    ['the product of two even numbers', (z) => `${2 * z} × ${2 * z + 2} = ${2 * z * (2 * z + 2)}`, 'a multiple of 4', '2n and 2m', 'The product is 2n × 2m = 4nm, a multiple of 4'],
    ['the product of two odd numbers', (z) => `${2 * z + 1} × ${2 * z + 3} = ${(2 * z + 1) * (2 * z + 3)}`, 'odd', '2n + 1 and 2m + 1', 'The product is 4nm + 2n + 2m + 1, one more than an even number'],
  ];
  const seq = (k, step, first, l = 'n', c = 1) => Array.from({ length: k }, (_, i) => ex([[c, l], [first + i * step, '']]));
  const COUNT = ['', '', 'two', 'three', 'four', 'five', 'six', 'seven'];
  play('8.07.04', {
    quick: {
      'always-odd-or-even': (r) => {
        const odd = r.chance(0.5), a = 2 * r.int(1, 4), b = 2 * r.int(1, 4) + (odd ? 1 : 0), c = 2 * r.int(1, 4) + (odd ? 0 : 1), k = 2 * r.int(1, 3) + 1, m = 2 * r.int(1, 4) + (odd ? 1 : 0), w = odd ? 'odd' : 'even', o = odd ? 'even' : 'odd', K = 1, V = k * K + m;
        return { q: `n is a whole number. Which expression is **always** ${w}?`, a: `${a}n + ${b}`,
          x: [['always-the-other', `${a}n + ${c}`, `This is always ${o}. ${a}n is even, and an even number + ${c} is ${o}.`], ['only-sometimes', `${k}n + ${m}`, `This is ${w} only sometimes. When n = 1 it is ${V}, which is ${V % 2 ? 'odd' : 'even'}.`]],
          why: `${a}n is always even, because it is a multiple of 2. An even number + ${b} is ${w}.` };
      },
      'consecutive': (r) => {
        const kind = r.pick(['odd', 'even']), l = r.pick(['n', 'k', 'm']), f = kind === 'odd' ? r.pick([1, 3, 5]) : r.pick([0, 2, 4]), S = seq(3, 2, f, l, 2), one = seq(3, 1, f, l, 2), v = 2 + f;
        return { q: `${l} is a whole number. ${S[0]} is an ${kind} number.\nWhich are three **consecutive ${kind}** numbers?`, a: S.join(', '),
          x: [['went-up-in-ones', one.join(', '), `These go up by 1, so the middle one is ${kind === 'odd' ? 'even' : 'odd'}. Go up by 2 each time.`], f ? ['added-same-each-time', seq(3, 4, f, l, 2).join(', '), `These go up by 4, so they miss out numbers. When ${l} = 1 they are ${v}, ${v + 4}, ${v + 8}.`] : ['used-multiples', [2, 4, 6].map((c) => `${c}${l}`).join(', '), `When ${l} = 5 these are 10, 20, 30. They are not consecutive.`]],
          why: `Consecutive ${kind} numbers go up by 2 each time.` };
      },
      'two-different-numbers': (r) => {
        const [u, v] = r.pick([['n', 'm'], ['a', 'b'], ['p', 'q'], ['n', 'k'], ['x', 'y']]), t = r.pick([['odd numbers', (l) => `2${l} + 1`, (l) => `2${l} + 3`, 'consecutive odd numbers'], ['even numbers', (l) => `2${l}`, (l) => `2${l} + 2`, 'consecutive even numbers'], ['multiples of 3', (l) => `3${l}`, (l) => `3${l} + 3`, 'multiples of 3 that are next to each other'], ['multiples of 5', (l) => `5${l}`, (l) => `5${l} + 5`, 'multiples of 5 that are next to each other']]);
        return { q: `The letters stand for whole numbers. Which pair can be **any** two ${t[0]}?`, a: `${t[1](u)} and ${t[1](v)}`,
          x: [['same-letter-twice', `${t[1](u)} and ${t[1](u)}`, 'These are always equal to each other. Use a different letter for the second number.'], ['only-consecutive', `${t[1](u)} and ${t[2](u)}`, `These are always ${t[3]}. Use a different letter for the second number.`]],
          why: 'Two different letters can stand for two different numbers, or for the same number.' };
      },
      'counter-example': (r) => {
        const s = r.pick(FALSE), a = r.pick(s[1]), b = r.pick(s[2]), c = r.pick(s[3]);
        return { q: `"${s[0]}"\nWhich number shows that this statement is **false**?`, a: String(a), x: [['agrees-with-statement', String(b), s[5](b)], ['wrong-kind-of-number', String(c), s[6](c)]], why: `${s[4](a)} One example like this proves the statement false.` };
      },
      'show-a-multiple': (r) => {
        const k = r.int(3, 9), a = r.int(2, 5), b = r.int(2, 9); if (F.gcd(a, b) !== 1) return null; const l = r.pick(['n', 'm']);
        return { q: `${l} is a whole number. Which line proves that ${k * a}${l} + ${k * b} is a multiple of ${k}?`, a: `${k * a}${l} + ${k * b} = ${k}(${a}${l} + ${b})`,
          x: [['did-not-divide-the-number', `${k * a}${l} + ${k * b} = ${k}(${a}${l} + ${k * b})`, `This is not true. ${k} × ${k * b} is ${k * k * b}, not ${k * b}.`], ['only-one-example', `When ${l} = 1, ${k * a} + ${k * b} = ${k * (a + b)}`, `This only checks one value of ${l}. A proof must work for every whole number.`]],
          why: `${k} × (a whole number) is always a multiple of ${k}.` };
      },
      'sum-of-consecutive': (r) => {
        const k = r.int(3, 5), st = r.int(1, 3), f = r.int(0, 3), S = seq(k, st, f), N = Array.from({ length: k }, (_, i) => f + st * i).filter((v) => v), t = N.reduce((u, v) => u + v, 0), last = f + st * (k - 1);
        return { q: `Add these ${COUNT[k]} numbers and simplify.\n${S.join(',  ')}`, a: `${k}n + ${t}`,
          x: [['missed-an-n', `${k - 1}n + ${t}`, `Count the n terms again. There is one n in each number, so there are ${k}.`], ['only-used-last-number', `${k}n + ${last}`, `This uses only the ${last} from the last number. Work out ${N.join(' + ')}.`]],
          why: `There are ${k} lots of n, and ${N.join(' + ')} = ${t}.` };
      },
    },
    spot: {
      'same-letter-twice': (r) => {
        const k = r.int(2, 9), l = r.pick(['n', 'k', 'a']), m = { n: 'm', k: 'm', a: 'b' }[l], w = k === 2 ? 'even numbers' : `multiples of ${k}`;
        return { q: `Two numbers are both ${w}. What is their sum always a multiple of?`, form: true, lines: [[`Any two ${w} are ${k}${l} and ${k}${l}`], `Sum = ${k}${l} + ${k}${l} = ${2 * k}${l}`, `The sum is always a multiple of ${2 * k}`], got: `multiple of ${2 * k}`, a: `multiple of ${k}`,
          why: `${k}${l} and ${k}${l} are the same number. Use a different letter for the second number.`, fix: [`Any two ${w} are ${k}${l} and ${k}${m}`, `Sum = ${k}${l} + ${k}${m} = ${k}(${l} + ${m})`, `The sum is always a multiple of ${k}`] };
      },
      'went-up-in-ones': (r) => {
        const kind = r.pick(['odd', 'even']), k = r.int(3, 5), f = kind === 'odd' ? r.pick([1, 3]) : r.pick([0, 2]), l = r.pick(['n', 'k']), bad = seq(k, 1, f, l, 2), good = seq(k, 2, f, l, 2), sum = (st) => `${2 * k}${l} + ${k * f + (st * k * (k - 1)) / 2}`;
        return { q: `Write the sum of ${COUNT[k]} consecutive ${kind} numbers in its simplest form. The smallest is ${good[0]}.`, lines: [maybe(r, `${COUNT[k][0].toUpperCase() + COUNT[k].slice(1)} numbers are needed`), [`The numbers are ${bad.join(', ')}`], `There are ${k} lots of 2${l}, which make ${2 * k}${l}`, `Sum = ${sum(1)}`], got: sum(1), a: sum(2),
          why: `These go up by 1. Consecutive ${kind} numbers go up by 2.`, fix: [`The numbers are ${good.join(', ')}`, `Sum = ${sum(2)}`] };
      },
      'factorised-wrongly': (r) => {
        const k = r.pick([3, 5, 7]), f = r.int(0, 4), S = seq(k, 1, f), t = k * f + (k * (k - 1)) / 2, m = t / k;
        return { q: `Write the sum of these numbers in the form ${k}(n + ?).\n${S.join(',  ')}`, lines: [`There are ${k} lots of n`, `Sum = ${k}n + ${t}`, [`${k}n + ${t} = ${k}(n + ${t})`]], got: `${k}(n + ${t})`, a: `${k}(n + ${m})`,
          why: `The ${t} must be divided by ${k} as well.`, fix: [`${t} ÷ ${k} = ${m}`, `${k}n + ${t} = ${k}(n + ${m})`] };
      },
      'examples-are-not-proof': (r) => {
        const S = r.pick(PROOFS), i = r.int(1, 4), j = r.int(5, 9), k = r.int(10, 14), row = (z) => `${S[1](z)}, which is ${S[2]}`;
        return { q: `Is this a proof that ${S[0]} is always ${S[2]}?`, form: true, lines: [row(i), row(j), maybe(r, row(k)), ['Checking examples proves that it is always true'], 'So it is a proof'], got: 'it is a proof', a: 'it is not a proof',
          why: 'You cannot check every number. Use algebra, so that it works for all of them.', fix: ['Examples do not check every number, so it is not a proof', `Use ${S[3]}`, S[4]] };
      },
      'squared-each-term': (r) => {
        const a = r.int(1, 9), l = r.pick(['n', 'k']), v = a * a;
        return { q: `Simplify (${l} + ${a})^2 − ${l}^2.`, lines: [maybe(r, 'Expand the bracket first'), [`(${l} + ${a})^2 = ${l}^2 + ${v}`], `(${l} + ${a})^2 − ${l}^2 = ${l}^2 + ${v} − ${l}^2`, `This simplifies to ${v}`], got: `simplifies to ${v}`, a: `simplifies to ${2 * a}${l} + ${v}`,
          why: `(${l} + ${a})^2 means (${l} + ${a})(${l} + ${a}). It also has two ${l} terms.`, fix: [`(${l} + ${a})^2 = ${l}^2 + ${2 * a}${l} + ${v}`, `Subtract ${l}^2`, `This simplifies to ${2 * a}${l} + ${v}`] };
      },
    },
  });
})();
