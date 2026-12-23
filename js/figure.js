/* Unstuck. Copyright (c) 2026 Mr Dholakia. All rights reserved. See LICENSE. */
/* Diagrams on screen: the same drawing commands as the PDF sheets (see drawApi in pdf.js), drawn as SVG.
 * RS.svg({ w, h, draw, alt }) returns SVG markup. Sizes are in mm with the origin at the top left. */
(function () {
  const RS = window.RS, INK = [20, 24, 33], FAINT = [205, 210, 218];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const f = (v) => { if (typeof v !== 'number' || !isFinite(v)) throw new Error('diagram has a bad number: ' + v); return +v.toFixed(3); };
  const rgb = (c) => `rgb(${c.join(',')})`;
  let ctx;
  /** width of a piece of text in mm at size mm */
  function wide(s, size, bold) {
    if (ctx === undefined) ctx = typeof document === 'undefined' || !document.createElement ? null : document.createElement('canvas').getContext('2d');
    if (!ctx) return s.length * size * 0.56;
    ctx.font = `${bold ? 600 : 400} 100px Lexend, system-ui, sans-serif`;
    return (ctx.measureText(s).width / 100) * size;
  }
  const PAD = 1.5;
  RS.svg = function (dia) {
    const out = [], box = { x0: 0, y0: 0, x1: dia.w || 60, y1: dia.h };
    let text = 0;
    const see = (x, y) => { box.x0 = Math.min(box.x0, x); box.x1 = Math.max(box.x1, x); box.y0 = Math.min(box.y0, y); box.y1 = Math.max(box.y1, y); };
    const pen = (o, w) => `stroke="${rgb(o.color || INK)}" stroke-width="${o.w || w}"${o.dash ? ' stroke-dasharray="1.2 1"' : ''}`;
    const word = (s, x, y, size, o, bold, anchor) => out.push(`<text x="${f(x)}" y="${f(y)}" font-size="${f(size)}"${bold ? ' font-weight="600"' : ''}${anchor ? ` text-anchor="${anchor}"` : ''} fill="${rgb(o.color || INK)}">${esc(s)}</text>`);
    /** measure (go false) or draw a run of maths text; returns its width */
    function run(atoms, x, y, size, o, go) {
      let at = x;
      for (const a of atoms) {
        const b = a.b || o.bold;
        if (a.k === 'sp') at += a.n * size * 0.28;
        else if (a.k === 't') { if (go) word(a.s, at, y, size, o, b); at += wide(a.s, size, b); }
        else if (a.k === 'sup') { if (go) word(a.s, at, y - size * 0.36, size * 0.68, o, b); at += wide(a.s, size * 0.68, b) + size * 0.04; }
        else if (a.k === 'dot') { const w = wide(a.s, size, b); if (go) { word(a.s, at, y, size, o, b); out.push(`<circle cx="${f(at + w / 2)}" cy="${f(y - size * 0.86)}" r="${f(size * 0.06)}" fill="${rgb(o.color || INK)}"/>`); } at += w; }
        else { // fraction or column vector
          const z = size * 0.8, wn = run(a.n, 0, 0, z, o, false), wd = run(a.d, 0, 0, z, o, false), w = Math.max(wn, wd) + size * 0.16, mid = y - size * 0.32;
          if (go) {
            run(a.n, at + (w - wn) / 2, mid - size * 0.18, z, o, true); run(a.d, at + (w - wd) / 2, mid + size * 0.78, z, o, true);
            if (a.k === 'fr') out.push(`<line x1="${f(at)}" y1="${f(mid)}" x2="${f(at + w)}" y2="${f(mid)}" ${pen(o, f(size * 0.06))}/>`);
            else for (const s of [0, 1]) out.push(`<path d="M${f(at + (s ? w : 0))} ${f(mid - size)} q${f((s ? 1 : -1) * size * 0.3)} ${f(size)} 0 ${f(size * 2)}" fill="none" ${pen(o, f(size * 0.06))}/>`);
          }
          at += w + size * 0.08;
        }
      }
      return at - x;
    }
    const d = {
      line(x1, y1, x2, y2, o = {}) { see(x1, y1); see(x2, y2); out.push(`<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" ${pen(o, 0.35)} stroke-linecap="round"/>`); },
      poly(pts, o = {}) {
        pts.forEach((p) => see(p[0], p[1]));
        out.push(`<${o.open ? 'polyline' : 'polygon'} points="${pts.map((p) => f(p[0]) + ',' + f(p[1])).join(' ')}" fill="${o.fill ? rgb(o.fill) : 'none'}" ${pen(o, 0.35)} stroke-linejoin="round"/>`);
      },
      circle(x, y, r, o = {}) { see(x - r, y - r); see(x + r, y + r); out.push(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${o.fill ? rgb(o.fill) : 'none'}" ${pen(o, 0.35)}/>`); },
      text(s, x, y, o = {}) {
        const size = (o.size || 9) * 0.3528, rows = String(s).split('\n');
        rows.forEach((row, i) => {
          const atoms = window.MT.parse(row), w = run(atoms, 0, 0, size, o, false);
          const left = o.align === 'left' ? x : o.align === 'right' ? x - w : x - w / 2, yb = y + (i - (rows.length - 1) / 2) * size * 1.25 + size * 0.35;
          see(left, yb - size * 0.8); see(left + w, yb + size * 0.2); text++;
          const plain = atoms.every((t) => t.k === 'sp' || t.k === 't') && new Set(atoms.filter((t) => t.k === 't').map((t) => !!t.b)).size === 1;
          // plain words go in as one piece, so the browser spaces them itself
          if (plain) word(atoms.map((t) => (t.k === 'sp' ? ' '.repeat(t.n) : t.s)).join(''), x, yb, size, o, atoms.find((t) => t.k === 't').b || o.bold, o.align === 'left' ? 'start' : o.align === 'right' ? 'end' : 'middle');
          else run(atoms, left, yb, size, o, true);
        });
      },
      arc(x, y, r, a0, a1, o = {}) {
        const pts = Array.from({ length: 25 }, (_, i) => { const a = ((a0 + ((a1 - a0) * i) / 24) * Math.PI) / 180; return [x + r * Math.cos(a), y - r * Math.sin(a)]; });
        d.poly(pts, Object.assign({ w: 0.3 }, o, { open: true, fill: null }));
      },
      rightAngle(x, y, aDeg, bDeg, s = 3) {
        const u = [Math.cos((aDeg * Math.PI) / 180), -Math.sin((aDeg * Math.PI) / 180)], v = [Math.cos((bDeg * Math.PI) / 180), -Math.sin((bDeg * Math.PI) / 180)];
        d.poly([[x + u[0] * s, y + u[1] * s], [x + u[0] * s + v[0] * s, y + u[1] * s + v[1] * s], [x + v[0] * s, y + v[1] * s]], { open: true, w: 0.3 });
      },
      grid(x, y, w, h, step = 5, o = {}) {
        const c = { color: o.color || FAINT, w: 0.15 };
        for (let gx = 0; gx <= w + 0.01; gx += step) d.line(x + gx, y, x + gx, y + h, c);
        for (let gy = 0; gy <= h + 0.01; gy += step) d.line(x, y + gy, x + w, y + gy, c);
      },
      col: [29, 78, 216],
    };
    dia.draw(d);
    const x = box.x0 - PAD, y = box.y0 - PAD, w = box.x1 - box.x0 + 2 * PAD, h = box.y1 - box.y0 + 2 * PAD;
    RS.svg.last = { parts: out.length, text, over: Math.max(-box.x0, -box.y0, box.x1 - (dia.w || 60), box.y1 - dia.h), w, h };
    return `<svg class="fig" viewBox="${f(x)} ${f(y)} ${f(w)} ${f(h)}" style="width:${Math.round(w * 6)}px" role="img" aria-label="${esc(dia.alt || 'Diagram for this question')}" font-family="Lexend, system-ui, sans-serif">${out.join('')}</svg>`;
  };
})();
