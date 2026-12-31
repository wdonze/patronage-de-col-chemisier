/* Pièces de patron en centimètres : bords nommés, marges, crans, repères. Sert à l'écran, au PDF, au SVG et au plan de coupe. */
const PATTE0 = 3.4;
const cross2 = (a, b) => a[0] * b[1] - a[1] * b[0];
function segX(a, b, c, d) { const r = sub(b, a), s = sub(d, c), k = cross2(r, s); if (Math.abs(k) < 1e-12) return null; const q = sub(c, a), t = cross2(q, s) / k, u = cross2(q, r) / k; return { t, u, p: add(a, r, t) }; }
const area = P => P.reduce((s, p, i) => s + cross2(p, P[(i + 1) % P.length]), 0) / 2;
const dedupe = P => P.filter((p, i) => !i || dist(p, P[i - 1]) > 1e-4);
const bbox = P => unionBox(P.map(p => [p[0], p[1], p[0], p[1]]));
/* Croisements d'un contour fermé avec lui-même */
function selfX(P) { P = dedupe(P); const n = P.length, out = []; for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) { if (i === 0 && j === n - 1) continue; const x = segX(P[i], P[(i + 1) % n], P[j], P[(j + 1) % n]); if (x && x.t > 1e-6 && x.t < 1 - 1e-6 && x.u > 1e-6 && x.u < 1 - 1e-6) out.push(x.p); } return out; }
/* Décalage parallèle vers la droite de la marche (extérieur d'un contour antihoraire) */
function shift(P, d) {
  P = dedupe(P); if (!d) return P.slice();
  return P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = dist(a, b), n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
    let k = 1; if (i && i < P.length - 1) { const u = Math.atan2(p[1] - a[1], p[0] - a[0]), v = Math.atan2(b[1] - p[1], b[0] - p[0]); k = 1 / Math.max(.5, Math.cos((((v - u + 3 * PI) % (2 * PI)) - PI) / 2)); } return add(p, n, d * k); });
}
/* Jonction de deux bords décalés : coupés s'ils se croisent, prolongés sinon, biseautés si l'angle est trop aigu */
function joinEdges(A, B, max) {
  const a = A.at(-1), b = B[0], ua = sub(a, A.at(-2)), ub = sub(B[1], b), la = max / Math.hypot(...ua), lb = max / Math.hypot(...ub), Ax = A.concat([add(a, ua, la)]), Bx = [add(b, ub, -lb)].concat(B), c = mix(a, b, .5);
  let best = null; for (let i = Ax.length - 2; i >= Math.max(0, Ax.length - 45); i--) for (let j = 0; j < Math.min(Bx.length - 1, 45); j++) { const x = segX(Ax[i], Ax[i + 1], Bx[j], Bx[j + 1]); if (x && x.t >= -1e-9 && x.t <= 1 + 1e-9 && x.u >= -1e-9 && x.u <= 1 + 1e-9) { const d = dist(x.p, c); if (!best || d < best.d) best = { d, i, j, p: x.p }; } }
  if (best && best.d <= max) return [A.slice(0, Math.min(best.i + 1, A.length)).concat([best.p]), [best.p].concat(B.slice(best.j)), []];
  if (dist(a, b) < 1e-3) return [A, B, []];
  return [A, B, [add(a, ua, la * .45), add(b, ub, -lb * .45)]];
}
/* Retire les petites boucles que le décalage crée dans un creux plus serré que la marge */
function unloop(P, max) {
  for (let g = 0; g < 12; g++) { const n = P.length; let hit = null;
    for (let i = 0; i < n && !hit; i++) { let l = 0; for (let j = i + 2; j < i + n - 1; j++) { l += dist(P[(j - 1) % n], P[j % n]); if (l > max) break; const x = segX(P[i], P[(i + 1) % n], P[j % n], P[(j + 1) % n]); if (x && x.t > 1e-6 && x.t < 1 - 1e-6 && x.u > 1e-6 && x.u < 1 - 1e-6) { hit = [i, j, x.p]; break; } } }
    if (!hit) return P; const [i, j, p] = hit, out = [p]; for (let k = j + 1; k <= i + n; k++) out.push(P[k % n]); P = dedupe(out); }
  return P;
}
class Piece {
  /* edges : [{n: nom, pts, sa: marge}] dans l'ordre du contour ; fold : nom du bord au pli */
  constructor(o) {
    Object.assign(this, { qty: 1, notches: [], marks: [], grain: null, note: '', inter: false }, o);
    if (area(this.edges.flatMap(e => e.pts)) < 0) this.edges = this.edges.map(e => ({ ...e, pts: e.pts.slice().reverse() })).reverse();
    this.edges.forEach(e => { e.pts = dedupe(e.pts); if (e.n === this.fold) e.sa = 0; });
    this.seam = dedupe(this.edges.flatMap(e => e.pts));
    /* un bord anguleux est décalé par tronçons, pour que chaque angle soit traité comme un coin */
    const E = this.edges.flatMap(e => { const o = []; let k = 0; for (let i = 1; i < e.pts.length - 1; i++) { const u = sub(e.pts[i], e.pts[i - 1]), v = sub(e.pts[i + 1], e.pts[i]); if (Math.abs(Math.atan2(cross2(u, v), u[0] * v[0] + u[1] * v[1])) > .45) { o.push({ sa: e.sa, pts: e.pts.slice(k, i + 1) }); k = i; } } return o.concat([{ sa: e.sa, pts: e.pts.slice(k) }]); });
    let S = E.map(e => shift(e.pts, e.sa)); const J = [];
    for (let i = 0; i < S.length; i++) { const k = (i + 1) % S.length, m = Math.max(E[i].sa, E[k].sa, .1) * 2.4, [a, b, c] = joinEdges(S[i], S[k], m); S[i] = a; S[k] = b; J[i] = c; }
    this.cut = unloop(dedupe(S.flatMap((e, i) => e.concat(J[i]))), 6 * Math.max(...E.map(e => e.sa))); this.box = bbox(this.cut.concat(this.seam));
  }
  edge(n) { return this.edges.find(e => e.n === n); }
  len(n) { const e = this.edge(n); return e ? plen(e.pts) : 0; }
  /* cran : du trait de couture au bord de coupe */
  tick(q) { const e = this.edge(q.e), s = q.s < 0 ? plen(e.pts) + q.s : q.s, x = at(e.pts, clamp(s, .001, plen(e.pts) - .001)); return [x.p, add(x.p, dir(x.a - PI / 2), Math.max(e.sa, .4))]; }
  map(f, o = {}) { const g = Object.create(Piece.prototype); Object.assign(g, this, o); g.edges = this.edges.map(e => ({ ...e, pts: e.pts.map(f) })); g.seam = this.seam.map(f); g.cut = this.cut.map(f); g.box = bbox(g.cut.concat(g.seam)); g.grain = this.grain && this.grain.map(f); g.at = this.at && f(this.at); g.marks = this.marks.map(m => ({ ...m, p: f(m.p), q: m.q && f(m.q) })); g._ticks = this.ticks().map(t => ({ ...t, l: t.l.map(f) })); return g; }
  ticks() { return this._ticks || this.notches.map(q => ({ l: this.tick(q), t: q.t })); }
  rot(a) { return this.map(p => rotAbout(p, [0, 0], a), { ang: (this.ang || 0) + a }); }
  move(x, y) { return this.map(p => [p[0] + x, p[1] + y]); }
}
/* s le long d'un bord antihoraire : le même point mesuré depuis l'autre bout */
const PROD0 = { sa: 1, saN: 1, ret: 2.5, btn: 1.1, patte: 'rapportee', lp: 65, laize: 140, inter: 1, bal: 0 };
function mkPieces(fam, m, p, pr) {
  pr = { ...PROD0, ...pr }; const c = COLS[fam](m, p), sa = pr.sa, sn = pr.saN, r = pr.ret / 10, out = [], pw = m.patte || PATTE0;
  const P = o => { const q = new Piece(o); out.push(q); return q; }, half = m.back;
  const interOf = (q, n, qty = 1) => { if (pr.inter) P({ id: q.id + '-e', n, qty, inter: true, fold: q.fold, grain: q.grain, note: 'Entoilage, sans marge', edges: q.edges.map(e => ({ n: e.n, pts: e.pts, sa: 0 })) }); };
  const holes = S => { const nbt = p.nb || 1, L = S.L, M = []; for (let i = 0; i < nbt; i++) { const w = S.hf * (i + 1) / (nbt + 1), a = strip(S.pts, L, w), d = dir(at(S.pts, L).a); M.push({ k: 'btn', p: a, r: pr.btn / 2 }, { k: 'hole', p: add(a, d, .3), q: add(a, d, .3 - pr.btn - .3) }); } return M; };
  const standEdges = S => { const y = S.hf - S.r; return [{ n: 'encolure', pts: S.base, sa: sn }, { n: 'croisure', pts: S.cap.slice().reverse(), sa }, { n: 'haut', pts: S.top.slice().reverse(), sa }, { n: 'pli', pts: [S.top[0], S.pts[0]], sa: 0 }]; };
  const stand = (S, officer) => {
    const topE = plen(S.top) - offLen(S, half), g = [[1.6, .5], [1.6, S.h - .5]];
    const N = [{ e: 'encolure', s: half, t: 'épaule' }, { e: 'encolure', s: S.L, t: 'milieu devant' }, { e: 'haut', s: topE, t: 'épaule' }].concat(officer ? [] : [{ e: 'haut', s: .02, t: 'bout du tombant' }]);
    const a = P({ id: 'pied-ext', n: 'Pied extérieur', fold: 'pli', grain: g, notches: N, marks: holes(S), edges: standEdges(S) });
    P({ id: 'pied-int', n: 'Pied intérieur', fold: 'pli', grain: g, notches: N, marks: holes(S), edges: standEdges(S) });
    interOf(a, 'Entoilage du pied');
  };
  const offLen = (S, u) => { let i = Math.round(u / S.L * (S.top.length - 1)); return plen(S.top.slice(0, i + 1)); };
  /* tombant ou col d'une pièce : couture intacte, bords libres réduits pour le dessous */
  const fall = (F, seam, L, w, ids, N, marks = []) => {
    const mk = (id, n, cut) => {
      let ed = F.edge, fr = [F.end, F.tip];
      if (cut) { ed = shift(F.edge, cut); const u = sub(ed.at(-1), ed.at(-2)), x = segX(add(F.end, sub(F.tip, F.end), .0001), F.tip, ed[0], ed[1]); let tp = ed.at(-1); const d = sub(tp, F.end), l = Math.hypot(...d); if (l > 1) { const back = dir(at(ed, plen(ed) - .001).a + PI); tp = add(tp, back, cut); ed = part(ed, 0, Math.max(.1, plen(ed) - cut), 90); tp = ed.at(-1); } ed[0] = [seam[0][0], ed[0][1]]; fr = [F.end, tp]; }
      const E = [{ n: 'encolure', pts: part(seam, 0, L, 120), sa: sn }]; if (dist(fr[0], fr[1]) > .3) E.push({ n: 'devant', pts: fr, sa }); E.push({ n: 'exterieur', pts: ed.slice().reverse(), sa }, { n: 'pli', pts: [ed[0], seam[0]], sa: 0 });
      return P({ id, n, fold: 'pli', grain: [strip(seam, 1.6, .8), strip(seam, 1.6, w - .8)], notches: N, marks, edges: E, note: cut ? `Bords libres réduits de ${nb(pr.ret)} mm` : '' });
    };
    const a = mk('dessus', ids[0], 0); mk('dessous', ids[1], r); interOf(a, 'Entoilage du col'); return a;
  };
  const bodyPts = o => { const n = o.n, yb = o.R[1] - 6; return { yb, side: [[-19, yb], [-17.6, Math.max(yb + 1, -13)], o.shoulder] }; };
  if (fam === 'pied') stand(c.S, true);
  if (fam === 'chem') {
    stand(c.S, false); const u = offLen(c.S, half), mk = [];
    if (p.acc === 1) { const d = sub(c.F.end, c.F.tip), l = Math.hypot(...d), e = at(c.F.edge, c.F.edgeL - 1.3).p, a = mix(e, add(c.F.tip, d, 1.3 / l), .5); mk.push({ k: 'btn', p: a, r: .45, t: 'bouton de pointe' }); }
    if (p.acc === 3) mk.push({ k: 'btn', p: add(mix(c.F.end, c.F.tip, .5), [-1, 0]), r: .25, t: 'œillet' });
    if (pr.bal) { const e = c.F.tip, q = add(mix(c.F.end, strip(c.Q.pts, c.Lf - 3, 1), .5), [0, .4]), l = dist(e, q); mk.push({ k: 'bal', p: mix(e, q, .9 / l), q: mix(e, q, Math.min(.95, (p.tip * .8 + .9) / l)), t: 'baleine' }); }
    fall(c.F, c.Q.pts, c.Lf, p.f, ['Dessus de tombant', 'Dessous de tombant'], [{ e: 'encolure', s: u, t: 'épaule' }], mk);
    if (p.acc === 2) P({ id: 'tab', n: 'Languette (tab)', qty: 4, grain: [[.6, .75], [4, .75]], edges: [{ n: 'tour', pts: [[0, 0], [4.6, 0], [4.6, 1.5], [0, 1.5]], sa: .6 }, { n: 'base', pts: [[0, 1.5], [0, 0]], sa }] });
  }
  if (fam === 'plat') fall(c.F, c.seam, c.L, p.w, ['Dessus de col', 'Dessous de col'], [{ e: 'encolure', s: half, t: 'épaule' }]);
  if (fam === 'ouvert') {
    fall(c.F, c.Q.pts, c.L, c.w, ['Dessus de col', 'Dessous de col'], [{ e: 'encolure', s: half, t: 'épaule' }, { e: 'encolure', s: c.L * .98, t: '' }].slice(0, 1));
    const o = c.o, { yb, side } = bodyPts(o), Qp = o.pos(...c.Qp), lap = c.lap.map(q => o.pos(...q)), sh4 = add(o.E, dir(o.n.sf), -4), foot = [m.ext, yb];
    const nk = o.neck.concat([Qp]), front = lap.concat([foot]), g = [[-13, yb + 3], [-13, yb + 14]];
    P({ id: 'gabarit', n: 'Haut du devant (gabarit)', qty: 2, grain: g, note: 'À raccorder sur ton patron de devant', edges: [{ n: 'epaule', pts: [o.shoulder, o.E], sa }, { n: 'encolure', pts: nk, sa: sn }, { n: 'bord', pts: front, sa }, { n: 'raccord', pts: [foot, side[0]], sa: 0 }, { n: 'cote', pts: side, sa: 0 }], notches: [{ e: 'encolure', s: m.front, t: 'milieu devant' }] });
    const inn = bez(sh4, [-9, -10], [-7, yb + 9], [-5, yb]);
    P({ id: 'parementure', n: 'Parementure devant', qty: 2, grain: [[-2.6, yb + 1], [-2.6, yb + 8]], note: 'À prolonger jusqu’à l’ourlet', edges: [{ n: 'epaule', pts: [sh4, o.E], sa }, { n: 'encolure', pts: nk, sa: sn }, { n: 'bord', pts: front, sa }, { n: 'raccord', pts: [foot, [-5, yb]], sa: 0 }, { n: 'interieur', pts: inn.slice().reverse(), sa: .5 }], notches: [{ e: 'encolure', s: m.front, t: 'milieu devant' }] });
  }
  if (fam === 'blazer') {
    const o = c.o, k = c.k, X = q => o.pos(...q), J = X(k.J), Pp = X(k.P), Q = X(k.Q), { yb, side } = bodyPts(o), foot = [m.ext, yb], H = c.seam.at(-1), Mx = o.fp(o.yCB, p.f), aCB = Math.atan2(Mx[1] - H[1], Mx[0] - H[0]);
    const mk = (id, n, qty, d, fold, bias) => { let ou = c.outer, e2 = Pp; if (d) { ou = shift(ou.slice().reverse(), d).reverse(); ou[0] = add(ou[0], sub(Mx, H), 0); ou = part(ou, 0, plen(ou) - d, 80); e2 = ou.at(-1); }
      const g0 = o.fp((o.yE + o.yCB) / 2, 0), ga = bias ? aCB + rad(45) : aCB;
      return P({ id, n, qty, fold: fold ? 'dos' : null, grain: [add(g0, dir(ga), -1.8), add(g0, dir(ga), 1.8)], bias, note: bias ? `Plein biais, bords réduits de ${nb(pr.ret)} mm` : '', edges: [{ n: 'encolure', pts: c.seam, sa: sn }, { n: 'dos', pts: [H, ou[0]], sa: fold ? 0 : sa }, { n: 'exterieur', pts: ou, sa }, { n: 'cran', pts: [e2, J], sa }, { n: 'anglaise', pts: [J, X(k.G)], sa: sn }, { n: 'montage', pts: [X(k.G), o.E], sa: sn }] }); };
    const a = mk('dessus', 'Dessus de col', 1, 0, true, false); mk('dessous', 'Dessous de col', 2, r, false, true); interOf(a, 'Entoilage du col');
    const nk = [o.E, X(k.G)], ang = [X(k.G), J], lap = c.lap;
    const ed = (inner, a0) => [{ n: 'epaule', pts: [a0, o.E], sa }, { n: 'montage', pts: nk, sa: sn }, { n: 'anglaise', pts: ang, sa: sn }, { n: 'cran', pts: [J, Q], sa }, { n: 'bord', pts: lap.concat([foot]), sa }].concat(inner);
    P({ id: 'gabarit', n: 'Haut du devant (gabarit)', qty: 2, grain: [[-13, yb + 3], [-13, yb + 14]], note: 'À raccorder sur ton patron de devant', edges: ed([{ n: 'raccord', pts: [foot, side[0]], sa: 0 }, { n: 'cote', pts: side, sa: 0 }], o.shoulder) });
    const sh4 = add(o.E, dir(o.n.sf), -4), f2 = [-6, yb];
    const pm = ed([{ n: 'raccord', pts: [foot, f2], sa: 0 }, { n: 'interieur', pts: bez(sh4, [-9.5, -12], [-8, yb + 10], f2).slice().reverse(), sa: .5 }], sh4);
    pm.find(e => e.n === 'bord').sa = sa + r; P({ id: 'parementure', n: 'Parementure', qty: 2, grain: [[-3.6, yb + 1], [-3.6, yb + 9]], note: `Bord du revers agrandi de ${nb(pr.ret)} mm. À prolonger jusqu’à l’ourlet`, edges: pm });
  }
  if (fam === 'chale') {
    const o = c.o, { yb, side } = bodyPts(o), foot = [m.ext, yb], H = c.seam.at(-1), Mx = c.outer[0], sh4 = add(o.E, dir(o.n.sf), -4), f2 = [-5.5, yb];
    const ed = (a0, inner, d) => [{ n: 'epaule', pts: [a0, c.seam[0]], sa }, { n: 'encolure', pts: c.seam, sa: sn }, { n: 'dos', pts: [H, Mx], sa }, { n: 'bord', pts: c.outer.concat([foot]), sa: sa + d }].concat(inner);
    P({ id: 'gabarit', n: 'Devant et col (gabarit)', qty: 2, grain: [[-13, yb + 3], [-13, yb + 14]], note: 'À raccorder sur ton patron de devant', edges: ed(o.shoulder, [{ n: 'raccord', pts: [foot, side[0]], sa: 0 }, { n: 'cote', pts: side, sa: 0 }], 0) });
    const pm = P({ id: 'parementure', n: 'Parementure et dessus de col', qty: 2, grain: [[-3, yb + 1], [-3, yb + 9]], note: `Bord agrandi de ${nb(pr.ret)} mm. À prolonger jusqu’à l’ourlet`, edges: ed(sh4, [{ n: 'raccord', pts: [foot, f2], sa: 0 }, { n: 'interieur', pts: bez(sh4, [-9.5, -12], [-8, yb + 10], f2).slice().reverse(), sa: .5 }], r) });
    interOf(pm, 'Entoilage de la parementure', 2);
  }
  if (['pied', 'chem', 'plat'].includes(fam) && pr.patte === 'rapportee') P({ id: 'patte', n: 'Patte de boutonnage', qty: 2, at: [pw * 1.5, pr.lp / 2], grain: [[pw * .5, 2], [pw * .5, 12]], note: `Largeur finie ${cm(pw)}, longueur à ajuster sur ton devant`, marks: [{ k: 'ligne', p: [pw, 0], q: [pw, pr.lp], t: 'pliure' }, { k: 'ligne', p: [pw - m.ext, 0], q: [pw - m.ext, pr.lp], t: 'milieu devant' }], edges: [{ n: 'bas', pts: [[0, 0], [2 * pw, 0]], sa }, { n: 'cote', pts: [[2 * pw, 0], [2 * pw, pr.lp]], sa }, { n: 'haut', pts: [[2 * pw, pr.lp], [0, pr.lp]], sa }, { n: 'couture', pts: [[0, pr.lp], [0, 0]], sa }] });
  out.calc = c; return out;
}
/* ---------- Contrôles : mesuré sur la pièce / cible / estimation ---------- */
function controls(fam, m, p, pr, P = mkPieces(fam, m, p, pr)) {
  const R = [], g = id => P.find(q => q.id === id), row = (n, a, b, tol = .05) => R.push({ n, a, b, lvl: !Number.isFinite(a) || Math.abs(a - b) > tol ? 'err' : 'ok' }), L = m.back + m.front, A = [], c = P.calc, say = (lvl, t) => A.push({ lvl, t });
  if (fam === 'pied' || fam === 'chem') { row('Pied sur encolure, jusqu’au milieu devant', g('pied-ext').len('encolure') - m.ext, L); row('Pied intérieur sur pied extérieur', g('pied-int').len('encolure'), g('pied-ext').len('encolure')); if (c.S.err > .05) say('err', `La remontée demandée (${cm(p.rise)}) est impossible sur cette longueur : le tracé n’atteint que ${cm(p.rise - c.S.err)}.`); }
  if (fam === 'chem') { row('Tombant sur haut du pied', g('dessus').len('encolure'), g('pied-ext').len('haut')); row('Dessous sur dessus, couture au pied', g('dessous').len('encolure'), g('dessus').len('encolure')); if (Math.abs(c.Q.err) > .05) say('err', `La descente du tombant (${cm(p.drop)}) est impossible sur cette longueur.`); if (p.f - p.h < 1) say('warn', `Tombant ${cm(p.f)} pour un pied de ${cm(p.h)} : il faut environ 1 cm de plus pour cacher la couture.`); }
  if (fam === 'plat') { row('Col sur encolure', g('dessus').len('encolure'), L); if (c.f - c.s < 1) say('warn', 'Pied et tombant presque égaux : la couture d’encolure risque de se voir.'); if (p.red < 0) say('warn', 'La couture est plus courbe que l’encolure : le bord ondulera.'); }
  if (fam === 'ouvert') { row('Col sur encolure', g('dessus').len('encolure'), L); row('Dessous sur dessus, couture', g('dessous').len('encolure'), g('dessus').len('encolure')); if (p.f - p.s < 1) say('warn', 'Tombant trop bas pour bien cacher la couture au dos.'); }
  if (fam === 'blazer') { row('Col sur encolure dos', g('dessus').len('encolure'), m.back); row('Anglaise, col sur devant', g('dessus').len('anglaise'), g('gabarit').len('anglaise')); row('Montage, col sur devant', g('dessus').len('montage'), g('gabarit').len('montage')); row('Dessous sur dessus, encolure dos', g('dessous').len('encolure'), g('dessus').len('encolure')); if (p.f - p.s < 1) say('warn', 'Tombant trop bas pour bien cacher la couture au dos.'); }
  if (fam === 'chale') { row('Col sur encolure dos', g('gabarit').len('encolure'), m.back); row('Parementure sur devant, bord', g('parementure').len('bord'), g('gabarit').len('bord')); if (p.f - p.s < 1) say('warn', 'Tombant trop bas pour bien cacher la couture au dos.'); }
  if (fam === 'blazer' || fam === 'chale') { /* revers porté : son point le plus bas ne doit pas passer sous le point de cassure */
    const bas = c.o.R[1] - Math.min(...(c.k.lap || c.k.outer).map(q => c.o.pos(q[0], -q[1])[1])); if (bas > .1) say('warn', `Cassure très haute pour ce revers : il descend ${cm(bas)} plus bas que le point de cassure et peut couvrir le premier bouton. ${fam === 'blazer' ? 'Rétrécis le revers, ou diminue « Hauteur du cran sur la cassure » pour le remonter.' : 'Réduis la largeur du châle, ou remonte son point le plus large.'}`); }
  if (c.d !== undefined) { const v = verdict(c.d); if (v) say('warn', `Estimation : le bord extérieur est trop ${v < 0 ? 'court' : 'long'} d’environ ${cm(Math.abs(c.d))}.`); }
  P.forEach(q => { const f = q.cut.concat(q.seam).every(x => x.every(Number.isFinite)); if (!f) say('err', `${q.n} : mesure non finie.`); else { if (selfX(q.seam).length) say('err', `${q.n} : le contour se croise.`); if (selfX(q.cut).length) say('err', `${q.n} : la ligne de coupe se croise.`); } });
  if (Math.abs(neckline(m).err) > .05) say('err', 'Ces demi-encolures ne donnent pas de tracé de buste possible.');
  const rg = ring(m); if (Math.abs(rg.err) > .3) say('warn', `Le mannequin n’atteint pas ton encolure : écart de ${cm(Math.abs(rg.err))} en 3D. Le patron à plat reste exact.`);
  if (m.neck && 2 * L < m.neck + .5) say('warn', `Encolure sur patron ${cm(2 * L)} pour un cou de ${cm(m.neck)} : il manque de l’aisance.`);
  if (['pied', 'chem', 'plat'].includes(fam)) { const pw = m.patte || PATTE0, d = pw / 2 - m.ext, b = (pr && pr.btn) || 1.1; if (pw < m.ext + b / 2 + .3) say('err', `Patte de ${cm(pw)} trop étroite : les boutons, posés sur le milieu devant, touchent sa couture.`); else if (Math.abs(d) > .15) say('warn', `Patte de ${cm(pw)} et croisure de ${cm(2 * m.ext)} : les boutons sont décalés de ${cm(Math.abs(d))} par rapport au centre de la patte. Pour les centrer, prends une patte de ${cm(2 * m.ext)}.`); if (m.ext < b / 2 + .4) say('warn', `Croisure trop faible pour un bouton de ${cm(b)}.`); }
  return { rows: R, alerts: A, ok: R.every(r => r.lvl === 'ok') && !A.some(a => a.lvl === 'err'), P };
}
/* ---------- Pièce dépliée : le pli devient vertical, l'autre moitié est le miroir ---------- */
class Shape { constructor(o) { Object.assign(this, o); this.box = bbox(this.cut.flat()); }
  map(f) { const g = l => l.map(P => P.map(f)); return new Shape({ ...this, cut: g(this.cut), seam: g(this.seam), edges: Object.fromEntries(Object.entries(this.edges).map(([k, v]) => [k, g(v)])), grain: this.grain && this.grain.map(f), foldL: this.foldL && this.foldL.map(f), ticks: g(this.ticks) }); }
  move(x, y) { return this.map(p => [p[0] + x, p[1] + y]); } rot(a) { return this.map(p => rotAbout(p, [0, 0], a)); } }
function unfold(q, open = true) {
  const s = new Shape({ id: q.id, n: q.n, inter: q.inter, bias: q.bias, cut: [q.cut], seam: [q.seam], grain: q.grain, foldL: null, ticks: q.ticks().map(t => t.l), edges: Object.fromEntries(q.edges.map(e => [e.n, [e.pts]])) });
  const fe = q.fold && q.edge(q.fold); if (!fe || !open) return s;
  const a = fe.pts[0], b = fe.pts.at(-1), r = PI / 2 - Math.atan2(b[1] - a[1], b[0] - a[0]), t = s.map(p => sub(rotAbout(p, a, r), a)), up = area([[0, 0], [1, 0], [0, 1]]), mir = P => P.map(p => [-p[0], p[1]]), dbl = l => l.concat(l.map(mir));
  let u = new Shape({ ...t, cut: dbl(t.cut), seam: dbl(t.seam), ticks: dbl(t.ticks), foldL: t.edges[q.fold][0], edges: Object.fromEntries(Object.entries(t.edges).filter(e => e[0] !== q.fold).map(([k, v]) => [k, dbl(v)])) });
  /* couture d'encolure en bas */
  const enc = u.edges.encolure; if (enc && enc[0].reduce((s, p) => s + p[1], 0) / enc[0].length > (u.box[1] + u.box[3]) / 2) u = u.map(p => [-p[0], -p[1]]); return u;
}
/* Plan de coupe : tissu ouvert à plat, toutes les pièces dépliées et dans le même sens */
function placement(P, laize, inter) {
  const L = P.filter(q => !!q.inter === !!inter && q.id !== 'gabarit').flatMap(q => range(q.qty - 1 || 1, t => t).slice(0, q.qty).map((_, i) => { let s = unfold(q); if (i % 2) s = s.map(p => [-p[0], p[1]]); const [a, b] = s.grain, A = Math.atan2(b[1] - a[1], b[0] - a[0]); s = s.rot(PI / 2 - A); return s; }));
  if (!L.length) return null; const k = pack(L, laize - 2, .5, false); return { ...k, laize, trop: L.some(s => s.box[2] - s.box[0] > laize - 2) };
}
