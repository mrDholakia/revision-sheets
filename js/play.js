/* Unstuck. Copyright (c) 2026 Mr Dholakia. All rights reserved. See LICENSE. */
/* Quick test and Spot the mistake: on-screen questions, one at a time.
 *
 * AUTHORING GUIDE (one file per unit in play/, e.g. play/y7-02.js)
 * ----------------------------------------------------------------
 *   RS.play('7.02.04', { quick: { id: r => Q, ... }, spot: { id: r => S, ... } });
 *
 * Leave out quick or spot when it does not suit the topic: the button is then not shown.
 * r is the seeded random helper from engine.js. Text uses the same maths markup as the sheets.
 * Return null to roll again. The ids are stored in the results: never reuse one for a different question.
 *
 * ROUND LENGTH: one question of each kind (each id), so the number of ids sets the number of lights,
 * from 3 to 7. Write as many kinds as the topic really has. Do not pad.
 *
 * Quick test:  { q, a, x: [[tag, text, feedback], [tag, text, feedback]], why, form }
 *   a = right answer. x = exactly two wrong answers, each from a mistake pupils really make.
 *   tag names the misconception in the results ('added-denominators'); feedback says what went wrong.
 *   why = short explanation of the right answer, shown after every answer, using the method in the notes.
 *   form: true when options may have equal values and only the form differs (7.5 and 7.50).
 *   The right answer must not stand out: if it is simplified, simplify the wrong ones too, and do not make
 *   it the only one with a certain whole number or size. No fillers that nobody would choose.
 * Spot the mistake:  { q, lines, got, a, why, fix, form }
 *   lines = the pupil's working, last line the answer. Put the ONE wrong line in its own [ ]:
 *     lines: ['2 × 5 = 10', ['2{1|5} = {10 × 1|5}'], '= {10|5} = 2']
 *   The wrong line must itself say something false (not a true sum used at the wrong time), and later lines
 *   must follow correctly from it. null lines are dropped: use RS.maybe(r, line) for a line that only
 *   sometimes appears, so the mistake is not always in the same place.
 *   got = the pupil's final answer, a = the right one. why = what the mistake is. fix = the correct working.
 *
 * Diagram (either game): diagram: { w, h, draw: (d) => {...}, alt } in mm, at most about 90 wide and 70 high. d has the
 *   same commands as the sheets (js/figure.js): line, poly, circle, text, arc, rightAngle, grid. alt says in words what is shown
 *   without giving the answer away. Picture answers (Quick test): pics: [for a, for x[0], for x[1]], each a diagram about
 *   40 wide; a and x still need short text ("graph through (0, 2)"), which is recorded and read out but not shown.
 *
 * Add calc: true to a question that needs a calculator (either game): the pupil is told before starting it.
 * Pupils have paper, so written methods are fine, but keep numbers friendly (denominators up to about 24).
 *
 * CALCULATOR SWITCH, for topics that work both ways: RS.play(code, { quick, spot, calc: { quick: {...}, spot: {...} } }).
 *   quick and spot are then the "calculator off" game and must not contain calc: true. calc holds the "calculator on" game,
 *   with numbers that make a calculator worth using. Write id: true there to use the same kind in both (for questions with
 *   no sum to do, such as "which calculation?"). Any other id must be new, because the results tell questions apart by id.
 *
 * If two options come out equal, the question is rolled again with the next number.
 */
(function () {
  const RS = window.RS;
  RS.plays = {};
  RS.play = (code, def) => { if (RS.plays[code]) console.warn('Duplicate play topic', code); 
    for (const m of ['quick', 'spot']) { const on = def.calc && def.calc[m]; for (const id in on || {}) if (on[id] === true) on[id] = def[m][id]; else if (def[m][id]) console.warn('Question id used twice', code, m, id); }
    RS.plays[code] = def; };
  /** the question kinds of a game; on = with the calculator switched on, for topics that have both */
  RS.playKinds = (code, mode, on) => { const d = RS.plays[code]; return (on && d.calc ? d.calc[mode] : d[mode]) || {}; };

  /* play/index.js lists which games each topic has, so a unit's questions are only fetched when a game is opened */
  RS.PLAY_INDEX = {};
  const V = (/\?.*$/.exec((document.currentScript && document.currentScript.src) || '') || [''])[0];
  const loading = {};
  const load = (code) => {
    if (RS.plays[code]) return Promise.resolve();
    const file = `play/y${code[0]}-${code.slice(2, 4)}.js`;
    return (loading[file] = loading[file] || new Promise((yes, no) => {
      const el = document.createElement('script');
      el.src = file + V; el.onload = yes; el.onerror = () => { delete loading[file]; no(new Error('could not load ' + file)); };
      document.head.appendChild(el);
    }));
  };
  RS.canPlay = (code, mode) => (RS.PLAY_INDEX[code] || '').includes(mode[0]);
  /** lights in a round: one question of each kind, at least 3 and at most 7 */
  RS.roundLength = (code, mode, on) => Math.max(3, Math.min(7, Object.keys(RS.playKinds(code, mode, on)).length));
  RS.maybe = (r, line) => (r.chance(0.5) ? line : null);

  /* ---------- making questions ---------- */
  /** value of a plain number, fraction or mixed number (with its unit), or null: used to spot equal options */
  RS.valueOf = function (text) {
    const s = String(text).replace(/\*\*/g, '').replace(/−/g, '-').replace(/(\d) (?=\d{3}\b)/g, '$1').replace(/(\d),(?=\d{3}\b)/g, '$1').trim();
    const m = /^(-?)(£?)(\d+(?:\.\d+)?)?(?:\{(\d+)\|(\d+)\})?\s*(%|[a-z°²³]*)$/i.exec(s);
    if (!m || (m[3] == null && m[4] == null)) return null;
    const v = (+(m[3] || 0)) + (m[4] ? +m[4] / +m[5] : 0);
    return { v: m[1] ? -v : v, unit: m[2] + m[6] };
  };
  const same = (a, b, form) => {
    if (String(a) === String(b)) return true;
    if (form) return false;
    const x = RS.valueOf(a), y = RS.valueOf(b);
    return !!(x && y && x.unit === y.unit && Math.abs(x.v - y.v) < 1e-9);
  };
  /** Build one question. Returns null if no good version is found (tools/checkplay.js looks for that). */
  RS.makePlay = function (code, mode, id, seed) {
    const make = RS.playKinds(code, mode)[id] || RS.playKinds(code, mode, true)[id];
    for (let k = 0; k < 300; k++) {
      const r = RS.rng(['play', code, mode, id, seed, k].join('|'));
      const q = make(r);
      if (!q) continue;
      if (mode === 'quick') {
        const t = [q.a, q.x[0][1], q.x[1][1]];
        if (same(t[0], t[1], q.form) || same(t[0], t[2], q.form) || same(t[1], t[2], q.form)) continue;
        const pic = (i) => (q.pics ? q.pics[i] : null);
        const options = r.shuffle([{ tag: 'right', text: q.a, ok: true, pic: pic(0) }, ...q.x.map(([tag, text, note], i) => ({ tag, text, note, ok: false, pic: pic(i + 1) }))]);
        return Object.assign({ code, mode, id, seed, options }, q);
      }
      if (same(q.got, q.a, q.form)) continue;
      const lines = q.lines.filter(Boolean);
      q.bad = lines.findIndex(Array.isArray);
      q.lines = lines.map((l) => (Array.isArray(l) ? l[0] : l));
      return Object.assign({ code, mode, id, seed, name: r.name() }, q);
    }
    return null;
  };

  /* ---------- maths markup to HTML ---------- */
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function run(atoms) {
    return atoms.map((a) => {
      let h;
      if (a.k === 'sp') return a.n > 1 ? '&emsp;' : ' ';
      if (a.k === 't') h = esc(a.s);
      else if (a.k === 'sup') h = `<sup>${esc(a.s)}</sup>`;
      else if (a.k === 'dot') h = `<span class="rdot">${esc(a.s)}<span class="sr"> recurring</span></span>`;
      else if (a.k === 'fr') h = `<span class="fr"><span>${run(a.n)}</span><span class="sr"> over </span><span>${run(a.d)}</span></span>`;
      else if (a.k === 'vec') h = `<span class="vec"><span>${run(a.n)}</span><span>${run(a.d)}</span></span>`;
      return a.b ? `<b>${h}</b>` : h;
    }).join('');
  }
  RS.html = (text) => String(text)
    .replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0') // keep 52 684 on one line
    .split('\n').map((l) => run(window.MT.parse(l))).join('<br>');

  /* ---------- record of what is played ----------
     One entry per question answered, plus one when a game starts. No names or personal details: "who" is a
     random number made on the device. Kept on the device (localStorage) and, if RS.PLAY_LOG_URL is set
     (see tools/play-results.gs), sent on to the teacher's Google Sheet. */
  RS.PLAY_LOG_URL = '';
  const KEY = 'rs-plays', MAX = 3000;
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage full or blocked */ } };
  const rid = () => Array.from(crypto.getRandomValues(new Uint32Array(2)), (n) => n.toString(36)).join('');
  RS.playLog = () => read(KEY, []);
  function record(entry) {
    let who = read('rs-who', ''); if (!who) { who = rid(); write('rs-who', who); }
    const log = RS.playLog();
    log.push(Object.assign({ key: rid(), when: new Date().toISOString(), who }, entry));
    write(KEY, log.slice(-MAX));
    send();
  }
  let sending = false;
  async function send() {
    if (!RS.PLAY_LOG_URL || sending) return;
    const batch = RS.playLog().filter((e) => !e.sent).slice(0, 50);
    if (!batch.length) return;
    sending = true;
    try {
      // text/plain keeps this a simple request, which Google Apps Script accepts
      const res = await fetch(RS.PLAY_LOG_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(batch) });
      const out = await res.json();
      if (out && out.ok) { const done = new Set(batch.map((e) => e.key)); write(KEY, RS.playLog().map((e) => (done.has(e.key) ? Object.assign(e, { sent: 1 }) : e))); }
    } catch (e) { /* offline: tried again after the next answer */ }
    sending = false;
  }

  const COLS = ['when', 'who', 'game', 'event', 'topic', 'question', 'seed', 'text', 'options', 'right', 'chosen', 'chosenText', 'correct', 'seconds', 'calculator'];
  RS.playCsv = () => {
    const cell = (v) => { let s = v == null ? '' : String(v); if (/^[=+\-@]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
    return '\ufeff' + [COLS, ...RS.playLog().map((e) => COLS.map((c) => e[c]))].map((r) => r.map(cell).join(',')).join('\r\n');
  };

  /* ---------- ready to recall ----------
     When to bring each topic back, kept only on this device: { code: { step, due, last } } with days as day numbers.
     A good round (at least 80% right) moves the topic on to a longer gap; any other round brings it back tomorrow. A good
     round played early changes nothing, because the gap is what helps. Nobody knows the best gaps, so these are kept simple. */
  const GAPS = [2, 7, 21, 60], RKEY = 'rs-recall';
  const dayNow = () => { const d = new Date(); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
  RS.recall = {
    all: () => read(RKEY, {}),
    put: (data) => write(RKEY, data),
    played(code, share) {
      const data = read(RKEY, {}), today = dayNow(), was = data[code], good = share >= 0.8;
      if (good && was && today < was.due) { was.last = today; } else {
        const step = good ? Math.min(GAPS.length - 1, was ? was.step + 1 : 0) : -1;
        data[code] = { step, due: today + (good ? GAPS[step] : 1), last: today };
      }
      write(RKEY, data);
      return data[code].due - today;
    },
    /** topics whose day has come, longest overdue first */
    due() { const data = read(RKEY, {}), today = dayNow(); return Object.keys(data).filter((c) => data[c].due <= today && RS.canPlay(c, 'quick')).sort((a, b) => data[a].due - data[b].due).map((code) => ({ code, ago: today - data[code].last })); },
  };
  const inDays = (n) => (n === 1 ? 'tomorrow' : n < 7 ? `in ${n} days` : n === 7 ? 'in a week' : n < 60 ? `in about ${Math.round(n / 7)} weeks` : 'in about 2 months');

  /* ---------- the player ---------- */
  const NAMES = { quick: 'Quick test', spot: 'Spot the mistake', mix: 'Mixed quiz', random: 'Randomiser' };
  let box, st;
  function setup() {
    box = document.createElement('dialog');
    box.className = 'play'; box.setAttribute('aria-labelledby', 'playTitle');
    document.body.appendChild(box);
    box.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.dataset.close != null) box.close();
      else if (b.dataset.opt != null) answerQuick(+b.dataset.opt);
      else if (b.dataset.line != null) answerSpot(+b.dataset.line);
      else if (b.dataset.dk != null) (st.rand ? reveal : st.mode === 'quick' ? answerQuick : answerSpot)(-1);
      else if (b.dataset.calc != null) flip();
      else if (b.dataset.show != null) reveal(false);
      else if (b.dataset.self) markSelf(b.dataset.self);
      else if (b.dataset.again != null) RS.startRandom(st.pick);
      else if (b.dataset.pdf != null) RS.makeSheetFor(st.missed, st.pick.tier, b, box.querySelector('.presult'));
      else if (b.dataset.next != null) next();
      else if (b.dataset.play) start(b.dataset.topic || st.code, b.dataset.play);
      else if (b.dataset.mix != null) startMix(st.codes);
      else if (b.dataset.csv != null) saveCsv();
    });
    box.addEventListener('close', () => { if (box.open) return; box.innerHTML = ''; document.body.style.overflow = ''; if (st && st.from && st.from.isConnected) st.from.focus(); });
  }
  const titleOf = (code) => (RS.topics[code] && RS.topics[code].title) || RS.catalogueByCode[code].title;
  function frame(body) {
    box.style.setProperty('--ycol', st.mix || st.rand ? 'var(--accent)' : `var(--y${st.code[0]})`);
    box.innerHTML = `<div class="phead"><div><small>${st.rand ? esc(st.pick.label) : st.mix ? `${st.codes.length} topics` : `${NAMES[st.mode]} · ${st.code}`}</small><h2 id="playTitle">${st.rand ? NAMES.random : st.mix ? NAMES.mix : esc(titleOf(st.code))}</h2></div>
      <button type="button" class="pclose" data-close aria-label="Close">✕</button></div><div class="pbody">${body}</div>`;
    box.scrollTop = 0;
  }

  /** the lights: green right, red wrong, orange don't know, the current one outlined */
  const LIGHT = { yes: ['✓', 'right'], no: ['✗', 'wrong'], dk: ['?', 'did not know'] };
  function bars() {
    const cells = Array.from({ length: st.len }, (_, i) => {
      const r = st.results[i], now = i === st.n - 1 && !r;
      return `<span class="${r || (now ? 'now' : '')}">${r ? LIGHT[r][0] : ''}</span>`;
    }).join('');
    const said = [`Question ${st.n} of ${st.len}`, ...st.results.map((r, i) => `question ${i + 1} ${LIGHT[r][1]}`)].join(', ');
    return `<div class="pbars" role="img" aria-label="${said}">${cells}</div>`;
  }
  function light(r) { st.results.push(r); box.querySelector('.pbars').outerHTML = bars(); }
  const tools = (q) => `<p class="ppaper">Have paper or a whiteboard ready for your working out.${q.calc ? ' <span class="pcalc">You need a calculator</span>' : ''}</p>`;
  /** the calculator switch, for topics with both versions. The choice is kept for the next topic; changing it starts a new round. */
  const CKEY = 'rs-calc';
  const calcOn = () => read(CKEY, false) === true;
  const calcSwitch = () => (st.both ? `<div class="pswitch"><button type="button" role="switch" aria-checked="${st.on}" data-calc><span class="ptrack"></span>Calculator ${st.on ? 'on' : 'off'}</button><span role="status">${st.fresh ? 'New round started' : ''}</span></div>` : '');
  function flip() {
    write(CKEY, !st.on);
    start(st.code, st.mode, null, st.results.length > 0);
    box.querySelector('[data-calc]').focus({ preventScroll: true });
  }
  const fig = (q) => (q.diagram ? `<div class="pfig">${RS.svg(q.diagram)}</div>` : '');
  const DONTKNOW = '<button type="button" class="pdk" data-dk>I don’t know</button>';
  const HONEST = '<p class="pdkmsg">Thanks for being honest. It’s better to say you don’t know than to guess, because now you can see what to learn next.</p>';

  async function start(code, mode, from, fresh) {
    if (!box) setup();
    if (!RS.plays[code]) {
      if (from) from.disabled = true;
      try { await load(code); } catch (e) { alert('Sorry, the questions did not load. Check your internet and try again.'); return; } finally { if (from) from.disabled = false; }
      if (box.open) return; // another game was opened while this one loaded
    }
    const both = !!RS.plays[code].calc, on = both && calcOn(), ids = Object.keys(RS.playKinds(code, mode, on));
    st = { code, mode, both, on, fresh, len: RS.roundLength(code, mode, on), from: from || (st && st.from), n: 0, results: [], seen: new Set(), queue: [], ids, r: RS.rng(rid()) };
    record(Object.assign({ game: mode, event: 'start', topic: code }, used()));
    if (!box.open) { box.showModal(); document.body.style.overflow = 'hidden'; }
    next();
  }
  RS.startPlay = start;

  const used = () => (st.both ? { calculator: st.on ? 'on' : 'off' } : {});

  /** Mixed quiz: Quick test questions from several topics, shuffled so the same topic never comes twice running.
      The topic is only named after the answer, because choosing the method is part of the practice. */
  async function startMix(codes, from) {
    if (!box) setup();
    codes = codes.filter((c) => RS.canPlay(c, 'quick'));
    if (codes.length < 2) return;
    if (from) from.disabled = true;
    try { await Promise.all(codes.map(load)); } catch (e) { alert('Sorry, the questions did not load. Check your internet and try again.'); return; } finally { if (from) from.disabled = false; }
    const r = RS.rng(rid()), n = codes.length, len = n < 4 ? 6 : n === 4 ? 8 : Math.min(10, n), order = [];
    while (order.length < len) { const lot = r.shuffle(codes); if (lot[0] === order[order.length - 1]) lot.push(lot.shift()); order.push(...lot); }
    st = { mix: true, codes, order: order.slice(0, len), code: order[0], mode: 'quick', len, from: from || (st && st.from), n: 0, results: [], seen: new Set(), used: {}, r };
    record({ game: 'mix', event: 'start', topic: codes.join(' ') });
    if (!box.open) { box.showModal(); document.body.style.overflow = 'hidden'; }
    next();
  }
  RS.startMix = startMix;
  /** next question kind for a topic in a mixed quiz: every kind once before any comes again */
  function mixKind(code) {
    if (!st.used[code] || !st.used[code].length) st.used[code] = st.r.shuffle(Object.keys(RS.plays[code].quick));
    return st.used[code].shift();
  }

  /* ---------- the randomiser ----------
     Ten questions from a run of units at one level. They are the practice sheets' own questions, so pupils work them out
     on paper, look at the answer and mark themselves. Each topic they miss can then have a page in a practice PDF. */
  const LEVELS = { S: 'support', C: 'core', E: 'extend' };
  const ONPAPER = /\b(draw|plot|shade|complete|fill in|measure|mark (each|it)|label the image)\b/i;
  /** a sheet question that can be done without the printed sheet, or null */
  RS.screenQuestion = (code, tier, seed) => {
    const lvl = LEVELS[tier];
    for (let k = 0; k < 8; k++) {
      let q; try { q = RS.applySpace(code, lvl, RS.topics[code][lvl](RS.rng(`${seed}|${code}|${lvl}|${k}`))); } catch (e) { console.error(e); continue; }
      const parts = q.parts || [];
      if (q.grid != null || parts.some((p) => p.grid != null)) continue;
      if (q.diagram && ONPAPER.test([q.q || '', ...parts.map((p) => p.q)].join(' '))) continue;
      return Object.assign({ level: lvl }, q);
    }
    return null;
  };
  /** pick: { codes, tier, label }. Spread across the run: it is cut into ten equal stretches and one topic is taken from each. */
  RS.startRandom = (pick, from) => {
    if (!box) setup();
    const seed = rid(), r = RS.rng(seed), can = pick.codes.filter((c) => RS.screenQuestion(c, pick.tier, 'look')), N = 10;
    if (!can.length) return false;
    let list = [];
    if (can.length >= N) for (let i = 0; i < N; i++) { const a = Math.floor((i * can.length) / N), b = Math.floor(((i + 1) * can.length) / N) - 1; list.push(can[r.int(a, b)]); }
    else while (list.length < N) { const lot = r.shuffle(can); if (lot.length > 1 && lot[0] === list[list.length - 1]) lot.push(lot.shift()); list.push(...lot); }
    list = can.length >= N ? r.shuffle(list) : list.slice(0, N);
    st = { rand: true, pick, order: list, code: list[0], mode: 'random', len: N, from: from || (st && st.from), n: 0, results: [], seen: new Set(), seed };
    record({ game: 'random', event: 'start', topic: list.join(' ') });
    if (!box.open) { box.showModal(); document.body.style.overflow = 'hidden'; }
    next();
    return true;
  };
  function nextRandom() {
    st.code = st.order[st.n];
    let q;
    for (let k = 0; k < 8; k++) { q = RS.screenQuestion(st.code, st.pick.tier, `${st.seed}|${st.n}|${k}`) || q; if (q && !st.seen.has(JSON.stringify([q.q, q.parts]))) break; }
    q = q || RS.screenQuestion(st.code, st.pick.tier, 'look');
    st.seen.add(JSON.stringify([q.q, q.parts])); st.q = q; st.n++; st.t0 = Date.now(); st.done = false;
    const calc = q.calc === true ? ' <span class="pcalc">You can use a calculator</span>' : q.calc === false || +st.code[0] <= 6 ? ' <span class="pcalc no">No calculator</span>' : '';
    const parts = (q.parts || []).map((p, i) => `<li><b>(${'abcdef'[i]})</b><div>${RS.html(p.q)}<div class="pans" hidden></div></div></li>`).join('');
    frame(`${bars()}<p class="ppaper">Work it out on paper or a whiteboard.${calc}</p>
      <div class="pq" tabindex="-1">${q.q ? RS.html(q.q) : 'Answer each part.'}</div>${q.diagram ? `<div class="pfig">${RS.svg(Object.assign({ alt: 'Diagram for this question' }, q.diagram))}</div>` : ''}
      ${parts ? `<ol class="pparts">${parts}</ol>` : '<div class="pans" hidden></div>'}
      <div class="pshow"><button type="button" class="primary" data-show>Show the answer</button>${DONTKNOW}</div><div class="pfeed" role="status"></div>`);
    box.querySelector('.pq').focus({ preventScroll: true });
  }
  function reveal(dk) {
    if (st.done) return; st.done = true;
    const q = st.q, list = q.parts || [q];
    box.querySelectorAll('.pans').forEach((el, i) => { const p = list[i]; el.hidden = false; el.innerHTML = `${(p.w || []).map((l) => `<div>${RS.html(l)}</div>`).join('')}<strong>Answer: ${RS.html(p.a)}</strong>`; });
    box.querySelector('.pshow').remove();
    const topic = `<p class="ptopic">Topic: ${st.code} ${esc(titleOf(st.code))}</p>`;
    if (dk) { settle('dk'); feedback(HONEST + topic, `<button type="button" class="primary" data-next>${st.n >= st.len ? 'Finish' : 'Next question'}</button>`); return; }
    feedback(`<p class="pyes">How did you do?</p><p>${q.parts ? 'Only count it as right if every part is right.' : 'Check your working as well as your answer.'}</p>${topic}`,
      '<button type="button" class="self yes" data-self="yes">✓ I got it right</button><button type="button" class="self no" data-self="no">✗ I made a mistake</button>');
  }
  function settle(r) {
    record({ game: 'random', event: 'answer', topic: st.code, question: st.q.level, text: [st.q.q || '', ...(st.q.parts || []).map((p) => p.q)].join(' '), chosen: r === 'dk' ? 'dont-know' : 'self-marked ' + (r === 'yes' ? 'right' : 'wrong'), correct: r === 'yes' ? 1 : 0, seconds: Math.round((Date.now() - st.t0) / 100) / 10 });
    light(r);
  }
  function markSelf(r) { settle(r); next(); }
  function finishRandom() {
    const by = {};
    st.results.forEach((x, i) => (by[st.order[i]] = by[st.order[i]] || []).push(x));
    const codes = Object.keys(by).sort();
    codes.forEach((c) => RS.recall.played(c, share(by[c])));
    st.missed = codes.filter((c) => share(by[c]) < 1);
    const rows = codes.map((c) => `<li><span class="mlights">${by[c].map((x) => `<span class="${x}" role="img" aria-label="${LIGHT[x][1]}">${LIGHT[x][0]}</span>`).join('')}</span><span class="mname">${c} ${esc(titleOf(c))}</span></li>`).join('');
    const n = st.missed.length;
    frame(`${bars()}<div class="pend"><h3 tabindex="-1">That’s all 10 questions.</h3><p>${n ? `You found ${n} topic${n > 1 ? 's' : ''} to work on. Make a practice PDF with ${n > 1 ? 'a page for each one' : 'a page for it'}: notes, a worked example and 2 questions.` : 'You got every one right. Try a wider choice of units, or the next level up.'}</p>
      ${n ? '<div class="presult result" role="status"></div>' : ''}<div class="pnext">${n ? `<button type="button" class="primary" data-pdf>Make my practice PDF</button>` : ''}<button type="button"${n ? '' : ' class="primary"'} data-again>10 new questions</button><button type="button" data-close>Back to topics</button></div>
      <ul class="mlist">${rows}</ul></div>`);
    box.querySelector('h3').focus({ preventScroll: true });
    document.dispatchEvent(new Event('rs-played'));
  }

  function next() {
    if (st.n >= st.len) return finish();
    if (st.rand) return nextRandom();
    let q = null;
    if (st.mix) st.code = st.order[st.n];
    for (let k = 0; st.mix && k < 12; k++) { q = RS.makePlay(st.code, 'quick', mixKind(st.code), rid().slice(0, 6)); if (q && !st.seen.has(q.q)) break; }
    for (let k = 0; !st.mix && k < 12; k++) { // try for a question not yet seen in this game
      if (!st.queue.length) { st.queue = st.r.shuffle(st.ids); if (st.queue.length > 1 && st.q && st.queue[0] === st.q.id) st.queue.push(st.queue.shift()); }
      q = RS.makePlay(st.code, st.mode, st.queue.shift(), rid().slice(0, 6));
      if (q && !st.seen.has(q.q)) break;
    }
    if (st.n) st.fresh = false;
    st.q = q; st.n++; st.seen.add(q.q); st.t0 = Date.now(); st.done = false;
    if (st.mode === 'quick') {
      frame(`${bars()}${calcSwitch()}${tools(q)}<div class="pq" tabindex="-1">${RS.html(q.q)}</div>${fig(q)}
        <div class="popts${q.pics ? ' pics' : ''}">${q.options.map((o, i) => `<button type="button" class="popt" data-opt="${i}"><span class="pl">${'ABC'[i]}</span><span class="pt">${o.pic ? RS.svg(Object.assign({ alt: o.text }, o.pic)) : RS.html(o.text)}</span></button>`).join('')}</div>
        ${DONTKNOW}<div class="pfeed" role="status"></div>`);
    } else {
      frame(`${bars()}${calcSwitch()}${tools(q)}<div class="pq" tabindex="-1">${RS.html(q.q)}</div>${fig(q)}
        <p class="pstep">${esc(q.name)}’s working has one mistake. Tap the first line that is wrong.</p>
        <div class="paper">${q.lines.map((l, i) => `<button type="button" class="pline" data-line="${i}"><span class="pt">${RS.html(l)}</span></button>`).join('')}</div>
        ${DONTKNOW}<div class="pfeed" role="status"></div>`);
    }
    box.querySelector('.pq').focus({ preventScroll: true });
  }

  const log = (chosen, chosenText, correct, right) => record(Object.assign({
    game: st.mix ? 'mix' : st.mode, event: 'answer', topic: st.code, question: st.q.id, seed: st.q.seed, text: st.q.q,
    options: st.mode === 'quick' ? st.q.options.map((o) => o.text).join('  /  ') : st.q.lines.join('  /  '),
    right, chosen, chosenText, correct: correct ? 1 : 0, seconds: Math.round((Date.now() - st.t0) / 100) / 10,
  }, used()));
  const mark = (el, cls, label) => { el.classList.add(cls); el.insertAdjacentHTML('beforeend', `<span class="pmark">${label}</span>`); };
  function feedback(html, button) {
    const f = box.querySelector('.pfeed');
    f.innerHTML = html;
    f.insertAdjacentHTML('afterend', `<div class="pnext">${button}</div>`);
    const b = box.querySelector('.pnext button');
    b.focus({ preventScroll: true });
    b.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  function answerQuick(i) {
    if (st.done) return; st.done = true;
    const q = st.q, o = i < 0 ? { tag: 'dont-know', text: '', ok: false } : q.options[i];
    box.querySelector('.pdk').remove();
    log(o.tag, o.text, o.ok, q.a);
    light(i < 0 ? 'dk' : o.ok ? 'yes' : 'no');
    box.querySelectorAll('.popt').forEach((b, k) => {
      b.disabled = true;
      if (q.options[k].ok) mark(b, 'good', '✓ Right answer');
      else if (k === i) mark(b, 'bad', '✗ Your answer');
    });
    feedback(`${i < 0 ? HONEST : o.ok ? '<p class="pyes">Yes, that’s right.</p>' : `<p class="pno">Not this time. ${RS.html(o.note)}</p>`}<p>${RS.html(q.why)}</p>${st.mix ? `<p class="ptopic">Topic: ${st.code} ${esc(titleOf(st.code))}</p>` : ''}`,
      `<button type="button" class="primary" data-next>${st.n >= st.len ? 'Finish' : 'Next question'}</button>`);
  }

  function answerSpot(i) {
    if (st.done) return; st.done = true;
    const q = st.q, ok = i === q.bad;
    box.querySelector('.pdk').remove();
    log(i < 0 ? 'dont-know' : 'line ' + (i + 1), i < 0 ? '' : q.lines[i], ok, 'line ' + (q.bad + 1));
    light(i < 0 ? 'dk' : ok ? 'yes' : 'no');
    box.querySelectorAll('.pline').forEach((b, k) => {
      b.disabled = true;
      if (k === q.bad) mark(b, 'bad', 'The mistake');
      else if (k === i) mark(b, 'picked', 'Your choice');
    });
    feedback(`${i < 0 ? HONEST : ok ? '<p class="pyes">Yes, you found it.</p>' : '<p class="pno">Not this line.</p>'}<p>${RS.html(q.why)}</p>
      <div class="pfix"><strong>Correct working</strong>${q.fix.map((l) => `<div>${RS.html(l)}</div>`).join('')}</div>`,
      `<button type="button" class="primary" data-next>${st.n >= st.len ? 'Finish' : 'Next question'}</button>`);
  }

  const share = (list) => list.filter((x) => x === 'yes').length / list.length;
  function finishMix() {
    const by = {};
    st.results.forEach((x, i) => (by[st.order[i]] = by[st.order[i]] || []).push(x));
    const rows = Object.keys(by).sort().map((c) => {
      RS.recall.played(c, share(by[c]));
      const lights = by[c].map((x) => `<span class="${x}" role="img" aria-label="${LIGHT[x][1]}">${LIGHT[x][0]}</span>`).join('');
      return `<li><span class="mlights">${lights}</span><span class="mname">${c} ${esc(titleOf(c))}</span>${share(by[c]) < 1 ? `<button type="button" data-play="quick" data-topic="${c}" aria-label="Quick test: ${esc(titleOf(c))}">Quick test</button>` : ''}</li>`;
    }).join('');
    const all = st.results.every((x) => x === 'yes');
    frame(`${bars()}<div class="pend"><h3 tabindex="-1">That’s the end of the mixed quiz.</h3><p>${all ? 'You got every one, even with the topics mixed up.' : 'Now you know which topics to work on.'} Each topic will come back in Ready to recall when it is time to try it again.</p>
      <ul class="mlist">${rows}</ul><div class="pnext"><button type="button" class="primary" data-mix>Play again</button><button type="button" data-close>Back to topics</button></div></div>`);
    box.querySelector('h3').focus({ preventScroll: true });
    document.dispatchEvent(new Event('rs-played'));
  }

  function finish() {
    if (st.rand) return finishRandom();
    if (st.mix) return finishMix();
    const back = RS.recall.played(st.code, share(st.results));
    document.dispatchEvent(new Event('rs-played'));
    const alt = st.mode === 'quick' ? 'spot' : 'quick';
    const other = RS.canPlay(st.code, alt) ? `<button type="button" data-play="${alt}">${NAMES[alt]}</button>` : '';
    st.fresh = false;
    frame(`${bars()}${calcSwitch()}<div class="pend"><h3 tabindex="-1">That’s the end of this round.</h3><p>${st.results.every((x) => x === 'yes') ? 'You got every one.' : 'Now you know what to work on. Tick this topic to make a practice sheet and read its notes.'}${RS.canPlay(st.code, 'quick') ? ` It will be ready to recall ${inDays(back)}.` : ''}</p>
      <div class="pnext"><button type="button" class="primary" data-play="${st.mode}">Play again</button>${other}<button type="button" data-close>Back to topics</button></div></div>`);
    box.querySelector('h3').focus({ preventScroll: true });
  }

  /* ---------- results on this device: open the page with #results ---------- */
  function saveCsv() {
    const url = URL.createObjectURL(new Blob([RS.playCsv()], { type: 'text/csv' }));
    const a = document.createElement('a'); a.href = url; a.download = 'Quick test and Spot the mistake results.csv';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 5000);
  }
  /** one row per question: how often it was answered, how often right, and what was chosen instead */
  RS.playSummary = () => {
    const rows = {};
    for (const e of RS.playLog()) {
      if (e.event !== 'answer') continue;
      const k = [e.topic, e.game, e.question].join('|');
      const w = rows[k] = rows[k] || { topic: e.topic, game: e.game, question: e.question, n: 0, right: 0, dk: 0, wrong: {} };
      w.n++; if (e.correct) w.right++; else if (e.chosen === 'dont-know') w.dk++; else w.wrong[e.chosen] = (w.wrong[e.chosen] || 0) + 1;
    }
    return Object.values(rows).sort((a, b) => (a.topic + a.game + a.question < b.topic + b.game + b.question ? -1 : 1));
  };
  RS.showPlayResults = function () {
    if (!box) setup();
    st = null;
    const rows = RS.playSummary();
    box.innerHTML = `<div class="phead plain"><div><small>For teachers</small><h2 id="playTitle">Results on this device</h2></div><button type="button" class="pclose" data-close aria-label="Close">✕</button></div>
      <div class="pbody">${rows.length ? `<div class="pscroll"><table><thead><tr><th>Topic</th><th>Game</th><th>Question</th><th>Answered</th><th>Right</th><th>Don’t know</th><th>Wrong choices</th></tr></thead><tbody>${rows.map((w) => `<tr><td>${w.topic}</td><td>${NAMES[w.game]}</td><td>${esc(w.question)}</td><td>${w.n}</td><td>${Math.round((100 * w.right) / w.n)}%</td><td>${w.dk || ''}</td><td>${Object.entries(w.wrong).sort((a, b) => b[1] - a[1]).map(([t, n]) => `${esc(t)} × ${n}`).join(', ')}</td></tr>`).join('')}</tbody></table></div>
      <div class="pnext"><button type="button" class="primary" data-csv>Download every answer (CSV)</button></div>` : '<p>Nothing has been played on this device yet.</p>'}</div>`;
    if (!box.open) box.showModal();
  };
  send(); // anything left over from last time
})();
