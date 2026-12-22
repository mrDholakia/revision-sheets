/* Quick test and Spot the mistake · Year 6 · Unit 6.03 Decimals */
(function () {
  const { play, maybe, fmt: F } = RS;
  const n = F.n, gcd = F.gcd, raw = (a, b) => '{' + a + '|' + b + '}';
  /* Decimals are made from whole numbers, as on the sheets: fd(1246, 2) = 12.46 and keeps end zeros, dn(1240, 2) = 12.4 */
  const fd = (v, dp) => n(v / 10 ** dp, { dp });
  const dn = (v, dp) => n(v / 10 ** dp);
  /** whole number in [lo, hi] whose last digit is not 0 */
  const nz10 = (r, lo, hi) => { let v; do { v = r.int(lo, hi); } while (v % 10 === 0); return v; };
  /** the digits of v from the right, k of them */
  const digs = (v, k) => Array.from({ length: k }, (_, i) => Math.floor(v / 10 ** i) % 10);
  /** work column by column with f(a, b) and no carrying or exchanging */
  const columns = (A, B, k, f) => { const x = digs(A, k), y = digs(B, k); return x.reduce((s, d, i) => s + f(d, y[i]) * 10 ** i, 0); };
  const noCarry = (A, B, k) => columns(A, B, k, (a, b) => (a + b) % 10);
  const bigTakeSmall = (A, B, k) => columns(A, B, k, (a, b) => Math.abs(a - b));
  const notReduced = (A, B, k) => columns(A, B, k, (a, b) => (a >= b ? a - b : a + 10 - b));
  /** 1 tenth, 4 tenths */
  const pl = (k, word) => `${k} ${word}${k === 1 ? '' : 's'}`;

  /* ---------- 6.03.01 Adding and subtracting decimals, same number of decimal places ---------- */
  play('6.03.01', {
    quick: {
      'add-tenths': (r) => {
        const a = r.int(2, 9), b = r.int(2, 9), t = r.int(3, 9), u = r.int(3, 9); if (t + u < 11) return null; const A = a * 10 + t, B = b * 10 + u;
        return { q: `Work out ${fd(A, 1)} + ${fd(B, 1)}.`, a: fd(A + B, 1),
          x: [['parts-added-separately', `${a + b}.${t + u}`, `${t} tenths + ${u} tenths = ${t + u} tenths. That is 1 whole and ${pl(t + u - 10, 'tenth')}.`], ['forgot-to-carry', `${a + b}.${t + u - 10}`, `${t} + ${u} = ${t + u}, so carry 1 into the ones column.`]],
          why: `Tenths: ${t} + ${u} = ${t + u}, write ${t + u - 10}, carry 1. Ones: ${a} + ${b} + 1 = ${a + b + 1}.` };
      },
      'add-hundredths': (r) => {
        const A = r.int(1056, 3899), B = r.int(356, 989), [h, t, o] = digs(A, 3), [h2, t2, o2] = digs(B, 3); if (h + h2 < 11 || t + t2 < 10 || o + o2 + 1 >= 10) return null;
        const W = Math.floor(A / 100) + Math.floor(B / 100), P = (A % 100) + (B % 100);
        return { q: `Work out ${fd(A, 2)} + ${fd(B, 2)}.`, a: fd(A + B, 2),
          x: [['forgot-to-carry', fd(A + B - 110, 2), 'The carried 1s were left out.'], ['parts-added-separately', `${W}.${P}`, `This adds ${A % 100} + ${B % 100} = ${P} after the point. But ${P} hundredths is more than 1 whole.`]],
          why: `Hundredths: ${h} + ${h2} = ${h + h2}, carry 1. Tenths: ${t} + ${t2} + 1 = ${t + t2 + 1}, carry 1. The answer is ${fd(A + B, 2)}.` };
      },
      'subtract': (r) => {
        const A = r.int(411, 989), B = r.int(111, 399), [h, t, o] = digs(A, 3), [h2, t2, o2] = digs(B, 3); if (h >= h2 || t >= t2 || o - o2 < 2 || h2 - h === 5) return null;
        return { q: `Work out ${fd(A, 2)} − ${fd(B, 2)}.`, a: fd(A - B, 2),
          x: [['smaller-from-bigger', fd(bigTakeSmall(A, B, 3), 2), `This takes the smaller digit from the bigger one in each column. ${h} − ${h2} needs an exchange.`], ['did-not-reduce', fd(notReduced(A, B, 3), 2), 'After an exchange, the digit in the next column must go down by 1.']],
          why: `Exchange twice: ${10 + h} − ${h2} = ${10 + h - h2}, then ${9 + t} − ${t2} = ${9 + t - t2}, then ${o - 1} − ${o2} = ${o - 1 - o2}. The answer is ${fd(A - B, 2)}.` };
      },
      'missing-number': (r) => {
        const T = nz10(r, 211, 879); if (Math.floor(T / 10) % 10 === 0) return null;
        const every = columns(0, T, 3, (a, b) => 10 - b), ok = 1000 - T;
        return { q: `Find the missing number.\n${fd(T, 2)} + ☐ = 10.00`, a: fd(ok, 2),
          x: [['every-column-makes-10', fd(every, 2), `Every column was made up to 10. Only the last one makes 10. The others make 9 because of the carried 1.`], ['added', fd(1000 + T, 2), 'This adds. The missing number must be less than 10.']],
          why: `10.00 − ${fd(T, 2)} = ${fd(ok, 2)}. Check: ${fd(T, 2)} + ${fd(ok, 2)} = 10.00.` };
      },
      'estimate': (r) => {
        const a = r.int(11, 39), b = r.int(3, 9), x = r.int(6, 9) * 10 + r.int(1, 9), y = r.int(1, 4) * 10 + r.int(1, 9), sw = r.chance(0.5), A = a * 100 + (sw ? x : y), B = b * 100 + (sw ? y : x), ra = a + (sw ? 1 : 0), rb = b + (sw ? 0 : 1);
        return { q: `Round each number to the nearest whole number to estimate\n${fd(A, 2)} + ${fd(B, 2)}.`, a: `${ra} + ${rb} = ${ra + rb}`,
          x: [['rounded-both-down', `${a} + ${b} = ${a + b}`, `This cuts off the decimals. ${fd(sw ? A : B, 2)} is closer to ${sw ? ra : rb}.`], ['rounded-both-up', `${a + 1} + ${b + 1} = ${a + b + 2}`, `${fd(sw ? B : A, 2)} is closer to ${sw ? rb : ra}, so round down.`]],
          why: `${fd(A, 2)} rounds to ${ra} and ${fd(B, 2)} rounds to ${rb}. ${ra} + ${rb} = ${ra + rb}.` };
      },
      'change': (r) => {
        const p = nz10(r, 250, 899), q = nz10(r, 250, 899), T = p + q;
        return { q: `${r.name()} buys a book for £${fd(p, 2)} and a game for £${fd(q, 2)}, and pays with a £20 note.\nHow much change is there?`, a: `£${fd(2000 - T, 2)}`,
          x: [['one-item-only', `£${fd(2000 - p, 2)}`, `This takes away only the book. Take away £${fd(q, 2)} for the game as well.`], ['gave-the-total', `£${fd(T, 2)}`, 'This is the total cost. Take it away from £20 to find the change.']],
          why: `Total: ${fd(p, 2)} + ${fd(q, 2)} = ${fd(T, 2)}. Change: 20.00 − ${fd(T, 2)} = ${fd(2000 - T, 2)}.` };
      },
      'check-by-adding': (r) => {
        const A = nz10(r, 1011, 1999), B = nz10(r, 211, 889), C = A - B; if (C === B) return null;
        return { q: `${fd(A, 2)} − ${fd(B, 2)} = ${fd(C, 2)}\nWhich calculation checks this answer?`, a: `${fd(C, 2)} + ${fd(B, 2)}`,
          x: [['added-to-the-start', `${fd(A, 2)} + ${fd(B, 2)}`, `This gives ${fd(A + B, 2)}, which does not appear in the question. Start from the answer.`], ['subtracted-again', C > B ? `${fd(C, 2)} − ${fd(B, 2)}` : `${fd(B, 2)} − ${fd(C, 2)}`, 'Addition undoes subtraction, so add to check.']],
          why: `The answer plus the number taken away must give the starting number: ${fd(C, 2)} + ${fd(B, 2)} = ${fd(A, 2)}.` };
      },
    },
    spot: {
      'parts-added-separately': (r) => {
        const a = r.int(2, 9), b = r.int(2, 9), t = r.int(3, 9), u = r.int(3, 9); if (t + u < 11) return null; const A = a * 10 + t, B = b * 10 + u;
        return { q: `Work out ${fd(A, 1)} + ${fd(B, 1)}.`, lines: [`Tenths: ${t} + ${u} = ${t + u}`, maybe(r, `Ones: ${a} + ${b} = ${a + b}`), [`${a + b} ones and ${t + u} tenths make ${a + b}.${t + u}`]], got: `${a + b}.${t + u}`, a: fd(A + B, 1),
          why: `${t + u} tenths is more than 1 whole. Carry 1 into the ones column.`, fix: [`${t + u} tenths = 1 whole and ${pl(t + u - 10, 'tenth')}`, `${fd(A, 1)} + ${fd(B, 1)} = ${fd(A + B, 1)}`] };
      },
      'forgot-to-carry': (r) => {
        const A = r.int(1111, 3899), B = r.int(311, 889), [h, t] = digs(A, 2), [h2, t2] = digs(B, 2), o = Math.floor(A / 100), o2 = Math.floor(B / 100); if (h + h2 < 11 || t + t2 > 8) return null;
        return { q: `Work out ${fd(A, 2)} + ${fd(B, 2)}.`, lines: [`Hundredths: ${h} + ${h2} = ${h + h2}, write ${h + h2 - 10}, carry 1`, [`The tenths digit is ${t} + ${t2} = ${t + t2}`], maybe(r, `Whole numbers: ${o} + ${o2} = ${o + o2}`), `Answer: ${fd(A + B - 10, 2)}`], got: fd(A + B - 10, 2), a: fd(A + B, 2),
          why: 'The 1 carried from the hundredths was not added.', fix: [`The tenths digit is ${t} + ${t2} + 1 = ${t + t2 + 1}`, `Answer: ${fd(A + B, 2)}`] };
      },
      'smaller-from-bigger': (r) => {
        const A = r.int(311, 989), B = r.int(111, 799), [h, t, o] = digs(A, 3), [h2, t2, o2] = digs(B, 3); if (h >= h2 || t <= t2 || o <= o2 || h2 - h === 5) return null; const w = bigTakeSmall(A, B, 3);
        return { q: `Work out ${fd(A, 2)} − ${fd(B, 2)}.`, lines: [maybe(r, 'Line up the decimal points'), [`The hundredths digit is ${h2} − ${h} = ${h2 - h}`], `Then ${fd(Math.floor(A / 10), 1)} − ${fd(Math.floor(B / 10), 1)} = ${fd(Math.floor(A / 10) - Math.floor(B / 10), 1)}`, `Answer: ${fd(w, 2)}`], got: fd(w, 2), a: fd(A - B, 2),
          why: `The hundredths are ${h} − ${h2}, not ${h2} − ${h}. Exchange 1 tenth for 10 hundredths.`, fix: [`Exchange: ${10 + h} − ${h2} = ${pl(10 + h - h2, 'hundredth')}`, `Tenths: ${t - 1} − ${t2} = ${t - 1 - t2}`, `Answer: ${fd(A - B, 2)}`] };
      },
      'did-not-reduce': (r) => {
        const A = r.int(311, 989), B = r.int(111, 799), [h, t, o] = digs(A, 3), [h2, t2, o2] = digs(B, 3); if (h >= h2 || t <= t2 || o <= o2) return null; const w = notReduced(A, B, 3);
        return { q: `Work out ${fd(A, 2)} − ${fd(B, 2)}.`, lines: [`Exchange 1 tenth: ${10 + h} − ${h2} = ${pl(10 + h - h2, 'hundredth')}`, [`The tenths digit is ${t} − ${t2} = ${t - t2}`], maybe(r, `Ones: ${o} − ${o2} = ${o - o2}`), `Answer: ${fd(w, 2)}`], got: fd(w, 2), a: fd(A - B, 2),
          why: `1 tenth was exchanged, so ${t - 1 === 1 ? 'there is only 1 tenth' : `there are only ${t - 1} tenths`} left, not ${t}.`, fix: [`The tenths digit is ${t - 1} − ${t2} = ${t - 1 - t2}`, `Answer: ${fd(A - B, 2)}`] };
      },
      'every-column-makes-10': (r) => {
        const T = nz10(r, 211, 879), [h, t, o] = digs(T, 3); if (t === 0) return null; const w = columns(0, T, 3, (a, b) => 10 - b);
        return { q: `Find the missing number: ${fd(T, 2)} + ☐ = 10.00`, lines: [['The digits in every column must add up to 10'], `${o} + ${10 - o} = 10, ${t} + ${10 - t} = 10, ${h} + ${10 - h} = 10`, `Missing number: ${fd(w, 2)}`], got: fd(w, 2), a: fd(1000 - T, 2),
          why: `Only the last column makes 10. That carries 1, so the other columns must make 9. ${fd(T, 2)} + ${fd(w, 2)} is ${fd(T + w, 2)}.`, fix: [`10.00 − ${fd(T, 2)} = ${fd(1000 - T, 2)}`] };
      },
      'kept-the-pence': (r) => {
        const p = nz10(r, 250, 699), q = nz10(r, 250, 699), T = p + q, w = 2000 - Math.floor(T / 100) * 100 + (T % 100); if (T % 100 === 50 || T % 100 < 5) return null;
        return { q: `Tickets cost £${fd(p, 2)} and £${fd(q, 2)}. How much change is there from £20?`, lines: [`Total = £${fd(p, 2)} + £${fd(q, 2)} = £${fd(T, 2)}`, maybe(r, 'Change = £20 − total'), [`£20.00 − £${fd(T, 2)} = £${fd(w, 2)}`]], got: `£${fd(w, 2)}`, a: `£${fd(2000 - T, 2)}`,
          why: `The pounds were subtracted, but the ${T % 100}p was just copied. It must be taken away too.`, fix: [`£20.00 − £${fd(T, 2)} = £${fd(2000 - T, 2)}`] };
      },
    },
  });

  /* ---------- 6.03.02 Adding and subtracting decimals, different numbers of decimal places ---------- */
  play('6.03.02', {
    quick: {
      'add': (r) => {
        const A = nz10(r, 21, 89), B = nz10(r, 1011, 2999); if (Math.floor(B / 10) % 10 === 0) return null;
        return { q: `Work out ${fd(A, 1)} + ${fd(B, 2)}.`, a: fd(A * 10 + B, 2),
          x: [['lined-up-last-digits', fd(A + B, 2), 'The last digits were lined up. Line up the decimal points instead.'], ['zero-in-wrong-place', fd(Math.floor(A / 10) * 100 + (A % 10) + B, 2), `${fd(A, 1)} was written as ${fd(Math.floor(A / 10) * 100 + (A % 10), 2)}. The zero goes on the end: ${fd(A * 10, 2)}.`]],
          why: `Write ${fd(A, 1)} as ${fd(A * 10, 2)}. Then ${fd(A * 10, 2)} + ${fd(B, 2)} = ${fd(A * 10 + B, 2)}.` };
      },
      'subtract': (r) => {
        const C = nz10(r, 51, 98), D = nz10(r, 101, 489), h = D % 10; if (h === 5 || C - Math.floor(D / 10) < 10) return null;
        const down = (C - Math.floor(D / 10)) * 10 + h, big = bigTakeSmall(C * 10, D, 3); if (down === big) return null;
        return { q: `Work out ${fd(C, 1)} − ${fd(D, 2)}.`, a: fd(C * 10 - D, 2),
          x: [['copied-the-last-digit', fd(down, 2), `The ${h} was copied down. There is a 0 above it, so work out 0 − ${h} with an exchange.`], ['smaller-from-bigger', fd(big, 2), 'This takes the smaller digit from the bigger one in each column. You need to exchange.']],
          why: `Write ${fd(C, 1)} as ${fd(C * 10, 2)}. Then ${fd(C * 10, 2)} − ${fd(D, 2)} = ${fd(C * 10 - D, 2)}.` };
      },
      'whole-minus-decimal': (r) => {
        const W = r.int(5, 9), D = nz10(r, 111, W * 100 - 150), d = Math.floor(D / 100); if (D % 100 === 50 || Math.floor(D / 10) % 10 === 0) return null;
        return { q: `Work out ${W} − ${fd(D, 2)}.`, a: fd(W * 100 - D, 2),
          x: [['kept-the-decimal-part', fd((W - d) * 100 + (D % 100), 2), `This is ${W} − ${d} with the .${String(D % 100).padStart(2, '0')} copied on the end. That part must be taken away too.`], ['did-not-reduce', fd(notReduced(W * 100, D, 3), 2), 'There was an exchange in each column, but the digits to the left were not made smaller.']],
          why: `Write ${W} as ${W}.00. Then ${W}.00 − ${fd(D, 2)} = ${fd(W * 100 - D, 2)}.` };
      },
      'whole-plus-decimal': (r) => {
        const W = r.int(11, 48), A = nz10(r, 21, 98); if (W % 10 === 0) return null;
        return { q: `Work out ${fd(A, 1)} + ${W}.`, a: fd(A + W * 10, 1),
          x: [['lined-up-last-digits', fd(A + W, 1), `${W} was used as ${fd(W, 1)}. A whole number has its decimal point at the end.`], ['used-as-hundredths', fd(A * 10 + W, 2), `${W} was used as 0.${W}. A whole number has its decimal point at the end.`]],
          why: `${W} is ${W}.0, so ${fd(A, 1)} + ${W}.0 = ${fd(A + W * 10, 1)}.` };
      },
      'set-it-out': (r) => {
        const A = nz10(r, 121, 489), B = nz10(r, 211, 989), plus = r.chance(0.5), op = plus ? '+' : '−', i = Math.floor(A / 10), t = A % 10;
        return { q: `Which is the same as ${fd(A, 1)} ${op} ${fd(B, 2)}?`, a: `${fd(A * 10, 2)} ${op} ${fd(B, 2)}`,
          x: [['zero-in-wrong-place', `${i}.0${t} ${op} ${fd(B, 2)}`, `This changes ${pl(t, 'tenth')} into ${pl(t, 'hundredth')}. Put the zero on the end.`], ['moved-the-point', `${fd(A, 2)} ${op} ${fd(B, 2)}`, `The point has moved. ${fd(A, 2)} is 10 times smaller than ${fd(A, 1)}.`]],
          why: `A zero on the end does not change the value: ${fd(A, 1)} = ${fd(A * 10, 2)}. Now both numbers have 2 decimal places.` };
      },
      'two-cuts': (r) => {
        const L = r.int(9, 20), a = nz10(r, 21, 39), b = nz10(r, 201, 389), left = L * 100 - a * 10 - b; if (left < 100) return null;
        return { q: `A rope is ${L} m long. ${r.name()} cuts off ${fd(a, 1)} m and then ${fd(b, 2)} m.\nHow much rope is left?`, a: `${fd(left, 2)} m`,
          x: [['lined-up-last-digits', `${fd(L * 100 - a - b, 2)} m`, `${fd(a, 1)} was used as ${fd(a, 2)}. Line up the decimal points.`], ['one-cut-only', `${fd(L * 100 - b, 2)} m`, `This takes away only the second piece. Take away ${fd(a, 1)} m as well.`]],
          why: `${fd(a * 10, 2)} + ${fd(b, 2)} = ${fd(a * 10 + b, 2)}, and ${L}.00 − ${fd(a * 10 + b, 2)} = ${fd(left, 2)}.` };
      },
    },
    spot: {
      'lined-up-last-digits': (r) => {
        const A = nz10(r, 21, 89), B = nz10(r, 1011, 1999), sw = r.chance(0.5); if (A % 10 === B % 10) return null; const S = sw ? `${fd(B, 2)} + ${fd(A, 1)}` : `${fd(A, 1)} + ${fd(B, 2)}`;
        return { q: `Work out ${S}.`, lines: [maybe(r, 'Line up the numbers in columns'), [`The ${A % 10} goes under the ${B % 10}, so both are hundredths`], sw ? `${B} + ${A} = ${A + B}` : `${A} + ${B} = ${A + B}`, `Answer: ${fd(A + B, 2)}`], got: fd(A + B, 2), a: fd(A * 10 + B, 2),
          why: `In ${fd(A, 1)} the ${A % 10} is tenths, not hundredths. Line up the decimal points, not the last digits.`, fix: [`Write ${fd(A, 1)} as ${fd(A * 10, 2)}`, `${fd(A * 10, 2)} + ${fd(B, 2)} = ${fd(A * 10 + B, 2)}`] };
      },
      'zero-in-wrong-place': (r) => {
        const A = nz10(r, 51, 98), B = nz10(r, 101, 389), bad = Math.floor(A / 10) * 100 + (A % 10); if (bad - B < 50) return null;
        return { q: `Work out ${fd(A, 1)} − ${fd(B, 2)}.`, lines: [maybe(r, 'Give both numbers 2 decimal places'), [`${fd(A, 1)} = ${fd(bad, 2)}`], `${fd(bad, 2)} − ${fd(B, 2)} = ${fd(bad - B, 2)}`], got: fd(bad - B, 2), a: fd(A * 10 - B, 2),
          why: `The zero is in the wrong place. ${fd(bad, 2)} has ${pl(A % 10, 'hundredth')}, but ${fd(A, 1)} has ${pl(A % 10, 'tenth')}.`, fix: [`${fd(A, 1)} = ${fd(A * 10, 2)}`, `${fd(A * 10, 2)} − ${fd(B, 2)} = ${fd(A * 10 - B, 2)}`] };
      },
      'kept-the-decimal-part': (r) => {
        const W = r.int(5, 12), D = nz10(r, 111, W * 100 - 150), d = Math.floor(D / 100), p = String(D % 100).padStart(2, '0'); if (D % 100 === 50) return null;
        return { q: `Work out ${W} − ${fd(D, 2)}.`, lines: [maybe(r, `${W} − ${d} = ${W - d}`), [`${W} has no decimal part, so the .${p} stays`], `${W - d} and 0.${p} make ${W - d}.${p}`, `Answer: ${W - d}.${p}`], got: `${W - d}.${p}`, a: fd(W * 100 - D, 2),
          why: `The 0.${p} must be taken away as well. ${W} is the same as ${W}.00.`, fix: [`${W}.00 − ${fd(D, 2)} = ${fd(W * 100 - D, 2)}`] };
      },
      'copied-the-last-digit': (r) => {
        const C = nz10(r, 51, 98), D = nz10(r, 101, 489), h = D % 10, m = C - Math.floor(D / 10); if (h === 5 || m < 10) return null;
        return { q: `Work out ${fd(C, 1)} − ${fd(D, 2)}.`, lines: [maybe(r, 'Line up the decimal points'), `${fd(C, 1)} − ${fd(Math.floor(D / 10), 1)} = ${fd(m, 1)}`, [`Nothing is above the ${h}, so the hundredths digit is ${h}`], `Answer: ${fd(m * 10 + h, 2)}`], got: fd(m * 10 + h, 2), a: fd(C * 10 - D, 2),
          why: `There is a hidden 0 above the ${h}: ${fd(C, 1)} = ${fd(C * 10, 2)}. The hundredths need an exchange.`, fix: [`Exchange: 10 − ${h} = ${pl(10 - h, 'hundredth')}`, `${fd(C * 10, 2)} − ${fd(D, 2)} = ${fd(C * 10 - D, 2)}`] };
      },
      'whole-number-point': (r) => {
        const W = r.int(11, 48), A = nz10(r, 211, 989); if (W % 10 === 0) return null;
        return { q: `Work out ${fd(A, 2)} + ${W}.`, lines: [maybe(r, 'Both numbers need 2 decimal places'), [`${W} is the same as 0.${W}`], `${fd(A, 2)} + 0.${W} = ${fd(A + W, 2)}`], got: fd(A + W, 2), a: fd(A + W * 100, 2),
          why: `The decimal point in a whole number is at the end: ${W} = ${W}.00.`, fix: [`${W} is the same as ${W}.00`, `${fd(A, 2)} + ${W}.00 = ${fd(A + W * 100, 2)}`] };
      },
    },
  });

  /* ---------- 6.03.03 Multiplying decimals by decimals ---------- */
  play('6.03.03', {
    quick: {
      'tenths-by-whole': (r) => {
        const a = r.int(2, 9), k = r.int(3, 9), P = a * k, drop = r.int(0, 2); if (P % 10 === 0 || P < 10 || a === k) return null;
        return { q: `Work out 0.${a} × ${k}.`, a: fd(P, 1),
          x: [['too-many-decimal-places', fd(P, 2), `There is only 1 decimal place in the question, so the answer has 1, not 2.`], ['added', dn(a + 10 * k, 1), `This is 0.${a} + ${k}. The question asks you to multiply.`], ['forgot-the-point', String(P), `This is ${a} × ${k}. 0.${a} is less than 1, so the answer must be less than ${k}.`]].filter((_, i) => i !== drop),
          why: `${a} × ${k} = ${P}. There is 1 decimal place in the question, so the answer is ${fd(P, 1)}.` };
      },
      'tenths-by-tenths': (r) => {
        const a = r.int(2, 9), c = r.int(2, 9), P = a * c; if (P % 10 === 0 || P < 10 || a + c === P) return null;
        return { q: `Work out 0.${a} × 0.${c}.`, a: fd(P, 2),
          x: [['one-decimal-place', fd(P, 1), 'This has 1 decimal place. Count the decimal places in both numbers: 1 + 1 = 2.'], r.chance(0.5) ? ['added', dn(a + c, 1), `This is 0.${a} + 0.${c}. The question asks you to multiply.`] : ['too-many-decimal-places', fd(P, 3), 'This has 3 decimal places. The question has 1 + 1 = 2.']],
          why: `${a} × ${c} = ${P}. There are 1 + 1 = 2 decimal places, so the answer is ${fd(P, 2)}.` };
      },
      'hundredths-by-tenths': (r) => {
        const a = r.int(2, 9), c = r.int(2, 9), P = a * c, sw = r.chance(0.5); if (P % 10 === 0) return null;
        return { q: `Work out ${sw ? `0.${c} × 0.0${a}` : `0.0${a} × 0.${c}`}.`, a: fd(P, 3),
          x: [['too-few-decimal-places', fd(P, 2), `This has 2 decimal places. 0.0${a} has 2 and 0.${c} has 1, so the answer needs 3.`], r.chance(0.5) ? ['too-many-decimal-places', fd(P, 4), 'This has 4 decimal places. The question has 2 + 1 = 3.'] : ['one-decimal-place', fd(P, 1), 'This has 1 decimal place. Count the decimal places in both numbers: 2 + 1 = 3.']],
          why: `${a} × ${c} = ${P}. There are 2 + 1 = 3 decimal places, so the answer is ${fd(P, 3)}.` };
      },
      'answer-ends-in-zero': (r) => {
        const [a, c] = r.shuffle(r.pick([[5, 2], [5, 4], [5, 6], [5, 8]])), P = a * c, h = r.chance(0.5), k = h ? 3 : 2, x = h ? `0.0${a}` : `0.${a}`; // 0.5 × 0.6 or 0.05 × 0.6
        return { q: `Work out ${x} × 0.${c}.`, a: dn(P, k),
          x: [['lost-the-zero-first', dn(P / 10, k), `The zero in ${P} was left out before counting decimal places. Count first, then tidy up.`], ['too-few-decimal-places', dn(P, k - 1), `There are ${h ? '2 + 1 = 3' : '1 + 1 = 2'} decimal places in the question. This used only ${k - 1}.`]],
          why: `${a} × ${c} = ${P}. With ${k} decimal places that is ${fd(P, k)}, which is ${dn(P, k)}.` };
      },
      'use-a-fact': (r) => {
        const A = nz10(r, 12, 89), B = nz10(r, 12, 49), P = A * B, h = r.chance(0.5); if (P % 10 === 0) return null; const k = h ? 3 : 2, x = h ? fd(A, 2) : fd(A, 1);
        return { q: `${A} × ${B} = ${P}\nWhat is ${x} × ${fd(B, 1)}?`, a: fd(P, k),
          x: [['too-few-decimal-places', fd(P, k - 1), `This has only ${pl(k - 1, 'decimal place')}. Count them in both numbers: ${h ? '2 + 1 = 3' : '1 + 1 = 2'}.`], r.chance(0.5) ? ['too-many-decimal-places', fd(P, k + 1), `This has ${k + 1} decimal places. The question has ${h ? '2 + 1 = 3' : '1 + 1 = 2'}.`] : ['far-too-few-decimal-places', fd(P, k - 2), h ? 'This has 1 decimal place. Count them in both numbers: 2 + 1 = 3.' : `This is ${A} × ${B}. Put the decimal places back in.`]],
          why: `The digits are ${P}. There are ${h ? '2 + 1 = 3' : '1 + 1 = 2'} decimal places, so the answer is ${fd(P, k)}.` };
      },
      'two-digit': (r) => {
        const A = nz10(r, 12, 49), c = r.int(2, 9), P = A * c, a = Math.floor(A / 10), t = A % 10, w = 10 * a + t * c; if (P % 10 === 0 || w % 10 === 0) return null;
        return { q: `Work out ${fd(A, 1)} × 0.${c}.`, a: fd(P, 2),
          x: [['one-decimal-place', fd(P, 1), `${fd(A, 1)} × 0.${c} must be less than ${fd(A, 1)}. There are 1 + 1 = 2 decimal places.`], r.chance(0.5) ? ['only-multiplied-tenths', fd(a * 100 + t * c, 2), `Only the 0.${t} was multiplied by 0.${c}. The ${a} must be multiplied too.`] : ['too-many-decimal-places', fd(P, 3), 'This has 3 decimal places. The question has 1 + 1 = 2.']],
          why: `${A} × ${c} = ${P}. There are 1 + 1 = 2 decimal places, so the answer is ${fd(P, 2)}.` };
      },
    },
    spot: {
      'one-decimal-place': (r) => {
        const a = r.int(2, 9), c = r.int(2, 9), P = a * c; if (P % 10 === 0 || P < 10) return null;
        return { q: `Work out 0.${a} × 0.${c}.`, lines: [`${a} × ${c} = ${P}`, maybe(r, 'Each number has 1 decimal place'), ['So the answer has 1 decimal place'], `Answer: ${fd(P, 1)}`], got: fd(P, 1), a: fd(P, 2),
          why: 'Add the decimal places in both numbers: 1 + 1 = 2.', fix: ['So the answer has 1 + 1 = 2 decimal places', `Answer: ${fd(P, 2)}`] };
      },
      'lost-the-zero-first': (r) => {
        const [a, c] = r.shuffle(r.pick([[5, 2], [5, 4], [5, 6], [5, 8]])), P = a * c, h = r.chance(0.5), k = h ? 3 : 2, x = h ? `0.0${a}` : `0.${a}`;
        return { q: `Work out ${x} × 0.${c}.`, lines: [maybe(r, 'Multiply as whole numbers first'), `${a} × ${c} = ${P}`, [`The 0 in ${P} does not matter, so use ${P / 10}`], maybe(r, `${h ? '2 + 1 = 3' : '1 + 1 = 2'} decimal places`), `Answer: ${dn(P / 10, k)}`], got: dn(P / 10, k), a: dn(P, k),
          why: `The 0 is one of the digits. Count the decimal places first, then tidy up.`, fix: [`${P} with ${k} decimal places is ${fd(P, k)}`, `Answer: ${dn(P, k)}`] };
      },
      'parts-separately': (r) => {
        const A = nz10(r, 12, 49), B = nz10(r, 12, 39), [a, t] = [Math.floor(A / 10), A % 10], [b, u] = [Math.floor(B / 10), B % 10]; if (t * u < 10 || (t * u) % 10 === 0 || (A * B) % 10 === 0) return null;
        return { q: `Work out ${fd(A, 1)} × ${fd(B, 1)}.`, lines: [maybe(r, `Split the numbers: ${a} and 0.${t}, ${b} and 0.${u}`), `${a} × ${b} = ${a * b} and 0.${t} × 0.${u} = ${fd(t * u, 2)}`, [`${fd(A, 1)} × ${fd(B, 1)} = ${a * b} + ${fd(t * u, 2)}`], `= ${fd(a * b * 100 + t * u, 2)}`], got: fd(a * b * 100 + t * u, 2), a: fd(A * B, 2),
          why: `Some parts were missed out: ${a} × 0.${u} and 0.${t} × ${b}. Multiply as whole numbers instead.`, fix: [`${A} × ${B} = ${A * B}`, `1 + 1 = 2 decimal places, so ${fd(A * B, 2)}`] };
      },
      'miscounted-hundredths': (r) => {
        const a = r.int(2, 9), c = r.int(2, 9), P = a * c; if (P % 10 === 0) return null;
        return { q: `Work out 0.0${a} × 0.${c}.`, lines: r.chance(0.5) ? [[`0.0${a} has 1 decimal place, because of the ${a}`], `0.${c} has 1 decimal place`, `${a} × ${c} = ${P}, so the answer is ${fd(P, 2)}`] : [`${a} × ${c} = ${P}`, [`0.0${a} has 1 decimal place, because of the ${a}`], `1 + 1 = 2 decimal places, so ${fd(P, 2)}`], got: fd(P, 2), a: fd(P, 3),
          why: `The 0 after the point counts too. 0.0${a} has 2 decimal places.`, fix: [`0.0${a} has 2 decimal places`, `2 + 1 = 3 decimal places, so ${fd(P, 3)}`] };
      },
      'kept-the-point': (r) => {
        const A = nz10(r, 12, 89), c = r.int(2, 9), P = A * c; if (P % 10 === 0) return null;
        return { q: `Work out ${fd(A, 1)} × 0.${c}.`, lines: [maybe(r, `Estimate: less than ${fd(A, 1)}`), `${A} × ${c} = ${P}`, [`Keep the point where it is in ${fd(A, 1)}: ${fd(P, 1)}`]], got: fd(P, 1), a: fd(P, 2),
          why: `You line up points to add, not to multiply. The answer must be less than ${fd(A, 1)}.`, fix: [`1 + 1 = 2 decimal places: ${fd(P, 2)}`] };
      },
    },
  });

  /* ---------- 6.03.04 Dividing decimals by a whole number ---------- */
  play('6.03.04', {
    quick: {
      'place-the-point': (r) => {
        const d = r.int(3, 9), q = nz10(r, 12, 79), P = q * d; if (P < 100 || P % 10 === 0) return null; const k = r.int(1, 2);
        return { q: `${P} ÷ ${d} = ${q}\nWhat is ${fd(P, k)} ÷ ${d}?`, a: fd(q, k),
          x: [['point-in-wrong-place', fd(q, k === 1 ? 2 : 1), `${fd(P, k)} has ${pl(k, 'decimal place')}, so it is ${10 ** k} times smaller than ${P}. The answer must be ${10 ** k} times smaller than ${q}.`], ['forgot-the-point', String(q), `This is ${P} ÷ ${d}. ${fd(P, k)} is much smaller than ${P}.`]],
          why: `${fd(P, k)} is ${P} ÷ ${10 ** k}, so the answer is ${q} ÷ ${10 ** k} = ${fd(q, k)}. Check: ${fd(q, k)} × ${d} = ${fd(P, k)}.` };
      },
      'zero-in-the-answer': (r) => {
        const d = r.int(3, 9), a = r.int(2, 9), c = r.int(2, 9), q = a * 100 + c, P = q * d; if (c * d < 10 || a === c || P % 10 === 0) return null;
        return { q: `Work out ${fd(P, 2)} ÷ ${d}.`, a: fd(q, 2),
          x: [['missed-out-the-zero', fd(a * 10 + c, 1), `${d} does not go into ${Math.floor((c * d) / 10)}, so a 0 must be written in the tenths place.`], ['zero-too-many', fd(a * 1000 + c, 3), 'There is one zero too many. Each digit of the answer goes above a digit in the question.']],
          why: `${d} into ${a * d} goes ${a}. ${d} into ${Math.floor((c * d) / 10)} goes 0. ${d} into ${c * d} goes ${c}. The answer is ${fd(q, 2)}.` };
      },
      'remainder-continues': (r) => {
        const [d, rems] = r.pick([[4, [1, 3]], [8, [2, 4, 6]], [5, [1, 2, 3, 4]]]), e = r.pick(rems), Q = nz10(r, 11, 49), X = Q * d + e, res = (X * 100) / d; if (X % 10 === 0 || X / d < 10 || res % 100 === e * 10) return null;
        const k = res % 10 ? 3 : 2, right = dn(res, 3), dig = fd(Q * 10 + e, 2); if (right === dig) return null;
        return { q: `Work out ${fd(X, 1)} ÷ ${d}.`, a: right,
          x: [['remainder-as-a-digit', dig, `The remainder ${e} was written as the next digit. Add a zero and work out ${e}0 ÷ ${d}.`], ['dropped-the-remainder', fd(Q, 1), `This leaves out the remainder ${e}. Add a zero and keep dividing.`]],
          why: `Write ${fd(X, 1)} as ${fd(X * 10 ** (k - 1), k)} and keep dividing. The remainder ${e} becomes ${e}0, and the answer is ${right}.` };
      },
      'whole-number': (r) => {
        const [d, list] = r.pick([[4, [1, 3]], [5, [1, 2, 3, 4]], [2, [1]]]), e = r.pick(list), w = r.int(1, 9), P = w * d + e, v = (P * 100) / d; if (dn(v, 2) === `${w}.${e}`) return null;
        return { q: `Work out ${P} ÷ ${d}. Give your answer as a decimal.`, a: dn(v, 2),
          x: [['remainder-as-a-digit', `${w}.${e}`, `The remainder ${e} was put after the point. Work out ${e}0 ÷ ${d} instead.`], ['remainder-and-divisor', `${w}.${e}${d}`, `The digits ${e} and ${d} were put after the point. ${raw(e, d)} is not 0.${e}${d}.`]],
          why: `${d} into ${P} goes ${w}, remainder ${e}. Add a zero: ${e}0 ÷ ${d} ${(e * 10) % d ? `= ${Math.floor((e * 10) / d)} remainder ${(e * 10) % d}, then ${(e * 10) % d}0 ÷ ${d} = ${(((e * 10) % d) * 10) / d}` : `= ${(e * 10) / d}`}. The answer is ${dn(v, 2)}.` };
      },
      'smaller-than-divisor': (r) => {
        const d = r.int(3, 9), q = r.int(2, 9), P = d * q; if (P < 10 || P % 10 === 0 || P / 10 >= d) return null;
        return { q: `Work out ${fd(P, 1)} ÷ ${d}.`, a: `0.${q}`,
          x: [['forgot-the-point', String(q), `This is ${P} ÷ ${d}. Check: ${q} × ${d} = ${P}, not ${fd(P, 1)}.`], ['point-in-wrong-place', `0.0${q}`, `Check by multiplying: 0.0${q} × ${d} = ${fd(P, 2)}, not ${fd(P, 1)}.`]],
          why: `${d} does not go into ${Math.floor(P / 10)}, so write 0 and the point. Then ${d} into ${P} goes ${q}. The answer is 0.${q}.` };
      },
      'check-by-multiplying': (r) => {
        const d = r.int(3, 9), q = nz10(r, 12, 79), P = q * d; if (P % 10 === 0 || P < 100) return null;
        return { q: `${fd(P, 1)} ÷ ${d} = ${fd(q, 1)}\nWhich calculation checks this answer?`, a: `${fd(q, 1)} × ${d}`,
          x: [['multiplied-the-start', `${fd(P, 1)} × ${d}`, `Start from the answer, ${fd(q, 1)}, not from ${fd(P, 1)}.`], ['divided-again', `${fd(q, 1)} ÷ ${d}`, 'Multiplication undoes division, so multiply to check.']],
          why: `Answer × divisor must give the number you divided: ${fd(q, 1)} × ${d} = ${fd(P, 1)}.` };
      },
      'share-a-bill': (r) => {
        const k = r.int(3, 5), each = nz10(r, 215, 989), T = each * k, L = Math.floor(T / 100), p = T % 100, w = Math.floor(L / k), rem = L % k; if (!rem || !p || p % k || T % 10 === 0) return null;
        return { q: `${k} friends share a bill of £${fd(T, 2)} equally.\nHow much does each friend pay?`, a: `£${fd(each, 2)}`,
          x: [['forgot-the-remainder', `£${fd(w * 100 + p / k, 2)}`, `${k} into ${L} goes ${w}, remainder ${rem}. The remainder ${rem} must be carried to the next digit.`], ['subtracted', `£${fd(T - k * 100, 2)}`, `This takes away £${k}. To share between ${k} friends, divide by ${k}.`]],
          why: `${fd(T, 2)} ÷ ${k} = ${fd(each, 2)}. Check: ${fd(each, 2)} × ${k} = ${fd(T, 2)}.` };
      },
    },
    spot: {
      'remainder-as-a-digit': (r) => {
        const [d, rems] = r.pick([[4, [1, 3]], [5, [1, 2, 3, 4]], [8, [4]]]), e = r.pick(rems), Q = nz10(r, 11, 29), X = Q * d + e, w = Math.floor(Q / 10), t = Q % 10, rr = Math.floor(X / 10) - w * d; if (X >= 100 || X % 10 === 0 || rr < 0 || rr >= d) return null; const res = (X * 100) / d, dig = fd(Q * 10 + e, 2); if (dn(res, 3) === dig) return null;
        return { q: `Work out ${fd(X, 1)} ÷ ${d}.`, lines: [`${d} into ${Math.floor(X / 10)} goes ${w}${rr ? `, remainder ${rr}` : ''}`, `${d} into ${rr * 10 + (X % 10)} goes ${t}, remainder ${e}`, [`The remainder is ${e}, so the next digit is ${e}`], `Answer: ${dig}`], got: dig, a: dn(res, 3),
          why: `The remainder is not the next digit. Add a zero and keep dividing: ${e}0 ÷ ${d}.`, fix: [`Add a zero: ${d} into ${e}0 goes ${Math.floor((e * 10) / d)}${(e * 10) % d ? `, remainder ${(e * 10) % d}` : ''}`, `Answer: ${dn(res, 3)}`] };
      },
      'missed-out-the-zero': (r) => {
        const d = r.int(3, 9), a = r.int(2, 9), c = r.int(2, 9), P = (a * 100 + c) * d, t = Math.floor((c * d) / 10); if (c * d < 10 || a === c || P % 10 === 0) return null;
        return { q: `Work out ${fd(P, 2)} ÷ ${d}.`, lines: [`${d} into ${a * d} goes ${a}`, [`${d} into ${t} does not go, so leave that place out`], maybe(r, `${d} into ${c * d} goes ${c}`), `Answer: ${a}.${c}`], got: `${a}.${c}`, a: fd(a * 100 + c, 2),
          why: `When it does not go, write a 0 to hold the place. Check: ${a}.${c} × ${d} = ${dn((a * 10 + c) * d, 1)}, not ${fd(P, 2)}.`, fix: [`${d} into ${t} goes 0, remainder ${t}`, `${d} into ${c * d} goes ${c}`, `Answer: ${fd(a * 100 + c, 2)}`] };
      },
      'forgot-the-remainder': (r) => {
        const d = r.pick([2, 3, 4]), w = r.int(1, 4), rr = r.int(1, d - 1), t = r.int(1, 9), D1 = w * d + rr, D2 = t * d - rr * 10; if (D1 > 9 || D2 < 1 || D2 > 9 || D2 % d) return null;
        return { q: `Work out ${D1}.${D2} ÷ ${d}.`, lines: [`${d} into ${D1} goes ${w}, remainder ${rr}`, [`The next digit is ${D2} ÷ ${d} = ${D2 / d}`], `Answer: ${w}.${D2 / d}`], got: `${w}.${D2 / d}`, a: `${w}.${t}`,
          why: `The remainder ${rr} was forgotten. Carry it to the next digit, so ${D2} becomes ${rr * 10 + D2}.`, fix: [`The next digit is ${rr * 10 + D2} ÷ ${d} = ${t}`, `Answer: ${w}.${t}`] };
      },
      'forgot-the-point': (r) => {
        const d = r.int(3, 9), q = r.int(2, 9), P = d * q; if (P < 10 || P % 10 === 0 || P / 10 >= d) return null;
        return { q: `Work out ${fd(P, 1)} ÷ ${d}.`, lines: [maybe(r, `Estimate: ${fd(P, 1)} is smaller than ${d}, so less than 1`), `${P} ÷ ${d} = ${q}`, [`So ${fd(P, 1)} ÷ ${d} = ${q}`]], got: String(q), a: `0.${q}`,
          why: `The decimal point was left out. Check: ${q} × ${d} = ${P}, not ${fd(P, 1)}.`, fix: [`${fd(P, 1)} ÷ ${d} = 0.${q}`, `Check: 0.${q} × ${d} = ${fd(P, 1)}`] };
      },
      'whole-number-remainder': (r) => {
        const [d, list] = r.pick([[4, [1, 3]], [5, [1, 2, 3, 4]], [8, [2, 4, 6]]]), e = r.pick(list), w = r.int(1, 9), P = w * d + e, v = dn((P * 1000) / d, 3), f = dn((e * 1000) / d, 3); if (v === `${w}.${e}`) return null;
        return { q: `Work out ${P} ÷ ${d} as a decimal.`, lines: r.chance(0.5) ? [[`A remainder of ${e} is the same as 0.${e}`], `${P} ÷ ${d} = ${w} remainder ${e}`, `Answer: ${w}.${e}`] : [`${P} ÷ ${d} = ${w} remainder ${e}`, [`A remainder of ${e} is the same as 0.${e}`], `Answer: ${w}.${e}`], got: `${w}.${e}`, a: v,
          why: `The remainder ${e} still has to be divided by ${d}. Add zeros and keep dividing.`, fix: [`${e}.${'0'.repeat(f.length - 2)} ÷ ${d} = ${f}`, `Answer: ${v}`] };
      },
    },
  });

  /* ---------- 6.03.05 Rounding answers to a degree of accuracy ---------- */
  const COACH = [['coach', 'coaches', [30, 40, 50]], ['minibus', 'minibuses', [12, 15]]];
  play('6.03.05', {
    quick: {
      'one-decimal-place': (r) => {
        const i = r.int(1, 19), t = r.int(1, 8), h = r.nz(1, 9), up = h >= 5, a = `${i}.${up ? t + 1 : t}`;
        return { q: `Round ${i}.${t}${h} to 1 decimal place.`, a, form: true,
          x: [['wrong-direction', `${i}.${up ? t : t + 1}`, `The next digit is ${h}. That is ${up ? '5 or more, so round up' : '4 or less, so round down'}.`], ['nearest-whole-number', String(t >= 5 ? i + 1 : i), 'This is rounded to the nearest whole number. Keep 1 digit after the point.']],
          why: `The 1st decimal digit is ${t}. The next digit is ${h}, so round ${up ? 'up' : 'down'}: ${a}.` };
      },
      'significant-figures': (r) => {
        const a = r.int(1, 9), b = r.int(1, 8), c = r.int(1, 9), d = r.int(1, 9), n0 = `${a}.${b}${c}${d}`, ok = c >= 5 ? `${a}.${b + 1}` : `${a}.${b}`, C = a * 1000 + b * 100 + c * 10 + d, dp = fd(Math.round(C / 10), 2); // 4.276
        return { q: `Round ${n0} to 2 significant figures.`, a: ok, form: true,
          x: [['used-decimal-places', dp, 'This has 2 decimal places. Significant figures are counted from the first non-zero digit.'], ['one-significant-figure', String(b >= 5 ? a + 1 : a), `This has only 1 significant figure. Start counting at the ${a}.`]],
          why: `The first 2 significant figures are ${a} and ${b}. The next digit is ${c}, so round ${c >= 5 ? 'up' : 'down'}: ${ok}.` };
      },
      'nearest-penny': (r) => {
        const d = r.pick([3, 6]), T = r.int(10, 59), v = (T * 1000) / d, cents = Math.round((T * 100) / d); if (T % 3 === 0) return null;
        const show = fd(Math.floor(v), 3), next = Math.floor(v) % 10, up = next >= 5, w = up ? cents - 1 : cents + 1;
        return { q: `£${T} is shared equally between ${d} people.\n${T} ÷ ${d} = ${show}…\nHow much does each person get, to the nearest penny?`, a: `£${fd(cents, 2)}`,
          x: [['wrong-direction', `£${fd(w, 2)}`, `The next digit is ${next}. That is ${up ? '5 or more, so round up' : '4 or less, so round down'}.`], ['one-decimal-place', `£${fd(Math.round(v / 100) * 10, 2)}`, 'This is rounded to the nearest 10p. The nearest penny means 2 decimal places.']],
          why: `The nearest penny is 2 decimal places. The next digit is ${next}, so round ${up ? 'up' : 'down'} to £${fd(cents, 2)}.` };
      },
      'how-many-needed': (r) => {
        const [one, many, sizes] = r.pick(COACH), S = r.pick(sizes), k = r.int(3, 9), e = r.int(1, Math.floor(S * 0.45)), P = S * k + e, part = Math.round((P * 10) / S);
        return { q: `${P} pupils go on a trip. Each ${one} has ${S} seats.\nHow many ${many} are needed?`, a: String(k + 1),
          x: [['rounded-down', String(k), `${k} ${many} seat only ${k} × ${S} = ${k * S}, so ${e} ${e === 1 ? 'pupil has' : 'pupils have'} no seat.`], part % 10 && r.chance(0.5) ? ['decimal-answer', fd(part, 1), `This is ${P} ÷ ${S} to 1 decimal place, but you cannot have part of a ${one}.`] : ['added-one-too-many', String(k + 2), `${k + 1} ${many} have ${(k + 1) * S} seats, which is already enough for ${P} pupils.`]],
          why: `${P} ÷ ${S} = ${k} remainder ${e}. The last ${e === 1 ? 'pupil still needs' : `${e} pupils still need`} a seat, so round up to ${k + 1}.` };
      },
      'how-many-full': (r) => {
        const [item, box, B] = r.pick([['eggs', 'box', 6], ['eggs', 'box', 12], ['pencils', 'pack', 10], ['cakes', 'tray', 8]]), k = r.int(6, 19), e = r.int(Math.ceil(B / 2), B - 1), T = B * k + e, part = Math.round((T * 10) / B), plural = { box: 'boxes', pack: 'packs', tray: 'trays' }[box];
        return { q: `There are ${T} ${item}. Each ${box} holds ${B}.\nHow many **full** ${plural} can be made?`, a: String(k),
          x: [['rounded-up', String(k + 1), `${k + 1} full ${plural} need ${(k + 1) * B} ${item}. There are only ${T}.`], part % 10 && r.chance(0.5) ? ['decimal-answer', fd(part, 1), `This is ${T} ÷ ${B} to 1 decimal place. Part of a ${box} is not a full ${box}.`] : ['gave-the-remainder', String(e), `This is the number of ${item} left over.`]],
          why: `${T} ÷ ${B} = ${k} remainder ${e}. The last ${e} do not fill a ${box}, so round down to ${k}.` };
      },
      'smallest-number': (r) => {
        const V = r.int(21, 98), D = fd(V, 1), drop = r.int(0, 2); if (V % 10 === 0) return null;
        return { q: `A number with 2 decimal places rounds to ${D} (to 1 decimal place).\nWhat is the **smallest** it could be?`, a: fd(V * 10 - 5, 2),
          x: [['did-not-go-below', fd(V * 10, 2), `Numbers a little below ${D} round up to it too.`], ['too-small', fd(V * 10 - 9, 2), `The next digit is 1, so this rounds down to ${fd(V - 1, 1)}.`], ['gave-the-largest', fd(V * 10 + 4, 2), `This is the largest it could be. The smallest is a little below ${D}.`]].filter((_, i) => i !== drop),
          why: `${fd(V * 10 - 5, 2)} rounds up to ${D}, but ${fd(V * 10 - 6, 2)} rounds down to ${fd(V - 1, 1)}.` };
      },
    },
    spot: {
      'rounded-twice': (r) => {
        const i = r.int(1, 19), t = r.int(1, 8), e = r.int(5, 9), x = `${i}.${t}4${e}`;
        return { q: `Round ${x} to 1 decimal place.`, lines: [maybe(r, `The 1st decimal digit is ${t}`), [`The ${e} makes the 4 round up to 5, so use 5`], '5 means round up', `Answer: ${i}.${t + 1}`], got: `${i}.${t + 1}`, a: `${i}.${t}`,
          why: `Look only at the next digit of the first number. In ${x} it is 4.`, fix: ['The next digit is 4, so round down', `Answer: ${i}.${t}`] };
      },
      'significant-not-decimal': (r) => {
        const a = r.int(1, 9), b = r.int(1, 8), c = r.int(1, 8), d = r.int(5, 9), x = `${a}.${b}${c}${d}`, ok = c >= 5 ? `${a}.${b + 1}` : `${a}.${b}`;
        return { q: `Round ${x} to 2 significant figures.`, lines: [maybe(r, 'Find the first 2 significant figures, then look at the next digit'), [`The first 2 significant figures are ${b} and ${c}`], `The next digit is ${d}, so round up`, `Answer: ${a}.${b}${c + 1}`], got: `${a}.${b}${c + 1}`, a: ok,
          why: `That counts decimal places. Significant figures start at the first non-zero digit, ${a}.`, fix: [`The first 2 significant figures are ${a} and ${b}`, `The next digit is ${c}, so round ${c >= 5 ? 'up' : 'down'}`, `Answer: ${ok}`] };
      },
      'cut-off-the-pennies': (r) => {
        const d = r.pick([3, 6]), T = r.int(10, 59), v = Math.floor((T * 1000) / d), next = v % 10, c = Math.floor(v / 10); if (T % 3 === 0 || next < 5) return null;
        return { q: `£${T} is shared equally between ${d} people. How much does each get, to the nearest penny?`, lines: [`${T} ÷ ${d} = ${fd(v, 3)}…`, maybe(r, 'The nearest penny means 2 decimal places'), [`The next digit is ${next}, so round down`], `Answer: £${fd(c, 2)}`], got: `£${fd(c, 2)}`, a: `£${fd(c + 1, 2)}`,
          why: `${next} is 5 or more, so round up.`, fix: [`The next digit is ${next}, so round up`, `Answer: £${fd(c + 1, 2)}`] };
      },
      'left-people-behind': (r) => {
        const [one, many, sizes] = r.pick(COACH), S = r.pick(sizes), k = r.int(3, 9), e = r.int(1, Math.floor(S * 0.45)), P = S * k + e;
        return { q: `${P} pupils go on a trip. Each ${one} has ${S} seats. How many ${many} are needed?`, lines: [maybe(r, `Work out ${P} ÷ ${S}`), `${P} ÷ ${S} = ${k} remainder ${e}`, [`${k} ${many} are enough, because the remainder is small`], `Answer: ${k} ${many}`], got: `${k} ${many}`, a: `${k + 1} ${many}`,
          why: `${k} ${many} seat ${k * S} pupils, so ${e} ${e === 1 ? 'pupil is' : 'pupils are'} left behind. Everyone needs a seat, so round up.`, fix: [`The ${e === 1 ? 'pupil' : `${e} pupils`} left still ${e === 1 ? 'needs' : 'need'} a seat`, `Answer: ${k + 1} ${many}`] };
      },
      'not-a-full-box': (r) => {
        const B = r.pick([6, 12]), k = r.int(6, 19), e = r.int(B / 2, B - 1), T = B * k + e;
        return { q: `A farm has ${T} eggs. Each box holds ${B}. How many full boxes can be filled?`, lines: [maybe(r, `Work out ${T} ÷ ${B}`), `${T} ÷ ${B} = ${k} remainder ${e}`, [`${e} eggs fill another box, so round up`], `Answer: ${k + 1} full boxes`], got: `${k + 1} full boxes`, a: `${k} full boxes`,
          why: `A full box needs ${B} eggs. ${e} eggs do not fill one, so round down.`, fix: [`${e} eggs do not fill a box, so round down`, `Answer: ${k} full boxes`] };
      },
      'largest-number': (r) => {
        const V = r.int(21, 98), D = fd(V, 1); if (V % 10 === 0) return null;
        return { q: `A number with 2 decimal places rounds to ${D} (to 1 decimal place). What is the **largest** it could be?`, lines: [`Try numbers a little bigger than ${D}`, [`${fd(V * 10 + 5, 2)} rounds down to ${D}`], maybe(r, `${fd(V * 10 + 6, 2)} rounds up to ${fd(V + 1, 1)}`), `Largest: ${fd(V * 10 + 5, 2)}`], got: fd(V * 10 + 5, 2), a: fd(V * 10 + 4, 2),
          why: `The next digit is 5, so ${fd(V * 10 + 5, 2)} rounds up to ${fd(V + 1, 1)}.`, fix: [`${fd(V * 10 + 5, 2)} rounds up to ${fd(V + 1, 1)}`, `Largest: ${fd(V * 10 + 4, 2)}`] };
      },
    },
  });

  /* ---------- 6.03.06 Fractions as divisions and decimals ---------- */
  const HUND = [[3, 20], [7, 20], [9, 20], [11, 20], [13, 20], [17, 20], [3, 25], [6, 25], [7, 25], [8, 25], [9, 25], [11, 25], [12, 25], [13, 25], [17, 25], [21, 25]];
  play('6.03.06', {
    quick: {
      'learn-these': (r) => {
        const [a, d] = r.pick([[1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 2]]), v = a / d;
        const w = a === 1 ? ['used-the-denominator', `0.${d === 2 ? '2' : d}`, `0.${d} is ${raw(d, 10)}. The denominator does not go after the point.`] : ['used-the-numerator', `0.${a}`, `0.${a} is ${raw(a, 10)}, but this fraction has denominator ${d}.`];
        return { q: `Write ${raw(a, d)} as a decimal.`, a: n(v),
          x: [w, ['digits-after-point', `0.${a}${d}`, `The digits ${a} and ${d} do not make the decimal. Work out ${a} ÷ ${d}.`]],
          why: `${raw(a, d)} means ${a} ÷ ${d} = ${n(v)}.` };
      },
      'hundredths': (r) => {
        const a = r.int(1, 9), k = r.int(2, 3), D = 10 ** k, name = k === 2 ? 'hundredths' : 'thousandths', place = k === 2 ? 'second' : 'third';
        return { q: `Write ${raw(a, D)} as a decimal.`, a: fd(a, k),
          x: [['one-place-too-few', fd(a, k - 1), `This is ${raw(a, D / 10)}. The ${name} go in the ${place} place after the point.`], ['one-zero-too-many', fd(a, k + 1), `This is ${raw(a, D * 10)}. There is one zero too many.`]],
          why: `${a} ÷ ${D} = ${fd(a, k)}. The ${a} goes in the ${name} place.` };
      },
      'make-hundredths': (r) => {
        const [a, d] = r.pick(HUND), k = 100 / d; if (a + 100 - d === a * k) return null;
        return { q: `Write ${raw(a, d)} as a decimal.`, a: dn(a * k, 2),
          x: [['numerator-not-changed', fd(a, 2), `${fd(a, 2)} is ${raw(a, 100)}. Multiply the numerator by ${k} as well as the denominator.`], ['added-to-both', fd(a + 100 - d, 2), `${100 - d} was added to the top and the bottom. Multiply both by ${k} instead.`]],
          why: `${d} × ${k} = 100, so ${raw(a, d)} = ${raw(a * k, 100)} = ${dn(a * k, 2)}.` };
      },
      'eighths': (r) => {
        const a = r.pick([1, 3, 5, 7]), q1 = Math.floor((a * 10) / 8), r1 = (a * 10) % 8, v = a * 125, r2 = (r1 * 10) % 8, q2 = Math.floor((r1 * 10) / 8);
        const other = r.pick([['digits-after-point', `0.${a}8`, `The digits ${a} and 8 do not make the decimal. Work out ${a} ÷ 8.`], ['stopped-too-soon', `0.${q1}`, `There is still a remainder of ${r1}. Add a zero and keep dividing.`], ['stopped-too-soon', `0.${q1}${q2}`, `There is still a remainder of ${r2}. Add a zero and keep dividing.`]]), way = r.chance(0.5) ? `8 × 125 = 1000, so ${raw(a, 8)} = ${raw(v, 1000)} = ${fd(v, 3)}.` : `${a}.000 ÷ 8: ${a * 10} ÷ 8 = ${q1} r ${r1}, ${r1 * 10} ÷ 8 = ${q2} r ${r2}, ${r2 * 10} ÷ 8 = ${(r2 * 10) / 8}. The answer is ${fd(v, 3)}.`;
        return { q: `Write ${raw(a, 8)} as a decimal.`, a: fd(v, 3),
          x: [other, r.chance(0.5) ? ['remainder-as-a-digit', `0.${q1}${r1}`, `${a}0 ÷ 8 = ${q1} remainder ${r1}. The remainder ${r1} is not the next digit. Work out ${r1}0 ÷ 8.`] : ['remainder-as-a-digit', `0.${q1}${q2}${r2}`, `${r1}0 ÷ 8 = ${q2} remainder ${r2}. The remainder ${r2} is not the next digit. Work out ${r2}0 ÷ 8.`]],
          why: way };
      },
      'more-than-one': (r) => {
        const d = r.pick([4, 5]), w = r.int(1, 5), e = r.int(1, d - 1), N0 = w * d + e, v = (N0 * 100) / d; if (e === 2 && d === 4) return null;
        return { q: `Write ${raw(N0, d)} as a decimal.`, a: dn(v, 2),
          x: [['remainder-as-a-digit', `${w}.${e}`, `The remainder ${e} was put after the point. It is ${raw(e, d)}, which is ${dn((e * 100) / d, 2)}.`], ['digits-as-decimal', `${N0}.${d}`, `${raw(N0, d)} means ${N0} ÷ ${d}, so it is much smaller than ${N0}.`]],
          why: `${N0} ÷ ${d} = ${w} remainder ${e}, and ${raw(e, d)} = ${dn((e * 100) / d, 2)}. The answer is ${dn(v, 2)}.` };
      },
      'recurring': (r) => {
        const [a, d, g] = r.pick([[1, 3, 3], [2, 3, 6], [1, 9, 1], [2, 9, 2], [4, 9, 4], [5, 9, 5], [7, 9, 7], [8, 9, 8]]);
        return { q: `Which decimal is equal to ${raw(a, d)}?`, a: `0.${g}${g}${g}…`, form: true,
          x: [r.chance(0.5) ? ['stopped-after-one-digit', `0.${g}`, `0.${g} is exactly ${raw(g, 10)}. The ${g} must carry on for ever.`] : ['stopped-after-three-digits', `0.${g}${g}${g}`, `0.${g}${g}${g} is exactly ${raw('' + g + g + g, 1000)}. The ${g} must carry on for ever.`],
            a > 1 && r.chance(0.6) ? ['forgot-the-numerator', `0.${g / a}${g / a}${g / a}…`, `This is ${raw(1, d)}. ${raw(a, d)} is ${a} times as big.`] : ['digits-after-point', `0.${a}${d}`, `The digits ${a} and ${d} do not make the decimal. Work out ${a} ÷ ${d}.`]],
          why: `${a}.000 ÷ ${d}: each step is ${a}0 ÷ ${d} = ${g} remainder ${a}. The ${g} repeats for ever.` };
      },
      'largest': (r) => {
        const pool = [[1, 4], [3, 8], [2, 5], [5, 8], [3, 5], [3, 4], [4, 5], [7, 8], [1, 5], [1, 8]], [A, B] = r.shuffle(pool), c = nz10(r, 11, 94), all = [[raw(...A), (A[0] * 1000) / A[1]], [raw(...B), (B[0] * 1000) / B[1]], [fd(c, 2), c * 10]].sort((x, y) => y[1] - x[1]);
        if (all[0][1] - all[1][1] < 15 || all[1][1] - all[2][1] < 15 || all[0][1] - all[2][1] > 260) return null; const s = (x) => (x[0][0] === '{' ? `${x[0]} = ${dn(x[1], 3)}` : x[0]);
        return { q: 'Which of these is the largest?', a: all[0][0],
          x: [1, 2].map((i) => [i === 1 ? 'chose-the-middle' : 'chose-the-smallest', all[i][0], all[i][0][0] === '{' ? `${s(all[i])}, which is not the largest.` : `Change the fractions to decimals to compare them with ${all[i][0]}.`]),
          why: `As decimals: ${all.map(s).join(', ')}.` };
      },
    },
    spot: {
      'divided-the-wrong-way': (r) => {
        const [a, d, t] = r.pick([[2, 5, '2.5'], [4, 5, '1.25'], [1, 4, '4'], [1, 5, '5'], [5, 8, '1.6'], [1, 8, '8'], [4, 25, '6.25'], [2, 25, '12.5'], [8, 25, '3.125']]);
        return { q: `Write ${raw(a, d)} as a decimal.`, lines: [maybe(r, 'A fraction is a division'), [`${raw(a, d)} means ${d} ÷ ${a}`], `${d} ÷ ${a} = ${t}`, maybe(r, `Answer: ${t}`)], got: t, a: n(a / d),
          why: `Divide the top by the bottom. ${raw(a, d)} is less than 1, so the decimal must be less than 1.`, fix: [`${raw(a, d)} means ${a} ÷ ${d}`, `${a} ÷ ${d} = ${n(a / d)}`] };
      },
      'numerator-not-changed': (r) => {
        const [a, d] = r.pick(HUND), k = 100 / d;
        return { q: `Write ${raw(a, d)} as a decimal.`, lines: [maybe(r, `${d} × ${k} = 100`), [`${raw(a, d)} = ${raw(a, 100)}`], `${raw(a, 100)} = ${fd(a, 2)}`], got: fd(a, 2), a: dn(a * k, 2),
          why: `The denominator was multiplied by ${k}, but the numerator was not.`, fix: [`${raw(a, d)} = ${raw(a * k, 100)}`, `${raw(a * k, 100)} = ${dn(a * k, 2)}`] };
      },
      'added-to-both': (r) => {
        const [a, d] = r.pick(HUND), k = 100 / d, m = 100 - d; if (a + m === a * k) return null;
        return { q: `Write ${raw(a, d)} as a decimal.`, lines: [maybe(r, 'Make the denominator 100'), `${d} + ${m} = 100, and ${a} + ${m} = ${a + m}`, [`So ${raw(a, d)} = ${raw(a + m, 100)}`], maybe(r, `${raw(a + m, 100)} means ${a + m} ÷ 100`), `Answer: ${dn(a + m, 2)}`], got: dn(a + m, 2), a: dn(a * k, 2),
          why: `Adding the same number to both changes the size of the fraction. Multiply both by ${k}.`, fix: [`${raw(a, d)} = ${raw(a * k, 100)}`, `Answer: ${dn(a * k, 2)}`] };
      },
      'remainder-as-a-digit': (r) => {
        const d = r.pick([4, 5, 8]), w = r.int(1, 6), e = r.int(1, d - 1), N0 = w * d + e, v = dn((N0 * 1000) / d, 3); if (gcd(e, d) > 1) return null;
        return { q: `Write ${raw(N0, d)} as a decimal.`, lines: [maybe(r, `${raw(N0, d)} means ${N0} ÷ ${d}`), `${N0} ÷ ${d} = ${w} remainder ${e}`, [`${w} remainder ${e} is the same as ${w}.${e}`]], got: `${w}.${e}`, a: v,
          why: `The remainder ${e} still has to be divided by ${d}: ${raw(e, d)} = ${dn((e * 1000) / d, 3)}.`, fix: [`${raw(e, d)} = ${dn((e * 1000) / d, 3)}`, `Answer: ${v}`] };
      },
      'recurring-cut-short': (r) => {
        const [a, d, g] = r.pick([[1, 3, 3], [2, 3, 6], [1, 9, 1], [2, 9, 2], [4, 9, 4], [5, 9, 5], [7, 9, 7], [8, 9, 8]]);
        return { q: `Use division to write ${raw(a, d)} as a decimal.`, lines: [`${a}0 ÷ ${d} = ${g} remainder ${a}`, maybe(r, `The next step is ${a}0 ÷ ${d} again`), [`So ${raw(a, d)} is exactly 0.${g}${g}`]], got: `0.${g}${g}`, a: `0.${g}${g}${g}…`, form: true,
          why: `The same remainder keeps coming back, so the ${g} repeats for ever. It never stops.`, fix: [`${raw(a, d)} = 0.${g}${g}${g}…, a recurring decimal`] };
      },
      'wrong-order': (r) => {
        const [a, d] = r.pick([[1, 8], [5, 8], [7, 8], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5]]), v = (a * 1000) / d, wv = a * 100 + d * 10, c = nz10(r, 11, 89) * 10;
        if (Math.min(v, wv) >= c || Math.max(v, wv) <= c) return null; const D = fd(c / 10, 2), big = (x) => (x > c ? raw(a, d) : D);
        return { q: `Which is bigger, ${raw(a, d)} or ${D}?`, lines: [maybe(r, 'Change the fraction to a decimal'), [`${raw(a, d)} = 0.${a}${d}`], `0.${a}${d} is ${wv > c ? 'bigger' : 'smaller'} than ${D}`, `Bigger: ${big(wv)}`], got: big(wv), a: big(v),
          why: `The digits ${a} and ${d} do not make the decimal. ${raw(a, d)} means ${a} ÷ ${d}.`, fix: [`${raw(a, d)} = ${a} ÷ ${d} = ${dn(v, 3)}`, `Bigger: ${big(v)}`] };
      },
    },
  });
})();
