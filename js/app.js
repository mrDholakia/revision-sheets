/* Picker UI for the revision sheet maker. */
(function () {
  const MAX = 8;
  const RS = window.RS;
  const CAT = window.CATALOGUE;
  RS.catalogueByCode = Object.fromEntries(CAT.map((c) => [c.code, c]));
  const ready = (code) => !!RS.topics[code];
  const $ = (id) => document.getElementById(id);
  const selected = [];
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
      const open = q || u.objs.some((o) => selected.includes(o.code));
      return `<details class="unit" style="--ycol:${yc(u.year)}" ${open ? 'open' : ''}>
        <summary><span class="ucode">${u.unit}</span><span class="uname">${esc(u.name)}</span><span class="ready">${nReady ? nReady + ' of ' + u.objs.length + ' ready' : 'coming soon'}</span><span class="chev" aria-hidden="true">›</span></summary>
        <div class="objs">${u.objs.map((o) => {
          const ok = ready(o.code), on = selected.includes(o.code);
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
      if (selected.length >= MAX) { cb.checked = false; flash(`You can choose up to ${MAX} topics. Remove one first.`); return; }
      selected.push(code);
    } else selected.splice(selected.indexOf(code), 1);
    renderSelected();
  });

  function flash(msg) { $('codeMsg').textContent = msg; }

  function renderSelected() {
    $('count').textContent = `${selected.length} / ${MAX}`;
    $('mcount').textContent = `${selected.length} / ${MAX} chosen`;
    $('make').disabled = !selected.length;
    $('chips').innerHTML = selected.length
      ? selected.map((c) => `<div class="chip"><b>${c}</b><span>${esc((RS.topics[c] && RS.topics[c].title) || RS.catalogueByCode[c].title)}</span><button aria-label="Remove ${c}" data-rm="${c}">×</button></div>`).join('')
      : '<div class="empty">Tick topics on the left, or add codes from a test.</div>';
    document.querySelectorAll('#units input[type=checkbox]').forEach((cb) => (cb.checked = selected.includes(cb.dataset.code)));
    $('result').style.display = 'none';
  }
  $('chips').addEventListener('click', (e) => {
    const b = e.target.closest('[data-rm]'); if (!b) return;
    selected.splice(selected.indexOf(b.dataset.rm), 1); renderSelected();
  });

  /* ---------- codes from a test ---------- */
  function addCodes(text) {
    const found = (text.match(/\d\.\d{2}\.\d{2}[a-c]?/g) || []);
    const added = [], notReady = [], unknown = [], full = [];
    for (const c of found) {
      if (selected.includes(c) || added.includes(c)) continue;
      if (!RS.catalogueByCode[c]) unknown.push(c);
      else if (!ready(c)) notReady.push(c);
      else if (selected.length >= MAX) full.push(c);
      else { selected.push(c); added.push(c); }
    }
    const bits = [];
    if (added.length) bits.push(`Added ${added.join(', ')}.`);
    if (notReady.length) bits.push(`Not ready yet: ${notReady.join(', ')}.`);
    if (unknown.length) bits.push(`Not recognised: ${unknown.join(', ')}.`);
    if (full.length) bits.push(`No room for ${full.join(', ')} (max ${MAX}).`);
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
    const sheetCode = RS.newSheetCode();
    await make(selected.slice(), tier, sheetCode);
  });

  async function make(codes, tier, sheetCode) {
    const btn = $('make'); btn.disabled = true; btn.textContent = 'Making your PDFs…';
    try {
      const { sheet, answers } = await RS.buildPDFs({ codes, tier, sheetCode, pupil: $('pupil').value.trim() });
      urls.forEach(URL.revokeObjectURL);
      const sUrl = URL.createObjectURL(sheet.output('blob')), aUrl = URL.createObjectURL(answers.output('blob'));
      urls = [sUrl, aUrl];
      const sName = `Revision sheet ${sheetCode}.pdf`, aName = `Revision answers ${sheetCode}.pdf`;
      const remake = location.href.split('#')[0] + '#' + new URLSearchParams({ s: codes.join(','), t: tier, c: sheetCode }).toString();
      $('result').innerHTML = `Sheet code <span class="code">${sheetCode}</span> · ${codes.length} page${codes.length > 1 ? 's' : ''}<br>
        <a href="${sUrl}" download="${sName}">⬇ Revision sheet</a><a href="${aUrl}" download="${aName}">⬇ Answers</a><br>
        <span style="color:var(--muted)">Keep the answers PDF closed until you have tried both questions on a page.</span><br>
        <a href="${remake}" style="font-weight:400;font-size:12px">Link to make this exact sheet again</a>`;
      $('result').style.display = 'block';
      clickDownload(sUrl, sName);
      setTimeout(() => clickDownload(aUrl, aName), 600);
    } catch (e) {
      console.error(e);
      $('result').innerHTML = 'Sorry, something went wrong making the PDFs. Try again, or tell your teacher.';
      $('result').style.display = 'block';
    } finally { btn.disabled = !selected.length; btn.textContent = 'Make my PDFs'; }
  }
  function clickDownload(href, name) { const a = document.createElement('a'); a.href = href; a.download = name; document.body.appendChild(a); a.click(); a.remove(); }

  /* ---------- restore from link (#s=...&t=...&c=...) ---------- */
  const h = new URLSearchParams(location.hash.slice(1));
  if (h.get('s')) {
    h.get('s').split(',').filter((c) => ready(c)).slice(0, MAX).forEach((c) => selected.push(c));
    if (h.get('t') === 'CE') document.querySelector('input[value=CE]').checked = true;
    if (selected.length) year = RS.catalogueByCode[selected[0]].year;
    document.querySelectorAll('.tab').forEach((t) => t.setAttribute('aria-selected', +t.dataset.y === year));
    if (h.get('c')) { renderUnits(); renderSelected(); make(selected.slice(), h.get('t') === 'CE' ? 'CE' : 'SC', h.get('c')); }
  }
  renderUnits(); renderSelected();
  window.__RS_make = make; // used by the test harness
})();
