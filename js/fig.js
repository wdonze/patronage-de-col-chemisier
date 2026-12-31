/* Dessin technique en SVG : traits, points nommés, cotes, angles droits. Coordonnées en cm. */
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
class Fig {
  constructor() { this.it = []; this.s = 0; }
  add(o) { o.s = this.s; this.it.push(o); return this; }
  line(pts, c = 'main') { return this.add({ k: 'line', pts, c }); }
  seg(a, b, c = 'cons') { return this.line([a, b], c); }
  fill(pts, c = 'piece') { return this.add({ k: 'fill', pts, c }); }
  pt(n, p, o = [8, -8]) { return this.add({ k: 'pt', n, pts: [p], o }); }
  dim(a, b, t, o = 16) { return this.add({ k: 'dim', pts: [a, b], t, o }); }
  dimc(pts, t, o = 14) { return this.add({ k: 'dimc', pts, t, o }); }
  sq(p, a1, a2 = a1 + PI / 2) { return this.add({ k: 'sq', pts: [p], a1, a2 }); }
  ang(p, a1, a2, r, t) { return this.add({ k: 'ang', pts: range(16, x => add(p, dir(lerp(a1, a2, x)), r)), p, t }); }
  txt(p, t, c = '', an = 'middle') { return this.add({ k: 'txt', pts: [p], t, c, an }); }
  box() { let b = [1e9, 1e9, -1e9, -1e9]; this.it.forEach(i => i.pts.forEach(p => { b = [Math.min(b[0], p[0]), Math.min(b[1], p[1]), Math.max(b[2], p[0]), Math.max(b[3], p[1])]; })); return b; }
}
const unionBox = B => B.reduce((a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]);
function drawFig(svg, fig, { step = 1e9, box = fig.box(), pad = 38, hi = true, small = false } = {}) {
  const W = svg.clientWidth || 300, H = svg.clientHeight || 220; if (!svg.clientWidth) return;
  const bw = Math.max(1, box[2] - box[0]), bh = Math.max(1, box[3] - box[1]), k = Math.min((W - 2 * pad) / bw, (H - 2 * pad) / bh, 34);
  const ox = (W - bw * k) / 2 - box[0] * k, oy = (H + bh * k) / 2 + box[1] * k, X = p => [ox + p[0] * k, oy - p[1] * k], f = p => X(p).map(v => v.toFixed(1)).join(' ');
  const path = P => 'M' + P.map(f).join('L'), out = [];
  const lab = (x, y, t, c, an = 'middle') => { const w = String(t).length * 6.6 / 2; x = an === 'middle' ? clamp(x, w + 2, W - w - 2) : an === 'start' ? Math.min(x, W - 2 * w - 2) : Math.max(x, 2 * w + 2); y = clamp(y, 13, H - 5); return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" class="${c}" text-anchor="${an}">${esc(t)}</text>`; };
  /* carroyage d'un centimètre */
  if (!small && k > 6) { let g = ''; for (let x = ((ox % k) + k) % k; x < W; x += k) g += `M${x.toFixed(1)} 0V${H}`; for (let y = ((oy % k) + k) % k; y < H; y += k) g += `M0 ${y.toFixed(1)}H${W}`; out.push(`<path d="${g}" class="grid"/>`); }
  const rank = { fill: 0, line: 1, ang: 1, sq: 1, dim: 2, dimc: 2, txt: 3, pt: 3 };
  fig.it.filter(i => i.s <= step).sort((a, b) => rank[a.k] - rank[b.k] || (a.s === step) - (b.s === step)).forEach(i => {
    const n = hi && i.s === step ? ' new' : '';
    if (i.k === 'line') out.push(`<path d="${path(i.pts)}" class="l ${i.c}${n}"/>`);
    if (i.k === 'fill') out.push(`<path d="${path(i.pts)}Z" class="${i.c}"/>`);
    if (i.k === 'txt') { const [x, y] = X(i.pts[0]); out.push(lab(x, y, i.t, 'note ' + i.c + n, i.an)); }
    if (i.k === 'pt') { const [x, y] = X(i.pts[0]); out.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.4" class="p${n}"/>` + lab(x + i.o[0], y + i.o[1] + 4, i.n, 'pn' + n, i.o[0] > 3 ? 'start' : i.o[0] < -3 ? 'end' : 'middle')); }
    if (i.k === 'sq') { const p = X(i.pts[0]), d = 9, u = [Math.cos(i.a1) * d, -Math.sin(i.a1) * d], v = [Math.cos(i.a2) * d, -Math.sin(i.a2) * d]; out.push(`<path d="M${p[0] + u[0]} ${p[1] + u[1]}l${v[0]} ${v[1]}L${p[0] + v[0]} ${p[1] + v[1]}" class="sq${n}"/>`); }
    if (i.k === 'ang') { out.push(`<path d="${path(i.pts)}" class="d${n}"/>`); const q = X(i.pts[8]), c = X(i.p), l = Math.hypot(q[0] - c[0], q[1] - c[1]) || 1; out.push(lab(q[0] + (q[0] - c[0]) / l * 16, q[1] + (q[1] - c[1]) / l * 16 + 4, i.t, 'dt' + n)); }
    if (i.k === 'dim' || i.k === 'dimc') {
      const P = i.pts.map(X), Q = P.map((p, j) => { const a = P[Math.max(0, j - 1)], b = P[Math.min(P.length - 1, j + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] + (b[1] - a[1]) / l * i.o, p[1] - (b[0] - a[0]) / l * i.o, (b[0] - a[0]) / l, (b[1] - a[1]) / l]; });
      const tick = q => `M${(q[0] - q[3] * 5).toFixed(1)} ${(q[1] + q[2] * 5).toFixed(1)}L${(q[0] + q[3] * 5).toFixed(1)} ${(q[1] - q[2] * 5).toFixed(1)}`, m = Q.length > 2 ? Q[Q.length >> 1] : [(Q[0][0] + Q[1][0]) / 2, (Q[0][1] + Q[1][1]) / 2, Q[0][2], Q[0][3]], s = Math.sign(i.o) || 1;
      out.push(`<path d="M${Q.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L')}${tick(Q[0])}${tick(Q[Q.length - 1])}" class="d${n}"/>`);
      const nx = m[3] * s, ny = -m[2] * s, side = Math.abs(nx) > .5; out.push(lab(m[0] + nx * (side ? 7 : 12), m[1] + ny * 13 + 4, i.t, 'dt' + n, side ? (nx > 0 ? 'start' : 'end') : 'middle'));
    }
  });
  svg.innerHTML = out.join('');
}
