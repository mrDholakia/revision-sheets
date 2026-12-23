/* Quick test and Spot the mistake · Year 7 · Unit 7.06 Probability Diagrams */
(function () {
  const { play, maybe, fmt: F } = RS;
  const n = (v) => F.n(F.round(v, 6)), fr = F.frac;
  const f = (a, b) => '{' + a + '|' + b + '}';
  const show = (a, b) => (f(a, b) === fr(a, b) ? f(a, b) : f(a, b) + ' = ' + fr(a, b)); // {3|6} = {1|2}
  const seq = (k, from = 1) => Array.from({ length: Math.max(0, k) }, (_, i) => i + from);
  const COLS = ['red', 'blue', 'green', 'yellow', 'white', 'black'];
  const PRIMES = [2, 3, 5, 7, 11, 13];
  const INK = [20, 24, 33], WHITE = [255, 255, 255];
  const an = (k) => (k === 8 || k === 11 || k === 18 ? 'an ' : 'a ') + k;
  const times = (k) => k + (k === 1 ? ' time' : ' times');
  const pick2 = (r, pool) => r.shuffle(pool).slice(0, 2); // two of the real mistakes, so the right answer's rank and the options vary
  const spinner = (r, k) => (k === 6 && r.chance(0.5) ? 'An ordinary fair dice is rolled.' : `A fair spinner numbered 1 to ${k} is spun.`);

  /* ---------- drawing helpers ---------- */
  /** probability scale from 0 to 1 with div equal parts; marks = [{ at, label }] */
  function scale(d, o) {
    const x0 = 4, x1 = 76, y = 12, X = (p) => x0 + p * (x1 - x0);
    d.line(x0, y, x1, y, { w: 0.45 });
    for (let i = 0; i <= o.div; i++) d.line(X(i / o.div), y - 1.4, X(i / o.div), y + 1.4, { w: 0.35 });
    d.text('0', x0, y + 4.2, { size: 9 }); d.text('1', x1, y + 4.2, { size: 9 });
    for (const m of o.marks) {
      const x = X(m.at);
      d.line(x, y - 6.5, x, y - 2.6, { w: 0.4 });
      d.poly([[x - 1.1, y - 3.6], [x + 1.1, y - 3.6], [x, y - 1.5]], { fill: INK, w: 0.2 });
      d.text(m.label, x, y - 8.8, { size: 9, bold: true });
    }
  }
  const scaleDia = (div, marks, alt) => ({ w: 80, h: 18, draw: (d) => scale(d, { div, marks }), alt });

  /** filled sample space for two spinners: p across the top, q down the side */
  function gridDia(p, q, op) {
    const c = 7, rows = seq(q), cols = seq(p);
    return { w: (p + 1) * c, h: (q + 1) * c, alt: `sample space diagram: 1 to ${p} across the top, 1 to ${q} down the side, and the ${op === '+' ? 'total' : 'product'} in each cell`, draw: (d) => {
      d.poly([[0, 0], [(p + 1) * c, 0], [(p + 1) * c, c], [0, c]], { fill: [226, 235, 250], w: 0.2 });
      d.poly([[0, c], [c, c], [c, (q + 1) * c], [0, (q + 1) * c]], { fill: [226, 235, 250], w: 0.2 });
      for (let i = 0; i <= q + 1; i++) d.line(0, i * c, (p + 1) * c, i * c, { w: i <= 1 ? 0.45 : 0.25 });
      for (let j = 0; j <= p + 1; j++) d.line(j * c, 0, j * c, (q + 1) * c, { w: j <= 1 ? 0.45 : 0.25 });
      d.text(op, c / 2, c / 2, { size: 9, bold: true });
      cols.forEach((v, j) => d.text(String(v), (j + 1.5) * c, c / 2, { size: 9, bold: true }));
      rows.forEach((v, i) => { d.text(String(v), c / 2, (i + 1.5) * c, { size: 9, bold: true }); cols.forEach((u, j) => d.text(String(op === '+' ? u + v : u * v), (j + 1.5) * c, (i + 1.5) * c, { size: 9 })); });
    } };
  }
  const totals = (p, q) => [].concat(...seq(q).map((i) => seq(p).map((j) => i + j)));

  /** tree diagram with outcomes R and B: p1 = [R, B], p2 = [[R, B] after R, [R, B] after B] */
  function treeDia(p1, p2, alt) {
    const L = ['R', 'B'], y1 = [15, 45], y2 = [[6, 24], [36, 54]];
    const tag = (d, s, x, y) => {
      if (!s) return; // an empty branch: a plain line
      if (s === '?') { d.poly([[x - 2.6, y - 2.9], [x + 2.6, y - 2.9], [x + 2.6, y + 2.9], [x - 2.6, y + 2.9]], { fill: [255, 236, 179], w: 0.3 }); d.text('?', x, y, { size: 10, bold: true }); return; }
      d.poly([[x - 2.6, y - 3.4], [x + 2.6, y - 3.4], [x + 2.6, y + 3.4], [x - 2.6, y + 3.4]], { fill: WHITE, color: WHITE, w: 0.1 });
      d.text(s, x, y, { size: 9.5 });
    };
    return { w: 78, h: 60, alt, draw: (d) => {
      d.text('1st counter', 15, 1, { size: 8 }); d.text('2nd counter', 52, 1, { size: 8 });
      for (let i = 0; i < 2; i++) {
        d.line(2, 30, 29, y1[i]); d.text(L[i], 32, y1[i], { size: 10, bold: true });
        tag(d, p1[i], 15.5, (30 + y1[i]) / 2);
        for (let j = 0; j < 2; j++) {
          d.line(35, y1[i], 68, y2[i][j]); d.text(L[j], 71.5, y2[i][j], { size: 10, bold: true });
          tag(d, p2[i][j], 52, y1[i] + ((52 - 35) / 33) * (y2[i][j] - y1[i]));
        }
      }
    } };
  }
  const treeAlt = (rep) => `tree diagram for taking two counters ${rep ? 'with' : 'without'} replacement, with branches R and B each time`;

  /* ---------- 7.06.01 Probability with dice ---------- */
  play('7.06.01', {
    quick: {
      'part-of-the-total': (r) => {
        const [c1, c2, c3] = r.shuffle(COLS), a = r.int(2, 7), b = r.int(2, 5), c = r.int(2, 5), T = a + b + c; if (a >= b + c) return null;
        return { q: `A bag has ${a} ${c1}, ${b} ${c2} and ${c} ${c3} counters. One is taken at random.\nWhat is P(${c1})?`, a: fr(a, T),
          x: pick2(r, [['compared-with-the-rest', fr(a, b + c), `This compares ${c1} with the other ${b + c} counters. Divide by **all** ${T} counters.`], ['one-colour-out-of-three', '{1|3}', 'There are 3 colours, but the colours are not equally likely. Count the counters.'], ['one-counter-out-of-total', fr(1, T), `One counter is taken, but ${a} of the ${T} counters are ${c1}.`]]),
          why: `Total = ${a} + ${b} + ${c} = ${T}. ${a} of them are ${c1}, so P(${c1}) = ${show(a, T)}.` };
      },
      'more-than-or-at-least': (r) => {
        const k = r.pick([5, 6, 6, 8, 9, 10]), at = r.chance(0.5), t = r.int(2, k - 2), c = at ? k - t + 1 : k - t, w = at ? c - 1 : c + 1; if (c === t) return null;
        return { q: `${spinner(r, k)}\nWhat is the probability of ${at ? `at least ${t}` : `a number greater than ${t}`}?`, a: fr(c, k),
          x: [['wrong-boundary', fr(w, k), at ? `This leaves out ${t}. "At least ${t}" means ${t} or more.` : `This counts ${t} as well. ${t} is not greater than ${t}.`], ['used-number-in-question', fr(t, k), `This uses the ${t} from the question. Count how many numbers you want.`]],
          why: `The numbers are ${seq(c, k - c + 1).join(', ')}. That is ${c} out of ${k}, so P = ${show(c, k)}.` };
      },
      'as-a-percentage': (r) => {
        const T = r.pick([10, 20, 25, 50]), a = r.int(2, T - 2), [c1, c2] = r.shuffle(COLS); if (2 * a === T) return null;
        return { q: `A bag has ${T} counters. ${a} are ${c1} and the rest are ${c2}. One is taken at random.\nWhat is P(${c1}) as a percentage?`, a: `${(100 * a) / T}%`,
          x: [['number-as-percentage', `${a}%`, `There are ${a} ${c1} counters, but they are out of ${T}, not out of 100.`], ['other-colour', `${100 - (100 * a) / T}%`, `This is the probability of ${c2}.`]],
          why: `P(${c1}) = ${f(a, T)} = ${f((100 * a) / T, 100)} = ${(100 * a) / T}%.` };
      },
      'not-happening': (r) => {
        const p = r.int(12, 88); if (p % 10 === 0 || p === 50 || p % 10 === 5 && r.chance(0.5)) return null;
        const w = r.pick(['a bus is late', 'it rains tomorrow', 'a team wins its match', 'a seed grows']);
        const no = { 'a bus is late': 'the bus is **not** late', 'it rains tomorrow': 'it does **not** rain tomorrow', 'a team wins its match': 'the team does **not** win', 'a seed grows': 'the seed does **not** grow' }[w];
        return { q: `The probability that ${w} is ${n(p / 100)}.\nWhat is the probability that ${no}?`, a: n((100 - p) / 100),
          x: [['subtraction-slip', n((110 - p) / 100), `Check by adding: ${n(p / 100)} + ${n((110 - p) / 100)} is more than 1.`], ['same-probability', n(p / 100), 'This is the probability that it does happen.']],
          why: `The two probabilities add up to 1. 1 − ${n(p / 100)} = ${n((100 - p) / 100)}.` };
      },
      'missing-probability': (r) => {
        const a = 5 * r.int(2, 9), b = 5 * r.int(2, 9), c = 100 - a - b; if (c < 10 || a === b || a + b === 50) return null;
        const only = 100 - Math.max(a, b);
        return { q: `A spinner can land on A, B or C. P(A) = ${n(a / 100)} and P(B) = ${n(b / 100)}.\nWhat is P(C)?`, a: n(c / 100),
          x: [['did-not-subtract', n((a + b) / 100), 'This is P(A) + P(B). Now take it away from 1.'], ['took-only-one-away', n(only / 100), 'Only one of the probabilities was taken away from 1.']],
          why: `All the probabilities add up to 1. ${n(a / 100)} + ${n(b / 100)} = ${n((a + b) / 100)}, and 1 − ${n((a + b) / 100)} = ${n(c / 100)}.` };
      },
      'dice-has-no-memory': (r) => {
        const m = r.pick([6, 6, 5, 8, 10]), k = r.int(1, m), t = r.int(2, 5), dice = m === 6, p = f(1, m), it = dice ? 'dice' : 'spinner';
        return { q: dice ? `A fair dice is rolled ${t} times. It lands on ${k} every time.\nWhat is the probability that the **next** roll is ${an(k)}?` : `A fair spinner numbered 1 to ${m} is spun ${t} times. It lands on ${k} every time.\nWhat is the probability that the **next** spin is ${an(k)}?`, a: `exactly ${p}`,
          x: [['thinks-it-is-used-up', `less than ${p}`, `The ${it} does not remember. ${an(k)[0].toUpperCase() + an(k).slice(1)} is not used up.`], ['thinks-it-will-carry-on', `more than ${p}`, `The ${it} is fair, so earlier ${dice ? 'rolls' : 'spins'} do not change the next one.`]],
          why: `Every ${dice ? 'roll of a fair dice' : 'spin of this fair spinner'} has ${m} equally likely outcomes. Earlier ${dice ? 'rolls' : 'spins'} make no difference.` };
      },
    },
    spot: {
      'part-to-part': (r) => {
        const [c1, c2] = r.shuffle(COLS), a = r.int(2, 6), b = r.int(a + 1, 9), T = a + b;
        return { q: `A bag has ${a} ${c1} and ${b} ${c2} counters. One is taken at random. Find P(${c1}) in its simplest form.`, lines: [`${c1[0].toUpperCase() + c1.slice(1)} counters: ${a}`, maybe(r, `${c2[0].toUpperCase() + c2.slice(1)} counters: ${b}`), [`P(${c1}) = ${show(a, b)}`]], got: fr(a, b), a: fr(a, T),
          why: `${b} is only the number of ${c2} counters. Divide by the total number of counters.`, fix: [`Total = ${a} + ${b} = ${T}`, `P(${c1}) = ${show(a, T)}`] };
      },
      'boundary': (r) => {
        const k = r.pick([5, 6, 6, 7, 8, 9, 10]), t = r.int(2, k - 2), c = k - t;
        return { q: `${spinner(r, k)} Find P(at least ${t}) in its simplest form.`, lines: [[`At least ${t}: ${seq(c, t + 1).join(', ')}`], `${c} outcomes out of ${k}`, `P(at least ${t}) = ${show(c, k)}`], got: fr(c, k), a: fr(c + 1, k),
          why: `"At least ${t}" means ${t} or more, so ${t} must be in the list.`, fix: [`At least ${t}: ${seq(c + 1, t).join(', ')}`, `P(at least ${t}) = ${show(c + 1, k).replace(/^\{(\d+)\|\1\} = /, '')}`] };
      },
      'number-as-percentage': (r) => {
        const T = r.pick([10, 20, 25, 50]), a = r.int(2, T - 2), [c1, c2] = r.shuffle(COLS);
        return { q: `A bag has ${a} ${c1} and ${T - a} ${c2} counters. One is taken at random. Find P(${c1}) as a percentage.`, lines: [`Total = ${a} + ${T - a} = ${T}`, maybe(r, `P(${c1}) = ${f(a, T)}`), [`${f(a, T)} = ${a}%`]], got: `${a}%`, a: `${(100 * a) / T}%`,
          why: `${a}% means ${a} out of 100. Here it is ${a} out of ${T}.`, fix: [`${f(a, T)} = ${f((100 * a) / T, 100)}`, `= ${(100 * a) / T}%`] };
      },
      'adding-decimals': (r) => {
        const a = r.int(2, 6), b = r.int(11, 29); if (b % 10 === 0 || a + b % 10 > 9 || 10 * a + b > 88) return null;
        const w = a + b, s = 10 * a + b;
        return { q: `A spinner can land on A, B or C. P(A) = ${n(a / 10)} and P(B) = ${n(b / 100)}. Find P(C).`, lines: [maybe(r, 'P(A) + P(B) + P(C) = 1'), [`P(A) + P(B) = ${n(a / 10)} + ${n(b / 100)} = ${n(w / 100)}`], `P(C) = 1 − ${n(w / 100)} = ${n(1 - w / 100)}`], got: n(1 - w / 100), a: n(1 - s / 100),
          why: `${n(a / 10)} is ${10 * a} hundredths, not ${a} hundredths. Line up the decimal points.`, fix: [`${n(a / 10)} + ${n(b / 100)} = ${n(s / 100)}`, `P(C) = 1 − ${n(s / 100)} = ${n(1 - s / 100)}`] };
      },
      'one-is-not-prime': (r) => {
        const k = r.int(5, 12), ps = PRIMES.filter((p) => p <= k), c = ps.length, card = r.chance(0.5);
        return { q: `${card ? `Cards are numbered 1 to ${k}. One is picked at random.` : `A fair spinner numbered 1 to ${k} is spun.`} Find P(prime number) in its simplest form.`, lines: [maybe(r, `There are ${k} equally likely outcomes`), [`Prime numbers: ${[1].concat(ps).join(', ')}`], `P(prime) = ${show(c + 1, k)}`], got: fr(c + 1, k), a: fr(c, k),
          why: '1 is not a prime number. A prime number has exactly two factors.', fix: [`Prime numbers: ${ps.join(', ')}`, `P(prime) = ${show(c, k)}`] };
      },
      'subtraction-slip': (r) => {
        const p = r.int(12, 88); if (p % 10 === 0 || p === 55) return null;
        const [w, no] = r.pick([['a bus is late', 'the bus is not late'], ['a team wins its match', 'the team does not win'], ['a seed grows', 'the seed does not grow']]);
        return { q: `The probability that ${w} is ${n(p / 100)}. Find the probability that ${no}.`, lines: ['The two probabilities add up to 1', maybe(r, `So work out 1 − ${n(p / 100)}`), [`1 − ${n(p / 100)} = ${n((110 - p) / 100)}`]], got: n((110 - p) / 100), a: n((100 - p) / 100),
          why: `Check by adding: ${n(p / 100)} and ${n((110 - p) / 100)} make 1.1, not 1.`, fix: [`1 − ${n(p / 100)} = ${n((100 - p) / 100)}`, `Check: ${n(p / 100)} + ${n((100 - p) / 100)} = 1`] };
      },
    },
  });

  /* ---------- 7.06.02 The probability scale ---------- */
  const word = (a, b) => (2 * a === b ? 'even chance' : 2 * a < b ? 'unlikely' : 5 * a >= 4 * b ? 'very likely' : 'likely');
  play('7.06.02', {
    quick: {
      'close-to-the-ends': (r) => {
        const hi = r.chance(0.5), t = r.pick(['0.05', '0.1', '0.08', '0.12', '10%', '5%', '{1|10}', '{1|8}']);
        const u = { '0.05': '0.95', '0.1': '0.9', '0.08': '0.92', '0.12': '0.88', '10%': '90%', '5%': '95%', '{1|10}': '{9|10}', '{1|8}': '{7|8}' }[t], p = hi ? u : t;
        return hi ? { q: `The probability of an event is ${p}.\nWhich word best describes it?`, a: 'very likely', x: [['near-one-means-certain', 'certain', 'Certain means the probability is exactly 1. This might still not happen.'], ['scale-back-to-front', 'unlikely', 'Unlikely is for probabilities below {1|2}. This is close to 1.']], why: `${p} is close to 1 but not equal to 1, so the event is very likely.` }
          : { q: `The probability of an event is ${p}.\nWhich word best describes it?`, a: 'unlikely', x: [['near-zero-means-impossible', 'impossible', 'Impossible means the probability is exactly 0. This could still happen.'], ['scale-back-to-front', 'likely', 'Likely is for probabilities above {1|2}. This is close to 0.']], why: `${p} is close to 0 but not equal to 0, so the event is unlikely.` };
      },
      'close-to-a-half': (r) => {
        const lo = r.chance(0.5), p = r.pick(lo ? ['0.45', '0.4', '0.48', '45%', '40%', '{2|5}', '{4|9}'] : ['0.55', '0.6', '0.52', '55%', '60%', '{3|5}', '{5|9}']);
        return { q: `The probability of an event is ${p}.\nWhich word best describes it?`, a: lo ? 'unlikely' : 'likely',
          x: [['near-half-means-even', 'even chance', 'Even chance means exactly {1|2}. This is close to {1|2}, but not equal to it.'], ['wrong-side-of-half', lo ? 'likely' : 'unlikely', `${p} is ${lo ? 'less' : 'more'} than {1|2}.`]],
          why: `${p} is ${lo ? 'less' : 'more'} than {1|2}, so the event is ${lo ? 'unlikely' : 'likely'}.` };
      },
      'which-arrow': (r) => {
        const [a, b] = r.pick([[1, 3], [3, 1], [1, 4], [4, 1], [2, 3], [3, 2], [1, 2], [2, 1], [1, 5], [5, 1], [3, 5], [5, 3], [3, 7], [7, 3]]), T = a + b, p = a / T, [c1, c2] = r.shuffle(COLS);
        const c = r.shuffle([['opposite-colour', b / T, `This arrow is at ${f(b, T)}. That is the probability of ${c2}.`], ['two-colours-means-half', 0.5, 'This is an even chance. There are 2 colours, but the numbers of counters are different.']].concat(a < b ? [['compared-with-other-colour', a / b, `This arrow is at ${f(a, b)}. Divide by all ${T} counters, not by the ${b} ${c2} ones.`]] : [])).slice(0, 2);
        const all = [p, c[0][1], c[1][1]].sort((x, y) => x - y); if (all[1] - all[0] < 0.07 || all[2] - all[1] < 0.07) return null;
        const L = (v) => 'PQR'[all.indexOf(v)];
        return { q: `A bag holds ${a} ${c1} and ${b} ${c2} counters. One is taken at random.\nWhich arrow shows P(${c1})?`, a: 'Arrow ' + L(p), diagram: scaleDia(T, all.map((v, i) => ({ at: v, label: 'PQR'[i] })), `probability scale from 0 to 1 split into ${T} equal parts, with arrows P, Q and R from left to right`),
          x: c.map(([t, v, s]) => [t, 'Arrow ' + L(v), s]), why: `There are ${T} counters and ${a === 1 ? '1 is' : a + ' are'} ${c1}, so P(${c1}) = ${f(a, T)}. The scale has ${T} equal parts: count ${a} from 0.` };
      },
      'read-the-scale': (r) => {
        const N = r.pick([5, 6, 7, 8, 9, 10]), k = r.int(1, N - 1); if (2 * k === N) return null;
        return { q: 'What probability does the arrow show?', a: fr(k, N), diagram: scaleDia(N, [{ at: k / N, label: '' }], `probability scale from 0 to 1 split into equal parts, with one arrow`),
          x: [['counted-marks', fr(k + 1, N + 1), 'This counts the marks. Count the **spaces** between the marks.'], ['counted-from-one', fr(N - k, N), 'This counts back from 1. Start at 0.']],
          why: `The scale has ${N} equal parts and the arrow is ${k === 1 ? '1 part' : k + ' parts'} from 0, so it shows ${show(k, N)}.` };
      },
      'how-many-counters': (r) => {
        const N = r.pick([4, 5, 8, 10]), k = r.int(1, N - 1), m = r.int(2, 5), T = N * m, c = r.pick(COLS); if (2 * k === N || (2 * k > N && r.chance(0.4))) return null;
        return { q: `The arrow shows the probability of taking a ${c} counter from a bag of ${T} counters.\nHow many ${c} counters are in the bag?`, a: String(k * m), diagram: scaleDia(N, [{ at: k / N, label: c }], `probability scale from 0 to 1 split into ${N} equal parts, with an arrow labelled ${c}`),
          x: [['read-parts-only', String(k), `The arrow is at ${f(k, N)}. Now find ${f(k, N)} of ${T}.`], ['counted-from-one', String((N - k) * m), `This is the number of counters that are not ${c}.`]],
          why: `The arrow is at ${f(k, N)}. ${T} ÷ ${N} = ${m}, and ${m} × ${k} = ${k * m}.` };
      },
      'best-bag': (r) => {
        const c1 = 'red', c2 = 'blue', b1 = r.int(2, 4), a1 = b1 + r.int(1, 3), a2 = a1 + r.int(1, 4), b2 = a2 + r.int(-1, 4), b3 = r.int(1, b1 - 1), a3 = r.int(1, b3 + 1);
        const p = (a, b) => a / (a + b); if (p(a1, b1) <= p(a2, b2) + 0.04 || p(a1, b1) <= p(a3, b3) + 0.04 || b2 < 2) return null;
        const t = (a, b) => `${a} ${c1} and ${b} ${c2}`;
        return { q: `One counter is taken at random from a bag.\nWhich bag gives the **best** chance of ${c1}?`, a: t(a1, b1),
          x: [['most-red-counters', t(a2, b2), `This has the most ${c1} counters, but P(${c1}) = ${show(a2, a2 + b2)}. Look at the fraction that is ${c1}.`], ['fewest-other-counters', t(a3, b3), `This has the fewest ${c2} counters, but P(${c1}) is only ${show(a3, a3 + b3)}.`]],
          why: `P(${c1}) = ${show(a1, a1 + b1)}. This is bigger than ${fr(a2, a2 + b2)} and ${fr(a3, a3 + b3)}.` };
      },
      'not-a-probability': (r) => {
        const neg = r.chance(0.45), d = r.int(1, 9), form = r.pick(['dec', 'pct', 'fr']);
        const a = neg ? (form === 'pct' ? `−${10 * d}%` : `−0.${d}`) : form === 'pct' ? `${100 + 5 * d}%` : form === 'fr' ? f(d + 3, d + 2) : `1.${d}`;
        const small = r.pick(['0.02', '0.5%', '1%', '{1|100}', '0.99', '99%', '{99|100}']), end = r.pick(['0', '1']);
        return { q: 'Which of these **cannot** be a probability?', a,
          x: [['ends-not-allowed', end, end === '0' ? 'An impossible event has probability 0.' : 'A certain event has probability 1.'], ['near-the-end-not-allowed', small, `${small} is between 0 and 1, so it can be a probability.`]],
          why: `Probabilities go from 0 to 1. ${a} is ${neg ? 'less than 0' : 'more than 1'}.` };
      },
    },
    spot: {
      'part-to-part': (r) => {
        const a = r.int(1, 5), b = r.int(a + 1, 8), T = a + b, [c1, c2] = r.shuffle(COLS);
        return { q: `A bag holds ${a} ${c1} and ${b} ${c2} counters. Where should the arrow for P(${c1}) point on a scale from 0 to 1?`, lines: [[`P(${c1}) = ${f(a, b)}`], maybe(r, `${f(a, b)} is between 0 and 1`), `The arrow points to ${fr(a, b)}`], got: fr(a, b), a: fr(a, T),
          why: `${b} is only the ${c2} counters. There are ${T} counters altogether.`, fix: [`Total = ${a} + ${b} = ${T}`, `The arrow points to ${show(a, T)}`] };
      },
      'small-means-impossible': (r) => {
        const k = r.pick([10, 12, 16, 20, 25]), t = r.int(1, k);
        return { q: `A fair spinner numbered 1 to ${k} is spun. Describe the chance of getting ${an(t)}.`, lines: [maybe(r, `${k} equally likely outcomes`), `P(${t}) = ${f(1, k)}`, `${f(1, k)} is close to 0`, [`So getting ${an(t)} is impossible`]], got: 'impossible', a: 'unlikely',
          why: `Impossible means the probability is exactly 0. ${an(t)[0].toUpperCase() + an(t).slice(1)} can still happen.`, fix: [`${f(1, k)} is less than {1|2} but more than 0`, `So getting ${an(t)} is unlikely`] };
      },
      'two-colours-even-chance': (r) => {
        const a = r.int(2, 9), b = r.int(2, 9), [c1, c2] = r.shuffle(COLS), T = a + b; if (a === b || T < 4) return null;
        const w = word(a, T);
        return { q: `A bag holds ${a} ${c1} and ${b} ${c2} counters. One is taken at random. Describe the chance that it is ${c1}.`, lines: [`The counter is ${c1} or ${c2}`, [`The two colours are equally likely`], maybe(r, `P(${c1}) = {1|2}`), `The chance is: even chance`], got: 'even chance', a: w,
          why: `The numbers of counters are different, so the two colours are not equally likely.`, fix: [`P(${c1}) = ${show(a, T)}`, `This is ${2 * a < T ? 'less' : 'more'} than {1|2}, so it is ${w}`] };
      },
      'counted-marks': (r) => {
        const N = r.pick([4, 5, 6, 7, 8, 9, 10]), k = r.int(1, N - 1), c = r.pick(COLS); if (2 * k === N) return null;
        return { q: `The arrow shows the probability of taking a ${c} counter. What is this probability?`, diagram: scaleDia(N, [{ at: k / N, label: c }], `probability scale from 0 to 1 split into equal parts, with an arrow labelled ${c}`),
          lines: [[`The scale has ${N + 1} equal parts`], `The arrow is ${k === 1 ? '1 part' : k + ' parts'} from 0`, `P(${c}) = ${show(k, N + 1)}`], got: fr(k, N + 1), a: fr(k, N),
          why: `There are ${N + 1} marks, but only ${N} spaces between them. Count the spaces.`, fix: [`The scale has ${N} equal parts`, `P(${c}) = ${show(k, N)}`] };
      },
      'twice-as-likely': (r) => {
        const b = 5 * r.int(1, 6), g = 100 - 3 * b, [c1, c2, c3] = r.shuffle(COLS), s = 3 * b, h = s / 2;
        return { q: `A bag has only ${c1}, ${c2} and ${c3} counters. P(${c3}) = ${n(g / 100)}. P(${c1}) is twice P(${c2}). Find P(${c2}).`, lines: [`P(${c1}) + P(${c2}) = 1 − ${n(g / 100)} = ${n(s / 100)}`, [`2 × P(${c2}) = ${n(s / 100)}`], `P(${c2}) = ${n(s / 100)} ÷ 2 = ${n(h / 100)}`], got: n(h / 100), a: n(b / 100),
          why: `P(${c1}) is 2 lots of P(${c2}). With P(${c2}) itself, that makes 3 lots.`, fix: [`3 × P(${c2}) = ${n(s / 100)}`, `P(${c2}) = ${n(s / 100)} ÷ 3 = ${n(b / 100)}`] };
      },
    },
  });

  /* ---------- 7.06.03 Relative frequency ---------- */
  const PAIRS = [[3, 5], [6, 14], [12, 13], [9, 16], [8, 12], [16, 24], [18, 32], [15, 35], [22, 28], [7, 13], [9, 11], [24, 26], [10, 15], [4, 16], [11, 14]];
  const people = (r, k) => { const s = []; while (s.length < k) { const a = r.name(); if (!s.includes(a)) s.push(a); } return s; };
  /* calculator on: awkward numbers of trials, rounded only at the end */
  const fix = (a, b, dp) => F.n(Math.round((a * 10 ** dp) / b) / 10 ** dp, { dp }); // a ÷ b rounded, always dp places
  const pct = (a, b) => fix(100 * a, b, 1) + '%';
  /** a ÷ b as the display shows it: cut off with dots if it does not stop */
  const cut = (a, b, dp = 3) => ((a * 10 ** dp) % b === 0 ? F.n(a / b) : F.n(Math.floor((a * 10 ** dp) / b) / 10 ** dp, { dp }) + '…');
  const cutS = (a, b, dp) => cut(a, b, dp).replace(/(\d)$/, '$1.'); // at the end of a sentence
  /** needs rounding to dp places, and is not close to a halfway value */
  const awkward = (a, b, dp) => (a * 10 ** dp) % b !== 0 && Math.abs(((a * 10 ** dp) / b) % 1 - 0.5) > 0.03;
  const next = (a, b, dp) => Math.floor((a * 10 ** (dp + 1)) / b) % 10; // the first digit that is cut off
  const wrongWay = (a, b, dp) => F.n((next(a, b, dp) >= 5 ? Math.floor((a * 10 ** dp) / b) : Math.ceil((a * 10 ** dp) / b)) / 10 ** dp, { dp });
  const wayNote = (a, b, dp) => `The ${dp === 1 ? '2nd' : '3rd'} decimal place is ${next(a, b, dp)}, so round ${next(a, b, dp) >= 5 ? 'up' : 'down'}.`;
  /** two of the real mistakes: choose first whether the right answer is the smallest, middle or biggest. pool = [tag, text, feedback] */
  const choose = (r, a, pool, gap = 0) => {
    const v = (t) => +/[\d.]+/.exec(t)[0], A = v(a), p = r.shuffle(pool.filter((x) => Math.abs(v(x[1]) - A) > gap + 1e-9)), lo = p.filter((x) => v(x[1]) < A), hi = p.filter((x) => v(x[1]) > A);
    const t = r.int(0, 2), c = t === 0 ? hi.slice(0, 2) : t === 2 ? lo.slice(0, 2) : [...lo.slice(0, 1), ...hi.slice(0, 1)];
    return c.length < 2 || v(c[0][1]) === v(c[1][1]) || Math.abs(v(c[0][1]) + v(c[1][1]) - 2 * A) < 1e-6 ? null : c;
  };
  const DROPS = [
    { q: 'A drawing pin is dropped', tr: 'drops', yes: 'point up', no: 'point down', e: 'point up', o: 'point down' },
    { q: 'A bent coin is spun', tr: 'spins', yes: 'on heads', no: 'on tails', e: 'heads', o: 'tails' },
    { q: 'A bottle top is dropped', tr: 'drops', yes: 'face up', no: 'face down', e: 'face up', o: 'face down' },
  ];
  /** T trials, u of them "yes"; both can be any number (u is not made from a whole percentage, or every answer would end near .0) */
  const results = (r, lo, hi) => { const c = r.pick(DROPS), T = r.int(lo, hi), u = r.int(Math.ceil(0.18 * T), Math.floor(0.82 * T)), w = T - u; return T % 10 === 0 || Math.abs(u - w) < 5 ? null : { c, T, u, w }; };
  /** two pupils with the same bent coin: one did many more spins. Their results differ, but only by as much as one coin could give */
  const pair = (r) => {
    const [A, B] = people(r, 2); let n1 = r.int(31, 68), n2 = r.int(112, 189); if (n1 % 10 === 0 || n2 % 10 === 0) return null; if (r.chance(0.5)) [n1, n2] = [n2, n1];
    const u1 = r.int(Math.ceil(0.25 * n1), Math.floor(0.75 * n1)), u2 = r.int(Math.ceil(0.25 * n2), Math.floor(0.75 * n2)), T = n1 + n2, gap = Math.abs(u1 / n1 - u2 / n2); return gap < 0.08 || gap > 0.2 ? null : { A, B, n1, n2, u1, u2, U: u1 + u2, T };
  };

  play('7.06.03', {
    quick: {
      'divide-by-all-trials': (r) => {
        let [u, w] = r.pick(PAIRS); if (r.chance(0.3)) [u, w] = [w, u]; const T = u + w, big = u > w;
        return { q: `A drawing pin is dropped. It lands point up ${times(u)} and point down ${times(w)}.\nWhat is the relative frequency of point up?`, a: fr(u, T),
          x: pick2(r, [['other-outcome', fr(w, T), 'This is the relative frequency of point down.'], ['two-outcomes-means-half', '{1|2}', 'There are two outcomes, but they may not be equally likely. Use the results.'], big ? ['divided-the-wrong-way', fr(w, u), `This divides the point down number by the point up number. Divide ${u} by all the drops.`] : ['divided-by-other-outcome', fr(u, w), `${w} is only the number of times it landed point down. Divide by all the drops.`]]),
          why: `Number of drops = ${u} + ${w} = ${T}. Relative frequency = ${show(u, T)}.` };
      },
      'expected-number': (r) => {
        const s = r.pick([5, 8, 10]), k = r.int(2, s - 2), N = s * r.pick([4, 6, 8, 10, 12, 20]), c = r.pick(COLS); if (2 * k === s) return null;
        return { q: `A fair spinner has ${s} equal sections. ${k} of them are ${c}. It is spun ${N} times.\nHow many times would you expect it to land on ${c}?`, a: String((N / s) * k),
          x: [['one-section-only', String(N / s), `This is for one section. ${k} sections are ${c}.`], ['half-because-two-outcomes', String(N / 2), `${c[0].toUpperCase() + c.slice(1)} and not ${c} are not equally likely.`]],
          why: `P(${c}) = ${f(k, s)}. Expected number = ${f(k, s)} × ${N} = ${(N / s) * k}.` };
      },
      'estimate-more-trials': (r) => {
        const n1 = r.pick([20, 25, 40, 50]), u = r.int(4, n1 - 4), k = r.pick([2, 3, 4, 5, 10]), M = n1 * k; if (M % 2) return null;
        return { q: `A drawing pin is dropped ${n1} times. It lands point up ${u} times.\nEstimate how many times it will land point up in ${M} drops.`, a: String(u * k),
          x: [['added-the-extra-drops', String(u + M - n1), `This adds the ${M - n1} extra drops. They will not all land point up.`], ['two-outcomes-means-half', String(M / 2), 'Point up and point down may not be equally likely. Use the results.']],
          why: `${M} is ${k} times as many drops as ${n1}, so expect about ${k} times as many: ${u} × ${k} = ${u * k}.` };
      },
      'best-estimate': (r) => {
        const [A, B, C] = people(r, 3), big = r.pick([100, 200]), pb = r.pick([30, 35, 36, 40, 60, 64, 65]) / 100, mid = r.pick([10, 20]), sm = r.pick([20, 30, 40]), hi = r.pick([80, 90]) / 100;
        const rows = r.shuffle([[A, big, Math.round(big * pb)], [B, mid, mid * hi], [C, sm, sm / 2]]);
        return { q: 'Three pupils spin the same bent coin. The table shows their results.\nWhose results give the best estimate of P(heads)?', a: A,
          diagram: { w: 66, h: 32, alt: 'table of results: ' + rows.map(([p, t, h]) => `${p} ${t} spins, ${h} heads`).join('; '), draw: (d) => {
            d.poly([[0, 0], [66, 0], [66, 8], [0, 8]], { fill: [226, 235, 250], w: 0.3 });
            for (let i = 0; i <= 4; i++) d.line(0, 8 * i, 66, 8 * i, { w: 0.3 });
            for (const x of [0, 26, 46, 66]) d.line(x, 0, x, 32, { w: 0.3 });
            ['Pupil', 'Spins', 'Heads'].forEach((t, j) => d.text(t, [13, 36, 56][j], 4, { size: 9, bold: true }));
            rows.forEach((row, i) => row.forEach((t, j) => d.text(String(t), [13, 36, 56][j], 8 * i + 12, { size: 9 })));
          } },
          x: [['highest-relative-frequency', B, `${B} has the highest relative frequency, but only ${mid} spins. That is not many trials.`], ['nearest-to-half', C, `${C} got exactly half heads, but the coin is bent, so P(heads) may not be {1|2}.`]],
          why: `More trials usually give a better estimate. ${A} did the most spins: ${big}.` };
      },
      'put-results-together': (r) => {
        const [A, B] = people(r, 2), [n1, n2] = r.pick([[10, 40], [20, 30], [20, 80], [40, 60], [40, 10], [80, 20], [30, 20]]), a = (n1 / 10) * r.int(2, 8), b = (n2 / 10) * r.int(2, 8), T = n1 + n2; if (a / n1 === b / n2) return null;
        const pc = (v) => n(100 * v) + '%', av = (a / n1 + b / n2) / 2, more = n1 > n2 ? [A, a / n1] : [B, b / n2];
        return { q: `${A} spins a coin ${n1} times and gets ${a} heads. ${B} spins the same coin ${n2} times and gets ${b} heads.\nUse **all** the results to estimate P(heads) as a percentage.`, a: pc((a + b) / T),
          x: [['averaged-the-two', pc(av), `This is halfway between the two pupils, but one did more spins. Add the heads and add the spins.`], ['used-pupil-with-more-spins', pc(more[1]), `This uses only the results of ${more[0]}. Use the spins of both pupils.`]],
          why: `Heads: ${a} + ${b} = ${a + b}. Spins: ${n1} + ${n2} = ${T}. ${f(a + b, T)} = ${pc((a + b) / T)}.` };
      },
      'is-it-biased': (r) => {
        const N = r.pick([60, 90, 120, 180]), e = N / 6, s = 2 * e + r.int(0, 5), k = r.int(1, 6);
        return { q: `A dice is rolled ${N} times. It lands on ${k} a total of ${s} times.\nDo you think it is biased?`, a: `Yes. Expect **about** ${e} from a fair dice`,
          x: [['expects-exact-number', `Yes. Expect **exactly** ${e} from a fair dice`, `${e} is what we expect, but a fair dice can give a few more or a few less.`], ['anything-can-happen', 'No. Any number of times is possible', `It is possible, but ${s} is far more than ${e}, and ${N} rolls is a lot.`]],
          why: `Expected number = ${N} ÷ 6 = ${e}. ${s} is far more than this, so the dice may be biased.` };
      },
    },
    spot: {
      'divided-by-other-outcome': (r) => {
        const [u, w] = r.pick(PAIRS), T = u + w;
        return { q: `A drawing pin lands point up ${times(u)} and point down ${times(w)}. Find the relative frequency of point up in its simplest form.`, lines: [maybe(r, 'Relative frequency = times it happened ÷ number of trials'), `Point up: ${u}`, [`Number of trials: ${w}`], `Relative frequency = ${show(u, w)}`], got: fr(u, w), a: fr(u, T),
          why: `${w} is only the times it landed point down. The trials are all the drops.`, fix: [`Number of trials: ${u} + ${w} = ${T}`, `Relative frequency = ${show(u, T)}`] };
      },
      'one-section-only': (r) => {
        const s = r.pick([5, 6, 8, 10]), k = r.int(2, s - 2), N = s * r.pick([5, 6, 8, 10, 12, 20]), c = r.pick(COLS), e = N / s;
        return { q: `A fair spinner has ${s} equal sections. ${k} of them are ${c}. How many times would you expect ${c} in ${N} spins?`, lines: [[`P(${c}) = ${f(1, s)}`], maybe(r, 'Expected number = probability × number of spins'), `${f(1, s)} × ${N} = ${e}`, `Answer: ${e}`], got: String(e), a: String(e * k),
          why: `${k} of the ${s} sections are ${c}, not 1.`, fix: [`P(${c}) = ${f(k, s)}`, `${f(k, s)} × ${N} = ${e * k}`] };
      },
      'added-the-extra': (r) => {
        const n1 = r.pick([20, 25, 40, 50]), u = r.int(4, n1 - 4), k = r.pick([2, 3, 4, 5]), M = n1 * k, x = M - n1;
        return { q: `A drawing pin is dropped ${n1} times. It lands point up ${u} times. Estimate how many times it lands point up in ${M} drops.`, lines: [`${M} − ${n1} = ${x} more drops`, [`So expect ${x} more point up`], `${u} + ${x} = ${u + x}`], got: String(u + x), a: String(u * k),
          why: `The ${x} extra drops will not all land point up. Multiply, do not add.`, fix: [`${M} ÷ ${n1} = ${k} times as many drops`, `${u} × ${k} = ${u * k}`] };
      },
      'bigger-is-better': (r) => {
        const [A, B] = people(r, 2), n1 = 10, n2 = r.pick([50, 100, 200]), a = r.int(6, 9), p = r.int(2, 5) * 10, b = (n2 * p) / 100;
        return { q: `${A} drops a pin ${n1} times and gets ${a} point up. ${B} drops the same pin ${n2} times and gets ${b} point up. Whose results give a better estimate of P(point up)?`, lines: [`${A}: ${f(a, n1)} = ${n(a / n1)}`, `${B}: ${f(b, n2)} = ${n(b / n2)}`, [`A bigger relative frequency is a better estimate`], `Answer: ${A}`], got: A, a: B,
          why: 'The size of the relative frequency does not matter. More trials give a better estimate.', fix: [`${n2} drops is more than ${n1} drops`, `Answer: ${B}`] };
      },
      'averaged-the-two': (r) => {
        const [A, B] = people(r, 2), [n1, n2] = r.pick([[10, 40], [20, 30], [20, 80], [40, 60], [40, 10], [80, 20], [30, 20]]), a = (n1 / 10) * r.int(2, 8), b = (n2 / 10) * r.int(2, 8), T = n1 + n2, p = a / n1, q = b / n2, av = (p + q) / 2; if (p === q) return null;
        return { q: `${A} gets ${a} heads in ${n1} spins of a coin. ${B} gets ${b} heads in ${n2} spins of the same coin. Use all the results to estimate P(heads).`, lines: [`${A}: ${f(a, n1)} = ${n(p)}`, `${B}: ${f(b, n2)} = ${n(q)}`, [`P(heads) = (${n(p)} + ${n(q)}) ÷ 2 = ${n(av)}`]], got: n(av), a: n((a + b) / T),
          why: `The two pupils did different numbers of spins, so do not find the mean. Put all the results together.`, fix: [`Heads: ${a} + ${b} = ${a + b},  spins: ${n1} + ${n2} = ${T}`, `P(heads) = ${f(a + b, T)} = ${n((a + b) / T)}`] };
      },
    },
    calc: {
      quick: {
        'relative-frequency-2dp': (r) => {
          const t = results(r, 61, 289); if (!t) return null; const { c, T, u, w } = t; if (!awkward(u, T, 2)) return null; const a = fix(u, T, 2), all = `Divide by all the ${c.tr}.`;
          const x = [['other-outcome', fix(w, T, 2), `This is the relative frequency of ${c.o}.`],
            u < w ? ['divided-by-other-outcome', fix(u, w, 2), `${w} is only the number of times it landed ${c.no}. ${all}`] : ['divided-the-wrong-way', fix(w, u, 2), `This is ${w} ÷ ${u}. Divide ${u} by all the ${c.tr}.`]];
          if (r.chance(0.4)) x.push(['two-outcomes-means-half', '0.50', 'There are two outcomes, but they may not be equally likely. Use the results.']); // not in every question, or pupils learn to strike it out
          if (next(u, T, 2) > 2) x.push(['rounded-the-wrong-way', wrongWay(u, T, 2), `The display shows ${cutS(u, T, 4)} ${wayNote(u, T, 2)}`]);
          const p = choose(r, a, x); if (!p) return null;
          return { q: `${c.q}. It lands ${c.yes} ${times(u)} and ${c.no} ${times(w)}.\nWhat is the relative frequency of ${c.e}, to 2 decimal places?`, calc: true, a, x: p,
            why: `Number of ${c.tr} = ${u} + ${w} = ${T}. ${u} ÷ ${T} = ${cutS(u, T, 4)} This is ${a} to 2 decimal places.` };
        },
        'relative-frequency-percentage': (r) => {
          const t = results(r, 61, 289); if (!t) return null; const { c, T, u, w } = t; if (!awkward(100 * u, T, 1)) return null; const a = pct(u, T);
          const x = [['other-outcome', pct(w, T), `This is for the ${w} ${c.tr} that did not land ${c.yes}.`]];
          x.push(u < w ? ['divided-by-other-outcome', pct(u, w), `This is ${u} ÷ ${w}. Divide by all the ${c.tr}, ${T}.`] : ['divided-the-wrong-way', pct(w, u), `This is ${w} ÷ ${u}. Divide ${u} by all the ${c.tr}, ${T}.`]);
          if (next(100 * u, T, 1) > 2) x.push(['rounded-the-wrong-way', wrongWay(100 * u, T, 1) + '%', `The display shows ${cutS(100 * u, T)} ${wayNote(100 * u, T, 1)}`]);
          if (awkward(u, T, 2) && r.chance(0.2)) x.push(['rounded-too-soon', fix(100 * +fix(u, T, 2), 1, 1) + '%', `This rounds ${cut(u, T, 4)} to ${fix(u, T, 2)} first. Round only at the end.`]);
          const p = choose(r, a, x); if (!p) return null;
          return { q: `${c.q} ${T} times. It lands ${c.yes} ${times(u)}.\nWork out the relative frequency of ${c.e} as a percentage, to 1 decimal place.`, calc: true, a, x: p, why: `${u} ÷ ${T} × 100 = ${cutS(100 * u, T)} This is ${a} to 1 decimal place.` };
        },
        'expected-from-results': (r) => {
          const t = results(r, 61, 189); if (!t) return null; const { c, T, u, w } = t, N = 10 * r.int(31, 95); if (!awkward(u * N, T, 0) || (u * 1000) % T === 0) return null; const ab = (v) => `About ${v}`, a = ab(fix(u * N, T, 0)), one = +fix(u, T, 1);
          const x = [['rounded-too-soon', ab(Math.round(one * N)), `This rounds the relative frequency to ${n(one)} first. Round only at the end.`], ['other-outcome', ab(fix(w * N, T, 0)), `This is the number that would not land ${c.yes}.`],
            ['added-the-extra-trials', ab(u + N - T), `This adds the ${N - T} extra ${c.tr}. They will not all land ${c.yes}.`], ['two-outcomes-means-half', ab(N / 2), 'The two outcomes may not be equally likely. Use the results.']];
          const p = choose(r, a, x, 4); if (!p) return null;
          return { q: `${c.q} ${T} times. It lands ${c.yes} ${times(u)}.\nEstimate how many times it will land ${c.yes} in ${N} ${c.tr}. Round only at the end, to the nearest whole number.`, calc: true, a, x: p,
            why: `Relative frequency = ${u} ÷ ${T} = ${cutS(u, T)} Expected number = ${u} ÷ ${T} × ${N} = ${cut(u * N, T, 2)}, so about ${fix(u * N, T, 0)}.` };
        },
        'expected-from-a-percentage': (r) => {
          const p = r.chance(0.3) ? r.int(31, 98) : r.int(121, 448), N = r.int(151, 489), c = r.pick(COLS); if (p % 10 === 0 || N % 10 === 0 || !awkward(p * N, 1000, 0)) return null; const P = n(p / 10), ab = (v) => `About ${v}`, a = ab(fix(p * N, 1000, 0)), ro = Math.round(p / 10);
          const x = [['other-outcome', ab(fix((1000 - p) * N, 1000, 0)), `This is the number of spins that would not land on ${c}.`], ['divided-by-the-percentage', ab(fix(10 * N, p, 0)), `This is ${N} ÷ ${P}. Multiply ${N} by the probability.`], ['rounded-too-soon', ab(fix(ro * N, 100, 0)), `This rounds ${P}% to ${ro}% first. Round only at the end.`]];
          if (p < 100) x.push(['percentage-as-tenths', ab(fix(p * N, 100, 0)), `This uses ${n(p / 100)}, but ${P}% = ${n(p / 1000)}.`]);
          const w = choose(r, a, x); if (!w) return null;
          return { q: `The probability that a spinner lands on ${c} is ${P}%. It is spun ${N} times.\nHow many times would you expect it to land on ${c}? Round only at the end, to the nearest whole number.`, calc: true, a, x: w,
            why: `${P}% = ${n(p / 1000)}. Expected number = ${n(p / 1000)} × ${N} = ${n((p * N) / 1000)}, so about ${fix(p * N, 1000, 0)}.` };
        },
        'put-awkward-results-together': (r) => {
          const t = pair(r); if (!t) return null; const { A, B, n1, n2, u1, u2, U, T } = t, big = n1 > n2 ? [A, u1, n1] : [B, u2, n2], small = n1 > n2 ? [B, u2, n2] : [A, u1, n1]; if (!awkward(100 * U, T, 1)) return null; const a = pct(U, T);
          const x = [['averaged-the-two', pct(u1 * n2 + u2 * n1, 2 * n1 * n2), 'This is halfway between the two pupils, but one did more spins. Add the heads and add the spins.'], ['used-pupil-with-more-spins', pct(big[1], big[2]), `This uses only the results of ${big[0]}. Use the spins of both pupils.`], ['used-pupil-with-fewer-spins', pct(small[1], small[2]), `This uses only the results of ${small[0]}. Use the spins of both pupils.`]];
          if (next(100 * U, T, 1) > 2) x.push(['rounded-the-wrong-way', wrongWay(100 * U, T, 1) + '%', `The display shows ${cutS(100 * U, T)} ${wayNote(100 * U, T, 1)}`]);
          const p = choose(r, a, x); if (!p) return null;
          return { q: `${A} spins a bent coin ${n1} times and gets ${u1} heads. ${B} spins the same coin ${n2} times and gets ${u2} heads.\nUse **all** the results to estimate P(heads) as a percentage, to 1 decimal place.`, calc: true, a, x: p,
            why: `Heads: ${u1} + ${u2} = ${U}. Spins: ${n1} + ${n2} = ${T}. ${U} ÷ ${T} × 100 = ${cutS(100 * U, T)} This is ${a} to 1 decimal place.` };
        },
        'compare-with-a-fair-dice': (r) => {
          const N = r.int(151, 295), odd = r.chance(0.5), k = r.int(1, 6), s = odd ? r.int(Math.ceil(0.27 * N), Math.floor(0.34 * N)) : Math.round(N / 6) + r.pick([-3, -2, 2, 3]), f2 = fix(s, N, 2), g2 = fix(s, N - s, 2); if (N % 10 === 0 || !awkward(s, N, 2) || f2 === '0.17') return null;
          const fair = 'It looks fair', bias = 'It may be biased';
          // a wrong relative frequency in the same sentence, so that the options do not hand over the value
          const other = g2 !== '0.17' && g2 !== f2 && awkward(s, N - s, 2) ? [['divided-by-the-other-rolls', odd ? `${bias}: ${g2} is far more than 0.17` : `${fair}: ${g2} is close to 0.17`, `This is ${s} ÷ ${N - s}. Divide ${s} by all ${N} rolls.`]] : [];
          return { q: `A dice is rolled ${N} times. It lands on ${k} a total of ${s} times.\nWork out the relative frequency, to 2 decimal places. What do the results suggest about the dice?`, calc: true, a: odd ? `${bias}: ${f2} is far more than 0.17` : `${fair}: ${f2} is close to 0.17`,
            x: pick2(r, [['expects-exact-number', `${bias}: it should be exactly 0.17`, `P(${k}) = {1|6}, which is about 0.17, but a fair dice does not give exactly this every time.`], ['two-outcomes-means-half', `${fair}: ${f2} is less than 0.5`, `A dice has 6 equally likely outcomes. Compare with {1|6}, not {1|2}.`],
              odd ? ['did-not-see-the-difference', `${fair}: ${f2} is close to 0.17`, `A fair dice would give about ${Math.round(N / 6)} in ${N} rolls. ${s} is far more than this.`] : ['any-difference-means-biased', `${bias}: ${f2} is ${+f2 > 0.17 ? 'more' : 'less'} than 0.17`, `A small difference is normal. A fair dice would give about ${Math.round(N / 6)} in ${N} rolls, and ${s} is close to this.`], ...other]),
            why: `${s} ÷ ${N} = ${cutS(s, N)} This is ${f2} to 2 decimal places. For a fair dice P(${k}) = {1|6}, which is about 0.17. ${odd ? `${f2} is far more than this, and ${N} rolls is a lot.` : `${f2} is close to this.`}` };
        },
        'best-estimate': true,
      },
      spot: {
        'divided-by-other-outcome-2dp': (r) => {
          const t = results(r, 61, 289); if (!t || t.u >= t.w) return null; const { c, T, u, w } = t; if (!awkward(u, T, 2) || !awkward(u, w, 2)) return null; const a = fix(u, T, 2), b = fix(u, w, 2);
          return { q: `${c.q}. It lands ${c.yes} ${times(u)} and ${c.no} ${times(w)}. Find the relative frequency of ${c.e}, to 2 decimal places.`, calc: true, lines: [maybe(r, 'Relative frequency = times it happened ÷ number of trials'), [`Number of trials = ${w}`], `${u} ÷ ${w} = ${cut(u, w, 4)}`, `Relative frequency = ${b}`], got: b, a,
            why: `${w} is only the times it landed ${c.no}. The trials are all the ${c.tr}.`, fix: [`Number of trials = ${u} + ${w} = ${T}`, `${u} ÷ ${T} = ${cut(u, T, 4)}`, `Relative frequency = ${a}`] };
        },
        'rounded-too-soon': (r) => {
          const t = results(r, 61, 189); if (!t) return null; const { c, T, u } = t, N = 10 * r.int(31, 95), one = +fix(u, T, 1), g = Math.round(one * N), a = +fix(u * N, T, 0); if (!awkward(u * N, T, 0) || !awkward(u, T, 1) || (u * 1000) % T === 0 || Math.abs(a - g) < 5) return null;
          return { q: `${c.q} ${T} times. It lands ${c.yes} ${times(u)}. Estimate how many times it will land ${c.yes} in ${N} ${c.tr}. Round only at the end, to the nearest whole number.`, calc: true, lines: [maybe(r, 'Expected number = relative frequency × number of trials'), `${u} ÷ ${T} = ${cut(u, T)}`, [`${cut(u, T)} × ${N} = ${n(one)} × ${N}`], `${n(one)} × ${N} = ${g}`, `Expect about ${g}`], got: `about ${g}`, a: `about ${a}`,
            why: `${cut(u, T)} was rounded to ${n(one)} too soon. Keep the full number on the display.`, fix: [`${u} ÷ ${T} × ${N} = ${cut(u * N, T, 2)}`, `Expect about ${a}`] };
        },
        'percentage-as-tenths': (r) => {
          const p = r.int(21, 98), N = r.int(121, 489), c = r.pick(COLS); if (p % 10 === 0 || N % 10 === 0 || !awkward(p * N, 1000, 0) || !awkward(p * N, 100, 0)) return null; const P = n(p / 10), a = fix(p * N, 1000, 0), b = fix(p * N, 100, 0);
          return { q: `The probability that a spinner lands on ${c} is ${P}%. How many times would you expect ${c} in ${N} spins? Give your answer to the nearest whole number.`, calc: true, lines: [maybe(r, 'Expected number = probability × number of spins'), [`${P}% = ${n(p / 100)}`], `${n(p / 100)} × ${N} = ${n((p * N) / 100)}`, `Expect about ${b}`], got: `about ${b}`, a: `about ${a}`,
            why: `To change a percentage to a decimal, divide by 100, not by 10.`, fix: [`${P}% = ${n(p / 1000)}`, `${n(p / 1000)} × ${N} = ${n((p * N) / 1000)}`, `Expect about ${a}`] };
        },
        'averaged-the-two-2dp': (r) => {
          const t = pair(r); if (!t) return null; const { A, B, n1, n2, u1, u2, U, T } = t, H = u1 * n2 + u2 * n1, D = 2 * n1 * n2; if (!awkward(U, T, 2) || !awkward(H, D, 2)) return null; const a = fix(U, T, 2), b = fix(H, D, 2); if (Math.abs(a - b) < 0.015) return null;
          return { q: `${A} gets ${u1} heads in ${n1} spins of a bent coin. ${B} gets ${u2} heads in ${n2} spins of the same coin. Use all the results to estimate P(heads), to 2 decimal places.`, calc: true, lines: [`${A}: ${u1} ÷ ${n1} = ${cut(u1, n1)}`, `${B}: ${u2} ÷ ${n2} = ${cut(u2, n2)}`, [`P(heads) is halfway between these: ${b}`]], got: b, a,
            why: `One pupil did many more spins, so do not go halfway. Put all the results together.`, fix: [`Heads: ${u1} + ${u2} = ${U},  spins: ${n1} + ${n2} = ${T}`, `${U} ÷ ${T} = ${cut(U, T, 4)}`, `P(heads) = ${a}`] };
        },
        'display-to-percentage': (r) => {
          const T = r.int(83, 289), u = Math.round((T * r.int(22, 92)) / 1000), c = r.pick(COLS); if (u < 3 || T % 10 === 0 || !awkward(100 * u, T, 1) || !awkward(1000 * u, T, 1)) return null; const a = pct(u, T), b = pct(10 * u, T);
          return { q: `A spinner is spun ${T} times. It lands on ${c} ${times(u)}. Find the relative frequency of ${c} as a percentage, to 1 decimal place.`, calc: true, lines: [maybe(r, 'Relative frequency = times it happened ÷ number of trials'), `${u} ÷ ${T} = ${cut(u, T, 5)}`, [`${cut(u, T, 5)} × 100 = ${cut(1000 * u, T, 2)}`], `Relative frequency = ${b}`], got: b, a,
            why: `The first digit after the decimal point is 0, so this is less than 10%. ${u} is a small part of ${T}.`, fix: [`${cut(u, T, 5)} × 100 = ${cut(100 * u, T)}`, `Relative frequency = ${a}`] };
        },
        'rounded-the-percentage-wrongly': (r) => {
          const t = results(r, 61, 289); if (!t) return null; const { c, T, u } = t; if (!awkward(100 * u, T, 1) || next(100 * u, T, 1) < 3 || (100 * u * 1000) % T === 0) return null; const a = pct(u, T), b = wrongWay(100 * u, T, 1) + '%';
          return { q: `${c.q} ${T} times. It lands ${c.yes} ${times(u)}. Find the relative frequency of ${c.e} as a percentage, to 1 decimal place.`, calc: true, lines: [maybe(r, `Number of trials: ${T}`), `${u} ÷ ${T} × 100 = ${cut(100 * u, T)}`, [`Relative frequency = ${b} to 1 decimal place`]], got: b, a,
            why: wayNote(100 * u, T, 1), fix: [`${u} ÷ ${T} × 100 = ${cut(100 * u, T)}`, `Relative frequency = ${a} to 1 decimal place`] };
        },
        'expects-exact-number': (r) => {
          const p = r.int(12, 48), N = r.int(121, 389), c = r.pick(COLS); if (p % 10 === 0 || p === 25 || N % 10 === 0 || !awkward(p * N, 100, 0)) return null; const e = fix(p * N, 100, 0);
          return { q: `For one spinner, P(${c}) = ${n(p / 100)}. It is spun ${N} times. What can you say about the number of times it will land on ${c}?`, calc: true, lines: [maybe(r, 'Expected number = probability × number of spins'), `${n(p / 100)} × ${N} = ${n((p * N) / 100)}`, `To the nearest whole number this is ${e}`, [`It will land on ${c} exactly ${e} times`]], got: `exactly ${e} times`, a: `about ${e} times`,
            why: `An expected number is an estimate. The spinner can land on ${c} a few more or a few fewer times.`, fix: [`${n(p / 100)} × ${N} = ${n((p * N) / 100)}`, `Expect it to land on ${c} about ${e} times`] };
        },
      },
    },
  });

  /* ---------- 7.06.04 Sample space diagrams ---------- */
  const two = (p, q) => `Two fair spinners are spun. A is numbered 1 to ${p} and B is numbered 1 to ${q}.`;
  play('7.06.04', {
    quick: {
      'how-many-outcomes': (r) => {
        const k = r.int(3, 8), s = r.chance(0.5);
        return { q: s ? `Two spinners are each numbered 1 to ${k}. Both are spun.\nHow many outcomes are in the sample space?` : `Two bags each hold cards numbered 1 to ${k}. One card is taken from each bag.\nHow many outcomes are in the sample space?`, a: String(k * k),
          x: [['added-instead', String(2 * k), `This adds. Each of the ${k} numbers can go with each of the ${k} numbers on the other one, so multiply.`], ['order-ignored', String((k * (k + 1)) / 2), '(1, 2) and (2, 1) are different outcomes. Count them both.']],
          why: `The grid has ${k} rows and ${k} columns: ${k} × ${k} = ${k * k} outcomes.` };
      },
      'exact-total': (r) => {
        const p = r.int(3, 6), q = r.int(3, 6), all = totals(p, q), t = r.int(3, p + q - 1), c = all.filter((v) => v === t).length, N = p * q;
        return { q: `${two(p, q)} The scores are added.\nWhat is the probability of a total of ${t}?`, a: fr(c, N), diagram: gridDia(p, q, '+'),
          x: [['totals-equally-likely', fr(1, p + q - 1), `There are ${p + q - 1} different totals, but they are not equally likely. Count the cells.`], ['added-rows-and-columns', fr(c, p + q), `There are ${p} × ${q} cells, not ${p} + ${q}.`]],
          why: `${c === 1 ? '1 cell shows' : c + ' cells show'} ${t}, out of ${N} cells. P = ${show(c, N)}.` };
      },
      'more-than-a-total': (r) => {
        const p = r.int(3, 6), q = r.int(3, 6), all = totals(p, q), t = r.int(4, p + q - 1), N = p * q, c = all.filter((v) => v > t).length, e = all.filter((v) => v === t).length, l = N - c - e;
        return { q: `${two(p, q)} The scores are added.\nWhat is the probability of a total **greater than** ${t}?`, a: fr(c, N), diagram: gridDia(p, q, '+'),
          x: [['counted-the-boundary', fr(c + e, N), `This counts the ${t}s as well. ${t} is not greater than ${t}.`], ['wrong-side', fr(l, N), `This is the probability of a total less than ${t}.`]],
          why: `${c === 1 ? '1 cell is' : c + ' cells are'} greater than ${t}, out of ${N} cells. P = ${show(c, N)}.` };
      },
      'coin-and-spinner': (r) => {
        const k = r.int(4, 9), at = r.chance(0.5), j = r.int(at ? 2 : 1, k - 1), c = at ? k - j + 1 : k - j, H = r.chance(0.5) ? 'heads' : 'tails', ev = at ? `a number that is ${j} or more` : `a number greater than ${j}`;
        const above = [['forgot-the-coin', fr(c, k), `This is only the spinner. With the coin there are 2 × ${k} = ${2 * k} outcomes.`], ['counted-or', fr(k + c, 2 * k), `This counts outcomes with ${H} **or** ${ev}. You need both together.`]];
        return { q: `A fair coin is flipped and a fair spinner numbered 1 to ${k} is spun.\nWhat is P(${H} **and** ${ev})?`, a: fr(c, 2 * k),
          x: at ? [['wrong-boundary', fr(c - 1, 2 * k), `This leaves out ${j}. "${j} or more" includes ${j}.`], r.pick(above)] : pick2(r, above.concat([['wrong-boundary', fr(c + 1, 2 * k), `This counts ${j} as well. ${j} is not greater than ${j}.`]])),
          why: `There are 2 × ${k} = ${2 * k} outcomes. ${c === 1 ? '1 of them has' : c + ' of them have'} ${H} and ${ev}. P = ${show(c, 2 * k)}.` };
      },
      'both-orders': (r) => {
        const k = r.pick([5, 6, 6, 8]), t = r.int(4, 2 * k - 2), c = t <= k + 1 ? t - 1 : 2 * k + 1 - t, w = t <= k + 1 ? t + 1 : t - 1;
        return { q: `${k === 6 ? 'Two ordinary dice are rolled' : `Two spinners, each numbered 1 to ${k}, are spun`} and the scores are added.\nHow many outcomes in the sample space have a total of ${t}?`, a: String(c),
          x: pick2(r, [['one-order-only', String(Math.ceil(c / 2)), 'This counts each pair once. (1, 2) and (2, 1) are different outcomes.'], ['impossible-scores', String(w), t <= k + 1 ? 'This counts pairs with a score of 0. The scores start at 1.' : `This counts pairs with a score above ${k}. The biggest score is ${k}.`], ['counted-every-outcome-twice', String(2 * c), `There are only ${c} outcomes. This counts each of them twice.`]].concat(t % 2 === 0 && c > 3 ? [['missed-the-double', String(c - 1), `This leaves out (${t / 2}, ${t / 2}). Both scores can be the same.`]] : [])),
          why: `The first score can be ${t <= k + 1 ? 1 : t - k} up to ${t <= k + 1 ? t - 1 : k}, and each has one matching second score. That is ${c} outcomes.` };
      },
      'fair-game': (r) => {
        const p = r.int(3, 6), q = r.int(3, 6), N = p * q, odd = Math.ceil(p / 2) * Math.ceil(q / 2), ev = N - odd, [A, B] = people(r, 2);
        return { q: `${two(p, q)} The scores are multiplied. ${A} wins if the answer is even and ${B} wins if it is odd.\nIs the game fair?`, a: `No, because P(even) = ${fr(ev, N)}`,
          x: [['half-the-numbers-are-even', 'Yes, because P(even) = {1|2}', 'Even × odd is even, so more than half of the answers are even.'], ['mixed-up-odd-and-even', `No, because P(even) = ${fr(odd, N)}`, 'This is P(odd). Only odd × odd is odd.']],
          why: `There are ${p} × ${q} = ${N} outcomes. ${odd} are odd and ${ev} are even, so P(even) = ${show(ev, N)}.` };
      },
    },
    spot: {
      'added-to-count': (r) => {
        const p = r.int(3, 6), q = r.int(3, 6), t = r.int(3, Math.min(p, q) + 1), c = t - 1, S = p + q, N = p * q;
        return { q: `${two(p, q)} The scores are added. Find P(a total of ${t}) in its simplest form.`, lines: [[`Number of outcomes = ${p} + ${q} = ${S}`], `Outcomes with a total of ${t}: ${c}`, `P(${t}) = ${show(c, S)}`], got: fr(c, S), a: fr(c, N),
          why: `Every number on spinner A can go with every number on spinner B, so multiply.`, fix: [`Number of outcomes = ${p} × ${q} = ${N}`, `P(${t}) = ${show(c, N)}`] };
      },
      'one-order-only': (r) => {
        const k = r.pick([4, 5, 6, 6, 8]), t = 2 * r.int(2, Math.floor(k / 2)) + 1, N = k * k, half = (t - 1) / 2, pr = seq(half).map((i) => `(${i}, ${t - i})`); if (t > k + 1) return null;
        return { q: `Two ${k === 6 && r.chance(0.6) ? 'fair dice are rolled' : `fair spinners, each numbered 1 to ${k}, are spun`} and the scores are added. Find P(a total of ${t}) in its simplest form.`, lines: [maybe(r, `Number of outcomes = ${k} × ${k} = ${N}`), [`Only ${half} outcomes make ${t}: ${pr.join(', ')}`], `P(${t}) = ${show(half, N)}`], got: fr(half, N), a: fr(2 * half, N),
          why: `(1, ${t - 1}) and (${t - 1}, 1) are different outcomes. Each pair can happen both ways round.`, fix: [`${2 * half} outcomes make ${t}: ${pr.concat(seq(half).map((i) => `(${t - i}, ${i})`)).join(', ')}`, `P(${t}) = ${show(2 * half, N)}`] };
      },
      'counted-the-boundary': (r) => {
        const p = r.int(3, 6), q = r.int(3, 6), all = totals(p, q), N = p * q, t = r.int(4, p + q - 1), c = all.filter((v) => v > t).length, w = all.filter((v) => v >= t).length;
        return { q: `${two(p, q)} The scores are added. Find P(a total greater than ${t}) in its simplest form.`, diagram: gridDia(p, q, '+'), lines: [`There are ${p} × ${q} = ${N} cells`, [`${w} cells are greater than ${t}`], `P(greater than ${t}) = ${show(w, N)}`], got: fr(w, N), a: fr(c, N),
          why: `The cells showing ${t} were counted too. ${t} is not greater than ${t}.`, fix: [`${c === 1 ? '1 cell is' : c + ' cells are'} greater than ${t}`, `P(greater than ${t}) = ${show(c, N)}`] };
      },
      'totals-equally-likely': (r) => {
        const p = r.int(3, 6), q = r.int(3, 6), k = p + q - 1, t = r.int(3, Math.min(p, q) + 1), c = t - 1, N = p * q; if (c * k === N) return null;
        return { q: `${two(p, q)} The scores are added. Find P(a total of ${t}) in its simplest form.`, lines: [`The totals go from 2 to ${p + q}`, maybe(r, `There are ${k} different totals`), ['All the totals are equally likely'], `P(${t}) = ${f(1, k)}`], got: f(1, k), a: fr(c, N),
          why: 'Some totals can be made in more ways than others, so they are not equally likely.', fix: [`${c} of the ${p} × ${q} = ${N} outcomes have a total of ${t}`, `P(${t}) = ${show(c, N)}`] };
      },
      'even-times-odd': (r) => {
        const p = r.int(3, 6), q = r.int(3, 6), N = p * q, w = Math.floor(p / 2) * Math.floor(q / 2), ev = N - Math.ceil(p / 2) * Math.ceil(q / 2);
        return { q: `${two(p, q)} The scores are multiplied. Find P(an even answer) in its simplest form.`, lines: [maybe(r, `Number of outcomes = ${p} × ${q} = ${N}`), 'Even × even is even', ['Even × odd is odd'], `Even answers: ${Math.floor(p / 2)} × ${Math.floor(q / 2)} = ${w}`, `P(even) = ${show(w, N)}`], got: fr(w, N), a: fr(ev, N),
          why: 'Even × odd is even, for example 2 × 3 = 6. Only odd × odd is odd.', fix: [`Odd answers: ${Math.ceil(p / 2)} × ${Math.ceil(q / 2)} = ${N - ev}`, `Even answers: ${N} − ${N - ev} = ${ev}`, `P(even) = ${show(ev, N)}`] };
      },
    },
  });

  /* ---------- 7.06.05 Tree diagrams ---------- */
  const bagText = (R, B, rep) => `A bag holds ${R} red (R) and ${B} blue (B) counters. ${rep ? 'One is taken and put back. Then another is taken.' : 'Two are taken **without** replacement.'}`;
  const full = (R, B, rep) => { const T = R + B, U = rep ? T : T - 1, m = rep ? 0 : 1; return treeDia([f(R, T), f(B, T)], [[f(R - m, U), f(B, U)], [f(R, U), f(B - m, U)]], treeAlt(rep)); };
  const EVENTS = [['The probability that a bus is late is', 'on Monday and', 'on Tuesday', 'the bus is late on both days'], ['The probability that a team wins is', 'in game 1 and', 'in game 2', 'the team wins both games'], ['The probability of a red light is', 'at one crossing and', 'at the next', 'both lights are red']];
  play('7.06.05', {
    quick: {
      'second-branch': (r) => {
        const R = r.int(2, 6), B = r.int(2, 6), T = R + B, U = T - 1, same = r.chance(0.6), p2 = [[f(R - 1, U), f(B, U)], [f(R, U), f(B - 1, U)]];
        const i = r.int(0, 1), j = same ? i : 1 - i, c = [R, B][j], L = ['red', 'blue']; p2[i][j] = '?'; p2[i][1 - j] = '';
        const right = same ? c - 1 : c;
        return { q: `${bagText(R, B, false)}\nWhich probability goes in the yellow box?`, a: f(right, U), form: true, diagram: treeDia([f(R, T), f(B, T)], p2.map((b, k) => (k === i ? b : ['', ''])), treeAlt(false) + '. One of the second branches has a yellow box with a question mark'),
          x: [['did-not-change', f(c, T), `This is the first probability. One counter has gone, so only ${U} are left.`], same ? ['changed-top-only', f(c - 1, T), `One counter has gone from the bag too, so the total is ${U}.`] : ['took-from-wrong-colour', f(c - 1, U), `The first counter was ${L[i]}, so there are still ${c} ${L[j]} counters.`]],
          why: `The first counter was ${L[i]}. Now ${U} counters are left and ${right === 1 ? '1 is' : right + ' are'} ${L[j]}.` };
      },
      'both-with-replacement': (r) => {
        const R = r.int(3, 5), B = r.int(R + 1, 9), T = R + B, TT = T * T; if (T > 12) return null;
        return { q: `${bagText(R, B, true)}\nWhat is P(both red)?`, a: fr(R * R, TT), diagram: full(R, B, true),
          x: pick2(r, [['added-along-branches', fr(2 * R, T), 'This adds. Multiply along the branches.'], ['added-the-tops', fr(2 * R, TT), `The tops were added. Multiply them: ${R} × ${R} = ${R * R}.`], ['did-not-put-back', fr(R * (R - 1), T * (T - 1)), 'This is the answer if the first counter is **not** put back. Here it is put back.']]),
          why: `Multiply along the branches: ${f(R, T)} × ${f(R, T)} = ${show(R * R, TT)}.` };
      },
      'one-of-each': (r) => {
        const R = r.int(2, 6), B = r.int(2, 6), T = R + B, TT = T * T; if (T > 9 || T < 3 || R === B) return null;
        return { q: `${bagText(R, B, true)}\nWhat is P(one of each colour)?`, a: fr(2 * R * B, TT), diagram: full(R, B, true),
          x: pick2(r, [['one-order-only', fr(R * B, TT), 'This is only one order. Red then blue and blue then red both count.'], ['three-results-equally-likely', '{1|3}', 'Two red, two blue and one of each are not equally likely.'], ['did-not-put-back', fr(2 * R * B, T * (T - 1)), 'This is the answer if the first counter is **not** put back. Here it is put back.']]),
          why: `P(R, B) = ${f(R * B, TT)} and P(B, R) = ${f(R * B, TT)}. Add them: ${show(2 * R * B, TT)}.` };
      },
      'both-without-replacement': (r) => {
        const R = r.int(2, 6), B = r.int(2, 6), T = R + B; if (T > 9) return null;
        return { q: `${bagText(R, B, false)}\nWhat is P(both red)?`, a: fr(R * (R - 1), T * (T - 1)),
          x: pick2(r, [['put-the-counter-back', fr(R * R, T * T), 'This is the answer if the first counter is put back. Here it is not put back.'], ['changed-top-only', fr(R * (R - 1), T * T), `After one counter is taken, only ${T - 1} are left.`], ['changed-bottom-only', fr(R * R, T * (T - 1)), `The first counter was red, so only ${R - 1} of the ${T - 1} counters left ${R - 1 === 1 ? 'is' : 'are'} red.`]]),
          why: `First red: ${f(R, T)}. Second red: ${f(R - 1, T - 1)}. Multiply: ${show(R * (R - 1), T * (T - 1))}.` };
      },
      'at-least-one': (r) => {
        const R = r.int(2, 6), B = r.int(2, 6), T = R + B, TT = T * T; if (T > 9 || T < 3) return null;
        return { q: `${bagText(R, B, true)}\nWhat is P(at least one red)?`, a: fr(TT - B * B, TT), diagram: full(R, B, true),
          x: pick2(r, [['exactly-one', fr(2 * R * B, TT), 'This is for exactly one red. Two reds also count.'], ['both-red', fr(R * R, TT), 'This is for two reds only. One red is enough.']].concat(R === B ? [] : [['took-away-wrong-pair', fr(TT - R * R, TT), 'This is 1 − P(R, R). That is the probability of at least one **blue**.']])),
          why: `The only way to get no red is B, B: ${f(B * B, TT)}. 1 − ${f(B * B, TT)} = ${show(TT - B * B, TT)}.` };
      },
      'decimal-branches': (r) => {
        const a = r.int(2, 8), b = r.int(2, 9), [s, m, e, both] = r.pick(EVENTS); if (a === b || a + b > 9 || a * b % 10 === 0) return null;
        const pv = a * b < 10 ? n((a * b) / 10) : n((a * b) / 1000);
        return { q: `${s} ${n(a / 10)} ${m} ${n(b / 10)} ${e}.\nWhat is the probability that ${both}?`, a: n((a * b) / 100),
          x: pick2(r, [['added-along-branches', n((a + b) / 10), 'This adds. Multiply along the branches of the tree.'], ['place-value', pv, `${a} × ${b} = ${a * b}. Tenths × tenths = hundredths.`]].concat(a * b < 10 ? [['place-value-too-small', n((a * b) / 1000), `${a} × ${b} = ${a * b}. Tenths × tenths = hundredths, not thousandths.`]] : [])),
          why: `Multiply along the branches: ${n(a / 10)} × ${n(b / 10)} = ${n((a * b) / 100)}.` };
      },
    },
    spot: {
      'added-along': (r) => {
        const R = r.int(2, 4), B = r.int(R + 1, 7), T = R + B, TT = T * T; if (T > 10) return null;
        return { q: `${bagText(R, B, true)} Find P(both red) in its simplest form.`, diagram: full(R, B, true), lines: [`P(red) = ${f(R, T)} each time`, [`P(R, R) = ${f(R, T)} + ${f(R, T)}`], `= ${show(2 * R, T)}`], got: fr(2 * R, T), a: fr(R * R, TT),
          why: 'Multiply along the branches. Do not add.', fix: [`P(R, R) = ${f(R, T)} × ${f(R, T)}`, `= ${show(R * R, TT)}`] };
      },
      'one-order-only': (r) => {
        const R = r.int(2, 6), B = r.int(2, 6), T = R + B, TT = T * T; if (T > 9 || T < 4) return null;
        return { q: `${bagText(R, B, true)} Find P(one of each colour) in its simplest form.`, diagram: full(R, B, true), lines: [['Only R then B gives one of each colour'], `P(R, B) = ${f(R, T)} × ${f(B, T)}`, `= ${show(R * B, TT)}`], got: fr(R * B, TT), a: fr(2 * R * B, TT),
          why: 'B then R also gives one of each colour.', fix: [`P(R, B) = ${f(R * B, TT)} and P(B, R) = ${f(R * B, TT)}`, `Add: ${show(2 * R * B, TT)}`] };
      },
      'second-branch-not-changed': (r) => {
        const R = r.int(2, 6), B = r.int(2, 6), T = R + B, U = T - 1; if (T > 9) return null; const c = r.chance(0.5), k = c ? R : B, w = c ? 'red' : 'blue';
        return { q: `${bagText(R, B, false)} Find P(both ${w}) in its simplest form.`, lines: [`First ${w}: ${f(k, T)}`, [`Second ${w}: ${f(k, T)}`], `P(both ${w}) = ${f(k, T)} × ${f(k, T)} = ${show(k * k, T * T)}`], got: fr(k * k, T * T), a: fr(k * (k - 1), T * U),
          why: `The first counter is not put back. Now there are ${U} counters and ${k - 1 === 1 ? '1 is' : k - 1 + ' are'} ${w}.`, fix: [`Second ${w}: ${f(k - 1, U)}`, `P(both ${w}) = ${f(k, T)} × ${f(k - 1, U)} = ${show(k * (k - 1), T * U)}`] };
      },
      'at-least-one': (r) => {
        const R = r.int(2, 6), B = r.int(2, 6), T = R + B, TT = T * T; if (T > 9 || T < 4) return null;
        return { q: `${bagText(R, B, true)} Find P(at least one blue) in its simplest form.`, lines: [['At least one blue means B then B'], `P(B, B) = ${f(B, T)} × ${f(B, T)}`, `= ${show(B * B, TT)}`], got: fr(B * B, TT), a: fr(TT - R * R, TT),
          why: 'At least one blue means one blue or two blues. Only R then R has no blue.', fix: [`P(R, R) = ${f(R, T)} × ${f(R, T)} = ${f(R * R, TT)}`, `P(at least one blue) = 1 − ${f(R * R, TT)} = ${show(TT - R * R, TT)}`] };
      },
      'decimal-place-value': (r) => {
        const [a, b] = r.pick([[2, 3], [3, 2], [2, 4], [4, 2], [3, 3], [2, 2], [1, 6], [6, 1], [1, 5], [5, 1], [1, 7]]), [s, m, e, both] = r.pick(EVENTS), w = n((a * b) / 10);
        return { q: `${s} ${n(a / 10)} ${m} ${n(b / 10)} ${e}. Find the probability that ${both}.`, lines: ['Multiply along the branches', maybe(r, `${a} × ${b} = ${a * b}`), [`${n(a / 10)} × ${n(b / 10)} = ${w}`]], got: w, a: n((a * b) / 100),
          why: `Tenths × tenths = hundredths, so the answer is ${a * b} hundredths.`, fix: [`${a} × ${b} = ${a * b}`, `${n(a / 10)} × ${n(b / 10)} = ${n((a * b) / 100)}`] };
      },
    },
  });
})();
