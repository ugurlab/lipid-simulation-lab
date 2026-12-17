// ---------- SVG drawing for lipids ----------
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const ln = (x1, y1, x2, y2, cls = 'b', extra = '') => `<line class="${cls}" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" ${extra}/>`;
const tx = (x, y, s, cls = '', extra = '') => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" class="${cls}" ${extra}>${esc(s)}</text>`;
function svgWrap(inner, vb, label, cls = '') { return `<svg class="mol ${cls}" viewBox="${vb.map(v => v.toFixed(1)).join(' ')}" role="img" aria-label="${esc(label)}">${inner}</svg>`; }

// 2D skeletal geometry of a fatty acyl chain. Returns carbon points (index 0 = C1).
// Zigzag with 120° bond angles; a cis double bond keeps the turn direction (kink), trans alternates as usual.
function chainPoints(f, L = 24) {
  const pts = [[0, 0]];
  let ang = 30, sign = -1;
  const cis = new Set(f.db.filter(d => d[1] === 'c').map(d => d[0]));
  // Methylene carbons between two cis double bonds (C=C–CH2–C=C). Every second one is drawn with a
  // counter-turn (a different rotation about a single bond) so polyunsaturated chains curve into a U
  // instead of closing on themselves.
  const between = [];
  for (const p of cis) if (cis.has(p + 3)) between.push(p + 2);
  between.sort((a, b) => a - b);
  const counter = new Set(between.filter((_, i) => i % 2 === 1));
  for (let i = 1; i < f.n; i++) {
    const r = ang * Math.PI / 180, [x, y] = pts[i - 1];
    pts.push([x + L * Math.cos(r), y - L * Math.sin(r)]);
    // turn at carbon C(i+1) (index i) before the next bond
    const atom = i + 1;
    if (cis.has(atom - 1) || counter.has(atom)) { /* keep sign */ } else sign = -sign;
    ang += sign * 60;
  }
  return pts;
}
// Rotate so the C1→Cn direction is horizontal (C1 on the left).
function aligned(pts) {
  const [x0, y0] = pts[0], [x1, y1] = pts.at(-1);
  const a = -Math.atan2(y1 - y0, x1 - x0);
  const c = Math.cos(a), s = Math.sin(a);
  return pts.map(([x, y]) => [(x - x0) * c - (y - y0) * s, (x - x0) * s + (y - y0) * c]);
}
// Draw a fatty acid (or acyl chain). opts: {head:'acid'|'ester'|'carboxylate', clickable, ox, oy, nums, hlPos:Set, omega}
function faDrawing(f, opts = {}) {
  const pts0 = aligned(chainPoints(f, opts.L || 24));
  const ox = opts.ox || 0, oy = opts.oy || 0;
  const P = pts0.map(([x, y]) => [x + ox, y + oy]);
  let bonds = '', labels = '', hits = '';
  const dbMap = new Map(f.db.map(d => [d[0], d[1]]));
  for (let i = 0; i < P.length - 1; i++) {
    const pos = i + 1; // bond C(pos)=C(pos+1)
    const [x1, y1] = P[i], [x2, y2] = P[i + 1];
    const g = dbMap.get(pos);
    const hl = opts.hlPos && opts.hlPos.has(pos);
    bonds += ln(x1, y1, x2, y2, 'b' + (g ? ' dbl' : '') + (hl ? ' hlb' : ''));
    if (g) {
      // second line on the side of the previous carbon
      const prev = P[i - 1] || P[i], next = P[i + 2] || P[i + 1];
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      const ref = g === 'c' ? [(prev[0] + next[0]) / 2, (prev[1] + next[1]) / 2] : prev;
      let nx = -(y2 - y1), ny = x2 - x1; const nl = Math.hypot(nx, ny); nx /= nl; ny /= nl;
      if ((ref[0] - mx) * nx + (ref[1] - my) * ny < 0) { nx = -nx; ny = -ny; }
      const sh = 0.18, o = 5;
      bonds += ln(x1 + (x2 - x1) * sh + nx * o, y1 + (y2 - y1) * sh + ny * o, x2 - (x2 - x1) * sh + nx * o, y2 - (y2 - y1) * sh + ny * o, 'b dbl ' + (g === 'c' ? 'cis' : 'trans'));
    }
    if (opts.clickable && pos >= 2 && pos <= f.n - 2) {
      hits += `<line class="hitb" data-p="${pos}" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" tabindex="0" role="button" aria-label="C${pos}–C${pos + 1}${g ? (g === 'c' ? ' cis' : ' trans') : ''}"/>`;
    }
  }
  // head group at C1: =O and OH / O– / O(ester) placed opposite to the chain
  const [cx, cy] = P[0], [nx2, ny2] = P[1];
  const back = Math.atan2(cy - ny2, cx - nx2);
  const a1 = back + Math.PI / 3, a2 = back - Math.PI / 3, Lh = 22;
  const o1 = [cx + Lh * Math.cos(a1), cy + Lh * Math.sin(a1)], o2 = [cx + Lh * Math.cos(a2), cy + Lh * Math.sin(a2)];
  const up = o1[1] < o2[1] ? [o1, o2] : [o2, o1];
  const [dO, sO] = up;
  const ddx = dO[0] - cx, ddy = dO[1] - cy, dl = Math.hypot(ddx, ddy), px = -ddy / dl * 4, py = ddx / dl * 4;
  bonds += ln(cx, cy, dO[0] - ddx * 0.25, dO[1] - ddy * 0.25) + ln(cx + px, cy + py, dO[0] - ddx * 0.25 + px, dO[1] - ddy * 0.25 + py);
  labels += tx(dO[0] + ddx * 0.12, dO[1] + ddy * 0.12, 'O', 'g o');
  const head = opts.head || 'acid';
  const sx = sO[0] - cx, sy = sO[1] - cy;
  if (head === 'ester') { bonds += ln(cx, cy, sO[0] - sx * 0.25, sO[1] - sy * 0.25); labels += tx(sO[0] + sx * 0.12, sO[1] + sy * 0.12, 'O', 'g o'); }
  else { bonds += ln(cx, cy, sO[0] - sx * 0.3, sO[1] - sy * 0.3); labels += tx(sO[0] + sx * 0.2 - 4, sO[1] + sy * 0.2, head === 'carboxylate' ? 'O⁻ Na⁺' : 'HO', 'g o', head === 'carboxylate' ? 'style="text-anchor:end"' : ''); }
  if (opts.nums) P.forEach(([x, y], i) => {
    const prev = P[i - 1] || P[i + 1], next = P[i + 1] || P[i - 1];
    const mx = (prev[0] + next[0]) / 2, my = (prev[1] + next[1]) / 2;
    let dx = x - mx, dy = y - my; const d = Math.hypot(dx, dy) || 1;
    labels += tx(x + dx / d * 13, y + dy / d * 13, String(i + 1), 'cnum');
  });
  if (opts.omega) { const [x, y] = P.at(-1), [px2, py2] = P.at(-2); const dx = x - px2, dy = y - py2, d = Math.hypot(dx, dy); labels += tx(x + dx / d * 30, y + dy / d * 30, 'ω', 'omega'); }
  const xs = [...P.map(p => p[0]), dO[0], sO[0] - (head === 'carboxylate' ? 60 : 24)], ys = [...P.map(p => p[1]), dO[1], sO[1]];
  if (opts.omega) { const [x, y] = P.at(-1), [px2, py2] = P.at(-2), dx = x - px2, dy = y - py2, d = Math.hypot(dx, dy); xs.push(x + dx / d * 38); ys.push(y + dy / d * 38); }
  return { svg: bonds + labels + hits, box: [Math.min(...xs) - 14, Math.min(...ys) - 18, Math.max(...xs) + 20, Math.max(...ys) + 18], P, sO };
}
function faSVG(f, opts = {}, label = '') {
  const d = faDrawing(f, opts);
  const [x0, y0, x1, y1] = d.box, pad = opts.pad ?? 6;
  const w = x1 - x0 + 2 * pad, h = y1 - y0 + 2 * pad;
  return svgWrap(d.svg, [x0 - pad, y0 - pad, w, h], label, opts.cls || '').replace('<svg ', `<svg style="max-width:${(w * (opts.scale || 1.25)).toFixed(0)}px" `);
}
