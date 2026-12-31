/* Export à taille réelle. PDF écrit directement en vectoriel : 1 cm = 28,3465 points, sans passer par l'écran. */
const PT = 72 / 2.54, PAGES = { A4: [21, 29.7], A3: [29.7, 42], A0: [84.1, 118.9] }, MARGE = 1, RECOUV = 1;
const pdfStr = s => '(' + [...String(s)].map(ch => { const m = { '’': 0x92, '‘': 0x91, '–': 0x96, '—': 0x97, '−': 0x2d, 'œ': 0x9c, 'Œ': 0x8c, '…': 0x85, '×': 0xd7, '\u202f': 0x20, '\u00a0': 0x20 }, c = m[ch] || ch.charCodeAt(0); return c > 255 ? '?' : c > 126 || c < 32 || '()\\'.includes(ch) ? '\\' + c.toString(8).padStart(3, '0') : ch; }).join('') + ')';
/* Rangement par rangées dans une largeur donnée ; les pièces peuvent pivoter d'un quart de tour */
function pack(P, W, gap = .8, turn = true) {
  const it = P.map(p => { let q = p, [a, b, c, d] = p.box; if (turn && (c - a > W || (d - b > c - a && d - b <= W))) q = p.rot(PI / 2); [a, b, c, d] = q.box; return { q, w: c - a, h: d - b }; }).sort((x, y) => y.h - x.h);
  const out = []; let y = 0; const left = it.slice(); let wMax = 0;
  while (left.length) { const f = left.shift(); let x = 0, h = f.h; const put = i => { out.push(i.q.move(x - i.q.box[0], -y - i.q.box[3])); x += i.w + gap; wMax = Math.max(wMax, x - gap); }; put(f); for (let k = 0; k < left.length;) if (x + left[k].w <= W) put(left.splice(k, 1)[0]); else k++; y += h + gap; }
  return { out, w: wMax, h: y - gap };
}
/* Dessin d'une pièce en commandes neutres, communes au PDF et au SVG */
function pieceOps(q, model) {
  const O = [], L = (pts, w, dash, close) => O.push({ k: 'l', pts, w, dash, close });
  L(q.cut, .05, null, true); if (!q.inter) L(q.seam, .025, [.25, .15], true);
  q.edges.filter(e => e.n === q.fold).forEach(e => { const a = e.pts[0], b = e.pts.at(-1), A = Math.atan2(b[1] - a[1], b[0] - a[0]), n = dir(A + PI / 2), l = dist(a, b), i = (x, d) => add(add(a, dir(A), x), n, d); L([i(l * .2, 0), i(l * .2, .5), i(l * .8, .5), i(l * .8, 0)], .03); O.push({ k: 't', p: i(l * .5, .85), t: 'PLI', s: .3, a: A }); });
  q.ticks().forEach(t => L(t.l, .05));
  if (q.grain) { const [a, b] = q.grain, A = Math.atan2(b[1] - a[1], b[0] - a[0]); L([a, b], .03); [[a, 0], [b, PI]].forEach(([p, r]) => L([add(p, dir(A + r + .4), .4), p, add(p, dir(A + r - .4), .4)], .03)); }
  q.marks.forEach(k => { if (k.k === 'btn') { L(range(24, t => add(k.p, dir(t * 2 * PI), k.r)), .025); L([add(k.p, [-.2, 0]), add(k.p, [.2, 0])], .02); L([add(k.p, [0, -.2]), add(k.p, [0, .2])], .02); } else L([k.p, k.q], k.k === 'hole' ? .06 : .025, k.k === 'hole' ? null : [.5, .2]); if (k.t && k.q) { const A = Math.atan2(k.q[1] - k.p[1], k.q[0] - k.p[0]); O.push({ k: 't', p: add(mix(k.p, k.q, k.k === 'ligne' ? .16 : .5), dir(A + PI / 2), .12), t: k.t, s: .28, a: A }); } });
  /* titre au centre de la pièce, dans le sens de la longueur */
  const [x0, y0, x1, y1] = q.box, W = x1 - x0, H = y1 - y0, vert = H > W * 1.6; let c = [(x0 + x1) / 2, (y0 + y1) / 2]; if (q.at) c = q.at; else { let best = -1, ob = (q.grain || []).concat(q.marks.flatMap(k => k.q ? [k.p, mix(k.p, k.q, .5), k.q] : [k.p])); if (q.grain) ob.push(mix(...q.grain, .5)); for (let i = 1; i < 14; i++) for (let j = 1; j < 14; j++) { const p = [x0 + W * i / 14, y0 + H * j / 14]; if (!inside(p, q.seam)) continue; const h = vert ? 0 : 1, d = Math.min(...[-3, -1.5, 0, 1.5, 3].map(s => { const u = h ? [p[0] + s, p[1]] : [p[0], p[1] + s]; return Math.min(edgeDist(u, q.seam), ...ob.map(o => dist(o, u) * .8)); })); const v = d - .02 * dist(p, c) / Math.max(W, H); if (v > best) { best = v; q._c = p; } } if (q._c) c = q._c; }
  const A = vert ? PI / 2 : 0, v = dir(A - PI / 2), T = [q.n, `Couper ${q.qty}${q.fold ? ' fois au pli' : q.qty === 2 ? ' fois, en miroir' : ' fois'}${q.bias ? ', plein biais' : ''}`, model].concat(q.note ? [q.note] : []); const sz = Math.min(.42, (vert ? W : H) / 9);
  T.forEach((t, i) => O.push({ k: 't', p: add(c, v, (i - (T.length - 1) / 2) * sz * 1.3), t, s: i ? sz * .72 : sz, a: A, b: !i })); return O;
}
const inside = (p, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > p[1]) !== (P[j][1] > p[1]) && p[0] < (P[j][0] - P[i][0]) * (p[1] - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
const edgeDist = (p, P) => { if (!inside(p, P)) return -1; let d = 1e9; for (let i = 0; i < P.length; i += 2) d = Math.min(d, dist(p, P[i])); return d; };
const temoin = () => { const O = [{ k: 'l', pts: [[0, 0], [5, 0], [5, 5], [0, 5]], w: .03, close: true }]; ['Carré témoin', '5 × 5 cm'].forEach((t, i) => O.push({ k: 't', p: [2.5, 2.8 - i * .55], t, s: .38, a: 0 })); return O; };
class Pdf {
  constructor() { this.pages = []; }
  page(w, h) { this.b = []; this.w = w; this.h = h; this.pages.push({ w, h, b: this.b }); return this; }
  ops(O, dx = 0, dy = 0) { const f = v => (v * PT).toFixed(3);
    O.forEach(o => { if (o.k === 'l') { this.b.push(`${f(o.w)} w ${o.dash ? `[${o.dash.map(f).join(' ')}]` : '[]'} 0 d`, o.pts.map((p, i) => `${f(p[0] + dx)} ${f(p[1] + dy)} ${i ? 'l' : 'm'}`).join(' ') + (o.close ? ' s' : ' S')); }
      else { const s = o.s * PT * 1.25, wd = [...String(o.t)].reduce((a, c) => a + (/[ijl.,:;'’ |]/.test(c) ? .27 : /[mwMW]/.test(c) ? .82 : /[A-Z0-9]/.test(c) ? .62 : .53), 0) * s, al = o.al === 'l' ? 0 : wd / 2, c = Math.cos(o.a || 0), n = Math.sin(o.a || 0); this.b.push(`BT /${o.b ? 'G' : 'F'} ${s.toFixed(2)} Tf ${c.toFixed(5)} ${n.toFixed(5)} ${(-n).toFixed(5)} ${c.toFixed(5)} ${((o.p[0] + dx) * PT - al * c).toFixed(2)} ${((o.p[1] + dy) * PT - al * n).toFixed(2)} Tm ${pdfStr(o.t)} Tj ET`); } }); return this; }
  raw(s) { this.b.push(s); return this; }
  out() {
    const o = ['<< /Type /Catalog /Pages 2 0 R /ViewerPreferences << /PrintScaling /None >> >>', '', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'], K = [];
    this.pages.forEach(p => { const s = p.b.join('\n'); o.push(`<< /Length ${s.length} >>\nstream\n${s}\nendstream`); const c = o.length; o.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${(p.w * PT).toFixed(3)} ${(p.h * PT).toFixed(3)}] /Resources << /Font << /F 3 0 R /G 4 0 R >> >> /Contents ${c} 0 R >>`); K.push(o.length + ' 0 R'); });
    o[1] = `<< /Type /Pages /Kids [${K.join(' ')}] /Count ${K.length} >>`; let t = '%PDF-1.4\n'; const x = []; o.forEach((q, i) => { x.push(t.length); t += `${i + 1} 0 obj\n${q}\nendobj\n`; }); const s = t.length;
    t += `xref\n0 ${o.length + 1}\n0000000000 65535 f \n${x.map(n => String(n).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size ${o.length + 1} /Root 1 0 R >>\nstartxref\n${s}\n%%EOF`; return t;
  }
}
const colName = i => String.fromCharCode(65 + i);
/* Pages nécessaires : on garde la largeur qui en consomme le moins ; aucune page vide */
function tile(P, fmt) {
  const [w, h] = PAGES[fmt], ux = w - 2 * MARGE - RECOUV, uy = h - 2 * MARGE - RECOUV; let best = null;
  const min = Math.max(...P.map(p => Math.min(p.box[2] - p.box[0], p.box[3] - p.box[1])));
  for (let n = 1; n <= (fmt === 'A0' ? 1 : 6); n++) { const W = n * ux + RECOUV; if (W < min && n < 6) continue; const k = pack(P, W); const cells = []; const nx = Math.max(1, Math.ceil((k.w - RECOUV) / ux - 1e-6)), ny = Math.max(1, Math.ceil((k.h - RECOUV) / uy - 1e-6));
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x0 = i * ux, y1 = -j * uy, B = [x0, y1 - uy - RECOUV, x0 + ux + RECOUV, y1]; if (k.out.some(q => { const c = q.cut; return c.some((a, t) => segBox(a, c[(t + 1) % c.length], B)) || inside([(B[0] + B[2]) / 2, (B[1] + B[3]) / 2], c); })) cells.push({ i, j, B, n: colName(i) + (j + 1) }); }
    if (!best || cells.length < best.cells.length) best = { ...k, cells, nx, ny, ux, uy, w0: w, h0: h }; }
  return best;
}
const segBox = (a, b, B) => { let t0 = 0, t1 = 1; const d = sub(b, a); for (const [p, q] of [[-d[0], a[0] - B[0]], [d[0], B[2] - a[0]], [-d[1], a[1] - B[1]], [d[1], B[3] - a[1]]]) { if (Math.abs(p) < 1e-12) { if (q < 0) return false; } else { const r = q / p; if (p < 0) t0 = Math.max(t0, r); else t1 = Math.min(t1, r); if (t0 > t1) return false; } } return true; };
function mkPdf(P, fmt, info) {
  const T = tile(P, fmt), D = new Pdf(), [w, h] = PAGES[fmt], Lh = [];
  const text = (t, x, y, s = .34, b) => ({ k: 't', p: [x, y], t, s, b, a: 0, al: 'l' }), wrap = (t, n) => { const o = []; let l = ''; String(t).split(' ').forEach(m => { if ((l + ' ' + m).length > n) { o.push(l); l = m; } else l = l ? l + ' ' + m : m; }); return o.concat(l ? [l] : []); };
  /* page de garde : carré témoin, consignes, fiche technique, plan d'assemblage */
  const [gw, gh] = PAGES[fmt === 'A0' ? 'A4' : fmt]; D.page(gw, gh); const O = [], y0 = gh - 2.2; O.push(text(info.title, 1.5, y0, .62, true), text(`Export ${fmt}, ${info.date}`, 1.5, y0 - .8, .32));
  D.ops(temoin(), 1.5, y0 - 6.6); wrap('Imprime à 100 %, sans ajustement à la page. Mesure ce carré avant de couper : il doit faire exactement 5 cm de côté.', 58).concat(['Trait plein : ligne de coupe, marges comprises.', 'Tirets : ligne de couture. Petits traits : crans.'], fmt === 'A0' ? [] : ['Rogne chaque page sur le cadre à droite et en bas, puis superpose', 'les losanges et les lettres de même nom.']).forEach((t, i) => O.push(text(t, 7.4, y0 - 2 - i * .56, .3)));
  let y = y0 - 7.8; const sect = (t, R) => { if (!R.length) return; O.push(text(t, 1.5, y, .38, true)); y -= .62; R.forEach(r => wrap(r, 98).forEach(l => { O.push(text(l, 1.5, y, .28)); y -= .47; })); y -= .3; };
  sect('Pièces', P.map(p => `${p.n} : ${p.qty} fois${p.fold ? ' au pli' : ''}${p.bias ? ', plein biais' : ''}${p.note ? '. ' + p.note : ''}`)); sect('Fiche technique', info.fiche || []); sect('Contrôles', info.ctrl || []); D.ops(O);
  if (fmt !== 'A0') { const s = Math.min(1.1, 12 / T.nx, Math.max(2, y - 2) / T.ny / 1.41), A = []; A.push(text('Plan d’assemblage', 1.5, y, .38, true)); T.cells.forEach(c => { const x = 1.5 + c.i * s, yy = y - .5 - (c.j + 1) * s * 1.41; A.push({ k: 'l', pts: [[x, yy], [x + s, yy], [x + s, yy + s * 1.41], [x, yy + s * 1.41]], w: .02, close: true }, { k: 't', p: [x + s / 2, yy + s * .6], t: c.n, s: Math.min(.3, s * .35), a: 0 }); }); D.ops(A); }
  const ops = T.out.flatMap(q => pieceOps(q, info.title));
  T.cells.forEach((c, k) => { D.page(w, h); const dx = MARGE - c.B[0], dy = MARGE - c.B[1], W = T.ux + RECOUV, H = T.uy + RECOUV, r = v => (v * PT).toFixed(3);
    D.raw(`q ${r(MARGE)} ${r(MARGE)} ${r(W)} ${r(H)} re W n`).ops(ops, dx, dy).raw('Q'); if (fmt === 'A0') { D.ops(temoin(), w - MARGE - 5.5, MARGE + .5); return; }
    const F = [{ k: 'l', pts: [[0, RECOUV], [T.ux, RECOUV], [T.ux, H], [0, H]].map(p => add(p, [MARGE, MARGE])), w: .015, close: true, dash: [.1, .1] }], has = (i, j) => T.cells.some(q => q.i === i && q.j === j);
    const dia = (x, y1, t) => F.push({ k: 'l', pts: [[x - .45, y1], [x, y1 + .45], [x + .45, y1], [x, y1 - .45]], w: .025, close: true }, { k: 't', p: [x, y1 - .1], t, s: .22, a: 0 }), X0 = MARGE, X1 = MARGE + T.ux, Y0 = MARGE + RECOUV, Y1 = MARGE + H, mx = (X0 + X1) / 2, my = (Y0 + Y1) / 2;
    const id = (a, i, j) => `${a}${colName(i)}${j + 1}`; if (has(c.i + 1, c.j)) dia(X1, my, id('v', c.i, c.j)); if (has(c.i - 1, c.j)) dia(X0, my, id('v', c.i - 1, c.j)); if (has(c.i, c.j + 1)) dia(mx, Y0, id('h', c.i, c.j)); if (has(c.i, c.j - 1)) dia(mx, Y1, id('h', c.i, c.j - 1));
    F.push({ k: 't', p: [1.2, .4], t: `${c.n}   page ${k + 1}/${T.cells.length}   ${info.title}   100 %, sans ajustement`, s: .24, a: 0, al: 'l' }); D.ops(F); });
  return { data: D.out(), pages: T.cells.length + 1, tiles: T };
}
/* SVG à dimensions physiques : largeur et hauteur en mm, 1 unité = 1 cm */
function mkSvg(P, info) {
  const k = pack(P, 100), W = Math.max(k.w, 12) + 2, H = k.h + 8, f = v => (+v).toFixed(4), o = [], put = (O, dx, dy) => O.forEach(q => { const X = p => [f(p[0] + dx), f(dy - p[1])]; if (q.k === 'l') o.push(`<path d="M${q.pts.map(p => X(p).join(' ')).join('L')}${q.close ? 'Z' : ''}" stroke-width="${q.w}"${q.dash ? ` stroke-dasharray="${q.dash.join(' ')}"` : ''}/>`); else { const [x, y] = X(q.p); o.push(`<text x="${x}" y="${y}" font-size="${f(q.s * 1.25)}"${q.b ? ' font-weight="700"' : ''} transform="rotate(${f(-deg(q.a || 0))} ${x} ${y})" text-anchor="middle" fill="#000" stroke="none">${esc(q.t)}</text>`); } });
  k.out.forEach(q => { o.push(`<g id="${q.id}">`); put(pieceOps(q, info.title), 1, 1); o.push('</g>'); }); o.push('<g id="temoin">'); put(temoin(), 1, H - 1); o.push('</g>');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="${f(W * 10)}mm" height="${f(H * 10)}mm" viewBox="0 0 ${f(W)} ${f(H)}" fill="none" stroke="#000" font-family="Helvetica,Arial,sans-serif"><title>${esc(info.title)}</title>${o.join('')}</svg>`;
}
