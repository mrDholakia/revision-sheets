/* Quick test and Spot the mistake · Year 6 · Unit 6.05 Probability */
(function () {
  const { play, maybe, fmt: F } = RS;
  const raw = (a, b) => `{${a}|${b}}`, fr = F.frac, gcd = F.gcd;
  const word = (a, b) => (a === 0 ? 'impossible' : a === b ? 'certain' : 2 * a === b ? 'even chance' : 2 * a < b ? 'unlikely' : 'likely');
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  const COLS = ['red', 'blue', 'green', 'yellow'];
  const cts = (k, c) => `${k} ${c} counter${k === 1 ? '' : 's'}`;
  const isAre = (k) => (k === 1 ? 'is' : 'are');
  const list = (a, w) => (a.length === 1 ? String(a[0]) : `${a.slice(0, -1).join(', ')} ${w || 'and'} ${a[a.length - 1]}`);
  const show = (a, b) => { const s = fr(a, b), x = raw(a, b); return s === x ? x : `${x} = ${s}`; };
  /** compare a out of b with a half, in words */
  const half = (a, b) => (2 * a === b ? 'exactly half' : 2 * a < b ? 'less than half' : 'more than half');
  /* events on a fair 1–6 dice: [description, numbers that work, the number not included] */
  const DICE = [
    ['an even number', [2, 4, 6]], ['an odd number', [1, 3, 5]], ['a 6', [6]], ['a 1', [1]], ['less than 7', [1, 2, 3, 4, 5, 6]], ['a 7', []], ['more than 1', [2, 3, 4, 5, 6]],
    ['less than 3', [1, 2]], ['more than 2', [3, 4, 5, 6]], ['a multiple of 3', [3, 6]], ['more than 4', [5, 6]], ['less than 5', [1, 2, 3, 4]], ['more than 3', [4, 5, 6]], ['less than 6', [1, 2, 3, 4, 5]],
  ];
  /** probability line from 0 to 1 in `div` equal parts, with arrows: marks = [{ at, label }] */
  const pline = (div, marks) => ({ w: 86, h: 26, alt: `Probability line from 0 to 1 in ${div} equal parts${marks.length ? `, with ${marks.length === 1 ? 'an arrow' : `arrows ${marks.map((m) => m.label).join(', ')}`}` : ''}`,
    draw: (d) => {
      const x0 = 6, x1 = 80, y = 15, X = (p) => x0 + p * (x1 - x0);
      d.line(x0, y, x1, y, { w: 0.5 });
      for (let i = 0; i <= div; i++) d.line(X(i / div), y - 1.6, X(i / div), y + 1.6, { w: 0.4 });
      d.text('0', x0, y + 5.2, { size: 9 }); d.text('1', x1, y + 5.2, { size: 9 });
      if (div % 2 === 0) d.text('{1|2}', X(0.5), y + 6.4, { size: 8.5 });
      for (const m of marks) {
        const x = X(m.at);
        d.line(x, y - 8, x, y - 2.4, { w: 0.45 });
        d.poly([[x - 1.2, y - 4.4], [x + 1.2, y - 4.4], [x, y - 1.8]], { fill: [20, 24, 33], w: 0.2 });
        if (m.label) d.text(m.label, x, y - 10.6, { size: 9.5, bold: true });
      }
    } });
  /** spinner: parts = [[label, fraction of the circle]] */
  const FILL = { red: [250, 200, 195], blue: [198, 218, 246], green: [203, 234, 205], yellow: [252, 240, 178] };
  const spinner = (parts) => ({ w: 60, h: 50, alt: `Spinner with ${parts.length} sections: ${parts.map((p) => p[0]).join(', ')}. The sections are not all the same size`,
    draw: (d) => {
      const cx = 30, cy = 25, R = 22, P = (t, q) => [cx + q * Math.sin(2 * Math.PI * t), cy - q * Math.cos(2 * Math.PI * t)];
      let t = 0;
      for (const [c, f] of parts) {
        const pts = [[cx, cy]]; for (let i = 0; i <= 48; i++) pts.push(P(t + (f * i) / 48, R));
        d.poly(pts, { fill: FILL[c], w: 0.4 }); const m = P(t + f / 2, 13); d.text(c, m[0], m[1], { size: 9 }); t += f;
      }
      d.poly([P(0.07, 8), P(0.32, 1.3), P(0.82, 1.3)], { fill: [40, 40, 40], w: 0.2 }); d.circle(cx, cy, 1.5, { fill: [40, 40, 40], w: 0.2 });
    } });
  /** a table: first row is the heading */
  const table = (rows, alt, ws) => ({ w: ws.reduce((a, b) => a + b, 0) + 2, h: rows.length * 8 + 2, alt,
    draw: (d) => {
      rows.forEach((row, i) => { let x = 1; row.forEach((c, j) => { d.poly([[x, 1 + i * 8], [x + ws[j], 1 + i * 8], [x + ws[j], 9 + i * 8], [x, 9 + i * 8]], { w: 0.3, ...(i ? {} : { fill: [232, 238, 243] }) }); d.text(String(c), x + ws[j] / 2, 5 + i * 8, { size: 9, bold: !i }); x += ws[j]; }); });
    } });

  /* ---------- 6.05.01 Use the vocabulary of probability ---------- */
  const EVENTS = [['rain tomorrow', 'It might rain', 'It will not rain', 'It is as likely to rain as to stay dry'], ['snow tonight', 'It might snow', 'It will not snow', 'It is as likely to snow as not to snow'], ['be windy on Friday', 'It might be windy', 'It will not be windy', 'It is as likely to be windy as calm'], ['be foggy tomorrow', 'It might be foggy', 'It will not be foggy', 'It is as likely to be foggy as clear'], ['be sunny at lunchtime', 'It might be sunny', 'It will not be sunny', 'It is as likely to be sunny as not sunny'], ['be icy tonight', 'It might be icy', 'It will not be icy', 'It is as likely to be icy as not icy']];
  play('6.05.01', {
    quick: {
      'red-or-blue': (r) => {
        const R = r.int(1, 9), B = r.int(1, 9), T = R + B, w = word(R, T); if (R === B || T > 14) return null;
        return { q: `A bag holds ${R} red and ${cts(B, 'blue')}. One is picked without looking.\nDescribe the chance of picking red.`, a: cap(w),
          x: [['two-colours-so-even', 'Even chance', `Even chance needs the same number of red and blue. Here ${R} out of ${T} ${isAre(R)} red.`], ['chose-the-other-colour', cap(word(B, T)), `That is the chance of picking blue. ${R} out of ${T} is ${half(R, T)}.`]],
          why: `${R} out of ${T} counters ${isAre(R)} red. That is ${half(R, T)}, so red is ${w}.` };
      },
      'exactly-half': (r) => {
        const k = r.int(2, 6), c = r.pick(COLS), thing = r.pick(['spinner', 'bag']), N = 2 * k;
        return { q: thing === 'bag' ? `A bag holds ${N} counters and ${k} of them are ${c}. One is picked without looking.\nDescribe the chance of picking ${c}.` : `A spinner has ${N} equal sections and ${k} of them are ${c}.\nDescribe the chance of landing on ${c}.`, a: 'Even chance',
          x: [['chose-likely', 'Likely', `Likely means more than half. ${k} out of ${N} is not more than half.`], ['chose-unlikely', 'Unlikely', `Unlikely means less than half. ${k} out of ${N} is not less than half.`]],
          why: `${k} out of ${N} is exactly half, so it is an even chance.` };
      },
      'none-or-all': (r) => {
        const all = r.chance(0.5), c = r.pick(COLS), o = r.pick(COLS.filter((x) => x !== c)), k = r.int(3, 12);
        return { q: `A bag holds ${k} ${c} counters and nothing else. One is picked without looking.\nDescribe the chance of picking ${all ? c : o}.`, a: all ? 'Certain' : 'Impossible',
          x: [all ? ['likely-not-certain', 'Likely', `Likely means it might not happen. Here every counter is ${c}.`] : ['unlikely-not-impossible', 'Unlikely', `Unlikely means it could still happen. There are no ${o} counters.`], ['even-chance-always', 'Even chance', `Even chance means half the counters are ${all ? c : o}. Here ${all ? 'they all are' : 'none are'}.`]],
          why: all ? `Every counter is ${c}, so you must pick ${c}. It is certain.` : `There are no ${o} counters, so you cannot pick one. It is impossible.` };
      },
      'dice-event': (r) => {
        const [e, s] = r.pick(DICE.filter((x) => x[1].length > 0 && x[1].length < 6)), w = word(s.length, 6), c = `${s.length} out of 6 is ${half(s.length, 6)}`;
        const other = r.shuffle(['Likely', 'Unlikely', 'Even chance', 'Certain', 'Impossible'].filter((x) => x.toLowerCase() !== w && !(w === 'likely' && x === 'Impossible') && !(w === 'unlikely' && x === 'Certain')));
        const fb = { Likely: `Likely means more than half. ${c}.`, Unlikely: `Unlikely means less than half. ${c}.`, 'Even chance': `Even chance means exactly half. ${c}.`, Certain: `Certain means it must happen. Here ${list([1, 2, 3, 4, 5, 6].filter((v) => !s.includes(v)))} would not work.`, Impossible: `It can happen: ${list(s, 'or')} would work.` };
        return { q: `A fair 1–6 dice is rolled.\nDescribe the chance that it lands on ${/^(less|more)/.test(e) ? 'a number ' : ''}${e}.`, a: cap(w),
          x: other.slice(0, 2).map((o) => [`chose-${o.toLowerCase().replace(' ', '-')}`, o, fb[o]]),
          why: `${s.length === 1 ? `Only ${s[0]} works` : `${list(s)} work`}. ${c}, so it is ${w === 'even chance' ? 'an even chance' : w}.` };
      },
      'not-that-colour': (r) => {
        const N = r.pick([5, 6, 8, 10, 12]), k = r.int(1, N - 1), c = r.pick(COLS), w = word(N - k, N); if (2 * k === N) return null;
        return { q: `A spinner has ${N} equal sections. ${k} of them ${isAre(k)} ${c}.\nDescribe the chance that it does **not** land on ${c}.`, a: cap(w),
          x: [['missed-the-not', cap(word(k, N)), `That is the chance of landing on ${c}. The question says **not** ${c}.`], ['two-results-so-even', 'Even chance', `There are two results, but they are not equally likely. ${N - k} out of ${N} is ${half(N - k, N)}.`]],
          why: `${N} − ${k} = ${N - k} section${N - k === 1 ? '' : 's'} ${isAre(N - k)} not ${c}. ${N - k} out of ${N} is ${half(N - k, N)}, so it is ${w}.` };
      },
      'which-bag': (r) => {
        const like = r.chance(0.5), R1 = r.int(2, 5), B1 = r.int(1, R1 - 1), R2 = r.int(5, 8), B2 = r.int(R2 + 1, 11), e = r.int(3, 7); if (e === R1 || e === R2 || R1 >= R2) return null;
        const hi = [R1, B1], lo = [R2, B2], s = (x) => `${x[0]} red and ${x[1]} blue`, [good, bad] = like ? [hi, lo] : [lo, hi];
        return { q: `Which bag of counters makes it **${like ? 'likely' : 'unlikely'}** that you pick red?`, a: s(good),
          x: [like ? ['counted-red-only', s(bad), `This bag has the most red, but ${bad[0]} out of ${bad[0] + bad[1]} is less than half.`] : ['counted-red-only', s(bad), `This bag has the fewest red, but ${bad[0]} out of ${bad[0] + bad[1]} is more than half.`], ['chose-even-chance', s([e, e]), `The numbers are equal, so red has an even chance.`]],
          why: `${good[0]} out of ${good[0] + good[1]} is ${half(good[0], good[0] + good[1])}, so red is ${like ? 'likely' : 'unlikely'}.` };
      },
      'what-it-means': (r) => {
        const [e, might, never, even] = r.pick(EVENTS), un = r.chance(0.6), sure = never.replace('will not', 'will certainly');
        return { q: `"It is ${un ? 'unlikely' : 'likely'} to ${e}."\nWhat does this mean?`, a: `${might}, but it probably will not`.replace('but it probably will not', un ? 'but it probably will not' : 'and it probably will'),
          x: [un ? ['unlikely-means-never', never, 'Unlikely is not impossible. It could still happen.'] : ['likely-means-certain', sure, 'Likely is not certain. It might not happen.'], ['everything-is-even', even, `That is an even chance. ${un ? 'Unlikely means less' : 'Likely means more'} than an even chance.`]],
          why: un ? 'Unlikely means a small chance. It can still happen.' : 'Likely means a good chance. It might still not happen.' };
      },
    },
    spot: {
      'two-colours-so-even': (r) => {
        const R = r.int(1, 9), B = r.int(1, 9), T = R + B; if (R === B || T > 14) return null;
        return { q: `A bag holds ${R} red and ${cts(B, 'blue')}. Describe the chance of picking red.`, lines: [maybe(r, `There are ${T} counters in the bag`), maybe(r, 'A counter can be red or blue'), ['So red and blue are equally likely'], 'Answer: even chance'], got: 'even chance', a: word(R, T),
          why: `Count the counters, not the colours. ${R} red and ${B} blue are not equal.`, fix: [`${R} out of ${T} ${isAre(R)} red, which is ${half(R, T)}`, `Answer: ${word(R, T)}`] };
      },
      'unlikely-means-never': (r) => {
        const N = r.int(8, 20), k = r.int(1, 2), c = r.pick(COLS);
        return { q: `${k} out of ${N} equal sections on a spinner ${isAre(k)} ${c}. Describe the chance of landing on ${c}.`, lines: r.chance(0.5) ? [[`Such a small chance means it can never land on ${c}`], `Answer: impossible`] : [`${k} out of ${N} is a small chance`, [`A small chance means it can never happen`], `Answer: impossible`], got: 'impossible', a: 'unlikely',
          why: `A small chance can still happen. Impossible means there are no ${c} sections.`, fix: [`${k} out of ${N} is less than half, but it can happen`, 'Answer: unlikely'] };
      },
      'included-the-end-number': (r) => {
        const N = r.pick([6, 8, 10]), more = r.chance(0.5), V = N / 2 + r.int(0, 1), t = more ? 'more' : 'less', all = Array.from({ length: N }, (_, i) => i + 1);
        const O = all.filter((v) => (more ? v > V : v < V)), S = all.filter((v) => (more ? v >= V : v <= V));
        return { q: N === 6 ? `A fair 1–6 dice is rolled. Describe the chance of a number ${t} than ${V}.` : `Cards are numbered 1 to ${N}. One is picked without looking. Describe the chance of a number ${t} than ${V}.`, lines: [...r.shuffle([`There are ${N} equally likely numbers`, [`The numbers ${t} than ${V} are ${list(S)}`]]), `${S.length} out of ${N} is ${half(S.length, N)}`, `Answer: ${word(S.length, N)}`], got: word(S.length, N), a: word(O.length, N),
          why: `${V} is not ${t} than ${V}, so do not count it.`, fix: [`The numbers ${t} than ${V} are ${list(O)}`, `Answer: ${word(O.length, N)}`] };
      },
      'biggest-group-so-likely': (r) => {
        const a = r.int(3, 6), b = r.int(2, a - 1), c = r.int(2, a - 1), T = a + b + c, [x, y, z] = r.shuffle(COLS); if (2 * a >= T) return null;
        return { q: `A bag holds ${a} ${x}, ${b} ${y} and ${c} ${z} counters. Describe the chance of picking ${x}.`, lines: [maybe(r, `There are ${T} counters in the bag`), `There are more ${x} than ${y}, and more ${x} than ${z}`, [`So more than half of the counters are ${x}`], 'Answer: likely'], got: 'likely', a: 'unlikely',
          why: `The largest group is not always more than half. ${a} out of ${T} is less than half.`, fix: [`${a} out of ${T} is less than half`, 'Answer: unlikely'] };
      },
      'last-rolls-change-the-chance': (r) => {
        const k = r.int(2, 5), v = r.int(1, 6);
        return { q: `A fair dice lands on ${v} for ${k} rolls in a row. Describe the chance of ${v} on the next roll.`, lines: [maybe(r, 'The dice is fair'), `The dice has landed on ${v} for ${k} rolls`, [`So it cannot land on ${v} on the next roll`], 'Answer: impossible'], got: 'impossible', a: 'unlikely',
          why: `The dice does not remember earlier rolls. The chance is still 1 out of 6.`, fix: [`The next roll has a 1 out of 6 chance of ${v}`, 'Answer: unlikely'] };
      },
    },
  });

  /* ---------- 6.05.02 Place events on a probability number line ---------- */
  const PQR = ['P', 'Q', 'R'];
  /** an event with probability k out of N: [question words, reason] */
  const event = (r, k, N) => { const c = r.pick(COLS), o = r.pick(COLS.filter((x) => x !== c));
    return r.chance(0.5) ? [`A spinner has ${N} equal sections. ${k} of them ${isAre(k)} ${c}. It lands on ${c}.`, `${k} out of ${N} sections ${isAre(k)} ${c}`, c] : [`A bag holds ${k} ${c} and ${cts(N - k, o)}. A ${c} one is picked.`, `${k} out of ${N} counters ${isAre(k)} ${c}`, c]; };
  play('6.05.02', {
    quick: {
      'which-arrow': (r) => {
        const N = r.pick([4, 5, 6, 8]), k = r.int(1, N - 1), third = r.pick([0, 1, N].concat(N % 2 ? [] : [N / 2])), pos = [k, N - k, third].sort((a, b) => a - b); if (new Set(pos).size < 3) return null;
        const at = (v) => PQR[pos.indexOf(v)], [q, why, c] = event(r, k, N), tw = third === 0 ? 'is impossible' : third === N ? 'is certain' : 2 * third === N ? 'has an even chance' : `happens in 1 out of ${N} outcomes`;
        if (third === 1 && k < 2) return null;
        return { q: `Which arrow shows the probability of this event?\n${q}`, diagram: pline(N, pos.map((v, i) => ({ at: v / N, label: PQR[i] }))), a: at(k),
          x: [['measured-from-the-wrong-end', at(N - k), `This is the probability of **not** getting ${c}. Count ${k} ${k === 1 ? 'part' : 'parts'} from 0, not from 1.`], ['guessed-by-the-word', at(third), `This arrow is for an event that ${tw}. ${cap(why)}.`]],
          why: `${cap(why)}, so the probability is ${raw(k, N)}. Count ${k} ${k === 1 ? 'part' : 'parts'} from 0.` };
      },
      'where-does-it-go': (r) => {
        const kind = r.int(0, 2), n0 = r.pick([7, 8, 9]), k = r.int(2, 6), c = r.pick(COLS), o = r.pick(COLS.filter((x) => x !== c));
        const q = [r.pick([`A 1–6 dice lands on ${n0}`, `A ${c} counter is picked from a bag of ${k + 3} ${o} counters`]), r.pick([`A 1–6 dice lands on a number less than ${n0}`, `A ${c} counter is picked from a bag of ${k + 3} ${c} counters`]), r.pick([`A ${c} counter is picked from a bag of ${k} ${c} and ${k} ${o} counters`, `A 1–6 dice lands on an ${r.pick(['even', 'odd'])} number`])][kind];
        const W = ['is impossible', 'is certain', 'has an even chance'], A = ['0', '1', '{1|2}'], fb = ['0 is for events that cannot happen.', '1 is for events that must happen.', '{1|2} is for events that happen in exactly half of the outcomes.'];
        return { q: `Where does this event go on a probability line?\n${q}.`, a: `At ${A[kind]}`, x: [0, 1, 2].filter((i) => i !== kind).map((i) => [`chose-${['0', '1', 'half'][i]}`, `At ${A[i]}`, `${fb[i]} This event ${W[kind]}.`]),
          why: [`This cannot happen, so it is impossible. Impossible is at 0.`, `This must happen, so it is certain. Certain is at 1.`, `This happens in half of the outcomes. It is an even chance, in the middle.`][kind] };
      },
      'read-the-arrow': (r) => {
        const N = r.pick([5, 6, 7, 8, 9, 10]), k = r.int(1, N - 1); if (2 * k === N || gcd(k, N) > 1 || gcd(k, N + 1) > 1) return null;
        return { q: 'What probability does the arrow show?', diagram: pline(N, [{ at: k / N, label: '' }]), a: raw(k, N),
          x: [['measured-from-the-wrong-end', raw(N - k, N), `This counts from 1. Count the parts from 0.`], ['counted-marks-not-parts', raw(k, N + 1), `${N + 1} is the number of marks. Count the parts between the marks: there are ${N}.`]],
          why: `The line has ${N} equal parts. The arrow is ${k} ${k === 1 ? 'part' : 'parts'} from 0, so it shows ${raw(k, N)}.` };
      },
      'which-bag-fits': (r) => {
        const N = r.pick([4, 5, 6, 8]), k = r.int(1, N - 1), s = (a, b) => `${a} red and ${b} blue`; if (2 * k === N) return null;
        const pp = s(k, N);
        return { q: 'The arrow shows the probability of picking a red counter from a bag.\nWhich bag could it be?', diagram: pline(N, [{ at: k / N, label: '' }]), a: s(k, N - k),
          x: [['measured-from-the-wrong-end', s(N - k, k), `Here ${N - k} out of ${N} are red. That is ${raw(N - k, N)}, but the arrow is at ${raw(k, N)}.`], ['part-out-of-part', pp, `This bag has ${k + N} counters, so red is ${raw(k, k + N)}, not ${raw(k, N)}.`]],
          why: `The arrow is at ${raw(k, N)}, so ${k} out of every ${N} counters must be red. ${k} + ${N - k} = ${N}.` };
      },
      'nearest-to-1': (r) => {
        const want = r.chance(0.5), E = r.shuffle(DICE.filter((e) => e[1].length > 0 && e[1].length < 6)).slice(0, 3).sort((a, b) => (want ? b[1].length - a[1].length : a[1].length - b[1].length)); if (new Set(E.map((e) => e[1].length)).size < 3) return null;
        const g = ([e, s]) => `This is ${s.length} out of 6. "${cap(E[0][0])}" is ${E[0][1].length} out of 6, which is nearer to ${want ? 1 : 0}.`;
        return { q: `A fair 1–6 dice is rolled.\nWhich event is nearest to **${want ? 1 : 0}** on a probability line?`, a: cap(E[0][0]),
          x: [['chose-the-middle', cap(E[1][0]), g(E[1])], ['chose-the-wrong-end', cap(E[2][0]), g(E[2])]],
          why: `${list(E[0][1])} ${E[0][1].length === 1 ? 'works' : 'work'}, so it is ${E[0][1].length} out of 6. This is the ${want ? 'most' : 'least'} likely of the three.` };
      },
      'how-many-counters': (r) => {
        const N = r.pick([4, 5, 8, 10]), k = r.int(1, N - 1), m = r.int(2, 5), T = N * m; if (2 * k === N || k * m === N) return null;
        return { q: `The arrow shows the probability of picking a red counter from a bag of ${T} counters.\nHow many counters are red?`, diagram: pline(N, [{ at: k / N, label: '' }]), a: String(k * m),
          x: [['counted-the-parts', String(k), `The arrow is ${k} ${k === 1 ? 'part' : 'parts'} from 0, but each part stands for ${T} ÷ ${N} = ${m} counters.`], ['measured-from-the-wrong-end', String(T - k * m), `This is the number that are **not** red. Count from 0, not from 1.`]],
          why: `The arrow is at ${raw(k, N)}. ${T} ÷ ${N} = ${m}, and ${m} × ${k} = ${k * m}.` };
      },
    },
    spot: {
      'swapped-the-ends': (r) => {
        const imp = r.chance(0.5), v = r.int(7, 9), k = r.int(4, 12), c = r.pick(COLS), o = r.pick(COLS.filter((x) => x !== c)), dice = r.chance(0.4);
        return { q: `Where does this event go on a probability line?  ${dice ? `A 1–6 dice lands on ${imp ? v : `a number less than ${v}`}.` : `A ${imp ? o : c} counter is picked from a bag of ${k} ${c} counters.`}`, lines: [maybe(r, dice ? `${imp ? 'No' : 'Every'} number on the dice works` : `${imp ? `There are no ${o} counters in the bag` : `Every counter in the bag is ${c}`}`), `So the event is ${imp ? 'impossible' : 'certain'}`, [`${imp ? 'Impossible events go at the right-hand end' : 'Certain events go at the left-hand end'}`], `The arrow goes at ${imp ? 1 : 0}`], got: imp ? '1' : '0', a: imp ? '0' : '1',
          why: `The line goes from 0 (impossible) on the left to 1 (certain) on the right.`, fix: [`${imp ? 'Impossible events go at the left-hand end' : 'Certain events go at the right-hand end'}`, `The arrow goes at ${imp ? 0 : 1}`] };
      },
      'counted-the-marks': (r) => {
        const N = r.pick([5, 6, 7, 8, 9, 10]), k = r.int(1, N - 1); if (2 * k === N || gcd(k, N) > 1) return null;
        return { q: 'What probability does the arrow show?', diagram: pline(N, [{ at: k / N, label: '' }]), lines: [...r.shuffle([`The arrow is ${k} ${k === 1 ? 'part' : 'parts'} from 0`, [`The line is split into ${N + 1} equal parts`]]), `The probability is ${raw(k, N + 1)}`], got: raw(k, N + 1), a: raw(k, N),
          why: `There are ${N + 1} marks, but only ${N} parts between them.`, fix: [`The line is split into ${N} equal parts`, `The probability is ${raw(k, N)}`] };
      },
      'part-out-of-part': (r) => {
        const R = r.int(1, 6), B = r.int(R + 1, 9); if (gcd(R, B) > 1 || R + B > 12) return null; const T = R + B;
        return { q: `A bag holds ${R} red and ${B} blue counters. Where does "pick a red counter" go on a probability line?`, lines: [maybe(r, 'Work out the probability first'), [`${R} out of ${B} counters ${isAre(R)} red`], `The arrow goes at ${raw(R, B)}`], got: raw(R, B), a: raw(R, T),
          why: `${B} is only the number of blue counters. There are ${R} + ${B} = ${T} counters altogether.`, fix: [`${R} out of ${T} counters ${isAre(R)} red`, `The arrow goes at ${raw(R, T)}`] };
      },
      'two-results-so-half': (r) => {
        const N = r.pick([3, 4, 5, 6, 8]), k = r.int(1, N - 1), c = r.pick(COLS); if (2 * k === N || gcd(k, N) > 1) return null;
        return { q: `A spinner has ${N} equal sections. ${k} of them ${isAre(k)} ${c}. Where does "lands on ${c}" go on a probability line?`, lines: [maybe(r, `The sections are all the same size`), `It can land on ${c} or not land on ${c}`, [`These 2 results are equally likely`], 'The arrow goes at {1|2}'], got: '{1|2}', a: raw(k, N),
          why: `${k} ${k === 1 ? 'section is' : 'sections are'} ${c} and ${N - k} ${N - k === 1 ? 'is' : 'are'} not, so the results are not equally likely.`, fix: [`${k} out of ${N} sections ${isAre(k)} ${c}`, `The arrow goes at ${raw(k, N)}`] };
      },
      'started-from-1': (r) => {
        const N = r.pick([5, 7, 8, 9, 10]), k = r.int(1, N - 1), c = r.pick(COLS); if (gcd(k, N) > 1) return null;
        return { q: `A bag holds ${N} counters and ${k} ${isAre(k)} ${c}. Where does "pick ${c}" go on this line?`, diagram: pline(N, []), lines: [`${k} out of ${N} counters ${isAre(k)} ${c}`, maybe(r, `The line has ${N} equal parts`), [`Start at 1 and count back ${k} ${k === 1 ? 'part' : 'parts'}`], `The arrow goes at ${raw(N - k, N)}`], got: raw(N - k, N), a: raw(k, N),
          why: `Start counting at 0. An event that cannot happen is at 0.`, fix: [`Start at 0 and count ${k} ${k === 1 ? 'part' : 'parts'}`, `The arrow goes at ${raw(k, N)}`] };
      },
    },
  });

  /* ---------- 6.05.03 Recognise fair and unfair outcomes ---------- */
  const RULES = [
    ['an even number', [2, 4, 6]], ['an odd number', [1, 3, 5]], ['a 6', [6]], ['1, 2, 3, 4 or 5', [1, 2, 3, 4, 5]], ['1, 2 or 3', [1, 2, 3]], ['4 or 5', [4, 5]],
    ['4, 5 or 6', [4, 5, 6]], ['1 or 2', [1, 2]], ['5 or 6', [5, 6]], ['a 1', [1]], ['3 or 4', [3, 4]], ['2, 3, 4 or 5', [2, 3, 4, 5]], ['a 3', [3]], ['1 or 6', [1, 6]],
  ];
  const nums = (k) => `${k} number${k === 1 ? '' : 's'}`;
  /** two rules that do not overlap; fair or not as asked */
  function game(r, fair) {
    for (let i = 0; i < 300; i++) { const [a, b] = r.shuffle(RULES); if (a[1].some((v) => b[1].includes(v))) continue; if ((a[1].length === b[1].length) === fair) return [a, b]; }
    return null;
  }
  const two = (r) => { const p = r.name(); let q = p; while (q === p || q[0] === p[0]) q = r.name(); return [p, q]; };
  play('6.05.03', {
    quick: {
      'dice-game': (r) => {
        const fair = r.chance(0.4), g = game(r, fair); if (!g) return null; const [a, b] = g, [p, q] = two(r), x = a[1].length, y = b[1].length, c = `${p} wins on ${nums(x)} and ${q} wins on ${nums(y)}`;
        const [hi, lo] = x > y ? [p, q] : [q, p], opt = (nm) => `No, ${nm} is more likely to win`;
        return { q: `A fair 1–6 dice is rolled.\n${p} wins on ${a[0]}. ${q} wins on ${b[0]}.\nIs the game fair?`, a: fair ? 'Yes, the game is fair' : opt(hi),
          x: fair ? [p, q].map((nm, i) => [`chose-${i ? 'second' : 'first'}-player`, opt(nm), `${c}. The chances are equal.`]) : [['two-players-so-fair', 'Yes, the game is fair', `Two players do not make a game fair. ${c}.`], ['counted-wrongly', opt(lo), `Count the winning numbers. ${c}.`]],
          why: `${c}. ${fair ? 'They have the same chance, so it is fair.' : `${hi} has more winning numbers, so it is not fair.`}` };
      },
      'three-colour-bag': (r) => {
        const fair = r.chance(0.4), b = r.int(1, 5), c = r.int(1, 5), a = fair ? b + c : r.not(Math.max(b, c) + 1, 10, [b + c]), [p, q] = two(r), [x, y, z] = r.shuffle(COLS), s = b + c; if (a > 10) return null;
        const hi = a > s ? p : q, lo = a > s ? q : p, opt = (nm) => `No, ${nm} is more likely to win`, cnt = `${p} wins on ${cts(a, '').replace('  ', ' ')} and ${q} wins on ${b} + ${c} = ${s}`;
        return { q: `A bag holds ${a} ${x}, ${b} ${y} and ${c} ${z} counters. One is picked without looking.\n${p} wins on ${x}. ${q} wins on ${y} or ${z}.\nIs the game fair?`, a: fair ? 'Yes, the game is fair' : opt(hi),
          x: fair ? [['compared-one-colour', opt(p), `There are more ${x} than ${y}, but ${q} wins on ${y} **and** ${z}: ${b} + ${c} = ${s}.`], ['counted-colours', opt(q), `${q} has two colours, but count the counters. ${cnt}.`]]
            : [['two-players-so-fair', 'Yes, the game is fair', `Count the counters for each player. ${cnt}.`], hi === p ? ['counted-colours', opt(lo), `${q} has two colours, but count the counters. ${cnt}.`] : ['compared-one-colour', opt(lo), `${x} is the biggest group, but ${q} wins on two colours. ${cnt}.`.replace(/^./, (t) => t.toUpperCase())]],
          why: `${cnt}. ${fair ? 'These are equal, so the game is fair.' : `${hi} has more, so the game is not fair.`}` };
      },
      'make-it-fair': (r) => {
        const R = r.int(2, 8), B = r.int(3, 9), d = B - R; if (d < 1 || R - d < 1) return null; const add = r.chance(0.5);
        const s = (w, k, c) => `${w} ${cts(k, c)}`;
        return { q: `A bag holds ${R} red and ${B} blue counters. The red team wins on red. The blue team wins on blue.\nWhich change makes the game fair?`, a: add ? s('Add', d, 'red') : s('Take away', d, 'blue'),
          x: [add ? ['changed-the-wrong-colour', s('Add', d, 'blue'), `Now there are ${R} red and ${B + d} blue. That is even less fair.`] : ['changed-the-wrong-colour', s('Take away', d, 'red'), `Now there ${isAre(R - d)} ${R - d} red and ${B} blue. That is even less fair.`], add ? ['added-the-full-number', s('Add', B, 'red'), `Now there are ${R + B} red and ${B} blue. Red is more likely.`] : ['took-away-the-full-number', s('Take away', R, 'blue'), `Now there ${isAre(d)} ${d} blue and ${R} red. These are not equal.`]],
          why: `Fair means the same number of each colour. ${add ? `${R} + ${d} = ${B}, so there are ${B} of each.` : `${B} − ${d} = ${R}, so there are ${R} of each.`}` };
      },
      'which-rule-is-fair': (r) => {
        const [a, sa] = r.pick(RULES.filter((x) => x[1].length < 4)), k = sa.length, free = r.shuffle([1, 2, 3, 4, 5, 6].filter((v) => !sa.includes(v))), [p, q] = two(r);
        const mk = (m) => list(free.slice(0, m).sort((x, y) => x - y), 'or'), sizes = r.shuffle([1, 2, 3, 4, 5].filter((m) => m !== k && m <= free.length)).slice(0, 2); if (sizes.length < 2) return null;
        return { q: `A fair 1–6 dice is rolled. ${p} wins on ${a}.\nWhich rule for ${q} makes the game fair?`, a: `${q} wins on ${mk(k)}`,
          x: sizes.map((m) => [m > k ? 'too-many-winning-numbers' : 'too-few-winning-numbers', `${q} wins on ${mk(m)}`, `This gives ${q} ${nums(m)}, but ${p} has ${nums(k)}.`]),
          why: `${p} wins on ${nums(k)}, so ${q} must win on ${nums(k)} too.` };
      },
      'fair-for-three': (r) => {
        const P = r.pick([3, 4]), good = P * r.int(2, 6), bad = r.shuffle([6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 20, 22].filter((v) => v % P && Math.abs(v - good) < 6)).slice(0, 2); if (bad.length < 2) return null;
        const w = { 3: 'Three', 4: 'Four' }[P], g = (v) => `${v} ÷ ${P} = ${Math.floor(v / P)} remainder ${v % P}, so the sections cannot be shared equally.`;
        return { q: `${w} players each choose a different colour. Every section of the spinner must be one of these ${P} colours, and all sections are the same size.\nWhich spinner can make the game fair?`, a: `${good} sections`,
          x: bad.map((v) => ['cannot-be-shared-equally', `${v} sections`, g(v)]),
          why: `${good} ÷ ${P} = ${good / P}, so each player can have ${good / P} sections.` };
      },
      'sections-not-equal': (r) => {
        const [a, b, c] = r.shuffle(COLS), T = [['one', [0.5, 0.25, 0.25]], ['one', [0.4, 0.3, 0.3]], ['none', [1 / 3, 1 / 3, 1 / 3]], ['one', [0.6, 0.2, 0.2]]], [kind, fr3] = r.pick(T), parts = r.shuffle([[a, fr3[0]], [b, fr3[1]], [c, fr3[2]]]), eq = kind === 'none';
        const opt = (x) => `No, ${x} is the most likely`, dg = spinner(parts); dg.alt = `Spinner with 3 sections. ${parts.map((p) => `${cap(p[0])}: ${Math.round(p[1] * 360)}°`).join(', ')}`;
        return { q: 'Is every colour equally likely on this spinner?', diagram: dg, a: eq ? 'Yes, they are equally likely' : opt(a),
          x: eq ? [[`chose-one-colour`, opt(a), `The ${a} section is the same size as the others.`], [`chose-another-colour`, opt(b), `The ${b} section is the same size as the others.`]]
            : [['one-section-each-so-fair', 'Yes, they are equally likely', `There is one section for each colour, but the ${a} section is larger.`], ['chose-a-smaller-section', opt(b), `The ${b} section is smaller than the ${a} section.`]],
          why: eq ? 'The three sections are the same size, so each colour has a {1|3} chance.' : `The sections are different sizes. ${cap(a)} has the largest section, so it is the most likely.` };
      },
    },
    spot: {
      'two-players-so-fair': (r) => {
        const g = game(r, false); if (!g) return null; const [a, b] = g, [p, q] = two(r), x = a[1].length, y = b[1].length;
        return { q: `A fair 1–6 dice is rolled. ${p} wins on ${a[0]}. ${q} wins on ${b[0]}. Is the game fair?`, lines: [maybe(r, `The dice is fair`), 'There are 2 players', [`So each player has a {1|2} chance of winning`], 'The game is fair'], got: 'is fair', a: 'is not fair',
          why: `Count the winning numbers. ${p} has ${x} and ${q} has ${y}.`, fix: [`${p} has ${raw(x, 6)} and ${q} has ${raw(y, 6)}`, 'The game is not fair'] };
      },
      'nobody-wins-on-some': (r) => {
        const g = game(r, true); if (!g) return null; const [a, b] = g, k = a[1].length; if (k > 2) return null; const [p, q] = two(r), left = [1, 2, 3, 4, 5, 6].filter((v) => !a[1].includes(v) && !b[1].includes(v));
        return { q: `A fair 1–6 dice is rolled. ${p} wins on ${a[0]}. ${q} wins on ${b[0]}. Is the game fair?`, lines: [...r.shuffle([`Nobody wins on ${list(left, 'or')}`, [`A game is only fair if someone wins on every roll`]]), 'The game is not fair'], got: 'is not fair', a: 'is fair',
          why: `Numbers where nobody wins do not matter. Compare the two players’ chances.`, fix: [`${p} and ${q} each have a ${raw(k, 6)} chance`, 'The game is fair'] };
      },
      'compared-one-colour': (r) => {
        const b = r.int(1, 5), c = r.int(1, 5), a = b + c, [p, q] = two(r), [x, y, z] = r.shuffle(COLS);
        return { q: `A bag holds ${a} ${x}, ${b} ${y} and ${c} ${z} counters. ${p} wins on ${x}. ${q} wins on ${y} or ${z}. Is the game fair?`, lines: r.chance(0.5) ? [`${cap(x)} is the biggest group`, [`So ${p} has the best chance of winning`], 'The game is not fair'] : [[`${p} has more winning counters than ${q}`], `So ${p} has a better chance`, 'The game is not fair'], got: 'is not fair', a: 'is fair',
          why: `${q} wins on two colours. Add them together: ${b} + ${c} = ${a}.`, fix: [`${p} has ${a} counters and ${q} has ${b} + ${c} = ${a}`, 'The game is fair'] };
      },
      'one-section-each': (r) => {
        const [a, b, c] = r.shuffle(COLS), f = r.pick([[0.5, 0.25, 0.25, '{1|2}'], [0.6, 0.2, 0.2, 'more than {1|2}']]), parts = r.shuffle([[a, f[0]], [b, f[1]], [c, f[2]]]), dg = spinner(parts), [p, q] = two(r); dg.alt = `Spinner with 3 sections. ${parts.map((s) => `${cap(s[0])}: ${Math.round(s[1] * 360)}°`).join(', ')}`;
        return { q: `${p} wins on ${a}. ${q} wins on ${b}. Is the game fair?`, diagram: dg, lines: ['The spinner has 3 sections', maybe(r, `${p} and ${q} have 1 section each`), [`So each colour has a {1|3} chance`], 'The game is fair'], got: 'is fair', a: 'is not fair',
          why: `The sections are not the same size. The ${a} section is larger than the ${b} section.`, fix: [`${cap(a)} is more likely than ${b}`, 'The game is not fair'] };
      },
      'added-the-full-number': (r) => {
        const R = r.int(2, 8), B = r.int(R + 1, 12), d = B - R; if (d === R) return null;
        return { q: `A bag holds ${R} red and ${B} blue counters. How many red counters must be added so that red and blue are equally likely?`, lines: [...r.shuffle([`There are ${B} blue counters`, [`${B} more red counters are needed`]]), `Add ${B} red`], got: `Add ${B} red`, a: `Add ${d} red`,
          why: `There are already ${R} red counters. Adding ${B} makes ${R + B} red, which is too many.`, fix: [`${B} − ${R} = ${d}`, `Add ${d} red`] };
      },
    },
  });

  /* ---------- 6.05.04 Calculate a probability using fractions ---------- */
  const WORDS = ['PROBABILITY', 'MATHEMATICS', 'STATISTICS', 'BANANA', 'PARALLEL', 'ASSESSMENT', 'MISSISSIPPI', 'COFFEE', 'BALLOON', 'TOMORROW', 'PINEAPPLE', 'CHOCOLATE'];
  /** letters used more than once in a word: [letter, how many] */
  const repeats = (w) => [...new Set(w)].map((ch) => [ch, [...w].filter((c) => c === ch).length]).filter((x) => x[1] > 1);
  play('6.05.04', {
    quick: {
      'two-colour-bag': (r) => {
        const R = r.int(1, 8), B = r.int(R + 1, 11), T = R + B, [x, y] = r.shuffle(COLS); if (gcd(R, B) > 1 || T > 15) return null;
        if (r.chance(0.5)) return { q: `A bag holds ${R} ${x} and ${B} ${y} counters. One is picked at random.\nWhat is P(${y})?`, a: raw(B, T), // the bigger group
          x: [['part-out-of-part', raw(R, B), `This compares the ${R} ${x} with the ${B} ${y}. Use the ${B} ${y} out of the total, ${R} + ${B} = ${T}.`], ['chose-the-other-colour', raw(R, T), `This is P(${x}). There are ${B} ${y} out of ${T}.`]],
          why: `There are ${R} + ${B} = ${T} counters and ${B} are ${y}, so P(${y}) = ${raw(B, T)}.` };
        return { q: `A bag holds ${R} ${x} and ${B} ${y} counters. One is picked at random.\nWhat is P(${x})?`, a: raw(R, T),
          x: [['part-out-of-part', raw(R, B), `${B} is only the number of ${y} counters. The total is ${R} + ${B} = ${T}.`], ['chose-the-other-colour', raw(B, T), `This is P(${y}). There ${isAre(R)} ${R} ${x} out of ${T}.`]],
          why: `There are ${R} + ${B} = ${T} counters and ${R} ${isAre(R)} ${x}, so P(${x}) = ${raw(R, T)}.` };
      },
      'three-colour-bag': (r) => {
        const a = r.int(1, 7), b = r.int(1, 7), c = r.int(1, 7), T = a + b + c, [x, y, z] = r.shuffle(COLS), A = fr(a, T), W = fr(a, b + c); if (T > 15 || 3 * a === T || a >= b + c || a === b || b === c || a === c) return null;
        return { q: `A bag holds ${a} ${x}, ${b} ${y} and ${c} ${z} counters. One is picked at random.\nWhat is P(${x})?`, a: A,
          x: [['one-of-three-colours', '{1|3}', `There are 3 colours, but not the same number of each. ${a} out of ${T} ${isAre(a)} ${x}.`], ['part-out-of-part', W, `This compares ${a} ${x} with the other ${b + c} counters. The total is ${T}.`]],
          why: `The total is ${a} + ${b} + ${c} = ${T}, so P(${x}) = ${show(a, T)}.` };
      },
      'not-that-colour': (r) => {
        const N = r.pick([8, 9, 10, 12]), k = r.int(1, N - 1), c = r.pick(COLS), m = N - k; if (2 * k === N || k === m) return null;
        const ks = k < m ? [k, m] : [m, k];
        return { q: `A spinner has ${N} equal sections. ${k} of them ${isAre(k)} ${c}.\nWhat is P(not ${c})?`, a: fr(m, N),
          x: [['missed-the-not', fr(k, N), `This is P(${c}). The question asks for **not** ${c}.`], ['part-out-of-part', fr(...ks), `The bottom number must be **all** ${N} sections.`]],
          why: `${N} − ${k} = ${m} ${m === 1 ? 'section is' : 'sections are'} not ${c}, so P(not ${c}) = ${show(m, N)}.` };
      },
      'one-minus': (r) => {
        const [e, no] = r.pick([['it rains', 'it does not rain'], ['Ben wins', 'Ben does not win'], ['the bus is late', 'the bus is not late'], ['it snows', 'it does not snow'], ['Mia scores', 'Mia does not score']]), N = r.pick([5, 7, 8, 9, 10, 11]), k = r.int(1, N - 1); if (gcd(k, N) > 1 || k === N - k) return null;
        return { q: `The probability that ${e} is ${raw(k, N)}.\nWhat is the probability that ${no}?`, a: raw(N - k, N),
          x: [['same-probability', raw(k, N), `This is the probability that ${e}. The two probabilities must add up to 1.`], ['subtracted-from-half', '{1|2}', `There are two results, but they are not equally likely.`]],
          why: `The two probabilities add up to 1. 1 − ${raw(k, N)} = ${raw(N - k, N)}.` };
      },
      'letters-in-a-word': (r) => {
        const w = r.pick(WORDS), [L, k] = r.pick(repeats(w)), n = w.length, u = new Set(w).size, A = fr(k, n);
        return { q: `A letter is picked at random from the word ${w}.\nWhat is P(${L})?`, a: A,
          x: [['counted-the-letter-once', raw(1, n), `${L} appears ${k} times in ${w}, not once.`], k < u && fr(k, u) !== A && r.chance(0.5) ? ['counted-different-letters', fr(k, u), `There are ${u} different letters, but the word has ${n} letters. Count all ${n}.`] : ['counted-each-letter-once', fr(1, u) === A ? raw(1, 26) : raw(1, u), fr(1, u) === A ? `Pick only from the ${n} letters in the word, not from the alphabet.` : `There are ${u} different letters, but some appear more than once. Count all ${n} letters.`]],
          why: `${w} has ${n} letters and ${k} of them are ${L}, so P(${L}) = ${show(k, n)}.` };
      },
      'more-or-less-than': (r) => {
        const N = r.pick([6, 6, 8, 10, 12]), more = r.chance(0.5), V = r.int(2, N - 1), t = more ? 'more' : 'less', O = Array.from({ length: N }, (_, i) => i + 1).filter((v) => (more ? v > V : v < V)), k = O.length; if (k > 5 || k + 1 >= N) return null;
        return { q: `${N === 6 ? 'A fair 1–6 dice is rolled.' : `Cards are numbered 1 to ${N}. One is picked at random.`}\nWhat is the probability of a number **${t}** than ${V}?`, a: fr(k, N),
          x: [['included-the-end-number', fr(k + 1, N), `This counts ${V}, but ${V} is not ${t} than ${V}.`], k > 1 ? ['counted-one-number', raw(1, N), `This is the chance of one number. There are ${k} that work: ${list(O)}.`] : ['part-out-of-part', raw(1, N - 1), `There are ${N} numbers altogether. Count all of them.`]],
          why: `${k === 1 ? `Only ${O[0]} works` : `${list(O)} work`}, so the probability is ${show(k, N)}.` };
      },
      'how-many-counters': (r) => {
        const [k, m] = r.pick([[3, 4], [2, 3], [2, 5], [3, 5], [5, 6], [3, 8], [3, 10], [7, 10]]), g = r.int(2, 6), T = m * g, c = r.pick(COLS); if (k === m - k || k * g === g) return null;
        return { q: `A bag holds ${T} counters. P(${c}) = ${raw(k, m)}\nHow many counters are ${c}?`, a: String(k * g),
          x: [['missed-the-top-number', String(g), `This is ${raw(1, m)} of ${T}. Multiply by ${k} as well.`], m - k === 1 ? ['used-the-top-number', String(k), `${raw(k, m)} means ${k} out of every ${m} counters, and there are ${T}.`] : ['chose-the-others', String(T - k * g), `This is the number of counters that are not ${c}.`]],
          why: `${raw(k, m)} of ${T}: ${T} ÷ ${m} = ${g}, and ${g} × ${k} = ${k * g}.` };
      },
    },
    spot: {
      'part-out-of-part': (r) => {
        const R = r.int(1, 8), B = r.int(R + 1, 11), T = R + B, [x, y] = r.shuffle(COLS); if (gcd(R, B) > 1 || T > 15) return null;
        return { q: `A bag holds ${R} ${x} and ${B} ${y} counters. One is picked at random. Find P(${x}).`, lines: [...r.shuffle([`Number of ${x} counters: ${R}`, [`Total number of counters: ${B}`]]), `P(${x}) = ${raw(R, B)}`], got: raw(R, B), a: raw(R, T),
          why: `${B} is only the ${y} counters. The total must include the ${x} ones too.`, fix: [`Total number of counters: ${R} + ${B} = ${T}`, `P(${x}) = ${raw(R, T)}`] };
      },
      'one-of-three-colours': (r) => {
        const a = r.int(1, 7), b = r.int(1, 7), c = r.int(1, 7), T = a + b + c, [x, y, z] = r.shuffle(COLS); if (T > 15 || 3 * a === T) return null;
        return { q: `A bag holds ${a} ${x}, ${b} ${y} and ${c} ${z} counters. One is picked at random. Find P(${x}).`, lines: r.chance(0.6) ? [[`There are 3 equally likely results`], `One of the colours is ${x}`, `P(${x}) = {1|3}`] : ['There are 3 colours', [`Each colour is equally likely`], `P(${x}) = {1|3}`], got: '{1|3}', a: fr(a, T),
          why: `Count the counters, not the colours. The colours do not all have the same number.`, fix: [`There are ${T} counters and ${a} ${isAre(a)} ${x}`, `P(${x}) = ${show(a, T)}`] };
      },
      'not-means-one-colour': (r) => {
        const a = r.int(1, 6), b = r.int(1, 6), c = r.int(1, 6), T = a + b + c, [x, y, z] = r.shuffle(COLS); if (T > 12) return null;
        return { q: `A bag holds ${a} ${x}, ${b} ${y} and ${c} ${z} counters. One is picked at random. Find P(not ${x}).`, lines: [`Total: ${a} + ${b} + ${c} = ${T}`, maybe(r, `"Not ${x}" means any other colour`), [`${b} of the counters ${isAre(b)} not ${x}`], `P(not ${x}) = ${raw(b, T)}`], got: raw(b, T), a: fr(b + c, T),
          why: `This counts only the ${y} counters. The ${z} counters are not ${x} either.`, fix: [`${b} + ${c} = ${b + c} of the counters are not ${x}`, `P(not ${x}) = ${show(b + c, T)}`] };
      },
      'counted-the-letter-once': (r) => {
        const w = r.pick(WORDS), [L, k] = r.pick(repeats(w)), n = w.length;
        return { q: `A letter is picked at random from the word ${w}. Find P(${L}).`, lines: [...r.shuffle([`The word has ${n} letters`, [`Only 1 of the letters is ${L}`]]), `P(${L}) = ${raw(1, n)}`], got: raw(1, n), a: fr(k, n),
          why: `Count every ${L} in the word. It appears ${k} times.`, fix: [`${k} of the letters are ${L}`, `P(${L}) = ${show(k, n)}`] };
      },
      'missed-the-top-number': (r) => {
        const [k, m] = r.pick([[3, 4], [2, 3], [2, 5], [3, 5], [5, 6], [3, 8], [3, 10], [7, 10]]), g = r.int(2, 6), T = m * g, c = r.pick(COLS);
        return { q: `A bag holds ${T} counters. P(${c}) = ${raw(k, m)}. How many counters are ${c}?`, lines: [maybe(r, `Find ${raw(k, m)} of ${T}`), `${T} ÷ ${m} = ${g}`, [`So ${raw(k, m)} of ${T} is ${g}`], `There are ${g} ${c} counters`], got: `${g} ${c} counters`, a: `${k * g} ${c} counters`,
          why: `${g} is only ${raw(1, m)} of ${T}. Multiply by ${k} to find ${raw(k, m)}.`, fix: [`${raw(k, m)} of ${T} is ${g} × ${k} = ${k * g}`, `There are ${k * g} ${c} counters`] };
      },
      'included-the-end-number': (r) => {
        const N = r.pick([6, 8, 10, 12]), more = r.chance(0.5), V = r.int(2, N - 1), t = more ? 'more' : 'less', all = Array.from({ length: N }, (_, i) => i + 1), O = all.filter((v) => (more ? v > V : v < V)), S = all.filter((v) => (more ? v >= V : v <= V)); if (O.length > 5 || S.length >= N) return null;
        const k = O.length;
        return { q: `${N === 6 ? 'A fair 1–6 dice is rolled' : `Cards are numbered 1 to ${N}. One is picked at random`}. Find the probability of a number ${t} than ${V}.`, lines: [...r.shuffle([`There are ${N} equally likely numbers`, [`The numbers ${t} than ${V} are ${list(S)}`]]), `Probability = ${raw(S.length, N)}`], got: raw(S.length, N), a: fr(k, N),
          why: `${V} is not ${t} than ${V}, so do not count it.`, fix: [`${k === 1 ? `The only number ${t} than ${V} is ${O[0]}` : `The numbers ${t} than ${V} are ${list(O)}`}`, `Probability = ${show(k, N)}`] };
      },
    },
  });

  /* ---------- 6.05.05 Estimate probabilities from data and experiments ---------- */
  const SURVEY = [['walk to school', 'walks to school'], ['have a pet', 'has a pet'], ['bring a packed lunch', 'brings a packed lunch'], ['play a sport', 'plays a sport'], ['like tennis', 'likes tennis']];
  play('6.05.05', {
    quick: {
      'relative-frequency': (r) => {
        const t = r.pick([20, 25, 30, 40, 50]), h = r.int(Math.round(t * 0.2), Math.round(t * 0.8)), [thing, hit, miss] = r.pick([['A drawing pin is dropped', 'lands point up', 'lands point down'], ['A bottle is thrown', 'lands standing up', 'falls over'], ['A cup is dropped', 'lands on its side', 'does not land on its side']]); if (2 * h === t) return null;
        return { q: `${thing} ${t} times. It ${hit} ${h} times.\nEstimate the probability that it ${hit}.`, a: fr(h, t),
          x: [['two-results-so-half', '{1|2}', `There are two results, but they may not be equally likely. Use the data: ${h} out of ${t}.`], 2 * h < t ? ['part-out-of-part', fr(h, t - h), `This compares ${h} with the other ${t - h}. Divide by all ${t} trials.`] : ['chose-the-other-result', fr(t - h, t), `This is the estimate for the other ${t - h} times. It ${hit} ${h} times out of ${t}.`]],
          why: `Relative frequency = successes ÷ trials = ${show(h, t)}.` };
      },
      'expected-number': (r) => {
        const [what, d, hit] = r.pick([['fair 1–6 dice', 6, () => `a ${r.int(1, 6)}`], ['fair spinner with 5 equal sections, 1 of them red,', 5, () => 'red'], ['fair spinner with 4 equal sections, 1 of them blue,', 4, () => 'blue'], ['fair spinner with 3 equal sections, 1 of them green,', 3, () => 'green']]), N = d * 10 * r.int(1, 10), e = hit(), dice = d === 6;
        if (N / 2 === d) return null;
        return { q: `A ${what} is ${dice ? 'rolled' : 'spun'} ${N} times.\nAbout how many times would you expect ${e}?`, a: `About ${N / d}`,
          x: [['happens-or-not-so-half', `About ${N / 2}`, `This is half of ${N}. The probability of ${e} is ${raw(1, d)}, not {1|2}.`], r.chance(0.5) && N / d !== d ? ['used-the-number-of-results', `About ${d}`, `${d} is the number of ${dice ? 'faces' : 'sections'}. Work out ${raw(1, d)} of ${N}.`] : ['subtracted', `About ${N - d}`, `This is ${N} − ${d}. Divide by ${d} instead.`]],
          why: `The probability is ${raw(1, d)}. ${raw(1, d)} × ${N} = ${N} ÷ ${d} = ${N / d}.` };
      },
      'survey-to-school': (r) => {
        const S = r.pick([20, 25, 30, 40, 50]), w = r.int(Math.round(S * 0.2), Math.round(S * 0.7)), k = r.pick([2, 3, 4, 5, 6, 8, 10]), N = S * k, [does] = r.pick(SURVEY); if (w + N - S === w * k || w === k || 2 * w === S) return null;
        return { q: `In a survey of ${S} pupils, ${w} ${does}.\nThe school has ${N} pupils. Estimate how many ${does}.`, a: `About ${w * k}`,
          x: [['added-the-extra-pupils', `About ${w + N - S}`, `This adds the other ${N - S} pupils as if they all ${does}.`], r.chance(0.5) ? ['did-not-scale-up', `About ${w}`, `This is the number in the survey. The school has ${k} times as many pupils.`] : ['half-of-everything', `About ${N / 2}`, `This is half the school. In the survey it was ${w} out of ${S}, not half.`]],
          why: `${N} ÷ ${S} = ${k}, so the school is ${k} times as big. ${w} × ${k} = ${w * k}.` };
      },
      'best-estimate': (r) => {
        const N = r.shuffle([10, 20, 25, 50, 100, 150, 200, 250]).slice(0, 3).sort((a, b) => b - a), names = []; if (N[0] < 2 * N[1] - 1) return null; while (names.length < 3) { const m = r.name(); if (!names.includes(m)) names.push(m); }
        const f = [r.int(52, 60), r.int(61, 68), r.int(70, 90)], up = N.map((v, i) => Math.round((v * f[i]) / 100)), order = r.shuffle([0, 1, 2]); if (up[2] / N[2] <= up[1] / N[1] || up[1] / N[1] <= up[0] / N[0]) return null;
        return { q: 'Three children test the same drawing pin.\nWhose results give the best estimate of P(point up)?', diagram: table([['Name', 'Drops', 'Point up'], ...order.map((i) => [names[i], N[i], up[i]])], 'A table of drawing pin results. ' + order.map((i) => `${names[i]}: ${N[i]} drops, ${up[i]} point up`).join('. '), [26, 22, 26]), a: names[0],
          x: [['fewest-trials', names[2], `${names[2]} did only ${N[2]} drops. A small number of trials gives a less reliable estimate.`], ['not-the-most-trials', names[1], `${names[1]} did ${N[1]} drops, but ${names[0]} did ${N[0]}.`]],
          why: `More trials usually give a better estimate. ${names[0]} did the most: ${N[0]}.` };
      },
      'estimate-from-a-table': (r) => {
        const cs = r.shuffle(COLS).slice(0, 3), T = r.pick([20, 30, 40, 50, 60]), a = r.int(Math.round(T * 0.1), Math.round(T * 0.45)), b = r.int(Math.round(T * 0.15), T - a - Math.round(T * 0.15)), c = T - a - b, v = [a, b, c], i = r.int(0, 2), k = v[i]; if (Math.min(a, b, c) < 2 || 3 * k === T || new Set(v).size < 3 || 2 * k >= T) return null;
        return { q: `A spinner may not be fair. The table shows the results.\nEstimate the probability of ${cs[i]}.`, diagram: table([['Colour', ...cs], ['Times', ...v]], `A table of spinner results. ${cs.map((x, j) => `${cap(x)}: ${v[j]}`).join(', ')}`, [22, 18, 18, 18]), a: fr(k, T),
          x: [['one-of-three-colours', '{1|3}', `This is only right if the spinner is fair. Use the results in the table.`], ['part-out-of-part', fr(k, T - k), `The bottom number must be the total of **all** the spins, ${T}.`]],
          why: `Total spins: ${v.join(' + ')} = ${T}. ${cap(cs[i])} came up ${k} times, so the estimate is ${show(k, T)}.` };
      },
      'is-it-biased': (r) => {
        const few = r.chance(0.55), v = r.int(1, 6), R = few ? r.pick([6, 12, 18]) : r.pick([300, 600, 1200]), e = R / 6, s = few ? e + (R === 6 ? 1 : r.int(1, 2)) : Math.round((e * r.int(18, 26)) / 10);
        const A = ['There are too few rolls to tell', 'The dice is probably biased', 'The dice is definitely fair'];
        return { q: `A dice is rolled ${R} times. It shows the number ${v} on ${s} of the rolls.\nWhat do the results show?`, a: few ? A[0] : A[1],
          x: [few ? ['few-trials-prove-it', A[1], `You would expect about ${e}, but a fair dice can easily give ${s} in only ${R} rolls.`] : ['many-trials-ignored', A[0], `${R} is a large number of rolls. You would expect about ${e}, not ${s}.`], few ? ['results-prove-fair', A[2], `${R} rolls cannot show this for certain.`] : ['results-prove-fair', A[2], `A fair dice would land on ${v} about ${e} times. ${s} is much more than that.`]],
          why: few ? `You would expect about ${e}. With so few rolls, the results can easily be different.` : `You would expect about ${R} ÷ 6 = ${e}. After ${R} rolls, ${s} is far too many.` };
      },
    },
    spot: {
      'left-out-the-successes': (r) => {
        const t = r.pick([20, 25, 30, 40, 50]), h = r.int(Math.round(t * 0.2), Math.round(t * 0.48));
        return { q: `A drawing pin lands point up ${h} times and point down ${t - h} times. Estimate P(point up).`, lines: [...r.shuffle([`Number of successes: ${h}`, [`Number of trials: ${t - h}`]]), `Estimate: ${raw(h, t - h)}`], got: raw(h, t - h), a: fr(h, t),
          why: `Every drop is a trial, so the ${h} point up drops must be counted too.`, fix: [`Number of trials: ${h} + ${t - h} = ${t}`, `Estimate: ${show(h, t)}`] };
      },
      'happens-or-not-so-half': (r) => {
        const N = 60 * r.int(1, 10), v = r.int(1, 6);
        return { q: `A fair 1–6 dice is rolled ${N} times. About how many times would you expect it to land on ${v}?`, lines: r.chance(0.6) ? [[`The probability of ${v} is {1|2}, because it happens or it does not`], `{1|2} of ${N} is ${N / 2}`, `About ${N / 2} times`] : [`Expected number = probability × ${N}`, [`P(${v}) = {1|2}, because it happens or it does not`], `About ${N / 2} times`], got: `About ${N / 2} times`, a: `About ${N / 6} times`,
          why: `There are 6 equally likely numbers, so the probability of ${v} is {1|6}.`, fix: [`{1|6} × ${N} = ${N} ÷ 6 = ${N / 6}`, `About ${N / 6} times`] };
      },
      'added-the-extra-pupils': (r) => {
        const S = r.pick([20, 25, 30, 40, 50]), w = r.int(Math.round(S * 0.2), Math.round(S * 0.7)), k = r.pick([2, 3, 4, 5, 6, 8, 10]), N = S * k, d = N - S, [does] = r.pick(SURVEY);
        return { q: `In a survey of ${S} pupils, ${w} ${does}. The school has ${N} pupils. Estimate how many ${does}.`, lines: [`The school has ${N} − ${S} = ${d} more pupils than the survey`, [`So ${d} more pupils ${does}`], `${w} + ${d} = ${w + d}`, `Estimate: ${w + d}`], got: String(w + d), a: String(w * k),
          why: `Only some of the other ${d} pupils ${does}. Multiply to scale up, do not add.`, fix: [`${N} ÷ ${S} = ${k}`, `Estimate: ${w} × ${k} = ${w * k}`] };
      },
      'few-trials-prove-it': (r) => {
        const v = r.int(1, 6), R = r.pick([6, 12, 18]), e = R / 6, s = e + (R === 6 ? 1 : r.int(1, 2));
        return { q: `A dice is rolled ${R} times. It shows the number ${v} on ${s} of the rolls. Is the dice biased?`, lines: [`Expected number: ${R} ÷ 6 = ${e}`, maybe(r, `The dice landed on ${v} more than ${e} time${e === 1 ? '' : 's'}`), [`${R} rolls are enough to be sure`], 'Answer: the dice is biased'], got: 'the dice is biased', a: 'we cannot tell yet',
          why: `With only ${R} rolls, a fair dice can easily give ${s}. Many more rolls are needed.`, fix: [`${R} rolls are too few to be sure`, 'Answer: we cannot tell yet'] };
      },
      'small-sample-chosen': (r) => {
        const [p, q] = [r.name(), r.name()], n1 = r.pick([10, 20]), n2 = r.pick([100, 150, 200, 250]), u1 = Math.round((n1 * r.int(7, 9)) / 10), u2 = Math.round((n2 * r.int(55, 64)) / 100); if (p === q) return null;
        return { q: `${p} drops a pin ${n1} times and it lands point up ${u1} times. ${q} drops it ${n2} times and it lands point up ${u2} times. Whose estimate of P(point up) is better?`, lines: [...r.shuffle([`${p}: ${raw(u1, n1)}, ${q}: ${raw(u2, n2)}`, ['The best estimate is the largest fraction']]), `Answer: ${p}`], got: `Answer: ${p}`, a: `Answer: ${q}`,
          why: `More trials usually give a better estimate. The size of the fraction does not matter.`, fix: [`${q} did ${n2} trials and ${p} did only ${n1}`, `Answer: ${q}`] };
      },
    },
  });
})();
