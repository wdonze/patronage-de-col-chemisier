/* Une famille de cols = une fonction paramètres -> { géométrie à plat, scène 3D, longueurs }.
   Le tracé à plat et le volume sortent donc toujours des mêmes nombres. */
const nf = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 });
const cm = x => nf.format(Math.abs(x) < .05 ? 0 : x) + ' cm';
const nb = x => nf.format(Math.abs(x) < .05 ? 0 : x);
const patchRows = (inner, outer, n) => { const li = plen(inner), lo = plen(outer); return { inner: range(n, t => at(inner, t * li * .9999).p), outer: range(n, t => at(outer, t * lo * .9999).p) }; };

const p2n = n => range(n, t => t).slice(0, n).map((_, i) => (i + 1) / (n + 1)); /* boutons répartis sur la hauteur du pied */
const COLS = {
  bande(m, { D, h }) {
    const L = m.back + m.front, T = D / h, seam = clo([0, 0], 0, L, () => -T / L), top = offset(seam, L, h);
    return { L, T, seam, top, h, D, lean: deg(Math.asin(clamp(T / PI, -1, 1))), low: L, high: L + D, outline: seam.concat(top.slice().reverse()),
      scene: { m, k: () => -T / L, band: h }, lines: [seam, top, [seam[0], top[0]], [seam.at(-1), top.at(-1)]] };
  },
  pied(m, { h, rise, dh, bout, nb = 1 }) {
    const S = mkStand(m, { h, rise, dh, bout }), Lr = S.L;
    return { S, low: Lr, high: S.topL, lines: [S.base, S.top, S.cap, [S.pts[0], S.top[0]]], outline: S.outline, scene: { m, k: S.k, stand: { h: S.H, ext: S.ext }, btn: p2n(nb) } };
  },
  plat(m, { w, red, bout = 1, tip = 1.5 }) {
    const n = neckline(m), L = n.L, J = n.join(0), T = J.T * (1 - red / 100), s = autoStand(w, T, n.Tb), f = w - s;
    /* chevauchement modéré : vraie rotation du devant autour de E ; au-delà, courbure répartie */
    const om = Math.max(0, n.Tb - T), over = 2 * SHOULDER * Math.sin(om / 2), mixk = red < 0 ? 1 : sm(8, 12, over), Jo = n.join(Math.min(om, .9)), kr = T / Jo.T;
    const k = u => -lerp(Jo.k(u) * kr, J.k(u) * (1 - red / 100), mixk);
    const seam = clo([0, 0], 0, L, k), F = mkFall(seam, L, w, bout ? { round: Math.min(5, w * .75) } : { av: -2, wt: w + tip });
    const tap = u => Math.pow(Math.cos(PI / 2 * Math.pow(clamp(u / L, 0, .999), 2)), .8), S = u => Math.max(0, s * tap(u)), ex = Math.max(0, T - n.Tb) * w;
    return { n, L, T, s, f, F, seam, S, over, low: L, high: L + w * T, outline: F.outline, fold: offset(seam, L, S), lines: [seam, F.edge, [strip(seam, 0, 0), strip(seam, 0, w)], [F.end, F.tip]],
      scene: { m, k, S, O: F.O, flare: Math.asin(clamp(T / PI, 0, .98)), rip: ex ? .25 + ex * .16 : 0 } };
  },
  chem(m, { h, f, rise, drop, tip = 7.5, av = 1, dh, bout, conv = 0, rond = 0, nb = 1, acc = 0 }) {
    const S = mkStand(m, { h, rise, dh, bout }), Lf = S.topL, y0 = S.D[1] + drop, Q = riseSeam([0, y0], Lf, -drop);
    const endN = at(Q.pts, Lf).a + PI / 2, F0 = [Math.cos(endN), Math.sin(endN)];
    /* av : avancée de la pointe par rapport à la verticale tracée en D */
    const lean = Math.asin(clamp(av / tip, -.6, .7)), end = at(Q.pts, Lf).p, tp = add(end, dir(PI / 2 - lean), tip), rel = sub(tp, end), wt = rel[0] * F0[0] + rel[1] * F0[1], at0 = rel[0] * F0[1] - rel[1] * F0[0];
    const F = mkFall(Q.pts, Lf, f, { av: at0, wt, conv, rond }), spread = f * -Q.T + (S.topL - S.L), need = needSpread(h, f), d = spread - need, L = S.L, ride = Math.max(0, -d) * .55;
    return { S, Q, F, Lf, y0, spread, need, d, ecart: drop - rise, low: L, high: S.topL + f * -Q.T, outline: F.outline, lines: [S.base, S.top, S.cap, Q.pts, F.edge, [strip(Q.pts, 0, 0), strip(Q.pts, 0, f)], [F.end, F.tip]],
      scene: { m, k: S.k, stand: { h: S.H, ext: S.ext }, S: u => S.H(u) + ride, v0: S.H, O: a => { const [t, w] = F.O(a), u = t / Lf * L; return [u, S.H(clamp(u, 0, L)) + w]; }, btn: p2n(nb), dot: acc === 1 ? .93 : 0, barre: acc > 1 ? .45 : 0, beta: .06 + Math.max(0, d) * .13, rip: Math.max(0, d - .9) * .1 } };
  },
  ouvert(m, { s, f, dep, drop, lapel = 5, tip = 7.5 }) {
    const L = m.back + m.front, w = s + f, Q = riseSeam([0, 0], L, -drop), T = -Q.T, F = mkFall(Q.pts, L, w, { av: .4, wt: tip }), spread = w * T, need = needSpread(s, f), d = spread - need;
    const o = mkOpen(m, { s, f, dep, tilt: Math.min(T, .9) }), J = o.loc(o.B); J[1] = Math.max(J[1], .3);
    const iX = o.neck.map(o.loc), c = iX.findIndex(p => p[1] > 0), X = [c > 0 ? iX[c][0] : J[0] + .2, 0];
    const Qp = [J[0] - .2, lapel], P = [J[0] + 1.4, J[1] + tip - .6], lap = bez(Qp, [Qp[0] * .7, lapel * .82], [Qp[0] * .3, lapel * .35], [0, 0], 40);
    const hc = herm([[P[0], P[1]], [o.yE + 1, lerp(P[1], f, .75)], [o.yCB, f, 0]]);
    const outer = range(60, t => { const y = lerp(o.yCB, P[0], t); return [y, hc(y)]; });
    const lq = 10, li = range(50, (t, i) => i < lq ? X : [lerp(X[0], 0, (i - lq) / (50 - lq)), 0]), lo = range(50, (t, i) => i < lq ? mix(J, Qp, i / lq) : at(lap, (i - lq) / (50 - lq) * plen(lap) * .9999).p);
    const foldS = t => s * Math.pow(Math.cos(PI / 2 * Math.pow(clamp(t / L, 0, .999), 2.6)), .8);
    return { o, X, J, Qp, P, lap, F, Q, L, w, T, spread, need, d, low: L, high: L + w * T, fold: offset(Q.pts, L, foldS), lines: [Q.pts, F.edge, [strip(Q.pts, 0, 0), strip(Q.pts, 0, w)], [F.end, F.tip]], outline: F.outline,
      scene: { o, collar: patchRows([[o.yCB, 0], X, J], outer, 60), lapel: { inner: li, outer: lo, nQ: lq }, ride: Math.max(0, -d) * .55, beta: .1 + Math.max(0, d) * .1, rip: Math.max(0, d - .9) * .1 } };
  },
  blazer(m, { s, f, dep, tilt, lapel = 8.5, dx = 9.5, cran = 3.2, peak = 0, gam = -8 }) {
    const o = mkOpen(m, { s, f, dep, tilt: rad(tilt) }), k = mkNotch(o, { dx, lapel, cran, peak, gam }), spread = f * rad(tilt), need = needSpread(s, f), d = spread - need, lq = 12;
    /* départ des rangs : sous l'anglaise, même si la pointe du revers remonte */
    const y1 = Math.min(k.X[0], k.J[0] - (k.Q[0] - k.J[0]) / (k.Q[1] - k.J[1]) * k.J[1]);
    const li = range(56, (t, i) => !i ? k.X : i < lq ? [y1, 0] : [lerp(y1, 0, (i - lq) / (56 - lq)), 0]), lo = range(56, (t, i) => i < lq ? mix(k.J, k.Q, i / lq) : at(k.lap, (i - lq) / (56 - lq) * plen(k.lap) * .9999).p);
    const FP = P => P.map(p => o.fp(p[0], p[1])), seam = o.seamBack, outer = FP(k.outer), foldL = o.yCB - o.yE;
    const seamF = [o.E, o.pos(...k.G), o.pos(...k.X), o.pos(...k.J)];
    return { o, k, spread, need, d, seam, seamF, outer, lap: FP(k.lap), low: o.yCB - o.yE + .5, high: plen(offset(o.fold, o.yCB, -f, 80, o.yE - .5)), pivot: 2 * m.back * Math.sin(rad(tilt) / 2),
      lines: [seam, outer, [o.fp(o.yCB, -s), o.fp(o.yCB, f)], seamF, [o.pos(...k.J), o.pos(...k.P)], [o.pos(...k.J), o.pos(...k.Q)], FP(k.lap)],
      collarOutline: seam.concat([o.fp(o.yCB, f)], outer, [o.pos(...k.J), o.pos(...k.G)]),
      scene: { o, collar: patchRows([[o.yCB, 0], k.X, k.J], k.outer, 60), lapel: { inner: li, outer: lo, nQ: lq }, ride: Math.max(0, -d) * .55, beta: .12 + Math.max(0, d) * .1, rip: Math.max(0, d - .9) * .1 } };
  },
  chale(m, { s, f, dep, tilt, W, yW = .52 }) {
    const o = mkOpen(m, { s, f, dep, tilt: rad(tilt) }), k = mkShawl(o, { W, yW }), spread = f * rad(tilt), need = needSpread(s, f), d = spread - need;
    const outer = k.outer.map(p => o.fp(p[0], p[1])), seam = o.seamBack;
    return { o, k, spread, need, d, seam, outer, low: o.yCB - o.yE + .5, high: plen(offset(o.fold, o.yCB, -f, 80, o.yE - .5)), pivot: 2 * m.back * Math.sin(rad(tilt) / 2), lines: [seam, outer, [o.fp(o.yCB, -s), o.fp(o.yCB, f)]],
      scene: { o, oneTone: true, collar: { inner: k.outer.map(p => [p[0], 0]), outer: k.outer }, ride: Math.max(0, -d) * .55, beta: .12 + Math.max(0, d) * .1, rip: Math.max(0, d - .9) * .1 } };
  }
};
/* Valeurs « justes » déduites du pied et du tombant voulus */
const JUSTE = {
  red: (m, w, s) => 100 * redForStand(w, s, neckline(m).Tb),
  drop: (m, h, f, rise) => solve(d => COLS.chem(m, { h, f, rise, drop: d }).d, 0, 9),
  dropO: (m, s, f) => { const L = m.back + m.front; return solve(d => (s + f) * -riseSeam([0, 0], L, -d).T - needSpread(s, f), 0, 9); },
  tilt: (s, f) => deg(needSpread(s, f) / f)
};
