/* Quick test and Spot the mistake · Year 5 · Unit 5.12 Line Graphs */
(function () {
  const { play, maybe, fmt: F } = RS;
  const n = F.n, FAINT = [205, 210, 218];

  /* ---------- graph helpers (as in content/y5-12.js, with bigger text for the screen) ---------- */
  function axes(d, o) {
    const X = (v) => o.x + ((v - o.x0) / (o.x1 - o.x0)) * o.w, Y = (v) => o.y + o.h - ((v - o.y0) / (o.y1 - o.y0)) * o.h;
    const e = 1e-6, fs = o.fs || 8, xf = o.xf || n;
    for (let i = 0; o.x0 + i * o.gx <= o.x1 + e; i++) { const v = o.x0 + i * o.gx; d.line(X(v), o.y, X(v), o.y + o.h, { color: FAINT, w: 0.2 }); }
    for (let i = 0; o.y0 + i * o.gy <= o.y1 + e; i++) { const v = o.y0 + i * o.gy; d.line(o.x, Y(v), o.x + o.w, Y(v), { color: FAINT, w: 0.2 }); }
    const ax = Y(o.y0), ay = X(o.x0);
    d.line(o.x, ax, o.x + o.w, ax, { w: 0.4 }); d.line(ay, o.y, ay, o.y + o.h, { w: 0.4 });
    for (let i = 0; o.x0 + i * o.lx <= o.x1 + e; i++) { const v = F.round(o.x0 + i * o.lx, 6); d.line(X(v), ax, X(v), ax + 0.9, { w: 0.3 }); d.text(xf(v), X(v), ax + 3, { size: fs }); }
    for (let i = 0; o.y0 + i * o.ly <= o.y1 + e; i++) { const v = F.round(o.y0 + i * o.ly, 6); d.line(ay - 0.9, Y(v), ay, Y(v), { w: 0.3 }); d.text(n(v), ay - 1.6, Y(v), { size: fs, align: 'right' }); }
    if (o.xl) d.text(o.xl, o.x + o.w / 2, ax + 7.2, { size: fs });
    if (o.yl) d.text(o.yl, 0.5, o.y - 3.4, { size: fs, align: 'left' });
    return { X, Y };
  }
  function path(d, g, pts, dots) {
    for (let i = 1; i < pts.length; i++) d.line(g.X(pts[i - 1][0]), g.Y(pts[i - 1][1]), g.X(pts[i][0]), g.Y(pts[i][1]), { w: 0.6, color: d.col });
    if (dots) for (const p of pts) d.circle(g.X(p[0]), g.Y(p[1]), 0.8, { fill: d.col, color: d.col });
  }
  const graph = (o, pts, dots, alt) => ({ w: 88, h: 57, alt, draw: (d) => { const g = axes(d, Object.assign({ x: 11, y: 6, w: 72, h: 42 }, o)); path(d, g, pts, dots); } });

  /* temperature through a day: readings every 2 hours from 8 am to 4 pm (even °C) */
  const hr = (h) => (h === 12 ? 'noon' : (h > 12 ? h - 12 : h) + (h < 12 ? ' am' : ' pm'));
  const HOURS = [8, 10, 12, 14, 16];
  function temps(r, ok = () => true) {
    for (;;) {
      const peak = r.int(2, 3), v = [r.int(2, 5) * 2];
      for (let i = 1; i < 5; i++) v.push(i <= peak ? v[i - 1] + r.int(1, 4) * 2 : v[i - 1] - r.int(1, 5) * 2);
      const ch = v.slice(1).map((x, i) => x - v[i]);
      if (Math.max(...v) <= 30 && Math.min(...v) >= 2 && new Set(ch.slice(0, peak)).size === peak && ok(v, ch, peak)) return { v, ch, peak };
    }
  }
  const TG = { x0: 8, x1: 16, y0: 0, y1: 30, gx: 1, gy: 2, lx: 2, ly: 10, xf: hr, xl: 'Time', yl: 'Temperature (°C)' };
  const tempGraph = (T) => graph(TG, HOURS.map((h, i) => [h, T.v[i]]), true, 'Line graph of the temperature in a garden from 8 am to 4 pm, with a reading every 2 hours. The temperature axis is labelled 0, 10, 20 and 30, with 5 squares between one label and the next.');
  const between = (i) => `${hr(HOURS[i])} to ${hr(HOURS[i + 1])}`;
  /** what a pupil reads if every square is counted as 1 */
  const ones = (v) => Math.floor(v / 10) * 10 + (v % 10) / 2;

  /* ---------- 5.12.01 Reading line graphs ---------- */
  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  const tooFast = (T, i) => T.v[i] % 10 === 0;
  play('5.12.01', {
    quick: {
      'read-a-value': (r) => {
        const T = temps(r), i = r.int(0, 4), v = T.v[i], j = i === 4 ? 3 : i === 0 ? 1 : r.pick([i - 1, i + 1]); if (tooFast(T, i) || T.v[j] === v) return null;
        return { q: `The graph shows the temperature in a garden.\nWhat was the temperature at ${hr(HOURS[i])}?`, a: `${v} °C`, diagram: tempGraph(T),
          x: [['one-square-is-one', `${ones(v)} °C`, 'This counts each square as 1 °C. There are 5 squares for 10 °C, so one square is 2 °C.'], ['read-wrong-time', `${T.v[j]} °C`, `This is the temperature at ${hr(HOURS[j])}. Go up from ${hr(HOURS[i])}.`]],
          why: `One square is 10 ÷ 5 = 2 °C. Go up from ${hr(HOURS[i])} to the line, then across: ${v} °C.` };
      },
      'one-square': (r) => {
        const [gap, k] = r.pick([[10, 5], [20, 5], [50, 5], [20, 4], [10, 2], [40, 4], [100, 5], [100, 4]]), s = gap / k, top = 3 * k, v = DAYS.map(() => r.int(2, top - 1) * s);
        return { q: 'The graph shows the number of visitors to a museum.\nWhat is one small square worth on the visitors axis?', a: `${s} visitors`,
          diagram: graph({ x0: 0, x1: 4, y0: 0, y1: 3 * gap, gx: 1, gy: s, lx: 1, ly: gap, xf: (x) => DAYS[x], xl: 'Day', yl: 'Visitors' }, v.map((y, x) => [x, y]), true, `Line graph of visitors from Monday to Friday. The visitors axis is labelled 0, ${gap}, ${2 * gap} and ${3 * gap}, with ${k} squares between one label and the next.`),
          x: [['counted-the-squares', `${k} visitors`, `There are ${k} squares between two labels. Divide ${gap} by ${k} to find what one square is worth.`], ['used-the-label-gap', `${gap} visitors`, `The labels go up by ${gap}, but there are ${k} squares between them.`]],
          why: `The labels go up by ${gap} and there are ${k} squares between them. ${gap} ÷ ${k} = ${s}.` };
      },
      'change': (r) => {
        const T = temps(r), i = r.int(0, 2), j = r.int(i + 1, 4), c = T.v[j] - T.v[i], up = c > 0, m = Math.abs(c); if (m < 4) return null;
        return { q: `The graph shows the temperature in a garden.\nBy how much did the temperature ${up ? 'rise' : 'fall'} from ${hr(HOURS[i])} to ${hr(HOURS[j])}?`, a: `${m} °C`, diagram: tempGraph(T),
          x: [['gave-the-later-value', `${T.v[j]} °C`, `This is the temperature at ${hr(HOURS[j])}. To find the change, take the two values away.`], r.chance(0.45) ? ['gave-the-earlier-value', `${T.v[i]} °C`, `This is the temperature at ${hr(HOURS[i])}. To find the change, take the two values away.`] : ['counted-squares', `${m / 2} °C`, 'This counts the squares. Each square is worth 2 °C.']],
          why: `It was ${T.v[i]} °C at ${hr(HOURS[i])} and ${T.v[j]} °C at ${hr(HOURS[j])}. ${Math.max(T.v[i], T.v[j])} − ${Math.min(T.v[i], T.v[j])} = ${m}.` };
      },
      'estimate-between': (r) => {
        const T = temps(r), k = r.int(0, 3), a = T.v[k], b = T.v[k + 1], mid = (a + b) / 2, d = Math.abs(a - b); if (d < 4) return null;
        return { q: `The graph shows the temperature in a garden.\nEstimate the temperature at ${hr(HOURS[k] + 1)}.`, a: `${mid} °C`, diagram: tempGraph(T),
          x: [['used-the-reading-before', `${a} °C`, `This is the temperature at ${hr(HOURS[k])}. By ${hr(HOURS[k] + 1)} the line has moved.`], ['half-the-change', `${d / 2} °C`, `This is half of the change from ${a} to ${b}. You need the temperature halfway between them.`]],
          why: `${hr(HOURS[k] + 1)} is halfway between ${hr(HOURS[k])} and ${hr(HOURS[k + 1])}. Halfway between ${a} and ${b} is ${mid}.` };
      },
      'biggest-rise': (r) => {
        const T = temps(r, (v, ch, p) => { const up = Math.max(...ch.slice(0, p)), f = ch.slice(p); return ch[p - 1] < up && -Math.min(...f) > up && new Set(f).size === f.length; });
        const b = T.ch.indexOf(Math.max(...T.ch)), f = T.ch.indexOf(Math.min(...T.ch));
        return { q: 'The graph shows the temperature in a garden.\nWhen was the biggest **rise** in temperature?', a: between(b), diagram: tempGraph(T),
          x: [['chose-the-highest-point', between(T.peak - 1), `This ends at the highest point, but the rise is only ${T.ch[T.peak - 1]} °C. Look for the steepest line going up.`], ['chose-a-fall', between(f), 'The line is steep here, but it goes down. That is a fall, not a rise.']],
          why: `The steepest line going up is from ${between(b)}. It rose by ${T.ch[b]} °C.` };
      },
    },
    spot: {
      'one-square-is-one': (r) => {
        const T = temps(r), i = r.int(0, 4), v = T.v[i], b = Math.floor(v / 10) * 10, k = (v - b) / 2; if (k < 2) return null;
        return { q: `The graph shows the temperature in a garden. What was the temperature at ${hr(HOURS[i])}?`, diagram: tempGraph(T), lines: [maybe(r, `Go up from ${hr(HOURS[i])} to the line, then across`), ['One square on the temperature axis is 1 °C'], `The point is ${k} squares above ${b}`, `${b} + ${k} = ${b + k}, so it was ${b + k} °C`], got: `${b + k} °C`, a: `${v} °C`,
          why: 'There are 5 squares between 0 and 10, so one square is 2 °C.', fix: ['One square is 10 ÷ 5 = 2 °C', `${k} squares are ${2 * k} °C`, `${b} + ${2 * k} = ${v}, so it was ${v} °C`] };
      },
      'gave-the-later-value': (r) => {
        const T = temps(r), i = r.int(0, 2), j = r.int(i + 1, 4), c = T.v[j] - T.v[i], w = c > 0 ? 'rose' : 'fell', m = Math.abs(c); if (!c) return null;
        return { q: `The graph shows the temperature in a garden. By how much did the temperature ${c > 0 ? 'rise' : 'fall'} from ${hr(HOURS[i])} to ${hr(HOURS[j])}?`, diagram: tempGraph(T), lines: [`At ${hr(HOURS[i])} it was ${T.v[i]} °C`, `At ${hr(HOURS[j])} it was ${T.v[j]} °C`, [`So the temperature ${w} by ${T.v[j]} °C`]], got: `${T.v[j]} °C`, a: `${m} °C`,
          why: `${T.v[j]} °C is the temperature at ${hr(HOURS[j])}, not the change. Take the two values away.`, fix: [`${Math.max(T.v[i], T.v[j])} − ${Math.min(T.v[i], T.v[j])} = ${m}`, `The temperature ${w} by ${m} °C`] };
      },
      'highest-point-is-biggest-rise': (r) => {
        const T = temps(r, (v, ch, p) => ch[p - 1] < Math.max(...ch.slice(0, p))), b = T.ch.indexOf(Math.max(...T.ch)), p = T.peak;
        return { q: 'The graph shows the temperature in a garden. When was the biggest rise in temperature?', diagram: tempGraph(T), lines: [maybe(r, 'Look at the parts where the line goes up'), `The highest point is at ${hr(HOURS[p])}`, ['The biggest rise always ends at the highest point'], `Answer: ${between(p - 1)}`], got: between(p - 1), a: between(b),
          why: 'The highest point shows when it was hottest. The biggest rise is where the line going up is steepest.', fix: [`Rises: ${T.ch.slice(0, p).map((x, i) => `${between(i)} is ${x} °C`).join(', ')}`, `Answer: ${between(b)}`] };
      },
      'half-the-change': (r) => {
        const T = temps(r), k = r.int(0, 3), a = T.v[k], b = T.v[k + 1], hi = Math.max(a, b), lo = Math.min(a, b), d = hi - lo; if (d < 4 || d / 2 === a || d / 2 === (a + b) / 2) return null;
        const t = hr(HOURS[k] + 1);
        return { q: `The graph shows the temperature in a garden. Estimate the temperature at ${t}.`, diagram: tempGraph(T), lines: [`${t} is halfway between ${hr(HOURS[k])} and ${hr(HOURS[k + 1])}`, maybe(r, `The temperatures are ${a} °C and ${b} °C`), `${hi} − ${lo} = ${d}, and half of ${d} is ${d / 2}`, [`So at ${t} it was about ${d / 2} °C`]], got: `${d / 2} °C`, a: `${(a + b) / 2} °C`,
          why: `${d / 2} °C is half of the change. Add it to the lower temperature to find the halfway value.`, fix: [`${lo} + ${d / 2} = ${(a + b) / 2}`, `At ${t} it was about ${(a + b) / 2} °C`] };
      },
      'went-past-the-end': (r) => {
        const T = temps(r, (v, ch) => v[4] + ch[3] >= 0 && v[4] + ch[3] !== v[4]), e = T.v[4], m = -T.ch[3], z = e - m; if (z < 1) return null;
        return { q: 'The graph shows the temperature in a garden. Does it show the temperature at 6 pm? If it does, what is it?', diagram: tempGraph(T), lines: [`From 2 pm to 4 pm the temperature fell by ${m} °C`, ['The graph shows that it fell by the same amount from 4 pm to 6 pm'], `${e} − ${m} = ${z}`, `Answer: Yes, ${z} °C`], got: `Yes, ${z} °C`, a: 'No',
          why: 'The graph stops at 4 pm. It does not show what happened after that.', fix: ['The last reading is at 4 pm', 'Answer: No, the graph stops at 4 pm'] };
      },
    },
  });

  /* ---------- 5.12.02 Real-life graphs ---------- */
  function journey(r) {
    for (;;) {
      const d = r.int(3, 9), t1 = r.pick([10, 15, 20, 25]), s = r.pick([5, 10, 15]), t3 = r.pick([10, 15, 20, 25]);
      if (t1 !== t3 && t1 + s + t3 <= 60) return { d, t1, s, t3, e: t1 + s, T: t1 + s + t3, pts: [[0, 0], [t1, d], [t1 + s, d], [t1 + s + t3, 0]] };
    }
  }
  const JG = { x0: 0, x1: 60, y0: 0, y1: 10, gx: 5, gy: 1, lx: 10, ly: 2, xl: 'Time (minutes)', yl: 'Distance from home (km)' };
  const ride = (J) => graph(JG, J.pts, false, 'Graph of distance from home in km against time in minutes for a bike ride. The line goes up, then it is flat, then it goes down to zero. The time axis is labelled every 10 minutes, with 2 squares between labels.');
  /** small sketch graph of the depth of a bath: steep or gentle filling and emptying */
  const sketch = (pts, alt) => ({ w: 40, h: 28, alt, draw: (d) => {
    d.line(5, 2, 5, 23, { w: 0.4 }); d.line(5, 23, 39, 23, { w: 0.4 }); d.text('Time', 22, 26, { size: 8 }); d.text('Depth', 0.5, 0, { size: 8, align: 'left' });
    for (let i = 1; i < pts.length; i++) d.line(5 + pts[i - 1][0], 23 - pts[i - 1][1], 5 + pts[i][0], 23 - pts[i][1], { w: 0.6, color: d.col });
  } });
  play('5.12.02', {
    quick: {
      'how-long-stopped': (r) => {
        const J = journey(r), nm = r.name(); if (J.s === J.t1) return null;
        return { q: `The graph shows ${nm}’s bike ride. For how long did ${nm} stop?`, a: `${J.s} minutes`, diagram: ride(J),
          x: [r.chance(0.5) ? ['read-the-end-time', `${J.e} minutes`, `The stop ends at ${J.e} minutes, but it starts at ${J.t1} minutes. Take the two times away.`] : ['read-the-start-time', `${J.t1} minutes`, `The stop starts at ${J.t1} minutes. That is not how long it lasts.`],
            J.s > 5 ? ['counted-squares', `${J.s / 5} minutes`, 'This counts the squares. One square is worth 5 minutes.'] : ['one-square-is-ten', '10 minutes', 'There are 2 squares for 10 minutes, so one square is 5 minutes.']],
          why: `The line is flat from ${J.t1} to ${J.e} minutes. ${J.e} − ${J.t1} = ${J.s}.` };
      },
      'time-for-ride-home': (r) => {
        const J = journey(r), nm = r.name();
        return { q: `The graph shows ${nm}’s bike ride. How long did the ride **home** take?`, a: `${J.t3} minutes`, diagram: ride(J),
          x: [r.chance(0.4) ? ['counted-squares', `${J.t3 / 5} minutes`, 'This counts the squares. One square is worth 5 minutes.'] : ['read-the-end-time', `${J.T} minutes`, `${nm} got home after ${J.T} minutes, but the ride home did not start at 0.`], ['used-the-ride-out', `${J.t1} minutes`, `This is the time for the ride out. The ride home is where the line goes down.`]],
          why: `The line goes down from ${J.e} to ${J.T} minutes. ${J.T} − ${J.e} = ${J.t3}.` };
      },
      'what-flat-means': (r) => {
        const J = journey(r), nm = r.name();
        return { q: `The graph shows ${nm}’s bike ride.\nWhat was ${nm} doing between ${J.t1} and ${J.e} minutes?`, a: 'Staying in one place', diagram: ride(J),
          x: [['flat-means-slow', 'Riding slowly', 'Riding slowly would still change the distance, so the line would slope.'], ['graph-is-a-picture', 'Riding on flat ground', 'The graph is not a picture of the road. It shows the distance from home.']],
          why: `The distance from home stays at ${J.d} km. A flat line means no change, so ${nm} had stopped.` };
      },
      'total-distance': (r) => {
        const J = journey(r), nm = r.name();
        return { q: `The graph shows ${nm}’s bike ride. How far did ${nm} ride **altogether**?`, a: `${2 * J.d} km`, diagram: ride(J),
          x: [['one-way-only', `${J.d} km`, `This is only the ride out. ${nm} also rode ${J.d} km back home.`], r.chance(0.5) ? ['distance-from-home-at-the-end', '0 km', `At the end ${nm} is 0 km from home. But ${nm} still rode ${J.d} km out and ${J.d} km back.`] : ['counted-the-stop', `${3 * J.d} km`, `This counts the flat part as well. ${nm} was not moving then.`]],
          why: `${J.d} km out and ${J.d} km back: ${J.d} + ${J.d} = ${2 * J.d}.` };
      },
      'which-was-faster': (r) => {
        const J = journey(r), nm = r.name(), out = J.t1 < J.t3, [a, w] = out ? ['The ride out', 'The ride home'] : ['The ride home', 'The ride out'], hi = Math.max(J.t1, J.t3), lo = Math.min(J.t1, J.t3);
        return { q: `The graph shows ${nm}’s bike ride. Which part was faster?`, a, diagram: ride(J),
          x: [['more-time-is-faster', w, `This part took ${hi} minutes. The other part took ${lo} minutes for the same distance, so it was faster.`], ['same-distance-same-speed', 'They were the same speed', `The distances are the same, but the times are ${J.t1} and ${J.t3} minutes.`]],
          why: `Both are ${J.d} km, but ${a.toLowerCase()} took only ${lo} minutes. The steeper line is the faster one.` };
      },
      'choose-the-graph': (r) => {
        const fast = r.chance(0.5), h = r.int(12, 18), q1 = r.int(4, 6), s1 = r.int(12, 15), f = r.int(5, 8), end = r.int(0, 2);
        const mk = (a, flat, b) => [[0, 0], [a, h], [a + flat, h], [a + flat + b, 0]], word = fast ? ['quickly', 'slowly'] : ['slowly', 'quickly'];
        const R = fast ? mk(q1, f, s1) : mk(s1, f, q1), W = fast ? mk(s1, f, q1) : mk(q1, f, s1), N = fast ? mk(q1, 0, s1 + end) : mk(s1, 0, q1 + end);
        return { q: `A bath fills **${word[0]}**. The tap is turned off and the water stays in for a while. Then the bath empties **${word[1]}**.\nWhich graph shows this?`, a: `${fast ? 'steep' : 'gentle'} up, flat, ${fast ? 'gentle' : 'steep'} down`, form: true,
          x: [['steep-means-slow', `${fast ? 'gentle' : 'steep'} up, flat, ${fast ? 'steep' : 'gentle'} down`, 'This is the other way round. A steep line means a quick change.'], ['no-flat-part', `${fast ? 'steep' : 'gentle'} up, then straight down`, 'The water stays in for a while, so the graph needs a flat part.']],
          pics: [sketch(R, 'Depth goes up, stays level, then goes down'), sketch(W, 'Depth goes up, stays level, then goes down'), sketch(N, 'Depth goes up, then goes down')],
          why: `${fast ? 'Fills quickly: steep line up' : 'Fills slowly: gentle line up'}. Tap off: flat line. ${fast ? 'Empties slowly: gentle line down' : 'Empties quickly: steep line down'}.` };
      },
    },
    spot: {
      'flat-means-slow': (r) => {
        const J = journey(r), nm = r.name();
        return { q: `The graph shows ${nm}’s bike ride. For how long did ${nm} stop?`, diagram: ride(J), lines: [maybe(r, 'Stopped means the distance does not change'), `The line is flat from ${J.t1} to ${J.e} minutes`, [`A flat line means ${nm} was riding slowly`], 'So the time stopped is 0 minutes'], got: '0 minutes', a: `${J.s} minutes`,
          why: `A flat line means no change in distance, so ${nm} was not moving.`, fix: [`A flat line means ${nm} stopped`, `${J.e} − ${J.t1} = ${J.s}, so the stop was ${J.s} minutes`] };
      },
      'read-the-end-time': (r) => {
        const J = journey(r), nm = r.name();
        return { q: `The graph shows ${nm}’s bike ride. For how long did ${nm} stop?`, diagram: ride(J), lines: [maybe(r, 'The flat part shows the stop'), `The flat part starts at ${J.t1} minutes`, `The flat part ends at ${J.e} minutes`, [`So ${nm} stopped for ${J.e} minutes`]], got: `${J.e} minutes`, a: `${J.s} minutes`,
          why: `${J.e} minutes is when the stop ended. Take away the start time to find how long it lasted.`, fix: [`${J.e} − ${J.t1} = ${J.s}`, `${nm} stopped for ${J.s} minutes`] };
      },
      'forgot-the-stop': (r) => {
        const J = journey(r), nm = r.name(), w = J.T - J.t1;
        return { q: `The graph shows ${nm}’s bike ride. How long did the ride home take?`, diagram: ride(J), lines: [maybe(r, `${nm} got home after ${J.T} minutes`), [`The ride home started at ${J.t1} minutes`], `${J.T} − ${J.t1} = ${w}`, `The ride home took ${w} minutes`], got: `${w} minutes`, a: `${J.t3} minutes`,
          why: `At ${J.t1} minutes ${nm} stopped. The line starts to go down at ${J.e} minutes.`, fix: [`The ride home started at ${J.e} minutes`, `${J.T} − ${J.e} = ${J.t3}, so it took ${J.t3} minutes`] };
      },
      'more-time-is-faster': (r) => {
        const J = journey(r), nm = r.name(), out = J.t1 < J.t3, [a, w] = out ? ['the ride out', 'the ride home'] : ['the ride home', 'the ride out'];
        return { q: `The graph shows ${nm}’s bike ride. Which was faster, the ride out or the ride home?`, diagram: ride(J), lines: [`Out: ${J.d} km in ${J.t1} minutes`, `Home: ${J.d} km in ${J.t3} minutes`, ['For the same distance, more minutes means faster'], `Answer: ${w}`], got: w, a,
          why: 'If you are faster, the same distance takes less time. The faster part has the steeper line.', fix: ['For the same distance, fewer minutes means faster', `Answer: ${a}`] };
      },
      'counted-the-stop': (r) => {
        const J = journey(r), nm = r.name(), d = J.d;
        return { q: `The graph shows ${nm}’s bike ride. How far did ${nm} ride altogether?`, diagram: ride(J), lines: [`Ride out: ${d} km`, [`Flat part: another ${d} km`], maybe(r, `Ride home: ${d} km`), `${d} + ${d} + ${d} = ${3 * d}, so ${3 * d} km`], got: `${3 * d} km`, a: `${2 * d} km`,
          why: `On the flat part ${nm} was not moving, so no distance was added.`, fix: [`Ride out: ${d} km, ride home: ${d} km`, `${d} + ${d} = ${2 * d}, so ${2 * d} km`] };
      },
      'one-square-is-one': (r) => {
        const J = journey(r), nm = r.name(), k = J.t1 / 5;
        return { q: `The graph shows ${nm}’s bike ride. After how many minutes did ${nm} stop?`, diagram: ride(J), lines: [['One square on the time axis is 1 minute'], maybe(r, 'The line becomes flat where the stop starts'), `The flat part starts ${k} squares along`, `So ${nm} stopped after ${k} minutes`], got: `${k} minutes`, a: `${J.t1} minutes`,
          why: 'There are 2 squares between 0 and 10, so one square is 5 minutes.', fix: ['One square is 10 ÷ 2 = 5 minutes', `${k} × 5 = ${J.t1}, so ${nm} stopped after ${J.t1} minutes`] };
      },
    },
  });

  /* ---------- conversion graphs ---------- */
  const CONV = [
    { A: (v) => `${v} miles`, B: (v) => `${v} km`, eq: '≈', xl: 'Miles', yl: 'Kilometres', pa: 5, pb: 8, lx: 10, ly: 16, a: 'miles', b: 'kilometres', more: 'longer' },
    { A: (v) => `£${v}`, B: (v) => `€${v}`, eq: '=', xl: 'Pounds (£)', yl: 'Euros (€)', pa: 5, pb: 6, lx: 10, ly: 12, a: 'pounds', b: 'euros', more: 'worth more', money: true, city: 'Paris' },
    { A: (v) => `£${v}`, B: (v) => `$${v}`, eq: '=', xl: 'Pounds (£)', yl: 'Dollars ($)', pa: 4, pb: 5, lx: 8, ly: 10, a: 'pounds', b: 'dollars', more: 'worth more', money: true, city: 'New York' },
    { A: (v) => `${v} inches`, B: (v) => `${v} cm`, eq: '≈', xl: 'Inches', yl: 'Centimetres', pa: 2, pb: 5, lx: 4, ly: 10, a: 'inches', b: 'centimetres', more: 'longer' },
  ];
  const convGraph = (c) => graph({ x0: 0, x1: 10 * c.pa, y0: 0, y1: 10 * c.pb, gx: c.pa, gy: c.pb, lx: c.lx, ly: c.ly, xl: c.xl, yl: c.yl }, [[0, 0], [10 * c.pa, 10 * c.pb]], false,
    `Conversion graph: a straight line from (0, 0) to the top right corner. The ${c.a} axis is labelled every ${c.lx} and the ${c.b} axis is labelled every ${c.ly}, with 2 squares between labels.`);
  const intro = (c) => `The graph converts between ${c.a} and ${c.b}.\n`;
  /** the two directions: from a value v on one axis to the other */
  const dirs = (c) => [{ from: c.a, to: c.b, P: c.A, Q: c.B, p: c.pa, q: c.pb, lp: c.lx, lq: c.ly, how: 'Go up', then: 'across' }, { from: c.b, to: c.a, P: c.B, Q: c.A, p: c.pb, q: c.pa, lp: c.ly, lq: c.lx, how: 'Go across', then: 'down' }];
  /** readings where starting on the wrong axis also lands on a grid crossing */
  const WRONG = []; // { c, D, k, v, right, wrong }
  for (const c of CONV) for (const D of dirs(c)) for (let k = 1; k <= 9; k++) { const v = k * D.p, w = (v / D.q) * D.p; if (v % D.q === 0 && v < 10 * D.q) WRONG.push({ c, D, v, right: k * D.q, wrong: w }); }

  /* ---------- 5.12.03 Reading conversion graphs ---------- */
  play('5.12.03', {
    quick: {
      'read-the-scale': (r) => {
        const c = r.pick(CONV), D = r.pick(dirs(c)), k = r.pick([3, 5, 7, 9]), v = k * D.p, a = k * D.q, low = (k - 1) * D.q; if (v === low + 1) return null;
        return { q: `${intro(c)}Change ${D.P(v)} into ${D.to}.`, a: D.Q(a), diagram: convGraph(c),
          x: [['one-square-is-one', D.Q(low + 1), `This counts one square as 1. On the ${D.to} axis, one square is ${D.lq} ÷ 2 = ${D.q}.`], ['kept-the-number', D.Q(v), `The number changes when you change the units. Read it from the ${D.to} axis.`]],
          why: `${D.how} from ${v} on the ${D.from} axis to the line, then ${D.then}. One square on the ${D.to} axis is ${D.q}, so the answer is ${D.Q(a)}.` };
      },
      'start-on-the-right-axis': (r) => {
        const { c, D, v, right, wrong } = r.pick(WRONG);
        return { q: `${intro(c)}Change ${D.P(v)} into ${D.to}.`, a: D.Q(right), diagram: convGraph(c),
          x: [['started-on-the-wrong-axis', D.Q(wrong), `This starts at ${v} on the ${D.to} axis. Start on the ${D.from} axis.`], ['kept-the-number', D.Q(v), `The number changes when you change the units. Read it from the ${D.to} axis.`]],
          why: `Start at ${v} on the ${D.from} axis. ${D.how} to the line, then ${D.then}: ${D.Q(right)}.` };
      },
      'first-step': (r) => {
        const c = r.pick(CONV), D = r.pick(dirs(c)), v = r.int(2, 8) * D.p;
        return { q: `${intro(c)}You want to change ${D.P(v)} into ${D.to}. What do you do **first**?`, a: `Find ${v} on the ${D.from} axis`, diagram: convGraph(c),
          x: [['started-on-the-wrong-axis', `Find ${v} on the ${D.to} axis`, `You know the number of ${D.from}, so start on the ${D.from} axis.`], ['used-the-end-of-the-line', 'Find the top end of the line', `The top end is only right for ${D.P(10 * D.p)}.`]],
          why: `Start with what you know: ${D.P(v)}. Then ${D.how.toLowerCase()} to the line, and read the ${D.to} axis.` };
      },
      'off-the-graph': (r) => {
        const c = r.pick(CONV), D = r.pick(dirs(c)), m = r.pick([2, 3, 4]), P = 10 * D.p, Q = 10 * D.q;
        return { q: `${intro(c)}Use the graph to change ${D.P(m * P)} into ${D.to}.`, a: D.Q(m * Q), diagram: convGraph(c),
          x: [['added-instead-of-multiplied', D.Q(Q + (m - 1) * P), `This adds the extra ${(m - 1) * P} to ${Q}. The extra ${D.from} must be converted too.`], ['stopped-at-the-end', D.Q(Q), `This is only ${D.P(P)}, the end of the line. You need ${m} times as much.`]],
          why: `${D.P(m * P)} is ${m} × ${D.P(P)}. ${D.P(P)} ${c.eq} ${D.Q(Q)}, so ${m} × ${Q} = ${m * Q}.` };
      },
      'compare-prices': (r) => {
        const c = r.pick(CONV.filter((x) => x.money)), i = r.int(3, 9), j = r.int(3, 9), P = i * c.pa, Q = j * c.pb, Qp = j * c.pa; if (i === j || P === Q || Math.abs(P - Q) === Math.abs(P - Qp)) return null;
        const home = P < Qp, d = Math.abs(P - Qp), [good, bad] = home ? ['London', c.city] : [c.city, 'London'], seems = P < Q ? 'London' : c.city;
        return { q: `${intro(c)}A game costs £${P} in London and ${c.B(Q)} in ${c.city}. Where is it cheaper?`, a: `${good}, by £${d}`, diagram: convGraph(c),
          x: [['did-not-convert', `${seems}, by £${Math.abs(P - Q)}`, `This compares ${P} and ${Q}, but one is pounds and the other is ${c.b}. Change ${c.B(Q)} into pounds first.`], ['chose-the-dearer-one', `${bad}, by £${d}`, `${c.B(Q)} is £${Qp}. Cheaper means it costs less.`]],
          why: `Go across from ${c.B(Q)} to the line, then down: £${Qp}. ${Math.max(P, Qp)} − ${Math.min(P, Qp)} = ${d}.` };
      },
    },
    spot: {
      'started-on-the-wrong-axis': (r) => {
        const { c, D, v, right, wrong } = r.pick(WRONG), O = dirs(c).find((x) => x.from === D.to);
        return { q: `${intro(c)}Change ${D.P(v)} into ${D.to}.`, diagram: convGraph(c), lines: [[`${D.P(v)} is at ${v} on the ${D.to} axis`], maybe(r, `${O.how} from there to the line`), `Then go ${O.then} and read the other axis: ${wrong}`, `Answer: ${D.Q(wrong)}`], got: D.Q(wrong), a: D.Q(right),
          why: `${D.P(v)} is on the ${D.from} axis, because you know the number of ${D.from}.`, fix: [`Find ${v} on the ${D.from} axis`, `${D.how} to the line, then ${D.then}`, `Answer: ${D.Q(right)}`] };
      },
      'one-square-is-one': (r) => {
        const c = r.pick(CONV), D = r.pick(dirs(c)), k = r.pick([3, 5, 7, 9]), v = k * D.p, low = (k - 1) * D.q;
        return { q: `${intro(c)}Change ${D.P(v)} into ${D.to}.`, diagram: convGraph(c), lines: [`${D.how} from ${v} on the ${D.from} axis to the line`, maybe(r, `Then go ${D.then} to the ${D.to} axis`), [`It is 1 square past ${low}, and 1 square is 1`], `Answer: ${D.Q(low + 1)}`], got: D.Q(low + 1), a: D.Q(k * D.q),
          why: `The ${D.to} labels go up by ${D.lq} and there are 2 squares between them. So 1 square is ${D.q}.`, fix: [`1 square is ${D.lq} ÷ 2 = ${D.q}`, `${low} + ${D.q} = ${low + D.q}`, `Answer: ${D.Q(k * D.q)}`] };
      },
      'added-off-the-graph': (r) => {
        const c = r.pick(CONV), D = r.pick(dirs(c)), P = 10 * D.p, Q = 10 * D.q;
        return { q: `${intro(c)}Use the graph to change ${D.P(2 * P)} into ${D.to}.`, diagram: convGraph(c), lines: [`The graph shows ${D.P(P)} ${c.eq} ${D.Q(Q)}`, maybe(r, `${2 * P} is ${P} more than ${P}`), [`${P} more ${D.from} means ${P} more ${D.to}`], `${Q} + ${P} = ${Q + P}, so ${D.Q(Q + P)}`], got: D.Q(Q + P), a: D.Q(2 * Q),
          why: `The extra ${D.P(P)} must be converted too. ${D.P(2 * P)} is 2 × ${D.P(P)}, so double the ${D.to}.`, fix: [`${D.P(2 * P)} is 2 × ${D.P(P)}`, `2 × ${Q} = ${2 * Q}, so ${D.Q(2 * Q)}`] };
      },
      'compared-without-converting': (r) => {
        const c = r.pick(CONV), i = r.int(4, 9), j = r.int(2, i - 1), P = i * c.pa, Q = j * c.pb; if (Q <= P) return null;
        return { q: `${intro(c)}Which is ${c.more}, ${c.A(P)} or ${c.B(Q)}?`, diagram: convGraph(c), lines: [maybe(r, `The two numbers are ${P} and ${Q}`), `${Q} is more than ${P}`, [`So ${c.B(Q)} is ${c.more} than ${c.A(P)}`]], got: c.B(Q), a: c.A(P),
          why: `You cannot compare ${c.a} with ${c.b}. Change one of them first.`, fix: [`${c.A(P)} ${c.eq} ${c.B(i * c.pb)}`, `${i * c.pb} is more than ${Q}, so ${c.A(P)} is ${c.more}`] };
      },
    },
  });

  /* ---------- 5.12.04 Drawing conversion graphs ---------- */
  const JOBS = [['A plumber', 'call-out charge'], ['An electrician', 'call-out charge'], ['A bike shop', 'booking fee'], ['A gardener', 'call-out charge']];
  const job = (r) => { const [who, fee] = r.pick(JOBS), f = r.pick([10, 20, 30, 40]), p = r.pick([10, 15, 20]); return { who, fee, f, p, say: `${who} charges a £${f} ${fee}, plus £${p} per hour.` }; };
  /** a small cost graph for picture answers */
  const cost = (f, p, alt) => ({ w: 44, h: 42, alt, draw: (d) => { const g = axes(d, { x: 7, y: 6, w: 35, h: 27, x0: 0, x1: 3, y0: 0, y1: 120, gx: 1, gy: 20, lx: 1, ly: 40, xl: 'Hours', yl: 'Cost (£)' }); path(d, g, [[0, f], [3, f + 3 * p]]); } });
  play('5.12.04', {
    quick: {
      'fill-in-the-table': (r) => {
        const c = r.pick(CONV), k = r.int(3, 8), P = k * c.pa, Q = k * c.pb;
        return { q: `You are making a table for a conversion graph.\n${c.A(c.pa)} ${c.eq} ${c.B(c.pb)}, so ${c.A(P)} ${c.eq} ☐`, a: c.B(Q),
          x: [['added-same-amount', c.B(c.pb + P - c.pa), `This adds ${P - c.pa} to both numbers. ${c.pa} was multiplied by ${k}, so multiply ${c.pb} by ${k} too.`], ['one-step-too-few', c.B(Q - c.pb), `This is ${k - 1} × ${c.pb}. ${P} is ${k} × ${c.pa}.`]],
          why: `${c.pa} × ${k} = ${P}, so ${c.pb} × ${k} = ${Q}.` };
      },
      'one-square': (r) => {
        const [gap, k] = r.pick([[16, 2], [12, 2], [24, 4], [30, 5], [40, 5], [60, 4], [80, 4], [15, 5], [24, 3], [100, 4]]), s = gap / k, y1 = r.pick([2, 3]) * gap, [yl, u] = r.pick([['Kilometres', 'km'], ['Centimetres', 'cm'], ['Litres', 'litres']]);
        return { q: `You are plotting points on this grid.\nWhat is one small square worth on the ${yl.toLowerCase()} axis?`, a: `${s} ${u}`,
          diagram: graph({ x0: 0, x1: 6, y0: 0, y1, gx: 1, gy: s, lx: 1, ly: gap, xl: { km: 'Miles', cm: 'Inches', litres: 'Gallons' }[u], yl }, [], false, `Empty grid. The ${yl.toLowerCase()} axis is labelled ${y1 / gap === 2 ? `0, ${gap} and ${y1}` : `0, ${gap}, ${2 * gap} and ${y1}`}, with ${k} squares between one label and the next.`),
          x: [['counted-the-squares', `${k} ${u}`, `There are ${k} squares between two labels. Divide ${gap} by ${k} to find what one square is worth.`], ['used-the-label-gap', `${gap} ${u}`, `The labels go up by ${gap}, but there are ${k} squares between them.`]],
          why: `The labels go up by ${gap} and there are ${k} squares between them. ${gap} ÷ ${k} = ${s}.` };
      },
      'choose-a-scale': (r) => {
        const st = [2, 5, 10, 20, 50], i = r.int(1, 3), s = st[i], k = r.pick([8, 10]), lo = st[i - 1] * k, big = r.int(Math.floor(lo / s) + 2, k - 1) * s; if (big <= lo || big % k === 0) return null;
        const ex = Math.ceil(big / k); if (ex >= s) return null;
        return { q: `Your biggest value is £${big}. The cost axis is ${k} squares tall.\nWhich scale is best?`, a: `£${s} a square`,
          x: [['does-not-fit', `£${st[i - 1]} a square`, `${k} × ${st[i - 1]} = ${lo}, so the axis stops at £${lo}. £${big} does not fit.`], r.chance(0.5) && ex !== st[i - 1] ? ['hard-to-read', `£${ex} a square`, `This just fits, but counting in ${ex}s is hard to read. Round up to a friendly number.`] : ['too-squashed', `£${st[i + 1]} a square`, `This goes up to £${k * st[i + 1]}, so the graph is very small. A smaller scale fits.`]],
          why: `${k} × ${s} = ${k * s}, so £${big} fits, and counting in ${s}s is easy to read.` };
      },
      'fixed-charge': (r) => {
        const J = job(r), h = r.int(2, 6), a = J.f + J.p * h;
        return { q: `${J.say}\nWhat is the cost of ${h} hours?`, a: `£${a}`,
          x: [['forgot-fixed-charge', `£${J.p * h}`, `This is only the ${h} hours. Add the £${J.f} ${J.fee}.`], r.chance(0.5) ? ['paid-for-one-hour', `£${J.f + J.p}`, `This is the cost of 1 hour. For ${h} hours, work out ${h} × ${J.p} first.`] : ['fixed-charge-every-hour', `£${(J.f + J.p) * h}`, `This pays the ${J.fee} ${h} times. It is paid only once.`]],
          why: `${h} × ${J.p} = ${h * J.p}, then add the ${J.fee}: ${h * J.p} + ${J.f} = ${a}.` };
      },
      'where-the-line-starts': (r) => {
        const J = job(r);
        return { q: `${J.say}\nYou draw a graph with hours along the bottom and cost up the side. Where does the line start?`, a: `(0, ${J.f})`,
          x: [['always-starts-at-zero', '(0, 0)', `Even for 0 hours, you pay the £${J.f} ${J.fee}.`], ['swapped-coordinates', `(${J.f}, 0)`, `This is ${J.f} hours and £0. Hours come first: go along, then up.`]],
          why: `0 hours cost £${J.f}, so the line starts at (0, ${J.f}).` };
      },
      'point-to-plot': (r) => {
        const c = r.pick(CONV), k = r.int(2, 9), P = k * c.pa, Q = k * c.pb;
        return { q: `${c.A(c.pa)} ${c.eq} ${c.B(c.pb)}.\nYou draw a graph with ${c.a} along the bottom and ${c.b} up the side. Which point is on the line?`, a: `(${P}, ${Q})`,
          x: [['swapped-coordinates', `(${Q}, ${P})`, `This is ${c.A(Q)} and ${c.B(P)}. The number of ${c.a} comes first.`], ['added-same-amount', `(${P}, ${c.pb + P - c.pa})`, `This adds ${P - c.pa} to both numbers. Multiply both by ${k} instead.`]],
          why: `${k} × ${c.pa} = ${P} and ${k} × ${c.pb} = ${Q}, so ${c.A(P)} ${c.eq} ${c.B(Q)}.` };
      },
      'choose-the-graph': (r) => {
        const f = r.pick([20, 40, 60]), p = r.pick([10, 20]), J = job(r); if (f === p) return null;
        return { q: `${J.who} charges a £${f} ${J.fee}, plus £${p} per hour.\nWhich graph shows the cost?`, a: `line from (0, ${f}) to (3, ${f + 3 * p})`, form: true,
          x: [['always-starts-at-zero', `line from (0, 0) to (3, ${3 * p})`, `This starts at £0, so it leaves out the £${f} ${J.fee}.`], f > 20 ? ['started-at-the-hourly-price', `line from (0, ${p}) to (3, ${4 * p})`, `This starts at £${p}, the price for one hour. Start at the £${f} ${J.fee}.`] : ['wrong-price-per-hour', `line from (0, ${f}) to (3, ${f + 90})`, `This starts at £${f}, but it goes up by £30 each hour, not £${p}.`]],
          pics: [cost(f, p, 'A straight line graph of cost against hours'), cost(0, p, 'A straight line graph of cost against hours'), f > 20 ? cost(p, p, 'A straight line graph of cost against hours') : cost(f, 30, 'A straight line graph of cost against hours')],
          why: `0 hours cost £${f}, so the line starts at £${f}. Then it goes up by £${p} for every hour.` };
      },
    },
    spot: {
      'added-same-amount': (r) => {
        const c = r.pick(CONV), k = r.int(2, 6), P = k * c.pa, e = P - c.pa;
        return { q: `${c.A(c.pa)} ${c.eq} ${c.B(c.pb)}. Complete the table:   ${c.A(P)} ${c.eq} ☐`, lines: [`${c.pa} + ${e} = ${P}`, [`So add ${e} to the ${c.b} as well`], maybe(r, `${c.pb} + ${e} = ${c.pb + e}`), `Answer: ${c.B(c.pb + e)}`], got: c.B(c.pb + e), a: c.B(k * c.pb),
          why: 'Adding the same amount does not work. Multiply both numbers by the same amount.', fix: [`${c.pa} × ${k} = ${P}`, `${c.pb} × ${k} = ${k * c.pb}`, `Answer: ${c.B(k * c.pb)}`] };
      },
      'scale-too-small': (r) => {
        const k = r.pick([8, 10]), [s, t] = r.pick([[5, 10], [10, 20], [20, 50]]), big = k * s + r.int(1, Math.floor((k * (t - s)) / 10) - 1) * 10;
        return { q: `The biggest cost is £${big}. The cost axis is ${k} squares tall. Choose a friendly scale for the axis.`, lines: [maybe(r, `The axis must go up to at least £${big}`), `Try £${s} a square: ${k} × ${s} = ${k * s}`, [`${k * s} is big enough for £${big}`], `Answer: £${s} a square`], got: `£${s} a square`, a: `£${t} a square`,
          why: `${k * s} is less than ${big}, so the biggest cost does not fit on the axis.`, fix: [`Try £${t} a square: ${k} × ${t} = ${k * t}, which is big enough`, `Answer: £${t} a square`] };
      },
      'fixed-charge-every-hour': (r) => {
        const J = job(r), h = r.int(2, 6), e = J.f + J.p;
        return { q: `${J.say} Find the cost of ${h} hours.`, lines: [maybe(r, `${J.f} + ${J.p} = ${e}`), [`Every hour costs £${e}`], `${h} × ${e} = ${h * e}`, `Answer: £${h * e}`], got: `£${h * e}`, a: `£${J.f + J.p * h}`,
          why: `The £${J.f} ${J.fee} is paid only once, not every hour.`, fix: [`${h} × ${J.p} = ${h * J.p}`, `${h * J.p} + ${J.f} = ${h * J.p + J.f}`, `Answer: £${J.f + J.p * h}`] };
      },
      'line-starts-at-zero': (r) => {
        const J = job(r);
        return { q: `${J.say} The graph has hours along the bottom and cost up the side. Where does the line start?`, lines: [maybe(r, 'The line starts at 0 hours'), ['0 hours cost £0'], 'The line starts at (0, 0)'], got: '(0, 0)', a: `(0, ${J.f})`,
          why: `You pay the £${J.f} ${J.fee} even for 0 hours.`, fix: [`0 hours cost £${J.f}`, `The line starts at (0, ${J.f})`] };
      },
      'swapped-coordinates': (r) => {
        const J = job(r), h = r.int(1, 6), a = J.f + J.p * h, H = `${h} hour${h === 1 ? '' : 's'}`;
        return { q: `${J.say} The graph has hours along the bottom and cost up the side. Which point shows ${H}?`, lines: [`${h} × ${J.p} = ${h * J.p}`, `${h * J.p} + ${J.f} = ${a}, so the cost is £${a}`, [`The point for ${H} is (${a}, ${h})`]], got: `(${a}, ${h})`, a: `(${h}, ${a})`,
          why: 'The numbers are the wrong way round. Hours are along the bottom, so they come first.', fix: [`The point for ${H} is (${h}, ${a})`] };
      },
    },
  });
})();
