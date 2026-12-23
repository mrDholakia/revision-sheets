/* Quick test and Spot the mistake · Year 7 · Unit 7.10 Pie Charts and Straight Line Graphs */
(function () {
  const { play, maybe, fmt: F } = RS;
  const n = F.n, b = F.b, M = F.MINUS;
  const FAINT = [205, 210, 218], SHADE = [214, 228, 252];
  const pt = (x, y) => `(${n(x)},\u00a0${n(y)})`; // never split over two lines
  const eqn = (m, c) => 'y = ' + F.expr([[m, 'x'], [c, '']]);
  const and = (l) => (l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1]);

  /* ---------- graph helpers ---------- */
  /** grid with equal scales. G: { x0, x1, y0, y1, u (mm per unit), step (between axis numbers) }. draw(d, X, Y) goes under the numbers. */
  const graph = (G, alt, draw) => {
    const u = G.u, step = G.step || 1, L = 5, T = 5, w = (G.x1 - G.x0) * u, h = (G.y1 - G.y0) * u;
    const X = (v) => L + (v - G.x0) * u, Y = (v) => T + (G.y1 - v) * u;
    return { w: L + w + 5, h: T + h + 2.5, alt, draw: (d) => {
      if (G.under) G.under(d, X, Y);
      for (let v = G.x0; v <= G.x1; v++) d.line(X(v), T, X(v), T + h, { color: FAINT, w: 0.15 });
      for (let v = G.y0; v <= G.y1; v++) d.line(L, Y(v), L + w, Y(v), { color: FAINT, w: 0.15 });
      d.line(L, Y(0), L + w, Y(0), { w: 0.4 }); d.line(X(0), T, X(0), T + h, { w: 0.4 });
      if (draw) draw(d, X, Y);
      const tag = (s, cx, cy) => { const wd = [...s].reduce((t, c) => t + (c === M ? 1.6 : 1.7), 0) + 0.2; d.poly([[cx - wd / 2, cy - 1.25], [cx + wd / 2, cy - 1.25], [cx + wd / 2, cy + 1.25], [cx - wd / 2, cy + 1.25]], { fill: [255, 255, 255], color: [255, 255, 255], w: 0.1 }); d.text(s, cx, cy, { size: 7.5 }); };
      for (let v = Math.ceil(G.x0 / step) * step; v <= G.x1; v += step) if (v) { d.line(X(v), Y(0), X(v), Y(0) + 0.8, { w: 0.3 }); tag(n(v), X(v), Y(0) + 2.4); }
      for (let v = Math.ceil(G.y0 / step) * step; v <= G.y1; v += step) if (v) { d.line(X(0) - 0.8, Y(v), X(0), Y(v), { w: 0.3 }); const s = n(v); tag(s, X(0) - 1.2 - s.length * 0.85, Y(v)); }
      d.text('x', L + w + 2.5, Y(0), { size: 9 }); d.text('y', X(0), T - 3, { size: 9 });
    } };
  };
  const BIG = { x0: -5, x1: 5, y0: -5, y1: 5, u: 4.6 }, SMALL = { x0: -5, x1: 5, y0: -5, y1: 5, u: 3.2, step: 2 };
  const vert = (G, a) => (d, X, Y) => d.line(X(a), Y(G.y0), X(a), Y(G.y1), { w: 0.6, color: d.col });
  const horiz = (G, c) => (d, X, Y) => d.line(X(G.x0), Y(c), X(G.x1), Y(c), { w: 0.6, color: d.col });
  /** the part of ax + by = c inside the grid, given as y = mx + c */
  const slope = (G, m, c) => (d, X, Y) => {
    const xa = (G.y0 - c) / m, xb = (G.y1 - c) / m, lo = Math.max(G.x0, Math.min(xa, xb)), hi = Math.min(G.x1, Math.max(xa, xb));
    d.line(X(lo), Y(m * lo + c), X(hi), Y(m * hi + c), { w: 0.6, color: d.col });
  };
  const cross = (d, x, y, s = 1) => { d.line(x - s, y - s, x + s, y + s, { w: 0.45 }); d.line(x - s, y + s, x + s, y - s, { w: 0.45 }); };

  /* ---------- pie chart helpers (as in content/y7-10.js) ---------- */
  const at = (cx, cy, deg, rr) => [cx + rr * Math.sin((deg * Math.PI) / 180), cy - rr * Math.cos((deg * Math.PI) / 180)];
  const pie = (items, extra) => ({ w: 78, h: 48, draw: (d) => {
    const cx = 39, cy = 24, R = 18; let a = 0; d.circle(cx, cy, R, { w: 0.4 });
    for (const it of items) {
      const mid = a + it.angle / 2, s = Math.sin((mid * Math.PI) / 180), c = Math.cos((mid * Math.PI) / 180), [px, py] = at(cx, cy, a, R), [lx, ly] = at(cx, cy, mid, R * 0.62), [nx, ny] = at(cx, cy, mid, R + 1.6 + 1.3 * Math.abs(Math.sin((2 * mid * Math.PI) / 180)));
      d.line(cx, cy, px, py, { w: 0.4 }); if (it.label) d.text(it.label, lx, ly, { size: 8 });
      d.text(it.name, nx, ny + (Math.abs(s) < 0.35 ? (c > 0 ? -1.6 : 1.6) : 0), { size: 8, align: s > 0.35 ? 'left' : s < -0.35 ? 'right' : 'center' });
      a += it.angle;
    }
    if (extra) extra(d, cx, cy);
  } });
  const smallPie = (items) => ({ w: 40, h: 40, draw: (d) => { let a = 0; d.circle(20, 20, 18.5, { w: 0.4 }); for (const it of items) { const [px, py] = at(20, 20, a, 18.5), [lx, ly] = at(20, 20, a + it.angle / 2, 12.5); d.line(20, 20, px, py, { w: 0.4 }); d.text(it.name, lx, ly, { size: 8 }); a += it.angle; } } });
  const TOTALS = [24, 30, 36, 40, 45, 60, 72, 90, 120, 180];
  const CTX = [
    { what: 'how {T} pupils travel to school', cats: ['Walk', 'Car', 'Bus', 'Bike', 'Train'], verb: (c) => ({ Walk: 'walk', Car: 'come by car', Bus: 'come by bus', Bike: 'cycle', Train: 'come by train' })[c] },
    { what: 'the favourite sports of {T} pupils', cats: ['Football', 'Netball', 'Hockey', 'Tennis', 'Rugby'], verb: (c) => 'chose ' + c.toLowerCase() },
    { what: 'the favourite fruit of {T} pupils', cats: ['Apple', 'Banana', 'Orange', 'Grape', 'Mango'], verb: (c) => 'chose ' + c.toLowerCase() },
  ];
  /** k categories with whole-number angles of at least 45° */
  const pieData = (r, k) => {
    for (;;) {
      const T = r.pick(TOTALS), per = 360 / T, minF = Math.ceil(45 / per), f = []; let left = T;
      for (let i = 0; i < k - 1; i++) { const hi = Math.min(left - minF * (k - 1 - i), Math.floor(T * 0.45)); if (hi < minF) break; const v = r.int(minF, hi); f.push(v); left -= v; }
      if (f.length !== k - 1 || left < minF || left > T * 0.5) continue; f.push(left); if (new Set(f).size < k) continue;
      const ctx = r.pick(CTX), names = r.shuffle(ctx.cats).slice(0, k), items = f.map((v, i) => ({ name: names[i], f: v, angle: v * per, label: v * per + '°' }));
      return { T, per, ctx, what: ctx.what.replace('{T}', T), items, say: (it) => ctx.verb(it.name) };
    }
  };
  const pieAlt = (items) => 'Pie chart. ' + items.map((it) => `${it.name}: ${it.label || 'angle not shown'}`).join(', ') + '.';
  const freqW = (ang, T, f) => { const s = F.frac(ang, 360), t = `{${ang}|360}`; return `${t} × ${T}${s === t ? '' : ` = ${s} × ${T}`} = ${f}`; };
  /** frequency table */
  const table = (items) => {
    const c0 = 20, cw = 16.5, rh = 7, W = c0 + cw * items.length;
    return { w: W + 2, h: 2 * rh + 2, alt: 'Frequency table. ' + items.map((it) => `${it.name}: ${it.f}`).join(', ') + '.', draw: (d) => {
      for (let i = 0; i < 3; i++) d.line(1, 1 + i * rh, 1 + W, 1 + i * rh); d.line(1, 1, 1, 1 + 2 * rh); for (let j = 0; j <= items.length; j++) d.line(1 + c0 + j * cw, 1, 1 + c0 + j * cw, 1 + 2 * rh);
      d.text('Type', 1 + c0 / 2, 1 + rh / 2, { size: 8.5, bold: true }); d.text('Pupils', 1 + c0 / 2, 1 + rh * 1.5, { size: 8.5, bold: true });
      items.forEach((it, j) => { d.text(it.name, 1 + c0 + (j + 0.5) * cw, 1 + rh / 2, { size: 8.5 }); d.text(String(it.f), 1 + c0 + (j + 0.5) * cw, 1 + rh * 1.5, { size: 8.5 }); });
    } };
  };

  /* ---------- calculator-on helpers ---------- */
  /** calculator display: at most 3 decimal places, cut off with … when the number carries on */
  const disp = (v) => { const t = Math.floor(v * 1000 + 1e-6) / 1000; return Math.abs(v - t) < 1e-7 ? n(F.round(t, 3)) : t.toFixed(3) + '…'; };
  /** the end of an explanation: nothing when the number already stops there */
  const near = (v, p, text) => (Math.abs(v * 10 ** p - Math.round(v * 10 ** p)) < 1e-6 ? '.' : `, which is ${text}.`);
  /** Quick test question from values: list = [tag, value, feedback, text (if not show(value))]. Picks how many wrong answers are below v first, so its rank varies. */
  const ask = (r, q, v, show, list, why, more) => {
    const ok = list.filter((w) => w && w[1] > 0 && show(w[1]) !== show(v)), lo = r.shuffle(ok.filter((w) => w[1] < v)), hi = r.shuffle(ok.filter((w) => w[1] > v));
    const ways = [0, 1, 2].filter((k) => k <= lo.length && 2 - k <= hi.length); if (!ways.length) return null;
    const k = r.pick(ways), x = lo.slice(0, k).concat(hi.slice(0, 2 - k)), far = (w) => Math.abs(Math.log(w[1] / v)) > 1.3, close = (a, c) => Math.abs(a - c) < 0.025 * Math.max(a, c);
    if (x.every(far) || close(x[0][1], v) || close(x[1][1], v) || close(x[0][1], x[1][1]) || Math.abs(x[0][1] + x[1][1] - 2 * v) < 0.02 * v || Math.abs(parseFloat(show(x[0][1])) + parseFloat(show(x[1][1])) - 2 * parseFloat(show(v))) < 1e-9) return null;
    return Object.assign({ q, a: show(v), calc: true, x: x.map(([t, w, f, s]) => [t, s || show(w), f]), why }, more);
  };
  const whole = (v) => String(Math.round(v)), degs = (v) => Math.round(v) + '°', NEAR = 'The angles are to the nearest degree.', LOOSE = 'Not drawn accurately.';
  /** totals that do not divide 360 */
  const TOTALS_C = [52, 55, 58, 62, 64, 65, 68, 70, 74, 76, 82, 85, 88, 95, 98, 104, 110, 112, 115, 125, 128, 130, 135, 140, 145, 155, 160, 165, 170];
  const tie = (v) => Math.abs(v - Math.floor(v) - 0.5) < 0.03; // too near a half to round safely
  /** as pieData, but with an awkward total. ang = the angle to the nearest degree (these still add up to 360); one pupil is more than 2°, so ang gives back exactly one whole f */
  const pieDataC = (r, k) => {
    for (;;) {
      const T = r.pick(TOTALS_C), per = 360 / T, minF = Math.ceil(42 / per), f = []; let left = T;
      for (let i = 0; i < k - 1; i++) { const hi = Math.min(left - minF * (k - 1 - i), Math.floor(T * 0.45)); if (hi < minF) break; const v = r.int(minF, hi); f.push(v); left -= v; }
      if (f.length !== k - 1 || left < minF || left > T * 0.47) continue; f.push(left);
      const an = f.map((v) => v * per); if (new Set(f).size < k || an.some(tie) || an.reduce((s, v) => s + Math.round(v), 0) !== 360) continue;
      const ctx = r.pick(CTX), names = r.shuffle(ctx.cats).slice(0, k), items = f.map((v, i) => ({ name: names[i], f: v, angle: an[i], ang: Math.round(an[i]), label: Math.round(an[i]) + '°' }));
      return { T, per, ctx, what: ctx.what.replace('{T}', T), items, say: (it) => ctx.verb(it.name) };
    }
  };
  const chart = (items) => Object.assign(pie(items), { alt: pieAlt(items) });
  /** the sectors pulled towards equal sizes, for "Not drawn accurately"; null if sector it would still look right */
  const loose = (items, it) => { const e = 360 / items.length, d = (v) => e + 0.4 * (v - e); return Math.abs(d(it.angle) - it.angle) < 6 ? null : chart(items.map((x) => Object.assign({}, x, { angle: d(x.angle) }))); };
  /** school method on a calculator: angle/360 × total */
  const freqC = (a, T) => `{${a}|360} × ${T} = ${disp((a * T) / 360)}`;
  /** wrong numbers of pupils for an angle a: every one is less than the total */
  const freqWrong = (a, T, k) => { const f1 = F.round(a / 360, 1), per = Math.round(360 / T); return [
    ['angle-as-frequency', a, `${a}° is the size of the angle, not the number of pupils.`], ['used-100', (a / 100) * T, `This uses {${a}|100}. A full circle is 360°, not 100°.`], ['used-180', (a / 180) * T, 'This uses 180° for the whole circle. A full circle is 360°.'],
    ['fraction-rounded-too-soon', f1 * T, `This rounds ${a} ÷ 360 to ${f1} first. Keep the full number on the calculator and round at the end.`], ['one-pupil-rounded-too-soon', a / per, `This rounds 360 ÷ ${T} to ${per} first. Round only at the end.`], !tie(T / k) && ['counted-sectors', T / k, `This shares ${T} equally between ${k} sectors, but the sectors are not all the same size.`],
  ].filter((w) => w && w[1] < T - 1); };
  /** the same choice at two schools with different totals */
  const twoSchools = (r) => {
    const s = r.pick(['football', 'netball', 'hockey', 'tennis', 'rugby']), one = () => { const T = r.pick(TOTALS_C), f = r.int(Math.ceil(T * 0.1), Math.floor(T * 0.45)), an = (f * 360) / T; return { T, f, a: Math.round(an), bad: tie(an) }; }, P = one(), Q = one();
    if (P.bad || Q.bad || Math.abs(P.T - Q.T) < 12 || Math.abs(P.a - Q.a) < 5 || Math.abs(P.f - Q.f) < 3) return null;
    return { s, P, Q, more: P.f > Q.f ? 'P' : 'Q', wide: P.a > Q.a ? 'P' : 'Q', q: `School P asked ${P.T} pupils and School Q asked ${Q.T} pupils to choose a sport. The angle for ${s} is ${P.a}° in School P’s pie chart and ${Q.a}° in School Q’s. ${NEAR}` };
  };

  /* ---------- 7.10.01 Reading a pie chart ---------- */
  play('7.10.01', {
    quick: {
      'frequency-from-angle': (r) => {
        const D = pieData(r, 3), A = r.pick(D.items); if (A.f === D.per) return null;
        return { q: `The pie chart shows ${D.what}.\nHow many pupils ${D.say(A)}?`, a: String(A.f), diagram: Object.assign(pie(D.items), { alt: pieAlt(D.items) }),
          x: [['angle-as-frequency', String(A.angle), `${A.angle}° is the size of the angle, not the number of pupils. The whole circle stands for ${D.T} pupils.`], ['angle-for-one', String(D.per), `One pupil has an angle of ${D.per}°. Now find how many of these fit into ${A.angle}°.`]],
          why: `${freqW(A.angle, D.T, A.f)}.` };
      },
      'missing-angle': (r) => {
        const D = pieData(r, 4), H = r.pick(D.items), its = D.items.map((it) => (it === H ? Object.assign({}, it, { label: '?' }) : it));
        return { q: `The pie chart shows ${D.what}.\nHow many pupils ${D.say(H)}?`, a: String(H.f), diagram: Object.assign(pie(its), { alt: pieAlt(its) }),
          x: [['angle-as-frequency', String(H.angle), `The missing angle is ${H.angle}°. This still needs changing into a number of pupils.`], ['found-the-others', String(D.T - H.f), 'This is the number of pupils in all the other sectors.']],
          why: `Missing angle: 360° − ${360 - H.angle}° = ${H.angle}°. Then ${freqW(H.angle, D.T, H.f)}.` };
      },
      'fraction': (r) => {
        const D = pieData(r, r.pick([3, 4])), A = r.pick(D.items), k = D.items.length; if (A.angle >= 180 || +F.frac(A.angle, 360).split('|')[1].slice(0, -1) > 24) return null;
        return { q: `The pie chart shows ${D.what}.\nWhat fraction of the pupils ${D.say(A)}?`, a: F.frac(A.angle, 360), diagram: Object.assign(pie(D.items), { alt: pieAlt(D.items) }),
          x: [['used-180', F.frac(A.angle, 180), 'This uses 180° for the whole circle. A full circle is 360°.'], ['counted-sectors', `{1|${k}}`, `This counts the sectors: 1 out of ${k}. The sectors are not all the same size.`]],
          why: `The whole circle is 360°, so the fraction is {${A.angle}|360} = ${F.frac(A.angle, 360)}.` };
      },
      'right-angle-sector': (r) => {
        const T = r.pick([24, 36, 48, 60, 72, 84, 96, 120]), ctx = r.pick(CTX), nm = r.shuffle(ctx.cats), a = r.int(105, 125), its = [{ name: nm[0], angle: 90 }, ...r.shuffle([{ name: nm[1], angle: a }, { name: nm[2], angle: 270 - a }])];
        return { q: `The pie chart shows ${ctx.what.replace('{T}', T)}.\nHow many pupils ${ctx.verb(nm[0])}?`, a: String(T / 4), diagram: Object.assign(pie(its, (d, x, y) => d.rightAngle(x, y, 0, 90, 3)), { alt: `Pie chart with 3 sectors. The ${nm[0]} sector has a right angle at the centre. The other sectors are ${nm[1]} and ${nm[2]}.` }),
          x: [['counted-sectors', String(T / 3), `This shares ${T} equally between 3 sectors, but the sectors are not all the same size.`], ['angle-as-frequency', '90', '90° is the size of the angle, not the number of pupils.']],
          why: `A right angle is 90°, which is {1|4} of 360°. {1|4} × ${T} = ${T / 4}.` };
      },
      'find-the-total': (r) => {
        const T = r.pick(TOTALS), per = 360 / T, f = r.int(3, 18), a = f * per; if (a < 30 || a > 180 || a % 5 || 360 % f || 360 / f === per) return null;
        return { q: `In a pie chart, ${f} pupils are shown by an angle of ${a}°.\nHow many pupils are there altogether?`, a: String(T),
          x: [['stopped-at-one-pupil', String(per), `One pupil has an angle of ${per}°. Now divide 360° by ${per}°.`], ['divided-360-by-frequency', String(360 / f), `This is 360 ÷ ${f}. First find the angle for one pupil: ${a}° ÷ ${f}.`]],
          why: `One pupil = ${a}° ÷ ${f} = ${per}°. Then 360° ÷ ${per}° = ${T}.` };
      },
      'same-angle-two-charts': (r) => {
        const k = r.pick([2, 3, 4, 6]), [p, q] = r.shuffle([4, 5, 6, 7, 8, 9, 10, 12, 15]).map((x) => x * k), ang = 360 / k, s = r.pick(['football', 'netball', 'hockey', 'tennis', 'rugby']), big = p > q ? 'P' : 'Q';
        return { q: `School P asked ${p} pupils to choose a sport. School Q asked ${q} pupils.\nIn both pie charts, the angle for ${s} is ${ang}°. What does this tell you?`, a: `More pupils chose ${s} at School ${big}`,
          x: [['same-angle-same-number', `The same number chose ${s} at each school`, `The angles are the same, so the fractions are the same. But {1|${k}} of ${p} is not the same as {1|${k}} of ${q}.`], ['cannot-tell', 'You cannot tell which school has more', 'You know the angle and the total for each school, so you can work out the numbers.']],
          why: `${ang}° is {1|${k}} of the circle. School P: ${p} ÷ ${k} = ${p / k}. School Q: ${q} ÷ ${k} = ${q / k}.` };
      },
    },
    spot: {
      'one-degree-one-pupil': (r) => {
        const D = pieData(r, 3), A = r.pick(D.items);
        return { q: `The pie chart shows ${D.what}. How many pupils ${D.say(A)}?`, diagram: Object.assign(pie(D.items), { alt: pieAlt(D.items) }),
          lines: [maybe(r, `The angle for ${A.name.toLowerCase()} is ${A.angle}°`), ['Each degree stands for one pupil'], `So ${A.angle} pupils ${D.say(A)}`], got: String(A.angle), a: String(A.f),
          why: `The whole circle is 360°, but there are only ${D.T} pupils. One degree is not one pupil.`, fix: [`One pupil = 360° ÷ ${D.T} = ${D.per}°`, `${A.angle}° ÷ ${D.per}° = ${A.f}, so ${A.f} pupils`] };
      },
      'used-180': (r) => {
        const D = pieData(r, 3), A = r.pick(D.items); if (A.angle >= 180 || +F.frac(A.angle, 180).split('|')[1].slice(0, -1) > 12) return null;
        return { q: `The pie chart shows ${D.what}. How many pupils ${D.say(A)}?`, diagram: Object.assign(pie(D.items), { alt: pieAlt(D.items) }),
          lines: [['The whole circle is 180°'], maybe(r, `The angle for ${A.name.toLowerCase()} is ${A.angle}°`), `Fraction = {${A.angle}|180} = ${F.frac(A.angle, 180)}`, `${F.frac(A.angle, 180)} × ${D.T} = ${2 * A.f}`], got: String(2 * A.f), a: String(A.f),
          why: 'A full circle is 360°. A straight line is 180°.', fix: [`Fraction = {${A.angle}|360} = ${F.frac(A.angle, 360)}`, freqW(A.angle, D.T, A.f)] };
      },
      'one-part-only': (r) => {
        const D = pieData(r, 3), A = r.pick(D.items), m = /^\{(\d+)\|(\d+)\}$/.exec(F.frac(A.angle, 360)), p = +m[1], q = +m[2]; if (p < 2 || q > 12 || F.frac(A.angle, 360) === `{${A.angle}|360}`) return null;
        return { q: `The pie chart shows ${D.what}. How many pupils ${D.say(A)}?`, diagram: Object.assign(pie(D.items), { alt: pieAlt(D.items) }),
          lines: [`Fraction = {${A.angle}|360}`, maybe(r, `{${A.angle}|360} = {${p}|${q}}`), [`{${p}|${q}} of ${D.T} = ${D.T} ÷ ${q}`], `${D.T} ÷ ${q} = ${D.T / q}, so ${D.T / q} pupils`], got: String(D.T / q), a: String(A.f),
          why: `${D.T} ÷ ${q} is only {1|${q}} of ${D.T}. Now multiply by ${p}.`, fix: [`{${p}|${q}} of ${D.T} = ${D.T} ÷ ${q} × ${p}`, `= ${A.f}, so ${A.f} pupils`] };
      },
      'forgot-to-multiply': (r) => {
        const k = r.pick([3, 4, 5, 6, 8, 9, 10, 12]), f = r.int(3, 15), ang = 360 / k; if (f === k) return null;
        return { q: `In a pie chart, ${f} pupils are shown by an angle of ${ang}°. How many pupils are there altogether?`, lines: ['The whole circle is 360°', `360° ÷ ${ang}° = ${k}`, maybe(r, `So ${k} of these angles fill the circle`), [`There are ${k} pupils altogether`]], got: String(k), a: String(k * f),
          why: `${k} is the number of equal sectors that fit in the circle. Each one stands for ${f} pupils.`, fix: [`${k} × ${f} = ${k * f}`, `There are ${k * f} pupils altogether`] };
      },
      'same-angle-same-number': (r) => {
        const k = r.pick([2, 3, 4, 6]), [p, q] = r.shuffle([4, 5, 6, 7, 8, 9, 10, 12, 15]).slice(0, 2).sort((x, y) => x - y).map((x) => x * k), ang = 360 / k, s = r.pick(['football', 'netball', 'hockey', 'tennis', 'rugby']);
        return { q: `School P asked ${p} pupils and School Q asked ${q} pupils. The angle for ${s} is ${ang}° in both pie charts. How many more pupils chose ${s} at School Q than at School P?`, lines: [maybe(r, `${ang}° is {1|${k}} of a circle`), [`The angles are equal, so the numbers of pupils are equal`], 'So 0 more pupils'], got: '0', a: String((q - p) / k),
          why: `Equal angles mean equal fractions. {1|${k}} of ${q} is more than {1|${k}} of ${p}.`, fix: [`School P: ${p} ÷ ${k} = ${p / k}`, `School Q: ${q} ÷ ${k} = ${q / k}`, `${q / k} − ${p / k} = ${(q - p) / k} more pupils`] };
      },
    },
    calc: {
      quick: {
        'frequency-from-angle-calc': (r) => {
          const D = pieDataC(r, 3), A = r.pick(D.items);
          return ask(r, `The pie chart shows ${D.what}. ${NEAR}\nHow many pupils ${D.say(A)}?`, A.f, whole, freqWrong(A.ang, D.T, 3), `${freqC(A.ang, D.T)}${near((A.ang * D.T) / 360, 0, A.f + ' to the nearest whole number')}`, { diagram: chart(D.items) });
        },
        'missing-angle-calc': (r) => {
          const D = pieDataC(r, 4), H = r.pick(D.items), pic = loose(D.items.map((it) => (it === H ? Object.assign({}, it, { label: '?' }) : it)), H); if (!pic) return null;
          return ask(r, `The pie chart shows ${D.what}. ${NEAR} ${LOOSE}\nHow many pupils ${D.say(H)}?`, H.f, whole, freqWrong(H.ang, D.T, 4).concat([['found-the-others', D.T - H.f, 'This is the number of pupils in all the other sectors.']]),
            `Missing angle: 360° − ${360 - H.ang}° = ${H.ang}°. Then ${freqC(H.ang, D.T)}${near((H.ang * D.T) / 360, 0, H.f + ' to the nearest whole number')}`, { diagram: pic });
        },
        'percentage-from-angle': (r) => {
          const k = r.pick([3, 4]), D = pieDataC(r, k), A = r.pick(D.items), a = A.ang, v = a / 3.6, pic = loose(D.items, A); if (!pic) return null;
          return ask(r, `The pie chart shows ${D.ctx.what.replace('{T}', 'some')}. ${LOOSE}\nWhat percentage of the pupils ${D.say(A)}? Give your answer to 1 decimal place.`, v, (x) => F.round(x, 1).toFixed(1) + '%', [
            a < 175 && ['used-180', 2 * v, 'This uses 180° for the whole circle. A full circle is 360°.'], a < 60 && ['divided-wrong-way', 360 / a, `This is 360 ÷ ${a}. Divide the angle by 360, then multiply by 100.`],
            ['one-percent-rounded-too-soon', a / 4, `This divides ${a} by 4. But 360 ÷ 100 is 3.6, not 4, so 1% of the circle is 3.6°.`], a < 100 && ['angle-as-percentage', a, `${a}° is the size of the angle. A full circle is 360°, not 100°, so ${a}° is not ${a}%.`], k === 3 && ['counted-sectors', 100 / k, `This is 100 ÷ ${k}, because there are ${k} sectors. The sectors are not all the same size.`],
            ['found-the-others', 100 - v, 'This is the percentage for all the other sectors.']],
          `${a} ÷ 360 × 100 = ${disp(v)}, which is ${F.round(v, 1).toFixed(1)}% to 1 decimal place.`, { diagram: pic });
        },
        'find-the-total-calc': (r) => {
          const T = r.pick([48, 50, 64, 75, 80, 96, 100, 125, 144, 150, 160, 200]), per = 360 / T, f = r.int(7, 48), a = F.round(f * per, 2), one = Math.round(per), cut = Math.floor(per), m = Math.round(360 / a); if (a < 25 || a > 170 || a % 1 === 0 || Math.abs(a - f * per) > 1e-9) return null;
          return ask(r, `In a pie chart, ${f} pupils are shown by an angle of ${n(a)}°.\nHow many pupils are there altogether?`, T, whole, [
            ['divided-360-by-frequency', 360 / f, `This is 360 ÷ ${f}. First find the angle for one pupil: ${n(a)}° ÷ ${f}.`], T % 2 === 0 && ['used-180', T / 2, 'This uses 180° for the whole circle. A full circle is 360°.'], ['used-100', (100 * f) / a, 'This uses 100° for the whole circle. A full circle is 360°.'],
            ['one-pupil-rounded-too-soon', 360 / one, `This rounds ${n(a)} ÷ ${f} to ${one} first. One pupil is ${n(F.round(per, 3))}°.`], cut !== one && ['one-pupil-decimal-cut-off', 360 / cut, `This uses ${cut}° for one pupil. But ${n(a)} ÷ ${f} = ${n(F.round(per, 3))}, so keep the decimal part.`], ['rounded-too-soon', m * f, `This rounds 360 ÷ ${n(a)} to ${m} first. Round only at the end.`]].filter((w) => w && w[1] > f + 1),
          `One pupil = ${n(a)}° ÷ ${f} = ${n(F.round(per, 3))}°. Then 360° ÷ ${n(F.round(per, 3))}° = ${T}.`);
        },
        'compare-two-schools': (r) => {
          const t = twoSchools(r); if (!t) return null; const { P, Q, s, wide } = t, o = r.pick([P, Q]), big = P.T > Q.T ? 'P' : 'Q', by = (S, v) => `School ${S}, by ${Math.round(v)} pupils`, dA = Math.abs(P.a - Q.a), dT = Math.abs(P.T - Q.T), one = Math.abs(Math.round((P.a * o.T) / 360) - Math.round((Q.a * o.T) / 360)); if (one < 2) return null;
          return ask(r, `${t.q}\nAt which school did more pupils choose ${s}, and by how many?`, Math.abs(P.f - Q.f), (v) => by(t.more, v), [
            ['compared-angles', dA, `${dA}° is the difference between the angles. Change each angle into a number of pupils first.`, by(wide, dA)], ['compared-totals', dT, `This is the difference between ${P.T} and ${Q.T}, the numbers of pupils asked.`, by(big, dT)],
            ['used-one-total', one, `This uses ${o.T} as the total for both schools. Each school has its own total.`, by(wide, one)]],
          `School P: ${freqC(P.a, P.T)}, so ${P.f} pupils. School Q: ${freqC(Q.a, Q.T)}, so ${Q.f} pupils.`);
        },
        'which-calculation-frequency': (r) => {
          const D = pieDataC(r, 3), A = r.pick(D.items), a = A.ang, T = D.T; if (a === T) return null;
          return { q: `A pie chart shows ${D.what}. The angle for ${A.name.toLowerCase()} is ${a}°.\nWhich calculation gives the number of pupils who ${D.say(A)}?`, a: `{${a}|360} × ${T}`,
            x: r.shuffle([['divided-wrong-way', `{360|${a}} × ${T}`, `{360|${a}} is more than 1, so this gives more than ${T} pupils.`], ['used-100', `{${a}|100} × ${T}`, 'This is out of 100. A full circle is 360°.'], ['swapped-total-and-angle', `{${a}|${T}} × 360`, `The angle is out of 360°, not out of ${T} pupils.`]]).slice(0, 2),
            why: `The fraction of the circle is {${a}|360}. Multiply it by the total, ${T}.` };
        },
      },
      spot: {
        'used-100': (r) => {
          const D = pieDataC(r, 3), A = r.pick(D.items), a = A.ang, w = (a * D.T) / 100; if (a >= 96 || tie(w) || Math.round(w) === A.f) return null;
          return { q: `The pie chart shows ${D.what}. ${NEAR} How many pupils ${D.say(A)}?`, calc: true, diagram: chart(D.items), lines: [maybe(r, `The angle for ${A.name.toLowerCase()} is ${a}°`), [`Fraction of the circle = {${a}|100}`], `{${a}|100} × ${D.T} = ${disp(w)}`, `So ${whole(w)} pupils ${D.say(A)}`], got: whole(w), a: String(A.f),
            why: 'A full circle is 360°, not 100°.', fix: [`Fraction of the circle = {${a}|360}`, `${freqC(a, D.T)}, so ${A.f} pupils`] };
        },
        'one-pupil-rounded-too-soon': (r) => {
          const D = pieDataC(r, 3), A = r.pick(D.items), a = A.ang, one = Math.round(D.per), w = a / one; if (tie(w) || Math.abs(Math.round(w) - A.f) < 2) return null;
          return { q: `The pie chart shows ${D.what}. ${NEAR} How many pupils ${D.say(A)}?`, calc: true, diagram: chart(D.items), lines: [maybe(r, `The angle for ${A.name.toLowerCase()} is ${a}°`), [`One pupil = 360° ÷ ${D.T} = ${one}°`], `${a} ÷ ${one} = ${disp(w)}`, `So ${whole(w)} pupils ${D.say(A)}`], got: whole(w), a: String(A.f),
            why: `360 ÷ ${D.T} is ${disp(D.per)}, not ${one}. Round only at the end.`, fix: [`${freqC(a, D.T)}`, `So ${A.f} pupils ${D.say(A)}`] };
        },
        'divided-wrong-way': (r) => {
          const D = pieDataC(r, r.pick([3, 4])), A = r.pick(D.items), a = A.ang, v = a / 3.6, w = 360 / a, p1 = (x) => F.round(x, 1).toFixed(1) + '%';
          return { q: `In a pie chart, the angle for ${A.name.toLowerCase()} is ${a}°. What percentage of the pupils ${D.say(A)}? Give the answer to 1 decimal place.`, calc: true, lines: [maybe(r, 'The angles in a pie chart add up to 360°'), maybe(r, `The angle for ${A.name.toLowerCase()} is ${a}°`), [`Percentage = 360 ÷ ${a}`], `360 ÷ ${a} = ${disp(w)}`, `Answer: ${p1(w)}`], got: p1(w), a: p1(v),
            why: `The division is the wrong way round. The fraction of the circle is {${a}|360}.`, fix: [`Percentage = ${a} ÷ 360 × 100 = ${disp(v)}`, `Answer: ${p1(v)}`] };
        },
        'used-the-others': (r) => {
          const D = pieDataC(r, 4), H = r.pick(D.items), pic = loose(D.items.map((it) => (it === H ? Object.assign({}, it, { label: '?' }) : it)), H), s = 360 - H.ang, w = (s * D.T) / 360; if (!pic || tie(w)) return null;
          return { q: `The pie chart shows ${D.what}. ${NEAR} ${LOOSE} How many pupils ${D.say(H)}?`, calc: true, diagram: pic, lines: [`${D.items.filter((it) => it !== H).map((it) => it.ang).join(' + ')} = ${s}`, [`The missing angle is ${s}°`], `{${s}|360} × ${D.T} = ${disp(w)}`, `So ${whole(w)} pupils ${D.say(H)}`], got: whole(w), a: String(H.f),
            why: `${s}° is the size of the other three sectors together. Take it away from 360°.`, fix: [`Missing angle = 360° − ${s}° = ${H.ang}°`, `${freqC(H.ang, D.T)}, so ${H.f} pupils`] };
        },
        'cut-off-the-decimal': (r) => {
          const D = pieDataC(r, 3), A = r.pick(D.items), a = A.ang, v = (a * D.T) / 360; if (v > A.f - 0.04) return null;
          return { q: `The pie chart shows ${D.what}. ${NEAR} How many pupils ${D.say(A)}?`, calc: true, diagram: chart(D.items), lines: [maybe(r, `The angle for ${A.name.toLowerCase()} is ${a}°`), `Fraction of the circle = {${a}|360}`, freqC(a, D.T), [`So ${A.f - 1} pupils ${D.say(A)}`]], got: String(A.f - 1), a: String(A.f),
            why: `The decimal part was cut off. ${disp(v)} is nearer to ${A.f} than to ${A.f - 1}.`, fix: [`${disp(v)} rounds to ${A.f}`, `So ${A.f} pupils ${D.say(A)}`] };
        },
        'bigger-angle-more-pupils': (r) => {
          const t = twoSchools(r); if (!t || t.wide === t.more) return null; const { P, Q, s, wide, more } = t, [hi, lo] = wide === 'P' ? [P.a, Q.a] : [Q.a, P.a];
          return { q: `${t.q} At which school did more pupils choose ${s}?`, calc: true, lines: [maybe(r, `${hi}° is bigger than ${lo}°`), ['A bigger angle always means more pupils'], `The bigger angle is at School ${wide}`, `Answer: School ${wide}`], got: `School ${wide}`, a: `School ${more}`,
            why: 'The angle shows a fraction of the pupils asked. The two schools did not ask the same number of pupils.', fix: [`School P: ${freqC(P.a, P.T)}, so ${P.f} pupils`, `School Q: ${freqC(Q.a, Q.T)}, so ${Q.f} pupils`, `Answer: School ${more}`] };
        },
      },
    },
  });

  /* ---------- 7.10.02 Drawing a pie chart ---------- */
  /** school method on a calculator: frequency/total × 360 */
  const angC = (f, T) => `{${n(f)}|${n(T)}} × 360 = ${disp((f * 360) / T)}`;
  /** wrong angles for f out of T; item = what one share of the circle stands for */
  const angleWrong = (f, T, same, item, show = n) => { const per = 360 / T, one = Math.round(per); return [
    ['frequency-as-angle', f, `${same}`], ['used-percentage', (100 * f) / T, 'This is the percentage. A full circle is 360°, not 100°.'], ['divided-360-by-frequency', 360 / f, `This is 360 ÷ ${n(f)}. Divide by the total, ${show(T)}.`], ['used-180', (180 * f) / T, 'This uses 180° for the whole circle. A full circle is 360°.'],
    one > 0 && ['one-rounded-too-soon', one * f, `This rounds the angle for ${item} to ${one}° first. It is ${disp(per)}°.`], ['compared-with-the-others', (360 * f) / (T - f), `This divides by ${show(T - f)}, which leaves out the ${show(f)}. Divide by the total, ${show(T)}.`],
  ].filter((w) => w && w[1] < 330); };
  const QC = (D, A) => `The table shows ${D.what}. Work out the angle for ${A.name.toLowerCase()} in a pie chart, to the nearest degree.`;
  const FIX = (D, A) => [`Total = ${D.T} pupils`, angC(A.f, D.T), `${A.name}: ${A.ang}°`];
  play('7.10.02', {
    quick: {
      'first-step': (r) => {
        const D = pieData(r, r.pick([3, 4])), A = D.items[0], k = D.items.length;
        return { q: `You want to draw a pie chart for this table.\nWhat should you work out first?`, diagram: table(D.items), a: 'The total number of pupils',
          x: [['shared-by-categories', `360° ÷ ${k}`, `This makes ${k} equal angles, but the numbers of pupils are not equal.`], ['frequency-as-angle', `An angle of ${A.f}° for ${A.name.toLowerCase()}`, `${A.f} is the number of pupils, not the angle.`]],
          why: `Find the total first: ${D.items.map((it) => it.f).join(' + ')} = ${D.T}. Then you can find the angle for one pupil.` };
      },
      'angle-for-one': (r) => {
        const D = pieData(r, r.pick([3, 4])), k = D.items.length;
        return { q: `The table shows ${D.what}.\nWhat angle stands for **one** pupil in a pie chart?`, diagram: table(D.items), a: `${n(D.per)}°`,
          x: [['shared-by-categories', `${360 / k}°`, `This is 360° ÷ ${k}, the number of groups. Divide by the number of pupils.`], Number.isInteger(180 / D.T) ? ['used-180', `${n(180 / D.T)}°`, 'This uses 180°. A full circle is 360°.'] : ['one-degree-each', '1°', `1° for each pupil would only use ${D.T}° of the circle. The ${D.T} pupils must share the whole 360°.`]],
          why: `There are ${D.T} pupils altogether: 360° ÷ ${D.T} = ${n(D.per)}°.` };
      },
      'angle-for-category': (r) => {
        const D = pieData(r, r.pick([3, 4])), A = r.pick(D.items), pc = (100 * A.f) / D.T, w = r.shuffle([[Number.isInteger(pc), 'used-percentage', `${pc}°`, `${A.name} is ${pc}% of the pupils. That is out of 100, but a circle is out of 360°.`], [360 % A.f === 0, 'divided-360-by-frequency', `${360 / A.f}°`, `This is 360° ÷ ${A.f}. Divide 360° by the total, then multiply by ${A.f}.`]]).find((x) => x[0]); if (!w) return null;
        return { q: `The table shows ${D.what}.\nWhat is the angle for ${A.name.toLowerCase()} in a pie chart?`, diagram: table(D.items), a: `${A.angle}°`,
          x: [['frequency-as-angle', `${A.f}°`, `${A.f} is the number of pupils. Multiply it by the angle for one pupil.`], w.slice(1)],
          why: `One pupil = 360° ÷ ${D.T} = ${D.per}°. ${A.name}: ${A.f} × ${D.per}° = ${A.angle}°.` };
      },
      'angles-do-not-fit': (r) => {
        const D = pieData(r, r.pick([3, 4])), e = r.pick([-20, -10, 10, 20]), i = r.int(0, D.items.length - 1), an = D.items.map((it, j) => it.angle + (i === j ? e : 0)), s = 360 + e;
        return { q: `${r.name()} works out these angles for a pie chart:\n${an.map((x) => x + '°').join(',  ')}\nWhat is the best thing to do next?`, a: 'Check the working for a mistake',
          x: [['did-not-check', 'Start drawing the pie chart', `The angles add up to ${s}°, so they will not fit the circle.`], ['changed-last-angle', `Make the last angle ${Math.abs(e)}° ${e < 0 ? 'bigger' : 'smaller'}`, 'This makes the total 360°, but the last angle may not be the wrong one.']],
          why: `${an.join('° + ')}° = ${s}°. The angles must add up to 360°, so one of them is wrong.` };
      },
      'where-to-measure': (r) => {
        const D = pieData(r, r.pick([3, 4])), [p, q] = D.items.map((x) => x.angle);
        return { q: `The angles for a pie chart are ${and(D.items.map((x) => x.angle + '°'))}.\nYou have drawn the ${p}° sector. Where do you measure the ${q}° angle from?`, a: 'The last line you drew',
          x: [['measured-from-start', 'The first line you drew', 'Then the new sector would lie on top of the first one.'], ['measured-from-anywhere', 'A new line anywhere in the circle', 'Then there would be a gap between the sectors, or they would overlap.']],
          why: 'Each sector starts where the one before it ends, so measure from the last line.' };
      },
      'which-pie-chart': (r) => {
        const D = pieData(r, 3), nm = r.shuffle(['Red', 'Blue', 'Pink', 'Gold']), its = D.items.map((it, i) => ({ name: nm[i], angle: it.angle, f: it.f })), srt = its.slice().sort((x, y) => x.angle - y.angle); if (srt[2].angle - srt[1].angle < 25 || srt[1].angle - srt[0].angle < 25) return null;
        const say = (l) => l.map((it) => `${it.name} ${it.angle}°`).join(', ');
        const sw = its.map((it) => (it === srt[0] ? { name: it.name, angle: srt[2].angle } : it === srt[2] ? { name: it.name, angle: srt[0].angle } : it));
        return { q: `${D.T} pupils chose a colour: ${its.map((it) => `${it.name} ${it.f}`).join(', ')}.\nWhich pie chart is correct?`, a: say(its), pics: [smallPie(its), smallPie(its.map((it) => ({ name: it.name, angle: 120 }))), smallPie(sw)],
          x: [['shared-by-categories', say(its.map((it) => ({ name: it.name, angle: 120 }))), 'The three sectors are equal, but the numbers of pupils are not.'], ['labels-swapped', say(sw), `${srt[2].name} has the most pupils, so it needs the biggest sector.`]],
          why: `One pupil = ${D.per}°, so the angles are ${its.map((it) => `${it.name} ${it.angle}°`).join(', ')}.` };
      },
    },
    spot: {
      'shared-by-categories': (r) => {
        const D = pieData(r, r.pick([3, 4])), A = r.pick(D.items), k = D.items.length; if (A.angle === 360 / k) return null;
        return { q: `The table shows ${D.what}. Work out the angle for ${A.name.toLowerCase()} in a pie chart.`, diagram: table(D.items), lines: [maybe(r, 'The angles add up to 360°'), [`There are ${k} groups, so each angle is 360° ÷ ${k}`], `360° ÷ ${k} = ${360 / k}°`, `${A.name}: ${360 / k}°`], got: `${360 / k}°`, a: `${A.angle}°`,
          why: 'The groups have different numbers of pupils, so the angles are not equal.', fix: [`One pupil = 360° ÷ ${D.T} = ${D.per}°`, `${A.name}: ${A.f} × ${D.per}° = ${A.angle}°`] };
      },
      'percentage-as-degrees': (r) => {
        const D = pieData(r, 3), A = r.pick(D.items), pc = (100 * A.f) / D.T; if (!Number.isInteger(pc) || pc < 12) return null;
        return { q: `The table shows ${D.what}. Work out the angle for ${A.name.toLowerCase()} in a pie chart.`, diagram: table(D.items), lines: [`Total = ${D.T} pupils`, `{${A.f}|${D.T}} = ${pc}%`, [`${pc}% of the circle is ${pc}°`]], got: `${pc}°`, a: `${A.angle}°`,
          why: `A full circle is 360°, not 100°. So ${pc}% of the circle is ${pc}% of 360°.`, fix: [`One pupil = 360° ÷ ${D.T} = ${D.per}°`, `${A.name}: ${A.f} × ${D.per}° = ${A.angle}°`] };
      },
      'divided-wrong-way': (r) => {
        const D = pieData(r, r.pick([3, 4])), A = r.pick(D.items), one = D.T / 360; if (![36, 72, 90, 180].includes(D.T)) return null;
        return { q: `The table shows ${D.what}. Work out the angle for ${A.name.toLowerCase()} in a pie chart.`, diagram: table(D.items), lines: [`Total = ${D.T} pupils`, [`One pupil = ${D.T} ÷ 360 = ${n(one)}°`], `${A.name}: ${A.f} × ${n(one)}° = ${n(F.round(A.f * one, 3))}°`], got: `${n(F.round(A.f * one, 3))}°`, a: `${A.angle}°`,
          why: `The division is the wrong way round. Share 360° between the ${D.T} pupils.`, fix: [`One pupil = 360° ÷ ${D.T} = ${D.per}°`, `${A.name}: ${A.f} × ${D.per}° = ${A.angle}°`] };
      },
      'frequency-as-angle': (r) => {
        const D = pieData(r, r.pick([3, 4])), A = r.pick(D.items);
        return { q: `The table shows ${D.what}. Work out the angle for ${A.name.toLowerCase()} in a pie chart.`, diagram: table(D.items), lines: [`Total = ${D.T} pupils`, `One pupil = 360° ÷ ${D.T} = ${D.per}°`, [`${A.f} pupils ${D.say(A)}, so the angle is ${A.f}°`]], got: `${A.f}°`, a: `${A.angle}°`,
          why: `Each pupil needs ${D.per}°, not 1°. Multiply ${A.f} by ${D.per}°.`, fix: [`${A.name}: ${A.f} × ${D.per}° = ${A.angle}°`] };
      },
      'last-angle': (r) => {
        const D = pieData(r, 3), [A, B, C] = D.items, s = A.angle + B.angle;
        return { q: `A pie chart has three sectors. ${A.name} is ${A.angle}° and ${B.name.toLowerCase()} is ${B.angle}°. Work out the angle for ${C.name.toLowerCase()}.`, lines: [maybe(r, 'The angles add up to 360°'), [`${C.name} = ${A.angle}° + ${B.angle}°`], maybe(r, `${A.angle} + ${B.angle} = ${s}`), `${C.name} = ${s}°`], got: `${s}°`, a: `${C.angle}°`,
          why: `${s}° is the size of the other two sectors together. Take it away from 360°.`, fix: [`${A.angle}° + ${B.angle}° = ${s}°`, `${C.name} = 360° − ${s}° = ${C.angle}°`] };
      },
    },
    calc: {
      quick: {
        'angle-for-one-calc': (r) => {
          const D = pieDataC(r, r.pick([3, 4])), T = D.T, [A, B] = r.shuffle(D.items);
          return ask(r, `The table shows ${D.what}.\nWhat angle stands for **one** pupil in a pie chart? Give your answer to 2 decimal places.`, D.per, (v) => F.round(v, 2).toFixed(2) + '°', [
            ['divided-wrong-way', T / 360, `This is ${T} ÷ 360. Share 360° between the ${T} pupils.`], ['used-100', 100 / T, 'This uses 100° for the whole circle. A full circle is 360°.'], ['used-180', 180 / T, 'This uses 180°. A full circle is 360°.'],
            ['used-one-frequency', 360 / A.f, `This divides by ${A.f}, the number for ${A.name.toLowerCase()}. Divide by the total.`], ['left-one-out', 360 / (T - B.f), `This divides by ${T - B.f}, which leaves out ${B.name.toLowerCase()}. Add all the numbers in the table.`]],
          `There are ${T} pupils altogether. 360° ÷ ${T} = ${disp(D.per)}°${near(D.per, 2, F.round(D.per, 2).toFixed(2) + '° to 2 decimal places')}`, { diagram: table(D.items) });
        },
        'angle-for-category-calc': (r) => {
          const D = pieDataC(r, r.pick([3, 4])), A = r.pick(D.items);
          return ask(r, `The table shows ${D.what}.\nWhat is the angle for ${A.name.toLowerCase()} in a pie chart, to the nearest degree?`, A.angle, degs, angleWrong(A.f, D.T, `${A.f} is the number of pupils, not the angle.`, 'one pupil'), `${angC(A.f, D.T)}${near(A.angle, 0, A.ang + '° to the nearest degree')}`, { diagram: table(D.items) });
        },
        'angle-from-percentage': (r) => {
          const p = r.int(112, 478) / 10, ctx = r.pick(CTX), c = r.pick(ctx.cats), v = p * 3.6; if (p % 1 === 0 || tie(v)) return null;
          return ask(r, `A pie chart shows ${ctx.what.replace('{T}', 'some')}. ${p}% of them ${ctx.verb(c)}.\nWhat is the angle for ${c.toLowerCase()}, to the nearest degree?`, v, degs, [
            ['percentage-as-degrees', p, `This changes ${p}% into degrees without working anything out. The whole circle is 360°, not 100°.`], ['used-180', p * 1.8, `This is ${p}% of 180°. A full circle is 360°.`], ['divided-wrong-way', 360 / p, `This is 360 ÷ ${p}. Find ${p}% **of** 360°.`],
            ['rounded-too-soon', p * 4, `This rounds 360 ÷ 100 to 4. It is 3.6, so 1% of the circle is 3.6°.`], ['found-the-others', 360 - v, 'This is the angle for all the other sectors together.']],
          `${p}% of 360° = ${p} ÷ 100 × 360 = ${disp(v)}${near(v, 0, degs(v) + ' to the nearest degree')}`);
        },
        'angle-from-money': (r) => {
          const T = r.int(620, 1980) / 10, f = r.int(120, 890) / 10, v = (f * 360) / T, m = (x) => '£' + x.toFixed(2), [who, what] = r.pick([['A school club', 'food'], ['A school play', 'costumes'], ['A class party', 'drinks'], ['A sports day', 'prizes']]); if (T % 1 === 0 || f % 1 === 0 || v < 35 || v > 165 || tie(v)) return null;
          return ask(r, `${who} costs ${m(T)} altogether. ${m(f)} of this is for ${what}.\nWhat is the angle for ${what} in a pie chart, to the nearest degree?`, v, degs, angleWrong(f, T, `${m(f)} is the amount of money, not the angle.`, '£1', m), `{${n(f)}|${n(T)}} × 360 = ${disp(v)}${near(v, 0, degs(v) + ' to the nearest degree')}`);
        },
        'which-angle-is-wrong': (r) => {
          const D = pieDataC(r, 3), [A, B, C] = r.shuffle(D.items), e = r.pick([-1, 1]) * r.int(8, 16), g = (it) => (it === A ? it.ang + e : it.ang), good = (it) => `${angC(it.f, D.T)}, so ${it.ang}° is correct.`;
          return { q: `The table shows ${D.what}. ${r.name()} works out these angles for a pie chart:\n${D.items.map((it) => `${it.name} ${g(it)}°`).join(',  ')}\nOne angle is wrong. Which one?`, calc: true, diagram: table(D.items), a: A.name,
            x: [['blamed-a-correct-angle', B.name, good(B)], ['blamed-another-correct-angle', C.name, good(C)]],
            why: `${angC(A.f, D.T)}, so ${A.name.toLowerCase()} should be ${A.ang}°, not ${g(A)}°.` };
        },
        'which-calculation-angle': (r) => {
          const D = pieDataC(r, r.pick([3, 4])), A = r.pick(D.items), f = A.f, T = D.T;
          return { q: `The table shows ${D.what}.\nWhich calculation gives the angle for ${A.name.toLowerCase()} in a pie chart?`, diagram: table(D.items), a: `{${f}|${T}} × 360`,
            x: r.shuffle([['divided-wrong-way', `{${T}|${f}} × 360`, `{${T}|${f}} is more than 1, so this gives more than 360°.`], ['used-100', `{${f}|${T}} × 100`, 'This gives the percentage. A full circle is 360°.'], ['swapped-total-and-angle', `{${f}|360} × ${T}`, `${f} is out of ${T} pupils, not out of 360.`]]).slice(0, 2),
            why: `${f} out of ${T} pupils is {${f}|${T}}. Multiply this by 360°.` };
        },
      },
      spot: {
        'divided-wrong-way-calc': (r) => {
          const D = pieDataC(r, r.pick([3, 4])), A = r.pick(D.items), w = (A.f * D.T) / 360; if (tie(w)) return null;
          return { q: QC(D, A), calc: true, diagram: table(D.items), lines: [maybe(r, `Total = ${D.T} pupils`), [`One pupil = ${D.T} ÷ 360 = ${disp(D.T / 360)}°`], `${A.f} × ${disp(D.T / 360)} = ${disp(w)}`, `${A.name}: ${degs(w)}`], got: degs(w), a: A.ang + '°',
            why: `The division is the wrong way round. Share 360° between the ${D.T} pupils.`, fix: FIX(D, A) };
        },
        'one-pupil-rounded-too-soon': (r) => {
          const D = pieDataC(r, r.pick([3, 4])), A = r.pick(D.items), one = Math.round(D.per), w = one * A.f; if (Math.abs(w - A.angle) < 5) return null;
          return { q: QC(D, A), calc: true, diagram: table(D.items), lines: [`Total = ${D.T} pupils`, [`One pupil = 360° ÷ ${D.T} = ${one}°`], maybe(r, `${A.f} pupils ${D.say(A)}`), `${A.name}: ${A.f} × ${one}° = ${w}°`], got: w + '°', a: A.ang + '°',
            why: `360 ÷ ${D.T} is ${disp(D.per)}, not ${one}. Round only at the end.`, fix: FIX(D, A) };
        },
        'percentage-as-degrees-calc': (r) => {
          const D = pieDataC(r, r.pick([3, 4])), A = r.pick(D.items), p = (100 * A.f) / D.T; if (tie(p)) return null;
          return { q: QC(D, A), calc: true, diagram: table(D.items), lines: [maybe(r, `Total = ${D.T} pupils`), `${A.f} ÷ ${D.T} × 100 = ${disp(p)}`, [`So the angle for ${A.name.toLowerCase()} is ${degs(p)}`]], got: degs(p), a: A.ang + '°',
            why: `This is the percentage. A full circle is 360°, not 100°, so multiply by 360.`, fix: FIX(D, A) };
        },
        'divided-by-frequency': (r) => {
          const D = pieDataC(r, r.pick([3, 4])), A = r.pick(D.items), w = 360 / A.f; if (tie(w) || Math.abs(w - A.angle) < 5) return null;
          return { q: QC(D, A), calc: true, diagram: table(D.items), lines: [`The whole circle is 360°`, maybe(r, `Total = ${D.T} pupils`), maybe(r, `${A.f} pupils ${D.say(A)}`), [`Angle for ${A.name.toLowerCase()} = 360° ÷ ${A.f}`], `360 ÷ ${A.f} = ${disp(w)}`, `${A.name}: ${degs(w)}`], got: degs(w), a: A.ang + '°',
            why: `Dividing by ${A.f} would share the circle between only ${A.f} pupils. There are ${D.T} pupils.`, fix: FIX(D, A) };
        },
        'used-180-calc': (r) => {
          const D = pieDataC(r, r.pick([3, 4])), A = r.pick(D.items), w = A.angle / 2; if (tie(w)) return null;
          return { q: QC(D, A), calc: true, diagram: table(D.items), lines: [['The angles in a pie chart add up to 180°'], maybe(r, `Total = ${D.T} pupils`), `{${A.f}|${D.T}} × 180 = ${disp(w)}`, `${A.name}: ${degs(w)}`], got: degs(w), a: A.ang + '°',
            why: 'A pie chart is a full circle, which is 360°. 180° is only half a circle.', fix: FIX(D, A) };
        },
      },
    },
  });

  /* ---------- 7.10.03 Horizontal and vertical lines ---------- */
  /** a line x = k (v true) or y = k, with its words */
  const straight = (v) => ({ eq: (k) => `${v ? 'x' : 'y'} = ${n(k)}`, other: (k) => `${v ? 'y' : 'x'} = ${n(k)}`, word: v ? 'vertical' : 'horizontal', not: v ? 'horizontal' : 'vertical', c: v ? 'x' : 'y', o: v ? 'y' : 'x', p: (k, t) => (v ? pt(k, t) : pt(t, k)), draw: (G, k) => (v ? vert(G, k) : horiz(G, k)), ax: v ? 'y-axis' : 'x-axis' });
  play('7.10.03', {
    quick: {
      'from-graph': (r) => {
        const v = r.chance(0.5), S = straight(v), k = r.pick([-4, -3, -2, 2, 3, 4]);
        return { q: 'What is the equation of this line?', diagram: graph(BIG, `A ${S.word} line on a grid with axes from −5 to 5. It crosses the ${v ? 'x' : 'y'}-axis at ${n(k)}.`, S.draw(BIG, k)), a: S.eq(k),
          x: [['swapped-x-and-y', S.other(k), `${S.other(k)} is a ${S.not} line. On this line, the ${S.c}-coordinate stays the same.`], ['wrong-side-of-axis', S.eq(-k), `Look at the axis again: the line crosses at ${n(k)}, not at ${n(-k)}.`]],
          why: `Every point on the line has ${S.c}-coordinate ${n(k)}, so the equation is ${S.eq(k)}.` };
      },
      'from-points': (r) => {
        const v = r.chance(0.5), S = straight(v), k = r.pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]), s = r.int(-3, 0), g = r.int(2, 3), ts = [s, s + g, s + 2 * g]; if (ts.includes(k)) return null;
        return { q: `A line goes through ${and(ts.map((t) => S.p(k, t)))}.\nWhat is its equation?`, a: S.eq(k),
          x: [['swapped-x-and-y', S.other(k), `The ${S.o}-coordinate changes. It is the ${S.c}-coordinate that is always ${n(k)}.`], ['made-it-slope', `y = ${n(k)}x`, 'This is a sloping line through (0, 0). One coordinate never changes here, so the line does not slope.']],
          why: `The ${S.c}-coordinate is always ${n(k)}. The line is ${S.word}, so it is ${S.eq(k)}.` };
      },
      'point-on-line': (r) => {
        const v = r.chance(0.5), S = straight(v), k = r.nz(-6, 6), t = r.nz(-6, 6), u = r.nz(-6, 6); if (Math.abs(k) === Math.abs(t) || u === t || Math.abs(u) === Math.abs(k)) return null;
        return { q: `Which point is on the line ${S.eq(k)}?`, a: S.p(k, t),
          x: [['swapped-coordinates', S.p(t, k), `This point has ${S.o} = ${n(k)}. The line needs ${S.c} = ${n(k)}.`], ['changed-the-sign', S.p(-k, u), `This point has ${S.c} = ${n(-k)}, not ${n(k)}.`]],
          why: `Every point on ${S.eq(k)} has ${S.c}-coordinate ${n(k)}. The ${S.o}-coordinate can be any number.` };
      },
      'which-graph': (r) => {
        const v = r.chance(0.5), S = straight(v), O = straight(!v), k = r.pick([-4, -3, -2, 2, 3, 4]);
        const g = (s, z) => graph(SMALL, `${s.word} line at ${n(z)}`, s.draw(SMALL, z));
        return { q: `Which graph shows the line ${S.eq(k)}?`, a: `${S.word} line at ${n(k)}`, pics: [g(S, k), g(O, k), g(S, -k)],
          x: [['horizontal-vertical-mix-up', `${O.word} line at ${n(k)}`, `This line is ${O.eq(k)}. The letter tells you which coordinate stays the same.`], ['wrong-side-of-axis', `${S.word} line at ${n(-k)}`, `This line is ${S.eq(-k)}. It is on the wrong side of zero.`]],
          why: `Every point has ${S.c}-coordinate ${n(k)}, so it is a ${S.word} line that crosses the ${S.c}-axis at ${n(k)}.` };
      },
      'parallel-to-axis': (r) => {
        const v = r.chance(0.5), S = straight(v), k = r.pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]);
        return { q: `Which line is parallel to the ${S.ax}?`, a: S.eq(k),
          x: [['horizontal-vertical-mix-up', S.other(k), `${S.other(k)} is ${S.not}. It crosses the ${S.ax} at ${n(k)}, so it is not parallel to it.`], ['chose-sloping-line', `y = ${n(k)}x`, 'This is a sloping line. It goes through (0, 0), so it crosses both axes.']],
          why: `The ${S.ax} is ${S.word}. Lines with equations ${S.c} = a number are ${S.word} too.` };
      },
      'moved-to-axis': (r) => {
        const v = r.chance(0.5), S = straight(v), k = r.nz(-8, 8), dir = v ? (k > 0 ? 'left' : 'right') : k > 0 ? 'down' : 'up'; if (Math.abs(k) < 2) return null;
        return { q: `The line ${S.eq(k)} is moved ${dir} by ${Math.abs(k)} squares.\nNow it is on top of the ${S.ax}. What is its equation now?`, a: S.eq(0),
          x: [['named-after-axis', S.other(0), `The ${S.ax} is where ${S.c} is 0, because it is ${S.word}.`], ['added-the-move', S.eq(2 * k), `The line moved towards zero, so ${Math.abs(k)} is not added on.`]],
          why: `Every point on the ${S.ax} has ${S.c}-coordinate 0, so its equation is ${S.eq(0)}.` };
      },
      'where-they-cross': (r) => {
        const a = r.nz(-7, 7), c = r.nz(-7, 7), sw = r.chance(0.5); if (a === c) return null;
        return { q: `Where do the lines ${sw ? `y = ${n(c)} and x = ${n(a)}` : `x = ${n(a)} and y = ${n(c)}`} cross?`, a: pt(a, c),
          x: [['swapped-coordinates', pt(c, a), 'The coordinates are the wrong way round. The x-coordinate comes first.'], ['wrote-crossing-on-axis', pt(a, 0), `This is where x = ${n(a)} crosses the x-axis. The point must also have y = ${n(c)}.`]],
          why: `On the first line, ${sw ? `y is ${n(c)}. On the second, x is ${n(a)}` : `x is ${n(a)}. On the second, y is ${n(c)}`}. So the point is ${pt(a, c)}.` };
      },
    },
    spot: {
      'wrong-direction': (r) => {
        const v = r.chance(0.5), S = straight(v), k = r.pick([-6, -5, -4, 4, 5, 6]), s = r.int(-2, 0), ts = [s, s + 2, s + 4]; if (ts.includes(k)) return null;
        return { q: `A line goes through ${and(ts.map((t) => S.p(k, t)))}. Write its equation.`, lines: [`The ${S.c}-coordinate is always ${n(k)}`, [`This means the line is ${S.not}`], `So the equation is ${S.other(k)}`], got: S.other(k), a: S.eq(k),
          why: `The ${S.o}-coordinate changes, so the line goes ${v ? 'up and down' : 'across'}. It is ${S.word}.`, fix: [`The line is ${S.word}`, `So the equation is ${S.eq(k)}`] };
      },
      'wrong-letter': (r) => {
        const v = r.chance(0.5), S = straight(v), k = r.pick([-4, -3, -2, 2, 3, 4]);
        return { q: 'Write the equation of this line.', diagram: graph(BIG, `A ${S.word} line on a grid with axes from −5 to 5. It crosses the ${v ? 'x' : 'y'}-axis at ${n(k)}.`, S.draw(BIG, k)), lines: [maybe(r, `The line is ${S.word}`), [`On ${v ? 'a vertical' : 'a horizontal'} line, ${S.o} stays the same`], `The line crosses the axis at ${n(k)}`, `So the equation is ${S.other(k)}`], got: S.other(k), a: S.eq(k),
          why: `On ${v ? 'a vertical' : 'a horizontal'} line, ${S.c} stays the same and ${S.o} changes.`, fix: [`Every point has ${S.c}-coordinate ${n(k)}`, `So the equation is ${S.eq(k)}`] };
      },
      'swapped-crossing-point': (r) => {
        const a = r.nz(-7, 7), c = r.nz(-7, 7); if (a === c) return null;
        return { q: `Where do the lines x = ${n(a)} and y = ${n(c)} cross?`, lines: [maybe(r, `One line is vertical and one is horizontal`), `The x-coordinate is ${n(a)}`, `The y-coordinate is ${n(c)}`, [`So they cross at ${pt(c, a)}`]], got: pt(c, a), a: pt(a, c),
          why: 'The coordinates are the wrong way round. Write the x-coordinate first.', fix: [`They cross at ${pt(a, c)}`] };
      },
      'checked-wrong-coordinate': (r) => {
        const v = r.chance(0.5), S = straight(v), k = r.nz(-6, 6), t = r.nz(-6, 6); if (k === t) return null; const P = S.p(t, k);
        return { q: `Is the point ${P} on the line ${S.eq(k)}?`, lines: [[`${S.eq(k)} means the ${v ? 'second' : 'first'} coordinate is ${n(k)}`], `The ${v ? 'second' : 'first'} coordinate of ${P} is ${n(k)}`, 'Yes, it is on the line'], got: 'Yes', a: 'No',
          why: `${S.c} is the ${v ? 'first' : 'second'} coordinate, so check that one.`, fix: [`${S.eq(k)} means the ${v ? 'first' : 'second'} coordinate is ${n(k)}`, `The ${v ? 'first' : 'second'} coordinate of ${P} is ${n(t)}`, 'No, it is not on the line'] };
      },
      'distance-across-zero': (r) => {
        const v = r.chance(0.5), S = straight(v), a = r.int(1, 5), c = r.int(2, 8); if (c <= a) return null;
        return { q: `How far apart are the lines ${S.eq(-a)} and ${S.eq(c)}?`, lines: [maybe(r, `Both lines are ${S.word}`), [`From ${n(-a)} to ${c} is ${c} − ${a} squares`], `${c} − ${a} = ${c - a}`, `They are ${c - a} ${c - a === 1 ? 'square' : 'squares'} apart`], got: String(c - a), a: String(c + a),
          why: `The lines are on different sides of zero. It is ${a} ${a === 1 ? 'square' : 'squares'} to zero, then ${c} more.`, fix: [`${c} − (${n(-a)}) = ${c} + ${a} = ${c + a}`, `They are ${c + a} squares apart`] };
      },
    },
  });

  /* ---------- 7.10.04 Plotting a straight line from coordinates ---------- */
  const by = (m) => `${m > 0 ? 'up' : 'down'} ${Math.abs(m)}`;
  const go = (x, y) => [`${x > 0 ? 'right' : 'left'} ${Math.abs(x)}`, `${y > 0 ? 'up' : 'down'} ${Math.abs(y)}`];
  play('7.10.04', {
    quick: {
      'which-point': (r) => {
        const x = r.pick([-4, -3, -2, 2, 3, 4]), y = r.pick([-4, -3, -2, 2, 3, 4]); if (Math.abs(x) === Math.abs(y)) return null;
        const f = r.chance(0.5) ? [-x, y] : [x, -y], P = [[x, y], [y, x], f], L = r.shuffle(['A', 'B', 'C']); if (f[0] === y && f[1] === x) return null;
        return { q: `Which point is ${pt(x, y)}?`, diagram: graph(BIG, 'Three points A, B and C marked with crosses on a grid with axes from −5 to 5.', (d, X, Y) => P.forEach((p, i) => { cross(d, X(p[0]), Y(p[1])); d.text(L[i], X(p[0]) + (p[0] < 0 ? -2.7 : 2.7), Y(p[1]) - 1.8, { size: 9, bold: true }); })), a: `Point ${L[0]}`,
          x: [['swapped-coordinates', `Point ${L[1]}`, `This is ${pt(y, x)}. The first number is across, and the second is up or down.`], ['wrong-direction', `Point ${L[2]}`, `This is ${pt(...f)}. ${f[0] === x ? 'Positive is up and negative is down.' : 'Positive is right and negative is left.'}`]],
          why: `Start at (0, 0). Go ${go(x, y).join(', then ')}.` };
      },
      'another-point': (r) => {
        const m = r.pick([2, 3, -2, -3, 4]), c = r.int(-3, 6), k = r.int(4, 6), y = (x) => m * x + c;
        return { q: `A straight line goes through ${pt(0, y(0))}, ${pt(1, y(1))} and ${pt(2, y(2))}.\nWhich other point is on the line?`, a: pt(k, y(k)),
          x: [['one-step-only', pt(k, y(3)), `This goes on by only one step from ${pt(2, y(2))}. From x = 2 to x = ${k} is ${k - 2} steps.`], ['swapped-coordinates', pt(y(k), k), 'The coordinates are the wrong way round.']],
          why: `y goes ${by(m)} for each 1 across. ${k - 2} steps from ${pt(2, y(2))} gives ${pt(k, y(k))}.` };
      },
      'find-the-wrong-point': (r) => {
        const m = r.pick([1, 2, 3, -1, -2]), c = r.int(-3, 4), i = r.int(1, 3), e = r.pick([-2, -1, 1, 2]), xs = [-2, -1, 0, 1, 2], ys = xs.map((x) => m * x + c), bad = ys.map((y, j) => y + (i === j ? e : 0)), P = xs.map((x, j) => pt(x, bad[j]));
        return { q: `Four of these points are on one straight line:\n${P.join(',  ')}\nWhich point is not on the line?`, a: P[i],
          x: [['blamed-next-point', P[i + 1], `This point fits the pattern. The step before it looks wrong because the point ${P[i]} is wrong.`], ['blamed-point-before', P[i - 1], `This point fits the pattern. The step after it looks wrong because the point ${P[i]} is wrong.`]],
          why: `y should go ${by(m)} each time: ${ys.map((y) => n(y)).join(', ')}. So ${P[i]} should be ${pt(xs[i], ys[i])}.` };
      },
      'read-from-line': (r) => {
        const m = r.pick([1, 2, -1, -2]), c = r.pick([-3, -2, 1, 2, 3]), k = r.pick([-4, -3, -2, 1, 2, 3, 4]), y = m * k + c, inv = (k - c) / m; if (Math.abs(y) > 5 || !Number.isInteger(inv) || Math.abs(inv) > 5 || new Set([y, inv, c]).size < 3) return null;
        return { q: `Use the graph to find y when x = ${n(k)}.`, diagram: graph(BIG, `A straight line on a grid with axes from −5 to 5. It crosses the y-axis at ${n(c)} and goes through ${pt(1, m + c)}.`, slope(BIG, m, c)), a: `y = ${n(y)}`,
          x: [['read-wrong-way', `y = ${n(inv)}`, `This started at ${n(k)} on the y-axis. Start at ${n(k)} on the x-axis.`], ['read-the-crossing-point', `y = ${n(c)}`, `This is where the line crosses the y-axis, which is when x = 0.`]],
          why: `Go to ${n(k)} on the x-axis, then up or down to the line. The point is ${pt(k, y)}.` };
      },
      'one-point-out-of-line': (r) => {
        const m = r.pick([1, 2, 3, -1, -2]), c = r.int(-3, 4), i = r.int(1, 3), e = r.pick([-2, 2, 3]), P = [-1, 0, 1, 2, 3].map((x, j) => pt(x, m * x + c + (i === j ? e : 0)));
        return { q: `You work out five points for a straight line and plot them:\n${P.join(',  ')}\n${P[i]} is not in line with the others. What should you do?`, a: `Work out ${P[i]} again and check it`,
          x: [['joined-dot-to-dot', 'Join all five points in order with short lines', 'This makes a bent line. The points on a straight line must all be in line.'], ['drew-a-curve', 'Draw a smooth curve through all the points', 'The question says it is a straight line, so a curve must be wrong.']],
          why: `One point out of line means that point has a mistake. Correct it, then draw one ruled line.` };
      },
      'which-line': (r) => {
        const m = r.pick([2, -2, 2, -2, 3, -3]), c = r.pick([-3, -2, -1, 1, 2, 3]), xs = [-1, 0, 1], ys = xs.map((x) => m * x + c); if (ys.some((y) => Math.abs(y) > 5)) return null;
        const g = (mm, cc) => graph(SMALL, `line through ${mm === 1 / m ? `${pt(c, 0)} and ${pt(m + c, 1)}` : `${pt(0, cc)} and ${pt(1, mm + cc)}`}`, slope(SMALL, mm, cc));
        return { q: `Which line goes through ${and(xs.map((x, i) => pt(x, ys[i])))}?`, a: `line through ${pt(0, c)} and ${pt(1, m + c)}`, pics: [g(m, c), g(1 / m, -c / m), g(-m, c)],
          x: [['swapped-coordinates', `line through ${pt(c, 0)} and ${pt(m + c, 1)}`, 'The coordinates were plotted the wrong way round. Go across first, then up or down.'], ['slopes-wrong-way', `line through ${pt(0, c)} and ${pt(1, c - m)}`, `This line goes through ${pt(0, c)}, but it slopes the wrong way. The y values go ${m > 0 ? 'up' : 'down'} as x goes up.`]],
          why: `The line crosses the y-axis at ${n(c)}, and y goes ${by(m)} for each 1 across.` };
      },
    },
    spot: {
      'up-before-across': (r) => {
        const x = r.nz(-6, 6), y = r.nz(-6, 6); if (Math.abs(x) === Math.abs(y)) return null; const w = `${go(y, x)[1]}, ${go(y, x)[0]}`;
        return { q: `Start at (0, 0). How do you get to ${pt(x, y)}?`, lines: [['The first number tells you up or down'], `So go ${go(1, x)[1]}`, maybe(r, 'The other number tells you left or right'), `Answer: ${w}`], got: w, a: go(x, y).join(', '),
          why: 'The first number is the x-coordinate, which tells you left or right.', fix: [`The first number tells you left or right: ${go(x, y)[0]}`, `Answer: ${go(x, y).join(', ')}`] };
      },
      'added-the-steps': (r) => {
        const m = r.int(2, 5), c = r.int(-2, 6), k = r.int(4, 7), y = (x) => m * x + c, s = k - 2;
        return { q: `A straight line goes through ${pt(0, y(0))}, ${pt(1, y(1))} and ${pt(2, y(2))}. Find y when x = ${k}.`, lines: [`y goes up ${m} for each 1 across`, maybe(r, `From x = 2 to x = ${k} is ${s} steps`), [`${s} steps across means y goes up ${s}`], `${b(y(2))} + ${s} = ${y(2) + s}, so y = ${y(2) + s}`], got: String(y(2) + s), a: String(y(k)),
          why: `y goes up ${m} for **every** step, so ${s} steps is ${s} × ${m} = ${s * m}.`, fix: [`${s} × ${m} = ${s * m}`, `${b(y(2))} + ${s * m} = ${y(k)}, so y = ${y(k)}`] };
      },
      'lost-negative': (r) => {
        const m = -r.int(3, 7), c = r.int(7, 18), y = (x) => m * x + c, d = y(2); if (y(3) >= 0 || d < 1) return null;
        return { q: `A straight line goes through ${pt(0, y(0))}, ${pt(1, y(1))} and ${pt(2, y(2))}. Find y when x = 3.`, lines: [maybe(r, `x = 3 is 1 step after x = 2`), `y goes down ${-m} for each 1 across`, [`${d} − ${-m} = ${-y(3)}`], `So y = ${-y(3)}`], got: String(-y(3)), a: n(y(3)),
          why: `${d} − ${-m} goes below zero, so the answer is negative.`, fix: [`${d} − ${-m} = ${n(y(3))}`, `So y = ${n(y(3))}`] };
      },
      'did-not-check-the-step': (r) => {
        const m = r.pick([2, 3, 4]), c = r.int(-3, 4), i = r.int(1, 3), e = r.pick([-1, 1]), xs = [0, 1, 2, 3, 4], ys = xs.map((x) => m * x + c), w = ys.map((y, j) => y + (i === j ? e : 0));
        return { q: `One of these points is not on the same straight line as the others. Which one?\n${xs.map((x, j) => pt(x, w[j])).join(',  ')}`, lines: [maybe(r, `The y values are ${w.map((v) => n(v)).join(', ')}`), ['The y values go up by the same amount each time'], 'So none of the points is wrong'], got: 'none', a: pt(xs[i], w[i]),
          why: `Work out each step. y should go up ${m} each time, but near ${pt(xs[i], w[i])} it goes up ${w[i] - w[i - 1]} and then ${w[i + 1] - w[i]}.`, fix: [`y should go up ${m} each time: ${ys.map((v) => n(v)).join(', ')}`, `${pt(xs[i], w[i])} is wrong. It should be ${pt(xs[i], ys[i])}`] };
      },
      'started-on-wrong-axis': (r) => {
        const m = r.pick([1, 2, -1, -2]), c = r.pick([-3, -2, 1, 2, 3]), k = r.pick([-4, -3, -2, 1, 2, 3, 4]), y = m * k + c, inv = (k - c) / m; if (Math.abs(y) > 5 || !Number.isInteger(inv) || !inv || Math.abs(inv) > 5 || y === inv) return null;
        return { q: `Use the graph to find y when x = ${n(k)}.`, diagram: graph(BIG, `A straight line on a grid with axes from −5 to 5. It crosses the y-axis at ${n(c)} and goes through ${pt(1, m + c)}.`, slope(BIG, m, c)), lines: [[`x = ${n(k)} is at ${n(k)} on the y-axis`], `Go across to the line, then to the x-axis: ${n(inv)}`, `So y = ${n(inv)}`], got: n(inv), a: n(y),
          why: `x = ${n(k)} is on the x-axis. The y value is what you are trying to find.`, fix: [`Start at ${n(k)} on the x-axis`, `Go up or down to the line, then across to the y-axis: y = ${n(y)}`] };
      },
    },
  });

  /* ---------- 7.10.05 Tables of values for straight lines ---------- */
  /** a table of values: ys may contain '?' or '' */
  const values = (xs, ys) => ({ w: 11 + 9.5 * xs.length, h: 17, alt: `Table of values. ${xs.map((x, i) => `x = ${n(x)}, y = ${ys[i] === '?' ? 'missing' : ys[i] === '' ? 'blank' : n(ys[i])}`).join('; ')}.`, draw: (d) => {
    const c = 9.5, rh = 7.5, W = c * (xs.length + 1);
    for (let i = 0; i <= 2; i++) d.line(0.5, 1 + i * rh, 0.5 + W, 1 + i * rh, { w: 0.3 });
    for (let j = 0; j <= xs.length + 1; j++) d.line(0.5 + j * c, 1, 0.5 + j * c, 1 + 2 * rh, { w: 0.3 });
    d.text('x', 0.5 + c / 2, 1 + rh / 2, { size: 9, bold: true }); d.text('y', 0.5 + c / 2, 1 + 1.5 * rh, { size: 9, bold: true });
    xs.forEach((x, j) => { d.text(n(x), 0.5 + (j + 1.5) * c, 1 + rh / 2, { size: 9 }); if (ys[j] !== '') d.text(n(ys[j]), 0.5 + (j + 1.5) * c, 1 + 1.5 * rh, { size: 9, bold: ys[j] === '?' }); });
  } });
  const sub = (m, x, c) => `${m} × ${b(x)}${c ? ' ' + F.signed(c) : ''}`;
  play('7.10.05', {
    quick: {
      'positive-x': (r) => {
        const m = r.int(2, 5), c = r.int(1, 6), x = r.int(2, 6), y = m * x + c; if (m === x) return null;
        return { q: `${eqn(m, c)}\nFind y when x = ${x}.`, a: `y = ${y}`,
          x: [['added-first', `y = ${m * (x + c)}`, `This adds ${c} before multiplying. Multiply ${m} by ${x} first.`], r.chance(0.5) ? ['joined-the-digits', `y = ${10 * m + x + c}`, `${m}x means ${m} × x. When x = ${x} it is ${m * x}, not ${m}${x}.`] : ['added-instead-of-multiplying', `y = ${m + x + c}`, `${m}x means ${m} × x, not ${m} + x. When x = ${x} it is ${m * x}.`]],
          why: `${sub(m, x, c)} = ${m * x} + ${c} = ${y}.` };
      },
      'negative-x': (r) => {
        const m = r.int(2, 5), c = r.int(1, 9), x = -r.int(1, 4), y = m * x + c; if (m * -x === c) return null;
        return { q: `${eqn(m, c)}\nFind y when x = ${n(x)}.`, a: `y = ${n(y)}`,
          x: [['lost-the-minus', `y = ${n(m * -x + c)}`, `The minus sign was lost. ${m} × ${b(x)} = ${n(m * x)}, not ${m * -x}.`], ['made-it-all-negative', `y = ${n(m * x - c)}`, `${n(m * x)} + ${c} was worked out as ${n(m * x - c)}. Adding ${c} moves up the number line.`]],
          why: `${sub(m, x, c)} = ${n(m * x)} + ${c} = ${n(y)}.` };
      },
      'missing-from-table': (r) => {
        const m = r.int(2, 4), c = -r.int(1, 6), xs = [-2, -1, 0, 1, 2, 3], i = r.int(0, 1), ys = xs.map((x, j) => (j === i ? '?' : m * x + c)), x = xs[i], y = m * x + c;
        return { q: `The table is for the line ${eqn(m, c)}.\nWhat is the missing number?`, diagram: values(xs, ys), a: n(y),
          x: [['subtracted-wrong-way', n(m * x - c), `${n(m * x)} − ${-c} was worked out as ${n(m * x - c)}. Taking ${-c} away goes further below zero.`], ['lost-the-minus', n(m * -x + c), `This uses ${m} × ${-x}. It should be ${m} × ${b(x)}.`]],
          why: `${sub(m, x, c)} = ${n(m * x)} − ${-c} = ${n(y)}. Check: the y values go up ${m} each time.` };
      },
      'take-away-x-term': (r) => {
        const m = r.int(2, 4), c = r.int(3, 10), x = -r.int(1, 4);
        return { q: `y = ${c} − ${m}x\nFind y when x = ${n(x)}.`, a: `y = ${n(c - m * x)}`,
          x: [['lost-the-minus', `y = ${n(c + m * x)}`, `This takes away ${m * -x}. Taking away a negative number is the same as adding.`], ['subtracted-first', `y = ${n((c - m) * x)}`, `This works out ${c} − ${m} first. Multiply before you subtract.`]],
          why: `${c} − ${m} × ${b(x)} = ${c} − (${n(m * x)}) = ${c} + ${m * -x} = ${c - m * x}.` };
      },
      'x-is-zero': (r) => {
        const m = r.int(2, 6), c = r.nz(-6, 6); if (m + c === 0) return null;
        return { q: `${eqn(m, c)}\nFind y when x = 0.`, a: `y = ${n(c)}`,
          x: [['zero-times-number', `y = ${n(m + c)}`, `${m} × 0 is 0, not ${m}.`], ['zero-makes-all-zero', 'y = 0', `Only the ${m}x becomes 0. The ${n(c)} is still there.`]],
          why: `${m} × 0 ${F.signed(c)} = 0 ${F.signed(c)} = ${n(c)}.` };
      },
      'point-on-line': (r) => {
        const m = r.int(2, 4), c = r.int(1, 6), p = r.int(1, 6), q = r.int(1, 6), y = m * p + c; if (p === q || q === m && p === 1) return null;
        return { q: `Which point is on the line ${eqn(m, c)}?`, a: pt(p, y),
          x: [['swapped-coordinates', pt(y, p), `The coordinates are the wrong way round. Here x = ${y}, and ${m} × ${y} + ${c} is ${m * y + c}, not ${p}.`], ['forgot-to-add', pt(q, m * q), `${m} × ${q} = ${m * q}, but ${c} still needs adding.`]],
          why: `When x = ${p}, y = ${sub(m, p, c)} = ${y}.` };
      },
      'equation-from-table': (r) => {
        const m = r.int(2, 5), c = r.nz(-4, 6), xs = [0, 1, 2, 3, 4]; if (m === c || m + c === 0) return null;
        return { q: 'Which equation fits this table of values?', diagram: values(xs, xs.map((x) => m * x + c)), a: eqn(m, c),
          x: [['added-the-step', eqn(1, m), `y goes up ${m} each time, but that means ${m} × x, not x + ${m}.`], ['used-x-equals-1', eqn(m, m + c), `${n(m + c)} is the y value when x = 1. Use the y value when x = 0.`]],
          why: `y goes up ${m} each time, so it starts with ${m}x. When x = 0, y = ${n(c)}. So ${eqn(m, c)}.` };
      },
    },
    spot: {
      'lost-the-minus': (r) => {
        const m = r.int(2, 5), c = r.nz(-6, 9), x = -r.int(1, 5), g = m * -x + c;
        return { q: `${eqn(m, c)}. Find y when x = ${n(x)}.`, lines: [maybe(r, `y = ${sub(m, x, c)}`), [`${m} × ${b(x)} = ${m * -x}`], `${m * -x} ${F.signed(c)} = ${n(g)}`, maybe(r, `y = ${n(g)}`)], got: n(g), a: n(m * x + c),
          why: 'A positive number times a negative number gives a negative answer.', fix: [`${m} × ${b(x)} = ${n(m * x)}`, `y = ${n(m * x)} ${F.signed(c)} = ${n(m * x + c)}`] };
      },
      'made-it-all-negative': (r) => {
        const m = r.int(2, 5), c = r.int(1, 8), x = -r.int(1, 5), g = m * x - c; if (m * -x === c) return null;
        return { q: `${eqn(m, c)}. Find y when x = ${n(x)}.`, lines: [maybe(r, `y = ${sub(m, x, c)}`), `${m} × ${b(x)} = ${n(m * x)}`, [`${n(m * x)} + ${c} = ${n(g)}`], maybe(r, `So y = ${n(g)}`)], got: n(g), a: n(m * x + c),
          why: `${m * -x} and ${c} were added and the minus sign was kept. Start at ${n(m * x)} and go up ${c}.`, fix: [`${n(m * x)} + ${c} = ${n(m * x + c)}`, `So y = ${n(m * x + c)}`] };
      },
      'minus-a-negative': (r) => {
        const m = r.int(2, 4), c = r.int(2, 9), x = -r.int(1, 4), t = m * -x;
        return { q: `y = ${c} − ${m}x. Find y when x = ${n(x)}.`, lines: [maybe(r, `y = ${c} − ${m} × ${b(x)}`), `${m} × ${b(x)} = ${n(-t)}`, [`${c} − (${n(-t)}) = ${c} − ${t}`], `y = ${n(c - t)}`], got: n(c - t), a: n(c + t),
          why: 'Taking away a negative number is the same as adding.', fix: [`${c} − (${n(-t)}) = ${c} + ${t}`, `y = ${c + t}`] };
      },
      'joined-the-digits': (r) => {
        const m = r.int(2, 5), x = r.int(2, 9), c = r.nz(-8, 8), t = 10 * m + x;
        return { q: `${eqn(m, c)}. Find y when x = ${x}.`, lines: [[`When x = ${x}, ${m}x = ${t}`], `${t} ${F.signed(c)} = ${t + c}`, maybe(r, `So y = ${t + c}`)], got: String(t + c), a: n(m * x + c),
          why: `${m}x means ${m} × x. The digits are not put side by side.`, fix: [`${m}x = ${m} × ${x} = ${m * x}`, `y = ${m * x} ${F.signed(c)} = ${n(m * x + c)}`] };
      },
      'zero-times-number': (r) => {
        const m = r.int(2, 7), c = r.nz(-6, 8);
        return { q: `${eqn(m, c)}. Find y when x = 0.`, lines: [maybe(r, `y = ${sub(m, 0, c)}`), [`${m} × 0 = ${m}`], `${m} ${F.signed(c)} = ${n(m + c)}`, maybe(r, `y = ${n(m + c)}`)], got: n(m + c), a: n(c),
          why: `Any number times 0 is 0.`, fix: [`${m} × 0 = 0`, `y = 0 ${F.signed(c)} = ${n(c)}`] };
      },
    },
  });

  /* ---------- 7.10.06 Areas enclosed by straight lines ---------- */
  const sq = (v) => `${n(v)} square units`;
  /** grid for a shaded shape with the lines that make it */
  const shape = (x0, x1, y0, y1, pts, alt, lines) => {
    const u = Math.min(52 / (x1 - x0), 42 / (y1 - y0), 6), step = u < 2.6 ? 5 : u < 4.4 ? 2 : 1, G = { x0, x1, y0, y1, u, step };
    G.under = (d, X, Y) => d.poly(pts.map((p) => [X(p[0]), Y(p[1])]), { fill: SHADE, color: SHADE });
    return graph(G, alt, (d, X, Y) => lines(G).forEach((f) => f(d, X, Y)));
  };
  const lineC = (m, c) => `y = ${c} − ${F.term(m, 'x')}`;
  play('7.10.06', {
    quick: {
      'rectangle-with-axes': (r) => {
        const a = r.int(3, 8), c = r.int(2, 6); if (a === c) return null;
        return { q: `The lines x = ${a} and y = ${c} make a rectangle with the axes.\nWhat is its area?`, a: sq(a * c), diagram: shape(-1, 9, -1, 7, [[0, 0], [a, 0], [a, c], [0, c]], `Shaded rectangle between the axes, a vertical line at x = ${a} and a horizontal line at y = ${c}.`, (G) => [vert(G, a), horiz(G, c)]),
          x: [['found-perimeter', sq(2 * (a + c)), `This is the distance around the rectangle. For area, multiply ${a} by ${c}.`], ['halved-a-rectangle', sq((a * c) / 2), 'This halves the area. You only halve for a triangle.']],
          why: `The rectangle is ${a} wide and ${c} high: ${a} × ${c} = ${a * c}.` };
      },
      'rectangle-between-lines': (r) => {
        const neg = r.chance(0.5), a = neg ? -r.int(1, 3) : r.int(1, 3), c = r.int(5, 7), p = r.int(1, 2), q = r.int(4, 6), W = c - a, H = q - p, bad = (neg ? c + a : c) * (neg ? H : q);
        return { q: `The lines x = ${n(a)}, x = ${c}, y = ${p} and y = ${q} make a rectangle.\nWhat is its area?`, a: sq(W * H), diagram: shape(neg ? -4 : -1, 8, -1, 7, [[a, p], [c, p], [c, q], [a, q]], `Shaded rectangle between vertical lines at ${n(a)} and ${c} and horizontal lines at ${p} and ${q}.`, (G) => [vert(G, a), vert(G, c), horiz(G, p), horiz(G, q)]),
          x: [neg ? ['lost-negative-width', sq(bad), `The width is not ${c} − ${-a}. From ${n(a)} to ${c} is ${W}.`] : ['measured-from-zero', sq(bad), `This is ${c} × ${q}, which measures from the axes. The rectangle does not start at the axes.`], ['found-perimeter', sq(2 * (W + H)), 'This is the distance around the rectangle, not the area.']],
          why: `Width = ${c} − ${b(a)} = ${W} and height = ${q} − ${p} = ${H}. Area = ${W} × ${H} = ${W * H}.` };
      },
      'where-it-crosses': (r) => {
        const m = r.int(2, 4), k = r.int(2, 7), c = m * k; if (k === m) return null;
        return { q: `Where does the line ${lineC(m, c)} cross the x-axis?`, a: pt(k, 0),
          x: [['used-the-number', pt(c, 0), `When x = ${c}, y is ${c} − ${m * c} = ${n(c - m * c)}, not 0.`], ['wrong-axis', pt(0, c), 'This is where the line crosses the y-axis.']],
          why: `On the x-axis, y = 0. So ${c} − ${m}x = 0, which means ${m}x = ${c} and x = ${k}.` };
      },
      'triangle-with-axes': (r) => {
        const m = r.int(1, 5), k = r.int(3, 8), c = m * k, A = (k * c) / 2; if (c > 20 || A % 1 || (m === 1 && k < 5)) return null;
        return { q: `The line ${lineC(m, c)} makes a triangle with the axes.\nWhat is its area?`, a: sq(A), diagram: shape(-1, Math.max(k + 1, 5), -1, c + 1, [[0, 0], [k, 0], [0, c]], `Shaded triangle between the axes and a sloping line. The line crosses the axes at ${pt(k, 0)} and ${pt(0, c)}.`, (G) => [slope(G, -m, c)]),
          x: [['forgot-to-halve', sq(k * c), `This is ${k} × ${c}, the area of a rectangle. A triangle is half of that.`], ['added-the-sides', sq(k + c), 'The base and the height were added. Multiply them, then halve.']],
          why: `The triangle has base ${k} and height ${c}: {1|2} × ${k} × ${c} = ${n(A)}.` };
      },
      'length-of-base': (r) => {
        const c = r.int(1, 4), k = r.int(3, 6); if (k - c < 1) return null;
        return { q: `The line ${eqn(1, c)}, the line x = ${k} and the x-axis make a triangle.\nHow long is the base of the triangle, along the x-axis?`, a: `${k + c} units`, diagram: shape(-5, 7, -1, k + c + 1, [[-c, 0], [k, 0], [k, k + c]], `Shaded triangle. Its corners are ${pt(-c, 0)}, ${pt(k, 0)} and ${pt(k, k + c)}.`, (G) => [slope(G, 1, c), vert(G, k)]),
          x: [['lost-negative-width', `${k - c} ${k - c === 1 ? 'unit' : 'units'}`, `This is ${k} − ${c}. The base starts at −${c}, on the other side of zero.`], ['measured-from-zero', `${k} units`, `This starts at (0, 0), but the triangle starts at ${pt(-c, 0)}.`]],
          why: `The base goes from ${n(-c)} to ${k}: ${k} − (${n(-c)}) = ${k + c}.` };
      },
      'trapezium': (r) => {
        const c = r.int(1, 4), k = r.pick([2, 4, 6, 8]), H = k + c, A = ((c + H) * k) / 2; if (H > 10) return null;
        return { q: `The line ${eqn(1, c)}, the line x = ${k} and both axes make a trapezium.\nWhat is its area?`, a: sq(A), diagram: shape(-1, 9, -1, 11, [[0, 0], [k, 0], [k, H], [0, c]], `Shaded trapezium. Its corners are (0, 0), ${pt(k, 0)}, ${pt(k, H)} and ${pt(0, c)}.`, (G) => [slope(G, 1, c), vert(G, k)]),
          x: [['treated-as-triangle', sq((k * H) / 2), `This is {1|2} × ${k} × ${H}, the area of a triangle. The left side has a height of ${c}, not 0.`], ['treated-as-rectangle', sq(k * H), `This is ${k} × ${H}, the area of a rectangle. The top of this shape slopes.`]],
          why: `The parallel sides are ${c} and ${H}, and they are ${k} apart: {1|2} × (${c} + ${H}) × ${k} = ${A}.` };
      },
    },
    spot: {
      'forgot-to-halve': (r) => {
        const m = r.int(1, 4), k = r.int(3, 9), c = m * k, A = (k * c) / 2; if (A % 1 || c > 20) return null;
        return { q: `Find the area of the triangle made by the line ${lineC(m, c)} and the axes.`, lines: [`The corners are (0, 0), ${pt(k, 0)} and ${pt(0, c)}`, maybe(r, `Base = ${k} and height = ${c}`), [`Area of the triangle = ${k} × ${c}`], `= ${k * c} square units`], got: String(k * c), a: String(A),
          why: `${k} × ${c} is the area of a rectangle. The triangle is half of it.`, fix: [`Area = {1|2} × ${k} × ${c}`, `= ${n(A)} square units`] };
      },
      'wrong-x-crossing': (r) => {
        const m = r.int(2, 4), k = r.int(2, 6), c = m * k, A = (k * c) / 2; if (A % 1 || c % 2 || c > 20) return null;
        const l = r.shuffle([`It crosses the y-axis at ${pt(0, c)}`, [`It crosses the x-axis at ${pt(c, 0)}`]]);
        return { q: `Find the area of the triangle made by the line ${lineC(m, c)} and the axes.`, lines: [...l, `Area = {1|2} × ${c} × ${c}`, `= ${(c * c) / 2} square units`], got: String((c * c) / 2), a: String(A),
          why: `On the x-axis, y = 0. When x = ${c}, y is not 0.`, fix: [`${c} − ${m}x = 0, so x = ${k}. It crosses at ${pt(k, 0)}`, `Area = {1|2} × ${k} × ${c} = ${A} square units`] };
      },
      'lost-negative-base': (r) => {
        const c = r.int(1, 4), k = r.int(3, 7), s = k + c, A = (s * s) / 2, B = ((k - c) * s) / 2; if (A % 1 || B % 1 || k - c < 1) return null;
        return { q: `Find the area of the triangle made by the line ${eqn(1, c)}, the line x = ${k} and the x-axis.`, lines: [`The corners are ${pt(-c, 0)}, ${pt(k, 0)} and ${pt(k, s)}`, [`Base = ${k} − ${c} = ${k - c}`], `Height = ${s}`, `Area = {1|2} × ${k - c} × ${s} = ${B} square units`], got: String(B), a: String(A),
          why: `The base goes from ${n(-c)} to ${k}, which passes zero. That is ${c} + ${k}.`, fix: [`Base = ${k} − (${n(-c)}) = ${s}`, `Area = {1|2} × ${s} × ${s} = ${A} square units`] };
      },
      'measured-from-zero': (r) => {
        const a = r.int(1, 4), c = a + r.int(2, 5), p = r.int(1, 3), q = p + r.int(2, 5), W = c - a, H = q - p, i = r.chance(0.5);
        const l = i ? [[`Width = ${c}`], `Height = ${q} − ${p} = ${H}`] : [`Width = ${c} − ${a} = ${W}`, [`Height = ${q}`]], g = i ? c * H : W * q;
        return { q: `The lines x = ${a}, x = ${c}, y = ${p} and y = ${q} make a rectangle. Find its area.`, lines: [...l, `Area = ${i ? `${c} × ${H}` : `${W} × ${q}`} = ${g} square units`], got: String(g), a: String(W * H),
          why: i ? `The rectangle starts at x = ${a}, not at x = 0. So its width is not ${c}.` : `The rectangle starts at y = ${p}, not at y = 0. So its height is not ${q}.`, fix: [`Width = ${c} − ${a} = ${W} and height = ${q} − ${p} = ${H}`, `Area = ${W} × ${H} = ${W * H} square units`] };
      },
      'wrong-shape': (r) => {
        const c = r.int(1, 5), k = r.pick([2, 4, 6]), H = k + c, A = ((c + H) * k) / 2;
        return { q: `Find the area of the shape made by the line ${eqn(1, c)}, the line x = ${k} and both axes.`, diagram: shape(-1, 8, -1, 12, [[0, 0], [k, 0], [k, H], [0, c]], `Shaded shape with corners (0, 0), ${pt(k, 0)}, ${pt(k, H)} and ${pt(0, c)}.`, (G) => [slope(G, 1, c), vert(G, k)]),
          lines: [['The shape is a triangle'], maybe(r, `Base = ${k} and height = ${H}`), `Area = {1|2} × ${k} × ${H}`, `= ${(k * H) / 2} square units`], got: String((k * H) / 2), a: String(A),
          why: `The shape has 4 corners. The left side is ${c} high, so it is a trapezium.`, fix: ['The shape is a trapezium', `Area = {1|2} × (${c} + ${H}) × ${k} = ${A} square units`] };
      },
    },
  });
})();
