/* Quick test and Spot the mistake · Year 5 · Unit 5.14 Averages */
(function () {
  const { play, maybe, fmt: F } = RS;
  const n = F.n;
  const sum = (a) => a.reduce((s, v) => s + v, 0);
  const sorted = (a) => a.slice().sort((p, q) => p - q);
  const list = (a) => a.map((v) => n(v)).join(', ');
  const pounds = (a) => a.map((v) => '£' + v).join(', ');
  const median = (a) => { const s = sorted(a), k = s.length; return k % 2 ? s[(k - 1) / 2] : (s[k / 2 - 1] + s[k / 2]) / 2; };
  const times = (k) => (k === 1 ? 'once' : k === 2 ? 'twice' : k + ' times');
  const commas = (v) => String(v).replace(/\B(?=(\d{3})+$)/g, ',');
  const other = (r, A) => { for (;;) { const B = r.name(); if (B !== A) return B; } };
  const differ = (...v) => new Set(v).size === v.length;
  /** k different whole numbers from lo to hi, leaving out `not` */
  const some = (r, k, lo, hi, not = []) => r.shuffle([...Array(hi - lo + 1).keys()].map((i) => lo + i).filter((v) => !not.includes(v))).slice(0, k);
  /** k whole numbers from lo to hi with the given mean */
  function withMean(r, k, mean, lo, hi) {
    for (;;) {
      const v = [...Array(k - 1)].map(() => r.int(lo, hi)), last = k * mean - sum(v);
      if (last >= lo && last <= hi) return r.shuffle(v.concat(last));
    }
  }
  /** two-row table: the first cell of each row is its heading */
  const table = (rows, alt) => {
    const w0 = 24, k = rows[0].length - 1, cw = Math.min(14, 64 / k), h = 9, W = w0 + k * cw;
    return { w: W + 2, h: 2 * h + 2, alt, draw: (d) => {
      for (let i = 0; i <= 2; i++) d.line(1, 1 + i * h, 1 + W, 1 + i * h, { w: 0.3 });
      for (let j = 0; j <= k + 1; j++) { const x = 1 + (j ? w0 + (j - 1) * cw : 0); d.line(x, 1, x, 1 + 2 * h, { w: 0.3 }); }
      rows.forEach((row, i) => row.forEach((t, j) => d.text(String(t), j ? 1 + w0 + (j - 0.5) * cw : 1 + w0 / 2, 1 + (i + 0.5) * h, { size: 8, bold: !j })));
    } };
  };

  /* ---------- 5.14.01 Finding the mode ---------- */
  const VOTES = [
    { what: 'favourite colours', v: ['red', 'blue', 'green', 'yellow', 'purple'] },
    { what: 'favourite fruits', v: ['apple', 'banana', 'mango', 'orange', 'pear'] },
    { what: 'pets', v: ['cat', 'dog', 'rabbit', 'hamster', 'fish'] },
    { what: 'favourite sports', v: ['tennis', 'football', 'rugby', 'swimming', 'netball'] },
  ];
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  play('5.14.01', {
    quick: {
      'value-not-frequency': (r) => {
        const f = r.pick([3, 4]), m = r.int(0, 8), [o, ...rest] = some(r, 4, 0, 9, [m]), v = r.shuffle([...Array(f).fill(m), o, o, ...rest]), big = Math.max(...v);
        if (!differ(m, f, big)) return null;
        return { q: `A team scored these goals in ${v.length} matches:\n${list(v)}\nWhat is the mode?`, a: String(m),
          x: [['gave-the-frequency', String(f), `This is how many times ${m} appears. The mode is the value itself.`], ['biggest-value', String(big), `This is the biggest number. The mode is the number that appears most often.`]],
          why: `${m} appears ${times(f)}, more often than any other number.` };
      },
      'two-modes': (r) => {
        const [a, b, ...o] = some(r, 5, 1, 15), t = r.pick([2, 3]), v = r.shuffle([...Array(t).fill(a), ...Array(t).fill(b), ...o]), lo = Math.min(a, b), hi = Math.max(a, b);
        const first = v.indexOf(a) < v.indexOf(b) ? a : b;
        return { q: `What is the mode, or modes, of this list?\n${list(v)}`, a: `${lo} and ${hi}`,
          x: [['stopped-at-one-mode', `${first} only`, `${first} appears ${times(t)}, but another number appears ${times(t)} too.`], ['two-modes-means-none', 'There is no mode', 'Two numbers appear most often. A list can have two modes.']],
          why: `${lo} and ${hi} both appear ${times(t)}, so there are two modes.` };
      },
      'how-many-modes': (r) => {
        const k = r.int(0, 2), [a, b, c, e, g, h] = some(r, 6, 1, 20);
        const v = r.shuffle(k === 0 ? [a, b, c, e, g, h] : k === 1 ? [a, a, a, b, b, c, e] : [a, a, b, b, c, e, g]);
        const T = ['No mode', 'One mode', 'Two modes'];
        const why = k === 0 ? 'Every number appears once, so no number is the most common.' : k === 1 ? `${a} appears 3 times and ${b} only twice, so ${a} is the only mode.` : `${Math.min(a, b)} and ${Math.max(a, b)} both appear twice, so both are modes.`;
        const fb = [
          ['said-no-mode', T[0], k === 1 ? `One number is the most common here. Count how many times each number appears.` : 'Some numbers appear more often than the others, so there is a mode.'],
          ['said-one-mode', T[1], k === 0 ? 'No number is more common than the rest here. A list can have no mode.' : 'Count again. Two numbers share the highest count here.'],
          ['said-two-modes', T[2], k === 0 ? 'No number is repeated here, so there is no most common number.' : `Two numbers are repeated, but they do not appear the same number of times. Look for the highest count.`]];
        return { q: `How many modes does this list have?\n${list(v)}`, a: T[k], x: fb.filter((_, i) => i !== k), why };
      },
      'frequency-table': (r) => {
        const st = r.int(1, 4), k = r.int(4, 5), f = some(r, k, 2, 14), top = f.indexOf(Math.max(...f)), size = (i) => st + i;
        if (top === k - 1 || f[top] <= size(k - 1) || f[top] - sorted(f)[k - 2] < 2) return null;
        return { q: 'The table shows the shoe sizes of some pupils.\nWhat is the modal shoe size (the mode)?', a: `Size ${size(top)}`, diagram: table([['Shoe size', ...f.map((_, i) => size(i))], ['Pupils', ...f]], `Table. ${f.map((x, i) => `Size ${size(i)}: ${x} pupils`).join('. ')}.`),
          x: [['gave-the-frequency', `Size ${f[top]}`, `${f[top]} is how many pupils have the most common size. It is not the size.`], ['biggest-value', `Size ${size(k - 1)}`, 'This is the biggest size. The mode is the size that most pupils have.']],
          why: `The highest frequency is ${f[top]}, and it is for size ${size(top)}.` };
      },
      'mode-of-words': (r) => {
        const C = r.pick(VOTES), [a, b, c, e] = r.shuffle(C.v), t = r.pick([3, 4]), v = r.shuffle([...Array(t).fill(a), b, b, c, ...(r.chance(0.5) ? [e] : [])]);
        return { q: `Some pupils list their ${C.what}:\n${v.join(', ')}\nWhat is the mode?`, a: cap(a),
          x: [['gave-the-frequency', String(t), `This is how many times “${a}” appears. The mode is the answer that appears most often.`], ['words-have-no-mode', 'There is no mode', 'The mode works for words too. Look for the word that appears most often.']],
          why: `“${cap(a)}” appears ${t} times, more often than any other word.` };
      },
      'make-two-modes': (r) => {
        const [A, B, ...o] = some(r, 5, 1, 20), v = r.shuffle([A, A, A, B, B, ...o]), c = r.pick(o);
        return { q: `Here is a list:\n${list(v)}\nWhich number can you add so that the list has **two** modes?`, a: String(B),
          x: [['added-to-the-mode', String(A), `${A} is already the mode. Adding another ${A} still leaves only one mode.`], ['added-to-a-single', String(c), `Then ${c} would appear only twice. The mode, ${A}, appears 3 times.`]],
          why: `${A} appears 3 times and ${B} appears twice. With one more ${B}, both appear 3 times.` };
      },
    },
    spot: {
      'gave-the-frequency': (r) => {
        const t = r.pick([3, 4]), m = r.int(0, 9), [b, ...o] = some(r, 4, 0, 9, [m]), v = r.shuffle([...Array(t).fill(m), b, b, ...o]); if (t === m) return null;
        return { q: `Find the mode of ${list(v)}.`, lines: [`${m} appears ${t} times`, maybe(r, `${b} appears twice`), 'The other numbers appear once', [`So the mode is ${t}`]], got: String(t), a: String(m),
          why: `${t} is how many times ${m} appears. The mode is the value, not the count.`, fix: [`${m} appears most often`, `Mode = ${m}`] };
      },
      'biggest-is-mode': (r) => {
        const [m, ...o] = some(r, 5, 2, 20), v = r.shuffle([m, m, m, ...o]), big = Math.max(...v); if (big === m) return null;
        return { q: `Find the mode of ${list(v)}.`, lines: [maybe(r, `There are ${v.length} numbers`), ['The mode is the biggest number'], maybe(r, `${big} is bigger than all the others`), `Mode = ${big}`], got: String(big), a: String(m),
          why: 'The mode is the number that appears most often. It does not have to be the biggest.', fix: [`${m} appears 3 times, more than any other number`, `Mode = ${m}`] };
      },
      'missed-one-in-the-tally': (r) => {
        const [m, b, c, e] = some(r, 4, 0, 6), v = r.shuffle([m, m, m, m, b, b, b, c, e]), two = r.shuffle([[`${m} appears twice`], `${b} appears 3 times`]);
        return { q: `Goals scored in 9 matches:\n${list(v)}\nFind the mode.`, lines: [...two, maybe(r, `${Math.min(c, e)} and ${Math.max(c, e)} appear once each`), `Mode = ${b}`], got: String(b), a: String(m),
          why: `${m} appears 4 times. Cross off each number as you count it, so you do not miss any.`, fix: [`${m} appears 4 times and ${b} appears 3 times`, `Mode = ${m}`] };
      },
      'only-one-mode': (r) => {
        const [a, b, ...o] = some(r, 5, 1, 20), t = r.pick([2, 3]), v = r.shuffle([...Array(t).fill(a), ...Array(t).fill(b), ...o]), lo = Math.min(a, b), hi = Math.max(a, b);
        return { q: `Find the mode, or modes, of ${list(v)}.`, lines: [maybe(r, 'Look for the numbers that appear most often'), `${a} appears ${times(t)}`, [`No other number appears ${times(t)}`], `The only mode is ${a}`], got: String(a), a: `${lo} and ${hi}`,
          why: `${b} appears ${times(t)} too, so there are two modes.`, fix: [`${lo} and ${hi} both appear ${times(t)}`, `The modes are ${lo} and ${hi}`] };
      },
      'words-have-no-mode': (r) => {
        const C = r.pick(VOTES), [a, b, c] = r.shuffle(C.v), v = r.shuffle([a, a, a, b, b, c]);
        return { q: `Some pupils list their ${C.what}:\n${v.join(', ')}\nFind the mode.`, lines: ['The answers are words, not numbers', ['Only numbers can have a mode'], 'So there is no mode'], got: 'no mode', a: cap(a),
          why: 'The mode is the only average that does work for words.', fix: [`“${cap(a)}” appears 3 times, more than any other word`, `Mode: ${cap(a)}`] };
      },
    },
  });

  /* ---------- 5.14.02 Finding the median ---------- */
  play('5.14.02', {
    quick: {
      'odd-list': (r) => {
        const k = r.pick([5, 7]), v = [...Array(k)].map(() => r.int(2, 30)), p = (k + 1) / 2, m = median(v), u = v[p - 1]; if (!differ(m, u, p)) return null;
        return { q: `What is the median of this list?\n${list(v)}`, a: String(m),
          x: [['did-not-order', String(u), 'This is the middle of the list as it is written. Put the numbers in order first.'], ['gave-the-position', String(p), `The median is the ${F.ord(p)} number when they are in order. ${p} is its place, not its value.`]],
          why: `In order: ${list(sorted(v))}. The middle number is the ${F.ord(p)} one, ${m}.` };
      },
      'even-list': (r) => {
        const k = r.pick([6, 8]), v = [...Array(k)].map(() => r.int(2, 30)), s = sorted(v), a = s[k / 2 - 1], b = s[k / 2], m = (a + b) / 2, u = (v[k / 2 - 1] + v[k / 2]) / 2, one = r.pick([a, b]);
        if (b - a < 2 || !differ(m, u, one)) return null;
        return { q: `What is the median of this list?\n${list(v)}`, a: n(m),
          x: [['used-one-middle-number', n(one), `${a} and ${b} are both in the middle. The median is halfway between them.`], ['did-not-order', n(u), 'This uses the middle of the list as it is written. Put the numbers in order first.']],
          why: `In order: ${list(s)}. Halfway between ${a} and ${b} is (${a} + ${b}) ÷ 2 = ${n(m)}.` };
      },
      'which-position': (r) => {
        const k = r.int(9, 30), h = Math.floor(k / 2), lo = F.ord(h), hi = F.ord(h + 1), odd = k % 2;
        const only = odd ? 'The' : 'Only the', L = `${only} ${lo} number`, H = `${only} ${hi} number`, M = `Between the ${lo} and ${hi}`;
        return { q: `A list has ${k} numbers, in order.\nWhich number is the median?`, a: odd ? H : M,
          x: odd ? [['halved-the-count', L, `Half of ${k} is ${n(k / 2)}, but the position is (${k} + 1) ÷ 2.`], ['treated-odd-as-even', M, `${k} is an odd number, so there is one number exactly in the middle.`]]
            : [['halved-the-count', L, `There are ${h} numbers after the ${lo} but only ${h - 1} before it, so it is not in the middle.`], ['used-the-second-middle', H, `There are ${h} numbers before the ${hi} but only ${h - 1} after it, so it is not in the middle.`]],
          why: `(${k} + 1) ÷ 2 = ${n((k + 1) / 2)}, so it is ${odd ? `the ${hi} number` : `halfway between the ${lo} and ${hi} numbers`}.` };
      },
      'repeats-count': (r) => {
        const [a, b, c, e] = sorted(some(r, 4, 2, 20)), up = r.chance(0.5), v = up ? [a, b, c, e, e, e, r.int(e + 1, e + 6)] : [Math.max(1, a - r.int(1, 5)), a, a, a, b, c, e];
        const set = [...new Set(v)], m = v[3], w = median(set), mean = sum(v) / 7, mid = (v[0] + v[6]) / 2; if (set.length !== 5 || !differ(m, w, mid) || mid % 1) return null;
        return { q: `These numbers are in order. What is the median?\n${list(v)}`, a: String(m),
          x: [['left-out-repeats', String(w), 'This counts each different number only once. Every number in the list counts, even when it is repeated.'], ['halfway-between-the-ends', String(mid), `This is halfway between ${v[0]} and ${v[6]}. The median is the middle number in the list.`]],
          why: `There are 7 numbers, so the middle one is the 4th: ${m}.` };
      },
      'missing-number': (r) => {
        const x3 = r.int(8, 20), u = x3 + r.int(1, 7), x4 = u + r.int(1, 5), x2 = x3 - r.int(1, 4), x1 = x2 - r.int(1, 3), x5 = x4 + r.int(1, 6), m = (x3 + u) / 2, w = 2 * m - x4; if (m % 1 || w < 1 || !differ(u, m, w)) return null;
        return { q: `Six numbers have a median of ${m}.\nFive of them are ${list([x1, x2, x3, x4, x5])}.\nWhat is the sixth number?`, a: String(u),
          x: [['gave-the-median', String(m), `With ${m}, the middle two would be ${x3} and ${m}. Halfway between them is ${n((x3 + m) / 2)}, not ${m}.`], ['used-the-wrong-neighbour', String(w), `This is as far below ${m} as ${x4} is above it. But then ${x3} and ${x4} would be the middle two.`]],
          why: `The middle two are ${x3} and the missing number. They add up to 2 × ${m} = ${2 * m}, and ${2 * m} − ${x3} = ${u}.` };
      },
    },
    spot: {
      'did-not-order': (r) => {
        const k = r.pick([5, 7]), p = (k + 1) / 2, v = [...Array(k)].map(() => r.int(2, 40)), m = median(v), u = v[p - 1]; if (Math.abs(m - u) < 2) return null;
        return { q: `Find the median of ${list(v)}.`, lines: [maybe(r, `There are ${k} numbers`), ['The numbers do not need to be in order'], `The ${F.ord(p)} number is in the middle`, `Median = ${u}`], got: String(u), a: String(m),
          why: 'The numbers must be in order, smallest to largest, before you find the middle.', fix: [`In order: ${list(sorted(v))}`, `Median = ${m}`] };
      },
      'picked-the-smaller-one': (r) => {
        const k = r.pick([6, 8]), v = [...Array(k)].map(() => r.int(2, 30)), s = sorted(v), a = s[k / 2 - 1], b = s[k / 2], big = r.chance(0.5); if (b - a < 2) return null;
        const w = big ? b : a;
        return { q: `Find the median of ${list(v)}.`, lines: [`In order: ${list(s)}`, `The middle two are ${a} and ${b}`, [`The median is the ${big ? 'bigger' : 'smaller'} one, ${w}`]], got: String(w), a: n((a + b) / 2),
          why: 'When two numbers are in the middle, the median is halfway between them.', fix: [`(${a} + ${b}) ÷ 2 = ${n((a + b) / 2)}`] };
      },
      'missed-a-value': (r) => {
        const v = [...Array(7)].map(() => r.int(2, 30)), s = sorted(v), i = r.int(0, 6), left = s.filter((_, j) => j !== i), a = left[2], b = left[3], m = s[3], w = (a + b) / 2;
        if (w === m || w % 1 || a === b || v.filter((x) => x === s[i]).length > 1) return null;
        return { q: `Find the median of ${list(v)}.`, lines: [[`In order: ${list(left)}`], `The middle two are ${a} and ${b}`, `Median = (${a} + ${b}) ÷ 2 = ${w}`], got: String(w), a: String(m),
          why: `There are 7 numbers, but ${s[i]} was left out. Count them again after you put them in order.`, fix: [`In order: ${list(s)}`, `The 4th number is the middle: ${m}`] };
      },
      'gap-not-halfway': (r) => {
        const k = r.pick([4, 6]), v = [...Array(k)].map(() => r.int(5, 40)), s = sorted(v), a = s[k / 2 - 1], b = s[k / 2], g = b - a, m = (a + b) / 2; if (g < 4 || g % 2 || g === m) return null;
        return { q: `Find the median of ${list(v)}.`, lines: [maybe(r, `In order: ${list(s)}`), `The middle two are ${a} and ${b}`, [`Halfway between ${a} and ${b} is ${g}`], `Median = ${g}`], got: String(g), a: String(m),
          why: `${g} is the difference between ${a} and ${b}. To find halfway, add them and divide by 2.`, fix: [`(${a} + ${b}) ÷ 2 = ${m}`, `Median = ${m}`] };
      },
      'gave-the-position': (r) => {
        const k = r.pick([7, 9, 11]), p = (k + 1) / 2, v = [...Array(k)].map(() => r.int(1, 25)), m = median(v); if (m === p) return null;
        return { q: `Find the median of ${list(v)}.`, lines: [maybe(r, `In order: ${list(sorted(v))}`), `(${k} + 1) ÷ 2 = ${p}`, [`So the median is ${p}`]], got: String(p), a: String(m),
          why: `${p} is the place of the median. You need the ${F.ord(p)} number in the ordered list.`, fix: [`In order: ${list(sorted(v))}`, `The ${F.ord(p)} number is ${m}`] };
      },
    },
  });

  /* ---------- 5.14.03 Calculating the mean ---------- */
  const len = (mm, cm) => (cm ? `${mm / 10} cm` : `${mm} mm`);
  play('5.14.03', {
    quick: {
      'mean-of-a-list': (r) => {
        const k = r.pick([4, 5]), m = r.int(4, 14), v = withMean(r, k, m, 1, 25), md = median(v), mid = (Math.min(...v) + Math.max(...v)) / 2; if (!differ(m, md, mid) || md % 1 || mid % 1) return null;
        return { q: `What is the mean of this list?\n${list(v)}`, a: String(m),
          x: [['gave-the-median', String(md), 'This is the median, the middle of the numbers in order. For the mean, use the total.'], ['halfway-between-the-ends', String(mid), `This is halfway between the smallest and the largest number. The mean uses all ${k} numbers.`]],
          why: `Total: ${v.join(' + ')} = ${sum(v)}. Then ${sum(v)} ÷ ${k} = ${m}.` };
      },
      'zero-counts': (r) => {
        const [k, T] = r.pick([[4, 12], [4, 24], [5, 20], [5, 40], [6, 30], [3, 12], [3, 18]]), v = r.shuffle([0, ...withMean(r, k - 1, T / (k - 1), 1, 15)]);
        return { q: `A player scored these points in ${k} games:\n${list(v)}\nWhat is the mean?`, a: String(T / k),
          x: [['left-out-zero', String(T / (k - 1)), `This divides by ${k - 1}. The game with 0 points counts too.`], ['did-not-divide', String(T), 'This is the total. You still need to divide it by how many games there were.']],
          why: `The total is ${T} and there were ${k} games. ${T} ÷ ${k} = ${T / k}.` };
      },
      'mean-is-a-decimal': (r) => {
        const k = r.pick([4, 5]), v = [...Array(k)].map(() => r.int(2, 15)), T = sum(v), rem = T % k, q = Math.floor(T / k); if (!rem) return null;
        return { q: `What is the mean of this list?\n${list(v)}`, a: n(T / k),
          x: [['remainder-as-decimal', `${q}.${rem}`, `${T} ÷ ${k} is ${q} remainder ${rem}. The remainder must be divided by ${k} too, so it is not .${rem}.`], ['dropped-the-remainder', String(q), `${T} ÷ ${k} does not work out exactly. The mean does not have to be a whole number.`]],
          why: `Total: ${T}. Then ${T} ÷ ${k} = ${n(T / k)}.` };
      },
      'different-units': (r) => {
        const k = r.pick([3, 4]), m = r.int(14, 28) * 5, v = withMean(r, k, m / 5, 11, 32).map((x) => x * 5), cm = v.map((x) => x % 10 === 0 && r.chance(0.7)); if (!cm.some(Boolean) || cm.every(Boolean)) return null;
        const w = sum(v.map((x, i) => (cm[i] ? x / 10 : x))) / k; if (w % 1 || w === m) return null;
        const what = r.pick(['worms', 'leaves', 'pencils']);
        return { q: `${k === 3 ? 'Three' : 'Four'} ${what} measure ${v.map((x, i) => len(x, cm[i])).join(', ')}.\nWhat is the mean length?`, a: `${m} mm`,
          x: [['mixed-the-units', `${w} mm`, 'This adds millimetres and centimetres together. Change them all to millimetres first.'], ['wrong-unit-at-the-end', `${m} cm`, `The number is right for millimetres, not centimetres. ${m} mm is ${n(m / 10)} cm.`]],
          why: `In mm: ${v.join(', ')}. The total is ${sum(v)} mm, and ${sum(v)} ÷ ${k} = ${m}.` };
      },
      'which-calculation': (r) => {
        const k = r.pick([4, 5]), v = some(r, k, 2, 15), b = Math.max(...v), t = `(${v.join(' + ')})`; if (b === k) return null;
        return { q: `Which calculation gives the mean of ${list(v)}?`, a: `${t} ÷ ${k}`, form: true,
          x: [['divided-by-the-biggest', `${t} ÷ ${b}`, `${b} is the biggest number. Divide by how many numbers there are.`], ['always-divides-by-two', `${t} ÷ 2`, `You divide by 2 only when there are 2 numbers. Here there are ${k}.`]],
          why: `Add all the numbers, then divide by how many there are. There are ${k} numbers.` };
      },
      'compare-two-means': (r) => {
        const A = r.name(), B = other(r, A); const g = r.int(5, 8), h = r.int(2, 4), a = r.int(4, 12), b = a + r.int(1, 5), TA = a * g, TB = b * h; if (TA <= TB || TA - TB === b - a) return null;
        return { q: `${A} scored ${TA} points in ${g} games. ${B} scored ${TB} points in ${h} games.\nWho has the higher mean score, and by how much?`, a: `${B}, by ${b - a}`,
          x: [['compared-totals', `${A}, by ${TA - TB}`, `This compares the totals. ${A} played more games, so you need the means.`], ['mixed-up-the-names', `${A}, by ${b - a}`, `The difference is right. But ${A}’s mean is ${TA} ÷ ${g}, which is lower than ${TB} ÷ ${h}.`]],
          why: `${A}: ${TA} ÷ ${g} = ${a}. ${B}: ${TB} ÷ ${h} = ${b}. ${b} − ${a} = ${b - a}.` };
      },
    },
    spot: {
      'left-out-zero': (r) => {
        const [k, T] = r.pick([[4, 12], [4, 24], [5, 20], [5, 40], [6, 30], [3, 12], [3, 18]]), v = r.shuffle([0, ...withMean(r, k - 1, T / (k - 1), 1, 15)]);
        return { q: `Points scored in ${k} games: ${list(v)}.\nFind the mean.`, lines: [`Total: ${T}`, ['The 0 does not count as a value'], maybe(r, `So divide by ${k - 1}`), `${T} ÷ ${k - 1} = ${T / (k - 1)}`], got: String(T / (k - 1)), a: String(T / k),
          why: `0 does count. There were ${k} games, so divide by ${k}.`, fix: [`${T} ÷ ${k} = ${T / k}`] };
      },
      'divided-by-the-biggest': (r) => {
        const k = r.pick([4, 5]), m = r.int(3, 12), v = withMean(r, k, m, 1, 20), b = Math.max(...v), T = k * m; if (T % b || b === k || T / b === m) return null;
        return { q: `Find the mean of ${list(v)}.`, lines: [maybe(r, `The biggest number is ${b}`), [`Mean = total ÷ biggest number`], `Total: ${v.join(' + ')} = ${T}`, `${T} ÷ ${b} = ${T / b}`], got: String(T / b), a: String(m),
          why: 'Divide the total by how many numbers there are, not by the biggest number.', fix: [`There are ${k} numbers`, `${T} ÷ ${k} = ${m}`] };
      },
      'changed-units-wrongly': (r) => {
        const k = r.pick([3, 4]), m = r.int(14, 26) * 5, v = withMean(r, k, m / 5, 11, 30).map((x) => x * 5), i = v.findIndex((x) => x % 10 === 0); if (i < 0) return null;
        const c = v[i] / 10, bad = c * 100, T = sum(v), W = T - v[i] + bad; if (W % k) return null;
        const u = v.map((x, j) => (j === i ? bad : x));
        return { q: `Find the mean length of ${v.map((x, j) => len(x, j === i)).join(', ')} in millimetres.`, lines: [maybe(r, 'Change them all to millimetres'), [`${c} cm = ${bad} mm`], `${u.join(' + ')} = ${W}`, `${W} ÷ ${k} = ${W / k}, so ${W / k} mm`], got: `${W / k} mm`, a: `${m} mm`,
          why: `There are 10 mm in 1 cm, not 100. So multiply ${c} by 10.`, fix: [`${c} cm = ${v[i]} mm`, `${v.join(' + ')} = ${T}`, `${T} ÷ ${k} = ${m}, so ${m} mm`] };
      },
      'remainder-as-decimal': (r) => {
        const k = r.pick([4, 5]), v = [...Array(k)].map(() => r.int(2, 15)), T = sum(v), rem = T % k, q = Math.floor(T / k); if (!rem) return null;
        return { q: `Find the mean of ${list(v)}. Give your answer as a decimal.`, lines: [maybe(r, `There are ${k} numbers`), `Total: ${T}`, `${T} ÷ ${k} is ${q} remainder ${rem}`, [`So the mean is ${q}.${rem}`]], got: `${q}.${rem}`, a: n(T / k),
          why: `A remainder of ${rem} is not the same as .${rem}. Divide the remainder by ${k} too.`, fix: [`${rem} ÷ ${k} = ${n(rem / k)}`, `${T} ÷ ${k} = ${n(T / k)}`] };
      },
      'used-the-middle': (r) => {
        const m = r.int(5, 15), v = withMean(r, 5, m, 1, 28), md = median(v), s = sorted(v); if (md === m) return null;
        return { q: `Find the mean of ${list(v)}.`, lines: [['The mean is the middle number, in order'], `In order: ${list(s)}`, maybe(r, 'The 3rd number is the middle'), `Mean = ${md}`], got: String(md), a: String(m),
          why: 'The middle number is the median. The mean is the total ÷ how many numbers there are.', fix: [`Total: ${v.join(' + ')} = ${5 * m}`, `${5 * m} ÷ 5 = ${m}`] };
      },
    },
  });

  /* ---------- 5.14.04 Finding the range ---------- */
  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  const cold = (r) => { for (;;) { const t = [...Array(5)].map(() => r.int(-7, 9)), hi = Math.max(...t), lo = Math.min(...t); if (lo < 0 && hi > 0 && hi !== -lo && new Set(t).size > 3) return { t, hi, lo }; } };
  const tempTable = (t) => table([['Day', ...DAYS], ['Temp. (°C)', ...t.map((x) => n(x))]], `Table of midnight temperatures. ${t.map((x, i) => `${DAYS[i]}: ${n(x)} °C`).join('. ')}.`);
  play('5.14.04', {
    quick: {
      'range-of-a-list': (r) => {
        const v = some(r, r.int(5, 7), 3, 40), hi = Math.max(...v), lo = Math.min(...v), w = Math.abs(v[0] - v[v.length - 1]); if (w === hi - lo || w < 2) return null;
        return { q: `What is the range of this list?\n${list(v)}`, a: String(hi - lo),
          x: [['gave-both-ends', `${lo} to ${hi}`, 'These are the smallest and largest numbers. The range is one number: the largest take away the smallest.'], ['first-and-last-in-the-list', String(w), 'This uses the first and last numbers in the list. Use the largest and the smallest.']],
          why: `Largest − smallest = ${hi} − ${lo} = ${hi - lo}.` };
      },
      'zero-counts': (r) => {
        const o = some(r, r.int(5, 6), 1, 9), v = r.shuffle([0, ...o]), hi = Math.max(...v), lo = Math.min(...o), md = median(v); if (!differ(hi, hi - lo, md) || md % 1) return null;
        return { q: `A team scored these goals in ${v.length} matches:\n${list(v)}\nWhat is the range?`, a: String(hi),
          x: [['left-out-zero', String(hi - lo), `This uses ${lo} as the smallest number. The smallest is 0, and 0 counts.`], r.chance(0.5) ? ['counted-the-numbers', String(hi + 1), `This counts the numbers from 0 to ${hi}. The range is largest − smallest.`] : ['gave-the-median', String(md), 'This is the median, the middle number. The range is largest − smallest.']],
          why: `Largest − smallest = ${hi} − 0 = ${hi}.` };
      },
      'below-zero': (r) => {
        const { t, hi, lo } = cold(r), w = Math.abs(hi + lo);
        return { q: 'The table shows the temperature at midnight on five days.\nWhat is the range?', a: `${hi - lo} °C`, diagram: tempTable(t),
          x: [['ignored-the-minus-sign', `${w} °C`, `This is the difference between ${hi} and ${-lo}. The smallest temperature is ${n(lo)}, which is below 0.`], r.chance(0.4) ? ['counted-the-numbers', `${hi - lo + 1} °C`, `This counts the numbers from ${n(lo)} to ${hi}, and that is one too many. Count the steps: ${-lo} up to 0, then ${hi} more.`] : ['stopped-at-zero', `${hi} °C`, `This counts only from 0 up to ${hi}. The smallest temperature is ${n(lo)}.`]],
          why: `From ${n(lo)} up to 0 is ${-lo}, and from 0 up to ${hi} is ${hi}. ${-lo} + ${hi} = ${hi - lo}.` };
      },
      'more-consistent': (r) => {
        const A = r.name(), B = other(r, A), base = r.int(8, 14), a = [...Array(4)].map(() => base + r.int(0, 4)), b = [...Array(4)].map(() => r.int(4, 25)), ra = Math.max(...a) - Math.min(...a), rb = Math.max(...b) - Math.min(...b);
        if (ra < 1 || rb - ra < 5 || sum(b) <= sum(a)) return null;
        return { q: `${A}’s scores: ${list(a)}\n${B}’s scores: ${list(b)}\nWho is more consistent?`, a: `${A}, because the range is ${ra}`,
          x: [['bigger-range-is-better', `${B}, because the range is ${rb}`, `The range is right, but a bigger range means the scores are more spread out.`], ['used-the-total', `${B}, because the total is ${sum(b)}`, 'The total shows who scored more. It does not show how alike the scores are.']],
          why: `A smaller range means more consistent. ${A}’s range is ${ra} and ${B}’s range is ${rb}.` };
      },
      'find-the-largest': (r) => {
        const v = some(r, 4, 5, 30), a = Math.min(...v), b = Math.max(...v), R = b - a + r.int(2, 9), x = a + R; if (!differ(x, b + R, R) || R <= 6) return null;
        return { q: `Five numbers have a range of ${R}. Four of them are ${list(v)}.\nThe fifth number is the **largest**. What is it?`, a: String(x),
          x: [['added-to-the-largest', String(b + R), `This adds the range to ${b}. Start from the smallest number, ${a}.`], ['gave-the-range', String(R), `${R} is the range. The range is the gap between the smallest and the largest number.`]],
          why: `Largest − ${a} = ${R}, so the largest is ${a} + ${R} = ${x}.` };
      },
    },
    spot: {
      'left-out-zero': (r) => {
        const o = some(r, r.int(5, 6), 1, 9), v = r.shuffle([0, ...o]), hi = Math.max(...v), lo = Math.min(...o);
        return { q: `Goals scored in ${v.length} matches: ${list(v)}.\nFind the range.`, lines: [maybe(r, `The largest value is ${hi}`), [`The smallest value is ${lo}`], `${hi} − ${lo} = ${hi - lo}`], got: String(hi - lo), a: String(hi),
          why: '0 is a real value, and it is the smallest.', fix: ['The smallest value is 0', `${hi} − 0 = ${hi}`] };
      },
      'first-and-last': (r) => {
        const v = some(r, r.int(5, 7), 3, 40), hi = Math.max(...v), lo = Math.min(...v), f = v[0], l = v[v.length - 1]; if (l - f < 2 || l - f === hi - lo) return null;
        return { q: `Find the range of ${list(v)}.`, lines: [['Range = last number − first number'], `The last number is ${l} and the first is ${f}`, `${l} − ${f} = ${l - f}`], got: String(l - f), a: String(hi - lo),
          why: 'The range uses the largest and the smallest numbers, wherever they are in the list.', fix: ['Range = largest − smallest', `${hi} − ${lo} = ${hi - lo}`] };
      },
      'ignored-the-minus-sign': (r) => {
        const { t, hi, lo } = cold(r), w = Math.abs(hi + lo);
        return { q: 'The table shows the temperature at midnight on five days. Find the range.', diagram: tempTable(t), lines: [`Largest: ${hi} °C`, maybe(r, `Smallest: ${n(lo)} °C`), [`From ${n(lo)} up to ${hi} is ${w}`], `Range = ${w} °C`], got: `${w} °C`, a: `${hi - lo} °C`,
          why: `${n(lo)} is below 0. Count up from ${n(lo)} to 0, then from 0 to ${hi}.`, fix: [`${n(lo)} to 0 is ${-lo}, and 0 to ${hi} is ${hi}`, `${-lo} + ${hi} = ${hi - lo}, so ${hi - lo} °C`] };
      },
      'gave-both-ends': (r) => {
        const v = some(r, r.int(5, 7), 3, 40), hi = Math.max(...v), lo = Math.min(...v);
        return { q: `Find the range of ${list(v)}.`, lines: [`The smallest number is ${lo}`, `The largest number is ${hi}`, [`The range is ${lo} to ${hi}`]], got: `${lo} to ${hi}`, a: String(hi - lo),
          why: 'The range is one number: how far it is from the smallest to the largest.', fix: [`${hi} − ${lo} = ${hi - lo}`] };
      },
      'bigger-is-more-consistent': (r) => {
        const A = r.name(), B = other(r, A), base = r.int(8, 14), a = [...Array(4)].map(() => base + r.int(0, 4)), b = [...Array(4)].map(() => r.int(4, 25)), ra = Math.max(...a) - Math.min(...a), rb = Math.max(...b) - Math.min(...b); if (ra < 1 || rb - ra < 5) return null;
        const two = r.shuffle([`${A}’s range is ${ra}`, `${B}’s range is ${rb}`]);
        return { q: `${A}’s scores: ${list(a)}\n${B}’s scores: ${list(b)}\nWho is more consistent?`, lines: [...two, ['A bigger range means more consistent'], `Answer: ${B}`], got: B, a: A,
          why: 'Consistent means the scores are alike. A smaller range means the scores are closer together.', fix: [`${ra} is smaller than ${rb}`, `${A} is more consistent`] };
      },
    },
  });

  /* ---------- 5.14.05 Choosing the best average ---------- */
  const POPULAR = [
    ['A shoe shop', 'shoe size', 'sells most often'], ['A café', 'sandwich', 'is the most popular'], ['A school', 'after-school club', 'is the most popular'], ['A bike shop', 'colour of bike', 'sells most often'],
    ['A library', 'type of book', 'is borrowed most often'], ['A teacher', 'fruit', 'most of the class like best'], ['A shop', 'size of T-shirt', 'sells most often'], ['A pizza shop', 'topping', 'is the most popular'],
    ['A cinema', 'day of the week', 'is the busiest most often'], ['A school cook', 'pudding', 'most pupils choose'], ['A garden centre', 'colour of rose', 'sells most often'], ['A swimming coach', 'stroke', 'most swimmers like best'],
  ];
  const AVG = { mean: 'The mean', median: 'The median', mode: 'The mode' };
  /** pocket money: usual amounts (all different) and one outlier; the mean is a whole number, bigger than every usual amount */
  function pocket(r, k) {
    for (;;) {
      const u = some(r, k - 1, 2, 10), o = r.int(25, 60), v = r.shuffle([...u, o]), m = sum(v) / k;
      if (m % 1 || m <= Math.max(...u)) continue;
      return { u, o, v, m, md: median(v), s: sorted(v), big: Math.max(...u) };
    }
  }
  const kids = (k) => ({ 5: 'Five', 7: 'Seven' })[k] + ' children';
  play('5.14.05', {
    quick: {
      'most-popular': (r) => {
        const [who, what, does] = r.pick(POPULAR);
        return { q: `${who} wants to know which ${what} ${does}.\nWhich average is best?`, a: AVG.mode,
          x: [['always-the-mean', AVG.mean, 'The mean uses a total. It does not show which one is the most common.'], ['median-for-most-common', AVG.median, 'The median is the middle value in order. It does not show which one is the most common.']],
          why: 'The mode is the value that appears most often, so it shows the most popular one.' };
      },
      'one-outlier': (r) => {
        const P = r.pick([
          () => { const u = some(r, 5, 11, 17), o = r.int(40, 60); return [`Six runners’ times are ${list(r.shuffle([...u, o]))} seconds. One runner fell over.`, `${o} seconds`, 'time']; },
          () => { const u = some(r, 4, 18, 26), o = r.pick([95, 120, 150, 200]); return [`Five houses in a street cost ${r.shuffle([...u, o]).map((x) => '£' + commas(x * 10000)).join(', ')}.`, `£${commas(o * 10000)}`, 'price']; },
          () => { const u = some(r, 6, 6, 12), o = r.int(68, 85); return [`The ages of the people at a party are ${list(r.shuffle([...u, o]))}.`, String(o), 'age']; }])();
        return { q: `${P[0]}\nWhich average shows a typical ${P[2]} best?`, a: AVG.median,
          x: [['always-the-mean', AVG.mean, `${P[1]} is an outlier. It makes the mean much bigger than most of the values.`], ['mode-with-no-repeats', AVG.mode, 'Every value appears only once here, so there is no mode.']],
          why: `${P[1]} is an outlier. It does not pull the median up, because the median is just the middle value.` };
      },
      'uses-every-value': (r) => {
        const C = r.pick([['The heights of five friends, in cm, are', 130, 139, 'height'], ['A pupil’s last five test marks are', 12, 19, 'mark'], ['The masses of five apples, in grams, are', 100, 109, 'mass'], ['Five pupils took these times, in seconds, to do a puzzle:', 40, 49, 'time']]), v = some(r, 5, C[1], C[2]);
        return { q: `${C[0]} ${list(v)}.\nThere is no outlier. Which average uses **every** ${C[3]}?`, a: AVG.mean,
          x: [['median-uses-every-value', AVG.median, 'The median puts the values in order, then uses only the middle one.'], ['mode-uses-every-value', AVG.mode, 'The mode uses only the value that appears most often. Here every value appears once.']],
          why: 'The mean uses the total of all the values. It is best when the values are close together.' };
      },
      'find-the-outlier': (r) => {
        const b = r.int(20, 40), m = b + r.int(1, 4), small = r.chance(0.5), end = small ? b : b + 6, o = small ? r.int(2, 6) : r.int(80, 99), v = r.shuffle([m, m, end, b + 5, o]);
        return { q: `Which of these values is an outlier?\n${list(v)}`, a: String(o),
          x: [['next-to-the-end', String(end), `${end} is close to most of the other numbers. An outlier is much bigger or smaller than the rest.`], ['most-common-value', String(m), `${m} is the mode, because it appears twice. An outlier is far away from the rest.`]],
          why: `${o} is much ${small ? 'smaller' : 'bigger'} than all the other numbers.` };
      },
      'which-average-changes': (r) => {
        const m = r.int(3, 8), hi = m + r.int(3, 5), v = [m, m, m + 1, m + 2, hi], w = hi + r.pick([20, 30, 40, 50]);
        return { q: `Here are five numbers: ${list(v)}\nThe ${hi} is changed to ${w}. Which average changes?`, a: AVG.mean,
          x: [['median-changes', AVG.median, `The middle number is still ${m + 1}, so the median stays the same.`], ['mode-changes', AVG.mode, `${m} is still the most common number, so the mode stays the same.`]],
          why: `The total goes up by ${w - hi}, so the mean goes up. The median is still ${m + 1} and the mode is still ${m}.` };
      },
      'best-average-and-its-value': (r) => {
        const k = r.pick([5, 7]), P = pocket(r, k), u = P.v[(k - 1) / 2]; if (u === P.md || u === P.o) return null;
        return { q: `${kids(k)} get this pocket money each week:\n${pounds(P.v)}\nWhich average shows a typical amount best?`, a: `Median, £${P.md}`,
          x: [['always-the-mean', `Mean, £${P.m}`, `The £${P.o} is an outlier. It makes the mean bigger than what ${k - 1} of the children get.`], ['did-not-order', `Median, £${u}`, 'The median is the right average, but put the amounts in order before you find the middle one.']],
          why: `£${P.o} is an outlier, so use the median. In order: ${pounds(P.s)}. The middle amount is £${P.md}.` };
      },
    },
    spot: {
      'mean-with-an-outlier': (r) => {
        const k = r.pick([5, 7]), P = pocket(r, k);
        return { q: `${kids(k)} get this pocket money: ${pounds(P.v)}.\nWhich average shows a typical amount best?`, lines: [`Mean: £${sum(P.v)} ÷ ${k} = £${P.m}`, maybe(r, `Median: £${P.md}`), [`Most of the children get £${P.m} or more`], `Best average: the mean, £${P.m}`], got: 'the mean', a: 'the median',
          why: `Only one child gets £${P.m} or more. The £${P.o} is an outlier, and it makes the mean too big.`, fix: [`£${P.o} is an outlier`, `Best average: the median, £${P.md}`] };
      },
      'mean-for-the-most-popular': (r) => {
        const st = r.int(2, 4), f = some(r, 4, 3, 12), W = r.pick([['shoe shop', 'shoe size'], ['sports shop', 'boot size'], ['skate shop', 'skate size']]);
        return { q: `A ${W[0]} wants to know which ${W[1]} to order most of. It sold sizes ${st} to ${st + 3}.\nWhich average should it use?`, lines: [maybe(r, `The shop sold ${sum(f)} pairs`), ['The mean shows the most common size'], 'The shop needs the most common size', 'Answer: the mean'], got: 'the mean', a: 'the mode',
          why: 'The mode shows the most common value. The mean could be a size that does not exist, like 3.4.', fix: ['The mode shows the most common size', 'Answer: the mode'] };
      },
      'outlier-changes-the-wrong-one': (r) => {
        const u = some(r, 4, 11, 17), o = r.int(40, 60), v = r.shuffle([...u, o]);
        return { q: `Five runners’ times are ${list(v)} seconds.\nWhich shows a typical time better, the mean or the median?`, lines: [`${o} is an outlier`, ['An outlier pulls the median up, but not the mean'], 'So use the mean'], got: 'the mean', a: 'the median',
          why: 'It is the mean that an outlier pulls up. The median is just the middle value.', fix: [`${o} makes the mean too big`, 'So use the median'] };
      },
      'said-no-outlier': (r) => {
        const k = r.pick([5, 7]), P = pocket(r, k);
        return { q: `${kids(k)} get this pocket money: ${pounds(P.v)}.\nChoose the best average and work it out.`, lines: [['There is no outlier'], 'So the mean is best', `£${sum(P.v)} ÷ ${k} = £${P.m}`, maybe(r, `Mean = £${P.m}`)], got: `£${P.m}`, a: `£${P.md}`,
          why: `£${P.o} is much bigger than the other amounts, so it is an outlier. Use the median.`, fix: [`In order: ${pounds(P.s)}`, `Median = £${P.md}`] };
      },
    },
  });

  /* ---------- 5.14.06 Working backwards from the mean ---------- */
  const TH = { 4: 'fourth', 5: 'fifth', 6: 'sixth' }, LEFT = { 4: 'Three', 5: 'Four', 6: 'Five' };
  const parcels = () => { const o = []; for (const k of [3, 4, 5]) for (let m = 3; m <= 14; m++) for (let x = m + 2; x <= 30; x++) { const T = k * m + x; if (T % (k + 1) === 0 && T % k === 0 && (m + x) % 2 === 0 && T / k !== (m + x) / 2) o.push([k, m, x]); } return o; };
  const PARCELS = parcels();
  play('5.14.06', {
    quick: {
      'total-from-the-mean': (r) => {
        const k = r.int(3, 8), m = r.int(4, 15); if (k === m) return null;
        const C = r.pick(['numbers', 'marks', 'scores']);
        return { q: `The mean of ${k} ${C} is ${m}.\nWhat do the ${k} ${C} add up to?`, a: String(k * m),
          x: [['added-instead', String(k + m), `This is ${m} + ${k}. The mean is the total ÷ ${k}, so multiply to get back to the total.`], ['gave-the-mean', String(m), `${m} is the mean. It is what you get after you divide the total by ${k}.`]],
          why: `Total = mean × how many. ${m} × ${k} = ${m * k}.` };
      },
      'missing-number': (r) => {
        const k = r.int(4, 6), m = r.int(5, 15), v = withMean(r, k, m, 2, 28), known = v.slice(1), S = sum(known), w = m * (k - 1) - S; if (!differ(v[0], w, m)) return null; // w < 1 when the missing number is below the mean
        return { q: `The mean of ${k} numbers is ${m}. ${LEFT[k]} of them are ${list(known)}.\nWhat is the ${TH[k]} number?`, a: String(v[0]),
          x: [w < 1 ? ['gave-the-total', String(m * k), `This is the total of all ${k} numbers. Now take away the numbers you know.`] : ['did-not-count-the-missing-one', String(w), `This uses a total of ${m} × ${k - 1}. The missing number counts too, so multiply by ${k}.`], ['missing-one-is-the-mean', String(m), `${m} is the mean. The missing number does not have to be the same as the mean.`]],
          why: `Total: ${m} × ${k} = ${m * k}. The known numbers add up to ${S}. ${m * k} − ${S} = ${v[0]}.` };
      },
      'one-more-mark': (r) => {
        const k = r.int(3, 6), a = r.int(8, 16), b = a + r.pick([-1, 1]) * r.int(1, 3), x = (k + 1) * b - k * a, nm = r.name(); if (x > 30 || x < 1) return null;
        return { q: `The mean of ${nm}’s first ${k} test marks is ${a}. After one more test, the mean is ${b}.\nWhat was the mark in the last test?`, a: String(x),
          x: [['gave-the-new-mean', String(b), `One mark of ${b} would not move the mean all the way from ${a} to ${b}.`], ['used-two-means', String(2 * b - a), `This treats ${a} as one mark. But it is the mean of ${k} marks, so find the totals.`]],
          why: `Old total: ${a} × ${k} = ${a * k}. New total: ${b} × ${k + 1} = ${b * (k + 1)}. ${b * (k + 1)} − ${a * k} = ${x}.` };
      },
      'two-equal-numbers': (r) => {
        const m = r.int(5, 15), c = r.int(2, 20), L = 3 * m - c; if (L % 2 || L < 6 || !differ(L / 2, L, m, c)) return null;
        return { q: `Three numbers have a mean of ${m}. One of them is ${c}. The other two are equal.\nWhat is each of the equal numbers?`, a: String(L / 2),
          x: [['did-not-share', String(L), `${L} is what the other two add up to. There are two equal numbers, so divide by 2.`], ['equal-to-the-mean', String(m), `With ${m} and ${m}, the total would be ${c + 2 * m}. It must be ${m} × 3 = ${3 * m}.`]],
          why: `Total: ${m} × 3 = ${3 * m}. The other two add up to ${3 * m} − ${c} = ${L}, and ${L} ÷ 2 = ${L / 2}.` };
      },
      'new-mean': (r) => {
        const [k, m, x] = r.pick(PARCELS), T = k * m + x;
        return { q: `${k} parcels have a mean mass of ${m} kg. A parcel of mass ${x} kg is added.\nWhat is the new mean mass?`, a: `${T / (k + 1)} kg`,
          x: [['averaged-two-numbers', `${(m + x) / 2} kg`, `This is halfway between ${m} and ${x}. But ${m} kg is the mean of ${k} parcels, not one parcel.`], ['divided-by-the-old-count', `${T / k} kg`, `The total is right, but there are now ${k + 1} parcels, not ${k}.`]],
          why: `Old total: ${m} × ${k} = ${m * k} kg. New total: ${m * k} + ${x} = ${T} kg. ${T} ÷ ${k + 1} = ${T / (k + 1)}.` };
      },
    },
    spot: {
      'did-not-count-the-missing-one': (r) => {
        const k = r.int(4, 6), m = r.int(5, 15), v = withMean(r, k, m, 2, 28), known = v.slice(1), S = sum(known), P = m * (k - 1), w = P - S; if (w < 1) return null;
        const two = r.shuffle([[`The total of all ${k} numbers is ${P}`], `The known numbers add up to ${S}`]);
        return { q: `The mean of ${k} numbers is ${m}. ${LEFT[k]} of them are ${list(known)}. Find the ${TH[k]} number.`, lines: [...two, `${P} − ${S} = ${w}`], got: String(w), a: String(v[0]),
          why: `This is ${m} × ${k - 1}. The missing number counts too, so multiply by ${k}.`, fix: [`${m} × ${k} = ${m * k}`, `${m * k} − ${S} = ${v[0]}`] };
      },
      'added-to-find-the-total': (r) => {
        const k = r.int(3, 9), m = r.int(4, 15); if (k * m === k + m) return null;
        return { q: `The mean of ${k} numbers is ${m}. Find their total.`, lines: [maybe(r, `There are ${k} numbers`), ['Total = mean + how many numbers'], `${m} + ${k} = ${m + k}`], got: String(m + k), a: String(m * k),
          why: 'Mean = total ÷ how many. To go backwards, multiply.', fix: ['Total = mean × how many numbers', `${m} × ${k} = ${m * k}`] };
      },
      'took-away-the-mean': (r) => {
        const k = r.int(4, 5), m = r.int(5, 12), v = withMean(r, k, m, 2, 25), known = v.slice(1), S = sum(known), w = m * k - m; if (S === m) return null;
        return { q: `The mean of ${k} numbers is ${m}. ${LEFT[k]} of them are ${list(known)}. Find the ${TH[k]} number.`, lines: [`Total: ${m} × ${k} = ${m * k}`, ['Missing number = total − mean'], `${m * k} − ${m} = ${w}`, maybe(r, `The ${TH[k]} number is ${w}`)], got: String(w), a: String(v[0]),
          why: 'Take away the numbers you know, not the mean.', fix: [`${known.join(' + ')} = ${S}`, `${m * k} − ${S} = ${v[0]}`] };
      },
      'averaged-two-numbers': (r) => {
        const [k, m, x] = r.pick(PARCELS), T = k * m + x;
        return { q: `${k} parcels have a mean mass of ${m} kg. A parcel of mass ${x} kg is added. Find the new mean mass.`, lines: [[`New mean = (${m} + ${x}) ÷ 2`], `${m} + ${x} = ${m + x}`, `${m + x} ÷ 2 = ${(m + x) / 2}, so ${(m + x) / 2} kg`], got: `${(m + x) / 2} kg`, a: `${T / (k + 1)} kg`,
          why: `${m} kg is the mean of ${k} parcels, not the mass of one parcel. Work with the total mass.`, fix: [`Old total: ${m} × ${k} = ${m * k} kg`, `New total: ${m * k} + ${x} = ${T} kg`, `${T} ÷ ${k + 1} = ${T / (k + 1)}, so ${T / (k + 1)} kg`] };
      },
      'did-not-share': (r) => {
        const m = r.int(5, 15), c = r.int(2, 20), L = 3 * m - c; if (L % 2 || L < 6 || L / 2 === c) return null;
        return { q: `Three numbers have a mean of ${m}. One of them is ${c}. The other two are equal. What is each of the equal numbers?`, lines: [`Total: ${m} × 3 = ${3 * m}`, `${3 * m} − ${c} = ${L}`, [`Each of the equal numbers is ${L}`]], got: String(L), a: String(L / 2),
          why: `${L} is what the two equal numbers add up to. Divide it by 2.`, fix: [`${L} ÷ 2 = ${L / 2}`] };
      },
    },
  });
})();
