/* Quick test and Spot the mistake · Year 6 · Unit 6.04 Introducing Algebra */
(function () {
  const { play, maybe } = RS;
  const LET = ['n', 'x', 't', 'y'];
  const raw = (a, b) => `{${a}|${b}}`;
  /** function machine: input → [box] → [box] → output. Long words get more room at the ends */
  function mach(ops, inp, out) {
    const long = String(inp).length > 3 || String(out).length > 3, w = long ? 88 : 78, lab = long ? 17 : 12, arr = 6, k = ops.length;
    return { w, h: 14, alt: `Function machine: ${inp}, then ${ops.join(', then ')}, then ${out}`,
      draw: (d) => {
        const bw = (w - 2 * lab - (k + 1) * arr) / k, y = 7;
        const arrow = (x) => { d.line(x + 0.6, y, x + arr - 0.6, y); d.poly([[x + arr - 0.6, y], [x + arr - 2.2, y - 1], [x + arr - 2.2, y + 1]], { fill: [40, 40, 40], w: 0.2 }); };
        d.text(String(inp), lab / 2, y, { size: 10, bold: true });
        let x = lab;
        for (const op of ops) { arrow(x); x += arr; d.poly([[x, 1], [x + bw, 1], [x + bw, 13], [x, 13]]); d.text(op, x + bw / 2, y, { size: 10 }); x += bw; }
        arrow(x); d.text(String(out), x + arr + lab / 2, y, { size: 10, bold: true });
      } };
  }

  /* ---------- 6.04.01 Using letters for numbers ---------- */
  const ITEMS = [['pencil', 'pencils', 'p'], ['banana', 'bananas', 'b'], ['sticker', 'stickers', 's'], ['card', 'cards', 'c'], ['mint', 'mints', 'm']];
  play('6.04.01', {
    quick: {
      'less-than': (r) => {
        const L = r.pick(LET), a = r.int(3, 15);
        return { q: `Which expression means "${a} less than ${L}"?`, a: `${L} − ${a}`,
          x: [['subtracted-the-wrong-way', `${a} − ${L}`, `This is ${L} less than ${a}. Start with ${L}, then take away ${a}.`], ['added', `${L} + ${a}`, `This is ${a} **more** than ${L}.`]],
          why: `Start with ${L} and take away ${a}: ${L} − ${a}.` };
      },
      'divided-by': (r) => {
        const L = r.pick(LET), d = r.int(2, 9);
        return { q: `Which expression means "${L} divided by ${d}"?`, a: raw(L, d),
          x: [['divided-the-wrong-way', raw(d, L), `This is ${d} divided by ${L}. The number being divided goes on top.`], r.chance(0.5) ? ['multiplied', `${d}${L}`, `${d}${L} means ${d} × ${L}.`] : ['subtracted', `${L} − ${d}`, `This is ${L} take away ${d}.`]],
          why: `${L} ÷ ${d} is written as ${raw(L, d)}.` };
      },
      'hidden-times': (r) => {
        const L = r.pick(LET), k = r.int(2, 9);
        return { q: `What does ${k}${L} mean?`, a: `${k} × ${L}`,
          x: [['added', `${k} + ${L}`, `${k} more than ${L} is written ${L} + ${k}.`], ['read-as-digits', `${k}0 + ${L}`, `${L} is not a digit. When a number is next to a letter, they are multiplied.`]],
          why: `A number written next to a letter means multiply: ${k}${L} = ${k} × ${L}.` };
      },
      'like-terms': (r) => {
        const L = r.pick(LET), p = r.int(2, 7), q = r.int(2, 7), c = r.int(2, 9), s = r.int(1, 6); if (p * q === p + q || (p + q + c + s - p * q) * 13 === (c + s) * 10) return null;
        return { q: `Simplify ${p}${L} + ${c} + ${q}${L} + ${s}`, a: `${p + q}${L} + ${c + s}`,
          x: [['added-unlike-terms', `${p + q + c + s}${L}`, `${c} and ${s} are not ${L} terms, so they cannot be added to the ${L} terms.`], ['multiplied', `${p * q}${L} + ${c + s}`, `${p} and ${q} were multiplied. ${p}${L} + ${q}${L} means add: ${p + q}${L}.`]],
          why: `The ${L} terms make ${p}${L} + ${q}${L} = ${p + q}${L}. The numbers make ${c} + ${s} = ${c + s}.` };
      },
      'letter-on-its-own': (r) => {
        const L = r.pick(LET), k = r.int(2, 9), m = r.chance(0.5);
        return { q: `Simplify ${k}${L} ${m ? '−' : '+'} ${L}`, a: `${m ? (k === 2 ? '' : k - 1) : k + 1}${L}`,
          x: [m ? ['took-the-letter-away', String(k), `Taking away ${L} does not remove the letter. It leaves ${k === 2 ? `one ${L}` : `${k - 1} lots of ${L}`}.`] : ['ignored-the-letter', `${k}${L}`, `The ${L} on its own counts as 1${L}. It was not added.`], ['squared-the-letter', `${m ? (k === 2 ? '' : k - 1) : k + 1}${L}^2`, `${L}^2 means ${L} × ${L}. Here the terms are ${m ? 'subtracted' : 'added'}, not multiplied.`]],
          why: `${L} is the same as 1${L}, so ${k}${L} ${m ? '−' : '+'} 1${L} = ${m ? (k === 2 ? `1${L} = ` : k - 1) : k + 1}${L}.` };
      },
      'cost-expression': (r) => {
        const [one, many, L] = r.pick(ITEMS), k = r.int(2, 9), c = 5 * r.int(2, 9);
        return { q: `A ${one} costs ${L} pence. A rubber costs ${c} pence.\nWhat is the cost, in pence, of ${k} ${many} and 1 rubber?`, a: `${k}${L} + ${c}`,
          x: [['added-unlike-terms', `${k + c}${L}`, `This is the cost of ${k + c} ${many}. The rubber does not cost ${L} pence.`], ['multiplied-the-wrong-price', `${L} + ${k * c}`, `This is the cost of 1 ${one} and ${k} rubbers.`]],
          why: `${k} ${many} cost ${k} × ${L} = ${k}${L} pence. Then add ${c} pence for the rubber.` };
      },
      'older-or-times': (r) => {
        const nm = r.name(), k = r.int(2, 4), t = r.chance(0.5), wd = ['', '', 'twice', 'three times', 'four times'][k], L = r.pick(['y', 'n', 'x']), y = `${k} years older than ${nm}`, z = `${wd} as old as ${nm}`;
        return { q: `${nm} is ${L} years old. ${t ? `Mum is ${z}` : `A friend is ${y}`}.\nWhich expression gives ${t ? 'Mum’s' : 'the friend’s'} age?`, a: t ? `${k}${L}` : `${L} + ${k}`,
          x: [t ? ['added', `${L} + ${k}`, `This is ${y}. "${wd[0].toUpperCase() + wd.slice(1)}" means multiply by ${k}.`] : ['multiplied', `${k}${L}`, `This is ${z}. "Older than" means add.`], t ? ['divided', raw(L, k), `This makes Mum younger than ${nm}.`] : ['subtracted', `${L} − ${k}`, `This is ${k} years younger than ${nm}.`]],
          why: t ? `"${wd[0].toUpperCase() + wd.slice(1)}" means × ${k}, and ${k} × ${L} is written ${k}${L}.` : `"${k} years older" means add ${k} to ${nm}’s age: ${L} + ${k}.` };
      },
    },
    spot: {
      'added-unlike-terms': (r) => {
        const L = r.pick(LET), p = r.int(2, 7), q = r.int(2, 7), c = r.int(2, 9);
        return { q: `Simplify ${p}${L} + ${c} + ${q}${L}`, lines: [maybe(r, `Collect the ${L} terms first`), `${p}${L} + ${q}${L} = ${p + q}${L}`, [`${p + q}${L} + ${c} = ${p + q + c}${L}`]], got: `${p + q + c}${L}`, a: `${p + q}${L} + ${c}`,
          why: `${c} is a number, not ${c}${L}, so it cannot be added to ${p + q}${L}.`, fix: [`Answer: ${p + q}${L} + ${c}`, 'This cannot be made any simpler'] };
      },
      'subtracted-the-wrong-way': (r) => {
        const L = r.pick(LET), a = r.int(3, 15);
        return { q: `Write an expression for "${a} less than ${L}".`, lines: ['"Less than" here means subtract', [`Start with ${a} and take away ${L}`], `Answer: ${a} − ${L}`], got: `${a} − ${L}`, a: `${L} − ${a}`,
          why: `"${a} less than ${L}" starts with ${L}. For example, ${a} less than 20 is 20 − ${a}.`, fix: [`Start with ${L} and take away ${a}`, `Answer: ${L} − ${a}`] };
      },
      'read-as-digits': (r) => {
        const [one, many, L] = r.pick(ITEMS), k = r.int(2, 6), v = r.int(12, 25); if (v % 10 === 0) return null;
        return { q: `One ${one} costs ${L} pence, so ${k} ${many} cost ${k}${L} pence. Find the cost when ${L} = ${v}.`, lines: r.chance(0.6) ? [[`${k}${L} means write ${k} and then ${v}`], `Cost: ${k}${v} pence`] : [`Put ${v} in place of ${L}`, [`${k}${L} = ${k}${v}`], `Cost: ${k}${v} pence`], got: `${k}${v} pence`, a: `${k * v} pence`,
          why: `${k}${L} means ${k} × ${L}. It does not mean the digits side by side.`, fix: [`${k}${L} = ${k} × ${v}`, `Cost: ${k * v} pence`] };
      },
      'power-not-times': (r) => {
        const [shape, k] = r.pick([['square', 4], ['regular pentagon', 5], ['regular hexagon', 6], ['equilateral triangle', 3]]), L = r.pick(LET), sum = Array(k).fill(L).join(' + ');
        return { q: `Each side of ${shape[0] === 'e' ? 'an' : 'a'} ${shape} is ${L} cm. Write its perimeter.`, lines: [`It has ${k} equal sides`, maybe(r, `Perimeter = ${sum}`), [`${sum} = ${L}^${k}`]], got: `${L}^${k}`, a: `${k}${L}`,
          why: `${L}^${k} means ${Array(k).fill(L).join(' × ')}. Here the sides are added, not multiplied.`, fix: [`${sum} = ${k}${L}`, `Perimeter: ${k}${L} cm`] };
      },
      'ignored-the-single-letter': (r) => {
        const L = r.pick(LET), k = r.int(2, 9), c = r.int(2, 9);
        return { q: `Simplify ${k}${L} + ${L} + ${c}`, lines: [maybe(r, `Collect the ${L} terms`), [`${L} has no number, so it counts as 0`], `The ${L} terms make ${k}${L}`, `Answer: ${k}${L} + ${c}`], got: `${k}${L} + ${c}`, a: `${k + 1}${L} + ${c}`,
          why: `${L} on its own is 1 lot of ${L}, so it counts as 1.`, fix: [`${L} = 1${L}, so ${k}${L} + ${L} = ${k + 1}${L}`, `Answer: ${k + 1}${L} + ${c}`] };
      },
      'fixed-cost-every-time': (r) => {
        const f = 10 * r.int(15, 30), k = 10 * r.int(3, 9);
        return { q: `A taxi costs ${f}p to get in, plus ${k}p for each mile. Write the cost, in pence, of m miles.`, lines: r.chance(0.5) ? [[`Every mile costs ${f} + ${k} = ${f + k} pence`], `Answer: ${f + k}m`] : [`Each mile costs ${k}p, and ${f}p is paid to get in`, [`So every mile costs ${f} + ${k} = ${f + k} pence`], `Answer: ${f + k}m`], got: `${f + k}m`, a: `${k}m + ${f}`,
          why: `The ${f}p is paid only once, not for every mile.`, fix: [`m miles cost ${k} × m = ${k}m pence`, `Answer: ${k}m + ${f}`] };
      },
    },
  });

  /* ---------- 6.04.02 Function machines ---------- */
  play('6.04.02', {
    quick: {
      'times-then-add': (r) => {
        const m = r.int(2, 6), c = r.int(2, 9), i = r.int(3, 12), plus = r.chance(0.6), s = plus ? c : -c, sg = plus ? '+' : '−'; if (i + s < 1 || (plus && m === c)) return null;
        return { q: 'What is the output?', diagram: mach([`× ${m}`, `${sg} ${c}`], i, '?'), a: String(m * i + s),
          x: [['wrong-order', String((i + s) * m), `This does ${sg} ${c} first. Follow the arrows: × ${m} comes first.`], ['missed-the-second-box', String(m * i), `This is only ${i} × ${m}. Do the ${sg} ${c} box as well.`]],
          why: `Go in order: ${i} × ${m} = ${m * i}, then ${m * i} ${sg} ${c} = ${m * i + s}.` };
      },
      'add-then-times': (r) => {
        const m = r.int(2, 6), c = r.int(2, 9), i = r.int(2, 12);
        return { q: 'What is the output?', diagram: mach([`+ ${c}`, `× ${m}`], i, '?'), a: String((i + c) * m),
          x: [['wrong-order', String(i * m + c), `This does × ${m} first. Follow the arrows: + ${c} comes first.`], ['missed-the-second-box', String(i + c), `This is only ${i} + ${c}. Do the × ${m} box as well.`]],
          why: `Go in order: ${i} + ${c} = ${i + c}, then ${i + c} × ${m} = ${(i + c) * m}.` };
      },
      'letter-times-then-add': (r) => {
        const L = r.pick(LET), m = r.int(2, 9), c = r.int(2, 9), plus = r.chance(0.5), sg = plus ? '+' : '−'; if (!plus && m <= c) return null;
        return { q: 'What is the output?', diagram: mach([`× ${m}`, `${sg} ${c}`], L, '?'), a: `${m}${L} ${sg} ${c}`,
          x: [['wrong-order', `${m}(${L} ${sg} ${c})`, `This does ${sg} ${c} first. The × ${m} box comes first.`], ['joined-unlike-terms', plus ? `${m + c}${L}` : `${m - c === 1 ? '' : m - c}${L}`, `${c} has no ${L}, so it cannot be ${plus ? 'added to' : 'taken from'} ${m}${L} like this.`]],
          why: `${L} × ${m} is ${m}${L}. Then ${sg} ${c} gives ${m}${L} ${sg} ${c}.` };
      },
      'letter-divide-first': (r) => {
        const L = r.pick(LET), d = r.int(2, 9), c = r.int(1, 9), sg = r.pick(['+', '−']);
        return { q: 'What is the output?', diagram: mach([`÷ ${d}`, `${sg} ${c}`], L, '?'), a: `${raw(L, d)} ${sg} ${c}`,
          x: [['wrong-order', raw(`${L} ${sg} ${c}`, d), `Here ${sg} ${c} is done first and then all of it is divided by ${d}.`], ['divided-the-wrong-way', `${raw(d, L)} ${sg} ${c}`, `${raw(d, L)} means ${d} ÷ ${L}. The machine does ${L} ÷ ${d}.`]],
          why: `${L} ÷ ${d} is ${raw(L, d)}. Then ${sg} ${c} gives ${raw(L, d)} ${sg} ${c}.` };
      },
      'needs-brackets': (r) => {
        const L = r.pick(LET), m = r.int(2, 9), c = r.int(2, 9), sg = r.pick(['+', '−']);
        return { q: 'What is the output?', diagram: mach([`${sg} ${c}`, `× ${m}`], L, '?'), a: `(${L} ${sg} ${c}) × ${m}`,
          x: r.chance(0.5) ? [['missed-the-brackets', `${L} ${sg} ${c} × ${m}`, `Without brackets, only the ${c} is multiplied by ${m}.`], ['wrong-order', `(${L} × ${m}) ${sg} ${c}`, `This does × ${m} first. The ${sg} ${c} box comes first.`]]
            : [['brackets-in-wrong-place', `${L} ${sg} (${c} × ${m})`, `Here only the ${c} is multiplied by ${m}. The brackets must go round ${L} ${sg} ${c}.`], ['wrong-order', `${L} × ${m} ${sg} ${c}`, `This does × ${m} first. The ${sg} ${c} box comes first.`]],
          why: `After the first box you have ${L} ${sg} ${c}. All of it is multiplied by ${m}, so it needs brackets.` };
      },
      'missing-number': (r) => {
        const i = r.int(2, 8), j = r.int(1, 2), s = i * j, m = r.int(3, 10), minus = r.chance(0.5), out = m * i + (minus ? -s : s); if (m - 2 * j < 1 || s < 2 || (minus && out < 1)) return null;
        const sg = minus ? '−' : '+', un = minus ? '+' : '−';
        return { q: 'Which number is missing from the first box?', diagram: mach(['× ?', `${sg} ${s}`], i, out), a: String(m),
          x: [['missed-the-second-box', String(out / i), `${i} × ${out / i} is already ${out}. The ${sg} ${s} box still has to be done.`], ['did-not-use-the-inverse', String(minus ? m - 2 * j : m + 2 * j), `This comes from ${out} ${sg} ${s}. To undo ${sg} ${s}, use ${un} ${s}.`]],
          why: `Undo the second box: ${out} ${un} ${s} = ${m * i}. Then ${m * i} ÷ ${i} = ${m}.` };
      },
    },
    spot: {
      'wrong-order': (r) => {
        const m = r.int(2, 6), c = r.int(2, 9), i = r.int(2, 9);
        return { q: 'What is the output?', diagram: mach([`+ ${c}`, `× ${m}`], i, '?'), lines: r.chance(0.5) ? [[`The first box to do is × ${m}`], `${i} × ${m} = ${i * m}`, `Output: ${i * m} + ${c} = ${i * m + c}`] : ['There are two boxes to do', [`The first step is ${i} × ${m} = ${i * m}`], `Output: ${i * m} + ${c} = ${i * m + c}`], got: String(i * m + c), a: String((i + c) * m),
          why: `In a function machine, follow the arrows. The + ${c} box comes first.`, fix: [`${i} + ${c} = ${i + c}`, `Output: ${i + c} × ${m} = ${(i + c) * m}`] };
      },
      'started-again': (r) => {
        const m = r.int(2, 6), c = r.int(2, 9), i = r.int(3, 12); if (m === c) return null;
        return { q: 'What is the output?', diagram: mach([`× ${m}`, `+ ${c}`], i, '?'), lines: [maybe(r, 'There are two boxes to do'), `First box: ${i} × ${m} = ${m * i}`, [`The second box also starts with ${i}`], `Output: ${i} + ${c} = ${i + c}`], got: String(i + c), a: String(m * i + c),
          why: `The second box uses the answer from the first box, not the input.`, fix: [`The second box starts with ${m * i}`, `Output: ${m * i} + ${c} = ${m * i + c}`] };
      },
      'joined-unlike-terms': (r) => {
        const L = r.pick(LET), m = r.int(2, 9), c = r.int(2, 9);
        return { q: `The input is ${L}. What is the output?`, diagram: mach([`× ${m}`, `+ ${c}`], L, '?'), lines: [maybe(r, 'There are two boxes to do'), `After the first box: ${m}${L}`, [`${m}${L} + ${c} = ${m + c}${L}`], `Output: ${m + c}${L}`], got: `${m + c}${L}`, a: `${m}${L} + ${c}`,
          why: `${m}${L} and ${c} are not like terms, so they cannot be joined.`, fix: [`Leave it as ${m}${L} + ${c}`, `Output: ${m}${L} + ${c}`] };
      },
      'only-the-letter-multiplied': (r) => {
        const L = r.pick(LET), m = r.int(2, 9), c = r.int(2, 9);
        return { q: `The input is ${L}. What is the output?`, diagram: mach([`+ ${c}`, `× ${m}`], L, '?'), lines: [`After the first box: ${L} + ${c}`, r.chance(0.5) ? ['The second box multiplies only the letter'] : [`${L} + ${c}, then × ${m}, gives ${m}${L} + ${c}`], `Output: ${m}${L} + ${c}`], got: `${m}${L} + ${c}`, a: `(${L} + ${c}) × ${m}`,
          why: `All of ${L} + ${c} is multiplied by ${m}, so it needs brackets.`, fix: [`The second box multiplies all of ${L} + ${c}`, `Output: (${L} + ${c}) × ${m}`] };
      },
      'divided-the-wrong-way': (r) => {
        const L = r.pick(LET), d = r.int(2, 9), c = r.int(1, 9);
        return { q: `The input is ${L}. What is the output?`, diagram: mach([`÷ ${d}`, `− ${c}`], L, '?'), lines: [[`${L} ÷ ${d} is written ${raw(d, L)}`], `Then do − ${c}`, `Output: ${raw(d, L)} − ${c}`], got: `${raw(d, L)} − ${c}`, a: `${raw(L, d)} − ${c}`,
          why: `The number being divided goes on top. ${raw(d, L)} means ${d} ÷ ${L}.`, fix: [`${L} ÷ ${d} is written ${raw(L, d)}`, `Output: ${raw(L, d)} − ${c}`] };
      },
      'missed-the-second-box': (r) => {
        const i = r.int(2, 8), j = r.int(1, 2), s = i * j, m = r.int(3, 10), out = m * i - s; if (m - j < 2 || s < 2) return null;
        return { q: 'Find the number missing from the first box.', diagram: mach(['× ?', `− ${s}`], i, out), lines: r.chance(0.6) ? [[`${i} × the missing number = ${out}`], `${out} ÷ ${i} = ${m - j}`, `Missing number: ${m - j}`] : ['Work backwards from the output', [`${i} × the missing number = ${out}`], `${out} ÷ ${i} = ${m - j}`, `Missing number: ${m - j}`], got: String(m - j), a: String(m),
          why: `${out} is the output after − ${s}. Undo the − ${s} first.`, fix: [`${out} + ${s} = ${m * i}`, `${m * i} ÷ ${i} = ${m}`] };
      },
    },
  });

  /* ---------- 6.04.03 Working backwards with inverse operations ---------- */
  const INV = { '+': '−', '−': '+', '×': '÷', '÷': '×' };
  play('6.04.03', {
    quick: {
      'undo-two-steps': (r) => {
        const o1 = r.pick(['×', '÷']), o2 = r.pick(['+', '−']), k = r.int(2, 9), c = r.int(1, 12), first = r.chance(0.7); if (k === c) return null;
        const [p, kp, q, kq] = first ? [o1, k, o2, c] : [o2, c, o1, k];
        return { q: `A function machine does ${p} ${kp}, then ${q} ${kq}.\nWhich steps work backwards from the output to the input?`, a: `${INV[q]} ${kq}, then ${INV[p]} ${kp}`,
          x: [['wrong-order', `${INV[p]} ${kp}, then ${INV[q]} ${kq}`, `The inverses are right, but the last step, ${q} ${kq}, must be undone first.`], ['did-not-use-the-inverse', `${q} ${kq}, then ${p} ${kp}`, `The order is right, but these are the same operations. Use the inverse of each one.`]],
          why: `Undo the last step first: ${q} ${kq} is undone by ${INV[q]} ${kq}. Then ${p} ${kp} is undone by ${INV[p]} ${kp}.` };
      },
      'undo-times-then-add': (r) => {
        const m = r.int(2, 6), j = r.int(1, 2), a = m * j, x = r.int(2, 12), out = m * x + a; if (a < 2) return null;
        return { q: 'What is the input?', diagram: mach([`× ${m}`, `+ ${a}`], '?', out), a: String(x),
          x: [['did-not-use-the-inverse', String(x + 2 * j), `This comes from ${out} + ${a}. To undo + ${a}, subtract ${a}.`], x + j - a > 0 && r.chance(0.5) ? ['wrong-order', String(x + j - a), `This does ÷ ${m} first, then − ${a}. Undo the last box, + ${a}, first.`] : ['missed-a-step', String(x + j), `This is only ${out} ÷ ${m}. The + ${a} box was not undone.`]],
          why: `${out} − ${a} = ${m * x}, then ${m * x} ÷ ${m} = ${x}. Check: ${x} × ${m} + ${a} = ${out}.` };
      },
      'undo-divide-then-add': (r) => {
        const d = r.int(2, 5), t = r.int(2, 9), a = r.int(2, 9), out = t + a;
        return { q: 'What is the input?', diagram: mach([`÷ ${d}`, `+ ${a}`], '?', out), a: String(d * t),
          x: [['wrong-order', String(out * d - a), `This does × ${d} first, then − ${a}. Undo the last box, + ${a}, first.`], t % d ? ['missed-a-step', String(t), `This is only ${out} − ${a}. The ÷ ${d} box was not undone.`] : ['did-not-use-the-inverse', String(t / d), `This comes from ${t} ÷ ${d}. To undo ÷ ${d}, multiply by ${d}.`]],
          why: `${out} − ${a} = ${t}, then ${t} × ${d} = ${d * t}. Check: ${d * t} ÷ ${d} + ${a} = ${out}.` };
      },
      'think-of-a-number': (r) => {
        const m = r.int(2, 9), j = r.int(1, 2), s = m * j, x = r.int(5, 12), out = m * x - s;
        return { q: `I think of a number, multiply it by ${m} and subtract ${s}. The answer is ${out}.\nWhat was my number?`, a: String(x),
          x: [['did-not-use-the-inverse', String(x - 2 * j), `This comes from ${out} − ${s}. To undo "subtract ${s}", add ${s}.`], r.chance(0.5) ? ['wrong-order', String(x - j + s), `This does ÷ ${m} first, then + ${s}. Undo the last step, "subtract ${s}", first.`] : ['missed-a-step', String(x - j), `This is only ${out} ÷ ${m}. The "subtract ${s}" was not undone.`]],
          why: `${out} + ${s} = ${m * x}, then ${m * x} ÷ ${m} = ${x}. Check: ${x} × ${m} − ${s} = ${out}.` };
      },
      'add-or-subtract-first': (r) => {
        const m = r.int(2, 6), j = r.int(1, 3), s = m * j, t = r.int(2, 9), plus = r.chance(0.5), z = plus ? t : t + s, out = plus ? (z + s) * m : t * m; if (s > 9 || s < 2) return null;
        const v = out / m, right = plus ? v - s : v + s, wrong = plus ? v - j : v + j, w = plus ? 'add' : 'subtract', u = plus ? '−' : '+';
        return { q: `I think of a number, ${w} ${s}, then multiply by ${m}. The answer is ${out}.\nWhat was my number?`, a: String(right),
          x: [['wrong-order', String(wrong), `This does ${u} ${s} first, then ÷ ${m}. Undo the last step, "multiply by ${m}", first.`], ['missed-a-step', String(v), `This is only ${out} ÷ ${m}. The "${w} ${s}" was not undone.`]],
          why: `Undo the last step first: ${out} ÷ ${m} = ${v}, then ${v} ${u} ${s} = ${right}.` };
      },
      'three-boxes': (r) => {
        const a = r.int(2, 6), m = r.int(2, 5), d = r.pick([2, 3, 4, 5]), x = r.int(3, 15), y = m * (x + a), out = y / d; if (m === d || y % d) return null;
        return { q: 'What is the input?', diagram: mach([`+ ${a}`, `× ${m}`, `÷ ${d}`], '?', out), a: String(x),
          x: [['missed-a-step', String(x + a), `Two boxes have been undone. The + ${a} box still has to be undone.`], ['did-not-use-the-inverse', String(x + 2 * a), `The last step here was + ${a}. To undo + ${a}, subtract ${a}.`]],
          why: `Work from right to left: ${out} × ${d} = ${y}, ${y} ÷ ${m} = ${x + a}, ${x + a} − ${a} = ${x}.` };
      },
    },
    spot: {
      'undid-the-first-step-first': (r) => {
        const m = r.int(2, 4), j = r.int(1, 3), a = m * j, x = r.int(a, 14), out = m * x + a, g = x + j - a; if (g < 1 || a < 2 || g === x) return null;
        return { q: `I think of a number, multiply it by ${m} and add ${a}. The answer is ${out}. What was my number?`, lines: r.chance(0.6) ? [[`The first thing to undo is "multiply by ${m}"`], `${out} ÷ ${m} = ${x + j}`, `${x + j} − ${a} = ${g}`] : ['Use the inverse of each step', [`The first thing to undo is "multiply by ${m}"`], `${out} ÷ ${m} = ${x + j}`, `${x + j} − ${a} = ${g}`], got: String(g), a: String(x),
          why: `Undo the last step first. The last step was "add ${a}".`, fix: [`${out} − ${a} = ${m * x}`, `${m * x} ÷ ${m} = ${x}`] };
      },
      'same-operation': (r) => {
        const m = r.int(2, 9), j = r.int(1, 2), s = m * j, x = r.int(6, 12), out = m * x - s;
        return { q: 'Find the input.', diagram: mach([`× ${m}`, `− ${s}`], '?', out), lines: [maybe(r, 'Work from right to left'), [`To undo − ${s}, subtract ${s}`], `${out} − ${s} = ${out - s}`, `${out - s} ÷ ${m} = ${x - 2 * j}`], got: String(x - 2 * j), a: String(x),
          why: `The inverse of subtracting is adding. To undo − ${s}, add ${s}.`, fix: [`${out} + ${s} = ${m * x}`, `${m * x} ÷ ${m} = ${x}`] };
      },
      'divided-again': (r) => {
        const d = r.int(2, 4), k = r.int(2, 4), t = d * k, a = r.int(2, 9), out = t + a;
        return { q: `I think of a number, divide it by ${d} and add ${a}. The answer is ${out}. What was my number?`, lines: [`Undo "add ${a}": ${out} − ${a} = ${t}`, [`To undo "divide by ${d}", divide by ${d}`], `${t} ÷ ${d} = ${k}`], got: String(k), a: String(t * d),
          why: `The inverse of dividing is multiplying.`, fix: [`To undo "divide by ${d}", multiply by ${d}`, `${t} × ${d} = ${t * d}`] };
      },
      'went-forwards': (r) => {
        const m = r.int(2, 5), a = r.int(2, 9), x = r.int(2, 9), out = m * x + a;
        return { q: 'Find the input.', diagram: mach([`× ${m}`, `+ ${a}`], '?', out), lines: [[`${out} goes in at the start of the machine`], `${out} × ${m} = ${out * m}`, `${out * m} + ${a} = ${out * m + a}`], got: String(out * m + a), a: String(x),
          why: `${out} is the output, so it is at the end. Work backwards to find the input.`, fix: [`${out} − ${a} = ${m * x}`, `${m * x} ÷ ${m} = ${x}`] };
      },
      'stopped-too-soon': (r) => {
        const m = r.int(2, 9), a = r.int(2, 9), x = r.int(2, 12), out = m * x + a;
        return { q: `I think of a number, multiply it by ${m} and add ${a}. The answer is ${out}. What was my number?`, lines: [maybe(r, 'Undo the last step first'), `${out} − ${a} = ${m * x}`, [`Both steps are undone, so the number is ${m * x}`]], got: String(m * x), a: String(x),
          why: `Only "add ${a}" has been undone. "Multiply by ${m}" must be undone as well.`, fix: [`${m * x} ÷ ${m} = ${x}`, `Check: ${x} × ${m} + ${a} = ${out}`] };
      },
    },
  });

  /* ---------- 6.04.04 Balancing equations ---------- */
  const inv = (sg) => (sg === '+' ? '−' : '+');
  /** level scale: k bags and one weight on the left, one weight on the right */
  const scales = (k, c, tot) => ({ w: 86, h: 38, alt: `Balanced scale: ${k} bags and ${c} kg on the left, ${tot} kg on the right`,
    draw: (d) => {
      const pan = 20, bag = (x) => { d.poly([[x, pan], [x - 0.8, pan - 8], [x + 2.8, pan - 10], [x + 5.8, pan - 10], [x + 9.4, pan - 8], [x + 8.6, pan]], { fill: [240, 226, 200], w: 0.35 }); d.text('?', x + 4.3, pan - 4.6, { size: 10, bold: true }); };
      const kg = (x, bw, t) => { d.poly([[x, pan], [x, pan - 9], [x + bw, pan - 9], [x + bw, pan]], { fill: [222, 228, 236], w: 0.35 }); d.text(t, x + bw / 2, pan - 4.5, { size: 9 }); };
      const x0 = 3 + (3 - k) * 5.5; for (let i = 0; i < k; i++) bag(x0 + i * 11);
      kg(x0 + k * 11, 13, `${c} kg`); kg(62, 16, `${tot} kg`);
      d.line(1, pan, 51, pan, { w: 0.7 }); d.line(57, pan, 83, pan, { w: 0.7 });
      d.line(26, pan, 26, pan + 5, { w: 0.4 }); d.line(70, pan, 70, pan + 5, { w: 0.4 }); d.line(26, pan + 5, 70, pan + 5, { w: 0.7 });
      d.poly([[48, pan + 5], [42, pan + 15], [54, pan + 15]], { fill: [150, 160, 172], w: 0.35 });
    } });
  play('6.04.04', {
    quick: {
      'missing-number': (r) => {
        const e = r.int(3, 15), b = r.int(3, 15), k = r.int(2, 9), plus = r.chance(0.5), S = e + b, T = plus ? S - k : S + k, sg = plus ? '+' : '−', other = T - e; if (T < e + 1 || other === b || S === b) return null;
        return { q: `Find the missing number.\n${e} + ☐ = ${T} ${sg} ${k}`, a: String(b),
          x: [['stopped-at-the-first-number', String(other), `This makes the left side ${T}. It must equal ${T} ${sg} ${k} = ${S}.`], ['found-one-side-only', String(S), `This is ${T} ${sg} ${k}. The left side is ${e} + ☐, so subtract ${e}.`]],
          why: `The right side is ${T} ${sg} ${k} = ${S}, so the left side must be ${S} too. ${S} − ${e} = ${b}.` };
      },
      'next-line': (r) => {
        const L = r.pick(LET), a = r.int(2, 9), x = r.int(3, 9), c = r.int(2, 9), plus = r.chance(0.5), sg = plus ? '+' : '−', R = a * x + (plus ? c : -c), j = plus ? a + c : a - c; if (j < 2 || R < c + 2) return null;
        return { q: `${a}${L} ${sg} ${c} = ${R}\nWhich line could come next?`, a: `${a}${L} = ${a * x}`,
          x: [['did-not-use-the-inverse', `${a}${L} = ${plus ? R + c : R - c}`, `To undo ${sg} ${c}, ${plus ? 'subtract' : 'add'} ${c} on both sides.`], ['joined-unlike-terms', `${j}${L} = ${R}`, `${a}${L} and ${c} are not like terms, so they cannot be joined.`]],
          why: `${plus ? `Subtract ${c} from` : `Add ${c} to`} both sides: ${R} ${inv(sg)} ${c} = ${a * x}, so ${a}${L} = ${a * x}.` };
      },
      'one-step-times': (r) => {
        const L = r.pick(LET), k = r.int(2, 9), y = r.int(3, 12), P = k * y; if (P - k === y) return null;
        return { q: `Solve ${k}${L} = ${P}`, a: `${L} = ${y}`,
          x: [['subtracted', `${L} = ${P - k}`, `${k}${L} means ${k} × ${L}. Undo it by dividing, not by subtracting ${k}.`], ['did-not-use-the-inverse', `${L} = ${P * k}`, `This is ${P} × ${k}. To undo × ${k}, divide by ${k}.`]],
          why: `Divide both sides by ${k}: ${P} ÷ ${k} = ${y}. Check: ${k} × ${y} = ${P}.` };
      },
      'two-steps': (r) => {
        const L = r.pick(LET), m = r.int(2, 9), j = r.int(1, 2), s = m * j, y = r.int(5, 12), plus = r.chance(0.5), sg = plus ? '+' : '−', R = m * y + (plus ? s : -s), e = plus ? 1 : -1;
        return { q: `Solve ${m}${L} ${sg} ${s} = ${R}`, a: `${L} = ${y}`,
          x: [['did-not-use-the-inverse', `${L} = ${y + 2 * j * e}`, `This comes from ${R} ${sg} ${s}. To undo ${sg} ${s}, ${plus ? 'subtract' : 'add'} ${s} on both sides.`], plus && y + j - s > 0 && r.chance(0.6) ? ['wrong-order', `${L} = ${y + j - s}`, `This divides ${R} by ${m} first, then subtracts ${s}. Subtract ${s} from both sides first.`] : ['missed-a-step', `${L} = ${y + j * e}`, `This is only ${R} ÷ ${m}. The ${sg} ${s} was not undone.`]],
          why: `${inv(sg)} ${s} on both sides: ${m}${L} = ${m * y}. ÷ ${m} on both sides: ${L} = ${y}.` };
      },
      'letter-divided': (r) => {
        const L = r.pick(LET), d = r.int(2, 5), t = r.int(3, 9), a = r.int(2, 9), R = t + a;
        return { q: `Solve ${raw(L, d)} + ${a} = ${R}`, a: `${L} = ${d * t}`,
          x: [['missed-a-step', `${L} = ${t}`, `This is the value of ${raw(L, d)}. Multiply by ${d} to find ${L}.`], ['wrong-order', `${L} = ${R * d - a}`, `Only the ${R} was multiplied by ${d}. Subtract ${a} from both sides first.`]],
          why: `− ${a} on both sides: ${raw(L, d)} = ${t}. × ${d} on both sides: ${L} = ${d * t}.` };
      },
      'bags-on-a-scale': (r) => {
        const k = r.int(2, 3), j = r.int(1, 3), c = k * j, w = r.int(2, 9), tot = k * w + c;
        return { q: `The scale balances. Each bag has the same mass.\nWhat is the mass of one bag?`, diagram: scales(k, c, tot), a: `${w} kg`,
          x: [['missed-a-step', `${k * w} kg`, `This is the mass of ${k} bags together. Divide by ${k}.`], w + j - c > 0 && r.chance(0.6) ? ['wrong-order', `${w + j - c} kg`, `This divides ${tot} by ${k} first, then takes away ${c}. Take ${c} kg from both sides first.`] : ['ignored-the-weight', `${w + j} kg`, `This is ${tot} ÷ ${k}. Take away the ${c} kg weight first.`]],
          why: `Take ${c} kg from both sides: ${k} bags balance ${k * w} kg. ${k * w} ÷ ${k} = ${w}.` };
      },
    },
    spot: {
      'ignored-the-end': (r) => {
        const e = r.int(3, 15), b = r.int(4, 15), k = r.int(2, 9), plus = r.chance(0.5), S = e + b, T = plus ? S - k : S + k, sg = plus ? '+' : '−'; if (T <= e) return null;
        return { q: `Find the missing number:  ${e} + ☐ = ${T} ${sg} ${k}`, lines: [maybe(r, 'Both sides must be equal'), [`The left side must be equal to ${T}`], `${T} − ${e} = ${T - e}`, `☐ = ${T - e}`], got: `☐ = ${T - e}`, a: `☐ = ${b}`,
          why: `The left side must equal the **whole** right side, ${T} ${sg} ${k}.`, fix: [`${T} ${sg} ${k} = ${S}`, `${S} − ${e} = ${b}`, `☐ = ${b}`] };
      },
      'changed-one-side-only': (r) => {
        const L = r.pick(LET), a = r.int(2, 9), j = r.int(1, 3), c = a * j, x = r.int(2, 9), R = a * x + c; if (c > 15 || c < 2) return null;
        return { q: `Solve ${a}${L} + ${c} = ${R}`, lines: [maybe(r, `Undo the + ${c} first`), [`Take ${c} away from the left side: ${a}${L} = ${R}`], `${R} ÷ ${a} = ${x + j}`, `${L} = ${x + j}`], got: `${L} = ${x + j}`, a: `${L} = ${x}`,
          why: `Whatever you do to one side, you must do to the other side too.`, fix: [`Subtract ${c} from both sides: ${a}${L} = ${a * x}`, `${L} = ${x}`] };
      },
      'added-not-subtracted': (r) => {
        const L = r.pick(LET), a = r.int(2, 9), j = r.int(1, 2), c = a * j, x = r.int(2, 9), R = a * x + c;
        return { q: `Solve ${a}${L} + ${c} = ${R}`, lines: [[`Add ${c} to both sides: ${a}${L} = ${R + c}`], `Divide both sides by ${a}`, `${L} = ${x + 2 * j}`], got: `${L} = ${x + 2 * j}`, a: `${L} = ${x}`,
          why: `To undo + ${c}, subtract ${c} from both sides.`, fix: [`Subtract ${c} from both sides: ${a}${L} = ${a * x}`, `${L} = ${x}`] };
      },
      'joined-unlike-terms': (r) => {
        const L = r.pick(LET), a = r.int(2, 8), c = r.int(2, 9), y = r.int(2, 9), R = (a + c) * y; if ((R - c) % a || a + c > 12) return null; const x = (R - c) / a; if (x === y || x > 30) return null;
        return { q: `Solve ${a}${L} + ${c} = ${R}`, lines: [[`${a}${L} + ${c} is the same as ${a + c}${L}`], `So ${a + c}${L} = ${R}`, `${L} = ${y}`], got: `${L} = ${y}`, a: `${L} = ${x}`,
          why: `${a}${L} and ${c} are not like terms, so they cannot be joined.`, fix: [`Subtract ${c} from both sides: ${a}${L} = ${a * x}`, `${L} = ${x}`] };
      },
      'divided-one-part-only': (r) => {
        const L = r.pick(LET), m = r.int(2, 6), j = r.int(1, 2), s = m * j, y = r.int(3, 10), R = m * y - s; if (R < 1) return null;
        return { q: `Solve ${m}${L} − ${s} = ${R}`, lines: [maybe(r, 'Do the same to both sides'), [`Divide both sides by ${m}: ${L} − ${s} = ${y - j}`], `Add ${s} to both sides`, `${L} = ${y - j + s}`], got: `${L} = ${y - j + s}`, a: `${L} = ${y}`,
          why: `The ${s} was not divided by ${m}. It is easier to undo the − ${s} first.`, fix: [`Add ${s} to both sides: ${m}${L} = ${m * y}`, `${L} = ${y}`] };
      },
      'divided-again': (r) => {
        const L = r.pick(LET), d = r.int(2, 5), k = r.int(2, 5), t = d * k, a = r.int(2, 9), R = t + a;
        return { q: `Solve ${raw(L, d)} + ${a} = ${R}`, lines: [`Subtract ${a} from both sides: ${raw(L, d)} = ${t}`, [`Divide both sides by ${d}: ${L} = ${k}`]], got: `${L} = ${k}`, a: `${L} = ${t * d}`,
          why: `${raw(L, d)} means ${L} ÷ ${d}. To undo ÷ ${d}, multiply by ${d}.`, fix: [`Multiply both sides by ${d}: ${L} = ${t * d}`, `Check: ${t * d} ÷ ${d} + ${a} = ${R}`] };
      },
    },
  });

  /* ---------- 6.04.05 Substituting into formulae ---------- */
  play('6.04.05', {
    quick: {
      'hidden-times': (r) => {
        const L = r.pick(LET), k = r.int(2, 9), v = r.int(2, 9), sum = ['added', String(k + v), `This is ${k} + ${v}. ${k}${L} means ${k} × ${L}.`]; if (k * v === k + v) return null;
        return { q: `${L} = ${v}\nWhat is the value of ${k}${L}?`, a: String(k * v),
          x: [['read-as-digits', `${k}${v}`, `The ${v} was written in place of ${L}, but ${k}${L} means ${k} × ${L}.`], sum],
          why: `${k}${L} means ${k} × ${L}, so ${k} × ${v} = ${k * v}.` };
      },
      'add-with-bidmas': (r) => {
        const L = r.pick(LET), c = r.int(2, 9), k = r.int(2, 9), v = r.int(2, 9);
        return { q: `${L} = ${v}\nWhat is the value of ${c} + ${k}${L}?`, a: String(c + k * v),
          x: [['added-first', String((c + k) * v), `This does ${c} + ${k} first. BIDMAS says multiply before you add.`], r.chance(0.5) ? ['read-as-digits', String(c + k * 10 + v), `${k}${L} was read as ${k}${v}. It means ${k} × ${v}.`] : ['added', String(c + k + v), `This adds ${c}, ${k} and ${v}. ${k}${L} means ${k} × ${v}.`]],
          why: `${k}${L} = ${k} × ${v} = ${k * v}. Then ${c} + ${k * v} = ${c + k * v}.` };
      },
      'subtract-with-bidmas': (r) => {
        const L = r.pick(LET), k = r.int(2, 6), v = r.int(2, 9), t = 5 * r.int(4, 12), res = t - k * v; if (res < 1 || k * v === k + v) return null;
        return { q: `${L} = ${v}\nWhat is the value of ${t} − ${k}${L}?`, a: String(res),
          x: [['subtracted-first', String((t - k) * v), `This does ${t} − ${k} first. BIDMAS says multiply before you subtract.`], t - 10 * k - v > 0 && r.chance(0.6) ? ['read-as-digits', String(t - 10 * k - v), `${k}${L} was read as ${k}${v}. It means ${k} × ${v}.`] : ['added', String(t - k - v), `This takes away ${k} and then ${v}. ${k}${L} means ${k} × ${v}.`]],
          why: `${k}${L} = ${k} × ${v} = ${k * v}. Then ${t} − ${k * v} = ${res}.` };
      },
      'perimeter-formula': (r) => {
        const h = r.int(3, 15), w = r.int(2, 12); if (h === w) return null;
        return { q: `The perimeter of a rectangle is P = 2(h + w).\nFind P when h = ${h} cm and w = ${w} cm.`, a: `${2 * (h + w)} cm`,
          x: [['multiplied-one-part-only', `${2 * h + w} cm`, `This is 2 × ${h} + ${w}. The 2 multiplies everything in the brackets.`], r.chance(0.5) ? ['found-the-area', `${h * w} cm`, `This is ${h} × ${w}, which gives the area. The formula says add h and w, then multiply by 2.`] : ['forgot-to-double', `${h + w} cm`, `This is only ${h} + ${w}. The 2 in front of the brackets means multiply by 2.`]],
          why: `Brackets first: ${h} + ${w} = ${h + w}. Then 2 × ${h + w} = ${2 * (h + w)}.` };
      },
      'area-formula': (r) => {
        const h = r.int(3, 12), w = r.int(3, 12); if (h === w) return null;
        return { q: `The area of a rectangle is A = hw.\nFind A when h = ${h} cm and w = ${w} cm.`, a: `${h * w} cm^2`,
          x: [['added', `${h + w} cm^2`, `This is ${h} + ${w}. Letters written side by side are multiplied.`], ['found-the-perimeter', `${2 * (h + w)} cm^2`, `This number is the perimeter, 2 × (${h} + ${w}). The formula says h × w.`]],
          why: `hw means h × w, so A = ${h} × ${w} = ${h * w}.` };
      },
      'cost-formula': (r) => {
        const c = 5 * r.int(2, 8), f = 5 * r.int(2, 8), h = r.int(2, 9), drop = r.pick([0, 1, 2]);
        return { q: `A plumber uses the formula C = ${c}h + ${f} for the cost, in pounds, of a job that takes h hours.\nWhat is the cost of a job that takes ${h} hours?`, a: `£${c * h + f}`,
          x: [['added-first', `£${(c + f) * h}`, `This pays the £${f} for every hour. It is added only once.`], ['missed-the-times', `£${c + h + f}`, `This adds ${c}, ${h} and ${f}. ${c}h means ${c} × h.`], ['forgot-the-fixed-cost', `£${c * h}`, `This is only ${c} × ${h}. Add the ${f} as well.`]].filter((_, i) => i !== drop),
          why: `C = ${c} × ${h} + ${f} = ${c * h} + ${f} = ${c * h + f}.` };
      },
      'fraction-formula': (r) => {
        const t = r.int(2, 16), d = 5 * t;
        return { q: `Use k = {8d|5} to change ${d} miles into kilometres.\n(d is the distance in miles, k is the distance in kilometres.)`, a: `${8 * t} km`,
          x: [['missed-the-division', `${8 * d} km`, `This is only 8 × ${d}. The line in the fraction means divide by 5.`], r.chance(0.5) ? ['subtracted', `${8 * d - 5} km`, `This is 8 × ${d} − 5. The line in the fraction means divide by 5, not subtract 5.`] : ['missed-the-times', `${t} km`, `This is only ${d} ÷ 5. Multiply by 8 as well.`]],
          why: `8 × ${d} = ${8 * d}, then ${8 * d} ÷ 5 = ${8 * t}.` };
      },
    },
    spot: {
      'read-as-digits': (r) => {
        const L = r.pick(LET), k = r.int(2, 9), v = r.int(2, 9), c = r.int(2, 9);
        return { q: `${L} = ${v}. Find the value of ${k}${L} + ${c}.`, lines: r.chance(0.5) ? [[`${k}${L} = ${k}${v}`], `${k}${v} + ${c} = ${k * 10 + v + c}`] : [`Put ${v} in place of ${L}`, [`${k}${L} = ${k}${v}`], `${k}${v} + ${c} = ${k * 10 + v + c}`], got: String(k * 10 + v + c), a: String(k * v + c),
          why: `${k}${L} means ${k} × ${L}, not the two digits side by side.`, fix: [`${k}${L} = ${k} × ${v} = ${k * v}`, `${k * v} + ${c} = ${k * v + c}`] };
      },
      'added-first': (r) => {
        const L = r.pick(LET), c = r.int(2, 9), k = r.int(2, 9), v = r.int(2, 9);
        return { q: `${L} = ${v}. Find the value of ${c} + ${k}${L}.`, lines: [maybe(r, `Put ${v} in place of ${L}`), `${c} + ${k}${L} = ${c} + ${k} × ${v}`, [`Do the add first: ${c} + ${k} = ${c + k}`], `${c + k} × ${v} = ${(c + k) * v}`], got: String((c + k) * v), a: String(c + k * v),
          why: `BIDMAS says multiply before you add.`, fix: [`Do the multiply first: ${k} × ${v} = ${k * v}`, `${c} + ${k * v} = ${c + k * v}`] };
      },
      'multiplied-one-part-only': (r) => {
        const h = r.int(3, 15), w = r.int(2, 12);
        return { q: `P = 2(h + w). Find P when h = ${h} cm and w = ${w} cm.`, lines: [maybe(r, `P = 2(${h} + ${w})`), [`2(${h} + ${w}) = ${2 * h} + ${w}`], `P = ${2 * h + w} cm`], got: `P = ${2 * h + w} cm`, a: `P = ${2 * (h + w)} cm`,
          why: `The 2 multiplies everything in the brackets, not just the ${h}.`, fix: [`2(${h} + ${w}) = 2 × ${h + w}`, `P = ${2 * (h + w)} cm`] };
      },
      'added-side-by-side-letters': (r) => {
        const h = r.int(3, 12), w = r.int(3, 12);
        return { q: `A = hw. Find A when h = ${h} cm and w = ${w} cm.`, lines: r.chance(0.6) ? [['hw means h + w'], `h + w = ${h} + ${w}`, `A = ${h + w} cm^2`] : ['A is the area of a rectangle', ['hw means h + w'], `h + w = ${h} + ${w}`, `A = ${h + w} cm^2`], got: `A = ${h + w} cm^2`, a: `A = ${h * w} cm^2`,
          why: `Letters written side by side are multiplied, not added.`, fix: [`hw means h × w, which is ${h} × ${w}`, `A = ${h * w} cm^2`] };
      },
      'number-in-the-wrong-place': (r) => {
        const c = 5 * r.int(2, 6), f = 5 * r.int(2, 6), h = r.int(2, 5), n0 = h; if (c === f) return null;
        return { q: `A plumber charges C = ${c}h + ${f} pounds for h hours. Find the cost of ${n0} hours.`, lines: [maybe(r, `h = ${n0}`), maybe(r, `The formula has a × and a +`), [`C = ${c} + ${f} × ${n0}`], `C = ${c} + ${f * n0} = ${c + f * n0}`], got: String(c + f * n0), a: String(c * n0 + f),
          why: `The h is next to the ${c}, so the ${c} is multiplied by ${n0}.`, fix: [`C = ${c} × ${n0} + ${f}`, `C = ${c * n0} + ${f} = ${c * n0 + f}`] };
      },
      'took-off-the-divider': (r) => {
        const t = r.int(2, 12), d = 5 * t; if (8 * d - 5 === 8 * t) return null;
        return { q: `Use k = {8d|5} to change ${d} miles (d) into kilometres (k).`, lines: [maybe(r, `Put ${d} in place of d`), `8d = 8 × ${d} = ${8 * d}`, ['The 5 under the line means subtract 5'], `k = ${8 * d} − 5 = ${8 * d - 5}`], got: String(8 * d - 5), a: String(8 * t),
          why: `The line in a fraction means divide.`, fix: ['The 5 under the line means divide by 5', `k = ${8 * d} ÷ 5 = ${8 * t}`] };
      },
    },
  });
})();
