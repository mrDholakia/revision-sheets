/* Unstuck. Copyright (c) 2026 Mr Dholakia. All rights reserved. See LICENSE. */
/* Picker UI for Unstuck. */
(function () {
  const RS = window.RS;
  const PER = RS.MAX_TOPIC_PAGES; // most pages of one topic; no limit on the whole sheet
  const CAT = window.CATALOGUE;
  RS.catalogueByCode = Object.fromEntries(CAT.map((c) => [c.code, c]));
  const ready = (code) => !!RS.topics[code];
  const $ = (id) => document.getElementById(id);
  // the sheet: [{ code, pages }]
  const selected = [];
  const has = (code) => selected.some((x) => x.code === code);
  const total = () => selected.reduce((a, x) => a + x.pages, 0);
  const removeCode = (code) => { const i = selected.findIndex((x) => x.code === code); if (i >= 0) selected.splice(i, 1); };
  const notesOn = () => $('notes').checked;
  let year = 7;

  // in an iframe (Google Sites), offer a full-screen link: some embeds block downloads
  if (window.self !== window.top) { const a = $('popout'); a.style.display = 'inline-block'; a.href = location.href; }

  /* ---------- year tabs ---------- */
  const years = [...new Set(CAT.map((c) => c.year))];
  $('tabs').innerHTML = years.map((y) => `<button class="tab" role="tab" data-y="${y}" aria-selected="${y === year}">Year ${y}</button>`).join('');
  $('tabs').addEventListener('click', (e) => {
    const b = e.target.closest('.tab'); if (!b) return;
    year = +b.dataset.y; $('search').value = ''; $('found').innerHTML = '';
    document.querySelectorAll('.tab').forEach((t) => t.setAttribute('aria-selected', t === b));
    renderUnits(); toTop();
  });
  $('search').addEventListener('input', () => { renderUnits(); readCode(); });
  $('search').addEventListener('keydown', (e) => { if (e.key === 'Enter') { const b = $('found').querySelector('button'); if (b) b.click(); } });

  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const yc = (y) => `var(--y${y})`;

  /** the teacher's own games and resources for a unit (links.js), opened in a new tab */
  const unitLinks = (unit) => {
    const list = (window.UNIT_LINKS || {})[unit];
    return list ? `<div class="ulinks">${list.map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.name)} ↗<small>${esc(l.about)}</small></a>`).join('')}</div>` : '';
  };

  /** after a change of year, start at the first unit (only if the list had been scrolled past) */
  function toTop() { const y = $('units').getBoundingClientRect().top + scrollY - $('bar').offsetHeight; if (scrollY > y) scrollTo(0, y); }

  function renderUnits() {
    const typed = $('search').value.trim().toLowerCase(), q = codesIn(typed).length > 1 ? '' : typed;
    const list = CAT.filter((c) => (q ? true : c.year === year) && (!q || (c.code + ' ' + c.title + ' ' + c.text + ' ' + c.unitName).toLowerCase().includes(q)));
    const units = [];
    for (const c of list) { let u = units.find((x) => x.unit === c.unit); if (!u) units.push((u = { unit: c.unit, name: c.unitName, year: c.year, objs: [] })); u.objs.push(c); }
    if (!units.length) { $('units').innerHTML = '<div class="empty">No topics match that search. Try a shorter word, like “angle” or “fraction”.</div>'; return; }
    $('units').innerHTML = units.map((u) => {
      const open = q || u.objs.some((o) => has(o.code));
      return `<details class="unit" style="--ycol:${yc(u.year)}" ${open ? 'open' : ''}>
        <summary><span class="ucode">${u.unit}</span><span class="uname">${esc(u.name)}</span><span class="upick" data-unit="${u.unit}"></span><span class="chev" aria-hidden="true">›</span></summary>
        <div class="objs">${unitLinks(u.unit)}${u.objs.map((o) => {
          const ok = ready(o.code), on = has(o.code);
          const title = (RS.topics[o.code] && RS.topics[o.code].title) || o.title;
          const games = [['quick', 'Quick test'], ['spot', 'Spot the mistake']].filter(([m]) => RS.canPlay(o.code, m))
            .map(([m, name]) => `<button type="button" class="game" data-play="${m}" data-topic="${o.code}" aria-label="${name}: ${esc(title)}">${name}</button>`).join('');
          return `<div class="objrow"><label class="obj ${ok ? '' : 'off'}"><input type="checkbox" data-code="${o.code}" ${on ? 'checked' : ''} ${ok ? '' : 'disabled'}>
            <span class="ocode">${o.code}</span>
            <span><span class="otitle">${esc(title)}</span>${ok ? '' : '<span class="soon">coming soon</span>'}<br><span class="otext">${esc(o.text)}</span></span></label>${games ? `<div class="games">${games}</div>` : ''}</div>`;
        }).join('')}</div></details>`;
    }).join('');
    showPicked();
  }
  /** how many topics are ticked in each unit, on its heading */
  function showPicked() {
    document.querySelectorAll('.upick').forEach((el) => { const n = selected.filter((x) => x.code.startsWith(el.dataset.unit + '.')).length; el.textContent = n ? `${n} ticked` : ''; });
  }
  // closing a unit from its heading while far down it: bring the heading back into view
  $('units').addEventListener('click', (e) => {
    const h = e.target.closest('summary'); if (!h) return;
    const d = h.parentElement;
    if (d.open && d.getBoundingClientRect().top < $('bar').offsetHeight) requestAnimationFrame(() => d.scrollIntoView({ block: 'start' }));
  });
  const onScroll = () => $('bar').classList.toggle('stuck', $('bar').getBoundingClientRect().top <= 0 && scrollY > 0);
  addEventListener('scroll', onScroll, { passive: true });

  $('units').addEventListener('change', (e) => {
    const cb = e.target.closest('input[type=checkbox]'); if (!cb) return;
    const code = cb.dataset.code;
    if (cb.checked) {
      selected.push({ code, pages: 1 });
    } else removeCode(code);
    renderSelected();
  });

  $('units').addEventListener('click', (e) => {
    const b = e.target.closest('[data-play]'); if (b) RS.startPlay(b.dataset.topic, b.dataset.play, b);
  });


  /* ---------- page totals ----------
     The sheet code is chosen as soon as the sheet changes, so the answer pages can be counted exactly
     (their length depends on the questions) before the PDFs are made. */
  let pending = null, countTimer = 0;
  const tierNow = () => document.querySelector('input[name=tier]:checked').value;
  const plural = (n) => `${n} page${n === 1 ? '' : 's'}`;
  function sheetKey() { return JSON.stringify([RS.sortTopics(selected), tierNow(), notesOn()]); }
  function showCount() {
    const n = total(), a = pending && pending.answers, mode = ansMode(), one = mode === 'one';
    let text;
    if (!n) text = 'No topics ticked yet';
    else if (mode === 'qr') text = `Sheet ${plural(n)} · answers by QR code`;
    else if (one) text = a == null ? `${plural(n)} + answers` : `${plural(n + a)} in all`;
    else text = a == null ? `Sheet ${plural(n)} · answers …` : `Sheet ${plural(n)} · answers ${plural(a)}`;
    $('count').textContent = text;
    $('mcount').textContent = text;
    $('count').title = n && a != null ? `${plural(n)} of questions and ${plural(a)} of answers` : '';
  }
  // answers: two = two files, full · twoc = two files, compact · one = one file, compact · qr = QR code on the sheet
  const ansMode = () => document.querySelector('input[name=ans]:checked').value;
  const compactOn = () => ansMode() === 'twoc' || ansMode() === 'one';
  function refreshCount(code, recount) {
    const key = sheetKey();
    if (!selected.length) pending = null;
    else if (code || recount || !pending || pending.key !== key) {
      const keep = recount && pending && pending.key === key ? pending.code : null;
      pending = { key, code: code || keep || RS.makeSheetCode({ topics: selected, tier: tierNow(), notes: notesOn() }), answers: null };
      clearTimeout(countTimer);
      const job = pending;
      countTimer = setTimeout(async () => {
        try {
          const r = await RS.buildPDFs({ topics: RS.sortTopics(selected), tier: tierNow(), sheetCode: job.code, notes: notesOn(), compact: compactOn(), countOnly: true });
          if (pending === job) { job.answers = r.answerPages; showCount(); }
        } catch (e) { console.error(e); }
      }, 250);
    }
    showCount();
  }

  function renderSelected(code) {
    refreshCount(typeof code === 'string' ? code : undefined);
    $('make').disabled = !selected.length;
    $('clear').hidden = !selected.length;
    if (selected.length) $('undo').innerHTML = '';
    showPicked(); showOptions(); showMix();
    $('notesHelp').textContent = notesOn() ? 'On: each topic starts with notes and 2 questions. + adds a page of 4 more.' : 'Off: questions only, 4 on every page.';
    $('chips').innerHTML = selected.length
      ? selected.map(({ code: c, pages }) => {
        const title = esc((RS.topics[c] && RS.topics[c].title) || RS.catalogueByCode[c].title);
        const nq = RS.questionCount(pages, notesOn()), full = pages >= PER;
        return `<div class="chip"><b>${c}</b><span>${title}</span><div class="stepper">
          <button type="button" data-dec="${c}" aria-label="${pages > 1 ? 'One page fewer of' : 'Remove'} ${c}" title="${pages > 1 ? 'One page fewer' : 'Remove this topic'}">−</button>
          <span class="n" aria-live="polite"><b>${pages}</b>${pages > 1 ? 'pages' : 'page'}<br>${nq} Qs</span>
          <button type="button" data-inc="${c}" aria-label="Add a page of ${c}" title="${full ? `Most for one topic: ${PER} pages` : 'Add a page of questions'}" ${full ? 'disabled' : ''}>+</button>
        </div></div>`;
      }).join('')
      : '<div class="empty">Tick a topic to add it here. Each topic gets its own page of notes and questions.</div>';
    document.querySelectorAll('#units input[type=checkbox]').forEach((cb) => (cb.checked = has(cb.dataset.code)));
    $('result').style.display = 'none';
  }
  $('chips').addEventListener('click', (e) => {
    const inc = e.target.closest('[data-inc]'), dec = e.target.closest('[data-dec]');
    if (inc) { const x = selected.find((s) => s.code === inc.dataset.inc); if (x && x.pages < PER) x.pages++; }
    else if (dec) { const x = selected.find((s) => s.code === dec.dataset.dec); if (x) { if (x.pages > 1) x.pages--; else removeCode(x.code); } }
    else return;
    renderSelected();
  });
  /* mixed quiz over the ticked topics that have a Quick test */
  const quizable = () => selected.map((x) => x.code).filter((c) => RS.canPlay(c, 'quick'));
  $('mix').addEventListener('click', () => RS.startMix(quizable(), $('mix')));
  function showMix() {
    const n = quizable().length;
    $('mix').disabled = n < 2; $('mini').disabled = !selected.length;
    $('mixHelp').textContent = n >= 2 ? '' : selected.length > 1 ? 'A mixed quiz needs 2 topics that have a Quick test.' : 'Tick 2 or more topics for a mixed quiz.';
  }

  /* randomiser: ten questions from a run of units, at one level */
  const UNITS = [...new Map(CAT.map((c) => [c.unit, c])).values()];
  const unitOptions = years.map((y) => `<optgroup label="Year ${y}">${UNITS.filter((u) => u.year === y).map((u) => `<option value="${u.unit}">${u.unit} ${esc(u.unitName)}</option>`).join('')}</optgroup>`).join('');
  $('rfrom').innerHTML = unitOptions; $('rto').innerHTML = unitOptions;
  $('rfrom').value = '7.01'; $('rto').value = '7.05';
  try { const was = JSON.parse(localStorage.getItem('rs-random')); if (was && UNITS.some((u) => u.unit === was[0]) && UNITS.some((u) => u.unit === was[1])) { $('rfrom').value = was[0]; $('rto').value = was[1]; const r = document.querySelector(`input[name=rlevel][value="${was[2]}"]`); if (r) r.checked = true; } } catch (e) {}
  $('randomGo').addEventListener('click', () => {
    const [a, b] = [$('rfrom').value, $('rto').value].sort(), level = document.querySelector('input[name=rlevel]:checked');
    $('rfrom').value = a; $('rto').value = b; // put them in order if they were the wrong way round
    try { localStorage.setItem('rs-random', JSON.stringify([a, b, level.value])); } catch (e) {}
    const codes = CAT.filter((c) => c.unit >= a && c.unit <= b && ready(c.code)).map((c) => c.code);
    const ok = RS.startRandom({ codes, tier: level.value, label: `${a === b ? a : `${a} to ${b}`} · ${level.dataset.name}` }, $('randomGo'));
    $('randomMsg').textContent = ok ? '' : 'These units need drawing on a printed sheet at this level. Choose more units or another level.';
  });
  /** a practice PDF of one page per topic, made from the end of the randomiser; the ticked topics are left alone */
  // few: instead, questions only, 2 on each topic
  RS.makeSheetFor = (codes, tier, btn, box, few = false) => {
    const topics = RS.sortTopics(codes.map((code) => ({ code, pages: 1 })));
    return make(topics, tier, RS.makeSheetCode({ topics, tier, notes: !few, few }), !few, { btn, box, label: btn.textContent }, few);
  };

  /* ready to recall: topics played on this device whose gap is over */
  function renderRecall(note) {
    const due = RS.recall.due(), box = $('recall');
    if (!due.length) { box.innerHTML = note || ''; box.hidden = !note; return; }
    const when = (n) => (n < 1 ? 'today' : n === 1 ? 'yesterday' : `${n} days ago`), name = (c) => (RS.topics[c] && RS.topics[c].title) || RS.catalogueByCode[c].title;
    const many = due.length > 1, more = due.length - 5;
    box.hidden = false;
    box.innerHTML = `<div class="rhead"><div><h2>Ready to recall</h2><p>You have had a break from ${many ? 'these topics' : 'this topic'}. See what you still remember.</p></div>${many ? '<button type="button" class="go" data-recall-all>Recall quiz</button>' : ''}</div>
      <ul>${due.slice(0, 5).map((d) => `<li style="--ycol:${yc(d.code[0])}"><span><b>${d.code}</b> ${esc(name(d.code))} <small>Last played ${when(d.ago)}</small></span><button type="button" class="game" data-recall="${d.code}" aria-label="Quick test: ${esc(name(d.code))}">Quick test</button></li>`).join('')}</ul>
      <p class="rfoot">${more > 0 ? `And ${more} more. ` : ''}This list is only on this device. <button type="button" class="link" data-recall-clear>Clear the list</button></p>`;
  }
  let recallWas = null;
  $('recall').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.recall) RS.startPlay(b.dataset.recall, 'quick', b);
    else if (b.dataset.recallAll != null) RS.startMix(RS.recall.due().slice(0, 10).map((d) => d.code), b);
    else if (b.dataset.recallClear != null) { recallWas = RS.recall.all(); RS.recall.put({}); renderRecall('<p class="rfoot">The list is cleared. <button type="button" class="link" data-recall-undo>Undo</button></p>'); $('recall').querySelector('button').focus(); }
    else if (b.dataset.recallUndo != null) { RS.recall.put(Object.assign({}, recallWas, RS.recall.all())); renderRecall(); }
  });
  document.addEventListener('rs-played', () => renderRecall());
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !$('recall').querySelector('[data-recall-undo]')) renderRecall(); }); // left open overnight

  /* clear all, with undo */
  let cleared = [];
  $('clear').addEventListener('click', () => {
    cleared = selected.splice(0); renderSelected();
    $('undo').innerHTML = `<span>Cleared ${cleared.length} topic${cleared.length === 1 ? '' : 's'}.</span><button type="button" class="link" id="undoGo">Undo</button>`;
    $('undoGo').focus();
  });
  $('undo').addEventListener('click', (e) => { if (!e.target.closest('button')) return; selected.push(...cleared); cleared = []; renderSelected(); $('clear').focus(); });
  /** the options in a few words, so they need not be open */
  const ANS = { two: 'two files', twoc: 'two files, compact', one: 'one file', qr: 'QR code' };
  function showOptions() { $('optsNow').textContent = `${RS.TIERS[tierNow()].name}, ${notesOn() ? 'with notes' : 'no notes'}, ${ANS[ansMode()]}`; }
  $('opts').addEventListener('change', showOptions);
  $('notes').addEventListener('change', () => renderSelected());
  document.querySelectorAll('input[name=tier]').forEach((r) => r.addEventListener('change', () => refreshCount()));
  // one or two files: a device setting, remembered on this device (not part of the sheet code)
  // how the answers come: a device setting, remembered on this device (not part of the sheet code)
  try { const m = localStorage.getItem('rs-answers'); const r = m && document.querySelector(`input[name=ans][value=${m}]`); if (r) r.checked = true; } catch (e) {}
  document.querySelectorAll('input[name=ans]').forEach((r) => r.addEventListener('change', () => {
    try { localStorage.setItem('rs-answers', ansMode()); } catch (e) {}
    refreshCount(undefined, true);
  }));

  /* ---------- codes typed in the search box: topic codes from a test, or the code of a sheet ---------- */
  function codesIn(text) { return [...new Set(String(text).match(/\d\.\d{2}\.\d{2}[a-c]?/g) || [])]; }
  function readCode() {
    const text = $('search').value.trim(), codes = codesIn(text), box = $('found');
    box.innerHTML = '';
    if (codes.length) {
      const good = codes.filter((c) => RS.catalogueByCode[c] && ready(c)), bad = codes.filter((c) => !good.includes(c)), fresh = good.filter((c) => !has(c));
      const said = [fresh.length ? `Found ${fresh.length === 1 ? RS.topics[fresh[0]].title || fresh[0] : fresh.length + ' topics'}.` : '', good.length && !fresh.length ? 'Already on your sheet.' : '', bad.length ? `Not recognised: ${bad.join(', ')}.` : ''].filter(Boolean).join(' ');
      box.innerHTML = `<span>${esc(said)}</span>` + (fresh.length ? `<button type="button" class="go" data-add="${fresh.join(' ')}">Add to your sheet</button>` : '');
    } else if (/^[a-z0-9]{2,}(-[a-z0-9]+)*$/i.test(text) && text.length > 5 && !document.querySelector('#units details')) {
      const pc = paperCode(text), d = pc ? null : RS.decodeSheet(text);
      if (pc) box.innerHTML = `<span>Paper ${pc}.</span><button type="button" class="go" data-paper-again="${pc}">Make this paper again</button>`;
      else if (!d.error) box.innerHTML = `<span>Sheet ${d.code}: ${d.topics.length} topic${d.topics.length === 1 ? '' : 's'}.</span><button type="button" class="go" data-remake="${d.code}">Make this sheet again</button>`;
      else if (/\d|-/.test(text)) box.textContent = d.error;
    }
  }
  $('found').addEventListener('click', (e) => {
    const add = e.target.closest('[data-add]'), again = e.target.closest('[data-remake]'), paper = e.target.closest('[data-paper-again]');
    if (paper) return paperAgain(paper.dataset.paperAgain);
    if (add) {
      const codes = add.dataset.add.split(' ');
      codes.forEach((c) => { if (!has(c)) selected.push({ code: c, pages: 1 }); });
      showYear(RS.catalogueByCode[codes[0]].year);
      $('search').value = ''; renderUnits(); renderSelected();
      $('found').textContent = `Added ${codes.join(', ')}.`;
    } else if (again) fromCode(again.dataset.remake);
  });
  function showYear(y) { year = y; document.querySelectorAll('.tab').forEach((t) => t.setAttribute('aria-selected', +t.dataset.y === y)); }

  /* on a phone the sheet slides up over the topics */
  const openSheet = (on) => { document.documentElement.classList.toggle('sheet-open', on); (on ? $('panel') : $('mgo')).focus({ preventScroll: true }); };
  $('mgo').addEventListener('click', () => openSheet(true));
  $('aclose').addEventListener('click', () => openSheet(false));
  $('shade').addEventListener('click', () => openSheet(false));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.documentElement.classList.contains('sheet-open')) openSheet(false); });

  /* ---------- make PDFs ---------- */
  let urls = [];
  $('make').addEventListener('click', async () => {
    const tier = tierNow();
    const topics = RS.sortTopics(selected).map((x) => ({ ...x })); // curriculum order, as a rebuilt sheet uses
    // use the code the page totals were counted with
    const sheetCode = pending && pending.key === sheetKey() ? pending.code : RS.makeSheetCode({ topics, tier, notes: notesOn() });
    await make(topics, tier, sheetCode, notesOn());
  });

  async function make(topics, tier, sheetCode, notes = true, out = { btn: $('make'), box: $('result'), label: 'Make my PDFs' }, few = false) {
    const btn = out.btn, result = out.box; btn.disabled = true; btn.textContent = 'Making your PDFs…';
    try {
      const mode = ansMode(), oneFile = mode === 'one', qr = mode === 'qr';
      const qrUrl = qr ? location.origin + location.pathname + '#a=' + sheetCode : null;
      const { sheet, answers } = await RS.buildPDFs({ topics, tier, sheetCode, notes, few, oneFile, qrUrl, compact: compactOn(), pupil: $('pupil').value.trim() });
      urls.forEach(URL.revokeObjectURL);
      const sUrl = URL.createObjectURL(sheet.output('blob')), aUrl = answers && !qr ? URL.createObjectURL(answers.output('blob')) : null;
      urls = [sUrl, aUrl].filter(Boolean);
      const sName = oneFile ? `Practice sheet and answers ${sheetCode}.pdf` : `Practice sheet ${sheetCode}.pdf`, aName = `Practice answers ${sheetCode}.pdf`;
      const remake = location.href.split('#')[0] + '#c=' + sheetCode;
      const pages = few ? Math.ceil(topics.length / 2) : topics.reduce((a, x) => a + x.pages, 0);
      result.innerHTML = `Sheet code <span class="code">${sheetCode}</span> · ${pages} page${pages > 1 ? 's' : ''}<br>
        ${aUrl ? `<a href="${sUrl}" download="${sName}">⬇ Practice sheet</a><a href="${aUrl}" download="${aName}">⬇ Answers</a>` : `<a href="${sUrl}" download="${sName}">⬇ ${oneFile ? 'Sheet and answers' : 'Practice sheet'}</a>`}<br>
        <span style="color:var(--muted)">${qr ? 'Scan the QR code on page 1 to see the answers. Don’t scan it' : oneFile ? 'The answers are on the last pages. Don’t look at them' : 'Keep the answers PDF closed'} until you have tried the questions. To make this sheet again, type its code in the search box.</span><br>
        <a href="${remake}" style="font-weight:400;font-size:12px">Link to make this exact sheet again</a>`;
      result.style.display = 'block';
      result.scrollIntoView({ block: 'nearest' });
      clickDownload(sUrl, sName);
      if (aUrl) setTimeout(() => clickDownload(aUrl, aName), 600);
    } catch (e) {
      console.error(e);
      result.innerHTML = 'Sorry, something went wrong making the PDFs. Try again, or tell your teacher.';
      result.style.display = 'block';
    } finally { btn.disabled = btn === $('make') && !selected.length; btn.textContent = out.label; }
  }
  function clickDownload(href, name) { const a = document.createElement('a'); a.href = href; a.download = name; document.body.appendChild(a); a.click(); a.remove(); }

  /* ---------- practice papers and mini papers ---------- */
  async function makePaper(code, btn, box) {
    const label = btn && btn.textContent; if (btn) { btn.disabled = true; btn.textContent = 'Making your paper…'; }
    try {
      const b = await RS.buildPaper(code, { pupil: $('pupil').value.trim() });
      urls.forEach(URL.revokeObjectURL);
      const p = URL.createObjectURL(b.sheet.output('blob')), m = URL.createObjectURL(b.answers.output('blob')); urls = [p, m];
      const pn = `Practice paper ${b.code}.pdf`, mn = `Mark scheme ${b.code}.pdf`, n = b.missed.length;
      box.innerHTML = `${esc(b.name)} <span class="code">${b.code}</span> · ${b.marks} marks · ${b.minutes} minutes<br>
        <a href="${p}" download="${pn}">⬇ Paper</a><a href="${m}" download="${mn}">⬇ Mark scheme</a><br>
        ${n ? `<span>Not in this paper: ${b.missed.join(', ')}. Choose more marks${/^M[NC]/.test(b.code) ? ' or a mixed paper' : ''} to include ${n > 1 ? 'them' : 'it'}.</span><br>` : ''}
        <span style="color:var(--muted)">Keep the mark scheme closed until you have finished. To make this paper again, type its code in the search box.</span><br>
        <a href="${location.href.split('#')[0]}#p=${b.code}" style="font-weight:400;font-size:12px">Link to make this exact paper again</a>`;
      box.style.display = 'block'; box.scrollIntoView({ block: 'nearest' });
      clickDownload(p, pn); setTimeout(() => clickDownload(m, mn), 600);
    } catch (e) {
      console.error(e); box.textContent = 'Sorry, something went wrong making the paper. Try again, or tell your teacher.'; box.style.display = 'block';
    } finally { if (btn) { btn.disabled = false; btn.textContent = label; } }
  }
  $('papers').addEventListener('click', (e) => { const b = e.target.closest('[data-paper]'); if (b) makePaper(RS.newPaperCode(b.dataset.paper), b, $('paperResult')); });
  $('miniSize').innerHTML = Object.entries(RS.MINI.sizes).map(([k, v]) => `<label><input type="radio" name="msize" value="${k}"${k === 'B' ? ' checked' : ''}><span>${v}</span></label>`).join('');
  const miniPick = (name) => document.querySelector(`input[name=${name}]:checked`).value;
  function showMini() {
    const n = selected.length, marks = RS.MINI.sizes[miniPick('msize')], room = Math.floor(marks / 3);
    $('miniTopics').textContent = `Questions only on your ${n === 1 ? 'topic' : n + ' topics'}, with a mark scheme.`;
    $('miniNote').textContent = `About ${RS.miniMinutes(marks)} minutes.` + (n > room ? ` ${marks} marks has room for about ${room} topics, so some will be left out.` : '');
  }
  $('mini').addEventListener('click', () => { showMini(); $('miniBox').showModal(); });
  $('miniBox').addEventListener('change', showMini);
  $('miniClose').addEventListener('click', () => $('miniBox').close());
  $('miniBox').addEventListener('click', (e) => { if (e.target === $('miniBox')) $('miniBox').close(); });
  $('miniGo').addEventListener('click', () => { const code = RS.newMiniCode({ codes: selected.map((x) => x.code), size: miniPick('msize'), calc: miniPick('mcalc') }); $('miniBox').close(); makePaper(code, $('mini'), $('result')); });
  const paperCode = (text) => { const c = RS.readPaperCode(text) || RS.readMiniCode(text); return c && c.code; };
  function paperAgain(code) { const m = RS.readMiniCode(code); $('search').value = ''; if (m) $('found').textContent = `Mini paper on ${m.codes.join(', ')}.`; else $('papers').open = true; renderUnits(); makePaper(code, null, m ? $('qrAnswers') : $('paperResult')); }

  /* ---------- make a sheet again from its code ---------- */
  function fromCode(text) {
    const d = RS.decodeSheet(text);
    if (d.error) { $('found').textContent = d.error; return false; }
    if (d.few) { // not a sheet the topic list can show, so leave the ticked topics alone
      $('search').value = '';
      $('found').textContent = `Sheet ${d.code}: 2 questions each on ${d.topics.map((t) => t.code).join(', ')} · ${RS.TIERS[d.tier].name}.`;
      make(d.topics, d.tier, d.code, false, undefined, true);
      return true;
    }
    selected.length = 0;
    d.topics.forEach((t) => selected.push({ ...t }));
    document.querySelector(`input[name=tier][value=${d.tier}]`).checked = true;
    $('notes').checked = d.notes;
    year = RS.catalogueByCode[d.topics[0].code].year;
    document.querySelectorAll('.tab').forEach((t) => t.setAttribute('aria-selected', +t.dataset.y === year));
    $('search').value = '';
    const pages = d.topics.reduce((a, x) => a + x.pages, 0);
    $('found').textContent = `Sheet ${d.code}: ${d.topics.map((t) => t.code).join(', ')} · ${pages} page${pages > 1 ? 's' : ''} · ${RS.TIERS[d.tier].name}${d.notes ? '' : ' · no notes'}.`;
    renderUnits(); renderSelected(d.code);
    make(d.topics.map((x) => ({ ...x })), d.tier, d.code, d.notes);
    return true;
  }

  /* ---------- answers from a QR code: #a=CODE ---------- */
  async function showAnswers(text) {
    const box = $('qrAnswers'); // at the top of the page, so it is the first thing seen on a phone
    const d = RS.decodeSheet(text);
    box.style.display = 'block';
    if (d.error) { box.textContent = d.error; return; }
    box.innerHTML = 'Making the answers…';
    try {
      const spec = { topics: d.topics, tier: d.tier, sheetCode: d.code, notes: d.notes, few: d.few };
      const { answers } = await RS.buildPDFs({ ...spec, pupil: '' });
      const list = await RS.answerPictures(spec); // on the page itself: phones often cannot open a PDF made in the browser
      const url = URL.createObjectURL(answers.output('blob')), name = `Practice answers ${d.code}.pdf`;
      urls.push(url);
      box.innerHTML = `<strong>Answers for sheet <span class="code">${d.code}</span></strong><br>
        ${d.topics.map((t) => t.code).join(', ')} · ${RS.TIERS[d.tier].name}<br>
        <span style="color:var(--muted)">Check the code matches the one at the bottom of your sheet. ${list.length > 1 ? 'Tap a topic to see its answers.' : ''}</span>
        ${list.map((t) => `<details class="ansTopic" style="--ycol:rgb(${t.col.join()})"${list.length === 1 ? ' open' : ''}><summary><span class="chev">▶</span><span><b>${t.code}</b> ${esc(t.title)}</span></summary><div class="ansPic">${t.svg}</div></details>`).join('')}
        <a href="${url}" download="${name}">⬇ Download the answers (PDF)</a>`;
    } catch (e) {
      console.error(e);
      box.textContent = 'Sorry, something went wrong making the answers. Try again, or tell your teacher.';
    }
  }

  /* ---------- restore from link: #c=CODE, or the older #s=7.03.01*2,7.03.05&t=SC&c=CODE&n=0 ---------- */
  const h = new URLSearchParams(location.hash.slice(1));
  if (h.get('a')) { /* shown below, after the page is drawn */ }
  else if (h.get('c') && !h.get('s')) fromCode(h.get('c'));
  else if (h.get('s')) {
    for (const item of h.get('s').split(',')) {
      const [c, p] = item.split('*');
      if (!ready(c) || has(c)) continue;
      selected.push({ code: c, pages: Math.max(1, Math.min(+p || 1, PER)) });
    }
    const tierIn = RS.TIERS[h.get('t')] ? h.get('t') : 'SC';
    document.querySelector(`input[name=tier][value=${tierIn}]`).checked = true;
    if (h.get('n') === '0') $('notes').checked = false;
    if (selected.length) year = RS.catalogueByCode[selected[0].code].year;
    document.querySelectorAll('.tab').forEach((t) => t.setAttribute('aria-selected', +t.dataset.y === year));
    if (h.get('c')) { renderUnits(); renderSelected(h.get('c')); make(selected.map((x) => ({ ...x })), tierIn, h.get('c'), notesOn()); }
  }
  renderUnits(); renderSelected(); renderRecall();
  if (h.get('a')) showAnswers(h.get('a'));
  if (h.get('p') && paperCode(h.get('p'))) paperAgain(paperCode(h.get('p')));
  if (location.hash === '#results') RS.showPlayResults(); // teacher view of what was played on this device
  window.__RS_make = make; // used by the test harness
})();
