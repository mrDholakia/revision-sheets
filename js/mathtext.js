/* Unstuck. Copyright (c) 2026 Mr Dholakia. All rights reserved. See LICENSE. */
/* Maths text for jsPDF: superscripts (x^2, x^{10}), stacked fractions ({3|4}, {x^{10}|x^2}), **bold**,
 * column vectors ({#5|−2}), recurring dots over digits ({.3} draws a dot over 3; 0.{.6} = 0.6 recurring;
 * 0.{.1}4{.2} = 0.142 with dots over 1 and 2),
 * a square root over a whole fraction ({√|7m − 5|2}),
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
        else { s = (/^\d+/.exec(str.slice(i + 1)) || [str[i + 1] || ''])[0]; i += s.length || 1; } // x^12 raises the whole 12
        atoms.push({ k: 'sup', s, b: bold });
        continue;
      }
      if (c === '{' && str[i + 1] === '.' && str[i + 3] === '}') {
        flush(); atoms.push({ k: 'dot', s: str[i + 2], b: bold }); i += 3; continue;
      }
      if (c === '{') {
        // find the matching } and the | between top and bottom, skipping braces inside such as x^{10}
        let j = -1, bar = -1;
        for (let m = i + 1, depth = 0; m < str.length; m++) {
          if (str[m] === '{') depth++;
          else if (str[m] === '}') { if (depth === 0) { j = m; break; } depth--; }
          else if (str[m] === '|' && depth === 0 && bar < 0) bar = m;
        }
        if (j > 0 && bar > 0) {
          flush();
          if (str.slice(i + 1, bar) === '√') { // {√|top|bottom}
            const rest = str.slice(bar + 1, j); let k2 = -1;
            for (let m = 0, depth = 0; m < rest.length; m++) { if (rest[m] === '{') depth++; else if (rest[m] === '}') depth--; else if (rest[m] === '|' && depth === 0) { k2 = m; break; } }
            if (k2 > 0) { atoms.push({ k: 'rt', n: inner(rest.slice(0, k2), bold), d: inner(rest.slice(k2 + 1), bold), b: bold }); i = j; continue; }
          }
          const vec = str[i + 1] === '#';
          atoms.push({ k: vec ? 'vec' : 'fr', n: inner(str.slice(i + (vec ? 2 : 1), bar), bold), d: inner(str.slice(bar + 1, j), bold), b: bold });
          i = j;
          continue;
        }
      }
      buf += c;
    }
    flush();
    return atoms;
  }

  /** the top or bottom of a fraction: text and powers on one line */
  function inner(str, bold) {
    return parseLine(str).map((a) => (a.k === 'sp' ? { k: 't', s: ' '.repeat(a.n), b: bold } : Object.assign(a, { b: a.b || bold })));
  }

  function setF(doc, bold, size) { doc.setFont('DejaVu', bold ? 'bold' : 'normal'); doc.setFontSize(size); }

  function atomWidth(doc, a, size) {
    if (a.k === 't') { setF(doc, a.b, size); return doc.getTextWidth(a.s); }
    if (a.k === 'sup') { setF(doc, a.b, size * SUP); return doc.getTextWidth(a.s) + 0.15; }
    if (a.k === 'dot') { setF(doc, a.b, size); return doc.getTextWidth(a.s); }
    if (a.k === 'fr') {
      return Math.max(runWidth(doc, a.n, size * FR), runWidth(doc, a.d, size * FR)) + 1.0;
    }
    if (a.k === 'rt') return Math.max(runWidth(doc, a.n, size * FR), runWidth(doc, a.d, size * FR)) + 1.0 + 0.62 * size * PT + 0.5;
    if (a.k === 'vec') {
      return Math.max(runWidth(doc, a.n, size * FR), runWidth(doc, a.d, size * FR)) + 0.6 + 2 * 0.25 * size * PT + 0.8;
    }
    return 0;
  }

  const runWidth = (doc, atoms, size) => atoms.reduce((s, a) => s + atomWidth(doc, a, size), 0);
  function drawRun(doc, atoms, x, y, size, bold) {
    for (const a of atoms) {
      if (a.k === 't' || a.k === 'dot') { setF(doc, a.b || bold, size); doc.text(a.s, x, y); }
      else if (a.k === 'sup') { setF(doc, a.b || bold, size * SUP); doc.text(a.s, x + 0.1, y - 0.42 * size * PT); }
      x += atomWidth(doc, a, size);
    }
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
        cur.atoms.push(a); cur.w += a.w; if (a.k === 'fr' || a.k === 'vec' || a.k === 'rt') cur.frac = true;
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
      if (r.items.some((i) => i.a.k === 'rt')) { r.h += 0.24 * sizeMm; r.base += 0.24 * sizeMm; } // room above the root sign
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
        else if (a.k === 'dot') {
          setF(doc, a.b || opts.bold, size); doc.text(a.s, px, base);
          doc.setFillColor(...color); doc.circle(px + a.w / 2, base - 0.92 * sizeMm, 0.045 * sizeMm + 0.08, 'F');
        }
        else if (a.k === 'vec') {
          // a column vector: the two entries stacked, centred, between tall round brackets
          const fs = size * FR, br = 0.25 * sizeMm;
          const nw = runWidth(doc, a.n, fs), dw = runWidth(doc, a.d, fs);
          const midY = base - 0.3 * sizeMm, top = midY - 1.12 * sizeMm, bot = midY + 1.12 * sizeMm, hh = bot - top;
          doc.setDrawColor(...color); doc.setLineWidth(0.22);
          const xl = px + 0.3 + br, xr = px + a.w - 0.3 - br;
          doc.lines([[-br, hh * 0.25, -br, hh * 0.75, 0, hh]], xl, top, [1, 1], 'S', false);
          doc.lines([[br, hh * 0.25, br, hh * 0.75, 0, hh]], xr, top, [1, 1], 'S', false);
          const inW = xr - xl;
          drawRun(doc, a.n, xl + (inW - nw) / 2, midY - 0.25 * sizeMm, fs, opts.bold);
          drawRun(doc, a.d, xl + (inW - dw) / 2, midY + 0.92 * sizeMm, fs, opts.bold);
        }
        else if (a.k === 'sup') { setF(doc, a.b || opts.bold, size * SUP); doc.text(a.s, px + 0.1, base - 0.42 * sizeMm); }
        else if (a.k === 'rt') {
          const fs = size * FR, tick = 0.62 * sizeMm, nw = runWidth(doc, a.n, fs), dw = runWidth(doc, a.d, fs), barY = base - 0.3 * sizeMm, xl = px + tick, xr = px + a.w - 0.3, topY = barY - 1.17 * sizeMm, botY = barY + 1.1 * sizeMm;
          doc.setDrawColor(...color); doc.setLineWidth(0.25);
          doc.lines([[0.14 * sizeMm, -0.12 * sizeMm], [0.22 * sizeMm, 0.62 * sizeMm], [0.26 * sizeMm, topY - botY], [xr - xl, 0]], px, botY - 0.5 * sizeMm, [1, 1], 'S', false);
          doc.line(xl + 0.3, barY, xr - 0.3, barY);
          drawRun(doc, a.n, xl + (xr - xl - nw) / 2, barY - 0.3 * sizeMm, fs, opts.bold);
          drawRun(doc, a.d, xl + (xr - xl - dw) / 2, barY + 0.97 * sizeMm, fs, opts.bold);
        }
        else if (a.k === 'fr') {
          const fs = size * FR;
          const nw = runWidth(doc, a.n, fs), dw = runWidth(doc, a.d, fs);
          const barY = base - 0.3 * sizeMm;
          doc.setDrawColor(...color); doc.setLineWidth(0.25);
          doc.line(px + 0.3, barY, px + a.w - 0.3, barY);
          drawRun(doc, a.n, px + (a.w - nw) / 2, barY - 0.3 * sizeMm, fs, opts.bold);
          drawRun(doc, a.d, px + (a.w - dw) / 2, barY + 0.97 * sizeMm, fs, opts.bold);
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

  window.MT = { layout, draw, text, PT, parse: parseLine };
})();
