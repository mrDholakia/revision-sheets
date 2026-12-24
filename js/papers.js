/* Unstuck. Copyright (c) 2026 Mr Dholakia. All rights reserved. See LICENSE. */
/* Practice papers: picks one question for every slot of a paper, then builds the paper PDF and the mark scheme PDF.
 *
 * WRITING QUESTIONS (papers/*.js)
 *   RS.paperQ('N06', 'short-name', (r) => Q);
 * Q = { q: 'opening words' (optional), diagram: { w, h, draw } (optional), side: true (diagram on the right of the parts),
 *       cols: 2 or 3 (short parts side by side; a part can set full: true to take the whole width), parts: [Part, ...] }
 * Part = { t: ['7.01.02'] (the topic this part tests; add another code only if it teaches the same skill), needs: [0] (parts this one cannot do without),
 *          pre: 'new information before this part' (optional), q, marks, a: 'final answer',
 *          w: [['M1', 'method line'], ['', 'more of the same step'], ['A1', 'last line']] (needed when marks > 1),
 *          space: mm of working space (default from the marks; 0 for a drawing on the printed grid), unit: 'cm' (printed after the answer line),
 *          lines: ['Mean', 'Median'] (one labelled answer line for each), note: 'advice to the marker' (optional),
 *          s: ['S.02.05'] (scholarship papers: the scholarship topics this part tests),
 *          solo: true (no topic really covers this part, so mini papers leave it out; t is then the nearest topic),
 *          diagram: { w, h, draw } (belongs to this part), ad: { w, h, draw } (the finished drawing, for the mark scheme) }
 * The marks of the parts must add up to the marks of the slot. The numbers in the mark codes must add up to the part's marks. */
(function () {
  const RS = window.RS;
  RS.PAPER_VERSION = 3; // goes up by 1 when questions are added, so old paper codes still make the same paper
  RS.PAPERS = {
    N: { name: 'Core: non-calculator', short: 'Non-calculator', calc: false, minutes: 60, slots: [
      ['N01', 5, 'Place value, ordering and number lines'], ['N02', 6, 'Adding, subtracting, multiplying and dividing decimals'], ['N03', 4, 'Using a given fact'], ['N04', 5, 'Order of operations'],
      ['N05', 6, 'Fractions and percentages of amounts'], ['N06', 7, 'Calculating with fractions'], ['N07', 6, 'Prime factors, HCF, LCM and squares'], ['N08', 4, 'Estimating'],
      ['N09', 6, 'Substitution'], ['N10', 8, 'Solving equations'], ['N11', 4, 'Forming and solving an equation'], ['N12', 6, 'Averages, charts and probability'],
      ['N13', 6, 'Angles'], ['N14', 7, 'Transformations'], ['N15', 5, 'Straight-line graphs'], ['N16', 6, 'Area, perimeter and volume'], ['N17', 4, 'Sequences and patterns'], ['N18', 5, 'Reasoning puzzle']] },
    C: { name: 'Core: calculator', short: 'Calculator', calc: true, minutes: 60, slots: [
      ['C01', 5, 'Using a calculator and rounding'], ['C02', 4, 'Missing numbers'], ['C03', 6, 'Ratio'], ['C04', 4, 'Sequences'], ['C05', 5, 'Simplifying expressions'], ['C06', 5, 'Expanding and factorising'],
      ['C07', 7, 'Percentages'], ['C08', 6, 'Averages'], ['C09', 5, 'Probability'], ['C10', 7, 'Polygons and angles'], ['C11', 7, 'Circles'], ['C12', 7, 'Speed, distance and time'],
      ['C13', 4, 'Forming and solving an equation'], ['C14', 6, 'Enlargement, area and symmetry'], ['C15', 7, 'Cuboids: volume, surface area and drawings'], ['C16', 6, 'Reading graphs'], ['C17', 4, 'Everyday problems'], ['C18', 5, 'Reasoning puzzle']] },
    F: { name: 'Foundation: non-calculator', short: 'Non-calculator', calc: false, minutes: 60, since: 1, color: [22, 101, 74], slots: [
      ['F01', 5, 'Adding and subtracting whole numbers'], ['F02', 6, 'Multiplying and dividing whole numbers'], ['F03', 4, 'Multiplying and dividing by 10, 100 and 1000'], ['F04', 5, 'Comparing and ordering numbers'], ['F05', 5, 'Factors, multiples, primes and powers'],
      ['F06', 6, 'Order of operations'], ['F07', 5, 'Rounding and estimating'], ['F08', 6, 'Averages'], ['F09', 6, 'Ratio'], ['F10', 5, 'Simplifying and substituting'], ['F11', 6, 'Solving equations'], ['F12', 6, 'Sequences'],
      ['F13', 5, 'Probability'], ['F14', 6, 'Straight-line graphs'], ['F15', 7, 'Angles'], ['F16', 7, 'Area, missing sides and nets'], ['F17', 5, 'Units and measuring'], ['F18', 5, 'Money and work problems']] },
    G: { name: 'Foundation: calculator', short: 'Calculator', calc: true, minutes: 60, since: 1, color: [146, 64, 14], slots: [
      ['G01', 4, 'Using a calculator'], ['G02', 5, 'Missing numbers'], ['G03', 5, 'Rounding, ordering and number lines'], ['G04', 4, 'Factors and prime factors'], ['G05', 6, 'Fractions, decimals and percentages'], ['G06', 6, 'Percentages of amounts'],
      ['G07', 6, 'Ratio'], ['G08', 6, 'Simplifying, expanding and substituting'], ['G09', 6, 'Solving equations'], ['G10', 6, 'Timetables, price lists and tables'], ['G11', 6, 'Straight-line graphs'], ['G12', 5, 'Sequences'],
      ['G13', 5, 'Symmetry and polygons'], ['G14', 6, 'Angles'], ['G15', 7, 'Circles'], ['G16', 4, 'Probability'], ['G17', 7, 'Recipes and proportion'], ['G18', 6, 'Area and perimeter problems']] },
    D: { name: 'Additional', short: 'Additional', calc: true, minutes: 60, since: 1, color: [55, 48, 130], slots: [
      ['D01', 6, 'Simplifying, expanding and factorising'], ['D02', 8, 'Solving equations'], ['D03', 6, 'Simultaneous equations'], ['D04', 6, 'Changing the subject of a formula'], ['D05', 7, 'Standard form'], ['D06', 7, 'Sequences and patterns'],
      ['D07', 7, 'Speed, distance and time'], ['D08', 7, 'Percentages and ratio'], ['D09', 6, 'Averages and algebra'], ['D10', 8, 'Angles and polygons'], ['D11', 8, 'Pythagoras'], ['D12', 7, 'Circles and cylinders'],
      ['D13', 6, 'Enlargement, area and perimeter'], ['D14', 7, 'Curves and lines'], ['D15', 4, 'Proof and reasoning']] },
    E: { name: '11+: main paper', short: 'Main paper', top: '11+ ENTRANCE PRACTICE', calc: false, minutes: 60, since: 2, color: [24, 78, 138], slots: [
      ['E01', 4, 'Adding, subtracting, multiplying and dividing'], ['E02', 3, 'Place value and rounding'], ['E03', 4, 'Fractions, decimals and percentages'], ['E04', 3, 'Order of operations'], ['E05', 4, 'Calculating with fractions'],
      ['E06', 4, 'Calculating with decimals'], ['E07', 4, 'Factors, multiples and primes'], ['E08', 3, 'Using a given fact'], ['E09', 3, 'Sequences'], ['E10', 4, 'Money problems'],
      ['E11', 4, 'Time and timetables'], ['E12', 4, 'Reading charts and graphs'], ['E13', 3, 'Negative numbers'], ['E14', 4, 'Units and scales'], ['E15', 5, 'Angles'],
      ['E16', 3, 'Coordinates and shapes'], ['E17', 5, 'Area and perimeter'], ['E18', 4, 'Percentages and fractions of amounts'], ['E19', 4, 'Ratio and proportion'], ['E20', 4, 'Probability'],
      ['E21', 5, 'Averages'], ['E22', 3, 'Symmetry and 3D shapes'], ['E23', 4, 'Missing numbers and formulas'], ['E24', 4, 'Volume and capacity'], ['E25', 4, 'Sorting and reasoning'], ['E26', 4, 'Number puzzle']] },
    H: { name: '11+: problem solving', short: 'Problem solving', top: '11+ ENTRANCE PRACTICE', calc: false, minutes: 60, since: 2, rank: 2, color: [122, 45, 38], slots: [
      ['H01', 3, 'Clever calculating'], ['H02', 4, 'Digits and place value'], ['H03', 4, 'Factors, primes and remainders'], ['H04', 4, 'Fractions of a whole'], ['H05', 4, 'Percentages and money'],
      ['H06', 4, 'Averages'], ['H07', 4, 'Ratio and rates'], ['H08', 4, 'Time and calendars'], ['H09', 4, 'Angles'], ['H10', 4, 'Area and perimeter'],
      ['H11', 4, 'Cubes and boxes'], ['H12', 4, 'Patterns and sequences'], ['H13', 4, 'Finding unknown numbers'], ['H14', 4, 'Listing and counting'], ['H15', 5, 'Using a new rule']] },
    A: { name: '13+ scholarship: Paper 1', short: 'Paper 1', top: '13+ SCHOLARSHIP PRACTICE', calc: false, minutes: 90, since: 3, mini: false, color: [20, 83, 96], slots: [
      ['A01', 4, 'Fractions and decimals'], ['A02', 4, 'Clever calculating'], ['A03', 5, 'Expanding and factorising'], ['A04', 5, 'Algebraic fractions'],
      ['A05', 6, 'Equations with fractions'], ['A06', 4, 'Changing the subject'], ['A07', 5, 'Simultaneous equations'], ['A08', 5, 'Quadratic equations'],
      ['A09', 4, 'Indices and surds'], ['A10', 4, 'Percentage changes'], ['A11', 4, 'Ratio and mixtures'], ['A12', 5, 'Speed and time'], ['A13', 4, 'Averages'],
      ['A14', 4, 'Primes, factors and divisibility'], ['A15', 5, 'Angles and polygons'], ['A16', 5, 'Pythagoras and area'], ['A17', 5, 'Circles'], ['A18', 4, 'Volume and scale factors'],
      ['A19', 4, 'Coordinates and transformations'], ['A20', 4, 'Counting'], ['A21', 5, 'Probability and groups'], ['A22', 5, 'Forming equations']] },
    B: { name: '13+ scholarship: Paper 2', short: 'Paper 2', top: '13+ SCHOLARSHIP PRACTICE', calc: false, minutes: 90, since: 3, mini: false, long: true, color: [92, 33, 84], slots: [
      ['B01', 8, 'Algebra: a new way in'], ['B02', 8, 'Proof with algebra'], ['B03', 8, 'An equation from a story'], ['B04', 8, 'Patterns and general rules'], ['B05', 8, 'New rules and functions'],
      ['B06', 8, 'Geometry and proof'], ['B07', 8, 'Circles and exact lengths'], ['B08', 8, 'Whole-number solutions'], ['B09', 8, 'Rates, work and clocks'], ['B10', 8, 'Counting and chance']] },
  };
  RS.paperBank = {};
  const SINCE = Object.fromEntries(Object.values(RS.PAPERS).flatMap((P) => P.slots.map((s) => [s[0], P.since || 0])));
  RS.paperQ = function (slot, id, make, since = SINCE[slot]) { (RS.paperBank[slot] = RS.paperBank[slot] || []).push({ id, make, since }); };

  /* ---------- paper codes: P, type, version, 4 random characters, check character ---------- */
  const A = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  const check = (s) => A[[...s].reduce((t, c, i) => t + (A.indexOf(c) + 1) * (2 * i + 3), 0) % 32];
  RS.newPaperCode = function (type) {
    const b = new Uint32Array(4); window.crypto.getRandomValues(b);
    const s = 'P' + type + A[RS.PAPER_VERSION] + [...b].map((v) => A[v % 32]).join('');
    return s.slice(0, 4) + '-' + s.slice(4) + check(s);
  };
  RS.readPaperCode = function (text) {
    const s = String(text || '').toUpperCase().replace(/[^0-9A-Z]/g, '');
    if (s.length !== 8 || s[0] !== 'P' || !RS.PAPERS[s[1]] || [...s].some((c) => !A.includes(c)) || check(s.slice(0, 7)) !== s[7]) return null;
    const version = A.indexOf(s[2]); if (version > RS.PAPER_VERSION || version < (RS.PAPERS[s[1]].since || 0)) return null;
    return { type: s[1], version, code: s.slice(0, 4) + '-' + s.slice(4) };
  };

  /* questions too alike to be in the same paper: the later one is left out when the earlier one has been picked */
  const ALIKE = { 'G16 two-way-table': 'G10 activity-day', 'G17 mixing-squash': 'G07 mixing-paint', 'D02 find-the-mistake': 'D01 two-squares', 'G18 grass-seed': 'G15 round-pond', 'E06 halfway-numbers': 'E02 arrow-and-limits', 'E25 digit-card-targets': 'E20 card-game', 'H09 clock-hands': 'H08 wrong-watch', 'A22 corner-cut-out': ['A03 corner-cut-from-a-square', 'A16 rhombus-algebra'], 'A11 same-to-both': 'A05 changing-a-fraction', 'A21 most-and-fewest': 'A13 greatest-and-least', 'A07 reciprocals': 'A06 three-reciprocals', 'A17 three-semicircles': 'A06 semicircle-shape', 'B09 filling-pools': 'B03 there-and-back', 'B08 two-squares-apart': 'B02 digits-reversed', 'B08 boxes-of-tiles': 'B04 grey-and-white-tiles', 'B04 rows-and-cubes': 'B02 find-the-flaw', 'B10 adding-every-number': 'B02 find-the-flaw' };
  /** the questions of a paper. only: { slot: id } picks a question by name (for testing) */
  RS.paperQuestions = function (code, only = {}) {
    const c = RS.readPaperCode(code); if (!c) throw new Error('Not a paper code: ' + code);
    const used = new Set(), had = new Set(), fresh = (r) => { const name = r.name; r.name = () => { let v = name(), n = 0; while (used.has(v) && ++n < 60) v = name(); used.add(v); return v; }; return r; }; // a new name in every question
    return RS.PAPERS[c.type].slots.map(([slot, marks, title], i) => {
      const bank = RS.paperBank[slot].filter((b) => b.since <= c.version && ![].concat(ALIKE[slot + ' ' + b.id] || []).some((x) => had.has(x)));
      const r = RS.rng(c.code + '|' + slot), pick = r.pick(bank), b = RS.paperBank[slot].find((x) => x.id === only[slot]) || pick; had.add(slot + ' ' + b.id);
      const q = b.make(fresh(r));
      return Object.assign({ n: i + 1, slot, id: b.id, marks, title, topics: [...new Set(q.parts.filter((p) => !p.solo).map((p) => p.t[0]))] }, q);
    });
  };

  /* ---------- mini papers: a short paper on chosen topics ----------
     Code: M, calculator choice, size, version, then a sheet code (it carries the topics and a random number), check character.
     The matching parts of the exam-style questions are used first, then Unstuck's own questions with marks added. */
  RS.MINI = { sizes: { A: 10, B: 20, C: 30, D: 40, E: 50 }, calcs: { X: 'Mixed', N: 'No calculator', C: 'Calculator' }, most: 20 };
  RS.miniMinutes = (marks) => Math.max(10, Math.ceil((marks * 0.6) / 5) * 5); // the pace of the full papers, 100 marks in 60 minutes
  RS.newMiniCode = function ({ codes, size, calc }) {
    const s = 'M' + calc + size + A[RS.PAPER_VERSION] + RS.makeSheetCode({ topics: codes.map((code) => ({ code, pages: 1 })), tier: 'C', notes: false, few: true }).replace(/-/g, '');
    return (s + check(s)).match(/.{1,4}/g).join('-');
  };
  RS.readMiniCode = function (text) {
    const s = String(text || '').toUpperCase().replace(/[^0-9A-Z]/g, '');
    if (s.length < 11 || s[0] !== 'M' || !RS.MINI.calcs[s[1]] || !RS.MINI.sizes[s[2]] || [...s].some((c) => !A.includes(c)) || check(s.slice(0, -1)) !== s[s.length - 1]) return null;
    const version = A.indexOf(s[3]), d = RS.decodeSheet(s.slice(4, -1));
    if (version > RS.PAPER_VERSION || d.error) return null;
    return { calc: s[1], size: s[2], marks: RS.MINI.sizes[s[2]], version, codes: d.topics.map((t) => t.code), code: s.match(/.{1,4}/g).join('-') };
  };
  const sum = (ps) => ps.reduce((a, p) => a + p.marks, 0);
  /** keep only some parts of a question (indexes in order), or null if one of them needs a part that is left out */
  const keepParts = (q, idx) => {
    const set = new Set(idx); let grew = true;
    while (grew) { grew = false; for (const i of [...set]) if ((q.parts[i].needs || []).some((k) => !set.has(k))) { set.delete(i); grew = true; } }
    const list = [...set].sort((a, b) => a - b); if (!list.length) return null;
    // "part (b)" must still point at the right part when the letters change
    const re = (s) => (typeof s === 'string' ? s.replace(/\bparts? \([a-h]\)(?:(?:, | and | or )\([a-h]\))*/g, (m) => m.replace(/\(([a-h])\)/g, (_, c) => '(' + ('abcdefgh'[list.indexOf('abcdefgh'.indexOf(c))] || '?') + ')')) : s);
    return Object.assign({}, q, { parts: list.map((i) => { const p = q.parts[i]; return Object.assign({}, p, { needs: (p.needs || []).map((k) => list.indexOf(k)), q: re(p.q), pre: re(p.pre), a: re(p.a), note: re(p.note), w: p.w && p.w.map(([m, l]) => [m, re(l)]) }); }) });
  };
  /** one of Unstuck's own questions as an exam question: marks from the length of the working */
  const withMarks = (code, q) => {
    const K = RS.kit, own = q.grid != null ? K.spaceKind(q) : 'dots', src = q.parts && q.parts.length ? q.parts : [{ q: '', a: q.a, w: q.w, grid: q.grid }];
    const kinds = src.map((p) => K.spaceKind(p)), paper = own !== 'dots' ? own : kinds.find((k) => k !== 'dots');
    const parts = src.map((p, i) => {
      const w = (p.w || []).filter((l) => l), draws = /\b(draw|plot|complete the|construct|sketch|reflect|rotate|translate|enlarge)\b/i.test(p.q || q.q), marks = Math.min(3, Math.max(draws ? 2 : 1, w.length)), onPaper = own !== 'dots' || kinds[i] !== 'dots';
      const codes = w.length < marks ? ['B' + marks] : marks === 1 ? ['B1'] : marks === 2 ? ['M1', 'A1'] : w.map((_, k) => (k === 0 || k === 1 ? 'M1' : k === w.length - 1 ? 'A1' : ''));
      return Object.assign({ t: [code], needs: i ? [i - 1] : [], q: p.q || '', marks, a: p.a, w: w.length ? w.map((l, k) => [codes[k], l]) : null }, onPaper ? { space: 0, line: false } : {});
    });
    if (paper) { parts[parts.length - 1].paper = paper; }
    return { q: q.q, diagram: q.diagram, parts, calc: q.calc, extra: true };
  };
  /* a question that lost some of its parts: the words and the diagram at the top must still fit the parts that are left.
     A part with own: true (or own: 'new opening words') does not need them */
  const ONE = [['Solve these equations.', 'Solve this equation.'], ['Simplify these expressions.', 'Simplify this expression.'], ['Give each answer', 'Give your answer'], ['Work out these calculations.', 'Work this out.'], ['the value of each expression', 'the value of this expression'],
    ['in each sequence.', 'in this sequence.'], ['number in each gap.', 'number in the gap.'], ['Each missing number', 'The missing number'], ['to each calculation.', 'to this calculation.'], ['answer these questions.', 'answer this question.'], ['These questions are', 'This question is']];
  const tidy = (q) => {
    let top = q.q, dia = q.diagram, parts = q.parts, cols = q.cols;
    if (parts.every((p) => p.own)) {
      top = parts.map((p) => p.own).find((o) => typeof o === 'string'); dia = undefined;
      const same = (s) => s && s.replace('a different regular polygon', 'a regular polygon').replace('a different formula', 'a formula'); parts = parts.map((p) => Object.assign({}, p, { q: same(p.q), pre: same(p.pre) }));
    }
    if (top === 'Solve these equations and this inequality.') { const k = parts.filter((p) => p.t.includes('7.16.06')).length; top = !k ? 'Solve these equations.' : k === parts.length ? 'Solve this inequality.' : parts.length === 2 ? 'Solve this equation and this inequality.' : top; }
    if (parts.length === 1) { cols = 1; if (top) for (const [a, b] of ONE) top = top.replace(a, b); }
    return Object.assign({}, q, { q: top, diagram: dia, side: dia && q.side, parts, cols });
  };
  RS.miniQuestions = function (code) {
    const c = RS.readMiniCode(code); if (!c) throw new Error('Not a mini paper code: ' + code);
    const want = new Set(c.codes), r = RS.rng(c.code), okCalc = (v) => c.calc === 'X' || (c.calc === 'N' ? v !== true : v !== false);
    const pool = [];
    for (const [type, P] of Object.entries(RS.PAPERS)) if (okCalc(P.calc)) for (const [slot] of P.slots) for (const b of RS.paperBank[slot] || []) {
      if (b.since > c.version || P.mini === false) continue;
      const q = b.make(RS.rng(c.code + '|' + slot + '|' + b.id)), k = keepParts(q, q.parts.map((p, i) => (!p.solo && p.t.some((t) => want.has(t)) ? i : -1)).filter((i) => i >= 0));
      if (k) pool.push(Object.assign(k, { id: slot + ' ' + b.id, calc: P.calc }, P.since ? { other: P.rank || 1 } : {}));
    }
    const got = Object.fromEntries(c.codes.map((t) => [t, 0])), tried = {}, out = [], seen = new Set(), share = Math.max(4, Math.ceil(c.marks / c.codes.length)); let left = c.marks;
    const has = (q, t) => q.parts.some((p) => p.t.includes(t));
    const fit = (q, t, most) => { // drop parts from the end until it fits, but keep one on this topic
      let idx = q.parts.map((_, i) => i);
      while (idx.length) { const k = keepParts(q, idx); if (k && has(k, t) && sum(k.parts) <= most) return k; idx = idx.slice(0, -1); }
      return null;
    };
    const shuffled = r.shuffle(pool).sort((a, b) => (a.other || 0) - (b.other || 0)), dead = new Set();
    while (left > 0 && dead.size < c.codes.length) {
      const t = c.codes.filter((x) => !dead.has(x)).sort((a, b) => got[a] - got[b])[0], later = c.codes.filter((x) => x !== t && !dead.has(x) && !got[x]).length, most = Math.min(left, Math.max(4, share - got[t]), Math.max(2, left - later * 3));
      let q = null;
      for (let i = 0; i < shuffled.length && !q; i++) if (has(shuffled[i], t) && (q = fit(shuffled[i], t, most))) shuffled.splice(i, 1);
      for (; !q && (tried[t] = tried[t] || 0) < 24; tried[t]++) {
        const lvl = ['core', 'core', 'extend'][tried[t] % 3], j = tried[t]; let e = RS.topics[t][lvl](RS.rng(c.code + '|' + t + '|' + j));
        if (e.calc == null && +t[0] <= 6) e = Object.assign({}, e, { calc: false });
        if (!okCalc(e.calc)) continue;
        e = withMarks(t, RS.applySpace(t, lvl, e)); const key = JSON.stringify([e.q, e.parts.map((p) => p.q)]);
        if (!seen.has(key) && (q = fit(e, t, most))) { seen.add(key); if (e.parts[e.parts.length - 1].paper && q.parts.length < e.parts.length) q.parts[q.parts.length - 1].paper = q.parts.some((p) => p.line === false) ? e.parts[e.parts.length - 1].paper : undefined; }
      }
      if (!q) { dead.add(t); continue; }
      q.for = t; for (const p of q.parts) { const k = p.t.find((x) => x in got) || t; got[k] += p.marks; } left -= sum(q.parts); out.push(q);
    }
    const name = (t) => (RS.topics[t] && RS.topics[t].title) || RS.catalogueByCode[t].title, at = (q) => RS.CODEBOOK.indexOf(q.for);
    out.sort((a, b) => (a.calc === true) - (b.calc === true) || at(a) - at(b));
    return { questions: out.map(tidy).map((q, i) => Object.assign(q, { n: i + 1, slot: 'mini', id: q.id || q.for, marks: sum(q.parts), title: RS.kit.plainTitle(name(q.for)), topics: [...new Set(q.parts.map((p) => p.t.find((x) => want.has(x)) || p.t[0]))] })), missed: c.codes.filter((t) => !got[t]) };
  };

  /* ---------- drawing ---------- */
  const BOTTOM = 280, GAPQ = 5;
  const SPACE = [0, 0, 20, 27, 35, 42, 48];
  RS.buildPaper = async function (code, { pupil = '', only } = {}) {
    const K = RS.kit, { L, R, CW, INK, GREY, FAINT } = K, MT = window.MT, fonts = await K.loadFonts();
    const mini = RS.readMiniCode(code), c = mini || RS.readPaperCode(code), made = mini ? RS.miniQuestions(code) : null, qs = mini ? made.questions : RS.paperQuestions(code, only);
    const P = mini ? { name: 'Mini paper', calc: mini.calc === 'C', minutes: RS.miniMinutes(sum(qs.flatMap((q) => q.parts))) } : RS.PAPERS[c.type];
    const COL = mini ? [40, 48, 64] : P.color || (c.type === 'N' ? [27, 90, 112] : [109, 40, 90]), S = 10.5;
    const total = qs.reduce((a, q) => a + q.marks, 0), warn = (m) => RS.warnings.push(m);
    const doc = K.newDoc(fonts, 'Practice paper ' + c.code);
    const lay = (d, t, w, s = S) => { const m = MT.layout(d, K.together(t), w, s); if (m.w > w + 0.5) warn('words too wide by ' + (m.w - w).toFixed(1) + 'mm: ' + String(t).slice(0, 60)); return m; };
    const mark = (n, x, y) => { K.font(doc, true, 9, GREY); doc.text('[' + n + ']', x, y, { align: 'right' }); };

    /** one part in a column of width w. Returns { h, draw(x, y) } */
    function partBlock(p, lab, w, showMark, drop = 0, tall = 0) {
      if (p.unit) p = Object.assign({}, p, { unit: K.plainTitle(p.unit) });
      const ind = lab ? 8 : 0, tw = w - ind - (showMark ? 11 : 9);
      const pre = p.pre ? lay(doc, p.pre, w - 11) : null, text = p.q ? lay(doc, p.q, tw) : null;
      const space = p.space != null ? p.space : (p.marks in SPACE ? SPACE[p.marks] : 48), lines = p.lines || null;
      const one = !lines && space === 0 && p.marks === 1 && !p.ad && p.line !== false; // a one-mark answer goes on a line under the words
      const inline = one && !p.diagram && text && text.rows.length === 1 && text.w + 34 < tw; // or beside them, when there is room
      const dia = p.diagram, dh = dia ? dia.h + 3 : 0, paperH = p.paper ? (p.paper === 'iso' ? 70 : 85) : 0;
      const lineW = lines ? Math.min(62, (w - ind) / Math.min(lines.length, w > 120 ? 3 : 1)) : 0, perRow = lines ? Math.max(1, Math.floor((w - ind) / lineW)) : 1;
      const linesH = lines ? Math.ceil(lines.length / perRow) * 8 : 0;
      const base0 = text ? text.rows[0].base : 3.7, th = Math.max(tall, (text ? text.h : 0) + drop);
      const h = (pre ? pre.h + 2 : 0) + Math.max(th, inline ? 7 : 4) + 1.2 + dh + (space ? space + 1.5 : 0) + linesH + (one && !inline ? 7.5 : 0) + (paperH ? paperH + 3 : 0) + 2.5;
      return { h, base: base0, th, top: pre ? pre.rows[0].base : base0 + drop, draw(x, y) {
        if (pre) { MT.draw(doc, pre, x, y); y += pre.h + 2; }
        const base = base0 + drop;
        const yTop = y;
        if (lab) { K.font(doc, true, S); doc.text(lab, x, y + base); }
        if (text) MT.draw(doc, text, x + ind, y + drop);
        if (inline) { doc.setDrawColor(...GREY); doc.setLineWidth(0.25); const u = p.unit ? 3 + doc.getTextWidth(p.unit) : 0; doc.line(x + ind + text.w + 3, y + base + 0.8, x + w - 11 - u, y + base + 0.8); if (p.unit) { K.font(doc, false, S); doc.text(p.unit, x + w - 11, y + base, { align: 'right' }); } }
        y += Math.max(th, inline ? 7 : 4) + 1.2;
        if (dia) { dia.draw(K.drawApi(doc, x + Math.max(ind, (w - (dia.w || 60)) / 2), y, COL)); if ((dia.w || 60) > w) warn('diagram wider than its column'); y += dh; }
        let my = y - 3;
        if (space) {
          doc.setDrawColor(190, 197, 206); doc.setFillColor(248, 249, 250); doc.setLineWidth(0.25); doc.roundedRect(x + ind, y, w - ind, space, 1.2, 1.2, 'FD');
          if (!lines && !p.ad && p.line !== false) {
            const u = p.unit ? 2 + (K.font(doc, false, S), doc.getTextWidth(p.unit)) : 0, end = x + w - 13;
            const from = Math.max(end - u - 34, x + ind + 16); if (end - u - from < 14) warn('answer line too short');
            K.font(doc, false, 8.5, GREY); doc.text('Answer', from - 13, y + space - 3.2);
            doc.setDrawColor(...GREY); doc.line(from, y + space - 2.6, end - u, y + space - 2.6);
            if (p.unit) { K.font(doc, false, S); doc.text(p.unit, end, y + space - 3.2, { align: 'right' }); }
          }
          y += space + 1.5; my = y - 4.7;
        }
        if (lines) {
          lines.forEach((t, k) => { const lx = x + ind + (k % perRow) * lineW, ly = y + Math.floor(k / perRow) * 8 + 5; const m = lay(doc, t, 60); MT.draw(doc, m, lx, ly - m.rows[0].base); doc.setDrawColor(...GREY); doc.setLineWidth(0.25); doc.line(lx + m.w + 2, ly + 0.8, lx + lineW - (k === lines.length - 1 && (k % perRow) === perRow - 1 ? 11 : 4), ly + 0.8); });
          y += linesH; my = y - 3;
        }
        if (one && !inline) { K.font(doc, false, S); const u = p.unit ? 2 + doc.getTextWidth(p.unit) : 0, end = x + w - 11; doc.setDrawColor(...GREY); doc.setLineWidth(0.25); doc.line(x + ind, y + 5, Math.min(end - u, x + ind + 60), y + 5); if (p.unit) doc.text(p.unit, Math.min(end, x + ind + 60 + u), y + 4.4, { align: 'right' }); y += 7.5; my = y - 3; }
        if (paperH) { K.workSpace(doc, p.paper, x + ind, y, x + w - 11, y + paperH); if (p.paper === 'blank') { doc.setDrawColor(...FAINT); doc.setLineWidth(0.3); doc.rect(x + ind, y + 1, w - ind - 11, paperH - 1); } y += paperH + 3; }
        if (inline) my = y - 1.2 - Math.max(th, 7) + base;
        mark(p.marks, x + w - (space ? 2.5 : 0), inline || (!space && !lines && !dia && !paperH && !one && text && text.rows.length === 1) ? yTop + base : my);
      } };
    }
    /** a question as rows that must not be split */
    function blocks(q) {
      const many = q.parts.length > 1, x0 = L + 9, w0 = CW - 9, rows = [];
      const tag = mini && mini.calc === 'X' && q.calc != null ? (q.calc ? 'Calculator allowed' : 'No calculator') : '', tagH = tag ? 5 : 0;
      const intro = q.q ? lay(doc, q.q, w0 - 2) : null, dia = q.diagram, side = dia && q.side;
      const dw = dia ? dia.w || 60 : 0;
      if (dia && dw > w0) warn(q.slot + ' ' + q.id + ': diagram too wide');
      const partsAt = (w) => {
        const out = []; let i = 0;
        const n = side ? 1 : q.cols || 1, cw = (w - (n - 1) * 6) / n;
        while (i < q.parts.length) {
          const row = []; if (q.parts[i].full || n === 1) { row.push([q.parts[i], i, w]); i++; } else while (row.length < n && i < q.parts.length && !q.parts[i].full) { row.push([q.parts[i], i, cw]); i++; }
          const mk = (drops, tall) => row.map(([p, k, bw], j) => partBlock(p, many ? '(' + 'abcdefgh'[k] + ')' : '', bw, true, drops[j], tall)), first = mk(row.map(() => 0)), low = Math.max(...first.map((b) => b.base));
          const bl = row.length > 1 ? mk(first.map((b) => low - b.base), Math.max(...first.map((b) => b.th + low - b.base))) : first; // words in a row share one base line
          out.push({ h: Math.max(...bl.map((b) => b.h)), top: bl[0].top, draw: (x, y) => bl.forEach((b, j) => b.draw(x + j * (cw + 6), y)) });
        }
        return out;
      };
      const head = (h, top) => ({ h, draw: (y) => { if (tag) { K.font(doc, false, 8, GREY); doc.text(tag, x0, y + 3); y += tagH; } K.font(doc, true, S, COL); doc.text(String(q.n), L, y + (intro ? intro.rows[0].base : top || 3.8)); if (intro) MT.draw(doc, intro, x0, y); } });
      const ih = tagH + (intro ? intro.h + 2 : 0);
      if (side) {
        const pr = partsAt(w0 - dw - 5), ph = pr.reduce((a, b) => a + b.h, 0);
        rows.push({ h: ih + Math.max(ph, dia.h + 2), draw: (y) => { head(ih, pr[0].top).draw(y); let yy = y + ih; dia.draw(K.drawApi(doc, R - dw, yy, COL)); for (const b of pr) { b.draw(x0, yy); yy += b.h; } } });
      } else {
        const pr = partsAt(w0), dh = dia ? dia.h + 3 : 0;
        rows.push({ h: ih + dh + pr[0].h, draw: (y) => { head(ih, dia ? 0 : pr[0].top).draw(y); if (dia) dia.draw(K.drawApi(doc, x0 + (w0 - dw) / 2, y + ih, COL)); pr[0].draw(x0, y + ih + dh); } });
        for (const b of pr.slice(1)) rows.push({ h: b.h, draw: (y) => b.draw(x0, y) });
      }
      return rows;
    }

    /* front of the paper: the top of page 1 */
    doc.setFillColor(...COL); doc.rect(0, 0, 210, 34, 'F');
    K.font(doc, false, 9, K.tint(COL, 0.75)); doc.text(mini ? 'PRACTICE PAPER ON CHOSEN TOPICS' : P.top || '13+ COMMON ENTRANCE PRACTICE', L, 12);
    K.font(doc, true, 19, [255, 255, 255]); doc.text(P.name, L, 22);
    K.font(doc, false, 9.5, [255, 255, 255]); doc.text(P.minutes + ' minutes  ·  ' + total + ' marks  ·  ' + (mini && mini.calc === 'X' ? 'Each question says if you may use a calculator' : P.calc ? 'You may use a scientific calculator' : 'No calculator'), L, 29);
    K.font(doc, true, 9, [255, 255, 255]); doc.text('Paper ' + c.code, R, 12, { align: 'right' });
    let y = 43;
    K.font(doc, false, 9.5, GREY); doc.setDrawColor(...GREY); doc.setLineWidth(0.25);
    for (const [t, x, e] of [['Name', L, 96], ['Date', 102, 142], ['Score', 148, R]]) { K.font(doc, false, 9.5, GREY); doc.text(t, x, y); doc.line(x + doc.getTextWidth(t) + 2, y + 0.8, t === 'Score' ? e - 11 : e, y + 0.8); if (t === 'Score') doc.text('/ ' + total, e, y, { align: 'right' }); }
    if (pupil) { K.font(doc, false, 10, INK); doc.text(pupil, L + 13, y); }
    y += 5;
    const angle = qs.some((q) => q.parts.some((p) => /protractor|measure (the )?angle/i.test((p.q || '') + (p.pre || '') + (q.q || '')))), tools = angle ? ['You need a pencil, a ruler and a protractor.'] : P.since ? ['You need a pencil and a ruler.'] : [];
    const rules = [...(c.version > 0 ? tools : []), 'Answer as many questions as you can. If you get stuck, move on and come back later.', 'Show your working in the boxes. You can get marks for it, even if your answer is wrong.', 'Give units where they are needed. Write fractions in their simplest form.',
      P.top ? 'Shapes and angles are not drawn accurately unless the question says so. Charts, clocks and scales are accurate.' : 'Diagrams are not drawn accurately unless the question says so.', ...(P.mini === false ? ['Leave π and square roots in your answers unless the question says something else.'] : []), ...(P.long ? ['This paper is meant to be hard. You are not expected to finish. Full answers to some questions are better than a start on all of them.'] : []), ...(P.calc ? ['Write down what you typed into your calculator. Only round when the question tells you to.'] : [])];
    const rl = rules.map((t) => lay(doc, t, CW - 12, 9)), rh = rl.reduce((a, m) => a + m.h + 0.6, 0) + 5;
    doc.setFillColor(...K.tint(COL, 0.93)); doc.roundedRect(L, y, CW, rh, 2, 2, 'F');
    let ry = y + 2.5; for (const m of rl) { doc.setFillColor(...COL); doc.circle(L + 4, ry + m.rows[0].base - 1.1, 0.6, 'F'); MT.draw(doc, m, L + 7, ry); ry += m.h + 0.6; }
    y += rh + 7;
    for (const q of qs) {
      const before = RS.warnings.length, tall = (bs) => bs.reduce((a, b) => a + b.h, 0); let bl = blocks(q), h = tall(bl);
      if (P.long && y + h > BOTTOM && h < BOTTOM - 28) { // a long problem has its own page: share the spare room among the working boxes
        const room = (p) => (p.space != null ? p.space : p.marks in SPACE ? SPACE[p.marks] : 48), want = q.parts.filter((p) => room(p) > 0), all = sum(want), spare = BOTTOM - 16 - h - 10;
        bl = blocks(Object.assign({}, q, { parts: q.parts.map((p) => (room(p) > 0 ? Object.assign({}, p, { space: room(p) + Math.min(24, (spare * p.marks) / all) }) : p)) })); h = tall(bl);
      }
      if (y + h > BOTTOM && y > 20) {
        // start on this page only if a good part of a long question fits; never leave a heading alone
        let fit = 0, k = 0; while (k < bl.length && y + fit + bl[k].h <= BOTTOM) fit += bl[k++].h;
        const whole = P.top && h < BOTTOM - 16 && (q.q || q.diagram || P.rank === 2 || P.mini === false) && q.parts.some((p) => !p.own); // 11+: parts stay with the words and pictures they need
        if (!k || whole || (fit < h * 0.3 && BOTTOM - y < 90)) { doc.addPage(); y = 16; }
      }
      for (const b of bl) { if (y + b.h > BOTTOM && y > 17) { doc.addPage(); y = 16; } if (y + b.h > BOTTOM + 3) warn('block taller than a page by ' + (y + b.h - BOTTOM).toFixed(0) + 'mm'); b.draw(y); y += b.h; }
      RS.warnings.splice(before, RS.warnings.length - before, ...RS.warnings.slice(before).map((m) => q.slot + ' ' + q.id + ': ' + m));
      y += GAPQ;
    }
    y = Math.min(y, Math.max(y - GAPQ, BOTTOM - 3)); // never a last page with only this line on it
    K.font(doc, true, 9.5, GREY); if (y + 3 <= BOTTOM + 3) doc.text('End of paper. Total: ' + total + ' marks. Now go back and check your answers.', 105, y + 3, { align: 'center' });
    const n = doc.getNumberOfPages();
    const foot = (d, i, m, note) => K.footer(d, c.code, i, m, note);
    for (let i = 1; i <= n; i++) { doc.setPage(i); foot(doc, i, n, 'Practice paper, not an official exam paper'); }

    /* ---------- mark scheme ---------- */
    const ans = K.newDoc(fonts, 'Mark scheme ' + c.code), X1 = L + 9, X2 = L + 18, WW = CW - 18 - 16;
    ans.setFillColor(40, 48, 64); ans.rect(0, 0, 210, 30, 'F');
    K.font(ans, false, 9, [190, 196, 208]); ans.text('MARK SCHEME  ·  ' + P.name, L, 11); K.font(ans, true, 17, [255, 255, 255]); ans.text('Answers and marks', L, 21); K.font(ans, true, 9, [255, 255, 255]); ans.text('Paper ' + c.code, R, 11, { align: 'right' });
    y = 35;
    const guide = lay(ans, '**M** marks are for a correct method, even if the answer is wrong. **A** marks are for a correct answer that follows from a method. **B** marks need no working. Give full marks for a correct answer unless the question asks for working. If an early mistake is carried forward correctly, still give the later method marks.', CW, 8.5);
    MT.draw(ans, guide, L, y, { color: GREY }); y += guide.h + 4;
    const page = () => { ans.addPage(); y = 14; };
    for (const q of qs) {
      const names = q.topics.map((t) => { const k = RS.catalogueByCode && RS.catalogueByCode[t]; const tt = RS.topics[t] && RS.topics[t].title; return t + (tt || k ? ' ' + K.plainTitle(tt || k.title) : ''); });
      const sch = [...new Set(q.parts.flatMap((p) => p.s || []))].sort(), prac = [names.length ? 'To practise: ' + names.join(',  ') : '', sch.length ? 'Scholarship topics: ' + sch.join(', ') : ''].filter(Boolean).join('.  ');
      const pr = prac ? lay(ans, prac, CW - 6, 8) : { h: 0 };
      const items = q.parts.map((p, i) => {
        const w = (p.w || []).map(([m, t]) => [m, lay(ans, t, WW, 9)]), a = lay(ans, '**Answer: ' + p.a + '**', WW, 9.5), note = p.note ? lay(ans, p.note, WW, 8.5) : null;
        const h = w.reduce((s, [, l]) => s + l.h, 0) + a.h + (note ? note.h : 0) + (p.ad ? p.ad.h + 3 : 0) + 2;
        return { h, draw(y0) {
          let yy = y0; if (q.parts.length > 1) { K.font(ans, true, 9.5, INK); ans.text('(' + 'abcdefgh'[i] + ')', X1, yy + 3.5); }
          for (const [m, l] of w) { MT.draw(ans, l, X2, yy); if (m) { K.font(ans, true, 8.5, GREY); ans.text(m, R - 2, yy + l.rows[0].base, { align: 'right' }); } yy += l.h; }
          MT.draw(ans, a, X2, yy, { color: [20, 110, 60] }); if (!w.length) { K.font(ans, true, 8.5, GREY); ans.text('B' + p.marks, R - 2, yy + a.rows[0].base, { align: 'right' }); } yy += a.h;
          if (note) { MT.draw(ans, note, X2, yy, { color: GREY }); yy += note.h; }
          if (p.ad) p.ad.draw(K.drawApi(ans, X2, yy + 1, [20, 110, 60]));
        } };
      });
      if (y + 9.6 + pr.h + items[0].h > BOTTOM) page();
      ans.setFillColor(...K.tint(COL, 0.9)); ans.rect(L, y, CW, 7, 'F'); K.font(ans, true, 10, COL); ans.text('Question ' + q.n + '   ' + q.title, L + 3, y + 4.9); K.font(ans, true, 9, COL); ans.text('____ / ' + q.marks, R - 2, y + 4.9, { align: 'right' }); y += 8;
      if (pr.h) MT.draw(ans, pr, L + 3, y, { color: GREY }); y += pr.h + 1.5;
      for (const it of items) { if (y + it.h > BOTTOM) page(); it.draw(y); y += it.h; }
      y += 2;
    }
    const m = ans.getNumberOfPages(); for (let i = 1; i <= m; i++) { ans.setPage(i); foot(ans, i, m, 'Mark scheme'); }
    return { sheet: doc, answers: ans, questions: qs, code: c.code, marks: total, minutes: P.minutes, name: P.name, missed: made ? made.missed : [] };
  };
})();
