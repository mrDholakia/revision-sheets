/* Unstuck. Copyright (c) 2026 Mr Dholakia. All rights reserved. See LICENSE. */
/* Practice paper questions: 11+ problem solving, slots H06 to H10. */
(function () {
  const RS = window.RS, F = RS.fmt, { SHADE } = RS.PK, M = F.MINUS, WHITE = [255, 255, 255], GREY = [130, 140, 152];
  const rad = (a) => a * Math.PI / 180, range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const until = (make) => { for (let i = 0; i < 20000; i++) { const v = make(); if (v) return v; } throw new Error('no version found'); };
  /** the proof: a search of every case must find the answer in the scheme and nothing else */
  const prove = (found, answer) => { if (found.length !== 1 || found[0] !== answer) throw new Error('search found ' + found.slice(0, 5).join(', ') + ' but the scheme says ' + answer); };
  const two = (r) => { const a = r.name(); let b = r.name(); for (let i = 0; b === a && i < 200; i++) b = r.name(); return [a, b]; };

  /* ---------- H06 Averages (4) ---------- */
  RS.paperQ('H06', 'quiz-two-years', (r) => {
    const v = until(() => {
      const mean = r.int(11, 20), up = r.int(2, 5), down = r.int(2, 6), six = r.int(4, 10), five = six * up / down;
      return up !== down && Number.isInteger(five) && five >= 3 && five <= 12 && five !== six && mean - down >= 7 && { mean, up, down, six, five };
    });
    const { mean, up, down, six, five } = v, hi = mean + up, lo = mean - down;
    prove(range(1, 1000).filter((n) => six * hi + n * lo === mean * (six + n)), five);
    return { q: `Some Year 5 and Year 6 children take the same test. There are ${six} children from Year 6.\nThe mean score of the Year 6 children is ${hi}.\nThe mean score of the Year 5 children is ${lo}.\nThe mean score of all the children together is ${mean}.`, parts: [
      { t: ['5.14.06'], q: 'Work out the total of the Year 6 scores.', marks: 1, space: 14, a: String(six * hi), w: [['B1', `${six} × ${hi}`]] },
      { t: ['5.14.06'], q: 'How many Year 5 children take part?', marks: 3, space: 42, a: String(five), w: [
        ['M1', `Each Year 6 child is ${up} above the mean of ${mean}: ${six} × ${up} = ${six * up} extra points`], ['M1', `Each Year 5 child is ${down} below the mean, so ${six * up} ÷ ${down}`], ['A1', `= ${five}`]],
      note: `Or try numbers of Year 5 children: M1 for a correct total for one try, M1 for a correct mean for one try. Check: ${six * hi} + ${five} × ${lo} = ${six * hi + five * lo}, and ${six * hi + five * lo} ÷ ${six + five} = ${mean}.` },
    ] };
  });

  RS.paperQ('H06', 'card-moves-box', (r) => {
    const v = until(() => {
      const n = r.int(4, 7), a = r.int(10, 20), a2 = a + r.int(1, 3), card = n * a - (n - 1) * a2, m = r.int(3, 8), b = r.int(4, 14), b2 = (m * b + card) / (m + 1);
      return card > b && card < a && Number.isInteger(b2) && b2 !== a && m !== n && m + 1 !== n && b2 !== card && { n, a, a2, card, m, b, b2 };
    });
    const { n, a, a2, card, m, b, b2 } = v, name = r.name();
    prove(range(-500, 500).filter((c) => (n * a - c) / (n - 1) === a2).map((c) => (m * b + c) / (m + 1)), b2);
    return { q: `Every card in two boxes has a number on it.\nBox A has ${n} cards. The mean of their numbers is ${a}.\nBox B has ${m} cards. The mean of their numbers is ${b}.`, parts: [
      { t: ['5.14.06'], q: 'Work out the total of the numbers in box A.', marks: 1, space: 14, a: String(n * a), w: [['B1', `${n} × ${a}`]] },
      { t: ['5.14.06', '5.14.03'], pre: `${name} moves one card from box A to box B. The mean of the cards left in box A is now ${a2}.`, needs: [0], q: 'Work out the new mean of the cards in box B.', marks: 3, space: 42, a: String(b2), w: [
        ['M1', `Box A now has a total of ${n - 1} × ${a2} = ${(n - 1) * a2}, so the card is ${n * a} ${M} ${(n - 1) * a2} = ${card}`], ['M1', `Box B now has a total of ${m} × ${b} + ${card} = ${m * b + card}`], ['A1', `${m * b + card} ÷ ${m + 1} = ${b2}`]],
      note: `Follow through from their total in part (a). Both means go up: ${card} is below the mean of box A but above the mean of box B.` },
    ] };
  });

  RS.paperQ('H06', 'largest-card', (r) => {
    const v = until(() => {
      const low = r.int(1, 4), med = r.int(low + 4, 13), mean = r.int(med - 1, med + 4), big = 5 * mean - low - (low + 1) - med - (med + 1);
      return mean !== med && big > med + 3 && big <= 35 && { low, med, mean, big };
    });
    const { low, med, mean, big } = v, T = 5 * mean; let best = 0;
    for (let b = low + 1; b < med; b++) for (let d = med + 1; d < T; d++) { const e = T - low - b - med - d; if (e > d) best = Math.max(best, e); }
    prove([best], big);
    return { q: `Five cards each have a **different** whole number on them.\nThe smallest number is ${low}. The median is ${med}. The mean is ${mean}.`, parts: [
      { t: ['5.14.06'], q: 'What do the five numbers add up to?', marks: 1, space: 14, a: String(T), w: [['B1', `5 × ${mean}`]] },
      { t: ['5.14.06', '5.14.02'], needs: [0], q: 'What is the largest number that could be on one of the cards?', marks: 3, space: 42, a: String(big), w: [
        ['M1', `Makes the other numbers as small as possible. The second card is ${low + 1}`], ['M1', `The middle card is ${med}, so the fourth card is ${med + 1}`], ['A1', `${T} ${M} ${low} ${M} ${low + 1} ${M} ${med} ${M} ${med + 1} = ${big}`]],
      note: `The cards are ${low}, ${low + 1}, ${med}, ${med + 1}, ${big}. Follow through from their total in part (a) for the method marks. An answer of ${big + 1} (fourth card also ${med}) or ${big + 1 + 1} (repeats two numbers) scores at most M1.` },
    ] };
  });

  /* ---------- H07 Ratio and rates (4) ---------- */
  RS.paperQ('H07', 'workers-leave', (r) => {
    const [who, one, job] = r.pick([['painters', 'painter', 'paint a school'], ['builders', 'builder', 'build a long wall'], ['gardeners', 'gardener', 'plant a new park'], ['carpenters', 'carpenter', 'build a wooden ship for a play park']]);
    const v = until(() => {
      const n = r.int(4, 9), days = r.int(7, 15), k = r.int(2, days - 3), go = r.int(1, n - 2), more = n * (days - k) / (n - go);
      return Number.isInteger(more) && go > 1 && n * days <= 120 && more <= 18 && more !== k && n - go !== go && { n, days, k, go, more };
    });
    const { n, days, k, go, more } = v, left = n - go;
    prove(range(1, 500).filter((d) => d > k && n * k + left * (d - k) === n * days), k + more);
    return { q: `${n} ${who} can ${job} in ${days} days. They all work at the same speed.`, parts: [
      { t: ['5.02.04'], q: `How many days would the same job take 1 ${one}?`, marks: 1, space: 14, unit: 'days', a: `${n * days} days`, w: [['B1', `${n} × ${days}`]] },
      { t: ['5.02.04'], pre: `The ${n} ${who} start the job together. After ${k} days, ${go} of them leave. The others finish the job.`, q: 'How many days does the job take altogether, from start to finish?', marks: 3, space: 42, unit: 'days', a: `${k + more} days`, w: [
        ['M1', `The work left is ${days - k} days for ${n} ${who}: ${n} × ${days - k} = ${n * (days - k)} days for 1 ${one}`], ['M1', `${left} ${who} are left: ${n * (days - k)} ÷ ${left} = ${more} more days`], ['A1', `${k} + ${more} = ${k + more}`]],
      note: `For the first M1, allow ${n * days} ${M} ${n * k} = ${n * (days - k)}. An answer of ${more} scores M1 M1 A0.` },
    ] };
  });

  RS.paperQ('H07', 'two-pipes', (r) => {
    const v = until(() => {
      const [A, B] = r.shuffle(r.pick([[20, 30], [15, 30], [12, 24], [10, 15], [30, 60], [24, 40], [20, 60], [12, 60], [10, 40], [15, 60], [40, 60]])), both = A * B / (A + B), t = r.int(2, A - 2), more = both * (A - t) / A;
      return A / F.gcd(t, A) <= 6 && Number.isInteger(more) && more >= 3 && more !== t && { A, B, both, t, more };
    });
    const { A, B, both, t, more } = v, L = F.lcm(A, B), g = F.gcd(t, A), rest = F.frac(A - t, A);
    prove(range(1, 500).filter((m) => (t + m) * (L / A) + m * (L / B) === L), more);
    return { q: `Two pipes can fill an empty water tank.\nPipe A fills the tank in ${A} minutes on its own. Pipe B fills it in ${B} minutes on its own.`, parts: [
      { t: ['5.04.03'], pre: `The tank is empty. Pipe A is turned on by itself for ${t} minutes.`, q: 'What fraction of the tank is now full?', marks: 1, space: 14, a: F.frac(t, A), w: [['B1', g > 1 ? `{${t}|${A}} = ${F.frac(t, A)}` : `{${t}|${A}}`]], note: g > 1 ? `Accept {${t}|${A}} or any equal fraction.` : 'Accept any equal fraction.' },
      { t: ['5.10.02'], solo: true, needs: [0], pre: 'Pipe B is then turned on as well. Both pipes stay on until the tank is full.', q: 'For how many minutes are both pipes on?', marks: 3, space: 44, unit: 'minutes', a: `${more} minutes`, w: [
        ['M1', `Imagine the tank holds ${L} litres. In 1 minute, A gives ${L} ÷ ${A} = ${L / A} and B gives ${L} ÷ ${B} = ${L / B}, so ${L / A + L / B} litres together`], ['M1', `The part left to fill is ${rest} of ${L} = ${L * (A - t) / A} litres`], ['A1', `${L * (A - t) / A} ÷ ${L / A + L / B} = ${more}`]],
      note: `Any size of tank works. Or with fractions: M1 for {1|${A}} + {1|${B}} = {1|${both}} each minute, M1 for ${rest} left to fill. Follow through from part (a) for the method marks.` },
    ] };
  });

  RS.paperQ('H07', 'game-swaps', (r) => {
    const v = until(() => {
      const p = r.int(2, 5), q = r.int(4, 10), s = r.int(6, 15), t = r.int(1, 4), L = F.lcm(q, s), k = r.int(3, 6);
      return F.gcd(p, q) === 1 && F.gcd(s, t) === 1 && L !== q && L !== s && L <= 60 && L / q >= 3 && L / q <= 7 && s > t + 3 && p !== t && k !== L / q && (k * q) % s && { p, q, s, t, L, k };
    });
    const { p, q, s, t, L, k } = v, name = r.name(), [X, Y, Z] = r.pick([['shells', 'beads', 'star'], ['acorns', 'feathers', 'crystal'], ['green gems', 'coins', 'crown']]), z = (n) => `${n} ${Z}${n === 1 ? '' : 's'}`, ans = p * L / q;
    prove(range(1, 2000).filter((n) => n % p === 0 && (n / p * q) % s === 0).slice(0, 1), ans);
    return { q: `In a game, players can make two kinds of swap. They can make each swap as many times as they like.\n**Swap 1:** ${p} ${X} for ${q} ${Y}\n**Swap 2:** ${s} ${Y} for ${z(t)}`, parts: [
      { t: ['5.16.03'], q: `How many ${Y} can you get for ${k * p} ${X}?`, marks: 1, space: 14, a: String(k * q), w: [['B1', `${k * p} ÷ ${p} = ${k}, then ${k} × ${q}`]] },
      { t: ['5.08.06'], pre: `${name} starts with only ${X}. ${name} swaps all of them for ${Y}, then swaps all of the ${Y} for ${Z}s. There is nothing left over.`, q: `What is the smallest number of ${X} that ${name} could have started with?`, marks: 3, space: 42, a: String(ans), w: [
        ['M1', `The number of ${Y} must be a multiple of ${q} and of ${s}`], ['M1', `The smallest is ${L}`], ['A1', `${L} ÷ ${q} = ${L / q} swaps, and ${L / q} × ${p} = ${ans}`]],
      note: `Or lists ${p}, ${2 * p}, ${3 * p}, … ${X} with ${q}, ${2 * q}, ${3 * q}, … ${Y} (M1) and stops at ${L} ${Y} (M1). ${name} ends with ${z(L / s * t)}.` },
    ] };
  });

  /* ---------- H08 Time and calendars (4) ---------- */
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const DAY = 86400000, utc = (y, m, d) => new Date(Date.UTC(y, m, d)), wd = (x) => DAYS[x.getUTCDay()], dm = (x) => `${x.getUTCDate()} ${MONTHS[x.getUTCMonth()]}`, plus = (x, n) => new Date(+x + n * DAY);
  const mlen = (y, m) => utc(y, m + 1, 0).getUTCDate();

  RS.paperQ('H08', 'both-swim', (r) => {
    const [a, b] = r.shuffle(r.pick([[2, 3], [2, 5], [3, 4], [4, 6]])), [n1, n2] = two(r), L = F.lcm(a, b), y = r.int(2027, 2036), start = utc(y, r.int(2, 7), r.int(1, L === 12 ? 7 : L === 10 ? 20 : 28)), end = plus(start, 7 * L), day = wd(start);
    const meet = range(1, 7 * L).filter((k) => k % a === 0 && k % b === 0), same = meet.filter((k) => wd(plus(start, k)) === day);
    prove(meet.slice(0, 1), L); prove(same, 7 * L);
    // counting on through the months, as a pupil would
    let left = 7 * L, m = start.getUTCMonth(); const step = mlen(y, m) - start.getUTCDate(), steps = []; left -= step; steps.push(`${step} day${step === 1 ? '' : 's'} to the end of ${MONTHS[m]}`); m++;
    while (left > mlen(y, m)) { steps.push(`${mlen(y, m)} in ${MONTHS[m]}`); left -= mlen(y, m); m++; }
    steps.push(`${left} in ${MONTHS[m]}`); if (`${left} ${MONTHS[m]}` !== dm(end)) throw new Error('date');
    return { q: `${n1} swims every ${a} days. ${n2} swims every ${b} days.\nThey both swim on ${day} ${dm(start)}. So ${n1} next swims on ${dm(plus(start, a))}, and ${n2} next swims on ${dm(plus(start, b))}.`, parts: [
      { t: ['5.08.06'], q: `How many days after ${dm(start)} do they next both swim on the same day?`, marks: 1, space: 16, unit: 'days', a: `${L} days`, w: [['B1', `${L} is the smallest number in both the ${a} and the ${b} times tables`]] },
      { t: ['5.08.06'], solo: true, needs: [0], q: `What is the date of the next **${day}** when they both swim?`, marks: 3, space: 46, a: dm(end), w: [
        ['M1', `They both swim every ${L} days. It is a ${day} every 7 days`], ['M1', `The number of days must be a multiple of ${L} and of 7: ${7 * L} days`], ['A1', `${steps.join(', ')}: ${dm(end)}`]],
      note: `Or lists the days they both swim until one is a ${day}. An answer one day out because of a wrong month length scores M1 M1 A0. Follow through from part (a) for the method marks.` },
    ] };
  });

  RS.paperQ('H08', 'same-day-again', (r) => {
    const name = r.name(), y = r.pick(range(2027, 2045).filter((k) => k % 2)), m = r.int(2, 11), d = r.int(1, 28), first = utc(y, m, d), day = wd(first), date = dm(first), isLeap = (k) => mlen(k, 1) === 29, leap = range(y, y + 3).find(isLeap);
    const back = range(y + 1, y + 20).find((k) => wd(utc(k, m, d)) === day), list = range(y + 1, back);
    // the same answer by moving on 1 day, or 2 days when a 29 February is passed
    let s = 0, k = y; do { k++; s += isLeap(k) ? 2 : 1; } while (s % 7); prove([k], back);
    const jump = list.find(isLeap), short = (k) => `${k} ${wd(utc(k, m, d)).slice(0, 3)}`;
    return { q: `${name}’s birthday is on ${date}. In ${y} it is on a ${day}.\nA year has 365 days, which is 52 weeks and 1 day. A leap year also has a 29 February, so it has one more day.\n${leap} is a leap year. There is a leap year every 4 years.\n${name}’s birthday is always after 29 February.`, parts: [
      { t: ['5.02.08'], solo: true, q: `What day of the week is ${name}’s birthday in ${y + 1}?`, marks: 1, space: 14, a: wd(utc(y + 1, m, d)), w: [['B1', isLeap(y + 1) ? `29 February ${y + 1} comes in between, so it moves on 2 days` : 'It moves on 1 day']] },
      { t: ['5.02.08'], solo: true, needs: [0], q: `After ${y}, what is the next year when ${name}’s birthday is on a ${day}?`, marks: 3, space: 46, a: String(back), w: [
        ['M1', 'Moves on 1 day for each ordinary year, listing the years in order'], ['M1', `Moves on 2 days when a 29 February has passed, such as in ${jump}`], ['A1', list.map(short).join(', ')]],
      note: `Follow through from their day in part (a) for the method marks. An answer of ${y + 7} (no leap years) scores M1 only.${back - y === 6 ? '' : ' Putting the 2-day jump in the year after the leap year also scores M1 only.'}` },
    ] };
  });

  /** minutes after midnight as 3.28 pm would be read: 3:28 pm */
  const clock = (t) => { const h = Math.floor(t / 60), mm = t % 60; return `${h % 12 || 12}:${String(mm).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; };
  const c24 = (t) => `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
  RS.paperQ('H08', 'wrong-watch', (r) => {
    const v = until(() => {
      const k = r.pick([2, 3, 4, 5, 6, 10]), sg = r.sign(), h0 = r.int(6, 9), n = r.int(3, 5), N = r.int(n + 2, 11), rate = 60 + sg * k;
      return N * k < 60 && h0 + n !== 12 && h0 + N !== 12 && { k, sg, h0, n, N, rate };
    });
    const { k, sg, h0, n, N, rate } = v, name = r.name(), s0 = h0 * 60, shows = s0 + N * rate, slow = sg < 0;
    prove(range(1, 1000).filter((e) => e * rate === (shows - s0) * 60), N * 60);
    return { q: `${name} has an old digital watch. It runs too ${slow ? 'slowly' : 'fast'}. In every real hour it ${slow ? 'loses' : 'gains'} ${k} minutes, so it moves on ${slow ? 'only ' : ''}${rate} minutes.\n${name} sets the watch to the correct time at ${clock(s0)}.`, parts: [
      { t: ['5.03.02'], solo: true, q: `What time does the watch show when the real time is ${clock(s0 + n * 60)}?`, marks: 1, space: 16, a: clock(s0 + n * rate), w: [['B1', `${n} hours have passed, so it is ${n} × ${k} = ${n * k} minutes ${slow ? 'slow' : 'fast'}`]], note: `Accept ${clock(s0 + n * rate).slice(0, -3)} without ${h0 + n < 12 ? 'am' : 'pm'}, or the 24-hour time ${c24(s0 + n * rate)}.`.replace(/, or the 24-hour time 1[01].*$/, '.') },
      { t: ['5.03.02'], solo: true, q: `Later that day the watch shows ${clock(shows)}. What is the real time?`, marks: 3, space: 44, a: clock(s0 + N * 60), w: [
        ['M1', `Tries a real time. At ${clock(s0 + (N - 1) * 60).replace('12:00 pm', '12 noon')}, ${N - 1} hours have passed: ${N - 1} × ${k} = ${(N - 1) * k} minutes ${slow ? 'slow' : 'fast'}, so the watch shows ${clock(s0 + (N - 1) * rate)}`], ['M1', `Tries 1 hour later: ${N} × ${k} = ${N * k} minutes ${slow ? 'slow' : 'fast'}`], ['A1', `At ${clock(s0 + N * 60)} the watch shows ${clock(shows)}`]],
      note: `The first M1 is for any real time tried correctly. Or: the watch moves on ${shows - s0} minutes (M1), and ${shows - s0} ÷ ${rate} = ${N} hours (M1). Accept ${clock(s0 + N * 60).replace(':00', '')} or ${c24(s0 + N * 60)}.` },
    ] };
  });

  /* ---------- H09 Angles (4) ---------- */
  const tick = (d, [x1, y1], [x2, y2], at = 0.5) => { const x = x1 + (x2 - x1) * at, y = y1 + (y2 - y1) * at, l = Math.hypot(x2 - x1, y2 - y1), u = -(y2 - y1) / l * 1.6, v = (x2 - x1) / l * 1.6; d.line(x - u, y - v, x + u, y + v, { w: 0.45 }); };

  RS.paperQ('H09', 'three-equal-lines', (r) => {
    const x = r.not(23, 41, [30, 36]), f = r.chance(0.5), [A, B, C, D] = r.pick([['A', 'B', 'C', 'D'], ['P', 'Q', 'R', 'S'], ['K', 'L', 'M', 'N'], ['W', 'X', 'Y', 'Z']]), ans = 180 - 4 * x;
    prove(range(1, 179).filter((t) => (180 - t) / 2 === 180 - (180 - 2 * x)), ans);
    const full = 58, a = full / (1 + 2 * Math.cos(rad(2 * x))), h = a * Math.sin(rad(2 * x)), fx = (p) => (f ? 68 - p : p), y0 = h + 6;
    const pB = [fx(5), y0], pD = [fx(5 + a), y0], pC = [fx(63), y0], pA = [fx(5 + a + a * Math.cos(rad(2 * x))), 6];
    const dia = { w: 68, h: h + 12, draw(d) {
      d.poly([pB, pC, pA], { w: 0.45 }); d.line(...pA, ...pD, { w: 0.45 }); tick(d, pB, pD, 0.82); tick(d, pA, pD); tick(d, pA, pC);
      d.text(A, pA[0], 2.8, { size: 9.5 }); d.text(B, fx(1.8), y0 + 1, { size: 9.5 }); d.text(C, fx(66.4), y0 + 1, { size: 9.5 }); d.text(D, pD[0], y0 + 3.8, { size: 9.5 });
      const s = f ? 180 - x : 0, ld = x < 27 ? 16 : 13.8; d.arc(...pB, 7, s, s + x); d.text(x + '°', fx(5 + ld * Math.cos(rad(x / 2))), y0 - ld * Math.sin(rad(x / 2)), { size: 9 });
    } };
    return { q: `${B}${D}${C} is a straight line. The lines ${B}${D}, ${A}${D} and ${A}${C} are all the same length.\nThe diagram is not drawn accurately.`, diagram: dia, side: true, parts: [
      { t: ['6.09.04', '5.13.06'], q: `Work out the size of angle ${A}${D}${B}.`, marks: 1, space: 16, unit: '°', a: `${180 - 2 * x}°`, w: [['B1', `Angle ${B}${A}${D} is also ${x}°, so 180 ${M} ${x} ${M} ${x}`]] },
      { t: ['6.09.04', '5.13.06'], needs: [0], q: `Work out the size of angle ${D}${A}${C}.`, marks: 3, space: 40, unit: '°', a: `${ans}°`, w: [
        ['M1', `Angles on a straight line: angle ${A}${D}${C} = 180 ${M} ${180 - 2 * x} = ${2 * x}`], ['M1', `${A}${D} = ${A}${C}, so angle ${A}${C}${D} is also ${2 * x}°`], ['A1', `180 ${M} ${2 * x} ${M} ${2 * x} = ${ans}`]], note: 'Follow through from their angle in part (a) for the method marks. Angles may be marked on the diagram.' },
    ] };
  });

  RS.paperQ('H09', 'clock-hands', (r) => {
    const v = until(() => {
      const h = r.int(1, 12), mm = r.pick([10, 20, 40, 50]), hour = (h % 12) * 30 + mm / 2, min = mm * 6, gap = Math.abs(hour - min), ans = Math.min(gap, 360 - gap);
      return ans >= 35 && ans <= 170 && ans !== 90 && { h, mm, hour, min, gap, ans };
    });
    const { h, mm, hour, min, gap, ans } = v;
    // the same angle by turning both hands minute by minute from 12 o'clock
    let p = 0, q = 0; for (let i = 0; i < (h % 12) * 60 + mm; i++) { p += 1; q = (q + 12) % 720; } const g2 = Math.abs(p - q) / 2; prove([Math.min(g2, 360 - g2)], ans);
    const dia = { w: 50, h: 50, draw(d) {
      d.circle(25, 25, 23.5, { w: 0.5 }); const at = (a, l) => [25 + l * Math.sin(rad(a)), 25 - l * Math.cos(rad(a))];
      for (let i = 1; i <= 12; i++) { d.line(...at(i * 30, 23.5), ...at(i * 30, 21.8), { w: 0.4 }); d.text(String(i), ...at(i * 30, 18.4), { size: 9 }); }
      d.line(25, 25, ...at(hour, 9), { w: 1.1 }); d.line(25, 25, ...at(min, 15), { w: 0.6 }); d.circle(25, 25, 0.9, { fill: [30, 38, 50] });
    } };
    const near = hour > min ? [hour, min] : [min, hour];
    return { q: `The clock shows ${h}:${mm}. Both hands move at a steady speed all the time.`, diagram: dia, side: true, parts: [
      { t: ['5.13.07'], solo: true, own: true, q: `The hour hand of a clock turns 30° in one hour. How many degrees does it turn in ${mm} minutes?`, marks: 1, space: 14, unit: '°', a: `${mm / 2}°`, w: [['B1', `30 ÷ 60 × ${mm}, or 5° for every 10 minutes`]] },
      { t: ['5.13.07'], solo: true, needs: [0], q: `Work out the smaller angle between the two hands at ${h}:${mm}.\nDo not measure.`, marks: 3, space: 40, unit: '°', a: `${ans}°`, w: [
        ['M1', `The minute hand points at ${mm / 5}. From 12 it has turned ${mm / 5} × 30 = ${min}°`], ['M1', h === 12 ? `The hour hand is ${mm / 2}° past 12` : `The hour hand is ${mm / 2}° past ${h}: ${h} × 30 + ${mm / 2} = ${hour}°`], ['A1', `${near[0]} ${M} ${near[1]} = ${gap}` + (gap > 180 ? `, and 360 ${M} ${gap} = ${ans}` : '')]],
      note: `Or counts the gaps of 30° between the hands, then puts right the ${mm / 2}° that the hour hand has moved. Follow through from part (a) for the method marks.` },
    ] };
  });

  RS.paperQ('H09', 'folded-corner', (r) => {
    const y = 2 * r.not(28, 50, [30, 45]), t = 90 - y / 2, f = r.chance(0.5);
    prove(range(1, 89).filter((e) => 180 - 2 * (90 - e) === y), y / 2);
    const W = 61, H = 38, AQ = Math.min(29, 26 * Math.tan(rad(t))), AP = AQ / Math.tan(rad(t)), X = (v) => (f ? 66 - v : v) + 1.5, Y = (v) => v + 5.5, pt = (a, b) => [X(3.5 + a), Y(b)];
    const A = pt(0, 0), B = pt(W - 3.5, 0), C = pt(W - 3.5, H), D = pt(0, H), P = pt(AP, 0), Q = pt(0, AQ), ex = AP * (1 - Math.cos(rad(2 * t))), ey = AP * Math.sin(rad(2 * t)), E = pt(ex, ey);
    const out = (p, dx, dy) => [p[0] + (f ? -dx : dx), p[1] + dy], el = Math.hypot(ex, ey);
    const dia = { w: 69, h: H + 11, draw(d) {
      d.poly([P, B, C, D, Q], { w: 0.45 }); d.poly([P, E, Q], { fill: SHADE, w: 0.45 }); d.line(...P, ...A, { dash: true, color: GREY }); d.line(...A, ...Q, { dash: true, color: GREY });
      d.text('A', ...out(A, -2, -1.6), { size: 9.5 }); d.text('B', ...out(B, 1.5, -2.4), { size: 9.5 }); d.text('C', ...out(C, 1.5, 3), { size: 9.5 }); d.text('D', ...out(D, -1.5, 3), { size: 9.5 });
      d.text('P', ...out(P, 0, -2.6), { size: 9.5 }); d.text('Q', ...out(Q, -3.2, 0), { size: 9.5 }); d.text('E', ...out(E, 3 * ex / el, 3 * ey / el), { size: 9.5 });
      const s = f ? 180 : 360 - y; d.arc(...P, 5, s, s + y); d.text(y + '°', ...out(P, 10 * Math.cos(rad(y / 2)), 10 * Math.sin(rad(y / 2))), { size: 9 });
    } };
    return { q: 'ABCD is a rectangular sheet of paper. Corner A is folded over along the line PQ, so that A lands on E. The dashed lines show where the corner was.\nThe diagram is not drawn accurately.', diagram: dia, side: true, parts: [
      { t: ['5.13.06'], q: 'APB is a straight line. Work out the size of angle APE.', marks: 1, space: 14, unit: '°', a: `${180 - y}°`, w: [['B1', `180 ${M} ${y}`]] },
      { t: ['5.13.06'], needs: [0], q: 'Work out the size of angle PQE.', marks: 3, space: 40, unit: '°', a: `${y / 2}°`, w: [
        ['M1', `The fold makes two equal angles at P: angle EPQ = ${180 - y} ÷ 2 = ${t}`], ['M1', 'The corner of the paper is a right angle, so angle PEQ = 90'], ['A1', `180 ${M} 90 ${M} ${t} = ${y / 2}`]], note: 'Follow through from their angle in part (a) for the method marks. The same working in triangle APQ is just as good.' },
    ] };
  });

  /* ---------- H10 Area and perimeter (4) ---------- */
  RS.paperQ('H10', 'square-same-perimeter', (r) => {
    const v = until(() => { const k = r.pick([2, 3, 4, 5]), w = r.int(3, 10), side = w * (k + 1) / 2; return Number.isInteger(side) && side <= 20 && { k, w, side }; }), { k, w, side } = v, area = k * w * w;
    prove(range(1, 400).filter((x) => k * x * x === area).map((x) => (2 * (x + k * x) / 4) ** 2), side * side);
    const u = Math.min(62 / (k + (k + 1) / 2), 13), sq = u * (k + 1) / 2, dia = { w: k * u + sq + 5, h: sq + 1, draw(d) {
      const box = (x, y, a, b) => d.poly([[x, y], [x + a, y], [x + a, y + b], [x, y + b]], { fill: SHADE, w: 0.45 }); box(0.5, 0.5 + sq - u, k * u, u); box(k * u + 4.5, 0.5, sq, sq);
      d.text(`${area} cm²`, 0.5 + k * u / 2, 0.5 + sq - u / 2, { size: 9 });
    } };
    return { q: `A rectangle and a square have the same perimeter.\nThe rectangle is ${k} times as long as it is wide. Its area is ${area} cm².`, diagram: dia, side: true, parts: [
      { t: ['5.09.05', '6.11.02'], q: 'Work out the width of the rectangle.', marks: 1, space: 18, unit: 'cm', a: `${w} cm`, w: [['B1', `It makes ${k} squares side by side: ${area} ÷ ${k} = ${w * w}, and ${w} × ${w} = ${w * w}`]] },
      { t: ['6.11.07', '5.09.04'], needs: [0], q: 'Work out the area of the square.', marks: 3, space: 40, unit: 'cm²', a: `${side * side} cm²`, w: [
        ['M1', `The rectangle is ${k} × ${w} = ${k * w} cm long, so its perimeter is 2 × (${k * w} + ${w}) = ${2 * (k + 1) * w} cm`], ['M1', `Side of the square: ${2 * (k + 1) * w} ÷ 4 = ${side} cm`], ['A1', `${side} × ${side} = ${side * side}`]], note: `Follow through from their width in part (a). An answer of ${area} (same area) scores 0.` },
    ] };
  });

  RS.paperQ('H10', 'tiles-in-two-rows', (r) => {
    const v = until(() => { const [n, m] = r.pick([[2, 3], [3, 4], [3, 5], [2, 5], [4, 5]]), u = r.int(2, 6); return n * m * u * u <= 200 && { n, m, u }; }), { n, m, u } = v, parts = 2 * (n * m + n + m), P = parts * u;
    { const f = []; for (let l = 1; l <= P; l++) for (let w = 1; w <= P; w++) if (n * l === m * w && 2 * (n * l + l + w) === P) f.push(l * w); prove(f, n * m * u * u); }
    const s = Math.min(64 / (n * m), 44 / (n + m)), dia = { w: n * m * s + 1, h: (n + m) * s + 1, draw(d) {
      const box = (x, y, a, b, fill) => d.poly([[x, y], [x + a, y], [x + a, y + b], [x, y + b]].map((p) => [0.5 + p[0] * s, 0.5 + p[1] * s]), { fill, w: 0.45 });
      for (let i = 0; i < n; i++) box(i * m, 0, m, n, SHADE); for (let i = 0; i < m; i++) box(i * n, n, n, m, WHITE);
    } };
    return { q: `${n + m} identical small rectangles fit together to make one large rectangle, as shown.`, diagram: dia, side: true, parts: [
      { t: ['5.16.02'], solo: true, q: 'Write the ratio   length : width   for one small rectangle. Use whole numbers.', marks: 1, space: 12, a: `${m} : ${n}`, w: [['B1', `${n} lengths are the same as ${m} widths`]], note: `Accept any equal whole-number ratio. Do not accept ${n} : ${m}.` },
      { t: ['5.16.03', '6.11.07'], q: `The perimeter of the large rectangle is ${P} cm. Work out the area of one small rectangle.`, marks: 3, space: 44, unit: 'cm²', a: `${n * m * u * u} cm²`, w: [
        ['M1', `Each small rectangle is ${m} parts by ${n} parts, so the large one is ${n * m} parts by ${m + n} parts`], ['M1', `Its perimeter is ${parts} parts: ${P} ÷ ${parts} = ${u} cm for one part`], ['A1', `${m * u} × ${n * u} = ${n * m * u * u}`]],
      note: `Or tries sizes in the ratio ${m} : ${n}: M1 for a correct perimeter of the large rectangle for one try, M1 for reaching ${m * u} cm by ${n * u} cm.` },
    ] };
  });

  RS.paperQ('H10', 'path-round-square', (r) => {
    const [thing, in1] = r.pick([['lawn', 'A square lawn'], ['pond', 'A square pond'], ['sandpit', 'A square sandpit'], ['flower bed', 'A square flower bed']]);
    const v = until(() => { const p = r.int(2, 4), s = r.int(5, 14); return s > p + 2 && 4 * p * (s + p) !== s * s && p * (s + p) !== s * s && { p, s }; }), { p, s } = v, A = 4 * p * (s + p);
    prove(range(1, 1000).filter((x) => (x + 2 * p) ** 2 - x * x === A).map((x) => x * x), s * s);
    const S = 44, k = S / (s + 2 * p), a = p * k, b = S - a, o = 0.5, dia = { w: S + 1, h: S + 1, draw(d) {
      const box = (x, y, w, h, fill) => d.poly([[x + o, y + o], [x + w + o, y + o], [x + w + o, y + h + o], [x + o, y + h + o]], { fill, w: 0.45 });
      box(0, 0, b, a, SHADE); box(b, 0, a, b, SHADE); box(a, b, b, a, SHADE); box(0, a, a, b, SHADE); box(a, a, S - 2 * a, S - 2 * a, WHITE); d.text(thing, S / 2 + o, S / 2 + o, { size: S - 2 * a < 22 ? 8 : 9 });
    } };
    return { q: `${in1} has a path all the way round it. The path is ${p} m wide everywhere. It is made from 4 identical rectangles, as shown.\nThe total area of the path is ${A} m².`, diagram: dia, side: true, parts: [
      { t: ['6.11.03'], q: 'Work out the area of one of the 4 rectangles.', marks: 1, space: 14, unit: 'm²', a: `${A / 4} m²`, w: [['B1', `${A} ÷ 4`]] },
      { t: ['6.11.03'], needs: [0], q: `Work out the area of the ${thing}.`, marks: 3, space: 42, unit: 'm²', a: `${s * s} m²`, w: [
        ['M1', `Each rectangle is ${A / 4} ÷ ${p} = ${s + p} m long`], ['M1', `That is one side of the ${thing} and one path width: ${s + p} ${M} ${p} = ${s} m`], ['A1', `${s} × ${s} = ${s * s}`]], note: `Follow through from part (a). An answer of ${(s + p) ** 2} (no path width taken off) scores M1 only.` },
    ] };
  });
})();
