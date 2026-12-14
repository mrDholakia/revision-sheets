/* Picker UI for the revision sheet maker. */
(function () {
  const MAX = 8;
  const RS = window.RS;
  const CAT = window.CATALOGUE;
  RS.catalogueByCode = Object.fromEntries(CAT.map((c) => [c.code, c]));
  const ready = (code) => !!RS.topics[code];
  const $ = (id) => document.getElementById(id);
  // the sheet: [{ code, pages }]; MAX counts pages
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
    year = +b.dataset.y; $('search').value = '';
    document.querySelectorAll('.tab').forEach((t) => t.setAttribute('aria-selected', t === b));
    renderUnits();
  });
  $('search').addEventListener('input', renderUnits);

  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const yc = (y) => `var(--y${y})`;

  function renderUnits() {
    const q = $('search').value.trim().toLowerCase();
    const list = CAT.filter((c) => (q ? true : c.year === year) && (!q || (c.code + ' ' + c.title + ' ' + c.text + ' ' + c.unitName).toLowerCase().includes(q)));
    const units = [];
    for (const c of list) { let u = units.find((x) => x.unit === c.unit); if (!u) units.push((u = { unit: c.unit, name: c.unitName, year: c.year, objs: [] })); u.objs.push(c); }
    if (!units.length) { $('units').innerHTML = '<div class="empty">No topics match that search.</div>'; return; }
    $('units').innerHTML = units.map((u) => {
      const nReady = u.objs.filter((o) => ready(o.code)).length;
      const open = q || u.objs.some((o) => has(o.code));
      return `<details class="unit" style="--ycol:${yc(u.year)}" ${open ? 'open' : ''}>
        <summary><span class="ucode">${u.unit}</span><span class="uname">${esc(u.name)}</span><span class="ready">${nReady ? nReady + ' of ' + u.objs.length + ' ready' : 'coming soon'}</span><span class="chev" aria-hidden="true">›</span></summary>
        <div class="objs">${u.objs.map((o) => {
          const ok = ready(o.code), on = has(o.code);
          const title = (RS.topics[o.code] && RS.topics[o.code].title) || o.title;
          return `<label class="obj ${ok ? '' : 'off'}"><input type="checkbox" data-code="${o.code}" ${on ? 'checked' : ''} ${ok ? '' : 'disabled'}>
            <span class="ocode">${o.code}</span>
            <span><span class="otitle">${esc(title)}</span>${ok ? '' : '<span class="soon">coming soon</span>'}<br><span class="otext">${esc(o.text)}</span></span></label>`;
        }).join('')}</div></details>`;
    }).join('');
  }

  $('units').addEventListener('change', (e) => {
    const cb = e.target.closest('input[type=checkbox]'); if (!cb) return;
    const code = cb.dataset.code;
    if (cb.checked) {
      if (total() >= MAX) { cb.checked = false; flash(`Your sheet is full (${MAX} pages). Remove a page first.`); return; }
      selected.push({ code, pages: 1 });
    } else removeCode(code);
    renderSelected();
  });

  function flash(msg) { $('codeMsg').textContent = msg; }

  function renderSelected() {
    const n = total(), full = n >= MAX;
    $('count').textContent = `${n} / ${MAX} pages`;
    $('mcount').textContent = `${n} / ${MAX} pages`;
    $('make').disabled = !selected.length;
    $('notesHelp').textContent = notesOn() ? 'On: each topic starts with notes and 2 questions. + adds a page of 4 more.' : 'Off: questions only, 4 on every page.';
    $('chips').innerHTML = selected.length
      ? selected.map(({ code: c, pages }) => {
        const title = esc((RS.topics[c] && RS.topics[c].title) || RS.catalogueByCode[c].title);
        const nq = RS.questionCount(pages, notesOn());
        return `<div class="chip"><b>${c}</b><span>${title}</span><div class="stepper">
          <button type="button" data-dec="${c}" aria-label="${pages > 1 ? 'One page fewer of' : 'Remove'} ${c}" title="${pages > 1 ? 'One page fewer' : 'Remove this topic'}">−</button>
          <span class="n" aria-live="polite"><b>${pages}</b>${pages > 1 ? 'pages' : 'page'}<br>${nq} Qs</span>
          <button type="button" data-inc="${c}" aria-label="Add a page of ${c}" title="${full ? 'Your sheet is full' : 'Add a page of questions'}" ${full ? 'disabled' : ''}>+</button>
        </div></div>`;
      }).join('')
      : '<div class="empty">Tick topics on the left, or add codes from a test.</div>';
    document.querySelectorAll('#units input[type=checkbox]').forEach((cb) => (cb.checked = has(cb.dataset.code)));
    $('result').style.display = 'none';
  }
  $('chips').addEventListener('click', (e) => {
    const inc = e.target.closest('[data-inc]'), dec = e.target.closest('[data-dec]');
    if (inc) { const x = selected.find((s) => s.code === inc.dataset.inc); if (x && total() < MAX) x.pages++; }
    else if (dec) { const x = selected.find((s) => s.code === dec.dataset.dec); if (x) { if (x.pages > 1) x.pages--; else removeCode(x.code); } }
    else return;
    flash(''); renderSelected();
  });
  $('notes').addEventListener('change', renderSelected);
  // one or two files: a device setting, remembered on this device (not part of the sheet code)
  try { if (localStorage.getItem('rs-files') === '1') $('twoFiles').checked = false; } catch (e) {}
  const filesHelp = () => { $('filesHelp').textContent = $('twoFiles').checked ? 'On: two PDFs, the sheet and the answers' : 'Off: one PDF, answers on the last pages'; };
  $('twoFiles').addEventListener('change', () => { filesHelp(); try { localStorage.setItem('rs-files', $('twoFiles').checked ? '2' : '1'); } catch (e) {} });
  filesHelp();

  /* ---------- codes from a test ---------- */
  function addCodes(text) {
    const found = (text.match(/\d\.\d{2}\.\d{2}[a-c]?/g) || []);
    const added = [], notReady = [], unknown = [], full = [];
    for (const c of found) {
      if (has(c) || added.includes(c)) continue;
      if (!RS.catalogueByCode[c]) unknown.push(c);
      else if (!ready(c)) notReady.push(c);
      else if (total() >= MAX) full.push(c);
      else { selected.push({ code: c, pages: 1 }); added.push(c); }
    }
    const bits = [];
    if (added.length) bits.push(`Added ${added.join(', ')}.`);
    if (notReady.length) bits.push(`Not ready yet: ${notReady.join(', ')}.`);
    if (unknown.length) bits.push(`Not recognised: ${unknown.join(', ')}.`);
    if (full.length) bits.push(`No room for ${full.join(', ')} (max ${MAX} pages).`);
    if (!found.length) bits.push('Codes look like 7.03.05.');
    flash(bits.join(' '));
    if (added.length) { year = RS.catalogueByCode[added[0]].year; document.querySelectorAll('.tab').forEach((t) => t.setAttribute('aria-selected', +t.dataset.y === year)); }
    renderUnits(); renderSelected();
  }
  $('codeAdd').addEventListener('click', () => addCodes($('codeInput').value));
  $('codeInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') addCodes($('codeInput').value); });
  $('mgo').addEventListener('click', () => $('panel').scrollIntoView({ behavior: 'smooth' }));

  /* ---------- make PDFs ---------- */
  let urls = [];
  $('make').addEventListener('click', async () => {
    const tier = document.querySelector('input[name=tier]:checked').value;
    const topics = RS.sortTopics(selected).map((x) => ({ ...x })); // curriculum order, as a rebuilt sheet uses
    const sheetCode = RS.makeSheetCode({ topics, tier, notes: notesOn() });
    await make(topics, tier, sheetCode, notesOn());
  });

  async function make(topics, tier, sheetCode, notes = true) {
    const btn = $('make'); btn.disabled = true; btn.textContent = 'Making your PDFs…';
    try {
      const oneFile = !$('twoFiles').checked;
      const { sheet, answers } = await RS.buildPDFs({ topics, tier, sheetCode, notes, oneFile, pupil: $('pupil').value.trim() });
      urls.forEach(URL.revokeObjectURL);
      const sUrl = URL.createObjectURL(sheet.output('blob')), aUrl = answers ? URL.createObjectURL(answers.output('blob')) : null;
      urls = [sUrl, aUrl].filter(Boolean);
      const sName = oneFile ? `Revision sheet and answers ${sheetCode}.pdf` : `Revision sheet ${sheetCode}.pdf`, aName = `Revision answers ${sheetCode}.pdf`;
      const remake = location.href.split('#')[0] + '#c=' + sheetCode;
      const pages = topics.reduce((a, x) => a + x.pages, 0);
      $('result').innerHTML = `Sheet code <span class="code">${sheetCode}</span> · ${pages} page${pages > 1 ? 's' : ''}<br>
        ${oneFile ? `<a href="${sUrl}" download="${sName}">⬇ Sheet and answers</a>` : `<a href="${sUrl}" download="${sName}">⬇ Revision sheet</a><a href="${aUrl}" download="${aName}">⬇ Answers</a>`}<br>
        <span style="color:var(--muted)">${oneFile ? 'The answers are on the last pages. Don’t look at them' : 'Keep the answers PDF closed'} until you have tried the questions. To make this sheet again, type its code in “Got a sheet code?”.</span><br>
        <a href="${remake}" style="font-weight:400;font-size:12px">Link to make this exact sheet again</a>`;
      $('result').style.display = 'block';
      clickDownload(sUrl, sName);
      if (aUrl) setTimeout(() => clickDownload(aUrl, aName), 600);
    } catch (e) {
      console.error(e);
      $('result').innerHTML = 'Sorry, something went wrong making the PDFs. Try again, or tell your teacher.';
      $('result').style.display = 'block';
    } finally { btn.disabled = !selected.length; btn.textContent = 'Make my PDFs'; }
  }
  function clickDownload(href, name) { const a = document.createElement('a'); a.href = href; a.download = name; document.body.appendChild(a); a.click(); a.remove(); }

  /* ---------- make a sheet again from its code ---------- */
  function fromCode(text) {
    const d = RS.decodeSheet(text);
    if (d.error) { $('sheetMsg').textContent = d.error; return false; }
    selected.length = 0;
    d.topics.forEach((t) => selected.push({ ...t }));
    document.querySelector(`input[name=tier][value=${d.tier}]`).checked = true;
    $('notes').checked = d.notes;
    year = RS.catalogueByCode[d.topics[0].code].year;
    document.querySelectorAll('.tab').forEach((t) => t.setAttribute('aria-selected', +t.dataset.y === year));
    $('sheetInput').value = d.code;
    const pages = d.topics.reduce((a, x) => a + x.pages, 0);
    $('sheetMsg').textContent = `Sheet ${d.code}: ${d.topics.map((t) => t.code).join(', ')} · ${pages} page${pages > 1 ? 's' : ''} · ${RS.TIERS[d.tier].name}${d.notes ? '' : ' · no notes'}.`;
    renderUnits(); renderSelected();
    make(d.topics.map((x) => ({ ...x })), d.tier, d.code, d.notes);
    return true;
  }
  $('sheetGo').addEventListener('click', () => fromCode($('sheetInput').value));
  $('sheetInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') fromCode($('sheetInput').value); });

  /* ---------- restore from link: #c=CODE, or the older #s=7.03.01*2,7.03.05&t=SC&c=CODE&n=0 ---------- */
  const h = new URLSearchParams(location.hash.slice(1));
  if (h.get('c') && !h.get('s')) fromCode(h.get('c'));
  else if (h.get('s')) {
    for (const item of h.get('s').split(',')) {
      const [c, p] = item.split('*');
      if (!ready(c) || has(c)) continue;
      const pages = Math.max(1, Math.min(+p || 1, MAX - total()));
      if (total() + pages <= MAX) selected.push({ code: c, pages });
    }
    const tierIn = RS.TIERS[h.get('t')] ? h.get('t') : 'SC';
    document.querySelector(`input[name=tier][value=${tierIn}]`).checked = true;
    if (h.get('n') === '0') $('notes').checked = false;
    if (selected.length) year = RS.catalogueByCode[selected[0].code].year;
    document.querySelectorAll('.tab').forEach((t) => t.setAttribute('aria-selected', +t.dataset.y === year));
    if (h.get('c')) { renderUnits(); renderSelected(); make(selected.map((x) => ({ ...x })), tierIn, h.get('c'), notesOn()); }
  }
  renderUnits(); renderSelected();
  window.__RS_make = make; // used by the test harness
})();
