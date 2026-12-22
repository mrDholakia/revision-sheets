/* Quick test and Spot the mistake · Year 5 · Unit 5.15 Pie Charts */
(function () {
  const { play, maybe, fmt: F } = RS;
  const n = F.n;
  const sum = (a) => a.reduce((s, v) => s + v, 0);
  const commas = (v) => String(v).replace(/\B(?=(\d{3})+$)/g, ',');
  const differ = (...v) => new Set(v).size === v.length;

  /* ---------- pie chart helpers (as in content/y5-15.js, with bigger text for the screen) ---------- */
  /** items: [{ name, angle, label }] drawn clockwise from 12 o'clock; names outside, labels inside */
  function pie(d, cx, cy, R, items, size = 8) {
    const P = (deg, rr) => [cx + rr * Math.sin((deg * Math.PI) / 180), cy - rr * Math.cos((deg * Math.PI) / 180)];
    d.circle(cx, cy, R, { w: 0.4 });
    let a = 0;
    for (const it of items) {
      const [px, py] = P(a, R); d.line(cx, cy, px, py, { w: 0.35 });
      const mid = a + it.angle / 2, s = Math.sin((mid * Math.PI) / 180), c = Math.cos((mid * Math.PI) / 180);
      const [lx, ly] = P(mid, R * 0.62); if (it.label) d.text(it.label, lx, ly, { size });
      const [nx, ny] = P(mid, R + 2 + 1.6 * Math.abs(c));
      if (it.name) d.text(it.name, nx, ny + (Math.abs(s) < 0.35 ? (c > 0 ? -0.4 : 0.4) : 0), { size, align: s > 0.35 ? 'left' : s < -0.35 ? 'right' : 'center' });
      a += it.angle;
    }
  }
  const TOTALS = [18, 20, 24, 30, 36, 40, 45, 60, 72, 90, 120, 180]; // factors of 360
  const CTX = [
    { what: (T) => `how ${T} pupils travel to school`, cats: ['Walk', 'Car', 'Bus', 'Bike', 'Train'], verb: (c) => ({ Walk: 'walk', Car: 'come by car', Bus: 'come by bus', Bike: 'cycle', Train: 'come by train' })[c] },
    { what: (T) => `the favourite sports of ${T} pupils`, cats: ['Football', 'Netball', 'Swimming', 'Tennis', 'Rugby'], verb: (c) => 'chose ' + c.toLowerCase() },
    { what: (T) => `the favourite fruit of ${T} pupils`, cats: ['Apple', 'Banana', 'Orange', 'Grapes', 'Mango'], verb: (c) => 'chose ' + c.toLowerCase() },
    { what: (T) => `the favourite colours of ${T} pupils`, cats: ['Red', 'Blue', 'Green', 'Yellow', 'Purple'], verb: (c) => 'chose ' + c.toLowerCase() },
  ];
  /** k categories, all different, with whole-number angles from 40° to 180°; null if this draw does not work */
  function pieData(r, k, totals = TOTALS, ctx = r.pick(CTX)) {
    const T = r.pick(totals), per = 360 / T, minF = Math.ceil(40 / per), f = [];
    let left = T;
    for (let i = 0; i < k - 1; i++) { const hi = Math.min(left - minF * (k - 1 - i), Math.floor(T * 0.45)); if (hi < minF) return null; const v = r.int(minF, hi); f.push(v); left -= v; }
    if (left < minF || left > T * 0.5) return null;
    f.push(left);
    if (new Set(f).size < k) return null;
    const names = r.shuffle(ctx.cats).slice(0, k);
    return { T, per, ctx, what: ctx.what(T), items: f.map((v, i) => ({ name: names[i], f: v, angle: v * per })) };
  }
  const chart = (D, hide) => ({ w: 84, h: 54, draw: (d) => pie(d, 42, 27, 20, D.items.map((it) => ({ name: it.name, angle: it.angle, label: it === hide ? '?' : it.angle + '°' }))),
    alt: `Pie chart. ${D.items.map((it) => `${it.name}: ${it === hide ? 'angle not given' : it.angle + '°'}`).join('. ')}.` });
  const shows = (D) => `The pie chart shows ${D.what}.`;
  const votes = (D) => D.items.map((it) => `${it.name} ${it.f}`).join(', ');
  const W2 = { 3: 'three', 4: 'four' };

  /* two classes, same angle for football */
  function classes(r) {
    const ang = r.pick([60, 90, 120, 180]), k = 360 / ang, size = () => k * r.int(Math.ceil(16 / k), Math.floor(32 / k)), a = size(), b = size(); if (Math.abs(a - b) < 4) return null;
    const one = (d, cx, t) => {
      const P = (deg) => [cx + 16 * Math.sin((deg * Math.PI) / 180), 27 - 16 * Math.cos((deg * Math.PI) / 180)], pts = [[cx, 27]];
      for (let g = 0; g <= ang; g += 3) pts.push(P(g));
      d.text(t, cx, 4, { size: 8, bold: true }); d.poly(pts, { fill: [205, 220, 250] }); pie(d, cx, 27, 16, [{ name: '', angle: ang, label: ang + '°' }, { name: '', angle: 360 - ang }]);
    };
    return { ang, k, a, b, diagram: { w: 84, h: 45, draw: (d) => { one(d, 21, `Class A: ${a} pupils`); one(d, 63, `Class B: ${b} pupils`); }, alt: `Two pie charts. Class A has ${a} pupils and Class B has ${b} pupils. In both charts the shaded sector for football is ${ang}°.` } };
  }

  /* ---------- 5.15.01 Reading pie charts ---------- */
  play('5.15.01', {
    quick: {
      'degrees-for-one': (r) => {
        const k = r.pick([3, 4]), D = pieData(r, k); if (!D || !differ(D.per, 360 / k, D.per / 2)) return null;
        return { q: `${shows(D)}\nHow many degrees stand for one pupil?`, a: `${D.per}°`, diagram: chart(D),
          x: [['divided-by-the-sectors', `${360 / k}°`, `This is 360 ÷ ${k}. There are ${k} sectors, but there are ${D.T} pupils.`], ['used-180', `${n(D.per / 2)}°`, 'This uses 180°. The angles at the centre of a circle add up to 360°.']],
          why: `360° ÷ ${D.T} pupils = ${D.per}° for one pupil.` };
      },
      'amount-from-an-angle': (r) => {
        const D = pieData(r, 3); if (!D) return null;
        const A = r.pick(D.items); if (D.per === 1 || !differ(A.f, D.per, A.angle)) return null;
        return { q: `${shows(D)}\nHow many pupils ${D.ctx.verb(A.name)}?`, a: String(A.f), diagram: chart(D),
          x: [['angle-is-the-amount', String(A.angle), `${A.angle}° is the angle, not the number of pupils. One pupil is ${D.per}°, not 1°.`], ['stopped-after-one-step', String(D.per), `${D.per}° is the angle for one pupil. Now divide ${A.angle} by ${D.per}.`]],
          why: `360 ÷ ${D.T} = ${D.per}° for one pupil. ${A.angle} ÷ ${D.per} = ${A.f}.` };
      },
      'missing-sector': (r) => {
        const D = pieData(r, 4); if (!D) return null;
        const H = r.pick(D.items), rest = D.items.filter((it) => it !== H), S = sum(rest.map((it) => it.angle)); if (!differ(H.f, H.angle, D.T - H.f)) return null;
        return { q: `${shows(D)}\nHow many pupils ${D.ctx.verb(H.name)}?`, a: String(H.f), diagram: chart(D, H),
          x: [['gave-the-angle', String(H.angle), `${H.angle}° is the missing angle. Divide it by ${D.per} to find the number of pupils.`], ['counted-the-other-sectors', String(D.T - H.f), `This is how many pupils are in the other three sectors.`]],
          why: `The missing angle is 360 − ${S} = ${H.angle}°. One pupil is ${D.per}°, and ${H.angle} ÷ ${D.per} = ${H.f}.` };
      },
      'fraction-of-the-total': (r) => {
        const k = r.pick([3, 4]), D = pieData(r, k); if (!D) return null;
        const A = r.pick(D.items); if (A.angle >= 180 || A.angle % 15 || A.angle * k === 360) return null;
        return { q: `${shows(D)}\nWhat fraction of the pupils ${D.ctx.verb(A.name)}?`, a: F.frac(A.angle, 360), diagram: chart(D),
          x: [['one-over-the-sectors', `{1|${k}}`, `There are ${k} sectors, but they are not the same size. Use the angle.`], ['used-180', F.frac(A.angle, 180), 'This is the angle out of 180. The whole circle is 360°.']],
          why: `The sector is ${A.angle}° out of 360°. {${A.angle}|360} = ${F.frac(A.angle, 360)}.` };
      },
      'find-the-total': (r) => {
        const T = r.pick([30, 36, 40, 45, 60, 72, 90, 120]), per = 360 / T, f = r.int(Math.ceil(30 / per), Math.floor(T * 0.45)), a = f * per; if (360 % f || !differ(T, 360 / f, T / 2) || T % 2) return null;
        return { q: `In a pie chart, ${f} people chose tea. The angle for tea is ${a}°.\nHow many people does the whole pie chart show?`, a: String(T),
          diagram: { w: 60, h: 46, draw: (d) => pie(d, 26, 23, 18, [{ name: 'Tea', angle: a, label: a + '°' }, { name: '', angle: 360 - a }]), alt: `Pie chart with one sector labelled Tea, ${a}°.` },
          x: [['divided-360-by-the-sector', String(360 / f), `This is 360 ÷ ${f}. First find the angle for one person: ${a} ÷ ${f}.`], ['used-180', String(T / 2), 'This uses 180° for the whole circle. The whole circle is 360°.']],
          why: `One person is ${a} ÷ ${f} = ${per}°. The whole circle is 360 ÷ ${per} = ${T} people.` };
      },
      'same-angle-two-classes': (r) => {
        const C = classes(r); if (!C) return null;
        const big = C.a > C.b ? 'Class A' : 'Class B', small = C.a > C.b ? 'Class B' : 'Class A';
        return { q: 'The pie charts show the favourite sports of two classes. The shaded sectors are football.\nIn which class did **more** pupils choose football?', a: big, diagram: C.diagram,
          x: [['same-angle-same-number', 'The same in both', 'The angles are the same, but the classes have different numbers of pupils.'], ['smaller-class', small, `The sector is the same fraction in both charts. The same fraction of a smaller class is fewer pupils.`]],
          why: `${C.ang}° is {1|${C.k}} of the circle. Class A: ${C.a} ÷ ${C.k} = ${C.a / C.k}. Class B: ${C.b} ÷ ${C.k} = ${C.b / C.k}.` };
      },
      'one-degree-is-more-than-one': (r) => {
        const m = r.pick([2, 3, 5]), T = 360 * m, a = r.int(5, 16) * 10; if (a % m) return null;
        const c = r.pick(['by train', 'by car', 'by bus']);
        return { q: `A pie chart shows how ${commas(T)} people travel to work. The angle for people who go ${c} is ${a}°.\nHow many people go ${c}?`, a: String(a * m),
          x: [['one-degree-is-one-person', String(a), `This counts 1° as 1 person. There are ${commas(T)} people but only 360°.`], ['divided-instead', String(a / m), `Each degree stands for ${m} people, so multiply by ${m}. Do not divide.`]],
          why: `${commas(T)} ÷ 360 = ${m}, so 1° stands for ${m} people. ${a} × ${m} = ${a * m}.` };
      },
    },
    spot: {
      'one-degree-is-one-pupil': (r) => {
        const D = pieData(r, 3); if (!D) return null; const A = r.pick(D.items); if (D.per === 1) return null;
        return { q: `${shows(D)}\nHow many pupils ${D.ctx.verb(A.name)}?`, diagram: chart(D), lines: [maybe(r, `The angle for ${A.name} is ${A.angle}°`), ['1° stands for 1 pupil'], `So ${A.angle}° is ${A.angle} pupils`], got: String(A.angle), a: String(A.f),
          why: `There are 360° but only ${D.T} pupils, so each pupil has more than 1°.`, fix: [`360 ÷ ${D.T} = ${D.per}° for one pupil`, `${A.angle} ÷ ${D.per} = ${A.f}`] };
      },
      'divided-by-the-sectors': (r) => {
        const k = r.pick([3, 4]), D = pieData(r, k); if (!D || D.per === 360 / k) return null;
        return { q: `${shows(D)}\nHow many degrees stand for one pupil?`, diagram: chart(D), lines: [maybe(r, 'The whole circle is 360°'), maybe(r, `There are ${k} sectors`), ['Degrees for one pupil = 360 ÷ number of sectors'], `360 ÷ ${k} = ${360 / k}, so ${360 / k}°`], got: `${360 / k}°`, a: `${D.per}°`,
          why: `Divide by the number of pupils, ${D.T}, not by the number of sectors.`, fix: [`360 ÷ ${D.T} = ${D.per}, so ${D.per}°`] };
      },
      'multiplied-instead': (r) => {
        const D = pieData(r, 3); if (!D) return null; const A = r.pick(D.items); if (A.angle * D.per >= 1000) return null;
        return { q: `${shows(D)}\nHow many pupils ${D.ctx.verb(A.name)}?`, diagram: chart(D), lines: [maybe(r, `The angle for ${A.name} is ${A.angle}°`), `360 ÷ ${D.T} = ${D.per}, so one pupil is ${D.per}°`, [`Number of pupils = ${A.angle} × ${D.per}`], `= ${A.angle * D.per}`], got: String(A.angle * D.per), a: String(A.f),
          why: `To see how many lots of ${D.per}° fit into ${A.angle}°, divide. ${A.angle * D.per} is more than all ${D.T} pupils.`, fix: [`${A.angle} ÷ ${D.per} = ${A.f}`] };
      },
      'subtraction-slip': (r) => {
        const D = pieData(r, 4, [36, 72, 180]); if (!D) return null;
        const H = r.pick(D.items), rest = D.items.filter((it) => it !== H), S = sum(rest.map((it) => it.angle)), w = H.angle + 10;
        return { q: `${shows(D)}\nHow many pupils ${D.ctx.verb(H.name)}?`, diagram: chart(D, H), lines: [maybe(r, `One pupil is 360 ÷ ${D.T} = ${D.per}°`), `${rest.map((it) => it.angle).join(' + ')} = ${S}`, [`360 − ${S} = ${w}`], `${w} ÷ ${D.per} = ${w / D.per}`], got: String(w / D.per), a: String(H.f),
          why: `The subtraction is 10 too big. Check: ${S} + ${w} = ${S + w}, not 360.`, fix: [`360 − ${S} = ${H.angle}`, `${H.angle} ÷ ${D.per} = ${H.f}`] };
      },
      'same-angle-same-number': (r) => {
        const C = classes(r); if (!C) return null;
        const big = C.a > C.b ? 'Class A' : 'Class B';
        return { q: 'The pie charts show the favourite sports of two classes. The shaded sectors are football.\nIn which class did more pupils choose football?', diagram: C.diagram, lines: [`Both football sectors are ${C.ang}°`, maybe(r, `${C.ang}° is {1|${C.k}} of a circle`), ['The same angle always means the same number'], 'Answer: the same in both'], got: 'the same in both', a: big,
          why: 'The same angle means the same fraction. The classes have different totals, so the numbers are different.', fix: [`Class A: ${C.a} ÷ ${C.k} = ${C.a / C.k}`, `Class B: ${C.b} ÷ ${C.k} = ${C.b / C.k}`, `Answer: ${big}`] };
      },
    },
  });

  /* ---------- 5.15.02 Drawing pie charts ---------- */
  const COL = { what: (T) => `the favourite colours of ${T} pupils`, cats: ['Red', 'Blue', 'Green', 'Pink'] };
  const small = (items, alt) => ({ w: 40, h: 32, alt, draw: (d) => pie(d, 20, 16, 10.5, items, 7.5) });
  const describe = (items) => items.map((it) => `${it.name} ${it.angle}°`).join(', ');
  play('5.15.02', {
    quick: {
      'degrees-for-one': (r) => {
        const k = r.pick([3, 4]), D = pieData(r, k, [18, 20, 24, 30, 36, 40, 45, 60]); if (!D || !differ(D.per, D.T, 360 / k)) return null;
        return { q: `Some pupils were asked a question. The answers were:\n${votes(D)}\nIn a pie chart, how many degrees stand for one pupil?`, a: `${D.per}°`,
          x: [['divided-by-the-sectors', `${360 / k}°`, `This is 360 ÷ ${k}, the number of sectors. Divide 360 by the number of pupils.`], ['gave-the-total', `${D.T}°`, `${D.T} is the number of pupils. Now divide 360 by ${D.T}.`]],
          why: `Total: ${D.items.map((it) => it.f).join(' + ')} = ${D.T}. Then 360 ÷ ${D.T} = ${D.per}.` };
      },
      'angle-for-a-sector': (r) => {
        const D = pieData(r, 4, [18, 20, 24, 30, 36, 40, 60, 90]); if (!D) return null;
        const A = r.pick(D.items); if (!differ(A.angle, A.f, 90, A.angle / 2)) return null;
        const z = r.pick([['equal-sectors', '90°', 'This makes all four sectors the same size. A bigger number needs a bigger angle.'], ['used-180', `${n(A.angle / 2)}°`, 'This shares out 180°. The angles in a pie chart add up to 360°.']]);
        return { q: `A pie chart will show ${D.what}:\n${votes(D)}\nWhat is the angle for ${A.name}?`, a: `${A.angle}°`,
          x: [['frequency-is-the-angle', `${A.f}°`, `${A.f} is the number of pupils. Multiply it by the degrees for one pupil.`], z],
          why: `One pupil is 360 ÷ ${D.T} = ${D.per}°. ${A.name}: ${A.f} × ${D.per} = ${A.angle}°.` };
      },
      'set-of-angles': (r) => {
        const k = r.pick([3, 4]), mk = (S) => { for (;;) { const v = [...Array(k - 1)].map(() => r.int(4, S / 15) * 5), l = S - sum(v); if (l >= 20 && l <= S / 2 && new Set([...v, l]).size === k) return r.shuffle([...v, l]); } };
        const near = r.pick([340, 350, 370, 380]), t = (v) => v.map((x) => x + '°').join(', '), A = mk(360), B = mk(180), C = mk(near);
        return { q: `Three pupils each work out the angles for a pie chart. Only one set can be right.\nWhich one?`, a: t(A), form: true,
          x: [['adds-to-180', t(B), 'These add up to 180°. The angles in a pie chart must add up to 360°.'], ['did-not-check-the-total', t(C), `These add up to ${near}°, not 360°. Always check the total before you draw.`]],
          why: `${A.join(' + ')} = 360. The angles in a pie chart add up to 360°.` };
      },
      'which-drawing': (r) => {
        const D = pieData(r, 3, [18, 20, 24, 30, 36, 40], COL); if (!D) return null;
        const s = D.items.slice().sort((x, y) => x.f - y.f); if (s[2].angle - s[0].angle < 60 || Math.min(...s.map((it) => it.angle)) < 45) return null;
        const swap = D.items.map((it) => (it === s[0] ? { name: it.name, angle: s[2].angle } : it === s[2] ? { name: it.name, angle: s[0].angle } : it)), eq = D.items.map((it) => ({ name: it.name, angle: 120 }));
        return { q: `The favourite colours of ${D.T} pupils:\n${votes(D)}\nWhich pie chart is right?`, a: describe(D.items), form: true, pics: [D.items, eq, swap].map((v) => small(v.map((it) => ({ name: it.name, angle: it.angle })), `Pie chart with sectors: ${describe(v)}.`)),
          x: [['equal-sectors', describe(eq), 'All the sectors are the same size here. A bigger number needs a bigger sector.'], ['labels-in-the-wrong-place', describe(swap), `${s[2].name} has the most pupils, so it needs the biggest sector. Here the biggest is ${s[0].name}.`]],
          why: `One pupil is 360 ÷ ${D.T} = ${D.per}°. The angles are ${describe(D.items)}.` };
      },
      'where-the-next-line-goes': (r) => {
        const a = r.int(8, 18) * 5, b = r.int(8, 24) * 5, t = a + b; if (a === b || t > 280 || !differ(t, b, 360 - t) || t === 180) return null;
        const P = (deg, R) => [26 + R * Math.sin((deg * Math.PI) / 180), 21 - R * Math.cos((deg * Math.PI) / 180)];
        return { q: `You draw a pie chart, going clockwise. You have drawn the first line and the Red sector.\nNext is Blue, with an angle of ${b}°. How far round from the **first line** is the end of the Blue sector?`, a: `${t}°`,
          diagram: { w: 74, h: 42, alt: `A circle with the first line going straight up, and a Red sector of ${a}° drawn clockwise from it.`, draw: (d) => { d.circle(26, 21, 17, { w: 0.4 }); d.line(26, 21, 26, 4, { w: 0.5, color: d.col }); const p = P(a, 17); d.line(26, 21, p[0], p[1], { w: 0.4 }); const m = P(a / 2, 10.5); d.text(a + '°', m[0], m[1], { size: 8 }); const q = P(a / 2, 19 + 1.6 * Math.abs(Math.cos((a / 360) * Math.PI))); d.text('Red', q[0], q[1], { size: 8, align: 'left' }); d.text('first line', 23.5, 2, { size: 8, align: 'right', color: d.col }); } },
          x: [['measured-from-the-first-line', `${b}°`, `This measures Blue from the first line. Measure it from the last line you drew.`], ['gave-what-is-left', `${360 - t}°`, 'This is the angle left over after Red and Blue.']],
          why: `Red takes ${a}°, and Blue starts where Red ends. ${a} + ${b} = ${t}.` };
      },
      'the-rest': (r) => {
        const D = pieData(r, 4, [18, 20, 24, 30, 36, 40, 60]); if (!D) return null;
        const [A, B, C, Z] = D.items; if (!differ(Z.f, Z.angle, 360 - Z.angle)) return null;
        return { q: `A pie chart will show ${D.what}:\n${[A, B, C].map((it) => `${it.name} ${it.f}`).join(', ')}, and the rest ${D.ctx.verb(Z.name)}.\nWhat is the angle for ${Z.name}?`, a: `${Z.angle}°`,
          x: [['frequency-is-the-angle', `${Z.f}°`, `${Z.f} is the number of pupils. Multiply it by the degrees for one pupil.`], ['angle-for-the-others', `${360 - Z.angle}°`, `This is the angle for the other three sectors together.`]],
          why: `${Z.name}: ${D.T} − ${D.T - Z.f} = ${Z.f} pupils. One pupil is 360 ÷ ${D.T} = ${D.per}°, and ${Z.f} × ${D.per} = ${Z.angle}°.` };
      },
    },
    spot: {
      'equal-sectors': (r) => {
        const k = r.pick([3, 4]), D = pieData(r, k, [18, 20, 24, 30, 36, 40, 60, 90]); if (!D) return null;
        const A = r.pick(D.items); if (A.angle === 360 / k) return null;
        return { q: `A pie chart will show ${D.what}:\n${votes(D)}\nWork out the angle for ${A.name}.`, lines: [maybe(r, `There are ${k} sectors`), [`All ${W2[k]} sectors have the same angle`], `360 ÷ ${k} = ${360 / k}`, `${A.name} = ${360 / k}°`], got: `${360 / k}°`, a: `${A.angle}°`,
          why: 'The numbers are different, so the angles are different. Find the degrees for one pupil first.', fix: [`360 ÷ ${D.T} = ${D.per}° for one pupil`, `${A.f} × ${D.per} = ${A.angle}, so ${A.angle}°`] };
      },
      'total-is-wrong': (r) => {
        const [T, W] = r.pick([[20, 30], [30, 20], [30, 40], [40, 30]]), D = pieData(r, 4, [T]); if (!D) return null;
        const A = r.pick(D.items), p = 360 / W;
        return { q: `Some pupils were asked a question. The answers were:\n${votes(D)}\nWork out the angle for ${A.name}.`, lines: [[`Total: ${D.items.map((it) => it.f).join(' + ')} = ${W}`], `360 ÷ ${W} = ${n(p)}, so one pupil is ${n(p)}°`, `${A.f} × ${n(p)} = ${n(A.f * p)}, so ${n(A.f * p)}°`], got: `${n(A.f * p)}°`, a: `${A.angle}°`,
          why: `The numbers add up to ${T}, not ${W}. Check the total before you divide.`, fix: [`360 ÷ ${T} = ${D.per}° for one pupil`, `${A.f} × ${D.per} = ${A.angle}, so ${A.angle}°`] };
      },
      'added-instead': (r) => {
        const D = pieData(r, 4, [18, 20, 24, 30, 36, 40, 60]); if (!D) return null; const A = r.pick(D.items); if (A.f + D.per === A.angle) return null;
        return { q: `A pie chart will show ${D.what}:\n${votes(D)}\nWork out the angle for ${A.name}.`, lines: [`360 ÷ ${D.T} = ${D.per}`, maybe(r, `So one pupil is ${D.per}°`), [`Angle for ${A.f} pupils = ${A.f} + ${D.per}`], `= ${A.f + D.per}°`], got: `${A.f + D.per}°`, a: `${A.angle}°`,
          why: `Each of the ${A.f} pupils needs ${D.per}°, so multiply.`, fix: [`${A.f} × ${D.per} = ${A.angle}, so ${A.angle}°`] };
      },
      'times-table-slip': (r) => {
        const D = pieData(r, 3, [18, 20, 24, 30, 36, 40]); if (!D) return null; const A = r.pick(D.items), w = A.angle + r.pick([10, -10]);
        return { q: `A pie chart will show ${D.what}:\n${votes(D)}\nWork out the angle for ${A.name}.`, lines: [maybe(r, 'The whole circle is 360°'), `360 ÷ ${D.T} = ${D.per}, so one pupil is ${D.per}°`, [`${A.name}: ${A.f} × ${D.per} = ${w}°`]], got: `${w}°`, a: `${A.angle}°`,
          why: `The multiplication is wrong. Work out all the angles and check that they add up to 360°.`, fix: [`${A.f} × ${D.per} = ${A.angle}, so ${A.angle}°`, `Check: ${D.items.map((it) => it.angle).join(' + ')} = 360`] };
      },
      'used-180': (r) => {
        const D = pieData(r, 4, [18, 20, 30, 36, 45, 60, 90]); if (!D) return null; const A = r.pick(D.items), p = 180 / D.T;
        return { q: `A pie chart will show ${D.what}:\n${votes(D)}\nWork out the angle for ${A.name}.`, lines: [['The angles in a pie chart add up to 180°'], `180 ÷ ${D.T} = ${p}, so one pupil is ${p}°`, `${A.f} × ${p} = ${A.f * p}, so ${A.f * p}°`], got: `${A.f * p}°`, a: `${A.angle}°`,
          why: 'The angles go all the way round the centre of the circle, so they add up to 360°.', fix: [`360 ÷ ${D.T} = ${D.per}° for one pupil`, `${A.f} × ${D.per} = ${A.angle}, so ${A.angle}°`] };
      },
    },
  });
})();
