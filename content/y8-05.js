/* Year 8 · Unit 8.05 Constructions
 * Pupils construct in the blank working space. Answers give the steps and the key measurements,
 * worked out exactly here so the marker can check a pupil's drawing (allow ±1 mm and ±1°). */
(function () {
  const { topic, fmt: F } = RS;
  const n = F.n;
  const RAD = Math.PI / 180;
  const cm = (v) => n(F.round(v, 1)) + ' cm';
  const dg = (v) => Math.round(v) + '°';
  const TOL_L = ' (allow ±0.1 cm)', TOL_A = ' (allow ±1°)';
  const SPACE = ' Leave your arcs showing. Use plain paper if you need more room.';

  /** triangle from three sides, AB = c along the base: returns angles A, B, C and height of C above AB */
  function sss(a, b, c) {
    const x = (b * b + c * c - a * a) / (2 * c), h = Math.sqrt(Math.max(0, b * b - x * x));
    const A = Math.acos(x / b) / RAD, B = Math.acos((a * a + c * c - b * b) / (2 * a * c)) / RAD;
    return { A, B, C: 180 - A - B, h, x };
  }
  /** a random SSS triangle that fits the working space (height 1.8–3.4 cm, all angles ≥ 25°) */
  function smallTri(r) {
    for (;;) {
      const c = r.int(6, 9), b = r.dec(3, c - 1, 1), a = r.dec(3, c - 0.5, 1);
      if (a + b <= c + 0.5) continue;
      const t = sss(a, b, c);
      if (t.h < 1.8 || t.h > 3.4 || Math.min(t.A, t.B, t.C) < 25) continue;
      return Object.assign({ a, b, c }, t);
    }
  }

  /* ======================================================================= */
  topic('8.05.01', {
    title: 'Constructing triangles',
    notes: [
      '**SSS** (three sides): draw one side with a ruler, then arcs from each end with the other two lengths. Where the arcs cross is the third vertex.',
      '**SAS** (two sides and the angle between): draw a side, measure the angle with a protractor, then measure the second side along that arm.',
      '**ASA** (two angles and the side between): draw the side, then draw both angles at its ends.',
      'Accurate means within **1 mm** and **1°**. Leave your arcs showing.',
    ],
    example: { q: 'Construct triangle PQR with PQ = 8 cm, PR = 6 cm and QR = 5 cm, then measure angle P.', steps: ['Draw PQ = 8 cm with a ruler', 'Compasses at 6 cm: arc from P. Compasses at 5 cm: arc from Q. They cross at R', 'Join PR and QR, leave the arcs, then measure angle P'], a: 'Angle P ≈ 39°' },
    tips: ['Keep the compasses fixed at the right width for each arc: check against the ruler.', 'With a protractor, start from 0 on the line you have drawn and read the correct scale.'],
    support: (r) => {
      const t = smallTri(r);
      return { q: 'Construct triangle ABC with AB = ' + n(t.c) + ' cm, AC = ' + n(t.b) + ' cm and BC = ' + n(t.a) + ' cm. Then measure angle A.' + SPACE,
        a: 'Angle A ≈ ' + dg(t.A) + TOL_A,
        w: ['Draw AB = ' + n(t.c) + ' cm', 'Compasses at ' + n(t.b) + ' cm: arc from A. Compasses at ' + n(t.a) + ' cm: arc from B', 'C is where the arcs cross; join AC and BC', 'Angle A ≈ ' + dg(t.A) + ' (angle B ≈ ' + dg(t.B) + ')'] };
    },
    core: (r) => {
      let c, b, A, BC, h;
      do { c = r.int(6, 9); b = r.dec(3, 6, 1); A = r.pick([35, 40, 45, 50, 55, 60, 125, 130, 140, 145]); h = b * Math.sin(A * RAD); BC = Math.sqrt(b * b + c * c - 2 * b * c * Math.cos(A * RAD)); } while (h > 3.4 || h < 1.8);
      return { q: 'Construct triangle ABC with AB = ' + c + ' cm, angle BAC = ' + A + '° and AC = ' + n(b) + ' cm. Then measure BC.' + SPACE,
        a: 'BC ≈ ' + cm(BC) + TOL_L,
        w: ['Draw AB = ' + c + ' cm', 'At A, measure ' + A + '° with a protractor and draw the arm', 'Mark C on the arm ' + n(b) + ' cm from A; join BC', 'BC ≈ ' + cm(BC)] };
    },
    extend: (r) => {
      let c, A, B, AC, BCl, h;
      do { c = r.int(6, 9); A = r.pick([25, 30, 35, 40, 45, 50]); B = r.pick([25, 30, 35, 40, 45, 50, 55]); const s = Math.sin((A + B) * RAD); AC = (c * Math.sin(B * RAD)) / s; BCl = (c * Math.sin(A * RAD)) / s; h = AC * Math.sin(A * RAD); } while (h > 3.4 || h < 1.8);
      return { q: 'Construct triangle ABC with AB = ' + c + ' cm, angle A = ' + A + '° and angle B = ' + B + '°. Measure AC and BC, and work out angle C without measuring.' + SPACE,
        a: 'AC ≈ ' + cm(AC) + ', BC ≈ ' + cm(BCl) + TOL_L + '; angle C = ' + (180 - A - B) + '°',
        w: ['Draw AB = ' + c + ' cm (this is ASA)', 'Draw ' + A + '° at A and ' + B + '° at B; the arms cross at C', 'AC ≈ ' + cm(AC) + ', BC ≈ ' + cm(BCl), 'Angle C = 180° − ' + A + '° − ' + B + '° = ' + (180 - A - B) + '° (check with a protractor)'] };
    },
  });

  /* ======================================================================= */
  const bisDiagram = { h: 28, draw: (d) => {
    const A = [12, 14], B = [52, 14], M = [32, 14], R = 22;
    d.line(A[0], A[1], B[0], B[1], { w: 0.5 });
    const t = Math.acos(20 / R) / RAD; // arcs cross above and below the midpoint
    d.arc(A[0], A[1], R, t - 18, t + 6); d.arc(A[0], A[1], R, -t - 6, -t + 18);
    d.arc(B[0], B[1], R, 180 - t - 6, 180 - t + 18); d.arc(B[0], B[1], R, 180 + t - 18, 180 + t + 6);
    d.line(M[0], 1.5, M[0], 26, { dash: true });
    d.rightAngle(M[0], M[1], 0, 90, 2);
    d.text('A', A[0] - 2.5, A[1], { size: 7.5 }); d.text('B', B[0] + 2.5, B[1], { size: 7.5 });
  } };
  topic('8.05.02', {
    title: 'The perpendicular bisector',
    notes: [
      'The **perpendicular bisector** of AB cuts AB **in half** at **right angles**.',
      'Compasses open **more than half** of AB: arcs above and below AB from A, then from B **at the same width**. Join the crossing points.',
      'Every point on the perpendicular bisector is the **same distance** from A and B.',
    ],
    example: { q: 'Construct the perpendicular bisector of a line AB that is 8 cm long.', diagram: bisDiagram, steps: ['Compasses wider than 4 cm: arcs from A', 'Same width: arcs from B, crossing the first arcs', 'Join the crossing points'], a: 'A line through the midpoint of AB, at 90°' },
    tips: ['If your arcs do not cross, the compasses are not open wide enough: they must be more than half of AB.', 'Do not change the compass width between A and B, and do not rub out your arcs.'],
    support: (r) => {
      const L = r.int(5, 10);
      return { q: 'Draw a line AB that is ' + L + ' cm long. Construct the perpendicular bisector of AB. Measure the distance from A to the point where it crosses AB, and the angle between the two lines.' + SPACE,
        a: n(L / 2) + ' cm and 90°',
        w: ['Compasses open more than ' + n(L / 2) + ' cm', 'Arcs above and below AB from A, then from B (same width)', 'Join the crossing points', 'It crosses AB at the midpoint: ' + L + ' ÷ 2 = ' + n(L / 2) + ' cm from A, at 90°'] };
    },
    core: (r) => {
      const L = r.int(5, 10), h = r.int(2, 3), PA = Math.sqrt((L / 2) ** 2 + h * h);
      return { q: 'Draw AB = ' + L + ' cm and construct its perpendicular bisector. Mark a point P on the bisector ' + h + ' cm from AB. Measure PA and PB. What do you notice?' + SPACE,
        a: 'PA = PB ≈ ' + cm(PA) + TOL_L + '; P is the same distance from A and B',
        w: ['Construct the bisector with equal arcs from A and B', 'Measure ' + h + ' cm along the bisector from AB and mark P', 'PA ≈ PB ≈ ' + cm(PA) + ' (check: √(' + n(L / 2) + '^2 + ' + h + '^2) = ' + cm(PA) + ')', 'Every point on the perpendicular bisector is equidistant from A and B'] };
    },
    extend: (r) => {
      let L, s, h; do { L = r.int(6, 10); s = r.dec(L / 2 + 0.6, L / 2 + 2.2, 1); h = Math.sqrt(s * s - (L / 2) ** 2); } while (h > 3.4 || h < 1.5);
      return { q: 'Two lamp posts A and B are ' + L + ' m apart. A bench must be the same distance from both posts and exactly ' + n(s) + ' m from A. Use a scale of 1 cm to 1 m: draw AB, construct the perpendicular bisector and mark the bench, P. Measure how far P is from the line AB. Explain why P must lie on the bisector.' + SPACE,
        a: 'About ' + cm(h).replace(' cm', ' m') + ' from AB' + TOL_L.replace('cm', 'm') + '; P is the same distance from A and B, and all such points lie on the perpendicular bisector',
        w: ['Draw AB = ' + L + ' cm and construct its perpendicular bisector', 'Compasses at ' + n(s) + ' cm from A: the arc cuts the bisector at P (there are two places, one on each side)', 'Distance from AB ≈ ' + cm(h) + ' → ' + n(F.round(h, 1)) + ' m (check: √(' + n(s) + '^2 − ' + n(L / 2) + '^2))', 'P must be equidistant from A and B, and every such point is on the perpendicular bisector'] };
    },
  });

  /* ======================================================================= */
  topic('8.05.03', {
    title: 'Perpendicular from a point to a line',
    notes: [
      'The **shortest distance** from a point to a line is along the **perpendicular**.',
      'With centre P, draw an arc that cuts the line in **two** places.',
      'From each of those two points, draw equal arcs on the other side of the line so they cross.',
      'Join P to the crossing point with a ruler: this line meets the line at 90°.',
    ],
    example: { q: 'Construct the perpendicular from point P to the line l.', steps: ['With centre P, draw an arc cutting l at two points', 'From each point, draw equal arcs below l that cross', 'Join P to the crossing point with a ruler'], a: 'A line from P meeting l at 90°' },
    tips: ['The first arc from P must cut the line **twice**: open the compasses wide enough.', 'This is how to find the perpendicular height of a triangle for its area.'],
    support: (r) => {
      let L, s, h; do { L = r.int(6, 9); s = r.dec(L / 2 + 0.5, L / 2 + 2, 1); h = Math.sqrt(s * s - (L / 2) ** 2); } while (h > 3.4 || h < 1.5);
      return { q: 'Draw AB = ' + L + ' cm. Use compasses to mark P so that PA = PB = ' + n(s) + ' cm. Construct the perpendicular from P to AB and measure the distance from P to AB.' + SPACE,
        a: '≈ ' + cm(h) + TOL_L,
        w: ['Arcs of ' + n(s) + ' cm from A and B cross at P', 'With centre P, an arc cuts AB twice; equal arcs from those points cross below AB', 'Join P to the crossing point', 'Distance ≈ ' + cm(h) + ' (check: √(' + n(s) + '^2 − ' + n(L / 2) + '^2))'] };
    },
    core: (r) => {
      const t = smallTri(r), h10 = Math.round(t.h * 10), area = Math.round((t.c * h10) / 2) / 10; // ½ × base × height to 1 d.p., in whole numbers so 11.55 rounds up
      const lo = Math.round((t.c * (h10 - 1)) / 2) / 10, hi = Math.round((t.c * (h10 + 1)) / 2) / 10; // areas from the smallest and largest allowed heights
      return { q: 'Construct triangle ABC with AB = ' + n(t.c) + ' cm, AC = ' + n(t.b) + ' cm and BC = ' + n(t.a) + ' cm. Construct the perpendicular from C to AB. Measure it and use it to work out the area of the triangle.' + SPACE,
        a: 'Height ≈ ' + cm(t.h) + TOL_L + '; area ≈ ' + n(F.round(area, 1)) + ' cm^2 (allow ' + n(lo) + ' to ' + n(hi) + ' cm^2)',
        w: ['Construct the triangle with arcs (SSS)', 'Arc from C cuts AB twice; equal arcs below AB cross; join C to the crossing', 'Height ≈ ' + cm(t.h), 'Area = {1|2} × ' + n(t.c) + ' × ' + n(F.round(t.h, 1)) + ' ≈ ' + n(F.round(area, 1)) + ' cm^2'] };
    },
    extend: (r) => {
      const t = smallTri(r);
      const AF = t.x, PF = t.h, check = Math.sqrt(AF * AF + PF * PF);
      return { q: 'Draw AB = ' + n(t.c) + ' cm. Mark P so that PA = ' + n(t.b) + ' cm and PB = ' + n(t.a) + ' cm. Construct the perpendicular from P to AB, meeting AB at F. Measure PF and AF, then use Pythagoras to check PA.' + SPACE,
        a: 'PF ≈ ' + cm(PF) + ', AF ≈ ' + cm(AF) + TOL_L + '; √(AF^2 + PF^2) ≈ ' + cm(check),
        w: ['Arcs of ' + n(t.b) + ' cm from A and ' + n(t.a) + ' cm from B cross at P', 'Construct the perpendicular from P (arc cutting AB twice, then equal arcs)', 'PF ≈ ' + cm(PF) + ', AF ≈ ' + cm(AF), 'Check: √(' + n(F.round(AF, 1)) + '^2 + ' + n(F.round(PF, 1)) + '^2) ≈ ' + cm(check) + ' = PA ✓'] };
    },
  });

  /* ======================================================================= */
  const angDiagram = { h: 26, draw: (d) => {
    const V = [6, 23], a2 = 50;
    d.line(V[0], V[1], 50, V[1], { w: 0.5 });
    d.line(V[0], V[1], V[0] + 28 * Math.cos(a2 * RAD), V[1] - 28 * Math.sin(a2 * RAD), { w: 0.5 }); // 28 sin 50° = 21.4 mm: stays inside the 26 mm box
    d.arc(V[0], V[1], 16, -4, a2 + 4);
    const P1 = [V[0] + 16, V[1]], P2 = [V[0] + 16 * Math.cos(a2 * RAD), V[1] - 16 * Math.sin(a2 * RAD)];
    d.arc(P1[0], P1[1], 13, 55, 95); d.arc(P2[0], P2[1], 13, -15, 25);
    d.line(V[0], V[1], V[0] + 44 * Math.cos(25 * RAD), V[1] - 44 * Math.sin(25 * RAD), { dash: true });
    d.text('V', V[0] - 2.5, V[1], { size: 7.5 });
  } };
  topic('8.05.04', {
    title: 'The angle bisector',
    notes: [
      'The **angle bisector** cuts an angle into **two equal parts**.',
      'With centre at the **vertex**, draw an arc that crosses both arms.',
      'From the two crossing points, draw **equal arcs** that cross inside the angle.',
      'Join the vertex to where they cross. Every point on it is the same distance from both arms.',
    ],
    example: { q: 'Bisect an angle of 50°.', diagram: angDiagram, steps: ['Arc from the vertex V crossing both arms', 'Equal arcs from those two points, crossing inside the angle', 'Join V to the crossing point'], a: 'Two angles of 25°' },
    tips: ['Keep the compass width the same for the two arcs from the arms.', 'Check with a protractor: each half should be half of the original angle.'],
    support: (r) => {
      const t = 2 * r.int(20, 70);
      return { q: 'Use a protractor to draw an angle of ' + t + '°. Construct the bisector of the angle using compasses. Measure the two angles you have made.' + SPACE,
        a: 'Both angles ≈ ' + t / 2 + '°' + TOL_A,
        w: ['Arc from the vertex cutting both arms', 'Equal arcs from those points, crossing inside the angle', 'Join the vertex to the crossing point', t + ' ÷ 2 = ' + t / 2 + '°'] };
    },
    core: (r) => {
      let c, b, A, BC, h;
      do { c = r.int(6, 9); b = r.int(4, 8); A = r.pick([30, 36, 40, 44, 50, 130, 140]); h = b * Math.sin(A * RAD); BC = Math.sqrt(b * b + c * c - 2 * b * c * Math.cos(A * RAD)); } while (h > 3.4 || h < 1.8 || b === c);
      const BD = (BC * c) / (b + c);
      return { q: 'Construct triangle ABC with AB = ' + c + ' cm, angle A = ' + A + '° and AC = ' + b + ' cm. Construct the bisector of angle A. It meets BC at D. Measure BD and angle BAD.' + SPACE,
        a: 'BD ≈ ' + cm(BD) + TOL_L + '; angle BAD = ' + n(A / 2) + '°',
        w: ['Draw AB = ' + c + ' cm, angle ' + A + '° at A, AC = ' + b + ' cm; join BC', 'Arc from A crossing AB and AC; equal arcs from those points; join A to the crossing and extend to BC', 'BD ≈ ' + cm(BD) + ' (BC ≈ ' + cm(BC) + ')', 'Angle BAD = ' + A + ' ÷ 2 = ' + n(A / 2) + '°'] };
    },
    extend: (r) => {
      let c, b, A, h;
      do { c = r.int(6, 9); b = r.int(3, 8); A = r.pick([30, 36, 40, 44, 50, 56, 60]); h = b * Math.sin(A * RAD); } while (h > 3.4 || h < 1.8);
      const AP = c / 2 / Math.cos((A / 2) * RAD);
      return { q: 'Construct triangle ABC with AB = ' + c + ' cm, angle A = ' + A + '° and AC = ' + b + ' cm. Construct the bisector of angle A and the perpendicular bisector of AB. They meet at P. Measure AP. Explain what is special about point P.' + SPACE,
        a: 'AP ≈ ' + cm(AP) + TOL_L + '; P is the same distance from A and B, and the same distance from the lines AB and AC',
        w: ['Construct the triangle (SAS)', 'Bisect angle A; construct the perpendicular bisector of AB (crosses AB at ' + n(c / 2) + ' cm)', 'AP ≈ ' + cm(AP) + ' (check: PB is the same length)' /* marker check (trig, not taught in Y8): AP = (c ÷ 2) ÷ cos(A ÷ 2) */, 'On the perpendicular bisector → PA = PB; on the angle bisector → equidistant from AB and AC'] };
    },
  });

  /* ======================================================================= */
  topic('8.05.05', {
    title: 'Constructing a rhombus',
    notes: [
      'A **rhombus** has **four equal sides**. Opposite sides are parallel.',
      'Its **diagonals bisect each other at right angles**.',
      'Given a diagonal: draw it, then arcs of the **side length** from each end, above and below. They cross at the other two vertices.',
      'Given a side and an angle: draw the side, the angle and a second side, then arcs of the side length to find the fourth vertex.',
    ],
    example: { q: 'Construct a rhombus with sides 5 cm and one diagonal 8 cm.', steps: ['Draw the diagonal AC = 8 cm', 'Compasses at 5 cm: arcs above and below AC from A and from C. They cross at B and D', 'Join A, B, C and D'], a: 'A rhombus with sides 5 cm (the other diagonal is 6 cm)' },
    tips: ['Use the **side length** for the arcs, not half the diagonal.', 'Check: the diagonals should cross at 90° and cut each other in half.'],
    support: (r) => {
      let s, dd, e; do { dd = r.int(7, 10); s = r.dec(dd / 2 + 0.3, dd / 2 + 1.2, 1); e = 2 * Math.sqrt(s * s - (dd / 2) ** 2); } while (e > 3.6 || e < 2);
      return { q: 'Construct a rhombus ABCD with sides ' + n(s) + ' cm and diagonal AC = ' + dd + ' cm. Measure the other diagonal, BD.' + SPACE,
        a: 'BD ≈ ' + cm(e) + TOL_L,
        w: ['Draw AC = ' + dd + ' cm', 'Compasses at ' + n(s) + ' cm: arcs above and below AC from A and from C; they cross at B and D', 'Join ABCD', 'BD ≈ ' + cm(e) + ' (check: 2 × √(' + n(s) + '^2 − ' + n(dd / 2) + '^2))'] };
    },
    core: (r) => {
      let s, t; do { s = r.int(4, 7); t = r.pick([30, 35, 40, 45, 140, 145, 150]); } while (s * Math.sin(t * RAD) > 3.4 || s * Math.sin(t * RAD) < 1.8);
      const AC = 2 * s * Math.cos((t / 2) * RAD), BD = 2 * s * Math.sin((t / 2) * RAD);
      return { q: 'Construct a rhombus ABCD with sides ' + s + ' cm and angle DAB = ' + t + '°. Measure both diagonals and the angle between them.' + SPACE,
        a: 'AC ≈ ' + cm(AC) + ', BD ≈ ' + cm(BD) + TOL_L + '; they cross at 90°',
        w: ['Draw AB = ' + s + ' cm; draw ' + t + '° at A and mark D ' + s + ' cm along the arm', 'Compasses at ' + s + ' cm: arcs from B and from D cross at C; join BC and DC', 'AC ≈ ' + cm(AC) + ', BD ≈ ' + cm(BD), 'The diagonals of a rhombus meet at 90°'] };
    },
    extend: (r) => {
      const d1 = r.int(7, 10), d2 = r.pick([2, 2.4, 2.8, 3, 3.2, 3.6]);
      const s = Math.sqrt((d1 / 2) ** 2 + (d2 / 2) ** 2);
      return { q: 'Construct a rhombus ABCD with diagonals AC = ' + d1 + ' cm and BD = ' + n(d2) + ' cm. (Hint: construct the perpendicular bisector of AC.) Measure a side and check your answer with Pythagoras.' + SPACE,
        a: 'Side ≈ ' + cm(s) + TOL_L,
        w: ['Draw AC = ' + d1 + ' cm and construct its perpendicular bisector', 'The diagonals bisect each other at 90°: mark B and D ' + n(d2 / 2) + ' cm either side of the midpoint', 'Join ABCD and measure a side ≈ ' + cm(s), 'Check: √(' + n(d1 / 2) + '^2 + ' + n(d2 / 2) + '^2) = ' + n(F.round(s, 2)) + ' cm'] };
    },
  });

  /* ======================================================================= */
  function para(r) {
    for (;;) {
      const a = r.int(6, 9), b = r.dec(3, 5, 1), t = r.pick([30, 35, 40, 45, 50, 55, 60, 65]);
      const h = b * Math.sin(t * RAD);
      if (h > 3.4 || h < 1.8) continue;
      return { a, b, t, h, BD: Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(t * RAD)), AC: Math.sqrt(a * a + b * b + 2 * a * b * Math.cos(t * RAD)) };
    }
  }
  const paraSteps = (p) => ['Draw AB = ' + p.a + ' cm', 'At A draw ' + p.t + '° and mark D ' + n(p.b) + ' cm along the arm', 'Compasses at ' + n(p.b) + ' cm: arc from B. Compasses at ' + p.a + ' cm: arc from D. They cross at C', 'Join BC and DC'];
  topic('8.05.06', {
    title: 'Constructing a parallelogram',
    notes: [
      'A **parallelogram** has opposite sides **equal** and **parallel**.',
      'Draw one side, then the angle and the second side with a ruler and protractor.',
      'Find the fourth vertex with two arcs: radius = the **opposite** side length.',
      'Co-interior angles add to 180°, so if angle A = 60°, angle B = 120°.',
    ],
    example: { q: 'Construct parallelogram ABCD with AB = 7 cm, AD = 4 cm and angle A = 50°.', steps: ['Draw AB = 7 cm; draw 50° at A and mark D 4 cm along the arm', 'Compasses at 4 cm: arc from B. Compasses at 7 cm: arc from D', 'The arcs cross at C. Join BC and DC'], a: 'ABCD with opposite sides 7 cm and 4 cm' },
    tips: ['The arc from B uses the length of AD, and the arc from D uses the length of AB: opposite sides are equal.', 'Check that opposite sides look parallel and measure the same.'],
    support: (r) => {
      const p = para(r);
      return { q: 'Construct parallelogram ABCD with AB = ' + p.a + ' cm, AD = ' + n(p.b) + ' cm and angle DAB = ' + p.t + '°. Measure the diagonal BD.' + SPACE,
        a: 'BD ≈ ' + cm(p.BD) + TOL_L, w: paraSteps(p).concat(['BD ≈ ' + cm(p.BD)]) };
    },
    core: (r) => {
      const p = para(r);
      return { q: 'Construct parallelogram ABCD with AB = ' + p.a + ' cm, AD = ' + n(p.b) + ' cm and angle DAB = ' + p.t + '°. Measure both diagonals. Write down angle ABC without measuring.' + SPACE,
        a: 'AC ≈ ' + cm(p.AC) + ', BD ≈ ' + cm(p.BD) + TOL_L + '; angle ABC = ' + (180 - p.t) + '°',
        w: paraSteps(p).concat(['AC ≈ ' + cm(p.AC) + ', BD ≈ ' + cm(p.BD), 'Co-interior angles: 180° − ' + p.t + '° = ' + (180 - p.t) + '°']) };
    },
    extend: (r) => {
      const p = para(r);
      const BD = F.round(p.BD, 1);
      const t = Math.acos((p.a * p.a + p.b * p.b - BD * BD) / (2 * p.a * p.b)) / RAD, h = p.b * Math.sin(t * RAD);
      const h10 = Math.round(h * 10), area = (p.a * h10) / 10, lo = (p.a * (h10 - 1)) / 10, hi = (p.a * (h10 + 1)) / 10; // whole-number arithmetic; lo and hi use the allowed heights
      return { q: 'Construct parallelogram ABCD with AB = ' + p.a + ' cm, AD = ' + n(p.b) + ' cm and diagonal BD = ' + n(BD) + ' cm, using a ruler and compasses only. Then measure angle DAB with a protractor. Construct the perpendicular from D to AB and use it to find the area.' + SPACE,
        a: 'Angle DAB ≈ ' + dg(t) + TOL_A + '; height ≈ ' + cm(h) + TOL_L + '; area ≈ ' + n(area) + ' cm^2 (allow ' + n(lo) + ' to ' + n(hi) + ' cm^2)',
        w: ['Draw AB = ' + p.a + ' cm; arcs of ' + n(p.b) + ' cm from A and ' + n(BD) + ' cm from B cross at D (SSS)', 'Arcs of ' + n(p.b) + ' cm from B and ' + p.a + ' cm from D cross at C', 'Angle DAB ≈ ' + dg(t) + '; perpendicular height from D ≈ ' + cm(h), 'Area = base × height ≈ ' + p.a + ' × ' + n(h10 / 10) + ' ≈ ' + n(area) + ' cm^2'] };
    },
  });
})();
