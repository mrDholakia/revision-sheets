/* Quick test and Spot the mistake · Year 5 · Unit 5.06 Decimals */
(function () {
  const { play, maybe, fmt: F } = RS;
  const n = F.n, gcd = F.gcd;
  /* numbers are held as whole numbers of thousandths to avoid rounding errors */
  const raw = (a, b) => `{${a}|${b}}`;
  const th = (i) => n(i / 1000);
  const fx = (i, dp) => (i / 1000).toFixed(dp);
  const money = (p) => '£' + (p / 100).toFixed(2);
  const simp = (a, b) => { const g = gcd(a, b); return raw(a / g, b / g); };
  const PL = ['units', 'tenths', 'hundredths', 'thousandths'];
  const some = (k, word) => `${k} ${k === 1 ? word.replace(/s$/, '') : word}`;
  const notTen = (r, lo, hi) => { let v; do v = r.int(lo, hi); while (v % 10 === 0); return v; };
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  const digits = (r, k) => r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, k);
  /** two of the wrong answers, different from the right one and from each other; null if there are not enough */
  const two = (r, a, all) => { const out = []; for (const c of r.shuffle(all.filter(Boolean))) if (c[1] !== a && !out.some((o) => o[1] === c[1])) out.push(c); return out.length < 2 ? null : out.slice(0, 2); };
  const ask = (r, Q, all) => { const x = two(r, Q.a, all); return x && Object.assign(Q, { x }); };
  /** like ask, but part of the time it chooses two wrong answers on the same side of the right one, so the right one is not usually the middle number */
  const num = (s) => { const v = RS.valueOf(s); return v ? v.v : NaN; };
  const askSide = (r, Q, all, p = 0.5) => {
    const c = r.shuffle(all.filter(Boolean)).filter((o, i, A) => o[1] !== Q.a && A.findIndex((z) => z[1] === o[1]) === i), a = num(Q.a), pairs = [];
    for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) pairs.push([c[i], c[j]]);
    if (!pairs.length) return null;
    const same = pairs.filter(([x, y]) => (num(x[1]) - a) * (num(y[1]) - a) > 0);
    return Object.assign(Q, { x: same.length && r.chance(p) ? r.pick(same) : r.pick(pairs) });
  };

  /* ===================== 5.06.01 Tenths, hundredths and thousandths ===================== */
  play('5.06.01', {
    quick: {
      'value-of-a-digit': (r) => {
        const d = digits(r, 4), N = d[0] * 1000 + d[1] * 100 + d[2] * 10 + d[3], k = r.int(1, 3), g = d[k], worth = [0, 100, 10, 1];
        return { q: `What is the digit ${g} worth in ${th(N)}?`, a: th(g * worth[k]), x: [1, 2, 3].filter((i) => i !== k).map((i) => ['wrong-column', th(g * worth[i]), `This is ${some(g, PL[i])}. The ${g} is in the ${PL[k]} column.`]), why: `After the point the columns are tenths, hundredths, thousandths. The ${g} is in the ${PL[k]} column.` };
      },
      'write-as-a-decimal': (r) => {
        const [a, c, w] = digits(r, 3), t = r.int(0, 2);
        if (t === 0) return ask(r, { q: `Write ${some(a, 'tenths')} and ${some(c, 'thousandths')} as a decimal.`, a: th(a * 100 + c), why: `There are no hundredths, so put 0 in that column: ${th(a * 100 + c)}.` },
          [['left-out-the-zero', th(a * 100 + c * 10), `This is ${some(a, 'tenths')} and ${some(c, 'hundredths')}. There are no hundredths, so that column needs a 0.`], ['no-tenths', th(a * 10 + c), `This has 0 tenths. The ${a} must go in the first column after the point.`], ['one-zero-too-many', n((a * 1000 + c) / 10000), `Here the ${c} is in the 4th column after the point. Thousandths are the 3rd column.`]]);
        if (t === 1) return ask(r, { q: `Write ${some(a, 'hundredths')} and ${some(c, 'thousandths')} as a decimal.`, a: th(a * 10 + c), why: `There are no tenths, so put 0 in that column: ${th(a * 10 + c)}.` },
          [['left-out-the-zero', th(a * 100 + c * 10), `This is ${some(a, 'tenths')} and ${some(c, 'hundredths')}. There are no tenths, so that column needs a 0.`], ['zero-in-the-wrong-place', th(a * 100 + c), `This is ${some(a, 'tenths')} and ${some(c, 'thousandths')}. The 0 belongs in the tenths column.`], ['one-zero-too-many', n((a * 10 + c) / 10000), 'This has one 0 too many. Hundredths are the 2nd column after the point.']]);
        return ask(r, { q: `Write ${some(w, 'units')} and ${some(c, 'hundredths')} as a decimal.`, a: th(w * 1000 + c * 10), why: `There are no tenths, so put 0 in that column: ${th(w * 1000 + c * 10)}.` },
          [['left-out-the-zero', th(w * 1000 + c * 100), `This is ${some(w, 'units')} and ${some(c, 'tenths')}. There are no tenths, so that column needs a 0.`], ['one-zero-too-many', th(w * 1000 + c), `This is ${some(w, 'units')} and ${some(c, 'thousandths')}. Hundredths are the 2nd column after the point.`], ['no-units', th(w * 100 + c * 10), `This has 0 units. The ${w} must go before the point.`]]);
      },
      'how-many': (r) => {
        const h = r.int(2, 9), ab = notTen(r, 12, 98), t = r.pick([0, 1, 1, 1, 2, 3, 4]);
        const [v, unit, a, x] = [
          [h * 10, 'thousandths', h * 10, [['counted-hundredths', h, `There are ${h} hundredths. Each hundredth is 10 thousandths.`], ['used-100', h * 100, `That is how many thousandths are in ${th(h * 100)}. One hundredth is 10 thousandths.`]]],
          [h * 100, 'thousandths', h * 100, [['counted-tenths', h, `There are ${h} tenths. Each tenth is 100 thousandths.`], ['used-10', h * 10, `That is how many hundredths there are. One tenth is 100 thousandths.`]]],
          [h * 100, 'hundredths', h * 10, [['counted-tenths', h, `There are ${h} tenths. Each tenth is 10 hundredths.`], ['used-100', h * 100, 'That is how many thousandths there are. One tenth is 10 hundredths.']]],
          [ab, 'thousandths', ab, [['only-the-last-digit', ab % 10, `This only uses the last digit. The ${Math.floor(ab / 10)} is worth ${Math.floor(ab / 10) * 10} thousandths too.`], ['one-zero-too-many', ab * 10, `That is how many thousandths are in ${th(ab * 10)}.`]]],
          [ab * 10, 'hundredths', ab, [['only-the-last-digit', ab % 10, `This only uses the last digit. The ${Math.floor(ab / 10)} is worth ${Math.floor(ab / 10) * 10} hundredths too.`], ['one-zero-too-many', ab * 10, 'That is how many thousandths there are, not hundredths.']]]][t];
        return { q: `How many ${unit} are in ${th(v)}?`, a: String(a), x: x.map(([g, y, w]) => [g, String(y), w]), why: `The last column of ${unit === 'thousandths' ? fx(v, 3) : fx(v, 2)} is ${unit}, so it is ${a} ${unit}.` };
      },
      'more-than-nine': (r) => {
        const t = r.int(2, 7), h = r.int(11, 19), u = h - 10;
        return ask(r, { q: `Write ${t} tenths and ${h} hundredths as a decimal.`, a: th(t * 100 + h * 10), why: `${h} hundredths = 1 tenth and ${some(u, 'hundredths')}. That makes ${t + 1} tenths and ${some(u, 'hundredths')}: ${th(t * 100 + h * 10)}.` },
          [['wrote-the-digits-in-a-row', th(t * 100 + h), `Here the ${h} is worth ${h} thousandths. ${h} hundredths is ${th(h * 10)}.`], ['lost-10-hundredths', th(t * 100 + u * 10), `This only adds ${some(u, 'hundredths')}. The other 10 hundredths make 1 more tenth.`], ['used-tenths', th(t * 100 + h * 100), `This adds ${h} tenths. ${h} hundredths is ${th(h * 10)}, not ${th(h * 100)}.`]]);
      },
      'fraction-to-decimal': (r) => {
        const den = r.pick([100, 1000, 1000]), p = r.chance(0.5) ? r.int(1, 9) : notTen(r, 11, 99), k = den === 100 ? 2 : 3, v = (e) => n(p / 10 ** e);
        const w = (e, tag) => [tag, v(e), `This has ${e} decimal place${e === 1 ? '' : 's'}. ${k === 2 ? 'Hundredths need 2' : 'Thousandths need 3'}.`];
        return ask(r, { q: `Write ${raw(p, den)} as a decimal.`, a: v(k), why: `${k === 2 ? 'Hundredths' : 'Thousandths'} need ${k} decimal places, so the last digit goes in column ${k} after the point.` }, [w(k + 1, 'one-place-too-many'), w(k - 1, 'one-place-too-few'), k === 3 && p < 10 && w(1, 'used-tenths')]);
      },
    },
    spot: {
      'left-out-the-zero': (r) => {
        const [a, c, w] = digits(r, 3), W = r.chance(0.5) ? w : 0;
        return { q: `Write ${W ? some(W, 'units') + ', ' : ''}${some(a, 'tenths')} and ${some(c, 'thousandths')} as a decimal.`, lines: [...(r.chance(0.5) ? [`${some(a, 'tenths')} = ${th(a * 100)}`, [`${some(c, 'thousandths')} = ${th(c * 10)}`]] : [[`${some(c, 'thousandths')} = ${th(c * 10)}`], `${some(a, 'tenths')} = ${th(a * 100)}`]), `${W ? W + ' + ' : ''}${th(a * 100)} + ${th(c * 10)} = ${th(W * 1000 + a * 100 + c * 10)}`], got: th(W * 1000 + a * 100 + c * 10), a: th(W * 1000 + a * 100 + c),
          why: `${th(c * 10)} is ${some(c, 'hundredths')}. Thousandths are the 3rd column after the point.`, fix: [`${some(c, 'thousandths')} = ${th(c)}`, `${W ? W + ' + ' : ''}${th(a * 100)} + ${th(c)} = ${th(W * 1000 + a * 100 + c)}`] };
      },
      'wrong-number-of-thousandths': (r) => {
        const h = r.int(2, 9), t = r.chance(0.5), v = t ? h * 100 : h * 10, u = t ? 'tenth' : 'hundredth', ok = t ? 100 : 10, bad = t ? 10 : 100;
        return { q: `How many thousandths are in ${th(v)}?`, lines: [`${th(v)} = ${h} ${u}s`, [`1 ${u} = ${bad} thousandths`], `${h} × ${bad} = ${h * bad}`, `Answer: ${h * bad}`], got: String(h * bad), a: String(h * ok),
          why: t ? '1 tenth = 10 hundredths, and each hundredth is 10 thousandths. That makes 100 thousandths.' : 'The thousandths column is next to the hundredths column, so 1 hundredth is 10 thousandths.', fix: [`1 ${u} = ${ok} thousandths`, `${h} × ${ok} = ${h * ok}`] };
      },
      'more-than-nine': (r) => {
        const t = r.int(2, 7), h = r.int(11, 19);
        return { q: `Write ${t} tenths and ${h} hundredths as a decimal.`, lines: r.chance(0.5) ? [`${t} tenths = ${th(t * 100)}`, [`${h} hundredths = ${th(h)}`], `${th(t * 100)} + ${th(h)} = ${th(t * 100 + h)}`] : [[`${h} hundredths = ${th(h)}`], `${t} tenths = ${th(t * 100)}`, `${th(t * 100)} + ${th(h)} = ${th(t * 100 + h)}`], got: th(t * 100 + h), a: th(t * 100 + h * 10),
          why: `${th(h)} is ${h} thousandths. ${h} hundredths has only 2 decimal places.`, fix: [`${h} hundredths = ${th(h * 10)}`, `${th(t * 100)} + ${th(h * 10)} = ${th(t * 100 + h * 10)}`] };
      },
      'wrong-column': (r) => {
        const d = digits(r, 4), N = d[0] * 1000 + d[1] * 100 + d[2] * 10 + d[3], k = r.int(1, 3), b = k === 1 ? 2 : k === 3 ? 2 : r.pick([1, 3]), worth = [0, 100, 10, 1], g = d[k];
        return { q: `What is the digit ${g} worth in ${th(N)}?`, lines: [maybe(r, `The ${d[0]} is in the units column`), [`The ${g} is in the ${PL[b]} column`], `It is worth ${some(g, PL[b])}`, `Answer: ${th(g * worth[b])}`], got: th(g * worth[b]), a: th(g * worth[k]),
          why: 'The first column after the point is tenths. Then come hundredths and thousandths.', fix: [`The ${g} is in the ${PL[k]} column`, `It is worth ${th(g * worth[k])}`] };
      },
      'counted-digits': (r) => {
        const p = notTen(r, 11, 98);
        return { q: `Write ${raw(p, 1000)} as a decimal.`, lines: [maybe(r, `This is ${p} thousandths`), [`${p} has 2 digits, so there are 2 decimal places`], `Answer: ${th(p * 10)}`], got: th(p * 10), a: th(p),
          why: `${th(p * 10)} is ${p} hundredths. Thousandths need 3 decimal places.`, fix: ['Thousandths need 3 decimal places', `Put a 0 in the tenths column: ${th(p)}`] };
      },
    },
  });

  /* ===================== 5.06.02 Ordering and comparing decimals ===================== */
  /** three decimals with 1, 2 and 3 decimal places and close tenths digits */
  const trio = (r) => {
    const W = r.int(0, 9) * 1000, t = r.int(2, 8), T = () => W + r.pick([t, t, t - 1]) * 100;
    const v = [W + t * 100, T() + r.int(1, 9) * 10, T() + r.int(0, 9) * 10 + r.int(1, 9)];
    return new Set(v).size < 3 ? null : v;
  };
  const after = (v) => Number(th(v).split('.')[1]);
  play('5.06.02', {
    quick: {
      'biggest-or-smallest': (r) => {
        const v = trio(r); if (!v) return null;
        const big = r.chance(0.5), s = v.slice().sort((x, y) => (big ? y - x : x - y)), a = s[0];
        return { q: `Which number is the ${big ? 'biggest' : 'smallest'}?`, a: th(a), x: s.slice(1).map((c) => [th(c).length > th(a).length === big ? 'more-digits-is-bigger' : 'fewer-digits-is-bigger', th(c), `Give both 3 decimal places: ${fx(c, 3)} is ${big ? 'less' : 'more'} than ${fx(a, 3)}.`]), why: `With 3 decimal places they are ${v.map((c) => fx(c, 3)).join(', ')}. Compare the columns from the left.` };
      },
      'smallest-first': (r) => {
        const v = trio(r); if (!v) return null;
        const S = (f) => v.slice().sort(f).map(th).join(', '), right = S((x, y) => x - y);
        return ask(r, { q: 'Which list is in order, smallest first?', a: right, why: `With 3 decimal places: ${v.slice().sort((x, y) => x - y).map((c) => fx(c, 3)).join(', ')}.` },
          [['read-as-whole-numbers', S((x, y) => after(x) - after(y)), `This reads the digits after the point as whole numbers: ${v.slice().sort((x, y) => after(x) - after(y)).map(after).join(', ')}. Compare the tenths first.`], ['more-digits-is-smaller', S((x, y) => th(y).length - th(x).length), 'This puts the number with the most digits first. More digits does not mean a smaller number.'], ['largest-first', S((x, y) => y - x), 'This starts with the largest number.']]);
      },
      'in-between': (r) => {
        const W = r.int(0, 9) * 1000, x = r.int(1, 8), y = r.int(1, 8), k = r.int(1, 9), lo = W + x * 100 + y * 10, hi = lo + 10;
        const H = (g, v) => [g, th(v), `This is bigger than ${th(hi)}. Compare ${fx(v, 3)} with ${fx(hi, 3)}.`], L = (g, v) => [g, th(v), `This is smaller than ${th(lo)}. Compare ${fx(v, 3)} with ${fx(lo, 3)}.`];
        return ask(r, { q: `Which number is between ${th(lo)} and ${th(hi)}?`, a: th(lo + k), why: `${fx(lo, 3)} < ${fx(lo + k, 3)} < ${fx(hi, 3)}` }, [H('past-the-end', hi + k), H('one-tenth-too-many', W + (x + 1) * 100 + y), L('zero-in-hundredths', W + x * 100 + y), L('zero-in-tenths', W + x * 10 + y)]);
      },
      'missing-digit': (r) => {
        const w = r.int(1, 9), a = r.int(2, 7), [b, c] = digits(r, 2), less = r.chance(0.5), t = `${w}.${a}${b}`, at = (d) => `${w}.${d}${c}`;
        const ok = (d) => (less ? d * 10 + c < a * 10 + b : d * 10 + c > a * 10 + b), ans = less ? (ok(a) ? a : a - 1) : (ok(a) ? a : a + 1);
        const W = (d) => ok(d) ? ['not-the-end-digit', String(d), `${at(d)} is ${less ? 'less' : 'more'} than ${t}, but ${ans} works too.`] : ['too-far', String(d), `${at(d)} is ${less ? 'more' : 'less'} than ${t}, so ${d} does not work.`];
        return ask(r, { q: `${w}.☐${c} ${less ? '<' : '>'} ${t}\nWhat is the ${less ? 'biggest' : 'smallest'} digit that can go in the box?`, a: String(ans), why: `${at(ans)} ${less ? '<' : '>'} ${t}, but ${at(less ? ans + 1 : ans - 1)} ${less ? '>' : '<'} ${t}.` }, [W(a), W(a - 1), W(a + 1)]);
      },
      'which-is-true': (r) => {
        const P = (big, small, s) => (r.chance(0.5) === s ? `${big} > ${small}` : `${small} < ${big}`), wr = (big, small) => (r.chance(0.5) ? `${small} > ${big}` : `${big} < ${small}`);
        const kinds = [() => { const t = r.int(3, 9); return [th(t * 100), th((t - r.int(1, 2)) * 100 + r.int(4, 9) * 10), 'more-digits-is-bigger', 'Compare the tenths first. More digits does not mean bigger.']; },
          () => { const [a, b, c] = digits(r, 3); return c < b ? null : [th(a * 100 + b * 10), th(a * 100 + c), 'ignored-the-zero', 'The tenths are the same. Then compare the hundredths, and look for a 0.']; },
          () => { const a = r.int(1, 8); return [th(a * 100 + r.int(1, 9)), th(a * 100), 'fewer-digits-is-bigger', 'The tenths and hundredths are the same, but one number has some thousandths too.']; }];
        const [i, j, k] = r.shuffle([0, 1, 2]), A = kinds[i](), B = kinds[j](), C = r.chance(0.3) ? null : kinds[k](); if (!A || !B) return null;
        const z = th(r.int(1, 9) * 100); const third = C ? [C[2], wr(C[0], C[1]), C[3]] : ['zero-on-the-end', r.chance(0.5) ? `${z}0 > ${z}` : `${z} < ${z}0`, 'A zero on the end does not change the value. The two numbers are equal.'];
        return { q: 'Which statement is true?', a: P(A[0], A[1], true), x: [[B[2], wr(B[0], B[1]), B[3]], third], why: `With the same number of decimal places: ${fx(Math.round(A[0] * 1000), 3)} is bigger than ${fx(Math.round(A[1] * 1000), 3)}.` };
      },
    },
    spot: {
      'tenths-as-hundredths': (r) => {
        const t = r.int(3, 9), h = (t - 1) * 10 + r.int(1, 9), W = r.chance(0.5) ? r.int(1, 9) : 0, A = W * 1000 + t * 100, B = W * 1000 + h * 10, L = [`${th(B - W * 1000)} is ${h} hundredths`, [`${th(A - W * 1000)} is ${t} hundredths`]];
        return { q: `Which is bigger, ${th(A)} or ${th(B)}?`, lines: [W ? `Both have ${some(W, 'units')}` : null, ...(r.chance(0.5) ? L : L.reverse()), `${h} > ${t}, so ${th(B)} is bigger`].filter(Boolean), got: th(B), a: th(A),
          why: `${th(A - W * 1000)} is ${t} tenths. That is ${t * 10} hundredths.`, fix: [`${th(A - W * 1000)} is ${t * 10} hundredths`, `${t * 10} > ${h}, so ${th(A)} is bigger`] };
      },
      'thought-shorter-is-bigger': (r) => {
        const W = r.int(0, 9) * 1000, t = r.int(1, 9), k = r.int(1, 9), a = W + t * 100, b = a + r.pick([k, k * 10 + r.int(1, 9)]);
        return { q: `Which is bigger, ${th(a)} or ${th(b)}?`, lines: [maybe(r, `Both have ${some(t, 'tenths')}`), `Only ${th(b)} has thousandths`, [`Thousandths make a number smaller, so ${th(b)} < ${th(a)}`], `Answer: ${th(a)}`], got: th(a), a: th(b),
          why: `The tenths are the same. ${th(b)} has something extra after the tenths, so it is bigger.`, fix: [`${th(a)} = ${fx(a, 3)}`, `${fx(b, 3)} > ${fx(a, 3)}, so ${th(b)} is bigger`] };
      },
      'skipped-the-zero': (r) => {
        const [t, h, u] = digits(r, 3), W = r.int(1, 9) * 1000, a = W + t * 100 + h * 10, b = W + t * 100 + u; if (u < h) return null;
        return { q: `Which is bigger, ${th(a)} or ${th(b)}?`, lines: [maybe(r, 'The units digits are the same'), 'The tenths digits are the same', [`The hundredths digits are ${h} and ${u}`], `${u} > ${h}, so ${th(b)} is bigger`], got: th(b), a: th(a),
          why: `In ${th(b)}, the hundredths digit is 0. The ${u} is in the thousandths column.`, fix: [`The hundredths digits are ${h} and 0`, `${h} > 0, so ${th(a)} is bigger`] };
      },
      'zeros-in-the-wrong-place': (r) => {
        const v = trio(r); if (!v) return null;
        const [a, b, c] = v, W = Math.floor(a / 1000) * 1000, t = (a - W) / 100, bad = W + t, S = (f) => v.slice().sort((x, y) => f(x) - f(y)).map(th).join(', ');
        const right = S((x) => x), wrong = S((x) => (x === a ? bad : x)); if (right === wrong || bad >= Math.min(b, c)) return null;
        return { q: `Put these in order, smallest first.\n${r.shuffle(v).map(th).join(',   ')}`, lines: [...r.shuffle([`${th(b)} = ${fx(b, 3)}`, [`${th(a)} = ${fx(bad, 3)}`]]), maybe(r, `${th(c)} has 3 decimal places`), `Order: ${wrong}`], got: wrong, a: right,
          why: `The ${t} in ${th(a)} is in the tenths column. It must stay there. Put the zeros on the end.`, fix: [`${th(a)} = ${fx(a, 3)}`, `Order: ${right}`] };
      },
      'digit-too-big': (r) => {
        const w = r.int(1, 9), a = r.int(2, 9), [b, c] = digits(r, 2); if (c < b) return null; const A = `${w}.${a}${b}`, B = `${w}.${a}${c}`, C = `${w}.${a - 1}${c}`;
        return { q: `${w}.☐${c} < ${A}\nFind the biggest digit that can go in the box.`, lines: [maybe(r, 'The units digits are the same'), `${a + 1 > 9 ? `Tenths: ${A} has ${a}` : `${a + 1} is too big, because ${a + 1} > ${a}`}`, [`${a} works, because ${B} < ${A}`], `The biggest digit is ${a}`], got: `is ${a}`, a: `is ${a - 1}`,
          why: `The tenths are the same, so compare the hundredths: ${c} is more than ${b}.`, fix: [`${B} > ${A}, so ${a} is too big`, `${C} < ${A}, so the biggest digit is ${a - 1}`] };
      },
    },
  });

  /* ===================== 5.06.03 Writing decimals as fractions ===================== */
  play('5.06.03', {
    quick: {
      'simplest-form': (r) => {
        const one = r.chance(0.3), x = one ? r.pick([2, 4, 5, 6, 8]) : notTen(r, 12, 98), den = one ? 10 : 100, g = gcd(x, den); if (g === 1) return null;
        const v = x / den, a = simp(x, den), p = Math.floor(x / 10), q = x % 10, half = [2, 5].find((k) => g % k === 0 && k < g);
        const lookSimple = [one ? ['used-the-digit-as-denominator', raw(1, x), `${raw(1, x)} means 1 out of ${x}. ${n(v)} is ${x} tenths.`] : gcd(p, q) === 1 && p < q ? ['used-both-digits', raw(p, q), `${n(v)} does not mean ${p} over ${q}. It is ${x} hundredths.`] : null, [one ? 'used-hundredths' : 'used-thousandths', simp(x, den * 10), `This comes from ${raw(x, den * 10)}. ${n(v)} has ${one ? '1 decimal place, so it is tenths' : '2 decimal places, so it is hundredths'}.`]].filter(Boolean);
        const other = [half ? ['not-finished', raw(x / half, den / half), `This is equal to ${n(v)}, but you can still divide the top and bottom.`] : ['not-simplified', raw(x, den), `This is equal to ${n(v)}, but you can still divide the top and bottom.`], x / g > 1 ? ['only-divided-the-top', raw(x / g, den), `The top was divided by ${g}, but the bottom was not.`] : null].filter(Boolean);
        return { q: `Write ${n(v)} as a fraction in its simplest form.`, form: true, a, x: [r.pick(lookSimple), r.pick(other)], why: `${n(v)} = ${raw(x, den)}. Divide the top and bottom by ${g}: ${a}.` };
      },
      'choose-the-denominator': (r) => {
        const k = r.pick([1, 2, 2, 3, 3]), x = k === 1 ? r.pick([3, 7, 9]) : r.pick([11, 13, 17, 19, 21, 23, 27, 29, 31, 37, 39, 41, 43, 47, 49, 53, 57, 59, 61, 67, 69, 71, 73, 79]), D = 10 ** k, p = Math.floor(x / 10), q = x % 10, s = n(x / D);
        const W = (e) => [e < k ? 'denominator-too-small' : 'denominator-too-big', raw(x, 10 ** e), `${s} has ${k} decimal place${k === 1 ? '' : 's'}, so the denominator is ${D}.`];
        return ask(r, { q: `Write ${s} as a fraction.`, a: raw(x, D), why: `There ${k === 1 ? 'is 1 decimal place' : `are ${k} decimal places`}, so it is ${PL[k]}: ${raw(x, D)}.` },
          [W(k + 1), k === 3 && W(2), k === 1 ? ['used-the-digit-as-denominator', raw(1, x), `${raw(1, x)} means 1 out of ${x}. ${s} is ${x} tenths.`] : p < q && gcd(p, q) === 1 && ['used-both-digits', raw(p, q), `${s} does not mean ${p} over ${q}. The digits after the point make the numerator.`]]);
      },
      'mixed-number': (r) => {
        const w = r.int(1, 9), x = notTen(r, 12, 98), g = gcd(x, 100); if (g === 1) return null; const s = `${w}.${x}`, a = w + simp(x, 100), p = Math.floor(x / 10), q = x % 10;
        return ask(r, { q: `Write ${s} as a mixed number in its simplest form.`, form: true, a, why: `Keep the ${w}. ${n(x / 100)} = ${raw(x, 100)} = ${simp(x, 100)}, so ${s} = ${a}.` },
          [['left-out-the-whole-number', simp(x, 100), `This is only ${n(x / 100)}. The whole number ${w} must stay in front.`], ['used-thousandths', w + simp(x, 1000), `This comes from ${raw(x, 1000)}. There are 2 decimal places, so use hundredths.`], p < q && gcd(p, q) === 1 && ['used-both-digits', w + raw(p, q), `${n(x / 100)} does not mean ${p} over ${q}. It is ${x} hundredths.`]]);
      },
      'biggest-divider': (r) => {
        const x = notTen(r, 12, 96), g = gcd(x, 100); if (g < 4) return null;
        const small = [2, 5].filter((k) => g % k === 0 && k < g), onlyTop = [3, 6, 7, 8, 9, 12, 15, 16, 35].filter((k) => x % k === 0 && 100 % k && k > g), onlyBot = [10, 20, 25, 50].filter((k) => x % k && k > g);
        return ask(r, { q: `${n(x / 100)} = ${raw(x, 100)}\nWhat is the biggest number that divides both ${x} and 100 exactly?`, a: String(g), why: `${x} ÷ ${g} = ${x / g} and 100 ÷ ${g} = ${100 / g}, so ${n(x / 100)} = ${simp(x, 100)}.` },
          [small.length && ['not-the-biggest', String(r.pick(small)), 'This divides both numbers, but a bigger number does too.'], onlyTop.length && ['only-divides-the-top', String(onlyTop[0]), `This divides ${x}, but it does not divide 100 exactly.`], onlyBot.length && ['only-divides-the-bottom', String(onlyBot[0]), `This divides 100, but it does not divide ${x} exactly.`]]);
      },
      'three-decimal-places': (r) => {
        const x = r.pick([12, 14, 15, 16, 18, 24, 25, 26, 28, 32, 34, 35, 36, 38, 45, 46, 48, 56, 58, 65, 75, 85]), g = gcd(x, 1000), s = th(x), p = Math.floor(x / 10), q = x % 10, half = [2, 5].find((k) => g % k === 0 && k < g);
        const easy = [['used-hundredths', simp(x, 100), `This is ${th(x * 10)}. ${s} has 3 decimal places, so start with ${raw(x, 1000)}.`], p < q && gcd(p, q) === 1 && ['used-both-digits', raw(p, q), `${s} does not mean ${p} over ${q}. It is ${x} thousandths.`]].filter(Boolean);
        return { q: `Write ${s} as a fraction in its simplest form.`, form: true, a: simp(x, 1000), x: [r.pick(easy), half ? ['not-finished', raw(x / half, 1000 / half), `This is equal to ${s}, but you can still divide the top and bottom.`] : ['not-simplified', raw(x, 1000), `This is equal to ${s}, but you can still divide the top and bottom.`]], why: `${s} = ${raw(x, 1000)}. Divide the top and bottom by ${g}: ${simp(x, 1000)}.` };
      },
    },
    spot: {
      'wrong-denominator': (r) => {
        const x = r.pick([11, 13, 17, 19, 21, 23, 27, 29, 31, 37, 39, 41, 43, 47, 49, 51, 53]), w = r.chance(0.4) ? r.int(1, 9) : 0, W = w || '', s = `${w}.0${x}`;
        return { q: `Write ${s} as a ${w ? 'mixed number' : 'fraction'}.`, lines: [maybe(r, `The numerator is ${x}`), [`${s} has 2 decimal places`], 'So the denominator is 100', `Answer: ${W}${raw(x, 100)}`], got: `${W}${raw(x, 100)}`, a: `${W}${raw(x, 1000)}`,
          why: `Count the 0 too. There are 3 digits after the point: 0, ${Math.floor(x / 10)} and ${x % 10}.`, fix: [`${s} has 3 decimal places`, `So the denominator is 1000: ${W}${raw(x, 1000)}`] };
      },
      'one-over-the-digit': (r) => {
        const x = r.pick([2, 3, 4, 5, 6, 7, 8, 9]), w = r.int(1, 9), g = gcd(x, 10), a = w + simp(x, 10); if (x === 5) return null;
        return { q: `Write ${w}.${x} as a mixed number${g > 1 ? ' in its simplest form' : ''}.`, lines: [maybe(r, `The whole number is ${w}`), [`0.${x} = ${raw(1, x)}`], `${w}.${x} = ${w}${raw(1, x)}`].map((l, i) => (i === 2 ? `Answer: ${w}${raw(1, x)}` : l)), got: `${w}${raw(1, x)}`, a,
          why: `The ${x} is in the tenths column, so 0.${x} is ${x} tenths.`, fix: [`0.${x} = ${raw(x, 10)}${g > 1 ? ' = ' + simp(x, 10) : ''}`, `Answer: ${a}`] };
      },
      'only-divided-the-top': (r) => {
        const x = notTen(r, 12, 98), g = gcd(x, 100); if (g < 2 || x / g < 3) return null; const t = x / g;
        return { q: `Write ${n(x / 100)} as a fraction in its simplest form.`, lines: [`${n(x / 100)} = ${raw(x, 100)}`, maybe(r, `${x} ÷ ${g} = ${t}`), [`${raw(x, 100)} = ${raw(t, 100)}`], `Answer: ${simp(t, 100)}`], got: simp(t, 100), a: simp(x, 100),
          why: `Only the top was divided by ${g}. Divide the bottom by ${g} too, or the fraction changes size.`, fix: [`${raw(x, 100)} = ${simp(x, 100)}`, `Answer: ${simp(x, 100)}`] };
      },
      'left-out-the-whole-number': (r) => {
        const w = r.int(1, 9), x = notTen(r, 12, 98), g = gcd(x, 100); if (g < 2) return null; const s = `${w}.${x}`;
        return { q: `Write ${s} as a mixed number in its simplest form.`, lines: [`${n(x / 100)} = ${raw(x, 100)}`, `${raw(x, 100)} = ${simp(x, 100)}`, [`So ${s} = ${simp(x, 100)}`]], got: simp(x, 100), a: w + simp(x, 100),
          why: `${simp(x, 100)} is only ${n(x / 100)}. The whole number ${w} is missing.`, fix: [`${n(x / 100)} = ${simp(x, 100)}`, `So ${s} = ${w}${simp(x, 100)}`] };
      },
      'stopped-too-soon': (r) => {
        const x = r.pick([12, 16, 24, 28, 32, 36, 44, 48, 52, 56, 64, 68, 72, 76, 84, 88, 92, 96]), h = x / 2;
        return { q: `Write ${n(x / 100)} as a fraction in its simplest form.`, lines: [`${n(x / 100)} = ${raw(x, 100)}`, `${raw(x, 100)} = ${raw(h, 50)}`, [`No number bigger than 1 divides ${h} and 50`], `Simplest form: ${raw(h, 50)}`], got: raw(h, 50), a: simp(x, 100), form: true,
          why: `${h} and 50 are both even, so you can divide by 2 again.`, fix: [`${raw(h, 50)} = ${raw(h / 2, 25)}`, `Simplest form: ${simp(x, 100)}`] };
      },
    },
  });

  /* ===================== 5.06.04 Rounding decimals ===================== */
  /* here numbers are whole numbers of hundredths */
  const hu = (v) => (v / 100).toFixed(2), one = (v) => (v / 10).toFixed(1);
  play('5.06.04', {
    quick: {
      'nearest-whole-number': (r) => {
        const w = r.int(2, 40), t = r.int(1, 8), h = r.int(1, 9), v = w * 100 + t * 10 + h, a = Math.round(v / 100), up = a > w, dp1 = Math.round(v / 10);
        return ask(r, { q: `Round ${hu(v)} to the nearest whole number.`, a: String(a), why: `The tenths digit is ${t}, so round ${up ? 'up' : 'down'}.` },
          [t === 4 && h >= 5 ? ['rounded-twice', String(w + 1), `This rounds to ${one(dp1)} first, then rounds again. Look only at the tenths digit of ${hu(v)}: it is 4.`] : [up ? 'did-not-round-up' : 'rounded-up', String(up ? w : w + 1), `The tenths digit is ${t}, so round ${up ? 'up' : 'down'}.`], ['rounded-to-1-dp', one(dp1), 'This is rounded to 1 decimal place, not to a whole number.'], up && ['rounded-to-the-nearest-ten', String(Math.round(v / 1000) * 10), 'This is rounded to the nearest 10, not to the nearest whole number.']]);
      },
      'one-decimal-place': (r) => {
        const w = r.int(2, 40), t = r.int(1, 8), h = r.int(1, 9), v = w * 100 + t * 10 + h, up = h >= 5, a = w * 10 + t + (up ? 1 : 0);
        return ask(r, { q: `Round ${hu(v)} to 1 decimal place.`, a: one(a), why: `The hundredths digit is ${h}, so round ${up ? 'up' : 'down'}.` },
          [[up ? 'did-not-round-up' : 'rounded-up', one(up ? a - 1 : a + 1), `The hundredths digit is ${h}, so round ${up ? 'up' : 'down'}.`], !up && ['took-1-off', one(a - 1), `Rounding down means that the tenths digit stays the same. It does not go down to ${t - 1}.`], ['rounded-to-a-whole-number', String(Math.round(v / 100)), 'This is rounded to the nearest whole number.'], up && ['went-up-by-2', one(a + 1), `Rounding up means ${t} tenths go up to ${t + 1} tenths, not ${t + 2}.`]]);
      },
      'nine-tenths': (r) => {
        const w = r.int(2, 30), h = r.int(5, 9), v = w * 100 + 90 + h;
        return ask(r, { q: `Round ${hu(v)} to 1 decimal place.`, form: true, a: one((w + 1) * 10), why: `9 tenths round up to 10 tenths, which is 1 whole. Keep the zero to show 1 decimal place: ${w + 1}.0` },
          [['left-out-the-zero', String(w + 1), 'This is the right size, but 1 decimal place means one digit after the point.'], ['did-not-round-up', one(w * 10 + 9), `The hundredths digit is ${h}, so round up.`], ['wrote-10-tenths', `${w}.10`, `10 tenths make 1 whole, so the ${w} goes up to ${w + 1}.`]]);
      },
      'which-rounds-to': (r) => {
        const w = r.int(1, 20), t = r.int(1, 8), c = w * 100 + t * 10, hi = r.chance(0.5), a = hi ? c + r.int(1, 4) : c - r.int(1, 5);
        const W = (v) => ['rounds-to-something-else', hu(v), `The hundredths digit is ${v % 10}, so this rounds to ${one(Math.round(v / 10))}.`];
        return ask(r, { q: `Which number rounds to ${one(c / 10)} to 1 decimal place?`, a: hu(a), why: `The hundredths digit is ${a % 10}, so ${hu(a)} rounds ${hi ? 'down' : 'up'} to ${one(c / 10)}.` }, [W(c + 5), W(c + r.int(6, 9)), W(c - 6), W(c - r.int(7, 9))]);
      },
      'smallest-or-largest': (r) => {
        const w = r.int(2, 19), t = r.int(1, 8), c = w * 100 + t * 10, big = r.chance(0.5), T = one(c / 10);
        return ask(r, { q: `A number with 2 decimal places rounds to ${T} to 1 decimal place. What is the ${big ? 'largest' : 'smallest'} it could be?`, a: hu(big ? c + 4 : c - 5), why: big ? `${hu(c + 4)} rounds down to ${T}, but ${hu(c + 5)} rounds up.` : `${hu(c - 5)} rounds up to ${T}, but ${hu(c - 6)} rounds down.` },
          big ? [['5-rounds-up', hu(c + 5), `${hu(c + 5)} rounds up to ${one(c / 10 + 1)}.`], ['kept-the-tenths-digit', hu(c + 9), `${hu(c + 9)} rounds up to ${one(c / 10 + 1)}.`], ['not-the-largest', hu(c), `This rounds to ${T}, but there are larger numbers that do too.`]]
            : [['rounds-down', hu(c - 6), `${hu(c - 6)} rounds down to ${one(c / 10 - 1)}.`], ['not-the-smallest', hu(c), `This rounds to ${T}, but there are smaller numbers that do too.`], ['not-the-smallest', hu(c - 4), `This rounds to ${T}, but ${hu(c - 5)} does too, and it is smaller.`]]);
      },
    },
    spot: {
      'looked-at-the-wrong-digit': (r) => {
        const w = r.int(2, 40), low = r.chance(0.5), t = low ? r.int(1, 4) : r.int(5, 8), h = low ? r.int(5, 9) : r.int(1, 4), v = w * 100 + t * 10 + h, T = w * 10 + t;
        return { q: `Round ${hu(v)} to 1 decimal place.`, lines: [[`The digit that decides is the tenths digit, ${t}`], low ? '4 or less, so round down' : '5 or more, so round up', `${hu(v)} ≈ ${one(low ? T : T + 1)}`], got: one(low ? T : T + 1), a: one(low ? T + 1 : T),
          why: 'For 1 decimal place, look at the next digit after the tenths. That is the hundredths digit.', fix: [`The hundredths digit is ${h}, so round ${low ? 'up' : 'down'}`, `${hu(v)} ≈ ${one(low ? T + 1 : T)}`] };
      },
      'rounded-twice': (r) => {
        const w = r.int(2, 40), h = r.int(5, 9), v = w * 100 + 40 + h;
        return { q: `Round ${hu(v)} to the nearest whole number.`, lines: [`To 1 decimal place, ${hu(v)} ≈ ${w}.5`, maybe(r, `${w}.5 rounds up to ${w + 1}`), [`So ${hu(v)} is nearer to ${w + 1} than to ${w}`], `Answer: ${w + 1}`], got: String(w + 1), a: String(w),
          why: `Do not round twice. ${hu(v)} is less than ${w}.5, so it is nearer to ${w}.`, fix: ['The tenths digit is 4, so round down', `Answer: ${w}`] };
      },
      'took-1-off': (r) => {
        const w = r.int(2, 40), t = r.int(2, 9), h = r.int(1, 4), v = w * 100 + t * 10 + h;
        return { q: `Round ${hu(v)} to 1 decimal place.`, lines: [`The hundredths digit is ${h}`, maybe(r, '4 or less, so round down'), [`${t} tenths go down to ${some(t - 1, 'tenths')}`], `${hu(v)} ≈ ${one(w * 10 + t - 1)}`], got: one(w * 10 + t - 1), a: one(w * 10 + t),
          why: 'Rounding down means that the tenths digit stays the same.', fix: [`${t} tenths stay as ${t} tenths`, `${hu(v)} ≈ ${one(w * 10 + t)}`] };
      },
      '5-rounded-down': (r) => {
        const w = r.int(2, 40), t = r.int(1, 8), whole = r.chance(0.5), h = r.int(1, 9), v = whole ? w * 100 + 50 + h : w * 100 + t * 10 + 5, got = whole ? String(w) : one(w * 10 + t), a = whole ? String(w + 1) : one(w * 10 + t + 1);
        return { q: `Round ${hu(v)} to ${whole ? 'the nearest whole number' : '1 decimal place'}.`, lines: [`The ${whole ? 'tenths' : 'hundredths'} digit is 5`, ['A 5 rounds down'], `${hu(v)} ≈ ${got}`], got, a, why: '5 or more rounds up. Only 4 or less rounds down.', fix: ['5 or more, so round up', `${hu(v)} ≈ ${a}`] };
      },
      'wrote-10-tenths': (r) => {
        const w = r.int(2, 30), h = r.int(5, 9), v = w * 100 + 90 + h;
        return { q: `Round ${hu(v)} to 1 decimal place.`, lines: [`The hundredths digit is ${h}, so round up`, maybe(r, '9 tenths go up to 10 tenths'), [`${w} and 10 tenths is ${w}.10`], `${hu(v)} ≈ ${w}.10`], got: `${w}.10`, a: `${w + 1}.0`,
          why: `10 tenths make 1 whole. ${w}.10 is only ${w} and 1 tenth.`, fix: [`${w} and 10 tenths is ${w + 1}`, `${hu(v)} ≈ ${w + 1}.0`] };
      },
      'largest-number': (r) => {
        const w = r.int(2, 19), t = r.int(1, 8), c = w * 100 + t * 10, T = one(c / 10);
        return { q: `A number with 2 decimal places rounds to ${T} to 1 decimal place. Find the largest it could be.`, lines: [maybe(r, `${hu(c + 1)} rounds to ${T}`), [`${hu(c + 9)} rounds to ${T}`], `${hu(c + 10)} does not round to ${T}`, `Largest: ${hu(c + 9)}`], got: hu(c + 9), a: hu(c + 4),
          why: `In ${hu(c + 9)} the hundredths digit is 9, so it rounds up to ${one(c / 10 + 1)}.`, fix: [`${hu(c + 5)} rounds up, but ${hu(c + 4)} rounds down to ${T}`, `Largest: ${hu(c + 4)}`] };
      },
    },
  });

  /* ===================== 5.06.05 Adding and subtracting decimals ===================== */
  const dps = (v) => (v % 1000 === 0 ? 0 : v % 100 === 0 ? 1 : v % 10 === 0 ? 2 : 3);
  play('5.06.05', {
    quick: {
      'add-two': (r) => {
        const [w1, t] = digits(r, 2), w2 = r.int(1, 9), a = (w1 * 10 + t) * 100, h = notTen(r, 11, 98), b = (w2 * 100 + h) * 10, t2 = Math.floor(h / 10), carry = t + t2 > 9;
        return ask(r, { q: `Calculate ${th(a)} + ${th(b)}`, a: th(a + b), why: `Line up the points: ${fx(a, 2)} + ${fx(b, 2)} = ${th(a + b)}.` },
          [['added-the-ends-separately', n(Number(`${w1 + w2}.${t + h}`)), `${th(a - w1 * 1000)} is ${t * 10} hundredths, not ${t} hundredths. Write it as ${fx(a - w1 * 1000, 2)}.`], carry && ['forgot-to-carry', th(a + b - 1000), `${t} + ${t2} = ${t + t2} tenths. That makes 1 more unit.`], ['lined-up-the-last-digits', n((a / 100 + b / 10) / 100), `The last digits were lined up, so ${th(a)} was used as ${n(a / 10000)}. Line up the decimal points: ${fx(a, 2)} + ${fx(b, 2)}.`], !carry && ['carried-too-much', th(a + b + 1000), `There are ${t} + ${t2} = ${t + t2} tenths. That is less than 10, so there is nothing to carry.`]]);
      },
      'add-three': (r) => {
        const a = notTen(r, 101, 199) * 100, b = notTen(r, 101, 599) * 10, c = r.int(2, 9), u = Math.floor(a / 100) % 10 + Math.floor(b / 100) % 10;
        return ask(r, { q: `Calculate ${th(a)} + ${th(b)} + ${th(c)}`, a: th(a + b + c), why: `Fill the gaps with zeros: ${fx(a, 3)} + ${fx(b, 3)} + ${fx(c, 3)} = ${th(a + b + c)}.` },
          [['used-hundredths', th(a + b + c * 10), `This adds ${th(c * 10)}. The ${c} in ${th(c)} is in the thousandths column.`], ['used-tenths', th(a + b + c * 100), `This adds ${th(c * 100)}. The ${c} in ${th(c)} is in the thousandths column.`], u > 9 && ['forgot-to-carry', th(a + b + c - 1000), 'The tenths add up to 10 or more. That makes 1 more unit.']]);
      },
      'take-from-a-whole-number': (r) => {
        const W = r.int(5, 15) * 1000, s = r.int(1, W / 1000 - 2) * 1000 + notTen(r, 11, 89) * 10, a = W - s, frac = s % 1000;
        return ask(r, { q: `Calculate ${th(W)} − ${th(s)}`, a: th(a), why: `Write zeros first: ${fx(W, 2)} − ${fx(s, 2)} = ${th(a)}.` },
          [['did-not-exchange', th(W - s + 2 * frac), `This keeps ${th(frac)} after the point. Exchange first: ${fx(W, 2)} − ${fx(s, 2)}.`], ['1-too-many', th(a + 1000), `You exchanged 1 unit, so the units go down by 1. Check: ${th(a + 1000)} + ${th(s)} = ${th(W + 1000)}.`], ['one-tenth-too-many', th(a + 100), `The tenths go down by 1 after the exchange. Check: ${th(a + 100)} + ${th(s)} = ${th(W + 100)}.`], a > 1000 && ['took-off-1-too-many', th(a - 1000), `Only exchange 1 unit. Check: ${th(a - 1000)} + ${th(s)} = ${th(W - 1000)}.`]]);
      },
      'take-away': (r) => {
        const [t, s, u] = digits(r, 3), w1 = r.int(4, 9), w2 = r.int(1, w1 - 2), A = w1 * 1000 + t * 100, B = w2 * 1000 + s * 100 + u * 10, a = A - B, big = t > s;
        return ask(r, { q: `Calculate ${th(A)} − ${th(B)}`, a: th(a), why: `Write ${th(A)} as ${fx(A, 2)}: ${fx(A, 2)} − ${fx(B, 2)} = ${th(a)}.` },
          [big ? ['brought-the-digit-down', th((w1 - w2) * 1000 + (t - s) * 100 + u * 10), `The hundredths are 0 − ${u}, not ${u} − 0. Exchange 1 tenth for 10 hundredths.`] : ['took-the-smaller-from-the-bigger', th((w1 - w2) * 1000 + (s - t) * 100 + u * 10), `The tenths are ${t} − ${s}, not ${s} − ${t}. Exchange 1 unit for 10 tenths.`], a <= 1000 || r.chance(0.5) ? ['one-tenth-too-many', th(a + 100), `The tenths go down by 1 after the exchange. Check: ${th(a + 100)} + ${th(B)} = ${th(A + 100)}.`] : ['took-off-1-too-many', th(a - 1000), `The units are 1 too small. Check: ${th(a - 1000)} + ${th(B)} = ${th(A - 1000)}.`]]);
      },
      'missing-number': (r) => {
        const k = r.int(1, 5) * 1000 + r.int(1, 9) * 100, c = r.int(6, 9) * 1000 + notTen(r, 11, 98) * 10, minus = r.chance(0.5), a = minus ? c + k : c - k;
        const bad = minus ? c - k : c + k;
        return ask(r, { q: minus ? `☐ − ${th(k)} = ${th(c)}\nWhat is the missing number?` : `☐ + ${th(k)} = ${th(c)}\nWhat is the missing number?`, a: th(a), why: `Use the inverse: ${th(c)} ${minus ? '+' : '−'} ${th(k)} = ${th(a)}.` },
          [['did-not-use-the-inverse', th(bad), `Check: ${th(bad)} ${minus ? '−' : '+'} ${th(k)} is not ${th(c)}. Use the inverse.`], ['lined-up-the-last-digits', th(minus ? c + k / 10 : c - k / 10), `The last digits were lined up. ${th(k)} = ${fx(k, 2)}, so line up the decimal points.`], ['lost-a-unit', th(a - 1000), `The units are 1 too small. Check: ${th(a - 1000)} ${minus ? '−' : '+'} ${th(k)} = ${th(c - 1000)}.`]]);
      },
    },
    spot: {
      'zeros-in-the-wrong-place': (r) => {
        const w1 = r.int(1, 9), t = r.int(2, 9), a = w1 * 1000 + t * 100, bad = w1 * 1000 + t * 10, b = r.int(1, 9) * 1000 + notTen(r, 11, 98) * 10, first = r.chance(0.5), S = (x) => (first ? `${fx(x, 2)} + ${fx(b, 2)}` : `${fx(b, 2)} + ${fx(x, 2)}`);
        return { q: `Calculate ${first ? `${th(a)} + ${th(b)}` : `${th(b)} + ${th(a)}`}`, lines: [maybe(r, 'Give both numbers 2 decimal places'), [`${th(a)} = ${fx(bad, 2)}`], `${S(bad)} = ${fx(b + bad, 2)}`, `Answer: ${th(b + bad)}`], got: th(b + bad), a: th(a + b),
          why: `The ${t} is in the tenths column and must stay there. Put the zero on the end.`, fix: [`${th(a)} = ${fx(a, 2)}`, `${S(a)} = ${fx(a + b, 2)}`, `Answer: ${th(a + b)}`] };
      },
      'brought-the-digit-down': (r) => {
        const s = r.int(1, 7), t = r.int(s + 1, 9), u = r.int(1, 9), w2 = r.int(1, 5), w1 = r.int(w2 + 1, 9), A = w1 * 1000 + t * 100, B = w2 * 1000 + s * 100 + u * 10, bad = (w1 - w2) * 1000 + (t - s) * 100 + u * 10;
        return { q: `Calculate ${th(A)} − ${th(B)}`, lines: [`${fx(A, 2)} − ${fx(B, 2)}`, [`Hundredths: 0 − ${u} = ${u}`], `Tenths: ${t} − ${s} = ${t - s}`, `Units: ${w1} − ${w2} = ${w1 - w2}`, `Answer: ${th(bad)}`], got: th(bad), a: th(A - B),
          why: `${u} − 0 is ${u}, but 0 − ${u} is not. Exchange 1 tenth for 10 hundredths.`, fix: [`Hundredths: 10 − ${u} = ${10 - u}`, `Tenths: ${t - 1} − ${s} = ${t - 1 - s}`, `Answer: ${th(A - B)}`] };
      },
      'lost-a-unit': (r) => {
        const t = r.int(3, 9), s = r.int(11 - t, 9), w1 = r.int(1, 7), w2 = r.int(1, 7), h = r.int(1, 9), a = w1 * 1000 + t * 100, b = w2 * 1000 + s * 100 + h * 10;
        return { q: `Calculate ${th(a)} + ${th(b)}`, lines: [maybe(r, `Units: ${w1} + ${w2} = ${w1 + w2}`), `Tenths: ${t} + ${s} = ${t + s}`, [`${t + s} tenths = ${th((t + s - 10) * 100)}`], `${w1 + w2} + ${th((t + s - 10) * 100)} + ${th(h * 10)} = ${th(a + b - 1000)}`], got: th(a + b - 1000), a: th(a + b),
          why: `10 tenths make 1 unit, so ${t + s} tenths is ${th((t + s) * 100)}. The 1 must be carried.`, fix: [`${t + s} tenths = ${th((t + s) * 100)}`, `${w1 + w2} + ${th((t + s) * 100)} + ${th(h * 10)} = ${th(a + b)}`] };
      },
      'added-the-ends-separately': (r) => {
        const w1 = r.int(1, 9), w2 = r.int(1, 9), t = r.int(2, 9), h = notTen(r, 11, 89), bad = h + t; if (bad % 10 === 0) return null; const a = w1 * 1000 + t * 100, b = w2 * 1000 + h * 10, L = [`${w1} + ${w2} = ${w1 + w2}`, [`${th(t * 100)} + ${th(h * 10)} = ${th(bad * 10)}`]];
        return { q: `Calculate ${th(a)} + ${th(b)}`, lines: [...(r.chance(0.5) ? L : L.slice().reverse()), `${w1 + w2} + ${th(bad * 10)} = ${th((w1 + w2) * 1000 + bad * 10)}`], got: th((w1 + w2) * 1000 + bad * 10), a: th(a + b),
          why: `This adds ${t} hundredths. ${th(t * 100)} is ${t * 10} hundredths, so write it as ${fx(t * 100, 2)}.`, fix: [`${fx(t * 100, 2)} + ${th(h * 10)} = ${th(t * 100 + h * 10)}`, `${w1 + w2} + ${th(t * 100 + h * 10)} = ${th(a + b)}`] };
      },
      'did-not-exchange': (r) => {
        const W = r.int(5, 15), w = r.int(1, W - 2), f = notTen(r, 11, 89), bad = 1000 - f * 10 + 100; if (bad % 1000 === 0) return null; const left = W - w; if (f < 20) return null;
        return { q: `Calculate ${W} − ${w}.${f}`, lines: [maybe(r, `${w}.${f} = ${w} + 0.${f}`), `${W} − ${w} = ${left}`, [`${left} − 0.${f} = ${th((left - 1) * 1000 + bad)}`], `Answer: ${th((left - 1) * 1000 + bad)}`], got: th((left - 1) * 1000 + bad), a: th(left * 1000 - f * 10),
          why: `Check with the inverse: ${th((left - 1) * 1000 + bad)} + 0.${f} = ${th(left * 1000 + 100)}, not ${left}. The answer is one tenth too big.`, fix: [`${left}.00 − 0.${f} = ${th(left * 1000 - f * 10)}`, `Answer: ${th(left * 1000 - f * 10)}`] };
      },
      'wrong-inverse': (r) => {
        const k = r.int(1, 4) * 1000 + r.int(1, 9) * 100, c = r.int(5, 9) * 1000 + notTen(r, 11, 98) * 10, minus = r.chance(0.5), a = minus ? c + k : c - k, bad = minus ? c - k : c + k;
        return { q: `Find the missing number.\n☐ ${minus ? '−' : '+'} ${th(k)} = ${th(c)}`, lines: [[`☐ = ${th(c)} ${minus ? '−' : '+'} ${th(k)}`], `${fx(c, 2)} ${minus ? '−' : '+'} ${fx(k, 2)} = ${fx(bad, 2)}`, `☐ = ${th(bad)}`], got: th(bad), a: th(a),
          why: `The inverse of ${minus ? 'subtracting' : 'adding'} is ${minus ? 'adding' : 'subtracting'}. ${minus ? 'The missing number must be the biggest one' : `The missing number must be less than ${th(c)}`}.`, fix: [`☐ = ${th(c)} ${minus ? '+' : '−'} ${th(k)}`, `☐ = ${th(a)}`] };
      },
    },
  });

  /* ===================== 5.06.06 Solving decimal problems ===================== */
  const UNITS = [['kg', 'g', 'grams'], ['litres', 'ml', 'millilitres'], ['km', 'm', 'metres']];
  const both = (r) => r.pick([
    { u: 0, q: (a, g) => `A recipe uses ${a} kg of flour and ${g} g of sugar. What is the total mass in kg?` },
    { u: 0, q: (a, g) => `A box holds ${a} kg of apples and ${g} g of grapes. What is the total mass of the fruit in kg?` },
    { u: 1, q: (a, g) => `A bowl has ${a} litres of juice in it. ${g} ml of water is added. How much is in the bowl now, in litres?` },
    { u: 2, q: (a, g) => `A path is ${a} km long. It is made ${g} m longer. How long is it now, in km?` }]);
  const jumpTable = (names, js) => ({ w: 90, h: 24, alt: `A table of long jumps. ${names.map((m, i) => `${m} ${th(js[i])} m`).join(', ')}.`, draw: (d) => {
    const x0 = 1, c0 = 22, cw = 16.5, y0 = 2, rh = 9.5, W = c0 + 4 * cw;
    for (let i = 0; i < 3; i++) d.line(x0, y0 + i * rh, x0 + W, y0 + i * rh, { w: 0.35 });
    for (const x of [0, c0, c0 + cw, c0 + 2 * cw, c0 + 3 * cw, W]) d.line(x0 + x, y0, x0 + x, y0 + 2 * rh, { w: 0.35 });
    d.text('Name', x0 + c0 / 2, y0 + rh / 2, { size: 8, bold: true }); d.text('Jump (m)', x0 + c0 / 2, y0 + 1.5 * rh, { size: 8, bold: true });
    names.forEach((m, i) => { const x = x0 + c0 + (i + 0.5) * cw; d.text(m, x, y0 + rh / 2, { size: 8 }); d.text(th(js[i]), x, y0 + 1.5 * rh, { size: 8 }); });
  } });
  /** four jumps in thousandths of a metre. The longest has only 1 decimal place; the decoy has more digits */
  const jumps = (r) => {
    const t = r.int(1, 8), top = 3000 + t * 100, decoy = top - r.int(1, 9) * 10, low = 2000 + notTen(r, 41, 98) * 10, mid = r.int(low / 10 + 5, decoy / 10 - 5) * 10;
    return { names: r.shuffle(['Amara', 'Ben', 'Chloe', 'Dev', 'Ella', 'Finn']).slice(0, 4), js: r.shuffle([top, decoy, low, mid]), top, decoy, low, mid };
  };
  play('5.06.06', {
    quick: {
      'different-units': (r) => {
        const c = both(r), [U, u] = UNITS[c.u], small = r.chance(0.5), a = r.int(110, 390) * 10, g = small ? r.pick([15, 25, 35, 45, 55, 65, 75, 85, 95]) : notTen(r, 105, 895); if (a % 100 === 0) return null;
        const S = (v) => `${th(v)} ${U}`;
        return ask(r, { q: c.q(th(a), g), a: S(a + g), why: `${g} ${u} = ${th(g)} ${U}. Then ${fx(a, 3)} + ${fx(g, 3)} = ${fx(a + g, 3)}.` },
          [r.pick([['divided-by-100', S(a + g * 10), `This uses ${g} ${u} = ${th(g * 10)} ${U}. Divide by 1000, not by 100.`], small && ['divided-by-10', S(a + g * 100), `This uses ${g} ${u} = ${th(g * 100)} ${U}. Divide by 1000, not by 10.`]].filter(Boolean)), ['subtracted', S(a - g), `This subtracts the ${g} ${u}. It must be added.`]]);
      },
      'how-much-is-left': (r) => {
        const A = r.int(16, 39) * 100, B = r.int(1, Math.floor(A / 1000) - (A % 1000 > 100 ? 0 : 1)) * 1000 * (r.chance(0.5) ? 1 : 0) + notTen(r, 111, 895); if (A - B < 200 || A % 1000 === 0) return null;
        const [q, u] = r.pick([[(x, y) => `A jug holds ${x} litres of juice. ${y} litres are poured out. How much is left?`, 'litres'], [(x, y) => `A bag holds ${x} kg of rice. ${y} kg is used. How much is left?`, 'kg'], [(x, y) => `A ribbon is ${x} m long. ${y} m is cut off. How much is left?`, 'm']]), S = (v) => `${th(v)} ${u}`;
        const a = A - B, d = B % 100;
        return ask(r, { q: q(th(A), th(B)), a: S(a), why: `Left over means subtract: ${fx(A, 3)} − ${fx(B, 3)} = ${th(a)}.` },
          [['added', S(A + B), 'This adds the two amounts. To find what is left, subtract.'], ['did-not-exchange', S(a + 100 - (100 - d) + d), `The last digits of ${th(B)} were copied down. Write ${th(A)} as ${fx(A, 3)} and exchange.`], ['one-tenth-too-many', S(a + 100), `The tenths go down by 1 after the exchange. Check: ${th(a + 100)} + ${th(B)} = ${th(A + 100)}.`], a > 1000 && ['1-too-few', S(a - 1000), `The units are 1 too small. Check: ${th(a - 1000)} + ${th(B)} = ${th(A - 1000)}.`]]);
      },
      'change': (r) => {
        const p1 = notTen(r, 105, 495), p2 = notTen(r, 105, 495), note = p1 + p2 < 1000 && r.chance(0.8) ? 1000 : 2000, nm = r.name(), [i1, i2] = r.shuffle(['book', 'pen', 'toy', 'sandwich', 'magazine', 'puzzle']), T = p1 + p2, a = note - T; if (a < 50) return null;
        return ask(r, { q: `${nm} buys a ${i1} for ${money(p1)} and a ${i2} for ${money(p2)}, and pays with a £${note / 100} note. How much change does ${nm} get?`, a: money(a), why: `Total: ${money(p1)} + ${money(p2)} = ${money(T)}. Change: ${money(note)} − ${money(T)} = ${money(a)}.` },
          [['gave-the-total', money(T), `This is what ${nm} spends. Subtract it from ${money(note)}.`], ['only-took-off-one', money(note - p1), `This is the change for the ${i1} only. Subtract the ${i2} too.`], ['£1-too-much', money(a + 100), `Check: ${money(a + 100)} + ${money(T)} = ${money(note + 100)}. That is £1 too much.`]]);
      },
      'how-much-more': (r) => {
        const a = notTen(r, 101, 299) * 10, b = r.int(3, 19) * 100, T = (Math.ceil((a + b) / 1000) + r.int(0, 2)) * 1000, left = T - a - b; if (left < 150 || left % 1000 === 0 || b % 1000 === 0) return null;
        const [q, u] = r.pick([[(x, y, z) => `Two parcels weigh ${x} kg and ${y} kg. How much more is needed to make ${z} kg?`, 'kg'], [(x, y, z) => `A tank holds ${z} litres. ${x} litres and then ${y} litres are poured in. How much more is needed to fill it?`, 'litres'], [(x, y, z) => `A walk is ${z} km long. Zoe walks ${x} km, stops, and then walks ${y} km. How much further is it to the end?`, 'km']]), S = (v) => `${th(v)} ${u}`;
        return ask(r, { q: q(th(a), th(b), T / 1000), a: S(left), why: `Total: ${fx(a, 2)} + ${fx(b, 2)} = ${th(a + b)}. Then ${T / 1000} − ${th(a + b)} = ${th(left)}.` },
          [['gave-the-total', S(a + b), `This is the total so far. Subtract it from ${T / 1000}.`], ['only-took-off-one', S(T - a), `This only takes off ${th(a)}. Take off ${th(b)} too.`], ['1-too-many', S(left + 1000), `Check: ${th(left + 1000)} + ${th(a + b)} = ${th(T + 1000)}. That is 1 too many.`], left > 1000 && ['1-too-few', S(left - 1000), `Check: ${th(left - 1000)} + ${th(a + b)} = ${th(T - 1000)}. That is 1 too few.`]]);
      },
      'longest-and-shortest': (r) => {
        const J = jumps(r), S = (v) => `${th(v)} m`; if (new Set(J.js).size < 4) return null; const a = J.top - J.low, fl = Math.abs(J.js[3] - J.js[0]);
        return ask(r, { q: 'What is the difference between the longest jump and the shortest jump?', diagram: jumpTable(J.names, J.js), a: S(a), why: `Longest ${fx(J.top, 2)}, shortest ${fx(J.low, 2)}: ${fx(J.top, 2)} − ${fx(J.low, 2)} = ${th(a)}.` },
          [['more-digits-is-longer', S(J.decoy - J.low), `${th(J.decoy)} has more digits than ${th(J.top)}, but ${fx(J.top, 2)} is longer.`], fl !== a && ['first-and-last', S(fl), 'This is the difference between the first and the last jump in the table.'], ['1-too-many', S(a + 1000), `Check: ${th(a + 1000)} + ${th(J.low)} = ${th(J.top + 1000)}. That is 1 too many.`]]);
      },
    },
    spot: {
      'wrong-unit-change': (r) => {
        const c = both(r), [U, u] = UNITS[c.u], a = notTen(r, 110, 290) * 10, g = notTen(r, 105, 895);
        return { q: c.q(th(a), g), lines: [maybe(r, `Use ${U} for both amounts`), [`${g} ${u} = ${th(g * 10)} ${U}`], `${th(a)} + ${th(g * 10)} = ${th(a + g * 10)}`, `Total: ${th(a + g * 10)} ${U}`], got: `${th(a + g * 10)} ${U}`, a: `${th(a + g)} ${U}`,
          why: `1 ${U.replace('litres', 'litre')} = 1000 ${u}, so divide by 1000, not by 100.`, fix: [`${g} ${u} = ${th(g)} ${U}`, `${fx(a, 3)} + ${fx(g, 3)} = ${fx(a + g, 3)}`, `Total: ${th(a + g)} ${U}`] };
      },
      'wrong-operation': (r) => {
        const [x, y] = [r.int(21, 39) * 100, notTen(r, 110, 199) * 10], [A, B] = r.shuffle(['Amara', 'Ben', 'Chloe', 'Dev', 'Ella', 'Finn']);
        const c = r.pick([[`${A} runs ${th(x)} km. ${B} runs ${th(y)} km. How much further does ${A} run than ${B}?`, 'km'], [`${A} has ${th(x)} m of string. ${B} has ${th(y)} m. How much more string does ${A} have?`, 'm'], [`A big bag of rice weighs ${th(x)} kg. A small bag weighs ${th(y)} kg. How much heavier is the big bag?`, 'kg']]), [q, u] = c; if (x % 1000 === 0) return null;
        return { q, lines: [[`Difference = ${th(x)} + ${th(y)}`], maybe(r, `${th(x)} = ${fx(x, 2)}`), `${fx(x, 2)} + ${fx(y, 2)} = ${fx(x + y, 2)}`, `Answer: ${th(x + y)} ${u}`], got: `${th(x + y)} ${u}`, a: `${th(x - y)} ${u}`,
          why: 'To find a difference, subtract. The answer cannot be bigger than both amounts.', fix: [`Difference = ${fx(x, 2)} − ${fx(y, 2)}`, `Answer: ${th(x - y)} ${u}`] };
      },
      'gave-the-total': (r) => {
        const p1 = notTen(r, 105, 475), p2 = notTen(r, 105, 475), T = p1 + p2, nm = r.name(), [i1, i2] = r.shuffle(['book', 'pen', 'toy', 'sandwich', 'magazine', 'puzzle']);
        return { q: `${nm} buys a ${i1} for ${money(p1)} and a ${i2} for ${money(p2)}, and pays with a £10 note. How much change does ${nm} get?`, lines: [`${money(p1)} + ${money(p2)} = ${money(T)}`, maybe(r, `${nm} spends ${money(T)}`), [`The change is ${money(T)}`]], got: money(T), a: money(1000 - T),
          why: `${money(T)} is what ${nm} spends. The change is what is left from the £10.`, fix: [`£10.00 − ${money(T)} = ${money(1000 - T)}`, `The change is ${money(1000 - T)}`] };
      },
      'change-too-big': (r) => {
        const p1 = notTen(r, 105, 475), p2 = notTen(r, 105, 475), T = p1 + p2, a = 1000 - T, bad = a + (r.chance(0.5) ? 100 : 10), nm = r.name(); if (T % 100 < 11 || T % 10 === 0) return null;
        return { q: `${nm} buys two gifts for ${money(p1)} and ${money(p2)}, and pays with a £10 note. How much change does ${nm} get?`, lines: [`Total: ${money(p1)} + ${money(p2)} = ${money(T)}`, [`£10.00 − ${money(T)} = ${money(bad)}`], `Change: ${money(bad)}`], got: money(bad), a: money(a),
          why: `Check with the inverse: ${money(bad)} + ${money(T)} = ${money(bad + T)}, not £10.00.`, fix: [`£10.00 − ${money(T)} = ${money(a)}`, `Change: ${money(a)}`] };
      },
      'wrong-longest': (r) => {
        const J = jumps(r); if (new Set(J.js).size < 4) return null; const L = [`The shortest jump is ${th(J.low)} m`, [`The longest jump is ${th(J.decoy)} m`]], a = J.top - J.low, bad = J.decoy - J.low;
        return { q: 'Find the difference between the longest jump and the shortest jump.', diagram: jumpTable(J.names, J.js), lines: [...(r.chance(0.5) ? L : L.slice().reverse()), `${th(J.decoy)} − ${th(J.low)} = ${th(bad)}`, `Difference: ${th(bad)} m`], got: `${th(bad)} m`, a: `${th(a)} m`,
          why: `${th(J.top)} m is longer. Write it as ${fx(J.top, 2)} and compare with ${th(J.decoy)}.`, fix: [`The longest jump is ${th(J.top)} m`, `${fx(J.top, 2)} − ${th(J.low)} = ${th(a)}`, `Difference: ${th(a)} m`] };
      },
    },
  });

  /* ===================== 5.06.07 Rounding answers sensibly ===================== */
  const NEED = [{ k: [4, 5], q: (N, k) => `${N} children are going to a party. Each car holds ${k} children. How many cars are needed?`, u: 'cars', one: 'car' }, { k: [6, 7, 8], q: (N, k) => `${N} people are going to the airport. Each taxi holds ${k} people. How many taxis are needed?`, u: 'taxis', one: 'taxi' }, { k: [3, 4, 6], q: (N, k) => `${N} campers sleep in tents. Each tent holds ${k} people. How many tents are needed?`, u: 'tents', one: 'tent' }, { k: [4, 6, 10], q: (N, k) => `A baker puts ${N} cakes into boxes. Each box holds ${k} cakes. How many boxes are needed for all the cakes?`, u: 'boxes', one: 'box' }];
  const FULL = [{ k: [6, 10], q: (N, k) => `There are ${N} eggs. Each box holds ${k} eggs. How many boxes can be filled?`, u: 'boxes', one: 'box', t: 'egg' }, { k: [5, 8, 10], q: (N, k) => `There are ${N} pencils. Each pack has ${k} pencils in it. How many full packs can be made?`, u: 'packs', one: 'pack', t: 'pencil' }, { k: [4, 5, 6], q: (N, k) => `There are ${N} balloons. Each bunch has ${k} balloons. How many full bunches can be made?`, u: 'bunches', one: 'bunch', t: 'balloon' }];
  const split = (r, c) => { const k = r.pick(c.k), q = r.int(3, 9), m = r.int(1, k - 1); return { k, q, m, N: k * q + m }; };
  play('5.06.07', {
    quick: {
      'how-many-are-needed': (r) => {
        const c = r.pick(NEED), { k, q, m, N } = split(r, c), exact = r.chance(0.2), M = exact ? k * q : N, a = exact ? q : q + 1, D = 1000 * N / k;
        if (exact) return { q: c.q(M, k), a: String(q), x: [['added-one-anyway', String(q + 1), `${k} × ${q} = ${M}, so none are left over. No extra ${c.one} is needed.`], ['one-too-few', String(q - 1), `${k} × ${q - 1} = ${k * (q - 1)}, which is less than ${M}.`]], why: `${M} ÷ ${k} = ${q} exactly.` };
        return ask(r, { q: c.q(N, k), a: String(a), why: `${N} ÷ ${k} = ${q} r ${m}. The ${m} left over need${m === 1 ? 's' : ''} one more ${c.one}.` },
          [['rounded-down', String(q), `${q} ${c.u} hold ${k * q}, so ${m} would be left over.`], ['gave-the-remainder', m !== a && m !== q && String(m), `${m} is the remainder, not the number of ${c.u}.`], Number.isInteger(D / 10) && ['did-not-round', th(D), `You cannot have ${th(D)} ${c.u}. Think about what happens to the ones left over.`], ['added-2', String(q + 2), `This is more than you need. ${q + 1} ${c.u} hold ${k * (q + 1)}.`]].filter((o) => o && o[1]));
      },
      'how-many-are-full': (r) => {
        const c = r.pick(FULL), { k, q, m, N } = split(r, c), D = 1000 * N / k;
        return ask(r, { q: c.q(N, k), a: String(q), why: `${N} ÷ ${k} = ${q} r ${m}. The ${m} left over ${m === 1 ? 'does' : 'do'} not fill a ${c.one}.` },
          [['rounded-up', String(q + 1), `${q + 1} full ${c.u} would need ${k * (q + 1)} ${c.t}s.`], m !== q && ['gave-the-remainder', String(m), `${m} is the remainder. That is how many ${c.t}s are left over.`], Number.isInteger(D / 10) && ['did-not-round', th(D), `A part of a ${c.one} is not full. Round down.`]]);
      },
      'share-money': (r) => {
        const k = r.pick([4, 5]), X = r.int(6, 24); if (X % k === 0) return null; const p = X * 100 / k, w = Math.floor(X / k), m = X % k, f = p % 100;
        return ask(r, { q: `£${X} is shared equally between ${k} children. How much does each child get?`, form: true, a: money(p), why: `${X} ÷ ${k} = ${n(p / 100)}. Money needs 2 decimal places: ${money(p)}.` },
          [['remainder-as-pence', money(w * 100 + m * 10), `${X} ÷ ${k} = ${w} r ${m}. The remainder £${m} must be shared too.`], f % 10 === 0 ? ['one-decimal-place', `£${n(p / 100)}`, 'This is the right size, but money needs 2 decimal places.'] : ['rounded-to-the-pound', `£${Math.round(p / 100)}.00`, 'This is rounded to the nearest pound. There is no need to round here.'], f % 10 === 0 && ['zero-in-the-wrong-place', money(w * 100 + f / 10), `${n(p / 100)} has ${f / 10} tenths of a pound. That is ${f}p, not ${f / 10}p.`]]);
      },
      'equal-pieces': (r) => {
        const down = r.chance(0.5); let L, k, e;
        if (!down && r.chance(0.5)) { k = 4; L = r.int(2, 14) * 2 + 1; e = L * 25; } else { k = 10; L = r.int(11, 39) + (down ? r.int(1, 4) : r.int(6, 9)) / 10; e = Math.round(L * 10); }
        const h = e % 10, t = Math.floor(e / 10), a = Math.round(e / 10); if (t % 10 === 9) return null; const thing = r.pick(['rope', 'ribbon', 'plank', 'wire']), S = (v) => `${v} m`;
        return ask(r, { q: `${/^(8|11|18)/.test(n(L)) ? 'An' : 'A'} ${n(L)} m ${thing} is cut into ${k} equal pieces. How long is each piece, to 1 decimal place?`, a: S(one(a)), why: `${n(L)} ÷ ${k} = ${hu(e)}. The hundredths digit is ${h}, so round ${h >= 5 ? 'up' : 'down'}.` },
          [['rounded-the-wrong-way', S(one(h >= 5 ? t : t + 1)), `The hundredths digit of ${hu(e)} is ${h}, so round ${h >= 5 ? 'up' : 'down'}.`], ['did-not-round', S(hu(e)), 'This is the full answer. The question asks for 1 decimal place.'], ['rounded-to-a-whole-number', S(String(Math.round(e / 100))), 'This is rounded to the nearest metre, not to 1 decimal place.']]);
      },
      'nearest-penny': (r) => {
        const p = r.int(105, 1995), d = r.int(1, 9), v = p * 10 + d, up = d >= 5, a = up ? p + 1 : p; if (p % 10 === 0 || p % 10 === 9 || p % 100 > 90 || p % 100 < 11) return null;
        return ask(r, { q: `A calculator shows ${fx(v, 3)} for an answer in pounds. What is this to the nearest penny?`, a: money(a), why: `The 3rd digit after the point is ${d}, so round ${up ? 'up' : 'down'}.` },
          [['rounded-the-wrong-way', money(up ? p : p + 1), `The 3rd digit after the point is ${d}, so round ${up ? 'up' : 'down'}.`], ['nearest-10p', money(Math.round(v / 100) * 10), 'This is rounded to the nearest 10p, not to the nearest penny.'], ['nearest-pound', money(Math.round(v / 1000) * 100), 'This is rounded to the nearest pound, not to the nearest penny.']]);
      },
    },
    spot: {
      'left-some-behind': (r) => {
        const c = r.pick(NEED), { k, q, m, N } = split(r, c);
        return { q: c.q(N, k), lines: [maybe(r, `1 ${c.one} holds ${k}`), `${N} ÷ ${k} = ${q} r ${m}`, maybe(r, `${q} × ${k} = ${q * k}`), [`${q} ${c.u} are enough for all ${N}`], `Answer: ${q} ${c.u}`], got: `${q} ${c.u}`, a: `${q + 1} ${c.u}`,
          why: `${q} ${c.u} hold only ${q * k}. The ${m} left over need${m === 1 ? 's' : ''} one more ${c.one}.`, fix: [`${q} ${c.u} hold ${q * k}, so ${m} would be left over`, `Round up: ${q + 1} ${c.u}`] };
      },
      'counted-a-part-box': (r) => {
        const c = r.pick(FULL), { k, q, m, N } = split(r, c);
        return { q: c.q(N, k), lines: [maybe(r, `A full ${c.one} has ${k} ${c.t}s`), `${N} ÷ ${k} = ${q} r ${m}`, maybe(r, `${m} ${c.t}${m === 1 ? ' is' : 's are'} left over`), [`The last ${m} ${m === 1 ? 'fills' : 'fill'} one more ${c.one}`], `Answer: ${q + 1}`], got: String(q + 1), a: String(q),
          why: `A full ${c.one} needs ${k} ${c.t}s. There ${m === 1 ? 'is' : 'are'} only ${m} left.`, fix: [`${m} ${m === 1 ? 'is' : 'are'} not enough to fill a ${c.one}`, `Round down: ${q}`] };
      },
      'remainder-as-a-decimal': (r) => {
        const k = r.pick([4, 5]), w = r.int(1, 6), m = r.int(1, k - 1), X = k * w + m, p = X * 100 / k; if (p === w * 100 + m * 10) return null;
        return { q: `£${X} is shared equally between ${k} children. How much does each child get?`, lines: [`${X} ÷ ${k} = ${w} r ${m}`, [`${w} r ${m} = ${w}.${m}`], `Each child gets ${money(w * 100 + m * 10)}`], got: money(w * 100 + m * 10), a: money(p),
          why: `The remainder £${m} must be shared too. £${m} ÷ ${k} = ${money(m * 100 / k)}.`, fix: [`${X} ÷ ${k} = ${n(p / 100)}`, `Each child gets ${money(p)}`] };
      },
      'wrong-pence': (r) => {
        const k = r.pick([2, 5, 5]), X = r.int(6, 30); if (X % k === 0) return null; const p = X * 100 / k, f = p % 100 / 10, w = Math.floor(X / k);
        return { q: `£${X} is shared equally between ${k} children. How much does each child get?`, lines: [`${X} ÷ ${k} = ${n(p / 100)}`, [`£${n(p / 100)} is £${w} and ${f}p`], `Each child gets ${money(w * 100 + f)}`], got: money(w * 100 + f), a: money(p),
          why: `The ${f} is in the tenths column. A tenth of a pound is 10p, so it means ${f * 10}p.`, fix: [`£${n(p / 100)} is £${w} and ${f * 10}p`, `Each child gets ${money(p)}`] };
      },
      'rounded-too-soon': (r) => {
        const x = r.int(11, 49) * 10 + r.int(1, 4), y = r.int(11, 49) * 10 + r.int(1, 4), X = Math.floor(x / 10), Y = Math.floor(y / 10); if ((x % 10) + (y % 10) < 5) return null; const a = Math.round((x + y) / 10); if ((X + Y) % 10 === 0 || a % 10 === 0) return null;
        const u = r.pick([['Two planks are', 'm'], ['Two parcels weigh', 'kg']]);
        return { q: `${u[0]} ${hu(x)} ${u[1]} and ${hu(y)} ${u[1]}${u[1] === 'm' ? ' long' : ''}. What is the total, to 1 decimal place?`, lines: [maybe(r, `${hu(x)} ≈ ${one(X)} and ${hu(y)} ≈ ${one(Y)}`), [`${hu(x)} + ${hu(y)} = ${one(X)} + ${one(Y)}`], `Total: ${one(X + Y)} ${u[1]}`], got: `${one(X + Y)} ${u[1]}`, a: `${one(a)} ${u[1]}`,
          why: 'Add the exact numbers first. Round only at the end.', fix: [`${hu(x)} + ${hu(y)} = ${hu(x + y)}`, `Total: ${one(a)} ${u[1]}`] };
      },
      '5-rounded-down': (r) => {
        const X = r.int(4, 30) * 2 + 1, p = Math.floor(X * 100 / 8), v = X * 125; if (p % 10 === 9) return null;
        return { q: `8 friends share a bill of £${X} equally. How much is each share, to the nearest penny?`, lines: [`${X} ÷ 8 = ${fx(v, 3)}`, maybe(r, 'The 3rd digit after the point is 5'), [`${fx(v, 3)} rounds down to ${hu(p)}`], `Each share is ${money(p)}`], got: money(p), a: money(p + 1),
          why: '5 or more rounds up.', fix: [`${fx(v, 3)} rounds up to ${hu(p + 1)}`, `Each share is ${money(p + 1)}`] };
      },
    },
  });

  /* ===================== 5.06.08 Reading decimal scales ===================== */
  /** horizontal scale: gaps of `step` thousandths from S, a label every `every` gaps. arrows: [[gap index, name]] */
  const scale = (S, step, gaps, every, arrows) => {
    const w = gaps >= 16 ? 90 : 72, labels = []; for (let i = 0; i <= gaps; i += every) labels.push(th(S + i * step));
    return { w, h: 25, alt: `A number line with labels ${labels.join(', ')}. There ${every === 2 ? 'is 1 small mark' : `are ${every - 1} small marks`} between each pair of labels.${arrows.map(([, m]) => ` An arrow${m ? ' ' + m : ''} points to one of the marks.`).join('')}`, draw: (d) => {
      const x0 = 8, len = w - 16, y = 14, dx = len / gaps;
      d.line(x0, y, x0 + len, y, { w: 0.4 });
      for (let i = 0; i <= gaps; i++) { const big = i % every === 0, x = x0 + i * dx; d.line(x, y, x, y + (big ? 3.8 : 2.2), { w: big ? 0.45 : 0.3 }); if (big) d.text(th(S + i * step), x, y + 7, { size: 8 }); }
      for (const [at, m] of arrows) { const x = x0 + at * dx; d.poly([[x, y - 0.8], [x - 1.4, y - 3.8], [x + 1.4, y - 3.8]], { fill: [20, 24, 33] }); d.line(x, y - 3.8, x, y - 7.3, { w: 0.4 }); if (m) d.text(m, x, y - 10, { size: 8.5, bold: true }); }
    } };
  };
  const SC = [[1000, 5], [1000, 4], [1000, 2], [100, 10], [500, 5], [200, 4], [1000, 10], [200, 5], [100, 5], [100, 4]];
  const startFor = (r, D) => (D >= 1000 ? r.int(0, 6) * 1000 : D >= 500 ? r.int(0, 8) * 500 : r.int(1, 40) * D);
  /** a scale with one arrow. b: label before the arrow, m: gaps past it */
  const scene = (r, list = SC) => { const [D, g] = r.pick(list), st = D / g, S = startFor(r, D), i = r.int(0, 1), m = r.int(1, g - 1), b = S + i * D; return { D, g, st, S, i, m, b, v: b + m * st, p: i * g + m, N: 2 * g }; };
  const DIV = ({ D, g, st }) => `${th(D)} ÷ ${g} = ${th(st)}`;
  play('5.06.08', {
    quick: {
      'read-the-arrow': (r) => {
        const s = scene(r), { D, g, st, m, b, v } = s, inR = (x) => x > b && x < b + D && x !== v; const guess = D >= 500 ? 100 : 10;
        return askSide(r, { q: 'What reading does the arrow show?', diagram: scale(s.S, st, s.N, g, [[s.p, '']]), a: th(v), why: `Each gap is ${DIV(s)}. The arrow is ${some(m, 'gaps')} past ${th(b)}: ${th(b)} + ${th(m * st)} = ${th(v)}.` },
          [st !== guess && inR(b + m * guess) && ['guessed-the-step', th(b + m * guess), `This counts each gap as ${th(guess)}. Work it out: ${DIV(s)}.`], inR(v + st) && ['one-gap-too-many', th(v + st), `The arrow is ${some(m, 'gaps')} past ${th(b)}, not ${m + 1}. Do not count the label as 1.`], inR(v - st) && ['one-gap-too-few', th(v - st), `The arrow is ${some(m, 'gaps')} past ${th(b)}, not ${m - 1}.`], inR(b + (g - m) * st) && ['counted-from-the-other-side', th(b + (g - m) * st), `The arrow is ${some(g - m, 'gaps')} before ${th(b + D)}. Count on from ${th(b)} instead.`]]);
      },
      'one-gap': (r) => {
        const s = scene(r), { D, g, st } = s;
        return askSide(r, { q: 'What is each small gap worth on this scale?', diagram: scale(s.S, st, s.N, g, []), a: th(st), why: `The labels go up by ${th(D)}. There are ${g} gaps between them: ${DIV(s)}.` },
          [st !== 100 && D > 100 && ['guessed-0.1', '0.1', `Do not guess. The labels go up by ${th(D)} and there are ${g} gaps between them.`], st !== 10 && D <= 200 && ['guessed-0.01', '0.01', `Do not guess. The labels go up by ${th(D)} and there are ${g} gaps between them.`], ['gave-the-label-step', th(D), `${th(D)} is the difference between two labels. Divide it by the ${g} gaps between them.`], g === 5 && ['counted-the-marks', th(D / 4), 'There are 4 small marks between two labels, but they make 5 gaps.'], D % (2 * g) === 0 && ['counted-both-sections', th(D / (2 * g)), `This uses all ${2 * g} gaps. Only count the gaps between two labels that are next to each other.`]]);
      },
      'which-arrow': (r) => {
        const s = scene(r, SC.filter((c) => c[1] > 2)), { g, st, p, m, N, v } = s, o = g === 10 ? 2 : 1, all = r.shuffle([p - o, p + o, s.i ? p - g : p + g, s.i * g + g - m]).filter((k, i, A) => k > 0 && k < N && k % g && Math.abs(k - p) >= o && A.indexOf(k) === i), pair = [all[0], all.find((k) => Math.abs(k - all[0]) >= o)];
        if (pair.some((k) => k === undefined)) return null; const at = [p, ...pair].sort((x, y) => x - y), L = (k) => 'PQR'[at.indexOf(k)], val = (k) => s.S + k * st;
        return { q: `Which arrow points to ${th(v)}?`, diagram: scale(s.S, st, N, g, at.map((k) => [k, L(k)])), a: L(p), x: pair.map((k) => [Math.abs(k - p) === g ? 'counted-from-the-wrong-label' : Math.abs(k - p) === o && o === 1 ? 'one-gap-out' : 'miscounted-the-gaps', L(k), `${L(k)} points to ${th(val(k))}. Each gap is ${DIV(s)}.`]), why: `Each gap is ${DIV(s)}. ${th(v)} is ${some(m, 'gaps')} past ${th(s.b)}.` };
      },
      'difference': (r) => {
        const s = scene(r, SC.filter((c) => c[1] > 2 && c[1] < 10)), { D, g, st, N } = s, free = []; for (let i = 1; i < N; i++) if (i % g) free.push(i);
        const [p, q] = r.shuffle(free).slice(0, 2).sort((x, y) => x - y), k = q - p; if (k < 2) return null; const guess = D >= 500 ? 100 : 10;
        return askSide(r, { q: 'What is the difference between the readings at A and B?', diagram: scale(s.S, st, N, g, [[p, 'A'], [q, 'B']]), a: th(k * st), why: `Each gap is ${DIV(s)}. From A to B is ${k} gaps: ${k} × ${th(st)} = ${th(k * st)}.` },
          [st !== guess && ['guessed-the-step', th(k * guess), `This counts each gap as ${th(guess)}. Work it out: ${DIV(s)}.`], ['counted-marks', th((k + 1) * st), `There are ${k} gaps from A to B. Count the gaps, not the marks.`], k > 2 && ['one-gap-too-few', th((k - 1) * st), `Count the gaps again. There are ${k} from A to B.`], g === 5 && ['counted-the-marks-for-one-gap', th(k * D / 4), `This uses ${th(D)} ÷ 4 = ${th(D / 4)} for each gap. There are 4 small marks between two labels, but they make 5 gaps.`]]);
      },
    },
    spot: {
      'counted-the-marks': (r) => {
        const s = scene(r, [[1000, 5], [200, 5], [100, 5], [2000, 5]]), { D, st, b, m } = s, bad = D / 4; if (bad % 1 || m * bad >= D) return null;
        return { q: 'What reading does the arrow show?', diagram: scale(s.S, st, s.N, 5, [[s.p, '']]), lines: [maybe(r, `The labels go up by ${th(D)}`), ['There are 4 gaps between two labels'], `Each gap is ${th(D)} ÷ 4 = ${th(bad)}`, `${th(b)} + ${m} × ${th(bad)} = ${th(b + m * bad)}`], got: th(b + m * bad), a: th(s.v),
          why: 'There are 4 small marks, but they make 5 gaps.', fix: [`There are 5 gaps: ${th(D)} ÷ 5 = ${th(st)}`, `${th(b)} + ${m} × ${th(st)} = ${th(s.v)}`] };
      },
      'guessed-the-step': (r) => {
        const s = scene(r, [[1000, 5], [1000, 4], [200, 4], [200, 5], [100, 4], [100, 5]]), { D, g, st, b, m } = s, bad = D >= 1000 ? 100 : 10; if (st === bad || m * bad >= D) return null;
        return { q: 'What reading does the arrow show?', diagram: scale(s.S, st, s.N, g, [[s.p, '']]), lines: [...(r.chance(0.5) ? [`The arrow is ${some(m, 'gaps')} past ${th(b)}`, [`Each gap is ${th(bad)}`]] : [[`Each gap is ${th(bad)}`], `The arrow is ${some(m, 'gaps')} past ${th(b)}`]), m > 1 ? `${m} × ${th(bad)} = ${th(m * bad)}` : null, `Reading: ${th(b)} + ${th(m * bad)} = ${th(b + m * bad)}`].filter(Boolean), got: th(b + m * bad), a: th(s.v),
          why: `Work out one gap first. The labels go up by ${th(D)} and there are ${g} gaps between them.`, fix: [`Each gap is ${DIV(s)}`, `Reading: ${th(b)} + ${th(m * st)} = ${th(s.v)}`] };
      },
      'counted-the-label': (r) => {
        const s = scene(r, SC.filter((c) => c[1] > 2)), { g, st, b, m } = s; if (m + 1 >= g) return null; const v = b + (m + 1) * st;
        return { q: 'What reading does the arrow show?', diagram: scale(s.S, st, s.N, g, [[s.p, '']]), lines: [`Each gap is ${DIV(s)}`, [`The arrow is ${m + 1} gaps past ${th(b)}`], `${m + 1} × ${th(st)} = ${th((m + 1) * st)}`, `Reading: ${th(b)} + ${th((m + 1) * st)} = ${th(v)}`], got: th(v), a: th(s.v),
          why: `Do not count the mark at ${th(b)} as 1. Count the gaps after it.`, fix: [`The arrow is ${some(m, 'gaps')} past ${th(b)}`, `Reading: ${th(b)} + ${th(m * st)} = ${th(s.v)}`] };
      },
      'wrong-difference': (r) => {
        const s = scene(r, [[500, 5], [200, 4], [200, 5], [2000, 4], [2000, 5]]), { D, g, st, b, m } = s, bad = D === 200 ? 100 : 1000, B = bad / g; if (m * B >= D) return null;
        return { q: 'What reading does the arrow show?', diagram: scale(s.S, st, s.N, g, [[s.p, '']]), lines: [[`The labels go up by ${th(bad)}`], maybe(r, `There are ${g} gaps between two labels`), `Each gap is ${th(bad)} ÷ ${g} = ${th(B)}`, `${th(b)} + ${m} × ${th(B)} = ${th(b + m * B)}`], got: th(b + m * B), a: th(s.v),
          why: `Look at two labels next to each other: ${th(b)} and ${th(b + D)}. The difference is ${th(D)}.`, fix: [`The labels go up by ${th(D)}, so each gap is ${DIV(s)}`, `${th(b)} + ${m} × ${th(st)} = ${th(s.v)}`] };
      },
    },
  });

  /* ===================== 5.06.09 Multiplying and dividing by 10, 100, 1000 ===================== */
  const val = (m, e) => n(m / 10 ** e);           // m × 10^-e, m whole
  const TEN = [1, 10, 100, 1000, 10000];
  const places = (k) => `${k} place${k === 1 ? '' : 's'}`;
  const CONV = [['kg', 'g', 3, '1 kg = 1000 g'], ['litres', 'ml', 3, '1 litre = 1000 ml'], ['km', 'm', 3, '1 km = 1000 m'], ['m', 'cm', 2, '1 m = 100 cm']];
  play('5.06.09', {
    quick: {
      'multiply': (r) => {
        const m = notTen(r, 11, 99), e = r.int(1, 2), k = r.int(1, 3), x = val(m, e), W = (j) => [j < k ? 'too-few-places' : 'too-many-places', val(m, e - j), `This is ${x} × ${TEN[j]}. For × ${TEN[k]} the digits move ${places(k)}.`];
        return askSide(r, { q: `Calculate ${x} × ${TEN[k]}`, form: true, a: val(m, e - k), why: `× ${TEN[k]}: every digit moves ${places(k)} to the left.` }, [k > 1 && W(k - 1), k < 3 && W(k + 1), ['put-zeros-on-the-end', x + '0'.repeat(k), `This is still equal to ${x}. The digits must move ${places(k)} to the left.`], e + k <= 3 && ['divided', val(m, e + k), `This is ${x} ÷ ${TEN[k]}. Multiplying by ${TEN[k]} makes the number bigger, so the digits move to the left.`]], 0.1);
      },
      'divide': (r) => {
        const m = notTen(r, 11, 99), e = r.int(0, 1), k = r.int(1, 3 - e), x = val(m, e), W = (j) => [j < k ? 'too-few-places' : 'too-many-places', val(m, e + j), `This is ${x} ÷ ${TEN[j]}. For ÷ ${TEN[k]} the digits move ${places(k)}.`];
        return askSide(r, { q: `Calculate ${x} ÷ ${TEN[k]}`, a: val(m, e + k), why: `÷ ${TEN[k]}: every digit moves ${places(k)} to the right.` }, [k > 1 && W(k - 1), e + k < 3 && W(k + 1), ['multiplied', val(m, e - k), `This is ${x} × ${TEN[k]}. Dividing makes the number smaller.`], e === 1 && k < 3 && ['put-zeros-after-the-point', `${Math.floor(m / 10)}.${'0'.repeat(k)}${m % 10}`, `This puts ${k === 1 ? 'a zero' : '2 zeros'} after the point, but the ${Math.floor(m / 10)} has not moved. For ÷ ${TEN[k]} every digit moves ${places(k)} to the right.`]], 0.1);
      },
      'missing-number': (r) => {
        const m = notTen(r, 11, 99), times = r.chance(0.5), e = times ? 0 : r.int(1, 2), k = r.int(times ? 2 : 1, 3), c = val(m, e), s = times ? 1 : -1, V = (j) => val(m, e + s * j), op = times ? '÷' : '×';
        return askSide(r, { q: `☐ ${times ? '×' : '÷'} ${TEN[k]} = ${c}\nWhat is the missing number?`, a: V(k), why: `Use the inverse: ${c} ${op} ${TEN[k]} = ${V(k)}.` },
          [(times || e + k <= 3) && ['did-not-use-the-inverse', V(-k), `This is ${c} ${times ? '×' : '÷'} ${TEN[k]}. Use the inverse: ${c} ${op} ${TEN[k]}.`], k > 1 && ['too-few-places', V(k - 1), `This is ${c} ${op} ${TEN[k - 1]}. The digits must move ${places(k)}.`], k < 3 && ['too-many-places', V(k + 1), `This is ${c} ${op} ${TEN[k + 1]}. The digits must move only ${places(k)}.`], !times && ['put-zeros-on-the-end', c + '0'.repeat(k), `This is still equal to ${c}. For × ${TEN[k]} the digits move ${places(k)} to the left.`]]);
      },
      'change-the-unit': (r) => {
        const [B, s, k, fact] = r.pick(CONV), down = r.chance(0.5), m = k === 2 ? r.pick([notTen(r, 105, 995), notTen(r, 11, 99)]) : r.pick([notTen(r, 1005, 9995), notTen(r, 105, 995), notTen(r, 11, 99), ...(down ? [] : [notTen(r, 105, 995) * 10, notTen(r, 11, 99) * 10])]), e = down ? r.int(1, k) : 0;
        const x = val(m, e), V = (j) => val(m, down ? e - j : j), u = down ? s : B, op = down ? '×' : '÷', W = (j) => ['wrong-number-of-places', `${V(j)} ${u}`, `This is ${x} ${op} ${TEN[j]}. ${fact}, so ${down ? 'multiply' : 'divide'} by ${TEN[k]}.`]; if (m / 10 ** e < 1 || (down && m / 10 ** e > 60)) return null;
        return askSide(r, { q: `Write ${x} ${down ? B : s} in ${u}.`, a: `${V(k)} ${u}`, why: `${fact}. ${x} ${op} ${TEN[k]} = ${V(k)}.` }, [W(k - 1), (down || k < 3 || m % 10 === 0) && W(k + 1), k === 3 && W(1), down && e + k <= 3 && ['wrong-direction', `${val(m, e + k)} ${u}`, `This is ${x} ÷ ${TEN[k]}. ${fact}, so multiply by ${TEN[k]}.`]]);
      },
      'which-sum': (r) => {
        const m = notTen(r, 11, 99), times = r.chance(0.5), k = r.int(1, 3), e = times ? r.int(1, 2) : r.int(0, 3 - k), x = val(m, e), y = val(m, times ? e - k : e + k), o = times ? '×' : '÷', i = times ? '÷' : '×', j = r.pick([1, 2, 3].filter((t) => t !== k));
        return { q: `What goes in the box?\n${x}  ☐  =  ${y}`, a: `${o} ${TEN[k]}`, x: [['wrong-number-of-places', `${o} ${TEN[j]}`, `${x} ${o} ${TEN[j]} = ${val(m, times ? e - j : e + j)}. Count how many places the digits move.`], ['wrong-direction', `${i} ${TEN[k]}`, `${i} ${TEN[k]} makes the number ${times ? 'smaller' : 'bigger'}, but ${y} is ${times ? 'bigger' : 'smaller'} than ${x}.`]], why: `The digits move ${places(k)} to the ${times ? 'left' : 'right'}, so it is ${o} ${TEN[k]}.` };
      },
      'two-steps': (r) => {
        const m = notTen(r, 11, 99), a = r.int(1, 3), b = r.int(1, 3), e = r.int(0, 1); if (a === b || e + b - a > 3) return null; const x = val(m, e), y = val(m, e - a), net = b - a;
        return ask(r, { q: `Start with ${x}. Multiply by ${TEN[a]}, then divide by ${TEN[b]}. What is the answer?`, a: val(m, e + net), why: `${x} × ${TEN[a]} = ${y}, then ${y} ÷ ${TEN[b]} = ${val(m, e + net)}.` },
          [['only-the-first-step', y, `This is ${x} × ${TEN[a]}. Now divide by ${TEN[b]}.`], ['mixed-up-the-steps', val(m, e - net), `This multiplies by ${TEN[b]} and divides by ${TEN[a]}. It should be the other way round.`], ['thought-it-goes-back', x, `× ${TEN[a]} and ÷ ${TEN[b]} do not undo each other, because the numbers are different.`]]);
      },
    },
    spot: {
      'put-zeros-on-the-end': (r) => {
        const m = notTen(r, 11, 99), k = r.int(1, 3), x = val(m, 1), z = x + '0'.repeat(k);
        return { q: `Calculate ${x} × ${TEN[k]}`, form: true, lines: [maybe(r, `${TEN[k]} has ${k} zero${k === 1 ? '' : 's'}`), [`${x} × ${TEN[k]} = ${z}`], `Answer: ${z}`], got: z, a: val(m, 1 - k),
          why: `${z} is equal to ${x}. Zeros on the end of a decimal do not change its value.`, fix: [`The digits move ${places(k)} to the left`, `Answer: ${val(m, 1 - k)}`] };
      },
      'wrong-number-of-places': (r) => {
        const m = notTen(r, 11, 99), times = r.chance(0.4), k = r.int(2, 3), e = times ? r.int(1, 2) : 0, x = val(m, e), bad = k - 1, V = (j) => val(m, times ? e - j : e + j), dir = times ? 'left' : 'right';
        return { q: `Calculate ${x} ${times ? '×' : '÷'} ${TEN[k]}`, lines: [maybe(r, `The digits move to the ${dir}`), [`${TEN[k]} has ${k} zeros, so they move ${places(bad)}`], `Answer: ${V(bad)}`], got: V(bad), a: V(k),
          why: `${k} zeros means ${places(k)}. ${V(bad)} is ${x} ${times ? '×' : '÷'} ${TEN[bad]}.`, fix: [`The digits move ${places(k)} to the ${dir}`, `Answer: ${V(k)}`] };
      },
      'left-out-a-zero': (r) => {
        const m = notTen(r, 11, 99), t = Math.floor(m / 10), u = m % 10;
        return { q: `Calculate ${m} ÷ 1000`, lines: ['The digits move 3 places to the right', maybe(r, `${m} is ${some(t, 'tens')} and ${some(u, 'units')}`), [`${some(t, 'tens')} become${t === 1 ? 's' : ''} ${some(t, 'tenths')}`], `Answer: ${val(m, 2)}`], got: val(m, 2), a: val(m, 3),
          why: 'From tens, 3 places right is units, tenths, hundredths. The tenths column is empty, so it needs a 0.', fix: [`${some(t, 'tens')} become${t === 1 ? 's' : ''} ${some(t, 'hundredths')}`, `Answer: ${val(m, 3)}`] };
      },
      'wrong-direction': (r) => {
        const m = notTen(r, 11, 99), k = r.int(1, 2), e = r.int(0, 1), x = val(m, e);
        return { q: `Calculate ${x} ÷ ${TEN[k]}`, lines: [maybe(r, `${TEN[k]} has ${k} zero${k === 1 ? '' : 's'}`), [`÷ ${TEN[k]} moves the digits ${places(k)} to the left`], `Answer: ${val(m, e - k)}`], got: val(m, e - k), a: val(m, e + k),
          why: `Dividing by ${TEN[k]} makes a number smaller, so the digits move to the right.`, fix: [`The digits move ${places(k)} to the right`, `Answer: ${val(m, e + k)}`] };
      },
      'no-inverse': (r) => {
        const m = notTen(r, 11, 99), k = r.int(1, 2), times = r.chance(0.6), e = times ? 0 : 1, c = val(m, e), V = (s) => val(m, e + s * k), o = times ? '×' : '÷', i = times ? '÷' : '×', s = times ? 1 : -1;
        return { q: `Find the missing number.\n☐ ${o} ${TEN[k]} = ${c}`, lines: [[`☐ = ${c} ${o} ${TEN[k]}`], maybe(r, `The digits move ${places(k)} to the ${times ? 'left' : 'right'}`), `☐ = ${V(-s)}`], got: V(-s), a: V(s),
          why: `The inverse of ${o} ${TEN[k]} is ${i} ${TEN[k]}.`, fix: [`☐ = ${c} ${i} ${TEN[k]}`, `☐ = ${V(s)}`] };
      },
      'wrong-unit-fact': (r) => {
        const [B, s, k, fact] = r.pick(CONV), m = notTen(r, 105, 895), x = val(m, 2), bad = k === 3 ? 2 : 3, one = B === 'litres' ? 'litre' : B;
        return { q: `Write ${x} ${B} in ${s}.`, lines: [[`1 ${one} = ${TEN[bad]} ${s}`], maybe(r, `So multiply by ${TEN[bad]}`), `${x} × ${TEN[bad]} = ${val(m, 2 - bad)}`, `Answer: ${val(m, 2 - bad)} ${s}`], got: `${val(m, 2 - bad)} ${s}`, a: `${val(m, 2 - k)} ${s}`, why: `${fact}.`, fix: [fact, `${x} × ${TEN[k]} = ${val(m, 2 - k)}`, `Answer: ${val(m, 2 - k)} ${s}`] };
      },
    },
  });

  /* ===================== 5.06.10 Understanding percentages ===================== */
  const pcd = (k) => n(k / 100);
  /** hundred square with k squares shaded */
  const hundred = (k) => ({ w: 42, h: 40, alt: 'A large square made of 100 small squares, in 10 rows of 10. Some of the small squares are shaded.', draw: (d) => {
    const x0 = 2, y0 = 1, s = 3.8, fill = [150, 180, 225], rows = Math.floor(k / 10), rem = k % 10, box = (a, b, w, h) => d.poly([[x0 + a * s, y0 + b * s], [x0 + (a + w) * s, y0 + b * s], [x0 + (a + w) * s, y0 + (b + h) * s], [x0 + a * s, y0 + (b + h) * s]], { fill, w: 0.01 });
    if (rows) box(0, 0, 10, rows); if (rem) box(0, rows, rem, 1);
    for (let i = 0; i <= 10; i++) { const w = i % 10 ? 0.2 : 0.45; d.line(x0 + i * s, y0, x0 + i * s, y0 + 10 * s, { w }); d.line(x0, y0 + i * s, x0 + 10 * s, y0 + i * s, { w }); }
  } });
  play('5.06.10', {
    quick: {
      'shaded-as-a-decimal': (r) => {
        const k = r.chance(0.35) ? r.int(2, 9) : notTen(r, 11, 89); if (k === 50) return null;
        return ask(r, { q: 'What decimal of this hundred square is shaded?', diagram: hundred(k), a: pcd(k), why: `${k} out of 100 squares are shaded: ${raw(k, 100)} = ${pcd(k)}.` },
          [k < 10 ? ['used-tenths', n(k / 10), `This is ${k * 10} squares out of 100. Only ${k} are shaded.`] : ['one-zero-too-many', n(k / 1000), `This is ${k} thousandths. Each small square is 1 hundredth.`], ['not-shaded', pcd(100 - k), 'This is the part that is not shaded.'], k > 10 && ['one-row-too-many', k < 89 && pcd(k + 10), `This counts one row too many. There are ${some(Math.floor(k / 10), 'full rows')} and ${k % 10} more.`]].filter((o) => o && o[1]));
      },
      'not-shaded': (r) => {
        const k = notTen(r, 11, 89);
        return ask(r, { q: 'What percentage of this hundred square is **not** shaded?', diagram: hundred(k), a: `${100 - k}%`, why: `${k}% is shaded. 100 − ${k} = ${100 - k}, so ${100 - k}% is not shaded.` },
          [['gave-the-shaded-part', `${k}%`, 'This is the percentage that is shaded.'], ['10-too-many', `${110 - k}%`, `Check: ${110 - k} + ${k} = 110. The two parts must add up to 100%.`], k < 89 && ['10-too-few', `${90 - k}%`, `Check: ${90 - k} + ${k} = 90. The two parts must add up to 100%.`]]);
      },
      'percentage-to-decimal': (r) => {
        const k = r.chance(0.5) ? r.int(1, 9) : notTen(r, 11, 98);
        return ask(r, { q: `Write ${k}% as a decimal.`, a: pcd(k), why: `Per cent means out of 100: ${k} ÷ 100 = ${pcd(k)}.` },
          [['divided-by-10', n(k / 10), `This is ${k * 10}%. Divide by 100, not by 10.`], ['divided-by-1000', n(k / 1000), `This is ${k} ÷ 1000. Divide by 100.`]]);
      },
      'decimal-to-percentage': (r) => {
        const one = r.chance(0.5), k = one ? r.int(1, 9) * 10 : r.int(1, 9);
        return ask(r, { q: `Write ${pcd(k)} as a percentage.`, a: `${k}%`, why: `${pcd(k)} = ${raw(k, 100)} = ${k}%` },
          [one ? ['used-the-digit', `${k / 10}%`, `${k / 10}% is ${pcd(k / 10)}. ${pcd(k)} is ${k} hundredths.`] : ['multiplied-by-1000', `${k * 10}%`, `${k * 10}% is ${pcd(k * 10)}. Multiply by 100 only.`], ['kept-the-decimal', `${pcd(k)}%`, `Multiply by 100 to change a decimal to a percentage. ${pcd(k)} × 100 = ${k}.`], one && ['multiplied-by-1000', k <= 20 && `${k * 10}%`, `${k * 10}% is ${pcd(k * 10)}. Multiply by 100, not by 1000.`]].filter((o) => o && o[1]));
      },
      'percentage-to-fraction': (r) => {
        const k = r.pick([3, 7, 9, 11, 13, 17, 19, 21, 23, 27, 29, 31, 33, 37, 39, 41, 43, 47, 49, 51, 53, 57, 59, 61, 63, 67, 69, 71, 73, 77, 79, 81, 83, 87, 89, 91, 93, 97]), p = Math.floor(k / 10), q = k % 10;
        return ask(r, { q: `Write ${k}% as a fraction.`, a: raw(k, 100), why: `Per cent means out of 100, so ${k}% = ${raw(k, 100)}.` },
          [['percentage-as-denominator', raw(1, k), `${raw(1, k)} means 1 out of ${k}. ${k}% means ${k} out of 100.`], ['out-of-1000', raw(k, 1000), `Per cent means out of 100, not out of 1000.`], k < 10 ? ['out-of-10', raw(k, 10), `${raw(k, 10)} is ${k * 10}%. Per cent means out of 100.`] : p < q && gcd(p, q) === 1 && ['used-both-digits', raw(p, q), `${k}% does not mean ${p} out of ${q}. It means ${k} out of 100.`]]);
      },
      'what-is-left': (r) => {
        const a = r.int(11, 45), t = r.int(1, 4), white = 100 - a - t * 10; if (white < 12 || a % 10 === 0) return null; const [A, B] = r.shuffle(['red', 'blue', 'green']), frac = r.chance(0.5), T = frac ? raw(t, 10) : n(t / 10);
        return ask(r, { q: `A flag is ${a}% ${A} and ${T} ${B}. The rest is white. What percentage is white?`, a: `${white}%`, why: `${T} = ${t * 10}%. Then 100 − ${a} − ${t * 10} = ${white}.` },
          [['used-the-digit', `${100 - a - t}%`, `This uses ${t}% for ${B}. ${T} is ${t * 10}%.`], ['gave-the-coloured-part', white !== a + t * 10 && `${a + t * 10}%`, `This is the ${A} and ${B} parts together.`], ['10-too-many', `${white + 10}%`, `Check: ${white + 10} + ${a} + ${t * 10} = 110. All the parts must add up to 100%.`]].filter((o) => o[1]));
      },
    },
    spot: {
      'out-of-10': (r) => {
        const k = r.int(1, 9);
        return { q: `Write ${k}% as a decimal.`, lines: [[`${k}% = ${raw(k, 10)}`], `${raw(k, 10)} = ${n(k / 10)}`, `Answer: ${n(k / 10)}`], got: n(k / 10), a: pcd(k), why: `Per cent means out of 100, not out of 10. ${n(k / 10)} is ${k * 10}%.`, fix: [`${k}% = ${raw(k, 100)}`, `Answer: ${pcd(k)}`] };
      },
      'tenths-as-hundredths': (r) => {
        const t = r.int(1, 9);
        return { q: `Write ${n(t / 10)} as a percentage.`, lines: [`${n(t / 10)} = ${raw(t, 10)}`, [`${raw(t, 10)} = ${raw(t, 100)}`], `${raw(t, 100)} = ${t}%`, `Answer: ${t}%`], got: `${t}%`, a: `${t * 10}%`, why: 'The bottom was multiplied by 10, so the top must be multiplied by 10 too.', fix: [`${raw(t, 10)} = ${raw(t * 10, 100)}`, `Answer: ${t * 10}%`] };
      },
      'subtraction-slip': (r) => {
        const k = notTen(r, 11, 88);
        return { q: 'What percentage of this hundred square is not shaded?', diagram: hundred(k), lines: [`${k} squares are shaded`, maybe(r, 'There are 100 squares'), [`100 − ${k} = ${110 - k}`], `Not shaded: ${110 - k}%`], got: `${110 - k}%`, a: `${100 - k}%`, why: `Check with the inverse: ${110 - k} + ${k} = 110, not 100.`, fix: [`100 − ${k} = ${100 - k}`, `Not shaded: ${100 - k}%`] };
      },
      'mixed-forms': (r) => {
        const a = notTen(r, 11, 45), t = r.int(1, 4), frac = r.chance(0.5), T = frac ? raw(t, 10) : n(t / 10), [A, B] = r.shuffle(['red', 'blue', 'green']), L = [`${cap(A)}: ${a}%`, [`${cap(B)}: ${T} = ${t}%`]];
        return { q: `A flag is ${a}% ${A} and ${T} ${B}. The rest is white. What percentage is white?`, lines: [...(r.chance(0.5) ? L : L.slice().reverse()), `100 − ${a} − ${t} = ${100 - a - t}`, `White: ${100 - a - t}%`], got: `${100 - a - t}%`, a: `${100 - a - t * 10}%`, why: `${T} is ${some(t, 'tenths')}. That is ${t * 10} hundredths.`, fix: [`${cap(B)}: ${T} = ${t * 10}%`, `100 − ${a} − ${t * 10} = ${100 - a - t * 10}`, `White: ${100 - a - t * 10}%`] };
      },
      'percentage-as-denominator': (r) => {
        const k = r.pick([3, 7, 9, 11, 13, 17, 19, 21, 23, 27, 29, 31, 33, 37, 39, 41, 43, 47, 49]);
        return { q: `What fraction of a hundred square is ${k}%?`, lines: r.chance(0.5) ? ['There are 100 squares', [`${k}% means 1 out of ${k}`], `Answer: ${raw(1, k)}`] : [[`${k}% means 1 out of ${k}`], `Answer: ${raw(1, k)}`], got: raw(1, k), a: raw(k, 100), why: `Per cent means out of 100, so ${k}% is ${k} out of 100.`, fix: [`${k}% means ${k} out of 100`, `Answer: ${raw(k, 100)}`] };
      },
    },
  });

  /* ===================== 5.06.11 Fraction, decimal and percentage facts ===================== */
  const FACTS = [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 10], [3, 10], [7, 10], [9, 10]];
  const pc = (p, q) => (p * 100) / q;
  /** a fraction with a denominator that goes into 100 */
  const pf = (r, qs) => { const q = r.pick(qs); let p; do p = r.int(1, q - 1); while (gcd(p, q) !== 1); return [p, q]; };
  const PEOPLE = ['Amara', 'Ben', 'Chloe', 'Dev', 'Ella', 'Finn', 'Grace'];
  play('5.06.11', {
    quick: {
      'fraction-to-percentage': (r) => {
        const [p, q] = pf(r, [4, 5, 20, 20, 25, 25, 50]), m = 100 / q, P = p * m;
        return ask(r, { q: `Write ${raw(p, q)} as a percentage.`, a: `${P}%`, why: `Multiply the top and bottom by ${m}: ${raw(p, q)} = ${raw(P, 100)} = ${P}%.` },
          [q >= 20 && ['did-not-multiply-the-top', `${p}%`, `This only changes the bottom to 100. Multiply the top by ${m} too.`], q >= 20 && ['added-to-both', `${p + 100 - q}%`, `This adds ${100 - q} to the top and bottom. Multiply both by ${m} instead.`], q < 10 && ['wrote-the-digits', `${p}${q}%`, `${raw(p, q)} is ${p} out of ${q}, not ${p}${q} out of 100.`], q < 10 && ['multiplied-the-top-by-10', `${p * 10}%`, `${p * 10}% is ${raw(p, 10)}. For ${raw(p, q)}, multiply the top and bottom by ${m}.`], ['gave-the-rest', P !== 50 && `${100 - P}%`, `This is what is left. ${raw(p, q)} is ${p} out of ${q}.`]].filter((o) => o && o[1]));
      },
      'percentage-to-fraction': (r) => {
        const k = r.pick([12, 14, 15, 16, 18, 20, 22, 24, 25, 26, 28, 32, 34, 35, 36, 38, 40, 45, 46, 48, 55, 56, 58, 60, 65, 68, 75, 80, 85]), g = gcd(k, 100), p = Math.floor(k / 10), q = k % 10, half = [2, 5].find((h) => g % h === 0 && h < g);
        const easy = [['percentage-as-denominator', raw(1, k), `${raw(1, k)} means 1 out of ${k}. ${k}% means ${k} out of 100.`], q > p && gcd(p, q) === 1 && ['used-both-digits', raw(p, q), `${k}% does not mean ${p} out of ${q}. It means ${k} out of 100.`]].filter(Boolean);
        const other = [half ? ['not-finished', raw(k / half, 100 / half), `This is equal to ${k}%, but you can still divide the top and bottom.`] : ['not-simplified', raw(k, 100), `This is equal to ${k}%, but you can still divide the top and bottom.`], k / g > 1 && ['only-divided-the-top', raw(k / g, 100), `The top was divided by ${g}, but the bottom was not.`]].filter(Boolean);
        return { q: `Write ${k}% as a fraction in its simplest form.`, form: true, a: simp(k, 100), x: [r.pick(easy), r.pick(other)], why: `${k}% = ${raw(k, 100)}. Divide the top and bottom by ${g}: ${simp(k, 100)}.` };
      },
      'equal-to': (r) => {
        const [p, q] = r.pick(FACTS), P = pc(p, q), dec = r.chance(0.5), S = (v) => (dec ? pcd(v) : `${v}%`), O = (v, tag) => (v > 0 && v < 100 && v !== P ? [[tag, S(v), `${S(v)} is ${simp(v, 100)}. ${raw(p, q)} is ${S(P)}.`]] : []);
        return ask(r, { q: `Which of these is equal to ${raw(p, q)}?`, a: S(P), why: `${raw(p, q)} = ${raw(P, 100)} = ${pcd(P)} = ${P}%` }, [...(q < 10 ? O(p * 10 + q, 'wrote-the-digits') : O(p, 'used-hundredths')), ...(q === 10 ? O(100 - P, 'gave-the-rest') : O(p * 10, 'used-tenths')), ...O(q === 10 ? p + q : q * 10, q === 10 ? 'added-the-numbers' : 'used-the-denominator')]);
      },
      'biggest-or-smallest': (r) => {
        const [p, q] = pf(r, [4, 5, 20, 25]), F0 = pc(p, q), v = [F0, F0 + r.nz(-14, 14), F0 + r.nz(-14, 14)], big = r.chance(0.5); if (new Set(v).size < 3 || v.some((x) => x < 6 || x > 96) || v[2] % 10 === 0) return null;
        const T = r.chance(0.4) ? Math.round(v[1] / 10) * 10 : v[1]; if (T === v[0] || T === v[2]) return null; const it = [[raw(p, q), F0], [pcd(T), T], [`${v[2]}%`, v[2]]].sort((x, y) => (big ? y[1] - x[1] : x[1] - y[1]));
        return { q: `Which is the ${big ? 'biggest' : 'smallest'}?`, a: it[0][0], x: it.slice(1).map(([s, x]) => ['did-not-use-the-same-form', s, `${s}${/%/.test(s) ? '' : ` = ${x}%, which`} is ${big ? 'less' : 'more'} than ${it[0][1]}%. Change them all to percentages first.`]), why: `As percentages: ${it.map(([s, x]) => (/%/.test(s) ? s : `${s} = ${x}%`)).join(', ')}.` };
      },
      'smallest-first': (r) => {
        const [p, q] = pf(r, [4, 5, 20, 25]), P = pc(p, q), t = r.int(2, 9), k = notTen(r, 12, 95), it = [[raw(p, q), P, q < 10 ? p * 10 + q : p], [n(t / 10), t * 10, t], [`${k}%`, k, k]]; if (new Set([P, t * 10, k]).size < 3) return null;
        const S = (f) => it.slice().sort(f).map((o) => o[0]).join(', ');
        return ask(r, { q: 'Which list is in order, smallest first?', a: S((x, y) => x[1] - y[1]), why: `As percentages: ${raw(p, q)} = ${P}% and ${n(t / 10)} = ${t * 10}%.` },
          [['tenths-as-percentages', S((x, y) => (x === it[1] ? x[2] : x[1]) - (y === it[1] ? y[2] : y[1])), `This uses ${n(t / 10)} as ${t}%. It is ${t * 10}%.`], ['wrong-fraction', S((x, y) => (x === it[0] ? x[2] : x[1]) - (y === it[0] ? y[2] : y[1])), `${raw(p, q)} is in the wrong place. ${raw(p, q)} = ${raw(P, 100)} = ${P}%.`], ['largest-first', S((x, y) => y[1] - x[1]), 'This starts with the largest.']]);
      },
      'got-wrong': (r) => {
        const q = r.pick([10, 20, 25, 50]), s = r.int(Math.ceil(q / 2) + 1, q - 1), m = 100 / q, a = (q - s) * m, nm = r.name();
        return ask(r, { q: `${nm} answers ${q} questions and gets ${s} right. What percentage does ${nm} get **wrong**?`, a: `${a}%`, why: `${q - s} out of ${q} ${q - s === 1 ? 'is' : 'are'} wrong: ${raw(q - s, q)} = ${raw(a, 100)} = ${a}%.` },
          [['gave-the-right-ones', `${s * m}%`, `This is the percentage that ${nm} gets right.`], ['used-the-number', `${q - s}%`, `${some(q - s, 'questions')} out of ${q} ${q - s === 1 ? 'is' : 'are'} wrong. Make the denominator 100 first.`], ['took-from-100', `${100 - s}%`, `This is 100 − ${s}, but there are ${q} questions, not 100.`]]);
      },
    },
    spot: {
      'only-changed-the-bottom': (r) => {
        const [p, q] = pf(r, [20, 25, 50]), m = 100 / q;
        return { q: `Write ${raw(p, q)} as a percentage.`, lines: [`${q} × ${m} = 100`, [`${raw(p, q)} = ${raw(p, 100)}`], `${raw(p, 100)} = ${p}%`, `Answer: ${p}%`].filter((_, i) => i !== 2 || r.chance(0.6)), got: `${p}%`, a: `${p * m}%`, why: `The bottom was multiplied by ${m}, but the top was not.`, fix: [`${raw(p, q)} = ${raw(p * m, 100)}`, `Answer: ${p * m}%`] };
      },
      'digits-as-a-decimal': (r) => {
        const [p, q] = r.pick([[1, 4], [1, 5], [1, 2], [3, 4], [2, 5], [3, 5], [1, 8], [4, 5]].filter((f) => f[1] !== 8)), d = p === 1 ? q * 10 : p * 10 + q;
        return { q: `Write ${raw(p, q)} as a decimal and as a percentage.`, lines: [[`${raw(p, q)} = ${pcd(d)}`], maybe(r, 'Decimal to percentage: × 100'), `${pcd(d)} = ${d}%`, `Answer: ${pcd(d)} and ${d}%`], got: `${pcd(d)} and ${d}%`, a: `${pcd(pc(p, q))} and ${pc(p, q)}%`, why: `The digits of the fraction do not make the decimal. Change ${raw(p, q)} so that the bottom is 100.`, fix: [`${raw(p, q)} = ${raw(pc(p, q), 100)}`, `Answer: ${pcd(pc(p, q))} and ${pc(p, q)}%`] };
      },
      'tenths-as-a-percentage': (r) => {
        const t = r.int(2, 9), k = notTen(r, t + 2, t * 10 - 1), F1 = n(t / 10);
        return { q: `Which is bigger, ${F1} or ${k}%?`, lines: [maybe(r, 'Change them both to percentages'), [`${F1} = ${t}%`], `${k}% is more than ${t}%`, `Answer: ${k}% is bigger`], got: `${k}% is bigger`, a: `${F1} is bigger`, why: `${F1} is ${raw(t, 10)}, and ${raw(t, 10)} = ${raw(t * 10, 100)}.`, fix: [`${F1} = ${t * 10}%`, `Answer: ${F1} is bigger`] };
      },
      'added-instead': (r) => {
        const [p, q] = pf(r, [20, 25, 50]), add = 100 - q, m = 100 / q;
        return { q: `Write ${raw(p, q)} as a percentage.`, lines: [`${q} + ${add} = 100`, maybe(r, `${p} + ${add} = ${p + add}`), [`${raw(p, q)} = ${raw(p + add, 100)}`], `Answer: ${p + add}%`], got: `${p + add}%`, a: `${p * m}%`, why: 'Adding the same number to the top and bottom changes the fraction. Multiply both instead.', fix: [`${raw(p, q)} = ${raw(p * m, 100)} (× ${m})`, `Answer: ${p * m}%`] };
      },
      'not-out-of-100': (r) => {
        const k = r.pick([15, 25, 35, 45, 12, 14, 16, 18, 22, 24, 26, 28, 32, 34, 36, 38]);
        return { q: `Write ${k}% as a fraction in its simplest form.`, lines: [maybe(r, 'Per cent means out of 100'), [`${k}% = ${raw(1, k)}`], 'The top is 1, so it is in its simplest form', `Answer: ${raw(1, k)}`], got: raw(1, k), a: simp(k, 100), why: `${k}% means ${k} out of 100, not 1 out of ${k}.`, fix: [`${k}% = ${raw(k, 100)}`, `Answer: ${simp(k, 100)}`] };
      },
    },
  });

  /* ===================== 5.06.12 Finding a percentage of an amount ===================== */
  const unit = (r) => r.pick(['', '', '£', '£', 'kg']);
  const amt = (u, v) => (u === '£' ? (Number.isInteger(v) ? '£' + v : '£' + v.toFixed(2)) : u ? `${n(v)} ${u}` : n(v));
  play('5.06.12', {
    quick: {
      'one-step': (r) => {
        const [p, div] = r.pick([[10, 10], [50, 2], [25, 4], [25, 4], [1, 100]]), A = p === 1 ? r.int(2, 9) * 100 : p === 10 ? r.int(11, 60) * 10 : r.int(6, 30) * 20, u = unit(r), S = (v) => amt(u, v);
        const X = { 10: [['found-1%', A / 100, 'This is 1%. For 10%, divide by 10.'], ['found-20%', A / 5, 'This is 20%. For 10%, divide by 10.'], ['found-5%', A / 20, 'This is 5%. For 10%, divide by 10.'], ['found-1%', A / 100, 'This is 1%. For 10%, divide by 10.']], 50: [['found-25%', A / 4, 'This is 25%. 50% is half, so divide by 2.'], ['found-20%', A / 5, 'This is 20%. 50% is half, so divide by 2.'], ['found-75%', A * 3 / 4, 'This is 75%. 50% is half, so divide by 2.']], 25: [['found-50%', A / 2, 'This is 50%. 25% is a quarter, so divide by 4.'], ['found-20%', A / 5, 'This divides by 5, which gives 20%. 25% is a quarter, so divide by 4.'], ['found-75%', A * 3 / 4, 'This is 75%. 25% is only one quarter.']], 1: [['found-10%', A / 10, 'This is 10%. For 1%, divide by 100.'], ['found-0.1%', A / 1000, 'This divides by 1000. For 1%, divide by 100.']] }[p];
        return askSide(r, { q: `Find ${p}% of ${S(A)}.`, a: S(A / div), why: `${p}% means ÷ ${div}: ${A} ÷ ${div} = ${n(A / div)}.` }, X.map(([t, v, w]) => [t, S(v), w]));
      },
      'five-per-cent': (r) => {
        const A = r.int(2, 24) * 20, u = unit(r), S = (v) => amt(u, v);
        return askSide(r, { q: `Find 5% of ${S(A)}.`, a: S(A / 20), why: `10% is ${n(A / 10)}, and 5% is half of that: ${n(A / 20)}.` }, [['doubled-10%', S(A / 5), '5% is half of 10%, not double it.'], ['found-10%', S(A / 10), 'This is 10%. Halve it to get 5%.'], ['found-1%', S(A / 100), 'This is 1%. 5% is half of 10%.']], 0.15);
      },
      'tens': (r) => {
        const p = r.pick([20, 30, 40, 60, 70]), A = r.int(3, 30) * 10, u = unit(r), S = (v) => amt(u, v), t = A / 10, k = p / 10, a = k * t;
        return askSide(r, { q: `Find ${p}% of ${S(A)}.`, a: S(a), why: `10% is ${n(t)}, so ${p}% is ${k} × ${n(t)} = ${n(a)}.` },
          [A % p === 0 && ['divided-by-the-percentage', S(A / p), `This is ${A} ÷ ${p}. Find 10% first, then multiply by ${k}.`], ['only-10%', S(t), `This is 10%. Multiply it by ${k}.`], ['found-what-is-left', S(A - a), `This is ${100 - p}%, which is what is left.`], ['one-10%-too-many', S(a + t), `This is ${p + 10}%. ${p}% is ${k} lots of 10%.`]]);
      },
      'build-it': (r) => {
        const p = r.pick([15, 35, 45, 65]), A = r.int(3, 20) * 20, u = unit(r), S = (v) => amt(u, v), t = A / 10, k = (p - 5) / 10, a = (p * A) / 100;
        return askSide(r, { q: `Find ${p}% of ${S(A)}.`, a: S(a), why: `${p - 5}% is ${n(k * t)} and 5% is ${n(t / 2)}. ${n(k * t)} + ${n(t / 2)} = ${n(a)}.` },
          [['left-out-5%', S(k * t), `This is ${p - 5}%. Add 5% too.`], t !== 10 && ['added-5', S(k * t + 5), `This adds 5, not 5%. 5% of ${A} is ${n(t / 2)}.`], ['doubled-10%', S(k * t + 2 * t), '5% is half of 10%, not double it.'], ['added-another-10%', S((k + 1) * t), `This is ${p + 5}%. 5% is only half of 10%.`]]);
      },
      'nearly-all': (r) => {
        const p = r.pick([99, 99, 95, 90]), A = r.int(2, 9) * 100, u = unit(r), S = (v) => amt(u, v), c = 100 - p, off = (c * A) / 100;
        return askSide(r, { q: `Find ${p}% of ${S(A)}.`, a: S(A - off), why: `${p}% = 100% − ${c}%. ${c}% of ${A} is ${n(off)}, and ${A} − ${n(off)} = ${n(A - off)}.` },
          [['took-off-the-number', S(A - c), `This takes off ${c}, not ${c}%. ${c}% of ${A} is ${n(off)}.`], c < 10 ? ['took-off-10%', S(A - A / 10), `This is 90%. Take off only ${c}%.`] : ['took-off-1%', S(A - A / 100), 'This is 99%. Take off 10%.'], ['gave-the-part-taken-off', S(off), `This is ${c}%. Subtract it from ${A}.`]]);
      },
    },
    spot: {
      'doubled-10-per-cent': (r) => {
        const p = r.pick([15, 35, 45]), A = r.int(3, 20) * 20, t = A / 10, k = (p - 5) / 10, bad = k * t + 2 * t;
        return { q: `Find ${p}% of ${A}.`, lines: [`10% is ${n(t)}`, k > 1 ? `${p - 5}% is ${k} × ${n(t)} = ${n(k * t)}` : null, [`5% is 2 × ${n(t)} = ${n(2 * t)}`], `${p}% is ${n(k * t)} + ${n(2 * t)} = ${n(bad)}`].filter(Boolean), got: n(bad), a: n((p * A) / 100), why: '5% is half of 10%, not double it.', fix: [`5% is ${n(t)} ÷ 2 = ${n(t / 2)}`, `${p}% is ${n(k * t)} + ${n(t / 2)} = ${n((p * A) / 100)}`] };
      },
      'divided-by-the-percentage': (r) => {
        const p = r.pick([5, 20, 20, 40, 30]), A = p * r.int(2, 12); if (A % 10 || A < 40) return null; const t = A / 10, a = (p * A) / 100;
        return { q: `Find ${p}% of £${A}.`, lines: [[`${p}% of £${A} = £${A} ÷ ${p}`], `${A} ÷ ${p} = ${A / p}`, `Answer: £${A / p}`], got: `£${A / p}`, a: amt('£', a), why: `÷ 10 works for 10%, but ÷ ${p} does not give ${p}%. Find 10% first.`, fix: p === 5 ? [`10% is ${amt('£', t)}, and 5% is half of that`, `Answer: ${amt('£', a)}`] : [`10% is £${n(t)}, and ${p / 10} × £${n(t)} = £${n(a)}`, `Answer: £${n(a)}`] };
      },
      'wrong-1-per-cent': (r) => {
        const A = r.int(2, 15) * 100; if (A === 1000) return null;
        return { q: `Find 99% of ${A}.`, lines: [maybe(r, '99% = 100% − 1%'), [`1% of ${A} = ${A / 10}`], `${A} − ${A / 10} = ${A - A / 10}`, `Answer: ${A - A / 10}`], got: String(A - A / 10), a: String(A - A / 100), why: `${A / 10} is 10%. For 1%, divide by 100.`, fix: [`1% of ${A} = ${A / 100}`, `${A} − ${A / 100} = ${A - A / 100}`, `Answer: ${A - A / 100}`] };
      },
      'took-off-the-number': (r) => {
        const A = r.int(2, 9) * 100, c = r.pick([1, 5, 10]), p = 100 - c, off = (c * A) / 100;
        return { q: `Find ${p}% of ${A}.`, lines: [`${p}% = 100% − ${c}%`, [`${p}% of ${A} = ${A} − ${c}`], `Answer: ${A - c}`], got: String(A - c), a: String(A - off), why: `This takes off ${c}, not ${c}%. ${c}% of ${A} is ${off}.`, fix: [`${c}% of ${A} = ${off}`, `${p}% of ${A} = ${A} − ${off}`, `Answer: ${A - off}`] };
      },
      'added-5': (r) => {
        const p = r.pick([15, 35, 45, 65]), A = r.int(3, 20) * 20, t = A / 10, k = (p - 5) / 10; if (t === 10) return null;
        return { q: `Find ${p}% of ${A}.`, lines: [`10% is ${n(t)}`, k > 1 ? `${p - 5}% is ${k} × ${n(t)} = ${n(k * t)}` : null, [`${p}% is ${n(k * t)} + 5`], `Answer: ${n(k * t + 5)}`].filter(Boolean), got: n(k * t + 5), a: n((p * A) / 100), why: `This adds 5, not 5%. 5% of ${A} is ${n(t / 2)}.`, fix: [`5% is ${n(t)} ÷ 2 = ${n(t / 2)}`, `${p}% is ${n(k * t)} + ${n(t / 2)}`, `Answer: ${n((p * A) / 100)}`] };
      },
      'wrong-quarter': (r) => {
        const A = r.int(3, 20) * 20, u = r.pick(['', '£']), S = (v) => amt(u, v);
        return { q: `Find 25% of ${S(A)}.`, lines: [[`25% = ${raw(1, 5)}`], `${A} ÷ 5 = ${A / 5}`, `Answer: ${S(A / 5)}`], got: S(A / 5), a: S(A / 4), why: `${raw(1, 5)} is 20%. There are four lots of 25% in 100%, so 25% is ${raw(1, 4)}.`, fix: [`25% = ${raw(1, 4)}`, `${A} ÷ 4 = ${A / 4}`, `Answer: ${S(A / 4)}`] };
      },
    },
  });

  /* ===================== 5.06.13 Fraction, decimal and percentage problems ===================== */
  const THINGS = [['jacket', 20, 80], ['bag', 20, 60], ['game', 20, 60], ['lamp', 20, 60], ['bike', 80, 200], ['tent', 60, 200]];
  const shop = (r, ds) => { const [t, lo, hi] = r.pick(THINGS), P = r.int(lo / 20, hi / 20) * 20, d = r.pick(ds); return { t, P, d, save: (P * d) / 100, sale: P - (P * d) / 100 }; };
  const WALK = [['pupils', 'walk to school'], ['pupils', 'have a pet'], ['children', 'can swim'], ['people', 'wear glasses']];
  const both2 = (p, q, N) => `${N} ÷ ${q} = ${N / q}${p > 1 ? ` and ${N / q} × ${p} = ${(N / q) * p}` : ''}`;
  play('5.06.13', {
    quick: {
      'sale-price': (r) => {
        const { t, P, d, save, sale } = shop(r, [5, 10, 15, 20, 25, 30, 35]);
        return ask(r, { q: `A ${t} costs £${P}. In a sale there is ${d}% off. What is the sale price?`, a: `£${sale}`, why: `${d}% of £${P} = £${save}. Then £${P} − £${save} = £${sale}.` },
          [['gave-the-discount', `£${save}`, `This is the amount saved. Subtract it from £${P}.`], d < P && ['took-off-pounds', `£${P - d}`, `This takes off £${d}, not ${d}%. ${d}% of £${P} is £${save}.`], ['added-the-discount', `£${P + save}`, 'This adds the discount. A sale price is lower, so subtract it.']]);
      },
      'change-from-a-note': (r) => {
        const { t, P, d, save, sale } = shop(r, [5, 10, 15, 20, 25, 30]), nm = r.name(); if (sale >= 50) return null; const note = [20, 50].find((x) => x > sale);
        return ask(r, { q: `A ${t} costs £${P}, but there is ${d}% off. ${nm} pays with a £${note} note. How much change does ${nm} get?`, a: `£${note - sale}`, why: `${d}% of £${P} = £${save}, so the sale price is £${sale}. Change: £${note} − £${sale} = £${note - sale}.` },
          [['gave-the-sale-price', `£${sale}`, `This is the sale price. Subtract it from £${note}.`], note > P && ['forgot-the-discount', `£${note - P}`, `This uses the full price. Take ${d}% off first.`], ['used-the-discount', `£${note - save}`, `£${save} is the discount, not the price.`], ['gave-the-discount', `£${save}`, `This is the amount saved, not the change.`]]);
      },
      'which-shop': (r) => {
        const { t, P } = shop(r, [10]), d = r.pick([10, 15, 20, 25, 30, 35]), q = r.pick([4, 5, 10]), a = (P * d) / 100, b = P / q; if (a === b || !Number.isInteger(b)) return null; const best = a > b ? 'A' : 'B', o = a > b ? 'B' : 'A', D = Math.abs(a - b), big = Math.max(a, b);
        return ask(r, { q: `A ${t} costs £${P} in two shops. Shop A takes ${d}% off. Shop B takes ${raw(1, q)} off. Which shop is cheaper, and by how much?`, a: `Shop ${best}, by £${D}`, why: `Shop A takes off £${a} and Shop B takes off £${b}. £${big} − £${Math.min(a, b)} = £${D}.` },
          [['chose-the-smaller-discount', `Shop ${o}, by £${D}`, `Shop ${o} takes off less money, so its price is higher.`], ['gave-the-discount', `Shop ${best}, by £${big}`, `£${big} is what Shop ${best} takes off. Compare it with the other shop.`], Math.abs(d - 100 / q) !== D && ['compared-the-percentages', `Shop ${best}, by £${Math.abs(d - 100 / q)}`, `This compares the percentages. Find the amounts in pounds.`]]);
      },
      'who-did-best': (r) => {
        const names = r.shuffle(PEOPLE).slice(0, 3), s = r.int(12, 23), k = notTen(r, 46, 95), t = r.int(5, 9), it = [[names[0], `${names[0]} got ${s} out of 25`, s * 4, `${raw(s, 25)} = ${raw(s * 4, 100)}`], [names[1], `${names[1]} got ${k}%`, k, ''], [names[2], `${names[2]} got ${n(t / 10)} of the marks`, t * 10, `${n(t / 10)} = ${raw(t * 10, 100)}`]]; if (new Set(it.map((o) => o[2])).size < 3) return null;
        const S = it.slice().sort((x, y) => y[2] - x[2]);
        return { q: `In a test, ${r.shuffle(it).map((o) => o[1]).join(', ').replace(/, ([^,]*)$/, ' and $1')}. Who got the best score?`, a: S[0][0], x: S.slice(1).map((o) => ['did-not-use-the-same-form', o[0], `${o[0]} got ${o[2]}%${o[3] ? `, because ${o[3]}` : ''}. ${S[0][0]} got ${S[0][2]}%.`]), why: `As percentages: ${S.map((o) => `${o[0]} ${o[2]}%`).join(', ')}.` };
      },
      'part-of-a-class': (r) => {
        const [p, q] = r.pick([[2, 5], [3, 5], [1, 4], [3, 4], [1, 3], [2, 3], [1, 6], [5, 6], [3, 10], [7, 10]]), N = q * r.int(q === 10 ? 2 : 3, q === 10 ? 4 : 9); if (N > 60) return null; const [w, v] = r.pick(WALK), neg = r.chance(0.5), yes = (N / q) * p, a = neg ? N - yes : yes;
        return ask(r, { q: `There are ${N} ${w} in a club. ${raw(p, q)} of them ${v}. How many ${neg ? `do **not** ${v.replace(/^can /, '')}` : v}?`.replace('do **not** swim', '**cannot** swim'), a: String(a), why: `${both2(p, q, N)}.${neg ? ` Then ${N} − ${yes} = ${a}.` : ''}` },
          [['gave-the-other-group', String(N - a), neg ? `This is how many ${v}.` : 'This is all the others.'], (neg ? q - p : p) > 1 && ['only-one-part', String(N / q), `This is ${raw(1, q)} of ${N}. Multiply it by the numerator, ${p}${neg ? ', then subtract' : ''}.`], ['divided-by-the-numerator', p > 1 && N % p === 0 && N / p !== N - a && String(N / p), `This is ${N} ÷ ${p}. Divide by the denominator, ${q}.`], ['subtracted-the-denominator', String(N - q), `This is ${N} − ${q}. Divide by ${q} to find ${raw(1, q)}.`]].filter((o) => o && o[1]));
      },
    },
    spot: {
      'gave-the-discount': (r) => {
        const { t, P, d, save, sale } = shop(r, [10, 15, 20, 25, 30, 35]); if (save === sale) return null;
        return { q: `A ${t} costs £${P}. There is ${d}% off in a sale. Find the sale price.`, lines: [maybe(r, `10% of £${P} = £${P / 10}`), `${d}% of £${P} = £${save}`, [`The sale price is £${save}`]], got: `£${save}`, a: `£${sale}`, why: `£${save} is the amount saved. It is not the price.`, fix: [`£${P} − £${save} = £${sale}`, `The sale price is £${sale}`] };
      },
      'percentage-as-pounds': (r) => {
        const { t, P, d, save, sale } = shop(r, [5, 10, 15, 20, 25]); if (P === 100 || d >= P) return null;
        return { q: `A ${t} costs £${P}. There is ${d}% off in a sale. Find the sale price.`, lines: [[`${d}% off means £${d} off`], `£${P} − £${d} = £${P - d}`, `The sale price is £${P - d}`], got: `£${P - d}`, a: `£${sale}`, why: `${d}% of £${P} is £${save}. ${d}% is only £${d} when the price is £100.`, fix: [`${d}% of £${P} = £${save}`, `£${P} − £${save} = £${sale}`, `The sale price is £${sale}`] };
      },
      'score-as-a-percentage': (r) => {
        const q = r.pick([20, 25, 50]), m = 100 / q, s = r.int(Math.ceil(q * 0.6), q - 1), k = r.int(Math.max(s + 2, 40), Math.max(s * m - 2, 41)), [A, B] = r.shuffle(PEOPLE); if (k >= s * m) return null;
        return { q: `${A} scores ${s} out of ${q} in a test. ${B} scores ${k}%. Who does better?`, lines: [maybe(r, `${A}: ${s} out of ${q} = ${raw(s, q)}`), [`${raw(s, q)} = ${s}%`], `${k}% is more than ${s}%`, `${B} does better`], got: `${B} does`, a: `${A} does`, why: `Per cent means out of 100, but the test is out of ${q}.`, fix: [`${raw(s, q)} = ${raw(s * m, 100)} = ${s * m}%`, `${A} does better`] };
      },
      'only-one-part': (r) => {
        const [p, q] = r.pick([[2, 5], [3, 5], [4, 5], [3, 4], [2, 3], [5, 6], [3, 10], [7, 10]]), N = q * r.int(q === 10 ? 2 : 3, q === 10 ? 5 : 9), [w, v] = r.pick(WALK), k = N / q;
        return { q: `There are ${N} ${w} in a club. ${raw(p, q)} of them ${v}. How many is that?`, lines: [`${N} ÷ ${q} = ${k}`, [`${raw(p, q)} of ${N} is ${k}`], `Answer: ${k} ${w}`], got: `${k} ${w}`, a: `${k * p} ${w}`, why: `${k} is only ${raw(1, q)} of ${N}. Multiply it by ${p}.`, fix: [`${raw(p, q)} of ${N} is ${k} × ${p} = ${k * p}`, `Answer: ${k * p} ${w}`] };
      },
      'denominator-as-a-percentage': (r) => {
        const q = r.pick([4, 5]), d = r.pick([10, 15]), { t, P } = shop(r, [10]);
        return { q: `A ${t} costs £${P} in two shops. Shop A takes ${d}% off. Shop B takes ${raw(1, q)} off. Which shop is cheaper?`, lines: [maybe(r, 'Change them both to percentages'), [`${raw(1, q)} = ${q}%`], `${d}% is more than ${q}%`, 'Shop A is cheaper'], got: 'Shop A', a: 'Shop B', why: `${raw(1, q)} means 1 out of ${q}. Make the denominator 100: ${raw(1, q)} = ${raw(100 / q, 100)}.`, fix: [`${raw(1, q)} = ${100 / q}%, and ${100 / q}% is more than ${d}%`, 'Shop B is cheaper'] };
      },
      'forgot-the-discount': (r) => {
        const { t, P, d, save, sale } = shop(r, [10, 15, 20, 25, 30]), nm = r.name(); if (P >= 50) return null; const note = P < 20 ? 20 : 50;
        return { q: `A ${t} costs £${P}, but there is ${d}% off. ${nm} pays with a £${note} note. How much change does ${nm} get?`, lines: [`${d}% of £${P} = £${save}`, maybe(r, `The sale price is £${sale}`), [`Change = £${note} − £${P}`], `Change = £${note - P}`], got: `£${note - P}`, a: `£${note - sale}`, why: `£${P} is the price before the discount. ${nm} pays only £${sale}.`, fix: [`Change = £${note} − £${sale}`, `Change = £${note - sale}`] };
      },
    },
  });
})();
