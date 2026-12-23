/* Quick test and Spot the mistake · Year 8 · Unit 8.06 Bearings and Scale Drawings */
(function () {
  const { play, maybe, fmt: F } = RS;
  const RAD = Math.PI / 180, INK = [20, 24, 33];
  const n = (v) => { const x = F.round(v, 6); return F.n(x, { sep: Math.abs(x) >= 10000 }); };
  const norm = (v) => ((v % 360) + 360) % 360;
  const b3 = (v) => String(Math.round(norm(v))).padStart(3, '0') + '°';
  const D = (v) => n(v) + '°';
  const dps = (v, k) => Math.abs(v * 10 ** k - Math.round(v * 10 ** k)) < 1e-6;

  /* ---------- drawing helpers (mm, y down; directions are bearings) ---------- */
  const to = (P, b, L) => [P[0] + L * Math.sin(b * RAD), P[1] - L * Math.cos(b * RAD)];
  const seg = (d, P, Q, o = {}) => d.line(P[0], P[1], Q[0], Q[1], Object.assign({ w: 0.45 }, o));
  const lab = (d, s, P, dx, dy) => d.text(s, P[0] + dx, P[1] + dy, { size: 8 });
  const dot = (d, P) => d.circle(P[0], P[1], 0.6, { fill: INK });
  function north(d, P, len = 11) {
    const [x, y] = P; d.line(x, y, x, y - len, { w: 0.35 });
    d.poly([[x - 1, y - len + 2], [x, y - len], [x + 1, y - len + 2]], { open: true, w: 0.35 }); d.text('N', x, y - len - 2.4, { size: 8 });
  }
  /** arc clockwise from bearing a to bearing b, with an optional label in the middle */
  const turn = (d, P, R, a, b, s, gap = 3.2) => { d.arc(P[0], P[1], R, 90 - b, 90 - a); if (s) { const m = (a + b) / 2, u = Math.sin(m * RAD); const Q = to(P, m, R + 1.6); d.text(s, Q[0], Q[1] + (Math.abs(u) < 0.5 ? (Math.cos(m * RAD) > 0 ? -1 : 1) : 0), { size: 8, align: u > 0.35 ? 'left' : u < -0.35 ? 'right' : 'center' }); } };
  /** put a letter next to P, away from the directions (bearings) already used there */
  const letter = (d, s, P, dirs) => { let x = 0, y = 0; dirs.forEach((b) => { x -= Math.sin(b * RAD); y += Math.cos(b * RAD); }); const l = Math.hypot(x, y) || 1; d.text('**' + s + '**', P[0] + (x / l) * 3.2, P[1] + (y / l) * 3.2, { size: 8 }); };
  /** make a picture box around some points: returns { w, h, f } */
  const frame = (pts, pad = 5, top = 5) => { const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x = Math.min(...xs) - pad, y = Math.min(...ys) - top; return { w: Math.max(...xs) - x + pad, h: Math.max(...ys) - y + pad, f: (p) => [p[0] - x, p[1] - y] }; };

  /* ---------- 8.06.01 Scales and scale drawings ---------- */
  const THING = { m: ['a wall', 'a path', 'a fence', 'a hedge'], km: ['a road', 'a river', 'a railway line', 'a coast path'] };
  const RATIO = [10000, 20000, 25000, 50000, 100000, 200000];
  play('8.06.01', {
    quick: {
      'drawing-to-real': (r) => {
        const k = r.pick([2, 4, 5, 10, 20]), u = r.pick(['m', 'km']), L = r.int(3, 19) / 2, t = r.pick(THING[u]); if (!dps(L / k, 2) || L * k > 100) return null;
        return { q: `The scale of a drawing is 1 cm represents ${k} ${u}. On the drawing, ${t} is ${n(L)} cm long.\nWhat is its real length?`, a: `${n(L * k)} ${u}`,
          x: [['divided-by-scale', `${n(L / k)} ${u}`, `This divides by ${k}. Each cm on the drawing is ${k} ${u}, so multiply.`], ['added-the-scale', `${n(L + k)} ${u}`, `This adds ${k}. You need ${k} ${u} for every cm, so multiply.`]],
          why: `Drawing to real: multiply by the scale. ${n(L)} × ${k} = ${n(L * k)} ${u}.` };
      },
      'real-to-drawing': (r) => {
        const k = r.pick([2, 4, 5, 10, 20]), u = r.pick(['m', 'km']), L = r.int(4, 17) / 2, R = L * k, t = r.pick(THING[u]); if (R % 1 || R <= k || R - k === L || R > 90) return null;
        return { q: `The scale of a drawing is 1 cm represents ${k} ${u}. In real life, ${t} is ${n(R)} ${u} long.\nHow long is it on the drawing?`, a: `${n(L)} cm`,
          x: [['multiplied-by-scale', `${n(R * k)} cm`, `This multiplies by ${k}. The drawing is smaller than real life, so divide.`], ['took-away-the-scale', `${n(R - k)} cm`, `This takes away ${k}. Find how many lots of ${k} ${u} there are, so divide.`]],
          why: `Real to drawing: divide by the scale. ${n(R)} ÷ ${k} = ${n(L)} cm.` };
      },
      'ratio-to-km': (r) => {
        const S = r.pick(RATIO), d = r.int(4, 24) / 2, km = (d * S) / 1e5, big = r.chance(0.5); if (!dps(km, 2) || km < 0.3) return null;
        return { q: `The scale of a map is 1 : ${n(S)}. Two villages are ${n(d)} cm apart on the map.\nHow far apart are they in real life?`, a: `${n(km)} km`,
          x: [['too-few-zeros', `${n(km * 10)} km`, `This uses 1 km = 10 000 cm. But 1 km = 1000 m = 100 000 cm.`], big ? ['cm-as-metres', `${n(km * 100)} km`, `The answer ${n(d * S)} is in cm, not in m. Divide by 100 first, then by 1000.`] : ['too-many-zeros', `${n(km / 10)} km`, `This uses 1 km = 1 000 000 cm. But 1 km = 1000 m = 100 000 cm.`]],
          why: `${n(d)} × ${n(S)} = ${n(d * S)} cm. Divide by 100 to get ${n((d * S) / 100)} m, then by 1000 to get ${n(km)} km.` };
      },
      'km-to-map': (r) => {
        const S = r.pick(RATIO), d = r.int(2, 14), km = (d * S) / 1e5, low = r.chance(0.5); if (!dps(km, 2) || km < 0.5) return null;
        return { q: `The scale of a map is 1 : ${n(S)}. A road is ${n(km)} km long.\nHow long is it on the map?`, a: `${n(d)} cm`,
          x: [['too-few-zeros', `${n(d / 10)} cm`, `This uses 1 km = 10 000 cm. But 1 km = 100 000 cm.`], low ? ['left-in-metres', `${n(d / 100)} cm`, `This changes ${n(km)} km to ${n(km * 1000)} m, but not to cm. Both parts of the scale must be in cm.`] : ['too-many-zeros', `${n(d * 10)} cm`, `This uses 1 km = 1 000 000 cm. But 1 km = 100 000 cm.`]],
          why: `${n(km)} km = ${n(km * 1e5)} cm. Then ${n(km * 1e5)} ÷ ${n(S)} = ${n(d)} cm.` };
      },
      'scale-as-ratio': (r) => {
        const u = r.pick(['km', 'km', 'm']), k = u === 'km' ? r.pick([2, 3, 4, 5, 6, 8]) : r.pick([2, 3, 4, 5, 6, 8, 10, 20]), f = u === 'km' ? 1e5 : 100, more = r.chance(0.5);
        return { q: `The scale of a ${u === 'km' ? 'map' : 'plan'} is 1 cm represents ${k} ${u}.\nWhat is this scale as a ratio?`, a: `1 : ${n(k * f)}`,
          x: [u === 'km' ? ['changed-to-metres', `1 : ${n(k * 1000)}`, `${k} km is ${n(k * 1000)} m. Change it to cm as well, because the 1 is in cm.`] : ['did-not-change-units', `1 : ${k}`, `This compares cm with m. Both parts must be in the same unit.`], more ? ['too-many-zeros', `1 : ${n(k * f * 10)}`, `There is one zero too many. 1 ${u} = ${n(f)} cm.`] : ['too-few-zeros', `1 : ${n((k * f) / 10)}`, `There is one zero missing. 1 ${u} = ${n(f)} cm.`]],
          why: `Change ${k} ${u} to cm: ${k} × ${n(f)} = ${n(k * f)}. So the ratio is 1 : ${n(k * f)}.` };
      },
      'plan-to-metres': (r) => {
        const S = r.pick([20, 50, 200]), L = r.int(3, 12), m = (L * S) / 100, up = r.chance(0.5); if (m < 0.5 || !dps(m / 10, 2)) return null; const t = S === 200 ? 'garden' : 'room'; if (t === 'room' && (m < 2 || m > 6)) return null;
        return { q: `The scale of a plan is 1 : ${S}. On the plan, a ${t} is ${L} cm long.\nHow long is the real ${t}?`, a: `${n(m)} m`,
          x: [['divided-by-10', `${n(m * 10)} m`, `This divides ${L * S} cm by 10. There are 100 cm in 1 m.`], up ? ['left-in-cm', `${n(m * 100)} m`, `${L} × ${S} = ${L * S}, but this is in cm. Change it to m.`] : ['divided-by-1000', `${n(m / 10)} m`, `This divides ${L * S} cm by 1000. There are 100 cm in 1 m.`]],
          why: `${L} × ${S} = ${L * S} cm. Divide by 100 to change cm to m: ${n(m)} m.` };
      },
      'area-from-a-plan': (r) => {
        const k = r.pick([2, 3, 4, 5, 10]), a = r.int(3, 7), b = r.int(2, 5); if (a <= b) return null;
        const g = k >= 5 ? 'field' : 'garden';
        return { q: `A plan has the scale 1 cm represents ${k} m. On the plan, a ${g} is a rectangle ${a} cm by ${b} cm.\nWhat is the real area of the ${g}?`, a: `${a * b * k * k} m^2`,
          x: [['scaled-area-once', `${a * b * k} m^2`, `This multiplies the plan area by ${k}. Both lengths must be multiplied by ${k}.`], ['area-of-plan', `${a * b} m^2`, `${a} × ${b} is the area on the plan in cm^2. Find the real lengths first.`]],
          why: `The real lengths are ${a} × ${k} = ${a * k} m and ${b} × ${k} = ${b * k} m. Area = ${a * k} × ${b * k} = ${a * b * k * k} m^2.` };
      },
    },
    spot: {
      'cm-to-km': (r) => {
        const S = r.pick([20000, 25000, 50000]), d = r.int(4, 24) / 2, km = (d * S) / 1e5; if (!dps(km, 2) || d * S % 1000) return null;
        return { q: `The scale of a map is 1 : ${n(S)}. Two farms are ${n(d)} cm apart on the map. How far apart are they in real life?`, lines: [`${n(d)} × ${n(S)} = ${n(d * S)}`, maybe(r, `Real distance = ${n(d * S)} cm`), ['1 km = 1000 cm'], `${n(d * S)} ÷ 1000 = ${n(km * 100)}, so ${n(km * 100)} km`], got: `${n(km * 100)} km`, a: `${n(km)} km`,
          why: '1 km is 1000 m, not 1000 cm. There are 100 000 cm in 1 km.', fix: [`${n(d * S)} cm ÷ 100 = ${n((d * S) / 100)} m`, `${n((d * S) / 100)} m ÷ 1000 = ${n(km)} km`] };
      },
      'wrong-unit-in-ratio': (r) => {
        const S = r.pick([20000, 25000, 50000]), d = r.pick([2, 4, 6, 8, 10, 12]), km = (d * S) / 1e5; if (!dps(km, 2)) return null;
        return { q: `The scale of a map is 1 : ${n(S)}. A path is ${d} cm long on the map. How long is the real path?`, lines: [[`1 cm on the map is ${n(S)} m`], `${d} × ${n(S)} = ${n(d * S)} m`, `${n(d * S)} ÷ 1000 = ${n(km * 100)}, so ${n(km * 100)} km`], got: `${n(km * 100)} km`, a: `${n(km)} km`,
          why: `Both parts of a ratio have the same unit. 1 cm on the map is ${n(S)} cm in real life.`, fix: [`1 cm on the map is ${n(S)} cm = ${n(S / 100)} m`, `${d} × ${n(S / 100)} = ${n((d * S) / 100)} m = ${n(km)} km`] };
      },
      'multiplied-not-divided': (r) => {
        const k = r.pick([2, 4, 5, 10]), L = r.int(4, 15) / 2, R = L * k, u = r.pick(['m', 'km']), t = r.pick(THING[u]); if (R % 1) return null;
        return { q: `The scale of a drawing is 1 cm represents ${k} ${u}. In real life, ${t} is ${n(R)} ${u} long. How long is it on the drawing?`, lines: [maybe(r, `1 cm on the drawing is ${k} ${u}`), [`Length on the drawing = ${n(R)} × ${k}`], `Length on the drawing = ${n(R * k)} cm`], got: `${n(R * k)} cm`, a: `${n(L)} cm`,
          why: `The drawing must be much smaller than real life. Divide by ${k} to find how many cm to draw.`, fix: [`${n(R)} ÷ ${k} = ${n(L)}`, `Length on the drawing = ${n(L)} cm`] };
      },
      'km-to-cm': (r) => {
        const S = r.pick([10000, 20000, 25000, 50000]), d = r.int(2, 12), km = (d * S) / 1e5; if (!dps(km, 2) || km < 0.5) return null;
        return { q: `The scale of a map is 1 : ${n(S)}. A lake is ${n(km)} km long. How long is it on the map?`, lines: [maybe(r, 'Change km to cm first'), [`${n(km)} km = ${n(km * 1e4)} cm`], `${n(km * 1e4)} ÷ ${n(S)} = ${n(d / 10)}`, `Length on the map = ${n(d / 10)} cm`], got: `${n(d / 10)} cm`, a: `${n(d)} cm`,
          why: '1 km = 1000 m and 1 m = 100 cm, so 1 km = 100 000 cm. There is a zero missing.', fix: [`${n(km)} km = ${n(km * 1e5)} cm`, `${n(km * 1e5)} ÷ ${n(S)} = ${n(d)}, so ${n(d)} cm`] };
      },
      'scaled-area-once': (r) => {
        const k = r.pick([2, 3, 4, 5, 10]), a = r.int(3, 7), b = r.int(2, 5); if (a <= b) return null;
        return { q: `The scale of a plan is 1 cm represents ${k} m. On the plan, a ${k >= 5 ? 'field' : 'garden'} is a rectangle ${a} cm by ${b} cm. Find the real area.`, lines: [`Area on the plan = ${a} × ${b} = ${a * b} cm^2`, maybe(r, `1 cm represents ${k} m`), [`1 cm^2 on the plan is ${k} m^2`], `Real area = ${a * b} × ${k} = ${a * b * k} m^2`], got: `${a * b * k} m^2`, a: `${a * b * k * k} m^2`,
          why: `A square 1 cm by 1 cm on the plan is ${k} m by ${k} m in real life. That is ${k * k} m^2.`, fix: [`Real lengths: ${a} × ${k} = ${a * k} m and ${b} × ${k} = ${b * k} m`, `Real area = ${a * k} × ${b * k} = ${a * b * k * k} m^2`] };
      },
    },
  });

  /* ---------- 8.06.02 Three-figure bearings ---------- */
  /** North line at P and one arm on bearing b; the marked angle runs clockwise from bearing f to bearing g with label s. South or other lines in extra. */
  const oneArm = (b, f, g, s, names = ['A', 'B'], extra = []) => {
    const P0 = [0, 0], Q0 = to(P0, b, 24), m = frame([P0, Q0, [0, -21], [-14, 4], [14, 4], ...extra.map((e) => to(P0, e, 17))], 5, 1);
    return { w: m.w, h: m.h, alt: `A North line at ${names[0]} and a line from ${names[0]} to ${names[1]}. The angle marked is ${s}`, draw: (d) => { const P = m.f(P0), Q = m.f(Q0); north(d, P, 16); extra.forEach((e) => { seg(d, P, to(P, e, 14), { dash: true, w: 0.35 }); const T = to(P, e, 16.6); d.text(e === 180 ? 'S' : e === 90 ? 'E' : 'W', T[0], T[1], { size: 8 }); }); seg(d, P, Q); dot(d, P); dot(d, Q); if (extra.length) { turn(d, P, 7, f, g); const T = to(P, (f + g) / 2, 13.4); d.text(s, T[0], T[1], { size: 8 }); } else turn(d, P, 6, f, g, s); letter(d, names[1], Q, [b + 180]); letter(d, names[0], P, [0, b, ...extra]); } };
  };
  /** small picture: B on bearing b from A, with a North line at A */
  const bearingPic = (b) => { const P0 = [0, 0], Q0 = to(P0, b, 17), m = frame([P0, Q0, [0, -15], [-9, 0], [9, 0], [0, 9]], 5, 4.5); return { w: m.w, h: m.h, alt: 'A North line at A and a line from A to B', draw: (d) => { const P = m.f(P0), Q = m.f(Q0); north(d, P, 12); seg(d, P, Q); dot(d, P); dot(d, Q); letter(d, 'B', Q, [b + 180]); letter(d, 'A', P, [0, b]); } }; };
  const COMP = [['north-east', 45], ['east', 90], ['south-east', 135], ['south-west', 225], ['west', 270], ['north-west', 315]];
  const cap = (s) => s.split('-').map((w, i) => (i ? w : w[0].toUpperCase() + w.slice(1))).join('-');
  const PAIRS = [['A', 'B'], ['P', 'Q'], ['X', 'Y'], ['S', 'T'], ['C', 'D']];

  play('8.06.02', {
    quick: {
      'compass-direction': (r) => {
        const [w, v] = r.pick(COMP), S = Math.abs(180 - v), [t, go] = r.pick([['ship', 'sails'], ['plane', 'flies'], ['walker', 'goes'], ['bird', 'flies']]);
        return { q: `A ${t} ${go} **${cap(w)}**.\nWhat is this direction as a bearing?`, a: b3(v), form: true,
          x: [['anticlockwise', b3(360 - v), 'This turns anticlockwise from North. Bearings are always clockwise.'], v === 90 || v === 45 ? ['not-three-figures', `${v}°`, 'The angle is right, but a bearing needs three figures.'] : v === 270 ? ['half-turn', '180°', 'This is South. West is another quarter turn clockwise.'] : ['measured-from-south', b3(S), `This is the angle from South. A bearing starts at North.`]],
          why: `Start at North and turn clockwise. ${cap(w)} is ${v}°${v < 100 ? `, written ${b3(v)}` : ''}.` };
      },
      'three-figures': (r) => {
        const one = r.chance(0.5), v = one ? r.int(2, 9) : r.int(12, 88); if (!one && (v % 10 === 0 || v === 45)) return null;
        return { q: `B is ${v}° clockwise from North, as seen from A.\nWhat is the bearing of B from A?`, a: b3(v), form: true,
          x: [['not-three-figures', `${v}°`, `The angle is right, but a bearing needs three figures: ${b3(v)}.`], one ? ['zero-at-the-end', b3(v * 10), `This is ${v * 10}°, which is a different angle. Both zeros go at the front.`] : ['anticlockwise', b3(360 - v), `This is 360° − ${v}°. The angle is already clockwise, so do not take it from 360°.`]],
          why: `The angle is already clockwise from North. Write ${one ? 'two zeros' : 'a zero'} at the front to make three figures: ${b3(v)}.` };
      },
      'anticlockwise-angle': (r) => {
        const a = r.int(25, 155); if (Math.abs(a - 90) < 6) return null; const names = r.pick(PAIRS), alt = r.chance(0.5);
        return { q: `What is the bearing of ${names[1]} from ${names[0]}? Not drawn accurately.`, diagram: oneArm(a < 90 ? 295 : 235, a < 90 ? 295 : 235, 360, D(a), names), a: b3(360 - a),
          x: [['used-anticlockwise-angle', b3(a), `${D(a)} is measured anticlockwise from North. A bearing is clockwise.`], alt ? ['added-180', b3(180 + a), `This adds 180° to ${D(a)}. A full turn is 360°, so take ${D(a)} from 360°.`] : ['subtracted-from-180', b3(180 - a), `This takes ${D(a)} from 180°. A full turn is 360°, not 180°.`]],
          why: `Go clockwise from North: 360° − ${D(a)} = ${b3(360 - a)}.` };
      },
      'angle-from-south': (r) => {
        const a = r.int(15, 75), east = r.chance(0.5), v = east ? 180 - a : 180 + a, names = r.pick(PAIRS); if (names[0] === 'S' || Math.abs(a - 45) < 3) return null;
        return { q: `What is the bearing of ${names[1]} from ${names[0]}? Not drawn accurately.`, diagram: oneArm(east ? 135 : 225, east ? 135 : 180, east ? 180 : 225, D(a), names, [180]), a: b3(v),
          x: [['used-given-angle', b3(a), `${D(a)} is measured from South. A bearing is measured from North.`], ['wrong-side-of-south', b3(360 - v), `This is the other side of South. ${names[1]} is ${east ? 'less' : 'more'} than a half turn clockwise from North.`]],
          why: `South is 180° from North. ${names[1]} is ${D(a)} ${east ? 'before' : 'after'} South, so 180° ${east ? '−' : '+'} ${D(a)} = ${b3(v)}.` };
      },
      'which-picture': (r) => {
        const b = 10 * r.int(2, 34); if (b % 90 < 20 || b % 90 > 70 || Math.abs(b - 180) < 20) return null;
        return { q: `B is on a bearing of ${b3(b)} from A.\nWhich picture shows this?`, a: `line on a bearing of ${b3(b)}`, form: true,
          x: [['anticlockwise', `line on a bearing of ${b3(360 - b)}`, `This turns ${D(b)} anticlockwise from North. Bearings are clockwise.`], ['opposite-direction', `line on a bearing of ${b3(b + 180)}`, `This is the opposite direction. The line has turned ${D(norm(b + 180))} clockwise from North.`]],
          pics: [bearingPic(b), bearingPic(360 - b), bearingPic(norm(b + 180))], why: `Start at A, face North and turn ${D(b)} clockwise. ${b < 90 ? 'That is between North and East' : b < 180 ? 'That is between East and South' : b < 270 ? 'That is between South and West' : 'That is between West and North'}.` };
      },
      'where-to-measure': (r) => {
        const [p, q] = r.shuffle(r.pick(PAIRS)), t = r.pick(['ship', 'tower', 'town', 'tree', 'hut']);
        return { q: `You want the bearing of ${t} ${p} from ${t} ${q}.\nWhere do you start, and which way do you turn?`, a: `At ${q}, clockwise from North`,
          x: [['wrong-point', `At ${p}, clockwise from North`, `The word "from" tells you where to stand. It is from ${q}.`], ['anticlockwise', `At ${q}, anticlockwise from North`, 'The place is right, but bearings are always clockwise.']],
          why: `"From ${q}" means stand at ${q}. Face North, then turn clockwise until you face ${p}.` };
      },
      'turning-past-north': (r) => {
        const b = 5 * r.int(42, 68), t = r.pick([90, 100, 110, 120, 130, 140, 150]); if (b + t <= 365 || b - t === b + t - 360) return null;
        return { q: `A ship sails on a bearing of ${b3(b)}. It then turns ${t}° clockwise.\nWhat is its new bearing?`, a: b3(b + t),
          x: [['more-than-360', `${b + t}°`, `This is more than a full turn. Take away 360°.`], ['turned-anticlockwise', b3(b - t), `This is ${b}° − ${t}°, which is an anticlockwise turn.`]],
          why: `${b}° + ${t}° = ${b + t}°. This is more than 360°, so take away 360°: ${b3(b + t)}.` };
      },
    },
    spot: {
      'used-anticlockwise-angle': (r) => {
        const a = r.int(25, 155); if (Math.abs(a - 90) < 6) return null; const names = r.pick(PAIRS);
        return { q: `Find the bearing of ${names[1]} from ${names[0]}. Not drawn accurately.`, diagram: oneArm(a < 90 ? 295 : 235, a < 90 ? 295 : 235, 360, D(a), names), lines: [[`The clockwise angle from North is ${D(a)}`], `The bearing is ${b3(a)}`], got: b3(a), a: b3(360 - a),
          why: `The angle of ${D(a)} goes anticlockwise from North. Bearings go clockwise.`, fix: [`The clockwise angle is 360° − ${D(a)} = ${D(360 - a)}`, `The bearing is ${b3(360 - a)}`] };
      },
      'wrong-side-of-south': (r) => {
        const a = r.int(15, 75), east = r.chance(0.5), v = east ? 180 - a : 180 + a, names = r.pick(PAIRS); if (names[0] === 'S' || Math.abs(a - 45) < 3) return null;
        return { q: `Find the bearing of ${names[1]} from ${names[0]}. Not drawn accurately.`, diagram: oneArm(east ? 135 : 225, east ? 135 : 180, east ? 180 : 225, D(a), names, [180]), lines: ['From North to South is 180° clockwise', maybe(r, `The marked angle is ${D(a)}, measured from South`), [`${names[1]} is ${east ? 'after' : 'before'} South, so ${east ? 'add' : 'subtract'} ${D(a)}`], `The bearing is 180° ${east ? '+' : '−'} ${D(a)} = ${b3(360 - v)}`], got: b3(360 - v), a: b3(v),
          why: `Turn clockwise from North. You reach ${names[1]} ${east ? 'before' : 'after'} you reach South.`, fix: [`${names[1]} is ${east ? 'before' : 'after'} South, so ${east ? 'subtract' : 'add'} ${D(a)}`, `The bearing is 180° ${east ? '−' : '+'} ${D(a)} = ${b3(v)}`] };
      },
      'not-three-figures': (r) => {
        const b = 5 * r.int(42, 68), t = r.pick([90, 100, 110, 120, 130, 140, 150]), v = b + t - 360; if (v < 5 || v > 95) return null;
        return { q: `A plane flies on a bearing of ${b3(b)}. It then turns ${t}° clockwise. Find its new bearing.`, lines: [`${b}° + ${t}° = ${b + t}°`, maybe(r, 'This is more than a full turn'), `${b + t}° − 360° = ${v}°`, [`The new bearing is written ${v}°`]], got: `${v}°`, a: b3(v), form: true,
          why: 'The angle is right, but a bearing must be written with three figures.', fix: [`The new bearing is ${b3(v)}`] };
      },
      'full-turn-180': (r) => {
        const b = 5 * r.int(42, 68), t = r.pick([90, 100, 110, 120, 130, 140, 150]), s = b + t; if (s < 365 || s - 180 >= 360) return null;
        return { q: `A boat sails on a bearing of ${b3(b)}. It then turns ${t}° clockwise. Find its new bearing.`, lines: [`${b}° + ${t}° = ${s}°`, ['A full turn is 180°, so take away 180°'], `${s}° − 180° = ${s - 180}°`, `The new bearing is ${b3(s - 180)}`], got: b3(s - 180), a: b3(s),
          why: '180° is only a half turn. A full turn is 360°.', fix: ['A full turn is 360°, so take away 360°', `${s}° − 360° = ${s - 360}°, so the new bearing is ${b3(s)}`] };
      },
      'compass-wrong-way': (r) => {
        const [w, v, s, t] = r.pick([['North-east', 45, 'East', 90], ['South-west', 225, 'West', 270], ['North-west', 315, 'West', 270], ['South-east', 135, 'East', 90]]), x = 360 - t, start = w[0] === 'S' ? 180 : s === 'East' ? 360 : 0, nm = w[0] === 'S' ? 'South' : 'North', wr = (start + x) / 2;
        const o = r.pick(['ship', 'plane', 'walker', 'cyclist', 'boat']);
        return { q: `A ${o} goes ${w}. Write this direction as a bearing.`, lines: [`${w} is halfway between ${nm} and ${s}`, [`${s} is ${b3(x)}`], maybe(r, `${nm} is ${start === 180 ? '180°' : start === 0 ? '000°' : '000° or 360°'}`), `Halfway is ${b3(wr)}`], got: b3(wr), a: b3(v),
          why: `Turn clockwise from North. ${s} is ${s === 'East' ? 'one quarter turn, 090°' : 'three quarter turns, 270°'}.`, fix: [`${s} is ${b3(t)}`, `${w} is ${b3(v)}`] };
      },
    },
  });

  /* ---------- 8.06.03 Measuring bearings and distances ---------- */
  /** a protractor with its centre on A and its straight edge on the North line. right: which side it is on. swap: which scale has 0 at North */
  const protractor = (ang, right, swap) => {
    const R = 27, P = [right ? 8 : 45, 40], s = right ? 1 : -1, at = (a, L) => to(P, s * a, L);
    return { w: 53, h: 73, alt: 'A North line at A, a line from A to B, and a protractor with its centre on A. Its straight edge lies along the North line', draw: (d) => {
      d.arc(P[0], P[1], R, right ? -90 : 90, right ? 90 : 270); d.line(P[0], P[1], P[0], P[1] + R, { w: 0.3 }); north(d, P, 34);
      for (let a = 0; a <= 180; a += 10) seg(d, at(a, R), at(a, R - (a % 20 ? 1.4 : 2.4)), { w: 0.25 });
      for (let a = 0; a <= 180; a += 20) { const u = at(a, R + 3), v = at(a, R - 5.4), k = a % 180 ? 0 : s, j = a === 20 || a === 160 ? s * 0.9 : k * 3.2; d.text(String(swap ? 180 - a : a), u[0] + k * 3.4, u[1], { size: 7.5 }); d.text(String(swap ? a : 180 - a), v[0] + j, v[1], { size: 7.5 }); }
      const B = at(ang, R + 8); seg(d, P, B); dot(d, P); dot(d, B); letter(d, 'B', B, [s * ang + 180]); d.text('**A**', P[0] - s * 3.2, P[1], { size: 8 });
    } };
  };
  /** line AB above a ruler marked in cm; it runs from s cm to e cm */
  const ruler = (s, e) => ({ w: 82, h: 21, alt: 'Line AB lies along the edge of a ruler marked in centimetres', draw: (d) => {
    const X = (c) => 5 + c * 9, y = 8; d.poly([[2, y], [80, y], [80, 20], [2, 20]], { w: 0.3 });
    for (let i = 0; i <= 80; i++) d.line(X(i / 10), y, X(i / 10), y + (i % 10 ? (i % 5 ? 1.5 : 2.6) : 4), { w: 0.18 });
    for (let i = 0; i <= 8; i++) d.text(String(i), X(i), y + 6.6, { size: 8 }); d.text('cm', 74, y + 9.6, { size: 7.5 });
    const A = [X(s), 5.6], B = [X(e), 5.6]; seg(d, A, B, { w: 0.6 }); dot(d, A); dot(d, B); lab(d, '**A**', A, 0, -3); lab(d, '**B**', B, 0, -3);
  } });
  /** where the protractor goes: centre C, zero mark on bearing z */
  const placePic = (b, atB, along, box) => { const P0 = [0, 0], Q0 = to(P0, b, 16), z = along ? b : 0, C0 = atB ? Q0 : P0, m0 = frame([P0, Q0, [0, -13], [-5, 0], ...[0, 45, 90, 135, 180].map((a) => to(C0, z + a, 11))], 4, 2), ox = box ? (box[0] - m0.w) / 2 : 0, oy = box ? (box[1] - m0.h) / 2 : 0, m = { w: box ? box[0] : m0.w, h: box ? box[1] : m0.h, f: (p) => { const q = m0.f(p); return [q[0] + ox, q[1] + oy]; } };
    return { w: m.w, h: m.h, alt: 'A North line at A, a line from A to B, and a protractor', draw: (d) => { const [P, Q, C] = [P0, Q0, C0].map(m.f), R = 8.5; d.arc(C[0], C[1], R, 90 - z - 180, 90 - z, { color: d.col }); seg(d, to(C, z, R), to(C, z + 180, R), { w: 0.3, color: d.col }); for (let a = 0; a <= 180; a += 20) seg(d, to(C, z + a, R), to(C, z + a, R - 1.3), { w: 0.2, color: d.col });
      const O = to(C, z + 11, R + 2.2); north(d, P, 10.5); seg(d, P, Q); dot(d, P); dot(d, Q); d.text('0', O[0] + (z ? 0 : 0.6), O[1], { size: 7.5, color: d.col }); if (atB) d.text('**B**', Q[0] - 3, Q[1] + (b > 90 ? 3 : -3), { size: 8 }); else letter(d, 'B', Q, [b + 180]); d.text('**A**', P[0] + (along && b > 90 ? 3.2 : -3.2), P[1] + (along ? -1.6 : 0.8), { size: 8 }); } }; };
  /** A to B to C with North lines at A and B; labels are the letters for the three marked angles */
  const twoLegs = (t1, t2, L) => { const A0 = [0, 0], B0 = to(A0, t1, 30), C0 = to(B0, t2, 24), m = frame([A0, B0, C0, [0, -17], [B0[0], B0[1] - 17]], 5, 1);
    return { w: m.w, h: m.h, alt: `A line from A to B and a line from B to C, with North lines at A and B. Three angles are marked ${L.slice().sort().join(', ')}`, draw: (d) => { const [A, B, C] = [A0, B0, C0].map(m.f); north(d, A, 13); north(d, B, 13); seg(d, A, B); seg(d, B, C); [A, B, C].forEach((p) => dot(d, p)); turn(d, A, 5, 0, t1, L[0]); turn(d, B, 5, 0, t2, L[1]); turn(d, B, 6.5, t2, t1 + 180, L[2]); letter(d, 'A', A, [0, t1]); d.text('**B**', B[0] - 2.6, B[1] - 3, { size: 8 }); letter(d, 'C', C, [t2 + 180]); } }; };
  const QUAD = [['North', 'East', 0], ['East', 'South', 90], ['South', 'West', 180], ['West', 'North', 270]];
  const range = (q) => `Between ${b3(q)} and ${q === 270 ? '360°' : b3(q + 90)}`;

  play('8.06.03', {
    quick: {
      'read-under-180': (r) => {
        const t = r.pick([30, 50, 70, 110, 130, 150]), sw = r.chance(0.5);
        return { q: 'What is the bearing of B from A?', diagram: protractor(t, true, sw), a: b3(t), form: true,
          x: [['wrong-protractor-scale', b3(180 - t), 'This uses the wrong scale. Use the scale that has 0 on the North line.'], t < 100 ? ['not-three-figures', `${t}°`, 'The angle is right, but a bearing needs three figures.'] : ['anticlockwise', b3(360 - t), `This is 360° − ${t}°. The angle here is already clockwise.`]],
          why: `Use the scale with 0 on the North line. AB is at ${t}°, so the bearing is ${b3(t)}.` };
      },
      'read-over-180': (r) => {
        const t = r.pick([30, 50, 70, 110, 130, 150]), sw = r.chance(0.5);
        return { q: 'What is the bearing of B from A?', diagram: protractor(t, false, sw), a: b3(360 - t),
          x: [['used-anticlockwise-angle', b3(t), `The angle ${t}° is anticlockwise from North. A bearing is clockwise.`], ['wrong-protractor-scale', b3(180 + t), `This is 360° − ${180 - t}°. The ${180 - t}° comes from the wrong scale.`]],
          why: `The scale with 0 at North reads ${t}°, going anticlockwise. So the bearing is 360° − ${t}° = ${b3(360 - t)}.` };
      },
      'place-the-protractor': (r) => {
        const b = 5 * r.int(9, 27); if (Math.abs(b - 90) < 10) return null; const sz = [placePic(b, false, false), placePic(b, true, false), placePic(b, false, true)], box = [Math.max(...sz.map((p) => p.w)), Math.max(...sz.map((p) => p.h))]; /* one size for all three, so the right picture is not drawn bigger */
        return { q: 'You want to measure the bearing of B from A.\nWhich picture shows the protractor in the right place?', a: 'centre on A, 0 on the North line', form: true,
          x: [['measured-at-wrong-point', 'centre on B, 0 pointing North', 'The bearing is **from** A, so the centre of the protractor goes on A.'], ['zero-on-the-line', 'centre on A, 0 on the line AB', 'The 0 must be on the North line, because bearings start from North.']],
          pics: [placePic(b, false, false, box), placePic(b, true, false, box), placePic(b, false, true, box)], why: 'Put the centre on A and the 0 on the North line. Then read clockwise to AB.' };
      },
      'measure-with-ruler': (r) => {
        const s = r.int(1, 2), e = r.int(45, 78) / 10, k = r.pick([2, 5, 10]), L = F.round(e - s, 1), low = r.chance(0.7); if (L % 1 === 0 || e % 1 === 0 || L * k === e) return null;
        return { q: `The scale of a map is 1 cm to ${k} km.\nWhat is the real distance from A to B?`, diagram: ruler(s, e), a: `${n(L * k)} km`,
          x: [['did-not-start-at-zero', `${n(e * k)} km`, `The line ends at ${n(e)} cm, but it starts at ${s} cm. Its length is ${n(L)} cm.`], ['forgot-the-scale', `${n(L)} km`, `${n(L)} cm is the length on the map. Multiply by ${k} to get the real distance.`]].map((x, i) => (i && s === 2 && low ? ['started-at-one', `${n((e - 1) * k)} km`, 'This takes away 1 cm. The line starts at 2 cm, so take away 2 cm.'] : x)),
          why: `AB is ${n(e)} − ${s} = ${n(L)} cm long. ${n(L)} × ${k} = ${n(L * k)} km.` };
      },
      'which-angle': (r) => {
        const t1 = r.int(55, 115), t2 = r.int(110, 165), L = r.shuffle(['p', 'q', 'r']); if (t1 + 180 - t2 < 65) return null;
        return { q: 'Which marked angle is the bearing of C from B?', diagram: twoLegs(t1, t2, L), a: `Angle ${L[1]}`,
          x: [['measured-at-wrong-point', `Angle ${L[0]}`, `Angle ${L[0]} is at A. It is the bearing of B from A.`], ['measured-between-lines', `Angle ${L[2]}`, `Angle ${L[2]} is between BC and BA. It does not start from a North line.`]],
          why: `"From B" means measure at B. Go clockwise from the North line at B to BC: angle ${L[1]}.` };
      },
      'sensible-size': (r) => {
        const i = r.int(0, 3), [u, v, q] = QUAD[i], b = q + r.int(20, 70), nx = QUAD[3 - i][2], op = (q + 180) % 360, names = r.pick(PAIRS), m = bearingPic(b);
        return { q: 'You are going to measure the bearing of B from A.\nHow big should it be?', diagram: m, a: range(q),
          x: [['anticlockwise', range(nx), 'This goes anticlockwise from North. Bearings go clockwise.'], ['opposite-direction', range(op), 'This is the direction from B to A. Start at A.']],
          why: `Going clockwise from North, AB is between ${u} and ${v}. That is ${range(q).toLowerCase()}.` };
      },
    },
    spot: {
      'wrong-protractor-scale': (r) => {
        const t = r.pick([30, 50, 70, 110, 130, 150]), sw = r.chance(0.5);
        return { q: 'Measure the bearing of B from A.', diagram: protractor(t, true, sw), lines: [maybe(r, 'The centre of the protractor is on A'), [`AB is ${180 - t}° clockwise from North`], `The bearing of B from A is ${b3(180 - t)}`], got: b3(180 - t), a: b3(t),
          why: 'The wrong scale was used. Use the scale that has 0 on the North line.', fix: [`AB is ${t}° clockwise from North`, `The bearing of B from A is ${b3(t)}`] };
      },
      'forgot-360': (r) => {
        const t = r.pick([30, 50, 70, 110, 130, 150]), sw = r.chance(0.5);
        return { q: 'Measure the bearing of B from A.', diagram: protractor(t, false, sw), lines: [maybe(r, 'The 0 of the protractor is on the North line'), `The angle between North and AB is ${t}°`, ['This angle is clockwise from North'], `The bearing of B from A is ${b3(t)}`], got: b3(t), a: b3(360 - t),
          why: `B is on the left of the North line, so the angle of ${t}° is anticlockwise.`, fix: ['This angle is anticlockwise, so take it from 360°', `360° − ${t}° = ${b3(360 - t)}`] };
      },
      'did-not-start-at-zero': (r) => {
        const s = r.int(1, 2), e = r.int(45, 78) / 10, k = r.pick([2, 5, 10]), L = F.round(e - s, 1); if (L % 1 === 0 || e % 1 === 0) return null;
        return { q: `The scale is 1 cm to ${k} km. Find the real distance from A to B.`, diagram: ruler(s, e), lines: [maybe(r, 'Measure AB, then use the scale'), [`AB is ${n(e)} cm long`], `${n(e)} × ${k} = ${n(e * k)}`, `The real distance is ${n(e * k)} km`], got: `${n(e * k)} km`, a: `${n(L * k)} km`,
          why: `The line does not start at 0. It starts at ${s} cm and ends at ${n(e)} cm.`, fix: [`AB is ${n(e)} − ${s} = ${n(L)} cm long`, `${n(L)} × ${k} = ${n(L * k)}, so ${n(L * k)} km`] };
      },
      'divided-by-scale': (r) => {
        const k = r.pick([2, 5, 10]), L = r.int(22, 78) / 10, a = r.int(20, 160); if (L % 1 === 0 || !dps(L / k, 2) || a === 90) return null;
        return { q: `On a map, 1 cm represents ${k} km. AB is ${n(L)} cm long. AB is ${a}° anticlockwise from North at A. Find the bearing of B from A and the real distance.`, lines: [`Bearing = 360° − ${a}° = ${b3(360 - a)}`, [`Real distance = ${n(L)} ÷ ${k}`], `${b3(360 - a)} and ${n(L / k)} km`], got: `${n(L / k)} km`, a: `${n(L * k)} km`,
          why: `Each cm on the map is ${k} km in real life. Multiply to go from the map to real life.`, fix: [`Real distance = ${n(L)} × ${k} = ${n(L * k)} km`] };
      },
      'measured-at-wrong-point': (r) => {
        const t = 5 * r.int(5, 31); if (t % 90 === 0) return null; const names = r.pick(PAIRS), [p, q] = names;
        return { q: `On a map, the bearing of ${q} from ${p} is ${b3(t)} and the bearing of ${p} from ${q} is ${b3(t + 180)}. A plane flies from ${p} to ${q}. Which bearing does it fly on?`, lines: [maybe(r, `The plane goes to ${q}`), [`Going to ${q} means measuring at ${q}`], `Use the bearing of ${p} from ${q}`, `The plane flies on ${b3(t + 180)}`], got: b3(t + 180), a: b3(t),
          why: `The plane starts at ${p}, so measure at ${p}. "From" tells you where to stand.`, fix: [`The plane starts at ${p}, so use the bearing of ${q} from ${p}`, `The plane flies on ${b3(t)}`] };
      },
    },
  });

  /* ---------- 8.06.04 Plotting points and reverse bearings ---------- */
  /** parallel North lines at two points; the bearing at the first and the angle x at the second */
  const parallel = (t, names) => ({ w: 56, h: 52, alt: `Points ${names[0]} and ${names[1]} joined by a line, with a North line at each. The angle at ${names[0]} is ${t}. The angle x at ${names[1]} is between the North line and the line to ${names[0]}`, draw: (d) => {
    const A = [10, 44], B = to(A, 60, 36); north(d, A, 17); north(d, B, 17); seg(d, A, B); dot(d, A); dot(d, B); turn(d, A, 6, 0, 60, t); turn(d, B, 5, 240, 360, 'x'); letter(d, names[0], A, [0, 60]); letter(d, names[1], B, [0, 240]);
  } });
  const HERE = [['ship', 'lighthouse'], ['boat', 'harbour'], ['hut', 'tower'], ['farm', 'church'], ['village', 'airport']];

  play('8.06.04', {
    quick: {
      'back-from-under-180': (r) => {
        const b = r.int(5, 172), [p, q] = r.pick(PAIRS); if (Math.abs(b - 90) < 5 || b % 10 === 0) return null;
        return { q: `The bearing of ${q} from ${p} is ${b3(b)}.\nWhat is the bearing of ${p} from ${q}?`, a: b3(b + 180),
          x: [['took-from-360', b3(360 - b), `This is 360° − ${b}°. The bearing back is a half turn different, so use 180°.`], ['took-from-180', b3(180 - b), `This is 180° − ${b}°. The bearing is less than 180°, so add 180° to it.`]],
          why: `${b3(b)} is less than 180°, so add 180°: ${b}° + 180° = ${b3(b + 180)}.` };
      },
      'back-from-over-180': (r) => {
        const b = r.int(186, 354), [t, u] = r.pick(HERE); if (Math.abs(b - 270) < 5 || b % 10 === 0) return null; const sum = r.chance(0.4);
        return { q: `The bearing of the ${u} from the ${t} is ${b3(b)}.\nWhat is the bearing of the ${t} from the ${u}?`, a: b3(b - 180),
          x: [sum ? ['more-than-360', `${b + 180}°`, 'A bearing cannot be more than 360°. Subtract 180° here.'] : ['subtracted-90', b3(b - 90), 'This is only a quarter turn different. The way back is a half turn, 180°.'], ['took-from-360', b3(360 - b), `This is 360° − ${b}°. The bearing back is a half turn different, so use 180°.`]],
          why: `${b3(b)} is more than 180°, so subtract 180°: ${b}° − 180° = ${b3(b - 180)}.` };
      },
      'first-step': (r) => {
        const b = 5 * r.int(5, 70), k = r.pick([2, 5, 10]), L = r.int(3, 8), [p, q] = r.pick(PAIRS); if (b % 90 === 0) return null;
        return { q: `${p} is marked on a page. ${q} is ${L * k} km from ${p} on a bearing of ${b3(b)}. You want to plot ${q}.\nWhat should you do first?`, a: `Draw a North line at ${p}`,
          x: [['guessed-the-point', `Mark ${q} and draw a North line there`, `You do not know where ${q} is yet. Start at ${p}.`], ['length-before-direction', `Draw a line ${L} cm long to the right of ${p}`, `The line must go on a bearing of ${b3(b)}, so find that direction first.`]],
          why: `The bearing is measured from ${p}. You need a North line at ${p} to measure from.` };
      },
      'what-to-draw': (r) => {
        const b = 5 * r.int(5, 70), k = r.pick([2, 4, 5, 10]), L = r.int(3, 8); if (b % 90 === 0) return null; const over = b > 180;
        return { q: `B is ${L * k} km from A on a bearing of ${b3(b)}. The scale is 1 cm to ${k} km.\nFrom the North line at A, how do you plot B?`, a: `${b}° clockwise, then ${L} cm`,
          x: [['anticlockwise', `${b}° anticlockwise, then ${L} cm`, 'The length is right, but bearings are measured clockwise.'], ['forgot-the-scale', `${b}° clockwise, then ${L * k} cm`, `${L * k} is the real distance in km. Divide by ${k} to find the length on the drawing.`]],
          why: `Measure ${b}° clockwise from North${over ? ` (this is ${360 - b}° anticlockwise)` : ''}. The length is ${L * k} ÷ ${k} = ${L} cm.` };
      },
      'angle-between-north-lines': (r) => {
        const b = r.int(25, 80), names = r.pick(PAIRS); if (b === 45 || b === 60) return null;
        return { q: `The bearing of ${names[1]} from ${names[0]} is ${b3(b)}. The North lines are parallel.\nWhat is angle x? Not drawn accurately.`, diagram: parallel(D(b), names), a: D(180 - b),
          x: [['same-angle', D(b), `The angles are not equal. They are co-interior angles, so they add up to 180°.`], ['full-bearing', D(180 + b), `This is the bearing of ${names[0]} from ${names[1]}, going clockwise. Angle x is on the other side.`]],
          why: `Co-interior angles between parallel lines add up to 180°. 180° − ${D(b)} = ${D(180 - b)}.` };
      },
      'point-in-the-middle': (r) => {
        const b = 2 * r.int(6, 172); if (Math.abs(b - 180) < 8 || b % 90 < 4 || b % 90 > 86 || b < 20) return null; const back = norm(b + 180), [A, M, C] = r.pick([['A', 'M', 'C'], ['P', 'M', 'Q'], ['X', 'M', 'Y']]);
        return { q: `The bearing of ${C} from ${A} is ${b3(b)}. M is halfway along the straight line ${A}${C}.\nWhat is the bearing of ${A} from M?`, a: b3(back),
          x: [['same-direction', b3(b), `This is the bearing of ${C} from M. You are looking back to ${A}.`], ['halved-the-bearing', b3(back / 2), `The distance is halved, but the direction is not. Every point on the line has the same bearing back to ${A}.`]],
          why: `M is on the line ${A}${C}, so the bearing of M from ${A} is also ${b3(b)}. The bearing back is ${b}° ${b < 180 ? '+' : '−'} 180° = ${b3(back)}.` };
      },
    },
    spot: {
      'added-when-over-180': (r) => {
        const b = r.int(186, 354), [p, q] = r.pick(PAIRS);
        return { q: `The bearing of ${q} from ${p} is ${b3(b)}. Find the bearing of ${p} from ${q}.`, lines: [maybe(r, 'The bearing back differs by 180°'), [`Bearing back = ${b}° + 180°`], `Bearing back = ${b + 180}°`], got: `${b + 180}°`, a: b3(b - 180),
          why: `A bearing cannot be more than 360°. ${b3(b)} is more than 180°, so subtract 180°.`, fix: [`Bearing back = ${b}° − 180°`, `Bearing back = ${b3(b - 180)}`] };
      },
      'took-from-360': (r) => {
        const b = r.int(5, 172), [p, q] = r.pick(PAIRS); if (Math.abs(b - 90) < 3) return null;
        return { q: `The bearing of ${q} from ${p} is ${b3(b)}. Find the bearing of ${p} from ${q}.`, lines: [['The two bearings add up to 360°'], `Bearing back = 360° − ${b}°`, maybe(r, `360 − ${b} = ${360 - b}`), `Bearing back = ${b3(360 - b)}`], got: b3(360 - b), a: b3(b + 180),
          why: 'The way back is a half turn. The two bearings differ by 180°. They do not add up to 360°.', fix: ['The two bearings differ by 180°', `Bearing back = ${b}° + 180° = ${b3(b + 180)}`] };
      },
      'not-three-figures': (r) => {
        const b = r.int(183, 275), [p, q] = r.pick(PAIRS), v = b - 180; if (b % 10 === 0) return null;
        return { q: `The bearing of ${q} from ${p} is ${b3(b)}. Find the bearing of ${p} from ${q}.`, lines: [`${b}° is more than 180°, so subtract 180°`, maybe(r, `The way back is a half turn`), `${b}° − 180° = ${v}°`, [`The bearing back is written ${v}°`]], got: `${v}°`, a: b3(v), form: true,
          why: 'The subtraction is right, but a bearing must be written with three figures.', fix: [`${b}° − 180° = ${v}°`, `The bearing back is written ${b3(v)}`] };
      },
      'multiplied-by-scale': (r) => {
        const b = 5 * r.int(5, 70), k = r.pick([2, 4, 5, 10]), L = r.int(3, 9); if (b % 90 === 0) return null;
        return { q: `B is ${L * k} km from A on a bearing of ${b3(b)}. The scale is 1 cm to ${k} km. Describe how to plot B.`, lines: ['Draw a North line at A', `Measure ${b}° clockwise`, [`Length of AB on the drawing = ${L * k} × ${k}`], `Mark B ${L * k * k} cm from A`], got: `${L * k * k} cm`, a: `${L} cm`,
          why: `This is real to drawing, so divide by the scale. ${L * k * k} cm would not fit on the page.`, fix: [`Length of AB on the drawing = ${L * k} ÷ ${k} = ${L} cm`, `Mark B ${L} cm from A`] };
      },
      'angles-equal': (r) => {
        const b = r.int(25, 80), names = r.pick(PAIRS); if (b === 60) return null;
        return { q: `The bearing of ${names[1]} from ${names[0]} is ${b3(b)}. Find angle x. Not drawn accurately.`, diagram: parallel(D(b), names), lines: [maybe(r, 'The North lines are parallel'), [`Angle x and ${D(b)} are equal`], `Angle x = ${D(b)}`], got: D(b), a: D(180 - b),
          why: 'These are co-interior angles. They are between the parallel lines on the same side, so they add up to 180°.', fix: [`Angle x + ${D(b)} = 180°`, `Angle x = 180° − ${D(b)} = ${D(180 - b)}`] };
      },
    },
  });

  /* ---------- 8.06.05 Bearing problems with scale drawings ---------- */
  const DIR = { North: 0, East: 90, South: 180, West: 270 };
  /** a journey of two legs from Start, each leg [direction, length, label]; ang marks the angle at the start with label s; line joins the start to the end */
  const trip = (legs, k, o = {}) => {
    const S0 = [0, 0], M0 = to(S0, DIR[legs[0][0]], legs[0][1] * k), E0 = to(M0, DIR[legs[1][0]], legs[1][1] * k), m = frame([S0, M0, E0], 11, 7);
    if (o.box) { const X = [S0[0], M0[0], E0[0]], Y = [S0[1], M0[1], E0[1]], cx = (Math.min(...X) + Math.max(...X)) / 2, cy = (Math.min(...Y) + Math.max(...Y)) / 2; m.w = m.h = o.box; m.f = (P) => [P[0] - cx + o.box / 2, P[1] - cy + o.box / 2]; }
    return { w: m.w, h: m.h, alt: `A journey of two legs from the start: ${legs[0][0]} and then ${legs[1][0]}`, draw: (d) => {
      const [S, M, E] = [S0, M0, E0].map(m.f), arrow = (P, Q, b) => { const C = [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2], t = to(C, b, 1.4); seg(d, P, Q); d.poly([to(t, b + 150, 2.4), t, to(t, b - 150, 2.4)], { open: true, w: 0.4 }); };
      arrow(S, M, DIR[legs[0][0]]); arrow(M, E, DIR[legs[1][0]]); dot(d, S); dot(d, E);
      const b1 = DIR[legs[0][0]], b2 = DIR[legs[1][0]], out = (P, Q, side) => { const C = [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2]; return [C[0] + side[0] * 6.6, C[1] + side[1] * 3.6]; }, u1 = [Math.sin(b1 * RAD), -Math.cos(b1 * RAD)], u2 = [Math.sin(b2 * RAD), -Math.cos(b2 * RAD)];
      if (legs[0][2]) { const a = out(S, M, [-u2[0], -u2[1]]), c = out(M, E, u1); d.text(legs[0][2], a[0], a[1], { size: 8 }); d.text(legs[1][2], c[0], c[1], { size: 8 }); }
      d.text(o.s || 'Start', S[0] - u1[0] * 6.4, S[1] - u1[1] * 3.4, { size: 8 }); if (o.e) d.text(o.e, E[0] + u2[0] * 3, E[1], { size: 8 });
      if (o.ang) { seg(d, S, E, { dash: true, w: 0.4 }); const eb = norm(Math.atan2(E[0] - S[0], S[1] - E[1]) / RAD), lo = Math.abs(eb - b1) > 180 ? [eb, 360] : [Math.min(eb, b1), Math.max(eb, b1)]; turn(d, S, 8, lo[0], lo[1]); const T = to(S, (lo[0] + lo[1]) / 2, 13); d.text(o.ang, T[0], T[1], { size: 8 }); }
    } };
  };
  const TRI = [[3, 4, 5], [6, 8, 10], [9, 12, 15], [12, 16, 20], [5, 12, 13], [10, 24, 26], [8, 15, 17]];
  const WHO = ['A hiker walks', 'A ship sails', 'A runner goes', 'A cyclist rides'];

  play('8.06.05', {
    quick: {
      'which-sketch': (r) => {
        const v = r.pick(['North', 'South']), h = r.pick(['East', 'West']), [a, b] = r.pick([[3, 5], [5, 3], [4, 6], [6, 4], [2, 5], [5, 2], [3, 6]]), vert = r.chance(0.5), k = 3.4, opp = { East: 'West', West: 'East', North: 'South', South: 'North' }, [f, g] = vert ? [v, h] : [h, v];
        const L = (n1) => `${n1} km`, T = (l) => `${l[0][0]}, then ${l[1][0]}`, right = [[f, a, L(a)], [g, b, L(b)]], sw = [[g, a, L(a)], [f, b, L(b)]], bk = [[f, a, L(a)], [opp[g], b, L(b)]];
        return { q: `${r.pick(['A boat sails', 'A hiker walks', 'A cyclist rides'])} ${a} km due ${f}, then ${b} km due ${g}.\nWhich sketch shows the journey? North is up the page.`, a: T(right),
          x: [['swapped-directions', T(sw), `Here the journey goes ${g} first. The directions are the wrong way round.`], ['wrong-way', T(bk), `The first part is right. The second part goes ${opp[g]}, not ${g}.`]],
          pics: [...[right, sw, bk].map((l) => trip(l, k, { box: Math.max(a, b) * k + 25 }))], why: `Start at the dot. Go ${f} for ${a} km, then turn and go ${g} for ${b} km.` };
      },
      'distance-from-start': (r) => {
        const [a, b, c] = r.pick(TRI), k = r.pick([2, 5, 10]), v = r.pick(['North', 'South']), h = r.pick(['East', 'West']), sw = r.chance(0.5); if (!dps(c / k, 1) || c / k < 2.5 || c / k > 13) return null; const [p, q] = sw ? [b, a] : [a, b];
        return { q: `${r.pick(WHO)} ${p} km ${v}, then ${q} km ${h}. On a scale drawing with 1 cm to ${k} km, the straight line from start to finish is ${n(c / k)} cm long.\nHow far is the finish from the start?`, a: `${c} km`,
          x: [['added-the-legs', `${a + b} km`, `This is ${p} + ${q}, the whole journey. The question asks for the straight line from start to finish.`], r.chance(0.5) ? ['multiplied-the-legs', `${(a + b) * k} km`, `${p} km and ${q} km are real distances already. Do not multiply them by the scale. Use the measured line.`] : ['forgot-the-scale', `${n(c / k)} km`, `This is the length in cm on the drawing. Multiply it by ${k}.`]],
          why: `Change the measured length with the scale: ${n(c / k)} × ${k} = ${c} km.` };
      },
      'bearing-back-to-start': (r) => {
        const b = r.int(12, 348); if (b % 90 < 6 || b % 90 > 84) return null; const o = r.pick(['boat', 'plane', 'ship', 'drone']);
        return { q: `On a scale drawing, a ${o} ends its journey on a bearing of ${b3(b)} from the start. It goes straight back to the start.\nWhat bearing does it follow?`, a: b3(b + 180),
          x: [['same-bearing', b3(b), 'This takes it further away from the start. The way back is the opposite direction.'], ['took-from-360', b3(360 - b), `This is 360° − ${b}°. The way back is a half turn different, so use 180°.`]],
          why: `The bearing back differs by 180°: ${b}° ${b < 180 ? '+' : '−'} 180° = ${b3(b + 180)}.` };
      },
      'choose-a-scale': (r) => {
        const S = [1, 2, 5, 10, 20, 50, 100, 200], i = r.int(2, 5), K = S[i], cmv = r.int(9, 15), L = cmv * K, lo = S[i - 2], hi = S[i + 2];
        return { q: `The longest distance on your drawing will be ${L} km. Your paper is 20 cm wide.\nWhich scale is best?`, a: `1 cm to ${K} km`,
          x: [['too-big-for-paper', `1 cm to ${lo} km`, `${L} ÷ ${lo} = ${n(L / lo)}, so the line would be ${n(L / lo)} cm. It would not fit on the paper.`], i > 2 && r.chance(0.5) ? ['picked-easiest-scale', '1 cm to 1 km', `This scale is easy to use, but the line would be ${L} cm long. It would not fit on the paper.`] : ['too-small-to-measure', `1 cm to ${hi} km`, `${L} ÷ ${hi} = ${n(L / hi)}, so the line would be only ${n(L / hi)} cm. That is too small to measure well.`]],
          why: `${L} ÷ ${K} = ${cmv} cm. This fits on the paper and is long enough to measure accurately.` };
      },
      'second-leg': (r) => {
        const b1 = 5 * r.int(5, 30), b2 = 5 * r.int(5, 65), [A, B, C] = r.pick([['A', 'B', 'C'], ['P', 'Q', 'R'], ['X', 'Y', 'Z']]); if (Math.abs(b1 - b2) < 20 || Math.abs(Math.abs(b1 - b2) - 180) < 20) return null;
        return { q: `A boat sails from ${A} to ${B} on a bearing of ${b3(b1)}, then from ${B} to ${C} on a bearing of ${b3(b2)}. You have drawn ${A}${B}.\nWhere do you measure the ${b3(b2)} from?`, a: `A new North line at ${B}`,
          x: [['from-the-first-leg', `The line ${A}${B}`, `This measures the angle from ${A}${B}. A bearing is always measured from North.`], ['from-first-north-line', `The North line at ${A}`, `The boat is now at ${B}, so the angle must be measured at ${B}.`]],
          why: `The second leg starts at ${B}. Draw a new North line there and measure ${b2}° clockwise.` };
      },
      'two-bearings': (r) => {
        const a = 5 * r.int(4, 14), b = 5 * r.int(58, 68), [A, B] = r.pick(PAIRS), t = r.pick(['lighthouse', 'ship', 'tower', 'island']);
        return { q: `${B} is due East of ${A}. A${t === 'island' ? 'n' : ''} ${t} is on a bearing of ${b3(a)} from ${A} and ${b3(b)} from ${B}.\nHow do you find the ${t} on a scale drawing?`, a: `Draw ${b3(a)} at ${A} and ${b3(b)} at ${B}`,
          x: [['swapped-the-bearings', `Draw ${b3(b)} at ${A} and ${b3(a)} at ${B}`, `The bearings are at the wrong points, so the lines do not cross. "From ${A}" means measure at ${A}.`], ['treated-as-a-journey', `Draw ${b3(a)} at ${A}, then ${b3(b)} at its end`, `This draws a journey with two legs. Here both ${A} and ${B} are fixed points.`]],
          why: `Draw a North line and a bearing at each point. The ${t} is where the two lines cross.` };
      },
      'bearing-from-start': (r) => {
        const v = r.pick(['South', 'South', 'North']), h = v === 'North' ? 'West' : r.pick(['East', 'West']), t = r.int(20, 70), a = v === 'North' ? 360 - t : h === 'West' ? 180 + t : 180 - t, w = v === 'North' ? 270 + t : h === 'West' ? 180 - t : 180 + t; if (Math.abs(t - 45) < 3) return null;
        return { q: `A ship sails ${v} from P, then ${h} to Q. The angle marked is ${D(t)}.\nWhat is the bearing of Q from P? Not drawn accurately.`, diagram: trip([[v, 7], [h, 7]], 4.2, { s: 'P', e: 'Q', ang: D(t) }), a: b3(a),
          x: [['used-given-angle', b3(t), `${D(t)} is ${v === 'North' ? 'measured anticlockwise from North' : 'measured from South'}. A bearing goes clockwise from North.`], v === 'North' ? ['added-to-270', b3(w), `This adds ${D(t)} to 270°. The angle is measured from North, not from West.`] : ['wrong-side-of-south', b3(w), `This is the other side of South. Look at which way the ship turned.`]],
          why: v === 'North' ? `The angle goes anticlockwise from North, so 360° − ${D(t)} = ${b3(a)}.` : `South is 180°. Q is ${h === 'West' ? 'past' : 'before'} South, so 180° ${h === 'West' ? '+' : '−'} ${D(t)} = ${b3(a)}.` };
      },
    },
    spot: {
      'added-the-legs': (r) => {
        const [a, b, c] = r.pick(TRI), k = r.pick([2, 5, 10]), v = r.pick(['North', 'South']), h = r.pick(['East', 'West']); if (!dps(a / k, 1) || !dps(b / k, 1) || !dps(c / k, 1) || a / k < 2 || c / k > 13) return null;
        return { q: `A hiker walks ${a} km ${v}, then ${b} km ${h}. How far is she from the start?`, lines: [maybe(r, `The first part is ${a} km ${v}`), [`Distance from the start = ${a} + ${b}`], `She is ${a + b} km from the start`], got: `${a + b} km`, a: `${c} km`,
          why: 'This is how far she walked. The distance from the start is the straight line back.', fix: [`Scale 1 cm to ${k} km: draw ${n(a / k)} cm ${v}, then ${n(b / k)} cm ${h}`, `The line back measures ${n(c / k)} cm`, `${n(c / k)} × ${k} = ${c}, so she is ${c} km from the start`] };
      },
      'forgot-the-scale': (r) => {
        const k = r.pick([2, 5, 10, 20]), L = r.int(25, 95) / 10, b = r.int(12, 348); if (L % 1 === 0 || b % 90 < 5) return null;
        return { q: `A boat makes a journey. On a scale drawing with 1 cm to ${k} km, the line from start to finish is ${n(L)} cm at ${b}° clockwise from North. Write the distance and bearing from the start.`, lines: [`Measured length = ${n(L)} cm`, maybe(r, `The angle is clockwise, so the bearing is ${b3(b)}`), [`Real distance = ${n(L)} km`], `${n(L)} km on a bearing of ${b3(b)}`], got: `${n(L)} km`, a: `${n(L * k)} km`,
          why: `The scale was not used. Each cm on the drawing is ${k} km.`, fix: [`Real distance = ${n(L)} × ${k} = ${n(L * k)} km`] };
      },
      'same-bearing-back': (r) => {
        const b = r.int(12, 348); if (b % 90 < 6 || b % 90 > 84) return null; const o = r.pick(['boat', 'ship', 'plane']);
        return { q: `A ${o} is on a bearing of ${b3(b)} from its start. What bearing must it follow to go straight back?`, lines: [maybe(r, `The bearing from the start is ${b3(b)}`), ['The bearing back is the same'], `It must follow ${b3(b)}`], got: b3(b), a: b3(b + 180),
          why: 'The way back is the opposite direction. The bearing changes by 180°.', fix: [`${b}° ${b < 180 ? '+' : '−'} 180° = ${norm(b + 180)}°`, `It must follow ${b3(b + 180)}`] };
      },
      'leg-times-scale': (r) => {
        const k = r.pick([2, 4, 5]), p = r.int(2, 7), q = r.int(2, 7), b1 = 5 * r.int(5, 30), b2 = 5 * r.int(37, 65); if (p === q || b2 % 90 === 0) return null;
        return { q: `A plane flies ${p * k} km on a bearing of ${b3(b1)}, then ${q * k} km on a bearing of ${b3(b2)}. How long is the second line on a drawing with 1 cm to ${k} km?`, lines: [`First line = ${p * k} ÷ ${k} = ${p} cm`, maybe(r, 'Draw a new North line at the turn'), [`Second line = ${q * k} × ${k}`], `Second line = ${q * k * k} cm`], got: `${q * k * k} cm`, a: `${q} cm`,
          why: 'Both lines are on the same drawing, so divide both distances by the scale.', fix: [`Second line = ${q * k} ÷ ${k}`, `Second line = ${q} cm`] };
      },
      'bearing-from-first-leg': (r) => {
        const b1 = 5 * r.int(5, 20), t = 5 * r.int(6, 20), b2 = b1 + t; if (b2 === 2 * b1 || b2 % 90 === 0) return null;
        return { q: `A boat sails on a bearing of ${b3(b1)} to B. At B it turns clockwise and sails on a bearing of ${b3(b2)}. How many degrees does it turn at B?`, lines: [[`The ${b2}° is measured from the first leg`], maybe(r, 'Bearings are measured clockwise'), `The boat turns ${b2}° at B`], got: `${b2}°`, a: `${t}°`,
          why: `Bearings are measured from North, not from the first leg. The boat was already facing ${b3(b1)}.`, fix: [`Both bearings are measured from North`, `The boat turns ${b2}° − ${b1}° = ${t}° at B`] };
      },
    },
  });
})();
