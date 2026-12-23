/* Quick test and Spot the mistake · Year 8 · Unit 8.01 Frequency Tables */
(function () {
  const { play, maybe, fmt: F } = RS;
  const n = F.n, sum = (a) => a.reduce((s, v) => s + v, 0);
  const running = (fs) => { let s = 0; return fs.map((f) => (s += f)); };

  /* ---------- tables (same look as the sheets) ---------- */
  const table = (rows, widths, alt, o = {}) => {
    const rh = o.rh || 6, size = 8.5, W = widths.reduce((a, b) => a + b, 0), H = rh * rows.length;
    return {
      w: W + 1, h: H + 1, alt,
      draw: (d) => {
        for (let i = 0; i <= rows.length; i++) d.line(0.5, 0.5 + i * rh, 0.5 + W, 0.5 + i * rh, { w: 0.25 });
        let x = 0.5; d.line(x, 0.5, x, 0.5 + H, { w: 0.25 });
        widths.forEach((cw) => { x += cw; d.line(x, 0.5, x, 0.5 + H, { w: 0.25 }); });
        rows.forEach((row, i) => {
          let cx = 0.5;
          row.forEach((c, j) => {
            const y = 0.5 + i * rh + rh / 2;
            if (typeof c === 'object') tally(d, cx + 2.5, y, c.tally);
            else d.text(String(c), cx + widths[j] / 2, y, { size, bold: o.down ? i === 0 : j === 0 });
            cx += widths[j];
          });
        });
      },
    };
  };
  /** tally marks: bundles of five are four strokes with one across */
  const tally = (d, x, y, k) => {
    for (let left = k; left > 0; left -= 5) {
      const s = Math.min(4, left);
      for (let i = 0; i < s; i++) d.line(x + i * 1.4, y - 1.9, x + i * 1.4, y + 1.9, { w: 0.35 });
      if (left >= 5) d.line(x - 1, y + 1.4, x + 5.2, y - 1.4, { w: 0.35 });
      x += 8.5;
    }
  };

  /* ---------- contexts, as on the sheets ---------- */
  const DISC = [
    { intro: (N) => `the number of goals scored in ${N} football matches`, col: 'Goals', lo: 0, unit: 'goals', one: 'goal', who: 'matches', who1: 'match', verb: 'had' },
    { intro: (N) => `the number of pets owned by ${N} pupils`, col: 'Pets', lo: 0, unit: 'pets', one: 'pet', who: 'pupils', who1: 'pupil', verb: 'had' },
    { intro: (N) => `the number of siblings of ${N} pupils`, col: 'Siblings', lo: 0, unit: 'siblings', one: 'sibling', who: 'pupils', who1: 'pupil', verb: 'had' },
    { intro: (N) => `the number of books read last month by ${N} pupils`, col: 'Books', lo: 0, unit: 'books', one: 'book', who: 'pupils', who1: 'pupil', verb: 'read' },
    { intro: (N) => `the marks out of 10 scored by ${N} pupils in a quiz`, col: 'Mark', lo: 5, unit: 'marks', one: 'mark', who: 'pupils', who1: 'pupil', verb: 'scored' },
    { intro: (N) => `the number of people in each of ${N} cars`, col: 'People', lo: 1, unit: 'people', one: 'person', who: 'cars', who1: 'car', verb: 'had' },
  ];
  const CONT = [
    { what: (N) => `the heights of ${N} plants, in cm`, thing: 'A height', things: 'heights', v: 'h', unit: 'cm', head: 'Height h (cm)', starts: [10, 20, 30], widths: [5, 10] },
    { what: (N) => `the times, in seconds, that ${N} pupils took to solve a puzzle`, thing: 'A time', things: 'times', v: 't', unit: 'seconds', head: 'Time t (s)', starts: [20, 30, 40], widths: [10] },
    { what: (N) => `the masses of ${N} apples, in grams`, thing: 'A mass', things: 'masses', v: 'm', unit: 'g', head: 'Mass m (g)', starts: [80, 100, 120], widths: [10, 20] },
    { what: (N) => `the lengths of ${N} leaves, in mm`, thing: 'A length', things: 'lengths', v: 'L', unit: 'mm', head: 'Length L (mm)', starts: [20, 30, 40], widths: [5, 10] },
  ];
  const u = (c, v) => `${n(v)} ${v === 1 ? c.one : c.unit}`;
  const W = (c, k) => `${k} ${k === 1 ? c.who1 : c.who}`; // 1 match, 4 matches
  const cls = (v, lo, w, a = '≤', b = '<') => `${lo}\u00a0${a}\u00a0${v}\u00a0${b}\u00a0${lo + w}`;
  /** values k in a row from the context's lowest value */
  const vals = (c, k, from = c.lo) => Array.from({ length: k }, (_, i) => from + i);
  const disc = (c, xs, fs) => table([[c.col + ' (x)', ...xs], ['Frequency (f)', ...fs]], [25, ...xs.map(() => 8)], `Table. ${c.col}: ${xs.join(', ')}. Frequency: ${fs.join(', ')}.`);
  const shows = (c, N) => `The table shows ${c.intro(N)}.\n`;
  const group = (r, k) => { const g = r.pick(CONT), s = r.pick(g.starts), w = r.pick(g.widths); return { g, s, w, C: Array.from({ length: k }, (_, i) => cls(g.v, s + i * w, w)) }; };
  const cont = (t, fs) => table([[t.g.head, 'Frequency'], ...fs.map((f, i) => [t.C[i], f])], [33, 22], `Table. ${t.g.head}, then frequency. ${fs.map((f, i) => `${t.C[i]}: ${f}`).join('; ')}.`, { down: true });
  /** k frequencies with one clear highest */
  const freqs = (r, k, lo, hi) => { const f = Array.from({ length: k }, () => r.int(lo, hi)), m = Math.max(...f); return f.filter((x) => x === m).length === 1 ? f : null; };
  const listOf = (xs, fs) => xs.flatMap((x, i) => Array(fs[i]).fill(x));
  const two = (r, all) => r.shuffle(all).slice(0, 2);

  /* ---------- 8.01.01 Constructing a frequency table ---------- */
  const MEASURED = [['the height of a plant', 'Height'], ['the time taken to run a race', 'Time'], ['the mass of an apple', 'Mass'], ['the length of a leaf', 'Length'], ['the temperature of a room', 'Temperature'], ['the amount of water in a jug', 'The amount of water']];
  const COUNTED = [['the number of pets a pupil has', 'Pets are'], ['the number of people in a car', 'People are'], ['the number of pages in a book', 'Pages are'], ['the number of goals in a match', 'Goals are'], ['the number of seats in a cinema', 'Seats are'], ['the number of letters in a name', 'Letters are']];
  play('8.01.01', {
    quick: {
      'boundary-class': (r) => {
        const t = group(r, 4), i = r.int(1, 3), b = t.s + i * t.w;
        return { q: `${t.g.thing} of ${b} ${t.g.unit} is measured.\nWhich class does ${b} go in?`, a: `only ${t.C[i]}`, diagram: table([[t.g.head], ...t.C.map((c) => [c])], [36], `Table of classes: ${t.C.join('; ')}.`, { down: true }),
          x: [['put-in-lower-class', `only ${t.C[i - 1]}`, `< ${b} means less than ${b}, so ${b} does not fit in this class.`], ['put-in-both', `both ${t.C[i - 1]} and ${t.C[i]}`, 'Every value goes in exactly one class. Check the signs ≤ and <.']],
          why: `${b} ≤ ${t.g.v} means ${t.g.v} can be equal to ${b}. So ${b} goes in the class that starts with it.` };
      },
      'read-the-tally': (r) => {
        const c = r.pick(DISC), xs = vals(c, 4), fs = xs.map(() => r.int(2, 14)), i = r.int(0, 3), f = fs[i], b = Math.floor(f / 5), e = f % 5; if (f < 6 || e === 0) return null;
        return { q: `A list is tallied in this table.\nWhat is the frequency for ${u(c, xs[i])}?`, a: String(f), diagram: table([[c.col, 'Tally'], ...xs.map((x, j) => [x, { tally: fs[j] }])], [20, 30], `Table with tally marks. ${xs.map((x, j) => `${c.col} ${x}: ${[...Array(Math.floor(fs[j] / 5)).fill('bundle'), ...(fs[j] % 5 ? [`${fs[j] % 5} single`] : [])].join(', ')}`).join('. ')}.`, { down: true }),
          x: [['bundle-is-four', String(4 * b + e), 'The line across the bundle counts too. Each bundle is 5, not 4.'], (() => { const j = [i - 1, i + 1].find((k) => fs[k] > f); return j != null && r.chance(0.6) ? ['read-wrong-row', String(fs[j]), `This is the frequency for ${u(c, xs[j])}. Read along the row for ${u(c, xs[i])}.`] : ['bundle-is-one', String(b + e), 'Each bundle was counted as 1. A bundle stands for 5.']; })()],
          why: `Each bundle is 5: ${b} × 5 + ${e} = ${f}.` };
      },
      'no-gaps-no-overlaps': (r) => {
        const t = group(r, 3), v = t.g.v, b = t.s + t.w, row = (p, q) => [0, 1].map((i) => cls(v, t.s + i * t.w, t.w, p, q)).join(',  ');
        return { q: `Which classes are correct for a table of ${t.g.things}?\nEvery value must fit in exactly one class.`, a: row('≤', '<'),
          x: [['classes-overlap', row('≤', '≤'), `These classes overlap. ${b} fits in both of them.`], ['classes-have-gap', row('<', '<'), `There is a gap. ${b} does not fit in either class.`]],
          why: `${b} is not in the first class, because ${v} < ${b}. It is in the second class, because ${b} ≤ ${v}.` };
      },
      'discrete-or-continuous': (r) => {
        const c = r.chance(0.5), [A, B] = c ? [MEASURED, COUNTED] : [COUNTED, MEASURED], a = r.pick(A), [p, q] = two(r, B);
        const say = (x) => (c ? `${x[1]} counted in whole numbers, so this is discrete.` : `${x[1]} is measured, so this is continuous.`);
        return { q: `Which of these is **${c ? 'continuous' : 'discrete'}** data?`, a: a[0],
          x: [[c ? 'counted-as-continuous' : 'measured-as-discrete', p[0], say(p)], [c ? 'counted-as-continuous' : 'measured-as-discrete', q[0], say(q)]],
          why: c ? `${a[1]} is measured. It can be any value, even between whole numbers, so it is continuous.` : `${a[1]} counted, so this is discrete.` };
      },
      'what-frequency-means': (r) => {
        const c = r.pick(DISC), xs = vals(c, 4), fs = xs.map(() => r.int(1, 5)), i = r.int(1, 3), x = xs[i], f = fs[i]; if (f < 2 || x < 2) return null;
        return { q: `This list shows ${c.intro(sum(fs))}:\n${r.shuffle(listOf(xs, fs)).join(', ')}\nWhat is the frequency of ${x}?`, a: String(f),
          x: [['gave-the-value', String(x), `${x} is the value. The frequency is how many times it is in the list.`], ['added-the-values', String(x * f), `This adds up all the ${x}s. The frequency is how many there are.`]],
          why: `${x} is in the list ${f} times, so its frequency is ${f}.` };
      },
      'or-more': (r) => {
        const c = r.pick(DISC), xs = vals(c, 5), fs = xs.map(() => r.int(2, 9)), i = r.int(1, 3), up = r.chance(0.5), T = xs[i];
        const S = (t) => sum(fs.filter((_, j) => t(j))), a = S((j) => (up ? j >= i : j <= i)), bad = S((j) => (up ? j > i : j < i)), other = S((j) => (up ? j <= i : j >= i));
        return { q: `${shows(c, sum(fs))}How many ${c.who} ${c.verb} ${T} or ${up ? 'more' : 'fewer'} ${c.unit}?`, a: String(a), diagram: disc(c, xs, fs),
          x: [['left-out-the-number', String(bad), `This leaves out the ${c.who} that ${c.verb} exactly ${T}. “${T} or ${up ? 'more' : 'fewer'}” includes ${T}.`.replace('pupils that', 'pupils who')], ['wrong-direction', String(other), `This counts ${T} or ${up ? 'fewer' : 'more'}.`]],
          why: `Add the frequencies for ${xs.filter((_, j) => (up ? j >= i : j <= i)).join(', ').replace(/, (\d+)$/, ' and $1')}: ${fs.filter((_, j) => (up ? j >= i : j <= i)).join(' + ')} = ${a}.` };
      },
      'check-the-total': (r) => {
        const fs = [0, 1, 2, 3].map(() => r.int(2, 9)), s = sum(fs), miss = r.chance(0.5), N = miss ? s + 1 : s - 1;
        const M = ['one value was missed out', 'thought-missed', `The frequencies would add up to less than ${N}.`], D = ['one value was counted twice', 'thought-counted-twice', `The frequencies would add up to more than ${N}.`], [A, B] = miss ? [M, D] : [D, M];
        return { q: `A list has ${N} values. ${r.name()} makes a frequency table.\nThe frequencies are ${fs.join(', ')}.\nWhat has probably happened?`, a: A[0],
          x: [[B[1], B[0], B[2]], ['did-not-check-total', 'the table is correct', `The frequencies must add up to the number of values, which is ${N}.`]],
          why: `${fs.join(' + ')} = ${s}. That is 1 ${miss ? 'less' : 'more'} than ${N}.` };
      },
    },
    spot: {
      'boundary-in-wrong-class': (r) => {
        const t = group(r, 3), i = r.int(1, 2), b = t.s + i * t.w, fs = [r.int(1, 3), r.int(1, 3), r.int(1, 3)], list = [];
        fs.forEach((f, j) => { for (let k = 0; k < f; k++) list.push(j === i && k === 0 ? b : r.int(t.s + j * t.w + 1, t.s + (j + 1) * t.w - 1)); });
        const got = fs.slice(); got[i]--; got[i - 1]++; const other = list.find((x) => x < b);
        return { q: `Find the frequencies for the classes ${t.C.join(',  ')}.\n${t.g.things[0].toUpperCase() + t.g.things.slice(1)}, in ${t.g.unit}: ${r.shuffle(list).join(', ')}`, lines: [maybe(r, `${other} goes in the class ${t.C[Math.floor((other - t.s) / t.w)]}`), [`${b} goes in the class ${t.C[i - 1]}`], `Frequencies: ${got.join(', ')}`], got: got.join(', '), a: fs.join(', '), form: true,
          why: `< ${b} means less than ${b}, so ${b} is not in that class. It goes in the class that starts with ${b}.`, fix: [`${b} goes in the class ${t.C[i]}`, `Frequencies: ${fs.join(', ')}`] };
      },
      'bundle-is-four': (r) => {
        const b = r.int(2, 4), e = r.int(1, 4), f = 5 * b + e, x = 4 * b + e;
        return { q: 'What is the frequency shown by this tally?', diagram: { w: 8.5 * (b + 1), h: 8, alt: `Tally marks: ${b} bundles, then ${e} single ${e === 1 ? 'mark' : 'marks'}.`, draw: (d) => tally(d, 2, 4, f) },
          lines: [`There are ${b} bundles and ${e} extra`, ['Each bundle is 4'], `${b} × 4 = ${4 * b}`, `${4 * b} + ${e} = ${x}`].slice(r.int(0, 1)), got: String(x), a: String(f),
          why: 'The line across the bundle counts as well. A bundle is 5.', fix: ['Each bundle is 5', `${b} × 5 = ${5 * b}`, `${5 * b} + ${e} = ${f}`] };
      },
      'missed-one': (r) => {
        const c = r.pick(DISC), xs = vals(c, 3), fs = xs.map(() => r.int(2, 6)), i = r.int(0, 2), g = fs.slice(); g[i]--; if (new Set(fs).size < 2) return null;
        const t = (x, f) => `${x} is in the list ${f} time${f === 1 ? '' : 's'}`;
        return { q: `Find the frequency of each number. Then add them to find the total.\n${r.shuffle(listOf(xs, fs)).join(', ')}`, lines: [...xs.map((x, j) => (j === i ? [t(x, g[j])] : t(x, g[j]))), `Total: ${g.join(' + ')} = ${sum(g)}`], got: String(sum(g)), a: String(sum(fs)),
          why: `One of the ${xs[i]}s was missed. Cross off each value as you count it, and check that the total is the number of values in the list.`, fix: [t(xs[i], fs[i]), `Total: ${fs.join(' + ')} = ${sum(fs)}`] };
      },
      'last-value-does-not-fit': (r) => {
        const t = group(r, 5), k = r.int(3, 4), top = t.s + k * t.w, low = t.s + r.int(1, t.w - 1);
        return { q: `The ${t.g.things} go from ${low} ${t.g.unit} to ${top} ${t.g.unit}.\nThe first class is ${t.C[0]}. How many classes of width ${t.w} are needed?`, lines: [maybe(r, `${low} goes in ${t.C[0]}`), `Class ${k} is ${t.C[k - 1]}`, [`${top} fits in this class`], `So ${k} classes are needed`], got: String(k), a: String(k + 1),
          why: `This class is for values less than ${top}. One more class is needed for ${top}.`, fix: [`${top} goes in ${t.C[k]}, which is class ${k + 1}`, `So ${k + 1} classes are needed`] };
      },
      'or-more-left-out': (r) => {
        const c = r.pick(DISC), xs = vals(c, 5), fs = xs.map(() => r.int(2, 9)), i = r.int(1, 2), T = xs[i], P = (a) => a.join(', ').replace(/, (\d+)$/, ' and $1');
        const g = fs.slice(i + 1), f = fs.slice(i);
        return { q: `${shows(c, sum(fs))}How many ${c.who} ${c.verb} ${T} or more ${c.unit}?`, diagram: disc(c, xs, fs),
          lines: [[`${T} or more means ${P(xs.slice(i + 1))}`], `Frequencies: ${P(g)}`, `${g.join(' + ')} = ${sum(g)}`], got: String(sum(g)), a: String(sum(f)),
          why: `“${T} or more” includes ${T}.`, fix: [`${T} or more means ${P(xs.slice(i))}`, `${f.join(' + ')} = ${sum(f)}`] };
      },
    },
  });

  /* ---------- 8.01.02 Mode and range from a table ---------- */
  play('8.01.02', {
    quick: {
      'mode': (r) => {
        const c = r.pick(DISC), xs = vals(c, 5), fs = freqs(r, 5, 1, r.pick([4, 6, 12])); if (!fs) return null; const f = Math.max(...fs), i = fs.indexOf(f); if (i === 4 || f === xs[4]) return null;
        return { q: `${shows(c, sum(fs))}What is the mode?`, a: u(c, xs[i]), diagram: disc(c, xs, fs),
          x: [['gave-the-frequency', u(c, f), `${f} is the highest frequency: the number of ${c.who}. The mode is the value above it.`], ['chose-highest-value', u(c, xs[4]), `${xs[4]} is the highest value, not the one that happens most often.`]],
          why: `The highest frequency is ${f}. Read across to its value: ${u(c, xs[i])}.` };
      },
      'range': (r) => {
        const c = r.pick(DISC), lo = c.lo + r.int(1, 2), k = r.int(4, 6), fs = freqs(r, k - 1, 1, r.pick([5, 12])); if (!fs || lo + k > 11) return null;
        const xs = vals(c, k, lo).filter((_, i) => i !== k - 2), hi = xs[k - 2], a = hi - xs[0], b = Math.max(...fs) - Math.min(...fs);
        return { q: `${shows(c, sum(fs))}What is the range?`, a: u(c, a), diagram: disc(c, xs, fs),
          x: [['range-of-frequencies', u(c, b), `This is ${Math.max(...fs)} − ${Math.min(...fs)}, which uses the frequencies. Use the values.`], ['gave-highest-value', u(c, hi), `${hi} is the highest value. Take away the lowest value.`]],
          why: `Highest value − lowest value: ${hi} − ${xs[0]} = ${a}.` };
      },
      'range-with-a-zero': (r) => {
        const c = r.pick(DISC), k = r.int(4, c.lo === 5 ? 6 : 7), xs = vals(c, k), fs = freqs(r, k, 1, r.pick([4, 9])); if (!fs) return null; const end = r.chance(0.5); fs[end ? k - 1 : 0] = 0;
        const a = k - 2, m = Math.max(...fs), [L, H] = end ? [xs[0], xs[k - 2]] : [xs[1], xs[k - 1]], z = end ? xs[k - 1] : xs[0]; if (fs.filter((y) => y === m).length > 1) return null;
        return { q: `${shows(c, sum(fs))}What is the range?`, a: u(c, a), diagram: disc(c, xs, fs),
          x: [['counted-value-with-zero-frequency', u(c, k - 1), `No ${c.who} ${c.verb} ${u(c, z)}, so ${z} does not count.`], ['range-of-frequencies', u(c, m), `This is ${m} − 0, which uses the frequencies. Use the values.`]],
          why: `${z} has a frequency of 0, so it did not happen. The range is ${H} − ${L} = ${a}.` };
      },
      'modal-class': (r) => {
        const t = group(r, 5), fs = freqs(r, 5, 1, 12); if (!fs) return null; const f = Math.max(...fs), i = fs.indexOf(f); if (i === 2 || i === 4) return null;
        return { q: `The table shows ${t.g.what(sum(fs))}.\nWhat is the modal class?`, a: t.C[i], diagram: cont(t, fs),
          x: [['chose-middle-class', t.C[2], 'This class is in the middle of the table. The modal class has the highest frequency.'], ['chose-class-with-biggest-values', t.C[4], 'This class has the biggest values. The modal class has the highest frequency.']],
          why: `The highest frequency is ${f}. Read across to its class: ${t.C[i]}.` };
      },
      'range-of-grouped-data': (r) => {
        const t = group(r, 5), fs = freqs(r, 5, 2, 15); if (!fs) return null; const a = 5 * t.w, top = t.s + a, d = Math.max(...fs) - Math.min(...fs);
        const U = t.g.unit;
        return { q: `The table shows ${t.g.what(sum(fs))}.\nThe exact range is not known.\nChoose the best ending: “The range must be less than …”`, a: `${a} ${U}`, diagram: cont(t, fs),
          x: r.pick([[['used-start-of-last-class', `${a - t.w} ${U}`, `This uses ${top - t.w}, the start of the last class. The values can be nearly as big as ${top}.`], ['gave-largest-value', `${top} ${U}`, `This is where the last class ends. Take away ${t.s}, where the first class starts.`]], [['used-start-of-last-class', `${a - t.w} ${U}`, `This uses ${top - t.w}, the start of the last class. The values can be nearly as big as ${top}.`], ['range-of-frequencies', `${d} ${U}`, 'This uses the frequencies. The range uses the values in the classes.']]]),
          why: `The values are at least ${t.s} and less than ${top}. ${top} − ${t.s} = ${a}.` };
      },
      'read-a-column': (r) => {
        const c = r.pick(DISC), xs = vals(c, 5), fs = freqs(r, 5, 2, 12); if (!fs) return null; const i = r.int(1, 4), x = xs[i], f = fs[i]; if (x < 2 || x === f || fs.filter((y) => y === f).length > 1) return null;
        return { q: `${shows(c, sum(fs))}What does the ${f} under the ${x} tell you?`, a: `${f} ${c.who} ${c.verb} ${x} ${c.unit}`, diagram: disc(c, xs, fs),
          x: [['swapped-value-and-frequency', `${x} ${c.who} ${c.verb} ${f} ${c.unit}`, 'The two numbers are the wrong way round. The frequency is how many times the value happened.'], ['frequency-as-a-total', `${c.unit === 'people' ? 'There were' : `The ${c.who} ${c.verb}`} ${f} ${c.unit} altogether`, `The ${f} counts ${c.who}, not ${c.unit}.`]],
          why: `The top row is the number of ${c.unit}. The frequency is the number of ${c.who}.` };
      },
    },
    spot: {
      'mode-is-the-frequency': (r) => {
        const c = r.pick(DISC), xs = vals(c, 5), fs = freqs(r, 5, 1, 12); if (!fs) return null; const f = Math.max(...fs), i = fs.indexOf(f), R = xs[4] - xs[0];
        return { q: `${shows(c, sum(fs))}Find the mode and the range.`, diagram: disc(c, xs, fs), lines: [`The highest frequency is ${f}`, [`So the mode is ${f}`], `Range: ${xs[4]} − ${xs[0]} = ${R}`, `Mode = ${f}, range = ${R}`], got: `Mode = ${f}, range = ${R}`, a: `Mode = ${xs[i]}, range = ${R}`, form: true,
          why: `${f} is how many ${c.who} there were. The mode is the value with that frequency.`, fix: [`${f} is the frequency of ${u(c, xs[i])}`, `Mode = ${xs[i]}, range = ${R}`] };
      },
      'range-of-the-frequencies': (r) => {
        const c = r.pick(DISC), k = r.int(4, 6), xs = vals(c, k, c.lo > 1 ? 5 : r.int(1, 3)), fs = freqs(r, k, 1, 12); if (!fs) return null; const f = Math.max(...fs), l = Math.min(...fs), i = fs.indexOf(f);
        return { q: `${shows(c, sum(fs))}Find the mode and the range.`, diagram: disc(c, xs, fs), lines: [maybe(r, `The highest frequency is ${f}`), `The mode is ${xs[i]}`, ['Range = highest frequency − lowest frequency'], `Range = ${f} − ${l} = ${f - l}`], got: String(f - l), a: String(k - 1),
          why: 'The range uses the values, not the frequencies.', fix: ['Range = highest value − lowest value', `Range = ${xs[k - 1]} − ${xs[0]} = ${k - 1}`] };
      },
      'counted-a-zero': (r) => {
        const c = r.pick(DISC), k = r.int(4, c.lo === 5 ? 6 : 7), e = k - 1, xs = vals(c, k), fs = freqs(r, k, 1, 9); if (!fs) return null; const end = r.chance(0.5); fs[end ? e : 0] = 0;
        const L = [`The lowest value is ${xs[0]}`, `The highest value is ${xs[e]}`], z = end ? xs[e] : xs[0], g = end ? xs[e - 1] : xs[1]; L[end ? 1 : 0] = [L[end ? 1 : 0]];
        return { q: `${shows(c, sum(fs))}Find the range.`, diagram: disc(c, xs, fs), lines: [...L, `Range = ${xs[e]} − ${xs[0]} = ${e}`], got: String(e), a: String(e - 1),
          why: `${z} has a frequency of 0, so it did not happen. It does not count for the range.`, fix: [`The ${end ? 'highest' : 'lowest'} value is ${g}`, `Range = ${end ? xs[e - 1] : xs[e]} − ${end ? xs[0] : xs[1]} = ${e - 1}`] };
      },
      'mode-is-the-highest-value': (r) => {
        const c = r.pick(DISC), xs = vals(c, 5), fs = freqs(r, 5, 1, 12); if (!fs) return null; const f = Math.max(...fs), i = fs.indexOf(f); if (i === 4) return null;
        return { q: `${shows(c, sum(fs))}Find the mode.`, diagram: disc(c, xs, fs), lines: [['The mode is the highest value'], maybe(r, `The values go from ${xs[0]} to ${xs[4]}`), `The highest value is ${xs[4]}`, `Mode = ${u(c, xs[4])}`], got: u(c, xs[4]), a: u(c, xs[i]),
          why: 'The mode is the value that happens most often, so it has the highest frequency.', fix: [`The highest frequency is ${f}`, `Mode = ${u(c, xs[i])}`] };
      },
      'exact-range': (r) => {
        const t = group(r, 4), fs = freqs(r, 4, 2, 12); if (!fs) return null; const a = 4 * t.w, top = t.s + a;
        return { q: `The table shows ${t.g.what(sum(fs))}.\nWhat can you say about the range?`, diagram: cont(t, fs), lines: [maybe(r, `No value is less than ${t.s}`), `All the values are less than ${top}`, `${top} − ${t.s} = ${a}`, [`The range is exactly ${a} ${t.g.unit}`]], got: `exactly ${a} ${t.g.unit}`, a: `less than ${a} ${t.g.unit}`, form: true,
          why: `The table does not show the actual smallest and largest values. No value is as big as ${top}, so the range is less than ${a}.`, fix: [`The range is less than ${a} ${t.g.unit}`] };
      },
    },
  });

  /* ---------- 8.01.03 The mean from a frequency table ---------- */
  /** a table whose mean is a short decimal */
  const meanOf = (r, Ns = [10, 20, 20, 25], from) => {
    const c = r.pick(DISC), xs = vals(c, 5, from == null ? c.lo : Math.max(c.lo, from)), N = r.pick(Ns), fs = xs.map(() => r.int(1, N === 10 ? 4 : 9)); if (sum(fs) !== N) return null;
    const fx = xs.map((x, i) => x * fs[i]), S = sum(fx); return { c, xs, fs, fx, N, S, m: S / N };
  };
  /** grouped table: three classes, tidy midpoints and mean */
  const grouped = (r) => {
    const t = group(r, 3); if (t.w === 5) return null; const N = r.pick([10, 20]), fs = [r.int(1, 12), 0, r.int(1, 12)]; fs[1] = N - fs[0] - fs[2]; if (fs[1] < 1 || fs[1] > 12 || fs[0] === fs[2]) return null;
    const mid = fs.map((_, i) => t.s + i * t.w + t.w / 2), S = sum(fs.map((f, i) => f * mid[i])); return { t, fs, N, mid, S, m: S / N };
  };
  /* calculator on: means that do not stop, rounded to 1 d.p. at the end */
  const d1 = (a, b) => n(Math.round((10 * a) / b) / 10, { dp: 1 });
  /** a ÷ b as the display shows it: exact if it stops within 3 d.p., otherwise cut off with dots */
  const cut = (a, b) => ((a * 1000) % b === 0 ? n(a / b) : n(Math.floor((a * 1000) / b) / 1000, { dp: 3 }) + '…');
  /** the same at the end of a sentence */
  const cutS = (a, b) => cut(a, b).replace(/(\d)$/, '$1.');
  /** needs rounding to 1 d.p., and is not close to a halfway value */
  const awkward = (S, N) => (S * 10) % N !== 0 && Math.abs(((S * 10) / N) % 1 - 0.5) > 0.03;
  const second = (S, N) => Math.floor((S * 100) / N) % 10; // the 2nd decimal place
  /** rounded the wrong way at the 1st d.p. */
  const wrongWay = (S, N) => n((second(S, N) >= 5 ? Math.floor((10 * S) / N) : Math.ceil((10 * S) / N)) / 10, { dp: 1 });
  const wayNote = (S, N) => `The 2nd decimal place is ${second(S, N)}, so round ${second(S, N) >= 5 ? 'up' : 'down'}.`;
  /** k values with frequencies lo to hi; near: Σfx ÷ k is still a possible value */
  const bigTable = (r, k, lo, hi, o = {}) => {
    for (let i = 0; i < 200; i++) {
      const c = r.pick(DISC); if ((c.lo > 1 && (k > 6 || o.near)) || (o.zero && c.lo !== 0)) continue;
      const xs = vals(c, k, o.from == null ? c.lo : Math.max(c.lo, o.from)), fs = xs.map(() => r.int(lo, hi)), N = sum(fs), fx = xs.map((x, j) => x * fs[j]), S = sum(fx);
      if (xs[k - 1] > 10 || !awkward(S, N) || (o.near && (S / k > xs[k - 1] || S / k < S / N + 0.3))) continue;
      return { c, xs, fs, fx, N, S, k };
    }
    return null;
  };
  /** grouped table: four classes, mean to 1 d.p. */
  const bigGrouped = (r) => {
    const t = group(r, 4); if (t.w === 5) return null; const fs = [r.int(2, 14), r.int(4, 18), r.int(4, 18), r.int(2, 14)], N = sum(fs), mid = fs.map((_, i) => t.s + i * t.w + t.w / 2), S = sum(fs.map((f, i) => f * mid[i]));
    return awkward(S, N) && Math.abs(S / N - sum(mid) / 4) > 0.5 ? { t, fs, N, mid, S } : null;
  };
  play('8.01.03', {
    quick: {
      'total': (r) => {
        const t = meanOf(r); if (!t) return null; const { c, xs, fs, fx, N, S } = t;
        return { q: `${shows(c, N)}What is the total number of ${c.unit}?`, a: String(S), diagram: disc(c, xs, fs),
          x: [['added-frequencies', String(N), `This adds the frequencies. It is the number of ${c.who}, not the number of ${c.unit}.`], ['added-values', String(sum(xs)), `This adds the values once each. Multiply each value by its frequency first.`]],
          why: `Add the fx values: ${fx.join(' + ')} = ${S}.` };
      },
      'mean': (r) => {
        const t = meanOf(r); if (!t) return null; const { c, xs, fs, N, S, m } = t, md = sum(xs) / 5; if (m === md) return null;
        return { q: `${shows(c, N)}Work out the mean.`, a: n(m), diagram: disc(c, xs, fs),
          x: [['divided-by-number-of-columns', n(S / 5), `This is ${S} ÷ 5. Divide by the total frequency, not by the number of columns.`], ['ignored-frequencies', n(md), `This is the mean of ${xs.join(', ')}. It does not use the frequencies.`]],
          why: `Mean = Σfx ÷ Σf = ${S} ÷ ${N} = ${n(m)}.` };
      },
      'which-calculation': (r) => {
        const t = meanOf(r, [16, 18, 21, 24, 26, 28]); if (!t) return null; const { c, xs, fs, N, S } = t;
        return { q: `The table shows ${c.intro(N)}.\nΣfx = ${S}. Which calculation gives the mean?`, a: `${S} ÷ ${N}`, diagram: disc(c, xs, fs),
          x: r.pick([[['divided-by-number-of-columns', `${S} ÷ 5`, `5 is the number of columns. Divide by the number of ${c.who}, which is the total frequency.`], ['divided-wrong-way', `${N} ÷ ${S}`, `This is the wrong way round. Share the ${S} ${c.unit} between the ${N} ${c.who}.`]], [['divided-by-number-of-columns', `${S} ÷ 5`, `5 is the number of columns. Divide by the number of ${c.who}, which is the total frequency.`], ['mean-of-frequencies', `${N} ÷ 5`, 'This is the mean of the frequencies. The mean uses Σfx.']]]),
          why: `Σf = ${fs.join(' + ')} = ${N}, and mean = Σfx ÷ Σf.` };
      },
      'what-fx-means': (r) => {
        const c = r.pick(DISC), xs = vals(c, 4), fs = xs.map(() => r.int(2, 9)), i = r.int(1, 3), x = xs[i], f = fs[i]; if (x < 2) return null; const v = x * f, fx = xs.map((y, j) => y * fs[j]); if (fx.filter((y) => y === v).length > 1) return null;
        return { q: `The table shows ${c.intro(sum(fs))}. An fx row has been added.\nWhat does the ${v} tell you?`, a: `${f} ${c.who} ${c.verb} ${v} ${c.unit} altogether`,
          diagram: table([[c.col + ' (x)', ...xs], ['Frequency (f)', ...fs], ['fx', ...fx]], [25, 9, 9, 9, 9], `Table. ${c.col}: ${xs.join(', ')}. Frequency: ${fs.join(', ')}. fx: ${fx.join(', ')}.`),
          x: [['fx-as-each', `${f} ${c.who} ${c.verb} ${v} ${c.unit} each`, `These ${c.who} ${c.verb} ${x} ${c.unit} each. ${v} is the total for all ${f} of them.`], ['fx-as-frequency', `${v} ${c.who} ${c.verb} ${x} ${c.unit} each`, `The number of ${c.who} is the frequency, which is ${f}.`]],
          why: `${f} ${c.who} ${c.verb} ${x} ${c.unit} each, and ${x} × ${f} = ${v}.` };
      },
      'midpoint': (r) => {
        const t = group(r, 4), i = r.int(0, 3), lo = t.s + i * t.w, hi = lo + t.w, a = lo + t.w / 2;
        return { q: `You are estimating the mean of some ${t.g.things}.\nWhat do you use as x for the class ${t.C[i]}?`, a: n(a),
          x: two(r, [['used-start-of-class', n(lo), 'This is the start of the class. Use the midpoint.'], ['used-end-of-class', n(hi), 'This is the end of the class. Use the midpoint.'], ['half-the-width', n(t.w / 2), `This is half the width of the class. Add it to ${lo} to get the midpoint.`]]),
          why: `Use the midpoint: (${lo} + ${hi}) ÷ 2 = ${n(a)}.` };
      },
      'estimate-the-mean-paper': (r) => {
        let v; for (let k = 0; k < 40 && !(v && v.N === 10); k++) v = grouped(r); if (!v || v.N !== 10) return null; const { t, fs, N, mid, S, m } = v, h = t.w / 2;
        return { q: `The table shows ${t.g.what(N)}.\nEstimate the mean.`, a: `${n(m)} ${t.g.unit}`, diagram: cont(t, fs),
          x: [r.pick([['used-start-of-class', `${n(m - h)} ${t.g.unit}`, 'This uses the start of each class as x. Use the midpoints.'], ['used-end-of-class', `${n(m + h)} ${t.g.unit}`, 'This uses the end of each class as x. Use the midpoints.']]), ['ignored-frequencies', `${n(mid[1])} ${t.g.unit}`, 'This is the mean of the three midpoints. It does not use the frequencies.']], // never start and end together: the answer would be halfway between them
          why: `Midpoints: ${mid.join(', ')}. Σfx = ${fs.map((f, i) => f * mid[i]).join(' + ')} = ${S}. Mean = ${S} ÷ ${N} = ${n(m)}.` };
      },
      'why-an-estimate': (r) => {
        const v = grouped(r); if (!v) return null; const { t, fs, N, m } = v;
        return { q: `The table shows ${t.g.what(N)}.\nUsing midpoints, the mean is ${n(m)} ${t.g.unit}. Why is this only an estimate?`, a: `the exact ${t.g.things} are not known`, diagram: cont(t, fs),
          x: [['thought-it-was-rounded', 'the answer has been rounded', `${n(m)} has not been rounded. The table does not show the exact values.`], ['thought-sample-too-small', `there are only ${N} ${t.g.things}`, 'The number of values does not matter here. The table does not show the exact values.']],
          why: 'Using midpoints means pretending every value is in the middle of its class.' };
      },
    },
    spot: {
      'divided-by-columns': (r) => {
        const t = meanOf(r, [10]); if (!t || t.S / 5 > t.xs[4]) return null; const { c, xs, fs, fx, N, S, m } = t; // the pupil's mean is still a possible value
        return { q: `${shows(c, N)}Work out the mean.`, diagram: disc(c, xs, fs), lines: [maybe(r, `fx: ${fx.join(', ')}`), `Σfx = ${S}`, [`There are 5 columns, so mean = ${S} ÷ 5`], `Mean = ${n(S / 5)}`], got: n(S / 5), a: n(m),
          why: `Divide by the total frequency, ${N}, not by the number of columns.`, fix: [`Σf = ${N}`, `Mean = ${S} ÷ ${N} = ${n(m)}`] };
      },
      'zero-times': (r) => {
        const t = meanOf(r); if (!t || t.xs[0] !== 0) return null; const { c, xs, fs, fx, N, S, m } = t, f = fs[0], bad = S + f;
        return { q: `${shows(c, N)}Work out the mean.`, diagram: disc(c, xs, fs), lines: [maybe(r, `Σf = ${N}`), [`0 × ${f} = ${f}`], `Σfx = ${[f, ...fx.slice(1)].join(' + ')} = ${bad}`, `Mean = ${bad} ÷ ${N} = ${n(bad / N)}`], got: n(bad / N), a: n(m),
          why: `0 × ${f} = 0. ${W(c, f)} with no ${c.unit} ${f === 1 ? 'adds' : 'add'} nothing to the total.`, fix: [`0 × ${f} = 0`, `Σfx = ${fx.join(' + ')} = ${S}`, `Mean = ${S} ÷ ${N} = ${n(m)}`] };
      },
      'ignored-frequencies': (r) => {
        const t = meanOf(r); if (!t || sum(t.xs) / t.N < t.xs[0]) return null; const { c, xs, fs, fx, N, S, m } = t, s = sum(xs);
        return { q: `${shows(c, N)}Work out the mean.`, diagram: disc(c, xs, fs), lines: [`${fs.join(' + ')} = ${N}, so there are ${N} ${c.who}`, [`Total number of ${c.unit} = ${xs.join(' + ')}`], maybe(r, `Total = ${s}`), `Mean = ${s} ÷ ${N} = ${n(s / N)}`], got: n(s / N), a: n(m),
          why: 'Each value was added only once. Multiply each value by its frequency first.', fix: [`Total = ${fx.join(' + ')} = ${S}`, `Mean = ${S} ÷ ${N} = ${n(m)}`] };
      },
      'wrong-way-round': (r) => {
        let t; for (let k = 0; k < 60 && !t; k++) { t = meanOf(r, [10, 12, 16, 20, 24]); if (t && (t.xs[0] !== 0 || !Number.isInteger((1000 * t.N) / t.S) || !Number.isInteger(t.m * 100))) t = null; }
        if (!t) return null; const { c, xs, fs, fx, N, S, m } = t, b = N / S;
        return { q: `${shows(c, N)}Work out the mean.`, diagram: disc(c, xs, fs), lines: [`Σf = ${N}`, `Σfx = ${fx.join(' + ')} = ${S}`, [`Mean = Σf ÷ Σfx`], `Mean = ${N} ÷ ${S} = ${n(b)}`], got: n(b), a: n(m),
          why: `The division is the wrong way round. Share the ${S} ${c.unit} between the ${N} ${c.who}.`, fix: ['Mean = Σfx ÷ Σf', `Mean = ${S} ÷ ${N} = ${n(m)}`] };
      },
      'not-the-midpoints': (r) => {
        const v = grouped(r); if (!v) return null; const { t, fs, N, mid, S, m } = v, e = r.chance(0.5) ? t.w / 2 : -t.w / 2, bad = mid.map((x) => x + e), B = S + N * e, U = t.g.unit;
        return { q: `The table shows ${t.g.what(N)}.\nEstimate the mean.`, diagram: cont(t, fs), lines: [maybe(r, `Σf = ${fs.join(' + ')} = ${N}`), [`Midpoints: ${bad.join(', ')}`], `Σfx = ${fs.map((f, i) => f * bad[i]).join(' + ')} = ${B}`, `Mean = ${B} ÷ ${N} = ${n(B / N)} ${U}`], got: `${n(B / N)} ${U}`, a: `${n(m)} ${U}`,
          why: `These are the ${e > 0 ? 'ends' : 'starts'} of the classes. The midpoint is halfway between the start and the end.`, fix: [`Midpoints: ${mid.join(', ')}`, `Σfx = ${fs.map((f, i) => f * mid[i]).join(' + ')} = ${S}`, `Mean = ${S} ÷ ${N} = ${n(m)} ${U}`] };
      },
    },
    calc: {
      quick: {
        'mean-to-1dp': (r) => {
          const small = r.chance(0.5), t = small ? bigTable(r, r.pick([6, 7]), 1, 6, { near: true }) : bigTable(r, 6, 4, 24); if (!t) return null; const { c, xs, fs, N, S, k } = t, a = d1(S, N);
          const x = [['ignored-frequencies', d1(sum(xs), k), `This is the mean of ${xs.join(', ')}. It does not use the frequencies.`]];
          if (second(S, N) > 2) x.push(['rounded-the-wrong-way', wrongWay(S, N), `The display shows ${cutS(S, N)} ${wayNote(S, N)}`]);
          if (small) x.push(['divided-by-number-of-columns', d1(S, k), `This is ${S} ÷ ${k}. Divide by the total frequency, not by the number of columns.`]);
          else if (xs[0] === 0) x.push(['left-out-the-zeros', d1(S, N - fs[0]), `This leaves out the ${W(c, fs[0])} with 0 ${c.unit}. They count in the total frequency.`]);
          if (x.length < 2) return null;
          return { q: `${shows(c, N)}Work out the mean, to 1 decimal place.`, calc: true, a, diagram: disc(c, xs, fs), x: two(r, x), why: `Mean = Σfx ÷ Σf = ${S} ÷ ${N} = ${cutS(S, N)} This is ${a} to 1 decimal place.` };
        },
        'big-total': (r) => {
          const t = bigTable(r, 5, 11, 39); if (!t) return null; const { c, xs, fs, fx, N, S } = t;
          const x = [['added-frequencies', String(N), `This adds the frequencies. It is the number of ${c.who}, not the number of ${c.unit}.`], ['multiplied-the-totals', String(sum(xs) * N), `This is ${sum(xs)} × ${N}. Multiply each value by its own frequency, then add.`]];
          if (xs[0] === 0) x.push(['zero-times', String(S + fs[0]), `0 × ${fs[0]} = 0, not ${fs[0]}.`]);
          return { q: `${shows(c, N)}What is the total number of ${c.unit}?`, calc: true, a: String(S), diagram: disc(c, xs, fs), x: two(r, x), why: `Add the fx values: ${fx.join(' + ')} = ${S}.` };
        },
        'keys-for-the-mean': (r) => {
          const t = bigTable(r, 4, 4, 24, { from: 1 }); if (!t) return null; const { c, xs, fs, fx, N } = t, p = fx.join(' + '), sx = sum(xs); if (sx === N) return null;
          return { q: `The table shows ${c.intro(N)}. An fx row has been added.\nWhich keys give the mean?`, a: `(${p}) ÷ ${N}`,
            diagram: table([[c.col + ' (x)', ...xs], ['Frequency (f)', ...fs], ['fx', ...fx]], [25, 10, 10, 10, 10], `Table. ${c.col}: ${xs.join(', ')}. Frequency: ${fs.join(', ')}. fx: ${fx.join(', ')}.`),
            x: [['no-brackets', `${p} ÷ ${N}`, `Without brackets the calculator divides only ${fx[3]} by ${N}.`], r.chance(0.5) ? ['divided-by-number-of-columns', `(${p}) ÷ 4`, `4 is the number of columns. Divide by the total frequency, ${N}.`] : ['divided-by-sum-of-values', `(${p}) ÷ ${sx}`, `${sx} is ${xs.join(' + ')}. Divide by the total frequency, ${N}.`]],
            why: `Add all the fx values first, so they need brackets. Then divide by Σf = ${N}.` };
        },
        'what-went-wrong': (r) => {
          const t = bigTable(r, 5, 3, 19); if (!t) return null; const { c, xs, fs, fx, N, S, k } = t, L = fx[4], nm = r.name(), sx = sum(xs);
          const M = r.shuffle([
            ['thought-divided-by-columns', `divided ${S} by ${k}, the number of columns`, d1(S, k), `${S} ÷ ${k}`],
            ['thought-no-brackets', `typed ${fx.join(' + ')} ÷ ${N}`, d1((S - L) * N + L, N), `Typing this without brackets`],
            ['thought-wrong-way-round', `divided ${N} by ${S}, the wrong way round`, d1(N, S), `${N} ÷ ${S}`],
            ['thought-ignored-frequencies', `divided ${sx} by ${k}, without using the frequencies`, d1(sx, k), `${sx} ÷ ${k}`]]).slice(0, 3);
          if (new Set([...M.map((m) => m[2]), d1(S, N)]).size < 4) return null; const [g, ...o] = M;
          return { q: `${shows(c, N)}${nm} works out the mean on a calculator and gets ${g[2]}, to 1 decimal place. This is wrong.\nWhat did ${nm} do?`, calc: true, a: g[1], diagram: disc(c, xs, fs), x: o.map((m) => [m[0], m[1], `${m[3]} gives ${m[2]}, not ${g[2]}.`]),
            why: `${g[3]} gives ${g[2]}. The mean is (${fx.join(' + ')}) ÷ ${N}, which is ${d1(S, N)} to 1 decimal place.` };
        },
        'estimate-the-mean': (r) => {
          const v = bigGrouped(r); if (!v) return null; const { t, fs, N, mid, S } = v, h = t.w / 2, U = t.g.unit;
          return { q: `The table shows ${t.g.what(N)}.\nEstimate the mean, to 1 decimal place.`, calc: true, a: `${d1(S, N)} ${U}`, diagram: cont(t, fs),
            x: [r.pick([['used-start-of-class', `${d1(S - N * h, N)} ${U}`, 'This uses the start of each class as x. Use the midpoints.'], ['used-end-of-class', `${d1(S + N * h, N)} ${U}`, 'This uses the end of each class as x. Use the midpoints.']]), ['ignored-frequencies', `${d1(sum(mid), 4)} ${U}`, 'This is the mean of the four midpoints. It does not use the frequencies.']], // never start and end together: the answer would be halfway between them
            why: `Midpoints: ${mid.join(', ')}. Σfx = ${fs.map((f, i) => f * mid[i]).join(' + ')} = ${S}. Mean = ${S} ÷ ${N} = ${cutS(S, N)} This is ${d1(S, N)} to 1 decimal place.` };
        },
        'why-an-estimate': true,
      },
      spot: {
        'divided-by-columns-1dp': (r) => {
          const t = bigTable(r, r.pick([6, 7]), 1, 6, { near: true }); if (!t || !awkward(t.S, t.k)) return null; const { c, xs, fs, fx, N, S, k } = t;
          return { q: `${shows(c, N)}Work out the mean, to 1 decimal place.`, calc: true, diagram: disc(c, xs, fs), lines: [maybe(r, `fx: ${fx.join(', ')}`), `Σfx = ${S}`, [`There are ${k} columns, so mean = ${S} ÷ ${k}`], `The display shows ${cut(S, k)}`, `Mean = ${d1(S, k)}`], got: d1(S, k), a: d1(S, N),
            why: `Divide by the total frequency, ${N}, not by the number of columns.`, fix: [`Σf = ${N}`, `${S} ÷ ${N} = ${cut(S, N)}`, `Mean = ${d1(S, N)}`] };
        },
        'no-brackets-mean': (r) => {
          const t = bigTable(r, 4, 4, 24, { from: 1 }); if (!t) return null; const { c, xs, fs, fx, N, S } = t, L = fx[3], B = (S - L) * N + L; if (!awkward(B, N)) return null; const p = fx.join(' + ');
          return { q: `${shows(c, N)}Work out the mean, to 1 decimal place.`, calc: true, diagram: disc(c, xs, fs), lines: [maybe(r, `fx: ${fx.join(', ')}`), `Σf = ${N}`, [`The keys for the mean are ${p} ÷ ${N}`], `The display shows ${cut(B, N)}`, `Mean = ${d1(B, N)}`], got: d1(B, N), a: d1(S, N),
            why: `Without brackets, only ${L} is divided by ${N}. The mean cannot be more than ${xs[3]}, the highest value.`, fix: [`The keys are (${p}) ÷ ${N}`, `The display shows ${cut(S, N)}`, `Mean = ${d1(S, N)}`] };
        },
        'left-out-the-zeros': (r) => {
          const t = bigTable(r, 5, 3, 19, { zero: true }); if (!t) return null; const { c, xs, fs, fx, N, S } = t, M = N - fs[0]; if (!awkward(S, M)) return null;
          return { q: `${shows(c, N)}Work out the mean, to 1 decimal place.`, calc: true, diagram: disc(c, xs, fs), lines: [maybe(r, `fx: ${fx.join(', ')}`), [`The ${fs[0]} ${c.who} with 0 ${c.unit} do not count, so Σf = ${M}`], `Σfx = ${fx.slice(1).join(' + ')} = ${S}`, `${S} ÷ ${M} = ${cut(S, M)}`, `Mean = ${d1(S, M)}`], got: d1(S, M), a: d1(S, N),
            why: `These ${c.who} add 0 to Σfx, but they still count in the total frequency.`, fix: [`Σf = ${fs.join(' + ')} = ${N}`, `${S} ÷ ${N} = ${cut(S, N)}`, `Mean = ${d1(S, N)}`] };
        },
        'rounded-the-mean-wrongly': (r) => {
          const t = bigTable(r, 5, 4, 24); if (!t) return null; const { c, xs, fs, N, S } = t, b = wrongWay(S, N); if (second(S, N) < 3) return null; // nobody rounds 2.01 up
          return { q: `${shows(c, N)}Work out the mean, to 1 decimal place.`, calc: true, diagram: disc(c, xs, fs), lines: [`Σfx = ${S}`, maybe(r, `Σf = ${N}`), `${S} ÷ ${N} = ${cut(S, N)}`, [`Mean = ${b} to 1 decimal place`]], got: b, a: d1(S, N),
            why: wayNote(S, N), fix: [`Mean = ${d1(S, N)} to 1 decimal place`] };
        },
        'not-the-midpoints-1dp': (r) => {
          const v = bigGrouped(r); if (!v) return null; const { t, fs, N, mid, S } = v, e = r.chance(0.5) ? t.w / 2 : -t.w / 2, bad = mid.map((x) => x + e), B = S + N * e, U = t.g.unit;
          return { q: `The table shows ${t.g.what(N)}.\nEstimate the mean, to 1 decimal place.`, calc: true, diagram: cont(t, fs), lines: [maybe(r, `Σf = ${N}`), [`Midpoints: ${bad.join(', ')}`], `Σfx = ${fs.map((f, i) => f * bad[i]).join(' + ')} = ${B}`, `${B} ÷ ${N} = ${cut(B, N)}`, `Mean = ${d1(B, N)} ${U}`], got: `${d1(B, N)} ${U}`, a: `${d1(S, N)} ${U}`,
            why: `These are the ${e > 0 ? 'ends' : 'starts'} of the classes. The midpoint is halfway between the start and the end.`, fix: [`Midpoints: ${mid.join(', ')}`, `Σfx = ${fs.map((f, i) => f * mid[i]).join(' + ')} = ${S}`, `${S} ÷ ${N} = ${cut(S, N)}`, `Mean = ${d1(S, N)} ${U}`] };
        },
      },
    },
  });

  /* ---------- 8.01.04 The median from a frequency table ---------- */
  const at = (xs, cf, p) => xs[cf.findIndex((t) => t >= p)]; // the p-th value
  const medTable = (r, k, hi, even) => {
    const c = r.pick(DISC), xs = vals(c, k), fs = xs.map(() => r.int(1, hi)), N = sum(fs), cf = running(fs); if ((N % 2 === 0) !== even || N < 9) return null;
    const lo = at(xs, cf, Math.floor((N + 1) / 2)), up = at(xs, cf, Math.ceil((N + 1) / 2)); return { c, xs, fs, N, cf, lo, up, med: (lo + up) / 2, pos: (N + 1) / 2 };
  };
  const midF = (fs) => fs.slice().sort((a, b) => a - b)[2];
  play('8.01.04', {
    quick: {
      'which-value-odd': (r) => {
        const N = 2 * r.int(5, 24) + 1, p = (N + 1) / 2;
        return { q: `${N} values are in order. Which value is the median?`, a: `the ${F.ord(p)} value`,
          x: r.pick([[['halved-n-only', `the ${F.ord(p - 1)} value`, `${N} ÷ 2 = ${n(N / 2)}, but you must add 1 before halving.`], ['added-one-after-halving', `the ${F.ord(p + 1)} value`, 'Add 1 first, then divide by 2.']], [['halved-n-only', `the ${F.ord(p - 1)} value`, `${N} ÷ 2 = ${n(N / 2)}, but you must add 1 before halving.`], ['forgot-to-halve', `the ${F.ord(N)} value`, 'This is the last value, not the middle one.']]]),
          why: `(${N} + 1) ÷ 2 = ${p}. There are ${p - 1} values before it and ${p - 1} after it.` };
      },
      'which-values-even': (r) => {
        const h = r.int(5, 20), N = 2 * h, B = (a) => `halfway between the ${F.ord(a)} and ${F.ord(a + 1)}`;
        return { q: `${N} values are in order. Where is the median?`, a: B(h),
          x: [['used-one-middle-value', `at the ${F.ord(h)} value`, `There are ${h - 1} values before the ${F.ord(h)} but ${h} after it, so it is not exactly in the middle.`], r.chance(0.5) ? ['one-place-too-low', B(h - 1), `There are ${h - 2} values before these two but ${h} after them.`] : ['one-place-too-high', B(h + 1), `There are ${h} values before these two but only ${h - 2} after them.`]],
          why: `(${N} + 1) ÷ 2 = ${n(h + 0.5)}, so the median is halfway between the ${F.ord(h)} and ${F.ord(h + 1)} values.` };
      },
      'odd-number-of-values': (r) => {
        const t = medTable(r, 5, 9, false); if (!t) return null; const { c, xs, fs, N, cf, med, pos } = t, f = midF(fs); if (med === xs[2] || f === xs[2] || f === med) return null;
        return { q: `${shows(c, N)}Find the median.`, a: u(c, med), diagram: disc(c, xs, fs),
          x: [['middle-of-the-table', u(c, xs[2]), `${xs[2]} is in the middle of the table, but the median is the middle of all ${N} values.`], ['median-of-frequencies', u(c, f), 'This is the middle one of the frequencies. The median must be a value.']],
          why: `The median is the ${F.ord(pos)} value. Running totals: ${cf.join(', ')}. The ${F.ord(pos)} value is ${med}.` };
      },
      'even-number-of-values': (r) => {
        /* six columns: the middle of the table is then a half, so a half is not always the right answer */
        const t = medTable(r, 6, 7, true); if (!t || (t.lo === t.up && r.chance(0.87))) return null; /* two different middle values in about half of the questions */ const { c, xs, fs, N, cf, lo, up, med } = t, m = xs[2] + 0.5, h = N / 2; if (m === med) return null;
        const s = fs.slice().sort((p, q) => p - q), f = (s[2] + s[3]) / 2;
        const table = ['middle-of-the-table', u(c, m), `${n(m)} is in the middle of the table, but the median is the middle of all ${N} values.`];
        const other = lo !== up ? r.pick([['used-lower-middle-value', u(c, lo), `The ${F.ord(h)} value is ${lo}, but the ${F.ord(h + 1)} value is ${up}. The median is halfway between them.`], ['used-upper-middle-value', u(c, up), `The ${F.ord(h + 1)} value is ${up}, but the ${F.ord(h)} value is ${lo}. The median is halfway between them.`]])
          : ['median-of-frequencies', u(c, f), 'This is the middle of the frequencies. The median must be a value.'];
        return { q: `${shows(c, N)}Find the median.`, a: u(c, med), diagram: disc(c, xs, fs), x: [table, other],
          why: `Running totals: ${cf.join(', ')}. The ${F.ord(h)} value is ${lo} and the ${F.ord(h + 1)} is ${up}, so the median is ${n(med)}.` };
      },
      'running-total': (r) => {
        const t = medTable(r, 5, 9, r.chance(0.5)); if (!t) return null; const { c, xs, fs, N, cf } = t, i = r.int(2, 3);
        return { q: `${shows(c, N)}What is the cumulative frequency for ${u(c, xs[i])}?`, a: String(cf[i]), diagram: disc(c, xs, fs),
          x: [['gave-the-frequency', String(fs[i]), `This is only the frequency for ${xs[i]}. Add all the frequencies up to ${xs[i]}.`], r.chance(0.5) ? ['stopped-too-early', String(cf[i - 1]), `This stops at ${xs[i - 1]}. Add the frequency for ${xs[i]} too.`] : ['added-too-many', String(cf[i + 1]), `This goes on to ${xs[i + 1]}. Stop at ${xs[i]}.`]],
          why: `Cumulative frequency is a running total: ${fs.slice(0, i + 1).join(' + ')} = ${cf[i]}.` };
      },
      'median-class': (r) => {
        const t = group(r, 5), fs = freqs(r, 5, 1, 12); if (!fs) return null; const N = sum(fs), cf = running(fs), p = (N + 1) / 2, i = cf.findIndex((x) => x >= p), m = fs.indexOf(Math.max(...fs)); if (N % 2 === 0 || i === 2 || m === 2 || i === m) return null;
        return { q: `The table shows ${t.g.what(N)}.\nWhich class contains the median?`, a: t.C[i], diagram: cont(t, fs),
          x: [['chose-modal-class', t.C[m], 'This class has the highest frequency. It is the modal class.'], ['middle-of-the-table', t.C[2], `This class is in the middle of the table, but the median is the middle of all ${N} values.`]],
          why: `The median is the ${F.ord(p)} value. Running totals: ${cf.join(', ')}. The ${F.ord(p)} value is in ${t.C[i]}.` };
      },
    },
    spot: {
      'middle-of-the-table': (r) => {
        const t = medTable(r, 5, 9, false); if (!t) return null; const { c, xs, fs, N, cf, med, pos } = t; if (med === xs[2]) return null;
        return { q: `${shows(c, N)}Find the median.`, diagram: disc(c, xs, fs), lines: [maybe(r, `The values are already in order`), [`The median is the middle one of ${xs.join(', ')}`], `Median = ${u(c, xs[2])}`], got: u(c, xs[2]), a: u(c, med),
          why: `The table stands for ${N} values, not 5. Find the middle of all ${N} values.`, fix: [`(${N} + 1) ÷ 2 = ${pos}, so find the ${F.ord(pos)} value`, `Running totals: ${cf.join(', ')}`, `Median = ${u(c, med)}`] };
      },
      'median-of-the-frequencies': (r) => {
        const t = medTable(r, 5, 9, false); if (!t) return null; const { c, xs, fs, N, cf, med, pos } = t, s = fs.slice().sort((a, b) => a - b); if (s[2] === med) return null;
        return { q: `${shows(c, N)}Find the median.`, diagram: disc(c, xs, fs), lines: [['The median is the middle frequency'], `Frequencies in order: ${s.join(', ')}`, maybe(r, `The middle one is ${s[2]}`), `Median = ${u(c, s[2])}`], got: u(c, s[2]), a: u(c, med),
          why: 'The median is the middle value, not the middle frequency.', fix: [`(${N} + 1) ÷ 2 = ${pos}, so find the ${F.ord(pos)} value`, `Running totals: ${cf.join(', ')}`, `Median = ${u(c, med)}`] };
      },
      'forgot-to-add-one': (r) => {
        const t = medTable(r, 5, 9, false); if (!t) return null; const { c, xs, fs, N, cf, med, pos } = t, b = at(xs, cf, pos - 1); if (b === med) return null;
        return { q: `${shows(c, N)}Find the median.`, diagram: disc(c, xs, fs), lines: [`${fs.join(' + ')} = ${N}, so n = ${N}`, maybe(r, `Running totals: ${cf.join(', ')}`), [`${N} ÷ 2 = ${n(N / 2)}, so the median is the ${F.ord(pos - 1)} value`], `The ${F.ord(pos - 1)} value is ${b}, so median = ${u(c, b)}`], got: u(c, b), a: u(c, med),
          why: `Add 1 before dividing by 2: (${N} + 1) ÷ 2 = ${pos}.`, fix: [`(${N} + 1) ÷ 2 = ${pos}, so the median is the ${F.ord(pos)} value`, `The ${F.ord(pos)} value is ${med}, so median = ${u(c, med)}`] };
      },
      'took-the-lower-one': (r) => {
        const t = medTable(r, 5, 8, true); if (!t || t.lo === t.up) return null; const { c, xs, fs, N, lo, up, med } = t, h = N / 2, hi = r.chance(0.4), g = hi ? up : lo;
        return { q: `${shows(c, N)}Find the median.`, diagram: disc(c, xs, fs), lines: [`The middle values are the ${F.ord(h)} and ${F.ord(h + 1)}`, `The ${F.ord(h)} is ${lo} and the ${F.ord(h + 1)} is ${up}`, [`The median is the ${hi ? 'bigger' : 'smaller'} one, ${u(c, g)}`]], got: u(c, g), a: u(c, med),
          why: 'When there are two middle values, the median is halfway between them.', fix: [`(${lo} + ${up}) ÷ 2 = ${n(med)}`, `Median = ${u(c, med)}`] };
      },
      'read-the-wrong-column': (r) => {
        const t = medTable(r, 5, 9, false); if (!t) return null; const { c, xs, fs, N, cf, med, pos } = t, i = xs.indexOf(med); if (i < 1) return null; const b = xs[i - 1];
        return { q: `${shows(c, N)}Find the median.`, diagram: disc(c, xs, fs), lines: [`The median is the (${N} + 1) ÷ 2 = ${F.ord(pos)} value`, `Running totals: ${cf.join(', ')}`, [`The ${F.ord(pos)} value is ${b}`], `Median = ${u(c, b)}`], got: u(c, b), a: u(c, med),
          why: `The running total for ${b} is ${cf[i - 1]}, so only the first ${cf[i - 1]} values are ${b === xs[0] ? b : b + ' or less'}. The ${F.ord(pos)} value is in the next column.`.replace(/only the first 1 values are/, 'only the 1st value is'), fix: [`The ${F.ord(pos)} value is ${med}`, `Median = ${u(c, med)}`] };
      },
    },
  });
})();
