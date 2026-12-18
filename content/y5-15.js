/* Year 5 · Unit 5.15 Pie Charts */
(function () {
  const { topic, fmt: F } = RS;
  const n = F.n;
  const sum = (a) => a.reduce((s, v) => s + v, 0);

  /* ---------- pie chart helpers ---------- */
  // items: [{ name, angle, label }] drawn clockwise from 12 o'clock; names outside, labels inside
  function pie(d, cx, cy, R, items) {
    const P = (deg, rr) => [cx + rr * Math.sin((deg * Math.PI) / 180), cy - rr * Math.cos((deg * Math.PI) / 180)];
    d.circle(cx, cy, R, { w: 0.4 });
    let a = 0;
    for (const it of items) {
      const [px, py] = P(a, R); d.line(cx, cy, px, py, { w: 0.35 });
      const mid = a + it.angle / 2, s = Math.sin((mid * Math.PI) / 180), c = Math.cos((mid * Math.PI) / 180);
      const [lx, ly] = P(mid, R * 0.6); if (it.label) d.text(it.label, lx, ly, { size: 6.5 });
      const [nx, ny] = P(mid, R + 2.2);
      d.text(it.name, nx, ny + (Math.abs(s) < 0.35 ? (c > 0 ? -1.6 : 1.6) : 0), { size: 6.5, align: s > 0.35 ? 'left' : s < -0.35 ? 'right' : 'center' });
      a += it.angle;
    }
  }
  const pieDiagram = (items) => ({ w: 64, h: 40, draw: (d) => pie(d, 32, 20, 15, items) });
  // totals that are factors of 360
  const TOTALS = [18, 20, 24, 30, 36, 40, 45, 60, 72, 90, 120, 180];
  const CTX = [
    { what: 'how {T} pupils travel to school', cats: ['Walk', 'Car', 'Bus', 'Bike', 'Train'], verb: (c) => ({ Walk: 'walk', Car: 'come by car', Bus: 'come by bus', Bike: 'cycle', Train: 'come by train' })[c] },
    { what: 'the favourite sports of {T} pupils', cats: ['Football', 'Netball', 'Swimming', 'Tennis', 'Rugby'], verb: (c) => 'chose ' + c.toLowerCase() },
    { what: 'the favourite fruit of {T} pupils', cats: ['Apple', 'Banana', 'Orange', 'Grapes', 'Mango'], verb: (c) => 'chose ' + c.toLowerCase() },
    { what: 'the favourite colours of {T} pupils', cats: ['Red', 'Blue', 'Green', 'Yellow', 'Purple'], verb: (c) => 'chose ' + c.toLowerCase() },
  ];
  // k categories with whole-number angles of at least 40°
  function pieData(r, k, totals = TOTALS) {
    for (let tries = 0; tries < 500; tries++) {
      const T = r.pick(totals), per = 360 / T, minF = Math.ceil(40 / per), f = [];
      let left = T;
      for (let i = 0; i < k - 1; i++) { const hi = Math.min(left - minF * (k - 1 - i), Math.floor(T * 0.45)); if (hi < minF) break; const v = r.int(minF, hi); f.push(v); left -= v; }
      if (f.length !== k - 1 || left < minF || left > T * 0.5) continue;
      f.push(left);
      if (new Set(f).size < k) continue;
      const ctx = r.pick(CTX), names = r.shuffle(ctx.cats).slice(0, k);
      return { T, per, ctx, what: ctx.what.replace('{T}', T), items: f.map((v, i) => ({ name: names[i], f: v, angle: v * per })) };
    }
    const ctx = CTX[0];
    return { T: 36, per: 10, ctx, what: ctx.what.replace('{T}', 36), items: [{ name: 'Walk', f: 15, angle: 150 }, { name: 'Car', f: 12, angle: 120 }, { name: 'Bus', f: 9, angle: 90 }] };
  }
  const per1 = (D) => '360° ÷ ' + D.T + ' = ' + n(D.per) + '° for one pupil';

  topic('5.15.01', {
    title: 'Reading pie charts',
    notes: [
      'A pie chart is a circle split into **sectors**. The whole circle stands for the **total**.',
      'The angles at the centre add up to **360°**.',
      'Degrees for one item = 360° ÷ total.',
      'Amount in a sector = sector angle ÷ degrees for one item.',
      'Fraction of the total = {angle|360}, then simplify.',
    ],
    example: { q: 'A pie chart shows the favourite sports of 60 pupils: swimming 90°, tennis 120°, football 150°. How many chose each sport?', steps: ['Degrees for one pupil: 360 ÷ 60 = 6°', 'Swimming 90 ÷ 6 = 15,  tennis 120 ÷ 6 = 20', 'Football 150 ÷ 6 = 25.  Check: 15 + 20 + 25 = 60'], a: 'Swimming 15, tennis 20, football 25' },
    tips: ['Work out each amount from the angle. Do not guess from how big a sector looks.', 'A 180° sector is half the circle, so it shows half of the total.', 'If the total is **more** than 360, each degree stands for more than one item: for 720 people, 1° stands for 2 people.'],
    support: (r) => {
      const D = pieData(r, 3), [A, B] = r.shuffle(D.items);
      return { q: 'The pie chart shows ' + D.what + '.', diagram: pieDiagram(D.items.map((it) => ({ name: it.name, angle: it.angle, label: it.angle + '°' }))), calc: false, parts: [
        { q: 'How many degrees stand for one pupil?', a: n(D.per) + '°', w: ['360° ÷ ' + D.T + ' = ' + n(D.per) + '°'] },
        { q: 'How many ' + D.ctx.verb(A.name) + '?', a: n(A.f), w: [A.angle + ' ÷ ' + n(D.per) + ' = ' + A.f] },
        { q: 'How many ' + D.ctx.verb(B.name) + '?', a: n(B.f), w: [B.angle + ' ÷ ' + n(D.per) + ' = ' + B.f] },
      ] };
    },
    core: (r) => {
      const D = pieData(r, 4), [A, H, C] = r.shuffle(D.items), known = D.items.filter((it) => it !== H);
      return { q: 'The pie chart shows ' + D.what + '.', diagram: pieDiagram(D.items.map((it) => ({ name: it.name, angle: it.angle, label: it === H ? '?' : it.angle + '°' }))), calc: false, parts: [
        { q: 'How many ' + D.ctx.verb(A.name) + '?', a: n(A.f), w: [per1(D), A.angle + ' ÷ ' + n(D.per) + ' = ' + A.f] },
        { q: 'How many ' + D.ctx.verb(H.name) + '?', a: n(H.f), w: ['Angle: 360° − ' + known.map((it) => it.angle + '°').join(' − ') + ' = ' + H.angle + '°', H.angle + ' ÷ ' + n(D.per) + ' = ' + H.f] },
        { q: 'What fraction of the pupils ' + D.ctx.verb(C.name) + '?', a: F.frac(C.angle, 360), w: ['{' + C.angle + '|360} = ' + F.frac(C.angle, 360)] },
      ] };
    },
    extend: (r) => {
      // one question in four has a total that is a multiple of 360, so that 1° stands for 2 or 3 people
      const many = r.chance(0.25) ? r.pick([2, 3]) : 0, T = many ? 360 * many : r.pick([30, 36, 40, 45, 60, 72, 90, 120]), per = 360 / T;
      const f = many ? many * r.int(30, 120) : r.int(Math.ceil(30 / per), Math.floor(T / 3)), a = Math.round(f * per);
      // class sizes from 18 to 32
      const ang = r.pick([90, 120, 180, 60]), k = 360 / ang, size = () => k * r.int(Math.ceil(18 / k), Math.floor(32 / k)), t1 = size(); let t2; do { t2 = size(); } while (t2 === t1);
      const nm = r.name();
      return { calc: false, parts: [
        { q: 'In a pie chart, a sector showing ' + f + ' people has an angle of ' + n(a) + '°. How many people does the whole pie chart show?', a: n(T), w: many ? ['1° stands for ' + f + ' ÷ ' + n(a) + ' = ' + many + ' people', '360 × ' + many + ' = ' + T] : ['One person: ' + n(a) + ' ÷ ' + f + ' = ' + n(per) + '°', '360 ÷ ' + n(per) + ' = ' + T] },
        { q: 'Class A has ' + t1 + ' pupils and Class B has ' + t2 + '. In both pie charts the football sector is ' + ang + '°. ' + nm + ' says the same number chose football in each class. Is ' + nm + ' right? Explain.', a: 'No: ' + ang + '° is {1|' + k + '} of the circle. A: ' + t1 + ' ÷ ' + k + ' = ' + t1 / k + ',  B: ' + t2 + ' ÷ ' + k + ' = ' + t2 / k, w: ['{' + ang + '|360} = {1|' + k + '}', 'The same angle stands for different numbers when the totals are different'] },
      ] };
    },
  });

  // blank circle with its centre and a starting radius, for drawing a pie chart
  const BLANK = { w: 52, h: 48, draw: (d) => { d.circle(26, 24, 23, { w: 0.4 }); d.circle(26, 24, 0.5, { fill: [20, 24, 33] }); d.line(26, 24, 26, 1, { w: 0.4 }); } }; // 4.6 cm across: room for a protractor and labels

  topic('5.15.02', {
    title: 'Drawing pie charts',
    notes: [
      'Find the **total** frequency.',
      'Degrees for one item = 360° ÷ total.',
      'Sector angle = frequency × degrees for one item.',
      '**Check** the angles add up to 360°.',
      'Draw a circle and a radius. Measure each angle from the **last line** you drew, then label each sector.',
    ],
    example: { q: '24 pupils voted: red 9, blue 7, green 5, yellow 3. Work out the angle for each sector.', steps: ['Total = 9 + 7 + 5 + 3 = 24', 'Degrees for one pupil: 360 ÷ 24 = 15°', 'Red 9 × 15 = 135°, blue 7 × 15 = 105°, green 5 × 15 = 75°, yellow 3 × 15 = 45°', 'Check: 135 + 105 + 75 + 45 = 360 ✓'], a: 'Red 135°, blue 105°, green 75°, yellow 45°' },
    tips: ['Check your angles add up to 360° before you draw.', 'Measure each new angle from the line you have just drawn, not from the start.'],
    support: (r) => {
      const D = pieData(r, 3);
      return { q: D.T + ' pupils were asked:  ' + D.items.map((it) => it.name + ' ' + it.f).join(',  ') + '.', calc: false, parts: [
        { q: 'How many degrees stand for one pupil?', a: n(D.per) + '°', w: ['360 ÷ ' + D.T + ' = ' + n(D.per)] },
        { q: 'Work out the angle for each sector.', a: D.items.map((it) => it.name + ' ' + it.angle + '°').join(', '), w: D.items.map((it) => it.f + ' × ' + n(D.per) + ' = ' + it.angle + '°') },
      ] };
    },
    core: (r) => {
      const D = pieData(r, 4, [18, 20, 24, 30, 36, 40, 45, 60, 72, 90]);
      return { q: 'Draw a pie chart to show ' + D.what.replace(/\d+ /, '') + ':\n' + D.items.map((it) => it.name + ' ' + it.f).join(',   '), diagram: BLANK, calc: false, parts: [
        { q: 'Work out the angle for each sector.', a: D.items.map((it) => it.name + ' ' + it.angle + '°').join(', '), w: ['Total ' + D.T + ':  360 ÷ ' + D.T + ' = ' + n(D.per) + '° each'].concat(D.items.map((it) => it.name + ': ' + it.f + ' × ' + n(D.per) + ' = ' + it.angle + '°')) },
        { q: 'Draw the pie chart in the circle.', a: 'Sectors of ' + D.items.map((it) => it.angle + '°').join(', ') + ' (they add to 360°), each measured from the last line and labelled' },
      ] };
    },
    extend: (r) => {
      const D = pieData(r, 4), [A, B, C, Z] = D.items;
      // one frequency is missing: find it, work out the angles, then draw the chart
      return { q: 'A pie chart will show ' + D.what + ':\n' + [A, B, C].map((it) => it.name + ' ' + it.f).join(',   ') + '.   The rest ' + D.ctx.verb(Z.name) + '.', diagram: BLANK, calc: false, parts: [
        { q: 'How many pupils ' + D.ctx.verb(Z.name) + '? Work out the angle for each sector.', a: Z.f + ' pupils.  ' + D.items.map((it) => it.name + ' ' + it.angle + '°').join(', '), w: [Z.name + ': ' + D.T + ' − ' + A.f + ' − ' + B.f + ' − ' + C.f + ' = ' + Z.f, '360 ÷ ' + D.T + ' = ' + n(D.per) + '° for one pupil'].concat(D.items.map((it) => it.name + ': ' + it.f + ' × ' + n(D.per) + ' = ' + it.angle + '°')) },
        { q: 'Draw the pie chart in the circle.', a: 'Sectors of ' + D.items.map((it) => it.angle + '°').join(', ') + ' (they add to 360°), each measured from the last line and labelled' },
      ] };
    },
  });
})();
