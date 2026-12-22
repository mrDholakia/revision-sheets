/* Quick test and Spot the mistake · Year 8 · Unit 8.04 Simultaneous Equations */
(function () {
  const { play, maybe, fmt: F } = RS;
  const n = F.n, ex = F.expr;
  /** keep rolling until f gives something (some kinds need whole numbers in several places) */
  const find = (f, tries = 300) => { for (let i = 0; i < tries; i++) { const v = f(); if (v) return v; } return null; };
  const eqs = (e, X = 'x', Y = 'y') => `${ex([[e[0], X], [e[1], Y]])} = ${n(e[2])}`;
  const mk = (a, b, x, y) => [a, b, a * x + b * y];
  const pairT = (x, y, X = 'x', Y = 'y') => `${X} = ${n(x)}, ${Y} = ${n(y)}`;
  const two = (e1, e2) => `(1)  ${eqs(e1)}\n(2)  ${eqs(e2)}`;
  const whole = (...v) => v.every((x) => Number.isInteger(x));
  const T = (c, l = 'x') => F.term(c, l);

  /* ---------- 8.04.01 Elimination ---------- */
  play('8.04.01', {
    quick: {
      'eliminate-y': (r) => {
        const same = r.chance(0.5), b = r.int(1, 4) * (same ? r.sign() : 1), a2 = r.int(1, 4), a1 = a2 + r.int(1, 4), x = r.int(1, 7), y = r.int(1, 7);
        const e1 = mk(a1, b, x, y), e2 = mk(a2, same ? b : -b, x, y), p = e1[2] + e2[2], m = e1[2] - e2[2]; if (e2[2] <= 0 || p === m) return null;
        const D = `${T(a1 - a2)} = ${n(m)}`, S = `${T(a1 + a2)} = ${n(p)}`;
        return { q: `${two(e1, e2)}\nWhich equation do you get when you eliminate y?`, a: same ? D : S,
          x: same ? [['added-same-signs', S, `The y terms have the same sign, so adding does not remove them. Subtract.`], ['added-the-numbers', `${T(a1 - a2)} = ${n(p)}`, `The x terms were subtracted but the numbers were added. Subtract every term.`]]
            : [['subtracted-different-signs', D, `The y terms have different signs, so subtracting does not remove them. Add.`], ['subtracted-the-numbers', `${T(a1 + a2)} = ${n(m)}`, `The x terms were added but the numbers were subtracted. Add every term.`]],
          why: same ? `Same signs, so subtract: (1) − (2) gives ${D}.` : `Different signs, so add: (1) + (2) gives ${S}.` };
      },
      'subtract-a-negative': (r) => {
        const t = find(() => { const a2 = r.int(1, 4), a1 = a2 + r.int(2, 4), b = r.int(1, 3), x = r.int(1, 7), y = -r.int(2, 8), e1 = mk(a1, b, x, y), e2 = mk(a2, b, x, y); return e1[2] > 0 && e2[2] < 0 ? { a1, a2, e1, e2 } : null; }); if (!t) return null;
        const { a1, a2, e1, e2 } = t, k = a1 - a2, C = e1[2] - e2[2], c = e1[2] + e2[2];
        return { q: `${two(e1, e2)}\nSubtract: (1) − (2). What do you get?`, a: `${T(k)} = ${n(C)}`,
          x: [['subtracting-a-negative', `${T(k)} = ${n(c)}`, `${e1[2]} − (${n(e2[2])}) means ${e1[2]} + ${-e2[2]}. Subtracting a negative is adding.`], ['added-the-x-terms', `${T(a1 + a2)} = ${n(C)}`, `The x terms were added. Subtract every term: ${T(a1)} − ${T(a2)}.`]],
          why: `${T(a1)} − ${T(a2)} = ${T(k)} and ${e1[2]} − (${n(e2[2])}) = ${C}. The y terms are the same, so they are removed.` };
      },
      'multiply-an-equation': (r) => {
        const a = r.int(2, 5), b = r.int(1, 3) * r.sign(), k = r.int(2, 5), c = r.int(4, 15);
        return { q: `Multiply ${eqs([a, b, c])} by ${k}.\nWhat do you get?`, a: eqs([a * k, b * k, c * k]),
          x: [['forgot-the-number', eqs([a * k, b * k, c]), `The ${c} was not multiplied. Multiply every term on both sides.`], ['only-changed-y', eqs([a, b * k, c]), 'Only the y term was multiplied. Multiply every term on both sides.']],
          why: `Multiply every term by ${k}: ${T(a)}, ${T(b, 'y')} and ${c}.` };
      },
      'first-step': (r) => {
        const b = r.int(2, 4), k = r.int(2, 3), [a1, a2] = r.shuffle([2, 3, 5, 7]).slice(0, 2), x = r.int(1, 6), y = r.int(1, 6), sg = r.sign(), flip = r.chance(0.5), P = mk(a1, b, x, y), Q = mk(a2, sg * b * k, x, y), [e1, e2] = flip ? [Q, P] : [P, Q], i = flip ? 2 : 1, j = 3 - i;
        return { q: `${two(e1, e2)}\nYou want to eliminate y. Which first step makes the y terms match?`, a: `Multiply (${i}) by ${k}`,
          x: [['multiplied-wrong-equation', `Multiply (${j}) by ${k}`, `This gives ${b * k * k}y in (${j}) and ${b}y in (${i}). They do not match.`], ['used-the-other-number', `Multiply (${i}) by ${b * k}`, `This gives ${b * b * k}y in (${i}), but (${j}) has ${b * k}y.`]],
          why: `${b} × ${k} = ${b * k}, so multiplying (${i}) by ${k} gives ${b * k}y in both equations.` };
      },
      'find-the-other-letter': (r) => {
        const t = find(() => { const b = r.int(2, 5), a = r.int(2, 5), x = r.int(1, 6), y = r.int(1, 7), c = a * x - b * y, w = (c + a * x) / b; return whole(w) && c !== 0 && w !== 0 && Math.abs(w) !== y ? { a, b, x, y, c, w } : null; }); if (!t) return null;
        const { a, b, x, y, c, w } = t;
        return { q: `You have found x = ${x}. Put this into ${eqs([a, -b, c])}.\nWhat is y?`, a: `y = ${y}`,
          x: [['lost-the-minus', `y = ${n(-y)}`, `The y term is −${b}y, so divide by −${b}, not by ${b}.`], ['added-instead', `y = ${n(-w)}`, `${a * x} was added to ${n(c)}. Subtract ${a * x} from both sides.`]],
          why: `${a * x} − ${b}y = ${n(c)}, so −${b}y = ${n(c - a * x)} and y = ${y}.` };
      },
      'solve': (r) => {
        const t = find(() => { const x = r.int(1, 8), y = r.int(1, 8), a1 = r.int(1, 3), a2 = r.int(1, 3), b = r.int(1, 2), s = r.sign(), e1 = mk(a1, b, x, y), e2 = mk(a2, s * b, x, y), k = r.sign(), u = x + k * b, v = y - k * a1; return x !== y && !(s > 0 && a1 === a2) && v > 0 && u > 0 && !(u === y && v === x) && a1 * y + b * x !== e1[2] ? { x, y, e1, e2, u, v, s } : null; }); if (!t) return null;
        const { x, y, e1, e2, u, v, s } = t, z = e2[0] * u + e2[1] * v; if (z === e2[2]) return null;
        return { q: `Solve the simultaneous equations.\n${two(e1, e2)}`, a: pairT(x, y),
          x: [['works-in-one-equation', pairT(u, v), `This works in (1). In (2) the left side is ${n(z)}, not ${n(e2[2])}.`], ['swapped-x-and-y', pairT(y, x), 'The numbers are right but x and y have been swapped. Check them in (1).']],
          why: `${s < 0 ? 'The y terms have different signs, so add to remove y' : 'The y terms have the same sign, so subtract to remove y'}. Both equations are true when ${pairT(x, y)}.` };
      },
    },
    spot: {
      'added-same-signs': (r) => {
        const t = find(() => { const a1 = r.int(2, 5), a2 = r.int(1, a1 - 1), b = r.int(1, 2), x = r.int(1, 8), y = r.int(1, 9), e1 = mk(a1, b, x, y), e2 = mk(a2, b, x, y), g = (e1[2] + e2[2]) / (a1 + a2), h = (e1[2] - a1 * g) / b; return whole(g, h) && g !== x && h !== 0 ? { a1, a2, e1, e2, x, y, g, h } : null; }); if (!t) return null;
        const { a1, a2, e1, e2, x, y, g, h } = t, k = a1 - a2, d = e1[2] - e2[2];
        return { q: `Solve the simultaneous equations.\n${two(e1, e2)}`, lines: [maybe(r, 'The y terms match'), [`(1) + (2):  ${T(a1 + a2)} = ${n(e1[2] + e2[2])}`], `x = ${n(g)}, so (1) gives ${n(a1 * g)} + ${T(e1[1], 'y')} = ${n(e1[2])}`, pairT(g, h)], got: pairT(g, h), a: pairT(x, y),
          why: 'The y terms have the same sign. Adding does not remove y, so subtract.', fix: [`(1) − (2):  ${T(k)} = ${n(d)}`, `x = ${x}, so (1) gives ${n(a1 * x)} + ${T(e1[1], 'y')} = ${n(e1[2])}`, pairT(x, y)] };
      },
      'forgot-to-multiply-the-number': (r) => {
        const t = find(() => { const a1 = r.int(1, 4), b = r.int(1, 2), k = r.int(2, 4), a2 = r.int(1, 5), x = r.int(1, 7), y = r.int(1, 7), e1 = mk(a1, b, x, y), e2 = mk(a2, -b * k, x, y), A = a1 * k + a2, g = (e1[2] + e2[2]) / A, h = (e1[2] - a1 * g) / b; return whole(g, h) && g > 0 && e2[2] !== 0 ? { a1, b, k, a2, x, y, e1, e2, A, g, h } : null; }); if (!t) return null;
        const { a1, b, k, x, y, e1, e2, A, g, h } = t;
        return { q: `Solve the simultaneous equations.\n${two(e1, e2)}`, lines: [[`(1) × ${k}:  ${eqs([a1 * k, b * k, e1[2]])}`], `Add (2):  ${T(A)} = ${n(e1[2] + e2[2])}`, `x = ${n(g)}, so (1) gives ${n(a1 * g)} + ${T(b, 'y')} = ${n(e1[2])}`, pairT(g, h)], got: pairT(g, h), a: pairT(x, y),
          why: `The ${n(e1[2])} was not multiplied by ${k}. Multiply every term on both sides.`, fix: [`(1) × ${k}:  ${eqs([a1 * k, b * k, e1[2] * k])}`, `Add (2):  ${T(A)} = ${n(e1[2] * k + e2[2])}`, pairT(x, y)] };
      },
      'subtracted-a-negative': (r) => {
        const t = find(() => { const a2 = r.int(1, 4), a1 = a2 + r.int(2, 4), b = r.int(1, 3), x = r.int(1, 7), y = -r.int(1, 9), e1 = mk(a1, b, x, y), e2 = mk(a2, b, x, y), g = (e1[2] + e2[2]) / (a1 - a2), h = (e1[2] - a1 * g) / b; return e1[2] > 0 && e2[2] < 0 && whole(g, h) && g !== 0 ? { a1, a2, x, y, e1, e2, g, h } : null; }); if (!t) return null;
        const { a1, a2, x, y, e1, e2, g, h } = t, k = a1 - a2, c = e1[2] + e2[2];
        return { q: `Solve the simultaneous equations.\n${two(e1, e2)}`, lines: [`(1) − (2):  ${T(a1)} − ${T(a2)} = ${T(k)}`, [`${e1[2]} − (${n(e2[2])}) = ${n(c)}`], `${T(k)} = ${n(c)}, so x = ${n(g)}`, pairT(g, h)], got: pairT(g, h), a: pairT(x, y),
          why: `Subtracting a negative is the same as adding: ${e1[2]} + ${-e2[2]} = ${e1[2] - e2[2]}.`, fix: [`${e1[2]} − (${n(e2[2])}) = ${e1[2] - e2[2]}`, `${T(k)} = ${e1[2] - e2[2]}, so x = ${x}`, pairT(x, y)] };
      },
      'added-when-substituting': (r) => {
        const a1 = r.int(2, 5), a2 = r.int(1, 4), x = r.int(2, 8), y = r.int(1, 9), e1 = mk(a1, 1, x, y), e2 = mk(a2, -1, x, y), h = e1[2] - a1 - x; if (a1 + x === a1 * x || h === y) return null;
        return { q: `Solve the simultaneous equations.\n${two(e1, e2)}`, lines: [`(1) + (2):  ${T(a1 + a2)} = ${n(e1[2] + e2[2])}`, `x = ${x}`, [`Put x = ${x} into (1):  ${a1} + ${x} + y = ${e1[2]}`], pairT(x, h)], got: pairT(x, h), a: pairT(x, y),
          why: `${a1}x means ${a1} × ${x}, not ${a1} + ${x}.`, fix: [`Put x = ${x} into (1):  ${a1} × ${x} + y = ${e1[2]}`, `${a1 * x} + y = ${e1[2]}, so y = ${y}`, pairT(x, y)] };
      },
      'lost-the-minus-on-y': (r) => {
        const a1 = r.int(2, 5), a2 = r.int(1, 4), b = r.int(1, 3), x = r.int(2, 8), y = r.int(1, 7), e1 = mk(a1, -b, x, y), e2 = mk(a2, b, x, y); if (e1[2] <= 0) return null; const d = e1[2] - a1 * x;
        return { q: `Solve the simultaneous equations.\n${two(e1, e2)}`, lines: [`(1) + (2):  ${T(a1 + a2)} = ${e1[2] + e2[2]}, so x = ${x}`, `Put x = ${x} into (1):  ${a1 * x} − ${T(b, 'y')} = ${e1[2]}`, [`So ${T(b, 'y')} = ${e1[2]} − ${a1 * x} = ${n(d)}`], pairT(x, -y)], got: pairT(x, -y), a: pairT(x, y),
          why: `The y term is −${T(b, 'y')}, so −${T(b, 'y')} = ${n(d)}. That makes y positive.`, fix: [`−${T(b, 'y')} = ${e1[2]} − ${a1 * x} = ${n(d)}`, `${T(b, 'y')} = ${b * y}`, pairT(x, y)] };
      },
    },
  });

  /* ---------- 8.04.02 Substitution ---------- */
  /** '3x − 2(7 − x) = 4' : e = [a, b, c]; inner = text of y */
  const subst = (a, b, inner, c) => `${T(a)} ${b < 0 ? '−' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}(${inner}) = ${n(c)}`;
  play('8.04.02', {
    quick: {
      'rearrange': (r) => {
        const k = r.int(1, 5), c = r.int(2, 15), m = r.chance(0.35);
        return m ? { q: `Rearrange y − ${T(k)} = ${c} to make y the subject.`, a: `y = ${c} + ${T(k)}`,
          x: [['did-not-change-sign', `y = ${c} − ${T(k)}`, `To remove −${T(k)}, add ${T(k)} to both sides.`], ['subtracted-the-number', `y = ${T(k)} − ${c}`, `The ${c} is already on its own side, so it stays as + ${c}.`]], why: `Add ${T(k)} to both sides.` }
          : { q: `Rearrange ${T(k)} + y = ${c} to make y the subject.`, a: `y = ${c} − ${T(k)}`,
            x: [['subtracted-wrong-way', `y = ${T(k)} − ${c}`, `This is the wrong way round. Take ${T(k)} away from ${c}.`], ['added-instead', `y = ${c} + ${T(k)}`, `To remove + ${T(k)}, subtract ${T(k)} from both sides.`]], why: `Subtract ${T(k)} from both sides.` };
      },
      'put-it-in': (r) => {
        const s = r.int(4, 12), a = r.int(2, 5), b = -r.int(1, 3), x = r.int(1, s - 1), c = a * x + b * (s - x), B = -b;
        return { q: `(1)  y = ${s} − x\n(2)  ${eqs([a, b, c])}\nSubstitute (1) into (2). Which equation is right?`, a: subst(a, b, `${s} − x`, c),
          x: [['no-bracket', `${T(a)} − ${B === 1 ? '' : `${B} × `}${s} − x = ${n(c)}`, `The bracket is missing. The ${B === 1 ? 'minus' : `−${B}`} must act on all of ${s} − x.`], ['replaced-x', `${a}(${s} − x) − ${T(B, 'y')} = ${n(c)}`, `This replaces x. (1) tells you what y is, so replace y.`]],
          why: `y is the same as ${s} − x, so write (${s} − x) in place of y.` };
      },
      'expand-and-collect': (r) => {
        const a = r.int(2, 6), k = r.int(2, 4), s = r.int(3, 9), x = r.int(1, s), c = a * x - k * (s - x); if (a === k) return null;
        return { q: `${subst(a, -k, `${s} − x`, c)}\nExpand the bracket and collect the x terms. What do you get?`, a: `${T(a + k)} − ${k * s} = ${n(c)}`,
          x: [['wrong-sign-on-x', `${ex([[a - k, 'x'], [-k * s, '']])} = ${n(c)}`, `−${k} × −x is +${k}x, not −${k}x.`], ['only-multiplied-first-term', `${T(a + 1)} − ${k * s} = ${n(c)}`, `The x in the bracket was not multiplied by ${k}.`]],
          why: `−${k} × ${s} = −${k * s} and −${k} × −x = +${k}x. Then ${T(a)} + ${k}x = ${T(a + k)}.` };
      },
      'find-x': (r) => {
        const t = find(() => { const m = r.int(1, 4), d = r.int(1, 9), x = r.int(1, 8), y = m * x + d, a = r.int(1, 4), s = a * x + y, g = (s + d) / (m + a); return whole(g) && g !== x && g !== y && y !== x ? { m, d, x, y, a, s, g } : null; }); if (!t) return null;
        const { m, d, x, y, a, s, g } = t;
        return { q: `(1)  y = ${ex([[m, 'x'], [d, '']])}\n(2)  ${eqs([a, 1, s])}\nFind x.`, a: `x = ${x}`,
          x: [['gave-y', `x = ${y}`, `${y} is the value of y. The question asks for x.`], ['added-the-number', `x = ${g}`, `${d} was added to ${s}. Subtract ${d} from both sides.`]],
          why: `${T(a)} + ${ex([[m, 'x'], [d, '']])} = ${s}, so ${T(a + m)} = ${s - d} and x = ${x}.` };
      },
      'find-y': (r) => {
        const k = r.int(2, 5), x = r.int(2, 6), y = r.nz(-6, 12), c = y + k * x, g = (c - k) * x, h = c + k * x; if (c <= k || g === h || g === y) return null;
        return { q: `You have found x = ${x}. Use y = ${c} − ${k}x.\nWhat is y?`, a: `y = ${n(y)}`,
          x: [['subtracted-first', `y = ${n(g)}`, `This works out ${c} − ${k} first. Multiply before you subtract.`], ['added', `y = ${n(h)}`, `This adds ${k * x} to ${c}. The sign is minus.`]],
          why: `y = ${c} − ${k} × ${x} = ${c} − ${k * x} = ${n(y)}.` };
      },
      'solve': (r) => {
        const t = find(() => { const x = r.int(1, 9), y = r.int(1, 9), a = r.int(2, 5), b = r.pick([-2, -1, 1, 2]), s = x + y, k = r.sign() * r.int(1, 2), u = x + k, v = y - k; return x !== y && a !== b && u > 0 && v > 0 && u !== y ? { x, y, a, b, s, u, v } : null; }); if (!t) return null;
        const { x, y, a, b, s, u, v } = t, c = a * x + b * y;
        return { q: `Solve the simultaneous equations.\n(1)  y = ${s} − x\n(2)  ${eqs([a, b, c])}`, a: pairT(x, y),
          x: [['works-in-one-equation', pairT(u, v), `This works in (1). In (2) the left side is ${n(a * u + b * v)}, not ${n(c)}.`], ['swapped-x-and-y', pairT(y, x), `x and y are swapped. In (2) the left side is ${n(a * y + b * x)}, not ${n(c)}.`]],
          why: `Put (${s} − x) in place of y in (2). This gives x = ${x}, and y = ${s} − ${x} = ${y}.` };
      },
    },
    spot: {
      'no-bracket': (r) => {
        const t = find(() => { const a = r.int(3, 6), s = r.int(4, 12), x = r.int(1, s - 1), c = a * x - (s - x), g = (c + s) / (a - 1); return whole(g) && g !== x ? { a, s, x, c, g } : null; }); if (!t) return null;
        const { a, s, x, c, g } = t;
        return { q: `Use substitution to solve\n(1)  y = ${s} − x\n(2)  ${eqs([a, -1, c])}`, lines: [maybe(r, 'Replace y in (2)'), [`${T(a)} − ${s} − x = ${n(c)}`], `${T(a - 1)} = ${n(c + s)}, so x = ${n(g)}`, pairT(g, s - g)], got: pairT(g, s - g), a: pairT(x, s - x),
          why: `The bracket is missing. −(${s} − x) is −${s} + x.`, fix: [`${T(a)} − (${s} − x) = ${n(c)}`, `${T(a)} − ${s} + x = ${n(c)}`, `${T(a + 1)} = ${n(c + s)}, so x = ${x}`, pairT(x, s - x)] };
      },
      'rearranged-wrongly': (r) => {
        const t = find(() => { const a = r.int(2, 5), s = r.int(3, 12), x = r.int(1, s - 1), y = s - x, c = a * x + y, g = (c + s) / (a + 1); return whole(g) && g !== x ? { a, s, x, y, c, g } : null; }); if (!t) return null;
        const { a, s, x, y, c, g } = t;
        return { q: `Use substitution to solve\n(1)  x + y = ${s}\n(2)  ${eqs([a, 1, c])}`, lines: [[`(1) gives y = x − ${s}`], `Into (2):  ${T(a)} + x − ${s} = ${c}`, `${T(a + 1)} = ${c + s}, so x = ${g}`, pairT(g, g - s)], got: pairT(g, g - s), a: pairT(x, y),
          why: `Subtract x from both sides of (1). This gives ${s} − x, not x − ${s}.`, fix: [`(1) gives y = ${s} − x`, `Into (2):  ${T(a)} + ${s} − x = ${c}`, `${a > 2 ? `${T(a - 1)} = ${c - s}, so ` : ''}x = ${x}`, pairT(x, y)] };
      },
      'expanded-wrongly': (r) => {
        const t = find(() => { const k = r.int(2, 3), a = r.int(k + 1, 6), s = r.int(3, 10), x = r.int(1, s - 1), c = a * x - k * (s - x), g = (c + k * s) / (a - k); return whole(g) && g !== x ? { k, a, s, x, c, g } : null; }); if (!t) return null;
        const { k, a, s, x, c, g } = t;
        return { q: `Use substitution to solve\n(1)  y = ${s} − x\n(2)  ${eqs([a, -k, c])}`, lines: [subst(a, -k, `${s} − x`, c), [`${T(a)} − ${k * s} − ${k}x = ${n(c)}`], `${T(a - k)} = ${n(c + k * s)}${a - k > 1 ? `, so x = ${n(g)}` : ''}`, pairT(g, s - g)], got: pairT(g, s - g), a: pairT(x, s - x),
          why: `−${k} × −x is +${k}x, because two negatives multiply to make a positive.`, fix: [`${T(a)} − ${k * s} + ${k}x = ${n(c)}`, `${T(a + k)} = ${n(c + k * s)}, so x = ${x}`, pairT(x, s - x)] };
      },
      'undid-the-wrong-way': (r) => {
        const t = find(() => { const m = r.int(1, 4), d = r.int(1, 9), a = r.int(1, 4), x = r.int(1, 8), y = m * x + d, c = a * x + y, g = (c + d) / (a + m); return whole(g) && g !== x ? { m, d, a, x, y, c, g } : null; }); if (!t) return null;
        const { m, d, a, x, y, c, g } = t, Y = ex([[m, 'x'], [d, '']]);
        return { q: `Use substitution to solve\n(1)  y = ${Y}\n(2)  ${eqs([a, 1, c])}`, lines: [`${T(a)} + ${Y} = ${c}`, maybe(r, `${T(a + m)} + ${d} = ${c}`), [`${T(a + m)} = ${c} + ${d} = ${c + d}`], `x = ${g}, so y = ${m === 1 ? '' : `${m} × `}${g} + ${d} = ${m * g + d}`, pairT(g, m * g + d)], got: pairT(g, m * g + d), a: pairT(x, y),
          why: `To remove + ${d}, subtract ${d} from both sides.`, fix: [`${T(a + m)} = ${c} − ${d} = ${c - d}`, `x = ${x}, so y = ${m === 1 ? '' : `${m} × `}${x} + ${d} = ${y}`, pairT(x, y)] };
      },
      'subtracted-before-multiplying': (r) => {
        const k = r.int(2, 4), x = r.int(2, 6), y = r.int(1, 9), c = y + k * x, a = k + r.int(1, 4), q = a * x + y, g = (c - k) * x; if (g === y) return null;
        return { q: `Use substitution to solve\n(1)  y = ${c} − ${k}x\n(2)  ${eqs([a, 1, q])}`, lines: [`${T(a)} + ${c} − ${k}x = ${q}`, a - k > 1 ? `${T(a - k)} = ${q - c}, so x = ${x}` : `x = ${q} − ${c} = ${x}`, [`y = ${c} − ${k} × ${x} = ${g}`], pairT(x, g)], got: pairT(x, g), a: pairT(x, y),
          why: `Multiply before you subtract: ${k} × ${x} = ${k * x}.`, fix: [`y = ${c} − ${k} × ${x} = ${c} − ${k * x} = ${y}`, pairT(x, y)] };
      },
    },
  });

  /* ---------- 8.04.03 Forming equations ---------- */
  const ITEMS = [['pen', 'pens', 'ruler', 'rulers', 'p', 'r'], ['apple', 'apples', 'banana', 'bananas', 'a', 'b'], ['burger', 'burgers', 'drink', 'drinks', 'b', 'd'], ['coffee', 'coffees', 'tea', 'teas', 'c', 't'], ['notebook', 'notebooks', 'pencil', 'pencils', 'n', 'p']];
  const cnt = (k, one, many) => `${k} ${k === 1 ? one : many}`;
  const an = (w) => (/^[aeiou]/.test(w) ? 'an ' : 'a ') + w;
  const P = (p) => (p % 100 === 0 ? `£${p / 100}` : `£${(p / 100).toFixed(2)}`);
  const TICK = [['adult ticket', 'adult tickets', 'child ticket', 'child tickets', 'a', 'c'], ['large pizza', 'large pizzas', 'small pizza', 'small pizzas', 'l', 's'], ['book', 'books', 'magazine', 'magazines', 'b', 'm'], ['shirt', 'shirts', 'cap', 'caps', 's', 'c']];
  play('8.04.03', {
    quick: {
      'write-the-equation': (r) => {
        const [A, As, B, Bs, u, v] = r.pick(ITEMS), a = r.int(1, 5), b = r.int(1, 5), p = r.int(3, 12) * 10, q = r.int(3, 12) * 10, c = a * p + b * q; if (a === b || c % 100 === 0) return null;
        return { q: `${cnt(a, A, As)} and ${cnt(b, B, Bs)} cost ${P(c)} altogether. ${u} is the cost of ${an(A)} in **pence**. ${v} is the cost of ${an(B)} in **pence**.\nWhich equation is right?`, a: eqs([a, b, c], u, v),
          x: [['mixed-pounds-and-pence', `${ex([[a, u], [b, v]])} = ${(c / 100).toFixed(2)}`, `The letters are in pence, so the total must be in pence too: ${c}.`], ['swapped-the-numbers', eqs([b, a, c], u, v), `This is ${cnt(b, A, As)} and ${cnt(a, B, Bs)}.`]],
          why: `Cost of ${As} + cost of ${Bs} = total: ${T(a, u)} + ${T(b, v)} = ${c} pence.` };
      },
      'costs-more-than': (r) => {
        const [A, , B, , u, v] = r.pick(TICK), d = r.int(2, 9);
        return { q: `${an(A)[0].toUpperCase() + an(A).slice(1)} costs £${d} more than ${an(B)}. ${u} is the cost of ${an(A)} in pounds. ${v} is the cost of ${an(B)} in pounds.\nWhich equation is right?`, a: r.chance(0.5) ? `${u} = ${v} + ${d}` : `${u} − ${v} = ${d}`,
          x: [['wrong-way-round', r.chance(0.5) ? `${v} = ${u} + ${d}` : `${v} − ${u} = ${d}`, `This says the ${B} costs more. The ${A} costs more.`], r.chance(0.5) ? ['difference-as-total', `${u} + ${v} = ${d}`, `This says they cost £${d} altogether. £${d} is the difference.`] : ['times-not-more', `${u} = ${d}${v}`, `This says ${d} times as much. The question says £${d} more.`]],
          why: `The ${A} costs more, so add ${d} to ${v} to get ${u}.` };
      },
      'count-the-legs': (r) => {
        const S = r.pick([['chicken', 'chickens', 2, 'cow', 'cows', 4, 'legs', 'h', 'c'], ['bicycle', 'bicycles', 2, 'car', 'cars', 4, 'wheels', 'b', 'c'], ['tricycle', 'tricycles', 3, 'car', 'cars', 4, 'wheels', 't', 'c'], ['stool', 'stools', 3, 'chair', 'chairs', 4, 'legs', 's', 'c']]), x = r.int(3, 12), y = r.int(3, 12), L = S[2] * x + S[5] * y; if (x === y) return null;
        return { q: `There are ${S[7]} ${S[1]} and ${S[8]} ${S[4]}. Each ${S[0]} has ${S[2]} ${S[6]} and each ${S[3]} has ${S[5]} ${S[6]}. There are ${L} ${S[6]} altogether.\nWhich equation is right?`, a: `${S[2]}${S[7]} + ${S[5]}${S[8]} = ${L}`,
          x: [['swapped-the-numbers', `${S[5]}${S[7]} + ${S[2]}${S[8]} = ${L}`, `This gives each ${S[0]} ${S[5]} ${S[6]} and each ${S[3]} ${S[2]}.`], ['counted-the-things', `${S[7]} + ${S[8]} = ${L}`, `This says there are ${L} ${S[1]} and ${S[4]} altogether. ${L} is the number of ${S[6]}.`]],
          why: `${S[7]} ${S[1]} have ${S[2]}${S[7]} ${S[6]}, and ${S[8]} ${S[4]} have ${S[5]}${S[8]} ${S[6]}.` };
      },
      'more-than-twice': (r) => {
        const k = r.int(2, 4), d = r.int(1, 9), w = { 2: 'twice', 3: '3 times', 4: '4 times' }[k];
        return { q: `The length of a rectangle is ${d} cm more than ${w} its width. The length is l cm and the width is w cm.\nWhich equation is right?`, a: `l = ${k}w + ${d}`,
          x: [['wrong-way-round', `w = ${k}l + ${d}`, 'This makes the width the longer side. The length is longer.'], ['added-before-multiplying', `l = ${k}(w + ${d})`, `This adds ${d} first and then multiplies. Multiply the width by ${k} first, then add ${d}.`]],
          why: `${w[0].toUpperCase() + w.slice(1)} the width is ${k}w. The length is ${d} more than this.` };
      },
      'sum-and-difference': (r) => {
        const y = r.int(3, 20), d = r.int(2, 14), x = y + d, s = x + y; if (s - d === x) return null;
        return { q: `Two numbers add up to ${s}. The difference between them is ${d}.\nWhat is the **bigger** number?`, a: String(x),
          x: [['gave-the-smaller', String(y), `This is the smaller number. The bigger number is ${s} − ${y}.`], ['only-subtracted', String(s - d), `This is ${s} − ${d}. The other number would be ${d}, so the difference would be ${Math.abs(s - 2 * d)}, not ${d}.`]],
          why: `x + y = ${s} and x − y = ${d}. Add them: 2x = ${2 * x}, so x = ${x}.` };
      },
      'find-one-cost': (r) => {
        const [A, As, B, Bs, u, v] = r.pick(TICK), q = r.int(3, 9), p = q + r.int(2, 8), b = r.int(1, 3), a = r.int(1, 3), t1 = (a + 1) * p + b * q, t2 = a * p + b * q; const w = t2 - p; if (w === q || w === p || b * q === p || w <= 0) return null;
        const left = a - 1 ? null : 1; if (a === 1 && b === 1) return null;
        return { q: `${cnt(a + 1, A, As)} and ${cnt(b, B, Bs)} cost £${t1}.\n${cnt(a, A, As)} and ${cnt(b, B, Bs)} cost £${t2}.\nHow much does one ${B} cost?`, a: `£${q}`,
          x: [['gave-the-other-item', `£${p}`, `This is the cost of one ${A}. Use it to find the cost of one ${B}.`], ['stopped-too-early', `£${w}`, left ? `This is the cost of ${b} ${Bs}. Divide by ${b}.` : `This is the cost of ${cnt(a - 1, A, As)} and ${cnt(b, B, Bs)}. Take away the cost of every ${A}.`]],
          why: `Subtract: one ${A} costs £${t1} − £${t2} = £${p}. Then £${t2} − £${a * p} = £${b * q}${b > 1 ? `, and £${b * q} ÷ ${b} = £${q}` : ''}.` };
      },
      'is-it-enough': (r) => {
        const [A, As, B, Bs] = r.pick(TICK), a = r.int(1, 3), b = r.int(1, 3), p = r.int(6, 15), q = r.int(3, 9), a2 = r.int(2, 6), b2 = r.int(2, 6); if (a * b2 === b * a2 || p <= q) return null; const [k, m] = r.shuffle([2, 3, 4]);
        const f = (i, j) => `${cnt(i, A, As)} and ${cnt(j, B, Bs)} cost £${i * p + j * q}`;
        const no = (z) => `This is the first fact multiplied by ${z}. It tells you nothing new.`;
        return { q: `${f(a, b)}.\nWhich second fact lets you find the cost of each item?`, a: f(a2, b2), x: [['same-fact-' + 1, f(a * k, b * k), no(k)], ['same-fact-' + 2, f(a * m, b * m), no(m)]],
          why: 'You need two different facts. The other two are the first fact multiplied by a number.' };
      },
    },
    spot: {
      'difference-wrong-way': (r) => {
        const [A, , B, , u, v] = r.pick(TICK), q = r.int(3, 12), d = r.int(2, 8), p = q + d, s = p + q;
        return { q: `One ${A} and one ${B} cost £${s} altogether. The ${A} costs £${d} more than the ${B}. Find the cost of the ${A}.\nUse ${u} for the ${A} and ${v} for the ${B}.`, lines: [`${u} + ${v} = ${s}`, [`${v} − ${u} = ${d}`], `Add:  2${v} = ${s + d}, so ${v} = ${p}`, `The ${A} costs £${s} − £${p} = £${q}`], got: `£${q}`, a: `£${p}`,
          why: `This says the ${B} costs more. The ${A} costs more.`, fix: [`${u} − ${v} = ${d}`, `Add:  2${u} = ${s + d}, so ${u} = ${p}`, `The ${A} costs £${p}`] };
      },
      'swapped-the-numbers': (r) => {
        const t = find(() => { const q = r.int(2, 9), p = q + r.int(1, 8), a = r.int(2, 4), b = 1, a2 = r.int(1, 3), t1 = a * p + b * q, t2 = a2 * p + b * q; const g1 = 0; // (1) read as p + a q = t1, (2) true: a2 p + q = t2
          const D = 1 - a * a2, gp = (t1 - a * t2) / D, gq = t2 - a2 * gp; return D !== 0 && whole(gp, gq) && gp > 0 && gq > 0 && gp !== p ? { p, q, a, a2, t1, t2, gp, gq, D } : null; }); if (!t) return null;
        const [A, As, B, Bs, u, v] = r.pick(TICK), { p, q, a, a2, t1, t2, gp, gq } = t, M = a * a2 - 1, d = a - a2; if (d === 0) return null; const x = Math.abs(d);
        return { q: `${cnt(a, A, As)} and 1 ${B} cost £${t1}. ${cnt(a2, A, As)} and 1 ${B} cost £${t2}. Find the cost of one ${A}.\nUse ${u} for the ${A} and ${v} for the ${B}.`, lines: [[`(1)  ${u} + ${a}${v} = ${t1}`], `(2)  ${T(a2, u)} + ${v} = ${t2}`, `(2) × ${a}, then subtract (1):  ${T(M, u)} = ${a * t2 - t1}`, `One ${A} costs £${gp}`], got: `£${gp}`, a: `£${p}`,
          why: `There are ${a} ${As} and 1 ${B}, so the ${a} goes with ${u}.`, fix: [`(1)  ${a}${u} + ${v} = ${t1}`, d > 0 ? `(1) − (2):  ${T(x, u)} = ${t1 - t2}` : `(2) − (1):  ${T(x, u)} = ${t2 - t1}`, `One ${A} costs £${p}`] };
      },
      'answered-the-wrong-item': (r) => {
        const [A, As, B, Bs, u, v] = r.pick(TICK), q = r.int(3, 9), p = q + r.int(2, 8), b = r.int(1, 3), a = r.int(1, 3), t1 = (a + 1) * p + b * q, t2 = a * p + b * q;
        return { q: `${cnt(a + 1, A, As)} and ${cnt(b, B, Bs)} cost £${t1}. ${cnt(a, A, As)} and ${cnt(b, B, Bs)} cost £${t2}. Find the cost of one ${B}.\nUse ${u} for the ${A} and ${v} for the ${B}.`, lines: [maybe(r, `(1)  ${eqs([a + 1, b, t1], u, v)}`), `(1) − (2):  ${u} = ${t1} − ${t2} = ${p}`, `Into (2):  ${a * p} + ${T(b, v)} = ${t2}, so ${v} = ${q}`, [`One ${B} costs £${p}`]], got: `£${p}`, a: `£${q}`,
          why: `£${p} is the cost of one ${A}. ${v} is the cost of one ${B}.`, fix: [`${v} = ${q}, so one ${B} costs £${q}`] };
      },
      'forgot-two-of-each-side': (r) => {
        const w = r.int(3, 12), d = r.int(1, 5) * 2, l = w + d, Pm = 2 * (l + w), gl = (Pm + d) / 2, gw = Pm - gl;
        return { q: `The perimeter of a rectangle is ${Pm} cm. The length is ${d} cm more than the width. Find the length.\nUse l for the length and w for the width.`, lines: [[`The perimeter is l + w, so l + w = ${Pm}`], `l − w = ${d}`, `Add:  2l = ${Pm + d}, so l = ${gl}`, `The length is ${gl} cm`], got: `${gl} cm`, a: `${l} cm`,
          why: 'A rectangle has two lengths and two widths, so the perimeter is 2l + 2w.', fix: [`2l + 2w = ${Pm}, so l + w = ${Pm / 2}`, `l − w = ${d}`, `Add:  2l = ${2 * l}, so l = ${l}`, `The length is ${l} cm`] };
      },
      'took-away-too-little': (r) => {
        /* only the contexts with 2 and 4, and fewer of the second thing: then the pupil's answer is still less than the total (not 29 cars out of 12) */
        const S = r.pick([['chickens', 2, 'cows', 4, 'legs', 'h', 'c'], ['bicycles', 2, 'cars', 4, 'wheels', 'b', 'c'], ['ducks', 2, 'sheep', 4, 'legs', 'd', 's'], ['motorbikes', 2, 'vans', 4, 'wheels', 'm', 'v']]), x = r.int(4, 14), y = r.int(2, 9), N = x + y, L = S[1] * x + S[3] * y, k = S[3] - S[1], g = (L - N) / k; if (!whole(g) || g === y || g >= N - 1) return null;
        return { q: `There are ${N} ${S[0]} and ${S[2]} altogether. They have ${L} ${S[4]} altogether. Each of the ${S[0]} has ${S[1]} ${S[4]} and each of the ${S[2]} has ${S[3]}. How many ${S[2]} are there?`, lines: [`(1)  ${S[5]} + ${S[6]} = ${N}`, `(2)  ${S[1]}${S[5]} + ${S[3]}${S[6]} = ${L}`, [`(1) × ${S[1]}:  ${S[1]}${S[5]} + ${S[1]}${S[6]} = ${N}`], `Subtract:  ${T(k, S[6])} = ${L - N}`, `There are ${g} ${S[2]}`], got: `${g} ${S[2]}`, a: `${y} ${S[2]}`,
          why: `The ${N} was not multiplied by ${S[1]}. Multiply every term on both sides.`, fix: [`(1) × ${S[1]}:  ${S[1]}${S[5]} + ${S[1]}${S[6]} = ${S[1] * N}`, `Subtract:  ${T(k, S[6])} = ${L - S[1] * N}`, `There are ${y} ${S[2]}`] };
      },
    },
  });

  /* ---------- 8.04.04 Graphs ---------- */
  const FAINT = [205, 210, 218];
  /** straight lines y = mx + c on squared axes from 0 to hi, equal scales; the second line is dashed */
  const graph = (L, o = {}) => {
    const lo = 0, hi = 6, u = o.u || 7, S = hi * u, x0 = 5, y0 = 5.5, X = (x) => x0 + (x - lo) * u, Y = (y) => y0 + (hi - y) * u, sz = 7.5;
    return { w: S + 11, h: S + 10, alt: `Two straight lines on squared axes, one solid and one dashed. The x-axis and the y-axis go from 0 to ${hi}.`, draw: (d) => {
      for (let i = lo; i <= hi; i++) { d.line(X(i), Y(lo), X(i), Y(hi), { w: 0.12, color: FAINT }); d.line(X(lo), Y(i), X(hi), Y(i), { w: 0.12, color: FAINT }); }
      d.line(X(lo), Y(0), X(hi), Y(0), { w: 0.3 }); d.line(X(0), Y(lo), X(0), Y(hi), { w: 0.3 });
      L.forEach(([m, c], i) => { const xs = [(lo - c) / m, (hi - c) / m].sort((p, q) => p - q), a = Math.max(lo, xs[0]), b = Math.min(hi, xs[1]); if (b > a) d.line(X(a), Y(m * a + c), X(b), Y(m * b + c), { w: 0.55, color: i ? [190, 60, 30] : d.col, dash: i === 1 }); });
      // numbers sit outside the grid, exactly at their marks, so no line runs through them
      for (let i = 1; i <= hi; i++) { d.text(String(i), X(i), Y(0) + 2.4, { size: sz }); d.text(String(i), X(0) - 2, Y(i), { size: sz }); }
      d.text('0', X(0) - 2, Y(0) + 2.4, { size: sz });
      d.text('x', X(hi) + 2.6, Y(0), { size: 8.5 }); d.text('y', X(0), Y(hi) - 3, { size: 8.5 });
    } };
  };
  const lineEq = (m, c) => (m === -1 ? `x + y = ${n(c)}` : m === -2 ? `2x + y = ${n(c)}` : `y = ${ex([[m, 'x'], [c, '']])}`);
  /** two lines crossing at the whole-number point (p, q) */
  const cross = (r, lo = 1, hi = 5) => { const p = r.int(lo, hi), q = r.int(lo, hi), m1 = r.pick([1, 1, 2, 3]), m2 = r.pick([-1, -2]), c1 = q - m1 * p, c2 = q - m2 * p; return p === q || c1 === 0 ? null : { p, q, m1, m2, c1, c2 }; };
  const XS = [0, 1, 2, 3, 4];
  const tableAlt = 'A table with x from 0 to 4 and the y-values of both lines.';
  const table = (rows) => { const w0 = 27, cw = 10.5, h = 7.5, W = w0 + 5 * cw; return { w: W + 1, h: h * rows.length + 1, alt: tableAlt, draw: (d) => {
    for (let i = 0; i <= rows.length; i++) d.line(0.5, 0.5 + i * h, 0.5 + W, 0.5 + i * h, { w: 0.3 });
    for (let i = 0; i <= 6; i++) { const x = 0.5 + (i ? w0 + (i - 1) * cw : 0); d.line(x, 0.5, x, 0.5 + h * rows.length, { w: 0.3 }); }
    rows.forEach((R, j) => R.forEach((s, i) => d.text(s, i ? 0.5 + w0 + (i - 0.5) * cw : 0.5 + w0 / 2, 0.5 + (j + 0.5) * h, { size: 8.5, bold: j === 0 })));
  } }; };
  play('8.04.04', {
    quick: {
      'read-the-solution': (r) => {
        const L = cross(r); if (!L) return null; const { p, q, m1, m2, c1, c2 } = L, C = c1 > 0 && c1 <= 6 ? c1 : c2 <= 6 ? c2 : null; if (C === null) return null; const w = C === c1 ? lineEq(m1, c1) : lineEq(m2, c2);
        return { q: `The graph shows ${lineEq(m1, c1)} (solid) and ${lineEq(m2, c2)} (dashed).\nWhat is the solution of the simultaneous equations?`, a: pairT(p, q), diagram: graph([[m1, c1], [m2, c2]]),
          x: [['swapped-x-and-y', pairT(q, p), 'x and y are swapped. Read across for x, then up for y.'], ['used-the-y-axis', pairT(0, C), `This is where ${w} crosses the y-axis. Use the point where the two lines cross.`]],
          why: `The lines cross at (${p}, ${q}), so ${pairT(p, q)}.` };
      },
      'which-graph': (r) => {
        const L = cross(r); if (!L) return null; const { p, q, m1, m2 } = L, k = r.pick([[p - 1, q], [p, q - 1], [p + 1, q], [p, q + 1]]); if (k[0] < 1 || k[1] < 1 || k[0] > 5 || k[1] > 5 || (k[0] === q && k[1] === p)) return null;
        const G = (a, b) => graph([[m1, b - m1 * a], [m2, b - m2 * a]], { u: 5 });
        return { q: `Which graph shows two equations with the solution ${pairT(p, q)}?`, a: `the lines cross at (${p}, ${q})`, pics: [G(p, q), G(q, p), G(...k)],
          x: [['swapped-x-and-y', `the lines cross at (${q}, ${p})`, `These lines cross at x = ${q}, y = ${p}. Go across for x first, then up for y.`], ['misread-the-scale', `the lines cross at (${k[0]}, ${k[1]})`, `These lines cross at x = ${k[0]}, y = ${k[1]}. Read both scales again.`]],
          why: `The solution is the point where the lines cross. Go across to ${p} and up to ${q}.` };
      },
      'which-point': (r) => {
        const L = cross(r); if (!L) return null; const { p, q, m1, m2, c1, c2 } = L, a = r.not(0, 6, [p]), b = r.not(0, 6, [p]), y1 = m1 * a + c1, y2 = m2 * b + c2; if (y1 < -3 || y2 < -3 || (a === b && y1 === y2)) return null;
        const pt = (x, y) => `(${x}, ${n(y)})`, E1 = lineEq(m1, c1), E2 = lineEq(m2, c2);
        return { q: `The graphs of ${E1} and ${E2} are drawn.\nAt which point do they cross?`, a: pt(p, q),
          x: [['on-first-line-only', pt(a, y1), `This point is on ${E1} but not on ${E2}. It must be on both lines.`], ['on-second-line-only', pt(b, y2), `This point is on ${E2} but not on ${E1}. It must be on both lines.`]],
          why: `x = ${p} and y = ${q} make both equations true, so (${p}, ${q}) is on both lines.` };
      },
      'from-tables': (r) => {
        const L = cross(r, 1, 6); if (!L || L.p > 4) return null; const { p, q, m1, m2, c1, c2 } = L; if (c1 === c2) return null;
        return { q: `The tables are for two straight lines. What is the solution of the simultaneous equations?`, a: pairT(p, q), diagram: table([['x', ...XS.map(String)], [lineEq(m1, c1), ...XS.map((x) => n(m1 * x + c1))], [lineEq(m2, c2), ...XS.map((x) => n(m2 * x + c2))]]),
          x: [['swapped-x-and-y', pairT(q, p), `x and y are swapped. x is in the top row of the table.`], ['used-the-first-column', pairT(0, c2), `At x = 0 the y-values are ${n(c1)} and ${n(c2)}. They must be the same.`]],
          why: `When x = ${p}, both lines have y = ${q}. So both lines go through (${p}, ${q}).` };
      },
      'no-solution': (r) => {
        const m = r.int(2, 5), c = r.int(1, 6), d = r.not(-6, 6, [0, c]), e = r.not(1, 6, [c]), k = r.not(2, 6, [m]), Q = (a, b, s, t) => `y = ${ex([[a, 'x'], [b, '']])} and y = ${ex([[s, 'x'], [t, '']])}`;
        return { q: 'Which pair of simultaneous equations has **no** solution?', a: Q(m, c, m, d),
          x: [['same-intercept', Q(m, c, k, c), `These lines both cross the y-axis at ${c}, so they meet there. There is one solution.`], ['opposite-gradients', Q(m, e, -m, d), `The gradients are ${m} and −${m}. One line goes up and one goes down, so they cross.`]],
          why: `Both lines have gradient ${m} but they cross the y-axis at different points. They are parallel, so they never meet.` };
      },
    },
    spot: {
      'swapped-coordinates': (r) => {
        const L = cross(r); if (!L) return null; const { p, q, m1, m2, c1, c2 } = L;
        return { q: `The graph shows ${lineEq(m1, c1)} (solid) and ${lineEq(m2, c2)} (dashed). Solve the simultaneous equations.`, diagram: graph([[m1, c1], [m2, c2]]), lines: ['The solution is where the lines cross', [`The lines cross at (${q}, ${p})`], `So ${pairT(q, p)}`], got: pairT(q, p), a: pairT(p, q),
          why: 'The coordinates are the wrong way round. Read across for x first, then up for y.', fix: [`The lines cross at (${p}, ${q})`, `So ${pairT(p, q)}`] };
      },
      'used-the-y-axis': (r) => {
        const L = cross(r); if (!L) return null; const { p, q, m1, m2, c1, c2 } = L, [m, c] = c1 > 0 && c1 <= 6 ? [m1, c1] : [m2, c2]; if (c > 6) return null;
        return { q: `The graph shows ${lineEq(m1, c1)} (solid) and ${lineEq(m2, c2)} (dashed). Solve the simultaneous equations.`, diagram: graph([[m1, c1], [m2, c2]]), lines: [['The solution is where a line crosses the y-axis'], `${lineEq(m, c)} crosses the y-axis at (0, ${c})`, `So ${pairT(0, c)}`], got: pairT(0, c), a: pairT(p, q),
          why: 'The solution must be on both lines. It is the point where the lines cross each other.', fix: ['The solution is where the two lines cross', `They cross at (${p}, ${q})`, `So ${pairT(p, q)}`] };
      },
      'wrong-y-values': (r) => {
        const t = find(() => { const m = r.int(2, 4), k = r.int(1, 3), p = r.int(1, 4), c = r.int(1, 7), g = p - (c * (m - 1)) / (m + k); return whole(g) && g >= 0 ? { m, k, p, c, g } : null; }); if (!t) return null;
        const { m, k, p, c, g } = t, q = m * p + c, c2 = q + k * p, w = m * (g + c), V = (f) => XS.map((x) => n(f(x))).join(', ');
        return { q: `Solve y = ${m}x + ${c} and ${T(k)} + y = ${c2}. Use tables for x = 0, 1, 2, 3, 4.`, lines: [...(r.chance(0.5) ? [`${T(k)} + y = ${c2} gives ${V((x) => c2 - k * x)}`, [`y = ${m}x + ${c} gives ${V((x) => m * (x + c))}`]] : [[`y = ${m}x + ${c} gives ${V((x) => m * (x + c))}`], `${T(k)} + y = ${c2} gives ${V((x) => c2 - k * x)}`]), `Both tables have y = ${w} when x = ${g}`, `So ${pairT(g, w)}`], got: pairT(g, w), a: pairT(p, q),
          why: `${c} was added before multiplying. Multiply x by ${m} first, then add ${c}.`, fix: [`y = ${m}x + ${c} gives ${V((x) => m * x + c)}`, `Both tables have y = ${q} when x = ${p}`, `So ${pairT(p, q)}`] };
      },
      'parallel-lines-cross': (r) => {
        const m = r.int(2, 6), c = r.int(1, 7), d = r.not(-6, 7, [0, c]);
        return { q: `How many solutions do these simultaneous equations have?\ny = ${ex([[m, 'x'], [c, '']])} and y = ${ex([[m, 'x'], [d, '']])}`, form: true, lines: [`Both lines have gradient ${m}`, maybe(r, `They cross the y-axis at ${c} and ${n(d)}`), ['Two straight lines always cross once'], 'There is one solution'], got: 'one solution', a: 'no solutions',
          why: 'Lines with the same gradient are parallel. Parallel lines never cross.', fix: ['The lines are parallel, so they never cross', 'There are no solutions'] };
      },
      'checked-one-line': (r) => {
        const L = cross(r); if (!L) return null; const { p, m1, m2, c1, c2 } = L, x = r.not(1, 6, [p]), y = m1 * x + c1, s = -m2 * x + y; if (y < 1) return null; const k = -m2;
        return { q: `Is ${pairT(x, y)} the solution of ${lineEq(m1, c1)} and ${lineEq(m2, c2)}?`, form: true, lines: [`${m1 === 1 ? x : `${m1} × ${x}`} ${F.signed(c1)} = ${y}`, `So (${x}, ${y}) is on the line ${lineEq(m1, c1)}`, [`One line is enough, so it is the solution`]], got: 'it is the solution', a: 'it is not the solution',
          why: 'The solution must be on both lines. Check the other equation too.', fix: [`${k === 1 ? x : `${k} × ${x}`} + ${y} = ${s}, not ${c2}`, `(${x}, ${y}) is only on one line, so it is not the solution`] };
      },
    },
  });
})();
