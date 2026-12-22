/* Year 7 · Unit 7.15 Time, Distance and Speed */
(function () {
  const { topic, fmt: F } = RS;
  const n = F.n;
  const big = (v) => (v >= 10000 ? n(v, { sep: true }) : n(v));

  /** minutes → "2 h 30 min" */
  const hm = (min) => { const h = Math.floor(min / 60), m = min % 60; return (h ? h + ' h' : '') + (h && m ? ' ' : '') + (m || !h ? m + ' min' : ''); };
  /** minutes → hours as a decimal string (exact when min is a multiple of 3) */
  const hrs = (min) => n(F.round(min / 60, 4));
  /** minutes → hours as a fraction / mixed number */
  const hfrac = (min) => F.mixed(min, 60);
  /** minutes after midnight → 24-hour clock time, e.g. 13:05 */
  const clock = (min) => { min = ((min % 1440) + 1440) % 1440; return Math.floor(min / 60) + ':' + String(min % 60).padStart(2, '0'); };
  const ampm = (min) => { const h = Math.floor(min / 60) % 24, m = min % 60; return ((h + 11) % 12 + 1) + ':' + String(m).padStart(2, '0') + (h < 12 ? ' am' : ' pm'); };
  /** time in hours, written in the nicest exact way for working */
  const tW = (min) => ((min * 100) % 60 === 0 ? hrs(min) : hfrac(min));
  const d1 = (v) => n(F.round(v, 1));
  const exact = (v) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-9;
  /** a value: exact to 2 dp, else rounded to 1 dp with a note */
  const nice = (v, u = '') => (exact(v) ? n(F.round(v, 2)) + u : d1(v) + u + ' (1 d.p.)');
  /** '1 h 30 min = 1.5 h' (or just '2 h') */
  const hmh = (t) => hm(t) + (t % 60 ? ' = ' + hrs(t) + ' h' : '');

  /* ---- 7.15.01 ---- */
  topic('7.15.01', {
    title: 'Minutes as fractions and decimals of an hour',
    notes: [
      'There are 60 minutes in an hour, so m minutes = {m|60} of an hour.',
      'Minutes → hours: **÷ 60**.  36\u00a0min\u00a0=\u00a0{36|60}\u00a0=\u00a0{3|5}\u00a0=\u00a00.6\u00a0h.',
      'Hours → minutes: multiply the **decimal part** by 60.  0.4\u00a0h\u00a0=\u00a00.4\u00a0×\u00a060\u00a0=\u00a024\u00a0min.',
      'Learn these: 6\u00a0min\u00a0=\u00a00.1\u00a0h, 15\u00a0min\u00a0=\u00a00.25\u00a0h, 30\u00a0min\u00a0=\u00a00.5\u00a0h, 45\u00a0min\u00a0=\u00a00.75\u00a0h.',
    ],
    example: { q: 'Write 2 hours 36 minutes in hours, as a decimal.', steps: ['36 minutes = {36|60} = {3|5} = 0.6 hours', '2 + 0.6 = 2.6'], a: '2.6 hours' },
    tips: ['2.5 hours is 2 h 30 min, **not** 2 h 50 min.', '20 minutes = {1|3} hour = 0.333… h: use the fraction {1|3} in calculations.'],
    support: (r) => {
      const m1 = r.pick([10, 12, 15, 20, 30, 40, 45, 50]), m2 = r.pick([6, 12, 18, 24, 36, 42, 48, 54]), dd = r.int(1, 9);
      return { calc: false, parts: [
        { q: 'Write ' + m1 + ' minutes as a fraction of an hour, in its simplest form.', a: F.frac(m1, 60) + ' hour', w: ['{' + m1 + '|60} = ' + F.frac(m1, 60)] },
        { q: 'Write ' + m2 + ' minutes as a decimal of an hour.', a: hrs(m2) + ' h', w: [m2 + ' ÷ 60 = ' + hrs(m2)] },
        { q: 'Write 0.' + dd + ' hours in minutes.', a: dd * 6 + ' min', w: ['0.' + dd + ' × 60 = ' + dd * 6] },
      ] };
    },
    core: (r) => {
      const h1 = r.int(1, 4), m1 = r.pick([3, 9, 12, 18, 21, 24, 27, 33, 39, 42, 48, 51, 54, 57]);
      const h2 = r.int(1, 5), k = r.not(1, 19, [10]), m2 = k * 3; // decimal part k × 0.05
      const h3 = r.int(1, 3), m3 = r.pick([10, 20, 40, 50]);
      return { calc: false, parts: [
        { q: 'Write ' + h1 + ' h ' + m1 + ' min as a decimal number of hours.', a: hrs(60 * h1 + m1) + ' hours', w: [m1 + ' min = ' + m1 + ' ÷ 60 = ' + hrs(m1) + ' h', h1 + ' + ' + hrs(m1) + ' = ' + hrs(60 * h1 + m1)] },
        { q: 'A journey takes ' + hrs(60 * h2 + m2) + ' hours. Write this in hours and minutes.', a: h2 + ' h ' + m2 + ' min', w: [hrs(m2) + ' × 60 = ' + m2 + ' min'] },
        { q: 'Write ' + h3 + ' h ' + m3 + ' min as a mixed number of hours.', a: hfrac(60 * h3 + m3) + ' hours', w: [m3 + ' min = {' + m3 + '|60} = ' + F.frac(m3, 60) + ' h'] },
      ] };
    },
    extend: (r) => {
      const k = r.not(2, 19, [10]), dh = r.int(1, 3), t1 = 60 * dh + 3 * k;
      const t2h = r.int(1, 2), t2m = r.pick([10, 20, 35, 40, 50]), t2 = 60 * t2h + t2m, t3 = r.pick([25, 35, 40, 55]);
      const tot = t1 + t2 + t3, nm = r.name();
      const s = r.pick([90, 180, 360, 720, 900, 1440]);
      const pay = r.int(3, 7) * 4, wh = r.int(1, 3), wm = r.pick([15, 30, 45]), wages = pay * (60 * wh + wm) / 60;
      return { calc: true, parts: [
        { q: nm + ' practises for ' + hrs(t1) + ' hours on Monday, ' + hm(t2) + ' on Tuesday and ' + t3 + ' minutes on Wednesday. Find the total time in hours and minutes.', a: hm(tot), w: [hrs(t1) + ' h = ' + hm(t1), hm(t1) + ' + ' + hm(t2) + ' + ' + t3 + ' min = ' + tot + ' min', tot + ' min = ' + hm(tot)] },
        { q: 'Write ' + s + ' seconds as a fraction of an hour, in its simplest form.', a: F.frac(s, 3600) + ' hour', w: ['1 hour = 60 × 60 = 3600 seconds', '{' + s + '|3600} = ' + F.frac(s, 3600)] },
        { q: 'A gardener is paid £' + pay + ' per hour. How much is she paid for ' + hm(60 * wh + wm) + '?', a: F.money(wages).replace('.00', ''), w: [hm(60 * wh + wm) + ' = ' + hrs(60 * wh + wm) + ' h', pay + ' × ' + hrs(60 * wh + wm) + ' = ' + n(wages)] },
      ] };
    },
  });

  /* ---- 7.15.02 ---- */
  topic('7.15.02', {
    title: 'Converting units of speed',
    notes: [
      'A speed is a ratio of distance : time, e.g. 72 km : 1 h.',
      'km/h → m/s: × 1000 (km to m) then ÷ 3600 (h to s). This is the same as **÷ 3.6**.',
      'm/s → km/h: × 3600 then ÷ 1000. This is the same as **× 3.6**.',
      'Change **both** units: the distance and the time.',
    ],
    example: { q: 'Change 72 km/h into m/s.', steps: ['As a ratio: 72 km : 1 h', 'Change the units: 72 000 m : 3600 s', 'Divide both sides by 3600: 20 m : 1 s'], a: '20 m/s' },
    tips: ['Sense check: the same speed is a **smaller** number in m/s than in km/h.', '1 hour = 60 minutes = 3600 seconds.'],
    support: (r) => {
      const v1 = r.int(1, 8) * 5, v2 = r.int(2, 25);
      return { calc: true, parts: [
        { q: 'Change ' + n(3.6 * v1) + ' km/h into m/s.', a: v1 + ' m/s', w: [n(3.6 * v1) + ' km : 1 h = ' + big(3600 * v1) + ' m : 3600 s', big(3600 * v1) + ' ÷ 3600 = ' + v1] },
        { q: 'Change ' + v2 + ' m/s into km/h.', a: n(F.round(3.6 * v2, 2)) + ' km/h', w: [v2 + ' m : 1 s = ' + big(3600 * v2) + ' m : 1 h', big(3600 * v2) + ' m = ' + n(F.round(3.6 * v2, 2)) + ' km'] },
      ] };
    },
    core: (r) => {
      const v = r.not(4, 40, [5, 10, 15, 20, 25, 30, 35, 40]), mph = r.int(2, 14) * 5, k = r.int(1, 6) * 3;
      return { calc: true, parts: [
        { q: 'Change ' + n(F.round(3.6 * v, 2)) + ' km/h into m/s.', a: v + ' m/s', w: [n(F.round(3.6 * v, 2)) + ' × 1000 ÷ 3600', '= ' + v + ' m/s'] },
        { q: 'Use 5 miles ≈ 8 km to change ' + mph + ' miles per hour (mph) into km/h.', a: (mph / 5) * 8 + ' km/h', w: [mph + ' ÷ 5 = ' + mph / 5, mph / 5 + ' × 8 = ' + (mph / 5) * 8] },
        { q: 'Change ' + k + ' km/h into metres per minute.', a: (k * 1000) / 60 + ' m/min', w: [k + ' km : 60 min = ' + big(k * 1000) + ' m : 60 min', big(k * 1000) + ' ÷ 60 = ' + (k * 1000) / 60] },
      ] };
    },
    extend: (r) => {
      const animal = r.pick([['cheetah', 28, 32], ['horse', 14, 20], ['hare', 15, 20]]);
      const a = r.int(animal[1], animal[2]), car = r.not(Math.round(a * 3.6 / 10) * 10 - 20, Math.round(a * 3.6 / 10) * 10 + 20, [3.6 * a]);
      const faster = 3.6 * a > car ? 'The ' + animal[0] : 'The car';
      const v = r.pick([4, 5, 8]), d = r.pick([100, 200, 400]), t = d / v;
      return { calc: true, parts: [
        { q: 'Which is faster: a ' + animal[0] + ' at ' + a + ' m/s or a car at ' + car + ' km/h? Show your working.', a: faster + ' (' + a + ' m/s = ' + n(F.round(3.6 * a, 1)) + ' km/h)', w: [a + ' × 3.6 = ' + n(F.round(3.6 * a, 1)) + ' km/h', 'Compare with ' + car + ' km/h'] },
        { q: 'A runner covers ' + d + ' m in ' + n(t) + ' seconds. Work out the speed in km/h.', a: n(F.round(3.6 * v, 1)) + ' km/h', w: [d + ' = S × ' + n(t) + ', so S = ' + d + ' ÷ ' + n(t) + ' = ' + v + ' m/s', v + ' × 3.6 = ' + n(F.round(3.6 * v, 1)) + ' km/h'] },
      ] };
    },
  });

  /* ---- 7.15.03 ---- */
  topic('7.15.03', {
    title: 'Finding distance',
    notes: [
      'Always start with **D = S × T**.',
      'Substitute the speed and the time, then work it out.',
      'Units must match: with km/h, the time must be in **hours**. Change minutes to hours first.',
      'm/s × seconds gives metres.',
    ],
    example: { q: 'A train travels at 96 km/h for 2 hours 15 minutes. How far does it travel?', steps: ['2 h 15 min = 2.25 h', 'D = S × T', 'D = 96 × 2.25 = 216', 'Check: 216 ÷ 2.25 = 96 ✓'], a: '216 km' },
    tips: ['Do not multiply by 2.15 for 2 h 15 min. 15 min = 0.25 h, so use 2.25.', '40 minutes = {2|3} h: D = 12 × {2|3} = 8 km.'],
    support: (r) => {
      const s1 = r.int(3, 12) * 5, t1 = r.int(2, 5), s2 = r.int(2, 9) * 10, t2 = r.int(1, 4);
      return { calc: false, parts: [
        { q: 'A car travels at ' + s1 + ' km/h for ' + t1 + ' hours. How far does it go?', a: s1 * t1 + ' km', w: ['D = S × T = ' + s1 + ' × ' + t1 + ' = ' + s1 * t1] },
        { q: 'A coach travels at ' + s2 + ' km/h for ' + t2 + '.5 hours. How far does it go?', a: s2 * t2 + s2 / 2 + ' km', w: ['D = ' + s2 + ' × ' + t2 + '.5 = ' + (s2 * t2 + s2 / 2)] },
      ] };
    },
    core: (r) => {
      const s = r.int(10, 30) * 4, h = r.int(1, 3), m = r.pick([15, 30, 45, 12, 24, 36, 48]), T = 60 * h + m;
      const s2 = r.int(3, 8) * 3, m2 = r.pick([20, 40]);
      return { calc: true, parts: [
        { q: 'A train travels at ' + s + ' km/h for ' + hm(T) + '. How far does it travel?', a: n(F.round((s * T) / 60, 2)) + ' km', w: [hm(T) + ' = ' + hrs(T) + ' h', 'D = S × T = ' + s + ' × ' + hrs(T) + ' = ' + n(F.round((s * T) / 60, 2))] },
        { q: 'A cyclist rides at ' + s2 + ' km/h for ' + m2 + ' minutes. How far does she go?', a: (s2 * m2) / 60 + ' km', w: [m2 + ' min = ' + F.frac(m2, 60) + ' h', 'D = ' + s2 + ' × ' + F.frac(m2, 60) + ' = ' + (s2 * m2) / 60] },
      ] };
    },
    extend: (r) => {
      const v = r.int(11, 19), tmin = r.pick([10, 15, 20, 25, 30]), D = (v * 60 * tmin) / 1000; // v thousandths of m/s
      const start = r.int(8, 11) * 60 + r.pick([5, 10, 20, 35, 40, 50]), dur = r.pick([90, 105, 150, 135, 165, 195]), sp = r.int(6, 11) * 40;
      return { calc: true, parts: [
        { q: 'A snail moves at 0.0' + v + ' m/s. How far does it move in ' + tmin + ' minutes? Give your answer in metres.', a: n(D) + ' m', w: [tmin + ' min = ' + tmin + ' × 60 = ' + tmin * 60 + ' s', 'D = 0.0' + v + ' × ' + tmin * 60 + ' = ' + n(D) + ' m'] },
        { q: 'A plane flies at ' + sp + ' km/h. It takes off at ' + clock(start) + ' and lands at ' + clock(start + dur) + '. How far does it fly?', a: n((sp * dur) / 60) + ' km', w: ['Time = ' + hm(dur) + ' = ' + hrs(dur) + ' h', 'D = ' + sp + ' × ' + hrs(dur) + ' = ' + n((sp * dur) / 60)] },
      ] };
    },
  });

  /* ---- 7.15.04 ---- */
  topic('7.15.04', {
    title: 'Finding time',
    notes: [
      'Start with D = S × T and substitute the distance and speed.',
      'Divide both sides by the speed to find T.',
      'Change the decimal part of the hours into minutes: **× 60**.',
      'Add the journey time to the start time to find the arrival time.',
    ],
    example: { q: 'A coach leaves at 10:45 am and travels 135 km at 54 km/h. When does it arrive?', steps: ['135 = 54 × T', '÷ 54: T = 2.5 h = 2 h 30 min', '10:45 am + 2 h 30 min'], a: '1:15 pm' },
    tips: ['2.3 hours is 2 h 18 min (0.3 × 60 = 18), not 2 h 30 min.', 'Check: speed × time should give back the distance.'],
    support: (r) => {
      const s1 = r.int(3, 12) * 10, t1 = r.int(2, 5), s2 = r.int(2, 6) * 4, q = r.pick([15, 30, 45]), t2 = r.int(1, 3) * 60 + q;
      return { calc: false, parts: [
        { q: 'How long does it take to travel ' + s1 * t1 + ' km at ' + s1 + ' km/h?', a: t1 + ' hours', w: [s1 * t1 + ' = ' + s1 + ' × T', 'T = ' + s1 * t1 + ' ÷ ' + s1 + ' = ' + t1] },
        { q: 'How long does it take to cycle ' + (s2 * t2) / 60 + ' km at ' + s2 + ' km/h? Give your answer in hours and minutes.', a: hm(t2), w: ['T = ' + (s2 * t2) / 60 + ' ÷ ' + s2 + ' = ' + hrs(t2) + ' h', hrs(t2) + ' h = ' + hm(t2)] },
      ] };
    },
    core: (r) => {
      const s = r.int(3, 6) * 20, T = r.int(1, 4) * 60 + r.pick([6, 12, 18, 24, 36, 42, 48, 54]), D = (s * T) / 60;
      const s2 = r.int(3, 6), T2 = r.int(1, 2) * 60 + r.pick([15, 45]), D2 = (s2 * T2) / 60;
      return { calc: true, parts: [
        { q: 'A car travels ' + n(D) + ' km at ' + s + ' km/h. How long does it take? Give your answer in hours and minutes.', a: hm(T), w: [n(D) + ' = ' + s + ' × T', 'T = ' + n(D) + ' ÷ ' + s + ' = ' + hrs(T) + ' h', '0.' + hrs(T).split('.')[1] + ' × 60 = ' + (T % 60) + ' min'] },
        { q: 'How long does it take to walk ' + n(D2) + ' km at ' + s2 + ' km/h? Give your answer in hours and minutes.', a: hm(T2), w: ['T = ' + n(D2) + ' ÷ ' + s2 + ' = ' + hrs(T2) + ' h', '= ' + hm(T2)] },
      ] };
    },
    extend: (r) => {
      const s = r.int(5, 12) * 10, T = r.int(1, 3) * 60 + r.pick([12, 18, 24, 30, 36, 42, 48]), D = (s * T) / 60, st = r.int(7, 11) * 60 + r.pick([0, 15, 30, 45, 50]);
      const s2 = r.int(4, 9) * 10, T2 = r.int(2, 3) * 60 + r.pick([15, 30, 45]), D2 = (s2 * T2) / 60, arr = r.int(14, 17) * 60 + r.pick([0, 10, 20, 30]);
      return { calc: true, parts: [
        { q: 'A train leaves at ' + clock(st) + ' and travels ' + n(D) + ' km at ' + s + ' km/h. At what time does it arrive?', a: clock(st + T) + ' (' + ampm(st + T) + ')', w: ['T = ' + n(D) + ' ÷ ' + s + ' = ' + hrs(T) + ' h = ' + hm(T), clock(st) + ' + ' + hm(T) + ' = ' + clock(st + T)] },
        { q: r.name() + ' must arrive by ' + clock(arr) + '. The journey is ' + n(D2) + ' km at ' + s2 + ' km/h. What is the latest time to leave?', a: clock(arr - T2) + ' (' + ampm(arr - T2) + ')', w: ['T = ' + n(D2) + ' ÷ ' + s2 + ' = ' + hrs(T2) + ' h = ' + hm(T2), clock(arr) + ' − ' + hm(T2) + ' = ' + clock(arr - T2)] },
      ] };
    },
  });

  /* ---- 7.15.05 ---- */
  topic('7.15.05', {
    title: 'Finding speed',
    notes: [
      'Start with D = S × T and substitute the distance and time.',
      'Divide both sides by the time to find S.',
      'For a speed in km/h, change minutes into hours first: 45 min = 0.75 h.',
      'The units come from the question: km and hours give km/h; metres and seconds give m/s.',
    ],
    example: { q: 'A cyclist rides 27 km in 45 minutes. Find the speed in km/h.', steps: ['45 min = 0.75 h', '27 = S × 0.75', '÷ 0.75: S = 36', 'Check: 36 × 0.75 = 27 ✓'], a: '36 km/h' },
    tips: ['20 minutes = {1|3} h, so 12 km in 20 min is 12 × 3 = 36 km/h.', 'Scaling also works: 15 min × 4 = 1 hour, so multiply the distance by 4.'],
    support: (r) => {
      const s = r.int(4, 15) * 5, t = r.int(2, 5), v = r.int(3, 6), ts = r.pick([20, 25, 40, 50, 60]); // 3 to 6 m/s: a believable running pace
      return { calc: false, parts: [
        { q: 'A car travels ' + s * t + ' km in ' + t + ' hours. Find its speed.', a: s + ' km/h', w: [s * t + ' = S × ' + t, 'S = ' + s * t + ' ÷ ' + t + ' = ' + s] },
        { q: 'A runner covers ' + v * ts + ' m in ' + ts + ' seconds. Find the speed in m/s.', a: v + ' m/s', w: [v * ts + ' = S × ' + ts, 'S = ' + v * ts + ' ÷ ' + ts + ' = ' + v] },
      ] };
    },
    core: (r) => {
      let s, m; do { s = r.int(8, 40); m = r.pick([10, 12, 15, 20, 30, 40, 45]); } while ((s * m) % 60 !== 0);
      let s2, T2; do { s2 = r.int(40, 120) * 3; T2 = r.int(1, 3) * 60 + r.pick([10, 20, 40, 50, 15, 45]); } while ((s2 * T2) % 60 !== 0);
      return { calc: true, parts: [
        { q: 'A boat travels ' + (s * m) / 60 + ' km in ' + m + ' minutes. Find its speed in km/h.', a: s + ' km/h', w: [m + ' min = ' + tW(m) + ' h', (s * m) / 60 + ' = S × ' + tW(m), 'S = ' + s] },
        { q: 'A plane flies ' + (s2 * T2) / 60 + ' km in ' + hm(T2) + '. Work out its average speed in km/h.', a: s2 + ' km/h', w: [hm(T2) + ' = ' + tW(T2) + ' h', (s2 * T2) / 60 + ' ÷ ' + tW(T2) + ' = ' + s2] },
      ] };
    },
    extend: (r) => {
      let s, T; do { s = r.int(30, 90); T = r.int(1, 3) * 60 + r.pick([10, 20, 25, 35, 40, 50]); } while ((s * T) % 60 !== 0);
      const st = r.int(7, 10) * 60 + r.pick([5, 20, 35, 40, 50]);
      const v = r.pick([5, 6.25, 8]), d = r.pick([100, 200, 400]), ts = d / v;
      return { calc: true, parts: [
        { q: 'A coach leaves at ' + clock(st) + ' and arrives at ' + clock(st + T) + '. It travels ' + (s * T) / 60 + ' km. Find its average speed in km/h.', a: s + ' km/h', w: ['Time = ' + clock(st + T) + ' − ' + clock(st) + ' = ' + hm(T) + ' = ' + tW(T) + ' h', 'S = ' + (s * T) / 60 + ' ÷ ' + tW(T) + ' = ' + s] },
        { q: 'A runner covers ' + d + ' m in ' + n(ts) + ' seconds. Work out the speed in km/h.', a: n(F.round(3.6 * v, 2)) + ' km/h', w: ['S = ' + d + ' ÷ ' + n(ts) + ' = ' + n(v) + ' m/s', n(v) + ' × 3.6 = ' + n(F.round(3.6 * v, 2)) + ' km/h'] },
      ] };
    },
  });

  /* ---- 7.15.06 ---- */
  topic('7.15.06', {
    title: 'Average speed for a whole journey',
    notes: [
      'Average speed = {total distance|total time}.',
      'Use D = S × T to find the time for each part first.',
      'Add all the distances and all the times (including any stops).',
      '**Never** just find the mean of the speeds.',
    ],
    example: { q: 'A car travels 120 km at 80 km/h, then 30 km at 60 km/h. Find its average speed.', steps: ['Part 1: 120 = 80 × T, T = 1.5 h', 'Part 2: 30 = 60 × T, T = 0.5 h', 'Average = {120 + 30|1.5 + 0.5} = {150|2}'], a: '75 km/h (not 70, the mean of 80 and 60)' },
    tips: ['Walk 6 km at 4 km/h and back at 6 km/h: average = 12 ÷ 2.5 = 4.8 km/h, not 5 km/h.', 'Change all times into hours before you divide.'],
    support: (r) => {
      let d1, t1, d2, t2, v; do { t1 = r.int(1, 3); t2 = r.pick([0.5, 1, 1.5]); v = r.int(4, 12) * 5; const D = v * (t1 + t2); d1 = r.int(2, 9) * 10; d2 = D - d1; } while (d2 <= 0 || !Number.isInteger(d2) || d1 / t1 === d2 / t2 || d1 / t1 < 25 || d1 / t1 > 100 || d2 / t2 < 25 || d2 / t2 > 100); // each part at a believable coach speed
      return { calc: false, q: 'A coach travels ' + d1 + ' km in ' + t1 + (t1 === 1 ? ' hour' : ' hours') + ', then ' + d2 + ' km in ' + n(t2) + (t2 === 1 ? ' hour.' : ' hours.'), parts: [
        { q: 'Find the total distance and the total time.', a: (d1 + d2) + ' km in ' + n(t1 + t2) + ' h', w: [d1 + ' + ' + d2 + ' = ' + (d1 + d2) + ' km', t1 + ' + ' + n(t2) + ' = ' + n(t1 + t2) + ' h'] },
        { q: 'Find the average speed for the whole journey.', a: v + ' km/h', w: [(d1 + d2) + ' ÷ ' + n(t1 + t2) + ' = ' + v] },
      ] };
    },
    core: (r) => {
      let t1, t2, d1, d2, D, T, v; do { t1 = r.pick([15, 30, 45, 60]); t2 = r.pick([15, 30, 45]); d1 = (r.int(4, 6) * t1) / 60; d2 = (r.pick([8, 10, 12]) * t2) / 60; D = d1 + d2; T = t1 + t2; v = (D * 60) / T; } while ((d1 * 2) % 1 || (d2 * 2) % 1 || !exact(v));
      const nm = r.name();
      return { calc: true, q: nm + ' walks ' + n(d1) + ' km in ' + t1 + ' minutes, then runs ' + n(d2) + ' km in ' + t2 + ' minutes.', parts: [
        { q: 'Work out the total distance.', a: n(D) + ' km', w: [n(d1) + ' + ' + n(d2) + ' = ' + n(D)] },
        { q: 'Work out the total time in hours.', a: hrs(T) + ' h', w: [t1 + ' + ' + t2 + ' = ' + T + ' min = ' + hrs(T) + ' h'] },
        { q: 'Work out ' + nm + "'s average speed in km/h.", a: n(F.round(v, 2)) + ' km/h', w: [n(D) + ' ÷ ' + hrs(T) + ' = ' + n(F.round(v, 2))] },
      ] };
    },
    extend: (r) => {
      let s1, s2, t1, t2, stop; do { s1 = r.int(4, 12) * 10; s2 = r.int(4, 12) * 10; t1 = r.pick([30, 45, 60, 90, 120]); t2 = r.pick([30, 45, 60, 90, 120]); stop = r.pick([0, 0, 15, 30]); } while (s1 === s2 || t1 === t2 || (s1 * t1) % 60 || (s2 * t2) % 60 || 2 * (s1 * t1 + s2 * t2) === (s1 + s2) * (t1 + t2 + stop)); // part (b) needs the mean of the speeds to be wrong
      const d1 = (s1 * t1) / 60, d2 = (s2 * t2) / 60;
      const T = t1 + t2 + stop, D = d1 + d2, avg = (D * 60) / T;
      return { calc: true, q: 'A driver travels ' + d1 + ' km at ' + s1 + ' km/h' + (stop ? ', stops for ' + stop + ' minutes,' : '') + ' then ' + d2 + ' km at ' + s2 + ' km/h.', parts: [
        { q: 'Work out the average speed for the whole journey.' + (exact(avg) ? '' : ' Give your answer to 1 decimal place.'), a: nice(avg, ' km/h'), w: ['Part 1: T = ' + d1 + ' ÷ ' + s1 + ' = ' + hrs(t1) + ' h.  Part 2: T = ' + d2 + ' ÷ ' + s2 + ' = ' + hrs(t2) + ' h', 'Total: ' + D + ' km in ' + hrs(t1) + ' + ' + hrs(t2) + (stop ? ' + ' + hrs(stop) : '') + ' = ' + hrs(T) + ' h', D + ' ÷ ' + hrs(T) + ' = ' + nice(avg)] },
        { q: 'Explain why the average speed is not (' + s1 + ' + ' + s2 + ') ÷ 2 = ' + n((s1 + s2) / 2) + ' km/h.', a: 'e.g. The parts take different times' + (stop ? ' (and there is a stop)' : '') + ', so the speeds do not count equally; use total distance ÷ total time.', w: ['The driver spends ' + hrs(t1) + ' h at ' + s1 + ' km/h but ' + hrs(t2) + ' h at ' + s2 + ' km/h'] },
      ] };
    },
  });

  /* ---- 7.15.07 distance-time graphs ---- */
  /** journey in half-hour units: out, stop, out, (stop), home */
  const journey = (r, oneFastest) => {
    for (let k = 0; ; k++) {
      const a = r.int(1, 2), b = r.int(1, 2), c = r.int(1, 2), s2 = r.int(0, 1), e = r.int(1, 3);
      if (a + b + c + s2 + e > 8) continue;
      const D1 = r.int(1, 4) * 5, D2 = D1 + r.int(1, 2) * 5;
      if (D2 > 30 || (2 * D2) % e) continue;
      // a bike ride: every part between 10 and 30 km/h
      const sp1 = (2 * D1) / a, sp2 = (2 * (D2 - D1)) / c, sp3 = (2 * D2) / e, top = Math.max(sp1, sp2, sp3);
      if (Math.min(sp1, sp2, sp3) < 10 || top > 30) continue;
      // "which part was fastest?" needs one clear answer (give up after 400 tries: the key then names both)
      if (oneFastest && k < 400 && [sp1, sp2, sp3].filter((v) => v === top).length > 1) continue;
      const pts = [[0, 0], [a, D1], [a + b, D1], [a + b + c, D2]]; if (s2) pts.push([a + b + c + s2, D2]); pts.push([a + b + c + s2 + e, 0]);
      return { a, b, c, s2, e, D1, D2, pts, start: r.pick([8, 9, 10, 13]) * 60, sp1, sp2, sp3, U: a + b + c + s2 + e };
    }
  };
  /** the corner points of a journey as text for the key: (9:00, 0 km), (10:00, 15 km), ... */
  const corners = (J) => J.pts.map(([u, k]) => '(' + clock(J.start + u * 30) + ', ' + k + ' km)');
  const drawKey = (J) => { const c = corners(J); return 'Straight lines joining ' + c.slice(0, -1).join(', ') + ' and ' + c[c.length - 1]; };
  const dtGraph = (J, blank) => ({ w: 70, h: 40, draw: (d) => {
    const x0 = 8, yB = 33, gw = 60, gh = 28, ux = gw / 8, yMax = blank ? 30 : J.D2 <= 15 ? 15 : J.D2 <= 20 ? 20 : 30, sy = gh / yMax; // a drawn ride gets an axis that fits it (a blank one gives no hint)
    const G = { w: 0.15, color: [200, 200, 200] };
    for (let u = 1; u <= 8; u++) d.line(x0 + u * ux, yB, x0 + u * ux, yB - gh, G);
    for (let k = 5; k <= yMax; k += 5) d.line(x0, yB - k * sy, x0 + gw, yB - k * sy, G);
    d.line(x0, yB, x0 + gw, yB); d.line(x0, yB, x0, yB - gh - 1);
    for (let k = 0; k <= yMax; k += yMax === 30 ? 10 : 5) d.text(String(k), x0 - 1.2, yB - k * sy, { size: 6.5, align: 'right' });
    for (let u = 0; u <= 8; u += 2) d.text(clock(J.start + u * 30), x0 + u * ux, yB + 3, { size: 6.5 });
    d.text('Distance from home (km)', x0, 2, { size: 6.5, align: 'left' });
    d.text('Time', x0 + gw, yB + 6.2, { size: 6.5, align: 'right' });
    if (!blank) d.poly(J.pts.map(([u, k]) => [x0 + u * ux, yB - k * sy]), { open: true, w: 0.6 });
  } });
  topic('7.15.07', {
    title: 'Distance-time graphs',
    notes: [
      'A straight sloping line means a **constant speed**. The steeper the line, the faster.',
      'A **horizontal** line means stopped (not moving).',
      'A line sloping **down** means coming back towards the start.',
      'Speed of a section: read the distance and the time, then use D = S × T.',
    ],
    example: { q: 'Sam drives 30 km in 30 minutes, stops for 15 minutes, then drives 20 km in 15 minutes. Find his speed in each part.', diagram: { h: 24, draw: (d) => {
      const x0 = 8, yB = 19, sx = 0.95, sy = 0.32;
      const G = { w: 0.15, color: [200, 200, 200] };
      for (let m = 15; m <= 60; m += 15) d.line(x0 + m * sx, yB, x0 + m * sx, yB - 50 * sy, G);
      for (let k = 10; k <= 50; k += 10) d.line(x0, yB - k * sy, x0 + 60 * sx, yB - k * sy, G);
      d.line(x0, yB, x0 + 58, yB); d.line(x0, yB, x0, yB - 17);
      d.poly([[x0, yB], [x0 + 30 * sx, yB - 30 * sy], [x0 + 45 * sx, yB - 30 * sy], [x0 + 60 * sx, yB - 50 * sy]], { open: true, w: 0.6 });
      [0, 10, 20, 30, 40, 50].forEach((k) => d.text(String(k), x0 - 1, yB - k * sy, { size: 5.5, align: 'right' }));
      [0, 15, 30, 45, 60].forEach((m) => d.text(String(m), x0 + m * sx, yB + 2.5, { size: 6 }));
      d.text('km', x0 + 1, 1.5, { size: 6, align: 'left' }); d.text('min', x0 + 60 * sx + 1, yB - 2, { size: 6, align: 'left' });
    } }, steps: ['Part 1: 30 = S × 0.5, so S = 60 km/h', 'Part 2 is flat: stopped', 'Part 3: 20 = S × 0.25, so S = 80 km/h'], a: '60 km/h, stopped, 80 km/h' },
    tips: ['A downward slope means coming **back**, not going downhill.', 'Check the scale on each axis. To **draw** a graph, plot the end of each part and join the points with straight lines.'],
    support: (r) => {
      const J = journey(r), nm = r.name();
      return { calc: true, diagram: dtGraph(J), q: 'The graph shows ' + nm + "'s bike ride from home and back.", parts: [
        { q: 'How far from home was ' + nm + ' at ' + clock(J.start + J.a * 30) + '?', a: J.D1 + ' km', w: ['Read up from ' + clock(J.start + J.a * 30) + ' to the line'] },
        { q: 'How long was the first stop?', a: hm(J.b * 30), w: ['The first flat part lasts ' + hm(J.b * 30)] },
      ] };
    },
    core: (r) => {
      if (r.chance(0.5)) {
        // draw the graph from a description: out, stop, straight home
        let a, b, e, D0, n = 0;
        do { a = r.int(1, 3); b = r.int(1, 2); e = r.int(1, 3); D0 = r.int(1, 6) * 5; } while (((2 * D0) % a || (2 * D0) % e || (2 * D0) / a < 10 || (2 * D0) / a > 30 || (2 * D0) / e < 10 || (2 * D0) / e > 30) && ++n < 500);
        if (n >= 500) { a = 2; b = 1; e = 2; D0 = 20; }
        const nm = r.name(), J = { start: r.pick([8, 9, 10, 13]) * 60, pts: [[0, 0], [a, D0], [a + b, D0], [a + b + e, 0]] }, end = J.start + (a + b + e) * 30, sp = (2 * D0) / e;
        return { calc: true, diagram: dtGraph(J, true), q: nm + ' leaves home at ' + clock(J.start) + ', cycles ' + D0 + ' km in ' + hm(a * 30) + ', stops for ' + hm(b * 30) + ', then cycles straight home, arriving at ' + clock(end) + '. Draw the distance-time graph on the axes. Then work out the speed on the way home.',
          a: 'Graph: ' + drawKey(J).replace('Straight', 'straight') + '.  Speed home: ' + sp + ' km/h',
          w: ['Out: a straight line from ' + corners(J)[0] + ' up to ' + corners(J)[1], 'Stop: a horizontal line for ' + hm(b * 30) + ', to ' + clock(J.start + (a + b) * 30), 'Home: a straight line back down to 0 km at ' + clock(end), 'Journey home: ' + clock(J.start + (a + b) * 30) + ' to ' + clock(end) + ' is ' + hmh(e * 30) + ', and ' + D0 + ' ÷ ' + hrs(e * 30) + ' = ' + sp + ' km/h'] };
      }
      const J = journey(r), nm = r.name();
      return { calc: true, diagram: dtGraph(J), q: 'The graph shows ' + nm + "'s bike ride from home and back.", parts: [
        { q: 'Work out the speed for the first part of the journey, in km/h.', a: J.sp1 + ' km/h', w: [J.D1 + ' km in ' + hmh(J.a * 30), J.D1 + ' ÷ ' + hrs(J.a * 30) + ' = ' + J.sp1] },
        { q: 'Work out the speed on the journey home.', a: J.sp3 + ' km/h', w: [J.D2 + ' km in ' + hmh(J.e * 30), J.D2 + ' ÷ ' + hrs(J.e * 30) + ' = ' + J.sp3] },
      ] };
    },
    extend: (r) => {
      if (r.chance(0.45)) {
        // draw the graph from a description that gives speeds, so the distance and the time home must be worked out first
        let J = journey(r); for (let k = 0; J.s2 && k < 40; k++) J = journey(r);   // one stop keeps the description short
        const nm = r.name(), tot = J.U * 30, tHome = J.start + (J.U - J.e) * 30;
        return { calc: true, diagram: dtGraph(J, true), q: nm + ' leaves home at ' + clock(J.start) + ', cycles at ' + J.sp1 + ' km/h for ' + hm(J.a * 30) + ', stops for ' + hm(J.b * 30) + ', cycles ' + (J.D2 - J.D1) + ' km further in ' + hm(J.c * 30) + (J.s2 ? ', stops for 30 min,' : ',') + ' then cycles home at ' + J.sp3 + ' km/h. Draw the distance-time graph on the axes. When does the ride end?',
          a: 'Graph: ' + drawKey(J).replace('Straight', 'straight') + '.  Home at ' + clock(J.start + tot),
          w: ['First part: ' + J.sp1 + ' × ' + hrs(J.a * 30) + ' = ' + J.D1 + ' km from home', 'After the second part: ' + J.D1 + ' + ' + (J.D2 - J.D1) + ' = ' + J.D2 + ' km from home', 'Time to get home: ' + J.D2 + ' ÷ ' + J.sp3 + ' = ' + hrs(J.e * 30) + ' h, so the last line goes from ' + clock(tHome) + ' down to 0 km at ' + clock(J.start + tot), 'The stops are horizontal lines'] };
      }
      const J = journey(r, true), nm = r.name(), tot = J.U * 30, avg = (2 * J.D2 * 60) / tot;
      const sp = [['first part', J.sp1], ['second part', J.sp2], ['journey home', J.sp3]];
      const max = Math.max(J.sp1, J.sp2, J.sp3), fastest = sp.filter((s) => s[1] === max).map((s) => s[0]).join(' and ');
      return { calc: true, diagram: dtGraph(J), q: 'The graph shows ' + nm + "'s bike ride from home and back.", parts: [
        { q: 'Which part of the ride was fastest? Give its speed.', a: 'The ' + fastest + ', ' + max + ' km/h', w: ['Speeds: ' + sp.map((s) => s[0] + ' ' + s[1] + ' km/h').join(', '), 'The steepest line is the fastest'] },
        { q: 'Find the average speed for the whole trip, stops included.' + (exact(avg) ? '' : ' Give your answer to 1 decimal place.'), a: nice(avg, ' km/h'), w: ['Total distance = ' + 2 * J.D2 + ' km', 'Total time = ' + hmh(tot), 2 * J.D2 + ' ÷ ' + hrs(tot) + ' = ' + nice(avg)] },
      ] };
    },
  });
})();
