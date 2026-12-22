/* Quick test and Spot the mistake · Year 5 · Unit 5.03 Statistics - Time, Tables, Charts and Graphs */
(function () {
  const { play, maybe } = RS;
  const FAINT = [205, 210, 218], BAR = [186, 204, 232];
  const sum = (a) => a.reduce((s, v) => s + v, 0);
  /* times are minutes after midnight */
  const pad = (v) => String(v).padStart(2, '0');
  const wrap = (m) => ((m % 1440) + 1440) % 1440;
  const t24 = (m) => { m = wrap(m); return pad(Math.floor(m / 60)) + ':' + pad(m % 60); };
  const t12 = (m) => { m = wrap(m); const h = Math.floor(m / 60); return (h % 12 === 0 ? 12 : h % 12) + ':' + pad(m % 60) + (h < 12 ? ' am' : ' pm'); };
  const dur = (mins) => { const h = Math.floor(mins / 60), m = mins % 60; return [h ? h + ' h' : '', m ? m + ' min' : ''].filter(Boolean).join(' ') || '0 min'; };

  /* ---------- 5.03.01 12-hour and 24-hour clock ---------- */
  play('5.03.01', {
    quick: {
      'pm-to-24-hour': (r) => {
        const h = r.int(1, 9), m = pad(r.int(1, 59));
        return { q: `Write ${h}:${m} pm in the 24-hour clock.`, a: `${h + 12}:${m}`,
          x: [['did-not-add-12', `0${h}:${m}`, `0${h}:${m} is in the morning. For pm times, add 12 to the hours.`], ['added-10', `${h + 10}:${m}`, `This adds 10 to the hours. Add 12, because there are 12 hours before midday.`]],
          why: `pm means after midday, so add 12 to the hours: ${h} + 12 = ${h + 12}.` };
      },
      'am-to-24-hour': (r) => {
        const h = r.int(1, 9), m = pad(r.int(1, 59));
        return { q: `Write ${h}:${m} am in the 24-hour clock.`, a: `0${h}:${m}`, form: true,
          x: [['three-digits', `${h}:${m}`, 'The 24-hour clock always has four digits. Put a 0 in front.'], ['added-12-to-am', `${h + 12}:${m}`, `${h + 12}:${m} is ${h}:${m} pm. For am times, do not add 12.`]],
          why: 'am times stay the same, but there must be four digits.' };
      },
      'after-midnight': (r) => {
        const m = pad(r.int(1, 35));
        return { q: `Write 12:${m} am in the 24-hour clock.`, a: `00:${m}`,
          x: [['left-as-12', `12:${m}`, `12:${m} in the 24-hour clock is just after midday. 12:${m} am is just after midnight.`], ['used-24', `24:${m}`, 'The clock does not go past 23:59. After that it goes back to 00:00.']],
          why: `12:${m} am is just after midnight. Midnight is 00:00, so this is 00:${m}.` };
      },
      'after-midday': (r) => {
        const m = pad(r.int(1, 35));
        return { q: `Write 12:${m} pm in the 24-hour clock.`, a: `12:${m}`,
          x: [['added-12-to-12', `24:${m}`, 'Do not add 12 when the hour is already 12. There is no hour 24.'], ['mixed-up-midday-and-midnight', `00:${m}`, `00:${m} is just after midnight. 12:${m} pm is just after midday.`]],
          why: `12:${m} pm is just after midday. Midday is 12:00, so 12 stays as 12.` };
      },
      '24-to-12-hour': (r) => {
        const h = r.int(13, 21), m = pad(r.int(1, 59));
        return { q: `Write ${h}:${m} in the 12-hour clock.`, a: `${h - 12}:${m} pm`,
          x: [['took-away-10', `${h - 10}:${m} pm`, `This takes 10 away from ${h}. Take away 12.`], ['wrong-half-of-the-day', `${h - 12}:${m} am`, `The hour is right, but ${h}:${m} is after midday, so it must be pm.`]],
          why: `${h} − 12 = ${h - 12}, and it is after midday, so it is pm.` };
      },
      'midnight-to-12-hour': (r) => {
        const m = pad(r.int(1, 35));
        return { q: `Write 00:${m} in the 12-hour clock.`, a: `12:${m} am`,
          x: [['wrong-half-of-the-day', `12:${m} pm`, `12:${m} pm is just after midday. 00:${m} is just after midnight.`], ['kept-zero-hour', `0:${m} am`, 'The 12-hour clock has no 0 hour. The first hour after midnight is written with 12.']],
          why: `00:${m} is just after midnight. Midnight is 12:00 am, so this is 12:${m} am.` };
      },
      'latest': (r) => {
        const h = r.int(8, 10), A = (h + 12) * 60 + r.int(1, 11) * 5, b = r.int(13, h + 10), B = b * 60 + r.int(1, 11) * 5, C = r.int(h + 1 > 10 ? 11 : h + 1, 11) * 60 + r.int(1, 11) * 5;
        if (r.chance(0.5)) { // here the 24-hour time is the latest, so "the pm one" is not a safe guess
          const L = r.int(h + 13, 23) * 60 + r.int(1, 11) * 5;
          return { q: 'Which of these times is the latest in the day?', a: t24(L),
            x: [['pm-must-be-latest', t12(A), `${t12(A)} is ${t24(A)} in the 24-hour clock. That is earlier than ${t24(L)}.`], ['ignored-am', t12(C), `This is in the morning. ${t24(L)} is late in the evening.`]],
            why: `Change them all to the 24-hour clock: ${t24(A)}, ${t24(L)} and ${t24(C)}. The latest is ${t24(L)}.` };
        }
        return { q: 'Which of these times is the latest in the day?', a: t12(A),
          x: [['compared-24-hour-with-12-hour', t24(B), `${b} looks bigger than ${h}, but ${t12(A)} is ${t24(A)}, which is later than ${t24(B)}.`], ['ignored-am', t12(C), `This is in the morning. ${t12(A)} is in the evening.`]],
          why: `Change them all to the 24-hour clock: ${t24(A)}, ${t24(B)} and ${t24(C)}. The latest is ${t24(A)}.` };
      },
    },
    spot: {
      'added-10': (r) => {
        const h = r.int(1, 9), m = pad(r.int(1, 59));
        return { q: `Write ${h}:${m} pm in the 24-hour clock.`, lines: [`${h}:${m} pm is after midday`, [`So add 10 to the hours: ${h} + 10 = ${h + 10}`], maybe(r, 'The minutes stay the same'), `Answer: ${h + 10}:${m}`], got: `${h + 10}:${m}`, a: `${h + 12}:${m}`,
          why: 'There are 12 hours before midday, so add 12, not 10.', fix: [`Add 12 to the hours: ${h} + 12 = ${h + 12}`, `Answer: ${h + 12}:${m}`] };
      },
      'midday-became-24': (r) => {
        const m = pad(r.int(1, 35));
        return { q: `Write 12:${m} pm in the 24-hour clock.`, lines: [`12:${m} pm is just after midday`, maybe(r, 'The minutes stay the same'), ['12 pm becomes 12 + 12 = 24'], `Answer: 24:${m}`], got: `24:${m}`, a: `12:${m}`,
          why: 'Midday is 12:00 in the 24-hour clock, so 12 pm stays as 12.', fix: ['12 pm stays as 12', `Answer: 12:${m}`] };
      },
      'midnight-or-midday': (r) => {
        const mm = pad(r.int(1, 35));
        return { q: `Write 12:${mm} am in the 24-hour clock.`, lines: [[`12:${mm} am is just after midday`], maybe(r, 'Midday is 12:00 in the 24-hour clock'), `Answer: 12:${mm}`], got: `12:${mm}`, a: `00:${mm}`,
          why: `am is from midnight to midday, so 12:${mm} am is just after midnight.`, fix: [`12:${mm} am is just after midnight, which is 00:00`, `Answer: 00:${mm}`] };
      },
      'subtracted-wrongly': (r) => {
        const h = r.int(14, 21), m = pad(r.int(1, 59));
        return { q: `Write ${h}:${m} in the 12-hour clock.`, lines: r.shuffle([`${h}:${m} is after midday, so it is pm`, [`Hours: ${h} − 12 = ${h - 10}`]]).concat(`Answer: ${h - 10}:${m} pm`), got: `${h - 10}:${m} pm`, a: `${h - 12}:${m} pm`,
          why: `${h} − 12 is ${h - 12}. ${h - 10} is what you get if you take away 10.`, fix: [`Hours: ${h} − 12 = ${h - 12}`, `Answer: ${h - 12}:${m} pm`] };
      },
      'wrong-am-or-pm': (r) => {
        const h = r.int(13, 23), m = pad(r.int(1, 59));
        return { q: `Write ${h}:${m} in the 12-hour clock.`, lines: r.shuffle([`Hours: ${h} − 12 = ${h - 12}`, [`${h}:${m} is before midday, so it is am`]]).concat(`Answer: ${h - 12}:${m} am`), got: `${h - 12}:${m} am`, a: `${h - 12}:${m} pm`,
          why: `Midday is 12:00. ${h}:${m} is later than that, so it is pm.`, fix: [`${h}:${m} is after midday, so it is pm`, `Answer: ${h - 12}:${m} pm`] };
      },
      'order-with-one-wrong': (r) => {
        const h = r.int(3, 9), A = (h + 12) * 60 + r.int(1, 11) * 5, B = r.int(h + 1, 11) * 60 + r.int(1, 11) * 5, C = r.int(h + 13, 23) * 60 + r.int(1, 11) * 5, bad = A - 720;
        const it = r.shuffle([A, B, C]), show = (x) => (x === C ? t24(x) : t12(x)), L = (f) => [A, B, C].sort((x, y) => f(x) - f(y)).map(show).join(',  '), wrong = L((x) => (x === A ? bad : x)), right = L((x) => x);
        return { q: `Put these times in order, earliest first.\n${it.map(show).join(',  ')}`, lines: [...r.shuffle([[`${t12(A)} = ${t24(bad)}`], `${t12(B)} = ${t24(B)}`]), `Order: ${wrong}`], got: wrong, a: right, form: true,
          why: `${t12(A)} is after midday, so add 12 to the hours.`, fix: [`${t12(A)} = ${t24(A)}`, `Order: ${right}`] };
      },
    },
  });

  /* ---------- 5.03.02 Time calculations across midnight ---------- */
  play('5.03.02', {
    quick: {
      'arrive-after-midnight': (r) => {
        const s = r.int(21, 23) * 60 + r.int(3, 11) * 5, H = r.int(1, 3), M = r.int(3, 11) * 5, e = s + H * 60 + M; if (e < 1445 || (s % 60) + M <= 60 || s + H * 60 + M - 60 < 1440) return null;
        return { q: `A train leaves at ${t24(s)}. The journey takes ${H} h ${M} min. When does it arrive?`, a: t24(e),
          x: [['went-past-24', `${Math.floor(e / 60)}:${pad(e % 60)}`, 'The clock goes back to 00:00 at midnight. There is no hour after 23.'], ['lost-an-hour', t24(e - 60), `The minutes make ${s % 60} + ${M} = ${(s % 60) + M}, which is 1 h ${(s % 60) + M - 60} min. That extra hour was missed.`]],
          why: `${t24(s)} + ${H} h = ${t24(s + H * 60)}. Then + ${M} min = ${t24(e)}, the next day.` };
      },
      'night-shift': (r) => {
        const s = r.int(20, 22) * 60 + r.int(5, 11) * 5, e = r.int(5, 7) * 60 + r.int(1, 4) * 5, T = wrap(e - s), hd = 24 - Math.floor(s / 60) + Math.floor(e / 60), j = 60 - (s % 60); if (j + (e % 60) >= 60) return null;
        return { q: `A night shift starts at ${t24(s)} and ends at ${t24(e)}. How long is the shift?`, a: dur(T),
          x: [['took-away-the-times', dur(s - e), `This takes ${t24(e)} away from ${t24(s)}. The shift goes past midnight, so count on instead.`], ['hours-and-minutes-separately', dur(hd * 60 + (s % 60) - (e % 60)), `The hours and minutes were worked out separately. Count on to the next o’clock first.`]],
          why: `${t24(s)} to ${t24(s + j)} is ${j} min, then ${hd - 1} h to ${t24(e - (e % 60))}, then ${e % 60} min. Total ${dur(T)}.` };
      },
      'hours-to-minutes': (r) => {
        const h = r.int(2, 6), m = r.int(3, 11) * 5;
        return { q: `How many minutes are there in ${h} h ${m} min?`, a: `${h * 60 + m} minutes`,
          x: [['used-100', `${h * 100 + m} minutes`, `This uses 100 minutes in an hour. There are 60.`], ['forgot-minutes', `${h * 60} minutes`, `This is only the ${h} hours. Add the other ${m} minutes.`]],
          why: `${h} × 60 = ${h * 60}, then ${h * 60} + ${m} = ${h * 60 + m}.` };
      },
      'minutes-to-hours': (r) => {
        const H = r.int(2, 4), m = r.int(1, 11) * 5, T = H * 60 + m, a = Math.floor(T / 100), b = T % 100; if (m === 30 || !b || a === H) return null;
        return { q: `Write ${T} minutes in hours and minutes.`, a: `${H} h ${m} min`,
          x: [['used-100', `${a} h ${b} min`, `This uses 100 minutes in an hour. There are 60.`], ['went-past', `${H + 1} h ${60 - m} min`, `${H + 1} hours is ${60 * (H + 1)} minutes, which is more than ${T}.`]],
          why: `${H} × 60 = ${H * 60}, and ${T} − ${H * 60} = ${m}.` };
      },
      'half-hours': (r) => {
        const h = r.int(1, 6), w = r.pick(['film', 'car journey', 'football camp', 'train journey', 'concert']); if (h > 3 && (w === 'film' || w === 'concert')) return null;
        return { q: `A ${w} lasts ${h}.5 hours. How long is this in hours and minutes?`, a: `${h} h 30 min`,
          x: [['decimal-as-minutes', `${h} h 50 min`, '.5 of an hour is half of 60 minutes, not 50 minutes.'], ['digit-as-minutes', `${h} h 5 min`, '.5 does not mean 5 minutes. It means half an hour.']],
          why: `${h}.5 hours is ${h} hour${h > 1 ? 's' : ''} and a half. Half of 60 minutes is 30 minutes.` };
      },
      'same-day': (r) => {
        const s = r.int(8, 11) * 60 + r.int(5, 11) * 5, e = r.int(13, 16) * 60 + r.int(1, 4) * 5, T = e - s, j = 60 - (s % 60), hrs = Math.floor(e / 60) - Math.floor(s / 60), col = (Math.floor(e / 60) * 100 + (e % 60)) - (Math.floor(s / 60) * 100 + (s % 60)); if (j + (e % 60) >= 60 || col % 100 < 60) return null;
        return { q: `A school trip starts at ${t24(s)} and ends at ${t24(e)}. How long is it?`, a: dur(T),
          x: [['column-subtraction', `${Math.floor(col / 100)} h ${col % 100} min`, `This takes the times away like normal numbers. There are 60 minutes in an hour, not 100.`], ['hours-and-minutes-separately', dur(hrs * 60 + (s % 60) - (e % 60)), 'The hours and minutes were worked out separately. Count on to the next o’clock first.']],
          why: `${t24(s)} to ${t24(s + j)} is ${j} min, then ${hrs - 1} h to ${t24(e - (e % 60))}, then ${e % 60} min. Total ${dur(T)}.` };
      },
      'until-midnight': (r) => {
        const s = r.int(20, 22) * 60 + r.int(1, 11) * 5, T = 1440 - s, h = Math.floor(T / 60), m = T % 60, k = s % 60; if (m === 30) return null;
        return { q: `It is ${t24(s)}. How long is it until midnight?`, a: `${h} h ${m} min`,
          x: [['one-hour-too-many', `${h + 1} h ${m} min`, `From ${Math.floor(s / 60)} to 24 is ${h + 1}, but it is already ${k} min past ${Math.floor(s / 60)}:00. That leaves ${h} whole hour${h > 1 ? 's' : ''}.`], ['used-100', `${h} h ${100 - k} min`, `${k} + ${100 - k} = 100. There are 60 minutes in an hour, so count on ${m} minutes.`]],
          why: `${t24(s)} to ${t24(s + m)} is ${m} min. ${t24(s + m)} to 00:00 is ${h} h.` };
      },
    },
    spot: {
      'counted-hours-wrong-way': (r) => {
        const s = r.int(20, 22) * 60 + r.int(5, 11) * 5, e = r.int(5, 7) * 60 + r.int(1, 4) * 5, j = 60 - (s % 60), a = Math.floor(s / 60) + 1, b = Math.floor(e / 60), k = e % 60, bad = a - b; if (j + k >= 60) return null;
        return { q: `A night shift starts at ${t24(s)} and ends at ${t24(e)}. How long is it?`, lines: [`${t24(s)} to ${a}:00 is ${j} min`, [`${a}:00 to 0${b}:00 is ${bad} h`], `0${b}:00 to ${t24(e)} is ${k} min`, `Total: ${bad} h ${j + k} min`], got: `${bad} h ${j + k} min`, a: `${24 - a + b} h ${j + k} min`,
          why: `${a} − ${b} = ${bad}, but the shift goes past midnight. Count ${24 - a} h to midnight, then ${b} h more.`, fix: [`${a}:00 to 0${b}:00 is ${24 - a} h + ${b} h = ${24 - a + b} h`, `Total: ${24 - a + b} h ${j + k} min`] };
      },
      'went-past-24': (r) => {
        const s = r.int(22, 23) * 60 + r.int(1, 8) * 5, H = r.int(2, 4), M = r.int(1, 11 - (s % 60) / 5) * 5; if ((s % 60) + M >= 60) return null;
        const h = Math.floor(s / 60) + H, m = s % 60;
        return { q: `A train leaves at ${t24(s)}. The journey takes ${H} h ${M} min. When does it arrive?`, lines: [maybe(r, 'Add the hours, then the minutes'), [`${t24(s)} + ${H} h = ${h}:${pad(m)}`], `${h}:${pad(m)} + ${M} min = ${h}:${pad(m + M)}`, maybe(r, `It arrives at ${h}:${pad(m + M)}`)], got: `${h}:${pad(m + M)}`, a: t24(s + H * 60 + M),
          why: 'The clock does not go past 23:59. At midnight it goes back to 00:00.', fix: [`${t24(s)} + ${H} h = ${t24(s + H * 60)}`, `${t24(s + H * 60)} + ${M} min = ${t24(s + H * 60 + M)}, the next day`] };
      },
      'used-100-minutes': (r) => {
        const s = r.int(8, 11) * 60 + r.int(9, 11) * 5, e = r.int(13, 16) * 60 + r.int(1, 2) * 5, k = s % 60, b = 100 - k, n = Math.floor(s / 60) + 1, h = Math.floor(e / 60) - n, u = e % 60, t = b + u; if (t >= 100 || t < 50) return null;
        const g = dur(h * 60 + t);
        return { q: `A trip starts at ${t24(s)} and ends at ${t24(e)}. How long is it?`, lines: [[`${t24(s)} to ${pad(n)}:00 is ${b} min`], `${pad(n)}:00 to ${Math.floor(e / 60)}:00 is ${h} h`, `${Math.floor(e / 60)}:00 to ${t24(e)} is ${u} min`, `Total: ${g}`], got: g, a: dur(e - s),
          why: `There are 60 minutes in an hour, not 100. ${k} + ${60 - k} = 60.`, fix: [`${t24(s)} to ${pad(n)}:00 is ${60 - k} min`, `Total: ${dur(e - s)}`] };
      },
      'column-subtraction': (r) => {
        const s = r.int(10, 12) * 60 + r.int(5, 11) * 5, e = r.int(14, 17) * 60 + r.int(1, 4) * 5, A = +t24(e).replace(':', ''), B = +t24(s).replace(':', ''), D = A - B; if (D % 100 < 60) return null;
        const g = `${Math.floor(D / 100)} h ${D % 100} min`;
        return { q: `How long is it from ${t24(s)} to ${t24(e)}?`, lines: [maybe(r, 'Find the difference between the times'), [`Work out ${A} − ${B}, like normal numbers`], `${A} − ${B} = ${D}`, `Answer: ${g}`], got: g, a: dur(e - s),
          why: 'Column subtraction uses 100, but an hour has 60 minutes. Count on instead.', fix: [`${t24(s)} to ${t24(s + 60 - (s % 60))} is ${60 - (s % 60)} min, then ${dur(e - s - 60 + (s % 60))} to ${t24(e)}`, `Answer: ${dur(e - s)}`] };
      },
      'decimal-hours': (r) => {
        const s = r.int(9, 18) * 60 + r.int(0, 1) * 5, h = r.int(1, 3), a1 = s + h * 60;
        return { q: `A film starts at ${t24(s)} and lasts ${h}.5 hours. When does it end?`, lines: [[`${h}.5 hours = ${h} h 50 min`], `${t24(s)} + ${h} h = ${t24(a1)}`, `${t24(a1)} + 50 min = ${t24(a1 + 50)}`], got: t24(a1 + 50), a: t24(a1 + 30),
          why: '.5 of an hour is half an hour. Half of 60 minutes is 30 minutes.', fix: [`${h}.5 hours = ${h} h 30 min`, `${t24(a1)} + 30 min = ${t24(a1 + 30)}`] };
      },
      'lost-an-hour': (r) => {
        const s = r.int(20, 22) * 60 + r.int(1, 5) * 5, e = r.int(5, 7) * 60 + r.int(6, 11) * 5, j = 60 - (s % 60), k = e % 60, a = Math.floor(s / 60) + 1, b = Math.floor(e / 60), h = 24 - a + b, t = j + k; if (t <= 60) return null;
        return { q: `A ship leaves at ${t24(s)} and arrives at ${t24(e)} the next day. How long is the journey?`, lines: [`${t24(s)} to ${a}:00 is ${j} min`, `${a}:00 to 0${b}:00 is ${h} h`, `0${b}:00 to ${t24(e)} is ${k} min`, [`${j} min + ${h} h + ${k} min = ${dur(h * 60 + t - 60)}`]], got: dur(h * 60 + t - 60), a: dur(h * 60 + t),
          why: `${j} + ${k} = ${t} minutes, which is 1 h ${t - 60} min. The extra hour was left out.`, fix: [`${j} min + ${k} min = ${t} min = 1 h ${t - 60} min`, `${h} h + 1 h ${t - 60} min = ${dur(h * 60 + t)}`] };
      },
    },
  });

  /* ---------- 5.03.03 Reading tables and timetables ---------- */
  /** rows of strings; cw = column widths; first row and first column bold */
  function table(d, rows, cw, rh) {
    const x0 = 0.5, y0 = 0.5, W = sum(cw), H = rows.length * rh;
    d.poly([[x0, y0], [x0 + W, y0], [x0 + W, y0 + H], [x0, y0 + H]], { w: 0.35 });
    for (let i = 1; i < rows.length; i++) d.line(x0, y0 + i * rh, x0 + W, y0 + i * rh, { w: i === 1 ? 0.35 : 0.15 });
    let x = x0;
    for (let j = 0; j < cw.length; j++) { if (j) d.line(x, y0, x, y0 + H, { w: j === 1 ? 0.35 : 0.15 }); x += cw[j]; }
    rows.forEach((row, i) => { let cx = x0; row.forEach((s, j) => { if (s !== '') d.text(String(s), j === 0 ? cx + 1.4 : cx + cw[j] / 2, y0 + (i + 0.5) * rh, { size: 8.5, align: j === 0 ? 'left' : 'center', bold: i === 0 || j === 0 }); cx += cw[j]; }); });
  }
  const STOPS = ['Station', 'Market Square', 'Library', 'Park Gate', 'Hospital', 'Church', 'High Street', 'Leisure Centre'];
  function timetable(r) {
    const stops = r.shuffle(STOPS).slice(0, 4), gaps = [0, r.int(6, 16), r.int(6, 16), r.int(6, 16)], I = r.pick([20, 30, 30, 40]);
    const first = r.int(84, 100) * 5, cum = gaps.map((g, i) => sum(gaps.slice(0, i + 1))), T = stops.map((s, i) => [0, 1, 2, 3].map((j) => first + j * I + cum[i]));
    const picture = (gi, gj) => {
      const rows = stops.map((s, i) => [s, ...T[i].map((t, j) => (i === gi && j === gj ? '' : t24(t)))]);
      return { w: 89, h: 37, alt: `Bus timetable. ${rows.map(([s, ...t]) => `${s}: ${t.map((x, j) => `bus ${'ABCD'[j]} ${x || 'missing'}`).join(', ')}.`).join(' ')}`, draw: (d) => table(d, [['Bus', 'A', 'B', 'C', 'D'], ...rows], [30, 14.5, 14.5, 14.5, 14.5], 7.2) };
    };
    return { stops, gaps, I, T, cum, picture };
  }
  const hr = (t) => Math.floor(t / 60);
  const TWOWAY = [
    ['how some pupils travel to school', ['Walk', 'Car', 'Bus'], ['walk to school', 'come by car', 'come by bus']],
    ['the club that some pupils chose', ['Art', 'Chess', 'Choir'], ['chose Art', 'chose Chess', 'chose Choir']],
    ['the favourite sport of some pupils', ['Football', 'Netball', 'Tennis'], ['chose football', 'chose netball', 'chose tennis']],
    ['the instrument that some pupils play', ['Piano', 'Violin', 'Drums'], ['play the piano', 'play the violin', 'play the drums']],
  ];
  /** Year 5 and Year 6 by three choices, with totals, one inside number missing at [i, j] */
  function twoWay(r) {
    const [intro, cols, did] = r.pick(TWOWAY), a = [0, 1, 2].map(() => r.int(5, 18)), b = [0, 1, 2].map(() => r.int(5, 18)), i = r.int(0, 1), j = r.int(0, 2);
    const V = [[...a, sum(a)], [...b, sum(b)]]; V.push(V[0].map((v, k) => v + V[1][k]));
    const names = ['Year 5', 'Year 6', 'Total'], rows = V.map((row, p) => [names[p], ...row.map((v, q) => (p === i && q === j ? '' : String(v)))]);
    const others = [0, 1, 2].filter((q) => q !== j).map((q) => V[i][q]);
    return { intro, V, i, j, others, tot: V[i][3], v: V[i][j], yr: names[i], did: did[j], col: cols[j],
      picture: { w: 89, h: 32, alt: `Table of ${intro}. ${rows.map(([s, ...t]) => `${s}: ${t.map((x, q) => `${[...cols, 'Total'][q]} ${x || 'missing'}`).join(', ')}.`).join(' ')}`, draw: (d) => table(d, [['', ...cols, 'Total'], ...rows], [19, 18, 18, 18, 15], 7.6) } };
  }
  play('5.03.03', {
    quick: {
      'read-a-time': (r) => {
        const D = timetable(r), j = r.int(0, 3), i = r.int(1, 3), j2 = j === 3 ? 2 : j === 0 ? 1 : j + r.pick([-1, 1]), i2 = i === 3 ? 2 : i + r.pick([-1, 1]);
        return { q: `When does bus ${'ABCD'[j]} stop at ${D.stops[i]}?`, diagram: D.picture(), a: t24(D.T[i][j]),
          x: [['wrong-column', t24(D.T[i][j2]), `This is bus ${'ABCD'[j2]}. Find the ${D.stops[i]} row, then go along to column ${'ABCD'[j]}.`], ['wrong-row', t24(D.T[i2][j]), `This is when bus ${'ABCD'[j]} stops at ${D.stops[i2]}. Go to the ${D.stops[i]} row.`]],
          why: `The ${D.stops[i]} row and column ${'ABCD'[j]} meet at ${t24(D.T[i][j])}.` };
      },
      'next-bus': (r) => {
        const D = timetable(r), j = r.int(0, 2), k = r.int(2, D.I - 6), arr = D.T[1][j] + k; if (D.T[0][j + 1] <= arr) return null;
        return { q: `You get to ${D.stops[1]} at ${t24(arr)}. When is the next bus from there?`, diagram: D.picture(), a: t24(D.T[1][j + 1]),
          x: r.shuffle([['bus-has-gone', t24(D.T[1][j]), `This bus left ${D.stops[1]} before ${t24(arr)}. You have missed it.`], ['wrong-row', t24(D.T[0][j + 1]), `This is when the next bus leaves ${D.stops[0]}. You are at ${D.stops[1]}.`],
            ...(j < 2 ? [['not-the-next-one', t24(D.T[1][j + 2]), `This bus does stop at ${D.stops[1]}, but the ${t24(D.T[1][j + 1])} bus comes before it.`]] : [])]).slice(0, 2),
          why: `Look along the ${D.stops[1]} row. ${t24(D.T[1][j])} has gone, so the next one is ${t24(D.T[1][j + 1])}.` };
      },
      'latest-bus': (r) => {
        const D = timetable(r), j = r.int(0, 2), by = D.T[3][j] + r.int(Math.ceil(D.I / 2), D.I - 2);
        return { q: `You must reach ${D.stops[3]} by ${t24(by)}. What is the latest bus you can catch from ${D.stops[0]}?`, diagram: D.picture(), a: `the ${t24(D.T[0][j])} bus`,
          x: r.shuffle([['arrives-too-late', `the ${t24(D.T[0][j + 1])} bus`, `This bus gets to ${D.stops[3]} at ${t24(D.T[3][j + 1])}, which is after ${t24(by)}.`], ['gave-arrival-time', `the ${t24(D.T[3][j])} bus`, `${t24(D.T[3][j])} is when the bus reaches ${D.stops[3]}. Go up the column to find when it leaves ${D.stops[0]}.`],
            ...(j > 0 ? [['not-the-latest', `the ${t24(D.T[0][j - 1])} bus`, `This bus gets there in time, but a later bus does too. The ${t24(D.T[0][j])} bus reaches ${D.stops[3]} at ${t24(D.T[3][j])}.`]] : [])]).slice(0, 2),
          why: `In the ${D.stops[3]} row, ${t24(D.T[3][j])} is in time but ${t24(D.T[3][j + 1])} is too late. Go up that column to ${t24(D.T[0][j])}.` };
      },
      'journey-time': (r) => {
        const D = timetable(r), j = r.int(0, 3), s = D.T[0][j], e = D.T[2][j], t = D.cum[2]; if (hr(e) !== hr(s) + 1 || e % 60 === 0) return null;
        return { q: `How long does bus ${'ABCD'[j]} take from ${D.stops[0]} to ${D.stops[2]}?`, diagram: D.picture(), a: `${t} minutes`,
          x: r.shuffle([['column-subtraction', `${t + 40} minutes`, `This works out ${+t24(e).replace(':', '')} − ${+t24(s).replace(':', '')}. An hour has 60 minutes, not 100, so count on.`], ['wrong-row', `${D.cum[1]} minutes`, `This is only as far as ${D.stops[1]}. Go down one more row to ${D.stops[2]}.`],
            ['one-row-too-far', `${D.cum[3]} minutes`, `This is all the way to ${D.stops[3]}. Stop at the ${D.stops[2]} row.`]]).slice(0, 2),
          why: `${t24(s)} to ${pad(hr(e))}:00 is ${60 - (s % 60)} min, then ${e % 60} min more to ${t24(e)}: ${60 - (s % 60)} + ${e % 60} = ${t}.` };
      },
      'missing-time': (r) => {
        const D = timetable(r), i = r.int(1, 3), j = r.int(1, 3), v = D.T[i][j], p = D.T[i][j - 1]; if (hr(v) === hr(p) || D.gaps[i] === D.I) return null;
        return { q: 'The buses keep to the same pattern. What is the missing time?', diagram: D.picture(i, j), a: t24(v),
          x: [['forgot-to-change-hour', t24(v - 60), `The minutes are right, but ${t24(p)} + ${D.I} min goes past ${pad(hr(v))}:00, so the hour must change.`], ['used-gap-between-stops', t24(p + D.gaps[i]), `This adds ${D.gaps[i]} min, the time between two stops. Along a row the times go up by ${D.I} min.`]],
          why: `Along each row the times go up by ${D.I} minutes. ${t24(p)} + ${D.I} min = ${t24(v)}.` };
      },
      'two-way-gap': (r) => {
        const W = twoWay(r), [p, q] = W.others;
        return { q: `The table shows ${W.intro}. One number is missing. How many ${W.yr} pupils ${W.did}?`, diagram: W.picture, a: String(W.v),
          x: r.shuffle([['took-away-only-one', String(W.tot - p), `This is ${W.tot} − ${p}. Take away the ${q} as well.`], ['added-the-others', String(p + q), `This is how many ${W.yr} pupils are in the other two columns. Take this from the ${W.yr} total.`],
            ['read-the-other-row', String(W.V[1 - W.i][W.j]), `This is the number in the ${W.i ? 'Year 5' : 'Year 6'} row. The question asks about ${W.yr}.`]]).slice(0, 2),
          why: `The ${W.yr} total is ${W.tot}. ${W.tot} − ${p} − ${q} = ${W.v}.` };
      },
    },
    spot: {
      'journey-column-subtraction': (r) => {
        const D = timetable(r), j = r.int(0, 3), s = D.T[0][j], e = D.T[2][j], t = D.cum[2]; if (hr(e) !== hr(s) + 1 || e % 60 === 0) return null;
        return { q: `How long does bus ${'ABCD'[j]} take from ${D.stops[0]} to ${D.stops[2]}?`, diagram: D.picture(), lines: [`Leaves ${D.stops[0]} at ${t24(s)}`, `Reaches ${D.stops[2]} at ${t24(e)}`, [`${t24(s)} to ${t24(e)} is ${t + 40} min`]], got: `${t + 40} min`, a: `${t} min`,
          why: `The times were taken away like normal numbers. An hour has 60 minutes, not 100.`, fix: [`${t24(s)} to ${pad(hr(e))}:00 is ${60 - (s % 60)} min, then ${e % 60} min more`, `${60 - (s % 60)} + ${e % 60} = ${t} min`] };
      },
      'bus-too-late': (r) => {
        const D = timetable(r), j = r.int(0, 2), by = D.T[3][j + 1] - r.int(1, 5), nx = D.T[3][j + 1];
        return { q: `You must reach ${D.stops[3]} by ${t24(by)}. What is the latest bus from ${D.stops[0]}?`, diagram: D.picture(), lines: [maybe(r, `Look along the ${D.stops[3]} row`), [`${t24(nx)} is early enough`], `Go up column ${'ABCD'[j + 1]} to ${D.stops[0]}`, `Catch the ${t24(D.T[0][j + 1])} bus`], got: `the ${t24(D.T[0][j + 1])} bus`, a: `the ${t24(D.T[0][j])} bus`,
          why: `${t24(nx)} is after ${t24(by)}, so this bus gets there too late.`, fix: [`${t24(D.T[3][j])} is early enough, and it is in column ${'ABCD'[j]}`, `Catch the ${t24(D.T[0][j])} bus`] };
      },
      'read-wrong-row': (r) => {
        const D = timetable(r), j = r.int(0, 3), a = 0, b = r.int(1, 2), w = b + 1, s = D.T[a][j], e = D.T[w][j], ok = D.T[b][j], two = r.shuffle([`Leaves ${D.stops[a]} at ${t24(s)}`, [`Reaches ${D.stops[b]} at ${t24(e)}`]]);
        return { q: `How long does bus ${'ABCD'[j]} take from ${D.stops[a]} to ${D.stops[b]}?`, diagram: D.picture(), lines: [...two, `${t24(s)} to ${t24(e)} is ${e - s} min`], got: `${e - s} min`, a: `${ok - s} min`,
          why: `${t24(e)} is in the ${D.stops[w]} row. It is easy to slip onto the wrong row.`, fix: [`Reaches ${D.stops[b]} at ${t24(ok)}`, `${t24(s)} to ${t24(ok)} is ${ok - s} min`] };
      },
      'pattern-past-the-hour': (r) => {
        const D = timetable(r), i = r.int(1, 3), j = r.int(1, 3), v = D.T[i][j], p = D.T[i][j - 1], m = (p % 60) + D.I; if (hr(v) === hr(p) || m > 99) return null; const bad = `${pad(hr(p))}:${m}`;
        return { q: 'The buses keep to the same pattern. Find the missing time.', diagram: D.picture(i, j), lines: [`Along the row the times go up by ${D.I} min`, maybe(r, `The time before the gap is ${t24(p)}`), [`${t24(p)} + ${D.I} min = ${bad}`], maybe(r, `Missing time: ${bad}`)], got: bad, a: t24(v),
          why: `There are only 60 minutes in an hour, so the minutes cannot be ${m}.`, fix: [`${m} min = 1 h ${v % 60} min`, `Missing time: ${t24(v)}`] };
      },
      'added-the-total': (r) => {
        const W = twoWay(r), [p, q] = W.others, g = W.tot + p + q;
        return { q: `The table shows ${W.intro}. How many ${W.yr} pupils ${W.did}?`, diagram: W.picture, lines: [maybe(r, `The ${W.yr} total is ${W.tot}`), [`Missing number = ${W.tot} + ${p} + ${q}`], `= ${g}`], got: String(g), a: String(W.v),
          why: `The total already includes the other numbers. Take them away from it.`, fix: [`Missing number = ${W.tot} − ${p} − ${q}`, `= ${W.v}`] };
      },
      'took-away-only-one': (r) => {
        const W = twoWay(r), [p, q] = W.others, g = W.tot - p; if (g === W.V[2][W.j]) return null;
        return { q: `The table shows ${W.intro}. How many ${W.yr} pupils ${W.did}?`, diagram: W.picture, lines: [`The ${W.yr} total is ${W.tot}`, `${W.tot} − ${p} = ${g}`, [`So ${g} ${W.yr} pupils ${W.did}`]], got: String(g), a: String(W.v),
          why: `There is one more number in the ${W.yr} row. Take away the ${q} too.`, fix: [`${W.tot} − ${p} − ${q} = ${W.v}`] };
      },
    },
  });

  /* ---------- 5.03.04 Bar charts ---------- */
  /** o: max, g (gridline step), l (label step), cats, vals (null = no bar), touch, xl, yl */
  function bars(d, o) {
    const X = 12, YT = 6, W = 76, H = 44, Y = (v) => YT + H - (v / o.max) * H, k = o.cats.length, slot = W / k, bw = o.touch ? slot : slot * 0.58, e = 1e-6;
    for (let v = 0; v <= o.max + e; v += o.g) d.line(X, Y(v), X + W, Y(v), { color: [175, 182, 194], w: 0.2 });
    for (let v = 0; v <= o.max + e; v += o.l) { d.line(X - 1, Y(v), X, Y(v), { w: 0.3 }); d.text(String(v), X - 1.8, Y(v), { size: 8, align: 'right' }); }
    o.cats.forEach((s, i) => {
      const cx = X + slot * (i + 0.5), v = o.vals[i];
      if (v != null) d.poly([[cx - bw / 2, Y(0)], [cx + bw / 2, Y(0)], [cx + bw / 2, Y(v)], [cx - bw / 2, Y(v)]], { fill: BAR, w: 0.35 });
      d.text(s, cx, YT + H + 3.2, { size: 8 });
    });
    d.line(X, YT + H, X + W, YT + H, { w: 0.45 }); d.line(X, YT, X, YT + H, { w: 0.45 });
    d.text(o.xl, X + W / 2, YT + H + 8, { size: 8.5, bold: true }); d.text(o.yl, 0.5, 1.6, { size: 8.5, align: 'left', bold: true });
  }
  const barChart = (o) => ({ w: 89, h: 60, alt: `${o.touch ? 'Frequency graph' : 'Bar chart'}. The scale is labelled every ${o.l}, up to ${o.max}, with ${o.l / o.g === 1 ? 'a gridline at each label' : `${o.l / o.g} gaps between one label and the next`}. ${o.cats.map((s, i) => (o.vals[i] == null ? `${s}: bar missing` : `${s}: ${String(o.vals[i] / o.g).replace('.5', ' and a half')} gaps high`)).join(', ')}.`, draw: (d) => bars(d, o) });
  const CTX = [['fruit', ['Apple', 'Banana', 'Grapes', 'Orange', 'Pear'], 'Fruit'], ['sport', ['Football', 'Netball', 'Tennis', 'Hockey', 'Cricket'], 'Sport'], ['pet', ['Dog', 'Cat', 'Fish', 'Rabbit', 'Hamster'], 'Pet'], ['colour', ['Red', 'Blue', 'Green', 'Yellow', 'Purple'], 'Colour']];
  const SCALES = [{ max: 20, g: 2, l: 10 }, { max: 30, g: 2, l: 10 }, { max: 40, g: 5, l: 10 }, { max: 50, g: 5, l: 10 }, { max: 60, g: 5, l: 20 }, { max: 40, g: 4, l: 20 }];
  /** a bar chart of four choices, all different heights, on gridlines */
  function chart(r, S = r.pick(SCALES)) {
    const [what, all, xl] = r.pick(CTX), cats = r.shuffle(all).slice(0, 4), top = S.max / S.g, vals = r.shuffle([...Array(top - 1).keys()].map((i) => (i + 1) * S.g)).slice(0, 4);
    return { S, what, cats, vals, o: Object.assign({ cats, vals, xl, yl: 'Number of pupils' }, S), intro: `The bar chart shows the favourite ${what} of some pupils.` };
  }
  /** small bar chart for picture answers: labels = scale labels from the bottom, widths = bar widths, gap false = bars touch */
  const mini = (cats, hs, labels, widths) => ({ w: 40, h: 36, draw: (d) => {
    const X = 7, YT = 2, H = 28, W = 33, n = labels.length - 1, Y = (h) => YT + H - (h / n) * H, slot = W / cats.length;
    labels.forEach((s, i) => { d.line(X, Y(i), X + W, Y(i), { color: FAINT, w: 0.2 }); d.text(String(s), X - 1.2, Y(i), { size: 7.5, align: 'right' }); });
    cats.forEach((s, i) => { const cx = X + slot * (i + 0.5), b = widths[i] / 2; d.poly([[cx - b, Y(0)], [cx + b, Y(0)], [cx + b, Y(hs[i])], [cx - b, Y(hs[i])]], { fill: BAR, w: 0.3 }); d.text(s, cx, YT + H + 3, { size: 7.5 }); });
    d.line(X, Y(0), X + W, Y(0), { w: 0.4 }); d.line(X, YT, X, Y(0), { w: 0.4 });
  } });
  play('5.03.04', {
    quick: {
      'one-gridline': (r) => {
        const C = chart(r), { g, l } = C.S, k = l / g;
        if (k === g) return null;
        return { q: 'On this bar chart, how much is one gap between gridlines worth?', diagram: barChart(C.o), a: String(g),
          x: [['used-label-gap', String(l), `${l} is the gap between two labels. There are ${k} smaller gaps inside it.`], ['counted-gaps', String(k), `${k} is the number of gaps between two labels. Work out ${l} ÷ ${k}.`]],
          why: `From one label to the next is ${l}. That is split into ${k} gaps: ${l} ÷ ${k} = ${g}.` };
      },
      'read-a-bar': (r) => {
        const C = chart(r, r.pick(SCALES.filter((s) => s.l / s.g > 2))), { g, l } = C.S, i = r.int(0, 3), v = C.vals[i], base = Math.floor(v / l) * l, k = (v - base) / g; if (!k) return null;
        const near = k * 2 > l / g ? base + l : base || l;
        return { q: `${C.intro} How many pupils chose ${C.cats[i].toLowerCase()}?`, diagram: barChart(C.o), a: String(v),
          x: [['counted-gridlines-as-1', String(base + k), `This counts each gridline as 1. Here each gridline is worth ${g}.`], ['read-nearest-label', String(near), `The bar does not stop at ${near}. Count the gridlines from ${base}.`]],
          why: `Each gridline is worth ${l} ÷ ${l / g} = ${g}. The bar is ${k} gridline${k > 1 ? 's' : ''} above ${base}, so it shows ${v}.` };
      },
      'between-gridlines': (r) => {
        const C = chart(r, { max: 20, g: 2, l: 4 }), i = r.int(0, 3), v = C.vals[i] - 1, vals = C.vals.map((x, k) => (k === i ? v : x)); if (v < 3) return null;
        return { q: `${C.intro} How many pupils chose ${C.cats[i].toLowerCase()}?`, diagram: barChart(Object.assign({}, C.o, { vals })), a: String(v),
          x: [['added-a-half', `${v - 1}.5`, `Halfway does not mean .5 here. One gap is worth 2, so half a gap is worth 1. There cannot be half a pupil.`], r.chance(0.5) ? ['rounded-to-gridline', String(v + 1), `The bar stops below the ${v + 1} line. It is halfway between two gridlines.`] : ['rounded-down-to-gridline', String(v - 1), `The bar goes above the ${v - 1} line. It is halfway between two gridlines.`]],
          why: `The bar stops halfway between ${v - 1} and ${v + 1}, so it shows ${v}.` };
      },
      'how-many-more': (r) => {
        const C = chart(r), [i, j] = r.shuffle([0, 1, 2, 3]), A = C.vals[i], B = C.vals[j]; if (A - B < C.S.g * 2 || A - B === B) return null;
        return { q: `${C.intro} How many more pupils chose ${C.cats[i].toLowerCase()} than ${C.cats[j].toLowerCase()}?`, diagram: barChart(C.o), a: String(A - B),
          x: r.shuffle([['read-only-one-bar', String(A), `This is how many chose ${C.cats[i].toLowerCase()}. “How many more” means find the difference.`], ['counted-gridlines-as-1', String((A - B) / C.S.g), `The bars are ${(A - B) / C.S.g} gridlines apart, but each gridline is worth ${C.S.g}.`],
            ['added-the-bars', String(A + B), `This adds the two bars. “How many more” means find the difference, so subtract.`]]).slice(0, 2),
          why: `${C.cats[i]} is ${A} and ${C.cats[j].toLowerCase()} is ${B}. ${A} − ${B} = ${A - B}.` };
      },
      'how-many-asked': (r) => {
        const C = chart(r), T = sum(C.vals), m = Math.max(...C.vals), g = C.S.g;
        return { q: `${C.intro} Each pupil chose one. How many pupils were asked altogether?`, diagram: barChart(C.o), a: String(T),
          x: [['used-tallest-bar', String(m), `This is only the tallest bar. Add up all four bars.`], ['counted-gridlines-as-1', String(T / g), `This counts each gridline as 1. Here each gridline is worth ${g}.`]],
          why: `Add all the bars: ${C.vals.join(' + ')} = ${T}.` };
      },
      'missing-bar': (r) => {
        const C = chart(r), i = r.int(0, 3), T = sum(C.vals), v = C.vals[i], rest = C.vals.filter((_, k) => k !== i), S = sum(rest); if (S === v) return null;
        const last = rest[2];
        return { q: `${T} pupils chose their favourite ${C.what}. The bar for ${C.cats[i].toLowerCase()} is missing. How many chose ${C.cats[i].toLowerCase()}?`, diagram: barChart(Object.assign({}, C.o, { vals: C.vals.map((x, k) => (k === i ? null : x)) })), a: String(v),
          x: r.shuffle([['total-of-other-bars', String(S), `This is the total of the bars you can see. Take it away from ${T}.`], ['missed-one-bar', String(v + last), `The last bar, ${last}, was not taken away. Use all three bars.`],
            ...(v > C.S.g ? [['read-a-bar-too-high', String(v - C.S.g), `One bar was read one gridline too high. The three bars show ${rest.join(', ')}.`]] : [])]).slice(0, 2),
          why: `${rest.join(' + ')} = ${S}. Then ${T} − ${S} = ${v}.` };
      },
      'drawn-correctly': (r) => {
        const cats = r.pick([['Red', 'Blue', 'Pink'], ['Cat', 'Dog', 'Fish'], ['Tea', 'Milk', 'Juice'], ['Bus', 'Car', 'Walk']]), hs = r.shuffle([1, 2, 3, 4, 5]).slice(0, 3), s = r.pick([1, 2, 5, 10]), good = [0, 1, 2, 3, 4, 5].map((i) => i * s), bad = [0, 1, 2, 4, 6, 10].map((i) => i * s), even = [6.4, 6.4, 6.4];
        return { q: 'Which bar chart has been drawn correctly?', a: 'even scale, equal bars with gaps', form: true, pics: [mini(cats, hs, good, even), mini(cats, hs, bad, even), mini(cats, hs, good, r.shuffle([3.2, 6.4, 10]))],
          x: [['uneven-scale', 'uneven scale, equal bars with gaps', `Look at the numbers up the side: ${bad.join(', ')}. The scale must go up by the same amount each time.`], ['bars-not-equal', 'even scale, bars of different widths', 'The bars have different widths. All the bars must be the same width.']],
          why: 'A good bar chart has a scale that goes up evenly from 0, and equal bars with gaps between them.' };
      },
    },
    spot: {
      'gridline-worth-1': (r) => {
        const C = chart(r, r.pick(SCALES.filter((s) => s.l / s.g > 2))), { g, l } = C.S, i = r.int(0, 3), v = C.vals[i], base = Math.floor(v / l) * l, k = (v - base) / g; if (!k || !base) return null;
        return { q: `${C.intro} How many chose ${C.cats[i].toLowerCase()}?`, diagram: barChart(C.o), lines: r.shuffle([['One gridline is worth 1'], `The bar is ${k} gridline${k > 1 ? 's' : ''} above ${base}`]).concat(`${base} + ${k} = ${base + k} pupils`), got: `${base + k} pupils`, a: `${v} pupils`,
          why: `From one label to the next is ${l}, in ${l / g} gaps. So one gridline is worth ${g}.`, fix: [`One gridline is worth ${l} ÷ ${l / g} = ${g}`, `${base} + ${k * g} = ${v} pupils`] };
      },
      'added-to-compare': (r) => {
        const C = chart(r), [i, j] = r.shuffle([0, 1, 2, 3]), A = C.vals[i], B = C.vals[j]; if (A <= B) return null;
        return { q: `${C.intro} How many more chose ${C.cats[i].toLowerCase()} than ${C.cats[j].toLowerCase()}?`, diagram: barChart(C.o), lines: [`${C.cats[i]} = ${A}`, `${C.cats[j]} = ${B}`, [`How many more = ${A} + ${B}`], `= ${A + B}`], got: String(A + B), a: String(A - B),
          why: '“How many more” means find the difference, so subtract.', fix: [`How many more = ${A} − ${B}`, `= ${A - B}`] };
      },
      'together': (r) => {
        const C = chart(r), [A, B, D] = C.vals, [x, y, z] = C.cats.map((s) => s.toLowerCase()); if (A <= B + D) return null;
        return { q: `${C.intro} How many more chose ${x} than ${y} and ${z} together?`, diagram: barChart(C.o), lines: [maybe(r, `${C.cats[0]} = ${A}`), maybe(r, `${C.cats[1]} = ${B} and ${z} = ${D}`), [`How many more = ${A} − ${B} + ${D}`], `= ${A - B + D}`], got: String(A - B + D), a: String(A - B - D),
          why: `The ${D} was added on. Take away both ${y} and ${z}.`, fix: [`${y[0].toUpperCase() + y.slice(1)} and ${z}: ${B} + ${D} = ${B + D}`, `${A} − ${B + D} = ${A - B - D}`] };
      },
      'misread-halfway': (r) => {
        const C = chart(r, { max: 20, g: 2, l: 4 }), i = r.int(0, 2), v = C.vals[i] - 1, vals = C.vals.slice(0, 3).map((x, k) => (k === i ? v : x)), bad = vals.map((x, k) => (k === i ? v + 1 : x)); if (v < 3) return null;
        return { q: `${C.intro} How many pupils were asked altogether?`, diagram: barChart(Object.assign({}, C.o, { cats: C.cats.slice(0, 3), vals })), lines: [...[0, 1, 2].map((k) => (k === i ? [`${C.cats[k]} = ${v + 1}`] : `${C.cats[k]} = ${vals[k]}`)), `${bad.join(' + ')} = ${sum(bad)}`], got: String(sum(bad)), a: String(sum(vals)),
          why: `The ${C.cats[i].toLowerCase()} bar stops halfway between ${v - 1} and ${v + 1}.`, fix: [`${C.cats[i]} = ${v}`, `${vals.join(' + ')} = ${sum(vals)}`] };
      },
      'stopped-too-soon': (r) => {
        const C = chart(r), i = r.int(0, 3), T = sum(C.vals), v = C.vals[i], rest = C.vals.filter((_, k) => k !== i), S = sum(rest), nm = C.cats[i].toLowerCase(); if (S === v) return null;
        return { q: `${T} pupils chose their favourite ${C.what}. The bar for ${nm} is missing. How many chose ${nm}?`, diagram: barChart(Object.assign({}, C.o, { vals: C.vals.map((x, k) => (k === i ? null : x)) })), lines: [maybe(r, `The other bars are ${rest.join(', ')}`), `${rest.join(' + ')} = ${S}`, [`So ${S} chose ${nm}`]], got: String(S), a: String(v),
          why: `${S} is the total of the bars you can see. There is one more step.`, fix: [`${T} − ${S} = ${v}, so ${v} chose ${nm}`] };
      },
    },
  });

  /* ---------- 5.03.05 Grouping data ---------- */
  const groupsOf = (start, w, k) => Array.from({ length: k }, (_, i) => [start + i * w, start + (i + 1) * w - 1]);
  const gn = (g) => `${g[0]}–${g[1]}`;
  const HEIGHTS = { xl: 'Height (cm)', unit: ' cm', what: 'the heights of some pupils in cm' }, SCORES = { xl: 'Score', unit: '', what: 'the scores of some pupils in a quiz' };
  /** a grouped frequency graph with one tallest bar */
  function freq(r, lo = 2) {
    const tall = r.chance(0.6), X = tall ? HEIGHTS : SCORES, G = groupsOf(tall ? r.pick([120, 130]) : r.pick([1, 11]), 10, 4), f = [0, 1, 2, 3].map(() => r.int(lo, 11)), m = f.indexOf(Math.max(...f)); if (f.filter((v) => v === f[m]).length > 1) return null;
    return { X, G, f, m, o: { max: 12, g: 1, l: 2, cats: G.map(gn), vals: f, touch: true, xl: X.xl, yl: 'Frequency' }, intro: `The graph shows ${X.what}.` };
  }
  play('5.03.05', {
    quick: {
      'which-group': (r) => {
        const [s, w] = r.pick([[1, 10], [0, 10], [1, 5], [0, 5], [1, 20], [0, 20]]), G = groupsOf(s, w, 5), i = r.int(1, 3), top = r.chance(0.5), v = top ? G[i][1] : G[i][0], near = top ? G[i + 1] : G[i - 1], far = top ? G[i - 1] : G[i + 1];
        return { q: `The groups are ${G.map(gn).join(',  ')}.\nWhich group does ${v} go in?`, a: gn(G[i]), form: true,
          x: [['next-to-the-edge', gn(near), `${gn(near)} ${top ? `starts at ${near[0]}` : `stops at ${near[1]}`}, so ${v} is not in it.`], ['wrong-group', gn(far), `${gn(far)} ${top ? `stops at ${far[1]}` : `starts at ${far[0]}`}, so ${v} is not in it.`]],
          why: `${gn(G[i])} means from ${G[i][0]} to ${G[i][1]}, with both end numbers in the group.` };
      },
      'count-in-group': (r) => {
        const G = groupsOf(1, 10, 4), i = r.int(1, 2), [lo, hi] = G[i], top = r.chance(0.5), edge = top ? hi : lo, out = top ? hi + 1 : lo - 1, k = r.int(2, 4), ins = r.shuffle([...Array(7).keys()].map((x) => lo + 1 + x)).slice(0, k);
        const mode = r.pick(['one each', 'one each', 'both edges', 'two outside']), others = r.shuffle([...Array(40).keys()].map((x) => x + 1).filter((x) => x < lo - 2 || x > hi + 2)).slice(0, mode === 'both edges' ? 4 : 3);
        const all = r.shuffle(mode === 'both edges' ? [...ins, lo, hi, out, ...others] : mode === 'two outside' ? [...ins, edge, lo - 1, hi + 1, ...others] : [...ins, edge, out, ...others, top ? lo - 2 : hi + 2]);
        const yes = all.filter((x) => x >= lo && x <= hi), n = yes.length;
        const x = mode === 'both edges' ? [['left-out-one-edge', String(n - 1), `Both end numbers, ${lo} and ${hi}, are in the group. One of them was left out.`], ['left-out-both-edges', String(n - 2), `${lo} and ${hi} are in this group too. Both end numbers are in the group.`]]
          : mode === 'two outside' ? [['counted-one-outside', String(n + 1), `${lo - 1} and ${hi + 1} are not in this group. The group is only from ${lo} to ${hi}.`], ['counted-two-outside', String(n + 2), `${lo - 1} goes in ${gn(G[i - 1])} and ${hi + 1} goes in ${gn(G[i + 1])}. They are not in this group.`]]
            : [['left-out-edge', String(n - 1), `${edge} is in this group too. Both end numbers, ${lo} and ${hi}, are in the group.`], ['counted-one-outside', String(n + 1), `${out} is not in this group. It goes in ${gn(G[top ? i + 1 : i - 1])}.`]];
        return { q: `Here are some test scores.\n${all.join(',  ')}\nWhat is the frequency of the group ${gn(G[i])}?`, a: String(n), x,
          why: `The scores from ${lo} to ${hi} are ${yes.join(', ')}. That is ${n} scores.` };
      },
      'modal-class': (r) => {
        const F = freq(r); if (!F || F.m === 3) return null; const { X, G, f, m } = F;
        return { q: `${F.intro} What is the modal class?`, diagram: barChart(F.o), a: gn(G[m]) + X.unit, form: true,
          x: [['gave-the-frequency', String(f[m]), `${f[m]} is the height of the tallest bar. The modal class is the group, not how many are in it.`], ['chose-biggest-values', gn(G[3]) + X.unit, `This group has the biggest ${X === HEIGHTS ? 'heights' : 'scores'}. The modal class is the group with the tallest bar.`]],
          why: `The tallest bar is ${gn(G[m])}, with a frequency of ${f[m]}. That group is the modal class.` };
      },
      'good-groups': (r) => {
        const w = r.pick([5, 10, 20]), s = r.int(0, 4) * w, G = groupsOf(s + 1, w, 3), over = [0, 1, 2].map((i) => [s + i * w, s + (i + 1) * w]), gap = G.map(([a, b]) => [a, b - 1]), L = (l) => l.map(gn).join(',  ');
        return { q: 'Which groups are best for sorting some whole numbers?', a: L(G), form: true,
          x: [['groups-overlap', L(over), `The groups overlap. ${s + w} could go in two groups.`], ['groups-have-gaps', L(gap), `The groups have gaps. ${s + w} does not fit in any group.`]],
          why: 'Every number must fit in just one group, so there must be no overlaps and no gaps.' };
      },
      'at-least': (r) => {
        const F = freq(r); if (!F) return null; const { X, G, f } = F, c = r.int(1, 2), after = sum(f.slice(c)), word = X === HEIGHTS ? 'or taller' : 'or more', skip = r.int(0, 2);
        return { q: `${F.intro} How many pupils ${X === HEIGHTS ? 'are' : 'scored'} ${G[c][0]}${X.unit} ${word}?`, diagram: barChart(F.o), a: String(after),
          x: [['one-group-only', String(f[c]), `This is only the group ${gn(G[c])}. The ${c === 2 ? 'group' : 'groups'} after it ${c === 2 ? 'is' : 'are'} ${G[c][0]}${X.unit} ${word} too.`], ['included-group-below', String(after + f[c - 1]), `This includes the group ${gn(G[c - 1])}, but those pupils ${X === HEIGHTS ? 'are shorter than' : 'scored less than'} ${G[c][0]}${X.unit}.`],
            ['counted-groups-below', String(sum(f.slice(0, c))), `This counts the pupils in the ${c === 1 ? 'group' : 'groups'} below ${G[c][0]}${X.unit}. The question asks for ${G[c][0]}${X.unit} ${word}.`]].filter((o, k) => k !== skip),
          why: `Add the groups from ${gn(G[c])} upwards: ${f.slice(c).join(' + ')} = ${after}.` };
      },
      'correct-graph': (r) => {
        const s = r.pick([1, 11, 21]), G = groupsOf(s, 10, 3), hs = r.shuffle([1, 2, 3, 4, 5]).slice(0, 3), k = r.pick([1, 2]), lab = [0, 1, 2, 3, 4, 5].map((i) => i * k), order = hs.slice().sort((x, y) => y - x); if (order.join() === hs.join()) return null;
        return { q: `Which is the correct frequency graph for this data?\n${G.map((g, i) => `${gn(g)}: ${hs[i] * k}`).join(',   ')}`, a: `bars touch, heights ${hs.map((h) => h * k).join(', ')}`, form: true, pics: [mini(G.map(gn), hs, lab, [11, 11, 11]), mini(G.map(gn), hs, lab, [6, 6, 6]), mini(G.map(gn), order, lab, [11, 11, 11])],
          x: [['bars-have-gaps', `bars have gaps, heights ${hs.map((h) => h * k).join(', ')}`, 'The bars should touch. The groups follow on from each other, so there are no gaps.'], ['bars-in-size-order', `bars touch, heights ${order.map((h) => h * k).join(', ')}`, 'These bars go from tallest to shortest, so they do not match the groups under them.']],
          why: `The bars touch, and their heights are ${hs.map((h) => h * k).join(', ')} in order.` };
      },
    },
    spot: {
      'edge-in-wrong-group': (r) => {
        const G = groupsOf(1, 10, 4), i = r.int(0, 2), [lo, hi] = G[i], ins = r.shuffle([...Array(8).keys()].map((x) => lo + 1 + x)).slice(0, r.int(2, 4)).sort((x, y) => x - y), others = r.shuffle([...Array(40).keys()].map((x) => x + 1).filter((x) => x < lo || x > hi + 1)).slice(0, 5), all = r.shuffle([...ins, hi, ...others]);
        return { q: `Find the frequency of the group ${gn(G[i])}.\n${all.join(',  ')}`, lines: [maybe(r, `The groups are ${G.map(gn).join(', ')}`), [`${hi} goes in the group ${gn(G[i + 1])}`], `So ${gn(G[i])} has ${ins.join(', ')}`, `Frequency: ${ins.length}`], got: String(ins.length), a: String(ins.length + 1),
          why: `${gn(G[i])} goes up to ${hi}, so ${hi} is in this group.`, fix: [`${gn(G[i])} has ${[...ins, hi].join(', ')}`, `Frequency: ${ins.length + 1}`] };
      },
      'gave-the-frequency': (r) => {
        const F = freq(r); if (!F) return null; const { X, G, f, m } = F;
        return { q: `${F.intro} Find the modal class.`, diagram: barChart(F.o), lines: [maybe(r, 'Look for the tallest bar'), `The tallest bar is ${gn(G[m])}`, `Its frequency is ${f[m]}`, [`The modal class is ${f[m]}`]], got: String(f[m]), a: gn(G[m]) + X.unit, form: true,
          why: `${f[m]} is how many pupils are in the group. The modal class is the group itself.`, fix: [`The modal class is ${gn(G[m])}${X.unit}`] };
      },
      'biggest-values': (r) => {
        const F = freq(r); if (!F || F.m === 3) return null; const { X, G, m } = F;
        return { q: `${F.intro} Find the modal class.`, diagram: barChart(F.o), lines: [['The modal class is the group with the biggest numbers'], maybe(r, `The groups go up to ${G[3][1]}`), `Modal class: ${gn(G[3])}${X.unit}`], got: gn(G[3]) + X.unit, a: gn(G[m]) + X.unit, form: true,
          why: 'The modal class is the group with the highest frequency. That is the tallest bar.', fix: [`The tallest bar is ${gn(G[m])}`, `Modal class: ${gn(G[m])}${X.unit}`] };
      },
      'one-group-only': (r) => {
        const F = freq(r); if (!F) return null; const { X, G, f } = F, c = r.int(1, 2), T = sum(f.slice(c)), w = X === HEIGHTS ? `${G[c][0]} cm or taller` : `${G[c][0]} or more`;
        return { q: `${F.intro} How many pupils ${X === HEIGHTS ? 'are' : 'scored'} ${w}?`, diagram: barChart(F.o), lines: [[`Only the group ${gn(G[c])} is ${w}`], maybe(r, `Read the height of that bar`), `Answer: ${f[c]} pupils`], got: `${f[c]} pupils`, a: `${T} pupils`,
          why: `The bars to the right of ${gn(G[c])} are ${w} too.`, fix: [`Add the bars from ${gn(G[c])} upwards`, `${f.slice(c).join(' + ')} = ${T} pupils`] };
      },
      'misread-a-bar': (r) => {
        const F = freq(r); if (!F) return null; const { G, f } = F, i = r.int(0, 3), bad = f.map((v, k) => (k === i ? v + 1 : v)); if (f[i] % 2 === 0) return null;
        return { q: `${F.intro} How many pupils are there altogether?`, diagram: barChart(F.o), lines: [...[0, 1, 2, 3].map((k) => (k === i ? [`${gn(G[k])}: ${bad[k]}`] : `${gn(G[k])}: ${f[k]}`)), `Total: ${bad.join(' + ')} = ${sum(bad)}`], got: String(sum(bad)), a: String(sum(f)),
          why: `The ${gn(G[i])} bar stops halfway between the labels ${f[i] - 1} and ${f[i] + 1}, so it is ${f[i]}.`, fix: [`${gn(G[i])}: ${f[i]}`, `Total: ${f.join(' + ')} = ${sum(f)}`] };
      },
    },
  });
})();
