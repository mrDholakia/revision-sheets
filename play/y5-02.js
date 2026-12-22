/* Quick test and Spot the mistake · Year 5 · Unit 5.02 Four Operations */
(function () {
  const { play, maybe, fmt: F } = RS;
  const M = F.MINUS, gcd = F.gcd, lcm = F.lcm;
  /** whole number with commas, as in the notes: 60,030 */
  const c = (v) => (v < 0 ? M : '') + String(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const pounds = (v) => '£' + (Number.isInteger(v) ? c(v) : c(Math.floor(v)) + '.' + String(Math.round((v - Math.floor(v)) * 100)).padStart(2, '0'));
  const dig = (v, k) => Math.floor(v / 10 ** k) % 10;
  const r10 = (v) => Math.round(v / 10) * 10, r100 = (v) => Math.round(v / 100) * 100, r1000 = (v) => Math.round(v / 1000) * 1000;
  const cols = (v) => [...Array(String(v).length).keys()];
  const COL = ['Units', 'Tens', 'Hundreds', 'Thousands'];

  /* ---------- 5.02.01 Column addition and subtraction ---------- */
  /** columns of a + b that pass a 1 to the next column */
  const carries = (a, b) => { let k = 0; return cols(a).filter((i) => { k = dig(a, i) + dig(b, i) + k >= 10 ? 1 : 0; return k; }); };
  const noCarry = (a, b) => cols(a).reduce((t, i) => t + ((dig(a, i) + dig(b, i)) % 10) * 10 ** i, 0);
  /** the smaller digit taken from the bigger one in every column */
  const wrongWay = (a, b) => cols(a).reduce((t, i) => t + Math.abs(dig(a, i) - dig(b, i)) * 10 ** i, 0);
  /** 10 borrowed when needed, but the next column never made 1 smaller */
  const notReduced = (a, b) => cols(a).reduce((t, i) => t + ((dig(a, i) - dig(b, i) + 10) % 10) * 10 ** i, 0);
  play('5.02.01', {
    quick: {
      'add': (r) => {
        const a = r.int(15000, 59999), b = r.int(15000, 39999), ks = carries(a, b), last = ks[ks.length - 1]; if (ks.length < 2 || last > 3) return null;
        return { q: `Work out ${c(a)} + ${c(b)}.`, a: c(a + b),
          x: r.shuffle([['did-not-carry', c(noCarry(a, b)), 'When a column makes 10 or more, carry 1 into the next column. Here nothing was carried.'], ['missed-one-carry', c(a + b - 10 ** (last + 1)), `One carried 1 was missed. The ${COL[last].toLowerCase()} column makes 10 or more.`],
            ...[0, 1, 2].filter((i) => !ks.includes(i)).slice(0, 1).map((i) => ['carried-when-not-needed', c(a + b + 10 ** (i + 1)), `The ${COL[i].toLowerCase()} column makes less than 10, so there is nothing to carry from it. An extra 1 was added.`])]).slice(0, 2),
          why: `Start with the units and carry 1 each time a column makes 10 or more. Check: ${c(a + b)} − ${c(b)} = ${c(a)}.` };
      },
      'subtract': (r) => {
        const x = r.int(40000, 89999), y = r.int(12000, 39999), w1 = wrongWay(x, y), w2 = notReduced(x, y); if (dig(x, 0) >= dig(y, 0) || dig(x, 1) === 0 || dig(x, 4) <= dig(y, 4) || w1 === x - y || w1 === w2 || w2 > x) return null;
        return { q: `Work out ${c(x)} − ${c(y)}.`, a: c(x - y),
          x: r.shuffle([['took-digits-wrong-way-round', c(w1), `Look at the units: ${dig(x, 0)} − ${dig(y, 0)} cannot be done. This answer has ${dig(y, 0)} − ${dig(x, 0)}. Exchange a ten instead.`], ['did-not-make-next-column-smaller', c(w2), 'After you exchange, the next column has 1 less. That was forgotten here.'],
            ['made-next-column-smaller-twice', c(x - y - 10), `After the exchange the tens digit ${dig(x, 1)} becomes ${dig(x, 1) - 1}. Here it was made 1 smaller twice.`]]).slice(0, 2),
          why: `Units: ${dig(x, 0)} − ${dig(y, 0)} cannot be done, so exchange a ten. Check: ${c(x - y)} + ${c(y)} = ${c(x)}.` };
      },
      'subtract-across-zeros': (r) => {
        const x = r.int(4, 9) * 10000 + r.int(1, 8) * 10, y = r.int(11000, x - 5000); if (y % 10 === 0 || dig(y, 1) < dig(x, 1) || !dig(y, 2) || !dig(y, 3) || dig(y, 4) >= dig(x, 4)) return null;
        return { q: `Work out ${c(x)} − ${c(y)}.`, a: c(x - y),
          x: r.shuffle([['zeros-became-10', c(x - y + 1100), 'The zeros in the thousands and hundreds became 10. They pass 1 on, so they should become 9.'], ['took-digits-wrong-way-round', c(wrongWay(x, y)), 'In some columns the digits were taken away the wrong way round. When the top digit is smaller, exchange.'],
            ...(x - y > 20000 ? [['exchanged-from-first-digit-twice', c(x - y - 10000), `The ${dig(x, 4)} was made smaller twice. Only 1 is exchanged from it, so it becomes ${dig(x, 4) - 1}. That 1 is then passed along the zeros.`]] : [])]).slice(0, 2),
          why: `Exchange across the zeros: the 0s in the thousands and hundreds become 9s. Check: ${c(x - y)} + ${c(y)} = ${c(x)}.` };
      },
      'different-lengths': (r) => {
        const a = r.int(2100, 8900) * 10 + r.int(1, 9), b = r.int(1100, 9800), plus = r.chance(0.5) || b * 10 > a, bad = plus ? a + b * 10 : a - b * 10, good = plus ? a + b : a - b; if (bad > 99999 || b % 10 === 0) return null;
        const w = plus ? noCarry(a, b) : wrongWay(a, b); if (w === good || w === bad) return null;
        // a second slip that goes the other way, so the right answer is not always the middle number
        const col = [0, 1, 2].find((i) => (plus ? !carries(a, b).includes(i) : dig(a, i) < dig(b, i))), other = col == null || r.chance(0.5);
        return { q: `Work out ${c(a)} ${plus ? '+' : '−'} ${c(b)}.`, a: c(good),
          x: [['lined-up-from-left', c(bad), `The numbers were lined up from the left, so ${c(b)} was used as ${c(b * 10)}. Line them up from the right.`], other ? (plus ? ['did-not-carry', c(w), 'When a column makes 10 or more, carry 1 into the next column.'] : ['took-digits-wrong-way-round', c(w), 'In some columns the digits were taken away the wrong way round. When the top digit is smaller, exchange.'])
            : plus ? ['carried-when-not-needed', c(good + 10 ** (col + 1)), `The ${COL[col].toLowerCase()} column makes less than 10, so there is nothing to carry from it. An extra 1 was added.`] : ['made-next-column-smaller-twice', c(good - 10 ** (col + 1)), `After the exchange in the ${COL[col].toLowerCase()} column, the next digit goes down by 1. Here it went down by 2.`]],
          why: `Put units under units. ${c(b)} has no ten thousands. Check: ${c(good)} ${plus ? '−' : '+'} ${c(b)} = ${c(a)}.` };
      },
      'check-with-inverse': (r) => {
        const x = r.int(5100, 9900), y = r.int(1200, 4300), z = x - y; if (Math.abs(z - y) < 200 || z < y) return null;
        return { q: `${c(x)} − ${c(y)} = ${c(z)}\nWhich calculation checks this?`, a: `${c(z)} + ${c(y)}`,
          x: [['added-the-starting-number', `${c(x)} + ${c(y)}`, `This makes a number bigger than ${c(x)}. Start from the answer, ${c(z)}.`], ['subtracted-again', `${c(z)} − ${c(y)}`, 'Subtracting again does not take you back. The inverse of − is +.']],
          why: `Adding undoes subtracting. ${c(z)} + ${c(y)} = ${c(x)}, the number you started with.` };
      },
    },
    spot: {
      'missed-carry': (r) => {
        const a = r.int(2100, 5900), b = r.int(1100, 3900), ks = carries(a, b), k = r.pick([0, 1, 2]); if (!ks.includes(k)) return null;
        let cy = 0; const got = a + b - 10 ** (k + 1), out = [];
        for (let i = 0; i < 4; i++) {
          const s = dig(a, i) + dig(b, i), miss = i === k + 1, use = miss ? 0 : cy, v = s + use; if (miss && v >= 10 && i === 3) return null;
          const line = `${COL[i]}: ${miss ? 'no carry, so ' : ''}${dig(a, i)} + ${dig(b, i)}${use ? ' + 1' : ''} = ${v}${v >= 10 ? ', carry 1' : ''}`;
          out.push(miss ? [line] : line); cy = v >= 10 ? 1 : 0; if (i === 3 && cy) return null;
        }
        return { q: `Work out ${c(a)} + ${c(b)}.`, lines: [...out, `Answer: ${c(got)}`], got: c(got), a: c(a + b),
          why: `The ${COL[k].toLowerCase()} column made 10 or more, so there is a 1 to carry into the ${COL[k + 1].toLowerCase()}.`, fix: [`${COL[k + 1]}: ${dig(a, k + 1)} + ${dig(b, k + 1)} + 1 = ${dig(a, k + 1) + dig(b, k + 1) + 1}`, `Answer: ${c(a + b)}`] };
      },
      'took-digits-wrong-way-round': (r) => {
        const x = r.int(5000, 9899), y = r.int(1100, 4800), k = r.int(0, 2); if (dig(x, k) >= dig(y, k) || [0, 1, 2, 3].some((i) => i !== k && dig(x, i) < dig(y, i)) || dig(x, 3) === dig(y, 3) || dig(x, k + 1) === dig(y, k + 1)) return null;
        const got = wrongWay(x, y);
        return { q: `Work out ${c(x)} − ${c(y)}.`, lines: [0, 1, 2, 3].map((i) => { const l = `${COL[i]}: ${dig(x, i)} − ${dig(y, i)} = ${Math.abs(dig(x, i) - dig(y, i))}`; return i === k ? [l] : l; }).concat(`Answer: ${c(got)}`), got: c(got), a: c(x - y),
          why: `${dig(x, k)} is smaller than ${dig(y, k)}, so you cannot take ${dig(y, k)} away. Exchange 1 from the ${COL[k + 1].toLowerCase()}.`, fix: [`${COL[k]}: exchange, then ${dig(x, k) + 10} − ${dig(y, k)} = ${dig(x, k) + 10 - dig(y, k)}`, `${COL[k + 1]}: ${dig(x, k + 1) - 1} − ${dig(y, k + 1)} = ${dig(x, k + 1) - 1 - dig(y, k + 1)}`, `Answer: ${c(x - y)}`] };
      },
      'forgot-next-column-is-smaller': (r) => {
        const x = r.int(500, 989), y = r.int(110, 480), k = r.int(0, 1); if (dig(x, k) >= dig(y, k) || [0, 1, 2].some((i) => i !== k && dig(x, i) <= dig(y, i))) return null;
        const got = notReduced(x, y), out = [0, 1, 2].map((i) => (i === k ? `${COL[i]}: exchange, then ${dig(x, i) + 10} − ${dig(y, i)} = ${dig(x, i) + 10 - dig(y, i)}` : i === k + 1 ? [`${COL[i]}: the ${dig(x, i)} stays as ${dig(x, i)}, so ${dig(x, i)} − ${dig(y, i)} = ${dig(x, i) - dig(y, i)}`] : `${COL[i]}: ${dig(x, i)} − ${dig(y, i)} = ${dig(x, i) - dig(y, i)}`));
        return { q: `Work out ${x} − ${y}.`, lines: [...out, `Answer: ${got}`], got: String(got), a: String(x - y),
          why: `1 was exchanged from the ${COL[k + 1].toLowerCase()}, so the ${dig(x, k + 1)} becomes ${dig(x, k + 1) - 1}.`, fix: [`${COL[k + 1]}: ${dig(x, k + 1) - 1} − ${dig(y, k + 1)} = ${dig(x, k + 1) - 1 - dig(y, k + 1)}`, `Answer: ${x - y}`] };
      },
      'zeros-became-10': (r) => {
        const D = r.int(4, 9), u = r.int(0, 5), x = D * 1000 + u, y = r.int(1, D - 2) * 1000 + r.int(1, 9) * 100 + r.int(1, 9) * 10 + r.int(u + 1, 9), T = dig(y, 1), H = dig(y, 2), K = dig(y, 3), U = dig(y, 0), got = x - y + 110;
        return { q: `Work out ${c(x)} − ${c(y)}.`, lines: [maybe(r, `Units: ${u} − ${U} cannot be done`), `Exchange from the ${D}, so it becomes ${D - 1}`, ['Both 0s turn into 10 and stay as 10'], `${u + 10} − ${U} = ${u + 10 - U}, 10 − ${T} = ${10 - T}, 10 − ${H} = ${10 - H}, ${D - 1} − ${K} = ${D - 1 - K}`, `Answer: ${c(got)}`], got: c(got), a: c(x - y),
          why: 'Each 0 becomes 10 and then passes 1 on to the next column, so it ends up as 9.', fix: [`The 0s become 9s: 9 − ${T} = ${9 - T} and 9 − ${H} = ${9 - H}`, `Answer: ${c(x - y)}`] };
      },
      'lined-up-from-left': (r) => {
        const a = r.int(12000, 59000), b = r.int(1100, 3900), got = a + b * 10; if (b % 10 === 0 || got > 99999) return null;
        return { q: `Work out ${c(a)} + ${c(b)}.`, lines: [[`The ${dig(b, 3)} in ${c(b)} goes under the ${dig(a, 4)} in ${c(a)}`], `So add ${c(a)} and ${c(b * 10)}`, `Answer: ${c(got)}`], got: c(got), a: c(a + b),
          why: `The ${dig(b, 3)} is worth ${dig(b, 3)} thousand, so it goes in the thousands column. Line the numbers up from the right.`, fix: [`The ${dig(b, 3)} goes under the ${dig(a, 3)} in the thousands column`, `${c(a)} + ${c(b)} = ${c(a + b)}`] };
      },
    },
  });

  /* ---------- 5.02.02 Adding and subtracting in your head ---------- */
  play('5.02.02', {
    quick: {
      'add-near-thousand': (r) => {
        const a = r.int(2000, 9999), k = r.int(2, 7) * 1000, d = r.pick([1, 2, 3, 10]);
        if (r.chance(0.4)) return { q: `Work out ${c(a)} + ${c(k + d)} in your head.`, a: c(a + k + d), // just over the thousand
          x: [['adjusted-wrong-way', c(a + k - d), `${c(k + d)} is ${d} more than ${c(k)}, so add ${d} more at the end. Do not take ${d} away.`], ['did-not-adjust', c(a + k), `This is ${c(a)} + ${c(k)}. The other ${d} must still be added.`]],
          why: `${c(a)} + ${c(k)} = ${c(a + k)}, then add ${d} more: ${c(a + k + d)}.` };
        return { q: `Work out ${c(a)} + ${c(k - d)} in your head.`, a: c(a + k - d),
          x: [['adjusted-wrong-way', c(a + k + d), `Adding ${c(k)} adds ${d} too many, so take ${d} away at the end. Do not add ${d} more.`], ['did-not-adjust', c(a + k), `This is ${c(a)} + ${c(k)}. That is ${d} too many.`]],
          why: `${c(a)} + ${c(k)} = ${c(a + k)}, then take away ${d}: ${c(a + k - d)}.` };
      },
      'subtract-near-thousand': (r) => {
        const m = r.int(4, 9) * 10000, j = r.int(11, 29) * 1000, e = r.pick([1, 2, 3, 4, 10]);
        if (r.chance(0.4)) return { q: `Work out ${c(m)} − ${c(j + e)} in your head.`, a: c(m - j - e), // just over the thousand
          x: [['adjusted-wrong-way', c(m - j + e), `${c(j + e)} is ${e} more than ${c(j)}, so take away ${e} more at the end. Do not add ${e}.`], ['did-not-adjust', c(m - j), `This is ${c(m)} − ${c(j)}. The other ${e} must still be taken away.`]],
          why: `${c(m)} − ${c(j)} = ${c(m - j)}, then take away ${e} more: ${c(m - j - e)}.` };
        return { q: `Work out ${c(m)} − ${c(j - e)} in your head.`, a: c(m - j + e),
          x: [['adjusted-wrong-way', c(m - j - e), `Taking away ${c(j)} takes away ${e} too many, so add ${e} back. Do not take away ${e} more.`], ['did-not-adjust', c(m - j), `This is ${c(m)} − ${c(j)}. That takes away ${e} too many.`]],
          why: `${c(m)} − ${c(j)} = ${c(m - j)}, then add ${e} back: ${c(m - j + e)}.` };
      },
      'partition-to-subtract': (r) => {
        const a = r.int(10, 39) * 1000 + r.int(100, 999), t = r.int(1, 8), h = r.int(1, 9), x = t * 1000 + h * 100;
        return { q: `Work out ${c(a)} − ${c(x)} in your head.`, a: c(a - x),
          x: [['added-second-part', c(a - t * 1000 + h * 100), `The ${t} thousand was taken away, but the ${h}00 was added. Take away both parts.`], ['wrong-size-part', c(a - t * 1000 - h * 10), `This takes away ${c(t * 1000)} and ${h}0. The ${h} in ${c(x)} is worth ${h}00.`]],
          why: `${c(a)} − ${c(t * 1000)} = ${c(a - t * 1000)}, then − ${h}00 = ${c(a - x)}.` };
      },
      'partition-to-add': (r) => {
        const bh = r.int(3, 9), b = r.int(1, 6) * 1000 + bh * 100 + r.pick([0, 50]), t = r.int(3, 8), h = r.int(10 - bh, 9), u = t * 1000 + h * 100, s = b + u;
        return { q: `Work out ${c(b)} + ${c(u)} in your head.`, a: c(s),
          x: [['lost-a-thousand', c(s - 1000), `${bh}00 + ${h}00 is ${bh + h} hundreds, which makes another thousand. That thousand was lost.`], ['wrong-size-part', c(b + t * 1000 + h * 10), `This adds ${c(t * 1000)} and ${h}0. The ${h} in ${c(u)} is worth ${h}00.`]],
          why: `${c(b)} + ${c(t * 1000)} = ${c(b + t * 1000)}, then + ${h}00 = ${c(s)}.` };
      },
      'which-quick-way': (r) => {
        const a = r.int(5100, 9800), k = r.int(2, 4) * 1000, d = r.pick([1, 2, 3, 4]), plus = r.chance(0.5), o = plus ? '+' : '−', back = plus ? '−' : '+', b = k - d;
        return { q: `Which is a correct quick way to work out ${c(a)} ${o} ${c(b)}?`, a: `${c(a)} ${o} ${c(k)} ${back} ${d}`,
          x: [['adjusted-wrong-way', `${c(a)} ${o} ${c(k)} ${o} ${d}`, plus ? `${c(k)} is ${d} more than ${c(b)}, so you have added too much. Take ${d} away.` : `${c(k)} is ${d} more than ${c(b)}, so you have taken away too much. Add ${d} back.`], ['left-out-a-part', `${c(a)} ${o} ${c(k - 1000)} ${o} ${900 + 10 - d}`, `${c(k - 1000)} + ${910 - d} makes ${c(k - 90 - d)}, not ${c(b)}. The 90 is missing.`]],
          why: `${c(b)} is ${d} less than ${c(k)}. So ${plus ? 'add' : 'take away'} ${c(k)}, then ${plus ? 'take away' : 'add back'} ${d}.` };
      },
    },
    spot: {
      'added-too-few': (r) => {
        const a = r.int(2000, 9999), k = r.int(2, 7) * 1000, d = r.pick([1, 2, 3, 10]);
        return { q: `Work out ${c(a)} + ${c(k - d)}.`, lines: [maybe(r, `${c(k - d)} is ${d} less than ${c(k)}`), `${c(a)} + ${c(k)} = ${c(a + k)}`, [`That is ${d} too few, so add ${d}`], `${c(a + k)} + ${d} = ${c(a + k + d)}`], got: c(a + k + d), a: c(a + k - d),
          why: `${c(k)} is more than ${c(k - d)}, so you have added ${d} too many. Take ${d} away.`, fix: [`That is ${d} too many, so take away ${d}`, `${c(a + k)} − ${d} = ${c(a + k - d)}`] };
      },
      'took-away-too-few': (r) => {
        const m = r.int(4, 9) * 10000, j = r.int(11, 29) * 1000, e = r.pick([1, 2, 3, 4]);
        return { q: `Work out ${c(m)} − ${c(j - e)}.`, lines: [`${c(j - e)} is ${e} less than ${c(j)}`, `${c(m)} − ${c(j)} = ${c(m - j)}`, [`${e} more must be taken away`], `${c(m - j)} − ${e} = ${c(m - j - e)}`], got: c(m - j - e), a: c(m - j + e),
          why: `Taking away ${c(j)} already takes away ${e} too many. Add ${e} back.`, fix: [`That takes away ${e} too many, so add ${e} back`, `${c(m - j)} + ${e} = ${c(m - j + e)}`] };
      },
      'wrong-gap': (r) => {
        const a = r.int(2000, 9999), k = r.int(2, 7) * 1000, plus = r.chance(0.5) || a < k + 1000, o = plus ? '+' : '−', back = plus ? '−' : '+', s = plus ? 1 : -1, d = r.pick([10, 20, 30]), g = d * 10;
        const m = a + s * k;
        return { q: `Work out ${c(a)} ${o} ${c(k - d)}.`, lines: [[`${c(k - d)} is ${g} less than ${c(k)}`], `${c(a)} ${o} ${c(k)} = ${c(m)}`, `${c(m)} ${back} ${g} = ${c(m - s * g)}`], got: c(m - s * g), a: c(m - s * d),
          why: `${c(k - d)} + ${d} = ${c(k)}, so the gap is ${d}, not ${g}.`, fix: [`${c(k - d)} is ${d} less than ${c(k)}`, `${c(m)} ${back} ${d} = ${c(m - s * d)}`] };
      },
      'split-wrongly': (r) => {
        const a = r.int(12, 39) * 1000 + r.int(200, 999), t = r.int(1, 8) * 1000, h = r.int(1, 9);
        return { q: `Work out ${c(a)} − ${c(t + h * 100)}.`, lines: [[`${c(t + h * 100)} = ${c(t)} + ${h}0`], `${c(a)} − ${c(t)} = ${c(a - t)}`, `${c(a - t)} − ${h}0 = ${c(a - t - h * 10)}`], got: c(a - t - h * 10), a: c(a - t - h * 100),
          why: `The ${h} is in the hundreds column, so it is worth ${h}00.`, fix: [`${c(t + h * 100)} = ${c(t)} + ${h}00`, `${c(a - t)} − ${h}00 = ${c(a - t - h * 100)}`] };
      },
      'lost-a-thousand': (r) => {
        const bh = r.int(3, 9), b = r.int(1, 6) * 1000 + bh * 100 + r.pick([0, 50]), t = r.int(3, 8) * 1000, h = r.int(11 - bh, 9) * 100, m = b + t; if (h > 900 || bh * 100 + h < 1000) return null;
        return { q: `Work out ${c(b)} + ${c(t + h)}.`, lines: [maybe(r, `${c(t + h)} = ${c(t)} + ${h}`), `${c(b)} + ${c(t)} = ${c(m)}`, [`${c(m)} + ${h} = ${c(m + h - 1000)}`]], got: c(m + h - 1000), a: c(m + h),
          why: `${bh}00 + ${h} is more than 1000, so the thousands digit must go up by 1. An answer smaller than ${c(m)} cannot be right.`, fix: [`${c(m)} + ${h} = ${c(m + h)}`] };
      },
    },
  });

  /* ---------- 5.02.03 Estimating to check answers ---------- */
  const EXACT = [['the change from a £10 note', 'money in a shop'], ['how much medicine to give a patient', 'medicine'], ['the number of seats to book for a class trip', 'the number of seats'], ['how much a customer must pay in a shop', 'money in a shop'], ['the winning time in a swimming race', 'a race time']];
  const ROUGH = ['the number of people at a festival, for the news', 'the number of leaves on a tree', 'the number of fish in a big lake', 'the number of grains of rice in a bag', 'the time it takes to drive to the seaside', 'the number of birds in a large flock'];
  play('5.02.03', {
    quick: {
      'estimate-a-product': (r) => {
        const A = r.int(2, 9), B = r.int(2, 9), a = A * 100 + r.int(-20, -4), up = r.chance(0.6), b = B * 10 + (up ? r.int(1, 3) : -r.int(1, 2)), est = A * B * 1000, more = r.chance(0.5);
        return { q: `Which is the best estimate for ${a} × ${b}?`, a: c(est),
          x: [['always-round-down', c((A - 1) * 100 * (up ? B : B - 1) * 10), `${a} was rounded down to ${(A - 1) * 100}. It is much closer to ${A * 100}.`], [more ? 'added-a-zero' : 'lost-a-zero', c(more ? est * 10 : est / 10), `Count the zeros: ${A * 100} × ${B * 10} is ${A} × ${B} with 3 zeros put on, not ${more ? 4 : 2}.`]],
          why: `Round each number: ${a} ≈ ${A * 100} and ${b} ≈ ${B * 10}. ${A * 100} × ${B * 10} = ${c(est)}.` };
      },
      'estimate-a-sum': (r) => {
        const hi = () => r.int(1, 8) * 1000 + r.int(601, 940), lo = () => r.int(1, 8) * 1000 + r.int(60, 399), kind = r.pick(['mixed', 'mixed', 'up', 'down']);
        const a = kind === 'down' ? lo() : hi(), b = kind === 'up' ? hi() : lo(), [p, q] = r.shuffle([a, b]), est = r1000(a) + r1000(b); if (a === b) return null;
        const x = kind === 'mixed' ? [['rounded-both-down', c(est - 1000), `Both numbers were rounded down. ${c(a)} is closer to ${c(r1000(a))}.`], ['rounded-both-up', c(est + 1000), `Both numbers were rounded up. ${c(b)} is closer to ${c(r1000(b))}.`]]
          : kind === 'up' ? [['rounded-both-down', c(est - 2000), `Both numbers were rounded down. ${c(p)} is closer to ${c(r1000(p))} and ${c(q)} is closer to ${c(r1000(q))}.`], ['rounded-one-down', c(est - 1000), `${c(q)} was rounded down. Its hundreds digit is ${dig(q, 2)}, so it rounds up to ${c(r1000(q))}.`]]
            : [['rounded-both-up', c(est + 2000), `Both numbers were rounded up. ${c(p)} is closer to ${c(r1000(p))} and ${c(q)} is closer to ${c(r1000(q))}.`], ['rounded-one-up', c(est + 1000), `${c(q)} was rounded up. Its hundreds digit is ${dig(q, 2)}, so it rounds down to ${c(r1000(q))}.`]];
        return { q: `Estimate ${c(p)} + ${c(q)}. Round each number to the nearest 1000 first.`, a: c(est), x,
          why: `${c(p)} ≈ ${c(r1000(p))} and ${c(q)} ≈ ${c(r1000(q))}. ${c(r1000(p))} + ${c(r1000(q))} = ${c(est)}.` };
      },
      'choose-the-answer': (r) => {
        const p = r.pick([35, 45, 55, 65, 75]), q = r.pick([38, 42, 48, 52, 58, 62, 68, 72, 78]), e = r.chance(0.5), v = p * q, P = p + 5, Q = r10(q), big = r.chance(0.5);
        return { q: `Use an estimate to decide which answer is right.\n${e ? p : q} × ${e ? q : p}`, a: c(v),
          x: r.shuffle([['ten-times-too-big', c(v * 10), `The estimate is ${P} × ${Q} = ${c(P * Q)}, so this is about 10 times too big.`], ['ten-times-too-small', c(v / 10), `The estimate is ${P} × ${Q} = ${c(P * Q)}, so this is about 10 times too small.`],
            ['hundred-times-too-big', c(v * 100), `The estimate is ${P} × ${Q} = ${c(P * Q)}, so this is about 100 times too big.`]]).slice(0, 2),
          why: `${p} ≈ ${P} and ${q} ≈ ${Q}. ${P} × ${Q} = ${c(P * Q)}, and ${c(v)} is the only answer close to it.` };
      },
      'too-big-or-too-small': (r) => {
        const up = r.chance(0.5), A = r.int(3, 9) * 10, B = r.int(3, 9) * 10, k = () => r.int(1, 3), a = up ? A - k() : A + k(), b = up ? B - k() : B + k(), est = c(A * B);
        return { q: `${a} × ${b} ≈ ${A} × ${B} = ${est}\nWithout working it out, what is true about the exact answer?`, a: `It is ${up ? 'less' : 'more'} than ${est}.`,
          x: [['wrong-direction', `It is ${up ? 'more' : 'less'} than ${est}.`, `Both numbers were rounded ${up ? 'up' : 'down'}, which makes the estimate too ${up ? 'big' : 'small'}.`], ['estimate-is-exact', `It is exactly ${est}.`, '≈ means approximately equal to. The numbers were rounded, so the estimate is not exact.']],
          why: `${a} and ${b} were both rounded ${up ? 'up' : 'down'}. So the estimate is ${up ? 'bigger' : 'smaller'} than the exact answer.` };
      },
      'when-exact': (r) => {
        const e = r.pick(EXACT), [x, y] = r.shuffle(ROUGH).slice(0, 2);
        return { q: 'Which of these must be exact, not an estimate?', a: e[0],
          x: [['estimate-is-enough', x, 'This is very hard to know exactly, and an estimate is good enough.'], ['estimate-is-enough', y, 'This is very hard to know exactly, and an estimate is good enough.']],
          why: `A rounded answer would cause a problem with ${e[1]}. The others can be rounded.` };
      },
      'total-cost': (r) => {
        const up = r.chance(0.5), k = r.int(2, 5), p = r.int(3, 9), n = up ? 10 * k - 1 : 10 * k + 1, price = up ? p - 0.05 : p + 0.05, way = up ? 'down' : 'up', o = up ? -1 : 1;
        const [items, one] = r.pick([['packs of paper', 'pack'], ['boxes of pens', 'box'], ['tubs of glue', 'tub'], ['sets of dice', 'set']]);
        return { q: `A teacher buys ${n} ${items}. Each ${one} costs ${pounds(price)}. What is the best estimate of the total cost?`, a: `£${10 * k * p}`,
          x: [['rounded-price-wrong-way', `£${10 * k * (p + o)}`, `${pounds(price)} was rounded ${way} to £${p + o}. It is only 5p ${up ? 'less' : 'more'} than £${p}.`], ['rounded-number-wrong-way', `£${10 * (k + o) * p}`, `${n} was rounded ${way} to ${10 * (k + o)}. It is only 1 ${up ? 'less' : 'more'} than ${10 * k}.`]],
          why: `${n} ≈ ${10 * k} and ${pounds(price)} ≈ £${p}. ${10 * k} × £${p} = £${10 * k * p}.` };
      },
    },
    spot: {
      'lost-a-zero': (r) => {
        const A = r.int(2, 9), B = r.int(2, 9), a = A * 100 + r.nz(-12, 12), b = B * 10 + r.nz(-2, 2);
        return { q: `Estimate ${a} × ${b}.`, lines: [`${a} ≈ ${A * 100} and ${b} ≈ ${B * 10}`, maybe(r, `${A} × ${B} = ${A * B}`), [`${A * 100} × ${B * 10} = ${c(A * B * 100)}`], maybe(r, `So ${a} × ${b} is about ${c(A * B * 100)}`)], got: c(A * B * 100), a: c(A * B * 1000),
          why: `A zero was lost. ${A * 100} has 2 zeros and ${B * 10} has 1 zero, so put 3 zeros after ${A * B}.`, fix: [`${A * 100} × ${B * 10} = ${c(A * B * 1000)}`] };
      },
      'rounded-down': (r) => {
        const A = r.int(3, 9), B = r.int(2, 9), a = A * 100 - r.int(4, 20), b = B * 10 + r.int(1, 3), two = r.shuffle([[`${a} rounds to ${(A - 1) * 100}`], `${b} rounds to ${B * 10}`]);
        return { q: `Estimate ${a} × ${b}. Round ${a} to the nearest 100 and ${b} to the nearest 10.`, lines: [...two, `${(A - 1) * 100} × ${B * 10} = ${c((A - 1) * B * 1000)}`], got: c((A - 1) * B * 1000), a: c(A * B * 1000),
          why: `The tens digit in ${a} is ${dig(a, 1)}, so round up to ${A * 100}.`, fix: [`${a} rounds to ${A * 100}`, `${A * 100} × ${B * 10} = ${c(A * B * 1000)}`] };
      },
      'did-not-notice': (r) => {
        const p = r.not(31, 79, [40, 45, 50, 55, 60, 65, 70, 75]), q = r.not(31, 79, [40, 45, 50, 55, 60, 65, 70, 75]), w = p * q * 10, e = r10(p) * r10(q); if (p === q) return null;
        return { q: `Could ${p} × ${q} = ${c(w)} be right? Use an estimate.`, lines: [`${p} ≈ ${r10(p)} and ${q} ≈ ${r10(q)}`, `${r10(p)} × ${r10(q)} = ${c(e)}`, [`${c(w)} is close to ${c(e)}`], `Answer: it could be right`], got: 'it could be right', a: 'it is wrong', form: true,
          why: `${c(w)} is about 10 times as big as ${c(e)}. Count the digits.`, fix: [`${c(w)} is much bigger than ${c(e)}`, 'Answer: it is wrong'] };
      },
      'wrong-direction': (r) => {
        const k = r.int(2, 5), p = r.int(3, 9), up = r.chance(0.5), n = up ? 10 * k - 1 : 10 * k + 1, price = up ? p - 0.05 : p + 0.05, e = `£${10 * k * p}`, w = up ? 'up' : 'down', bad = up ? 'more' : 'less', good = up ? 'less' : 'more';
        return { q: `${n} books cost ${pounds(price)} each. Is the total more or less than ${e}?`, lines: [maybe(r, `${n} ≈ ${10 * k} and ${pounds(price)} ≈ £${p}`), `Estimate: ${10 * k} × £${p} = ${e}`, `Both numbers were rounded ${w}`, [`So the estimate is too ${up ? 'small' : 'big'}`], `Answer: ${bad} than ${e}`], got: bad, a: good,
          why: `Rounding both numbers ${w} makes the estimate ${up ? 'bigger' : 'smaller'} than the real total.`, fix: [`So the estimate is too ${up ? 'big' : 'small'}`, `Answer: ${good} than ${e}`] };
      },
      'rounded-to-wrong-place': (r) => {
        const a = r.int(6, 9) * 1000 + r.int(110, 390), b = r.int(1, 4) * 1000 + r.int(60, 390), P = r100(a); if (P % 1000 === 0) return null;
        return { q: `Estimate ${c(a)} − ${c(b)}. Round each number to the nearest 1000.`, lines: [[`${c(a)} to the nearest 1000 is ${c(P)}`], `${c(b)} to the nearest 1000 is ${c(r1000(b))}`, `${c(P)} − ${c(r1000(b))} = ${c(P - r1000(b))}`], got: c(P - r1000(b)), a: c(r1000(a) - r1000(b)),
          why: `${c(P)} is rounded to the nearest 100, not to the nearest 1000.`, fix: [`${c(a)} to the nearest 1000 is ${c(r1000(a))}`, `${c(r1000(a))} − ${c(r1000(b))} = ${c(r1000(a) - r1000(b))}`] };
      },
    },
  });

  /* ---------- 5.02.04 Multi-step word problems ---------- */
  const BUY = [['a bike', 'a helmet'], ['a tablet', 'a case'], ['a guitar', 'some lessons'], ['a camera', 'a bag']];
  play('5.02.04', {
    quick: {
      'money-left': (r) => {
        const S = r.int(8, 25) * 100 + r.pick([0, 50]), a = r.int(15, 49) * 10, b = r.int(6, 14) * 10 + 5, [i, j] = r.pick(BUY), nm = r.name(); if (S - a - b === a + b) return null;
        return { q: `${nm} has saved £${c(S)}. ${nm} buys ${i} for £${a} and ${j} for £${b}. How much money is left?`, a: `£${c(S - a - b)}`,
          x: [['stopped-after-first-step', `£${c(a + b)}`, 'This is the money spent. The question asks how much is left.'], ['added-second-amount', `£${c(S - a + b)}`, `The £${b} was added. It was spent as well, so take it away.`]],
          why: `Spent: £${a} + £${b} = £${a + b}. Left: £${c(S)} − £${a + b} = £${c(S - a - b)}.` };
      },
      'some-go-some-come': (r) => {
        const s = r.int(100, 199) * 100, g = r.int(11, 29) * 100, b = r.int(11, 29) * 100; if (g === b) return null;
        return { q: `A library had ${c(s)} books. It gave away ${c(g)} and bought ${c(b)} new ones. How many books does it have now?`, a: c(s - g + b),
          x: [['took-away-both', c(s - g - b), `The library bought ${c(b)} books, so that number should be added.`], ['wrong-way-round', c(s + g - b), 'The adding and taking away are swapped. Giving away takes books off, and buying adds books.']],
          why: `${c(s)} − ${c(g)} = ${c(s - g)}, then ${c(s - g)} + ${c(b)} = ${c(s - g + b)}.` };
      },
      'miles-after-june': (r) => {
        const s = r.int(300, 499) * 100, y = r.int(80, 140) * 100, j = r.int(30, 69) * 100, e = s + y; if (y - j === j) return null;
        return { q: `A car had done ${c(s)} miles at the start of a year and ${c(e)} miles at the end. It did ${c(j)} miles by the end of June. How many miles did it do after June?`, a: `${c(y - j)} miles`,
          x: [['stopped-after-first-step', `${c(y)} miles`, 'This is for the whole year. Take away the miles done by the end of June.'], ['forgot-start-number', `${c(e - j)} miles`, `The car had already done ${c(s)} miles before the year began. Take those away too.`]],
          why: `Whole year: ${c(e)} − ${c(s)} = ${c(y)}. After June: ${c(y)} − ${c(j)} = ${c(y - j)}.` };
      },
      'choose-the-steps': (r) => {
        const s = r.int(30, 60) * 100, a = r.int(11, 19) * 50, b = r.int(5, 10) * 50 + 20, [thing, act] = r.pick([['badges', 'sells'], ['stickers', 'sells'], ['tickets', 'sells'], ['leaflets', 'gives out']]);
        return { q: `A shop has ${c(s)} ${thing}. It ${act} ${a} on Monday and ${b} on Tuesday. How do you find how many are left?`, a: `Add ${a} and ${b}, then take this from ${c(s)}.`,
          x: [['added-second-amount', `Take ${a} from ${c(s)}, then add ${b}.`, `Tuesday’s ${b} went as well, so it must not be added back on.`], ['stopped-after-first-step', `Add ${a} and ${b}. This is how many are left.`, 'This is how many have gone, not how many are left.']],
          why: `Find how many have gone first, then take that away from ${c(s)}.` };
      },
      'how-many-more': (r) => {
        const a = r.int(21, 49) * 10, b = r.int(21, 49) * 10, d = r.int(6, 19) * 10, k = a + b - d; if (k <= Math.max(a, b) || a === b) return null;
        const act = r.pick(['cans', 'bottles', 'stamps', 'shells']);
        return { q: `Red class collects ${a} ${act}, Blue class collects ${b} and Green class collects ${k}. How many more do Red and Blue have together than Green?`, a: String(d),
          x: r.shuffle([['stopped-after-first-step', String(a + b), `This is how many Red and Blue have together. Now compare it with Green’s ${k}.`], ['added-all-three', c(a + b + k), '“How many more” means find the difference, so subtract. This adds all three.'],
            ['used-only-one-class', String(k - a), `This compares Green with Red only. Add Red and Blue together first.`]]).slice(0, 2),
          why: `Red and Blue: ${a} + ${b} = ${a + b}. Then ${a + b} − ${k} = ${d}.` };
      },
    },
    spot: {
      'took-away-new-books': (r) => {
        const s = r.int(100, 199) * 100, g = r.int(11, 29) * 100, b = r.int(11, 29) * 100;
        return { q: `A library had ${c(s)} books. It gave away ${c(g)} and bought ${c(b)} new ones. How many books does it have now?`, lines: [`After giving away: ${c(s)} − ${c(g)} = ${c(s - g)}`, [`Books now = ${c(s - g)} − ${c(b)}`], `= ${c(s - g - b)}`], got: c(s - g - b), a: c(s - g + b),
          why: 'The library bought these books, so it has more. Add them.', fix: [`Books now = ${c(s - g)} + ${c(b)}`, `= ${c(s - g + b)}`] };
      },
      'added-second-amount': (r) => {
        const S = r.int(8, 25) * 100, a = r.int(15, 49) * 10, b = r.int(6, 14) * 10, [i, j] = r.pick(BUY);
        return { q: `You have £${c(S)}. You buy ${i} for £${a} and ${j} for £${b}. How much money is left?`, lines: [[`Money left = £${c(S)} − £${a} + £${b}`], maybe(r, `£${c(S)} − £${a} = £${c(S - a)}`), `= £${c(S - a + b)}`], got: `£${c(S - a + b)}`, a: `£${c(S - a - b)}`,
          why: `The £${b} was spent too, so take it away. Do not add it.`, fix: [`Money left = £${c(S)} − £${a} − £${b}`, `= £${c(S - a - b)}`] };
      },
      'stopped-too-soon': (r) => {
        const t = r.int(25, 60) * 1000, a = r.int(20, 99) * 100, b = r.int(20, 99) * 100; if (a === b || t - a - b === a + b) return null;
        return { q: `A charity needs £${c(t)}. It raised £${c(a)} in May and £${c(b)} in June. How much more does it need?`, lines: [maybe(r, 'First find how much it raised'), `£${c(a)} + £${c(b)} = £${c(a + b)}`, [`It still needs £${c(a + b)}`]], got: `£${c(a + b)}`, a: `£${c(t - a - b)}`,
          why: `£${c(a + b)} is the money already raised. There is one more step.`, fix: [`Raised: £${c(a + b)}`, `Still needed: £${c(t)} − £${c(a + b)} = £${c(t - a - b)}`] };
      },
      'forgot-start-number': (r) => {
        const s = r.int(300, 499) * 100, y = r.int(80, 140) * 100, j = r.int(30, 69) * 100, e = s + y;
        return { q: `A car had done ${c(s)} miles at the start of a year and ${c(e)} miles at the end. It did ${c(j)} miles by the end of June. How many miles did it do after June?`, lines: [[`Miles in the whole year = ${c(e)}`], `After June: ${c(e)} − ${c(j)}`, `= ${c(e - j)} miles`], got: `${c(e - j)} miles`, a: `${c(y - j)} miles`,
          why: `The car had done ${c(s)} miles before the year began. The miles in the year are the difference.`, fix: [`Miles in the whole year = ${c(e)} − ${c(s)} = ${c(y)}`, `After June: ${c(y)} − ${c(j)} = ${c(y - j)} miles`] };
      },
      'missed-carry-in-total': (r) => {
        const S = r.int(12, 25) * 100, a = r.int(151, 499), b = r.int(61, 299), t = a + b; if (!carries(a, b).length || carries(a, b).length !== 1 || carries(a, b)[0] > 1) return null;
        const w = t - 10 ** (carries(a, b)[0] + 1), [i, j] = r.pick(BUY);
        return { q: `You have £${c(S)}. You buy ${i} for £${a} and ${j} for £${b}. How much money is left?`, lines: [maybe(r, 'Find the money spent, then take it away'), [`Spent: £${a} + £${b} = £${w}`], `Left: £${c(S)} − £${w} = £${c(S - w)}`], got: `£${c(S - w)}`, a: `£${c(S - t)}`,
          why: `The adding is wrong. A carried 1 was missed.`, fix: [`Spent: £${a} + £${b} = £${t}`, `Left: £${c(S)} − £${t} = £${c(S - t)}`] };
      },
      'added-to-compare': (r) => {
        const a = r.int(21, 49) * 10, b = r.int(21, 49) * 10, d = r.int(6, 19) * 10, k = a + b - d; if (k <= Math.max(a, b) || a === b) return null;
        return { q: `Red class collects ${a} cans, Blue class collects ${b} and Green class collects ${k}. How many more do Red and Blue have together than Green?`, lines: [`Red and Blue together: ${a} + ${b} = ${a + b}`, maybe(r, `Green has ${k}`), [`How many more = ${a + b} + ${k}`], `= ${c(a + b + k)}`], got: c(a + b + k), a: String(d),
          why: '“How many more” means find the difference, so subtract.', fix: [`How many more = ${a + b} − ${k}`, `= ${d}`] };
      },
    },
  });

  /* ---------- 5.02.05 Long multiplication ---------- */
  const digits = (v) => String(v).split('').map(Number);
  /** the lattice for a two-digit × two-digit sum, filled in but not added */
  const lattice = (a, b) => ({ w: 42, h: 36, alt: `A lattice for ${a} × ${b}. ${digits(a).map((x) => digits(b).map((y) => `The ${x} × ${y} box shows ${String(x * y).padStart(2, '0').split('').join(' and ')}.`).join(' ')).join(' ')}`,
    draw: (d) => {
      const x0 = 8, y0 = 7, z = 13, S = digits(a), T = digits(b);
      for (let i = 0; i <= 2; i++) { d.line(x0 + i * z, y0, x0 + i * z, y0 + 2 * z); d.line(x0, y0 + i * z, x0 + 2 * z, y0 + i * z); }
      S.forEach((x, i) => d.text(String(x), x0 + i * z + z / 2, y0 - 3.4, { bold: true, size: 10 }));
      T.forEach((y, j) => d.text(String(y), x0 + 2 * z + 3.6, y0 + j * z + z / 2, { bold: true, size: 10 }));
      S.forEach((x, i) => T.forEach((y, j) => {
        const p = x * y, X = x0 + i * z, Y = y0 + j * z;
        d.line(X + z, Y, X, Y + z, { w: 0.2 }); d.text(String(Math.floor(p / 10)), X + z * 0.29, Y + z * 0.3, { size: 9 }); d.text(String(p % 10), X + z * 0.71, Y + z * 0.72, { size: 9 });
      }));
    } });
  /** the numbers in each diagonal, from the bottom right */
  const bands = (a, b) => { const [p, q] = digits(a), [s, t] = digits(b), T = (v) => Math.floor(v / 10), U = (v) => v % 10; return [[U(q * t)], [T(q * t), U(p * t), U(q * s)], [T(p * t), U(p * s), T(q * s)], [T(p * s)]]; };
  const sum = (l) => l.reduce((x, y) => x + y, 0);
  play('5.02.05', {
    quick: {
      'short-multiplication': (r) => {
        const a = r.int(123, 898), k = r.int(3, 9), D = digits(a).reverse(); if (D[0] * k < 10 || D[1] * k < 10 || D[0] === 0 || D[1] === 0) return null;
        const none = +(D[2] * k + '' + ((D[1] * k) % 10) + ((D[0] * k) % 10)); let cy = 0, early = '';
        D.forEach((x, i) => { const v = (x + cy) * k; early = (i === 2 ? v : v % 10) + early; cy = Math.floor(v / 10); });
        return { q: `Work out ${a} × ${k}.`, a: c(a * k),
          x: r.shuffle([['did-not-add-carry', c(none), `Units: ${D[0]} × ${k} = ${D[0] * k}, so carry ${Math.floor((D[0] * k) / 10)}. The carried numbers were not added on.`], ['added-carry-too-early', c(+early), 'The carried number was added before multiplying. Multiply first, then add it.'],
            ['missed-first-carry', c(a * k - 10 * Math.floor((D[0] * k) / 10)), `Units: ${D[0]} × ${k} = ${D[0] * k}, so carry ${Math.floor((D[0] * k) / 10)}. It was not added on in the tens column.`]]).slice(0, 2),
          why: `${D[2] * 100} × ${k} = ${c(D[2] * 100 * k)}, ${D[1] * 10} × ${k} = ${D[1] * 10 * k} and ${D[0]} × ${k} = ${D[0] * k}. Together they make ${c(a * k)}.` };
      },
      'two-digit-by-two-digit': (r) => {
        const p = r.int(2, 9), q = r.int(2, 9), t = r.int(2, 9), u = r.int(2, 9), a = p * 10 + q, b = t * 10 + u, skip = r.int(0, 2);
        return { q: `Work out ${a} × ${b}.`, a: c(a * b),
          x: [['tens-by-tens-and-units-by-units', c(p * t * 100 + q * u), `This works out only ${p * 10} × ${t * 10} and ${q} × ${u}. Every part of ${a} must be multiplied by every part of ${b}.`], ['no-placeholder-zero', c(a * u + a * t), `This multiplies by ${t} and ${u}. The ${t} means ${t * 10}, so the tens row needs a placeholder 0.`],
            ['zero-on-both-rows', c(a * u * 10 + a * t * 10), `A placeholder 0 was put on both rows. Only the tens row needs it. The first row is ${a} × ${u} = ${a * u}.`]].filter((o, i) => i !== skip),
          why: `${a} × ${u} = ${a * u} and ${a} × ${t * 10} = ${c(a * t * 10)}. ${a * u} + ${c(a * t * 10)} = ${c(a * b)}.` };
      },
      'three-digit-by-two-digit': (r) => {
        const a = r.int(12, 49) * 10 + r.int(1, 6), t = r.int(1, 4), u = r.int(2, 9), b = t * 10 + u, x = a * u, y = a * t * 10, bad = +[...Array(6).keys()].map((i) => (dig(x, i) + dig(y, i)) % 10).reverse().join(''); if (bad === x + y || bad < y) return null;
        return { q: `Work out ${a} × ${b}.`, a: c(a * b),
          x: r.shuffle([['no-placeholder-zero', c(x + a * t), `The tens row was ${a} × ${t}, not ${a} × ${t * 10}. Put the placeholder 0 on the tens row first.`], ['did-not-carry-when-adding', c(bad), `The two rows, ${c(x)} and ${c(y)}, are right. A carried 1 was missed when they were added.`],
            ['zero-on-both-rows', c(x * 10 + y), `A placeholder 0 was put on both rows. Only the tens row needs it. The first row is ${a} × ${u} = ${c(x)}.`]]).slice(0, 2),
          why: `${a} × ${u} = ${c(x)} and ${a} × ${t * 10} = ${c(y)}. ${c(x)} + ${c(y)} = ${c(a * b)}.` };
      },
      'tens-row': (r) => {
        const a = r.int(112, 449), t = r.int(2, 5), u = r.int(3, 9), b = t * 10 + u; if (t === u) return null;
        return { q: `You use long multiplication for ${a} × ${b}. The first row is ${a} × ${u}. What is the second row?`, a: c(a * t * 10),
          x: r.shuffle([['no-placeholder-zero', c(a * t), `This is ${a} × ${t}. The ${t} is in the tens column, so it means ${t * 10}.`], ['multiplied-by-whole-number', c(a * b), `This is ${a} × ${b}, the answer to the whole question. The second row is only for the tens.`],
            ['used-units-digit', c(a * u * 10), `This is ${a} × ${u * 10}. The second row uses the tens digit of ${b}, which is ${t}.`]]).slice(0, 2),
          why: `The second row is ${a} × ${t * 10}. Write the placeholder 0, then ${a} × ${t} = ${c(a * t)}, which gives ${c(a * t * 10)}.` };
      },
      'lattice': (r) => {
        const a = r.int(23, 98), b = r.int(23, 98), B = bands(a, b).map(sum), v = a * b, w = String(v); if (a % 10 < 2 || b % 10 < 2 || w.length !== 4 || B[3] > 9 || B[1] < 10 || a === b) return null;
        const none = +B.slice().reverse().map((x) => x % 10).join(''), order = +(w.slice(2) + w.slice(0, 2)); if (none === v || order === v || order < 1000 || none < 1000) return null;
        return { q: `This lattice for ${a} × ${b} is filled in. Add along the diagonals. What is the answer?`, diagram: lattice(a, b), a: c(v),
          x: [['did-not-carry', c(none), `One diagonal adds up to ${B[1]}. Write ${B[1] % 10} and carry ${Math.floor(B[1] / 10)} into the next diagonal.`], ['read-in-wrong-order', c(order), 'These are the right digits in the wrong order. Read down the left side first, then along the bottom.']],
          why: `From the bottom right, the diagonals add up to ${B.join(', ')}. Carry the tens each time to get ${c(v)}.` };
      },
    },
    spot: {
      'no-placeholder-zero': (r) => {
        const a = r.int(112, 449), t = r.int(2, 5), u = r.int(2, 9), b = t * 10 + u;
        return { q: `Work out ${a} × ${b}.`, lines: [`${a} × ${u} = ${c(a * u)}`, [`${a} × ${t * 10} = ${c(a * t)}`], `${c(a * u)} + ${c(a * t)} = ${c(a * (t + u))}`], got: c(a * (t + u)), a: c(a * b),
          why: `${c(a * t)} is ${a} × ${t}. The placeholder 0 is missing from the tens row.`, fix: [`${a} × ${t * 10} = ${c(a * t * 10)}`, `${c(a * u)} + ${c(a * t * 10)} = ${c(a * b)}`] };
      },
      'did-not-add-carry': (r) => {
        const a = r.int(123, 898), k = r.int(3, 9), [h, t, u] = digits(a), C = Math.floor((u * k) / 10), C2 = Math.floor((t * k) / 10), g = +(h * k + C2 + '' + ((t * k) % 10) + ((u * k) % 10)); if (!C || !t || !C2) return null;
        return { q: `Work out ${a} × ${k}.`, lines: [`Units: ${u} × ${k} = ${u * k}, carry ${C}`, [`Tens: nothing to add, so ${t} × ${k} = ${t * k}, carry ${C2}`], `Hundreds: ${h} × ${k} + ${C2} = ${h * k + C2}`, `Answer: ${c(g)}`], got: c(g), a: c(a * k),
          why: `The ${C} carried from the units must be added in the tens column.`, fix: [`Tens: ${t} × ${k} + ${C} = ${t * k + C}`, `Answer: ${c(a * k)}`] };
      },
      'only-two-parts': (r) => {
        const p = r.int(2, 9), q = r.int(2, 9), t = r.int(2, 9), u = r.int(2, 9), a = p * 10 + q, b = t * 10 + u, g = p * t * 100 + q * u;
        return { q: `Work out ${a} × ${b}.`, lines: [maybe(r, `${a} = ${p * 10} + ${q} and ${b} = ${t * 10} + ${u}`), [`${a} × ${b} = ${p * 10} × ${t * 10} + ${q} × ${u}`], `= ${c(p * t * 100)} + ${q * u}`, `= ${c(g)}`], got: c(g), a: c(a * b),
          why: `Two parts are missing: ${p * 10} × ${u} and ${q} × ${t * 10}. Multiply every part by every part.`, fix: [`${a} × ${u} = ${a * u}`, `${a} × ${t * 10} = ${c(a * t * 10)}`, `${a * u} + ${c(a * t * 10)} = ${c(a * b)}`] };
      },
      'split-into-digits': (r) => {
        const a = r.int(112, 449), t = r.int(2, 5), u = r.int(2, 9), b = t * 10 + u; if (t === u) return null;
        return { q: `Work out ${a} × ${b}.`, lines: [[`${b} = ${t} + ${u}`], `${a} × ${t} = ${c(a * t)} and ${a} × ${u} = ${c(a * u)}`, `${c(a * t)} + ${c(a * u)} = ${c(a * (t + u))}`], got: c(a * (t + u)), a: c(a * b),
          why: `The ${t} is in the tens column, so ${b} is ${t * 10} + ${u}.`, fix: [`${b} = ${t * 10} + ${u}`, `${a} × ${t * 10} = ${c(a * t * 10)} and ${a} × ${u} = ${c(a * u)}`, `${c(a * t * 10)} + ${c(a * u)} = ${c(a * b)}`] };
      },
      'added-rows-wrongly': (r) => {
        const a = r.int(112, 449), t = r.int(2, 5), u = r.int(3, 9), b = t * 10 + u, x = a * u, y = a * t * 10, v = x + y, k = [1, 2, 3].filter((i) => (x % 10 ** i) + (y % 10 ** i) >= 10 ** i); if (!k.length) return null;
        const g = v - 10 ** k[k.length - 1];
        return { q: `Work out ${a} × ${b}.`, lines: [`${a} × ${u} = ${c(x)}`, `${a} × ${t * 10} = ${c(y)}`, [`${c(x)} + ${c(y)} = ${c(g)}`]], got: c(g), a: c(v),
          why: 'The two rows are right, but a carried 1 was missed when they were added.', fix: [`${c(x)} + ${c(y)} = ${c(v)}`] };
      },
      'lattice-missed-carry': (r) => {
        const a = r.int(23, 98), b = r.int(23, 98), L = bands(a, b), B = L.map(sum), k = Math.floor(B[1] / 10), k2 = Math.floor(B[2] / 10), g = a * b - 100 * k; if (a % 10 < 2 || b % 10 < 2 || !k || B[3] < 1 || a === b || g < 1000 || B[3] + k2 > 9) return null;
        return { q: `Use the lattice to work out ${a} × ${b}.`, diagram: lattice(a, b), lines: [`Bottom right diagonal: ${B[0]}`, `Next: ${L[1].join(' + ')} = ${B[1]}, carry ${k}`, [`Next: no carry, so ${L[2].join(' + ')} = ${B[2]}${k2 ? `, carry ${k2}` : ''}`], `Last: ${B[3]}${k2 ? ` + ${k2} = ${B[3] + k2}` : ''}`, `Answer: ${c(g)}`], got: c(g), a: c(a * b),
          why: `The diagonal before made ${B[1]}, so ${k} must be carried into this one.`, fix: [`${L[2].join(' + ')} + ${k} = ${B[2] + k}`, `Answer: ${c(a * b)}`] };
      },
    },
  });

  /* ---------- 5.02.06 Mental multiplying and dividing ---------- */
  const SLIPS = [[6, 7, 44], [7, 8, 54], [6, 8, 46], [9, 6, 56], [8, 8, 62], [7, 7, 47], [8, 9, 74], [7, 9, 61], [4, 8, 34], [7, 4, 26], [6, 6, 35], [9, 4, 38]];
  play('5.02.06', {
    quick: {
      'tens-times-tens': (r) => {
        const a = r.int(3, 9), b = r.int(3, 9), p = a * b, more = r.chance(0.5);
        return { q: `Use ${a} × ${b} = ${p} to work out ${a * 10} × ${b * 10}.`, a: c(p * 100),
          x: [['only-one-times-10', c(p * 10), `Both numbers are 10 times bigger, so × 10 twice. This only does it once.`], more ? ['one-zero-too-many', c(p * 1000), `10 × 10 is 100, not 1000. This is ${p} × 1000.`] : ['added-the-numbers', c(a * 10 + b * 10), `This is ${a * 10} + ${b * 10}. The question says multiply.`]],
          why: `${a * 10} × ${b * 10} = ${a} × ${b} × 10 × 10 = ${p} × 100 = ${c(p * 100)}.` };
      },
      'hundreds-shared': (r) => {
        const a = r.int(3, 9), b = r.int(3, 9), p = a * b, s = b === 9 ? 8 : b === 3 ? 4 : b + r.pick([-1, 1]);
        return { q: `Work out ${c(p * 100)} ÷ ${a}.`, a: String(b * 100),
          x: [['lost-a-zero', String(b * 10), `${c(p * 100)} is ${p} hundreds, so the answer is ${b} hundreds, not ${b} tens.`], ['wrong-table-fact', String(s * 100), `${a} × ${s} = ${a * s}, not ${p}. Check the times table fact.`]],
          why: `${p} ÷ ${a} = ${b}, so ${p} hundreds ÷ ${a} = ${b} hundreds. Check: ${b * 100} × ${a} = ${c(p * 100)}.` };
      },
      'divide-by-tens': (r) => {
        const a = r.int(3, 9), b = r.int(3, 9), p = a * b, s = a === 3 ? 4 : a === 9 ? 8 : a + r.pick([-1, 1]), less = r.chance(0.5);
        return { q: `Work out ${c(p * 100)} ÷ ${b * 10}.`, a: String(a * 10),
          x: [['divided-by-units-only', String(a * 100), `This is ${c(p * 100)} ÷ ${b}. Divide by ${b * 10}, which gives an answer 10 times smaller.`], less ? ['divided-too-many-times', String(a), `${a} × ${b * 10} is only ${a * b * 10}. A zero has been lost.`] : ['wrong-table-fact', String(s * 10), `${s} × ${b} = ${s * b}, not ${p}. Check the times table fact.`]],
          why: `Divide both by 10: ${p * 10} ÷ ${b} = ${a * 10}. Check: ${a * 10} × ${b * 10} = ${c(p * 100)}.` };
      },
      'which-is-equal': (r) => {
        const five = r.chance(0.5), n = r.int(6, 24) * 2, m = five ? 25 : r.pick([15, 35, 45]);
        return { q: `Use double and halve. Which has the same answer as ${m} × ${n}?`, a: `${m * 2} × ${n / 2}`,
          x: [['doubled-both', `${m * 2} × ${n * 2}`, 'Both numbers were doubled, so the answer is 4 times too big. Double one and halve the other.'], ['doubled-only', `${m * 2} × ${n}`, `Only the ${m} was changed. If you double one number, you must halve the other.`]],
          why: `Double ${m} to get ${m * 2}, and halve ${n} to get ${n / 2}. The answer stays the same.` };
      },
      'double-and-halve-twice': (r) => {
        const m = r.int(3, 16), n = 4 * m;
        return { q: `Work out 25 × ${n} in your head.`, a: c(100 * m),
          x: r.shuffle([['halved-once', c(200 * m), `25 was doubled twice to make 100, but ${n} was only halved once. Halve it twice.`], ['did-not-halve', c(100 * n), `This is 100 × ${n}. Each time you double 25, you must halve ${n}.`],
            ['doubled-once', c(50 * m), `This is 50 × ${m}. ${n} was halved twice, so 25 must be doubled twice to make 100.`]]).slice(0, 2),
          why: `25 × ${n} = 50 × ${n / 2} = 100 × ${m} = ${c(100 * m)}.` };
      },
    },
    spot: {
      'only-one-times-10': (r) => {
        const a = r.int(3, 9), b = r.int(3, 9), p = a * b;
        return { q: `Work out ${a * 10} × ${b * 10}.`, lines: [`${a} × ${b} = ${p}`, maybe(r, 'Both numbers are 10 times bigger'), [`${a * 10} × ${b * 10} = ${p} × 10`], `= ${p * 10}`], got: String(p * 10), a: c(p * 100),
          why: 'Both numbers are 10 times bigger, so multiply by 10 twice. That is × 100.', fix: [`${a * 10} × ${b * 10} = ${p} × 100`, `= ${c(p * 100)}`] };
      },
      'divided-by-units-only': (r) => {
        const a = r.int(3, 9), b = r.int(3, 9), p = a * b;
        return { q: `Work out ${c(p * 100)} ÷ ${b * 10}.`, lines: [maybe(r, `${p} ÷ ${b} = ${a}`), [`${c(p * 100)} ÷ ${b * 10} = ${c(p * 100)} ÷ ${b}`], `= ${a * 100}`, maybe(r, `Answer: ${a * 100}`)], got: String(a * 100), a: String(a * 10),
          why: `The ${b * 10} was changed to ${b}, but ${c(p * 100)} was not changed. Divide both numbers by 10.`, fix: [`${c(p * 100)} ÷ ${b * 10} = ${p * 10} ÷ ${b}`, `= ${a * 10}`] };
      },
      'hundreds-became-tens': (r) => {
        const a = r.int(3, 9), b = r.int(3, 9), p = a * b;
        return { q: `Work out ${c(p * 100)} ÷ ${a}.`, lines: [`${c(p * 100)} is ${p} hundreds`, `${p} ÷ ${a} = ${b}`, [`${p} hundreds ÷ ${a} = ${b} tens`], `Answer: ${b * 10}`], got: String(b * 10), a: String(b * 100),
          why: `Hundreds shared into ${a} equal groups are still hundreds.`, fix: [`${p} hundreds ÷ ${a} = ${b} hundreds`, `Answer: ${b * 100}`] };
      },
      'doubled-both': (r) => {
        const n = r.int(4, 16) * 2, m = r.pick([25, 15, 35, 45]);
        return { q: `Work out ${m} × ${n}. Use double and halve.`, lines: [[`${m} × ${n} = ${m * 2} × ${n * 2}`], `${m * 2} × ${n * 2} = ${c(4 * m * n)}`, maybe(r, `So ${m} × ${n} = ${c(4 * m * n)}`)], got: c(4 * m * n), a: c(m * n),
          why: 'Both numbers were doubled. Double one number and halve the other.', fix: [`${m} × ${n} = ${m * 2} × ${n / 2}`, `= ${c(m * n)}`] };
      },
      'wrong-table-fact': (r) => {
        const [x, y, w] = r.pick(SLIPS), [a, b] = r.shuffle([x, y]), T = r.pick([[10, 10], [10, 1], [1, 100], [100, 1], [1, 10]]), z = T[0] * T[1];
        return { q: `Work out ${a * T[0]} × ${b * T[1]}.`, lines: [[`${a} × ${b} = ${w}`], `Then multiply by ${z}`, `${w} × ${z} = ${c(w * z)}`], got: c(w * z), a: c(x * y * z),
          why: `The times table fact is wrong. The rest of the method is fine.`, fix: [`${a} × ${b} = ${x * y}`, `${x * y} × ${z} = ${c(x * y * z)}`] };
      },
      'stopped-halving': (r) => {
        const m = r.int(3, 16), n = 4 * m;
        return { q: `Work out 25 × ${n}. Use double and halve.`, lines: [`25 × ${n} = 50 × ${n / 2}`, [`50 × ${n / 2} = 100 × ${n / 2}`], `Answer: ${c(50 * n)}`], got: c(50 * n), a: c(100 * m),
          why: `50 was doubled to 100, but ${n / 2} was not halved.`, fix: [`50 × ${n / 2} = 100 × ${m}`, `Answer: ${c(100 * m)}`] };
      },
    },
  });

  /* ---------- 5.02.07 Short division with remainders ---------- */
  const rem = (q, r) => c(q) + (r ? ' r ' + r : '');
  /** a three-digit N ÷ d one digit at a time: [number divided, answer digit, remainder] */
  const bus = (N, d) => { let k = 0; return digits(N).map((x) => { const v = k * 10 + x, q = Math.floor(v / d); k = v % d; return [v, q, k]; }); };
  const step = ([v, q, k], d) => `${v} ÷ ${d} = ${rem(q, k)}`;
  play('5.02.07', {
    quick: {
      'zero-in-the-answer': (r) => {
        const d = r.int(3, 9), a = r.int(1, 9), e = r.int(1, 9), k = r.int(1, d - 1), q = a * 100 + e, N = d * q + k; if (N < 1000 || N > 9999) return null;
        return { q: `Work out ${c(N)} ÷ ${d}.`, a: rem(q, k),
          x: [['left-out-zero', rem(a * 10 + e, k), `A 0 is missing. When a digit is too small to divide, write 0 on top and carry it on.`], ['zero-in-wrong-place', rem(a * 100 + e * 10, k), `The 0 is in the wrong place. It goes on top of the digit that was too small, not at the end.`]],
          why: `The tens digit of the answer is 0, so write 0 on top. Check: ${d} × ${q} + ${k} = ${c(N)}.` };
      },
      'carry-the-remainder': (r) => {
        const d = r.int(3, 8), q = r.int(112, 299), k = r.int(1, d - 1), N = d * q + k, B = bus(N, d); if (N > 999 || Math.floor(N / 100) < d || !B[0][2] || !B[1][2] || q % 10 === 0 || Math.floor(q / 10) % 10 === 0) return null;
        const D = digits(N), none = +D.map((x) => Math.floor(x / d)).join(''), half = +(String(B[0][1]) + B[1][1] + Math.floor(D[2] / d)); if (half === q) return null;
        const nr = D[2] % d; if (!nr || none < 100) return null; // every answer has three digits and a remainder, so the right one does not stand out
        return { q: `Work out ${N} ÷ ${d}.`, a: rem(q, k),
          x: [['did-not-carry-remainders', rem(none, nr), `${D[0]} ÷ ${d} = ${B[0][1]} r ${B[0][2]}. The remainder ${B[0][2]} must be carried to the next digit.`], ['missed-second-carry', rem(half, nr), `${B[1][0]} ÷ ${d} = ${B[1][1]} r ${B[1][2]}. That ${B[1][2]} was not carried to the last digit.`]],
          why: `${B.map((x) => step(x, d)).join(', ')}. Read the answer along the top: ${rem(q, k)}.` };
      },
      'size-of-remainder': (r) => {
        const d = r.int(4, 9), q = r.int(5, 11), k = r.int(1, d - 1), N = d * q + k; if (k === d - k) return null;
        return { q: `Work out ${N} ÷ ${d}.`, a: `${q} r ${k}`,
          x: [['remainder-too-big', `${q - 1} r ${k + d}`, `The remainder must be smaller than ${d}. You can take out one more ${d}.`], ['went-past', `${q + 1} r ${d - k}`, `${d} × ${q + 1} = ${d * (q + 1)}, which is more than ${N}. Stop at the multiple just below ${N}.`]],
          why: `${d} × ${q} = ${d * q}, and ${N} − ${d * q} = ${k}. So the answer is ${q} remainder ${k}.` };
      },
      'remainder-as-fraction': (r) => {
        const d = r.int(3, 9), q = r.int(3, 12), k = r.int(1, d - 1); if (k >= q || q === d || gcd(k, d) > 1 || gcd(k, q) > 1) return null;
        return { q: `${d * q + k} ÷ ${d} = ${q} r ${k}\nWrite the answer as a mixed number.`, a: `${q}{${k}|${d}}`,
          x: [['remainder-over-answer', `${q}{${k}|${q}}`, `The remainder goes over ${d}, the number you divided by. It does not go over the answer.`], ['remainder-as-decimal', `${q}.${k}`, `${q}.${k} means ${q}{${k}|10}. The remainder is out of ${d}, not out of 10.`]],
          why: `${k} is left over, and it must be shared by ${d}. ${k} ÷ ${d} = {${k}|${d}}.` };
      },
      'check': (r) => {
        const d = r.int(3, 9), q = r.int(112, 890), k = r.int(1, d - 1), N = d * q + k;
        return { q: `${c(N)} ÷ ${d} = ${q} r ${k}\nWhich calculation checks this?`, a: `${d} × ${q} + ${k}`,
          x: [['subtracted-remainder', `${d} × ${q} − ${k}`, `The remainder is left over after making the groups. Add it back on, do not take it away.`], ['swapped-divisor-and-remainder', `${k} × ${q} + ${d}`, `The groups are of size ${d}, so multiply by ${d}. The ${k} is only what is left over.`]],
          why: `${d} × ${q} = ${c(d * q)}. Then add the remainder: ${c(d * q)} + ${k} = ${c(N)}.` };
      },
      'missing-number': (r) => {
        const d = r.int(3, 9), q = r.int(11, 20), k = r.int(1, d - 1);
        return { q: `Find the missing number.\n☐ ÷ ${d} = ${q} r ${k}`, a: String(d * q + k),
          x: r.shuffle([['forgot-remainder', String(d * q), `${d * q} ÷ ${d} is exactly ${q}. The remainder ${k} has been left out.`], ['added-remainder-first', String(d * (q + k)), `This is ${d} × ${q + k}. Multiply ${d} × ${q} first, then add the ${k}.`],
            ['subtracted-remainder', String(d * q - k), `This is ${d * q} − ${k}. The remainder is left over after the groups are made, so add it on.`]]).slice(0, 2),
          why: `Use the inverse: ${d} × ${q} = ${d * q}, then ${d * q} + ${k} = ${d * q + k}.` };
      },
    },
    spot: {
      'left-out-zero': (r) => {
        const d = r.int(3, 9), a = r.int(1, 9), e = r.int(1, 9), k = r.int(0, d - 1), q = a * 100 + e, N = d * q + k, B = bus(N, d); if (N > 999 || B[0][0] < d) return null;
        return { q: `Work out ${N} ÷ ${d}.`, lines: [step(B[0], d) + (B[0][2] ? `, carry ${B[0][2]}` : ''), `${step(B[1], d)}${B[1][2] ? `, carry ${B[1][2]}` : ''}`, step(B[2], d), [`Answer: ${rem(a * 10 + e, k)}`]], got: rem(a * 10 + e, k), a: rem(q, k),
          why: `The 0 is missing from the answer. ${B[1][0]} is too small to divide by ${d}, so write 0 on top.`, fix: [`The digits on top are ${a}, 0 and ${e}`, `Answer: ${rem(q, k)}`] };
      },
      'forgot-to-carry': (r) => {
        const d = r.int(3, 8), N = r.int(d * 112, 998), B = bus(N, d), D = digits(N), k = B[0][2]; if (D[0] < d || !k || D[1] === 0) return null;
        const s2 = [D[1], Math.floor(D[1] / d), D[1] % d], v3 = s2[2] * 10 + D[2], s3 = [v3, Math.floor(v3 / d), v3 % d], g = B[0][1] * 100 + s2[1] * 10 + s3[1];
        return { q: `Work out ${N} ÷ ${d}.`, lines: [step(B[0], d), [`The next number to divide is ${D[1]}`], step(s2, d) + (s2[2] ? `, carry ${s2[2]}` : ''), step(s3, d), `Answer: ${rem(g, s3[2])}`], got: rem(g, s3[2]), a: rem(Math.floor(N / d), N % d),
          why: `The remainder ${k} was not carried. Put it in front of the ${D[1]} to make ${k}${D[1]}.`, fix: [`The next number to divide is ${B[1][0]}`, `${step(B[1], d)}, then ${step(B[2], d)}`, `Answer: ${rem(Math.floor(N / d), N % d)}`] };
      },
      'remainder-too-big': (r) => {
        const d = r.int(4, 9), q = r.int(5, 11), k = r.int(0, d - 1), N = d * q + k, m = d * (q - 1);
        return { q: `Work out ${N} ÷ ${d}.`, lines: [[`The biggest multiple of ${d} that fits into ${N} is ${m}`], `${d} × ${q - 1} = ${m}`, `${N} − ${m} = ${N - m}`, `Answer: ${q - 1} r ${N - m}`], got: `${q - 1} r ${N - m}`, a: rem(q, k),
          why: `${d * q} also fits into ${N}. The remainder must always be smaller than ${d}.`, fix: [`${d} × ${q} = ${d * q}`, `${N} − ${d * q} = ${k}`, `Answer: ${rem(q, k)}`] };
      },
      'started-from-the-right': (r) => {
        const d = r.int(3, 6), N = r.int(d * 111, 998), [a, b, u] = digits(N), s1 = [u, Math.floor(u / d), u % d], v2 = s1[2] * 10 + b, s2 = [v2, Math.floor(v2 / d), v2 % d], v3 = s2[2] * 10 + a, s3 = [v3, Math.floor(v3 / d), v3 % d];
        if (!s1[1] || !s1[2] || !s2[1] || !s3[1] || b === 0) return null; const g = s3[1] * 100 + s2[1] * 10 + s1[1], ok = Math.floor(N / d); if (g === ok) return null;
        return { q: `Work out ${N} ÷ ${d}.`, lines: [['Start with the units digit'], step(s1, d) + `, carry ${s1[2]}`, step(s2, d) + (s2[2] ? `, carry ${s2[2]}` : ''), step(s3, d), `Answer: ${rem(g, s3[2])}`], got: rem(g, s3[2]), a: rem(ok, N % d),
          why: 'You start from the right to add, subtract and multiply. For division, start from the left.', fix: ['Start with the hundreds digit', bus(N, d).map((x) => step(x, d)).join(', then '), `Answer: ${rem(ok, N % d)}`] };
      },
      'remainder-over-answer': (r) => {
        const d = r.int(3, 9), q = r.int(3, 12), k = r.int(1, d - 1); if (k >= q || q === d || gcd(k, d) > 1 || gcd(k, q) > 1) return null;
        return { q: `Work out ${d * q + k} ÷ ${d}. Give your answer as a mixed number.`, lines: [`${d} × ${q} = ${d * q}`, `${d * q + k} − ${d * q} = ${k}`, maybe(r, `So it is ${q} r ${k}`), [`${q} r ${k} = ${q}{${k}|${q}}`]], got: `${q}{${k}|${q}}`, a: `${q}{${k}|${d}}`,
          why: `The remainder goes over the number you divide by, which is ${d}.`, fix: [`${q} r ${k} = ${q}{${k}|${d}}`] };
      },
    },
  });

  /* ---------- 5.02.08 Problems with remainders ---------- */
  const n1 = (n, one, many) => `${c(n)} ${n === 1 ? one : many || one + 's'}`;
  const FIT = [['children', 'go on a boat trip', 'boat', 'boats', 'holds', [6, 7, 8, 9]], ['guests', 'come to a party', 'table', 'tables', 'seats', [6, 8]], ['scouts', 'go camping', 'tent', 'tents', 'sleeps', [4, 6]], ['pupils', 'go on a trip', 'minibus', 'minibuses', 'holds', [12, 15]], ['pupils', 'go on a trip', 'coach', 'coaches', 'holds', [25, 30, 40, 50]]];
  const PACK = [['eggs', 'box', 'boxes', [6]], ['cakes', 'tray', 'trays', [8, 9]], ['pencils', 'pack', 'packs', [5, 7, 8]], ['balls', 'tube', 'tubes', [3, 4]], ['stickers', 'bag', 'bags', [9, 12]]];
  play('5.02.08', {
    quick: {
      'round-up': (r) => {
        const [who, go, one, many, verb, ds] = r.pick(FIT), d = r.pick(ds), q = r.int(3, d > 20 ? 7 : 9), k = r.int(1, d - 1), N = d * q + k; if (k === q || k === q + 1) return null;
        return { q: `${N} ${who} ${go}. Each ${one} ${verb} ${d}. How many ${many} are needed?`, a: String(q + 1),
          x: [['ignored-remainder', String(q), `${q} ${many} are only enough for ${d * q}. That leaves ${n1(k, who === 'children' ? 'child' : who.slice(0, -1), who)} with no place.`], ['gave-remainder', String(k), `${k} is the remainder. It is the number of ${who} left over, not the number of ${many}.`]],
          why: `${N} ÷ ${d} = ${q} r ${k}. Everyone needs a place, so round up to ${q + 1}.` };
      },
      'round-down': (r) => {
        const [what, one, many, ds] = r.pick(PACK), d = r.pick(ds), q = r.int(7, 15), k = r.int(1, d - 1), N = d * q + k; if (k === q) return null;
        return { q: `A shop has ${N} ${what}. It puts ${d} in each ${one}. How many **full** ${many} does it make?`, a: String(q),
          x: [['rounded-up', String(q + 1), `The last ${one} would only have ${k} in it, so it is not full.`], ['gave-remainder', String(k), `${k} is the remainder. It is how many ${what} are left over.`]],
          why: `${N} ÷ ${d} = ${q} r ${k}. Only full ${many} count, so round down to ${q}.` };
      },
      'share-the-remainder': (r) => {
        const d = r.pick([4, 5]), q = r.int(6, 18), k = r.int(1, d - 1), B = d * q + k, v = B / d; if (k / d === k / 10) return null;
        return { q: `${d === 4 ? 'Four' : 'Five'} friends share a £${B} bill equally. How much does each friend pay?`, a: pounds(v),
          x: r.shuffle([['remainder-as-decimal', `£${q}.${k}0`, `${q} r ${k} is not ${q}.${k}. The £${k} left over must be shared by ${d}.`], ['ignored-remainder', `£${q}.00`, `${d} × £${q} = £${d * q}, so £${k} of the bill has not been paid.`],
            ['rounded-up', `£${q + 1}.00`, `${d} × £${q + 1} = £${d * (q + 1)}, which is more than the bill. Share the £${k} left over instead.`]]).slice(0, 2),
          why: `${B} ÷ ${d} = ${q} r ${k}. Share the remainder: £${k} ÷ ${d} = ${(k * 100) / d}p, so each pays ${pounds(v)}.` };
      },
      'how-much-left': (r) => {
        const d = r.int(6, 9), q = r.int(10, 30), k = r.int(1, d - 1), N = d * q + k; if (k === d - k) return null;
        return { q: `A ribbon is ${N} cm long. It is cut into pieces ${d} cm long. How much ribbon is left over?`, a: `${k} cm`,
          x: [['gave-number-of-pieces', `${q} cm`, `${q} is the number of pieces. The question asks how much is left over.`], ['amount-needed-for-next', `${d - k} cm`, `This is how much more ribbon you need for another piece.`]],
          why: `${N} ÷ ${d} = ${q} r ${k}. There are ${q} pieces, and ${k} cm is left over.` };
      },
      'empty-seats': (r) => {
        const t = r.pick([6, 8]), q = r.int(8, 15), k = r.int(1, t - 1), G = t * q + k; if (k === t - k) return null;
        return { q: `Tables seat ${t} people. There are ${G} guests, and everyone gets a seat. The fewest possible tables are used. How many seats are empty?`, a: String(t - k),
          x: [['gave-remainder', String(k), `${k} is the number of people at the last table. The empty seats are the other seats there.`], ['gave-number-of-tables', String(q + 1), `${q + 1} is the number of tables. The question asks for the empty seats.`]],
          why: `${G} ÷ ${t} = ${q} r ${k}, so ${k} ${k === 1 ? 'person sits' : 'people sit'} at the last table. ${t} − ${k} = ${t - k}.` };
      },
      'which-rounds-up': (r) => {
        const d = r.pick([4, 5, 6, 7, 8]), q = r.int(6, 12), N = d * q + r.int(1, d - 1);
        const up = r.shuffle([`How many vans of ${d} do you need to carry ${N} people?`, `How many boxes of ${d} do you need to hold ${N} eggs?`, `How many tables of ${d} do you need to seat ${N} guests?`, `How many pages of ${d} do you need to show ${N} photos?`]);
        const dn = r.shuffle([`How many £${d} tickets can you buy with £${N}?`, `How many full bags of ${d} can you make from ${N} apples?`, `How many ${d} cm pieces can you cut from ${N} cm of string?`, `How many teams of ${d} can you make from ${N} players?`]);
        if (r.chance(0.5)) return { q: 'In which question should you round **down**?', a: dn[0],
          x: [up[0], up[1]].map((t, i) => ['round-up-story-' + (i + 1), t, 'Nothing can be left behind here, so the part left over needs one more. Round up.']),
          why: `${N} ÷ ${d} = ${q} r ${N - d * q}. The ${N - d * q} left over ${N - d * q === 1 ? 'is' : 'are'} not enough for another whole one, so the answer is ${q}.` };
        return { q: 'In which question should you round **up**?', a: up[0],
          x: [dn[0], dn[1]].map((t, i) => ['round-down-story-' + (i + 1), t, `The part left over is not enough for a whole one, so round down.`]),
          why: `${N} ÷ ${d} = ${q} r ${N - d * q}. Here nothing can be left behind, so you need ${q + 1}.` };
      },
    },
    spot: {
      'should-round-up': (r) => {
        const [who, go, one, many, verb, ds] = r.pick(FIT), d = r.pick(ds), q = r.int(3, d > 20 ? 7 : 9), k = r.int(2, d - 1), N = d * q + k;
        return { q: `${N} ${who} ${go}. Each ${one} ${verb} ${d}. How many ${many} are needed?`, lines: [maybe(r, `${d} × ${q} = ${d * q}`), `${N} ÷ ${d} = ${q} r ${k}`, [`The ${k} left over do not need a ${one}`], `Answer: ${q} ${many}`], got: `${q} ${many}`, a: `${q + 1} ${many}`,
          why: `Everyone needs a place. The last ${k} ${who} need one more ${one}, so round up.`, fix: [`The ${k} left over need another ${one}`, `Answer: ${q + 1} ${many}`] };
      },
      'should-round-down': (r) => {
        const [what, one, many, ds] = r.pick(PACK), d = r.pick(ds), q = r.int(7, 15), k = r.int(2, d - 1), N = d * q + k;
        return { q: `A shop has ${N} ${what}. It puts ${d} in each ${one}. How many full ${many} does it make?`, lines: [`${N} ÷ ${d} = ${q} r ${k}`, [`The ${k} left over make another full ${one}`], maybe(r, `${q} + 1 = ${q + 1}`), `Answer: ${q + 1} full ${many}`], got: `${q + 1} full ${many}`, a: `${q} full ${many}`,
          why: `A full ${one} has ${d}, and ${k} is not enough. Only full ${many} count.`, fix: [`${k} ${what} do not fill a ${one}`, `Answer: ${q} full ${many}`] };
      },
      'remainder-as-decimal': (r) => {
        const d = r.pick([4, 5]), q = r.int(6, 18), k = r.int(1, d - 1), B = d * q + k, v = pounds(B / d);
        return { q: `${d === 4 ? 'Four' : 'Five'} friends share a £${B} bill equally. How much does each friend pay?`, lines: [maybe(r, `${d} × ${q} = ${d * q}`), `${B} ÷ ${d} = ${q} r ${k}`, [`${q} r ${k} = ${q}.${k}`], `Each pays £${q}.${k}0`], got: `£${q}.${k}0`, a: v,
          why: `A remainder is not a decimal. The £${k} left over must be shared by ${d}.`, fix: [`£${k} ÷ ${d} = ${(k * 100) / d}p`, `Each pays ${v}`] };
      },
      'wrong-operation': (r) => {
        const [what, one, many, ds] = r.pick(PACK), d = r.pick(ds), q = r.int(7, 12), k = r.int(1, d - 1), N = d * q + k;
        return { q: `A shop has ${N} ${what}. It puts ${d} in each ${one}. How many full ${many} does it make?`, lines: [[`Number of ${many} = ${N} × ${d}`], `= ${c(N * d)}`, maybe(r, `Answer: ${c(N * d)} full ${many}`)], got: c(N * d), a: String(q),
          why: `There cannot be more ${many} than ${what}. Making equal groups is division.`, fix: [`${N} ÷ ${d} = ${q} r ${k}`, `Answer: ${q} full ${many}`] };
      },
      'wrong-left-over': (r) => {
        const d = r.int(6, 9), q = r.int(5, 12), k = r.int(1, d - 1), N = d * q + k; if (k === d - k) return null;
        return { q: `A ribbon is ${N} cm long. It is cut into pieces ${d} cm long. How much ribbon is left over?`, lines: [maybe(r, `${d} × ${q} = ${d * q}`), `${N} ÷ ${d} = ${q} r ${k}`, [`Left over = ${d} − ${k}`], `= ${d - k} cm`], got: `${d - k} cm`, a: `${k} cm`,
          why: `The remainder is already the part left over. ${d - k} cm is how much more you need for another piece.`, fix: [`Left over = remainder`, `= ${k} cm`] };
      },
      'remainder-is-empty-seats': (r) => {
        const t = r.pick([6, 8]), q = r.int(4, 11), k = r.int(1, t - 1), G = t * q + k; if (k === t - k) return null;
        return { q: `Tables seat ${t} people. There are ${G} guests. They use ${q + 1} tables. How many seats are empty?`, lines: [`${G} ÷ ${t} = ${q} r ${k}`, `${q} tables are full`, [`The last table has ${k} empty seat${k === 1 ? '' : 's'}`], `Answer: ${k}`], got: String(k), a: String(t - k),
          why: `${k} ${k === 1 ? 'person sits' : 'people sit'} at the last table. The other seats there are empty.`, fix: [`Empty seats: ${t} − ${k} = ${t - k}`] };
      },
    },
  });

  /* ---------- 5.02.09 Multiples ---------- */
  const mult = (n, k, from = 1) => Array.from({ length: k }, (_, i) => (i + from) * n).join(', ');
  const factors = (n) => { const o = []; for (let i = 1; i <= n; i++) if (n % i === 0) o.push(i); return o; };
  const LCMS = [[4, 6], [6, 8], [6, 9], [8, 12], [6, 10], [9, 12], [10, 15], [4, 10]];
  play('5.02.09', {
    quick: {
      'which-is-a-multiple': (r) => {
        const n = r.pick([6, 8, 9, 12]), f = r.pick(factors(n).filter((x) => x > 1 && x < n)), k = r.int(3, 9), e = r.int(2, 9) * 10 + (n % 10); if (e % n === 0 || Math.abs(e - n * k) > 45) return null;
        return { q: `Which of these is a multiple of ${n}?`, a: String(n * k),
          x: [['chose-a-factor', String(f), `${f} is a factor of ${n}. It divides into ${n}, but it is not in the ${n} times table.`], ['same-last-digit', String(e), `${e} ends in ${n % 10}, but ${e} ÷ ${n} = ${Math.floor(e / n)} r ${e % n}, so it is not in the ${n} times table.`]],
          why: `${n} × ${k} = ${n * k}, so ${n * k} is in the ${n} times table.` };
      },
      'first-multiples': (r) => {
        const n = r.pick([4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 25]), fs = factors(n), z = fs.length === 3 ? 3 : 4;
        return { q: `What are the first ${z === 3 ? 'three' : 'four'} multiples of ${n}?`, a: mult(n, z),
          x: [['listed-factors', fs.slice(0, z).join(', '), `These are factors of ${n}. They divide into ${n}. Multiples are in the ${n} times table.`], ['missed-first', mult(n, z, 2), `${n} × 1 = ${n}, so the first multiple of ${n} is ${n} itself.`]],
          why: `Multiples of ${n} are ${n} × 1, ${n} × 2, ${n} × 3 and so on.` };
      },
      'lowest-common-multiple': (r) => {
        const [a, b] = r.shuffle(r.pick(LCMS)), L = lcm(a, b), g = gcd(a, b), alt = r.chance(0.5);
        return { q: `What is the lowest common multiple (LCM) of ${a} and ${b}?`, a: String(L),
          x: r.shuffle([['multiplied-the-numbers', String(a * b), `${a * b} is in both times tables, but it is not the lowest. Look for a smaller match.`], alt ? ['found-common-factor', String(g), `${g} is a factor of both numbers. A multiple cannot be smaller than the number itself.`] : ['added-the-numbers', String(a + b), `This adds the numbers. ${a + b} is not in both times tables.`],
            ...(2 * L !== a * b ? [['not-the-first-match', String(2 * L), `${2 * L} is in both times tables, but it is not the lowest. ${L} is in both too.`]] : [])]).slice(0, 2),
          why: `Multiples of ${a}: ${mult(a, L / a)}. Multiples of ${b}: ${mult(b, L / b)}. The first match is ${L}.` };
      },
      'multiple-of-both': (r) => {
        const [a, b] = r.pick([[3, 4], [2, 5], [4, 6], [3, 5], [2, 7], [4, 5], [6, 9]]), L = lcm(a, b), v = L * r.int(2, Math.floor(100 / L)), x = a * r.int(3, Math.floor(100 / a)), y = b * r.int(3, Math.floor(100 / b));
        if (x % b === 0 || y % a === 0 || Math.max(v, x, y) - Math.min(v, x, y) > 40) return null;
        const no = (n, d) => `${n} ÷ ${d} = ${Math.floor(n / d)} r ${n % d}`;
        return { q: `Which number is a multiple of both ${a} and ${b}?`, a: String(v),
          x: [['multiple-of-first-only', String(x), `${x} is a multiple of ${a}, but not of ${b}: ${no(x, b)}.`], ['multiple-of-second-only', String(y), `${y} is a multiple of ${b}, but not of ${a}: ${no(y, a)}.`]],
          why: `${v} = ${a} × ${v / a} and ${v} = ${b} × ${v / b}, so it is in both times tables.` };
      },
      'multiple-of-3': (r) => {
        const v = r.int(35, 98) * 3, x = r.int(10, 29) * 10 + r.pick([3, 6, 9]), y = r.int(10, 28) * 10 + 1 + r.int(0, 8), ds = (n) => digits(n).join(' + ') + ' = ' + sum(digits(n)); if (x % 3 === 0 || y % 3 === 0 || [3, 6, 9].includes(y % 10) || !digits(y).some((d) => d === 3 || d === 6 || d === 9)) return null;
        const t = digits(y).find((d) => d === 3 || d === 6 || d === 9);
        return { q: 'Which number is a multiple of 3?', a: String(v),
          x: [['looked-at-last-digit', String(x), `Ending in ${x % 10} is not enough. Add the digits: ${ds(x)}, which is not a multiple of 3.`], ['contains-a-multiple-of-3', String(y), `Having a ${t} in it is not enough. Add the digits: ${ds(y)}, which is not a multiple of 3.`]],
          why: `Add the digits: ${ds(v)}. This is a multiple of 3, so ${v} is too.` };
      },
      'buses': (r) => {
        const [a, b] = r.pick(LCMS.concat([[12, 15], [12, 20], [15, 20], [8, 10]])), L = lcm(a, b), h = r.int(7, 11); if (a * b > 300) return null;
        return { q: `One bus leaves every ${a} minutes. Another bus leaves every ${b} minutes. They both leave at ${h}:00. How many minutes is it until they next leave together?`, a: `${L} minutes`,
          x: r.shuffle([['added-the-numbers', `${a + b} minutes`, `This adds the two times. ${a + b} is not in both times tables.`], ['multiplied-the-numbers', `${a * b} minutes`, `They do leave together after ${a * b} minutes, but they leave together before that too.`],
            ...(2 * L !== a * b ? [['not-the-first-match', `${2 * L} minutes`, `They do leave together after ${2 * L} minutes, but they leave together before that too.`]] : [])]).slice(0, 2),
          why: `They leave together at common multiples of ${a} and ${b}. The lowest is ${L}: ${a} × ${L / a} = ${L} and ${b} × ${L / b} = ${L}.` };
      },
    },
    spot: {
      'listed-factors': (r) => {
        const n = r.pick([6, 8, 9, 10, 12, 14, 15, 16, 18, 20]), fs = factors(n), z = fs.length === 3 ? 3 : 4;
        return { q: `Write the first ${z === 3 ? 'three' : 'four'} multiples of ${n}.`, lines: [[`Multiples of ${n} divide exactly into ${n}`], maybe(r, `${n} ÷ 1 = ${n} and ${n} ÷ ${fs[1]} = ${n / fs[1]}`), `Answer: ${fs.slice(0, z).join(', ')}`], got: fs.slice(0, z).join(', '), a: mult(n, z),
          why: `Numbers that divide into ${n} are factors. Multiples are in the ${n} times table.`, fix: [`Multiples of ${n} are in the ${n} times table`, `Answer: ${mult(n, z)}`] };
      },
      'multiplied-for-lcm': (r) => {
        const [a, b] = r.shuffle(r.pick(LCMS.concat([[12, 15], [4, 14], [9, 15]]))), L = lcm(a, b);
        return { q: `Find the lowest common multiple of ${a} and ${b}.`, lines: [maybe(r, `A common multiple is in both times tables`), `${a} × ${b} = ${a * b}, so ${a * b} is in both`, [`No smaller number is in both`], `LCM = ${a * b}`], got: String(a * b), a: String(L),
          why: `${L} is smaller, and it is in both times tables: ${a} × ${L / a} and ${b} × ${L / b}.`, fix: [`Multiples of ${a}: ${mult(a, L / a)}`, `Multiples of ${b}: ${mult(b, L / b)}`, `LCM = ${L}`] };
      },
      'last-digit-3': (r) => {
        const x = r.int(10, 49) * 10 + r.pick([3, 6, 9]), t = sum(digits(x)); if (x % 3 === 0) return null;
        return { q: `Is ${x} a multiple of 3?`, lines: [`The last digit of ${x} is ${x % 10}`, maybe(r, `${x % 10} is a multiple of 3`), [`Any number ending in ${x % 10} is a multiple of 3`], `Answer: yes, it is`], got: 'yes, it is', a: 'no, it is not', form: true,
          why: `The last digit does not tell you. For 3, add up all the digits.`, fix: [`${digits(x).join(' + ')} = ${t}, which is not a multiple of 3`, 'Answer: no, it is not'] };
      },
      'missed-first-multiple': (r) => {
        const n = r.int(6, 15);
        return { q: `Write the first four multiples of ${n}.`, lines: [maybe(r, `Use the ${n} times table`), [`The first multiple of ${n} is ${2 * n}`], `Then add ${n} each time`, `Answer: ${mult(n, 4, 2)}`], got: mult(n, 4, 2), a: mult(n, 4),
          why: `${n} × 1 = ${n}, so ${n} is the first multiple of ${n}.`, fix: [`The first multiple of ${n} is ${n}`, `Answer: ${mult(n, 4)}`] };
      },
      'not-the-first-match': (r) => {
        const [a, b] = r.pick([[4, 6], [6, 8], [6, 9], [3, 4], [4, 10], [3, 5], [8, 12], [6, 10], [4, 5], [10, 15], [2, 7], [3, 8]]), L = lcm(a, b);
        return { q: `Find the lowest common multiple of ${a} and ${b}.`, lines: [`Multiples of ${a}: ${mult(a, (2 * L) / a)}`, `Multiples of ${b}: ${mult(b, (2 * L) / b)}`, [`The first number in both lists is ${2 * L}`], `LCM = ${2 * L}`], got: String(2 * L), a: String(L),
          why: `${2 * L} is in both lists, but there is a smaller match before it.`, fix: [`The first number in both lists is ${L}`, `LCM = ${L}`] };
      },
    },
  });

  /* ---------- 5.02.10 Factors and factor pairs ---------- */
  const PAIRS = [[36, 4, 9, [5, 7], [6, 7]], [48, 6, 8, [7, 7], [5, 9]], [54, 6, 9, [7, 8], [5, 11]], [56, 7, 8, [6, 9], [5, 11]], [72, 8, 9, [7, 10], [6, 13]], [40, 5, 8, [6, 7], [4, 9]], [42, 6, 7, [5, 8], [5, 9]], [60, 4, 15, [7, 9], [8, 8]], [96, 6, 16, [5, 19], [7, 14]], [96, 8, 12, [9, 11], [7, 14]], [84, 7, 12, [8, 11], [9, 9]], [84, 6, 14, [8, 10], [5, 17]], [80, 5, 16, [6, 13], [7, 11]], [90, 6, 15, [7, 13], [8, 11]], [90, 9, 10, [7, 13], [8, 11]]];
  const pairs = (n) => factors(n).filter((x) => x * x <= n).map((x) => [x, n / x]);
  const pr = (l) => l.map(([x, y]) => `${x} × ${y}`).join(', ');
  play('5.02.10', {
    quick: {
      'which-is-a-factor': (r) => {
        const n = r.pick([24, 30, 36, 42, 45, 48, 54, 56, 60, 72]), f = r.pick(factors(n).filter((x) => x > 5 && x < n)), k = r.int(2, 3), z = r.pick([4, 5, 6, 7, 8, 9, 10, 11, 12, 16].filter((x) => n % x && Math.abs(x - f) < 12)); if (!z) return null;
        return { q: `Which of these is a factor of ${n}?`, a: String(f),
          x: [['chose-a-multiple', String(n * k), `${n * k} is a multiple of ${n}. A factor of ${n} cannot be bigger than ${n}.`], ['does-not-divide-exactly', String(z), `${n} ÷ ${z} = ${Math.floor(n / z)} r ${n % z}. There is a remainder, so ${z} is not a factor.`]],
          why: `${f} × ${n / f} = ${n}, so ${f} divides exactly into ${n}.` };
      },
      'missing-pair': (r) => {
        const [n, p, q, u, v] = r.pick(PAIRS), rest = pairs(n).filter(([x]) => x !== p), bad = ([x, y]) => `${x} × ${y} = ${x * y}, not ${n}.`;
        return { q: `These are the factor pairs of ${n}, but one pair is missing.\n${pr(rest)}\nWhich pair is missing?`, a: `${p} × ${q}`,
          x: [['wrong-product', `${u[0]} × ${u[1]}`, bad(u)], ['wrong-product', `${v[0]} × ${v[1]}`, bad(v)]],
          why: `${p} × ${q} = ${n}. Test 1, 2, 3 and so on in order, so that you do not miss a pair.` };
      },
      'how-many-factors': (r) => {
        const n = r.pick([12, 15, 16, 18, 20, 21, 24, 25, 28, 30, 32, 36, 40, 42, 45, 49]), fs = factors(n), P = pairs(n), sq = fs.length % 2 === 1, m = Math.sqrt(n);
        return { q: `How many factors does ${n} have?`, a: String(fs.length),
          x: [sq ? ['counted-twice', String(fs.length + 1), `In ${m} × ${m} the two numbers are the same, so count ${m} only once.`] : ['counted-pairs', String(P.length), `This is the number of pairs. Each pair has 2 factors in it.`], ['left-out-1-and-itself', String(fs.length - 2), `1 and ${n} are always factors of ${n}. Count them too.`]],
          why: `Pairs: ${pr(P)}. The factors are ${fs.join(', ')}.` };
      },
      'highest-common-factor': (r) => {
        const h = r.pick([4, 6, 8, 9, 10, 12]), [p, q] = r.pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5]]), [A, B] = r.shuffle([h * p, h * q]); if (h * q > 60) return null;
        const smalls = r.shuffle(factors(h).filter((x) => x > 1 && x < h)), L = lcm(A, B);
        return { q: `What is the highest common factor (HCF) of ${A} and ${B}?`, a: String(h),
          x: r.shuffle([...smalls.slice(0, 2).map((s, i) => ['not-the-highest' + (i ? '-2' : ''), String(s), `${s} is a common factor, but it is not the highest one.`]), ['found-common-multiple', String(L), `${L} is a common multiple. A factor of ${A} cannot be bigger than ${A}.`], ['factor-of-one-only', String(Math.min(A, B)), `${Math.min(A, B)} is a factor of itself, but it does not divide exactly into ${Math.max(A, B)}.`]]).slice(0, 2),
          why: `${A} = ${h} × ${A / h} and ${B} = ${h} × ${B / h}. No bigger number divides into both.` };
      },
      'common-factor': (r) => {
        const A = r.pick([18, 24, 30, 36, 40, 42, 45, 48, 54, 56, 60]), B = r.pick([18, 24, 30, 36, 40, 42, 45, 48, 54, 56, 60]), fa = factors(A), fb = factors(B), both = fa.filter((x) => x > 2 && B % x === 0), oa = fa.filter((x) => x > 2 && x < 16 && B % x), ob = fb.filter((x) => x > 2 && x < 16 && A % x); if (A >= B || !both.length || !oa.length || !ob.length) return null;
        const a = r.pick(both), x = r.pick(oa), y = r.pick(ob);
        return { q: `Which number is a common factor of ${A} and ${B}?`, a: String(a),
          x: [['factor-of-first-only', String(x), `${x} is a factor of ${A}, but ${B} ÷ ${x} = ${Math.floor(B / x)} r ${B % x}.`], ['factor-of-second-only', String(y), `${y} is a factor of ${B}, but ${A} ÷ ${y} = ${Math.floor(A / y)} r ${A % y}.`]],
          why: `${A} ÷ ${a} = ${A / a} and ${B} ÷ ${a} = ${B / a}. It divides exactly into both.` };
      },
      'factor-or-multiple': (r) => {
        const a = r.int(3, 9), b = r.int(3, 9), n = a * b; if (a === b) return null;
        return { q: `${a} × ${b} = ${n}\nWhich sentence is true?`, a: `${b} is a factor of ${n}.`,
          x: [['factor-wrong-way-round', `${n} is a factor of ${b}.`, `A factor divides into the other number. ${n} does not go into ${b}.`], ['mixed-up-factor-and-multiple', `${b} is a multiple of ${n}.`, `Multiples of ${n} are in the ${n} times table. ${b} is not.`]],
          why: `${b} divides exactly into ${n}, so ${b} is a factor of ${n}. And ${n} is a multiple of ${b}.` };
      },
    },
    spot: {
      'listed-multiples': (r) => {
        const n = r.pick([12, 14, 15, 16, 18, 20, 21, 24, 25, 28, 30, 32]);
        return { q: `Find all the factors of ${n}.`, lines: [[`Factors of ${n} are in the ${n} times table`], maybe(r, `Start with ${n} × 1 = ${n}`), `Answer: ${mult(n, 4)}, …`], got: `${mult(n, 4)}, …`, a: factors(n).join(', '), form: true,
          why: `Numbers in the ${n} times table are multiples. Factors divide exactly into ${n}.`, fix: [`Pairs: ${pr(pairs(n))}`, `Answer: ${factors(n).join(', ')}`] };
      },
      'missed-a-pair': (r) => {
        const n = r.pick([24, 28, 30, 32, 36, 40, 42, 45, 48, 54, 56, 60, 64, 72]), P = pairs(n), i = r.int(2, P.length - 1), [p, q] = P[i], left = P.filter((_, j) => j !== i); if (i < 2 || p === q) return null;
        const L = left.flat().filter((x, j, l) => l.indexOf(x) === j).sort((x, y) => x - y).join(', ');
        const after = P.slice(i + 1);
        return { q: `Find all the factors of ${n}.`, lines: [`Pairs so far: ${pr(P.slice(0, i))}`, [`${p} does not divide exactly into ${n}`], after.length ? `More pairs: ${pr(after)}` : null, `Answer: ${L}`], got: L, a: factors(n).join(', '), form: true,
          why: `${p} × ${q} = ${n}, so ${p} and ${q} are both factors.`, fix: [`${p} × ${q} = ${n}`, `Answer: ${factors(n).join(', ')}`] };
      },
      'missed-common-factor': (r) => {
        const [h, A, B] = r.pick([[12, 24, 36], [8, 24, 32], [8, 16, 24], [12, 36, 48], [6, 18, 30], [6, 12, 18], [10, 20, 30], [9, 18, 27], [9, 27, 36], [14, 28, 42], [10, 30, 40], [15, 30, 45]]), cf = factors(h), short = cf.slice(0, -1), g = short[short.length - 1];
        return { q: `Find the highest common factor of ${A} and ${B}.`, lines: [`Factors of ${A}: ${factors(A).join(', ')}`, `Factors of ${B}: ${factors(B).join(', ')}`, [`The only ones in both lists: ${short.join(', ')}`], `HCF = ${g}`], got: String(g), a: String(h),
          why: `${h} is in both lists too, and it is bigger than ${g}.`, fix: [`In both lists: ${cf.join(', ')}`, `HCF = ${h}`] };
      },
      'found-common-multiple': (r) => {
        const [A, B] = r.pick([[8, 12], [6, 9], [12, 18], [10, 15], [6, 8], [9, 12], [6, 10], [4, 6], [12, 20], [15, 20], [12, 16], [14, 21]]), L = lcm(A, B), h = gcd(A, B);
        return { q: `Find the highest common factor of ${A} and ${B}.`, lines: [[`The HCF is in both times tables`], `${A}: ${mult(A, L / A)}`, `${B}: ${mult(B, L / B)}`, `HCF = ${L}`], got: String(L), a: String(h),
          why: `Numbers in the times tables are multiples. A factor must divide exactly into both ${A} and ${B}.`, fix: [`Factors of ${A}: ${factors(A).join(', ')}`, `Factors of ${B}: ${factors(B).join(', ')}`, `HCF = ${h}`] };
      },
      'left-out-1-and-itself': (r) => {
        const n = r.pick([12, 15, 16, 18, 20, 21, 24, 27, 28, 30, 32, 35]), fs = factors(n), g = fs.slice(1, -1).join(', ');
        return { q: `Find all the factors of ${n}.`, lines: [`Pairs: ${pr(pairs(n).slice(1))}`, [`1 and ${n} do not count as factors`], `Answer: ${g}`], got: g, a: fs.join(', '), form: true,
          why: `1 × ${n} = ${n}, so 1 and ${n} are always factors of ${n}.`, fix: [`1 × ${n} = ${n}, so 1 and ${n} are factors`, `Answer: ${fs.join(', ')}`] };
      },
    },
  });
})();
