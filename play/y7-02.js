/* Quick test and Spot the mistake · Year 7 · Unit 7.02 Significant Figures and Decimal Places */
(function () {
  const { play, maybe, fmt: F } = RS;
  const N = (v) => (Math.abs(v) >= 10000 ? F.n(v, { sep: true }) : F.n(v)); // 52 684 but 4862, as on the sheets
  const COL = { 10: 'tens', 100: 'hundreds', 1000: 'thousands' };
  const up = (a, d) => `The next digit is ${d}. ${d >= 5 ? 'That is 5 or more, so round up' : 'That is 4 or less, so round down'}${a ? ': ' + a : ''}.`;

  /* ---------- 7.02.01 ---------- */
  play('7.02.01', {
    quick: {
      'round-down': (r) => {
        const u = r.pick([10, 100, 1000]), t = r.int(1, 9), nx = r.int(1, 4), n = r.int(2, 8) * u * 10 + t * u + (nx * u) / 10 + (u > 10 ? r.int(1, u / 10 - 1) : 0), a = Math.floor(n / u) * u;
        return { q: `Round ${N(n)} to the nearest ${u}.`, a: N(a),
          x: [['took-one-off', N(a - u), `Rounding down does not take 1 off. The ${COL[u]} digit stays the same.`], ['rounded-up', N(a + u), `The next digit is ${nx}. That is 4 or less, so round down.`]],
          why: `The ${COL[u]} digit is ${t}. ${up(N(a), nx)}` };
      },
      'round-up': (r) => {
        const u = r.pick([10, 100, 1000]), t = r.int(1, 8), nx = r.int(5, 9), n = r.int(2, 8) * u * 10 + t * u + (nx * u) / 10 + (u > 10 ? r.int(1, u / 10 - 1) : 0), a = Math.floor(n / u) * u + u;
        return { q: `Round ${N(n)} to the nearest ${u}.`, a: N(a),
          x: [['no-place-holders', N(a / u), 'The size of the number has changed. Fill the empty places with zeros.'], ['cut-off-digits', N(a - u), `The end digits were changed to zeros without looking at the ${nx}.`]],
          why: `The ${COL[u]} digit is ${t}. ${up(N(a), nx)}` };
      },
      'halfway': (r) => {
        const h = r.int(1, 8), n = r.int(1, 8) * 1000 + h * 100 + 50, a = n + 50;
        return { q: `Round ${N(n)} to the nearest 100.`, a: N(a),
          x: [['halfway-down', N(a - 100), 'Halfway numbers round up, not down.'], ['nearest-1000', N(Math.round(n / 1000) * 1000), 'This rounds to the nearest 1000.']],
          why: `${N(n)} is halfway between ${N(a - 100)} and ${N(a)}. Halfway rounds up.` };
      },
      'carrying': (r) => {
        const t = r.int(1, 8), nx = r.int(5, 9), n = t * 1000 + 900 + nx * 10 + r.int(1, 9);
        return { q: `Round ${N(n)} to the nearest 100.`, a: N((t + 1) * 1000),
          x: [['cut-off-digits', N(t * 1000 + 900), `The next digit is ${nx}, so this should round up.`], ['did-not-carry', N(t * 1000), 'The 9 became 0, but the 1 was not carried into the thousands.']],
          why: `The hundreds digit is 9 and the next digit is ${nx}, so round up. 9 hundreds + 1 hundred = 1 thousand, so carry: ${N((t + 1) * 1000)}.` };
      },
      'deciding-digit': (r) => {
        const d = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 5), n = +d.join('');
        return { q: `You are rounding ${N(n)} to the nearest 1000.\nWhich digit tells you to round up or down?`, a: `The ${d[2]}`,
          x: [['digit-being-rounded', `The ${d[1]}`, `${d[1]} is the thousands digit. It might change, but it does not decide.`], ['last-digit', `The ${d[4]}`, 'The last digit is too small to matter here.']],
          why: `Look at the digit just after the thousands: the hundreds digit, ${d[2]}.` };
      },
      'smallest-value': (r) => {
        const a = r.int(12, 89) * 100;
        return { q: `A number is rounded to the nearest 100. The answer is ${N(a)}.\nWhat is the **smallest** whole number it could have been?`, a: N(a - 50),
          x: [['missed-halfway', N(a - 49), `${N(a - 50)} is smaller, and halfway numbers round up.`], ['previous-multiple', N(a - 100), `${N(a - 100)} is already a multiple of 100, so it stays as ${N(a - 100)}.`]],
          why: `${N(a - 50)} is halfway between ${N(a - 100)} and ${N(a)}, so it rounds up to ${N(a)}.` };
      },
    },
    spot: {
      'took-one-off': (r) => {
        const t = r.int(1, 9), nx = r.int(1, 4), w = r.int(2, 8), n = w * 1000 + t * 100 + nx * 10 + r.int(1, 9), a = w * 1000 + t * 100;
        return { q: `Round ${N(n)} to the nearest 100.`, lines: [maybe(r, `The hundreds digit is ${t}`), `The next digit is ${nx}, so round down`, [`Rounding down changes the ${t} to ${t - 1}`], `Answer: ${N(a - 100)}`], got: N(a - 100), a: N(a),
          why: `Rounding down does not take 1 off. The hundreds digit stays as ${t}.`, fix: [`The ${t} stays the same`, `Answer: ${N(a)}`] };
      },
      'wrong-digit': (r) => {
        const t = r.int(1, 8), nx = r.int(1, 4), o = r.int(5, 9), w = r.int(2, 8), n = w * 1000 + t * 100 + nx * 10 + o, a = w * 1000 + t * 100;
        return { q: `Round ${N(n)} to the nearest 100.`, lines: [maybe(r, `The hundreds digit is ${t}`), [`The digit that decides is the ${o}`], `${o} is 5 or more, so round up`, `Answer: ${N(a + 100)}`], got: N(a + 100), a: N(a),
          why: `The digit just after the hundreds decides, and that is ${nx}. ${nx} is 4 or less, so round down.`, fix: [`The digit that decides is the ${nx}, so round down`, `Answer: ${N(a)}`] };
      },
      'no-place-holders': (r) => {
        const t = r.int(1, 8), nx = r.int(5, 9), w = r.int(12, 89), n = w * 1000 + t * 100 + nx * 10 + r.int(1, 9), a = w * 1000 + (t + 1) * 100;
        return { q: `Round ${N(n)} to the nearest 100.`, lines: [maybe(r, `The hundreds digit is ${t}`), `The next digit is ${nx}, so round up`, `The ${t} becomes ${t + 1}`, [`Answer: ${a / 100}`]], got: String(a / 100), a: N(a),
          why: `${a / 100} is about 100 times too small. The tens and ones places must be filled with zeros.`, fix: [`Fill the places with zeros: ${N(a)}`] };
      },
      'wrong-column': (r) => {
        const w = r.int(2, 8), t = r.int(1, 9), nx = r.int(1, 9), n = w * 1000 + t * 100 + nx * 10 + r.int(1, 9), a = Math.round(n / 100) * 100, g = Math.round(n / 1000) * 1000; if (w === t || t === 5) return null;
        return { q: `Round ${N(n)} to the nearest 100.`, lines: [[`The hundreds digit is ${w}`], `The next digit is ${t}, so round ${t >= 5 ? 'up' : 'down'}`, `Answer: ${N(g)}`], got: N(g), a: N(a),
          why: `The ${w} is the thousands digit. The hundreds digit is ${t}.`, fix: [`The hundreds digit is ${t} and the next digit is ${nx}, so round ${nx >= 5 ? 'up' : 'down'}`, `Answer: ${N(a)}`] };
      },
      'did-not-carry': (r) => {
        const w = r.int(2, 8), nx = r.int(5, 9), n = w * 1000 + 900 + nx * 10 + r.int(1, 9);
        return { q: `Round ${N(n)} to the nearest 100.`, lines: ['The hundreds digit is 9', `The next digit is ${nx}, so round up`, [`The 9 becomes 0 and the ${w} stays the same`], `Answer: ${N(w * 1000)}`], got: N(w * 1000), a: N(w * 1000 + 1000),
          why: `9 hundreds and 1 more hundred make 1 thousand, so carry 1. The ${w} becomes ${w + 1}.`, fix: [`The 9 becomes 0 and the ${w} becomes ${w + 1}`, `Answer: ${N(w * 1000 + 1000)}`] };
      },
    },
  });

  /* ---------- 7.02.02 ---------- */
  play('7.02.02', {
    quick: {
      'rounded-twice': (r) => {
        const i = r.int(1, 9), d = r.int(1, 8), e = r.int(5, 9), n = `${i}.${d}4${e}`;
        return { q: `Round ${n} to 1 decimal place.`, a: `${i}.${d}`, form: true,
          x: [['rounded-twice', `${i}.${d + 1}`, `This rounds twice: ${n} to ${i}.${d}5, then up again. Look only at the original number.`], ['took-one-off', `${i}.${d - 1}`, 'Rounding down does not take 1 off. The digit stays the same.']],
          why: `The digit after the 1st decimal place is 4, so round down: ${i}.${d}.` };
      },
      'keep-final-zero': (r) => {
        const i = r.int(2, 9), d = r.int(1, 8), e = r.int(5, 9), n = `${i}.${d}9${e}`;
        return { q: `Round ${n} to 2 decimal places.`, a: `${i}.${d + 1}0`, form: true,
          x: [['dropped-final-zero', `${i}.${d + 1}`, 'This has only 1 decimal place. The final zero must be written.'], ['cut-off-digits', `${i}.${d}9`, `The next digit is ${e}, so this should round up.`]],
          why: `The next digit is ${e}, so round up: ${i}.${d}9 becomes ${i}.${d + 1}0. Two decimal places means two digits after the point.` };
      },
      'places-or-figures': (r) => {
        const i = r.int(12, 89), a = r.int(1, 4), b = r.int(1, 8), c = r.int(5, 9), n = `${i}.${a}${b}${c}`;
        return { q: `Round ${n} to 2 decimal places.`, a: `${i}.${a}${b + 1}`, form: true,
          x: [['used-significant-figures', String(i), 'This has 2 significant figures. Decimal places are counted after the point.'], ['cut-off-digits', `${i}.${a}${b}`, `The next digit is ${c}, so this should round up.`]],
          why: `Keep 2 digits after the point. The next digit is ${c}, so round up: ${i}.${a}${b + 1}.` };
      },
      'small-number': (r) => {
        const a = r.int(2, 8), b = r.int(1, 4), c = r.int(1, 9), n = `0.0${a}${b}${c}`;
        return { q: `Round ${n} to 2 decimal places.`, a: `0.0${a}`, form: true,
          x: [['skipped-zero', `0.0${a}${b}`, 'The zero after the point is a decimal place too. This has 3 decimal places.'], ['rounded-up', `0.0${a + 1}`, `The next digit is ${b}. That is 4 or less, so round down.`]],
          why: `The first two decimal places are 0 and ${a}. The next digit is ${b}, so round down: 0.0${a}.` };
      },
      'carrying': (r) => {
        const i = r.int(2, 9), e = r.int(5, 9), n = `${i}.9${e}`;
        return { q: `Round ${n} to 1 decimal place.`, a: `${i + 1}.0`, form: true,
          x: [['wrote-ten-after-point', `${i}.10`, '10 tenths make 1 whole, so carry 1 into the ones column.'], ['cut-off-digits', `${i}.9`, `The next digit is ${e}, so this should round up.`]],
          why: `The next digit is ${e}, so round up. 9 tenths + 1 tenth = 1 whole, so the answer is ${i + 1}.0.` };
      },
      'which-rounds-to': (r) => {
        const i = r.int(1, 9), d = r.int(1, 8), v = 10 * i + d, lo = r.chance(0.5);
        return { q: `Which of these rounds to ${i}.${d} to 1 decimal place?`, a: lo ? F.n((v * 10 - 5) / 100) : F.n((v * 10 + 4) / 100),
          x: [['halfway-down', F.n((v * 10 + 5) / 100), `The next digit is 5, so this rounds up to ${F.n((v + 1) / 10)}.`], ['too-low', F.n((v * 10 - 6) / 100), `The next digit is 4, so this rounds down to ${F.n((v - 1) / 10)}.`]],
          why: lo ? `The next digit is 5, so round up: ${F.n((v - 1) / 10)} becomes ${i}.${d}.` : `The next digit is 4, so round down: ${i}.${d}.` };
      },
    },
    spot: {
      'rounded-twice': (r) => {
        const i = r.int(1, 9), d = r.int(1, 8), e = r.int(5, 9), n = `${i}.${d}4${e}`;
        return { q: `Round ${n} to 1 decimal place.`, lines: [maybe(r, `The 1st decimal digit is ${d}`), [`The ${e} turns the 4 into a 5, so use 5 to decide`], '5 or more means round up', `Answer: ${i}.${d + 1}`], got: `${i}.${d + 1}`, a: `${i}.${d}`,
          why: `The number was rounded twice. Always use the digits of the original number: ${n}.`, fix: [`In ${n}, the next digit is 4, so round down`, `Answer: ${i}.${d}`] };
      },
      'dropped-final-zero': (r) => {
        const i = r.int(2, 9), d = r.int(1, 8), e = r.int(5, 9), n = `${i}.${d}9${e}`;
        return { q: `Round ${n} to 2 decimal places.`, lines: [maybe(r, 'The 2nd decimal digit is 9'), `The next digit is ${e}, so round up`, `${i}.${d}9 + 0.01 = ${i}.${d + 1}0`, [`Answer: ${i}.${d + 1}`]], got: `${i}.${d + 1}`, a: `${i}.${d + 1}0`, form: true,
          why: 'The answer has only 1 decimal place. The final zero must be kept to show 2 decimal places.', fix: [`Answer: ${i}.${d + 1}0`] };
      },
      'wrong-digit': (r) => {
        const i = r.int(1, 9), a = r.int(1, 9), c = r.int(1, 8), d = r.int(1, 3), last = r.int(5, 9), n = `${i}.${a}${c}${d}${last}`;
        return { q: `Round ${n} to 2 decimal places.`, lines: [maybe(r, `The 2nd decimal digit is ${c}`), [`The last digit decides, and that is ${last}`], `${last} is 5 or more, so round up`, `Answer: ${i}.${a}${c + 1}`], got: `${i}.${a}${c + 1}`, a: `${i}.${a}${c}`,
          why: `The digit straight after the 2nd decimal place decides, not the last digit. It is ${d}, so round down.`, fix: [`The digit that decides is ${d}, so round down`, `Answer: ${i}.${a}${c}`] };
      },
      'counted-from-the-front': (r) => {
        const i = r.int(12, 89), a = r.int(1, 4), b = r.int(1, 8), c = r.int(5, 9), n = `${i}.${a}${b}${c}`;
        return { q: `Round ${n} to 2 decimal places.`, lines: [[`2 decimal places means keep the first 2 digits, ${String(i)[0]} and ${String(i)[1]}`], `The next digit is ${a}, so round down`, `Answer: ${i}`], got: String(i), a: `${i}.${a}${b + 1}`,
          why: 'This counts from the front of the number. Decimal places are counted after the decimal point.', fix: [`Keep 2 digits after the point: ${a} and ${b}`, `The next digit is ${c}, so round up: ${i}.${a}${b + 1}`] };
      },
      'did-not-carry': (r) => {
        const i = r.int(2, 8), e = r.int(5, 9), n = `${i}.9${e}`;
        return { q: `Round ${n} to 1 decimal place.`, lines: [maybe(r, 'The 1st decimal digit is 9'), `The next digit is ${e}, so round up`, ['9 rounds up to 10, so write 10 after the point'], `Answer: ${i}.10`], got: `${i}.10`, a: `${i + 1}.0`, form: true,
          why: `10 tenths make 1 whole, so carry 1 into the ones: ${i} becomes ${i + 1}.`, fix: [`Carry 1: ${i}.9 + 0.1 = ${i + 1}.0`] };
      },
    },
  });

  /* ---------- 7.02.03 ---------- */
  const dg = (r, k) => Array.from({ length: k }, () => r.int(1, 9)).join(''); // k non-zero digits
  const spell = (d) => { const l = [...d]; return l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1]; };
  play('7.02.03', {
    quick: {
      'zeros-at-front': (r) => {
        const k = r.int(1, 3), z = r.int(1, 3), d = dg(r, k);
        return { q: `How many significant figures does 0.${'0'.repeat(z)}${d} have?`, a: String(k),
          x: [['counted-decimal-places', String(z + k), 'This counts every digit after the point. The zeros at the front do not count.'], ['counted-every-digit', String(z + k + 1), 'This counts every digit. The zeros at the front do not count.']],
          why: k === 1 ? `Start at the first non-zero digit. That is ${d}, and nothing comes after it.` : `Start at the first non-zero digit, ${d[0]}. Then count ${spell(d)}.` };
      },
      'zeros-in-middle': (r) => {
        const [a, b, c] = [...dg(r, 3)], [n, k, z] = r.pick([[`${a}.0${b}0${c}`, 5, 2], [`${a}.00${b}`, 4, 2], [`${a}0.${b}0${c}`, 5, 2], [`${a}.0${b}${c}`, 4, 1], [`${a}0.0${b}`, 4, 2]]);
        return { q: `How many significant figures does ${n} have?`, a: String(k),
          x: [['ignored-all-zeros', String(k - z), 'Zeros between non-zero digits do count.'], ['counted-decimal-places', String(n.split('.')[1].length), 'This counts only the digits after the point.']],
          why: `Start at the ${a}. Zeros between non-zero digits count, so all ${k} digits are significant.` };
      },
      'zero-at-end': (r) => {
        const w = dg(r, r.int(1, 3)), d = dg(r, r.int(0, 1)), z = r.int(1, 2), n = `${w}.${d}${'0'.repeat(z)}`, k = w.length + d.length + z;
        return { q: `How many significant figures does ${n} have?`, a: String(k),
          x: [['ignored-final-zeros', String(k - z), `${z === 1 ? 'A zero' : 'Zeros'} at the end of a decimal ${z === 1 ? 'does' : 'do'} count. ${z === 1 ? 'It shows' : 'They show'} how accurate the number is.`], ['counted-decimal-places', String(d.length + z), 'This counts only the digits after the point.']],
          why: `Start at the ${w[0]} and count every digit to the end. That makes ${k}.` };
      },
      'mixed-zeros': (r) => {
        const [a, b] = [...dg(r, 2)], z = r.int(1, 2), [t, k] = r.pick([[`${a}0${b}0`, 4], [`${a}${b}0`, 3], [`${a}00`, 3], [`${a}0${b}00`, 5]]);
        return { q: `How many significant figures does 0.${'0'.repeat(z)}${t} have?`, a: String(k),
          x: [['ignored-all-zeros', String(t.replace(/0/g, '').length), `Zeros after the first non-zero digit, ${a}, do count here.`], ['counted-decimal-places', String(z + k), 'This counts every digit after the point. Zeros at the front do not count.']],
          why: `Start at the ${a} and count to the end: ${spell(t)}.` };
      },
      'find-the-figure': (r) => {
        const [a, b, c] = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]), z = r.int(1, 2);
        return { q: `What is the **second** significant figure in 0.${'0'.repeat(z)}${a}${b}${c}?`, a: String(b),
          x: [['counted-front-zero', z === 1 ? String(a) : '0', 'Zeros at the front are never significant, so do not count them.'], ['counted-from-the-end', String(c), 'This is the last digit. Count from the left, starting at the first non-zero digit.']],
          why: `The first significant figure is ${a}, because it is the first digit that is not zero. The second is ${b}.` };
      },
      'which-has-three': (r) => {
        const d = () => r.int(1, 9), s = r.int(0, 2), k = 3, right = [`0.0${d()}0${d()}`, `${d()}.${d()}0`, `0.00${d()}${d()}0`][s];
        return { q: `Which number has exactly ${k} significant figures?`, a: right,
          x: [['counted-decimal-places', `0.0${d()}${d()}`, 'This has 3 decimal places, but only 2 significant figures.'], ['ignored-middle-zero', `${d()}.0${d()}${d()}`, 'The zero in the middle counts, so this has 4 significant figures.']],
          why: ['Start at the first non-zero digit. The zero after it is between two non-zero digits, so it counts.', 'The zero at the end of a decimal counts, so all 3 digits are significant.', 'Start at the first non-zero digit. The zero at the end counts, so there are 3.'][s] };
      },
    },
    spot: {
      'final-zero-ignored': (r) => {
        const [a, b] = [...dg(r, 2)], z = r.int(1, 2);
        return { q: `How many significant figures does 0.${'0'.repeat(z)}${a}0${b}0 have?`, lines: [`Start at the first non-zero digit, ${a}`, maybe(r, `The zero between ${a} and ${b} counts`), ['The zero at the end does not count'], `Count ${a}, 0 and ${b}: the answer is 3`], got: '3', a: '4',
          why: 'A zero at the end of a decimal is significant. It shows how accurate the number is.', fix: ['The zero at the end counts', `Count ${a}, 0, ${b} and 0: the answer is 4`] };
      },
      'front-zeros-counted': (r) => {
        const z = r.int(1, 3), d = dg(r, r.int(2, 3)), k = z + d.length;
        return { q: `How many significant figures does 0.${'0'.repeat(z)}${d} have?`, lines: [maybe(r, `There are ${k} digits after the decimal point`), ['Every digit after the point is significant'], `So the answer is ${k}`], got: String(k), a: String(d.length),
          why: 'Zeros at the front only hold the place. They are never significant.', fix: [`Start at the first non-zero digit, ${d[0]}`, `Count ${spell(d)}: the answer is ${d.length}`] };
      },
      'middle-zeros-ignored': (r) => {
        const [a, b, c] = [...dg(r, 3)];
        return { q: `How many significant figures does ${a}.0${b}0${c} have?`, lines: [`Start at the first non-zero digit, ${a}`, ['Zeros are never significant, so leave them out'], maybe(r, `That leaves ${a}, ${b} and ${c}`), 'So the answer is 3'], got: '3', a: '5',
          why: 'Zeros between non-zero digits do count.', fix: [`Start at the ${a} and count every digit after it`, `Count ${a}, 0, ${b}, 0 and ${c}: the answer is 5`] };
      },
      'only-after-the-point': (r) => {
        const w = dg(r, r.int(2, 3)), d = dg(r, 2);
        return { q: `How many significant figures does ${w}.${d} have?`, lines: [[`Start counting at the decimal point`], `Count ${d[0]} and ${d[1]}`, 'So the answer is 2'], got: '2', a: String(w.length + 2),
          why: 'That counts decimal places. Significant figures start at the first non-zero digit.', fix: [`Start at the first non-zero digit, ${w[0]}`, `Count ${spell(w + d)}: the answer is ${w.length + 2}`] };
      },
    },
  });

  /* ---------- 7.02.04 ---------- */
  play('7.02.04', {
    quick: {
      'large-number': (r) => {
        const a = r.int(1, 9), b = r.int(1, 8), c = r.int(5, 9), n = a * 10000 + b * 1000 + c * 100 + r.int(11, 99), v = a * 10 + b;
        return { q: `Round ${N(n)} to 2 significant figures.`, a: N((v + 1) * 1000),
          x: [['no-place-holders', String(v + 1), 'The size of the number has changed. Fill the empty places with zeros.'], ['cut-off-digits', N(v * 1000), `The next digit is ${c}, so this should round up.`]],
          why: `The first 2 significant figures are ${a} and ${b}. The next digit is ${c}, so round up to ${N((v + 1) * 1000)}.` };
      },
      'small-number': (r) => {
        const a = r.int(1, 9), b = r.int(1, 8), c = r.int(1, 4), n = `0.00${a}${b}${c}${r.int(1, 9)}`;
        return { q: `Round ${n} to 2 significant figures.`, a: `0.00${a}${b}`, form: true,
          x: [['used-decimal-places', a >= 5 ? '0.01' : '0.00', 'This is rounded to 2 decimal places. Count from the first non-zero digit.'], ['rounded-up', '0.00' + (a * 10 + b + 1), `The next digit is ${c}. That is 4 or less, so round down.`]],
          why: `The first 2 significant figures are ${a} and ${b}. The next digit is ${c}, so round down: 0.00${a}${b}.` };
      },
      'zero-needed': (r) => {
        const a = r.int(1, 8), c = r.int(5, 9), n = `0.0${a}9${c}`;
        return { q: `Round ${n} to 2 significant figures.`, a: `0.0${a + 1}0`, form: true,
          x: [['dropped-final-zero', `0.0${a + 1}`, 'This has only 1 significant figure. The final zero must be written.'], ['cut-off-digits', `0.0${a}9`, `The next digit is ${c}, so this should round up.`]],
          why: `${a}9 rounds up to ${a + 1}0. The zero is the 2nd significant figure, so keep it: 0.0${a + 1}0.` };
      },
      'zero-in-middle': (r) => {
        const a = r.int(1, 9), c = r.int(5, 9), d = r.int(1, 4), n = a * 10000 + c * 100 + d * 10 + r.int(1, 9);
        return { q: `Round ${N(n)} to 2 significant figures.`, a: N(a * 10000 + 1000),
          x: [['skipped-zero', N(a * 10000 + c * 100), 'The zero in the middle was not counted. It is the 2nd significant figure.'], ['cut-off-digits', N(a * 10000), `The next digit is ${c}, so this should round up.`]],
          why: `The first 2 significant figures are ${a} and 0. The next digit is ${c}, so round up to ${N(a * 10000 + 1000)}.` };
      },
      'nine-rounds-up': (r) => {
        const b = r.int(5, 9), [n, right, cut, lost] = r.pick([[`9${b}${r.int(1, 9)}`, '1000', '900', '100'], [`9${b}`, '100', '90', '10'], [`9${b}${r.int(10, 99)}`, '10 000', '9000', '1000'], [`0.9${b}${r.int(1, 9)}`, '1', '0.9', '0.1'], [`0.09${b}`, '0.1', '0.09', '0.01']]);
        return { q: `Round ${n} to 1 significant figure.`, a: right,
          x: [['cut-off-digits', cut, `The next digit is ${b}, so this should round up.`], ['lost-place-value', lost, `${n} is much closer to ${right} than to ${lost}. The digit is in the wrong place.`]],
          why: `The 9 rounds up to 10, so carry 1 into the next column: ${right}.` };
      },
    },
    spot: {
      'counted-front-zeros': (r) => {
        const a = r.int(1, 4), b = r.int(1, 9), c = r.int(1, 4), n = `0.00${a}${b}${c}`;
        return { q: `Round ${n} to 2 significant figures.`, lines: [['The first 2 significant figures are 0 and 0'], `The next digit is ${a}, so round down`, 'Answer: 0.00'], got: '0.00', a: `0.00${a}${b}`,
          why: `Zeros at the front are never significant. Start counting at the ${a}.`, fix: [`The first 2 significant figures are ${a} and ${b}`, `The next digit is ${c}, so round down`, `Answer: 0.00${a}${b}`] };
      },
      'no-place-holders': (r) => {
        const a = r.int(1, 9), b = r.int(1, 8), c = r.int(5, 9), n = a * 10000 + b * 1000 + c * 100 + r.int(11, 99), v = a * 10 + b;
        return { q: `Round ${N(n)} to 2 significant figures.`, lines: [`The first 2 significant figures are ${a} and ${b}`, maybe(r, `The next digit is ${c}, so round up`), `${v} rounds up to ${v + 1}`, [`Answer: ${v + 1}`]], got: String(v + 1), a: N((v + 1) * 1000),
          why: `${v + 1} is about 1000 times too small. Zeros are needed to keep the size of the number.`, fix: [`Fill the places with zeros: ${N((v + 1) * 1000)}`] };
      },
      'rounded-wrong-way': (r) => {
        const a = r.int(1, 9), b = r.int(1, 8), c = r.int(5, 9), n = `0.0${a}${b}${c}`;
        return { q: `Round ${n} to 2 significant figures.`, lines: [maybe(r, `The first 2 significant figures are ${a} and ${b}`), `The next digit is ${c}`, [`${c} means round down`], `Answer: 0.0${a}${b}`], got: `0.0${a}${b}`, a: `0.0${a}${b + 1}`,
          why: `${c} is 5 or more, so round up.`, fix: [`${c} means round up`, `Answer: 0.0${a}${b + 1}`] };
      },
      'dropped-needed-zero': (r) => {
        const a = r.int(1, 8), c = r.int(5, 9), n = `0.0${a}9${c}`;
        return { q: `Round ${n} to 2 significant figures.`, lines: [`The first 2 significant figures are ${a} and 9`, maybe(r, `The next digit is ${c}, so round up`), `${a}9 rounds up to ${a + 1}0`, [`Answer: 0.0${a + 1}`]], got: `0.0${a + 1}`, a: `0.0${a + 1}0`, form: true,
          why: 'This answer has only 1 significant figure. The zero is the 2nd one, so it must be written.', fix: [`Answer: 0.0${a + 1}0`] };
      },
      'used-decimal-places': (r) => {
        const [i, a, b] = [r.int(1, 9), r.int(1, 8), r.int(1, 8)], c = r.int(5, 9), n = `${i}.${a}${b}${c}`, right = b >= 5 ? `${i}.${a + 1}` : `${i}.${a}`;
        return { q: `Round ${n} to 2 significant figures.`, lines: [[`Keep 2 digits after the point: ${a} and ${b}`], `The next digit is ${c}, so round up`, `Answer: ${i}.${a}${b + 1}`], got: `${i}.${a}${b + 1}`, a: right,
          why: `That is 2 decimal places. Significant figures start at the first non-zero digit, ${i}.`, fix: [`The first 2 significant figures are ${i} and ${a}`, `The next digit is ${b}, so round ${b >= 5 ? 'up' : 'down'}`, `Answer: ${right}`] };
      },
    },
  });

  /* ---------- 7.02.05 ---------- */
  /** a 2-digit or 1 d.p. number and its 1 s.f. value */
  const near = (r, t) => { let k; do { k = r.pick([-4, -3, -2, 2, 3, 4]); } while (t * 10 + k < 11); return F.n(F.round(t * 10 + k + r.int(1, 9) / 10, 1)); };
  play('7.02.05', {
    quick: {
      'multiply': (r) => {
        const a = r.int(2, 9), b = r.int(2, 9), x = near(r, a), y = near(r, b), e = a * b * 100, w = Math.round(+x) * Math.round(+y);
        return { q: `Estimate ${x} × ${y} by rounding each number to 1 significant figure.`, a: N(e),
          x: [['lost-a-zero', N(e / 10), `${a}0 × ${b}0 has two zeros to put back, not one.`], ['rounded-to-whole-numbers', N(w), `This rounds to the nearest whole number: ${Math.round(+x)} × ${Math.round(+y)}. Round to 1 significant figure.`]],
          why: `${a}0 × ${b}0 = ${N(e)}.` };
      },
      'divide-by-half': (r) => {
        const a = r.int(2, 9), b = r.int(2, 9), x = near(r, a), y = F.n(F.round(b + r.pick([-0.3, -0.2, -0.1, 0.1, 0.2, 0.3]), 1)), z = r.pick(['0.48', '0.49', '0.51', '0.52']), t = a * b * 10; 
        return { q: `Estimate the value of ${`{${x} × ${y}|${z}}`}.`, a: N(t * 2),
          x: [['halved', N(t / 2), 'This halves. Dividing by 0.5 asks how many halves there are, so it doubles.'], ['divided-by-5', N(t / 5), 'This divides by 5, not by 0.5.']],
          why: `${`{${a}0 × ${b}|0.5}`} = ${N(t)} ÷ 0.5 = ${N(t * 2)}.` };
      },
      'which-rounding': (r) => {
        const h = r.int(2, 9), t = r.pick([1, 2, 3, 4]), a = h * 100 + t * 10 + r.int(1, 4), b = r.int(5, 9), n = `0.0${b}${r.int(1, 4)}`;
        return { q: `Which calculation gives the best estimate for ${a} × ${n}, using 1 significant figure?`, a: `${h}00 × 0.0${b}`,
          x: [['one-decimal-place', `${h}00 × 0.1`, `${n} was rounded to 1 decimal place. Its first significant figure is the ${b}.`], ['two-significant-figures', `${h}${t}0 × 0.0${b}`, `${a} was rounded to 2 significant figures.`]],
          why: `To 1 significant figure, ${a} is ${h}00 and ${n} is 0.0${b}.` };
      },
      'divide': (r) => {
        const b = r.pick([2, 3, 4, 5]), k = r.int(2, 9), a = b * k; if (a > 9) return null;
        const x = String(a * 100 + r.pick([-14, -9, 7, 12, 23])), y = near(r, b);
        return { q: `Estimate ${x} ÷ ${y} by rounding each number to 1 significant figure.`, a: String(k * 10),
          x: [['lost-a-zero', String(k), `${a}00 ÷ ${b}0 is ${a}0 ÷ ${b}, not ${a} ÷ ${b}.`], ['extra-zero', String(k * 100), `This divides by ${b}, not by ${b}0.`]],
          why: `${a}00 ÷ ${b}0 = ${k * 10}.` };
      },
      'check-calculator': (r) => {
        const a = r.int(2, 9), b = r.int(2, 9), p = `0.${a}${r.int(1, 4)}`, q = b * 10 + r.int(1, 4), e = a * b, shown = F.round(+p * q * 10, 2); if (e < 10) return null;
        return { q: `${r.name()} says ${p} × ${q} = ${F.n(shown)}.\nWhat does an estimate tell you?`, a: `It is too big: the answer is about ${e}`,
          x: [['place-value-slip', `It is about right: the answer is about ${e * 10}`, `0.${a} × ${b}0 is ${e}, not ${e * 10}.`], ['multiplying-makes-bigger', `It is too small: the answer is more than ${b * 100}`, 'Multiplying by a number less than 1 makes the answer smaller.']],
          why: `0.${a} × ${b}0 = ${e}, so the answer given is about 10 times too big.` };
      },
      'too-big-or-too-small': (r) => {
        const a = r.int(2, 8), b = r.int(2, 8), up = r.chance(0.5), k = up ? [6, 7, 8, 9] : [1, 2, 3, 4], x = (up ? a - 1 : a) * 10 + r.pick(k), y = (up ? b - 1 : b) * 10 + r.pick(k); if (x < 11 || y < 11) return null;
        return { q: `${r.name()} estimates ${x} × ${y} by working out ${a}0 × ${b}0.\nHow does the estimate compare with the exact answer?`, a: up ? 'It is bigger' : 'It is smaller',
          x: [['wrong-direction', up ? 'It is smaller' : 'It is bigger', `Look at which way the numbers were rounded: ${x} went ${up ? 'up' : 'down'} to ${a}0 and ${y} went ${up ? 'up' : 'down'} to ${b}0.`], ['cannot-tell', 'You cannot tell', `Both numbers were rounded ${up ? 'up' : 'down'}, so you can tell without working it out.`]],
          why: `Both numbers were rounded ${up ? 'up' : 'down'}, so ${a}0 × ${b}0 is ${up ? 'bigger' : 'smaller'} than ${x} × ${y}.` };
      },
    },
    spot: {
      'halved': (r) => {
        const a = r.int(2, 9), b = r.int(2, 9), x = near(r, a), y = F.n(F.round(b + r.pick([-0.3, -0.2, -0.1, 0.1, 0.2, 0.3]), 1)), z = r.pick(['0.48', '0.49', '0.51', '0.52']), t = a * b * 10;
        return { q: `Estimate the value of {${x} × ${y}|${z}}.`, lines: [maybe(r, 'Round each number to 1 significant figure'), `{${a}0 × ${b}|0.5} = {${N(t)}|0.5}`, [`${N(t)} ÷ 0.5 = ${N(t / 2)}`], `Estimate: ${N(t / 2)}`], got: N(t / 2), a: N(t * 2),
          why: 'The number was halved. Dividing by 0.5 is the same as multiplying by 2.', fix: [`${N(t)} ÷ 0.5 = ${N(t * 2)}`, `Estimate: ${N(t * 2)}`] };
      },
      'rounded-to-zero': (r) => {
        const a = r.int(2, 9), x = near(r, a), b = r.int(2, 9), n = `0.0${b}${r.int(1, 4)}`, e = F.n(F.round(a * b * 0.1, 2)), conv = r.shuffle([`${x} rounds to ${a}0`, [`${n} rounds to 0`]]);
        return { q: `Estimate ${x} × ${n} by rounding each number to 1 significant figure.`, lines: [...conv, `${a}0 × 0 = 0`, maybe(r, 'Estimate: 0')], got: '0', a: e,
          why: `${n} was rounded to the nearest whole number. Its first significant figure is the ${b}, so it rounds to 0.0${b}.`, fix: [`${n} rounds to 0.0${b}`, `${a}0 × 0.0${b} = ${e}`] };
      },
      'wrong-zeros': (r) => {
        const a = r.int(2, 9), b = r.int(2, 9), x = String(a * 100 + r.pick([-23, -14, 12, 21, 34])), y = near(r, b), p = a * b;
        return { q: `Estimate ${x} × ${y} by rounding each number to 1 significant figure.`, lines: [maybe(r, `Rounded: ${a}00 × ${b}0`), `${a} × ${b} = ${p}`, [`${a}00 × ${b}0 = ${N(p * 100)}`], maybe(r, `Estimate: ${N(p * 100)}`)], got: N(p * 100), a: N(p * 1000),
          why: `${a}00 has 2 zeros and ${b}0 has 1 zero, so 3 zeros must be put back, not 2.`, fix: [`${a}00 × ${b}0 = ${N(p * 1000)}`] };
      },
      'two-significant-figures': (r) => {
        const a = r.int(2, 9), t = r.int(1, 4), b = r.int(2, 9), x = a * 100 + t * 10 + r.int(1, 4), y = near(r, b), conv = r.shuffle([`${y} rounds to ${b}0`, [`${x} rounds to ${a}${t}0`]]), g = (a * 100 + t * 10) * b * 10;
        return { q: `Estimate ${x} × ${y} by rounding each number to 1 significant figure.`, lines: [...conv, `${a}${t}0 × ${b}0 = ${N(g)}`], got: N(g), a: N(a * b * 1000),
          why: `${x} was rounded to 2 significant figures. To 1 significant figure it is ${a}00.`, fix: [`${x} rounds to ${a}00`, `${a}00 × ${b}0 = ${N(a * b * 1000)}`] };
      },
    },
  });
})();
