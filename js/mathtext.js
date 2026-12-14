/* Maths text for jsPDF: superscripts (x^2, x^{10}), stacked fractions ({3|4}), **bold**,
 * word wrapping and explicit \n line breaks. Units are mm; sizes are pt. */
(function () {
  const PT = 0.3528; // mm per pt
  const SUP = 0.62, FR = 0.9;

  function parseLine(str) {
    const atoms = [];
    let bold = false, buf = '';
    const flush = () => { if (buf) { atoms.push({ k: 't', s: buf, b: bold }); buf = ''; } };
    for (let i = 0; i < str.length; i++) {
      const c = str[i];
      if (c === '*' && str[i + 1] === '*') { flush(); bold = !bold; i++; continue; }
      // keep ratios together: the spaces around a lone ':' (as in "3 : 2") never break a line
      if (c === ' ' && ((str[i + 1] === ':' && str[i + 2] === ' ') || (str[i - 1] === ':' && str[i - 2] === ' '))) { buf += c; continue; }
      if (c === ' ') { flush(); const last = atoms[atoms.length - 1]; if (last && last.k === 'sp') last.n++; else atoms.push({ k: 'sp', n: 1 }); continue; }
      if (c === '^') {
        flush();
        let s;
        if (str[i + 1] === '{') { const j = str.indexOf('}', i + 2); s = str.slice(i + 2, j < 0 ? str.length : j); i = j < 0 ? str.length : j; }
        else { s = str[i + 1] || ''; i++; }
        atoms.push({ k: 'sup', s, b: bold });
        continue;
      }
      if (c === '{') {
        const j = str.indexOf('}', i + 1);
        const inner = j < 0 ? '' : str.slice(i + 1, j);
        if (j > 0 && inner.includes('|')) {
          flush();
          const [n, d] = inner.split('|');
          atoms.push({ k: 'fr', n, d, b: bold });
          i = j;
          continue;
        }
      }
      buf += c;
    }
    flush();
    return atoms;
  }

  function setF(doc, bold, size) { doc.setFont('DejaVu', bold ? 'bold' : 'normal'); doc.setFontSize(size); }

  function atomWidth(doc, a, size) {
    if (a.k === 't') { setF(doc, a.b, size); return doc.getTextWidth(a.s); }
    if (a.k === 'sup') { setF(doc, a.b, size * SUP); return doc.getTextWidth(a.s) + 0.15; }
    if (a.k === 'fr') {
      setF(doc, a.b, size * FR);
      return Math.max(doc.getTextWidth(a.n), doc.getTextWidth(a.d)) + 1.0;
    }
    return 0;
  }

  /** Lay out text into rows that fit maxW. Returns { rows, h, size }. */
  function layout(doc, text, maxW, size, opts = {}) {
    const sizeMm = size * PT;
    setF(doc, false, size);
    const spaceW = doc.getTextWidth(' ');
    const rows = [];
    const lines = String(text == null ? '' : text).split('\n');
    for (const line of lines) {
      const atoms = parseLine(line);
      // group into words (runs of non-space atoms)
      const words = [];
      let cur = null, gap = 1;
      for (const a of atoms) {
        if (a.k === 'sp') { cur = null; gap = a.n > 1 ? 3.5 : 1; continue; }
        if (!cur) { cur = { atoms: [], w: 0, frac: false, gap }; words.push(cur); gap = 1; }
        a.w = atomWidth(doc, a, size);
        cur.atoms.push(a); cur.w += a.w; if (a.k === 'fr') cur.frac = true;
      }
      let row = { items: [], w: 0, frac: false };
      for (const w of words) {
        const sp = spaceW * w.gap;
        const add = (row.items.length ? sp : 0) + w.w;
        if (row.items.length && row.w + add > maxW) { rows.push(row); row = { items: [], w: 0, frac: false }; }
        let x = row.w + (row.items.length ? sp : 0);
        for (const a of w.atoms) { row.items.push({ a, x }); x += a.w; }
        row.w = x; if (w.frac) row.frac = true;
      }
      rows.push(row);
    }
    const lh = opts.lineHeight || 1.42;
    for (const r of rows) {
      r.h = r.frac ? 2.5 * sizeMm : lh * sizeMm;
      r.base = r.frac ? 1.45 * sizeMm : 1.0 * sizeMm;
    }
    const h = rows.reduce((s, r) => s + r.h, 0);
    return { rows, h, size, maxW, w: Math.max(0, ...rows.map((r) => r.w)) };
  }

  function draw(doc, lay, x, y, opts = {}) {
    const size = lay.size, sizeMm = size * PT;
    const color = opts.color || [20, 24, 33];
    doc.setTextColor(...color);
    let top = y;
    for (const r of lay.rows) {
      const ox = opts.align === 'right' ? x + lay.maxW - r.w : opts.align === 'center' ? x + (lay.maxW - r.w) / 2 : x;
      const base = top + r.base;
      for (const { a, x: ax } of r.items) {
        const px = ox + ax;
        if (a.k === 't') { setF(doc, a.b || opts.bold, size); doc.text(a.s, px, base); }
        else if (a.k === 'sup') { setF(doc, a.b || opts.bold, size * SUP); doc.text(a.s, px + 0.1, base - 0.42 * sizeMm); }
        else if (a.k === 'fr') {
          const fs = size * FR;
          setF(doc, a.b || opts.bold, fs);
          const nw = doc.getTextWidth(a.n), dw = doc.getTextWidth(a.d);
          const barY = base - 0.3 * sizeMm;
          doc.setDrawColor(...color); doc.setLineWidth(0.25);
          doc.line(px + 0.3, barY, px + a.w - 0.3, barY);
          doc.text(a.n, px + (a.w - nw) / 2, barY - 0.3 * sizeMm);
          doc.text(a.d, px + (a.w - dw) / 2, barY + 0.97 * sizeMm);
        }
      }
      top += r.h;
    }
    return top;
  }

  /** Convenience: lay out and draw; returns the bottom y. */
  function text(doc, str, x, y, maxW, size, opts = {}) {
    const lay = layout(doc, str, maxW, size, opts);
    return draw(doc, lay, x, y, opts);
  }

  window.MT = { layout, draw, text, PT };
})();
