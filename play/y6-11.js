/* Quick test and Spot the mistake · Year 6 · Unit 6.11 Area and Perimeter */
(function () {
  const { play, maybe, fmt: F } = RS;
  const N = (v) => { const x = F.round(v, 4); return x >= 10000 ? F.n(x, { sep: true }).replace(/ /g, ',') : F.n(x); }, PI = 3.14, gcd = F.gcd; // school method: π ≈ 3.14
  const FILL = [226, 235, 250], SHADE = [200, 214, 236], INK = [30, 30, 30];
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  const lab = (d, s, x, y, o = {}) => d.text(s, x, y, Object.assign({ size: 8.5 }, o));
  /** two wrong answers from a list of real mistakes, all different from the right answer and from each other */
  const two = (r, a, list) => { const o = [], seen = [a]; for (const c of r.shuffle(list)) if (!seen.includes(c[1]) && o.length < 2) { o.push(c); seen.push(c[1]); } return o.length === 2 ? o : null; };
  /** two wrong answers from mistakes that give too little (lo) and too much (hi), so the right answer is sometimes the smallest, the middle or the biggest */
  const sides = (r, a, lo, hi) => { const t = r.pick(lo.length > 1 && hi.length > 1 ? [0, 1, 2] : hi.length > 1 ? [0, 1] : lo.length > 1 ? [1, 2] : [1]); return two(r, a, t === 0 ? hi : t === 2 ? lo : [r.pick(lo), r.pick(hi)]) || two(r, a, [...lo, ...hi]); };

  /* ---------- drawings, to scale unless they say not ---------- */
  /** trapezium with parallel sides a (top) and b (bottom), height h; the right-hand slanting side sticks out by ov and measures sl */
  const trap = (t, u) => {
    const s = Math.min(46 / t.b, 25 / t.h), x0 = 6, y0 = 6, L = (t.b - t.a - t.ov) * s, H = t.h * s, A = t.a * s, B = t.b * s;
    return { w: B + 20, h: H + 12, alt: `Trapezium. Parallel sides ${t.a} ${u} and ${t.b} ${u}, perpendicular height ${t.h} ${u}, slanting side ${t.sl} ${u}`, draw: (d) => {
      d.poly([[x0 + L, y0], [x0 + L + A, y0], [x0 + B, y0 + H], [x0, y0 + H]], { fill: FILL });
      d.line(x0 + L, y0, x0 + L, y0 + H, { dash: true, w: 0.3 }); d.rightAngle(x0 + L, y0 + H, 0, 90, 2.2);
      lab(d, `${t.a} ${u}`, x0 + L + A / 2, y0 - 2.8); lab(d, `${t.b} ${u}`, x0 + B / 2, y0 + H + 3.2);
      lab(d, `${t.h} ${u}`, x0 + L + 1.4, y0 + H / 2, { align: 'left' }); lab(d, `${t.sl} ${u}`, x0 + L + A + (t.ov * s) / 2 + 2, y0 + H / 2 - 1, { align: 'left' });
    } };
  };
  const newTrap = (r) => { const [ov, h, sl] = r.pick([[3, 4, 5], [6, 8, 10], [8, 6, 10], [4, 3, 5]]), a = r.int(4, 12), b = a + ov + r.int(1, 3); return (a + b) % 2 || b > 22 ? null : { a, b, h, ov, sl, m: (a + b) / 2 }; };
  /** the same shape turned: parallel sides a (left) and b (right) go up the page, w is along the bottom */
  const turned = (t, u) => {
    const s = Math.min(40 / t.w, 30 / t.b), x0 = 13, y0 = 4, W = t.w * s, y1 = y0 + t.b * s;
    return { w: W + 28, h: t.b * s + 11, alt: `Trapezium with two vertical parallel sides, ${t.a} ${u} and ${t.b} ${u}. The bottom is ${t.w} ${u} and meets them at right angles. The slanting top is ${t.sl} ${u}`, draw: (d) => {
      d.poly([[x0, y1 - t.a * s], [x0 + W, y0], [x0 + W, y1], [x0, y1]], { fill: FILL });
      d.rightAngle(x0, y1, 0, 90, 2.2); d.rightAngle(x0 + W, y1, 90, 180, 2.2);
      lab(d, `${t.a} ${u}`, x0 - 1.4, y1 - (t.a * s) / 2, { align: 'right' }); lab(d, `${t.b} ${u}`, x0 + W + 1.4, y1 - (t.b * s) / 2, { align: 'left' });
      lab(d, `${t.w} ${u}`, x0 + W / 2, y1 + 3.4); lab(d, `${t.sl} ${u}`, x0 + W / 2 - 2, y1 - ((t.a + t.b) / 2) * s - 3, { align: 'right' });
    } };
  };
  /** kite: vertical diagonal p, horizontal diagonal q; half = label only half of q */
  const kite = (p, q, u, half) => {
    const s = Math.min(50 / p, 44 / q), P = p * s, Q = q * s, cx = Q / 2 + 3, y0 = 2, m = y0 + P * 0.36;
    return { w: Q + 6, h: P + 4, alt: half ? `Kite. The up and down diagonal is ${p} ${u}. The other diagonal is cut into two equal parts, and one part is ${q / 2} ${u}` : `Kite with diagonals ${p} ${u} and ${q} ${u}`, draw: (d) => {
      d.poly([[cx, y0], [cx + Q / 2, m], [cx, y0 + P], [cx - Q / 2, m]], { fill: FILL });
      d.line(cx, y0, cx, y0 + P, { dash: true, w: 0.3 }); d.line(cx - Q / 2, m, cx + Q / 2, m, { dash: true, w: 0.3 }); d.rightAngle(cx, m, 0, 90, 2);
      lab(d, `${p} ${u}`, cx + 1.2, m + P * 0.17, { align: 'left' });
      if (half) { lab(d, `${q / 2} ${u}`, cx - Q / 4, m - 3.6); for (const x of [cx - Q / 4 - 2, cx + Q / 4]) d.line(x, m - 1.2, x, m + 1.2, { w: 0.35 }); }
    } };
  };
  /** rectangle with chosen labels, on purpose not the shape of l by w (the question says so), so the missing side cannot be judged by eye */
  const rect = (l, w, top, side, alt) => { const [W, H] = l / w > 1.6 ? [30, 23] : [42, 18]; return { w: W + 20, h: H + 8, alt, draw: (d) => { d.poly([[3, 6], [3 + W, 6], [3 + W, 6 + H], [3, 6 + H]], { fill: FILL }); lab(d, top, 3 + W / 2, 3); lab(d, side, 4.6 + W, 6 + H / 2, { align: 'left' }); } }; };

  /* ---------- 6.11.01 Area of trapeziums and kites ---------- */
  play('6.11.01', {
    quick: {
      'trapezium-area': (r) => {
        const t = newTrap(r), u = r.pick(['cm', 'm']); if (!t) return null; const { a, b, h, sl, m } = t, a0 = `${m * h} ${u}^2`;
        const x = sides(r, a0, [['used-one-parallel-side', `${a * h} ${u}^2`, `This is ${a} × ${h}. Use both parallel sides, ${a} and ${b}.`]], [['used-the-slanting-side', `${m * sl} ${u}^2`, `This uses the slanting side, ${sl} ${u}. The height must be perpendicular: ${h} ${u}.`], ['forgot-to-halve', `${2 * m * h} ${u}^2`, `This is ${a + b} × ${h}. You must halve the ${a + b} first.`]]); if (!x) return null;
        return { q: 'Find the area of this trapezium.', diagram: trap(t, u), a: a0, x, why: `(${a} + ${b}) ÷ 2 = ${m}. Then ${m} × ${h} = ${m * h}, so the area is ${a0}.` };
      },
      'turned-trapezium': (r) => {
        const [k, w, sl] = r.pick([[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10]]), a = r.int(3, 9), b = a + k, u = r.pick(['cm', 'm']); if (((a + b) * w) % 2) return null; const A = ((a + b) * w) / 2, a0 = `${A} ${u}^2`;
        const x = two(r, a0, [['used-the-slanting-side', `${N(((a + b) * sl) / 2)} ${u}^2`, `This uses the slanting side, ${sl} ${u}. The perpendicular distance between the parallel sides is ${w} ${u}.`], ...(((w + sl) * a) % 2 ? [] : [['chose-the-wrong-parallel-sides', `${((w + sl) * a) / 2} ${u}^2`, `This adds ${w} and ${sl}, but those sides are not parallel. The parallel sides are ${a} and ${b}.`]]), ['forgot-to-halve', `${(a + b) * w} ${u}^2`, `This is ${a + b} × ${w}. You must halve as well.`]]); if (!x) return null;
        return { q: 'Find the area of this trapezium.', diagram: turned({ a, b, w, sl }, u), a: a0, x, why: `The parallel sides go up the page: ${a} and ${b}. {${a} + ${b}|2} × ${w} = ${A}.` };
      },
      'which-calculation': (r) => {
        const t = newTrap(r); if (!t) return null; const { a, b, h, sl } = t, a0 = `{${a} + ${b}|2} × ${h}`;
        const x = two(r, a0, [['used-the-slanting-side', `{${a} + ${b}|2} × ${sl}`, `${sl} cm is the slanting side. Use the perpendicular height, ${h} cm.`], ['multiplied-the-parallel-sides', `{${a} × ${b}|2} × ${h}`, 'Add the parallel sides. Do not multiply them.'], ['forgot-to-halve', `(${a} + ${b}) × ${h}`, 'The parallel sides are added, but the total is not halved.']]);
        return { q: 'Which calculation gives the area of this trapezium?', diagram: trap(t, 'cm'), a: a0, x, why: `Add the parallel sides, halve, then multiply by the height: {${a} + ${b}|2} × ${h}.` };
      },
      'kite-area': (r) => {
        const p = r.int(4, 10) * 2, q = r.int(2, 7) * 2, u = r.pick(['cm', 'm']); if (q >= p || p > 2.6 * q) return null; const A = (p * q) / 2, a0 = `${A} ${u}^2`;
        const x = two(r, a0, [['forgot-to-halve', `${p * q} ${u}^2`, `This is ${p} × ${q}. That is the rectangle around the kite. The kite is half of it.`], ['halved-both-diagonals', `${A / 2} ${u}^2`, `This halves both diagonals. Halve only once.`], ['added-the-diagonals', `${p + q} ${u}^2`, `This adds the diagonals. Multiply them, then halve.`]]);
        return { q: `A kite has diagonals of ${p} ${u} and ${q} ${u}.\nFind its area.`, a: a0, x, why: `Half of one diagonal times the other: {1|2} × ${p} × ${q} = ${A}.` };
      },
      'half-a-diagonal': (r) => {
        const q = r.int(3, 9) * 2, p = r.int(q - 1, Math.floor(q * 1.4)); if (p % 2 || p === q) return null; const h = q / 2, A = (p * q) / 2;
        const x = sides(r, `${A} cm^2`, [['used-half-a-diagonal', `${(p * h) / 2} cm^2`, `${h} cm is only half of that diagonal. The whole diagonal is ${q} cm.`], ['added-the-diagonals', `${p + q} cm^2`, `This adds the diagonals, ${p} and ${q}. Multiply them, then halve.`]], [['forgot-to-halve', `${p * q} cm^2`, `The diagonals are ${p} and ${q}, but ${p} × ${q} must be halved.`]]); if (!x) return null;
        return { q: 'Find the area of this kite.', diagram: kite(p, q, 'cm', true), a: `${A} cm^2`, x, why: `The other diagonal is ${h} + ${h} = ${q} cm. {1|2} × ${p} × ${q} = ${A}.` };
      },
    },
    spot: {
      'used-the-slanting-side': (r) => {
        const t = newTrap(r); if (!t) return null; const { a, b, h, sl, m } = t;
        return { q: 'Find the area of this trapezium.', diagram: trap(t, 'cm'), lines: [[`The height is ${sl} cm`], `(${a} + ${b}) ÷ 2 = ${m}`, `Area = ${m} × ${sl}`, `Area = ${m * sl} cm^2`], got: `${m * sl} cm^2`, a: `${m * h} cm^2`,
          why: `${sl} cm is the slanting side. The height must be perpendicular to the parallel sides.`, fix: [`The height is ${h} cm`, `Area = ${m} × ${h} = ${m * h} cm^2`] };
      },
      'forgot-to-halve': (r) => {
        const t = newTrap(r); if (!t) return null; const { a, b, h, m } = t;
        return { q: 'Find the area of this trapezium.', diagram: trap(t, 'cm'), lines: [maybe(r, `The height is ${h} cm`), `${a} + ${b} = ${a + b}`, [`Area = ${a + b} × ${h}`], `Area = ${2 * m * h} cm^2`], got: `${2 * m * h} cm^2`, a: `${m * h} cm^2`,
          why: `The total of the parallel sides must be halved before you multiply by the height.`, fix: [`${a + b} ÷ 2 = ${m}`, `Area = ${m} × ${h} = ${m * h} cm^2`] };
      },
      'halved-one-side-only': (r) => {
        const a = r.int(2, 6) * 2, b = a + r.int(1, 5) * 2, h = r.int(3, 9), m = (a + b) / 2, w = a + b / 2;
        return { q: `A trapezium has parallel sides of ${a} cm and ${b} cm. Its height is ${h} cm. Find its area.`, lines: [`Area = {${a} + ${b}|2} × ${h}`, [`{${a} + ${b}|2} = ${a} + ${b / 2}`], `Area = ${w} × ${h}`, `Area = ${w * h} cm^2`], got: `${w * h} cm^2`, a: `${m * h} cm^2`,
          why: `Only the ${b} was halved. Add first, then halve the total.`, fix: [`{${a} + ${b}|2} = {${a + b}|2} = ${m}`, `Area = ${m} × ${h} = ${m * h} cm^2`] };
      },
      'kite-not-halved': (r) => {
        const p = r.int(4, 10) * 2, q = r.int(3, 9);
        return { q: `A kite has diagonals of ${p} cm and ${q} cm. Find its area.`, lines: r.chance(0.6) ? [['Area of a kite = diagonal × diagonal'], `Area = ${p} × ${q}`, `Area = ${p * q} cm^2`] : [`Multiply the diagonals: ${p} × ${q} = ${p * q}`, [`The kite fills the whole ${p} by ${q} rectangle`], `Area = ${p * q} cm^2`], got: `${p * q} cm^2`, a: `${(p * q) / 2} cm^2`,
          why: `${p} × ${q} is the area of the rectangle around the kite. The kite is half of it.`, fix: ['Area of a kite = {1|2} × diagonal × diagonal', `Area = {1|2} × ${p} × ${q} = ${(p * q) / 2} cm^2`] };
      },
      'wrong-units': (r) => {
        const t = newTrap(r); if (!t) return null; const { a, b, h, m } = t, u = r.pick(['cm', 'm']);
        return { q: `A trapezium has parallel sides of ${a} ${u} and ${b} ${u}. Its height is ${h} ${u}. Find its area.`, lines: [`(${a} + ${b}) ÷ 2 = ${m}`, `${m} × ${h} = ${m * h}`, [`Area = ${m * h} ${u}`]], got: `${m * h} ${u}`, a: `${m * h} ${u}^2`,
          why: `${u} is a unit of length. Area is measured in square units.`, fix: [`Area = ${m * h} ${u}^2`] };
      },
    },
  });

  /* ---------- 6.11.02 Missing sides from the area ---------- */
  /** parallelogram: base b, perpendicular height h, slanting side s. loose: on purpose not to scale (the question says so), so the base cannot be judged by eye */
  const para = (b, h, s, top, loose) => {
    const o = Math.sqrt(s * s - h * h), k = Math.min(42 / (b + o), 24 / h), [B, H, O] = loose ? [b / h < 2.2 ? 46 : 24, 16, 9] : [b * k, h * k, o * k], x0 = 14, y0 = 3;
    return { w: B + O + 20, h: H + 10, alt: `Parallelogram with perpendicular height ${h} cm and slanting side ${s} cm. The base is marked with a question mark`, draw: (d) => {
      d.poly([[x0 + O, y0], [x0 + O + B, y0], [x0 + B, y0 + H], [x0, y0 + H]], { fill: FILL });
      d.line(x0 + O, y0, x0 + O, y0 + H, { dash: true, w: 0.3 }); d.rightAngle(x0 + O, y0 + H, 0, 90, 2.2);
      lab(d, `${h} cm`, x0 + O + 1.4, y0 + H / 2, { align: 'left' }); lab(d, `${s} cm`, x0 + O / 2 - 2, y0 + H / 2 - 1, { align: 'right' }); lab(d, top, x0 + B / 2, y0 + H + 3.6);
    } };
  };
  const newPara = (r) => { const [h, s] = r.pick([[3, 4], [3, 5], [4, 5], [4, 6], [6, 8], [6, 9], [8, 10], [5, 6], [6, 10], [8, 12], [9, 12]]), b = (s / gcd(h, s)) * r.int(1, 4); return b < 6 || b > 20 || b < 1.5 * Math.sqrt(s * s - h * h) || b > 3.6 * h ? null : { h, s, b, A: b * h }; };
  play('6.11.02', {
    quick: {
      'rectangle-side': (r) => {
        const l = r.int(4, 12), w = r.int(2, l - 1), A = l * w;
        const x = two(r, `${w} cm`, [['subtracted', `${A - l} cm`, `This is ${A} − ${l}. Area is length × width, so divide.`], ...(A % 2 === 0 && A / 2 > l ? [['treated-area-as-perimeter', `${A / 2 - l} cm`, `This treats ${A} as the perimeter. ${A} cm^2 is the area.`]] : []), ...(w % 2 === 0 ? [['halved-as-well', `${w / 2} cm`, 'This halves the area first. Halving is for triangles, not rectangles.']] : [])]); if (!x) return null; // whole-number mistakes only, so the right answer is not the only whole number
        return { q: `This rectangle has an area of ${A} cm^2.\nFind the missing side.\nNot drawn accurately.`, diagram: rect(l, w, `${l} cm`, '?', `Rectangle with length ${l} cm and an unknown width`), a: `${w} cm`, x, why: `Width = area ÷ length = ${A} ÷ ${l} = ${w}. Check: ${l} × ${w} = ${A}.` };
      },
      'square-side': (r) => {
        const s = r.pick([6, 8, 10, 12, 20, 30]), A = s * s, u = r.pick(['cm', 'mm', 'm']); // even sides, so the wrong answers are whole numbers too
        return { q: `A square has an area of ${A} ${u}^2.\nHow long is each side?`, a: `${s} ${u}`,
          x: [['divided-by-4', `${A / 4} ${u}`, `Dividing by 4 works for the perimeter. For the area, find the number that multiplies by itself to make ${A}.`], ['halved', `${A / 2} ${u}`, `This is half of ${A}. The side is the square root, not half.`]],
          why: `${s} × ${s} = ${A}, so √${A} = ${s}.` };
      },
      'parallelogram-base': (r) => {
        const p = newPara(r); if (!p || p.b === p.s) return null; const { h, s, b, A } = p;
        const x = two(r, `${b} cm`, [['used-the-slanting-side', `${A / s} cm`, `This is ${A} ÷ ${s}. Do not use the slanting side. Use the perpendicular height, ${h} cm.`], ['doubled-as-well', `${2 * b} cm`, 'This doubles the area first. Doubling is for triangles, not parallelograms.'], ...(b % 2 === 0 ? [['halved-as-well', `${b / 2} cm`, 'This halves the area first. A parallelogram is base × height, with no halving.']] : [])]); if (!x) return null;
        return { q: `The area of this parallelogram is ${A} cm^2.\nHow long is its base?\nNot drawn accurately.`, diagram: para(b, h, s, '?', true), a: `${b} cm`, x, why: `Base = area ÷ perpendicular height = ${A} ÷ ${h} = ${b}.` };
      },
      'triangle-height': (r) => {
        const b = r.int(3, 12), h = r.int(1, 6) * 2, A = (b * h) / 2; if (h < 4) return null;
        const x = two(r, `${h} cm`, [['forgot-to-double', `${h / 2} cm`, `This is ${A} ÷ ${b}. A triangle is half of base × height, so double the area first.`], ['subtracted', `${2 * A - b} cm`, `The area was doubled to ${2 * A}, but then ${b} was subtracted. Divide by the base.`], ...(h % 4 === 0 ? [['halved-the-area', `${h / 4} cm`, `This halves the area. Double it to undo the half.`]] : [])]); if (!x) return null;
        return { q: `A triangle has an area of ${A} cm^2 and a base of ${b} cm.\nFind its perpendicular height.`, a: `${h} cm`, x, why: `Double the area: ${A} × 2 = ${2 * A}. Then ${2 * A} ÷ ${b} = ${h}.` };
      },
      'which-calculation': (r) => {
        const b = r.int(3, 12), h = r.int(2, 10), A = N((b * h) / 2), tri = r.chance(0.65), P = b * h; if (r.chance(0.3) && (b * h) % 2) return null;
        if (tri) return { q: `A triangle has an area of ${A} cm^2 and a base of ${b} cm.\nWhich calculation gives its perpendicular height?`, a: `${A} × 2 ÷ ${b}`, x: two(r, '', [['forgot-to-double', `${A} ÷ ${b}`, 'This would be right for a parallelogram. A triangle is half as big, so double the area first.'], ['halved-the-area', `${A} ÷ 2 ÷ ${b}`, 'The formula halves, so to go backwards you must double.'], ['used-the-area-as-the-height', `${b} × ${A} ÷ 2`, `This uses ${A} as if it were the height. ${A} cm^2 is the area.`]]), why: `{1|2} × ${b} × height = ${A}. Double the area first, then divide by the base.` };
        return { q: `A parallelogram has an area of ${P} cm^2 and a perpendicular height of ${h} cm.\nWhich calculation gives its base?`, a: `${P} ÷ ${h}`, x: two(r, '', [['doubled-as-well', `${P} × 2 ÷ ${h}`, 'Doubling is for triangles. A parallelogram is base × height.'], ['halved-as-well', `${P} ÷ 2 ÷ ${h}`, 'There is no halving in the area of a parallelogram.'], ['multiplied', `${P} × ${h}`, 'This multiplies again. To go backwards from the area, divide.']]), why: `Base × ${h} = ${P}, so base = ${P} ÷ ${h}.` };
      },
      'then-the-perimeter': (r) => {
        const w = r.int(2, 9), l = r.int(w + 1, 12), A = l * w, P = 2 * (l + w);
        const x = two(r, `${P} cm`, [['added-two-sides-only', `${l + w} cm`, `This is ${l} + ${w}. A rectangle has four sides, so double it.`], ['stopped-at-the-length', `${l} cm`, `${l} cm is the length. The question asks for the perimeter.`], ['gave-area-plus-side', `${2 * (A + w)} cm`, `This uses the area, ${A}, as if it were a side. Divide to find the length first.`]]); if (!x) return null;
        return { q: `A rectangle has an area of ${A} cm^2 and a width of ${w} cm.\nFind its **perimeter**.`, a: `${P} cm`, x, why: `Length = ${A} ÷ ${w} = ${l}. Perimeter = 2 × (${l} + ${w}) = ${P}.` };
      },
    },
    spot: {
      'forgot-to-double': (r) => {
        const b = r.int(3, 12), h = r.int(2, 6) * 2, A = (b * h) / 2;
        return { q: `A triangle has an area of ${A} cm^2 and a base of ${b} cm. Find its height.`, lines: [maybe(r, 'Area = {1|2} × base × height'), [`Height = ${A} ÷ ${b}`], `Height = ${h / 2} cm`], got: `${h / 2} cm`, a: `${h} cm`,
          why: `The triangle is only half of base × height. Double the area before you divide.`, fix: [`${A} × 2 = ${2 * A}`, `Height = ${2 * A} ÷ ${b} = ${h} cm`] };
      },
      'halved-instead-of-doubled': (r) => {
        const b = r.int(3, 10), k = r.int(1, 3), h = 4 * k, A = 2 * b * k;
        return { q: `A triangle has an area of ${A} cm^2 and a base of ${b} cm. Find its height, h.`, lines: [maybe(r, 'Area = {1|2} × base × height'), `{1|2} × ${b}h = ${A}`, [`${b}h = ${A / 2}`], `h = ${A / 2} ÷ ${b}`, `h = ${k} cm`], got: `h = ${k} cm`, a: `h = ${h} cm`,
          why: `To undo {1|2} ×, multiply both sides by 2. Here the ${A} was halved.`, fix: [`${b}h = ${2 * A}`, `h = ${2 * A} ÷ ${b}`, `h = ${h} cm`] };
      },
      'square-divided-by-4': (r) => {
        const s = r.pick([6, 8, 10, 12, 14, 16, 18, 20]), A = s * s, thing = r.pick(['square', 'square tile', 'square table mat']);
        return { q: `A ${thing} has an area of ${A} cm^2. How long is each side?`, lines: [maybe(r, 'A square has 4 equal sides'), [`So each side is ${A} ÷ 4`], `Side = ${A / 4} cm`], got: `${A / 4} cm`, a: `${s} cm`,
          why: `Dividing by 4 works for the perimeter. ${A} cm^2 is the area, which is side × side.`, fix: [`${s} × ${s} = ${A}`, `Side = ${s} cm`] };
      },
      'used-the-slanting-side': (r) => {
        const p = newPara(r); if (!p) return null; const { h, s, b, A } = p;
        return { q: `The area of this parallelogram is ${A} cm^2. Find its base.`, diagram: para(b, h, s, '?'), lines: r.chance(0.5) ? [[`The perpendicular height is ${s} cm`], `Base = ${A} ÷ ${s}`, `Base = ${A / s} cm`] : ['Base = area ÷ perpendicular height', [`Base = ${A} ÷ ${s}`], `Base = ${A / s} cm`], got: `${A / s} cm`, a: `${b} cm`,
          why: `${s} cm is the slanting side. The perpendicular height is ${h} cm.`, fix: [`Base = ${A} ÷ ${h}`, `Base = ${b} cm`] };
      },
      'added-two-sides-only': (r) => {
        const w = r.int(2, 9), l = r.int(w + 1, 12), A = l * w;
        return { q: `A rectangle has an area of ${A} cm^2 and a width of ${w} cm. Find its perimeter.`, lines: [`Length = ${A} ÷ ${w} = ${l} cm`, maybe(r, `Check: ${l} × ${w} = ${A}`), [`Perimeter = ${l} + ${w}`], `Perimeter = ${l + w} cm`], got: `${l + w} cm`, a: `${2 * (l + w)} cm`,
          why: 'Only two of the four sides were added.', fix: [`Perimeter = ${l} + ${w} + ${l} + ${w}`, `Perimeter = ${2 * (l + w)} cm`] };
      },
    },
  });

  /* ---------- 6.11.03 Area of borders ---------- */
  /** outer rectangle W by H, border b all round. */
  const border = (W, H, b, u) => {
    const s = Math.min(48 / W, 34 / H), x = 3, y = 6, w = W * s, h = H * s, k = b * s, iw = W - 2 * b, ih = H - 2 * b;
    return { w: w + 20, h: h + 8, alt: `A shaded border round a rectangle. The outside is ${W} ${u} by ${H} ${u}. The inside is ${iw} ${u} by ${ih} ${u}`, draw: (d) => {
      d.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], { fill: SHADE }); d.poly([[x + k, y + k], [x + w - k, y + k], [x + w - k, y + h - k], [x + k, y + h - k]], { fill: [255, 255, 255] });
      lab(d, `${W} ${u}`, x + w / 2, y - 3); lab(d, `${H} ${u}`, x + w + 1.5, y + h / 2, { align: 'left' });
      lab(d, `${iw} ${u}`, x + w / 2, y + k + 3); lab(d, `${ih} ${u}`, x + w - k - 1.4, y + h / 2 + 1, { align: 'right' });
    } };
  };
  const PATH = [['A rectangular lawn', 'A path'], ['A rectangular pond', 'A path'], ['A rectangular flower bed', 'A strip of gravel'], ['A rectangular swimming pool', 'A path']];
  /** inside size l by w with a border p: the outside is L by W */
  const newPath = (r) => { const l = r.int(5, 14), w = r.int(3, l - 1), p = r.int(1, 2), [thing, path] = r.pick(PATH); return { l, w, p, L: l + 2 * p, W: w + 2 * p, thing, path, A: (l + 2 * p) * (w + 2 * p) - l * w, q: `${thing} is ${l} m by ${w} m. ${path} ${p} m wide goes all the way round the outside.` }; };
  play('6.11.03', {
    quick: {
      'outside-size': (r) => {
        const { l, w, p, L, W, thing, path, q } = newPath(r);
        return { q: `${q}\nWhat is the size of the whole area, including the ${path.split(' ').slice(1).join(' ')}?`, a: `${L} m by ${W} m`,
          x: two(r, '', [['added-once', `${l + p} m by ${w + p} m`, `This adds ${p} m once. There is a strip at both ends, so add it twice.`], ['changed-one-side-only', `${L} m by ${w} m`, `The strip goes all the way round, so the width gets longer too.`], ['added-four-times', `${l + 4 * p} m by ${w + 4 * p} m`, `This adds ${4 * p} m to each side. Each side has only two ends, so add ${p} m twice.`]]),
          why: `Add ${p} at each end: ${l} + ${2 * p} = ${L} and ${w} + ${2 * p} = ${W}.` };
      },
      'inside-size': (r) => {
        const b = r.int(1, 4), W = r.int(4 * b + 4, 24), H = r.int(3 * b + 3, W - 1), [thing, name] = r.pick([['A picture frame', 'picture'], ['A photo frame', 'photo'], ['A mirror frame', 'mirror']]);
        return { q: `${thing} is ${W} cm by ${H} cm on the outside. The frame is ${b} cm wide all the way round.\nWhat is the size of the ${name} you can see?`, a: `${W - 2 * b} cm by ${H - 2 * b} cm`,
          x: two(r, '', [['subtracted-once', `${W - b} cm by ${H - b} cm`, `This takes off ${b} cm once. The frame is at both ends, so take it off twice.`], ['added-instead', `${W + 2 * b} cm by ${H + 2 * b} cm`, `This is bigger than the frame. The ${name} is inside, so subtract.`], ...(H - 4 * b > 2 ? [['subtracted-four-times', `${W - 4 * b} cm by ${H - 4 * b} cm`, `This takes off ${4 * b} cm from each side. Each side has only two ends, so take off ${b} cm twice.`]] : [])]),
          why: `Take off ${b} at each end: ${W} − ${2 * b} = ${W - 2 * b} and ${H} − ${2 * b} = ${H - 2 * b}.` };
      },
      'shaded-area': (r) => {
        const b = r.int(1, 2), W = r.int(10, 16), H = r.int(8, W - 1), w = W - 2 * b, h = H - 2 * b, A = W * H - w * h;
        const x = two(r, `${A} cm^2`, [['subtracted-the-sides', `${4 * b * b} cm^2`, `This is ${W - w} × ${H - h}. Find the two areas first, then subtract them.`], ['outside-area-only', `${W * H} cm^2`, `This is the whole rectangle. Take away the white part.`], ['inside-area', `${w * h} cm^2`, `This is the white part, not the shaded part.`]]); if (!x) return null;
        return { q: 'Find the area of the shaded border.', diagram: border(W, H, b, 'cm'), a: `${A} cm^2`, x, why: `Outside: ${W} × ${H} = ${W * H}. Inside: ${w} × ${h} = ${w * h}. ${W * H} − ${w * h} = ${A}.` };
      },
      'path-area': (r) => {
        const { l, w, p, L, W, A, q } = newPath(r), once = (l + p) * (w + p) - l * w, corners = 2 * (l + w) * p; if (L * W > 200) return null;
        const x = two(r, `${A} m^2`, [['added-once', `${once} m^2`, `This makes the outside ${l + p} m by ${w + p} m. Add ${p} m at both ends of each side.`], ['missed-the-corners', `${corners} m^2`, `This is the perimeter × ${p}. It misses the four corners.`], ['outside-area-only', `${L * W} m^2`, `This is the whole area, ${L} × ${W}. Take away the ${l} × ${w} in the middle.`]]); if (!x) return null;
        return { q: `${q}\nFind the area of the ${/gravel/.test(q) ? 'gravel' : 'path'}.`, a: `${A} m^2`, x, why: `The outside is ${L} by ${W}. ${L} × ${W} − ${l} × ${w} = ${L * W} − ${l * w} = ${A}.` };
      },
      'border-width': (r) => {
        const b = r.int(2, 6), w = r.int(8, 20), h = r.int(5, w - 1), W = w + 2 * b, H = h + 2 * b, [name, frame] = r.pick([['photo', 'frame'], ['picture', 'frame'], ['photo', 'card border']]);
        const x = two(r, `${b} cm`, [['did-not-halve', `${2 * b} cm`, `${W} − ${w} = ${2 * b} is for both ends together. Halve it.`], ['added-both-differences', `${4 * b} cm`, `This adds the extra length and the extra width. Use one of them, then halve it.`], ...(b % 2 === 0 ? [['halved-twice', `${b / 2} cm`, `The difference is ${2 * b}. Halve it once only.`]] : [])]);
        return { q: `A ${name} is ${w} cm by ${h} cm. It has a ${frame} of equal width all the way round. The outside is ${W} cm by ${H} cm.\nHow wide is the ${frame}?`, a: `${b} cm`, x, why: `${W} − ${w} = ${2 * b}. This is shared between two ends, so ${2 * b} ÷ 2 = ${b}.` };
      },
    },
    spot: {
      'added-once': (r) => {
        const { l, w, p, L, W, A, q } = newPath(r), x = l + p, y = w + p, g = x * y - l * w; if (L * W > 200) return null;
        return { q: `${q} Find the area of this strip.`, lines: [...r.shuffle([[`The outside is ${x} m by ${y} m`], `The inside area is ${l} × ${w} = ${l * w}`]), `${x} × ${y} − ${l * w} = ${g}`, `Area = ${g} m^2`], got: `${g} m^2`, a: `${A} m^2`,
          why: `The strip is at both ends of each side, so ${p} m must be added twice.`, fix: [`The outside is ${L} m by ${W} m`, `${L} × ${W} − ${l * w} = ${A}`, `Area = ${A} m^2`] };
      },
      'subtracted-the-sides': (r) => {
        const b = r.int(1, 2), W = r.int(10, 16), H = r.int(8, W - 1), w = W - 2 * b, h = H - 2 * b, k = 2 * b, A = W * H - w * h;
        return { q: 'Find the area of the shaded border.', diagram: border(W, H, b, 'cm'), lines: [`${W} − ${w} = ${k} and ${H} − ${h} = ${k}`, [`Shaded area = ${k} × ${k}`], `Shaded area = ${k * k} cm^2`], got: `${k * k} cm^2`, a: `${A} cm^2`,
          why: `Subtracting the sides does not give the size of the border. Work out both areas, then subtract.`, fix: [`${W} × ${H} = ${W * H} and ${w} × ${h} = ${w * h}`, `Shaded area = ${W * H} − ${w * h} = ${A} cm^2`] };
      },
      'outside-area-only': (r) => {
        const { l, w, L, W, A, q } = newPath(r); if (L * W > 200) return null; const nm = /gravel/.test(q) ? 'Gravel' : 'Path';
        return { q: `${q} Find the area of the ${nm.toLowerCase()}.`, lines: [`Outside length = ${L} m`, `Outside width = ${W} m`, [`${nm} area = ${L} × ${W}`], `${nm} area = ${L * W} m^2`], got: `${L * W} m^2`, a: `${A} m^2`,
          why: `${L} × ${W} is everything, including the middle. Subtract the middle.`, fix: [`${L} × ${W} = ${L * W} and ${l} × ${w} = ${l * w}`, `${nm} area = ${L * W} − ${l * w} = ${A} m^2`] };
      },
      'missed-the-corners': (r) => {
        const { l, w, p, L, W, A, q } = newPath(r), P = 2 * (l + w); if (L * W > 200) return null;
        return { q: `${q} Find the area of this strip.`, lines: [`The perimeter of the middle part is ${P} m`, [`Strip area = ${P} × ${p}`], `Strip area = ${P * p} m^2`], got: `${P * p} m^2`, a: `${A} m^2`,
          why: `This misses the four square corners. Use outside area − inside area.`, fix: [`The outside is ${L} m by ${W} m`, `Strip area = ${L * W} − ${l * w} = ${A} m^2`] };
      },
      'added-the-areas': (r) => {
        const b = r.int(1, 2), W = r.int(10, 16), H = r.int(8, W - 1), w = W - 2 * b, h = H - 2 * b, A = W * H - w * h;
        return { q: 'Find the area of the shaded border.', diagram: border(W, H, b, 'cm'), lines: [`Outside area = ${W} × ${H} = ${W * H}`, `Inside area = ${w} × ${h} = ${w * h}`, [`Shaded area = ${W * H} + ${w * h}`], `Shaded area = ${W * H + w * h} cm^2`], got: `${W * H + w * h} cm^2`, a: `${A} cm^2`,
          why: `The shaded part must be smaller than the whole rectangle. Take the inside area away.`, fix: [`Shaded area = ${W * H} − ${w * h}`, `Shaded area = ${A} cm^2`] };
      },
    },
  });

  /* ---------- 6.11.04 Parts of a circle ---------- */
  const rad = (a) => (a * Math.PI) / 180;
  /** a circle with one part drawn, turned by t degrees */
  const part = (name, t, o = {}) => {
    const R = o.R || 15, c = R + 3 + (o.ends ? 3 : 0), at = (a, q = R) => [c + q * Math.cos(rad(a + t)), c - q * Math.sin(rad(a + t))], seg = (d, p, q) => d.line(p[0], p[1], q[0], q[1], { w: 0.8 });
    return { w: 2 * c, h: 2 * c, alt: o.alt || { radius: 'Circle with a line from the centre to the edge', diameter: 'Circle with a line from edge to edge through the centre', chord: 'Circle with a line from edge to edge that misses the centre', arc: 'Circle with part of its edge drawn thicker', sector: 'Circle with a slice shaded, between two lines from the centre' }[name], draw: (d) => {
      if (name === 'sector') { const pts = [[c, c]]; for (let a = -30; a <= 30; a += 4) pts.push(at(a)); d.poly(pts, { fill: [150, 180, 225] }); }
      d.circle(c, c, R, { w: 0.35 }); d.circle(c, c, 0.6, { fill: INK });
      if (name === 'radius') seg(d, [c, c], at(0)); if (name === 'diameter') seg(d, at(0), at(180)); if (name === 'chord') seg(d, at(-65), at(65));
      if (name === 'arc') d.arc(c, c, R, t - 35, t + 35, { w: 1.6 });
      if (o.ends) { const e = name === 'chord' ? [-65, 65] : [0, 180]; e.forEach((a, i) => { const p = at(a, R + 3.2); lab(d, 'AB'[i], p[0], p[1], { bold: true }); }); }
    } };
  };
  const PARTS = ['radius', 'diameter', 'chord', 'arc', 'sector'];
  const MIX = { radius: ['diameter', 'chord', 'circumference'], diameter: ['radius', 'arc', 'circumference'], // not a chord: every diameter is a chord
    chord: ['diameter', 'radius', 'arc'], arc: ['chord', 'sector', 'circumference'], sector: ['arc', 'chord', 'semicircle'] };
  const DESC = { radius: 'a straight line from the centre to the edge', diameter: 'a straight line from edge to edge through the centre', chord: 'a straight line joining two points on the edge', arc: 'a curved part of the circumference', sector: 'a slice between two radii and an arc', semicircle: 'exactly half of a circle', circumference: 'the distance all the way round the circle' };
  const an = (w) => (w === 'arc' ? 'an ' : w === 'circumference' ? 'the ' : 'a ') + w;
  const isA = (w) => `${cap(an(w))} is ${DESC[w]}.`;
  const row = (k, L) => { const s = Math.min(9, 27 / k), W = 2 * k * s; return { w: W + 6, h: 2 * s + 10, alt: `${k} equal circles in a row fit exactly inside a rectangle ${L} cm long`, draw: (d) => { d.poly([[3, 3], [3 + W, 3], [3 + W, 3 + 2 * s], [3, 3 + 2 * s]]); for (let i = 0; i < k; i++) d.circle(3 + s + 2 * i * s, 3 + s, s); lab(d, `${L} cm`, 3 + W / 2, 3 + 2 * s + 3.6); } }; };
  play('6.11.04', {
    quick: {
      'name-the-part': (r) => {
        const p = r.pick(PARTS), t = r.int(0, 23) * 15 + 7, what = p === 'sector' ? 'shaded part' : p === 'arc' ? 'thick curve' : 'thick line';
        return { q: `What is the ${what} called?`, diagram: part(p, t), a: cap(p), x: r.shuffle(MIX[p]).slice(0, 2).map((w) => [`called-it-${w}`, cap(w), isA(w)]), why: `It is ${DESC[p]}${p === 'chord' ? '. It does not have to pass through the centre' : ''}.` };
      },
      'meaning': (r) => {
        const p = r.pick([...PARTS, 'circumference']), mix = p === 'circumference' ? ['diameter', 'arc', 'radius'] : MIX[p].filter((w) => !(p === 'chord' && w === 'diameter')), ws = r.shuffle(mix).slice(0, 2);
        return { q: `Which of these describes ${an(p)}${p === 'circumference' ? '' : ' of a circle'}?`, a: cap(DESC[p]), x: ws.map((w) => [`described-${w}`, cap(DESC[w]), `This describes ${an(w)}.`]), why: isA(p) };
      },
      'which-picture': (r) => { // half of a diameter is a radius, so for straight parts the question asks about the whole thick line
        const p = r.pick(PARTS), t = r.int(0, 23) * 15 + 7, ws = r.shuffle((p === 'diameter' ? ['radius', 'chord'] : MIX[p]).filter((w) => w !== 'circumference' && w !== 'semicircle' && !(p === 'chord' && w === 'diameter'))).slice(0, 2); if (ws.length < 2) return null;
        return { q: p === 'arc' || p === 'sector' ? `Which picture has ${an(p)} marked on it?` : `In which picture is the thick line ${an(p)}?`, a: DESC[p], x: ws.map((w) => [`chose-${w}`, DESC[w], `The part marked here is ${an(w)}.`]), pics: [p, ...ws].map((w) => part(w, t, { R: 14 })), why: isA(p) };
      },
      'radius-to-diameter': (r) => {
        const v = r.chance(0.5) ? r.int(3, 15) : r.int(12, 95) / 10, u = r.pick(['cm', 'm']), thing = u === 'm' ? r.pick(['round pond', 'circle']) : r.pick(['plate', 'circle']);
        const x = two(r, `${N(2 * v)} ${u}`, [['halved', `${N(v / 2)} ${u}`, 'This halves the radius. The diameter is longer than the radius, so double.'], ['multiplied-by-3', `${N(3 * v)} ${u}`, 'This multiplies by 3. The diameter is made of 2 radii.'], ['squared', `${N(v * v)} ${u}`, `This is ${N(v)} × ${N(v)}. The diameter is 2 × ${N(v)}.`]]); if (!x || (v * 10) % 5 === 0 && !Number.isInteger(v)) return null; // not 6.5: its double would be the only whole number
        return { q: `The radius of a ${thing} is ${N(v)} ${u}.\nWhat is its diameter?`, a: `${N(2 * v)} ${u}`, x, why: `Diameter = 2 × radius = 2 × ${N(v)} = ${N(2 * v)}.` };
      },
      'radius-in-cm': (r) => {
        const d = r.int(6, 19) / 10, thing = r.pick(['round table', 'round rug', 'round mirror']); if (d === 1) return null; const c = Math.round(d * 100), a = `${N(c / 2)} cm`;
        return { q: `A ${thing} has a diameter of ${N(d)} m.\nWhat is its radius in **centimetres**?`, a,
          x: sides(r, a, [['multiplied-by-10', `${N(c / 20)} cm`, `Halving is right, but 1 m is 100 cm, not 10 cm.`], ['did-not-change-the-units', `${N(d / 2)} cm`, `${N(d / 2)} is the radius in metres. Multiply by 100 to change it to centimetres.`]], [['gave-the-diameter', `${c} cm`, `${c} cm is the diameter. The radius is half of it.`], ['doubled', `${2 * c} cm`, 'This doubles the diameter. The radius is half of the diameter.']]),
          why: `${N(d)} ÷ 2 = ${N(d / 2)} m. ${N(d / 2)} × 100 = ${N(c / 2)}, so the radius is ${a}.` };
      },
      'circles-in-a-row': (r) => {
        const k = r.int(2, 5), v = r.int(2, 9), L = 2 * k * v, rad = r.chance(0.5), a = `${rad ? v : 2 * v} cm`; // asks for the radius or the diameter, so the right answer is not always the smallest
        const x = two(r, a, rad ? [['gave-the-diameter', `${2 * v} cm`, `${L} ÷ ${k} = ${2 * v} is the diameter of one circle. Halve it.`], ['halved-the-whole-length', `${L / 2} cm`, `This halves the whole row. Divide by the ${k} circles as well.`], ['doubled', `${4 * v} cm`, `${2 * v} cm is the diameter. The radius is half of this, not double.`]]
          : [['gave-the-radius', `${v} cm`, `${v} cm is the radius. The diameter goes right across one circle.`], ['halved-the-whole-length', `${L / 2} cm`, `This halves the whole row. Divide ${L} by the ${k} circles.`], ['doubled', `${4 * v} cm`, `${L} ÷ ${k} = ${2 * v} is already the diameter. Do not double it.`]]); if (!x) return null;
        return { q: `The circles are all the same size.\nWhat is the **${rad ? 'radius' : 'diameter'}** of each circle?`, diagram: row(k, L), a, x, why: rad ? `One diameter is ${L} ÷ ${k} = ${2 * v} cm. Radius = ${2 * v} ÷ 2 = ${v} cm.` : `The ${k} diameters make ${L} cm, so one diameter is ${L} ÷ ${k} = ${2 * v} cm.` };
      },
    },
    spot: {
      'called-a-chord-a-diameter': (r) => {
        const t = r.int(0, 23) * 15 + 7;
        return { q: 'What is the line AB called?', diagram: part('chord', t, { ends: true, alt: 'Circle with a straight line AB. A and B are on the edge and the line does not go through the centre' }), lines: [maybe(r, 'A and B are both on the edge of the circle'), ['Every line from edge to edge is a diameter'], 'AB is a diameter'], got: 'a diameter', a: 'a chord',
          why: 'AB does not pass through the centre, so it is not a diameter.', fix: ['A line joining two points on the edge is a chord', 'AB is a chord'] };
      },
      'sector-or-arc': (r) => {
        const t = r.int(0, 23) * 15 + 7;
        return { q: 'What is the shaded part called?', diagram: part('sector', t), lines: [maybe(r, 'The shaded part has two straight edges'), ['The shaded part is a piece of the circumference'], 'It is an arc'], got: 'an arc', a: 'a sector',
          why: 'The circumference is only the edge. The shaded part is a slice of the inside of the circle.', fix: ['The shaded part is a slice between two radii and an arc', 'It is a sector'] };
      },
      'halved-the-radius': (r) => {
        const v = r.int(2, 15) * 2, u = r.pick(['cm', 'mm', 'm']);
        return { q: `A circle has a radius of ${v} ${u}. Find its diameter.`, lines: [maybe(r, 'The diameter goes right across the circle'), ['The diameter is half of the radius'], `${v} ÷ 2 = ${v / 2}`, `Diameter = ${v / 2} ${u}`], got: `${v / 2} ${u}`, a: `${2 * v} ${u}`,
          why: 'The diameter is made of two radii, so it is double the radius.', fix: [`2 × ${v} = ${2 * v}`, `Diameter = ${2 * v} ${u}`] };
      },
      'gave-the-diameter': (r) => {
        const k = r.int(2, 5), v = r.int(2, 9), L = 2 * k * v;
        return { q: 'The circles are all the same size. Find the radius of each circle.', diagram: row(k, L), lines: [maybe(r, `There are ${k} circles in ${L} cm`), `${L} ÷ ${k} = ${2 * v}`, [`Radius = ${2 * v} cm`]], got: `${2 * v} cm`, a: `${v} cm`,
          why: `${2 * v} cm goes right across one circle. That is the diameter.`, fix: [`Diameter = ${2 * v} cm`, `Radius = ${2 * v} ÷ 2 = ${v} cm`] };
      },
      'metres-to-centimetres': (r) => {
        const h = r.int(2, 9), d = h / 5, v = h / 10, thing = r.pick(['round table', 'round rug', 'round mirror']); if (h === 5) return null;
        return { q: `A ${thing} has a diameter of ${N(d)} m. Find its radius in centimetres.`, lines: [maybe(r, 'The radius is half of the diameter'), `Radius = ${N(d)} ÷ 2 = ${N(v)} m`, ['1 m = 10 cm'], `Radius = ${N(v)} × 10 = ${h} cm`], got: `${h} cm`, a: `${10 * h} cm`,
          why: 'There are 100 centimetres in 1 metre.', fix: ['1 m = 100 cm', `Radius = ${N(v)} × 100 = ${10 * h} cm`] };
      },
    },
  });

  /* ---------- 6.11.05 Radius, circumference and area ---------- */
  const times = (m) => `${m} times`;
  const pair = (r, ms) => { const m = r.pick(ms), v = r.int(2, m > 5 ? 5 : 9); return { m, v }; };
  play('6.11.05', {
    quick: {
      'estimate-from-the-diameter': (r) => {
        const d = r.int(4, 30), thing = r.pick(['plate', 'circle', 'tin lid']);
        return { q: `A ${thing} has a diameter of ${d} cm.\nAbout how long is its circumference?`, a: `About ${3 * d} cm`,
          x: two(r, '', [['doubled', `About ${2 * d} cm`, `This is ${d} × 2. The circumference is a bit more than 3 × the diameter.`], ['doubled-as-well', `About ${6 * d} cm`, `This doubles ${d} first. ${d} cm is already the diameter.`], ['divided-by-3', `About ${N(F.round(d / 3, 0))} cm`, 'This divides by 3. The distance round a circle is longer than the distance across.']]),
          why: `Circumference is about 3 × diameter: 3 × ${d} = ${3 * d}.` };
      },
      'estimate-from-the-radius': (r) => {
        const v = r.int(3, 12);
        return { q: `A circle has a **radius** of ${v} cm.\nAbout how long is its circumference?`, a: `About ${6 * v} cm`,
          x: sides(r, `About ${6 * v} cm`, [['used-the-radius', `About ${3 * v} cm`, `This is 3 × ${v}, but ${v} cm is the radius. Double it to get the diameter first.`], ['gave-the-diameter', `About ${2 * v} cm`, `${2 * v} cm is the diameter. The circumference is about 3 × the diameter.`]], [['found-the-area', `About ${3 * v * v} cm`, `This is 3 × ${v} × ${v}, which is for the area.`]]),
          why: `Diameter = 2 × ${v} = ${2 * v}. Circumference is about 3 × ${2 * v} = ${6 * v}.` };
      },
      'estimate-the-diameter': (r) => {
        const v = r.int(3, 16), C = 6 * v, thing = v > 9 ? r.pick(['A tree trunk', 'A circle']) : r.pick(['A round tin', 'A circle']);
        return { q: `${thing} has a circumference of ${C} cm.\nAbout how long is its **diameter**?`, a: `About ${2 * v} cm`,
          x: two(r, '', [['gave-the-radius', `About ${v} cm`, `This is about the radius. ${C} ÷ 3 gives the diameter.`], ['halved', `About ${3 * v} cm`, `This is ${C} ÷ 2. The circumference is about 3 diameters, so divide by 3.`], ['multiplied', `About ${3 * C} cm`, `This is ${C} × 3. The diameter is shorter than the circumference, so divide.`]]),
          why: `Circumference ÷ 3 is about the diameter: ${C} ÷ 3 = ${2 * v}.` };
      },
      'estimate-the-area': (r) => {
        const v = r.int(3, 10);
        const x = two(r, `About ${3 * v * v} cm^2`, [['found-the-circumference', `About ${6 * v} cm^2`, `This is 3 × ${2 * v}, which is about the circumference.`], ['square-around-the-circle', `About ${4 * v * v} cm^2`, `This is ${2 * v} × ${2 * v}, the square around the circle. The circle is smaller.`], ['one-square', `About ${v * v} cm^2`, `This is only one square with sides of ${v} cm. The circle is a bit more than 3 of them.`]]);
        return { q: `A circle has a radius of ${v} cm.\nAbout how big is its **area**?`, a: `About ${3 * v * v} cm^2`, x, why: `The area is a bit more than 3 × radius × radius: 3 × ${v} × ${v} = ${3 * v * v}.` };
      },
      'scale-the-circumference': (r) => {
        const { m, v } = pair(r, [2, 3, 4, 5]);
        return { q: `Circle P has radius ${v} cm. Circle Q has radius ${m * v} cm.\nHow many times as long is the **circumference** of Q?`, a: times(m),
          x: [['squared-the-scale', times(m * m), `${m} × ${m} = ${m * m} is for the area. The circumference is a length.`], m === 2 ? ['multiplied-by-pi', 'About 6 times', 'π is the same for both circles, so do not multiply by 3 again.'] : ['doubled', times(2 * m), `The diameter of each circle is 2 × its radius, so Q's diameter is still only ${m} times as long.`]],
          why: `The radius is ${m} times as long, so the diameter and circumference are ${m} times as long too.` };
      },
      'scale-the-area': (r) => {
        const { m, v } = pair(r, [2, 3, 4, 5]);
        return { q: `Circle P has radius ${v} cm. Circle Q has radius ${m * v} cm.\nHow many times as big is the **area** of Q?`, a: times(m * m),
          x: [['same-as-the-radius', times(m), `${m} times is right for the circumference. The area uses radius × radius.`], m === 2 ? ['cubed', '8 times', 'This is 2 × 2 × 2. The area uses the radius twice: 2 × 2.'] : ['doubled', times(2 * m), `This is 2 × ${m}. The area uses radius × radius, so work out ${m} × ${m}.`]],
          why: `Area = π × r × r. Each r is ${m} times as long, so the area is ${m} × ${m} = ${m * m} times as big.` };
      },
    },
    spot: {
      'area-grows-like-the-radius': (r) => {
        const { m, v } = pair(r, [2, 3, 4, 5]), A = F.round(PI * v * v, 2); if (v > 5 || (m > 3 && v > 3)) return null;
        return { q: `Circle P has radius ${v} cm and circle Q has radius ${m * v} cm. How many times as big is the area of Q?`, lines: [`${m * v} ÷ ${v} = ${m}`, maybe(r, `The radius is ${m} times as long`), [`So the area is also ${m} times as big`], `Answer: ${m} times`], got: `${m} times`, a: `${m * m} times`,
          why: `The area is π × r × r. It uses the radius twice, so multiply by ${m} twice.`, fix: [`${m} × ${m} = ${m * m}`, `Answer: ${m * m} times`] };
      },
      'used-the-radius': (r) => {
        const v = r.int(3, 20);
        return { q: `A circle has a radius of ${v} cm. Estimate its circumference.`, lines: r.chance(0.5) ? [[`The circumference is about 3 × ${v}`], `About ${3 * v} cm`] : ['The circumference is about 3 × the diameter', [`The diameter is ${v} cm`], `3 × ${v} = ${3 * v}`, `About ${3 * v} cm`], got: `${3 * v} cm`, a: `${6 * v} cm`,
          why: `${v} cm is the radius. The diameter is 2 × ${v} = ${2 * v} cm.`, fix: [`The circumference is about 3 × ${2 * v}`, `About ${6 * v} cm`] };
      },
      'multiplied-to-go-back': (r) => {
        const d = r.int(4, 30), C = 3 * d;
        return { q: `A circle has a circumference of about ${C} cm. Estimate its diameter.`, lines: [maybe(r, 'Circumference is about 3 × diameter'), [`So the diameter is about ${C} × 3`], `About ${3 * C} cm`], got: `${3 * C} cm`, a: `${d} cm`,
          why: `The diameter is shorter than the circumference. Undo × 3 by dividing.`, fix: [`So the diameter is about ${C} ÷ 3`, `About ${d} cm`] };
      },
      'pi-gets-bigger': (r) => {
        const d = r.int(1, 6) * 10, m = r.pick([2, 3, 4]), C = F.round(PI * d, 2);
        return { q: `A circle with diameter ${d} cm has a circumference of about ${N(C)} cm, and ${N(C)} ÷ ${d} = 3.14. What is circumference ÷ diameter for a circle with diameter ${m * d} cm?`, lines: [maybe(r, `The new diameter is ${m} × ${d} = ${m * d} cm`), `The new diameter is ${m} times as long`, [`So circumference ÷ diameter is ${m} times as big`], `3.14 × ${m} = ${N(PI * m)}`, `Answer: about ${N(PI * m)}`], got: N(PI * m), a: '3.14',
          why: 'The circumference grows in the same way as the diameter. Circumference ÷ diameter is always π.', fix: ['Circumference ÷ diameter is π for every circle', 'Answer: about 3.14'] };
      },
      'gave-the-diameter': (r) => {
        const v = r.int(2, 15), C = 6 * v;
        return { q: `A circle has a circumference of about ${C} cm. Estimate its **radius**.`, lines: [maybe(r, 'Circumference ÷ 3 is about the diameter'), `${C} ÷ 3 = ${2 * v}`, [`The radius is about ${2 * v} cm`]], got: `${2 * v} cm`, a: `${v} cm`,
          why: `${2 * v} cm is about the diameter. The radius is half of it.`, fix: [`${2 * v} ÷ 2 = ${v}`, `The radius is about ${v} cm`] };
      },
    },
  });

  /* ---------- 6.11.06 Circumference and area formulae ---------- */
  const circle = (label, isD) => ({ w: 34, h: 34, alt: `Circle with ${isD ? 'diameter' : 'radius'} ${label}`, draw: (d) => { d.circle(17, 17, 15, { fill: FILL }); d.line(isD ? 2 : 17, 17, 32, 17, { w: 0.45 }); d.circle(17, 17, 0.6, { fill: INK }); lab(d, label, isD ? 17 : 24.5, 14); } });
  const semi = (label) => ({ w: 42, h: 27, alt: `Semicircle with straight edge ${label}`, draw: (d) => { const p = []; for (let a = 0; a <= 180; a += 4) p.push([21 + 18 * Math.cos(rad(a)), 20 - 18 * Math.sin(rad(a))]); d.poly(p, { fill: FILL }); lab(d, label, 21, 23.8); } });
  play('6.11.06', {
    quick: {
      'circumference-from-diameter': (r) => {
        const d = r.pick([3, 4, 5, 6, 7, 8, 9, 10, 20, 30]), u = r.pick(['cm', 'm']), a = `${N(PI * d)} ${u}`;
        return { q: `Find the circumference of this circle.\nUse π ≈ 3.14.`, diagram: circle(`${d} ${u}`, true), a,
          x: sides(r, a, [['used-the-radius', `${N((PI * d) / 2)} ${u}`, `This halves the diameter. C = π × d uses the whole diameter.`], ['used-3-only', `${3 * d} ${u}`, `This is 3 × ${d}. That is only an estimate. Use 3.14.`]], [['doubled-the-diameter', `${N(2 * PI * d)} ${u}`, `This is 2 × 3.14 × ${d}. The 2 is only needed with the radius.`], ['squared-the-diameter', `${N(PI * d * d)} ${u}`, `This is 3.14 × ${d} × ${d}. The circumference uses the diameter only once.`]]),
          why: `C = π × d = 3.14 × ${d} = ${N(PI * d)}.` };
      },
      'circumference-from-radius': (r) => {
        const v = r.pick([3, 4, 5, 6, 7, 8, 9, 10]), u = r.pick(['cm', 'm']), a = `${N(2 * PI * v)} ${u}`;
        return { q: `Find the circumference of this circle.\nUse π ≈ 3.14.`, diagram: circle(`${v} ${u}`, false), a,
          x: sides(r, a, [['used-the-radius', `${N(PI * v)} ${u}`, `This is 3.14 × ${v}, but ${v} ${u} is the radius. Double it to get the diameter.`], ['used-3-only', `${6 * v} ${u}`, `This is 3 × ${2 * v}. That is only an estimate. Use 3.14.`]], [['used-the-area-formula', `${N(PI * v * v)} ${u}`, `This is π × r × r, which gives the area.`], ['doubled-twice', `${N(4 * PI * v)} ${u}`, `This doubles the radius twice. The diameter is ${2 * v}, so C = 3.14 × ${2 * v}.`]]),
          why: `Diameter = 2 × ${v} = ${2 * v}. C = 3.14 × ${2 * v} = ${N(2 * PI * v)}.` };
      },
      'area-from-radius': (r) => {
        const v = r.pick([3, 4, 5, 6, 7, 8, 9, 10]), u = r.pick(['cm', 'm']), a = `${N(PI * v * v)} ${u}^2`;
        return { q: `Find the area of this circle.\nUse π ≈ 3.14.`, diagram: circle(`${v} ${u}`, false), a,
          x: sides(r, a, [['doubled-not-squared', `${N(2 * PI * v)} ${u}^2`, `This uses ${v} × 2. r^2 means ${v} × ${v} = ${v * v}.`], ['did-not-square', `${N(PI * v)} ${u}^2`, `This is 3.14 × ${v}. The radius must be used twice: ${v} × ${v}.`]], [['used-the-diameter', `${N(4 * PI * v * v)} ${u}^2`, `This doubles the radius first. The area formula uses the radius, ${v}.`], ['doubled-as-well', `${N(2 * PI * v * v)} ${u}^2`, `This is 2 × 3.14 × ${v * v}. The 2 belongs to the circumference formula, not the area.`]]),
          why: `r^2 = ${v} × ${v} = ${v * v}. A = 3.14 × ${v * v} = ${N(PI * v * v)}.` };
      },
      'area-from-diameter': (r) => {
        const v = r.pick([3, 4, 5, 6, 10]), d = 2 * v, u = r.pick(['cm', 'm']), a = `${N(PI * v * v)} ${u}^2`, thing = u === 'm' ? r.pick(['circle', 'round pond']) : r.pick(['circle', 'round tray']); if (thing === 'round tray' && d < 12) return null;
        return { q: `A ${thing} has a diameter of ${d} ${u}.\nFind its area. Use π ≈ 3.14.`, a,
          x: sides(r, a, [['found-the-circumference', `${N(PI * d)} ${u}^2`, `This is 3.14 × ${d}, the number for the circumference.`], ['did-not-square', `${N(PI * v)} ${u}^2`, `This is 3.14 × ${v}. The radius must be used twice: ${v} × ${v}.`]], [['used-the-diameter', `${N(PI * d * d)} ${u}^2`, `This uses ${d} as the radius. Halve the diameter first.`], ['halved-after-squaring', `${N((PI * d * d) / 2)} ${u}^2`, `This squares ${d} and then halves. Halve the diameter first: ${d} ÷ 2 = ${v}. Then square.`]]),
          why: `Radius = ${d} ÷ 2 = ${v}. A = 3.14 × ${v} × ${v} = 3.14 × ${v * v} = ${N(PI * v * v)}.` };
      },
      'which-calculation': (r) => {
        const v = r.int(3, 12), d = 2 * v, area = r.chance(0.5), giveD = r.chance(0.5), g = giveD ? `diameter ${d} cm` : `radius ${v} cm`;
        const A = [`3.14 × ${v} × ${v}`, [['used-the-diameter', `3.14 × ${d} × ${d}`, `The area uses the radius, which is ${v} cm.`], ['doubled-not-squared', `3.14 × ${v} × 2`, `r^2 means ${v} × ${v}, not ${v} × 2.`], ['found-half-the-circumference', `3.14 × ${v}`, `The radius must be used twice: ${v} × ${v}.`]], `A = π × r^2 and the radius is ${v}, so use 3.14 × ${v} × ${v}.`];
        const C = [`3.14 × ${d}`, [['used-the-radius', `3.14 × ${v}`, `${v} cm is the radius. C = π × d uses the diameter.`], ['used-the-area-formula', `3.14 × ${v} × ${v}`, 'This is π × r × r, which gives the area.'], ['doubled-the-diameter', `2 × 3.14 × ${d}`, `The 2 is only needed with the radius. ${d} cm is the diameter.`]], `C = π × d and the diameter is ${d}, so use 3.14 × ${d}.`];
        const [a, w, why] = area ? A : C;
        return { q: `A circle has ${g}.\nWhich calculation gives its **${area ? 'area' : 'circumference'}**?`, a, x: two(r, a, w), why };
      },
      'semicircle-perimeter': (r) => {
        const v = r.pick([2, 3, 4, 5, 6, 8, 10]), d = 2 * v, c = PI * v, a = `${N(c + d)} cm`;
        return { q: `Find the **perimeter** of this semicircle.\nUse π ≈ 3.14.`, diagram: semi(`${d} cm`), a,
          x: sides(r, a, [['missed-the-straight-edge', `${N(c)} cm`, `This is only the curved edge. Add the straight edge, ${d} cm.`], ['added-the-radius', `${N(c + v)} cm`, `This adds the radius, ${v} cm. The straight edge is the whole diameter, ${d} cm.`]], [['did-not-halve', `${N(2 * c + d)} cm`, `This uses the whole circumference. The curved edge is only half of it.`], ['whole-circumference', `${N(2 * c)} cm`, `This is the circumference of a whole circle. Halve it, then add the straight edge, ${d} cm.`]]),
          why: `Curved edge = 3.14 × ${d} ÷ 2 = ${N(c)}. Add the straight edge: ${N(c)} + ${d} = ${N(c + d)}.` };
      },
      'semicircle-area': (r) => {
        const v = r.pick([2, 3, 4, 5, 6, 8, 10]), d = 2 * v, a = `${N((PI * v * v) / 2)} cm^2`;
        return { q: `Find the **area** of this semicircle.\nUse π ≈ 3.14.`, diagram: semi(`${d} cm`), a,
          x: sides(r, a, [['did-not-square', `${N((PI * v) / 2)} cm^2`, `This is 3.14 × ${v} ÷ 2. The radius must be used twice: ${v} × ${v}.`], ['found-the-curved-edge', `${N(PI * v)} cm^2`, `This is half of the circumference, 3.14 × ${d} ÷ 2. The area uses π × r^2.`]], [['did-not-halve', `${N(PI * v * v)} cm^2`, 'This is the area of a whole circle. Halve it.'], ['used-the-diameter', `${N((PI * d * d) / 2)} cm^2`, `This uses ${d} as the radius. The radius is ${v} cm.`]]),
          why: `Radius = ${v}. Whole circle = 3.14 × ${v * v} = ${N(PI * v * v)}. Half of this is ${N((PI * v * v) / 2)}.` };
      },
    },
    spot: {
      'doubled-not-squared': (r) => {
        const v = r.int(3, 12);
        return { q: `Find the area of a circle with radius ${v} cm. Use π ≈ 3.14.`, lines: [`Area = 3.14 × ${v}^2`, [`${v}^2 = ${2 * v}`], maybe(r, `Area = 3.14 × ${2 * v}`), `Area = ${N(PI * 2 * v)} cm^2`], got: `${N(PI * 2 * v)} cm^2`, a: `${N(PI * v * v)} cm^2`,
          why: `${v}^2 means ${v} × ${v}, not ${v} × 2.`, fix: [`${v}^2 = ${v * v}`, `Area = 3.14 × ${v * v} = ${N(PI * v * v)} cm^2`] };
      },
      'used-the-diameter': (r) => {
        const v = r.int(2, 6), d = r.pick([2 * v, 20]), h = d / 2, u = r.pick(['cm', 'm']);
        return { q: `A circle has a diameter of ${d} ${u}. Find its area. Use π ≈ 3.14.`, lines: [[`r = ${d}`], `r^2 = ${d} × ${d} = ${d * d}`, `Area = 3.14 × ${d * d}`, `Area = ${N(PI * d * d)} ${u}^2`], got: `${N(PI * d * d)} ${u}^2`, a: `${N(PI * h * h)} ${u}^2`,
          why: `${d} ${u} is the diameter. Halve it to get the radius.`, fix: [`r = ${d} ÷ 2 = ${h}`, `Area = 3.14 × ${h * h}`, `Area = ${N(PI * h * h)} ${u}^2`] };
      },
      'radius-in-pi-d': (r) => {
        const v = r.int(3, 12), u = r.pick(['cm', 'm']);
        return { q: `Find the circumference of a circle with radius ${v} ${u}. Use π ≈ 3.14.`, lines: ['C = π × d', [`C = 3.14 × ${v}`], `C = ${N(PI * v)} ${u}`], got: `${N(PI * v)} ${u}`, a: `${N(2 * PI * v)} ${u}`,
          why: `${v} ${u} is the radius. The formula C = π × d needs the diameter.`, fix: [`d = 2 × ${v} = ${2 * v}`, `C = 3.14 × ${2 * v} = ${N(2 * PI * v)} ${u}`] };
      },
      'mixed-up-the-formulae': (r) => {
        const v = r.int(3, 10);
        return { q: `Find the circumference of a circle with radius ${v} cm. Use π ≈ 3.14.`, lines: [['Circumference = π × r^2'], `r^2 = ${v} × ${v} = ${v * v}`, `Circumference = 3.14 × ${v * v} = ${N(PI * v * v)} cm`], got: `${N(PI * v * v)} cm`, a: `${N(2 * PI * v)} cm`,
          why: 'π × r^2 is the formula for the area.', fix: ['Circumference = 2 × π × r', `Circumference = 2 × 3.14 × ${v} = ${N(2 * PI * v)} cm`] };
      },
      'missed-the-straight-edge': (r) => {
        const v = r.int(2, 10), d = 2 * v;
        return { q: 'Find the perimeter of this semicircle. Use π ≈ 3.14.', diagram: semi(`${d} cm`), lines: [`Whole circumference = 3.14 × ${d} = ${N(PI * d)}`, `Half of ${N(PI * d)} is ${N(PI * v)}`, [`Perimeter = ${N(PI * v)} cm`]], got: `${N(PI * v)} cm`, a: `${N(PI * v + d)} cm`,
          why: `${N(PI * v)} cm is only the curved edge. The perimeter also has a straight edge.`, fix: [`Perimeter = ${N(PI * v)} + ${d} = ${N(PI * v + d)} cm`] };
      },
    },
  });

  /* ---------- 6.11.07 Perimeter and area problems ---------- */
  const EDGE = [['A rectangular garden', 'fencing is needed to go all the way round it'], ['A rectangular play area', 'fencing is needed to go all the way round it'], ['A rectangular flower bed', 'wooden edging is needed to go all the way round it'], ['A rectangular hall', 'ribbon is needed to go all the way round its walls']];
  const COVER = [['The floor of a room', 'Carpet'], ['A lawn', 'Turf'], ['A rectangular patio', 'Paving'], ['A bedroom floor', 'Carpet']];
  const NEED_P = ['Putting a fence round a field', 'Putting skirting board round a room', 'Putting ribbon round a blanket', 'Walking once round a playground', 'Putting a frame round a picture', 'Putting lights round a window'];
  const NEED_A = ['Painting a wall', 'Laying carpet on a floor', 'Covering a lawn with turf', 'Tiling a bathroom floor', 'Covering a table with paper', 'Spreading seed over a field'];
  play('6.11.07', {
    quick: {
      'area-or-perimeter': (r) => {
        const wantA = r.chance(0.5), good = r.pick(wantA ? NEED_A : NEED_P), [b, c] = r.shuffle(wantA ? NEED_P : NEED_A);
        const f = (s) => (wantA ? 'This goes round the edge, so it needs the perimeter.' : 'This covers a surface, so it needs the area.');
        return { q: `For which job do you need the **${wantA ? 'area' : 'perimeter'}**?`, a: good, x: [b, c].map((s) => [wantA ? 'edge-needs-perimeter' : 'surface-needs-area', s, f(s)]), why: wantA ? 'Area measures how much surface is covered.' : 'Perimeter measures the distance round the edge.' };
      },
      'all-the-way-round': (r) => {
        const L = r.int(5, 15), W = r.int(3, L - 1), [thing, need] = r.pick(EDGE), a = `${2 * (L + W)} m`;
        const x = two(r, a, [['found-the-area', `${L * W} m`, `This is ${L} × ${W}, the area. Going round the edge needs the perimeter.`], ['added-two-sides-only', `${L + W} m`, `This is ${L} + ${W}. That is only two of the four sides.`], ['missed-one-side', `${2 * L + W} m`, `This adds only three sides. There are two sides of ${W} m.`]]); if (!x) return null;
        return { q: `${thing} is ${L} m by ${W} m.\nHow much ${need}?`, a, x, why: `Perimeter = 2 × (${L} + ${W}) = 2 × ${L + W} = ${2 * (L + W)}.` };
      },
      'cost-to-cover': (r) => {
        const L = r.int(4, 9), W = r.int(3, L - 1), k = r.pick([5, 8, 10, 12, 15, 20]), [thing, stuff] = r.pick(COVER), a = `£${L * W * k}`;
        const x = two(r, a, [['used-the-perimeter', `£${2 * (L + W) * k}`, `This uses the perimeter, ${2 * (L + W)}. ${stuff} covers the surface, so use the area.`], ['added-the-sides', `£${(L + W) * k}`, `This uses ${L} + ${W}. The area is ${L} × ${W}.`], ['forgot-the-price', `£${L * W}`, `${L * W} is the number of square metres. Multiply it by £${k}.`]]); if (!x) return null;
        return { q: `${thing} is ${L} m by ${W} m. ${stuff} costs £${k} for each square metre.\nHow much does it cost to cover it?`, a, x, why: `Area = ${L} × ${W} = ${L * W} m^2. Then ${L * W} × £${k} = £${L * W * k}.` };
      },
      'leave-out-the-door': (r) => {
        const L = r.int(4, 9), W = r.int(3, L - 1), P = 2 * (L + W), k = r.pick([1, 1, 2]), a = `${P - k} m`;
        const x = two(r, a, [['forgot-the-door', `${P} m`, `This is the whole perimeter. Take away ${k} m for the door.`], ['added-the-door', `${P + k} m`, `This adds the door. There is no skirting board across the door, so subtract.`], ['used-the-area', `${L * W - k} m`, `This starts with ${L} × ${W}, the area. Skirting board goes round the edge.`]]); if (!x) return null;
        return { q: `A rectangular room is ${L} m by ${W} m. Skirting board goes round the edge, but not across the ${k === 2 ? 'double door, which' : 'door, which'} is ${k} m wide.\nHow much skirting board is needed?`, a, x, why: `Perimeter = 2 × (${L} + ${W}) = ${P}. Then ${P} − ${k} = ${P - k}.` };
      },
      'round-up-the-rolls': (r) => {
        const L = r.int(5, 12), W = r.int(3, Math.min(8, L - 1)), k = r.pick([4, 5, 6]), A = L * W, P = 2 * (L + W); if (A % k === 0) return null; const n = Math.ceil(A / k);
        const x = two(r, `${n} rolls`, [['rounded-down', `${n - 1} rolls`, `${n - 1} rolls cover only ${(n - 1) * k} m^2. The lawn is ${A} m^2, so one more is needed.`], ['used-the-perimeter', `${Math.ceil(P / k)} rolls`, `This uses the perimeter, ${P}. Turf covers the surface, so use the area.`], ['gave-the-area', `${A} rolls`, `${A} is the area in m^2. Each roll covers ${k} m^2, so divide by ${k}.`]]); if (!x) return null;
        return { q: `A lawn is ${L} m by ${W} m. One roll of turf covers ${k} m^2.\nHow many rolls must you buy to cover the lawn?`, a: `${n} rolls`, x, why: `Area = ${L} × ${W} = ${A}. ${A} ÷ ${k} = ${n - 1} remainder ${A % k}, so round up to ${n}.` };
      },
      'wheel-distance': (r) => {
        const [d, name] = r.pick([[50, 'bicycle'], [60, 'bicycle'], [20, 'toy cart'], [40, 'wheelbarrow'], [30, 'pushchair'], [70, 'bicycle']]), t = r.pick([10, 100]), f = (v) => `${N((v * t) / 100)} m`, a = f(PI * d);
        const x = two(r, a, [['used-the-radius', f((PI * d) / 2), `This uses the radius, ${d / 2} cm. One turn is π × the diameter.`], ['one-turn-is-the-diameter', f(d), `This moves ${d} cm for each turn. One turn is the whole circumference, not the diameter.`], ['doubled-the-diameter', f(2 * PI * d), `This doubles the diameter. ${d} cm is already the diameter, so C = 3.14 × ${d}.`]]);
        return { q: `A ${name} wheel has a diameter of ${d} cm.\nHow far does it roll in ${t} turns? Use π ≈ 3.14.`, a, x, why: `One turn = 3.14 × ${d} = ${N(PI * d)} cm. ${t} turns = ${N(PI * d * t)} cm, which is ${a}.` };
      },
    },
    spot: {
      'used-area-for-an-edge': (r) => {
        const L = r.int(5, 15), W = r.int(3, L - 1), [thing] = r.pick(EDGE.slice(0, 2)), P = 2 * (L + W); if (P === L * W) return null;
        return { q: `${thing} is ${L} m by ${W} m. How much fencing is needed to go all the way round?`, lines: [maybe(r, `The sides are ${L} m and ${W} m`), [`Length of fence = ${L} × ${W}`], `Length of fence = ${L * W} m`], got: `${L * W} m`, a: `${P} m`,
          why: `${L} × ${W} gives the area. A fence goes round the edge, so find the perimeter.`, fix: [`Length of fence = 2 × (${L} + ${W})`, `Length of fence = ${P} m`] };
      },
      'used-perimeter-to-cover': (r) => {
        const L = r.int(4, 9), W = r.int(3, L - 1), k = r.pick([5, 8, 10, 12, 20]), P = 2 * (L + W), A = L * W; if (A === P) return null;
        return { q: `A room is ${L} m by ${W} m. Carpet costs £${k} for each square metre. Find the cost of carpet for the whole floor.`, lines: [`Perimeter = 2 × (${L} + ${W}) = ${P}`, [`So ${P} m^2 of carpet is needed`], `Cost = ${P} × £${k} = £${P * k}`], got: `£${P * k}`, a: `£${A * k}`,
          why: 'Carpet covers the floor, so use the area, not the perimeter.', fix: [`Area = ${L} × ${W} = ${A} m^2`, `Cost = ${A} × £${k} = £${A * k}`] };
      },
      'rounded-down': (r) => {
        const L = r.int(5, 12), W = r.int(3, Math.min(8, L - 1)), k = r.pick([4, 5, 6]), A = L * W, n = Math.floor(A / k), m = A % k; if (!m) return null; const [thing, stuff, roll] = r.pick([['lawn', 'turf', 'roll'], ['floor', 'carpet tiles', 'box'], ['patio', 'paving', 'pack']]), pl = roll === 'box' ? 'boxes' : roll + 's';
        return { q: `A ${thing} is ${L} m by ${W} m. One ${roll} of ${stuff} covers ${k} m^2. How many ${pl} are needed?`, lines: [`Area = ${L} × ${W} = ${A} m^2`, maybe(r, `Each ${roll} covers ${k} m^2`), `${A} ÷ ${k} = ${n} remainder ${m}`, [`${n} ${pl} are enough`]], got: `${n} ${pl}`, a: `${n + 1} ${pl}`,
          why: `${n} ${pl} leave ${m} m^2 not covered. You must buy one more.`, fix: [`${n + 1} ${pl} are needed`] };
      },
      'added-two-sides-only': (r) => {
        const L = r.int(5, 15), W = r.int(3, L - 1), k = r.int(3, 9), P = 2 * (L + W);
        return { q: `A garden is ${L} m by ${W} m. Fencing costs £${k} for each metre. Find the cost of a fence all the way round.`, lines: [[`Perimeter = ${L} + ${W} = ${L + W} m`], maybe(r, `Each metre costs £${k}`), `Cost = ${L + W} × £${k}`, `Cost = £${(L + W) * k}`], got: `£${(L + W) * k}`, a: `£${P * k}`,
          why: 'Only two sides were added. A rectangle has four sides.', fix: [`Perimeter = 2 × (${L} + ${W}) = ${P} m`, `Cost = ${P} × £${k} = £${P * k}`] };
      },
      'one-turn-is-the-diameter': (r) => {
        const d = r.pick([20, 30, 40, 50, 60, 70, 80]), t = r.pick([10, 100]), useR = r.chance(0.5), one = useR ? F.round((PI * d) / 2, 2) : d;
        return { q: `A wheel has a diameter of ${d} cm. How far does it roll in ${t} turns? Use π ≈ 3.14.`, lines: useR ? [`Radius = ${d} ÷ 2 = ${d / 2} cm`, [`One turn = 3.14 × ${d / 2} cm`], `One turn = ${N(one)} cm`, `Distance = ${N(one)} × ${t} = ${N(one * t)} cm`] : [[`One turn moves the wheel ${d} cm`], `${t} turns = ${t} × ${d}`, `Distance = ${N(d * t)} cm`], got: `${N(one * t)} cm`, a: `${N(PI * d * t)} cm`,
          why: useR ? `One turn is π × the diameter, not π × the radius.` : `${d} cm is the distance across the wheel. One turn is the distance round it, the circumference.`, fix: [`One turn = 3.14 × ${d} = ${N(PI * d)} cm`, `Distance = ${N(PI * d)} × ${t} = ${N(PI * d * t)} cm`] };
      },
    },
  });
})();
