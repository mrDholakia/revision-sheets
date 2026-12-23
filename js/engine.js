/* Unstuck. Copyright (c) 2026 Mr Dholakia. All rights reserved. See LICENSE. */
/* Unstuck engine: topic registry, seeded randomness and maths formatting.
 *
 * CONTENT AUTHORING GUIDE (read this before writing a content/*.js file)
 * --------------------------------------------------------------------
 * Register one topic per lesson objective code (the codes in catalogue.js):
 *
 *   RS.topic('7.03.05', {
 *     title: 'Expanding single brackets',          // optional, overrides catalogue title
 *     notes: ['Multiply **every** term inside ...', ...],   // 3–5 short bullet points
 *     example: { q: 'Expand 3(2x + 5)', steps: ['3 × 2x = 6x', '3 × 5 = 15'], a: '6x + 15' },
 *     tips: ['Watch out: ...', 'Check by ...'],    // 1–3 bullets: common mistakes and advice
 *     support: r => Q,   core: r => Q,   extend: r => Q,
 *   });
 *
 * Each tier function gets a seeded random helper `r` and returns a question object Q:
 *   { q: 'Question text', a: 'Final answer', w: ['working line', ...] (optional),
 *     parts: [{ q, a, w }] (optional: (a), (b) ... sub-questions instead of q/a),
 *     calc: true|false (optional: calculator allowed; default not shown) }
 * Use r.int, r.pick, r.nz ... for numbers. For a fixed bank use r.pick([...Q objects]).
 * A diagram (optional) is { h: heightMm, draw: (d) => { ... } } on Q or example; d is a
 * small drawing API (see pdf.js: d.line, d.poly, d.text, d.circle, d.rightAngle, d.angleArc).
 *
 * Maths text markup (all text fields):
 *   x^2  x^{10}  -> superscripts        {3|4}  -> stacked fraction 3/4    2{1|3} -> mixed number
 *   **bold**                             use × ÷ − (U+2212 minus) ≤ ≥ π √ ° freely
 *   \n -> new line
 */
(function () {
  const RS = (window.RS = window.RS || {});
  RS.topics = {};

  RS.topic = function (code, def) {
    if (RS.topics[code]) console.warn('Duplicate topic', code);
    RS.topics[code] = Object.assign({ code }, def);
  };

  /* ---------- seeded RNG (mulberry32 from a string hash) ---------- */
  function hash(str) {
    let h = 1779033703 ^ str.length;
    for (let i = 0; i < str.length; i++) {
      h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
      h = (h << 13) | (h >>> 19);
    }
    return (h >>> 0) || 1;
  }
  RS.rng = function (seedStr) {
    let a = hash(seedStr);
    const next = () => {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const r = {
      next,
      int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
      /** non-zero integer in [lo, hi] */
      nz: (lo, hi) => { let v; do { v = r.int(lo, hi); } while (v === 0); return v; },
      /** integer in [lo, hi] not in the excluded list */
      not: (lo, hi, excl) => { let v, n = 0; do { v = r.int(lo, hi); } while (excl.includes(v) && ++n < 200); return v; },
      pick: (arr) => arr[Math.floor(next() * arr.length)],
      shuffle: (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
      sign: () => (next() < 0.5 ? -1 : 1),
      chance: (p) => next() < p,
      /** decimal with dp places in [lo, hi] */
      dec: (lo, hi, dp) => Math.round((lo + next() * (hi - lo)) * 10 ** dp) / 10 ** dp,
      letter: () => r.pick(['a', 'b', 'c', 'm', 'n', 'p', 'x', 'y', 'k', 't']),
      name: () => r.pick(['Amara', 'Ben', 'Chloe', 'Dev', 'Ella', 'Finn', 'Grace', 'Hari', 'Isla', 'Jai', 'Kai', 'Leah', 'Maya', 'Noah', 'Priya', 'Sam', 'Zara']),
    };
    return r;
  };

  /* ---------- formatting helpers ---------- */
  const M = '−'; // proper minus sign
  const F = (RS.fmt = {});
  F.MINUS = M;
  /** number with proper minus, thousands spaces optional */
  F.n = (v, opts = {}) => {
    if (typeof v !== 'number') return String(v);
    let s = opts.dp != null ? Math.abs(v).toFixed(opts.dp) : String(+Math.abs(v).toFixed(10));
    if (opts.sep) { const [i, d] = s.split('.'); s = i.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + (d ? '.' + d : ''); }
    return (v < 0 ? M : '') + s;
  };
  /** number in brackets if negative: (−3) */
  F.b = (v) => (v < 0 ? '(' + F.n(v) + ')' : F.n(v));
  /** coefficient-term: term(3,'x') = 3x, term(1,'x') = x, term(-1,'x') = −x */
  F.term = (c, v = '') => {
    if (!v) return F.n(c);
    if (c === 1) return v;
    if (c === -1) return M + v;
    return F.n(c) + v;
  };
  /** linear/poly expression from [[coef, var], ...] dropping zeros: expr([[3,'x'],[-5,'']]) = 3x − 5 */
  F.expr = (terms) => {
    let out = '';
    for (const [c, v] of terms) {
      if (c === 0) continue;
      const t = F.term(Math.abs(c), v);
      if (!out) out = (c < 0 ? M : '') + t;
      else out += (c < 0 ? ' ' + M + ' ' : ' + ') + t;
    }
    return out || '0';
  };
  /** a op b with signed second number shown as + / − : signed(5) = '+ 5', signed(-3) = '− 3' */
  F.signed = (v) => (v < 0 ? M + ' ' + F.n(-v) : '+ ' + F.n(v));
  F.gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  F.lcm = (a, b) => Math.abs(a * b) / F.gcd(a, b);
  /** fraction markup, simplified if simplify true; whole numbers shown plainly */
  F.frac = (n, d, simplify = true) => {
    if (d < 0) { n = -n; d = -d; }
    if (simplify) { const g = F.gcd(n, d) || 1; n /= g; d /= g; }
    if (d === 1) return F.n(n);
    return (n < 0 ? M : '') + '{' + Math.abs(n) + '|' + d + '}';
  };
  /** mixed number markup from improper n/d */
  F.mixed = (n, d) => {
    const g = F.gcd(n, d) || 1; n /= g; d /= g;
    const neg = n < 0; n = Math.abs(n);
    const w = Math.floor(n / d), rem = n % d;
    const s = rem === 0 ? String(w) : (w ? w : '') + '{' + rem + '|' + d + '}';
    return (neg ? M : '') + s;
  };
  /** round to dp decimal places (as number) */
  F.round = (v, dp) => Math.round((v + Number.EPSILON) * 10 ** dp) / 10 ** dp;
  /** round to sf significant figures (as number) */
  F.sf = (v, sf) => { if (v === 0) return 0; const p = sf - Math.ceil(Math.log10(Math.abs(v))); return Math.round(v * 10 ** p) / 10 ** p; };
  /** power markup: pow('a', 5) = a^{5} */
  F.pow = (base, e) => (e === 1 ? base : base + '^{' + F.n(e) + '}');
  /** money £3.50 */
  F.money = (v) => '£' + v.toFixed(2);
  F.ord = (n) => n + (['th', 'st', 'nd', 'rd'][(n % 100 > 10 && n % 100 < 14) ? 0 : n % 10] || 'th');

  /* ---------- sheet codes ---------- */
  const ALPH = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
  RS.newSheetCode = function () {
    let s = '';
    const buf = new Uint32Array(8);
    (window.crypto || window.msCrypto).getRandomValues(buf);
    for (let i = 0; i < 8; i++) s += ALPH[buf[i] % ALPH.length];
    return s.slice(0, 4) + '-' + s.slice(4);
  };

  /* ---------- sheet codes that carry the whole sheet ----------
     Version 3 layout (bits): version (2) · sheet type (3) · notes on/off (1) · random number (10) · number of topics (gamma)
     · topic list · pages. Topics are stored in curriculum order by their position in RS.CODEBOOK: either 9 bits each,
     or the first in 9 bits and then the gap to the next one in a short variable-length form, whichever is shorter,
     so topics from the same unit cost only a few bits each. Pages: one bit "all 1 page", else a short number per topic.
     Bits are written 5 at a time as letters/digits, and the last character is a check character (Luhn mod 32), so a
     mistyped code is rejected instead of making the wrong sheet. Version 1 and 2 codes (made 14 Dec 2026, up to 8 topics) still decode.
     The code is also the seed for every question, so the same code always makes the same sheet and answers. */
  const C32 = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; // no 0, 1, I or O
  const TIER_IDS = ['SC', 'CE', 'C', 'E', 'S']; // append only
  // Luhn mod 32 check character: catches every single wrong character and almost every swap of neighbours
  const check = (vals) => {
    let factor = 2, sum = 0;
    for (let i = vals.length - 1; i >= 0; i--) {
      const add = factor * vals[i];
      sum += Math.floor(add / 32) + (add % 32);
      factor = factor === 2 ? 1 : 2;
    }
    return (32 - (sum % 32)) % 32;
  };
  const BAD = { error: 'That code does not look right. Check each character.' };

  function writer() {
    const bits = [];
    const put = (v, n) => { for (let i = n - 1; i >= 0; i--) bits.push((v >> i) & 1); };
    // Elias gamma code for n >= 1: 1 → "1", 2 → "010", 3 → "011", 4 → "00100" …
    const gamma = (n) => { const len = Math.floor(Math.log2(n)); put(0, len); put(n, len + 1); };
    return { bits, put, gamma };
  }

  /** Put topics in curriculum order (the order a rebuilt sheet uses). */
  RS.sortTopics = (topics) => topics.slice().sort((a, b) => RS.CODEBOOK.indexOf(a.code) - RS.CODEBOOK.indexOf(b.code));

  RS.MAX_TOPIC_PAGES = 8; // pages of one topic (more would repeat questions); there is no limit on the whole sheet

  // few: the questions-only sheet of 2 questions a topic, made after a game (version 0; every other new sheet is version 3)
  RS.encodeSheet = function ({ topics, tier, notes, few }, seed10) {
    const ts = RS.sortTopics(topics);
    if (!ts.length) throw new Error('A sheet code needs at least 1 topic');
    const idx = ts.map((t) => {
      const i = RS.CODEBOOK.indexOf(t.code);
      if (i < 0) throw new Error('Topic not in codebook: ' + t.code);
      return i;
    });
    const pages = ts.map((t) => Math.min(RS.MAX_TOPIC_PAGES, Math.max(1, t.pages || 1)));
    const build = (gapMode) => {
      const w = writer();
      w.put(few ? 0 : 3, 2); w.put(Math.max(0, TIER_IDS.indexOf(tier)), 3); w.put(notes ? 1 : 0, 1); w.put(seed10 & 1023, 10);
      w.gamma(ts.length); w.put(gapMode ? 1 : 0, 1);
      idx.forEach((v, i) => (gapMode && i ? w.gamma(v - idx[i - 1]) : w.put(v, 9)));
      const multi = pages.some((n) => n > 1);
      w.put(multi ? 1 : 0, 1);
      if (multi) pages.forEach((n) => w.gamma(n));
      return w.bits;
    };
    const a = build(false), b = build(true);
    const bits = b.length < a.length ? b : a;
    while (bits.length % 5) bits.push(0);
    const vals = [];
    for (let i = 0; i < bits.length; i += 5) vals.push(bits.slice(i, i + 5).reduce((x, y) => x * 2 + y, 0));
    vals.push(check(vals));
    return vals.map((v) => C32[v]).join('').match(/.{1,4}/g).join('-');
  };

  /** Read a sheet code. Returns { topics, tier, notes, code } or { error }. */
  RS.decodeSheet = function (input) {
    const raw = String(input || '').toUpperCase().replace(/[\s\-–—_.]/g, '');
    if (!raw) return { error: 'Type the sheet code from the bottom of your sheet.' };
    if (/[01IO]/.test(raw)) return { error: 'Sheet codes never use 0, 1, I or O. Check the code on your sheet.' };
    if (/[^0-9A-Z]/.test(raw) || raw.length < 6) return BAD;
    const vals = [...raw].map((c) => C32.indexOf(c));
    const body = vals.slice(0, -1);
    if (check(body) !== vals[vals.length - 1]) return { error: 'That code does not look right. Check each character, or ask for the link to the sheet.' };
    const bits = [];
    for (const v of body) for (let i = 4; i >= 0; i--) bits.push((v >> i) & 1);
    let p = 0;
    const get = (n) => { let v = 0; for (let i = 0; i < n; i++) { if (p >= bits.length) throw BAD; v = v * 2 + bits[p++]; } return v; };
    const gamma = () => { let z = 0; while (get(1) === 0) { if (++z > 9) throw BAD; } return z ? (1 << z) + get(z) : 1; };
    const topicAt = (i) => { const code = RS.CODEBOOK[i]; if (!code || !RS.topics[code]) throw BAD; return code; };
    try {
      const version = get(2);
      const tier = TIER_IDS[get(version === 1 ? 2 : 3)], notes = get(1) === 1;
      if (!tier) throw BAD;
      const topics = [];
      if (version === 1) {
        get(16);
        while (bits.length - p >= 12) topics.push({ code: topicAt(get(9)), pages: get(3) + 1 });
      } else {
        get(10);
        const n = version === 2 ? get(3) + 1 : gamma(), gapMode = get(1) === 1;
        let prev = -1;
        for (let i = 0; i < n; i++) { prev = gapMode && i ? prev + gamma() : get(9); topics.push({ code: topicAt(prev), pages: 1 }); }
        if (get(1)) for (const t of topics) { t.pages = gamma(); if (t.pages > RS.MAX_TOPIC_PAGES) throw BAD; }
        if (bits.length - p >= 5) throw BAD;
      }
      if (version === 0 && (notes || topics.some((t) => t.pages > 1))) throw BAD;
      if (!topics.length || bits.slice(p).some((b) => b)) throw BAD;
      if (version < 3 && topics.reduce((a, t) => a + t.pages, 0) > 8) throw BAD;
      if (new Set(topics.map((t) => t.code)).size !== topics.length) throw BAD;
      return { topics, tier, notes, few: version === 0, code: raw.match(/.{1,4}/g).join('-') };
    } catch (e) {
      if (e === BAD) return BAD;
      throw e;
    }
  };

  /** A new code for this sheet (random number + the choices). */
  RS.makeSheetCode = function (sheet) {
    const buf = new Uint16Array(1);
    (window.crypto || window.msCrypto).getRandomValues(buf);
    return RS.encodeSheet(sheet, buf[0] & 1023);
  };

  /** Question levels for each sheet type. */
  RS.TIERS = {
    SC: { name: 'Support & Core', levels: ['support', 'core'] },
    CE: { name: 'Core & Stretch', levels: ['core', 'extend'] },
    S: { name: 'Support only', levels: ['support'] },
    C: { name: 'Core only', levels: ['core'] },
    E: { name: 'Stretch only', levels: ['extend'] },
  };

  /** Build n questions for one topic (default 2). tier: 'SC', 'CE', 'C' or 'E'.
      With two levels, the first half are the easier level and the second half the harder one.
      Each question has its own seed (level + its number within that level). Repeats are re-rolled. */
  RS.questionsFor = function (code, tier, sheetCode, n = 2) {
    const t = RS.topics[code];
    const levels = (RS.TIERS[tier] || RS.TIERS.SC).levels;
    const per = Math.ceil(n / levels.length);
    const seen = new Set();
    const out = [];
    for (let i = 0; i < n; i++) {
      const lvl = levels[Math.min(levels.length - 1, Math.floor(i / per))];
      const j = i - levels.indexOf(lvl) * per;
      let q;
      for (let k = 0; k < 8; k++) {
        const r = RS.rng(sheetCode + '|' + code + '|' + lvl + '|' + j + (k ? '|' + k : ''));
        try { q = t[lvl](r); } catch (e) { console.error('Generator failed', code, lvl, e); q = { q: 'This question could not be made. Please tell your teacher the sheet code.', a: '—' }; break; }
        const key = JSON.stringify([q.q, q.a, (q.parts || []).map((p) => [p.q, p.a])]);
        if (!seen.has(key)) { seen.add(key); break; }
      }
      // Years 5 and 6 are non-calculator unless a question says otherwise
      if (q.calc == null && +code[0] <= 6) q = Object.assign({}, q, { calc: false });
      q = RS.applySpace(code, lvl, q);
      out.push(Object.assign({ level: lvl }, q));
    }
    return out;
  };

  /** Questions per topic: the notes page holds 2, every question-only page holds 4. */
  RS.questionCount = (pages, notes) => (notes ? 2 + 4 * (pages - 1) : 4 * pages);

  /* Working space for drawing questions. Default is dotted space.
     'grid'  = 5 mm squared paper (graphs, tables, nets, plans)
     'blank' = plain space (constructions and protractor drawings)
     A string applies to the whole question; { a: 'grid' } to one part. A drawing part gets 3x the usual share
     of the space. A question or part can also set grid: true | 'grid' | 'blank' | 'iso' itself
     ('iso' = isometric dotty paper). A question with parts and a panel can set diagram.under: true to put its
     diagram on the left under the question text, so the panel runs the full height of the question. */
  /* Printed at the foot of every page of every PDF. */
  RS.DISCLAIMER = 'Made with AI (Claude). Checked carefully, but AI can make mistakes. If a question or an answer looks wrong, tell your teacher.';
  /* Known issues, by topic code: one short line printed above the footer on that topic's sheet pages.
     Use it when notes had to leave something out for space, when a key cannot show a drawing, or when the
     printed space may be too small. Remove the entry when the issue is fixed. */
  RS.KNOWN = {
    '7.08.02': 'the answers describe the finished drawing in words. No drawn answer is shown.',
    '7.08.03': 'the answers describe the finished drawing in words. No drawn answer is shown.',
    '7.08.06': 'the answers describe the finished views in words. No drawn answer is shown.',
    '7.08.07': 'the answers describe the finished drawing in words. No drawn answer is shown.',
    '8.05.02': 'the working space may be too small for the construction. Use plain paper if you need to.',
    '8.05.03': 'the working space may be too small for the construction. Use plain paper if you need to.',
    '8.05.04': 'the working space may be too small for the construction. Use plain paper if you need to.',
    '8.05.05': 'the working space may be too small for the construction. Use plain paper if you need to.',
    '8.05.06': 'the working space may be too small for the construction. Use plain paper if you need to.',
  };
  const B = 'blank', G = 'grid', ALL = (k) => ({ support: k, core: k, extend: k });
  RS.SPACE = {
    '5.13.04': { support: B, core: { a: B }, extend: B }, '5.13.05': { support: B, core: B, extend: { b: B } },
    '6.01.02': { core: G },
    '6.06.02': { extend: B }, '6.06.03': { extend: { a: G } },
    '6.07.03': ALL(B), '6.07.04': ALL(B),
    '7.08.01': { core: G }, '7.08.06': { core: G, extend: G },
    '7.10.06': { extend: G }, '7.17.02': { support: G, core: G }, '7.17.03': { core: G, extend: G },
    '8.02.02': { core: G, extend: G }, '8.04.04': { core: { b: G }, extend: { a: G } },
    '8.05.01': ALL(B), '8.05.02': ALL(B), '8.05.03': ALL(B), '8.05.04': ALL(B), '8.05.05': ALL(B), '8.05.06': ALL(B),
    '8.06.04': { core: B, extend: B }, '8.06.05': ALL(B),
    '8.08.01': { support: { b: G }, core: { b: G }, extend: { a: G } }, '8.08.02': { support: { a: G }, core: { b: G } },
  };
  RS.applySpace = function (code, lvl, q) {
    const s = RS.SPACE[code] && RS.SPACE[code][lvl];
    if (!s) return q;
    if (typeof s === 'string') return q.grid != null ? q : Object.assign({}, q, { grid: s, parts: q.parts && q.parts.map((p) => (p.grid != null ? p : Object.assign({}, p, { grid: s }))) });
    if (!q.parts) return q;
    return Object.assign({}, q, { parts: q.parts.map((p, i) => { const k = s['abcdef'[i]]; return k && p.grid == null ? Object.assign({}, p, { grid: k }) : p; }) });
  };

  RS.LEVEL_NAMES ={ support: 'Support', core: 'Core', extend: 'Stretch' };
})();
