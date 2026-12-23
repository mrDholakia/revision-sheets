/* Unstuck. Copyright (c) 2026 Mr Dholakia. All rights reserved. See LICENSE. */
/* Builds the practice sheet PDF (one A4 page per topic) and the separate answers PDF. */
(function () {
  const RS = window.RS;
  const W = 210, H = 297, L = 15, R = 195, CW = R - L;
  const TOP_END = 150;          // notes/examples occupy the top half down to here
  const Q_TOP = 157, Q_END = 279;
  const YEAR_COL = { 5: [15, 118, 110], 6: [109, 40, 217], 7: [29, 78, 216], 8: [185, 28, 28] };
  const INK = [20, 24, 33], GREY = [95, 102, 115], FAINT = [205, 210, 218];
  RS.warnings = [];
  let curCode = '';
  const warn = (msg) => RS.warnings.push(curCode + ': ' + msg);
  const tint = (c, k) => c.map((v) => Math.round(v + (255 - v) * k));

  let fontCache = null;
  async function loadFonts() {
    if (fontCache) return fontCache;
    const get = async (url) => {
      const buf = await (await fetch(url)).arrayBuffer();
      let bin = '';
      const bytes = new Uint8Array(buf);
      for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
      return btoa(bin);
    };
    const [reg, bold] = await Promise.all([get('fonts/DejaVuSans.ttf'), get('fonts/DejaVuSans-Bold.ttf')]);
    return (fontCache = { reg, bold });
  }

  function newDoc(fonts, title) {
    const doc = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4', compress: true });
    doc.addFileToVFS('DejaVuSans.ttf', fonts.reg); doc.addFont('DejaVuSans.ttf', 'DejaVu', 'normal');
    doc.addFileToVFS('DejaVuSans-Bold.ttf', fonts.bold); doc.addFont('DejaVuSans-Bold.ttf', 'DejaVu', 'bold');
    doc.setFont('DejaVu', 'normal');
    doc.setProperties({ title, creator: 'Unstuck, mistakes.cool' });
    doc.setLineHeightFactor(1.2);
    return doc;
  }

  const font = (doc, bold, size, col = INK) => { doc.setFont('DejaVu', bold ? 'bold' : 'normal'); doc.setFontSize(size); doc.setTextColor(...col); };

  /* ---------- diagram drawing API (origin at box top-left, mm, y down) ---------- */
  // k: scale, for the few diagrams wider than the box they go in
  function drawApi(doc, ox, oy, col, k = 1) {
    const P = (x, y) => [ox + x * k, oy + y * k];
    const d = {
      line(x1, y1, x2, y2, o = {}) { doc.setDrawColor(...(o.color || INK)); doc.setLineWidth(o.w || 0.35); if (o.dash) doc.setLineDashPattern([1.2, 1], 0); doc.line(...P(x1, y1), ...P(x2, y2)); doc.setLineDashPattern([], 0); },
      poly(pts, o = {}) {
        doc.setDrawColor(...(o.color || INK)); doc.setLineWidth(o.w || 0.35);
        const [x0, y0] = P(...pts[0]);
        const segs = pts.slice(1).map((p, i) => [(p[0] - pts[i][0]) * k, (p[1] - pts[i][1]) * k]);
        if (o.fill) doc.setFillColor(...o.fill);
        doc.lines(segs, x0, y0, [1, 1], o.fill ? 'FD' : 'S', o.open ? false : true);
      },
      circle(x, y, r, o = {}) { doc.setDrawColor(...(o.color || INK)); doc.setLineWidth(o.w || 0.35); if (o.fill) doc.setFillColor(...o.fill); doc.circle(...P(x, y), r * k, o.fill ? 'FD' : 'S'); },
      text(s, x, y, o = {}) {
        const size = (o.size || 9) * k;
        // measure bold labels in bold, so words keep their spaces
        const lay = MT.layout(doc, o.bold && !String(s).includes('**') ? '**' + s + '**' : s, 200, size);
        const w = lay.w, h = lay.h;
        let tx = ox + x * k, ty = oy + y * k - h / 2;
        if (o.align === 'center' || !o.align) tx -= w / 2; else if (o.align === 'right') tx -= w;
        MT.draw(doc, lay, tx, ty, { color: o.color || INK, bold: o.bold });
      },
      /** angle arc at (x,y) from a0 to a1 degrees (0 = east, counter-clockwise, y down handled) */
      arc(x, y, r, a0, a1, o = {}) {
        doc.setDrawColor(...(o.color || INK)); doc.setLineWidth(o.w || 0.3);
        const n = 24; let prev = null;
        for (let i = 0; i <= n; i++) {
          const a = ((a0 + (a1 - a0) * (i / n)) * Math.PI) / 180;
          const p = P(x + r * Math.cos(a), y - r * Math.sin(a));
          if (prev) doc.line(...prev, ...p);
          prev = p;
        }
      },
      /** right-angle square at corner (x,y) along unit directions u and v (in degrees) */
      rightAngle(x, y, aDeg, bDeg, s = 3) {
        const u = [Math.cos(aDeg * Math.PI / 180), -Math.sin(aDeg * Math.PI / 180)];
        const v = [Math.cos(bDeg * Math.PI / 180), -Math.sin(bDeg * Math.PI / 180)];
        d.poly([[x + u[0] * s, y + u[1] * s], [x + u[0] * s + v[0] * s, y + u[1] * s + v[1] * s], [x + v[0] * s, y + v[1] * s]], { open: true, w: 0.3 });
      },
      grid(x, y, w, h, step = 5, o = {}) {
        doc.setDrawColor(...(o.color || FAINT)); doc.setLineWidth(0.15);
        for (let gx = 0; gx <= w + 0.01; gx += step) doc.line(...P(x + gx, y), ...P(x + gx, y + h));
        for (let gy = 0; gy <= h + 0.01; gy += step) doc.line(...P(x, y + gy), ...P(x + w, y + gy));
      },
      col,
    };
    return d;
  }

  /* ---------- top half: notes, worked example, tips ---------- */
  function measureTop(doc, t, s) {
    const nW = 88, eW = 83;
    const notes = (t.notes || []).map((n) => MT.layout(doc, n, nW - 5, s));
    const notesH = 7 + notes.reduce((a, l) => a + l.h + 1.3, 0);
    const ex = t.example || {};
    const exQ = MT.layout(doc, ex.q || '', eW - 6, s, {});
    const exSteps = (ex.steps || []).map((st) => MT.layout(doc, st, eW - 10, s));
    const exA = ex.a ? MT.layout(doc, '**Answer:** ' + ex.a, eW - 6, s) : null;
    const exD = ex.diagram ? ex.diagram.h + 2 : 0;
    const exH = 3 + 6 + exQ.h + 1.5 + exD + exSteps.reduce((a, l) => a + l.h + 0.6, 0) + (exA ? exA.h + 1.5 : 0) + 3;
    const tips = (t.tips || []).map((n) => MT.layout(doc, n, CW - 12, s));
    const tipsH = tips.length ? 3 + 5.5 + tips.reduce((a, l) => a + l.h + 0.8, 0) + 2 : 0;
    return { s, nW, eW, notes, notesH, exQ, exSteps, exA, exD, exH, tips, tipsH, total: Math.max(notesH, exH) + (tipsH ? 4 + tipsH : 0) };
  }

  function drawTop(doc, t, y0, col) {
    const avail = TOP_END - 1 - y0;
    let m;
    for (const s of [10.8, 10.4, 10, 9.6, 9.2, 8.8, 8.4, 8, 7.6, 7.2]) { m = measureTop(doc, t, s); if (m.total <= avail) break; }
    if (m.total > avail) warn('top half overflows by ' + (m.total - avail).toFixed(1) + 'mm: shorten notes/example/tips');
    else if (m.s < 8.4) warn('top half is crowded (font ' + m.s + 'pt): consider shortening notes/example/tips');
    // notes
    font(doc, true, 10.5, col); doc.text('Key notes', L, y0 + 4.5);
    let y = y0 + 7;
    for (const l of m.notes) {
      doc.setFillColor(...col); doc.circle(L + 1.3, y + l.rows[0].base - 1.1, 0.75, 'F');
      MT.draw(doc, l, L + 4.5, y);
      y += l.h + 1.3;
    }
    // worked example box
    const ex = t.example || {};
    const ex0 = 112, exTop = y0;
    const boxH = Math.max(m.exH, m.notesH);
    doc.setFillColor(...tint(col, 0.92)); doc.setDrawColor(...tint(col, 0.6)); doc.setLineWidth(0.3);
    doc.roundedRect(ex0, exTop, m.eW, boxH, 2, 2, 'FD');
    font(doc, true, 10.5, col); doc.text('Worked example', ex0 + 3, exTop + 6.5);
    y = exTop + 9;
    MT.draw(doc, m.exQ, ex0 + 3, y); y += m.exQ.h + 1.5;
    if (ex.diagram) { ex.diagram.draw(drawApi(doc, ex0 + 3, y, col)); y += m.exD; }
    for (const l of m.exSteps) {
      doc.setDrawColor(...tint(col, 0.4)); doc.setLineWidth(0.5);
      doc.line(ex0 + 5, y + 0.6, ex0 + 5, y + l.h - 0.4);
      MT.draw(doc, l, ex0 + 7.5, y); y += l.h + 0.6;
    }
    if (m.exA) { y += 1; MT.draw(doc, m.exA, ex0 + 3, y, { color: col }); }
    // tips
    if (m.tips.length) {
      let ty = y0 + Math.max(m.notesH, boxH) + 4;
      doc.setFillColor(255, 248, 225); doc.setDrawColor(240, 200, 90); doc.setLineWidth(0.3);
      doc.roundedRect(L, ty, CW, m.tipsH, 2, 2, 'FD');
      font(doc, true, 10, [150, 95, 0]); doc.text('Watch out & top tips', L + 3, ty + 5.8);
      ty += 8.5;
      for (const l of m.tips) {
        font(doc, true, m.s, [150, 95, 0]); doc.text('!', L + 4, ty + l.rows[0].base);
        MT.draw(doc, l, L + 8, ty); ty += l.h + 0.8;
      }
    }
  }

  /* ---------- bottom half: two questions with working space ---------- */
  function drawQuestion(doc, q, idx, y0, y1, col) {
    const lvlName = RS.LEVEL_NAMES[q.level] || q.level;
    const label = 'Q' + (idx + 1) + '  ·  ' + lvlName;
    font(doc, true, 9.5);
    const lw = doc.getTextWidth(label) + 6;
    const lc = q.level === 'support' ? [22, 135, 90] : q.level === 'core' ? col : [190, 70, 20];
    doc.setFillColor(...lc); doc.roundedRect(L, y0, lw, 6.2, 3.1, 3.1, 'F');
    font(doc, true, 9.5, [255, 255, 255]); doc.text(label, L + 3, y0 + 4.4);
    if (q.calc != null) { font(doc, false, 8, GREY); doc.text(q.calc ? 'Calculator allowed' : 'No calculator', R, y0 + 4.4, { align: 'right' }); }
    // diagram.under: true puts the diagram on the left under the question text, so a drawing panel can use the full height
    const under = !!(q.diagram && q.diagram.under && q.parts);
    const dW = q.diagram && !under ? (q.diagram.w || 60) : 0;
    // a drawing question (with parts) gets a panel of squared paper or blank space down the right-hand side;
    // the parts sit in a column to its left, each with dotted working space
    const kinds = q.parts ? q.parts.map((p) => spaceKind(p)) : [];
    const qKind = q.grid != null ? spaceKind(q) : 'dots';
    // single questions get the panel only for squared paper with no diagram (constructions keep the full width)
    const panelKind = q.parts ? (qKind !== 'dots' ? qKind : kinds.find((k) => k !== 'dots')) : (qKind === 'grid' && !q.diagram ? 'grid' : null);
    const PW = Math.max(q.parts ? 68 : 62, dW);
    const textW = CW - (dW ? dW + 4 : panelKind ? PW + 4 : 0);
    let y = y0 + 8.5;
    const size = 10.5;
    if (q.q) { y = MT.text(doc, q.q, L, y, textW, size) + 1; }
    if (under) { q.diagram.draw(drawApi(doc, L, y, col)); y += q.diagram.h + 2; }
    else if (q.diagram) { q.diagram.draw(drawApi(doc, R - dW, y0 + 8, col)); }
    const diagBottom = q.diagram && !under ? y0 + 8 + q.diagram.h : y;
    const answerLine = !q.parts;
    if (q.parts) {
      let colR = dW ? R - dW - 4 : R;
      if (dW && diagBottom > y1) warn(q.level + ' question: diagram is too tall for the question block');
      if (panelKind) {
        const pTop = dW ? Math.max(diagBottom + 2, y) + 1 : y0 + 7;
        if (y1 - 1 - pTop < 24) warn(q.level + ' question: drawing panel is only ' + (y1 - 1 - pTop).toFixed(1) + 'mm tall (need 24+)');
        workSpace(doc, panelKind, R - PW, pTop, R, y1 - 1);
        if (panelKind === 'blank') { doc.setDrawColor(...FAINT); doc.setLineWidth(0.3); doc.rect(R - PW, pTop + 1, PW, y1 - 2 - pTop); }
        colR = R - PW - 4;
      }
      const lays = q.parts.map((p) => MT.layout(doc, p.q, colR - L - 8, size));
      const textH = lays.reduce((a, l) => a + l.h, 0);
      // a part that is answered in the panel only needs a little space of its own
      const inPanel = kinds.map((k) => !!panelKind && k !== 'dots');
      const wts = inPanel.map((b) => (b ? 0.08 : 1));
      const free = Math.max(0, y1 - Math.max(y, 0) - textH), wSum = wts.reduce((a, b) => a + b, 0);
      q.parts.forEach((p, i) => {
        const gap = free * wts[i] / wSum;
        if (!inPanel[i] && gap < (under ? 2 : panelKind ? 8 : 9)) warn(q.level + ' question: only ' + gap.toFixed(1) + 'mm working space per part (need 9+): fewer/shorter parts');
        font(doc, true, size); doc.setTextColor(...INK);
        doc.text('(' + String.fromCharCode(97 + i) + ')', L, y + lays[i].rows[0].base);
        MT.draw(doc, lays[i], L + 8, y);
        dotGrid(doc, L + 8, y + lays[i].h + 1.5, colR, y + lays[i].h + gap - 2);
        y += lays[i].h + gap;
      });
    } else {
      if (panelKind) {
        // squared-paper panel on the right, full height; dotted space and the answer line on the left
        const pTop = y0 + 7;
        workSpace(doc, 'grid', R - PW, pTop, R, y1 - 1);
        const cR = R - PW - 4;
        if (y1 - 9 - (y + 1) < 0) warn(q.level + ' question: text runs into the answer line beside the grid');
        dotGrid(doc, L, y + 1, cR, y1 - 9);
        font(doc, true, 10); doc.setTextColor(...INK); doc.text('Answer:', L, y1 - 2.5);
        doc.setDrawColor(...GREY); doc.setLineWidth(0.3); doc.line(L + 16, y1 - 2, cR, y1 - 2);
        return;
      }
      const gTop = y + 1;
      const gRight = q.diagram ? R - dW - 4 : R;
      if (q.diagram && diagBottom > y1 - 9) warn(q.level + ' question: diagram is too tall (' + (diagBottom - y0).toFixed(0) + 'mm from the label; max ' + (y1 - 9 - y0).toFixed(0) + 'mm)');
      if (y1 - 9 - gTop < 14) warn(q.level + ' question: only ' + (y1 - 9 - gTop).toFixed(1) + 'mm working space (need 14+): shorten question or diagram');
      workSpace(doc, spaceKind(q), L, gTop, gRight, y1 - 9);
      font(doc, true, 10); doc.setTextColor(...INK); doc.text('Answer:', R - 72, y1 - 2.5);
      doc.setDrawColor(...GREY); doc.setLineWidth(0.3); doc.line(R - 56, y1 - 2, R, y1 - 2);
    }
  }

  /* ---------- question-only pages: four questions, two across and two down ----------
     Each question has a tall box: label, words, diagram, then the working space. A question answered on squared, dotty or
     plain paper gets that paper across the whole box, below its parts. */
  const CELLW = (CW - 8) / 2, PAGE_TOP = 32, CELLH = (Q_END + 2 - PAGE_TOP) / 2;
  /** words laid out to fit the box. A list set out along a line starts a new line between items, never inside one; a table
      (lines whose columns line up) is made smaller instead. Things that belong together stay on one line: a number and its
      unit, the digits of a long number, coordinates, and an equation short enough to fit. */
  const NB = '\u00a0';
  const together = (l) => l.replace(/(\d) (?=\d{3}(?!\d))/g, '$1' + NB).replace(/(\d) (?=(?:mm|cm|m|km|g|kg|ml|cl|l|litres|°C|s|min|h|d\.p|s\.f)(?:[\^\s.,;:?)]|$))/g, '$1' + NB)
    .replace(/(\([−-]?[\w.?]+,) (?=[−-]?[\w.?]+\))/g, '$1' + NB);
  const equations = (l) => l.replace(/(\S) ([=+−×÷<>≤≥≈]) (?=\S)/g, '$1' + NB + '$2' + NB);
  function fitText(doc, str, w) {
    const one = (l, size) => MT.layout(doc, l, w, size).rows.length === 1;
    let lines = together(String(str)).split('\n').map((l) => { const e = equations(l); return MT.layout(doc, e, w, 10.5).w <= w ? e : l; });
    const cols = (l) => /\S {3,}\S/.test(l) && !/^\S{1,2} {3,}/.test(l); // "A   words" is a labelled line, not columns
    let size = 10.5;
    if (lines.filter(cols).length > 1) {
      while (size > 8 && lines.some((l) => cols(l) && !one(l, size))) size -= 0.25;
      if (lines.some((l) => cols(l) && !one(l, size))) warn('a table wraps');
    } else {
      lines = lines.flatMap((l) => {
        if (!/\S {2,}\S/.test(l) || /^\S{1,2} {3,}/.test(l) || one(l, size)) return [l];
        const bits = l.replace(/(\([a-z]+\)(?:\*\*)?|\b[A-Z]:) {2,}/g, '$1' + NB + NB).split(/( {2,})/), out = [bits[0]];
        for (let i = 1; i < bits.length; i += 2) { const both = out[out.length - 1] + bits[i] + bits[i + 1]; if (one(both, size) && !(i === 1 && /[:?]$/.test(bits[0]))) out[out.length - 1] = both; else out.push(bits[i + 1]); }
        return out;
      });
    }
    const lay = MT.layout(doc, lines.join('\n'), w, size);
    if (lay.w > w + 0.5) warn('words are ' + (lay.w - w).toFixed(1) + 'mm too wide for the box');
    return lay;
  }
  function questionPage(doc, qs, first, colOf, topicOf) {
    const mx = W / 2, my = PAGE_TOP + CELLH;
    doc.setDrawColor(...FAINT); doc.setLineWidth(0.3); doc.setLineDashPattern([1.5, 1.5], 0);
    doc.line(mx, PAGE_TOP, mx, qs.length > 2 ? Q_END : my - 4);
    if (qs.length > 2) doc.line(L, my - 1.5, R, my - 1.5);
    doc.setLineDashPattern([], 0);
    qs.forEach((q, k) => {
      const y0 = PAGE_TOP + (k > 1 ? CELLH + 1.5 : 0);
      drawCell(doc, q, first + k, k % 2 ? mx + 4 : L, y0, y0 + CELLH - 4.5, colOf(k), topicOf && topicOf(k));
    });
  }
  function drawCell(doc, q, idx, x0, y0, y1, col, topic) {
    const x1 = x0 + CELLW, label = 'Q' + (idx + 1) + '  ·  ' + (RS.LEVEL_NAMES[q.level] || q.level);
    font(doc, true, 9.5);
    const lw = doc.getTextWidth(label) + 6;
    doc.setFillColor(...(q.level === 'support' ? [22, 135, 90] : q.level === 'core' ? col : [190, 70, 20])); doc.roundedRect(x0, y0, lw, 6.2, 3.1, 3.1, 'F');
    font(doc, true, 9.5, [255, 255, 255]); doc.text(label, x0 + 3, y0 + 4.4);
    if (q.calc != null) { font(doc, false, 8, GREY); doc.text(q.calc ? 'Calculator allowed' : 'No calculator', x1, y0 + 4.4, { align: 'right' }); }
    let y = y0 + 8.5;
    if (topic) {
      font(doc, false, 8, GREY);
      let t = topic; while (doc.getTextWidth(t) > CELLW) t = t.replace(/…$/, '').slice(0, -1).trimEnd() + '…';
      doc.text(t, x0, y + 2); y += 4.5;
    }
    if (q.q) { const lay = fitText(doc, q.q, CELLW); MT.draw(doc, lay, x0, y); y += lay.h + 1.5; }
    const parts = q.parts || [], kinds = parts.map(spaceKind), own = q.grid != null ? spaceKind(q) : 'dots';
    const paper = own !== 'dots' ? own : kinds.find((k) => k !== 'dots');
    const lays = parts.map((p) => fitText(doc, p.q, CELLW - 8)), textH = lays.reduce((a, l) => a + l.h, 0);
    const onPaper = kinds.map((k) => k !== 'dots'), dotted = onPaper.filter((b) => !b).length;
    const left = y1 - y - textH - onPaper.filter(Boolean).length * 1.5; // for the diagram and the working
    let free = left;
    if (q.diagram) {
      const w = q.diagram.w || 60, h = q.diagram.h;
      let k = Math.min(1, CELLW / w);
      // a crowded box: a slightly smaller diagram, unless pupils measure it
      const measured = /measure|protractor|accurately|1 cm/i.test([q.q || '', ...parts.map((p) => p.q)].join(' ').replace(/not drawn accurately/gi, ''));
      if (!measured) k = Math.min(k, Math.max(0.88, (left - 2.5 - (paper ? 50 + 11 * dotted : 12 * dotted)) / h));
      q.diagram.draw(drawApi(doc, x0 + (CELLW - w * k) / 2, y, col, k)); y += h * k + 2.5; free -= h * k + 2.5;
    }
    // the paper takes what is left once each part has room of its own
    const gap = paper && dotted ? Math.max(9, Math.min(16, (free - 62) / dotted)) : dotted ? free / dotted : 0;
    if (dotted && gap < 11 && !paper) warn(q.level + ' question: only ' + gap.toFixed(1) + 'mm working space per part');
    parts.forEach((p, i) => {
      font(doc, true, 10.5); doc.text('(' + String.fromCharCode(97 + i) + ')', x0, y + lays[i].rows[0].base);
      MT.draw(doc, lays[i], x0 + 8, y); y += lays[i].h;
      if (onPaper[i]) { y += 1.5; return; }
      dotGrid(doc, x0 + 8, y + 1.5, x1, y + gap - 2); y += gap;
    });
    if (parts.length && !paper) return;
    const end = parts.length ? y1 : y1 - 9;
    if (end - y < (paper ? 45 : 25)) warn(q.level + ' question: only ' + (end - y).toFixed(1) + 'mm of ' + (paper || 'working') + ' space');
    workSpace(doc, paper || 'dots', x0, y, x1, end);
    if (paper === 'blank') { doc.setDrawColor(...FAINT); doc.setLineWidth(0.3); doc.rect(x0, y + 1, CELLW, end - y - 1); }
    if (!parts.length) {
      font(doc, true, 10); doc.setTextColor(...INK); doc.text('Answer:', x0, y1 - 2.5);
      doc.setDrawColor(...GREY); doc.setLineWidth(0.3); doc.line(x0 + 16, y1 - 2, x1, y1 - 2);
    }
  }

  /* Working space: 'dots' (default), 'grid' (5 mm squared paper, cm lines darker), 'iso' (isometric dotty paper)
     or 'blank' (for constructions).
     A question or part sets it with grid: true / 'grid' / 'blank'; otherwise it is chosen from the wording. */
  function spaceKind(p) {
    if (p.grid === true || p.grid === 'grid') return 'grid';
    if (p.grid === 'blank') return 'blank';
    if (p.grid === 'iso') return 'iso';
    if (p.grid === false || p.grid === 'dots') return 'dots';
    return 'dots';
  }
  function workSpace(doc, kind, x0, y0, x1, y1) {
    if (kind === 'grid') return squareGrid(doc, x0, y0, x1, y1);
    if (kind === 'blank') return;
    if (kind === 'iso') return isoGrid(doc, x0, y0, x1, y1);
    dotGrid(doc, x0, y0, x1, y1);
  }
  function squareGrid(doc, x0, y0, x1, y1) {
    const nx = Math.floor((x1 - x0) / 5), ny = Math.floor((y1 - y0 - 1) / 5);
    if (nx < 2 || ny < 2) return dotGrid(doc, x0, y0, x1, y1);
    const gx = x0, gy = y0 + 1;
    for (let pass = 0; pass < 2; pass++) {
      doc.setDrawColor(...(pass ? [175, 182, 192] : [218, 222, 228])); doc.setLineWidth(pass ? 0.18 : 0.12);
      for (let i = 0; i <= nx; i++) if ((i % 2 === 0) === !!pass) doc.line(gx + i * 5, gy, gx + i * 5, gy + ny * 5);
      for (let j = 0; j <= ny; j++) if ((j % 2 === 0) === !!pass) doc.line(gx, gy + j * 5, gx + nx * 5, gy + j * 5);
    }
  }

  /* isometric dotty paper: columns 4.33 mm apart, dots 5 mm apart, every other column half a step down */
  function isoGrid(doc, x0, y0, x1, y1) {
    doc.setFillColor(150, 158, 170);
    const dx = 4.33;
    for (let i = 0, x = x0 + 1.5; x <= x1 - 1; i++, x += dx) {
      for (let y = y0 + 2 + (i % 2 ? 2.5 : 0); y <= y1 - 1; y += 5) doc.circle(x, y, 0.28, 'F');
    }
  }

  function dotGrid(doc, x0, y0, x1, y1) {
    if (y1 - y0 < 4) return;
    doc.setFillColor(...FAINT);
    for (let y = y0 + 2; y <= y1; y += 5) for (let x = x0 + 2; x <= x1; x += 5) doc.circle(x, y, 0.22, 'F');
  }

  // many printers cannot print the top 4 to 5 mm of the page, so the QR code starts below that
  const QR_TOP = 6;

  /* QR code: a white square at the right of the header band. size in mm, quiet zone included. */
  function drawQR(doc, text, x, y, size) {
    const q = window.qrcode(0, 'M'); q.addData(text); q.make();
    const n = q.getModuleCount(), quiet = 2, m = size / (n + quiet * 2);
    doc.setFillColor(255, 255, 255); doc.roundedRect(x, y, size, size, 1, 1, 'F');
    doc.setFillColor(0, 0, 0);
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (!q.isDark(r, c)) continue;
        let e = c; while (e + 1 < n && q.isDark(r, e + 1)) e++; // one rectangle per run of dark modules
        doc.rect(x + (quiet + c) * m, y + (quiet + r) * m, (e - c + 1) * m + 0.02, m + 0.02, 'F');
        c = e;
      }
    }
  }

  // qr: { url, label } to put a QR code at the right of the band (first page only)
  function header(doc, topRight, title, kicker, col, sub, qr) {
    const band = 30, qs = qr ? 22.5 : 0, rx = qr ? R - qs - 3 : R;
    doc.setFillColor(...col); doc.rect(0, 0, W, band, 'F');
    font(doc, false, 8.5, tint(col, 0.75)); doc.text(kicker, L, 10);
    const tw = qr ? 100 : 120;
    const lay = MT.layout(doc, title, tw, 16, { bold: true });
    const fs = lay.rows.length > 1 ? 13 : 16;
    MT.text(doc, '**' + title + '**', L, 12, tw + 5, fs, { color: [255, 255, 255] });
    font(doc, true, 8.5, [255, 255, 255]); doc.text(topRight, rx, 10, { align: 'right' });
    font(doc, false, 8, tint(col, 0.75));
    doc.text(doc.splitTextToSize(sub, qr ? 44 : 58).slice(0, 3), rx, 14.5, { align: 'right' });
    if (qr) {
      drawQR(doc, qr.url, R - qs, QR_TOP, qs);
      font(doc, true, 7, [255, 255, 255]); doc.text(qr.label, rx, 27, { align: 'right' });
    }
  }

  // titles printed as plain text (answers page, slim header): turn simple powers into ² ³ and drop bold marks
  function plainTitle(t) { return String(t).replace(/\^2\b/g, '²').replace(/\^3\b/g, '³').replace(/\*\*/g, ''); }

  function slimHeader(doc, topRight, title, kicker, col, qr) {
    const qs = qr ? 17.5 : 0, rx = qr ? R - qs - 3 : R;
    doc.setFillColor(...col); doc.rect(0, 0, W, 20, 'F');
    font(doc, false, 8, tint(col, 0.75)); doc.text(kicker, L, 7.5);
    const tw = qr ? 112 : 140;
    font(doc, true, 13); title = plainTitle(title); const fs = doc.getTextWidth(title) > tw - 12 ? 11 : 13;
    font(doc, true, fs, [255, 255, 255]); doc.text(doc.splitTextToSize(title, tw)[0], L, 15);
    font(doc, true, 8.5, [255, 255, 255]); doc.text(topRight, rx, 7.5, { align: 'right' });
    if (qr) {
      drawQR(doc, qr.url, R - qs, QR_TOP, qs);
      font(doc, true, 7, [255, 255, 255]); doc.text(qr.label, rx, 15, { align: 'right' });
    }
  }

  /* Every printed page says how the sheets were made (RS.DISCLAIMER). A topic with a known issue (RS.KNOWN) also
     gets one amber line above the footer rule on each of its sheet pages. */
  function footer(doc, sheetCode, page, pages, note, known) {
    const issues = [].concat(known || []);
    issues.forEach((one, k) => {
      const txt = 'Known issue: ' + one;
      let size = 7; font(doc, true, size, [176, 84, 0]);
      while (doc.getTextWidth(txt) > CW && size > 5.6) { size -= 0.2; font(doc, true, size, [176, 84, 0]); }
      if (doc.getTextWidth(txt) > CW) warn('known-issue note is too long for one line');
      doc.text(txt, L, 283.4 - 2.6 * (issues.length - 1 - k));
    });
    doc.setDrawColor(...FAINT); doc.setLineWidth(0.3); doc.line(L, 284.8, R, 284.8);
    font(doc, false, 7.5, GREY);
    doc.text('Unstuck, mistakes.cool  ·  ' + note, L, 288.2);
    doc.text('Sheet ' + sheetCode + '  ·  page ' + page + ' of ' + pages, R, 288.2, { align: 'right' });
    let ds = 7; font(doc, true, ds, INK);
    while (doc.getTextWidth(RS.DISCLAIMER) > CW && ds > 5.6) { ds -= 0.1; font(doc, true, ds, INK); }
    doc.text(RS.DISCLAIMER, L, 291.6);
  }

  /* ---------- public: build both PDFs ----------
     topics: [{ code, pages }] (or codes: ['7.03.01', …] for one page each). notes: true puts the notes, worked
     example and tips on each topic's first page with 2 questions; every other page is question-only with 4. */
  // few: 2 questions on each topic and no notes, 4 questions to a page whatever their topics, numbered straight through
  /** the topics on a sheet with their questions: the PDFs and the on-screen answers must both use this */
  const itemsFor = (list, tier, sheetCode, few, notes) => list.map(({ code, pages }) => {
    const cat = RS.catalogueByCode[code];
    const t = RS.topics[code];
    const n = few ? 2 : RS.questionCount(pages || 1, notes);
    return { code, cat, t, pages: pages || 1, title: t.title || cat.title, qs: RS.questionsFor(code, tier, sheetCode, n) };
  });

  RS.buildPDFs = async function ({ codes, topics, tier, sheetCode, pupil, few = false, notes = !few, oneFile = false, countOnly = false, compact = false, qrUrl = null }) {
    const fonts = await loadFonts();
    const tierName = (RS.TIERS[tier] || RS.TIERS.SC).name;
    const items = itemsFor(topics || codes.map((code) => ({ code, pages: 1 })), tier, sheetCode, few, notes);
    const totalPages = few ? Math.ceil(items.length / 2) : items.reduce((a, it) => a + it.pages, 0);
    const dateStr = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

    // countOnly: lay out just the answers, to say how many pages they need before the PDFs are made
    if (countOnly) oneFile = false;

    /* sheet */
    if (qrUrl) oneFile = false;
    const ansNote = qrUrl ? 'Answers: scan the QR code on page 1' : oneFile ? 'Answers: at the end of this PDF' : 'Answers: separate PDF with the same sheet code';
    const qrFor = (n) => (qrUrl && n === 1 ? { url: qrUrl, label: 'Scan for answers' } : null);
    const doc = newDoc(fonts, 'Practice sheet ' + sheetCode);
    let pageNo = 0;
    const dashed = (y) => { doc.setDrawColor(...FAINT); doc.setLineWidth(0.3); doc.setLineDashPattern([1.5, 1.5], 0); doc.line(L, y, R, y); doc.setLineDashPattern([], 0); };
    // question-only page: slim header and a name line, then four questions, two across and two down
    const nameLine = (left) => {
      font(doc, false, 8.5, GREY); doc.text('Name', 142, 26.5);
      doc.setDrawColor(...GREY); doc.setLineWidth(0.25); doc.line(151, 27.1, R - 2, 27.1);
      if (pupil) { font(doc, false, 9, INK); doc.text(pupil, 152, 26.2); }
      font(doc, false, 8.5, GREY); doc.text(left, L, 26.5);
    };
    for (let p = 0; few && !countOnly && p < totalPages; p++) {
      if (pageNo++) doc.addPage();
      const two = items.slice(p * 2, p * 2 + 2);
      slimHeader(doc, tierName, 'Questions to practise', 'QUESTIONS ONLY', [40, 48, 64], qrFor(pageNo));
      nameLine('2 questions on each topic');
      curCode = two.map((it) => it.code).join(' ');
      questionPage(doc, two.flatMap((it) => it.qs), p * 4, (k) => YEAR_COL[two[k >> 1].cat.year] || YEAR_COL[7], (k) => two[k >> 1].code + '  ' + plainTitle(two[k >> 1].title));
      footer(doc, sheetCode, pageNo, totalPages, ansNote, two.filter((it) => RS.KNOWN[it.code]).map((it) => it.code + ' ' + RS.KNOWN[it.code]));
    }
    for (const it of countOnly || few ? [] : items) {
      curCode = it.code;
      const col = YEAR_COL[it.cat.year] || YEAR_COL[7];
      let qi = 0;
      for (let pg = 0; pg < it.pages; pg++) {
        if (pageNo++) doc.addPage();
        const withNotes = notes && pg === 0;
        const kicker = (withNotes ? 'PRACTICE SHEET' : 'RECALL PRACTICE') + '  ·  ' + it.code;
        if (!withNotes) {
          slimHeader(doc, 'Year ' + it.cat.year + '  ·  ' + tierName, it.title, kicker, col, qrFor(pageNo));
          nameLine(it.cat.code + '  ' + (it.pages > 1 ? 'Practice page ' + (pg + 1) + ' of ' + it.pages : 'Practice page'));
          questionPage(doc, it.qs.slice(qi, qi + 4), qi, () => col); qi += 4;
          footer(doc, sheetCode, pageNo, totalPages, ansNote, RS.KNOWN[it.code]);
          continue;
        }
        header(doc, 'Year ' + it.cat.year + '  ·  ' + tierName, it.title, kicker, col, 'Unit ' + it.cat.unit + ' ' + it.cat.unitName, qrFor(pageNo));
        // I can + name
        const ican = MT.layout(doc, it.cat.text, 120, 9);
        const icH = Math.max(10, ican.h + 4);
        doc.setFillColor(...tint(col, 0.94)); doc.rect(L, 33, CW, icH, 'F');
        doc.setFillColor(...col); doc.rect(L, 33, 1.2, icH, 'F');
        MT.draw(doc, ican, L + 4, 33 + (icH - ican.h) / 2, { color: INK });
        font(doc, false, 8.5, GREY);
        const nameY = 33 + icH / 2 + 1.2;
        doc.text('Name', 142, nameY);
        doc.setDrawColor(...GREY); doc.setLineWidth(0.25); doc.line(151, nameY + 0.6, R - 2, nameY + 0.6);
        if (pupil) { font(doc, false, 9, INK); doc.text(pupil, 152, nameY - 0.3); }
        if (withNotes) {
          drawTop(doc, it.t, 33 + icH + 4, col);
          // divider
          doc.setDrawColor(...col); doc.setLineWidth(0.6); doc.line(L, TOP_END + 2, R, TOP_END + 2);
          font(doc, true, 10, col); doc.setFillColor(255, 255, 255);
          const yt = 'Your turn';
          const tw = doc.getTextWidth(yt) + 6;
          doc.rect(W / 2 - tw / 2, TOP_END - 1, tw, 6, 'F'); doc.text(yt, W / 2, TOP_END + 3.2, { align: 'center' });
          const mid = (Q_TOP + Q_END) / 2;
          drawQuestion(doc, it.qs[qi], qi, Q_TOP, mid - 2, col); qi++;
          dashed(mid + 0.5);
          drawQuestion(doc, it.qs[qi], qi, mid + 3, Q_END, col); qi++;
        }
        footer(doc, sheetCode, pageNo, totalPages, ansNote, RS.KNOWN[it.code]);
      }
    }

    /* answers */
    // one file: answers follow the questions in the same PDF, starting on a new page
    const ans = oneFile ? doc : newDoc(fonts, 'Answers ' + sheetCode);
    if (oneFile) ans.addPage();
    const first = oneFile ? doc.getNumberOfPages() : 1;
    const ACOL = [40, 48, 64];
    const ansHeader = () => {
      header(ans, tierName, 'Answers', 'PRACTICE SHEET ANSWERS  ·  ' + dateStr, ACOL, 'Check this code matches your sheet: ' + sheetCode);
      font(ans, false, 8.5, GREY);
      ans.text('Mark each answer. If it is wrong, read the working carefully and try the question again before looking at the next one.', L, 36);
      return 41;
    };
    let y = ansHeader();
    const pagesA = [];
    const newPage = () => { ans.addPage(); y = 12; };
    const COLW = (CW - 6) / 2; // compact: two columns with a 6 mm gap
    for (const it of items) {
      const col = YEAR_COL[it.cat.year] || YEAR_COL[7];
      const blocks = it.qs.map((q, i) => answerBlock(ans, q, few ? items.indexOf(it) * 2 + i : i, compact, compact ? COLW : CW));
      const need = 9 + blocks.reduce((a, b) => a + b.h, 0) / (compact ? 2 : 1);
      // never leave a topic heading alone at the foot of a page
      if (y + Math.max(10 + blocks[0].h, Math.min(need, compact ? 40 : 60)) > 280) newPage();
      ans.setFillColor(...tint(col, 0.9)); ans.rect(L, y, CW, 7, 'F');
      ans.setFillColor(...col); ans.rect(L, y, 1.2, 7, 'F');
      font(ans, true, 9.5, col); ans.text(it.code + '   ' + plainTitle(it.title), L + 4, y + 4.9);
      font(ans, false, 8, GREY); ans.text('Score:  ____ / ' + it.qs.length, R - 2, y + 4.9, { align: 'right' });
      y += compact ? 8.5 : 9.5;
      if (!compact) {
        for (const b of blocks) {
          if (y + b.h > 280) newPage();
          b.draw(y); y += b.h;
        }
      } else {
        // two columns, read down the left then down the right; a long topic carries on over the page
        let rest = blocks.slice();
        while (rest.length) {
          if (y + rest[0].h > 280) newPage();
          const avail = 280 - y, half = rest.reduce((a, b) => a + b.h, 0) / 2;
          let lh = 0, k = 0;
          while (k < rest.length && lh + rest[k].h <= avail && (k === 0 || lh + rest[k].h / 2 <= half)) lh += rest[k++].h;
          const left = rest.slice(0, k); rest = rest.slice(k);
          let rh = 0, m = 0;
          while (m < rest.length && rh + rest[m].h <= avail) rh += rest[m++].h;
          const right = rest.slice(0, m); rest = rest.slice(m);
          let yl = y; for (const b of left) { b.draw(yl, L); yl += b.h; }
          let yr = y; for (const b of right) { b.draw(yr, L + COLW + 6); yr += b.h; }
          if (right.length) { ans.setDrawColor(...FAINT); ans.setLineWidth(0.2); ans.line(L + COLW + 3, y, L + COLW + 3, Math.max(yl, yr) - 1); }
          y = Math.max(yl, yr);
          if (rest.length) { newPage(); font(ans, true, 8, col); ans.text(it.code + '   ' + plainTitle(it.title) + '  (continued)', L, y + 3); y += 6; }
        }
      }
      y += 3;
    }
    const nA = ans.getNumberOfPages() - first + 1;
    if (countOnly) return { sheetPages: totalPages, answerPages: nA };
    for (let p = 1; p <= nA; p++) { ans.setPage(first + p - 1); footer(ans, sheetCode, p, nA, 'Answers'); }
    return oneFile ? { sheet: doc, answers: null } : { sheet: doc, answers: ans };
  };

  /* The answers as pictures for the web page, because phones (Android above all) often cannot open a PDF made in the
     browser. The same answerBlock draws them, in a narrow column, on a stand-in doc that writes SVG. */
  function svgDoc(real) {
    const out = [], hex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join(''), n = (v) => +v.toFixed(3);
    let ink = '#000', stroke = '#000', fill = '#000', lw = 0.2;
    const paint = (st) => `fill="${/F/.test(st) ? fill : 'none'}"` + (/S|D/.test(st) ? ` stroke="${stroke}" stroke-width="${lw}"` : '');
    const doc = Object.create(real);
    return Object.assign(doc, {
      svg: out,
      setTextColor(...c) { ink = hex(c); }, setDrawColor(...c) { stroke = hex(c); }, setFillColor(...c) { fill = hex(c); }, setLineWidth(w) { lw = w; },
      setFont(...a) { real.setFont(...a); }, setFontSize(v) { real.setFontSize(v); },
      text(s, x, y) {
        const t = String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/ /g, '\u00a0');
        out.push(`<text x="${n(x)}" y="${n(y)}" font-size="${n(real.getFontSize() * 25.4 / 72)}" fill="${ink}"${real.getFont().fontStyle === 'bold' ? ' font-weight="700"' : ''}>${t}</text>`);
      },
      line(x1, y1, x2, y2) { out.push(`<path d="M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}" ${paint('S')}/>`); },
      circle(x, y, r, st = 'S') { out.push(`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" ${paint(st)}/>`); },
      lines(segs, x, y, scale, st = 'S', closed = false) {
        out.push(`<path d="M${n(x)} ${n(y)}${segs.map((g) => (g.length === 6 ? 'c' : 'l') + g.map(n).join(' ')).join('')}${closed ? 'z' : ''}" ${paint(st)}/>`);
      },
    });
  }

  /** answers for the screen: one { code, title, col, svg } for each topic */
  RS.answerPictures = async function ({ topics, tier, sheetCode, few = false, notes = !few }) {
    const real = newDoc(await loadFonts(), 'Answers');
    if (window.FontFace && !RS.answerFont) {
      RS.answerFont = Promise.all([['fonts/DejaVuSans.ttf', '400'], ['fonts/DejaVuSans-Bold.ttf', '700']].map(async ([url, weight]) => document.fonts.add(await new FontFace('Unstuck answers', `url(${url})`, { weight }).load())));
      RS.answerFont.catch(() => { RS.answerFont = null; });
    }
    await RS.answerFont;
    const WIDE = 92; // mm: about the width of a phone, so the writing is a good size with no zooming
    return itemsFor(topics, tier, sheetCode, few, notes).map((it, t) => {
      const doc = svgDoc(real);
      let y = 0;
      it.qs.forEach((q, i) => { const b = answerBlock(doc, q, few ? t * 2 + i : i, false, WIDE - 1, 14); b.draw(y, 0); y += b.h + 1.5; });
      return {
        code: it.code, title: plainTitle(it.title), col: YEAR_COL[it.cat.year] || YEAR_COL[7],
        svg: `<svg viewBox="0 0 ${WIDE} ${y.toFixed(1)}" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;font-family:'Unstuck answers',sans-serif;font-kerning:none;font-variant-ligatures:none">${doc.svg.join('')}</svg>`,
      };
    });
  };

  /* One answer. Full: the question again, working and answer, full width.
     Compact (compact = true): no question text (it is on the sheet), in a column of width colW. */
  function answerBlock(doc, q, i, compact = false, colW = CW, gut = compact ? 13 : 20) {
    const lvl = RS.LEVEL_NAMES[q.level] || q.level;
    const W1 = colW - gut - 2;
    const parts = q.parts ? q.parts.map((p, k) => ({ lab: '(' + String.fromCharCode(97 + k) + ')', q: p.q, a: p.a, w: p.w })) : [{ lab: '', q: null, a: q.a, w: q.w }];
    const lab = compact ? 6 : 8;
    const recap = q.q && !compact ? MT.layout(doc, q.q, W1, 8) : null;
    const pl = parts.map((p) => ({
      p,
      q: p.q && !compact ? MT.layout(doc, p.q, W1 - lab, 8) : null,
      w: (p.w || []).map((s) => MT.layout(doc, s, W1 - lab - 4, compact ? 8.5 : 9)),
      a: MT.layout(doc, compact ? '**' + p.a + '**' : '**Answer: ' + p.a + '**', W1 - lab, compact ? 9 : 9.5),
    }));
    const gap = compact ? 1 : 2;
    const inner = pl.reduce((s, x) => s + (x.q ? x.q.h : 0) + x.w.reduce((a, l) => a + l.h, 0) + x.a.h + gap, 0);
    const h = Math.max(compact ? 10 : 0, 2 + (recap ? recap.h + 1 : 0) + inner + (compact ? 1 : 2));
    return {
      h,
      draw(y, x0 = L) {
        font(doc, true, 9, INK); doc.text('Q' + (i + 1), x0 + 1, y + 4);
        font(doc, false, compact ? 6.5 : 7.5, GREY); doc.text(lvl, x0 + 1, y + 7.3);
        let yy = y + 1;
        const x = x0 + gut;
        if (recap) { MT.draw(doc, recap, x, yy, { color: GREY }); yy += recap.h + 1; }
        for (const x2 of pl) {
          if (x2.p.lab) { font(doc, true, compact ? 8.5 : 9, INK); doc.text(x2.p.lab, x, yy + 3.4); }
          const xi = x + (x2.p.lab ? lab : 0);
          if (x2.q) { MT.draw(doc, x2.q, xi, yy, { color: GREY }); yy += x2.q.h; }
          for (const l of x2.w) {
            doc.setDrawColor(...FAINT); doc.setLineWidth(0.5); doc.line(xi + 1, yy + 0.5, xi + 1, yy + l.h - 0.3);
            MT.draw(doc, l, xi + 4, yy); yy += l.h;
          }
          MT.draw(doc, x2.a, xi, yy, { color: [20, 110, 60] }); yy += x2.a.h + gap;
        }
        doc.setDrawColor(...FAINT); doc.setLineWidth(0.2); doc.line(x0 + gut, y + h - 0.6, x0 + colW, y + h - 0.6);
      },
    };
  }
})();
