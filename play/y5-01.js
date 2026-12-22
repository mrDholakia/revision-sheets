/* Quick test and Spot the mistake · Year 5 · Unit 5.01 Place Value */
(function () {
  const { play, maybe } = RS;
  const M = RS.fmt.MINUS;
  /** whole number with commas, as in the notes: 4,060,305 and −7 */
  const c = (v) => (v < 0 ? M : '') + String(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  const w2 = (x) => (x < 20 ? ONES[x] : TENS[Math.floor(x / 10)] + (x % 10 ? '-' + ONES[x % 10] : ''));
  const w3 = (x) => { const h = Math.floor(x / 100), t = x % 100; if (!h) return w2(t); return ONES[h] + ' hundred' + (t ? ' and ' + w2(t) : ''); };
  const words = (v) => {
    const m = Math.floor(v / 1e6), th = Math.floor(v / 1000) % 1000, u = v % 1000;
    let s = m ? w3(m) + ' million' : '';
    if (th) s += (s ? ', ' : '') + w3(th) + ' thousand';
    if (u) s += (s ? (u < 100 ? ' and ' : ', ') : '') + w3(u);
    return s;
  };
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  const g3 = (x) => String(x).padStart(3, '0'); // a group of three digits: 040
  const PV = ['units', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands', 'millions'];
  const digitAt = (v, p) => Math.floor(v / 10 ** p) % 10;
  /** number with all different digits, nd digits long */
  const distinct = (r, nd) => { let ds; do { ds = r.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, nd); } while (ds[0] === 0); return +ds.join(''); };
  const rnd = (v, p) => Math.round(v / p) * p, down = (v, p) => Math.floor(v / p) * p;
  const PNAME = { 10: 'nearest 10', 100: 'nearest 100', 1000: 'nearest 1000', 10000: 'nearest 10,000', 100000: 'nearest 100,000', 1000000: 'nearest 1,000,000' };

  /* ---------- 5.01.01 Reading and writing big numbers ---------- */
  play('5.01.01', {
    quick: {
      'value-of-digit': (r) => {
        const nd = r.pick([6, 7]), N = distinct(r, nd), p = r.int(3, nd - 2), d = digitAt(N, p), up = r.chance(0.5); if (d === 0) return null;
        return { q: `What is the value of the ${d} in ${c(N)}?`, a: c(d * 10 ** p),
          x: [['digit-only', String(d), `${d} is the digit. Its value depends on the column it is in.`], ['one-column-out', c(d * 10 ** (up ? p + 1 : p - 1)), `That would be a ${d} in the ${PV[up ? p + 1 : p - 1]} column. Count the columns again from the right.`]],
          why: `The ${d} is in the ${PV[p]} column, so it is worth ${c(d * 10 ** p)}.` };
      },
      'words-to-figures': (r) => {
        const m = r.int(1, 9), t = r.int(1, 9), u = r.pick([r.int(1, 9), r.int(11, 99), r.int(101, 999)]), N = m * 1e6 + t * 10000 + u, hi = r.chance(0.5);
        return { q: `Which number is ${words(N)}?`, a: c(N),
          x: [['left-out-zeros', c(+`${m}${t * 10}${u}`), 'Some placeholder zeros are missing. The thousands and the units each need three digits.'],
            hi ? ['zero-in-wrong-place', c(m * 1e6 + t * 100000 + u), `This has ${t}00 thousands. ${cap(w2(t * 10))} thousand needs its zero at the front of the group: 0${t}0.`]
              : ['tens-digit-in-units-place', c(m * 1e6 + t * 1000 + u), `This has only ${t} thousand${t > 1 ? 's' : ''}. ${cap(w2(t * 10))} thousand is written 0${t}0 in the middle group.`]],
          why: `Write it in groups of three: ${m}, 0${t}0, ${g3(u)}. This is ${c(N)}.` };
      },
      'figures-to-words': (r) => {
        const m = r.int(1, 9), t = r.int(2, 9), u = r.pick([r.int(2, 9), r.int(11, 99), r.int(101, 999)]), k = r.shuffle([1, 10, 100]), f = (x) => words(m * 1e6 + t * x * 1000 + u);
        const say = { 1: `00${t}`, 10: `0${t}0`, 100: `${t}00` };
        return { q: `How do you say ${c(m * 1e6 + t * k[0] * 1000 + u)} in words?`, a: f(k[0]),
          x: [1, 2].map((i) => ['misread-as-' + { 1: 'thousands', 10: 'ten-thousands', 100: 'hundred-thousands' }[k[i]], f(k[i]), `The middle group is ${say[k[0]]}. ${cap(w3(t * k[i]))} thousand would be ${say[k[i]]}.`]),
          why: `Split into groups of three: ${m}, ${say[k[0]]}, ${g3(u)}. The middle group is ${w3(t * k[0])} thousand.` };
      },
      'biggest': (r) => {
        const m = r.int(1, 4), h = r.int(1, 7), a = m * 1e6 + h * 1e5 + r.int(1, 3) * 1e4 + r.int(100, 3999), b = m * 1e6 + (h - 1) * 1e5 + r.int(76, 98) * 1000 + r.int(600, 999), e = r.int(921, 989) * 1000 + r.int(100, 999);
        return { q: 'Which of these numbers is the biggest?', a: c(a),
          x: [['looked-at-later-digits', c(b), `Start with the biggest column. The millions are the same, so compare the hundred thousands: ${h} is more than ${h - 1}.`], ['looked-at-first-digit', c(e), 'This starts with 9, but it has fewer digits. It is less than 1 million.']],
          why: `${c(a)} has ${m} million and ${h} hundred thousand. That is more than the others.` };
      },
      'ascending': (r) => {
        const m = r.int(1, 9), d = r.not(1, 9, [m]), pats = [d * 1e5 + d, d * 1e5 + d * 100, d * 1e4 + d * 1000, d * 1e4 + d * 10, d * 1e5 + d * 1e4, d * 1000 + d * 100, d * 1e4 + d, d * 1e5 + d * 1000];
        const s = r.shuffle(pats).slice(0, 3).map((x) => m * 1e6 + x).sort((x, y) => x - y), L = (l) => l.map(c).join(';  ');
        const w = r.chance(0.5) ? [s[1], s[0], s[2]] : [s[0], s[2], s[1]], i = w[0] === s[0] ? 1 : 0;
        return { q: 'Which list is in **ascending** order?', a: L(s), form: true,
          x: [['descending', L(s.slice().reverse()), 'This list goes from biggest to smallest. That is descending order.'], ['column-mixed-up', L(w), `${c(w[i])} is bigger than ${c(w[i + 1])}. Compare the digits column by column from the left.`]],
          why: `Ascending means smallest first. All have ${m} million, so compare the hundred thousands next, then the ten thousands.` };
      },
      'more-than': (r) => {
        const N = distinct(r, 7), p = r.pick([4, 5]), more = r.chance(0.5), s = more ? 1 : -1, bad = (k) => [0, 9].includes(digitAt(N, k)); if (bad(p) || bad(p - 1) || bad(p + 1)) return null;
        return { q: `What is ${c(10 ** p)} ${more ? 'more' : 'less'} than ${c(N)}?`, a: c(N + s * 10 ** p),
          x: r.shuffle([['column-too-small', c(N + s * 10 ** (p - 1)), `This is ${10 ** (p - 1) === 1000 ? '1000' : c(10 ** (p - 1))} ${more ? 'more' : 'less'}. The wrong column was changed.`], ['column-too-big', c(N + s * 10 ** (p + 1)), `This is ${c(10 ** (p + 1))} ${more ? 'more' : 'less'}. The wrong column was changed.`],
            ['wrong-direction', c(N - s * 10 ** p), `This is ${c(10 ** p)} ${more ? 'less' : 'more'}. The question says ${more ? 'more' : 'less'}, so the number gets ${more ? 'bigger' : 'smaller'}.`]]).slice(0, 2),
          why: `Change the ${PV[p]} digit from ${digitAt(N, p)} to ${digitAt(N, p) + s}.` };
      },
    },
    spot: {
      'zero-in-wrong-place': (r) => {
        const m = r.int(1, 9), t = r.int(1, 9), u = r.pick([r.int(1, 9), r.int(11, 99), r.int(101, 999)]), N = m * 1e6 + t * 10000 + u, B = m * 1e6 + t * 1e5 + u;
        return { q: `Write ${words(N)} in figures.`, lines: [maybe(r, `Millions: ${m}`), [`Thousands: ${t}00`], `Units: ${g3(u)}`, `Answer: ${c(B)}`], got: c(B), a: c(N),
          why: `There are ${t * 10} thousands, not ${t}00. The zero goes in front to fill the group of three: 0${t}0.`, fix: [`${m}, 0${t}0, ${g3(u)}`, `Answer: ${c(N)}`] };
      },
      'left-out-zeros': (r) => {
        const m = r.int(2, 9), t = r.int(2, 9) * r.pick([1, 10]), u = r.int(2, 99), N = m * 1e6 + t * 1000 + u, B = +`${m}${t}${u}`;
        return { q: `Write ${words(N)} in figures.`, lines: [`Millions: ${m}`, `Thousands: ${t}`, `Units: ${u}`, [`Answer: ${c(B)}`]], got: c(B), a: c(N),
          why: 'The placeholder zeros are missing. The thousands and the units must each have three digits.', fix: [`${m}, ${g3(t)}, ${g3(u)}`, `Answer: ${c(N)}`] };
      },
      'wrong-column': (r) => {
        const N = distinct(r, 7), p = r.int(3, 5), d = digitAt(N, p), q = p + r.pick([-1, 1]); if (!d) return null;
        return { q: `What is the value of the ${d} in ${c(N)}?`, lines: [[`The ${d} is in the ${PV[q]} column`], `So it is worth ${c(d * 10 ** q)}`], got: c(d * 10 ** q), a: c(d * 10 ** p),
          why: `The column is wrong. Count from the right: units, tens, hundreds, thousands, and so on.`, fix: [`The ${d} is in the ${PV[p]} column`, `So it is worth ${c(d * 10 ** p)}`] };
      },
      'first-digit-only': (r) => {
        const a = r.int(6, 9), A = a * 1e5 + r.int(10000, 99999), b = r.int(1, 4), B = b * 1e6 + r.int(10000, 499999), two = r.shuffle([A, B]);
        return { q: `Which is bigger, ${c(two[0])} or ${c(two[1])}?`, lines: [maybe(r, 'Look at the first digits'), `${a} is more than ${b}`, [`So the number starting with ${a} is bigger`], `Answer: ${c(A)}`], got: c(A), a: c(B),
          why: `The first digits are in different columns. The ${b} is worth ${c(b * 1e6)} but the ${a} is only worth ${c(a * 1e5)}.`, fix: [`${c(B)} has 7 digits and ${c(A)} has 6 digits`, `Answer: ${c(B)}`] };
      },
      'misread-group': (r) => {
        const m = r.int(1, 9), t = r.int(1, 9), u = r.int(11, 99), N = m * 1e6 + t * 10000 + u, B = m * 1e6 + t * 1e5 + u;
        return { q: `Write ${c(N)} in words.`, lines: [`Split it: ${m}, 0${t}0, ${g3(u)}`, maybe(r, `${m} is ${w2(m)} million`), [`0${t}0 is ${w3(t * 100)} thousand`], `Answer: ${words(B)}`], got: words(B), a: words(N),
          why: `0${t}0 is ${t * 10}, not ${t}00.`, fix: [`0${t}0 is ${w3(t * 10)} thousand`, `Answer: ${words(N)}`] };
      },
      'ascending-meaning': (r) => {
        const asc = r.chance(0.5), m = r.int(1, 9), set = new Set(); while (set.size < 3) set.add(m * 1e6 + r.int(11, 99) * 10000 + r.int(1, 999));
        const it = [...set], up = it.slice().sort((x, y) => x - y), dn = up.slice().reverse(), L = (l) => l.map(c).join(';  ');
        const good = asc ? up : dn, bad = asc ? dn : up, w = asc ? 'Ascending' : 'Descending';
        return { q: `Write these in ${w.toLowerCase()} order.\n${L(it)}`, lines: [[`${w} means ${asc ? 'biggest' : 'smallest'} first`], maybe(r, `They all have ${m} million`), `Order: ${L(bad)}`], got: L(bad), a: L(good), form: true,
          why: `${w} means ${asc ? 'smallest first, going up' : 'biggest first, going down'}.`, fix: [`${w} means ${asc ? 'smallest' : 'biggest'} first`, `Order: ${L(good)}`] };
      },
    },
  });

  /* ---------- 5.01.02 Rounding big numbers ---------- */
  const PS = [1000, 10000, 100000], lg = (p) => Math.round(Math.log10(p));
  /** a 7-digit number with different digits, and what is needed to round it to the nearest P */
  const rounding = (r, up) => {
    const v = distinct(r, 7), P = r.pick(PS), k = lg(P), D = digitAt(v, k), e = digitAt(v, k - 1);
    return (e >= 5) !== up || D === 9 || D === 0 ? null : { v, P, k, D, e, R: rnd(v, P), col: PV[k], next: PV[k - 1] };
  };
  play('5.01.02', {
    quick: {
      'round-up': (r) => {
        const t = rounding(r, true); if (!t) return null; const { v, P, D, e, R, col, next } = t;
        return { q: `Round ${c(v)} to the ${PNAME[P]}.`, a: c(R),
          x: r.shuffle([['always-round-down', c(down(v, P)), `The ${next} digit is ${e}. That is 5 or more, so round up.`], ['kept-other-digits', c(v + P), `The ${D} went up to ${D + 1}, but every column after it must become 0.`],
            ['wrong-column', c(rnd(v, P * 10)), `This is rounded to the ${PNAME[P * 10]}.`]]).slice(0, 2),
          why: `Look at the ${next} digit. It is ${e}, so round up: the ${col} digit goes from ${D} to ${D + 1}.` };
      },
      'round-down': (r) => {
        const t = rounding(r, false); if (!t) return null; const { v, P, D, e, R, col, next } = t;
        return { q: `Round ${c(v)} to the ${PNAME[P]}.`, a: c(R),
          x: r.shuffle([['took-one-off', c(R - P), `Rounding down does not take 1 off. The ${D} stays as it is.`], ['rounded-up', c(R + P), `The ${next} digit is ${e}. That is 4 or less, so round down.`],
            ['wrong-column', c(rnd(v, P * 10)), `This is rounded to the ${PNAME[P * 10]}.`]]).slice(0, 2),
          why: `Look at the ${next} digit. It is ${e}, so round down: the ${col} digit stays as ${D}.` };
      },
      'which-digit': (r) => {
        const v = distinct(r, 7), P = r.pick(PS), k = lg(P);
        return { q: `You are rounding ${c(v)} to the ${PNAME[P]}. Which digit tells you to round up or down?`, a: `the ${digitAt(v, k - 1)}`,
          x: [['rounding-column', `the ${digitAt(v, k)}`, `This is the ${PV[k]} digit. It is the one that may change. Look one place to its right.`], ['last-digit', `the ${digitAt(v, 0)}`, `This is the units digit. It only decides when you round to the nearest 10.`]],
          why: `The ${PV[k]} digit is ${digitAt(v, k)}. Look at the one digit just to its right: ${digitAt(v, k - 1)}.` };
      },
      'through-nines': (r) => {
        const k = r.pick([2, 3, 4]), P = 10 ** k, head = { 2: r.int(121, 898), 3: r.int(12, 89), 4: r.int(1, 8) }[k]; if (head % 10 === 9) return null;
        const base = head * P * 100, v = base + 99 * P + Math.floor(P / 10) * r.int(5, 9) + r.int(0, P / 10 - 1);
        return { q: `Round ${c(v)} to the ${PNAME[P]}.`, a: c(base + 100 * P),
          x: [['always-round-down', c(base + 99 * P), `The ${PV[k - 1]} digit is ${digitAt(v, k - 1)}. That is 5 or more, so round up.`],
            r.chance(0.5) ? ['did-not-exchange', c(base + 90 * P), 'The 9 became 0, but the 1 was not carried into the next column. Rounding up must give a bigger number.']
              : ['kept-other-digits', c(v + P), `This adds ${c(P).replace('1,000', '1000')}, but every column after the ${PV[k]} column must become 0.`]],
          why: `The ${PV[k - 1]} digit is ${digitAt(v, k - 1)}, so round up. 99 goes up to 100, so the 9s become 0 and the next digit goes from ${head % 10} to ${head % 10 + 1}.` };
      },
      'which-rounds-to': (r) => {
        const P = r.pick([10000, 100000]), X = (r.int(2, 9) * 10 + r.int(1, 8)) * P, t = P / 10, bit = () => r.int(1, t / 100 - 1) * 100;
        const a = r.chance(0.5) ? X + r.int(1, 4) * t + bit() : X - r.int(2, 5) * t + bit();
        // two numbers that round up past X and two that round down below it: any two of the four are shown
        const up = (n, tag) => [tag, c(n), `The first digits match, but the next digit is ${digitAt(n, lg(t))}, so it rounds up to ${c(rnd(n, P))}.`];
        const dn = (n, tag) => [tag, c(n), `The ${PV[lg(t)]} digit is ${digitAt(n, lg(t))}, so this rounds down to ${c(rnd(n, P))}.`];
        return { q: `Which number is ${c(X)} when it is rounded to the ${PNAME[P]}?`, a: c(a),
          x: r.shuffle([up(X + 5 * t + bit(), 'five-rounds-down'), up(X + r.int(6, 8) * t + bit(), 'same-first-digits'), dn(X - r.int(8, 9) * t + bit(), 'rounded-wrong-way'), dn(X - r.int(6, 7) * t + bit(), 'just-below-halfway')]).slice(0, 2),
          why: `In ${c(a)} the ${PV[lg(t)]} digit is ${digitAt(a, lg(t))}, so it rounds ${a > X ? 'down' : 'up'} to ${c(X)}.` };
      },
      'nearest-100': (r) => {
        const v = r.int(100, 989) * 1000 + r.int(1, 8) * 100 + r.int(11, 89), R = rnd(v, 100), t = digitAt(v, 1); if (v % 10 === 0 || R % 1000 === 0 || rnd(v, 1000) === R || rnd(v, 10) === R) return null;
        return { q: `Round ${c(v)} to the nearest 100.`, a: c(R),
          x: r.shuffle([['rounded-wrong-way', c(t >= 5 ? R - 100 : R + 100), `The tens digit is ${t}. That is ${t >= 5 ? '5 or more, so round up' : '4 or less, so round down'}.`], ['wrong-column', c(rnd(v, 1000)), 'This is rounded to the nearest 1000.'],
            ['wrong-column-10', c(rnd(v, 10)), 'This is rounded to the nearest 10.']]).slice(0, 2),
          why: `The tens digit is ${digitAt(v, 1)}, so round ${digitAt(v, 1) >= 5 ? 'up' : 'down'}. The tens and units become 0.` };
      },
    },
    spot: {
      'used-last-digit': (r) => {
        const v = distinct(r, 7), P = r.pick(PS), k = lg(P), D = digitAt(v, k), e = digitAt(v, k - 1), l = v % 10; if ((e >= 5) === (l >= 5) || D === 9) return null;
        const B = e >= 5 ? down(v, P) : down(v, P) + P;
        return { q: `Round ${c(v)} to the ${PNAME[P]}.`, lines: [`The ${PV[k]} digit is ${D}`, [`The digit just to its right is ${l}`], maybe(r, `${l} is ${l >= 5 ? '5 or more' : '4 or less'}, so round ${l >= 5 ? 'up' : 'down'}`), `Answer: ${c(B)}`], got: c(B), a: c(rnd(v, P)),
          why: `${l} is the last digit. The digit just to the right of the ${D} is ${e}.`, fix: [`The digit just to the right of the ${D} is ${e}, so round ${e >= 5 ? 'up' : 'down'}`, `Answer: ${c(rnd(v, P))}`] };
      },
      'took-one-off': (r) => {
        const t = rounding(r, false); if (!t) return null; const { v, P, D, e, R, col } = t;
        return { q: `Round ${c(v)} to the ${PNAME[P]}.`, lines: [maybe(r, `The ${col} digit is ${D}`), `The next digit is ${e}, so round down`, [`The ${D} goes down to ${D - 1}`], `Answer: ${c(R - P)}`], got: c(R - P), a: c(R),
          why: `When you round down, the digit stays the same. The ${D} should stay as ${D}.`, fix: [`The ${D} stays as ${D} and the columns after it become 0`, `Answer: ${c(R)}`] };
      },
      'five-down': (r) => {
        const P = r.pick(PS), k = lg(P), head = r.int(1000000 / P, 9999999 / P, 0), v = head * P + 5 * P / 10 + r.int(1, P / 10 - 1); if (head % 10 === 9) return null;
        return { q: `Round ${c(v)} to the ${PNAME[P]}.`, lines: [maybe(r, `The ${PV[k]} digit is ${head % 10}`), `The ${PV[k - 1]} digit is 5`, ['5 means round down'], `Answer: ${c(head * P)}`], got: c(head * P), a: c(head * P + P),
          why: '5 or more means round up. 4 or less means round down.', fix: ['5 means round up', `Answer: ${c(head * P + P)}`] };
      },
      'rounded-twice': (r) => {
        const P = r.pick([10000, 100000]), k = lg(P), D = r.int(1, 8), n = r.int(5, 9), v = (r.int(1, 9) * 10 + D) * P + 4 * P / 10 + n * P / 100 + r.int(1, P / 100 - 1), R = down(v, P);
        return { q: `Round ${c(v)} to the ${PNAME[P]}.`, lines: [`The ${PV[k]} digit is ${D}`, maybe(r, `The digits after it are 4 and ${n}`), [`The ${n} turns the 4 into a 5`], '5 means round up', `Answer: ${c(R + P)}`], got: c(R + P), a: c(R),
          why: `The number was rounded twice. Look at only one digit of the original number: the 4.`, fix: [`The digit just to the right of the ${D} is 4, so round down`, `Answer: ${c(R)}`] };
      },
      'kept-other-digits': (r) => {
        const t = rounding(r, true); if (!t) return null; const { v, P, D, e, R, col } = t;
        return { q: `Round ${c(v)} to the ${PNAME[P]}.`, lines: [`The ${col} digit is ${D}`, `The next digit is ${e}, so round up`, maybe(r, `The ${D} goes up to ${D + 1}`), [`Answer: ${c(v + P)}`]], got: c(v + P), a: c(R),
          why: `Every column after the ${col} column must become 0.`, fix: [`The ${D} goes up to ${D + 1} and the columns after it become 0`, `Answer: ${c(R)}`] };
      },
      'wrong-column': (r) => {
        const v = distinct(r, 7), P = r.pick([10000, 100000]), k = lg(P), D = digitAt(v, k - 1), e = digitAt(v, k - 2), B = rnd(v, P / 10); if (D === 9 || B === rnd(v, P)) return null;
        return { q: `Round ${c(v)} to the ${PNAME[P]}.`, lines: [[`The ${PV[k]} digit is ${D}`], `The next digit is ${e}, so round ${e >= 5 ? 'up' : 'down'}`, maybe(r, 'The columns after it become 0'), `Answer: ${c(B)}`], got: c(B), a: c(rnd(v, P)),
          why: `The ${D} is in the ${PV[k - 1]} column. The ${PV[k]} digit is ${digitAt(v, k)}.`, fix: [`The ${PV[k]} digit is ${digitAt(v, k)}`, `The next digit is ${D}, so round ${D >= 5 ? 'up' : 'down'}`, `Answer: ${c(rnd(v, P))}`] };
      },
    },
  });

  /* ---------- 5.01.03 Negative numbers and zero ---------- */
  /** number line from lo to lo + 19, labelled in fives, with an arrow at v */
  const numberLine = (v, lo) => ({ w: 86, h: 20, alt: `A number line going up in ones. ${lo < -15 ? '−15, −10, −5 and 0' : '−10, −5, 0 and 5'} are labelled. An arrow points to one of the marks.`,
    draw: (d) => {
      const X = (n) => 5 + (n - lo) * 4;
      d.line(2, 12, 84, 12, { w: 0.4 });
      for (let n = lo; n <= lo + 19; n++) { const big = n % 5 === 0; d.line(X(n), big ? 10.2 : 11, X(n), big ? 13.8 : 13, { w: 0.3 }); if (big) d.text(c(n), X(n), 16.6, { size: 9 }); }
      d.line(X(v), 1.5, X(v), 7.5, { w: 0.5, color: d.col }); d.poly([[X(v), 10], [X(v) - 1.2, 7.2], [X(v) + 1.2, 7.2]], { fill: d.col, color: d.col });
    } });
  const run = (from, to) => { const s = [], k = to < from ? -1 : 1; for (let v = from; v !== to + k; v += k) s.push(c(v)); return s.join(', '); };
  play('5.01.03', {
    quick: {
      'smallest': (r) => {
        const a = r.int(8, 20), b = r.int(4, a - 3), p = r.int(1, b - 2), cold = r.chance(0.5);
        return { q: cold ? 'Which temperature is the coldest?' : 'Which number is the smallest?', a: c(-a) + (cold ? ' °C' : ''),
          x: [['ordered-negatives-backwards', c(-b) + (cold ? ' °C' : ''), `${c(-a)} is further left on the number line than ${c(-b)}, so ${c(-a)} is ${cold ? 'colder' : 'smaller'}.`], ['ignored-minus-sign', p + (cold ? ' °C' : ''), `${p} is above zero. Negative numbers are all less than zero.`]],
          why: `On a number line, numbers get smaller as you move left. ${c(-a)} is the furthest left.` };
      },
      'read-number-line': (r) => {
        const lo = r.pick([-17, -12]), m = r.pick(lo < -15 ? [-15, -10, -5] : [-10, -5]), k = r.int(1, 4), v = m + k;
        return { q: 'What number is the arrow pointing to?', diagram: numberLine(v, lo), a: c(v),
          x: [['counted-wrong-way', c(m - k), `The arrow is to the right of ${c(m)}, so the number is bigger than ${c(m)}.`], ['left-out-minus-sign', c(-v), 'The arrow is to the left of 0, so the number is negative.']],
          why: `Start at ${c(m)} and count on ${k}: ${run(m, v)}.` };
      },
      'count-on': (r) => {
        const a = r.int(2, 9), b = r.int(2, 8), k = a + b, off = r.chance(0.5);
        return { q: `Start at ${c(-a)} and count on ${k}. Where do you land?`, a: String(b),
          x: [['counted-back', c(-a - k), 'This counts back. Count on means move right, towards zero and past it.'], off ? ['counted-start-number', String(b - 1), `The first jump goes from ${c(-a)} to ${c(1 - a)}. Do not count ${c(-a)} as a jump.`] : ['missed-zero', String(b + 1), 'Zero was missed out. Going from −1 to 0 is one jump.']],
          why: `It takes ${a} jumps to get to 0. Then there are ${b} more, so you land on ${b}.` };
      },
      'count-back': (r) => {
        const a = r.int(2, 8), b = r.int(2, 8), k = a + b, temp = r.chance(0.5), u = temp ? ' °C' : '', off = r.chance(0.5); if (a === b) return null;
        return { q: temp ? `The temperature is ${a} °C. It falls by ${k} degrees. What is the temperature now?` : `Start at ${a} and count back ${k}. Where do you land?`, a: c(-b) + u,
          x: [['left-out-minus-sign', b + u, `${b} is above zero. Counting back ${k} from ${a} goes past zero.`], off ? ['counted-start-number', c(1 - b) + u, `The first step goes from ${a} to ${a - 1}. Do not count ${a} as a step.`] : ['missed-zero', c(-b - 1) + u, 'Zero was missed out. Going from 1 to 0 is one step, and from 0 to −1 is another.']],
          why: `${a} back to 0, then ${b} more below zero. That is ${c(-b)}.` };
      },
      'difference-across-zero': (r) => {
        const a = r.int(3, 12), b = r.int(2, 15); const lowOne = r.chance(0.5); if (a === b) return null;
        return { q: `At 6:00 am the temperature is ${c(-a)} °C. At 2:00 pm it is ${b} °C. By how many degrees has it risen?`, a: `${a + b} °C`,
          x: [['subtracted', `${Math.abs(a - b)} °C`, `This takes away ${Math.min(a, b)} from ${Math.max(a, b)}. The numbers are on different sides of zero, so add the two jumps.`], lowOne ? ['missed-zero', `${a + b - 1} °C`, 'This is one too few. From −1 to 0 is one jump, and from 0 to 1 is another.'] : ['counted-both-ends', `${a + b + 1} °C`, 'This is one too many. Count the jumps between the numbers, not the numbers.']],
          why: `${c(-a)} up to 0 is ${a}. 0 up to ${b} is ${b}. ${a} + ${b} = ${a + b}.` };
      },
      'difference-both-negative': (r) => {
        const a = r.int(8, 19), b = r.int(2, a - 3), lowOne = r.chance(0.5); if (a - b === b) return null;
        return { q: `One freezer is at ${c(-a)} °C. Another freezer is at ${c(-b)} °C. What is the difference in temperature?`, a: `${a - b} °C`,
          x: [['added', `${a + b} °C`, 'You add the jumps only when the numbers are on different sides of zero. These are both below zero.'], lowOne ? ['counted-numbers-between', `${a - b - 1} °C`, 'This is one too few. It counts the numbers in between. Count the jumps.'] : ['counted-both-ends', `${a - b + 1} °C`, 'This is one too many. Count the jumps between the numbers, not the numbers.']],
          why: `Both are below zero. From ${c(-a)} up to ${c(-b)} is ${a - b} jumps.` };
      },
      'sequence': (r) => {
        const s = r.int(3, 7), l = r.int(1, s - 1), next = l - s, off = r.chance(0.5); if (s - l === l) return null;
        return { q: `This sequence counts back in ${s}s.\n${[l + 2 * s, l + s, l].join(',  ')},  …\nWhat is the next number?`, a: c(next),
          x: [['left-out-minus-sign', String(-next), `The numbers are getting smaller, so the next one must be less than ${l}.`], off ? ['counted-start-number', c(next + 1), `The first step goes from ${l} to ${l - 1}. Do not count ${l} as a step.`] : ['missed-zero', c(next - 1), 'Zero was missed out. Going from 1 to 0 is one step, and from 0 to −1 is another.']],
          why: `Count back ${s} from ${l}: ${l} back to 0, then ${s - l} more below zero. That is ${c(next)}.` };
      },
    },
    spot: {
      'subtracted-jumps': (r) => {
        const a = r.int(3, 9), b = r.int(a + 2, 18);
        return { q: `The temperature rises from ${c(-a)} °C to ${b} °C. How many degrees is that?`, lines: [`From ${c(-a)} to 0 is ${a} degrees`, `From 0 to ${b} is ${b} degrees`, [`Total rise = ${b} − ${a}`], `= ${b - a} °C`], got: `${b - a} °C`, a: `${a + b} °C`,
          why: 'The jumps should be added, not subtracted. The temperature goes up to zero and then keeps going up.', fix: [`Total rise = ${a} + ${b}`, `= ${a + b} °C`] };
      },
      'negatives-in-wrong-order': (r) => {
        const a = r.int(7, 20), b = r.int(2, a - 3), p = r.int(1, 12), it = r.shuffle([-a, -b, 0, p]), L = (l) => l.map(c).join(',  ');
        return { q: `Write these in order, smallest first.\n${L(it)}`, lines: [maybe(r, 'Negative numbers are less than 0'), [`${c(-b)} is smaller than ${c(-a)}`], `0 is smaller than ${p}`, `Order: ${L([-b, -a, 0, p])}`], got: L([-b, -a, 0, p]), a: L([-a, -b, 0, p]), form: true,
          why: `${c(-a)} is further left on the number line, so it is smaller than ${c(-b)}.`, fix: [`${c(-a)} is smaller than ${c(-b)}`, `Order: ${L([-a, -b, 0, p])}`] };
      },
      'missed-zero': (r) => {
        const a = r.int(2, 4), b = r.int(2, 5), k = a + b, first = [...Array(a - 1).keys()].map((i) => a - 1 - i).concat(-1);
        return { q: `Start at ${a} and count back ${k}. Where do you land?`, lines: [[`First ${a} steps: ${first.map(c).join(', ')}`], `Next ${b} steps: ${run(-2, -1 - b)}`, `Land on ${c(-1 - b)}`], got: c(-1 - b), a: c(-b),
          why: 'Zero was missed out. After 1 comes 0, then −1.', fix: [`First ${a} steps: ${run(a - 1, 0)}`, `Next ${b} steps: ${run(-1, -b)}`, `Land on ${c(-b)}`] };
      },
      'added-jumps-left': (r) => {
        const a = r.int(2, 9), b = r.int(2, 8), k = a + b;
        return { q: `Start at ${c(-a)} and count on ${k}. Where do you land?`, lines: [`It takes ${a} jumps to get to 0`, [`Jumps left = ${k} + ${a} = ${k + a}`], `Land on ${k + a}`], got: String(k + a), a: String(b),
          why: `${a} of the ${k} jumps have been used, so take ${a} away from ${k}.`, fix: [`Jumps left = ${k} − ${a} = ${b}`, `Land on ${b}`] };
      },
      'both-below-zero': (r) => {
        const a = r.int(8, 19), b = r.int(2, a - 2);
        return { q: `Town A is at ${c(-a)} °C. Town B is at ${c(-b)} °C. What is the difference?`, lines: [[`${c(-a)} and ${c(-b)} are on different sides of 0`], maybe(r, 'So add the two jumps'), `${a} + ${b} = ${a + b}`, `Difference: ${a + b} °C`], got: `${a + b} °C`, a: `${a - b} °C`,
          why: 'Both numbers are negative, so they are on the same side of zero. Count from one to the other.', fix: [`Both are below 0: ${a} − ${b} = ${a - b}`, `Difference: ${a - b} °C`] };
      },
      'negative-jump': (r) => {
        const f = r.int(12, 20), k = r.int(21, 26), down1 = `From ${c(-f)} to 0 is ${c(-f)} degrees`;
        return { q: `A freezer is at ${c(-f)} °C. The kitchen is at ${k} °C. What is the difference?`, lines: [...r.shuffle([[down1], `From 0 to ${k} is ${k} degrees`]), `${c(-f)} + ${k} = ${k - f}`, `Difference: ${k - f} °C`], got: `${k - f} °C`, a: `${f + k} °C`,
          why: `The size of a jump is not negative. From ${c(-f)} up to 0 is ${f} degrees.`, fix: [`From ${c(-f)} to 0 is ${f} degrees`, `${f} + ${k} = ${f + k}`, `Difference: ${f + k} °C`] };
      },
    },
  });

  /* ---------- 5.01.04 Multiplying and dividing by 10, 100, 1000 ---------- */
  const T = [10, 100, 1000], places = (p) => (lg(p) === 1 ? '1 place' : lg(p) + ' places');
  play('5.01.04', {
    quick: {
      'keep-the-zero': (r) => {
        const a = r.int(1, 9), b = r.int(1, 9), x = a * 100 + b, P = r.pick([10, 100]), o = P === 100 && r.chance(0.5) ? 10 : P * 10;
        return { q: `Work out ${x} × ${P}.`, a: c(x * P),
          x: [['dropped-zero', c((a * 10 + b) * P), `This is ${a}${b} × ${P}. The 0 in ${x} is a placeholder and must stay.`], ['moved-wrong-places', c(x * o), `This is ${x} × ${o}. Count the zeros in ${P}.`]],
          why: `Move the digits ${places(P)} left and fill the empty column${P > 10 ? 's' : ''} with 0: ${c(x * P)}.` };
      },
      'divide': (r) => {
        const s = r.int(11, 99), P = r.pick([100, 1000]), z = P * 10; if (s % 10 === 0) return null;
        return { q: `Work out ${c(s * z)} ÷ ${P}.`, a: c(s * 10),
          x: r.shuffle([['took-off-every-zero', String(s), `Every zero was taken off. ÷ ${P} moves the digits only ${places(P)} right.`], ['one-place-short', c(s * 100), `This is ÷ ${P / 10}. Count the zeros in ${P}.`],
            ['wrong-direction', c(s * z * P), `This is × ${P}. Dividing moves the digits to the right, so the answer is smaller.`]].filter((o) => P === 100 || o[0] !== 'wrong-direction')).slice(0, 2),
          why: `Move the digits ${places(P)} right: ${c(s * z)} ÷ ${P} = ${c(s * 10)}.` };
      },
      'missing-number': (r) => {
        const P = r.pick([10, 100]), mult = r.chance(0.5), e = r.int(12, 99) * (mult ? P * 10 : 100), ans = mult ? e / P : e * P, slip = P === 10 ? 100 : 10; if (e % (mult ? P * 100 : 1000) === 0) return null;
        return { q: `Find the missing number.\n☐ ${mult ? '×' : '÷'} ${P} = ${c(e)}`, a: c(ans),
          x: [['did-not-use-inverse', c(mult ? e * P : e / P), mult ? `This is ${c(e)} × ${P}. Use the inverse of ×, which is ÷.` : `This is ${c(e)} ÷ ${P}. Use the inverse of ÷, which is ×.`], ['wrong-number-of-places', c(mult ? e / slip : e * slip), `The digits must move ${places(P)}, because ${P} has ${P === 10 ? '1 zero' : '2 zeros'}.`]],
          why: `Use the inverse: ${c(e)} ${mult ? '÷' : '×'} ${P} = ${c(ans)}.` };
      },
      'which-operation': (r) => {
        const P = r.pick([10, 100]), x = r.int(11, 99) * 10, up = r.chance(0.5), A = up ? x : x * P, B = up ? x * P : x, s = up ? '×' : '÷'; if (x % 100 === 0) return null;
        return { q: `What is missing?\n${c(A)} ☐ = ${c(B)}`, a: `${s} ${P}`,
          x: [['counted-all-zeros', `${s} ${P * 10}`, `This counts all the zeros in ${c(up ? B : A)}. Compare it with ${c(up ? A : B)}, which already has a zero.`], ['wrong-direction', `${up ? '÷' : '×'} ${P}`, `The number gets ${up ? 'bigger' : 'smaller'}, so it must be ${up ? 'multiplied' : 'divided'}.`]],
          why: `The digits move ${places(P)} to the ${up ? 'left' : 'right'}, so the number has been ${up ? 'multiplied' : 'divided'} by ${P}.` };
      },
      'two-steps-in-one': (r) => {
        const [p, q] = r.pick([[100, 10], [1000, 10], [1000, 100], [10, 100], [10, 1000], [100, 1000]]), first = r.chance(0.5), hi = p > q, z = hi ? p / q : q / p, s = first ? '×' : '÷', o = first ? '÷' : '×', res = hi ? s : o, opp = hi ? o : s, tot = p * q;
        return { q: `A number is ${s} ${p}, then ${o} ${q}.\nWhich single step does the same?`, a: `${res} ${z}`,
          x: [['added-all-the-zeros', `${res} ${c(tot).replace('1,000', '1000')}`, `The digits move one way and then back the other way, so do not add the places.`], ['wrong-direction', `${opp} ${z}`, `The bigger move is ${res} ${Math.max(p, q)}, so the number ends up ${res === '×' ? 'bigger' : 'smaller'}.`]],
          why: `The digits move ${places(p)} ${first ? 'left' : 'right'}, then ${places(q)} ${first ? 'right' : 'left'}. Altogether they move ${places(z)} ${res === '×' ? 'left' : 'right'}.` };
      },
      'value-after': (r) => {
        const P = r.pick([10, 100]);
        if (r.chance(0.5)) { // dividing: the digit is worth less
          const N = distinct(r, 3) * 100, p = r.int(3, 4), d = digitAt(N, p), was = d * 10 ** p; if (!d || !digitAt(N, 2)) return null;
          return { q: `${c(N)} is divided by ${P}. How much is the ${d} worth now?`, a: c(was / P),
            x: r.shuffle([['value-before', c(was), `That is what the ${d} was worth before dividing.`], ['wrong-direction', c(was * P), `This multiplies by ${P}. Dividing moves the digits to the right, so the ${d} is worth less.`],
              ['wrong-number-of-places', c(was / (P === 10 ? 100 : 10)), `The digits move ${places(P)}. Count the zeros in ${P}.`]]).slice(0, 2),
            why: `The ${d} was worth ${c(was)}. ${c(was)} ÷ ${P} = ${c(was / P)}.` };
        }
        const N = distinct(r, 4), p = r.int(1, 2), d = digitAt(N, p); if (!d) return null;
        return { q: `${c(N)} is multiplied by ${P}. How much is the ${d} worth now?`, a: c(d * 10 ** p * P),
          x: [['value-before', c(d * 10 ** p), `That is what the ${d} was worth before multiplying.`], ['wrong-number-of-places', c(d * 10 ** p * (P === 10 ? 100 : 10)), `The digits move ${places(P)}. Count the zeros in ${P}.`]],
          why: `The ${d} was worth ${d * 10 ** p}. ${d * 10 ** p} × ${P} = ${c(d * 10 ** p * P)}.` };
      },
    },
    spot: {
      'dropped-zero': (r) => {
        const a = r.int(1, 9), b = r.int(1, 9), x = a * 100 + b, P = r.pick(T), B = (a * 10 + b) * P;
        return { q: `Work out ${x} × ${P}.`, lines: [maybe(r, `${P} has ${lg(P)} zero${lg(P) > 1 ? 's' : ''}`), `× ${P} moves the digits ${places(P)} left`, [`${x} × ${P} = ${c(B)}`]], got: c(B), a: c(x * P),
          why: `The 0 in ${x} was dropped. It is a placeholder, so it must stay between the ${a} and the ${b}.`, fix: [`${x} × ${P} = ${c(x * P)}`] };
      },
      'wrong-number-of-places': (r) => {
        const x = r.int(12, 999), P = r.pick([100, 1000]), up = r.chance(0.5); if (x % 10 === 0) return null;
        const s = up ? '×' : '÷', A = up ? x : x * 1000, right = up ? x * P : A / P, B = up ? right / 10 : right * 10;
        return { q: `Work out ${c(A)} ${s} ${P}.`, lines: [[`${s} ${P} moves the digits ${places(P / 10)} ${up ? 'left' : 'right'}`], `${c(A)} ${s} ${P} = ${c(B)}`], got: c(B), a: c(right),
          why: `${P} has ${lg(P)} zeros, so the digits move ${places(P)}.`, fix: [`${s} ${P} moves the digits ${places(P)} ${up ? 'left' : 'right'}`, `${c(A)} ${s} ${P} = ${c(right)}`] };
      },
      'did-not-use-inverse': (r) => {
        const n = r.int(12, 99) * 10, P = r.pick([10, 100]), E = n * P;
        return { q: `Find the missing number.\n☐ × ${P} = ${c(E)}`, lines: [maybe(r, 'Work out ☐'), [`☐ = ${c(E)} × ${P}`], `☐ = ${c(E * P)}`], got: c(E * P), a: c(n),
          why: `To undo × ${P}, use the inverse, which is ÷ ${P}.`, fix: [`☐ = ${c(E)} ÷ ${P}`, `☐ = ${c(n)}`] };
      },
      'took-off-every-zero': (r) => {
        const s = r.int(11, 99), P = r.pick([10, 100]), k = r.pick([10, 100]), A = s * P * k; if (s % 10 === 0) return null;
        return { q: `Work out ${c(A)} ÷ ${P}.`, lines: [`÷ ${P} moves the digits ${places(P)} right`, maybe(r, 'The answer will be smaller'), [`${c(A)} ÷ ${P} = ${s}`]], got: String(s), a: c(s * k),
          why: `All the zeros were taken off. The digits only move ${places(P)}.`, fix: [`${c(A)} ÷ ${P} = ${c(s * k)}`] };
      },
      'second-step-wrong': (r) => {
        const s = r.int(11, 99), P = r.pick([10, 100]), A = s * P * 10, Q = 1000, v = s * 10; if (s % 10 === 0) return null;
        return { q: `Work out ${c(A)} ÷ ${P}, then × ${Q}.`, lines: [`${c(A)} ÷ ${P} = ${v}`, [`${v} × ${Q} = ${c(v * 100)}`], `Answer: ${c(v * 100)}`], got: c(v * 100), a: c(v * Q),
          why: `× ${Q} moves the digits 3 places left. ${v} already has a zero, and that zero moves too.`, fix: [`${v} × ${Q} = ${c(v * Q)}`, `Answer: ${c(v * Q)}`] };
      },
      'undo-the-wrong-way': (r) => {
        const s = r.int(11, 99), up = r.chance(0.5); if (s % 10 === 0) return null; // × 10 then ÷ 100, or ÷ 100 then × 10
        const e = up ? s * 10 : s * 1000, mid = up ? e * 100 : e / 10, bad = up ? mid * 10 : mid / 100, ans = up ? mid / 10 : mid * 100;
        const u1 = up ? 'Undo ÷ 100' : 'Undo × 10', u2 = up ? 'Undo × 10' : 'Undo ÷ 100';
        return { q: `A number is ${up ? '× 10, then ÷ 100' : '÷ 100, then × 10'}. The answer is ${c(e)}. What was the number?`, lines: [maybe(r, 'Work backwards'), `${u1}: ${c(e)} ${up ? '× 100' : '÷ 10'} = ${c(mid)}`, [`${u2}: ${c(mid)} ${up ? '× 10' : '÷ 100'} = ${c(bad)}`], `The number was ${c(bad)}`], got: c(bad), a: c(ans),
          why: `To undo ${up ? '× 10, divide by 10' : '÷ 100, multiply by 100'}.`, fix: [`${u2}: ${c(mid)} ${up ? '÷ 10' : '× 100'} = ${c(ans)}`, `The number was ${c(ans)}`] };
      },
    },
  });

  /* ---------- 5.01.05 Roman numerals ---------- */
  const ROM = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  const roman = (v) => { let s = ''; for (const [n, t] of ROM) while (v >= n) { s += t; v -= n; } return s; };
  const split = (v) => [1000, 100, 10, 1].map((p) => (Math.floor(v / p) % 10) * p).filter(Boolean);
  const partsTo = (v) => split(v).map((x) => `${x} = ${roman(x)}`), partsFrom = (v) => split(v).map((x) => `${roman(x)} = ${x}`);
  play('5.01.05', {
    quick: {
      'smaller-before-bigger': (r) => {
        const t = r.pick([40, 90]), u = r.pick([1, 2, 3, 5, 6, 7, 8]), h = r.int(0, 3) * 100, v = h + t + u, other = 130 - t;
        return { q: `What number is ${roman(v)}?`, a: String(v),
          x: [['added-instead', String(h + t + 20 + u), `X comes before a bigger symbol, so take it away: ${roman(t)} is ${t}, not ${t + 20}.`], ['mixed-up-L-and-C', String(h + other + u), `L is 50 and C is 100, so ${roman(t)} is ${t}.`]],
          why: `${partsFrom(v).join(', ')}. Add them: ${v}.` };
      },
      'mixed-up-symbols': (r) => {
        const x = r.int(0, 3) * 10, u = r.pick([1, 2, 3, 5, 6, 7, 8]), v = 550 + x + u;
        return { q: `What number is ${roman(v)}?`, a: String(v),
          x: [['mixed-up-D-and-C', String(v - 400), 'This uses D as 100. D is 500 and C is 100.'], ['mixed-up-L-and-C', String(v + 50), 'This uses L as 100. L is 50 and C is 100.']],
          why: `D = 500 and L = 50. The symbols go from biggest to smallest, so add: ${split(v).join(' + ')} = ${v}.` };
      },
      'write-49-or-99': (r) => {
        const n = r.pick([49, 99]), h = r.pick([0, 0, 100, 200, 300, 500, 600, 700]), v = h + n, H = h ? roman(h) : '';
        return { q: `Write ${v} in Roman numerals.`, a: roman(v),
          x: [['took-I-from-L-or-C', H + (n === 49 ? 'IL' : 'IC'), `You can only take I away from V or X. Split ${n} into ${n - 9} and 9.`], ['four-in-a-row', H + (n === 49 ? 'XXXXIX' : 'LXXXXIX'), 'The same symbol is never written more than three times in a row.']],
          why: `${partsTo(v).join(', ')}. Put them together: ${roman(v)}.` };
      },
      'write-400-or-900': (r) => {
        const big = r.pick([400, 900]), t = r.pick([10, 20, 30, 50, 60, 70, 80]), u = r.pick([0, 1, 2, 3, 5, 6]), v = big + t + u, tail = roman(t + u);
        return { q: `Write ${v} in Roman numerals.`, a: roman(v),
          x: [['wrong-way-round', (big === 400 ? 'DC' : 'MC') + tail, `${big === 400 ? 'DC is 500 + 100 = 600' : 'MC is 1000 + 100 = 1100'}. To take 100 away, put C first.`], ['four-in-a-row', (big === 400 ? 'CCCC' : 'DCCCC') + tail, 'The same symbol is never written more than three times in a row.']],
          why: `${partsTo(v).join(', ')}. Put them together: ${roman(v)}.` };
      },
      'biggest': (r) => {
        const [hi, lo, longs, up, dn] = r.pick([[60, 40, [27, 28, 37, 38], '50 + 10', '50 − 10'], [110, 90, [73, 77, 78, 83, 87, 88], '100 + 10', '100 − 10'], [600, 400, [337, 338, 378, 383, 388], '500 + 100', '500 − 100']]), L = r.pick(longs), b = r.chance(0.5) ? r.int(1, 3) : 0;
        return { q: 'Which of these is the biggest number?', a: roman(hi + b),
          x: [['longest-is-biggest', roman(L), `This has the most symbols, but it is only ${L}. The value of each symbol matters, not how many there are.`], ['ignored-order', roman(lo + b), `The smaller symbol comes first, so it is taken away: ${roman(lo)} = ${dn} = ${lo}.`]],
          why: `${roman(hi)} = ${up} = ${hi}${b ? `, so ${roman(hi + b)} = ${hi + b}` : ''}. That is the biggest.` };
      },
      'year': (r) => {
        const t = r.pick([40, 90]), u = r.int(0, 9), y = 1900 + t + u;
        return { q: `A stone on a building says ${roman(y)}. What year is this?`, a: String(y),
          x: r.shuffle([['added-C-to-M', String(y + 200), 'C comes before M, so take it away: CM = 900, not 1100.'], ['added-X', String(y + 20), `X comes before ${t === 40 ? 'L' : 'C'}, so take it away: ${roman(t)} = ${t}, not ${t + 20}.`],
            ['mixed-up-L-and-C', String(y + (t === 40 ? 50 : -50)), `L is 50 and C is 100, so ${roman(t)} is ${t}.`]]).slice(0, 2),
          why: `${partsFrom(y).join(', ')}. Add them: ${y}.` };
      },
    },
    spot: {
      'four-in-a-row': (r) => {
        const h = r.int(1, 8) * 100, u = r.int(1, 8), v = h + 40 + u, B = roman(h) + 'XXXX' + roman(u); if (h === 400 || u === 4) return null;
        return { q: `Write ${v} in Roman numerals.`, lines: [`${h} = ${roman(h)}`, ['40 = XXXX'], `${u} = ${roman(u)}`, `Answer: ${B}`], got: B, a: roman(v),
          why: 'The same symbol is never written more than three times in a row. 40 is 10 less than 50.', fix: ['40 = XL', `Answer: ${roman(v)}`] };
      },
      'took-I-from-C': (r) => {
        const n = r.pick([49, 99]), h = r.int(1, 8) * 100, s = n === 49 ? 'IL' : 'IC', B = roman(h) + s; if (h === 400) return null;
        return { q: `Write ${h + n} in Roman numerals.`, lines: [`${h} = ${roman(h)}`, maybe(r, `${n} is 1 less than ${n + 1}`), [`${n} = ${s}`], `Answer: ${B}`], got: B, a: roman(h + n),
          why: `You can only take I away from V or X. Write the tens and the units separately.`, fix: [`${n - 9} = ${roman(n - 9)} and 9 = IX`, `Answer: ${roman(h + n)}`] };
      },
      'wrong-way-round': (r) => {
        const [n, bad] = r.pick([[400, 'DC'], [900, 'MC']]), t = r.pick([10, 20, 30, 50, 60, 70, 80]), u = r.int(1, 8), v = n + t + u, B = bad + roman(t + u);
        return { q: `Write ${v} in Roman numerals.`, lines: [[`${n} = ${bad}`], `${t} = ${roman(t)}`, `${u} = ${roman(u)}`, `Answer: ${B}`], got: B, a: roman(v),
          why: `${bad} means ${n + 100} + 100, which is ${n + 200}. To take 100 away, put C first.`, fix: [`${n} = ${roman(n)}`, `Answer: ${roman(v)}`] };
      },
      'added-instead': (r) => {
        const t = r.pick([40, 90]), h = r.int(1, 3) * 100, u = r.int(1, 8), v = h + t + u, big = t + 10;
        return { q: `What number is ${roman(v)}?`, lines: [maybe(r, `${roman(h)} = ${h}`), [`${roman(t)} = 10 + ${big} = ${t + 20}`], `${roman(u)} = ${u}`, `Answer: ${v + 20}`], got: String(v + 20), a: String(v),
          why: `X is before a bigger symbol, so take it away. ${roman(t)} = ${big} − 10.`, fix: [`${roman(t)} = ${big} − 10 = ${t}`, `${h} + ${t} + ${u} = ${v}`] };
      },
      'wrong-symbol-value': (r) => {
        const D = r.chance(0.5), rest = r.int(11, 38), v = (D ? 500 : 50) + rest, B = 100 + rest, s = D ? 'D' : 'L';
        if (rest % 10 === 0) return null;
        return { q: `What number is ${roman(v)}?`, lines: [[`${s} = 100`], `${roman(rest)} = ${rest}`, `Answer: 100 + ${rest} = ${B}`], got: String(B), a: String(v),
          why: `${s} is ${D ? 500 : 50}. C is the symbol for 100.`, fix: [`${s} = ${D ? 500 : 50}`, `${D ? 500 : 50} + ${rest} = ${v}`] };
      },
      'units-read-wrong': (r) => {
        const u = r.pick([4, 9]), bad = u === 4 ? 6 : 11, d = r.pick([40, 90, 60, 70, 80]), y = 1900 + d + u;
        return { q: `What year is ${roman(y)}?`, lines: ['M = 1000 and CM = 900', `${roman(d)} = ${d}`, [`${roman(u)} = ${bad}`], `Year: ${1900 + d + bad}`], got: String(1900 + d + bad), a: String(y),
          why: `I is before a bigger symbol, so take it away. ${roman(u)} is ${u} and ${roman(bad)} is ${bad}.`, fix: [`${roman(u)} = ${u}`, `Year: 1000 + 900 + ${d} + ${u} = ${y}`] };
      },
    },
  });

  /* ---------- 5.01.06 Solving place value problems ---------- */
  /** the smaller digit taken from the bigger one in every column */
  const noExchange = (a, b) => { let s = 0; for (let p = 1; p <= a; p *= 10) s += Math.abs((Math.floor(a / p) % 10) - (Math.floor(b / p) % 10)) * p; return s; };
  const PLACE = ['stadium', 'concert arena', 'cricket ground'];
  const seats = (r) => { const C = r.int(30, 80) * 1000 + r.int(1, 99) * 10, A = C - r.int(120, 600) * 10 - r.int(1, 9); return { C, A, E: C - A }; };
  /** five different digits with a zero, and the smallest number they make */
  const digitSet = (r) => { const d = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4).sort((x, y) => x - y); return { d, small: `${d[0]}0${d[1]}${d[2]}${d[3]}`, big: `${d[3]}${d[2]}${d[1]}${d[0]}0` }; };
  const comma = (s) => s.slice(0, 2) + ',' + s.slice(2);
  play('5.01.06', {
    quick: {
      'above-and-below-sea-level': (r) => {
        const h = r.int(120, 480) * 10, d = r.int(2, 9) * 10 + 5;
        return { q: `A hill top is ${c(h)} m above sea level. A cave is ${d} m below sea level. What is the difference in height?`, a: `${c(h + d)} m`,
          x: [['subtracted', `${c(h - d)} m`, 'The hill top and the cave are on different sides of sea level, so add the two distances.'], ['stopped-at-sea-level', `${c(h)} m`, `This goes from the hill top to sea level. The cave is ${d} m further down.`]],
          why: `Hill top down to sea level is ${c(h)} m. Sea level down to the cave is ${d} m. ${c(h)} + ${d} = ${c(h + d)}.` };
      },
      'empty-seats': (r) => {
        const { C, A, E } = seats(r), n = noExchange(C, A); if (n === E) return null;
        return { q: `A ${r.pick(PLACE)} has ${c(C)} seats. ${c(A)} people come and sit down. How many seats are empty?`, a: c(E),
          x: [['added', c(C + A), 'This adds the two numbers. There cannot be more empty seats than seats.'], ['smaller-from-bigger-digit', c(n), 'In some columns the digits were taken away the wrong way round. When the top digit is smaller, exchange.']],
          why: `${c(C)} − ${c(A)} = ${c(E)}. Check: ${c(A)} + ${c(E)} = ${c(C)}.` };
      },
      'newspaper': (r) => {
        const v = r.int(21, 89) * 1000 + r.int(510, 989), P = 1000; if (v % 10000 > 9000 || rnd(v, 10000) === rnd(v, 1000)) return null;
        return { q: `${c(v)} people watch a match. A newspaper rounds this to the nearest 1000. What number does it print?`, a: c(rnd(v, P)),
          x: [['always-round-down', c(down(v, P)), `The hundreds digit is ${digitAt(v, 2)}. That is 5 or more, so round up.`], ['wrong-column', c(rnd(v, 10000)), 'This is rounded to the nearest 10,000.']],
          why: `The hundreds digit is ${digitAt(v, 2)}, so round up to ${c(rnd(v, P))}.` };
      },
      'smallest-number': (r) => {
        const { d, small } = digitSet(r);
        return { q: `Use each of these digits once:  ${r.shuffle([0, ...d]).join(',  ')}\nWhat is the smallest 5-digit number you can make?`, a: comma(small),
          x: [['started-with-zero', comma(`0${d.join('')}`), 'A number does not start with 0. This is really a 4-digit number.'], ['zero-at-the-end', comma(`${d.join('')}0`), 'The 0 should go in the biggest column it can, to keep the number small.']],
          why: `It cannot start with 0, so start with ${d[0]}. Then put 0, then the other digits from smallest to biggest.` };
      },
      'boxes': (r) => {
        const P = r.pick([100, 1000]), n = r.int(12, 98), T = n * P * (P === 100 ? 10 : 1), a = T / P, [thing, box] = r.pick([['paper clips', 'box'], ['sheets of paper', 'pack'], ['beads', 'bag']]); if (n % 10 === 0) return null;
        const o = P === 100 ? 1000 : 100;
        return { q: `A shop has ${c(T)} ${thing}. It puts ${P} in each ${box}. How many ${box === 'box' ? 'boxes' : box + 's'} does it fill?`, a: c(a),
          x: [['multiplied', c(T * P), `This multiplies. There cannot be more ${box === 'box' ? 'boxes' : box + 's'} than ${thing}, so divide.`], ['wrong-number-of-places', c(T / o), `This is ÷ ${o}. Count the zeros in ${P}.`]],
          why: `Share into groups of ${P}: ${c(T)} ÷ ${P} = ${c(a)}.` };
      },
    },
    spot: {
      'subtracted-across-sea-level': (r) => {
        const h = r.int(12, 48) * 100, d = r.int(2, 9) * 10;
        return { q: `A hill top is ${c(h)} m above sea level. A cave is ${d} m below sea level. What is the difference in height?`, lines: [maybe(r, `Hill top to sea level: ${c(h)} m`), maybe(r, `Sea level to cave: ${d} m`), [`Difference = ${c(h)} − ${d}`], `= ${c(h - d)} m`], got: `${c(h - d)} m`, a: `${c(h + d)} m`,
          why: 'The hill top and the cave are on different sides of sea level, so add the two distances.', fix: [`Difference = ${c(h)} + ${d}`, `= ${c(h + d)} m`] };
      },
      'rounded-the-wrong-way': (r) => {
        const { C, A, E } = seats(r), e = Math.floor(E / 10) % 10; if (e < 5 || Math.floor(E / 100) % 10 === 9) return null;
        return { q: `A ${r.pick(PLACE)} has ${c(C)} seats. ${c(A)} people come. How many seats are empty? Round to the nearest 100.`, lines: [`Empty seats = ${c(C)} − ${c(A)}`, `= ${c(E)}`, maybe(r, `The tens digit is ${e}`), [`${c(E)} rounds to ${c(down(E, 100))}`]], got: c(down(E, 100)), a: c(rnd(E, 100)),
          why: `The tens digit is ${e}. That is 5 or more, so round up.`, fix: [`${c(E)} rounds up to ${c(rnd(E, 100))}`] };
      },
      'zero-first': (r) => {
        const { d, small } = digitSet(r), bad = comma(`0${d.join('')}`);
        return { q: `Use each of the digits  ${r.shuffle([0, ...d]).join(',  ')}  once. Make the smallest 5-digit number.`, lines: [maybe(r, `Smallest to biggest: 0, ${d.join(', ')}`), ['A 5-digit number can start with 0'], `Answer: ${bad}`], got: bad, a: comma(small),
          why: `With 0 at the front it is only a 4-digit number. Start with the smallest digit that is not 0.`, fix: [`Start with ${d[0]}, then 0, then ${d.slice(1).join(', ')}`, `Answer: ${comma(small)}`] };
      },
      'added-seats': (r) => {
        const { C, A, E } = seats(r);
        return { q: `A ${r.pick(PLACE)} has ${c(C)} seats. ${c(A)} people come and sit down. How many seats are empty?`, lines: [[`Empty seats = ${c(C)} + ${c(A)}`], `= ${c(C + A)}`, maybe(r, `So ${c(C + A)} seats are empty`)], got: c(C + A), a: c(E),
          why: 'The wrong operation was used. Take away the seats that people are sitting in.', fix: [`Empty seats = ${c(C)} − ${c(A)}`, `= ${c(E)}`] };
      },
      'too-many-places': (r) => {
        const P = r.pick([100, 1000]), n = r.int(12, 98), T = n * P * 10; if (n % 10 === 0) return null;
        return { q: `A shop has ${c(T)} beads. It puts ${P} in each bag. How many bags does it fill?`, lines: [`Bags = ${c(T)} ÷ ${P}`, [`${c(T)} ÷ ${P} = ${n}`], maybe(r, `Check: ${n} is less than ${c(T)}`), `Answer: ${n} bags`], got: `${n} bags`, a: `${n * 10} bags`,
          why: `Every zero was taken off. ÷ ${P} moves the digits only ${places(P)} right.`, fix: [`${c(T)} ÷ ${P} = ${n * 10}`, `Answer: ${n * 10} bags`] };
      },
    },
  });
})();
