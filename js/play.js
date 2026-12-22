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
 * Add calc: true to a question that needs a calculator (either game): the pupil is told before starting it.
 * Pupils have paper, so written methods are fine, but keep numbers friendly (denominators up to about 24).
 * If two options come out equal, the question is rolled again with the next number.
 */
(function () {
  const RS = window.RS;
  RS.plays = {};
  RS.play = (code, def) => { if (RS.plays[code]) console.warn('Duplicate play topic', code); RS.plays[code] = def; };
  RS.canPlay = (code, mode) => !!(RS.plays[code] && RS.plays[code][mode] && Object.keys(RS.plays[code][mode]).length);
  /** lights in a round: one question of each kind, at least 3 and at most 7 */
  RS.roundLength = (code, mode) => Math.max(3, Math.min(7, Object.keys(RS.plays[code][mode]).length));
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
    const make = RS.plays[code][mode][id];
    for (let k = 0; k < 300; k++) {
      const r = RS.rng(['play', code, mode, id, seed, k].join('|'));
      const q = make(r);
      if (!q) continue;
      if (mode === 'quick') {
        const t = [q.a, q.x[0][1], q.x[1][1]];
        if (same(t[0], t[1], q.form) || same(t[0], t[2], q.form) || same(t[1], t[2], q.form)) continue;
        const options = r.shuffle([{ tag: 'right', text: q.a, ok: true }, ...q.x.map(([tag, text, note]) => ({ tag, text, note, ok: false }))]);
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

  const COLS = ['when', 'who', 'game', 'event', 'topic', 'question', 'seed', 'text', 'options', 'right', 'chosen', 'chosenText', 'correct', 'seconds'];
  RS.playCsv = () => {
    const cell = (v) => { let s = v == null ? '' : String(v); if (/^[=+\-@]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
    return '\ufeff' + [COLS, ...RS.playLog().map((e) => COLS.map((c) => e[c]))].map((r) => r.map(cell).join(',')).join('\r\n');
  };

  /* ---------- the player ---------- */
  const NAMES = { quick: 'Quick test', spot: 'Spot the mistake' };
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
      else if (b.dataset.dk != null) (st.mode === 'quick' ? answerQuick : answerSpot)(-1);
      else if (b.dataset.next != null) next();
      else if (b.dataset.play) start(st.code, b.dataset.play);
      else if (b.dataset.csv != null) saveCsv();
    });
    box.addEventListener('close', () => { if (box.open) return; box.innerHTML = ''; document.body.style.overflow = ''; if (st && st.from && st.from.isConnected) st.from.focus(); });
  }
  const titleOf = (code) => (RS.topics[code] && RS.topics[code].title) || RS.catalogueByCode[code].title;
  function frame(body) {
    box.style.setProperty('--ycol', `var(--y${st.code[0]})`);
    box.innerHTML = `<div class="phead"><div><small>${NAMES[st.mode]} · ${st.code}</small><h2 id="playTitle">${esc(titleOf(st.code))}</h2></div>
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
  const DONTKNOW = '<button type="button" class="pdk" data-dk>I don’t know</button>';
  const HONEST = '<p class="pdkmsg">Thanks for being honest. It’s better to say you don’t know than to guess, because now you can see what to learn next.</p>';

  function start(code, mode, from) {
    if (!box) setup();
    const ids = Object.keys(RS.plays[code][mode]);
    st = { code, mode, len: RS.roundLength(code, mode), from: from || (st && st.from), n: 0, results: [], seen: new Set(), queue: [], ids, r: RS.rng(rid()) };
    record({ game: mode, event: 'start', topic: code });
    if (!box.open) { box.showModal(); document.body.style.overflow = 'hidden'; }
    next();
  }
  RS.startPlay = start;

  function next() {
    if (st.n >= st.len) return finish();
    let q = null;
    for (let k = 0; k < 12; k++) { // try for a question not yet seen in this game
      if (!st.queue.length) { st.queue = st.r.shuffle(st.ids); if (st.queue.length > 1 && st.q && st.queue[0] === st.q.id) st.queue.push(st.queue.shift()); }
      q = RS.makePlay(st.code, st.mode, st.queue.shift(), rid().slice(0, 6));
      if (q && !st.seen.has(q.q)) break;
    }
    st.q = q; st.n++; st.seen.add(q.q); st.t0 = Date.now(); st.done = false;
    if (st.mode === 'quick') {
      frame(`${bars()}${tools(q)}<div class="pq" tabindex="-1">${RS.html(q.q)}</div>
        <div class="popts">${q.options.map((o, i) => `<button type="button" class="popt" data-opt="${i}"><span class="pl">${'ABC'[i]}</span><span class="pt">${RS.html(o.text)}</span></button>`).join('')}</div>
        ${DONTKNOW}<div class="pfeed" role="status"></div>`);
    } else {
      frame(`${bars()}${tools(q)}<div class="pq" tabindex="-1">${RS.html(q.q)}</div>
        <p class="pstep">${esc(q.name)}’s working has one mistake. Tap the first line that is wrong.</p>
        <div class="paper">${q.lines.map((l, i) => `<button type="button" class="pline" data-line="${i}"><span class="pt">${RS.html(l)}</span></button>`).join('')}</div>
        ${DONTKNOW}<div class="pfeed" role="status"></div>`);
    }
    box.querySelector('.pq').focus({ preventScroll: true });
  }

  const log = (chosen, chosenText, correct, right) => record({
    game: st.mode, event: 'answer', topic: st.code, question: st.q.id, seed: st.q.seed, text: st.q.q,
    options: st.mode === 'quick' ? st.q.options.map((o) => o.text).join('  /  ') : st.q.lines.join('  /  '),
    right, chosen, chosenText, correct: correct ? 1 : 0, seconds: Math.round((Date.now() - st.t0) / 100) / 10,
  });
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
    feedback(`${i < 0 ? HONEST : o.ok ? '<p class="pyes">Yes, that’s right.</p>' : `<p class="pno">Not this time. ${RS.html(o.note)}</p>`}<p>${RS.html(q.why)}</p>`,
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

  function finish() {
    const alt = st.mode === 'quick' ? 'spot' : 'quick';
    const other = RS.canPlay(st.code, alt) ? `<button type="button" data-play="${alt}">${NAMES[alt]}</button>` : '';
    frame(`${bars()}<div class="pend"><h3 tabindex="-1">That’s the end of this round.</h3><p>Want more practice? Play again for new questions, or tick this topic to make a revision sheet.</p>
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
